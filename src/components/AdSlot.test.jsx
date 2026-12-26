import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import AdSlot from "./AdSlot.jsx";

// Vitest stubs CSS imports, so read the file itself.
const adCss = readFileSync("src/components/adSlot.css", "utf8");

describe("AdSlot component", () => {
  it("prerenders only an empty reserved box, so static HTML stays ad-free (PD-19)", () => {
    const html = renderToStaticMarkup(<AdSlot placement="test-slot" />);
    expect(html).toBe('<aside class="ad-unit ad-unit--banner noprint" data-ad-placement="test-slot"></aside>');
    expect(html).not.toContain("adsbygoogle");
    expect(html).not.toContain("<ins");
  });

  it("reserves the tallest measured unit: 280px, and 390 to 430px on phones", () => {
    expect(adCss).toMatch(/\.ad-unit \{[^}]*min-height: 280px/);
    expect(adCss).toMatch(/max-width: 600px\) \{\s*\.ad-unit \{\s*min-height: clamp\(390px, 100vw, 430px\)/);
  });
});
