/* =====================================================================
   OUTDOOR CAT — STORM NIGHT
   A storm day: you go out late, it is pouring and blowing, and it gets
   worse. Everything a rainy day does (fewer animals out, the rain covers
   the noise, fewer people and cars), and:
   LIGHTNING   the sky goes white; the thunder comes after. Close thunder
               sends every animal near you running.
   THE POWER GOES OUT  a while in, with a bang from the transformer: the
               street lamps and the windows go dark. Here and there a
               neighbor lights candles.
   FLOODING    puddles grow along the curbs, and a car through one soaks
               you. The storm drain roars: the water pulls a cat toward it.
               Too close and it hurts.
   BRANCHES    the wind brings branches down on parked cars. A creak and a
               shadow first, then the crash and the car alarm. Do not be
               under it.
   SHELTER     animals hole up on porches and under cars, and the
               neighbors stay home. Any of them who likes you takes you in:
               a towel, a full meal, dry fur, and nobody looking for you.
   ===================================================================== */
'use strict';
Object.assign(DAYS,{storm:{n:'STORM NIGHT',d:'Out late in a big storm. Lightning, flooding, falling branches, and the power is about to go.'}});
Object.assign(VNAME,{branch:'A FALLING BRANCH',drain:'THE STORM DRAIN'});
/* storms: not in the snow months, now and then */
(()=>{const roll=rollDay;rollDay=function(){roll();if(SV.stats.trips<2)return;const m=new Date().getMonth();if(TODAY==='quiet'||TODAY==='rain'){if(Math.random()<(m>=3&&m<=9?.3:.15))TODAY='storm'}}})();
const stormDay=()=>RUN&&RUN.today==='storm';
function stormStart(){RUN.puddles=[];RUN.branches=[];RUN.flash=0;RUN.powerOut=false;RUN.boltT=R(3,6);RUN.brT=R(8,14);RUN.thunder=[];if(!stormDay())return;const M=RUN.M;
 RUN.t=RAID.night-80;
 /* puddles where the water collects: along the curbs, and a big one at every storm drain */
 for(let k=0;k<260&&NETW.edges.length;k++){const E=NETW.edges[(Math.random()*NETW.edges.length)|0];if(E.fast)continue;const q=edgeAt(E,R(0,E.len)),sd=Math.random()<.5?1:-1,x=q[0]-q[3]*sd*(E.hw-7),y=q[1]+q[2]*sd*(E.hw-7);RUN.puddles.push({x,y,r:R(10,24),sx:R(1,1.6)})}
 RUN.drains=M.ext.filter(e=>e.n==='STORM DRAIN').map(e=>({x:e.x,y:e.y}));for(const d of RUN.drains)RUN.puddles.push({x:d.x,y:d.y,r:46,sx:1.3,drain:1});
 /* the animals hole up: porches, under cars */
 const H=(M.H||[]).filter(h=>h.kind==='house');
 for(const e of RUN.foes){if(FOES[e.kind].boss||FLY[e.kind]||e.team)continue;let b=null,bd=320;for(const c of M.cars){const d=Math.hypot(c.x+c.w/2-e.x,c.y+c.h/2-e.y);if(d<bd){bd=d;b=[c.x+c.w/2,c.y+c.h+8]}}
  if(!b)for(const h of H){const d=Math.hypot(h.x+h.w/2-e.x,h.y+h.h/2-e.y);if(d<bd){bd=d;const f=[[0,1],[0,-1],[1,0],[-1,0]][h.face||0],fd=(h.face||0)<2?h.h:h.w;b=[h.x+h.w/2+f[0]*(fd/2+8),h.y+h.h/2+f[1]*(fd/2+8)]}}
  if(b){const p=nbWalkable(M,b[0],b[1]);e.x=e.hx=e.wx=p[0];e.y=e.hy=e.wy=p[1];e.shelter=1}}
 say('STORM NIGHT. STAY OFF THE OPEN STREET, MIND THE TREES, AND FIND A DRY PORCH.',4,'#a8c8ff')}
function stormUpdate(dt){if(!stormDay()||RUN.inside&&!coop())return;const M=RUN.M;RUN.flash=Math.max(0,RUN.flash-dt*3.5);
 /* lightning, then thunder */
 RUN.boltT-=dt;if(RUN.boltT<=0){RUN.boltT=R(5,13);const far=Math.random();RUN.flash=1-far*.5;RUN.thunder.push({t:.3+far*2.2,big:far<.3})}
 for(const T of RUN.thunder){T.t-=dt;if(T.t<=0){T.done=true;noise(T.big?2.2:1.6,T.big?.55:.3,T.big?160:110,'lowpass');snd(T.big?55:45,T.big?1.6:1.2,30,'sawtooth',T.big?.05:.03);RUN.shake=Math.max(RUN.shake,T.big?10:3);
  if(T.big)anyP(()=>{for(const e of RUN.foes){if(e.dead||FOES[e.kind].boss||e.team)continue;if(Math.hypot(e.x-C.x,e.y-C.y)<300){e.flee=3;e.al=false;e.aw=0;e.mad=0}}if(!C.down&&!RUN.inside&&Math.random()<.5)ftxt(C.x,C.y-8,'!','#ffffff');return false})}}
 RUN.thunder=RUN.thunder.filter(T=>!T.done);
 /* the power goes */
 if(!RUN.powerOut&&RUN.t>=RAID.night-25){RUN.powerOut=true;RUN.flash=.8;noise(.4,.5,1800,'bandpass');snd(120,.5,40,'square',.05);setTimeout(()=>noise(1.4,.4,90,'lowpass'),250);say('BANG. THE TRANSFORMER. THE POWER IS OUT ALL OVER TOWN.',3.5,'#ffd94d')}
 /* flooding: the puddles grow; cars through them soak you; the drain pulls */
 const grow=clamp((RUN.t-(RAID.night-80))/90,.25,1);anyP(()=>{if(C.down||C.up||RUN.inside)return false;
  for(const p of RUN.puddles){const r=p.r*grow,d=Math.hypot((C.x-p.x)/p.sx,C.y-p.y);if(d<r){C.wet=Math.max(C.wet||0,8);if(!SV.stats.puddle){SV.stats.puddle=1;say('A PUDDLE. WET PAWS, SLOW CAT.',2.2,'#9ad8ff')}}
   if(Math.abs(p.x-C.x)<70&&Math.abs(p.y-C.y)<70)for(const v of RUN.vehs){if(v.spd<28||v.wreck||Math.hypot(v.x-p.x,v.y-p.y)>r+8||Math.hypot(v.x-C.x,v.y-C.y)>40||v.splashT>RUN.t)continue;v.splashT=RUN.t+1.5;C.wet=14;C.daze=Math.max(C.daze||0,.25);ftxt(C.x,C.y-6,'SPLASH!','#9ad8ff');noise(.4,.35,900,'lowpass');
    for(let k=0;k<10;k++)RUN.parts.push({x:C.x+R(-8,8),y:C.y+R(-8,8),z:4,vx:R(-30,30),vy:R(-30,30),vz:R(30,60),life:.6,c:'#9ad8ff'})}}
  for(const d of RUN.drains){const dx=d.x-C.x,dy=d.y-C.y,l=Math.hypot(dx,dy);if(l<80&&l>1){const k=(1-l/80)*75*grow;C.x+=dx/l*Math.min(l,k*dt);C.y+=dy/l*Math.min(l,k*dt);mapCollide(RUN.M,C,5);if(!C.drainTold){C.drainTold=1;ftxt(C.x,C.y-8,'THE WATER PULLS!','#9ad8ff')}
    if(l<16){C.drainT=(C.drainT||0)-dt;if(C.drainT<=0){C.drainT=.6;RUN.hitBy='drain';hurtCat(6)}}}}return false});
 /* branches */
 RUN.brT-=dt;if(RUN.brT<=0){RUN.brT=R(10,20);let b=null;for(const c of M.cars){const x=c.x+c.w/2,y=c.y+c.h/2;if(!nearAnyP(x,y,330)||RUN.branches.some(o=>o.car===c))continue;const d=Math.hypot(x-C.x,y-C.y);if(d>90&&(!b||Math.random()<.3))b={x,y,car:c,yaw:R(0,3.14),t:1.5,alarm:0}}
  if(!b&&Math.random()<.5){const a=R(0,6.283),p=nbWalkable(M,C.x+Math.cos(a)*R(60,150),C.y+Math.sin(a)*R(60,150));b={x:p[0],y:p[1],yaw:R(0,3.14),t:1.5,alarm:0}}
  if(b){RUN.branches.push(b);if(Math.hypot(b.x-C.x,b.y-C.y)<330)snd(180,.6,120,'sawtooth',.025)}}
 for(const b of RUN.branches){if(b.t>0){b.t-=dt;if(b.t<=0){noise(.5,.6,300,'lowpass');snd(70,.4,40,'square',.06);RUN.shake=Math.max(RUN.shake,8);if(b.car){b.alarm=7}
   anyP(()=>{if(!C.down&&!C.up&&!RUN.inside&&Math.hypot(b.x-C.x,b.y-C.y)<22){RUN.hitBy='branch';hurtCat(28);ftxt(C.x,C.y-8,'CRACK','#ffffff')}return false});
   for(const e of RUN.foes){if(!e.dead&&Math.hypot(e.x-b.x,e.y-b.y)<160&&!FOES[e.kind].boss){e.flee=2.5;e.al=false}}}}
  if(b.alarm>0){b.alarm-=dt;b.aT=(b.aT||0)-dt;if(b.aT<=0){b.aT=.45;if(Math.hypot(b.x-C.x,b.y-C.y)<500)snd(b.hi?1250:850,.2,0,'square',.02);b.hi=!b.hi}}}
 /* nobody looks for a cat on a porch in a storm */
 if(RUN.powerOut&&(RUN.heat||0)>0)RUN.heatUnseen=(RUN.heatUnseen||0)+dt*.5}
/* the neighbors take you in */
function stormShelter(n,lines,after){if(!stormDay()||n.B.turtle||n.sheltered||(nbLv(n.id)<1&&C.house!==n.id))return after;n.sheltered=true;
 lines.push(n.id==='GASGUY'?'Get in here. Towel. Two stars for the towel. Five for the storm.':n.id==='BOTTIE'?'bzzt. Come inside, gang. My fan is a dryer now.':n.id==='MAMA'?'Inside, inside. Shhh. Bean is asleep. Here is a towel.':'Oh, you poor thing. Come in out of the rain. Here, a towel.');
 return()=>{if(after)after();C.hp=catStats().hp;C.wet=0;if(RUN.heat>0){RUN.heat=0;say('SAFE AND DRY AT '+n.B.n.replace(/^THE /,'')+"'S. NOBODY IS LOOKING FOR YOU NOW.",3,'#a8f080')}else say('A TOWEL AND A MEAL AT '+n.B.n.replace(/^THE /,'')+"'S. DRY FUR.",3,'#a8f080');nbRel(n.id,.25)}}
/* drawing */
function drawStorm(){if(RUN.inside||!RUN.puddles||!RUN.puddles.length)return;const sd=stormDay(),grow=clamp((RUN.t-(RAID.night-80))/90,.25,1),pc=hex('#5a7a9a');
 for(const p of RUN.puddles){if(!seen(p.x,p.y))continue;if(!sd&&!p.flood)continue;const r=p.flood?p.r:p.r*grow;mPush();mT(p.x,.25,p.y);mS(r*p.sx,1,r);drawT(MESH.disc,{c:pc,a:p.drain?.6:.45,unlit:true});mPop();
  if(Math.random()<.3)ringAt(p.x+R(-r,r)*.7*p.sx,p.y+R(-r,r)*.7,R(1,3),'#c8d8ff',.4);
  if(p.drain){for(let k=0;k<5;k++){const a=time*3+k*1.26,rr=(1-((time*.8+k/5)%1))*r;ringAt(p.x+Math.cos(a)*rr*.15,p.y+Math.sin(a)*rr*.15,rr,'#d8e8ff',.25)}}}
 for(const b of RUN.branches){if(!seen(b.x,b.y))continue;const h=b.car?16:0;
  if(b.t>0){const u=1-b.t/1.5;ringAt(b.x,b.y,8+u*16,'#ff8a7a',.4+.4*u,true);mPush();mT(b.x,h+90*(1-u*u),b.y);mRY(b.yaw);mRX(.4*(1-u));draw(MESH.branch);mPop()}
  else{mPush();mT(b.x,h,b.y);mRY(b.yaw);draw(MESH.branch);mPop();if(b.alarm>0&&((time*4)|0)%2){const c=b.car;for(const[x,y]of[[c.x,c.y],[c.x+c.w,c.y+c.h]])sprite(x,8,y,6,hex('#ffa020'),.95,true)}}}}
/* a branch, lying along z */
function buildStorm(){const b=new MB();b.box(0,1.5,0,2.6,2.6,40,'#5a4028','#7a5838');for(const[z,a]of[[-10,1],[0,-1],[10,1]]){b.box(a*5,1.5,z,9,1.2,1.2,'#5a4028');b.sph(a*9,2,z,6,3,5,6,3,'#3a6a2a','#4a7a32')}b.sph(0,2.5,18,8,3,7,6,3,'#3a6a2a','#4a7a32');MESH.branch=b.done()}
/* the sky: darker than rain, and white for a moment when the lightning goes */
(()=>{const sk=skyNow;skyNow=function(){const S=sk();if(!stormDay())return S;const f=RUN.flash||0,k=.72+f*1.5;return[S[0],hex(S[1]).map(v=>Math.min(1.4,v*k)),hex(S[2]).map(v=>Math.min(1.2,v*(.82+f*1.1))),mix3(S[3],f>.2?'#c8d0e8':'#1e2430',f>.2?f*.6:.45)]}})();
