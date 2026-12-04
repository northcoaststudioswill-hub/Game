/* =====================================================================
   OUTDOOR CAT — THE FIRST TRIP
   A new cat's first time out, Erin talks you through it, one thing at a
   time, with the right buttons for what you are holding (keys, a pad or
   a phone) and a marker on the thing to try:
     1 LOOK AROUND   move
     2 SNEAK         creep a bit (animals and people notice you less)
     3 SEARCH        a trash can (the nearest is marked): hold CLAW
     4 JUMP UP       onto a parked car (the nearest is marked): POUNCE
     5 GET HOME      to the green circle by your gate (or any way home)
   Done is done; knocked out partway and it picks up on the next trip.
   Not wanted: SKIP THE TIPS on the pause menu. In the yard before the
   first trip, a tip points at the gate. Play Together skips it.
   ===================================================================== */
'use strict';
/* the buttons, by what you are holding */
function keyName(b){const pad=Object.values(DEV).some(d=>d.live&&String(d.id).startsWith('gp'));
 if(touchSeen)return{move:'THE STICK',a:'CLAW',b:'HISS',dash:'POUNCE',sup:'SNEAK',sp:'TRAP',start:'START',sel:'CAM'}[b];
 if(pad)return{move:'THE LEFT STICK',a:'A',b:'B',dash:'A SHOULDER BUTTON',sup:'Y',sp:'X',start:'START',sel:'BACK'}[b];
 return{move:'WASD OR THE ARROWS',a:'Z',b:'X',dash:'SHIFT',sup:'V',sp:'C',start:'ENTER',sel:'Q'}[b]}
const TUT=[
 {id:'move',n:'LOOK AROUND',erin:'Okay, little one. Out you go. Have a look around.',hint:()=>'MOVE WITH '+keyName('move')},
 {id:'sneak',n:'SNEAK',erin:'Low and slow. Animals and people notice a sneaking cat a lot less.',hint:()=>'HOLD '+keyName('sup')+' TO SNEAK'},
 {id:'search',n:'SEARCH',erin:'Trash cans are full of good stuff. The nearest one is marked.',hint:()=>'NEXT TO IT, HOLD '+keyName('a')+' TO SEARCH'},
 {id:'jump',n:'JUMP UP',erin:'Up on a parked car, no dog can reach you. Face one and jump.',hint:()=>'FACE A CAR, PRESS '+keyName('dash')+' (JUMP UP)'},
 {id:'home',n:'GET HOME',erin:'That is a trip. Now bring it home: the green circle by our gate.',hint:()=>'STAND IN THE GREEN CIRCLE TO GET HOME'}];
const tutOn=()=>SV.tut&&!SV.tutDone&&!coop();
function tutStart(){if(SV.tutDone||coop())return;if(!SV.tut){if(SV.stats.trips!==1)return;SV.tut={i:0}}RUN.tutD=0;RUN.tutS=0;RUN.tutX=[C.x,C.y];RUN.tutN=0;setTimeout(()=>{if(RUN&&tutOn())tutSay()},1600)}
function tutSay(){const T=TUT[SV.tut.i];if(T)say('ERIN: '+T.erin,4.5,'#c0a8f0')}
function tutNext(){SV.tut.i++;snd(659,.08,0,'triangle',.04);setTimeout(()=>snd(880,.12,0,'triangle',.04),90);if(SV.tut.i>=TUT.length){SV.tutDone=1;svSave();return}svSave();setTimeout(()=>{if(RUN&&tutOn())tutSay()},900)}
function tutTick(dt){if(!tutOn()||!RUN||RUN.inside||C.down)return;const T=TUT[SV.tut.i];if(!T)return;
 /* a tip nobody takes moves on after a while, so one skipped move never hides the rest (getting home always counts) */
 if(RUN.tutAtT!==SV.tut.i){RUN.tutAtT=SV.tut.i;RUN.tutW=0}RUN.tutW+=dt;if(T.id!=='home'&&RUN.tutW>45){tutNext();return}
 if(T.id==='move'){RUN.tutD=Math.max(RUN.tutD,Math.hypot(C.x-RUN.tutX[0],C.y-RUN.tutX[1]));if(RUN.tutD>90)tutNext()}
 else if(T.id==='sneak'){if(C.sneak&&C.mv)RUN.tutS+=dt;if(RUN.tutS>1.4)tutNext()}
 else if(T.id==='search'){if((RUN.searched||0)>0||RUN.pack.length>0)tutNext()}
 else if(T.id==='jump'){if(C.up)tutNext()}}
/* the marker on the thing to try */
function tutTarget(){if(!tutOn()||!RUN)return null;const T=TUT[SV.tut.i];if(!T)return null;const M=RUN.M;let b=null,bd=1e9;
 if(T.id==='search')for(const c of M.cont){if(c.kind!=='can'||RUN.looted[c.id])continue;const d=Math.hypot(c.x-C.x,c.y-C.y);if(d<bd){bd=d;b=[c.x,c.y,26]}}
 if(T.id==='jump')for(const c of M.cars){const x=c.x+c.w/2,y=c.y+c.h/2,d=Math.hypot(x-C.x,y-C.y);if(d<bd){bd=d;b=[x,y,30]}}
 if(T.id==='home'){const x=M.ext.find(e=>e.n==='HOME')||M.ext[0];if(x)b=[x.x,x.y,26]}return b}
function drawTut(){const t=tutTarget();if(!t||!seen(t[0],t[1]))return;ringAt(t[0],t[1],t[2],'#c0a8f0',.5+.3*Math.sin(time*5),true);sprite(t[0],t[2]+10+Math.sin(time*4)*3,t[1],6,hex('#c0a8f0'),.95,true)}
/* the tip box */
/* ---------------- the screen ---------------- */
function hudTut(){if(!tutOn()||state!=='raid')return;const T=TUT[SV.tut.i];if(!T)return;if(RUN.tutAt!==SV.tut.i){RUN.tutAt=SV.tut.i;RUN.tutT0=time}
 const big=time-RUN.tutT0<6,s=T.hint(),hd='TIP '+(SV.tut.i+1)+'/'+TUT.length+': '+T.n;
 if(big){const w=Math.min(VW-280,Math.max(tw(s,2),tw(hd,1))+24),x=VW/2-w/2,y=112;r('rgba(20,14,30,.86)',x,y,w,34);r('#c0a8f0',x,y,3,34);text(hd,x+12,y+4,1,'#c0a8f0',null);text(s,x+12,y+15,tw(s,2)<w-20?2:1,'#ffffff',null)}
 else{const t=hd+' · '+s,w=Math.min(VW-40,tw(t,1)+16),x=VW/2-w/2,y=VH-18;r('rgba(20,14,30,.78)',x,y,w,14);r('#c0a8f0',x,y,2,14);text(t,x+8,y+2,1,'#e8e0f8',null)}}
/* in the yard, before the first trip: the gate */
function hudTutHome(){if(SV.tutDone||SV.stats.trips>0||state!=='home'||coop())return;const s='ERIN: THE GATE IS DOWN AT THE BOTTOM OF THE YARD. GO ON, HAVE A LOOK OUTSIDE.',w=Math.min(VW-20,tw(s,1)+24),x=VW/2-w/2,y=VH-(touchSeen?118:66);
 r('rgba(20,14,30,.86)',x,y,w,18);r('#c0a8f0',x,y,3,18);text(s,x+12,y+5,1,'#ffffff',null)}
/* hooks */
(()=>{const pi=pauseItems;pauseItems=function(){const L=pi();if(pauseFrom==='raid'&&tutOn()&&!L.includes('tut'))L.splice(L.length-1,0,'tut');return L}})();
(()=>{const pu=pauseUpdate;pauseUpdate=function(){const L=pauseItems();if(pressed('a')&&L[uiSel]==='tut'){SV.tutDone=1;svSave();state='raid';say('ERIN: Okay. You know what you are doing.',2.5,'#c0a8f0');return}pu()}})();
(()=>{const ex=extractNow;extractNow=function(){if(tutOn()&&TUT[SV.tut.i]&&TUT[SV.tut.i].id==='home'){SV.tutDone=1;setTimeout(()=>say('ERIN: You came home. That is the whole trick. Every trip, come home.',4,'#c0a8f0'),400)}return ex.apply(this,arguments)}})();
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='raid'&&!coop()){hx.setTransform(hudS,0,0,hudS,0,0);hudTut()}else if(state==='home'){hx.setTransform(hudS,0,0,hudS,0,0);hudTutHome()}}})();
