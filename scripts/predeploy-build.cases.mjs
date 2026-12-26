import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { weeksInIsoYear } from "../src/components/dateUtils.js";
import { readSitemapSet } from "./sitemap-set.mjs";
import { TEMPLATE_PATH, TEMPLATES, templatePath } from "../src/platform/templates/catalog.js";
import { COMPANY_ICS_PATH, companyIcsFaqs } from "../src/data/companyIcs.js";
import { PLANNER_PATH, PLANNER_UPDATED, plannerFaqs } from "../src/data/vacationPlanner.js";
import { projectFaqs, PROJECT_UPDATED } from "../src/data/projectTimeline.js";
import { sprintFaqs } from "../src/data/sprintPlanner.js";
import { CONSTRUCTION_PATH, CONSTRUCTION_UPDATED, constructionFaqs } from "../src/data/constructionCalendar.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const siteOrigin = "https://viikkonro.fi";

test("split routes retain full HTML, route preloads and first-paint CSS", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(dist, ".vite/manifest.json"), "utf8"));
  const samples = [
    ["index.html", "Home"], ["hr-kalenteri.html", "HrCalendar"],
    ["projektiaikataulu.html", "ProjectTimeline"], ["kalenteri-2027.html", "CalendarYear"],
    ["kesaaika-2027.html", "DaylightSaving"], ["palkkapaivat-2027.html", "Paydays"],
    ["kalenteripohjat.html", "Templates"], ["404.html", "NotFound"],
  ];
  for (const [file, page] of samples) {
    const html = fs.readFileSync(path.join(dist, file), "utf8");
    assert.match(html, /<h1/);
    assert.doesNotMatch(html, /Ladataan sivua|data-msg="[^"]*switched to client/);
    const chunk = manifest[`src/pages/${page}.jsx`];
    assert.ok(chunk?.isDynamicEntry, `${page} should be a split route`);
    assert.ok(html.includes(`href="/${chunk.file}"`), `${page} should preload before hydration`);
    assert.ok(fs.existsSync(path.join(dist, chunk.file)));
    assert.match(html, /class="consent noprint"[^>]*data-nosnippet=""/);
  }
  const home = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  assert.doesNotMatch(home, /\.cal-day\{|\.dst-cards\{|\.countdown-days\{|\.payment-caption\{/);
  const hr = fs.readFileSync(path.join(dist, "hr-kalenteri.html"), "utf8");
  assert.match(hr, /<style data-route-css=/);
  assert.match(hr, /\.hr-fields/);
  // Each inlined stylesheet needs its disabled link, or the client downloads it
  // again and the repeated @font-face rules shift the page (2026-12-26).
  for (const [file, html] of [["index.html", home], ["hr-kalenteri.html", hr]]) {
    const links = [...html.matchAll(/<link rel="stylesheet" href="(\/assets\/[^"]+\.css)" disabled>/g)].map((match) => match[1]);
    assert.ok(links.length > 0, `${file}: entry stylesheet marker`);
    for (const [, href] of html.matchAll(/<style data-route-css="([^"]+)"/g)) assert.ok(links.includes(href), `${file}: ${href}`);
    assert.doesNotMatch(html, /<link(?![^>]*\bdisabled)[^>]*rel="stylesheet"/, `${file}: no render-blocking stylesheet`);
  }
  const fonts = fs.readFileSync(path.join(root, "src/fonts.css"), "utf8");
  assert.doesNotMatch(fonts, /ibm-plex-mono-600-latin/);
  assert.equal(fonts.match(/font-display: optional/g)?.length, 2, "Bricolage Grotesque and Inter must not swap after first paint");
});

test("dataset MIME rules distinguish documentation HTML from downloadable data", () => {
  const config = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  const rules = config.headers.filter(rule => rule.source.startsWith("/data/"));
  const mimeRules = rules.filter(rule => rule.headers.some(header => header.key.toLowerCase() === "content-type"));
  const docsSource = "/data/(week|month|year|holiday|working-days)";
  assert.deepEqual(mimeRules.map(rule => rule.source).sort(), ["/data/(.*).csv", "/data/(.*).json", "/data/(.*).xml", docsSource]);
  // Later header rules win, so the documentation pages must come after the JSON rule.
  const order = rules.map(rule => rule.source);
  assert.ok(order.indexOf(docsSource) > order.indexOf("/data/(.*).json"));
  const docs = mimeRules.find(rule => rule.source === docsSource);
  assert.deepEqual(docs.headers, [{ key: "Content-Type", value: "text/html; charset=utf-8" }]);
  for (const family of ["week", "month", "year", "holiday", "working-days"]) {
    const html = fs.readFileSync(path.join(dist, `data/${family}.html`), "utf8");
    assert.match(html, /<main/);
    assert.match(html, /<h1/);
  }
});

test("every prerendered site page retains the shared header, main and footer", () => {
  const pages = fs.readdirSync(dist, { recursive: true }).filter((file) =>
    file.endsWith(".html") && !file.startsWith("widget/") && file !== "tiimin-lomat/suunnittelu.html");
  assert.ok(pages.length > 1000, "check the full generated site, not only sample routes");
  for (const file of pages) {
    const html = fs.readFileSync(path.join(dist, file), "utf8");
    if (html.includes('http-equiv="refresh"')) continue; // Redirect documents have no page content.
    assert.match(html, /<header class="nav"/, `${file}: site header`);
    assert.match(html, /<main id="main"/, `${file}: main landmark`);
    assert.match(html, /<footer class="site-footer"/, `${file}: site footer`);
  }
  const css = fs.readdirSync(path.join(dist, "assets"))
    .filter((file) => file.endsWith(".css"))
    .map((file) => fs.readFileSync(path.join(dist, "assets", file), "utf8")).join("\n");
  assert.doesNotMatch(css, /body:has\(\.cal-print\)\s+(?:header|footer)/,
    "printable calendar pages must keep site navigation visible on screen");
});

test("business widget v1 is small, isolated, embeddable and absent from sitemap", () => {
  const html = read("dist/widget/calendar/v1.html"), script = read("dist/widget/calendar/v1.js");
  assert.doesNotMatch(html, /noindex/);
  assert.match(html, /\/widget\/calendar\/v1.js/);
  assert.ok(Buffer.byteLength(script) < 25000, "widget must stay below 25 KB raw");
  assert.doesNotMatch(script, /supabase|clarity|gtag|localStorage|sessionStorage|XMLHttpRequest/);
  assert.doesNotMatch(readSitemapSet(), /\/widget\//);
  assert.match(pageHtml("/upota-viikkonumero"), /yrityskalenteri-widget/);
  const headers = JSON.parse(read("vercel.json")).headers.find((rule) => rule.source === "/widget/calendar/(.*)").headers;
  assert.ok(headers.some((header) => header.key === "Content-Security-Policy" && header.value.includes("connect-src 'none'") && header.value.includes("frame-ancestors *")));
  for (const file of ["ai.txt","llms.txt","llms-full.txt","llms-api.txt","llms-data.txt","llms-glossary.txt","ai-manifest.txt","data/knowledge-graph.json"]) assert.match(read(`dist/${file}`), /\/widget\/calendar\/v1/);
});

test("every generated page carries the stylesheets for the classes it renders", () => {
  // Routes are code split, so a page receives only the CSS reachable from its
  // own page module. A component that renders classes from a stylesheet it
  // never imports therefore ships unstyled, which is how the company calendar
  // editors lost the shared planner fields and the legal pages lost their
  // navigation. Comparing rendered classes against the page's own inlined CSS
  // catches that before it reaches production.
  const owners = new Map();
  for (const sheet of walkFiles(path.join(root, "src"), (name) => name.endsWith(".css"))) {
    const selectors = fs.readFileSync(sheet, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+(?=\{)/g) || [];
    for (const chunk of selectors) {
      for (const match of chunk.matchAll(/\.(-?[A-Za-z_][A-Za-z0-9_-]*)/g)) {
        if (!owners.has(match[1])) owners.set(match[1], new Set());
        owners.get(match[1]).add(path.relative(root, sheet));
      }
    }
  }

  const gaps = [];
  for (const page of walkFiles(dist, (name) => name.endsWith(".html"))) {
    if (page.includes(`${path.sep}widget${path.sep}`) || page.endsWith("404.html")) continue;
    const html = fs.readFileSync(page, "utf8");
    if (/http-equiv=["']refresh/i.test(html)) continue;
    const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((block) => block[1]).join("\n");
    const rendered = new Set();
    for (const attribute of html.matchAll(/\sclass="([^"]*)"/g)) {
      for (const name of attribute[1].split(/\s+/)) if (name) rendered.add(name);
    }
    for (const name of rendered) {
      if (!owners.has(name)) continue;
      if (new RegExp(`\\.${name.replace(/-/g, "\\-")}(?![A-Za-z0-9_-])`).test(styles)) continue;
      gaps.push(`${path.relative(dist, page)} renders .${name} but does not carry ${[...owners.get(name)].join(", ")}`);
    }
  }
  assert.deepEqual(gaps.slice(0, 10), [], `${gaps.length} page/class pairs are missing their stylesheet`);
});

test("the inline head scripts match their Content-Security-Policy hashes", () => {
  // Google Analytics and Clarity both initialize consent in the public head,
  // and each of the three blocks also appends its own third-party tag after
  // load so none of them competes with hydration for the main thread.
  // Every inline script must retain a matching hash in vercel.json.
  const scripts = [...read("dist/index.html").matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 3, "expected the Google Analytics, Clarity and AdSense inline scripts in the generated page");
  // Hash the LF form, which is what the browser receives: git stores this file
  // with LF and Vercel builds on Linux. A Windows checkout materializes CRLF,
  // and hashing that raw gives a digest that is correct nowhere -- it passes
  // locally and fails CI, which has already cost one bad vercel.json edit.
  const policy = JSON.parse(read("vercel.json")).headers
    .find((rule) => rule.source === "/(.*)").headers
    .find((header) => header.key.startsWith("Content-Security-Policy")).value;
  for (const [, script] of scripts) {
    const inlineScript = script.replace(/\r\n/g, "\n");
    const digest = `sha256-${createHash("sha256").update(inlineScript, "utf8").digest("base64")}`;
    assert.ok(policy.includes(digest), `vercel.json script-src is missing ${digest}`);
  }
});

test("Google Analytics is present once on public pages and absent from private and embedded pages", () => {
  const loader = "https://www.googletagmanager.com/gtag/js?id=G-B1M6291M6C";
  for (const file of ["dist/index.html", "dist/tietosuoja.html", "dist/kalenteri-2027.html"]) {
    const html = read(file);
    assert.equal(html.split(loader).length - 1, 1, file);
    assert.ok(html.indexOf(loader) < html.indexOf("</head>"), file);
  }
  for (const file of ["dist/tiimin-lomat/suunnittelu.html", "dist/widget/viikko.html", "dist/widget/calendar/v1.html"]) {
    assert.doesNotMatch(read(file), /googletagmanager|G-B1M6291M6C/, file);
  }
});

function walkFiles(directory, matches) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return walkFiles(entryPath, matches);
    return matches(entry.name) ? [entryPath] : [];
  });
}

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function pageHtml(route) {
  const file = route === "/" ? "index.html" : `${route.slice(1)}.html`;
  return read(path.join("dist", file));
}

function withoutComments(html) {
  return html.replace(/<!--[\s\S]*?-->/g, "");
}

function structuredData(html) {
  const blocks = [...html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  )];
  assert.ok(blocks.length > 0, "expected at least one JSON-LD block");
  return blocks.map((match) => JSON.parse(match[1]));
}

function schemaTypes(documents) {
  return new Set(documents.flatMap((document) => {
    const nodes = document["@graph"] || [document];
    return nodes.flatMap((node) => node["@type"] || []);
  }));
}

function sitemapLocations() {
  const xml = readSitemapSet();
  return [...xml.matchAll(/<url>[\s\S]*?<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)]
    .map((match) => match[1]);
}

test("PD-16 publishes a substantive construction planner without private project assets", () => {
  const html = withoutComments(pageHtml(CONSTRUCTION_PATH));
  assert.ok(html.includes('<link rel="canonical" href="https://viikkonro.fi/rakennuskalenteri" />'));
  assert.ok(!/noindex/i.test(html));
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
  for (const marker of ['id="c-project"', 'id="c-site"', "Viikkoaikataulu", "Projektin yleiskuva", "Tulosta aikataulu", "Lataa PDF", "Lataa Excel", "Lataa CSV", "Lataa ICS"]) assert.ok(html.includes(marker));
  const documents = structuredData(html), nodes = documents.flatMap((document) => document["@graph"] || [document]);
  const types = schemaTypes(documents);
  for (const type of ["WebPage", "FAQPage", "HowTo", "BreadcrumbList"]) assert.ok(types.has(type));
  const faq = nodes.find((node) => node["@type"] === "FAQPage");
  assert.deepEqual(faq.mainEntity.map((item) => [item.name, item.acceptedAnswer.text]), constructionFaqs().map((item) => [item.q, item.a]));
  assert.equal(faq.dateModified, CONSTRUCTION_UPDATED);
  assert.equal(sitemapLocations().filter((location) => location === `${siteOrigin}${CONSTRUCTION_PATH}`).length, 1);
  for (const source of ["/laskurit", "/projektiaikataulu", "/kalenteripohjat/rakennustyomaan-viikkoaikataulu"]) assert.ok(pageHtml(source).includes('href="/rakennuskalenteri"'));
  for (const file of ["ai.txt", "llms.txt", "llms-full.txt", "llms-api.txt", "llms-data.txt", "llms-glossary.txt", "ai-manifest.txt", "data/knowledge-graph.json"]) assert.ok(read(`dist/${file}`).includes("/rakennuskalenteri"));
  assert.deepEqual(fs.readdirSync(path.join(dist, "ics")).sort(), ["liputuspaivat.ics", "pyhapaivat.ics", "viikkonumerot.ics"]);
});

test("PD-15 keeps the planning suite on existing SEO routes with matching FAQs", () => {
  for (const [route, faqs] of [["/projektiaikataulu", projectFaqs], ["/sprinttisuunnittelija", sprintFaqs]]) {
    const html = withoutComments(pageHtml(route));
    for (const label of ["Suunnitelma ja lataukset", "Lataa PDF", "Lataa Excel", "Lataa ICS"]) assert.ok(html.includes(label));
    assert.ok(html.includes(`href="${siteOrigin}${route}"`));
    const nodes = structuredData(html).flatMap((document) => document["@graph"] || [document]);
    const faq = nodes.find((node) => node["@type"] === "FAQPage");
    assert.deepEqual(faq.mainEntity.map((item) => item.name), faqs().map((item) => item.q));
    assert.equal(faq.dateModified, PROJECT_UPDATED);
    assert.equal(sitemapLocations().filter((location) => location === `${siteOrigin}${route}`).length, 1);
  }
  for (const route of ["/kalenteri-2027", "/viikko-24-2027", "/tyopaivalaskuri"]) {
    for (const target of ["/projektiaikataulu", "/sprinttisuunnittelija"]) assert.ok(pageHtml(route).includes(`href="${target}"`), `${route} -> ${target}`);
  }
});

test("PD-14 upgrades the free vacation page without a duplicate route or private assets", () => {
  const html = withoutComments(pageHtml(PLANNER_PATH));
  for (const marker of ['id="v-year"', 'id="v-leave"', 'id="vuosisuunnitelma"', "Yhteinen kalenterinäkymä", "Lataa PDF", "Lataa Excel", "Lataa ICS"]) assert.ok(html.includes(marker), marker);
  assert.ok(html.includes(`href="${siteOrigin}${PLANNER_PATH}"`));
  const nodes = structuredData(html).flatMap((document) => document["@graph"] || [document]);
  const faq = nodes.find((node) => node["@type"] === "FAQPage");
  assert.deepEqual(faq.mainEntity.map((item) => item.name), plannerFaqs().map((item) => item.q));
  assert.equal(faq.dateModified, PLANNER_UPDATED);
  assert.equal(sitemapLocations().filter((location) => location === `${siteOrigin}${PLANNER_PATH}`).length, 1);
  assert.ok(!sitemapLocations().some((location) => location.includes("lomasuunnittelija-pro")));
  assert.ok(read("dist/ai-manifest.txt").includes("Vacation Planner Pro"));
  assert.deepEqual(fs.readdirSync(path.join(dist, "ics")).sort(), ["liputuspaivat.ics", "pyhapaivat.ics", "viikkonumerot.ics"]);
});

test("PD-13 publishes the private ICS guide without company feeds or private URLs", () => {
  const html = withoutComments(pageHtml(COMPANY_ICS_PATH));
  assert.ok(html.includes(`href="${siteOrigin}${COMPANY_ICS_PATH}"`));
  assert.ok(html.includes("Yrityksen ICS-kalenteri"));
  assert.ok(html.includes("Google Kalenteri"));
  assert.ok(html.includes("Outlook verkossa"));
  assert.ok(html.includes("Apple Kalenteri Macissa"));
  assert.ok(html.includes('href="/kalenteritilaus"'));
  assert.ok(html.includes("Yrityksen omille päiville ei julkaista tilausosoitetta"));
  for (const item of companyIcsFaqs()) assert.ok(html.includes(item.q));
  const nodes = structuredData(html).flatMap((document) => document["@graph"] || [document]);
  const types = schemaTypes(structuredData(html));
  for (const type of ["WebPage", "BreadcrumbList", "FAQPage", "HowTo"]) assert.ok(types.has(type), `missing ${type}`);
  const faq = nodes.find((node) => node["@type"] === "FAQPage");
  assert.deepEqual(faq.mainEntity.map((question) => question.name), companyIcsFaqs().map((item) => item.q));
  assert.ok(sitemapLocations().includes(`${siteOrigin}${COMPANY_ICS_PATH}`));
  assert.ok(pageHtml("/yrityskalenteri").includes(`href="${COMPANY_ICS_PATH}"`));
  assert.deepEqual(fs.readdirSync(path.join(dist, "ics")).sort(), ["liputuspaivat.ics", "pyhapaivat.ics", "viikkonumerot.ics"]);
  assert.ok(read("dist/ai-manifest.txt").includes(COMPANY_ICS_PATH));
  assert.ok(read("dist/data/knowledge-graph.json").includes(COMPANY_ICS_PATH));
});

test("PD-12 publishes substantive template pages and all 54 downloadable artifacts", () => {
  const catalog = pageHtml(TEMPLATE_PATH);
  assert.ok(schemaTypes(structuredData(catalog)).has("CollectionPage"));
  const sitemap = sitemapLocations();
  const titles = new Set();
  const descriptions = new Set();
  let assets = 0;
  for (const template of TEMPLATES) {
    const route = templatePath(template);
    const html = pageHtml(route);
    assert.ok(catalog.includes(`href="${route}"`));
    assert.ok(sitemap.includes(siteOrigin + route));
    assert.ok(html.includes(`<link rel="canonical" href="${siteOrigin}${route}" />`));
    assert.ok(html.includes(template.description));
    assert.ok(html.includes(template.limitation));
    titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
    descriptions.add(html.match(/<meta name="description" content="(.*?)"/)[1]);
    const nodes = structuredData(html).flatMap((document) => document["@graph"] || [document]);
    assert.equal(nodes.filter((node) => node["@id"] === `${siteOrigin}${route}#webpage`).length, 1);
    const page = nodes.find((node) => node["@id"] === `${siteOrigin}${route}#webpage`);
    assert.equal(page.associatedMedia.length, 9);
    assert.equal(page.potentialAction.length, 9);
    assert.ok(schemaTypes(structuredData(html)).has("CreativeWork"));
    for (const asset of template.downloadableAssets) {
      assert.ok(html.includes(`href="${asset.path}"`), `visible link: ${asset.path}`);
      const bytes = fs.readFileSync(path.join(dist, asset.path));
      assert.ok(bytes.length > 100);
      assets += 1;
      if (asset.format === "pdf") {
        assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");
        assert.ok(bytes.subarray(-10).toString().includes("%%EOF"));
        assert.ok(html.includes(`type="application/pdf" title="${asset.year}" href="${siteOrigin}${asset.path}"`));
      } else if (asset.format === "xlsx") {
        assert.equal(bytes.subarray(0, 2).toString(), "PK");
        assert.ok(bytes.toString().includes("Päivämääräviite"));
        assert.ok(bytes.toString().includes("Suunnitelma"));
      } else {
        assert.deepEqual([...bytes.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
        const csv = bytes.toString("utf8");
        assert.ok(csv.includes("ISO-viikkovuosi"));
        assert.ok(csv.includes("Itsenäisyyspäivä"));
        if (template.id === "shifts" || template.id === "company") {
          assert.equal(csv.split("\r\n").length - 1, asset.year === 2028 ? 366 : 365);
          if (asset.year === 2028) assert.ok(csv.includes("2028-02-29"));
        }
      }
    }
  }
  assert.equal(assets, 54); assert.equal(titles.size, 6); assert.equal(descriptions.size, 6);
  // All 54 exports are submitted in sitemap-templates.xml (user-approved
  // 2026-11-23). A paid template would be excluded here exactly as
  // build-templates.mjs excludes its files from dist.
  const submittedTemplateAssets = sitemapLocations().filter((url) => url.includes("/pohjat/"));
  assert.equal(submittedTemplateAssets.length, 54, "every generated template export is submitted in the sitemap");
  assert.equal(new Set(submittedTemplateAssets).size, 54, "no duplicate template entries");
  for (const format of ["xlsx", "csv", "pdf"]) {
    assert.equal(
      submittedTemplateAssets.filter((url) => url.endsWith(`.${format}`)).length,
      18,
      `all 18 ${format} exports are submitted`,
    );
  }
  const headers = JSON.parse(read("vercel.json")).headers;
  // Template exports follow the same policy as /pdf/ and /ics/: no robots
  // directive and no canonical (site-wide no-noindex policy, user-approved
  // 2026-11-23, see docs/noindex.md). The landing page
  // /kalenteripohjat/:slug remains the citable surface.
  assert.ok(
    !headers.some((rule) => rule.source.startsWith("/pohjat/") && JSON.stringify(rule.headers).includes("X-Robots-Tag")),
    "no /pohjat/ rule may declare a robots directive",
  );
  assert.ok(
    !headers.some((rule) => rule.source.startsWith("/pohjat/") && JSON.stringify(rule.headers).includes("canonical")),
    "no /pohjat/ rule may declare a canonical",
  );
  for (const file of ["llms.txt", "ai.txt", "llms-full.txt", "llms-api.txt", "llms-glossary.txt", "ai-manifest.txt"]) assert.ok(read(`dist/${file}`).includes(TEMPLATE_PATH), file);
  const graph = JSON.parse(read("dist/data/knowledge-graph.json"));
  assert.ok(graph.entityMap.some((entity) => entity.entity === "Planning template"));
  assert.ok(graph.relationshipMap.some((edge) => edge.from === "Template catalog" && edge.to === "Planning template" && edge.relation === "hasPart"));
});

test("PD-01 generates every critical SEO landing page with indexable self-canonicals", () => {
  const cases = [
    ["/", /^(?:Viikko|Viikkonumero) \d+ /],
    ["/parillinen-pariton-viikko", /^Parillinen vai pariton viikko/],
    ["/koululomat-2028", /^Syysloma 2028/],
    ["/mika-on-viikkonumero", /^Viikkonumero:/],
    ["/ukk", /^Viikkonumero:/],
    ["/tyopaivalaskuri", /^Työpäivälaskuri/],
    ["/tyopaivat-2026", /^Työpäivät 2026 kuukausittain/],
    ["/viikko-42-2026", /^Viikko 42 2026 \(/],
  ];

  for (const [route, titlePattern] of cases) {
    const html = withoutComments(pageHtml(route));
    const expectedCanonical = route === "/" ? `${siteOrigin}/` : `${siteOrigin}${route}`;
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1] || "";
    assert.match(title, titlePattern, `${route} title`);
    assert.match(html, /<meta name="description" content="[^"]+"\s*\/>/, `${route} description`);
    assert.ok(
      html.includes(`<link rel="canonical" href="${expectedCanonical}" />`),
      `${route} canonical`,
    );
    assert.doesNotMatch(html, /<meta name="robots" content="noindex/i, `${route} must remain indexable`);
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `${route} should have one visible h1`);
  }
});

test("PD-02 keeps the sitemap HTML-only, unique, and complete for new routes", () => {
  const locations = sitemapLocations();
  const buildYear = Number(read("dist/index.html").match(/name="viikkonro-render-day" content="(\d{4})-/)?.[1]);
  assert.ok(Number.isInteger(buildYear) && buildYear > 2000);
  // The full week horizon is indexable again; preserve the original floor.
  const minimumUrls = 1000;
  assert.ok(locations.length >= minimumUrls, `expected at least ${minimumUrls} sitemap URLs, got ${locations.length}`);
  assert.equal(new Set(locations).size, locations.length, "sitemap URLs must be unique");
  assert.ok(locations.every((url) => url.startsWith(`${siteOrigin}/`)), "all sitemap URLs use production origin");
  // PDFs joined the sitemap on 2026-11-23 (user-approved; superseded the
  // 2026-10-06 exclusion), one entry per generated file.
  const submittedPdfLocations = locations.filter((url) => url.includes("/pdf/") && url.toLowerCase().endsWith(".pdf"));
  const generatedPdfNames = fs.readdirSync(path.join(dist, "pdf")).filter((name) => name.endsWith(".pdf"));
  assert.equal(submittedPdfLocations.length, generatedPdfNames.length, "every generated PDF is submitted in the sitemap");
  for (const route of [
    "/parillinen-pariton-viikko",
    "/koululomat-2028",
    "/mika-on-viikkonumero",
    "/tyopaivalaskuri",
  ]) {
    assert.ok(locations.includes(`${siteOrigin}${route}`), `${route} must be in sitemap`);
  }
});

test("PD-03 emits parseable required schema on the new landing pages", () => {
  const cases = [
    ["/parillinen-pariton-viikko", ["WebPage", "Article", "FAQPage", "BreadcrumbList"]],
    ["/koululomat-2028", ["WebPage", "Article", "FAQPage", "BreadcrumbList"]],
    ["/tyopaivalaskuri", ["WebPage", "FAQPage", "BreadcrumbList"]],
    ["/ukk", ["WebPage", "FAQPage", "BreadcrumbList"]],
  ];
  for (const [route, requiredTypes] of cases) {
    const types = schemaTypes(structuredData(pageHtml(route)));
    for (const type of requiredTypes) {
      assert.ok(types.has(type), `${route} is missing ${type} schema`);
    }
  }
});

test("PD-04 renders seven valid same-week links and excludes impossible week 53 pages", () => {
  const regularHtml = pageHtml("/viikko-42-2026");
  const regularYears = [...new Set(
    [...regularHtml.matchAll(/href="\/viikko-42-(\d{4})"/g)].map((match) => Number(match[1])),
  )];
  assert.equal(regularYears.length, 7);
  assert.ok(!regularYears.includes(2026));
  for (const year of regularYears) {
    assert.ok(fs.existsSync(path.join(dist, `viikko-42-${year}.html`)), `missing week 42 page for ${year}`);
  }

  const week53Html = pageHtml("/viikko-53-2026");
  const week53Years = [...new Set(
    [...week53Html.matchAll(/href="\/viikko-53-(\d{4})"/g)].map((match) => Number(match[1])),
  )];
  assert.ok(week53Years.length > 0, "week 53 should have at least one valid cross-year link");
  assert.ok(week53Years.every((year) => weeksInIsoYear(year) === 53));
});

test("PD-05 preserves sourced 2028 school-holiday limits in generated HTML", () => {
  const html = withoutComments(pageHtml("/koululomat-2028"));
  for (const source of ["Helsingin kaupunki", "Turun kaupunki", "Tampereen kaupunki", "Joensuun kaupunki", "Oulun kaupunki"]) {
    assert.ok(html.includes(source), `missing official source: ${source}`);
  }
  assert.ok(html.includes("Ei vielä julkaistua ajankohtaa"));
  assert.ok(html.includes("Sisältö ja lähteet tarkistettu 2026-10-05"));
  assert.doesNotMatch(html, /Tiedot perustuvat aiempien vuosien käytäntöihin/);
});

test("PD-06 keeps every generated PDF downloadable with no robots directive", () => {
  const pdfDirectory = path.join(dist, "pdf");
  const pdfs = fs.readdirSync(pdfDirectory).filter((name) => name.endsWith(".pdf"));
  assert.ok(pdfs.length >= 1000, `expected at least 1000 generated PDFs, got ${pdfs.length}`);
  for (const representative of [
    "kalenteri-2027.pdf",
    "viikko-42-2026.pdf",
    "kuukausi-10-2026.pdf",
  ]) {
    assert.ok(pdfs.includes(representative), `missing ${representative}`);
  }

  // No PDF family may canonicalize to an HTML page: the rolling index windows
  // made that a conflicting signal Search Console never resolves. The bare
  // noindex that replaced those canonicals in the 2026-10-22 amendment was
  // itself removed under the site-wide no-noindex policy (user-approved
  // 2026-11-23, see docs/noindex.md), so a PDF response now carries neither.
  const config = JSON.parse(read("vercel.json"));
  const canonicalRules = config.headers
    .filter((rule) => rule.source.startsWith("/pdf/"))
    .filter((rule) => rule.headers.some((header) => header.key === "Link" && header.value.includes('rel="canonical"')));
  assert.deepEqual(canonicalRules, [], "no PDF family may canonicalize to an HTML page");

  const pdfRule = config.headers.find((rule) => rule.source === "/pdf/(.*)");
  assert.equal(
    pdfRule.headers.find((header) => header.key === "X-Robots-Tag"),
    undefined,
    "no PDF response carries a robots directive",
  );
});

test("PD-07 asserts English surface is fully removed (2026-10-15)", () => {
  const home = pageHtml("/");
  // No hreflang anywhere: the site is Finnish-only now.
  assert.doesNotMatch(home, /hreflang=/, "homepage must not emit hreflang");
  // Nothing may link to the removed /en page.
  assert.ok(!home.includes('href="/en"'), "homepage must not link to /en");
  // The /en sitemap entry is gone (covered by PD-02's required list too).
  assert.ok(!sitemapLocations().includes(`${siteOrigin}/en`), "/en must not be in sitemap");
  // /en is not prerendered anymore.
  assert.throws(() => pageHtml("/en"), "/en must not have generated HTML");
});

test("PD-08 rejects unresolved merge markers in deployable text artifacts", () => {
  const extensions = new Set([".html", ".xml", ".txt", ".json"]);
  const files = fs.readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && extensions.has(path.extname(entry.name)))
    .map((entry) => path.join(entry.parentPath, entry.name));
  const marker = /^(?:<<<<<<<|=======|>>>>>>>)(?: |$)/m;
  const affected = files
    .filter((file) => marker.test(fs.readFileSync(file, "utf8")))
    .map((file) => path.relative(dist, file));
  assert.deepEqual(affected, []);
});

test("PD-09 publishes the company calendar page as an indexable, linked, schema-complete landing page", () => {
  const html = withoutComments(pageHtml("/yrityskalenteri"));
  assert.match(html, /<title>[^<]{10,60}<\/title>/);
  assert.ok(html.includes('<link rel="canonical" href="https://viikkonro.fi/yrityskalenteri" />'));
  assert.ok(!/noindex/i.test(html));
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(html.includes("Luo yrityksellesi oma kalenteri"));
  assert.ok(html.includes("cc-watermark"), "the free preview is watermarked");
  assert.ok(html.includes("Viikkonro Yrityskalenteri"), "the product name is visible");
  assert.ok(html.includes('class="cc-layout" data-clarity-mask="True"'), "company input and preview content are masked");
  assert.ok(html.includes("Osto avaa valitun vuoden"), "paid exports are explained without granting access");
  assert.ok(html.includes("Palauta aiempi osto"), "buyers can restore a private purchase");
  assert.ok(!html.includes("Osta kalenterin"), "buy button requires a live enabled server catalog");
  const types = schemaTypes(structuredData(html));
  for (const type of ["WebPage", "FAQPage", "HowTo", "BreadcrumbList"]) assert.ok(types.has(type), type);
  assert.ok(sitemapLocations().includes(`${siteOrigin}/yrityskalenteri`));
  // The builder's styles belong to this page only; every other page inlines the global stylesheet.
  assert.ok(html.includes(".cc-frame"), "the builder page carries its own styles");
  for (const route of ["/", "/kalenteri-2027", "/viikko-24-2026", "/tyopaivalaskuri"]) {
    assert.ok(!pageHtml(route).includes(".cc-frame"), `${route} must not carry the builder's styles`);
  }
  // Reachable from the existing calendar and print pages.
  for (const route of ["/kalenteri-2027", "/tulostettava-kalenteri-2027", "/tulosta-2027"]) {
    assert.ok(pageHtml(route).includes('href="/yrityskalenteri"'), route);
  }
});

test("PD-10 keeps the development unlock and the 2 MB PDF library out of every page load", () => {
  const assets = fs.readdirSync(path.join(dist, "assets")).filter((name) => name.endsWith(".js"));
  const sources = Object.fromEntries(assets.map((name) => [name, read(path.join("dist", "assets", name))]));
  // No production script contains the development unlock or its UI text.
  for (const [name, source] of Object.entries(sources)) {
    for (const needle of ["dev-unlock", "Avaa lataukset (testi)", "Kehitystila", "viikkonro:dev-license"]) {
      assert.ok(!source.includes(needle), `${name} contains "${needle}"`);
    }
  }
  // The PDF library is its own chunk, and the entry script does not embed it.
  const pdfChunks = assets.filter((name) => sources[name].includes("StartFontMetrics"));
  assert.deepEqual(pdfChunks.length, 1, "exactly one chunk carries pdfkit");
  assert.ok(pdfChunks[0].startsWith("pdfkit-"), `pdfkit chunk is ${pdfChunks[0]}`);
  const entry = /<script type="module"[^>]*src="\/assets\/([^"]+\.js)"/.exec(pageHtml("/yrityskalenteri"))[1];
  assert.ok(!sources[entry].includes("StartFontMetrics"), "the entry script must not embed pdfkit");
  const preloaded = [...pageHtml("/yrityskalenteri").matchAll(/rel="modulepreload"[^>]*href="\/assets\/([^"]+)"/g)].map((m) => m[1]);
  assert.ok(!preloaded.some((name) => name.startsWith("pdfkit-")), "pdfkit must not be preloaded");
});

test("PD-18 keeps the team app separate from public analytics and generated data", () => {
  const landing = pageHtml("/tiimin-lomat"), app = pageHtml("/tiimin-lomat/suunnittelu");
  assert.ok(landing.includes('href="/tiimin-lomat/suunnittelu"'));
  // The private app is the only surface that keeps a robots directive under
  // the 2026-11-23 policy (user-approved; see docs/noindex.md): an empty
  // auth-gated shell has nothing to index.
  assert.ok(app.includes('content="noindex,nofollow,noarchive"'));
  assert.ok(app.includes('content="no-referrer"'));
  assert.ok(!/clarity|bing\.com|adsbygoogle|analytics/i.test(app));
  assert.ok(!sitemapLocations().includes(`${siteOrigin}/tiimin-lomat/suunnittelu`));
  assert.ok(sitemapLocations().includes(`${siteOrigin}/tiimin-lomat`));
  for (const type of ["WebPage", "FAQPage", "HowTo", "BreadcrumbList"]) assert.ok(schemaTypes(structuredData(landing)).has(type));
  const deployment = JSON.parse(read("vercel.json"));
  const privateHeaders = deployment.headers.find((h) => h.source === "/tiimin-lomat/suunnittelu").headers;
  assert.ok(privateHeaders.some((h) => h.key === "Cache-Control" && h.value.includes("no-store")));
  assert.ok(privateHeaders.some((h) => h.key === "Content-Security-Policy" && h.value.includes("frame-ancestors 'none'")));
  for (const publicRoute of ["/", "/lomasuunnittelija", "/yrityskalenteri", "/hr-kalenteri"]) assert.ok(!pageHtml(publicRoute).includes('href="/assets/team-backend-'), publicRoute);
});

test("PD-17 publishes the HR calendar with legal provenance, private exports and schema", () => {
  const html = withoutComments(pageHtml("/hr-kalenteri"));
  assert.ok(html.includes('href="https://viikkonro.fi/hr-kalenteri"'));
  assert.ok(html.includes("TES-kohtainen oma merkintä"));
  assert.ok(html.includes("Finlex"));
  assert.ok(html.includes("ei takaa lainmukaisuutta"));
  assert.ok(!/noindex/i.test(html));
  for (const type of ["WebPage", "FAQPage", "HowTo", "BreadcrumbList"]) assert.ok(schemaTypes(structuredData(html)).has(type));
  assert.equal(sitemapLocations().filter((url) => url === `${siteOrigin}/hr-kalenteri`).length, 1);
  assert.ok(pageHtml("/laskurit").includes('href="/hr-kalenteri"'));
  assert.ok(pageHtml("/kalenteripohjat/hr-ja-palkkapaivien-vuosikello").includes('href="/hr-kalenteri"'));
  for (const file of ["ai.txt", "llms.txt", "llms-full.txt", "llms-api.txt", "llms-data.txt", "llms-glossary.txt", "ai-manifest.txt", "data/knowledge-graph.json"]) assert.ok(read(`dist/${file}`).includes("/hr-kalenteri"), file);
});

test("PD-11 keeps the FAQ landing page focused on viikkonumero with matching schema", () => {
  const html = withoutComments(pageHtml("/ukk"));
  assert.ok(html.includes("<h1>Viikkonumero: usein kysytyt kysymykset</h1>"));
  assert.ok(html.includes('href="/mika-on-viikkonumero"'));
  assert.ok(html.includes('href="/paivamaara-viikoksi"'));

  const documents = structuredData(html);
  const faqNode = documents
    .flatMap((document) => document["@graph"] || [document])
    .find((node) => node["@type"] === "FAQPage" && node["@id"] === `${siteOrigin}/ukk#faq`);
  assert.ok(faqNode, "expected /ukk FAQPage schema");
  assert.equal(faqNode.dateModified, "2026-10-06");
  assert.equal(faqNode.mainEntity[0].name, "Mikä on viikkonumero?");
  assert.ok(html.indexOf("Mikä on viikkonumero?") < html.indexOf("Mikä viikko nyt on?"));
});

test("PD-19 ships the AdSense loader on content pages only, with ads.txt and policy headers", () => {
  const publisher = "ca-pub-5553975522423673";
  const loader = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisher}`;
  const pages = fs.readdirSync(dist, { recursive: true }).filter((file) =>
    file.endsWith(".html") && !file.startsWith("widget/") && file !== "tiimin-lomat/suunnittelu.html");
  assert.ok(pages.length > 1000, "check the full generated site, not only sample routes");

  // Ads belong on content pages. The error page and the meta-refresh redirect
  // document are not content, so they must stay loader-free; the ownership
  // meta is not ad code and stays everywhere.
  const wrong = [];
  for (const file of pages) {
    const html = read(path.join("dist", file));
    const adFree = file === "404.html" || html.includes('http-equiv="refresh"');
    const hasLoader = html.includes(loader);
    if (hasLoader !== !adFree) wrong.push(`${file}: loader ${hasLoader ? "present" : "missing"}`);
    if (!html.includes(`<meta name="google-adsense-account" content="${publisher}"`)) wrong.push(`${file}: ownership meta`);
    assert.ok(!/<ins[^>]*adsbygoogle/.test(html), `${file}: ad units are served from the AdSense account, not prerendered`);
  }
  assert.deepEqual(wrong.slice(0, 10), [], `${wrong.length} pages carry the wrong ad wiring`);

  // Private app and embeddable widget stay free of ad code entirely.
  for (const file of ["tiimin-lomat/suunnittelu.html", "widget/calendar/v1.html", "widget/calendar/v1.js"]) {
    assert.ok(!/googlesyndication|adsbygoogle/i.test(read(path.join("dist", file))), file);
  }

  // ads.txt reaches the build output and names exactly this publisher.
  const adsTxt = read("dist/ads.txt");
  assert.equal(adsTxt, read("public/ads.txt"), "dist/ads.txt must match public/ads.txt");
  assert.ok(
    adsTxt.split(/\r?\n/).some((line) =>
      line.trim() === `google.com, ${publisher.replace("ca-", "")}, DIRECT, f08c47fec0942fa0`),
    "ads.txt needs the Google DIRECT seller line for this publisher",
  );

  // The reported policy allows the ad origins, and printed output excludes ads.
  const policy = JSON.parse(read("vercel.json")).headers
    .find((rule) => rule.source === "/(.*)").headers
    .find((header) => header.key.startsWith("Content-Security-Policy")).value;
  for (const directive of ["script-src", "connect-src", "frame-src"]) {
    const value = policy.split(";").find((part) => part.trim().startsWith(directive));
    assert.ok(value.includes("https://*.googlesyndication.com"), `${directive} must allow AdSense`);
  }
  const css = fs.readdirSync(path.join(dist, "assets"))
    .filter((file) => file.endsWith(".css"))
    .map((file) => read(path.join("dist/assets", file))).join("\n");
  assert.ok(css.includes("ins.adsbygoogle"), "the shipped CSS must hide ad containers");
  assert.match(read("src/App.css"), /@media print \{[\s\S]*?ins\.adsbygoogle[\s\S]*?display: none/,
    "the rule belongs in the print block");
});

test("missing static assets are rewritten to asset-404 with no-store headers", () => {
  const vercel = JSON.parse(read("vercel.json"));
  const rewrites = vercel.rewrites || [];
  assert.ok(
    rewrites.some((r) => r.source === "/assets/(.*)" && r.destination === "/api/asset-404"),
    "vercel.json must rewrite missing assets to /api/asset-404",
  );
  assert.ok(
    rewrites.some((r) => r.source === "/fonts/(.*)" && r.destination === "/api/asset-404"),
    "vercel.json must rewrite missing fonts to /api/asset-404",
  );
  const handlerFile = fs.existsSync(path.join(root, "api/asset-404.js"));
  assert.ok(handlerFile, "api/asset-404.js must exist");
  const handlerSource = read("api/asset-404.js");
  assert.match(handlerSource, /no-store/);
  assert.match(handlerSource, /status:\s*404/);
});

test("CSS includes responsive wrapping to avoid narrow 320px viewport overflow", () => {
  const css = read("src/App.css");
  assert.match(
    css,
    /code\s*\{[\s\S]*?overflow-wrap:\s*anywhere[\s\S]*?word-break:\s*break-word/,
    "inline code must wrap on narrow screens to prevent horizontal scroll",
  );
  assert.match(
    css,
    /@media\s*\(max-width:\s*600px\)[\s\S]*?\.day\s*\{[\s\S]*?flex-direction:\s*column/,
    "day rows must stack on small screens to fit 320px width",
  );
});

test("dateFromDayKey and current-date calculations maintain Helsinki civil date in UTC+14", async () => {
  const { dateFromDayKey, dayOfYear, helsinkiDayKey, isoWeek } = await import("../src/components/dateUtils.js");
  const { currentYearFacts } = await import("../src/data/currentDateContent.js");

  const originalTz = process.env.TZ;
  try {
    for (const zone of ["Europe/Helsinki", "Pacific/Kiritimati", "Asia/Karachi", "UTC"]) {
      process.env.TZ = zone;
      const d = dateFromDayKey("2026-12-31");
      assert.equal(d.getFullYear(), 2026, `year in ${zone}`);
      assert.equal(d.getMonth() + 1, 12, `month in ${zone}`);
      assert.equal(d.getDate(), 31, `day in ${zone}`);
      assert.equal(dayOfYear(d), 365, `dayOfYear in ${zone}`);
      assert.equal(isoWeek(d), 53, `isoWeek in ${zone}`);
      assert.equal(helsinkiDayKey(d), "2026-12-31", `helsinkiDayKey in ${zone}`);

      const facts = currentYearFacts(d);
      assert.equal(facts.year, 2026, `facts.year in ${zone}`);
      assert.equal(facts.currentWeek, 53, `facts.currentWeek in ${zone}`);
      assert.equal(facts.quarter, 4, `facts.quarter in ${zone}`);
    }
  } finally {
    process.env.TZ = originalTz;
  }
});

test("two-digit years 0001-0099 are rejected by date converters and do not silently map to 1901-1999", async () => {
  const {
    createLocalDate,
    dateFromDayKey,
    isoWeek,
    isoYear,
    parseDateInput,
  } = await import("../src/components/dateUtils.js");
  const { computeDateToWeek } = await import("../src/data/dateToWeek.js");

  // Input parser rejects years outside 1000-9999
  assert.equal(parseDateInput("0099-01-04"), null, "0099-01-04 must be rejected");
  assert.equal(parseDateInput("0001-01-01"), null, "0001-01-01 must be rejected");
  assert.equal(computeDateToWeek("0099-01-04"), null, "computeDateToWeek must reject 0099-01-04");

  // Core date utilities construct and preserve exact years without 1900-offset remapping
  const d99 = createLocalDate(99, 0, 4);
  assert.equal(d99.getFullYear(), 99, "createLocalDate must set year 99, not 1999");
  assert.equal(isoYear(d99), 99, "isoYear must compute 99, not 1999");
  assert.equal(isoWeek(d99), 1, "isoWeek must compute week 1 for 4 Jan 0099");

  const dKey = dateFromDayKey("0099-01-04");
  assert.equal(dKey.getFullYear(), 99, "dateFromDayKey must preserve year 99");
});

test("all local #webpage references in generated JSON-LD resolve to existing page nodes", () => {
  const pageNodes = new Set();
  const references = [];

  function scanDir(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanDir(full);
      } else if (entry.isFile() && entry.name.endsWith(".html")) {
        const content = fs.readFileSync(full, "utf8");
        const matches = content.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || [];
        for (const m of matches) {
          const jsonText = m.replace(/<script type="application\/ld\+json">/, "").replace(/<\/script>/, "");
          try {
            const parsed = JSON.parse(jsonText);
            const nodes = Array.isArray(parsed) ? parsed : (parsed["@graph"] || [parsed]);
            for (const node of nodes) {
              if (node["@id"] && node["@id"].endsWith("#webpage")) {
                pageNodes.add(node["@id"]);
              }
              const nodeStr = JSON.stringify(node);
              const refMatches = nodeStr.matchAll(/https:\/\/viikkonro\.fi([^"#]*?)#webpage/g);
              for (const rm of refMatches) {
                const targetUrl = "https://viikkonro.fi" + rm[1] + "#webpage";
                if (node["@id"] !== targetUrl) {
                  references.push({ from: path.relative(dist, full), target: targetUrl });
                }
              }
            }
          } catch {}
        }
      }
    }
  }

  scanDir(dist);
  assert.ok(pageNodes.size > 1000, "page nodes must be present in build output");
  assert.ok(references.length > 2000, "structured data edges must be present in build output");

  const missingRefs = references.filter((r) => !pageNodes.has(r.target));
  assert.deepEqual(
    missingRefs,
    [],
    `found ${missingRefs.length} unresolved #webpage references pointing to omitted nodes: ${JSON.stringify(missingRefs.slice(0, 5))}`,
  );
});
