# Checks

Run automated checks first, then at least two rounds by eye. Fix, re-draw only the affected frames, and check again. Report each check as passed, failed and fixed, or not done (with the reason).

## Setup

In the user's project folder (not inside the skill folder):

```
npm install playwright-core
npx playwright-core install chromium     # or set CHROME_PATH to an installed Chrome
```

Plus ffmpeg on PATH for MP4 output, and Node 18 or newer.

## Automated

| Check | Command | Pass when |
|---|---|---|
| Contact sheet, 1 per second | `node scripts/render.mjs film.html --sheet` | every tile shows a readable scene; no unintended blank tiles |
| Stills at named moments | `node scripts/render.mjs film.html --stills 1.2s,3.5s,75` | each still matches its storyboard row |
| Asset audit | `node scripts/audit-assets.mjs film.html` | static scan clean and zero network requests |
| Text collisions | `node scripts/check-frames.mjs film.html` | no text over text, no text partly over a key object, no text off frame, sampled every 0.1 s |
| Determinism | `node scripts/check-frames.mjs film.html --determinism` | the same frame drawn in a different order gives identical pixels |
| Loop seam | `node scripts/check-frames.mjs film.html --loop` (skipped automatically under `--all` when `loop` is not true) | frame after the last equals frame 0 |
| Sync (if sound) | compare `SFX_CUES`, the shot list and `out/<name>.cuts.json` | every cut and cue lands on a beat or half beat (within one frame) |
| Output | `ffprobe out/<name>.mp4` | expected duration, size, frame rate; audio stream present if there is sound |

Notes:
- The sheet nudges samples away from cut points so a transition frame is not mistaken for a blank one.
- `--every 0.5` gives the two-frames-per-second sheet for the director's review.
- Text fully inside an object (a caption on a drawn screen or sign) is allowed by the collision rule.
- A static audit finding inside a comment still fails: remove the comment rather than argue with the scanner.

## By eye: round 1, storyboard match

For every shot, grab a still at its key moment (the beat its action lands on). Compare with that shot's row:
- Right place: positions and framing as planned.
- Right action: the verb is visible.
- Cause visible: you can see why this happens, from the previous beat.

## By eye: round 2, director's review

On the two-frames-per-second sheet:
- Pace fits the form (see the pace table).
- Framing varies: wide, medium and close all present; at least one move toward or away.
- Each shot keeps moving in some way; no frozen stretches.
- Every action has its sound (check against the cue list).
- Would the intended viewers find this style right, and does it feel built from the subject's own stuff?
- It does not look like your previous film.
- None of the agent-default looks: dark ground with halo, drifting specks, corner counters, centred tiny subject.

## Detail list

- [ ] No unintended blank frames.
- [ ] Each scene readable from its thumbnail within a second.
- [ ] Text fits its box; every glyph renders (no boxes or substitutions).
- [ ] Typed labels grow with their text.
- [ ] Shapes read as what they are.
- [ ] Nothing floats unless meant to.
- [ ] Draw order right; faces not hidden.
- [ ] Recurring characters consistent across scenes.
- [ ] Figures separate from the ground in value.
- [ ] Endings hold still.
- [ ] Loop seam matches (loops).
- [ ] Facts sourced in `sources.md`.
- [ ] Personal photos and material kept local.

## Without Node or ffmpeg

- Deliver the HTML with its scrubber: slider, arrow keys for one frame, shift plus arrow for one second, a play-with-sound button.
- Do the asset audit by reading the file against the static rules in `scripts/audit-assets.mjs`.
- Explain recording in the browser with the canvas capture stream and a media recorder: it records in real time, can drop frames on a busy machine, and is not identical to a frame-by-frame render.
- List the automated checks that could not run.

## If you cannot view images

Say plainly that the visual rounds were not done. Still run every automated check you can, and describe what the user should look for on the contact sheet.
