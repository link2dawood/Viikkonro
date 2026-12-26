# SEO Constitution — Viikkonro.fi

**Read this before every development task on this repository.** It
governs any change that touches routing, page content, structured data,
the build (`prerender.js`), `vercel.json`, or anything under `/data/`,
`/pdf/`, `/og/`, `/discover/`, or the AI-facing text files in `public/`.

This document is not a description of good SEO practice in general. It is
a specific, enforceable contract for *this* site, naming the exact files
and functions that implement each invariant, so a violation can be
checked mechanically rather than argued about. Where this document says
"preserve," it means: a future change is only acceptable if the named
mechanism still produces equivalent or better output for every URL that
currently has it — not if the mechanism is deleted, silently narrowed, or
"replaced" by something that covers fewer pages.

---

## How to use this document

Before starting any task:

1. Read the invariant(s) relevant to what you're touching.
2. Identify the exact function(s)/file(s) that currently implement it.
3. After your change, verify the invariant still holds for a real
   sample — not "the code looks right," but an actual computed or
   rendered check (this repo's established discipline: extract the
   changed function into an isolated Node harness against real data, or
   run the build and inspect real output; see `CLAUDE.md`'s `npm run
   build` note).

If a task requires *breaking* an invariant, that is a decision for the
user to make explicitly — surface the tradeoff and ask, don't decide
silently. See [Amendments](#amendments).

---

## The 15 invariants

### 1. Preserve existing URL structure

**Rule**: every URL pattern currently live must keep resolving to the
same content shape. Routes are single-segment Finnish keyword slugs
(`/viikko-{week}-{year}`, `/kuukausi-{month}-{year}`, `/vuosi-{year}`,
`/q{1-4}-{year}`, `/kalenteri-{year}[-alkuvuosi|-loppuvuosi]`,
`/tulosta-{year}`, `/tulostettava-kalenteri-{year}`, `/pyhapaivat-{year}`,
`/pyhat-{year}/{slug}`, `/liputuspaivat-{year}`, `/tyopaivat-{year}`,
`/tyopaivat-{monthSlug}-{year}`, `/koululomat-{year}`,
`/nimipaivat/tanaan`, `/nimipaiva/{name}`, `/nimipaivat/{month}-{day}`,
`/parillinen-pariton-viikko`,
`/palkkapaivat-{year}`, `/kelan-maksupaivat-{year}`,
`/elakkeen-maksupaivat-{year}`, `/kesaaika-{year}`, the observance days
`/{isanpaiva|aitienpaiva|ystavanpaiva|laskiainen|adventti}-{year}`, the
`/{n}-paivaa-eteenpain` offset pages (n in `OFFSETS`, `dateCalculator.js`),
`/kuun-vaiheet-{year}`, `/auringonlasku` and the `/auringonlasku-{city}` pages
(cities in `SUN_CITIES`, `sunCities.js`), the four
`/kuinka-monta-paivaa-{target}` countdowns, plus static pages).
Non-HTML resources outside the route table: `/ics/*.ics` calendar feeds
(generated from `src/data/icsFeeds.js`) and the `/widget/viikko` iframe
document (`src/data/weekWidget.js`) and versioned `/widget/calendar/v1`
business calendar embed (`src/platform/widget/`) are absent from
`sitemapEntries()`. They no longer declare a robots directive (2026-11-23
amendment); the sitemap exclusion is what keeps them out of the index. The `/widget/` namespace is
exempt from `X-Frame-Options` in `vercel.json` so these documents can be embedded.

**Lives in**: `src/AppRoutes.jsx`'s `DynamicSlug` regex dispatcher (the
single source of truth for which slug shapes are valid) and
`canonicalFor()`/`routeMeta` in `src/data/seo.js`.

**Never**:
- Add a second URL pattern for content that already has one (the
  `/liputuspaivat` no-year redirect exists specifically to avoid a
  duplicate, year-less content type — see its comment in
  `AppRoutes.jsx` — follow that precedent, don't reverse it).
- Change an existing slug's meaning or add a trailing slash (`vercel.json`
  declares `"trailingSlash": false`; `prerender.js` writes flat files like
  `dist/ukk.html`, not `dist/ukk/index.html`, specifically to avoid a
  directory-index redirect fighting that convention).
- Retire an old URL without a 301 in `vercel.json`'s `redirects` array
  (see the `/week/:week/:year` → `/viikko-:week-:year` and retired `/sv/*`
  examples already there).
- Add a redirect whose `source` can match a prerendered path. Vercel
  evaluates `redirects` **before** the filesystem, so such a rule silently
  shadows a real page. `src/data/redirects.test.js` compiles every `source`
  and asserts it matches no route in `sitemapEntries()`.
- Add a redirect for a year inside the rolling prerender horizon. Years
  above `PRERENDER_MAX_YEAR` (`currentYear + 9`) become real pages when the
  horizon advances, so a rule for them is a scheduled outage: a 404 for
  `/viikko-25-2036` today becomes a live page on 2027-01-01 by itself. Only
  the floor is permanent, which is why the out-of-range redirects below
  cover `<= 2019` and nothing above the horizon.
- Add a redirect whose destination is not a published page. A redirect into
  a 404 is worse than the original 404; the same test asserts every
  destination exists. `/koululomat-` is deliberately excluded from the
  out-of-range rules for this reason: it publishes only CONFIRMED-tier
  years, so every candidate destination would eventually drift off.

Out-of-range dated URLs (year `<= 2019`) 301 to the same family's
`PRERENDER_MIN_YEAR` page, so `/viikko-10-2019` → `/viikko-10-2020` and
`/pyhat-2019/joulupaiva` → `/pyhat-2020/joulupaiva`. `/kaupunki/:slug`
301s to `/auringonlasku-:slug`: that path was never a route, but 835 week
pages linked it as the sunrise location credit until commit 320fffa.

### 2. Preserve schema coverage

**Rule**: every page type that currently emits JSON-LD must keep emitting
at least the same node types after any change.

**Lives in**: the per-URL dispatch block in `prerender.js` (search
`isIndexable(url) || isWeekYearHub`), which calls
one or more `*Nodes()` functions per page family (`weekFaqNodes`,
`monthFaqNodes`, `quarterNodes`, `yearFaqNodes`, `calendarPageNodes`,
`holidaysEventNodes`, `namedHolidayNodes`, `flagDayNodes`,
`workingDaysFaqNodes`, `monthlyWorkingDaysNodes`, `weekCollectionNodes`,
`calculatorNodes`, `nameDayPageNodes`, `schoolHolidayNodes`, plus the
generic fallback `pageNode()` call for anything not otherwise matched).

**Never**: add a new page family without adding its node-builder to this
dispatch — a page that renders but emits no JSON-LD is a silent
regression versus every sibling page type.

### 3. Preserve internal linking

**Rule**: the `isPartOf`/`hasPart`/`mentions` edges connecting
Week↔Month↔Quarter↔Year↔Holiday↔FlagDay↔WorkingDay↔Calendar pages must
keep resolving to real, live `#webpage` node `@id`s.

**Lives in**: `entityParentExtra(url)` in `prerender.js` (the single
function computing `isPartOf`/`hasPart` for that hierarchy — spread into
7 call sites: the generic fallback, `weekCollectionNodes`, `quarterNodes`,
`calendarPageNodes`, `monthlyWorkingDaysNodes`, `namedHolidayNodes`,
`flagDayNodes`), plus the pre-existing `mentions` edges in
`namedHolidayNodes()` (holiday → week/month/year) and
`weekCollectionNodes()` (month → holidays in that month). The full,
current picture of this graph is documented in
`/data/knowledge-graph.json` and must be kept in sync with it — that file
is generated from the same `HOLIDAY_DEFINITIONS`/`M_SLUG`/
`DATA_FEED_FAMILIES` sources, not hand-maintained separately.

**Never**: introduce a new entity-hierarchy relationship (e.g. a new page
type that's "part of" a Year) without (a) adding it to
`entityParentExtra()` using an `@id` reference to the real target node,
never an inline stub object, and (b) updating the `relationshipMap`/
`internalLinkingMap` in the `knowledge-graph.json` generator to match.

### 4. Preserve sitemap generation

**Rule**: `sitemap.xml` must keep listing every indexable HTML page, plus
one `<image:image>` entry per page that has an OG or Discover image, plus
every generated calendar, week, and month PDF in `sitemap-pdfs.xml`, plus
every free template export in `sitemap-templates.xml`. The
2026-10-06 exclusion and the 2026-10-22 `noindex` were both superseded on
2026-11-23: PDFs are now ordinary indexable downloads, submitted with no
`<lastmod>` because a PDF's content date is unknown.

**Lives in**: `sitemapEntries()` in `src/data/seo.js` (the page list) and
the `urlset` template assembly plus the `<image:image>` block in
`prerender.js`'s sitemap
section. Indexability is governed by `isIndexable()`, which applies to HTML
routes only: valid week pages use
`PRERENDER_MIN_YEAR`..`PRERENDER_MAX_YEAR`; other dated pages
use `currentYear-1`..`PRERENDER_MAX_YEAR`, except payment-date and school-break
pages, which stop at `currentYear+4`. Named-holiday pages keep their
full-horizon exception. PDFs never reach `isIndexable()`: their
sitemap entries are built from the same horizon loops and path builders that
generate the files (see rule 5). Pages outside their applicable window
are correctly *excluded* from the sitemap (this is intentional, not a bug,
so don't "fix" it by including them). Since the 2026-11-23 amendment,
`isIndexable()` governs sitemap membership and page-level schema only. It no
longer sets robots: every prerendered page is served `index, follow`.

**Never**: add a new page family to `AppRoutes.jsx`/`prerender.js`
without adding it to `sitemapEntries()` — an unlisted-but-prerendered page
is reachable but undiscoverable, the worst of both outcomes.

Sitemap modification dates are selected by `sitemapLastmod()` in
`src/data/sitemapMetadata.js`. Daily answers use their render date; reviewed
content uses its recorded update date. Unknown dates are omitted, including
PDF dates. Never infer a content modification date from a URL's calendar year
or refresh unchanged content dates on every build. URL and image inclusion
rules above remain unchanged.

### 5. Preserve downloadable-asset discoverability

**Rule**: every calendar/week/month PDF must remain linked from (a) its
HTML page as a visible download link, (b) an `associatedMedia`/
`MediaObject` + `potentialAction`/`DownloadAction` schema pair, and (c) a
`<link rel="alternate">` pointer, and (d) a `sitemap-pdfs.xml` entry. A PDF
response must **not** carry a `rel="canonical"` Link header, and as of the
2026-11-23 amendment must not carry an `X-Robots-Tag` either. The HTML page
remains the preferred citable source through (a)-(c), not through exclusion.

Adding `nofollow`, `noarchive`, or a redirect or 404 for a PDF path breaks
the discoverability contract in (a)-(c): the file must remain crawlable and
directly downloadable.

**Lives in**: `calendarPdfPath()`/`weekPdfPath()`/`monthPdfPath()` in
`seo.js` (the single-source-of-truth path builders — every consumer reads
these, never reconstructs the path by hand), `weekPdfExtra()`/
`monthPdfExtra()`/the inline calendar `associatedMedia` block in
`prerender.js`, `pdfAlternateLink(url)`, and the single `/pdf/(.*)` header
rule in `vercel.json`. Asserted by `src/data/pdfCanonical.test.js`.

**Never**: canonicalize a PDF to its HTML page. PDFs are generated across
the full `PRERENDER_MIN_YEAR`..`PRERENDER_MAX_YEAR` horizon while
`isIndexable()` includes week pages across the full publishing horizon and
drops other dated pages before `currentYear-1`, so such a canonical
can point at a pruned month or calendar page. See the 2026-10-22 amendment.

**Downloadable assets are crawlable and indexable.** One policy covers every
asset family: no robots directive and no canonical. The `/pdf/(.*)` and
`/ics/(.*)` rules in `vercel.json` now carry only content and caching
headers, and `/pohjat/(.*)` needs no rule of its own at all. PDFs are
submitted in `sitemap-pdfs.xml` and the 54 template exports in
`sitemap-templates.xml`. The three ICS feeds are the one family still
unsubmitted:

| Family | Rule | Citable surface |
| --- | --- | --- |
| Week/month/calendar PDFs | `/pdf/(.*)` | the matching HTML page |
| Calendar subscriptions | `/ics/(.*)` | `/kalenteritilaus` |
| Template exports (pdf/csv/xlsx) | `/pohjat/(.*)` | `/kalenteripohjat/:slug` |

`/pohjat/` previously carried a `rel="canonical"` to `/kalenteripohjat/:slug`,
removed in the 2026-10-22 asset sweep, and then an `X-Robots-Tag: noindex`,
removed on 2026-11-23. Do not reintroduce either.

The machine-readable `/data/` directory listings were `noindex, follow` via
two rules until the 2026-11-23 amendment removed both. Every `/data/`
response is now indexable: the feeds (`.json`, `.csv`, `.xml`) always were,
because they are the open-data product that `/avoin-data` documents, and the
directory listings joined them.

**Never**: add a new PDF-generating page type using a hand-built path
string instead of a new `*PdfPath()` function in `seo.js` — this is the
exact pattern that has kept the download link, schema, alternate pointer,
and canonical mapping from drifting apart three times already (calendar, week,
month).

### 6. Preserve image sitemap entries

**Rule**: the sitemap's `<image:image>` extension must keep including
*both* the OG image and the Discover image for every page that has them
— these are two independent, deliberately parallel systems (see #7), and
Google's sitemap image extension explicitly allows more than one
`<image:image>` per `<url>`.

**Lives in**: `ogImageUrlFor()` and `discoverImageUrlFor()` in
`prerender.js`, both consumed by the same sitemap-building loop.

**Never**: merge the two image systems, or let a sitemap "cleanup" drop
the second `<image:image>` entry thinking it's a duplicate.

### 7. Preserve ImageObject schema

**Rule**: two independent `ImageObject` families must both keep working:
OG images (`ogImageExtra()` — embeds into the page's own `image`
property) and Discover images (`discoverImageNodes()` — a **standalone**
graph node, deliberately not merged into `ogImageExtra`'s `image` key, so
neither system can collide with or overwrite the other).

**Lives in**: `ogImageExtra(url)` and `discoverImageNodes(url)` in
`prerender.js`. Discover images specifically require ≥1200×675px, 16:9,
>300,000 total pixels, and should avoid text-heavy/logo-only compositions
(verified against Google's own Discover documentation this session — not
a file-size threshold, a pixel-count one).

**Never**: modify `ogImageExtra()`'s four core functions
(`ogImageUrlFor`/`ogImageAltFor`/`ogImageExtra`/`ogCard`) to accommodate a
Discover-system change, or vice versa — if a change to one seems to
require touching the other, that's a sign that the two-family boundary is
being violated; find the standalone-node alternative instead (see how
`discoverImageNodes()` solved this).

### 8. Preserve Dataset schema

Data-family manifests at `/data/{family}/index.json` are machine-readable
file lists, including nested year manifests, served as JSON with no robots
directive since the 2026-11-23 amendment. They remain crawlable and
downloadable at their existing URLs. Keep the indexable `/avoin-data` and dataset documentation pages,
Dataset schema/distributions and AI discovery links intact. The five HTML
pages at `/data/{week,month,year,holiday,working-days}` also embed their
matching shared Dataset node with JSON, CSV and XML DataDownload entries.
Keep the existing dataset IDs, including the holiday and working-days aliases,
and link each page's mainEntity to that dataset.

**Rule**: every `/data/` feed family must have a corresponding
`schema.org/Dataset` node, discoverable both embedded (homepage,
`/avoin-data`) and standalone (`/data/dataset.json`).

**Lives in**: `datasetSchema()` + `datasetNodes()` in `prerender.js`
(currently 8 families: week, month, year, quarter, holidays, holiday
[per-slug detail], flag-days, workingdays, monthly-workingdays — the
list is intentionally 1:1 with `DATA_FEED_FAMILIES` in
`src/data/openDataContent.js`, which also drives the `/avoin-data` table
and the `llms-full.txt`/`ai-manifest.txt` dataset sections).

**Never**: add a new `/data/*.json` feed without (a) a matching
`datasetNodes()` entry, (b) a matching `DATA_FEED_FAMILIES` entry, and
(c) an entry in `/data/index.json`'s `datasets` array — three
registrations, not one; skipping any of them is how a feed becomes
real-but-undiscoverable.

### 9. Preserve FAQ schema

**Rule**: every page with a visible FAQ `<details>` list must have a
matching `FAQPage` JSON-LD node with **identical** questions and answers
— never a subset, superset, or paraphrase.

**Lives in**: the `*Faqs()` functions in `seo.js`/page-specific data
modules (`monthFaqs`, `yearFaqs`, `quarterFaqs`, `workingDaysFaqs`,
`monthlyWorkingDayFaqs`, `holidayFaqs`, `flagDayFaqs`, `openDataFaqs`,
`faqs`/`faqCategories` for `/ukk`, etc.) — each one is the **single
source** consumed by both the visible JSX and the corresponding
`*Nodes()` function in `prerender.js`. This "can't drift" pattern is the
single most-repeated discipline in this codebase.

**Never**: hand-write FAQ content directly inside a `*Nodes()` function in
`prerender.js` without a matching visible `<details>` list sourced from
the same function — and never hand-write it in JSX without the schema
counterpart.

### 10. Preserve WebPage schema

**Rule**: every indexable page must have exactly one `#webpage`-`@id`
node (type `WebPage` or a more specific subtype), carrying `isPartOf`
(website + relevant parent entity), `publisher`, `breadcrumb` (where
applicable), and a description.

**Lives in**: `pageNode(url, type, extra)` in `prerender.js` — the one
function that mints this node, called either directly by a page-family's
own `*Nodes()` function or, for page types with no bespoke node builder,
by the generic fallback at the end of the per-URL dispatch loop (guarded
by `!nodes.some((node) => node["@id"] === pageId)` so it only fires once).

**Never**: construct a `#webpage` node by hand instead of calling
`pageNode()` — every property it sets (especially `isPartOf`'s website
edge) needs to stay consistent across every single page on the site, and
a hand-built duplicate is exactly how that consistency breaks.

### 11. Preserve CollectionPage schema

**Rule**: page types that are fundamentally "a collection of other pages"
(year, month, quarter, calendar-year, flag-day hub, monthly-working-days)
must keep using `CollectionPage` (via `pageNode(url, "CollectionPage",
...)`), not plain `WebPage` — this is the schema signal that tells a
crawler/AI system the page's `mainEntity` is itself a structured list.

**Lives in**: `quarterNodes()`, `calendarPageNodes()`, `flagDayNodes()`,
`monthlyWorkingDaysNodes()`, `weekCollectionNodes()` (covers both
`/vuosi-{year}` and `/kuukausi-{month}-{year}`).

**Never**: downgrade one of these to plain `WebPage` for simplicity, or
add a new "hub" page type as `WebPage` instead of `CollectionPage`.

### 12. English removed — no hreflang (2026-10-15)

**Rule**: English was removed from the site entirely on 2026-10-15. The
`/en` route, `EnglishHome.jsx`, `englishContent.js`, the `/api-playground`
English exception, and all English nav/footer/consent/newsletter variants
were deleted. Consequences, all deliberate:

- **No `hreflang` anywhere.** `languageAlternateLinks()` was deleted from
  `prerender.js`; no page declares `hreflang` alternates. The site is
  Finnish-only (`inLanguage: "fi-FI"` in schema, `<html lang="fi">`,
  `og:locale fi_FI`).
- **`/en` 301-redirects to `/`** via `vercel.json` (link equity preserved;
  no 404, so no Google indexing conflict). `/en` is not prerendered, not in
  `sitemapEntries()`, and nothing links to it.
- **Do not re-add English** (no `/en`, no `/en/*`, no English page variants)
  without an explicit product decision — the removal was a deliberate
  product call, and re-adding a second language reintroduces the entire
  hreflang/duplicate-content surface.

**Never**: add `hreflang` tags to a page that has no real translated
counterpart (this is how hreflang errors happen — a tag pointing at a
URL that doesn't serve equivalent content in that language). Do not revive
the retired `/sv/*` pattern either — its routes were removed by design;
`vercel.json` still 301s them for link equity, which is sufficient on its
own and must stay in place.

### 13. Preserve AI optimization files

**Rule**: `public/ai.txt`, `public/llms.txt`, and the generated
`llms-full.txt`/`llms-api.txt`/`llms-data.txt`/`llms-glossary.txt`/
`ai-manifest.txt`/`data/knowledge-graph.json` must all keep pointing at
each other and at every resource family they currently reference, and
must stay updated whenever a new resource family is added (dataset, PDF
type, page type).

**Lives in**: `public/ai.txt` and `public/llms.txt` (static, hand-edited)
plus the generators in `prerender.js` for the six dynamic files. See also
#14 and #15.

**Never**: add a new discoverable resource (a dataset, an API alias, a
PDF family, a page type) without a corresponding line in **every relevant
file of the eight** (`ai.txt`, `llms.txt`, `llms-full.txt`, `llms-api.txt`,
`llms-data.txt`, `llms-glossary.txt`, `ai-manifest.txt`,
`knowledge-graph.json`) — this repo's established habit (see how the
`/api/holiday/` alias was added everywhere at once) is the bar to match,
not the exception. **Never grow this set casually** either — it grew from
4 files to 8 in one deliberate restructuring (splitting `llms-full.txt`'s
content into topic-focused companions, not adding files on top of it),
specifically to avoid the drift risk an unchecked file count creates (see
the `/en` stale-content bug this constitution's own principle #4 exists
to prevent — hand-typed content escaping a generator, not too few files).
Any future addition should be sized the same way: does this genuinely not
fit an existing file, or is it scope creep with a new filename.

### 14. Preserve `llms-full.txt` and its 3 companion files

**Rule**: `/llms-full.txt` is a short **index** (what the site is, page
types/URL patterns, canonical examples, pointers to every other
machine-readable file, attribution, and the full Finnish FAQ dump) —
**not** the comprehensive reference by itself. Three companion files
carry the detail that used to live inside it, and must stay in sync with
what they document:

- `/llms-api.txt` — API endpoints (`/api/` aliases), PDF resources,
  OG/Discover images: everything meant to be *fetched*.
- `/llms-data.txt` — the (currently 8) `/data/` JSON dataset families:
  what's *inside* them.
- `/llms-glossary.txt` — ISO 8601 rules, the full Finnish holiday/flag-day
  definitions, working-day/quarter definitions, and the entity
  relationship model: what the *terms mean*.

All four must keep being generated fresh on every build from real,
computed data (current week/month/quarter/year, real holiday/flag-day
lists, real dataset family list), never from hardcoded example values
that can go stale.

**Lives in**: the `llmsFull`/`llmsApi`/`llmsData`/`llmsGlossary`
template-literal generators in `prerender.js` (search `Split into 4
files`), which share their computed inputs (`llHolidayLines`,
`llFlagDayLines`, `llDatasetLines`, `HOLIDAY_DEFINITIONS`,
`DATA_FEED_FAMILIES`, `faqCategories`/`faqs`, the `seo.js` path builders)
so the same fact is never independently recomputed — and can't drift —
across the four files.

**Never**: hand-edit generated content directly into any of the four
files (regenerated on every build — a manual edit is silently lost); put
API/dataset/definitional detail back into `llms-full.txt` "for
convenience" (that's exactly the un-split state this section replaced);
or let a fact (e.g. the holiday list, the API alias patterns) be
hand-typed into more than one of the four files instead of computed once
and shared.

*(Note on naming: files are `llms-*.txt`, plural "llms" — matching
`llms.txt` and the llmstxt.org convention. If a future request says
"llm-full.txt"/"llm-api.txt" etc. singular, that almost always means
these same files.)*

### 15. Preserve `ai-manifest.txt`

**Rule**: the priority-ordered "fetch these first" manifest at
`/ai-manifest.txt` must keep leading with the *current* (build-time-fresh)
week/month/quarter/year, using the ISO week-year (not calendar year) for
the week entry, followed in order by holiday/working-day/flag-day hubs,
dataset endpoints, API endpoints — exactly the 10-item priority order it
was designed around.

**Lives in**: the `aiManifest` generator in `prerender.js` (search
`Generate ai-manifest.txt`), computing `amWeek`/`amWeekYear`/`amMonth`/
`amCalYear`/`amQuarter` fresh via `isoWeek(now)`/`isoYear(now)`/
`quarterOf(now)` on every build (including the nightly rebuild cron —
this is *why* that cron exists, per `CLAUDE.md`).

**Never**: hardcode a specific week/year into this file, or let its
dataset/API sections drift from `DATA_FEED_FAMILIES` (they're generated
from it, not maintained separately — see #13).

---

## Every future feature must satisfy all four of these

1. **Improve SEO** — concretely: add or strengthen a `routeMeta`
   entry, a canonical URL, a `dateModified`, or reduce thin/duplicate
   content. "No effect" is acceptable only for pure infrastructure
   changes (build tooling, refactors); a change touching a page's content
   or URL should have a stated, specific SEO rationale.
2. **Improve crawlability** — concretely: the new content must be
   prerendered to static HTML (never client-only rendering for anything
   that should be indexed), added to `sitemapEntries()`, and reachable
   within 3 clicks of the homepage or another already-indexed page.
3. **Improve AI discoverability** — concretely: covered by real
   structured data (see invariants 2, 8, 9, 10, 11), and — if it's a new
   *kind* of resource (dataset, page family, API) — referenced from the
   AI-facing files (invariant 13).
4. **Preserve existing rankings** — concretely: any URL change ships
   with a 301 in `vercel.json`; any content narrowing (fewer words, fewer
   facts, removed FAQ items) on an already-indexed page requires an
   explicit reason, not just refactor convenience; sitemap removal only ever
   follows the existing `isIndexable()` year-window logic, never an ad hoc
   decision on a single page. Robots directives are governed separately by
   [`noindex.md`](noindex.md): adding or removing a `noindex` anywhere
   requires an approval row in that registry.

## Pre-merge checklist

Before considering an SEO/routing/schema-touching task done:

- [ ] `node --check prerender.js` (or the relevant file) passes.
- [ ] The specific new/changed logic was verified against **real
      computed output**, not just "the code looks right" — this repo's
      standing discipline is an isolated Node harness reusing the real
      functions, or a full `npm run build` + inspecting real
      `dist/` output.
- [ ] Every new resource type is registered everywhere invariant #13
      requires (all four AI files, if applicable).
- [ ] `vercel.json` is still valid JSON (`node -e
      "JSON.parse(require('fs').readFileSync('vercel.json'))"`).
- [ ] No existing URL now 404s or content-shifts without a 301.
- [ ] No fact, count, date, or example was invented — every number in
      this codebase's SEO/AI-facing content is computed or independently
      verified (see `HOLIDAY_LEGAL_BASIS`'s own comment for the model:
      state exactly what's confirmed, state nothing for what isn't).

## Amendments

- 2026-12-26: the owner asked for all events, holidays and other yearly pages to
  be ready through 2035. The dated-family ceiling in `isIndexable()` and
  `prerender.js` goes from `currentYear+4` to `PRERENDER_MAX_YEAR`; the floor
  stays at `currentYear-1`. The pages already existed and were served
  `index, follow`; they now enter the sitemap and carry page-level schema.
  Kept at `currentYear+4`: Kela and pension payment dates, `/joululoma-` and
  `/koululomat-`, because those dates follow yearly official decisions and
  later years would be guesses. Tradeoff: about 220 more sitemap URLs for years
  with little search demand today. The 2029-2030 pages did earn clicks after the
  2026-11-30 extension. If 2031-2035 pages draw impressions without clicks,
  lower the ceiling again.
- 2026-11-23: the user explicitly approved submitting every generated PDF in
  the sitemap, superseding the 2026-10-06 exclusion. A new `sitemap-pdfs.xml`
  child lists all 1,043 files, built from the same horizon loops and
  `*PdfPath()` builders that generate them, with no `<lastmod>` since a PDF's
  content date is unknown. `scripts/check-crawl.js` inverted with the policy:
  it now fails when a generated PDF is **missing** from the sitemap, and still
  fails when a submitted PDF has no file or no visible HTML download link.
  Accepted tradeoff: a PDF can now rank for a query its HTML page also
  targets. The same decision submitted the 54 free template exports
  (`/pohjat/{slug}/{year}.{xlsx|csv|pdf}`) in `sitemap-templates.xml`, built
  from each template's own `downloadableAssets` records and repeating
  `build-templates.mjs`'s fail-closed price check, so a future paid template
  is never advertised while its files stay out of `dist`. `check-crawl.js`
  fails when a generated export is missing from the sitemap. The same decision
  added a `rel="canonical"` to
  `/widget/calendar/v1` pointing at `/upota-viikkonumero`, so the indexable
  embed target consolidates into its documentation page instead of competing
  as a thin duplicate; `/widget/viikko` has always had the equivalent
  canonical to the homepage.
- 2026-11-30: the user approved restoring the forward half of the dated-family
  index window after the 28-day Search Console export was read. `isIndexable()`
  and `prerender.js`'s `INDEX_MAX_YEAR` go from `currentYear+2` back to
  `currentYear+4`; the floor stays at `currentYear-1`, so the 2026-11-21
  pruning of the archive years stands. The data split the pruning cleanly:
  2024-and-earlier dated pages averaged position 14.9 with 26 clicks across
  5,006 impressions and half of them on zero clicks, while 2029-2030 averaged
  position 9.2 with 56 clicks across 8,871 impressions, including
  `/tulosta-2030` (19 clicks), `/kalenteri-2029` (13) and
  `/tulostettava-kalenteri-2030` (4.29% CTR, the site's best-converting
  cluster). `src/data/upcomingEvents.js`'s `indexableYear` mirror moves with
  it. School-holiday sitemap inclusion is unaffected: it follows
  `pageConfidenceTier()`, not this window, so no Tier B year is pulled in.
  Considered and rejected: adding all 618 sitemap-excluded pages. They already
  earn impressions while absent from every sitemap, so Google has discovered
  them through the link graph and a sitemap entry would add discovery it does
  not need; the archive half would also re-dilute what 2026-11-21 pruned.
- 2026-11-29: the user approved reinstating one conditional `noindex`, on
  `/nimipaivat/tanaan` and only on a day the verified almanac has no entry.
  This narrows the 2026-11-23 removal for that single page so the code matches
  the contract `llms.txt` already published. Recorded in
  [`noindex.md`](noindex.md); self-clearing once the almanac is licensed.
- 2026-11-23: the user explicitly approved removing `noindex` from the whole
  site, overriding the 2026-10-22 asset policy and the robots half of the
  index-window pruning. Removed: the out-of-window robots flip and the 404
  flip in `prerender.js`, the `NOINDEX_ROBOTS` fallback in `robotsFor()`,
  Tier B school-holiday and unseeded name-day robots values, the week and
  business-calendar widget meta tags, the private planner meta tag, and the
  `X-Robots-Tag` rules for `/widget/`, `/ics/`, `/pdf/`, `/pohjat/` and the
  two `/data/` listings. Every public page, prerendered document and
  downloadable asset is now served `index, follow`. Kept, after the owner
  reviewed the mandatory set the same day: `/tiimin-lomat/suunnittelu`, whose
  auth-gated shell has no indexable content, plus the JSON API and billing
  responses, which are POST or authenticated responses rather than pages. `isIndexable()` still governs sitemap membership and
  page-level schema, so out-of-window pages remain sitemap-excluded without
  page schema while being crawlable and indexable. Accepted tradeoffs: thin
  out-of-window pages, PDFs, ICS feeds, template exports, widget iframes and
  the 404 document can now compete for index slots. The 619 prerendered pages
  outside the sitemap (out-of-window dated years) are the largest share of
  that and were reviewed explicitly on 2026-11-23: the owner accepted the
  index-bloat risk rather than keep them noindexed.
  Future changes in either direction go through
  [`noindex.md`](noindex.md), which is the registry of record.
- 2026-10-29: in response to the requested fix for six week URLs excluded by
  `noindex` (2023, 2025, 2029, 2030 and 2033), valid week pages are eligible
  for indexing across the full publishing horizon again. The old
  current/next-year restriction prevented validation from passing for these
  useful dated pages. The same policy gates robots metadata, page schema and
  sitemap inclusion. Archive year hubs retain their CollectionPage and FAQ
  nodes so week-parent references resolve, while their robots and sitemap
  eligibility keep the non-week window. This expands the eligible week set;
  Google still decides
  which pages to index. Other dated-page windows and downloadable-asset
  exclusions remain unchanged. The 2026-10-22 counts below describe the policy
  at that time, before this expansion.

- 2026-10-06: the user explicitly approved excluding downloadable PDFs from
  the sitemap and canonicalizing each PDF response to its HTML counterpart.
  Visible downloads, alternate links, associated-media schema, generation,
  crawlability, and direct access remain required.
- 2026-10-22: the user explicitly approved replacing that PDF canonical
  header with a bare `X-Robots-Tag: noindex` on `/pdf/(.*)`. The 2026-10-06
  consolidation predated the narrowed indexing window, and the two
  interacted badly: PDFs are generated for 2020..currentYear+9 while
  `isIndexable()` covers only `currentYear`..`currentYear+1` for weeks and
  `currentYear-2`..`currentYear+4` for other dated pages, so 847 of 1,043
  generated PDFs advertised a canonical pointing at a `noindex` page.
  Search Console reported the whole set as "Alternate page with proper
  canonical tag" and its revalidation could never pass. `noindex` states the
  same intent (the HTML page ranks, never the PDF) for every PDF with one
  static rule and no rolling-year logic to drift. Generation across the full
  horizon, visible downloads, alternate links, associated-media schema,
  crawlability, and direct access are all unchanged. Accepted tradeoff: the
  PDF files themselves can no longer appear in search results.
- 2026-10-22: the same policy was extended to the remaining downloadable
  asset families after Search Console reported them under "Crawled -
  currently not indexed": `/ics/(.*)` and `/pohjat/(.*)` now serve a bare
  `X-Robots-Tag: noindex`, and `/pohjat/`'s `rel="canonical"` was removed
  because `noindex` plus `canonical` on one response conflict. A missing
  `/data/index.json` rule was added, since `/data/(.*)/index.json` does not
  match the top-level listing. The `/data/` feeds and the AI-facing text
  files were deliberately left indexable: both are products in their own
  right, not duplicates of an HTML page.

This document describes the system as it actually exists, verified
against the code at time of writing — it is not aspirational. When the
codebase changes in a way that makes an invariant's "Lives in" reference
stale (a function renamed, a file moved), update this document in the
same change. When a task genuinely requires *relaxing* an invariant
(not just extending it to a new page type, which every invariant above
already anticipates), that is a product decision, not an engineering
one — surface it explicitly and get it confirmed before proceeding,
rather than treating this document as silently overridable.
