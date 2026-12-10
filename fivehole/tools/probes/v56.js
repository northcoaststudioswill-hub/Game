/* v0.56 the idea cards: one check per feature, plus a picture of each (OUT/v56_<name>.png) */
const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:640,height:400}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
const R={};const ok=(k,v)=>{R[k]=v;console.log((v.pass?'PASS ':'FAIL ')+k,JSON.stringify(v))};
const shot=async n=>p.screenshot({path:OUT+'/v56_'+n+'.png'});
const start=async o=>{await p.evaluate(o=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame(o)},o);
 for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(100)};
const cam=async(e,l)=>p.evaluate(([e,l])=>{window.__cam=[e,l];if(!window.__mc)window.__mc=matchCam;matchCam=function(){if(window.__cam)setCam(window.__cam[0],window.__cam[1],.6);else window.__mc()}},[e,l]);
const nocam=async()=>p.evaluate(()=>{window.__cam=null});
await start({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});
/* 1 skate-to-stick: a pass that arrives behind the receiver */
{const r=await p.evaluate(()=>{const y=GM.P[GM.you],m=GM.P.find(q=>q.team===y.team&&q!==y),pk=GM.puck;for(const q of GM.P)if(q!==y){q.x=q.team?120:-120;q.z=q.slot*20}
 y.x=0;y.z=0;y.yaw=Math.PI/2;y.vx=y.vz=0;Object.assign(pk,{own:null,gown:null,x:-3,z:0,y:0,vx:40,vz:0,vy:0,to:y,last:m,lastTeam:y.team,hot:false});take(y);return{kick:GM.t-(y.kickT||-9)<.05}});
 await cam([0,20,40],[0,3,0]);await p.clock.runFor(120);await shot('kick');ok('skate-to-stick',{pass:r.kick})}
/* 2 stick lift from behind */
{const r=await p.evaluate(()=>{const y=GM.P[GM.you],o=GM.P.find(q=>q.team!==y.team),pk=GM.puck;let n=0;for(let i=0;i<20;i++){Object.assign(pk,{own:y,gown:null,x:y.x+3,z:y.z,noPick:null});y.x=0;y.z=0;y.yaw=Math.PI/2;y.st='skate';o.x=-6;o.z=0;o.yaw=Math.PI/2;o.st='poke';o.t=.1;doPoke(o);if(o.liftP&&!pk.own)n++;o.liftP=0}return{n,rx:y.rx}});
 await p.clock.runFor(150);await shot('lift');ok('stick lift',{pass:r.n>=6,lifts:r.n,of:20})}
/* 3 trips: someone fast skates through a player who is down */
{const r=await p.evaluate(()=>{const y=GM.P[GM.you],o=GM.P.find(q=>q.team!==y.team);y.st='down';y.t=0;y.dur=1.4;y.fall=1;y.vx=y.vz=0;y.x=0;y.z=0;let n=0;
 for(let i=0;i<30;i++){o.st='skate';o.tripT=-99;o.x=2;o.z=0;o.vx=80;o.vz=0;stepSkater(y,1/60);if(o.st==='down')n++}return{n}});
 await p.clock.runFor(700);await shot('getup');ok('trips',{pass:r.n>=8,n:r.n})}
/* 4 drop to block: hold B and stay down, let go and get up */
{await p.evaluate(()=>{const y=GM.P[GM.you];y.st='skate';y.t=0;y.stam=100;GM.puck.own=GM.P.find(q=>q.team!==y.team);GM.puck.own.x=60;GM.puck.own.z=40});
 await p.keyboard.down('KeyB');await p.clock.runFor(900);const a=await p.evaluate(()=>{const y=GM.P[GM.you];return{st:y.st,t:+y.t.toFixed(2),stam:Math.round(y.stam)}});await shot('block');
 await p.keyboard.up('KeyB');await p.clock.runFor(600);const c=await p.evaluate(()=>GM.P[GM.you].st);ok('drop to block',{pass:a.st==='block'&&c!=='block',held:a,after:c})}
/* 5 tip on purpose: parked on their crease with a mate carrying, shoot held */
{const r=await p.evaluate(()=>{const y=GM.P[GM.you],m=GM.P.find(q=>q.team===y.team&&q!==y),d=tdir(y.team);y.st='skate';y.x=d*(GX-14);y.z=4;y.vx=y.vz=0;GM.puck.own=m;m.x=d*(GX-80);y.in.bHeld=true;const s=tipSet(y),f=skF(y).tipS;y.in.bHeld=false;return{s,f}});
 await cam([0,0,0],[0,0,0]);await p.evaluate(()=>{const y=GM.P[GM.you];window.__cam=[[y.x-tdir(y.team)*30,14,y.z+30],[y.x,4,y.z]]});await p.keyboard.down('KeyJ');await p.clock.runFor(200);await shot('tip');await p.keyboard.up('KeyJ');ok('tip stance',{pass:r.s&&r.f===1,...r})}
await nocam();
/* 6 rebounds: crash target with the CRASH play on */
{const r=await p.evaluate(()=>{GM.playc=1;const y=GM.P[GM.you],m=GM.P.find(q=>q.team===y.team&&q!==y),d=tdir(y.team),pk=GM.puck;Object.assign(pk,{own:null,gown:null,hot:true,lastTeam:y.team,last:y,x:d*(GX-30),z:0});const a=crashOn(m,d);pk.hot=false;pk.rebT=GM.t;pk.lastTeam=1-y.team;const b2=crashOn(m,d);GM.playc=0;return{a,b:b2}});ok('crash play',{pass:r.a&&r.b,...r})}
/* 7 the ice: wear it, slower puck, then the flood at the next stoppage */
{const r=await p.evaluate(()=>{GM.wear=0;const a=iceRough();GM.wear=.8;const b2=iceRough();return{fresh:+a.toFixed(2),worn:+b2.toFixed(2)}});
 await p.evaluate(()=>{GM.flooded=0;GM.score=[1,0];afterGoal()});await p.clock.runFor(2000);await cam([-20,60,140],[0,0,0]);await shot('flood');await nocam();
 const m=await p.evaluate(()=>({fl:!!GM.fl,ph:GM.phase,pt:+GM.pt.toFixed(1)}));await p.clock.runFor(3500);const e=await p.evaluate(()=>({fl:!!GM.fl,wear:GM.wear,ph:GM.phase}));
 for(let i=0;i<40&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(100);
 ok('ice wear + flood',{pass:r.worn>r.fresh&&m.fl&&!e.fl&&e.wear<.05,...r,mid:m,end:e})}
/* 8 goal camera: a top-shelf goal */
{await p.clock.runFor(3000);const r=await p.evaluate(()=>{const y=GM.P[GM.you],d=tdir(y.team),pk=GM.puck;Object.assign(pk,{own:null,gown:null,x:d*(GX+2),z:6,y:8,vx:d*200,vz:0,vy:0,shooter:y,last:y,lastTeam:y.team});goal(y.team);return{gc:!!GM.gcam,slow:GM.slow>0}});
 await p.clock.runFor(350);await shot('goalcam');ok('goal camera',{pass:r.gc&&r.slow,...r})}
/* 9 the reel: play the game out and watch the highlights roll */
{for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(100);
 await p.evaluate(()=>{const y=GM.P[GM.you],o=GM.P.find(q=>q.team!==y.team);playMark('snag',GM.G[0]||y);playMark('lift',y)});await p.clock.runFor(1500);
 const n0=await p.evaluate(()=>(GM.reel||[]).length);
 await p.evaluate(()=>{const y=GM.P[GM.you];GM.score[y.team]=GM.to-1;GM.score[1-y.team]=0;const d=tdir(y.team),pk=GM.puck;Object.assign(pk,{own:null,gown:null,x:d*(GX+2),z:0,y:1,shooter:y,last:y,lastTeam:y.team});goal(y.team)});
 let sawReel=0,lab='';for(let i=0;i<400;i++){await p.clock.runFor(100);const s=await p.evaluate(()=>({rl:!!(GM&&GM.rp&&GM.rp.reel),i:GM&&GM.reelI,scr:SCR}));if(s.rl&&!sawReel){sawReel=1;await p.clock.runFor(900);await shot('reel');lab=await p.evaluate(()=>GM.rp&&GM.rp.reel&&GM.rp.reel.bk)}if(s.scr==='results')break}
 const fin=await p.evaluate(()=>({scr:SCR,reel:(GM.reel||[]).map(c=>c.bk)}));ok('highlight reel',{pass:n0>=1&&sawReel&&fin.scr==='results',n0,lab,...fin})}
/* 10 skills night */
for(const id of['hard','corn','lap']){await start({mode:'dr',drill:id,tier:0});await p.clock.runFor(600);
 if(id==='lap'){const r=await p.evaluate(()=>{const y=GM.P[GM.you];return GM.dr.gates.length});for(let g=0;g<9;g++){await p.evaluate(g=>{const y=GM.P[GM.you],q=GM.dr.gates[g];y.x=q[0];y.z=q[1]},g);await p.clock.runFor(1300)}
  const s=await p.evaluate(()=>({done:GM.dr.done,pts:GM.dr.pts,gate:GM.dr.gate}));await shot('lap');ok('fastest lap',{pass:s.done&&s.pts>0,...s})}
 else{await p.clock.runFor(300);await shot(id);await p.keyboard.down('KeyJ');await p.clock.runFor(900);await p.keyboard.up('KeyJ');await p.clock.runFor(1500);
  const s=await p.evaluate(()=>({pts:GM.dr.pts,cur:GM.dr.cur,cn:GM.dr.cn,far:GM.dr.far}));ok(id,{pass:s.cur>0,...s})}}
console.log(errs.length?'FAIL '+errs.join('\n'):'no errors');await b.close()})();
