// Page helpers: edge-to-edge headline, entrances with a safety net, hero video.
import { reducedMotion } from './engine.js';

/**
 * spanHeadline(el): size each [data-span-line] in el so it runs the full width.
 * Font widths vary per face and per word, so it measures instead of guessing.
 * probe: the test size the line is measured at. 64 px is large enough that
 * rounding in the measured width stays well under one percent, small enough
 * that the test layout is cheap.
 */
export function spanHeadline(el, { probe = 64, ceiling = 600 } = {}) {
  const rows = [...el.querySelectorAll('[data-span-line]')];
  const size = () => {
    const room = el.clientWidth;
    rows.forEach(row => {
      Object.assign(row.style, { fontSize: probe + 'px', display: 'inline-block', whiteSpace: 'nowrap', marginInlineEnd: '0px' });
      // Letter-spacing also trails the last glyph; leave it out of the width.
      const trail = parseFloat(getComputedStyle(row).letterSpacing) || 0;
      const measured = row.getBoundingClientRect().width - trail;
      if (measured <= 0) return;
      const px = Math.min(ceiling, probe * room / measured);
      Object.assign(row.style, { fontSize: px.toFixed(2) + 'px', display: 'block',
        marginInlineEnd: (-trail * px / probe).toFixed(2) + 'px' });
    });
  };
  size();
  document.fonts?.ready.then(size);
  let width = el.clientWidth;
  new ResizeObserver(() => { if (el.clientWidth !== width) { width = el.clientWidth; size(); } }).observe(el);
}

/**
 * entrances(): [data-enter] elements start hidden only under html.js (added
 * by the first head script) and gain .entered once, the first time they come
 * into view. Later content is watched too. Reduced motion, a missing observer
 * or a stalled one (after waitMs) all end with every element shown.
 */
export function entrances({ waitMs = 3000 } = {}) {
  const shown = new WeakSet();
  const show = el => { if (!shown.has(el)) { shown.add(el); el.classList.add('entered'); } };
  const all = () => document.querySelectorAll('[data-enter]');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) { all().forEach(show); return; }
  const handle = entry => {
    if (!entry.isIntersecting) return;
    show(entry.target);
    watcher.unobserve(entry.target);
  };
  const watcher = new IntersectionObserver(list => list.forEach(handle), { rootMargin: '0px 0px -5% 0px' });
  const track = el => { if (!shown.has(el)) watcher.observe(el); };
  all().forEach(track);
  new MutationObserver(changes => {
    for (const c of changes) for (const node of c.addedNodes) {
      if (node.nodeType !== 1) continue;
      if (node.hasAttribute('data-enter')) track(node);
      node.querySelectorAll('[data-enter]').forEach(track);
    }
  }).observe(document.body, { childList: true, subtree: true });
  setTimeout(() => all().forEach(show), waitMs);
}

/**
 * heroVideo(video, button): play a muted inline loop only when allowed, show
 * it only once it is really playing, pause when off screen, and offer a
 * visible pause control. Under reduced motion or data saver, the poster stays.
 */
export function heroVideo(video, button) {
  const saveData = navigator.connection && navigator.connection.saveData;
  let userPaused = reducedMotion.matches || saveData;
  const label = () => {
    if (!button) return;
    button.textContent = video.paused ? 'Play background video' : 'Pause background video';
    button.setAttribute('aria-pressed', String(!video.paused));
  };
  video.muted = true; video.playsInline = true; video.loop = true;
  video.addEventListener('playing', () => { video.classList.add('is-playing'); label(); });
  video.addEventListener('pause', label);
  const tryPlay = () => { if (!userPaused) video.play().catch(() => label()); };
  if (button) button.addEventListener('click', () => {
    if (video.paused) { userPaused = false; if (video.preload === 'none') video.preload = 'auto'; tryPlay(); }
    else { userPaused = true; video.pause(); }
  });
  new IntersectionObserver(([e]) => (e.isIntersecting ? tryPlay() : video.pause())).observe(video);
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) { userPaused = true; video.pause(); } });
  label();
}
