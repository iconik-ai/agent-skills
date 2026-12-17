# GEO: Platform notes

Part of `geo/README.md`.

All observed, check current docs. Each engine has its own search backend and source mix, and the mix shifts after retrieval updates. Measure your own category rather than trusting general shares.

| Platform | Sources (observed) | Tends to cite | Actions |
|---|---|---|---|
| **ChatGPT search** | `OAI-SearchBot` index plus third-party search, widely reported to include Bing | Pages that closely match the answer it wants to give, well-linked and recently updated pages, official product and docs pages | Allow `OAI-SearchBot`, get indexed in Bing, keep facts current and in plain text |
| **Perplexity** | Own index (`PerplexityBot`) plus web search; numbered citations on every answer | Fresh, self-contained paragraphs, docs, public reports and PDFs, forum threads | Allow `PerplexityBot`, keep research public, show dates |
| **Google AI Overviews and AI Mode** | Google's Search index via Googlebot; AI Mode fans a question out into many sub-searches | Pages strong for the sub-questions, clear answers, YouTube, forums | Normal SEO, whole topic clusters. Google says no special markup or AI file is needed |
| **Gemini app** | Google Search and Google's knowledge systems | Known entities (Knowledge Graph, Business Profile), YouTube, product feeds | Complete Business Profile if local, Merchant Center if e-commerce, Organization schema |
| **Claude** | `Claude-SearchBot` plus a search provider, reported to be Brave Search | Precise, well-sourced pages and official docs; it tends to discount self-ranked "best X" lists | Allow `Claude-SearchBot` and `Claude-User`; check key pages appear in Brave Search |
| **Copilot** | Bing's index | Bing-indexed pages, LinkedIn, GitHub, clear definitions | Bing Webmaster Tools, IndexNow, a complete LinkedIn company page |
| **Grok** | Web search plus posts on X | Recent X posts and threads, news, pages with current facts | An active, consistent X presence from the brand and founders, clear posts about launches and facts (`social/README.md`) |
| **Meta AI** | Web search through a search partner, plus Meta's own data | Mainstream web pages, local and consumer information | Normal SEO and Bing indexing, complete Facebook and Instagram business profiles for consumer brands |
| **Apple Intelligence and Siri** | Apple's own sources, search partners, and ChatGPT when the user allows it | Local listings, Apple Maps, well-known web sources | Apple Business Connect for local businesses, `Applebot` allowed, normal SEO |

The last three rows are less documented than the others. Treat them as observed and check current docs before advising on them.

Across platforms: Bing indexing matters beyond Copilot. Reddit's share swings sharply after retrieval changes, so treat it as one surface, never the whole plan. Current first-party pricing, docs and product pages keep getting cited for fact questions, whatever happens to listicles and forums.
