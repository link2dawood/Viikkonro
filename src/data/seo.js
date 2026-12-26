// Per-route SEO metadata — the single source of truth used by prerender.js to
// give each static page its own <title>, <meta description>, Open Graph tags
// and a SELF-referencing canonical URL. Without this, every prerendered page
// would share the homepage's title + canonical, which tells search engines the
// subpages are duplicates of the homepage and suppresses their indexing.

// SITE_ORIGIN is injected two ways so this file works whether it's loaded
// through Vite (client/SSR bundles, via the `define` in vite.config.js) or
// directly by plain Node (prerender.js, which imports this file without any
// Vite transform and so only ever sees real process.env).
export const SITE_URL = process.env.SITE_ORIGIN || "https://viikkonro.fi";

export const DEFAULT_ROBOTS =
  "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

// Dates set by a yearly official decision rather than by a calendar rule.
export const OFFICIAL_DATE_FAMILY = /^\/(?:kelan-maksupaivat|elakkeen-maksupaivat|joululoma|koululomat)-/;

export function isIndexable(p, currentYear = new Date().getFullYear()) {
  const week = p.match(/^\/viikko-\d+-(\d{4})$/);
  if (week) {
    const year = Number(week[1]);
    return year >= PRERENDER_MIN_YEAR && year <= PRERENDER_MAX_YEAR;
  }
  // Named-holiday pages are the deliberately expanded content cluster: all
  // 15 holidays across the complete 2020..current+9 publishing horizon are
  // indexable and included in the sitemap.
  if (/^\/pyhat-\d{4}\/[a-z0-9-]+$/.test(p)) return true;
  // Moon pages are computed astronomy, distinct every year: the whole forward
  // publishing horizon is listed (owner request 2026-12-26).
  const moon = p.match(/^\/kuun-vaiheet-(\d{4})$/);
  if (moon) {
    const year = Number(moon[1]);
    return year >= currentYear - 1 && year <= PRERENDER_MAX_YEAR;
  }
  if (/^\/widget\b/.test(p) || p === "/404") return false;
  const m = p.match(/-(\d{4})(?:-(?:alkuvuosi|loppuvuosi))?$/);
  if (!m) return true; // static pages have no year -> always indexable
  const y = Number(m[1]);
  // Narrowed from currentYear-2..currentYear+4 on 2026-11-21 (user-approved
  // thin-URL pruning), then the forward half restored on 2026-11-30 after the
  // 28-day Search Console export was read. The archive years behaved exactly as
  // the pruning assumed and stay out: 2024-and-earlier dated pages averaged
  // position 14.9 with 26 clicks across 5,006 impressions, half of them on zero
  // clicks. The future years did not: 2029-2030 averaged position 9.2 with 56
  // clicks across 8,871 impressions, including /tulosta-2030 (19 clicks),
  // /kalenteri-2029 (13) and /tulostettava-kalenteri-2030 (4.29% CTR, the
  // site's best-converting cluster). Pruning those cost real pages, so the
  // ceiling goes back to currentYear+4 while the floor stays at currentYear-1.
  // Weeks and named holidays keep their own full-horizon windows above.
  // Out-of-window years stay prerendered, live and crawlable with index,
  // follow; they are excluded from the sitemap, and the later ones are
  // reachable through LATER_YEARS_PATH below.
  const indexMinYear = currentYear - 1;
  // Since 2026-12-26 (owner request) the ceiling is the full publishing horizon:
  // events, holidays and calendars are computed and correct for every year.
  // Payment dates and school breaks follow yearly official decisions, so those
  // families keep currentYear+4.
  const indexMaxYear = OFFICIAL_DATE_FAMILY.test(p) ? currentYear + 4 : PRERENDER_MAX_YEAR;
  return y >= indexMinYear && y <= indexMaxYear;
}

// No page on the site is served noindex (user-approved 2026-11-23, see
// docs/noindex.md). An explicit metaRobots value still wins, so callers can
// set max-snippet style directives; isIndexable() now feeds sitemap
// membership and page-level schema only, not robots.
export function robotsFor(url, metaRobots) {
  if (metaRobots) return metaRobots;
  return DEFAULT_ROBOTS;
}

// Finnish date formatters live in one place (dateUtils.js). Imported with an
// explicit .js extension so plain-Node prerender.js can resolve it too (the
// ISO-week math below stays inline — untouched — per the no-touch rule).
import { TEMPLATE_PATH, TEMPLATES, templatePath, templateAssetPath, templateCatalogMeta } from "../platform/templates/catalog.js";
import {
  M_GENITIVE,
  M_INESSIVE,
  M_SLUG,
  daysInYear,
  fmtFullFi,
  fmtShortFi,
  isLeapYear,
  PRERENDER_MIN_YEAR,
  PRERENDER_MAX_YEAR,
  WD_ESSIVE,
  dateFromDayKey,
  fmtDayRangeFi,
  helsinkiDayKey,
} from "../components/dateUtils.js";
import { CALCULATOR_PATH, OFFSETS, offsetMeta, offsetPath } from "./dateCalculator.js";
import { moonMeta, moonPath } from "./moonPhases.js";
import { SUN_CITIES, SUN_HUB_PATH, sunCityMeta, sunCityPath, sunHubMeta } from "./sunCities.js";
import {
  HOLIDAY_DEFINITIONS,
  holidayPageFor,
  holidayPageMeta,
} from "./holidayPages.js";
import { holidaysInYear } from "./holidays.js";
import { flagDaysInYear, flagDaysMeta } from "./flagDayPages.js";
import {
  CALENDAR_META,
  nameDayDateKeys,
  nameDayNames,
} from "./nameDays.js";
import {
  nameDayDateMeta,
  nameDayDatePage,
  nameDayNameMeta,
  nameDayNamePage,
  todayNameDayMeta,
  todayNameDayPage,
} from "./nameDayPages.js";
import {
  CONFIDENCE,
  pageConfidenceTier,
  schoolHolidayMeta,
  schoolHolidayPage,
  schoolHolidayPeriodsInWeek,
  schoolHolidayYears,
} from "./schoolHolidayPages.js";
import {
  currentMonthMeta,
  currentYearMeta,
  weekdayMeta,
} from "./currentDateContent.js";
import { DATASET_PAGES, datasetPageMeta } from "./datasetPages.js";
import { paydayMeta } from "./paydayPages.js";
import { kelaPaymentMeta, pensionPaymentMeta } from "./benefitPaymentPages.js";
import {
  OBSERVANCES,
  OBSERVANCE_SLUG_RE,
  observanceMeta,
  observancePage,
  observancePath,
} from "./observanceDays.js";
import { dstMeta } from "./dstPages.js";
import {
  itsenaisyyspaivaMeta,
  christmasMeta,
  christmasBreakMeta,
  newYearMeta,
  epiphanyMeta,
} from "./seasonalPages.js";
import { COUNTDOWNS, countdownMeta } from "./countdownPages.js";
import { CALENDAR_SUBSCRIPTION_PATH, calendarSubscriptionMeta } from "./icsFeeds.js";
import { WIDGET_EMBED_PAGE_PATH, widgetEmbedMeta } from "./weekWidget.js";
import { COMPANY_ICS_PATH, companyIcsMeta } from "./companyIcs.js";
import { COMPANY_CALENDAR_PATH, companyCalendarMeta } from "./companyCalendar.js";
import { CONSTRUCTION_PATH, constructionMeta } from "./constructionCalendar.js";
import { HR_PATH, hrMeta } from "./hrCalendar.js";
import { TEAM_PATH, teamMeta } from "./teamLeave.js";
import { PARITY_PATH, parityMeta } from "./weekParity.js";
import { YEAR_INDEX_PATH, yearIndexMeta } from "./yearIndexPages.js";
import { weeksInYearMeta } from "./weeksInYearContent.js";
import { weeksInMonthMeta } from "./weeksInMonthContent.js";
import { fiftyThreeWeeksMeta } from "./fiftyThreeWeeksContent.js";
import { daysInYearMeta } from "./daysInYearContent.js";
import {
  workdaysInYearMeta,
  workdaysInMonthMeta,
  workhoursInYearMeta,
  workhoursInMonthMeta,
} from "./laborHoursContent.js";
import {
  weekdaysInMonthMeta,
  vacationWeeksMeta,
  schoolWeeksMeta,
} from "./vacationSchoolContent.js";
import {
  weeksInQuarterMeta,
  weeksRemainingMeta,
  weekendsInYearMeta,
} from "./businessProgressContent.js";
import {
  hundredDaysWeeksMeta,
  hoursInYearMeta,
} from "./unitMathContent.js";

// Fixed date the FAQ/explainer/calculator page COPY (not just computed data)
// was last substantively edited. Bump both by hand when that prose actually
// changes — kept fixed rather than build-time "today" so the visible
// "Päivitetty" line on each page and its dateModified in structured data
// always agree, and so a date claiming freshness doesn't roll every day just
// because the site auto-rebuilds while the words on the page haven't changed.
export const CONTENT_UPDATED = "2026-11-11";
export const CONTENT_UPDATED_FI = fmtFullFi(new Date(2026, 10, 11));

// The /data/* JSON feeds' schemaVersion field and the real schema.org
// Dataset.version property (see prerender.js's datasetSchema()) — bumped only
// on a breaking payload-shape change (a field renamed or removed; adding a
// field is not breaking). Lives here, not in prerender.js, so openDataContent.js
// (client bundle) and prerender.js (plain Node) both read the one real value
// instead of each hand-maintaining their own copy of "1.0".
export const FEED_SCHEMA_VERSION = "1.0";

// Mirrors src/components/dateUtils.jsx's isoWeek/weeksInIsoYear exactly.
// Duplicated (not imported) because prerender.js runs this file as plain
// Node ESM, which can't load a .jsx module.
function isoWeek(d) {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = (t.getDay() + 6) % 7;
  t.setDate(t.getDate() - day + 3);
  const firstThu = t.valueOf();
  t.setMonth(0, 1);
  if (t.getDay() !== 4) {
    t.setMonth(0, 1 + ((4 - t.getDay() + 7) % 7));
  }
  return 1 + Math.round((firstThu - t.valueOf()) / 604800000);
}
function weeksInIsoYear(y) {
  return isoWeek(new Date(y, 11, 28));
}
function isoYear(date) {
  const t = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (t.getDay() + 6) % 7;
  t.setDate(t.getDate() - day + 3);
  return t.getFullYear();
}
export function mondayOf(week, year) {
  const jan4 = new Date(year, 0, 4);
  const j = (jan4.getDay() + 6) % 7;
  const firstMon = new Date(year, 0, 4 - j);
  const m = new Date(firstMon);
  m.setDate(firstMon.getDate() + (week - 1) * 7);
  return m;
}
function formatShort(d) {
  return `${d.getDate()}.${d.getMonth() + 1}.`;
}
const M_FULL = [
  "Tammikuu",
  "Helmikuu",
  "Maaliskuu",
  "Huhtikuu",
  "Toukokuu",
  "Kesäkuu",
  "Heinäkuu",
  "Elokuu",
  "Syyskuu",
  "Lokakuu",
  "Marraskuu",
  "Joulukuu",
];

const TITLE_MAX = 60;
const BRAND = " | Viikko Nro";

// The one extra reason to click, appended after the date range. A whitelist on
// purpose: a long official flag-day name ("Mikael Agricolan päivä / Suomen
// kielen päivä") can never reach a 60-character title, and days that belong to
// the same celebration collapse into the single word people actually search
// ("joulu", "pääsiäinen", "juhannus").
const TITLE_HOOKS = {
  Uudenvuodenpäivä: "uudenvuodenpäivä",
  Loppiainen: "loppiainen",
  Pitkäperjantai: "pääsiäinen",
  "1. pääsiäispäivä": "pääsiäinen",
  "2. pääsiäispäivä": "pääsiäinen",
  Vappu: "vappu",
  Äitienpäivä: "äitienpäivä",
  Helatorstai: "helatorstai",
  Helluntai: "helluntai",
  Juhannusaatto: "juhannus",
  Juhannuspäivä: "juhannus",
  Pyhäinpäivä: "pyhäinpäivä",
  Isänpäivä: "isänpäivä",
  Itsenäisyyspäivä: "itsenäisyyspäivä",
  Jouluaatto: "joulu",
  Joulupäivä: "joulu",
  Tapaninpäivä: "joulu",
};

// Holidays and flag days falling inside one ISO week, date-ordered. The same
// both-calendar-year logic as pageJsonLd.js's holidaysInWeekForPrerender() and
// flagDaysInWeekForPrerender(), reimplemented here rather than imported because
// pageJsonLd.js imports THIS module: the cycle would run that module's body
// before this one's consts exist.
function namedDaysInWeek(w, y) {
  const mo = mondayOf(w, y);
  const su = new Date(mo);
  su.setDate(mo.getDate() + 6);
  const years = [...new Set([mo.getFullYear(), su.getFullYear()])];
  return years
    .flatMap((year) => [...holidaysInYear(year), ...flagDaysInYear(year)])
    .filter((d) => d.date >= mo && d.date <= su)
    .sort((a, b) => a.date - b.date);
}

// Hook priority: a confirmed school-holiday week first (that is why these pages
// are searched), then at most two whitelisted holiday/flag-day words.
function weekTitleHooks(w, y, schoolPeriods) {
  if (schoolPeriods.length) return [`${schoolPeriods[0].type}viikko`];
  const names = namedDaysInWeek(w, y)
    .map((d) => TITLE_HOOKS[d.name])
    .filter(Boolean);
  return [...new Set(names)].slice(0, 2);
}

// "Viikko 46 2026 (9.-15.11.): päivät ja PDF | Viikko Nro" — the exact query
// phrase "viikko 46 2026" leads, with no "vuonna" breaking it up (the H1 in
// WeekDays.jsx keeps the natural Finnish wording). Candidates are tried richest
// first and the first one inside TITLE_MAX wins, so a long hook is dropped
// rather than overflowing the SERP line.
function weekTitle(w, y, mo, su, hooks) {
  const range =
    mo.getFullYear() === su.getFullYear()
      ? fmtDayRangeFi(mo, su)
      : `${fmtShortFi(mo)}-${fmtShortFi(su)}`;
  const base = `Viikko ${w} ${y} (${range})`;
  const candidates = [
    hooks.length ? `${base}: ${hooks.join(", ")}` : null,
    hooks.length > 1 ? `${base}: ${hooks[0]}` : null,
    // Every week page renders the seven dates and links its own week PDF.
    `${base}: päivät ja PDF`,
    base,
  ].filter(Boolean);
  return candidates.map((t) => t + BRAND).find((t) => t.length <= TITLE_MAX);
}

// Per-route <title>/<description> for the DYNAMIC pages. These are the single
// source of truth used by BOTH the page components (their <SEO> tag) and
// prerender.js (the static <head> it writes), so the crawlable HTML and the
// client-hydrated title never diverge. Each output is unique per route, which
// is what turns the ~200 week/month/year URLs from homepage-duplicates into
// real, individually indexable pages.
export function weekMeta(w, y) {
  const mo = mondayOf(w, y);
  const su = new Date(mo);
  su.setDate(mo.getDate() + 6);
  // Weeks that are a confirmed school-holiday week (e.g. syysloma on week 42)
  // say so in the snippet: these week pages are searched for exactly that
  // reason, and WeekDays.jsx shows the same confirmed periods visibly (both
  // read schoolHolidayPeriodsInWeek(), which returns CONFIRMED groups only).
  const schoolPeriods = schoolHolidayPeriodsInWeek(y, w);
  const schoolCities = schoolPeriods.flatMap((p) => p.cities);
  // Only claim "monessa kunnassa" when several confirmed cities share the
  // week; a single confirmed city (syysloma 2027: Helsinki) is named instead.
  const schoolWeekText = schoolPeriods.length
    ? `${schoolPeriods[0].type}viikko ${schoolCities.length > 1 ? "monessa kunnassa" : `(vahvistettu: ${schoolCities[0]})`}`
    : null;
  return {
    title: weekTitle(w, y, mo, su, weekTitleHooks(w, y, schoolPeriods)),
    // Short dates (fmtFullFi ran ~190 chars → truncated in SERPs). ~148 chars
    // keeps every keyword term within Google's snippet limit.
    description: schoolWeekText
      ? `Viikko ${w} vuonna ${y} (${fmtDayRangeFi(mo, su)}${su.getFullYear()}) on ${schoolWeekText}. Katso päivämäärät, juhlapäivät, työpäivät ja tulostettava kalenteri.`
      : `Viikko ${w} vuonna ${y} alkaa maanantaina ${formatShort(mo)} ja päättyy sunnuntaina ${formatShort(su)}${su.getFullYear()}. Katso päivämäärät, juhlapäivät, työpäivät sekä tulostettava kalenteri.`,
  };
}
export function monthMeta(m, y) {
  // Genitive + "viikot" + year, IN THAT ORDER ("Kesäkuun viikot 2026") —
  // matches how people actually search ("kesäkuun viikot",
  // "heinäkuun viikot 2026") as a literal contiguous phrase. Year-before-viikot
  // ("Kesäkuun 2026 viikot") looks similar but doesn't match either query, since
  // "2026" then breaks up the "kesäkuun viikot" substring. The old nominative
  // "Kesäkuu 2026 – ... kalenteri" title never contained the phrase at all.
  const genitiveCap = M_GENITIVE[m - 1].replace(/^./, (c) => c.toUpperCase());
  return {
    title: `${genitiveCap} viikot ${y}: viikkonumerot | Viikko Nro`,
    description: `${genitiveCap} ${y} viikkonumerot, päivämäärät, työpäivät ja arkipyhät. Lataa tulostettava kuukausikalenteri ISO 8601 -viikkonumeroilla PDF-muodossa.`,
  };
}

// ISO weeks touching a given calendar month, deduped by (isoYear, isoWeek)
// and bounds-checked against the prerendered horizon — the exact same
// dedup/bounds logic WeeksInEachMonth.jsx's getMonthWeeks() and prerender.js's
// weekCollectionNodes() already use to build this page's own week-card grid
// and CollectionPage ItemList. Reimplemented here (not imported from either)
// because one lives in a Vite-only JSX component and the other is private to
// prerender.js — but verified to produce identical output, so the FAQ answers
// built from it can never disagree with what the page actually shows.
function monthWeekList(year, month) {
  const mi = month - 1;
  const daysInMonth = new Date(year, mi + 1, 0).getDate();
  const seen = new Set();
  const weeks = [];
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, mi, day);
    const wy = isoYear(date);
    const w = isoWeek(date);
    const key = `${wy}-${w}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (wy < PRERENDER_MIN_YEAR || wy > PRERENDER_MAX_YEAR) continue;
    weeks.push({ week: w, year: wy });
  }
  return weeks;
}

// Working/weekend/holiday split for one calendar month (see workingDaySplit()
// below for the whole-year version workingDaysFaqs() uses) — shared by
// monthFaqs() and WeeksInEachMonth.jsx's visible quick-facts block, so both
// read from the same real computation instead of two hand-rolled counts.
export function monthStats(year, month) {
  const mi = month - 1;
  const daysInMonth = new Date(year, mi + 1, 0).getDate();
  const holidaysThisMonth = holidaysInYear(year).filter(
    (h) => h.date.getMonth() === mi,
  );
  const officialDateSet = new Set(
    holidaysThisMonth.filter((h) => h.official).map((h) => h.date.toDateString()),
  );

  let working = 0;
  let weekend = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, mi, day);
    const dow = date.getDay();
    if (dow === 0 || dow === 6) weekend += 1;
    else if (!officialDateSet.has(date.toDateString())) working += 1;
  }

  const weeks = monthWeekList(year, month);
  return {
    weeks,
    weekCount: weeks.length,
    working,
    weekend,
    holidays: holidaysThisMonth,
    firstDay: new Date(year, mi, 1),
    lastDay: new Date(year, mi, daysInMonth),
  };
}

// Shared by WeeksInEachMonth.jsx and prerender.js so the visible FAQ and its
// FAQPage JSON-LD always contain exactly the same questions and answers —
// same discipline as calendarFaqs()/workingDaysFaqs(). Deliberately asks
// month-scoped questions (week count, which week numbers, whole-month holiday
// summary) that no week page asks about a single week, so these never
// duplicate week-page FAQ content. Every subject is nominative ("Kesäkuu 2026
// sisältää...") to stay grammatically safe without needing inessive/illative
// month-name forms this codebase doesn't currently export.
export function monthFaqs(month, year) {
  const monthName = M_FULL[month - 1];
  const stats = monthStats(year, month);
  const weekListText = stats.weeks.map((w) => w.week).join(", ");
  const officialHolidays = stats.holidays.filter((h) => h.official);

  return [
    {
      q: `Kuinka monta viikkoa ${monthName} ${year} sisältää?`,
      a: `${monthName} ${year} sisältää ${stats.weekCount} viikkoa.`,
    },
    {
      q: `Mitkä viikkonumerot ${monthName} ${year} sisältää?`,
      a: `${monthName} ${year} sisältää viikot ${weekListText}.`,
    },
    {
      q: `Sisältääkö ${monthName} ${year} arkipyhiä?`,
      a:
        officialHolidays.length > 0
          ? `Kyllä. ${monthName} ${year} arkipyhät ovat: ${officialHolidays.map((h) => h.name).join(", ")}.`
          : `Ei. ${monthName} ${year} ei sisällä yhtään virallista arkipyhää.`,
    },
  ];
}

// Calendar-quarter months, 1-indexed — Q1 Jan-Mar, Q2 Apr-Jun, Q3 Jul-Sep,
// Q4 Oct-Dec. Fiscal (non-calendar-aligned) quarters aren't modeled — nothing
// in the codebase's holiday/working-day data is fiscal-year aware, and STEP
// constraints for this route family explicitly rule out accounting-specific
// calculations.
const QUARTER_MONTHS = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
  [10, 11, 12],
];

// Reuses monthStats() for each of the quarter's 3 months — no new day-by-day
// loop. A week that touches two months inside the same quarter (e.g. the
// week spanning Jan/Feb) would otherwise be counted twice, so weeks are
// de-duplicated by {year,week} while preserving chronological order (the 3
// months are already walked in date order, so a first-occurrence dedupe is
// enough — no re-sort needed).
export function quarterStats(year, quarter) {
  const months = QUARTER_MONTHS[quarter - 1];
  const monthStatsList = months.map((m) => monthStats(year, m));

  const seen = new Set();
  const weeks = [];
  let working = 0;
  let weekend = 0;
  let holidays = [];
  for (const ms of monthStatsList) {
    working += ms.working;
    weekend += ms.weekend;
    holidays = holidays.concat(ms.holidays);
    for (const w of ms.weeks) {
      const key = `${w.year}-${w.week}`;
      if (seen.has(key)) continue;
      seen.add(key);
      weeks.push(w);
    }
  }

  const firstDay = monthStatsList[0].firstDay;
  const lastDay = monthStatsList[monthStatsList.length - 1].lastDay;
  const totalDays = Math.round((lastDay - firstDay) / 86400000) + 1;

  return {
    quarter,
    year,
    months,
    weeks,
    weekCount: weeks.length,
    working,
    weekend,
    holidays,
    firstDay,
    lastDay,
    totalDays,
  };
}

export function quarterMeta(quarter, year) {
  const stats = quarterStats(year, quarter);
  const monthNames = stats.months.map((m) => M_FULL[m - 1]).join(", ");
  const firstWeek = stats.weeks[0].week;
  const lastWeek = stats.weeks[stats.weeks.length - 1].week;
  return {
    title: `Q${quarter} ${year}: viikot, työpäivät ja päivämäärät | Viikko Nro`,
    description: `Q${quarter} ${year} (${monthNames}) sisältää viikot ${firstWeek}–${lastWeek} ja ${stats.working} työpäivää. Katso tarkat päivämäärät ja juhlapyhät.`,
  };
}

// Shared by QuarterPage.jsx and prerender.js's FAQPage JSON-LD — same
// visible/schema-parity discipline as monthFaqs()/workingDaysFaqs(). Exactly
// 4 questions (the 3 the brief specifies plus a holiday question mirroring
// monthFaqs()'s), all computed from quarterStats() so nothing here can drift
// from the Quick Facts block or the month/week pages the quarter aggregates.
export function quarterFaqs(quarter, year) {
  const stats = quarterStats(year, quarter);
  const firstWeek = stats.weeks[0].week;
  const lastWeek = stats.weeks[stats.weeks.length - 1].week;
  const weekRangeText =
    firstWeek === lastWeek ? `viikon ${firstWeek}` : `viikot ${firstWeek}–${lastWeek}`;
  const monthGenitives = stats.months.map((m) => M_GENITIVE[m - 1]);
  const monthListText = `${monthGenitives[0]}, ${monthGenitives[1]} ja ${monthGenitives[2]}`;
  const officialHolidays = stats.holidays.filter((h) => h.official);

  return [
    {
      q: `Mitkä viikot kuuluvat Q${quarter} ${year}?`,
      a: `Q${quarter} ${year} sisältää ${weekRangeText}.`,
    },
    {
      q: `Kuinka monta työpäivää Q${quarter} ${year} sisältää?`,
      a: `Q${quarter} ${year} sisältää ${stats.working} työpäivää.`,
    },
    {
      q: `Mitkä kuukaudet kuuluvat Q${quarter} ${year}?`,
      a: `Q${quarter} ${year} sisältää ${monthListText}.`,
    },
    {
      q: `Onko Q${quarter} ${year} arkipyhiä?`,
      a:
        officialHolidays.length > 0
          ? `Kyllä. Q${quarter} ${year} arkipyhät ovat: ${officialHolidays.map((h) => h.name).join(", ")}.`
          : `Ei. Q${quarter} ${year} ei sisällä yhtään virallista arkipyhää.`,
    },
  ];
}

export function yearMeta(y) {
  const total = weeksInIsoYear(y);
  // Cluster 3 of the 2027 growth plan: this page owns "viikkokalenteri
  // <year>", so the title leads with it. calendarMeta() gives the token up at
  // the same time (it now leads with "Kalenteri <year>"), which is why the two
  // changes have to ship together. "viikot" and "viikkonumerot" stay in the
  // title for the shorter query forms. See docs/seo-2027-growth-plan.md.
  return {
    title: `Viikkokalenteri ${y}: vuoden ${y} viikot | Viikko Nro`,
    description: `Vuoden ${y} viikot ja viikkokalenteri: kaikki ${total} viikkoa päivämäärineen. Katso työpäiviä ja arkipyhiä tai lataa viikkokalenteri kätevästi PDF-muodossa.`,
  };
}

// Shared by YearCalendar.jsx and prerender.js — same discipline as
// calendarFaqs()/monthFaqs(). "Millä viikolla vuosi Y alkaa/päättyy" is only
// a genuinely informative (non-tautological) question if it means "which ISO
// week does 1 Jan / 31 Dec fall in" rather than "what is this year's own
// first/last week number" (always 1 and weeksInIsoYear(y) by definition, true
// of every year, not worth asking). The answer is honest either way: most
// years' 1 Jan/31 Dec sit inside that same year's own week range, but roughly
// 4 years out of 5 one end spills into the adjacent calendar year's ISO
// week — exactly the boundary behaviour src/pages/WhatWeek.jsx explains, now
// surfaced per-year with the real date this year actually has.
export function yearFaqs(year) {
  const total = weeksInIsoYear(year);
  const jan1 = new Date(year, 0, 1);
  const dec31 = new Date(year, 11, 31);
  const jan1Week = isoWeek(jan1);
  const jan1IsoYear = isoYear(jan1);
  const dec31Week = isoWeek(dec31);
  const dec31IsoYear = isoYear(dec31);
  const stats = yearStats(year);
  const mo1 = mondayOf(1, year);
  const moLast = mondayOf(total, year);
  const suLast = new Date(moLast);
  suLast.setDate(suLast.getDate() + 6);

  const startNote =
    jan1IsoYear !== year
      ? ` Päivä kuuluu vielä edellisen vuoden viimeiseen viikkoon, ei vuoden ${year} viikkoon 1.`
      : "";
  const endNote =
    dec31IsoYear !== year
      ? ` Päivä kuuluu jo seuraavan vuoden viikkoon 1.`
      : "";

  const faqs = [
    {
      q: `Kuinka monta viikkoa vuodessa ${year} on?`,
      a: `Vuonna ${year} on ${total} ISO-viikkoa. Viikko 1 alkaa maanantaina ${fmtShortFi(mo1)} ja vuoden viimeinen viikko ${total} päättyy sunnuntaina ${fmtShortFi(suLast)}.`,
    },
    {
      q: `Millä viikolla vuosi ${year} alkaa?`,
      a: `Tammikuun 1. päivä ${year} kuuluu vuoden ${jan1IsoYear} viikkoon ${jan1Week}.${startNote} Vuoden ${year} ensimmäinen ISO-viikko alkaa maanantaina ${fmtShortFi(mo1)}.`,
    },
    {
      q: `Millä viikolla vuosi ${year} päättyy?`,
      a: `Vuoden ${year} viimeinen päivä, 31. joulukuuta, kuuluu vuoden ${dec31IsoYear} viikkoon ${dec31Week}.${endNote}`,
    },
    {
      q: `Onko vuosi ${year} karkausvuosi?`,
      a: isLeapYear(year)
        ? `Kyllä. Vuosi ${year} on karkausvuosi, joten siinä on ${daysInYear(year)} päivää ja helmikuussa 29 päivää.`
        : `Ei. Vuosi ${year} ei ole karkausvuosi, joten siinä on ${daysInYear(year)} päivää ja helmikuussa 28 päivää.`,
    },
    {
      q: `Kuinka monta työpäivää vuonna ${year} on?`,
      a: `Vuonna ${year} on ${stats.working} työpäivää, kun työpäivällä tarkoitetaan maanantaista perjantaihin osuvaa päivää, josta on vähennetty arkipäiville osuvat viralliset pyhäpäivät. Työpaikkakohtaiset vapaat voivat muuttaa todellista työpäivien määrää.`,
    },
  ];

  if (jan1IsoYear !== year) {
    faqs.push({
      q: `Miksi 1. tammikuuta ${year} kuuluu vuoden ${jan1IsoYear} viikkoon?`,
      a: `ISO 8601 -standardin mukaan viikon vuosi määräytyy viikon torstain perusteella. Koska 1. tammikuuta ${year} on perjantai, se kuuluu vielä vuoden ${jan1IsoYear} viimeiseen ISO-viikkoon eli viikkoon ${jan1Week}.`,
    });
  }

  faqs.push({
    q: `Mistä voin ladata vuoden ${year} kalenterin?`,
    a: `Voit ladata vuoden ${year} tulostettavan PDF-kalenterin tältä sivulta. Kalenterin avulla voit tarkistaa päivämäärät, viikonpäivät ja viikkonumerot.`,
  });

  return faqs;
}

// Shared by YearCalendar.jsx's visible Quick Facts block — reuses
// workingDaySplit() (the same year-level working/weekend/holiday count
// workingDaysFaqs() already uses) plus the same Jan-1/Dec-31 ISO-week lookup
// as yearFaqs(), so the quick facts and the FAQ answers can never disagree.
export function yearStats(year) {
  const { working, weekend, holiday } = workingDaySplit(year);
  const officialHolidayCount = holidaysInYear(year).filter(
    (h) => h.official,
  ).length;
  const jan1 = new Date(year, 0, 1);
  const dec31 = new Date(year, 11, 31);
  return {
    weekCount: weeksInIsoYear(year),
    working,
    weekend,
    workdayHolidays: holiday,
    officialHolidayCount,
    firstWeek: isoWeek(jan1),
    firstWeekYear: isoYear(jan1),
    lastWeek: isoWeek(dec31),
    lastWeekYear: isoYear(dec31),
  };
}

export function printMeta(y) {
  const total = weeksInIsoYear(y);
  // The title names what PrintCalendar.jsx's own <h1> and FAQ call this page:
  // a viikkolista, weeks as rows. It previously led with "Tulostettava
  // viikkokalenteri", which contradicted that H1 and competed for
  // "viikkokalenteri <year>" -- the token yearMeta() is meant to own. The
  // sibling /tulostettava-kalenteri-{y} keeps "Tulostettava kalenteri" plus
  // its free-PDF hook, so the three print/calendar intents now lead with three
  // different nouns: viikkolista, kalenteri, viikkokalenteri.
  return {
    title: `Tulostettava viikkolista ${y}: ${total} viikkoa | Viikko Nro`,
    description: `Tulosta vuoden ${y} kaikki ${total} ISO-viikkoa riveittäin alkamis- ja päättymispäivineen. Tallenna viikkolista PDF-muodossa tai lataa Excel-yhteensopiva CSV.`,
  };
}
export function holidaysMeta(y) {
  return {
    title: `Suomen pyhäpäivät ${y}: arkipyhät | Viikko Nro`,
    description: `Suomen viralliset pyhäpäivät ${y}: päivämäärät, viikonpäivät ja viikkonumerot. Uudenvuodenpäivä, pääsiäinen, vappu, juhannus, itsenäisyyspäivä ja joulu.`,
  };
}
export function workingDaysMeta(y) {
  // The SERP answer box already states the bare count, so the title promises
  // what it cannot show: the per-month table and the Kela arkipäivä mode
  // WorkingDays.jsx renders. The counts come from workingDaySplit(), the same
  // source calendarMeta() reads, so /tyopaivat- and /kalenteri- never disagree.
  // The description keeps the "montako työpäivää" phrasing and the Kela mode.
  const { working, january } = workingDaySplit(y);
  return {
    title: `Työpäivät ${y} kuukausittain + Kelan arkipäivät | Viikko Nro`,
    description: `Montako työpäivää vuonna ${y}? Katso kuukausittainen taulukko: tammikuussa ${january} päivää, koko vuonna ${working}. Mukana Kelan arkipäivät ja arkipyhät.`,
  };
}

// Working/weekend/holiday split for a calendar year — the same three-way
// classification WorkingDays.jsx renders (Mon–Fri minus official arkipyhät).
// Pulled out as its own function (not just inlined in workingDaysFaqs) since
// it's the one part of this file that walks all ~365 days of a year; keeping
// it separate makes that cost visible and reusable rather than duplicated.
// Memoized per year: calendarMeta() now reads the working-day count too, and
// metadata for a year gets built many times over a prerender pass, so the
// ~365-day walk below would otherwise repeat for every one of those calls.
const workingDaySplitCache = new Map();
function workingDaySplit(y) {
  const cached = workingDaySplitCache.get(y);
  if (cached) return cached;
  const split = computeWorkingDaySplit(y);
  workingDaySplitCache.set(y, split);
  return split;
}
function computeWorkingDaySplit(y) {
  const officialSet = new Set(
    holidaysInYear(y)
      .filter((h) => h.official)
      .map((h) => h.date.toDateString()),
  );
  let working = 0;
  let weekend = 0;
  let holiday = 0;
  let kela = 0;
  let january = 0;
  const d = new Date(y, 0, 1);
  while (d.getFullYear() === y) {
    const dow = d.getDay();
    if (dow !== 0 && !officialSet.has(d.toDateString())) kela += 1;
    if (dow === 0 || dow === 6) weekend += 1;
    else if (officialSet.has(d.toDateString())) holiday += 1;
    else {
      working += 1;
      if (d.getMonth() === 0) january += 1;
    }
    d.setDate(d.getDate() + 1);
  }
  return { working, weekend, holiday, kela, january };
}

// Shared by WorkingDays.jsx and prerender.js so the visible FAQ and its
// FAQPage JSON-LD always contain exactly the same questions and answers —
// same discipline as calendarFaqs(). Every answer carries a real value
// computed for this exact year, not a static "yes/it varies" — including the
// holiday-impact question, whose number genuinely changes year to year
// depending on which weekday each arkipyhä lands on (e.g. an arkipyhä that
// falls on a Saturday doesn't reduce the working-day count at all, since
// that day was already a weekend).
export function workingDaysFaqs(y) {
  const { working, weekend, holiday, kela } = workingDaySplit(y);
  return [
    {
      q: `Montako työpäivää vuonna ${y} on?`,
      a: `Vuonna ${y} on ${working} työpäivää.`,
    },
    {
      q: `Kuinka monta viikonloppupäivää vuonna ${y} on?`,
      a: `Vuonna ${y} on ${weekend} viikonloppupäivää.`,
    },
    {
      q: `Vaikuttavatko arkipyhät työpäivien määrään vuonna ${y}?`,
      a:
        holiday > 0
          ? `Kyllä. Vuonna ${y} arkipyhät vähentävät työpäivien määrää ${holiday} päivällä, koska ne osuvat maanantain ja perjantain väliin.`
          : `Ei suoraan vuonna ${y}: jokainen virallinen arkipyhä osuu tänä vuonna viikonloppuun, joten yksikään ei vähennä työpäivien määrää enää erikseen.`,
    },
    {
      q: `Montako Kelan arkipäivää vuonna ${y} on?`,
      a: `Vuonna ${y} on ${kela} Kelan arkipäivää, kun mukaan lasketaan maanantai-lauantai ja pois jätetään sunnuntait sekä viralliset pyhäpäivät. Kelan etuuden päätös ja ehdot ratkaisevat, miltä päiviltä etuutta maksetaan.`,
    },
    {
      q: "Vaikuttaako työehtosopimus työpäivien määrään?",
      a: "Kyllä, käytännön työvuorot ja palkalliset vapaat voivat määräytyä työehtosopimuksen, työsopimuksen ja työnantajan käytännön mukaan. Sivun yleinen työpäivälaskenta ei tunne sopimusalaa tai henkilökohtaista työvuorolistaa.",
    },
    {
      q: `Vastaako laskenta Edenred-työpäiväkalenteria vuonna ${y}?`,
      a: `Kyllä. Laskenta noudattaa samaa yleistä standardia kuin Edenred-työpäiväkalenteri: 5-päiväisen työviikon arkipäivistä (ma-pe) vähennetään viralliset arkipyhät, jolloin työpäiviä on ${working}.`,
    },
    {
      q: `Miten joulun ${y} vapaat ja lomat kannattaa sijoittaa?`,
      a: y === 2026
        ? "Vuonna 2026 joulupäivä 25.12. on perjantai. Ottamalla 3 lomapäivää (21.-23.12.) saat 9 päivän vapaaputken (19.-27.12.). Ottamalla 7 lomapäivää (21.-23.12. ja 28.-31.12.) vapaa pitenee 16 päivään aina 3.1.2027 saakka. Laske tarkat lomat vuosilomalaskurilla."
        : "Sijoittamalla vuosilomapäiviä arkipyhien yhteyteen saat pidennettyä vapaajaksoja huomattavasti vähemmillä lomapäivillä. Voit kokeilla eri vaihtoehtoja vuosilomalaskurilla.",
    },
  ];
}

// Per-month working-day pages (/tyopaivat-<slug>-<year>) — a distinct search
// intent ("työpäivät tammikuussa 2026") from both the year-level
// /tyopaivat-<year> hub and the week-numbering /kuukausi-<m>-<y> page, so the
// title/FAQ wording below is deliberately its own phrasing rather than
// reused copy. The underlying counts reuse monthStats() (seo.js's own
// month-level day loop, already shared by monthFaqs()/WeeksInEachMonth.jsx)
// instead of a new day-counting loop, per the "avoid duplicate logic" rule
// for this route. Uses M_INESSIVE ("tammikuussa") rather than the bare
// nominative month name — natural Finnish for "in <month>", and no longer
// needs the nominative workaround an earlier pass used before M_INESSIVE
// existed.
export function monthlyWorkingDaysMeta(month, year) {
  const monthInessive = M_INESSIVE[month - 1];
  const monthInessiveCap = monthInessive.replace(/^./, (c) => c.toUpperCase());
  const stats = monthStats(year, month);
  const officialCount = stats.holidays.filter((h) => h.official).length;
  return {
    title: `Työpäivät ${monthInessive} ${year} | Viikko Nro`,
    description: `${monthInessiveCap} ${year} on ${stats.working} työpäivää, ${stats.weekend} viikonloppupäivää ja ${officialCount} arkipyhää. Katso päivämäärät ja viikkonumerot.`,
  };
}

// Shared by MonthlyWorkingDays.jsx and prerender.js's FAQPage JSON-LD — same
// visible/schema-parity discipline as workingDaysFaqs()/monthFaqs(). Asks
// working-day-count questions (not week-numbering questions, which
// /kuukausi-<m>-<y>'s monthFaqs() already owns), so the two routes never
// duplicate FAQ content for the same month.
export function monthlyWorkingDayFaqs(month, year) {
  const monthInessive = M_INESSIVE[month - 1];
  const monthInessiveCap = monthInessive.replace(/^./, (c) => c.toUpperCase());
  const stats = monthStats(year, month);
  const officialHolidays = stats.holidays.filter((h) => h.official);
  const holidayAnswer =
    officialHolidays.length > 0
      ? `Kyllä. ${monthInessiveCap} ${year} arkipyhät ovat: ${officialHolidays.map((h) => h.name).join(", ")}.`
      : `Ei. ${monthInessiveCap} ${year} ei ole yhtään virallista arkipyhää.`;

  return [
    {
      q: `Montako työpäivää ${monthInessive} ${year} on?`,
      a: `${monthInessiveCap} ${year} on ${stats.working} työpäivää.`,
    },
    {
      q: `Kuinka monta viikonloppupäivää ${monthInessive} ${year} on?`,
      a: `${monthInessiveCap} ${year} on ${stats.weekend} viikonloppupäivää.`,
    },
    {
      q: `Onko ${monthInessive} ${year} arkipyhiä?`,
      a: holidayAnswer,
    },
  ];
}

// One downloadable PDF per year (dist/pdf/kalenteri-<year>.pdf, generated by
// prerender.js), covering the full year regardless of which /kalenteri-*
// variant links to it. Single source of truth for the path so the download
// button (CalendarYear.jsx/YearCalendar.jsx), the <link rel="alternate">, the
// associatedMedia schema and canonical response-header mapping in vercel.json
// stay aligned with this path builder.
// Paths use singular /pdf/ (kalenteri-<year>.pdf inside it), matching
// every other single-segment family this site uses (/data/, not /datas/).
export function calendarPdfPath(y) {
  return `/pdf/kalenteri-${y}.pdf`;
}

// One downloadable PDF per ISO week (dist/pdf/viikko-<week>-<year>.pdf),
// same single-source-of-truth reasoning as calendarPdfPath() above — the
// download link on WeekDays.jsx, the <link rel="alternate">, the
// associatedMedia/DownloadAction schema and canonical response-header mapping
// stay aligned with this path builder.
export function weekPdfPath(week, year) {
  return `/pdf/viikko-${week}-${year}.pdf`;
}

// One downloadable PDF per calendar month (dist/pdf/kuukausi-<month>-<year>.pdf),
// same single-source-of-truth reasoning as calendarPdfPath()/weekPdfPath()
// above.
export function monthPdfPath(month, year) {
  return `/pdf/kuukausi-${month}-${year}.pdf`;
}

// Full-year calendar pages. `half` = null | 1 | 2; `print` = print-optimized.
export function calendarMeta(y, half, print) {
  if (print) {
    // Cluster 2: the query is "kalenteri <year> tulostettava", and this page
    // already converts at 17.8% CTR on it, so the title leads with the words
    // people type and names the free PDF rather than the paper size.
    return {
      title: `Tulostettava kalenteri ${y}: ilmainen PDF | Viikko Nro`,
      description: `Lataa ilmainen tulostettava kalenteri ${y} PDF:nä. Viikkonumerot, arkipyhät ja liputuspäivät valmiina. Vuosi yhdellä sivulla tai kuukausi per sivu.`,
      robots: "index, follow",
    };
  }
  if (half === 1) {
    return {
      title: `Kalenteri ${y}, 1. vuosipuolisko | Viikko Nro`,
      description: `Vuoden ${y} kevätpuolen kalenteri: tammikuu–kesäkuu. Viikkonumerot, juhlapäivät ja tulostettava PDF.`,
    };
  }
  if (half === 2) {
    return {
      title: `Kalenteri ${y}, 2. vuosipuolisko | Viikko Nro`,
      description: `Vuoden ${y} syyspuolen kalenteri: heinäkuu–joulukuu. Viikkonumerot, juhlapäivät ja tulostettava PDF.`,
    };
  }
  // Cluster 1: this page is the yearly overview and owns "kalenteri <year>".
  // It deliberately gives up "viikkokalenteri <year>" to yearMeta() so the two
  // pages stop competing for one token. The working-day count comes from
  // workingDaySplit(), the same source as workingDaysFaqs(), so /kalenteri-
  // and /tyopaivat- can never state different numbers for the same year.
  const total = weeksInIsoYear(y);
  const { working } = workingDaySplit(y);
  return {
    title: `Kalenteri ${y}: viikkonumerot ja pyhäpäivät | Viikko Nro`,
    description: `Kalenteri ${y} viikkonumeroilla, arkipyhillä ja liputuspäivillä. Vuodessa ${y} on ${total} viikkoa ja ${working} työpäivää. Selaa kuukausittain tai tulosta PDF.`,
  };
}

// Direct answer for the annual month-grid page. /vuosi-{year} owns the
// separate viikkokalenteri and full week-list intent.
export function calendarAnswer(year) {
  const total = weeksInIsoYear(year);
  return `Kalenteri ${year} sisältää kaikki 12 kuukautta, ${total} ISO-viikkoa, viikkonumerot sekä Suomen juhla- ja liputuspäivät.`;
}

// Direct answer for the year week-calendar page (/vuosi-{year}).
export function yearAnswer(year) {
  const total = weeksInIsoYear(year);
  const mo1 = mondayOf(1, year);
  const moLast = mondayOf(total, year);
  const suLast = new Date(moLast);
  suLast.setDate(suLast.getDate() + 6);
  const jan1 = new Date(year, 0, 1);
  const jan1Week = isoWeek(jan1);
  const jan1IsoYear = isoYear(jan1);
  const extra =
    jan1IsoYear !== year
      ? ` Uudenvuodenpäivä 1.1.${year} kuuluu vielä vuoden ${jan1IsoYear} viikkoon ${jan1Week}.`
      : "";
  return `Vuodessa ${year} on ${total} viikkoa. Viikko 1 alkaa maanantaina ${fmtShortFi(mo1)} ja viikko ${total} päättyy sunnuntaina ${fmtShortFi(suLast)}.${extra}`;
}

// Shared by CalendarYear.jsx and prerender.js so the visible calendar FAQ and
// its FAQPage JSON-LD always contain exactly the same questions and answers.
export function calendarFaqs(y) {
  const total = weeksInIsoYear(y);
  return [
    {
      q: `Mitä kalenteri ${y} sisältää?`,
      a: calendarAnswer(y),
    },
    {
      q: `Mihin viikkoihin vuoden ${y} ensimmäinen ja viimeinen päivä kuuluvat?`,
      a: `Päivä 1.1.${y} kuuluu viikkoon ${isoWeek(new Date(y, 0, 1))}/${isoYear(new Date(y, 0, 1))} ja 31.12.${y} viikkoon ${isoWeek(new Date(y, 11, 31))}/${isoYear(new Date(y, 11, 31))}. ISO-viikkovuosi voi vaihtua eri päivänä kuin kalenterivuosi: viikon vuosi määräytyy sen torstain mukaan.`,
    },
    {
      q: `Kuinka monta viikkoa vuodessa ${y} on?`,
      a: `Vuodessa ${y} on ${total} ISO-viikkoa. Viikko alkaa maanantaina ja päättyy sunnuntaina.`,
    },
    {
      q: `Miten tulostan tai tallennan kalenterin ${y}?`,
      a: `Voit tulostaa tämän kalenterin selaimesta tai ladata valmiin PDF:n. Tulostettavan kalenterin ${y} A4-versiot ja CSV-lataus löytyvät omalta sivultaan.`,
    },
    {
      q: `Miten löydän kuukauden viikkonumerot kalenterista?`,
      a: `Jokaisen kuukauden maanantairivillä näkyy ISO-viikon numero. Avaa viikkonumerosta viikon kaikki päivät ja juhlapäivät.`,
    },
    {
      q: `Voinko avata viikon päivät kalenterin viikkonumerosta?`,
      a: `Kyllä. Avaa maanantain vieressä oleva viikkonumero, niin näet viikon kaikki seitsemän päivämäärää, arkipyhät, työpäivien määrän ja päivänvalotiedot.`,
    },
  ];
}

// Home page title/description carry the actual current week and date range
// (what F-04 calls "distinguishing data"), computed the same way at build
// time (prerender.js, for crawlers) and at hydration (Home.jsx render body —
// deliberately NOT inside an effect, so it's correct during SSR too, unlike
// Weekcounter's useLayoutEffect-based state which renders as 0 server-side).
export function homeMeta(now) {
  const week = isoWeek(now);
  const year = isoYear(now);
  const mo = mondayOf(week, year);
  const su = new Date(mo);
  su.setDate(mo.getDate() + 6);
  // The direct-answer sentence rendered as the homepage's on-page lead
  // paragraph (Weekcounter.jsx). The meta description below targets the exact
  // head query while drawing its dates from these same computed values.
  const lead = `Juuri nyt on viikko ${week} (viikkonumero ${week}) vuonna ${year}. Viikko alkaa ${WD_ESSIVE[mo.getDay()]} ${fmtShortFi(mo)} ja päättyy ${WD_ESSIVE[su.getDay()]} ${fmtShortFi(su)}.`;
  return {
    title: `Viikko ${week} / Mikä viikko nyt on | Viikko Nro`,
    // Keep the requested main query first and include the live answer. The
    // current week, calendar dates and parity also appear in visible page copy.
    description: `Mikä viikko on nyt? Nyt on viikko ${week} vuonna ${year}. Tarkista ajankohtainen viikkonumero, viikon päivämäärät sekä parillinen tai pariton viikko helposti.`,
    lead,
  };
}

export const routeMeta = {
  "/": {
    // Brand-last ("| Viikko Nro"), matching every other page's convention.
    // Replaced at build time with homeMeta(); kept as a safe fallback.
    title: "Viikkonumero: Mikä viikko nyt on? | Viikko Nro",
    description:
      "Katso viikkonumero heti ja selvitä mikä viikko nyt on. Viikkolaskuri näyttää kuluvan viikon sekä minkä tahansa päivämäärän viikon numeron ISO 8601:n mukaan.",
  },
  "/mika-on-viikkonumero": {
    title: "Viikkonumero: määritelmä ja laskenta | Viikko Nro",
    description:
      "Viikkonumero on 1–53 välinen luku vuoden kuluvasta viikosta. Suomessa noudatetaan ISO 8601:tä: viikko alkaa maanantaista, 4. tammikuuta on aina viikolla 1.",
    breadcrumb: "Mikä on viikkonumero",
  },
  [PARITY_PATH]: {
    ...parityMeta(new Date()),
    breadcrumb: "Parillinen vai pariton viikko",
  },
  [YEAR_INDEX_PATH]: {
    ...yearIndexMeta(new Date()),
    breadcrumb: "Kaikki vuodet",
  },
  "/viikko-alkaa-maanantaista": {
    title: "Viikko alkaa maanantaista: ISO 8601 -sääntö | Viikko Nro",
    description:
      "Lue, miksi viikko alkaa maanantaista Suomessa. ISO 8601 määrää viikon ensimmäiseksi päiväksi maanantain ja viikon 1 ensimmäisen torstain perusteella.",
    breadcrumb: "Viikko alkaa maanantaista",
  },
  "/kuinka-monta-viikkoa-vuodessa": {
    ...weeksInYearMeta(new Date()),
    breadcrumb: "Viikkoja vuodessa",
  },
  "/kuinka-monta-viikkoa-kuukaudessa": {
    ...weeksInMonthMeta(new Date()),
    breadcrumb: "Viikkoja kuukaudessa",
  },
  "/miksi-vuodessa-on-53-viikkoa": {
    ...fiftyThreeWeeksMeta(new Date()),
    breadcrumb: "53 viikkoa vuodessa",
  },
  "/kuinka-monta-paivaa-vuodessa": {
    ...daysInYearMeta(new Date()),
    breadcrumb: "Päiviä vuodessa",
  },
  "/kuinka-monta-tyopaivaa-vuodessa": {
    ...workdaysInYearMeta(new Date()),
    breadcrumb: "Työpäivät vuodessa",
  },
  "/kuinka-monta-tyopaivaa-kuukaudessa": {
    ...workdaysInMonthMeta(new Date()),
    breadcrumb: "Työpäivät kuukaudessa",
  },
  "/kuinka-monta-tyotuntia-vuodessa": {
    ...workhoursInYearMeta(new Date()),
    breadcrumb: "Työtunnit vuodessa",
  },
  "/kuinka-monta-tyotuntia-kuukaudessa": {
    ...workhoursInMonthMeta(new Date()),
    breadcrumb: "Työtunnit kuukaudessa",
  },
  "/kuinka-monta-arkipaivaa-kuukaudessa": {
    ...weekdaysInMonthMeta(new Date()),
    breadcrumb: "Arkipäivät kuukaudessa",
  },
  "/kuinka-monta-viikkoa-vuosiloma-on": {
    ...vacationWeeksMeta(),
    breadcrumb: "Vuosiloman viikot",
  },
  "/kuinka-monta-viikkoa-lukuvuodessa": {
    ...schoolWeeksMeta(new Date()),
    breadcrumb: "Lukuvuoden viikot",
  },
  "/kuinka-monta-viikkoa-kvartaalissa": {
    ...weeksInQuarterMeta(),
    breadcrumb: "Viikkoja kvartaalissa",
  },
  "/kuinka-monta-viikkoa-jaljella": {
    ...weeksRemainingMeta(new Date()),
    breadcrumb: "Viikkoja jäljellä",
  },
  "/kuinka-monta-viikonloppua-vuodessa": {
    ...weekendsInYearMeta(new Date()),
    breadcrumb: "Viikonloppuja vuodessa",
  },
  "/kuinka-monta-viikkoa-on-100-paivaa": {
    ...hundredDaysWeeksMeta(),
    breadcrumb: "100 päivää viikkoina",
  },
  "/kuinka-monta-tuntia-vuodessa": {
    ...hoursInYearMeta(),
    breadcrumb: "Tunteja vuodessa",
  },
  "/suomi-vs-usa-viikkonumerot": {
    title: "Suomi vs. USA: miksi viikkonumero eroaa? | Viikko Nro",
    description:
      "Suomen ISO 8601 -viikko ja Yhdysvaltain sunnuntaista alkava viikko voivat antaa samalle päivälle eri numeron. Vertaile eroja oikeilla päivämäärillä.",
    breadcrumb: "Suomi vs. USA",
  },
  "/mika-kuukausi-nyt": {
    ...currentMonthMeta(),
    breadcrumb: "Mikä kuukausi nyt on",
  },
  "/mika-vuosi-nyt": {
    ...currentYearMeta(),
    breadcrumb: "Mikä vuosi nyt on",
  },
  "/viikonpaiva": {
    ...weekdayMeta,
    breadcrumb: "Viikonpäivälaskuri",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  "/ukk": {
    title: "Viikkonumero: usein kysytyt kysymykset | Viikko Nro",
    description:
      "Viikkonumero selitettynä: tarkista mikä viikko nyt on, miten viikkonumero lasketaan, milloin viikko vaihtuu ja miksi vuodessa on 52 tai 53 viikkoa.",
    breadcrumb: "Viikkonumero UKK",
  },
  "/avoin-data": {
    title: "Avoin data ja JSON-rajapinta | Viikko Nro",
    description:
      "Ilmainen JSON-data Suomen viikoista, kuukausista, vuosista, vuosineljänneksistä, pyhäpäivistä ja liputuspäivistä. Ei kirjautumista, ei pyyntörajoja.",
    breadcrumb: "Avoin data",
  },
  "/tietoa-meista": {
    title: "Tietoa meistä | Viikko Nro",
    description:
      "Tutustu Viikkonron maksuttomiin kalentereihin, laskureihin ja yritysten suunnittelutyökaluihin. Lue tietolähteistä ja ota yhteyttä ylläpitäjään.",
    breadcrumb: "Tietoa meistä",
  },
  "/ota-yhteytta": {
    title: "Ota yhteyttä | Viikko Nro",
    description:
      "Ota yhteyttä Viikko Nro -tiimiin verkkolomakkeella. Vastaamme palautteeseen, kysymyksiin ja kehitysehdotuksiin niin nopeasti kuin mahdollista.",
    breadcrumb: "Ota yhteyttä",
  },
  "/api-playground": {
    title: "API-kokeilu: ilmainen ISO-viikkorajapinta | Viikko Nro",
    description:
      "Kokeile Viikko Nron ilmaista ISO 8601 -rajapintaa suoraan selaimessa. Ei kirjautumista eikä käyttörajoja. Sisältää cURL-, JavaScript-, PHP- ja Python-esimerkit.",
    breadcrumb: "API-kokeilu",
  },
  "/chrome-extension": {
    title: "Chrome-laajennus: viikkonumero selaimeen | Viikko Nro",
    description:
      "Ilmainen Chrome-laajennus näyttää ISO-viikkonumeron työkalupalkissa: viikon päivämäärät, liputuspäivät, koululomat ja vk-haku osoiteriviltä.",
    breadcrumb: "Chrome-laajennus",
  },
  "/android-sovellus": {
    title: "Viikkonro Android-sovellus ja widgetit",
    description:
      "Lataa Viikkonro Androidille: ISO-viikot, suomalainen kalenteri, päivämäärälaskurit ja seitsemän aloitusnäytön widgetiä myös offline-käyttöön.",
    breadcrumb: "Android-sovellus",
  },
  "/ajanhallinta": {
    title: "Ajanhallinta viikkonumeroiden avulla | Viikko Nro",
    description:
      "Viikko-, työpäivä-, lukukausi- ja sprinttisuunnittelu ISO 8601 -viikkonumeroiden avulla — kaikki Viikko Nron aikataulutyökalut yhdellä sivulla.",
    breadcrumb: "Ajanhallinta",
  },
  "/tietolahteet": {
    title: "Tietolähteet | Viikko Nro",
    description:
      "Mihin Viikko Nron viikkonumerot ja pyhäpäivätiedot perustuvat: ISO 8601 -standardi, Finlex-lakiviittaukset ja kuntien viralliset tiedotteet.",
    breadcrumb: "Tietolähteet",
  },
  "/menetelma": {
    title: "Menetelmä | Viikko Nro",
    description:
      "Miten viikkonumerot lasketaan: ISO 8601 -säännöt, vuodenvaihteen reunatapaukset, karkausvuodet, viikko 53 ja liikkuvien pyhäpäivien laskenta.",
    breadcrumb: "Menetelmä",
  },
  "/toimitusperiaatteet": {
    title: "Toimitusperiaatteet | Viikko Nro",
    description:
      "Miten Viikko Nro varmistaa sisällön oikeellisuuden, päivittää dataa ja korjaa virheitä.",
    breadcrumb: "Toimitusperiaatteet",
  },
  "/tietosuoja": {
    title: "Tietosuojaseloste | Viikko Nro",
    description:
      "Viikkonron tietosuojaseloste: ostot, yksityiset suunnittelutilat, analytiikka, evästeet ja Android-sovellus. Näin voit käyttää tietosuojaoikeuksiasi.",
    breadcrumb: "Tietosuojaseloste",
  },
  "/kayttoehdot": {
    title: "Käyttö- ja ostoehdot | Viikkonro",
    description:
      "Viikkonron käyttö- ja ostoehdot: maksuttomat työkalut, yrityskalenterin kertamaksu, latausoikeus, Polar-maksut ja ostajan oikeudet.",
    breadcrumb: "Käyttöehdot",
  },
  "/palautusehdot": {
    title: "Palautus- ja peruutusehdot | Viikkonro",
    description: "Yrityskalenterin palautus- ja peruutusehdot. Lue kuluttajan oikeuksista, ilmoita peruuttamisesta ja saa apua maksun tai tiedoston virheeseen.",
    breadcrumb: "Palautus- ja peruutusehdot",
  },
  "/laskurit": {
    title: "Viikkolaskurit ja päivämäärätyökalut | Viikko Nro",
    description:
      "Ilmaiset laskurit: päivämäärästä viikkonumeroon, viikosta päivämääräksi, työpäivät ja päivien erotus. Nopeita työkaluja ISO 8601 -viikkoihin.",
    breadcrumb: "Laskurit",
  },
  "/paivamaara-viikoksi": {
    title: "Päivämäärästä viikkonumeroon: viikkolaskuri | Viikko Nro",
    description:
      "Selvitä minkä tahansa päivämäärän viikkonumero ISO 8601 -standardin mukaan. Syötä päivä ja näe heti viikko, viikonpäivä ja viikon päivämäärät.",
    breadcrumb: "Päivämäärästä viikkoon",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  "/viikko-paivamaaraksi": {
    title: "Viikosta päivämääräksi: viikon päivämäärät | Viikko Nro",
    description:
      "Syötä viikkonumero ja vuosi, niin näet viikon alkamis- ja päättymispäivän sekä kaikki viikonpäivät. ISO 8601 -viikkolaskuri.",
    breadcrumb: "Viikosta päivämääräksi",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  "/tyopaivalaskuri": {
    title: "Työpäivälaskuri: työpäivien määrä | Viikko Nro",
    description:
      "Laske työpäivien määrä kahden päivämäärän välillä, viikonloput ja Suomen arkipyhät huomioiden. Hyödyksi palkanlaskentaan ja projektien suunnitteluun.",
    breadcrumb: "Työpäivälaskuri",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  "/paivien-erotus": {
    title: "Päivien erotus: montako päivää välissä | Viikko Nro",
    description:
      "Laske montako päivää, viikkoa ja työpäivää kahden päivämäärän välillä on. Ilmainen päivälaskuri.",
    breadcrumb: "Päivien erotus",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  [CALCULATOR_PATH]: {
    title: "Päivämäärälaskuri: lisää tai vähennä päiviä | Viikko Nro",
    description:
      "Laske päivämäärä, joka on tietyn määrän päiviä, viikkoja, kuukausia tai arkipäiviä eteen- tai taaksepäin. Näet viikonpäivän ja viikkonumeron.",
    breadcrumb: "Päivämäärälaskuri",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  "/ikalaskuri": {
    title: "Ikälaskuri: kuinka vanha olen? Tarkka ikä | Viikko Nro",
    description:
      "Laske tarkka ikäsi vuosina, kuukausina ja päivinä. Näet seuraavan syntymäpäivän, täysi-ikäisyyden ja 10 000 päivän merkkipäivän päivämäärät.",
    breadcrumb: "Ikälaskuri",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  "/tuntilaskuri": {
    title: "Tuntilaskuri: työtunnit ja desimaalitunnit | Viikko Nro",
    description:
      "Laske työtunnit kellonajoista taukoineen, viikon tunnit yhteensä ja minuutit desimaaleina. Esimerkiksi 7 h 45 min on 7,75 h. Mukana työaikalain rajat.",
    breadcrumb: "Tuntilaskuri",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  "/kuukautislaskuri": {
    title: "Kuukautislaskuri ja ovulaatiolaskuri | Viikko Nro",
    description:
      "Laske seuraavien kuukautisten päivä, arvioitu ovulaatio ja hedelmälliset päivät kierron pituuden mukaan. Näet myös kuusi seuraavaa kiertoa.",
    breadcrumb: "Kuukautislaskuri",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  "/raskauslaskuri": {
    title: "Raskauslaskuri: raskausviikot ja laskettu aika | Viikko Nro",
    description:
      "Laske raskausviikko ja laskettu aika viimeisistä kuukautisista. Näet myös ultraäänen, raskausrahan haun ja raskausvapaan alun päivämäärät.",
    breadcrumb: "Raskauslaskuri",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  "/vuosilomalaskuri": {
    title: "Vuosilomalaskuri: lomapäivät ja kertyminen | Viikko Nro",
    description:
      "Laske montako lomapäivää loma kuluttaa ja montako kertyy. Lauantai on lomapäivä, arkipyhät eivät. Katso viikot, joilla loma kuluttaa vähemmän.",
    breadcrumb: "Vuosilomalaskuri",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  [TEMPLATE_PATH]: { ...templateCatalogMeta, breadcrumb: "Kalenteripohjat" },
  ...Object.fromEntries(TEMPLATES.map((template) => [templatePath(template), { ...template.seo, breadcrumb: template.finnishName, breadcrumbParent: { name: "Kalenteripohjat", path: TEMPLATE_PATH } }])),
  [COMPANY_ICS_PATH]: { ...companyIcsMeta, breadcrumb: "ICS-kalenteri", breadcrumbParent: { name: "Yrityskalenteri", path: COMPANY_CALENDAR_PATH } },
  [CONSTRUCTION_PATH]: { ...constructionMeta, breadcrumb: "Rakennuskalenteri", breadcrumbParent: { name: "Laskurit", path: "/laskurit" } },
  [HR_PATH]: { ...hrMeta, breadcrumb: "HR-kalenteri", breadcrumbParent: { name: "Laskurit", path: "/laskurit" } },
  [TEAM_PATH]: { ...teamMeta, breadcrumb: "Tiimin lomasuunnittelija", breadcrumbParent: { name: "Laskurit", path: "/laskurit" } },
  [COMPANY_CALENDAR_PATH]: {
    ...companyCalendarMeta,
    breadcrumb: "Yrityskalenteri",
  },
  "/lomasuunnittelija": {
    title: "Lomasuunnittelija ja vuoden lomasuunnitelma | Viikko Nro",
    description:
      "Etsi pitkät tauot lomapäivilläsi ja suunnittele koko vuoden lomat, poissaolot ja sulkupäivät. Ilmainen laskuri ja Pro-esikatselu ilman tilejä.",
    breadcrumb: "Lomasuunnittelija",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  "/projektiaikataulu": {
    title: "Projektiaikataulu: päättymispäivä työpäivistä | Viikko Nro",
    description:
      "Laske projektin työpäivät ja ISO-viikot. Lisää vaiheet, riippuvuudet ja välitavoitteet. Lataa projektisuunnitelma PDF-, Excel- tai ICS-tiedostona ilman tiliä.",
    breadcrumb: "Projektiaikataulu",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  "/sprinttisuunnittelija": {
    title: "Sprinttisuunnittelija: päivät ja viikot | Viikko Nro",
    description:
      "Suunnittele peräkkäiset sprintit, valitse numerointi ja tarkista ISO-viikot, työpäivät ja arkipyhät. Lataa PDF-, Excel- tai ICS-tiedosto maksutta ilman tiliä.",
    breadcrumb: "Sprinttisuunnittelija",
    breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
  },
  [SUN_HUB_PATH]: {
    ...sunHubMeta(),
    breadcrumb: "Auringonnousu ja -lasku",
  },
  // City sun pages: "today" in the description is the render day, the same
  // day useToday() prerenders with; refreshed by the nightly rebuild.
  ...Object.fromEntries(
    SUN_CITIES.map((c) => [
      sunCityPath(c.slug),
      {
        ...sunCityMeta(c.slug, dateFromDayKey(helsinkiDayKey())),
        breadcrumb: c.name,
        breadcrumbParent: { name: "Auringonnousu ja -lasku", path: SUN_HUB_PATH },
      },
    ]),
  ),
  // "N päivää eteenpäin" pages: the date in title/description is computed for
  // the render day (same day useToday() prerenders with), refreshed nightly.
  ...Object.fromEntries(
    OFFSETS.map((n) => [
      offsetPath(n),
      {
        ...offsetMeta(n, dateFromDayKey(helsinkiDayKey())),
        breadcrumb: `${n} päivää eteenpäin`,
        breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
      },
    ]),
  ),
  // Countdown pages: the target date in the description is computed when
  // this module loads — at build time for the prerendered head, refreshed by
  // the nightly rebuild (same as the current-date pages above).
  ...Object.fromEntries(
    COUNTDOWNS.map((c) => [
      c.path,
      {
        ...countdownMeta(c, new Date()),
        breadcrumb: c.label,
        breadcrumbParent: { name: "Laskurit", path: "/laskurit" },
      },
    ]),
  ),
  [CALENDAR_SUBSCRIPTION_PATH]: {
    ...calendarSubscriptionMeta,
    breadcrumb: "Kalenteritilaus",
  },
  [WIDGET_EMBED_PAGE_PATH]: {
    ...widgetEmbedMeta,
    breadcrumb: "Viikkonumero-widget",
  },
};

// Self-referencing canonical URL for a route ("/" keeps its trailing slash,
// subpaths have none — matching sitemap.xml).
export function canonicalFor(path) {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

// Sitemap entries, generated at build time so year pages and <lastmod> stay
// current without hand-editing. `year` is the current full year.
export function sitemapEntries(year) {
  const entries = [
    { path: "/", changefreq: "daily", priority: "1.0" },
    { path: "/mika-on-viikkonumero", changefreq: "monthly", priority: "0.8" },
    { path: PARITY_PATH, changefreq: "weekly", priority: "0.8" },
    // Year index hub: the crawl path to every year outside the indexable
    // window (see yearIndexPages.js). Indexable itself - no year in the slug.
    { path: YEAR_INDEX_PATH, changefreq: "monthly", priority: "0.7" },
    { path: "/viikko-alkaa-maanantaista", changefreq: "monthly", priority: "0.7" },
    { path: "/kuinka-monta-viikkoa-vuodessa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-viikkoa-kuukaudessa", changefreq: "monthly", priority: "0.8" },
    { path: "/miksi-vuodessa-on-53-viikkoa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-paivaa-vuodessa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-tyopaivaa-vuodessa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-tyopaivaa-kuukaudessa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-tyotuntia-vuodessa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-tyotuntia-kuukaudessa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-arkipaivaa-kuukaudessa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-viikkoa-vuosiloma-on", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-viikkoa-lukuvuodessa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-viikkoa-kvartaalissa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-viikkoa-jaljella", changefreq: "daily", priority: "0.8" },
    { path: "/kuinka-monta-viikonloppua-vuodessa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-viikkoa-on-100-paivaa", changefreq: "monthly", priority: "0.8" },
    { path: "/kuinka-monta-tuntia-vuodessa", changefreq: "monthly", priority: "0.8" },
    { path: "/suomi-vs-usa-viikkonumerot", changefreq: "monthly", priority: "0.7" },
    { path: "/mika-kuukausi-nyt", changefreq: "daily", priority: "0.8" },
    { path: "/mika-vuosi-nyt", changefreq: "daily", priority: "0.8" },
    { path: "/viikonpaiva", changefreq: "monthly", priority: "0.7" },
    { path: "/ukk", changefreq: "monthly", priority: "0.8" },
    { path: "/avoin-data", changefreq: "monthly", priority: "0.6" },
    { path: "/api-playground", changefreq: "monthly", priority: "0.6" },
    { path: "/chrome-extension", changefreq: "monthly", priority: "0.7" },
    { path: "/android-sovellus", changefreq: "monthly", priority: "0.8" },
    { path: "/data/week", changefreq: "monthly", priority: "0.5" },
    { path: "/data/month", changefreq: "monthly", priority: "0.5" },
    { path: "/data/year", changefreq: "monthly", priority: "0.5" },
    { path: "/data/holiday", changefreq: "monthly", priority: "0.5" },
    { path: "/data/working-days", changefreq: "monthly", priority: "0.5" },
    { path: "/ajanhallinta", changefreq: "weekly", priority: "0.6" },
    { path: "/tietolahteet", changefreq: "monthly", priority: "0.6" },
    { path: "/menetelma", changefreq: "monthly", priority: "0.7" },
    { path: "/toimitusperiaatteet", changefreq: "monthly", priority: "0.5" },
    { path: "/laskurit", changefreq: "monthly", priority: "0.7" },
    { path: "/paivamaara-viikoksi", changefreq: "monthly", priority: "0.7" },
    { path: "/viikko-paivamaaraksi", changefreq: "monthly", priority: "0.7" },
    { path: "/tyopaivalaskuri", changefreq: "monthly", priority: "0.7" },
    { path: "/paivien-erotus", changefreq: "monthly", priority: "0.7" },
    { path: CALCULATOR_PATH, changefreq: "monthly", priority: "0.7" },
    { path: "/ikalaskuri", changefreq: "monthly", priority: "0.7" },
    { path: "/tuntilaskuri", changefreq: "monthly", priority: "0.7" },
    { path: "/vuosilomalaskuri", changefreq: "monthly", priority: "0.7" },
    { path: COMPANY_ICS_PATH, changefreq: "monthly", priority: "0.7" },
    { path: CONSTRUCTION_PATH, changefreq: "monthly", priority: "0.7" },
    { path: HR_PATH, changefreq: "monthly", priority: "0.7" },
    { path: TEAM_PATH, changefreq: "monthly", priority: "0.7" },
    { path: COMPANY_CALENDAR_PATH, changefreq: "monthly", priority: "0.8" },
    { path: "/lomasuunnittelija", changefreq: "monthly", priority: "0.7" },
    { path: "/projektiaikataulu", changefreq: "monthly", priority: "0.7" },
    { path: "/sprinttisuunnittelija", changefreq: "monthly", priority: "0.7" },
    { path: "/raskauslaskuri", changefreq: "monthly", priority: "0.7" },
    { path: "/kuukautislaskuri", changefreq: "monthly", priority: "0.7" },
    { path: SUN_HUB_PATH, changefreq: "daily", priority: "0.7" },
    ...SUN_CITIES.map((c) => ({ path: sunCityPath(c.slug), changefreq: "daily", priority: "0.6" })),
    ...OFFSETS.map((n) => ({ path: offsetPath(n), changefreq: "daily", priority: "0.6" })),
    ...COUNTDOWNS.map((c) => ({ path: c.path, changefreq: "daily", priority: "0.7" })),
    { path: CALENDAR_SUBSCRIPTION_PATH, changefreq: "monthly", priority: "0.7" },
    { path: WIDGET_EMBED_PAGE_PATH, changefreq: "monthly", priority: "0.5" },
    { path: TEMPLATE_PATH, changefreq: "monthly", priority: "0.7" },
    ...TEMPLATES.map((template) => ({ path: templatePath(template), changefreq: "monthly", priority: "0.6" })),
    { path: "/tietoa-meista", changefreq: "yearly", priority: "0.4" },
    { path: "/ota-yhteytta", changefreq: "yearly", priority: "0.4" },
    { path: "/tietosuoja", changefreq: "yearly", priority: "0.3" },
    { path: "/kayttoehdot", changefreq: "yearly", priority: "0.3" },
    { path: "/palautusehdot", changefreq: "yearly", priority: "0.3" },
  ];
  // STEP 5 of the koululomat trust redesign: sitemap inclusion follows the
  // page's computed confidence tier, not just "does a page exist for this
  // year" — a Tier B (estimated) or Tier C page must never appear here, even
  // though it's still reachable/prerendered (out of the sitemap, not gone).
  for (const schoolYear of schoolHolidayYears) {
    if (pageConfidenceTier(schoolYear) !== CONFIDENCE.CONFIRMED) continue;
    entries.push({
      path: `/koululomat-${schoolYear}`,
      changefreq: schoolYear >= year ? "monthly" : "yearly",
      priority: schoolYear >= year ? "0.8" : "0.6",
    });
  }
  for (const item of nameDayNames()) {
    entries.push({
      path: `/nimipaiva/${item.slug}`,
      changefreq: "yearly",
      priority: "0.6",
    });
  }
  for (const dateKey of nameDayDateKeys()) {
    entries.push({
      path: `/nimipaivat/${dateKey}`,
      changefreq: "yearly",
      priority: "0.5",
    });
  }
  if (todayNameDayPage().available) {
    entries.push({
      path: "/nimipaivat/tanaan",
      changefreq: "daily",
      priority: "0.8",
    });
  }
  // Historical floor 2020 (matches the year-picker's YEAR_MIN) through a rolling
  // +9-year horizon (≈2035 today). Every week/month/year page across that span
  // is prerendered and indexable; the top edge auto-advances on each rebuild, so
  // there's no hardcoded end year to maintain.
  const FUTURE_HORIZON = 9;
  for (let y = 2020; y <= year + FUTURE_HORIZON; y++) {
    const current = y === year;
    entries.push({
      path: `/vuosi-${y}`,
      changefreq: current ? "weekly" : "yearly",
      priority: current ? "0.7" : "0.6",
    });
    for (let w = 1; w <= weeksInIsoYear(y); w++) {
      entries.push({
        path: `/viikko-${w}-${y}`,
        changefreq: current ? "weekly" : "yearly",
        priority: current ? "0.6" : "0.4",
      });
    }
    for (let m = 1; m <= 12; m++) {
      entries.push({
        path: `/kuukausi-${m}-${y}`,
        changefreq: current ? "monthly" : "yearly",
        priority: current ? "0.6" : "0.4",
      });
    }
    for (let q = 1; q <= 4; q++) {
      entries.push({
        path: `/q${q}-${y}`,
        changefreq: current ? "monthly" : "yearly",
        priority: current ? "0.6" : "0.4",
      });
    }
    entries.push({
      path: `/pyhapaivat-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.7" : "0.5",
    });
    entries.push({
      path: `/liputuspaivat-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.6" : "0.4",
    });
    entries.push({
      path: `/tyopaivat-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.7" : "0.5",
    });
    for (let m = 1; m <= 12; m++) {
      entries.push({
        path: `/tyopaivat-${M_SLUG[m - 1]}-${y}`,
        changefreq: current ? "monthly" : "yearly",
        priority: current ? "0.6" : "0.4",
      });
    }
    entries.push({
      path: `/tulosta-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.7" : "0.5",
    });
    entries.push({
      path: `/palkkapaivat-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.7" : "0.5",
    });
    entries.push({
      path: `/kelan-maksupaivat-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.7" : "0.5",
    });
    entries.push({
      path: `/elakkeen-maksupaivat-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.7" : "0.5",
    });
    entries.push({
      path: moonPath(y),
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.7" : "0.5",
    });
    for (const observance of OBSERVANCES) {
      entries.push({
        path: observancePath(observance.slug, y),
        changefreq: current ? "monthly" : "yearly",
        priority: current ? "0.7" : "0.5",
      });
    }
    entries.push({
      path: `/kesaaika-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.6" : "0.4",
    });
    for (const holiday of HOLIDAY_DEFINITIONS) {
      entries.push({
        path: `/pyhat-${y}/${holiday.slug}`,
        changefreq: current ? "monthly" : "yearly",
        priority: current ? "0.7" : "0.5",
      });
    }
    entries.push({
      path: `/itsenaisyyspaiva-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.8" : "0.5",
    });
    entries.push({
      path: `/joulu-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.8" : "0.5",
    });
    entries.push({
      path: `/uusi-vuosi-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.8" : "0.5",
    });
    entries.push({
      path: `/loppiainen-${y}`,
      changefreq: current ? "monthly" : "yearly",
      priority: current ? "0.8" : "0.5",
    });
    if (pageConfidenceTier(y) === CONFIDENCE.CONFIRMED) {
      entries.push({
        path: `/joululoma-${y}`,
        changefreq: current ? "monthly" : "yearly",
        priority: current ? "0.8" : "0.5",
      });
    }
  }
  // Full-year calendar pages: 2020 .. year+9 (rolling) × {full, half 1, half 2,
  // print}. Auto-advances every rebuild so the indexed set never freezes.
  for (let cy = 2020; cy <= year + 9; cy++) {
    const cur = cy === year;
    entries.push({
      path: `/kalenteri-${cy}`,
      changefreq: cur ? "weekly" : "yearly",
      priority: cur ? "0.7" : "0.5",
    });
    entries.push({ path: `/kalenteri-${cy}-alkuvuosi`, changefreq: "yearly", priority: "0.3" });
    entries.push({ path: `/kalenteri-${cy}-loppuvuosi`, changefreq: "yearly", priority: "0.3" });
    entries.push({
      path: `/tulostettava-kalenteri-${cy}`,
      changefreq: "yearly",
      priority: "0.3",
    });
  }

  return entries;
}

// Resolve any route to its meta for prerendering: static pages from routeMeta,
// the homepage with the live current-week title/description, or a generated
// dynamic page (week/month/year/print). Returns null for routes not prerendered.
export function metaFor(url) {
  if (url === "/") return { ...routeMeta["/"], ...homeMeta(new Date()) };
  if (url === PARITY_PATH) return { ...routeMeta[url], ...parityMeta(new Date()) };
  if (url === "/kuinka-monta-viikkoa-vuodessa")
    return { ...routeMeta[url], ...weeksInYearMeta(new Date()) };
  if (url === "/kuinka-monta-viikkoa-kuukaudessa")
    return { ...routeMeta[url], ...weeksInMonthMeta(new Date()) };
  if (url === "/miksi-vuodessa-on-53-viikkoa")
    return { ...routeMeta[url], ...fiftyThreeWeeksMeta(new Date()) };
  if (url === "/kuinka-monta-paivaa-vuodessa")
    return { ...routeMeta[url], ...daysInYearMeta(new Date()) };
  if (url === "/kuinka-monta-tyopaivaa-vuodessa")
    return { ...routeMeta[url], ...workdaysInYearMeta(new Date()) };
  if (url === "/kuinka-monta-tyopaivaa-kuukaudessa")
    return { ...routeMeta[url], ...workdaysInMonthMeta(new Date()) };
  if (url === "/kuinka-monta-tyotuntia-vuodessa")
    return { ...routeMeta[url], ...workhoursInYearMeta(new Date()) };
  if (url === "/kuinka-monta-tyotuntia-kuukaudessa")
    return { ...routeMeta[url], ...workhoursInMonthMeta(new Date()) };
  if (url === "/kuinka-monta-arkipaivaa-kuukaudessa")
    return { ...routeMeta[url], ...weekdaysInMonthMeta(new Date()) };
  if (url === "/kuinka-monta-viikkoa-vuosiloma-on")
    return { ...routeMeta[url], ...vacationWeeksMeta() };
  if (url === "/kuinka-monta-viikkoa-lukuvuodessa")
    return { ...routeMeta[url], ...schoolWeeksMeta(new Date()) };
  if (url === "/kuinka-monta-viikkoa-kvartaalissa")
    return { ...routeMeta[url], ...weeksInQuarterMeta() };
  if (url === "/kuinka-monta-viikkoa-jaljella")
    return { ...routeMeta[url], ...weeksRemainingMeta(new Date()) };
  if (url === "/kuinka-monta-viikonloppua-vuodessa")
    return { ...routeMeta[url], ...weekendsInYearMeta(new Date()) };
  if (url === "/kuinka-monta-viikkoa-on-100-paivaa")
    return { ...routeMeta[url], ...hundredDaysWeeksMeta() };
  if (url === "/kuinka-monta-tuntia-vuodessa")
    return { ...routeMeta[url], ...hoursInYearMeta() };
  if (url === "/mika-kuukausi-nyt") return { ...routeMeta[url], ...currentMonthMeta() };
  if (url === "/mika-vuosi-nyt") return { ...routeMeta[url], ...currentYearMeta() };
  if (routeMeta[url]) return routeMeta[url];
  let m;
  if ((m = url.match(/^\/data\/(week|month|year|holiday|working-days)$/)))
    return datasetPageMeta(m[1]);
  if (url === "/nimipaivat/tanaan") return todayNameDayMeta();
  if ((m = url.match(/^\/nimipaiva\/([a-z0-9-]+)$/))) return nameDayNameMeta(m[1]);
  if ((m = url.match(/^\/nimipaivat\/(\d{2}-\d{2})$/))) return nameDayDateMeta(m[1]);
  if ((m = url.match(/^\/viikko-(\d+)-(\d+)$/))) return weekMeta(+m[1], +m[2]);
  if ((m = url.match(/^\/kuukausi-(\d+)-(\d+)$/))) return monthMeta(+m[1], +m[2]);
  if ((m = url.match(/^\/q([1-4])-(\d+)$/))) return quarterMeta(+m[1], +m[2]);
  if ((m = url.match(/^\/vuosi-(\d+)$/))) return yearMeta(+m[1]);
  if ((m = url.match(/^\/tulosta-(\d+)$/))) return printMeta(+m[1]);
  if ((m = url.match(/^\/pyhapaivat-(\d+)$/))) return holidaysMeta(+m[1]);
  if ((m = url.match(/^\/liputuspaivat-(\d+)$/))) return flagDaysMeta(+m[1]);
  if ((m = url.match(/^\/pyhat-(\d+)\/([a-z0-9-]+)$/)))
    return holidayPageMeta(+m[1], m[2]);
  if ((m = url.match(/^\/tyopaivat-(\d+)$/))) return workingDaysMeta(+m[1]);
  if ((m = url.match(/^\/tyopaivat-([a-z]+)-(\d+)$/))) {
    const mi = M_SLUG.indexOf(m[1]);
    return mi === -1 ? null : monthlyWorkingDaysMeta(mi + 1, +m[2]);
  }
  if ((m = url.match(/^\/koululomat-(\d+)$/))) return schoolHolidayMeta(+m[1]);
  if ((m = url.match(/^\/palkkapaivat-(\d{4})$/))) return paydayMeta(+m[1]);
  if ((m = url.match(/^\/kelan-maksupaivat-(\d{4})$/))) return kelaPaymentMeta(+m[1]);
  if ((m = url.match(/^\/elakkeen-maksupaivat-(\d{4})$/))) return pensionPaymentMeta(+m[1]);
  if ((m = url.slice(1).match(OBSERVANCE_SLUG_RE))) return observanceMeta(m[1], +m[2]);
  if ((m = url.match(/^\/kuun-vaiheet-(\d{4})$/))) return moonMeta(+m[1]);
  if ((m = url.match(/^\/kesaaika-(\d{4})$/))) return dstMeta(+m[1]);
  if ((m = url.match(/^\/itsenaisyyspaiva-(\d{4})$/))) return itsenaisyyspaivaMeta(+m[1]);
  if ((m = url.match(/^\/joulu-(\d{4})$/))) return christmasMeta(+m[1]);
  if ((m = url.match(/^\/joululoma-(\d{4})$/))) return christmasBreakMeta(+m[1]);
  if ((m = url.match(/^\/uusi-vuosi-(\d{4})$/))) return newYearMeta(+m[1]);
  if ((m = url.match(/^\/loppiainen-(\d{4})$/))) return epiphanyMeta(+m[1]);
  if ((m = url.match(/^\/kalenteri-(\d+)-(alkuvuosi|loppuvuosi)$/)))
    return calendarMeta(+m[1], m[2] === "alkuvuosi" ? 1 : 2, false);
  if ((m = url.match(/^\/kalenteri-(\d+)$/))) return calendarMeta(+m[1], null, false);
  if ((m = url.match(/^\/tulostettava-kalenteri-(\d+)$/)))
    return calendarMeta(+m[1], null, true);
  return null;
}

// Ordered breadcrumb trail for a route (home is position 1). Powers the
// BreadcrumbList JSON-LD and mirrors the visible "Etusivu / …" breadcrumb on
// each page, including the 3-level trails on week/month pages.
// The name-day hub is a real destination only once the almanac is complete.
// Until then NameDayName/NameDaysDate render "Nimipäivät" as plain text, so the
// trail must carry no path either: a BreadcrumbList that links a level the page
// shows as text contradicts the rendered breadcrumb Google is asked to match.
function nameDayHubCrumb() {
  return CALENDAR_META.complete
    ? { name: "Nimipäivät", path: "/nimipaivat/tanaan" }
    : { name: "Nimipäivät" };
}

export function breadcrumbTrail(url) {
  const home = { name: "Etusivu", path: "/" };
  if (routeMeta[url] && routeMeta[url].breadcrumb) {
    const parent = routeMeta[url].breadcrumbParent;
    return parent
      ? [home, parent, { name: routeMeta[url].breadcrumb, path: url }]
      : [home, { name: routeMeta[url].breadcrumb, path: url }];
  }
  let m;
  if ((m = url.match(/^\/data\/(week|month|year|holiday|working-days)$/))) {
    const p = DATASET_PAGES[m[1]];
    return [
      home,
      { name: "Avoin data", path: "/avoin-data" },
      { name: p.title, path: url },
    ];
  }
  if (url === "/nimipaivat/tanaan") {
    return [home, { name: "Nimipäivä tänään", path: url }];
  }
  if ((m = url.match(/^\/nimipaiva\/([a-z0-9-]+)$/))) {
    const page = nameDayNamePage(m[1]);
    if (!page) return null;
    return [home, nameDayHubCrumb(), { name: page.name, path: url }];
  }
  if ((m = url.match(/^\/nimipaivat\/(\d{2}-\d{2})$/))) {
    const page = nameDayDatePage(m[1]);
    if (!page) return null;
    return [home, nameDayHubCrumb(), { name: fmtFullFi(page.date), path: url }];
  }
  if ((m = url.match(/^\/vuosi-(\d+)$/))) {
    return [home, { name: `Viikot ${m[1]}`, path: url }];
  }
  if ((m = url.match(/^\/viikko-(\d+)-(\d+)$/))) {
    return [
      home,
      { name: `Viikot ${m[2]}`, path: `/vuosi-${m[2]}` },
      { name: `Viikko ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/kuukausi-(\d+)-(\d+)$/))) {
    return [
      home,
      { name: `Viikot ${m[2]}`, path: `/vuosi-${m[2]}` },
      { name: M_FULL[+m[1] - 1], path: url },
    ];
  }
  if ((m = url.match(/^\/q([1-4])-(\d+)$/))) {
    return [
      home,
      { name: `Viikot ${m[2]}`, path: `/vuosi-${m[2]}` },
      { name: `Q${m[1]} ${m[2]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/tulosta-(\d+)$/))) {
    return [
      home,
      { name: `Kalenteri ${m[1]}`, path: `/kalenteri-${m[1]}` },
      { name: `Tulostettava viikkolista ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/pyhapaivat-(\d+)$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Pyhäpäivät ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/liputuspaivat-(\d+)$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Liputuspäivät ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/pyhat-(\d+)\/([a-z0-9-]+)$/))) {
    const page = holidayPageFor(+m[1], m[2]);
    if (!page) return null;
    return [
      home,
      { name: `Pyhäpäivät ${m[1]}`, path: `/pyhapaivat-${m[1]}` },
      { name: page.displayName, path: url },
    ];
  }
  if ((m = url.match(/^\/tyopaivat-(\d+)$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Työpäivät ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/tyopaivat-([a-z]+)-(\d+)$/))) {
    const mi = M_SLUG.indexOf(m[1]);
    if (mi === -1) return null;
    return [
      home,
      { name: `Viikot ${m[2]}`, path: `/vuosi-${m[2]}` },
      { name: `Työpäivät ${m[2]}`, path: `/tyopaivat-${m[2]}` },
      { name: M_FULL[mi], path: url },
    ];
  }
  if ((m = url.match(/^\/palkkapaivat-(\d{4})$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Palkkapäivät ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/kelan-maksupaivat-(\d{4})$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Kelan maksupäivät ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/elakkeen-maksupaivat-(\d{4})$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Eläkkeen maksupäivät ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/kuun-vaiheet-(\d{4})$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Kuun vaiheet ${m[1]}`, path: url },
    ];
  }
  if ((m = url.slice(1).match(OBSERVANCE_SLUG_RE))) {
    const page = observancePage(m[1], +m[2]);
    return [
      home,
      { name: `Viikot ${m[2]}`, path: `/vuosi-${m[2]}` },
      { name: `${page.name} ${m[2]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/kesaaika-(\d{4})$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Kesäaika ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/itsenaisyyspaiva-(\d{4})$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Itsenäisyyspäivä ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/joulu-(\d{4})$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Joulu ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/joululoma-(\d{4})$/))) {
    return [
      home,
      { name: `Koululomat ${m[1]}`, path: `/koululomat-${m[1]}` },
      { name: `Joululoma ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/uusi-vuosi-(\d{4})$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Uusi vuosi ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/loppiainen-(\d{4})$/))) {
    return [
      home,
      { name: `Viikot ${m[1]}`, path: `/vuosi-${m[1]}` },
      { name: `Loppiainen ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/koululomat-(\d+)$/))) {
    const page = schoolHolidayPage(+m[1]);
    if (!page) return null;
    return [home, { name: `Koululomat ${m[1]}`, path: url }];
  }
  if ((m = url.match(/^\/kalenteri-(\d+)(?:-(alkuvuosi|loppuvuosi))?$/))) {
    if (!m[2]) return [home, { name: `Kalenteri ${m[1]}`, path: url }];
    const halfLabel = m[2] === "alkuvuosi" ? "1. vuosipuolisko" : "2. vuosipuolisko";
    return [
      home,
      { name: `Kalenteri ${m[1]}`, path: `/kalenteri-${m[1]}` },
      { name: `${halfLabel} ${m[1]}`, path: url },
    ];
  }
  if ((m = url.match(/^\/tulostettava-kalenteri-(\d+)$/))) {
    return [
      home,
      { name: `Kalenteri ${m[1]}`, path: `/kalenteri-${m[1]}` },
      { name: `Tulostettava kalenteri ${m[1]}`, path: url },
    ];
  }
  return null;
}

// Shared by download links, schema, PDF alternates and generated assets.
export const templatePdfPath = (template, year) => templateAssetPath(template, year, "pdf");
