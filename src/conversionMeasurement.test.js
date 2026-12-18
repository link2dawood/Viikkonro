import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { applyConsent, chooseConsent, CONSENT_KEY, CONSENT_VERSION } from "./consent.js";
import { acceptedContact, openHostedCheckout, recordNewsletterRequest } from "./conversionMeasurement.js";
import { requestSubscription } from "./newsletter.js";

const prod = "https://viikkonro.fi";
const common = { send_to: "G-B1M6291M6C", page_referrer: "" };
const hosted = "https://polar.sh/checkout/test-token";
const row = (analytics, v = CONSENT_VERSION) => JSON.stringify({ v, analytics });
const json = (status, data) => new Response(JSON.stringify(data), { status });
let stored, gtag, clarity, navigate, store;
function visit(path, origin = prod) {
  vi.stubGlobal("window", { location: new URL(path, origin), localStorage: store, gtag, clarity });
}
beforeEach(() => {
  stored = row(true); gtag = vi.fn(); clarity = vi.fn(); navigate = vi.fn();
  store = { getItem: key => key === CONSENT_KEY ? stored : null, setItem: (_k,v) => { stored = v; } };
  vi.stubEnv("PROD", true);
  visit("/");
  applyConsent(true); gtag.mockClear(); clarity.mockClear();
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("public GA4 and Clarity outcome measurement (no external calls)", () => {
  it("records only a successful Web3Forms response, without echoing the response", async () => {
    visit("/ota-yhteytta");
    const send = vi.fn().mockResolvedValueOnce(json(500,{success:true})).mockResolvedValueOnce(json(200,{success:false}))
      .mockResolvedValueOnce(json(200,{success:true,email:"private@example.test",message:"private"}));
    expect(await acceptedContact(await send())).toBe(false);
    expect(await acceptedContact(await send())).toBe(false);
    expect(await acceptedContact(await send())).toBe(true);
    expect(gtag.mock.calls).toEqual([["event","generate_lead",{ ...common, lead_source:"contact_form" }]]);
    expect(clarity.mock.calls).toEqual([["event","contact_submit_success"]]);
  });
  it("counts only accepted double opt-in requests to our API, not enrollments, rejects or alternate endpoints", async () => {
    const send = (status,data,endpoint = "/api/newsletter") => requestSubscription(endpoint,"private@example.test",true,
      vi.fn().mockResolvedValue(json(status,data)), {token:"secret-token"});
    await send(202,{status:"confirmation_required",email:"private@example.test"});
    await send(200,{status:"subscribed"});
    await send(200,{status:"confirmation_required"});
    await send(202,{status:"confirmation_required"},"https://preview.example.test/signup");
    await expect(send(429,{status:"confirmation_required"})).rejects.toThrow();
    expect(gtag.mock.calls).toEqual([["event","newsletter_signup_request",common]]);
    expect(clarity.mock.calls).toEqual([["event","newsletter_signup_request"]]);
  });
  it.each(["/yrityskalenteri", "/yrityskalenteri#cc-purchase", "/yrityskalenteri#cc-preview", "/yrityskalenteri/ics#cc-purchase", "/lomasuunnittelija#vuosisuunnitelma", "/lomasuunnittelija#vp-purchase"])("records the shared real SKU on %s", path => {
    visit(path);
    openHostedCheckout(hosted,navigate);
    expect(navigate).toHaveBeenCalledExactlyOnceWith(hosted);
    expect(gtag.mock.calls).toEqual([["event","begin_checkout",{ ...common, items:[{item_id:"company-calendar"}] }]]);
    expect(clarity).not.toHaveBeenCalled();
  });
  it.each(["https://sandbox.polar.sh/checkout/test","https://example.test/checkout/test","https://polar.sh/","https://user@polar.sh/checkout/test"])("ignores test/non-production handoffs", target => {
    visit("/yrityskalenteri"); openHostedCheckout(target,navigate); expect(gtag).not.toHaveBeenCalled(); expect(clarity).not.toHaveBeenCalled();
  });
  it.each(["/yrityskalenteri#access_token=private", "/yrityskalenteri#vp-purchase", "/lomasuunnittelija#cc-purchase"])("ignores unapproved route fragments on %s", path => {
    visit(path); openHostedCheckout(hosted,navigate); expect(gtag).not.toHaveBeenCalled(); expect(clarity).not.toHaveBeenCalled();
  });
  it("never emits a paid/unlock event or counts failed navigation", () => {
    visit("/yrityskalenteri?payment=return&year=2026"); openHostedCheckout(hosted,navigate);
    visit("/yrityskalenteri"); expect(() => openHostedCheckout(hosted,() => { throw Error("blocked"); })).toThrow();
    expect(gtag).not.toHaveBeenCalled(); expect(clarity).not.toHaveBeenCalled();
  });
  it.each([null,row(false),row(true,1),"invalid"])("fails closed without current opt-in", value => {
    stored=value; recordNewsletterRequest(); expect(gtag).not.toHaveBeenCalled(); expect(clarity).not.toHaveBeenCalled();
  });
  it("honors revocation even if a previous persisted grant cannot be overwritten", () => {
    store.setItem=()=>{throw Error("blocked");};
    chooseConsent(false); gtag.mockClear(); clarity.mockClear();
    recordNewsletterRequest(); expect(gtag).not.toHaveBeenCalled(); expect(clarity).not.toHaveBeenCalled();
  });
  it.each(["http://localhost:3000/","https://preview.vercel.app/","http://viikkonro.fi/","https://www.viikkonro.fi/",
    prod+"/tiimin-lomat/suunnittelu",prod+"/widget/viikko",prod+"/raskauslaskuri",prod+"/vuosi-0001",prod+"/viikko-53-2027",prod+"/kuukausi-13-2027",prod+"/viikko-00-2026","https://user@viikkonro.fi/",prod+"/?email=private",prod+"/#access_token=private"])("excludes non-public or sensitive context", url => {
    visit(url); recordNewsletterRequest(); expect(gtag).not.toHaveBeenCalled(); expect(clarity).not.toHaveBeenCalled();
  });
  it("does not send on development builds, blocked storage, missing/throwing tags or SSR", async () => {
    vi.stubEnv("PROD",false); recordNewsletterRequest(); expect(gtag).not.toHaveBeenCalled(); expect(clarity).not.toHaveBeenCalled();
    vi.stubEnv("PROD",true); const read=store.getItem; store.getItem=()=>{throw Error("blocked");};
    recordNewsletterRequest(); expect(gtag).not.toHaveBeenCalled(); expect(clarity).not.toHaveBeenCalled(); store.getItem=read;
    visit("/ota-yhteytta"); window.gtag=()=>{throw Error("blocked");};
    expect(await acceptedContact(json(200,{success:true}))).toBe(true);
    visit("/yrityskalenteri"); delete window.gtag; openHostedCheckout(hosted,navigate);
    expect(navigate).toHaveBeenCalledOnce(); vi.stubGlobal("window",undefined); expect(recordNewsletterRequest).not.toThrow();
  });
  it.each(["absent", "throws"])("providers are independent if one is %s", mode => {
    visit("/viikko-53-2026");
    const missing = mode === "absent" ? undefined : () => { throw Error("blocked"); };
    window.gtag = missing;
    expect(recordNewsletterRequest).not.toThrow();
    expect(clarity.mock.calls).toEqual([["event","newsletter_signup_request"]]);
    window.gtag = gtag; window.clarity = missing;
    expect(recordNewsletterRequest).not.toThrow();
    expect(gtag.mock.calls).toEqual([["event","newsletter_signup_request",common]]);
  });
  it("keeps the contact honeypot, dev unlock and purchase-status branches out of tracking", () => {
    const contact=readFileSync(new URL("./pages/ContactUs.jsx",import.meta.url),"utf8");
    expect(contact.slice(contact.indexOf("if (honeypot)"),contact.indexOf("// 2. Time-trap"))).not.toContain("acceptedContact");
    for(const file of ["./pages/CompanyCalendar.jsx","./components/vacationPro/VacationPro.jsx"]){
      const src=readFileSync(new URL(file,import.meta.url),"utf8");
      expect(src.match(/openHostedCheckout\(outcome\.url\)/g)).toHaveLength(1);
      const prodBranch=src.slice(src.indexOf('await commerce("checkout"'),src.indexOf("await provider.startCheckout"));
      expect(prodBranch).toMatch(/if \(outcome\.paid\)[\s\S]+?else\s*\{[\s\S]*?openHostedCheckout\(outcome\.url\)/);
    }
    expect(readFileSync(new URL("../index.html",import.meta.url),"utf8")).toContain("'"+common.send_to+"'");
  });
});
