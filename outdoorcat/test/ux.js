/* Just-in-time tips, the pack HUD, yard signs, menu consistency.  usage: node test/ux.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);const shot=n=>pg.screenshot({path:path.join(__dirname,'shots',n+'.png')});
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1;
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)};window.said=[];const sy=say;say=function(m){said.push(m);return sy.apply(this,arguments)};
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false}});
 const a=await ev(()=>{__oc.OCF.home();TODAY='quiet';__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(30);said.length=0;RUN.pack.push('geode');for(let i=0;i<40;i++){banT=0;__oc.step(1/60,1)}
  const one=said.filter(m=>/finds book/.test(m)).length;RUN.pack.length=0;RUN.pack.push('meteorite');for(let i=0;i<40;i++){banT=0;__oc.step(1/60,1)}const two=said.filter(m=>/finds book/.test(m)).length;
  const s=catStats();while(RUN.pack.length<s.pack)RUN.pack.push('cap');for(let i=0;i<20;i++){banT=0;__oc.step(1/60,1)}return{one,two,full:said.some(m=>/ERIN: Your mouth and collar are full/.test(m))}});
 ok(a.one===1&&a.two===1,'a never-seen find in your mouth: the Crow tells you about the finds book, once');
 ok(a.full,'the first full pack: Erin says head home');
 await ev(()=>{const c=CITY.cont.find(c=>c.kind==='can');put(c.x,c.y+12);__oc.step(1/60,3)});await pg.waitForTimeout(300);await shot('ux-hud');
 const w=await pg.evaluate(()=>{const c=CITY.cont.find(c=>c.kind==='can');return!!(PROMPT&&PROMPT.k==='cont')});ok(w,'searching with a full pack warns you (see ux-hud.png)');
 const b=await ev(()=>{said.length=0;RUN.pack.length=0;RUN.pack.push('apple','apple','apple','apple','apple','apple');extractNow();__oc.OCF.home();for(let i=0;i<80;i++){banT=0;__oc.step(1/60,1)}
  return{kinds:said.some(m=>/FOOD, SOFT, BUILD/.test(m)),den:said.some(m=>/box fort in the corner/.test(m))}});
 ok(b.kinds,'home with your first finds: Erin explains the six kinds');
 ok(b.den,'enough of one kind: Erin points at the den');
 const c=await ev(()=>{said.length=0;state='denin';__oc.step(1/60,2);for(let i=0;i<10;i++){banT=0;__oc.step(1/60,1)}const n=said.filter(m=>/Each corner is a room/.test(m)).length;state='home';__oc.step(1/60,2);state='denin';for(let i=0;i<10;i++){banT=0;__oc.step(1/60,1)}return[n,said.filter(m=>/Each corner is a room/.test(m)).length]});
 ok(c[0]===1&&c[1]===1,'first time in the den: what the corners are for, once');
 await ev(()=>{state='home';__oc.OCF.home();put(160,150);__oc.step(1/60,20)});await pg.waitForTimeout(300);await shot('ux-yard');
 await ev(()=>{state='market';__oc.step(1/60,2)});await pg.waitForTimeout(400);const m=await ev(()=>HIT.length);
 ok(m>=5,'the market has tap rows and a BACK button now ('+m+' tap targets)');
 await pg.waitForTimeout(300);await shot('ux-market');
 const t=await ev(()=>{SV.jit={};SV.tutDone=0;SV.tut={i:0};said.length=0;__oc.OCF.go();RUN.pack.push('moonstone');for(let i=0;i<30;i++){banT=0;__oc.step(1/60,1)}return said.some(m=>/finds book/.test(m))});
 ok(!t,'no tips during the first-trip tips');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
