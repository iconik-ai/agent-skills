---
name: canvas-short-film
description: Makes a short animated film (story, explainer, poem, loop or title piece) drawn frame by frame by JavaScript on one HTML canvas, loading no images, video, fonts or libraries. Plans it like a director (a visual style and soundscape rooted in the subject, beat grid, shot list, one continuous world with a camera per shot, sound cue list, all stored as data in the page), builds a pure seeded drawFrame(n), adds optional Web Audio sound, and checks a contact sheet, stills, an asset audit, collisions, determinism and two visual reviews before rendering an MP4. Use when someone wants motion built purely from code, a canvas or JavaScript animation, a short, explainer or story with no asset files, an idea made into a small animated video, a hand-drawn feel, or a keepsake based on personal photos used only as reference. Moving type and faked depth count. Not for data charts, WebGL 3D scenes or animating an existing website's UI.
license: MIT
---

> Published on [Iconik](https://www.iconikai.com/skills/canvas-short-film) (iconikai.com), version `1.0.0`. This folder is a mirror; for updates, version pinning and the scanned release, install from https://www.iconikai.com/skills/canvas-short-film.

# Canvas short film

You direct and draw a short film in code. One HTML file, one canvas, one function that draws any frame from its number alone. Nothing is loaded. The file plays live in a browser and renders to MP4 frame by frame.

Carry the piece from request to finished film in one go; no approval stops along the way. Pick sensible defaults yourself and name the other options in your hand-over. The single reason to pause first is a request with no subject in it.

Be honest about limits: drawing quality varies a lot between models, and the visual checks need you to look at images. If you cannot view images, say the visual check was not done.

Files in this skill:
- `references/storyboard.md`: beat grid, section shapes, shot list columns, world staging, sound cue list, pace table.
- `references/forms.md`: story, explainer, poem, loop and interactive notes, plus continuity and causal storytelling.
- `references/techniques.md`: drawing techniques, craft rules, canvas pitfalls.
- `references/characters.md`: recurring characters, character sheets, characters from photos.
- `references/checks.md`: every automated and visual check, with pass criteria.
- `templates/film.html`: starter page with all helpers and a two-shot grey demo.
- `scripts/render.mjs`, `scripts/audit-assets.mjs`, `scripts/check-frames.mjs`: renderer and checks.

## 1. Infer the basics

Decide and state:
- **Form:** story, explainer, poem or ambient piece, loop, or interactive page.
- **Length:** 15 to 20 seconds unless told otherwise; longer only when the subject truly needs it.
- **Frame size:** 1920 x 1080 by default; 1080 x 1920 for vertical. Width and height must be even for H.264.
- **Frame rate:** 30 by default.
- **Language:** on-screen words in the language of the request; two languages only when asked or clearly needed.

## 2. Draw the style and sound out of the subject

Write a few sentences: what the film shows, its visual style, its sound, and why these suit this subject and audience.

Start from what the subject is physically made of (paper, steel, water, fabric, light, wood, skin, smoke) and choose line, colour and background to match. Do not carry over the style of your last film; unrelated subjects should look unrelated. If the user names another creator's work as a model, borrow its methods, never its characters, plot or framing.

### The look every agent makes, and how to avoid it

Left alone, agents keep making one film: a dark navy or black ground; one little glowing label or emblem parked dead centre; specks drifting about; a running timer tucked in a corner. Avoid each unless the subject demands it:
- **Ground and palette come from the subject.** Dark with neon glow suits only things that really happen at night or inside a screen.
- **Make the subject big, by numbers.** A title word spans about 60 to 70 percent of frame width. Mixed-case letters average about 0.55 of the font size in width, so font size ≈ 0.65 x frame width / (0.55 x letter count). For a 7-letter word at 1920 wide: 0.65 x 1920 / 3.85 ≈ 324 px. The hero, at its biggest moment, should stand roughly 65 percent as tall as the frame.
- **No interface clutter or placeholders:** no shot counters, timecodes, section labels, progress bars, "your name here" or dummy text. If nobody gave you a name to show, let the last image carry the thought instead of a made-up credit. A gauge or counter drawn as part of the world (for example in an explainer) is content, not clutter.
- **Something happens to the subject.** A glow fading in or particles drifting is not an event. Build, fold, fill, light, pour, type, break or transform the subject.
- Never credit the AI model or the software on screen as the maker.

## 3. Write the storyboard as data, before drawing code

Put it in the page as a JavaScript object. Scenes, camera and audio all read it, which keeps picture and sound in step. Details and column definitions are in `references/storyboard.md`.

- **Beat grid:** a tempo chosen for the mood, and a section shape: rising (set-up, climb, peak, drop, payoff) for comedy and reveals; even (one slowly evolving texture) for ambient pieces and lullabies; stepwise (one motif per step, with pauses) for explainers; theme and return for stories. Cuts and actions land on beats or half beats. Leave half a beat of quiet before the payoff.
- **Shot list:** a table where each shot gets its start and end in beats, framing, camera move, action, positions, the beat the action lands on, its sound, and the transition out.
- **One continuous world** for stories and explainers: every character and prop has a position and pose as a function of global time; each shot is only a camera on that world, so cuts cannot break continuity. Title pieces and showreels may cut between separate worlds, linked by a shared rhythm and one recurring motif.
- **Sound cue list:** every visible action that needs a sound, with its time in seconds and a sound name. The picture triggers the action; the soundtrack plays from the same list.

How long a shot usually holds:

| Seconds per shot | Suits | Note |
|---|---|---|
| 5 to 10 | quiet pieces: poems, lullabies, ambient loops | join shots with slow dissolves |
| 3 to 6 | teaching pieces | give each shot exactly one point |
| 2 to 5 | narratives | vary within the range to breathe |
| 1 to 3 | jokes, hype, promos | cut on the beat |

## 4. Build the page

Start from `templates/film.html`. Replace the demo, keep the helpers you need.

- One HTML file, one canvas, and `drawFrame(n)` that draws frame `n` completely from `n` alone.
- No state carried between frames, no CSS animation, no physics that accumulates, no `Math.random`, no clock. Use the seeded generator and hash helpers. Caches are fine only if they never depend on which frame came before (a paper texture built once from a fixed seed is fine).
- Expose `window.film = { width, height, fps, frameCount, drawFrame, cuts, soundtrack, regions, loop }`. `cuts` (seconds), `soundtrack(audioCtx, when)` and `regions()` are optional but the checks use them.
- With `?render=1` in the URL, skip the preview loop and controls.
- When opened directly, play a live preview with a scrubber (slider, arrow keys step one frame, shift steps one second) and a button that starts sound, since browsers block autoplay audio.
- Register every caption and key object's screen rectangle each frame, and place text with the free-spot finder.
- Write facts shown on screen with a nameable source, and list sources in a `sources.md` beside the film.

Sound is optional: synthesise it with the Web Audio API from the tempo, sections and cue list, with no files. The renderer runs `soundtrack` on an offline audio context, writes a WAV and muxes it in. Without a soundtrack function the MP4 is silent; say so.

Read `references/techniques.md` before drawing, and `references/characters.md` whenever a character returns in later shots or is based on photos. For a recurring character, draw and check a character sheet before any scene.

## 5. Check, fix, then render

Run the checks in `references/checks.md`. In short:

With Node 18+, a Chromium, `playwright-core` in the project folder and ffmpeg:
1. `node scripts/render.mjs film.html --sheet` (one frame per second, nudged off cuts) and `--stills` at the key moment of every shot.
2. `node scripts/audit-assets.mjs film.html`: static scan plus headless network log; both must be empty.
3. `node scripts/check-frames.mjs film.html --all`: text collisions every 0.1 s, determinism, and the loop seam.
4. If there is sound: cuts and sound cues land on beats (compare the storyboard, the cue list and `cuts.json`).

By eye, at least two rounds: storyboard match per shot, a director's review of a two-frames-per-second contact sheet (`--sheet --every 0.5`), then the detail list.

Fix by re-drawing only the frames that changed: `node scripts/render.mjs film.html --mp4 --frames A-B` reuses the cached frames and re-encodes. After changing shared code, timing or size, add `--fresh`.

Then render the MP4: `node scripts/render.mjs film.html --mp4`.

**Without Node or ffmpeg:** deliver the HTML with its built-in scrubber so the user can check frames, and explain in-browser recording through the canvas capture stream, noting that it records in real time and may drop frames, unlike a frame-by-frame render. Say which automated checks could not run and do the asset scan by reading the file.

Requirements to state when rendering: Node 18 or newer, ffmpeg, Chrome or a Playwright Chromium, and `npm install playwright-core` in the user's project folder.

## 6. Deliver

- Files: the MP4 (if rendered), the HTML (plays in any browser), `storyboard.md` (a readable copy of the storyboard so the user can name the shot to change), and `sources.md` if facts appear.
- One line each on form, length, style and sound.
- Check results: passed; failed and fixed; or not done, and why.
- One or two offered changes: another look, a different length, different sound.

## Self-check

- [ ] Form, length, size (even sides) and frame rate stated.
- [ ] The style and sound note explains each choice through the subject; no default dark-glow film.
- [ ] Subject sized by numbers; at its biggest, the hero stands about 65 percent as tall as the frame.
- [ ] Something happens to the subject.
- [ ] Storyboard, shot list and cue list live in the page as data.
- [ ] `drawFrame(n)` pure: no clock, no unseeded randomness, no carried state.
- [ ] Nothing loaded or embedded; audit passed or done by reading.
- [ ] No text collisions; every glyph renders.
- [ ] Loop seam checked (loops only).
- [ ] Two visual review rounds done, or stated as impossible.
- [ ] No placeholders, counters or invented credits.
- [ ] Facts sourced; personal photos kept local.

## Never

- Never load or embed an external asset in the film file.
- Never use the clock or unseeded randomness in drawing.
- Never upload, embed or publish a user's personal photos.
- Never copy someone else's characters, story or compositions.
- Never claim the visual check was done when you could not view images.
