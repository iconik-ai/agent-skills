# AEO: Featured snippets

Part of `aeo/README.md`.

## Which searches to target

- Searches where a snippet already appears. Record its format and owner.
- Searches where you already rank in positions 1 to 10. Snippets almost always come from page 1, so a page on page 3 needs ranking work first (`seo/README.md`).
- Question, definition, steps, list, comparison and "how much / how long" searches.
- Skip searches where the snippet would answer everything and nobody needs to click, unless brand visibility alone is the goal.

## Match the format

| Format | Triggered by | Write this |
|---|---|---|
| Paragraph | "what is", "why", "does X" | A heading that repeats the question, then a 40 to 60 word answer that starts with the subject: "An agent skill is a folder of instructions that…" |
| Numbered list | "how to", "steps to" | An H2 or H3 with the task, then an `<ol>` of 5 to 8 steps. Each step starts with a verb and fits on one line |
| Bulleted list | "best", "types of", "examples of" | A heading, then a `<ul>` of 5 to 8 items, each with its name first |
| Table | "X vs Y", prices, specs, "sizes" | A real HTML `<table>` with a header row, 3 to 6 columns and 3 to 9 rows |
| Video | "how to" with physical or on-screen steps | A YouTube video with chapters and a clear spoken answer (`social/README.md`) |

The 40 to 60 word range and the 5 to 8 item counts are rules of thumb. Match what currently wins for that search.

## Rules

- **Answer directly under the heading.** No intro sentence between the question heading and the answer.
- **Use real HTML:** `<ol>`, `<ul>`, `<table>` and `<h2>`. Lists made of line breaks or tables made of images rarely win.
- **Make the answer complete but leave a reason to click:** give the answer, then the detail, conditions or examples in the next paragraph.
- **One question per heading.** Several questions in one heading blur the answer.
- **Keep it in the server HTML,** not in tabs, accordions that load later, or images.
- **Don't use `nosnippet` or a low `max-snippet`** on pages you want in snippets.

## Take a snippet a competitor holds

1. Read their snippet: format, length, the exact words of the question and what it leaves out.
2. Check you rank on page 1 for the search. If not, fix ranking first.
3. Add a heading that matches the question wording and an answer in the same format: clearer, more specific, more current.
4. Keep the rest of the page better than theirs: proof, examples, dates (`blog/README.md`).
5. Wait for a recrawl (request indexing in Search Console with the user's approval), then check again after 2 to 4 weeks.

If you hold a snippet that sends few clicks, it may answer too completely. Test adding the condition or the "it depends" part just after the answer, without making the answer worse.
