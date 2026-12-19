# Technical SEO: Structured data

Part of `seo-technical/README.md`.

Use JSON-LD. Mark up only what the page visibly shows, keep it in the server HTML, and validate it with Google's Rich Results Test (for Google features) and the Schema.org validator (for syntax). Schema helps search engines and AI systems understand the page; it is not a ranking boost on its own.

**Types worth using**

| Type | Use on | Required or key properties |
|---|---|---|
| `Organization` | Homepage or about page, once per site | `name`, `url`, `logo`, `sameAs` (official profiles), `contactPoint` |
| `WebSite` | Homepage | `name`, `url` (helps Google show the site name) |
| `Article` / `BlogPosting` | Posts and guides | `headline`, `image`, `datePublished`, `dateModified`, `author` (a `Person` with `name` and `url`), `publisher` |
| `Person` / `ProfilePage` | Author pages | `name`, `url`, `jobTitle`, `sameAs` |
| `BreadcrumbList` | Any page with breadcrumbs | `itemListElement` with `position`, `name`, `item` |
| `Product` + `Offer` | Product pages | `name`, `image`, `offers` (`price`, `priceCurrency`, `availability`); `review` or `aggregateRating` only from real, visible reviews |
| `SoftwareApplication` | App and SaaS pages | `name`, `applicationCategory`, `operatingSystem`, `offers` |
| `LocalBusiness` subtype | Location pages | `name`, `address` (`PostalAddress`), `telephone`, `openingHoursSpecification`, `geo`, `url`, a unique `@id` per location |
| `VideoObject` | Pages with an embedded video | `name`, `description`, `thumbnailUrl`, `uploadDate`, `duration`, `contentUrl` or `embedUrl` |
| `Event` | Public events | `name`, `startDate`, `location`, `offers` |
| `JobPosting` | Job pages | `title`, `description`, `datePosted`, `hiringOrganization`, `jobLocation` |
| `ItemList` | List and roundup pages | `itemListElement` with `position` and `url` or `name` |
| `QAPage` / `DiscussionForumPosting` | Real user Q&A and forum threads | `mainEntity` with the question and answers |

Combine several types on one page with `@graph`, and link entities with `@id` (for example, an article's `publisher` pointing to the `Organization` `@id`).

**Retired or restricted Google features** (check current docs; Google's supported list is at the "structured data search gallery"):
- `HowTo` rich results were retired in 2023. Don't add HowTo markup for a Google feature.
- `FAQPage` rich results were limited to government and health sites in 2023, and sources report Google retired them entirely in 2026. Don't add FAQPage for a Google feature. Existing FAQPage markup that matches visible Q&A can stay; it's low priority, not an error. Visible question-and-answer sections still help readers and AI answers (`geo/README.md`).
- The sitelinks search box (`SearchAction`) was retired in 2024.
- Don't use `Review` or `AggregateRating` for your own business on your own site, for competitors' products, or from reviews that aren't shown on the page.

**Validation checklist:** `@context` is `https://schema.org`; the type is supported and not retired for the purpose claimed; required properties present; URLs absolute; dates in ISO 8601; no placeholder text; values match the visible page.
