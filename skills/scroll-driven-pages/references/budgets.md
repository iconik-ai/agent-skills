# Performance budgets

Starting budgets, each with its reason so you can move it when a page needs to. Report any overrun in the delivery message.

Reference link: a slow mobile connection of about 1.6 Mbit/s down with 150 ms round trips (the "slow 4G" profile lab tools use). At that rate 100 KB takes about half a second.

| Budget | Starting value | Reason |
|---|---|---|
| Weight before the main scene runs (HTML, CSS, JS, fonts, hero poster) | 500 KB or less | about 2.5 s on slow 4G, while the visitor reads the hero |
| First paint | heading, intro text, and a poster or still | a spinner or empty box says nothing about the page |
| Landscape frame set | 8 MB or less | about 40 s in full on slow 4G; loading coarse to fine makes the film usable after the first nine frames (about 250 KB, under 2 s) and fills in while the visitor reads |
| Landscape frame | about 20 to 40 KB at 1536 px, quality 68 | 28 KB average in a measured example (a synthetic 14 s clip); real footage varies with detail, so read what `frames.mjs` prints |
| Portrait frame set | 3 MB or less | phones have the slowest links and the least memory |
| Measured: rendered 3D film | landscape 200 frames, 7.4 MB, 38 KB average, 77 KB largest; portrait 134 frames at 640 px quality 40, 2.9 MB | a dark studio product render (see `media-prep.md`); the portrait set only fitted after dropping to 640 px and quality 40 |
| Decoded frames held at once on a phone | about 100 MB (rule of thumb) | a decoded frame is width x height x 4 bytes: 768 x 1364 is 4 MB, so 100 MB is about 25 frames; keep frames as image elements, whose decoded pixels the browser may drop, not as bitmaps |
| Canvas backing store | CSS size x device pixel ratio, capped at 2 | ratio 3 more than doubles memory for no visible gain on video frames |
| Hero loop, per format | 1.5 MB or less, 6 to 10 s, 1280 px, silent | it competes with the first screen; about 7.5 s on slow 4G, so the poster must work alone |
| Script time per frame in the scroll loop | 4 ms or less (rule of thumb) | a frame is 16.7 ms at 60 Hz and 8.3 ms at 120 Hz; style, layout, paint and compositing need the rest |
| Long frames during scroll | none over 50 ms | the threshold the browser's long animation frame reporting uses; above it a hitch is visible |

Rules:
- Two heavy scenes (frame film, WebGL, layered stack) never share a screenful; put ordinary sections between them.
- Per-frame motion uses `transform` and `opacity` only, which composite without new layout.
- `will-change: transform` on moving layers only, never whole sections; each promoted layer costs memory.
- Lazy-load below the first scene: `loading="lazy"` on images, `preload="none"` or `"metadata"` on later videos.
- Self-host every file; a slow outside host becomes the page's slowest part.

The checker's per-pass figures (bytes by type, frame requests, long frames, slow steps) come from a headless desktop machine, which is kinder than a mid-range phone. A clean timing result means "nothing obvious", not proof.
