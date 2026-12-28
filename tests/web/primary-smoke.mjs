import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { GAME_NAV } from "../../web/js/nav.js";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ args:["--no-sandbox"] });
const base = process.argv[2] || "http://127.0.0.1:3000";
try {
  const page = await browser.newPage({ viewport:{ width:360, height:740 }, isMobile:true, hasTouch:true });
  page.setDefaultTimeout(5000);
  const failures = [];
  page.on("pageerror", error => failures.push(error.message));
  const checkWidth = async () => {
    const excess = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(excess <= 1, page.url() + " overflow " + excess);
  };
  // Headless Chrome has no installed voices. Capture exactly what a device
  // would read so a spelling answer can't be given away through this control.
  await page.addInitScript(() => {
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    Object.defineProperty(window,"speechSynthesis",{ value:{
      getVoices: () => [{ lang:"vi-VN", localService:true }],
      speak: value => { window.spoken = value.text; },
      cancel: () => {},
    } });
  });
  await page.goto(base);
  await page.locator(".kmg-quickplay .kmg-school-link").tap();
  const grade = page.locator(".school-year");
  await grade.waitFor();
  assert.equal(await grade.inputValue(), "2");
  assert.equal(await page.locator(".school-grid a").count(), GAME_NAV.length);
  const tile = page.locator('.school-tile[href$="=tafel"]');
  await grade.selectOption("0");
  await tile.tap();
  const buttons = page.locator(".school-answers button");
  await buttons.first().waitFor();
  assert.equal(await page.locator(".school-steps button").count(), 10);
  const readState = () => page.evaluate(async () => {
    const { state } = await import("./js/state.js");
    const { allAttempts } = await import("./js/log.js");
    return { questions:state.questionsAnswered, coins:state.coins, levels:state.levels,
      best:state.primary.best, log:allAttempts().filter(a => a.game_key === "primary").length };
  });
  const before = await readState();
  for (let i=0; i<5; i++) {
    await checkWidth();
    const count = (await page.locator(".school-visual").textContent()).split(" ").length;
    const values = await buttons.allTextContents();
    assert.equal(values.length,3);
    const chosen = values.findIndex(v => (Number(v) === count) === (i !== 0));
    assert.ok(chosen >= 0);
    assert.equal(await page.locator(".school-feedback").textContent(),"");
    await buttons.nth(chosen).tap();
    assert.equal(await page.locator(".school-answers button:disabled").count(),3);
    assert.equal(await page.locator(".school-answers .right").textContent(),String(count));
    await buttons.first().dispatchEvent("click");
    assert.equal((await readState()).log,i+1);
    await page.locator(".school-panel .kmg-btn").tap();
  }
  assert.match(await page.locator(".school-panel h2").textContent(),/🏅.*4\/5/);
  const after = await readState();
  assert.equal(after.questions,before.questions+5);
  assert.equal(after.coins,before.coins);
  assert.deepEqual(after.levels,before.levels);
  assert.deepEqual(after.best,{"nl-0-tafel-0":4});
  await page.reload();
  await buttons.first().waitFor();
  assert.equal(await grade.inputValue(),"0");
  assert.equal(await page.locator('.school-steps [aria-pressed="true"]').textContent(),"1");
  await page.locator(".school-header a").tap();
  assert.match(await tile.textContent(),/1\/10/);
  await grade.selectOption("7");
  assert.match(await tile.textContent(),/0\/10/);
  for (const {game} of [...GAME_NAV,{game:"mix"}]) {
    await page.locator('.school-tile[href$="=' + game + '"]').tap();
    await page.locator(".school-steps button").last().tap();
    await buttons.first().waitFor();
    await checkWidth();
    await buttons.first().tap();
    await checkWidth();
    await page.locator(".school-header a").tap();
  }
  for (const [lang,heading,review] of [["en","Primary school","Grade 6"],["vi","Tiểu học","Ôn cuối cấp"]]) {
    await page.locator("button[aria-controls=kmg-drawer]").tap();
    await page.locator("button[data-lang="+lang+"]").tap();
    await page.locator(".school h1",{hasText:heading}).waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await grade.locator("option:checked").textContent(),review);
    await grade.selectOption("0");
    assert.match(await tile.textContent(),/0\/10/);
    await grade.selectOption("7");
  }
  await page.locator('.school-tile[href$="=spelling"]').tap();
  await page.locator(".school-listen").tap();
  assert.equal(await page.evaluate(() => window.spoken),await page.locator(".school-prompt").textContent());
  assert.equal(await page.locator(".school-feedback").textContent(),"");
  await page.goto(base + "/#/tafel");
  await page.locator(".kmg-levelpicker .kmg-school-link").tap();
  await buttons.first().waitFor();
  assert.match(page.url(),/primary\?game=tafel/);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.context().setOffline(true);
  await page.reload();
  await buttons.first().waitFor();
  assert.equal(await grade.inputValue(),"7");
  assert.deepEqual(failures,[]);
  console.log("Primary practice passed on a 360px touch viewport, including saved medals, replay protection, all topics and offline reload.");
} finally {
  await browser.close();
}
