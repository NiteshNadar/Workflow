import { ctx, rr, circle, ell, line, fillAll, lerp, seg, eo, rnd } from './core/lib.js';
import { T, Wd, lineWords } from './core/timing.js';

const ink = '#24243D', night = '#272743', violet = '#584D86', lilac = '#BEB5E2';
const paper = '#F7EAD9', cream = '#FFF4E5', gold = '#F8BC61', coral = '#EF897C';
const teal = '#76B6AB', darkTeal = '#397B77', skin = '#C88162', pink = '#F3A69B';
const cover = new URLSearchParams(location.search).has('cover');

function rect(x, y, w, h, r, color, stroke = null, thickness = 8) {
  rr(x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = thickness;
    ctx.stroke();
  }
}

function type(str, x, y, size, color = ink, options = {}) {
  ctx.save();
  ctx.font = options.serif ? 'bold ' + size + 'px Georgia' : '900 ' + size + 'px Inter';
  ctx.textAlign = options.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = options.tracking || '0px';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function path(points, color) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function ring(x, y, r, color, thickness = 7) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.stroke();
}

function paperScene(color, accent, t, captionFrame = true) {
  fillAll(color);
  for (let i = 0; i < 47; i++) {
    const x = rnd(30 + i) * 1200 - 60 + Math.sin(t * 0.30 + i) * 11;
    const y = 125 + rnd(180 + i) * 1680;
    ctx.globalAlpha = 0.2 + rnd(330 + i) * 0.28;
    circle(x, y, i % 8 === 0 ? 5 : 2.4, accent);
  }
  ctx.globalAlpha = 1;
  if (captionFrame) {
    line([[83, 1318], [997, 1318]], accent, 2);
    line([[83, 1744], [997, 1744]], accent, 2);
  }
}

function star(x, y, size, color) {
  path([[x,y-size],[x+size*.24,y-size*.22],[x+size,y],[x+size*.24,y+size*.22],[x,y+size],[x-size*.24,y+size*.22],[x-size,y],[x-size*.24,y-size*.22]], color);
}

function person(x, y, scale, t, config = {}) {
  const { mood = 'quiet', pose = 'still', colors = [skin, '#302442', coral], flip = false, crop = false, glasses = false } = config;
  const [face, hair, top] = colors;
  const step = pose === 'walk' ? Math.sin(t * 8) : 0;
  const bob = pose === 'walk' ? Math.abs(step) * 9 : Math.sin(t * 2.1) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(flip ? -scale : scale, scale);

  if (!crop) {
    line([[-48, 110], [-52 + step * 37, 230], [-72 + step * 72, 335]], ink, 43);
    line([[44, 110], [46 - step * 36, 228], [65 - step * 68, 335]], violet, 43);
    line([[-74 + step * 72, 339], [-38 + step * 72, 339]], ink, 29);
    line([[63 - step * 68, 339], [99 - step * 68, 339]], ink, 29);
  }

  rect(-130, -57, 260, 238, [82,82,35,35], top, ink, 9);
  path([[-126,90], [72,156], [126,101], [126,143], [110,176], [-112,176]], 'rgba(36,36,61,.12)');
  line([[-96,-12],[-127,65 + step*25],[-103 + step*34, pose === 'table' ? 114 : 145]], ink, 45);
  line([[-96,-12],[-127,65 + step*25],[-103 + step*34, pose === 'table' ? 114 : 145]], top, 31);
  const hand = pose === 'phone' ? [78, 61] : [117 - step*53, pose === 'table' ? 116 : 150];
  const elbow = pose === 'phone' ? [138, 87] : [137, 74 - step*18];
  line([[92,-12], elbow, hand], ink, 44);
  line([[92,-12], elbow, hand], top, 31);
  circle(...hand, 20, face);
  if (pose === 'phone') {
    ctx.save(); ctx.translate(66, 39); ctx.rotate(.23);
    rect(-20,-44,42,75,9,ink);
    rect(-15,-36,30,51,4,lilac);
    ctx.restore();
  }

  rect(-31,-95,62,62,13,face,ink,6);
  ctx.save();
  ctx.rotate(mood === 'worried' ? -.09 : mood === 'warm' ? .06 : -.025);
  ell(-4,-199,119,118,hair);
  for (let i = 0; i < 10; i++) {
    const a = Math.PI + i * .29;
    circle(Math.cos(a) * 91 - 4, -216 + Math.sin(a) * 80, 25 + rnd(i+91)*13, hair);
  }
  ell(4,-161,94,89,face);
  circle(-90,-160,22,face);
  circle(-96,-137,9,gold);
  ctx.beginPath();
  ctx.moveTo(-85,-185); ctx.bezierCurveTo(-103,-271,-35,-296,66,-255);
  ctx.bezierCurveTo(105,-235,102,-205,86,-190);
  ctx.quadraticCurveTo(57,-232,22,-233);
  ctx.bezierCurveTo(1,-199,-39,-184,-85,-185);
  ctx.fillStyle = hair; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-72,-236); ctx.quadraticCurveTo(-41,-270,-7,-267);
  ctx.strokeStyle = '#705377'; ctx.lineWidth=5; ctx.lineCap='round'; ctx.stroke();
  const blinking = (t + .36 + x * .0011) % 3.17 < .12;
  const eyeOffset = mood === 'worried' ? -3 : 5;
  for (const eye of [-34, 39]) {
    ell(eye+eyeOffset,-165,7,blinking ? 2 : 11,ink);
    line([[eye-12,-194 + (mood === 'worried' ? 9 : 0)],[eye+12,-193 - (mood === 'worried' ? 8 : 0)]],hair,5);
  }
  if (glasses) {
    ring(-30,-164,24,ink,5); ring(42,-164,24,ink,5);
    line([[-6,-166],[18,-166]],ink,5);
  }
  ell(-55,-145,14,7,pink);
  ell(65,-145,13,7,pink);
  line([[7,-153],[12,-143],[5,-140]], '#984E48', 4);
  ctx.beginPath();
  ctx.moveTo(-12,-125);
  ctx.quadraticCurveTo(10, mood === 'warm' ? -95 : mood === 'worried' ? -134 : -117, 31,-125);
  ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function cityWindow(x, y, w, h, t, warm = false) {
  rect(x+15,y+20,w,h,38,'#201D37');
  rect(x,y,w,h,39,warm ? '#F4AD87' : '#444474',ink,13);
  ctx.save();
  rr(x+8,y+8,w-16,h-16,31); ctx.clip();
  circle(x+w*.68,y+h*.24,w*.12,warm ? '#FFDB8E' : '#F8DBAA');
  if (!warm) circle(x+w*.72,y+h*.20,w*.105,'#444474');
  for (let i=0;i<23;i++) {
    const sx=x+w*rnd(120+i), sy=y+h*.52*rnd(160+i);
    circle(sx,sy,2+rnd(277+i)*2,i%5===0 ? gold : lilac);
  }
  for (let i=0;i<8;i++) {
    const bw=w/6, bx=x+i*w/7-w*.09, bh=h*(.21+rnd(200+i)*.23), by=y+h-bh;
    rect(bx,by,bw,bh,6,i%2===0 ? '#323454' : '#39345E');
    for (let row=0;row<4;row++) for (let col=0;col<2;col++) {
      if (rnd(201+i*11+row*2+col)>.35) {
        ctx.globalAlpha=.64+Math.sin(t*.55+i)*.13;
        rect(bx+15+col*bw*.44,by+17+row*bh*.20,13,13,3,gold);
      }
    }
  }
  ctx.globalAlpha=1;
  ctx.restore();
  line([[x+w*.51,y],[x+w*.51,y+h]],ink,11);
  line([[x,y+h*.68],[x+w,y+h*.68]],ink,10);
  rect(x-14,y+h-3,w+28,28,7,warm ? coral : violet,ink,6);
}

function bubble(x, y, width, height, color, label, small = false) {
  rect(x-width/2+8,y-height/2+9,width,height,30,ink);
  rect(x-width/2,y-height/2,width,height,30,color,ink,5);
  path([[x-width/2+22,y+height/2-5],[x-width/2+23,y+height/2+20],[x-width/2+60,y+height/2-5]],ink);
  if (label) type(label,x,y+3,small ? 32 : 39,ink);
  else for (let i=0;i<3;i++) circle(x+(i-1)*27,y,5,ink);
}

function phoneBase(x, y, s, angle, draw) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle); ctx.scale(s,s);
  rect(-218,-380,446,781,63,ink);
  rect(-224,-388,448,776,58,'#6F6299',ink,11);
  rect(-204,-368,408,736,45,cream,ink,7);
  rect(-62,-353,124,19,9,ink);
  rect(-54,335,108,9,4,'#B4A6BC');
  draw();
  ctx.restore();
}

function chat(t, progress, stage) {
  paperScene(stage === 'reply' ? '#EBDAC5' : night, stage === 'reply' ? '#A77C76' : '#77709B', t);
  for (let i=0;i<3;i++) {
    const grow=1+((t*.72+i*.32)%1)*.68;
    ctx.globalAlpha=(1.69-grow)*.43;
    ring(540,745,316*grow,stage === 'reply' ? coral : lilac, 5);
  }
  ctx.globalAlpha=1;
  const tilt = (stage === 'ping' || stage === 'reply') ? -.11+Math.sin(t*27)*.018 : -.04;
  phoneBase(540,752,1.23,tilt,() => {
    type(stage === 'group' ? 'Group chat' : 'Sam',0,-275,34);
    line([[-154,-231],[154,-231]],'#DCC8BF',3);
    const pop = eo(seg(progress,0,.45));
    if (stage === 'group') {
      bubble(-33,-144,260,68,lilac,'Look at this',true);
      bubble(37,-32+26*(1-pop),258,68,gold,'I’m crying',true);
      bubble(-37,80+49*(1-pop),254,68,teal,'That’s us',true);
      bubble(34,194+33*(1-pop),248,67,coral,'Every time',true);
    } else {
      const sent = ['send','invite','ping','reply'].includes(stage);
      const sending = stage === 'send' && t < Wd('sends',18);
      if (sent && !sending) {
        const rise = stage === 'send' ? eo(seg(t,Wd('sends',18),Wd('sends',18)+.38)) : 1;
        bubble(18,lerp(153,-125,rise),326,77,teal,'Walk tomorrow?',true);
      }
      if (stage === 'reply') bubble(-17,51+34*(1-pop),310,77,gold,'I’ll bring coffee.',true);
      if (stage === 'ping') bubble(-90,51,145,72,gold,null);
      rect(-169,224,338,74,26,'#F0DED7');
      if (sending) type('Walk tomorrow?',-149,261,25,ink,{align:'left'});
      if (stage === 'type' || stage === 'erase') {
        const draft='Hey, are you free?';
        const length=stage === 'type' ? Math.round(seg(progress,0,.79)*draft.length) : Math.round((1-seg(progress,.12,.75))*draft.length);
        type(draft.slice(0,length),-149,261,25,ink,{align:'left'});
        if (stage === 'type' && Math.sin(t*14)>0) type('|',-146+length*14,261,25,violet,{align:'left'});
      }
      circle(130,261,24,sent ? teal : lilac);
      line([[127,269],[138,261],[127,253]],ink,4);
    }
  });
  star(845,427,32,gold);
  star(234,1068,25,teal);
}

function mug(x, y, s, color, t, steam = true) {
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  ring(56,8,24,ink,13); ring(56,8,24,color,6);
  rect(-49,-28,105,93,[12,12,24,24],color,ink,6);
  ell(3,-28,51,13,ink);
  ell(3,-28,40,7,'#664756');
  if (steam) {
    ctx.globalAlpha = .54;
    for (let i=0;i<2;i++) {
      ctx.beginPath(); ctx.moveTo(-12+i*26,-43);
      ctx.bezierCurveTo(-42+i*26,-74,-2+i*26+Math.sin(t*2.6+i)*18,-88,-13+i*26,-119);
      ctx.strokeStyle=cream; ctx.lineWidth=6; ctx.lineCap='round'; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function chair(x, y, s) {
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  line([[-112,15],[-96,217]],ink,20);
  line([[102,15],[88,217]],ink,20);
  rect(-127,-130,252,187,35,'#AE785F',ink,10);
  rect(-103,-109,205,139,26,'#C49270');
  line([[-61,-86],[-61,8]],'#956957',9);
  line([[0,-86],[0,8]],'#956957',9);
  line([[61,-86],[61,8]],'#956957',9);
  ctx.restore();
}

function dinner(t, mode) {
  paperScene('#34304F','#777090',t);
  cityWindow(478,286,437,433,t);
  line([[0,743],[1080,743]],'#29263F',13);
  const tableY = 1015;
  if (mode !== 'chair') person(300,911,.98,t,{mood:'worried',pose:'table',crop:true});
  chair(mode === 'chair' ? 540 : 757,mode === 'chair' ? 862 : 922,mode === 'chair' ? 1.62 : .98);
  ell(520,tableY+90,600,105,'#261F38');
  ell(520,tableY+38,600,132,'#AF7C72');
  ell(350,tableY+28,126,29,cream);
  ell(350,tableY+21,89,14,'#D19E8A');
  ell(720,tableY+31,81,17,'#936865');
  mug(489,tableY-15,.94,gold,t);
  for (let i=0;i<3;i++) line([[90+i*28,tableY+18],[136+i*24,tableY+32]],'#D19E8A',4);
  if (mode === 'chair') {
    for (let i=0;i<3;i++) star(344+i*145,671-Math.sin(i*1.7)*38,13-i*2,lilac);
  }
}

function titleCard(t, mode, p) {
  paperScene(night,'#8177A6',t,!cover);
  ctx.save();
  if (cover) ctx.translate(0, 260);
  const lower = mode === 'alone';
  circle(541,791,325,'#393354');
  ring(541,791,344,'#655781',3);
  ring(541,791,376,'#534973',2);
  for (let i=0;i<12;i++) {
    const a=i*Math.PI/6+t*.13, r=379+19*Math.sin(t+i);
    star(540+Math.cos(a)*r,791+Math.sin(a)*r,8+rnd(i+671)*11,i%3===0 ? gold : '#9684B7');
  }
  type('WHY LONELINESS',540,234,88,cream,{serif:true});
  type('HURTS',540,377,157,gold,{serif:true});
  line([[321,477],[759,477]],'#8B79AB',3);
  if (lower) {
    ctx.save(); ctx.beginPath(); ctx.arc(541,791,324,0,Math.PI*2); ctx.clip();
    person(540,976,1.44,t,{mood:'worried',pose:'phone',crop:true});
    ctx.restore();
    bubble(746,765,119,65,lilac,null);
  } else {
    phoneBase(542,827,.73,-.15+Math.sin(t*31)*.028,() => {
      bubble(-19,-165,293,67,teal,'Group chat',true);
      bubble(44,-49,218,66,gold,null);
      bubble(-34,69,265,70,lilac,null);
      bubble(23,173,235,68,coral,null);
    });
    bubble(771,682-31*eo(p),148,81,coral,'+12');
    bubble(303,899,134,64,lilac,null);
  }
  ctx.restore();
}

function gap(t, stage, p) {
  paperScene(paper,'#AB8792',t);
  const amount = stage === 'need' ? eo(seg(p,0,.38)) : 0;
  rect(119,403,365,575,48,'#DCD1ED');
  rect(596,403,365,575,48,'#F2D2B1');
  ring(299,665,99,'#B6A4CD',3);
  ring(780,665,103,'#D9A887',3);
  bubble(300,650+Math.sin(t*2.5)*8,232,112,lilac,null);
  bubble(346,741+Math.sin(t*2.5+.7)*8,125,70,teal,null);
  mug(725,711,1.06,teal,t);
  mug(829,683,1.06,coral,t);
  type('YOU HAVE',301,883,53,ink,{tracking:'1px'});
  type('YOU NEED',779,883,53,ink,{tracking:'1px'});
  ctx.globalAlpha = .55 + amount * .45;
  line([[510,693],[525,693]],violet,6);
  line([[554,693],[569,693]],violet,6);
  line([[540,677],[540,710]],coral,6);
  ctx.globalAlpha=1;
  if (stage === 'need') {
    ctx.globalAlpha=amount;
    type('LONELINESS',540,1093,77,violet,{serif:true});
    ctx.globalAlpha=1;
  }
}

const friends = [
  ['#A36654','#2C2C49',teal], ['#D79A79','#59416D',gold], ['#925746','#322740',lilac],
  ['#E5AA82','#874C56','#CF796B'], ['#B06D55','#363752','#84A2B8'], ['#E6AE91','#53364F','#B998AA'],
];
function crowd(t,p) {
  paperScene('#DFD4E9','#9584A1',t);
  rect(112,344,853,766,280,'#C3B4D9');
  for (let i=0;i<5;i++) {
    const x=147+i*189;
    person(x+Math.sin(t*1.5+i)*12,760+(i%2)*108,.84,t,{mood:'warm',crop:true,colors:friends[i],glasses:i===3,flip:i%2===0});
  }
  for (let i=0;i<3;i++) bubble(235+i*301,430+(i%2)*118,136,66,i%2 ? gold : cream,null);
  ell(550,1185,248,39,'#B4A0CB');
  person(550,965,1.13,t,{mood:'worried',pose:'phone'});
  const r=132+eo(p)*17;
  ctx.save();
  ctx.beginPath();ctx.arc(551,756,r,-.12*Math.PI,1.08*Math.PI,true);
  ctx.strokeStyle='#EEB678';ctx.lineWidth=4;ctx.stroke();
  ctx.restore();
}

function globe(t,p) {
  paperScene('#292A46','#736F97',t);
  const r=328, x=540, y=791;
  circle(x,y,r,'#43496B'); ring(x,y,r,lilac,5);
  ctx.save(); ctx.translate(x,y);
  ctx.strokeStyle='#77799D'; ctx.lineWidth=3;
  for (const radius of [108,219]) {
    ctx.beginPath();ctx.ellipse(0,0,radius,r,0,0,Math.PI*2);ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,0,r,radius,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
  const appear=eo(seg(p,0,.28));
  type('1 in 6',540,385,150,gold,{serif:true});
  for(let i=0;i<6;i++){
    const px=257+(i%3)*284, py=659+Math.floor(i/3)*264;
    const size=80+Math.sin(t*2.5+i)*3;
    circle(px,py,size,i===0 ? gold : '#514F73');
    ring(px,py,size,i===0 ? '#FFD698' : '#9387AD',3);
    ctx.save();ctx.beginPath();ctx.arc(px,py,size,0,Math.PI*2);ctx.clip();
    person(px,py+46,.38,t,{crop:true,colors:i===0 ? [skin,'#302442',coral] : friends[i]});
    ctx.restore();
    if(i===0) star(px+79,py-64,21*appear,gold);
  }
  type('WHO global estimate',540,1194,37,cream);
}

function calendar(t,p) {
  paperScene('#E9DBEC','#AD8EAD',t);
  const days=Math.min(5,Math.floor(p*7)+1);
  ctx.save();ctx.translate(540,778);ctx.rotate(-.07+Math.sin(t*1.55)*.026);
  rect(-326,-357,672,653,53,'#AE9BBC');
  rect(-341,-377,672,653,53,cream,ink,9);
  rect(-341,-377,672,150,[52,52,0,0],violet);
  for(const x of [-191,167]) { rect(x,-419,30,94,13,ink); circle(x+15,-324,10,lilac); }
  type('DAYS PASS',-6,-302,61,cream,{tracking:'2px'});
  for(let i=0;i<12;i++){
    const x=-256+(i%4)*168, y=-132+Math.floor(i/4)*130;
    rect(x-49,y-40,102,80,13,i<days?'#F6BDA9':'#EEDFE5');
    if(i<days) line([[x-18,y],[x-2,y+18],[x+22,y-16]],'#925876',9);
  }
  ctx.restore();
}

function stress(t, p, mode) {
  paperScene('#E5D6EC','#A885B1',t);
  circle(540,824,338,'#D5C2E3');
  ring(540,824,382,'#AD92C2',3);
  if(mode==='stress'){
    const amp=lerp(45,119,eo(p));
    for(let i=0;i<5;i++){
      ctx.globalAlpha=.4+i*.12;
      const points=Array.from({length:29},(_,j)=>[132+j*29,646+i*65+Math.sin(j*.52+t*4+i*.63)*amp*(Math.sin(j*Math.PI/28)**2)]);
      line(points,i%2?coral:violet,7+i);
    }
    ctx.globalAlpha=1;
    type('STRESS',540,441,88,ink,{serif:true});
    ell(540,1167,188,32,'#BAA8CF');
    person(540,958,.80,t,{mood:'worried'});
  } else {
    person(402,956,1.02,t,{mood:'worried',pose:'table'});
    const offset=42*eo(p);
    chair(746+offset,862,1.29);
    for(let i=0;i<4;i++){
      const x=567+i*44+offset*.45;
      line([[x,752],[x+16,752]],violet,5);
    }
    star(786+offset,618,24,coral);
  }
}

function heart(x,y,s,color) {
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.beginPath();ctx.moveTo(0,113);
  ctx.bezierCurveTo(-30,81,-154,7,-139,-66);
  ctx.bezierCurveTo(-126,-133,-36,-150,0,-77);
  ctx.bezierCurveTo(38,-149,126,-132,139,-65);
  ctx.bezierCurveTo(156,9,32,82,0,113);
  ctx.fillStyle=color;ctx.fill();ctx.restore();
}

function health(t,p,stage) {
  paperScene('#332B50','#81739D',t);
  const y=754;
  for(let i=0;i<4;i++) ring(540,y,194+i*55+Math.sin(t*1.15+i)*5,i===0?'#836E9E':'#53466D',4);
  const risk=eo(seg(t,Wd('depression',11)-.13,Wd('depression',11)+.28));
  if(stage==='mood'){
    circle(540,y,199,'#625381');circle(540,y,152,'#C5A5D0');
    for(let i=0;i<5;i++) circle(473+i*30,y-32-Math.sin(i*.85)*28,49,'#F0B5C0');
    rect(422,y-44,233,77,35,'#F0B5C0');
    for(let i=0;i<5;i++){
      const x=449+i*46, dy=Math.sin(t*3+i)*9;
      line([[x,y+71+dy],[x-13,y+94+dy]],violet,9);
    }
    type('HIGHER RISK',540,356,51,cream,{tracking:'3px'});
    ctx.globalAlpha=risk;
    type('Depression',540,1093,85,gold,{serif:true});
    ctx.globalAlpha=1;
  } else {
    const slide=eo(seg(p,.19,.66));
    const x=lerp(540,723,slide);
    circle(x,y,180,'#625381');
    heart(x,y,1.06 + Math.sin(t*7)*.035,coral);
    line([[x-115,y],[x-69,y],[x-42,y-28],[x-6,y+51],[x+23,y-48],[x+47,y],[x+115,y]],cream,9);
    circle(lerp(540,338,slide),y,125,'#B7ACD2');
    line([[lerp(540,338,slide)-58,y+6],[lerp(540,338,slide)-21,y+6],[lerp(540,338,slide),y-63],[lerp(540,338,slide)+15,y+59],[lerp(540,338,slide)+45,y+4]],ink,9);
    ctx.globalAlpha=slide;
    type('Anxiety',338,1050,61,cream,{serif:true});
    type('Heart disease',725,1050,59,gold,{serif:true});
    ctx.globalAlpha=1;
  }
}

function loop(t,p) {
  paperScene('#312A48','#716487',t);
  ctx.save();ctx.translate(540,788);ctx.rotate(t*.59);
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3;
    ctx.beginPath(); ctx.arc(0,0,282,a,a+1.5);
    ctx.strokeStyle=[teal,gold,coral][i];ctx.lineWidth=17;ctx.lineCap='round';ctx.stroke();
    ctx.save(); ctx.rotate(a+1.5); ctx.translate(282,0);
    path([[0,27],[-21,-7],[21,-7]],[teal,gold,coral][i]);ctx.restore();
  }
  ctx.restore();
  circle(540,788,214,'#595075');
  person(540,911,.83,t,{mood:'worried',pose:'phone',crop:true});
  for(let i=0;i<3;i++) star(341+i*197,440+Math.sin(i*2.1)*57,15+9*eo(p),lilac);
}

function thought(t,p) {
  paperScene('#DCD1E8','#9B87A7',t);
  circle(508,868,309,'#C6B5D7');
  person(402,957,1.10,t,{mood:'worried',pose:'phone'});
  const up=lerp(28,0,eo(seg(p,0,.4)));
  bubble(700,577+up,390,108,cream,'Am I bothering her?',true);
  circle(561,676+up,13,'#F1E4D9');
  circle(534,723+up,8,'#F1E4D9');
}

function tree(x,y,s,t) {
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  line([[0,90],[2,-108]],'#99695A',20);
  ell(-9,-108,52,103,'#62958C',-.18+Math.sin(t*.55+x)*.023);
  ell(4,-145,46,80,'#79A89B',.19);
  line([[2,13],[4,-78]],'#8C625A',13);
  ctx.restore();
}

function walk(t,p,mode) {
  paperScene('#F2DCC0','#B38D85',t);
  circle(786,510,147,'#F8BF73');
  ell(316,873,405,189,'#B8C5A0',-.12);
  ell(825,920,431,223,'#9DB5A0',-.12);
  ell(540,1045,622,177,'#CDB89B');
  ell(540,1099,633,117,'#EED1AB');
  for(const [x,y,s] of [[108,908,1.45],[939,909,1.60],[867,905,.86],[237,919,.72]]){
    tree(x,y,s,t);
  }
  for(let i=0;i<12;i++){
    const x=78+i*83, y=1009+rnd(i+582)*185;
    if(x<270||x>813) star(x,y,6+rnd(707+i)*6,i%2?cream:coral);
  }
  const wary=mode==='asking';
  const step=wary?0:lerp(-20,63,p);
  ell(393+step,1130,119,20,'#BEA68A');
  person(392+step,893,.74,t,{mood:wary?'worried':'warm',pose:wary?'phone':'walk'});
  if(!wary){
    ell(667+step,1130,120,20,'#BEA68A');
    person(665+step,884,.77,t+.26,{mood:'warm',pose:'walk',colors:friends[0],glasses:true,flip:true});
  }else{
    ring(700,821,112,'#C49F91',4);
    bubble(700,821,150,80,gold,null);
  }
  for(let i=0;i<3;i++){
    const x=528+i*42+t%2*13,y=455-Math.sin(i)*31;
    line([[x-12,y],[x,y+6],[x+12,y]],'#855E68',4);
  }
}

export function buildShots() {
  const scenes = [
    ['Hook: phone buzzing', (t,p)=>titleCard(t,'phone',p)],
    ['Maya feels alone', (t,p)=>titleCard(t,'alone',p)],
    ['Group chat', (t,p)=>chat(t,p,'group')],
    ['Dinner for one', t=>dinner(t,'dinner')],
    ['Connection she has', (t,p)=>gap(t,'have',p)],
    ['Connection she needs', (t,p)=>gap(t,'need',p)],
    ['Lonely in a room full of people', crowd],
    ['One in six globally', globe],
    ['Days pass', calendar],
    ['Stress gets harder to manage', (t,p)=>stress(t,p,'stress')],
    ['Nobody to lean on', (t,p)=>stress(t,p,'support')],
    ['Higher risk of depression', (t,p)=>health(t,p,'mood')],
    ['Anxiety and heart disease', (t,p)=>health(t,p,'heart')],
    ['The cycle', loop],
    ['Drafting a text', (t,p)=>chat(t,p,'type')],
    ['Deleting the draft', (t,p)=>chat(t,p,'erase')],
    ['Worry makes it harder to reach out', thought],
    ['The empty chair returns', t=>dinner(t,'chair')],
    ['Maya sends the text', (t,p)=>chat(t,p,'send')],
    ['The invitation', (t,p)=>chat(t,p,'invite')],
    ['A walk together', (t,p)=>walk(t,p,'walking')],
    ['Asking is hard', (t,p)=>walk(t,p,'asking')],
    ['A place to start', (t,p)=>walk(t,p,'walking')],
    ['The next buzz', (t,p)=>chat(t,p,'ping')],
    ['A friend answers', (t,p)=>chat(t,p,'reply')],
  ];
  if (scenes.length !== T.lines.length) throw new Error('A scene is required for each narration line.');
  const shots = scenes.map(([note, scene], i) => ({
    id: 'S'+String(i+1).padStart(2,'0'),
    at: i === 0 ? 0 : lineWords(i)[0].s - .05,
    cam:[540,790],
    zoom:i%2 ? .04 : .055,
    note,
    draw(lt,d,t){ scene(t,seg(lt,0,d)); }
  }));
  const cues = [
    {t:.32,type:'pop',gain:.27},
    {t:Wd('jokes',2),type:'pop',gain:.19},
    {t:Wd('dinner',3),type:'thud',gain:.18},
    {t:Wd('loneliness',5),type:'slide',gain:.28},
    {t:Wd('six',7),type:'sparkle',gain:.30},
    {t:Wd('sticks',8),type:'tock',gain:.21},
    {t:Wd('heart',12),type:'heartbeat',gain:.23},
    {t:Wd('deletes',15),type:'zip',gain:.15},
    {t:Wd('empty',17),type:'thud',gain:.13},
    {t:Wd('sends',18),type:'pop',gain:.36},
    {t:Wd('buzz',23),type:'pop',gain:.30},
    {t:Wd('coffee',24),type:'sparkle',gain:.42},
  ];
  return {shots,cues};
}
