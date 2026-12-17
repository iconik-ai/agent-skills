# Technical SEO: make pages crawlable, indexable and fast

Nothing in `seo/README.md` counts if search engines can't fetch, render and index the page. Run these checks once per site, after big releases, and whenever a page won't index. Data sources (URL Inspection, PageSpeed, CrUX, Bing) are in `seo-data/README.md`; everything here also works with only fetched pages.

Search engine documentation changes often. Items marked **check current docs** were accurate when written but should be confirmed before you quote them.

## Files in this folder

Read only the files the task needs.

| File | Read it for |
|---|---|
| `seo-technical/crawling-and-indexing.md` | robots.txt, status codes, canonicals, noindex |
| `seo-technical/rendering.md` | JavaScript and server HTML |
| `seo-technical/sitemaps.md` | XML sitemaps |
| `seo-technical/speed-and-mobile.md` | Core Web Vitals and mobile |
| `seo-technical/images.md` | Formats, sizes, alt text, image search |
| `seo-technical/schema.md` | Schema types and what still shows |
| `seo-technical/hreflang.md` | International sites |
| `seo-technical/migrations.md` | URL changes and catching regressions after deploys |

## Quick audit

| Check | How to check without tools | What good looks like | Severity if it fails |
|---|---|---|---|
| Status | Fetch the URL, read the status code | 200 for live pages; 301 or 308 for moved; 404 or 410 for gone | Critical |
| Indexable | Meta robots in the HTML and the `X-Robots-Tag` response header | No stray `noindex` on pages meant to rank | Critical |
| robots.txt | Fetch `/robots.txt` | Important paths and CSS/JS allowed; sitemap listed; returns 200 or 404, never 5xx | Critical |
| Canonical | `<link rel="canonical">` in the server HTML | Absolute URL, points to itself or the right main version, returns 200 | High |
| One main URL | Fetch the http, https, www, non-www and trailing-slash versions | Each reaches the main URL in one 301 hop | High |
| Rendering | Compare the raw HTML with the page in a browser | Main content, headings, links, title, canonical and schema in the raw HTML | High |
| Sitemap | Fetch `/sitemap.xml` or the one robots.txt lists | Only canonical 200 URLs, real `lastmod` dates | Medium |
| Internal links | Crawl or fetch links on key pages | No links to 404s or redirects; important pages within 3 clicks | Medium |
| Core Web Vitals | PageSpeed Insights (`seo-data/README.md`) | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at the 75th percentile | Medium |
| Mobile | Fetch at a phone width and read the layout | Same main content as desktop, readable without zoom, no sideways scroll | High |
| HTTPS | Fetch over http and https | https everywhere, valid certificate, no mixed content | High |
| Structured data | JSON-LD blocks in the HTML (rendered, see `seo-technical/schema.md`) | Valid, matches visible content, uses supported types | Low to medium |

Report each failure as: Check | Evidence (the exact header, tag or status you saw) | Fix | Severity. Don't score what you didn't measure; list it as not checked.

## Output

A technical audit ends with the findings table from `seo/README.md` (Finding | Evidence | Impact | Fix | Effort | How to verify), grouped as: fix now (blocks indexing), this week, this month, backlog. Then the top 3 actions.
