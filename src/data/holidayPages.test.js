import { describe, expect, it } from "vitest";
import {
  easterDays,
  HOLIDAY_DEFINITIONS,
  holidayAbout,
  holidayFaqs,
  holidayLinkPath,
  holidayPageFor,
  holidayPageMeta,
  juhannusTiming,
  leaveOptions,
  upcomingYears,
  vappuDayOff,
  vappuHelatorstai,
  vappuPlanning,
} from "./holidayPages.js";
import {
  PRERENDER_MIN_YEAR,
  PRERENDER_MAX_YEAR,
} from "../components/dateUtils.js";

describe("named holiday pages", () => {
  it("defines 15 unique canonical holiday slugs", () => {
    expect(HOLIDAY_DEFINITIONS).toHaveLength(15);
    expect(new Set(HOLIDAY_DEFINITIONS.map((item) => item.slug)).size).toBe(15);
    for (const item of HOLIDAY_DEFINITIONS) {
      expect(item.slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("resolves all 240 holiday and year combinations", () => {
    for (let year = 2020; year <= 2035; year += 1) {
      for (const item of HOLIDAY_DEFINITIONS) {
        expect(holidayPageFor(year, item.slug)).not.toBeNull();
      }
    }
  });

  it.each([
    [2027, "juhannuspaiva", "2027-06-26", 25, "Lauantai"],
    [2030, "paasiaispaiva", "2030-04-21", 16, "Sunnuntai"],
    [2024, "loppiainen", "2024-01-06", 1, "Lauantai"],
    [2026, "paasiaispaiva", "2026-04-05", 14, "Sunnuntai"],
    [2026, "itsenaisyyspaiva", "2026-12-06", 49, "Sunnuntai"],
  ])("answers known search intent for %i/%s", (year, slug, date, week, weekday) => {
    const page = holidayPageFor(year, slug);
    const localDate = `${page.date.getFullYear()}-${String(page.date.getMonth() + 1).padStart(2, "0")}-${String(page.date.getDate()).padStart(2, "0")}`;
    expect(localDate).toBe(date);
    expect(page.week).toBe(week);
    expect(page.weekday).toBe(weekday);
  });

  it("keeps every title and description within snippet budgets", () => {
    for (let year = 2020; year <= 2035; year += 1) {
      for (const item of HOLIDAY_DEFINITIONS) {
        const meta = holidayPageMeta(year, item.slug);
        expect(meta.title.length).toBeLessThanOrEqual(60);
        expect(meta.description.length).toBeGreaterThanOrEqual(140);
        expect(meta.description.length).toBeLessThanOrEqual(158);
      }
    }
  });

  it("leads generic holiday titles with the weekday and short date", () => {
    expect(holidayPageMeta(2026, "itsenaisyyspaiva").title).toBe(
      "Itsenäisyyspäivä 2026: su 6.12., viikko 49 | Viikko Nro",
    );

    const EN_DASH = String.fromCharCode(0x2013);
    const WD_SHORT = ["su", "ma", "ti", "ke", "to", "pe", "la"];
    // Vappu, pääsiäinen, helatorstai and juhannus have their own hand-written
    // titles (multi-day spans, bridge days) and keep them.
    const OWN_FORMAT = new Set(["vappu", "paasiaispaiva", "helatorstai", "juhannusaatto"]);
    for (let year = 2026; year <= 2030; year += 1) {
      for (const item of HOLIDAY_DEFINITIONS) {
        const { title } = holidayPageMeta(year, item.slug);
        expect(title.length).toBeLessThanOrEqual(60);
        expect(title).not.toContain(EN_DASH);
        if (OWN_FORMAT.has(item.slug)) continue;
        const page = holidayPageFor(year, item.slug);
        // A Wednesday loppiainen leads with its six-day break instead.
        if (item.slug === "loppiainen" && page.weekday === "Keskiviikko" && year >= 2027) continue;
        const wd = WD_SHORT[page.date.getDay()];
        const day = `${page.date.getDate()}.${page.date.getMonth() + 1}.`;
        expect(title).toBe(
          `${page.seoName} ${year}: ${wd} ${day}, viikko ${page.week} | Viikko Nro`,
        );
        // The year belongs to the leading query phrase, not to the date.
        expect(title).not.toContain(`${day}${year}`);
      }
    }
  });

  it("provides five visible-schema FAQ entries per page", () => {
    const page = holidayPageFor(2026, "juhannuspaiva");
    expect(holidayFaqs(page)).toHaveLength(5);
  });

  it("rejects unknown holiday slugs", () => {
    expect(holidayPageFor(2026, "tuntematon")).toBeNull();
    expect(holidayPageMeta(2026, "tuntematon")).toBeNull();
  });

  it.each([
    [2026, "Perjantai", 18, true],
    [2027, "Lauantai", 17, false],
    [2028, "Maanantai", 18, true],
  ])("explains Vappu planning in %i without shifting a weekend holiday", (year, weekday, week, weekdayExcluded) => {
    const page = holidayPageFor(year, "vappu"), planning = vappuPlanning(page);
    expect(page.weekday).toBe(weekday);
    expect(page.week).toBe(week);
    expect(page.date.getMonth()).toBe(4);
    expect(page.date.getDate()).toBe(1);
    expect(planning.eve.getMonth()).toBe(3);
    expect(planning.eve.getDate()).toBe(30);
    expect(planning.weekdayExcluded).toBe(weekdayExcluded);
    expect(planning.flag.category).toBe("virallinen");
    expect(planning.flag.altName).toBe("suomalaisen työn päivä");
    expect(planning.flag.date.getTime()).toBe(page.date.getTime());
    expect(holidayFaqs(page)).toHaveLength(10);
    expect(holidayFaqs(page).at(-2).a).toContain(planning.workdayExplanation);
    expect(holidayFaqs(page).at(-2).a).toContain("työehtosopimuksen");
  });

  it("keeps nearby Vappu links within the generated horizon and leaves other holidays alone", () => {
    for (const year of [PRERENDER_MIN_YEAR, PRERENDER_MAX_YEAR]) {
      const planning = vappuPlanning(holidayPageFor(year, "vappu"));
      expect(planning.nearbyYears).toHaveLength(2);
      expect(planning.nearbyYears.every((page) => page.year >= PRERENDER_MIN_YEAR && page.year <= PRERENDER_MAX_YEAR)).toBe(true);
    }
    expect(vappuPlanning(null)).toBeNull();
    expect(vappuPlanning(holidayPageFor(2027, "loppiainen"))).toBeNull();
    expect(holidayPageFor(2027, "loppiainen").updated).toBe("2026-12-28");
  });

  describe("holidayLinkPath (week-page → holiday internal links)", () => {
    it("links a fixed-date holiday using the source name from holidays.js", () => {
      expect(holidayLinkPath("Vappu", new Date(2026, 4, 1))).toBe("/pyhat-2026/vappu");
    });

    it("links a movable holiday the same way — no special-casing by kind", () => {
      expect(holidayLinkPath("Juhannuspäivä", new Date(2027, 5, 26))).toBe(
        "/pyhat-2027/juhannuspaiva",
      );
      expect(holidayLinkPath("1. pääsiäispäivä", new Date(2026, 3, 5))).toBe(
        "/pyhat-2026/paasiaispaiva",
      );
    });

    it("uses the holiday's own date year, not any other year a caller might pass around it", () => {
      // The scenario this guards: a week page for ISO year Y can include a
      // Monday–Sunday span whose Uudenvuodenpäivä falls in calendar year Y
      // (not Y-1) even when the week itself starts in December of Y-1 — the
      // link must point at the holiday's real year regardless of which ISO
      // week/year the caller happens to be rendering.
      expect(holidayLinkPath("Uudenvuodenpäivä", new Date(2026, 0, 1))).toBe(
        "/pyhat-2026/uudenvuodenpaiva",
      );
    });

    it("returns null for a name with no matching holiday definition", () => {
      expect(holidayLinkPath("Ei ole pyhäpäivä", new Date(2026, 0, 1))).toBeNull();
    });

    it("returns null outside the prerendered year horizon (never links a 404)", () => {
      expect(
        holidayLinkPath("Vappu", new Date(PRERENDER_MIN_YEAR - 1, 4, 1)),
      ).toBeNull();
      expect(
        holidayLinkPath("Vappu", new Date(PRERENDER_MAX_YEAR + 1, 4, 1)),
      ).toBeNull();
    });

    it("links at both edges of the prerendered horizon", () => {
      expect(holidayLinkPath("Vappu", new Date(PRERENDER_MIN_YEAR, 4, 1))).toBe(
        `/pyhat-${PRERENDER_MIN_YEAR}/vappu`,
      );
      expect(holidayLinkPath("Vappu", new Date(PRERENDER_MAX_YEAR, 4, 1))).toBe(
        `/pyhat-${PRERENDER_MAX_YEAR}/vappu`,
      );
    });
  });
});

describe("head-query pages", () => {
  const span = (slug, year = 2027) =>
    leaveOptions(holidayPageFor(year, slug)).map((o) => [o.leave, o.days]);

  it("counts leave days and the free stretch from the calendar", () => {
    expect(span("paasiaispaiva")).toEqual([[0, 4], [4, 10], [4, 10], [8, 16]]);
    expect(span("helatorstai")).toEqual([[1, 4], [4, 9]]);
    expect(span("juhannusaatto")).toEqual([[0, 3], [4, 9], [5, 10]]);
    expect(span("helluntaipaiva")).toEqual([]);
  });

  it("plans vappu by its weekday", () => {
    expect(span("vappu", 2027)).toEqual([[1, 3], [4, 9], [5, 10]]); // Saturday, helatorstai 6.5.
    expect(span("vappu", 2026)).toEqual([[0, 3], [4, 9]]); // Friday
    expect(span("vappu", 2028)).toEqual([[0, 3], [4, 9]]); // Monday
    expect(vappuHelatorstai(holidayPageFor(2027, "vappu")).path).toBe("/pyhat-2027/helatorstai");
    expect(vappuHelatorstai(holidayPageFor(2026, "vappu"))).toBeNull();
    expect(vappuDayOff(holidayPageFor(2027, "vappu")).day).toContain("lauantaille");
    expect(vappuDayOff(holidayPageFor(2028, "vappu")).day).toMatch(/^Kyllä/);
    expect(vappuDayOff(holidayPageFor(2028, "vappu")).eve).toContain("viikonloppuna");
    expect(holidayPageMeta(2027, "vappu").title).toBe("Vappu 2027: lauantai 1.5., viikko 17 | Viikko Nro");
  });

  it("dates the Easter week", () => {
    expect(easterDays(2027).map((d) => `${d.name} ${d.date.getDate()}.${d.date.getMonth() + 1}. ${d.week}`)).toEqual([
      "Palmusunnuntai 21.3. 11",
      "Kiirastorstai 25.3. 12",
      "Pitkäperjantai 26.3. 12",
      "Lankalauantai 27.3. 12",
      "Pääsiäispäivä 28.3. 12",
      "Toinen pääsiäispäivä 29.3. 13",
    ]);
  });

  it("gives each juhannus page its own query", () => {
    expect(holidayPageMeta(2027, "juhannusaatto").title).toMatch(/^Juhannus 2027:/);
    expect(holidayPageMeta(2027, "juhannuspaiva").title).toMatch(/^Juhannuspäivä 2027:/);
    expect(juhannusTiming(holidayPageFor(2027, "juhannusaatto"))).toContain("myöhään");
    expect(juhannusTiming(holidayPageFor(2026, "juhannusaatto"))).toContain("aikaisin");
    expect(juhannusTiming(holidayPageFor(2028, "juhannusaatto"))).toBe("");
  });

  it("keeps every link and row inside the published years", () => {
    const last = holidayPageFor(PRERENDER_MAX_YEAR, "paasiaispaiva");
    expect(upcomingYears(last)).toHaveLength(1);
    expect(holidayFaqs(last).some((f) => f.q.includes(String(PRERENDER_MAX_YEAR + 1)))).toBe(false);
  });

  it("identifies the holiday entity in schema", () => {
    const about = holidayAbout(holidayPageFor(2027, "helatorstai"));
    expect(about[0].name).toBe("Helatorstai 2027");
    expect(about[1].sameAs).toContain("https://www.wikidata.org/wiki/Q51638");
  });
});

describe("loppiainen bridge days", () => {
  it("leads the 2027 page with the six-day break in title, description and FAQ", () => {
    const meta = holidayPageMeta(2027, "loppiainen");
    expect(meta.title).toBe("Loppiainen 2027: ke 6.1. + 6 päivän vapaa | Viikko Nro");
    expect(meta.description).toContain("1.-6.1.");
    expect(meta.description.length).toBeLessThanOrEqual(158);
    expect(holidayFaqs(holidayPageFor(2027, "loppiainen")).at(-1).a).toContain("kuusi peräkkäistä");
  });

  it("makes no six-day claim when loppiainen is not a Wednesday", () => {
    expect(holidayPageMeta(2028, "loppiainen").title).not.toContain("päivän vapaa");
    expect(holidayFaqs(holidayPageFor(2028, "loppiainen"))).toHaveLength(6);
  });
});
