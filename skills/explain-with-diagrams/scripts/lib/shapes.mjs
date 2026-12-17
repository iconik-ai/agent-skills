// Node sizing shared by the layouts, plus generic connector-label placement.
import { wrap, widest, measure } from './text.mjs';

export const FONT = { label: 15, tag: 12, edge: 13, small: 12.5, title: 14 };
export const LINE = { label: 19, tag: 14, edge: 16 };
export const HEADROOM = 1.06; // text estimate safety margin (see layout.md)
export const MARGIN = 24;
// Narrowest box: the widest tag measured in Chrome on macOS ("EXTERNAL", 70.3 px
// at 12 px with 0.06 em tracking) plus 6 % headroom and 16 px padding each side
// is 106.5 px; rounded up to 108. It also leaves room for seven connector ends
// 13 px apart on one face.
export const MIN_W = 108;
// Default delivery width: the diagram frame inside the page's 880px column.
export const DEFAULT_WIDTH = 840;

// Text tag per node type, so colour is never the only cue. Types without a tag
// are the default box of their kind.
export const TAGS = {
  store: 'store', queue: 'queue', external: 'external', actor: 'person',
  decision: 'decision', wait: 'wait', start: 'start', end: 'end', final: 'final',
  junction: 'junction', input: 'input',
};

// role = colour family, shape = outline drawn by svg.mjs
export function roleOf(kind, type) {
  if (kind === 'process') {
    if (type === 'start' || type === 'end') return { role: 'terminal', shape: 'pill' };
    if (type === 'decision') return { role: 'decision', shape: 'hex' };
    if (type === 'wait') return { role: 'wait', shape: 'dashed' };
    if (type === 'input') return { role: 'actor', shape: 'slant' };
    return { role: 'step', shape: 'rect' };
  }
  if (kind === 'states') {
    if (type === 'initial') return { role: 'terminal', shape: 'dot' };
    if (type === 'final') return { role: 'final', shape: 'double' };
    return { role: 'service', shape: 'round' };
  }
  const map = {
    store: ['store', 'cyl'], queue: ['queue', 'queue'], external: ['external', 'dashed'],
    actor: ['actor', 'pill'], decision: ['decision', 'hex'],
  };
  const [role, shape] = map[type] || ['service', 'rect'];
  return { role, shape };
}

export function sizeNode(kind, n, maxText = 176) {
  const { role, shape } = roleOf(kind, n.type);
  if (shape === 'dot') return { role, shape, w: 22, h: 22, lines: [], tag: '' };
  const tag = TAGS[n.type] || '';
  const lines = wrap(n.label ?? n.id, maxText, FONT.label, { bold: true });
  const textW = widest(lines, FONT.label, { bold: true }) * HEADROOM;
  const tagW = tag ? measure(tag, FONT.tag, { caps: true, tracking: 0.06 }) * HEADROOM : 0;
  const detail = n.detail ? wrap(n.detail, maxText, FONT.edge) : [];
  const detailW = widest(detail, FONT.edge) * HEADROOM;
  let w = Math.max(MIN_W, Math.ceil(Math.max(textW, tagW, detailW)) + 32);
  let h = lines.length * LINE.label + (tag ? LINE.tag + 2 : 0) + (detail.length ? detail.length * LINE.edge + 6 : 0) + 24;
  if (shape === 'hex') w += 30;
  if (shape === 'slant') w += 20;
  if (shape === 'pill') w += 12;
  if (shape === 'cyl') h += 14;
  if (shape === 'queue') w += 16;
  if (shape === 'double') { w += 8; h += 8; }
  return { role, shape, w, h, lines, tag, detail };
}

export function labelBox(text, maxW = 168) {
  const lines = wrap(text, maxW, FONT.edge);
  const w = Math.ceil(widest(lines, FONT.edge) * HEADROOM) + 14;
  const h = lines.length * LINE.edge + 8;
  return { lines, w, h };
}

const hit = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
export { hit as boxesOverlap };

function segHitsBox(p, q, b) {
  // orthogonal segments only
  const x1 = Math.min(p[0], q[0]), x2 = Math.max(p[0], q[0]);
  const y1 = Math.min(p[1], q[1]), y2 = Math.max(p[1], q[1]);
  return x1 <= b.x + b.w && x2 >= b.x && y1 <= b.y + b.h && y2 >= b.y;
}

// Place each connector label on its own path: try the middle of each segment
// (longest first), then slide along it, then sit beside it. Score by overlap
// with nodes, earlier labels and other connectors; keep the cheapest.
export function placeLabels(geo, edges, obstacles = []) {
  const placed = [...obstacles.filter(Boolean)];
  const nodes = geo.nodes;
  for (const e of edges) {
    if (!e.label) continue;
    const box = labelBox(e.label);
    const segs = [];
    for (let i = 0; i < e.points.length - 1; i++) {
      const p = e.points[i], q = e.points[i + 1];
      segs.push({ p, q, len: Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]), i });
    }
    const fits = s => (s.p[1] === s.q[1] ? s.len - 20 >= box.w : s.len - 16 >= box.h);
    segs.sort((a, b) => (fits(b) - fits(a)) || (b.len - a.len));
    let best = null;
    segs.forEach((s, rank) => {
      const horiz = s.p[1] === s.q[1];
      for (const t of [0.5, 0.35, 0.65, 0.2, 0.8]) {
        const cx = s.p[0] + (s.q[0] - s.p[0]) * t, cy = s.p[1] + (s.q[1] - s.p[1]) * t;
        const offs = horiz ? [[0, 0], [0, -box.h / 2 - 3], [0, box.h / 2 + 3]] : [[0, 0], [box.w / 2 + 4, 0], [-box.w / 2 - 4, 0]];
        offs.forEach(([dx, dy], oi) => {
          const b = { x: cx + dx - box.w / 2, y: cy + dy - box.h / 2, w: box.w, h: box.h };
          let cost = rank * 3 + Math.abs(t - 0.5) * 6 + oi * 4;
          if (!fits(s)) cost += 30;
          for (const n of nodes) if (hit(b, n, 3)) cost += 1000;
          for (const l of placed) if (hit(b, l, 2)) cost += 1000;
          if (b.x < 2 || b.y < 2 || b.x + b.w > geo.width - 2 || b.y + b.h > geo.height - 2) cost += 500;
          for (const o of edges) {
            if (o === e) continue;
            for (let k = 0; k < o.points.length - 1; k++) if (segHitsBox(o.points[k], o.points[k + 1], b)) cost += 25;
          }
          if (!best || cost < best.cost) best = { cost, b };
        });
      }
    });
    if (best) {
      e.labelBox = { ...best.b, lines: box.lines };
      placed.push(e.labelBox);
    }
  }
}

// Group titles sit inside the frame's top band; pick the corner that no
// connector crosses, and give the text a backing so lines pass under it.
export function placeGroupTitles(geo) {
  for (const g of geo.groups) {
    // a title wider than its frame is cut with an ellipsis; the full name stays in the text version
    let text = String(g.label || g.id);
    const fits = t => Math.ceil(measure(t, FONT.small, { bold: true }) * HEADROOM) + 12 <= g.w - 16;
    if (!fits(text)) { while (text.length > 1 && !fits(text + '…')) text = text.slice(0, -1); text = text.trimEnd() + '…'; }
    const w = Math.min(g.w - 16, Math.ceil(measure(text, FONT.small, { bold: true }) * HEADROOM) + 12), h = 20;
    const cands = [{ x: g.x + 8, y: g.y + 6 }, { x: g.x + g.w - 8 - w, y: g.y + 6 }];
    let best = null;
    for (const c of cands) {
      const b = { ...c, w, h };
      let cost = 0;
      for (const e of geo.edges) for (let k = 0; k < e.points.length - 1; k++) if (segHitsBox(e.points[k], e.points[k + 1], b)) cost++;
      for (const n of geo.nodes) if (hit(b, n)) cost += 10;
      if (!best || cost < best.cost) best = { cost, b };
    }
    g.title = { ...best.b, text };
  }
}
