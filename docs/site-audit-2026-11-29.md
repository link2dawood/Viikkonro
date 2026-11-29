# Viikko Nro live site audit, 29.11.2026

Hands-on audit of the production site at `https://viikkonro.fi`, carried out in
Chrome against the live deployment on 29 November 2026 (ISO week 48), followed
by a fix pass on the same day.

Method: browsed the site as a visitor on desktop (1440x900) and mobile
(430x900), crawled all 177 pages in `sitemap-pages.xml` to build an internal
link graph, compared prerendered HTML against the hydrated DOM, and inspected
the service worker cache, the sitemaps and the response headers.

Scope: the public site only. The authenticated planner at
`/tiimin-lomat/suunnittelu`, the API and billing were not touched.

> **Correction notice.** The first version of this report contained four
> findings that do not survive verification. Three of them were artefacts of
> finding 1: the first crawl ran inside the browser, where the service worker
> served 25-day-old copies of the pages being audited. The others contradicted
> documented design decisions I had not yet read. A fifth was withdrawn after
> the fix pass. They are kept below, struck and explained, rather than deleted.
> See "Withdrawn findings".

---

## Status

| # | Severity | Area | Finding | Status |
|---|----------|------|---------|--------|
| 1 | High | Technical | Service worker served permanently stale HTML to returning visitors (measured 25 days old) | **Fixed** |
| 2 | High | Technical / Schema | `/nimipaivat/tanaan` showed the wrong day, and its visible text contradicted its own JSON-LD | **Fixed** |
| 3 | Medium | Keyword cluster | The name-day cluster publishes an empty state on ~363 days a year while declaring itself indexable | **Fixed** (the robots contract); data gap is licence-blocked |
| 5 | Medium | UX / Ads | Anchor ads cover content, a vignette interstitial fires on mobile entry, 11 to 13 ad units per page | **Open** (AdSense console, not source) |
| 6 | Medium | SEO | 2,487 sitemap URLs dominated by 835 near-identical week pages and 1,043 PDFs | **Open** (product decision) |
| 7 | Low | Content rules | En and em dash used as a separator in page titles, against the project content rule | **Fixed** (titles) |
| 10 | Low | Content | Name-day pages advertised dates that had already passed | **Fixed** |
| 11 | Low | Schema | Breadcrumb JSON-LD claimed a link the page renders as plain text | **Fixed** |
| ~~12~~ | - | Technical | ~~Cloudflare serves HTML beyond its stale-while-revalidate window~~ | **Withdrawn** |
| ~~4~~ | - | Internal linking | ~~Seven orphan pages~~ | **Withdrawn** |
| ~~8~~ | - | Technical | ~~`/liputuspaivat` should be a 301~~ | **Withdrawn** |
| ~~9~~ | - | Technical | ~~Out-of-horizon years should 404~~ | **Withdrawn** |
| ~~13~~ | - | Accessibility | ~~Logo missing alt text~~ | **Withdrawn** |

---

## 1. Fixed: the service worker pinned returning visitors to stale HTML

**What I saw.** Requesting the canonical homepage URL from inside the browser
returned a document built on **4 November 2026**, twenty-five days old:

```
try0 rd=2026-11-04 cf=DYNAMIC vc=HIT date=Wed, 04 Nov 2026 13:02:49 age=0
     title=Viikkonumero 45 (2.11.): Mikä viikko nyt on?
try1 ... identical
try2 ... identical
```

The served document announced **week 45** on a day in week 48. Adding any query
string (`/?n=...`) returned the current build instead.

**Root cause.** Not the CDN. The cache entry lived in the service worker:

```
cacheNames: ["iso-week-number-cache-v2"]
  count: 348
  rootDate:  "Wed, 04 Nov 2026 13:02:49 GMT"
  rootTitle: "Viikkonumero 45 (2.11.): Mikä viikko nyt on?"
```

`service-worker.js` was cache-first with no revalidation and no expiry:

```js
caches.match(event.request).then((cachedResponse) => {
  if (cachedResponse) {
    return cachedResponse;      // returned forever, never refreshed
  }
  return fetch(event.request)...
```

Every HTML page a visitor had ever opened was stored under a hardcoded cache
name and replayed until that string was edited by hand.

**Impact.** Crawlers were *not* affected: a request with a Googlebot user agent
returned the fresh build (`<title>Viikko 48 / Mikä viikko nyt on</title>`,
`viikkonro-render-day = 2026-11-28`). This was a returning-visitor problem, and
it hit the product's core promise. The daily rebuild in
`.github/workflows/vercel-rebuild.yml` exists specifically to refresh
current-week metadata, and the worker discarded that work for exactly the
audience most likely to come back.

**Fix applied.** `service-worker.js` (and its `public/` twin) now routes by
request type:

- **documents** (navigations, `text/html`, `/`, `*.html`, and extensionless
  prerendered routes such as `/viikko-48-2026`): network-first, with the cached
  copy kept only as the offline fallback;
- **hashed build output** (`/assets/*`, `/fonts/*`): cache-first, since the URL
  changes whenever the bytes do;
- **everything else same-origin**: stale-while-revalidate, so an unhashed image
  or text file is fast but still picks up a redeploy.

The cache name moved to `iso-week-number-cache-v3`, so the existing activate
handler purges the 348 poisoned entries on the first visit after deploy.
Offline support is unchanged: the `.catch()` branch still falls back to the
cached page and then the app shell.

Tests in `src/serviceWorker.test.js` were rewritten for the new contract. The
previous suite asserted cache-first for `https://viikkonro.fi/`, which is the
behaviour being removed, so that case is replaced rather than relaxed: there
are now cases for network-first documents, extensionless routes, cache-first
hashed assets, uncached documents and the offline fallback.

## 2. Fixed: `/nimipaivat/tanaan` showed the wrong day and contradicted its schema

**What I saw.** On 29 November 2026 (Helsinki), in a browser at UTC+5:

```
renderDayMeta : 2026-11-28
helsinkiToday : 2026-11-29
visible lead  : "Tänään on lauantaina 28. marraskuuta 2026 ..."
<title>       : "Nimipäivä tänään – 28.11.2026 | Viikko Nro"
JSON-LD FAQ   : "Tänään on sunnuntaina 29. marraskuuta 2026."
```

One page, two dates. The visible copy was the wrong one.

**Root cause.** `src/pages/NameDaysToday.jsx` passed `useToday()` into helpers
that expect an instant:

```jsx
const today = useToday();                 // Date at LOCAL midnight for the Helsinki day
const page  = todayNameDayPage(today);
```

`todayNameDayPage(now)` then re-applied the conversion through
`todayInFinland()`, so the Helsinki day was computed twice. `useToday()`
returns local midnight for 2026-11-29, which in a UTC+5 browser is
2026-11-28T19:00Z, still 28 November in Helsinki. The day shifted back by one.

`dateUtils.js` already guards against this: `dateFromDayKey()` tags its result
with `__helsinkiDayKey`, and `helsinkiDayKey()` honours that tag. The name-day
module's `todayInFinland()` was the one place that ignored it. Meanwhile the
JSON-LD path called the same helper with no argument
(`src/data/pageJsonLd.js`), got `new Date()`, and was correct.

Any visitor east of Helsinki saw yesterday for the whole day. It also breached
the `CLAUDE.md` rule that visible FAQ text and `FAQPage` JSON-LD come from the
same function.

**Fix applied.** `todayInFinland()` now delegates to the canonical pair:

```js
export function todayInFinland(now = new Date()) {
  return dateFromDayKey(helsinkiDayKey(now));
}
```

This is idempotent for both inputs: a raw instant is converted once, a tagged
day-Date is passed through. Verified in the live browser at UTC+5, where the
bug reproduced: title, visible copy and JSON-LD now all read
`29.11.2026 / sunnuntaina`.

Two regression tests were added in `src/data/nameDayPages.test.js`, and
confirmed to fail against the old implementation with
`AssertionError: expected 28 to be 29` before passing against the new one.

## 3. Fixed (the part that was fixable): the name-day cluster

The route family is fully built, but the dataset behind it is nearly empty.
Three names and two calendar dates exist, out of roughly 800 names and 365
dates; `/nimipaiva/matti`, `/nimipaivat/03-15` and the rest return 404.

**This is deliberate, and it is not an engineering gap.** `src/data/nameDays.js`
records the reason: the full Finnish name-day calendar is compiled by the
University of Helsinki Almanac Office, which holds a statutory exclusive right
over its almanacs, and licensing was never confirmed. So only verified entries
are seeded, every other date resolves to an empty list, and no placeholder rows
are rendered. The build log states it plainly:

```
name-days: 363/366 dates lack licensed data (Nimipäivä row hidden).
```

The code is built to light up the moment a licensed JSON is dropped into
`nimipaivat.json`, with no code change. My original recommendation to "populate
the almanac" was therefore the wrong advice: it is a licensing decision, not a
backlog item.

**The real defect was a contract drift.** `/nimipaivat/tanaan` is indexable and
targets "nimipäivä tänään", but answers "no verified name-day data" on all but
the seeded days. The site's own `llms.txt` has always told crawlers the page
"is indexable only when today's date has verified data" — while
`todayNameDayMeta()` hardcoded `robots: "index, follow"`. The published
contract and the code disagreed.

**Fix applied**, on the owner's decision of 2026-11-29: `todayNameDayMeta()`
emits `noindex, follow` only on a day with no verified entry, and
`prerender.js` writes that into the prerendered head. On a seeded day it emits
no robots value at all, so the page keeps the site-wide `DEFAULT_ROBOTS` with
its `max-snippet` and `max-image-preview` allowances.

Two things worth flagging about this change:

- **It reverses, for this one page, the 2026-11-23 removal** recorded in
  `docs/noindex.md` ("Name-day pages with no seed data"). That reversal is now
  recorded there as a "Reinstated" row with its reasoning, and `CLAUDE.md`'s
  inventory of remaining robots directives was updated to match.
- **It is self-healing.** A licensed almanac means every day has verified data,
  the conditional never fires, and the page is permanently indexable again. The
  individual `/nimipaiva/{name}` and `/nimipaivat/{month}-{day}` pages are
  unaffected, because they only exist for dates that do have data.

The prerender override is deliberately narrow: it writes the robots meta only
when the value starts with `noindex`. A blanket copy would have overwritten the
template's `DEFAULT_ROBOTS` with the shorter `index, follow` that two metas
carry, silently dropping their snippet allowances.

## 5. Open: ads cover content, and a vignette interstitial fires on entry

Measured on the live site with Auto Ads active:

| Page | Ad units at runtime | Ad height | Page height | Share |
|------|--------------------|-----------|-------------|-------|
| `/` (desktop) | 13 | 3,048 px | 13,009 px | 23% |
| `/vuosi-2026` (desktop) | 11 | 2,303 px | 13,231 px | 17% |

The source HTML carries 3 `adsbygoogle` references; Auto Ads injects the rest.

1. **A bottom anchor ad covers page content.** On `/vuosi-2026` at 1440x900 a
   GoDaddy anchor unit sat over the "365 / Päiviä yhteensä" statistic card.
2. **A vignette interstitial fires on mobile.** Scrolling back to the top of
   the homepage at 430px produced a full-screen interstitial over a greyed-out
   page and rewrote the address to `https://viikkonro.fi/#google_vignette`.
3. **The mobile top anchor covers the header**, leaving only the hamburger and
   the "Vk 48" chip visible.

**Correction, 2026-11-30.** An earlier version of this finding said thin pages
carried the same manual ad slots. That was a miscount: it counted occurrences
of the string `adsbygoogle`, which on every page includes the loader script,
not mounted units. Re-checked against production:

```
/nimipaivat/01-02   <ins> ad units: 0   loader script: 1
/kuukausi-12-2026   <ins> ad units: 0   loader script: 1
/nimipaiva/aapeli   <ins> ad units: 0   loader script: 1
```

No page carries a manual ad unit in its HTML. `AdSlot.jsx` deliberately keeps
every `<ins>` out of prerendered output and mounts units client-side on
long-form pages only; no thin page has a manual slot.

That makes the finding sharper, not weaker: every one of the 11 to 13 units
measured at runtime was injected by Auto ads. The repository's placement
discipline (four reserved slots on long pages, nothing prerendered, collapse
without consent) is sound and is not the cause.

**Not fixable in this repository**, confirmed by search on 2026-11-30: no
`enable_page_level_ads`, `data-ad-frequency-hint`, `overlays` or equivalent
exists in `src/`, `index.html` or `prerender.js`, and the loader is a bare
script tag, so every Auto ads format is decided by the account. The exact
settings to change are written up in `docs/adsense-placement-plan.md` under
"Auto ads are overriding this plan", with the measurements and the guardrail
each observed placement breaches.

One false alarm, recorded so it is not re-reported: a blue "Osta kalenteri"
pill appears mid-sentence throughout the site and floats over the mobile
viewport. It is **not** yours. It is injected by an extension in the Chrome
profile used for the audit; the string does not occur in the server HTML.

## 6. Open: the indexable inventory is dominated by near-identical pages

```
sitemap-weeks.xml       835 URLs   (1,670 images)
sitemap-pdfs.xml      1,043 URLs
sitemap-holidays.xml    290 URLs
sitemap-pages.xml       177 URLs
sitemap-calendars.xml    88 URLs
sitemap-templates.xml    54 URLs
                      -----------
total                 2,487 URLs
```

The week pages run 500 to 535 words and differ only in their dates. Titles,
descriptions and canonicals are correctly unique, and the pages are genuinely
useful for "viikko N vuonna YYYY", so this is not a duplicate-content error.
The risk is the aggregate: 53 templated pages a year for 2020 through 2035,
plus a PDF for each, with the far tails attracting close to no demand while
consuming most of the crawl budget.

**A judgement call, not a defect.** Worth weighing against
`docs/seo-2027-growth-plan.md` rather than deciding from this audit. One option
is to differentiate the years with real demand (current and next two) and let
the distant tails stay prerendered and accessible while leaving the sitemap;
`isIndexable()` already governs sitemap membership and schema independently of
robots.

## 7. Fixed: dash separators in page titles

`CLAUDE.md` forbids the en dash in page copy, titles and descriptions. 20 of
the 177 pages in `sitemap-pages.xml` had one in the `<title>`, plus the
`/kuukausi-*` and quarter families.

On the owner's decision, the fix is scoped to **title separators only**: 14
title templates in `src/data/seo.js`, `nameDayPages.js`, `paydayPages.js` and
`datasetPages.js` now use a colon, which also matches the site's existing title
style and is one character shorter.

```
Aapelin nimipäivä – 2.1.2027        ->  Aapelin nimipäivä: 2.1.2027
Viikkodata — avoin data             ->  Viikkodata: avoin data
Palkkapäivät 2026 – milloin palkka  ->  Palkkapäivät 2026: milloin palkka
Joulukuun viikot 2026 – viikkonum.  ->  Joulukuun viikot 2026: viikkonum.
```

Deliberately left alone: date and numeric ranges (`23.11.–29.11.2026`,
`Q1–Q4`, `ma–la`), which are correct Finnish typography, and code comments. If
the rule is meant to cover ranges too, that is worth writing into `CLAUDE.md`
explicitly, because the current wording ("remove an existing en dash from any
content line you edit") reads as opportunistic cleanup rather than a sweep.

## 10. Fixed: name-day pages advertised dates that had already passed

`/nimipaiva/aapeli` rendered "Aapelin nimipäivä – 2.1.2026" when viewed on
29 November 2026, because `nameDayNamePage()` and `nameDayDatePage()` defaulted
to the current calendar year. From 3 January onwards the page advertised a date
that had gone by.

Both builders now resolve the **next occurrence** on or after today, via a
`nextOccurrence()` helper that also handles 29 February by looking forward to
the next leap year. `/nimipaiva/aapeli` now reads 2.1.2027. The meta builders
take the same reference date, and both page components pass `useToday()` so the
prerendered HTML and the hydrated render agree, which matters more now that the
answer changes whenever a name day passes rather than only at new year.

## 11. Fixed: breadcrumb schema claimed a link the page renders as text

On `/nimipaivat/01-02` the JSON-LD declared a three-level trail with
"Nimipäivät" linked to `/nimipaivat/tanaan`, while the page rendered that level
as plain text. The components were already careful about this
(`CALENDAR_META.complete ? <Link …> : "Nimipäivät"`); `breadcrumbTrail()` was
not, and emitted the URL unconditionally.

`breadcrumbTrail()` now applies the same guard through a `nameDayHubCrumb()`
helper, and both copies of `breadcrumbNode()` omit `item` for a crumb that
carries no path. Verified in the browser: the schema now reads
`Nimipäivät => (no url)`, matching the rendered breadcrumb.

---

## Withdrawn findings

### ~~4. Seven orphan pages, and a hub listing a quarter of its cluster~~

**Wrong.** The first crawl ran inside the browser, so it read `/laskurit` from
the service worker's cache, from a build that predated the `kyselyt` tool
group. Re-crawled with `curl` outside the worker:

```
pages crawled: 177
ZERO inbound internal links (0):
```

Every page in `sitemap-pages.xml` has at least one inbound internal link.
`/laskurit` links to all 19 `/kuinka-monta-*` pages, and `/kaikki-vuodet` is
linked from the homepage. Nothing to fix.

This is the clearest illustration of how bad finding 1 was: the stale cache
corrupted the audit of the site it was caching.

### ~~8. `/liputuspaivat` should be a 301~~

**Deliberate and documented.** `prerender.js` explains the choice in full: the
target year changes annually, so a static `vercel.json` 301 would need
hand-maintenance, whereas the meta-refresh document is regenerated by the
nightly rebuild with the current year. A zero-delay meta refresh plus a
matching canonical is what Google documents as equivalent to a redirect, and it
needs no client JS. `docs/SEO_CONSTITUTION.md` additionally names this page as
a precedent to follow rather than reverse. Left as is.

### ~~9. Out-of-horizon years should 404 instead of redirecting~~

**Deliberate and documented.** `docs/SEO_CONSTITUTION.md` explains that only
the floor (`<= 2019`) is permanent, that a rule for years above the horizon
would be a scheduled outage as the horizon advances, and that every redirect
destination must be a published page. `src/data/redirects.test.js` enforces
both. The clamp is the considered design. Left as is.

### ~~12. HTML served past its declared stale-while-revalidate window~~

**Misattributed, and not a staleness risk.** Two things were wrong with it.

It is not Cloudflare. Cloudflare does not cache the HTML or the sitemap at all:

```
/              cf-cache-status: DYNAMIC   x-vercel-cache: HIT   age: 62576
/sitemap.xml   cf-cache-status: DYNAMIC   x-vercel-cache: MISS  age: 0
```

The age comes from Vercel's edge, where static output is immutable for the
life of a deployment. An age far beyond `s-maxage` is the expected behaviour
there, not a misconfiguration, and the `render-day` meta confirmed the cached
copy was the current build throughout.

Freshness across the day and week rollover is not supposed to come from the
cache window at all. `.github/workflows/vercel-rebuild.yml` fires a deploy hook
at `5 21,22 * * *`: 21:05 UTC is 00:05 in Helsinki summer time, 22:05 UTC is
00:05 in winter, so a rebuild lands about five minutes after Helsinki midnight
whichever offset is in force, and the build itself runs in Europe/Helsinki.
Worst-case staleness is minutes, not hours. The workflow comment already names
the remaining gap and its mitigation: "Pages opened before the new deploy lands
still show the right day: useToday() switches to the live date right after
hydration."

Which is the sharpest way to put findings 1 and 2: both were breakages of that
one safety net. The service worker prevented the new deploy from ever being
fetched, and the name-day page prevented `useToday()` from switching. The
mechanism was sound; two call sites bypassed it.

### ~~13. The logo is missing alt text~~

**Not a defect.** The empty `alt` is on the light-mode logo; its dark-mode twin
carries `alt="Viikkonro"`. Both are in the DOM and CSS switches between them,
so the link has an accessible name and the empty `alt` on the duplicate is the
correct way to avoid announcing it twice.

---

## What is already right

- **No broken internal links.** All 131 unique internal links on the homepage
  return 200, and every external link resolves.
- **Metadata hygiene is consistent.** Every page sampled had a self-referencing
  canonical, a unique title under 60 characters, a description between 144 and
  156 characters, `og:title`, `og:image`, `twitter:card` and a viewport tag.
- **URL handling is clean.** `/ukk/` and `/viikko-48-2026/` resolve to the
  no-trailing-slash canonical, `/index.html` and `/en` redirect to `/`, invalid
  week and month numbers 404, and no hreflang is emitted.
- **Schema coverage is deep.** The homepage alone carries WebSite,
  Organization, WebApplication, WebPage, FAQPage and nine Dataset nodes.
- **Core Web Vitals look healthy.** On `/viikko-48-2026`: FCP 144 ms, CLS
  0.000, load 2.6 s, no layout shift from the ad slots, explicit width and
  height on every image.
- **The console is clean**, with a strict CSP, HSTS, `X-Content-Type-Options`
  and a referrer policy on every response.
- **robots.txt is deliberate and correct**, including explicit allowances for
  AI answer engines and the AdSense crawlers.
- **The 404 page is a real page**: correct status, Finnish copy, 45 links.

The code also turned out to be more careful than the audit first credited. Four
of the thirteen findings were either my measurement error or a design decision
already argued in a comment or in `docs/`. The defects that were real were real
because a guard existed and one call site bypassed it, not because the guard
was missing.

---

## Release gate

`npm run test:predeploy` passes end to end on the fix pass:

```
lint                      ok
unit tests                126 files, 1408 tests, 0 failures
production build          ok
generated-artifact cases  52 passed, 0 failed
SSR rebuild               ok
check:crawl               7,980 distinct internal URLs crawled from "/"
EXIT=0
```

One incidental fix was needed to get there. `vitest` was collecting a tooling
worktree under `.claude/worktrees/`, which carries its own full copy of `src/`,
so `npm test` reported 13 failures from a stale checkout that appeared in no
diff. `vite.config.js` now excludes it, along with `dist/` and `dist-server/`.

## What is left for someone else to decide

1. **AdSense console** (finding 5): vignettes, anchor ads, Auto Ads density.
   The only finding with a user-visible impact still live on the site.
2. **Crawl-budget strategy** (finding 6): whether the distant week-page tails
   stay in the sitemap.
3. **Name-day licensing** (finding 3): the cluster stays a stub until the
   Almanac Office data is licensed. Everything else is already built, and the
   page indexes itself again automatically once the data lands.

---

*Audited and fixed on 29 November 2026. Changes are in the working tree and
uncommitted. No changes were made to the live site or the AdSense account.*
