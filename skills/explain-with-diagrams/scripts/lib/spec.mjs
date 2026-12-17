// Spec reading (JSON or the compact row syntax), normalising, validation,
// and the text alternative that goes with every diagram.
import { esc } from './text.mjs';
import { TAGS } from './shapes.mjs';
import { flattenTree } from './tree.mjs';
import { parseTime, fmtTime } from './timeline.mjs';
import { relationsOf } from './datamodel.mjs';

export const KINDS = ['system', 'process', 'sequence', 'states', 'data', 'hierarchy', 'timeline'];
const GRAPH = new Set(['system', 'process', 'states']);
const META = new Set(['kind', 'title', 'question', 'direction', 'main', 'width']);

// Compact rows, for system / process / states / sequence:
//   id: Label words #type      a node (participant, state)
//   a -> b: label              sync call / transition / step
//   a --> b: label             async (sequence: reply)
//   a ~> b: label              async message (sequence)
//   a ..> b: label             optional path
//   group g: Label = a, b      a frame around a and b
//   note a: text               a note on node a (sequence: note over a,b)
//   wait: text                 a wait in a sequence
export function parseCompact(text, kind) {
  const spec = { kind, nodes: [], edges: [], groups: [] };
  const msgs = [];
  for (const raw of String(text).split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#') || line.startsWith('//')) continue;
    let m = line.match(/^([\w.-]+)\s*(->|-->|~>|\.\.>)\s*([\w.-]+)\s*(?::\s*(.*))?$/);
    if (m) {
      const style = { '->': 'sync', '-->': 'async', '~>': 'async', '..>': 'optional' }[m[2]];
      const e = { from: m[1], to: m[3], label: m[4] || '', style };
      if (kind === 'sequence') msgs.push({ ...e, style: m[2] === '-->' ? 'reply' : m[2] === '~>' ? 'async' : 'call' });
      else spec.edges.push(e);
      continue;
    }
    if ((m = line.match(/^group\s+([\w.-]+)\s*:\s*(.*?)\s*=\s*(.*)$/))) {
      spec.groups.push({ id: m[1], label: m[2] });
      for (const id of m[3].split(',').map(s => s.trim())) { const n = spec.nodes.find(x => x.id === id); if (n) n.group = m[1]; }
      continue;
    }
    if ((m = line.match(/^note\s+([\w.,\s-]+?)\s*:\s*(.*)$/))) {
      const ids = m[1].split(',').map(s => s.trim());
      if (kind === 'sequence') msgs.push({ note: m[2], over: ids });
      else { const n = spec.nodes.find(x => x.id === ids[0]); if (n) n.note = m[2]; }
      continue;
    }
    if (kind === 'sequence' && (m = line.match(/^wait\s*:\s*(.*)$/))) { msgs.push({ wait: m[1] }); continue; }
    if ((m = line.match(/^([\w.-]+)\s*:\s*(.*)$/))) {
      if (META.has(m[1])) { spec[m[1]] = m[1] === 'main' ? m[2].split(',').map(s => s.trim()) : m[1] === 'width' ? +m[2] : m[2]; continue; }
      const tm = m[2].match(/^(.*?)\s+#([\w-]+)$/);
      spec.nodes.push({ id: m[1], label: tm ? tm[1] : m[2], ...(tm ? { type: tm[2] } : {}) });
      continue;
    }
    throw new Error(`Cannot read row: "${line}"`);
  }
  if (kind === 'sequence') return { kind, title: spec.title, question: spec.question, participants: spec.nodes, messages: msgs };
  return spec;
}

export function normalise(input) {
  const s = { ...input };
  if (s.kind === 'states') { s.nodes = s.nodes || s.states || []; s.edges = s.edges || s.transitions || []; }
  if (s.kind === 'data') s.entities = s.entities || s.tables || [];
  if (s.kind === 'sequence') { s.participants = s.participants || s.nodes || []; s.messages = s.messages || []; }
  if (GRAPH.has(s.kind)) {
    s.nodes = (s.nodes || []).map(n => ({ ...n, label: n.label ?? n.id }));
    s.edges = (s.edges || []).map(e => ({ ...e, label: [e.label, e.when ? `only if ${e.when}` : ''].filter(Boolean).join(', ') }));
  }
  if (s.kind === 'timeline') s.events = s.events || [];
  return s;
}

const err = (list, code, msg, where) => list.push({ code, msg, ...(where ? { where } : {}) });

export function validate(spec) {
  const errors = [], notes = [];
  if (!KINDS.includes(spec.kind)) { err(errors, 'kind', `Unknown kind "${spec.kind}". Use one of ${KINDS.join(', ')}.`); return { errors, notes }; }
  const dupes = ids => { const seen = new Set(); for (const id of ids) { if (seen.has(id)) err(errors, 'duplicate-id', `Duplicate id "${id}".`, id); seen.add(id); } };
  if (GRAPH.has(spec.kind)) {
    dupes(spec.nodes.map(n => n.id));
    const ids = new Set(spec.nodes.map(n => n.id));
    for (const e of spec.edges) for (const end of [e.from, e.to]) if (!ids.has(end)) err(errors, 'unknown-node', `Connector ${e.from} -> ${e.to} points to unknown node "${end}".`, end);
    const deg = id => spec.edges.filter(e => e.from === id || e.to === id).length;
    if (spec.nodes.length > 1) for (const n of spec.nodes) if (!deg(n.id)) err(errors, 'unconnected', `"${n.label}" has no connections.`, n.id);
    if (spec.kind === 'process') {
      if (!spec.nodes.some(n => n.type === 'start')) err(errors, 'no-start', 'The process has no node with type "start".');
      if (!spec.nodes.some(n => n.type === 'end')) err(errors, 'no-end', 'The process has no node with type "end".');
      for (const n of spec.nodes) {
        const out = spec.edges.filter(e => e.from === n.id);
        if (n.type === 'decision' && out.length < 2) notes.push({ code: 'thin-decision', msg: `Decision "${n.label}" has fewer than two ways out.` });
        if (n.type === 'decision' && out.some(e => !e.label)) notes.push({ code: 'unlabelled-branch', msg: `A branch out of "${n.label}" has no label.` });
        if (n.type !== 'end' && !out.length) err(errors, 'dead-end', `"${n.label}" has no way out and is not an end.`, n.id);
      }
    }
    if (spec.kind === 'states') {
      for (const n of spec.nodes) if (n.type !== 'final' && !spec.edges.some(e => e.from === n.id && e.to !== n.id)) err(errors, 'stuck-state', `State "${n.label}" has no way out and is not marked final.`, n.id);
      if (!spec.nodes.some(n => n.type === 'initial')) notes.push({ code: 'no-initial', msg: 'No initial state; the first state listed is read as the start.' });
    }
    for (const g of spec.groups || []) if (!spec.nodes.some(n => n.group === g.id)) notes.push({ code: 'empty-group', msg: `Group "${g.label || g.id}" has no members.` });
    // everything in a process or a life cycle must be reachable from where it starts
    if (spec.kind !== 'system' && spec.nodes.length) {
      const start = spec.nodes.find(n => n.type === (spec.kind === 'process' ? 'start' : 'initial')) || spec.nodes[0];
      const seen = new Set([start.id]), todo = [start.id];
      while (todo.length) { const id = todo.pop(); for (const e of spec.edges) if (e.from === id && !seen.has(e.to)) { seen.add(e.to); todo.push(e.to); } }
      for (const n of spec.nodes) if (!seen.has(n.id) && !(spec.kind === 'process' && n.type === 'start')) err(errors, 'unreachable', `"${n.label}" cannot be reached from ${start.type === 'initial' || !start.label ? 'the start point' : `"${start.label}"`}.`, n.id);
    }
  }
  const groupIds = new Set((spec.groups || []).map(g => g.id));
  for (const n of [...(spec.nodes || []), ...(spec.entities || [])]) if (n.group != null && !groupIds.has(n.group)) err(errors, 'unknown-group', `"${n.label || n.id}" names group "${n.group}", which is not in "groups".`, n.id);
  if (spec.repo && (typeof spec.repo.commit !== 'string' || !/^[0-9a-f]{7,64}$/.test(spec.repo.commit))) err(errors, 'bad-commit', 'repo.commit must be the hexadecimal commit hash printed by "check.mjs --repo-info", not a branch, tag or HEAD.');
  if (spec.kind === 'sequence') {
    dupes(spec.participants.map(p => p.id));
    const ids = new Set(spec.participants.map(p => p.id));
    spec.messages.forEach((m, i) => {
      for (const end of [m.from, m.to].filter(Boolean)) if (!ids.has(end)) err(errors, 'unknown-node', `Message ${i + 1} names unknown participant "${end}".`, end);
      for (const end of m.over || []) if (!ids.has(end)) err(errors, 'unknown-node', `Note ${i + 1} is over unknown participant "${end}".`, end);
    });
    for (const p of spec.participants) if (!spec.messages.some(m => m.from === p.id || m.to === p.id)) err(errors, 'unconnected', `Participant "${p.label || p.id}" sends and receives nothing.`, p.id);
    const frames = spec.frames || [];
    for (const f of frames) if (!(Number.isInteger(f.from) && Number.isInteger(f.to) && f.from >= 0 && f.to >= f.from && f.to < spec.messages.length)) err(errors, 'bad-frame', `Frame "${f.label}" has a bad message range.`);
    // frames nest or stand apart; a partial overlap has no meaning and breaks the Mermaid export
    frames.forEach((f, i) => frames.slice(i + 1).forEach(g => {
      const apart = f.to < g.from || g.to < f.from, nested = (f.from <= g.from && g.to <= f.to) || (g.from <= f.from && f.to <= g.to);
      if (!apart && !nested) err(errors, 'frame-overlap', `Frames "${f.label}" (${f.from}-${f.to}) and "${g.label}" (${g.from}-${g.to}) overlap without one containing the other.`);
    }));
  }
  if (spec.kind === 'data') {
    dupes(spec.entities.map(t => t.id));
    const byId = new Map(spec.entities.map(t => [t.id, t]));
    for (const t of spec.entities) {
      dupes((t.fields || []).map(f => `${t.id}.${f.name}`));
      for (const f of t.fields || []) if (f.ref) {
        const [et, ef] = String(f.ref).split('.');
        if (!byId.has(et) || !(byId.get(et).fields || []).some(x => x.name === ef)) err(errors, 'missing-field', `${t.id}.${f.name} refers to ${f.ref}, which does not exist.`, `${t.id}.${f.name}`);
      }
    }
    for (const r of spec.relations || []) for (const end of [r.from, r.to]) if (!byId.has(end)) err(errors, 'unknown-node', `Relation names unknown table "${end}".`, end);
    for (const t of spec.entities) if (!(t.fields || []).some(f => /PK/.test(f.key || ''))) notes.push({ code: 'no-key', msg: `Table "${t.id}" shows no primary key.` });
  }
  if (spec.kind === 'hierarchy') {
    if (!spec.root) err(errors, 'no-root', 'A hierarchy needs a "root".');
    else dupes(flattenTree(spec.root).map(n => n.id));
  }
  if (spec.kind === 'timeline') {
    const lanes = new Set((spec.lanes || []).map(l => l.id));
    let kinds = new Set();
    spec.events.forEach((e, i) => {
      const a = parseTime(e.at), b = e.end != null ? parseTime(e.end) : null;
      if (!a) err(errors, 'bad-time', `Event ${i + 1} ("${e.label}") has a time that cannot be read: ${e.at}.`);
      else kinds.add(a.kind);
      if (e.end != null && (!b || (a && b.value < a.value))) err(errors, 'bad-span', `Event ${i + 1} ("${e.label}") ends before it starts or has an unreadable end.`);
      if (lanes.size && e.lane && !lanes.has(e.lane)) err(errors, 'unknown-lane', `Event ${i + 1} names unknown lane "${e.lane}".`, e.lane);
    });
    if (kinds.size > 1) err(errors, 'mixed-times', 'Events mix clock times, dates and plain numbers; use one form.');
    if (!spec.events.length) err(errors, 'empty', 'The timeline has no events.');
  }
  return { errors, notes };
}

// ---------- text alternative ----------
const tagWord = n => (TAGS[n.type] ? ` (${TAGS[n.type]})` : '');
const how = e => [e.style && e.style !== 'sync' ? e.style : '', e.label ? `"${e.label}"` : ''].filter(Boolean).join(', ');

export function ariaFor(spec) {
  return n => [n.type === 'initial' ? 'Start' : n.label || n.id, n.type === 'initial' ? '' : TAGS[n.type], n.ghost ? `stand-in, lives in ${n.ghost}` : '', n.note].filter(Boolean).join('. ');
}

// nodes in reading order (graph kinds use layout order)
export function describe(spec, geo) {
  const li = s => `<li>${s}</li>`;
  const k = spec.kind;
  if (GRAPH.has(k)) {
    const order = geo ? geo.nodes.map(n => n.id) : spec.nodes.map(n => n.id);
    const byId = new Map(spec.nodes.map(n => [n.id, n]));
    const items = order.map(id => {
      const n = byId.get(id);
      const outs = spec.edges.filter(e => e.from === id).map(e => `${k === 'states' ? 'moves to' : 'goes to'} ${esc(byId.get(e.to)?.label || e.to)}${how(e) ? ` (${esc(how(e))})` : ''}`);
      const name = n.type === 'initial' ? 'Start' : esc(n.label);
      return li(`<strong>${name}</strong>${esc(tagWord(n))}${n.note ? `. ${esc(n.note.replace(/[.\s]+$/, ''))}` : ''}${outs.length ? `. ${outs.join('; ').replace(/^./, c => c.toUpperCase())}.` : n.type === 'final' || n.type === 'end' ? '. End.' : '.'}`);
    });
    const groups = (spec.groups || []).map(g => li(`Group <strong>${esc(g.label || g.id)}</strong> contains ${spec.nodes.filter(n => n.group === g.id).map(n => esc(n.label)).join(', ')}.`));
    return `<ol>${items.join('')}</ol>${groups.length ? `<ul>${groups.join('')}</ul>` : ''}`;
  }
  if (k === 'sequence') {
    const name = id => esc(spec.participants.find(p => p.id === id)?.label || id);
    return `<ol>${spec.messages.map(m => m.note ? li(`Note over ${m.over?.map(name).join(' and ')}: ${esc(m.note)}`) : m.wait ? li(`Wait: ${esc(m.wait)}`) :
      li(`${name(m.from)} ${m.style === 'reply' ? 'replies to' : m.style === 'async' ? 'sends without waiting to' : 'asks'} ${m.from === m.to ? 'itself' : name(m.to)}: ${esc(m.label || '')}`)).join('')}</ol>`;
  }
  if (k === 'data') {
    const keyWord = key => (key || '').split(/[\s,]+/).filter(Boolean).map(x => ({ PK: 'primary key', FK: 'foreign key', UK: 'unique' })[x] || x).join(', ');
    const tables = spec.entities.map(t => li(`<strong>${esc(t.label || t.id)}</strong>${t.type === 'junction' ? ' (junction table)' : ''}${t.ghost ? ` (stand-in; the table lives in ${esc(t.ghost)})` : ''}: ${(t.fields || []).map(f => `${esc(f.name)} (${esc([f.type, keyWord(f.key), f.ref ? `refers to ${f.ref}` : ''].filter(Boolean).join(', '))}${f.note ? `; ${esc(f.note)}` : ''})`).join('; ')}.`));
    if (spec.incoming?.length) tables.push(li(`Keys from other areas that point here: ${spec.incoming.map(esc).join('; ')}.`));
    const rels = relationsOf(spec).map(r => li(`Many ${esc(r.from)} rows can point to one ${esc(r.to)} row${r.fromField ? ` (${esc(r.from)}.${esc(r.fromField)} to ${esc(r.to)}.${esc(r.toField)})` : ''}${r.label ? `: ${esc(r.label)}` : ''}.`));
    return `<ul>${tables.join('')}</ul>${rels.length ? `<ul>${rels.join('')}</ul>` : ''}`;
  }
  if (k === 'hierarchy') {
    const walk = n => `<li>${esc(n.label)}${n.note ? `. ${esc(n.note)}` : ''}${n.children?.length ? `<ul>${n.children.map(walk).join('')}</ul>` : ''}</li>`;
    return `<ul>${walk(spec.root)}</ul>`;
  }
  if (k === 'timeline') {
    const lane = id => esc((spec.lanes || []).find(l => l.id === id)?.label || '');
    const ev = [...spec.events].map(e => ({ e, a: parseTime(e.at), b: e.end != null ? parseTime(e.end) : null })).filter(x => x.a).sort((p, q) => p.a.value - q.a.value);
    const multi = ev.length && ev[0].a.kind === 'date' && ev[ev.length - 1].a.value - ev[0].a.value > 864e5;
    return `<ol>${ev.map(({ e, a, b }) => li(`${esc(fmtTime(a.value, a.kind, spec.unit, multi || a.kind === 'date'))}${b ? ` to ${esc(fmtTime(b.value, b.kind, spec.unit, multi))}` : ''}${lane(e.lane) ? `, ${lane(e.lane)}` : ''}: ${esc(e.label)}${e.note ? `. ${esc(e.note)}` : ''}`)).join('')}</ol>`;
  }
  return '';
}
