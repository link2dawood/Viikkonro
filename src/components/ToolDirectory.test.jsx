import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";
import ToolDirectory from "./ToolDirectory.jsx";
import RelatedTools from "./RelatedTools.jsx";
import { toolGroups, relatedTools } from "../data/toolDirectory.js";
import { COUNTDOWNS } from "../data/countdownPages.js";
import { OFFSETS, offsetPath } from "../data/dateCalculator.js";
import { SUN_CITIES, sunCityPath } from "../data/sunCities.js";

const today = new Date(2026, 9, 11);
const tools = toolGroups(today).flatMap(group => group.tools);
const paths = tools.map(tool => tool.to);
describe("shared homepage tool directory", () => {
  it("separates Pro previews from free tools without changing free planner availability", () => {
    const groups = toolGroups(today);
    const pro = groups.find(group => group.id === "pro");
    const free = groups.find(group => group.id === "suunnittelu");
    expect(pro.tools.map(tool => tool.to)).toEqual(["/yrityskalenteri", "/yrityskalenteri/ics", "/lomasuunnittelija#vuosisuunnitelma"]);
    expect(free.tools.map(tool => tool.to)).toContain("/lomasuunnittelija");
    expect(free.tools.map(tool => tool.to)).not.toContain("/yrityskalenteri");
    expect(pro.tools.find(tool => tool.name === "Lomasuunnittelija Pro").badge).toContain("maksulliset viennit");
    const html = renderToStaticMarkup(<MemoryRouter><ToolDirectory /></MemoryRouter>);
    expect(html).toContain('id="tools-pro"');
    expect(html).toContain('href="#tools-pro"');
    expect(html).toContain("Pro-työkalut");
  });
  it("covers every existing standalone calculator and planning tool", () => {
    for (const path of ["/viikonpaiva", "/paivamaara-viikoksi", "/viikko-paivamaaraksi", "/tyopaivalaskuri", "/paivamaaralaskuri", "/paivien-erotus", "/ikalaskuri", "/tuntilaskuri", "/raskauslaskuri", "/kuukautislaskuri", "/vuosilomalaskuri", "/lomasuunnittelija", "/projektiaikataulu", "/sprinttisuunnittelija", "/rakennuskalenteri", "/hr-kalenteri", "/yrityskalenteri", "/yrityskalenteri/ics", "/kalenteripohjat", "/tiimin-lomat", "/tiimin-lomat/suunnittelu", "/api-playground", "/avoin-data", "/kalenteritilaus", "/upota-viikkonumero", "/auringonlasku", "/nimipaivat/tanaan"]) expect(paths, path).toContain(path);
    for (const path of [...COUNTDOWNS.map(c => c.path), ...OFFSETS.map(offsetPath), ...SUN_CITIES.map(c => sunCityPath(c.slug))]) expect(paths, path).toContain(path);
    expect(new Set(paths).size).toBe(paths.length);
  });
  it("renders all links in server HTML and preserves private document navigation", () => {
    const html = renderToStaticMarkup(<MemoryRouter><ToolDirectory /></MemoryRouter>);
    for (const tool of toolGroups(new Date()).flatMap(group => group.tools)) expect(html).toContain(`href="${tool.to}"`);
    expect(html).toContain('href="/tiimin-lomat/suunnittelu"');
    expect(readFileSync("src/pages/Home.jsx", "utf8")).toContain("<ToolDirectory />");
    expect(readFileSync("src/pages/Calculators.jsx", "utf8")).toContain("<ToolDirectory />");
  });
  it.each([2026,2027,2028])("keeps related calendar and payroll links in year %s", year => {
    expect(relatedTools(`/kalenteri-${year}`,today).map(t => t.to)).toContain(`/pyhapaivat-${year}`);
    expect(relatedTools(`/palkkapaivat-${year}`,today).map(t => t.to)).toContain(`/pyhapaivat-${year}`);
  });
  it("uses unique contextual links without self links or private workspace promotion", () => {
    for (const path of [...paths, "/kalenteripohjat/yrityskalenteri", "/viikko-1-2028"]) {
      const links=relatedTools(path,today).map(t=>t.to);
      expect(links).not.toContain(path);
      expect(links).not.toContain("/tiimin-lomat/suunnittelu");
      expect(new Set(links).size).toBe(links.length);
      expect(links.length).toBeLessThanOrEqual(4);
    }
    for (const path of ["/", "/en", "/laskurit", "/tietosuoja", "/missing-page"]) expect(relatedTools(path,today)).toEqual([]);
  });
  it("provides crawlable related links with a return to the full directory", () => {
    const html=renderToStaticMarkup(<MemoryRouter initialEntries={["/projektiaikataulu"]}><RelatedTools /></MemoryRouter>);
    expect(html).toContain('href="/sprinttisuunnittelija"');
    expect(html).toContain('href="/laskurit"');
    expect(html).toContain("noprint");
  });
});

describe("related tools promote the year people are searching for", () => {
  // The kalenterit group leads with the printable calendar because it is the
  // best-converting page on the site (13.46% CTR) and this group is the
  // fallback for every week, month, year and holiday page. Which *edition* it
  // offers is the point: /tulostettava-kalenteri-2027 drew 426 clicks in the
  // 28 days to 2026-11-27 against 45 for the 2026 one.
  const inNovember = new Date(2026, 10, 29);

  it("offers next year's printable calendar on a current-year page", () => {
    for (const path of ["/viikko-48-2026", "/kuukausi-12-2026", "/vuosi-2026"]) {
      expect(relatedTools(path, inNovember)[0].to, path).toBe("/tulostettava-kalenteri-2027");
    }
  });

  it("keeps an archive or future page in its own year", () => {
    expect(relatedTools("/viikko-48-2024", inNovember)[0].to).toBe("/tulostettava-kalenteri-2024");
    expect(relatedTools("/vuosi-2030", inNovember)[0].to).toBe("/tulostettava-kalenteri-2030");
  });

  it("does not promote next year before the navigation switch month", () => {
    // NAVIGATION_PROMOTION_MONTH is 10, so a current-year page read in spring
    // still offers the current edition.
    expect(relatedTools("/viikko-20-2026", new Date(2026, 3, 15))[0].to).toBe(
      "/tulostettava-kalenteri-2026",
    );
  });
});
