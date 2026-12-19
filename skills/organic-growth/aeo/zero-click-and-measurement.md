# AEO: Zero-click and measurement

Part of `aeo/README.md`.

Many answer-box views end without a click. Measure visibility as well as traffic.

## What to track

| Metric | Source | How |
|---|---|---|
| Snippets held | Rank tracker or SERP API with result types, or a manual check | Searches where your URL owns the snippet, monthly |
| PAA appearances | SERP API or a manual check | Core searches where your page answers a PAA question |
| Impressions vs clicks | Search Console | Queries with high impressions, high position and low CTR are often answered on the results page |
| Branded search | Search Console | Brand query clicks and impressions over time, a delayed effect of answer visibility |
| Knowledge panel | Manual | Present, claimed, facts correct |

## Reading the data

- **High impressions, position 1 to 3, CTR well below normal for that position** (`seo-data/README.md`): the results page probably answers the question. Decide whether visibility alone is worth it or whether to add a reason to click.
- **A snippet won, clicks unchanged:** the snippet may be answering fully. Look at branded search and conversions, not only clicks.
- **A snippet lost:** read who took it and what changed in format or wording, then repeat `aeo/featured-snippets.md`.

Search Console doesn't report snippet ownership directly. Use a SERP tool if connected, otherwise check by hand and tag the result **confirmed** with the date and location of the check.
