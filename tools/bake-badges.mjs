// Run from the repository root with npm start and Playwright installed.
// Render one transparent atlas so a full page needs only one image request.
import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { badges } from "../web/js/sky/badges.js";
const { chromium }=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({args:["--no-sandbox","--enable-unsafe-swiftshader"]});
try {
  const page=await browser.newPage();
  await page.goto(process.argv[2] || "http://127.0.0.1:3000/", {waitUntil:"domcontentloaded"});
  const data=await page.evaluate(async keys=>{
    const T=await import("./arcade/three.module.js");
    const { RoundedBoxGeometry }=await import("./arcade/RoundedBoxGeometry.js");
    await document.fonts.load("800 150px Sky");
    const size=256;
    const sheet=document.createElement("canvas");
    sheet.height=sheet.width=size*6;
    const ctx=sheet.getContext("2d");
    const camera=new T.OrthographicCamera(-2,2,2,-2,.1,30);
    camera.position.z=10;
    const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
    renderer.setSize(size,size);
    const scene=new T.Scene();
    scene.add(new T.HemisphereLight(0xfffbff,0xd1bbff,1.63));
    for (const [x,y,z,p] of [[-4,6,6,2.4],[4,4,-3,3.8],[5,1,1,.6]]) {
      const lamp=new T.DirectionalLight(0xfffaff,p);
      lamp.position.set(x,y,z);
      scene.add(lamp);
    }
    const gold=0xffac00, yellow=0xffd329, white=0xfffaf0, pink=0xf83757, navy=0x252253,
      blue=0x1971f2, mint=0x06c7a6, purple=0x8850ef, orange=0xff721d, cyan=0x4fe6ff;
    const colors=[pink,gold,mint,blue,purple,orange];
    const group=new T.Group();
    scene.add(group);
    function part(c,x,y,z,geo,rz=0){
      const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.31}));
      o.position.set(x,y,z);
      o.rotation.z=rz;
      group.add(o);
      return o;
    }
    const box=(c,x,y,z,w,h,d,r=.09,rz=0)=>part(c,x,y,z,new RoundedBoxGeometry(w,h,d,4,r),rz);
    const ball=(c,x,y,z,r)=>part(c,x,y,z,new T.SphereGeometry(r,32,20));
    const ring=(c,x,y,z,r,t)=>part(c,x,y,z,new T.TorusGeometry(r,t,16,54));
    function shape(c,x,y,z,points,d=.32,r=.08) {
      const s=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
      return part(c,x,y,z,new T.ExtrudeGeometry(s,{depth:d,bevelSegments:6,bevelThickness:r,bevelSize:r}));
    }
    function star(c,x,y,z,r) {
      return shape(c,x,y,z,Array.from({length:10},(_,i)=>{
        const angle=i*Math.PI/5,k=(i%2?.54:1)*r;
        return [k*Math.sin(angle),k*Math.cos(angle)];
      }),r*.23,r*.13);
    }
    function disc(c,x,y,z,r,d=.24) {
      const s=new T.Shape();
      s.absarc(0,0,r,0,Math.PI*2,false);
      return part(c,x,y,z,new T.ExtrudeGeometry(s,{depth:d,bevelSegments:5,bevelThickness:.057,bevelSize:.057,curveSegments:32}));
    }
    function tile(c,s,col=white) {
      box(c,0,0,0,2.67,2.67,1.07,.42);
      box(col,0,0,.49,2.25,2.25,.182,.25);
      const canvas=document.createElement("canvas");
      canvas.width=canvas.height=256;
      const pen=canvas.getContext("2d");
      pen.textAlign="center";pen.textBaseline="middle";
      pen.fillStyle="#"+c.toString(16).padStart(6,"0");
      pen.font="800 "+(s.length>1?159:223)+"px Sky";
      pen.fillText(s,128,142,220);
      const stamp=new T.CanvasTexture(canvas);
      stamp.colorSpace=T.SRGBColorSpace;
      const layer=new T.Mesh(new T.PlaneGeometry(2.42,2.42),new T.MeshBasicMaterial({map:stamp,transparent:true}));
      layer.position.z=.59;
      group.add(layer);
    }
    function book(c) {
      box(c,0,0,0,2.27,2.9,.92,.16);
      box(white,.13,0,0,2.19,2.73,.67,.15);
      box(c,0,0,.409,2.34,2.9,.168,.08);
      box(c,-1,0,0,.47,2.89,1,.225);
      box(yellow,.178,.519,.506,1.28,.136,.11,.053);
      box(yellow,.178,.23,.506,.83,.104,.11,.052);
      box(pink,.64,-1.301,.21,.361,.56,.117);
    }
    for (const [i,key] of keys.entries()){
      group.rotation.set(.24,i%2?-.4:.4,i%2?-.16:.18,"ZXY");
      group.scale.setScalar(1);
      const signs=[-1,1];
      switch(key) {
        case "home":
          box(white,0,-.39,0,2.44,2.14,1.72,.23);
          for(const s of signs)box(pink,s*.706,.803,0,2.25,.429,2.13,.14,-s*.672);
          box(blue,0,-.85,.865,.923,1.31,.298,.13);
          ball(yellow,.243,-.933,1.026,.117);
          ball(orange,0,.439,.825,.32);
          break;
        case "primary":
          ring(gold,0,1.293,0,.415,.123);
          box(blue,0,0,0,2.42,2.872,1.5,.51);
          box(cyan,0,-.645,.762,2.017,1.135,.65,.267);
          box(navy,0,-.434,1.056,1.66,.102,.107);
          box(gold,.556,-.569,1.156,.128,.344,.119);
          star(yellow,0,.672,.772,.404);
          for(const s of signs)box(gold,s*1.216,-.57,0,.436,1.283,.949,.18);
          break;
        case "leerhapjes":
          disc(0xd47022,0,0,-.33,1.473,.451);
          disc(0xffb345,0,0,.082,1.451,.17);
          for(let n=0;n<11;n++){
            const a=n*2.39,r=Math.sqrt(n)*.39;
            ball(0x672b27,r*Math.sin(a),r*Math.cos(a),.259,.144+n%3*.02);
          }
          break;
        case "sterrenpad": case "mix":
          star(key==="mix"?pink:yellow,0,0,-.28,1.509);
          for(const s of signs){
            ball(navy,s*.384,.046,.273,.13).scale.y=1.38;
            ball(white,s*.384-.028,.102,.396,.044);
            ball(0xff7458,s*.618,-.168,.252,.117).scale.y=.55;
          }
          part(navy,0,-.143,.275,new T.TorusGeometry(.144,.038,12,24,Math.PI),Math.PI);
          break;
        case "baas":
          shape(gold,0,0,-.474,[[-1,-1.095],[-1.53,.76],[-.64,.121],[0,1.264],[.64,.121],[1.53,.76],[1,-1.095]],.935,.126);
          box(orange,0,-1.048,.043,2.482,.303,1.358,.127);
          for(const s of signs) ball(yellow,s*1.523,.863,0,.211);
          ball(yellow,0,1.396,0,.241);
          box(pink,0,-.238,.614,.668,.668,.411,.13,.785);
          break;
        case "readme": book(blue);break;
        case "tafel":
          for(const s of signs) {
            box(0xe4661e,s*1.337,0,0,.327,2.933,.426,.16);
            box(gold,0,s*1.317,0,2.94,.39,.492,.16);
          }
          for(let j=0;j<3;j++){
            box(navy,0,.749-.741*j,0,2.51,.118,.128,.053);
            for(let k=0;k<4;k++)ball([pink,blue,mint][j],.361*k+(j===1?-.118:-.937),.749-.741*j,0,.316).scale.x=.544;
          }
          break;
        case "breuken":
          shape(gold,0,0,0,[[-1.41,1.241],[1.41,1.241],[0,-1.445]],.41,.11);
          box(orange,0,1.238,.143,3.103,.506,.74,.24);
          for(const [x,y] of [[-.536,.598],[.49,.532],[0,-.357]])disc(0xed3035,x,y,.458,.236,.043);
          break;
        case "meten":
          group.rotation.z=.692;
          box(yellow,0,0,0,1.196,3.584,.572,.156);
          for(let j=0;j<11;j++)box(0x823923,-.221-j%2*.101,1.488-.294*j,.31,j%2?.267:.487,.077,.061,.03);
          break;
        case "procenten":
          for(const s of signs)ring(pink,s*.754,-s*.776,0,.408,.19);
          box(blue,0,0,0,.396,3.363,.481,.196,-.598);
          break;
        case "algebra": tile(purple,"x");break;
        case "meetkunde":
          box(blue,-.47,-.455,.132,1.65,1.57,1.47,.177);
          ball(pink,.947,-.636,.474,.676);
          part(yellow,-.36,1.005,.183,new T.ConeGeometry(.848,1.57,48));
          break;
        case "verhoudingen":
          box(orange,0,0,0,3.284,1.173,1.443,.4);
          box(cyan,-.292,.547,0,1.826,1.509,1.254,.39);
          for(const s of signs){
            disc(navy,s*.923,-.593,.536,.494);
            disc(white,s*.923,-.593,.843,.241,.069);
          }
          break;
        case "getallen": tile(blue,"42");break;
        case "bliksem": shape(yellow,0,0,-.34,[[-.081,1.51],[-1.145,-.097],[-.062,-.097],[-.503,-1.511],[1.17,.304],[.197,.304],[.903,1.51]],.696,.114); break;
        case "jacht":
          for(let j=0;j<5;j++)disc(j%2?white:pink,0,0,-.33+.182*j,1.482-.28*j,.137);
          break;
        case "logica":
          ball(yellow,0,.462,0,1.164);
          for(let j=0;j<3;j++)box([orange,blue,navy][j],0,-.714-.32*j,0,1.31-.16*j,.491,.973,.218);
          ball(white,-.481,.868,.94,.18);
          break;
        case "code":
          ring(gold,0,.618,0,.85,.223);
          box(purple,0,-.527,0,2.687,2.023,1.28,.372);
          ball(navy,0,-.307,.617,.342);
          box(navy,0,-.647,.651,.296,.724,.139);
          break;
        case "lezen": book(mint);break;
        case "woorden": tile(pink,"Aa");break;
        case "spelling":
          group.rotation.z=-.49;
          box(gold,0,0,0,.878,2.822,.834,.196);
          box(pink,0,1.24,0,.912,.67,.864,.194);
          box(blue,0,.883,0,.954,.298,.911,.112);
          part(0xf5c78b,0,-1.516,0,new T.ConeGeometry(.542,.874,10),Math.PI);
          part(navy,0,-1.796,0,new T.ConeGeometry(.219,.36,10),Math.PI);
          break;
        case "doku":
          for(let k=0;k<9;k++)box([mint,blue,gold,pink][(k+k%3)%4],k%3-1,1-Math.floor(k/3),0,.948,.948,.929,.2);
          break;
        case "tactiek":
          disc(purple,0,-1.56,0,.892,.424).rotation.x=-Math.PI/2;
          part(purple,0,-.374,0,new T.CylinderGeometry(.422,.793,1.553,36));
          ring(yellow,0,.171,0,.591,.154).rotation.x=Math.PI/2;
          ball(purple,0,1.006,0,.708);
          break;
        case "park":
          ring(blue,0,.186,0,1.269,.107);
          for(let j=0;j<8;j++){
            const a=j*Math.PI/4;
            if(j<4)box(yellow,0,.186,0,2.594,.092,.139,.04,a);
            ball(colors[j%6],1.273*Math.cos(a),.186+1.273*Math.sin(a),0,.338);
          }
          for(const s of signs)box(pink,s*.372,-.573,.361,.214,2,.271,.104,s*.47);
          ball(orange,0,.19,.439,.386);
          break;
        case "duel":
          box(pink,0,0,0,2.436,2.436,2.436,.326);
          for(const s of signs){
            for(const r of signs)ball(white,s*.614,r*.614,1.182,.215);
            ball(white,1.182,s*.55,s*.55,.215);
          }
          ball(white,0,0,1.182,.212);ball(white,0,1.182,0,.213);
          group.rotation.y=-.585;
          break;
        case "weeg":
          box(blue,0,-.137,0,.334,2.875,.411);
          box(blue,0,-1.424,0,1.858,.344,.716);
          box(gold,0,.917,0,3.1,.256,.334);
          ball(pink,0,1,0,.37);
          for(const s of signs){
            box(navy,s*1.074,.243,0,.083,1.274,.099);
            ball(gold,s*1.074,-.404,0,.745).scale.y=.397;
          }
          break;
        case "machine":
          box(blue,0,0,0,2.457,3.017,1.154,.337);
          box(cyan,0,.792,.506,1.934,.84,.334,.148);
          for(let k=0;k<6;k++)box(k===5?gold:white,.648*(k%3-1),-.153-.659*Math.floor(k/3),.555,.479,.479,.389,.121);
          break;
        case "bouw":
          for(let k=0;k<3;k++){
            const x=[-.707,.707,0][k],y=k===2?.636:-.727;
            box(colors[k],x,y,0,1.37,1.32,1.33,.16);
            for(const s of signs)ball(colors[k],x+s*.294,y+.642,0,.212);
          }
          break;
        case "compete":
          box(gold,-1,0,0,.213,3.439,.254);
          for(let j=0;j<12;j++)box((j%4+Math.floor(j/4))%2?navy:white,-.621+j%4*.596,1.18-Math.floor(j/4)*.569,0,.61,.591,.217,.049);
          break;
        case "rewards":
          box(pink,0,-.281,0,2.475,2.214,2.327,.17);
          box(0xff536c,0,.552,0,2.652,.624,2.47,.128);
          box(gold,0,-.258,0,.521,2.32,2.543,.081);
          for(const s of signs)ring(gold,s*.441,1.129,0,.416,.156).scale.y=.713;
          break;
        case "uitleg":
          box(orange,.883,-.889,0,.404,1.572,.433,.15,.785);
          disc(cyan,-.377,.388,-.134,.863);
          ring(blue,-.377,.388,0,.996,.181);
          break;
        case "dashboard":
          for(let j=0;j<3;j++)box([mint,gold,blue][j],j*.956-.947,j*.365-.62,0,.862,1.426+j*.741,1.11,.202);
          break;
        case "island":
          box(0xad4c19,0,-.154,0,2.798,2.213,2.15,.467);
          box(0xf07221,0,.38,0,2.788,1.491,2.134,.571);
          box(gold,0,.047,0,2.945,.349,2.25,.145);
          for(const s of signs)box(gold,s*.917,-.133,0,.267,2.303,2.248,.12);
          box(yellow,0,-.21,1.137,.823,.837,.285,.085);
          ball(navy,0,-.191,1.263,.187);
          break;
        case "coin":
          disc(gold,0,0,-.29,1.485,.477);
          ring(yellow,0,0,.284,1.371,.128);
          star(yellow,0,0,.282,.974);
          break;
        case "arcade":
          box(white,0,0,0,3,1.712,1.49,.73);
          for(const s of signs){
            box(white,s*1.081,-.369,0,.929,1.884,1.361,.464,-s*.35);
            ball(s>0?pink:mint,1.016,s*.232,.672,.184);
          }
          ball(gold,.647,.019,.728,.173);
          box(navy,-.802,.033,.728,.286,.952,.229,.096);
          box(navy,-.802,.033,.728,.948,.289,.227,.096);
          break;
      }
      renderer.render(scene,camera);
      ctx.drawImage(renderer.domElement,i%6*size,Math.floor(i/6)*size);
      group.children.forEach(o=>{o.geometry.dispose();o.material.map?.dispose();o.material.dispose();});
      group.clear();
    }
    renderer.dispose();
    return sheet.toDataURL("image/webp",.94).split(",")[1];
  },badges);
  await writeFile("web/arcade/badges.webp",Buffer.from(data,"base64"));
} finally { await browser.close(); }
