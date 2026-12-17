# Technical SEO: hreflang

Part of `seo-technical/README.md`.

Only needed when the same content exists in several languages or for several countries.

- **URL structure:** subfolders (`/de/`, `/fr/`) are simplest; country domains (`example.de`) are a strong country signal; subdomains work; `?lang=` parameters are not recommended. Every locale has its own URL; don't serve different languages at one URL based on IP or browser language.
- **Codes:** ISO 639-1 language (`en`, `de`, `ja`, not `eng` or `jp`), optionally with an ISO 3166-1 region (`en-GB`, not `en-UK`; `pt-BR`). A region alone is invalid. Script subtags such as `zh-Hans` and `zh-Hant` are allowed.
- **Self-reference and return links:** each page lists every version including itself, and every version links back. One-way annotations are ignored.
- **Canonicals:** each locale page canonicals to itself. Never canonical one language to another. Hreflang URLs must be the canonical URLs, return 200 and be indexable.
- **`x-default`:** recommended for a language picker or fallback page.
- **Method:** HTML `<link rel="alternate" hreflang>` tags for small sites; XML sitemap annotations for large sites or several domains; HTTP headers for PDFs. Use one method, or make them agree.
- **Translation quality:** translate the main content, not only the navigation. Thin or machine-translated locale pages with no real demand can hurt the site; don't create locales you can't make useful.
- Search Console no longer has a manual country-targeting setting; hreflang and content are the levers.
