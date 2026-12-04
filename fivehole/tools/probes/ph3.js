const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
for(const dn of ['iPhone 13','iPhone SE landscape']){const ctx=await b.newContext({...devices[dn]});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'?playtest');await p.waitForTimeout(900);
const on=await p.evaluate(()=>__fh.S.set.pt);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});await p.evaluate(()=>{const G=GM,y=G.P[G.you];G.puck.own=y;y.x=tdir(y.team)*40;y.z=0});await p.waitForTimeout(400);
const cdp=await ctx.newCDPSession(p);const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts});
const z=await p.evaluate(()=>{const r=document.getElementById('rzone').getBoundingClientRect();return{x:r.left+r.width*.6,y:r.top+r.height*.65}});
await T('touchStart',[{x:z.x,y:z.y,id:7}]);await T('touchMove',[{x:z.x,y:z.y+30,id:7}]);await p.waitForTimeout(150);
const mid=await p.evaluate(()=>({path:RSG.path.join(''),w:RSG.w}));
await T('touchMove',[{x:z.x,y:z.y-35,id:7}]);await p.waitForTimeout(40);await T('touchEnd',[]);await p.waitForTimeout(250);
const log=await p.evaluate(()=>({lo:PT.lo.join(' < '),fps:PT.fps}));
await p.screenshot({path:'phone/pt_'+dn.replace(/ /g,'')+'.png'});console.log(dn,JSON.stringify({on,mid,log}));await ctx.close()}
console.log(errs.join('\n')||'no errors');await b.close()})();
