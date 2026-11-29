/* Little cutscenes at key moments.  usage: node test/cines.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);const shot=n=>pg.screenshot({path:path.join(__dirname,'shots',n+'.png')});
 await ev(()=>{window.__hold=true;window.__cineTest=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1;
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)};window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false};
  window.run=s=>{for(let i=0;i<s*60&&CINE;i++)__oc.step(1/60,1)}});
 /* a wild place */
 const w=await ev(()=>{__oc.OCF.home();TODAY='quiet';__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(30);RUN.cineStart=1;const P=CITY.wilds.find(p=>p.id==='orchard');put(P.x,P.y+P.R*.5);__oc.step(1/60,3);
  const on=!!CINE&&CINE.id==='wild:orchard';const t0=RUN.t;__oc.step(1/60,120);return{on,paused:RUN.t===t0,cam:Math.hypot(CAM.x-P.x,CAM.z-P.y)<5,id:CINE&&CINE.id,dt:RUN.t-t0,d:Math.hypot(CAM.x-P.x,CAM.z-P.y)|0}})
 await pg.waitForTimeout(400);w.cam=await ev(()=>{const P=CITY.wilds.find(p=>p.id==='orchard');return Math.hypot(CAM.x-P.x,CAM.z-P.y)<P.R});ok(w.on&&w.paused&&w.cam,'find a wild place: a slow circle round it, and play waits');
 await shot('cine-wild');
 const sk=await ev(()=>{tap('KeyZ',30);return!CINE});ok(sk,'any button skips it');
 /* treasure */
 const t=await ev(()=>{const T=TREASURES[0];RUN.drops.push({it:T.id,x:C.x+8,y:C.y,tx:C.x+8,ty:C.y,t:0,q:1});__oc.step(1/60,3);const on=CINE&&CINE.id.startsWith('treasure');__oc.step(1/60,90);return on});
 ok(t,'dig up a treasure: round the cat, sparkling');
 await pg.waitForTimeout(400);await shot('cine-treasure');await ev(()=>run(8));
 /* night */
 const n=await ev(()=>{RUN.cineCd=0;__oc.OCF.time(300);__oc.step(1/60,3);const on=CINE&&CINE.id==='night';__oc.step(1/60,150);return on});
 ok(n,'night falls (the first time, always): up over the streetlights');
 await pg.waitForTimeout(400);await shot('cine-night');await ev(()=>run(8));
 /* the van */
 const v=await ev(()=>{RUN.cineCd=0;SV.cineSeen.van=0;delete SV.cineSeen.van;__oc.OCF.home();TODAY='quiet';__oc.OCF.go();RUN.cineStart=1;RUN.cineNight=1;__oc.step(1/60,30);const q=(RUN.vehs||[]).find(v=>v.kind!=='bike');if(!q)return'no car ('+(RUN.vehs||[]).length+')';q.kind='van';put(q.x+100,q.y);__oc.step(1/60,3);const on=CINE&&CINE.id==='van';__oc.step(1/60,80);return on});
 ok(v===true,'animal control turns up near you: a look at the van ('+v+')');
 await pg.waitForTimeout(400);await shot('cine-van');await ev(()=>run(8));
 /* storm and morning, at the start of a trip */
 const s=await ev(()=>{__oc.OCF.home();TODAY='storm';__oc.OCF.go();__oc.step(1/60,120);const on=CINE&&CINE.id==='storm';__oc.step(1/60,60);return on});
 ok(s,'a storm day: it rolls in over the street');
 await pg.waitForTimeout(400);await shot('cine-storm');await ev(()=>run(8));
 const m=await ev(()=>{__oc.OCF.home();TODAY='quiet';__oc.OCF.go();__oc.step(1/60,120);const on=CINE&&CINE.id==='morning';__oc.step(1/60,60);return on});
 ok(m,'heading out: a morning look over the street (the first time; now and then after)');
 await pg.waitForTimeout(400);await shot('cine-morning');await ev(()=>run(8));
 /* a haul */
 const h=await ev(()=>{RUN.pack.length=0;RUN.pack.push('apple','apple','twigs','foil','cap','cap');extractNow();__oc.OCF.home();__oc.step(1/60,3);const on=CINE&&CINE.id==='haul';__oc.step(1/60,100);return on});
 ok(h,'home with a big haul: Erin and Will have something to say');
 await pg.waitForTimeout(400);await shot('cine-haul');await ev(()=>run(8));
 /* settings */
 const o=await ev(()=>{SV.nocine=true;SV.cineSeen={};__oc.OCF.go();__oc.OCF.time(300);__oc.step(1/60,5);const r=!CINE;SV.nocine=false;return r&&setItems().some(x=>x[0]==='cines')});
 ok(o,'CUTSCENES: OFF in settings, and none play');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
