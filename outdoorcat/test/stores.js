/* The main road's stores: each one a designed building with a front you can find, shop bays with a door, an awning
   and a sign, a walk from the door out to the street or lot, and places a cat can get up to (the awnings, and the roof
   by the ladder round the back).  usage: node test/stores.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage();const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 const a=await ev(()=>{const M=CITY;let bays=0,doorsOpen=0,signs=0,awn=0,garage=0,named=0,bare=0,bigBare=0;
  for(const m of STORES){if(!m.bays.length){bare++;const F=storeFrame(m);if(F.FW>=40&&F.FD>=30&&m.w*m.h>=1200)bigBare++;continue}
   for(const B of m.bays){bays++;if(B.name)named++;if(B.awning)awn++;else if(B.kind==='auto'||B.kind==='storage')garage++;
    /* just out from the door is open ground */
    const F=storeFrame(m),q=F.wp(B.lx,F.FD/2+10);if(!mapBlocked(M,q[0],q[1],5))doorsOpen++}}
  return{n:STORES.length,bays,named,doorsOpen,awn,garage,bare,bigBare,lot:M.lotFill}});
 ok(a.n>40&&a.bays>60,'the shop buildings are designed stores: '+a.n+' buildings, '+a.bays+' shop fronts');
 ok(a.named===a.bays,'every shop front has its name up');
 ok(a.awn+a.garage===a.bays,'every shop front has an awning, or roll-up doors if it is a garage ('+a.awn+' awnings, '+a.garage+' garages)');
 ok(a.doorsOpen/a.bays>.95,'the ground just out from each door is open: '+a.doorsOpen+' of '+a.bays);
 ok(a.bigBare===0,'no building big enough for a shop is left a blank slab ('+a.bare+' slivers left plain)');
 /* the walk out from a shop reaches the street or the lot */
 const w=await ev(()=>{const M=CITY;let n=0,reach=0;for(const m of STORES)for(const B of m.bays){const F=storeFrame(m);n++;
   const q=F.wp(B.lx,F.FD/2+12);if(storePath(M,q[0],q[1],30))reach++}return{n,reach}});
 ok(w.reach/w.n>.9,'walk out of any shop and a paved way takes you to the sidewalk, the street or the lot: '+w.reach+' of '+w.n);
 /* the kitty bits: up onto an awning, and up the ladder to the roof */
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.stats.trips=5;SV.introSeen=1;__oc.OCF.home();TODAY='quiet';state='home';__oc.OCF.go();__oc.OCF.clear();RUN.noTraffic=true});
 const p=await ev(()=>{const C=__oc.C,M=CITY;const put=(x,y)=>{C.x=x;C.y=y;C.vx=C.vy=0;C.up=null;C.z=0;C.jA=null;C.down=false;C.hp=999};let aw=null,rf=null;
  for(const m of STORES){const F=storeFrame(m);if(!aw)for(const B of m.bays){if(!B.awning)continue;const q=F.wp(B.lx,F.FD/2+13);if(mapBlocked(M,q[0],q[1],5))continue;put(q[0],q[1]);const d=F.wp(B.lx,0);const dx=d[0]-q[0],dy=d[1]-q[1],l=Math.hypot(dx,dy);C.ax=dx/l;C.ay=dy/l;
    const P=perchNear(M,C);if(P&&P.perch==='awning'){jumpUp(P);for(let i=0;i<40;i++)__oc.step(1/60,1);aw={up:!!C.up,z:C.z,h:B.awning.h};break}}
   if(!rf&&m.ladder&&!mapBlocked(M,m.ladder.x,m.ladder.y,5)){put(m.ladder.x,m.ladder.y);const dx=m.x+m.w/2-C.x,dy=m.y+m.h/2-C.y,l=Math.hypot(dx,dy);C.ax=dx/l;C.ay=dy/l;const P=perchNear(M,C);
    if(P&&P.perch==='roof'){jumpUp(P);for(let i=0;i<40;i++)__oc.step(1/60,1);rf={up:!!C.up,z:C.z,h:m.roof.h}}}
   if(aw&&rf)break}
  return{aw,rf}});
 ok(p.aw&&p.aw.up,'a cat out front can jump up onto a shop awning'+(p.aw?' ('+Math.round(p.aw.h)+' up)':''));
 ok(p.rf&&p.rf.up,'and round the back, up the ladder onto the roof'+(p.rf?' ('+Math.round(p.rf.h)+' up)':''));
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
