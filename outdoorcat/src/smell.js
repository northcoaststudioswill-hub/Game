/* =====================================================================
   OUTDOOR CAT — SMELL VISION
   Hold SNIFF (C, the pad's X, the SNIFF button on a phone) and the world
   goes dim while scents show as mist: a tap still lays a snare if you
   have learned how. You move at half speed while you sniff.
     GREEN   prey: mice, rats, squirrels, and the trails they just left
     RED     danger: dogs, coyotes, the officer with the net, the van
     GOLD    something buried, rising out of the ground (sniff near it
             and the mound shows up)
     PINK    lost things: quest items, the lost and found board's
     ORANGE  Louie, when he is out: his whole trail
   Scents linger where something has been, so a trail tells you which
   way it went.
   ===================================================================== */
'use strict';
const SMELL={prey:['#a8f080',1],danger:['#ff5a4a',1],buried:['#ffd94d',1],lost:['#f070a8',1],louie:['#f0a050',1]};
const PREYK={mouse:1,rat:1,squirrel:1,bigrat:1},DANGK={dog:1,coyote:1,king:1,tom:1};
/* the button: a tap is the snare (if learned), a hold is the nose */
function smellTick(dt){const held=!!IN.sp&&!C.down&&!C.up;if(IN.psp){C.spT=0}if(IN.sp)C.spT=(C.spT||0)+dt;
 if(!IN.sp&&C.spT>0){if(C.spT<.28)layTrap();C.spT=0}C.sniff=held&&C.spT>=.28&&!RUN.inside;
 if(C.sniff&&!SV.sniffTold){SV.sniffTold=1;say('SNIFFING. GREEN IS PREY, RED IS DANGER, GOLD IS BURIED, PINK IS LOST.',4,'#c8a8f8')}
 /* sniffing near something buried brings it up */
 if(C.sniff)for(const d of RUN.digs||[]){if(!d.found&&Math.hypot(d.x-C.x,d.y-C.y)<180){d.found=true;ftxt(d.x,d.y,'SNIFF... SOMETHING BURIED','#ffd94d')}}
 /* trails: where things have just been */
 RUN.scT=(RUN.scT||0)-dt;if(RUN.scT<=0){RUN.scT=.35;for(const e of RUN.foes){if(e.dead||!(PREYK[e.kind]||DANGK[e.kind]))continue;const T=e.trail||(e.trail=[]);const l=T[T.length-1];if(!l||Math.hypot(l[0]-e.x,l[1]-e.y)>6){T.push([e.x,e.y,RUN.t]);if(T.length>14)T.shift()}}}}
/* slower while the nose is down */
(()=>{const ms=moveCat;moveCat=function(M,dt,sp){return ms(M,dt,C.sniff?sp*.5:sp)}})();
function scentPuff(x,y,c,a,s,h){sprite(x+Math.sin(time*1.3+x)*2,(h||4)+Math.sin(time*2+y)*1.5,y,s||10,hex(c),a,true)}
function drawSmell(){if(!RUN||!anyCatSniff()||RUN.inside)return;const t=RUN.t,lv=(x,y)=>Math.hypot(x-C.x,y-C.y)<520;
 for(const e of RUN.foes){if(e.dead)continue;const k=PREYK[e.kind]?'prey':DANGK[e.kind]?'danger':null;if(!k||!lv(e.x,e.y))continue;const c=SMELL[k][0];
  scentPuff(e.x,e.y,c,.55,14,6);for(const p of e.trail||[]){const age=t-p[2];if(age>5)continue;scentPuff(p[0],p[1],c,.4*(1-age/5),9,3)}}
 for(const p of RUN.peds||[]){if(p.gone)continue;if(p.type==='catcher'&&lv(p.x,p.y))scentPuff(p.x,p.y,SMELL.danger[0],.6,18,8);if(p.dog&&lv(p.dog.x,p.dog.y))scentPuff(p.dog.x,p.dog.y,SMELL.danger[0],.5,12,5)}
 for(const v of RUN.vehs||[])if(v.kind==='van'&&lv(v.x,v.y))scentPuff(v.x,v.y,SMELL.danger[0],.5,30,10);
 for(const d of RUN.digs||[]){if(RUN.looted[d.id]||!lv(d.x,d.y))continue;for(let k=0;k<4;k++){const u=((time*.5+k/4)%1);sprite(d.x+Math.sin(k*2+time)*3,2+u*30,d.y,6+u*6,hex(SMELL.buried[0]),.6*(1-u),true)}}
 for(const q of RUN.drops||[]){if(!q.q||!lv(q.x,q.y))continue;for(let k=0;k<3;k++){const u=((time*.6+k/3)%1);sprite(q.x,2+u*24,q.y,5+u*5,hex(SMELL.lost[0]),.6*(1-u),true)}}
 const L=RUN.lou;if(L&&L.st!=='home'&&L.st!=='gone'){for(const p of L.prints)if(p.t>0&&lv(p.x,p.y))scentPuff(p.x,p.y,SMELL.louie[0],.45*Math.min(1,p.t/20),9,3);if(lv(L.x,L.y))scentPuff(L.x,L.y,SMELL.louie[0],.6,16,8)}}
const anyCatSniff=()=>coop()?PARTY.some(p=>!p.out&&p.c.sniff):!!C.sniff;
/* the world goes dim around the scents */
function hudSmell(){if(!RUN||!C.sniff||state!=='raid'||!touchSeen)return;text('SNIFFING',VW/2,VH-(touchSeen?150:80),1,'#c8a8f8','#120a18','center')}
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='raid'&&!coop()){hx.setTransform(hudS,0,0,hudS,0,0);hudSmell()}}})();
/* the world goes dim and violet around the scents (the scents glow, so they stay bright) */
(()=>{const sk=skyNow;skyNow=function(){const S=sk();if(!RUN||!anyCatSniff()||RUN.inside)return S;return[S[0],hex(S[1]).map(v=>v*.4),hex(S[2]).map((v,i)=>v*.5+(i===2?.08:0)),mix3(S[3],'#1a0e2a',.6)]}})();
