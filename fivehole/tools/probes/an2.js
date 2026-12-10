// v0.44 over a game: how often each reaction fires, and the open-ice one-handed carry's share of carrying
const {chromium}=require('playwright');const P=require('path');const GAME='file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:1,mates:['erin','june'],bet:0,boost:-1});
 GM.P[GM.you].human=null;window.__c={rx:{},carry:0,oh:0,frames:0};const last={};
 const f=()=>{const G=GM;if(G.phase==='live'){__c.frames++;const o=G.puck.own;if(o&&!o.goalie){__c.carry++;if(o.oh)__c.oh++}}
  for(const q of G.P){if(q.rxT!==undefined&&q.rxT!==last[q.i]){last[q.i]=q.rxT;__c.rx[q.rx]=(__c.rx[q.rx]||0)+1}}requestAnimationFrame(f)};f()});
for(let i=0;i<100;i++){await p.clock.runFor(1000);if(await p.evaluate(()=>!!GM.over))break}
const c=await p.evaluate(()=>__c);const m=c.frames/3600;
console.log(JSON.stringify({mins:+m.toFixed(1),perMin:Object.fromEntries(Object.entries(c.rx).map(([k,v])=>[k,+(v/m).toFixed(1)])),ohShare:+(c.oh/Math.max(1,c.carry)).toFixed(3)}));
console.log(errs.join('\n')||'no errors');await b.close()})();
