# A light default look, and the words

Use these only when there is no brand. The user's own brand or an existing design system always outranks them. Each default has its reason so you can judge when to drop it.

## Defaults

- **Background:** a decided tinted dark (for example a blue-grey near `#13232e`) or tinted light (a warm off-white near `#f4f1ea`), not pure black or white. Pure black makes bright footage look harsh at its edges and pure white glares around media; a tint ties the page to the subject.
- **Set it first:** the background colour goes on `html` in the first CSS rule of the first `<style>`, so nothing flashes white before the rest paints. The checker notes a root with no background.
- **One accent colour, on small working parts only:** the progress bar, the focus ring, the active step, the drawn line. Used sparingly, it shows the visitor where the action is.
- **Neutral cards:** one surface colour a step off the background. Media carries the richness; colour washes and per-card glows compete with it.
- **Type:** one family, two weights, set in the token block. A headline that fits the width does more than a second display face.
- **Easing:** `cubic-bezier(.2, .7, .2, 1)` for entrances (fast start, long soft landing, so content arrives without a bounce), 0.5 to 0.8 s; `ease-in-out` at about 0.2 s for state changes such as a button or a caption swap; inside scroll beats, `ease.inOut` for travel between holds and linear for anything the visitor scrubs directly.
- **Scroll per beat (rule of thumb):** about 40 to 60svh for a hold that carries one or two lines of copy, about 60svh per card in a reel, about 25svh for a pure transition. These assume a steady reading scroll; tune them by watching the beat shots and by scrolling it yourself.

## Never

- A different glow colour per card.
- Stacked frosted-glass panels.
- Blobs as the visual.
- A stock photo under a dark wash to rescue legibility.
- Two scroll libraries, or any scroll library added to fix jank.

## Words on the page

- Copy and tokens each have one home (SKILL.md step 4), so a rebrand touches two places.
- Prefer the concrete: a number with a unit, a named place, a promise someone can hold you to ("first sailing 06:40", "frames brazed by hand, 14 hours each").
- Button labels name the action: "Book a crossing", not "Learn more".
- Headlines short, broken where the thought breaks, one idea each.
- Facts about a real business that you were not given are placeholders, marked as such in the text ("(placeholder)") so neither the user nor a reviewer mistakes them for real.
