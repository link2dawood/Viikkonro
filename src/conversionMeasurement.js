// A closed vocabulary: never pass a form, response body, referrer, checkout
// URL or planner state to either analytics provider. Failed measurement must not block the action.
import { PRERENDER_MIN_YEAR, PRERENDER_MAX_YEAR, weeksInIsoYear } from "./components/dateUtils.js";
import { analyticsChoiceGranted } from "./consent.js";

const STREAM = "G-B1M6291M6C";
const checkoutAnchors = new Map([
  ["/yrityskalenteri", new Set(["#cc-purchase", "#cc-preview"])],
  ["/yrityskalenteri/ics", new Set(["#cc-purchase", "#cc-preview"])],
  ["/lomasuunnittelija", new Set(["#vuosisuunnitelma", "#vp-purchase"])],
]);
// The newsletter appears across the site. Only count it on public calendar
// pages with predictable URLs; never attach GA's automatic page context to
// health calculators, private planners, payment returns or arbitrary URLs.
function newsletterPage(path) {
  if (path === "/") return true;
  const match = /^\/(viikko-([1-9]\d?)|kuukausi-([1-9]\d?)|vuosi|kalenteri|tulostettava-kalenteri|tulosta)-(\d{4})$/.exec(path);
  if (!match) return false;
  const [, , week, month, y] = match;
  const year = Number(y);
  return year >= PRERENDER_MIN_YEAR && year <= PRERENDER_MAX_YEAR &&
    (!week || Number(week) <= weeksInIsoYear(year)) && (!month || Number(month) <= 12);
}
function emit(name, params, allowed, clarityEvent) {
  try {
    if (!import.meta.env.PROD || typeof window === "undefined") return;
    const { origin, pathname, search, hash, username, password } = window.location;
    if (origin !== "https://viikkonro.fi" || username || password || search || !allowed(pathname)) return;
    if (hash && !(name === "begin_checkout" && checkoutAnchors.get(pathname)?.has(hash))) return;
    if (!analyticsChoiceGranted()) return;
  } catch { return; }

  try { window.gtag?.("event", name, { send_to: STREAM, page_referrer: "", ...params }); }
  catch { /* Analytics is optional. */ }

  // Clarity's Event API takes only a fixed event name, never a payload.
  // Existing checkout_start already covers checkout in Clarity.
  if (clarityEvent) {
    try { window.clarity?.("event", clarityEvent); }
    catch { /* Neither provider may interrupt the action or the other provider. */ }
  }
}

// Called only for the Web3Forms response, never the honeypot's fake success.
export async function acceptedContact(response) {
  const data = await response.json();
  if (!response.ok || data?.success !== true) return false;
  emit("generate_lead", { lead_source: "contact_form" }, path => path === "/ota-yhteytta", "contact_submit_success");
  return true;
}

export function recordNewsletterRequest() {
  emit("newsletter_signup_request", {}, newsletterPage, "newsletter_signup_request");
}

// Only existing public checkout flows use this. The server catalog sells the
// same company-calendar item from the calendar, ICS and vacation entry points.
export function openHostedCheckout(url, navigate = destination => window.location.assign(destination)) {
  let realHandoff = false;
  try {
    const dest = new URL(url);
    realHandoff = dest.origin === "https://polar.sh" && !dest.username && !dest.password &&
      /^\/checkout\/[^/]+/.test(dest.pathname);
  } catch { /* Let the original navigation path handle its own errors. */ }
  navigate(url);
  if (realHandoff) emit("begin_checkout", { items: [{ item_id: "company-calendar" }] }, path => checkoutAnchors.has(path));
}
