import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { useTodayKey } from "./useToday";
import DailyCalendarArtwork from "./DailyCalendarArtwork";

vi.mock("./useToday", () => ({ useTodayKey: vi.fn() }));

describe("daily calendar artwork", () => {
  it("renders exact dated image, caption, and ImageObject only on December 25", () => {
    vi.mocked(useTodayKey).mockReturnValue("2026-12-25");
    const html = renderToStaticMarkup(<DailyCalendarArtwork />);
    expect(html).toContain("/calendar-art/2026-12-25.webp");
    expect(html).toContain("https://schema.org/ImageObject");
    expect(html).toContain("52");
    expect(html).toContain("2026");
    for (const day of ["2026-12-24", "2026-12-26", "2026-12-28", "2027-12-25"]) {
      vi.mocked(useTodayKey).mockReturnValue(day);
      expect(renderToStaticMarkup(<DailyCalendarArtwork />)).toBe("");
    }
  });
});
