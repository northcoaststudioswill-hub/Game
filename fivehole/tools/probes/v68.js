/* v0.68: offside, legs easing off, fight spacing, side colours, names by the ring, the overhead faceoff */
const {chromium}=require('playwright');const P=require('path');const GAME=process.env.GAME||'file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:480,height:300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1200);let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();S.life.games=1;/* (offside is off in your first game) */window.__hic=0;const t0=toast;toast=function(s,c){if(String(s).indexOf('HICCUP')>=0)__hic++;return t0(s,c)};startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
/* the faceoff camera starts from above */
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='faceoff'));i++)await p.clock.runFor(100);await p.clock.runFor(200);
const ey0=await p.evaluate(()=>RN.eye[1]);for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(50);await p.clock.runFor(900);const ey1=await p.evaluate(()=>RN.eye[1]);
chk('faceoff camera starts overhead and comes down',ey0>140&&ey1<ey0-30,[ey0|0,ey1|0]);
await p.clock.runFor(1500);
await p.evaluate(()=>{const G=GM,y=G.P[G.you];G.clock=999;window.__y=y;window.__m=G.P.find(q=>q.team===y.team&&q!==y);window.__o=G.P.find(q=>q.team!==y.team);aiStep=function(q){q.in.mx=q.in.mz=0};localInput=function(q){q.in.mx=q.in.mz=0};
 window.__park=()=>{for(const q of G.P){q.x=-tdir(q.team)*90+q.i*3;q.z=-60;q.vx=q.vz=0;q.st='skate'}}});
/* offside: a mate already over the line when I carry it in */
const d=await p.evaluate(()=>tdir(__y.team));
let r=await p.evaluate(()=>{__park();const d=tdir(__y.team),pk=GM.puck;__m.x=d*(BLX+15);__m.z=20;__y.x=d*(BLX-9);__y.z=0;__y.vx=d*60;__y.yaw=d*1.5708;Object.assign(pk,{own:__y,gown:null,x:__y.x+d*8,z:0,px:__y.x+d*8,vx:d*60,vz:0,y:0});localInput=function(q){q.in.mx=q===__y?1*0:0;q.in.mz=0};return 1});
for(let i=0;i<14&&(await p.evaluate(()=>GM.phase==='live'));i++){await p.evaluate(()=>{const d=tdir(__y.team);__y.vx=d*60;__m.x=d*(BLX+15);__m.vx=0});await p.clock.runFor(50)}
r=await p.evaluate(()=>({ph:GM.phase,n:GM.offs|0,fox:GM.fox,px:GM.puck.x}));chk('offside blows it dead',r.ph==='faceoff'&&r.n===1,r);chk('faceoff comes outside the line',Math.abs(r.fox-d*(await p.evaluate(()=>BLX-20)))<1,r.fox);
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(50);await p.clock.runFor(1800);
/* onside: nobody ahead, no whistle */
await p.evaluate(()=>{__park();const d=tdir(__y.team),pk=GM.puck;GM.phase='live';__y.x=d*(BLX-9);__y.z=0;__y.st='skate';Object.assign(pk,{own:__y,gown:null,x:__y.x+d*8,z:0,px:__y.x+d*8,vx:0,vz:0,y:0})});
for(let i=0;i<14;i++){await p.evaluate(()=>{const d=tdir(__y.team);__y.vx=d*60});await p.clock.runFor(50)}
r=await p.evaluate(()=>({ph:GM.phase,n:GM.offs|0,x:__y.x*tdir(__y.team)}));chk('onside plays on',r.ph==='live'&&r.n===1&&r.x>(await p.evaluate(()=>BLX)),r);
/* turned off in settings */
r=await p.evaluate(()=>{S.set.offs=0;const a=offsOn();S.set.offs=1;return[a,offsOn()]});chk('the setting turns it off',r[0]===false&&r[1]===true,r);
/* legs: the burst eases off */
r=await p.evaluate(()=>{__y.tbK=1;return 1});await p.evaluate(()=>{__park();__y.x=0;__y.z=0;__y.tbK=1;localInput=function(q){q.in.mx=q===__y?1:0;q.in.mz=0;q.in.turbo=false}});await p.clock.runFor(300);
r=await p.evaluate(()=>__y.tbK);chk('turbo speed bleeds off, not cut',r>.5&&r<.95,+r.toFixed(2));
/* side colours */
r=await p.evaluate(()=>[sideCol3(__y),sideCol3(__m),sideCol3(__o)]);chk('you gold, mates blue, them red',r[0][0]===1&&r[1][2]===1&&r[2][0]===1&&r[1][0]<.5&&r[2][2]<.5,r);
/* a fight keeps its distance */
await p.evaluate(()=>{__park();__y.x=-5;__y.z=0;__o.x=5;__o.z=0;__fh.auto();GM.phase='live';GM.fq={a:__y.i,b:__o.i};startFight()});let mn=99;for(let i=0;i<40;i++){await p.clock.runFor(120);const g=await p.evaluate(()=>{const F=GM.fight;if(!F)return 99;const a=GM.P[F.a],b=GM.P[F.b];if(a.st==='down'||b.st==='down'||F.act[0]==='grab'||F.act[1]==='grab'||F.act[0]==='thr'||F.act[1]==='thr')return 99;return Math.abs(a.x-b.x)});mn=Math.min(mn,g)}
chk('fighters never closer than arm room',mn>12.4,+mn.toFixed(1));
chk('no caught frame errors',await p.evaluate(()=>__hic===0&&(S.errs||[]).length===0),await p.evaluate(()=>(S.errs||[]).map(e=>e.m)));
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
