import React from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import DateCalculator from "./DateCalculator.jsx";
import { PRERENDER_MAX_YEAR } from "../components/dateUtils.js";

// The horizon moves every 1 January, so the out-of-range year is derived from it.
const BEYOND = PRERENDER_MAX_YEAR + 1;
const WEEK_LINK_BEYOND = new RegExp(`href="/viikko-\\d+-${BEYOND}"`);

describe("DateCalculator component", () => {
  it("renders week link when the resulting week is within the published horizon", () => {
    const html = renderToStaticMarkup(
      <HelmetProvider>
        <MemoryRouter>
          <DateCalculator initialStart="2026-10-30" initialAmount="1" initialUnit="paivaa" initialDirection={1} />
        </MemoryRouter>
      </HelmetProvider>
    );
    expect(html).toContain('href="/viikko-44-2026"');
  });

  it("renders week as plain text without a dead link beyond the published horizon", () => {
    const html = renderToStaticMarkup(
      <HelmetProvider>
        <MemoryRouter>
          <DateCalculator initialStart={`${BEYOND}-05-31`} initialAmount="1" initialUnit="paivaa" initialDirection={1} />
        </MemoryRouter>
      </HelmetProvider>
    );
    expect(html).toContain(`1. kesäkuuta ${BEYOND}`);
    expect(html).toContain("viikko ");
    expect(html).not.toMatch(WEEK_LINK_BEYOND);
  });
});
