# SEO data: Bing Webmaster Tools

Part of `seo-data/README.md`.

Bing's index feeds Bing, DuckDuckGo results in part, and Microsoft Copilot, and several AI assistants use Bing results. It is free and often overlooked.

- **CSV:** Search Performance → export queries and pages (clicks, impressions, CTR, average position). Also useful: Site Explorer, SEO Reports and Backlinks.
- **API:** a JSON API with methods such as `GetQueryStats`, `GetPageStats`, `GetRankAndTrafficStats`, `GetCrawlIssues`, `GetUrlInfo` and `GetLinkCounts` (**check current docs** for names and parameters). It takes the key as a query parameter, so build the URL from the environment variable and never echo it.
- Compare Bing and Google query lists: queries Bing sends clicks for that Google doesn't (and the reverse) often show a page that one engine understands and the other doesn't.
- IndexNow (instant URL submission to Bing and other engines, not Google) is a write action. Recommend it; set it up only with approval.
