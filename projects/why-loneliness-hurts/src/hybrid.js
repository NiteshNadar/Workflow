import * as THREE from '/engine/web/lib/three.module.js';
import { buildWorld } from './hybrid-world.js';
import { W, H, setCtx, clamp, lerp, seg } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { CAP, buildCaptions, drawCaption, captionList } from './core/captions.js';

const canvas = document.getElementById('cv');
const params = new URLSearchParams(location.search);
canvas.width = clamp(Number(params.get('output')) || W,270,W);
canvas.height = Math.round(canvas.width*H/W);
const output = canvas.getContext('2d');
output.scale(canvas.width/W,canvas.height/H);
const OP = window.OP = {ready:false};
const size = clamp(Number(params.get('resolution')) || 810, 270, 1080);
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setSize(size,Math.round(size*H/W),false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
const camera = new THREE.PerspectiveCamera(38,W/H,.06,68);
const aim = new THREE.Vector3();
setCtx(output);

// Each camera move starts at a phrase within a narration line. Target and eye are in world units.
const moves = [
  [0,0,'Lock screen, the apartment at 11:47',[.42,1.65,1.89],[.12,1.32,.46],38],
  [0,.54,'Pull back as the far end starts moving',[-1.00,2.30,4.92],[-.13,1.26,-.13],40],
  [1,0,'The empty chair begins to slide',[0,2.06,3.27],[null,.94,-.75],42],
  [1,.43,'Track the retreating chair',[0,1.35,2.60],[null,.89,-.79],41],
  [1,.77,'The table opens into a long corridor',[-3.45,2.50,2.30],[1.61,1.02,-.09],43],
  [2,0,'Back to the lit phone',[.96,1.86,2.30],[.10,1.26,.50],38],
  [2,.47,'Three hundred views',[.28,1.59,1.82],[.13,1.27,.54],37],
  [3,0,'Foreground dinner, Maya in the background',[-.80,1.83,2.21],[-.76,1.30,-.04],39],
  [3,.57,'Hold on Maya looking past her plate',[-.63,1.58,1.97],[-.97,1.46,-.39],38],
  [4,0,'One small figure in the growing apartment',[-2.26,2.37,4.58],[-.05,1.28,-.35],41],
  [4,.30,'Overhead view of both sides of the gap',[3.65,6.82,.10],[1.46,.45,-.09],57],
  [4,.58,'The city lights beyond the window',[.83,2.18,-.82],[2.40,1.82,-4.80],41],
  [4,.80,'Return to the unoccupied chair',[0,1.72,3.13],[null,.94,-.73],41],
  [5,0,'A low view makes the table weigh on Maya',[-2.20,1.17,3.12],[-.35,1.33,-.22],42],
  [5,.42,'Small worries pile up on the table',[-1.11,1.82,1.97],[-.82,1.04,.33],40],
  [5,.76,'Maya lowers her hands from the table',[-.67,1.63,2.51],[-.97,1.41,-.35],37],
  [6,0,'The phone lies between Maya and the chair',[-1.97,1.77,3.75],[-.47,1.31,.13],40],
  [6,.50,'Maya hesitates before typing',[-.28,1.63,1.87],[-.64,1.45,-.16],42],
  [7,0,'She types a short reply',[.24,1.57,1.63],[-.15,1.25,.49],36],
  [7,.56,'The room stretches again',[-1.78,2.03,3.68],[1.90,1.03,-.53],46],
  [8,0,'She clears the draft',[-.18,1.50,1.58],[-.19,1.20,.49],36],
  [9,0,'She asks her friend to stay on the line',[-.65,1.65,1.65],[-.22,1.25,.52],39],
  [9,.34,'The message is sent',[.02,1.49,1.60],[-.20,1.26,.49],34],
  [9,.76,'Waiting for an answer',[-.22,1.64,2.53],[-.70,1.43,.02],39],
  [10,0,'Her friend answers on speaker',[.15,1.55,1.62],[.11,1.24,.54],37],
  [10,.34,'Across town, her friend sits down to eat',[13.45,1.74,2.74],[13,1.47,.10],39],
  [10,.72,'Leah takes a bite',[13.34,1.89,1.92],[13,1.39,.24],39],
  [11,0,'The same chair, still empty',[0,1.73,3.15],[null,.91,-.76],39],
  [11,.34,'The apartment closes back around Maya',[-.59,2.31,5.24],[.12,1.22,-.38],55],
  [11,.72,'Maya can finally eat her dinner',[-1.48,1.72,2.98],[-.76,1.39,-.29],39],
];

const smooth = x => x*x*(3-2*x);
const duration = 60;
const timed = (i, p = 0) => lerp(T.lines[i].start,T.lines[i+1]?.start ?? duration,p);
const ramp = (t, a, b) => smooth(seg(t,a,b));
const shock = (t, at) => {
  const age = Math.max(0,t-at);
  return Math.sin(age*5.1)*Math.exp(-age*.68);
};

function storyAt(t) {
  const line = Math.max(0,T.lines.findLastIndex(l=>t>=l.start));
  const progress = seg(t,line === 0 ? 0 : timed(line),timed(line,1));
  const contraction = ramp(t,timed(10,.23),timed(11,.71));
  const stretch = (.60*ramp(t,timed(0,.6),timed(1,.87)) + .14*ramp(t,timed(4,.2),timed(5,.7))
    + .26*ramp(t,timed(7,.42),timed(7,.97)))*(1-contraction);
  const phoneMode = line < 2 ? 'lock' : line < 4 ? 'post'
    : line < 7 ? 'blank' : ['fine','erase','send','call','call'][line - 7];
  const jitter = (1-ramp(t,.18,.9))*.8 + .33*stretch + .56*(ramp(t,timed(7,.43),timed(7,.53))
    -ramp(t,timed(7,.78),timed(8,.1)));
  const reach = ramp(t,timed(6,.10),timed(6,.62))*(1-ramp(t,timed(9,.60),timed(10,.05)));
  const stress = ramp(t,timed(5,.14),timed(5,.75))*(1-ramp(t,timed(6,.15),timed(6,.76)));
  const eating = ramp(t,timed(11,.68),timed(11,.82));
  const swing = .22*shock(t,timed(0,.56)) + .30*shock(t,timed(7,.52));
  return {stretch,phoneMode,progress,jitter,reach,stress,swing,
    pose:line>=6 && line<10 ? 'phone' : 'table',
    mood:line === 0 ? 'quiet' : line < 10 ? 'worried' : 'warm',
    action:eating*(.63+.32*Math.sin(t*4.7)),warmth:contraction};
}

function setCamera(shot,t,story) {
  const {eye,look,lens,at,end,index} = shot;
  const p = seg(t,at,end), phase = index*1.61;
  const reveal = lerp(p,smooth(p),.32);
  const travel = [.76,-.68,.86,-.81][index%4];
  const wide = eye[2]>3 && eye[1]<3.8;
  const trackChair = look[0] === null;
  const chair = 1.59+story.stretch*5.1;
  const depth = (index%3 === 1 ? 1 : -1)*(wide ? .77 : .35);
  camera.position.set((trackChair ? chair+.68 : eye[0])+(reveal-.45)*travel*(wide ? 2.62 : .90),
    eye[1]+.108*Math.sin(p*3.5+phase),eye[2]+(reveal-.42)*depth);
  aim.set((trackChair ? chair : look[0])+Math.sin(p*2.2+phase)*.056, look[1]+(p-.5)*.066,look[2]);
  camera.fov = lens + Math.sin(p*2.2)*.75;
  camera.updateProjectionMatrix();
  camera.lookAt(aim);
  camera.rotateZ(Math.sin(phase+p*3.8)*(wide ? .022 : .013));
}

// Keep the center of the set clear for acting and let type read against the edges.
function finish(t) {
  const edge = output.createLinearGradient(0,0,0,H);
  edge.addColorStop(0,'rgba(23,15,35,.19)');
  edge.addColorStop(.52,'rgba(30,19,34,0)');
  edge.addColorStop(1,'rgba(22,13,26,.58)');
  output.fillStyle = edge;
  output.fillRect(0,0,W,H);
  if (t < 3.4) {
    output.save();
    output.globalAlpha = 1-ramp(t,2.14,3.4);
    output.textAlign = 'center';
    output.shadowColor = '#1d152a';
    output.shadowBlur = 25;
    output.fillStyle = '#ffe9cd';
    output.font = '700 68px Georgia';
    output.fillText('Why Loneliness',540,247);
    output.font = 'italic 700 102px Georgia';
    output.fillStyle = '#f3ba8a';
    output.fillText('Hurts',540,342);
    output.restore();
  }
  drawCaption(t);
}

async function boot() {
  await document.fonts.load('900 80px Inter');
  const response = await fetch('hybrid/script.json');
  if (!response.ok) throw new Error('Could not load the hybrid script');
  const script = await response.json();
  if (params.has('narrated')) {
    await loadTiming('hybrid/data');
  } else {
    T.dur = script.duration;
    T.lines = script.lines;
    T.words = T.lines.flatMap(({text,start,end},line) => {
      const words = text.split(/\s+/);
      const lengths = words.map(w=>.58+w.replace(/[^a-z]/gi,'').length*.15);
      const step = (end-start)/lengths.reduce((a,b)=>a+b,0);
      let next = start;
      return words.map((w,i) => {
        const s = next;
        next += step*lengths[i];
        return {w,line,s,e:next};
      });
    });
  }
  CAP.y = 1510;
  CAP.size = 73;
  CAP.maxW = 890;
  buildCaptions(script);
  const world = buildWorld();
  const timeline = moves.map(([line,portion,note,eye,look,lens],index) => ({
    index,note,eye,look,lens,id:'S'+String(index+1).padStart(2,'0'),at:index ? timed(line,portion) : 0,
  }));
  timeline.forEach((s,i) => s.end = timeline[i+1]?.at ?? duration);
  if (T.dur !== duration || T.lines.length !== script.lines.length ||
      timeline.some(s => !Number.isFinite(s.end) || s.end <= s.at)) {
    throw new Error('The hybrid timeline must cover 60 seconds with a frame for every shot');
  }
  function plate(shot,t,opacity) {
    const story = storyAt(t);
    setCamera(shot,t,story);
    world.update(t,story,camera);
    renderer.render(world.scene,camera);
    output.globalAlpha = opacity;
    output.drawImage(renderer.domElement,0,0,W,H);
  }
  function draw(time) {
    const t = clamp(time,0,duration-.0001);
    const i = timeline.findLastIndex(s=>s.at<=t), shot = timeline[i];
    const a = ramp(t,shot.at,shot.at+.29);
    const dissolve = i > 0 && a < 1;
    if (dissolve) plate(timeline[i-1],t,1);
    plate(shot,t,dissolve ? a : 1);
    output.globalAlpha = 1;
    output.letterSpacing = '0px';
    finish(t);
  }

  const cues = [[.30,'tock',.26],[timed(0,.66),'slide',.45],[timed(2,.05),'pop',.25],
    [timed(5,.15),'thud',.16],[timed(7,.54),'slide',.46],[timed(8,.40),'zip',.14],
    [timed(9,.42),'pop',.34],[timed(10,.07),'sparkle',.22],[timed(11,.42),'whoosh',.19]]
    .map(([t,type,gain])=>({t,type,gain}));
  Object.assign(OP,{ready:true,draw,duration:()=>duration,
    frame(t,q=.92){draw(t);return canvas.toDataURL('image/jpeg',q);},
    shots:()=>timeline.map(({id,at,end,note})=>({id,at,end,note})),
    captions:()=>captionList().map(c=>({s:c.s,e:c.e,text:c.words.map(w=>w.txt).join(' ')})),
    cues:()=>cues});
  draw(0);
  if (params.has('capture')) return;
  const audio = new Audio('hybrid/data/mix.wav');
  const button = document.getElementById('play');
  button.hidden = false;
  button.addEventListener('click',async()=>{
    button.hidden = true;
    const started = performance.now();
    let playing = false;
    await audio.play().then(()=>playing=true,()=>{});
    function step(now) {
      const t = playing ? audio.currentTime : (now-started)/1000;
      draw(t);
      if (t >= duration || (playing && audio.ended)) {
        button.hidden = false;
        audio.currentTime = 0;
      } else requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

boot().catch(e=>{ OP.bootError = String(e.stack || e); console.error(e); });
