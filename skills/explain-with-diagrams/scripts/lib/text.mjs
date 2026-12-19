// Approximate text measuring for the system sans-serif stack, with no browser.
// Widths are in em (multiply by font size). The factors were calibrated against
// Chrome on macOS; see references/layout.md for the rule and its error margin.

export const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
export const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

const NARROW = new Set("iljI.,:;'|!`()[]{}/\\ ");
const SLIM = new Set('frt-"*');
const WIDE = new Set('mwMW@%');
const UPPER_WIDE = new Set('ABCDGHKNOQRUVXY&');

function charEm(ch, bold) {
  let em;
  if (NARROW.has(ch)) em = 0.27;
  else if (SLIM.has(ch)) em = 0.36;
  else if (WIDE.has(ch)) em = 0.86;
  else if (/[0-9]/.test(ch)) em = 0.6;
  else if (UPPER_WIDE.has(ch)) em = 0.7;
  else if (/[A-Z]/.test(ch)) em = 0.62;
  else if (/[a-z]/.test(ch)) em = 0.54;
  else if (ch.charCodeAt(0) > 0x2e80) em = 1.0; // CJK and similar full-width scripts
  else em = 0.6;
  return bold ? em * 1.06 : em;
}

// Width in px of one line of text.
export function measure(text, size, { bold = false, mono = false, caps = false, tracking = 0 } = {}) {
  const s = caps ? String(text).toUpperCase() : String(text);
  if (mono) return s.length * 0.61 * size;
  let em = 0;
  for (const ch of s) em += charEm(ch, bold);
  return em * size + tracking * size * s.length;
}

// Greedy word wrap. Words longer than the limit are split after / . _ - and
// the pieces rejoin without a space.
export function wrap(text, maxWidth, size, opts = {}) {
  const toks = [];
  for (const w of String(text ?? '').split(/\s+/).filter(Boolean)) {
    const parts = measure(w, size, opts) <= maxWidth ? [w] : w.split(/(?<=[/._-])/);
    parts.forEach((p, i) => toks.push({ t: p, glue: i > 0 }));
  }
  const lines = [];
  let cur = '';
  for (const { t, glue } of toks) {
    const next = cur ? cur + (glue ? '' : ' ') + t : t;
    if (!cur || measure(next, size, opts) <= maxWidth) cur = next;
    else { lines.push(cur); cur = t; }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

export function widest(lines, size, opts) {
  return Math.max(0, ...lines.map(l => measure(l, size, opts)));
}

export function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
