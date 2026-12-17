# SEO: Programmatic pages

Part of `seo/README.md`.

Pages built from data, such as integrations, templates, glossaries, locations or "[product] for [industry]", can work at scale only if each page is useful on its own. The test: would this page be worth publishing if no similar page existed?

**Safer at scale:** integration pages with real setup steps, template or tool pages with something to use or download, glossary pages with a real definition and example, data pages with unique numbers per record.

**High risk:** location pages where only the city name changes, "best [tool] for [industry]" with nothing industry-specific, "[competitor] alternative" pages without real comparison data, and AI-generated pages nobody reviewed. These are the doorway and scaled-content patterns from `seo/eeat.md`.

**Guardrails** (rules of thumb, not Google thresholds):
- **The swap test:** if you can swap the variable (city, tool, industry) and the text still reads correctly, the page is a template, not content.
- **Unique value per page:** each page needs data, examples or sections that exist only on that page. If most of the body is shared boilerplate, merge the records into one page or drop them.
- **Data first:** proprietary or product-derived data is the strongest basis; public data anyone can copy is the weakest. Each record needs enough distinct fields to make a distinct page. Hide sections when a record has no data for them, rather than filling them with filler.
- **Metadata:** titles and descriptions must differ in substance, not only in the swapped variable.
- **Roll out in batches:** publish a sample (tens of pages, not thousands), have a person review a sample of every batch, then watch indexing and rankings for 2–4 weeks before the next batch.
- **Index control:** self-referencing canonicals; noindex or don't generate pages that fail the gates; keep noindexed pages out of the sitemap; `lastmod` from the real data update time; a separate sitemap per page type so indexing rates can be compared.
- **Linking:** a hub per page type, 3–5 related-page links per page based on shared attributes, breadcrumbs.

**Output:** the pattern and variables, the data source and its gaps, the template with which sections are fixed and which are data-driven, the swap-test result on 3 sample pages, the batch plan, and the indexing metrics to watch (pages indexed ÷ pages submitted, per sitemap).
