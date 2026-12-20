import { useEffect, useMemo, useState } from 'react';
import ThreatMap from './ThreatMap.jsx';
import COUNTRIES from './data/countries.json';
import LAND from './data/land.json';
import { site, weeklyNote, projects } from './content.js';

const REGIONS = ['Europe', 'North America', 'Latin America', 'Asia-Pacific', 'Middle East & Africa'];
const WINDOWS = [[24, '24h'], [168, '7d'], [720, '30d']];
const PRESETS = [['Global', 'all', 'all'], ['Europe', 'Europe', 'all'], ['UK finance', 'Europe', 'Financial services'], ['North America', 'North America', 'all']];
const INIT = { q: '', region: 'all', sector: 'all', actor: 'all', win: 168, showV: true, showC: true };

const ago = (s) => (s < 3600 ? `${Math.max(1, Math.round(s / 60))}m ago` : s < 172800 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`);
const countBy = (xs, f) => xs.reduce((m, x) => ((m[f(x)] = (m[f(x)] || 0) + 1), m), {});
const NAMED = (e) => e.a !== 'Unattributed' && !/^unknown/i.test(e.a);
const ranked = (obj, n) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n);

export default function App() {
  const [data, setData] = useState({ generatedAt: null, events: [] });
  const [posts, setPosts] = useState([]);
  const [f, setF] = useState(INIT);
  const set = (patch) => setF((s) => ({ ...s, ...patch }));
  const now = Math.floor(Date.now() / 1000);

  useEffect(() => {
    fetch('/data/events.json', { cache: 'no-cache' }).then((r) => r.json()).then(setData).catch(() => {});
    fetch('/data/posts.json').then((r) => r.json()).then(setPosts).catch(() => {});
  }, []);

  const all = data.events;
  const sectors = useMemo(() => ranked(countBy(all.filter((e) => e.k === 'v' && e.s !== 'Unknown'), (e) => e.s), 20).map(([s]) => s), [all]);
  const groupsV = useMemo(() => ranked(countBy(all.filter((e) => e.k === 'v'), (e) => e.a), 25).map(([a]) => a), [all]);
  const groupsC = useMemo(() => ranked(countBy(all.filter((e) => e.k === 'c' && NAMED(e)), (e) => e.a), 15).map(([a]) => a), [all]);

  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    return all.filter((e) => {
      const c = COUNTRIES[e.cc];
      return now - e.t <= f.win * 3600
        && (e.k === 'v' ? f.showV : f.showC && f.sector === 'all')
        && (f.region === 'all' || c[3] === f.region)
        && (f.sector === 'all' || e.s === f.sector)
        && (f.actor === 'all' || e.a === f.actor)
        && (!q || `${c[0]} ${c[3]} ${e.a} ${e.s || ''}`.toLowerCase().includes(q));
    });
  }, [all, f, now]);

  const nV = list.filter((e) => e.k === 'v').length;
  const topActors = ranked(countBy(list.filter(NAMED), (e) => `${e.k}|${e.a}`), 5).map(([key, n]) => ({ k: key[0], name: key.slice(2), n }));
  const max = topActors[0]?.n || 1;
  const scope = [f.region === 'all' ? 'Global' : f.region, f.sector !== 'all' && f.sector, f.actor !== 'all' && f.actor, `last ${WINDOWS.find(([v]) => v === f.win)[1]}`].filter(Boolean).join(' · ');
  const updated = data.generatedAt ? `UPDATED ${new Date(data.generatedAt).toISOString().slice(11, 16)} UTC · REFRESHES EVERY 30 MIN` : 'WAITING FOR THE FIRST FEED UPDATE';

  return (
    <>
      <header className="top">
        <div className="wrap top-in">
          <a href="#" className="brand">{site.name}<span>_</span></a>
          <nav aria-label="Main">
            <a href="#map">Threat map</a><a href="/writing/">Writing</a><a href="#projects">Projects</a><a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main className="wrap">
        <section className="hero" aria-label="About">
          <div className="hero-main">
            <div className="eyebrow">OPERATIONAL SECURITY · THREAT INTEL · SECURITY AUTOMATION</div>
            <h1>{site.name}</h1>
            <p>I run operational security at Monzo: security operations, threat intel, offensive security, detection, and the automation that ties them together. Before that I led the UK programme response to the Capital One data breach.</p>
            <div className="btns"><a className="btn primary" href="#writing">Read the writing</a><a className="btn" href="#contact">Get in touch</a></div>
          </div>
          <dl className="card facts">
            <dt>NOW</dt><dd>Director of Operational Security, Monzo</dd>
            <dt>BEFORE</dt><dd>Senior TPM Cyber, Capital One UK · Lead Java developer, MHR</dd>
            <dt>FOCUS</dt><dd>AI in security ops · Offensive security · SOAR/SIEM · Threat intel</dd>
            <dt>BASED</dt><dd>United Kingdom</dd>
          </dl>
        </section>

        <section id="map" className="map-head">
          <div>
            <div className="status"><span className="live" />{updated}</div>
            <h2 className="h-lg">Threat map</h2>
            <p className="lede">Ransomware victims and active command-and-control servers from public feeds. Pick a region, industry or threat actor to see what's happening where you are.</p>
          </div>
          <div className="legend">
            <span><i className="dot v" />Ransomware victim (claimed)</span>
            <span><i className="dot c" />C2 server (last 7 days)</span>
          </div>
        </section>

        <div className="presets" role="group" aria-label="Quick views">
          <span className="label">QUICK VIEWS</span>
          {PRESETS.map(([label, region, sector]) => {
            const on = f.region === region && f.sector === sector && f.actor === 'all';
            return <button key={label} type="button" className={`chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => set({ region, sector, actor: 'all' })}>{label}</button>;
          })}
        </div>

        <form className="filters" aria-label="Filter the threat map" onSubmit={(e) => e.preventDefault()}>
          <label className="grow2">SEARCH<input type="search" placeholder="Actor, country, sector…" value={f.q} onChange={(e) => set({ q: e.target.value })} /></label>
          <label>REGION<select value={f.region} onChange={(e) => set({ region: e.target.value })}><option value="all">All regions</option>{REGIONS.map((r) => <option key={r}>{r}</option>)}</select></label>
          <label>INDUSTRY<select value={f.sector} onChange={(e) => set({ sector: e.target.value })}><option value="all">All industries</option>{[...new Set([...sectors, f.sector === 'all' ? null : f.sector].filter(Boolean))].map((s) => <option key={s}>{s}</option>)}</select></label>
          <label>THREAT ACTOR<select value={f.actor} onChange={(e) => set({ actor: e.target.value })}>
            <option value="all">All actors</option>
            {groupsV.length > 0 && <optgroup label="Ransomware groups">{groupsV.map((a) => <option key={a}>{a}</option>)}</optgroup>}
            {groupsC.length > 0 && <optgroup label="Malware / C2">{groupsC.map((a) => <option key={a}>{a}</option>)}</optgroup>}
          </select></label>
          <div className="fgroup" role="group" aria-label="Time window">WINDOW<div className="seg">
            {WINDOWS.map(([v, l]) => <button key={v} type="button" aria-pressed={f.win === v} className={f.win === v ? 'on' : ''} onClick={() => set({ win: v })}>{l}</button>)}
          </div></div>
          <div className="fgroup" role="group" aria-label="Layers">LAYERS<div className="toggles">
            <button type="button" aria-pressed={f.showV} className={`tog v${f.showV ? ' on' : ''}`} onClick={() => set({ showV: !f.showV })}>Victims</button>
            <button type="button" aria-pressed={f.showC} className={`tog c${f.showC ? ' on' : ''}`} onClick={() => set({ showC: !f.showC })}>C2</button>
          </div></div>
          <button type="button" className="reset" onClick={() => setF(INIT)}>Reset</button>
        </form>

        <div className="map">
          <ThreatMap events={list} now={now} />
          <div className="map-scope">{scope}</div>
          {f.sector !== 'all' && f.showC && <div className="map-note">C2 data has no industry, so it's hidden while an industry is selected.</div>}
          {list.length === 0 && <div className="map-empty"><p>{all.length === 0 ? 'Feed data appears after the first scheduled update.' : 'Nothing matches. Try a wider time window or clear a filter.'}</p></div>}
          {weeklyNote && (
            <aside className="note" aria-label="This week's note">
              <div className="eyebrow">THIS WEEK · {weeklyNote.week}</div>
              <h3>{weeklyNote.headline}</h3>
              <p>{weeklyNote.body}</p>
              {weeklyNote.href && <a href={weeklyNote.href}>Read the full note →</a>}
            </aside>
          )}
        </div>

        <section className="summary" aria-label="Selection summary">
          <div className="sum-left">
            <div className="stats">
              <div className="card stat"><div className="label">VICTIMS</div><div className="num v">{nV}</div></div>
              <div className="card stat"><div className="label">C2 SERVERS</div><div className="num c">{list.length - nV}</div></div>
              <div className="card stat"><div className="label">COUNTRIES</div><div className="num">{new Set(list.map((e) => e.cc)).size}</div></div>
              <div className="card stat"><div className="label">MOST ACTIVE</div><div className="num sm">{topActors[0]?.name || '—'}</div></div>
            </div>
            <div className="card pad">
              <h2 className="h-sm">Top actors in this selection</h2>
              <div className="bars">
                {topActors.map((a) => (
                  <div className="bar" key={a.k + a.name}><span className="bar-name">{a.name}</span><span className="bar-track"><span className={`bar-fill ${a.k}`} style={{ width: `${(a.n / max) * 100}%` }} /></span><span className="bar-n">{a.n}</span></div>
                ))}
              </div>
            </div>
          </div>
          <div className="card pad feed">
            <div className="row-between"><h2 className="h-sm">Latest activity</h2><span className="muted sm">Newest first · {list.length} events</span></div>
            <div className="scroll-x">
              <table className="t">
                <thead><tr><th scope="col" style={{ width: '14%' }}>When</th><th scope="col" style={{ width: '14%' }}>Type</th><th scope="col" style={{ width: '24%' }}>Country</th><th scope="col" style={{ width: '26%' }}>Sector</th><th scope="col" style={{ width: '22%' }}>Actor</th></tr></thead>
                <tbody>
                  {list.slice(0, 8).map((e) => (
                    <tr key={e.id}>
                      <td className="mono muted">{ago(now - e.t)}</td>
                      <td><span className={`kind ${e.k}`}><i />{e.k === 'v' ? 'Victim' : 'C2'}</span></td>
                      <td>{COUNTRIES[e.cc][0]}</td>
                      <td className={e.s ? '' : 'muted'}>{e.s || 'n/a'}</td>
                      <td className="strong">{e.a}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="fine">Victim claims come from ransomware leak sites. They're published by attackers and unverified.</p>
          </div>
        </section>

        <section id="writing" className="section">
          <div className="row-between"><h2 className="h-md">Latest writing</h2>{posts.length > 0 && <a href="/writing/">All posts →</a>}</div>
          {posts.length === 0 ? <p className="muted">First posts coming soon.</p> : (
            <div className="cards">
              {posts.slice(0, 3).map((p) => (
                <a key={p.title} className="card post" href={p.href}><div className="mono muted sm">{p.date} · {p.tag}</div><h3>{p.title}</h3><p>{p.summary}</p></a>
              ))}
            </div>
          )}
        </section>

        <section id="projects" className="section">
          <div className="row-between"><h2 className="h-md">Things I've built</h2><a href={site.github}>More on GitHub →</a></div>
          <div className="cards">
            {projects.map((p) => {
              const Tag = p.href ? 'a' : 'div';
              return (
                <Tag key={p.title} className="card project" {...(p.href ? { href: p.href } : {})}>
                  <Art kind={p.art} />
                  <div className="pad">
                    <h3>{p.title}</h3><p>{p.body}</p><div className="mono muted sm">{p.stack}</div>
                    {p.links?.some((l) => l.href) && (
                      <div className="project-links">
                        {p.links.filter((l) => l.href).map((l) => <a key={l.label} href={l.href} target="_blank" rel="noopener">{l.label} ↗</a>)}
                      </div>
                    )}
                  </div>
                </Tag>
              );
            })}
          </div>
        </section>

        <section id="contact" className="card contact">
          <div><h2 className="h-md">Get in touch</h2><p>{site.contactLine}</p></div>
          <div className="btns">
            {site.linkedin && <a className="btn" href={site.linkedin}>LinkedIn</a>}
            <a className="btn" href={site.github}>GitHub</a>
            {site.email && <a className="btn primary" href={`mailto:${site.email}`}>{site.email}</a>}
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot-in">
          <span>Data: <a href="https://www.ransomware.live/">ransomware.live</a> · <a href="https://threatfox.abuse.ch/">abuse.ch ThreatFox</a> · IP geolocation by <a href="https://db-ip.com">DB-IP</a></span>
          <span>© {new Date().getFullYear()} {site.name} · Views are my own, not my employer's.</span>
        </div>
      </footer>
    </>
  );
}

function Art({ kind }) {
  if (kind === 'city') {
    const h = [64, 96, 40, 110, 52, 84, 30, 72, 100, 46], c = ['g', 'c', 'g', 'c', 'v', 'c', 'v', 'g', 'c', 'v'];
    return <div className="art city" aria-hidden="true">{h.map((x, i) => <span key={i} className={c[i]} style={{ height: x }} />)}</div>;
  }
  if (kind === 'podcast') {
    const h = [14, 28, 46, 22, 60, 36, 74, 30, 52, 20, 40, 16], c = ['g', 'c', 'c', 'g', 'v', 'c', 'v', 'g', 'c', 'g', 'c', 'g'];
    return (
      <div className="art" aria-hidden="true">
        <svg width="240" height="100" viewBox="0 0 240 100" fill="none">
          {h.map((x, i) => <rect key={i} x={14 + i * 14} y={50 - x / 2} width="8" height={x} rx="4" fill={c[i] === 'v' ? '#FF8A3D' : c[i] === 'c' ? '#4DA3FF' : '#33415a'} />)}
          <circle cx="196" cy="42" r="20" stroke="#FFB37A" strokeWidth="3" />
          <path d="M210 56 L228 74" stroke="#FFB37A" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  if (kind === 'graph') {
    return (
      <div className="art" aria-hidden="true">
        <svg width="220" height="100" viewBox="0 0 220 100" fill="none" stroke="#33415a" strokeWidth="1.5">
          <path d="M30 50 L80 22 L140 30 L190 52 M80 22 L100 74 L140 30 M30 50 L100 74 L160 82 L190 52 M140 30 L160 82" />
          <g stroke="none"><circle cx="30" cy="50" r="6" fill="#4DA3FF" /><circle cx="80" cy="22" r="7" fill="#FF8A3D" /><circle cx="140" cy="30" r="6" fill="#4DA3FF" /><circle cx="190" cy="52" r="8" fill="#FF8A3D" /><circle cx="100" cy="74" r="5" fill="#4DA3FF" /><circle cx="160" cy="82" r="5" fill="#8B97AB" /></g>
        </svg>
      </div>
    );
  }
  return (
    <div className="art" aria-hidden="true">
      <svg viewBox="0 0 360 138" preserveAspectRatio="none" className="art-map">
        {LAND.filter((_, i) => i % 2 === 0).map(([lon, lat], i) => <circle key={i} cx={lon + 180} cy={80 - lat} r="0.9" fill="#33415a" />)}
        <circle cx="105" cy="40" r="3" fill="#FF8A3D" /><circle cx="180" cy="28" r="3" fill="#4DA3FF" /><circle cx="186" cy="34" r="3" fill="#FF8A3D" /><circle cx="290" cy="45" r="3" fill="#4DA3FF" />
      </svg>
    </div>
  );
}
