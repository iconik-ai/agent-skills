# GEO: Buyer prompts

Part of `geo/README.md`.

## Write the prompts

Start from the pains in `growth-brief.md`, sales calls, tickets and community threads. Write full sentences with the buyer's constraints, as typed into a chat box: "What CRM should a 5-person agency use if we live in Gmail?", not "crm small business". Weight the families by business value; a glossary citation rarely sells anything.

| Family | Example shape | Share of the set |
|---|---|---|
| Problem | "How do I stop [pain] when [situation]?" | 25% |
| Category and "best for" | "Best [category] for [segment or constraint]" | 25% |
| Comparison and alternatives | "[You] vs [competitor]", "Alternatives to [competitor] for [need]" | 20% |
| Validation and risk | "Is [you] reliable?", "What do users complain about with [you]?" | 10% |
| Facts | "[You] pricing", "Does [you] work with [tool]?", "[You] limits" | 10% |
| Implementation | "How do I set up [you] with [stack]?" | 10% |

Aim for 20 to 40 prompts. Organise them into three cohorts:

- **Core:** the stable set you report on. Change it only with a version note.
- **Exploratory:** new segments or competitors, promoted to core when useful.
- **Controls:** one prompt where you should always appear and one where you never should. If controls move, the engine or tool changed, not your work.

For high-value journeys, also script an opening prompt plus 2 or 3 follow-ups ("Which of these work for [constraint]?", "Which would you pick for a team like mine?") and record the turn where you drop off the shortlist. That turn shows the missing content or proof.

Save the set as `geo-prompts.md` next to `growth-brief.md`, with a version number and date.

## Run them

- Use the engines the audience uses, with web search on, in a fresh session where possible. Note model, mode, country and language; each combination is a separate measurement.
- With a small set, run each prompt 3 to 5 times per engine. With a tracking tool and hundreds of prompts, one run per day is usually enough.
- If you can't reach an engine, ask the user to run the prompts. Label web-search checks as "search proxy", never as assistant results, and never invent scores.

## Log template

One row per run:

| Date | Engine and mode | Prompt ID | Run | Mentioned | Position (1 = first named) | Recommended | Cited URL (ours) | Framing (positive, neutral, hedged, negative) | Competitors named | Sources cited | Errors about us |
|---|---|---|---|---|---|---|---|---|---|---|---|

## Compute

| Metric | Formula |
|---|---|
| Mention rate | Runs that name you ÷ all runs |
| Citation rate | Runs that link to your domain ÷ all runs |
| Recommendation rate | Runs that put you on the shortlist ÷ all runs |
| Share of voice | Your mentions ÷ mentions of you plus the tracked competitors, across the same runs |
| Average position | Mean position on the runs where you appear |
| Accuracy rate | Claims about you that are correct and current ÷ all claims about you |

Report every rate with its sample size ("cited 7/45 runs, 3 engines"), split by engine and by prompt family. Compare periods only on the prompts both periods share.

## Turn results into work

Group prompts by buying topic, then for each topic you lose:

1. Open the pages cited when competitors won. After 20 to 30 prompts the same domains repeat; that is your target list.
2. If you already have a page that should win, find out why it lost (wrong intent, stale, answer buried, missing proof) before writing a new one. Rule out access problems (`geo/crawlers.md`).
3. Fix: improve the page, add the missing facts, write a new page (`blog/README.md`), or earn a place on the cited sources (`geo/mentions.md`).
4. Rerun the same prompts once the changes are crawled, usually 4 to 8 weeks later.
