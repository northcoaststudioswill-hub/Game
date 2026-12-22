const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const R=await pg.evaluate(()=>{const W=__bww,L=W.LIFE;W.P.x=0;W.P.z=-30;W.P.y=W.supportAt(0,-30)[0];const dt=1/10,log=[];let errs=[];
 // fast sim: whole day with steps of .1s (clock runs) for 14 game-hours
 let last='';for(let i=0;i<10*60*14;i++){try{W.updLife(dt);W.updTraffic?.(dt);W.updAI(dt)}catch(e){errs.push(e.message+e.stack.split('\n')[1]);break}
  const h=Math.floor(W.CLK.h);if(i%600===0){const c={},w={};for(const n of L.folk){c[n.sc.st]=(c[n.sc.st]||0)+1;w[n.sc.cur]=(w[n.sc.cur]||0)+1}log.push(W.clockStr()+' '+JSON.stringify(c)+' in:'+L.folk.filter(n=>n.inside).length+' cars:'+L.cars.filter(c=>c.on).length+' '+JSON.stringify(w))}}
 return {log,errs}});
console.log(R.log.join('\n'));console.log(R.errs);
await pg.evaluate(()=>{const W=__bww;W.CLK.h=23;W.updLife(.1);window.__free=[10,30,40,-10,0,-30]});await pg.waitForTimeout(2500);await pg.screenshot({path:D+'life-night.png'});
console.log(errs.slice(0,5));await b.close()})();
