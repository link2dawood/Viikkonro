import { describe, expect, it } from "vitest";
import { calendarMeta, homeMeta, weekMeta, yearMeta } from "./seo.js";
import { holidayFaqs, holidayPageFor, holidayPageMeta } from "./holidayPages.js";
import { schoolHolidayMeta, schoolHolidayPage } from "./schoolHolidayPages.js";

// Search Console queries these pages are tuned for (checked 2026-10-01):
// "mikä viikko on nyt", "viikot 2026", "viikkokalenteri 2026/2027",
// "syysloma 2026", "pääsiäinen 2027", "viikko 42".
describe("keyword-targeted metadata", () => {
  it("opens the homepage description with the alternate head-query order", () => {
    expect(homeMeta(new Date(2026, 9, 1)).description).toMatch(/^Mikä viikko on nyt\? Nyt on viikko 40/);
  });

  it("leads year and calendar titles with the literal queries", () => {
    // One token, one page: /vuosi- owns "viikkokalenteri <year>" and
    // /kalenteri- owns "kalenteri <year>". Before the 2027 growth plan both
    // led with "Viikkokalenteri", so the two pages competed for one query.
    expect(yearMeta(2026).title).toMatch(/^Viikkokalenteri 2026: /);
    expect(calendarMeta(2027).title).toMatch(/^Kalenteri 2027: /);
  });

  it("never lets the year and calendar pages lead with the same token", () => {
    for (let year = 2020; year <= 2035; year += 1) {
      const lead = (title) => title.split(":")[0];
      expect(lead(yearMeta(year).title)).not.toBe(lead(calendarMeta(year).title));
    }
  });

  it("states real syysloma weeks and dates on the school-holiday page", () => {
    const meta = schoolHolidayMeta(2026);
    expect(meta.title).toMatch(/^Syysloma 2026 /);
    expect(meta.description).toContain("viikolla 42 (12.-16.10.) tai 43 (19.-25.10.)");
    // 2027 now leads its metadata on hiihtoloma, which carries 25x the demand
    // of syysloma for that year (Search Console, 28 days to 2026-11-27), so the
    // syysloma claim moved out of the meta description and onto the page body
    // and FAQ. What this case exists to protect is that the claim stays real
    // and sourced, not that it sits in the description:
    const autumn2027 = schoolHolidayPage(2027).autumn;
    expect(autumn2027).toHaveLength(1);
    expect(autumn2027[0].week).toBe(42);
    expect(autumn2027[0].cities).toEqual(["Helsinki"]);
    expect(schoolHolidayMeta(2027).description).toMatch(/^Hiihtoloma 2027/);
  });

  it("names syysloma on week pages only where it is confirmed", () => {
    expect(weekMeta(42, 2026).title).toContain("syyslomaviikko");
    expect(weekMeta(42, 2026).description).toContain("syyslomaviikko monessa kunnassa");
    expect(weekMeta(42, 2027).description).toContain("syyslomaviikko (vahvistettu: Helsinki)");
    expect(weekMeta(40, 2026).description).not.toContain("loma");
  });

  it("covers the whole Easter weekend on the pääsiäinen page", () => {
    const meta = holidayPageMeta(2027, "paasiaispaiva");
    expect(meta.title).toBe("Pääsiäinen 2027: 26.-29.3., viikot 12-13 | Viikko Nro");
    expect(meta.description).toContain("pitkäperjantai 26.3., pääsiäispäivä 28.3. ja toinen pääsiäispäivä 29.3.2027");
    const faq = holidayFaqs(holidayPageFor(2027, "paasiaispaiva"));
    expect(faq.map((f) => f.q)).toContain("Milloin pääsiäinen 2027 on?");
    expect(holidayFaqs(holidayPageFor(2027, "vappu"))).toHaveLength(10);
  });

  it("targets helatorstai and juhannus 2027 with query-led titles and bridge dates", () => {
    const helatorstai = holidayPageMeta(2027, "helatorstai");
    expect(helatorstai.title).toBe("Helatorstai 2027: torstai 6.5., viikko 18 | Viikko Nro");
    expect(helatorstai.description).toBe(
      "Helatorstai on torstaina 6.5.2027 (viikko 18). Se on arkipyhä ja yleinen vapaapäivä. Ota perjantai 7.5. vapaaksi, niin saat neljän päivän loman.",
    );
    expect(holidayFaqs(holidayPageFor(2027, "helatorstai"))).toHaveLength(8);

    const juhannus = holidayPageMeta(2027, "juhannusaatto");
    expect(juhannus.title).toBe("Juhannus 2027: juhannusaatto 25.6., viikko 25 | Viikko Nro");
    expect(juhannus.description).toBe(
      "Juhannusaatto on perjantaina 25.6.2027 ja juhannuspäivä lauantaina 26.6.2027 (viikko 25). Katso onko aatto vapaapäivä ja milloin liputetaan.",
    );
    expect(holidayFaqs(holidayPageFor(2027, "juhannusaatto"))).toHaveLength(9);
  });

  it("keeps new copy free of en dashes", () => {
    const EN_DASH = String.fromCharCode(0x2013);
    for (const meta of [
      yearMeta(2026),
      calendarMeta(2027),
      schoolHolidayMeta(2026),
      schoolHolidayMeta(2027),
      holidayPageMeta(2027, "paasiaispaiva"),
      holidayPageMeta(2027, "helatorstai"),
      holidayPageMeta(2027, "juhannusaatto"),
      weekMeta(46, 2026),
      weekMeta(42, 2026),
      holidayPageMeta(2026, "itsenaisyyspaiva"),
    ]) {
      expect(meta.title + meta.description).not.toContain(EN_DASH);
    }
  });
});
