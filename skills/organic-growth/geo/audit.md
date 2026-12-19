# GEO: GEO audit

Part of `geo/README.md`.

Run this once per product, then rerun the measurement parts monthly. It takes the pains and proof from `growth-brief.md` as input.

## Steps

1. **Scope:** the 5 to 10 pages that matter most to buyers (homepage, pricing, product pages, setup docs, top posts, comparisons).
2. **Visibility baseline:** run the buyer prompts (`geo/buyer-prompts.md`).
3. **Access:** robots.txt, sitemap, llms.txt, WAF, raw HTML of each key page, `noindex` and snippet controls (`geo/crawlers.md`).
4. **Citability:** score the key pages against the passage rules (`geo/citability.md`).
5. **Entity:** compare name, description and facts across the site, schema and top profiles (`geo/entity.md`).
6. **Off-site:** classify the sources cited in step 2 and note where competitors appear and you don't (`geo/mentions.md`).
7. **Agents:** for developer or self-serve products, check docs, pricing, API and MCP (`geo/agent-readiness.md`).
8. **Accuracy:** list what assistants get wrong about you (`geo/fix-wrong-answers.md`).
9. **Prioritise and report.**

## Scoring rubric

Score each category 0 to 10, multiply by its weight ÷ 10, and sum for a score out of 100. The weights reflect what usually limits visibility. Adjust them for the business and say so in the report.

| Category | Weight | 0–3 (critical) | 4–6 (partial) | 7–10 (strong) |
|---|---|---|---|---|
| Measured visibility | 20 | Absent from almost all buyer prompts | Mentioned on some prompts, rarely recommended | Mentioned and recommended on most commercial prompts |
| Access and rendering | 15 | Search crawlers blocked, or content needs JS | Allowed, but gaps (WAF challenges, no sitemap, Bing not indexed) | Search and user crawlers allowed, server HTML complete, sitemap clean, Bing indexed |
| Citability | 20 | Answers buried, vague, undated, no sources | Some answer-first sections and facts | Every key section opens with a quotable answer, with specific facts, sources and dates |
| Entity consistency | 15 | Descriptions conflict, no Organization schema | Mostly consistent, gaps in `sameAs` or profiles | One canonical description everywhere, complete schema, profiles link back |
| Third-party presence | 20 | No reviews, forum discussion or independent comparisons | Present on some cited sources | Present and accurately described on most sources the assistants cite |
| Agent readiness | 10 | Pricing and docs hidden or JS-only | Readable but no Markdown, llms.txt or API docs | Text pricing, Markdown docs, llms.txt, API or MCP where it fits |

Read the total as: 80+ strong, 60–79 fair, 40–59 weak, under 40 largely invisible. The number is a summary for tracking over time, not a measurement of any engine. If the visibility category was scored without running prompts, mark it **not checked** and leave it out of the total rather than guessing.

## Audit output

```markdown
# GEO audit: [brand], [date]

Score: [X]/100 (visibility [n]/20, access [n]/15, citability [n]/20, entity [n]/15, third-party [n]/20, agent [n]/10)

## Top 5 fixes
| # | Finding | Evidence tag | Impact | Effort | Fix | How to verify |

## Visibility baseline
Prompts: [n] | Engines: [list] | Runs per prompt: [n] | Dates: [range]
Mention rate [x/n] | Citation rate [x/n] | Recommendation rate [x/n] | Share of voice [%]

## Sources assistants cite for our topics
| Domain or URL | Type | Engines | Competitors it mentions | Are we on it? |

## Accuracy issues
| Claim | Engine | Verdict | Correct fact | Source to fix |

## Recheck date: [date + 30 days]
```
