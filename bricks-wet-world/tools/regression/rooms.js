const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForTimeout(5000);
await pg.evaluate(()=>__bww.startGame());await pg.waitForTimeout(5000);
const st=()=>pg.evaluate(()=>{const W=__bww,P=W.P,I=W.INDOOR;return {x:+P.x.toFixed(1),y:+P.y.toFixed(1),z:+P.z.toFixed(1),room:I?(I.id||I.job.id):null,prompt:(W.motelPrompt()||{}).t||null}});
// stand at the Lobby's Gutter door
await pg.evaluate(()=>{const P=__bww.P;P.x=219.6;P.z=-288.5;P.y=2.6;P.vx=P.vz=0});await pg.waitForTimeout(600);console.log('lobby',await st());
await pg.keyboard.press('e');await pg.waitForTimeout(2500);console.log('after E',await st());
await pg.screenshot({path:D+'r-gutter1.png'});
await pg.evaluate(()=>{window.__free=[826,3.2-30,7,816,-29,-2]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'r-gutter2.png'});
await pg.evaluate(()=>{window.__free=[812,3.4-30,-6,826,-29,4]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'r-gutter3.png'});
await pg.evaluate(()=>{window.__free=null});
// knock twice
await pg.evaluate(()=>{__bww.knockDiane();});await pg.waitForTimeout(2500);await pg.evaluate(()=>{__bww.knockDiane();});await pg.waitForTimeout(2500);console.log('knocks',await pg.evaluate(()=>[__bww.MROOMS.gutter.k,__bww.MROOMS.gutter.can.position.y]));
// to the boiler room via the door
await pg.evaluate(()=>{const R=__bww.MROOMS.gutter,d=R.doors.find(d=>d.via==='boiler');const P=__bww.P;P.x=d.x;P.z=d.z});await pg.waitForTimeout(400);console.log('boilerdoor',await st());
await pg.keyboard.press('e');await pg.waitForTimeout(2500);console.log('in boiler',await st());
await pg.evaluate(()=>{window.__free=[895,3.4-30,5,880,-29,-3]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'r-boiler1.png'});
await pg.evaluate(()=>{window.__free=[872,3-30,-2,886,-29,3]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'r-boiler2.png'});
await pg.evaluate(()=>{window.__free=null;__bww.fixValves()});await pg.waitForTimeout(800);
// pound a drain
await pg.evaluate(()=>{const P=__bww.P;P.x=880-4.6;P.z=-1.8;__bww.motelPound()});await pg.waitForTimeout(2500);console.log('after drain',await st());
// back to gutter, cellar round trip
await pg.evaluate(()=>__bww.enterMRoom('gutter','boiler'));await pg.waitForTimeout(1500);
await pg.evaluate(()=>{const R=__bww.MROOMS.gutter,d=R.doors.find(d=>d.via==='cellar');const P=__bww.P;P.x=d.x;P.z=d.z});await pg.waitForTimeout(300);console.log('cellardoor',await st());
await pg.keyboard.press('e');await pg.waitForTimeout(2500);console.log('in cellar',await st());
await pg.evaluate(()=>{const W=__bww,J=W.INDOOR.job,[x,y,z]=J.land;const P=W.P;P.x=x;P.y=y;P.z=z});await pg.waitForTimeout(400);
await pg.keyboard.press('e');await pg.waitForTimeout(2500);console.log('back from cellar',await st());
// exit to lobby
await pg.evaluate(()=>{const R=__bww.MROOMS.gutter,d=R.doors.find(d=>d.via==='lobby');const P=__bww.P;P.x=d.x;P.z=d.z});await pg.waitForTimeout(300);
await pg.keyboard.press('e');await pg.waitForTimeout(2500);console.log('lobby again',await st());
console.log(errs);await b.close()})();
