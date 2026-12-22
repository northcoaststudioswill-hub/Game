const {chromium,devices}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [dn,tag] of [['iPhone 13 landscape','L'],['iPhone 13','P'],['iPhone SE landscape','S']]){
 const ctx=await b.newContext({...devices[dn],deviceScaleFactor:1});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
 await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:120000});await pg.evaluate(()=>localStorage.clear());
 const bb=await pg.locator('#btnPlay').boundingBox();await pg.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await pg.waitForTimeout(2500);
 const o={};o.opn0=await pg.evaluate(()=>[__bww.OPN.on,__bww.OPN.i]);await pg.screenshot({path:'/tmp/claude-0/s/082809106407/scratchpad/m3'+tag+'_opn.png'});
 await pg.waitForFunction(()=>__bww.OPN.t>.8,null,{timeout:60000});await pg.touchscreen.tap(200,150);await pg.waitForTimeout(800);o.opn1=await pg.evaluate(()=>[__bww.OPN.on,__bww.OPN.i]);
 const sk=await pg.locator('#opnSkip').boundingBox();await pg.touchscreen.tap(sk.x+sk.width/2,sk.y+sk.height/2);await pg.waitForTimeout(2500);o.opn2=await pg.evaluate(()=>[__bww.OPN.on]);
 await pg.waitForTimeout(3000);
 await pg.evaluate(()=>{const W=__bww;document.getElementById('say').hidden=false;document.getElementById('sayText').textContent='The boss is here. I supervise, bro.';document.getElementById('sayName').textContent='BRICK'});
 await pg.evaluate(()=>{const b=document.getElementById('banner');b.hidden=false;b.querySelector('h2').textContent="TODAY'S WORK ORDERS";b.querySelector('p').textContent='Show up: Mayor takes questions · Give 1 ride (look for RIDE?) · Pick up $50 in bills'});
 await pg.waitForTimeout(500);await pg.screenshot({path:'/tmp/claude-0/s/082809106407/scratchpad/m3'+tag+'_hud.png'});
 o.tut=await pg.evaluate(()=>!document.getElementById('tut').hidden);o.errs=errs.slice(0,3);console.log(tag,JSON.stringify(o));await ctx.close()}
await b.close()})();
