// Figure markup (diagram, tools, detail strip, legend, text version) and the
// self-contained page shell with the template CSS and viewer inlined.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { layout, sourceUrl, pieces } from './layout.mjs';
import { toSvg, svgCss } from './svg.mjs';
import { describe, ariaFor } from './spec.mjs';
import { themeCss } from './tokens.mjs';
import { esc } from './text.mjs';
import { TAGS, roleOf } from './shapes.mjs';

const TPL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'templates');
export const MIN_SCALE = 11 / 12; // smallest diagram text is 12px; never fit it below 11px
export const PHONE = 360;         // width of the phone variant: a 390px screen minus the page padding

export const KIND_NAME = { system: 'System map', process: 'Process', sequence: 'Message sequence', states: 'States', data: 'Data model', hierarchy: 'Hierarchy', timeline: 'Timeline' };

function withUrls(spec, geo) {
  for (const n of geo.nodes) if (n.sources) n.sources = n.sources.map(s => ({ ...s, url: sourceUrl(spec.repo, s) || undefined }));
}

function legend(spec, geo) {
  const items = [], seen = new Set();
  for (const n of geo.nodes) {
    const t = n.type || '';
    if (seen.has(n.role + t) || ['hierarchy', 'timeline', 'data'].includes(spec.kind)) continue;
    seen.add(n.role + t);
    const word = TAGS[t] || (spec.kind === 'states' ? (t === 'initial' ? 'start point' : 'state') : spec.kind === 'process' ? 'step' : spec.kind === 'sequence' ? '' : spec._map ? 'area, select to open' : 'component');
    if (!word) continue;
    const { shape } = roleOf(spec.kind === 'sequence' ? 'system' : spec.kind, t);
    const sw = shape === 'dot' ? '<circle class="shape dotfill" cx="12" cy="9" r="6"/>' : shape === 'cyl' ? '<path class="shape" d="M3 5a9 3 0 0 1 18 0V13a9 3 0 0 1-18 0Z"/>' : shape === 'hex' ? '<path class="shape" d="M6 2H18L22 9L18 16H6L2 9Z"/>' : `<rect class="shape" x="2" y="3" width="20" height="12" rx="${shape === 'pill' ? 6 : shape === 'round' ? 5 : 3}"/>`;
    items.push(`<span><svg class="dg" width="24" height="18" viewBox="0 0 24 18" aria-hidden="true" style="background:none"><g class="r-${n.role}">${sw}</g></svg>${esc(word)}</span>`);
  }
  const styles = new Set(geo.edges.map(e => (spec.kind === 'sequence' && e.head === 'open' && e.style !== 'reply' ? 'async-seq' : e.style || 'sync')));
  const lineWord = { sync: spec.kind === 'sequence' ? 'call, waits for reply' : spec.kind === 'states' ? 'transition' : spec.kind === 'process' ? 'next step' : spec._map ? 'keys point this way' : 'request or call', call: 'call, waits for reply', async: 'async, does not wait', 'async-seq': 'sent without waiting', optional: 'optional path', reply: 'reply', data: 'data flow' };
  if (!['hierarchy', 'timeline', 'data'].includes(spec.kind)) for (const s of styles) {
    const cls = s === 'async-seq' ? 'sync' : s;
    const mk = s === 'async' || s === 'reply' || s === 'async-seq' ? '<path class="head-open" d="M24 3L31 7L24 11"/>' : '<path class="head" d="M24 3L31 7L24 11Z"/>';
    items.push(`<span><svg class="dg" width="34" height="14" viewBox="0 0 34 14" aria-hidden="true" style="background:none"><path class="edge ${cls}" d="M2 7H29"/>${mk}</svg>${esc(lineWord[s] || s)}</span>`);
  }
  if (spec.kind === 'data') items.push(`<span>PK primary key, FK foreign key, UK unique; the forked end of a line is the "many" side${geo.nodes.some(n => n.ghost) ? '; dashed tables live in another area' : ''}</span>`);
  return items.length ? `<div class="legend">${items.join('')}</div>` : '';
}

function stage(spec, geo, id, view, title) {
  withUrls(spec, geo);
  const svg = toSvg(geo, { title, desc: `${KIND_NAME[spec.kind]}. The text version below lists every part and connection.`, describe: ariaFor(spec), idPrefix: id });
  return `<div class="pane" data-view="${view}"><div class="stage">${svg}</div></div>`;
}

// One figure. A data model too big for one view becomes a map plus one figure per area.
export function figureHtml(spec, { id = 'fig1', width, caption, pageTitle } = {}) {
  const list = pieces(spec, id);
  if (list.length > 1) {
    const html = list.map(p => figureHtml(p.spec, { id: p.id, width, caption: p.caption, pageTitle }).html).join('\n');
    return { html, geo: null };
  }
  const geo = layout(spec, { width });
  // a phone gets its own drawing when the wide one would only show a slice
  let narrow = null;
  if (['system', 'process', 'states', 'data'].includes(spec.kind) && geo.width * MIN_SCALE > PHONE + 60) {
    const n = layout(spec, { width: PHONE, narrow: true });
    if (n.width < geo.width * 0.75) narrow = n;
  }
  const title = spec.title || spec.question || KIND_NAME[spec.kind];
  let cap = caption || title;
  if (pageTitle && cap === pageTitle) cap = KIND_NAME[spec.kind];
  const main = (geo.main || []).join(' ');
  const flag = spec.illustrative ? ` <span class="flag">${esc(typeof spec.illustrative === 'string' ? spec.illustrative : 'Illustrative values')}</span>` : '';
  const trace = main && main.split(' ').length > 2 ? '<button class="btn trace" type="button" data-trace>Trace main path</button>' : '';
  const extra = spec.incoming?.length ? `<p class="xref">Keys from other areas that point at these tables: ${spec.incoming.map(esc).join('; ')}.</p>` : '';
  const html = `<figure class="diagram${narrow ? ' has-narrow' : ''}" id="${id}" data-main="${esc(main)}" data-min-scale="${MIN_SCALE.toFixed(3)}">
<div class="bar"><span class="cap">${esc(cap)}${flag}</span><span class="tools">${trace}<button class="btn" type="button" data-zoom="out" aria-label="Zoom out">&minus;</button><button class="btn" type="button" data-zoom="fit" aria-label="Fit the whole diagram">Fit</button><button class="btn" type="button" data-zoom="in" aria-label="Zoom in">+</button></span></div>
${stage(spec, geo, id, 'wide', title)}${narrow ? stage(spec, narrow, id + 'p', 'narrow', title) : ''}
<p class="hint" hidden>Wider than the screen: drag sideways, or press Fit to see all of it.</p>
<div class="detail" aria-live="polite">${spec._map ? 'Select an area to open its diagram.' : `Hover over or tab to a box to see its note${spec.repo ? ' and the code it comes from' : ''}.`}</div>
${extra}${legend(spec, geo)}
<details class="words" id="${id}-words"><summary>Text version of this diagram</summary>${describe(spec, geo)}</details>
</figure>`;
  return { html, geo };
}

export function readTemplate(name) { return fs.readFileSync(path.join(TPL, name), 'utf8'); }

// A page id that differs for two pages with the same title: title slug plus a hash of the content.
export function pageIdFor(title, content) {
  const slug = String(title || 'page').toLowerCase().replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
  return `${slug}-${crypto.createHash('sha256').update(String(content)).digest('hex').slice(0, 10)}`;
}

export function pageShell({ title, eyebrow = '', body, pageId = '', lang = 'en' }) {
  const css = themeCss(':root') + svgCss() + readTemplate('page.css');
  const js = readTemplate('viewer.js');
  const safeLang = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(lang) ? lang : 'en';
  return `<!DOCTYPE html>
<html lang="${safeLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>${css}</style>
</head>
<body data-page="${esc(pageId)}">
<main>
<div class="top"><span class="eyebrow">${esc(eyebrow)}</span><button class="btn" type="button" data-theme-toggle>Theme: system</button></div>
${body}
</main>
<script>${js}</script>
</body>
</html>
`;
}
