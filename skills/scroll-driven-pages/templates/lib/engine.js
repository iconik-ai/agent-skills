// Scroll engine: one frame loop for the whole page, idle when nothing moves.
// A scene registers a render function and gets back an unregister function.
// No per-frame layout reads: positions are cached and refreshed on resize.

import { clamp, mix } from './math.js';

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Call fn only when the step index changes (labels, captions).
export function stepper(fn) {
  let last = null;
  return i => { if (i !== last) { last = i; fn(i); } };
}

// Write each beat's middle onto the scene so the checker can shoot inside it.
export function markBeats(sceneEl, beats) {
  sceneEl.dataset.beats = beats.map(b => ((b.from + b.to) / 2).toFixed(3)).join(',');
}

const scenes = new Set();
let frame = 0;
let lastWidth = innerWidth;

function measure(s) {
  const r = s.el.getBoundingClientRect();
  s.top = r.top + scrollY;
  s.height = s.el.offsetHeight;
  // Scroll length = outer height minus the pinned child's height, not minus
  // innerHeight, so a moving mobile address bar does not change it.
  const pin = s.pin || s.el.firstElementChild;
  s.length = Math.max(1, s.height - (s.pinned && pin ? pin.offsetHeight : innerHeight));
}
function measureAll() { scenes.forEach(measure); request(); }

function tick() {
  frame = 0;
  const y = scrollY, vh = innerHeight;
  const due = [];
  // Read phase: pure arithmetic on cached numbers.
  for (const s of scenes) {
    const visible = y + vh > s.top - s.margin && y < s.top + s.height + s.margin;
    if (!visible && !s.force) continue;
    const target = s.pinned ? clamp((y - s.top) / s.length) : clamp((y + vh - s.top) / (s.height + vh));
    let p = target;
    if (s.smooth > 0 && !reducedMotion.matches && s.p !== null) {
      p = mix(s.p, target, 1 - s.smooth);
      if (Math.abs(p - target) < 0.0005) p = target; else request();
    }
    if (p === s.p && !s.force) continue;
    s.p = p; s.force = false;
    due.push(s);
  }
  // Write phase.
  for (const s of due) s.render(s.p, s);
}

let external = false;
export function request() { if (!external && !frame && scenes.size) frame = requestAnimationFrame(tick); }

// The project already has a frame loop (a smooth-scroll library, a game loop)?
// Call driveFrom() once and run the returned function from inside that loop,
// so the page keeps a single loop.
export function driveFrom() { external = true; if (frame) cancelAnimationFrame(frame); return tick; }

/**
 * addScene(el, render, options) -> unregister()
 * render(progress, scene) receives 0..1.
 * options.pinned (default true): progress runs while the sticky child is pinned.
 *   false: progress runs from the element's top entering the bottom of the
 *   viewport to its bottom leaving the top (for plain parallax sections).
 * options.smooth 0..0.95: optional easing toward the target; 0 means none,
 *   and it is always 0 under reduced motion.
 */
export function addScene(el, render, { pinned = true, pin = null, smooth = 0, margin = 200 } = {}) {
  const s = { el, render, pinned, pin, smooth, margin, p: null, force: true };
  measure(s);
  scenes.add(s);
  request();
  return () => { scenes.delete(s); };
}

// Redraw a scene even if progress did not change (for example a frame arrived).
export function invalidate(el) {
  for (const s of scenes) if (!el || s.el === el) s.force = true;
  request();
}

addEventListener('scroll', request, { passive: true });
// Recompute on width change only; height-only resizes are usually the mobile
// address bar, and scene lengths already ignore it.
let resizeTimer = 0;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (innerWidth !== lastWidth) { lastWidth = innerWidth; measureAll(); invalidate(); }
  }, 120);
});
addEventListener('orientationchange', () => setTimeout(() => { measureAll(); invalidate(); }, 200));
addEventListener('load', measureAll);
document.fonts?.ready.then(measureAll);
// Content above a scene changing height (images, late sections) moves it.
if ('ResizeObserver' in window) {
  let seen = 0;
  new ResizeObserver(() => { if (seen++) measureAll(); }).observe(document.documentElement);
}
