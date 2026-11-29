import { describe, expect, it } from "vitest";
import { breadcrumbTrail } from "./seo.js";
import { breadcrumbNode } from "./pageJsonLd.js";
import { CALENDAR_META } from "./nameDays.js";

describe("calendar and print breadcrumbs", () => {
  it("keeps every dated child under the matching year calendar", () => {
    for (const path of [
      "/kalenteri-2027-alkuvuosi",
      "/kalenteri-2027-loppuvuosi",
      "/tulostettava-kalenteri-2027",
      "/tulosta-2027",
    ]) {
      expect(breadcrumbTrail(path)[1]).toEqual({
        name: "Kalenteri 2027",
        path: "/kalenteri-2027",
      });
    }
  });

  it("does not create a self-referential parent for a full-year calendar", () => {
    expect(breadcrumbTrail("/kalenteri-2027")).toEqual([
      { name: "Etusivu", path: "/" },
      { name: "Kalenteri 2027", path: "/kalenteri-2027" },
    ]);
  });

  it("gives the two print artifacts distinct leaf labels", () => {
    expect(breadcrumbTrail("/tulosta-2027").at(-1).name).toBe(
      "Tulostettava viikkolista 2027",
    );
    expect(breadcrumbTrail("/tulostettava-kalenteri-2027").at(-1).name).toBe(
      "Tulostettava kalenteri 2027",
    );
  });

  it("does not link the name-day hub while the almanac is incomplete", () => {
    // The pages render "Nimipäivät" as plain text until CALENDAR_META.complete,
    // so the trail and the BreadcrumbList must not claim a URL for that level.
    const trail = breadcrumbTrail("/nimipaivat/01-02");
    const hub = trail[1];
    expect(hub.name).toBe("Nimipäivät");
    expect(Boolean(hub.path)).toBe(CALENDAR_META.complete);

    const items = breadcrumbNode("/nimipaivat/01-02").itemListElement;
    expect(items[0].item).toBe("https://viikkonro.fi/");
    expect("item" in items[1]).toBe(CALENDAR_META.complete);
    expect(items[2].item).toBe("https://viikkonro.fi/nimipaivat/01-02");
  });
});
