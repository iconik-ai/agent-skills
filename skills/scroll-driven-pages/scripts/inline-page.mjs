#!/usr/bin/env node
// Fold the page's local ES modules into one inline <script type="module">,
// so the page also runs when opened straight from disk (browsers refuse to
// load module files over file://). Inline module scripts are allowed there.
//   node inline-page.mjs index.html [--out single.html]
// Works for modules that only use `import { a, b } from './x.js'` and
// `export function/const/let`, like the lib files of this skill.
import fs from 'node:fs';
import path from 'node:path';

const [file, ...rest] = process.argv.slice(2);
if (!file) { console.error('usage: node inline-page.mjs index.html [--out single.html]'); process.exit(2); }
const out = rest[0] === '--out' && rest[1] ? rest[1] : file.replace(/\.html?$/, '') + '.single.html';
const html = fs.readFileSync(file, 'utf8');
const IMPORT = /^\s*import\s*\{[^}]*\}\s*from\s*['"](\.{1,2}\/[^'"]+)['"];?\s*$/gm;
const done = new Set(), parts = [];

function add(abs) {
  if (done.has(abs)) return;
  done.add(abs);
  const src = fs.readFileSync(abs, 'utf8');
  for (const m of src.matchAll(IMPORT)) add(path.resolve(path.dirname(abs), m[1]));
  if (/^\s*import\s/m.test(src.replace(IMPORT, ''))) throw new Error('unsupported import form in ' + abs);
  parts.push(`// ---- ${path.basename(abs)} ----\n` + src.replace(IMPORT, '').replace(/^export\s+(?=(async\s+)?(function|const|let|class)\b)/gm, ''));
}

let count = 0;
const result = html.replace(/<script type="module">([\s\S]*?)<\/script>/g, (all, code) => {
  for (const m of code.matchAll(IMPORT)) add(path.resolve(path.dirname(file), m[1]));
  count++;
  // The page's own code goes in a block so its names cannot clash with the library's.
  return `<script type="module">\n${parts.splice(0).join('\n')}\n{\n${code.replace(IMPORT, '')}\n}\n</script>`;
});
if (!count) { console.error('no inline <script type="module"> found'); process.exit(1); }
fs.writeFileSync(out, result);
console.log(`wrote ${out} with ${done.size} module(s) folded in`);
