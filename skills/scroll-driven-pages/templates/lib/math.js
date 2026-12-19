// Pure helpers: no DOM, no window. Safe to import in Node or a server render.

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a, b, t) => a + (b - a) * t;
// phase(v, from, to): 0 before the window, 1 after it, linear inside.
// Beat windows in a scroll map are read through it.
export const phase = (v, from, to) => clamp((v - from) / (to - from));
export const ease = {
  out: t => 1 - (1 - t) ** 3,                                   // quick start, soft landing
  inOut: t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), // for travel between two holds
  in: t => t ** 3,                                              // for exits
};

// Fetch plan: frame 0 and the last frame, then the midpoints of every gap,
// level by level, so the whole film is roughly covered before any detail.
export function fetchPlan(total) {
  const plan = [0], taken = new Set([0]);
  if (total > 1) { plan.push(total - 1); taken.add(total - 1); }
  let gaps = [[0, total - 1]];
  while (gaps.length) {
    const nextGaps = [];
    for (const [a, b] of gaps) {
      if (b - a < 2) continue;
      const mid = (a + b) >> 1;
      if (!taken.has(mid)) { taken.add(mid); plan.push(mid); }
      nextGaps.push([a, mid], [mid, b]);
    }
    gaps = nextGaps;
  }
  return plan;
}

// Hold curve: maps scroll progress to film time through [progress, time]
// stops. Between stops it uses cubic Hermite pieces whose end slopes come
// from a weighted harmonic mean of the neighbouring slopes, which keeps each
// piece inside its stops. Repeating a time on two stops makes a hold; with
// time never decreasing across stops, the film never reverses on a forward scroll.
const h00 = t => (1 + 2 * t) * (1 - t) ** 2;
const h10 = t => t * (1 - t) ** 2;
const h01 = t => t * t * (3 - 2 * t);
const h11 = t => t * t * (t - 1);

export function holdCurve(stops) {
  const pieces = [];
  for (let k = 0; k + 1 < stops.length; k++) {
    const [x0, y0] = stops[k], [x1, y1] = stops[k + 1];
    pieces.push({ x0, x1, y0, y1, slope: (y1 - y0) / (x1 - x0) });
  }
  const tangent = k => {
    if (k === 0) return pieces[0].slope;
    if (k === pieces.length) return pieces[k - 1].slope;
    const left = pieces[k - 1], right = pieces[k];
    if (left.slope * right.slope <= 0) return 0;          // a hold or a turn: flat here
    const wl = 2 * (right.x1 - right.x0) + (left.x1 - left.x0);
    const wr = (right.x1 - right.x0) + 2 * (left.x1 - left.x0);
    return (wl + wr) / (wl / left.slope + wr / right.slope);
  };
  pieces.forEach((s, k) => { s.m0 = tangent(k); s.m1 = tangent(k + 1); });
  const first = pieces[0].x0, last = pieces[pieces.length - 1].x1;

  return progress => {
    const x = Math.min(last, Math.max(first, progress));
    let lo = 0, hi = pieces.length - 1;
    while (lo < hi) {                                     // binary search for the piece
      const mid = (lo + hi + 1) >> 1;
      if (pieces[mid].x0 <= x) lo = mid; else hi = mid - 1;
    }
    const s = pieces[lo], w = s.x1 - s.x0, t = (x - s.x0) / w;
    return h00(t) * s.y0 + h10(t) * w * s.m0 + h01(t) * s.y1 + h11(t) * w * s.m1;
  };
}

