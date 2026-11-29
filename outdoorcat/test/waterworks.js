/* Marcus Waterworks: the build, the lazy river, the valve, the pool party; and the second music pass.  usage: node test/waterworks.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=3;
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;CAM.init=false};window.N=id=>RUN.npcs.find(n=>n.id===id);
  window.go=day=>{__oc.OCF.home();if(day)TODAY=day;__oc.OCF.go();__oc.OCF.clear();RUN.spawnTT=99};window.talkAll=n=>{nbTalk(n);for(let i=0;i<20&&RUN.nbTalk;i++)nbTalk(n)}});
 const a=await ev(()=>{TODAY='quiet';go('quiet');const W=wwSite(CITY),m=N('MARCUS'),H=CITY.marH;return{site:!!W,m:!!m,d:m?Math.round(Math.hypot(m.x-W.x,m.y-W.y)):-1,behind:W.y<H.y,st:wwStage(),houses:houseList().filter(h=>h.id==='MARCUS').length}});
 ok(a.site&&a.behind&&a.m&&a.d<80,'Marcus is out back next door at the Waterworks ('+a.d+' units from the trench)');
 ok(a.st===0&&a.houses===1,'it starts as a dirt trench; Marcus is still one house to pick, not two');
 /* the seals */
 const s1=await ev(()=>{const m=N('MARCUS'),C=__oc.C;put(m.x+10,m.y);talkAll(m);talkAll(m);const q0=nbS('MARCUS').given;for(let i=0;i<5;i++)RUN.pack.push('band');put(m.x+10,m.y);talkAll(m);
  const W=wwSite(CITY);put(W.x+WWR,W.y);C.wet=0;__oc.step(1/60,2);return{q0,st:wwStage(),wet:C.wet>0}});
 ok(s1.q0&&s1.st===1&&s1.wet,'THE SEALS: five rubber bands and the trench fills; step in and you are wet');
 /* the impeller */
 const s2=await ev(()=>{const m=N('MARCUS'),C=__oc.C;put(m.x+10,m.y);talkAll(m);const d=RUN.drops.find(d=>d.it==='q_impeller'),P=nbPlaces(CITY);const at=d?Math.round(Math.hypot(d.x-P.culvert[0],d.y-P.culvert[1])):-1;
  RUN.pack.push('q_impeller');put(m.x+10,m.y);talkAll(m);const st=wwStage();
  /* ride a floatie */const W=wwSite(CITY),f=RUN.wwFl[0];put(W.x+Math.cos(f.a)*WWR,W.y+Math.sin(f.a)*WWR);C.wet=0;const a0=Math.atan2(C.y-W.y,C.x-W.x);for(let i=0;i<120;i++){__oc.step(1/60,1)}const a1=Math.atan2(C.y-W.y,C.x-W.x);
  return{at,st,moved:+Math.abs(wrapA(a1-a0)).toFixed(2),dry:!(C.wet>0),rides:SV.stats.rides||0}});
 ok(s2.at>=0&&s2.at<30,'THE IMPELLER is down at the culvert, where the storm drain comes out');
 ok(s2.st===2&&s2.moved>.4&&s2.dry&&s2.rides===1,'it flows: on a flamingo floatie the cat goes round, dry ('+s2.moved+' rad in 2s)');
 /* the valve */
 const v=await ev(()=>{const W=wwSite(CITY),C=__oc.C;put(W.valve[0],W.valve[1]);C.ax=0;C.ay=1;const pr=nearThing();const rel=nbS('MARCUS').rel,d0=RUN.drops.length;wwValve();
  return{pr:pr&&pr.k,drained:RUN.wwDrained,fl:RUN.puddles.filter(p=>p.flood).length,drops:RUN.drops.length-d0,rel:+(rel-nbS('MARCUS').rel).toFixed(2),again:!!wwNear()}});
 ok(v.pr==='valve'&&v.drained&&v.fl>=5&&v.drops>=4,'OPEN THE VALVE: the river drains into the street and the garage junk washes out ('+v.drops+' things)');
 ok(v.rel>=.5&&!v.again,'Marcus likes you less (BRO), and it only happens once a trip');
 /* the slide, the floatie, the party */
 const s3=await ev(()=>{const m=N('MARCUS');for(let i=0;i<6;i++)RUN.pack.push('cap');put(m.x+10,m.y);talkAll(m);talkAll(m);return{st:wwStage(),deco:!!SV.deco.owned.floatie}});
 ok(s3.st===3&&s3.deco,'THE SLIDE: six caps, a waterslide off the garage roof, and a flamingo floatie for your yard');
 const pp=await ev(()=>{__oc.OCF.home();const day=TODAY;__oc.OCF.go();__oc.OCF.clear();RUN.spawnTT=99;const W=wwSite(CITY),C=__oc.C;
  const at=RUN.npcs.filter(n=>Math.hypot(n.x-W.x,n.y-W.y)<160).length,all=RUN.npcs.length,rel0=nbS('GASGUY').rel;put(W.x,W.y+WWR+40);let wings=0;for(let i=0;i<60*20;i++){__oc.step(1/60,1);C.hp=60}
  wings=RUN.drops.filter(d=>d.it==='wing').length+RUN.pack.filter(i=>i==='wing').length;const mus=musMoodNow();__oc.OCF.home();const next=TODAY;return{day,at,all,wings,rel:+(nbS('GASGUY').rel-rel0).toFixed(2),mus,next}});
 ok(pp.day==='pool','the next trip is the POOL PARTY');
 ok(pp.at>=pp.all-1,'the whole street is in his back yard ('+pp.at+' of '+pp.all+')');
 ok(pp.wings>=1&&pp.rel>=.3,'they toss the cat wings ('+pp.wings+') and everyone likes you more for coming');
 ok(pp.mus==='pool'&&pp.next!=='pool','the pool party has its own tune; it happens once');
 /* close friends: the hose */
 const hj=await ev(()=>{go('quiet');const W=wwSite(CITY),C=__oc.C;put(W.x,W.y+WWR+20);nbS('MARCUS').rel=4.2;const m=N('MARCUS');m.hj=0;const e=__oc.OCF.foe('dog',W.x+60,W.y+40);e.al=true;e.mad=5;e.hunt=true;wwUpdate(1/60);return{flee:e.flee>0,jet:!!RUN.wwJet}});
 ok(hj.flee&&hj.jet,'close friends with Marcus: HYDRO JET, the dog chasing you gets the hose');
 /* music */
 const mu=await ev(()=>{const r={};state='raid';TODAY='storm';go('storm');r.storm=musMoodNow();go('quiet');const P=nbPlaces(CITY);put(P.gas[0],P.gas[1]);RUN.t=40;r.south=musMoodNow();put(CITY.home.x,CITY.home.y+40);r.home=musMoodNow();
  RUN.t=RAID.night-30;RUN.heistT=0;RUN.heistDone=false;put(P.drive[0]+60,P.drive[1]);heistUpdate(1/60);const J=RUN.heist;if(J){J.ph='work';r.heist=musMoodNow()}return r});
 ok(mu.storm==='storm'&&mu.south==='south'&&mu.home==='day'&&mu.heist==='heist','music: storm, down south, home, the job ('+JSON.stringify(mu)+')');
 const jg=await ev(()=>{audioWake();const L=[];const s0=snd;snd=(f)=>{L.push(f)};const P=nbPlaces(CITY);put(P.school[0],P.school[1]);bell();return new Promise(r=>setTimeout(()=>{snd=s0;r(L.filter(f=>f>=523).length)},1600))});
 ok(jg>=10,'the school bell, then a little recess jingle');
 await ev(()=>{__oc.SV().nb.MARCUS.q=3;go('pool');const W=wwSite(CITY);put(W.x+10,W.y+WWR+34);RUN.t=60;__oc.step(1/60,30)});await pg.waitForTimeout(500);await pg.screenshot({path:path.join(__dirname,'shots','waterworks.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
