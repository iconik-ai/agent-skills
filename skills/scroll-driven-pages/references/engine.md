# Choosing and running the engine

Two mechanisms can tie motion to scroll. Choose per effect and give the reason in the plan block.

## Decision table

| The effect needs | CSS scroll-driven animation | Script loop (`templates/lib/engine.js`) |
|---|---|---|
| Fade or scale as a section passes | yes | possible, not needed |
| Page progress bar | yes | possible |
| Simple parallax at fixed rates | yes | yes |
| An SVG line drawn segment by segment | yes | yes |
| Reel slide in a pinned section | yes for the slide; focus scaling is easier in script | yes |
| Choosing a frame from an image sequence | no | yes |
| Holds in a time remap | no | yes |
| Counters, text swaps, any logic | no, fixed keyframes only | yes |
| One curve steering many elements | awkward | yes |
| The same behaviour in every current browser | no (support below) | yes |

Mixing is normal: CSS for small ties, the loop for the main scene.

## CSS scroll-driven animations

A plain `@keyframes` animation whose clock is scroll position.

- `animation-timeline: scroll(root)`: the page's scroll position.
- `animation-timeline: view()`: the element's own trip through the viewport.
- `view-timeline: --name block;` on an element names a timeline its descendants can use.
- `animation-range` selects part of it (`entry`, `exit`, `cover`, `contain`, with percentages). On a scene taller than the viewport, `contain 0%` to `contain 100%` is exactly the stretch during which its sticky child is pinned.

Three rules that bite:
1. The `animation` shorthand sets `animation-timeline` back to `auto`. Write `animation-timeline` and `animation-range` after the shorthand.
2. Firefox applies a scroll-timeline animation only when it has a non-zero duration. Give every one `1ms`; with a scroll timeline the value plays no part in timing.
3. Support is recent. As of December 2026, compatibility data lists `animation-timeline` with `scroll()` and `view()` from Chrome and Edge 115, Safari 26 and Firefox 159; older versions ignore it and plenty of visitors still run them. Wrap every use in `@supports (animation-timeline: scroll())` (or `view()`) and make the unsupported case a finished static state, or let the script take over.

Gains: no script; `transform` and `opacity` animations can run off the main thread; nothing to clean up; they keep working with scripts disabled.

```css
.progress { display: none; }
@supports (animation-timeline: scroll()) {
  .progress { display: block; position: fixed; inset: 0 0 auto; height: 3px; transform-origin: 0 50%;
    animation: grow 1ms linear both; animation-timeline: scroll(root); }
  @keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
}
```

A pinned scene driven by CSS alone (write `data-beats` on the section by hand):

```css
@supports (animation-timeline: view()) {
  .trip { height: 400svh; view-timeline: --trip block; }
  .trip .pin { position: sticky; top: 0; height: 100svh; }
  .seg { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 1ms linear both; animation-timeline: --trip; }
  .s1 { animation-range: contain 0% contain 25%; }
  .s2 { animation-range: contain 25% contain 50%; }
  @keyframes draw { to { stroke-dashoffset: 0; } }
}
```

Outside `@supports`, the section is short, unpinned, and the line is drawn in full: the finished state.

## The script loop

`templates/lib/engine.js` runs one loop for the whole page.

- `addScene(el, render, options)` registers a scene and returns a function that removes it. `render(progress)` receives 0 to 1.
- No frame runs unless something asks: a scroll event, a resize, a new scene, or `invalidate(el)` (a frame arrived, for example). An idle page costs nothing.
- Pinned progress: the outer element is tall and its first child is `position: sticky; top: 0` at small-viewport height. Progress is (scroll offset minus the outer top) over (outer height minus the pinned child's height), clamped. Dividing by the child's height rather than `innerHeight` keeps the length steady while a phone's address bar moves.
- Positions are cached and re-measured on width change, rotation, load, font load and document resize. Inside a frame there is only arithmetic, then style writes.
- Off-screen scenes and scenes whose progress is unchanged are skipped.
- In `math.js`, free of DOM so tests and server code can import it: `clamp`; `mix` (linear blend); `phase(v, from, to)` (0 before a window, 1 after it, linear inside; beat windows are read with it); `ease.out`, `ease.inOut`, `ease.in`; `holdCurve`; `fetchPlan`. In `engine.js`: `stepper(fn)` (fires only when an index changes); `markBeats`; `driveFrom()` (hands the ticking to a loop the project already has).
- An optional `smooth` per scene eases toward the target; reduced motion forces it off. Keep it at 0 for frame films.

Inside one frame, take every measurement before writing any style. A read that follows a write makes the browser lay the page out again, once per read.

A property the loop sets every frame must have no CSS `transition`: each write restarts the transition and the element trails behind the scroll.

## Why a pin fails

- **An ancestor whose `overflow` is `hidden`, `auto` or `scroll`.** It becomes the sticky element's scroll container and the scene slides past. The safe way to stop sideways scrolling is `overflow-x: clip` on `html`, because clip does not create a scroll container. Never pair that with `overflow-x: hidden` on `body`: once `html` is not `visible`, the body's overflow no longer passes to the viewport, the body turns into a scroll container, and every sticky scene breaks. The checker reports this and names the ancestor.
- **`transform`, `filter`, `perspective` or `contain: paint` on an ancestor.** That ancestor becomes the containing block for `position: fixed` descendants, so a "fixed" overlay scrolls with it. Sticky follows the nearest scroll container instead, but an animated transformed ancestor still carries the pinned child along. Keep scenes out of transformed wrappers (page-transition wrappers are a common culprit).
- **Scene heights in `vh` or `dvh`.** See the unit table in `mobile-and-access.md`; scenes use `svh`.
- **A `nowrap` line or a `max-content` track inside an `auto` grid column.** The column grows and the page scrolls sideways. Use `grid-template-columns: minmax(0, 1fr)` (or `min-width: 0` on flex children).
- **Sizes not re-measured after resize or rotation,** or re-measured on every `resize` event while the address bar slides. The engine re-measures on width change and rotation only.
- **Two loops.** A smooth-scroll library that moves the page with transforms changes what `scrollY` means; keep one system. Libraries that keep native scrolling still fire `scroll` events and work with `driveFrom()`.
