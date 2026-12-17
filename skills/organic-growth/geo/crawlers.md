# GEO: Crawlers and access

Part of `geo/README.md`.

## Know the user agents by purpose

AI companies run separate agents for training, for building a search index, and for fetching a page when a user asks. Decide on each purpose separately. Blocking a training crawler does not remove you from that company's search answers.

| Company | Search index (allow for visibility) | User-triggered fetch | Training (business choice) |
|---|---|---|---|
| OpenAI | `OAI-SearchBot` | `ChatGPT-User` (may not follow robots.txt) | `GPTBot` |
| Anthropic | `Claude-SearchBot` | `Claude-User` | `ClaudeBot` |
| Perplexity | `PerplexityBot` | `Perplexity-User` (generally ignores robots.txt) | none documented |
| Google | `Googlebot` (Search, AI Overviews, AI Mode) | User-triggered fetchers (see Google's current list of user-triggered fetchers; names change) | `Google-Extended` (a control token, not a crawler; covers Gemini training and grounding, not Search) |
| Microsoft | `Bingbot` (Bing and Copilot) | none separate | none separate |
| Apple | `Applebot` | none separate | `Applebot-Extended` |
| Meta | `meta-webindexer` (check current docs) | `meta-externalfetcher` | `meta-externalagent` |
| Common Crawl | none | none | `CCBot` (feeds many training sets) |

Older tokens such as `anthropic-ai` and `Claude-Web` are no longer documented by Anthropic. Leaving them in robots.txt is harmless but does nothing. Vendors publish IP ranges for verification (for example `openai.com/searchbot.json`); check the current list before relying on it.

## robots.txt templates

**Default (recommended unless the user decides otherwise): allow everything, opt out of training explicitly if wanted.**

```
User-agent: *
Allow: /
Disallow: /account/
Disallow: /checkout/

Sitemap: https://example.com/sitemap.xml
```

A wildcard allow is better than a list of named crawlers, because a named allowlist silently leaves out newer agents and the search APIs that some assistants use.

**Visible in AI search, opted out of training:**

```
User-agent: *
Allow: /
Disallow: /account/

# Training opt-out (business choice, does not affect search answers)
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: meta-externalagent
User-agent: CCBot
Disallow: /

Sitemap: https://example.com/sitemap.xml
```

Rules that trip people up:

- **A crawler follows only the most specific group that names it.** If a `User-agent: GPTBot` group exists, GPTBot ignores everything in `User-agent: *`. Repeat any path rules you need inside each named group.
- Use bare tokens (`GPTBot`, not `GPTBot/1.1` or `GPTBot*`).
- If `/robots.txt` returns a 5xx error, compliant crawlers treat the whole site as blocked.
- robots.txt is a request, not access control. Put private paths behind authentication.
- Some sites add a `Content-Signal: search=yes, ai-input=yes, ai-train=no` line (a Cloudflare policy). It states a preference. No confirmed effect, so don't present it as a control.

## Beyond robots.txt

- **WAF and CDN rules.** Bot protection often blocks AI crawlers without anyone deciding to. Allow verified bots by published IP ranges or signatures, not user-agent strings, and keep challenge pages off public content.
- **Rendering.** Most AI crawlers don't run JavaScript. With JavaScript off, the main text, headings, prices, tables and real `<a href>` links must be in the HTML.
- **Status codes.** Return real 404s. A single-page app that returns 200 for everything makes dead URLs look alive.
- **Snippet controls.** `nosnippet`, `data-nosnippet`, `max-snippet` and `X-Robots-Tag` limit what can be quoted. Make sure they aren't set on pages you want cited.
- **Indexing.** Submit the sitemap to Search Console and Bing Webmaster Tools, and use IndexNow.

Output of this step: a table of each agent with its effective access (allowed, blocked, inherits `*`), any WAF or rendering blocks found, and the exact robots.txt change proposed. Never change robots.txt or firewall settings without the user's approval.
