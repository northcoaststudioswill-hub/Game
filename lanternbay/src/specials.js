/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — the shout and flash specials, one each
   Twenty-three specials used to be the same move: a ring round the fighter
   that staggers. Each now does its own thing. The names are the fighters'
   (from their games and the show, as listed in the README); what each one
   does is new for this game.
   ===================================================================== */
'use strict';
const FWD=f=>[Math.sin(f.yaw),Math.cos(f.yaw)];
/* a hit area: at the fighter (ring) or out in front (cone) */
function bxHit(f,o,a){const[s,c]=FWD(f),fw=a.fw||0;return haz(f,Object.assign({kind:'burst',nomark:1,x:f.x+s*fw,z:f.z+c*fw,r:a.r||28,life:.12,fx:a.fx},a.h||{},{m:Object.assign({d:8,lv:'M',eff:'stag',stun:.75,push:40},a.m),onHit:a.on}))}
/* a spray of particles out in front */
function bxSpray(f,n,col,spd,spread,y){const[s,c]=FWD(f),a0=Math.atan2(s,c);for(let i=0;i<n;i++){const a=a0+R(-spread,spread),v=R(.6,1)*spd;FT.fx.push({k:'s',x:f.x+s*6,y:(y||12)*f.sc,z:f.z+c*6,vx:Math.sin(a)*v,vy:R(-10,40),vz:Math.cos(a)*v,t:R(.25,.45),t0:.45,c:col,s:R(3,6)})}}
function bxWord(f,txt,col){const[s,c]=FWD(f);pop(txt,f.x+s*16,24*f.sc,f.z+c*16,col||'#ffffff',1.1)}
const hit=r=>r==='hit';
const BX={
 /* Will: the flash goes off in their face. They can't see where they're going for a second. */
 'SELFIE FLASH'(f,o){sfx('zap');glowFx(f.x,14,f.z,150,'#ffffff',.3);bxSpray(f,18,'#ffffff',170,.5,16);
  bxHit(f,o,{fw:14,r:20,m:{d:6,stun:.5,push:20},on:(r,v)=>{if(hit(r)){v.rev=FT.clk+1.4;pop('BLINDED',v.x,30,v.z,'#ffffff',1)}}})},
 /* Mama: it comes out of her like a weather front, straight ahead, and you stop where you are. */
 'MOM VOICE'(f,o){sfx('zap');bxSpray(f,26,'#ff90b0',200,.38,14);bxWord(f,'HEY.','#ff90b0');FT.shake=Math.max(FT.shake,3);
  bxHit(f,o,{fw:22,r:20,m:{d:6,stun:1.15,push:10}})},
 /* Nexx: a ring light. Hitting someone with it is content: meter. */
 'CONTENT'(f,o){sfx('zap');for(let i=0;i<3;i++)ringFx(f.x,10+i*5,f.z,16+i*3,'#fff6d0',.45);glowFx(f.x,16,f.z,50,'#fff6d0',.3);
  bxHit(f,o,{r:24,m:{d:7,stun:.6,push:60},on:(r,v)=>{if(hit(r)){f.meter=Math.min(100,f.meter+15);pop('+CONTENT',f.x,32,f.z,'#fff6d0',1)}}})},
 /* Byron: forty feet of shouting. A huge ring that hardly hurts and moves you a long way. */
 'IDIOTS.'(f,o){sfx('big');FT.shake=Math.max(FT.shake,4);for(let i=0;i<3;i++)ringFx(f.x,4+i*8,f.z,30+i*12,'#e8e0c8',.5);bxWord(f,'IDIOTS.','#e8e0c8');
  bxHit(f,o,{r:44,m:{d:5,stun:.45,push:190,eff:'push'}})},
 /* Ruby: a stamp. Low, close, and it puts you on the floor. */
 'NO NAP!'(f,o){sfx('thud');FT.shake=Math.max(FT.shake,4);ringFx(f.x,.8,f.z,22,'#ffb0d0',.4);spark(f.x,2,f.z,0,1,14,'#ffb0d0');
  bxHit(f,o,{r:20,m:{d:7,lv:'L',eff:'kd',push:40}})},
 /* The Elder: once he starts the story, you slow right down. */
 'BACK IN MY DAY'(f,o){sfx('zap');ringFx(f.x,10,f.z,30,'#d8b878',.7);glowFx(f.x,12,f.z,70,'#d8b878',.4);bxWord(f,'BACK IN MY DAY...','#d8b878');
  bxHit(f,o,{r:32,m:{d:4,stun:.3,push:10,eff:null},on:(r,v)=>{if(hit(r)||r==='block'){v.slowT=FT.clk+2.2;pop('SLOWED',v.x,30,v.z,'#d8b878',1)}}})},
 /* Gvir: a shove straight ahead that clears the room. */
 'WE ARE IN CHARGE HERE'(f,o){sfx('zap');bxSpray(f,20,'#c8c8d8',230,.3,12);bxWord(f,'MOVE.','#c8c8d8');
  bxHit(f,o,{fw:20,r:18,m:{d:7,stun:.4,push:240,eff:'push'}})},
 /* Zeke: it works on his machine, so for half a second nothing touches him. */
 'WORKS ON MY MACHINE'(f,o){sfx('gi');f.dome=Math.max(f.dome||0,.65);ringFx(f.x,10,f.z,18,'#80ffb0',.6);pop('WORKS FOR ME',f.x,30*f.sc,f.z,'#80ffb0',1);
  bxHit(f,o,{r:22,m:{d:5,stun:.45,push:70}})},
 /* June: a slap. Close, ahead of her, and down you go. */
 'JUNE IS NOT HAVING IT'(f,o){sfx('big');bxSpray(f,10,'#f8e0a0',150,.5,14);
  bxHit(f,o,{fw:12,r:14,m:{d:10,stun:.4,push:80,eff:'kd'}})},
 /* Beef: he just looks at you. It is worse than it sounds: your stick goes backwards for a bit. */
 'THE LONG LOOK'(f,o){sfx('zap');bxWord(f,'...','#ffffff');later(.25,()=>{if(FT.phase!=='fight')return;const[s,c]=FWD(f);for(let i=1;i<6;i++)glowFx(f.x+s*i*9,14,f.z+c*i*9,10,'#ffe080',.35)});
  bxHit(f,o,{fw:30,r:22,h:{delay:.25,d0:.25},m:{d:3,stun:.3,push:0,eff:null},on:(r,v)=>{if(hit(r)||r==='block'){v.rev=FT.clk+1.6;pop('UNEASY',v.x,30,v.z,'#ffe080',1)}}})},
 /* Lil Cache: arcs to you from anywhere close, then you buzz. */
 'BZZT'(f,o){sfx('zap');const d=Math.hypot(o.x-f.x,o.z-f.z);glowFx(f.x,12,f.z,30,'#80e0ff',.3);if(d<70){haz(f,{kind:'ray',from:[f.x,14*f.sc,f.z],life:.25,nomark:1,m:null,col:[.5,.9,1]});spark(o.x,12,o.z,0,1,14,'#80e0ff')}
  haz(f,{kind:'burst',x:o.x,z:o.z,r:d<70?8:0,life:.1,m:{d:7,lv:'M',eff:'stag',stun:.9,push:10}})},
 /* Mayor Glenn: next question. He shoves you off and you end up facing the wrong way. */
 'NEXT QUESTION'(f,o){sfx('zap');bxSpray(f,12,'#d8c068',190,.4,14);bxWord(f,'NEXT QUESTION.','#d8c068');
  bxHit(f,o,{fw:16,r:18,m:{d:5,stun:.5,push:200,eff:'push'},on:(r,v)=>{if(hit(r))v.yaw+=Math.PI}})},
 /* Trish: the loudest thing in the bay. Straight ahead, long stun, the screen shakes. */
 'INSIDE VOICE'(f,o){sfx('big');FT.shake=Math.max(FT.shake,7);bxSpray(f,30,'#ff8040',240,.42,14);bxWord(f,'INSIDE VOICE!','#ff8040');
  bxHit(f,o,{fw:24,r:22,m:{d:7,stun:.95,push:60}})},
 /* Volt: he films it. If it lands it is a clip, and a clip is meter. */
 'FILMING IT'(f,o){sfx('zap');glowFx(f.x,14,f.z,40,'#ff4060',.3);
  bxHit(f,o,{fw:14,r:18,m:{d:6,stun:.55,push:40},on:(r,v)=>{if(hit(r)){f.meter=Math.min(100,f.meter+20);pop('CLIPPED',v.x,30,v.z,'#ff4060',1)}}})},
 /* Big Merv: a warm patch round him that keeps hurting while you stand in it. */
 'JUST WANTS TO BE WARM'(f,o){sfx('zap');glowFx(f.x,8,f.z,80,'#ff9040',.6);
  haz(f,{kind:'cloud',x:f.x,z:f.z,r:24,life:1.7,tick:.3,fx:'heat',m:{d:2.4,lv:'M',stun:.25,push:20}})},
 /* Officer Todd: HALT. You stop. That is the whole move, and it lasts. */
 'HALT'(f,o){sfx('gi');bxWord(f,'HALT.','#a8d0ff');bxSpray(f,12,'#a8d0ff',180,.3,16);
  bxHit(f,o,{fw:18,r:18,m:{d:3,stun:1.35,push:0},on:(r,v)=>{if(hit(r))ringFx(v.x,12,v.z,12,'#a8d0ff',1.2)}})},
 /* Pappy: he can't hear you, so he says it louder. A short push. */
 'SPEAK UP'(f,o){sfx('zap');bxSpray(f,14,'#e8d8b0',170,.45,12);bxWord(f,'WHAT?','#e8d8b0');
  bxHit(f,o,{fw:14,r:18,m:{d:7,stun:.5,push:120,eff:'push'}})},
 /* Kyron: straight ahead into the mic, then he moves on. */
 'IDIOT. NEXT.'(f,o){sfx('big');bxSpray(f,20,'#ff5050',220,.32,14);bxWord(f,'NEXT.','#ff5050');
  bxHit(f,o,{fw:20,r:18,m:{d:9,stun:.4,push:160,eff:'push'}})},
 /* Saphhy: HI. Nobody can hit a baby who just said hi. She gets a little health back. */
 'HI.'(f,o){sfx('gi');f.hp=Math.min(f.max,f.hp+6);pop('+6',f.x,26*f.sc,f.z,'#80ff90',.9);for(let i=0;i<6;i++)glowFx(f.x+R(-8,8),16+R(0,8),f.z+R(-8,8),8,'#ffb0d0',.6);
  bxHit(f,o,{r:22,m:{d:0,stun:.7,push:20,eff:'stag'},on:(r,v)=>{if(hit(r))pop('AWW',v.x,30,v.z,'#ffb0d0',1)}})},
 /* Vexa: she yawns and you get sleepy. */
 'A YAWN'(f,o){sfx('zap');for(let i=0;i<5;i++)glowFx(f.x+R(-10,10),14+i*3,f.z+R(-10,10),14,'#b0a8ff',.8);
  bxHit(f,o,{r:30,h:{delay:.2,d0:.2},m:{d:4,stun:1.05,push:0},on:(r,v)=>{if(hit(r))pop('ZZZ',v.x,30,v.z,'#b0a8ff',1.2)}})},
 /* Gilded Kael: THE ROAR, in gold, straight ahead. */
 'THE ROAR'(f,o){sfx('big');FT.shake=Math.max(FT.shake,6);bxSpray(f,34,'#ffd860',260,.45,14);glowFx(f.x,14,f.z,70,'#ffd860',.4);
  bxHit(f,o,{fw:24,r:24,m:{d:10,stun:.4,push:200,eff:'launch'}})},
 /* Edric: NEXT. and the stamp comes down on you. */
 'NEXT.'(f,o){sfx('zap');bxWord(f,'NEXT.','#d8d0b8');sDrop(f,o.x,o.z,.35,{track:1,lock:.12,r:12,super:0,fall:{fx:'stampo',sc:.9,t:.25,spd:400},boom:'big',m:{d:9,stun:.6,push:30,eff:'stag',chip:.2}})},
 /* Bobby: the spreadsheet comes down in front of you and shoves you back. */
 'SPREADSHEET. NOW.'(f,o){sfx('zap');const[s,c]=FWD(f),x=f.x+s*18,z=f.z+c*18;FT.fx.push({k:'o',fx:'sheet',sc:1,x,z,yaw:f.yaw+Math.PI,t:.7,t0:.7});
  bxHit(f,o,{fw:20,r:16,m:{d:7,stun:.5,push:210,eff:'push'}})}};
function doBurst(f,o,sp){const X=BX[sp.n];if(X){X(f,o,sp);return}
 haz(f,{kind:'burst',r:28,life:.12,fx:sp.fx,m:{d:8,lv:'M',eff:'stag',stun:.75,push:40}});ringFx(f.x,8,f.z,34,f.ch.col,.35);glowFx(f.x,12,f.z,60,'#ffffff',.2);sfx('zap')}
