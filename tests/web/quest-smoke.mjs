import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { NAV, GAME_NAV } from "../../web/js/nav.js";
const { chromium }=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({args:["--no-sandbox","--enable-unsafe-swiftshader"]});
const base=process.argv[2] || "http://127.0.0.1:3000/";
const routes=NAV.filter(entry=>entry.group!=="arcade");
const errors=[];
function monitor(page) {
  page.setDefaultTimeout(14000);
  page.on("pageerror",err=>errors.push(err.message));
  page.on("console",msg=>{if(msg.type()==="error") errors.push(msg.text());});
}
async function live(page,selector) {
  const guide=page.locator(selector+" .quest-guide .sky-display.live canvas");
  await guide.waitFor();
  assert.ok(await guide.evaluate(canvas=>{
    const gl=canvas.getContext("webgl2");
    return gl && gl.drawingBufferHeight>=200 && !gl.isContextLost();
  }),selector);
  assert.equal(await page.locator(".quest-guide").count(),1);
}

try {
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce",serviceWorkers:"block"});
  monitor(page);
  await page.addInitScript(()=>localStorage.setItem("kmg.language","en"));
  await page.goto(base);
  await live(page,".quest-welcome");
  for (const group of new Set(GAME_NAV.map(e=>e.group))) {
    await page.locator('.quest-filters button[data-group="'+group+'"]').click();
    assert.equal(await page.locator(".kmg-tile:visible").count(),GAME_NAV.filter(e=>e.group===group).length,group);
  }
  await page.locator('.quest-filters [data-group="reken"]').click();
  // Hold a cold import. Home must not flash its Classic layout after cleanup.
  let resume;
  const hold=new Promise(resolve=>{resume=resolve;});
  const pattern="**/js/games/tafel.js";
  await page.route(pattern,async route=>{await hold; await route.continue();},{times:1});
  const pending=page.waitForRequest(pattern);
  await page.locator('.kmg-tile[href="#/tafel"]').click();
  await pending;
  assert.equal(await page.locator(".kmg-home").count(),0);
  assert.equal(await page.locator(".kmg-main").getAttribute("aria-busy"),"true");
  resume();
  await live(page,".quest-teacher");
  assert.equal(await page.locator(".kmg-main").getAttribute("aria-busy"),null);
  await page.locator(".kmg-numinput").fill("7");
  const question=await page.locator(".kmg-question-text").innerText();
  await page.locator(".kmg-appearance").click();
  assert.equal(await page.locator(".quest-guide").count(),0);
  assert.equal(await page.locator(".kmg-numinput").inputValue(),"7");
  await page.locator(".kmg-appearance").click();
  await live(page,".quest-teacher");
  assert.equal(await page.locator(".kmg-question-text").innerText(),question);
  assert.equal(await page.locator(".kmg-numinput").inputValue(),"7");
  await page.locator(".quest-neighbors a").last().click();
  await page.locator('[data-game="breuken"] .quest-board').waitFor();
  await page.locator(".quest-neighbors a").first().click();
  await page.locator('[data-game="tafel"] .quest-board').waitFor();
  await page.evaluate(async ()=>(await import("./js/state.js")).setLevel("tafel",7));
  console.log("Filters, adjacent exercises and Classic with an unfinished answer passed.");
  for(const entry of routes){
    await page.goto(base+"#/"+entry.path);
    await live(page,'[data-route="'+entry.path+'"]');
    if(entry.path==="baas"){
      const portraits=page.locator(".quest-opponent");
      assert.equal(await portraits.count(),7);
      await portraits.evaluateAll(items=>Promise.all(items.map(img=>img.decode())));
      await page.locator('[data-boss="3"] .kmg-btn-primary').click();
      await live(page,'.kmg-boss-stats[data-opponent="octo"]');
    }
    if(entry.game) assert.ok(await page.locator(".quest-levels .is-current").count(),entry.path);
  }
  console.log("WebGL2 characters on "+routes.length+" non-arcade routes and in a boss fight passed.");
  await page.close();

  const mobile=await browser.newPage({viewport:{width:320,height:640},hasTouch:true,isMobile:true});
  monitor(mobile);
  await mobile.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(name,...args) {
      return name==="webgl2" ? null : get.call(this,name,...args);
    };
    localStorage.setItem("kmg.language","vi");
    localStorage.setItem("kmg.currentPlayer","Thu");
    localStorage.setItem("kmg.profiles",JSON.stringify({Thu:{totalScore:123456,coins:123456}}));
  });
  await mobile.goto(base);
  await mobile.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await mobile.context().setOffline(true);
  await mobile.reload({waitUntil:"networkidle"});
  const fits=()=>mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
  assert.ok(await fits(),"Large score should fit on a small phone");
  await mobile.locator(".kmg-island>button").tap();
  await mobile.locator("dialog[open] .quest-guide img").evaluate(img=>img.decode());
  await mobile.keyboard.press("Escape");
  await mobile.locator(".quest-welcome .quest-guide").waitFor();
  await mobile.locator(".quest-start").tap();
  await mobile.locator(".quest-board").waitFor();
  assert.ok(await fits());
  assert.equal(await mobile.locator(".quest-guide .live").count(),0);
  await mobile.locator(".quest-guide img").evaluate(img=>img.decode());
  assert.deepEqual(errors,[]);
  console.log("Offline phone, six-digit totals, Treasure Island and Challenge without WebGL passed.");
} finally {
  await browser.close();
}
