/* Play Together team jobs: distract and grab, heavy haul, corner the rat.  usage: node test/teamjobs.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:1100,height:620}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();
  window.party=job=>{state='home';SV.team={score:0,jobs:0,n:['grab','haul','rat'].indexOf(job)};const d1=mkDev('tq1','A'),d2=mkDev('tq2','B');partyStart([{seat:0,dev:d1,look:{name:'AA',coat:0,collar:0},house:'HOME'},{seat:1,dev:d2,look:{name:'BB',coat:2,collar:1},house:'HOME'}]);
   RUN.vehs=[];RUN.peds=[];RUN.npcs=[];RUN.noTraffic=true;RUN.foes=RUN.foes.filter(e=>e.guard||e.team);for(const p of PARTY){p.c.hp=999;p.c.inv=0}return PARTY};
  window.tick=(n,f)=>{for(let i=0;i<n;i++){if(f)f(i);__oc.step(1/60,1);for(const p of PARTY){p.c.hp=Math.max(p.c.hp,500);p.c.down=false}}}});
 /* distract and grab */
 const gr=await ev(()=>{const[A,B]=party('grab');const T=RUN.team,d=RUN.drops.find(d=>d.it==='q_bunny'),dog=T.dog;
  tick(30,()=>{A.c.x=d.x+6;A.c.y=d.y})/* A tries while the dog is on it */;const blocked=!(A===CUR?RUN.pack:A.s.pack).includes('q_bunny')&&RUN.drops.includes(d);
  A.c.x=d.x-150;A.c.y=d.y;tick(60*5,()=>{B.c.x=dog.x+30;B.c.y=dog.y})/* B stands in his face until he comes for it */;const mad=dog.mad>0;
  tick(60*3,i=>{B.c.x+=1.6})/* B leads him off */;const away=Math.round(Math.hypot(dog.x-d.x,dog.y-d.y));
  tick(40,()=>{A.c.x=d.x;A.c.y=d.y});const got=(A===CUR?RUN.pack:A.s.pack).includes('q_bunny');
  tick(20,()=>{A.c.x=T.to[0];A.c.y=T.to[1]});return{blocked,mad,away,got,done:T.done,score:T.score}});
 ok(gr.blocked,'Bean\'s bunny: one cat alone cannot take it while the dog is lying on it');
 ok(gr.mad&&gr.away>45&&gr.got,'the other cat got the dog worked up and led him off ('+gr.away+' away), the first grabbed the bunny');
 ok(gr.done&&gr.score===100,'carried to Mama\'s porch: job done, +100 team score');
 await ev(()=>{partyQuit();partyLeave()});
 /* heavy haul */
 const hl=await ev(()=>{const[A,B]=party('haul');const T=RUN.team,S=T.sack,x0=S.x;
  tick(60,()=>{A.c.x=S.x-12;A.c.y=S.y;A.c.x+=0})/* one cat alone */;const solo=Math.round(S.x-x0);
  let px=S.x;tick(60*2,i=>{A.c.x=px-12+i*.5;A.c.y=S.y-6;B.c.x=px-12+i*.5;B.c.y=S.y+6});const two=Math.round(S.x-x0);
  S.x=T.to[0]+30;S.y=T.to[1];tick(5,()=>{A.c.x=S.x-12;A.c.y=S.y-6;B.c.x=S.x-12;B.c.y=S.y+6});tick(60,i=>{A.c.x-=.6;B.c.x-=.6});return{solo,two,done:T.done}});
 ok(hl.solo===0&&hl.two>15&&hl.done,'the birdseed: one cat cannot budge it (moved '+hl.solo+'), two cats pushing together move it ('+hl.two+'), pushed to the shelter: done');
 await ev(()=>{partyQuit();partyLeave()});
 /* corner the rat */
 const rt=await ev(()=>{const[A,B]=party('rat');const T=RUN.team,e=T.rat;useP(A);C.x=e.x-12;C.y=e.y;C.ax=1;C.ay=0;C.combo=0;e.wt=99;e.rest=true;clawHit();const alone=!e.dead;
  tick(1);B.c.x=e.x+20;B.c.y=e.y;A.c.x=e.x-20;A.c.y=e.y;tick(20,()=>{if(e.dead)return;B.c.x=e.x+20;B.c.y=e.y;A.c.x=e.x-20;A.c.y=e.y});return{alone,dead:!!e.dead,done:T.done,d:Math.round(Math.hypot(e.x-A.c.x,e.y-A.c.y)),near:catsNear(e.x,e.y,38).length,kind:e.kind,inFoes:RUN.foes.includes(e),coop:coop()}});
 ok(rt.alone&&rt.dead&&rt.done,'the big rat: one cat swiping alone, it slips away; two cats close in from both sides: caught, job done');
 /* the end: team score with the loot */
 const en=await ev(()=>{const[A,B]=PARTY;useP(B);RUN.pack.push('tuna','cap');RUN.leftHome=true;partyHome();useP(A);partyHome();__oc.step(1/60,2);return{state,team:RUN.teamScore,all:SV.team.score,jobs:SV.team.jobs}});
 ok(en.state==='pend'&&en.team>=100+30&&en.jobs>=1,'end of the trip: team score +'+en.team+' (the job plus what came home), all time '+en.all);
 await pg.waitForTimeout(250);await pg.screenshot({path:path.join(__dirname,'shots','team-end.png')});
 await ev(()=>{partyLeave();party('haul');for(const p of PARTY)p.cam.init=false;const S=RUN.team.sack;PARTY[0].c.x=S.x-30;PARTY[0].c.y=S.y+20;PARTY[1].c.x=S.x+30;PARTY[1].c.y=S.y+20;__oc.step(1/60,20)});await pg.waitForTimeout(300);await pg.screenshot({path:path.join(__dirname,'shots','team-haul.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
