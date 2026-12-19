# Social: Long-form YouTube

Part of `social/platforms/README.md`. Check every number marked **(check)** against the platform's current help pages.

YouTube is a search engine with a long half-life. A tutorial can bring views for years, and Google often shows videos (with jump links to chapters) for how-to queries.

**Title (check: 100 characters max, about 60–70 visible):**
- **Search title** for tutorials: the query first. "How to Share Claude Code Skills Across a Team"
- **Outcome title** for stories and teardowns: the result first. "We Synced Skills on 40 Laptops With One Command"
- Write two options, show the character count of each, and recommend one. The title must match what the video delivers in the first 30 seconds.

**Thumbnail:** 1280×720. One subject, 2–4 large words that add to the title rather than repeat it, readable at phone size. No fake reactions or misleading imagery.

**Description:**
```
Line 1:    The problem and the fix in one sentence, with the search phrase.
           (This is what shows before "more".)
Line 2:    blank
Lines 3–5: 3 bullets: concrete results or steps from the video.
Line 6:    One main link with a short label: "Full written guide: [url]"
Line 7:    blank
Chapters:  (rules below)
After:     1–2 related videos or docs. Disclosure of sponsorships or affiliate links.
```

**Chapters (check):**
1. The first timestamp is `00:00`, or YouTube ignores the list.
2. At least 3 chapters, in ascending order, each at least 10 seconds long.
3. Each label is a searchable sub-step: verb + object + context. "Add the skill to the team registry", not "Part 2".
4. Name the `00:00` chapter after the problem, never "Intro".
5. Put the timestamp where the step starts on screen.
6. Format `mm:ss` under an hour, `h:mm:ss` over.

**Script structure for a 6–12 minute tutorial:**
```
0:00–0:30   Hook: show the end result and name the pain. No channel intro.
0:30–1:00   Who it's for, what you need, how long it takes.
1:00–end-1  Steps, one chapter each. Show, then explain.
            Mention common mistakes at the step where they happen.
Last 30–60s Recap in one sentence, then one CTA (the written guide, the tool,
            or the next video). No long outro.
```

**Pinned comment:** the main link plus a question about the viewer's setup. Reply to early comments.

**Captions:** upload a corrected caption file. Auto-captions get product names wrong.

**On your site:** embed the video in the matching blog post and add VideoObject schema (`seo/README.md`, `geo/README.md`). The transcript, edited, is a strong start for a blog post (`blog/README.md`).
