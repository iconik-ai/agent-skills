// Hierarchy: a top-down tree when it is small enough to read across the
// delivery width, otherwise an indented outline that grows downwards.
import { sizeNode, MARGIN, DEFAULT_WIDTH } from './shapes.mjs';

export function flattenTree(root) {
  const out = [];
  const walk = (n, depth, parent, path) => {
    const id = n.id || path;
    out.push({ ...n, id, depth, parent, children: undefined, kids: (n.children || []).length });
    (n.children || []).forEach((c, i) => walk(c, depth + 1, id, `${path}.${i + 1}`));
  };
  if (root) walk(root, 0, null, 'h1');
  return out;
}

export function layoutTree(spec, opts = {}) {
  const items = flattenTree(spec.root);
  const role = d => (d === 0 ? 'terminal' : d === 1 ? 'service' : 'step');
  const deliver = opts.width || spec.width || DEFAULT_WIDTH;
  const leaves = items.filter(i => !i.kids).length;
  const depth = Math.max(...items.map(i => i.depth));
  const sized = items.map(i => {
    const s = sizeNode('system', { label: i.label }, 150);
    return { ...i, ...s, role: role(i.depth), shape: i.depth === 0 ? 'pill' : 'rect', tag: '' };
  });
  const byId = new Map(sized.map(n => [n.id, n]));
  const kids = id => sized.filter(n => n.parent === id);
  const edges = [];
  let width, height;
  const topDownWidth = sized.filter(n => !n.kids).reduce((s, n) => s + n.w + 22, 0) + MARGIN * 2;
  const mode = spec.layout || (leaves <= 8 && depth <= 3 && topDownWidth <= deliver ? 'top-down' : 'indented');
  if (mode === 'top-down') {
    const levelH = [];
    for (const n of sized) levelH[n.depth] = Math.max(levelH[n.depth] || 0, n.h);
    const Y = []; let y = MARGIN;
    levelH.forEach((h, d) => { Y[d] = y; y += h + 56; });
    let x = MARGIN;
    const place = n => {
      const ks = kids(n.id);
      if (!ks.length) { n.x = x; x += n.w + 22; }
      else { ks.forEach(place); const a = ks[0], b = ks[ks.length - 1]; n.x = (a.x + b.x + b.w) / 2 - n.w / 2; }
      n.y = Y[n.depth] + (levelH[n.depth] - n.h) / 2;
    };
    place(sized[0]);
    const minX = Math.min(...sized.map(n => n.x));
    if (minX < MARGIN) for (const n of sized) n.x += MARGIN - minX;
    for (const n of sized) if (n.parent) {
      const p = byId.get(n.parent), my = Y[n.depth] - 28;
      edges.push({ id: `t-${n.id}`, from: p.id, to: n.id, head: 'none', points: [[p.x + p.w / 2, p.y + p.h], [p.x + p.w / 2, my], [n.x + n.w / 2, my], [n.x + n.w / 2, n.y]] });
    }
    width = Math.max(...sized.map(n => n.x + n.w)) + MARGIN;
    height = y - 56 + MARGIN;
  } else {
    let y = MARGIN;
    for (const n of sized) {
      const s = sizeNode('system', { label: n.label }, 360);
      Object.assign(n, { w: s.w, h: s.h - 4, lines: s.lines, x: MARGIN + n.depth * 40, y });
      y += n.h + 12;
    }
    for (const n of sized) if (n.parent) {
      const p = byId.get(n.parent);
      edges.push({ id: `t-${n.id}`, from: p.id, to: n.id, head: 'none', points: [[p.x + 20, p.y + p.h], [p.x + 20, n.y + n.h / 2], [n.x, n.y + n.h / 2]] });
    }
    width = Math.max(...sized.map(n => n.x + n.w)) + MARGIN;
    height = y - 12 + MARGIN;
  }
  return { kind: 'hierarchy', dir: mode === 'top-down' ? 'TB' : 'indented', width: Math.ceil(width), height: Math.ceil(height), nodes: sized, edges, labels: [], groups: [], extras: [], texts: [] };
}
