import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { NAV } from "../../web/js/nav.js";
import { TRANSLATIONS } from "../../web/js/i18n-data.js";
const VI = TRANSLATIONS.vi;
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({args:["--no-sandbox"]});
try {
  const page = await browser.newPage({viewport:{width:1280,height:800}});
  const failures = [];
  page.on("pageerror", e => failures.push(e.message));
  page.on("console", m => { if (m.type() === "error") failures.push(m.text()); });
  page.setDefaultTimeout(5000);
  await page.goto(process.argv[2] || "http://127.0.0.1:3000");
  await page.locator('[data-lang="vi"]').click();
  await page.waitForSelector('html[lang="vi"]');
  await page.locator(".kmg-appearance").click();
  await page.reload({waitUntil:"networkidle"});
  assert.equal(await page.locator("html").getAttribute("lang"),"vi");
  assert.equal(await page.locator("html.cartoon").count(),0);
  await page.locator(".kmg-appearance").click();
  await page.setViewportSize({width:360,height:640});
  for (const {path,key} of NAV) {
    const previous = await page.locator(".kmg-main > :first-child").elementHandle();
    await page.evaluate(path => { location.hash = "#/" + path; },path);
    await page.waitForFunction(title => document.title.startsWith(title),VI[key]);
    if (path !== "home") await previous.waitForElementState("hidden");
    await page.waitForSelector(".kmg-main.is-in > *");
    const text = await page.locator(".kmg-main").innerText();
    if (!text || text.includes(VI["app.load_error"]) || /\{\w+\}|undefined|\b(?:nav|common|home|game)\.\w+/.test(text)) failures.push(path + " missing content");
    const overflow = await page.evaluate(()=>document.documentElement.scrollWidth - innerWidth);
    if (overflow > 1) failures.push(path + " overflow " + overflow);
    console.log(path, text.slice(0,55).replaceAll("\n"," "));
  }
  assert.deepEqual(failures,[]);
  console.log("Vietnamese navigation, mobile width and style switch passed");
} finally {
  await browser.close();
}
