# SEO data: Ahrefs, Semrush, DataForSEO

Part of `seo-data/README.md`.

Use these for keyword volume and difficulty, the live results page, competitors' top pages and backlinks. All numbers are estimates.

**Ahrefs (MCP or API v3, `https://api.ahrefs.com/v3/<endpoint>`, `Authorization: Bearer` header)**
- `site-explorer/top-pages` (a site's pages by estimated traffic; fields such as `url`, `top_keyword`, `sum_traffic`, `referring_domains`), `site-explorer/organic-keywords`, `site-explorer/organic-competitors`, `site-explorer/refdomains`, `site-explorer/all-backlinks`, `site-explorer/metrics`, `keywords-explorer/overview`.
- Cost grows with rows and with the fields selected. Always set `select` to only the fields you need and `limit` (100 by default; ask before going above 500). Field names differ by endpoint: confirm them in the API docs.
- For backlink research, one link per referring domain, followed links in body content, on pages that themselves get traffic. Drop pages linking out to very many sites.

**Semrush (API with `key=` parameter, units per row)**
- Report types such as `domain_organic` (keywords a domain ranks for), `domain_organic_organic` (competitors), `phrase_this` (one keyword's volume and CPC), `phrase_related`, `phrase_kdi` (difficulty), and the backlinks overview. Set `display_limit` and `export_columns` to cap cost. **Check current docs** for column codes.

**DataForSEO (MCP or REST v3 with Basic Auth from `DATAFORSEO_LOGIN` and `DATAFORSEO_PASSWORD`)**
- `serp/google/organic/live/advanced` (live results page: organic results, People also ask, AI Overview references), `keywords_data/google_ads/search_volume/live` (volume and CPC), `dataforseo_labs/google/keyword_ideas/live`, `dataforseo_labs/google/ranked_keywords/live`, `dataforseo_labs/google/competitors_domain/live`, `backlinks/summary/live`, `backlinks/referring_domains/live`, `on_page/lighthouse`.
- Check both the outer `status_code` and `tasks[0].status_code` equal `20000`; a failed task can sit inside a successful call and look like an empty result. Read `tasks[0].cost` and keep a running total; stop and report when it reaches the user's budget.
- Default location and language are a choice: use the market the product sells into (for example `location_code` 2840 for the United States, `language_code` "en") and say which you used.
- Sanity-check live results on a brand search: if the brand's own site isn't in the top 10, the response may be bad. Retry once before using it.

**Without any paid tool:** use web search for the current top 10, autocomplete and "People also ask"; leave volume and difficulty blank (never invent them); judge difficulty from who ranks.
