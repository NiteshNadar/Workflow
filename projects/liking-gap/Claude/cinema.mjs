import { Quaternion, Vector3 } from '../../../engine/web/lib/three.module.js';

const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => (x = clamp(x), x*x*(3-2*x));
const mix = (a,b,u) => a+(b-a)*u;
const vec = p => new Vector3(...p);

// Focus (x,y,z), orbit (radians), radius, elevation, vertical lens angle.
const marks = [
  [0,.72,.40,-.41,1.45,.92,46], [-.65,1.38,.35,.39,3.7,.67,49],
  [-.15,1.39,-.1,-.30,6.5,2.85,51], [0,1.34,.0,.32,4.3,.80,49],
  [.71,1.52,.03,-.16,2.56,.23,48], [-.28,1.24,.32,.45,2.30,.29,52],
  [-.29,1.04,.49,-.22,1.42,.41,49], [7.79,1.38,.16,.39,5.2,1.35,52],
  [7.44,1.48,.16,.38,2.65,.29,48], [8.60,1.32,.05,-.37,4.1,1.54,51],
  [8.50,1.38,.39,-.23,2.6,.41,48], [8.51,1.44,.20,.39,2.6,.36,48],
  [8.68,1.34,.39,-.24,1.51,.31,49], [8,1.27,.18,.08,4.6,1.63,51],
  [7.48,1.34,.25,-.20,2.75,.52,47], [8.68,1.35,.25,.28,2.75,.48,47],
  [16,1.74,-.93,-.39,5.3,1.08,49], [15.58,1.90,-1.38,.28,2.75,.37,49],
  [16,1.95,-1.57,-.16,2.80,.40,52], [.05,1.34,.06,.32,6.1,2.35,53],
  [-.67,1.39,.28,-.19,3.25,.59,49], [.03,.90,.56,.28,1.53,.74,49],
  [.03,.92,.58,-.32,1.39,.39,50], [.37,1.39,.08,.39,3.30,.60,49],
  [.62,1.48,.07,-.18,2.76,.21,47], [.14,1.41,.19,.34,4.35,.83,50],
  [.64,1.39,.18,.18,2.75,.32,49], [.04,1.13,.29,-.31,3.7,1.13,51],
  [-.05,1.24,.43,.10,2.75,.24,49], [.50,1.42,.19,-.24,3.52,.43,48],
  [.26,1.36,.19,.16,4.25,.89,49],
];
const worldJumps = new Set([7,16,19]);
const atelier = new Quaternion().setFromAxisAngle(new Vector3(0,1,0),0);
const ready = (t,s,d) => ease((t-s)/d);

export function cinemaFrame(f, phases) {
  const { t, i } = f, age=t-phases[i].s;
  const far = i>=16&&i<19, path = i>=7&&i<16;
  const before = Math.max(0,i-1);
  const u = worldJumps.has(i) ? 1 : ready(age,0,.40);
  const [x,y,z,yaw,d,rise,fov] = marks[i].map((v,k)=>mix(marks[before][k],v,u));
  const arc = yaw + .14*Math.sin(1.32*age-.45) + .14*age*(i%2?1:-1);
  atelier.setFromAxisAngle(new Vector3(0,1,0),arc);
  const target = [x+.045*Math.sin(2.15*t),y+.028*Math.sin(2.35*t),z];
  const pullback = i===0 ? .27*ready(age,.36,1.30) : i===18 ? .27*ready(age,2.0,1.1) : 0;
  const distance = d*(1+pullback+.087*Math.sin(age*1.65+i*.4));
  const position = new Vector3(0,rise,distance).applyQuaternion(atelier).add(vec(target));
  f.ca = position.toArray();
  f.target = target;
  f.fov = fov;
  f.roll = .016*Math.sin(t*2.0)+.026*Math.sin(3.3*age)*Math.exp(-2*age);
  f.focus = position.distanceTo(vec(target));
  f.aperture = distance<2 ? 1.8 : distance<3.6 ? 2.65 : 4.8;

  const approach = i<2 ? ready(t,1.7,2.05) : i>=20&&i<27 ? ready(t,36.0,2.7) : 0;
  const sit = ready(t,45.84,1.58);
  const dialogue = i===4||i===11||i===25||i===26 ? 'Dev' : i>=28 ? 'Maya' : '';
  f.actors = f.actors.map(([n,pose,x0,y0,z0],j)=>{
    const walking = n==='Maya'&&(i<2||i===7||(i===20&&approach<.99)||i===27);
    const speed = walking ? 2.74 : 1.50;
    const p = ((t*speed+j*.29)%1);
    const step = Math.min(7,Math.floor(p*8));
    let row = walking ? 10+([2,3].includes(pose)?1:0) : pose;
    if (n===dialogue) row = n==='Maya' ? 13 : 12;
    if (n==='Maya' && i<2) { x0=-1.48+.88*approach; z0=.45+.11*Math.sin(t*1.2); }
    if (n==='Maya'&&i>=20&&i<27) { x0=-1.52+.83*approach; z0=.18; }
    if (n==='Maya'&&i>=27) { x0=mix(-.70,0,sit); z0=mix(.23,.30,sit); y0-=.105*sit; if(sit<.72)row=10; }
    if (n==='Dev'&&i<2) x0+=.35;
    if (i>=17&&i<=18&&n!=='Ira') { x0=n==='Maya'?14.34:17.70; z0=-1.92; }
    if (n==='Ira') { x0+=(i%2?.17:-.19); if(far)z0=-2.20; }
    if (walking) y0+=.023*(1-Math.cos(p*Math.PI*4));
    const tilt=.036*Math.sin(t*3.9+j*1.22)+(walking?.055:0);
    const azimuth=.30*Math.atan2(f.ca[0]-x0,f.ca[2]-z0);
    return [n,row*8+step,x0,y0,z0,tilt,azimuth];
  });
  if (i<2 || i>=19&&i<=24) {
    f.book=[.035,.70,.40,Math.PI];
  }
  if (i===5||i===6) {
    const u=ready(t,8.82,.67);
    f.book=[-.31+.10*u,.74+.37*u,.49+.19*u,Math.PI*ready(t,9.22,.43)];
  }
  if (path && i<9) f.book=[f.actors[0][2]+.18,.94,f.actors[0][4]+.18,Math.PI-.22];
  if (i>24) {
    const gather=ready(t,45.08,.86);
    f.book=[mix(.044,.96,gather),mix(.70,1.02,gather),mix(.43,.30,gather),Math.PI-.23-.37*gather];
  }
  if(i===30) f.tokenPos=[.70,2.58,-1.25];
  if (i===18) f.compare = ready(t,31.40,.95);
  else f.compare = 0;
  f.zone = far ? 2 : path ? 1 : 0;
  return f;
}
