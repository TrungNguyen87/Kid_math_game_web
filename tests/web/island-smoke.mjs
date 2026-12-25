import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { puzzle } from "../../web/js/pages/island.js";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({args:["--no-sandbox"]});
try {
  const page = await browser.newPage({viewport:{width:360,height:640}});
  page.setDefaultTimeout(5000);
  await page.addInitScript(() => localStorage.setItem("kmg.language", "vi"));
  await page.goto(process.argv[2] || "http://127.0.0.1:3000");
  const button = name => page.getByRole("button",{name,exact:true});
  await button("🏝️ Đảo kho báu").click();
  await button("Ra khơi").click();
  const dialog = page.locator("dialog[open]");
  const options = dialog.locator(".kmg-island-options button");
  const question = dialog.locator("h3");
  const first = await question.innerText();
  let seed = Array.from({length:36},(_,i)=>i).find(i=>puzzle(0,i,"vi").question === first);
  assert.notEqual(seed,undefined);
  await button("💡 Gợi ý").click();
  assert.ok(await button("💡 Gợi ý").isDisabled());
  await button(String(puzzle(0,seed,"vi").answer)).click();
  assert.equal(await dialog.locator(".rescued").count(),0);
  await button("Thử câu khác").click();
  assert.notEqual(await question.innerText(),first);
  for (let stage=0; stage<6; stage++) {
    seed = (seed+1)%36;
    const q = puzzle(stage,seed,"vi");
    if (q.memory) await button("Em nhớ rồi").click();
    assert.equal(await question.textContent(),q.question);
    assert.ok(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth));
    const index = (await options.allTextContents()).indexOf(String(q.answer));
    assert.ok(index>=0);
    await options.nth(index).click();
    assert.equal(await dialog.locator(".rescued").count(),stage+1);
    await button(stage===5?"Mở rương báu":"Đi tiếp").click();
  }
  await button("Chơi lại").waitFor();
  await button("Đóng").click();
  await page.locator(".kmg-challenge-mode").click();
  await page.reload({waitUntil:"networkidle"});
  assert.ok(await page.locator(".kmg-challenge-mode input").isChecked());
  await button("🏝️ Đảo kho báu").click();
  await button("Ra khơi").click();
  assert.ok(await button("💡 Gợi ý").isDisabled());
  await button("Đóng").click();
  for (const [path,selector] of [
    ["rekenmachine",".kmg-machine-hint"],["getallenbouwer",".kmg-bouw-hint"],
    ["rekendoku",".kmg-doku-reveal"],
  ]) {
    await page.evaluate(path => {location.hash = "#/"+path;},path);
    assert.ok(await page.locator(selector).isDisabled(),path);
  }
  await page.evaluate(()=>{location.hash="#/home";});
  await page.locator(".kmg-challenge-mode").click();
  await page.evaluate(()=>{location.hash="#/rekenmachine";});
  assert.ok(await page.locator(".kmg-machine-hint").isEnabled());
  console.log("Vietnamese adventure passed, including assisted replay and mobile width");
} finally {
  await browser.close();
}
