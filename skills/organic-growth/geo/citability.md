# GEO: Citability

Part of `geo/README.md`.

Assistants quote passages, not pages. Write every important section so it still makes sense when lifted out alone. This is the same advice as good writing for people, so don't write separate "AI versions" of pages, and don't chop pages into tiny fragments.

## Passage rules

- **Answer first.** Open the page, and each H2, with a direct answer of about 40 to 60 words. That length is a heuristic, not a measured optimum.
- **Question-shaped headings** that match the buyer prompts ("How much does Acme cost for a team of 10?").
- **Name the subject.** "Acme Deploy runs builds in containers" instead of "It runs them". Avoid openers like "This", "However" or "As mentioned above".
- **Specific, checkable facts:** numbers with units, limits, prices, versions, dates, named tools and named comparisons. "Free plan: 1 app, 512 MB RAM" gets quoted. "Generous free tier" doesn't.
- **Attribute claims.** Link the source for any number that isn't yours, and name the person behind a quote with their role.
- **Original information** is the strongest reason to cite you: your own benchmarks, data, screenshots, failure cases and worked examples. Store them as proof in `growth-brief.md`.
- **Dates.** Show "Updated [date]" on pages that change, and change it only when the content really changed. Date facts that age ("4.6 on G2 as of November 2026").
- **Facts in visible text.** Prices, ratings and specs that exist only in images, tabs that need clicks, or JSON-LD often go unseen.

## Before and after

Before (not quotable):

> If you've ever struggled with slow deploys, you're not alone. There are lots of ways to fix it, and our platform makes it seamless.

After (quotable; illustrative numbers):

> Slow Node.js deploys usually come from reinstalling dependencies on every build. Caching `node_modules` between builds by lockfile hash cut our median build from 94 s to 31 s across 1,200 builds in October 2026. Acme Deploy does this by default; on other hosts, add a cache step keyed on `package-lock.json`.

Match the page shape to the prompt: a definition then an example for "what is X", numbered steps for "how to", a verdict and table for "X vs Y" (`geo/comparison-pages.md`), a yes or no in the first sentence for "does X support Y", and plans with limits in text for "how much".

## Schema

Schema helps engines parse a page but has no proven direct effect on AI citations. Use it where it truly fits and keep it consistent with what the page shows:

- `Organization` on the homepage (`geo/entity.md`).
- `Article` or `BlogPosting` with `author` (a `Person` with a profile URL), `datePublished` and `dateModified`.
- `SoftwareApplication` or `Product` with `offers` on product and pricing pages.
- `FAQPage` and `HowTo` only where the visible content has that shape. Google shows FAQ rich results for very few sites now, so don't promise a lift.
- `BreadcrumbList` across the site.

Output of this step: for each key page, a pass or fail per rule and up to 3 rewritten passages. Hand full rewrites to `blog/README.md`.
