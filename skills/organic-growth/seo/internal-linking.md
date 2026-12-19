# SEO: Internal linking

Part of `seo/README.md`.

Internal links tell search engines which pages matter and what they're about, and they move readers from the posts that get traffic to the pages that convert. On most product sites, informational posts earn most of the visits and links while the pricing, feature, use-case and comparison pages get almost none in body copy. Fixing that needs no new content.

**Structure**
- Every important page within 3 clicks of the homepage. Go as flat as the navigation allows.
- Readable URLs that reflect the hierarchy: `/features/name`, `/blog/slug`, `/vs/competitor`, `/integrations/name`, `/docs/section/page`. One parent per page type; don't mix `/features/x` and `/product/y`.
- Prefer subfolders (`/blog`) to subdomains (`blog.`) for content you want to share the main site's authority and internal links.
- 4–7 items in the main navigation, as real `<a href>` links in the server HTML (not click handlers). Keep off-topic and noindexed pages out of the main nav.
- Breadcrumbs that mirror the URL path, with `BreadcrumbList` schema.
- Hub pages for each topic or section once it has 2 or more child pages: the hub links to every child, each child links back to the hub, and siblings link to each other where relevant.

**Linking workflow**
1. **Map the graph.** List every page and count its *contextual* inbound links (links in body copy). Nav, footer and sidebar links are repeated template links; count them separately. Sources: a crawl, the repo's content files, or Search Console's Links report (Top linked pages, internal).
2. **Classify:**
   - *Targets*: money pages (pricing, features, use cases, comparisons, integrations, tools) and pages you're pushing from `seo/refresh.md`. Fewer than 3 contextual inbound links means underlinked; fix those first.
   - *Sources*: the pages with the most clicks or external links. They have authority to pass on.
   - *Orphans*: pages with no inbound internal links at all. Link them or remove them.
3. **Add links from sources to targets** only where the source already discusses the target's topic. 1–3 new target links per source post, at most one inline link per target per post, and at least one in the first 40% of the body, where readers and crawlers find it.
4. **Anchors:** 3–7 descriptive words that say what the target does ("check your DMARC record", not "click here" or "learn more"). Vary anchors across the site; the same exact anchor used on many pages looks manufactured. Never add `nofollow` to internal links.
5. **Edit minimally:** wrap an existing phrase if it fits, or add one sentence that's useful on its own. A "Related posts" block at the bottom is a supplement, not the fix.
6. **Report before and after:** Target | Contextual inbound before | After | Distinct anchors | Source pages. List remaining orphans with the reason.

**Cross-links that should exist:** blog post → its hub plus 1–2 posts in the same cluster; comparison page → comparison index, 2 sibling comparisons, pricing; tool page → related tools and the post that explains the concept; use-case page → pricing and the features that persona uses.
