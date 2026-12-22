const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1000);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(1000);
const ev=(f,a)=>pg.evaluate(f,a);
console.log('manholes',await ev(()=>__bww.MANH.length),'leaks',await ev(()=>__bww.LEAKS.map(l=>[l.x.toFixed(0),l.z.toFixed(0)])));
// pound a manhole
const r=await ev(()=>{const W=__bww,m=W.MANH[0];W.P.x=m.x;W.P.z=m.z;W.P.y=m.y;const ok=W.manholePound();window.__free=[m.x+7,m.y+4,m.z+7,m.x,m.y+2.5,m.z];return [ok,W.money]});
let maxY=-1;for(let i=0;i<25;i++){await pg.waitForTimeout(150);maxY=Math.max(maxY,await ev(()=>__bww.P.y))}console.log('pound',r,'launch maxY',maxY.toFixed(1));
await pg.screenshot({path:D+'pl-man.png'});
// leak round town
await ev(()=>{const W=__bww;W.startLeak(W.LEAKS[0])});await pg.waitForTimeout(500);
const drips=await ev(()=>__bww.LEAK.on.drips.map(d=>[d.x.toFixed(1),d.y.toFixed(1),d.z.toFixed(1)]));console.log('drips',JSON.stringify(drips),await ev(()=>document.getElementById('leakHUD').textContent));
await ev(()=>{const d=__bww.LEAK.on.drips[0];window.__free=[d.x+10,d.y+5,d.z+10,d.x,d.y-1,d.z]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'pl-leak.png'});
for(let i=0;i<8;i++){await ev(i=>{const d=__bww.LEAK.on&&__bww.LEAK.on.drips[i];if(d){__bww.P.x=d.x;__bww.P.z=d.z;__bww.P.y=d.y-1;__bww.P.vy=0}},i);await pg.waitForTimeout(500)}
console.log('after',await ev(()=>[!!__bww.LEAK.on,__bww.money,document.getElementById('bannerH').textContent,document.getElementById('bannerP').textContent]));
// pipe bridge view
await ev(()=>{const W=__bww,a=W.GAS.g.position,c=W.TIDE.g.position;const mx=(a.x+c.x)/2,mz=(a.z+c.z)/2;window.__free=[mx-8,a.y+10,mz-10,mx,a.y+5,mz]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'pl-pipe.png'});
console.log('errs',errs.slice(0,5));await b.close()})();
