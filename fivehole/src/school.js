/* =====================================================================
   FIVE HOLE — STICK SCHOOL. Big Merv walks you through the sticks, one
   thing at a time, on the Pond. Each lesson shows the motion on a little
   stick diagram, with your own thumb drawn on top of it, and waits until
   you have actually done it. Built on the drill machinery (mode 'dr',
   drill 'school'): Merv is your linemate, one of theirs stands around
   being checked, and there is a sleepy goalie for the last lesson.
   ===================================================================== */
const SCHOOL={id:'school',n:'STICK SCHOOL',time:0,medals:[1,1,1],pay:[0,0],unit:'LESSONS',merv:1,foes:1,goalie:1,d:'Big Merv shows you the sticks, one thing at a time.',tip:''};
/* ghost paths for the diagram: points in stick space (x right, y down), looped */
const GHOST={still:[[0,0]],side:[[-.9,0],[.9,0]],up:[[0,0],[0,0],[0,-1],[0,0]],slap:[[0,0],[0,.95],[0,.95],[0,-1],[0,0]],wrist:[[0,0],[0,.95],[.8,.5],[.9,0],[0,-1],[0,0]],
 deke:[[0,0],[0,0],[.95,0],[.95,0],[0,0]],check:[[0,0],[0,0],[0,-1],[0,0]],left:[[0,0],[.3,-.95],[.95,-.3],[.3,.9],[-.9,.3]]};
/* a lesson: what it is called, what to do (two sticks / buttons), which diagram, how many times, and whether it is in this scheme */
function schoolLessons(){const two=twoStick(),T=IN.touch;return[
 {k:'skate',n:'SKATE',d:T?'LEFT STICK: SKATE INTO THE GLOWING RING.':KP('WASD: SKATE INTO THE GLOWING RING.','LEFT STICK: SKATE INTO THE GLOWING RING.'),g:'left',st:'L',need:3},
 {k:'turbo',n:'TURBO',d:T?'HOLD TURBO WHILE YOU SKATE. FEEL IT GO.':KP('HOLD SHIFT WHILE YOU SKATE. FEEL IT GO.','CLICK AND HOLD THE LEFT STICK WHILE YOU SKATE. FEEL IT GO.'),g:'left',st:'L',need:1,bt:'TURBO'},
 two&&{k:'hands',n:'STICKHANDLE',d:T?'RIGHT STICK LEFT, THEN RIGHT. THE PUCK GOES WHERE YOUR STICK GOES.':KP('LEFT ARROW, THEN RIGHT ARROW. THE PUCK GOES WHERE YOUR STICK GOES.','RIGHT STICK LEFT, THEN RIGHT. THE PUCK GOES WHERE YOUR STICK GOES.'),g:'side',need:4},
 two&&{k:'SNAP',n:'SNAP SHOT',d:T?'FLICK THE RIGHT STICK STRAIGHT UP. QUICK, LIKE A SNEEZE.':KP('TAP THE UP ARROW. QUICK.','FLICK THE RIGHT STICK STRAIGHT UP. QUICK.'),g:'up',need:1},
 two&&{k:'SLAP',n:'SLAP SHOT',d:T?'PULL THE RIGHT STICK DOWN, HOLD IT, THEN PUSH IT STRAIGHT UP.':KP('HOLD DOWN ARROW, THEN UP ARROW.','PULL THE RIGHT STICK DOWN, HOLD IT, THEN PUSH IT STRAIGHT UP.'),g:'slap',need:1},
 two&&{k:'WRIST',n:'WRIST SHOT',d:T?'FROM A SIDE, ROUND TO THE TOP. HOLD IT AT THE SIDE FIRST FOR MORE.':KP('A SIDE, THEN UP, ON THE ARROWS.','RIGHT STICK TO A SIDE, ROUND TO THE TOP. HOLD IT AT THE SIDE FIRST FOR MORE.'),g:'wrist',need:1},
 !two&&{k:'shot',n:'SHOOT',d:T?'HOLD SHOOT, THEN LET GO. LONGER IS HARDER.':KP('HOLD J, THEN LET GO. LONGER IS HARDER.','HOLD X, THEN LET GO. LONGER IS HARDER.'),g:'still',need:2,bt:'SHOOT'},
 {k:'deke',n:'DEKE',d:two?(T?'TOE DRAG: RIGHT STICK TO A SIDE, THEN PULL IT BACK.':KP('HOLD L, THEN AN ARROW TO A SIDE.','TOE DRAG: RIGHT STICK TO A SIDE, THEN PULL IT BACK.')):(T?'SWIPE ACROSS SHOOT, ◀ OR ▶. THAT IS A DEKE.':KP('PRESS L WITH THE PUCK.','PRESS B WITH THE PUCK.')),g:two?'deke':'still',need:1,bt:T?(two?'':'SHOOT'):'DEKE'},
 {k:'pass',n:'PASS',d:T?'TAP PASS. MERV IS OPEN. HE GIVES IT BACK.':KP('PRESS K. MERV IS OPEN. HE GIVES IT BACK.',two?'PRESS RT. MERV IS OPEN. HE GIVES IT BACK.':'PRESS A. MERV IS OPEN. HE GIVES IT BACK.'),g:'still',need:2,bt:'PASS'},
 {k:'check',n:'BODY CHECK',d:two?(T?'THEY HAVE THE PUCK. SKATE UP AND FLICK THE RIGHT STICK AT THEM.':KP('THEY HAVE THE PUCK. SKATE UP AND HIT THE ARROW TOWARD THEM.','THEY HAVE THE PUCK. SKATE UP AND FLICK THE RIGHT STICK AT THEM.')):(T?'THEY HAVE THE PUCK. SKATE UP AND TAP CHECK.':KP('THEY HAVE THE PUCK. SKATE UP AND PRESS L.','THEY HAVE THE PUCK. SKATE UP AND PRESS B.')),g:two?'check':'still',need:1},
 {k:'score',n:'BEAT THE GOALIE',d:'EVERYTHING AT ONCE. SCORE ONE. HE IS MOSTLY ASLEEP.',g:two?'up':'still',need:1}].filter(Boolean)}
const MERVSAY={hi:['HELLO, SMALL ONE. STICK SCHOOL. I WILL TRY TO STAY AWAKE.'],ok:['GOOD. ...WARM.','YES. LIKE THAT.','HM. NOT BAD, SMALL ONE.','THE ICE APPROVES.','I SAW THAT. MOSTLY.'],
 wrong:['THAT WAS A {K}. CLOSE. AGAIN.','A {K}. NICE. NOT THE ONE. AGAIN.'],bye:['YOU ARE SCHOOLED, SMALL ONE. NOW, NAPS.']};
const RINGS=[[30,26],[-36,-22],[46,-30]];
const mervOf=G=>G.P.find(p=>p.feeder===4),dummyOf=G=>G.P.find(p=>p.feeder===3);
function mervSay(k,K){const m=mervOf(GM),s=pick(MERVSAY[k]).replace('{K}',K||'');GM.dr.say=s;GM.dr.sayT=GM.t;if(m)sayP(m,s)}
function schoolSetup(G,dr,y){dr.L=schoolLessons();dr.li=0;dr.cnt=0;dr.lt=0;dr.sk=-1;dr.lsh=0;dr.ph=0;dr.h0=0;G.gkq=[.35,.2];
 const m=G.P.find(p=>p!==y&&p.team===y.team);if(m){m.feeder=4;m.x=40;m.z=-44}const d=G.P.find(p=>p.team!==y.team);if(d){d.feeder=3;d.x=70;d.z=34}
 y.x=-20;y.z=0;y.yaw=1.5708;drillGive(y);mervSay('hi')}
/* Merv: drifts to his spot, takes a pass, gives it back after a beat */
function schoolAI(p,I){const G=GM,pk=G.puck,y=G.P[G.you],dr=G.dr;I.turbo=false;I.bHeld=false;I.mx=I.mz=0;
 if(p.feeder===4){const tx=y?clamp(y.x+20,-60,90):40,tz=-44,dx=tx-p.x,dz=tz-p.z,l=hyp(dx,dz);if(l>6){I.mx=dx/l*.6;I.mz=dz/l*.6}
  if(pk.own===p){p.ai.fd=(p.ai.fd||0)+DT;if(p.ai.fd>.8&&y){p.passTo=y;I.a=true;p.ai.fd=0}}else p.ai.fd=0;return}
 /* the one standing around: still, unless it is the checking lesson, when they wander slowly with the puck */
 const L=dr.L&&dr.L[dr.li];if(L&&L.k==='check'&&pk.own===p){const a=G.t*.6;I.mx=Math.cos(a)*.25;I.mz=Math.sin(a)*.25}}
function schoolNext(){const G=GM,dr=G.dr;fxs('pass');dr.li++;dr.cnt=0;dr.lt=0;dr.ph=0;dr.lsh=0;dr.h0=G.P[G.you]?G.P[G.you].stats.h|0:0;mervSay('ok');life('lessons');
 if(dr.li>=dr.L.length){dr.done=true;dr.score=dr.L.length;dr.medal=3;G.phase='over';G.pt=0;G.over={win:0};fxs('horn');call('GRADUATED','STICK SCHOOL','#ffd94d',1);mervSay('bye');for(const p of G.P){if(!p.goalie){p.st='celeb';p.t=0}}return}
 /* a stick lesson starts square to the screen and stopped, so left on the stick is left on the blade (the ice glides now) */
 {const L=dr.L[dr.li],y=G.P[G.you];if(y&&L&&L.k!=='skate'&&L.k!=='turbo'){const f=camFwd();y.yaw=Math.atan2(f[0],f[1]);y.vx*=.15;y.vz*=.15;y.hst=0;if(Math.abs(y.x)>RX-30)y.x=sgn(y.x)*(RX-30);if(Math.abs(y.z)>RZ-24)y.z=sgn(y.z)*(RZ-24)}}
 const L=dr.L[dr.li];call(L.n,'LESSON '+(dr.li+1)+' OF '+dr.L.length,'#7de3ff',1);
 const y=G.P[G.you];if(L.k==='check'){const d=dummyOf(G);if(d){d.x=y.x+46;d.z=clamp(y.z+10,-50,50);drillGive(d)}}
 else if(L.k!=='skate'&&L.k!=='turbo'&&GM.puck.own!==y)drillGive(y);
 if(L.k==='score'||/SNAP|SLAP|WRIST|shot/.test(L.k)){if(y.x<10){y.x=40;y.z=0;y.vx=y.vz=0}}}
function schoolStep(dt){const G=GM,dr=G.dr,pk=G.puck,y=G.P[G.you];if(!y||dr.done)return;const L=dr.L[dr.li];dr.lt+=dt;dr.t+=dt;
 const has=pk.own===y,sp=hyp(y.vx,y.vz);
 /* stick lessons are stood still and square to the screen: off the left stick, Merv settles you there */
 if(L.k!=='skate'&&L.k!=='turbo'&&L.k!=='check'&&L.k!=='score'&&y.in&&hyp(y.in.mx,y.in.mz)<.2&&y.st==='skate'){const f=camFwd(),dt=DT;y.yaw+=clamp(wrapA(Math.atan2(f[0],f[1])-y.yaw),-5*dt,5*dt);y.vx*=1-3*dt;y.vz*=1-3*dt}
 if(L.k==='skate'){const r=RINGS[dr.cnt%RINGS.length];if(hyp(y.x-r[0],y.z-r[1])<10){dr.cnt++;fxs('pass');call('RING '+dr.cnt+' OF '+L.need,'','#58d078')}}
 else if(L.k==='turbo'){if(IN.cur.dash&&hyp(IN.mx,IN.my)>.4&&sp>30)dr.ph+=dt;if(dr.ph>=1.1){dr.cnt=1;dr.ph=0}}
 else if(L.k==='hands'){const s=y.sh||0;if(has&&Math.abs(s)>.55&&sgn(s)!==dr.lsh){if(dr.lsh)dr.cnt++;dr.lsh=sgn(s)}}
 else if(L.k==='deke'){if(has&&['deke','toe','btl','spin','laxup'].includes(y.st)&&dr.ph===0){dr.cnt++;dr.ph=1}else if(y.st==='skate')dr.ph=0}
 else if(L.k==='pass'){const m=mervOf(G);if(pk.own===m&&dr.lo!==m&&pk.last===y){dr.cnt++;call('PASS '+dr.cnt+' OF '+L.need,'','#58d078')}}
 else if(L.k==='check'){if((y.stats.h|0)>dr.h0)dr.cnt=1}
 /* shots: any new shot by you, checked against the kind this lesson wants */
 if(pk.shooter===y&&pk.sT!==dr.sk&&pk.sT>0){dr.sk=pk.sT;const k=pk.sk;if(L.k==='shot')dr.cnt++;else if(/^(SNAP|SLAP|WRIST)$/.test(L.k)){if(k===L.k)dr.cnt++;else mervSay('wrong',k)}}
 dr.lo=pk.own;
 if(dr.cnt>=L.need){schoolNext();return}
 /* the puck comes back: to you, or to them for the checking lesson */
 const to=L.k==='check'?dummyOf(G):y;
 if(pk.gown||(!pk.own&&!pk.to))dr.loose+=dt;else if(pk.own&&pk.own!==y&&pk.own!==mervOf(G)&&pk.own!==to)dr.loose+=dt;else dr.loose=0;
 if(to&&(dr.loose>(pk.gown?.5:1.2)||Math.abs(pk.x)>GX+2)){if(L.k==='check'){to.x=clamp(y.x+40,-90,90);to.z=clamp(y.z,-50,50)}drillGive(to);dr.loose=0}}
function schoolGoal(team){const G=GM,dr=G.dr,y=G.P[G.you],L=dr.L[dr.li];G.cheer=1;fxs('horn');
 if(team===0&&L&&L.k==='score'){dr.cnt++;G.shake=.3}else if(team===0)call('GOAL','NOT THE LESSON, BUT GOOD','#58d078');
 if(!dr.done)drillGive(L&&L.k==='check'?(dummyOf(G)||y):y)}
function skipLesson(){const G=GM,dr=G.dr;if(!dr||dr.done||G.phase!=='live')return;sfx('ok');dr.skipped=(dr.skipped|0)+1;schoolNext()}
/* the stick diagram: the ghost does the motion, your thumb is the pink dot */
function stickDiagram(cx,cy,R,g,lab,left){const P=GHOST[g]||GHOST.still,n=P.length,u=(time*(g==='side'?.9:.75))%1,f=u*(n>1?n-1:0),i=Math.floor(f),a=P[i],b=P[Math.min(n-1,i+1)],k=f-i,gx=a[0]+(b[0]-a[0])*k,gy=a[1]+(b[1]-a[1])*k;
 hx.globalAlpha=.88;hx.fillStyle='rgba(12,8,20,.75)';hx.beginPath();hx.arc(cx,cy,R+5,0,6.2832);hx.fill();hx.strokeStyle=left?'rgba(255,217,77,.6)':'rgba(248,120,168,.7)';hx.lineWidth=1.5;hx.beginPath();hx.arc(cx,cy,R,0,6.2832);hx.stroke();
 if(n>1){hx.strokeStyle='rgba(125,227,255,.35)';hx.lineWidth=2;hx.beginPath();P.forEach((q,j)=>{const x=cx+q[0]*R*.82,y=cy+q[1]*R*.82;if(j)hx.lineTo(x,y);else hx.moveTo(x,y)});hx.stroke()}
 hx.fillStyle='rgba(125,227,255,.85)';hx.beginPath();hx.arc(cx+gx*R*.82,cy+gy*R*.82,R*.2,0,6.2832);hx.fill();
 const mx=left?IN.mx:IN.rx,my=left?IN.my:IN.ry;hx.fillStyle=left?'#ffd94d':'#f878a8';hx.strokeStyle='#120a18';hx.lineWidth=1.5;hx.beginPath();hx.arc(cx+(mx||0)*R*.82,cy+(my||0)*R*.82,R*.22,0,6.2832);hx.fill();hx.stroke();hx.globalAlpha=1;
 ctext(lab,cy+R+8,1,'#d8d4e6',undefined,cx)}
function schoolHud(){const G=GM,dr=G.dr;if(!dr.set||!dr.L)return;const L=dr.L[Math.min(dr.li,dr.L.length-1)],w=Math.min(VW-12,330),x=(VW-w)/2,y0=5;
 panel(x,y0,w,50,'rgba(20,14,34,.92)','#7de3ff');text('STICK SCHOOL · LESSON '+Math.min(dr.li+1,dr.L.length)+' OF '+dr.L.length,x+7,y0+4,1,'#7de3ff');
 fitText(L.n,x+7,y0+14,3,w-90,'#fff');const lines=wrapPx(L.d,w-14,1);lines.slice(0,2).forEach((s,i)=>text(s,x+7,y0+31+i*9,1,'#ffe9a0'));
 for(let i=0;i<L.need;i++)r(i<dr.cnt?'#58d078':'#3a3050',x+w-12-(L.need-i)*12,y0+6,9,9);
 /* the diagram sits mid-right, out of the way of the skater */
 const R=portrait?26:22,cx=R+16,cy=VH*(portrait?.5:.46);const lft=L.st==='L';stickDiagram(cx,cy,R,L.g,lft?'LEFT STICK':twoStick()?'RIGHT STICK':'',lft);
 if(L.bt){const on=L.bt==='TURBO'?IN.cur.dash:L.bt==='DEKE'?IN.cur.sp:L.bt==='PASS'?IN.cur.a:IN.cur.b;panel(cx-26,cy+R+18,52,14,on?'#58d078':'#3a2a68','#ffd94d');ctext(L.bt,cy+R+21,1,'#fff',null,cx)}
 if(dr.lt>20&&!dr.done){const bw=64,bx=x+w-bw,by=y0+56;button('SKIP ›',bx,by,bw,16,skipLesson,'#3a2a68')}}
function schoolDraw(){const G=GM,dr=G.dr;if(!dr.L||dr.done)return;const L=dr.L[dr.li];
 if(L.k==='skate'){const q=RINGS[dr.cnt%RINGS.length],rr=10+Math.sin(time*6);mPush();mT(q[0],.32,q[1]);mS(rr,1,rr);draw(MESH.ring,{c:[1,.85,.2],unlit:true});mPop();sprite(q[0],6,q[1],22,[1,.85,.3],.5,true)}
 if(L.k==='pass'){const m=mervOf(G);if(m)sprite(m.x,14,m.z,12+Math.sin(time*6),[.35,1,.5],.55,true)}
 if(L.k==='check'){const d=dummyOf(G);if(d)sprite(d.x,14,d.z,12+Math.sin(time*6),[1,.4,.4],.55,true)}}
function schoolResult(G,L){const dr=G.dr,first=!S.school,n=dr.li,skip=dr.skipped|0;let hc=first?200:20;
 L.push(['STICK SCHOOL',n+' LESSONS'+(skip?' · '+skip+' SKIPPED':''),'#7de3ff'],[first?'FIRST TIME THROUGH':'THE WORK','+'+hc+' HC',first?'#58d078':undefined]);
 if(dr.done){S.school=1;if(!skip)L.push(['NOTHING SKIPPED','MERV IS IMPRESSED. HE IS ALSO ASLEEP.','#ffd94d'])}
 return{hc,rep:5,title:dr.done?'STICK SCHOOL · GRADUATED':'STICK SCHOOL'}}
const startSchool=()=>{closeAll();startGame({mode:'dr',drill:'school',tier:0})};
