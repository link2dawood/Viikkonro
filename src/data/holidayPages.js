import {
  fmtDayRangeFi,
  fmtFullFi,
  fmtShortFi,
  fmtWeekdayDayMonthFi,
  isoWeek,
  isoYear,
  M_GENITIVE,
  PRERENDER_MIN_YEAR,
  PRERENDER_MAX_YEAR,
  WD,
  WD_ESSIVE,
} from "../components/dateUtils.js";
import { holidaysInYear } from "./holidays.js";
import { flagDaysInYear } from "./flagDayPages.js";
import { countsAsDay } from "./dayRules.js";
import { eventReviewedAt } from "./eventTemplate.js";

export const VAPPU_UPDATED = "2026-10-12";

// One editorial record per holiday. Dates and official status always come
// from holidays.js; this registry only supplies stable URLs and explanatory
// copy for the programmatic landing pages.
export const HOLIDAY_DEFINITIONS = [
  {
    slug: "uudenvuodenpaiva",
    sourceName: "Uudenvuodenpäivä",
    displayName: "Uudenvuodenpäivä",
    seoName: "Uudenvuodenpäivä",
    rule: "Uudenvuodenpäivää vietetään aina 1. tammikuuta.",
    kind: "kiinteä pyhäpäivä",
  },
  {
    slug: "loppiainen",
    sourceName: "Loppiainen",
    displayName: "Loppiainen",
    seoName: "Loppiainen",
    rule: "Loppiaista vietetään aina 6. tammikuuta.",
    kind: "kiinteä pyhäpäivä",
  },
  {
    slug: "pitkaperjantai",
    sourceName: "Pitkäperjantai",
    displayName: "Pitkäperjantai",
    seoName: "Pitkäperjantai",
    rule: "Pitkäperjantai on kaksi päivää ennen pääsiäissunnuntaita.",
    kind: "liikkuva pyhäpäivä",
  },
  {
    slug: "paasiaispaiva",
    sourceName: "1. pääsiäispäivä",
    displayName: "Pääsiäispäivä",
    seoName: "Pääsiäinen",
    rule: "Pääsiäispäivä on kevätpäiväntasausta seuraavan täydenkuun jälkeinen sunnuntai kirkollisen laskennan mukaan.",
    kind: "liikkuva pyhäpäivä",
  },
  {
    slug: "toinen-paasiaispaiva",
    sourceName: "2. pääsiäispäivä",
    displayName: "Toinen pääsiäispäivä",
    seoName: "2. pääsiäispäivä",
    rule: "Toinen pääsiäispäivä on pääsiäissunnuntaita seuraava maanantai.",
    kind: "liikkuva pyhäpäivä",
  },
  {
    slug: "vappu",
    sourceName: "Vappu",
    displayName: "Vappu",
    seoName: "Vappu",
    rule: "Vappua vietetään aina 1. toukokuuta.",
    kind: "kiinteä pyhäpäivä",
    updated: VAPPU_UPDATED,
  },
  {
    slug: "helatorstai",
    sourceName: "Helatorstai",
    displayName: "Helatorstai",
    seoName: "Helatorstai",
    rule: "Helatorstai on 39 päivää pääsiäissunnuntain jälkeen ja osuu aina torstaille.",
    kind: "liikkuva pyhäpäivä",
  },
  {
    slug: "helluntaipaiva",
    sourceName: "Helluntai",
    displayName: "Helluntaipäivä",
    seoName: "Helluntai",
    rule: "Helluntaipäivä on 49 päivää pääsiäissunnuntain jälkeen ja osuu aina sunnuntaille.",
    kind: "liikkuva pyhäpäivä",
  },
  {
    slug: "juhannusaatto",
    sourceName: "Juhannusaatto",
    displayName: "Juhannusaatto",
    seoName: "Juhannusaatto",
    rule: "Juhannusaatto on juhannuspäivää edeltävä perjantai, joten se osuu 19.-25. kesäkuuta.",
    kind: "liikkuva juhlapäivä",
  },
  {
    slug: "juhannuspaiva",
    sourceName: "Juhannuspäivä",
    displayName: "Juhannuspäivä",
    seoName: "Juhannus",
    rule: "Juhannuspäivä on 20.-26. kesäkuuta väliin osuva lauantai.",
    kind: "liikkuva pyhäpäivä",
  },
  {
    slug: "pyhainpaiva",
    sourceName: "Pyhäinpäivä",
    displayName: "Pyhäinpäivä",
    seoName: "Pyhäinpäivä",
    rule: "Pyhäinpäivä on 31. lokakuuta ja 6. marraskuuta välille osuva lauantai.",
    kind: "liikkuva pyhäpäivä",
  },
  {
    slug: "itsenaisyyspaiva",
    sourceName: "Itsenäisyyspäivä",
    displayName: "Itsenäisyyspäivä",
    seoName: "Itsenäisyyspäivä",
    rule: "Suomen itsenäisyyspäivää vietetään aina 6. joulukuuta.",
    kind: "kiinteä pyhäpäivä",
  },
  {
    slug: "jouluaatto",
    sourceName: "Jouluaatto",
    displayName: "Jouluaatto",
    seoName: "Jouluaatto",
    rule: "Jouluaattoa vietetään aina 24. joulukuuta.",
    kind: "kiinteä juhlapäivä",
  },
  {
    slug: "joulupaiva",
    sourceName: "Joulupäivä",
    displayName: "Joulupäivä",
    seoName: "Joulupäivä",
    rule: "Joulupäivää vietetään aina 25. joulukuuta.",
    kind: "kiinteä pyhäpäivä",
  },
  {
    slug: "tapaninpaiva",
    sourceName: "Tapaninpäivä",
    displayName: "Tapaninpäivä",
    seoName: "Tapaninpäivä",
    rule: "Tapaninpäivää vietetään aina 26. joulukuuta.",
    kind: "kiinteä pyhäpäivä",
  },
];

const BY_SLUG = new Map(HOLIDAY_DEFINITIONS.map((item) => [item.slug, item]));
const BY_SOURCE_NAME = new Map(
  HOLIDAY_DEFINITIONS.map((item) => [item.sourceName, item]),
);

export function holidaySlugForName(name) {
  return BY_SOURCE_NAME.get(name)?.slug ?? null;
}

// Path for linking a holiday MENTION (e.g. on a week page) to its dedicated
// page — or null when it shouldn't be linked. `date` is the holiday's own
// calendar date, not necessarily the caller's page year: a week can straddle
// a year boundary (ISO week 1 often starts in late December), so the correct
// year for the link is always the holiday's own date, not the week's ISO
// year. Bounds-checked against the prerendered horizon so a boundary week can
// never link a page that would 404 — the same discipline WeekDays.jsx's
// monthLink already applies to month links. Works uniformly for fixed dates
// (Vappu) and movable ones (pääsiäinen, juhannus, pyhäinpäivä): both resolve
// through the same holidaysInYear()-derived date, so there's no special case.
export function holidayLinkPath(name, date) {
  const slug = holidaySlugForName(name);
  if (!slug) return null;
  const year = date.getFullYear();
  if (year < PRERENDER_MIN_YEAR || year > PRERENDER_MAX_YEAR) return null;
  return `/pyhat-${year}/${slug}`;
}

// The later of two YYYY-MM-DD strings, ignoring missing ones. Undefined when
// neither is set, so the caller's own fallback still applies.
function laterDate(a, b) {
  if (!a) return b;
  if (!b) return a;
  return a > b ? a : b;
}

export function holidayPageFor(year, slug) {
  const y = Number(year);
  const definition = BY_SLUG.get(slug);
  if (!definition || !Number.isInteger(y)) return null;
  const path = `/pyhat-${y}/${slug}`;
  const holiday = holidaysInYear(y).find(
    (item) => item.name === definition.sourceName,
  );
  if (!holiday) return null;
  return {
    ...definition,
    year: y,
    date: holiday.date,
    official: holiday.official,
    week: isoWeek(holiday.date),
    weekYear: isoYear(holiday.date),
    month: holiday.date.getMonth() + 1,
    weekday: WD[holiday.date.getDay()],
    weekdayEssive: WD_ESSIVE[holiday.date.getDay()],
    path,
    // `updated` drives both the visible "Sisältö päivitetty" line in
    // NamedHoliday.jsx and the page's schema dateModified in prerender.js, so
    // the two can never disagree. A recorded review of one year's page (see
    // EVENT_REVIEWS) wins over the slug-wide date when it is the later of the
    // two; otherwise the slug-wide date stands.
    updated: laterDate(eventReviewedAt(path), definition.updated),
  };
}

// Four holidays also have a richer seasonal landing page (/itsenaisyyspaiva-,
// /joulu-, /uusi-vuosi-, /loppiainen-{year}) that answers the planning
// questions this page only states the date for. Returns that page's path and
// anchor text so NamedHoliday.jsx links the two together, or null when the
// holiday has no landing page or the year is outside the publishing horizon.
const SEASONAL_LANDING = {
  itsenaisyyspaiva: (y) => ({ path: `/itsenaisyyspaiva-${y}`, label: `itsenäisyyspäivä ${y}: liputus ja vapaat` }),
  jouluaatto: (y) => ({ path: `/joulu-${y}`, label: `joulu ${y}: pyhät ja aukioloajat` }),
  joulupaiva: (y) => ({ path: `/joulu-${y}`, label: `joulu ${y}: pyhät ja aukioloajat` }),
  tapaninpaiva: (y) => ({ path: `/joulu-${y}`, label: `joulu ${y}: pyhät ja aukioloajat` }),
  uudenvuodenpaiva: (y) => ({ path: `/uusi-vuosi-${y}`, label: `uusi vuosi ${y}: vapaat ja aukioloajat` }),
  loppiainen: (y) => ({ path: `/loppiainen-${y}`, label: `loppiainen ${y}: vapaat ja aukioloajat` }),
};

export function seasonalLandingFor(page) {
  const build = SEASONAL_LANDING[page.slug];
  if (!build) return null;
  if (page.year < PRERENDER_MIN_YEAR || page.year > PRERENDER_MAX_YEAR) return null;
  return build(page.year);
}

// Reusable Holiday -> Week/Month/Year cross-links (bidirectional linking
// system). Takes a resolved holidayPageFor() page and returns the three
// paths plus contextual (not "click here") anchor text, so NamedHoliday.jsx
// and prerender.js's structured-data `mentions` build from the exact same
// source instead of each re-deriving the URLs by hand. The reverse
// direction (a week/month page linking back to a holiday it contains) is
// handled by holidayLinkPath() below, which takes a bare name+date rather
// than a resolved page — the two aren't merged into one function because
// they serve different call shapes, not because of overlapping logic.
export function holidayWeekLinks(page) {
  return {
    week: {
      path: `/viikko-${page.week}-${page.weekYear}`,
      label: `viikko ${page.week}`,
    },
    month: {
      path: `/kuukausi-${page.month}-${page.year}`,
      label: `${M_GENITIVE[page.month - 1]} ${page.year}`,
    },
    year: {
      path: `/vuosi-${page.year}`,
      label: `vuoden ${page.year} viikkonumerot`,
    },
  };
}

// Year-specific planning facts use the existing holiday, flag and workday
// engines. This describes the site's five-day calendar, not payroll rights.
// Flag-day designation verified 2026-10-12 against Finlex 383/1978, section 2.
export function vappuPlanning(page) {
  if (!page || page.slug !== "vappu") return null;
  const eve = new Date(page.date);
  eve.setDate(eve.getDate() - 1);
  const weekend = page.date.getDay() === 0 || page.date.getDay() === 6;
  const weekdayExcluded = !weekend && !countsAsDay("FINLAND_WORKDAY", page.date);
  return {
    eve,
    eveWeekdayEssive: WD_ESSIVE[eve.getDay()],
    weekdayExcluded,
    workdayExplanation: weekdayExcluded
      ? `Vappu ${page.year} osuu maanantain ja perjantain välille. Se vähentää tämän kalenterin viisipäiväisen työviikon työpäiviä yhdellä.`
      : `Vappu ${page.year} osuu viikonlopulle. Se ei vähennä tämän kalenterin maanantain ja perjantain välisiä työpäiviä.`,
    flag: flagDaysInYear(page.year).find((day) => day.slug === page.slug),
    flagSource: "https://finlex.fi/fi/lainsaadanto/1978/383",
    nearbyYears: [page.year - 1, page.year, page.year + 1]
      .filter((year) => year >= PRERENDER_MIN_YEAR && year <= PRERENDER_MAX_YEAR)
      .map((year) => holidayPageFor(year, page.slug)),
  };
}

export function helatorstaiPlanning(page) {
  if (!page || page.slug !== "helatorstai") return null;
  const bridgeDate = new Date(page.date);
  bridgeDate.setDate(bridgeDate.getDate() + 1);
  return {
    bridgeDate,
    bridgeWeekdayEssive: WD_ESSIVE[bridgeDate.getDay()],
    nearbyYears: [page.year - 1, page.year, page.year + 1]
      .filter((year) => year >= PRERENDER_MIN_YEAR && year <= PRERENDER_MAX_YEAR)
      .map((year) => holidayPageFor(year, page.slug)),
  };
}

export function juhannusPlanning(page) {
  if (!page || page.slug !== "juhannusaatto") return null;
  const jpDate = new Date(page.date);
  jpDate.setDate(jpDate.getDate() + 1);
  return {
    jpDate,
    nearbyYears: [page.year - 1, page.year, page.year + 1]
      .filter((year) => year >= PRERENDER_MIN_YEAR && year <= PRERENDER_MAX_YEAR)
      .map((year) => holidayPageFor(year, page.slug)),
  };
}

// The three official Easter holidays (pitkäperjantai, pääsiäispäivä, toinen
// pääsiäispäivä) as resolved pages, in date order. "Pääsiäinen <year>" is
// searched as the whole long weekend, not only its Sunday, so the Easter
// pages state all three dates; each date comes from holidays.js via
// holidayPageFor(), never from a separate Easter calculation.
export const EASTER_SLUGS = ["pitkaperjantai", "paasiaispaiva", "toinen-paasiaispaiva"];

export function easterHolidays(year) {
  const pages = EASTER_SLUGS.map((slug) => holidayPageFor(year, slug));
  return pages.every(Boolean) ? pages : null;
}

// "Pitkäperjantai 26.3., pääsiäispäivä 28.3. ja toinen pääsiäispäivä 29.3.2027"
function easterDatesText(easter) {
  const [friday, sunday, monday] = easter;
  const short = (d) => `${d.getDate()}.${d.getMonth() + 1}.`;
  return `pitkäperjantai ${short(friday.date)}, pääsiäispäivä ${short(sunday.date)} ja toinen pääsiäispäivä ${short(monday.date)}${monday.date.getFullYear()}`;
}

function easterWeeksText(easter) {
  const [friday, , monday] = easter;
  return friday.week === monday.week
    ? `viikolla ${friday.week}`
    : `viikoilla ${friday.week}-${monday.week}`;
}

// A Wednesday loppiainen always follows a Friday uudenvuodenpäivä, so two days
// off (4.-5.1.) give six free days in a row and four give ten. Returns null for
// every other page and weekday. Limited to 2027 onward: the copy is forward
// looking.
export function loppiainenBridge(page) {
  if (!page || page.slug !== "loppiainen" || page.year < 2027 || page.date.getDay() !== 3) return null;
  return { year: page.year };
}

export function holidayPageMeta(year, slug) {
  const page = holidayPageFor(year, slug);
  if (!page) return null;
  if (slug === "vappu") {
    return {
      title: `Vappu ${page.year}: ${fmtShortFi(page.date)}, viikko ${page.week} | Viikko Nro`,
      description: `Vappu ${page.year} on ${page.weekdayEssive} ${fmtFullFi(page.date)}, viikolla ${page.week}. Katso vappuaatto, ma-pe-työpäivät, suomalaisen työn päivän liputus ja vertaa lähivuosia.`,
    };
  }
  if (slug === "helatorstai") {
    const bridgeDate = new Date(page.date);
    bridgeDate.setDate(bridgeDate.getDate() + 1);
    const bridgeDay = `${bridgeDate.getDate()}.${bridgeDate.getMonth() + 1}.`;
    const dayMonth = `${page.date.getDate()}.${page.date.getMonth() + 1}.`;
    const dateFormatted = `${page.date.getDate()}.${page.date.getMonth() + 1}.${page.year}`;
    return {
      title: `Helatorstai ${page.year}: ${page.weekday.toLowerCase()} ${dayMonth}, viikko ${page.week} | Viikko Nro`,
      description: `Helatorstai on ${page.weekdayEssive} ${dateFormatted} (viikko ${page.week}). Se on arkipyhä ja yleinen vapaapäivä. Ota perjantai ${bridgeDay} vapaaksi, niin saat neljän päivän loman.`,
    };
  }
  if (slug === "juhannusaatto") {
    const jpDate = new Date(page.date);
    jpDate.setDate(jpDate.getDate() + 1);
    const dayMonth = `${page.date.getDate()}.${page.date.getMonth() + 1}.`;
    const aattoDate = `${page.date.getDate()}.${page.date.getMonth() + 1}.${page.year}`;
    const jpFormatted = `${jpDate.getDate()}.${jpDate.getMonth() + 1}.${jpDate.getFullYear()}`;
    return {
      title: `Juhannus ${page.year}: juhannusaatto ${dayMonth}, viikko ${page.week} | Viikko Nro`,
      description: `Juhannusaatto on ${page.weekdayEssive} ${aattoDate} ja juhannuspäivä lauantaina ${jpFormatted} (viikko ${page.week}). Katso onko aatto vapaapäivä ja milloin liputetaan.`,
    };
  }
  if (loppiainenBridge(page)) {
    return {
      title: `Loppiainen ${page.year}: ke 6.1. + 6 päivän vapaa | Viikko Nro`,
      description: `Loppiainen ${page.year} on keskiviikko 6.1. (viikko ${page.week}), virallinen pyhäpäivä. Kahdella lomapäivällä (4.-5.1.) saat kuusi peräkkäistä vapaapäivää, 1.-6.1.`,
    };
  }
  const easter = slug === "paasiaispaiva" ? easterHolidays(page.year) : null;
  if (easter) {
    const [friday, , monday] = easter;
    const weeks = friday.week === monday.week ? `viikko ${friday.week}` : `viikot ${friday.week}-${monday.week}`;
    let description = `Pääsiäinen ${page.year}: ${easterDatesText(easter)}. Pääsiäisen pyhät ovat ${easterWeeksText(easter)}. Katso päivämäärät ja viikonpäivät.`;
    if (description.length > 158) {
      description = description.replace(" ja viikonpäivät", "");
    }
    return {
      title: `Pääsiäinen ${page.year}: ${fmtDayRangeFi(friday.date, monday.date)}, ${weeks} | Viikko Nro`,
      description,
    };
  }
  let description = `${page.displayName} vuonna ${page.year} on ${page.weekdayEssive} ${fmtFullFi(page.date)} ja kuuluu viikkoon ${page.week}. Katso päivämäärä, viikonpäivä, viikkonumero, asema ja määräytymissääntö.`;
  if (description.length > 158) {
    description = description.replace(", asema ja", " ja");
  }
  return {
    // "su 6.12." rather than "6.12.2026": the weekday is what a long-weekend
    // check needs, and the year is already in the leading query phrase.
    title: `${page.seoName} ${page.year}: ${fmtWeekdayDayMonthFi(page.date)}, viikko ${page.week} | Viikko Nro`,
    description,
  };
}

export function holidayFaqs(page) {
  const status = page.official
    ? `${page.displayName} on Suomessa virallinen pyhäpäivä.`
    : `${page.displayName} ei ole Suomessa virallinen pyhäpäivä, vaikka sitä vietetään laajasti vapaapäivänä.`;
  return [
    {
      q: `Milloin ${page.displayName.toLowerCase()} on vuonna ${page.year}?`,
      a: `${page.displayName} on ${page.weekdayEssive} ${fmtFullFi(page.date)}.`,
    },
    {
      q: `Mille viikolle ${page.displayName.toLowerCase()} ${page.year} osuu?`,
      a: `${page.displayName} kuuluu viikkoon ${page.week} vuonna ${page.weekYear}.`,
    },
    {
      q: `Mikä viikonpäivä ${page.displayName.toLowerCase()} ${page.year} on?`,
      a: `${fmtFullFi(page.date)} on ${page.weekdayEssive}.`,
    },
    {
      q: `Onko ${page.displayName.toLowerCase()} virallinen pyhäpäivä?`,
      a: status,
    },
    {
      q: `Miten ${page.displayName.toLowerCase()} päivämäärä määräytyy?`,
      a: page.rule,
    },
    ...easterFaq(page),
    ...vappuFaq(page),
    ...helatorstaiFaq(page),
    ...juhannusFaq(page),
    ...loppiainenFaq(page),
  ];
}

function loppiainenFaq(page) {
  if (!loppiainenBridge(page)) return [];
  return [
    {
      q: `Kuinka pitkän vapaan saa loppiaisena ${page.year}?`,
      a: `Kahdella lomapäivällä (4.-5.1.) saat kuusi peräkkäistä vapaapäivää, 1.-6.1.${page.year}, koska uudenvuodenpäivä on perjantai. Luvut koskevat maanantaista perjantaihin tehtävää työviikkoa.`,
    },
  ];
}

function vappuFaq(page) {
  const planning = vappuPlanning(page);
  if (!planning) return [];
  return [
    {
      q: `Vähentääkö vappu ${page.year} työpäivien määrää?`,
      a: `${planning.workdayExplanation} Työvuorot ja mahdolliset korvaukset määräytyvät erikseen työpaikan ja sovellettavan työehtosopimuksen mukaan.`,
    },
    {
      q: "Onko vappu liputuspäivä?",
      a: `Vappu on ${planning.flag.categoryLabel.toLowerCase()}, jota vietetään nimellä ${planning.flag.altName}. Liputuspäivä ja työpaikan vapaapäivä ovat eri asioita.`,
    },
  ];
}

// Extra FAQ for the three Easter pages only: when the whole Easter weekend
// falls. Part of holidayFaqs(), so the visible FAQ and FAQPage JSON-LD stay
// identical (NamedHoliday.jsx and prerender.js both read holidayFaqs()).
function easterFaq(page) {
  if (!EASTER_SLUGS.includes(page.slug)) return [];
  const easter = easterHolidays(page.year);
  if (!easter) return [];
  const text = easterDatesText(easter);
  return [
    {
      q: `Milloin pääsiäinen ${page.year} on?`,
      a: `Pääsiäisen pyhät ${page.year} ovat ${text}. Ne ovat ${easterWeeksText(easter)}, ja pääsiäispäivä on aina sunnuntai.`,
    },
  ];
}

function helatorstaiFaq(page) {
  const planning = helatorstaiPlanning(page);
  if (!planning) return [];
  return [
    {
      q: `Onko helatorstain jälkeinen perjantai vapaapäivä?`,
      a: `Helatorstain jälkeinen perjantai (${fmtShortFi(planning.bridgeDate)}) on normaali työpäivä, mutta ottamalla sen vapaaksi saa neljän päivän yhtenäisen loman torstaista sunnuntaihin.`,
    },
    {
      q: `Miksi helatorstai on eri päivänä joka vuosi?`,
      a: `Helatorstaita vietetään tasan 39 päivää pääsiäissunnuntain jälkeen. Koska pääsiäisen ajankohta riippuu kevätpäiväntasauksen jälkeisestä täysikuusta, myös helatorstain päivämäärä siirtyy vuosittain.`,
    },
  ];
}

function juhannusFaq(page) {
  const planning = juhannusPlanning(page);
  if (!planning) return [];
  return [
    {
      q: `Onko juhannusaatto vapaapäivä töistä?`,
      a: "Juhannusaatto ei ole lakisääteinen virallinen pyhäpäivä, mutta useimmissa suomalaisissa työehtosopimuksissa se on sovittu koko päivän palkalliseksi vapaaksi.",
    },
    {
      q: "Miten juhannuksena liputetaan?",
      a: "Juhannuksena vietetään Suomen lipun päivää. Liputusasetuksen (383/1978, 4 §) mukaan liputus alkaa juhannusaattona klo 18 ja päättyy juhannuspäivänä klo 21.",
    },
    {
      q: `Milloin on juhannuspäivä vuonna ${page.year}?`,
      a: `Juhannuspäivä on lauantaina ${fmtFullFi(planning.jpDate)} (viikko ${page.week}). Se on Suomessa virallinen pyhäpäivä ja liputuspäivä.`,
    },
  ];
}
