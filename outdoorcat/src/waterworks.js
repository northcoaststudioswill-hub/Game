/* =====================================================================
   OUTDOOR CAT — MARCUS WATERWORKS
   "A lazy river. Around the WHOLE valley. Marcus Waterworks, bro." He
   never got the valley. He has his back yard.
   Marcus is out back next door on every trip now, building it, and it
   grows with what you bring him (his three asks):
     THE SEALS      the trench leaks: five rubber bands, and it fills.
     THE IMPELLER   full but it does not move: his pump impeller went
                    down the storm drain to the culvert. Then it flows,
                    and there are floaties going round.
     THE SLIDE      six bottle caps ("they are bolts now") for a waterslide
                    off the garage roof. Then: POOL PARTY.
   THE LAZY RIVER  step in and the current takes you round; get on a
                   floatie and it carries you, dry.
   THE VALVE       ...or open his valve. The river drains into the street,
                   the flood washes whatever was in his garage out onto the
                   sidewalk, and Marcus says BRO. Once a trip.
   POOL PARTY      the trip after the slide: the whole street is in his
                   back yard. Bottie DJs, people toss the cat wings, and
                   everyone likes you a bit more for coming.
   Close friends: HYDRO JET. Anything chasing you near his yard gets the
   hose.
   ===================================================================== */
'use strict';
ITEMS.q_impeller={n:"MARCUS'S PUMP IMPELLER",v:30,r:2,c:'#c8ccd4',q:1};
Object.assign(DAYS,{pool:{n:'POOL PARTY',d:'Marcus Waterworks is open. The whole street is in his back yard.'}});
DECOR.push({id:'floatie',n:'A FLAMINGO FLOATIE',lock:'nb_MARCUS'});
NBS.MARCUS={n:'MARCUS',c:'#f8c060',tag:'MARCUS WATERWORKS',spd:34,nohouse:1,home:'next door',
 days:[[[0,'home','build']],[[0,'home','build']]],
 intro:['Bro.','BRO. Will\'s cat. In my yard. Love that.','Welcome to Marcus Waterworks. It is a lazy river. It is not done. It will be.'],
 idle:['Hydro jet, bro.','Double or nothing.','The guy on the corner yelled at my river.','Ranger says it is a pond. It MOVES, bro.','Gas Guy gave it two stars. It was not even full.','Waterworks, bro. WATER. WORKS.','Points says I took his spot. I did not take it. I flushed it.'],
 feed:'Bro, take a wing. Ranger shares berries. I share wings.',perk:'Close friends: HYDRO JET. Anything chasing you near his yard gets the hose.',
 q:[{n:'THE SEALS',k:'give',it:'band',num:5,xp:70,ask:['A lazy river. In my back yard. Around the WHOLE yard.','I dug the trench. It leaks.','Rubber bands, bro. Five. Seals. Do not ask questions.'],done:['Five seals. We are WATERTIGHT, bro.','Filling it up. Do not tell the guy on the corner.']},
  {n:'THE IMPELLER',k:'find',it:'q_impeller',at:'culvert',xp:120,ask:['Bro. It is full. It does not MOVE. A lazy river has to be lazy AND a river.','My pump impeller washed down the storm drain. It is at the culvert, end of Grove Park.','Snake the drain, bro. Metaphorically. You are a cat.'],done:['THE IMPELLER. It spins, bro. It SPINS.','Get on a floatie. Go around. Tell me that is not the best thing you ever did.']},
  {n:'THE SLIDE',k:'give',it:'cap',num:6,xp:180,deco:'floatie',ask:['Last thing, bro. A waterslide. Off the garage roof.','Bottle caps. Six. For the bolts. They are bolts now.','When it is done: POOL PARTY. Whole street. Even the turtle.'],done:['The slide is DONE. Double or nothing: it holds.','...It held. POOL PARTY, next time you are out. Tell everybody. Tell the turtle.','Here. A floatie for your yard. It is a flamingo. You are welcome.']}],
 fav:[['cap',3],['band',3],['rope',1]],favAsk:'Bro. {n} {i}. For the Waterworks.',favDone:'Hydro jet, bro. Hydro jet.'};
NBPAIRS.push(['MARCUS','POINTS','Bro.','You took my SLOT.'],['MARCUS','GASGUY','Rate the river, bro.','Two stars. It is a ditch.'],['MARCUS','RANGER','Lazy river, bro.','It is a pond.'],['MARCUS','BOTTIE','Bro, film the slide.','bzzt. Going live. Do NOT fall, Marcus.']);
const wwStage=()=>Math.min(3,nbS('MARCUS').q);
/* the site: Marcus's back yard */
function wwSite(M){if(M.ww!==undefined)return M.ww;const h=M.marH;if(!h)return M.ww=null;const d=[[0,1],[0,-1],[1,0],[-1,0]][h.face||0],fd=(h.face||0)<2?h.h:h.w,
 c=nbWalkable(M,h.x+h.w/2-d[0]*(fd/2+WWR+14),h.y+h.h/2-d[1]*(fd/2+WWR+14));
 return M.ww={x:c[0],y:c[1],hx:h.x+h.w/2,hy:h.y+h.h/2,roof:[h.x+h.w/2-d[0]*fd/2,h.y+h.h/2-d[1]*fd/2],valve:nbWalkable(M,c[0]+WWR+16,c[1]),front:nbWalkable(M,h.x+h.w/2+d[0]*(fd/2+30),h.y+h.h/2+d[1]*(fd/2+30))}}
/* a trip */
(()=>{const roll=rollDay;rollDay=function(){roll();if(SV.nb&&SV.nb.MARCUS&&SV.nb.MARCUS.q>=3&&!(SV.ww&&SV.ww.party))TODAY='pool'}})();
function wwStart(){RUN.wwDrained=false;RUN.wwFl=[0,2.1,4.2].map(a=>({a}));RUN.wwTold=0;RUN.wwWings=0;RUN.wwJoined=false;if(RUN.today==='pool'){SV.ww=Object.assign(SV.ww||{},{party:1});const W=wwSite(RUN.M);if(W&&RUN.npcs)RUN.npcs.forEach((n,i)=>{const p=nbWalkable(RUN.M,W.x+Math.cos(i*.9)*(WWR+20),W.y+Math.sin(i*.9)*(WWR+20));n.x=p[0];n.y=p[1];n.path=null});say('POOL PARTY AT MARCUS\'S. THE WHOLE STREET IS NEXT DOOR.',4,'#58c8f8')}}
function wwAct(n,dt,dc,wander){const W=wwSite(RUN.M);if(!W)return;
 if(n.act==='build'){wander(30,n.B.spd*.6);if(n.cool<=0&&dc<300&&Math.random()<dt*.4){n.cool=R(8,14);nbSay(n,['Bro. BRO. Look at it.','Hydro jet, bro.','*CLANG* ...it is fine.','Double or nothing, the seal holds.'][(Math.random()*4)|0])}}
 else if(n.act==='party'){const i=RUN.npcs.indexOf(n),a=i*.9,tx=W.x+Math.cos(a)*(WWR+20),ty=W.y+Math.sin(a)*(WWR+20);if(Math.hypot(n.x-tx,n.y-ty)>4)walkTo(n,tx,ty,n.B.spd,dt);else n.yaw+=wrapA(Math.atan2(W.x-n.x,W.y-n.y)-n.yaw)*Math.min(1,dt*2);
  if(n.cool<=0&&dc<260&&Math.random()<dt*.3){n.cool=R(8,15);nbSay(n,n.id==='BOTTIE'?'bzzt. DROP THE BEAT.':n.id==='GASGUY'?'Three stars. The dip is good.':n.id==='THORNBACK'?'...Mm. I made it.':n.id==='POINTS'?'Plus ten for the slide!':n.id==='ELDER'?'Lantern would have hated this. She would have loved it.':'POOL PARTY!')}}}
function wwUpdate(dt){if(RUN.inside&&!coop())return;const M=RUN.M,W=wwSite(M);if(!W)return;const st=wwStage(),wet=st>=1&&!RUN.wwDrained,flow=st>=2&&wet;
 for(const f of RUN.wwFl)f.a+=dt*(flow?.42:0);
 anyP(()=>{if(C.down||C.up||RUN.inside)return false;const dx=C.x-W.x,dy=C.y-W.y,d=Math.hypot(dx,dy);
  if(wet&&Math.abs(d-WWR)<WWW/2+2){const a=Math.atan2(dy,dx);let ride=null;if(flow)for(const f of RUN.wwFl){const fx=W.x+Math.cos(f.a)*WWR,fy=W.y+Math.sin(f.a)*WWR;if(Math.hypot(fx-C.x,fy-C.y)<9){ride=f;break}}
   if(ride){C.x=W.x+Math.cos(ride.a)*WWR;C.y=W.y+Math.sin(ride.a)*WWR;C.riding=1;if(!RUN.wwTold){RUN.wwTold=1;say('ON A FLAMINGO. GOING ROUND. THIS IS THE LAZY RIVER.',3,'#58c8f8');const m=RUN.npcs&&RUN.npcs.find(n=>n.id==='MARCUS');if(m)nbSay(m,'BRO! THE CAT IS ON THE RIVER!');SV.stats.rides=(SV.stats.rides||0)+1}}
   else{C.wet=12;C.riding=0;if(flow){const tx=-Math.sin(a),ty=Math.cos(a);C.x+=tx*30*dt;C.y+=ty*30*dt}}}else C.riding=0;
  /* the flood puddles */
  for(const p of RUN.puddles||[])if(p.flood&&Math.hypot(C.x-p.x,C.y-p.y)<p.r)C.wet=Math.max(C.wet||0,8);
  /* the party: wings for the cat */
  if(RUN.today==='pool'&&d<WWR+70){if(!RUN.wwJoined){RUN.wwJoined=true;for(const id in NBS)nbRel(id,.3,true);say('THE WHOLE STREET CHEERS: THE CAT CAME TO THE PARTY.',3,'#58c8f8')}
   RUN.wwWT=(RUN.wwWT||0)-dt;if(RUN.wwWT<=0&&RUN.wwWings<6){RUN.wwWT=R(10,16);RUN.wwWings++;const n=RUN.npcs.filter(n=>!n.hidden&&Math.hypot(n.x-W.x,n.y-W.y)<90)[0];if(n){nbSay(n,'Here, kitty! A wing!');dropItem('wing',n.x,n.y,true)}}}
  return false});
 /* close friends: the hose */
 const m=RUN.npcs&&RUN.npcs.find(n=>n.id==='MARCUS'&&!n.hidden);if(m&&nbLv('MARCUS')>=4&&nearAnyP(W.x,W.y,220)){m.hj=(m.hj||0)-dt;if(m.hj<=0){let hit=false;
  for(const e of RUN.foes){if(e.dead||FOES[e.kind].boss||e.team||!(e.al||e.hunt))continue;if(Math.hypot(e.x-W.x,e.y-W.y)<200){e.flee=3;e.al=false;e.aw=0;e.mad=0;hit=true;RUN.wwJet={x:e.x,y:e.y,t:.8}}}
  for(const p of RUN.peds){if(p.type==='catcher'&&!p.home&&Math.hypot(p.x-W.x,p.y-W.y)<200){p.stunT=3;hit=true;RUN.wwJet={x:p.x,y:p.y,t:.8}}}
  if(hit){m.hj=8;nbSay(m,'HYDRO JET, BRO!');noise(.6,.3,1500,'bandpass')}}}
 if(RUN.wwJet&&(RUN.wwJet.t-=dt)<=0)RUN.wwJet=null}
/* the valve */
function wwNear(){const W=wwSite(RUN.M);if(!W||RUN.inside||RUN.wwDrained||wwStage()<1)return null;if(Math.hypot(C.x-W.valve[0],C.y-W.valve[1])<16)return{k:'valve',n:"OPEN MARCUS'S VALVE"};return null}
function wwValve(){const W=wwSite(RUN.M);RUN.wwDrained=true;RUN.puddles=RUN.puddles||[];noise(1.2,.4,500,'lowpass');snd(160,.6,90,'sawtooth',.04);
 /* the river drains out the side gate and down to the street */
 for(let k=0;k<9;k++){const u=k/8,x=lerp(W.x,W.front[0],u)+R(-14,14),y=lerp(W.y,W.front[1],u)+R(-14,14);RUN.puddles.push({x,y,r:R(14,24),sx:1.2,flood:1})}
 for(const it of['coin','marble','cap','button','coin'])if(ITEMS[it])dropItem(it,W.front[0]+R(-30,30),W.front[1]+R(-20,20),true);
 const m=RUN.npcs&&RUN.npcs.find(n=>n.id==='MARCUS'&&!n.hidden);if(m)nbSay(m,'BRO! THE VALVE! WHO OPENED THE VALVE?!');nbRel('MARCUS',-.6);
 crime(.6,C.x,C.y,'valve','BRO!');SV.stats.sabotage=(SV.stats.sabotage||0)+1;say('THE LAZY RIVER EMPTIES INTO THE STREET. WHATEVER WAS IN HIS GARAGE WASHES OUT WITH IT.',3.5,'#58c8f8')}
/* drawing */
function drawWaterworks(){if(RUN.inside)return;const W=wwSite(RUN.M);if(!W||!seen(W.x,W.y))return;const st=wwStage(),wet=st>=1&&!RUN.wwDrained,flow=st>=2&&wet,N=28;
 for(let i=0;i<N;i++){const a=i/N*6.283,x=W.x+Math.cos(a)*WWR,z=W.y+Math.sin(a)*WWR;mPush();mT(x,.2,z);mRY(-a);mS(WWW,.3,7.2);draw(MESH.cube,{c:wet?hex('#3a8ac8'):hex('#7a5a3a')});mPop();
  /* the lining: a blue tarp edge */if(st>=1){for(const s of[-1,1]){mPush();mT(W.x+Math.cos(a)*(WWR+s*WWW/2),1,W.y+Math.sin(a)*(WWR+s*WWW/2));mRY(-a);mS(1.4,2,7.2);draw(MESH.cube,{c:hex('#2a4a9a')});mPop()}}}
 if(flow)for(let k=0;k<10;k++){const a=time*.42+k*.63,u=(time*1.3+k*.37)%1;ringAt(W.x+Math.cos(a)*WWR,W.y+Math.sin(a)*WWR,2+u*3,'#d8f0ff',.4*(1-u))}
 /* the island in the middle: a palm, for the vibe */
 mPush();mT(W.x,0,W.y);mS(WWR-WWW/2-1,1.2,WWR-WWW/2-1);draw(MESH.cyl,{c:hex('#4a8a3a')});mPop();prop(MESH.wwpalm,W.x,0,W.y,0);
 if(st===0){prop(MESH.wwpipes,W.x+WWR+18,0,W.y+14,.4);prop(MESH.wwpipes,W.x-WWR-14,0,W.y-10,1.9)}
 if(st>=1)prop(MESH.wwvalve,W.valve[0],0,W.valve[1],0,1,RUN.wwDrained?{c:[.6,.6,.6]}:null);
 if(flow)for(const f of RUN.wwFl){const x=W.x+Math.cos(f.a)*WWR,z=W.y+Math.sin(f.a)*WWR;prop(MESH.floatie,x,1+Math.sin(time*3+f.a)*.4,z,-f.a)}
 if(st>=3){const r=W.roof,dx=W.x-r[0],dz=W.y-r[1],l=Math.hypot(dx,dz)||1,ex=W.x-dx/l*WWR,ez=W.y-dz/l*WWR,len=Math.hypot(ex-r[0],ez-r[1]),yaw=Math.atan2(ex-r[0],ez-r[1]);
  mPush();mT((r[0]+ex)/2,13,(r[1]+ez)/2);mRY(yaw);mRX(Math.atan2(26,len));mS(9,1.4,Math.hypot(len,26));draw(MESH.cube,{c:hex('#f8c030')});mPop();
  for(const s of[-1,1]){mPush();mT((r[0]+ex)/2+Math.cos(yaw)*s*5,15,(r[1]+ez)/2-Math.sin(yaw)*s*5);mRY(yaw);mRX(Math.atan2(26,len));mS(1.2,3,Math.hypot(len,26));draw(MESH.cube,{c:hex('#e87828')});mPop()}}
 if(RUN.today==='pool'){for(let k=0;k<16;k++){const a=k/16*6.283;sprite(W.x+Math.cos(a)*(WWR+30),20+Math.sin(k*1.7)*2,W.y+Math.sin(a)*(WWR+30),3,hex(['#ff5a8a','#ffd94d','#58c8f8','#a8f080'][k%4]),.9,true)}
  for(let k=0;k<3;k++){const u=((time*.7+k/3)%1);sprite(W.x+Math.sin(time*2+k*2)*20,20+u*24,W.y,3,hex(['#f070a8','#ffd94d','#58c8f8'][k]),1-u,true)}}
 const J=RUN.wwJet;if(J){const m=RUN.npcs.find(n=>n.id==='MARCUS');if(m)for(let k=0;k<8;k++){const u=((time*2+k/8)%1);sprite(lerp(m.x,J.x,u),10+Math.sin(u*3.14)*10,lerp(m.y,J.y,u),3,hex('#bfe8ff'),.9,true)}}}
function wwMini(mx,my,k){const W=RUN&&RUN.M&&wwSite(RUN.M);if(!W||RUN.today!=='pool')return;r('#120a18',mx+W.x*k-3,my+W.y*k-3,6,6);r('#58c8f8',mx+W.x*k-2,my+W.y*k-2,4,4)}
function buildWaterworks(){let b;
 b=new MB();b.cyl(0,0,0,1.6,1.2,22,6,'#7a5a3a','#9a7a50');for(let i=0;i<5;i++){const a=i/5*6.283;b.box(Math.cos(a)*4,22,Math.sin(a)*4,9,.6,2.4,'#3a8a3a','#58b048')}MESH.wwpalm=b.done();
 b=new MB();for(let i=0;i<4;i++)b.cyl(-6+i*4,1.5,0,1.5,1.5,14,6,'#a8acb4','#d0d4dc');MESH.wwpipes=b.done();
 b=new MB();b.box(0,3,0,2,6,2,'#8a8a90');b.cyl(0,7,0,4,4,1,8,'#c83030','#e85050');MESH.wwvalve=b.done();
 b=new MB();for(let i=0;i<8;i++){const a=i/8*6.283;b.box(Math.cos(a)*4,1,Math.sin(a)*4,3.4,2,3.4,'#f87aa8','#ffa8c8')}b.box(0,4,-4,1.6,6,1.6,'#f87aa8');b.box(0,7,-3,1.4,1.4,3,'#ffa8c8');MESH.floatie=b.done()}
function buildWwDecor(D){D('floatie',b=>{for(let i=0;i<8;i++){const a=i/8*6.283;b.box(Math.cos(a)*5,1.2,Math.sin(a)*5,4,2.4,4,'#f87aa8','#ffa8c8')}b.box(0,5,-5,2,8,2,'#f87aa8');b.box(0,9,-3.6,1.8,1.8,4,'#ffa8c8');b.box(0,8.6,-1.2,1,1,1.4,'#202020')})}
