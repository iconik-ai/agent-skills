---
name: scroll-driven-pages
description: Builds web pages where scrolling drives the motion, in plain HTML, CSS and JavaScript with no library. Covers a film scrubbed from an image sequence, layered parallax depth, pinned or sticky scenes, a horizontal scroll section, a line that draws on scroll, a width-fitting headline, calm entrances and an ambient video hero. Chooses CSS scroll-driven animations or one script loop, prepares frames and video with ffmpeg, handles phones, reduced motion and no JavaScript, keeps a performance budget, and proves it with screenshots taken all the way down the page. Also fixes janky or broken scroll effects and writes a complete prompt that an AI site builder can turn into the same page. Use for scroll animation, scrollytelling, scroll-driven pages, image sequence on scroll, play a video as I scroll, parallax, sticky scroll scenes, product pages that play as you scroll. Not for static pages, in-app UI transitions, canvas or WebGL games, or building 3D scenes.
license: MIT
---

> Published on [Iconik](https://www.iconikai.com/skills/scroll-driven-pages) (iconikai.com), version `1.1.0`. This folder is a mirror; for updates, version pinning and the scanned release, install from https://www.iconikai.com/skills/scroll-driven-pages.

# Scroll-driven pages

Your job: a page whose motion is caused by the visitor's own scrolling, then proof that it holds up on a phone, with reduced motion, and with scripts off. You write plain HTML, CSS and ES modules. Nothing here depends on a framework or on a scroll or animation library, and adding one is never the fix.

Work straight through from the request to a page you have run and checked. Make the basic decisions yourself, list them in two or three lines, and keep going. Stop to ask only for facts you cannot make up and the page cannot do without, such as the true name or street address of a real business. Do not make up figures for a real firm: no prices, ratings, client numbers or awards; put in a marked placeholder. A made-up demo brand is fine when the user wants a demo, as long as its copy says placeholder.

Report limits plainly. Screenshots you could not take or could not view mean the visual check did not happen; say so. Say when media is a stand-in, and name any fallback that replaced the planned technique.

## What is in the skill

| Path | Open it when |
|---|---|
| `references/engine.md` | picking CSS timelines or the script loop; pinning problems |
| `references/patterns.md` | building one of the eight patterns |
| `references/media-prep.md` | making frames, layers, loops, posters |
| `references/budgets.md` | sizing anything that downloads |
| `references/mobile-and-access.md` | phones, reduced motion, skip links, fallbacks (the one home for these rules) |
| `references/look.md` | no brand was given; copy and tokens |
| `references/checks.md` | running the checker and reading its shots |
| `references/portable-prompt.md` | the user wants a prompt, not a build |
| `templates/starter.html`, `templates/lib/*.js` | building from nothing (`math.js` holds the pure helpers and runs in Node too) |
| `examples/*.html` and `examples/README.md` | you want a finished page to adapt (film, depth into route, reel with a fitted headline) |
| `scripts/scroll-checkpoints.mjs` | every job, before hand-over |
| `scripts/frames.mjs`, `inline-page.mjs`, `pack-files.mjs` | frame sets, one-file delivery, prompt files |

## Start from an example

When the request matches one of the pages in `examples/`, start from it rather than the bare starter: a scroll film with holds and landing cards (`canvas-film.html`), a depth stack handing off into a drawn route (`depth-to-route.html`), or a sideways reel under a fitted headline (`reel-headline.html`). Copy the page and `templates/lib/` into the project, fix the import paths, then replace the copy, colours and drawn art. Each one already passes the checker, so a new failure points at your change. `examples/README.md` says what each one shows.

## 1. The scroll idea

Write a single concrete sentence about what scrolling does, before touching code: "scrolling carries the camera from the bakery door up to the loaf on the counter", "scrolling traces the ferry's course out to the island while the kilometres count up". When the request gives none, suggest one that suits the subject. No sentence means no page yet.

Give the page one main idea and keep everything else quiet around it. Scenes count by idea, not by section: a depth scene that hands off straight into a route that continues the same journey serves one sentence, so it is one moment. A scene serving a different idea is a second moment and needs ordinary sections between it and the first.

## 2. The plan block

Open your reply with these, a line each:
- audience, and the single action the page should win from them;
- three words for the mood;
- the scroll idea;
- pattern(s), from the list below;
- engine (CSS timelines, the script loop, or both) and why, per `references/engine.md`;
- where the code will live;
- media needed and its source.

Build a whole page unless only a hero or one section was requested. Leave out sections nobody asked for.

Patterns (details in `references/patterns.md`):
1. Scroll film: a frame sequence on a canvas, with holds.
2. Depth stack: one picture split into layers that move at different speeds.
3. Hand-off: the front layer brings the next section's colour with it.
4. Drawn path: SVG segments, a marker and a counter that stay in step.
5. Sideways reel: cards slide horizontally while the section is pinned.
6. Edge-to-edge headline: measured, never guessed.
7. Entrances with a no-JS safety net.
8. Ambient video hero: poster first, muted loop, pause button.

Where the code lives:
- **Nothing exists yet, or the user wants no tooling (the default).** `index.html`, an `assets/` folder, and the modules from `templates/lib/`. Browsers refuse module files over `file://`; serve the folder (`python3 -m http.server` inside it works) or run `node scripts/inline-page.mjs index.html` to get one file that opens from disk. Images and video load from disk either way.
- **An existing codebase.** Work in it, with its framework and its styling. The lib files are framework-free DOM code. Import the engine from one module so the app holds a single copy; register each scene in the component's mount hook and call the returned function on unmount; get elements through refs; write `el.style` directly instead of setting state each frame. App Router scenes in Next.js are client components; every lib file except `math.js` touches `window` on import, so load those only on the client. When the codebase already has its own frame loop or a smooth-scroll library, call `driveFrom()` and tick the engine from that loop, so only one loop runs.
- **A prompt instead of code.** `references/portable-prompt.md`.

Media sources, best first:
- footage, photos or renders the user supplies;
- media made with an image or video tool, when one is available, in a landscape and a portrait version, exactly what the pattern needs;
- labelled dummy media that says so in its alt text and file names (flat SVG layers, drawn frames, an ffmpeg test loop);
- if none of those, type alone.

A grey box where a picture should be is never acceptable. Every asset ships inside the project. Full-screen media gets a landscape and a portrait crop.

## 3. The scroll map, as data

Each pinned scene gets a small object in the code, one commented row per beat: the scene's length, and every beat as a start and end fraction of that scene's progress plus a line on what happens. Effects read their windows from it, so retiming a beat is a single-row edit.

```js
const FILM_MAP = {                        // scene height 420svh, set in CSS
  remap: [[0, 0], [0.16, 0.30], [0.30, 0.30],   // travel, then hold on step one
          [0.46, 0.62], [0.60, 0.62],            // travel, hold on step two
          [0.80, 1], [1, 1]],                    // travel, hold to the end
  beats: [{ from: 0.16, to: 0.30, step: 0 },
          { from: 0.46, to: 0.60, step: 1 },
          { from: 0.80, to: 1.00, step: 2 }],
};
markBeats(sceneEl, FILM_MAP.beats);       // writes data-beats for the checker
```

For a scene driven only by CSS, write `data-beats="0.1,0.3,0.5"` (beat middles) in the HTML yourself.

## 4. Static first, motion second

First make the page complete as HTML and CSS alone: every word in the DOM (a canvas never carries the only copy of text), proper headings, a still or poster for anything that moves, and every effect written in its final state (route drawn, marker at the end, counter at its total, layers at rest). Then add motion, switched on by the `js` class the first head script sets and switched off by `prefers-reduced-motion`. Built in that order, the no-script and reduced-motion versions come almost for free.

Copy has one home: the HTML in a plain page (scripts read it from the DOM), one content module in a component project. Colours and fonts sit in one token block.

## 5. Media

Follow `references/media-prep.md`. For a film, run `node scripts/frames.mjs clip.mp4 --out assets/film` from the page's folder: it writes both crops and a `manifest.json` whose paths already point from the page to the frames, and prints sizes and decoded memory. Hold every set against `references/budgets.md` before wiring it in.

## 6. Motion

Use the engine and pattern you chose. Phone layout, reduced motion, skip links and fallbacks belong to this step (`references/mobile-and-access.md`).

Always:
- the browser's own scrolling, untouched: nothing captures, snaps against the visitor or slows the page;
- a single frame loop for the page, idle when nothing is moving;
- only `transform` and `opacity` change per frame; `will-change` goes on moving layers alone;
- a property the loop writes carries no CSS transition;
- step labels change on step changes, not every frame;
- CSS scroll-timeline animations get a `1ms` duration (Firefox ignores them without one).

## 7. Check the whole length

```
node scripts/scroll-checkpoints.mjs index.html --all
```

It shoots first paint and then, on desktop and phone, every pinned scene's start, beat middles and end, plus spaced points elsewhere, again with reduced motion and with scripts off. Out come a contact sheet per pass, `report.json`, and exit code 1 if anything blocks. Open every shot, desktop before phone, and work through the questions in `references/checks.md`. Fix, then shoot once more. If something still blocks after that second round, stop and describe the problem and its cause.

With no Playwright or no browser, say the screenshot check could not run, review the code against the short list in `references/checks.md`, and hand the user the commands to run it. A visual check you did not do is never reported as done.

## 8. Hand-over

- File locations and the command to open the page (served folder or the single folded file).
- Three screenshots: the desktop hero, the desktop frame where the idea is strongest, one phone frame.
- One line naming the engine and patterns, with the reason.
- Results: passed, fixed, or not run and why, with the checker's budget figures.
- Fallbacks present: no scripts, no scroll-timeline support, frames failing, video blocked, slow connection.
- Before launch, swap out: dummy media, made-up facts and prices, forms with nothing behind them.

## Other jobs

- **Jank, or a scene that fails on phones.** Run the checker on both viewports first; changes come after. It names any ancestor whose overflow stops a pin and flags scenes whose pinned box does not change. Then go through the causes in `references/engine.md`, fix the biggest one, and show the same checkpoints from before and after the fix. A smooth-scroll library is not a fix.
- **Adding a section.** Keep the existing colours, fonts and loop, and give the section a single pattern.
- **A prompt for another builder.** Build and check here, then follow `references/portable-prompt.md`.

## Before you deliver

- [ ] Idea sentence and plan block present.
- [ ] Scroll map in code; beats marked.
- [ ] Complete with scripts off; all text in the DOM.
- [ ] Reduced motion: long scenes collapse, loops stay still, entrances finished.
- [ ] Skip link before each long scene; visible focus; real title.
- [ ] Portrait and landscape crops; no sideways scroll at any width.
- [ ] Budgets met, or the overrun stated.
- [ ] Checker run with `--all` and every shot opened, or the gap stated.
- [ ] Placeholders and dummy media listed for the user.
