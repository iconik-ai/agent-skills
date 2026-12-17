# SEO data: GA4

Part of `seo-data/README.md`.

**What it measures:** what visitors did after they arrived: sessions, engagement and key events (signups, purchases), by landing page and traffic source.

**Landing page report via the Data API** (`POST https://analyticsdata.googleapis.com/v1beta/properties/{id}:runReport`):

```json
{
  "dateRanges": [
    { "startDate": "28daysAgo", "endDate": "yesterday" },
    { "startDate": "56daysAgo", "endDate": "29daysAgo" }
  ],
  "dimensions": [{ "name": "landingPage" }, { "name": "sessionDefaultChannelGroup" }],
  "metrics": [
    { "name": "sessions" }, { "name": "engagedSessions" }, { "name": "engagementRate" },
    { "name": "keyEvents" }, { "name": "sessionKeyEventRate" }, { "name": "totalUsers" }
  ],
  "dimensionFilter": {
    "filter": { "fieldName": "sessionDefaultChannelGroup",
                "stringFilter": { "matchType": "EXACT", "value": "Organic Search" } }
  },
  "orderBys": [{ "metric": { "metricName": "sessions" }, "desc": true }],
  "limit": 500
}
```

- Useful dimensions: `landingPage`, `landingPagePlusQueryString`, `pagePath`, `sessionSource`, `sessionMedium`, `sessionSourceMedium`, `sessionDefaultChannelGroup`, `pageReferrer`, `deviceCategory`, `country`, `date`.
- Useful metrics: `sessions`, `engagedSessions`, `engagementRate`, `keyEvents` (formerly "conversions"), `keyEvents:<event_name>` for one event such as `keyEvents:sign_up`, `sessionKeyEventRate`, `totalRevenue`, `newUsers`.
- `matchType` options: `EXACT`, `BEGINS_WITH`, `ENDS_WITH`, `CONTAINS`, `FULL_REGEXP`, `PARTIAL_REGEXP`. Combine filters with `andGroup`, `orGroup` or `notExpression`. Up to 4 date ranges per request.
- Quotas are token-based per property; keep reports small and set `"returnPropertyQuota": true` if you run many.
- GA4 has no query data for organic search. Join GA4 landing pages to Search Console pages on the URL path to connect searches to outcomes.

**CSV export** (from a report or an Exploration): the file starts with comment lines beginning with `#` (property, date range), then a header row such as `Landing page`, `Session default channel group`, `Sessions`, `Engaged sessions`, `Key events`. Skip the `#` lines when parsing and quote the date range from them.

**AI assistant referrals.** Filter `sessionSource` with `PARTIAL_REGEXP`:

```
(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|copilot\.cloud\.microsoft|edgeservices\.bing\.com|meta\.ai|deepseek\.com|grok\.com|you\.com|phind\.com|poe\.com|mistral\.ai)
```

- ChatGPT often adds `utm_source=chatgpt.com` to links, so it appears as the source even without a referrer.
- Sources report GA4 added a default "AI assistants" channel in 2026 (**check current docs**). If it exists, compare it with this regex; it may miss assistants such as Perplexity.
- Treat the result as a floor. Many AI-driven visits arrive with no referrer (counted as Direct) or later through a branded Google search. Google AI Overviews and AI Mode traffic arrives as `google / organic` and can't be separated in GA4.
- Recommend the user add a custom channel group rule with this regex so AI traffic shows as its own channel. That's a settings change: suggest it, don't make it.
