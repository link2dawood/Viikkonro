// Local, isolated browser regression: build with VITE_WEB3FORMS_ACCESS_KEY=fixture-only,
// no VITE_TURNSTILE_SITE_KEY, then point FORM_FIXTURE_URL to the loopback preview.
// All third-party requests are blocked or fulfilled with a fixture; no emails are sent.
import assert from "node:assert/strict";
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const home = "https://viikkonro.fi";
const fixtureUrl = new URL(process.env.FORM_FIXTURE_URL || "http://127.0.0.1:4197");
assert.ok(fixtureUrl.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(fixtureUrl.hostname));
const fixture = fixtureUrl.origin;
assert.equal(fixtureUrl.username + fixtureUrl.password, "");
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {}),
});
try {
 for(const {kind,analytics,success} of [
   {kind:"contact",analytics:true,success:true},{kind:"contact",analytics:false,success:true},{kind:"contact",analytics:true,success:false},
   {kind:"newsletter",analytics:true,success:true},{kind:"newsletter",analytics:false,success:true},{kind:"newsletter",analytics:true,success:false},
 ]) {
  const context=await browser.newContext({serviceWorkers:"block"}); let accepted=0;
  if(kind==="contact") await context.addInitScript(granted=>{localStorage.setItem("viikkonro-consent",JSON.stringify({v:2,analytics:granted}));},analytics);
  await context.route("**/*",async route=>{
   const u=new URL(route.request().url());
   if(u.href==="https://api.web3forms.com/submit"){
    if(route.request().method()==="OPTIONS") return route.fulfill({status:204,headers:{"Access-Control-Allow-Origin":home,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type"}});
    accepted++;
    assert.equal(route.request().postDataJSON().access_key, "fixture-only");
    return route.fulfill({status:success?200:503,headers:{"Access-Control-Allow-Origin":home},json:{success}});
   }
   if(u.origin===home&&u.pathname==="/api/newsletter"){
    accepted++;
    return route.fulfill({status:success?202:503,json:{status:success?"confirmation_required":"unavailable"}});
   }
   if(u.origin!==home)return route.abort();
   const response=await route.fetch({url:fixture+u.pathname+u.search,maxRedirects:0,headers:{accept:route.request().headers().accept||"*/*"}});
   return route.fulfill({response});
  });
  const page=await context.newPage(); const pageErrors=[];page.on("pageerror",e=>pageErrors.push(e.message));page.setDefaultTimeout(12000);
  await page.goto(home+(kind==="contact"?"/ota-yhteytta":"/"),{waitUntil:"load"});
  await page.evaluate(()=>{window.fixtureEvents=[];window.gtag=(...a)=>window.fixtureEvents.push(["ga4",...a]);window.clarity=(...a)=>window.fixtureEvents.push(["clarity",...a]);});
  const email="fixture-person@example.test";
  if(kind==="contact"){
   await page.locator("#name").fill("Fixture Name");
   await page.locator("#email").fill(email);
   await page.locator("#message").fill("Fixture private content");
   await page.waitForTimeout(3200);
   await page.getByRole("button",{name:"Lähetä viesti",exact:true}).click();
   await page.locator(success?".status-banner.success":".status-banner.error").waitFor();
  }else{
   const allow=page.getByRole("button",{name:analytics?"Salli analytiikkaevästeet":"Vain välttämättömät",exact:true});
   await allow.waitFor();
   assert.equal(await page.locator("#newsletter-email").count(),0,"signup displayed before cookie choice");
   await allow.click();
   await page.locator("#newsletter-email").fill(email);
   await page.getByRole("button",{name:"Tilaa maksutta",exact:true}).click();
   await page.locator(success?".newsletter-success-box":".newsletter-error").waitFor();
   if(success) assert.match(await page.locator(".newsletter-success-box").innerText(),/Vahvista tilauksesi/);
  }
  assert.equal(accepted,1,kind);
  const conversionSet=new Set(["generate_lead","contact_submit_success","newsletter_signup_request"]);
  const events=await page.evaluate(()=>window.fixtureEvents);
  const conversions=events.filter(e=>e[1]==="event" && conversionSet.has(e[2]));
  const expected=kind==="contact"?[["ga4","generate_lead"],["clarity","contact_submit_success"]]:[["ga4","newsletter_signup_request"],["clarity","newsletter_signup_request"]];
  assert.deepEqual(conversions.map(e=>[e[0],e[2]]),analytics&&success?expected:[]);
  assert.doesNotMatch(JSON.stringify(conversions),/fixture-person|Fixture private|Fixture Name/);
  assert.deepEqual(pageErrors,[]);
  console.log(`PASS ${kind}: consent=${analytics}, server success=${success}`);
  await context.close();
 }
} finally {await browser.close();}
