# SEO data (optional)

Everything in this skill works without data. When data **is** available, use it to replace guesses with facts, and tag every number with its source and date range.

## Files in this folder

Read only the files the task needs.

| File | Read it for |
|---|---|
| `seo-data/search-console.md` | Queries, pages, indexing |
| `seo-data/ga4.md` | Organic sessions, conversions, AI referrals |
| `seo-data/pagespeed.md` | Core Web Vitals field and lab data |
| `seo-data/bing.md` | Bing data and IndexNow |
| `seo-data/seo-tools.md` | Paid tools, only if connected |
| `seo-data/standard-analyses.md` | Ready-made analyses on the data |

## Rules

- **Use what is already there.** Look for, in this order:
  1. an MCP server the agent already has (tool names usually contain `search_console`, `gsc`, `webmasters`, `analytics`, `ga4`, `pagespeed`, `ahrefs`, `semrush`, `dataforseo` or `bing`),
  2. keys in a local `.env` file (see "Detecting keys" below),
  3. CSV exports the user provides.
- **Never ask for API keys, passwords or tokens in chat**, and never print them. If a source isn't connected, say what it would add and how the user can connect or export it, then carry on without it.
- **Read only.** Don't submit sitemaps, request indexing, send IndexNow pings, use Change of Address, or change any setting without the user's go-ahead. Those are write actions.
- **Watch paid usage.** DataForSEO, Ahrefs and Semrush charge per call or per row. Estimate the cost before a large pull, set row limits, cache raw responses in the project (for example `seo/data/`) and reuse them for about a week.
- **Prefer first-party sources.** Search Console and GA4 are measurements of the user's own site. Third-party tools (Ahrefs, Semrush, DataForSEO) estimate volumes and traffic from their own panels; label those numbers **estimated**.
- **Privacy:** keep raw query exports out of public repos. Don't suggest a new hosted service that would store the user's Search Console data unless the user chooses it.
- Label findings **confirmed** (from data or a fetched page), **inferred** or **not checked**, and name the source and date range: "confirmed, Search Console, 2026-10-01 to 2026-10-28".

### Detecting keys

Check whether a variable exists without printing its value, for example `grep -q '^AHREFS_API_KEY=' .env && echo present`. Common names (projects vary):

| Source | Typical variables |
|---|---|
| Google (Search Console, GA4) | `GOOGLE_APPLICATION_CREDENTIALS` (path to a service account file), `GSC_SITE_URL`, `GA4_PROPERTY_ID` |
| PageSpeed / CrUX | `PAGESPEED_API_KEY`, `CRUX_API_KEY` or `GOOGLE_API_KEY` |
| Bing Webmaster | `BING_WEBMASTER_API_KEY` |
| DataForSEO | `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD` |
| Ahrefs | `AHREFS_API_KEY` |
| Semrush | `SEMRUSH_API_KEY` |

When a call needs a key, read it from the environment inside the command (`"$AHREFS_API_KEY"`) so it never appears in the transcript.

## Output

Give a table of findings:

| Finding | Evidence (source, date range, tag) | Impact | Fix | Effort | How to verify |
|---|---|---|---|---|---|

Then the top 3 actions for this week, and the date to re-pull the data (usually 28 days after the change ships).
