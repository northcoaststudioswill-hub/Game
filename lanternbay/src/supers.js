/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — the supers
   One script per fighter. No two work the same way.
   Knockout's supers are staged the way Knockout stages them where a 3D
   fight can: HASBARA (the command desk, the mind flip, the self own),
   THE FINAL BET, NUKE THE DATA CENTER, WAR CRIMINAL, and Ruby's tantrum.
   ELEVEN is Kael's from Sootborn. The rest are new, built from who each
   one is and what they say.
   ===================================================================== */
'use strict';
const SUM=m=>Object.assign({d:10,lv:'M',push:40,eff:'launch',chip:.3},m);
const V=f=>[Math.sin(f.yaw),Math.cos(f.yaw)];
function later(t,fn){FT.later.push({t:FT.clk+t,fn})}
function rndFloor(){const S=FT.stage;if(S.r){const a=R(0,6.2832),r=Math.sqrt(Math.random())*(S.r-8);return[Math.cos(a)*r,Math.sin(a)*r]}return[R(-S.hx+8,S.hx-8),R(-S.hz+8,S.hz-8)]}
function sDrop(f,x,z,delay,o){o=o||{};return haz(f,Object.assign({kind:'drop',x,z,r:14,delay,d0:delay,life:.14,super:1,lock:.25},o,{m:SUM(o.m)}))}
function sRun(f,x,z,ang,spd,o){o=o||{};return haz(f,Object.assign({kind:'stamp',x,z,vx:Math.sin(ang)*spd,vz:Math.cos(ang)*spd,yaw:ang,r:9.5,life:2.6,super:1,y:0,nomark:1},o,{m:SUM(Object.assign({d:8,push:130},o.m))}))}
function sWave(f,delay,o){o=o||{};return haz(f,Object.assign({kind:'wave',x:f.x,z:f.z,rad:4,spd:160,delay,d0:delay,nomark:1,life:1.25,super:1,col:'#ffffff'},o,{m:SUM(Object.assign({d:8,push:120,eff:null,stun:.4},o.m))}))}
function sBeam(f,o){o=o||{};const[s,c]=V(f);return haz(f,Object.assign({kind:'beam',sh:'b',dx:s,dz:c,len:240,r:9,life:.85,tick:.14,super:1},o,{m:SUM(Object.assign({d:6,push:70,eff:null,stun:.26},o.m))}))}
function sActor(f,chr,x,z,yaw,life,o){return haz(f,Object.assign({kind:'actor',chr,x,z,yaw,life,life0:life,nomark:1,m:null},o))}
function sHit(f,o,delay,ang,x){x=x||{};return haz(f,Object.assign({kind:'rushx',x:o.x,z:o.z,r:13,delay,d0:delay,track:1,lock:.1,life:.1,super:1,ang,nomark:1},x,{m:SUM(Object.assign({d:7,push:50,eff:null,stun:.32},x.m))}))}
function selfHit(v,a,d,last){if(FT.phase!=='fight'||v.hp<=0||v.st==='out')return;v.hp=Math.max(1,v.hp-d);v.flash=.14;v.selfT=FT.clk+.22;v.mv=null;v.guard=false;v._spin=0;v._flip=0;v.t=0;v.vx=v.vz=0;
 if(v.y<1){v.st=last?'stag':'hit';v.stun=last?1.2:.34}spark(v.x,22*v.sc,v.z,0,0,last?14:7,'#fff8c0',last?1.3:1);pop(last?'SELF OWN!':'-'+d,v.x,(last?34:27)*v.sc,v.z,last?'#f8e060':'#ff7a6b',last?1.4:.7);
 sfx(last?'big':'hit');FT.shake=Math.max(FT.shake,last?5:2);FT.hstop=last?.12:.05;a.meter=Math.min(100,a.meter+d*.5)}
function hsbAfter(f,o){o.prog=FT.clk+10;o.progT=1.6;for(let i=0;i<4;i++)later(.12+i*.26,()=>selfHit(o,f,4.5,false));later(1.3,()=>selfHit(o,f,6,true));
 later(1.35,()=>{const[s,c]=V(f);for(let i=0;i<5;i++){const off=(i%2?1:-1)*5;sRun(f,f.x-s*(46+i*40)-c*off,f.z-c*(46+i*40)+s*off,f.yaw,255,{chr:'bibi',m:i<4?{d:1.6,eff:null,stun:.4,push:60}:{d:4,push:150}})}})}
const SUPERS={
 /* ---------------- Pocket Lantern ---------------- */
 /* HASBARA, as Knockout plays it: Will at the command desk (IDF HASBARA DESK, the target on the middle screen,
    THREAD / TALKING PTS / POSTING... / SHIFTING / SENT!), the other fighter's mind flips (WHO IS THE BAD GUY? MIND:
    RECALIBRATED), and they hit themselves: 4 x 4.5, then SELF OWN. It cannot be blocked. Then the five King Bibis come
    through, and the target stays programmed: stick backwards, weaker hits, and Zeke's talking points coming out of them. */
 will(f,o){f.suEnd=2.2;sfx('sup');FT.cine={k:'has',t:0,T:3.1,f,o,done(){hsbAfter(f,o)}}},
 erin(f,o){const[s,c]=V(f);f.suEnd=1.9;for(let i=0;i<11;i++){const off=(i-5)*4+R(-2,2),back=44+(i*37%5)*26;sRun(f,f.x-s*back-c*off,f.z-c*back+s*off,f.yaw,205,{obj:'sprout',r:6.5,hopy:1,m:{d:6,push:70,eff:null,stun:.34}})}},
 /* THE FINAL BET: the twelve-leg parlay fills, it hits, and the winnings land on you */
 marcus(f,o){f.suEnd=2.3;for(let i=0;i<12;i++)later(i*.085,()=>{pop('LEG '+(i+1),f.x+R(-8,8),20+i*1.2,f.z,'#60d880');snd(500+i*60,.05,0,'square',.04)});
  for(let i=0;i<8;i++)sDrop(f,o.x,o.z,1.1+i*.08,{track:1,ox:R(-10,10),oz:R(-10,10),lock:.1,r:9,fall:{fx:'coin',sc:1.6,t:.3},boom:'soft',mc:[.4,1,.5],m:{d:2.6,eff:null,stun:.3,push:10}});
  sDrop(f,o.x,o.z,1.95,{track:1,lock:.25,r:17,fall:{fx:'cash',sc:5,t:.35},rest:{t:1.2},pop:'PAID.',m:{d:16,push:80}});callout(f,o.ch.id==='will'?'TIME TO REMOVE THE J.':'CHA-CHING, BRO.')},
 /* JUDGEMENT: a very large Louie looks at you. Then it arrives. */
 louie(f,o){f.suEnd=2.2;const a=dirTo(f,o);sActor(f,'louie',o.x+Math.sin(a)*70,o.z+Math.cos(a)*70,a+3.1416,1.7,{sc:5,st:'idle',tint:[1.3,1.3,1.1],eye:0});
  sDrop(f,o.x,o.z,1.35,{track:1,lock:.2,r:19,col:[1,.95,.6],boom:'nuke',pop:'BORK!!',m:{d:32,push:120}})},
 /* NUKE THE DATA CENTER */
 bottie(f,o){f.suEnd=2.3;callout(f,'I MIGHT JUST HIT MY RATE LIMIT.');sDrop(f,o.x,o.z,1.5,{track:1,lock:.55,r:46,mc:[1,.3,.2],fall:{fx:'bullet',sc:4,t:1.5,spd:260},boom:'nuke',pop:'DELETED.',m:{d:36,push:140,chip:.35}})},
 /* WAR CRIMINAL: FENTANYAHU stands up behind him and fires the eye, 5 + 5 + 20. Ben Gvir and Trump celebrate at his side. */
 bibi(f,o){f.suEnd=2.6;const[s,c]=V(f),gx=f.x-s*170,gz=f.z-c*170;
  sActor(f,'bibi',gx,gz,f.yaw,2.6,{sc:7,st:'idle',tint:[.55,.6,.72]});pop('FENTANYAHU',gx,150,gz,'#ff4040',2.2);
  const gv=[f.x-s*10+c*15,f.z-c*10-s*15],tr=[f.x-s*10-c*15,f.z-c*10+s*15];sActor(f,'gvir',gv[0],gv[1],f.yaw,2.6,{});sActor(f,'trump',tr[0],tr[1],f.yaw,2.6,{});
  later(.3,()=>pop(pick(CHX.gvir.q),gv[0],32,gv[1],'#ffffff',2));later(.9,()=>pop("BEAUTIFUL. WE'LL BUILD A RESORT.",tr[0],32,tr[1],'#ffffff',1.7));
  haz(f,{kind:'ray',from:[gx+s*30,118,gz+c*30],life:1.45,delay:.5,d0:.5,nomark:1,m:null,col:[1,.15,.1]});
  [[1,5,''],[1.3,5,''],[1.75,20,'NO COMMENT.']].forEach(([t,d,p],i)=>sDrop(f,o.x,o.z,t,{track:1,lock:.12,r:i<2?15:30,mc:[1,.2,.1],col:[1,.3,.1],boom:i<2?'big':'nuke',pop:p,m:{d,push:i<2?20:140,eff:i<2?null:'launch',stun:.5}}))},
 /* RUBY TEMPER TANTRUM: it comes out of the diaper bag in waves */
 mama(f,o){f.suEnd=2.4;callout(f,"RUBY. MOMMY'S BUSY.");for(let i=0;i<4;i++)sWave(f,.1+i*.38,{col:'#ff90b0',follow:1,pop:i===3?'WAAAAH!':'',m:i===3?{d:13,push:160,eff:'launch'}:{d:7,push:110}})},
 /* 007: gone. Three shots from nowhere. Then he is behind you, asking. */
 corbin(f,o){f.suEnd=2.2;f.vis=0;for(let i=0;i<3;i++)sDrop(f,o.x,o.z,.35+i*.33,{track:1,lock:.1,r:11,mc:[1,.2,.2],boom:'soft',col:[1,.5,.7],m:{d:6,eff:null,stun:.45,push:15}});
  later(1.25,()=>{const a=dirTo(f,o);let nx=o.x+Math.sin(a)*13,nz=o.z+Math.cos(a)*13;if(!inFloor(FT.stage,nx,nz,5)){nx=o.x-Math.sin(a)*13;nz=o.z-Math.cos(a)*13}if(inFloor(FT.stage,nx,nz,4)){f.x=nx;f.z=nz}f.vis=1;f.yaw=dirTo(f,o);glowFx(f.x,10,f.z,30,f.ch.col,.3)});
  sDrop(f,o.x,o.z,1.5,{track:1,lock:.1,r:14,fall:{fx:'heart',sc:4,t:.25},col:[1,.4,.6],pop:'CAN I GET A KISS?',m:{d:15,push:90}})},
 /* DEREK PULLS UP: the van, and everything that falls out the back */
 derek(f,o){const[s,c]=V(f);f.suEnd=1.9;sRun(f,f.x-s*90,f.z-c*90,f.yaw,300,{obj:'van',sc:1.45,r:14,m:{d:22,push:170}});
  for(let i=0;i<8;i++){const l=R(-9,9);sDrop(f,f.x+s*(14+i*17)+c*l,f.z+c*(14+i*17)-s*l,.45+i*.09,{r:8,fall:{fx:'can',sc:2,t:.2},rest:{t:1.5},boom:'soft',m:{d:3,eff:null,stun:.3,push:10}})}},
 /* AIR IS FREE: four walls of it. Hardly hurts. Moves you a long way. */
 gasguy(f,o){f.suEnd=2.3;for(let i=0;i<4;i++)sWave(f,.05+i*.36,{spd:230,col:'#e8f8ff',follow:1,m:{d:5,push:270,eff:'push'}})},
 /* GOING LIVE: the light finds you and stays on you */
 nexx(f,o){f.suEnd=2.5;sBeam(f,{r:7,life:1.55,tick:.17,turn:1.5,col:[.4,.95,1],pop:'LIKE',m:{d:4.6,push:40}})},
 /* OLD STONES: a ring of them comes up around you, then the middle one */
 ranger(f,o){f.suEnd=2.4;later(.4,()=>{const X=o.x,Z=o.z;for(let i=0;i<6;i++){const a=i/6*6.2832;sDrop(f,X+Math.cos(a)*20,Z+Math.sin(a)*20,.1+i*.09,{r:9,rise:1,rest:{fx:'rock',sc:2.6,t:1.6},m:{d:7,push:60,eff:null,stun:.4}})}
   sDrop(f,X,Z,1,{r:17,rise:1,rest:{fx:'rock',sc:4,t:1},pop:'OLD STONES.',m:{d:24,push:40}})})},
 /* OLD ROOTS: they follow you */
 thorn(f,o){f.suEnd=2.6;for(let i=0;i<6;i++)sDrop(f,o.x,o.z,.45+i*.3,{track:1,lock:.22,r:11,rise:1,rest:{fx:'root',sc:1.3,t:.8},mc:[.6,.4,.9],m:{d:6.5,push:20,eff:i===5?'launch':null,stun:.4}})},
 /* THE LANDLORDS: bars come down either side of you, then closer, then on you */
 gvir(f,o){f.suEnd=2.4;callout(f,pick(f.ch.q));later(.35,()=>{const a=dirTo(f,o),ux=Math.sin(a),uz=Math.cos(a),X=o.x,Z=o.z;
   [[22,.1],[11,.6]].forEach(([w,t])=>{for(const j of[-1,1])for(let i=-2;i<=2;i++)sDrop(f,X+uz*j*w+ux*i*9,Z-ux*j*w+uz*i*9,t+(i+2)*.05,{r:6.5,fall:{fx:'bar',sc:.9,t:.18},rest:{t:1.7-t,yaw:a},boom:'soft',m:{d:4,eff:null,stun:.4,push:30}})});
   sDrop(f,X,Z,1.15,{r:13,fall:{fx:'bar',sc:1.5,t:.2},rest:{t:.8,yaw:a},m:{d:16,push:50}})})},
 /* FIRST LIGHT: it starts as a thread */
 elder(f,o){f.suEnd=2.45;sBeam(f,{r:3,r1:20,grow:14,life:1.5,tick:.15,col:[1,.95,.7],m:{d:4.2,push:60}})},
 /* YOUR HOUR IS UP: you stop. The clock does not. Twelve. */
 oracle(f,o){f.suEnd=2.7;sDrop(f,o.x,o.z,.4,{track:1,lock:.12,r:16,mc:[1,.85,.3],boom:'soft',pop:'STOP.',m:{d:2,eff:'stag',stun:1.9,push:0}});
  for(let i=0;i<12;i++)sHit(f,o,.62+i*.095,i*.5236,i===11?{pop:'HOW TEDIOUS.',m:{d:14,push:90,eff:'launch'}}:{m:{d:2.2,eff:'stag',stun:1.2,push:0}})},
 /* ELEVEN, from Sootborn: eleven blows, one for each second the furnace doors stood open. He counts them. */
 kael(f,o){f.suEnd=2.6;callout(f,'ELEVEN SECONDS. SHE DID NOT LOOK BACK.');const N=['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN'];
  later(.2,()=>{const a=dirTo(f,o),x=o.x-Math.sin(a)*15,z=o.z-Math.cos(a)*15;if(inFloor(FT.stage,x,z,5)){f.x=x;f.z=z}glowFx(f.x,12,f.z,30,'#ff5a4a',.3)});
  for(let i=0;i<11;i++)sHit(f,o,.35+i*.15,i*2.2,{pop:N[i],r:16,m:i<10?{d:2.9,stun:.3,push:8}:{d:9,push:170,eff:'launch'}})},
 /* THE SCREWDRIVER PODCAST: the other chair, your transactions read out, and the screen */
 bobbys(f,o){f.suEnd=2.9;callout(f,'READ ME YOUR TRANSACTIONS.');sDrop(f,o.x,o.z,.35,{track:1,lock:.12,r:15,rest:{fx:'chairo',sc:1.2,t:2.2},boom:'soft',mc:[1,.2,.5],pop:'THE OTHER CHAIR',m:{d:2,eff:'stag',stun:1.9,push:0}});
  ['-1,850','-640/MO','-4,000','-???'].forEach((t,i)=>sHit(f,o,.75+i*.3,i*1.6,{pop:t,m:{d:4.5,stun:.4,push:0}}));
  sDrop(f,o.x,o.z,2.1,{track:1,lock:.3,r:20,fall:{fx:'screen',sc:2.4,t:.35,spd:380},rest:{t:1.2},boom:'big',mc:[1,.2,.5],pop:'YOU ARE SCREWED. NEXT.',m:{d:12,push:120}})},
 /* I'M FORTY FEET TALL: he is, for a moment. The crowd is in the source too. */
 byron(f,o){f.suEnd=3;f.big={a:FT.clk,b:FT.clk+2.5};const C=["YOU'RE AN IDIOT!","YOU'RE A GIANT IDIOT!",'SIT DOWN!','TOUCH GRASS!','RATIO!'];
  for(let i=0;i<5;i++)later(.25+i*.42,()=>{const p=rndFloor();pop(C[i],p[0],16,p[1],'#ff9ecf',1)});
  for(let i=0;i<3;i++)sWave(f,.6+i*.6,{spd:185,col:'#ffd400',follow:1,quake:1,pop:i===2?'IDIOTS.':'',m:i===2?{d:11,push:130,eff:'launch'}:{d:7,push:90}})},
 /* WAAAAAAH!: Mama's RUBY TEMPER TANTRUM from Knockout, done by Ruby herself. NO NAP! (5) MINE! (5) the toy car (6) WAAAAAAH! (14). Then she giggles. */
 ruby(f,o){f.suEnd=3;f.big={a:FT.clk,b:FT.clk+2.5};callout(f,'NO.');
  sWave(f,.55,{spd:190,col:'#9ad870',follow:1,quake:1,pop:'NO NAP!',m:{d:5,push:60}});sWave(f,.95,{spd:190,col:'#9ad870',follow:1,quake:1,pop:'MINE!',m:{d:5,push:60}});
  later(1.4,()=>{const a=dirTo(f,o);sRun(f,f.x,f.z,a,250,{fxo:'toycar',sc:2.2,r:10,life:1.2,m:{d:6,push:90,eff:null,stun:.4}})});
  sWave(f,2,{spd:230,col:'#ffffff',follow:1,quake:1,pop:'WAAAAAAH!',m:{d:14,push:190,eff:'launch'}});later(2.8,()=>callout(f,'(RUBY GIGGLES.)'))},
 /* THERE IS ALWAYS ONE MORE: rings of content, on autoplay, and it feeds on every one that lands */
 algo(f,o){f.suEnd=3.1;callout(f,'NOBODY LEAVES. THERE IS ALWAYS ONE MORE.');for(let i=0;i<7;i++)sWave(f,.3+i*.36,{spd:150+i*14,col:i%2?'#ff40c0':'#40f0ff',follow:1,heal:.8,pop:i===6?'ONE MORE':'',m:i===6?{d:9,push:150,eff:'launch'}:{d:4.2,push:40,stun:.3}})},
 /* ---------------- Mistake Bay ---------------- */
 /* PATCH NOTES: six fixes. Five of them miss. */
 zeke(f,o){f.suEnd=2.3;const P=['FIXED: NOTHING','KNOWN ISSUE',"WON'T FIX",'WORKS FOR ME','CLOSED AS DUPLICATE','SHIPPED.'];for(let i=0;i<6;i++)sDrop(f,o.x,o.z,.4+i*.17,{track:1,ox:i===5?0:R(-20,20),oz:i===5?0:R(-20,20),lock:.2,r:13,fall:{fx:'glitch',sc:1,t:.15},col:[1,.3,.8],mc:[1,.3,.8],pop:P[i],m:{d:i===5?11:7,push:30,eff:i===5?'launch':null,stun:.4}})},
 /* COUNTY ZUCCHINI: the one that won the fair */
 june(f,o){const[s,c]=V(f);f.suEnd=1.9;sRun(f,f.x-s*80,f.z-c*80,f.yaw,215,{obj:'zuke',sc:3,r:17,roll:1,m:{d:32,push:160}})},
 /* LAZY RIVER: a slow one that carries you off */
 brick(f,o){f.suEnd=2.65;callout(f,"TUBIN', BRO.");sBeam(f,{r:11,life:1.7,tick:.13,turn:.6,fx:'water',col:[.4,.75,1],m:{d:2.7,push:150}})},
 /* THE VAN: across you. Then he backs it up. */
 gary(f,o){f.suEnd=2.6;callout(f,'YEP.');const a=dirTo(f,o)+1.5708,go=(t,dir,rev)=>later(t,()=>{sRun(f,o.x-Math.sin(a)*dir*150,o.z-Math.cos(a)*dir*150,a+(dir<0?3.1416:0),285,{obj:'van',sc:1.3,r:13,yaw:a,life:1.3,m:rev?{d:17,push:170}:{d:14,push:60,eff:null,stun:.8}});if(rev)for(let i=0;i<5;i++)later(i*.18,()=>snd(1040,.08,0,'square',.05))});go(0,1,0);go(1.15,-1,1)},
 /* PATE TIME: it rains cans */
 beef(f,o){f.suEnd=2.4;callout(f,'IS IT PATE TIME?');for(let i=0;i<12;i++)sDrop(f,o.x,o.z,.4+i*.09,{track:1,ox:R(-15,15),oz:R(-15,15),lock:.15,r:8,fall:{fx:'can',sc:2.4,t:.25},rest:{t:1},boom:'soft',m:{d:3.2,eff:null,stun:.3,push:10}});
  sDrop(f,o.x,o.z,1.65,{track:1,lock:.25,r:16,fall:{fx:'can',sc:7,t:.3},rest:{t:1},pop:'PATE TIME.',m:{d:10,push:50}})},
 /* THE BIG RED BUTTON: he presses it. It goes off where he is standing. Get away from him. */
 cache(f,o){f.suEnd=2.3;FT.fx.push({k:'o',fx:'button',sc:1,x:f.x+Math.sin(f.yaw)*7,z:f.z+Math.cos(f.yaw)*7,y:3,t:1.6,t0:1.6});callout(f,'DO NOT PRESS.');sDrop(f,f.x,f.z,1.25,{r:62,mc:[1,.2,.2],boom:'nuke',pop:'I PRESSED IT.',m:{d:34,push:190,chip:.35}})},
 /* THE GOOSE PROBLEM: from every direction */
 glenn(f,o){f.suEnd=2.4;for(let i=0;i<8;i++)later(i*.15,()=>{const a=i*2.4+f.yaw;sRun(f,o.x-Math.sin(a)*120,o.z-Math.cos(a)*120,a,235,{obj:'goose',sc:1.25,r:7.5,life:1.1,hopy:1,m:{d:5.5,push:70,eff:i===7?'launch':null,stun:.35}});snd(420,.09,300,'sawtooth',.04)})},
 /* DON'T MAKE ME TURN THIS AROUND: the first pass misses on purpose */
 trish(f,o){f.suEnd=2.5;const[s,c]=V(f);sRun(f,f.x-s*70+c*24,f.z-c*70-s*24,f.yaw,280,{obj:'car',sc:1.2,r:9,life:1.1,m:{d:8,push:100}});
  later(1.05,()=>{const a=dirTo(f,o)+3.1416;sRun(f,o.x-Math.sin(a)*150,o.z-Math.cos(a)*150,a,330,{obj:'car',sc:1.2,r:13,life:1.2,pop:'I TURNED IT AROUND.',m:{d:28,push:190}});sfx('sup')})},
 /* WOULD NOT RECOMMEND: exactly two stars */
 vern(f,o){f.suEnd=2.5;['ONE.','TWO STARS.'].forEach((p,i)=>sDrop(f,o.x,o.z,.85+i*.65,{track:1,lock:.25,r:17,fall:{fx:'star',sc:4.5,t:.4,spd:380},rest:{t:1},pop:p,m:i?{d:17,push:60}:{d:15,push:20,eff:null,stun:.8}}))},
 /* ALL YOU CAN EAT: he pulls you in, eats, and feels much better */
 desmond(f,o){f.suEnd=2.4;const st=Math.min(o.meter,30);o.meter-=st;f.meter=st;haz(f,{kind:'suck',life:1.4,tick:.2,r:17,reach:110,near:12,pull:95,super:1,heal:.9,front:10,nomark:1,pop:'NOM',m:SUM({d:4.6,eff:null,stun:.3,push:0})})},
 /* FOUR HUNDRED UNREAD: everywhere at once */
 volt(f,o){f.suEnd=2.6;for(let i=0;i<40;i++){const p=rndFloor(),near=i%3===0;sDrop(f,near?o.x:p[0],near?o.z:p[1],.3+i*.04+R(0,.2),{track:near,ox:R(-12,12),oz:R(-12,12),lock:.2,r:8.5,fall:{fx:'bubble',sc:5,t:.25},boom:'soft',col:[.7,.95,1],mc:[.6,.9,1],m:{d:5,eff:null,stun:.35,push:15}})}},
 /* OLD STONES HUM AT NIGHT: three boulders, each one aimed */
 hank(f,o){f.suEnd=2.5;for(let i=0;i<3;i++)later(i*.5,()=>{const[s,c]=V(f),sx=f.x-s*70,sz=f.z-c*70,a=Math.atan2(o.x-sx,o.z-sz);sRun(f,sx,sz,a,235,{fxo:'rock',sc:2.6,r:11.5,life:1.6,m:{d:11,push:120,eff:i===2?'launch':'kd'}})})},
 /* HELLO, SMALL ONES: he goes up. He comes down where you are. */
 merv(f,o){f.suEnd=2.2;f.vis=0;glowFx(f.x,12,f.z,40,f.ch.col,.3);sDrop(f,o.x,o.z,1.15,{track:1,lock:.3,r:27,fall:{chr:'merv',t:.4,spd:400},boom:'nuke',pop:'HELLO, SMALL ONES.',onLand:h=>{let x=h.x,z=h.z;if(!inFloor(FT.stage,x,z,5)){x=f.x;z=f.z}f.x=x;f.z=z;f.vis=1},m:{d:30,push:150}})},
 /* MAYOR'S ORDERS: he cones you off. One lands on him. */
 todd(f,o){f.suEnd=2.4;later(.3,()=>{const X=o.x,Z=o.z;for(let i=0;i<8;i++){const a=i/8*6.2832;sDrop(f,X+Math.cos(a)*17,Z+Math.sin(a)*17,.05+i*.07,{r:7,fall:{fx:'cone',sc:.6,t:.2},rest:{t:1.9},boom:'soft',m:{d:3.5,eff:null,stun:.35,push:25}})}
   sDrop(f,X,Z,1.05,{r:14,fall:{fx:'cone',sc:2,t:.3},rest:{t:1},pop:"MAYOR'S ORDERS. I THINK.",m:{d:24,push:50}});later(1.3,()=>FT.fx.push({k:'o',fx:'cone',sc:.5,x:f.x,z:f.z,y:22*f.sc,t:1.2,t0:1.2}))})},
 /* THREE TENTS AND A DREAM */
 pappy(f,o){f.suEnd=2.6;for(let i=0;i<3;i++)sDrop(f,o.x,o.z,.6+i*.42,{track:1,lock:.22,r:15,fall:{fx:'tent',sc:1.5,t:.35},rest:{t:1.4},pop:['ONE TENT.','TWO TENTS.','THREE TENTS.'][i],m:{d:9,push:30,eff:i===2?'launch':null,stun:.45}});
  later(1.6,()=>{haz(f,{kind:'cloud',x:o.x,z:o.z,r:20,life:2.6,tick:.5,fx:'sleep',super:1,m:SUM({d:2,eff:'stag',stun:.7,push:0})});pop('AND A DREAM.',o.x,34,o.z,'#c8c8ff',1.4)})},
 /* NEVER ONCE LATE: there is no wind-up. It already happened. */
 mort(f,o){f.suEnd=1.5;pop('ALREADY HAPPENED.',o.x,30*o.sc,o.z,'#38e8d8',1.2);for(let i=0;i<5;i++)sHit(f,o,.02+i*.075,i*1.3,{lock:0,m:i===4?{d:9,push:120,eff:'launch'}:{d:6.4,eff:null,stun:.3,push:10}})},
 /* THE STAMP COMES DOWN: three forms, then the stamp */
 /* invented: five brass crowns come down. The last one is the one that counts. */
 vexa(f,o){f.suEnd=2.6;callout(f,'NEXT.');for(let i=0;i<5;i++)sDrop(f,o.x,o.z,.3+i*.28,{track:1,ox:R(-7,7),oz:R(-7,7),lock:.12,r:10,fall:{fx:'crown',sc:.8,t:.2},rest:{t:.5},boom:'soft',m:{d:6.5,eff:i===4?'launch':'stag',stun:.7,push:0}})},
 edric(f,o){f.suEnd=2.8;callout(f,'NEXT. ...THE FORM.');for(let i=0;i<3;i++)sDrop(f,o.x,o.z,.35+i*.3,{track:1,ox:R(-6,6),oz:R(-6,6),lock:.12,r:10,fall:{fx:'page',sc:2,t:.2},rest:{t:.5},boom:'soft',pop:['NINE.','TEN.','ELEVEN.'][i],m:{d:4,eff:'stag',stun:.9,push:0}});
  sDrop(f,o.x,o.z,1.7,{track:1,lock:.35,r:24,fall:{fx:'stampo',sc:3,t:.4,spd:420},rest:{t:1.3},boom:'nuke',mc:[.9,.15,.15],pop:'DENIED.',m:{d:19,push:120}})},
 /* THE RATCHET REPORT: dragged to the other chair, then he reads it */
 ratchet(f,o){f.suEnd=2.8;callout(f,"SIT. OTHER CHAIR. DON'T TOUCH THE SCREEN.");haz(f,{kind:'suck',life:1.1,tick:.3,r:16,reach:150,near:15,pull:150,super:1,front:10,nomark:1,pop:'CLICK',m:SUM({d:3,eff:null,stun:.4,push:0})});
  later(1.15,()=>{for(let i=0;i<4;i++)sHit(f,o,.05+i*.22,i*1.9,{pop:i<3?'SCREWED':'COMPLETELY SCREWED',m:i<3?{d:4.5,stun:.4,push:0}:{d:9,push:160,eff:'launch'}})})},
 /* STALE & UNFIT: three hours, no edits. He gets bigger every time he "wins". */
 kyron(f,o){f.suEnd=3.2;f.big={a:FT.clk,b:FT.clk+2.9};callout(f,'THREE HOURS. NO EDITS. NO BATHROOM.');['HOUR ONE','HOUR TWO','HOUR THREE'].forEach((t,i)=>sHit(f,o,.5+i*.62,i*2.1,{pop:t,r:15,m:{d:6,eff:'stag',stun:.75,push:0}}));
  sBeam(f,{delay:2.4,r:13,life:.4,tick:.5,col:[.3,.45,1],pop:'IDIOT. NEXT.',m:{d:13,push:190,eff:'launch'}})},
 /* RAGE MODE: eleven seconds of a sound no instrument can make. Something breaks. */
 saphhy(f,o){f.suEnd=3;callout(f,'(RAGE MODE.)');for(let i=0;i<12;i++)later(i*.2,()=>{FT.shake=Math.max(FT.shake,6)});
  for(let i=0;i<10;i++){const p=rndFloor(),near=i%2===0;sDrop(f,near?o.x:p[0],near?o.z:p[1],.35+i*.2,{track:near,ox:R(-9,9),oz:R(-9,9),lock:.16,r:11,fall:{fx:'box',sc:2.2,t:.22},boom:'soft',pop:near?'CRASH':'',m:{d:4.6,eff:null,stun:.35,push:20}})}
  sWave(f,2.4,{spd:240,col:'#88c8f0',follow:1,quake:1,pop:'HI.',m:{d:10,push:180,eff:'launch'}})},
 /* A TWIST AND AN AD: the ads land on you; the twist comes from behind */
 feed(f,o){f.suEnd=2.8;callout(f,'THIS SCENE IS LOSING VIEWERS.');['AD','SKIP IN 5','AD','SKIP IN 4','AD'].forEach((t,i)=>sDrop(f,o.x,o.z,.3+i*.28,{track:1,ox:R(-5,5),oz:R(-5,5),lock:.14,r:10,fall:{fx:'ad',sc:1.6,t:.2},rest:{t:.6},boom:'soft',mc:[.9,.2,.65],pop:t,m:{d:3.8,eff:null,stun:.45,push:0}}));
  later(1.75,()=>{const a=dirTo(f,o),x=o.x+Math.sin(a)*14,z=o.z+Math.cos(a)*14;if(inFloor(FT.stage,x,z,5)){f.x=x;f.z=z;f.yaw=a+3.1416}glowFx(f.x,12,f.z,30,'#e838a8',.3);sHit(f,o,.15,a+3.1416,{pop:'A TWIST',r:18,m:{d:13,push:170,eff:'launch'}})})}};
function doSuper(f,o){sfx('boom');FT.shake=5;f.suEnd=1.4;SUPERS[f.ch.id](f,o)}
