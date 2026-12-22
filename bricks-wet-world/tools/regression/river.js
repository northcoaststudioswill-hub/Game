const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForTimeout(5000);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForTimeout(3000);
console.log('start',await pg.evaluate(()=>[__bww.RSTG.join(''),__bww.RIV.idea,__bww.supportAt(58,0)[0].toFixed(2)]));
// overview of gardens
await pg.evaluate(()=>{window.__free=[95,30,70,40,0,20]});await pg.waitForTimeout(2000);await pg.screenshot({path:D+'v-gardens.png'});
await pg.evaluate(()=>{window.__free=[62,4,10,52,1,-8]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'v-gardens2.png'});
await pg.evaluate(()=>{window.__free=null});
// walk to the ring -> big idea
await pg.evaluate(()=>{const W=__bww,P=W.P;P.x=58*Math.cos(.3);P.z=58*Math.sin(.3);P.y=W.supportAt(P.x,P.z)[0]});await pg.waitForTimeout(3000);console.log('idea',await pg.evaluate(()=>__bww.RIV.idea));
// stake of section 0
const st=await pg.evaluate(()=>{const W=__bww,q=W.RIV.secs[0];const P=W.P;P.x=q.sx+.5;P.z=q.sz;P.y=W.supportAt(P.x,P.z)[0];return 1});await pg.waitForTimeout(500);
console.log('prompt0',await pg.evaluate(()=>(__bww.riverPrompt()||{}).t));
await pg.evaluate(()=>{const W=__bww;W.digSec(W.RIV.secs[0],60)});await pg.waitForTimeout(800);console.log('poor',await pg.evaluate(()=>__bww.RSTG.join('')));
await pg.evaluate(()=>{const W=__bww;W.money=500});
console.log('money set',await pg.evaluate(()=>{const W=__bww;return typeof W.money}));
await pg.evaluate(()=>{const W=__bww;W.setMoney?W.setMoney(500):0});
await pg.keyboard.press('e');await pg.waitForTimeout(12000);console.log('after dig',await pg.evaluate(()=>[__bww.RSTG.join(''),document.getElementById('cash').textContent,(__bww.riverPrompt()||{}).t]));
await pg.evaluate(()=>{const W=__bww,a=W.RIV.secs[0];window.__free=[a.sx*1.25,8,a.sz*1.25+8,a.sx*1.05,-1,a.sz*1.05]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'v-dug.png'});await pg.evaluate(()=>{window.__free=null});
// fake a supply run done -> tile
await pg.evaluate(()=>{__bww.RUNS[0].done=true});console.log('tile stock',await pg.evaluate(()=>[__bww.tileStock(),(__bww.riverPrompt()||{}).t]));
await pg.keyboard.press('e');await pg.waitForTimeout(12000);console.log('after tile',await pg.evaluate(()=>__bww.RSTG.join('')));
// collect a part
await pg.evaluate(()=>{const W=__bww,p=W.PARTS[0];W.P.x=p.x;W.P.y=p.y-1.2;W.P.z=p.z});await pg.waitForTimeout(1500);console.log('after part',await pg.evaluate(()=>[__bww.RSTG.join(''),__bww.RIV.secs.length]));
await pg.waitForTimeout(4000);await pg.evaluate(()=>{const W=__bww,a=W.RIV.secs[0];window.__free=[a.sx*1.25,8,a.sz*1.25+8,a.sx*1.05,-1,a.sz*1.05]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'v-filled.png'});
await pg.evaluate(()=>__bww.saveGame());console.log('save',await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.includes('brick'))||Object.keys(localStorage)[0]));return [s.rs,s.idea,s.spent]}));
console.log(errs.slice(0,5));await b.close()})();
