# Phones, reduced motion, accessibility and fallbacks

## Viewport units

| Unit | Means | Use it for |
|---|---|---|
| `svh` | height with the browser's toolbars shown (the small viewport) | scene heights and the pinned child, so the scroll length never changes mid-scroll |
| `lvh` (and plain `vh` on phones) | height with toolbars hidden (the large viewport) | rarely; content sized this way is cut off while toolbars show |
| `dvh` | the current height, changing as toolbars move | a full-screen child that should always fill exactly what is visible, never a scene length |

With an `svh` pin, a strip of the next section can show below the pinned child while the toolbar is hidden. Give scenes a background that matches the pin so the strip reads as part of it.

## Address bar and momentum

- On phones the address bar slides away while scrolling, firing `resize` events and changing the visible height. Recomputing layout on each of these causes jumps. The engine recomputes on width change and orientation change only, debounced, and measures scene length against the pinned child.
- Momentum scrolling keeps moving after the finger lifts; scroll events keep coming, so scenes keep updating. Never fight it (no snapping, no `preventDefault` on touch moves).
- Pointer-only effects (hover tilts, cursor followers) go inside `@media (hover: hover)` so touch devices never get a stuck hover state.

## Lighter media for phones

The portrait frame set (sizes in `budgets.md`), portrait layer art on its own 9:16 canvas, and one hero loop whose calm area survives a centre crop.

## Autoplay on phones

Inline video autoplays on phones only when muted and marked `playsinline`. Power-saving modes can still block playback, and `play()` then rejects. The poster must stand on its own as the hero; the pause button becomes a play button.

## Test widths

Run the checker with `--viewports narrow,phone,tablet,desktop` (sizes and reasons in `checks.md`); no sideways scroll at any of them. It cannot reproduce a real address bar or touch momentum, so suggest one look on a real phone when the main scene is pinned.

## Reduced motion

People turn this setting on because large or unexpected motion makes them unwell or distracts them. Design for it:

| Element | Under reduced motion | Why |
|---|---|---|
| Smoothing (`smooth` option) | off | eased lag is motion the visitor did not cause |
| Short scroll-tied effects (progress bar, small parallax) | may stay | the visitor drives them directly and they stop when scrolling stops |
| Long pinned scenes (film, depth stack, reel) | collapse to a static version: key frames or layers as stills with their copy, normal height | hundreds of screen-heights of motion is exactly what the setting asks to avoid; the story must still be told |
| Ambient loops | not started; poster shown | continuous motion the visitor did not start |
| Entrances | final state at once | no movement needed to read content |

The starter and the lib files do all of this; the checker's `--reduced-motion` pass shows the result.

## Accessibility

- A skip link before each long pinned scene, pointing to the section after it (with `tabindex="-1"` on the target), so keyboard users are not forced through hundreds of screen-heights. Hide it off-screen and make it `position: fixed` when focused; with `position: absolute` and a `top`, a second skip link further down would appear at the top of the document, out of view:

```css
.skip { position: absolute; left: -999rem; }
.skip:focus { position: fixed; left: 1rem; top: 1rem; z-index: 30; }
```
- All meaningful text in the DOM. Canvases and decorative layers carry `aria-hidden="true"`; pictures that carry content get real alt text; each scene section gets an `aria-label`.
- Live text: counters that change every frame are `aria-hidden`; a caption that changes a few times may use `aria-live="polite"`.
- No flashing more than three times in any one second (WCAG 2.3.1). Fast scrubbing through a film with hard light changes can do this; check films with strobing light.
- Visible focus (`:focus-visible` outline in the accent colour), a real page title, real headings in order.
- Contrast checked over the media at the points where text sits, using the shots: 4.5:1 for body text and 3:1 for large text (WCAG 1.4.3). If it fails, move the text to a calmer area or add a local shade behind the text only.

## Honest fallbacks

Write each effect's final state into the HTML and CSS: the route fully drawn with its marker at the end and the counter at its total, layers at rest, cards in a plain list. Scripts then move things away from that state on their first frame. No-JS and reduced motion are right by construction, and nothing depends on a script having run.

| Failure | What the visitor gets |
|---|---|
| No JavaScript | the static story: every section visible, scenes normal height, stills with copy, routes fully drawn, poster instead of video |
| No CSS scroll-timeline support | the finished static state of each CSS-driven effect (or the script path, if the page has one) |
| Frames fail to load | the stills and the loading cover's lift timer; the canvas shows the nearest frame that did load, never a blank |
| Video cannot autoplay | the poster stays; the button offers play |
| Very slow connection | the loading cover lifts after its time limit (4 s by default) over the first frame available |
| Reduced motion | as in the table above |

List the fallbacks that exist in the delivery message.
