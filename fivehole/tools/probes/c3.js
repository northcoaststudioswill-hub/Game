const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
for(const [o,vp] of [['l',{width:844,height:390}],['p',{width:390,height:760}]]){
const ctx=await b.newContext({viewport:vp,hasTouch:true,isMobile:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto(GAME+'');await p.waitForTimeout(600);await p.touchscreen.tap(200,200);await p.waitForTimeout(400);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;__fh.start({mode:'s3',tier:3,mates:['erin','june'],bet:0,boost:-1,diff:0});__fh.auto()});
let vis=0,n=0;
for(let i=0;i<6;i++){await p.waitForTimeout(i?2600:6000);await p.screenshot({path:`g_${o}${i}.png`})}
// how often is the puck / you on screen over a simulated stretch
const r=await p.evaluate(()=>{let pin=0,yin=0,n=0;for(let i=0;i<3600;i++){__fh.step(1);if(__fh.SCR!=='match')break;if(i%6===0){__fh.render();const G=__fh.GM;if(G.phase!=='live')continue;const y=G.P[G.you],pk=G.puck;const a=project(pk.x,1,pk.z),c=project(y.x,10,y.z);n++;if(a&&a.x>0&&a.x<VW&&a.y>0&&a.y<VH)pin++;if(c&&c.x>0&&c.x<VW&&c.y>0&&c.y<VH)yin++}}return{n,puckOnScreen:(pin/n).toFixed(3),youOnScreen:(yin/n).toFixed(3)}});
console.log(o,JSON.stringify(r));await ctx.close()}
console.log(errs.join('\n')||'no errors');await b.close()})();
