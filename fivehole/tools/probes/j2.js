const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await b.newContext({...devices['iPhone 13 landscape']});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();enterHub();closeAll();S.jobs=null;const J=jobsToday();J.on=['shovel','coal','film','cans'];layout()});await p.waitForTimeout(1200);
const cdp=await ctx.newCDPSession(p);const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts});const sl=ms=>p.waitForTimeout(ms);
const tapAt=async(x,y)=>{await T('touchStart',[{x,y,id:5}]);await sl(60);await T('touchEnd',[]);await sl(500)};
await p.evaluate(()=>{const B=BANK.find(b=>b.id==='trish'),q=bankPos(B),y=GM.P[0];y.land=1;y.x=q.x;y.z=q.z-9;y.vx=y.vz=0;B.walk=0;B.x=q.x;B.z=q.z;B.yaw=q.yaw});await sl(700);
const R={};R.labels=await p.evaluate(()=>['a','b'].map(k=>document.querySelector('[data-b='+k+']').textContent).join('/'));
// tap the talk panel (bottom middle of the picture)
const pt=await p.evaluate(()=>{const rc=stage.getBoundingClientRect();return{x:rc.left+rc.width/2,y:rc.top+(VH-30)/VH*rc.height}});await tapAt(pt.x,pt.y);R.took=await p.evaluate(()=>jobsToday().st.shovel);
await p.evaluate(()=>{const y=GM.P[0];y.z-=25;y.yaw=Math.PI});await sl(300);
const sb=await p.evaluate(()=>{const r=document.querySelector('[data-b=b]').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}});const n0=await p.evaluate(()=>S.life.snowballs||0);await tapAt(sb.x,sb.y);R.threw=(await p.evaluate(()=>S.life.snowballs||0))-n0;
await p.screenshot({path:OUT+'/j2_phone.png'});console.log(JSON.stringify(R));console.log(errs.join('\n')||'no errors');await b.close()})();
