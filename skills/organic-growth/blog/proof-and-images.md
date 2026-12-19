# Blog: Proof and images

Part of `blog/README.md`.

## Proof and first-hand experience

Anyone, including the AI systems you want citing you, can summarize the top 10 results. They cite what they can't produce themselves.

| Kind of proof | Example (illustrative numbers) |
|---|---|
| Tests and benchmarks | "50 cold installs on a 2024 MacBook Air; median 4.1 s" |
| Customer outcomes | Before and after numbers with a timeframe, with permission |
| Real captures | Screenshots, recordings or terminal output from the real product |
| Your aggregate data | "Across 3,400 skills published in Q3..." with the method |
| Practitioner notes | A failure you hit, an edge case, a config trap and its fix |

Long posts (pillars, comparisons, data studies) should use at least 3 kinds. A short problem/fix post needs at least one.

- **Never invent proof:** no made-up tests, customers, quotes, numbers or "we" experiences. Mark gaps `[NEEDS PROOF: <what>]`, list them at the end, and ask the user 3 to 5 short questions that each yield one fact (a number, a customer result, a failure case).
- **Store each fact once** (a `proof/` folder or a section of `growth-brief.md`) with its source, date and the pages that quote it. When it changes, update every page.
- **Show the method** for any number, and **date** anything that changes: "(checked 2026-12-01)".
- **Link sources inline**, next to the claim, preferring docs, pricing pages and papers.
- **Name an author** with the relevant experience ("Written by <name>, who maintains the CLI").

**Consensus vs proof:** in each H2, cover what most top results agree on briefly, because a page without it looks incomplete. Spend most words on what only you can add. A section with only consensus gets cut to a few lines or replaced by a link.

## Images and diagrams

Use an image when it shows something faster than text. Skip decoration.

| Slot | Use | Never |
|---|---|---|
| UI step | A real screenshot, cropped, with the click target highlighted | An AI-drawn product UI |
| Numbers | A chart built from the real data (SVG or code) | An image model drawing a chart; it invents bars and labels |
| Process | A simple diagram (Mermaid, Excalidraw) with short labels | Glowing icons on a dark background |
| Comparison | An HTML table, which is quotable and indexable | A table saved as an image |
| Terminal output | A code block | A screenshot of text readers need to copy |
| Cover / Open Graph | 1200x630, one subject, 5 words of text at most | Prices or numbers that will go stale |

- **Alt text** says what the image shows, in about 10 to 125 characters: "Claude Code error 'skill not found' after renaming the folder". Not "screenshot", not keywords. Decorative images get empty alt text.
- **File names** describe content (`skill-not-found-error.webp`). Use WebP or AVIF under about 200 KB, with `width` and `height` set.
- **Lazy-load** below the first screen only. Never lazy-load the first large image.
- **Caption every chart** with source and date, and repeat its key number in the text for AI systems and screen readers.
- Read every label in a generated image before publishing; redo any with wrong text.
- On comparison pages, don't use competitor logos or UI screenshots. Use text and your own screenshots.
