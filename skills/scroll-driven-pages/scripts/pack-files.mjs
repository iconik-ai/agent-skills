#!/usr/bin/env node
// Print every text file of a finished page as Markdown, one fenced block per
// file under a file heading, plus a table of the binary assets, for the
// portable prompt. Then check the result.
//   node pack-files.mjs <page-folder> [--out files.md] [--skip dir1,dir2]
// Checks: every fence closed; leftover stand-in words; hotlinked URLs;
// font families named across files (they should agree).
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const root = path.resolve(args[0] || '.');
const outFile = args.includes('--out') ? args[args.indexOf('--out') + 1] : null;
const skip = new Set(['node_modules', '.git', 'scroll-check', ...(args.includes('--skip') ? args[args.indexOf('--skip') + 1].split(',') : [])]);
const TEXT = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg', '.md', '.txt', '.ts', '.tsx', '.jsx', '.vue', '.svelte']);
const LANG = { '.mjs': 'js', '.jsx': 'jsx', '.tsx': 'tsx', '.svg': 'xml', '.md': 'markdown', '.txt': 'text' };

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (skip.has(e.name) || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p); else files.push(p);
  }
})(root);

// A folded copy (x.single.html from inline-page.mjs) would carry the page twice.
const isFoldedCopy = f => /\.single\.html$/.test(f) && files.includes(f.replace(/\.single\.html$/, '.html'));
const text = [], assets = [];
for (const f of files.filter(f => !isFoldedCopy(f))) (TEXT.has(path.extname(f).toLowerCase()) && fs.statSync(f).size < 200000 ? text : assets).push(f);
const rel = f => path.relative(root, f).split(path.sep).join('/');
let md = '';
for (const f of text) {
  const body = fs.readFileSync(f, 'utf8');
  const longest = Math.max(2, ...[...body.matchAll(/`+/g)].map(m => m[0].length));
  const fence = '`'.repeat(longest + 1);
  const ext = path.extname(f).toLowerCase();
  md += `### File: ${rel(f)}\n\n${fence}${LANG[ext] || ext.slice(1)}\n${body.replace(/\n$/, '')}\n${fence}\n\n`;
}
// Group numbered frames so the asset table stays short.
const groups = new Map();
for (const f of assets) {
  const key = rel(f).replace(/\d{3,}(?=\.\w+$)/, '{n}');
  const g = groups.get(key) || { count: 0, bytes: 0 };
  g.count++; g.bytes += fs.statSync(f).size; groups.set(key, g);
}
let table = '| Path | Files | Total size |\n|---|---|---|\n';
for (const [k, g] of groups) table += `| ${k} | ${g.count} | ${(g.bytes / 1024).toFixed(0)} KB |\n`;

const all = text.map(f => fs.readFileSync(f, 'utf8')).join('\n');
const warnings = [];
const fenceLines = md.split('\n').filter(l => /^`{3,}/.test(l)).length;
if (fenceLines % 2) warnings.push('odd number of fence lines: a block is not closed');
for (const w of ['lorem', 'TODO', 'stand-in', 'placeholder', 'example.com']) {
  const n = (all.match(new RegExp(w, 'gi')) || []).length;
  if (n) warnings.push(`"${w}" appears ${n} time(s): replace or mark clearly for the user`);
}
const hot = [...new Set([...all.matchAll(/(?:src|href)=["'](https?:\/\/[^"']+)/g)].map(m => m[1]))];
if (hot.length) warnings.push('remote files referenced (self-host them): ' + hot.join(', '));
const fams = new Set();
for (const m of all.matchAll(/font-family\s*:\s*([^;}"]+)/g)) fams.add(m[1].trim().split(',')[0].replace(/['"]/g, ''));
for (const m of all.matchAll(/--font[\w-]*\s*:\s*([^;]+)/g)) fams.add(m[1].trim().split(',')[0].replace(/['"]/g, ''));

const result = `## Files\n\n${md}## Assets the user must supply\n\n${table}`;
if (outFile) fs.writeFileSync(outFile, result); else process.stdout.write(result);
console.error(`\n${text.length} text file(s), ${assets.length} asset file(s) in ${groups.size} group(s).`);
console.error(`Font families named: ${[...fams].join(', ') || 'none'} (check they agree)`);
console.error(warnings.length ? 'Warnings:\n  - ' + warnings.join('\n  - ') : 'No warnings.');
