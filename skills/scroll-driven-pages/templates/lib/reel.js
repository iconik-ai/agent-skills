// Sideways reel: vertical scroll slides an ordered list of cards while pinned.
import { addScene } from './engine.js';
import { clamp, mix } from './math.js';

/**
 * sidewaysReel(sceneEl, { native, shrink, dim, drift })
 * The scene holds a pinned child containing an <ol data-track>.
 * native: media query under which the page uses a plain horizontal scroller
 *   with scroll snap instead (the CSS handles layout; this skips the drive).
 * shrink/dim: how much a card loses at one card-width from the focus line.
 *   Defaults (rules of thumb): 0.12 smaller reads as 'behind' without making
 *   text unreadable; half opacity keeps neighbours visible as a hint, not a rival.
 * drift: how far (px) the picture inside a card slides against its frame.
 */
export function sidewaysReel(sceneEl, { native = '(max-width: 699px)', shrink = 0.12, dim = 0.5, drift = 24 } = {}) {
  const track = sceneEl.querySelector('[data-track]');
  const cards = [...track.children];
  const mq = matchMedia(native);
  let geo = null;
  const measure = () => {
    track.style.transform = '';
    const vw = document.documentElement.clientWidth;
    geo = { vw, travel: Math.max(0, track.scrollWidth - vw),
      centres: cards.map(c => c.offsetLeft + c.offsetWidth / 2), w: cards[0].offsetWidth };
  };
  addEventListener('resize', () => { geo = null; });
  const clear = () => cards.forEach(c => { c.style.transform = c.style.opacity = ''; });
  mq.addEventListener('change', clear);
  return addScene(sceneEl, p => {
    if (mq.matches) return;
    if (!geo) measure();
    const x = -p * geo.travel;
    track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    cards.forEach((c, i) => {
      const d = (geo.centres[i] + x - geo.vw / 2) / geo.w;   // card widths from focus
      const k = clamp(Math.abs(d));
      c.style.transform = `scale(${mix(1, 1 - shrink, k).toFixed(3)})`;
      c.style.opacity = mix(1, 1 - dim, k).toFixed(3);
      const pic = c.querySelector('img, [data-drift]');
      if (pic) pic.style.transform = `translate3d(${(clamp(d, -1.5, 1.5) * -drift).toFixed(1)}px,0,0) scale(1.1)`;
    });
  });
}
