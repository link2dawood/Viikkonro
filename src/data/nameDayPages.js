import {
  dateFromDayKey,
  fmtFullFi,
  fmtShortFi,
  helsinkiDayKey,
  isoWeek,
  isoYear,
  WD_ESSIVE,
} from "../components/dateUtils.js";
import {
  dateFromNameDayKey,
  nameDayForSlug,
  nameDaysForDateKey,
} from "./nameDays.js";

const NAME_GENITIVES = {
  Aapeli: "Aapelin",
  Elmer: "Elmerin",
  Elmeri: "Elmerin",
};

// The Helsinki calendar day of `now`.
//
// `now` may be an instant (`new Date()`) or a day-Date already produced by
// `useToday()` / `dateFromDayKey()`. That distinction matters: a day-Date sits
// at *local* midnight, so re-reading it through Intl in Europe/Helsinki used to
// land on the previous day for every visitor east of Helsinki, and this page
// then printed yesterday. `helsinkiDayKey()` honours the `__helsinkiDayKey` tag
// those Dates carry, which makes the conversion idempotent for both inputs.
export function todayInFinland(now = new Date()) {
  return dateFromDayKey(helsinkiDayKey(now));
}

export function dateKeyFor(date) {
  return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// The next time a calendar date comes round, counted from `today`. A page that
// answers "when is X's name day" has to point at the coming occurrence: before
// this, the pages kept rendering the current calendar year, so from 3 January
// onwards /nimipaiva/aapeli advertised a date that had already passed.
// The loop covers 29.2., which only exists in a leap year.
function nextOccurrence(dateKey, today) {
  for (let offset = 0; offset <= 8; offset += 1) {
    const candidate = dateFromNameDayKey(dateKey, today.getFullYear() + offset);
    if (candidate && candidate >= today) return candidate;
  }
  return null;
}

export function nameDayNamePage(slug, now = new Date()) {
  const record = nameDayForSlug(slug);
  if (!record) return null;
  const today = todayInFinland(now);
  const dates = record.dateKeys
    .map((dateKey) => nextOccurrence(dateKey, today))
    .filter(Boolean)
    .sort((a, b) => a - b);
  if (dates.length === 0) return null;
  return {
    ...record,
    genitive: NAME_GENITIVES[record.name] ?? `${record.name}-nimen`,
    year: dates[0].getFullYear(),
    dates,
    path: `/nimipaiva/${record.slug}`,
  };
}

export function nameDayDatePage(dateKey, now = new Date()) {
  const date = nextOccurrence(dateKey, todayInFinland(now));
  const names = nameDaysForDateKey(dateKey);
  if (!date || names.length === 0) return null;
  const year = date.getFullYear();
  return {
    dateKey,
    date,
    year,
    names,
    week: isoWeek(date),
    weekYear: isoYear(date),
    weekdayEssive: WD_ESSIVE[date.getDay()],
    path: `/nimipaivat/${dateKey}`,
  };
}

export function todayNameDayPage(now = new Date()) {
  const date = todayInFinland(now);
  const dateKey = dateKeyFor(date);
  const names = nameDaysForDateKey(dateKey);
  return {
    date,
    dateKey,
    names,
    available: names.length > 0,
    week: isoWeek(date),
    weekYear: isoYear(date),
    weekdayEssive: WD_ESSIVE[date.getDay()],
    path: "/nimipaivat/tanaan",
  };
}

function fitDescription(description) {
  return description.length > 158
    ? description.replace(" sekä nimien omat nimipäiväsivut", "")
    : description;
}

export function nameDayNameMeta(slug, now = new Date()) {
  const page = nameDayNamePage(slug, now);
  if (!page) return null;
  const first = page.dates[0];
  const qualifier = page.name === "Aapeli" ? "" : ` (${page.name})`;
  return {
    title: `${page.genitive} nimipäivä${qualifier}: ${fmtShortFi(first)} | Viikko Nro`,
    description: `Katso, milloin ${page.name} viettää nimipäivää. Nimipäivä on ${fmtFullFi(first)}. Tarkista päivämäärä, viikonpäivä ja kalenteriviikko sekä saman päivän muut nimet.`,
  };
}

export function nameDayDateMeta(dateKey, now = new Date()) {
  const page = nameDayDatePage(dateKey, now);
  if (!page) return null;
  return {
    title: `Nimipäivät ${fmtShortFi(page.date)}: ${page.names.join(", ")} | Viikko Nro`,
    description: fitDescription(
      `Katso päivän ${fmtFullFi(page.date)} nimipäivät: ${page.names.join(", ")}. Päivä on ${page.weekdayEssive} ja kuuluu viikkoon ${page.week}. Avaa päivän tiedot sekä nimien omat nimipäiväsivut.`,
    ),
  };
}

export function todayNameDayMeta(now = new Date()) {
  const page = todayNameDayPage(now);
  const names = page.names.join(", ");
  return {
    title: `Nimipäivä tänään: ${fmtShortFi(page.date)} | Viikko Nro`,
    description: page.available
      ? fitDescription(`Katso nimipäivä tänään ${fmtFullFi(page.date)}: ${names}. Tänään on ${page.weekdayEssive} ja viikko ${page.week}. Avaa päivän tiedot sekä nimien omat nimipäiväsivut.`)
      : `Päivälle ${fmtFullFi(page.date)} ei ole julkaistu nimipäivätietoa Viikko Nron varmennetussa aineistossa. Tarkista päivän viikonpäivä ja viikkonumero.`,
    // The almanac is a partial seed (see nameDays.js), so on most days this
    // page can only say "no verified data". llms.txt has always told crawlers
    // the page "is indexable only when today's date has verified data"; this
    // makes the code honour that claim. Registered in docs/noindex.md
    // (user-approved 2026-11-29). Omitted when the day *does* have data, so
    // those days keep the site-wide DEFAULT_ROBOTS via robotsFor(). The page
    // becomes permanently indexable by itself once a licensed almanac lands.
    ...(page.available ? {} : { robots: "noindex, follow" }),
  };
}

export function nameDayFaqs(page, type) {
  if (type === "name") {
    const date = page.dates[0];
    return [
      { q: `${page.genitive} nimipäivä yhdellä lauseella?`, a: `${page.genitive} nimipäivää vietetään ${fmtFullFi(date)}.` },
      { q: `Milloin ${page.genitive} nimipäivä on?`, a: `${page.genitive} nimipäivä on ${fmtFullFi(date)}.` },
      { q: `Mikä viikonpäivä ${page.genitive} nimipäivä on vuonna ${page.year}?`, a: `Vuonna ${page.year} nimipäivä on ${WD_ESSIVE[date.getDay()]}.` },
      { q: `Mille viikolle ${page.genitive} nimipäivä osuu vuonna ${page.year}?`, a: `Päivä kuuluu viikkoon ${isoWeek(date)} vuonna ${isoYear(date)}.` },
    ];
  }
  if (type === "today") {
    const answer = page.available
      ? `Tänään ${fmtFullFi(page.date)} nimipäivää ${page.names.length === 1 ? "viettää" : "viettävät"} ${page.names.join(", ")}.`
      : `Päivälle ${fmtFullFi(page.date)} ei ole julkaistu nimipäivätietoa Viikko Nron varmennetussa aineistossa.`;
    return [
      { q: "Nimipäivä tänään yhdellä lauseella?", a: answer },
      { q: "Mikä päivä tänään on?", a: `Tänään on ${page.weekdayEssive} ${fmtFullFi(page.date)}.` },
      { q: "Mille viikolle tämä päivä kuuluu?", a: `Päivä kuuluu viikkoon ${page.week} vuonna ${page.weekYear}.` },
      { q: "Miten päivän nimipäivät määräytyvät?", a: "Nimipäivät määräytyvät kalenteripäivän mukaan ja toistuvat samana päivänä joka vuosi." },
    ];
  }
  return [
    { q: `Päivän ${fmtFullFi(page.date)} nimipäivät yhdellä lauseella?`, a: `Nimipäivää viettävät ${page.names.join(", ")}.` },
    { q: `Keillä on nimipäivä ${fmtFullFi(page.date)}?`, a: `Nimipäivää viettävät ${page.names.join(", ")}.` },
    { q: `Mikä viikonpäivä ${fmtFullFi(page.date)} on?`, a: `Päivä on ${page.weekdayEssive}.` },
    { q: `Mille viikolle ${fmtFullFi(page.date)} osuu?`, a: `Päivä kuuluu viikkoon ${page.week} vuonna ${page.weekYear}.` },
  ];
}
