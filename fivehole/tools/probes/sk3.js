const __P=require('path'),GAME='file://'+__P.resolve(process.env.GAME||__P.resolve(__dirname,'../../index.html')),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.34 skating feel and dekes, measured: weight in starts and turns, the LT strafe's momentum, pivots into and out of it
// (through the real pad), short stops, toe drags (double, the burst out, wrong-footing), and braced bodies in collisions.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:360,height:300}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.addInitScript(()=>{const gp={connected:true,id:'Xbox Wireless Controller',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];window.__gp=gp});
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;__fh.S.set.line=0;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
await p.evaluate(()=>{window.stickWorld=()=>[IN.mx,IN.my];window.__po=-400;window.pin=()=>{const G=GM,y=G.P[G.you],pk=G.puck;if(!window.__keep){pk.own=null;pk.x=y.x+window.__po;pk.z=0;pk.vx=pk.vz=0}
 for(const q of G.P)if(q!==y&&!q.__stay){q.x=-300;q.z=q.i*20;q.vx=q.vz=0;q.st='skate'}G.phase='live'}});
const pad=(o)=>p.evaluate(o=>{const g=__gp;g.axes=[o.lx||0,o.ly||0,0,0];for(const [k,i] of[['lt',6],['ls',10],['a',0]]){const on=!!o[k];g.buttons[i].pressed=on;g.buttons[i].value=on?1:0}},o);
const frame=async(n=1)=>{for(let i=0;i<n;i++){await p.evaluate(()=>pin());await p.clock.runFor(1000/60)}};
const place=(o)=>p.evaluate(o=>{const y=GM.P[GM.you];y.x=o.x||0;y.z=o.z||0;y.vx=o.vx||0;y.vz=o.vz||0;y.yaw=o.yaw===undefined?1.5708:o.yaw;y.st='skate';y.t=0;y.stam=o.stam===undefined?100:o.stam;y.hst=0;y.sf0=0;window.__po=o.px===undefined?-400:o.px;pin()},o);
const st=()=>p.evaluate(()=>{const y=GM.P[GM.you];return{sp:+Math.hypot(y.vx,y.vz).toFixed(1),vx:+y.vx.toFixed(1),vz:+y.vz.toFixed(1),yaw:+y.yaw.toFixed(2),hst:y.hst>0?1:0,mv:y.mvShowT>0?y.mvName:''}});
const R={};
await place({});await pad({lx:1});await frame(20);const X=(await st()).vx>0?1:-1;await pad({});
// 1. weight: time to 62 from a standstill (the physics stepped directly, 1/60 s), light vs heavy body, fresh vs tired legs
R.to62=await p.evaluate(()=>{const y=GM.P[GM.you],o={};for(const [n,c,st] of[['light',20,100],['heavy',95,100],['fresh',55,100],['tired',55,5]]){y.attr.chk=c;y.vx=y.vz=0;y.st='skate';y.stam=st;const I={mx:1,mz:0};let i=0;
 for(;i<120&&Math.hypot(y.vx,y.vz)<62;i++){skatePhys(y,I,maxSpd(y),1/60);y.stam=st}o[n]=+(i/60).toFixed(2)}y.attr.chk=55;y.stam=100;return o});
// 2. strafe: puck behind at -x so you face it; push across (z), then flip: time to come back through zero to -20
await place({x:0,yaw:-1.5708,px:-200});await pad({ly:X,lt:1});await frame(40);const a=await st();R.strafeAcross=a.sp;
await pad({ly:-X,lt:1});let n=0,vz0=Math.sign(a.vz);while(n<120){await frame(1);n++;const s=await st();if(s.vz*vz0<-20)break}R.strafeFlip=+(n/60).toFixed(2);
// backward vs forward top speed in the strafe (facing -x): back = +x
await place({x:0,yaw:-1.5708,px:-200});await pad({lx:X,lt:1});await frame(60);R.strafeBack=(await st()).sp;
await place({x:100,yaw:-1.5708,px:-300});await pad({lx:-X,lt:1});await frame(60);R.strafeFwd=(await st()).sp;
// 3. pivots through the pad. Skating hard at +x, puck behind: press LT -> face it (mohawk). Time to turn 150 deg, speed kept
await pad({});await place({x:-150,vx:70,yaw:1.5708,px:-300});await pad({lx:X});await frame(4);await pad({lx:X,lt:1});
{let n=0,s0=await st(),s;while(n<60){await frame(1);n++;s=await st();if(Math.abs(Math.atan2(Math.sin(s.yaw+1.5708),Math.cos(s.yaw+1.5708)))<.45)break}R.pivotIn={secs:+(n/60).toFixed(2),sp0:s0.sp,sp:s.sp,shown:s.mv}}
// skating backwards in the strafe, let go of LT -> open up to face the way you're going
await pad({lx:X,lt:1});await frame(30);{let n=0,s0=await st(),s;await pad({lx:X});while(n<60){await frame(1);n++;s=await st();if(Math.abs(Math.atan2(Math.sin(s.yaw-1.5708),Math.cos(s.yaw-1.5708)))<.45)break}R.pivotOut={secs:+(n/60).toFixed(2),sp0:s0.sp,sp:s.sp,shown:s.mv}}
// 4. stops: hard reverse at 70 = hockey stop; at 25 = the short stop
for(const v of[70,25]){await pad({});await place({x:-150,vx:v*X,yaw:1.5708});await pad({lx:-X});let n=0,stop=0;while(n<60){await frame(1);n++;const s=await st();if(s.hst)stop=1;if(s.vx*X<-5)break}R['reverse'+v]={stop,secs:+(n/60).toFixed(2)}}
await pad({});
// 5. toe drags: a defender in front, many tries; double toe drag; the burst out
R.toe=await p.evaluate(()=>{const G=GM,y=G.P[G.you],q=G.P.find(o=>o.team!==y.team),pk=G.puck;let beat=0,dbl=0,burst=[],N=60;window.__keep=1;q.__stay=1;
 for(let i=0;i<N;i++){y.x=0;y.z=0;y.yaw=1.5708;y.vx=30;y.vz=0;y.st='skate';y.t=0;y.cdM=0;y.dbl=0;pk.own=y;pk.x=7;pk.z=0;q.x=20;q.z=0;q.vx=q.vz=0;q.st='skate';q.cdP=0;q.beatT=-9;
  startMove(y,'toe',1);if(q.beatT===G.t)beat++;y.t=.3;if(startMove(y,'toe',1)&&y.dk===-1)dbl++;
  y.st='toe';y.t=.43;const v0=y.vx;y.in.mx=y.in.mz=0;stepSkater(y,1/60);burst.push(+(y.vx-v0).toFixed(1))}
 window.__keep=0;q.__stay=0;return{beatPct:Math.round(beat/N*100),doubles:dbl+'/'+N,burstAvg:+(burst.reduce((a,b)=>a+b,0)/N).toFixed(1)}});
// 6. collisions: same hit into a defender, squared up in the strafe vs turned away
R.hits=await p.evaluate(()=>{const G=GM,a=G.P.find(o=>o.team===0&&o.i!==G.you),b=G.P.find(o=>o.team===1);const out={};
 for(const [nm,strafe,yaw] of[['braced',1,-1.5708],['open',0,-1.5708],['turned',0,1.5708]]){let down=0,stag=0,none=0,N=300;
  for(let i=0;i<N;i++){a.x=0;a.z=0;b.x=8;b.z=0;a.vx=80;a.vz=0;b.vx=0;b.vz=0;b.yaw=yaw;a.yaw=1.5708;a.st=b.st='skate';a.bumpT=b.bumpT=-9;b.in.strafe=!!strafe;b.in.protect=false;a.box=b.box=0;
   bump(a,b,80,0);if(b.st==='down')down++;else if(b.st==='stag')stag++;else none++;b.in.strafe=false}
  out[nm]={down,stag,none}}return out});
for(const k in R)console.log(k.padEnd(14),JSON.stringify(R[k]));
console.log(errs.join('\n')||'no errors');await b.close()})();
