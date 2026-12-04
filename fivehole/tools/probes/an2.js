const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:420,height:420}})).newPage();p.on('pageerror',e=>console.log('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});
console.log(await p.evaluate(()=>{const y=GM.P[GM.you];GM.puck.own=y;const Sx=ANIM.get(y.id);const f=skF(y);f.prot=1;const a=hockeyPose(f,Sx);f.prot=0;const b0=hockeyPose(f,Sx);const o={};for(const k in a)if(Math.abs(a[k]-b0[k])>.01)o[k]=[+a[k].toFixed(2),+b0[k].toFixed(2)];return JSON.stringify({st:f.st,has:f.has,land:f.land,diff:o})}));await b.close()})();
