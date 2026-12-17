# Blog: Content types

Part of `blog/README.md`.

Match the format to what ranks for the main search now. If the top results are lists, an essay won't rank.

| Type | Search looks like | Proof it needs |
|---|---|---|
| How-to | "how to X" | Steps you ran, screenshots |
| Problem/fix | "X not working", error messages | The real error, cause and verified fix |
| Comparison | "A vs B" | Sourced facts on both, dated pricing |
| Alternatives | "A alternatives" | Switching reasons from reviews, honest ranking |
| Honest listicle | "best X for Y" | Criteria and hands-on notes per item |
| Data study | "X statistics", "X benchmark" | Your dataset and method |
| Case study | "<problem> case study" | A customer's before and after, with permission |
| Glossary | "what is X" | A precise definition and a real example |
| Tutorial with code | "X with Y", "X example" | Code you ran, versions, output |

Use BlogPosting schema with author and dates on all of them, plus ItemList on lists. FAQPage markup is fine when the questions are visible, but Google now shows FAQ rich results for very few sites and has dropped HowTo rich results, so expect no visual gain (tag **inferred** until checked against current Google docs). See `geo/platforms.md`.

## Outlines by type

Every outline opens with an answer-first intro (`blog/headlines-and-intros.md`), uses question H2s, and ends with one CTA (`blog/links-and-ctas.md`).

**How-to:** what you need (tools, versions, access) > numbered steps, each with one action, the exact command or click path, and what success looks like > "If step N fails" with the 2 or 3 real errors > what to do next, linking to the next spoke.

**Problem/fix:** causes in order of frequency, each with how to confirm it > one H3 fix per cause > how to prevent it (where the product often fits honestly) > optional table: Symptom | Cause | Fix.

**Comparison (A vs B):**
1. A 2-sentence verdict in the first 50 words: when the other option wins, then when yours wins. Leading with the competitor's strength makes the rest believable.
2. A table on the criteria buyers check, each cell sourced.
3. Cost at 2 or 3 real usage levels, with the pricing URL and check date.
4. "When A is the better choice", with at least 3 real situations. Required.
5. "When B is the better choice", how to switch (real steps and time), and an FAQ from objections in reviews.

**Alternatives (to A):** the 2 or 3 most common reasons people leave A (from public reviews) > "How we picked" > 4 to 7 options, with yours where it honestly ranks > a summary table. Give every option the same self-contained block, so an AI system can quote one without mixing up products:

```
### <Tool>: best for <situation>
Verdict: <one sentence with a specific fact>
Best for: <who>
Trade-offs: <the real limit>
Starting price: <price, checked YYYY-MM-DD>
```

**Honest listicle (best X for Y):** the H1 matches the persona search exactly > the top pick and why in one sentence > "How we picked" and how you tested > the same block per item, with one detail that matters to this persona. Include competitors that suit some readers better, and say so. Don't rank yourself first for a persona you don't serve. Don't write the list if you haven't used most of the items; a list compiled from other lists doesn't get cited.

**Data study:** the headline finding as a number in the first sentence > 3 to 7 key findings, each quotable alone > method (sample, source, dates, exclusions, limits) > a section and chart per finding > what the reader should do > the data or a citation line ("Source: <Brand>, <study>, <month year>"). No method, no citations.

**Case study:** the outcome in the first line (who, what changed, how much, how long) > the situation (anonymize if needed) > the problem in their words > what they tried first > what they did, including what went wrong > results with before, after and timeframe > 3 to 5 lessons that work without the product. Get written approval for every name, quote and number.

**Glossary:** "What is X?" with a one-sentence definition right after it, quotable alone > how it works (a diagram if it has moving parts) > one real example > "X vs <term people confuse it with>" > when you need it, linking to how-tos. Short and precise beats long.

**Tutorial with code:** what the reader builds, with the finished output and time > exact prerequisite versions > steps, each with a complete copyable block, filename above and expected output below > troubleshooting from errors you actually hit > a link to a working repo or gist. Run every block before publishing and state the test date and versions. No real keys or secrets in examples.
