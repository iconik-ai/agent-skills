# SEO: Comparison pages

Part of `seo/README.md`.

"X vs Y", "X alternatives" and "best X for Y" searches come from people ready to choose. AI assistants also quote these pages heavily. They only work if they're honest and specific.

**Decide what to build**
- People search "[competitor] alternative(s)": build `/[competitor]-alternatives` (they are leaving; lead with why people switch and how to migrate).
- People search "[you] vs [competitor]": build `/vs/[competitor]` (they are choosing; lead with a two-sentence verdict).
- Both: build both. Neither, and a minor competitor: skip, or include them in a list page.
- You lose on every point that matters: don't build it. Fix the product or pick another comparison.

**Research (public sources only)**
- The competitor's pricing page, docs and changelog: the source of truth for prices and limits.
- Recent 1–2 star reviews on G2, Capterra or Trustpilot, GitHub issues for dev tools, and Reddit threads where people say why they switched.
- A switching reason goes on the page only if it is recurring (several independent mentions in the last 12 months), current (confirmed on the competitor's live page today), factual (rewrite "support is terrible" as "email-only support on the Starter plan") and sourced (URL and check date stored).

**Page structure for `/vs/[competitor]`**
1. H1: `[You] vs [Competitor]: [the one-line difference]`.
2. A two-sentence verdict in the first 50 words: when the competitor is the better pick, then when you are.
3. A table of the deciding differences: Difference | Competitor | You | Source.
4. Pricing at realistic sizes (for example 1, 5 and 25 seats, or the product's real unit), with the plan each size is forced onto, the source URL and the date checked.
5. How to switch: numbered steps with the real export and import paths and an honest time estimate.
6. **When [competitor] is the better choice:** at least 3 real points. This section is required; it makes the rest believable.
7. 3–5 questions buyers actually ask, from the research.
8. One call to action that fits the moment, such as "Import from [competitor]".

**Alternatives and "best X for Y" pages:** open with the main reasons people look for an alternative, then 4–7 real options. Give each option a self-contained block (who it's best for, its main trade-off, starting price) so no sentence can be misread as describing another product. Place yourself where you honestly rank for that use. Include a short "How we picked" section. Narrow persona pages ("best invoicing tool for freelance developers in the EU") often face little competition; build them only for personas you really serve.

**Rules:** no unsourced claims about competitors; date every price; don't claim a competitor lacks a feature without checking their docs that day; no competitor logos or screenshots of their product; review every comparison page at least quarterly. Link all comparison pages from a `/vs` index page and the footer.

**Schema:** `Article` for the page itself; `ItemList` for list pages. Don't add review or rating markup for competitors' products.
