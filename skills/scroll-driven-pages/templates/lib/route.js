// Self-drawing path: SVG segments with pathLength="1", drawn one after another.
import { addScene, stepper } from './engine.js';
import { phase } from './math.js';

/**
 * drawRoute(sceneEl, { segments, marker, counter, caption, window })
 * segments: [{ path: SVGPathElement, from: number, to: number, label: string }]
 *   from/to: value the counter shows across that segment (optional).
 * marker: element (SVG <g> or <circle>) that rides the line, optional.
 * counter: element whose text counts with the segment (aria-hidden), optional.
 * caption: element with aria-live="polite" that changes only per segment, optional.
 * window: [start, end] of scene progress over which the whole route draws.
 * onStep(i): called once each time the active segment changes, for example to
 *   highlight stop i in a list, so no second scene repeats the window maths.
 */
export function drawRoute(sceneEl, { segments, marker, counter, caption, onStep, window: win = [0.05, 0.95], pinned = true }) {
  const n = segments.length;
  const lengths = segments.map(s => s.path.getTotalLength()); // real lengths for the marker
  const setCaption = stepper(i => { if (caption) caption.textContent = segments[i].label; onStep?.(i); });
  return addScene(sceneEl, p => {
    const q = phase(p, win[0], win[1]) * n;           // 0..n across all segments
    const active = Math.min(n - 1, Math.floor(q));
    segments.forEach((s, i) => {
      const t = Math.min(1, Math.max(0, q - i));
      s.path.style.strokeDashoffset = (1 - t).toFixed(4);
      s.path.style.opacity = t > 0 ? 1 : 0;   // round caps would show a dot at zero length
    });
    const t = Math.min(1, q - active);
    if (marker) {
      const pt = segments[active].path.getPointAtLength(t * lengths[active]);
      marker.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    }
    const s = segments[active];
    if (counter && s.from != null) counter.textContent = Math.round(s.from + (s.to - s.from) * t);
    setCaption(active);
  }, { pinned });
}
