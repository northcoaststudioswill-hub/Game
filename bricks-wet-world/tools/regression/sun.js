const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const ev=(f,a)=>pg.evaluate(f,a);const D='/tmp/claude-0/s/082809106407/scratchpad/';
const L=await ev(()=>__bww.WLINES.map(l=>[l.x0,l.z0,l.x1,l.z1,l.y].map(v=>+v.toFixed(1))));console.log('lines',JSON.stringify(L));
// drop onto the low line
const lo=L[1];await ev(l=>{const P=__bww.P;P.x=(l[0]+l[2])/2;P.z=(l[1]+l[3])/2;P.y=l[4]+2;P.vy=0;P.vx=P.vz=0;P.mode='walk';P.ground=false},lo);
let maxY=-9;for(let i=0;i<30;i++){await pg.waitForTimeout(100);maxY=Math.max(maxY,await ev(()=>__bww.P.y))}console.log('low line bounce maxY',maxY.toFixed(2),'line y',lo[4]);
// view
await ev(l=>{const mx=(l[0]+l[2])/2,mz=(l[1]+l[3])/2;window.__free=[mx+12,l[4]+3,mz+4,mx,l[4]-2,mz]},L[0]);await pg.waitForTimeout(1500);await pg.screenshot({path:D+'sun-line.png'});
// red bills
await ev(()=>{window.__free=null;const W=__bww,P=W.P,s=W.RED.sw;P.x=s.x;P.z=s.z;P.y=s.y+.3;P.vy=0;P.ground=true;console.log(W.redPound())});
console.log('red on',await ev(()=>!!__bww.RED.on),await ev(()=>document.getElementById('leakHUD').textContent));
await ev(()=>{const s=__bww.TOWER.stones;window.__free=[__bww.TOWER.x+16,__bww.TOWER.base+12,__bww.TOWER.z+14,__bww.TOWER.x,__bww.TOWER.base+8,__bww.TOWER.z]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'sun-red.png'});
for(let i=0;i<8;i++){await ev(i=>{const r=__bww.RED.on&&__bww.RED.on.bills[i];if(r){const P=__bww.P;P.x=r.x;P.z=r.z;P.y=r.y-1;P.vy=0}},i);await pg.waitForTimeout(400)}
console.log('after',await ev(()=>[!!__bww.RED.on,__bww.money,document.getElementById('bannerH').textContent,document.getElementById('bannerP').textContent]));
console.log(errs);await b.close()})();
