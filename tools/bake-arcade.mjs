// Run with the local dev server up and Playwright installed. This exports the
// actual rig poses for low-power devices and for browsers without WebGL2.
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({args:["--no-sandbox","--enable-unsafe-swiftshader"]});
try {
  const page = await browser.newPage();
  await page.goto(process.argv.find(arg=>arg.startsWith("http")) || "http://127.0.0.1:3000/", {waitUntil:"domcontentloaded"});
  const guides=["bear","bot","owl","octo","claw","count","royal"];
  for(const key of [...guides,...(process.argv.includes("--guides") ? [] : ["vlieg","sprong","toren","kart"])]) {
    const {thumb,strip}=await page.evaluate(async ([key,guide])=>{
      const {studio,view}=await import("./js/sky/studio.js");
      const canvas=document.createElement("canvas");
      const model=studio(canvas,key);
      const encode=(image,quality)=>image.toDataURL("image/webp",quality).split(",")[1];
      model.render(648,.25,view[key]);
      const thumb=encode(canvas,.95);
      if (guide) { model.dispose();return {thumb}; }
      const strip=document.createElement("canvas");
      const size=key==="kart"?176:112;
      strip.width=size*9;
      strip.height=size;
      const ctx=strip.getContext("2d");
      for(let f=0;f<9;f++) {
        const yaw={vlieg:.93,sprong:.91,toren:.21,kart:Math.PI}[key];
        const time=f*Math.PI/4/(key==="vlieg"?15:13);
        model.render(size,time,{yaw,pitch:key==="kart"?.29:.1,running:true,air:f===8,speed:14});
        ctx.drawImage(canvas,f*size,0);
      }
      model.dispose();
      return {thumb,strip:encode(strip,.91)};
    },[key,guides.includes(key)]);
    await writeFile("web/arcade/"+key+".webp", Buffer.from(thumb,"base64"));
    if (strip) await writeFile("web/arcade/"+key+"-play.webp", Buffer.from(strip,"base64"));
  }
} finally {
  await browser.close();
}
