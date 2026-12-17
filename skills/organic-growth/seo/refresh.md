# SEO: Refreshing pages

Part of `seo/README.md`.

Improving a page that already ranks is usually faster than winning a new search, because Google has already judged the page relevant.

**Find the candidates** (with Search Console, see `seo-data/README.md`; without it, use the user's list of key pages):

| Bucket | Signal | Fix |
|---|---|---|
| Striking distance | Average position about 5–20 with steady impressions | Add the missing section, align title and H1 with the main search, add internal links |
| Weak CTR | Top 5 with CTR well below your other pages at the same position | Title and description only |
| Decaying | Clicks down over 3+ months versus the same period last year | Refresh facts, add what's new, check if intent shifted |
| Outdated | Wrong prices, old versions, dead links, old screenshots | Update and re-date |
| Duplicates | Two posts on one intent | Merge and 301 |

Rank candidates by business value, not by impressions alone. A position-11 search that leads to signups beats a glossary term with three times the impressions.

**Refresh workflow**
1. **Record the baseline:** clicks, impressions, CTR, position and main queries for the URL, with dates.
2. **Read the current top 5** for the main search. Build a gap table: the topics, formats and facts each competitor has and the page lacks. Mark a topic high priority when 3 or more competitors cover it.
3. **Plan before writing:** keep the sections that already rank and the URL; list each H2 as keep, change or new; choose 2–3 title options. Present the plan and wait for approval when the user is reviewing.
4. **Make the smallest change that closes the gap:** answer in the first two sentences, add the missing section rather than rewriting the page, update every stale fact with its year, fix broken links, add internal links from strong related pages, and add something competitors lack.
5. **For a CTR problem, change only the title and description,** so the result can be attributed.
6. **Change the updated date only if the content changed** (`seo/eeat.md`). Keep the URL; if it must change, 301 it.
7. **Wait 3–4 weeks before judging or editing again.** Stacked changes make it impossible to know what worked.

**Shipping a new page** (so it isn't an orphan for months):
- [ ] Internal links from at least 3 relevant existing pages, with descriptive anchors
- [ ] Unique title and description matching the main search; one H1 aligned with the title
- [ ] Self-referencing canonical, indexable, returns 200, listed in the sitemap
- [ ] Main content in the server-rendered HTML
- [ ] Schema that matches the visible content
- [ ] A clear next step for the reader (product page, signup, related post)

Request indexing once in Search Console after launch, if it's connected and the user agrees. Repeating the request doesn't help.
