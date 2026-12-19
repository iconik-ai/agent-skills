# SEO data: Search Console

Part of `seo-data/README.md`.

**What it measures:** clicks, impressions, click-through rate (CTR) and average position for Google Search, by query, page, country, device, date and search appearance.

**Caveats to state when relevant**
- Data arrives with about a 2–3 day delay and is kept for about 16 months. Dates are Pacific Time.
- Position is an average of the top position across impressions; 1 is the top. A page at "8.4" may rank 3 for some searches and 15 for others.
- Rare queries are anonymised and left out of query-level rows, so query rows don't add up to the site total. For totals, query with no `query` or `page` dimension.
- AI Mode and AI Overview clicks and impressions are counted inside normal Web totals; you can't separate "classic" from "AI" traffic in the standard report. Sources report a separate generative AI report (impressions only) added in 2026: **check current docs** before relying on it.
- Sources report a Search Console logging error that made impressions, CTR and position unreliable between May 2025 and April 2026 (clicks unaffected, no backfill). **Check Google's data anomalies page**, and compare clicks, not impressions, across that window.
- Brand searches have much higher CTR than non-brand ones. Analyse them separately.

**API request shape** (Search Analytics, `POST https://www.googleapis.com/webmasters/v3/sites/{siteUrl}/searchAnalytics/query`; `siteUrl` is `sc-domain:example.com` for a domain property or the URL-encoded prefix for a URL-prefix property):

```json
{
  "startDate": "2026-10-01",
  "endDate": "2026-10-28",
  "dimensions": ["query", "page"],
  "type": "web",
  "dimensionFilterGroups": [{
    "filters": [
      { "dimension": "country", "operator": "equals", "expression": "usa" },
      { "dimension": "query", "operator": "excludingRegex", "expression": "(?i)brandname|brand name" }
    ]
  }],
  "rowLimit": 25000,
  "startRow": 0,
  "dataState": "final"
}
```

- Dimensions: `query`, `page`, `country` (ISO 3166-1 alpha-3, for example `usa`), `device` (`DESKTOP`, `MOBILE`, `TABLET`), `date`, `searchAppearance`.
- Filter operators: `equals`, `notEquals`, `contains`, `notContains`, `includingRegex`, `excludingRegex` (RE2 syntax).
- `type`: `web` (default), `image`, `video`, `news`, `discover`, `googleNews`. Discover and Google News don't support the `query` dimension or position.
- Up to 25,000 rows per request; page with `startRow` until fewer rows come back. Google documents a cap on total rows per day per search type: **check current docs** for very large sites.
- An MCP tool usually takes the same fields with friendlier names (`period: "28d"`, `dimensions`, `filters`, `limit`). If it caps rows (for example at 500), page with an offset or narrow with filters, so results aren't silently cut.

**URL Inspection** (`POST https://searchconsole.googleapis.com/v1/urlInspection/index:inspect` with `inspectionUrl` and `siteUrl`). Read `indexStatusResult`: `verdict`, `coverageState`, `robotsTxtState`, `indexingState`, `pageFetchState`, `lastCrawlTime`, `userCanonical` vs `googleCanonical` (if they differ, Google chose another canonical). The quota is about 2,000 inspections per property per day, so inspect priority pages (15–25 per pass), not the whole site.

**Sitemaps** (`GET .../sites/{siteUrl}/sitemaps`): per sitemap, `errors`, `warnings`, `isPending`, `lastDownloaded` and `contents[].submitted`. Submitted counts are not indexed counts; use URL Inspection or the Pages report for that.

**CSV export** (Performance → Export → Download CSV): a zip with `Queries.csv`, `Pages.csv`, `Countries.csv`, `Devices.csv`, `Search appearance.csv`, `Dates.csv` and `Filters.csv`. Columns are typically `Top queries` (or `Top pages`), `Clicks`, `Impressions`, `CTR`, `Position`; with a date comparison each metric appears twice, prefixed with the period (for example `Last 3 months Clicks`, `Previous 3 months Clicks`). CTR is a string like `3.4%`. The interface exports at most 1,000 rows per table, and queries and pages are exported separately, so a CSV can't show which page ranks for which query. Read the header row rather than assuming names; they change with language and comparison mode. `Filters.csv` records the date range and filters: quote it as the source.
