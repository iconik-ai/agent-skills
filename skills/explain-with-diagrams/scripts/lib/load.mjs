// Read a spec from .json, compact rows (.txt / .diagram) or Mermaid (.mmd).
import fs from 'node:fs';
import { parseCompact, normalise, KINDS } from './spec.mjs';
import { fromMermaid } from './mermaid.mjs';

export function parseBlock(text, kindHint) {
  const t = String(text).trim();
  if (t.startsWith('{')) return normalise(JSON.parse(t));
  if (/^(flowchart|graph|sequenceDiagram|stateDiagram|erDiagram|classDiagram)\b/.test(t)) return normalise(fromMermaid(t));
  const k = (t.match(/^kind\s*:\s*(\w+)/m) || [])[1] || kindHint;
  if (!KINDS.includes(k)) throw new Error('Compact rows need "kind: <kind>" on a line or a known kind hint.');
  if (!['system', 'process', 'states', 'sequence'].includes(k)) throw new Error(`Compact rows cover system, process, states and sequence; write ${k} as JSON.`);
  return normalise(parseCompact(t, k));
}

export function loadSpec(file, kindHint) {
  return parseBlock(fs.readFileSync(file, 'utf8'), kindHint);
}

export function parseArgs(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const v = argv[i + 1];
    o[a.slice(2)] = v !== undefined && !v.startsWith('--') ? (i++, v) : true;
  }
  return o;
}

export function plain(html) { return html.replace(/<\/li>/g, '\n').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim(); }
