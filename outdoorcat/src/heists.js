/* =====================================================================
   OUTDOOR CAT — NIGHT HEISTS
   After dark a raccoon crew plans a job: the drive-thru dumpster, the
   thrift store's back door, the gas station's back room. They want a cat
   on it.
   MEET     the crew waits round the corner (a ring on the map). Walk up.
   THE JOB  they go in and start working the lid. Pick your part:
     LOOKOUT  stand on the lookout mark. When the night clerk comes round
              with the flashlight you see him first: HISS (or yowl) and the
              crew freezes. Frozen raccoons in the dark are only trash bags.
     LEAD     go in with them: the lid comes open more than twice as fast,
              but then their lookout says PSST and it is you who has to
              sneak, or hide, or get seen.
   SPOTTED  the clerk sees a moving raccoon, or you, near the job: BUSTED.
            The crew scatters, and a cat seen in the dumpster is trouble.
   DONE     the crew splits the take: the good stuff lands at your feet.
   In Play Together it is a two-cat job: one on lookout, one in the lid.
   ===================================================================== */
'use strict';
const HEISTS=[{id:'drive',n:'THE DRIVE-THRU DUMPSTER',at:'drive',take:['chicken','wing','tuna','wing','coin']},{id:'thrift',n:"THE THRIFT STORE'S BACK DOOR",at:'thrift',take:['plush','ring','yarn','button','coin']},
 {id:'gas',n:"THE GAS STATION'S BACK ROOM",at:'gas',take:['tuna','coin','coin','cap','watch']}];
const CREWN=['BANDIT','MASK','LITTLE MASK'],HNEED=30;
function heistStart(){RUN.heist=null;RUN.heistT=R(4,10)}
/* the place: the job, a corner to meet at, a mark to keep watch from, and where the clerk comes from */
function heistPlace(H){const M=RUN.M,P=nbPlaces(M),at=P[H.at];if(!at)return null;const W=(x,y)=>nbWalkable(M,x,y);let best=null;
 for(let k=0;k<12;k++){const a=k/12*6.283,m=W(at[0]+Math.cos(a)*240,at[1]+Math.sin(a)*240),l=W(at[0]+Math.cos(a+1.2)*110,at[1]+Math.sin(a+1.2)*110),g=W(at[0]-Math.cos(a)*300,at[1]-Math.sin(a)*300);
  const clear=(p,q)=>mapLOS(M,p[0],p[1],q[0],q[1]),sc=Math.hypot(m[0]-at[0],m[1]-at[1])>150&&Math.hypot(g[0]-at[0],g[1]-at[1])>200?Math.random()+(clear(m,at)?2:0)+(clear(l,at)?1:0)+(clear(g,at)?1:0):-1;if(!best||sc>best.sc)best={sc,m,l,g}}
 return{at:W(at[0],at[1]),meet:best.m,look:best.l,g0:best.g}}
function heistUpdate(dt){if(RUN.inside&&!coop())return;const lv=RUN.t>=RAID.night-40;let J=RUN.heist;
 /* after dark, the crew picks the job nearest a cat */
 if(!J&&lv&&!RUN.heistDone&&(SV.stats.trips||0)>=1){RUN.heistT-=dt;if(RUN.heistT<=0){let bH=null,bd=1e9;for(const H of HEISTS){const p=nbPlaces(RUN.M)[H.at];if(!p)continue;const d=Math.hypot(p[0]-C.x,p[1]-C.y);if(d<bd){bd=d;bH=H}}
  const pl=bH&&heistPlace(bH);if(!pl){RUN.heistDone=true;return}J=RUN.heist=Object.assign({H:bH,ph:'meet',prog:0,freeze:0,t:0,crew:[]},pl);
  CREWN.forEach((n,i)=>J.crew.push({n,x:pl.meet[0]+(i-1)*12,y:pl.meet[1]+R(-6,6),yaw:R(0,6.28),id:'crew'+i,sp:R(70,80)}));
  say('A RACCOON CREW IS PLANNING A JOB: '+bH.n+'. THEY ARE WAITING ROUND THE CORNER (ON YOUR MAP).',4.5,'#c8c8d8')}}
 if(!J||J.ph==='done'||J.ph==='bust'){if(J&&(J.ph==='done'||J.ph==='bust')){J.t+=dt;if(J.guard&&!J.guard.gone)heistGuard(J.guard,dt);for(const c of J.crew){const a=Math.atan2(c.y-J.at[1],c.x-J.at[0]);walkTo(c,c.x+Math.cos(a)*40,c.y+Math.sin(a)*40,c.sp*1.3,dt)}if(J.t>5){RUN.heist=null;RUN.heistDone=true}}return}
 J.t+=dt;if(J.freeze>0)J.freeze-=dt;
 const cats=coop()?PARTY.filter(p=>!p.out&&!p.c.down&&spOf(p)==='city').map(p=>p.c):(C.down||RUN.inside?[]:[C]);
 if(J.ph==='meet'){for(const c of J.crew){if(Math.random()<dt*.3)c.yaw+=R(-1,1)}
  if(cats.some(c=>Math.hypot(c.x-J.meet[0],c.y-J.meet[1])<45)){J.ph='go';const c0=J.crew[0];heistSay(c0,'Psst. Cat. You in? Good. Follow us.');setTimeout(()=>{if(RUN&&RUN.heist===J)say('THE JOB: STAND ON THE LOOKOUT MARK AND HISS WHEN THE CLERK COMES, OR GO IN WITH THE CREW (FASTER, RISKIER).',5,'#c8c8d8')},1400)}
  if(RUN.t>RAID.night+120){J.ph='bust';say('THE CREW GAVE UP ON YOU.',2.5,'#8d94a8')}return}
 /* the crew: one on watch if no cat is, the others on the lid */
 const lookCat=cats.find(c=>Math.hypot(c.x-J.look[0],c.y-J.look[1])<24),leadCats=cats.filter(c=>Math.hypot(c.x-J.at[0],c.y-J.at[1])<45);
 J.crew.forEach((c,i)=>{const watch=i===2&&!lookCat,tx=watch?J.look[0]:J.at[0]+Math.cos(i*2.1)*12,ty=watch?J.look[1]:J.at[1]+Math.sin(i*2.1)*12;c.watch=watch;
  if(J.freeze>0)return;const ox=c.x,oy=c.y,d=walkTo(c,tx,ty,c.sp,dt);if(d<6&&!watch)c.yaw+=wrapA(Math.atan2(J.at[0]-c.x,J.at[1]-c.y)-c.yaw)*Math.min(1,dt*4);
  /* stuck on a car or a fence: raccoons find a way, they always do */
  c.stk=d>8&&Math.hypot(c.x-ox,c.y-oy)<c.sp*dt*.25?(c.stk||0)+dt:0;if(c.stk>1.2){c.stk=0;const a=Math.atan2(ty-c.y,tx-c.x),s=Math.min(d,60),p=nbWalkable(RUN.M,c.x+Math.cos(a)*s,c.y+Math.sin(a)*s);c.x=p[0];c.y=p[1]}});
 const crewIn=J.crew.filter(c=>!c.watch&&Math.hypot(c.x-J.at[0],c.y-J.at[1])<42).length;
 if(J.ph==='go'&&crewIn>=2){J.ph='work';J.g={st:'wait',t:R(3,5)};J.guard=pedSpawnAt('grump',J.g0[0],J.g0[1],{hguard:J,mesh:'P3'});heistSay(J.crew[0],'Lid is heavy. Give us a minute.')}
 if(J.ph!=='work')return;
 /* the lid */
 if(J.freeze<=0&&crewIn>=1){const was=J.prog;J.prog+=dt*(crewIn/2+(leadCats.length?1.6:0));if(Math.floor(was/6)!==Math.floor(J.prog/6)&&J.prog<HNEED)noise(.12,.12,800,'lowpass')}
 if(J.prog>=HNEED){heistDone(J);return}
 /* the clerk, and who sees him first */
 const G=J.guard;if(!G||G.gone)return;heistGuard(G,dt);if(J.warned&&(J.g.st==='in'||J.g.st==='look'))J.freeze=Math.max(J.freeze,.5);const gd=Math.hypot(G.x-J.at[0],G.y-J.at[1]);
 if(J.g.st==='in'&&gd<240&&!J.warned){
  if(lookCat){if(!J.prompt){J.prompt=1;withNearest(lookCat.x,lookCat.y,()=>say('THE CLERK IS COMING! HISS (B) TO WARN THE CREW!',2.5,'#ffd94d'))}
   if(cats.some(c=>c===lookCat&&(c.hissA>0||c.yowlCd>19))){J.warned=true;J.freeze=8;heistSay(J.crew[0],'FREEZE.');ftxt(lookCat.x,lookCat.y-8,'HSSST','#ffd94d')}}
  else if(gd<200){J.warned=true;J.freeze=8;const w=J.crew[2];heistSay(w,'PSST! CLERK! FREEZE!');if(leadCats.length)say('THE CLERK! SNEAK OR HIDE, NOW.',2.2,'#ffd94d')}}
 /* he sees what moves */
 if(gd<260){const sees=(x,y,r)=>Math.hypot(G.x-x,G.y-y)<r&&mapLOS(RUN.M,G.x,G.y,x,y);
  for(const c of J.crew){if(c.watch)continue;if(sees(c.x,c.y,J.freeze>0?20:120)){heistBust(J,null);return}}
  for(const c of cats){if(Math.hypot(c.x-J.at[0],c.y-J.at[1])>90||c.up)continue;const hid=c.sneak&&hideSpot(RUN.M,c.x,c.y);if(!hid&&sees(c.x,c.y,c.sneak?55:105)){heistBust(J,c);return}}}}
/* the night clerk: out the back now and then with a flashlight and a bag of trash */
function heistGuard(p,dt){const J=p.hguard;if(!J||J!==RUN.heist||J.ph!=='work'){p.gone=Math.hypot(p.x-C.x,p.y-C.y)>200||!J||J.ph!=='work';if(J&&J.ph!=='work')walkTo(p,J.g0[0],J.g0[1],34,dt);return}const g=J.g;g.t-=dt;
 if(g.st==='wait'){if(g.t<=0){g.st='in';g.t=10;J.warned=false;J.prompt=0}}
 else if(g.st==='in'){const tx=J.at[0]+(J.g0[0]-J.at[0])*.36,ty=J.at[1]+(J.g0[1]-J.at[1])*.36;if(walkTo(p,tx,ty,32,dt)<6||g.t<=0){g.st='look';g.t=R(2.5,4);pedSay(p,['HELLO?','WHO IS OUT HERE?','...RACCOONS AGAIN?'][(Math.random()*3)|0])}}
 else if(g.st==='look'){p.yaw+=Math.sin(RUN.t*1.3)*dt*1.4;if(g.t<=0)g.st='out'}
 else if(g.st==='out'){if(walkTo(p,J.g0[0],J.g0[1],32,dt)<6||g.t<-12){g.st='wait';g.t=R(7,12)}}}
function heistSay(c,s){if(nearAnyP(c.x,c.y,340))ftxt(c.x,c.y-4,s,'#c8c8d8');c.talkT=1.4;voiceBlip(s,520,'square',c.x,c.y)}
function heistBust(J,cat){J.ph='bust';J.t=0;const G=J.guard;
 /* a cat right there in the light gets the blame too */
 if(!cat&&G)for(const p of(coop()?PARTY.filter(p=>!p.out&&!p.c.down).map(p=>p.c):[C])){if(p.up||p.sneak&&hideSpot(RUN.M,p.x,p.y))continue;const d=Math.hypot(p.x-J.at[0],p.y-J.at[1]);if(d<60||d<90&&Math.hypot(G.x-p.x,G.y-p.y)<200&&mapLOS(RUN.M,G.x,G.y,p.x,p.y)){cat=p;break}}if(G)pedSay(G,cat?'A CAT?! IN THE TRASH?! SHOO!':'HEY! RACCOONS! GET OUT OF THERE!','#ff8a7a');noise(.3,.3,700);
 say('BUSTED! THE CREW SCATTERS.',3,'#ff8a7a');if(cat)withNearest(cat.x,cat.y,()=>heatAdd(1.2,'A CAT IN THE DUMPSTER!'))}
function heistDone(J){J.ph='done';J.t=0;const T=J.H.take;for(let k=0;k<4;k++){const it=T[(Math.random()*T.length)|0];if(ITEMS[it])dropItem(it,J.at[0]+R(-10,10),J.at[1]+R(-10,10),true)}
 SV.stats.heists=(SV.stats.heists||0)+1;addXP(50);heistSay(J.crew[0],'Nice work, partner. Your cut is on the ground.');say('THE JOB IS DONE: '+J.H.n+'. THE CREW SPLITS THE TAKE.',3.5,'#a8f080');
 snd(523,.1,0,'triangle');setTimeout(()=>snd(659,.1,0,'triangle'),110);setTimeout(()=>snd(784,.16,0,'triangle'),220);if(J.guard)J.guard.gone=true}
/* drawing: the crew, the marks, the lid coming open, the flashlight */
function drawHeist(){const J=RUN&&RUN.heist;if(!J||RUN.inside)return;const dk=darkness();
 for(const c of J.crew){if(!seen(c.x,c.y))continue;shadow(c.x,c.y,5,.3);drawBeast(ANI.raccoon,c.id,c.x,c.y,c.yaw,{scale:FOES.raccoon.sc,happy:J.ph==='done',frozen:J.freeze>0&&J.ph==='work',nosit:J.ph!=='meet'});
  if(c.watch&&J.ph==='work')sprite(c.x,16,c.y,3,hex('#c8c8d8'),.6+.3*Math.sin(time*5),true)}
 if(J.ph==='meet'){if(seen(J.meet[0],J.meet[1]))ringAt(J.meet[0],J.meet[1],30,'#c8c8d8',.5+.25*Math.sin(time*3),true);return}
 if(J.ph==='go'||J.ph==='work'){if(seen(J.look[0],J.look[1])){ringAt(J.look[0],J.look[1],20,'#ffd94d',.55+.25*Math.sin(time*4),true);sprite(J.look[0],10,J.look[1],5,hex('#ffd94d'),.7,true)}
  if(seen(J.at[0],J.at[1])){ringAt(J.at[0],J.at[1],30,'#c8c8d8',.4,true);if(J.prog>0)discAt(J.at[0],J.at[1],30*clamp(J.prog/HNEED,0,1),'#a8f080',.35,true)}}
 const G=J.guard;if(G&&!G.gone&&seen(G.x,G.y)){const lx=G.x+Math.sin(G.yaw)*30,lz=G.y+Math.cos(G.yaw)*30;sprite(lx,2,lz,44,hex('#fff4c0'),.25*Math.max(.4,dk),true);sprite(G.x+Math.sin(G.yaw)*5,11,G.y+Math.cos(G.yaw)*5,4,hex('#fff4c0'),.9,true)}}
function heistMini(mx,my,k){const J=RUN&&RUN.heist;if(!J||J.ph==='done'||J.ph==='bust')return;const pt=J.ph==='meet'?J.meet:J.at;r('#120a18',mx+pt[0]*k-3,my+pt[1]*k-3,6,6);r('#c8c8d8',mx+pt[0]*k-2,my+pt[1]*k-2,4,4);
 if(J.ph!=='meet'){r('#120a18',mx+J.look[0]*k-3,my+J.look[1]*k-3,6,6);r('#ffd94d',mx+J.look[0]*k-2,my+J.look[1]*k-2,4,4)}}
function heistHud(){const J=RUN&&RUN.heist;if(!J||J.ph==='done'||J.ph==='bust'||J.ph==='meet')return;const st=J.freeze>0?'FREEZE':J.ph==='go'?'GOING IN':'THE LID '+Math.min(100,Math.round(J.prog/HNEED*100))+'%';
 const s='THE JOB: '+J.H.n+' · '+st,w=tw(s,1)+12,y=coop()&&RUN.team?102:86;r('rgba(10,14,22,.78)',6,y,w,13);text(s,12,y+2,1,J.freeze>0?'#ffd94d':'#c8c8d8',null)}
(()=>{const h=hudRaid;hudRaid=function(){h.apply(this,arguments);heistHud()}})();
function buildHeist(){}
