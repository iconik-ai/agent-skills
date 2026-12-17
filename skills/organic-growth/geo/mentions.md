# GEO: Earning mentions

Part of `geo/README.md`.

Recommendations come mostly from independent sources. The aim is to be present, accurately described and useful on the sources assistants already cite for your topics. Never fake it: no fake reviews, sockpuppets, undisclosed paid posts, "independent" review sites you secretly own, or bulk-posting on Reddit or Wikipedia. These break platform rules and consumer-protection law, and once exposed they become the story assistants repeat.

## Read the citation mix first

Classify every source cited in the baseline (`geo/buyer-prompts.md`), so effort goes where engines actually look:

| Class | Examples | Action if it dominates |
|---|---|---|
| Your own site | Docs, pricing, blog | Strengthen the page that should own each fact |
| Competitor sites | Their comparison pages, docs | Publish fair comparison pages (`geo/comparison-pages.md`) |
| Editorial | Trade press, independent reviews, newsletters | Pitch data, offer expert comment, request inclusion with facts |
| Review and directory | G2, Capterra, app stores, marketplaces | Complete profiles, ask real customers for reviews |
| Community | Reddit, forums, Stack Overflow, Hacker News | Answer honestly where you can help |
| Video | YouTube reviews and tutorials | Make tutorials, support honest reviewers |
| Reference | Wikipedia, standards bodies, analyst reports | Earn coverage. Correct facts through proper channels |

## Channel playbook

- **Reddit and forums.** Find threads that already rank or get cited for your buyer prompts (`site:reddit.com "[topic]"`), are still open, allow recommendations, and ask about a problem you really solve. Reply as a named practitioner: address their specifics, name one or two real alternatives with honest trade-offs, disclose that you work on the product, and skip the link unless the rules allow it. Five well-chosen replies beat fifty posts. Draft them with `social/README.md`. The user posts from their own account.
- **YouTube.** Assistants read the text around a video: title, description, chapters and captions. Make short tutorials for the key "how to" prompts. Send products to independent reviewers with no conditions on what they say.
- **Reviews.** Ask real customers at a natural moment (after onboarding succeeds, after a support win). Don't incentivise positive reviews or pick who to ask by expected rating. Reply to negative reviews with facts.
- **Listicles and roundups.** Send the authors of cited "best X" articles the facts they would need (what you do, for whom, pricing, one differentiator, a trial) and ask to be considered. Accept their judgement. No undisclosed paid placements.
- **Your own "best X" guides** often get cited as a source about the category while the answer recommends the established players. If you publish one, name the leader first, say what it does well, and show where you go further.
- **LinkedIn, GitHub, Stack Overflow.** Useful posts from named people (`social/README.md`), a clear README, real answers.
- **Original data and PR.** A small dataset or benchmark with a clear method gives press and forums something to cite. Publish it on your site first, then pitch it.

Output of this step: a target list of 10 to 20 specific sources (URL, why it matters, which engines cite it, the honest action, the owner), scheduled in `calendar/README.md`.
