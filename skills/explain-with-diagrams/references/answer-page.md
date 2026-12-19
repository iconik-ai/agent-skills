# Answer pages

An answer page is one offline HTML file built from a Markdown draft. Build it only when the user asked for a page (see SKILL.md).

## Build and check

```
node scripts/render.mjs draft.md page.html [--width N] [--eyebrow "Answer"] [--lang xx]
node scripts/check.mjs draft.md page.html [--browser]
```

A diagram block with a spec error stops the build and nothing is written. Notes (a step naming an unknown node, a table wider than three columns, more than six sections, no title, no answer paragraph) print but do not stop it.

## Order of the page

| Part | Rule | Example |
|---|---|---|
| `# Title` | the user's question, in their words | "Why did Saturday's pre-orders double-book the oven?" |
| first paragraph | the verdict itself: cause, figure, date or advice | "Two order paths wrote to the same oven slot without a lock." |
| first bullet list | two or three short supports for the verdict | one bullet per cause |
| `##` sections | each one backs, limits or applies the verdict; stop when none is left | "What collided", "Fix for next weekend" |
| last list | a checklist when the reader has something to do | `- [ ] Turn off the second path` |

Keep a small question small: verdict plus one section. Six sections is the ceiling; a seventh usually means detail for another page (rule of thumb, not a standard).

## Which form for which content

- Flows, structures, life cycles, who-talks-to-whom: a `diagram` block.
- Two to four options against a few criteria: a pipe table of at most three columns. A wider table still renders and turns into stacked cards on phones, but split it if you can.
- Things to do in order that map onto the diagram: numbered steps starting `@nodeid`. The step takes that node's label as its heading and lights the node on hover or focus; `@a+b` lights two.
- Things to tick off: `- [ ]` lines. Ticks are remembered per page in the browser.
- A risk, a caveat or an unknown: `> Warning:`, `> Note:`, `> Open question:` or `> Check:`.
- A handful of named values: `- Deadline :: 14 March`.
- Real program output: an ordinary fenced code block, run by you, never typed from memory.

## Language and wording

- Plain words, short sentences, the actor first: "The oven screen shows the ticket", not "The ticket is shown".
- Call each thing by the same name everywhere: title, diagram, steps and tables.
- Units on every number. When you derive a number, show the sum once.
- Cite where a fact comes from when the reader cannot check it alone; for facts the user pasted, cite their text.
- Point to other parts by heading ("see Fix for next weekend"), never "above" or "below"; phones reflow the page.
- Dates, amounts and rules come from the user. If the verdict hinges on one they did not give, ask; if they cannot say, show it as an open question, never as a guess. Flag made-up example values where they appear.
- Page not in English: start the draft with a line `lang: de` (or pass `--lang`).

## Draft syntax

~~~markdown
lang: en
# Why did Saturday's pre-orders double-book the oven?

Two order paths wrote to the same oven slot without a lock.

- The website and the phone line both book slots.
- Neither checks what the other just booked.

## What collided

```diagram kind=process caption="Booking an oven slot"
kind: process
order: Order comes in #start
free: Slot free? #decision
book: Book the slot
full: Offer the next slot
done: Ticket on oven screen #end
order -> free
free -> book: yes
free -> full: no
full -> free
book -> done
```

1. @free Both paths ask this at almost the same moment.
2. @book Both then book, so one slot gets two trays.

> Open question: how many orders came by phone on Saturday?

- [ ] Route phone orders through the website form
- [ ] Recheck Saturday's slots by hand
~~~

- Fence options: `kind=`, `caption="..."`, `illustrative="..."`, `width=`. The body is JSON (any kind) or compact rows (system, process, states, sequence).
- `@id` steps refer to the nearest diagram above them.
- Inline marks: `**bold**`, `*italic*`, `` `code` ``, `[text](url)`.
- Captions never repeat the page title; a diagram without a caption is captioned with its kind.

## Reply in chat

Write it for someone who will not open the file: the verdict in a sentence or two, anything that changes how to read it (an open question, made-up values), the verification line, and the link last.
