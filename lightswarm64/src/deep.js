/* =====================================================================
   LIGHTSWARM 64 - deeper runs
   Four things that give an expedition a shape of its own:
   - Evolutions: a sprout kind at LV 5 and the thing from home it pairs
     with offer an evolution at the next level-up.
   - Eight more finds.
   - Something to do three times on the way to the Guardian: hold a
     circle, chase a golden buddy, wake three stones, or take a dare.
   - Every Guardian fights its own way. Attacks are drawn on the ground
     before they land. At half health it wakes up properly.
     (Pythorn keeps the cartridge's own fight.)
   ===================================================================== */
'use strict';
/* ---------- evolutions: one for each sprout kind ---------- */
const EVO=[
 {n:'BONFIRE',w:'wrench',d:'Embers seek out five buddies at once and burst.'},
 {n:'ROCKSLIDE',w:'acorn',d:'Six Pebs come down in a line, one after another.'},
 {n:'WHIRLPOOL',w:'boots',d:'Eight more Dews circle further out, the other way. They slow what they catch.'},
 {n:'THUNDERHEAD',w:'moon',d:'Lightning finds four buddies at a time and stops them cold.'},
 {n:'THE GARDEN',w:'tea',d:'The patch walks with you. It never fades, and it mends you.'},
 {n:'METEOR SHOWER',w:'nectar',d:'Stars never stop falling. Some leave a mote behind.'}];
const pairOf=id=>EVO.findIndex(v=>v.w===id),psOf=id=>PS.find(p=>p.id===id);
const evoReady=t=>RN.w[t]>=5&&RN.p[EVO[t].w]>0&&!(RN.evo&&RN.evo[t]);
const wName=t=>RN&&RN.evo&&RN.evo[t]?EVO[t].n:WP[t].n;
/* the hint a card carries about what goes with what */
function pairHint(c){const N=RN;if(c.k==='w'&&c.lv===4&&!N.p[EVO[c.t].w])return ' Then find '+psOf(EVO[c.t].w).n+' to evolve it.';
 if(c.k==='p'&&!c.lv){const t=pairOf(c.p.id);if(t>=0&&N.w[t]>0)return ' Pairs with '+WP[t].n+'.'}return''}
{const _d=deal;deal=function(){_d();if(G.s!=='cards'||G.find)return;const t=EVO.findIndex((v,i)=>evoReady(i));if(t<0)return;if(G.cards.length>=3||G.cards[0].k==='b')G.cards.pop();G.cards.unshift({k:'e',t});G.ci=0}}
{const _t=take;take=function(c){const N=RN;
 if(c.k==='e'){N.evo=N.evo||{};N.evo[c.t]=1;N.evT_=N.evT_||[0,0,0,0,0,0];SV.stat.evos=(SV.stat.evos||0)+1;N.pop={s:EVO[c.t].n,t:0};N.cheer=1.6;N.fx.push({k:'flash',x:N.P.x,y:N.P.y,t:0});snd(392,.12);later(()=>snd(587,.12),110);later(()=>snd(784,.12),220);later(()=>snd(1175,.5),330);_t({k:'b'});return}
 if(c.k==='r'&&c.r.id==='toolbox')for(let i=0;i<2;i++){const o=options();if(!o.length)break;const q=pick(o.filter(x=>x.lv>0).length?o.filter(x=>x.lv>0):o);if(q.k==='w'){N.w[q.t]++;syncSwarm()}else{N.p[q.p.id]++;if(q.p.id==='oil'){N.max+=20;N.hp=Math.min(N.max,N.hp+20)}if(q.p.id==='louie'&&!N.lou)N.lou={x:N.P.x-20,y:N.P.y,st:0,tg:null,n:0,v:0,fx:1}}N.fx.push({k:'txt',s:cardName(q)+' +1',x:N.P.x,y:N.P.y-20-i*12,t:-.6,c:'#f8a030'})}
 if(c.k!=='r'&&N.r.clock){for(const e of N.en)if(!e.gone&&!e.D.boss&&onScr(e))e.stun=Math.max(e.stun,2)}
 _t(c)}}
function evoTick(dt){const N=RN,P=N.P;if(!N.evo||N.won)return;const T=N.evT_||(N.evT_=[0,0,0,0,0,0]),M=mul(),cd=M.cd*M.wcd;for(let i=0;i<6;i++)T[i]-=dt;
 if(N.evo[0]&&T[0]<=0){T[0]=.75*cd;const S=sigInit(N);near(P.x,P.y,5,180).forEach((e,i)=>{const a=i*1.26+N.t;S.q.push({k:'home',br:26,x:P.x,y:P.y-6,vx:Math.cos(a)*110,vy:Math.sin(a)*110,l:2,dmg:24,tg:e,c:'#ff8030',sp:200,hs:new Set()})})}
 if(N.evo[1]&&T[1]<=0){const e=near(P.x,P.y,1,170)[0];if(e){T[1]=3.2*cd;const d=Math.hypot(e.x-P.x,e.y-P.y)||1,dx=(e.x-P.x)/d,dy=(e.y-P.y)/d;for(let i=0;i<6;i++)N.lob.push({t:1,sx:P.x,sy:P.y-6,tx:P.x+dx*(30+i*26),ty:P.y+dy*(30+i*26),u:-i*.16,rad:38,dmg:60})}}
 if(N.evo[2]){for(let i=0;i<8;i++){const a=-N.t*2.2+i*TAU/8,x=P.x+Math.cos(a)*68,y=P.y+Math.sin(a)*68;for(const e of N.en)if(!e.gone&&(e.dw||0)<N.t&&Math.abs(e.x-x)<e.D.r+7&&Math.abs(e.y-y)<e.D.r+7){e.dw=N.t+.35;e.slow=1.2;hit(e,20,-(e.x-P.x)*1.2,-(e.y-P.y)*1.2)}}}
 if(N.evo[3]&&T[3]<=0){const v=N.en.filter(e=>!e.gone&&onScr(e));if(v.length){T[3]=1.25*cd;for(let i=0;i<4;i++){const e=pick(v);if(e.gone)continue;N.zl.push({pts:[[e.x+R(-14,14),e.y-110],[e.x+R(-16,16),e.y-70],[e.x+R(-10,10),e.y-34],[e.x,e.y-6]],t:.2});N.fx.push({k:'thump',x:e.x,y:e.y,rad:24,t:0});if(!e.D.boss)e.stun=Math.max(e.stun,1);hit(e,80)}say('thun',.1,()=>{noise(.2,.4,2200);snd(180,.2,60,'sawtooth',.05)})}}
 if(N.evo[4]){N.hp=Math.min(N.max,N.hp+1.4*dt);if(T[4]<=0){T[4]=.25;for(const e of N.en)if(!e.gone&&Math.hypot(e.x-P.x,e.y-P.y)<62+e.D.r){e.slow=Math.max(e.slow,.3);hit(e,15,0,0,1)}}}
 if(N.evo[5]&&T[5]<=0){const v=N.en.filter(e=>!e.gone&&onScr(e));if(v.length){T[5]=.42*cd;const e=N.boss&&onScr(N.boss)&&Math.random()<.35?N.boss:pick(v);N.st.push({x:e.x,y:e.y,t:.4,rad:26,dmg:42});if(Math.random()<.22)mote(e.x,e.y,1)}}}
/* ---------- more finds ---------- */
RL.push(
 {id:'bramble',n:'BRAMBLE COAT',d:'When something hits you, everything close is lit and thrown back.'},
 {id:'clock',n:'STOPPED WATCH',d:'Every pick you make freezes the dark for two seconds.'},
 {id:'shoe',n:'HORSESHOE',d:'Every twenty seconds, every mote on the field comes to you.'},
 {id:'battery',n:'SPARE BATTERY',d:'Your own auto weapon shines a third brighter.'},
 {id:'jam',n:'BERRY JAM',d:'Berries mend twice as much and burst when you pick them up.'},
 {id:'dice',n:'LOADED DICE',d:'Big hits land nearly twice as often.'},
 {id:'blanket',n:'PICNIC BLANKET',d:'Stand still for a moment and your light mends quickly.'},
 {id:'toolbox',n:'TOOLBOX',d:'Right now: two things you carry go up a level.'});
{const _h=hurt;hurt=function(d){const N=RN,h0=N.hp;_h(d);if(N.r.bramble&&N.hp<h0){N.ring={t:0,rad:72,col:'#a8f080'};for(const e of N.en){if(e.gone)continue;const dx=e.x-N.P.x,dy=e.y-N.P.y,q=Math.hypot(dx,dy)||1;if(q<72+e.D.r)hit(e,40+N.lv*4,dx/q*320,dy/q*320)}}}}
function findTick(dt){const N=RN,P=N.P;
 if(N.r.shoe){N.shoeT=(N.shoeT===undefined?20:N.shoeT)-dt;if(N.shoeT<=0&&N.mo.length){N.shoeT=20;for(const m of N.mo)if(!m.held)m.pull=1;N.ring={t:0,rad:170,col:'#f8e060'};snd(988,.15,1568,'sine',.04)}}
 if(N.r.blanket){N.sitT=P.mv?0:(N.sitT||0)+dt;if(N.sitT>1.2)N.hp=Math.min(N.max,N.hp+4*dt)}
 if(N.r.jam&&(N.berries||0)>(N.jamN||0)){N.jamN=N.berries;N.hp=Math.min(N.max,N.hp+18);N.ring={t:0,rad:80,col:'#ff6a88'};for(const e of N.en){if(e.gone)continue;const dx=e.x-P.x,dy=e.y-P.y,q=Math.hypot(dx,dy)||1;if(q<80+e.D.r)hit(e,50+N.lv*5,dx/q*200,dy/q*200)}}}
/* ---------- something to do ---------- */
const OBAT=[75,165,225],OBK=['circle','gold','stones','dare'];
const OBI={circle:['HOLD THE CIRCLE','STAND IN IT UNTIL IT FILLS'],gold:['A GOLDEN BUDDY','IT IS CARRYING A GIFT. CATCH IT'],stones:['WAKE THE STONES','TOUCH ALL THREE'],dare:['A DARE','STEP IN: TWICE THE DARK, TWICE THE MOTES']};
function obStart(k){const N=RN,P=N.P,a=R(0,TAU),o={k,t:0,T:{circle:28,gold:26,stones:26,dare:16}[k],p:0};
 if(k==='circle'||k==='dare'){const d=k==='dare'?62:88;o.x=P.x+Math.cos(a)*d;o.y=P.y+Math.sin(a)*d}
 else if(k==='stones')o.pts=[0,1,2].map(i=>({x:P.x+Math.cos(a+i*2.094)*92,y:P.y+Math.sin(a+i*2.094)*92,on:0}));
 else{const id=PL().pick(N.t),e=spawn(id,P.x+Math.cos(a)*100,P.y+Math.sin(a)*100);e.gone=0;e.D=Object.assign({},EN[id],{ai:'flee',dmg:0,xp:0,spit:0,spawns:0,heal:0,split:0,gas:0,blink:0,creep:0,elite:0});e.hp=e.max=60+N.t*3.2;e.spd=50;e.life=o.T+1;e.gold=1;o.e=e}
 N.ob=o;N.evT=Math.max(N.evT||0,9);banner(OBI[k][0],OBI[k][1],2.6);snd(784,.1);later(()=>snd(1047,.1),100);later(()=>snd(1319,.2),200)}
function obWin(){const N=RN,P=N.P;SV.stat.obs=(SV.stat.obs||0)+1;N.obN=(N.obN||0)+1;N.seeds+=4;N.it.push({k:'chest',x:P.x+P.fx*26,y:P.y+P.fy*26,t:0});for(let i=0;i<8;i++)mote(P.x+R(-40,40),P.y+R(-40,40),2);banner('NICELY DONE','A GIFT, AND 4 SEEDS',2.2);snd(659,.1);later(()=>snd(880,.1),90);later(()=>snd(1319,.3),180);N.ob=null}
function obTick(dt){const N=RN,P=N.P;if(N.won){N.ob=null;N.dareT=0;return}
 if(!N.obQ){N.obQ=OBK.slice().sort(()=>Math.random()-.5);N.obD={}}
 for(let i=0;i<3;i++)if(!N.obD[i]&&N.t>=OBAT[i]){N.obD[i]=1;if(N.t<OBAT[i]+8&&!N.ob&&!N.boss)obStart(N.obQ[i])}
 if(N.dareT>0){N.dareT-=dt;N.dareS=(N.dareS||0)-dt;if(N.dareS<=0){N.dareS=.16;if(N.en.length<250)spawn(PL().pick(N.t))}if(N.dareT<=0){SV.stat.obs=(SV.stat.obs||0)+1;N.obN=(N.obN||0)+1;N.seeds+=4;banner('DARE DONE','4 SEEDS',2)}}
 const o=N.ob;if(!o)return;o.t+=dt;
 if(o.k==='circle'){if(Math.hypot(P.x-o.x,P.y-o.y)<34)o.p+=dt/6;else o.p=Math.max(0,o.p-dt/30);if(o.p>=1){obWin();return}}
 else if(o.k==='gold'){const e=o.e;o.x=e.x;o.y=e.y;o.p=1-Math.max(0,e.hp)/e.max;if(e.gone){if(e.hp<=0)obWin();else N.ob=null;return}}
 else if(o.k==='stones'){let b=null,bd=1e9;for(const q of o.pts){const d=Math.hypot(P.x-q.x,P.y-q.y);if(!q.on&&d<17){q.on=1;o.p+=1/3;snd(660+o.p*600,.15,880+o.p*600,'sine',.05);N.fx.push({k:'thump',x:q.x,y:q.y,rad:40,t:0});for(const e of N.en)if(!e.gone&&Math.hypot(e.x-q.x,e.y-q.y)<60)hit(e,60,(e.x-q.x)*4,(e.y-q.y)*4)}if(!q.on&&d<bd){bd=d;b=q}}if(!b){SFX.wipe({big:160});obWin();return}o.x=b.x;o.y=b.y}
 else if(o.k==='dare'&&Math.hypot(P.x-o.x,P.y-o.y)<20){N.ob=null;N.dareT=28;banner('YOU ASKED FOR IT','28 SECONDS',2);snd(147,.4,73,'sawtooth',.06);return}
 if(o.t>=o.T){if(o.k==='gold')o.e.gone=1;N.ob=null;if(o.k!=='dare')banner('TOO LATE','THERE WILL BE ANOTHER',1.6)}}
{const _g=gain;gain=function(v){_g(RN&&RN.dareT>0?v*2:v)}}
/* ---------- what lands on the ground ----------
   c: a circle that fills, then hits. l: a line that fills, then burns for a moment. p: a pool that stays.
   w: beams turning round the Guardian. Everything warns before it hurts. */
function hz(o){const N=RN;(N.hz||(N.hz=[])).push(Object.assign({t:0,T:.9,dmg:19,c:N.boss?N.boss.D.shot:'#ff5050'},o))}
const segD=(px,py,h)=>{const dx=px-h.x,dy=py-h.y,u=dx*h.dx+dy*h.dy;return u<0||u>h.len?1e9:Math.abs(dx*h.dy-dy*h.dx)};
function hzTick(dt){const N=RN,P=N.P;if(!N.hz||!N.hz.length)return;if(N.won||!N.boss){N.hz.length=0;return}
 for(const h of N.hz){h.t+=dt;if(h.w)for(const k of['x','y'])h[k]=N.boss[k];if(h.t<h.T)continue;
  if(h.k==='c'){h.done=1;N.fx.push({k:'thump',x:h.x,y:h.y,rad:h.rad,t:0});N.shake=Math.max(N.shake,.2);say('hzc',.08,()=>{noise(.14,.4,260,'lowpass');snd(90,.15,45,'sine',.06)});if(Math.hypot(P.x-h.x,P.y-h.y)<h.rad)hurt(h.dmg)}
  else if(h.k==='l'){if(!h.snd){h.snd=1;say('hzl',.1,()=>{noise(.2,.3,1800);snd(700,.2,200,'sawtooth',.04)})}if(segD(P.x,P.y,h)<h.wd)hurt(h.dmg);if(h.t>h.T+(h.hold||.22))h.done=1}
  else if(h.k==='p'){if(Math.hypot(P.x-h.x,P.y-h.y)<h.rad*.9)hurt(h.dmg);if(h.t>h.T+h.dur)h.done=1}
  else if(h.k==='w'){const a=h.a+(h.t-h.T)*h.spin;for(let i=0;i<h.n;i++){const b=a+i*TAU/h.n;if(segD(P.x,P.y,{x:h.x,y:h.y,dx:Math.cos(b),dy:Math.sin(b),len:h.len})<h.wd)hurt(h.dmg)}if(h.t>h.T+h.dur)h.done=1}}
 N.hz=N.hz.filter(h=>!h.done)}
/* ---------- the attacks ----------
   Each runs until it returns true. a.t is its clock, a.n how many have gone off, p2 the second half. */
const shot=(e,a,v,l)=>RN.ep.push({x:e.x,y:e.y-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:l||3.4,c:e.D.shot});
const every=(a,s,n)=>{if(a.t>=a.n*s&&a.n<n){a.n++;return true}return false};
const ATK={
 slam(e,a,P,p2){const n=p2?5:3;if(every(a,.55,n))hz({k:'c',x:P.x+P.fx*(P.mv?14:0),y:P.y+P.fy*(P.mv?14:0),rad:30,T:.85});return a.t>n*.55+.4},
 stomp(e,a,P,p2){const n=p2?3:2;if(every(a,.7,n))hz({k:'c',x:e.x,y:e.y,rad:48+a.n*22,T:.95});return a.t>n*.7+.5},
 leap(e,a,P,p2){const T=.95,n=p2?2:1;if(every(a,1.35,n)){a.sx=e.x;a.sy=e.y;a.tx=P.x+P.fx*(P.mv?20:0);a.ty=P.y+P.fy*(P.mv?20:0);hz({k:'c',x:a.tx,y:a.ty,rad:46,T})}const u=Math.min(1,(a.t-(a.n-1)*1.35)/T);e.x=lerp(a.sx,a.tx,u);e.y=lerp(a.sy,a.ty,u);e.hopY=Math.sin(u*Math.PI)*46;if(u>=1)e.hopY=0;return a.t>n*1.35},
 line(e,a,P,p2){const n=p2?4:2;if(every(a,.6,n)){const d=Math.atan2(P.y-e.y,P.x-e.x);hz({k:'l',x:e.x,y:e.y,dx:Math.cos(d),dy:Math.sin(d),len:270,wd:10,T:.8})}return a.t>n*.6+.5},
 lanes(e,a,P,p2){const n=p2?3:2;if(every(a,1,n)){const v=a.n%2;for(let i=-2;i<=2;i++)hz(v?{k:'l',x:P.x+i*44,y:P.y-170,dx:0,dy:1,len:340,wd:9,T:1}:{k:'l',x:P.x-170,y:P.y+i*44,dx:1,dy:0,len:340,wd:9,T:1})}return a.t>n+.4},
 wheel(e,a,P,p2){if(every(a,9,1))hz({k:'w',x:e.x,y:e.y,a:Math.atan2(P.y-e.y,P.x-e.x)+.8,n:p2?3:2,spin:(Math.random()<.5?-1:1)*(p2?.8:.7),len:190,wd:8,T:1,dur:3,w:1});return a.t>4},
 fan(e,a,P,p2){const n=p2?5:3,m=p2?7:5;if(every(a,.45,n)){const d=Math.atan2(P.y-e.y,P.x-e.x)+(a.n%2?0:.12);for(let i=0;i<m;i++)shot(e,d+(i-(m-1)/2)*.22,84);snd(330,.08,220,'square',.03)}return a.t>n*.45+.3},
 spiral(e,a,P,p2){const n=p2?34:22;while(every(a,.085,n)){shot(e,a.n*.42+(e.n||0),60);if(p2)shot(e,a.n*.42+(e.n||0)+Math.PI,60)}say('spi',.12,()=>snd(500,.05,300,'square',.02));return a.t>n*.085+.4},
 rain(e,a,P,p2){const n=p2?13:8;while(every(a,.14,n))hz({k:'c',x:P.x+R(-95,95),y:P.y+R(-85,85),rad:24,T:.95});return a.t>n*.14+.6},
 pools(e,a,P,p2){const n=p2?5:3;while(every(a,.3,n))hz({k:'p',x:P.x+R(-60,60),y:P.y+R(-55,55),rad:27,T:.9,dur:5,dmg:12});return a.t>n*.3+.5},
 wall(e,a,P,p2){const n=p2?2:1;if(every(a,1.3,n)){const s=Math.random()<.5?-1:1,v=Math.random()<.5,g=RI(8)+2;for(let i=0;i<13;i++)if(Math.abs(i-g)>1){const o=(i-6)*21;RN.ep.push(v?{x:P.x+s*150,y:P.y+o,vx:-s*66,vy:0,l:4.6,c:e.D.shot}:{x:P.x+o,y:P.y+s*150,vx:0,vy:-s*66,l:4.6,c:e.D.shot})}snd(196,.3,98,'sawtooth',.04)}return a.t>n*1.3+.5},
 rings(e,a,P,p2){const n=p2?3:2;if(every(a,.6,n)){const m=12,o=a.n*.26;for(let i=0;i<m;i++)shot(e,o+i/m*TAU,58,4);snd(330,.15,165,'square',.04)}return a.t>n*.6+.3}};
/* who does what. charge, ring and call are the cartridge's own. */
const GSET={
 STONESQUIRE:['slam','leap','call'],BOTTIEPRIME:['fan','line','call','spiral'],ALGORITHM:['spiral','wall','call','rain'],
 DUMPSTERKING:['rain','leap','call'],BLOOMBOARG:['charge','pools','charge','ring'],AURICORN:['charge','wheel','rings'],
 THORNBACK:['rings','stomp','call','rain'],BOTTIEBOSS:['line','fan','wheel','call'],FIRSTKEEPER:['wheel','rings','rain','spiral'],
 VEXA:['fan','charge','lanes','call'],DEACONVOSS:['line','leap','call','rings'],ASHWARDEN:['pools','stomp','rain'],
 CELESTINE:['lanes','spiral','call','line'],FLETCHER:['charge','slam','fan','call'],THEHAND:['slam','leap','wall'],
 COMMISSIONER:['fan','rain','wall','call'],HGIANT:['stomp','leap','lanes']};
{const _b=bossAI;bossAI=function(e,dt,ux,uy,d,sp){const S=GSET[e.id],N=RN,P=N.P;
 if(!e.p2&&e.hp<e.max*.5){e.p2=1;banner((e.D.n||e.id)+' IS WIDE AWAKE','HALF WAY THERE',2.2);N.shake=.6;snd(110,.5,220,'sawtooth',.07);if(S)hz({k:'c',x:e.x,y:e.y,rad:80,T:1})}
 if(!S||(e.ph>0&&e.ph<5))return _b(e,dt,ux,uy,d,sp);
 if(e.ph===0){e.cd-=dt;if(e.cd<=0){const k=S[(e.n=(e.n||0)+1)%S.length];
   if(k==='charge'){e.ph=1;e.pt=.85;e.cx=ux;e.cy=uy;snd(147,.3,220,'sawtooth',.05)}else if(k==='ring'){e.ph=3;e.pt=.6}else if(k==='call'){e.ph=4;e.pt=.5}
   else{e.ph=5;e.atk={k,t:-.35,n:0}}}
  return sp*(1+Math.max(0,N.t-BOSS_AT)/120)}
 const a=e.atk;a.t+=dt;e.pt=Math.max(0,-a.t);if(a.t>=0&&ATK[a.k](e,a,P,!!e.p2)){e.ph=0;e.hopY=0;e.cd=e.p2?1.2:2}return a.k==='leap'?0:sp*.3}}
/* they last long enough to fight: more health, and past a point a burst in one second counts for much less */
{const _s=spawn;spawn=function(id,x,y){const e=_s(id,x,y);if(e&&e.D.boss){e.hp*=GSET[id]?2.6:1.8;e.max=e.hp;e.bS=0;e.bT=0}return e}}
{const _h=hit;hit=function(e,d,x,y,q){if(!e.D.boss||e.gone||e.bS===undefined)return _h(e,d,x,y,q);const N=RN;if(N.t-e.bT>1){e.bT=N.t;e.bS=0}const h0=e.hp;_h(e,e.bS>e.max*.05?d*.2:d,x,y,q);e.bS+=h0-e.hp}}
/* ---------- hooks ---------- */
{const _w=weapons;weapons=function(dt){_w(dt);if(RN)evoTick(dt)}}
{const _e=enemies;enemies=function(dt){_e(dt);hzTick(dt)}}
{const _o=others;others=function(dt){_o(dt);obTick(dt);findTick(dt)}}
/* ---------- drawing ---------- */
const GRY=2.4; /* warnings float just over the grass */
const _hzo={c:null,a:.3,unlit:true,nocull:true};
function flatDisc(x,z,r,c,a,y){mPush();mT(x,(y||.5)+GRY,z);mS(r,1,r);_hzo.c=c;_hzo.a=a;drawT(MESH.disc,_hzo);mPop()}
/* a solid ring: the glowing one washes out to white on a bright floor */
function warnRing(x,z,r,a){mPush();mT(x,.7+GRY,z);mS(r);_hzo.c=[1,.16,.2];_hzo.a=a;drawT(MESH.ring,_hzo);mPop()}
function strip(x,z,dx,dz,len,wd,c,a){mPush();mT(x+dx*len/2,.55+GRY,z+dz*len/2);mRY(Math.atan2(dx,dz));mS(wd*2,1,len);_hzo.c=c;_hzo.a=a;drawT(MESH.strip,_hzo);mPop()}
/* red edges on anything long, whatever colour the Guardian throws */
function edges(x,z,dx,dz,len,wd,a){for(const s of[-1,1])strip(x-dz*wd*s,z+dx*wd*s,dx,dz,len,1.5,[1,.14,.18],a)}
function deepDraw(N){const P=N.P;if(!MESH.strip){const b=new MB();b.quad([-.5,0,.5],[.5,0,.5],[.5,0,-.5],[-.5,0,-.5],'#ffffff');MESH.strip=b.done();MESHES.length=0}
 if(N.evo){if(N.evo[2])for(let i=0;i<8;i++){const a=-N.t*2.2+i*TAU/8,x=P.x+Math.cos(a)*68,z=P.y+Math.sin(a)*68;drawBud(2,x,z,-a*3,5,.95);sprite(x,8,z,14,[.4,.7,1],.4,true)}
  if(N.evo[4]){pool(P.x,P.y,72,'#80d060',.2);for(let i=0;i<10;i++){const a=i*.628+GT*.25,rr=60*(.35+.6*((i*37)%10)/10);sprite(P.x+Math.cos(a)*rr,3,P.y+Math.sin(a)*rr*.9,4.5,i%2?[1,1,1]:[1,.9,.4],.85,true)}}}
 for(const h of N.hz||[]){const c=hex(h.c),u=Math.min(1,h.t/h.T),on=h.t>=h.T,bl=.16+.1*Math.sin(GT*22)*u;
  if(h.k==='c'){flatDisc(h.x,h.y,h.rad,[1,.15,.2],bl);flatDisc(h.x,h.y,h.rad*u,c,.32,.6);warnRing(h.x,h.y,h.rad,.95)}
  else if(h.k==='p'){if(!on){flatDisc(h.x,h.y,h.rad,[1,.15,.2],bl);warnRing(h.x,h.y,h.rad,.9)}else{const f=Math.min(1,(h.T+h.dur-h.t)*2);flatDisc(h.x,h.y,h.rad,c,.42*f);pool(h.x,h.y,h.rad*1.1,h.c,.5*f);for(let i=0;i<4;i++){const a=GT+i*1.57+h.x;sprite(h.x+Math.cos(a)*h.rad*.5,4+Math.sin(GT*4+i)*2,h.y+Math.sin(a)*h.rad*.5,6,c,.6*f,true)}}}
  else if(h.k==='l'){if(!on)strip(h.x,h.y,h.dx,h.dy,h.len,h.wd,[1,.12,.16],bl+.16);strip(h.x,h.y,h.dx,h.dy,h.len,h.wd*u,c,on?.9:.18);edges(h.x,h.y,h.dx,h.dy,h.len,h.wd,.95);if(on)for(let i=0;i<7;i++)sprite(h.x+h.dx*h.len*(i+.5)/7,6,h.y+h.dy*h.len*(i+.5)/7,20,c,.6,true)}
  else if(h.k==='w'){const a=h.a+(on?(h.t-h.T)*h.spin:0);for(let i=0;i<h.n;i++){const b=a+i*TAU/h.n,dx=Math.cos(b),dz=Math.sin(b);strip(h.x,h.y,dx,dz,h.len,h.wd,on?c:[1,.12,.16],on?.75:bl+.16);edges(h.x,h.y,dx,dz,h.len,h.wd,.9);if(on)for(let j=1;j<7;j++)sprite(h.x+dx*h.len*j/7,6,h.y+dz*h.len*j/7,15,c,.5,true)}}}
 const o=N.ob;if(o){const g=.5+.2*Math.sin(GT*5);
  if(o.k==='circle'){flatDisc(o.x,o.y,34,[.4,1,.5],.14);flatDisc(o.x,o.y,34*o.p,[.6,1,.6],.3,.6);ringAt(o.x,o.y,34,'#a8f080',.9);pool(o.x,o.y,44,'#a8f080',.3)}
  else if(o.k==='dare'){ringAt(o.x,o.y,20,'#ff5a60',.9);ringAt(o.x,o.y,14+Math.sin(GT*6)*3,'#ffd060',.7);pool(o.x,o.y,40,'#ff4050',g);sprite(o.x,14+Math.sin(GT*3)*3,o.y,12,[1,.4,.3],.9,true)}
  else if(o.k==='stones')for(const q of o.pts){mPush();mT(q.x,q.on?9:6,q.y);mRY(q.on?GT*2:q.x);mS(1.5);draw(MESH.sigil,q.on?{unlit:true,add:.15}:{c:[.5,.5,.6]});mPop();if(q.on){sprite(q.x,10,q.y,22,[1,.9,.5],.5,true);pool(q.x,q.y,30,'#f8e060',.4)}else ringAt(q.x,q.y,17,'#f8e060',g)}
  else if(o.k==='gold'){pool(o.x,o.y,34,'#ffd23f',g);sprite(o.x,12,o.y,34,[1,.8,.3],.35,true);mPush();mT(o.x,o.e.D.sz*1.1+Math.sin(GT*6)*2,o.y);mRY(GT*2);mS(.7);draw(MESH.chest,{add:.12});mPop()}}}
{const _d=drawChaos3D;drawChaos3D=function(N){_d(N);deepDraw(N)}}
/* the task at the top, and an arrow when it is off the screen */
function deepHud(N,W){const o=N.ob;
 if(N.dareT>0){rbox('rgba(70,12,28,.88)',W/2-52,45,104,16,6);bar(W/2-46,57,92,1.8,N.dareT/28,'#ffb0a0','#ff3a50');const s='DARE  '+Math.ceil(N.dareT);text(s,W/2-tw(s,1)/2,48,1,'#ffb0a0',null)}
 if(!o)return;const s=OBI[o.k][0]+'  '+Math.ceil(o.T-o.t),w=Math.max(70,tw(s,1)+18),late=o.T-o.t<7&&((GT*5)|0)%2;rbox('rgba(26,21,58,.92)',W/2-w/2,45,w,16,6);bar(W/2-w/2+6,57,w-12,1.8,o.k==='dare'?1-o.t/o.T:Math.min(1,o.p),o.k==='dare'?'#ffb0a0':'#d8ffa8',o.k==='dare'?'#ff3a50':'#58c048');text(s,W/2-tw(s,1)/2,48,1,late?'#ff8aa0':'#f8e060',null);
 const p=project(o.x,8,o.y),px=p?p.x/HK:W/2,py=p?p.y/HK:HH;if(p&&px>8&&px<W-8&&py>50&&py<HH-46)return;
 const cx=W/2,cy=HH*.46,a=Math.atan2((p?py:HH)-cy,(p?px:W/2)-cx),k=Math.min((W/2-16)/Math.max(.01,Math.abs(Math.cos(a))),(HH*.46-66)/Math.max(.01,Math.abs(Math.sin(a)))),x=cx+Math.cos(a)*k,y=cy+Math.sin(a)*k,b=1+.15*Math.sin(GT*8);
 hx.save();hx.translate(x,y);hx.rotate(a);hx.scale(b,b);hx.beginPath();hx.moveTo(10,0);hx.lineTo(-6,-8);hx.lineTo(-2,0);hx.lineTo(-6,8);hx.closePath();hx.lineWidth=3;hx.strokeStyle='#141018';hx.stroke();hx.fillStyle=o.k==='dare'?'#ff5a60':'#a8f080';hx.fill();hx.restore()}
{const _h=hudChaos;hudChaos=function(N,W){_h(N,W);if(!N.dead&&!N.won)deepHud(N,W)}}
