/* v0.63 skater types: everyone in the cast has one, the looks differ, the pick card shows it, and a game of computer players runs clean */
const {chromium}=require('playwright');const P=require('path');const GAME='file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:480,height:300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1200);let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
const r=await p.evaluate(()=>{const L=CH.filter(c=>c.side),by={};for(const c of L){const n=STYLES[typeOf(c)][0];by[n]=(by[n]||0)+1}
 const a=skStyle(CHX.louie),e=skStyle(CHX.gvir),z=skStyle(CHX.zeke),k=skStyle(CHX.kael);S.style=7;const me=typeOf({id:'me'});
 return{n:STYLES.length,by,missing:L.filter(c=>TYCAST[c.id]===undefined&&!c.goalieOnly).map(c=>c.id),lt:a.tp,et:e.tp,same:z.tp===k.tp&&z.ar===k.ar,me,ai:[tyAI({ch:CHX.zeke}).sh,tyAI({ch:CHX.gvir}).ht]}});
chk('eight types',r.n===8,r.by);chk('every type is used',Object.keys(r.by).length===8);chk('whole cast typed',r.missing.length===0,r.missing);
chk('speedster strides quicker than enforcer',r.lt>r.et+.3,[r.lt,r.et]);chk('two snipers still differ',!r.same);chk('your own skater follows your style',r.me===7);chk('snipers shoot, enforcers hit',r.ai[0]>0&&r.ai[1]>0,r.ai);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:1,mates:['louie','gvir'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
await p.evaluate(()=>__fh.auto());for(let i=0;i<150;i++)await p.clock.runFor(100);
chk('game runs',await p.evaluate(()=>!!GM&&GM.P.length===6));
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
