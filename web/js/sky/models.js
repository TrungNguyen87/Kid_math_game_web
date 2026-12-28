// Original toy rigs. The same joints drive the large preview and the actors
// on the field. Coordinates are in local units, +Y up, +Z towards the viewer.
import * as T from "../../arcade/three.module.js";
import { RoundedBoxGeometry } from "../../arcade/RoundedBoxGeometry.js";

const ink = 0x221938, ivory = 0xfff5dd, blush = 0xff7473, honey = 0xffb21e;
const red = 0xf73047, white = 0xffffff;
const sides = [-1, 1];
const pi = Math.PI;

function attach(parent, node, x, y, z) {
  node.position.set(x,y,z);
  parent.add(node);
  return node;
}
function joint(parent,x=0,y=0,z=0) {
  return attach(parent,new T.Group(),x,y,z);
}

export function makeToy(key) {
  const root = new T.Group();
  const materials = new Map();
  const geometries = new Map();
  function mesh(parent,geometry,color,x,y,z) {
    if (!materials.has(color)) {
      const mat = new T.MeshStandardMaterial({ color, roughness:color === ink ? .26 : .48 });
      if (color === white) mat.emissive.setHex(0x999999);
      materials.set(color,mat);
    }
    const node = new T.Mesh(geometry,materials.get(color));
    node.castShadow = node.receiveShadow = true;
    return attach(parent,node,x,y,z);
  }
  function geometry(id, build) {
    if (!geometries.has(id)) geometries.set(id,build());
    return geometries.get(id);
  }
  function oval(parent,c,x,y,z,w,h=w,d=w,tilt=0) {
    const n = w > .4 ? 40 : w < .09 ? 14 : 22;
    const o = mesh(parent,geometry("ball"+n, () => new T.SphereGeometry(1,n,n*.65)),c,x,y,z);
    o.scale.set(w,h,d);
    o.rotation.z = tilt;
    return o;
  }
  function box(parent,c,x,y,z,w,h,d,r) {
    const shape = geometry([w,h,d,r].join(), () => new RoundedBoxGeometry(w,h,d,4,r));
    return mesh(parent,shape,c,x,y,z);
  }
  function ring(parent,c,x,y,z,r,tube) {
    return mesh(parent,geometry("ring"+r+","+tube,()=>new T.TorusGeometry(r,tube,12,48)),c,x,y,z);
  }
  function line(parent,c,points,r) {
    const path = new T.CatmullRomCurve3(points.map(xyz => new T.Vector3(...xyz)));
    const shape = new T.TubeGeometry(path,16,r,8,false);
    geometries.set(shape.uuid,shape);
    mesh(parent,shape,c,0,0,0);
    for (const [x,y,z] of [points[0],points.at(-1)]) oval(parent,c,x,y,z,r);
  }
  // Rounded triangular ears, horns and spines.
  function point(parent,c,x,y,z,w,h,angle) {
    const shape = new T.Shape();
    shape.moveTo(-.5,0);
    shape.bezierCurveTo(-.52,.25,-.2,1,0,1);
    shape.bezierCurveTo(.2,1,.52,.25,.5,0);
    shape.quadraticCurveTo(0,-.28,-.5,0);
    const geo = geometry("ear",()=>new T.ExtrudeGeometry(shape,{
      depth:.16,bevelSegments:6,bevelThickness:.14,bevelSize:.09,curveSegments:12,
    }).translate(0,0,-.08));
    const o = mesh(parent,geo,c,x,y,z);
    o.scale.set(w,h,w);
    o.rotation.z=angle;
    return o;
  }
  const body = joint(root);
  const eyes = [], arms = [], feet = [], wheels = [];
  let head, tail, scarf;

  function eye(parent,x,y,z,scale=1) {
    const eye = joint(parent,x,y,z);
    eye.rotation.y = Math.sign(x)*.27;
    eye.scale.setScalar(scale);
    oval(eye,0x542a37,0,-.018,0,.146,.204,.082);
    oval(eye,ink,0,.017,.024,.141,.184,.078);
    oval(eye,white,-.044,.092,.10,.045);
    oval(eye,white,.05,-.060,.095,.019);
    eyes.push([eye,scale]);
  }
  function neckerchief(y,radius) {
    const knot = ring(body,red,0,y,0,radius,.14);
    knot.rotation.x = pi/2;
    knot.scale.y = .88;
    oval(body,0xe7183e,-radius*.82,y,.27,.19,.16,.18);
    scarf = joint(body,-radius*.8,y,.05);
    for (const s of sides) {
      const ribbon = oval(scarf,s>0 ? red : 0xcc183b,-.51,s*.12,-.25,.68,.145,.09,-s*.2);
      ribbon.rotation.y = -.5;
    }
  }

  if (key === "vlieg") {
    // Pip, a sky-blue swallow with an aviator's scarf and brass goggles.
    oval(body,0x089adf,0,1.31,0,.79,.78,.70);
    oval(body,ivory,0,1.23,.33,.68,.68,.45);
    for (const s of sides) {
      oval(body,0xf98219,.29*s,.66,.29,.21,.15,.3);
      const wing = joint(body,s*.62,1.47,-.02);
      arms.push(wing);
      for (let j=0;j<3;j++) {
        const length = .73-.11*j;
        oval(wing,[0x18caff,0x069fef,0x1479d6][j],s*length,.18-j*.18,-.07*j,
          length+.07,.208,.22,-s*j*.12);
      }
    }
    neckerchief(1.75,.71);
    head = joint(body,0,2.38,0);
    oval(head,0x10b5fa,0,0,0,1.06,.92,.92);
    for (const s of sides) {
      oval(head,ivory,s*.32,-.13,.53,.614,.57,.422);
      eye(head,s*.377,-.035,.943,1.05);
      oval(head,blush,s*.653,-.246,.872,.115,.065,.037).rotation.y=s*.52;
      oval(head,0x058de2,s*.98,.25,.02,.15,.22,.28);
      oval(head,honey,s*1.03,.25,.02,.117,.157,.22);
    }
    oval(head,0xa63c16,0,-.275,1,.265,.12,.233);
    oval(head,0xfa7613,0,-.319,1.05,.25,.085,.20);
    oval(head,honey,0,-.202,1.02,.29,.126,.292);
    // Feather tuft above the two tilted lenses.
    oval(head,0x078ee9,-.15,.85,-.06,.161,.44,.2,.6);
    oval(head,0x15cafa,.11,.84,-.016,.156,.327,.16,-.45);
    const goggles = joint(head,0,.545,.643);
    goggles.rotation.x=-.58;
    for (const s of sides) {
      const lens=joint(goggles,.353*s,0,0);
      lens.rotation.y=s*.29;
      oval(lens,0x8c4122,0,0,-.055,.401,.397,.148);
      ring(lens,honey,0,0,.034,.32,.074);
      oval(lens,0x142c63,0,0,.032,.311,.311,.097);
      oval(lens,0x387fe2,0,.031,.072,.258,.25,.066);
      oval(lens,0xa6f7ff,-.092,.133,.127,.097,.048,.02,.55);
    }
  } else if (key === "kart") {
    // Dash, a masked red panda with a bubble helmet and a little rally car.
    const tyre = 0x212744;
    box(body,tyre,0,.46,0,2.31,.45,2.71,.19);
    box(body,red,0,.81,.07,2.23,.86,2.57,.35);
    box(body,0xff4450,0,.82,.86,1.71,.68,1.51,.32);
    box(body,ivory,0,.84,1,.36,.71,1.27,.13);
    box(body,tyre,0,.49,1.526,2.29,.21,.27,.092);
    box(body,tyre,0,.817,1.585,.64,.19,.128,.061);
    for (const s of sides) {
      oval(body,0xffed87,s*.679,.87,1.534,.197,.138,.083);
      box(body,tyre,s*.68,1.21,-1.05,.145,.56,.14,.05);
      for (const z of [-.88,.94]) {
        const tire = joint(body,s*1.126,.434,z);
        wheels.push(tire);
        oval(tire,tyre,0,0,0,.345,.455,.455);
        ring(tire,0x374360,s*.172,0,0,.311,.113).rotation.y=pi/2;
        oval(tire,honey,s*.299,0,0,.09,.241,.241);
        oval(tire,ink,s*.379,0,0,.046,.103,.103);
        for(let i=0;i<5;i++) oval(tire,ivory,s*.37,.161*Math.sin(i*pi*.4),.161*Math.cos(i*pi*.4),.028);
      }
      oval(body,0xc0eaff,s*.67,.51,-1.452,.19,.19,.18);
      oval(body,ink,s*.67,.51,-1.55,.14);
      box(body,0xffd035,s*.70,.87,-1.19,.47,.252,.32,.10);
      oval(body,ivory,s*.50,1.336,.65,.231,.215,.223);
    }
    box(body,red,0,1.45,-1.10,2.64,.18,.59,.071);
    for(let i=0;i<10;i++) box(body,i%2 ? white : ink,(i-4.5)*.212,1.45,-1.39,.214,.118,.026,.008);
    ring(body,tyre,0,1.28,.73,.508,.098).rotation.x=.64;
    head = joint(body,0,2.17,-.135);
    oval(head,red,0,.055,-.126,1.077,1.014,.974);
    oval(head,ivory,0,.06,-.15,.221,1.028,.98);
    oval(head,tyre,0,-.056,.458,1.018,.829,.555);
    oval(head,0xed692c,0,-.109,.554,.959,.738,.552);
    for(const s of sides){
      oval(head,0x4c2633,s*.39,-.142,.992,.298,.277,.108,-s*.36);
      eye(head,s*.36,-.09,1.088,.84);
      oval(head,ivory,s*.423,.187,1.011,.137,.075,.05,s*.24);
      oval(head,ivory,s*.16,-.373,1.03,.27,.18,.13);
      oval(head,0xae361b,s*.774,.665,-.082,.316,.309,.251);
      oval(head,ivory,s*.774,.67,.092,.215,.21,.12);
      oval(head,honey,s*1.003,0,0,.122,.27,.259);
    }
    oval(head,ink,0,-.311,1.173,.126,.084,.085);
    oval(head,red,0,.461,.68,1.06,.127,.737);
    oval(head,ivory,0,.48,.68,.175,.125,.73);
  } else {
    // Kiko the fox and Nori the little cave dragon share a biped skeleton.
    const fox = key === "sprong";
    const fur = fox ? 0xff7523 : 0x9861f4;
    const coat = fox ? 0x08bda9 : 0x7d44dd;
    const boot = fox ? 0x147179 : 0x4e2c9c;
    oval(body,coat,0,1.032,0,.69,.764,.551);
    oval(body,fox ? ivory : 0xffd555,0,.996,.351,.491,.55,.278);
    for (const s of sides) {
      const leg = joint(body,s*.34,.651,0);
      feet.push(leg);
      oval(leg,coat,0,-.133,0,.226,.312,.24);
      oval(leg,boot,0,-.387,.074,.285,.232,.36);
      oval(leg,ivory,0,-.514,.088,.29,.105,.36);
      const arm = joint(body,s*.58,1.332,0);
      arms.push(arm);
      oval(arm,coat,0,-.224,0,.223,.348,.258);
      oval(arm,fox ? 0x874432 : fur,0,-.543,0,.208,.228,.226);
    }
    tail = joint(body,0,.726,-.39);
    oval(tail,fur,-.82,.054,-.488,.889,.334,.36,-.18).rotation.y=-.44;
    oval(tail,fox?ivory:0xff9358,-1.42,.275,-.845,.33,.396,.316,-.44);
    if (fox) neckerchief(1.502,.67);
    else {
      for (const s of sides) {
        const wing = joint(body,s*.547,1.17,-.306);
        for(let i=0;i<3;i++) oval(wing,0xff7954,s*(.432-i*.051),.084-i*.19,-.032*i,.55-i*.068,.152,.108,s*(.74-.30*i));
      }
    }
    head=joint(body,0,2.238,0);
    oval(head,fur,0,0,0,1.08,.936,.865);
    for(const s of sides) {
      if(fox) {
        point(head,fur,s*.684,.46,0,.841,.91,-s*.30);
        point(head,0x61283b,s*.698,.56,.162,.59,.634,-s*.30);
        point(head,0xffafa3,s*.725,.60,.27,.365,.424,-s*.30);
        oval(head,ivory,s*.458,-.309,.364,.594,.402,.427,s*.28);
        oval(head,ivory,s*.165,-.319,.68,.306,.273,.285);
        oval(head,fur,s*.946,-.158,.032,.24,.155,.31,s*.14);
      } else {
        point(head,0xffbc2c,s*.587,.56,.02,.514,.656,-s*.25);
        oval(head,0xc489fd,s*.969,.163,0,.25,.437,.212,-s*.911);
        oval(head,0xe199ff,s*.994,.16,.081,.17,.37,.18,-s*.91);
        oval(head,0xbf86fd,s*.132,.565,.683,.084,.058,.021);
        oval(head,0x663794,s*.158,-.216,1.068,.038,.053,.025);
      }
      eye(head,s*.447,fox ? .006 : .045,.784,1);
      oval(head,blush,s*.665,-.148,.67,.13,.062,.047).rotation.y=s*.516;
      oval(head,fox ? 0xffd8a1 : 0x6535aa,s*.459,.338,.726,.142,.054,.037,-s*.24).rotation.y=s*.325;
    }
    if (fox) {
      oval(head,ink,0,-.173,.943,.137,.094,.084);
      line(head,0x702c2b,[[-.156,-.355,.94],[0,-.422,.933],[.156,-.355,.94]],.024);
    } else {
      oval(head,0xcf99ff,0,-.31,.669,.671,.352,.414);
      line(head,0x4a276d,[[-.212,-.384,1.055],[0,-.47,1.051],[.212,-.384,1.055]],.024);
      point(head,0xf84a84,0,.861,-.157,.388,.385,0);
    }
  }

  function pose(t,{ yaw=0, pitch=0, roll=0, running=false, air=false, wave=0, speed=0 }={}) {
    root.rotation.set(pitch,yaw,roll,"YXZ");
    const bounce = Math.sin(t*3);
    const beat = Math.sin(t*13);
    const blink = Math.max(.066,1-80*Math.max(0,Math.sin(t*1.58)-.986));
    for(const [o,k] of eyes) o.scale.y=k*blink;
    head.rotation.z=running ? .019*beat : .048*bounce;
    head.rotation.y=running ? 0 : .065*Math.sin(t*1.52);
    body.position.y = running ? 0 : (key==="vlieg" ? .105 : .023)*bounce;
    if (scarf) scarf.rotation.z=.104*Math.sin(t*6);
    if (tail) tail.rotation.z=.19*Math.cos(t*4);
    arms.forEach((arm,j)=>{
      const s=sides[j];
      if(key==="vlieg") {
        arm.rotation.z=s*(.22+.45*Math.sin(t*(running?15:5))+.26*wave);
      } else {
        arm.rotation.z=s*(air?2.12:.45+(j ? .28 : 1.53+wave*.6)+.14*bounce);
        if (running && !air) arm.rotation.z=s*.418;
        arm.rotation.x=running && !air ? s*beat*.86 : -.19;
      }
    });
    feet.forEach((leg,j)=>{leg.rotation.x=air ? -.70+sides[j]*.54 : running ? -sides[j]*beat*.89 : -.12;});
    for(const wheel of wheels) wheel.rotation.x=t*(running?speed:1.75);
  }

  return { root,pose,dispose() {
    for(const geometry of geometries.values()) geometry.dispose();
    for(const material of materials.values()) material.dispose();
  } };
}
