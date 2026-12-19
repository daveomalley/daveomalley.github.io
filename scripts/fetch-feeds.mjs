// Pulls public threat feeds and writes public/data/events.json.
// Runs in GitHub Actions before each build. Never fails the build:
// if a feed is down, the previous deploy's data is kept.
//
// Sources:
//   ransomware.live  – ransomware leak-site victim claims (no key needed)
//   ThreatFox        – botnet C2 servers (needs a free abuse.ch Auth-Key in ABUSE_CH_KEY)
//   DB-IP Lite       – IP → country for C2 servers (CC BY 4.0, no key needed)

import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';

const OUT = 'public/data/events.json';
const COUNTRIES = JSON.parse(readFileSync('src/data/countries.json', 'utf8'));
const VICTIM_DAYS = 30;
const C2_DAYS = 7;
const now = Math.floor(Date.now() / 1000);

const id = (s) => createHash('sha1').update(s).digest('hex').slice(0, 12);
const toTs = (s) => { const t = Date.parse(s); return Number.isNaN(t) ? null : Math.floor(t / 1000); };

async function getJson(url, opts = {}) {
  const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.json();
}

// Ransomware.live uses free-text sectors; fold them into a short list.
const SECTORS = [
  [/financ|bank|insur|invest|credit/i, 'Financial services'],
  [/health|hospital|medic|pharma|clinic/i, 'Healthcare'],
  [/manufactur|industrial|automotive|chemical/i, 'Manufacturing'],
  [/educat|school|universit|college/i, 'Education'],
  [/retail|consumer|e-?commerce|hospitality|food/i, 'Retail & consumer'],
  [/government|public sector|municipal|council|defen/i, 'Government'],
  [/tech|software|telecom|^it\b|information/i, 'Technology'],
  [/construct|real estate|engineering/i, 'Construction'],
  [/transport|logistic|shipping|aviation/i, 'Transport & logistics'],
  [/energy|utilit|oil|gas|power/i, 'Energy & utilities'],
  [/business services|legal|law|consult|account/i, 'Business services'],
];
const sector = (raw) => {
  if (!raw || /not found|unknown/i.test(raw)) return 'Unknown';
  return (SECTORS.find(([re]) => re.test(raw)) || [, 'Other'])[1];
};

async function ransomware() {
  const rows = await getJson('https://api.ransomware.live/v2/recentvictims');
  return rows.flatMap((v) => {
    const t = toTs(v.discovered || v.attackdate);
    const cc = (v.country || '').toUpperCase();
    if (!t || !COUNTRIES[cc] || !v.group) return [];
    return [{ id: id(`v|${v.group}|${v.victim}|${v.attackdate}`), t, k: 'v', cc, s: sector(v.activity || v.sector), a: v.group }];
  });
}

async function loadGeo() {
  const d = new Date();
  for (let back = 0; back < 3; back++) {
    const m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - back, 1));
    const url = `https://download.db-ip.com/free/dbip-country-lite-${m.toISOString().slice(0, 7)}.csv.gz`;
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
      if (!res.ok) continue;
      const csv = gunzipSync(Buffer.from(await res.arrayBuffer())).toString('utf8');
      const ranges = [];
      for (const line of csv.split('\n')) {
        const [a, b, cc] = line.split(',');
        if (!cc || a.includes(':')) continue;
        ranges.push([ip4(a), ip4(b), cc.trim()]);
      }
      return ranges;
    } catch { /* try previous month */ }
  }
  throw new Error('DB-IP download failed');
}
const ip4 = (s) => s.split('.').reduce((n, o) => n * 256 + Number(o), 0);
const lookup = (ranges, ip) => {
  const n = ip4(ip); let lo = 0, hi = ranges.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, [a, b, cc] = ranges[mid];
    if (n < a) hi = mid - 1; else if (n > b) lo = mid + 1; else return cc;
  }
  return null;
};

async function threatfox() {
  const key = process.env.ABUSE_CH_KEY;
  if (!key) { console.log('ThreatFox: no ABUSE_CH_KEY set, skipping C2 layer'); return []; }
  const body = await getJson('https://threatfox-api.abuse.ch/api/v1/', {
    method: 'POST',
    headers: { 'Auth-Key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'get_iocs', days: 1 }),
  });
  if (body.query_status !== 'ok') throw new Error(`ThreatFox: ${body.query_status}`);
  const geo = await loadGeo();
  return (body.data || []).flatMap((i) => {
    if (i.ioc_type !== 'ip:port' || i.threat_type !== 'botnet_cc') return [];
    const ip = i.ioc.split(':')[0];
    const cc = lookup(geo, ip);
    const t = toTs((i.first_seen || '').replace(' UTC', 'Z').replace(' ', 'T'));
    if (!t || !cc || !COUNTRIES[cc]) return [];
    return [{ id: id(`c|${ip}`), t, k: 'c', cc, a: /^unknown/i.test(i.malware_printable || '') || !i.malware_printable ? 'Unattributed' : i.malware_printable }];
  });
}

async function previous() {
  const url = process.env.PREVIOUS_URL;
  if (!url) return [];
  try { return (await getJson(url)).events || []; } catch (e) { console.log(`Previous data: ${e.message}`); return []; }
}

const [prev, v, c] = await Promise.all([
  previous(),
  ransomware().catch((e) => { console.log(`ransomware.live: ${e.message}`); return []; }),
  threatfox().catch((e) => { console.log(`ThreatFox: ${e.message}`); return []; }),
]);

const byId = new Map();
for (const e of [...prev, ...v, ...c]) byId.set(e.id, e);
const events = [...byId.values()]
  .filter((e) => now - e.t <= (e.k === 'v' ? VICTIM_DAYS : C2_DAYS) * 86400 && e.t <= now + 3600)
  .sort((a, b) => b.t - a.t);

writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), events }));
console.log(`Wrote ${events.length} events (new: ${v.length} victims, ${c.length} C2; kept from previous: ${prev.length})`);
