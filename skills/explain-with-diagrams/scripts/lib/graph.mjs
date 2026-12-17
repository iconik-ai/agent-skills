// Layered layout for system maps, processes and states.
//  1. Reading trunk (the main path); return edges found by a depth-first walk.
//  2. Layers by longest path. Node layers sit on even ranks; every connector
//     gets its label slot on the odd rank between, and long connectors get a
//     waypoint on every rank they cross, so nothing is drawn through a box.
//  3. Crossing reduction: alternating barycentre sweeps plus adjacent swaps,
//     keeping the best order seen. Group members stay contiguous per rank.
//  4. Across coordinates by priority placement: trunk on one straight line,
//     long connectors straight, everything else near its neighbours.
//  5. Orthogonal routing: bends use tracks in the gaps between ranks, ordered
//     so they do not cross each other; return connectors run round the outside
//     in their own lane; self-loops sit on a free face with the label beyond.
import { sizeNode, labelBox, placeGroupTitles, MARGIN, DEFAULT_WIDTH } from './shapes.mjs';

const GAP = { node: 36, mixed: 22, thin: 14 };
const PAD = 14, TRACK = 14, LABEL_GAP = 18, FRAME = 16, TITLE = 26, LOOP = 26, PORT = 13;
const SWEEPS = 24, PASSES = 10, CAP = 400; // hard caps on every loop that repeats

// The reading trunk: the spec's `main`, else from the start node along the first
// listed way out (system maps prefer a way out that leads further).
export function trunkRoute(spec) {
  if (Array.isArray(spec.main) && spec.main.length) return spec.main.filter(id => spec.nodes.some(n => n.id === id));
  const incoming = new Set(spec.edges.map(e => e.to));
  const start = spec.nodes.find(n => ['start', 'initial'].includes(n.type)) || spec.nodes.find(n => !incoming.has(n.id)) || spec.nodes[0];
  if (!start) return [];
  const path = [start.id], seen = new Set(path);
  for (let cur = start.id, guard = 0; guard < CAP; guard++) {
    const outs = spec.edges.filter(e => e.from === cur && !seen.has(e.to) && e.to !== cur);
    const goesOn = e => spec.edges.some(x => x.from === e.to && !seen.has(x.to));
    const next = outs.find(e => e.main === true) ||
      (spec.kind === 'system' ? outs.find(e => e.main !== false && e.style !== 'optional' && goesOn(e)) : null) ||
      outs.find(e => e.main !== false && !['async', 'optional'].includes(e.style)) || null;
    if (!next) break;
    path.push(next.to); seen.add(next.to); cur = next.to;
  }
  return path;
}

export function layoutGraph(spec, opts = {}) {
  const deliver = opts.width || spec.width || DEFAULT_WIDTH;
  let geo;
  if (spec.direction === 'LR' || spec.direction === 'TB') geo = build(spec, spec.direction);
  else {
    const lr = build(spec, 'LR');
    geo = lr.width <= deliver ? lr : (tb => (tb.width <= lr.width ? tb : lr))(build(spec, 'TB'));
  }
  const boxes = [...geo.nodes, ...geo.edges.filter(e => e.labelBox).map(e => ({ ...e.labelBox, own: e }))];
  for (const e of geo.edges) e.points = unjog(e, boxes);
  for (const b of boxes) if (b.own) Object.assign(b.own.labelBox, { x: b.x, y: b.y });
  return geo;
}

// A step of under JOG px between two parallel runs reads as a drawing error, not
// a turn: line the runs up (taking the edge's own label along) when that moves
// nothing onto a box. 20 px is a little over one port spacing plus a label pad.
const JOG = 20;
function unjog(e, boxes) {
  let p = e.points.map(q => [...q]);
  // first make slight slants straight: forward from the tail, then back from the head
  const n = p.length - 1;
  const slant = (u, v, i) => { const d = Math.abs(u[i] - v[i]); return d > 0 && d < JOG && Math.abs(u[1 - i] - v[1 - i]) > 2 * d; };
  for (let k = 1; k < n; k++) for (const i of [0, 1]) if (slant(p[k - 1], p[k], i)) p[k][i] = p[k - 1][i];
  for (let k = n; k > 1; k--) for (const i of [0, 1]) if (slant(p[k - 1], p[k], i)) p[k - 1][i] = p[k][i];
  // drop repeated points and points in the middle of a straight run, so every corner is a real turn
  const tidy = q => {
    q = q.filter((v, j) => j === 0 || v[0] !== q[j - 1][0] || v[1] !== q[j - 1][1]);
    return q.filter((v, j) => j === 0 || j === q.length - 1 || !((q[j - 1][0] === v[0] && v[0] === q[j + 1][0]) || (q[j - 1][1] === v[1] && v[1] === q[j + 1][1])));
  };
  p = tidy(p);
  for (let k = 1; k < p.length - 2; k++) {
    const [a, b, c, d] = [p[k - 1], p[k], p[k + 1], p[k + 2]];
    const vert = a[0] === b[0] && c[0] === d[0] && b[1] === c[1] && Math.abs(b[0] - c[0]) < JOG && Math.abs(b[0] - c[0]) > 0;
    const horz = a[1] === b[1] && c[1] === d[1] && b[0] === c[0] && Math.abs(b[1] - c[1]) < JOG && Math.abs(b[1] - c[1]) > 0;
    if (!vert && !horz) continue;
    const i = vert ? 0 : 1, last = k + 2 === p.length - 1;
    // move the shorter neighbour run; never move a run's end that sits on a node face
    const lenBefore = Math.abs(b[1 - i] - a[1 - i]), lenAfter = Math.abs(d[1 - i] - c[1 - i]);
    const moveAfter = (lenAfter <= lenBefore && !last) || k - 1 === 0;
    if (moveAfter && last) continue;
    const q = p.map(x => [...x]);
    const [r0, r1, to] = moveAfter ? [k + 1, k + 2, b[i]] : [k - 1, k, c[i]];
    const from = q[r0][i];
    q[r0][i] = to; q[r1][i] = to;
    // the edge's own label rides along if it sits on the moved run
    const own = boxes.find(bx => bx.own === e);
    const lo = Math.min(p[r0][1 - i], p[r1][1 - i]), hi = Math.max(p[r0][1 - i], p[r1][1 - i]);
    const xy = bx => (i === 0 ? [bx.x + bx.w / 2, bx.y + bx.h / 2] : [bx.y + bx.h / 2, bx.x + bx.w / 2]);
    const rides = own && Math.abs(xy(own)[0] - from) < 1 && xy(own)[1] > lo && xy(own)[1] < hi;
    const moved = rides ? { ...own, [i === 0 ? 'x' : 'y']: own[i === 0 ? 'x' : 'y'] + to - from } : own;
    const ov = (a, bx) => a.x < bx.x + bx.w && bx.x < a.x + a.w && a.y < bx.y + bx.h && bx.y < a.y + a.h;
    const segs = q.slice(1).map((v, j) => [q[j], v]);
    const hits = boxes.some(bx => bx.own !== e && bx.id !== e.from && bx.id !== e.to && (segs.some(([u, v]) =>
      Math.min(u[0], v[0]) < bx.x + bx.w - 1 && Math.max(u[0], v[0]) > bx.x + 1 && Math.min(u[1], v[1]) < bx.y + bx.h - 1 && Math.max(u[1], v[1]) > bx.y + 1) || (rides && ov(moved, bx))));
    if (hits || (own && !rides && segs.some(([u, v]) => Math.min(u[0], v[0]) < own.x + own.w - 1 && Math.max(u[0], v[0]) > own.x + 1 && Math.min(u[1], v[1]) < own.y + own.h - 1 && Math.max(u[1], v[1]) > own.y + 1) && !segsOld(p, own))) continue;
    if (rides) Object.assign(own, { x: moved.x, y: moved.y });
    p = tidy(q);
    k = 0;
  }
  return p;
}

// does the path already pass through this box (a label sitting on its own line)?
const segsOld = (p, bx) => p.slice(1).some((v, j) => { const u = p[j]; return Math.min(u[0], v[0]) < bx.x + bx.w - 1 && Math.max(u[0], v[0]) > bx.x + 1 && Math.min(u[1], v[1]) < bx.y + bx.h - 1 && Math.max(u[1], v[1]) > bx.y + 1; });

// how far connector ends stay from the corners of a lead or trail face
const inset = (n, LR) => {
  if (n.shape === 'hex') return LR ? n.across / 2 : 22;
  if (n.shape === 'pill') return LR ? n.across / 2 - 6 : n.across / 2 - n.along / 2 + 8;
  if (n.shape === 'dot') return n.across / 2;
  return Math.max(10, n.across * 0.18);
};
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

function build(spec, dir) {
  const LR = dir === 'LR', kind = spec.kind;
  const xy = (u, v) => (LR ? [u, v] : [v, u]); // u = along the reading direction, v = across it
  const N = new Map(spec.nodes.map(n => { const s = sizeNode(kind, n); return [n.id, { ...n, ...s, along: LR ? s.w : s.h, across: LR ? s.h : s.w }]; }));
  const all = spec.edges.filter(e => N.has(e.from) && N.has(e.to)).map((e, i) => ({ ...e, id: e.id || `e${i}` }));
  const trunk = trunkRoute(spec), onTrunk = new Set(trunk);
  const selfs = all.filter(e => e.from === e.to), links = all.filter(e => e.from !== e.to);
  const nb = new Map([...N.keys()].map(k => [k, new Set()]));
  for (const e of links) { nb.get(e.from).add(e.to); nb.get(e.to).add(e.from); }

  // side things (system maps): a leaf with one neighbour sits beside it, at most one per side
  const satOf = new Map(), satCount = new Map();
  if (kind === 'system') for (const [id, set] of nb) {
    if (set.size !== 1 || onTrunk.has(id) || N.get(id).pin || selfs.some(e => e.from === id)) continue;
    const o = [...set][0], k = satCount.get(o) || 0;
    if (nb.get(o).size < 2 || k >= 2 || satOf.has(o)) continue;
    satCount.set(o, k + 1); satOf.set(id, { owner: o, side: k === 0 ? 1 : -1 });
  }
  const core = [...N.keys()].filter(id => !satOf.has(id));
  const isSatEdge = e => satOf.has(e.from) || satOf.has(e.to);

  // return edges: depth-first from the trunk start, trunk edges first
  const trunkPair = new Set(trunk.slice(1).map((id, i) => `${trunk[i]}>${id}`));
  const outs = new Map(core.map(id => [id, []]));
  for (const e of links) if (!isSatEdge(e)) outs.get(e.from).push(e);
  for (const list of outs.values()) list.sort((a, b) => trunkPair.has(`${b.from}>${b.to}`) - trunkPair.has(`${a.from}>${a.to}`));
  const back = new Set(), state = new Map();
  const visit = id => {
    state.set(id, 1);
    for (const e of outs.get(id)) { const s = state.get(e.to); if (s === 1) back.add(e.id); else if (!s) visit(e.to); }
    state.set(id, 2);
  };
  for (const id of [...trunk, ...core]) if (!state.get(id)) visit(id);
  const tIdx = new Map(trunk.map((id, i) => [id, i]));
  for (const e of links) if (!isSatEdge(e) && tIdx.has(e.from) && tIdx.has(e.to) && tIdx.get(e.to) < tIdx.get(e.from)) back.add(e.id);

  // layers: longest path; pinned columns fixed; sources pulled next to their first successor
  const pinned = id => Number.isInteger(N.get(id).pin?.col);
  const layer = new Map(core.map(id => [id, pinned(id) ? N.get(id).pin.col : 0]));
  let fwd = links.filter(e => !isSatEdge(e) && !back.has(e.id));
  for (let pass = 0; pass <= core.length && pass < CAP; pass++) {
    let changed = false;
    for (const e of fwd) if (!pinned(e.to) && layer.get(e.to) < layer.get(e.from) + 1) { layer.set(e.to, layer.get(e.from) + 1); changed = true; }
    if (!changed) break;
  }
  for (const id of core) {
    if (onTrunk.has(id) || pinned(id) || fwd.some(e => e.to === id)) continue;
    const succ = fwd.filter(e => e.from === id).map(e => layer.get(e.to));
    if (succ.length) layer.set(id, Math.max(0, Math.min(...succ) - 1));
  }
  for (const e of fwd) if (layer.get(e.to) <= layer.get(e.from)) back.add(e.id); // only possible with pins
  fwd = fwd.filter(e => !back.has(e.id));
  for (const [id, s] of satOf) layer.set(id, layer.get(s.owner));
  const R = 2 * Math.max(0, ...layer.values()) + 1;

  // items: nodes, label slots and waypoints, one rank each
  const items = new Map(), ranks = Array.from({ length: R }, () => []);
  const add = it => { items.set(it.id, it); ranks[it.rank].push(it.id); return it; };
  for (const id of core) {
    const n = N.get(id);
    add({ id, type: 'node', node: n, rank: 2 * layer.get(id), along: n.along, across: n.across, group: n.group || null, prio: onTrunk.has(id) ? 1000 : 200 + nb.get(id).size, trunk: onTrunk.has(id), pinRow: n.pin?.row });
  }
  // long connectors into one target share a single line (a bus) once past their label
  const span = e => 2 * layer.get(e.to) - 2 * layer.get(e.from);
  const busTo = new Set([...new Set(fwd.map(e => e.to))].filter(t => fwd.filter(e => e.to === t && span(e) > 2 && !trunkPair.has(`${e.from}>${e.to}`)).length >= 2));
  const inKey = e => (busTo.has(e.to) && span(e) > 2 && !trunkPair.has(`${e.from}>${e.to}`) ? `bus:${e.to}` : e.id + ':i');
  const chains = [];
  for (const e of fwd) {
    const a = 2 * layer.get(e.from), b = 2 * layer.get(e.to);
    const lb = e.label ? labelBox(e.label) : null;
    const g = N.get(e.from).group && N.get(e.from).group === N.get(e.to).group ? N.get(e.from).group : null;
    const isTrunk = trunkPair.has(`${e.from}>${e.to}`), bus = inKey(e) !== e.id + ':i';
    const ids = [e.from];
    for (let r = a + 1; r < b; r++) {
      const lab = r === a + 1 && lb;
      const id = bus && r > a + 1 ? `bus:${e.to}~${r}` : `${e.id}~${r}`;
      if (!items.has(id)) add({ id, type: lab ? 'label' : 'dummy', edge: e, rank: r, box: lab ? lb : null,
        along: lab ? (LR ? lb.w : lb.h) : 0, across: lab ? (LR ? lb.h : lb.w) : 0, group: g,
        prio: isTrunk ? 1000 : id.startsWith('bus:') ? 600 : b - a > 2 ? 500 : 50, trunk: isTrunk });
      ids.push(id);
    }
    ids.push(e.to);
    chains.push({ e, ids, main: isTrunk });
  }
  const upN = new Map([...items.keys()].map(k => [k, []])), downN = new Map([...items.keys()].map(k => [k, []]));
  const link = (m, a, b) => { if (!m.get(a).includes(b)) m.get(a).push(b); };
  for (const { ids } of chains) for (let i = 0; i + 1 < ids.length; i++) { link(downN, ids[i], ids[i + 1]); link(upN, ids[i + 1], ids[i]); }

  // ---------- order inside ranks ----------
  const pos = new Map();
  const reindex = r => ranks[r].forEach((id, i) => pos.set(id, i));
  const seq = new Map(), seen = new Set();
  const dfs = id => { if (seen.has(id)) return; seen.add(id); seq.set(id, seq.size); for (const d of downN.get(id)) dfs(d); };
  for (const id of [...trunk.filter(id => items.has(id)), ...items.keys()]) dfs(id);
  ranks.forEach((list, r) => { list.sort((a, b) => seq.get(a) - seq.get(b)); reindex(r); });
  const pinFix = r => {
    const pins = ranks[r].filter(id => Number.isInteger(items.get(id).pinRow));
    for (const id of pins) { const l = ranks[r].filter(x => x !== id); l.splice(Math.min(items.get(id).pinRow, l.length), 0, id); ranks[r] = l; }
  };
  const sortRank = (r, ref) => {
    const key = new Map();
    for (const id of ranks[r]) {
      const ns = ref === 'up' ? upN.get(id) : downN.get(id);
      key.set(id, ns.length ? median(ns.map(x => pos.get(x))) : pos.get(id));
    }
    const blocks = new Map();
    for (const id of ranks[r]) { const g = items.get(id).group; const k = g ? 'g:' + g : 'i:' + id; if (!blocks.has(k)) blocks.set(k, []); blocks.get(k).push(id); }
    const list = [...blocks.values()].map(ids => ({ ids: ids.sort((a, b) => key.get(a) - key.get(b)), k: mean(ids.map(id => key.get(id))) }));
    list.sort((a, b) => a.k - b.k);
    ranks[r] = list.flatMap(b => b.ids);
    pinFix(r); reindex(r);
  };
  const crossBetween = r => {
    const segs = [];
    for (const id of ranks[r]) for (const d of downN.get(id)) segs.push([pos.get(id), pos.get(d)]);
    let c = 0;
    for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) if ((segs[i][0] - segs[j][0]) * (segs[i][1] - segs[j][1]) < 0) c++;
    return c;
  };
  const total = () => { let c = 0; for (let r = 0; r + 1 < R; r++) c += crossBetween(r); return c; };
  const pairCost = (u, v) => { // crossings caused by u sitting before v
    let c = 0;
    for (const nbrs of [upN, downN]) for (const a of nbrs.get(u)) for (const b of nbrs.get(v)) if (pos.get(a) > pos.get(b)) c++;
    return c;
  };
  const transpose = () => {
    for (let round = 0, better = true; better && round < 10; round++) {
      better = false;
      for (let r = 0; r < R; r++) for (let i = 0; i + 1 < ranks[r].length; i++) {
        const [u, v] = [ranks[r][i], ranks[r][i + 1]], [iu, iv] = [items.get(u), items.get(v)];
        if (iu.group !== iv.group || Number.isInteger(iu.pinRow) || Number.isInteger(iv.pinRow)) continue;
        if (pairCost(v, u) < pairCost(u, v)) { ranks[r][i] = v; ranks[r][i + 1] = u; reindex(r); better = true; }
      }
    }
  };
  const snap = () => ranks.map(l => [...l]);
  const start = snap();
  let best = total(), bestOrder = snap();
  for (const flip of [false, true]) { // two starting orders: depth-first, and its mirror
    start.forEach((l, r) => { ranks[r] = flip ? [...l].reverse() : [...l]; pinFix(r); reindex(r); });
    for (let it = 0; it < SWEEPS && best > 0; it++) {
      if (it % 2 === 0) for (let r = 1; r < R; r++) sortRank(r, 'up');
      else for (let r = R - 2; r >= 0; r--) sortRank(r, 'down');
      transpose();
      const c = total();
      if (c < best) { best = c; bestOrder = snap(); }
    }
  }
  bestOrder.forEach((l, r) => { ranks[r] = l; reindex(r); });

  // side things go next to their owner; self-loops reserve room on a free face
  for (const [id, s] of satOf) {
    const n = N.get(id), r = 2 * layer.get(id), e = links.find(x => x.from === id || x.to === id);
    const lb = e.label ? labelBox(e.label) : null;
    add({ id, type: 'node', node: n, rank: r, along: n.along, across: n.across, group: n.group || null, prio: 0, sat: s, satGap: Math.max(40, lb ? (LR ? lb.h : lb.w) + 24 : 0) });
    ranks[r].pop();
    const at = ranks[r].indexOf(s.owner);
    ranks[r].splice(s.side > 0 ? at + 1 : at, 0, id);
    reindex(r);
  }
  for (const it of items.values()) { it.resBefore = 0; it.resAfter = 0; }
  const loopSide = new Map();
  for (const e of selfs) {
    if (loopSide.has(e.from)) continue;
    const it = items.get(e.from), l = ranks[it.rank], i = l.indexOf(e.from);
    const side = i === l.length - 1 ? 1 : i === 0 ? -1 : (satOf.get(l[i + 1])?.owner === e.from ? -1 : 1);
    const lb = e.label ? labelBox(e.label) : null;
    const room = LOOP + (lb ? 6 + (LR ? lb.h : lb.w) : 4);
    if (side > 0) it.resAfter = room; else it.resBefore = room;
    loopSide.set(e.from, side);
  }

  // ---------- across coordinates ----------
  const gapOf = (a, b) => {
    if (b.sat?.owner === a.id) return b.satGap;
    if (a.sat?.owner === b.id) return a.satGap;
    const ga = a.group, gb = b.group;
    if ((ga || gb) && ga !== gb) return 2 * FRAME + 12 + (LR && gb ? TITLE : 0);
    if (a.type === 'node' && b.type === 'node') return GAP.node;
    return a.type === 'node' || b.type === 'node' ? GAP.mixed : GAP.thin;
  };
  const sep = (a, b) => a.across / 2 + a.resAfter + gapOf(a, b) + b.across / 2 + b.resBefore;
  const X = new Map();
  ranks.forEach(l => { let v = 0; l.forEach((id, i) => { if (i) v += sep(items.get(l[i - 1]), items.get(id)); X.set(id, v); }); });
  const place = (r, want) => {
    const l = ranks[r], n = l.length;
    if (!n) return;
    const S = [0];
    for (let i = 1; i < n; i++) S[i] = S[i - 1] + sep(items.get(l[i - 1]), items.get(l[i]));
    const x = l.map(id => X.get(id)), done = new Array(n).fill(false);
    const order = [...l.keys()].sort((i, j) => items.get(l[j]).prio - items.get(l[i]).prio);
    for (const i of order) {
      let lo = -Infinity, hi = Infinity;
      for (let j = 0; j < n; j++) if (done[j]) { if (j < i) lo = Math.max(lo, x[j] + S[i] - S[j]); else hi = Math.min(hi, x[j] - (S[j] - S[i])); }
      const w = want(l[i], x);
      x[i] = Math.min(hi, Math.max(lo, w ?? x[i]));
      done[i] = true;
      for (let k = i + 1; k < n && !done[k]; k++) x[k] = Math.max(x[k], x[k - 1] + S[k] - S[k - 1]);
      for (let k = i - 1; k >= 0 && !done[k]; k--) x[k] = Math.min(x[k], x[k + 1] - (S[k + 1] - S[k]));
    }
    l.forEach((id, i) => X.set(id, x[i]));
  };
  const wantFrom = which => (id, x) => {
    const it = items.get(id);
    if (it.trunk) return 0;
    if (id.startsWith('bus:')) return busX.get(id.slice(0, id.lastIndexOf('~')));
    if (it.sat) return X.get(it.sat.owner) + it.sat.side * sep(...(it.sat.side > 0 ? [items.get(it.sat.owner), it] : [it, items.get(it.sat.owner)]));
    const ns = which === 'up' ? upEff(id) : which === 'down' ? downEff(id) : [...upEff(id), ...downEff(id)];
    return ns.length ? median(ns.map(v => X.get(v))) : null;
  };
  // a node lines up with the node beyond a label slot, not with the slot itself
  const short = id => items.get(id).type === 'label' && !items.get(id).trunk && upN.get(id).length === 1 && items.get(upN.get(id)[0]).type === 'node' && items.get(downN.get(id)[0]).type === 'node';
  const upEff = id => upN.get(id).map(x => (items.get(id).type === 'node' && short(x) ? upN.get(x)[0] : x));
  const downEff = id => downN.get(id).map(x => (items.get(id).type === 'node' && short(x) ? downN.get(x)[0] : x));
  const busX = new Map(); // a bus runs straight: all its waypoints share the outermost position
  const busFix = () => { busX.clear(); for (const [id, it] of items) if (id.startsWith('bus:')) { const k = id.slice(0, id.lastIndexOf('~')); busX.set(k, Math.max(busX.get(k) ?? -Infinity, X.get(id))); } };
  for (let p = 0; p < PASSES; p++) {
    busFix();
    if (p === PASSES - 1) for (let r = 0; r < R; r++) place(r, wantFrom('both'));
    else if (p % 2 === 0) for (let r = 0; r < R; r++) place(r, wantFrom('up'));
    else for (let r = R - 1; r >= 0; r--) place(r, wantFrom('down'));
  }
  // label slots of one-step connectors: straight through when both faces allow it,
  // else in line with the target, so the only bend sits next to the source
  const faceRange = id => {
    const n = items.get(id).node, c = X.get(id), m = Math.min(inset(n, LR), n.across / 2);
    return [c - n.across / 2 + m, c + n.across / 2 - m];
  };
  for (let r = 1; r < R; r += 2) place(r, id => {
    if (!short(id)) return null;
    const [a1, b1] = faceRange(upN.get(id)[0]), [a2, b2] = faceRange(downN.get(id)[0]);
    const [a, b] = Math.max(a1, a2) <= Math.min(b1, b2) ? [Math.max(a1, a2), Math.min(b1, b2)] : [a2, b2];
    return Math.min(b, Math.max(a, X.get(id)));
  });
  // a frame never swallows a non-member: push intruders (and what lies beyond them) out
  const lo = id => X.get(id) - items.get(id).across / 2 - items.get(id).resBefore;
  const hi = id => X.get(id) + items.get(id).across / 2 + items.get(id).resAfter;
  const groups = (spec.groups || []).filter(g => [...items.values()].some(it => it.type === 'node' && it.node.group === g.id));
  for (let round = 0; round < 8; round++) {
    let moved = false;
    for (const g of groups) {
      const mem = [...items.values()].filter(it => it.type === 'node' && it.node.group === g.id);
      const r0 = Math.min(...mem.map(m => m.rank)), r1 = Math.max(...mem.map(m => m.rank));
      const a0 = Math.min(...mem.map(m => lo(m.id))) - FRAME - (LR ? TITLE : 0), a1 = Math.max(...mem.map(m => hi(m.id))) + FRAME;
      for (let r = r0; r <= r1; r++) for (const id of [...ranks[r]]) {
        const it = items.get(id);
        if (it.type !== 'node' || it.node.group === g.id || hi(id) <= a0 - 8 || lo(id) >= a1 + 8) continue;
        const l = ranks[r], i = l.indexOf(id);
        if (X.get(id) < (a0 + a1) / 2) { const d = hi(id) - (a0 - 8); for (let k = 0; k <= i; k++) X.set(l[k], X.get(l[k]) - d); }
        else { const d = a1 + 8 - lo(id); for (let k = i; k < l.length; k++) X.set(l[k], X.get(l[k]) + d); }
        moved = true;
      }
    }
    if (!moved) break;
  }

  // ---------- return lanes round the outside ----------
  const rankOf = id => items.get(id).rank;
  const extreme = (id, side) => { const l = ranks[rankOf(id)]; return (side > 0 ? l[l.length - 1] : l[0]) === id && loopSide.get(id) !== side; };
  const spanLo = (a, b) => { let v = Infinity; for (let r = a; r <= b; r++) for (const id of ranks[r]) v = Math.min(v, lo(id)); return v; };
  const spanHi = (a, b) => { let v = -Infinity; for (let r = a; r <= b; r++) for (const id of ranks[r]) v = Math.max(v, hi(id)); return v; };
  const backs = links.filter(e => back.has(e.id)).map(e => {
    const ru = rankOf(e.from), rv = rankOf(e.to), [a, b] = [Math.min(ru, rv), Math.max(ru, rv)];
    const L = spanLo(a, b), H = spanHi(a, b), xu = X.get(e.from), xv = X.get(e.to);
    const cost = s => (s < 0 ? xu - L + xv - L : H - xu + H - xv) + (extreme(e.from, s) ? 0 : 160) + (extreme(e.to, s) ? 0 : 160);
    const side = cost(-1) < cost(1) ? -1 : 1;
    const lb = e.label ? labelBox(e.label) : null;
    return { e, ru, rv, a, b, side, lb, half: lb ? (LR ? lb.h : lb.w) / 2 : 0, outU: extreme(e.from, side), inV: extreme(e.to, side) };
  }).sort((p, q) => (p.b - p.a) - (q.b - q.a));
  const done = [];
  for (const p of backs) {
    const inner = done.filter(q => q.side === p.side && q.a <= p.b && p.a <= q.b);
    const edge = p.side < 0 ? Math.min(spanLo(p.a, p.b), ...inner.map(q => q.lane - q.half)) : Math.max(spanHi(p.a, p.b), ...inner.map(q => q.lane + q.half));
    p.lane = edge + p.side * Math.max(22, p.half + 10);
    done.push(p);
  }

  // ---------- ports ----------
  const portsOn = new Map(); // `${id}|face` -> [{ key, want }]
  const ask = (id, face, key, want) => { const k = `${id}|${face}`; if (!portsOn.has(k)) portsOn.set(k, []); portsOn.get(k).push({ key, want }); };
  for (const { e, ids } of chains) {
    ask(e.from, 'trail', e.id + ':o', X.get(ids[1]));
    if (!portsOn.get(`${e.to}|lead`)?.some(p => p.key === inKey(e))) ask(e.to, 'lead', inKey(e), X.get(ids[ids.length - 2]));
  }
  for (const p of backs) {
    if (p.outU) ask(p.e.from, p.side > 0 ? 'post' : 'pre', p.e.id + ':o', 0.5); else ask(p.e.from, 'trail', p.e.id + ':o', p.lane);
    if (p.inV) ask(p.e.to, p.side > 0 ? 'post' : 'pre', p.e.id + ':i', 0.5); else ask(p.e.to, 'lead', p.e.id + ':i', p.lane);
  }
  const satEdges = links.filter(isSatEdge);
  for (const e of satEdges) {
    const sid = satOf.has(e.from) ? e.from : e.to, s = satOf.get(sid);
    ask(s.owner, s.side > 0 ? 'post' : 'pre', e.id + (e.from === sid ? ':i' : ':o'), 0.5);
    ask(sid, s.side > 0 ? 'pre' : 'post', e.id + (e.from === sid ? ':o' : ':i'), 0.5);
  }
  const port = new Map(); // key -> across (lead/trail) or along fraction (pre/post)
  for (const [k, list] of portsOn) {
    const [id, face] = k.split('|'), it = items.get(id), n = it.node;
    if (face === 'pre' || face === 'post') {
      const hasLoop = loopSide.get(id) === (face === 'post' ? 1 : -1);
      const c = hasLoop ? 0.78 : 0.5, step = Math.min(0.2, PORT / n.along);
      list.forEach((p, i) => port.set(p.key, c + (i - (list.length - 1) / 2) * step));
      continue;
    }
    const m = Math.min(inset(n, LR), n.across / 2), c = X.get(id), a = c - n.across / 2 + m, b = c + n.across / 2 - m;
    list.sort((p, q) => p.want - q.want);
    const v = list.map(p => Math.min(b, Math.max(a, p.want)));
    for (let i = 1; i < v.length; i++) v[i] = Math.max(v[i], v[i - 1] + PORT);
    if (v[v.length - 1] > b) { v[v.length - 1] = b; for (let i = v.length - 2; i >= 0; i--) v[i] = Math.min(v[i], v[i + 1] - PORT); }
    if (v[0] < a - 0.5) list.forEach((_, i) => { v[i] = list.length === 1 || b - a < 1 ? c : a + (b - a) * i / (list.length - 1); });
    list.forEach((p, i) => port.set(p.key, v[i]));
  }

  // ---------- tracks in the gaps between ranks ----------
  const gapSegs = new Map(); // gap index g (between rank g and g+1; -1 before rank 0) -> segments
  const seg = (g, key, a, b) => {
    if (Math.abs(a - b) < 0.5) return;
    if (!gapSegs.has(g)) gapSegs.set(g, []);
    if (!gapSegs.get(g).some(s => s.key === key)) gapSegs.get(g).push({ key, a, b });
  };
  const segKey = (e, ids, k) => (k === 0 ? `${e.id}@0` : `${ids[k]}>${ids[k + 1]}`);
  for (const { e, ids } of chains) for (let k = 0; k + 1 < ids.length; k++) {
    const p = items.get(ids[k]), q = items.get(ids[k + 1]);
    seg(p.rank, segKey(e, ids, k), k === 0 ? port.get(e.id + ':o') : X.get(p.id), k + 2 === ids.length ? port.get(inKey(e)) : X.get(q.id));
  }
  for (const p of backs) {
    if (!p.outU) seg(p.ru, `${p.e.id}@u`, port.get(p.e.id + ':o'), p.lane);
    if (!p.inV) seg(p.rv - 1, `${p.e.id}@v`, p.lane, port.get(p.e.id + ':i'));
  }
  const trackOf = new Map(), nTracks = new Map();
  for (const [g, list] of gapSegs) {
    const down = list.filter(s => s.b > s.a).sort((s, t) => t.a - s.a), up = list.filter(s => s.b < s.a).sort((s, t) => s.a - t.a);
    const ordered = [...down, ...up], idx = [];
    ordered.forEach((s, i) => {
      const [s0, s1] = [Math.min(s.a, s.b), Math.max(s.a, s.b)];
      let k = 0;
      for (let j = 0; j < i; j++) { const t = ordered[j]; if (Math.min(t.a, t.b) < s1 + 6 && s0 < Math.max(t.a, t.b) + 6) k = Math.max(k, idx[j] + 1); }
      idx.push(k); trackOf.set(s.key, k);
    });
    nTracks.set(g, Math.max(0, ...idx) + 1);
  }

  // ---------- along coordinates ----------
  const rankAlong = ranks.map(l => Math.max(0, ...l.map(id => items.get(id).along)));
  const gapSize = g => {
    const t = nTracks.get(g) || 0;
    const lab = (g >= 0 && g % 2 === 1 && rankAlong[g] > 0) || (g + 1 < R && (g + 1) % 2 === 1 && rankAlong[g + 1] > 0);
    let need = Math.max(t ? 2 * PAD + (t - 1) * TRACK : 0, g < 0 || g >= R - 1 ? 0 : lab ? LABEL_GAP : 16);
    for (const gr of groups) {
      const rs = [...items.values()].filter(it => it.type === 'node' && it.node.group === gr.id).map(it => it.rank);
      if (Math.min(...rs) === g + 1) need += FRAME + 4 + (LR ? 0 : TITLE);
      if (Math.max(...rs) === g) need += FRAME + 4;
    }
    return need;
  };
  const G = new Map(); for (let g = -1; g < R; g++) G.set(g, gapSize(g));
  const U = []; let u = G.get(-1);
  for (let r = 0; r < R; r++) { U[r] = u; u += rankAlong[r] + G.get(r); }
  const trackU = (g, key) => {
    const start = g < 0 ? 0 : U[g] + rankAlong[g], n = nTracks.get(g) || 1;
    return start + G.get(g) / 2 + ((trackOf.get(key) ?? 0) - (n - 1) / 2) * TRACK;
  };
  const box = id => { const it = items.get(id); const s = U[it.rank] + (rankAlong[it.rank] - it.along) / 2; return { s, e: s + it.along, c: s + it.along / 2 }; };

  // ---------- connectors ----------
  const lines = [], labelsAt = new Map();
  for (const { e, ids, main } of chains) {
    const pts = [];
    for (let k = 0; k + 1 < ids.length; k++) {
      const p = items.get(ids[k]), q = items.get(ids[k + 1]);
      const ex = k === 0 ? [box(p.id).e, port.get(e.id + ':o')] : [U[p.rank] + rankAlong[p.rank], X.get(p.id)];
      const en = k + 2 === ids.length ? [box(q.id).s, port.get(inKey(e))] : [U[q.rank], X.get(q.id)];
      pts.push(ex);
      if (Math.abs(ex[1] - en[1]) >= 0.5) { const t = trackU(p.rank, segKey(e, ids, k)); pts.push([t, ex[1]], [t, en[1]]); }
      pts.push(en);
      if (q.type === 'label') labelsAt.set(e.id, { u: U[q.rank] + rankAlong[q.rank] / 2, v: X.get(q.id), box: q.box });
    }
    lines.push({ e, pts, main });
  }
  for (const p of backs) {
    const { e } = p, pts = [];
    const fu = items.get(e.from), fv = items.get(e.to);
    const sideFace = (id, s) => X.get(id) + s * items.get(id).across / 2;
    let uu, vv;
    if (p.outU) { const b = box(e.from); uu = b.s + fu.along * port.get(e.id + ':o'); pts.push([uu, sideFace(e.from, p.side)], [uu, p.lane]); }
    else { const t = trackU(p.ru, `${e.id}@u`); uu = t; pts.push([box(e.from).e, port.get(e.id + ':o')], [t, port.get(e.id + ':o')], [t, p.lane]); }
    if (p.inV) { const b = box(e.to); vv = b.s + fv.along * port.get(e.id + ':i'); pts.push([vv, p.lane], [vv, sideFace(e.to, p.side)]); }
    else { const t = trackU(p.rv - 1, `${e.id}@v`); vv = t; pts.push([t, p.lane], [t, port.get(e.id + ':i')], [box(e.to).s, port.get(e.id + ':i')]); }
    if (p.lb) labelsAt.set(e.id, { u: (uu + vv) / 2, v: p.lane, box: p.lb });
    lines.push({ e, pts, back: true });
  }
  for (const e of satEdges) {
    const sid = satOf.has(e.from) ? e.from : e.to, s = satOf.get(sid), o = s.owner;
    const bo = box(o), bs = box(sid);
    const uo = bo.s + items.get(o).along * port.get(e.id + (e.from === sid ? ':i' : ':o'));
    const us = bs.s + items.get(sid).along * port.get(e.id + (e.from === sid ? ':o' : ':i'));
    const uM = (uo + us) / 2;
    const vo = X.get(o) + s.side * items.get(o).across / 2, vs = X.get(sid) - s.side * items.get(sid).across / 2;
    const [A, B] = e.from === o ? [[uM, vo], [uM, vs]] : [[uM, vs], [uM, vo]];
    if (e.label) labelsAt.set(e.id, { u: uM, v: (vo + vs) / 2, box: labelBox(e.label) });
    lines.push({ e, pts: [A, B] });
  }
  for (const e of selfs) {
    const it = items.get(e.from), b = box(e.from), side = loopSide.get(e.from);
    const face = X.get(e.from) + side * it.across / 2, w = Math.max(30, Math.min(56, it.along * 0.32));
    const u1 = b.s + it.along * 0.36 - w / 2, u2 = u1 + w, v = face + side * LOOP;
    lines.push({ e, pts: [[u1, face], [u1, v], [u2, v], [u2, face]] });
    if (e.label) { const lb = labelBox(e.label); labelsAt.set(e.id, { u: (u1 + u2) / 2, v: v + side * (6 + (LR ? lb.h : lb.w) / 2), box: lb }); }
  }

  // ---------- geometry in x, y ----------
  const nodes = [];
  for (const it of items.values()) if (it.type === 'node') {
    const b = box(it.id), [cx, cy] = xy(b.c, X.get(it.id));
    nodes.push({ ...it.node, x: cx - it.node.w / 2, y: cy - it.node.h / 2, col: it.rank / 2, row: ranks[it.rank].indexOf(it.id), main: !!it.trunk });
  }
  const edges = lines.map(({ e, pts, main, back }) => {
    let q = pts.map(p => xy(p[0], p[1]).map(v => Math.round(v * 10) / 10));
    q = q.filter((p, i) => i === 0 || Math.abs(p[0] - q[i - 1][0]) > 0.05 || Math.abs(p[1] - q[i - 1][1]) > 0.05);
    q = q.filter((p, i) => i === 0 || i === q.length - 1 || !((q[i - 1][0] === p[0] && p[0] === q[i + 1][0]) || (q[i - 1][1] === p[1] && p[1] === q[i + 1][1])));
    const out = { ...e, points: q, back: !!back, main: !!main };
    const l = labelsAt.get(e.id);
    if (l) { const [cx, cy] = xy(l.u, l.v); out.labelBox = { x: cx - l.box.w / 2, y: cy - l.box.h / 2, w: l.box.w, h: l.box.h, lines: l.box.lines }; }
    return out;
  });
  const geo = { kind, dir, width: 0, height: 0, nodes, edges, labels: [], groups: [], texts: [], extras: [], main: trunk };
  for (const g of groups) {
    const m = nodes.filter(n => n.group === g.id);
    const x = Math.min(...m.map(n => n.x)) - FRAME, y = Math.min(...m.map(n => n.y)) - FRAME - TITLE;
    geo.groups.push({ ...g, x, y, w: Math.max(...m.map(n => n.x + n.w)) + FRAME - x, h: Math.max(...m.map(n => n.y + n.h)) + FRAME - y });
  }
  // fit the canvas round everything that was drawn
  const xs = [], ys = [];
  for (const n of nodes) { xs.push(n.x, n.x + n.w); ys.push(n.y, n.y + n.h); }
  for (const e of edges) { for (const [x, y] of e.points) { xs.push(x); ys.push(y); } if (e.labelBox) { xs.push(e.labelBox.x, e.labelBox.x + e.labelBox.w); ys.push(e.labelBox.y, e.labelBox.y + e.labelBox.h); } }
  for (const g of geo.groups) { xs.push(g.x, g.x + g.w); ys.push(g.y, g.y + g.h); }
  const dx = MARGIN - Math.min(...xs), dy = MARGIN - Math.min(...ys);
  shift(geo, dx, dy);
  geo.width = Math.ceil(Math.max(...xs) + dx + MARGIN); geo.height = Math.ceil(Math.max(...ys) + dy + MARGIN);
  placeGroupTitles(geo);
  return geo;
}

export function shift(geo, dx, dy) {
  for (const n of geo.nodes) { n.x += dx; n.y += dy; }
  for (const g of geo.groups) { g.x += dx; g.y += dy; }
  for (const e of geo.edges) { e.points = e.points.map(([x, y]) => [x + dx, y + dy]); if (e.labelBox) { e.labelBox.x += dx; e.labelBox.y += dy; } }
}
