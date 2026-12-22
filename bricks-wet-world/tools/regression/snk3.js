const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const ev=(f,a)=>pg.evaluate(f,a);const until=async(f,ms=30000)=>{const t=Date.now();while(Date.now()-t<ms){if(await pg.evaluate(f))return true;await pg.waitForTimeout(100)}return false};
await ev(()=>{const W=__bww,J=W.JOBS[0],P=W.P;P.x=J.door[0]+Math.sin(J.ry)*1.6;P.z=J.door[2]+Math.cos(J.ry)*1.6;P.y=W.supportAt(P.x,P.z)[0];P.face=J.ry+Math.PI});
await pg.waitForTimeout(800);console.log('prompt',await ev(()=>document.getElementById('prompt').textContent));
await pg.keyboard.press('KeyE');console.log('in',await until(()=>!!__bww.INDOOR,8000));await pg.waitForTimeout(1500);
await ev(()=>{__bww.UPG.add('snake')});
console.log('room',await ev(()=>{const I=__bww.INDOOR;return JSON.stringify(Object.fromEntries(Object.entries(I).filter(([k,v])=>typeof v==='number')))}));
for(const [fx,face] of [[1,Math.PI/2],[-1,-Math.PI/2]]){
 await ev(([fx,face])=>{const W=__bww,I=W.INDOOR,P=W.P;P.x=I.ox+fx*((I.w||18)/2-1.0);P.z=(I.oz||0);P.y=I.fy;P.face=face;P.vx=P.vz=0;P.mode='walk'},[fx,face]);
 await pg.waitForTimeout(400);await pg.keyboard.press('KeyG');let mx=-1e9;for(let i=0;i<30;i++){await pg.waitForTimeout(120);mx=Math.max(mx,await ev(()=>__bww.P.y))}
 console.log('after snake',fx,'maxY',mx.toFixed(2),await ev(()=>{const P=__bww.P,I=__bww.INDOOR;return [P.mode,P.y.toFixed(2),I&&(I.fy+I.h).toFixed(2)]}));
 await ev(()=>{__bww.P.mode='walk'});await pg.waitForTimeout(1500)}
console.log('errs',errs);await b.close()})();
