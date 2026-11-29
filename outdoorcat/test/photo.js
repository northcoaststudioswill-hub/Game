/* The collar cam and the scrapbook, and the phone controls.  usage: node test/photo.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=3;
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)};
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;CAM.init=false};window.N=id=>RUN.npcs.find(n=>n.id===id);
  window.go=day=>{__oc.OCF.home();if(day)TODAY=day;__oc.OCF.go();__oc.OCF.clear();RUN.spawnTT=99};window.talkAll=n=>{nbTalk(n);for(let i=0;i<20&&RUN.nbTalk;i++)nbTalk(n)}});
 /* the gift */
 const g=await ev(()=>{TODAY='quiet';go('quiet');const before=!!SV.cam;tap('KeyQ');const no=!!__oc.C.camOn;const b=N('BOTTIE');put(b.x+10,b.y);talkAll(b);return{before,no,after:!!SV.cam}});
 ok(!g.before&&!g.no&&g.after,'no cam at first; Lil Bottie lends you his collar cam');
 /* the viewfinder and a snap */
 const s=await ev(()=>{const C=__oc.C;put(CITY.home.x,CITY.home.y+60);C.ax=1;C.ay=0;RUN.foes=[];const e=__oc.OCF.foe('goose',C.x+70,C.y+4);e.st='idle';tap('KeyQ');const on=!!C.camOn,best=bestSubject(photoSubjects());
  const sw=C.swing;tap('KeyZ');const A=SV.album||{};return{on,best:best&&best.n,nw:best&&best.nw,got:!!A['s:goose'],film:RUN.film,claw:C.swing>0&&sw<=0}});
 ok(s.on&&s.best==='GOOSE'&&s.nw,'SELECT: through the collar cam, the viewfinder names what is in the frame (NEW: GOOSE)');
 ok(s.got&&s.film===11&&!s.claw,'A snaps (no claw swipe): the goose goes in the scrapbook, 11 shots left');
 await ev(()=>new Promise(r=>{window.__hold=false;requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__hold=true;r()}))}));
 const im=await ev(()=>{const e=SV.album['s:goose'];return e&&e.img?e.img.length:0});
 ok(im>800,'the scrapbook keeps the actual picture (a '+im+'-byte copy of the screen)');
 const again=await ev(()=>{const C=__oc.C,g=RUN.foes.find(e=>e.kind==='goose');if(g){g.x=C.x+70;g.y=C.y+4;g.flee=0}C.camOn=true;C.down=false;C.ax=1;C.ay=0;const n0=Object.keys(SV.album).length;tap('KeyZ');return Object.keys(SV.album).length===n0&&RUN.film===10});
 ok(again,'the same goose again: a photo, but nothing new for the book');
 /* moments */
 const m=await ev(()=>{const C=__oc.C,r={};go('storm');put(CITY.home.x,CITY.home.y+60);C.ax=1;C.ay=0;C.camOn=true;RUN.flash=1;r.light=photoSubjects()[0].k;
  go('quiet');const P=nbPlaces(CITY);put(P.school[0],P.school[1]);RUN.t=41;RUN.recessW={};RUN.recess=null;__oc.step(1/60,2);/* face a way with a clear view */let dir=0;for(let k=0;k<16;k++){const a=k/16*6.283,x=C.x+Math.cos(a)*70,y=C.y+Math.sin(a)*70;if(!mapBlocked(CITY,x,y,6)&&mapLOS(CITY,C.x,C.y,x,y)){dir=a;break}}C.ax=Math.cos(dir);C.ay=Math.sin(dir);
  const k=RUN.recess.kids;k.forEach((p,i)=>{p.x=C.x+C.ax*(60+i*2)-C.ay*((i%3)-1)*4;p.y=C.y+C.ay*(60+i*2)+C.ax*((i%3)-1)*4;p.recess=RUN.recess});
  r.recess=photoSubjects().some(s=>s.k==='m:recess');return r});
 ok(m.light==='m:lightning'&&m.recess,'MOMENTS: lightning over the street, recess ('+JSON.stringify(m)+')');
 /* the flash at night */
 const fl=await ev(()=>{const C=__oc.C;go('quiet');put(CITY.home.x,CITY.home.y+60);C.ax=1;C.ay=0;RUN.t=RAID.night+30;RUN.foes=[];const e=__oc.OCF.foe('raccoon',C.x+50,C.y);C.camOn=true;photoSnap();return e.flee>0});
 ok(fl,'a flash at night: the raccoon in the frame jumps and runs');
 /* milestones */
 const ms=await ev(()=>{for(const k of['squirrel','crow','raccoon','skunk','deer','owl','hawk'])SV.album['s:'+k]={n:k,trip:1};photoMilestones();return{deco:!!SV.deco.owned.album,scout:!!SV.photoScout}});
 ok(ms.deco&&ms.scout,'eight animals: Scout puts your photos in his field guide (a scrapbook stand for the yard)');
 /* out of film */
 const of=await ev(()=>{RUN.film=0;const n=Object.keys(SV.album).length;photoSnap();return Object.keys(SV.album).length===n});
 ok(of,'twelve shots a trip, then OUT OF FILM');
 /* the scrapbook screen */
 const ab=await ev(()=>{state='pause';pauseFrom='raid';tap('KeyQ');const a=state;return a});
 await pg.waitForTimeout(300);await pg.screenshot({path:path.join(__dirname,'shots','scrapbook.png')});
 const ab2=await ev(()=>{tap('KeyX');return state});
 ok(ab==='album'&&ab2==='pause','SELECT on the pause screen opens the scrapbook; B closes it');
 /* the phone */
 const ph=await ev(()=>{document.body.classList.add('touch');touchSeen=true;state='raid';const el=q=>document.querySelector(q);const w=el('.tb[data-b=a]').getBoundingClientRect().width;
  const C=__oc.C;C.camOn=false;TS.latch.sel=true;__oc.step(1/60,1);const cam=!!C.camOn;C.camOn=false;
  const car=CITY.cars[0];put(car.x+car.w/2,car.y-9);C.ax=0;C.ay=1;return{w,cam}});
 await ev(()=>new Promise(r=>{window.__hold=false;requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__hold=true;r()}))}));
 const ph2=await ev(()=>({ready:document.querySelector('.tb[data-b=dash]').classList.contains('ready'),camBtn:getComputedStyle(document.querySelector('.tb[data-b=sel]')).display}));
 ok(ph.w>=86,'phone: bigger buttons (CLAW '+ph.w+'px), and each one catches a touch a little outside its edge');
 ok(ph.cam&&ph2.camBtn!=='none','phone: a CAM button once you have the cam, and it works');
 ok(ph2.ready,'phone: right by a car, POUNCE lights up (and the spot is marked on the ground)');
 await pg.screenshot({path:path.join(__dirname,'shots','phone-perch.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
