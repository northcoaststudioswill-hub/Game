/* =====================================================================
   OUTDOOR CAT — FIXES FROM THE BLIND PLAYTEST
   TRAFFIC   A car about to hit you gives a warning first: a horn, and a
             red ! over the cat with an arrow to the car. A car that hits
             you knocks you flying and hurts (about half your health) instead
             of killing you outright. Only with low health, or a fast car,
             is it a run-over.
   HOME      A HOME arrow always points at your own gate, with how far it is,
             as well as the nearest way home (a drain, a path).
   SCREEN    The first-trip tip moves to the top and shrinks after a few
             seconds, so it never covers prompts or the going-home bar.
             Messages wrap clear of the corner map. The end screen says
             what A does.
   PAD       Naming your cat with a controller: left/right on the name row
             picks a name; A still lets you type one.
   AT HOME   Louie keeps off the gate, and the gate wins when both are in
             reach. A talk that just ended doesn't open again until you
             step away.
   OUT THERE Neighbors stand still when you come close, and you can meow
             at them from a little further off. A cat stuck against
             something (a fence, the skid steer) for a moment slips free.
   ===================================================================== */
'use strict';
/* ---------------- traffic ---------------- */
(()=>{const ro=runOver;runOver=function(v){if(C.down||SV.mode==='cozy')return ro.apply(this,arguments);const mx=catStats().hp;
 if(C.hp<mx*.35||v.spd>(v.vmax||100)*.9&&C.hp<mx*.6)return ro.apply(this,arguments);
 RUN.shake=16;noise(.3,.5,300,'lowpass');snd(110,.25,60,'sawtooth',.05);const l=Math.hypot(C.x-v.x,C.y-v.y)||1;C.kx=(C.x-v.x)/l*280;C.ky=(C.y-v.y)/l*280;C.daze=1.1;C.inv=0;
 hurtCat(Math.round(mx*.45));C.inv=1.6;ftxt(C.x,C.y-8,'THUMP','#ffffff');say('HIT BY A CAR. THAT HURT. GET OFF THE ROAD.',2.6,'#ff8a7a')}})();
function carWarn(dt){if(!RUN||RUN.inside||C.down||C.up||!RUN.vehs)return;RUN.warn=null;let best=null,bt=1.4;
 for(const v of RUN.vehs){if(v.wreck||v.kind==='bike'||v.spd<12)continue;const dx=C.x-v.x,dy=C.y-v.y,along=dx*v.tx+dy*v.ty;if(along<0)continue;
  const side=Math.abs(dx*-v.ty+dy*v.tx),t=along/v.spd;if(side<(VK[v.kind].wid||22)/2+10&&t<bt){bt=t;best=v}}
 if(best){RUN.warn=best;if(!(best.honkT>RUN.t)){best.honkT=RUN.t+3;snd(330,.22,0,'square',.05);setTimeout(()=>snd(330,.18,0,'square',.05),260)}}}
(()=>{const lu=lootUpdate;lootUpdate=function(dt){lu(dt);eachCat(()=>{carWarn(dt);unstick(dt)})}})();
function hudWarn(){if(state!=='raid'||!RUN||!RUN.warn||C.down)return;
 const p=project(C.x,24,C.y);if(!p)return;const v=RUN.warn,a=Math.atan2(v.y-C.y,v.x-C.x),pulse=((time*8)|0)%2;
 hx.fillStyle=pulse?'#ff3030':'#ffd94d';hx.strokeStyle='#120a18';hx.lineWidth=3;hx.font=FONT(FSZ[3]);hx.textAlign='center';hx.textBaseline='bottom';hx.strokeText('!',p.x,p.y-4);hx.fillText('!',p.x,p.y-4);
 hx.save();hx.translate(p.x+Math.cos(a)*30,p.y+10+Math.sin(a)*30);hx.rotate(a);hx.beginPath();hx.moveTo(10,0);hx.lineTo(-6,-7);hx.lineTo(-6,7);hx.closePath();hx.stroke();hx.fill();hx.restore()}
(()=>{const dh=drawHud;drawHud=function(){dh();if(coop())return;hx.setTransform(hudS,0,0,hudS,0,0);hudWarn()}})();
/* ---------------- the HOME arrow (together: to your own porch) ---------------- */
function hudHomeArrow(){if(state!=='raid'||!RUN||RUN.inside||RUN.M!==CITY||C.down)return;
 const H=coop()&&C.homeX!==undefined?{x:C.homeX,y:C.homeY}:CITY.home,d=Math.hypot(H.x-C.x,H.y-C.y);if(d<60)return;const p=project(H.x,4,H.y);if(p&&p.x>30&&p.x<VW-30&&p.y>30&&p.y<VH-30){ctext('HOME',p.y-24,1,'#30c8b0','#120a18',p.x);return}
 const a=Math.atan2(H.y-C.y,H.x-C.x),rx=VW*.36,ry=VH*.34,ax=VW/2+Math.cos(a)*rx,ay=clamp(VH/2+Math.sin(a)*ry,74,VH-60);
 hx.save();hx.translate(ax,ay);hx.rotate(a);hx.fillStyle='#30c8b0';hx.strokeStyle='#120a18';hx.lineWidth=2;hx.beginPath();hx.moveTo(11,0);hx.lineTo(-6,-8);hx.lineTo(-2,0);hx.lineTo(-6,8);hx.closePath();hx.stroke();hx.fill();hx.restore();
 ctext('HOME '+Math.round(d/MU)+'m',clamp(ay+11,14,VH-20),1,'#30c8b0','#120a18',clamp(ax,44,VW-44))}
(()=>{const dh=drawHud;drawHud=function(){dh();if(coop())return;hx.setTransform(hudS,0,0,hudS,0,0);hudHomeArrow()}})();
/* ---------------- the screen ---------------- */
hudTut=function(){if(!tutOn()||state!=='raid')return;const T=TUT[SV.tut.i];if(!T)return;if(RUN.tutAt!==SV.tut.i){RUN.tutAt=SV.tut.i;RUN.tutT0=time}
 const big=time-RUN.tutT0<6,s=T.hint(),hd='TIP '+(SV.tut.i+1)+'/'+TUT.length+': '+T.n;
 if(big){const w=Math.min(VW-280,Math.max(tw(s,2),tw(hd,1))+24),x=VW/2-w/2,y=112;r('rgba(20,14,30,.86)',x,y,w,34);r('#c0a8f0',x,y,3,34);text(hd,x+12,y+4,1,'#c0a8f0',null);text(s,x+12,y+15,tw(s,2)<w-20?2:1,'#ffffff',null)}
 else{const t=hd+' · '+s,w=Math.min(VW-40,tw(t,1)+16),x=VW/2-w/2,y=VH-18;r('rgba(20,14,30,.78)',x,y,w,14);r('#c0a8f0',x,y,2,14);text(t,x+8,y+2,1,'#e8e0f8',null)}};
(()=>{const bn0=banner;banner=function(msg,y,col){if(state==='raid'&&y<120){const WW=Math.max(VW*.72,VW-(touchSeen?170:280)),L=wrapPx(msg,WW,1).slice(0,3);if(L.length>1||tw(msg,2)>WW){const w=Math.max(...L.map(l=>tw(l,1)))+20,x=VW/2-w/2;r('rgba(12,8,20,.82)',x,y-3,w,L.length*12+6);L.forEach((l,i)=>ctext(l,y+i*12,1,col||'#ffffff',null));return}}return bn0.apply(this,arguments)}})();
/* ---------------- naming with a pad ---------------- */
(()=>{const cu=catUpdate;catUpdate=function(dt){if(uiSel===0&&CT&&(pressed('left')||pressed('right'))){const i=CATNAMES.indexOf((CT.name||'').toUpperCase()),d=pressed('left')?-1:1;CT.name=CATNAMES[(i+d+CATNAMES.length)%CATNAMES.length];if(NB)NB.value=CT.name;snd(520,.04);return}return cu.apply(this,arguments)}})();
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='cat'&&uiSel===0){hx.setTransform(hudS,0,0,hudS,0,0);{const tall=VH>VW*.9,W0=tall?VW-16:Math.min(250,VW*.62);ctext(touchSeen?'TAP THE NAME TO TYPE ONE':'LEFT / RIGHT: PICK A NAME  ·  '+bn('a')+': TYPE ONE',tall?Math.round(VH*.4)-14:VH-22,1,'#ffd94d','#120a18',tall?VW/2:(VW-W0-10)/2)}}}})();
/* ---------------- at home ---------------- */
(()=>{const hu=homeUpdate;homeUpdate=function(dt){const r0=hu.apply(this,arguments);if(typeof LOU!=='undefined'){const g=HOMEPT.gate;if(Math.abs(LOU.tx-g.x)<40&&LOU.ty>196)LOU.ty=186;if(Math.hypot(LOU.x-g.x,LOU.y-g.y)<30){LOU.tx=g.x+(LOU.x<g.x?-60:60);LOU.ty=190}}
 if(talkCool&&Math.hypot(C.x-talkCool.x,C.y-talkCool.y)>28)talkCool=null;return r0}})();
(()=>{const ht=homeTargets;homeTargets=function(){let L=ht();const g=HOMEPT.gate;if(Math.hypot(C.x-g.x,C.y-g.y)<18)L=L.filter(t=>t.k!=='npc'||t.who!=='LOUIE');if(talkCool)L=L.filter(t=>!(t.k==='npc'&&t.who===talkCool.who));return L}})();
let talkCool=null;
(()=>{const ts=talkStart;talkStart=function(who){const r0=ts.apply(this,arguments);talkCool={who,x:C.x,y:C.y};return r0}})();
/* ---------------- out there ---------------- */
(()=>{const nu=nbUpdate;nbUpdate=function(dt){const keep=(RUN.npcs||[]).filter(n=>!n.hidden&&Math.hypot(n.x-C.x,n.y-C.y)<70).map(n=>[n,n.x,n.y]);nu(dt);for(const[n,x,y]of keep){if(Math.hypot(n.x-C.x,n.y-C.y)<70){n.x=x;n.y=y;n.yaw=Math.atan2(C.x-n.x,C.y-n.y)}}}})();
(()=>{const nt=nearThing;nearThing=function(){const r0=nt.apply(this,arguments);if(r0||!RUN||RUN.inside)return r0;let b=null,bd=42;for(const n of RUN.npcs||[]){if(n.hidden)continue;const d=Math.hypot(n.x-C.x,n.y-C.y);if(d<bd){bd=d;b=n}}if(!b)return null;
 const s=nbS(b.id),q=nbQ(b.id);return{k:'npc',nb:b,n:(q&&s.given&&nbReady(b.id)?'GIVE TO ':'MEOW AT ')+b.B.n}}})();
function unstick(dt){if(C.down||RUN.search||RUN.inside)return;const push=Math.abs(IN.mx||0)+Math.abs(IN.my||0)>.5;const u=RUN.stk||(RUN.stk={x:C.x,y:C.y,t:0});
 if(!push){u.t=0;u.x=C.x;u.y=C.y;return}if(Math.hypot(C.x-u.x,C.y-u.y)>3){u.t=0;u.x=C.x;u.y=C.y;return}u.t+=dt;
 if(u.t<(C.up?2.2:1.3))return;u.t=0;const M=RUN.M;if(!M.walk)return;const G=M.wG;let best=null,bd=1e9;const c0=(C.x/G)|0,r0=(C.y/G)|0;
 for(let r=-6;r<=6;r++)for(let c=-6;c<=6;c++){const cc=c0+c,rr=r0+r;if(cc<0||rr<0||cc>=M.wcw||rr>=M.wch||!M.walk[rr*M.wcw+cc])continue;const x=cc*G+G/2,y=rr*G+G/2;if(mapBlocked(M,x,y,6))continue;const d=Math.hypot(x-C.x,y-C.y);if(d>4&&d<bd){bd=d;best=[x,y]}}
 if(best){C.up=null;C.z=0;C.x=best[0];C.y=best[1];u.x=C.x;u.y=C.y;ftxt(C.x,C.y,'WRIGGLE','#ffffff')}}

/* only the front of a car hits you: brushed by its side (or one sliding sideways on snow) just shoves you out of the way */
(()=>{const vh=vehicleHit;vehicleHit=function(v,q){if(v.kind!=='bike'&&q&&(q[0]<v.len/2-9||v.spd<6)){const sg=Math.sign(q[1])||1;C.kx=-v.ty*sg*140;C.ky=v.tx*sg*140;C.inv=Math.max(C.inv,.5);
  if(!(RUN.shoveT>RUN.t)){RUN.shoveT=RUN.t+1;ftxt(C.x,C.y-6,'WHOOSH','#ffffff');snd(160,.12,90,'sawtooth',.03)}return}return vh.apply(this,arguments)}})();
/* phones: a smaller corner map clear of the buttons, a smaller HUD in portrait, ready moves not shown twice */
function touchLayout(){if(!touchSeen)return;if(portrait&&VW<400){VW=400;VH=VW/RN.asp;hudS=hudCv.height/VH}}
window.addEventListener('resize',()=>touchLayout());window.addEventListener('orientationchange',()=>setTimeout(touchLayout,160));
(()=>{const dh=drawHud;let was=null;drawHud=function(){if(touchSeen&&was!==portrait+':'+innerWidth){was=portrait+':'+innerWidth;touchLayout()}return dh.apply(this,arguments)}})();
