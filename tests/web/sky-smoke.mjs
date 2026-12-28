import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {GAME_NAV} from "../../web/js/nav.js";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({args:["--no-sandbox","--enable-unsafe-swiftshader"]});
const base=process.argv[2] || "http://127.0.0.1:3000/";
const games=GAME_NAV.filter(entry=>entry.group==="arcade");
const errors=[];
function check(page){
  page.setDefaultTimeout(15000);
  page.on("pageerror",err=>errors.push(err.message));
  page.on("console",msg=>{if(msg.type()==="error") errors.push(msg.text());});
}
try {
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"});
  check(page);
  await page.goto(base);
  await page.locator(".sky-entry").click();
  for(const {game} of games) {
    await page.locator('.sky-tab[data-toy="'+game+'"]').click();
    await page.waitForSelector('[data-game="'+game+'"] .sky-display.live');
    assert.equal(await page.locator(".sky-tab[aria-current=page]").getAttribute("data-toy"),game);
    assert.ok(await page.locator(".sky-display canvas").evaluate(canvas=>{
      const gl=canvas.getContext("webgl2");
      return gl && gl.drawingBufferHeight>=200 && !gl.isContextLost();
    }));
    assert.equal(await page.locator(".kmg-levelbtn").count(),10);
  }
  await page.locator(".sky-display").click();
  await page.locator(".sky-title button").click();
  await page.locator(".sky-guide[open]").waitFor();
  await page.keyboard.press("Escape");
  await page.locator(".sky-round[aria-pressed]").click();
  await page.locator(".sky-bar button").last().click();
  await page.locator(".kmg-appearance").click();
  await page.waitForSelector(".kmg-game .kmg-page-head");
  assert.equal(await page.locator(".sky-room").count(),0);
  await page.locator(".kmg-appearance").click();
  await page.waitForSelector(".sky-display.live");
  await page.locator(".sky-launch").click();
  await page.keyboard.press("Space");
  await page.waitForSelector(".kmg-arcade-stat-extra");
  await page.locator(".kmg-arcade-stop").click();
  await page.waitForSelector(".sky-room[data-phase=finished] .sky-display.live");
  await page.locator(".sky-bar a").click();
  await page.locator(".kmg-home").waitFor();
  assert.equal(await page.locator("body.sky-open").count(),0);
  await page.close();

  // A phone without WebGL must still have real characters, backgrounds and
  // playable answer buttons. Use the same URLs as an installed offline game.
  const touch=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:360,height:640}});
  check(touch);
  await touch.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(name,...args) {
      return name==="webgl2" ? null : get.call(this,name,...args);
    };
    localStorage.setItem("kmg.language","vi");
  });
  await touch.goto(base);
  await touch.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await touch.reload({waitUntil:"networkidle"});
  await touch.context().setOffline(true);
  await touch.locator(".sky-entry").tap();
  for(const {game} of games){
    await touch.locator('.sky-tab[data-toy="'+game+'"]').tap();
    const room=touch.locator('[data-game="'+game+'"].sky-room');
    await room.waitFor();
    await room.locator(".sky-display img").evaluate(img=>img.decode());
    assert.equal(await room.locator(".sky-display.live").count(),0);
    assert.equal(await room.locator(".sky-launch").textContent(),"Chơi ngay");
    assert.ok(await touch.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),game);
    await room.locator(".sky-launch").tap();
    await touch.locator(".kmg-arcade-canvas").tap();
    await touch.waitForTimeout(280);
    const stop=room.locator(".kmg-arcade-stop");
    const box=await stop.boundingBox();
    assert.ok(box.y+box.height<=641,game+" controls below phone viewport");
    await stop.tap();
    await touch.locator(".kmg-arcade .kmg-btn-ghost").last().tap();
  }
  assert.deepEqual(errors,[]);
  console.log("Sky Arcade passed WebGL2 on all four routes, classic switch, play, results, cleanup and offline touch without WebGL.");
} finally {
  await browser.close();
}
