const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// touch right-stick flick with the puck = a shot, phone held tall
const {chromium}=require('playwright');
(async()=>{const W=390,H=844;const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(800);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:15000});
const cdp=await ctx.newCDPSession(p);const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
for(let k=0;k<3;k++){
 await p.evaluate(()=>{const y=GM.P[GM.you],pk=GM.puck;pk.own=y;y.st='skate';pk.x=y.x;pk.z=y.z;for(const q of GM.P)if(q!==y){q.x=y.x+60;q.z=40}});
 await p.waitForTimeout(250);await p.evaluate(()=>{window.__mx=0;window.__ow=GM.puck.own&&GM.puck.own.name;const f=()=>{const pk=GM.puck;__mx=Math.max(__mx,Math.hypot(pk.vx,pk.vz));if(window.__on)requestAnimationFrame(f)};window.__on=1;requestAnimationFrame(f)});
 const x=W-150+k*20,y=H-300;await T('touchStart',[{x,y,id:5}]);await p.waitForTimeout(60);
 for(let i=1;i<=4;i++){await T('touchMove',[{x,y:y-i*14,id:5}]);await p.waitForTimeout(16)}
 await p.waitForTimeout(80);await T('touchEnd',[]);await p.waitForTimeout(350);
 console.log('flick',k,await p.evaluate(()=>{const pk=GM.puck;window.__on=0;return JSON.stringify({before:__ow,max:Math.round(__mx),own:pk.own?pk.own.name:null,v:Math.round(Math.hypot(pk.vx,pk.vz)),shots:GM.P[GM.you].stat?GM.P[GM.you].stat.s:'?'})}))}
console.log(errs.join('\n')||'no errors');await b.close()})();
