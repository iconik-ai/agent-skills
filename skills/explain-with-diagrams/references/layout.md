# Layout

## Rules you and the renderer share

1. **One reading direction for the main path.** The renderer lays the graph out left to right; if that is wider than the delivery width it also lays it out top to bottom and keeps the narrower one. A forced `"direction"` is always honoured, and the checker blocks it if text gets too small.
2. **Side things sit beside their user.** In a system map, a leaf with one neighbour (a store, an outside service) sits next to its owner, at most one on each side, joined by one short line.
3. **Return arrows go round the outside.** Each return edge gets its own lane outside the drawing, on the side where it costs least; it leaves and enters by a side face when its node is outermost, otherwise through a gap track. Lanes nest instead of crossing.
4. **Parallel connectors stay apart.** Ends on one face are spread 13 px apart; vertical runs in a gap get their own tracks 14 px apart. Several long edges into one node share a straight bus.
5. **Groups are real.** Members are kept together in every layer; a non-member inside a frame is pushed out; if one remains, the checker blocks it.
6. **Labels get their own room.** Every connector label sits in a slot of its own between two layers, sized from the label, so labels never sit on another line by design (the checker notes it if one does).
7. **Text stays readable.** The smallest text drawn is 12 px; the checker blocks anything that would show below 11 px at the delivery width, so a diagram may shrink to about 92 percent. Wider ones get a phone drawing or scroll inside their frame.
8. **Meaning beats tidiness.** Never drop a connection or merge two things to lose a crossing. Crossings are notes; `dense` warns when there are more than one per five connectors.

Why 11 px: WCAG sets no minimum font size. This floor is our rule of thumb: below it, normal-weight system text gets hard to read on ordinary screens and on phones at arm's length.

## Text width rule

The renderer measures text without a browser. For the system sans-serif stack it counts, per character: narrow letters and punctuation (i, l, j, I, comma, period, space) 0.27 em; f, r, t, hyphen 0.36 em; other lower case 0.54 em; digits 0.60 em; upper case 0.62 em (0.70 for wide capitals such as D, H, N, O); m, w, M, W 0.86 em; full-width scripts 1.0 em; bold adds 6 percent. On 40 sample labels in Chrome on macOS this landed between 4 percent under and 9 percent over the real width. The layout adds 6 percent headroom. These figures were measured on macOS only; `check.mjs --browser` measures every label in a real browser and blocks any that spill out.

Sizes: node labels 15 px semi-bold, connector labels 13 px, tags 12 px. Nodes wrap at 176 px of text (140 px for sequence participants), so labels over about 30 characters take two lines. The narrowest box is 108 px: the widest tag ("EXTERNAL", 70 px in Chrome on macOS) plus 6 percent and 16 px padding each side, which also leaves room for seven connector ends 13 px apart.

## What each layout does

**System map, process, states** (`lib/graph.mjs`), a layered drawing:
1. Main path: the spec's `main`, else from the start along the first listed way out.
2. Return edges are found by a depth-first walk and set aside; layers come from the longest path, nodes on even ranks with a label slot on each odd rank between.
3. Long edges get a waypoint per rank. Each rank is ordered by median and barycentre sweeps plus swaps of neighbours, from two starting orders; the order with fewer crossings wins. Group members stay in one block.
4. Positions across the reading direction are set by priority: the main path first (kept straight), then shared buses, long edges, busy nodes, labels. Labels line up with their edge.
5. Return edges and self-loops go round the outside, in reserved space; then ends are spread over faces and vertical runs get gap tracks.
6. A last pass straightens steps under 20 px, taking the label along, when that hits nothing.

**Sequence** (`lib/sequence.mjs`). Participant boxes on top, dashed lifelines, one row per message; lane gaps grow until each label fits between its lanes. Self-messages loop right; waits are a dotted line across all lanes; frames are dashed boxes that must nest.

**Data model** (`lib/datamodel.mjs`). A small grouped model: one column per group, columns in the order with the shortest key lines. Otherwise columns follow the keys: a referenced table stands left of the tables that point at it, so a junction table sits between its parents; as many key layers as fit the width. Inside a column, tables are sorted and slid towards the rows they connect to. Each key line runs from its field row to the referenced field row on its own track, at least 14 px from the next. A model with more than 8 tables and two or more groups is split (`"split": "none"` turns it off, `"groups"` forces it): a map of the areas with key counts, then one diagram per area, where tables from other areas appear dashed with their home area and link to its diagram; keys pointing in from other areas are listed under the figure. Eight is our rule of thumb for the most tables one view keeps followable.

**Hierarchy** (`lib/tree.mjs`). Top-down with a shared elbow per family, or indented with 40 px per level.

**Timeline** (`lib/timeline.mjs`). Axis rounded to whole tick steps; never more than about 200 ticks, whatever the input. Points are diamonds, spans are bars; items in a lane are packed into sub-rows.

## Pinning

Pin only to fix a problem you measured:

```json
{ "id": "cache", "label": "Session cache", "type": "store", "pin": { "col": 2, "row": 1 } }
```

`col` is the layer along the reading direction, `row` the position across it. Pinned nodes are never placed as side things. Re-run the checker after pinning.

## Limits

- Works well: system maps, processes and life cycles up to about 20 nodes and 30 connectors; data models up to about 8 tables per view (bigger grouped models split); sequences up to about 6 participants and 25 messages.
- Crossings are reduced by heuristics, not minimised. Densely linked graphs stay busy; split them.
- No nested groups: a node belongs to at most one group.
- A data-model area whose tables need more than about 920 px side by side becomes one stacked column with key lines on the right; it reads, but is long.
- Sequence diagrams have no activation bars. Hierarchies over about 60 items should be split by branch. Timelines use one time form and no time zones.
- Text widths are estimates measured on macOS; only the browser check measures the real font.
- Mermaid output follows the Mermaid documentation for each diagram type and is round-tripped through this skill's own reader, but it has not been run through a Mermaid engine.
