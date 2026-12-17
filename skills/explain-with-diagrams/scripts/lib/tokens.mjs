// One set of colour tokens for both themes. Every diagram colour comes from here,
// the CSS custom properties are generated from here, and the checker tests the
// text-on-fill pairs listed in contrastPairs() against WCAG 2 thresholds.

const base = {
  light: {
    bg: '#f6f5f1', panel: '#ffffff', ink: '#1b2230', muted: '#525b6b', edge: '#5f6878',
    labelBg: '#ffffff', grid: '#e4e2da', focus: '#1f5fd6', lit: '#c2410c', groupFill: '#f1efe8',
    groupStroke: '#8a8577', groupInk: '#4e4a40', rowAlt: '#f5f6f8', code: '#f0efe9',
    'table-head': '#2a3244', 'table-headtext': '#ffffff',
  },
  dark: {
    bg: '#0f1319', panel: '#151a22', ink: '#e8ecf2', muted: '#a6afbe', edge: '#8e99ad',
    labelBg: '#151a22', grid: '#262d38', focus: '#7fb0ff', lit: '#ff9a5c', groupFill: '#181e27',
    groupStroke: '#7d8696', groupInk: '#c3cad6', rowAlt: '#1b212b', code: '#1b212b',
    'table-head': '#c9d1de', 'table-headtext': '#10141b',
  },
};

// Role colours: fill, stroke, tag text. Node label text is always `ink`
// except where a role sets its own `text`.
const roles = {
  light: {
    service:  ['#e9effe', '#3355cc', '#2b48ad'],
    store:    ['#e3f4ea', '#23784a', '#1b623c'],
    queue:    ['#f0ebfa', '#6a46b8', '#56389a'],
    external: ['#f2f0ea', '#6f6656', '#585143'],
    actor:    ['#fcede2', '#b0531c', '#8f4213'],
    step:     ['#ffffff', '#4b5568', '#4b5568'],
    decision: ['#fff4d1', '#9a6b00', '#755100'],
    wait:     ['#f1f3f6', '#6b7385', '#525a6a'],
    terminal: ['#1f2738', '#1f2738', '#c9d2e3', '#ffffff'],
    final:    ['#eceff5', '#1f2738', '#3e4757'],
    table:    ['#ffffff', '#4b5568', '#2b48ad'],
    span:     ['#dfe8fd', '#3355cc', '#2b48ad'],
    point:    ['#fdecdf', '#b0531c', '#8f4213'],
  },
  dark: {
    service:  ['#1a2643', '#7f9cff', '#aebfff'],
    store:    ['#132c1e', '#5cc489', '#93ddb3'],
    queue:    ['#251c3c', '#a98bf0', '#c9b6f8'],
    external: ['#23211c', '#a89d88', '#d0c6b2'],
    actor:    ['#351f15', '#f08c4f', '#f7b68d'],
    step:     ['#1a202a', '#8e99ad', '#b8c0ce'],
    decision: ['#30270e', '#e0b43c', '#f1cf70'],
    wait:     ['#1b2029', '#8e99ad', '#b8c0ce'],
    terminal: ['#e8ecf2', '#e8ecf2', '#3b4456', '#10141b'],
    final:    ['#202734', '#e8ecf2', '#c3cad6'],
    table:    ['#1a202a', '#8e99ad', '#aebfff'],
    span:     ['#1d2b4d', '#7f9cff', '#aebfff'],
    point:    ['#3a2316', '#f08c4f', '#f7b68d'],
  },
};

export const ROLE_NAMES = Object.keys(roles.light);

export function themeTokens(theme) {
  const t = { ...base[theme] };
  for (const [name, v] of Object.entries(roles[theme])) {
    t[`${name}-fill`] = v[0];
    t[`${name}-stroke`] = v[1];
    t[`${name}-tag`] = v[2];
    t[`${name}-text`] = v[3] || base[theme].ink;
  }
  return t;
}

export function cssVars(theme) {
  return Object.entries(themeTokens(theme)).map(([k, v]) => `--${k}:${v};`).join('');
}

// Theme CSS: light by default, dark when the system asks and the reader has
// not chosen light, or when the reader picked dark.
export function themeCss(scope = ':root') {
  return `${scope}{${cssVars('light')}color-scheme:light}` +
    `@media (prefers-color-scheme: dark){${scope}:not([data-theme="light"]){${cssVars('dark')}color-scheme:dark}}` +
    `${scope}[data-theme="dark"]{${cssVars('dark')}color-scheme:dark}`;
}

// ---- WCAG 2 relative luminance and contrast ratio ----
function channel(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
export function luminance(hex) {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// Pairs the checker tests: [foreground, background, minimum, what].
// 4.5 is WCAG AA for normal text; 3 is WCAG AA for non-text graphics (1.4.11).
export function contrastPairs(theme) {
  const t = themeTokens(theme);
  const pairs = [
    [t.ink, t.bg, 4.5, 'body text on page'], [t.muted, t.bg, 4.5, 'muted text on page'],
    [t.ink, t.panel, 4.5, 'text on diagram panel'], [t.muted, t.panel, 4.5, 'muted text on panel'],
    [t.ink, t.labelBg, 4.5, 'connector label'], [t.edge, t.panel, 3, 'connector line on panel'],
    [t.groupInk, t.panel, 4.5, 'group title'], [t.groupStroke, t.panel, 3, 'group frame'],
    [t.focus, t.panel, 3, 'focus ring'], [t.focus, t.bg, 4.5, 'link text on page'], [t.focus, t.panel, 4.5, 'link text on panel'], [t.lit, t.panel, 3, 'highlight outline'],
    [t.ink, t.code, 4.5, 'code text'], [t.ink, t.rowAlt, 4.5, 'striped table row'],
    [t['table-headtext'], t['table-head'], 4.5, 'table header text'],
  ];
  for (const r of ROLE_NAMES) {
    pairs.push([t[`${r}-text`], t[`${r}-fill`], 4.5, `${r} label`]);
    pairs.push([t[`${r}-tag`], t[`${r}-fill`], 4.5, `${r} tag`]);
    pairs.push([t[`${r}-stroke`], t.panel, 3, `${r} outline`]);
  }
  return pairs;
}

export function checkContrast() {
  const fails = [];
  for (const theme of ['light', 'dark']) {
    for (const [fg, bg, min, what] of contrastPairs(theme)) {
      const r = contrast(fg, bg);
      if (r < min) fails.push({ theme, what, fg, bg, ratio: +r.toFixed(2), min });
    }
  }
  return fails;
}
