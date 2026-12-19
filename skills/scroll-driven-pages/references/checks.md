# Checking the page

## Setup

Needs Node 18 or newer and Playwright. The checker tries, in order: `playwright` or `playwright-core` in the current project, the same in the global npm folder, then the folder named by `PLAYWRIGHT_CORE_PATH`. If a copy already exists anywhere on the machine (inside another tool's `node_modules`, for instance), point `PLAYWRIGHT_CORE_PATH` at it first. For the browser it prefers installed Chrome (real Chrome plays H.264; Playwright's own Chromium builds may not), then Playwright's Chromium, or whatever `CHROME_PATH` names.

Only when no copy exists, give the user these commands; install nothing yourself unless they ask:

```
npm install -D playwright-core          # in the project
npx playwright-core install chromium    # only if no Chrome is installed
```

The checker drives Chromium only. Give any CSS scroll-timeline effect one manual look in Firefox and Safari as well.

## Running it

```
node scripts/scroll-checkpoints.mjs index.html --all            # a file
node scripts/scroll-checkpoints.mjs dist --all                  # a build folder
node scripts/scroll-checkpoints.mjs http://localhost:5173 --all # a running dev server
```

Files and folders are served from a local port with byte ranges (video needs them) and an app-shell fallback for paths without an extension. Options: `--out DIR` (default `scroll-check`), `--viewports desktop,phone,narrow,tablet`, `--at 10,35,80` (extra checkpoints, percent of the scroll range), `--even N`, `--reduced-motion`, `--no-js`, `--all` (both extra passes), `--stuck R`, `--no-sheet`, `--root DIR` (serve a parent folder, for a page that imports files above its own folder, such as the pages in `examples/`).

Viewports: desktop 1440 x 900 (a common laptop size in CSS pixels); phone 390 x 844 at device pixel ratio 2 with touch (a common phone size; ratio 2 keeps shots small yet still exercises the canvas ratio cap); narrow 360 x 740; tablet 820 x 1180.

## What it does

1. Shoots first paint, at DOM ready and before load.
2. Finds pinned scenes: `data-scene` elements, or anything at least 1.5 screens tall with a sticky child, that actually pin in this mode. Beat middles come from `data-beats` (written by `markBeats`, or by hand for CSS-only scenes) and from `[data-beat]` children.
3. Checkpoints are every scene's start, beat middles and end, evenly spaced points across the rest of the page, and any `--at` points. It travels to each one an eighth of a screen per frame, so scroll-driven code sees the whole journey. With scripts off, animation frames never fire, so that pass steps from Node instead.
4. At each scene checkpoint it also shoots just the pinned box, with `position: fixed` elements hidden, and compares neighbouring box shots (scaled to at most 960 px wide; a pixel counts as changed when its colour moved by more than 40 in summed RGB). The changed shares are printed per scene.
5. Counts bytes on the wire per resource type from Chrome's own network events, so cancelled video range requests count too, and waits for the network to go quiet before totalling. Tested against files of known size: the totals matched to the kilobyte on repeated runs.
6. Writes the shots, a contact sheet per pass (`<pass>-sheet.png`) and `report.json`, prints a summary, and exits 1 when anything blocks.

**Stuck threshold.** A pair of box shots counts as changed above 0.0005 of its pixels (`--stuck`), about 650 pixels on a 1440 x 900 box, and a scene is stuck when fewer than half of its pairs change. Half, not one: the section before can still overlap the box at the scene's start, which once made a frozen route look alive on the phone. Because only the pinned box is compared and fixed overlays are hidden, a truly frozen scene measures 0, while a thin route line advancing one segment on a large screen still measures around 0.002. That gap is why the limit can sit this low without ignoring real failures. It is a rule of thumb: if a deliberately calm scene trips it, give it a visible change per beat rather than raising the limit.

**Blocking, most urgent first:** uncaught exceptions and console errors; failed requests and HTTP errors; a sticky element that slides while scroll is inside its scene (with any ancestor whose overflow causes it); sideways page scroll (with the elements reaching furthest right); a scene whose pinned box does not change; images with no pixels; videos that never became playable; a declared web font for the `h1` that never loaded; text still invisible in the reduced-motion or no-JS pass. That last check skips text under a sticky ancestor, because CSS scroll timelines keep such scenes moving without scripts.

**Notes:** files from other hosts; no background colour on `html` or `body`; no reduced-motion condition found; checkpoints the page would not reach; scenes without beats; budget figures (KB per type, numbered-frame requests, long animation frames where the browser exposes them, slow scroll steps).

## Looking at the shots

Start with the contact sheets, desktop and then phone, and open single shots wherever something looks wrong. Ask of each:

1. Inside a scene, did the picture move on from the previous shot?
2. On the phone especially, is the subject still in frame?
3. Is every visible line readable against what is behind it?
4. Does some shot catch each hold completely? Copy caught half faded means the beat window or the fade is off; or add `--at` points inside the window.
5. From a scene's end shot to the next shot, is the join clean, with no seam or blank band?
6. In the reduced-motion and no-JS shots, is every block visible and does the story still read?

Then a short pass against the plan and `look.md`: fix the few things a visitor would notice first.

## Reporting

State the checker result and the visual review result separately (passed, fixed, or not done and why), with the budget figures and the fallbacks present. If you could not view the images, the visual review was not done, whatever the checker said.

## Without a browser

Say so plainly, then check the code by hand and report what you checked:

- Scenes tall only under `.js`, pin `position: sticky; top: 0; height: 100svh`, no overflow or transform on any ancestor.
- `html { overflow-x: clip }`, and `body` without `overflow-x: hidden`.
- One loop, reads before writes, no transitions on loop-written properties.
- Beats marked on every scene; final states written in the HTML.
- Reduced-motion rules, skip links, alt text, `aria-hidden` on decoration.
- Every asset path present locally; sizes from `du -sh assets/*` against `budgets.md`.
