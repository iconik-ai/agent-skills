// Depth stack: transparent layers of one canvas size, far to near. Distance
// travelled grows with data-depth. All layers sit in an identical box with an
// identical crop (see CSS), so only the vertical offset differs between them.
import { addScene, reducedMotion } from './engine.js';
import { phase, ease } from './math.js';

/**
 * depthScene(sceneEl, { travel, handoff })
 * Layers are [data-depth] elements inside the scene (0 = far, 1 = near).
 * travel: fraction of the pinned box height the nearest layer moves. It must
 *   equal the extra height of the layer boxes: travel 0.25 goes with layers
 *   125% of the pin tall (see patterns.md). Larger travel shows a layer's lower edge.
 * handoff: [from, to] progress window in which the [data-handoff] layer rises
 *   one full screen, so its solid block in the next section's colour fills
 *   the view and the page continues without a seam.
 */
export function depthScene(sceneEl, { travel = 0.25, handoff = [0.7, 1] } = {}) {
  const layers = [...sceneEl.querySelectorAll('[data-depth]')].map(el => ({ el, depth: +el.dataset.depth }));
  const lift = sceneEl.querySelector('[data-handoff]');
  const pin = sceneEl.firstElementChild;
  return addScene(sceneEl, p => {
    if (reducedMotion.matches) p = 0;             // static stack, see the reduced-motion CSS
    const h = pin.clientHeight;
    for (const { el, depth } of layers) {
      let y = -p * depth * travel * h;
      if (el === lift) y -= ease.inOut(phase(p, handoff[0], handoff[1])) * h;
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    }
  });
}
