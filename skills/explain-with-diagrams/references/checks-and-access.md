# Checks, accessibility and themes

```
node scripts/check.mjs spec.json out.html [--repo DIR] [--width N] [--browser] [--report r.json]
node scripts/check.mjs draft.md page.html [...]
node scripts/check.mjs --repo-info DIR
node scripts/check.mjs --self-test [--out DIR]
```

The checker runs the same layout code as the renderer, so geometry findings describe what was drawn. It prints blocking problems, then notes, then one line about the visual check, writes `out.check.json` next to the HTML, and exits 1 when anything blocks. A missing HTML file is itself blocking (`no-html`): the render failed or the path is wrong. The renderer refuses every spec with a blocking spec error and writes nothing, so a page on disk always came from a valid spec.

`--width` is the column the diagram will be shown in. The default, 840 px, is the diagram frame of the pages this skill builds. For a document image, measure the real column if you can; if not, 720 px is a cautious guess, and say it is a guess.

`--self-test` renders and checks one bundled spec per kind plus two denser ones, round-trips five kinds through Mermaid, feeds the validator broken specs it must catch, tests the geometry rules on a hand-made broken drawing, and re-tests the colour tokens. Run it after changing anything in `scripts/` or `templates/`.

## Blocking

| Code | Means | Fix |
|---|---|---|
| `duplicate-id`, `unknown-node`, `unknown-lane`, `unknown-group` | an id is used twice, or a connector, message, event or node names something not defined | fix the id or add what is missing |
| `unconnected`, `unreachable` | a node has no connections, or cannot be reached from the start (process) or the initial point (states) | connect it or drop it; an orphan loop answers nothing |
| `no-start`, `no-end`, `dead-end`, `stuck-state` | a process lacks a start or end, a step has no way out, a state has no way out and is not final | add the step or transition, or mark it end or final |
| `missing-field` | a data-model `ref` or relation names a table or field that does not exist | fix the reference |
| `bad-time`, `bad-span`, `mixed-times` | a time cannot be read, ends before it starts, or forms are mixed | use one form; check the source |
| `bad-frame`, `frame-overlap` | a sequence frame has a bad range, or two frames overlap without one containing the other | frames nest or stand apart |
| `node-overlap`, `label-overlap` | boxes, labels or group titles overlap | usually a bad pin; remove it, or shorten the label |
| `edge-through-node` | a connector is drawn through a box that is not one of its ends | remove a pin; if none, report it as a renderer bug |
| `outside-canvas` | a box, label or connector is past the edge | report it; it points to a renderer bug |
| `group-intruder`, `group-overlap` | a non-member sits inside a group frame, or frames overlap | check membership first; otherwise pin the intruder outside |
| `text-too-small` | at the delivery width the smallest text drops below 11 px | drop a forced `direction`, shorten labels, cut parts, or split into overview and detail |
| `contrast` | a colour pair fails WCAG AA in one theme | only after editing tokens; fix the token |
| `external-resource` | the HTML would load something from outside the file | remove it |
| `no-commit`, `bad-commit` | no commit, a commit that is not a hex hash (HEAD, a branch, a tag), or one not in the repository | paste the full hash from `--repo-info` |
| `missing-path`, `bad-lines`, `bad-source` | a cited file does not exist at the commit, a range is outside it, or a source has no path; checked on every node, edge, message, frame, table, field, event, lane, group and hierarchy item | re-read the code at that commit; never widen a range just to pass |
| `remote-credentials` | the recorded remote holds a user name, token or query string | use the cleaned value from `--repo-info` |
| `page-overflow`, `text-overflows-box`, `console-error` (browser) | sideways page scroll, a label spilling out of its box in the real font, a script error or network request | shorten the label or find the wide element in the screenshot |

## Notes

| Code | Means |
|---|---|
| `crossings`, `dense` | which connector pairs cross; `dense` when crossings exceed one per five connectors (minimum two). Split into overview and detail, or draw a subset. |
| `label-on-line` | a connector label sits on another connector's line and may be read as its label. |
| `long-connector` | over three times the median length; one end probably belongs nearer the other. Not reported for return edges or edges into a node that three or more edges reach (they share a bus on purpose). |
| `wide` | the canvas will shrink, while staying above the text floor. |
| `no-source`, `no-lines`, `dirty-tree` | a code node without a source, a source without lines, uncommitted changes not declared. |
| `thin-decision`, `unlabelled-branch`, `no-initial`, `no-key`, `empty-group` | smaller spec issues worth a look. |

## The visual check

With `--browser`, the checker looks for Playwright in the current project, the global npm folder, then `PLAYWRIGHT_CORE_PATH`, and prefers an installed Chrome (or `CHROME_PATH`). It opens the page at 1280 by 900 and 390 by 844, light and dark, saves four screenshots in `shots/`, and blocks on the browser findings above. The screenshots are evidence only once you have looked at them; look for what no checker catches, such as a misleading grouping or an arrow that reads backwards. Without Playwright, say no visual check was done and give the install line it prints.

## What the pages guarantee

Keep these intact: do not strip the text version, add colour-only meaning, web fonts or remote scripts.

- **Text version.** Every figure has one, generated from the spec: parts in reading order with their connections, messages in order, tables with fields, keys, field notes and relations, the outline, or events in time order. The SVG has `role="group"`, a `<title>` and a `<desc>`; the standalone SVG carries the whole text version in `<desc>`. Lines are hidden from assistive technology.
- **Keyboard.** Nodes are Tab stops in reading order (main path first), each `role="img"` with label, type word and note as its name. The start dot is not a Tab stop; it is announced as "Start". Focus or hover shows a ring, fills the `aria-live` detail strip with the note and source links, and picks out that node's connectors. Map areas of a split data model open their diagram with Enter or a click.
- **Colour never works alone.** Kinds differ by shape and a text tag (STORE, QUEUE, EXTERNAL, PERSON, DECISION, WAIT, START, END, FINAL, JUNCTION); connectors by line style (solid, dashed with open head, dotted, heavier for the main path). A legend names what is used.
- **Themes.** One token set (`scripts/lib/tokens.mjs`) for light and dark; the page follows the system and has a Theme button. The checker tests every text pair at 4.5:1 and every needed non-text part at 3:1 (WCAG 2.1, 1.4.3 and 1.4.11). The standalone SVG follows `prefers-color-scheme`; use `--theme light|dark` for hosts that ignore it.
- **Language.** The page's `lang` comes from `--lang`, the spec's `lang`, or a first line `lang: xx` in a draft; default `en`. Set it whenever the page is not in English, so screen readers pronounce it right.
- **Motion.** One optional animation, "Trace main path", only on a button press, removed under reduced motion.
- **Offline.** System font stacks only; CSS and script are inlined; the checker blocks any external load.
- **Phones.** The column is fluid. Diagrams fit their frame down to the 11 px text floor. A system, process, states or data diagram that would still be cut off gets a second, narrower drawing for screens under 620 px (top to bottom, or one table column). Anything still wider scrolls inside its frame, opens centred on the main path, shows a fade at the cut edge and a line saying "drag sideways, or press Fit"; the page itself never scrolls sideways. Wide tables become stacked cards. Checklist ticks are stored per page (title plus a hash of the content or output path), so two pages never share ticks.
