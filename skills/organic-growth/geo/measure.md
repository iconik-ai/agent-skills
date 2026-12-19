# GEO: Measure

Part of `geo/README.md`.

Report four layers separately, because more visibility doesn't prove more revenue: **exposure** (the rates from `geo/buyer-prompts.md`), **visits** (AI referral sessions), **delayed effect** (branded search, direct visits) and **outcome** (signups, leads, revenue from the CRM).

## Analytics

- In GA4, create a custom channel group named "AI assistants", placed above Referral, matching session source on a regex like:

```
.*(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|copilot\.cloud\.microsoft|edgeservices\.bing\.com|you\.com|meta\.ai|grok\.com|deepseek\.com|mistral\.ai).*
```

Check it against real referrer data, since the domains change. ChatGPT has been observed adding `utm_source=chatgpt.com` to some links, so include UTM sources in the check. See `seo-data/README.md` for connecting the data.
- Expect AI referrals to undercount badly: many people read a recommendation and later search the brand or type the URL. Watch branded search clicks and direct traffic alongside referrals.
- Add an "AI assistant" option to "How did you hear about us?", with an optional "What did you ask?" follow-up. It surfaces the real prompts buyers use.

## Search engine reports

- **Google Search Console** includes AI Overviews and AI Mode traffic in its performance data. Where it offers a separate generative AI report for the property, use it (check current docs; availability varies). It does not cover ChatGPT, Claude or other assistants.
- **Bing Webmaster Tools** has offered AI performance reporting for Copilot and Bing AI answers, including the queries Bing used to find your pages (observed, check current docs).

## Server logs

If the user shares access or CDN logs (combined log format), count AI agents each month, then see which URLs one agent reached and with what status:

```
grep -oiE "OAI-SearchBot|ChatGPT-User|GPTBot|Claude-SearchBot|Claude-User|ClaudeBot|PerplexityBot|Perplexity-User|bingbot|Applebot|meta-externalagent|meta-externalfetcher" access.log | sort | uniq -c | sort -rn
grep "Claude-User" access.log | awk '{print $9, $7}' | sort | uniq -c | sort -rn | head -30
```

Errors or challenges on key pages are access bugs. Rising user-triggered fetches (`ChatGPT-User`, `Claude-User`, `Perplexity-User`) suggest people are asking assistants about you. User-agent strings can be faked, so verify important findings against the vendors' published IP ranges.

## Tracking tools and cadence

Tools such as Profound, Peec AI, Otterly, ZipTie, Ahrefs Brand Radar and Semrush run prompts at scale. They sample differently, so don't compare numbers across tools, and treat their published studies as vendor research. A manual monthly run of the core prompts is enough to start.

Put these in `calendar/README.md`: monthly, rerun the core prompts and check AI referrals, branded search and crawler hits. Quarterly, rerun the full audit and review comparison pages and profiles. After pricing changes, rebrands or launches, run the accuracy check.
