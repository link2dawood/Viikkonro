import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import Paydays from "./Paydays.jsx";
import { PRERENDER_MAX_YEAR } from "../components/dateUtils.js";

// The horizon moves every 1 January, so the out-of-range year is derived from it.
const BEYOND = PRERENDER_MAX_YEAR + 1;
const WEEK_LINK_BEYOND = new RegExp(`href="/viikko-\\d+-${BEYOND}"`);

describe("payday week links at the prerender horizon", () => {
  it("renders an out-of-range ISO week as text instead of a 404 link", () => {
    const html = renderToStaticMarkup(
      <HelmetProvider><MemoryRouter><Paydays year={BEYOND} /></MemoryRouter></HelmetProvider>,
    );
    expect(html).not.toMatch(WEEK_LINK_BEYOND);
    expect(html).toContain(`.12.${BEYOND}`);
    expect(html).not.toMatch(/NaN|Invalid Date|undefined/);
  });
});
