# GEO: Entity consistency

Part of `geo/README.md`.

Assistants reconcile what many sources say about you. Conflicting names or facts make them hedge, confuse you with a namesake, or repeat stale information.

## Steps

1. **Write a canonical description** in `growth-brief.md`: one sentence (what it is, for whom, the key difference), one paragraph, and the core facts (exact name, category, founding year, location, founders, pricing model, official URL).
2. **Use it everywhere:** site, schema, llms.txt, social profiles, GitHub, Crunchbase, review sites, app stores, package registries, directories and press kits.
3. **Check the profiles** on the first page of a brand search:

| Platform | URL | Links to the official site | Name matches | Description matches | Facts current | Fix |
|---|---|---|---|---|---|---|

Flag name splits, links to an old domain, and conflicting facts.

4. **Add Organization schema** to the homepage, with `sameAs` listing every official profile:

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://acme.dev/#organization",
  "name": "Acme Deploy",
  "url": "https://acme.dev",
  "logo": "https://acme.dev/logo.png",
  "description": "Acme Deploy is a hosting platform for Node.js and Go apps that builds from a Git push.",
  "foundingDate": "2021",
  "founder": { "@type": "Person", "name": "Jane Doe", "sameAs": "https://www.linkedin.com/in/janedoe" },
  "sameAs": [
    "https://www.linkedin.com/company/acme-deploy",
    "https://github.com/acme-deploy",
    "https://x.com/acmedeploy",
    "https://www.youtube.com/@acmedeploy",
    "https://www.wikidata.org/wiki/Q000000"
  ]
}
```

Reference the same `@id` from `Article.publisher` and `SoftwareApplication.provider` on other pages, so all markup points at one entity.

5. **Wikidata and Wikipedia.** Wikidata feeds knowledge graphs. A brand with real independent coverage can have a Wikidata item with accurate, sourced statements (official website, inception, industry, founders). Wikipedia requires independent notability and discourages editing about yourself: don't write your own article, and propose corrections on the talk page with sources and a conflict-of-interest disclosure. If the brand isn't notable yet, earn coverage first.

6. **Authors.** Give every author a profile page with role, experience and public profile links, and use it in `Article.author`.

Output of this step: the canonical description, the profile table with fixes, and the JSON-LD block.
