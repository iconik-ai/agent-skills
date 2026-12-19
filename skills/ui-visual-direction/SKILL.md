---
name: ui-visual-direction
description: Gives a page, screen or component a visual direction drawn from its real subject and audience, not the usual generated look. Names the subject, audience and main job; reads any existing design system first; writes a one-minute design plan (named hex palette, one or two distinct typefaces with a scale, a layout sentence with a text sketch, principles); tests the plan for defaults and revises it; builds it with accessibility basics (contrast, focus, touch targets, reduced motion, phone width); then critiques and trims. Also rewrites interface copy so buttons, errors and empty states are plain and useful. Use when building a landing page, site, app screen, dashboard, portfolio or component, restyling or modernising an interface, or when asked to "make it look less generic", "give it personality", "design this page" or "make it look professional". Any front-end stack. Not for back-end work, pure logic changes or one-line CSS fixes.
license: MIT
---

> Published on [Iconik](https://www.iconikai.com/skills/ui-visual-direction) (iconikai.com), version `1.0.0`. This folder is a mirror; for updates, version pinning and the scanned release, install from https://www.iconikai.com/skills/ui-visual-direction.

# UI visual direction

Left alone, you produce the same few safe looks for every product. Your job here is to make choices that could only belong to this subject and this audience, write them down, check they are real decisions, build them well, and then cut what does not earn its place.

For a single component, keep the three lines in step 1, a two-colour and one-face plan and the self-check; skip the sketch.

The list of common generated looks, the blank plan layout and the full self-check are in `references/direction-checks.md`. Read it before writing the plan.

## 1. Pin down the subject

Before any visual choice, write three short lines:

- **Subject:** what the product or topic is.
- **Audience:** who will look at it, and in what state (rushed, curious, tired, expert).
- **Main job:** the one thing the page must get them to do or understand.

If the request does not say, propose a concrete answer for each and mark it as an assumption. In a conversation, offer the three lines for a quick yes or correction and continue if the user is happy. In an autonomous run, proceed and list the assumptions at delivery. Use anything you know about the user or project as a hint.

Then collect raw material from the subject's own world: its trade, materials, tools, places, vocabulary and the physical objects its users handle every day. Write five to eight such words. Your colours, type, shapes and imagery come from this list, not from your habits. A product for toddlers and a tool for bond traders must not end up looking like relatives.

## 2. Read what already exists

If there is a codebase, search before inventing:

- Design tokens, theme files, CSS variables, Tailwind config, brand colours, font imports, a component library.
- Existing patterns for spacing, radius, shadows and states.

An existing brand or system is a constraint. Work inside it unless the user asks for a rebrand. When restyling, list every piece of content and every function that must survive (fields, actions, links, states, messages) before you change anything, and check the list again at the end.

## 3. Write the design plan

No code yet. Keep the plan readable in under a minute:

- **Colour:** four to six colours. Each has a role name (for example "ground", "ink", "signal", "quiet line") and a hex value. Pick them from the subject's world, then check the pairs you will use for text against the contrast numbers below.
- **Type:** one or two families, each with a role. Two families must clearly differ in structure (a serif with a sans, a geometric with a humanist, a condensed display with a plain text face), never two similar sans faces. Give a scale: each step with size, weight and line height.
- **Layout:** one sentence naming the layout idea, plus a rough sketch of the key screen in plain characters. Sketch two options if the choice is not obvious and pick one. Say how content aligns and why.
- **Principles:** two to four lines on what will make this page unlike others of its kind, including the single element that carries the boldness.

## 4. Test the plan, then revise

Ask honestly: if a similar request came in for a different product, would this plan come out nearly the same? Every part that would is a default, not a decision. Replace it with something from the subject list in step 1.

Also compare the plan with the generated-looks list in the reference file. If a look on that list was asked for, keep it. If not, change it.

Write one line per revision: what changed and why. A plan with no revisions usually means the test was not done honestly. Only after this step do you write code.

## 5. Build it

Use the project's stack and components. Put the basics in quietly, without being asked:

- Works on a 360 px wide phone and on wide screens; no horizontal scroll.
- Visible keyboard focus on every interactive element, at least 3:1 against its surroundings.
- `prefers-reduced-motion` respected: self-playing motion stops or becomes an instant change.
- Contrast and touch targets meet the numbers below.
- Real or realistic content everywhere. Sample content is marked as sample in the critique note.
- Load fonts through the framework's own font loader where it has one.

### Design rules

- **Lead with what is most typical of the subject.** The first screen can be a line of type, a photo or illustration, a short animation, a working demo or an interactive moment, whichever shows the subject best. The stock hero (a huge figure, a small caption under it, a strip of metrics, a colour fade) is allowed only when it really is the best fit.
- **Type carries most of the personality.** Choose faces for this subject, not the ones you reach for every time. Set weight, width and letter spacing on purpose. When lettering is large enough to be a visual element, design its shape, not just its words.
- **Line length:** running text stays under about 80 characters per line (use `max-width` in `ch`). A serif body may run slightly longer than a sans and gets a little more line height.
- **Three type habits to drop:** picking out one word of a headline with italics, bold or colour; small labels set in capitals; little labels above content that does not need them.
- **Structure must mean something.** Borders, rules, numbers, dividers and small labels above headings must encode real information. Numbered markers (01, 02, 03) only for a true sequence such as steps or a timeline.
- **Motion is rare.** Self-playing motion is one composed moment: one entrance on first load, or one reveal. Not a fade-and-rise on every section and a hover lift on every card. Motion caused by the user (a panel opening, a save confirmed) is good when it makes the change visible.
- **Spend boldness once.** One memorable element; everything around it calm.
- **CSS hygiene:** give each spacing decision one owner. A section class and a component class that both set margins will fight, most often between sections. Prefer the parent setting gaps (`gap`, or a stack rule) and components having no outer margin. Keep selector specificity flat.

### Words in the interface

Generic copy makes a page look generic as surely as a generic palette.

- Decide what each screen must say before writing it. Every text element does one job.
- Use the words users think in: a clinic's receptionist "books a visit", not "creates an appointment record".
- Say plainly what a thing is or does. Clear beats clever; plain beats salesy.
- Buttons say what will happen ("Send invoice", not "OK" or "Submit"). Keep one name for one action from start to finish, and let the confirmation echo it ("Invoice sent").
- Errors state the problem and the way out, in the product's voice, with no apology and no vagueness ("Card expired. Use another card or update the expiry date.").
- Empty states say what to do next and offer the action.
- Sentence case, active voice, plain verbs, no filler, tone fitted to the audience.

### Numbers to meet

| Item | Value |
|---|---|
| Normal text contrast | at least 4.5:1 |
| Large text contrast (18 pt regular, about 24 px, or 14 pt bold, about 18.7 px) | at least 3:1 |
| UI component edges and focus indicators | at least 3:1 against adjacent colours |
| Touch targets | aim for 44 x 44 CSS px; never under 24 x 24 |
| Body text on the web | usually 16 px or larger |
| Body line height | about 1.4 to 1.6 |
| Running text line length | under about 80 characters |
| Web fonts | one or two families, only the weights used, `font-display: swap`, a sensible system fallback |

If the project cannot load external fonts, choose from system font stacks and say so in the plan. Compute contrast for every text and background pair you use rather than estimating; with no checker available, use the WCAG relative luminance formula and show the ratios.

## 6. Critique and trim

Look at the result. With a browser or screenshot tool, check phone and desktop widths, keyboard focus and reduced motion. Without one, read the markup and styles slowly as if seeing the page, and say the visual check was done by reading code.

1. Compare the build with the plan. Fix drift, or update the plan and say why.
2. Run the self-check below.
3. Remove at least one decorative thing that does not serve the subject (a gradient, a badge, a divider, a hover effect, a second accent). Name it in the critique note.
4. If you can keep notes between sessions, record the direction used (subject, palette roles, type pair, bold element) so the next project does not repeat it.

## Deliver

In this order:

1. **The design plan:** subject, audience and main job (assumptions marked); palette with role names and hex values; type roles and scale; layout sentence and sketch; principles. Then the revisions made after testing it, one line each.
2. **The built code.**
3. **Critique note,** a few lines: what was checked and how; what was removed in the trim; assumptions for the user to confirm; any self-check item you could not verify (for example, no screenshots possible).

## Self-check

Run this on your own work before delivering. The expanded version is in the reference file.

- [ ] Subject, audience and main job named.
- [ ] Nothing from the generated-looks list unless it was asked for.
- [ ] One or two typefaces, clearly different if two, with a real scale.
- [ ] Running text under about 80 characters per line.
- [ ] No single-word headline highlight, no capital mini-labels, no needless labels.
- [ ] Numbered markers only on real sequences.
- [ ] At most one self-playing motion moment; reduced motion handled.
- [ ] Contrast ratios and touch target sizes meet the table, checked not assumed.
- [ ] Visible focus on every interactive element.
- [ ] Works at phone width.
- [ ] No placeholder text; sample content labelled as sample.
- [ ] Button labels and confirmations match.
- [ ] Errors and empty states tell the user what to do.
- [ ] At least one decorative item removed in the trim.
- [ ] When restyling: every listed function and piece of content still present.

## When the user names a direction

Follow it exactly, even if it is on the generated-looks list. Then make subject-specific choices inside it: which faces, which colours within the brief, what the structure encodes. The accessibility numbers and the line length limit still apply; meet them inside the requested style rather than arguing the style away.

## Never

- Never write code before the plan exists and has been tested against the request.
- Never override an explicit direction from the user, or an existing brand system, without being asked.
- Never ship lorem ipsum, "Your Name", invented testimonials presented as real, or made-up statistics presented as fact.
- Never reuse the same direction for two different subjects in a row.
- Never trade accessibility for looks.
