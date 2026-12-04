/* What the blind bots (test/bots.js) ran into, fixed: tapping past the intro's last card, a cat that stopped dead on the
   edge of a tree trunk, a lobby a lone player could not get out of, and tutorial tips that waited forever on a move
   (sneaking, jumping up) a player never tries.  usage: node test/botfixes.js */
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
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
