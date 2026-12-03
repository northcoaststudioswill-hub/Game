const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(1000);
const st=()=>p.evaluate(()=>__ls.G.s);
// tap START EXPEDITION twice (select, then go)
const tapRow=async(fy)=>{const r=await p.evaluate(()=>{const e=document.getElementById('stage').getBoundingClientRect();return[e.left,e.top,e.width,e.height]});await p.touchscreen.tap(r[0]+r[2]/2,r[1]+r[3]*fy)};
const rows=await p.evaluate(()=>HIT.map(h=>[h.x,h.y,h.w,h.h]));console.log('hits',rows.length);
const tapHit=async i=>{const h=await p.evaluate(i=>{const e=document.getElementById('stage').getBoundingClientRect(),H=HIT[i];return[e.left+(H.x+H.w/2)/VW*e.width,e.top+(H.y+H.h/2)/VH*e.height]},i);await p.touchscreen.tap(h[0],h[1])};
await tapHit(0);await p.waitForTimeout(300);console.log('after tap',await st());
await p.touchscreen.tap(200,300);await p.waitForTimeout(200);for(let i=0;i<5;i++){await p.touchscreen.tap(200,300);await p.waitForTimeout(200)}console.log('after story taps',await st());
await p.screenshot({path:__dirname+'/'+'touch-pick.png'});
await tapHit(0);await p.waitForTimeout(300);console.log('picked',await st(),await p.evaluate(()=>__ls.RN()&&__ls.RN().h.id));
await p.waitForTimeout(1500);await p.screenshot({path:__dirname+'/'+'touch-play.png'});
// press A button
const a=await p.$('[data-b=a]');const bb=await a.boundingBox();await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(100);console.log('aCd',await p.evaluate(()=>__ls.RN().aCd));
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
