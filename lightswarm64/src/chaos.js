/* =====================================================================
   LIGHTSWARM 64 - CHAOS
   Will's ask: "this game needs to be absurd. Extreme damage, violence and
   nonstop action and fun, absurd to the next level."
   Everything here sits on top of the cartridge's rules by wrapping them:
   - every hit hits harder, crits, and shows its number (times ten, because
     bigger numbers are funnier);
   - nothing goes home quietly: buddies explode into chunks, leave splats,
     and something says something about it;
   - kill streaks with an announcer, a -ALITY finisher on every big one,
     slow motion when it matters;
   - about three times as much on screen, a stampede or a big one every
     twenty seconds;
   - the moves and supers of the keepers in roster.js.
   ===================================================================== */
'use strict';
const CHAOS={dmg:1.6,crit:.15,critK:3};
const KILLW=['BONK','YEET','DELETED','DESTROYED','OBLITERATED','SKILL ISSUE','GG','NO CAP','BUILT DIFFERENT',"RATIO'D",'L + BOZO','SENT TO OHIO','TOUCH GRASS','UNSUBSCRIBED','CANCELLED','FATALITY','BRUTAL','SPLAT','KABOOM','COOKED','ABSOLUTELY COOKED','FOLDED','ERASED','UNINSTALLED','OOF','CRUNCH','SMOOSHED','POPPED','EMOTIONAL DAMAGE',"IT'S JOEVER",'WASTED','NOT LIKE THIS','MOGGED','PACKED UP','CLAPPED','DIFFED','GAP','FRAUD','RENT FREE','NO AURA','ATE','LEFT ON READ','KNOCKED OUT','BOOTED'];
const STREAK=[[10,'DOUBLE DIGITS'],[25,'MULTI-BONK'],[50,'MEGA CARNAGE'],[100,'ABSOLUTE CARNAGE'],[150,'UNHINGED'],[200,'OHIO LEVELS'],[300,'THE ALGORITHM IS WATCHING'],[400,'SOMEBODY STOP THEM'],[500,'TOUCH GRASS. PLEASE.'],[750,'GOD TIER'],[1000,'WHO GAVE YOU A LANTERN']];
const PGLY={phone:'📱',tinfoil:'🛸',coin:'🪙',book:'📓',mic:'🎙️',news:'📰',clue:'🔍',star:'⭐',feather:'🪶',binky:'🍼'};
const fmtN=v=>v>=1e6?(v/1e6).toFixed(1)+'M':v>=1e4?Math.round(v/1e3)+'K':String(Math.round(v));
const hexA=c=>hex(c);
function chaosInit(N){if(N.dn)return;N.dn=[];N.gb=[];N.spl=[];N.bm=[];N.cb={n:0,t:0,best:0,lv:0};N.slo=0;N.nk=0;N.evT=14;N.spT2=0}
function dnum(N,x,y,z,s,c,big){if(N.dn.length>90)N.dn.shift();N.dn.push({x,y,z,s,c,t:0,big:big?1:0,ox:R(-6,6)})}
/* ---------- hits ---------- */
const _hit=hit;
hit=function(e,dmg,kx=0,ky=0,quiet){const N=RN;if(!N||e.gone)return;chaosInit(N);const P_=N.h.P||{};
 let k=CHAOS.dmg*((e.D.elite||e.D.boss)&&P_.bigdmg?P_.bigdmg:1);const crit=Math.random()<CHAOS.crit+(N.r.dice?.13:0)+(P_.crit&&!e.hc?P_.crit:0);e.hc=1;if(crit)k*=CHAOS.critK;
 const hp0=e.hp;_hit(e,dmg*k,kx*1.5,ky*1.5,quiet);const got=hp0-e.hp;if(!(got>0))return;
if(N.supQ>0){N.supD=(N.supD||0)+got;if(crit&&got>40)dnum(N,e.x,e.D.sz,e.y,fmtN(got*10)+'!','#ff3060',0)}else
 if(quiet){e.qd=(e.qd||0)+got;if(e.qd>6||e.gone){dnum(N,e.x,e.D.sz,e.y,fmtN(e.qd*10),'#c8f0a0',0);e.qd=0}}
 else dnum(N,e.x,e.D.sz,e.y,fmtN(got*10)+(crit?'!':''),crit?'#ff3060':e.D.boss?'#ffd400':e.D.elite?'#ff9a3a':'#ffffff',crit||got>60);
 if(crit&&!quiet)say('crit',.07,()=>snd(R(900,1100),.05,R(300,400),'square',.03));
 if(e.gone&&-e.hp>e.max*1.2&&!e.D.boss&&!(N.supQ>0)&&N.t-(N.okT||-9)>.6&&(N.okT=N.t,1))dnum(N,e.x,e.D.sz+10,e.y,'OVERKILL','#ff3060',1)};
/* ---------- nobody goes home quietly ---------- */
const _calm=calm;
calm=function(e){const N=RN;if(!N||e.gone)return _calm(e);chaosInit(N);const D=e.D,big=D.elite||D.boss;
 _calm(e);
 for(let i=N.fx.length-1;i>=0;i--)if(N.fx[i].k==='calm'&&N.fx[i].x===e.x&&N.fx[i].y===e.y){N.fx.splice(i,1);break}
 N.fx.push({k:'boom',x:e.x,y:e.y,rad:D.sz*(big?1.6:.9),c:D.c,t:0});
 const n=D.boss?90:D.elite?45:Math.min(14,(5+D.sz*.3)|0),c=hexA(D.c),c2=[Math.min(1,c[0]*1.3+.1),Math.min(1,c[1]*1.3+.1),Math.min(1,c[2]*1.3+.1)];
 for(let i=0;i<n;i++){if(N.gb.length>420)N.gb.shift();const sp=big?160:110;N.gb.push({x:e.x,y:D.sz*.5,z:e.y,vx:R(-sp,sp),vy:R(50,big?260:170),vz:R(-sp,sp),c:i%3?c:c2,s:R(1,2.6)*(big?2.2:1)*(D.sz/18)**.5,r:R(0,6),vr:R(-12,12),l:R(1.6,3)})}
 if(N.spl.length>110)N.spl.shift();N.spl.push({x:e.x,z:e.y,r:D.sz*R(.6,1)*(big?1.6:1),c,t:0,a:R(0,6)});
 if(Math.random()<.5){N.spl.push({x:e.x+R(-D.sz,D.sz),z:e.y+R(-D.sz,D.sz),r:D.sz*R(.2,.4),c,t:0,a:R(0,6)})}
 N.shake=Math.max(N.shake,D.boss?1.4:big?.55:.08);
 const cb=N.cb;cb.n++;cb.t=2.6;cb.best=Math.max(cb.best,cb.n);for(let i=STREAK.length-1;i>=0;i--)if(cb.n>=STREAK[i][0]&&cb.lv<=i){cb.lv=i+1;N.pop={s:STREAK[i][1],t:0};snd(523,.08,1047,'square',.04);later(()=>snd(784,.08,1568,'square',.04),90);later(()=>snd(1047,.2,2093,'square',.04),180);break}
 if(big||(!(N.supQ>0)&&Math.random()<.16)){const K=N.h.K&&N.h.K.length&&Math.random()<.45?N.h.K:KILLW;dnum(N,e.x,D.sz+16,e.y,pick(K),big?'#f8e060':pick(['#f8e060','#ff8aa0','#a8f080','#9ffcff']),big)}
 if(D.elite){N.pop={s:alityOf(N.h),t:0};N.slo=Math.max(N.slo,.7);N.freeze=Math.max(N.freeze,.14);const P_=N.h.P||{};if(P_.leech)N.hp=Math.min(N.max,N.hp+P_.leech);noise(.35,.6,180,'lowpass');snd(65,.5,33,'sawtooth',.07)}
 if(D.boss){N.slo=2.2;N.nk=.9;N.pop={s:'GUARDIAN-ALITY',t:0};noise(.8,.8,140,'lowpass')}
 if(D.honk)dnum(N,e.x,D.sz+24,e.y,'HONK!','#ffffff',1);
 if(D.gas){N.pt.push({x:e.x,y:e.y,rad:22,t:0,dur:2.5,dps:30,tk:0,cl:1})}};
/* ---------- tougher keepers ---------- */
const _hurt=hurt;hurt=function(d){const N=RN;const a=N&&N.h.P&&N.h.P.armor||1;_hurt(d*a)};
/* ---------- nonstop ---------- */
const _director=director;
director=function(dt){const N=RN;chaosInit(N);_director(dt);if(N.won)return;const t=N.t,L=PL();
 if(!N.ev.c0){N.ev.c0=1;for(let i=0;i<26;i++)spawn(L.pick(0))}
 const rate=(2.2+t/18)*(N.boss?.55:1),cap=N.boss?160:240;N.spT2-=dt;while(N.spT2<=0){N.spT2+=1/rate;if(N.en.length<cap)spawn(L.pick(t))}
 N.evT-=dt;if(N.evT<=0){N.evT=R(15,22);const k=RI(4);
  if(k===0){const a=R(0,TAU),id=L.pick(t);for(let i=0;i<26;i++){const e=spawn(id,N.P.x+Math.cos(a)*190+R(-30,30),N.P.y+Math.sin(a)*190+R(-30,30));e.spd*=1.7}banner('STAMPEDE',(EN[id].n||id)+'. ALL OF THEM.',2);snd(110,.4,220,'sawtooth',.06)}
  else if(k===1&&L.el){const id=pick(L.el);const e=spawn(id);if(id==='COUNCIL')e.nm=pick(EN.COUNCIL.trio);banner('ANOTHER BIG ONE',(e.nm||EN[id].n||id)+' WANTS SOME',2);snd(147,.35,73,'sawtooth',.06)}
  else if(k===2){ring(L.pick(t),26,165);banner('SURROUNDED','GOOD. MORE TO HIT.',2)}
  else{for(let q=0;q<4;q++){const a=R(0,TAU);for(let i=0;i<9;i++)spawn(L.pack2,N.P.x+Math.cos(a)*180+R(-24,24),N.P.y+Math.sin(a)*180+R(-24,24))}banner('INCOMING','FROM EVERY SIDE',2)}}};
/* ---------- what some buddies do ---------- */
const _enemies=enemies;
enemies=function(dt){const N=RN,P=N.P;
 for(const e of N.en){if(e.gone||e.stun>0)continue;const D=e.D;
  if(D.spit||D.spawns||D.heal){e.sx=(e.sx===undefined?R(1,3):e.sx)-dt;if(e.sx<=0){e.sx=D.spawns?4:D.heal?2:4.5;
   if(D.spit){const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;if(d<150)N.ep.push({x:e.x,y:e.y-6,vx:dx/d*75,vy:dy/d*75,l:2.2,c:D.c})}
   else if(D.spawns){for(let i=0;i<3;i++)spawn('BIT',e.x+R(-16,16),e.y+R(-16,16));dnum(N,e.x,D.sz+12,e.y,'SPAWNS GOT SPAWNS','#40a0ff',1)}
   else for(const o of N.en)if(!o.gone&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<50)o.hp=Math.min(o.max,o.hp+6)}}}
 _enemies(dt)};
/* ---------- the clock: slow motion, passives, the mess ---------- */
const _upPlay=upPlay;
upPlay=function(dt){const N=RN;if(!N)return _upPlay(dt);chaosInit(N);if(N.supQ>0){N.supQ-=dt;if(N.supQ<=0)N.supT=1.8}if(N.supT>0)N.supT-=dt;
 if(N.slo>0&&!N.dead){N.slo-=dt;dt*=N.slo>1?.25:.4}
 _upPlay(dt);if(RN!==N||G.s!=='play')return;
 const P=N.P,P_=N.h.P||{};if(!N.dead&&!N.won){if(P_.regen)N.hp=Math.min(N.max,N.hp+P_.regen*dt);if(P_.still&&!P.mv)N.hp=Math.min(N.max,N.hp+P_.still*dt);
  if(P_.aura==='slow')for(const e of N.en)if(!e.gone&&!e.D.boss&&Math.abs(e.x-P.x)<70&&Math.abs(e.y-P.y)<70)e.slow=.15}
 const cb=N.cb;if(cb.t>0){cb.t-=dt;if(cb.t<=0){cb.n=0;cb.lv=0}}
 if(N.nk>0)N.nk-=dt;
 for(const d of N.dn)d.t+=dt;N.dn=N.dn.filter(d=>d.t<(d.big?1.1:.75));
 for(const g of N.gb){g.l-=dt;if(g.y>0){g.vy-=420*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt;g.r+=g.vr*dt;if(g.y<=0){g.y=0;if(Math.abs(g.vy)>80){g.vy*=-.35;g.y=.01;g.vx*=.5;g.vz*=.5}else{g.vx=g.vz=g.vr=0}}}}N.gb=N.gb.filter(g=>g.l>0);
 for(const s of N.spl)s.t+=dt;N.spl=N.spl.filter(s=>s.t<9);
 for(const b of N.bm)b.t-=dt;N.bm=N.bm.filter(b=>b.t>0)};
/* ---------- moves: a beam, and Opie's whatever ---------- */
function lineHit(x,y,dx,dy,len,w,dmg,quiet,kb){const N=RN;for(const e of N.en){if(e.gone)continue;const ex=e.x-x,ey=e.y-y,u=ex*dx+ey*dy;if(u<0||u>len)continue;const v=Math.abs(ex*dy-ey*dx);if(v<w+e.D.r)hit(e,dmg,dx*(kb||0),dy*(kb||0),quiet)}}
function fireBeam(dmg,col){const N=RN,P=N.P;lineHit(P.x,P.y,P.fx,P.fy,190,7,dmg,0,160);N.bm.push({x:P.x,y:P.y,dx:P.fx,dy:P.fy,l:190,t:.22,T:.22,c:col});N.shake=Math.max(N.shake,.12);noise(.15,.4,2400);snd(1400,.18,200,'sawtooth',.05)}
const _doA=doA;
doA=function(){const N=RN;chaosInit(N);const h=N.h;
 if(h.at==='beam'){N.aCd=h.acd*mul().cd*(N.r.feather?.8:1);fireBeam(h.admg+N.lv*2,h.id==='fenty'?'#ff3030':h.id==='chromewell'?'#ff5070':'#9ffcff');return}
 if(h.at==='random'){const o=HERO.filter(q=>q.at&&q.at!=='random'&&q.at!=='surge'),q=pick(o);N.h=Object.assign({},h,{at:q.at,ag:q.ag,admg:q.admg,an2:q.an2,ar:q.ar,astun:q.astun,adome:q.adome,acd:h.acd});try{if(q.at==='beam')fireBeam(q.admg+N.lv*2,'#d8c8d0');else _doA()}finally{N.h=h}N.aCd=h.acd*mul().cd;dnum(N,N.P.x,26,N.P.y,q.an,'#d8c8d0',1);return}
 _doA()};
/* ---------- supers as lists of effects (roster.js) ---------- */
const big_=e=>e.D.elite||e.D.boss;
const visE=()=>RN.en.filter(e=>!e.gone&&onScr(e));
const SFX={
 wipe:x=>{for(const e of visE()){if(big_(e))hit(e,x.big||300);else calm(e)}RN.fx.push({k:'flash',x:RN.P.x,y:RN.P.y,t:0})},
 stars:x=>{const N=RN,P=N.P,tg=visE().sort((a,b)=>b.hp-a.hp);for(let i=0;i<x.n;i++){const e=tg.length?tg[i%tg.length]:null;N.st.push({x:e?e.x:P.x+R(-90,90),y:e?e.y:P.y+R(-90,90),t:.3+i*.09,rad:x.rad||24,dmg:x.dmg,g:x.g,c:x.c})}},
 lobs:x=>{const N=RN,P=N.P,v=visE();for(let i=0;i<x.n;i++){const e=v.length?pick(v):null;N.lob.push({t:1,sx:P.x+R(-90,90),sy:P.y-H/2-30,tx:e?e.x:P.x+R(-100,100),ty:e?e.y:P.y+R(-100,100),u:-i*.18,rad:x.rad||40,dmg:x.dmg,rock:4,g:x.g})}},
 stun:x=>{for(const e of visE()){if(x.dmg)hit(e,x.dmg);if(!e.gone&&!e.D.boss)e.stun=x.t}if(x.txt)RN.pop={s:x.txt,t:0}},
 wave:x=>{const f=()=>RN.su.push({k:'wave',t:0,dur:1.2,hs:new Set()});if(x.delay)later(()=>{if(RN)f()},x.delay*1000);else f()},
 dab:x=>RN.su.push({k:'dab',t:0,dur:x.dur||8}),
 tantrum:()=>RN.su.push({k:'tantrum',t:0,dur:2.6,n:0}),
 yukon:()=>RN.su.push({k:'truck',yuk:1,t:0,dur:1.5}),
 zoom:()=>RN.su.push({k:'plane',t:0,dur:4.2,zoom:1}),
 wisp:()=>{RN.wl=8;RN.su.push({k:'wisp',t:0,dur:8})},
 posts:x=>{const P=RN.P;for(let i=0;i<x.n;i++){const a=i/x.n*TAU,d=x.n>1?60:0;RN.pt.push({x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,rad:x.rad,t:0,dur:x.dur||10,dps:x.dps,tk:0,post:1})}},
 cloud:x=>RN.pt.push({x:RN.P.x,y:RN.P.y,rad:x.rad,t:0,dur:x.dur,dps:x.dps,tk:0,cl:1}),
 heal:x=>{RN.hp=Math.min(RN.max,RN.hp+x.v)},hurt:x=>{RN.hp=Math.max(1,RN.hp-x.v);RN.hurtT=.3},seeds:x=>{RN.seeds+=x.v;dnum(RN,RN.P.x,30,RN.P.y,'+'+x.v+' SEEDS','#f8e060',1)},
 pull:()=>{for(const m of RN.mo)m.pull=1},
 dome:x=>{RN.bigDome=x.t;RN.dome=x.t;RN.P.inv=x.t},spy:x=>{RN.spy=x.t;RN.P.inv=x.t},
 friends:x=>{const N=RN,P=N.P,L=PL(),ids=x.ids||L.el||[L.e1,L.e2];N.fr=N.fr.filter(f=>!f.sm);for(let i=0;i<x.n;i++){const a=i/x.n*TAU;N.fr.push({id:ids[i%ids.length],x:P.x+Math.cos(a)*30,y:P.y+Math.sin(a)*30,cd:.15*i,tg:null,fx:-1,life:x.life||12,sm:1})}},
 gamble:()=>{const N=RN;if(Math.random()<.6){for(const e of visE()){if(big_(e))hit(e,420);else calm(e)}N.seeds+=5;N.pop={s:'PAID OUT',t:0}}else{N.hp=Math.max(1,N.hp-20);N.sm=N.smNeed*.6;N.pop={s:'THE HOUSE WINS',t:0};N.hurtT=.3}},
 nuke:x=>{const N=RN;for(const e of N.en){if(e.gone)continue;if(big_(e))hit(e,x.dmg||260);else calm(e)}N.nk=1.4;N.slo=1.2;N.shake=1.6;N.pop={s:'KABOOM',t:0};noise(1.2,.9,120,'lowpass');snd(55,1.2,27,'sawtooth',.09)},
 beam:x=>RN.su.push({k:'beamS',t:0,dur:x.dur||5,dps:x.dps||150,a0:Math.atan2(RN.P.fy,RN.P.fx)}),
 trio:x=>{RN.su.push({k:'trio',t:0,dur:x.dur||7,cd:0});banner('THE WHOLE','ENTIRE CITY',2.4);RN.shake=.8},
 resort:()=>{const N=RN,P=N.P,tx=P.x+P.fx*46,ty=P.y+P.fy*46;N.lob.push({t:1,sx:tx,sy:ty-H/2-60,tx,ty,u:0,rad:80,dmg:700,rock:5});later(()=>{if(RN===N){N.pt.push({x:tx,y:ty,rad:64,t:0,dur:12,dps:34,tk:0,post:1,resort:1});N.shake=1;N.pop={s:'ALL INCLUSIVE',t:0}}},560)},
 random:()=>{const N=RN,h=N.h,o=HERO.filter(q=>q.id!=='opie'),q=pick(o);N.h=q;const k=G.su?G.su.k:0;G.su=G.su||{};G.su.k=Math.random()<.5?1:0;try{doSuper()}finally{N.h=h;G.su.k=k}dnum(N,N.P.x,34,N.P.y,supName(q,G.su.k)+'?','#d8c8d0',1)}};
const _doSuper=doSuper;
doSuper=function(){const N=RN;chaosInit(N);if(!(N.supQ>0)){N.supQ=3.2;N.supD=0;N.supN=supName(N.h,G.su&&G.su.k)}const h=N.h,S=G.su&&G.su.k?h.S2:h.S1;if(!S)return _doSuper();const P=N.P;
 P.inv=Math.max(P.inv,1.2);N.shake=.5;N.sayT=0;noise(.3,.5,300,'lowpass');if(G.su&&G.su.k){N.say={s:h.q2,t:2.6};N.sayT=4}else quip('su',1);
 for(const x of S)(SFX[x.k]||(()=>{}))(x)};
const _supers=supers;
supers=function(dt){const N=RN,P=N.P;
 for(const q of N.su){
  if(q.k==='beamS'){q.ang=q.a0+q.t*3.4;const dx=Math.cos(q.ang),dy=Math.sin(q.ang);lineHit(P.x,P.y,dx,dy,230,9,q.dps*dt,1,60);if(Math.random()<dt*30&&N.gb.length<420)N.gb.push({x:P.x+dx*R(20,200),y:4,z:P.y+dy*R(20,200),vx:R(-40,40),vy:R(60,140),vz:R(-40,40),c:[1,.3,.2],s:1.4,r:0,vr:5,l:.8});N.shake=Math.max(N.shake,.1)}
  else if(q.k==='trio'){q.cd-=dt;q.ang=(q.ang||0)+dt*2.6;const dx=Math.cos(q.ang),dy=Math.sin(q.ang);lineHit(P.x+22,P.y,dx,dy,220,8,110*dt,1,40);
   if(q.cd<=0){q.cd=.45;const v=visE();if(v.length){const e=pick(v);N.st.push({x:e.x,y:e.y,t:.25,rad:30,dmg:90,g:'💵',c:'#58c048'})}
    if(((q.t/1.4)|0)!==q.lr){q.lr=(q.t/1.4)|0;for(const e of N.en){if(e.gone)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<90){hit(e,60,(e.x-P.x)/(d||1)*240,(e.y-P.y)/(d||1)*240);if(!e.gone&&!e.D.boss)e.stun=1}}N.fx.push({k:'thump',x:P.x,y:P.y,rad:90,t:0});N.shake=.5}
    for(let i=0;i<6;i++)N.gb.push({x:P.x+R(-200,200),y:R(30,90),z:P.y+R(-160,60),vx:R(-30,30),vy:R(-40,0),vz:R(-30,30),c:pick([[.35,.25,.25],[.16,.12,.16],[.97,.75,.19]]),s:R(1.5,4),r:0,vr:R(-6,6),l:2})}}}
 _supers(dt)};
/* ---------- drawing: the 3D mess ---------- */
function drawChaos3D(N){if(!N.dn)return;const P=N.P;
 for(const s of N.spl){const a=Math.min(1,(9-s.t)/3)*.55;mPush();mT(s.x,.3,s.z);mRY(s.a);mS(s.r*1.35,1,s.r*1.2);drawT(MESH.flat,{tex:splatTex(),c:s.c,a:a*1.3,nocull:true});mPop()}
 for(const g of N.gb){mPush();mT(g.x,g.y+g.s*.5,g.z);mRY(g.r);mRX(g.r*.7);mS(g.s);put(Q.grass.run(MESH.cube,texWhite,true),GL3.m,{c:g.c});mPop()}
 for(const f of N.fx)if(f.k==='boom'){const q=f.t/.4;sprite(f.x,10,f.y,f.rad*(1+q*1.6),[1,.85,.45],(1-q)*.9,true);sprite(f.x,10,f.y,f.rad*.6*(1+q),[1,1,1],(1-q),true);ringAt(f.x,f.y,f.rad*(.5+q*2),f.c?'#ffffff':'#ffd890',1-q)}
 for(const b of N.bm){const k=b.t/b.T,c=hex(b.c),w=3+k*4,px=-b.dy*w,pz=b.dx*w,x1=b.x+b.dx*b.l,z1=b.y+b.dy*b.l,cc=[c[0]*k,c[1]*k,c[2]*k];ribbon([b.x-px,7,b.y-pz],[b.x+px,7,b.y+pz],[x1+px,7,z1+pz],[x1-px,7,z1-pz],cc,cc,cc,cc);sprite(b.x+b.dx*10,8,b.y+b.dy*10,18,c,k,true)}
 for(const q of N.su){
  if(q.k==='beamS'&&q.ang!==undefined){const dx=Math.cos(q.ang),dy=Math.sin(q.ang),w=6+Math.sin(GT*40)*2,px=-dy*w,pz=dx*w,x1=P.x+dx*230,z1=P.y+dy*230,c=[1,.18,.15];ribbon([P.x-px,9,P.y-pz],[P.x+px,9,P.y+pz],[x1+px,9,z1+pz],[x1-px,9,z1-pz],c,c,c,c);sprite(P.x+dx*8,12,P.y+dy*8,22,[1,.3,.2],1,true);for(let i=0;i<6;i++)sprite(P.x+dx*(40+i*32),9,P.y+dy*(40+i*32),12,[1,.5,.3],.6,true)}
  else if(q.k==='trio'){const j=Math.abs(Math.sin(q.t*11))*5,j2=Math.abs(Math.sin(q.t*7+1))*3;
   drawCast('GVIR',P.x-26,P.y+6,0,{id:'trio-g',scale:.9,y:j,sup:(q.t*2)%1});drawCast('TRUMP',P.x+26,P.y+6,0,{id:'trio-t',scale:.95,y:j2,cast:(q.t*1.6)%1});
   const fa=q.ang||0;drawCast('FENTY',P.x+22,P.y-22,Math.atan2(Math.cos(fa),Math.sin(fa)),{id:'trio-f',scale:.95});
   const dx=Math.cos(fa),dy=Math.sin(fa),px=-dy*4,pz=dx*4,ox=P.x+22,oz=P.y-22,x1=ox+dx*220,z1=oz+dy*220,c=[1,.19,.19];ribbon([ox-px,15,oz-pz],[ox+px,15,oz+pz],[x1+px,4,z1+pz],[x1-px,4,z1-pz],c,c,c,c);sprite(x1,4,z1,20,[1,.75,.2],.9,true);
   pool(P.x,P.y,120,'#f86818',.25+.1*Math.sin(GT*20))}}
 if(N.nk>0)pool(P.x,P.y,300,'#ffffff',Math.min(1,N.nk));
}
/* ---------- drawing: numbers, words, the streak ---------- */
function hudChaos(N,W){if(!N.dn)return;
 for(const d of N.dn){const p=project(d.x,d.y+8+d.t*(d.big?40:30),d.z);if(!p)continue;const u=d.t,sc=d.big?(u<.1?3.2-u*8:2.4):(u<.08?1.6:1),s=d.s,x=p.x/HK+d.ox,y=p.y/HK;hx.globalAlpha=Math.max(0,Math.min(1,(d.big?1.1:.75)-u)*3);
  const z=d.big?2:1;hx.save();hx.translate(x,y);hx.scale(sc/z,sc/z);text(s,-tw(s,z)/2,-4,z,d.c,'#141018');hx.restore()}hx.globalAlpha=1;
 const cb=N.cb;if(cb.n>=5){const s='x'+cb.n,w=(cb.t/2.6),k=1+Math.max(0,.2-((2.6-cb.t)))*2;hx.save();hx.translate(W-8,34);hx.scale(k,k);text(s,-tw(s,3),0,3,cb.n>=100?'#ff3060':cb.n>=25?'#f8a030':'#f8e060','#141018');hx.restore();r('#3a2040',W-60,58,52,3);r('#ff3060',W-60,58,52*w,3);text('STREAK',W-8-tw('STREAK',1),62,1,'#ff8aa0',null)}
 if(N.supQ>0||N.supT>0){CW=W;const v=fmtN((N.supD||0)*10),a=N.supQ>0?1:Math.min(1,N.supT*2),y=HH-150;hx.globalAlpha=a;ctext(v,y,3,'#f8e060','#141018');ctext(N.supN||'SUPER',y+26,1,'#ffffff','#141018');hx.globalAlpha=1}
 if(N.nk>0){hx.globalAlpha=Math.min(1,N.nk);r('#ffffff',0,0,W,HH);hx.globalAlpha=1}}
