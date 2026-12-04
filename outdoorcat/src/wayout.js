/* =====================================================================
   OUTDOOR CAT — THE WAY OUT
   At home, in the house and in the den, a cat who has been poking about for a while
   (fifteen seconds without leaving) gets the way out shown: a soft ring on the gate or
   the door, and an arrow at the edge of the screen when it is off screen. It goes
   away once the cat is near it, and starts over every time you come in.
   ===================================================================== */
'use strict';
const WAYOUT={t:0,st:null,wait:15};
function wayTarget(){if(state==='home')return{x:HOMEPT.gate.x,y:HOMEPT.gate.y,n:'THE GATE: OUT ON A TRIP',r:18};
 if(state==='house')return{x:HPT.door.x,y:HPT.door.y,n:'OUT TO THE YARD',r:18};
 if(state==='denin')return{x:DIN.door.x,y:DIN.door.y,n:'OUT TO THE YARD',r:16};
 if(state==='shedin')return{x:SHD.door.x,y:SHD.door.y-6,n:'OUT TO THE YARD',r:14};return null}
/* shown: been here long enough, not standing on it already, nobody talking */
function wayOn(){const t=wayTarget();if(!t||WAYOUT.t<WAYOUT.wait||coop())return null;if(Math.hypot(C.x-t.x,C.y-t.y)<t.r+14)return null;return t}
(()=>{const gu=gameUpdate;gameUpdate=function(dt){const r=gu.apply(this,arguments);
 if(state!==WAYOUT.st){/* menus opened from the yard (the stash, the tree) keep the clock; going somewhere new resets it */
  if(state==='home'||state==='house'||state==='denin'||state==='shedin'){if(!(WAYOUT.st&&/^(tree|stash|decor|talk|place|pause|map|dendeco|denplace|tinker)$/.test(WAYOUT.st)&&WAYOUT.at===state))WAYOUT.t=0;WAYOUT.at=state}
  WAYOUT.st=state}
 if(state==='home'||state==='house'||state==='denin'||state==='shedin')WAYOUT.t+=dt;return r}})();
(()=>{const fe=frameEnd;frameEnd=function(){const t=wayOn();if(t)ringAt(t.x,t.y,t.r,'#a8f080',.35+.25*Math.sin(time*4),true);return fe.apply(this,arguments)}})();
(()=>{const dh=drawHud;drawHud=function(){const r=dh.apply(this,arguments);const t=wayOn();if(!t)return r;
 hx.setTransform(hudS,0,0,hudS,0,0);let p=null;try{p=project(t.x,4,t.y)}catch(e){}
 if(p&&p.x>20&&p.x<VW-20&&p.y>20&&p.y<VH-20)return r;   /* in view: the ring says it */
 const a=Math.atan2(t.y-C.y,t.x-C.x),ax=VW/2+Math.cos(a)*VW*.36,ay=VH/2+Math.sin(a)*VH*.34;
 hx.save();hx.translate(ax,ay);hx.rotate(a);hx.fillStyle='#a8f080';hx.strokeStyle='#120a18';hx.lineWidth=2;hx.beginPath();hx.moveTo(9,0);hx.lineTo(-5,-6);hx.lineTo(-5,6);hx.closePath();hx.stroke();hx.fill();hx.restore();
 /* the name on the side away from the prompt banner at the bottom */
 ctext(t.n,ay>VH*.6?ay-20:ay+9,1,'#a8f080','#120a18',clamp(ax,60,VW-60));return r}})();
