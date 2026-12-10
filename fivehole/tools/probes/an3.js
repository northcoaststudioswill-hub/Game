// v0.44 pictures: slow / medium / fast skating, the one-handed open-ice carry, and each reaction. Side-on camera following you.
const {chromium}=require('playwright');const P=require('path');const GAME='file://'+P.resolve(__dirname,'../../index.html'),OUT=P.resolve(__dirname,'out');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:640,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
await p.evaluate(()=>{window.matchCam=function(){const f=GM.P[GM.you],a=window.__ca===undefined?0.35:window.__ca;setCam([f.x+Math.sin(a)*(window.__cd||58),window.__ch||17,f.z+Math.cos(a)*(window.__cd||58)],[f.x,window.__cy||13,f.z],.42)};
 window.__drive={v:0,puck:0};const G=GM,y=G.P[G.you];y.human=null;
 const st0=stepSkater;stepSkater=function(q,dt){if(q.human==='__parked'){q.x=-170+q.i*4;q.z=-90;q.vx=q.vz=0;return}st0(q,dt);if(q===y&&__drive.v>=0){q.x=clamp(q.x,-150,150);if(Math.abs(q.x)>=149)q.x=-140;q.vx=__drive.v;q.vz=0;q.yaw=1.5708;q.z=0;q.in.mx=1;q.in.mz=0;q.in.turbo=__drive.v>70;
   if(__drive.puck)G.puck.own=q;else if(G.puck.own===q)G.puck.own=null}};
 for(const q of G.P)if(q!==y)q.human='__parked';netInput=function(){};
 const ai0=aiStep;aiStep=function(q,dt){if(q===y){const I=q.in;I.a=I.sp=I.sup=I.bDown=I.bHeld=I.wrist=I.slap=I.protect=I.vision=I.strafe=false;return}if(q.human==='__parked'){q.x=-170+q.i*4;q.z=-90;q.vx=q.vz=0;return}ai0(q,dt)};
 localInput=function(){};});
const shot=async(name,o,t)=>{await p.evaluate(o=>{Object.assign(__drive,o);const y=GM.P[GM.you];y.x=-100;y.rx=null;y.st='skate'},o);await p.clock.runFor(t||1500);
 if(o.rx)await p.evaluate(k=>{const y=GM.P[GM.you];y.rx=k;y.rxT=GM.t},o.rx),await p.clock.runFor(o.at||350);
 await p.screenshot({path:OUT+'/an1_'+name+'.png'});return p.evaluate(()=>{const y=GM.P[GM.you];return{sp:Math.round(Math.hypot(y.vx,y.vz)),oh:+(y.ohK||0).toFixed(2),st:y.st}})};
const R={};await p.evaluate(()=>{window.__ca=2.2;window.__cd=75;window.__ch=20;window.__cy=7});
const pose=async(name,o,at)=>{await p.evaluate(o=>{__drive.v=-1;const y=GM.P[GM.you];y.x=0;y.z=0;y.vx=y.vz=0;y.yaw=1.5708;y.rx=null;Object.assign(y,o);y.t=0},o);await p.clock.runFor(at);await p.screenshot({path:OUT+'/an3_'+name+'.png'});return p.evaluate(()=>GM.P[GM.you].st)};
for(const [n,o,at] of [['back',{st:'down',fall:-1,dur:1.6},450],['front',{st:'down',fall:1,dur:1.6},450],['sideL',{st:'down',fall:-2,dur:1.6},450],['sideR',{st:'down',fall:2,dur:1.6},450],['knees',{st:'down',fall:3,dur:.9},300],
  ['stagFront',{st:'stag',fall:1,dur:.6},200],['stagL',{st:'stag',fall:-2,dur:.6},200],['stagR',{st:'stag',fall:2,dur:.6},200]])R[n]=await pose(n,o,at);
console.log(JSON.stringify(R));console.log(errs.join('\n')||'no errors');await b.close()})();
