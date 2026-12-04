const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:844,height:390}});const errs=[];
p.on('pageerror',e=>errs.push('PE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto(GAME+'');await p.waitForTimeout(600);
const run=async(o,label)=>{const r=await p.evaluate((o)=>{__fh.pick('will');__fh.start(o);__fh.auto();let n=0;const ev={};while(__fh.SCR==='match'&&n<60*600){__fh.step(1);n++}
  const G=__fh.GM;return JSON.stringify({secs:Math.round(n/60),scr:__fh.SCR,score:G.score,so:G.so&&G.so.goals,menu:__fh.MENUS.length&&__fh.MENUS[0].title,rows:__fh.MENUS.length?__fh.MENUS[0].rows.filter(r=>!r.sep).map(r=>r.t+' '+(r.r||'')):0,
   stats:G.P.map(p=>p.name+':'+p.stats.g+'g'+p.stats.a+'a'+p.stats.h+'h'+p.stats.stl+'s'+p.stats.sog+'sog'+p.stats.pen+'p'),saves:G.G.map(g=>g&&g.saves),hc:__fh.S.hc,rep:__fh.S.rep})},o);console.log(label,r);
  await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop()})};
for(const t of[0,1,2,3])await run({mode:'s3',tier:t,mates:['erin','june'],bet:50,boost:-1},'s3 t'+t);
await run({mode:'r3',tier:1,mates:['erin','june'],bet:0,boost:0},'r3');
await run({mode:'l1',tier:0,lad:0},'l1-0');await run({mode:'l1',tier:2,lad:5},'l1-5');
await run({mode:'so',tier:1},'so');
console.log(errs.slice(0,8).join('\n'));await b.close()})();
