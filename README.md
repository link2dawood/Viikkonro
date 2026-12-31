<p align="center">
  <a href="https://viikkonro.fi">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="public/logo-horizontal-dark.svg">
      <img src="public/logo-horizontal.svg" alt="Viikkonro" width="360">
    </picture>
  </a>
</p>

<p align="center">
  <strong>A lightweight Finnish calendar and ISO 8601 week number utility.</strong><br>
  Built for developers and everyday users. Open source, open data, easy to contribute to.
</p>

<p align="center">
  <a href="https://github.com/link2dawood/Viikkonro/actions/workflows/ci.yml"><img src="https://github.com/link2dawood/Viikkonro/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green.svg" alt="MIT License"></a>
  <a href="https://github.com/link2dawood/Viikkonro/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22"><img src="https://img.shields.io/github/issues/link2dawood/Viikkonro/good%20first%20issue" alt="Good first issues"></a>
</p>

<p align="center">
  <a href="https://viikkonro.fi"><strong>viikkonro.fi</strong></a> ·
  <a href="https://play.google.com/store/apps/details?id=fi.viikkonro.app">Android app</a> ·
  <a href="https://chromewebstore.google.com/detail/viikko-nro-%E2%80%93-viikkonumero/cljdpfclijdndkcphkgagcoodpdafajg">Chrome extension</a> ·
  <a href="https://viikkonro.fi/avoin-data">Open data</a>
</p>

---

**What week is it?** In Finland that is an everyday question, and [viikkonro.fi](https://viikkonro.fi) answers it: the current week number, the week of any date, and the calendars, holidays and working days that matter in practice.

## Related websites and task rules

These projects share the week-number, calendar, and date-tool niche. Before defining or carrying out a task, identify the target project and use its language. Similar features must still use each site's own calendar data, holidays, branding, and URLs.

| Project | Website | WSL project path | Required website language |
| --- | --- | --- | --- |
| Weeknr.date | [weeknr.date](https://weeknr.date) | `/home/link2dawood/projects/weeknr-date` | Dutch only (`nl`) |
| NumeroSemanas | [numerosemanas.es](https://numerosemanas.es) | `/home/link2dawood/projects/numero-semanas` | Spanish only (`es`) |
| Viikkonro / Viikko Nro | [viikkonro.fi](https://viikkonro.fi) | `/home/link2dawood/projects/Viikkonro` | Finnish only (`fi`) |

Windows paths for the same projects:

```text
Weeknr.date:   \\wsl.localhost\Ubuntu-24.04\home\link2dawood\projects\weeknr-date
NumeroSemanas: \\wsl.localhost\Ubuntu-24.04\home\link2dawood\projects\numero-semanas
Viikkonro:     \\wsl.localhost\Ubuntu-24.04\home\link2dawood\projects\Viikkonro
```

The matching machine-readable project registry and task record are in [`config.env`](config.env). This is a non-secret reference file for contributors and agents; Vite does not load it automatically. Runtime environment values still belong in `.env.local` or the deployment environment.

For every task:

1. Read this section and `config.env`, identify the target project and required language explicitly in the task definition, and follow that repository's instructions. Weeknr.date tasks use Dutch, NumeroSemanas tasks use Spanish, and Viikkonro tasks use Finnish. Never confuse these projects or their languages.
2. Record the task ID, date, target project, language, scope, and status in both this README's task log and `config.env`. Keep the two records synchronized as work progresses, and record validation and outcome before marking the task complete. Append a new task entry rather than overwriting task history.
3. Use only the target language for website content, including visible text, metadata, structured data, generated documents, and AI-facing content. Localize shared features instead of copying another site's language or country-specific data.
4. Inspect equivalent work and relevant files in all three sites for every task. Complete it in every applicable project where it is pending; if all three are pending, complete all three. This is the standing authorization unless the user explicitly narrows the task scope. Follow `AGENTS.md` and report each site separately.
5. Keep project paths, URLs, language rules, and task records consistent in both files whenever they change.

### Task log

| Task ID | Date | Target project | Website language | Scope | Status | Validation / outcome |
| --- | --- | --- | --- | --- | --- | --- |
| PROJECT_REGISTRY_20261224 | 2026-12-24 | Viikkonro | Finnish (`fi`) | Document all three related websites, WSL/Windows paths, language rules, and ongoing task-recording requirements in README.md and config.env. | Complete | All three project directories verified; website identities checked against their READMEs; language mapping confirmed by the user; registry consistency and diff whitespace checked. |

## Why this matters

Finland runs on week numbers. Schools, workplaces, shift rotas and public services schedule by them: "vko 38", "viikolla 40". Getting them right is harder than it looks.

Finnish week numbers follow **ISO 8601**: weeks start on Monday, and week 1 is the week containing the year's first Thursday. So:

- **Some years have 53 weeks**, not 52. 2020, 2026 and 2032 all do.
- **The last days of December can be week 1** of the next year. December 29, 2025 is in week 1 of 2026.
- **The first days of January can be week 53** of the previous year. January 1, 2021 is in week 53 of 2020.

Many calendar apps and quick scripts get these edges wrong, typically by assuming the week year equals the calendar year. This project gets them right, tests them, and makes the correct answer available to users and developers.

## Who it's for

- **Everyday users** who need to know which dates "week 38" covers, or when the next public holiday falls
- **Planners, teachers and shift schedulers** working with Finnish week numbers, working days and school holidays
- **Developers** who need reliable Finnish calendar data: use the [JSON feeds](https://viikkonro.fi/avoin-data) directly, or read [`dateUtils.js`](src/components/dateUtils.js) for a tested ISO week implementation

## Screenshots

| Home page | Week page |
| --- | --- |
| ![Home page showing the current week number](docs/screenshots/home-desktop.png) | ![Week 38 of 2026 with dates, quick facts and daily sun times](docs/screenshots/week-page.png) |

| Year overview | Mobile |
| --- | --- |
| ![All 53 weeks of 2026](docs/screenshots/year-calendar.png) | ![Home page at phone width](docs/screenshots/home-mobile.png) |

## Features

**Week numbers**
- The current ISO week, with its Monday to Sunday date range and how much of the year has passed
- Date to week and week to date lookups
- A page for every week (`/viikko-38-2026`), month (`/kuukausi-9-2026`), quarter (`/q3-2026`) and year (`/vuosi-2026`) from 2020 onward

**Calendars and days**
- Yearly calendars, including half year views, plus printable versions and PDF downloads
- Finnish public holidays, flag days and school holidays per year, each holiday with its own page
- Working days per year and per month, and a working days calculator
- Days between dates, weekday of a date, and more under [/laskurit](https://viikkonro.fi/laskurit)
- Name days, shown where licensed data is available

**Open data**
- Static JSON feeds under [`/data/`](https://viikkonro.fi/avoin-data) for weeks, months, quarters, years, holidays, flag days and working days, with no key and no rate limit
- An interactive [API playground](https://viikkonro.fi/api-playground)
- Machine readable summaries for AI systems: `llms.txt`, `llms-full.txt`, `ai-manifest.txt` and a knowledge graph

**Search and discoverability**
- Per page titles, descriptions, canonical URLs and schema.org JSON-LD
- A generated sitemap with image and PDF entries, plus Open Graph and Discover images for every major page

## Tech stack

- [React 19](https://react.dev) with [React Router 7](https://reactrouter.com)
- [Vite](https://vite.dev) for the client and SSR builds
- [Vitest](https://vitest.dev) for tests and [ESLint](https://eslint.org) for linting
- [`@vercel/og`](https://vercel.com/docs/og-image-generation) for images and [PDFKit](https://pdfkit.org) for PDFs, both at build time
- Hosted on [Vercel](https://vercel.com) behind [Cloudflare](https://www.cloudflare.com)

There is no backend. The contact form posts directly to [Web3Forms](https://web3forms.com) from the browser.

## Running locally

Requires **Node.js 22 or newer**. If you use [nvm](https://github.com/nvm-sh/nvm), `nvm use` picks the right version from `.nvmrc`.

```bash
git clone https://github.com/link2dawood/Viikkonro.git
cd Viikkonro
nvm use        # optional
npm ci
npm run dev
```

Then open the URL Vite prints, usually http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm test` | Run the Vitest suite once |
| `npm run lint` | Run ESLint over the whole repo |
| `npm run build:spa` | Client build only. Fast, but skips prerendering |
| `npm run build` | Full production build: client build, SSR build, then `prerender.js` |
| `npm run preview` | Serve the built `dist/` folder locally |

`npm run build` is the build Vercel runs. It prerenders about 1,700 routes and generates thousands of images and PDFs, so it takes a few minutes. Use it whenever you change routing, page content, metadata or any generated assets.

### Environment variables

None are needed for local development or for the build. Two are optional:

| Variable | Used for |
| --- | --- |
| `VITE_WEB3FORMS_ACCESS_KEY` | Delivering the contact form. Without it, the form renders but does not send. |
| `SITE_ORIGIN` | The absolute origin used in canonical URLs and the sitemap. Defaults to `https://viikkonro.fi`. |

Put local values in `.env.local`, which is gitignored.

## Architecture

The site is a React single page app that is also **fully prerendered at build time**. There is no server at runtime.

```
npm run build
  │
  ├─ 1. vite build                     client bundle → dist/
  ├─ 2. vite build --ssr               entry-server.jsx → dist-server/ (temporary)
  └─ 3. node prerender.js
         ├─ renders every route in sitemapEntries() → dist/<route>.html
         ├─ injects per page <title>, meta, canonical and JSON-LD
         ├─ writes sitemap.xml, the llms-*.txt files and ai-manifest.txt
         ├─ writes the /data/ JSON feeds
         ├─ generates Open Graph and Discover images, and calendar PDFs
         └─ deletes dist-server/
```

A few things are useful to know before changing code:

- **Two entry points, one route tree.** `src/main.jsx` hydrates `AppRoutes` in the browser, and `src/entry-server.jsx` renders the same `AppRoutes` at build time.
- **Routes are single segment Finnish slugs** such as `/viikko-38-2026`. React Router cannot match two parameters inside one segment, so a `/:slug` catch all in `src/AppRoutes.jsx` dispatches the right page.
- **Metadata has one home.** Titles, descriptions, breadcrumbs, canonical URLs and the sitemap list all come from `src/data/seo.js`.
- **Week math has one home.** All ISO week logic lives in `src/components/dateUtils.js`. Import from it rather than reimplementing it.
- **Prerendered output is flat.** Pages are written as `dist/ukk.html`, not `dist/ukk/index.html`, which avoids redirect loops with the no trailing slash convention.
- **Only a rolling window is indexable.** Pages from the current year minus 2 to plus 4 are in the sitemap. Older and later years are still prerendered but marked `noindex`.

### Project layout

```
src/
  AppRoutes.jsx        route table and slug dispatcher
  pages/               one component per route
  components/          shared UI, plus dateUtils.js (ISO week math)
  data/                content and metadata modules, with their *.test.js files
prerender.js           the build time renderer and generator
public/                static files copied as is (robots.txt, llms.txt, .well-known/)
scripts/               maintenance scripts, not part of the bundle
docs/                  design specs and the SEO constitution
.github/workflows/     CI, the nightly rebuild and live site monitors
```

For the full picture, read [`CLAUDE.md`](CLAUDE.md) (architecture notes) and [`docs/SEO_CONSTITUTION.md`](docs/SEO_CONSTITUTION.md) (the rules any change must keep).

### Deployment

Vercel builds and deploys every push to `main`. A scheduled workflow triggers a rebuild every night so the current week shown on the home page never goes stale, and a separate workflow checks the live site.

## Contributing

Contributions of every size are welcome, from fixing a typo in the Finnish copy to adding a new calculator. **New here?** Start with an issue labelled [good first issue](https://github.com/link2dawood/Viikkonro/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).

The short version:

1. Fork the repo and create a branch from `main`
2. Make your change, then run `npm run lint` and `npm test`
3. If you touched routes, content or metadata, also run `npm run build`
4. Open a pull request and fill in the template

This site has strict rules for anything that affects search visibility, such as URLs, metadata and structured data. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, especially if your change touches SEO-sensitive content.

- [Contributing guide](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md)

## Roadmap

**Shipped**
- Week, month, quarter and year pages from 2020 onward
- Holidays, flag days, school holidays and working days
- Open JSON data feeds and the API playground
- English landing page at [/en](https://viikkonro.fi/en)
- Android app and Chrome extension

**Planned** (each has a design spec in [`docs/`](docs/))
- Embeddable widgets for other sites ([spec](docs/embeddable-widgets.md))
- A glossary of calendar and week terms ([spec](docs/glossary-system.md))
- Educational articles on how Finnish calendar conventions work ([spec](docs/educational-articles.md))
- A research center collecting sourced calendar facts ([spec](docs/research-center.md))
- Extending the prerendered range toward 2100 ([spec](docs/expansion-plan-2100.md))

**Waiting on others**
- Full name day coverage, which depends on a data licence (see below)

Have an idea? [Open a feature request](https://github.com/link2dawood/Viikkonro/issues/new?template=feature_request.md).

## License

The source code is released under the [MIT License](LICENSE).

The MIT License covers the code in this repository. It does not cover:

- **Name day data.** Finnish name day lists are compiled by the University of Helsinki Almanac Office (Yliopiston almanakkatoimisto), which holds a statutory exclusive right over them. Licensed name day data is used where available.
- **Fonts** in `public/fonts/`: Inter, IBM Plex Mono and Bricolage Grotesque are each distributed under the [SIL Open Font License 1.1](https://openfontlicense.org).
- **The Viikko Nro name and logo.** You are welcome to fork the code, but please give your fork its own name and branding.

Calendar facts themselves (week numbers, dates of public holidays) are not copyrightable, and the JSON feeds at `/data/` are free to use. Attribution to Viikko Nro is appreciated.

## Shared pending-work workflow

The project-wide instructions are in [`AGENTS.md`](AGENTS.md). For every task, inspect the equivalent work in **all three websites** and their relevant files. Record evidence of whether each is pending, completed, not applicable, blocked, or not checked. Complete the work in every applicable project where it is pending; if all three are pending, complete it in all three. This is the standing authorization unless the user explicitly limits a task's scope.

Use Weeknr.date's Dutch, NumeroSemanas' Spanish, and Viikkonro's Finnish. Update each affected project's relevant files and validate its implementation. Append matching task records to that project's README and `config.env`. Every final report must state each site's starting/final status, files checked or changed, validation results, and remaining work or blockers. See [`AGENTS.md`](AGENTS.md) for the full rule and the report template.

### Shared workflow task log

| Task ID | Date | Target project | Website language | Scope | Status | Validation / outcome |
| --- | --- | --- | --- | --- | --- | --- |
| CROSS_PROJECT_PENDING_20261224 | 2026-12-24 | Viikkonro | fi | Define and synchronize the pending-work check, completion rule, and per-project reporting across all three websites. | Complete | Policy copies, instruction links, language mapping, matching task records, and diff whitespace checked in all three projects; documentation-only changes. |
| CLAUDE_RULE_20261224 | 2026-12-24 | Viikkonro | fi | Put the full mandatory cross-project pending-work rule, language mapping, paths, and reporting requirements at the top of CLAUDE.md in all three projects. | Complete | Identical full rule verified at CLAUDE.md line 3 in all three projects; language mapping, task-record consistency, config syntax, and diff whitespace checks passed. |
| WEEK_HOLIDAY_LINKS_20261224 | 2026-12-24 | Viikkonro | fi | Viikkosivujen juhlapäivät linkitetään omille sivuilleen, lisätään viikon juhlapäivälista ja poistetaan ajatusviivat (PR 130). | complete | Merged as PR 130. Release gate and CI passed (1472 tests, 53 artifact checks); live pages checked in a browser. Rolling-window noindex commits were left out. |
| LOW_CTR_TITLES_20261224 | 2026-12-24 | Viikkonro | fi | Uudet otsikot ja kuvaukset sivuille viikkojen määrä vuodessa, työpäivät ja laskiainen (PR 138). | complete | Merged as PR 138. Release gate and CI passed; titles confirmed on the live site. Compare in Search Console from about 2027-01-21. |
| MOON_PAGES_10Y_20261226 | 2026-12-26 | Viikkonro | fi | Kuun vaiheiden sivut kaikille seuraaville vuosille sivukarttaan, lisää sisältöä, sisäisiä linkkejä ja schema-merkinnät, ei noindex-merkintää sisältösivuilla. | complete | Merged as PR 139 on 2026-12-26. Release gate and CI passed (1476 tests, 53 artifact checks). Live /kuun-vaiheet-2027 carries FAQ, breadcrumb and moon list schema; /kuun-vaiheet-2035 loads. 2036 appears with the first 2027 build. |
| WEEK_OBSERVANCE_LINKS_20261226 | 2026-12-26 | Viikkonro | fi | Merkkipäivät viikkosivujen listalle. | not_applicable | Not changed: this follow-up addressed a Weeknr.date review note only. |
| NEW_YEAR_HORIZON_20261224 | 2026-12-24 | Viikkonro | fi | Vuodenvaihteen testit ja julkaisuvuosien raja 1.1.2027 alkaen (PR 135). | complete | PR 135 merged 2026-12-24 (test files only). On 2026-12-26 the full release gate passed on main (PRs 139 and 140 included) with the clock at 2027-01-01: 1476 tests, 53 artifact checks, crawl OK, no timeouts. The home page shows week 53 and /kuun-vaiheet-2036 is built and in the sitemap. Unit tests also pass at 2027-01-04. |
| LOPPIAINEN_2027_20261224 | 2026-12-24 | Viikkonro | fi | Loppiainen 2027: uusi otsikko, kuuden päivän vapaa ja korjatut päivämäärät (PR 136). | complete | PR 136 merged 2026-12-24; npm run test:predeploy passed. Indexing requests for /pyhat-2027/loppiainen and /loppiainen-2027 are left to the owner. |
| FLAG_DAYS_20261224 | 2026-12-24 | Viikkonro | fi | Liputuspäiväsivut: liputusajat, päivien tausta ja seuraava liputuspäivä (PR 137). | complete | PR 137 merged 2026-12-24. Facts sourced from the University of Helsinki Almanac Office. |
| GSC_REVIEW_20261226 | 2026-12-26 | Viikkonro | fi | Search Console -tarkistus ja vuodenvaihteen tehtävät. | complete | Reviewed 26 November to 24 December against the previous 28 days: clicks 4504 to 2723, largely seasonal; sitemap 2589 URLs, 0 errors. Position slips: vuosilomalaskuri 7.3 to 13.3, kalenteri-2027 5.9 to 7.7, elakkeen-maksupaivat-2027 6.8 to 8.9. Follow-up: LEAVE_LINKS_20261226. Open: layout shift (CLS 0.21). |
| LEAVE_LINKS_20261226 | 2026-12-26 | Viikkonro | fi | Sisäiset linkit vuosilomalaskuriin kalenteri-, vuosi-, työpäivä- ja kesäviikkosivuilta (PR 140). | complete | Merged as PR 140 on 2026-12-26. Release gate and CI passed (1476 tests, 53 artifact checks). Links confirmed on the live 2027 calendar, year, June working-day and week 27 pages; week 40 has none, as intended. |
| MOON_ACCURACY_20261226 | 2026-12-26 | Viikkonro | fi | Kuun vaiheiden laskennan tarkkuus. | not_applicable | No change needed: src/data/moonPhases.js already uses the quarter terms, planetary terms and Delta T, and is tested against NASA times. |
| BREADCRUMB_SCHEMA_20261226 | 2026-12-26 | Viikkonro | fi | Murupolkujen schema-merkinnät päivätyillä sivuilla. | not_applicable | No change needed: live week, month, holiday, working-day and calendar pages for 2027 carry BreadcrumbList with Finnish labels. |
| FONTS_SITEMAP_20261226 | 2026-12-26 | Viikkonro | fi | Fontit omassa repossa ja sivukartta ilman uudelleenohjattuja osoitteita. | not_applicable | No change needed: fonts are already self-hosted in public/fonts, and none of the 2594 live sitemap URLs matches an exact redirect in vercel.json. |
| YEAR_PAGES_2035_20261226 | 2026-12-26 | Viikkonro | fi | Juhlapäivät, kalenterit ja muut vuosisivut sivukartassa vuoteen 2035. | complete | Starting status pending. The pages through 2035 already existed, but the sitemap stopped at 2030. Event, calendar, quarter, month and working-day pages are now listed through 2035. School holidays, Kela and pension payment dates keep the shorter window because they need official dates. Release gate passed (1476 tests, 53 artifact checks, crawl OK). |
| LAYOUT_SHIFT_20261226 | 2026-12-26 | Viikkonro | fi | Sivujen asettelun siirtymät (CLS) latauksen aikana. | complete | Starting status pending (real-user mobile CLS 0.21). Causes: web fonts swapping after first paint, triggered again by a second download of the already inlined stylesheet; ad slots without reserved space; a late countdown line. All fixed. On a throttled phone profile with ads blocked, seven page types went from 0.13 to 0.57 down to 0.00 to 0.01. Release gate passed. Shifts from Google Auto ads are an AdSense account setting and remain. |
| AD_HEIGHT_PHONE_20261227 | 2026-12-27 | Viikkonro | fi | Puhelimen mainospaikoille varataan 390 pikseliä. | complete | Starting status pending. Phone ad slots reserve 390 px instead of 280 px, and up to 430 px on wider phones, because the tallest units measured as high as the screen is wide. Release gate passed. Ads that Google Auto ads inserts are not covered: they still move the first screen of the home page and /kalenteri-2027. |
| HOLIDAY_KEYWORDS_20261228 | 2026-12-28 | Viikkonro | fi | Avainsanat loppiainen 2027, pääsiäinen 2027, helatorstai 2027 ja juhannus 2027: sisältö, otsikot, sisäiset linkit ja schema. | complete | Starting status pending: thin pages, juhannus split over three URLs, and home page links for loppiainen pointing at the page Google does not rank. One target URL per query under /pyhat-{year}/, with leave tables, Easter week, coming years, countdown, more FAQs, entity schema and links between the holidays. /loppiainen-{year} and /juhannuspaiva now target their own queries. Facts from the University of Helsinki Almanac Office. Release gate passed (1482 unit tests, artifact checks, crawl OK). |
| VAPPU_KEYWORD_20261228 | 2026-12-28 | Viikkonro | fi | Avainsana vappu 2027: vapaapäivävastaus, lomapäivätaulukko, sisäiset linkit ja schema. | complete | Starting status pending: position 9.9, and the page did not say whether vappu is a day off when it falls on a Saturday. Added the day-off answers for vappu and vappuaatto, leave tables by weekday including the helatorstai week, background from the University of Helsinki Almanac Office, more FAQs, entity schema, links between the holidays and a new title. Release gate passed. |
| MOTHERS_DAY_KEYWORD_20261228 | 2026-12-28 | Viikkonro | fi | Avainsana äitienpäivä 2027: liputusajat, helatorstain viikko, sisäiset linkit ja schema. | complete | Starting status pending: the page already had a countdown, traditions, FAQs and coming years, but no flag times, entity schema or links with helatorstai and vappu. All added; in 2027 helatorstai is in the same week. Facts from the University of Helsinki Almanac Office. Release gate passed. |
| FATHERS_DAY_KEYWORD_20261229 | 2026-12-29 | Viikkonro | fi | Avainsana isänpäivä 2027: liputusajat ja auringonlasku, adventin etäisyys, sisäiset linkit ja schema. | complete | Starting status pending: the page already had a countdown, traditions, FAQs and coming years, but no flag times, entity schema or links with pyhäinpäivä and adventti. All added, with the Helsinki sunset computed for each year. Facts from the University of Helsinki Almanac Office. Release gate passed. |
| SEARCH_FOR_AGENTS_20261231 | 2026-12-31 | Viikkonro | fi | Search for Agents: sivuston hakupääte tekoälyagenteille osoitteessa /.well-known/search?q={query}. | complete | Created api/.well-known/search.js (Vercel function), added agent:endpoint meta tags to index.html, updated vercel.json headers, added endpoint to ai.txt, .well-known/ai.txt, llms.txt and prerender.js. Lint passed. Other two projects (Weeknr.date, NumeroSemanas) not accessible: WSL distribution Ubuntu-24.04 not found. |
| MARKDOWN_FOR_AGENTS_20261231 | 2026-12-31 | Viikkonro | fi | Markdown for Agents: Accept: text/markdown -neuvottelu palauttaa sivun markdown-muodossa. | complete | Created middleware.js (Vercel Edge Middleware) with HTML-to-markdown conversion, YAML frontmatter, JSON-LD extraction, Vary: Accept and Content-Type headers. Added middleware.test.js (12 tests passed) and docs/markdown-for-agents.md. Lint and tests passed. Other two projects not accessible: WSL paths not found. |
