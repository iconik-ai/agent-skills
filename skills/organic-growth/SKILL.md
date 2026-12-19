---
name: organic-growth
description: One playbook for organic growth without ads, covering SEO, GEO (getting cited by ChatGPT, Perplexity, Claude, Gemini and Google AI Overviews), AEO (featured snippets, People also ask, knowledge panels, voice), blog posts that answer the reader's pains and concerns in a human voice, social media posts and captions, and a content calendar. Optionally uses Search Console, GA4, PageSpeed or an SEO tool when connected. Writes pain-first, precise copy with no overstated claims. Use for "grow organic traffic", "SEO", "keyword research", "audit my page", "GEO", "AEO", "get cited by ChatGPT", "AI search visibility", "llms.txt", "featured snippet", "people also ask", "voice search", "write a blog post", "content brief", "make this sound human", "remove the AI tells", "write a caption", "LinkedIn post", "X thread", "TikTok script", "carousel", "repurpose this post", "content calendar", "what should we post this week" and "why isn't this page ranking". Not for paid ads, email campaigns or building a website.
---

> Published on [Iconik](https://www.iconikai.com/skills/organic-growth) (iconikai.com), version `2.0.0`. This folder is a mirror; for updates, version pinning and the scanned release, install from https://www.iconikai.com/skills/organic-growth.

# Organic Growth

This skill covers the whole organic loop for one product or brand: find a real pain, write the best answer to it, make it findable in both search and AI answers, share it where the audience already is, then measure and repeat.

```
Pain → Topic → Blog post (SEO + GEO) → Social posts → Calendar → Measure → next Pain
```

## Route the task

Each area has its own folder. Start with the folder's `README.md`: it holds the area's principles, its output format and a table of the files inside. Then read **only** the files the task needs.

| Folder | The user wants… |
|---|---|
| `seo/` | Keywords, topics, on-page SEO, content quality, internal links, comparison pages, programmatic pages, links, local SEO, or to know why a page doesn't rank |
| `seo-technical/` | Crawling, indexing, rendering, sitemaps, speed and Core Web Vitals, images, schema, hreflang or a migration |
| `seo-data/` | Numbers from Search Console, GA4, PageSpeed, Bing or an SEO tool, when connected |
| `geo/` | To be cited or recommended by AI assistants and AI Overviews, llms.txt, AI shopping, local or multilingual AI visibility, or a quick AI-readiness check |
| `aeo/` | Featured snippets, People also ask, knowledge panels, voice answers or zero-click visibility |
| `blog/` | A blog post, a content brief or a refresh, including the reader's pains, concerns and questions |
| `writing/` | Copy that sounds human and precise: voice matching from a writing sample, removing AI tells, a final polish |
| `social/` | Social posts, captions, hooks, hashtags, carousels, video scripts, repurposing; one file per platform in `social/platforms/` |
| `calendar/` | A plan for the week, month or quarter, a launch, or a content calendar |

**Common tasks:**

| Task | Read |
|---|---|
| Write a blog post | `blog/README.md`, then its files in workflow order, plus `writing/README.md` and `writing/patterns.md` for the edit |
| Make a draft sound human | `writing/README.md`, `writing/voice.md`, `writing/process.md`, `writing/patterns.md` |
| One LinkedIn post or caption | `social/README.md`, `social/hooks.md`, `social/captions-and-ctas.md`, `social/platforms/linkedin.md` |
| Is this page ready for AI search? | `geo/quick-check.md` |
| Why isn't this page ranking? | `seo/ranking-triage.md`, plus `seo-data/README.md` if data is connected |
| "Grow our organic traffic" with no other detail | **Discovery** below, then `calendar/README.md` |

## Discovery (do this once per product, then reuse it)

Before any work, get these 6 answers. Look for them in the repo, the website, the README or an existing brief first, and ask the user only for what is missing:

1. **Product**: what it does, in one sentence.
2. **Audience**: who has the problem (role, situation).
3. **Pains**: the top 3–5 problems, in the audience's own words. Support tickets, sales calls, Reddit, HN and reviews are better sources than guesses.
4. **Proof**: what you can show, such as numbers, customers, demos or docs. Claims are limited to this.
5. **Channels**: where the audience reads, such as Google, ChatGPT, LinkedIn, X, Reddit, HN or newsletters.
6. **Voice**: if a brand or voice skill is installed (for example `iconik-brand-guidelines`), follow it. Ask for 10 to 15 paragraphs the user wrote themselves and save a voice file (`writing/voice.md`). Otherwise use the voice rules below.

Save the answers as `growth-brief.md` in the project, so later tasks don't ask again.

## Shared rules (apply to every output)

**Voice:** pain-first, minimal, precise and never overstated.
- **Open with the reader's problem**, then show the fix, then give proof and one call to action.
- **Make one idea per piece, per section and per post.** Cut any word that doesn't change the meaning.
- **Give specifics, not adjectives.** Name the number, the step, the tool or the version.
- **Claim only what the proof supports.** Don't use superlatives, invented stats, "the only", "10x", "revolutionary", "seamless", "unlock", "supercharge" or exclamation marks.
- **Write for people first.** Search engines and AI systems reward the same things people do: clear answers, real expertise and original detail.

**Honesty about evidence:** tag every SEO or GEO finding as **confirmed** (from data or a fetched page), **inferred** (from experience or patterns) or **not checked**. Never present a guess as a measurement.

**Data is optional:** everything here works with no tools. When data is connected (see `seo-data/README.md`), use it and say which source each number came from. Never ask for API keys in chat.

## Output format

Unless the user asks otherwise, end every deliverable with:
- **Ship checklist:** the 3–6 things to do before publishing.
- **Measure:** the one metric that shows whether it worked, and when to check it (for example, "Search Console clicks for the page after 28 days").
