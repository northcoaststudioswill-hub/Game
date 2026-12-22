const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const R=await pg.evaluate(async()=>{const W=__bww,L=W.LIFE,out=[];
 // pick someone, put Brick next to them, make them want to drive far
 const n=L.folk.find(n=>n.id==='ted');W.P.x=n.x+3;W.P.z=n.z;W.P.y=n.y;n.sc.noAsk=-1;
 const orig=Math.random;Math.random=()=>.1;
 // force plan: lanes far away
 n.sc.plan=[[0,'lanes']];n.sc.pday=W.CLK.day;n.sc.wait=0;W.updLife(.05);Math.random=orig;
 out.push(['state',n.sc.st,L.ask&&L.ask.id]);
 // van comes, Brick boards
 W.VS.x=n.x+4;W.VS.z=n.z+4;W.RIDE.on=true;W.RIDE.st='van';W.updLife(.05);out.push(['pax',L.pax&&L.pax.id,n.sc.st,n.inside]);
 W.openMenu();out.push(['menu0',document.querySelector('#vmList').children[0].textContent]);
 // teleport van to the target and get out
 W.VS.x=n.sc.T.x+5;W.VS.z=n.sc.T.z;W.RIDE.on=false;const m0=W.money;W.updLife(.05);out.push(['dropped',n.sc.st,n.inside,W.money-m0,Math.round(Math.hypot(n.x-n.sc.T.x,n.z-n.sc.T.z))]);
 // no repeats: 12 lines from Mort
 const m=W.TOWN.find(t=>t.id==='mort');const ls=[];for(let i=0;i<12;i++)ls.push(W.line(m,['hi','huh','brag','aside','take']));out.push(['mort uniq',new Set(ls).size,'of',ls.length]);
 return out});
console.log(JSON.stringify(R));await pg.waitForTimeout(500);await pg.screenshot({path:D+'fav.png'});console.log(errs.slice(0,5));await b.close()})();
