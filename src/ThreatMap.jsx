import { useEffect, useMemo, useRef, useState } from 'react';
import DeckGL from '@deck.gl/react';
import { OrthographicView } from '@deck.gl/core';
import { ScatterplotLayer } from '@deck.gl/layers';
import COUNTRIES from './data/countries.json';
import LAND from './data/land.json';

// Plain lon/lat (equirectangular) projection, so the dotted map matches the design.
const VIEW = new OrthographicView({ flipY: false });
const LAT_TOP = 80, LAT_BOTTOM = -58;
const ORANGE = [255, 138, 61], BLUE = [77, 163, 255];
const RECENT = 2 * 3600;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const reducedMotion =() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function ThreatMap({ events, now }) {
  const box = useRef(null);
  const [width, setWidth] = useState(1200);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion()) return;
    let raf, last = 0;
    const tick = (t) => {
      if (t - last > 33) { setPhase((t % 2400) / 2400); last = t; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // One pin per country and layer, sized by count.
  const groups = useMemo(() => {
    const m = new Map();
    for (const e of events) {
      const key = e.k + e.cc;
      const g = m.get(key) || { k: e.k, cc: e.cc, n: 0, actors: {}, latest: 0 };
      g.n++; g.latest = Math.max(g.latest, e.t);
      g.actors[e.a] = (g.actors[e.a] || 0) + 1;
      m.set(key, g);
    }
    return [...m.values()].map((g) => {
      const [name, lat, lon] = COUNTRIES[g.cc];
      const top = Object.entries(g.actors).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a]) => a);
      return { ...g, name, top, pos: [lon + (g.k === 'c' ? 1.6 : 0), lat + (g.k === 'c' ? -1.2 : 0)], fresh: now - g.latest < RECENT };
    });
  }, [events, now]);

  const scale = width / 360;
  const viewState = { target: [0, (LAT_TOP + LAT_BOTTOM) / 2, 0], zoom: Math.log2(scale) };
  const k = Math.min(1, Math.max(0.4, width / 1100));
  const radius = (d) => Math.min(4 + Math.sqrt(d.n) * 2.2, 20) * k;
  const color = (d) => (d.k === 'v' ? ORANGE : BLUE);

  const layers = [
    new ScatterplotLayer({
      id: 'land', data: LAND, getPosition: (d) => d,
      radiusUnits: 'pixels', getRadius: Math.max(scale * 0.62, 1), getFillColor: [51, 65, 90],
      updateTriggers: { getRadius: scale },
    }),
    new ScatterplotLayer({
      id: 'glow', data: groups, getPosition: (d) => d.pos, radiusUnits: 'pixels',
      getRadius: (d) => radius(d) * 2.2, getFillColor: (d) => [...color(d), 45],
      updateTriggers: { getRadius: k },
    }),
    new ScatterplotLayer({
      id: 'pulse', data: groups.filter((g) => g.fresh), getPosition: (d) => d.pos, radiusUnits: 'pixels',
      filled: false, stroked: true, lineWidthUnits: 'pixels', getLineWidth: 1.5,
      getRadius: (d) => radius(d) * (1 + phase * 2), getLineColor: (d) => [...color(d), Math.round(230 * (1 - phase))],
      updateTriggers: { getRadius: phase, getLineColor: phase },
    }),
    new ScatterplotLayer({
      id: 'pins', data: groups, getPosition: (d) => d.pos, radiusUnits: 'pixels', pickable: true,
      getRadius: radius, getFillColor: color, updateTriggers: { getRadius: k },
    }),
  ];

  // Feed text is untrusted: escape before it goes into the tooltip's HTML.
  const tooltip = ({ object: d }) => d && {
    html: `<strong>${esc(d.name)}</strong><br>${d.n} ${d.k === 'v' ? (d.n === 1 ? 'victim claim' : 'victim claims') : (d.n === 1 ? 'C2 server' : 'C2 servers')}<br><span>${d.top.map(esc).join(' · ')}</span>`,
    className: 'map-tip',
  };

  return (
    <div ref={box} className="map-canvas" aria-hidden="true">
      <DeckGL views={VIEW} viewState={viewState} controller={false} layers={layers} getTooltip={tooltip} />
    </div>
  );
}
