#!/usr/bin/env node
// Check a diagram (or an answer page) before it is handed over.
//   node check.mjs spec.json out.html [--repo DIR] [--width 720] [--browser] [--report r.json]
//   node check.mjs draft.md page.html ...      (every diagram block in the draft)
//   node check.mjs --repo-info DIR             (commit, clean remote, dirty flag for a code spec)
//   node check.mjs --self-test [--out DIR]
// Blocking problems exit 1. Notes never fail the run.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { loadSpec, parseArgs, parseBlock } from './lib/load.mjs';
import { validate, normalise } from './lib/spec.mjs';
import { layout, cleanRemote, pieces, sourceUrl } from './lib/layout.mjs';
import { checkContrast } from './lib/tokens.mjs';
import { figureHtml, pageShell, pageIdFor } from './lib/html.mjs';
import { draftToHtml } from './lib/markdown.mjs';
import { toMermaid, fromMermaid } from './lib/mermaid.mjs';
import { FONT, DEFAULT_WIDTH } from './lib/shapes.mjs';
import { flattenTree } from './lib/tree.mjs';
import { GOOD, BAD } from './lib/samples.mjs';

export const MIN_TEXT = 11;      // px at delivery width; see references/checks.md
const SMALLEST = Math.min(FONT.tag, FONT.small, FONT.edge); // smallest text the renderer draws
const LONG = 3;                  // connector longer than 3x the median is noted
const crossLimit = edges => Math.max(2, Math.ceil(edges / 5)); // more crossings than this: "dense" note

const args = parseArgs(process.argv.slice(2));

// ---------- geometry ----------
const overlap = (a, b, pad = 0) => a.x < b.x + b.w - pad && b.x < a.x + a.w - pad && a.y < b.y + b.h - pad && b.y < a.y + a.h - pad;
const name = n => n.label || n.id;
const segsOf = e => e.points.slice(1).map((q, i) => [e.points[i], q]);
// an orthogonal segment passing through the inside of a box (1px inset)
const segThrough = ([p, q], b, inset = 1) => {
  const x1 = Math.min(p[0], q[0]), x2 = Math.max(p[0], q[0]), y1 = Math.min(p[1], q[1]), y2 = Math.max(p[1], q[1]);
  return x1 < b.x + b.w - inset && x2 > b.x + inset && y1 < b.y + b.h - inset && y2 > b.y + inset;
};

export function geometry(spec, geo, width) {
  const blocking = [], notes = [];
  const nodes = geo.nodes;
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++)
    if (overlap(nodes[i], nodes[j], 1)) blocking.push({ code: 'node-overlap', msg: `"${name(nodes[i])}" overlaps "${name(nodes[j])}".` });
  const labels = [
    ...geo.edges.filter(e => e.labelBox).map(e => ({ ...e.labelBox, what: `label "${e.label}"`, edge: e })),
    ...geo.labels.filter(l => l.w).map(l => ({ ...l, what: l.frame ? 'frame title' : `label at ${Math.round(l.x)},${Math.round(l.y)}` })),
    ...geo.groups.filter(g => g.title).map(g => ({ ...g.title, what: `title of group "${g.label || g.id}"` })),
  ];
  const out = b => b.x < -0.5 || b.y < -0.5 || b.x + b.w > geo.width + 0.5 || b.y + b.h > geo.height + 0.5;
  for (const l of labels) {
    for (const n of nodes) if (n.id !== l.owner && overlap(l, n, 1)) blocking.push({ code: 'label-overlap', msg: `The ${l.what} overlaps "${name(n)}".` });
    if (out(l)) blocking.push({ code: 'outside-canvas', msg: `The ${l.what} is outside the canvas.` });
    // a label sitting on another connector's line reads as that connector's label
    if (l.edge) for (const e of geo.edges) if (e !== l.edge && !(e.from === l.edge.from && e.to === l.edge.to) && segsOf(e).some(s => segThrough(s, l, 2)))
      notes.push({ code: 'label-on-line', msg: `The ${l.what} (${l.edge.from}->${l.edge.to}) sits on the line of ${e.from}->${e.to}.` });
  }
  for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++)
    if (overlap(labels[i], labels[j], 1)) blocking.push({ code: 'label-overlap', msg: `The ${labels[i].what} overlaps the ${labels[j].what}.` });
  for (const n of nodes) if (out(n)) blocking.push({ code: 'outside-canvas', msg: `"${name(n)}" is outside the canvas.` });
  for (const e of geo.edges) if (e.points.some(([x, y]) => x < -0.5 || y < -0.5 || x > geo.width + 0.5 || y > geo.height + 0.5)) blocking.push({ code: 'outside-canvas', msg: `Connector ${e.from}->${e.to} runs outside the canvas.` });
  // connectors drawn through a box that is not one of their ends
  if (['system', 'process', 'states', 'data', 'hierarchy'].includes(spec.kind)) for (const e of geo.edges) for (const n of nodes) {
    if (n.id === e.from || n.id === e.to) continue;
    if (segsOf(e).some(s => segThrough(s, n))) blocking.push({ code: 'edge-through-node', msg: `Connector ${e.from}->${e.to} is drawn through "${name(n)}".` });
  }
  for (const g of geo.groups) {
    for (const n of nodes) if (n.group !== g.id && spec.kind !== 'data' && overlap(g, n)) blocking.push({ code: 'group-intruder', msg: `"${name(n)}" is not in group "${g.label || g.id}" but sits inside its frame. Pin it elsewhere or fix the membership.` });
    for (const h of geo.groups) if (h !== g && g.id < h.id && overlap(g, h)) blocking.push({ code: 'group-overlap', msg: `Groups "${g.label}" and "${h.label}" overlap.` });
  }
  const scale = Math.min(1, width / geo.width);
  const eff = SMALLEST * scale;
  if (eff < MIN_TEXT) blocking.push({ code: 'text-too-small', msg: `At ${width}px wide the diagram shrinks to ${Math.round(scale * 100)}%, so its smallest text is ${eff.toFixed(1)}px (minimum ${MIN_TEXT}px). Switch direction, split it, or shorten labels.` });
  else if (geo.width > width) notes.push({ code: 'wide', msg: `Canvas is ${geo.width}px; it shrinks to ${Math.round(scale * 100)}% in a ${width}px column.` });
  // crossings between orthogonal segments of different connectors
  const segs = geo.edges.flatMap(e => segsOf(e).map(([p, q]) => ({ e, p, q })));
  const crossed = new Map();
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
    const a = segs[i], b = segs[j];
    if (a.e === b.e || a.e.from === b.e.from || a.e.to === b.e.to) continue;
    const ah = a.p[1] === a.q[1], bh = b.p[1] === b.q[1];
    if (ah === bh) continue;
    const [h, v] = ah ? [a, b] : [b, a];
    const x = v.p[0], y = h.p[1];
    const inH = x > Math.min(h.p[0], h.q[0]) + 1 && x < Math.max(h.p[0], h.q[0]) - 1;
    const inV = y > Math.min(v.p[1], v.q[1]) + 1 && y < Math.max(v.p[1], v.q[1]) - 1;
    if (inH && inV) { const k = [a.e.id, b.e.id].sort().join(' x '); crossed.set(k, `${a.e.from}->${a.e.to} crosses ${b.e.from}->${b.e.to}`); }
  }
  if (crossed.size) notes.push({ code: 'crossings', msg: `${crossed.size} crossing(s): ${[...crossed.values()].join('; ')}.` });
  if (crossed.size > crossLimit(geo.edges.length)) notes.push({ code: 'dense', msg: `${crossed.size} crossings for ${geo.edges.length} connectors (limit ${crossLimit(geo.edges.length)}). Readers lose the thread: split into an overview and detail diagrams, or draw a subset.` });
  const lens = geo.edges.map(e => segsOf(e).reduce((s, [p, q]) => s + Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]), 0));
  if (lens.length >= 4) {
    const med = [...lens].sort((a, b) => a - b)[Math.floor(lens.length / 2)];
    // edges into a collector (three or more arrive) are meant to be long: they share one bus
    const into = new Map(); for (const e of geo.edges) into.set(e.to, (into.get(e.to) || 0) + 1);
    geo.edges.forEach((e, i) => { if (!e.back && into.get(e.to) < 3 && lens[i] > LONG * med) notes.push({ code: 'long-connector', msg: `${e.from}->${e.to} is ${Math.round(lens[i] / med)}x the median connector length; consider moving one end closer.` }); });
  }
  if (spec.repo) for (const n of nodes) if (!n.sources?.length && n.type !== 'initial' && !n.ghost) notes.push({ code: 'no-source', msg: `"${name(n)}" has no source in a code-backed diagram.` });
  return { blocking, notes, measures: { crossings: crossed.size, edges: geo.edges.length, width: geo.width, height: geo.height } };
}

// ---------- repository evidence ----------
function allSources(spec) {
  const out = [];
  const take = (owner, list) => (Array.isArray(list) ? list : []).forEach(s => out.push({ owner, ...s }));
  for (const n of spec.nodes || spec.participants || []) take(n.label || n.id, n.sources);
  for (const e of spec.edges || []) take(`${e.from}->${e.to}`, e.sources);
  for (const m of spec.messages || []) take(m.from ? `${m.from}->${m.to}` : 'a note', m.sources);
  for (const f of spec.frames || []) take(`frame "${f.label}"`, f.sources);
  for (const t of spec.entities || []) { take(t.id, t.sources); for (const f of t.fields || []) take(`${t.id}.${f.name}`, f.sources); }
  for (const r of spec.relations || []) take(`${r.from}->${r.to}`, r.sources);
  for (const e of spec.events || []) take(e.label, e.sources);
  for (const l of spec.lanes || []) take(`lane "${l.label}"`, l.sources);
  for (const g of spec.groups || []) take(`group "${g.label || g.id}"`, g.sources);
  if (spec.root) for (const n of flattenTree(spec.root)) take(n.label, n.sources);
  return out;
}

const COMMIT = /^[0-9a-f]{7,64}$/;
export function repoCheck(spec, dir) {
  const blocking = [], notes = [];
  const git = a => execFileSync('git', ['-C', dir, ...a], { stdio: ['ignore', 'pipe', 'ignore'] }).toString();
  const commit = spec.repo?.commit;
  if (!commit) { blocking.push({ code: 'no-commit', msg: 'Code-backed spec has no repo.commit; run "check.mjs --repo-info DIR" and paste the full hash.' }); return { blocking, notes }; }
  if (!COMMIT.test(commit)) { blocking.push({ code: 'bad-commit', msg: `repo.commit "${commit}" is not a commit hash. Paste the full hash from "check.mjs --repo-info DIR"; HEAD or a branch name moves.` }); return { blocking, notes }; }
  try { git(['cat-file', '-e', `${commit}^{commit}`]); } catch { blocking.push({ code: 'bad-commit', msg: `Commit ${commit} is not in ${dir}.` }); return { blocking, notes }; }
  if (spec.repo.remote && cleanRemote(spec.repo.remote) !== spec.repo.remote) blocking.push({ code: 'remote-credentials', msg: 'repo.remote contains credentials or a query string; use the cleaned value from --repo-info.' });
  const sizes = new Map();
  for (const s of allSources(spec)) {
    if (!s.path || typeof s.path !== 'string' || s.path.startsWith('-')) { blocking.push({ code: 'bad-source', msg: `A source on "${s.owner}" has no usable path.` }); continue; }
    if (!sizes.has(s.path)) {
      try { const text = git(['show', `${commit}:${s.path}`]); sizes.set(s.path, text.split('\n').length - (text.endsWith('\n') ? 1 : 0)); }
      catch { sizes.set(s.path, -1); }
    }
    const n = sizes.get(s.path);
    if (n < 0) { blocking.push({ code: 'missing-path', msg: `${s.path} (cited by "${s.owner}") does not exist at ${commit.slice(0, 12)}.` }); continue; }
    if (s.lines != null) {
      const m = String(s.lines).match(/^(\d+)(?:-(\d+))?$/);
      const a = m ? +m[1] : NaN, b = m && m[2] ? +m[2] : a;
      if (!m || a < 1 || b < a || b > n) blocking.push({ code: 'bad-lines', msg: `${s.path}:${s.lines} (cited by "${s.owner}") is outside the file, which has ${n} lines at that commit.` });
    } else notes.push({ code: 'no-lines', msg: `${s.path} on "${s.owner}" has no line range.` });
  }
  try { if (git(['status', '--porcelain']).trim() && !spec.repo.dirty) notes.push({ code: 'dirty-tree', msg: 'The working tree has uncommitted changes but repo.dirty is not set; say so in the reply.' }); } catch {}
  return { blocking, notes };
}

export function repoInfo(dir) {
  const git = a => { try { return execFileSync('git', ['-C', dir, ...a], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
  const commit = git(['rev-parse', 'HEAD']);
  if (!commit) return null;
  const status = git(['status', '--porcelain']);
  return { info: { commit, remote: cleanRemote(git(['remote', 'get-url', 'origin'])) || undefined, dirty: status.length > 0 }, status };
}

// ---------- html ----------
export function htmlCheck(html) {
  const blocking = [];
  const pats = [
    [/<script\b[^>]*\bsrc\s*=/i, 'a script file'], [/<link\b[^>]*\bhref\s*=\s*["']?(https?:)?\/\//i, 'a linked stylesheet or font'],
    [/<(img|iframe|source|video|audio|embed|object)\b[^>]*\b(src|data|srcset)\s*=\s*["']?(https?:)?\/\//i, 'media'],
    [/url\(\s*["']?(https?:)?\/\//i, 'a CSS url()'], [/@import/i, 'a CSS @import'], [/<link\b[^>]*rel=["']?(stylesheet|preload|preconnect)/i, 'a linked resource'],
  ];
  for (const [re, what] of pats) if (re.test(html)) blocking.push({ code: 'external-resource', msg: `The HTML loads ${what} from outside the file.` });
  return { blocking };
}

// ---------- browser ----------
function findPlaywright() {
  let g = '';
  try { g = execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch {}
  const c = [path.join(process.cwd(), 'node_modules', 'playwright'), path.join(process.cwd(), 'node_modules', 'playwright-core'),
    g && path.join(g, 'playwright'), g && path.join(g, 'playwright-core'), process.env.PLAYWRIGHT_CORE_PATH].filter(p => p && fs.existsSync(p));
  const req = createRequire(import.meta.url);
  for (const p of c) { try { return req(p); } catch {} }
  return null;
}

async function browserCheck(htmlFile, shotDir) {
  const pw = findPlaywright();
  if (!pw) return { skipped: 'Playwright was not found, so no visual check was done. To enable it: npm install -D playwright-core (then use an installed Chrome, or npx playwright-core install chromium), or set PLAYWRIGHT_CORE_PATH.' };
  const browser = process.env.CHROME_PATH ? await pw.chromium.launch({ executablePath: process.env.CHROME_PATH })
    : await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch());
  const blocking = [], shots = [];
  fs.mkdirSync(shotDir, { recursive: true });
  for (const [vw, vh, tag] of [[1280, 900, 'desktop'], [390, 844, 'phone']]) for (const scheme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: vw, height: vh }, colorScheme: scheme });
    const errs = [];
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', e => errs.push(String(e)));
    page.on('request', r => { if (!/^(file|data|about):/.test(r.url())) errs.push(`network request to ${r.url()}`); });
    await page.goto('file://' + path.resolve(htmlFile));
    await page.waitForTimeout(150);
    const r = await page.evaluate(() => {
      const over = document.documentElement.scrollWidth > window.innerWidth + 1;
      const clipped = [];
      document.querySelectorAll('svg.dg .node').forEach(n => {
        if (n.getClientRects().length === 0) return; // drawing hidden at this width
        const shape = n.querySelector('.shape'); if (!shape) return;
        const b = shape.getBBox();
        n.querySelectorAll('text').forEach(t => { const tb = t.getBBox(); if (tb.width && (tb.x < b.x - 0.5 || tb.x + tb.width > b.x + b.width + 0.5)) clipped.push(`${n.getAttribute('data-id')}: "${t.textContent}"`); });
      });
      document.querySelectorAll('svg.dg .elabel').forEach(g => { if (g.getClientRects().length === 0) return; const r = g.querySelector('rect').getBBox(); g.querySelectorAll('text').forEach(t => { const tb = t.getBBox(); if (tb.x < r.x - 0.5 || tb.x + tb.width > r.x + r.width + 0.5) clipped.push(`connector label "${t.textContent}"`); }); });
      return { over, clipped };
    });
    if (r.over) blocking.push({ code: 'page-overflow', msg: `The page scrolls sideways at ${vw}px (${scheme}).` });
    for (const c of r.clipped) blocking.push({ code: 'text-overflows-box', msg: `Text runs outside its box in the real browser font (${tag}, ${scheme}): ${c}.` });
    for (const e of errs) blocking.push({ code: 'console-error', msg: `${tag} ${scheme}: ${e}` });
    const file = path.join(shotDir, `${path.basename(htmlFile, '.html')}-${tag}-${scheme}.png`);
    await page.screenshot({ path: file, fullPage: true });
    shots.push(file);
    await page.close();
  }
  await browser.close();
  const seen = new Set();
  const key = b => b.msg.replace(/\((desktop|phone), (light|dark)\)/, '');
  return { blocking: blocking.filter(b => !seen.has(key(b)) && seen.add(key(b))), shots };
}

// Spec errors that stop the layout: with any of them the drawing would be wrong or would not end.
export function checkSpec(spec, width, add, where) {
  const v = validate(spec);
  add({ blocking: v.errors, notes: v.notes }, where);
  if (v.errors.length) return false;
  for (const p of pieces(spec)) {
    let geo;
    try { geo = layout(p.spec, { width }); } catch (e) { add({ blocking: [{ code: 'layout-failed', msg: e.message }] }, where); return false; }
    add(geometry(p.spec, geo, width), p.caption ? `${where}, ${p.caption}` : where);
  }
  return true;
}

// ---------- one run ----------
async function run() {
  const [specFile, htmlFile] = args._;
  if (!specFile) { console.error('Usage: node check.mjs spec.json out.html [--repo DIR] [--width N] [--browser]  |  --repo-info DIR  |  --self-test'); process.exit(2); }
  if (!fs.existsSync(specFile)) { console.error(`${specFile} not found.`); process.exit(1); }
  const noHtml = htmlFile && !fs.existsSync(htmlFile);
  let specs;
  try {
    if (/\.md$/.test(specFile)) { const { diagramsOf } = await import('./lib/markdown.mjs'); specs = diagramsOf(fs.readFileSync(specFile, 'utf8')); }
    else specs = [loadSpec(specFile, args.kind)];
  } catch (e) { console.error(`Cannot read ${specFile}: ${e.message}`); process.exit(1); }
  const report = { blocking: [], notes: [], visual: 'not done (run with --browser for screenshots)', shots: [] };
  const add = (r, where) => { for (const b of r.blocking || []) report.blocking.push({ ...b, where }); for (const n of r.notes || []) report.notes.push({ ...n, where }); };
  specs.forEach((spec, i) => {
    const where = specs.length > 1 ? `diagram ${i + 1} (${spec.kind})` : spec.kind;
    const width = +(args.width || spec.width || DEFAULT_WIDTH);
    if (checkSpec(spec, width, add, where) && args.repo) add(repoCheck(spec, args.repo), where);
  });
  for (const f of checkContrast()) report.blocking.push({ code: 'contrast', msg: `${f.what} in ${f.theme} theme is ${f.ratio}:1, needs ${f.min}:1.` });
  if (noHtml) report.blocking.push({ code: 'no-html', msg: `${htmlFile} not found: the render step failed or the path is wrong. Render again and read its errors.` });
  else if (htmlFile) {
    add(htmlCheck(fs.readFileSync(htmlFile, 'utf8')), 'html');
    if (args.browser) {
      const b = await browserCheck(htmlFile, path.join(path.dirname(htmlFile), 'shots'));
      if (b.skipped) report.visual = b.skipped;
      else { add(b, 'browser'); report.shots = b.shots; report.visual = 'screenshots taken; look at them before claiming the diagram reads well'; }
    }
  }
  const out = args.report || (htmlFile && !noHtml ? htmlFile.replace(/\.html?$/, '') + '.check.json' : null);
  if (out) fs.writeFileSync(out, JSON.stringify(report, null, 2));
  console.log(report.blocking.length ? `BLOCKING (${report.blocking.length})` : 'No blocking problems.');
  for (const b of report.blocking) console.log(`  [${b.code}] ${b.where ? b.where + ': ' : ''}${b.msg}`);
  if (report.notes.length) console.log(`Notes (${report.notes.length})`);
  for (const n of report.notes) console.log(`  [${n.code}] ${n.where ? n.where + ': ' : ''}${n.msg}`);
  console.log(`Visual check: ${report.visual}`);
  for (const s of report.shots) console.log(`  ${s}`);
  if (out) console.log(`Report: ${path.resolve(out)}`);
  process.exit(report.blocking.length ? 1 : 0);
}

// ---------- self-test ----------
async function selfTest() {
  const dir = args.out ? (fs.mkdirSync(args.out, { recursive: true }), args.out) : fs.mkdtempSync(path.join(os.tmpdir(), 'ewd-'));
  let fails = 0;
  const say = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'pass' : 'FAIL'}  ${msg}`); };
  for (const [kind, raw] of Object.entries(GOOD)) {
    const spec = normalise(raw);
    const v = validate(spec);
    say(!v.errors.length, `${kind}: spec valid${v.errors.length ? ' - ' + v.errors.map(e => e.msg).join(' ') : ''}`);
    for (const p of pieces(spec)) {
      const geo = layout(p.spec, { width: DEFAULT_WIDTH });
      const g = geometry(p.spec, geo, DEFAULT_WIDTH);
      say(!g.blocking.length, `${kind}${p.caption ? ` (${p.caption})` : ''}: geometry ${geo.width}x${geo.height}, ${g.measures.crossings} crossing(s)${g.blocking.length ? ' - ' + g.blocking.map(b => b.msg).join(' ') : ''}`);
      if (raw._maxCross != null) say(g.measures.crossings <= raw._maxCross, `${kind}: at most ${raw._maxCross} crossing(s)`);
    }
    const html = pageShell({ title: kind, body: figureHtml(spec).html });
    fs.writeFileSync(path.join(dir, `${kind}.html`), html);
    say(!htmlCheck(html).blocking.length, `${kind}: html is self-contained`);
    if (!['hierarchy', 'timeline'].includes(spec.kind)) {
      const back = normalise(fromMermaid(toMermaid(spec)));
      const count = s => (s.nodes || s.participants || s.entities || []).length;
      say(count(back) === count(spec), `${kind}: Mermaid round trip keeps ${count(spec)} parts (got ${count(back)})`);
    }
  }
  for (const [raw, code] of BAD) {
    const v = validate(normalise(raw));
    say(v.errors.some(e => e.code === code), `validator catches ${code}`);
  }
  // rules added after review
  const payment = normalise(GOOD.payment);
  const pg = layout(payment, { width: DEFAULT_WIDTH });
  const loop = pg.edges.find(e => e.from === e.to);
  say(loop && loop.labelBox && loop.labelBox.x >= 0 && loop.labelBox.x + loop.labelBox.w <= pg.width, 'self-loop label stays inside the canvas');
  say(loop && Math.max(...loop.points.map(p => p[0])) - Math.min(...loop.points.map(p => p[0])) >= 20 && Math.max(...loop.points.map(p => p[1])) - Math.min(...loop.points.map(p => p[1])) >= 20, 'self-loop is a visible loop (20 px or more each way)');
  const ret = pg.edges.find(e => e.back);
  const inner = { x: Math.min(...pg.nodes.map(n => n.x)), x2: Math.max(...pg.nodes.map(n => n.x + n.w)), y: Math.min(...pg.nodes.map(n => n.y)), y2: Math.max(...pg.nodes.map(n => n.y + n.h)) };
  say(ret && ret.points.some(([x, y]) => x > inner.x2 || x < inner.x || y < inner.y || y > inner.y2), 'return connector runs round the outside');
  const mm = toMermaid(normalise({ kind: 'process', nodes: [{ id: 'start', type: 'start' }, { id: 'end', type: 'end' }, { id: '1st' }], edges: [{ from: 'start', to: '1st' }, { from: '1st', to: 'end' }] }));
  const ids = mm.split('\n').slice(1).map(l => l.replace(/"[^"]*"/g, '')).join(' ');
  say(/\bn_end\b/.test(ids) && /\bn_1st\b/.test(ids) && !/(^|[\s>])(end|1st)\b/.test(ids.replace(/n_\w+/g, '')), 'Mermaid ids "end" and "1st" are prefixed');
  const er = toMermaid(normalise({ kind: 'data', entities: [{ id: 'fines', fields: [{ name: 'amount', type: 'numeric(8,2)' }] }] }));
  say(/numeric amount "numeric\(8,2\)"/.test(er), 'ER type with a comma keeps its full form in the comment');
  say(/#lt;b#gt;/.test(toMermaid(normalise({ kind: 'system', nodes: [{ id: 'a', label: '<b>x' }, { id: 'b' }], edges: [{ from: 'a', to: 'b' }] }))), 'Mermaid labels encode angle brackets');
  const big = normalise(GOOD.library);
  say(pieces(big).length === 1 + new Set(big.entities.map(t => t.group)).size, 'a grouped data model over 8 tables splits into a map plus one diagram per group');
  say(repoCheck({ repo: { commit: 'HEAD' } }, '.').blocking.some(b => b.code === 'bad-commit'), 'repo.commit "HEAD" is refused');
  say(allSources({ kind: 'hierarchy', root: { label: 'r', sources: [{ path: 'a' }], children: [{ label: 'c', sources: [{ path: 'b' }] }] }, groups: [{ id: 'g', sources: [{ path: 'c' }] }] }).length === 3, 'sources on hierarchy items and groups are checked');
  let threw = false;
  try { layout(normalise({ kind: 'timeline', events: [{ at: '09:00', label: 'a' }, { at: '2026-01-05', label: 'b' }] })); } catch { threw = true; }
  say(threw, 'mixed time forms stop the layout instead of looping');
  // the geometry rules themselves, on a hand-made broken drawing
  const box = (id, x) => ({ id, label: id, x, y: 40, w: 100, h: 40 });
  const bad = { width: 400, height: 120, nodes: [box('a', 10), box('b', 150), box('c', 290)], groups: [], labels: [],
    edges: [{ id: 'e1', from: 'a', to: 'c', points: [[110, 60], [290, 60]], label: 'skips', labelBox: { x: 380, y: 50, w: 60, h: 20 } },
      { id: 'e2', from: 'a', to: 'b', points: [[60, 80], [60, 110], [200, 110], [200, 80]], label: 'x', labelBox: { x: 180, y: 100, w: 30, h: 20 } },
      { id: 'e3', from: 'b', to: 'c', points: [[250, 20], [250, 30]] }] };
  const gb = geometry({ kind: 'system' }, bad, 720);
  say(gb.blocking.some(b => b.code === 'edge-through-node'), 'checker catches a connector drawn through a box');
  say(gb.blocking.some(b => b.code === 'outside-canvas' && /label/.test(b.msg)), 'checker catches a label outside the canvas');
  bad.edges[0].labelBox = { x: 190, y: 100, w: 30, h: 20 };
  say(geometry({ kind: 'system' }, bad, 720).notes.some(n => n.code === 'label-on-line'), 'checker notes a label sitting on another connector');
  say(cleanRemote('https://bot:s3cret@github.com/o/r.git?token=x') === 'https://github.com/o/r.git' && cleanRemote('ssh://me@host/r.git') === 'ssh://host/r.git', 'remote URLs lose user, token and query string');
  const repo = { remote: 'https://github.com/o/r', commit: 'abc1234' };
  say(/README\.md\?plain=1#L3-L5$/.test(sourceUrl(repo, { path: 'README.md', lines: '3-5' })) && /\?display=source#L2$/.test(sourceUrl({ ...repo, remote: 'https://codeberg.org/o/r' }, { path: 'a.md', lines: '2' })), 'Markdown sources link to the plain view');
  say(/<html lang="de">/.test(pageShell({ title: 't', body: '', lang: 'de' })) && draftToHtml('lang: fr\n# T\n\nA.').lang === 'fr', 'page language comes from --lang, the spec or a lang: line');
  say(pageIdFor('Same title', 'a') !== pageIdFor('Same title', 'b'), 'two pages with one title keep separate checklist ticks');
  const st = figureHtml(normalise(GOOD.states)).html;
  say(/<g class="node[^"]*" id="fig1-n-i" data-id="i" role="img" aria-label="Start"/.test(st), 'start dot is not a Tab stop and is announced as Start');
  say(/fines \(stand-in|amount \(numeric\(8,2\); in the branch currency\)/.test(pieces(normalise(GOOD.library)).map(p => figureHtml(p.spec, { id: p.id }).html).join('')), 'field notes reach the text version');
  const compact = parseBlock('kind: process\na: Start #start\nb: Finish #end\na -> b: go', undefined);
  say(compact.nodes.length === 2 && compact.edges[0].label === 'go', 'compact rows parse');
  say(!checkContrast().length, 'colour tokens pass WCAG AA in both themes');
  say(htmlCheck('<link rel="stylesheet" href="https://x.test/a.css">').blocking.length > 0, 'external resource detected');
  console.log(fails ? `${fails} self-test check(s) failed. Pages in ${dir}` : `All self-test checks passed. Pages in ${dir}`);
  process.exit(fails ? 1 : 0);
}

if (args['self-test']) await selfTest();
else if (args['repo-info']) {
  const dir = args['repo-info'] === true ? '.' : args['repo-info'];
  const r = repoInfo(dir);
  if (!r) { console.error(`${dir} is not a git repository with a commit. Diagram sources cannot be pinned; say so in the reply.`); process.exit(1); }
  console.log(JSON.stringify(r.info, null, 2));
  if (r.info.dirty) console.error(`Uncommitted changes:\n${r.status}\nCite only what is in the commit, and tell the user the tree was dirty.`);
} else await run();
