const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const ev=(f,a)=>pg.evaluate(f,a);const D='/tmp/claude-0/s/082809106407/scratchpad/';
const run=async(sec)=>{await ev(s=>{for(let i=0;i<s/.05;i++){__bww.updSesh(.05);__bww.updAI(.05)}},sec)};
console.log('N',await ev(()=>__bww.SESH_N));
// crew call from the town square
console.log('spot',await ev(()=>{window.__free=null;const W=__bww,P=W.P;for(let r=20;r<60;r+=3)for(let a=0;a<6.28;a+=.4){const x=Math.sin(a)*r,z=Math.cos(a)*r;if(!W.spotFree(x,z)||W.roadD(x,z)<4)continue;if(W.AI.actors.some(n=>Math.hypot(n.x-x,n.z-z)<14))continue;P.x=x;P.z=z;P.y=W.terrainH(x,z);return[x,z]}}));await pg.waitForTimeout(1500);
await ev(()=>__bww.rigPress());console.log('call',await ev(()=>{const S=__bww.SE.on;return S&&[!!S.wait,S.wait&&S.wait.map(c=>[c.id,c.x.toFixed(1),c.z.toFixed(1)])]}));
for(let k=0;k<10;k++){await run(1);}
console.log('arrived',await ev(()=>{const S=__bww.SE.on,P=__bww.P;return[S&&!!S.wait,S&&S.steps.length,...['zeke','june'].map(id=>{const c=__bww.CHARS.find(c=>c.id===id);return Math.hypot(c.x-P.x,c.z-P.z).toFixed(1)})]}));
await run(6);await ev(()=>{const P=__bww.P;window.__free=[P.x+5,P.y+3,P.z+5,P.x,P.y+1.4,P.z]});await pg.waitForTimeout(700);await pg.screenshot({path:D+'s-crew.png'});
for(let k=0;k<40&&await ev(()=>!!__bww.SE.on);k++)await run(2);
console.log('crew done',await ev(()=>[[...__bww.SESHLOG],__bww.HIGH.b.toFixed(2),__bww.AI.log.slice(-14)]));
await ev(()=>{window.__free=null});await pg.waitForTimeout(1200);await pg.screenshot({path:D+'s-baked.png'});
await run(14);for(let k=0;k<20;k++){await run(1.5);}
console.log('home',await ev(()=>['zeke','june'].map(id=>{const c=__bww.CHARS.find(c=>c.id===id);return[c.x.toFixed(1),c.z.toFixed(1),c.homeX]})),await ev(()=>__bww.SE.away.length));
console.log('errs',errs.slice(0,5));await b.close()})();
