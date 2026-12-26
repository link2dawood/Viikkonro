import { describe, expect, it } from "vitest";
import { PRERENDER_MAX_YEAR } from "../components/dateUtils.js";
import { easterMoon, moonFaqs, moonOverview } from "./moonPhases.js";
import { isIndexable } from "./seo.js";

describe("moon phase pages", () => {
  it("lists the whole forward horizon and keeps the floor at last year", () => {
    expect(isIndexable(`/kuun-vaiheet-${PRERENDER_MAX_YEAR}`)).toBe(true);
    expect(isIndexable("/kuun-vaiheet-2025", 2027)).toBe(false);
  });

  it("compares Easter with the astronomical full moon", () => {
    expect(easterMoon(2027).follows).toBe(true);
    // 2019: full moon 21.3. Finnish time, Easter only on 21.4.
    expect(easterMoon(2019).follows).toBe(false);
  });

  it("covers ten years and answers the year-specific questions", () => {
    expect(moonOverview()).toHaveLength(10);
    const questions = moonFaqs(2027).map((f) => f.q);
    expect(questions).toContain("Miten täysikuu liittyy pääsiäiseen vuonna 2027?");
  });
});
