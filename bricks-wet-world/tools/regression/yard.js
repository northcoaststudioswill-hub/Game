const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const ev=(f,a)=>pg.evaluate(f,a);const D='/tmp/claude-0/s/082809106407/scratchpad/';
console.log(await ev(()=>[__bww.HOUSES.length,JSON.stringify(__bww.YARD),__bww.SIGNS.length]));
// knock a sign
const r=await ev(()=>{const W=__bww,s=W.SIGNS[3],P=W.P;P.x=s.x-Math.sin(s.g.rotation.y)*1.2;P.z=s.z-Math.cos(s.g.rotation.y)*1.2;P.y=s.y;P.face=Math.atan2(s.x-P.x,s.z-P.z);const m=W.money;const hit=W.signHit(1.6,.2,Math.sin(P.face),Math.cos(P.face));return[hit,W.money-m]});console.log('sign',r);
await pg.waitForTimeout(1500);await ev(()=>{const s=__bww.SIGNS[3];window.__free=[s.x+4,s.y+3,s.z+4,s.x,s.y+.5,s.z]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'yard-sign.png'});
// a back yard
await ev(()=>{const h=__bww.HOUSES[2],g=h.g,ry=g.rotation.y;const bx=h.x-Math.sin(ry)*9,bz=h.z-Math.cos(ry)*9;window.__free=[bx-Math.sin(ry)*8+Math.cos(ry)*6,g.position.y+9,bz-Math.cos(ry)*8-Math.sin(ry)*6,h.x,g.position.y+1,h.z]});await pg.waitForTimeout(1600);await pg.screenshot({path:D+'yard-back.png'});
console.log(errs);await b.close()})();
