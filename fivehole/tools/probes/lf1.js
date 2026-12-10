/* v0.55 lifted shots: the human shoots from the slot with the skating stick toward the net (top shelf), neutral, and away (along the ice);
   prints the puck's height as it reaches the goal line, and a picture of a top-shelf shot in flight (OUT/lf_high.png) */
const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[],bad=[];
const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'&&!GM.foW));i++)await p.clock.runFor(100);
const R={};
for(const [name,mx] of [['high',1],['mid',0],['low',-1]]){const hs=[];
 for(let k=0;k<8;k++){await p.evaluate(([mx,k])=>{const G=GM,y=G.P[G.you],d=tdir(y.team),pk=G.puck;G.phase='live';G.foW=0;for(const q of G.P)if(q!==y){q.x=-d*120;q.z=q.i*10-30}
   y.x=d*(GX-70);y.z=(k%3-1)*12;y.yaw=d*1.5708;y.vx=y.vz=0;pk.own=y;pk.x=y.x+d*6;pk.z=y.z;pk.y=0;y.in.mx=mx*d;y.in.mz=0;
   for(const g of G.G)if(g){g.x=-9999}  /* keepers out of the way: we measure flight, not saves */
   shoot(y,.55);window.__hy=null;window.__mx=0},[mx,k]);
  for(let i=0;i<40;i++){await p.clock.runFor(16);const r=await p.evaluate(()=>{const G=GM,pk=G.puck,y=G.P[G.you],d=tdir(y.team);window.__mx=Math.max(window.__mx,pk.y);if(window.__hy===null&&(pk.x*d>=GX-2||G.phase==='goal')){window.__hy=pk.y}return window.__hy});if(r!==null){hs.push(+r.toFixed(1));break}
   if(name==='high'&&k===0&&i===6)await p.screenshot({path:OUT+'/lf_high.png'})}}
 R[name]=hs;console.log(name,'height at the goal line',JSON.stringify(hs))}
const av=a=>a.reduce((s,x)=>s+x,0)/a.length;
if(!(av(R.high)>6&&av(R.low)<1.8&&av(R.mid)>av(R.low)))bad.push('heights '+JSON.stringify(R));
if(R.high.some(h=>h>11.5))bad.push('high shots sail over everything');
console.log(errs.length||bad.length?'FAIL '+JSON.stringify({errs,bad}):'no errors');await b.close()})();
