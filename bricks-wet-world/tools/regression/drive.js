const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const R=await pg.evaluate(()=>{const W=__bww,out=[];W.RIDE.on=true;W.RIDE.st='van';const dt=1/30;
 for(const[nm,d]of W.DESTS){W.driveTo({x:d.x,z:d.z,name:nm});let t=0,stall=0,maxStall=0,off=0,bump=0,carHit=0,minCar=99;const x0=W.VS.x,z0=W.VS.z;
  while(W.VS.mode==="drive"&&t<240&&stall<20){W.updVan(dt);W.updTraffic?.(dt);t+=dt;
   if(Math.abs(W.VS.speed)<.4){stall+=dt;maxStall=Math.max(maxStall,stall)}else stall=0;
   if(W.roadD(W.VS.x,W.VS.z)>6)off+=dt;
   for(const c of W.TRAF.cars){const dd=Math.hypot(c.g.position.x-W.VS.x,c.g.position.z-W.VS.z);minCar=Math.min(minCar,dd);if(dd<3)carHit+=dt}}
  out.push([nm,W.VS.mode,t.toFixed(0),Math.hypot(W.VS.x-d.x,W.VS.z-d.z).toFixed(1),'stall',maxStall.toFixed(1),'off',off.toFixed(1),'car<3',carHit.toFixed(1),minCar.toFixed(1)].join(' '))}
 return out});
console.log(R.join('\n'));await pg.evaluate(()=>{});console.log(errs.slice(0,5));await b.close()})();
