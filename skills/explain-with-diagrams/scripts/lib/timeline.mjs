// Timeline: a proportional axis, one band per lane, items packed into
// sub-rows so no two labels collide.
import { measure, esc } from './text.mjs';
import { MARGIN, FONT, DEFAULT_WIDTH } from './shapes.mjs';

// Returns { value, kind } where kind is 'clock' (minutes of day), 'date' (ms) or 'number'.
export function parseTime(v) {
  if (typeof v === 'number') return { value: v, kind: 'number' };
  const s = String(v ?? '').trim();
  let m = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (m) return { value: +m[1] * 60 + +m[2] + (m[3] ? +m[3] / 60 : 0), kind: 'clock' };
  if (/^-?\d+(\.\d+)?$/.test(s)) return { value: +s, kind: 'number' };
  const naive = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?)?$/.test(s);
  const t = Date.parse(naive ? (s.length === 10 ? s + 'T00:00:00Z' : s + 'Z') : s);
  return Number.isFinite(t) ? { value: t, kind: 'date', hasTime: s.length > 10 } : null;
}

const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;
function niceStep(span, kind, target = 7) {
  const raw = span / target;
  const cands = kind === 'date' ? [MIN, 5 * MIN, 15 * MIN, 30 * MIN, HOUR, 2 * HOUR, 6 * HOUR, 12 * HOUR, DAY, 2 * DAY, 7 * DAY, 14 * DAY, 30 * DAY, 91 * DAY, 365 * DAY]
    : kind === 'clock' ? [1, 5, 10, 15, 30, 60, 120, 240, 360] : null;
  if (cands) return cands.find(c => c >= raw) || cands[cands.length - 1];
  const p = 10 ** Math.floor(Math.log10(raw || 1));
  return [1, 2, 5, 10].map(k => k * p).find(c => c >= raw);
}
const pad2 = n => String(Math.floor(n)).padStart(2, '0');
export function fmtTime(v, kind, unit = '', withDate = false) {
  if (kind === 'clock') return `${pad2(v / 60)}:${pad2(v % 60)}`;
  if (kind === 'date') {
    const d = new Date(v);
    const date = d.toISOString().slice(0, 10), time = d.toISOString().slice(11, 16);
    return withDate ? (time === '00:00' ? date : `${date} ${time}`) : time;
  }
  return `${+v.toFixed(3)}${unit ? ' ' + unit : ''}`;
}

export function layoutTimeline(spec, opts = {}) {
  const deliver = Math.max(560, opts.width || spec.width || DEFAULT_WIDTH);
  const lanes = spec.lanes?.length ? spec.lanes : [{ id: '_', label: '' }];
  const laneW = Math.max(0, ...lanes.map(l => measure(l.label || '', 14, { bold: true }) * 1.06)) + 28;
  const ev = spec.events.map((e, i) => ({ ...e, id: e.id || `ev${i + 1}`, t0: parseTime(e.at), t1: e.end != null ? parseTime(e.end) : null }));
  const kind = ev[0]?.t0?.kind || 'number';
  const vals = ev.flatMap(e => [e.t0?.value, e.t1?.value]).filter(Number.isFinite);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi === lo) hi = lo + 1;
  const span = hi - lo;
  if (new Set(ev.flatMap(e => [e.t0?.kind, e.t1?.kind]).filter(Boolean)).size > 1) throw new Error('Timeline events mix time forms (clock, date, number); use one.');
  let step = niceStep(span * 1.06, kind);
  if (span / step > 200) step = span / 200; // never more than about 200 ticks, whatever the input
  lo = Math.floor((lo - span * 0.02) / step) * step; hi = Math.ceil((hi + span * 0.02) / step) * step;
  const multiDay = kind === 'date' && (hi - lo) > DAY;
  const x0 = MARGIN + laneW, x1 = deliver - MARGIN - 150; // right room for the last labels
  const X = v => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const axisY = MARGIN + 22;
  const nodes = [], labels = [], extras = [];
  let y = axisY + 18;
  for (const lane of lanes) {
    const items = ev.filter(e => (e.lane || '_') === lane.id || (!e.lane && lane.id === lanes[0].id)).sort((a, b) => a.t0.value - b.t0.value);
    const rowEnds = [];
    const placed = items.map(e => {
      const xa = X(e.t0.value), xb = e.t1 ? Math.max(X(e.t1.value), xa + 8) : xa;
      const tw = measure(e.label, FONT.edge) * 1.06 + 10;
      const inside = e.t1 && xb - xa >= tw + 12;
      const start = e.t1 ? xa : xa - 8, end = inside ? xb : (e.t1 ? xb : xa + 9) + 6 + tw;
      let r = rowEnds.findIndex(z => z < start - 10);
      if (r < 0) r = rowEnds.push(0) - 1;
      rowEnds[r] = end;
      return { e, xa, xb, tw, inside, r };
    });
    const rows = Math.max(1, rowEnds.length), top = y;
    extras.push(`<rect x="${MARGIN / 2}" y="${top}" width="${x1 + 150 - MARGIN / 2}" height="${rows * 34 + 14}" rx="8" style="fill:var(--groupFill)" aria-hidden="true"/>`);
    extras.push(`<text x="${MARGIN}" y="${top + (rows * 34 + 14) / 2 + 5}" style="font-size:14px;font-weight:650;fill:var(--groupInk)">${esc(lane.label || '')}</text>`);
    for (const p of placed) {
      const cy = top + 7 + p.r * 34 + 17;
      if (p.e.t1) {
        nodes.push({ ...p.e, role: 'span', shape: 'bar', x: p.xa, y: cy - 11, w: p.xb - p.xa, h: 22, lines: [], tag: '', draw: `<rect class="shape" x="${p.xa}" y="${cy - 11}" width="${p.xb - p.xa}" height="22" rx="5"/>${p.inside ? `<text class="lbl" x="${p.xa + 8}" y="${cy + 4.5}" style="font-size:${FONT.edge}px;font-weight:550">${esc(p.e.label)}</text>` : ''}` });
        if (!p.inside) labels.push({ x: p.xb + 6, y: cy - 9, w: p.tw, h: 18, owner: p.e.id, svg: `<text x="${p.xb + 6}" y="${cy + 4.5}" style="font-size:${FONT.edge}px" aria-hidden="true">${esc(p.e.label)}</text>` });
      } else {
        nodes.push({ ...p.e, role: 'point', shape: 'diamond', x: p.xa - 8, y: cy - 8, w: 16, h: 16, lines: [], tag: '', draw: `<path class="shape" d="M${p.xa} ${cy - 8}L${p.xa + 8} ${cy}L${p.xa} ${cy + 8}L${p.xa - 8} ${cy}Z"/>` });
        labels.push({ x: p.xa + 15, y: cy - 9, w: p.tw, h: 18, owner: p.e.id, svg: `<text x="${p.xa + 15}" y="${cy + 4.5}" style="font-size:${FONT.edge}px" aria-hidden="true">${esc(p.e.label)}</text>` });
      }
    }
    y += rows * 34 + 14 + 10;
  }
  const bottom = y - 10;
  const first = Math.ceil(lo / step) * step;
  for (let v = first, n = 0; v <= hi && n < 400; v += step, n++) {
    const x = X(v);
    extras.unshift(`<path class="grid" d="M${x.toFixed(1)} ${axisY + 6}V${bottom}" aria-hidden="true"/><text class="muted" x="${x.toFixed(1)}" y="${axisY}" text-anchor="middle" style="font-size:${FONT.small}px" aria-hidden="true">${esc(fmtTime(v, kind, spec.unit, multiDay))}</text>`);
  }
  if (spec.axisLabel) extras.push(`<text class="muted" x="${MARGIN}" y="${axisY}" style="font-size:${FONT.small}px">${esc(spec.axisLabel)}</text>`);
  const width = Math.ceil(Math.max(x1 + 150, ...labels.map(l => l.x + l.w + MARGIN)));
  return { kind: 'timeline', dir: 'LR', width, height: Math.ceil(bottom + MARGIN), nodes, edges: [], labels, groups: [], extras, texts: [], timeKind: kind };
}
