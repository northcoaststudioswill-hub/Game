// v0.41 line changes and shift fatigue over an all-AI game: changes at stoppages and on the fly, fatigue levels, box score with spares
const {chromium}=require('playwright');const P=require('path');const GAME=process.env.GAME||'file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(900);
const r0=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});
 window.__c={fly:0,stop:0,names:[],fatMax:0,fatSum:0,fatN:0,stamLow:0,frames:0,calls:[]};const sw=benchSwap;window.benchSwap=null;
 benchSwap=function(q){if(GM.phase==='live')__c.fly++;else __c.stop++;__c.names.push(q.team+':'+q.name+'>'+GM.bench[q.team].name);return sw(q)};
 const f=()=>{const G=GM;if(G.phase==='live'){__c.frames++;for(const q of G.P){const v=q.fat||0;__c.fatMax=Math.max(__c.fatMax,v);__c.fatSum+=v;__c.fatN++;if(q.stam<30)__c.stamLow++}}
  for(const e of G.ev||[])if(e.k==='c'&&e.a==='LINE CHANGE'&&!e.__s){e.__s=1;__c.calls.push(e.b)}requestAnimationFrame(f)};f();
 return{bench:GM.bench.map(b=>b&&b.name),you:GM.P[GM.you].name}});
console.log('bench',JSON.stringify(r0));
await p.evaluate(()=>{GM.P[GM.you].human=null});
for(let i=0;i<110;i++){await p.clock.runFor(1000);if(await p.evaluate(()=>!!GM.over))break}
const c=await p.evaluate(()=>{const o=Object.assign({},__c);o.fatAvg=+(o.fatSum/o.fatN).toFixed(2);o.fatMax=+o.fatMax.toFixed(2);delete o.fatSum;delete o.fatN;o.over=!!GM.over;o.mins=+(o.frames/3600).toFixed(1);
 const L0=[];boxScore(GM,L0);o.box=BOX.map(r=>r[0].trim()+' '+r[1]);o.youStill=GM.P[GM.you].name;return o});
console.log(JSON.stringify(c,null,0));console.log(errs.join('\n')||'no errors');await b.close()})();
