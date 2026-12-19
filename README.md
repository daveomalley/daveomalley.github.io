# daveomalley.dev

Personal site with a live threat map, built with Vite, React and deck.gl, and hosted on GitHub Pages.

A GitHub Action runs on every push and every 30 minutes. Each run:

1. Pulls ransomware victim claims from ransomware.live and botnet C2 servers from abuse.ch ThreatFox.
2. Merges them with the data already on the live site. It keeps 30 days of victims and 7 days of C2 servers.
3. Builds the site and deploys it.

If a feed is down, the previous data is kept, so the map never goes blank.

## Run locally

```
npm install
npm run fetch-feeds   # optional: pulls real data (set ABUSE_CH_KEY for the C2 layer)
npm run dev
```

## Write a post

Add a Markdown file to `posts/` (e.g. `posts/2027-01-my-post.md`) starting with:

```
---
title: "Post title"
date: 2027-01-15
tag: Threat intel
summary: "One or two sentences for cards, search results and link previews."
---
```

Push it and the Action builds `/writing/my-post/`, adds it to the landing page, the writing index and `/feed.xml`. An opening `*italic line*` becomes the standfirst and a `**TL;DR:**` paragraph gets a callout box. Add `draft: true` to keep a post off the site. Preview locally with `npm run dev`.

## Edit content

Everything you'll edit by hand is in `src/content.js`:
- the weekly note
- your projects
- your LinkedIn link and email address

## One-time GitHub setup

1. **Pages source:** go to the repo's Settings → Pages → Build and deployment and set Source to **GitHub Actions**.
2. **C2 layer key:** create a free Auth-Key at https://auth.abuse.ch/. Add it as a secret named `ABUSE_CH_KEY` under Settings → Secrets and variables → Actions → New repository secret. Without it the site still works, just with no C2 layer.
3. **First run:** go to Actions → Build and deploy → Run workflow, or just push.

## Data and attribution

- [ransomware.live](https://www.ransomware.live/): victim claims from leak sites. These are attacker-published and unverified, so the site shows only country, sector and group, never victim names.
- [abuse.ch ThreatFox](https://threatfox.abuse.ch/): botnet C2 servers (`ip:port`, `botnet_cc`).
- [DB-IP Lite](https://db-ip.com): IP-to-country lookup, licensed CC BY 4.0.
- Country positions are capital cities from GeoNames (`src/data/countries.json`).
