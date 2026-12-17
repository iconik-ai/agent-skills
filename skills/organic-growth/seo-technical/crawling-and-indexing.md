# Technical SEO: Crawling and indexing

Part of `seo-technical/README.md`.

**robots.txt**
- Controls crawling, not indexing. A page blocked in robots.txt can still be indexed from links, without its content. To keep a page out of the index, allow crawling and use `noindex`.
- Don't block CSS or JavaScript the page needs to render.
- A robots.txt that returns a 5xx error can make crawlers stop crawling the site. Make sure it returns 200 (or 404 if you have none).
- AI crawler rules are covered in `geo/README.md`. Blocking a training crawler (for example `GPTBot`, `ClaudeBot`, `Google-Extended`) is a separate decision from blocking a search crawler (for example `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`); blocking `Google-Extended` does not affect Google Search.

**noindex**
- Use it for thank-you pages, internal search results, thin tag pages, staging sites and filtered views with no search value.
- Put it in the server HTML or the `X-Robots-Tag` header. If the raw HTML says `noindex` and JavaScript removes it later, Google may still honour the `noindex`.
- The most common launch disaster is a staging `noindex` or `Disallow: /` shipped to production. Check both after every launch and migration.

**Canonicals**
- Every indexable page has a self-referencing canonical, as an absolute URL, in the server HTML.
- The canonical target must return 200, be indexable and not redirect.
- Use the same canonical in raw and rendered HTML; if they differ, Google may pick either.
- Canonical is a hint. Google may choose a different one if internal links, sitemaps and redirects point elsewhere. Make all of them agree.
- Never canonical every page to the homepage, page 2+ of a series to page 1, or one language version to another.
- After a canonical fix, give Google a couple of weeks before deciding it failed.

**Status codes**
- 301 or 308 for permanent moves, 302 or 307 only for temporary ones.
- 404 or 410 for removed pages with no replacement. Redirecting many removed pages to the homepage is treated as soft 404s.
- A page that shows "not found" or an empty shell with a 200 status is a soft 404. Return the real status.
- Google doesn't render JavaScript on non-200 pages, so anything injected on an error page is invisible.

**Redirects**
- One hop. Collapse chains so every old URL goes straight to its final destination.
- No redirect loops, and no redirects to pages that 404.
- Update internal links to point at the final URL rather than relying on redirects.

**Duplicates and parameters**
- Pick one form for protocol, host, trailing slash and letter case; 301 the rest.
- Sorting, tracking and session parameters should canonical to the clean URL. Keep session IDs out of URLs.
- Faceted navigation (filters) can create millions of URLs. Let only filter combinations with real search demand be indexable; canonical or noindex the rest, and don't link to endless combinations.

**Pagination and infinite scroll**
- Each page in a series has its own URL, its own self-referencing canonical, and plain `<a href>` links to the next pages. Google no longer uses `rel=next/prev`.
- Infinite scroll and "load more" need real paginated URLs behind them.

**Crawl budget** matters mostly for sites with tens of thousands of URLs or more. Signs of trouble: important pages crawled rarely, many "Discovered, currently not indexed" pages in Search Console. Fixes: remove junk URLs, speed up server responses, fix redirect chains, keep the sitemap clean.

**Size:** Google processes only the first part of a large HTML file (documented as the first 2 MB for HTML; **check current docs**). Huge inline images, CSS or scripts can push content and JSON-LD past the cut.
