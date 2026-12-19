# SEO data: Standard analyses

Part of `seo-data/README.md`.

Thresholds below are rules of thumb to find candidates, not laws. Scale impression floors to the site: a small site may need floors of a third of these. Note when the data is too thin to judge (roughly fewer than 100 impressions for a query in the period).

**1. Striking distance (quick wins).** Search Console, last 28 days, `query` + `page`, non-brand. Keep rows with average position 5–20 and impressions ≥ 100. Group by page and sort by impressions × business value. For each page, compare it with the top 3 results and fix the gap (`seo/refresh.md`).
Opportunity per row = impressions × (expected CTR at position 3 − current CTR), using the site's own CTR curve from analysis 2.

**2. CTR leaks.** Build the site's own CTR curve first: for non-brand rows, sum clicks ÷ sum impressions per position bucket (1, 2, 3, 4–5, 6–10). Flag pages with impressions ≥ 200 whose CTR is below half their bucket's rate. Without enough data for a curve, these rough floors for non-brand searches mark a page worth checking: below about 14% at position 1–1.5, 7% at 1.6–2.5, 4.5% at 2.6–3.5, 2.5% at 3.6–5.5, 1.2% at 5.6–8. Before rewriting the title, check the live results page for ads, AI Overviews or other features that push results down (`searchAppearance` helps). Fix: title and description only (`seo/on-page.md`), then wait 3–4 weeks.

**3. Traffic drop.** Compare the last 28 days with the previous 28 days and with the same 28 days last year (to rule out seasonality). Work page by page, then query by query, from the biggest loss down:

| Pattern | Likely cause | Next step |
|---|---|---|
| Impressions down, position flat (within about 1) | Less demand: season, trend, fewer searches | Check last year and Google Trends; usually no page fix |
| Position down by more than about 2 | Ranking loss: competitor, algorithm update, or a technical change | Check the top results now, Google's announced updates (Search Status Dashboard) and the site's own deploys on those dates |
| Impressions and position flat, CTR down | Results page changed (AI Overview, ads, new features) or title rewritten | Check the live results; rewrite the title if Google is ignoring it |
| Clicks gone to near zero suddenly | Indexing or technical failure | URL Inspection, robots.txt, noindex, status codes (`seo-technical/README.md`) |
| Loss across many pages on one date | Site-wide: update, migration, tracking change | Compare with the update timeline and release log |

**4. Two of your pages competing (cannibalisation).** Last 90 days (short swaps are normal), `query` + `page`. For queries with ≥ 100 impressions, flag those where 2 or more URLs each take ≥ 15% of the query's impressions at an average position of 4 or worse. Skip queries where one URL already holds position ≤ 2.5 and ≥ 85% of the clicks. Fix: merge into one page and 301 the other, or make the intents clearly different (`seo/ranking-triage.md`).

**5. New and rising queries.** Compare two consecutive 28-day windows. Flag queries that are new with ≥ 50 impressions, or that grew 3 times or more with ≥ 75 impressions. Long, question-like queries (5+ words) show how people, and AI systems that rewrite prompts into searches, phrase the problem: answer them with a dedicated H2 or section, or a new page if the wrong page ranks.

**6. Brand vs non-brand.** Split every Search Console analysis with a regex of the brand name, product names and common misspellings. Non-brand clicks are the measure of SEO growth; brand clicks follow awareness (and often AI mentions, `geo/README.md`).

**7. Content that converts.** GA4 organic landing pages joined to Search Console pages on path. Compute key events per 1,000 sessions for each page. Sort into four groups:
- High traffic, low conversion: add internal links and a relevant call to action to money pages (`seo/internal-linking.md`).
- Low traffic, high conversion: push these in SEO first (refresh, internal links, links).
- High both: protect and refresh.
- Low both: improve, merge or remove.
Use the same topics as the converting pages to choose new posts (`calendar/README.md`).

**8. AI referrals.** Monthly sessions and key events from the AI regex, their share of all sessions, and the landing pages they reach. Pair it with the prompt checks in `geo/README.md`. Report the trend, not single months.

**9. Index coverage.** Sitemap URLs vs pages with any impressions in the last 90 days. Sitemap URLs with zero impressions in 90 days are candidates to inspect (are they indexed?), improve, merge or noindex. Run URL Inspection on the money pages and every page shipped in the last month.

**10. Core Web Vitals by template.** Field p75 for one or two URLs per page type (home, post, product, docs) on mobile. Report the share of tested URLs that pass all three metrics, and the worst metric per template.
