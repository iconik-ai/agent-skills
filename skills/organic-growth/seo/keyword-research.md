# SEO: Keyword research

Part of `seo/README.md`.

Start from the pains in `growth-brief.md`, not from a keyword tool.

1. **Turn each pain into searches.** Write the words a person types when they have the problem, not your product's name for it. For example, "claude code skill not loading", not "skill management platform". Sources for real wording: support tickets, sales notes, Reddit and HN threads, reviews of competitors, and your own Search Console queries.
2. **Widen the list.** For each seed, read the autocomplete suggestions, "People also ask", related searches, and the titles of the current top 10. Add modifiers people really use: "how to", "fix", "vs", "alternative", "best … for …", "template", "example", "pricing", "without …". If SEO data is connected, add volumes and the queries you already rank for (`seo-data/README.md`). Without data, leave volume blank and say so; never invent a number.
3. **Read the results page for each main search** before deciding anything. Record the dominant page type (guide, list, tool, product page, comparison, forum thread, video), the angle, the freshness, and what every result leaves out. The results page is the brief: it shows what Google currently thinks the searcher wants.
4. **Label the intent of each search:**
   - *Problem*: "why X fails", "how to fix X", an error message. The best fit for pain-first content.
   - *How-to*: "how to do X".
   - *Comparison*: "X vs Y", "X alternatives", "best X for Y".
   - *Product*: your brand name, pricing, docs, login. Keep these out of content planning; they belong to product pages.
5. **Cluster by shared results, not shared words.** Two searches belong on one page when Google already serves mostly the same pages for both. Rule of thumb, comparing the top 10 of each:

   | Shared URLs in the top 10 | Decision |
   |---|---|
   | 4 or more | Same page |
   | 2–3 | Same page only if the dominant page type matches; otherwise separate pages that link to each other |
   | 0–1 | Separate pages |

   Compare each search to the cluster's main search, not to every member, or clusters chain together until one page targets three intents. Without a SERP tool, do this by hand for the top 10–20 searches only.
6. **One main search per page.** Two of your pages must never target the same cluster. Check the existing site (sitemap, blog folder, Search Console pages) before proposing a new page; if a page already covers the intent, improve it instead.
7. **Prioritise:** (pain severity × fit with what you can prove) ÷ difficulty. Difficulty without a tool: who ranks (big brands, forums, small sites), how specific and recent their pages are, and whether the results match the intent well. Forum threads and thin or outdated pages in the top 10 are a sign of an open search. A new site should start with specific long-tail problem searches, not broad head terms.

**Deliver** a table: Cluster | Main search | Other searches | Intent | Dominant page type in results | Page (new or existing URL) | Priority | Evidence (confirmed, inferred or not checked).
