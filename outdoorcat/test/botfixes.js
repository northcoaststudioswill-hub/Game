/* What the blind bots (test/bots.js) ran into, fixed: tapping past the intro's last card, a cat that stopped dead on the
   edge of a tree trunk, a lobby a lone player could not get out of, tutorial tips that waited forever on a move
   (sneaking, jumping up) a player never tries, a yard with no way out shown, a search left hanging up on a fence, and
   a car top you could only leave with the jump button.  usage: node test/botfixes.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc,null,{timeout:120000});
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.introSeen=1;
  window.st=n=>__oc.step(1/60,n);window.tap=(k,n)=>{__oc.KEYS[k]=true;st(2);__oc.KEYS[k]=false;st(n||3)}});
 /* the intro: tap through every card to the end */
 const it=await ev(()=>{state='menu';introStart('menu');let err=null;try{for(let i=0;i<400&&state==='intro';i++){tap('KeyZ',8)}}catch(e){err=e.message}return{state,err}});
 ok(!it.err&&it.state==='menu','tapping past the last card of the intro ends it cleanly ('+(it.err||it.state)+')');
 /* the trunk: walking right, just clipping its corner, the cat goes round */
 const tr=await ev(()=>{__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear();const t=CITY.solids.find(s=>s.w===8&&s.h===8&&!mapBlocked(CITY,s.x-30,s.y+2,5)&&!mapBlocked(CITY,s.x+40,s.y+2,5)&&!mapBlocked(CITY,s.x-30,s.y-12,5)&&!mapBlocked(CITY,s.x+40,s.y-12,5));
  __oc.OCF.tp(t.x-30,t.y+2);st(2);__oc.KEYS.KeyD=true;st(90);__oc.KEYS.KeyD=false;return{x0:t.x,x:C.x}});
 ok(tr.x>tr.x0+20,'walking into the edge of a tree trunk, the cat eases round it (stopped at '+Math.round(tr.x-tr.x0)+' past its left side)');
 /* the lobby: one player joins, B leaves the seat, B again goes back */
 const lb=await ev(()=>{state='menu';LOBBY=[];state='lobby';st(3);tap('KeyZ');const n1=LOBBY.length;tap('KeyS');tap('KeyX');const n2=LOBBY.length;tap('KeyX');return{n1,n2,state}});
 ok(lb.n1===1&&lb.n2===0&&lb.state==='menu','alone in PLAY TOGETHER: A sits down, B gets up (from any row), B again is the menu ('+JSON.stringify(lb)+')');
 /* the tutorial: a tip that is never taken moves on */
 const tu=await ev(()=>{SV.tutDone=0;SV.stats.trips=0;SV.tut=null;__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear();SV.tut={i:1};const i0=SV.tut.i;st(60*47);return{i0,i:SV.tut.i}});
 ok(tu.i0===1&&tu.i===2,'never sneaking, the SNEAK tip still gives way to the next one ('+tu.i0+' > '+tu.i+')');
 /* a leaf pile searched before anything else on the trip */
 const lf=await ev(()=>{__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear();st(2);RUN.yl={actors:[],t:99,dogs:true};RUN.cont=RUN.cont||[];RUN.cont.push({kind:'leaves',x:C.x,y:C.y,id:'lf1'});RUN.looted.lf1=1;let err=null;try{yardLifeTick(1/60);yardLifeTick(1/60)}catch(e){err=e.message}return err});
 ok(!lf,'a leaf pile searched first does not break the yard life ('+(lf||'fine')+')');
 /* the way out: after a while at home the gate is shown; a look in the stash does not start the wait over; close to it, it goes */
 const wy=await ev(()=>{__oc.OCF.home();__oc.OCF.tp(160,60);st(60*5);const early=!!wayOn();st(60*11);const on=wayOn();state='stash';st(30);state='home';st(2);const kept=!!wayOn();
  __oc.OCF.tp(HOMEPT.gate.x,HOMEPT.gate.y-20);st(3);const near=!!wayOn();return{early,on:on&&on.n,kept,near}});
 ok(!wy.early&&wy.on==='THE GATE: OUT ON A TRIP'&&wy.kept&&!wy.near,'poking about the yard, after a while the gate is pointed out, and a look in the stash keeps it ('+JSON.stringify(wy)+')');
 /* perched with a search going: the search stops (it used to hang, holding A forever) */
 const ps=await ev(()=>{__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear();st(2);const c=RUN.M.cont[0];RUN.search={c,t:0};C.up={x:C.x,y:C.y,h:14,perch:'fence'};C.upT=0;__oc.KEYS.KeyZ=true;st(3);__oc.KEYS.KeyZ=false;const r=RUN.search;C.up=null;C.z=0;return r===null});
 ok(ps,'jumping up onto something drops the search under way');
 /* on a car: lean one way and you hop off that side, clear of it */
 const hc=await ev(()=>{__oc.OCF.clear();const car=CITY.solids.find(s=>s.car&&s.w<30&&!mapBlocked(CITY,s.x+s.w+16,s.y+s.h/2,5)&&!mapBlocked(CITY,s.x-16,s.y+s.h/2,5));
  const cx=car.x+car.w/2,cy=car.y+car.h/2;__oc.OCF.tp(cx,cy);C.up={x:cx,y:cy,h:12,perch:'car'};C.upT=1;C.z=12;__oc.KEYS.KeyD=true;st(40);__oc.KEYS.KeyD=false;return{up:!!C.up,past:C.x-(car.x+car.w)}});
 ok(!hc.up&&hc.past>0,'up on a parked car, leaning right hops off the right side, clear of it ('+JSON.stringify(hc)+')');
 /* the skid steer at the build site: the same red ! a car gives, before it runs you down */
 const sk=await ev(()=>{if(!RUN.site||!RUN.site.skid)return{none:true};const K=RUN.site.skid;if(!RUN.site.crew.length)RUN.site.crew.push({x:K.x,y:K.y});
  RUN.vehs=[];RUN.warn=null;K.yaw=0;__oc.OCF.tp(K.x,K.y+30);carWarn(1/60);const w=RUN.warn&&RUN.warn.kind;__oc.OCF.tp(K.x+60,K.y+30);carWarn(1/60);return{w,off:RUN.warn}});
 ok(sk.none||sk.w==='skid'&&!sk.off,'the skid steer coming at you shows the warning, and not when you are off its line ('+JSON.stringify(sk)+')');
 /* the den's decor chest, pressed from just out of reach: no broken den screen (it used to pick room -1 and crash) */
 const dd=await ev(()=>{__oc.OCF.home();state='denin';st(2);const p=denInTargets().find(t=>t.k==='deco');__oc.OCF.tp(p.x,p.y+p.r+3);PROMPT=p;let err=null;
  try{PROMPT=p;__oc.KEYS.KeyZ=true;st(1);__oc.KEYS.KeyZ=false;st(3);if(state==='den'){tap('KeyZ')}}catch(e){err=e.message}return{err,state,sel:denSel}});
 ok(!dd.err&&dd.sel>=0&&(dd.state==='dendeco'||dd.state==='denin'),'the decor chest, pressed from the edge of its reach: nothing breaks (out of reach, it stays shut) ('+JSON.stringify(dd)+')');
 /* the keys screen: a pad or a tap cannot start waiting for a keyboard key, and a wait with no key lets go by itself */
 const ks=await ev(()=>{state='keys';keySel=0;remapAct=null;st(3);DEV.touch.pr.a=true;keysUpdate();const tap1=remapAct;DEV.touch.pr.a=false;
  remapAct='a';remapT=time;st(60*9);const left=remapAct;remapAct=null;tap('KeyX');return{tap1,left,state}});
 ok(!ks.tap1&&!ks.left&&ks.state==='settings','the CONTROLS screen: a tap does not leave it waiting for a key, a wait lets go on its own, B goes back ('+JSON.stringify(ks)+')');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
