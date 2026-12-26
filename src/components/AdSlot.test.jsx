import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import AdSlot from "./AdSlot.jsx";

describe("AdSlot component", () => {
  it("prerenders only an empty reserved box, so static HTML stays ad-free (PD-19)", () => {
    const html = renderToStaticMarkup(<AdSlot placement="test-slot" />);
    expect(html).toBe('<aside class="ad-unit ad-unit--banner noprint" data-ad-placement="test-slot"></aside>');
    expect(html).not.toContain("adsbygoogle");
    expect(html).not.toContain("<ins");
  });
});
