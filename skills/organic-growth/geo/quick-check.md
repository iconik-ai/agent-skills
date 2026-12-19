# GEO: The 15-minute check

Part of `geo/README.md`.

For one page or a quick question. Report each line as pass, fail or not checked.

1. **Access:** robots.txt allows the search crawlers in `geo/crawlers.md`, the page returns 200, and there is no `noindex` or `nosnippet`.
2. **Raw HTML:** with JavaScript off (or `curl` the URL), the main text, headings, prices and links are present.
3. **Answer first:** the page and each main section open with a direct answer of a few sentences that names the subject.
4. **Facts:** numbers, limits, prices and versions are in visible text, with sources and an updated date.
5. **Entity:** the page names the brand the same way as the homepage and profiles, and the homepage has Organization schema with `sameAs`.
6. **Bing:** `site:` search on Bing shows the page.
7. **One live test:** ask one assistant the page's main question with web search on. Record whether the page or brand appears (one run is an anecdote; say so).

Output: the 7 lines, then the top 3 fixes. Suggest the full audit (`geo/audit.md`) if 3 or more lines fail.
