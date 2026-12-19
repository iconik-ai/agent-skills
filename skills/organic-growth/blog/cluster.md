# Blog: Cluster plan

Part of `blog/README.md`.

A cluster is one broad **pillar** plus narrow **spokes**, all linked together. It shows search engines and AI systems you cover the topic in depth, and gives readers a path.

- Build a cluster when one pain breaks into 5 or more distinct questions, each with its own search or prompt. Otherwise write a single post.
- Most posts can live under `/blog/`. Use a path like `/guides/<topic>` only for a pillar with several layers.
- A new site should ship 3 to 5 long-tail spokes before the pillar, so the pillar has something to link to.

## What shares a page: the overlap test

Searches that return the same results need the same page. Compare the top 10 organic results for each pair (`seo/keyword-research.md`):

| Shared URLs in the top 10 | Decision |
|---|---|
| 7 or more | Same page; the bigger search is the main one |
| 4 to 6 | Same cluster, separate linked pages |
| 2 or 3 | Different clusters, one link if useful |
| 0 or 1 | Unrelated |

Without search access, group by intent and wording and tag it **inferred**.

## Shape and link rules

```
Pillar: /guides/agent-skills
├── /blog/skill-not-loading            (problem/fix)
├── /blog/share-skills-across-team     (how-to)
├── /blog/skill-versioning             (glossary)
└── /blog/skills-vs-mcp-servers        (comparison)
```

- The pillar links to every spoke, in the section on that subtopic. It answers each subtopic briefly and sends readers to the spoke for depth.
- Every spoke links to the pillar in body text and to 1 to 3 siblings.
- Every page has at least 3 internal links in, and sits within 2 clicks of the pillar.
- No two pages target the same main search. Before adding a page, check `site:domain.com <search>` and the content folder. If something close exists, update or merge it (`blog/refresh.md`).

## Prioritize

Score each idea 1 to 10 and weight it: **customer impact** 40% (how often and how strongly it appears in the VOC bank), **fit with proof** 30% (can we show something real, and does it lead to the product), **demand** 20% (confirmed from data or inferred), **effort** 10%.

## The information-gain gate

Before committing, read the top results and complete: **"Ours adds ___, which none of them have."** Valid answers: original data, a real failure case, working code or a template, a clear answer to a question they dodge, or an opinion with evidence. "More detail" and "better formatting" don't count. If you can't fill the blank, find the proof first (`blog/proof-and-images.md`) or pick another topic.

Deliver the plan as a table: Cluster | Page | Main search | Buyer prompt | Type | Stage | Score | New or update | Evidence tag.
