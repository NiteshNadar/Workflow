import * as THREE from '/engine/web/lib/three.module.js';
import { beam, planks, plaster, rng, tex } from '/engine/web/paint.js';
import { drawDinnerCharacter } from './dinner-character.js';
import { clamp, lerp } from './core/lib.js';

const palette = {
  navy: 0x25233b, plum: 0x512b49,
  walnut: 0x8e5250, jade: 0x3d8379, cream: 0xf6d7af, brass: 0xb47748,
};
const cube = new THREE.BoxGeometry(1, 1, 1);
const sphere = new THREE.SphereGeometry(1, 16, 12);
const cylinder = new THREE.CylinderGeometry(1, 1, 1, 24);
const materials = new Map();

function surface(color, map = null) {
  return new THREE.MeshStandardMaterial({ color, map, roughness: .83 });
}

function mesh(parent, geometry, position, scale, color) {
  if (typeof color === 'number' && !materials.has(color)) materials.set(color, surface(color));
  const m = new THREE.Mesh(geometry, materials.get(color) || color);
  m.position.set(...position);
  m.scale.set(...scale);
  parent.add(m);
  return m;
}

const box = (p, x, y, z, w, h, d, c) => mesh(p, cube, [x,y,z], [w,h,d], c);
const oval = (p, x, y, z, w, h, d, c) => mesh(p, sphere, [x,y,z], [w,h,d], c);
const drum = (p, x, y, z, w, h, d, c) => mesh(p, cylinder, [x,y,z], [w,h,d], c);
const lit = color => new THREE.MeshBasicMaterial({ color });

function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function canvasMap(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.minFilter = THREE.LinearFilter;
  return { g: canvas.getContext('2d'), map };
}

function panel(parent, x, y, z, width, height, material) {
  const result = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  result.position.set(x, y, z);
  parent.add(result);
  return result;
}

function softLight(parent, x, y, z, width, height, color, strength) {
  const { g, map } = canvasMap(128, 128);
  const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, color);
  gradient.addColorStop(.42, color.replace(/,\s*[\d.]+\)$/, ',.35)'));
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 128);
  const plane = panel(parent, x, y, z, width, height,
    new THREE.MeshBasicMaterial({ map, transparent: true, opacity: strength, depthWrite: false }));
  return plane;
}

function chair(parent, x, z, angle, seatColor) {
  const c = group(parent, x, 0, z);
  c.rotation.y = angle;
  box(c, 0, .47, 0, .56, .095, .51, palette.walnut);
  box(c, 0, .53, .015, .50, .055, .46, seatColor);
  for (const lx of [-.217,.217]) {
    for (const lz of [-.20,.20]) box(c, lx, .235, lz, .055, .47, .055, palette.navy);
    box(c, lx, .77, -.21, .055, .57, .051, palette.walnut);
  }
  for (const y of [.82,.97]) box(c, 0, y, -.213, .50, .103, .063, palette.walnut);
  box(c, 0, .30, .23, .44, .036, .036, palette.navy);
  const contact = softLight(c, 0, .015, 0, .96, .80, 'rgba(42,17,33,.7)', .77);
  contact.rotation.x = -Math.PI / 2;
  return c;
}

function lamp(parent, x, y, z) {
  const g = group(parent, x, y, z);
  drum(g, 0, .027, 0, .17, .054, .17, palette.plum);
  drum(g, 0, .35, 0, .026, .65, .026, palette.brass);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.10,.27,.28,24), surface(0xb96955));
  shade.position.y = .66;
  g.add(shade);
  drum(g, 0, .516, 0, .245, .018, .245, lit(0xffd79a));
  const light = new THREE.PointLight(0xffb16e, 7.2, 5, 2);
  light.position.set(0,.5,0);
  g.add(light);
  return light;
}

function plant(parent, x, y, z, s) {
  const g = group(parent, x, y, z);
  g.scale.setScalar(s);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.18,.13,.29,18), surface(0xb66866));
  pot.position.y = .145;
  g.add(pot);
  drum(g, 0, .284, 0, .18, .021, .18, 0x382e40);
  for (let i=0; i<8; i++) {
    const stem = group(g,0,.30,0);
    stem.rotation.y = i*2.4;
    stem.rotation.z = (i%3 - 1)*.56 + .29;
    drum(stem, 0, .27, 0, .012, .55, .012, 0x4e6956);
    oval(stem, .04, .46 + .05*(i%3), 0, .16, .23, .038, i%2 ? 0x4d9b82 : 0x658966).rotation.z = -.58;
  }
  return g;
}

function print(parent, x,y,z,w,h,variant) {
  const {g,map} = canvasMap(160,220);
  g.fillStyle = '#e4bd98'; g.fillRect(0,0,160,220);
  g.fillStyle = variant ? '#5b466b' : '#af666e'; g.fillRect(10,10,140,195);
  g.fillStyle = '#f7c17e'; g.beginPath(); g.arc(108,69,26,0,Math.PI*2); g.fill();
  for (let i=0; i<3; i++) {
    g.fillStyle = ['#956a7a','#596578','#344656'][i];
    g.beginPath(); g.moveTo(10,135+i*19); g.bezierCurveTo(67,68+i*17,92,171-i*3,150,105+i*23);
    g.lineTo(150,205); g.lineTo(10,205); g.closePath(); g.fill();
  }
  box(parent,x,y,z,w,h,.07,palette.walnut);
  panel(parent,x,y,z+.041,w*.90,h*.93,new THREE.MeshBasicMaterial({map}));
}

function city(parent) {
  const r = rng(94);
  const offices = [];
  const lights = [];
  for (let layer=0; layer<4; layer++) {
    for (let i=0; i<19; i++) {
      const x = (i-6.5)*2.75 + r()*.8;
      const z = -7 - layer*5 - r()*1.7;
      const w = .95 + r()*1.55, d = 1 + r()*1.45, h = 1.3 + r()*5.7;
      const top = h - 2.6;
      offices.push([x,top-h/2,z,w,h,d,layer]);
      for (let row=0; row<h/.48; row++) for (let col=0; col<3; col++) {
        if (r() < .57) continue;
        lights.push([x + (col-1)*w*.24,top-.28-row*.46,z+d/2+.012,.105+w*.045,.097+r()*.06,1,r()]);
      }
    }
  }
  const temp = new THREE.Object3D();
  for (const [source, geometry, colors] of [
    [offices, cube, [0x202938,0x282f48,0x313c5c,0x414769]],
    [lights, new THREE.PlaneGeometry(), [0x8b816e,0xbc8e65,0xd0b16f,0x8f91b8]],
  ]) {
    const batch = new THREE.InstancedMesh(geometry, lit(0xffffff), source.length);
    source.forEach(([x,y,z,w,h,d,index], i) => {
      temp.position.set(x,y,z); temp.scale.set(w,h,d); temp.updateMatrix();
      batch.setMatrixAt(i,temp.matrix);
      batch.setColorAt(i,new THREE.Color(colors[source === offices ? index : Math.floor(index*4)]));
    });
    parent.add(batch);
  }
  oval(parent, 11,8,-30,.74,.74,.74,lit(0xe5cfb8));
}

function actor(parent, x, y, z, width, leah = false) {
  const {g,map} = canvasMap(300,550);
  const card = panel(parent,x,y,z,width,width*550/300,
    new THREE.MeshBasicMaterial({map, transparent:true, alphaTest:.16, depthWrite:true, side:THREE.DoubleSide}));
  let last = '';
  return {
    card, draw(camera, t, mood, pose, action) {
      card.rotation.y = clamp(Math.atan2(camera.position.x - card.position.x, camera.position.z - card.position.z), -.53, .52);
      const clock = Math.floor(t*24)/24;
      const key = `${clock}:${mood}:${pose}`;
      if (key === last) return;
      last = key;
      drawDinnerCharacter(g,clock,{mood,pose,action,leah});
      map.needsUpdate = true;
    },
  };
}

function phone(parent) {
  const object = group(parent,.03,1.27,.48);
  const shell = new THREE.Shape();
  shell.moveTo(-.14,-.334); shell.lineTo(.14,-.334); shell.quadraticCurveTo(.178,-.334,.178,-.296);
  shell.lineTo(.178,.296); shell.quadraticCurveTo(.178,.334,.14,.334); shell.lineTo(-.14,.334);
  shell.quadraticCurveTo(-.178,.334,-.178,.296); shell.lineTo(-.178,-.296);
  shell.quadraticCurveTo(-.178,-.334,-.14,-.334);
  const enclosure = new THREE.ExtrudeGeometry(shell,{depth:.050,bevelSize:.007,bevelThickness:.006,bevelSegments:2,steps:1});
  enclosure.translate(0,0,-.025);
  const body = new THREE.Mesh(enclosure,surface(0x41314f));
  object.add(body);
  const {g,map} = canvasMap(356,688);
  const face = panel(object,0,0,.034,.328,.646,new THREE.MeshBasicMaterial({map}));
  face.material.toneMapped = false;
  let previous = '';
  function paint(mode, t, progress) {
    const q = Math.floor(progress*36);
    const key = `${mode}:${q}`;
    if (previous === key) return;
    previous = key;
    const fill = (x,y,w,h,r,color) => {
      g.fillStyle = color; g.beginPath(); g.roundRect(x,y,w,h,r); g.fill();
    };
    const type = (str,x,y,px,fg = '#fff0db',align = 'left') => {
      g.textAlign = align; g.font = `700 ${px}px system-ui`; g.fillStyle = fg; g.fillText(str,x,y);
    };
    g.fillStyle = '#372849'; g.fillRect(0,0,356,688);
    fill(120,11,116,18,8,'#21192d');
    if (mode === 'lock') {
      g.fillStyle='#493759'; g.fillRect(0,42,356,646);
      type('11:47',178,214,92,'#ffe9bf','center');
      type('PM',178,254,25,'#dabbcd','center');
      fill(13,319-18*Math.min(1,progress*5),330,92,19,'#e5c6bb');
      type('Dinner photo',34,344,27,'#33263d');
      type('New activity',34,376,23,'#664b62');
    } else if (mode === 'post') {
      fill(14,67,328,539,18,'#e7c5b4');
      type('Maya',33,114,28,'#382540');
      fill(28,133,300,282,11,'#997175');
      g.fillStyle = '#eed1b5'; g.beginPath(); g.arc(176,278,98,0,7); g.fill();
      g.fillStyle = '#bf7462'; g.beginPath(); g.arc(176,278,79,0,7); g.fill();
      for (let i=0; i<24; i++) {
        g.fillStyle = i%3 ? '#f4c571' : '#7c7d55';
        g.beginPath(); g.ellipse(176+Math.cos(i*2.5)*(26+i*1.8),278+Math.sin(i*2.5)*(29+i*1.6),8,4,i,0,7); g.fill();
      }
      type(`${Math.round(257 + Math.min(1,progress*2.4)*43)} views`,38,465,34,'#382540');
      type('Dinner at home',38,512,23,'#664b62');
    } else {
      type(mode === 'call' ? 'On the phone' : 'Leah',29,100,38);
      fill(15,123,326,3,1,'#825c79');
      if (mode === 'call') {
        fill(40,167,276,290,19,'#57465e');
        g.strokeStyle='#f8c88d'; g.lineWidth=5; g.lineCap='round';
        for (let i=0;i<15;i++) {
          const x=90+i*12, h=6+33*Math.pow(Math.sin(t*6+i*2.1),2)*Math.sin(i*Math.PI/14);
          g.beginPath(); g.moveTo(x,306-h); g.lineTo(x,306+h); g.stroke();
        }
        type('Leah',178,394,32,'#ffeacd','center');
        type('CALL CONNECTED',178,512,17,'#dcbfc5','center');
      } else {
        const sent = mode === 'send' && progress >= .35;
        const draft = mode === 'fine' ? "I'm fine." : mode === 'erase' ? "I'm fine." : 'Can you stay on the phone while I eat?';
        const n = mode === 'fine' ? Math.floor(Math.min(1,progress*2)*draft.length)
          : mode === 'erase' ? Math.ceil((1-Math.min(1,progress*1.35))*draft.length)
          : Math.floor(Math.min(1,progress*3.9)*draft.length);
        if (sent) {
          fill(37,181,301,125,18,'#94b3a0');
          type('Can you stay on the',55,229,25,'#30263b');
          type('phone while I eat?',55,268,25,'#30263b');
          if (progress > .79) type('Leah is typing…',31,388,23,'#f1c5b6');
        }
        fill(16,499,324,130,21,'#674f6a');
        if (!sent && mode !== 'blank') {
          type(draft.slice(0,19).slice(0,n),32,544,24);
          if (n > 19) type(draft.slice(19,n).trim(),32,580,24);
        }
        type('↑',302,603,29,'#ffd396','center');
      }
    }
    fill(125,656,106,7,4,'#aa879d');
    map.needsUpdate = true;
  }
  return {object,paint};
}

function dust(parent) {
  const r = rng(17), xyz = new Float32Array(60*3);
  const seeds = Array.from({length:60}, () => [(r()-.5)*13,r()*3.4,(r()-.5)*6,r()]);
  const geometry = new THREE.BufferGeometry();
  const attr = new THREE.BufferAttribute(xyz,3);
  geometry.setAttribute('position',attr);
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({
    color:0xffbd91,size:.027,opacity:.52,transparent:true,depthWrite:false,
  }));
  points.frustumCulled = false;
  parent.add(points);
  return (t,stretch) => {
    seeds.forEach(([x,y,z,seed],i) => attr.setXYZ(i,
      x+Math.sin(t*.81+seed*22)*.35+stretch*.4,y+Math.sin(t*.47+seed*38)*.19,z+Math.cos(t*.47+seed*14)*.33));
    attr.needsUpdate = true;
  };
}

export function buildWorld() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x252941);
  scene.fog = new THREE.FogExp2(0x32344a,.034);
  const sky = new THREE.HemisphereLight(0xd4d5ff,0xb27782,2.08);
  scene.add(sky);
  const key = new THREE.DirectionalLight(0x9bb5ff,2.05);
  key.position.set(-3,5,-4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffcba3,1.25);
  fill.position.set(2,3,6);
  scene.add(fill);
  city(scene);

  const wall = surface(0x857aab,tex(plaster(32,256),6,2));
  const wainscot = surface(0x554566);
  const floor = surface(0xbd8d83,tex(planks(3),12,6));
  const wood = surface(0xcd9c94,tex(beam(19,[26,35,58]),2,1));
  const room = group(scene);
  const floorMesh = box(room, 3,-.11,.9,20,.22,10,floor);
  floorMesh.material.map.offset.x = .17;
  const ceiling = box(room,2.52,4.03,.18,14.75,.22,5.52,0x675170);
  const trim = 0x79536e;
  box(room,-3.01,1.96,-2.54,3.68,3.92,.21,wall);
  box(room,-3.01,.53,-2.407,3.68,1.06,.09,wainscot);
  const bay = group(room,1.48,0,-2.54);
  box(bay,0,.4,0,5.45,.8,.22,wall);
  box(bay,0,.43,.13,5.45,.79,.08,wainscot);
  box(bay,0,3.72,0,5.45,.48,.24,wall);
  box(bay,0,.82,.15,5.52,.10,.33,palette.walnut);
  for (const x of [-2.69,-1.35,0,1.35,2.69]) box(bay,x,2.14,.08,.075,2.65,.14,trim);
  for (const y of [1.56,3.45]) box(bay,0,y,.09,5.44,.058,.14,trim);
  const glass = new THREE.MeshBasicMaterial({color:0x858cbd,transparent:true,opacity:.09,depthWrite:false});
  panel(bay,0,2.16,.032,5.36,2.60,glass);
  const rightWall = group(room,4.16,0,-2.54);
  box(rightWall,1.38,1.96,0,2.76,3.92,.21,wall);
  box(rightWall,1.38,.53,.133,2.76,1.06,.09,wainscot);
  box(rightWall,2.68,1.96,2.10,.20,3.92,4.25,wall);
  box(rightWall,2.55,.53,2.10,.07,1.06,4.25,wainscot);
  for (const y of [.11,1.06,3.86]) box(rightWall,1.38,y,.15,2.76,.055,.092,trim);
  box(room,-4.85,1.96,.30,.22,3.92,5.9,wall);
  box(room,-4.72,.53,.3,.08,1.06,5.9,wainscot);
  for (const y of [.11,1.06,3.86]) {
    box(room,-3.01,y,-2.398,3.68,.055,.092,trim);
    box(bay,0,y,.142,5.46,.055,.092,trim);
  }
  for (const x of [-4.72,-1.29,4.21]) {
    box(room,x,3.55,-.01,.155,.19,4.9,palette.walnut);
    box(room,x,3.49,-.01,.195,.056,4.9,trim);
  }
  for (const x of [-3.96,-3.01,-2.06]) print(room,x,2.30,-2.40,.57,.77,x===-3.01);

  const cabinet = group(room,-3.28,0,-1.94);
  box(cabinet,0,.47,0,1.93,.82,.68,palette.plum);
  box(cabinet,0,.93,0,2.03,.115,.77,wood);
  for (const x of [-.62,0,.62]) {
    box(cabinet,x,.51,.351,.56,.71,.052,0x70465e);
    oval(cabinet,x+.13,.60,.392,.035,.036,.023,palette.brass);
  }
  lamp(cabinet,-.65,.99,0);
  plant(cabinet,.64,.98,0,.71);
  for (let i=0;i<4;i++) box(cabinet,.08,.998+i*.046,.08,.42-i*.032,.044,.32,
    [0xb87976,0x43676c,0xbc975f,0x6b5677][i]).rotation.y = i*.11;

  const curtain = surface(0x9a607f);
  const farEnd = group(room);
  const folds = [];
  for (const side of [-1,1]) {
    const x = side < 0 ? -1.09 : 4.12;
    const target = side < 0 ? room : farEnd;
    for (let i=0;i<7;i++) {
      const fold = box(target,x+side*i*.055,2.06,-2.22+Math.sin(i*.91)*.058,.09,2.94,.15,curtain);
      folds.push([fold,side*(i-2)*.008]);
    }
  }
  plant(farEnd,3.84,0,-1.70,1.42);
  const foreground = plant(room,-2.96,0,1.83,1.56);
  const rug = box(room,.82,.018,.27,4.6,.03,2.46,0x52455d);
  for (const z of [-.83,1.35]) box(room,.82,.036,z,4.39,.008,.028,0xa8747d);

  const table = group(room,-.76,0,.12);
  const top = box(table,1.14,.89,0,2.66,.134,1.56,wood);
  const rim = box(table,1.14,.79,0,2.55,.076,1.48,palette.walnut);
  const legs = [];
  for (const x of [-.14,2.36]) for (const z of [-.65,.65]) {
    const leg = box(table,x,.39,z,.11,.79,.10,palette.walnut);
    if (x > 0) legs.push(leg);
  }
  const tableShade = [-.5,.53].map(z=>{
    const shade = softLight(table,1.10,.041,z,3.0,.94,'rgba(34,18,34,.77)',.66);
    shade.rotation.x = -Math.PI/2;
    return shade;
  });
  const tableGlow = softLight(table,.28,.959,-.04,2.2,1.5,'rgba(239,167,109,.30)',.39);
  tableGlow.rotation.x = -Math.PI/2;
  const MayaChair = chair(room,-1.11,-.69,.02,palette.plum);
  const empty = chair(room,1.59,-.91,-.39,palette.jade);
  const Maya = actor(room,-.97,1.29,-.45,1.07);
  const plate = group(room,-.69,.977,.10);
  drum(plate,0,.010,0,.285,.029,.265,0xd6b6a6);
  drum(plate,0,.026,0,.248,.024,.229,0xf7dfbd);
  drum(plate,0,.041,0,.200,.013,.187,0xc78462);
  const r = rng(37);
  for (let i=0;i<43;i++) {
    const a=i*2.397, rad=.19*Math.sqrt(r());
    oval(plate,Math.cos(a)*rad,.055+r()*.025,Math.sin(a)*rad,.019+r()*.018,.010,.008,
      [0xe6bb74,0xa55848,0xbf6c52,0x68815d,0xf0d2a5][i%5]).rotation.y = i;
  }
  box(room,-1.11,.972,.14,.10,.009,.44,0xab7c87);
  box(room,-1.10,.985,.12,.020,.014,.29,0xbdb4bd);
  for (let i=0;i<3;i++) box(room,-1.122+i*.017,.985,.282,.011,.012,.070,0xbdb4bd);
  const cup = group(room,-.58,.986,-.27);
  drum(cup,0,.082,0,.104,.164,.104,palette.jade);
  drum(cup,0,.167,0,.095,.018,.095,0xc69362);
  drum(cup,0,.177,0,.084,.010,.084,0x6e4139);
  mesh(cup,new THREE.TorusGeometry(.065,.015,10,20),[.104,.09,0],[1,1,1],palette.jade);
  const steam = Array.from({length:6},(_,i) => oval(cup,0,.2,0,.05,.03,.05,
    new THREE.MeshBasicMaterial({color:0xffdfc5,transparent:true,opacity:0,depthWrite:false})));
  const lampLight = lamp(room,-1.80,.83,-1.47);
  box(room,-1.80,.42,-1.47,.48,.8,.51,palette.walnut);
  const lampWarm = new THREE.PointLight(0xffbd80,5.9,5,2);
  lampWarm.position.set(-.69,2.35,1.32);
  room.add(lampWarm);
  const pendant = group(room,.38,3.33,.03);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.22,.40,.31,28),surface(0x795274));
  shade.position.y = -.51;
  pendant.add(shade);
  drum(pendant,0,-.20,0,.022,.42,.022,palette.navy);
  drum(pendant,0,-.661,0,.375,.017,.375,lit(0xf1c486));

  const bills = group(room,-.77,.96,.43);
  const slips = ['ELECTRIC','RENT','TOMORROW'].map((label,i) => {
    const slip = group(bills,(i-1)*.135,.008+i*.014,0);
    const {g,map} = canvasMap(240,100);
    g.fillStyle = ['#bf9eac','#dfbbb0','#d4b8a1'][i];
    g.fillRect(0,0,240,100);
    g.font = '700 24px sans-serif'; g.fillStyle = '#674154'; g.fillText(label,13,34);
    for (let j=0;j<3;j++) g.fillRect(13,53+j*10,126-j*23,2);
    box(slip,0,0,0,.35,.008,.16,0xa67985);
    panel(slip,0,.006,0,.35,.16,new THREE.MeshBasicMaterial({map})).rotation.x = -Math.PI/2;
    return slip;
  });

  const mobile = phone(room);
  const motionDust = dust(room);
  const view = group(scene);
  const Leah = actor(view,0,1.31,0,1,true);
  box(view,0,1.85,-1.41,4.4,3.7,.21,surface(0x76687e,tex(plaster(36,38),3,2)));
  box(view,0,.50,-1.29,4.4,1,.06,0x395a65);
  box(view,0,1.0,-1.23,4.4,.08,.08,palette.walnut);
  print(view,.93,2.22,-1.25,.71,.89,false);
  plant(view,-.9,.78,-.9,.9);
  lamp(view,1.05,.94,-.33);
  const friendLight = softLight(view,.13,1.72,-1.285,3,2.85,'rgba(227,151,93,.32)',.75);
  const friendTable = box(view,0,.96,.15,1.5,.103,.66,wood);
  drum(view,.42,1.11,.24,.11,.23,.11,palette.jade);
  drum(view,-.22,1.026,.26,.225,.034,.22,palette.cream);
  const toast = group(view,-.24,1.055,.25);
  toast.rotation.y = .40;
  box(toast,0,0,0,.18,.030,.15,0xa66a4a);
  box(toast,0,.017,0,.16,.019,.13,0xe8b47c);
  for (let i=0;i<5;i++) {
    oval(toast,-.056+i*.03,.033,Math.sin(i)*.038,.038,.012,.026,i%2 ? 0x88a16c : 0x648271);
  }
  for (let i=0;i<4;i++) oval(view,-.088+(i%2)*.032,1.067,.20+i*.042,.023,.015,.027,0xc87672);
  view.visible = false;

  const phoneStand = box(room,.13,.991,.345,.34,.077,.33,0x393046);
  return {scene,update(t,story,camera) {
    const { stretch, mood, pose, phoneMode, progress, reach, warmth, jitter, stress, action, swing } = story;
    ceiling.visible = camera.position.y < 3.92;
    const extension = stretch*5.1;
    empty.position.x = 1.59+extension;
    empty.rotation.y = -.44 - .23*stretch + Math.sin(t*4)*jitter*.12;
    empty.position.y = Math.sin(t*38)*jitter*.021;
    top.position.x = 1.14+extension/2; top.scale.x = 2.66+extension;
    rim.position.x = top.position.x; rim.scale.x = 2.55+extension;
    for (const leg of legs) leg.position.x = 2.36+extension;
    for (const shade of tableShade) {
      shade.position.x = 1.10+extension/2;
      shade.scale.x = 1+extension/3;
    }
    farEnd.position.x = extension*.63;
    rightWall.position.x = 4.16+extension*.63;
    bay.position.x = 1.48+extension*.315;
    bay.scale.x = 1+extension*.63/5.37;
    rug.position.x = .82+extension/2;
    rug.scale.x = 4.6+extension;
    MayaChair.rotation.y = Math.sin(t*1.91)*.018;
    Maya.card.position.y = 1.29 + Math.sin(t*1.67)*.011;
    Maya.draw(camera,t,mood,pose,action);
    mobile.object.position.set(lerp(.13,-.19,reach),1.285,lerp(.56,.48,reach));
    mobile.object.rotation.set(-.11, -.19+Math.sin(t*54)*jitter*.025, -.11+Math.sin(t*44)*jitter*.022);
    phoneStand.position.x = mobile.object.position.x;
    phoneStand.position.z = mobile.object.position.z-.215;
    mobile.paint(phoneMode,t,progress);
    fill.intensity = 1.25+warmth*.66-stress*.28;
    lampLight.intensity = 6.4+warmth*4.4;
    lampWarm.intensity = 6.2+warmth*5.0-stress*1.6;
    tableGlow.material.opacity = .39+warmth*.20;
    bills.visible = stress > .01;
    slips.forEach((slip,i)=>{
      slip.position.z = (.42-stress*.48)*(1+i*.19);
      slip.rotation.y = (i-1)*(.15+stress*.3);
    });
    foreground.rotation.z = Math.sin(t*1.1)*.045 + swing*.13;
    folds.forEach(([fold,angle],i) => {
      fold.rotation.z = angle + Math.sin(t*1.4+i*.20)*.016 + swing*.17;
    });
    pendant.rotation.z = swing + Math.sin(t*1.76)*.041;
    pendant.rotation.x = Math.sin(t*2.1)*.037;
    steam.forEach((p,i) => {
      const q = (t*.66+i/steam.length)%1;
      p.position.set(Math.sin(i+q*5)*.10*q,.19+q*.37,Math.cos(i+q*5)*.075*q);
      p.scale.setScalar(.019+q*.044);
      p.material.opacity = Math.sin(Math.PI*q)*.13;
    });
    motionDust(t,stretch);
    view.visible = camera.position.x>12;
    if (view.visible) {
      view.position.set(13,0,.12);
      Leah.draw(camera,t,'warm','table',(Math.sin(t*3)*.5+.5)*.60);
      friendLight.material.opacity = .68 + .12*Math.sin(t*2);
      friendTable.rotation.y = Math.sin(t*.6)*.04;
    }
  }};
}
