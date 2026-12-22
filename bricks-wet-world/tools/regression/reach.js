const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const r=await pg.evaluate(()=>{const W=__bww,tops=[];for(const c of W.COLS){if(c.y1<-5)continue;const h=c.y1;tops.push([c.x,c.z,h,c.k==='cyl'?c.r:Math.max(c.hx,c.hz),c.jet?1:0])}
 const bad=[];const items=[...W.CASH.map(c=>['cash',c.ox,c.oy,c.oz]),...W.JT.list.map(j=>['J',j.x,j.y,j.z])];
 for(const[k,x,y,z]of items){if(x>300||y<-5)continue;const g=W.terrainH(x,z);if(y-g<4.6)continue;
  let ok=false;for(const[tx,tz,h,r,j]of tops){const d=Math.max(0,Math.hypot(tx-x,tz-z)-r);if(j&&d<12){ok=true;break}if(d<7&&h>=y-4.6&&h<=y+.5){ok=true;break}}
  if(!ok)bad.push([k,+x.toFixed(1),+y.toFixed(1),+z.toFixed(1),'ground',+g.toFixed(1)])}
 return bad});console.log(r.length);for(const x of r)console.log(JSON.stringify(x));await b.close()})();
