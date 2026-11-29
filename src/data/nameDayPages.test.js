import { describe, expect, it } from "vitest";
import { nameDayDateKeys, nameDayNames } from "./nameDays.js";
import { dateFromDayKey } from "../components/dateUtils.js";
import {
  nameDayDateMeta,
  nameDayDatePage,
  nameDayFaqs,
  nameDayNameMeta,
  nameDayNamePage,
  todayNameDayMeta,
  todayNameDayPage,
} from "./nameDayPages.js";

describe("name-day SEO pages", () => {
  it("distinguishes names with the same Finnish genitive", () => {
    expect(nameDayNameMeta("elmer").description).not.toBe(nameDayNameMeta("elmeri").description);
  });
  it("resolves every seeded name and date landing page", () => {
    for (const item of nameDayNames()) {
      expect(nameDayNamePage(item.slug)).not.toBeNull();
    }
    for (const dateKey of nameDayDateKeys()) {
      expect(nameDayDatePage(dateKey)).not.toBeNull();
    }
  });

  it("keeps indexable metadata within snippet budgets", () => {
    const metas = [
      ...nameDayNames().map((item) => nameDayNameMeta(item.slug)),
      ...nameDayDateKeys().map((dateKey) => nameDayDateMeta(dateKey)),
    ];
    for (const meta of metas) {
      expect(meta.title.length).toBeLessThanOrEqual(60);
      expect(meta.description.length).toBeGreaterThanOrEqual(140);
      expect(meta.description.length).toBeLessThanOrEqual(158);
    }
  });

  it("uses Finland's date for the today route and noindexes days with no verified data", () => {
    const now = new Date("2026-08-03T22:30:00Z");
    const page = todayNameDayPage(now);
    const meta = todayNameDayMeta(now);
    expect(page.date.getFullYear()).toBe(2026);
    expect(page.date.getMonth()).toBe(7);
    expect(page.date.getDate()).toBe(4);
    expect(page.available).toBe(false);
    // Registered exception, user-approved 2026-11-29 (docs/noindex.md): the
    // page may not invite clicks for "nimipäivä tänään" on a day it can only
    // answer "no verified data". llms.txt already stated this contract.
    expect(meta.robots).toBe("noindex, follow");
  });

  it("leaves a day with verified data indexable under the site default", () => {
    // 2.1. is in the seeded almanac. No robots value means robotsFor() applies
    // DEFAULT_ROBOTS, so these days keep max-snippet and max-image-preview.
    const seededDay = dateFromDayKey("2027-01-02");
    const page = todayNameDayPage(seededDay);
    expect(page.available).toBe(true);
    expect(todayNameDayMeta(seededDay).robots).toBeUndefined();
  });

  it("keeps the Helsinki day when handed a day-Date from useToday()", () => {
    // Regression: NameDaysToday passes useToday()'s value in, which is a Date
    // at *local* midnight tagged with the Helsinki day. Re-reading it through
    // Intl in Europe/Helsinki shifted it back one day for every visitor east of
    // Helsinki, so the page printed yesterday while its JSON-LD printed today.
    const dayDate = dateFromDayKey("2026-11-29");
    expect(todayNameDayPage(dayDate).date.getDate()).toBe(29);

    // A visitor at UTC+5: local midnight on 29.11. is 28.11. 19:00 UTC, which
    // is still 28.11. in Helsinki. The tag has to win over the instant.
    const eastOfHelsinki = new Date(Date.UTC(2026, 10, 28, 19, 0, 0));
    eastOfHelsinki.__helsinkiDayKey = "2026-11-29";
    const page = todayNameDayPage(eastOfHelsinki);
    expect(page.date.getFullYear()).toBe(2026);
    expect(page.date.getMonth()).toBe(10);
    expect(page.date.getDate()).toBe(29);
  });

  it("renders one date across the page body, the metadata and the FAQs", () => {
    // CLAUDE.md: visible FAQ text and FAQPage JSON-LD come from the same
    // function, so they must never disagree about what day it is.
    const dayDate = dateFromDayKey("2026-11-29");
    const page = todayNameDayPage(dayDate);
    const meta = todayNameDayMeta(dayDate);
    const faqs = nameDayFaqs(page, "today");

    expect(meta.title).toContain("29.11.2026");
    expect(meta.description).toContain("29. marraskuuta 2026");
    for (const faq of faqs) {
      expect(faq.a).not.toMatch(/2[0-8]\. marraskuuta 2026/);
    }
    expect(faqs.some((faq) => faq.a.includes("29. marraskuuta 2026"))).toBe(true);
  });

  it("points at the next occurrence, not one that has already passed", () => {
    // On 29.11.2026 Aapeli's name day (2.1.) next falls on 2.1.2027; the page
    // used to advertise 2.1.2026, a date ten months in the past.
    const lateInYear = dateFromDayKey("2026-11-29");
    expect(nameDayNamePage("aapeli", lateInYear).dates[0].getFullYear()).toBe(2027);
    expect(nameDayNameMeta("aapeli", lateInYear).title).toContain("2.1.2027");
    expect(nameDayDatePage("01-02", lateInYear).year).toBe(2027);
    expect(nameDayDateMeta("01-02", lateInYear).title).toContain("2.1.2027");

    // On 1.1.2026 the coming occurrence is still inside the same year.
    const newYear = dateFromDayKey("2026-01-01");
    expect(nameDayNamePage("aapeli", newYear).dates[0].getFullYear()).toBe(2026);

    // The day itself counts as the next occurrence, not as already past.
    const onTheDay = dateFromDayKey("2026-01-02");
    expect(nameDayDatePage("01-02", onTheDay).year).toBe(2026);
  });

  it("provides four matching FAQs for every page type", () => {
    expect(nameDayFaqs(nameDayNamePage("aapeli"), "name")).toHaveLength(4);
    expect(nameDayFaqs(nameDayDatePage("01-02"), "date")).toHaveLength(4);
    expect(nameDayFaqs(todayNameDayPage(), "today")).toHaveLength(4);
  });

  it("rejects unknown names and unpopulated dates", () => {
    expect(nameDayNamePage("elina")).toBeNull();
    expect(nameDayDatePage("08-04")).toBeNull();
  });
});
