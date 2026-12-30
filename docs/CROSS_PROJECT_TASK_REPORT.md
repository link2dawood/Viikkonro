# Cross-project task report

Task: `CROSS_PROJECT_PENDING_20261224`
Date: 2026-12-24
Scope: Define and synchronize the pending-work check, completion rule, and per-project reporting across all three websites.

The new standing rule requires checking actual relevant files in every project for each task, completing every applicable pending equivalent, and reporting each project's status. An explicit task-specific scope limit takes precedence. The language mapping remains Dutch, Spanish, and Finnish respectively.

| Project | Website language | Starting status | Final status | Files checked / changed | Validation | Remaining work / blocker |
| --- | --- | --- | --- | --- | --- | --- |
| Weeknr.date | Dutch (`nl`) | pending: shared rule absent | completed | AGENTS.md (new), CLAUDE.md, README.md, config.env (new) | Policy/registry/task-record consistency and diff whitespace passed | None |
| NumeroSemanas | Spanish (`es`) | pending: shared rule absent | completed | AGENTS.md (new), CLAUDE.md, README.md, config.env (new) | Policy/registry/task-record consistency and diff whitespace passed | None |
| Viikkonro | Finnish (`fi`) | pending: shared rule absent | completed | AGENTS.md (new), CLAUDE.md, README.md, config.env, docs/CROSS_PROJECT_TASK_REPORT.md (new) | Policy/registry/task-record consistency and diff whitespace passed | None |

Policy source: `AGENTS.md` in each repository. Detailed task records: each repository's `README.md` and `config.env`. Existing task history and unrelated instructions were preserved.

Validation: all three AGENTS.md copies match exactly; CLAUDE.md and README.md link to them; config.env keys are unique and parseable; project paths exist; website URLs and language mappings match the READMEs; the task records match in README.md and config.env. Documentation-only changes did not require application builds or runtime tests.

## CLAUDE_RULE_20261224: make the full rule prominent in CLAUDE.md

Date: 2026-12-24

| Project | Language | Starting status | Final status | Files checked / changed | Validation | Remaining work / blocker |
| --- | --- | --- | --- | --- | --- | --- |
| Weeknr.date | Dutch (`nl`) | pending: brief footer only | completed | CLAUDE.md, README.md, config.env; AGENTS.md checked | Full rule verified at line 3; matching records, config syntax, and whitespace checks passed | None |
| NumeroSemanas | Spanish (`es`) | pending: brief footer only | completed | CLAUDE.md, README.md, config.env; AGENTS.md checked | Full rule verified at line 3; matching records, config syntax, and whitespace checks passed | None |
| Viikkonro | Finnish (`fi`) | pending: brief footer only | completed | CLAUDE.md, README.md, config.env, docs/CROSS_PROJECT_TASK_REPORT.md; AGENTS.md checked | Full rule verified at line 3; matching records, config syntax, and whitespace checks passed | None |

## 2026-12-24: week-page holiday links and low-CTR titles

| Site | Language | Task | Status | Validation / outcome |
| --- | --- | --- | --- | --- |
| Weeknr.date | nl | WEEK_HOLIDAY_LINKS_20261224 | complete | Starting status pending. Implemented in worktree /home/link2dawood/projects/weeknr-date-weeklinks (src/pages/WeekDays.jsx), based on origin/main; npm run test:predeploy passed (1115 tests, 9 skipped, 39 artifact checks, crawl OK). Committed and pushed 2026-12-25 as PR https://github.com/link2dawood/weeknr-date/pull/12; CI passed; merged 2026-12-25, deployed to production and confirmed on the live week-52 page. Open review note: standalone observances are not in the week list. |
| Weeknr.date | nl | LOW_CTR_TITLES_20261224 | blocked | Not checked for low CTR: the Search Console plan covers only viikkonro.fi and no property swap is available before 2026-12-28. The pages exist; titles were not changed without performance data. |
| NumeroSemanas | es | WEEK_HOLIDAY_LINKS_20261224 | not_applicable | There are no per-holiday pages (src/app/festivos/[slug] serves only years and communities), and week pages already link to the yearly holiday page. Dash removal does not apply: no such rule in this repository. No code changed. |
| NumeroSemanas | es | LOW_CTR_TITLES_20261224 | blocked | Not checked for low CTR: the Search Console plan covers only viikkonro.fi and no property swap is available before 2026-12-28. The weeks-in-year and working-days pages exist; there is no Carnaval page; titles were not changed without performance data. |
| Viikkonro | fi | WEEK_HOLIDAY_LINKS_20261224 | complete | Merged as PR 130. Release gate and CI passed (1472 tests, 53 artifact checks); live pages checked in a browser. Rolling-window noindex commits were left out. |
| Viikkonro | fi | LOW_CTR_TITLES_20261224 | complete | Merged as PR 138. Release gate and CI passed; titles confirmed on the live site. Compare in Search Console from about 2027-01-21. |

## 2026-12-26: moon phase pages and week observance links

| Site | Language | Task | Status | Validation / outcome |
| --- | --- | --- | --- | --- |
| Weeknr.date | nl | MOON_PAGES_10Y_20261226 | pending | Pages /maanfasen-2020 to 2035 are live and all in the sitemap; only the new year-specific content and month-page links are absent. Only the 404 and private responses carry noindex. No code changed yet. |
| Weeknr.date | nl | WEEK_OBSERVANCE_LINKS_20261226 | pending | Open as https://github.com/link2dawood/weeknr-date/pull/13; npm run test:predeploy passed (1118 tests, 9 skipped, 39 artifact checks). Not merged or deployed. |
| NumeroSemanas | es | MOON_PAGES_10Y_20261226 | pending | Only /fases-lunares-2027 exists. Historical week, holiday, weeks and calendar pages carry a deliberate noindex; removal awaits confirmation. No code changed yet. |
| NumeroSemanas | es | WEEK_OBSERVANCE_LINKS_20261226 | not_applicable | There are no per-observance pages. No code changed. |
| Viikkonro | fi | MOON_PAGES_10Y_20261226 | pending | Open as https://github.com/link2dawood/Viikkonro/pull/139; release gate and CI passed (1476 tests, 53 artifact checks). Not merged or deployed. 2036 appears with the first 2027 build. |
| Viikkonro | fi | WEEK_OBSERVANCE_LINKS_20261226 | not_applicable | Not changed: this follow-up addressed a Weeknr.date review note only. |

## 2026-12-26: status update

Replaces the earlier status of the same tasks above. It also corrects WEEK_HOLIDAY_LINKS_20261224 for NumeroSemanas and adds tasks that had no record.

| Site | Language | Task | Status | Validation / outcome |
| --- | --- | --- | --- | --- |
| Weeknr.date | nl | MOON_PAGES_10Y_20261226 | complete | Starting status pending. Merged as PR 14 on 2026-12-26. Release gate and CI passed (1120 tests, 9 skipped, 39 artifact checks). The moon schema had never been emitted because the build matched the Finnish path; fixed in the same PR. Live 2026, 2027 and 2035 pages checked. The visible breadcrumb was corrected in PR 16 (see BREADCRUMB_SCHEMA_20261226). |
| Weeknr.date | nl | WEEK_OBSERVANCE_LINKS_20261226 | complete | Merged as PR 13 on 2026-12-26. Release gate and CI passed (1118 tests, 9 skipped, 39 artifact checks). Live /week-6-2027 links to Valentijnsdag and /week-24-2027 to Vaderdag. |
| Weeknr.date | nl | NEW_YEAR_HORIZON_20261224 | complete | Starting status pending. With the clock at 2027-01-01 one test failed, because src/pages/Paydays.test.jsx hardcoded 2036 as outside the publishing range. Fixed in PR 19, merged on 2026-12-26 (test file only). With the fix the full release gate passes at 2027-01-01 (1132 tests, 9 skipped, 41 artifact checks, crawl OK) and the unit tests pass at 2027-01-04. |
| Weeknr.date | nl | LOPPIAINEN_2027_20261224 | not_applicable | Driekoningen is not a Dutch public holiday and has no page (/driekoningen-2027 returns 404). |
| Weeknr.date | nl | FLAG_DAYS_20261224 | not_checked | /vlagdagen-{year} pages exist; not compared with the Finnish additions. |
| Weeknr.date | nl | GSC_REVIEW_20261226 | blocked | The Search Console plan covers only viikkonro.fi until a property swap is available on 2026-12-28. |
| Weeknr.date | nl | LEAVE_LINKS_20261226 | complete | Starting status pending. Merged as PR 17 on 2026-12-26. Live /kalender-2027, /jaar-2027, /week-27-2027, /week-35-2027 and /werkdagen-juni-2027 link to the calculator; /week-40-2027 does not, as intended. |
| Weeknr.date | nl | MOON_ACCURACY_20261226 | not_applicable | No change needed: src/data/moonPhases.js uses the same full calculation as Viikkonro, including Delta T. |
| Weeknr.date | nl | BREADCRUMB_SCHEMA_20261226 | complete | Starting status pending. Merged as PR 15 (Dutch homepage name in the schema) and PR 16 (schema on about 1,700 more pages, visible moon breadcrumb corrected) on 2026-12-26. Dutch breadcrumb schema confirmed live on 17 page types. |
| Weeknr.date | nl | FONTS_SITEMAP_20261226 | not_applicable | No change needed: fonts are already self-hosted in public/fonts, and none of the 1827 live sitemap URLs matches an exact redirect in vercel.json. |
| NumeroSemanas | es | MOON_PAGES_10Y_20261226 | complete | Starting status pending. Pages for 2027 to 2036 merged as PR 1 on 2026-12-26 and live in the sitemap. Wrong quarter moon times were corrected in PR 2 (see MOON_ACCURACY_20261226). Owner decision: the noindex on old-year pages stays. |
| NumeroSemanas | es | WEEK_HOLIDAY_LINKS_20261224 | complete | Corrected 2026-12-26: the earlier not_applicable status was wrong, because per-holiday pages exist for 2025 to 2028. Merged as PR 3 on 2026-12-26: week pages link each national holiday to its page, and pages for Sunday holidays name the substitute Monday. 136 tests and CI passed; live weeks 1, 12 and 33 of 2027 and week 45 of 2026 checked. |
| NumeroSemanas | es | NEW_YEAR_HORIZON_20261224 | complete | Starting status pending. Passed on 2026-12-26 with the clock at 2027-01-01 and 2027-01-04: 136 tests and the production build, home page on week 53 and then week 1, 2029 pages load, 529 sitemap URLs checked with no noindex. Two redirecting sitemap URLs were found (see FONTS_SITEMAP_20261226). |
| NumeroSemanas | es | LOPPIAINEN_2027_20261224 | not_checked | /festivos/2027/reyes exists; its title and content were not reviewed. The Search Console plan covers only viikkonro.fi until a property swap is available on 2026-12-28. |
| NumeroSemanas | es | FLAG_DAYS_20261224 | not_applicable | No flag-day page in the live sitemap. |
| NumeroSemanas | es | GSC_REVIEW_20261226 | blocked | The Search Console plan covers only viikkonro.fi until a property swap is available on 2026-12-28. |
| NumeroSemanas | es | LEAVE_LINKS_20261226 | complete | Starting status pending. Merged as PR 3 on 2026-12-26. Links go to /planificador-vacaciones, because /calculadora-vacaciones is a text page without a calculator. Live /calendario/2027 and weeks 30 and 33 of 2027 link to it; week 40 does not, as intended. |
| NumeroSemanas | es | MOON_ACCURACY_20261226 | complete | Starting status pending. Merged as PR 2 on 2026-12-26. Quarter moons used the new-moon terms and were up to about 5.5 hours off: 34 of 247 quarter dates in 2027 to 2036 and 3 in 2026 were wrong. 133 tests and CI passed; tests compare 12 phases with NASA. All 494 live times for 2027 to 2036 match the corrected calculation. |
| NumeroSemanas | es | BREADCRUMB_SCHEMA_20261226 | not_applicable | No change needed: live week, calendar, year, holiday and moon pages for 2027 carry BreadcrumbList. |
| NumeroSemanas | es | FONTS_SITEMAP_20261226 | complete | Starting status pending. Merged as PR 5 on 2026-12-26: the fonts moved into src/app/fonts, because downloading them made CI builds fail at random; /festivos-2026 and /festivos-2027 left the sitemap; eight internal links now go straight to /festivos/{year}. 139 tests, build and CI passed; fonts and page heights match the live site. |
| Viikkonro | fi | MOON_PAGES_10Y_20261226 | complete | Merged as PR 139 on 2026-12-26. Release gate and CI passed (1476 tests, 53 artifact checks). Live /kuun-vaiheet-2027 carries FAQ, breadcrumb and moon list schema; /kuun-vaiheet-2035 loads. 2036 appears with the first 2027 build. |
| Viikkonro | fi | NEW_YEAR_HORIZON_20261224 | complete | PR 135 merged 2026-12-24 (test files only). On 2026-12-26 the full release gate passed on main (PRs 139 and 140 included) with the clock at 2027-01-01: 1476 tests, 53 artifact checks, crawl OK, no timeouts. The home page shows week 53 and /kuun-vaiheet-2036 is built and in the sitemap. Unit tests also pass at 2027-01-04. |
| Viikkonro | fi | LOPPIAINEN_2027_20261224 | complete | PR 136 merged 2026-12-24; npm run test:predeploy passed. Indexing requests for /pyhat-2027/loppiainen and /loppiainen-2027 are left to the owner. |
| Viikkonro | fi | FLAG_DAYS_20261224 | complete | PR 137 merged 2026-12-24. Facts sourced from the University of Helsinki Almanac Office. |
| Viikkonro | fi | GSC_REVIEW_20261226 | complete | Reviewed 26 November to 24 December against the previous 28 days: clicks 4504 to 2723, largely seasonal; sitemap 2589 URLs, 0 errors. Position slips: vuosilomalaskuri 7.3 to 13.3, kalenteri-2027 5.9 to 7.7, elakkeen-maksupaivat-2027 6.8 to 8.9. Follow-up: LEAVE_LINKS_20261226. Open: layout shift (CLS 0.21). |
| Viikkonro | fi | LEAVE_LINKS_20261226 | complete | Merged as PR 140 on 2026-12-26. Release gate and CI passed (1476 tests, 53 artifact checks). Links confirmed on the live 2027 calendar, year, June working-day and week 27 pages; week 40 has none, as intended. |
| Viikkonro | fi | MOON_ACCURACY_20261226 | not_applicable | No change needed: src/data/moonPhases.js already uses the quarter terms, planetary terms and Delta T, and is tested against NASA times. |
| Viikkonro | fi | BREADCRUMB_SCHEMA_20261226 | not_applicable | No change needed: live week, month, holiday, working-day and calendar pages for 2027 carry BreadcrumbList with Finnish labels. |
| Viikkonro | fi | FONTS_SITEMAP_20261226 | not_applicable | No change needed: fonts are already self-hosted in public/fonts, and none of the 2594 live sitemap URLs matches an exact redirect in vercel.json. |

## 2026-12-26: yearly pages through 2035

Statuses below apply once the pull request of each project is merged.

| Site | Language | Task | Status | Validation / outcome |
| --- | --- | --- | --- | --- |
| Weeknr.date | nl | YEAR_PAGES_2035_20261226 | complete | Starting status: event, holiday, week, calendar and moon pages were already complete through 2035; school holidays were pending. Rijksoverheid has published school holidays up to 2029-2030, so /schoolvakanties-2028 to 2030 and /kerstvakantie-2028 and 2029 were added. The stored 2027-2028 spring dates for Zuid and summer dates for all regions were wrong and are corrected; they were not visible on the live pages checked. Later school years, pension and benefit dates wait for official publication. Release gate passed. |
| NumeroSemanas | es | YEAR_PAGES_2035_20261226 | complete | Starting status pending. National holiday, week, week-list and calendar pages now run to 2035, and bridge days, clock changes and working days have one page per year from 2027 to 2035. The sitemap goes from 473 to 953 URLs. Years the BOE has not published are marked as calculated. Regional calendars stop at 2028, because each community sets its days every year. Mondays that are a holiday only in some communities no longer reduce national working days. Tests and the build passed. Merged as PR 6 on 2026-12-26 and live with 953 sitemap URLs. A follow-up pull request corrects week pages, the calendar count and two planners, which still counted those Mondays. |
| Viikkonro | fi | YEAR_PAGES_2035_20261226 | complete | Starting status pending. The pages through 2035 already existed, but the sitemap stopped at 2030. Event, calendar, quarter, month and working-day pages are now listed through 2035. School holidays, Kela and pension payment dates keep the shorter window because they need official dates. Release gate passed (1476 tests, 53 artifact checks, crawl OK). |

## 2026-12-26: layout shift

The Viikkonro status applies once its pull request is merged.

| Site | Language | Task | Status | Validation / outcome |
| --- | --- | --- | --- | --- |
| Weeknr.date | nl | LAYOUT_SHIFT_20261226 | complete | Starting status pending. Fixed on 2026-12-27: the inlined stylesheet is no longer downloaded a second time, which re-applied the web fonts after the first paint; the fallback for Inter was 31 percent too large and now matches. On a throttled phone profile with ads blocked, seven page types are at 0.04 or lower; six of them measured 0.09 to 0.27 live before, on phone. Release gate passed. |
| NumeroSemanas | es | LAYOUT_SHIFT_20261226 | pending | Not changed, because the owner asked for viikkonro.fi only. Eight throttled checks were 0.04 or lower except /calendario/2027 on desktop at 0.14; one phone check of the home page failed to load. |
| Viikkonro | fi | LAYOUT_SHIFT_20261226 | complete | Starting status pending (real-user mobile CLS 0.21). Causes: web fonts swapping after first paint, triggered again by a second download of the already inlined stylesheet; ad slots without reserved space; a late countdown line. All fixed. On a throttled phone profile with ads blocked, seven page types went from 0.13 to 0.57 down to 0.00 to 0.01. Release gate passed. Shifts from Google Auto ads are an AdSense account setting and remain. |

## 2026-12-27: reserved ad height on phones

The Viikkonro status applies once its pull request is merged.

| Site | Language | Task | Status | Validation / outcome |
| --- | --- | --- | --- | --- |
| Weeknr.date | nl | AD_HEIGHT_PHONE_20261227 | not_applicable | No change needed: AdSlot renders nothing in production, so there is no slot to reserve. |
| NumeroSemanas | es | AD_HEIGHT_PHONE_20261227 | not_checked | Not checked: the reserved ad slots were changed for viikkonro.fi only, as the owner asked. |
| Viikkonro | fi | AD_HEIGHT_PHONE_20261227 | complete | Starting status pending. Phone ad slots reserve 390 px instead of 280 px, and up to 430 px on wider phones, because the tallest units measured as high as the screen is wide. Release gate passed. Ads that Google Auto ads inserts are not covered: they still move the first screen of the home page and /kalenteri-2027. |

## 2026-12-28: holiday keywords for 2027

Task HOLIDAY_KEYWORDS_20261228. The owner named four Finnish keywords, so the
task is limited to Viikkonro. The other two sites were checked, not changed.

| Site | Language | Starting status | Final status | Files checked or changed | Validation / remaining work |
| --- | --- | --- | --- | --- | --- |
| Weeknr.date | nl | not_applicable | not_applicable | Checked live: `/feestdagen-2027` and the sitemap's holiday URLs. No files changed. | The keywords are Finnish. Similar content work on the Dutch holiday pages would be a separate task. |
| NumeroSemanas | es | not_applicable | not_applicable | Checked live: `/festivos/2027/reyes`, `/festivos/2027/viernes-santo`. No files changed. | The keywords are Finnish. Similar content work on the Spanish holiday pages would be a separate task. |
| Viikkonro | fi | pending | complete | `src/data/holidayPages.js`, `src/data/upcomingEvents.js`, `src/data/seasonalPages.js`, `src/data/seo.js`, `src/data/eventTemplate.js`, `src/data/pageJsonLd.js`, `prerender.js`, `src/pages/NamedHoliday.jsx`, `src/pages/EpiphanyHoliday.jsx`, `src/components/HolidayKeywordSections.jsx`, their tests, `docs/event-page-template.md`, `README.md`, `config.env` | One target URL per query, more content, entity schema and internal links. Release gate passed (1482 unit tests, 53 artifact checks, crawl OK). |

## 2026-12-28: vappu 2027

Task VAPPU_KEYWORD_20261228. A Finnish keyword, so the task is limited to Viikkonro.

| Site | Language | Starting status | Final status | Files checked or changed | Validation / remaining work |
| --- | --- | --- | --- | --- | --- |
| Weeknr.date | nl | not_applicable | not_applicable | Sitemap checked, no files changed. | Vappu is a Finnish holiday; 1 May is not a public holiday in the Netherlands. |
| NumeroSemanas | es | not_applicable | not_applicable | No files changed. | Vappu is a Finnish holiday. The Spanish 1 May page would be a separate task. |
| Viikkonro | fi | pending | complete | `src/data/holidayPages.js`, `src/data/upcomingEvents.js`, `src/components/HolidayKeywordSections.jsx`, `src/pages/NamedHoliday.jsx`, their tests, `README.md`, `config.env` | Starting status pending: position 9.9, and the page did not say whether vappu is a day off when it falls on a Saturday. Added the day-off answers for vappu and vappuaatto, leave tables by weekday including the helatorstai week, background from the University of Helsinki Almanac Office, more FAQs, entity schema, links between the holidays and a new title. Release gate passed. |

## 2026-12-28: äitienpäivä 2027

Task MOTHERS_DAY_KEYWORD_20261228. A Finnish keyword, so the task is limited to Viikkonro.

| Site | Language | Starting status | Final status | Files checked or changed | Validation / remaining work |
| --- | --- | --- | --- | --- | --- |
| Weeknr.date | nl | not_applicable | not_applicable | Checked: `src/data/observanceDays.js` and the live `/moederdag-2027`. No change. | The keyword is Finnish. The Dutch page exists with date, week, coming years and FAQs. |
| NumeroSemanas | es | not_applicable | not_applicable | Checked: `src/` and `scripts/` on `main`. No change. | The keyword is Finnish. The site has no Día de la Madre page; Spain keeps the day on another date, so a page would be a separate task. |
| Viikkonro | fi | pending | complete | `src/data/observanceDays.js`, `src/pages/ObservanceDay.jsx`, `src/data/holidayPages.js`, `src/data/eventTemplate.js`, `src/data/pageJsonLd.js`, `prerender.js`, their tests, `README.md`, `config.env` | Starting status pending: the page already had a countdown, traditions, FAQs and coming years, but no flag times, entity schema or links with helatorstai and vappu. All added; in 2027 helatorstai is in the same week. Facts from the University of Helsinki Almanac Office. Release gate passed. |

## 2026-12-29: isänpäivä 2027

Task FATHERS_DAY_KEYWORD_20261229. A Finnish keyword, so the task is limited to Viikkonro.

| Site | Language | Starting status | Final status | Files checked or changed | Validation / remaining work |
| --- | --- | --- | --- | --- | --- |
| Weeknr.date | nl | not_applicable | not_applicable | Checked: `src/data/observanceDays.js` and the live `/vaderdag-2027`. No change. | The keyword is Finnish. The Dutch page exists. |
| NumeroSemanas | es | not_applicable | not_applicable | Checked: `src/` and `scripts/` on `main`. No change. | The keyword is Finnish. The site has no Día del Padre page; Spain keeps the day on 19 March, so a page would be a separate task. |
| Viikkonro | fi | pending | complete | `src/data/observanceDays.js`, `src/data/holidayPages.js`, `src/data/eventTemplate.js`, their tests, `README.md`, `config.env` | Starting status pending: the page already had a countdown, traditions, FAQs and coming years, but no flag times, entity schema or links with pyhäinpäivä and adventti. All added, with the Helsinki sunset computed for each year. Facts from the University of Helsinki Almanac Office. Release gate passed. |
