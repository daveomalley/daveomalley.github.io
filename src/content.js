// Everything you'll want to edit by hand lives here.

export const site = {
  name: "Dave O'Malley",
  github: 'https://github.com/daveomalley',
  linkedin: '', // e.g. 'https://www.linkedin.com/in/your-handle' (button hidden while empty)
  email: '', // e.g. 'hello@daveomalley.dev' (button hidden while empty)
  contactLine: 'Open to talks, advisory work and conversations with people building security teams.',
};

// The "This week" card on the map. Set to null to hide it.
// export const weeklyNote = { week: 'Week 52', headline: '…', body: '…', href: '/notes/2026-52' };
export const weeklyNote = null;

// Latest writing. Newest first. Empty list shows a "first post coming soon" line.
// { date: '19 Dec 2026', tag: 'Threat intel', title: '…', summary: '…', href: '…' }
export const posts = [];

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
    title: 'Attack knowledge graph',
    body: 'A MITRE ATT&CK knowledge graph with detection-engineering views and an AI copilot for working through a threat.',
    stack: 'React · Graph · LLM copilot',
    href: '',
    art: 'graph',
  },
];
