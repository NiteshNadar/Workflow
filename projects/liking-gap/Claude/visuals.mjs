import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {PerspectiveCamera,Vector3} from '../../../engine/web/lib/three.module.js';
import {rick} from '../../../characters/rick.js';
import {cinemaFrame} from './cinema.mjs';
const require=createRequire(import.meta.url);
const {createCanvas}=require(path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas'));
const raw=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../Raw');
const cinematic=process.argv.includes('--cinema');
const out=cinematic?path.join(raw,'cinema'):raw;
fs.mkdirSync(out,{recursive:true});
const cast={Maya:{outfit:'hoodie',top:'#e65a45',hairStyle:'bun',hair:'#332537',glasses:'round'},Dev:{outfit:'overalls',top:'#ffbc45',pants:'#32777b',hairStyle:'curly',hair:'#3e2b34'},Ira:{outfit:'tee',top:'#818ac0',hat:'beanie',hatCol:'#458d80'}};
const poses=[['neutral','hang'],['smile','wave'],['nervous','mouth'],['think','chin'],['shock','point'],['grin','holdUp'],['laugh','hip'],['smirk','thumb'],['beam','wave'],['wink','hip']];
const cards={};
if(cinematic){
  const width=256,height=468, rows=[...poses,['think','hold'],['nervous','hold'],['smirk','holdUp'],['smile','holdUp']];
  for(const [name,outfit] of Object.entries(cast)){
    const atlas=createCanvas(width*8,height*rows.length),g=atlas.getContext('2d');
    rows.forEach(([expr,R],row)=>{
      for(let i=0;i<8;i++){
        const p=2*Math.PI*i/8, walking=row===10||row===11;
        g.save();g.translate(i*width,row*height);g.scale(width/410,height/750);
        g.translate(205,row===9||row===13?530:727);
        const blend={a:walking?'hang':R,b:walking?'hold':R,t:.44+.40*Math.sin(p)};
        const arm=walking?blend:{a:'hang',b:R,t:.76+.23*Math.sin(p)};
        rick(g,outfit,{pose:row===9||row===13?'sit':'stand',expr,R:arm,
          L:walking?{a:'hang',b:'hold',t:1-blend.t}:row===5?'hold':'hang',
          walk:walking?i/8:undefined, headTilt:(walking?6:4)*Math.sin(p),
          look:(name==='Dev'?-.47:.36)+Math.cos(p)*.21, blink:i===7,
          talk:row>=12?[.23,0,.90,0,.35,0,.68,0][i]:0});
        g.restore();
      }
    });
    fs.writeFileSync(path.join(out,name+'-atlas.png'),atlas.toBuffer('image/png'));
  }
}
if(!cinematic){
for(const [n,o] of Object.entries(cast)){
 cards[n]=poses.map(([expr,R],i)=>{const c=createCanvas(410,750),g=c.getContext('2d');g.translate(205,i===9?530:727);rick(g,o,{pose:i===9?'sit':'stand',expr,R,L:i===5?'hold':'hang',headTilt:[1,5,-8,-6,7,1,-3,4,4,-4][i],look:n==='Dev'?-.38:.4,talk:i===7?.65:0});fs.writeFileSync(path.join(raw,n+i+'.png'),c.toBuffer('image/png'));return c;});
}
const sheet=createCanvas(1160,630),sg=sheet.getContext('2d');sg.fillStyle='#ffecd4';sg.fillRect(0,0,1160,630);sg.fillStyle='#224e51';sg.font='bold 42px Arial';sg.fillText('THE CAMPUS TEA STALL',42,65);sg.font='21px Arial';sg.fillText('The Liking Gap  /  Cast and expressions',43,101);
Object.keys(cast).forEach((n,i)=>{let x=i*372+35;sg.fillStyle=['#f4bc9c','#edc96c','#a6ccc0'][i];sg.fillRect(x,130,350,412);sg.drawImage(cards[n][1],x+4,152,185,340);sg.drawImage(cards[n][i===0?2:6],x+157,190,170,310);sg.fillStyle='#263e40';sg.font='bold 30px Arial';sg.fillText(n,x+12,586);});fs.writeFileSync(path.join(raw,'cast-sheet.png'),sheet.toBuffer('image/png'));
}
const phase=JSON.parse(fs.readFileSync(path.join(raw,'phrases.json'))).phrases;
const words=JSON.parse(fs.readFileSync(path.join(raw,'words.json')));
const objects=[];const box=(name,x,y,z,w,h,d,c,label='',group='')=>objects.push({name,x,y,z,w,h,d,c,label,group});
const ink='#285554',cream='#ffebc4',pink='#e78679',green='#619b75',teal='#447e80',yellow='#edbc64';
box('terrace',0,-.23,0,60,.44,44,'#e6c297');
for(let i=-7;i<=7;i++){box('distant campus',i*3,2.5,-11,2.95,5+(i%3)*.45,1.8,['#eac39c','#dba98e','#98bdb4'][(i+9)%3]);for(let j=0;j<3;j++)for(let k=0;k<2;k++)box('window',i*3+(j-1)*.86,2+k*1.7,-10,.59,.9,.12,'#71989e');}
for(let i=-6;i<=6;i++){box('paving seam',i*1.65,-.009,0,.012,.013,18,'#caa982');box('paving seam',0,-.01,i*1.6,28,.015,.016,'#caa982');}
for(const [cx,style] of [[0,0],[8,1],[16,2]]){
 if(style===1){
 box('garden wall',cx,.47,-2.7,7,.94,.38,'#bd927d');
 for(let k=-5;k<6;k++){box('iron rail',cx+k*.6,1.2,-2.62,.055,.83,.07,ink);}
 box('garden rail',cx,1.56,-2.62,6.4,.08,.07,ink);
 for(const d of [-2.5,-1.4,1.6,2.7]){box('tree trunk',cx+d,1.34,-4,.26,2.68,.31,'#947255');for(let k=0;k<3;k++)box('tiered tree crown',cx+d+.09*k,2.5+k*.58,-4,1.7-k*.44,.9,1.1-k*.21,['#71a485','#86b389','#a2bf84'][k]);}
 box('garden wayfinder',cx+.06,2.25,-2.72,2.9,.47,.16,'#69587d','WEST WALK');
 for(const d of [-1.6,1.6]){box('bench leg',cx+d,.31,-1.12,.13,.62,.16,ink);}
 box('garden bench',cx,.61,-1.12,3.5,.12,.4,'#cc9573');box('bench back',cx,.97,-1.32,3.5,.19,.10,'#ce9272');
 continue;
 }
 if(style===2){
 box('research wall',cx,2.2,-3.4,7.8,4.4,.3,'#aca7c9');
 for(const d of [-2.5,2.5]){box('bookcase',cx+d,1.7,-2.8,1.35,3.4,.36,'#746889');
 for(let h=0;h<4;h++){box('shelf',cx+d,.6+h*.65,-2.48,1.4,.08,.3,cream);for(let b=0;b<5;b++)box('journal',cx+d-.5+b*.24,.89+h*.65,-2.48,.18,.46,.24,[pink,green,yellow,teal,cream][(b+h)%5]);}}
 box('lab fascia',cx,3.37,-2.8,3.6,.46,.11,'#45496c','SOCIAL LAB');continue;
 }
 box('rear pavilion',cx,2.1,-3.2,6.8,4.2,.42,[teal,'#ac939f','#8ab5b5'][style]); 
 for(let k=-3;k<=3;k++)box('timber panelling',cx+k*.92,1.9,-2.94,.053,3.9,.09,'#508180');
 for(const side of [-1,1]){box('post',cx+side*3,1.78,-1.56,.18,3.56,.18,'#d79e65');box('boot',cx+side*3,.17,-1.56,.29,.34,.28,ink);}
 for(let k=-5;k<=5;k++){box('striped awning',cx+k*.61,3.38,-2.05,.59,.18,2.22,k%2?cream:[pink,'#8e7eab',teal][style]);box('valance',cx+k*.61,3.19,-.96,.59,.32,.10,k%2?cream:[pink,'#8e7eab',teal][style]);}
 box('shop fascia',cx,2.73,-2.74,4.52,.53,.16,ink,['CAMPUS CHAI','WEST WALK','SOCIAL LAB'][style]);
 box('service counter',cx+.6,.67,-2.15,3.55,1.32,.72,[green,'#ba8a79','#879dc0'][style]);box('counter lip',cx+.6,1.36,-2.13,3.7,.13,.92,cream);
 for(let k=0;k<5;k++){box('tea tin',cx-1.65+k*.42,1.62,-2.57,.28,.4,.26,[pink,cream,yellow,green,'#89a9c5'][k]);box('tin lid',cx-1.65+k*.42,1.84,-2.57,.30,.06,.29,ink);}
 for(const side of [-1,1]){box('terracotta pot',cx+side*2.65,.28,.48,.52,.56,.55,'#c67c5e');for(let j=0;j<5;j++)box('canopy',cx+side*2.65+Math.cos(j*2)*.21,.76+(j%2)*.15,.48+Math.sin(j*2)*.18,.32,.55,.34,j%2?green:'#85aa6e');}
}
function chair(x,z){for(const dx of [-.32,.32])for(const dz of [-.28,.28])box('chair leg',x+dx,.28,z+dz,.085,.56,.085,ink);box('chair seat',x,.59,z,.78,.12,.72,yellow);for(const dx of [-.32,.32])box('chair upright',x+dx,.97,z-.27,.08,.76,.08,ink);box('chair back',x,1.21,z-.29,.76,.25,.09,yellow);}
chair(.0,.35);
box('book pages',0,0,0,.58,.72,.12,cream,'','book');box('clothbound cover',0,0,.075,.61,.76,.045,'#ae534f','VERSE','book');box('book spine',-.26,0,.11,.065,.75,.035,'#e5a66e','','book'); 
box('comparison panel',16,2.0,-1.74,2.7,1.25,.11,'#fff0cb','', 'board');box('estimate',15.51,1.88,-1.64,.33,.35,.12,pink,'','board');box('reported',16.49,2.05,-1.64,.33,.69,.12,teal,'','board');
box('plaque',16,2.45,-1.62,2.46,.24,.06,ink,'THE LIKING GAP','board');
for(let i=0;i<6;i++)box('tea steam',1.6,1.5,-1.85,.08,.12,.08,'#fae8cb','','steam'+i);
// Raised paving mosaics and the stalls' low foreground planting provide perspective cues.
for(let x=-8;x<24;x++)for(let z=-3;z<5;z++){let tint=['#e9c69c','#eed3aa','#e7c399','#f1d7b2'][(x+z+32)%4];box('courtyard paving',x+(z%2)*.5,-.033,z,.986,.038,.978,tint);}
for(const origin of [0,8,16])for(const side of [-1,1]){
 let x=origin+side*2.70;box('clay planter',x,.22,2.2,.73,.44,.7,'#b87560');
 for(let k=0;k<7;k++){const a=k*2.4;box('garden leaves',x+Math.sin(a)*.3,.52+(k%3)*.10,2.2+Math.cos(a)*.25,.25,.50,.24,k%2?green:'#8cb86d');}
}
const tokens=[
 ['D E V', 0, '#604c6d'],['D...?',1,'#a0575a'],['AWKWARD?',2,'#994f48'],['RIDICULOUS?',3,'#56517d'],
 ['MY GUESS',4,'#9e5956'],['THEIR RATING',5,'#366e70'],['BOOK CLUB',6,'#33645a']];
for(const [label,id,col] of tokens){const w=id>1?1.19:.86;box('story placard '+label,0,0,0,w,.45,.09,col,label,'token'+id);}
const leafPalette=['#e4ae52','#b9846f','#96aa78'];
for(let j=0;j<12;j++)box('windblown leaf',0,0,0,.10,.045,.06,leafPalette[j%3],'','leaf'+j);
fs.writeFileSync(path.join(out,'geometry.json'),JSON.stringify(objects));
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
const moves=[[-.02,1.1,3.65],[-.78,1.41,4.1],[0,1.5,5.4],[.05,1.55,5],[.63,1.55,3.65],[-.57,1.5,3.75],[-.23,1.45,3.05],[7.65,1.5,4.5],[7.24,1.66,3.6],[8.68,1.54,3.55],[8.12,1.53,4.6],[8.7,1.61,3.6],[8.66,1.61,2.93],[8.04,1.62,5.15],[7.43,1.57,3.55],[8.64,1.62,3.75],[16.1,1.88,5.1],[16.62,1.65,4.3],[16,1.86,4.38],[.05,1.54,5.05],[-.38,1.32,3.64],[.03,1.15,3.03],[.05,1.07,2.85],[.57,1.53,3.64],[.7,1.62,3.35],[.08,1.56,4.6],[.64,1.59,3.62],[-.18,1.15,4.1],[-.34,1.39,3.43],[.02,1.43,4.4],[.15,1.37,4.0]];
const maya=[3,0,1,1,3,5,2,3,2,3,1,4,2,3,2,3,3,1,4,0,4,4,4,3,1,6,1,9,9,9,9],dev=[1,1,0,1,7,3,4,0,3,3,1,2,2,3,3,2,3,0,1,1,1,3,3,7,7,7,7,8,6,6,8];
const mix=(a,b,q)=>a+(b-a)*q;
function frame(t){let i=phase.findLastIndex(p=>p.s<=t);i=Math.max(i,0);const age=t-phase[i].s,q=smooth(age/.69),prev=moves[Math.max(0,i-1)],m=moves[i],a=m.map((x,k)=>mix(prev[k],x,q));const zone=i<7||i>=19?0:i<16?8:16;const lastZone=i===7?0:i===16?8:i===19?16:zone;
 let base=mix(lastZone,zone,q),mx=base-.66,dx=base+.69;if(i<2)mx=base-.99+.39*Math.sin(t*1.05);if(i>=27)mx=mix(-.72,0,i===27?q:1);
 a[0]=base+(a[0]-base)*.19;
 const angleOf=k=>[-.45,.38,-.18,.45,-.38,.30][k%6], distOf=k=>[5.45,6.7,5.0,6.6,5.65,5.10][k%6];
 const orbit=mix(angleOf(Math.max(0,i-1)),angleOf(i),smooth(age/.53))+.10*Math.sin(t*1.02);
 const distance=mix(distOf(Math.max(0,i-1)),distOf(i),smooth(age/.5))+.21*Math.sin(t*1.42);
 const aimY=a[1]-.34+.06*Math.sin(t*1.47);
 const ca=[a[0]+Math.sin(orbit)*distance,aimY+1.02+.42*Math.sin(orbit*3),Math.cos(orbit)*distance],target=[a[0],aimY,.1];
 const bookHeld=i>=4&&i<9;const raise=bookHeld?.18*smooth((t-8.933)/.42):0;const bx=bookHeld?mx+.39:base+.04,by=bookHeld?.79+raise:.90,bz=bookHeld?.36:.55;
 const bookRotate=i===6?Math.PI*smooth(age/.52):i>=7||i<4?Math.PI:0;
 if(i===7||i===8)mx+=.33*Math.sin(t*1.6);if(i===11||i===12)dx+=.16*Math.sin(t*3); const actors=[['Maya',maya[i],mx,.02,i>=27?.65:.18],['Dev',dev[i],dx,.02,.02],['Ira',i%4===0?1:0,base+1.3+.45*Math.sin(t*.76),i>=7&&i<19?.02:.38,-2.33]];
 const token= i===10?0:i===11||i===12?1:i===14?2:i===15?3:i===17?4:i===18?5:i===30?6:-1;
 let tokenPos=[i<16?(i===14?mx:dx):base, i===30?2.28:.89, .65];
 if(i===30)tokenPos[0]=base+.0;
 tokenPos[1]-=.52*(1-smooth(age/.45));
 const leaves=Array.from({length:12},(_,k)=>[base+((t*.76+k*.95)%5.4)-2.7, .20+((4.4-(t*.38+k*.37)%4.4))*.6, -.90+(k%4)*.53]);
 return {i,ca,target,actors,token,tokenPos,leaves,book:[bx,by,bz,bookRotate],t};}
const frames=Array.from({length:1558},(_,i)=>{
  const entry=frame(i/30);
  return cinematic?cinemaFrame(entry,phase):entry;
});
if(cinematic && frames.some(f=>!Number.isFinite(f.focus)||f.actors.some(a=>a[1]<0||a[1]>=112)))throw Error('Invalid cinema frame');
fs.writeFileSync(path.join(out,'frame-plan.json'),JSON.stringify(frames));
fs.writeFileSync(path.join(out,'timeline.json'),JSON.stringify(phase.map((p,i)=>({...p,camera:cinematic?frames.find(f=>f.i===i).ca:moves[i],maya:poses[maya[i]],dev:poses[dev[i]],words:words.filter(w=>w.s>=p.s-.01&&w.s<=p.e+.01)})),null,2));
if(cinematic||process.argv.includes('--plan'))process.exit(0);
const W=Number(process.argv[2])||270,H=W*16/9;
const c=createCanvas(W,H),g=c.getContext('2d'),camera=new PerspectiveCamera(45,W/H,.02,100);
const corners=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const faces=[[0,3,2,1],[4,5,6,7],[3,7,6,2],[0,1,5,4],[0,4,7,3],[1,2,6,5]];
const shade=(hex,k)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k)).toString(16).padStart(2,'0')).join('');
for(const o of objects)o.colors=[.79,1,1.06,.7,.81,.91].map(k=>shade(o.c,k));
const pt=new Vector3();
function proj(x,y,z){pt.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);const d=-pt.z;pt.applyMatrix4(camera.projectionMatrix);return [(pt.x+1)*W/2,(1-pt.y)*H/2,d];}
function draw(f){camera.position.fromArray(f.ca);camera.lookAt(...f.target);camera.updateMatrixWorld();g.fillStyle='#b7ddd9';g.fillRect(0,0,W,H);const horizon=proj(f.target[0],0,-30)[1];g.fillStyle='#e8c89e';g.fillRect(0,horizon,W,H-horizon);const items=[];
 for(const o of objects){let {x,y,z}=o,angle=0;if(o.group.startsWith('leaf')){[x,y,z]=f.leaves[Number(o.group.slice(4))];angle=f.t*2+x;}
 if(o.group.startsWith('token')){if(Number(o.group.slice(5))!==f.token)continue;[x,y,z]=f.tokenPos;}
 if(o.group==='book'){if(f.i>=9&&f.i<19)continue;angle=f.book[3];const lx=x,ly=y;x=lx*Math.cos(angle)-ly*Math.sin(angle)+f.book[0];y=lx*Math.sin(angle)+ly*Math.cos(angle)+f.book[1];z+=f.book[2];if(f.i>=27){x+=.84;y+=.14};}
 if(o.group.startsWith('steam')){let j=Number(o.group.slice(5)),v=(f.t*.62+j/6)%1;y+=v*.9;x+=Math.sin(v*6+j)*.11;}
 if(o.name!=='terrace'&&o.w<15&&Math.abs(x-f.target[0])>10)continue;
 const v=corners.map(([a,b,e])=>proj(x+a*o.w/2*Math.cos(angle)-b*o.h/2*Math.sin(angle),y+a*o.w/2*Math.sin(angle)+b*o.h/2*Math.cos(angle),z+e*o.d/2));
 for(let j=0;j<6;j++){const poly=faces[j].map(k=>v[k]);if(poly.some(p=>p[2]<=.03))continue;if(poly.every(p=>p[0]<0)||poly.every(p=>p[0]>W)||poly.every(p=>p[1]<0)||poly.every(p=>p[1]>H))continue;
 const [a,b,d]=poly;if((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])>=0)continue;
 items.push({depth:poly.reduce((s,p)=>s+p[2],0)/4,poly,color:o.colors[j],label:j===1?o.label:null,angle,outline:o.name!=='terrace'&&!o.name.includes('seam')});}
 }
 for(const [n,i,x,y,z] of f.actors){const foot=proj(x,y,z),top=proj(x,y+2.27,z),h=foot[1]-top[1];items.push({depth:foot[2],actor:n,i,x:foot[0],y:foot[1],h});}
 items.sort((a,b)=>b.depth-a.depth);
 for(const v of items){if(v.actor){let w=v.h*410/750;g.drawImage(cards[v.actor][v.i],v.x-w/2,v.y-v.h,w,v.h);continue;}const p=v.poly;g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let k=1;k<4;k++)g.lineTo(p[k][0],p[k][1]);g.closePath();g.fillStyle=v.color;g.fill();if(v.outline){g.strokeStyle='#425750';g.lineWidth=W/450;g.stroke();}
 if(v.label){const x=p.reduce((s,a)=>s+a[0],0)/4,y=p.reduce((s,a)=>s+a[1],0)/4;const h=Math.hypot(p[0][0]-p[3][0],p[0][1]-p[3][1]);g.save();g.translate(x,y);g.rotate(Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]));g.fillStyle='#fff1cd';g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.max(2,h*(v.label==='VERSE'?.17:.55))+'px Arial';g.fillText(v.label,0,0);g.restore();}}
}
const mids=phase.map((p,i)=>Math.floor(((p.s+(phase[i+1]?.s??51.93))/2)*30));
fs.mkdirSync(path.join(raw,'midframes'),{recursive:true});
const target=path.join(raw, W===270?'visual-proxy-v3.mp4':'visual-'+W+'.mp4');
const enc=spawn('ffmpeg',['-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r','30','-i','-','-c:v','libx264','-preset','ultrafast','-crf','18','-pix_fmt','yuv420p',target],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<frames.length;i++){draw(frames[i]);if(W===270&&mids.includes(i))fs.writeFileSync(path.join(raw,'midframes',String(mids.indexOf(i)).padStart(2,'0')+'.jpg'),c.toBuffer('image/jpeg'));if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain');}
enc.stdin.end();const [status]=await once(enc,'exit');if(status)process.exit(status);
