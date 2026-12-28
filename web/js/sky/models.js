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

  function crown(parent,y) {
    const cap=joint(parent,0,y,.07);
    cap.rotation.z=.12;
    oval(cap,honey,0,0,0,.561,.212,.53);
    for(let i=0;i<5;i++){
      const a=i*2*pi/5;
      const tip=joint(cap,.396*Math.sin(a),.046,.394*Math.cos(a));
      tip.rotation.y=a;
      point(tip,0xffcb25,0,0,0,.494,.5,0);
      oval(tip,honey,0,.526,0,.077);
    }
    oval(cap,red,0,.086,.519,.097,.124,.088);
  }

  if (key==="octo" || key==="claw" || key==="count") {
    const octo=key==="octo", claw=key==="claw";
    const fur=octo ? 0xfb526b : claw ? 0x009db7 : 0x5949ab;
    const shade=octo ? 0xbb193f : claw ? 0x134378 : 0x382361;
    head=joint(body,0,octo?1.855:1.961,0);
    oval(head,fur,0,0,0,1.215,1.14,1.103);
    for (const s of sides) {
      if (!octo && !claw) {
        point(head,fur,s*.812,.455,0,.766,.928,-s*.568);
        point(head,blush,s*.831,.568,.161,.465,.642,-s*.57);
        oval(head,0xd4caff,s*.439,-.164,.591,.713,.717,.57,s*.28);
      }
      eye(head,s*.508,.016,octo || claw ? 1.007 : 1.118,1.23);
      oval(head,shade,s*.486,.371,1.006,.194,.074,.067,s*.353).rotation.y=s*.37;
      oval(head,blush,s*.782,-.204,octo || claw ? .814 : 1.064,.167,.077,.047).rotation.y=s*.466;
    }
    if (octo) {
      crown(head,1.063);
      ring(head,0xff9383,0,-.249,1.096,.18,.094);
      oval(head,0x73223c,0,-.249,1.11,.135,.135,.05);
      for(let j=0;j<8;j++){
        const a=j*pi/4;
        const toe=joint(body,0,.882,0);
        toe.rotation.y=a+.27;
        line(toe,fur,[[0,.345,.406],[0,0,.684],[0,-.35,1.133],[0,-.24,1.48]],.292);
        oval(toe,0xffb095,0,-.24,1.73,.155,.14,.071);
      }
    } else if(claw) {
      tail=joint(body,0,1,-.61);
      for(let j=0;j<8;j++){
        const a=j*.336;
        oval(tail,j%2 ? shade : fur,1.36*Math.sin(a),1.162*(1-Math.cos(a)),.3*Math.sin(a),.32);
      }
      point(tail,honey,.553,2.149,0,.499,.544,1.97);
      oval(body,shade,0,.951,0,.941,.662,.799);
      for(const s of sides){
        for(let j=0;j<3;j++)oval(body,fur,s*(.743+j*.224),.565,-.48+j*.481,.267,.436,.267,s*.568);
        const clawArm=joint(body,.971*s,1.147,.537);
        clawArm.rotation.z=-s*.53;
        oval(clawArm,0x22dacb,s*.352,0,0,.49,.517,.406);
        for(const tip of sides)oval(clawArm,0x22dacb,s*.611,tip*.314,0,.413,.18,.294,tip*s*.29);
      }
      line(head,ink,[[-.183,-.31,1.074],[0,-.395,1.057],[.183,-.31,1.074]],.028);
      for(const s of sides)oval(head,0x80e9fa,s*.141,.692,.89,.087);
    } else {
      oval(body,shade,0,.786,0,.629,.675,.566);
      for(const s of sides) {
        for(let j=0;j<3;j++) {
          point(body,shade,s*(.715+j*.329),1.437,.039,.717,1.026-j*.12,s*(pi-.324));
        }
        line(body,red,[[s*.31,1.036,.594],[s*1.092,1.51,.114],[s*1.825,1.487,0]],.102);
        oval(body,shade,s*.304,.256,.124,.25,.246,.286);
        point(head,ivory,s*.264,-.331,1.105,.206,.224,pi);
      }
      oval(body,honey,0,1.055,.622,.193);
      line(head,ink,[[-.341,-.284,1.146],[0,-.386,1.139],[.341,-.284,1.146]],.033);
      oval(head,shade,0,1.029,0,.893,.114,.729);
      box(head,shade,0,1.369,0,1.102,.693,1.063,.226);
      box(head,red,0,1.211,0,1.111,.19,1.073,.089);
    }
  } else if (key === "owl") {
    // Mae, a midnight-blue owl with copper spectacles and an open book.
    const blue=0x30468f, gold=0xff9525;
    oval(body,blue,0,1.31,0,.89,.98,.69);
    oval(body,ivory,0,1.25,.25,.74,.85,.58);
    head=joint(body,0,2.38,0);
    oval(head,blue,0,0,0,1.23,1,.97);
    for(const s of sides) {
      point(head,blue,s*.77,.51,0,.851,.64,-s*.55);
      point(head,0x68a1ff,s*.87,.61,.173,.472,.317,-s*.55);
      oval(head,ivory,s*.457,-.06,.51,.674,.744,.48,-s*.2);
      eye(head,s*.473,.016,.978,1.36);
      ring(head,0x9b491e,s*.481,.039,1.026,.452,.073);
      ring(head,honey,s*.481,.049,1.055,.45,.041);
      oval(head,blush,s*.722,-.39,.86,.143,.078,.072);
      oval(body,gold,.46*s,.46,.24,.31,.2,.39);
      oval(body,blue,s*.841,1.236,.03,.35,.64,.326,-s*.31);
      const book=joint(body,s*.45,1.047,.955);
      book.rotation.set(-.37,s*.48,0);
      box(book,ivory,0,.012,0,.983,.84,.159,.05);
      box(book,red,0,0,.089,1.033,.902,.086,.04);
      box(book,0xbd1235,0,0,-.077,1.033,.902,.083,.04);
      box(book,honey,0,.139,.154,.47,.055,.05,.024);
      box(book,honey,0,.031,.154,.26,.044,.05,.021);
      oval(body,0x577aea,s*.892,1.086,.798,.164,.243,.22,-s*.47);
    }
    oval(head,gold,0,-.182,1,.155,.224,.182);
    oval(head,honey,0,-.125,1.04,.175,.113,.171);
    box(body,0xb80035,0,1.026,1.184,.149,.86,.141,.065).rotation.x=-.37;
    for(let i=-1;i<=1;i++) oval(head,0x6399df,i*.182,.68-Math.abs(i)*.055,.7,.073,.135,.04,-i*.34);
  } else if (key === "bot") {
    // Byte, a floating mint puzzle robot with illuminated antennae.
    const enamel=0x17dac8, dark=0x102e5e;
    head=joint(body,0,2.357,0);
    box(body,white,0,1.076,0,1.394,1.35,1.085,.51);
    box(body,enamel,0,.952,.497,.779,.476,.201,.1);
    for(const s of sides) {
      box(body,white,s*.085,.962,.59,.276,.099,.085,.043).rotation.z=s*.89;
      oval(body,dark,s*.406,.339,0,.257,.293,.255);
      box(body,enamel,s*.406,.293,.117,.601,.535,.775,.245);
      const arm=joint(body,s*.705,1.291,0);
      arms.push(arm);
      oval(arm,dark,0,-.21,0,.153,.382,.159);
      box(arm,white,0,-.559,0,.47,.753,.552,.21);
      oval(arm,enamel,0,-.814,.046,.255,.238,.274);
      oval(head,dark,s*1.1,0,0,.26,.39,.39);
      oval(head,enamel,s*1.196,0,0,.248,.322,.314);
    }
    box(head,white,0,0,0,2.365,1.733,1.571,.61);
    box(head,dark,0,-.012,.536,2.084,1.367,.741,.36);
    box(head,0x0b163e,0,-.026,.603,1.934,1.196,.695,.329);
    for(const s of sides) {
      const pupil=oval(head,0x62ffff,s*.412,.04,.975,.123,.209,.073);
      eyes.push([pupil,.209]);
      oval(head,blush,s*.602,-.185,.943,.098,.053,.025);
      oval(head,white,s*.433,.123,1.044,.034);
    }
    line(head,0x62ffff,[[-.156,-.162,.963],[0,-.24,.963],[.156,-.162,.963]],.036);
    box(head,dark,0,.981,0,.113,.453,.113,.05);
    oval(head,honey,0,1.2,0,.201);
    oval(head,white,-.044,1.277,.174,.046);
  } else if (key === "bear") {
    // Mochi, a panda cub with a school satchel and sunshine-yellow dungarees.
    const dark=0x24213d;
    box(body,0xff5038,0,1.2,-.54,1.6,1.53,.61,.28);
    oval(body,ivory,0,1.137,0,.737,.809,.683);
    oval(body,honey,0,.883,0,.78,.599,.707);
    box(body,0xffc326,0,1.087,.6,.82,.629,.235,.099);
    for(const s of sides){
      const arm=joint(body,s*.653,1.302,0);
      arms.push(arm);
      oval(arm,dark,0,-.324,0,.236,.488,.234);
      oval(arm,0x644465,0,-.713,.116,.118,.098,.109);
      oval(body,dark,s*.383,.336,.109,.32,.351,.369);
      box(body,0xfc9721,s*.382,1.342,.532,.19,.705,.23,.084).rotation.z=-s*.18;
      oval(body,red,s*.31,1.334,.722,.084);
    }
    head=joint(body,0,2.376,0);
    oval(head,ivory,0,0,0,1.205,1.016,1.017);
    for(const s of sides){
      oval(head,dark,s*.864,.662,-.105,.406,.404,.336);
      oval(head,0x58415f,s*.864,.662,.094,.27,.249,.15);
      oval(head,ink,s*.471,0,.895,.304,.377,.13,s*.55).rotation.y=s*.37;
      eye(head,s*.438,-.007,1.009,.99);
      oval(head,blush,s*.677,-.307,.782,.14,.077,.068);
    }
    oval(head,ink,0,-.154,1,.113,.081,.083);
    line(head,ink,[[-.126,-.28,.985],[0,-.344,.983],[.126,-.28,.985]],.023);
    oval(head,0x28b898,-.1,.954,.11,.105,.266,.102,.976);
    oval(head,0x83dd39,.13,1.002,.073,.125,.297,.09,-.663);
  } else if (key === "vlieg") {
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
    const royal=key==="royal";
    const fur = fox ? 0xff7523 : royal ? 0x26be7d : 0x9861f4;
    const coat = fox ? 0x08bda9 : royal ? 0x008772 : 0x7d44dd;
    const boot = fox ? 0x147179 : royal ? 0x004a55 : 0x4e2c9c;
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
        oval(head,royal?0x0c9265:0xc489fd,s*.969,.163,0,.25,.437,.212,-s*.911);
        oval(head,royal?0x85eaa4:0xe199ff,s*.994,.16,.081,.17,.37,.18,-s*.91);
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
      oval(head,royal?0xa2efb9:0xcf99ff,0,-.31,.669,.671,.352,.414);
      line(head,0x4a276d,[[-.212,-.384,1.055],[0,-.47,1.051],[.212,-.384,1.055]],.024);
      if(royal) crown(head,.89);
      else point(head,0xf84a84,0,.861,-.157,.388,.385,0);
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
    body.position.y = running ? 0 : (key==="vlieg" || key==="bot" ? .105 : .023)*bounce;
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
