/* =====================================================================
   OUTDOOR CAT — VOICES AND BARKS
   Everybody who talks has a little chiptune voice: a blip per syllable,
   pitched from the letters, so the same line always sounds the same.
   Gas Guy is low and flat, Pip is high, Bottie is a square-wave robot,
   the Elder is soft, Old Thornback is very, very low. People on the
   street get voices by type (kids high, the grump low).
   Animals sound off when they notice you and now and then on their own:
   geese honk, crows caw, dogs bark, owls hoot, raccoons chitter,
   squirrels chatter, the coyote howls, the hawk screams. Everything is
   quieter the farther it is from the nearest cat.
   ===================================================================== */
'use strict';
const VOICES={GASGUY:[105,'square',.8],CORBIN:[290,'triangle',1],MAMA:[250,'triangle',1],BOTTIE:[400,'square',.8],RANGER:[150,'triangle',1],SCOUT:[330,'square',.7],PIP:[520,'triangle',1],ELDER:[220,'sine',1.4],
 POINTS:[190,'square',.8],THORNBACK:[62,'sine',1.6],MARCUS:[160,'sawtooth',.6]};
const PVOICE={kid:[560,'triangle'],grump:[130,'sawtooth'],walker:[280,'triangle'],dogwalker:[240,'triangle'],jogger:[300,'triangle'],mail:[250,'triangle'],cop:[170,'square'],catcher:[150,'square'],look:[300,'triangle']};
/* how far the nearest cat (in this space) is */
function catDist(x,y){if(typeof coop==='function'&&coop()){let d=1e9;for(const p of PARTY){if(p.out||spOf(p)!==SPC)continue;d=Math.min(d,Math.hypot(p.c.x-x,p.c.y-y))}return d}return Math.hypot(C.x-x,C.y-y)}
let vLast=0;
function voiceBlip(s,base,wave,x,y,loud){if(typeof ac==='undefined'||!ac||!s)return;const d=x===undefined?0:catDist(x,y);if(d>420)return;const now=performance.now();if(now-vLast<90)return;vLast=now;
 const k=(1-d/420)*(loud||1),L=s.replace(/[^A-Za-z]/g,''),n=Math.min(9,Math.max(2,Math.round(L.length/3)));
 for(let i=0;i<n;i++){const ch=L.charCodeAt((i*3)%Math.max(1,L.length))||65,st=((ch*7)%9)-4,f=base*Math.pow(2,st/12),f2=f*(ch%2?1.07:.95),q=i===n-1&&/\?$/.test(s)?1.25:1;
  setTimeout(()=>snd(f*q,.055,f2*q,wave,.02*k),i*72)}}
function nbVoice(n,s){if(!n||!s)return;const V=VOICES[n.id]||[260,'triangle',1];voiceBlip(s,V[0],V[1],n.x,n.y,V[2]);if(n.id==='BOTTIE')setTimeout(()=>noise(.04,.05,3000),80)}
function pedVoice(p,s){const V=PVOICE[p.type]||[260,'triangle'];voiceBlip(s,V[0],V[1],p.x,p.y,p.type==='kid'?.8:1)}
/* the animals */
const ACALL={goose:v=>{snd(320,.16,260,'sawtooth',.05*v);setTimeout(()=>snd(300,.18,240,'sawtooth',.05*v),190)},
 crow:v=>{const n=1+((Math.random()*3)|0);for(let i=0;i<n;i++)setTimeout(()=>{snd(760,.14,520,'sawtooth',.035*v);noise(.12,.06*v,1500,'bandpass')},i*230)},
 dog:v=>{snd(170,.1,110,'sawtooth',.05*v);setTimeout(()=>snd(185,.1,115,'sawtooth',.05*v),170)},
 owl:v=>{snd(400,.22,380,'sine',.045*v);setTimeout(()=>snd(360,.42,340,'sine',.045*v),300)},
 raccoon:v=>{for(let i=0;i<5;i++)setTimeout(()=>snd(1100+Math.random()*500,.035,1500,'square',.015*v),i*45)},
 squirrel:v=>{for(let i=0;i<6;i++)setTimeout(()=>snd(2000+Math.random()*600,.03,2600,'square',.012*v),i*55)},
 alleycat:v=>snd(480,.45,720,'sawtooth',.03*v),tom:v=>snd(330,.55,520,'sawtooth',.035*v),
 coyote:v=>{snd(520,1,820,'sine',.035*v);setTimeout(()=>snd(800,.6,600,'sine',.03*v),900)},
 hawk:v=>snd(2300,.5,1500,'sawtooth',.025*v),deer:v=>noise(.12,.14*v,700,'lowpass'),
 rat:v=>snd(2800,.05,3200,'sine',.02*v),mouse:v=>snd(3400,.04,3800,'sine',.018*v),bigrat:v=>snd(2400,.06,2900,'sine',.022*v),
 king:v=>{snd(200,.4,140,'sawtooth',.04*v);for(let i=0;i<3;i++)setTimeout(()=>snd(800+Math.random()*300,.04,1000,'square',.015*v),300+i*60)}};
/* what an animal says when it notices you, and now and then on its own (owls and coyotes only after dark) */
function animalVoices(dt){if(!RUN||!RUN.foes||typeof ac==='undefined'||!ac)return;RUN.aVT=(RUN.aVT||0)-dt;
 for(const e of RUN.foes){if(e.dead)continue;const fn=ACALL[e.kind];if(!fn)continue;const noticed=e.al&&!e._al;e._al=e.al;
  e.vT=(e.vT===undefined?R(2,14):e.vT)-dt;const idle=e.vT<=0;if(idle)e.vT=R(9,20);if(!noticed&&!idle)continue;if(idle&&(e.kind==='owl'||e.kind==='coyote')&&!night())continue;
  if(RUN.aVT>0&&!noticed)continue;const d=catDist(e.x,e.y);if(d>450)continue;const v=Math.pow(1-d/450,2)*(noticed?1.2:.8);if(v<.04)continue;RUN.aVT=.35;fn(v)}}
/* hook the talkers in */
(()=>{const ns=nbSay;nbSay=function(n,s){ns(n,s);if(n&&catDist(n.x,n.y)<340)nbVoice(n,s)}})();

/* ---------------- music, second pass ----------------
   STORM (low, minor, slow, with a rumble under it), THE JOB (a sneaky plucked bass line with rests), DOWN SOUTH
   (the day tune moves to a new key and a new line past the highway), POOL PARTY (bright square-wave, two voices),
   and a little jingle when the school bell rings for recess. */
Object.assign(MOODS,{storm:{div:3,sc:[98,110,117,131,147,156,175,196],pat:[0,3,2,0,5,3,2,1,0,3,5,7,5,3,2,-1],wave:'triangle',dec:1.1,bass:[0,0,5,3],vol:.02,rumble:1},
 heist:{div:2,sc:[131,147,156,175,196,208,233,262],pat:[0,-1,3,-1,2,-1,4,3,0,-1,3,-1,5,4,3,-1],wave:'square',dec:.09,bass:[0,0,3,4,0,0,5,4],bstep:2,bw:'triangle',bd:.28,bv:2.2,vol:.009},
 south:{div:2,sc:[294,330,370,392,440,494,554,587],pat:[0,4,2,4,3,5,4,2,0,1,2,4,5,7,5,4],wave:'triangle',dec:.4,bass:[0,4,3,4],vol:.02},
 southdusk:{div:2,sc:[247,277,294,330,370,415,440,494],pat:[0,4,2,4,3,5,4,2,0,1,2,4,5,7,5,4],wave:'triangle',dec:.5,bass:[0,4,3,4],vol:.019},
 pool:{div:2,sc:[349,392,440,466,523,587,659,698],pat:[0,2,4,7,4,2,5,4,0,2,4,7,6,5,4,2],wave:'square',dec:.16,bass:[0,3,4,4],vol:.012,two:1}});
(()=>{const mm=musMoodNow;musMoodNow=function(){const m=mm();if(m==='menu'||m==='yard'||m==='chase'||m==='inside')return m;
 const J=RUN.heist;if(J&&(J.ph==='go'||J.ph==='work')&&catDist(J.at[0],J.at[1])<420)return'heist';
 if(RUN.today==='storm')return'storm';
 if(RUN.today==='pool'){const W=wwSite(RUN.M);if(W&&catDist(W.x,W.y)<500)return'pool'}
 if(m==='party'||m==='halloween'||m==='night')return m;
 if(typeof MAPEXT!=='undefined'&&C.y>MAPEXT.y0*MU)return m==='dusk'?'southdusk':'south';return m}})();
function jingle(){if(typeof ac==='undefined'||!ac||SV.mus===0)return;[523,659,784,1046,784,1046,1318].forEach((f,i)=>setTimeout(()=>snd(f,.09,0,'square',.016),700+i*95))}
(()=>{const b=bell;bell=function(){b();const at=nbPlaces(RUN.M).school;if(at&&catDist(at[0],at[1])<1400)jingle()}})();
