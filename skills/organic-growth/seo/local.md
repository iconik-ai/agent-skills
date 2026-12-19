# SEO: Local SEO

Part of `seo/README.md`.

Google describes local ranking as relevance, distance and prominence. Distance depends on where the searcher is, so no one can promise a map-pack position.

**Business profile (Google Business Profile, plus Bing Places and Apple Business Connect)**
- Claimed, verified, no duplicates. The real business name, with no keywords added.
- The most accurate primary category, plus secondary categories that match real services.
- Hours, phone, website link to the matching location page, services, photos of the real place and work.
- A service-area business hides its address and lists the real areas it serves. A service area is not a set of extra storefronts.

**Consistent details:** the same name, address and phone (NAP) on the website, in `LocalBusiness` schema, on the profile, and on the main directories and industry listings customers use. Fix conflicting and duplicate listings before adding new ones.

**Reviews:** ask every real customer with a neutral request and the right location's review link. Don't filter for happy customers first (review gating), offer incentives, buy reviews, or script the wording; these break Google's policies and consumer protection law in many places. Reply to reviews specifically and politely, and never reveal private details in a reply.

**Location and service pages:** one page per real location, with its own details, local proof (photos, team, local customers' testimonials), directions and a click-to-call link. One page per core service. City pages for a service area only when there is something real to say about that area; swapping city names is the doorway pattern from `seo/programmatic.md`.

**Schema:** the most specific `LocalBusiness` subtype (for example `Dentist`, `LegalService`, `Restaurant`) with `name`, `address`, `telephone`, `openingHoursSpecification`, `geo` and `url`; one per location page with its own `@id`.

**Measure** qualified actions (calls, direction requests, bookings, form fills by location), not only rankings. Check map-pack visibility for the same searches from several locations, with dates, rather than one search from the office.
