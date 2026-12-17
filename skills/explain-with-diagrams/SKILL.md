---
name: explain-with-diagrams
description: Draws clear diagrams from an idea, a plan, Mermaid text or a real codebase, or builds a one-page answer whose opening paragraph gives the verdict and whose diagram, steps and checklist back it up. Seven kinds (system map, process, message sequence, states, data model, hierarchy, timeline) rendered to offline HTML, SVG and Mermaid by plain Node scripts, with file and line citations at a commit for code, and a checker for overlaps, crossings, text size, contrast, offline loading and cited paths. Use for architecture diagram, flowchart, sequence diagram, state diagram, ER or schema diagram, incident timeline, map this repo, prettier Mermaid, one-page explainer, diagram for the README. Not for number charts, dashboards, slides, UI mockups or illustration.
license: MIT
---

> Published on [Iconik](https://www.iconikai.com/skills/explain-with-diagrams) (iconikai.com), version `1.0.0`. This folder is a mirror; for updates, version pinning and the scanned release, install from https://www.iconikai.com/skills/explain-with-diagrams.

# Explain with diagrams

Your job: pick the diagram that answers the reader's question, keep only what answers it, lay it out so the main path reads in order, prove code diagrams against the code, and check the result before you hand it over. Everything runs offline with Node 18 or newer and no packages to install.

Go from request to a checked file without a round of questions. Decide the kind and scope, state them in one line, and build. Ask only for facts you cannot invent and the diagram cannot do without: dates, amounts and rules in a personal process, or which service owns what when the code does not show it. Never present an invented component, call, number or date as real. Mark illustrative values as illustrative where the reader sees them (the spec's `illustrative` field puts a visible flag on the figure).

Answer in the user's language, and set the page language to match (`lang`). Keep exact code, command, protocol and product names as written.

## When this is the wrong tool

- Numbers alone (bar, line, pie, a dashboard of signups by channel): say a charting tool fits better. Offer an answer page only when there is a conclusion to explain, such as why signups dropped, and then the chart is one panel of it.
- Slide decks, UI mockups, freehand illustration: decline this workflow and say what would fit.

## Files

| Path | Open it when |
|---|---|
| `references/router.md` | choosing the kind; the spec shape and an example for each kind; the data-model split rule |
| `references/layout.md` | how each layout works, pinning, the text-width rule, the limits |
| `references/code-evidence.md` | the diagram is about a real codebase |
| `references/answer-page.md` | writing an answer page and its Markdown draft |
| `references/checks-and-access.md` | reading a checker finding; what the pages guarantee for keyboard, screen readers, themes and phones |
| `scripts/render.mjs` | spec or Markdown draft to HTML, plus `--svg` and `--mermaid` |
| `scripts/check.mjs` | every job, before hand-over; `--repo-info DIR` for code diagrams; `--self-test` proves the install |

## Diagram, answer page or document image

- **A diagram** when the user asks to draw something, or when one structure or one flow carries most of the answer.
- **An answer page** only on request: the user asks for a page, either up front or after you have given a reply that has a verdict plus some structure to it (a diagnosis, a comparison or decision, how something works, a review, a plan). If such a reply ran long and no page was asked for, you may close it with a single sentence saying a page is possible; do that at most once in a conversation. Chit-chat, one-line replies, progress updates, routine code changes and requests for plain text never get that sentence.
- **A document image** (README, wiki): hand over the SVG, plus the Mermaid text if the host draws Mermaid. Size it for that column and check it at that width.

## Pick the kind

| Kind (`kind`) | Answers | Everyday example |
|---|---|---|
| System map (`system`) | What are the parts and how do they connect; where data or money flows | the parts of a home solar setup |
| Process (`process`) | What happens in which order, with decisions and loops | renewing a passport |
| Message sequence (`sequence`) | Who says what to whom, in order, with replies and waits | booking a table by phone |
| States (`states`) | Where a thing stands and how it moves between states | an online order from placed to delivered or refunded |
| Data model (`data`) | Tables, fields, keys and how they relate | a library's books, members and loans |
| Hierarchy (`hierarchy`) | Single-parent containment | a household's monthly budget categories |
| Timeline (`timeline`) | When things happened, to scale, in lanes; overlapping spans | an incident from first alert to all-clear |

When two kinds fit, pick the one that answers the actual question and say why in one line ("States, not process: the question is where a payment can end up, not who does what"). When the input contains Mermaid, read it for meaning and re-author it as the matching kind; do not copy its styling. Spec shapes and examples: `references/router.md`.

**Sizes that work well:** up to about 20 nodes and 30 connectors for system, process and states; about 8 tables per view for data models (a bigger model with groups is split into a map plus one diagram per group); about 6 participants for sequences. Past that, split into an overview and detail diagrams. Groups do not nest.

## Workflow

### 1. Write the question

One sentence the diagram answers, such as "Where does an uploaded file end up, and who writes it there?" Put it in the spec as `question`; it becomes the page title. Anything not needed to answer it stays out or goes in a note.

### 2. Choose kind and scope

Use the table. Scope is the reader's main path first, then only the branches that change the answer. No box count is required; a few boxes with clear names do more than a complete inventory. Name parts in the reader's words: "council reviews the appeal", not "review service".

### 3. Gather evidence (code only)

For a real repository, follow `references/code-evidence.md` before drawing: record the commit with `node scripts/check.mjs --repo-info DIR`, read the connected slice from entry point to real side effect, and give every key node and meaningful arrow a `sources` entry with path and line range.

### 4. Write the spec in one go

JSON (any kind) or compact rows (system, process, states, sequence). Ids, labels, types, connections with labels, groups, notes, sources. Rules:
- Arrow labels carry meaning: the action, the protocol, the direction, sync or async. Leave a label off only when both ends make it obvious.
- A condition that changes behaviour sits on the arrow it qualifies (`"when": "SCAN_ENABLED is true"`), not in a distant note.
- Groups mean something real: a trust boundary, a deployment unit, an owner, a database.
- Decisions label every way out.
- Put `illustrative` on the spec when any value is made up for the example.

### 5. Render

```
node scripts/render.mjs spec.json out.html [--svg out.svg] [--mermaid out.mmd] [--width N] [--lang xx]
```

`.mmd` input is read as Mermaid and saved as an editable JSON draft next to it; edit the draft (merge duplicates, add labels and types), then render the draft. A spec with errors is refused and nothing is written. Leave layout to the renderer first. Pin a node (`"pin": {"col": 2, "row": 1}`) only to fix a problem you measured.

### 6. Check and repair

```
node scripts/check.mjs spec.json out.html [--repo DIR] [--width N] [--browser]
```

Fix blocking findings in the spec, re-render, re-check. Allow two repair rounds at most: if a problem survives two rounds, the cause is usually the scope or the kind, not the layout, so say so plainly instead of nudging forever. Treat a `dense` note the same way: split. For an answer page, pass the draft: `check.mjs draft.md page.html`. Finding meanings and fixes: `references/checks-and-access.md`.

With `--browser` and Playwright available, the checker takes desktop and phone screenshots in both themes. Open and look at them; a screenshot you did not look at is not a visual check. Without a browser, say plainly that no visual check was done, and give the install line the checker prints.

### 7. Read it as the reader would

Start at the entry point and follow the arrows to answer the question. If you cannot answer it from the picture alone at normal size, fix the labels or the layout, or split it into an overview plus detail diagrams.

### 8. Deliver

See "The reply" below.

## Layout rules you share with the renderer

- The main path reads in one direction, left to right or top to bottom; the renderer picks top to bottom when left to right would be wider than the delivery width.
- A store or outside service used by one part sits next to that part, joined by one short line.
- Arrows that go back to an earlier step travel round the outside of the drawing, each in its own lane.
- Several connectors on one face are spread apart; parallel runs get their own tracks.
- A group frame holds its members and nothing else; the renderer pushes strangers out and the checker blocks any that stay.
- Each connector label gets its own slot, sized from the label itself.
- Keep every real connection, even when dropping one would remove a crossing.

Details and the renderer's limits: `references/layout.md`.

## Answer pages

Write a Markdown draft with fenced `diagram` blocks and build it with `node scripts/render.mjs draft.md out.html`. The draft opens with the question as its `#` title; the paragraph under it states the verdict, and a short list of two or three supports follows; any later section must back, limit or apply that verdict. A numbered step that begins `@nodeid` borrows that node's label as its heading and lights the node up. Close with a checklist when the reader has something to do; ticks are kept per page in the browser. Rules, forms and syntax: `references/answer-page.md`.

## Accessibility and themes

Built in, nothing to add: a text version of every diagram, nodes focusable in reading order with their note and sources shown on focus, shapes and text tags so colour never carries meaning alone, line styles for connector types, light and dark themes tested for WCAG AA contrast, motion only on request and never under reduced motion, system fonts only, a separate narrow drawing for phones when the wide one would be cut off. Details: `references/checks-and-access.md`.

## The reply

- Open with a link to the file, using its absolute path and a name that says what it shows. For a document image, link the SVG, and add the Mermaid text if the host draws Mermaid.
- If the user wanted to understand a system, add a sentence or two on what the diagram shows that was not obvious. Do not narrate the picture.
- Mention whatever changes how the diagram should be read: the depth shown, parts left out on purpose, made-up example values, evidence you could not find, duplicates you merged, a requested element you merged or dropped, uncommitted changes in the repository.
- Say in one line what was verified, keeping machine checks and your own look apart, for example: "Checker passed (spec, layout, contrast, offline, cited lines); I looked at the desktop and phone screenshots in both themes." or "Checker passed; no browser here, so nobody has looked at it rendered yet."
- Do not list commands, repair rounds or checker output.
- For an answer page, write the reply so it works without the page: the verdict in a sentence or two, then the link on the last line.
- Linked diagrams: an overview may link to detail pages in the same folder (put the links in the spec's `notes` or the page text), and each detail page links back. Keep the files together.

## Limits

Text widths are estimated from measurements made on macOS; only `--browser` measures the real font. Crossings are reduced by heuristics, not minimised. Groups do not nest. Mermaid output follows the Mermaid documentation and this skill's own reader, but has not been run through a Mermaid engine. More in `references/layout.md`.
