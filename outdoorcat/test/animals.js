/* The newer animals and the loot gradient, checked one at a time.  usage: node test/animals.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForTimeout(500);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=f=>pg.evaluate(f);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear()});
 /* skunk: walk up to it, it stamps, sprays; you get hurt, slowed and stinky; things notice you from further away */
 const sk=await ev(()=>{const C=__oc.C;let x=CITY.home.x,y=CITY.home.y+40;for(let k=0;k<60&&(mapBlocked(CITY,x,y,8)||mapBlocked(CITY,x+30,y,8));k++)y+=4;__oc.OCF.tp(x,y);const e=__oc.OCF.foe('skunk',x+30,y);e.t=0;const hp=C.hp;__oc.step(1/60,120);
  const got=__oc.RUN().clouds.length>0||C.stink>0;__oc.step(1/60,120);return{cloud:got,stink:+C.stink.toFixed(1),lost:Math.round(hp-C.hp)}});
 ok(sk.cloud&&sk.stink>0&&sk.lost>0,'skunk sprays when you get close: stink '+sk.stink+'s, lost '+sk.lost+' hp');
 const see=await ev(()=>{const C=__oc.C;__oc.RUN().clouds=[];__oc.OCF.clear();const e=__oc.OCF.foe('alleycat',C.x+150,C.y);C.stink=10;__oc.step(1/60,60);const a=e.al;__oc.OCF.clear();const f=__oc.OCF.foe('alleycat',C.x+150,C.y);C.stink=0;__oc.step(1/60,60);return[a,f.al]});
 ok(see[0]&&!see[1],'an alley cat 150 away smells a stinky cat ('+see[0]+') but not a clean one ('+see[1]+')');
 /* goose: comes at you near its creek, gives up once you leave its patch */
 const g=await ev(()=>{const R=__oc.RUN(),C=__oc.C;R.clouds=[];C.stink=0;C.hp=60;const s=CITY.spawns.find(s=>s.kind==='goose');__oc.OCF.clear();__oc.OCF.tp(s.x+40,s.y);const e=__oc.OCF.foe('goose',s.x,s.y);const hp=C.hp;__oc.step(1/60,180);const hit=hp-C.hp;
  let away=0;for(let i=0;i<400;i++){const dx=C.x-s.x,dy=C.y-s.y,l=Math.hypot(dx,dy)||1;C.x+=dx/l*1.2;C.y+=dy/l*1.2;mapCollide(CITY,C,5);__oc.step(1/60,1);away=Math.max(away,Math.hypot(e.x-e.hx,e.y-e.hy))}__oc.step(1/60,300);
  return{hit:Math.round(hit),chased:Math.round(away),home:Math.round(Math.hypot(e.x-e.hx,e.y-e.hy)),al:e.al}});
 ok(g.hit>0&&g.chased>60&&g.home<40,'goose attacks ('+g.hit+' hp), chases '+g.chased+' then goes back to '+g.home+' from its spot');
 /* loot: the same dumpster table near home and far away */
 const L=await ev(()=>{const t=CONT.dump.table,c=(far)=>{let n=0;for(let i=0;i<4000;i++)if(ITEMS[rollTable(t,false,far)].r>0)n++;return n/4000};return[c(0),c(.5),c(1)].map(v=>Math.round(v*100))});
 ok(L[0]<L[1]&&L[1]<L[2],'dumpster: good stuff '+L[0]+'% at home, '+L[1]+'% halfway, '+L[2]+'% at the far edge');
 const fr=await ev(()=>{const f=(x,y)=>+farness(x,y).toFixed(2);const H=CITY.home;return{home:f(H.x,H.y),plaza:f(...CITY.spots.fair),king:f(...CITY.spots.king),grove:f(...CITY.spots.parkE),marigold:f(...CITY.spots.parkW)}});
 ok(fr.home===0&&fr.king>.5,'how far each place counts as: '+JSON.stringify(fr));
 console.log(errs.length?'ERRORS '+errs.join('\n'):'no errors');console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails||errs.length?1:0)})();
