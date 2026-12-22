const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const r=await pg.evaluate(()=>{const W=__bww;const c=W.TOWN.find(n=>n.id==='cache');W.P.x=c.x+5;W.P.z=c.z+5;W.P.y=W.supportAt(W.P.x,W.P.z)[0];
 c.spawned=true;c.rig.root.visible=true;W.SPX.t=0;for(let i=0;i<3;i++){W.SPX.t=0;window.__bww.updLife&&0;}
 const out=[];for(let i=0;i<3;i++){W.SPX.t=0;const n0=W.SPAWNS.length;W.spawnExtra(c.x+1+i,c.y,c.z+1);out.push(W.SPAWNS.length-n0)}
 const s=W.SPAWNS[0];window.__free=[s.x+1.6,s.y+1.1,s.z+1.6,s.x,s.y+.3,s.z];return [out,W.SPB().length,W.SPAWNS.length]});
console.log(r);await pg.waitForTimeout(2500);await pg.screenshot({path:D+'spx1.png'});
await pg.evaluate(()=>{const W=__bww;const c=W.TOWN.find(n=>n.id==='cache');window.__free=[c.x+5,c.y+3,c.z+6,c.x,c.y+.6,c.z]});await pg.waitForTimeout(2500);await pg.screenshot({path:D+'spx2.png'});
// file an extra
const f=await pg.evaluate(()=>{const W=__bww;const x=W.SPAWNS.find(s=>s.extra);const m=W.money;W.fileSpawn(x);return [W.money-m,W.SPAWNS.filter(s=>s.extra).length,W.SPB().length]});console.log('file',f);
console.log(errs.slice(0,5));await b.close()})();
