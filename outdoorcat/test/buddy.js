/* Better together: back out again, watching, crawl and call, the team-job pointer, a haul that can be done.  usage: node test/buddy.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:1100,height:620}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'),{timeout:180000});await pg.waitForFunction(()=>window.__oc,null,{timeout:180000});
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 const start=n=>ev(n=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.stats.trips=5;SV.introSeen=1;SV.team={score:0,jobs:0,n};
  window.KB=__oc.KEYS;window.tap=(k,f)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,f||1)};state='lobby';LOBBY=[];tap('KeyZ');tap('Comma');for(const s of LOBBY){s.row=5;s.ready=true;s.justJoined=false}tap('KeyZ',2);RUN.noTraffic=true;return state},n);
 await start(0);
 /* home, then back out */
 const h=await ev(()=>{const P2=PARTY[1];useP(P2);RUN.pack=['cap'];partyHome();useP(PARTY[0]);const v1=P2.val,n1=P2.n;tap('Comma',2);const early=P2.out;
  __oc.step(1/60,60*4+5);tap('Comma',5);const back=!P2.out,sp=P2.c.space,hp=P2.c.hp;useP(P2);RUN.pack=['cap','cap'];partyHome();useP(PARTY[0]);return{early,back,sp,v1,n1,n2:P2.n,state}});
 ok(h.early==='home','home on the porch: not straight back out (it takes a few seconds)');
 ok(h.back&&h.sp==='city','after banking, A sends the cat back out while a friend is still out');
 ok(h.n2===h.n1+2,'banking twice adds up ('+h.n1+' then '+h.n2+' things)');
 /* out cold: back out after a while, with the loot gone */
 const k=await ev(()=>{const P2=PARTY[1];P2.out=null;useP(P2);catReset(C.x,C.y);RUN.pack=['cap'];C.hp=0;knockedOut();useP(PARTY[0]);
  const x0=P2.c.x,y0=P2.c.y;const keep=readDev;readDev=d=>d.id==='kb2'?{mx:1,my:0,pa:false}:keep(d);__oc.step(1/60,60);readDev=keep;const crawled=Math.hypot(P2.c.x-x0,P2.c.y-y0);
  const rings=RUN.rings.length;tap('Comma',2);const called=P2.called>0&&RUN.rings.length>rings;
  P2.downT=46;__oc.step(1/60,2);const out=P2.out;tap('Comma',2);const tooSoon=P2.out;__oc.step(1/60,60*11);tap('Comma',3);
  return{crawled,called,out,tooSoon,back:!P2.out,pack:P2.s.pack.length,lost:P2.lostSum}});
 ok(k.crawled>5&&k.crawled<20,'a downed cat crawls, slowly ('+k.crawled.toFixed(1)+' in a second)');
 ok(k.called,'a downed cat can call for help (A)');
 ok(k.out==='ko'&&k.tooSoon==='ko'&&k.back,'out cold: back out after a short wait, not at once');
 ok(k.pack===0&&k.lost>=1,'what was lost stays lost (lost '+k.lost+')');
 /* watching: the waiting player's view follows the friend */
 const w=await ev(()=>{const P2=PARTY[1];useP(P2);C.hp=0;knockedOut();P2.downT=46;useP(PARTY[0]);__oc.step(1/60,3);const keep=[P2.c.x,P2.c.y];C.x+=300;let seen=null;const sr=sceneRaid;sceneRaid=function(){if(CUR===P2)seen=[C.x,C.y];return sr.apply(this,arguments)};partyScene(1/60);sceneRaid=sr;
  return{seen,me:[PARTY[0].c.x,PARTY[0].c.y],kept:Math.hypot(P2.c.x-keep[0],P2.c.y-keep[1])<1}});
 ok(w.seen&&Math.hypot(w.seen[0]-w.me[0],w.seen[1]-w.me[1])<1&&w.kept,'a waiting player watches the friend still out');
 /* not after dark */
 const d=await ev(()=>{RUN.t=RAID.night+1;const P2=PARTY[1];P2.backT=99;tap('Comma',3);return P2.out});
 ok(d==='ko','after dark there is no going back out');
 /* both out: the trip ends as before */
 const e=await ev(()=>{useP(PARTY[0]);RUN.pack=[];partyHome();__oc.step(1/60,3);return{state,lost:RUN.pres.map(p=>p.lost)}});
 ok(e.state==='pend','everyone home or out: the trip is over');
 ok(e.lost[1]>=1,'the end screen counts everything a cat lost over the trip ('+e.lost.join('/')+')');
 /* the heavy haul: close to the shelter, and two cats leaning on it move it */
 await start(1);
 const hl=await ev(()=>{const T=RUN.team,S=T.sack,d0=Math.hypot(S.x-T.to[0],S.y-T.to[1]),los=mapLOS(CITY,S.x,S.y,T.to[0],T.to[1]);
  const keep=readDev;let dir=[0,0];readDev=d=>(d.id==='kb1'||d.id==='kb2')?{mx:dir[0],my:dir[1]}:keep(d);
  /* one cat alone: it does not move, and the cat does not walk through it */
  const ux=(T.to[0]-S.x)/d0,uy=(T.to[1]-S.y)/d0;PARTY[0].c.x=S.x-ux*15;PARTY[0].c.y=S.y-uy*15;PARTY[1].c.x=S.x-ux*200;PARTY[1].c.y=S.y-uy*200+40;const s0=[S.x,S.y];
  dir=[ux,uy];readDev=d=>d.id==='kb1'?{mx:ux,my:uy}:d.id==='kb2'?{mx:0,my:0}:keep(d);let md=99;for(let f=0;f<60;f++){__oc.step(1/60,1);md=Math.min(md,Math.hypot(PARTY[0].c.x-S.x,PARTY[0].c.y-S.y))}const alone=Math.hypot(S.x-s0[0],S.y-s0[1]),through=md<S.r+4;
  PARTY[1].c.x=S.x-ux*15-uy*5;PARTY[1].c.y=S.y-uy*15+ux*5;PARTY[0].c.x=S.x-ux*15+uy*5;PARTY[0].c.y=S.y-uy*15-ux*5;
  let t=0;for(;t<60*40&&!T.done;t++){const dx=T.to[0]-S.x,dy=T.to[1]-S.y,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;
   PARTY.forEach((p,i)=>{const bx=S.x-ux*13-uy*(i?4:-4),by=S.y-uy*13+ux*(i?4:-4),cx=p.c.x,cy=p.c.y,ahead=(cx-S.x)*ux+(cy-S.y)*uy;
    if(ahead>-8){const sd=(cx-S.x)*-uy+(cy-S.y)*ux>=0?1:-1;p.dir=Math.atan2(by+ux*sd*20-cy,bx-uy*sd*20-cx)}else if(Math.hypot(bx-cx,by-cy)>5)p.dir=Math.atan2(by-cy,bx-cx);else p.dir=Math.atan2(dy,dx)});
   readDev=d=>{const p=PARTY.find(q=>q.dev===d);return p?{mx:Math.cos(p.dir),my:Math.sin(p.dir)}:keep(d)};RUN.foes=[];__oc.step(1/60,1)}
  readDev=keep;return{d0,los,alone,through,done:T.done,secs:t/60}});
 ok(hl.d0>200&&hl.d0<470&&hl.los,'the sack falls in sight of the shelter, a good shove away ('+Math.round(hl.d0)+')');
 ok(hl.alone<2&&!hl.through,'one cat alone cannot move the sack, or walk through it');
 ok(hl.done,'two cats leaning on it get it to the shelter ('+hl.secs.toFixed(1)+'s)');
 /* the team-job pointer */
 await start(0);
 const tp=await ev(()=>{const t=teamTarget(PARTY[0]);let drew=0;const ct=ctext;ctext=function(s){if(/THE BUNNY \d+m/.test(s))drew++;return ct.apply(this,arguments)};drawHud();ctext=ct;return{t:t&&t.n,drew}});
 ok(tp.t==='THE BUNNY'&&tp.drew===2,'each player gets a pointer to the team job ('+tp.t+', '+tp.drew+' drawn)');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 await br.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})();
