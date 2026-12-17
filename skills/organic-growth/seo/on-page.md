# SEO: On-page checklist

Part of `seo/README.md`.

Lengths below are display rules of thumb. Google cuts titles and snippets by pixel width and publishes no character limit.

**Title tag**
- About 50–60 characters, with the important words in the first 50. Main search near the start.
- Pattern: `[main search] + [reason to click] + [brand, if it helps]`. The reason to click is a specific outcome, scope ("for Shopify stores"), format ("free template") or freshness. An unknown brand at the start wastes space; put it last or leave it out.
- Match the page type shown in the results: `How to Fix [Problem]`, `[A] vs [B]: [the deciding difference]`, `[N] Best [Things] for [Audience]`, `What Is [Term]?`, `[Brand] Pricing: Plans and Costs`.
- Unique on the site. Use a year, "free" or a number only if the page delivers it.
- Google rewrites titles that are too long, stuffed, generic or out of line with the H1. If Search Console or a live search shows a different title from yours, tighten it and align it with the H1.

**Meta description**
- About 140–160 characters. Name the pain and the result, written for this page. It doesn't affect ranking but it does affect clicks, and Google often replaces it with a passage from the page.
- Don't repeat the title, and don't end every page with the same stock call to action. Templated descriptions across a site are a quality problem even when each string is unique.

**URL**
- Short, lowercase, hyphens, no dates, no IDs, no query parameters: `/fix-claude-skill-not-loading`.
- Never change a slug to chase a year or a keyword. If a URL must change, 301 it (see `seo-technical/README.md`).

**Headings and structure**
- Exactly one H1, aligned with the title. H2s for the sub-questions people ask (from "People also ask" and the headings of the top results). Use real questions as H2s where it reads naturally. Don't skip levels.
- Replace vague headings ("Overview", "Details", "Conclusion") with the question or claim the section answers.

**Answer first**
- A 40–60 word direct answer under the H1, before any background. Also a one or two sentence answer at the top of each H2 section. This serves readers, featured snippets and AI answers (`geo/README.md`).

**Depth and format**
- Cover what the top results cover, plus something they don't: your data, steps you ran, screenshots, a failure case, a decision rule.
- Use the format the search calls for: numbered steps for tasks, a real HTML table for comparisons, specs or prices, a short definition for "what is" searches, a working tool for "calculator" or "checker" searches.
- Word count is not a ranking factor. Write until the question is fully answered, then stop.

**Internal links**
- 3–5 contextual links out to related pages, and at least 3 links in from relevant existing pages (see `seo/internal-linking.md`). Descriptive anchors of a few words that say what the target page does.

**Media**
- Original screenshots or diagrams beat stock images. Descriptive file names, alt text that says what the image shows, explicit width and height (details in `seo-technical/README.md`).

**Schema**
- `Article` or `BlogPosting` with author, `datePublished` and `dateModified`; `BreadcrumbList`; `Product` or `SoftwareApplication` on product pages. Only mark up what the page visibly shows. Which types still produce Google features is in `seo-technical/README.md`.

**Trust signals**
- Named author with a bio page, first-hand detail, sources linked, a visible published date and an updated date that changes only when the content really changed (`seo/eeat.md`).

**Output for a page review:** a scorecard of at most 10 rows (Check | Status: pass or fix | Evidence | Fix), then the rewritten title, description, H1, opening answer and H2 outline. If the page already passes, say so and stop. Small cosmetic edits that change no structure or substance are not worth shipping.
