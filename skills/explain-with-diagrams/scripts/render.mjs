#!/usr/bin/env node
// Render a diagram spec, or a Markdown answer draft, to one self-contained HTML page.
//   node render.mjs spec.json out.html [--svg out.svg] [--mermaid out.mmd]
//        [--width 720] [--kind process] [--theme light|dark|auto] [--spec-out draft.json] [--lang de]
//   node render.mjs draft.md page.html [--width N] [--eyebrow "Answer"] [--lang de]
// Spec input may be JSON, compact rows (.txt) or Mermaid (.mmd); Mermaid input is
// read for meaning and also saved as an editable JSON draft (--spec-out).
// Any spec error stops the run with exit 1 and writes nothing.
import fs from 'node:fs';
import path from 'node:path';
import { loadSpec, parseArgs, plain } from './lib/load.mjs';
import { validate, describe, ariaFor } from './lib/spec.mjs';
import { figureHtml, pageShell, pageIdFor, KIND_NAME } from './lib/html.mjs';
import { toSvg } from './lib/svg.mjs';
import { layout, pieces } from './lib/layout.mjs';
import { toMermaid } from './lib/mermaid.mjs';
import { esc } from './lib/text.mjs';
import { inline, draftToHtml } from './lib/markdown.mjs';

const args = parseArgs(process.argv.slice(2));
const [input, out] = args._;
if (!input || (!out && !args.svg && !args.mermaid)) {
  console.error('Usage: node render.mjs spec.json|draft.md out.html [--svg out.svg] [--mermaid out.mmd] [--width N] [--kind K] [--lang xx]');
  process.exit(2);
}
if (!fs.existsSync(input)) { console.error(`${input} not found.`); process.exit(1); }
const fail = msgs => { for (const m of msgs) console.error(`spec error: ${m}`); console.error('Nothing was written. Fix the errors and render again.'); process.exit(1); };

// ---------- answer page from a Markdown draft ----------
if (/\.(md|markdown)$/i.test(input)) {
  const text = fs.readFileSync(input, 'utf8');
  const { title, body, warn, errors, lang } = draftToHtml(text, { width: args.width ? +args.width : undefined });
  if (errors.length) fail(errors);
  fs.writeFileSync(out, pageShell({ title: title || 'Answer', eyebrow: args.eyebrow || 'Answer', body, pageId: pageIdFor(title, text), lang: args.lang || lang || 'en' }));
  for (const w of warn) console.log(`note: ${w}`);
  console.log(`html: ${path.resolve(out)}`);
  process.exit(0);
}

// ---------- one diagram ----------
let spec;
try { spec = loadSpec(input, args.kind); } catch (e) { console.error(`Cannot read ${input}: ${e.message}`); process.exit(1); }
if (args.width) spec.width = +args.width;
if (/\.(mmd|mermaid)$/.test(input) || args['spec-out']) {
  const draft = args['spec-out'] || input.replace(/\.(mmd|mermaid|txt)$/, '') + '.spec.json';
  fs.writeFileSync(draft, JSON.stringify(spec, null, 2));
  console.log(`spec draft: ${path.resolve(draft)}`);
}
const { errors, notes } = validate(spec);
for (const n of notes) console.log(`note: ${n.msg}`);
if (errors.length) fail(errors.map(e => e.msg));
const title = spec.question || spec.title || KIND_NAME[spec.kind];

if (out) {
  let fig;
  try { fig = figureHtml(spec, { id: 'fig1', width: spec.width, pageTitle: title }).html; } catch (e) { fail([e.message]); }
  const repo = spec.repo ? `<p class="foot">Sources cite commit <code>${esc(String(spec.repo.commit).slice(0, 12))}</code>${spec.repo.remote ? ` of <code>${esc(spec.repo.remote)}</code>` : ''}.${spec.repo.dirty ? ' The working tree had uncommitted changes; they are not cited.' : ''}</p>` : '';
  const extra = (spec.notes || []).length ? `<ul>${spec.notes.map(n => `<li>${inline(n)}</li>`).join('')}</ul>` : '';
  // a single diagram opens its text version; a split model keeps them closed so the page stays short
  const open = pieces(spec).length === 1 ? fig.replace('<details class="words"', '<details class="words" open') : fig;
  const body = `<h1>${esc(title)}</h1>${spec.summary ? `<p class="lead">${esc(spec.summary)}</p>` : ''}${extra}${open}${repo}`;
  fs.writeFileSync(out, pageShell({ title, eyebrow: KIND_NAME[spec.kind], body, pageId: pageIdFor(title, path.resolve(out)), lang: args.lang || spec.lang || 'en' }));
  console.log(`html: ${path.resolve(out)}`);
}
if (args.svg) {
  // a split data model gives one SVG per figure: name.svg for the map, name-<group>.svg for each area
  for (const p of pieces(spec)) {
    const geo = layout(p.spec, { width: spec.width });
    const file = p.id === 'fig1' ? args.svg : args.svg.replace(/\.svg$/, '') + p.id.replace(/^fig1/, '') + '.svg';
    let svg = toSvg(geo, { title: p.spec.title || title, desc: plain(describe(p.spec, geo)), describe: ariaFor(p.spec), standalone: true, theme: ['light', 'dark'].includes(args.theme) ? args.theme : 'auto', idPrefix: 's' });
    svg = svg.replace(/ tabindex="0"/g, ''); // standalone images have no focus behaviour
    fs.writeFileSync(file, svg);
    console.log(`svg: ${path.resolve(file)} (${geo.width} x ${geo.height})`);
  }
}
if (args.mermaid) {
  fs.writeFileSync(args.mermaid, toMermaid(spec));
  console.log(`mermaid: ${path.resolve(args.mermaid)}`);
}
