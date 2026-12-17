# Sending setup

Run this against the user's plan before the first send. Mark each item **pass**, **fail** or **unknown** (unknown when you could not check it). Fix every fail before launch; list every unknown with how the user can check it.

Rules from mailbox providers and laws change. Where a rule below carries a date, it is what was announced or in force at that date. Before stating it as current, check the provider's or regulator's own page if you can browse, or tell the user to check it.

## Checklist

### Domains
- [ ] Cold email is not sent from the main company domain. It goes from separate look-alike domains (for example the brand name with a different ending or a short prefix) that redirect to the main site.
- [ ] 10 to 20 percent spare domains are warmed and ready, so you can swap out a domain that gets blocked and keep sending.

### Authentication
- [ ] SPF published on every sending domain and includes the sending service.
- [ ] DKIM signing enabled, with the public key published.
- [ ] DMARC published. Starting in monitoring mode (`p=none`) with aggregate reports turned on is fine.
- [ ] SPF or DKIM aligns with the visible From domain (DMARC alignment).

How to check with a command line: `dig TXT domain.com` (SPF), `dig TXT _dmarc.domain.com` (DMARC), `dig TXT selector._domainkey.domain.com` (DKIM, the selector comes from the sending service). Without a command line, ask the user for a screenshot of their DNS records or the provider's authentication status page.

### Mailboxes
- [ ] Two or three mailboxes per domain.
- [ ] Each belongs to a real, named person with a normal signature. No aliases of one mailbox.
- [ ] Mailboxes come from the mail provider directly, not cheap resold accounts (resold batches have been shut down in bulk).

### Warm-up and volume
- [ ] New mailboxes warm up for three to four weeks before cold sending: warm-up traffic and a few real emails first.
- [ ] Each mailbox begins with roughly 5 to 10 cold emails a day, raised a little at a time.
- [ ] A common ceiling is about 20 to 30 a day per Google-hosted mailbox, lower for Microsoft-hosted. Follow-ups count inside that number.

**Volume maths**
- Mailboxes needed = daily sends ÷ sends per mailbox.
- Domains needed = mailboxes ÷ mailboxes per domain, then add 10 to 20 percent spare.
- Example: 300 a day at 25 per mailbox = 12 mailboxes; at 3 per domain = 4 domains; plus one spare = 5 domains. All warmed for three to four weeks before reaching 300.

### List
- [ ] Every list verified just before upload; a list verified more than about seven days ago is verified again.
- [ ] Bounce rate under 2 percent; under 1 percent is very good.
- [ ] One or two contacts per company, not ten.

### Complaints
- [ ] Spam complaint rate below 0.1 percent, and never reaching 0.3 percent. The 0.3 percent line is the ceiling Gmail and Yahoo set for bulk senders (requirements in force from February 2024); Google recommends staying below 0.1 percent.

### Tracking
- [ ] Open tracking off. Mail privacy features fire automatic "opens", so the number is unreliable, and the tracking image can hurt placement.
- [ ] Click tracking off unless needed; if needed, a custom tracking domain.
- [ ] The team measures replies, positive replies and meetings booked.

### Content basics
- [ ] Plain text. No images, attachments or HTML layouts.
- [ ] Email one carries no links; a later email may carry one; shortened links never.

### Opt-out and identity
- [ ] Every email offers a plain way to opt out. For a one-to-one note, "reply 'no' and I won't write again" is enough.
- [ ] The sender's postal address is included, as the US CAN-SPAM Act requires for commercial email.
- [ ] Opt-outs are honoured across every mailbox, domain and channel, and kept on a suppression list.

### Consent law (a flag, not legal advice)
- [ ] The user knows which countries the recipients are in and has checked the rules there.
  - In the EU, rules for emailing business addresses differ by country. Some countries (Germany, Austria and Italy are often cited) require prior consent even for business recipients.
  - In the UK, emailing corporate business addresses can rest on legitimate interest with a clear opt-out; sole traders and some partnerships are treated like individuals and need consent first.
  - Tell the user to confirm with their own counsel before sending to these regions.

### Mailbox provider rules (verify current versions)
- [ ] **Gmail and Yahoo** (in force from February 2024): authentication for all senders. Bulk senders (for Gmail, more than about 5,000 messages a day to personal Gmail accounts; Yahoo sets no fixed number) also need DMARC, one-click unsubscribe for marketing mail, and a complaint rate kept below 0.3 percent (Google recommends below 0.1 percent). From November 2025 Google began enforcing this more strictly, including temporary and permanent rejections of non-compliant mail.
- [ ] **Microsoft consumer mailboxes** (Outlook.com, Hotmail, Live; enforced from 5 May 2025): domains sending more than about 5,000 messages a day must pass SPF, DKIM and DMARC; non-compliant mail can be sent to junk or rejected.
- [ ] **Sending through a personal mailbox's "send as" feature or another workaround** to use a custom domain: check the provider still supports it. Google announced that "Send as" for third-party (non-Google) accounts in personal Gmail would end in January 2027 (new set-ups may be restricted from late 2026). Confirm the current status before relying on it. If a sender relies on it, move sending to the domain's own mail provider or a sending tool connected to it directly, then send test messages and check the From and Reply-To headers, that replies arrive, and that authentication passes before resuming, keeping the same suppression list and daily limits.

## Stop rules

Agree these with the user before launch and write them into the plan.

| Signal | Action |
|---|---|
| Bounce rate over 2 percent on a campaign | Pause; verify the list again |
| Inbox placement under about 70 percent on a mailbox | Pull the mailbox; return it to warm-up |
| Complaint rate approaching 0.1 percent | Pause; review targeting and copy |
| Domain on a major blocklist | Stop using that domain |
| Reply rate under about 1 percent after 300 or more sends | Stop. The list or the offer is wrong; more volume deepens the damage |

## Fix order before the first send

1. Move off the main domain; set up sending domains with authentication.
2. Create named mailboxes and start warm-up.
3. Verify the list; cut to one or two contacts per company; split into tight segments.
4. Turn off open tracking; remove links from email one.
5. Give every email a way to say no and the sender's postal address; check consent rules by country.
6. Only then polish the copy.

If new domains cannot be set up straight away, pause cold sending, or cut it to a handful of hand-written emails a day, rather than keep sending at volume from the main domain while you wait.
