const ink = '#312235';
const CUT = {
  maya: { skin:'#c8896f', light:'#e9a989', shade:'#955967', hair:'#2f2544', streak:'#66506b',
    shirt:'#ab676e', cuff:'#d79986', dark:'#743f59', eyes:'#513444' },
  leah:{ skin:'#dba278', light:'#f3c190', shade:'#a66d64', hair:'#47343f', streak:'#886461',
    shirt:'#4c827b', cuff:'#8fb3a2', dark:'#36595b', eyes:'#4b3b39' },
};

function shape(g,d,fill,stroke = null,width = 3) {
  const silhouette = new Path2D(d);
  if (fill) {
    g.fillStyle = fill;
    g.fill(silhouette);
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.stroke(silhouette);
  }
}

function ellipse(g,x,y,rx,ry,fill,rotation = 0) {
  g.beginPath(); g.ellipse(x,y,rx,ry,rotation,0,Math.PI*2); g.fillStyle=fill; g.fill();
}

function arm(g,x,y,ex,ey,hx,hy,c) {
  const limb = new Path2D(`M${x} ${y} Q${ex} ${ey} ${ex} ${ey+12} Q${ex} ${ey+23} ${hx} ${hy}`);
  g.strokeStyle=ink; g.lineWidth=38; g.stroke(limb);
  g.strokeStyle=c.shirt; g.lineWidth=32; g.stroke(limb);
  ellipse(g,hx,hy,17,12,ink,-.21);
  ellipse(g,hx,hy-2,14,9,c.skin,-.21);
  shape(g,`M${hx-5} ${hy-4} q9 -4 14 -1`,null,c.light,1.5);
}

export function drawDinnerCharacter(g,t,{mood,pose,action,leah}) {
  const c = leah ? CUT.leah : CUT.maya;
  const focused = mood==='worried';
  const warm = mood==='warm';
  const body = Math.sin(t*1.77)*2.1;
  const phase = t*6+Number(leah)*2;
  g.clearRect(0,0,g.canvas.width,g.canvas.height);
  g.save();
  g.translate(150,230+body);
  g.scale(leah ? -.87 : .91,.94);
  g.lineCap='round'; g.lineJoin='round';

  shape(g,'M-78 23 Q-109-26-90-106 Q-91-169-28-183 Q18-207 68-177 Q98-163 108-100 Q121-6 82 46 L22 48 L-41 45Z',c.hair,ink,4);
  shape(g,'M-59 126 Q-65 159-57 224 L-38 278 18 272 11 168 33 176 46 284 95 284 92 208 69 125Z','#343044',ink,5);
  shape(g,'M-48 146 Q-56 170-51 205 M52 156 Q68 184 67 224',null,'#5d4a65',3);
  shape(g,'M-27-6 Q-25 20-44 29 L-29 62 42 52 37 25 Q22 18 24-18Z',c.skin,ink,4);
  shape(g,'M-25-2 Q-8 16 22 8 L23-15 L-23-17Z',c.shade);
  shape(g,'M-35 22 Q-21 62 23 48 Q33 41 38 21 Q65 24 80 45 Q98 84 84 124 L72 168 Q28 191-58 176 L-72 125 Q-98 85-81 48 Q-64 33-35 22Z',c.shirt,ink,5);
  shape(g,'M-74 55 Q-61 37-41 31 Q-18 75 27 57 Q40 49 48 29 L53 32 Q38 69 8 73 Q-25 74-48 41Z',c.cuff);
  shape(g,'M-72 81 Q-63 127-54 137 Q-7 159 78 143 L73 167 Q24 188-58 175 Q-72 135-72 81Z',c.dark);
  shape(g,'M-52 155 Q-32 160-17 159 M39 164 L66 156 M36 94 Q49 98 61 90',null,c.cuff,2.1);
  arm(g,-73,65,-106,113,-63+action*16,141-action*56,c);
  const reaching = pose==='phone';
  arm(g,77,65,110,102,reaching ? 145+Math.sin(phase)*4 : 90-action*62,
    reaching ? 112+Math.sin(phase)*5 : 146-action*121,c);
  if (action>.05) {
    shape(g,`M${87-action*62} ${147-action*121} L${84-action*66} ${116-action*145}`,null,'#d7c4ba',3.4);
  }

  g.save();
  g.translate(3,-7+(focused ? 9 : 0));
  g.rotate((focused ? -.056 : warm ? .043 : -.015)+Math.sin(t*.95)*.021);
  shape(g,'M-64-115 Q-60-160-12-170 Q49-177 69-134 Q86-103 72-56 Q66-28 44-12 Q30 4 11 1 Q-16-1-41-22 Q-62-40-69-66 Q-84-60-89-75 Q-94-98-72-93Z',c.skin,ink,4);
  shape(g,'M-70-87 Q-59-115-59-131 Q-42-163-8-164 Q27-166 53-145 Q66-129 65-107 Q64-92 52-88 Q61-70 55-58 Q38-27 15-18 Q-12-18-48-33 Q-63-52-70-87Z',c.light);
  shape(g,'M61-77 Q65-47 44-20 Q30-3 12-3 Q-9-4-28-18 Q-5-12 9-17 Q45-28 61-77Z',c.shade);
  shape(g,'M-77-84 Q-89-111-80-136 Q-74-162-46-178 Q7-208 57-173 Q83-156 86-115 Q87-93 77-73 Q76-122 38-139 Q8-150 0-162 Q-13-131-35-111 Q-55-94-76-90Z',c.hair,ink,4);
  shape(g,'M-73-111 Q-61-151-19-165 M-57-122 Q-30-134-13-158 M11-170 Q31-151 52-147 Q75-135 79-114',null,c.streak,2.2);
  shape(g,'M-83-46 Q-89-14-71 15 Q-72-26-65-51',c.hair);
  ellipse(g,-77,-59,5,6,'#eeac78');
  ellipse(g,-75,-54,2,2,'#fff0a8');

  const blink = (t+.27+Number(leah)*.89)%3.12 < .14;
  for (const ex of [-35,35]) {
    const lift = focused ? (ex<0 ? 6 : -4) : warm ? -3 : 0;
    shape(g,`M${ex-17} ${-105+lift} q14 ${focused && ex<0 ? -6 : -8} 29 1`,null,c.hair,4);
    if (blink) {
      shape(g,`M${ex-12} -81 q11 5 23 0`,null,ink,2.8);
    } else {
      shape(g,`M${ex-13} -80 q8 -10 25 -1 q-9 9 -25 1Z`,'#fff0df',c.shade,1.4);
      ellipse(g,ex+(focused ? 4 : 1),-81,4.9,5.5,c.eyes);
      ellipse(g,ex+(focused ? 5 : 2),-83,1.2,1.4,'#fff8d9');
      shape(g,`M${ex-13} -81 q12 -9 25 0`,null,ink,1.8);
    }
    ellipse(g,ex+(ex<0?-12:10),-64,10,4,'#d48176',-.2);
  }
  shape(g,'M4-77 Q9-68 13-61 Q10-56 3-58 M-5-61 L-2-58',null,c.shade,2);
  if (warm && leah && Math.sin(phase*1.5)>.2) {
    shape(g,'M-10-42 Q5-35 27-45 Q23-28 10-28 Q-2-29-10-42Z',ink);
    shape(g,'M-7-41 Q8-38 22-43 Q20-36 10-35 Q0-35-7-41Z','#fce4c5');
  } else {
    shape(g,warm ? 'M-11-43 Q6-33 24-45' : focused ? 'M-8-42 Q4-48 22-44' : 'M-7-43 Q7-39 23-43',null,ink,2.8);
  }
  shape(g,'M1-32 Q7-29 14-34',null,c.shade,1.6);
  if (leah) {
    for (const x of [-35,35]) {
      g.beginPath(); g.ellipse(x,-80,25,17,0,0,Math.PI*2); g.strokeStyle=ink; g.lineWidth=3.3; g.stroke();
    }
    shape(g,'M-10-82 Q0-87 10-82 M-60-85 L-76-91',null,ink,3);
  }
  g.restore();
  g.restore();
}
