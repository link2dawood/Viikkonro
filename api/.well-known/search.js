// Search for Agents endpoint — returns site search results as Markdown.
// Spec: https://developers.cloudflare.com/ai-search/how-to/search-for-agents/
//
// This endpoint allows AI agents to search the site with a single request
// instead of crawling pages. Results are returned in text/markdown format.

import { faqs } from "../../src/data/faqs.js";
import { SITE_URL } from "../../src/data/seo.js";

// Flatten all FAQ items from categories
function getAllFaqs() {
  const allFaqs = [];
  for (const category of faqs) {
    for (const item of category.items) {
      if (item && item.q && item.a) {
        allFaqs.push({ category: category.title, q: item.q, a: item.a });
      }
    }
  }
  return allFaqs;
}

// Static page index for search (Finnish ISO week number site)
const PAGES = [
  { path: "/", title: "Mikä viikko nyt on?", description: "Kuluva viikkonumero ja viikkolaskuri" },
  { path: "/mika-on-viikkonumero", title: "Mikä on viikkonumero?", description: "ISO 8601 -standardin selitys" },
  { path: "/viikko-alkaa-maanantaista", title: "Miksi viikko alkaa maanantaista?", description: "Viikon alku ja torstaisääntö" },
  { path: "/kuinka-monta-viikkoa-vuodessa", title: "Kuinka monta viikkoa vuodessa on?", description: "52 vai 53 viikkoa ja miksi" },
  { path: "/kuinka-monta-viikkoa-kuukaudessa", title: "Kuinka monta viikkoa kuukaudessa on?", description: "Keskimäärin 4,33 viikkoa" },
  { path: "/miksi-vuodessa-on-53-viikkoa", title: "Miksi vuodessa on 53 viikkoa?", description: "ISO 8601 torstaisääntö" },
  { path: "/kuinka-monta-paivaa-vuodessa", title: "Kuinka monta päivää vuodessa on?", description: "365 tai 366 päivää" },
  { path: "/kuinka-monta-tyopaivaa-vuodessa", title: "Kuinka monta työpäivää vuodessa on?", description: "251-254 työpäivää" },
  { path: "/kuinka-monta-tyopaivaa-kuukaudessa", title: "Kuinka monta työpäivää kuukaudessa on?", description: "Keskimäärin 21 työpäivää" },
  { path: "/kuinka-monta-tyotuntia-vuodessa", title: "Kuinka monta työtuntia vuodessa on?", description: "Noin 1890 tuntia" },
  { path: "/ukk", title: "Usein kysytyt kysymykset", description: "Kattavat vastaukset viikkonumeroista" },
  { path: "/avoin-data", title: "Avoin data ja JSON-rajapinta", description: "Datasetit ja API-dokumentaatio" },
  { path: "/chrome-extension", title: "Chrome-laajennus", description: "Viikkonumero Chrome-työkalupalkissa" },
  { path: "/android-sovellus", title: "Android-sovellus", description: "Viikkonro-sovellus ja widgetit" },
  { path: "/paivamaaralaskuri", title: "Päivämäärälaskuri", description: "Lisää tai vähennä päiviä" },
  { path: "/ikalaskuri", title: "Ikälaskuri", description: "Tarkka ikä vuosina ja päivinä" },
  { path: "/tuntilaskuri", title: "Tuntilaskuri", description: "Työtunnit kellonajoista" },
  { path: "/vuosilomalaskuri", title: "Vuosilomalaskuri", description: "Lomapäivien laskenta" },
  { path: "/yrityskalenteri", title: "Yrityskalenteri", description: "Oma kalenteri logolla" },
  { path: "/lomasuunnittelija", title: "Lomasuunnittelija", description: "Pitkien taukojen laskuri" },
  { path: "/projektiaikataulu", title: "Projektiaikataulu", description: "Työpäivät ja välitavoitteet" },
  { path: "/rakennuskalenteri", title: "Rakennuskalenteri", description: "Työmaan viikkoaikataulu" },
  { path: "/sprinttisuunnittelija", title: "Sprinttisuunnittelija", description: "Sprintit ja kapasiteetti" },
  { path: "/raskauslaskuri", title: "Raskauslaskuri", description: "Raskausviikko ja laskettu aika" },
  { path: "/kuukautislaskuri", title: "Kuukautislaskuri", description: "Seuraavat kuukautiset" },
  { path: "/auringonlasku", title: "Auringonnousu ja -lasku", description: "Ajat 15 kaupungissa" },
  { path: "/kalenteritilaus", title: "Kalenteritilaus", description: "ICS-syöte kalentereihin" },
  { path: "/upota-viikkonumero", title: "Viikkonumero-widget", description: "Upotettava widget" },
  { path: "/tietoa-meista", title: "Tietoa meistä", description: "Palvelun esittely" },
  { path: "/ota-yhteytta", title: "Ota yhteyttä", description: "Yhteydenottolomake" },
  { path: "/kalenteripohjat", title: "Kalenteripohjat", description: "Ilmaiset suunnittelupohjat" },
  { path: "/hr-kalenteri", title: "HR-kalenteri", description: "Henkilöstöhallinnon vuosikello" },
  { path: "/tiimin-lomat", title: "Tiimin lomasuunnittelu", description: "Organisaation lomasuunnittelu" },
  { path: "/kaikki-vuodet", title: "Vuosihakemisto", description: "Kaikki julkaistut vuodet" },
  { path: "/suomi-vs-usa-viikkonumerot", title: "Suomi vs. USA viikkonumerot", description: "ISO 8601 vs. sunnuntaiviikko" },
  { path: "/mika-kuukausi-nyt", title: "Mikä kuukausi nyt on?", description: "Nykyinen kuukausi" },
  { path: "/mika-vuosi-nyt", title: "Mikä vuosi nyt on?", description: "Nykyinen vuosi" },
  { path: "/viikonpaiva", title: "Mikä viikonpäivä oli?", description: "Viikonpäivälaskuri" },
];

// Simple text similarity scoring
function scoreMatch(text, query) {
  const textLower = text.toLowerCase();
  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(/\s+/).filter(Boolean);

  let score = 0;

  // Exact phrase match (highest priority)
  if (textLower.includes(queryLower)) {
    score += 100;
  }

  // Word matches
  for (const word of queryWords) {
    if (word.length < 2) continue;
    if (textLower.includes(word)) {
      score += 10;
      // Bonus for word appearing at start
      if (textLower.startsWith(word)) score += 5;
    }
  }

  return score;
}

function searchContent(query) {
  const results = [];

  // Search FAQs
  const allFaqs = getAllFaqs();
  for (const faq of allFaqs) {
    const qScore = scoreMatch(faq.q, query);
    const aScore = scoreMatch(faq.a, query) * 0.5; // Answer matches weighted lower
    const totalScore = qScore + aScore;
    if (totalScore > 0) {
      results.push({
        type: "faq",
        title: faq.q,
        content: faq.a,
        category: faq.category,
        score: totalScore,
      });
    }
  }

  // Search pages
  for (const page of PAGES) {
    const titleScore = scoreMatch(page.title, query) * 2;
    const descScore = scoreMatch(page.description, query);
    const totalScore = titleScore + descScore;
    if (totalScore > 0) {
      results.push({
        type: "page",
        title: page.title,
        url: `${SITE_URL}${page.path}`,
        description: page.description,
        score: totalScore,
      });
    }
  }

  // Sort by score descending
  results.sort((a, b) => b.score - a.score);

  // Limit results
  return results.slice(0, 20);
}

function formatResultsAsMarkdown(query, results) {
  const lines = [
    "# Search results",
    "",
    `Query: "${query}"`,
    "",
    `Found ${results.length} result${results.length !== 1 ? "s" : ""} on Viikko Nro (viikkonro.fi), a Finnish ISO week number and calendar site.`,
    "",
  ];

  if (results.length === 0) {
    lines.push("No matching content found. Try different keywords or browse:");
    lines.push("");
    lines.push(`- [Home](${SITE_URL}/) - Current week number`);
    lines.push(`- [FAQ](${SITE_URL}/ukk) - All frequently asked questions`);
    lines.push(`- [Open Data](${SITE_URL}/avoin-data) - JSON API documentation`);
    lines.push(`- [LLM Reference](${SITE_URL}/llms-full.txt) - Full site index for AI systems`);
  } else {
    // Group results by type
    const faqResults = results.filter((r) => r.type === "faq");
    const pageResults = results.filter((r) => r.type === "page");

    if (pageResults.length > 0) {
      lines.push("## Pages");
      lines.push("");
      for (const result of pageResults) {
        lines.push(`- [${result.title}](${result.url})`);
        lines.push(`  ${result.description}`);
        lines.push("");
      }
    }

    if (faqResults.length > 0) {
      lines.push("## Frequently Asked Questions");
      lines.push("");
      for (const result of faqResults) {
        lines.push(`### ${result.title}`);
        lines.push("");
        lines.push(result.content);
        lines.push("");
      }
    }
  }

  lines.push("---");
  lines.push("");
  lines.push("## About this site");
  lines.push("");
  lines.push("Viikko Nro (viikkonro.fi) is a Finnish ISO 8601 week number and calendar utility site. It provides:");
  lines.push("- Current week number lookup");
  lines.push("- Date-to-week calculators");
  lines.push("- Finnish public holidays and flag days");
  lines.push("- School holidays by region");
  lines.push("- Planning tools (vacation, projects, shifts)");
  lines.push("- Open JSON data feeds (no auth required)");
  lines.push("");
  lines.push("## Machine-readable resources");
  lines.push("");
  lines.push(`- [llms.txt](${SITE_URL}/llms.txt) - Concise site index`);
  lines.push(`- [llms-full.txt](${SITE_URL}/llms-full.txt) - Full reference with all FAQs`);
  lines.push(`- [Open Data](${SITE_URL}/avoin-data) - JSON API documentation`);
  lines.push(`- [Knowledge Graph](${SITE_URL}/data/knowledge-graph.json) - Entity relationships`);

  return lines.join("\n");
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    // Only handle GET requests
    if (request.method !== "GET") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { "Content-Type": "text/plain", Allow: "GET" },
      });
    }

    const query = url.searchParams.get("q");

    // Missing query parameter
    if (!query || query.trim() === "") {
      return new Response(
        [
          "# Search for Agents",
          "",
          "This endpoint provides site-wide search for AI agents.",
          "",
          "## Usage",
          "",
          "```",
          "GET /.well-known/search?q={query}",
          "```",
          "",
          "Returns relevant content from viikkonro.fi as Markdown.",
          "",
          "## Example",
          "",
          "```",
          `GET ${SITE_URL}/.well-known/search?q=viikkonumero`,
          "```",
          "",
          "## Documentation",
          "",
          "- [Search for Agents spec](https://developers.cloudflare.com/ai-search/how-to/search-for-agents/)",
          `- [Site index](${SITE_URL}/llms-full.txt)`,
        ].join("\n"),
        {
          status: 200,
          headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "Accept-Query": "q",
            "Cache-Control": "public, max-age=3600",
          },
        }
      );
    }

    // Perform search
    const results = searchContent(query.trim());
    const markdown = formatResultsAsMarkdown(query.trim(), results);

    return new Response(markdown, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Accept-Query": "q",
        "Cache-Control": "public, max-age=300",
        "X-Results-Count": String(results.length),
      },
    });
  },
};
