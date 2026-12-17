# Technical SEO: Sitemaps

Part of `seo-technical/README.md`.

- List only canonical, indexable URLs that return 200. No redirects, no noindexed pages, no parameter URLs.
- At most 50,000 URLs and 50 MB uncompressed per file; use a sitemap index above that. An index can't list another index.
- `lastmod` in W3C date format, set to the last real content change. Google ignores `lastmod` on sites where it's always "today". All entries sharing one date is a sign it's fake.
- `priority` and `changefreq` are ignored by Google; they can stay but don't need work.
- Split by page type (posts, products, locations, programmatic pages) so indexing rates per type are visible in Search Console.
- Reference the sitemap in robots.txt and submit it in Search Console and Bing Webmaster Tools (submitting is a write action; ask first).
- Compare: pages in the sitemap vs pages found by crawling vs pages indexed. Gaps in either direction are findings.
