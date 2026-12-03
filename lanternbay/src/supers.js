/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — the supers
   One script per fighter. No two work the same way.
   Knockout's supers are staged the way Knockout stages them where a 3D
   fight can: HASBARA, THE FINAL BET (the twelve-leg parlay, then the
   winnings land on you), NUKE THE DATA CENTER, WAR CRIMINAL (FENTANYAHU
   levels the place while Ben Gvir and Trump celebrate; their lines are
   Knockout's). The rest are new, built from who each one is.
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
const SUPERS={
 /* ---------------- Pocket Lantern ---------------- */
 /* HASBARA: five King Bibis come through in a line */
 will(f,o){const[s,c]=V(f);for(let i=0;i<5;i++){const off=(i%2?1:-1)*5;sRun(f,f.x-s*(46+i*40)-c*off,f.z-c*(46+i*40)+s*off,f.yaw,255,{chr:'bibi',m:i<4?{d:7,eff:null,stun:.4,push:90}:{d:9,push:150}})}},
 /* SPROUT STAMPEDE: a whole bed of them, wide, hopping */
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
 /* THE CATALOGUE: pages, in a spiral, outward from Scout */
 scout(f,o){f.suEnd=2.2;const A=Math.atan2(o.z-f.z,o.x-f.x),D=Math.hypot(o.x-f.x,o.z-f.z);for(let i=0;i<14;i++){const r=10+i*7,a=A+(r-D)/7*.55;sDrop(f,f.x+Math.cos(a)*r,f.z+Math.sin(a)*r,.15+i*.07,{r:9.5,fall:{fx:'page',sc:2.2,t:.2},boom:'soft',m:{d:5,eff:null,stun:.35,push:20}})}
  sDrop(f,o.x,o.z,1.3,{track:1,lock:.2,r:13,fall:{fx:'page',sc:5,t:.3},pop:'CATALOGUED.',m:{d:14,push:60}})},
 /* OLD ROOTS: they follow you */
 thorn(f,o){f.suEnd=2.6;for(let i=0;i<6;i++)sDrop(f,o.x,o.z,.45+i*.3,{track:1,lock:.22,r:11,rise:1,rest:{fx:'root',sc:1.3,t:.8},mc:[.6,.4,.9],m:{d:6.5,push:20,eff:i===5?'launch':null,stun:.4}})},
 /* THE CROWN COMES DOWN: one crown. A big one. */
 dking(f,o){f.suEnd=2.2;sDrop(f,o.x,o.z,1.3,{track:1,lock:.35,r:26,fall:{fx:'crown',sc:3,t:.45,spd:420},rest:{t:1.4},boom:'nuke',pop:'DOWN YOU GO.',m:{d:34,push:60}})},
 /* THE LANDLORDS: bars come down either side of you, then closer, then on you */
 gvir(f,o){f.suEnd=2.4;callout(f,pick(f.ch.q));later(.35,()=>{const a=dirTo(f,o),ux=Math.sin(a),uz=Math.cos(a),X=o.x,Z=o.z;
   [[22,.1],[11,.6]].forEach(([w,t])=>{for(const j of[-1,1])for(let i=-2;i<=2;i++)sDrop(f,X+uz*j*w+ux*i*9,Z-ux*j*w+uz*i*9,t+(i+2)*.05,{r:6.5,fall:{fx:'bar',sc:.9,t:.18},rest:{t:1.7-t,yaw:a},boom:'soft',m:{d:4,eff:null,stun:.4,push:30}})});
   sDrop(f,X,Z,1.15,{r:13,fall:{fx:'bar',sc:1.5,t:.2},rest:{t:.8,yaw:a},m:{d:16,push:50}})})},
 /* FIRST LIGHT: it starts as a thread */
 elder(f,o){f.suEnd=2.45;sBeam(f,{r:3,r1:20,grow:14,life:1.5,tick:.15,col:[1,.95,.7],m:{d:4.2,push:60}})},
 /* THE DEEP END: the lake comes with her */
 bessie(f,o){f.suEnd=2.4;sWave(f,.05,{spd:190,col:'#60b8f8',m:{d:10,push:120,stun:.5}});for(let i=0;i<9;i++){const p=i===8?null:rndFloor();sDrop(f,p?p[0]:o.x,p?p[1]:o.z,.35+i*.13,{track:!p,lock:.3,r:14,boom:'water',col:[.5,.8,1],mc:[.4,.7,1],m:{d:9,push:20}})}},
 /* YOUR HOUR IS UP: you stop. The clock does not. Twelve. */
 oracle(f,o){f.suEnd=2.7;sDrop(f,o.x,o.z,.4,{track:1,lock:.12,r:16,mc:[1,.85,.3],boom:'soft',pop:'STOP.',m:{d:2,eff:'stag',stun:1.9,push:0}});
  for(let i=0;i<12;i++)sHit(f,o,.62+i*.095,i*.5236,i===11?{pop:'HOW TEDIOUS.',m:{d:14,push:90,eff:'launch'}}:{m:{d:2.2,eff:'stag',stun:1.2,push:0}})},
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
 /* FIELD NOTES: pages, in a spiral, inward onto you */
 piper(f,o){f.suEnd=2.3;later(.3,()=>{const X=o.x,Z=o.z;for(let i=0;i<12;i++){const r=60-i*5,a=i*.8;sDrop(f,X+Math.cos(a)*r,Z+Math.sin(a)*r,.05+i*.08,{r:9.5,fall:{fx:'page',sc:2.2,t:.2},boom:'soft',m:{d:4,eff:null,stun:.35,push:20}})}
   sDrop(f,X,Z,1.1,{track:1,lock:.3,r:14,fall:{fx:'page',sc:5,t:.3},pop:'CAUGHT ONE! (NO.)',m:{d:22,push:60}})})},
 /* HELLO, SMALL ONES: he goes up. He comes down where you are. */
 merv(f,o){f.suEnd=2.2;f.vis=0;glowFx(f.x,12,f.z,40,f.ch.col,.3);sDrop(f,o.x,o.z,1.15,{track:1,lock:.3,r:27,fall:{chr:'merv',t:.4,spd:400},boom:'nuke',pop:'HELLO, SMALL ONES.',onLand:h=>{let x=h.x,z=h.z;if(!inFloor(FT.stage,x,z,5)){x=f.x;z=f.z}f.x=x;f.z=z;f.vis=1},m:{d:30,push:150}})},
 /* FORGOT HE COULD STAND: he remembers. He is very tall. */
 soggy(f,o){f.suEnd=2.7;f.big={a:FT.clk,b:FT.clk+2.1};callout(f,'OH. LEGS.');for(let i=0;i<3;i++)sWave(f,.45+i*.5,{spd:175,col:'#60b8f8',follow:1,quake:1,m:i===2?{d:14,push:150,eff:'launch'}:{d:9,push:100}})},
 /* MAYOR'S ORDERS: he cones you off. One lands on him. */
 todd(f,o){f.suEnd=2.4;later(.3,()=>{const X=o.x,Z=o.z;for(let i=0;i<8;i++){const a=i/8*6.2832;sDrop(f,X+Math.cos(a)*17,Z+Math.sin(a)*17,.05+i*.07,{r:7,fall:{fx:'cone',sc:.6,t:.2},rest:{t:1.9},boom:'soft',m:{d:3.5,eff:null,stun:.35,push:25}})}
   sDrop(f,X,Z,1.05,{r:14,fall:{fx:'cone',sc:2,t:.3},rest:{t:1},pop:"MAYOR'S ORDERS. I THINK.",m:{d:24,push:50}});later(1.3,()=>FT.fx.push({k:'o',fx:'cone',sc:.5,x:f.x,z:f.z,y:22*f.sc,t:1.2,t0:1.2}))})},
 /* THREE TENTS AND A DREAM */
 pappy(f,o){f.suEnd=2.6;for(let i=0;i<3;i++)sDrop(f,o.x,o.z,.6+i*.42,{track:1,lock:.22,r:15,fall:{fx:'tent',sc:1.5,t:.35},rest:{t:1.4},pop:['ONE TENT.','TWO TENTS.','THREE TENTS.'][i],m:{d:9,push:30,eff:i===2?'launch':null,stun:.45}});
  later(1.6,()=>{haz(f,{kind:'cloud',x:o.x,z:o.z,r:20,life:2.6,tick:.5,fx:'sleep',super:1,m:SUM({d:2,eff:'stag',stun:.7,push:0})});pop('AND A DREAM.',o.x,34,o.z,'#c8c8ff',1.4)})},
 /* DIVORCED. THRIVING.: three rings of water, outward from her. Give her room. */
 linda(f,o){f.suEnd=2.4;for(let k=0;k<4;k++)for(let i=0;i<8;i++){const a=i/8*6.2832+k*.4,r=18+k*15;sDrop(f,f.x+Math.cos(a)*r,f.z+Math.sin(a)*r,.2+k*.3,{r:11.5,boom:'water',col:[.5,.8,1],mc:[.4,.7,1],m:{d:9,push:30,eff:null,stun:.45}})}sDrop(f,o.x,o.z,1.5,{track:1,lock:.3,r:14,boom:'water',col:[.5,.8,1],mc:[.4,.7,1],m:{d:13,push:40}})},
 /* NEVER ONCE LATE: there is no wind-up. It already happened. */
 mort(f,o){f.suEnd=1.5;pop('ALREADY HAPPENED.',o.x,30*o.sc,o.z,'#38e8d8',1.2);for(let i=0;i<5;i++)sHit(f,o,.02+i*.075,i*1.3,{lock:0,m:i===4?{d:9,push:120,eff:'launch'}:{d:6.4,eff:null,stun:.3,push:10}})}};
function doSuper(f,o){sfx('boom');FT.shake=5;f.suEnd=1.4;SUPERS[f.ch.id](f,o)}
