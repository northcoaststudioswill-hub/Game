/* THE LAST SPROUT. A buddy that has just been filled with light holds its breath, then the dark bursts off it, it hops for joy, and it runs to you
   as light. One of the big ones first shrinks, in four pops, to the size it really is. Nothing else stops: you walk, aim and throw all the way through.
   G.joins.start(w,{unseen,first}) once, then G.joins.step(w,dt) every frame until it says true: the buddy has gone to you, and wild.js adds it. */
import {THREE,clamp,damp,angDiff,dist2} from '../core/kit.js';import {TYPES} from '../core/data.js';
const BREATH=.4,SWEEP=.6,CHEER=.9,RUN=1.24,RUN1=2.42,FLIGHT=.36,SHRINK=1.7,NOW={now:true};
export function createJoins(G,S){const live=[],v=new THREE.Vector3(),tint=new THREE.Color(),GOLD=new THREE.Color('#ffe9a8');let flashAt=-9;
 const fx=(n,a,b,c)=>{const f=G.fx&&G.fx[n];return f?f(a,b,c):null},snd=(n,p)=>G.audio.play&&G.audio.play(n,{pos:p});
 const colour=w=>'#'+tint.set(TYPES[(w.types||[5])[0]].l).lerp(GOLD,.55).getHexString(),mid=(w,k=.5)=>v.set(w.pos.x,w.pos.y+(w.height||1)*k,w.pos.z);
 const dark=(w,k)=>w.model.setDark(k,NOW);
 /* near stillness: its own clip if it has one, else its clock all but stops */
 function still(j,w){const m=w.model;j.hush=m.play('hush')>0;if(j.hush)return;m.play('notice');const up=m.update;j.up=up;m.update=dt=>up(j.t<.13?dt:dt*.04)}
 const go=(j,w)=>{if(j.up){w.model.update=j.up;j.up=null}};
 function start(w,o={}){if(!w||w.join)return;const j=w.join={t:0,first:!!o.first,unseen:!!o.unseen,d0:w.model.dark??Math.max(0,1-(w.light||0)),col:colour(w),burst:0,cheer:0,run:0,hop:0,hx:0,hz:0,gone:false,
   /* big: how small it ends up, and what it measured before */big:w.big?w.model.height:0,to:1,sz:1,pops:0};if(j.big){j.to=(G.DATA.sp(w.sp).h||1.8)/j.big;j.r0=w.radius;j.s0=w.model.root.scale.y||1}live.push(w);w.speed=0;w.sign=null;still(j,w);snd('breath',w.pos);
  /* the sprout that did it holds on, low and golden, on the side you can see */
  const s=w.lastSprout;j.s=null;if(s&&s.state==='stick'&&s.hug===w){j.s=s;s.glow=1;s.off.set(angDiff(w.yaw,Math.atan2(G.player.pos.x-w.pos.x,G.player.pos.z-w.pos.z))+.35,.08,.98);s.model.setGlow(1);s.model.play('hug')}w.lastSprout=null}
 function burst(j,w){j.burst=1;go(j,w);const n=live.length,k=1/Math.max(1,n),h=w.height||1,near=G.camera.position.distanceToSquared(w.pos);snd('burst',w.pos);
  fx('column',w.pos,{color:j.col,h:j.big?24:12,t:j.big?1.5:.95,r:.95+(w.radius||.5)*.9,k:n>2?.7:1});mid(w);fx('burst','light',v,{n:Math.max(6,Math.round(30*k)),color:'#ffe9a0',size:.9+h*.35});fx('burst','star',v,{n:Math.max(3,Math.round(12*k)),color:'#fff0b0'});
  if(n<3){mid(w,.9);fx('burst','petal',v,{n:Math.round(8*k)})}fx('ring',w.pos,{color:'#fff0b4',r:4.5,t:.7});w.model.flash&&w.model.flash('#fff2c4',1.1);
  /* one soft flash for however many burst together, and only when it is close */
  if(G.time-flashAt>.7&&near<900){flashAt=G.time;fx('flash','#ffe9b0',.32,.2*clamp(1.2-near/900,.3,1))}
  const s=j.s;if(s&&s.hug===w){s.t=99;s.hug=null}j.s=null}
 function cheer(j,w){j.cheer=1;const a=G.audio;if(a.voice)a.voice(w.sp,'join',{pos:w.pos});else snd('calm',w.pos);w.model.play('happy');mid(w,1.05);fx('burst','heart',v,{n:live.length>2?2:5,size:.75});const p=G.player.pos,d=dist2(p,w.pos),k=clamp(d-2,0,1);j.hx=(p.x-w.pos.x)/(d||1)*k;j.hz=(p.z-w.pos.z)/(d||1)*k;j.hop=.001;j.y0=w.pos.y;w.free=true}
 /* it runs to wherever you are now, as three strands of its own light */
 function run(j,w){j.run=.001;const p=G.player,d=Math.max(1,p.pos.distanceTo(w.pos)),col=TYPES[(w.types||[5])[0]].l,n=live.length>2?1:3;for(let i=0;i<n;i++){mid(w,.3+i*.25);fx('projectile',{from:v.clone(),target:p,speed:d/(FLIGHT-.04*i),color:i?'#ffe9a8':col,kind:'light',size:i?.7:1.15,arc:.5+i*.45+d*.03,wobble:.22*(i+1),quiet:true,onHit:i?null:q=>{snd('join',q);fx('ring',p.pos,{color:col,r:1.7,t:.45});fx('burst','light',q,{n:9,color:'#ffe9a0',size:.7})}})}mid(w);fx('burst','light',v,{n:live.length>2?5:12,color:col,size:.8})}
 /* four pops, each a size smaller, like a balloon that has thought better of it */
 function shrink(j,w,t){const q=clamp((t-1.35)/SHRINK,0,1),n=Math.min(4,Math.floor(q*4.001)),f=clamp(q*4-n,0,1),at=i=>1+(j.to-1)*Math.min(1,i/4);if(n>j.pops||q>=1&&j.pops<4){j.pops=Math.min(4,n);snd(j.pops>3?'pluck':'bounce',w.pos);mid(w,.5);fx('burst','light',v,{n:8,color:'#fff0b0',size:1.5-j.pops*.2});fx('ring',w.pos,{color:j.col,r:3.6-j.pops*.6,t:.35})}
  const s0=at(j.pops),s=j.sz=j.pops>=4?at(4):s0+(at(j.pops+1)-s0)*Math.pow(f,5)*.5+Math.sin(f*9)*(1-f)*.05*(j.pops?1:0),y=1+Math.sin(f*11)*(1-f)*(1-f)*.16;w.model.root.scale.set(j.s0*s/Math.sqrt(y),j.s0*s*y,j.s0*s/Math.sqrt(y));w.height=j.big*s;w.radius=j.r0*s}
 function end(j,w){go(j,w);w.free=false;w.join=null;const i=live.indexOf(w);if(i>=0)live.splice(i,1);return true}
 function step(w,dt){if(!w.join)start(w);const j=w.join,p=G.player.pos,t=j.t+=dt,go1=(j.first?RUN1:RUN)+(j.big?SHRINK:0);w.speed=0;
  if(t<BREATH){/* the dark draws together for one last time */dark(w,damp(j.d0,Math.max(j.d0,.94),7,t));return false}
  if(!j.burst)burst(j,w);
  /* the light climbs from its feet to its ears. The last bit is left to the model, so the bright edge and its sparks run up too */
  const k=1-clamp((t-BREATH)/SWEEP,0,1);if(!j.clear){dark(w,Math.max(.002,k*k*.35+k*.65));w.model.setDark(Math.max(0,k-.2));if(k<=0)j.clear=1}
  w.yaw+=angDiff(w.yaw,Math.atan2(p.x-w.pos.x,p.z-w.pos.z))*(1-Math.exp(-9*dt));
  if(t>=CHEER&&!j.cheer)cheer(j,w);
  if(j.hop>0){const a=j.hop;j.hop=Math.min(1,a+dt/.34);w.pos.x+=j.hx*(j.hop-a);w.pos.z+=j.hz*(j.hop-a);const g=G.world.groundAt(w.pos.x,w.pos.z,w.pos.y+1);j.y0=damp(j.y0,g,16,dt);w.pos.y=j.y0+Math.sin(j.hop*Math.PI)*.42*Math.min(1.4,w.height||1);if(j.hop>=1){j.hop=0;w.free=false;fx('burst','dust',w.pos,{n:5,size:.6})}}
  if(j.big&&t>1.35&&!j.run)shrink(j,w,t);
  if(j.first&&t>(j.big?1.55+SHRINK:1.55)&&!j.swirl){j.swirl=1;fx('swirl',w.model.root,{color:j.col,r:(w.radius||.5)*1.5,h:(w.height||1)*1.7,t:.8,w:.07})}
  if(t>=go1){if(!j.run)run(j,w);const q=Math.min(1,(t-go1)/.24);w.model.flash&&w.model.flash('#fff0b8',.5+.6*q);const e=(1-q*q)*j.sz;w.model.root.scale.set(Math.max(.02,e*(1-.35*q)),Math.max(.02,e*(1+.7*q*(1-q)*2)),Math.max(.02,e*(1-.35*q)))}
  return t>=go1+FLIGHT?end(j,w):false}
 const drop=()=>{for(const w of live){go(w.join,w);w.join=null}live.length=0};G.on('newgame',drop);G.on('loaded',drop);
 return{start,step,has:w=>!!(w&&w.join),live,get busy(){return live.length}}}
