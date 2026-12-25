import { useTodayKey } from "./useToday";

/** Keep the daily artwork keyed to the site's existing local date store.
 * Prerendering and hydration share the render day, and useTodayKey switches
 * immediately to the actual day and refreshes open tabs at midnight.
 */
const artworkByDay = {
  "2026-12-25": {
    image: "/calendar-art/2026-12-25.webp",
    caption: "Hyvää joulua! Perjantai 25. joulukuuta 2026 · Viikko 52 (parillinen), 21.–27.12.2026.",
    alt: "Joulutervehdys: viikko 52, perjantai 25. joulukuuta 2026, 21.–27.12.2026, parillinen viikko, Viikkonro.fi.",
    width: 1672,
    height: 941,
  },
};

function dailyArtworkForDay(day) {
  return artworkByDay[day] ?? null;
}

export default function DailyCalendarArtwork() {
  const artwork = dailyArtworkForDay(useTodayKey());
  if (!artwork) return null;
  return (
    <figure
      className="noprint"
      itemScope
      itemType="https://schema.org/ImageObject"
      style={{ maxWidth: 840, margin: "1.5rem auto", padding: "0 1rem", textAlign: "center" }}
    >
      <img
        itemProp="contentUrl"
        src={artwork.image}
        alt={artwork.alt}
        width={artwork.width}
        height={artwork.height}
        loading="lazy"
        decoding="async"
        style={{ display: "block", width: "100%", height: "auto", borderRadius: "12px" }}
      />
      <figcaption itemProp="caption" style={{ marginTop: ".5rem", fontSize: ".875rem" }}>
        {artwork.caption}
      </figcaption>
    </figure>
  );
}
