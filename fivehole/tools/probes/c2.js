const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await b.newContext({viewport:{width:844,height:390}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(400);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;__fh.start({mode:'s3',tier:1,mates:['erin','june'],bet:0,boost:-1,diff:0})});
await p.waitForTimeout(4700);
const st=()=>p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you],C=G.cam;return{x:+y.x.toFixed(1),z:+y.z.toFixed(1),ex:+C.ex.toFixed(1),ez:+C.ez.toFixed(1),ey:+C.ey.toFixed(1),pkx:+G.puck.x.toFixed(1)}});
await p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you];G.phase='live';y.x=0;y.z=0;y.vx=y.vz=0;G.puck.own=y;G.puck.gown=null});
const a=await st();await p.keyboard.down('KeyW');await p.waitForTimeout(700);await p.keyboard.up('KeyW');const b2=await st();console.log('W (up) moved dx',(b2.x-a.x).toFixed(1),'dz',(b2.z-a.z).toFixed(1));
await p.keyboard.down('KeyD');await p.waitForTimeout(700);await p.keyboard.up('KeyD');const c=await st();console.log('D (right) moved dx',(c.x-b2.x).toFixed(1),'dz',(c.z-b2.z).toFixed(1));
// screen position of you and the puck when puck is far behind
await p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you],pk=G.puck;for(const q of G.P)if(q!==y)q.human='x';y.x=70;y.z=20;pk.own=null;pk.gown=null;pk.x=-100;pk.z=-40;pk.vx=pk.vz=0});
await p.waitForTimeout(2500);await p.evaluate(()=>{const pk=__fh.GM.puck;pk.x=-100;pk.z=-40;pk.vx=pk.vz=0;pk.own=null});await p.waitForTimeout(300);await p.screenshot({path:'c_behind2.png'});console.log(JSON.stringify(await st()));
// goal highlight
await p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you],pk=G.puck;for(const q of G.P)if(q!==y)q.human=null;y.x=95;y.z=6;pk.own=y});await p.waitForTimeout(500);
await p.keyboard.down('ArrowUp');await p.waitForTimeout(90);await p.keyboard.up('ArrowUp');
let ph;for(let i=0;i<40;i++){await p.waitForTimeout(100);ph=await p.evaluate(()=>__fh.GM.phase);if(ph==='goal')break}
if(ph!=='goal'){await p.evaluate(()=>{const G=__fh.GM,pk=G.puck;pk.own=null;pk.gown=null;pk.shooter=G.P[G.you];pk.x=116;pk.z=0;pk.vx=420;pk.vz=0;pk.y=1;pk.hot=true;for(const g of G.G)if(g)g.z=20});await p.waitForTimeout(200);ph=await p.evaluate(()=>__fh.GM.phase)}
console.log('phase',ph);await p.waitForTimeout(900);await p.screenshot({path:'c_goal.png'});await p.waitForTimeout(2600);await p.screenshot({path:'c_aftergoal.png'});
// TV option still works
await p.evaluate(()=>{__fh.S.set.cam=1});await p.waitForTimeout(600);await p.screenshot({path:'c_tv.png'});
await p.evaluate(()=>{__fh.S.set.cam=2});await p.waitForTimeout(600);await p.screenshot({path:'c_high.png'});
await p.evaluate(()=>{__fh.S.set.cam=0});
// hub: skate around, camera swings
await p.evaluate(()=>__fh.hub());await p.waitForTimeout(500);
const hs=()=>p.evaluate(()=>{const G=__fh.GM,y=G.P[0];return{x:+y.x.toFixed(0),z:+y.z.toFixed(0),yaw:+G.cam.yaw.toFixed(2)}});
console.log('hub',JSON.stringify(await hs()));await p.keyboard.down('KeyD');await p.waitForTimeout(1500);await p.keyboard.up('KeyD');console.log('hub after D',JSON.stringify(await hs()));
await p.keyboard.down('KeyS');await p.waitForTimeout(1200);await p.keyboard.up('KeyS');console.log('hub after S',JSON.stringify(await hs()));await p.screenshot({path:'c_hub2.png'});
await p.keyboard.down('KeyW');await p.waitForTimeout(1500);await p.keyboard.up('KeyW');console.log('hub after W',JSON.stringify(await hs()));await p.screenshot({path:'c_hub3.png'});
console.log(errs.join('\n')||'no errors');await b.close()})();
