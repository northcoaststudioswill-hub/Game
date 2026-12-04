const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
const VP={l:{width:844,height:390},p:{width:390,height:760}};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
for(const o of ['l','p']){
const ctx=await b.newContext({viewport:VP[o],hasTouch:true,isMobile:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto(GAME+'');await p.waitForTimeout(600);await p.touchscreen.tap(200,200);await p.waitForTimeout(400);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;__fh.start({mode:'s3',tier:3,mates:['erin','june'],bet:0,boost:-1,diff:0})});
await p.waitForTimeout(1500);await p.screenshot({path:`c_${o}_intro.png`});
await p.waitForTimeout(3200);await p.screenshot({path:`c_${o}_face.png`});
const put=(x,z,own)=>p.evaluate(([x,z,own])=>{const G=__fh.GM,y=G.P[G.you];G.phase='live';y.x=x;y.z=z;y.vx=y.vz=0;y.st='skate';if(own){G.puck.own=y;G.puck.gown=null}},[x,z,own]);
await put(40,0,1);await p.waitForTimeout(900);await p.screenshot({path:`c_${o}_att.png`});
await put(-120,30,1);await p.waitForTimeout(1200);await p.screenshot({path:`c_${o}_own.png`});
await put(105,-40,1);await p.waitForTimeout(1200);await p.screenshot({path:`c_${o}_deep.png`});
// puck behind you
await p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you],pk=G.puck;y.x=60;y.z=20;pk.own=null;pk.gown=null;pk.x=-90;pk.z=-30;pk.vx=pk.vz=0});await p.waitForTimeout(700);await p.screenshot({path:`c_${o}_behind.png`});
await p.evaluate(()=>__fh.hub());await p.waitForTimeout(900);await p.screenshot({path:`c_${o}_hub.png`});
await ctx.close()}
console.log(errs.join('\n')||'no errors');await b.close()})();
