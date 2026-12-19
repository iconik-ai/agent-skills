# SEO data: PageSpeed and CrUX

Part of `seo-data/README.md`.

**PageSpeed Insights** (`GET https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=<URL>&strategy=mobile&category=performance`, optional `key=`; works without a key at low volume). Run `strategy=mobile` and `strategy=desktop` separately.

| Field | Meaning |
|---|---|
| `loadingExperience.metrics.LARGEST_CONTENTFUL_PAINT_MS.percentile` | Field LCP at p75, in ms (this URL) |
| `loadingExperience.metrics.INTERACTION_TO_NEXT_PAINT.percentile` | Field INP at p75, in ms |
| `loadingExperience.metrics.CUMULATIVE_LAYOUT_SHIFT_SCORE.percentile` | Field CLS at p75, **multiplied by 100** (10 means 0.10) |
| `loadingExperience.metrics.*.category` | `FAST`, `AVERAGE` or `SLOW` |
| `loadingExperience.overall_category` | Overall field verdict for the URL |
| `originLoadingExperience` | Same metrics for the whole origin; use it when the URL has no field data |
| `lighthouseResult.categories.performance.score` | Lab score from 0 to 1 |
| `lighthouseResult.audits["largest-contentful-paint"].numericValue` | Lab LCP in ms |
| `lighthouseResult.audits["cumulative-layout-shift"].numericValue` | Lab CLS |
| `lighthouseResult.audits["total-blocking-time"].numericValue` | Lab proxy for INP (the lab can't measure INP) |
| Audits with `details.overallSavingsMs` or `details.overallSavingsBytes` | Top opportunities; Lighthouse audit IDs change between versions, so **check current docs** before naming specific ones |

If `loadingExperience` has no metrics, the URL lacks enough Chrome traffic: say "no field data", use the origin data and the lab run, and label which is which.

**CrUX API** for field data without a Lighthouse run: `POST https://chromeuxreport.googleapis.com/v1/records:queryRecord` with `{"url": "...", "formFactor": "PHONE"}` or `{"origin": "https://example.com"}`, and the key in the `X-Goog-Api-Key` header. Read `record.metrics.<metric>.percentiles.p75`; CLS p75 comes back as a string such as `"0.05"`. A 404 means not enough data. `records:queryHistoryRecord` returns weekly history (several months) for trend checks. Use `PHONE`, because the all-devices view can hide a mobile failure.

Thresholds are in `seo-technical/README.md`: LCP ≤ 2500 ms, INP ≤ 200 ms, CLS ≤ 0.1.
