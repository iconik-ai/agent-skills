# Technical SEO: Speed and mobile

Part of `seo-technical/README.md`.

## Core Web Vitals and speed

Field data (real Chrome users, 75th percentile, last 28 days) is what Google uses. Lab data (Lighthouse) is for debugging. Low-traffic pages often have no field data; then use the origin's field data and the lab run, and say which you used.

| Metric | Good | Needs improvement | Poor |
|---|---|---|---|
| LCP (largest contentful paint) | ≤ 2.5 s | 2.5–4.0 s | > 4.0 s |
| INP (interaction to next paint) | ≤ 200 ms | 200–500 ms | > 500 ms |
| CLS (cumulative layout shift) | ≤ 0.1 | 0.1–0.25 | > 0.25 |

INP replaced FID in March 2024; don't report FID. Check mobile and desktop separately: a combined view can hide a mobile failure.

**LCP fixes, by part.** LCP = time to first byte + resource load delay + resource load duration + render delay.
- Slow server (time to first byte above about 0.8 s): caching, a CDN, fewer server-side calls.
- Load delay: the LCP image is discovered late. Put it in the HTML as an `<img>` (not a CSS background or a JS-inserted element), add `fetchpriority="high"`, and never lazy-load it.
- Load duration: compress and resize the image, serve AVIF or WebP.
- Render delay: render-blocking CSS or JS, web fonts. Inline critical CSS, defer non-critical scripts, use `font-display: swap`.

**INP fixes:** break long JavaScript tasks into smaller ones, defer third-party scripts (chat widgets, tag managers, A/B tools), keep event handlers light, reduce DOM size.

**CLS fixes:** width and height (or `aspect-ratio`) on every image, video and iframe; reserved space for ads, embeds and banners; no content inserted above what the user is reading; preload key fonts.

Core Web Vitals act as a tiebreaker between pages of similar relevance and quality. Report them, fix the poor ones, but don't sell speed work as a ranking strategy for weak content.

## Mobile

Google indexes the mobile version. The main risk is not exclusion but missing content.
- The mobile page has the same main content, headings, structured data, title, description and meta robots as desktop.
- Content needed to answer the search is visible on load, not hidden behind tabs that need a tap to load.
- A viewport meta tag, no horizontal scroll at about 375 px wide, readable text without zoom, tap targets with enough size and spacing (48 px is a comfortable guide).
- No full-screen pop-ups that block the content on arrival (cookie and legal notices are fine).
- Don't redirect by IP or browser language; crawlers mostly come from US IPs without a language header.
