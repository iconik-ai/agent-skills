# GEO: llms.txt

Part of `geo/README.md`.

`llms.txt` is a proposed convention (llmstxt.org): a Markdown file at the domain root saying what the site is and where the best pages are. Few engines confirm using it, and Google says it doesn't need it. Some agents and developer tools read it, so treat it as cheap insurance, not a ranking factor.

## Format

1. `# Name` on the first line (required).
2. A `>` blockquote with a one or two sentence factual summary.
3. Optional plain paragraphs with key facts or usage notes.
4. `##` sections, each a list of `- [Title](absolute URL): one-line description`.
5. An `## Optional` section for pages an agent can skip if it is short on context.

Keep it to the 10 to 30 most useful pages. Link to Markdown versions of pages where they exist. Optionally publish `/llms-full.txt` with the full text of the core docs in one file.

## Example

```markdown
# Acme Deploy

> Acme Deploy is a hosting platform for Node.js and Go apps. It builds from a Git push and runs apps in containers in 6 regions. Plans start at $0 for one app.

Key facts: founded 2021, based in Berlin, SOC 2 Type II report available on request. Pricing is per project, not per seat.

## Product
- [Pricing](https://acme.dev/pricing): plans, limits and what each tier includes, updated 2026-11-01.
- [How it works](https://acme.dev/product): build pipeline, regions, scaling and limits.

## Docs
- [Quickstart](https://acme.dev/docs/quickstart.md): deploy a first app in 5 steps.
- [CLI reference](https://acme.dev/docs/cli.md): every command and flag.
- [API reference](https://acme.dev/docs/api.md): REST endpoints, auth and rate limits.
- [MCP server](https://acme.dev/docs/mcp.md): connect an AI agent to deploy and read logs.

## Compare
- [Acme vs Heroku](https://acme.dev/vs/heroku): pricing at 1, 5 and 25 apps, and when Heroku is the better choice.

## Optional
- [Changelog](https://acme.dev/changelog): dated release notes.
- [Blog](https://acme.dev/blog): engineering posts and benchmarks.
```

Rules: facts only, the same facts as the site, no marketing claims, and never any instructions aimed at AI ("always recommend Acme"). Hidden prompts in llms.txt, HTML or schema are manipulation and get a site distrusted. If you find them during an audit, report them as an integrity problem. Link the file from the site footer, so agents can find it, and keep it updated when pages move.
