/* The lost and found board, and checkup day at the vet.  usage: node test/board.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1;
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)};
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false};
  window.go=day=>{__oc.OCF.home();TODAY=day;__oc.OCF.go();if(day!=='vet')__oc.OCF.clear();RUN.spawnTT=99;RUN.noTraffic=true}});
 /* the board */
 const b=await ev(()=>{go('quiet');const B=lfBoard();put(B[0],B[1]+10);const pr=nearThing();tap('KeyZ');const n=(RUN.lf||[]).length,drops=RUN.drops.filter(d=>ITEMS[d.it]&&ITEMS[d.it].lf).length;return{pr:pr&&pr.k,n,drops,name:areaName(CITY,B[0],B[1])}});
 ok(b.pr==='board'&&b.n===3&&b.drops===3,'on the plaza ('+b.name+'): read the board, three notes, and three lost things are out there');
 await pg.waitForTimeout(250);await pg.screenshot({path:path.join(__dirname,'shots','board.png')});
 const r=await ev(()=>{const N=RUN.lf[0],d=RUN.drops.find(d=>d.it===N.it),P=nbPlaces(CITY);const near=Math.round(Math.hypot(d.x-P[N.at][0],d.y-P[N.at][1]));put(d.x,d.y);__oc.step(1/60,20);const got=RUN.pack.includes(N.it);
  const B=lfBoard();put(B[0],B[1]+10);const pr=nearThing();const c0=RUN.drops.filter(x=>x.it==='coin').length;tap('KeyZ');__oc.step(1/60,2);return{near,got,pr:pr&&pr.n,done:!!(SV.lfDone&&SV.lfDone[N.id]),coins:RUN.drops.filter(x=>x.it==='coin').length-c0+RUN.pack.filter(i=>i==='coin').length,msg:banMsg}});
 ok(r.near<80&&r.got,'the lost thing is where the note says; pick it up');
 ok(r.pr==='PIN IT BACK ON THE BOARD'&&r.done&&r.coins>=2&&/A NOTE ON THE BOARD/.test(r.msg),'back at the board: '+r.msg);
 const all=await ev(()=>{SV.lfDone=Object.fromEntries(LFNOTES.map(N=>[N.id,1]));achTick();RUN.lf=null;lfRead();return{badge:!!SV.badges.lostfound,empty:/EMPTY/.test(banMsg)}});
 ok(all.badge&&all.empty,'all eight returned: LOST AND FOUND, and the board says THANK YOU, CAT');
 /* the vet */
 const v=await ev(()=>{go('vet');const V=RUN.vv;return{inside:RUN.inside&&RUN.inside.id,will:!!V&&V.W.mesh,dogs:V&&V.dogs.length}});
 ok(v.inside==='vet'&&v.will==='WILL'&&v.dogs===2,'CHECKUP DAY: the trip starts in the vet\'s waiting room, with Will and two dogs');
 await pg.waitForTimeout(250);await pg.screenshot({path:path.join(__dirname,'shots','vet.png')});
 const g=await ev(()=>{const V=RUN.vv,C=__oc.C;let caught=false;for(let f=0;f<60*20;f++){C.x=V.W.x+16;C.y=V.W.y+8;__oc.step(1/60,1);if(C.eject||state!=='raid')caught=true}const ph=V.ph;
  put(VEXAM[0],VEXAM[1]);C.hp=10;for(let f=0;f<60*6&&V.ph!=='done';f++){C.x=VEXAM[0];C.y=VEXAM[1];__oc.step(1/60,1)}return{caught,ph,done:V.ph,hp:C.hp===catStats().hp,good:SV.stats.vetGood||0}});
 ok(!g.caught&&g.ph==='exam','stay by Will: the techs leave a calm cat alone, then the vet calls you');
 ok(g.done==='done'&&g.hp&&g.good===1,'sit still on the exam spot: a clean bill of health, full health, a treat');
 const o=await ev(()=>{goOutside();return{out:!RUN.inside,esc:SV.stats.vetEscape||0}});
 ok(o.out&&o.esc===0,'out the back door, and the trip goes on');
 const e=await ev(()=>{go('vet');const V=RUN.vv,C=__oc.C;put(250,120);let ph=V.ph;for(let f=0;f<60*12&&V.ph==='wait';f++){C.x=250;C.y=120;__oc.step(1/60,1)}const carried=V.ph==='exam'&&Math.hypot(C.x-VEXAM[0],C.y-VEXAM[1])<20;
  const d=V.dogs[0];put(d.x,d.y-14);C.hp=catStats().hp;const h0=C.hp;C.inv=0;__oc.step(1/60,2);const bit=C.hp<h0;
  goOutside();return{carried,bit,esc:SV.stats.vetEscape||0}});
 ok(e.carried,'wander off Will\'s side: a tech comes for you and carries you to the exam table');
 ok(e.bit,'get too close to the dogs in the waiting room and one lunges');
 ok(e.esc===1,'out the back before the checkup: ESCAPE ARTIST');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
