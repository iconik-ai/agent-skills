# SEO: Ranking triage

Part of `seo/README.md`.

Work up from the foundations and stop at the first clear failure. Fix that before looking further.

1. **Is it indexed?** Use URL Inspection in Search Console if connected, otherwise `site:domain.com/page`. If not indexed, check noindex, canonical, robots.txt, status code, and whether the content is in the raw HTML (`seo-technical/README.md`). New pages can take days to weeks.
2. **Is it the right page type?** Compare it with the dominant type in the top 10. A blog post won't rank where Google shows product pages or tools; a features page won't rank for a "pricing" search. If the type is wrong, build or retarget a page of the right type. No amount of on-page work fixes a type mismatch.
3. **Is another of your pages competing?** If two of your URLs swap places for the same search, pick one owner, merge the useful parts of the other into it, and 301 the weaker one (thresholds in `seo-data/README.md`).
4. **Is it better than what ranks?** Open the top three results. For each, write the concrete reason it wins: a better intent match, a section you lack, fresher facts, a better format (table, steps, tool), or more links. If you can't name a reason, the gap is probably authority, not content.
5. **Does it earn the click?** High impressions with low CTR for the position means a title or description problem (`seo-data/README.md`). Check the results page for ads, AI Overviews or other features that push results down before blaming the title.
6. **Does it have authority?** Count internal links in from relevant pages (not just nav and footer) and links from other sites, compared with the pages that outrank it. Point internal links first; it's free.
7. **Is it slow or broken on mobile?** Core Web Vitals are a tiebreaker between pages of similar quality, not a reason a weak page fails. Fix them, but don't expect them to lift a page that fails steps 2–4.

For each finding give: Finding | Evidence tag (confirmed, inferred, not checked) | Impact | Fix | Effort | How to verify.

**Stop rule:** after two rounds of changes that each waited 3–4 weeks and moved nothing, stop editing the page. The limit is intent or authority.
