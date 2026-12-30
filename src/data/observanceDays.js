// Content data for the observance-day pages: /isanpaiva-{year},
// /aitienpaiva-{year}, /ystavanpaiva-{year}, /laskiainen-{year} and
// /adventti-{year}. These are widely observed days that are NOT public
// holidays, so they are deliberately a separate family from the
// /pyhat-{year}/{slug} holiday pages. Plain .js so prerender.js can import it.
//
// Facts checked 2026-09-28:
// - Date rules, almanac history and the adventti/laskiainen wording:
//   almanakka.helsinki.fi/fi/liputus-ja-juhlapaivat (University of Helsinki
//   almanac office, the body that edits the Finnish almanac).
// - Isänpäivä became an official flag day when the Government amended the
//   flag-day decree (383/1978) on 14.3.2019; äitienpäivä already was one
//   (valtioneuvosto.fi press release "Isänpäivän liputus virallistetaan
//   asetuksella").
// - Laskiaissunnuntai is seven weeks (49 days) before Easter Sunday; checked
//   against the published 2026 dates 15.2. (sunnuntai) and 17.2. (tiistai).
// - Isänpäivä, checked 2026-12-29: almanac since 1987 and official flag day
//   since 2019 on the same almanac page. The United States keeps Father's Day
//   on the third Sunday of June (36 U.S.C. 109).
// Every date below is computed; nothing is typed in per year.
import {
  fmtFullFi,
  fmtWeekdayDayMonthFi as wdm,
  isoWeek,
  isoYear,
  M_GENITIVE,
  PRERENDER_MAX_YEAR,
  PRERENDER_MIN_YEAR,
  WD,
  WD_ESSIVE,
} from "../components/dateUtils.js";
import { easterSunday, getLiputuspaivat } from "./juhlapaivat.js";
import { formatHelsinkiTime, sunTimesForDate } from "./sunTimes.js";

export const ALMANAC_URL = "https://almanakka.helsinki.fi/fi/liputus-ja-juhlapaivat/";
export const FACTS_CHECKED = "28.9.2026";

const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);

// nth Sunday of a month (month0 is 0-based).
function nthSunday(year, month0, n) {
  const first = new Date(year, month0, 1);
  return new Date(year, month0, 1 + ((7 - first.getDay()) % 7) + (n - 1) * 7);
}

// The single Saturday of 31.10.-6.11. (pyhäinpäivä), same rule as holidays.js.
function allSaintsDay(year) {
  for (let d = 0; d < 7; d++) {
    const date = new Date(year, 9, 31 + d);
    if (date.getDay() === 6) return date;
  }
  return null;
}

// 1. adventtisunnuntai: the Sunday of 27.11.-3.12. (almanakka.helsinki.fi).
function firstAdvent(year) {
  for (let d = 0; d < 7; d++) {
    const date = new Date(year, 10, 27 + d);
    if (date.getDay() === 0) return date;
  }
  return null;
}

function joinFi(parts) {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} ja ${parts[parts.length - 1]}`;
}
const daysBetween =(a, b) => Math.round((b - a) / 86400000);
const whenFi = (d) => `${WD_ESSIVE[d.getDay()]} ${fmtFullFi(d)}`;

// One record per page family. `date(year)` is the headline date; `extra`
// dates are shown alongside it (laskiaistiistai, the other advent Sundays).
export const OBSERVANCES = [
  {
    slug: "isanpaiva",
    name: "Isänpäivä",
    genitive: "isänpäivän",
    illative: "isänpäivään",
    isFlagDay: true,
    date: (y) => nthSunday(y, 10, 2),
    rule: "Isänpäivää vietetään marraskuun toisena sunnuntaina, joten se osuu aina 8. ja 14. marraskuuta välille.",
    flagDay: "Isänpäivä on virallinen liputuspäivä. Almanakassa se on ollut vuodesta 1987 vakiintuneena liputuspäivänä, ja valtioneuvosto muutti sen viralliseksi liputuspäiväksi vuonna 2019.",
    // Same rule as FLAG_TIMES in flagDayPages.js. In November the sun sets well
    // before 21, so the answer gives that day's own sunset instead of the cap.
    flagTimes: (date) => `Lippu nostetaan salkoon kello 8 ja lasketaan auringon laskiessa. Helsingissä aurinko laskee ${fmtFullFi(date)} kello ${formatHelsinkiTime(sunTimesForDate(date).sunset)}, muualla Suomessa eri aikaan.`,
    sameAs: ["https://fi.wikipedia.org/wiki/Is%C3%A4np%C3%A4iv%C3%A4", "https://www.wikidata.org/wiki/Q134847"],
    history: "Isänpäivä on ollut suomalaisessa almanakassa vuodesta 1987. Vuodesta 2019 alkaen isänpäivän liputus on ollut yhtä virallista kuin äitienpäivän.",
  },
  {
    slug: "aitienpaiva",
    name: "Äitienpäivä",
    genitive: "äitienpäivän",
    illative: "äitienpäivään",
    isFlagDay: true,
    date: (y) => nthSunday(y, 4, 2),
    rule: "Äitienpäivää vietetään toukokuun toisena sunnuntaina, joten se osuu aina 8. ja 14. toukokuuta välille.",
    flagDay: "Äitienpäivä on virallinen liputuspäivä, jolloin Suomen lippu nostetaan salkoon.",
    // Same rule as FLAG_TIMES in flagDayPages.js.
    flagTimes: () => "Lippu nostetaan salkoon kello 8 ja lasketaan auringon laskiessa, viimeistään kello 21.",
    sameAs: ["https://fi.wikipedia.org/wiki/%C3%84itienp%C3%A4iv%C3%A4", "https://www.wikidata.org/wiki/Q47502"],
    history: "Suomessa äitienpäivää on juhlittu 1910-luvulta lähtien, ja kalenteriin se on merkitty vuodesta 1947.",
  },
  {
    slug: "ystavanpaiva",
    name: "Ystävänpäivä",
    genitive: "ystävänpäivän",
    illative: "ystävänpäivään",
    date: (y) => new Date(y, 1, 14),
    rule: "Ystävänpäivää vietetään joka vuosi 14. helmikuuta, joten päivämäärä ei muutu, vain viikonpäivä vaihtuu.",
    flagDay: "Ystävänpäivä ei ole liputuspäivä eikä virallinen vapaapäivä.",
    history: "Suomalaisissa kalentereissa ystävänpäivä on ollut vuodesta 1996. Almanakkatoimiston mukaan se on sekä rakastavaisten että ystävyyden päivä.",
  },
  {
    slug: "laskiainen",
    name: "Laskiainen",
    dayLabel: "Laskiaissunnuntai",
    genitive: "laskiaisen",
    illative: "laskiaiseen",
    date: (y) => addDays(easterSunday(y), -49),
    extrasHeading: "Laskiaissunnuntai ja laskiaistiistai",
    extra: (y) => [{ label: "Laskiaistiistai", date: addDays(easterSunday(y), -47) }],
    rule: "Laskiaissunnuntai on seitsemän viikkoa ennen pääsiäissunnuntaita, ja laskiaistiistai on sitä seuraava tiistai. Koska pääsiäinen vaihtelee, laskiainen osuu vuodesta riippuen helmi- tai maaliskuulle.",
    flagDay: "Laskiainen ei ole liputuspäivä eikä virallinen vapaapäivä.",
    history: "Laskiainen on paastonajan alkajaisjuhla. Laskiaistiistai on laskiaissunnuntain jälkeinen tiistai, jolloin paasto varsinaisesti alkaa.",
  },
  {
    slug: "adventti",
    name: "1. adventti",
    genitive: "1. adventin",
    illative: "1. adventtiin",
    date: (y) => firstAdvent(y),
    extrasHeading: "Kaikki adventtisunnuntait",
    extra: (y) => [2, 3, 4].map((n) => ({ label: `${n}. adventti`, date: addDays(firstAdvent(y), (n - 1) * 7) })),
    rule: "Ensimmäinen adventtisunnuntai on 27.11. ja 3.12. välinen sunnuntai. Toinen, kolmas ja neljäs adventti ovat sitä seuraavat sunnuntait ennen joulua.",
    flagDay: "Adventtisunnuntait eivät ole liputuspäiviä eivätkä virallisia vapaapäiviä, mutta ne ovat kirkkovuoden juhlapyhiä.",
    history: "Evankelis-luterilaisen kirkon kirkkovuosi alkaa ensimmäisenä adventtisunnuntaina, ja adventti on joulun odotuksen aikaa.",
  },
];

const BY_SLUG = new Map(OBSERVANCES.map((o) => [o.slug, o]));

export const observancePath = (slug, year) => `/${slug}-${year}`;
export const OBSERVANCE_SLUG_RE = new RegExp(`^(${OBSERVANCES.map((o) => o.slug).join("|")})-(\\d{4})$`);

const inRange = (y) => y >= PRERENDER_MIN_YEAR && y <= PRERENDER_MAX_YEAR;

// Link target for a flag-day name that has its own observance page, or null.
export function observancePathForFlagDay(name, year) {
  if (name === "Itsenäisyyspäivä" && inRange(year)) return `/itsenaisyyspaiva-${year}`;
  const slug = { Isänpäivä: "isanpaiva", Äitienpäivä: "aitienpaiva" }[name];
  return slug && inRange(year) ? observancePath(slug, year) : null;
}

export function observancePage(slug, year) {
  const def = BY_SLUG.get(slug);
  const y = Number(year);
  if (!def || !Number.isInteger(y)) return null;
  const date = def.date(y);
  return {
    ...def,
    flagTimes: def.flagTimes?.(date),
    year: y,
    date,
    extras: def.extra ? def.extra(y) : [],
    weekday: WD[date.getDay()],
    weekdayEssive: WD_ESSIVE[date.getDay()],
    week: isoWeek(date),
    weekYear: isoYear(date),
    month: date.getMonth() + 1,
    path: observancePath(slug, y),
    weekPath: `/viikko-${isoWeek(date)}-${isoYear(date)}`,
    monthPath: `/kuukausi-${date.getMonth() + 1}-${y}`,
    monthLabel: `${M_GENITIVE[date.getMonth()]} ${y} viikot`,
  };
}

// The day-off verdict for the shared event template. None of these days is a
// statutory holiday in Finland, so the verdict is always "ei virallinen
// vapaapäivä"; `detail` reuses the exact `flagDay` sentence the matching FAQ
// answer already states, so the two cannot drift. Days that always land on a
// Sunday get that noted, because for most people the day is free regardless.
export function observanceDayOff(page) {
  const lower = page.name.charAt(0).toLowerCase() + page.name.slice(1);
  const sunday = page.date.getDay() === 0;
  return {
    question: `Onko ${lower} ${page.year} vapaapäivä?`,
    verdict: sunday
      ? "Ei virallinen vapaapäivä, mutta osuu sunnuntaille"
      : "Ei virallinen vapaapäivä",
    detail: `${page.flagDay}${sunday ? " Päivä osuu sunnuntaille, joten se on useimmille jo viikonloppuvapaa." : ""}`,
  };
}

// The same day in the following years, for the "tulevina vuosina" table.
export function upcomingYears(slug, year, count = 6) {
  return Array.from({ length: count }, (_, i) => year + i)
    .filter(inRange)
    .map((y) => observancePage(slug, y));
}

// Facts that only this day has, computed for this year. Each entry is one
// sentence (plus an optional internal link) for the "Hyvä tietää" section.
export function observanceHighlights(page) {
  const y = page.year;
  const out = [];
  if (page.slug === "isanpaiva") {
    const allSaints = allSaintsDay(y);
    out.push({
      text: `Isänpäivä on aina kahdeksan päivää pyhäinpäivän jälkeen. Vuonna ${y} pyhäinpäivä on ${whenFi(allSaints)}.`,
      link: { to: `/pyhat-${y}/pyhainpaiva`, label: `Pyhäinpäivä ${y}` },
    });
    const advent = firstAdvent(y);
    out.push({
      text: `Isänpäivästä on ${daysBetween(page.date, advent) / 7} viikkoa ensimmäiseen adventtiin, joka on ${whenFi(advent)}.`,
      link: { to: observancePath("adventti", y), label: `1. adventti ${y}` },
    });
  }
  if (page.slug === "aitienpaiva") {
    const mmdd = `05-${String(page.date.getDate()).padStart(2, "0")}`;
    const shared = (getLiputuspaivat(y).get(mmdd) || []).filter((n) => n !== "Äitienpäivä");
    out.push({
      text: shared.length
        ? `Vuonna ${y} äitienpäivä osuu samalle päivälle kuin ${shared.join(" ja ")}, joten päivänä liputetaan kahden liputuspäivän vuoksi.`
        : `Vuonna ${y} äitienpäivä ei osu samalle päivälle minkään muun liputuspäivän kanssa.`,
      link: { to: `/liputuspaivat-${y}`, label: `Liputuspäivät ${y}` },
    });
    // Helatorstai is 39 days after Easter Sunday, so in some years it opens
    // the same long weekend.
    const ascension = addDays(easterSunday(y), 39);
    if (daysBetween(ascension, page.date) === 3) {
      out.push({
        text: `Vuonna ${y} helatorstai on samalla viikolla, ${whenFi(ascension)}. Jos otat perjantain ${addDays(ascension, 1).getDate()}.${addDays(ascension, 1).getMonth() + 1}. vapaaksi, neljän päivän vapaa päättyy äitienpäivään.`,
        link: { to: `/pyhat-${y}/helatorstai`, label: `Helatorstai ${y}` },
      });
    }
  }
  if (page.slug === "ystavanpaiva") {
    const laskiainen = observancePage("laskiainen", y);
    const gap = daysBetween(page.date, laskiainen.date);
    out.push({
      text:
        gap === 0
          ? `Vuonna ${y} ystävänpäivä ja laskiaissunnuntai osuvat samalle päivälle.`
          : gap > 0
            ? `Vuonna ${y} laskiaissunnuntai on ${gap} päivää ystävänpäivän jälkeen, ${whenFi(laskiainen.date)}.`
            : `Vuonna ${y} laskiaissunnuntai on jo ${-gap} päivää ennen ystävänpäivää, ${whenFi(laskiainen.date)}.`,
      link: { to: laskiainen.path, label: `Laskiainen ${y}` },
    });
  }
  if (page.slug === "laskiainen") {
    const easter = easterSunday(y);
    out.push({
      text: `Vuonna ${y} pääsiäispäivä on ${whenFi(easter)}, joten laskiaissunnuntai on ${whenFi(page.date)} ja laskiaistiistai ${whenFi(page.extras[0].date)}.`,
      link: { to: `/pyhat-${y}/paasiaispaiva`, label: `Pääsiäinen ${y}` },
    });
  }
  if (page.slug === "adventti") {
    const christmasEve = new Date(y, 11, 24);
    const fourth = page.extras[2].date;
    const second = page.extras[0].date;
    if (second.getDate() === 6 && second.getMonth() === 11) {
      out.push({
        text: `Vuonna ${y} toinen adventti osuu samalle päivälle itsenäisyyspäivän kanssa, sunnuntaina 6.12.`,
        link: { to: `/itsenaisyyspaiva-${y}`, label: `Itsenäisyyspäivä ${y}` },
      });
    }
    out.push({
      text: `Ensimmäisestä adventista on ${daysBetween(page.date, christmasEve)} päivää jouluaattoon. Neljäs adventti on ${whenFi(fourth)}, ${daysBetween(fourth, christmasEve) === 0 ? "samana päivänä kuin jouluaatto" : `${daysBetween(fourth, christmasEve)} päivää ennen jouluaattoa`}.`,
      link: { to: "/kuinka-monta-paivaa-jouluun", label: "Kuinka monta päivää jouluun" },
    });
  }
  return out;
}

// Well-known customs of each day, one paragraph for the "Perinteet" section.
export const TRADITIONS = {
  isanpaiva:
    "Isänpäivänä muistetaan isiä, isoisiä ja muita isähahmoja esimerkiksi korteilla, lahjoilla, sänkyyn tuodulla aamiaisella tai yhteisillä kakkukahveilla. Monelle tärkeintä on yhdessä vietetty aika. Päiväkodeissa ja kouluissa lapset askartelevat isänpäiväkortteja usein jo edeltävällä viikolla.",
  aitienpaiva:
    "Äitienpäivänä äideille ja isoäideille viedään kukkia ja kortteja, ja perhe valmistaa usein aamiaisen sänkyyn tai kakkukahvit. Edesmenneitä äitejä saatetaan muistaa käymällä hautausmaalla. Perinteinen äitienpäivän kukka on valkovuokko, jota lapset ovat keränneet kevään ensimmäisistä kukista.",
  ystavanpaiva:
    "Ystävänpäivänä lähetetään kortteja, viestejä ja pieniä lahjoja ystäville, ei vain puolisolle. Kouluissa ja työpaikoilla päivää vietetään usein pienillä yhteisillä hetkillä.",
  laskiainen:
    "Laskiaisen tunnetuimpia perinteitä ovat mäenlasku, laskiaispullat ja hernekeitto. Vanhan kansanperinteen mukaan pitkä mäenlasku laskiaisena ennusti pitkiä pellavia seuraavana kesänä.",
  adventti:
    "Ensimmäisenä adventtisunnuntaina kirkoissa lauletaan perinteisesti Hoosianna-hymniä, ja kotona sytytetään ensimmäinen neljästä adventtikynttilästä. Jokaisena adventtisunnuntaina sytytetään yksi kynttilä lisää, kunnes neljäntenä adventtina kaikki palavat.",
};

const LOOKAHEAD = 40;

// Calendar facts computed over the coming years, for the "... kalenterissa"
// section: when the day next hits its earliest and latest possible date, or
// (for the fixed-date ystävänpäivä) which coming years put it on a weekend.
export function calendarFacts(page) {
  const y = page.year;
  const def = BY_SLUG.get(page.slug);
  const lower = page.name.charAt(0).toLowerCase() + page.name.slice(1);
  const day = page.dayLabel ?? page.name;
  const years = Array.from({ length: LOOKAHEAD }, (_, i) => y + 1 + i).map((yy) => ({
    year: yy,
    date: def.date(yy),
  }));
  const md = (d) => d.getMonth() * 100 + d.getDate();

  if (page.slug === "ystavanpaiva") {
    const weekend = years.filter((r) => [0, 6].includes(r.date.getDay())).slice(0, 4);
    return [
      `${day} on joka vuosi 14. helmikuuta, mutta viikonpäivä vaihtuu. Vuonna ${y} se on ${page.weekdayEssive}.`,
      `Seuraavan kerran ystävänpäivä osuu viikonloppuun vuosina ${joinFi(weekend.map((r) => `${r.year} (${WD[r.date.getDay()].toLowerCase()})`))}.`,
    ];
  }

  // Extremes over the coming years only, so "next" always exists.
  const minMd = Math.min(...years.map((r) => md(r.date)));
  const maxMd = Math.max(...years.map((r) => md(r.date)));
  const nextMin = years.find((r) => md(r.date) === minMd);
  const nextMax = years.find((r) => md(r.date) === maxMd);
  const fmtMd = (d) => fmtFullFi(d).replace(/ \d{4}$/, "");
  const facts = [];
  // The Sunday-rule days cycle through all seven possible dates within a few
  // years, so the future range is also the full possible range.
  if (page.slug !== "laskiainen") {
    if (md(page.date) <= minMd) facts.push(`Vuonna ${y} ${lower} on aikaisimmassa mahdollisessa päivässään, ${fmtMd(page.date)}.`);
    else if (md(page.date) >= maxMd) facts.push(`Vuonna ${y} ${lower} on myöhäisimmässä mahdollisessa päivässään, ${fmtMd(page.date)}.`);
  }
  if (page.slug === "laskiainen") {
    facts.push(
      `Seuraavien ${LOOKAHEAD} vuoden aikana laskiaissunnuntai on aikaisimmillaan ${fmtMd(nextMin.date)} vuonna ${nextMin.year} ja myöhäisimmillään ${fmtMd(nextMax.date)} vuonna ${nextMax.year}.`,
    );
  } else {
    facts.push(
      `Seuraavan kerran ${lower} on aikaisimmassa mahdollisessa päivässään, ${fmtMd(nextMin.date)}, vuonna ${nextMin.year} ja myöhäisimmässä, ${fmtMd(nextMax.date)}, vuonna ${nextMax.year}.`,
    );
  }
  return facts;
}

// Two-digit dates push the "perinteet" form past 60 characters in some years,
// which then keep the two dates alone.
function laskiainenTitle(page, extra) {
  const full = `Laskiainen ${page.year}: ${wdm(page.date)}, ${wdm(extra.date)} ja perinteet | Viikko Nro`;
  return full.length <= 60
    ? full
    : `Laskiainen ${page.year}: ${wdm(page.date)} ja ${wdm(extra.date)} | Viikko Nro`;
}

export function observanceMeta(slug, year) {
  const page = observancePage(slug, year);
  if (!page) return null;
  const extra = page.extras[0];
  // A flag day's searchers want more than the date Google already shows, so the
  // title names the two sections ObservanceDay.jsx renders for it: "<genetiivi>
  // perinteet" and "Onko <päivä> liputuspäivä?". The week number gives way to
  // them, and a title that would pass 60 characters keeps the plain form.
  const withHook = `${page.name} ${page.year}: ${wdm(page.date)}, perinteet ja liputus | Viikko Nro`;
  const plain = `${page.name} ${page.year}: ${wdm(page.date)}, viikko ${page.week} | Viikko Nro`;
  const title =
    page.slug === "adventti"
      ? `Adventti ${page.year}: adventtisunnuntait ja viikot | Viikko Nro`
      : page.slug === "laskiainen"
        ? laskiainenTitle(page, extra)
        : page.isFlagDay && withHook.length <= 60
          ? withHook
          : plain;
  const lead =
    page.slug === "laskiainen"
      ? `Laskiaissunnuntai ${page.year} on ${wdm(page.date)} ja laskiaistiistai ${wdm(extra.date)}`
      : `${page.name} ${page.year} on ${whenFi(page.date)}, viikolla ${page.week}.`;
  const fmtMd = (d) => `${d.getDate()}.${d.getMonth() + 1}.`;
  const description =
    page.slug === "laskiainen"
      ? `Laskiaistiistai ${page.year} on ${fmtMd(extra.date)} ja laskiaissunnuntai ${fmtMd(page.date)} Ei virallinen vapaapäivä. Katso, miksi päivä vaihtuu vuosittain ja päivämäärät tuleville vuosille.`
      : page.slug === "isanpaiva"
      ? `${lead} Katso liputusajat, perinteet ja tulevien vuosien päivät. Isänpäivä on virallinen liputuspäivä.`
      : page.slug === "adventti"
        ? `Milloin on adventti ${page.year}? Katso kaikki adventtisunnuntait: 1. adventti ${fmtMd(page.date)}, 2. adventti ${fmtMd(page.extras[0].date)}, 3. adventti ${fmtMd(page.extras[1].date)} ja 4. adventti ${fmtMd(page.extras[2].date)}${page.year}.`
        : `${lead} Katso päivän määräytyminen, liputus ja päivämäärät tuleville vuosille.`;
  return {
    title,
    description,
  };
}

// schema.org `about`: this year's day, plus the day itself where its public
// entity records are listed above.
export function observanceAbout(page) {
  const dated = { "@type": "Thing", name: `${page.name} ${page.year}` };
  if (!page.sameAs) return dated;
  return [dated, { "@type": "Thing", name: page.name, description: page.rule, sameAs: page.sameAs }];
}

// Shared by ObservanceDay.jsx (visible <details>) and prerender.js (FAQPage).
export function observanceFaqs(page) {
  const y = page.year;
  const name = page.name;
  const lower = name.charAt(0).toLowerCase() + name.slice(1);
  // The headline day's own name: "Laskiaissunnuntai" rather than "Laskiainen".
  const day = page.dayLabel ?? name;
  const next = inRange(y + 1) ? observancePage(page.slug, y + 1) : null;
  const faqs = [
    {
      q: `Milloin on ${lower} ${y}?`,
      a: `${day} ${y} on ${whenFi(page.date)}.${page.extras.length ? ` ${joinFi(page.extras.map((e) => `${e.label} on ${whenFi(e.date)}`))}.` : ""}`,
    },
    {
      q: `Millä viikolla ${lower} ${y} on?`,
      a: `${day} ${y} on ISO-viikolla ${page.week}. Suomessa viikko alkaa maanantaina, joten se on viikon ${page.week} ${page.date.getDay() === 0 ? "viimeinen päivä" : WD[page.date.getDay()].toLowerCase()}.`,
    },
    {
      q: `Miten ${page.genitive} päivämäärä määräytyy?`,
      a: page.rule,
    },
    {
      q: `Onko ${lower} liputuspäivä tai vapaapäivä?`,
      a: page.flagDay,
    },
  ];
  if (page.flagTimes) {
    faqs.push({ q: `Mihin aikaan ${page.genitive.replace(/n$/, "nä")} liputetaan?`, a: page.flagTimes });
  }
  if (page.slug === "isanpaiva") {
    faqs.push({
      q: `Onko isäinpäivä ${y} sama asia kuin isänpäivä?`,
      a: `Kyllä. Isäinpäivä on vanhahtava nimitys isänpäivälle. Vuonna ${y} isänpäivää vietetään ${whenFi(page.date)}.`,
    });
    faqs.push({
      q: "Onko isänpäivä samana päivänä kaikissa maissa?",
      a: `Ei. Suomessa isänpäivä on marraskuun toinen sunnuntai, mutta esimerkiksi Yhdysvalloissa se on kesäkuun kolmas sunnuntai. Vuonna ${y} Yhdysvaltain isänpäivä on ${fmtFullFi(nthSunday(y, 5, 3))}.`,
    });
  }
  if (page.slug === "adventti") {
    faqs.push(
      {
        q: `Milloin ovat kaikki adventtisunnuntait ${y}?`,
        a: `Vuoden ${y} adventtisunnuntait ovat: 1. adventti on ${fmtFullFi(page.date)} (viikko ${page.week}), 2. adventti on ${fmtFullFi(page.extras[0].date)} (viikko ${isoWeek(page.extras[0].date)}), 3. adventti on ${fmtFullFi(page.extras[1].date)} (viikko ${isoWeek(page.extras[1].date)}) ja 4. adventti on ${fmtFullFi(page.extras[2].date)} (viikko ${isoWeek(page.extras[2].date)}).`,
      },
      {
        q: `Kuinka monta adventtisunnuntaita on ennen joulua?`,
        a: `Adventtisunnuntaita on aina neljä ennen jouluaattoa. Ensimmäinen adventti aloittaa kirkkovuoden ja neljäs adventti on viimeinen sunnuntai ennen jouluaattoa tai osuu samalle päivälle kuin jouluaatto.`,
      },
    );
    if (page.extras[0].date.getDate() === 6 && page.extras[0].date.getMonth() === 11) {
      faqs.push({
        q: `Osuuko 2. adventti ${y} samalle päivälle itsenäisyyspäivän kanssa?`,
        a: `Kyllä. Sunnuntai 6.12.${y} on sekä toinen adventtisunnuntai että Suomen itsenäisyyspäivä. Päivänä liputetaan itsenäisyyspäivän vuoksi klo 8.00-20.00.`,
      });
    }
  }
  if (next) {
    faqs.push({
      q: `Milloin on ${lower} ${y + 1}?`,
      a: `${day} ${y + 1} on ${whenFi(next.date)}, viikolla ${next.week}.`,
    });
  }
  return faqs;
}

// Other observance pages of the same year, for the sibling links.
export function siblingObservances(slug, year) {
  return OBSERVANCES.filter((o) => o.slug !== slug).map((o) => ({
    to: observancePath(o.slug, year),
    label: `${o.name} ${year}`,
  }));
}
