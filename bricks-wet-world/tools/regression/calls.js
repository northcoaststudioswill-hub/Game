const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForTimeout(5000);
await pg.evaluate(()=>__bww.startGame());await pg.waitForTimeout(3000);
console.log(await pg.evaluate(()=>{const W=__bww;return W.JOBS.map(j=>[j.id,j.door.map(v=>+v.toFixed(1)),+W.supportAt(j.door[0]+Math.sin(j.ry)*2.3,j.door[2]+Math.cos(j.ry)*2.3)[0].toFixed(2)])}));
// bulkhead shots
for(const id of['lanes','casino','spin']){await pg.evaluate((id)=>{const W=__bww,j=W.JOBS.find(j=>j.id===id),a=j.ry;window.__free=[j.door[0]+Math.sin(a)*7+Math.cos(a)*4,j.door[1]+4,j.door[2]+Math.cos(a)*7-Math.sin(a)*4,j.door[0],j.door[1]+1,j.door[2]];W.P.x=j.door[0]+Math.sin(a)*2.3;W.P.z=j.door[2]+Math.cos(a)*2.3;W.P.y=W.supportAt(W.P.x,W.P.z)[0]},id);await pg.waitForTimeout(1500);await pg.screenshot({path:D+'c-'+id+'.png'})}
await pg.evaluate(()=>{window.__free=null});
// enter the lanes job
await pg.evaluate(()=>{const W=__bww;W.enterJob(W.JOBS.find(j=>j.id==='lanes'))});await pg.waitForTimeout(3500);await pg.screenshot({path:D+'c-lanesin.png'});
await pg.keyboard.press('e');await pg.waitForTimeout(2500);console.log('out',await pg.evaluate(()=>[__bww.INDOOR,__bww.P.x.toFixed(1),__bww.P.z.toFixed(1)]));
// service call
console.log('call',await pg.evaluate(()=>{const W=__bww;W.CALL.next=0;W.newCall();const c=W.CALL.on;return c&&[c.x.toFixed(1),c.y.toFixed(1),c.z.toFixed(1),c.where,W.callPay()]}));
await pg.evaluate(()=>{const W=__bww,c=W.CALL.on;window.__free=[c.x+6,c.y+4,c.z+6,c.x,c.y+2,c.z];W.P.x=c.x+3;W.P.z=c.z+3;W.P.y=W.supportAt(W.P.x,W.P.z)[0]});await pg.waitForTimeout(2000);await pg.screenshot({path:D+'c-geyser.png'});
await pg.evaluate(()=>{window.__free=null;const W=__bww,c=W.CALL.on;W.P.x=c.x;W.P.z=c.z;W.P.y=c.y+.1;W.P.vy=0});await pg.waitForTimeout(700);console.log('launch y',await pg.evaluate(()=>(__bww.P.y-__bww.CALL.on.y).toFixed(1)));
await pg.waitForTimeout(2500);await pg.screenshot({path:D+'c-hud.png'});
await pg.evaluate(()=>{const W=__bww,c=W.CALL.on;W.P.x=c.x+1.2;W.P.z=c.z;W.P.y=c.y;W.P.vx=W.P.vz=W.P.vy=0;W.P.face=-Math.PI/2});await pg.waitForTimeout(800);
const m0=await pg.evaluate(()=>__bww.money??document.getElementById('cash').textContent);
await pg.keyboard.press('x');await pg.waitForTimeout(400);await pg.keyboard.press('x');await pg.waitForTimeout(400);await pg.keyboard.press('x');await pg.waitForTimeout(1500);
console.log('after plunge',m0,await pg.evaluate(()=>[!!__bww.CALL.on,__bww.CALL.done,__bww.CALL.total,document.getElementById('cash').textContent]));
await pg.evaluate(()=>__bww.saveGame());console.log(await pg.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage)[0])).cl));
console.log(errs);await b.close()})();
