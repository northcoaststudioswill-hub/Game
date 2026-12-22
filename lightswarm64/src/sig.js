/* =====================================================================
   LIGHTSWARM 64 - signature moves
   Will's ask: every keeper needs a unique auto move, more Vampire
   Survivors. Each keeper has one weapon of their own that fires by itself
   from the start and grows with their level (stronger every level, one more
   of it every six). The A button move and the sprouts stay as they were.
   Kinds: orbit, aura, nova, homing, boomer, bounce, chain, spiral, rain,
   lob, mines, beam, cone, trail, pets, vortex, wall.
   ===================================================================== */
'use strict';
const SIGW={
 will:{n:'SELFIE FLASH',k:'nova',cd:2.4,rad:80,dmg:16,c:'#ffffff',gl:'📸',stun:.5},
 erin:{n:'LOUIE AIRLINES',k:'homing',cd:1.6,n0:2,dmg:14,gl:'✈️',c:'#fff8e0',sp:150},
 marcus:{n:'DAB CLOUD',k:'aura',rad:46,dmg:22,c:'#e0e8f8',gl:'💨'},
 derek:{n:'COLD ONE',k:'lob',cd:1.8,n0:2,dmg:30,rad:30,gl:'🥫'},
 mama:{n:'BOTTLE TOSS',k:'bounce',cd:1.5,n0:1,b:4,dmg:18,gl:'🍼',sp:220},
 corbin:{n:'CAN I GET A KISS',k:'homing',cd:1.1,n0:1,dmg:18,gl:'💋',c:'#ff70b0',sp:170},
 scout:{n:'FIELD NOTES',k:'orbit',n0:2,rad:34,sp:2.6,dmg:17,gl:'📝'},
 ranger:{n:'TRAPLINE',k:'mines',cd:1.1,dmg:40,rad:34,gl:'🪤'},
 bibi:{n:'IRON DOME',k:'homing',cd:1.3,n0:2,dmg:16,gl:'🚀',c:'#a8c8ff',sp:200},
 bottie:{n:'CLANKER GUNS',k:'spiral',cd:.16,arms:2,dmg:6,c:'#40a0ff',sp:210},
 louie:{n:'ZOOMIES',k:'trail',dmg:22,rad:14,gl:'🐾',c:'#ffd890'},
 king:{n:'THE COURT',k:'orbit',n0:3,rad:30,sp:2,dmg:19,gl:'👑'},
 pip:{n:'SANDWICH RUN',k:'boomer',cd:1.4,n0:1,dmg:20,gl:'🥪',rng:110,sp:190},
 elder:{n:'LANTERN WARMTH',k:'aura',rad:52,dmg:18,c:'#f8e060',gl:'🏮'},
 points:{n:'POINT BLANK',k:'cone',cd:1.1,dmg:32,rng:70,ang:.6,c:'#ff9a3a',gl:'🎵'},
 grok:{n:'MOAI DROP',k:'lob',cd:2.2,n0:1,dmg:46,rad:40,gl:'🗿'},
 fable:{n:'PAGE STORM',k:'spiral',cd:.22,arms:3,dmg:7,gl:'📄',sp:150},
 astra:{n:'THE HANDS',k:'orbit',n0:3,rad:40,sp:3.2,dmg:19,gl:'✋'},
 hero:{n:'NOTIFICATIONS',k:'homing',cd:.9,n0:1,dmg:16,gl:'🔔',c:'#35e0ff',sp:180},
 kael:{n:'STEAM VALVE',k:'mines',cd:1.4,dmg:34,rad:40,gl:'🔧',c:'#e0e8f8'},
 david:{n:'SLOW MINUTE',k:'nova',cd:3,rad:110,dmg:10,c:'#9ffcff',gl:'⏳',slow:2.5},
 carl:{n:'THEY ARE WATCHING',k:'rain',cd:1.4,n0:2,dmg:34,gl:'🛸',c:'#a8f080'},
 grindset:{n:'DEADLIFT',k:'bounce',cd:1.7,n0:1,b:5,dmg:24,gl:'🏋️',sp:200},
 trench:{n:'PUMP AND DUMP',k:'rain',cd:1,n0:2,dmg:22,gl:'🪙',c:'#f8e060'},
 deb:{n:'FORWARDED MANY TIMES',k:'chain',cd:1.5,n0:6,dmg:21,c:'#f078c0'},
 marc:{n:'THE VIG',k:'boomer',cd:1.6,n0:1,dmg:26,gl:'📓',rng:120,sp:200},
 bobby:{n:'SOUNDWAVES',k:'nova',cd:1.6,rad:70,dmg:14,c:'#ff2e88',gl:'🎧'},
 bigeth:{n:'THE RANT',k:'cone',cd:.9,dmg:18,rng:80,ang:.5,c:'#ff2e88',gl:'🎙️'},
 brad:{n:'TICKER',k:'spiral',cd:.25,arms:2,dmg:9,gl:'📰',sp:160},
 triston:{n:'AURA',k:'aura',rad:58,dmg:20,c:'#ffd400',gl:'✨'},
 slopez:{n:'PERSON OF INTEREST',k:'homing',cd:1.4,n0:1,dmg:30,gl:'🔍',c:'#c8a070',sp:140},
 nickland:{n:'ACCELERATION',k:'beam',cd:3.4,dur:1.2,dmg:140,c:'#9ffcff'},
 ribbert:{n:'LILY HOP',k:'lob',cd:1.3,n0:1,dmg:26,rad:30,gl:'🐸'},
 byron:{n:'ALL OF THE GRASS',k:'trail',dmg:19,rad:16,gl:'🌿',c:'#58c048'},
 chromewell:{n:'DATA HARVEST',k:'vortex',cd:3.2,rad:60,dmg:46,c:'#ff5070',gl:'💉'},
 bessielive:{n:'CHAT HEARTS',k:'orbit',n0:4,rad:44,sp:1.8,dmg:12,gl:'❤️'},
 kiss:{n:'ONE QUESTION',k:'bounce',cd:1.2,n0:1,b:3,dmg:22,gl:'⭐',sp:240},
 domeguard:{n:'THE PERIMETER',k:'wall',n0:3,rad:32,sp:1.6,dmg:32,c:'#a8c8ff'},
 gasguy:{n:'TWO STAR CLOUD',k:'trail',dmg:16,rad:20,gl:'💨',c:'#c8d890'},
 crow:{n:'MURDER',k:'pets',n0:2,ids:['CROW'],dmg:14},
 opie:{n:'???',k:'opie'},
 ruby:{n:'STOMP',k:'nova',cd:1.4,rad:56,dmg:18,c:'#a8e0a0',gl:'👣',stun:.3},
 bean:{n:'SPIT UP',k:'lob',cd:1.2,n0:1,dmg:22,rad:26,gl:'🍼'},
 gvir:{n:'IN CHARGE',k:'wall',n0:2,rad:36,sp:2.2,dmg:30,c:'#f4f4f4'},
 trump:{n:'MONEY',k:'rain',cd:.8,n0:2,dmg:18,gl:'💵',c:'#58c048'},
 fenty:{n:'EYE LASER',k:'beam',cd:2.6,dur:1,dmg:110,c:'#ff3030'},
 keeperbefore:{n:'OLD WISPS',k:'orbit',n0:2,rad:38,sp:1.4,dmg:24,gl:'🕯️'}};
const OPIEK=['orbit','aura','nova','homing','boomer','bounce','chain','spiral','rain','lob','mines','cone','trail'];
const sigOf=h=>SIGW[h.id];
function sigInit(N){if(N.sg)return N.sg;return N.sg={cd:1,a:0,q:[],rings:[],mines:[],tr:[],bms:[],vx:[],zz:[],trT:0,w:null,ow:0}}
const hitCD=(e,k,t)=>{const N=RN;if((e['s'+k]||0)>N.t)return false;e['s'+k]=N.t+t;return true};
/* a small burst round whatever was hit, so one shot is worth something in a crowd */
function burst(x,y,rad,dmg,skip){const N=RN;if(N.fx.length<50)N.fx.push({k:'thump',x,y,rad,t:.12});for(const e of N.en)if(!e.gone&&e!==skip&&Math.abs(e.x-x)<rad+e.D.r&&Math.abs(e.y-y)<rad+e.D.r)hit(e,dmg,(e.x-x)*3,(e.y-y)*3,1)}
function sigTick(dt){const N=RN,P=N.P,h=N.h;let W=sigOf(h);if(!W)return;const S=sigInit(N),M=mul();
 if(W.k==='opie'){S.ow-=dt;if(!S.w||S.ow<=0){S.ow=10;const kk=pick(OPIEK),src=Object.values(SIGW).filter(q=>q.k===kk);S.w=Object.assign({},pick(src.length?src:[SIGW.will]));dnum(N,P.x,28,P.y,'OPIE: '+S.w.n+'?','#d8c8d0',1)}W=S.w}
 const lv=N.lv,K=(1+lv*.08)*(W.dmg||10)*(N.r.battery?1.35:1),extra=Math.floor(lv/6),cd=(W.cd||1)*M.cd;S.cd-=dt;S.a+=dt;const fire=S.cd<=0;if(fire)S.cd=cd;
 const n0=(W.n0||1)+extra;
 switch(W.k){
  case 'orbit':case 'wall':{const n=n0,rr=W.rad+(W.k==='wall'?lv*.3:lv*.8),Ko=K*(1+lv*.035);for(let i=0;i<n;i++){const a=S.a*W.sp+i*TAU/n,x=P.x+Math.cos(a)*rr,y=P.y+Math.sin(a)*rr*.85;
    for(const e of N.en){if(e.gone)continue;const rd=(W.k==='wall'?10:7)+e.D.r;if(Math.abs(e.x-x)<rd&&Math.abs(e.y-y)<rd&&hitCD(e,'o'+i,.4)){const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1,kb=W.k==='wall'?320:90;hit(e,Ko,dx/d*kb,dy/d*kb)}}}break}
  case 'aura':{S.at=(S.at||0)-dt;if(S.at<=0){S.at=.33;const rr=W.rad+lv*.8;for(const e of N.en)if(!e.gone&&Math.hypot(e.x-P.x,e.y-P.y)<rr+e.D.r)hit(e,K*.33,0,0,1)}break}
  case 'nova':if(fire)S.rings.push({r:6,max:W.rad+lv*1.5,hs:new Set(),c:W.c,dmg:K,stun:W.stun,slow:W.slow});break;
  case 'homing':if(fire){const nh=(W.n0||1)+Math.floor(lv/4),tg=near(P.x,P.y,nh,200);for(let i=0;tg.length&&i<nh;i++){const e=tg[i%tg.length];S.q.push({k:'home',br:24+lv*.5,x:P.x,y:P.y-6,vx:R(-80,80),vy:R(-80,80),l:2.4,dmg:K,tg:e,gl:W.gl,c:W.c,sp:W.sp||160,hs:new Set()})}}break;
  case 'boomer':if(fire){const tg=near(P.x,P.y,n0,180);if(!tg.length)tg.push(null);tg.forEach((e,i)=>{const a=e?Math.atan2(e.y-P.y,e.x-P.x):R(0,TAU);S.q.push({k:'boom',x:P.x,y:P.y-6,vx:Math.cos(a)*W.sp,vy:Math.sin(a)*W.sp,l:3,dmg:K,gl:W.gl,out:W.rng,d:0,hs:new Set(),ret:0})})}break;
  case 'bounce':if(fire){const tg=near(P.x,P.y,n0,180);tg.forEach(e=>{const d=Math.hypot(e.x-P.x,e.y-P.y)||1;S.q.push({k:'bnc',x:P.x,y:P.y-6,vx:(e.x-P.x)/d*W.sp,vy:(e.y-P.y)/d*W.sp,l:2,dmg:K,gl:W.gl,b:W.b+extra,hs:new Set(),sp:W.sp})})}break;
  case 'chain':if(fire){const seen=new Set();for(const first of near(P.x,P.y,1+Math.floor(lv/7),150)){if(seen.has(first))continue;const pts=[[P.x,P.y-6]];let e=first;for(let i=0;i<n0+2+Math.floor(lv/3)&&e;i++){seen.add(e);pts.push([e.x,e.y-6]);hit(e,K);e=near(e.x,e.y,1,90,seen)[0]}S.zz.push({pts,t:.25,c:W.c});snd(1200,.06,600,'sawtooth',.02)}}break;
  case 'spiral':if(fire){const arms=(W.arms||2)+Math.floor(extra/2);for(let i=0;i<arms;i++){const a=S.a*2.6+i*TAU/arms;S.q.push({k:'blt',x:P.x,y:P.y-6,vx:Math.cos(a)*W.sp,vy:Math.sin(a)*W.sp,l:1.1,dmg:K,gl:W.gl,c:W.c,pc:Math.floor(lv/6),hs:new Set()})}}break;
  case 'rain':if(fire){const v=N.en.filter(e=>!e.gone&&onScr(e));for(let i=0;i<n0;i++){const e=v.length?pick(v):null;N.st.push({x:e?e.x:P.x+R(-90,90),y:e?e.y:P.y+R(-90,90),t:.35+i*.08,rad:20,dmg:K,g:W.gl,c:W.c,sm:1})}}break;
  case 'lob':if(fire){const v=near(P.x,P.y,12,140);for(let i=0;i<n0;i++){const e=v.length?pick(v):null;N.lob.push({t:1,sx:P.x,sy:P.y-6,tx:e?e.x:P.x+R(-60,60),ty:e?e.y:P.y+R(-60,60),u:-i*.12,rad:W.rad,dmg:K,rock:4,g:W.gl})}}break;
  case 'mines':if(fire&&S.mines.length<8+extra*2)S.mines.push({x:P.x,y:P.y,t:0,dmg:K*1.5,rad:W.rad,gl:W.gl,c:W.c});break;
  case 'beam':if(fire){const e=near(P.x,P.y,1,200)[0],a=e?Math.atan2(e.y-P.y,e.x-P.x):Math.atan2(P.fy,P.fx);S.bms.push({t:0,dur:W.dur,a0:a-.9,dps:K,c:W.c})}break;
  case 'cone':if(fire){const e=near(P.x,P.y,1,W.rng+30)[0],a=e?Math.atan2(e.y-P.y,e.x-P.x):Math.atan2(P.fy,P.fx),rng=W.rng+lv*1.6,wd=W.ang+lv*.02;S.cone={a,t:.3,rng,ang:wd,c:W.c,gl:W.gl};
    for(const o of N.en){if(o.gone)continue;const dx=o.x-P.x,dy=o.y-P.y,d=Math.hypot(dx,dy);if(d>rng+o.D.r)continue;let da=Math.atan2(dy,dx)-a;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;if(Math.abs(da)<wd)hit(o,K,dx/(d||1)*200,dy/(d||1)*200)}}break;
  case 'trail':{S.trT-=dt;if(S.trT<=0&&P.mv){S.trT=.14;S.tr.push({x:P.x,y:P.y,t:0,rad:W.rad,gl:W.gl,c:W.c});if(S.tr.length>40)S.tr.shift()}S.tk=(S.tk||0)-dt;const tick=S.tk<=0;if(tick)S.tk=.25;
    if(tick)for(const p of S.tr)for(const e of N.en)if(!e.gone&&Math.abs(e.x-p.x)<p.rad+e.D.r&&Math.abs(e.y-p.y)<p.rad+e.D.r&&hitCD(e,'tr',.24))hit(e,K*.4,0,0,1);break}
  case 'pets':{const want=(W.n0||1)+Math.floor(lv/4);
   /* they peck fast, and everything next to what they peck */
   for(const f of N.fr)if(f.sig){f.cd-=dt;if(f.tg&&!f.tg.gone&&f.cd<=0&&Math.hypot(f.tg.x-f.x,f.tg.y-f.y)<f.tg.D.r+14){hit(f.tg,K,(f.tg.x-f.x)*6,(f.tg.y-f.y)*6);burst(f.x,f.y,20+lv*.4,K*.7,f.tg);f.cd=.35;f.tg=null}}
   let have=N.fr.filter(f=>f.sig).length;while(have<want){const a=R(0,TAU);N.fr.push({id:pick(W.ids),x:P.x+Math.cos(a)*24,y:P.y+Math.sin(a)*24,cd:.3,tg:null,fx:-1,sig:1,sm:0});have++}break}
  case 'vortex':if(fire){const e=near(P.x,P.y,1,160)[0];if(e)S.vx.push({x:e.x,y:e.y,t:0,rad:W.rad+lv,dmg:K,c:W.c,gl:W.gl})}break}
 /* things in flight */
 for(const q of S.q){q.l-=dt;
  if(q.k==='home'){if(!q.tg||q.tg.gone)q.tg=near(q.x,q.y,1,200)[0];if(q.tg){const dx=q.tg.x-q.x,dy=q.tg.y-q.y,d=Math.hypot(dx,dy)||1;q.vx+=(dx/d*q.sp-q.vx)*Math.min(1,dt*5);q.vy+=(dy/d*q.sp-q.vy)*Math.min(1,dt*5)}}
  if(q.k==='boom'){q.d+=Math.hypot(q.vx,q.vy)*dt;if(!q.ret&&q.d>q.out){q.ret=1;q.hs.clear()}if(q.ret){const dx=P.x-q.x,dy=P.y-q.y,d=Math.hypot(dx,dy)||1,sp=Math.hypot(q.vx,q.vy);q.vx=dx/d*sp;q.vy=dy/d*sp;if(d<10)q.l=0}}
  q.x+=q.vx*dt;q.y+=q.vy*dt;q.a=(q.a||0)+dt*10;
  for(const e of N.en){if(e.gone||q.hs.has(e))continue;if(Math.abs(e.x-q.x)<e.D.r+5&&Math.abs(e.y-6-q.y)<e.D.r+6){q.hs.add(e);hit(e,q.dmg,q.vx*.3,q.vy*.3);
   if(q.k==='home'){burst(q.x,q.y+6,q.br,q.dmg*.8,e);q.l=0;break}if(q.k==='blt'){if(q.pc-->0)continue;q.l=0;break}if(q.k==='bnc'){if(q.b--<=0){q.l=0;break}const nx=near(q.x,q.y,1,120,q.hs)[0];if(nx){const d=Math.hypot(nx.x-q.x,nx.y-q.y)||1;q.vx=(nx.x-q.x)/d*q.sp;q.vy=(nx.y-q.y)/d*q.sp;q.l=Math.max(q.l,1)}else{q.l=0}break}}}}
 S.q=S.q.filter(q=>q.l>0);
 for(const g of S.rings){g.r+=260*dt;for(const e of N.en){if(e.gone||g.hs.has(e))continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<g.r+e.D.r&&d>g.r-24){g.hs.add(e);hit(e,g.dmg*(e.D.boss?2.5:1),(e.x-P.x)/(d||1)*140,(e.y-P.y)/(d||1)*140);if(!e.gone&&!e.D.boss){if(g.stun)e.stun=Math.max(e.stun,g.stun);if(g.slow)e.slow=g.slow}}}}S.rings=S.rings.filter(g=>g.r<g.max);
 for(const m of S.mines){m.t+=dt;if(m.t>.4)for(const e of N.en)if(!e.gone&&Math.hypot(e.x-m.x,e.y-m.y)<12+e.D.r){m.boom=1;break}if(m.boom||m.t>12){N.fx.push({k:'thump',x:m.x,y:m.y,rad:m.rad,t:0});for(const e of N.en){if(e.gone)continue;const d=Math.hypot(e.x-m.x,e.y-m.y);if(d<m.rad+e.D.r)hit(e,m.dmg,(e.x-m.x)/(d||1)*200,(e.y-m.y)/(d||1)*200)}m.done=1;say('mine',.05,()=>noise(.12,.3,500,'lowpass'))}}S.mines=S.mines.filter(m=>!m.done);
 for(const p of S.tr)p.t+=dt;S.tr=S.tr.filter(p=>p.t<2.2);
 for(const b of S.bms){b.t+=dt;b.ang=b.a0+b.t/b.dur*1.8;lineHit(P.x,P.y,Math.cos(b.ang),Math.sin(b.ang),200,7,b.dps*dt*1.6,1,40)}S.bms=S.bms.filter(b=>b.t<b.dur);
 for(const v of S.vx){v.t+=dt;for(const e of N.en){if(e.gone||e.D.boss)continue;const dx=v.x-e.x,dy=v.y-e.y,d=Math.hypot(dx,dy);if(d<v.rad*1.6&&d>2){e.kx+=dx/d*260*dt*4;e.ky+=dy/d*260*dt*4}}if(v.t>1.2&&!v.done){v.done=1;N.fx.push({k:'thump',x:v.x,y:v.y,rad:v.rad,t:0});for(const e of N.en)if(!e.gone&&Math.hypot(e.x-v.x,e.y-v.y)<v.rad+e.D.r)hit(e,v.dmg)}}S.vx=S.vx.filter(v=>v.t<1.4);
 for(const z of S.zz)z.t-=dt;S.zz=S.zz.filter(z=>z.t>0);if(S.cone)S.cone.t-=dt}
/* ---------- drawing ---------- */
function sigDraw(N){const S=N.sg;if(!S)return;const P=N.P,W=S.w||sigOf(N.h);if(!W)return;const lv=N.lv,extra=Math.floor(lv/6),n0=(W.n0||1)+extra;
 if(W.k==='orbit'||W.k==='wall'){const rr=W.rad+(W.k==='wall'?lv*.3:lv*.8);for(let i=0;i<n0;i++){const a=S.a*W.sp+i*TAU/n0,x=P.x+Math.cos(a)*rr,z=P.y+Math.sin(a)*rr*.85;
   if(W.k==='wall'){mPush();mT(x,6,z);mRY(-a);mS(2,6,9);drawT(MESH.cube,{c:hex(W.c),a:.55,unlit:true});mPop();sprite(x,6,z,14,hex(W.c),.4,true)}else{emo(emoTex(W.gl),x,9,z,8);sprite(x,9,z,12,[1,.95,.7],.25,true)}}}
 if(W.k==='aura'){const rr=W.rad+lv*.8;pool(P.x,P.y,rr*1.1,W.c,.22+.06*Math.sin(GT*6));ringAt(P.x,P.y,rr,W.c,.35);for(let i=0;i<4;i++){const a=GT*1.5+i*1.57;emo(emoTex(W.gl),P.x+Math.cos(a)*rr*.8,6+Math.sin(GT*3+i)*2,P.y+Math.sin(a)*rr*.7,5)}}
 for(const g of S.rings)ringAt(P.x,P.y,g.r,g.c||'#ffffff',Math.max(0,1-g.r/g.max)*.9);
 for(const q of S.q){if(q.gl)emo(emoTex(q.gl),q.x,8,q.y,q.k==='blt'?5:7);else sprite(q.x,7,q.y,5,hex(q.c||'#ffffff'),1,true);if(q.c&&q.k!=='blt')sprite(q.x,7,q.y,10,hex(q.c),.3,true)}
 for(const m of S.mines){emo(emoTex(m.gl||'💣'),m.x,4,m.y,6);if(m.t>.4)ringAt(m.x,m.y,10+Math.sin(GT*8)*2,'#ff5050',.5)}
 for(const p of S.tr){const a=Math.max(0,1-p.t/2.2);pool(p.x,p.y,p.rad*1.2,p.c||'#ffffff',.3*a);if(((p.x*7+p.y*3)|0)%3===0)emo(emoTex(p.gl),p.x,3,p.y,4*a+1)}
 for(const b of S.bms){const dx=Math.cos(b.ang),dy=Math.sin(b.ang),c=hex(b.c);softBeam(P.x+dx*6,P.y+dy*6,P.x+dx*200,P.y+dy*200,5.5,b.c,1.2,9);addLight(P.x+dx*60,12,P.y+dy*60,80,b.c,1.3);addLight(P.x+dx*140,12,P.y+dy*140,80,b.c,1.1);sprite(P.x+dx*8,10,P.y+dy*8,16,c,.9,true)}
 for(const v of S.vx){const k=Math.min(1,v.t/1.2);for(let i=0;i<8;i++){const a=GT*6+i*.785,rr=v.rad*1.4*(1-k)+4;sprite(v.x+Math.cos(a)*rr,6,v.y+Math.sin(a)*rr,5,hex(v.c),.8,true)}pool(v.x,v.y,v.rad*(1-k*.5),v.c,.3);emo(emoTex(v.gl),v.x,12,v.y,8)}
 for(const z of S.zz){const pts=z.pts.map((p,i)=>[p[0]+(i?R(-2,2):0),7,p[1]+6]);zig(pts,z.c,1.6*z.t/.25)}
 if(S.cone&&S.cone.t>0){const c=S.cone,k=c.t/.3;for(let i=0;i<7;i++){const a=c.a+(i-3)/3*c.ang,d=c.rng*(1-k*.6);emo(emoTex(c.gl),P.x+Math.cos(a)*d,8,P.y+Math.sin(a)*d,5);sprite(P.x+Math.cos(a)*d*.6,7,P.y+Math.sin(a)*d*.6,16,hex(c.c),.3*k,true)}}}
/* hooks: runs after the cartridge's sprouts, draws with the chaos layer */
{const _w=weapons;weapons=function(dt){_w(dt);if(RN&&RN.h)sigTick(dt)}}
{const _d=drawChaos3D;drawChaos3D=function(N){sigDraw(N);_d(N)}}
