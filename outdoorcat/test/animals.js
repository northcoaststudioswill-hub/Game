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
 const see=await ev(()=>{const C=__oc.C;__oc.RUN().clouds=[];__oc.OCF.clear();__oc.C.down=false;state='raid';RUN.overT=0;RUN.result=null;{let y=CITY.home.y+30;for(let x=CITY.home.x;x<CITY.home.x+900;x+=10)if(!mapBlocked(CITY,x,y,8)&&!mapBlocked(CITY,x+150,y,8)&&mapLOS(CITY,x,y,x+150,y)){__oc.OCF.tp(x,y);break}}const e=__oc.OCF.foe('alleycat',C.x+150,C.y);C.stink=10;__oc.step(1/60,60);const a=e.aw>=1;__oc.OCF.clear();__oc.C.down=false;state='raid';RUN.overT=0;RUN.result=null;const f=__oc.OCF.foe('alleycat',C.x+150,C.y);C.stink=0;__oc.step(1/60,60);return[a,f.aw>=1]});
 ok(see[0]&&!see[1],'an alley cat 150 away smells a stinky cat ('+see[0]+') but not a clean one ('+see[1]+')');
 /* goose: comes at you near its creek, gives up once you leave its patch */
 const g=await ev(()=>{const R=__oc.RUN(),C=__oc.C;R.clouds=[];C.stink=0;C.hp=60;const s=CITY.spawns.find(s=>s.kind==='goose');__oc.OCF.clear();__oc.C.down=false;state='raid';RUN.overT=0;RUN.result=null;__oc.OCF.tp(s.x+40,s.y);const e=__oc.OCF.foe('goose',s.x,s.y);const hp=C.hp;let warned=0;for(let i=0;i<360;i++){__oc.step(1/60,1);if(!warned&&e.prov>0)warned=+(i/60).toFixed(1)}const hit=hp-C.hp;
  let away=0;const ux=(C.x-s.x)/(Math.hypot(C.x-s.x,C.y-s.y)||1),uy=(C.y-s.y)/(Math.hypot(C.x-s.x,C.y-s.y)||1);for(let i=0;i<400;i++){C.kx=C.ky=0;C.daze=0;C.x=s.x+ux*(40+i*1.2);C.y=s.y+uy*(40+i*1.2);__oc.step(1/60,1);away=Math.max(away,Math.hypot(e.x-e.hx,e.y-e.hy))}__oc.step(1/60,300);
  return{hit:Math.round(hit),warned,chased:Math.round(away),home:Math.round(Math.hypot(e.x-e.hx,e.y-e.hy)),al:e.al}});
 ok(g.warned>0&&g.hit>0&&g.chased>60&&g.home<80,'goose honks a warning ('+g.warned+'s), you stay, it comes at you ('+g.hit+' hp), chases '+g.chased+' then goes back to '+g.home+' from its spot');
 /* loot: the same dumpster table near home and far away */
 const L=await ev(()=>{const t=CONT.dump.table,c=(far)=>{let n=0;for(let i=0;i<4000;i++)if(ITEMS[rollTable(t,false,far)].r>0)n++;return n/4000};return[c(0),c(.5),c(1)].map(v=>Math.round(v*100))});
 ok(L[0]<L[1]&&L[1]<L[2],'dumpster: good stuff '+L[0]+'% at home, '+L[1]+'% halfway, '+L[2]+'% at the far edge');
 const fr=await ev(()=>{const f=(x,y)=>+farness(x,y).toFixed(2);const H=CITY.home;return{home:f(H.x,H.y),plaza:f(...CITY.spots.fair),king:f(...CITY.spots.king),grove:f(...CITY.spots.parkE),marigold:f(...CITY.spots.parkW)}});
 ok(fr.home===0&&fr.king>.5,'how far each place counts as: '+JSON.stringify(fr));
 /* trees: up you go; the dog waits, gives up; a raccoon follows you up */
 const tr=await ev(()=>{const R=__oc.RUN(),C=__oc.C,K=__oc.KEYS;R.clouds=[];C.stink=0;C.hp=60;C.inv=0;__oc.OCF.clear();__oc.C.down=false;state='raid';RUN.overT=0;RUN.result=null;
  const t=CITY.trees.find(t=>Math.hypot(t.x-CITY.home.x,t.y-CITY.home.y)>300&&!mapBlocked(CITY,t.x+12,t.y,6)&&!mapBlocked(CITY,t.x+40,t.y,12));__oc.OCF.tp(t.x+12,t.y);
  K.ShiftLeft=true;__oc.step(1/60,2);K.ShiftLeft=false;__oc.step(1/60,20);const up=!!C.up;
  const dog=__oc.OCF.foe('dog',t.x+40,t.y,{al:true,aw:1});const hp=C.hp;__oc.step(1/60,60*9);const dogHit=hp-C.hp,dogGone=!dog.al;
  __oc.OCF.clear();__oc.C.down=false;state='raid';RUN.overT=0;RUN.result=null;C.hp=60;C.inv=0;const rc=__oc.OCF.foe('raccoon',t.x+30,t.y,{al:true,aw:1,mad:99});__oc.step(1/60,60*6);const rcHit=60-C.hp;
  K.ShiftLeft=true;__oc.step(1/60,2);K.ShiftLeft=false;__oc.step(1/60,20);return{up,dogHit,dogGone,rcHit,down:!C.up}});
 ok(tr.up&&tr.dogHit===0&&tr.dogGone,'climbed a tree: the dog could not reach (lost '+tr.dogHit+' hp) and gave up');
 ok(tr.rcHit>0&&tr.down,'a raccoon you picked a fight with climbed up after the cat ('+tr.rcHit+' hp), and POUNCE jumps down');
 /* finding the way: an alley cat on the far side of a house comes around it */
 const pf=await ev(()=>{const C=__oc.C;C.up=null;C.z=0;C.hp=999;__oc.OCF.clear();__oc.C.down=false;state='raid';RUN.overT=0;RUN.result=null;
  const B=CITY.blds.filter(b=>b.w>130&&b.h>30&&b.h<120&&Math.hypot(b.x-CITY.home.x,b.y-CITY.home.y)>400&&!mapBlocked(CITY,b.x+b.w/2,b.y-24,8)&&!mapBlocked(CITY,b.x+b.w/2,b.y+b.h+24,8)&&(!CITY.limY||b.y-40>CITY.limY(b.x+b.w/2))).sort((a,b)=>b.w-a.w)[0];
  __oc.OCF.tp(B.x+B.w/2,B.y-24);const e=__oc.OCF.foe('alleycat',B.x+B.w/2,B.y+B.h+24,{al:true,aw:1,mad:99});let n=0,best=1e9;for(;n<60*15;n++){__oc.step(1/60,1);best=Math.min(best,Math.hypot(e.x-C.x,e.y-C.y));if(best<26)break}
  return{secs:+(n/60).toFixed(1),best:+best.toFixed(1),size:[Math.round(B.w),Math.round(B.h)]}});
 ok(pf.best<26,'an angry alley cat behind a '+pf.size.join('x')+' house walked around it to the cat in '+pf.secs+'s');
 /* BIG TOM: leaps from a distance, calls the alley cats at half health, and can be beaten */
 const tom=await ev(()=>{const C=__oc.C,K=__oc.KEYS,R=__oc.RUN();__oc.OCF.clear();__oc.C.down=false;state='raid';RUN.overT=0;RUN.result=null;C.up=null;C.hp=9999;C.inv=0;const sp=CITY.spawns.find(s=>s.kind==='tom');__oc.OCF.tp(sp.x-100,sp.y);
  const e=__oc.OCF.foe('tom',sp.x,sp.y,{al:true,aw:1});let leaps=0,adds=0,f=0,wasBig=false;const hp0=C.hp;
  for(let i=0;i<60*4;i++){if(e.big&&!wasBig)leaps++;wasBig=!!e.big;C.x=sp.x-100;C.y=sp.y;__oc.step(1/60,1);C.hp=Math.max(C.hp,100)}
  for(;f<60*90&&!e.dead;f++){if(e.big&&!wasBig)leaps++;wasBig=!!e.big;const d=Math.hypot(e.x-C.x,e.y-C.y);K.KeyZ=d<34&&f%8<3;__oc.step(1/60,1);C.hp=Math.max(C.hp,100)}
  K.KeyZ=false;adds=e.added?2:0;return{dead:!!e.dead,secs:Math.round(f/60),leaps,adds}});
 ok(tom.dead&&tom.leaps>0&&tom.adds>=2,'BIG TOM: leapt '+tom.leaps+' times, called '+tom.adds+' alley cats, beaten in '+tom.secs+'s of clawing');
 /* a rainy day: fewer animals, and a dumpster does not wake the street */
 const rain=await ev(()=>{state='home';TODAY='quiet';__oc.OCF.go();const n0=__oc.RUN().foes.length;state='home';TODAY='rain';__oc.OCF.go();const n1=__oc.RUN().foes.length;
  const R=__oc.RUN(),C=__oc.C,dm=CITY.cont.find(c=>c.kind==='dump');__oc.OCF.clear();__oc.C.down=false;state='raid';RUN.overT=0;RUN.result=null;__oc.OCF.tp(dm.x,dm.y+20);const e=__oc.OCF.foe('alleycat',dm.x+118,dm.y+30);e.wt=99;e.rest=true;
  R.search={c:dm,t:0};__oc.KEYS.KeyZ=true;__oc.step(1/60,100);__oc.KEYS.KeyZ=false;return{n0,n1,woke:e.al,sky:skyNow()[3]}});
 ok(rain.n1<rain.n0*.8&&!rain.woke,'rainy day: '+rain.n1+' animals out instead of '+rain.n0+', and the dumpster did not wake the alley cat');
 console.log(errs.length?'ERRORS '+errs.join('\n'):'no errors');console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails||errs.length?1:0)})();
