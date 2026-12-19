// Mermaid out (for hosts that render it) and Mermaid in (a draft spec you then
// edit: merge duplicates, add labels, sources and types).
import { flattenTree } from './tree.mjs';
import { relationsOf } from './datamodel.mjs';

// Labels: quotes, angle brackets and line breaks become entity codes, so a host
// with loose security settings never renders them as HTML.
const ent = s => String(s ?? '').replace(/"/g, '#quot;').replace(/</g, '#lt;').replace(/>/g, '#gt;').replace(/[\r\n]+/g, ' ');
const q = s => `"${ent(s)}"`;
// Ids: reserved words and ids that start with a digit break a diagram, so they get a prefix.
const RESERVED = new Set(['end', 'graph', 'flowchart', 'subgraph', 'style', 'class', 'classdef', 'click', 'default', 'direction', 'linkstyle', 'call', 'href', 'state', 'note', 'loop', 'alt', 'opt', 'par', 'rect', 'participant', 'actor', 'as']);
export const safeId = id => { const s = String(id).replace(/[^\w]/g, '_'); return RESERVED.has(s.toLowerCase()) || /^\d/.test(s) || /^[ox]_?$/i.test(s) ? `n_${s}` : s; };

export function toMermaid(spec) {
  const k = spec.kind, L = [];
  if (k === 'system' || k === 'process') {
    L.push(`flowchart ${spec.direction || 'LR'}`);
    const shape = n => {
      const t = q(n.label);
      if (n.type === 'store') return `[(${t})]`;
      if (n.type === 'decision') return `{${t}}`;
      if (n.type === 'start' || n.type === 'end' || n.type === 'actor') return `([${t}])`;
      if (n.type === 'queue') return `[[${t}]]`;
      if (n.type === 'input') return `[/${t}/]`;
      return `[${t}]`;
    };
    const decl = n => `  ${safeId(n.id)}${shape(n)}`;
    for (const g of spec.groups || []) {
      L.push(`  subgraph ${safeId(g.id)} [${ent(g.label || g.id).replace(/[[\]]/g, ' ')}]`);
      for (const n of spec.nodes.filter(n => n.group === g.id)) L.push('  ' + decl(n));
      L.push('  end');
    }
    for (const n of spec.nodes.filter(n => !n.group || !(spec.groups || []).some(g => g.id === n.group))) L.push(decl(n));
    for (const e of spec.edges) {
      const arrow = e.style === 'async' || e.style === 'optional' ? '-.->' : e.style === 'data' ? '==>' : '-->';
      L.push(`  ${safeId(e.from)} ${arrow}${e.label ? `|${ent(e.label).replace(/[|[\]{}()]/g, ' ')}|` : ''} ${safeId(e.to)}`);
    }
  } else if (k === 'states') {
    L.push('stateDiagram-v2');
    for (const n of spec.nodes) if (n.type !== 'initial') L.push(`  state ${q(n.label)} as ${safeId(n.id)}`);
    const init = spec.nodes.filter(n => n.type === 'initial').map(n => n.id);
    for (const e of spec.edges) {
      const from = init.includes(e.from) ? '[*]' : safeId(e.from);
      L.push(`  ${from} --> ${safeId(e.to)}${e.label ? ` : ${ent(e.label).replace(/:/g, ' ')}` : ''}`);
    }
    for (const n of spec.nodes.filter(n => n.type === 'final')) L.push(`  ${safeId(n.id)} --> [*]`);
  } else if (k === 'sequence') {
    L.push('sequenceDiagram');
    for (const p of spec.participants) L.push(`  ${p.type === 'actor' ? 'actor' : 'participant'} ${safeId(p.id)} as ${ent(p.label || p.id).replace(/[;:]/g, ' ')}`);
    const opens = new Map(), closes = new Map();
    for (const f of spec.frames || []) { opens.set(f.from, [...(opens.get(f.from) || []), f]); closes.set(f.to, (closes.get(f.to) || 0) + 1); }
    spec.messages.forEach((m, i) => {
      for (const f of opens.get(i) || []) L.push(`  ${['alt', 'opt', 'loop', 'par', 'critical', 'break'].includes(f.type) ? f.type : 'opt'} ${ent(f.label || '').replace(/;/g, ' ')}`);
      const txt = s => ent(s || '').replace(/;/g, ' ');
      if (m.note) L.push(`  Note over ${(m.over || []).map(safeId).join(',')}: ${txt(m.note)}`);
      else if (m.wait) L.push(`  Note over ${safeId(spec.participants[0].id)},${safeId(spec.participants[spec.participants.length - 1].id)}: wait, ${txt(m.wait)}`);
      else L.push(`  ${safeId(m.from)}${m.style === 'reply' ? '-->>' : m.style === 'async' ? '-)' : '->>'}${safeId(m.to)}: ${txt(m.label)}`);
      for (let c = 0; c < (closes.get(i) || 0); c++) L.push('  end');
    });
  } else if (k === 'data') {
    L.push('erDiagram');
    for (const t of spec.entities) {
      L.push(`  ${safeId(t.id)} {`);
      for (const f of t.fields || []) {
        // a type with a comma such as numeric(8,2) is not allowed: write the base type and keep the full type as the comment
        const full = String(f.type || 'field'), ok = /^[\w()[\]-]+$/.test(full);
        const keys = f.key ? f.key.split(/[\s,]+/).filter(x => /^(PK|FK|UK)$/.test(x)).join(', ') : '';
        L.push(`    ${ok ? full : full.replace(/\(.*$/, '').replace(/[^\w-]/g, '_') || 'field'} ${safeId(f.name)}${keys ? ' ' + keys : ''}${ok ? '' : ` "${ent(full)}"`}`);
      }
      L.push('  }');
    }
    for (const r of relationsOf(spec)) {
      const card = { 'n-1': '}o--||', '1-1': '||--||', 'n-n': '}o--o{', '1-n': '||--o{' }[r.card || 'n-1'] || '}o--||';
      L.push(`  ${safeId(r.from)} ${card} ${safeId(r.to)} : ${q(r.label || (r.fromField ? r.fromField : 'relates'))}`);
    }
  } else if (k === 'hierarchy') {
    L.push('flowchart TD');
    const items = flattenTree(spec.root);
    for (const n of items) L.push(`  ${safeId(n.id)}[${q(n.label)}]`);
    for (const n of items) if (n.parent) L.push(`  ${safeId(n.parent)} --- ${safeId(n.id)}`);
  } else if (k === 'timeline') {
    // Mermaid timelines are ordered, not to scale.
    L.push('timeline');
    if (spec.title) L.push(`  title ${ent(spec.title).replace(/:/g, ' ')}`);
    const lanes = spec.lanes?.length ? spec.lanes : [{ id: undefined }];
    for (const lane of lanes) {
      if (lane.label) L.push(`  section ${ent(lane.label).replace(/:/g, ' ')}`);
      for (const e of spec.events.filter(e => e.lane === lane.id || lanes.length === 1)) L.push(`    ${String(e.at).replace(/:/g, '.')} : ${ent(e.label).replace(/:/g, ' ')}`);
    }
  }
  return L.join('\n') + '\n';
}

// ---------- reader ----------
const strip = s => String(s ?? '').trim().replace(/^["'`]|["'`]$/g, '').replace(/#quot;/g, '"').trim();

export function fromMermaid(text) {
  const lines = String(text).replace(/%%.*$/gm, '').split('\n').map(l => l.trim()).filter(Boolean);
  const head = (lines[0] || '').split(/\s+/)[0];
  if (/^(flowchart|graph)$/.test(head)) return readFlow(lines);
  if (head === 'sequenceDiagram') return readSequence(lines);
  if (/^stateDiagram/.test(head)) return readStates(lines);
  if (head === 'erDiagram') return readEr(lines);
  if (head === 'classDiagram') return readClass(lines);
  throw new Error(`Unsupported Mermaid type "${head}". Supported: flowchart/graph, sequenceDiagram, stateDiagram, erDiagram, classDiagram.`);
}

function readFlow(lines) {
  const dir = (lines[0].split(/\s+/)[1] || 'LR').toUpperCase();
  const nodes = new Map(), edges = [], groups = [];
  let group = null;
  const NODE = /^([\w.-]+)\s*(\(\[(.*?)\]\)|\[\((.*?)\)\]|\(\((.*?)\)\)|\[\[(.*?)\]\]|\{\{(.*?)\}\}|\{(.*?)\}|\[\/(.*?)\/\]|\[(.*?)\]|\((.*?)\)|>(.*?)\])?/;
  const take = s => {
    const m = s.trim().match(NODE);
    if (!m) return null;
    const id = m[1];
    let type, label;
    if (m[3] != null) { type = 'start'; label = m[3]; }
    else if (m[4] != null) { type = 'store'; label = m[4]; }
    else if (m[5] != null) { type = 'start'; label = m[5]; }
    else if (m[6] != null) { type = 'queue'; label = m[6]; }
    else if (m[7] != null || m[8] != null) { type = 'decision'; label = m[7] ?? m[8]; }
    else if (m[9] != null) { type = 'input'; label = m[9]; }
    else label = m[10] ?? m[11] ?? m[12];
    if (!nodes.has(id)) nodes.set(id, { id, label: strip(label ?? id) });
    const n = nodes.get(id);
    if (label != null) n.label = strip(label);
    if (type) n.type = type;
    if (group && !n.group) n.group = group;
    return id;
  };
  for (const line of lines.slice(1)) {
    if (/^(classDef|class|style|linkStyle|click|direction)\b/.test(line)) continue;
    let m;
    if ((m = line.match(/^subgraph\s+([\w.-]+)?\s*(?:\[(.*)\])?(.*)$/))) { const id = m[1] || `g${groups.length + 1}`; groups.push({ id, label: strip(m[2] || m[3] || id) }); group = id; continue; }
    if (line === 'end') { group = null; continue; }
    // split a chain on arrows, keeping the arrow and its label
    const parts = line.split(/\s*((?:<)?(?:-->|---|-\.->|-\.-|==>|===|--[ox]|-->)(?:\|[^|]*\|)?|--\s[^-]+?\s-->|-\.\s[^.]+?\s\.->)\s*/);
    if (parts.length === 1) { for (const p of line.split('&')) take(p); continue; }
    let prev = parts[0].split('&').map(take).filter(Boolean);
    for (let i = 1; i < parts.length; i += 2) {
      const arrow = parts[i], next = parts[i + 1].split('&').map(take).filter(Boolean);
      const lm = arrow.match(/\|([^|]*)\|/) || arrow.match(/^--\s(.+?)\s-->$/) || arrow.match(/^-\.\s(.+?)\s\.->$/);
      const style = /-\./.test(arrow) ? 'async' : /==/.test(arrow) ? 'data' : 'sync';
      for (const a of prev) for (const b of next) edges.push({ from: a, to: b, label: lm ? strip(lm[1]) : '', style });
      prev = next;
    }
  }
  const list = [...nodes.values()];
  const isProcess = list.some(n => n.type === 'decision');
  if (isProcess) {
    for (const n of list) {
      if (n.type === 'store' || n.type === 'queue') n.type = undefined;
      const ins = edges.some(e => e.to === n.id), outs = edges.some(e => e.from === n.id);
      if (!n.type || n.type === 'start') n.type = !ins ? 'start' : !outs ? 'end' : n.type === 'start' ? 'step' : n.type;
    }
  } else for (const n of list) if (n.type === 'start') n.type = 'actor';
  return { kind: isProcess ? 'process' : 'system', direction: dir === 'TD' ? 'TB' : dir === 'TB' ? 'TB' : 'LR', nodes: list, edges, groups };
}

function readSequence(lines) {
  const parts = new Map(), messages = [], frames = [], stack = [];
  const part = (id, label, type) => { if (!parts.has(id)) parts.set(id, { id, label: label || id, ...(type ? { type } : {}) }); return id; };
  for (const line of lines.slice(1)) {
    let m;
    if ((m = line.match(/^(participant|actor)\s+([^\s]+)(?:\s+as\s+(.+))?$/))) { part(m[2], m[3] ? m[3].trim() : m[2], m[1] === 'actor' ? 'actor' : undefined); continue; }
    if ((m = line.match(/^(alt|opt|loop|par|critical|break|rect)\b\s*(.*)$/))) { stack.push({ type: m[1], label: m[2], from: messages.length }); continue; }
    if (/^(else|and)\b/.test(line)) continue;
    if (line === 'end') { const f = stack.pop(); if (f && f.type !== 'rect' && messages.length > f.from) frames.push({ ...f, to: messages.length - 1 }); continue; }
    if ((m = line.match(/^note\s+(?:over|left of|right of)\s+([^:]+):\s*(.*)$/i))) { messages.push({ note: m[2], over: m[1].split(',').map(s => part(s.trim())) }); continue; }
    if ((m = line.match(/^([^\s-]+?)\s*(-->>|->>|-->|->|--x|-x|--\)|-\))\s*([+-]?)([^:\s]+)\s*:\s*(.*)$/))) {
      const a = part(m[1]), b = part(m[4]);
      const style = m[2].startsWith('--') ? 'reply' : m[2].endsWith(')') ? 'async' : 'call';
      messages.push({ from: a, to: b, label: m[5].trim(), style });
    }
  }
  return { kind: 'sequence', participants: [...parts.values()], messages, frames };
}

function readStates(lines) {
  const nodes = new Map(), edges = [];
  const node = (id, label) => { if (!nodes.has(id)) nodes.set(id, { id, label: label || id }); else if (label) nodes.get(id).label = label; return id; };
  let finals = new Set(), initial = false;
  for (const line of lines.slice(1)) {
    let m;
    if ((m = line.match(/^state\s+"(.+?)"\s+as\s+([\w.-]+)/))) { node(m[2], m[1]); continue; }
    if ((m = line.match(/^([\w.-]+|\[\*\])\s*-->\s*([\w.-]+|\[\*\])\s*(?::\s*(.*))?$/))) {
      let [, a, b, label] = m;
      if (a === '[*]') { initial = true; node('start', 'Start'); nodes.get('start').type = 'initial'; a = 'start'; } else node(a);
      if (b === '[*]') { finals.add(a); continue; }
      node(b);
      edges.push({ from: a, to: b, label: (label || '').trim() });
      continue;
    }
    if ((m = line.match(/^([\w.-]+)\s*:\s*(.+)$/))) { node(m[1]); nodes.get(m[1]).note = m[2]; }
  }
  for (const id of finals) nodes.get(id).type = 'final';
  return { kind: 'states', nodes: [...nodes.values()], edges };
}

function readEr(lines) {
  const ents = new Map(), relations = [];
  const ent = id => { if (!ents.has(id)) ents.set(id, { id, label: id, fields: [] }); return ents.get(id); };
  let cur = null;
  for (const line of lines.slice(1)) {
    let m;
    if ((m = line.match(/^([\w-]+)\s*\{$/))) { cur = ent(m[1]); continue; }
    if (line === '}') { cur = null; continue; }
    if (cur && (m = line.match(/^([\w()[\],-]+)\s+([\w-]+)\s*((?:PK|FK|UK)(?:\s*,\s*(?:PK|FK|UK))*)?\s*(?:"(.*)")?$/))) { cur.fields.push({ name: m[2], type: m[1], ...(m[3] ? { key: m[3].replace(/\s*,\s*/g, ' ') } : {}), ...(m[4] ? { note: m[4] } : {}) }); continue; }
    if ((m = line.match(/^([\w-]+)\s+([|}o]{2})(--|\.\.)([|{o]{2})\s+([\w-]+)\s*:\s*(.*)$/))) {
      ent(m[1]); ent(m[5]);
      const manyL = m[2].includes('}'), manyR = m[4].includes('{');
      const card = manyL && manyR ? 'n-n' : manyL ? 'n-1' : manyR ? '1-n' : '1-1';
      relations.push({ from: m[1], to: m[5], label: strip(m[6]), card });
    }
  }
  return { kind: 'data', entities: [...ents.values()], relations };
}

function readClass(lines) {
  const ents = new Map(), relations = [];
  const ent = id => { if (!ents.has(id)) ents.set(id, { id, label: id, fields: [] }); return ents.get(id); };
  let cur = null;
  for (const line of lines.slice(1)) {
    let m;
    if ((m = line.match(/^class\s+([\w-]+)\s*\{?$/))) { cur = line.endsWith('{') ? ent(m[1]) : (ent(m[1]), null); continue; }
    if (line === '}') { cur = null; continue; }
    if (cur) { if (!line.includes('(')) { const t = line.replace(/^[+\-#~]/, '').trim().split(/\s+/); cur.fields.push(t.length > 1 ? { type: t[0], name: t[1] } : { name: t[0] }); } continue; }
    if ((m = line.match(/^([\w-]+)\s*(?:"([^"]*)")?\s*(<\|--|--\|>|\*--|--\*|o--|--o|-->|<--|--|\.\.>|<\.\.|\.\.\|>|<\|\.\.|\.\.)\s*(?:"([^"]*)")?\s*([\w-]+)\s*(?::\s*(.*))?$/))) {
      ent(m[1]); ent(m[5]);
      const many = s => /\*|n|many/.test(s || '');
      const card = many(m[2]) && many(m[4]) ? 'n-n' : many(m[2]) ? 'n-1' : many(m[4]) ? '1-n' : '1-1';
      relations.push({ from: m[1], to: m[5], label: (m[6] || m[3]).trim(), card });
    }
  }
  return { kind: 'data', entities: [...ents.values()], relations };
}
