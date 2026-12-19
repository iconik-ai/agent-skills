# Blog: Writing rules

Part of `blog/README.md`.

`writing/README.md` is the full guide to sounding human and precise: voice matching from a sample, the pattern catalog with fixes, the edit process and the score. The rules below are the short version for drafting.

- Every H2 opens with a one-sentence answer, then the detail.
- Paragraphs of 1 to 3 sentences. Most sentences under 20 words; split any over 30.
- Second person, active voice, a named actor: "the CLI validates the file".
- One idea per section, and one concrete example rather than three abstract sentences.
- One name per thing, repeated. "The CLI", "the utility" and "the tool" read as three products.
- Numbers, steps, tools and versions instead of adjectives: "imports 400 skills in 12 seconds", not "fast imports".
- Let sections differ in length. Spend words where you have proof; compress the rest.
- Say who the post or product isn't for. Honest limits make the rest believable.
- Write to the reader's concerns (`blog/reader-research.md`): name the worry, answer it with a fact, state the limit.
- Keep an opinion. A post that takes no position reads as machine-written even when every sentence is clean.
- ASCII quotes, sentence-case headings, no emoji in headings or bullets, no em dashes.

## Banned phrases

Rewrite from the underlying fact. Swapping in a synonym creates a new tell.

- **Openers and closers:** "In today's fast-paced world", "In the ever-evolving landscape", "Whether you're a ... or a ...", "Imagine...", "When it comes to", "In this article, we'll explore", "Let's dive in", "In conclusion", "At the end of the day", "I hope this helps".
- **Self-narration:** "Here's the thing", "Here's why this matters", "The truth is", "Let's break this down", "It's worth noting that", "The takeaway is simple".
- **Hype:** game-changer, revolutionary, groundbreaking, cutting-edge, next-level, seamless, effortless, blazing-fast, world-class, robust, powerful, unlock, unleash, supercharge, elevate, empower, "transform the way you", "say goodbye to".
- **Fog words:** delve, tapestry, landscape, realm, testament, pivotal, crucial, intricate, myriad, plethora, paradigm, synergy, foster, garner, showcase, underscore, leverage (as a verb), utilize, facilitate, moreover, furthermore, additionally.
- **Weasels:** "experts agree", "studies show", "many teams find", "trusted by leading companies". Name the source or customer, or cut it.
- **Empty intensifiers:** truly, really, incredibly, simply, significantly, easily.

## Structural tells

These give a draft away even when every word is clean.

| Pattern | Example | Fix |
|---|---|---|
| Contrast reveal | "It's not a tool, it's a teammate." | State the point and its reason |
| Negation list | "No setup, no config, no waiting." | Say what happens: "Install it and it runs in 2 minutes" |
| Trailing -ing clause | "...syncs files, ensuring nothing is lost." | End the sentence; give the benefit its own sentence with a fact |
| Question then answer | "The result? Faster deploys." | Delete the question; keep the answer with a number |
| Colon reveal | "The secret: consistency." | Write a normal sentence; keep colons for lists and code |
| Reflexive threes | "Fast, secure and scalable." | List only what you have facts for |
| Fragment drumbeat | "Simple. Fast. Done." | One sentence that carries a fact |
| Fancy is/has | "serves as", "boasts", "features" | "is", "has" or the real verb |
| Restated bullet label | "**Speed:** Speed is improved by..." | Make the label add information |
| Tidy or wise closer | "Because your team deserves better." | End on the last concrete point or the CTA |

## Sentence-level edits

The numbers below are placeholders for real ones.


- "Our platform empowers teams to seamlessly manage skills." becomes "Your team installs a skill once and every laptop gets updates."
- "This can potentially help reduce errors significantly." becomes "In our test, failed loads dropped from 14 to 2 out of 100."
- "Due to the fact that the file is cached, in order to see changes you need to restart." becomes "The file is cached, so restart to see changes."
- "There are several reasons why this happens." becomes "This happens for 3 reasons."

If removing a tell needs a fact you don't have, write `[NEEDS PROOF]` instead of inventing one.
