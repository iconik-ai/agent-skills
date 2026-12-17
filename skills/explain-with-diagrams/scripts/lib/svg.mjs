// Geometry -> SVG. Colours are CSS custom properties, so one SVG follows the
// page theme; the standalone export carries its own token block.
import { esc, SANS, MONO } from './text.mjs';
import { FONT, LINE } from './shapes.mjs';
import { themeCss, cssVars } from './tokens.mjs';

export const SVG_CSS = `
.dg{font-family:${SANS};background:var(--panel)}
.dg text{fill:var(--ink)}
.dg .tag{font-size:${FONT.tag}px;font-weight:650;letter-spacing:.06em;text-transform:uppercase}
.dg .lbl{font-size:${FONT.label}px;font-weight:600}
.dg .mono{font-family:${MONO}}
.dg .edge{fill:none;stroke:var(--edge);stroke-width:1.8;stroke-linejoin:round}
.dg .edge.main{stroke-width:2.4}
.dg .edge.async,.dg .edge.reply{stroke-dasharray:7 5}
.dg .edge.optional{stroke-dasharray:1.5 5;stroke-linecap:round;stroke-width:2}
.dg .edge.data{stroke-width:2.4}
.dg .head{fill:var(--edge)}
.dg .head-open{fill:none;stroke:var(--edge);stroke-width:1.8}
.dg .sub{font-size:${FONT.edge}px}
.dg.linking .edge:not(.near),.dg.linking .elabel:not(.near){opacity:.22}
.dg .edge.near{stroke:var(--lit);stroke-width:2.6}
.dg .node.has-link{cursor:pointer}
.dg .elabel rect{fill:var(--labelBg);stroke:var(--grid)}
.dg .elabel text{font-size:${FONT.edge}px}
.dg .grp rect{fill:var(--groupFill);stroke:var(--groupStroke);stroke-dasharray:6 4;stroke-width:1.2}
.dg .grp-title rect{fill:var(--groupFill)}
.dg .grp-title text{fill:var(--groupInk);font-size:${FONT.small}px;font-weight:650}
.dg .grid{stroke:var(--grid);stroke-width:1}
.dg .muted{fill:var(--muted)}
.dg .bg{fill:var(--panel)}
.dg .node{outline:none}
.dg .node .ring{fill:none;stroke:transparent;stroke-width:3}
.dg .node:focus-visible .ring,.dg .node.is-focus .ring{stroke:var(--focus)}
.dg .node.is-lit .ring{stroke:var(--lit)}
.dg.dim .node:not(.is-lit){opacity:.45}
`;

const ROLE_CSS = ['service', 'store', 'queue', 'external', 'actor', 'step', 'decision', 'wait', 'terminal', 'final', 'table', 'span', 'point']
  .map(r => `.dg .r-${r} .shape{fill:var(--${r}-fill);stroke:var(--${r}-stroke);stroke-width:1.6}.dg .r-${r} .tag{fill:var(--${r}-tag)}.dg .r-${r} .lbl,.dg .r-${r} .sub{fill:var(--${r}-text)}`).join('');

export function svgCss() { return SVG_CSS + ROLE_CSS + '.dg .r-external .shape,.dg .r-wait .shape{stroke-dasharray:6 4}.dg .r-terminal .dotfill{fill:var(--terminal-fill)}'; }

function roundedPath(raw, r = 7) {
  // drop repeated points and points on a straight run; both would break the corner maths
  let pts = raw.filter((p, i) => i === 0 || Math.hypot(p[0] - raw[i - 1][0], p[1] - raw[i - 1][1]) > 0.05);
  pts = pts.filter((p, i) => i === 0 || i === pts.length - 1 || !((pts[i - 1][0] === p[0] && p[0] === pts[i + 1][0]) || (pts[i - 1][1] === p[1] && p[1] === pts[i + 1][1])));
  if (pts.length < 3) return 'M' + pts.map(p => p.map(v => +v.toFixed(1)).join(' ')).join(' L');
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const p1 = [b[0] - ((b[0] - a[0]) / l1) * rr, b[1] - ((b[1] - a[1]) / l1) * rr];
    const p2 = [b[0] + ((c[0] - b[0]) / l2) * rr, b[1] + ((c[1] - b[1]) / l2) * rr];
    d += ` L${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Q${b[0]} ${b[1]} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  const z = pts[pts.length - 1];
  return d + ` L${z[0].toFixed(1)} ${z[1].toFixed(1)}`;
}

function shapeSvg(n) {
  const { x, y, w, h } = n;
  switch (n.shape) {
    case 'pill': return `<rect class="shape" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/>`;
    case 'round': return `<rect class="shape" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>`;
    case 'hex': { const k = 15; return `<path class="shape" d="M${x + k} ${y}H${x + w - k}L${x + w} ${y + h / 2}L${x + w - k} ${y + h}H${x + k}L${x} ${y + h / 2}Z"/>`; }
    case 'slant': { const k = 12; return `<path class="shape" d="M${x + k} ${y}H${x + w}L${x + w - k} ${y + h}H${x}Z"/>`; }
    case 'cyl': { const ry = 7; return `<path class="shape" d="M${x} ${y + ry}A${w / 2} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${w / 2} ${ry} 0 0 1 ${x} ${y + h - ry}Z"/><path class="shape" style="fill:none" d="M${x} ${y + ry}A${w / 2} ${ry} 0 0 0 ${x + w} ${y + ry}"/>`; }
    case 'queue': return `<rect class="shape" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><path class="shape" style="fill:none" d="M${x + 9} ${y + 1}V${y + h - 1}M${x + w - 9} ${y + 1}V${y + h - 1}"/>`;
    case 'dot': return `<circle class="shape dotfill" cx="${x + w / 2}" cy="${y + h / 2}" r="${w / 2}"/>`;
    case 'double': return `<rect class="shape" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/><rect class="shape" style="fill:none" x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="10"/>`;
    default: return `<rect class="shape" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`;
  }
}

function nodeText(n) {
  const sub = n.detail?.length ? n.detail.length * LINE.edge + 6 : 0;
  const block = (n.tag ? LINE.tag + 2 : 0) + n.lines.length * LINE.label + sub;
  let y = n.y + n.h / 2 - block / 2 + (n.shape === 'cyl' ? 5 : 0);
  let s = '';
  const cx = n.x + n.w / 2;
  if (n.tag) { s += `<text class="tag" x="${cx}" y="${(y + 11).toFixed(1)}" text-anchor="middle">${esc(n.tag)}</text>`; y += LINE.tag + 2; }
  for (const l of n.lines) { s += `<text class="lbl" x="${cx}" y="${(y + 14.5).toFixed(1)}" text-anchor="middle">${esc(l)}</text>`; y += LINE.label; }
  y += 6;
  for (const l of n.detail || []) { s += `<text class="sub" x="${cx}" y="${(y + 12.5).toFixed(1)}" text-anchor="middle">${esc(l)}</text>`; y += LINE.edge; }
  return s;
}

export function nodeAttrs(n, aria, idPrefix = 'd') {
  const src = n.sources?.length ? ` data-src="${esc(JSON.stringify(n.sources))}"` : '';
  const note = n.note ? ` data-note="${esc(n.note)}"` : '';
  const link = n.link ? ` data-link="${esc(n.link)}"` : '';
  // the start dot carries nothing to read, so it is not a Tab stop
  const focus = n.shape === 'dot' ? '' : ' tabindex="0"';
  return `id="${esc(idPrefix)}-n-${esc(n.id)}" data-id="${esc(n.id)}"${focus} role="img" aria-label="${esc(aria)}"${note}${src}${link}`;
}

export function edgeLabelSvg(b, e = {}) {
  let s = `<g class="elabel"${e.from ? ` data-from="${esc(e.from)}" data-to="${esc(e.to)}"` : ''} aria-hidden="true"><rect x="${b.x.toFixed(1)}" y="${b.y.toFixed(1)}" width="${b.w}" height="${b.h}" rx="6"/>`;
  b.lines.forEach((l, i) => { s += `<text x="${(b.x + b.w / 2).toFixed(1)}" y="${(b.y + 4 + 12 + i * LINE.edge).toFixed(1)}" text-anchor="middle">${esc(l)}</text>`; });
  return s + '</g>';
}

const DEFS = `<defs>
<marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path class="head" d="M0 0L10 5L0 10z"/></marker>
<marker id="ao" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path class="head-open" d="M1 1L9 5L1 9"/></marker>
<marker id="crow" viewBox="0 0 16 16" refX="15" refY="8" markerWidth="16" markerHeight="16" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path class="head-open" d="M15 1L3 8L15 15M3 1V15"/></marker>
<marker id="one" viewBox="0 0 16 16" refX="15" refY="8" markerWidth="16" markerHeight="16" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path class="head-open" d="M9 1V15M4 1V15"/></marker>
</defs>`;

// describe(node) -> aria label text
export function toSvg(geo, { title = '', desc = '', describe = n => n.label, standalone = false, theme = 'auto', idPrefix = 'd' } = {}) {
  const parts = [], titles = [];
  for (const g of geo.groups) {
    const t = g.title || { x: g.x + 8, y: g.y + 6, w: 0, h: 20 };
    parts.push(`<g class="grp" aria-hidden="true"><rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="14"/></g>`);
    titles.push(`<g class="grp-title" aria-hidden="true"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="5"/><text x="${t.x + 6}" y="${t.y + 14.5}">${esc(t.text || g.label || g.id)}</text></g>`);
  }
  for (const r of geo.extras) parts.push(r);
  for (const e of geo.edges) {
    const cls = ['edge', e.style || 'sync', e.main ? 'main' : ''].join(' ').trim();
    const mk = k => ({ filled: 'ah', open: 'ao', crow: 'crow', one: 'one' })[k];
    const hk = e.head || ((e.style === 'async' || e.style === 'reply') ? 'open' : 'filled');
    const head = mk(hk) ? ` marker-end="url(#${mk(hk)})"` : '';
    const tail = mk(e.tail) ? ` marker-start="url(#${mk(e.tail)})"` : '';
    parts.push(`<path class="${cls}" d="${roundedPath(e.points)}"${head}${tail} data-from="${esc(e.from)}" data-to="${esc(e.to)}" aria-hidden="true"/>`);
  }
  for (const n of geo.nodes) {
    const body = n.draw || shapeSvg(n) + nodeText(n);
    parts.push(`<g class="node r-${n.role}${n.link ? ' has-link' : ''}" ${nodeAttrs(n, describe(n), idPrefix)}>${body}<rect class="ring" x="${n.x - 4}" y="${n.y - 4}" width="${n.w + 8}" height="${n.h + 8}" rx="12"/></g>`);
  }
  parts.push(...titles);
  for (const e of geo.edges) if (e.labelBox) parts.push(edgeLabelSvg(e.labelBox, e));
  for (const l of geo.labels) if (l.svg) parts.push(l.svg);
  const style = standalone ? `<style>${theme === 'auto' ? themeCss('svg') : `svg{${cssVars(theme)}}`}${svgCss()}</style>` : '';
  const head = `<svg xmlns="http://www.w3.org/2000/svg" class="dg" viewBox="0 0 ${geo.width} ${geo.height}" width="${geo.width}" height="${geo.height}" role="group" aria-labelledby="${idPrefix}-t"${desc ? ` aria-describedby="${idPrefix}-d"` : ''}>`;
  const meta = `<title id="${idPrefix}-t">${esc(title)}</title>${desc ? `<desc id="${idPrefix}-d">${esc(desc)}</desc>` : ''}`;
  const bg = `<rect class="bg" width="${geo.width}" height="${geo.height}"/>`;
  return head + meta + style + DEFS.replace(/id="(ah|ao|crow|one)"/g, `id="${idPrefix}-$1"`) + bg + parts.join('').replace(/url\(#(ah|ao|crow|one)\)/g, `url(#${idPrefix}-$1)`) + '</svg>';
}
