const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.52 touch fuzz on an iPhone: real CDP touches (one, two and three fingers, drags, taps, holds) all over the screen through
// the real frame loop, in the hub, a 3 on 3 and a half-ice 1 on 1. Reads the hiccup log after. node tfz.js [sec=25]
const SEC=+process.argv[2]||25;
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const ctx=await b.newContext({...devices['iPhone 13 landscape']});const p=await ctx.newPage();const pe=[];p.on('pageerror',e=>pe.push(e.message));
const cdp=await ctx.newCDPSession(p);await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
const W=844,H=390;let seed=5;const rnd=()=>{seed=Math.imul(seed^(seed>>>15),2246822519)+1013904223>>>0;return seed/4294967296};
const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((q,i)=>({x:q[0],y:q[1],id:i}))});
for(const sc of['hub','s3','p1']){
 await p.evaluate(sc=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');S.errs=[];S.hc=5000;closeAll();if(sc==='hub')enterHub();else if(sc==='s3')__fh.start({mode:'s3',tier:1,mates:['erin','june'],bet:0,boost:-1});else __fh.start({mode:'p1',tier:0,cap:'erin',bet:0,boost:-1,pond:'erin',diff:1})},sc);
 const t0=Date.now();let n=0;
 for(let ms=0;ms<SEC*1000;){const k=1+((rnd()*3)|0),pts=[];for(let i=0;i<k;i++)pts.push([rnd()*W,rnd()*H]);await T('touchStart',pts);const steps=(rnd()*6)|0;
  for(let s=0;s<steps;s++){for(const q of pts){q[0]=Math.max(1,Math.min(W-1,q[0]+(rnd()-.5)*120));q[1]=Math.max(1,Math.min(H-1,q[1]+(rnd()-.5)*120))}await T('touchMove',pts);const d=16+((rnd()*60)|0);await p.clock.runFor(d);ms+=d}
  await T('touchEnd',[]);const d=30+((rnd()*200)|0);await p.clock.runFor(d);ms+=d;n++;
  if(n%40===0){const st=await p.evaluate(()=>({scr:__fh.SCR,menus:__fh.MENUS.length}));if(st.menus>2)await p.evaluate(()=>closeAll())}}
 const r=await p.evaluate(()=>({errs:(S.errs||[]).map(e=>e.n+'x '+e.m+' @ '+e.at),scr:__fh.SCR,menus:__fh.MENUS.map(m=>m.title),phase:__fh.GM&&__fh.GM.phase}));
 await p.screenshot({path:OUT+'/tfz_'+sc+'.png'});console.log(sc,n+' gestures',((Date.now()-t0)/1000|0)+'s',JSON.stringify(r))}
console.log(pe.length?pe.slice(0,5):'no page errors');await b.close()})();
