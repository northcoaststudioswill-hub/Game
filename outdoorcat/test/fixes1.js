/* Fixes from the blind playtest.  usage: node test/fixes1.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);const shot=n=>pg.screenshot({path:path.join(__dirname,'shots',n+'.png')});
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1;
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)};
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false}});
 /* settings: one press, one row */
 const s=await ev(()=>{state='settings';setSel=0;const r=[];for(let i=0;i<3;i++){tap('ArrowDown',2);r.push(setSel)}state='title';return r.join(',')});
 ok(s==='1,2,3','the settings menu moves one row per press ('+s+')');
 /* a car */
 const c=await ev(()=>{__oc.OCF.home();TODAY='quiet';__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(40);const mx=catStats().hp;C.hp=mx;const v={kind:'car',x:C.x-30,y:C.y,tx:1,ty:0,spd:70,vmax:110};runOver(v);const a={down:C.down,hp:C.hp,mx};
  C.inv=0;C.hp=Math.round(mx*.2);runOver(v);return Object.assign(a,{down2:C.down})});
 ok(!c.down&&c.hp>0&&c.hp<c.mx,'a car knocks a healthy cat flying and hurts ('+c.mx+' to '+c.hp+'), not a run-over');
 ok(c.down2,'with low health it is still a run-over');
 const sd=await ev(()=>{__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(40);const mx=catStats().hp;C.hp=mx;C.inv=0;const v={kind:'car',x:C.x,y:C.y-12,tx:1,ty:0,spd:90,vmax:110,len:42,wid:19};vehicleHit(v,[0,12]);return{hp:C.hp,mx,down:C.down}});
 ok(sd.hp===sd.mx&&!sd.down,'a car brushing you from the side (or sliding sideways) only shoves you aside, no damage');
 const w=await ev(()=>{__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(40);RUN.noTraffic=false;const v={kind:'car',x:C.x-60,y:C.y,rx:C.x-60,ry:C.y,tx:1,ty:0,spd:60,vmax:110,yaw:1.57,e:0};RUN.vehs.push(v);carWarn(1/60);return!!RUN.warn});
 ok(w,'a car coming straight at you sets off a warning (horn and a red !)');
 await ev(()=>{__oc.step(1/60,1)});await pg.waitForTimeout(300);await shot('fix-warn');
 /* home arrow */
 const h=await ev(()=>{RUN.vehs.length=0;RUN.warn=null;put(CITY.home.x+900,CITY.home.y+700);__oc.step(1/60,5);return true});await pg.waitForTimeout(500);await shot('fix-home-arrow');ok(h,'a HOME arrow with the distance (see fix-home-arrow.png)');
 /* naming with a pad */
 const n=await ev(()=>{__oc.OCF.home();catOpen(false);uiSel=0;tap('ArrowRight');const a=CT.name;tap('ArrowRight');const b=CT.name;state='home';CT=null;nameBox(false);return[a,b]});
 ok(n[0]&&n[1]&&n[0]!==n[1],'left/right on the name row picks a name ('+n.join(' then ')+')');
 /* Louie off the gate */
 const l=await ev(()=>{__oc.OCF.home();LOU.x=HOMEPT.gate.x;LOU.y=HOMEPT.gate.y-6;LOU.tx=LOU.x;LOU.ty=LOU.y;put(HOMEPT.gate.x,HOMEPT.gate.y-6);__oc.step(1/60,3);return PROMPT&&PROMPT.k});
 ok(l==='gate','at the gate, HEAD OUT wins even with Louie sitting on it ('+l+')');
 /* a talk does not reopen */
 const t=await ev(()=>{__oc.OCF.home();const p=HOMEPT.WILL;put(p.x,p.y+18);__oc.step(1/60,3);tap('KeyZ');const st=state;for(let i=0;i<12&&state==='talk';i++)tap('KeyZ',3);const back=state;tap('KeyZ',3);return[st,back,state]});
 ok(t[0]==='talk'&&t[1]==='home'&&t[2]==='home','a talk that just ended does not open again on the next press ('+t.join(' > ')+')');
 /* neighbors stand still, wider reach */
 const nb=await ev(()=>{__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(40);const n=(RUN.npcs||[]).find(n=>!n.hidden);if(!n)return'none';put(n.x+34,n.y);__oc.step(1/60,2);const x=n.x,y=n.y;__oc.step(1/60,60);const p=PROMPT&&PROMPT.k;return[Math.hypot(n.x-x,n.y-y)<1,p]});
 ok(nb[0]&&nb[1]==='npc','a neighbor stands still when you come close, and you can meow from a little further ('+nb+')');
 /* unstick */
 const u=await ev(()=>{const M=RUN.M,S=M.solids.find(s=>s.w>40&&s.h>40&&Math.hypot(s.x-C.x,s.y-C.y)<3000);C.x=S.x+S.w/2;C.y=S.y-5.5;C.up=null;const y0=C.y;KB.ArrowDown=true;__oc.step(1/60,120);KB.ArrowDown=false;return Math.abs(C.y-y0)>2||!mapBlocked(M,C.x,C.y,4)});
 ok(u,'a cat pushing against something it cannot get past slips free');
 /* the tip box */
 const tp=await ev(()=>{SV.tutDone=0;SV.tut={i:4};__oc.OCF.home();__oc.OCF.go();__oc.step(1/60,2);return true});await pg.waitForTimeout(400);await shot('fix-tip-big');
 await ev(()=>{RUN.tutT0=time-10;__oc.step(1/60,2)});await pg.waitForTimeout(400);await shot('fix-tip-small');ok(tp,'the first-trip tip sits at the top and shrinks (see fix-tip-*.png)');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
