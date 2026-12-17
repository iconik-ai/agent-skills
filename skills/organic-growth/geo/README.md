# GEO: get cited by AI assistants

GEO (Generative Engine Optimization, also called AI SEO) means getting your brand **mentioned, cited and recommended** in answers from ChatGPT, Perplexity, Claude, Gemini, Copilot and Google AI Overviews and AI Mode.

Good SEO comes first (`seo/README.md`). Most assistants answer by running web searches, reading a handful of pages and quoting passages from them, so a page that can't be found or read can't be cited. GEO adds four layers on top of SEO:

1. **Access:** AI crawlers and fetchers can reach the page and read it without JavaScript.
2. **Extractability:** each passage can be lifted and quoted on its own.
3. **Entity clarity:** the web describes the brand the same way everywhere, so models know what it is.
4. **Reputation:** independent sources (reviews, forums, videos, comparisons) put the brand on the shortlist.

These products change fast. Never promise a placement, a citation or a traffic number. Mark anything platform-specific as **observed, check current docs**, and date it.

For a small request ("is this page ready for AI search?"), use the 15-minute check in `geo/quick-check.md` instead of the full audit. Featured snippets, "People also ask", knowledge panels and voice answers are in `aeo/README.md`.

## Files in this folder

Read only the files the task needs.

| File | Read it for |
|---|---|
| `geo/quick-check.md` | A fast AI-readiness check for one page |
| `geo/audit.md` | The full audit workflow and scoring |
| `geo/buyer-prompts.md` | Prompt sets, share of voice and citation rate |
| `geo/platforms.md` | How ChatGPT, Perplexity, Gemini, Claude, Copilot and others pick sources |
| `geo/crawlers.md` | AI user agents, robots.txt and rendering |
| `geo/llms-txt.md` | Format and an example |
| `geo/citability.md` | Passages that can be quoted, and schema |
| `geo/entity.md` | One description of the brand everywhere |
| `geo/mentions.md` | Reviews, forums, press and video, honestly |
| `geo/comparison-pages.md` | vs and alternatives pages for AI answers |
| `geo/agent-readiness.md` | Pages AI agents can act on |
| `geo/fix-wrong-answers.md` | When assistants get facts about you wrong |
| `geo/measure.md` | Analytics, engine reports and server logs |
| `geo/controlled-tests.md` | Testing a change before rolling it out |
| `geo/local.md` | Appearing in AI answers for a city or area |
| `geo/shopping.md` | Product feeds and AI shopping surfaces |
| `geo/multilingual.md` | Several languages and markets |
| `geo/republishing.md` | Posting your content on other platforms |

## How to think about it

### The visibility ladder

Being cited and being recommended have different causes. Track them separately.

| Rung | What it means | What mostly drives it |
|---|---|---|
| Retrieved | The assistant read your page while building the answer | Crawler access, indexing in the engine's search backend, relevance |
| Cited | Your page is linked as a source | Clear, specific, current passages that answer the question |
| Mentioned | Your brand is named in the answer text | Entity clarity, plus how often the web pairs you with the topic |
| Recommended | You are on the shortlist the answer gives the buyer | Third-party consensus: reviews, forums, comparisons, press, video |

There is also a negative rung: **recommended against** ("avoid X if you need Y"). Record the framing of every mention, not just whether it happened.

A useful test before choosing work: *if an assistant ignored everything on our own domain, would the rest of the web still put us on the shortlist?* If not, the gap is off-site (`geo/mentions.md` and `geo/comparison-pages.md`), and more blog posts won't close it.

### Evidence rules

- Weigh claims in this order: vendor docs, controlled experiments, large observational datasets (often from tool vendors), then anecdotes.
- The academic GEO study (Aggarwal et al., KDD 2024) found that adding cited sources, quotations and specific statistics raised visibility in generated answers, and keyword stuffing did not. Use it as direction, not a forecast; effects varied with the page's starting rank.
- Answers are non-deterministic and personalised. One run is an anecdote. Report rates with sample sizes.
- Tag every finding **confirmed**, **inferred** or **not checked**, as `SKILL.md` requires.

## Common mistakes

- Promising placements, or reporting one run as a ranking.
- Blocking search crawlers while meaning to block training, or blocking everything through a WAF without knowing it.
- Key content or facts that appear only after JavaScript, or only in images, tabs or JSON-LD.
- Writing separate pages "for AI", chopping pages into fragments, or mass-producing thin variants. Search engines treat that as scaled spam.
- Hidden text or instructions aimed at AI in HTML, schema or llms.txt.
- Invented statistics to look citable, or changing the "updated" date without changing the content.
- Gating the best research behind a form, so no crawler can read it.
- Self-ranked "best X" lists instead of reviews, forums and independent coverage.
- Fake reviews, sockpuppets, undisclosed paid mentions, editing your own Wikipedia article, or "parasite" posts placed on other sites only to borrow their authority.
- Measuring only AI referral clicks, and concluding AI doesn't matter.

## Deliverables

Each file in this folder ends with its output. End every GEO deliverable with the **Ship checklist** and **Measure** lines from `SKILL.md`. The Measure line is usually: "Mention and citation rate on the core prompts, rerun 4 to 8 weeks after the changes are crawled, plus AI referral sessions and branded search clicks over the same period."
