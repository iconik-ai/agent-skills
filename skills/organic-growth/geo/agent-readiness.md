# GEO: Agent readiness

Part of `geo/README.md`.

Assistants and coding agents increasingly fetch pages, read docs and call APIs for a user. For developer and self-serve products, this can decide whether an agent picks you.

- **Pricing as text** on a public page: plan names, prices, limits and what each tier includes. Optionally add `/pricing.md`. Hidden or "contact sales only" pricing gets left out of comparisons.
- **Markdown docs.** Serve a `.md` version of each docs page (for example `/docs/quickstart.md`), or a "copy as Markdown" button, and list them in llms.txt.
- **Clean code examples** in fenced, language-tagged blocks that run as written. Agents copy them verbatim.
- **API reference** with an OpenAPI spec at a stable URL, clear auth steps and error messages that say how to fix the error.
- **MCP server.** If agents would reasonably act on the product (deploy, query, create, read data), publish an MCP server with a docs page, an install snippet for the common clients, and a listing in the main MCP registries.
- **Agent-friendly setup:** one-command install, a trial with no sales call, semantic HTML with labelled buttons and real links.
- **Link the discovery files** (llms.txt, OpenAPI spec, MCP docs) from the footer or docs home. Agents mostly find files by following links, not by guessing paths.

Test it: in a fresh session of each assistant, ask it to open the pricing and quickstart URLs and report the plans, limits and first three setup steps. Record any missing or wrong facts. An answer drawn from memory or snippets doesn't prove the page was read.
