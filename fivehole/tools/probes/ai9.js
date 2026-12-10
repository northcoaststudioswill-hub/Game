// AI protect: how often AI carriers shield the puck, and that it shows with a chaser behind. Whole-game sample, fast clock.
const {chromium}=require('playwright');const P=require('path');const GAME='file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});
 window.__c={carry:0,prot:0,chased:0,chasedProt:0};GM.P[GM.you].human=null;
 const f=()=>{const G=GM,o=G.puck.own;if(G.phase==='live'&&o&&!o.goalie&&o.human===null){__c.carry++;if(o.in.protect)__c.prot++;
  const opp=G.P.filter(q=>q.team!==o.team&&!q.goalie);const fw=[Math.sin(o.yaw),Math.cos(o.yaw)];if(opp.some(q=>{const dx=q.x-o.x,dz=q.z-o.z,d=Math.hypot(dx,dz);return d<17&&(dx*fw[0]+dz*fw[1])/d<-.1})){__c.chased++;if(o.in.protect)__c.chasedProt++}}
  requestAnimationFrame(f)};f()});
for(let i=0;i<120;i++){await p.clock.runFor(1000);if(await p.evaluate(()=>!!GM.over))break}
const c=await p.evaluate(()=>__c);console.log(JSON.stringify(c),'protect share',(c.prot/c.carry).toFixed(3),'when chased',(c.chasedProt/Math.max(1,c.chased)).toFixed(3));
console.log(errs.join('\n')||'no errors');await b.close()})();
