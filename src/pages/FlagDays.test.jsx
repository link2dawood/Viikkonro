import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import FlagDays from "./FlagDays.jsx";
import { flagDaysInYear } from "../data/flagDayPages.js";

const render = (year, day) => {
  globalThis.__VIIKKONRO_RENDER_DAY__ = day;
  return renderToStaticMarkup(
    <HelmetProvider><MemoryRouter><FlagDays year={year} /></MemoryRouter></HelmetProvider>,
  );
};

afterEach(() => {
  delete globalThis.__VIIKKONRO_RENDER_DAY__;
});

describe("flag day page", () => {
  it("has a background sentence for every flag day", () => {
    for (const day of flagDaysInYear(2027)) expect(day.background, day.name).toBeTruthy();
  });

  it("shows the next flag day on the current year's page", () => {
    const html = render(2027, "2027-01-10");
    expect(html).toContain("Seuraava liputuspäivä");
    expect(html).toContain("26 päivän päästä");
  });

  it("says when today is a flag day", () => {
    expect(render(2027, "2027-02-05")).toContain("Tänään liputetaan");
  });

  it("points a past year's page to the current year", () => {
    const html = render(2026, "2027-01-10");
    expect(html).toContain('href="/liputuspaivat-2027"');
    expect(html).not.toContain("Seuraava liputuspäivä");
  });

  it("shows the flag times", () => {
    expect(render(2027, "2026-12-24")).toContain("viimeistään kello 21");
  });
});
