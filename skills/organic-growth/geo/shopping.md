# GEO: AI shopping

Part of `geo/README.md`.

For e-commerce and products sold online. Assistants increasingly answer "best [product] for [need]" with product cards, prices and buy links drawn from feeds and merchant data (observed, check current docs).

1. **Product data feeds:** keep a complete, accurate feed in Google Merchant Center (feeds Google Shopping, AI Overviews and AI Mode shopping, and Gemini). Where an assistant offers a merchant programme or feed submission (for example ChatGPT and Perplexity shopping), follow its current docs and submit the same data.
2. **Feed quality:** exact product titles with brand, model and key attribute; GTIN or MPN; price and availability that match the page; good images; size, colour and material attributes; shipping and returns.
3. **Product pages:** `Product` schema with `offers` (price, currency, availability), `aggregateRating` only from real reviews, and the same facts in visible text.
4. **Comparable facts:** specs, dimensions, compatibility and "who it is for" in plain text. Assistants compare products on these.
5. **Reviews:** on your site and on retailer and review sites. Real reviews only.
6. **Test:** ask "best [product] for [need] under [price]" in each assistant, and record which products appear, which merchant gets the link, and any wrong prices.

Never show a price or stock level in a feed that the page doesn't match. Mismatches get products suspended.
