# Writing: Pattern catalog

Part of `writing/README.md`.

Strongest first. Patterns 5.1 to 5.5 justify an edit on a single sighting. Patterns marked *weak alone* need other tells nearby before you act.

## A. Staging instead of stating

**5.1 Not X but Y.** "It's not just a tool, it's a teammate." "This doesn't mean X. It means Y." "..., no guessing." The negative half rejects something nobody claimed, to make the positive half sound bigger. State Y. Keep a contrast only when the reader actually believes X, or both halves carry information.

> Before: Iconik isn't just a skill library. It's how your team stays in sync.
> After: When you publish a new version, every teammate's copy updates at their next session.

**5.2 One-line closers and fragment drumbeats.** "That's the real win." "Let that sink in." "Read that again." "Simple. Fast. Done." "every. single. day." A one-sentence paragraph that restates the paragraph before it. A line after an example that explains what the example showed. Cut closers that repeat. Keep a short sentence only when it adds a new fact or consequence. Merge fragment rows into one sentence with a claim.

> Before: We cut the build from 9 minutes to 2. No more waiting. No more context switching. That's the difference.
> After: We cut the build from 9 minutes to 2, short enough that people stopped opening Slack while they waited.

**5.3 Sayings that sound deep.** "At its core", "the real question is", "what really matters", "the heart of the matter", "X is the language of Y", "X becomes a trap", "X is not a tool but a mirror". Replace the saying with the specific claim.

**5.4 Run-ups before the point.** "Let's dive in", "Here's what you need to know", "Here's the thing", "Here's why", "The truth is", "It turns out", "Let me be clear", "Honestly?", "Look,", "Real talk", "without further ado". Also "the part": "the hard part is X", "the part that matters". Delete the run-up and state the point. "Honestly" inside an ordinary sentence is fine; the tell is the standalone opener.

> Before: Is it worth the price? Honestly? It depends on how often you deploy.
> After: It pays for itself if you deploy more than twice a week.

**5.5 Arguing with no one.** "This isn't about X", "I'm not saying", "To be clear", "Don't get me wrong", "A tempting approach would be", "You might think... but". The text answers an objection nobody raised. Remove it. Keep an objection that comes from real readers and is answered in full (see `blog/reader-research.md`, reader concerns): that is the opposite of this tell.

**Also in this family (from stop-slop):**

| Pattern | Example | Fix |
|---|---|---|
| Negative listing | "Not a tool. Not a platform. A partner." | State the last item and its fact |
| Rhetorical setup | "What if I told you...", "Think about it:", "Here's what I mean:" | Make the point |
| Unneeded permission | "And that's okay." | Cut |
| Emphasis crutch | "Full stop.", "Period.", "Make no mistake", "This matters because" | Cut; show why it matters with a fact |
| Telling not showing | "This is genuinely hard", "This is what X actually looks like" | Show the hard thing |
| Vague declarative | "The implications are significant", "The stakes are high" | Name the implication |
| Meta-commentary | "In this section we'll...", "As we'll see", "Spoiler:", "But that's another post" | Delete; let the text move |
| Narrator from a distance | "Nobody designed this.", "People tend to..." | Put the reader in the scene with "you" |
| False agency | "the decision emerges", "the market rewards", "the data tells us" | Name the person who acts |

## B. Rhythm by rule

**5.6 Forced threes.** "Fast, secure and scalable." Three parallel examples. Three short facts then a lesson. Check each item adds a distinct idea; list only what you have facts for. Keep three when the meaning has three parts. *Stop-slop says "two beat three" always; we don't. Real lists of three are fine.*

**5.7 Repeated openings.** Several sentences in a row starting with the same subject. Merge them or start with the action. Repetition on purpose, for rhythm, is fine.

**5.8 Dashes everywhere.** House rule: no em dashes (—) or en dashes (–) in prose, and no ` -- ` used as one, unless the writer's sample uses them. Replace with a period, comma, colon or parentheses, or rewrite. Leave hyphens in compound words, code, commands, paths and URLs alone.

**5.9 Stacked qualifiers.** "could potentially", "might arguably", "it's possible that in some cases". Keep one qualifier where real doubt exists and the source supports it. Plain hedges like "usually" or "tends to" are human. *Weak alone.*

**5.10 Hyphenated pairs after the noun.** "The report is high-quality." Hyphenate before the noun ("a high-quality report"), not after ("the report is high quality"). *Weak alone.*

**5.11 Passive voice and missing subjects.** "Mistakes were made." "No config needed." Use active voice when it makes the actor clearer. *Weak alone; stop-slop bans passive entirely, but passive is right when the actor doesn't matter ("the file is cached").*

**Also check:**
- Three sentences in a row of the same length: break one.
- Every paragraph ending on a punchy line: vary the endings.
- A question answered at once ("The result? Faster deploys."): delete the question, keep the answer with a number.
- A colon reveal ("The secret: consistency."): write a normal sentence. Keep colons for lists, labels and code.

## C. Inflation and borrowed authority

The fact underneath is usually sound. Keep it, remove the dressing.

**5.12 AI-favoured words.** Models use these far more than people do, especially in clusters: additionally, align with, bolster, crucial, deep dive, delve, enduring, enhance, foster, garner, highlight (verb), interplay, intricate, key (adjective), landscape, meticulous, pivotal, quietly, robust (figurative), seamless, showcase, tapestry, testament, underscore, valuable, vibrant. A formal word outside this list is not a tell by itself. This list goes stale with each model generation; the structures above don't.

**Empty adverbs.** really, just, literally, genuinely, honestly, simply, actually, truly, deeply, fundamentally, inherently, interestingly, importantly, crucially, incredibly, significantly. Cut them when they add emphasis and no meaning. Keep adverbs that carry information: "only", "rarely", "twice", "already". *Stop-slop says kill every adverb; that produces stiff prose, so we cut only the empty ones.*

**Filler phrases:** "In today's [X]", "In a world where", "When it comes to", "It's worth noting", "At the end of the day", "The reality is", "moving forward".

**Business jargon:** navigate (challenges), unpack, lean into, double down, circle back, take a step back, on the same page, game-changer. Use the plain verb: handle, explain, commit, revisit.

**5.13 Inflated significance.** "marks a pivotal moment", "plays a key role", "reflects a broader trend", "setting the stage for", "the future looks bright", "exciting times ahead", stock "Challenges and outlook" sections. Keep the fact, drop the significance, end on the last concrete fact.

**5.14 Vague connections.** "associated with", "linked to", "in connection with". Say what the relationship is. If you don't know, keep the vague wording rather than guess.

**5.15 Trailing -ing clauses.** "...syncs your files, ensuring nothing is lost." Also highlighting, reflecting, fostering, showcasing, contributing to. End the sentence. Give the benefit its own sentence with a fact, or cut it.

**5.16 Sales language.** groundbreaking, revolutionary, cutting-edge, world-class, next-level, powerful, effortless, unlock, unleash, supercharge, elevate, empower, transform, stunning, renowned, nestled, "in the heart of", "say goodbye to". State what the thing does.

**5.17 Borrowed authority.** "Experts agree", "studies show", "many teams find", "trusted by leading companies", a list of outlets that "featured" someone. Name the source and what it said, or cut the claim.

**5.18 Avoiding is, are and has.** "serves as", "stands as", "functions as", "boasts", "features", "offers". Use "is" and "has", or the real verb.

## D. Formatting by rule

**5.19 Bold as decoration.** Bold scattered through prose, or every list item with a bold label and colon that the sentence then repeats ("**Speed:** Speed is improved by..."). Remove the bold, or turn the list into a sentence when the labels add nothing. Bold labels are fine when they carry information the reader scans for, as in this guide.

**5.20 Decorative headings.** Title Case On Every Word, emojis or arrows in headings and bullets, a rule between every section, a clever heading instead of a descriptive one. Use sentence case and name what the section holds: "How the six options compare", not "The decision, on one screen".

**5.21 Curly quotes** where the format uses straight ones. *Weak alone.*

## E. Leftovers from the chat and the draft

Remove these outright.

**5.22 Chatbot residue.** "Great question!", "Certainly!", "I hope this helps", "Let me know if you'd like...", "Would you like me to...", "Here is a...". The clearest tell of all. Remove the wrapper, keep the content.

**5.23 Knowledge-limit disclaimers and guesses.** "As of my last update", "based on available information", "while details are limited", "it is believed that", then a plausible guess. Say what the source doesn't show, or cut the sentence. Never fill a gap with a guess.

**5.24 A heading repeated in the first sentence.** "## Performance / Speed matters." Delete the restating sentence.

**5.25 Writing about the document.** "This section is organized by...", "The table below compares...", "compiled from...", "was added to replace...". Describe the subject, not the page. Keep a source credit the reader can follow and any caveat that changes what they should do.

## F. Writing for the wrong reader

**5.26 Re-explaining what the reader knows.** In a reply, a comment, or a post for an audience that already knows the basics, the text rebuilds the background and the answer arrives in the last line. Lead with the answer. Keep only the one fact the reader lacks and the link they need to act. For blog posts, the brief's "Reader" line (`blog/brief.md`) says what they already know; don't explain it again.
