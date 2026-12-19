---
name: variant-studio
description: Explore several design directions for a screen or component, built from the project's own shadcn/ui components and Tailwind tokens, compare them side by side in the browser, then implement the chosen one with real components. Starts from the user story and its pain points. Use when asked to "show me design options", "create variations", "explore designs", "redesign this page", "try a few layouts", or before building any new UI where the look is not settled.
---

> Published on [Iconik](https://www.iconikai.com/skills/variant-studio) (iconikai.com), version `1.0.4`. This folder is a mirror; for updates, version pinning and the scanned release, install from https://www.iconikai.com/skills/variant-studio.

# Variant Studio

Design from the user's pain: write the user story and its pain points, generate 3 directions
that solve them, let the user pick, then build the winner properly. Every variant uses what
the project already has (its shadcn components, Tailwind tokens, icons), so the chosen one can
be shipped without a redesign.

Follow the steps in order. Read a reference file when its step says so.

## 1. Read the project (never skip)

1. **shadcn:** if `components.json` exists, run `npx shadcn@latest info --json` (or read
   `components.json`) for: framework, Tailwind version, aliases, base library, icon library,
   installed components. If there is no `components.json`, the project does not use shadcn:
   say so and design with plain Tailwind and its existing components.
2. **Tailwind version:** v4 keeps tokens in CSS (`@theme`); v3 in `tailwind.config.*`. Read
   whichever exists, plus the CSS that defines the colour variables (often `globals.css` or a
   tokens file). Note the brand colours, radius and fonts.
3. **What already exists:** search the app for components that already do the job (a dialog,
   picker, card, list, empty state). Reuse before you build: a variant may rearrange them, never
   replace one with a look-alike.
4. **House rules:** read `DESIGN.md`, `CLAUDE.md` or `AGENTS.md` if present, and follow them.

## 2. User story and pain points (before any design)

Fill in what you can from step 1, then ask only for what is missing, in one message (at most two
rounds; then proceed with stated assumptions):

```
User story: As a <who>, I want to <job>, so that <outcome>.
Pain points:
P1) <what goes wrong or slows them down today, one line>
P2) ...
P3) ...
Success: <how we know the screen solved it>
```

Draft 3 to 5 pain points from the current screen, the code and the story. Each is one concrete
line about the user, not the UI ("can't tell which agent is connected", not "needs a badge").
Rank them; P1 matters most. Note edge cases (long names, empty, error, mobile). Ask how many
variants (default 3, at most 6). Confirm the story and pain points before concepts.

## 3. Concepts

Read `references/ux-principles.md` first. Then write one line per direction, lettered, each
naming the pain points it solves best:

```
A) "Name": what it looks like. Solves P1, P2.
B) ...
C) ...
```

Make them genuinely different. Keep the project's tokens and fonts; vary layout, density,
hierarchy and composition. If two could swap headlines unnoticed, rework the weaker one.
Confirm the list with the user before building.

## 4. Build the variants

Read `references/shadcn-tailwind.md` first. Then:

- Copy `templates/board.html` into a scratch folder (outside the source tree, for example
  `.variant-studio/<screen>-<date>/board.html`; add it to `.gitignore`).
- Pick the board layout by size, on `<body data-layout="...">`:
  - `grid` for **small UI** (a button, card, form, dialog, menu, one component): variants side by
    side, so differences show at a glance.
  - `tabs` for **large UI** (a whole page, screen, dashboard or landing section): a tab bar on top
    lists the variants, and the chosen one shows full width below. Arrow keys switch tabs.
  The board's layout button lets the user switch for a second look. Set the mode by changing only
  that `<body>` attribute; never edit the template's layout CSS or script.
- Fill one `<section data-variant>` per concept with real content (no lorem ipsum), using the
  project's colour variables pasted into the board's `:root` and `.dark` blocks, and markup that
  mirrors the shadcn components you will use (class names from the installed components).
- Each variant shows the main state plus one edge state (empty or error) and works at mobile
  width. Give each a caption: its name, the pain points it solves, the components it uses, what
  it trades off.
- Open the board (`open` on macOS, `xdg-open` on Linux) and tell the user the path.

## 5. Choose

Ask which variant wins and what to change. The board's "Submit feedback" button at the bottom (or
"Copy feedback" at the top) copies JSON the user can paste. Summarise what you understood
(preferred variant, changes) and confirm. Check the winner against every pain point; say which
ones it leaves open. Iterate at most twice: rebuild only the chosen direction with the
feedback, or remix parts of two.

## 6. Implement

- Add missing shadcn components with the CLI (`npx shadcn@latest add <name>`), never by hand.
- Compose from the components; style variants with props (`variant`, `size`) or `cva`, not one-off
  class piles. Raw Tailwind is for layout and spacing.
- Colours only through the theme variables (`bg-primary`, `text-muted-foreground`, ...). No
  hard-coded hex. Dark mode comes from the variables.
- Icons from the project's icon library, before the label, sized to the text. Icon-only buttons
  get an `aria-label`.
- Accessibility: real buttons and links, visible focus, labels on inputs, 44px touch targets,
  contrast that passes AA.
- Mobile first: base classes for small screens, `sm:`/`md:`/`lg:` to grow.

## 7. Check

Run the project's typecheck and lint. Open the page in a browser at desktop and mobile widths,
in light and dark, and compare with the chosen variant. Report what you checked, which pain
points are solved, and anything you could not check.
