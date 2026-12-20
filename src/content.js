// Everything you'll want to edit by hand lives here.

export const site = {
  name: "Dave O'Malley",
  github: 'https://github.com/daveomalley',
  linkedin: 'https://www.linkedin.com/in/dave-o-malley-4663338a/', // e.g. 'https://www.linkedin.com/in/your-handle' (button hidden while empty)
  email: '', // e.g. 'hello@daveomalley.dev' (button hidden while empty)
  contactLine: 'Open to talks, advisory work and conversations with people building security teams.',
};

// The "This week" card on the map. Set to null to hide it.
// export const weeklyNote = { week: 'Week 52', headline: '…', body: '…', href: '/notes/2026-52' };
export const weeklyNote = null;

// Posts live in posts/*.md and are built into pages automatically (see scripts/build-posts.mjs).

export const projects = [
  {
    title: 'Live threat map',
    body: 'The map above: ransomware claims and C2 infrastructure from public feeds, rebuilt every 30 minutes by a GitHub Action.',
    stack: 'React · deck.gl · GitHub Actions',
    href: '#map',
    art: 'map',
  },
  {
    title: 'ATT&CK City',
    body: 'An animated city built from SIEM data, where each building is an ATT&CK technique and the unlit blocks are detection gaps.',
    stack: 'Three.js · MITRE ATT&CK · SIEM',
    href: '',
    art: 'city',
  },
  {
    title: 'Tiny Safari Mysteries',
    body: 'Side project: a cryptid podcast for curious kids, automated end to end with AI. Same rule as security, look closely at the small stuff.',
    stack: 'Website · Podcast · AI pipeline',
    href: '',
    links: [
      { label: 'Website', href: 'https://tinysafarimysteries.com/' },
      { label: 'Listen on Spotify', href: '' }, // paste the Spotify show URL here; the button stays hidden while empty
    ],
    art: 'podcast',
  },
];
