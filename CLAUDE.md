# CLAUDE.md

## Mandatory rule: check pending tasks across all three websites

Before defining or carrying out any task, check whether the same work is pending in the other two websites and their relevant files. This rule applies to every task.

| Website | Required language | Project path |
| --- | --- | --- |
| Weeknr.date | Dutch only (`nl`) | `/home/link2dawood/projects/weeknr-date` |
| NumeroSemanas | Spanish only (`es`) | `/home/link2dawood/projects/numero-semanas` |
| Viikkonro / Viikko Nro | Finnish only (`fi`) | `/home/link2dawood/projects/Viikkonro` |

Windows paths:

```text
Weeknr.date:   \\wsl.localhost\Ubuntu-24.04\home\link2dawood\projects\weeknr-date
NumeroSemanas: \\wsl.localhost\Ubuntu-24.04\home\link2dawood\projects\numero-semanas
Viikkonro:     \\wsl.localhost\Ubuntu-24.04\home\link2dawood\projects\Viikkonro
```

1. **Check all three projects first.** Read each project's instructions and inspect the actual equivalent implementation, tests, documentation, and task records. Identify the target project and language explicitly. A missing task-log entry alone does not prove the work is pending.
2. **Complete the task wherever it is pending.** If the work is applicable and pending in two projects, do both. If it is applicable and pending in all three, do all three in the same task. This is the user's standing authorization; do not ask again just because the task spans these repositories. An explicit instruction limiting a particular task to one project takes precedence. This does not override a project's own rules on phases, commits, pushes or merges.
3. **Update all relevant files.** Finish the implementation and associated documentation, tests, and generated-source changes needed in each affected project. Preserve existing completed work and unrelated local changes. Use each project's architecture, calendar data, holidays, branding, URLs, and release workflow.
4. **Keep languages separate.** Weeknr.date uses Dutch only, NumeroSemanas uses Spanish only, and Viikkonro uses Finnish only. Use the target language for task definitions and website text, metadata, structured data, generated documents, and AI-facing content. Localize equivalent features rather than copying another site's language or country-specific data.
5. **Record every task in both files.** Append matching task records to `README.md` and `config.env` in every changed project. Include task ID, date, target project, language, scope, status, validation, and outcome. Update the records as work progresses and preserve previous history. Keep this rule synchronized across all three projects.
6. **Report all three websites.** For each site, report its language, starting status, final status, checked/changed file paths, validation results, and remaining work or blockers. Starting statuses are `pending`, `completed`, `not_applicable`, `blocked`, or `not_checked`. Explain inapplicable or inaccessible projects; never claim unchecked or unfinished work is complete. Validate each changed project with appropriate checks and finish accessible work when another project is blocked.

Read [`AGENTS.md`](AGENTS.md) for the synchronized shared instructions, [`README.md`](README.md) and [`config.env`](config.env) for website URLs and task records. The cross-project report is `/home/link2dawood/projects/Viikkonro/docs/CROSS_PROJECT_TASK_REPORT.md`.

This file gives Claude Code the repository-specific rules needed to change
Viikkonro safely. Keep it aligned with the code whenever commands, deployment,
or major architecture change.

## Required reading

Before changing routing, page content, metadata, structured data,
`prerender.js`, `vercel.json`, or anything under `/data/`, `/pdf/`, `/og/`,
`/discover/`, or the AI-facing files in `public/`, read
[`docs/SEO_CONSTITUTION.md`](docs/SEO_CONSTITUTION.md).

The constitution is the source of truth for URL stability, schema coverage,
internal linking, sitemap output, PDF and image discoverability, hreflang, and
AI-facing resources. If a request requires weakening an invariant, explain the
specific tradeoff and obtain an explicit user decision before implementing it.

## Universal rule: never remove a noindex

This rule covers every page, route family, generated document, and response
header on the whole site. It overrides refactor convenience, audit
suggestions, growth plans, and CTR work.

- Do not remove, weaken, or bypass a `noindex` on any page. This includes the
  `<meta name="robots">` output, `meta.robots` values and `robotsFor()` in
  `src/data/seo.js`, per-page robots in `prerender.js`, and every
  `X-Robots-Tag` entry in `vercel.json` or an API response.
- As of the 2026-11-23 removal, the only robots directives left are on
  `/tiimin-lomat/suunnittelu` (the auth-gated private app, the one mandatory
  exception) and the JSON API and billing responses, all listed in
  `docs/noindex.md`. Every public page, prerendered document, and downloadable
  asset family is `index, follow`, including PDFs, ICS feeds and both widget
  documents. Re-adding a `noindex` anywhere else is also a registry decision:
  record it in `docs/noindex.md` first.
- Do not do it indirectly either: do not add a noindex page to
  `sitemapEntries()`, widen `INDEX_MIN_YEAR`, `INDEX_MAX_YEAR`, or the week
  window, drop a header rule instead of the tag, or relax a unit test or
  generated-artifact case so an indexable value passes.
- A noindex may be removed only when both conditions hold:
  1. the exact page or route family is listed in
     [`docs/noindex.md`](docs/noindex.md) as approved for removal, with the
     approval date and who approved it; and
  2. the removal is then applied to every page listed in that file, across the
     whole site, in one change. No partial pass, no single-page exception.
- `docs/noindex.md` is the only gate. No other document, audit, plan file, or
  earlier conversation authorizes a removal. If the page is not listed there,
  leave the noindex in place, finish the rest of the task, and say which page
  you left noindexed and why.
- Adding a noindex that the SEO constitution requires stays normal work. This
  rule governs removal only.

## Content rules

- Do not add the en dash character to page copy, titles, descriptions, FAQs,
  schema, AI-facing text, or comments. Use punctuation, Finnish conjunctions,
  or a plain hyphen where appropriate. Remove an existing en dash from any
  content line you edit.
- Compute dates, counts, ISO weeks, and examples from real data. Verify factual
  editorial claims against an official source and record the source and review
  date in the relevant data module.
- Keep visible FAQ text and `FAQPage` JSON-LD sourced from the same function.
- Give each indexable page a distinct intent, useful visible content, a
  self-canonical, appropriate schema, sitemap eligibility, and crawlable
  internal links.
- Do not add unsupported freshness claims. A build date is not an editorial
  review date.
- Every user-facing page is Finnish. The former `/en` page was removed and
  `/en` now redirects permanently to `/`, so the site publishes no hreflang
  alternates. Do not add an English page or English page copy without an
  explicit product decision.

## What this repository is

Viikko Nro (`viikkonro.fi`) is a Finnish ISO 8601 week-number, calendar, and
date-utility site built with React, React Router, and Vite. It is a hydrated SPA
whose indexable routes are prerendered to static HTML. Pages have no runtime
SSR server. The contact form posts from the browser to Web3Forms. The private
`api/newsletter.js` Vercel Function validates signup requests and Turnstile
tokens before requesting Brevo double opt-in. See `docs/email-signup.md`.

Vercel serves the static output and Cloudflare fronts the production domain.

## Commands

- `npm run dev`: start the Vite development server.
- `npm run build`: build the client and temporary SSR bundle, then run the full
  prerender and asset generation pipeline.
- `npm run build:spa`: build only the client bundle.
- `npm run preview`: serve `dist/` locally.
- `npm run lint`: run ESLint.
- `npm test`: run the complete Vitest unit and component suite.
- `npm run test:predeploy:artifacts`: test an existing production build in
  `dist/` with the generated-artifact cases.
- `npm run test:predeploy`: run the required release gate: lint, unit tests,
  production build, generated-artifact tests, SSR rebuild, and crawl checks.
- `npm run check:crawl`: crawl rendered internal links. It requires both
  `dist/` and `dist-server/`. The main build removes `dist-server/`, so use the
  predeployment command unless debugging the crawl directly.
- `npm run check`: verify Search Console access with the configured credentials.
- `npm run report:seo-growth`: create a read-only Search Console comparison
  report. It requires Search Console credentials and never submits a sitemap.

The generated-artifact cases are documented in
[`docs/predeployment-test-cases.md`](docs/predeployment-test-cases.md).

## Architecture

### Rendering

`src/main.jsx` mounts `AppRoutes` inside `BrowserRouter` for browser hydration.
`src/entry-server.jsx` mounts the same routes inside `StaticRouter` for the
build-time render used by `prerender.js`.

Production does not run an SSR server. `prerender.js` writes flat HTML files
such as `dist/ukk.html`. This matches `cleanUrls` and the no-trailing-slash
canonical convention. `vercel.json` intentionally has no SPA fallback for
unknown public routes, so an unsupported path returns the generated 404 page.

The dated resource horizon starts at `PRERENDER_MIN_YEAR` and ends at
`PRERENDER_MAX_YEAR` in `src/components/dateUtils.js`. Pages outside the
applicable indexable year window remain prerendered, directly accessible, and
served `index, follow`; they stay out of the sitemap and keep no page-level
schema. Since the 2026-11-23 no-noindex decision (see
[`docs/noindex.md`](docs/noindex.md)), `isIndexable()` governs sitemap
membership and schema only, never robots. Valid week pages are in the sitemap
across the full publishing horizon; other dated families retain their existing
windows.

### Routes

Static paths are declared in `src/AppRoutes.jsx`. Dated Finnish paths use
single-segment keyword slugs such as `/viikko-42-2026`,
`/kuukausi-10-2026`, `/vuosi-2026`, and `/kalenteri-2026`. The `/:slug`
catch-all validates and dispatches those shapes. Two-segment families such as
`/pyhat-2026/joulupaiva`, `/nimipaiva/aapeli`, and `/nimipaivat/01-02` have
their own routes.

Do not introduce an alternate slug for existing content. Preserve old paths
with permanent redirects in `vercel.json`.

### SEO and data

Shared metadata and URL policy live primarily in `src/data/seo.js`:
`routeMeta`, metadata builders, `canonicalFor()`, and `sitemapEntries()`.
Page-specific facts and sources belong in their data modules. ISO week and date
logic belongs in `src/components/dateUtils.js`; reuse it instead of
reimplementing week math.

`src/data/sitemapMetadata.js` controls sitemap `lastmod` values. Daily answers
use the render day, reviewed content uses a recorded review date, and unknown
dates are omitted. Never infer a modification date from the year in a URL.

Visible FAQs and schema must share the same data functions. `prerender.js`
assembles per-route JSON-LD and guarantees an indexable page has a WebPage or
more specific page node. New page families must be added to the relevant
route, metadata, schema, sitemap, internal-link, and AI-file generators listed
in the SEO constitution.

Dated event pages (adventti, itsenäisyyspäivä, joulu, uusi vuosi, loppiainen,
week 53) share one block and one review-date constant. Read
[`docs/event-page-template.md`](docs/event-page-template.md) before changing
`src/components/EventTemplate.jsx`, `src/data/eventTemplate.js`, or any of
those pages. Raise that page's `EVENT_REVIEWS` row when you refresh its copy;
never compute a review date from the build clock.

The planned 2027 keyword work lives in
[`docs/seo-2027-growth-plan.md`](docs/seo-2027-growth-plan.md): sixteen keyword
clusters, one target URL each, in three waves timed to the search peaks. It is
proposed, not implemented, and records which of its claims were verified
against the code. Read it before changing a 2027 page, `/koululomat-*`, or the
school-holiday confidence tiers, and resolve its open questions before using
its figures as a baseline.

### Generated output

The full build creates:

- prerendered HTML and `404.html`;
- `sitemap.xml` with indexable HTML and image entries;
- JSON data feeds and calendar subscriptions;
- OG and Discover images;
- calendar, week, and month PDFs;
- `llms-full.txt`, its companion files, `ai-manifest.txt`, and the knowledge
  graph.

Every generated PDF is submitted in `sitemap-pdfs.xml` and every free
template export in `sitemap-templates.xml` (user-approved 2026-11-23). A PDF
must remain visibly linked from its HTML page, represented in schema, and
exposed by a `rel="alternate"` link; a template export must stay a visible
anchor on `/kalenteripohjat/{slug}`. A paid template's files must never enter
`dist` or the sitemap. PDF responses carry no
`rel="canonical"` Link header and no robots directive: the canonical mappings
were removed in the 2026-10-22 amendment and the `noindex` on 2026-11-23, so
do not reintroduce either. `scripts/check-crawl.js` fails the build if a
generated PDF is missing from the sitemap or from its HTML page.

### Advertising

The Google AdSense loader and the `google-adsense-account` meta tag live once,
in `index.html`, and `prerender.js` copies that head into every public page.
Do not add ad code to `tiimin-lomat/suunnittelu.html`, the generated widget, or
any component. Ad units are account settings, not source. `prerender.js` strips
the loader from `404.html` and the `/liputuspaivat` redirect document through
`withoutAdsenseLoader()`, because AdSense allows ads only on pages with real
publisher content. `public/ads.txt` declares the single Google seller line and
must stay byte identical to what the live site serves. Read
[`docs/adsense-placement-plan.md`](docs/adsense-placement-plan.md) before
changing any of this, the slot placements, or the consent model.

### Planning platform

`src/platform/` is the shared foundation for the calendar and planning tools:
calendar configuration, events, the month model, branding, themes, layouts,
ICS/CSV/XLSX exports, the product catalogue and the planner registry. It sits on
`src/data/dayRules.js`, which defines which days count per mode. Read
[`docs/planning-platform.md`](docs/planning-platform.md) before adding a
planner, an export or a paid product. It adds no URLs; any new page still
follows the SEO constitution.

The authenticated Team Leave Planner is a separate Vite entry at
`tiimin-lomat/suunnittelu.html`, served as `/tiimin-lomat/suunnittelu`. It has
no public-site analytics, ads or WebMCP registration and is excluded from the
sitemap. Its public product guide `/tiimin-lomat` uses normal prerendering.
Supabase Auth/PostgreSQL provide private storage; no service-role key belongs
in the browser. Read [`docs/team-leave-planner.md`](docs/team-leave-planner.md)
before changing organization permissions, the private app or its migration.
Run `npm run test:team:database` with local PostgreSQL binaries to test real
RLS/RPC authorization in an isolated temporary cluster. CI runs this alongside
the standard release gate. No existing database is reset by the test.
The versioned Business Calendar API is a server-only Vercel function at
`api/v1/[resource].js`, reusing the shared engine. Read
[`docs/business-calendar-api.md`](docs/business-calendar-api.md) before changing
API authentication, usage limits or the third Supabase migration. No server
secret may enter a client bundle. Database tests include atomic API metering.
The private app also contains Phase 9 shift planning. Read
[`docs/shift-planner.md`](docs/shift-planner.md) before changing shift instants,
availability, exports or the additive second migration. Database tests apply
both migrations and verify shift permissions alongside leave isolation.

### Client bundles

`scripts/build-business-widget.mjs` emits a standalone iframe at
`/widget/calendar/v1` and its script after the main Vite build. No React,
Supabase, analytics, private feed URLs or API keys belong in that bundle.
See [`docs/business-calendar-widget.md`](docs/business-calendar-widget.md).

`vite.config.js` separates React, React Router, and other vendor modules into
stable client chunks. Public pages are dynamically imported through
`src/routing/clientPage.jsx`; `preloadRoute()` uses the same route matcher before
hydration. The build/test alias selects `serverPage.js`, which imports pages
eagerly so `renderToString` always produces full content. The client manifest
supplies per-route CSS and module preloads in `prerender.js`. Keep the base
stylesheet imported from the client entry, and verify both direct visits and
client navigation when changing this system.
The SSR build uses its own server bundle. Do not assume a
client-only build proves that prerendering, schema, sitemap, PDFs, or generated
AI files still work.

## Testing and pull requests

Run the narrowest useful tests while developing. Before requesting review for
changes that affect SEO, routing, build output, metadata, or deployment, run:

```sh
npm run test:predeploy
```

The `Predeployment tests` GitHub Actions workflow runs the same command on pull
requests to `main`. It has read-only repository permissions and does not deploy,
submit sitemaps, or request indexing.

The `main` branch requires changes through a pull request and requires review.
The repository does not allow merge commits, so use the permitted squash merge
flow after checks and review pass. Do not bypass the PR workflow for routine
changes.

This workspace is frequently opened from Windows through WSL. Git stores text
files with LF endings, while editor-wide CRLF conversion can make hundreds of
untouched files appear modified. Inspect diffs with line-ending noise in mind,
stage explicit intended paths, and never use `git add -A` in a noisy workspace.
Do not discard unrelated working-tree changes.

## Deployment

Commercial billing is a server-only foundation with disabled launches and no
configured payment provider. Read [docs/commercial-billing.md](docs/commercial-billing.md)
before modifying plans, entitlements, provider events or usage limits. Migration
005 does not activate prices or checkout. Keep card data outside the application.

The private multi-company workspace extends existing Supabase organizations.
Read [docs/multi-company-platform.md](docs/multi-company-platform.md) before
changing firm/client permissions, templates or export history. Migration 004
requires administrative deployment and staging authorization verification;
browser publishable credentials cannot migrate the database.

Vercel's GitHub integration builds and deploys each accepted push to `main`
using the command and output directory in `vercel.json`. Vite embeds `VITE_*`
variables at build time. `SITE_ORIGIN` and `VITE_WEB3FORMS_ACCESS_KEY` belong in
the Vercel project environment, not in source control.

Cloudflare must use Full (strict) TLS. It must not keep HTML or `sitemap.xml`
stale across the daily rebuild. Fingerprinted `/assets/*` files may be cached
aggressively, but Cloudflare must not cache 404 responses under `/assets/`.
After a JavaScript-changing deployment, verify the production site in a real
browser and confirm that a made-up asset URL does not become a Cloudflare cache
hit.

`.github/workflows/vercel-rebuild.yml` triggers the daily rebuild that refreshes
current-week metadata. `.github/workflows/week-check.yml` checks the live week
and freshness independently. `.github/workflows/sitemap-on-deploy.yml` waits for
the matching production deployment before checking and submitting the sitemap.
Search Console jobs use `GCP_SA_KEY`; the service account needs access to the
`sc-domain:viikkonro.fi` property.

## Contact form

`src/pages/ContactUs.jsx` submits directly to Web3Forms. It includes a honeypot,
a minimum-fill-time check, and local-storage rate limiting. The Web3Forms access
key is designed for client use and can deliver only to the preverified address.
