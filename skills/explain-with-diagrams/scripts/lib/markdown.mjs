// The small Markdown dialect for answer pages. See references/answer-page.md.
import { esc } from './text.mjs';
import { parseBlock } from './load.mjs';
import { figureHtml } from './html.mjs';
import { validate } from './spec.mjs';
import { flattenTree } from './tree.mjs';

const FENCE = /^```\s*diagram\b(.*)$/;

function attrs(s) {
  const o = {};
  for (const m of String(s).matchAll(/(\w+)=("([^"]*)"|\S+)/g)) o[m[1]] = m[3] ?? m[2];
  return o;
}

export function inline(s) {
  let t = esc(s);
  const codes = [];
  t = t.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>');
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, txt, url) => (/^(https?:|mailto:|#|\.{0,2}\/|[\w-]+\.html)/.test(url) ? `<a href="${url}">${txt}</a>` : txt));
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i]}</code>`);
}

// Every diagram block in a draft, as specs.
export function diagramsOf(md) {
  const out = [];
  const lines = md.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(FENCE);
    if (!m) continue;
    const a = attrs(m[1]);
    const body = [];
    for (i++; i < lines.length && !/^```\s*$/.test(lines[i]); i++) body.push(lines[i]);
    const spec = parseBlock(body.join('\n'), a.kind);
    if (a.kind && !spec.kind) spec.kind = a.kind;
    if (a.width) spec.width = +a.width;
    out.push(Object.assign(spec, { _caption: a.caption, _illustrative: a.illustrative }));
  }
  return out;
}

function nodeLabel(spec, id) {
  if (!spec) return null;
  const pools = [spec.nodes, spec.participants, spec.entities, spec.events, spec.root ? flattenTree(spec.root) : null].filter(Boolean);
  for (const p of pools) { const n = p.find(x => x.id === id); if (n) return n.label || n.id; }
  return null;
}

export function draftToHtml(md, { width } = {}) {
  const lines = md.replace(/\r/g, '').split('\n');
  const html = [], warn = [], errors = [];
  // an optional first line "lang: xx" sets the page language
  let lang = '';
  const lm = lines.findIndex(l => l.trim());
  if (lm >= 0 && /^lang:\s*[A-Za-z-]+\s*$/.test(lines[lm])) { lang = lines[lm].split(':')[1].trim(); lines.splice(lm, 1); }
  const pageTitle = (lines.find(l => /^#\s/.test(l)) || '').replace(/^#\s+/, '').trim();
  let title = '', i = 0, fig = 0, lastSpec = null, lastFig = '', sections = 0, sawLead = false, sawReasons = false, checkN = 0;
  const para = [];
  const flush = () => {
    if (!para.length) return;
    const text = para.join(' ');
    if (title && !sawLead && !sections) { html.push(`<p class="lead">${inline(text)}</p>`); sawLead = true; }
    else html.push(`<p>${inline(text)}</p>`);
    para.length = 0;
  };
  while (i < lines.length) {
    const line = lines[i];
    let m;
    if ((m = line.match(FENCE))) {
      flush();
      const a = attrs(m[1]); const body = [];
      for (i++; i < lines.length && !/^```\s*$/.test(lines[i]); i++) body.push(lines[i]);
      i++;
      const spec = parseBlock(body.join('\n'), a.kind);
      if (a.illustrative) spec.illustrative = a.illustrative;
      fig++; lastFig = `fig${fig}`; lastSpec = spec;
      const v = validate(spec);
      for (const e of v.errors) errors.push(`diagram ${fig}: ${e.msg}`);
      if (v.errors.length) { html.push(`<p class="callout warn">Diagram ${fig} was not drawn: its block has errors.</p>`); continue; }
      html.push(figureHtml(spec, { id: lastFig, width: +(a.width || spec.width || width || 0) || undefined, caption: a.caption, pageTitle }).html);
      continue;
    }
    if ((m = line.match(/^```(\w*)\s*$/))) {
      flush();
      const body = [];
      for (i++; i < lines.length && !/^```\s*$/.test(lines[i]); i++) body.push(lines[i]);
      i++;
      html.push(`<pre><code${m[1] ? ` class="lang-${m[1]}"` : ''}>${esc(body.join('\n'))}</code></pre>`);
      continue;
    }
    if ((m = line.match(/^(#{1,3})\s+(.*)$/))) {
      flush();
      const lvl = m[1].length;
      if (lvl === 1) { title = m[2].trim(); html.push(`<h1>${inline(title)}</h1>`); }
      else { if (lvl === 2) sections++; const id = m[2].toLowerCase().replace(/[^\w]+/g, '-').replace(/^-|-$/g, ''); html.push(`<h${lvl} id="${id}">${inline(m[2])}</h${lvl}>`); }
      i++; continue;
    }
    if (/^>\s?/.test(line)) {
      flush();
      const body = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) body.push(lines[i++].replace(/^>\s?/, ''));
      const text = body.join(' ');
      const k = text.match(/^(Warning|Open question|Note|Check)\s*:\s*/i);
      const cls = k && /warning/i.test(k[1]) ? 'callout warn' : 'callout';
      html.push(`<div class="${cls}" role="note">${k ? `<span class="flag">${esc(k[1])}</span>` : ''}${inline(k ? text.slice(k[0].length).replace(/^./, c => c.toUpperCase()) : text)}</div>`);
      continue;
    }
    if (/^\|/.test(line)) {
      flush();
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.replace(/^\||\|\s*$/g, '').split('|').map(c => c.trim());
      const head = cells(rows[0]), bodyRows = rows.slice(2).map(cells);
      const wide = head.length > 3;
      if (wide) warn.push(`A table has ${head.length} columns; phones show it as stacked cards. Consider splitting it into tables of two or three columns.`);
      html.push(`<table${wide ? ' class="wide"' : ''}><thead><tr>${head.map(h => `<th scope="col">${inline(h)}</th>`).join('')}</tr></thead><tbody>${bodyRows.map(r => `<tr>${r.map((c, k) => `<td data-label="${esc(head[k] || '')}">${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      flush();
      const items = [];
      const ordered = /^\s*\d+\./.test(line);
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        let it = lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, '');
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) it += ' ' + lines[i++].trim();
        items.push(it);
      }
      if (items.every(t => /^\[[ xX]\]\s/.test(t))) {
        html.push(`<ul class="checks">${items.map(t => { const id = `c${++checkN}`; return `<li><input type="checkbox" id="${id}"${/^\[[xX]\]/.test(t) ? ' checked' : ''}><label for="${id}">${inline(t.slice(4))}</label></li>`; }).join('')}</ul>`);
      } else if (items.every(t => t.includes(' :: '))) {
        html.push(`<dl class="facts">${items.map(t => { const [k, ...v] = t.split(' :: '); return `<dt>${inline(k.replace(/^\*\*|\*\*$/g, ''))}</dt><dd>${inline(v.join(' :: '))}</dd>`; }).join('')}</dl>`);
      } else if (ordered && items.some(t => /^@[\w.-]+/.test(t))) {
        html.push(`<ol class="steps">${items.map(t => {
          const mm = t.match(/^@([\w.-]+(?:\+[\w.-]+)*)\s*(.*)$/);
          if (!mm) return `<li>${inline(t)}</li>`;
          const ids = mm[1].split('+');
          const label = ids.map(id => nodeLabel(lastSpec, id)).filter(Boolean).join(' and ');
          if (!label) warn.push(`Step "${t.slice(0, 40)}" names node "${mm[1]}", which is not in the diagram before it.`);
          return `<li tabindex="0" data-node="${esc(ids.join(' '))}" data-figure="${lastFig}"><h3>${esc(label || mm[1])}</h3>${inline(mm[2])}</li>`;
        }).join('')}</ol>`);
      } else {
        const tag = ordered ? 'ol' : 'ul';
        const cls = sawLead && !sawReasons && !sections && !ordered ? ' class="reasons"' : '';
        if (cls) sawReasons = true;
        html.push(`<${tag}${cls}>${items.map(t => `<li>${inline(t)}</li>`).join('')}</${tag}>`);
      }
      continue;
    }
    if (!line.trim()) { flush(); i++; continue; }
    para.push(line.trim()); i++;
  }
  flush();
  if (!title) warn.push('The draft has no "# " title. The title should be the question.');
  if (!sawLead) warn.push('No answer paragraph directly under the title.');
  if (sections > 6) warn.push(`The page has ${sections} sections; the skill caps answer pages at 6. Cut the ones that do not support the answer.`);
  return { title, body: html.join('\n'), warn, errors, lang };
}
