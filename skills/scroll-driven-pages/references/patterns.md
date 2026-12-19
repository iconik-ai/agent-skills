# The eight patterns

For each: purpose, when to pick it, markup and CSS, drive code, reduced motion, phones, checks. Drive code is in `templates/lib/`; copy only what the page imports. Working markup for the film is in `templates/starter.html`. Reduced-motion, skip-link and viewport-unit rules live in `mobile-and-access.md`; sizes in `budgets.md`.

Every scene's CSS has the same three states:

```css
.scene .pin { position: relative; }                      /* no script: plain section */
.js .scene { height: 300svh; }                            /* script: tall, and pinned */
.js .scene .pin { position: sticky; top: 0; height: 100svh; overflow: hidden; }
@media (prefers-reduced-motion: reduce) {                  /* reduced: plain again */
  .js .scene { height: auto; } .js .scene .pin { position: relative; height: auto; }
}
```

---

## 1. Scroll film from a frame sequence

**Purpose:** a filmed or rendered continuous move that the visitor scrubs both ways: a walk to a counter, a frame being brazed, a loaf being sliced.

**Why frames rather than a video's `currentTime`:** assigning `currentTime` starts an asynchronous seek. The picture changes only when the seek finishes (`seeked`), and an ordinary video has to decode forward from its last keyframe to get there. Under a fast scroll the seeks finish late or pile up and the picture stutters. A frame already decoded in an array is shown by index, at once.

**The all-keyframe video, a real alternative:** encode with every frame as a keyframe (`-g 1`, see `media-prep.md`), so each seek decodes one frame. Scrubbing is much better than with a normal file and much heavier. Measured example, 210 frames of a synthetic clip at 1600 px: all-keyframe MP4 8.4 MB, normal MP4 3.7 MB, WebP frame set 6.4 MB. Pick it for short scenes when a folder of frames is impractical (a CMS that accepts one file). Seek only after the previous seek ends:

```js
let busy = false, goal = 0;
const seek = () => { busy = true; video.currentTime = goal; };
video.addEventListener('seeked', () => { busy = false; if (Math.abs(video.currentTime - goal) > 0.02) seek(); });
addScene(scene, p => { goal = toTime(p) * video.duration; if (!busy) seek(); });
```

Use `preload="auto"`, `muted playsinline` and a poster, and state the choice in the plan.

**Markup:** see the starter. A `data-scene` section with an `aria-label`; inside the pin an `aria-hidden` canvas, a loading veil, and an ordered list of steps in the DOM. Each step has a `<picture>` still of its key frame with written alt text and a `<source media="(max-aspect-ratio: 4/5)">` for the portrait still. Put the still paths in the HTML so they show with scripts off.

**Drive (`lib/sequence.js`):**
- `sequencePlayer(canvas, { total, url, anchor, veil, backdrop })`. Frames load by `fetchPlan`: first and last, then the middle of every gap, level by level, four at a time. Whatever the visitor's speed, some frame close to the wanted one has usually arrived, and `closestReady` paints it until the exact one comes.
- `paintFill` scales each frame to fill the canvas and trims around an anchor point, so the subject survives any aspect ratio.
- The canvas backing store is its CSS size times the device pixel ratio, capped at 2. Each canvas costs width x height x 4 bytes: a 430 x 932 phone canvas is about 6.4 MB at ratio 2 and 14.4 MB at ratio 3, and video frames rarely show the difference.
- Frames are kept as decoded `<img>` elements, not `ImageBitmap`s. A bitmap holds its pixels until closed; the browser may drop and later redo an image element's decoded pixels when memory is short. A 140-frame portrait set at 768 x 1364 is about 4 MB per frame, about 560 MB if all were held as bitmaps.
- The veil lifts when the first nine frames are in, or after four seconds regardless; the `backdrop` still sits behind the canvas so a failed load never shows a blank.

**Holds (`holdCurve` in `lib/math.js`, importable in Node):** beats are `[scroll progress, film time]` stops. Between stops the curve is a cubic piece whose end slopes are a weighted harmonic mean of the neighbouring slopes, so no piece overshoots its stops. Two neighbouring stops with the same time are a hold: the film rests while the visitor scrolls on, and the step copy appears there. Since film time never decreases from stop to stop, scrolling down never plays the film in reverse. Step copy fades with `phase` around each beat window (see the starter).

**Cards on holds.** A card should arrive as the camera settles, not after it has stopped and not while it is still travelling fast. Rules of thumb that read well in a 600 to 700svh scene:
- Start the card landing about 0.03 of scene progress before its hold begins and finish it about 0.01 after; the hold curve is already slowing there, so card and camera settle together.
- Land it in parts: number, title, text and spec rise about 20 px and fade in one after another, each starting about 0.1 of the landing window after the one before. A thin rule that draws from left to right (a `scaleX` on a pseudo-element) marks the landing without moving text.
- Leave quickly, over about 0.025 after the hold ends, so the next travel has the screen to itself. The last card stays to the end.
- A faded card still holds focusable links: set `visibility: hidden` once it is fully transparent.
- Put the card on the side the frame leaves empty, and alternate sides between holds only if the footage alternates too. With rendered footage, make that space with the camera's lens shift (see `media-prep.md`).
- An opening headline can be a beat of its own that starts at progress 0, shown at full strength from the first paint and leaving as the camera starts to move. Under no scripts it is simply the first block of the section.

**Reduced motion:** the player is not created and no frames are fetched; the scene becomes the list of stills with their copy. **No scripts:** the same list. **Phones:** the portrait set, chosen by `matchMedia('(max-aspect-ratio: 4/5)')`; copy sits low on its own panel.

**Checks:** every hold fully caught by its beat shot; subject in frame on the phone; veil gone in the first scene shot; frame requests and image KB inside budget.

---

## 2. Depth stack

**Purpose:** one wide picture opening into depth: a harbour at dawn, a workbench, a valley. Pick it when the picture separates into far, middle and near planes.

**Markup:** layers far to near, each `aria-hidden`, with the headline placed in the stack under the near layer, so the foreground slides over the words. Type inside the stack, not floating above it, is what sells the depth.

```html
<section class="depth" data-scene aria-label="Harbour at dawn"><div class="pin">
  <div class="layer" data-depth="0" aria-hidden="true"><img src="assets/layers/1-sky.webp" alt=""></div>
  <div class="layer" data-depth="0.25" aria-hidden="true"><img src="assets/layers/2-far.webp" alt=""></div>
  <div class="layer" data-depth="0.55" aria-hidden="true"><img src="assets/layers/3-mid.webp" alt=""></div>
  <h2>Leave at first light</h2>
  <div class="layer" data-depth="1" data-handoff aria-hidden="true"><img src="assets/layers/4-near.webp" alt=""></div>
</div></section>
```

**One crop rule for all layers:** every layer gets the same box (pin height plus travel) and the same `object-fit` and `object-position`, so the planes line up on every screen. Never size a layer on its own. **Travel must equal the box's extra height:** travel 0.25 goes with a 125 percent box; more travel than spare height shows the near layer's lower edge. 0.25 (rule of thumb) is a quarter screen of rise, about 225 px on a 1440 x 900 laptop, clearly visible on 16:10 screens; 0.18 or less reads as barely moving there.

```css
.depth .layer { position: absolute; inset: 0 0 auto; height: calc(100% * 1.25); will-change: transform; } /* 1.25 = 1 + travel */
.depth .layer img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 100%; }
```

**Drive:** `depthScene(sceneEl, { travel: 0.25 })` in `lib/layers.js` lifts each layer by progress x depth x travel x pin height. **CSS alternative:** inside `@supports (animation-timeline: view())`, give the scene `view-timeline: --depth block` plus its tall height and sticky pin, and each layer `animation: rise 1ms linear both; animation-timeline: --depth; animation-range: contain 0% contain 100%;` with `@keyframes rise { to { transform: translateY(calc(var(--d) * -25svh)); } }` and `--d` per layer. Use `svh`, not a percentage, because a percentage translate is measured on the 125 percent box and overshoots. This variant has no hand-off.

**Reduced motion:** the stack at rest, one screen tall. **Phones:** portrait layer art on a 9:16 canvas; landscape art cropped by `cover` loses its sides, usually where the foreground objects are. **Checks:** planes aligned on desktop and phone; the near layer crosses the headline in some shot; no layer edge visible.

## 3. Hand-off out of a pinned scene

The near layer carries a solid block in the next section's background colour beneath it. During the `handoff` window (default 0.7 to 1) it rises one extra screen, so the block covers the view as the pin lets go and the next section begins in that same colour.

```css
.depth .layer[data-handoff]::after { content: ""; position: absolute; top: 100%; left: 0; right: 0;
  height: 100svh; background: var(--bg-deep); }           /* next section's colour */
```

The near layer's art must be solid across its whole width along its bottom edge; a transparent gap there opens a hole onto the layers behind while it rises.

**The plain screen after it.** When the pin lets go, the page scrolls one more screen while the next section rises into view, and that screen opens in plain colour. If the next section is a pinned scene, pull it up by one screen so it rises over the hand-off and starts pinning the moment the depth scene ends (tested: both checkpoints land on the same scroll position):

```css
@media (prefers-reduced-motion: no-preference) { .js .route { margin-top: -100svh; position: relative; } }
```

Give it the same background colour so the join stays invisible. **Checks:** the scene-end shot is one flat colour equal to the next section's, or the next scene already in place; no band in the shot after.

---

## 4. Drawn path

**Purpose:** routes, timelines, processes, signatures.

**Markup:** written in the final state (line drawn, marker at the last stop, counter at the total). A faint ghost of the full route, then one `<path pathLength="1">` per segment so each dashes in 0 to 1 units, an optional marker, a counter with `aria-hidden="true"` (it changes every frame), and a caption with `aria-live="polite"` (it changes a few times). Keep the full list of stops as ordinary content.

```html
<span class="km" aria-hidden="true">27</span> km <strong class="cap" aria-live="polite">North Isle to Reed Island</strong>
<svg viewBox="0 0 1000 420" role="img" aria-label="Map of the route">
  <path class="ghost" d="M60 360 C200 300 220 180 360 160 C460 145 520 230 560 220" fill="none" stroke-width="10"/>
  <path class="seg" data-km="0 18" pathLength="1" d="M60 360 C200 300 220 180 360 160" fill="none" stroke-width="6"/>
  <path class="seg" data-km="18 27" pathLength="1" d="M360 160 C460 145 520 230 560 220" fill="none" stroke-width="6"/>
  <circle class="boat" r="12" transform="translate(560 220)"/>
</svg>
```

```css
.seg { stroke-dasharray: 1; stroke-dashoffset: 0; }    /* no script: drawn in full */
.js .seg { stroke-dashoffset: 1; }
```

**Where the data lives:** stop names are content, so they are text in the list of stops; numbers that only drive the animation sit as data attributes on each segment path (`data-km="18 27"`). The script builds `segments` from both, so copy has one home and nothing is typed twice.

**Drive (script):** `drawRoute(sceneEl, { segments: [{ path, from, to, label }], marker, counter, caption, onStep })` in `lib/route.js`. `onStep(i)` runs once per segment change; use it to mark stop `i` in the list (`aria-current`) instead of a second scene repeating the window maths. Segments draw in order; the marker follows the active segment through `getTotalLength()` and `getPointAtLength()` on the real geometry (`pathLength` only rescales dashes); the counter uses the same segment fraction, so number and line agree; the caption changes only when the segment changes. Segments not yet started are hidden, because a round cap paints a dot even at zero dash length.

**Drive (CSS only):** the pinned example in `engine.md`, one `animation-range` window per segment. Step labels in the same windows, one visible at a time:

```css
@supports (animation-timeline: view()) {
  .days li { grid-area: 1 / 1; opacity: 0; animation: lit 1ms linear none; animation-timeline: --trip; }
  .days li:nth-child(1) { animation-range: contain 0% contain 20%; animation-fill-mode: backwards; }
  .days li:nth-child(2) { animation-range: contain 20% contain 40%; }   /* one rule per step */
  .days li:last-child { animation-range: contain 80% contain 100%; animation-fill-mode: forwards; }
  @keyframes lit { from, to { opacity: 1; } }
}
.days { display: grid; list-style: none; }
```

Fill mode `none` drops each label back to opacity 0 outside its window (with `both` every label would stay visible); the first label fills backwards and the last forwards so neither end is empty. Without support, the `li` elements are not stacked, so the visitor sees all days as a list. Two limits: CSS cannot count, and a label shown by CSS animation is not announced to screen readers.

**Reduced motion:** route drawn, all stops listed. **Phones:** SVG at full width, `max-height: 70svh`; labels still readable. **Checks:** counter and line agree in every beat shot; ghost matches the route exactly; no dots ahead of the line.

---

## 5. Sideways reel

**Purpose:** products, people, boats or steps shown one after another. Markup is an ordinary `<ol data-track>` of cards inside the pin, so keyboard and screen-reader users get normal content.

```css
.reel ol { list-style: none; display: flex; gap: 1.5rem; overflow-x: auto; scroll-snap-type: x mandatory; }
.reel li { flex: 0 0 min(80vw, 26rem); scroll-snap-align: center; }
@media (min-width: 700px) {
  .js .reel { height: 400svh; }                 /* 5 cards x 60svh + one screen */
  .js .reel .pin { position: sticky; top: 0; height: 100svh; display: grid;
    grid-template-columns: minmax(0, 1fr); align-content: center; overflow: hidden; }
  .js .reel ol { overflow: visible; width: max-content; padding-inline: calc(50vw - 13rem); }
}
```

**Drive:** `sidewaysReel(sceneEl)` in `lib/reel.js` moves the track by progress x (track width minus viewport width). The card nearest the centre line is full size and full strength; one card width away it is 12 percent smaller and half as opaque (rules of thumb: far enough to read as behind, still readable as a hint); the picture inside each card drifts a little against its frame. Scene length sets the pace: about 60svh per card plus one screen (rule of thumb). Side padding of half the viewport minus half a card centres the first and last cards.

**Narrow screens:** below 700 px nothing pins; the same list is a native horizontal scroller with snap and the drive skips itself. Say so in the plan. **Reduced motion:** the native scroller at every width. **Checks:** first and last card centred in the start and end shots; no sideways page scroll on phones.

---

## 6. Edge-to-edge headline

Guessing a `vw` size fails because glyph widths vary per face and per word. `spanHeadline(el)` in `lib/page.js` sets each `[data-span-line]` to a 64 px test size, measures it, and scales it to the container; it measures again after `document.fonts.ready` and when the container width changes. Letter-spacing also trails the last glyph, so the helper leaves it out of the width and sets a matching negative end margin. In a grid or flex parent, give the column `minmax(0, 1fr)`. **No scripts:** the CSS size you set. **Checks:** both edges touch the container at every viewport; the web font loaded (the checker blocks otherwise).

## 7. Entrances with a no-JS safety net

`[data-enter]` elements start lowered and transparent only under `.js`. `entrances()` in `lib/page.js` adds `.entered` the first time each one is in view, watches content added later, shows everything at once under reduced motion or without an observer, and after three seconds shows anything still waiting. Scene content is driven by its scene, not by this. CSS is in the starter. A CSS-only option: `animation: rise 1ms linear both; animation-timeline: view(); animation-range: entry 0% entry 60%;` inside `@supports`. **Checks:** no invisible text in the reduced-motion and no-JS passes.

## 8. Ambient video hero

**Markup:** a poster `<img>` underneath; `<video muted playsinline loop preload="metadata" poster>` with WebM and MP4 sources and no `autoplay` attribute (the script decides); a visible pause button. Moving content that starts by itself and runs longer than five seconds must be pausable (WCAG 2.2.2).

```css
.js .hero video { opacity: 0; transition: opacity .8s var(--ease-out); }
.hero video.is-playing { opacity: 1; }        /* no black box on first paint */
```

**Drive:** `heroVideo(video, button)` plays only when allowed, reveals the video on `playing`, pauses it off screen, and leaves the poster under reduced motion or when `navigator.connection.saveData` is true (Chromium only; elsewhere absent). A short CSS entrance on the copy runs only under `prefers-reduced-motion: no-preference`.

**Readability:** choose footage with a calm area for the text, then shade behind the text alone with a soft local gradient; do not darken the whole video. **Phones:** support for `media` on video `<source>` has varied over the years, so do not rely on it for a portrait loop; use one loop whose calm area survives a centre crop, or choose the source in script before `load()`. **Checks:** the video became playable; first paint shows the poster; contrast where the text sits.
