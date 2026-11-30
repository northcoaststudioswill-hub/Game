/* =====================================================================
   OUTDOOR CAT — LITTLE CUTSCENES
   A few seconds, letterboxed, the camera somewhere it never goes in
   play, a line or two; then back to the cat. Play stops while one runs;
   any button (or a tap) skips it. Solo only; never during the first-trip
   tips. Settings: CUTSCENES ON/OFF.
     A WILD PLACE   found for the first time: a slow circle round it
     AFTER DARK     a night spot seen for the first time: the same
     A TREASURE     dug up: round the cat, sparkling
     NIGHT FALLS    the first time always, then now and then: up over
                    the streetlights and back down
     ANIMAL CONTROL the van turns up near you, sometimes (once a trip)
     A STORM        rolls in, on most storm days, with lightning
     MORNING        now and then as you head out: over the street
     WHAT A HAUL    home with five things or more, half the time: Erin
                    and Will have something to say about it
   ===================================================================== */
'use strict';
let CINE=null;
const cineOK=()=>!SV.nocine&&(!navigator.webdriver||window.__cineTest)&&!coop()&&!(typeof tutOn==='function'&&tutOn());
const pickOne=L=>L[(Math.random()*L.length)|0];
/* id: the kind (first time always plays); chance after that; beats: [{d, cam(u)->[eye,tgt,fov], cap, sub, on(u)}] */
function cinePlay(id,beats,chance,always){if(CINE||!cineOK())return false;const S=SV.cineSeen||(SV.cineSeen={});
 if(!always&&S[id]&&Math.random()>=(chance||0))return false;if(!always&&S[id]&&RUN&&RUN.cineCd>RUN.t)return false;
 S[id]=(S[id]||0)+1;if(RUN)RUN.cineCd=(RUN.t||0)+45;CINE={id,beats,i:0,t:0,lb:0,end:0};RN.far=LITE?1400:2200;snd(330,.18,0,'sine',.03);setTimeout(()=>snd(494,.24,0,'sine',.03),160);return true}
function cineUpdate(dt){const Q=CINE;IN=IN||readIn();if(Q.end){Q.lb-=dt*3;if(Q.lb<=0){CINE=null;RN.far=0}return}Q.lb=Math.min(1,Q.lb+dt*3);
 if(Q.t>.35&&(IN.pa||IN.pb||IN.pstart)){Q.end=1;return}
 Q.t+=dt;const B=Q.beats[Q.i];const u=Math.min(1,Q.t/B.d);if(B.on)B.on(u);Q.cam=B.cam(u);if(Q.t>=B.d){Q.i++;Q.t=0;if(Q.i>=Q.beats.length){Q.i--;Q.t=B.d;Q.end=1}}}
const ease2=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
/* where the play camera is, to start from and come back to */
function catEye(){return[[C.x,160,C.y+150],[C.x,4,C.y],1.04]}
function blendTo(c0,c1,u){const e=ease2(u);return[mix(c0[0],c1[0],e),mix(c0[1],c1[1],e),c0[2]+(c1[2]-c0[2])*e]}
/* the camera, the screen, the pause */
(()=>{const cs=camSet;camSet=function(){if(CINE&&CINE.cam){const c=CINE.cam;CAM.x=c[1][0];CAM.z=c[1][2];CAM.init=true;setCam(c[0],c[1],c[2]);return}return cs.apply(this,arguments)}})();
(()=>{const ru=raidUpdate;raidUpdate=function(dt){if(CINE){cineUpdate(dt);return}return ru.apply(this,arguments)}})();
(()=>{const hu=homeUpdate;homeUpdate=function(dt){if(CINE){cineUpdate(dt);return}const r0=hu.apply(this,arguments);cineHomeTick();return r0}})();
(()=>{const dh=drawHud;drawHud=function(){if(!CINE)return dh();const s=state;state='cine';try{dh()}finally{state=s}hx.setTransform(hudS,0,0,hudS,0,0);
 const Q=CINE,bar=VH*.13*clamp(Q.lb,0,1);r('#000000',0,0,VW,bar);r('#000000',0,VH-bar,VW,bar);if(Q.lb<.6)return;const B=Q.beats[Q.i],a=clamp(Math.min(Q.t/.4,(B.d-Q.t)/.3),0,1);
 hx.globalAlpha=a;if(B.cap)ctext(B.cap,VH-bar+6,2,'#ffffff','#120a18');if(B.sub)ctext(B.sub,VH-bar+24,1,'#c8d0e0','#120a18');hx.globalAlpha=1;
 rtext(touchSeen?'TAP TO SKIP':'ANY BUTTON: SKIP',VW-10,bar*.3,1,'#8d94a8',null)}})();
/* ---------------- the scenes ---------------- */
function cineWild(P,name,sub,id){const R=P.R||150,a0=Math.atan2(C.y-P.y,C.x-P.x),start=catEye();
 const orbit=u=>{const a=a0+u*1.3,rr=R*.95+40;return[[P.x+Math.cos(a)*rr,150-u*30,P.y+Math.sin(a)*rr],[P.x,4,P.y],.8]};
 return cinePlay(id||('wild:'+P.id),[{d:1.2,cam:u=>blendTo(start,orbit(0),u)},{d:4.2,cam:orbit,cap:name,sub},{d:1.1,cam:u=>blendTo(orbit(1),catEye(),u)}],0,true)}
function cineTreasure(it){const start=catEye(),orb=u=>{const a=u*1.6+.9;return[[C.x+Math.cos(a)*70,34-u*6,C.y+Math.sin(a)*70],[C.x,7,C.y],.7]};
 return cinePlay('treasure:'+it,[{d:.8,cam:u=>blendTo(start,orb(0),u)},{d:3,cam:orb,cap:'A TREASURE!',sub:ITEMS[it].n+'. GET IT HOME.',on:u=>{if(Math.random()<.4)RUN.parts.push({x:C.x+R(-8,8),y:C.y+R(-8,8),z:4,vx:R(-12,12),vy:R(-12,12),vz:R(20,40),life:.8,c:'#ffd94d'})}},{d:.8,cam:u=>blendTo(orb(1),catEye(),u)}],0,true)}
function cineNight(){const fx=C.ax||0,fy=C.ay||1,start=catEye(),up=u=>[[C.x-fx*60,60+u*240,C.y-fy*60+40],[C.x+fx*300,0,C.y+fy*300-200],.9];
 return cinePlay('night',[{d:3.4,cam:u=>blendTo(start,up(1),u),cap:'NIGHT FALLS ON FAIRLOOK GROVE.',sub:pickOne(['THE OWLS ARE AWAKE.','THE STREETLIGHTS BUZZ ON, ONE BY ONE.','SOMEWHERE, A RACCOON STRETCHES.','THE COYOTES COME OUT TO THE PARKS.','THE PORCH LIGHTS MEAN SOMEBODY IS HOME.'])},{d:1.8,cam:u=>blendTo(up(1),catEye(),u)}],.4)}
function cineVan(v){const start=catEye(),track=u=>{const tx=v.tx||0,ty=v.ty||1;const sd=((C.x-v.x)*-ty+(C.y-v.y)*tx)>0?-1:1;return[[v.x-ty*110*sd+tx*30,62,v.y+tx*110*sd+ty*30],[v.x,6,v.y],.75]};
 return cinePlay('van',[{d:.8,cam:u=>blendTo(start,track(0),u)},{d:2.6,cam:track,cap:'ANIMAL CONTROL.',sub:pickOne(['THEY HAVE A NET. YOU HAVE LEGS.','HIDE. UNDER A CAR, IN A BUSH. NOW.','NOT TODAY, VAN.','THE WHOLE STREET HEARS THAT ENGINE.'])},{d:.9,cam:u=>blendTo(track(1),catEye(),u)}],.6)}
function cineStorm(){const start=catEye(),hi=u=>[[C.x+80-u*40,180+u*60,C.y+220],[C.x,0,C.y-120],.95];
 return cinePlay('storm',[{d:3.6,cam:u=>blendTo(start,hi(u),Math.min(1,u*2)),cap:'A STORM IS ROLLING IN.',sub:pickOne(['STAY OUT OF THE PUDDLES.','WATCH FOR FALLING BRANCHES.','THE PORCHES ARE DRY. THE NEIGHBORS ARE NICE.','THE GUTTERS ARE ALREADY SINGING.']),on:u=>{if(u>.35&&u<.4)RUN.flash=1}},{d:1.4,cam:u=>blendTo(hi(1),catEye(),u)}],.7)}
function cineMorning(){const H=CITY.home,start=[[H.x+120,260,H.y+260],[H.x,0,H.y-80],.9],D=DAYS[RUN.today];
 return cinePlay('morning',[{d:3.2,cam:u=>blendTo(start,[[H.x+60,140,H.y+150],[C.x,0,C.y-60],.95],u),cap:D?D.n:'ANOTHER DAY IN FAIRLOOK GROVE.',sub:D&&D.d?D.d.toUpperCase():pickOne(['THE STREET IS WAKING UP.','EVERYBODY IS OUT. SO ARE YOU.','THE MAIL CARRIER IS LATE AGAIN.','SOMEBODY IS MOWING. SOMEBODY ALWAYS IS.'])},{d:1.5,cam:u=>blendTo([[H.x+60,140,H.y+150],[C.x,0,C.y-60],.95],catEye(),u)}],.25)}
/* home with a haul: on the porch */
let cineHaul=0;
(()=>{const ex=extractNow;extractNow=function(){const n=RUN&&!coop()?RUN.pack.length:0;const r0=ex.apply(this,arguments);if(n>=5)cineHaul=n;return r0}})();
function cineHomeTick(){if(!cineHaul||state!=='home')return;const n=cineHaul;cineHaul=0;const eye0=[[160,90,250],[160,8,150],.9],porch=u=>[[120+u*40,26,150-u*10],[150,10,80],.7];
 cinePlay('haul',[{d:1,cam:u=>blendTo(eye0,porch(0),u)},{d:3.2,cam:porch,cap:'WHAT A HAUL.',sub:pickOne(['ERIN: WHERE DO YOU EVEN FIND THESE?','WILL: IS THAT... A SPOON? WHOSE SPOON?','ERIN: WE ARE GOING TO NEED A BIGGER STASH.','LOUIE: I COULD HAVE FOUND THAT. I DID NOT. BUT I COULD.','WILL: '+n+' THINGS. A NEW RECORD. PROBABLY.'])},{d:.9,cam:u=>blendTo(porch(1),[[C.x,140,C.y+130],[C.x,4,C.y],1],u)}],.5)}
/* watching for the moments, out on a trip */
function cineTick(){if(!RUN||RUN.inside||CINE||!cineOK())return;
 if(night()&&!RUN.cineNight){RUN.cineNight=1;if(cineNight())return}
 const tr=RUN.drops.find(d=>ITEMS[d.it]&&ITEMS[d.it].tr&&!d.cined);if(tr){tr.cined=1;if(cineTreasure(tr.it))return}
 if(!RUN.cineVan){const v=(RUN.vehs||[]).find(v=>v.kind==='van'&&Math.hypot(v.x-C.x,v.y-C.y)<380);if(v){RUN.cineVan=1;if(cineVan(v))return}}
 if(!RUN.cineStart&&RUN.t>1.6){RUN.cineStart=1;if(RUN.today==='storm'){if(cineStorm())return}else if(SV.stats.trips>=3&&cineMorning())return}}
(()=>{const lu=lootUpdate;lootUpdate=function(dt){lu(dt);cineTick()}})();
/* a trip or the yard ends: no scene carries over */
(()=>{const he=homeEnter;homeEnter=function(){if(CINE&&CINE.id!=='haul'){CINE=null;RN.far=0}return he.apply(this,arguments)}})();
/* settings */
(()=>{const si=setItems;setItems=function(){const L=si(),i=L.findIndex(x=>x[0]==='keys');L.splice(i<0?L.length-1:i,0,['cines','CUTSCENES',SV.nocine?'OFF':'ON']);return L}})();
(()=>{const su=settingsUpdate;settingsUpdate=function(){const L=setItems();if((pressed('a')||pressed('left')||pressed('right'))&&L[setSel]&&L[setSel][0]==='cines'){SV.nocine=!SV.nocine;svSave();snd(520,.05);return}su()}})();
/* a tap or a click anywhere skips (on a phone, the screen itself, not just the buttons) */
for(const ev of['touchstart','mousedown'])document.addEventListener(ev,e=>{if(CINE&&!CINE.end&&CINE.t+CINE.i>.35){CINE.end=1;e.preventDefault();e.stopPropagation()}},{capture:true,passive:false});
