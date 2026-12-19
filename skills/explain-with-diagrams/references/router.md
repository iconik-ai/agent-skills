# Choosing the kind, and the spec for each

Every spec is JSON with a `kind`. Shared optional fields:

| Field | Meaning |
|---|---|
| `question` | the one sentence the diagram answers; used as the page title |
| `title` | short name for captions and the SVG title, when it differs from the question |
| `summary` | one-line takeaway shown under the title on a single-diagram page |
| `notes` | list of short notes shown above the figure; inline Markdown links work, so an overview can link to its detail pages |
| `illustrative` | `true` or a short text such as `"Illustrative amounts"`; shows a visible flag on the figure |
| `width` | delivery width in px; default 840 (the page's diagram frame) |
| `direction` | `"LR"` or `"TB"` for system, process and states; otherwise chosen from the width |
| `lang` | page language, such as `"de"`; default `"en"` |
| `repo` | `{ "commit", "remote", "dirty" }` for code-backed diagrams; `commit` is the full hex hash (see code-evidence.md) |

Node-level fields used by several kinds: `id`, `label`, `type`, `note` (shown on focus and in the text version), `sources` (list of `{ "path", "lines": "12-40" }`), `group` (must name an entry in `groups`; one group per node, no nesting), `pin`. Every node of a process or life cycle must be reachable from its start.

## Signals in the request

| The user says or shows | Kind |
|---|---|
| parts, services, components, "how it fits together", where data or money goes | system |
| steps, approvals, "what do I do if", runbook, CI stages, an agent's tool calls | process |
| "who calls whom", request and response, handshake, protocol, a chat between parties | sequence |
| status values, lifecycle, "can it go back to", retries, end states | states |
| tables, schema.sql, models, entities, "ER diagram" | data |
| folders, org chart, breakdown, categories, modules inside modules | hierarchy |
| timestamps, "what happened when", incident log, where the time went | timeline |

Close calls: a strictly linear pipeline with no branches can be a process even when the boxes are services; say so. A request flow across services is a sequence when order and replies matter, a system map when the question is which parts exist and who writes where.

Mermaid input maps as: `flowchart`/`graph` to system (or process when it has decision diamonds), `sequenceDiagram` to sequence, `stateDiagram` to states, `erDiagram` and `classDiagram` to data. The reader produces a draft; you still merge duplicates, name parts in the reader's words and add types and labels.

## System map

Node `type`: (none) component, `store`, `queue`, `external`, `actor`. Edge: `from`, `to`, `label`, `style` (`sync` default, `async`, `optional`, `data`), `when` (enabling condition, shown on the arrow), `sources`, `main: true` to force the main path.

```json
{ "kind": "system", "question": "Where does a ferry booking go once it is paid?",
  "nodes": [
    { "id": "rider", "label": "Passenger", "type": "actor" },
    { "id": "site", "label": "Booking website", "group": "svc" },
    { "id": "book", "label": "Booking service", "group": "svc" },
    { "id": "db", "label": "Bookings database", "type": "store" },
    { "id": "mail", "label": "Email sender", "type": "external" } ],
  "edges": [
    { "from": "rider", "to": "site", "label": "pays for seat" },
    { "from": "site", "to": "book", "label": "POST booking" },
    { "from": "book", "to": "db", "label": "insert booking" },
    { "from": "book", "to": "mail", "label": "send ticket", "style": "async" } ],
  "groups": [ { "id": "svc", "label": "Ferry company servers" } ] }
```

## Process

Node `type`: `start` and `end` (required), step (none), `decision`, `wait`, `input`. Label every way out of a decision. The main path follows the first listed way out of each node; list the usual path first or set `main: true`.

Compact rows:
```
kind: process
question: How does a member renew a library loan?
ask: Member asks to renew #start
hold: Someone else waiting? #decision
extend: Extend due date two weeks
done: Renewed #end
ret: Return the book by the due date #end
ask -> hold
hold -> extend: no
hold -> ret: yes
extend -> done
```

## Message sequence

`participants`: `id`, `label`, `type` (`actor`, `store`, `external`, or none). `messages` in order: `{ from, to, label, style }` with `style` `call` (default, waits), `reply`, or `async` (sent without waiting); `{ "note": "...", "over": ["a", "b"] }`; `{ "wait": "up to 30 s for the card network" }`. `frames`: `{ "type": "alt|opt|loop|par", "label": "if declined", "from": 3, "to": 5 }` using 0-based message positions; two frames either nest or do not touch.

Compact rows: `a -> b: text` call, `a --> b: text` reply, `a ~> b: text` async, `note a,b: text`, `wait: text`. Frames need JSON.

Too many participants for the width (the checker blocks it): split into an overview of the main parties and detail diagrams, linked both ways.

## States

Nodes (`nodes` or `states`) with `type`: `initial` (a dot), state (none), `final`. Edges (`edges` or `transitions`) with `label` for the event or condition. A state with no way out must be `final`, or the checker blocks it. Set `main` to a list of ids to fix the row.

```json
{ "kind": "states", "question": "Where can a bakery order end up?",
  "nodes": [ { "id": "s", "type": "initial" }, { "id": "placed", "label": "Placed" },
    { "id": "baking", "label": "Baking" }, { "id": "ready", "label": "Ready" },
    { "id": "collected", "label": "Collected", "type": "final" },
    { "id": "cancelled", "label": "Cancelled", "type": "final" } ],
  "edges": [ { "from": "s", "to": "placed" }, { "from": "placed", "to": "baking", "label": "kitchen accepts" },
    { "from": "baking", "to": "ready", "label": "out of oven" }, { "from": "ready", "to": "collected", "label": "customer picks up" },
    { "from": "placed", "to": "cancelled", "label": "customer cancels" },
    { "from": "ready", "to": "baking", "label": "dropped, bake again" } ] }
```

## Data model

`entities` (or `tables`): `id`, `label`, `group`, `type: "junction"` for link tables, `fields`: `{ name, type, key: "PK" | "FK" | "PK FK" | "UK", ref: "table.field", note }`. Extra relations without a field: `relations: [{ from, to, label, card: "n-1" | "1-1" | "1-n" | "n-n" }]`. Every `ref` must name an existing field. Show every column the user gave you; do not trim a schema the user asked to see.

**Split rule.** Over 8 tables, give the model `groups` that follow real areas (catalogue, members, billing): the renderer then draws a map of the areas plus one diagram per area, with tables from other areas as dashed stand-ins that link to their own diagram. Put tables that reference each other heavily in the same group. `"split": "none"` keeps one diagram; `"split": "groups"` splits a smaller model too.

```json
{ "kind": "data", "question": "How does the library record who borrowed what?",
  "groups": [ { "id": "cat", "label": "Catalogue" }, { "id": "lend", "label": "Lending" } ],
  "entities": [
    { "id": "books", "group": "cat", "fields": [ { "name": "id", "type": "int", "key": "PK" }, { "name": "title", "type": "text" } ] },
    { "id": "loans", "group": "lend", "fields": [ { "name": "id", "type": "int", "key": "PK" },
      { "name": "book_id", "type": "int", "key": "FK", "ref": "books.id" }, { "name": "due_on", "type": "date" } ] } ] }
```

## Hierarchy

A top-down tree when it has at most 8 leaves and 3 levels below the root and fits the width; otherwise an indented outline. Force with `"layout": "indented"` or `"top-down"`.

`root`: `{ label, note, children: [...] }`; ids are generated unless given. Amounts may sit in labels ("Rent, 900 a month") and must be marked illustrative unless the user gave them.

## Timeline

`lanes`: `{ id, label }`. `events`: `{ lane, at, end, label, note, sources }`. `at` and `end` are clock times (`"09:02"`), ISO dates or date-times (shown as written when they carry no zone; a value with `Z` or an offset is shown in UTC, so say so in `axisLabel`), or plain numbers with `unit` (`"ms"`) for spans inside one request. Use one form throughout. Use only times the user or the logs gave; never fill gaps with guesses.

```json
{ "kind": "timeline", "question": "Where did the ferry site's outage time go?",
  "lanes": [ { "id": "mon", "label": "Monitoring" }, { "id": "team", "label": "On-call" } ],
  "events": [ { "lane": "mon", "at": "09:02", "label": "Error alert" },
    { "lane": "team", "at": "09:10", "end": "09:41", "label": "Rolling back" },
    { "lane": "mon", "at": "09:44", "label": "All clear" } ] }
```
