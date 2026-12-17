# Direction checks

## Common generated looks

Use this as calibration. Each look is fine when the request asks for it. The problem is landing on it by default. If your plan matches one of these and nobody asked for it, change the parts that match.

1. **Warm paper and clay.** A cream or warm off-white page, a sharp high-contrast serif for headlines, and a terracotta, rust or clay accent.
2. **Dark with one shout.** A near-black page lit by a single loud accent, most often acid green, lime or vermilion.
3. **Newspaper costume.** Hairline rules everywhere, square corners on everything, dense multi-column text, used as decoration rather than because the content is editorial.
4. **The card kit.** Every piece of content in an identical rounded card, one radius on everything, the same faint grey shadow under each card, soft gradient washes in the background.
5. **Template trimmings** that show up whatever the subject:
   - letter-spaced capital labels above every heading;
   - meta text strung together with middle dots;
   - labels built as a word, a spaced long dash and a fragment;
   - off-black values such as `#0B0B0B` or `#111` used instead of a deliberately chosen dark;
   - small figures, tags and dates set in a monospace face for flavour;
   - an arrow attached to the end of every link and button.

Questions that catch a default:

- Could this palette be swapped onto a competitor's page without anyone noticing?
- Is the typeface pair one you would have picked before reading the request?
- Does any border, label or number on the page carry no information?
- Is the boldest element on the page the thing most typical of the subject?

## Blank plan layout

Copy this shape into your answer and fill it in. Keep it short.

```
Subject:
Audience:
Main job:
Assumptions:

Palette
  <role name>   #______
  <role name>   #______
  <role name>   #______
  <role name>   #______
  (up to two more)

Type
  <family>  role: ______
  <family>  role: ______   (optional second family, clearly different)
  Scale: <step name> <size>/<line height> <weight>, ...

Layout
  Idea: <one sentence>
  Alignment: <left / centred / mixed> because ______
  Sketch:
  +------------------------------+
  |                              |
  +------------------------------+

Principles
  - ______
  - Bold element: ______

Revisions after testing
  - Changed ______ to ______ because ______
```

## Contrast without a checker

Relative luminance of an sRGB colour: convert each channel to 0..1 (value / 255). For each channel c: if c <= 0.04045 then c / 12.92, else ((c + 0.055) / 1.055) ^ 2.4. Luminance L = 0.2126 R + 0.7152 G + 0.0722 B.

Contrast ratio = (L lighter + 0.05) / (L darker + 0.05).

Check every text colour on every background it sits on, including text on the accent colour, placeholder text in inputs, disabled-looking but still readable text, and the focus ring against both the element and the page.

## Expanded self-check

Subject and plan
- Subject, audience and main job are written down; assumptions are marked.
- The palette, type and bold element can each be traced to the subject list.
- The plan shows at least one revision with a reason.

Generated looks
- No item from the list above unless the request asked for it.

Type
- One or two families; if two, they differ in structure.
- A scale with sizes, weights and line heights is used consistently.
- Running text under about 80 characters per line at every breakpoint.
- No single-word highlight in headlines, no small capital labels, no needless labels above content.

Structure and motion
- Borders, rules, numbers and dividers encode information.
- Numbered markers only on true sequences.
- At most one self-playing motion moment; `prefers-reduced-motion` handled.
- Hover effects are not on every card.

Accessibility
- Text contrast 4.5:1 normal, 3:1 large; UI edges and focus indicators 3:1.
- Touch targets 44 x 44 CSS px where possible, never under 24 x 24.
- Visible focus on links, buttons, inputs, toggles, tabs and custom controls.
- Works at 360 px width without horizontal scrolling; tap targets do not crowd.
- Images that carry meaning have alternative text; decorative ones are hidden from assistive tech.

Words
- Labels use the user's vocabulary.
- Buttons say what will happen; confirmations echo the button.
- Each error names the problem and the step that fixes it.
- Empty states give a next step and the control to take it.
- No lorem ipsum, "Your Name", invented testimonials or statistics presented as fact.

CSS
- Each spacing decision has one owner; no section and component margins fighting.
- Fonts: only the weights used are loaded, with `font-display: swap` and a fallback stack.

Trim
- At least one decorative item removed and named in the critique note.
