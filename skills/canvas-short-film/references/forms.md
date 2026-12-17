# Forms

## Story

- Open with a title beat of 2 to 4 seconds.
- The middle shifts something: a want meets an obstacle, a state changes.
- Finish on a moment that resolves and then stays still.
- It may have no words at all.
- One concrete personal detail (a chipped mug, a particular hat) is worth more than broad description.

## Explainer

- Open on the question, not the answer.
- One step of the mechanism per scene.
- Show cause and effect: things fill, fall, split, join, count up. Do not rely on labels.
- A gauge, meter or tally drawn into the world and carried from scene to scene ties the steps together. It is content, not interface clutter.
- Close on one sentence that sums up the chain.
- Back each on-screen fact with a source you can name, and list it in `sources.md`.

## Poem or ambient piece

- No story. One feeling, and two or three images that turn into one another.
- Little or no text.
- Long dissolves, slow camera, an even section shape.

## Loop

- Build every motion from functions that are periodic in the loop length L: `sin(2π t / L)`, noise sampled on a circle (`noise2(cos(2π t / L) * r, sin(2π t / L) * r)`), positions taken modulo L.
- Wobble refresh, camera drift and light must also be periodic, or they will jump at the seam. The template wraps the wobble when `IS_LOOP` is true; choose a frame count divisible by the wobble step (4).
- Check the seam: the frame that would follow the last (frame `frameCount`) must equal frame 0, which means the last frame flows into the first without a repeated frame. `check-frames.mjs --loop` does this.
- Set `loop: true` in `window.film` so the preview wraps.

## Interactive page

- Same pure drawing function. Map hover, drag or click to a time or a parameter, then call the drawing function.
- Deliver as HTML; render an MP4 only if asked, using a scripted path through the interaction.

## Continuity across cuts

- Carry something over each cut: an object on both sides, or a push into a detail that opens the next scene.
- Keep screen direction: a character exiting right enters the next shot from the left.
- What is held stays held. Light and time of day stay consistent unless the change is the point.

## Causal storytelling

- Each beat is caused by the one before it.
- A metaphor must be drawn into the picture, not explained by a label.
- A punchline gets a reveal shot and then a reaction shot, cut on a beat.
