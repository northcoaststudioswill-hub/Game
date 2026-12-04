const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// the stick zones' quick-tap forwarding, checked in-page with real TouchEvents (no rig latency)
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await b.newContext({...devices['iPhone 13 landscape']});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});
const r=await p.evaluate(async()=>{const out={};
 const fire=(el,type,x,y,id)=>{const t=new Touch({identifier:id,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent(type,{touches:type==='touchend'?[]:[t],changedTouches:[t],cancelable:true,bubbles:true}))};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 for(const [zid,id] of [['stickzone',21],['rzone',22]]){const z=document.getElementById(zid),rc=z.getBoundingClientRect(),x=rc.left+rc.width*.5,y=rc.top+rc.height*.4;
  for(const [hold,mv] of [[0,0],[120,0],[200,0],[320,0],[60,14]]){tapXY=null;fire(z,'touchstart',x,y,id);if(hold)await wait(hold);if(mv)fire(z,'touchmove',x+mv,y,id);fire(z,'touchend',x+mv,y,id);out[zid+' hold'+hold+(mv?' moved'+mv:'')]=tapXY?'TAP':'stick'}}
 return out});
console.log(JSON.stringify(r,null,1));console.log(errs.join('\n')||'no errors');await b.close()})();
