// Fixed world coordinates are shared with the physics. All answers stay on
// the high-DPI canvas, independent of the WebGL renderer's pixel budget.
const ink="#112f63";
export const lanes=["#287dea","#a94ae5","#00a77b"];

function rect(ctx,x,y,w,h,r,fill) {
  ctx.fillStyle=fill;
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
  ctx.fill();
}
function gradient(ctx,y,h,top,bottom) {
  const g=ctx.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,top);
  g.addColorStop(1,bottom);
  return g;
}
function ellipse(ctx,x,y,w,h,fill) {
  ctx.fillStyle=fill;
  ctx.beginPath();
  ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
  ctx.fill();
}

export function plaque(ctx,text,x,y,w,h,edge="#1956c8",fill="#fff",color=ink) {
  const radius=Math.min(14,h*.31);
  const a=x-w/2,b=y-h/2;
  rect(ctx,a,b+3,w,h,radius,"#11247470");
  rect(ctx,a,b,w,h,radius,edge);
  rect(ctx,a+3,b+3,w-6,h-7,radius-3,fill);
  ctx.fillStyle=color;
  ctx.textAlign="center";
  ctx.textBaseline="middle";
  let size=Math.floor(h*.62);
  do {
    ctx.font="800 "+size+"px Sky,system-ui,sans-serif";
    size--;
  } while (size>=10 && ctx.measureText(text).width>w-14);
  ctx.fillText(text,x,y+1,w-12);
}

export function platform(ctx,x,y,w,h,top,bottom) {
  const left=x-w/2;
  rect(ctx,left,y,w,h,8,bottom);
  rect(ctx,left+2,y+1,w-4,h-6,6,gradient(ctx,y,h,"#ffffff",top));
  rect(ctx,left+3,y+4,w-6,h-9,5,top);
  rect(ctx,left+7,y+6,w-14,3,2,"#ffffff88");
  for (const s of [-1,1]) ellipse(ctx,x+s*(w/2-9),y+h*.58,2,2,bottom);
}

export function flight(ctx,world,actor,{width,height,ground,lanes,walls,gateWidth}) {
  ctx.fillStyle="#7ddaff";
  ctx.fillRect(0,0,width,height);
  const img=actor.scenery;
  if (img.naturalWidth) {
    const travel=img.naturalWidth-img.naturalHeight*width/height;
    ctx.drawImage(img,travel*(.5-.48*Math.cos(world.time*.075)),0,img.naturalWidth-travel,img.naturalHeight,0,0,width,height);
  }
  for(const gate of world.gates) {
    for(const [top,bottom] of walls) {
      platform(ctx,gate.x,top,gateWidth,bottom-top,"#815aef","#432d9d");
      if (bottom-top>36) {
        rect(ctx,gate.x-gateWidth/2+3,bottom-13,gateWidth-6,6,3,"#ffca28");
        for (const i of [-1,0,1]) ellipse(ctx,gate.x+i*15,top+19,3,3,"#5335ac");
      }
    }
    gate.question.options.forEach((value,i)=>{
      const y=(lanes[i].bottom+lanes[i].top)/2;
      const right=gate.resolved && gate.answerIndex===i;
      const wrong=gate.resolved && !right && gate.picked===i;
      plaque(ctx,value,gate.x,y,115,43,right?"#089c6a":wrong?"#eb3161":"#3462d7",right?"#afffdc":wrong?"#ffe2e2":"white");
    });
  }
  ctx.fillStyle=gradient(ctx,ground,height-ground,"#2adaef","#1762de");
  ctx.fillRect(0,ground,width,height-ground);
  for(let i=0;i<19;i++){
    const x=(i*109+430-world.time*60%430)%430-35;
    if(i<10) ellipse(ctx,x,ground,26,6,"#d4fcff");
    else rect(ctx,x,ground+12+i*7%40,12+(i%3)*15,4,2,"#abffff91");
  }
  const {x,y,vy}=world.bird;
  for(let i=1;i<=7;i++) ellipse(ctx,x-13-i*8,y-vy*i*.005+Math.sin(i+world.time*9)*3,5-.56*i,5-.56*i,"#fffcedbf");
  actor.draw(ctx,x,y,55,world.time,{running:true,yaw:.93,roll:Math.max(-.65,Math.min(.46,-vy/695)),hurt:world.invulnerable>0});
}

export function forest(ctx,world,actor,width,height,ground) {
  const img=actor.scenery;
  ctx.fillStyle="#93dcfb";
  ctx.fillRect(0,0,width,ground);
  if(img.naturalWidth) {
    const size=img.naturalHeight-4;
    ctx.drawImage(img,2+14*(1+Math.sin(world.distance*.0015)),size*.12,size*.957,size*.53,0,0,width,ground);
  }
  ctx.fillStyle=gradient(ctx,ground,52,"#704231","#d88048");
  ctx.fillRect(0,ground,width,height-ground);
  for(let i=-1;i<=width/40+1;i++) {
    const x=i*40-world.distance%40;
    rect(ctx,x,ground+12,38,28,8,gradient(ctx,ground,44,"#9f5839","#f3ac5b"));
    rect(ctx,x-3,ground-1,46,16,6,"#3d9114");
    rect(ctx,x-3,ground-2,46,12,6,"#9fe12b");
    rect(ctx,x-3,ground-3,46,4,2,"#f4ff96");
    ellipse(ctx,x+9,ground+25,4,3,"#ffc074");
  }
}
export function shadow(ctx,x,y,w) {
  ellipse(ctx,x,y,w,w*.23,"#16245057");
}
export function cavern(ctx,world,actor,width,height) {
  const img=actor.scenery;
  ctx.fillStyle="#3d1870";
  ctx.fillRect(0,0,width,height);
  if(img.naturalWidth) {
    const size=img.naturalHeight;
    ctx.drawImage(img,1.18*size,Math.max(0,90-world.cam*.066),.64*size,.68*size,0,0,width,height);
  }
  for(let j=0;j<28;j++) {
    const y=height-(j*53+world.time*(25+j)+height-world.cam*.3%height)%height;
    ellipse(ctx,(j*71+Math.sin(world.time*1.7+j)*6)%width,y,1+j%2,2+j%3,"#ffca5cbc");
  }
}
export function coast(ctx,actor,width,height) {
  const img=actor.scenery;
  ctx.fillStyle="#83ecff";
  ctx.fillRect(0,0,width,height);
  if(img.naturalWidth) {
    const size=img.naturalHeight;
    ctx.drawImage(img,size*2+2,size*.115,size-4,size*.658,0,0,width,282);
    ctx.fillStyle=gradient(ctx,252,height-252,"#0ccae200","#036bb8");
    ctx.fillRect(0,252,width,height-252);
  }
}
export function racer(ctx,world,actor,x,y,steer) {
  shadow(ctx,x,y,52);
  if (world.star || world.boost) {
    for(const side of [-1,1]) {
      const px=x+side*22;
      const size=17+4*Math.sin(world.time*28);
      ellipse(ctx,px,y+4,10,size,world.star?"#ffbb12":"#42eaff");
      ellipse(ctx,px,y+1,5,size*.72,"#fffad1");
    }
  }
  actor.draw(ctx,x,y-43,129,world.time,{running:true,yaw:Math.PI-steer*.54+world.spin*10,roll:steer*.13,pitch:.29,speed:world.speed*.34});
}
