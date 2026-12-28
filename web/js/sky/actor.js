// The WebGL canvas doubles as the game sprite source. This keeps collision
// coordinates, high-DPI text and keyboard/touch controls in a single canvas.
import { el } from "../dom.js";

export function createActor(key,host,{guide=false}={}) {
  const cover=el("img",{src:"./arcade/"+key+".webp",alt:"",draggable:false});
  const scenery=!guide && el("img",{src:key==="vlieg" ? "./arcade/sky.webp" : "./arcade/worlds.webp"});
  const sprite=!guide && el("img",{src:"./arcade/"+key+"-play.webp",alt:""});
  const canvas=el("canvas",{"aria-hidden":"true"});
  host.disabled=true;
  host.append(cover,canvas);
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let studio, view, disposed=false, playing=false, lost=false, raf=0;
  // Slow WebGL contexts (in particular software rasterizers) should never
  // consume the reading or reaction time reserved by the game engine.
  let previewSlow=0, drawSlow=0, lastDraw=0;
  let last=0, angle=0, aim=0, start=0, dragged=false, down=false, spin=-5000;
  // A lesson guide settles after the greeting. Wake it on interaction or a
  // correct answer, leaving the GPU idle while a child reads or types.
  let awake=0, cheer=-5000;
  const reset = () => {
    cancelAnimationFrame(raf);
    host.classList.remove("live");
    last=0;
  };
  const demo = now => {
    if (!studio || disposed || playing || lost) return;
    const age=(now-spin)/720;
    const spinning=age<1 && !motion.matches;
    const joy=motion.matches ? 0 : Math.max(0,Math.sin(Math.PI*Math.min(1,(now-cheer)/760)));
    const moving=Math.abs(angle-aim)>.001;
    // If rendering takes over 95 ms repeatedly, stay on the last rendered
    // pose between deliberate interactions. Don't queue GPU work behind a
    // question's feedback, particularly on small software-rendered devices.
    const idle=guide && previewSlow>=3 && !down && !spinning && !joy;
    if (moving || (!motion.matches && !idle && (!guide || now<awake || down))) raf=requestAnimationFrame(demo);
    if (guide && (host.hidden || host.getBoundingClientRect().bottom<0)) return;
    if (last && now-last < (previewSlow>=3 ? 100 : 1000/30)) return;
    if (last && now-last>95 && previewSlow<3) previewSlow++;
    last=now;
    angle += (aim-angle)*.26;
    const pixels = Math.round(host.clientWidth * Math.min(devicePixelRatio,1.6));
    const size = guide && host.clientWidth<180 ? 208 : Math.min(720, Math.max(256,pixels));
    const t=motion.matches ? .25 : now/1000;
    const yaw=view.yaw+angle+(spinning ? Math.PI*(1-Math.cos(age*Math.PI)) : 0);
    studio.render(previewSlow>=3 ? 208 : size,t,{
      ...view,yaw,roll:view.roll+joy*.17,wave:spinning ? Math.sin(age*Math.PI) : joy*2,
    });
    host.disabled=false;
    host.classList.add("live");
  };
  function wake() {
    awake=performance.now()+ (previewSlow>=3 ? 950 : 3200);
    if (!playing && studio && !lost && !disposed) {
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(demo);
    }
  }
  function animate() {
    reset();
    wake();
  }
  canvas.addEventListener("webglcontextlost",e=>{ e.preventDefault();lost=true;host.disabled=true;reset(); });
  canvas.addEventListener("webglcontextrestored",()=>{lost=false;animate();});
  host.addEventListener("pointerdown",e=>{
    down=true;dragged=false;start=e.clientX;
    host.setPointerCapture(e.pointerId);
    wake();
  });
  host.addEventListener("pointermove",e=>{
    if (!down) return;
    if (Math.abs(e.clientX-start)>4) dragged=true;
    aim=(e.clientX-start)*.017;
    if (motion.matches) animate();
  });
  host.addEventListener("lostpointercapture",()=>{down=false;aim=0;if (motion.matches) animate();});
  host.addEventListener("click",e=>{
    if (dragged && e.detail) return;
    if (motion.matches) { aim=aim===0?-.92:0;animate(); }
    else { spin=performance.now();wake(); }
  });

  const load=()=>import("./studio.js").then(module=>{
    if (disposed) return;
    studio=module.studio(canvas,key);
    view=module.view[key];
    if (guide) view={...view,yaw:-Math.abs(view.yaw)};
    animate();
  }).catch(()=>{lost=true;reset();});

  // Avoid creating a context for intermediate pages during fast navigation.
  const loading=setTimeout(load,guide ? 350 : 0);
  return {
    scenery,
    celebrate() {
      if (!motion.matches && previewSlow<3) { cheer=performance.now(); wake(); }
    },
    rival(ctx,x,y,size,wobble) {
      if (!sprite.naturalWidth) return;
      ctx.save();
      ctx.filter="hue-rotate("+(wobble*130+230)+"deg)";
      const h=sprite.naturalHeight;
      ctx.drawImage(sprite,0,0,h,h,x-size/2,y-size*.85,size,size);
      ctx.restore();
    },
    setPlaying(active) {
      playing=active;
      lastDraw=0;
      animate();
    },
    draw(ctx,x,y,size,t,opts) {
      ctx.save();
      if(opts.hurt && Math.floor(t*9)%2) ctx.globalAlpha=.42;
      const now=performance.now();
      if(lastDraw && drawSlow<4) drawSlow=Math.max(0,drawSlow+(now-lastDraw>38 ? 1 : -.25));
      lastDraw=now;
      if (studio && !lost && (drawSlow<4 || !sprite.naturalWidth)) {
        studio.render(key==="kart"?192:112,t,opts);
        ctx.drawImage(canvas,x-size/2,y-size/2,size,size);
      } else if (sprite.naturalWidth) {
        // Eight phases of a wing beat / stride and one airborne pose.
        const h=sprite.naturalHeight;
        const frame=opts.air ? 8 : Math.floor(t*(key==="vlieg"?15:13)*4/Math.PI)%8;
        ctx.translate(x,y);
        ctx.rotate(key==="kart" ? opts.yaw-Math.PI : -(opts.roll || 0));
        ctx.drawImage(sprite,h*frame,0,h,h,-size/2,-size/2,size,size);
      } else if (cover.naturalWidth) {
        ctx.drawImage(cover,x-size/2,y-size/2,size,size);
      } else {
        ctx.fillStyle="#ffbe30";
        ctx.beginPath();ctx.arc(x,y,size*.3,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    },
    dispose() {
      disposed=true;
      clearTimeout(loading);
      reset();
      studio?.dispose();
    },
  };
}
