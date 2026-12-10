// AI gap control: on rushes at a defender, how often they skate it backwards facing the carrier, the gap held, and pivots out.
const {chromium}=require('playwright');const P=require('path');const GAME=process.env.GAME||'file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});
 window.__c={rush:0,gap:0,facing:0,backward:0,gapSum:0,piv:0,beaten:0};GM.P[GM.you].human=null;const pv={};
 const f=()=>{const G=GM,o=G.puck.own;
  for(const q of G.P){if(q.pivT&&q.pivT!==pv[q.i]){pv[q.i]=q.pivT;if(G.phase==='live'&&!q.goalie)__c.piv++}}
  if(G.phase==='live'&&o&&!o.goalie){const d=tdir(o.team),vg=o.vx*d;   // carrier moving at the other net
   if(vg>14){const def=G.P.filter(q=>q.team!==o.team&&!q.goalie).sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z))[0];
    if(def&&(def.x-o.x)*d>3){__c.rush++;if(def.in.strafe){__c.gap++;const dd=Math.hypot(def.x-o.x,def.z-o.z);__c.gapSum+=dd;
      const fy=[Math.sin(def.yaw),Math.cos(def.yaw)];if((fy[0]*(o.x-def.x)+fy[1]*(o.z-def.z))/dd>.7)__c.facing++;if(def.vx*d>5)__c.backward++}}
    else if(def&&(def.x-o.x)*d<-3)__c.beaten++}}
  requestAnimationFrame(f)};f()});
for(let i=0;i<60;i++){await p.clock.runFor(1000);if(await p.evaluate(()=>!!GM.over))break}
const c=await p.evaluate(()=>__c);console.log(JSON.stringify(c),'gap share',(c.gap/Math.max(1,c.rush)).toFixed(2),'avg gap',(c.gapSum/Math.max(1,c.gap)).toFixed(1),'facing',(c.facing/Math.max(1,c.gap)).toFixed(2),'backward',(c.backward/Math.max(1,c.gap)).toFixed(2));
console.log(errs.join('\n')||'no errors');await b.close()})();
