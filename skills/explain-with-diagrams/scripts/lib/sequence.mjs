// Message sequence: one column lane per participant, one row per message.
// Lane spacing grows until every message label fits between its two lanes.
import { sizeNode, labelBox, FONT, LINE, MARGIN } from './shapes.mjs';
import { wrap, widest, esc } from './text.mjs';

const ROW = 40, SELF_W = 28;

export function layoutSequence(spec) {
  const P = spec.participants.map(p => ({ ...p, ...sizeNode('system', p, 140) }));
  const idx = new Map(P.map((p, i) => [p.id, i]));
  const items = spec.messages || [];
  const gaps = P.map((p, i) => (i < P.length - 1 ? (p.w + P[i + 1].w) / 2 + 40 : 0));
  // widen gaps so labels fit
  const spans = items.map((m, k) => ({ m, k })).filter(({ m }) => m.from && m.to && idx.has(m.from) && idx.has(m.to));
  spans.sort((a, b) => Math.abs(idx.get(a.m.from) - idx.get(a.m.to)) - Math.abs(idx.get(b.m.from) - idx.get(b.m.to)));
  for (const { m } of spans) {
    const a = idx.get(m.from), b = idx.get(m.to);
    const lb = m.label ? labelBox(m.label, 220) : { w: 0 };
    if (a === b) { if (a < P.length - 1) gaps[a] = Math.max(gaps[a], SELF_W + lb.w + 30); continue; }
    const [i, j] = a < b ? [a, b] : [b, a];
    const have = gaps.slice(i, j).reduce((s, g) => s + g, 0);
    const need = lb.w + 40;
    if (need > have) for (let g = i; g < j; g++) gaps[g] += (need - have) / (j - i);
  }
  const X = []; let x = MARGIN + P[0].w / 2;
  P.forEach((p, i) => { X[i] = x; x += gaps[i]; });
  const lastSelf = items.some(m => m.from && m.from === m.to && idx.get(m.from) === P.length - 1);
  let width = X[P.length - 1] + P[P.length - 1].w / 2 + MARGIN;
  if (lastSelf) width += 180;
  const headH = Math.max(...P.map(p => p.h));
  const nodes = P.map((p, i) => ({ ...p, x: X[i] - p.w / 2, y: MARGIN + (headH - p.h) / 2 }));

  const edges = [], labels = [], extras = [], frames = [];
  let y = MARGIN + headH + 26;
  const frameAt = new Map();
  for (const f of spec.frames || []) { if (!frameAt.has(f.from)) frameAt.set(f.from, []); frameAt.get(f.from).push(f); }
  const open = [];
  items.forEach((m, k) => {
    for (const f of frameAt.get(k) || []) { y += 30; open.push({ f, top: y - 26 }); }
    if (m.note) {
      const over = (m.over || [m.from]).filter(id => idx.has(id)).map(id => idx.get(id));
      const lo = Math.min(...over), hi = Math.max(...over);
      const lines = wrap(m.note, Math.max(160, X[hi] - X[lo] + 60), FONT.small);
      const w = Math.max(X[hi] - X[lo] + 80, widest(lines, FONT.small) * 1.06 + 24), h = lines.length * LINE.edge + 14;
      const bx = (X[lo] + X[hi]) / 2 - w / 2;
      const box = { x: bx, y, w, h };
      labels.push({ ...box, svg: `<g class="note" aria-hidden="true"><rect x="${bx}" y="${y}" width="${w}" height="${h}" rx="6" style="fill:var(--decision-fill);stroke:var(--decision-stroke)"/>${lines.map((l, i) => `<text x="${bx + w / 2}" y="${y + 19 + i * LINE.edge}" text-anchor="middle" style="font-size:${FONT.small}px">${esc(l)}</text>`).join('')}</g>` });
      y += h + 14;
    } else if (m.wait) {
      const lb = labelBox(m.wait, 260);
      const x1 = X[0] - 30, x2 = X[P.length - 1] + 30, cy = y + 14;
      extras.push(`<path class="edge" style="stroke-dasharray:2 5" d="M${x1} ${cy}H${x2}" aria-hidden="true"/>`);
      const bx = (x1 + x2) / 2 - lb.w / 2;
      labels.push({ x: bx, y: cy - lb.h / 2, w: lb.w, h: lb.h, svg: `<g class="elabel" aria-hidden="true"><rect x="${bx}" y="${cy - lb.h / 2}" width="${lb.w}" height="${lb.h}" rx="${lb.h / 2}" style="stroke:var(--wait-stroke);stroke-dasharray:4 3"/>${lb.lines.map((l, i) => `<text x="${bx + lb.w / 2}" y="${cy - lb.h / 2 + 16 + i * LINE.edge}" text-anchor="middle" font-style="italic">${esc(l)}</text>`).join('')}</g>` });
      y += 28 + lb.h;
    } else if (idx.has(m.from) && idx.has(m.to)) {
      const a = idx.get(m.from), b = idx.get(m.to);
      const lb = m.label ? labelBox(m.label, 220) : null;
      const lh = lb ? lb.h - 4 : 0;
      const style = m.style === 'reply' ? 'reply' : 'call';
      const head = m.style === 'async' || m.style === 'reply' ? 'open' : 'filled';
      if (a === b) {
        const ly = y + lh / 2 + 2;
        const pts = [[X[a], ly], [X[a] + SELF_W, ly], [X[a] + SELF_W, ly + 22], [X[a] + 3, ly + 22]];
        edges.push({ id: `m${k}`, from: m.from, to: m.to, style, head, points: pts, label: m.label });
        if (lb) {
          const bx = X[a] + SELF_W + 8;
          labels.push({ x: bx, y: ly - 2, w: lb.w, h: lb.h, svg: lineText(lb, bx, ly - 2, 'start') });
        }
        y += Math.max(ROW, 22 + (lb ? lb.h : 0)) + 16;
      } else {
        const ay = y + lh + 6;
        const dir = b > a ? 1 : -1;
        edges.push({ id: `m${k}`, from: m.from, to: m.to, style, head, points: [[X[a], ay], [X[b] - dir * 2, ay]], label: m.label });
        if (lb) {
          const cx = (X[a] + X[b]) / 2;
          labels.push({ x: cx - lb.w / 2, y: y - 2, w: lb.w, h: lb.h - 2, svg: lineText(lb, cx, y - 2, 'middle') });
        }
        y = ay + 22;
      }
    }
    for (let o = open.length - 1; o >= 0; o--) {
      if (open[o].f.to === k) {
        const { f, top } = open.splice(o, 1)[0];
        frames.push({ f, top, bottom: y - 4, depth: open.length });
        y += 10;
      }
    }
  });
  const bottom = y + 8;
  for (const { f, top, bottom: b, depth } of frames) {
    const x1 = X[0] - 60 + depth * 10, x2 = X[P.length - 1] + 60 - depth * 10 + (lastSelf ? 160 : 0);
    const kw = (f.type || 'opt').toUpperCase();
    const tw = Math.ceil(widest([kw + '  ' + (f.label || '')], FONT.small, { bold: true }) * 1.1) + 18;
    extras.unshift(`<g class="frame" aria-hidden="true"><rect x="${x1}" y="${top}" width="${x2 - x1}" height="${b - top}" rx="8" style="fill:none;stroke:var(--groupStroke);stroke-dasharray:6 4"/><path d="M${x1} ${top + 22}H${x1 + tw}L${x1 + tw + 8} ${top + 14}V${top}" style="fill:none;stroke:var(--groupStroke)"/><text x="${x1 + 8}" y="${top + 16}" style="fill:var(--groupInk);font-size:${FONT.small}px;font-weight:650"><tspan class="tag" style="fill:var(--groupInk)">${esc(kw)}</tspan> ${esc(f.label || '')}</text></g>`);
    labels.push({ x: x1 + 1, y: top + 1, w: tw, h: 20, frame: true });
  }
  for (let i = 0; i < P.length; i++) extras.unshift(`<path class="grid" style="stroke-dasharray:4 4;stroke:var(--edge);opacity:.55" d="M${X[i]} ${MARGIN + headH}V${bottom}" aria-hidden="true"/>`);
  return { kind: 'sequence', dir: 'LR', width: Math.ceil(width + (frames.length ? 40 : 0)), height: Math.ceil(bottom + MARGIN), nodes, edges, labels, groups: [], extras, texts: [] };
}

function lineText(lb, x, y, anchor) {
  return `<g aria-hidden="true">${lb.lines.map((l, i) => `<text x="${x}" y="${y + 13 + i * LINE.edge}" text-anchor="${anchor}" style="font-size:${FONT.edge}px">${esc(l)}</text>`).join('')}</g>`;
}
