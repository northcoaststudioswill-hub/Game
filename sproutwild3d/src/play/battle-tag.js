/* TAG IN: another buddy takes over from the lead. The faces on the screen, Q and RB all come through here.
   In a fight the lead goes back as light, the other one is thrown in from Will's hand, lands beside the foe and strikes once with what hurts that foe most. Then it is the lead.
   Out of a fight it only comes and walks with you.
   G.battle.tag(i) i = place in the party -> true if it goes. G.battle.tagRest(i) 0 ready .. 1 just left (both waits in one, for the ring round a face). G.battle.tagNext() -> who Q would call, or -1.
   Event tag{buddy, blow}: blow = the id of the move it lands with, or null. */
import {TYPES,MOVES,sp,effect} from '../core/data.js';import {inside} from './battle-tele.js';
/* rest: the one that left. gap: between any two. fly: from hand to foe. safe: after it lands. near: metres to the foe's skin. mul, more: the right kind on an OPEN foe */
export const TAG={rest:12,gap:2.5,fly:.35,safe:.6,near:1.2,mul:1.5,more:.6};
/* round the foe, 0 = between it and Will. Left first: the buttons are on the right. SIDE: when Will stands right at it */
const SPOTS=[-.6,.6,-1,1,-.2,.2,-1.6,1.6,-2.3,2.3,3.1],SIDE=[-1.5,1.5,-1.9,1.9,-1.1,1.1,-2.4,2.4,3.1,-.7,.7],clamp=(v,a,b)=>v<a?a:v>b?b:v;
export function createTag(G,C,B){const P=G.player,A=C.buddy,rests={},to={x:0,y:0,z:0};let gap=0,warmT=1;const list=()=>G.party.list,at=()=>list().indexOf(G.party.lead);
 const down=()=>{const l=G.party.lead;return!l||l.hp<=0},can=i=>{const b=list()[i];return!!b&&b.hp>0&&i!==at()};
 /* a scene has the camera, or Will is down: no */
 const free=()=>G.playing&&!P.bonded&&!P.frozen&&!P.dead&&P.hp>0;
 const T={TAG,
  rest(i){const b=list()[i];if(!C.active||!b||down()||i===at())return 0;const r=rests[b.uid]||0;return r>gap?r/TAG.rest:gap/TAG.gap},
  next(){const L=list(),n=L.length,a=at();if(P.bonded||n<2)return-1;for(let k=1;k<n;k++){const j=(a+k)%n;if(can(j)&&(!C.active||down()||!(rests[L[j].uid]>0)))return j}return-1},
  tag(i){if(!free()||!can(i))return false;const b=list()[i],old=G.party.lead;if(!C.active){if(gap>TAG.gap-.35)return false;gap=TAG.gap;A.whole();G.party.setLead(i);C.snd('dash',P.pos,.5);G.emit('tag',{buddy:b,blow:null});return true}
   if(T.rest(i)>0){C.snd('deny');return false}if(old&&old.hp>0)rests[old.uid]=TAG.rest;delete rests[b.uid];gap=TAG.gap;enter(i,b);return true},
  update(dt){gap=Math.max(0,gap-dt);for(const k in rests)if((rests[k]-=dt)<=0)delete rests[k];
   const I=G.input;if(I.pressed('swap')&&free()){I.eat('swap');const j=T.next();if(j>=0)T.tag(j);else if(list().length>1){C.snd('deny');if(!list().some((b,i)=>can(i)))C.toast('Nobody else can stand right now.')}}
   /* sculpt the others while nothing happens, so that the first tag never stutters */
   if(!C.active&&(warmT-=dt)<=0){warmT=1.5;for(const b of list())if(!warm[b.sp]){warm[b.sp]=1;try{G.creatures.warm([b.sp])}catch(e){}break}}},
  reset(){for(const k in rests)delete rests[k];gap=0}};const warm={};
 /* the move that hurts this foe most */
 const best=(b,w)=>{let id=null,v=0;for(const m of G.party.moves(b)){const p=MOVES[m].p*effect(MOVES[m].t,types(w));if(p>v){v=p;id=m}}return id},types=w=>w.types||(sp(w.sp)||{t:[]}).t;
 /* a clear dry place beside the foe, on Will's side of it so that you see it, and not in the middle of a blow that is coming down */
 function land(w,r){const W=G.world,D=W.dome&&W.dome.standing?W.dome:null,a0=Math.atan2(P.pos.x-w.pos.x,P.pos.z-w.pos.z),d=C.rad(w)+r+TAG.near,ar=w.arena;let ok=0;
  for(const o of Math.hypot(P.pos.x-w.pos.x,P.pos.z-w.pos.z)<d+2?SIDE:SPOTS){const x=w.pos.x+Math.sin(a0+o)*d,z=w.pos.z+Math.cos(a0+o)*d,y=C.ground(x,z,w.pos.y+1);if(ar&&Math.hypot(x-ar.x,z-ar.z)>ar.r-1.5||W.free&&!W.free(x,z,r*.7)||Math.abs(y-(ar?C.h(x,z):w.pos.y))>2.2||Math.hypot(x-P.pos.x,z-P.pos.z)<.9)continue;
   if(D&&(D.wall(x,z,y,r)||D.inside(x,z)!==D.inside(P.pos.x,P.pos.z)))continue;const hot=C.T.live.some(s=>!s.done&&s.side==='them'&&inside(s,x,z,r*.4));if(!ok||!hot){to.x=x;to.y=y;to.z=z;ok=1}if(!hot)break}return!!ok}
 function enter(i,b){const w=C.target();if(w){const o=w.boss;/* light only, or already sitting: come in, but do not hit */const hit=!B.shielded(w)&&!(w.down>0)&&!(o?o.busyScene||w.phase!==2:w.hp<=w.maxHp*.15);let id=hit?best(b,w):null;const duo=!!id&&w.stagger>0&&effect(MOVES[id].t,types(w))>1.2;
   if(duo){if(o)o.more=(o.more||0)+TAG.more;else{w.stagger+=TAG.more;w.staggerMax=Math.max(w.staggerMax||0,w.stagger)}}
   go(i,b,w,id,duo)}else go(i,b,null,null,false)}
 function go(i,b,w,id,duo){A.whole();A.away();C.dropQueue();G.party.setLead(i);A.come(b,true);const r=A.radius;if(!w||!land(w,r)){to.x=A.pos.x;to.y=A.pos.y;to.z=A.pos.z}
  const x0=P.pos.x+Math.sin(P.yaw+.5)*.4,y0=P.pos.y+1.3,z0=P.pos.z+Math.cos(P.yaw+.5)*.4,x1=to.x,y1=to.y,z1=to.z,c=TYPES[(sp(b.sp)||{t:[5]}).t[0]];
  A.pos.set(x0,y0,z0);A.yaw=Math.atan2(x1-x0,z1-z0);A.inv=TAG.fly+TAG.safe;A.invCmd=false;A.entry={k:0,sq:0};
  if(P.model&&P.model.play)P.model.play('throw');C.snd('throw',P.pos);C.snd('dash',P.pos,.7);C.fx('burst','light',C.v(x0,y0,z0),{color:c.l,n:10,size:.7});C.fx('ring',C.v(x1,y1+.12,z1),{color:c.l,r:r+1.1,t:TAG.fly+.05});
  const t=C.run(fly(b,w,id,duo,x0,y0,z0,x1,y1,z1,c,r),A);t.tag=true;A.busy=t;G.emit('tag',{buddy:b,blow:id})}
 function*fly(b,w,id,duo,x0,y0,z0,x1,y1,z1,c,r){const E=A.entry,d=Math.hypot(x1-x0,z1-z0),up=clamp(.5+d*.11,.8,2.4),tr=C.fx('trail',A.pos,{color:c.l,w:.17,t:.26});A.play('become');
  try{let k=0;while(k<1){k=Math.min(1,k+(yield 0)/TAG.fly);E.k=k;A.pos.set(x0+(x1-x0)*k,y0+(y1-y0)*k+Math.sin(k*Math.PI)*up,z0+(z1-z0)*k);const m=A.model;if(m&&m.flash)m.flash(c.l,1-k*.75)}}finally{if(tr&&tr.stop)tr.stop();if(A.entry===E)A.entry=null}
  /* down it comes */
  A.pos.set(x1,y1,z1);A.squash=1;const H=A.height;C.fx('ring',C.v(x1,y1+.1,z1),{color:c.l,r:r+2.4,t:.4});C.fx('burst','dust',C.v(x1,y1+.12,z1),{n:8,size:.7});C.fx('burst','star',C.v(x1,y1+H*.5,z1),{color:c.l,n:12,size:.7});C.fx('shake',.3);C.snd('thud',A.pos);C.snd('sendout',A.pos);try{G.audio.voice&&G.audio.voice(b.sp,'happy',{pos:A.pos})}catch(e){}
  if(!w||!C.ok(w))return;A.yaw=C.M.aim(A,w);if(!id)return;const m=MOVES[id];
  if(duo){C.fx('column',C.v(w.pos.x,w.pos.y,w.pos.z),{color:'#ffe070',h:7,t:.6,r:C.rad(w)+.4});C.fx('number',C.v(w.pos.x,w.pos.y+(w.height||1)+2.1,w.pos.z),'DOUBLE TEAMED!','#ffd040')}
  yield*C.M.cast(A,w,id,false,{tag:1,p:m.p*(duo?TAG.mul:1)})}
 return T}
