// AI uses the v0.34-0.37 moves: vision skating episodes (and how they end), open-ups, double toe drags. All-AI game.
const {chromium}=require('playwright');const P=require('path');const GAME=process.env.GAME||'file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});
 window.__c={visEp:0,visF:0,kept:0,lost:0,openUp:0,toe:0,dbl:0,ownGoalSide:0};GM.P[GM.you].human=null;const S={};
 const f=()=>{const G=GM;if(G.phase==='live')for(const q of G.P){if(q.goalie)continue;const s=S[q.i]||(S[q.i]={v:0,st:'',piv:q.pivT,dbl:0});
   const v=q.in.vision&&G.puck.own===q;if(v){__c.visF++;if(!s.v){__c.visEp++;s.t0=G.t}}
   if(s.v&&!v){if(G.puck.own===q)__c.kept++;else __c.lost++;s.end=G.t}
   if(q.pivT!==s.piv){s.piv=q.pivT;if(s.end&&G.t-s.end<.1)__c.openUp++}
   if(q.st==='toe'&&s.st!=='toe')__c.toe++;if(q.dbl&&!s.dbl&&q.st==='toe')__c.dbl++;s.dbl=q.dbl&&q.st==='toe';
   s.v=v;s.st=q.st}
  requestAnimationFrame(f)};f()});
for(let i=0;i<120;i++){await p.clock.runFor(1000);if(await p.evaluate(()=>!!GM.over))break}
const c=await p.evaluate(()=>__c);console.log(JSON.stringify(c));
console.log(errs.join('\n')||'no errors');await b.close()})();
