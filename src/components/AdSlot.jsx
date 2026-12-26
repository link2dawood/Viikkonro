import { useEffect, useRef, useState } from "react";
import "./adSlot.css";

const layoutPreviewEnabled =
  import.meta.env.VITE_AD_LAYOUT_PREVIEW === "true";

// Publisher and the single responsive display unit. See
// docs/adsense-placement-plan.md before changing either, or before adding a
// second unit: the slot IDs live in the AdSense account.
const AD_CLIENT = "ca-pub-5553975522423673";
const AD_SLOT = "8867840228";

// AdSense placement. The loader ships from index.html; this mounts the unit.
//
// The unit is responsive, so it serves every viewport and the markup carries
// no width or height: AdSense sizes the creative to the container, and
// data-full-width-responsive lets it use the whole viewport width on phones.
//
// The empty, height-reserving <aside> is prerendered, so mounting the unit never
// moves the content below it. The <ins> itself still mounts after the first
// client render, for two reasons:
//   1. The <ins> must never reach prerendered HTML. PD-19 asserts that, and ad
//      markup in a static file would be requested on behalf of a viewport that
//      has not been measured yet.
//   2. Rendering it during SSR would put ad markup in the hydration tree,
//      which the loader rewrites in place.
const AdSlot = ({ placement, format = "banner" }) => {
  const [mounted, setMounted] = useState(false);
  const [empty, setEmpty] = useState(false);
  const slotRef = useRef(null);
  const insRef = useRef(null);

  useEffect(() => {
    if (layoutPreviewEnabled) return;
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !insRef.current) return;
    try {
      // index.html appends the loader at idle after load, so that the large
      // majority of pages, which mount no unit, do not pay for it during
      // load. This page does mount one, so ask for the loader now: the
      // viewport has been measured and there is a real slot to fill. The
      // helper is idempotent, and the push below queues on window.adsbygoogle
      // either way, so the unit fills whichever request arrives first.
      window.viikkonroLoadAds?.();
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // A blocked, failed or ad-blocked loader must never break the page.
    }
  }, [mounted]);

  // An unfilled slot collapses, but only while it is still below the viewport:
  // collapsing it on screen, or above the reader, would move what they read.
  useEffect(() => {
    const ins = insRef.current;
    if (!mounted || !ins || typeof IntersectionObserver === "undefined") return;
    let viewport;
    const status = new MutationObserver(() => {
      if (ins.dataset.adStatus !== "unfilled") return;
      status.disconnect();
      viewport = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top <= 0) return;
        viewport.disconnect();
        setEmpty(true);
      });
      viewport.observe(slotRef.current);
    });
    status.observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
    return () => {
      status.disconnect();
      viewport?.disconnect();
    };
  }, [mounted]);

  if (layoutPreviewEnabled) {
    return (
      <aside
        className={`ad-slot ad-slot--${format} noprint`}
        aria-label="Suunniteltu mainospaikka"
        data-ad-placement={placement}
      >
        <span className="ad-slot__label">Mainospaikan esikatselu</span>
        <span className="ad-slot__name">{placement}</span>
        <div className="ad-slot__mount" aria-hidden="true" />
      </aside>
    );
  }

  return (
    <aside
      ref={slotRef}
      className={`ad-unit ad-unit--${format}${empty ? " ad-unit--empty" : ""} noprint`}
      data-ad-placement={placement}
    >
      {mounted && (
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={AD_CLIENT}
          data-ad-slot={AD_SLOT}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      )}
    </aside>
  );
};

export default AdSlot;
