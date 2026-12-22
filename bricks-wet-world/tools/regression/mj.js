const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const r=await pg.evaluate(()=>{const W=__bww,out=[];W.P.x=0;W.P.z=-30;W.P.y=W.supportAt(0,-30)[0];W.updLife(.05);
 // make one of each
 const orig=Math.random;W.WX.on=true;
 for(const t of['clog','grease','storm','nest']){let o=null;for(let k=0;k<10&&!o;k++)o=W.mjMake(t);out.push([t,!!o,o&&o.where,o&&o.pay,o&&Math.round(Math.hypot(o.x-W.P.x,o.z-W.P.z))])}
 // work each non-nest by plunging next to it
 const m0=W.money,r0=W.REP.pts;
 for(const o of W.MJ.list.slice()){if(o.type==='nest'){for(const s of o.spawns)W.fileSpawn(s);W.updMini(.1);continue}
  W.P.x=o.x-1;W.P.z=o.z;W.P.y=o.y;let n=0;while(W.MJ.list.includes(o)&&n<10){W.mjHit(1.6,.2,1,0);n++}out.push(['worked',o.type,n,W.MJ.list.includes(o)])}
 out.push(['paid',W.money-m0,'rep',W.REP.pts-r0,'left',W.MJ.list.length]);
 // pound one
 const o=(()=>{let o=null;for(let k=0;k<10&&!o;k++)o=W.mjMake('clog');return o})();if(o){W.P.x=o.x+.5;W.P.z=o.z;W.P.y=o.y;let n=0;while(W.MJ.list.includes(o)&&n<5){W.mjPound();n++}out.push(['pounds',n])}
 // expiry
 const e=W.mjMake('storm')||W.mjMake('clog');if(e){e.t=.05;W.updMini(.1);out.push(['expired',!W.MJ.list.includes(e)])}
 // rep level
 W.repAdd(20);out.push(['lv',W.REP.lv]);return out});
console.log(JSON.stringify(r));
await pg.evaluate(()=>{const W=__bww;let o=null;for(let k=0;k<10&&!o;k++)o=W.mjMake('clog');window.__o=o;window.__free=[o.x+3,o.y+2.5,o.z+3,o.x,o.y+.4,o.z]});await pg.waitForTimeout(2500);await pg.screenshot({path:D+'mj1.png',timeout:120000});
await pg.evaluate(()=>{const W=__bww;W.mjMake('grease');W.phoneOpen(true);W.phoneTab('jobs')});await pg.waitForTimeout(800);await pg.screenshot({path:D+'mj2.png',timeout:120000});
console.log(errs.slice(0,5));await b.close()})();
