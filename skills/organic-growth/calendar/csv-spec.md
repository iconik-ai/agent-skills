# Calendar: CSV columns

Part of `calendar/README.md`.

Deliver the calendar as a Markdown table by default, and as CSV when the user wants to import it into Notion, Google Sheets or Airtable. Use these columns in this order. Dates in ISO format (`YYYY-MM-DD`), times in 24-hour `HH:MM` with a separate time zone column.

| Column | Type | Allowed values / format | Example |
|---|---|---|---|
| `id` | text | Unique, short | `W01-03` |
| `week` | number | 1–n | `1` |
| `publish_date` | date | `YYYY-MM-DD` | `2027-01-05` |
| `publish_time` | text | `HH:MM` | `09:00` |
| `timezone` | text | IANA name | `Europe/London` |
| `pillar` | select | One of the pillar names | `Keeping skills current` |
| `content_type` | select | teach, show, prove, announce | `teach` |
| `format` | select | blog-new, blog-refresh, text-post, carousel, thread, single-post, short-video, long-video, community-answer, launch-listing, newsletter, seo-fix, geo-fix | `carousel` |
| `channel` | select | site, linkedin, linkedin-page, x, instagram, tiktok, youtube, youtube-shorts, reddit, hn, threads, bluesky, product-hunt, newsletter | `linkedin` |
| `account` | text | Whose account | `founder` |
| `title_or_hook` | text | The working hook | `Your team's skills are out of date. Fix it in 4 steps.` |
| `pain` | text | From growth-brief.md | `copies drift after updates` |
| `source_asset` | text | The pillar it comes from (URL or id) | `W01-01` |
| `target_query` | text | Search or buyer prompt, if any | `share claude code skill team` |
| `goal` | select | reach, conversation, saves, traffic, signups, follows | `saves` |
| `cta` | text | The one CTA | `Full guide: link in post` |
| `link` | text | Destination with UTM | `https://…?utm_source=linkedin&utm_medium=social&utm_campaign=current` |
| `owner` | text | One person | `Sam` |
| `status` | select | idea, brief, draft, review, approved, scheduled, live, measured, archived | `draft` |
| `live_url` | text | Filled after posting | |
| `metric` | text | The goal metric | `saves per 1k impressions` |
| `result` | number | Value at check date | |
| `check_date` | date | When to read the metric | `2027-01-12` |
| `notes` | text | Anything else | |

CSV rules: comma-separated, header row first, wrap any field containing a comma or quote in double quotes, double any quote inside a field, UTF-8. In Notion and Airtable, set `pillar`, `format`, `channel`, `goal` and `status` as single-select fields after import.

Example rows:
```csv
id,week,publish_date,publish_time,timezone,pillar,content_type,format,channel,account,title_or_hook,pain,source_asset,target_query,goal,cta,link,owner,status,live_url,metric,result,check_date,notes
W01-01,1,2027-01-04,09:00,Europe/London,Keeping skills current,teach,blog-new,site,company,"How to keep AI agent skills in sync across a team",copies drift after updates,,keep claude code skills updated team,traffic,Install the skill,https://example.com/blog/sync-skills,Sam,draft,,Search Console clicks,,2027-02-01,
W01-02,1,2027-01-04,10:00,Europe/London,Keeping skills current,show,text-post,linkedin,founder,"Half your team is running last month's version of the skill.",copies drift after updates,W01-01,,conversation,How does your team keep skills in sync today?,,Alex,idea,,comments per 1k impressions,,2027-01-11,
```
