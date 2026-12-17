# Social: Analytics

Part of `social/README.md`.

Measure each post against its goal, not against likes. Compare posts on the same platform, of the same format, at the same age (for example, 7 days after posting).

## What to track per platform

| Platform | Look at | What it tells you |
|---|---|---|
| LinkedIn | Impressions, reactions, comments, reposts, link clicks (or comment link clicks via UTM), follower growth, document page views | Comments and reposts show resonance; link clicks show intent |
| X | Impressions, engagements, profile visits, link clicks, new follows, bookmarks | Profile visits and follows show whether people want more |
| Instagram | Reach, saves, shares (sends), comments, profile visits, Reels watch time and plays, link taps | Saves and sends show usefulness; watch time shows the hook and pacing |
| TikTok | Views, average watch time, watched full video %, traffic source (For You vs search vs profile), shares, follows | Low watch time = weak hook or slow start; high search traffic = evergreen topic |
| YouTube | Impressions click-through rate, average view duration, audience retention graph, traffic source (search, suggested, browse), subscribers gained | CTR is the title and thumbnail; retention is the content |
| Reddit | Upvotes, comments, the thread's position on Google, referral visits (GA4) | Whether the community found it useful and whether it sends traffic |
| HN | Points, comments, referral visits, signups | Mostly a one-day spike; measure signups and feedback |
| Product Hunt | Comments, visits, signups that day and week | Feedback and early users matter more than rank |
| All | UTM-tagged sessions, signups and conversions in GA4 (`seo-data/README.md`) | Whether social actually moves the business goal |

Use UTM tags on every link (`utm_source=linkedin&utm_medium=social&utm_campaign=[pillar-or-launch]`). Track rates such as saves or comments per 1,000 impressions so large and small posts can be compared. If a platform doesn't show a metric to you, record it as unavailable, not zero.

## Decision rules

| You see | Likely cause | Do this |
|---|---|---|
| Low impressions or reach | Hook didn't stop the scroll, or posting at an off time | Rewrite the hook more specifically; test a different time; check for links that cut reach |
| Good reach, low engagement | Hook promised more than the body gave, or no clear point | Tighten the body to one point; make the CTA a real question |
| Good engagement, no clicks or signups | The post was complete on its own, or the CTA didn't fit | Fine for reach posts. For traffic posts, hold back the full detail and say what the link adds |
| High saves, low comments | Reference content | Make more checklists and step carousels on that pillar |
| Many comments asking the same question | Content gap | Answer it in a new post and in the pillar blog post |
| Short video drop-off in first 3 s | Slow or unclear hook | Start on the problem or result; put text on screen from frame 1 |
| Video drop-off midway | One beat runs long | Cut that beat or split into two videos |
| YouTube low CTR, good retention | Title or thumbnail undersells it | Test a new title or thumbnail |
| YouTube high CTR, poor retention | Title or thumbnail overpromises | Make the title match the first 30 seconds |
| A format fails 3 times in a row | Wrong format for this audience | Drop it for a month, try another |

## Review rhythm

- **Weekly (15 minutes):** top 3 and bottom 3 posts and one reason each; one change for next week.
- **Monthly:** best pillar, best format, best platform by the goal metric; what to do more of and stop (`calendar/README.md` section on reviews).
- **Quarterly:** is social traffic reaching the pillar pages and converting (`seo-data/README.md`)? Reassign effort between platforms.

---
