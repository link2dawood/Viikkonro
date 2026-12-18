import { describe, expect, it } from "vitest";
import { evaluateTrafficDay } from "./gscTraffic.js";

describe("Search Console traffic floors", () => {
  const limits = { impressionsMin: 3500, clicksMin: 30 };
  const day = (impressions, clicks) => ({ keys: ["2026-12-09"], impressions, clicks });

  it("accepts traffic above the old upper bound and at the minimum", () => {
    expect(evaluateTrafficDay(day(23603, 92), limits)).toEqual([]);
    expect(evaluateTrafficDay(day(3500, 30), limits)).toEqual([]);
  });

  it("reports low impressions and clicks independently", () => {
    expect(evaluateTrafficDay(day(3499, 30), limits)).toEqual(["2026-12-09: 3499 impressions (minimum 3500)"]);
    expect(evaluateTrafficDay(day(23603, 29), limits)).toEqual(["2026-12-09: 29 clicks (minimum 30)"]);
    expect(evaluateTrafficDay(day(3499, 29), limits)).toHaveLength(2);
  });

  it("rejects unavailable metrics instead of reporting a pass", () => {
    expect(() => evaluateTrafficDay(day(undefined, 30), limits)).toThrow(/invalid traffic metrics/);
  });
});
