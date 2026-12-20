// Turns posts/*.md into static pages in the site's style.
// Runs before every build (npm run build / npm run dev).
//
// Each post needs a short header at the top:
//   ---
//   title: "Post title"
//   date: 2026-12-19
//   tag: Incident response
//   summary: "One or two sentences for cards, search results and link previews."
//   ---
// File name → URL: posts/2026-12-my-post.md → /writing/my-post/
// Add `draft: true` to the header to keep a post off the site.

import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { marked } from 'marked';

const SITE = 'https://daveomalley.dev';
const AUTHOR = "Dave O'Malley";
const OUT = 'public/writing';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmtDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function parse(file) {
  const raw = readFileSync(`posts/${file}`, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing the --- header block at the top`);
  const meta = Object.fromEntries(m[1].split('\n').filter((l) => l.includes(':')).map((l) => {
    const i = l.indexOf(':');
    return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"(.*)"$/, '$1')];
  }));
  for (const k of ['title', 'date', 'summary']) if (!meta[k]) throw new Error(`${file}: header is missing "${k}"`);

  let body = m[2].trim().replace(/^#\s+.*\n+/, ''); // the page prints the title itself
  let standfirst = '';
  const sf = body.match(/^\*([^*\n]+)\*\s*\n+/); // an opening *italic line* becomes the standfirst
  if (sf) { standfirst = sf[1]; body = body.slice(sf[0].length); }

  const html = marked.parse(body)
    .replace(/<p><strong>TL;DR:?<\/strong>/i, '<p class="tldr"><strong>TL;DR</strong>')
    .replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" rel="noopener"');
  const words = body.split(/\s+/).length;
  return {
    ...meta,
    slug: file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}(-\d{2})?-/, ''),
    standfirst, html, mins: Math.max(1, Math.round(words / 220)),
  };
}

const shell = ({ title, description, path, type = 'website', main }) => `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#0A0E15">
  <link rel="canonical" href="${SITE}${path}">
  <meta property="og:type" content="${type}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${SITE}${path}">
  <meta name="twitter:card" content="summary">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="alternate" type="application/rss+xml" title="${AUTHOR}" href="/feed.xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/site.css?v=2">
</head>
<body>
  <header class="top">
    <div class="wrap top-in">
      <a href="/" class="brand">${AUTHOR}<span>_</span></a>
      <nav aria-label="Main"><a href="/#map">Threat map</a><a href="/writing/">Writing</a><a href="/#projects">Projects</a><a href="/#contact">Contact</a></nav>
    </div>
  </header>
  <main class="wrap">
${main}
  </main>
  <footer class="foot">
    <div class="wrap foot-in">
      <span><a href="/writing/">All writing</a> · <a href="/feed.xml">RSS</a></span>
      <span>© ${new Date().getFullYear()} ${AUTHOR} · Views are my own, not my employer's.</span>
    </div>
  </footer>
</body>
</html>
`;

const posts = readdirSync('posts').filter((f) => f.endsWith('.md')).map(parse)
  .filter((p) => p.draft !== 'true')
  .sort((a, b) => b.date.localeCompare(a.date));

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

for (const p of posts) {
  const path = `/writing/${p.slug}/`;
  mkdirSync(`${OUT}/${p.slug}`, { recursive: true });
  writeFileSync(`${OUT}/${p.slug}/index.html`, shell({
    title: `${p.title} · ${AUTHOR}`, description: p.summary, path, type: 'article',
    main: `    <article class="post-page">
      <a class="back" href="/writing/">← All writing</a>
      <div class="eyebrow">${esc(fmtDate(p.date))}${p.tag ? ` · ${esc(p.tag.toUpperCase())}` : ''} · ${p.mins} MIN READ</div>
      <h1>${esc(p.title)}</h1>
      ${p.standfirst ? `<p class="standfirst">${esc(p.standfirst)}</p>` : ''}
      <div class="prose">
${p.html}
      </div>
      <div class="post-end"><a class="btn" href="/writing/">More writing</a><a class="btn" href="/#map">See the threat map</a></div>
    </article>`,
  }));
}

writeFileSync(`${OUT}/index.html`, shell({
  title: `Writing · ${AUTHOR}`, description: 'Writing on operational security, threat intelligence and incident readiness.', path: '/writing/',
  main: `    <section class="post-page">
      <div class="eyebrow">WRITING</div>
      <h1>Writing</h1>
      <p class="standfirst">Operational security, threat intelligence and what actually makes teams ready.</p>
      <div class="post-list">
${posts.map((p) => `        <a class="card post" href="/writing/${p.slug}/"><div class="mono muted sm">${esc(fmtDate(p.date))}${p.tag ? ` · ${esc(p.tag)}` : ''}</div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></a>`).join('\n') || '        <p class="muted">First posts coming soon.</p>'}
      </div>
    </section>`,
}));

writeFileSync('public/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${esc(AUTHOR)}</title><link>${SITE}/writing/</link><description>Writing on operational security and threat intelligence.</description>
${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}/writing/${p.slug}/</link><guid>${SITE}/writing/${p.slug}/</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join('\n')}
</channel></rss>
`);

mkdirSync('public/data', { recursive: true });
writeFileSync('public/data/posts.json', JSON.stringify(posts.map(({ title, date, tag, summary, slug }) => ({
  title, tag, summary, date: fmtDate(date), href: `/writing/${slug}/`,
}))));

console.log(`Built ${posts.length} post(s)`);
