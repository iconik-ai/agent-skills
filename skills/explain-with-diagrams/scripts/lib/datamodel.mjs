// Data model. Tables stand in columns: one column per group when a small model
// has groups, otherwise by keys (a referenced table stands left of the tables
// that point at it, so a junction table sits between its two parents). Column
// order and the order inside each column follow the keys, and every key line
// gets its own track at least 14 px from the next, from the field row to the
// referenced field row. A model with more than SPLIT_AT tables and two or more
// groups is split: a map of the groups, then one diagram per group, where
// tables from other groups appear as dashed stand-ins that link to their own
// diagram.
import { measure, esc, MONO } from './text.mjs';
import { placeLabels, placeGroupTitles, MARGIN, DEFAULT_WIDTH, HEADROOM } from './shapes.mjs';

const HEAD = 36, ROWH = 24, VGAP = 40, TRACK = 14, STUB = 26, COLGAP = 64, CAP = 400;
export const SPLIT_AT = 8;

export function relationsOf(spec) {
  const rels = [];
  for (const t of spec.entities) for (const f of t.fields || []) {
    if (!f.ref) continue;
    const [et, ef] = String(f.ref).split('.');
    rels.push({ from: t.id, fromField: f.name, to: et, toField: ef, label: f.refLabel, card: 'n-1' });
  }
  for (const r of spec.relations || []) rels.push({ ...r });
  return rels;
}

const usedGroups = spec => (spec.groups || []).filter(g => spec.entities.some(t => t.group === g.id));

export function shouldSplit(spec) {
  if (spec.kind !== 'data' || spec.split === 'none' || spec._part) return false;
  const n = usedGroups(spec).length;
  return spec.split === 'groups' ? n > 1 : n > 1 && spec.entities.length > SPLIT_AT;
}

// The map and one spec per group. figId(g) names the figure each group is drawn in.
export function dataParts(spec, figId = g => `part-${g}`) {
  const groups = usedGroups(spec);
  if (spec.entities.some(t => !groups.some(g => g.id === t.group))) groups.push({ id: 'other', label: 'Other tables' });
  const gOf = t => (groups.some(g => g.id === t.group) ? t.group : 'other');
  const byId = new Map(spec.entities.map(t => [t.id, t]));
  const rels = relationsOf(spec).filter(r => byId.has(r.from) && byId.has(r.to));
  const label = g => groups.find(x => x.id === g)?.label || g;
  const parts = groups.map(g => {
    const own = spec.entities.filter(t => gOf(t) === g.id);
    const ghosts = new Map();
    for (const r of rels) if (gOf(byId.get(r.from)) === g.id && gOf(byId.get(r.to)) !== g.id) {
      const src = byId.get(r.to), og = gOf(src);
      if (!ghosts.has(src.id)) ghosts.set(src.id, { id: src.id, label: src.label, ghost: label(og), link: '#' + figId(og), fields: [] });
      const f = (src.fields || []).find(x => x.name === r.toField);
      if (f && !ghosts.get(src.id).fields.some(x => x.name === f.name)) ghosts.get(src.id).fields.push({ name: f.name, type: f.type, key: f.key });
    }
    const incoming = rels.filter(r => gOf(byId.get(r.to)) === g.id && gOf(byId.get(r.from)) !== g.id)
      .map(r => `${r.from}.${r.fromField || '?'} (${label(gOf(byId.get(r.from)))}) refers to ${r.to}.${r.toField || '?'}`);
    return { kind: 'data', _part: true, group: g.id, title: g.label, width: spec.width, repo: spec.repo, incoming,
      entities: [...own.map(t => ({ ...t, group: undefined })), ...ghosts.values()],
      relations: (spec.relations || []).filter(r => own.some(t => t.id === r.from)) };
  });
  const pairs = new Map();
  for (const r of rels) {
    const a = gOf(byId.get(r.from)), b = gOf(byId.get(r.to));
    if (a !== b) pairs.set(`${a}>${b}`, (pairs.get(`${a}>${b}`) || 0) + 1);
  }
  const map = { kind: 'system', title: `${spec.title || 'Data model'}: map of the areas`, width: spec.width,
    nodes: groups.map(g => ({ id: g.id, label: g.label, detail: spec.entities.filter(t => gOf(t) === g.id).map(t => t.label || t.id).join(', '), link: '#' + figId(g.id),
      note: `${spec.entities.filter(t => gOf(t) === g.id).length} tables. Open its diagram below.` })),
    edges: [...pairs].map(([k, n]) => { const [from, to] = k.split('>'); return { from, to, label: `${n} key${n > 1 ? 's' : ''} point here` }; }) };
  return { map, parts };
}

function sizeTable(t) {
  const fields = t.fields || [];
  const keyW = Math.max(40, ...fields.map(f => (f.key ? measure(f.key, 12, { caps: true, tracking: 0.06 }) * HEADROOM + 22 : 0)));
  const nameW = Math.max(0, ...fields.map(f => measure(f.name, 14) * HEADROOM));
  const typeW = Math.max(0, ...fields.map(f => measure(f.type || '', 13, { mono: true })));
  // a stand-in names its home area in a small row under the header, not in the header
  const tag = t.type === 'junction' ? 'junction' : '', pre = t.ghost ? 1 : 0;
  const homeW = t.ghost ? measure(`in ${t.ghost}`, 13) * HEADROOM + 24 : 0;
  const headW = measure(t.label || t.id, 15, { bold: true }) * HEADROOM + (tag ? measure(tag, 12, { caps: true, tracking: 0.06 }) * HEADROOM + 24 : 0);
  const w = Math.ceil(Math.max(t.ghost ? 150 : 200, headW + 28, homeW, keyW + nameW + 24 + typeW + 14));
  return { ...t, fields, keyW, tag, pre, w, h: HEAD + (Math.max(1, fields.length) + pre) * ROWH + 6, role: 'table', shape: 'table' };
}

export function layoutData(spec, opts = {}) {
  const deliver = opts.width || spec.width || DEFAULT_WIDTH;
  const T = spec.entities.map(sizeTable), byId = new Map(T.map(t => [t.id, t]));
  const rels = relationsOf(spec).filter(r => byId.has(r.from) && byId.has(r.to));
  const groups = usedGroups(spec);
  const other = (r, id) => (r.from === id ? r.to : r.from);

  // ---------- columns ----------
  let byGroup = groups.length > 1;
  if (byGroup) {
    const ids = [...groups.map(g => g.id), ...(T.some(t => !groups.some(g => g.id === t.group)) ? ['_none'] : [])];
    const gOf = t => (groups.some(g => g.id === t.group) ? t.group : '_none');
    let best = ids, bestCost = Infinity;
    const perms = a => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
    for (const p of ids.length <= 6 ? perms(ids) : [ids]) {
      const c = rels.reduce((s, r) => { const d = Math.abs(p.indexOf(gOf(byId.get(r.from))) - p.indexOf(gOf(byId.get(r.to)))); return s + d * d; }, 0);
      if (c < bestCost) { bestCost = c; best = p; }
    }
    T.forEach(t => { t.col = best.indexOf(gOf(t)); });
    byGroup = best;
  } else {
    const layer = new Map(T.map(t => [t.id, 0]));
    for (let pass = 0; pass < Math.min(CAP, T.length + 1); pass++) {
      let changed = false;
      for (const r of rels) if (r.from !== r.to && layer.get(r.from) < layer.get(r.to) + 1 && layer.get(r.to) + 1 < T.length) { layer.set(r.from, layer.get(r.to) + 1); changed = true; }
      if (!changed) break;
    }
    // as many key layers side by side as fit; the checker allows a 12/11 shrink, so the layout may use it
    const fit = deliver * 12 / 11, top = Math.max(...layer.values());
    let cols = top + 1;
    const span = c => { const w = Array(c).fill(0); for (const t of T) { const k = Math.min(layer.get(t.id), c - 1); w[k] = Math.max(w[k], t.w); } return w.reduce((a, b) => a + b, 0) + (c - 1) * (COLGAP + 20) + 2 * MARGIN; };
    while (cols > 1 && span(cols) > fit) cols--;
    T.forEach(t => { t.col = Math.min(layer.get(t.id), cols - 1); });
  }
  const nCols = Math.max(...T.map(t => t.col)) + 1;
  const cols = Array.from({ length: nCols }, (_, c) => T.filter(t => t.col === c));

  // ---------- order and height inside columns ----------
  const rowOff = (t, field) => { const i = t.fields.findIndex(f => f.name === field); return i < 0 ? HEAD / 2 : HEAD + (i + t.pre) * ROWH + ROWH / 2; };
  const end = (r, id) => (r.from === id ? r.fromField : r.toField);
  const pack = () => cols.forEach(c => { let y = 0; for (const t of c) { t.y = y; y += t.h + VGAP; } });
  pack();
  for (let it = 0; it < 8; it++) {
    for (const c of cols) {
      const key = new Map(c.map(t => {
        const ys = [];
        for (const r of rels) if ((r.from === t.id || r.to === t.id) && r.from !== r.to) {
          const o = byId.get(other(r, t.id));
          if (o.col !== t.col) ys.push(o.y + rowOff(o, end(r, o.id)) - rowOff(t, end(r, t.id)));
        }
        return [t.id, ys.length ? ys.reduce((s, v) => s + v, 0) / ys.length : t.y];
      }));
      // a table that points at another in the same column always comes after it
      for (let k = 0; k < c.length; k++) for (const r of rels) {
        const a = byId.get(r.from), b = byId.get(r.to);
        if (a !== b && a.col === b.col && a.col === c[0].col && key.get(a.id) <= key.get(b.id)) key.set(a.id, key.get(b.id) + 0.5);
      }
      c.sort((a, b) => key.get(a.id) - key.get(b.id));
    }
    pack();
  }
  for (let it = 0; it < 6; it++) for (const c of cols) { // slide tables towards their partners, keeping order
    let floor = -Infinity;
    for (const t of c) {
      const ys = rels.filter(r => (r.from === t.id || r.to === t.id) && byId.get(other(r, t.id)).col !== t.col)
        .map(r => { const o = byId.get(other(r, t.id)); return o.y + rowOff(o, end(r, o.id)) - rowOff(t, end(r, t.id)); });
      // with no partner in another column, a child sits right under its parent in this one
      if (!ys.length) for (const r of rels) if (r.from === t.id && r.to !== t.id && byId.get(r.to).col === t.col) ys.push(byId.get(r.to).y + byId.get(r.to).h + VGAP);
      const want = ys.length ? ys.reduce((s, v) => s + v, 0) / ys.length : t.y;
      t.y = Math.max(want, floor === -Infinity ? want : floor);
      floor = t.y + t.h + VGAP;
    }
  }
  const top = MARGIN + (byGroup ? 34 : 0);
  const minY = Math.min(...T.map(t => t.y));
  T.forEach(t => { t.y += top - minY; });

  // ---------- key lines: plan, tracks, then x positions ----------
  const segs = new Map(); // gap index -> [{ key, a, b, loop }]
  const addSeg = (g, key, a, b, loop = false) => { if (!segs.has(g)) segs.set(g, []); segs.get(g).push({ key, a, b, loop }); };
  const row = (id, f) => byId.get(id).y + (f ? rowOff(byId.get(id), f) : HEAD / 2);
  const plans = rels.map((r, i) => {
    const A = byId.get(r.from), B = byId.get(r.to), ya = row(r.from, r.fromField), yb = row(r.to, r.toField), key = `r${i}`;
    if (A.col === B.col) { addSeg(A.col, key, ya, yb, true); return { r, key, type: 'loop', ya, yb }; }
    const [L, Rt, yl, yr] = A.col < B.col ? [A, B, ya, yb] : [B, A, yb, ya];
    if (Rt.col - L.col === 1) { addSeg(L.col, key, yl, yr); return { r, key, type: 'adj', ya, yb }; }
    // across a middle column: through the free band nearest the left end
    const mids = T.filter(t => t.col > L.col && t.col < Rt.col);
    const cands = [Math.min(...T.map(t => t.y)) - 20, ...mids.map(t => t.y + t.h + VGAP / 2)];
    const free = cands.filter(y => !mids.some(t => y > t.y - 8 && y < t.y + t.h + 8)).sort((p, q) => Math.abs(p - yl) - Math.abs(q - yl));
    const ym = free[0];
    addSeg(L.col, key + 'a', yl, ym); addSeg(Rt.col - 1, key + 'b', ym, yr);
    return { r, key, type: 'far', ya, yb, ym };
  });
  const trackOf = new Map(), nTracks = new Map();
  for (const [g, list] of segs) {
    const loops = list.filter(s => s.loop).sort((s, t) => Math.abs(s.a - s.b) - Math.abs(t.a - t.b));
    const cross = list.filter(s => !s.loop);
    const ordered = [...loops, ...cross.filter(s => s.b > s.a).sort((s, t) => t.a - s.a), ...cross.filter(s => s.b <= s.a).sort((s, t) => s.a - t.a)];
    const idx = [];
    ordered.forEach((s, i) => {
      const [s0, s1] = [Math.min(s.a, s.b), Math.max(s.a, s.b)];
      let k = 0;
      for (let j = 0; j < i; j++) { const t = ordered[j]; if (Math.min(t.a, t.b) < s1 + 8 && s0 < Math.max(t.a, t.b) + 8) k = Math.max(k, idx[j] + 1); }
      idx.push(k); trackOf.set(s.key, k);
    });
    nTracks.set(g, Math.max(...idx) + 1);
  }
  const colW = cols.map(c => Math.max(0, ...c.map(t => t.w)));
  const gapW = g => Math.max(COLGAP, 2 * STUB + ((nTracks.get(g) || 1) - 1) * TRACK);
  const X = []; let x = MARGIN + (byGroup ? 16 : 0);
  for (let c = 0; c < nCols; c++) { X[c] = x; x += colW[c] + (c < nCols - 1 ? gapW(c) + (byGroup ? 32 : 0) : 0); }
  for (const t of T) t.x = X[t.col];
  const trackX = (g, key) => X[g] + colW[g] + (byGroup ? 16 : 0) + STUB + (trackOf.get(key) || 0) * TRACK;
  const edges = plans.map(({ r, key, type, ya, yb, ym }, i) => {
    const A = byId.get(r.from), B = byId.get(r.to);
    let pts;
    if (type === 'loop') { const tx = trackX(A.col, key); pts = [[A.x + A.w, ya], [tx, ya], [tx, yb], [B.x + B.w, yb]]; }
    else if (type === 'adj') {
      const g = Math.min(A.col, B.col), tx = trackX(g, key);
      pts = A.col < B.col ? [[A.x + A.w, ya], [tx, ya], [tx, yb], [B.x, yb]] : [[A.x, ya], [tx, ya], [tx, yb], [B.x + B.w, yb]];
    } else {
      const [L, Rt] = A.col < B.col ? [A, B] : [B, A];
      const t1 = trackX(L.col, key + 'a'), t2 = trackX(Rt.col - 1, key + 'b');
      pts = [[L.x + L.w, L === A ? ya : yb], [t1, L === A ? ya : yb], [t1, ym], [t2, ym], [t2, L === A ? yb : ya], [Rt.x, L === A ? yb : ya]];
      if (L !== A) pts.reverse();
    }
    const [tail, head] = { 'n-1': ['crow', 'one'], '1-1': ['one', 'one'], 'n-n': ['crow', 'crow'], '1-n': ['one', 'crow'] }[r.card || 'n-1'] || ['crow', 'one'];
    return { id: `r${i}`, from: r.from, to: r.to, label: r.label, points: pts, tail, head, style: 'sync' };
  });

  const nodes = T.map(t => ({ ...t, note: tableNote(t), draw: drawTable(t) }));
  const geo = { kind: 'data', dir: 'LR', width: 0, height: 0, nodes, edges, labels: [], extras: [], texts: [], groups: [] };
  if (Array.isArray(byGroup)) byGroup.forEach((gid, c) => {
    const g = groups.find(x => x.id === gid); if (!g || !cols[c].length) return;
    const y0 = Math.min(...cols[c].map(t => t.y)) - 34, y1 = Math.max(...cols[c].map(t => t.y + t.h)) + 16;
    geo.groups.push({ ...g, x: X[c] - 16, y: y0, w: colW[c] + 32, h: y1 - y0 });
  });
  const minTop = Math.min(...nodes.map(t => t.y), ...edges.flatMap(e => e.points.map(p => p[1])), ...geo.groups.map(g => g.y));
  if (minTop < MARGIN) {
    const d = MARGIN - minTop;
    nodes.forEach(n => { n.y += d; n.draw = drawTable(n); });
    edges.forEach(e => { e.points = e.points.map(([px, py]) => [px, py + d]); });
    geo.groups.forEach(g => { g.y += d; });
  }
  geo.width = Math.ceil(Math.max(...nodes.map(t => t.x + t.w), ...edges.flatMap(e => e.points.map(p => p[0])), ...geo.groups.map(g => g.x + g.w)) + MARGIN);
  geo.height = Math.ceil(Math.max(...nodes.map(t => t.y + t.h), ...edges.flatMap(e => e.points.map(p => p[1])), ...geo.groups.map(g => g.y + g.h)) + MARGIN);
  placeGroupTitles(geo);
  placeLabels(geo, edges.filter(e => e.label), geo.groups.map(g => g.title));
  return geo;
}

// What focus shows for a table: field notes, and where a stand-in really lives.
function tableNote(t) {
  const notes = t.fields.filter(f => f.note).map(f => `${f.name}: ${f.note}`);
  return [t.note, t.ghost ? `Stands in for the table in ${t.ghost}; select it to open that diagram.` : '', notes.length ? `Field notes. ${notes.join('; ')}` : ''].filter(Boolean).join(' ');
}

function drawTable(t) {
  const { x, y, w } = t, g = !!t.ghost;
  let s = `<rect class="shape" x="${x}" y="${y}" width="${w}" height="${t.h}" rx="8"${g ? ' style="stroke-dasharray:6 4"' : ''}/>`;
  s += `<path d="M${x} ${y + 8}a8 8 0 0 1 8 -8H${x + w - 8}a8 8 0 0 1 8 8V${y + HEAD}H${x}Z" style="fill:var(${g ? '--groupFill' : '--table-head'})"/>`;
  s += `<text class="lbl" x="${x + 14}" y="${y + 23}" style="fill:var(${g ? '--ink' : '--table-headtext'})">${esc(t.label || t.id)}</text>`;
  if (t.tag) s += `<text class="tag" x="${x + w - 12}" y="${y + 22}" text-anchor="end" style="fill:var(${g ? '--groupInk' : '--table-headtext'})">${esc(t.tag)}</text>`;
  if (g) s += `<text class="muted" x="${x + 14}" y="${y + HEAD + 16.5}" style="font-size:13px;font-style:italic">in ${esc(t.ghost)}</text>`;
  t.fields.forEach((f, j) => {
    const i = j + t.pre, ry = y + HEAD + i * ROWH;
    if (i % 2 === 1) s += `<rect x="${x + 1}" y="${ry}" width="${w - 2}" height="${ROWH}" style="fill:var(--rowAlt)"/>`;
    if (f.key) s += `<text class="tag" x="${x + 12}" y="${ry + 16.5}" style="fill:var(--table-tag)">${esc(f.key)}</text>`;
    s += `<text x="${x + t.keyW}" y="${ry + 16.5}" style="font-size:14px${f.key && /PK/.test(f.key) ? ';font-weight:650' : ''}">${esc(f.name)}</text>`;
    if (f.type) s += `<text class="muted" x="${x + w - 12}" y="${ry + 16.5}" text-anchor="end" style="font-size:13px;font-family:${MONO.replace(/"/g, "'")}">${esc(f.type)}</text>`;
  });
  return s;
}
