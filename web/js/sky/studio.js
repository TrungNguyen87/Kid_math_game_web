import * as T from "../../arcade/three.module.js";
import { makeToy } from "./models.js";

export const view = {
  octo: { yaw:-.24, pitch:.15, roll:.098 },
  claw: { yaw:-.35, pitch:.12, roll:-.09 },
  count: { yaw:-.17, pitch:.083, roll:-.066 },
  royal: { yaw:-.31, pitch:.08, roll:.12 },
  owl: { yaw:-.24, pitch:.09, roll:-.065 },
  bot: { yaw:-.29, pitch:.11, roll:.087 },
  bear: { yaw:-.31, pitch:.1, roll:-.09 },
  vlieg: { yaw:.39, pitch:.085, roll:.095 },
  sprong: { yaw:.42, pitch:.115, roll:-.04 },
  toren: { yaw:.31, pitch:.12, roll:.066 },
  kart: { yaw:-.59, pitch:.29, roll:.036 },
};

// One context for the active page. The camera looks at a pivot halfway
// between feet and crown, so banking never changes a character's hitbox.
export function studio(canvas,key) {
  const context = canvas.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:true});
  if (!context) return null;
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const model=makeToy(key);
  const scene=new T.Scene();
  const pivot=new T.Group();
  scene.add(pivot);
  pivot.add(model.root);
  model.root.position.y = key==="kart" ? -1.63 : key==="vlieg" ? -2.04 : -1.82;
  const radius = {octo:2.28,claw:2.35,count:2.26,royal:2.27,owl:2.22,bot:2.23,bear:2.18,vlieg:2.33,sprong:2.22,toren:2.16,kart:2.36}[key];
  const camera = new T.OrthographicCamera(-radius,radius,radius,-radius,.1,30);
  camera.position.z=10;
  scene.add(new T.HemisphereLight(0xfffaff,0xd1aeff,1.58));
  function light(color,power,x,y,z) {
    const l=new T.DirectionalLight(color,power);
    l.position.set(x,y,z);
    scene.add(l);
    return l;
  }
  const keyLight=light(0xfff3d9,2.1,-4,6,5);
  light(0xffefcf,3.8,2,4,-4);
  light(0xbdeeff,.82,4,.5,2);
  keyLight.shadow.mapSize.set(512,512);
  Object.assign(keyLight.shadow.camera,{left:-2.7,right:2.7,top:2.7,bottom:-2.7,near:1,far:16});
  keyLight.shadow.normalBias=.026;
  keyLight.shadow.bias=-.0005;
  keyLight.shadow.radius=4;
  renderer.shadowMap.type=T.PCFShadowMap;
  let lastSize=0;
  return {
    render(size,t,opts) {
      if (size!==lastSize) {
        renderer.setSize(size,size,false);
        renderer.shadowMap.enabled=keyLight.castShadow=size>220;
        lastSize=size;
      }
      const {pitch=0,yaw=0,roll=0,...motion}=opts;
      pivot.rotation.set(pitch,yaw,roll,"ZXY");
      model.pose(t,motion);
      renderer.render(scene,camera);
    },
    dispose() {
      model.dispose();
      keyLight.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
