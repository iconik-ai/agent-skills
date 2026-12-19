# Technical SEO: Migrations

Part of `seo-technical/README.md`.

## Migrations and URL changes

Covers domain changes, rebrands, `blog.` to `/blog` moves, platform changes and bulk slug changes. Done badly, this is the fastest way to lose search traffic.

**Fatal mistakes**
- Redirecting everything to the homepage (treated as soft 404s; inner pages lose their link value).
- Chains (http → https → old slug → new domain). Collapse to one hop.
- Shipping a staging `noindex` or `Disallow: /`.
- Blocking the old domain in robots.txt, so crawlers never see its redirects.
- Forgetting old URLs that aren't in the current sitemap but still have links.
- Removing redirects after a few months. Links to old URLs last for years; keep redirects permanently and keep the old domain registered with valid HTTPS.

**Workflow**
1. **Inventory every old URL** from the union of: the old sitemap(s), the site's routes or CMS export, Search Console pages with clicks or impressions over the last 16 months, analytics landing pages over 12 months, and URLs with external links (from an SEO tool or Search Console's Links report). Normalise (lowercase host, no query strings or fragments, one trailing-slash form) and deduplicate.
2. **Map each old URL to one new URL:** same content to its new location; merged content to the page that absorbed it; deleted content with links or traffic to the closest equivalent, or restore it; deleted content with no links and no traffic can return 410. Never map to the homepage by default.
3. **Write the redirect map** (`old_url,new_url`) and confirm every new URL returns 200 before launch.
4. **Implement** with the host's bulk redirect feature, server config or framework redirects, using 301 or 308.
5. **Verify before and after cutover:** for every row, the first response is 301 or 308, the destination matches the map, it takes one hop (two only where the platform forces https first), and the final status is 200. Done means zero failures.
6. **Update everything that names the old URLs:** canonicals, internal links, sitemaps (new sitemap lists only new URLs; keep the old sitemap reachable for a while so crawlers revisit the old URLs and see the redirects), hreflang, Open Graph URLs, structured data.
7. **For a domain change:** verify both properties in Search Console and use its Change of Address tool (ask first; it's a write action). Add the old name to `Organization` `alternateName` and say "formerly [old name]" on the about page, so search engines and AI systems connect old mentions to the new brand.
8. **Ask for the most valuable links to be updated:** list the top referring pages to old URLs and draft short, specific update requests for the user to send.

**Monitor:** day 1, the redirect check passes and Search Console shows no spike in blocked or noindexed pages. Weeks 1–4, indexed pages on the new property rise as the old one falls; a flat count after about two weeks suggests a blocker. Expect some fluctuation for several weeks.

## Catching regressions after deploys

Releases break SEO quietly. For the 10–20 most important URLs, keep a baseline of: status code, title, meta description, canonical, meta robots, H1, the list of H2s, JSON-LD types, and Core Web Vitals. After a release, compare and flag:

| Change | Severity |
|---|---|
| Status no longer 200, `noindex` added, canonical changed to another URL, robots.txt blocks the page | Critical |
| Title or H1 removed or changed, main content missing from raw HTML, schema removed or invalid | High |
| Description changed, H2s changed, LCP or CLS moved from good to needs improvement | Medium |
