# Technical SEO: Rendering

Part of `seo-technical/README.md`.

Many AI crawlers don't run JavaScript, and Google renders it later than it crawls. The safest rule: everything that matters is in the HTML the server sends.

**Check:** fetch the raw HTML (`curl -s URL`) and look for the title, meta description, canonical, meta robots, H1, main body text, internal links and JSON-LD. Then compare with what a browser shows.

| What you find | Severity | Fix |
|---|---|---|
| Main content only after JavaScript | High | Server-side rendering or static generation for public pages |
| Title, canonical or robots changed by JavaScript | High | Serve the final values in the server HTML |
| Navigation links built with click handlers, not `<a href>` | High | Real links; hide menus with CSS, not by unmounting them |
| Schema injected by JavaScript | Medium | Render it on the server, especially for product data |
| Dynamic rendering (a separate version for bots) | Medium | Treat as technical debt; Google calls it a workaround |

Rendering strategy: static generation for blogs, docs and marketing pages; server rendering for dynamic public pages; client rendering only behind a login.

Note: `web_fetch`-style tools often strip `<script>` tags, so they can't see JSON-LD. Check schema in a rendered browser, the Rich Results Test or the raw HTML before reporting "no schema".
