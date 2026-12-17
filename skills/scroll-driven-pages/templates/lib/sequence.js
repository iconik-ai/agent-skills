// Frame sequence on a canvas: the scroll picks which still is shown.
import { invalidate } from './engine.js';
import { clamp, fetchPlan } from './math.js';

// Paint a picture so it fills the canvas, trimming around an anchor point
// (each 0..1) instead of always from the middle.
export function paintFill(ctx, pic, anchor = [0.5, 0.5]) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const pw = pic.naturalWidth || pic.width, ph = pic.naturalHeight || pic.height;
  const k = Math.max(W / pw, H / ph);
  ctx.drawImage(pic, (W - pw * k) * anchor[0], (H - ph * k) * anchor[1], pw * k, ph * k);
}

/**
 * sequencePlayer(canvas, settings) -> { show(time), ready, loadedCount }
 *   total       number of frames
 *   url(i)      address of frame i (0-based); or give fetch(i) -> Promise<picture>
 *   anchor      [x, y] point kept in view when trimming
 *   dprCap      cap on device pixel ratio for the canvas backing store
 *   lanes       how many frames load at the same time
 *   veil        loading cover element, lifted when the first spread is in
 *   veilMax     ms after which the veil lifts regardless
 *   backdrop    URL of a still painted behind the canvas, so failures never show a blank
 */
export function sequencePlayer(canvas, settings) {
  const { total, anchor = [0.5, 0.5], dprCap = 2, lanes = 4, veil = null, veilMax = 4000, backdrop = null } = settings;
  const fetchFrame = settings.fetch || (i => {
    const pic = new Image();
    pic.decoding = 'async';
    pic.src = settings.url(i);
    return pic.decode().then(() => pic);
  });
  if (backdrop) canvas.style.background = `url("${backdrop}") ${anchor[0] * 100}% ${anchor[1] * 100}% / cover`;
  const ctx = canvas.getContext('2d');
  const store = new Array(total);
  const plan = fetchPlan(total);
  const firstSpread = Math.min(total, 9);
  let target = 0, onCanvas = -1, arrived = 0, cursor = 0;

  let release;
  const ready = new Promise(r => { release = r; });
  ready.then(() => veil && veil.classList.add('is-lifted'));
  setTimeout(() => release(), veilMax);

  // Closest frame that has arrived, searching outwards from i.
  const closestReady = i => {
    for (let step = 0; step < total; step++) {
      if (store[i - step]) return i - step;
      if (store[i + step]) return i + step;
    }
    return -1;
  };
  const repaint = () => {
    const pick = closestReady(target);
    if (pick >= 0 && pick !== onCanvas) { paintFill(ctx, store[pick], anchor); onCanvas = pick; }
  };
  const fit = () => {
    const ratio = Math.min(devicePixelRatio || 1, dprCap);
    const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
    if (!w || !h || (w === canvas.width && h === canvas.height)) return;
    canvas.width = w; canvas.height = h; onCanvas = -1; repaint();
  };
  new ResizeObserver(fit).observe(canvas);

  const lane = () => {
    if (cursor >= plan.length) return;
    const i = plan[cursor++];
    fetchFrame(i).then(pic => {
      store[i] = pic;
      if (++arrived === firstSpread) release();
      if (onCanvas < 0 || Math.abs(i - target) < Math.abs(onCanvas - target)) {
        repaint();
        invalidate(canvas.closest('[data-scene]'));
      }
    }, () => {}).finally(lane);            // a failed frame is skipped; neighbours stand in
  };
  for (let n = 0; n < lanes; n++) lane();
  fit();

  return {
    ready,
    show(time) { target = Math.round(clamp(time) * (total - 1)); repaint(); },
    get loadedCount() { return arrived; },
  };
}
