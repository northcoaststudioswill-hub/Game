/* G.player: how Will moves. Parts: player-camera.js (follow camera), player-aim.js (throwing, lock-on), player-bond.js (being the buddy).
   Extra to the contract: P.ability {label} and P.abilityReady 0..1 while bonded, P.bondEnergy 0..1, P.glow (light radius while a GLOW buddy), P.diving,
   P.radius, P.bodyHeight, P.dead, P.dodging, P.resetCam() puts the camera behind you, P.bondModel (the 3D body while bonded), P.bondStep(sp) -> {n,d} what a grown form does better, or null,
   P.nudge(k) a tiny forward kick of the camera, P.view(target,{d,up}) -> {pos,look} a clear place to look at something from, ready for P.shot, or null,
   P.picture: while P.shot has the camera, {pos,look,fov} of that shot (fov 0: the usual one), else null. 'hurt' carries {n,from:{x,z}} when the blow came from somewhere. */
import {THREE,clamp,damp,angDiff} from '../core/kit.js';import {SPOTS,POSTS} from '../core/data.js';
import {createPlayerCamera} from './player-camera.js';import {createPlayerAim} from './player-aim.js';import {createPlayerBond} from './player-bond.js';
const WALK=3.4,RUN=6.6,SNEAK=1.8,GRAV=23,JUMP=8.4,STEEP=1.28/* rise over run you cannot walk up: 52 degrees */,STEP=.6,DEEP=1.15,EDGE=492;
export function createPlayer(G){
 const V=()=>new THREE.Vector3(),pos=new THREE.Vector3(SPOTS.spawn[0],0,SPOTS.spawn[1]),vel=V(),model=G.chars.make('WILL'),shore=V(),v=V(),safe=[];for(let i=0;i<6;i++)safe.push(V().copy(pos));
 /* private state shared with the parts */
 const I={dodge:0,dodgeCd:0,coyote:0,buf:0,air:0,peak:0,soft:false,faceT:0,faceYaw:0,lean:0,seq:null,seqT:0,camNear:false,rest:0,slide:0,stepD:0,gx:0,gz:0,slope:0,safeI:0,stuckT:0,dirs:0,anchor:V(),wet:false,wash:0,skid:0,jumped:false,blackout:false,lift:0,inn:false,ironT:9,ironR:0,top:0,slid:false};
 const P={pos,vel,yaw:Math.PI,camYaw:0,camPitch:.26,hp:100,maxHp:100,stamina:100,sneaking:false,hidden:false,noise:0,grounded:true,swimming:false,diving:false,gliding:false,bonded:null,locked:null,model,frozen:false,invuln:0,dead:false,dodging:false,radius:.35,bodyHeight:1.7};
 const fx=(k,...a)=>{try{G.fx[k]&&G.fx[k](...a)}catch(e){}},snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}},fade=(to,s)=>{I.blackout=to>0;try{G.ui.fade(to,s)}catch(e){}};
 const H=(x,z)=>G.world.heightAt(x,z),ground=(x,z,y)=>{const t=H(x,z);if(!G.world.groundAt)return t;const g=G.world.groundAt(x,z,y);return g>t?g:t};
 I.jump=j=>{vel.y=j;P.grounded=false;P.swimming=false;P.diving=false;I.coyote=0;I.buf=0;I.air=0;I.peak=pos.y;I.jumped=true;P.noise=Math.max(P.noise,.4);snd('jump',{pos});fx('burst','dust',pos,{n:6,size:.6})};
 const aim=createPlayerAim(G,P,I),bond=createPlayerBond(G,P,I),cam=createPlayerCamera(G,P);
 const pic={pos:V(),look:V(),fov:0},put=(v,a,d)=>{a=a?a.position||a.pos||a:d;Array.isArray(a)?v.set(a[0],a[1],a[2]):v.set(a.x,a.y===undefined?H(a.x,a.z)+1.4:a.y,a.z)};
 P.bond=(b,o)=>bond.start(b,o);P.unbond=()=>bond.stop('you');P.shot=(o,back)=>{if(o){put(pic.pos,o.pos,G.camera.position);put(pic.look,o.look,pos);pic.fov=o.fov||0}cam.shot(o,back)};Object.defineProperty(P,'picture',{get:()=>cam.hold()?pic:null});P.resetCam=()=>cam.behind();P.arcAt=aim.arcAt;P.nudge=k=>cam.nudge(k);P.view=(t,o)=>cam.view(t,o);Object.defineProperty(P,'stood',{get:()=>bond.stood});

 /* ---- small sequences (fades) that run on game time ---- */
 const run=list=>{I.seq=list;I.seqT=0};
 function stepSeq(dt){if(!I.seq)return;I.seqT+=dt;while(I.seq&&I.seq.length&&I.seqT>=I.seq[0][0]){const f=I.seq.shift()[1];f()}if(I.seq&&!I.seq.length)I.seq=null}

 /* on a bridge, not in the water under it: a save only knows x and z */const onBridge=(x,z)=>(G.world.bridges||[]).some(b=>{const dx=b.b[0]-b.a[0],dz=b.b[1]-b.a[1],k=((x-b.a[0])*dx+(z-b.a[1])*dz)/(dx*dx+dz*dz);return k>0&&k<1&&Math.hypot(x-b.a[0]-dx*k,z-b.a[1]-dz*k)<3.2});
 P.teleport=(x,z,yaw)=>{if(typeof x==='object'){yaw=z;z=x.z;x=x.x}const far=Math.hypot(x-pos.x,z-pos.z)>12;const w=G.world.waterAt(x,z),g=ground(x,z,H(x,z)+(onBridge(x,z)?30:STEP));pos.set(x,w!==null&&w-g>DEEP?w-DEEP:g,z);vel.set(0,0,0);I.peak=pos.y;I.air=0;I.dodge=0;I.soft=false;I.slide=0;P.grounded=true;P.gliding=false;P.diving=false;P.locked=null;aim.cancel();{const D=G.world.dome;I.inn=!!D&&D.side(pos)}
  if(bond.burrow)bond.dig(false,true);if(yaw!==undefined)P.yaw=yaw;I.slid=false;I.top=0;for(const s of safe)s.copy(pos);shore.copy(pos);I.stuckT=0;I.anchor.copy(pos);place(0);if(far){if(yaw!==undefined)P.camYaw=yaw+Math.PI;cam.snap()}};
 P.hurt=(n,fromPos)=>{if(!G.playing||P.dead||P.invuln>0||I.seq||bond.burrow||!(n>0))return false;n=Math.max(1,Math.round(n));if(!P.bonded&&n>=P.hp&&bond.stand())return false;P.invuln=.7;aim.cancel();
  if(P.bonded){const b=P.bonded;b.hp=Math.max(0,b.hp-n);if(bond.model){bond.model.play&&bond.model.play('hurt');bond.model.flash&&bond.model.flash('#ffffff')}}
  else{P.hp=Math.max(0,P.hp-n);if(P.hp>0&&model.play)model.play('hurt')}
  if(fromPos){const dx=pos.x-fromPos.x,dz=pos.z-fromPos.z,d=Math.hypot(dx,dz)||1,k=4+Math.min(4,n*.12);vel.x=dx/d*k;vel.z=dz/d*k;I.skid=.22}
  G.emit('hurt',fromPos?{n,from:{x:fromPos.x,z:fromPos.z}}:{n});G.input.rumble(.6,.18);snd('hurt',{pos});if(P.hp<=0)faint();return true};
 P.heal=(n=P.maxHp)=>{P.hp=Math.min(P.maxHp,P.hp+n)};
 function faint(){if(P.dead)return;if(P.bonded)bond.stop('faint');P.dead=true;P.locked=null;P.gliding=false;vel.set(0,vel.y,0);G.emit('faint');if(model.play)model.play('faint');
  run([[1.3,()=>fade(1,.6)],[2.1,()=>{const p=nearestPost();P.hp=P.maxHp;P.stamina=100;G.party.healAll();P.dead=false;P.teleport(p.x+1.6,p.z+2.4,Math.PI);cam.behind();P.invuln=3;if(model.setMove)model.setMove(0,{});if(model.play)model.play('wave')}],[2.5,()=>{fade(0,.8);G.ui.toast&&G.ui.toast('The Lantern light brought you back.')}]])}
 function nearestPost(){const S0=G.save.d,r0=POSTS.find(p=>p.id===S0.respawn);if(r0&&S0.posts[r0.id])return r0; /* the last post you rested at */let b=POSTS[0],bd=1e9;for(const p of POSTS)if(G.save.d.posts[p.id]){const d=Math.hypot(p.x-pos.x,p.z-pos.z);if(d<bd){bd=d;b=p}}return b}
 /* too tired to swim: the water carries you back */
 function wash(){if(I.seq)return;if(P.bonded)bond.stop('empty');const to=shore.clone();run([[0,()=>fade(1,.45)],[.6,()=>{P.stamina=70;P.teleport(to.x,to.z);P.invuln=2}],[.8,()=>{fade(0,.6);G.ui.toast&&G.ui.toast('Out of breath. The water set you down on the shore.')}]])}

 /* slope of the land under a point, kept in I.gx, I.gz (rise per metre) and I.slope */
 function grade(x,z){const e=.55;I.gx=(H(x+e,z)-H(x-e,z))/(2*e);I.gz=(H(x,z+e)-H(x,z-e))/(2*e);I.slope=Math.hypot(I.gx,I.gz);return I.slope}
 function onLand(x,z,g){return g<=H(x,z)+.04}
 /* roads can always be walked, however steep the hill they cross */
 const road=(x,z)=>G.HEIGHT.roadDist(x,z)<4;
 const climber=()=>P.bondKind==='CLIMB'&&!P.swimming;
 /* the Iron Dome: you stay on the side you are on, except through an open gate. Its plates ring where you run into them, and glow under your hand as you go along */
 function iron(){const D=G.world.dome;if(!D||!D.standing){I.inn=false;return false}I.inn=D.hold(pos,P.radius,P.bodyHeight,I.inn,vel);const h=D.hit;if(!h.on)return false;I.touch=Math.max(I.touch||0,h.v);I.hx=h.x;I.hy=h.y;I.hz=h.z;
  if(!P.grounded){I.peak=Math.min(I.peak,pos.y+4);I.slid=true;if(h.top)I.top=.35;if(P.gliding&&pos.y-H(pos.x,pos.z)>3)I.top=Math.max(I.top,.2);const q=Math.hypot(vel.x,vel.z);if(vel.y<-15)vel.y=-15;if(q>14&&h.top){vel.x*=14/q;vel.z*=14/q}}return true}
 function clang(dt){I.ironT+=dt;I.ironR-=dt;const h=I.touch;I.touch=0;if(!(h>0))return;const D=G.world.dome,first=I.ironT>.5;I.ironT=0;if(first&&h>.9){const k=clamp(h/11,.3,1);I.ironR=.5;D.ring(I.hx,I.hy,I.hz,k);v.set(I.hx,I.hy,I.hz);snd('hit_metal',{pos:v,vol:.28+.5*k,rate:.62-.12*k});fx('burst','spark',v,{color:'#c79aff',n:3+k*7|0,size:.7});if(h>9){fx('shake',.12+.2*k);snd('thud',{pos:v,vol:.5})}}
  else if(I.ironR<=0){I.ironR=.34;D.ring(I.hx,I.hy,I.hz,.3)}}

 /* horizontal move in small pieces, so nothing is ever skipped over */
 function slip(dt){const n=Math.min(8,Math.max(1,Math.ceil(Math.hypot(vel.x,vel.z)*dt/.22))),h=dt/n;let bumped=false;
  for(let i=0;i<n;i++){const ox=pos.x,oz=pos.z,oy=pos.y;let dx=vel.x*h,dz=vel.z*h;if(!dx&&!dz){G.world.collide(pos,P.radius);iron();if(bad())pos.set(ox,oy,oz);continue}
   if(wall(ox,oz,dx,dz)){/* take the uphill part out and go along the cliff */grade(ox+dx*2,oz+dz*2);const s=I.slope||1,ux=I.gx/s,uz=I.gz/s,k=dx*ux+dz*uz;if(k>0){dx-=ux*k*1.02;dz-=uz*k*1.02;const kv=vel.x*ux+vel.z*uz;if(kv>0){vel.x-=ux*kv;vel.z-=uz*kv}}if(wall(ox,oz,dx,dz)){dx=dz=0;bumped=true}}
   pos.x=ox+dx;pos.z=oz+dz;if(ox<1000){pos.x=clamp(pos.x,-EDGE,EDGE);pos.z=clamp(pos.z,-EDGE,EDGE)}const wx=pos.x,wz=pos.z;G.world.collide(pos,P.radius);if(iron()){bumped=true;G.world.collide(pos,P.radius);iron()}if(bad())pos.set(ox,oy,oz);
   /* being pushed by a wall must not lift you up a cliff either */
   if((Math.abs(pos.x-wx)>.01||Math.abs(pos.z-wz)>.01)){bumped=true;if(P.grounded&&ground(pos.x,pos.z,pos.y)-oy>STEP+.3){pos.x=ox;pos.z=oz}}
   if(P.grounded){const g=ground(pos.x,pos.z,pos.y);if(g>pos.y)pos.y=g}}
  return bumped}
 const bad=()=>!(pos.x===pos.x&&pos.z===pos.z&&pos.y===pos.y);
 function wall(ox,oz,dx,dz){if(climber()||P.swimming&&P.diving)return false;const d=Math.hypot(dx,dz);if(d<1e-5)return false;const x=ox+dx/d*Math.max(d,.3),z=oz+dz/d*Math.max(d,.3),g=ground(x,z,pos.y),rise=g-pos.y;
  if(I.wet&&g<I.level+1.1)return false; /* always able to leave the water */
  if(!onLand(x,z,g))return rise>STEP;
  if(!P.grounded)return rise>.45&&!road(x,z);
  const base=Math.max(H(ox,oz),pos.y-.05);return g-base>STEEP*.3&&rise>.12&&!road(x,z)}

 function face(y,rate,dt){const d=angDiff(P.yaw,y);P.yaw+=d*(1-Math.exp(-rate*dt));if(P.yaw>Math.PI)P.yaw-=Math.PI*2;if(P.yaw<-Math.PI)P.yaw+=Math.PI*2;return d}

 function update(dt){
  stepSeq(dt);const mode=G.mode;
  if(mode==='menu'){cam.hold()&&cam.update(dt);return}
  if(mode==='title'){place(0);if(model.update&&!model.auto)model.update(dt);if(cam.hold())cam.update(dt);else{P.camYaw+=dt*.05;cam.update(dt)}return}
  P.invuln=Math.max(0,P.invuln-dt);I.dodgeCd-=dt;I.faceT-=dt;I.rest-=dt;I.skid-=dt;I.top-=dt;
  const inp=G.input,can=G.playing&&!P.frozen&&!P.dead&&!I.seq,mayWalk=can||mode==='build'&&!P.frozen&&!P.dead,mv=inp.move;I.m=mayWalk&&(Math.abs(mv.x)+Math.abs(mv.y)>.05);
  aim.lock(dt);bond.update(dt,can);aim.update(dt,can);const b=P.bonded; /* read after the bond has had its say, so the stick moves the new body on its very first frame */
  /* wish: which way, how fast */
  let mx=0,mz=0,m=0;if(mayWalk){const s=Math.sin(P.camYaw),c=Math.cos(P.camYaw);m=Math.min(1,Math.hypot(mv.x,mv.y));if(m>.05){mx=(mv.x*c-mv.y*s)/m;mz=(-mv.x*s-mv.y*c)/m;const l=Math.hypot(mx,mz);mx/=l;mz/=l}else m=0}
  const walk=b&&bond.spec?bond.spec.walk:WALK,runS=b&&bond.spec?bond.spec.run:RUN;let speed=0;const full=inp.running||inp.analog&&m>.82;
  if(m){speed=full?runS:inp.analog?walk*Math.min(1,m/.45):walk}
  if(can&&inp.pressed('sneak')&&!P.bonded&&!P.swimming&&!b){P.sneaking=!P.sneaking}
  if(P.sneaking&&(P.swimming||P.bonded||inp.running&&m>0))P.sneaking=false;
  if(P.sneaking)speed=Math.min(speed,SNEAK*(inp.analog?Math.min(1,m/.6):1));if(P.aim.active)speed=Math.min(speed,2.7);if(bond.burrow)speed=m?Math.max(5,8.6*(full?1:.6)):0;

  /* water */
  const level=G.world.waterAt(pos.x,pos.z),bed=H(pos.x,pos.z),floor=ground(pos.x,pos.z,pos.y),deep=level!==null&&floor<level?level-floor:0,sink=b?Math.min(DEEP,.35+P.bodyHeight*.45):DEEP;I.level=level===null?-99:level;I.wet=deep>.05&&pos.y<level+.1;
  const wasSwim=P.swimming;P.swimming=deep>sink&&pos.y<=level-sink+(wasSwim?.45:.06)&&!(vel.y>3);
  if(P.swimming&&!wasSwim){if(vel.y<-3){v.set(pos.x,level,pos.z);fx('burst','water',v,{n:18,size:1.1});fx('ring',v,{color:'#d8f4ff',r:2,t:.5});snd('splash',{pos})}if(bond.burrow)bond.dig(false,true);P.gliding=false;I.soft=false;vel.y*=.25;I.jumped=false}
  if(!P.swimming)P.diving=false;
  if(P.swimming){const fast=P.bondKind==='SWIM';speed=m?(fast?(full?9:5.5):full?3.4:2.4):0}else if(deep>.3)speed*=1-.35*clamp(deep/sink,0,1);
  if(P.grounded&&!P.swimming&&m&&!climber()){grade(pos.x,pos.z);const up=(I.gx*mx+I.gz*mz);if(up>.35)speed*=clamp(1.12-up*.38,.62,1)}

  /* climbing: speed is measured along the rock */
  P.climbing=false;if(climber()&&P.grounded&&m){grade(pos.x,pos.z);if(I.slope>.9){const up=I.gx*mx+I.gz*mz,ok=!G.world.climbable||I.slope<STEEP||G.world.climbable(pos.x,pos.z);speed*=ok?Math.min(1,.85/Math.sqrt(1+up*up)):.15;P.climbing=up>.9}}

  /* buffered jump and dodge */
  if(can&&inp.pressed('jump'))I.buf=.14;else I.buf-=dt;
  const drive=bond.drive(dt,mx,mz);
  if(I.buf>0&&!P.aim.active){
   if(P.swimming){if(P.bondKind!=='SWIM'||!P.diving){if(deep<2.2||P.bonded||nearBank()){if(b&&bond.breach)leap();else{I.jump(b?bond.spec.jump*.85:6.6);snd('splash',{pos})}}I.buf=0}}
   else if(bond.burrow){bond.dig(false);I.buf=0}
   else if((P.grounded||I.coyote>0)&&I.slide<.25){P.sneaking=false;I.jump(b?bond.spec.jump:JUMP)}
   else if(b&&P.bondKind==='GLIDE'&&I.air>.2&&bond.flaps<bond.maxFlaps){bond.use();I.buf=0}}
  if(can&&!b&&inp.pressed('dodge')&&I.dodge<=0&&I.dodgeCd<=0&&P.grounded&&!P.swimming&&P.stamina>=12){aim.cancel();P.stamina-=20;I.rest=.6;I.dodge=.46;I.dodgeCd=.6;P.invuln=Math.max(P.invuln,.36);P.sneaking=false;let y=m?Math.atan2(mx,mz):P.locked?P.yaw+Math.PI:P.yaw;I.dx=Math.sin(y);I.dz=Math.cos(y);P.yaw=y;if(model.play)model.play('dodge');P.noise=Math.max(P.noise,.6);snd('dodge',{pos});fx('burst','dust',pos,{n:10})}
  else if(can&&b&&inp.pressed('dodge')&&I.dodge<=0&&I.dodgeCd<=0&&P.grounded&&!P.swimming&&!bond.burrow){I.dodge=.3;I.dodgeCd=.75;P.invuln=Math.max(P.invuln,.3);const y=m?Math.atan2(mx,mz):P.yaw+Math.PI;I.dx=Math.sin(y);I.dz=Math.cos(y);snd('dodge',{pos});fx('burst','dust',pos,{n:8})}
  P.dodging=I.dodge>0;

  /* horizontal speed */
  if(drive){}
  else if(I.dodge>0){I.dodge-=dt;const s=b?12:4.5+9*clamp(I.dodge/.46,0,1);vel.x=I.dx*s;vel.z=I.dz*s;if(I.dodge<=0){vel.x*=.55;vel.z*=.55}}
  else if(I.top>0){} /* sliding down the outside of the dome */
  else if(I.skid>0){vel.x=damp(vel.x,0,5,dt);vel.z=damp(vel.z,0,5,dt)}
  else{if(P.gliding&&m)speed=b?10.5*Math.max(.5,m):7.4*Math.max(.5,m);
   const a=P.swimming?(P.bondKind==='SWIM'?16:7):P.gliding?6:P.grounded?(m?34:42):11,tx=mx*speed,tz=mz*speed,dx=tx-vel.x,dz=tz-vel.z,d=Math.hypot(dx,dz),k=a*dt*(P.grounded&&!P.swimming?1+runS/14:1);
   if(P.grounded||P.swimming||m){if(d<=k||d<1e-4){vel.x=tx;vel.z=tz}else{vel.x+=dx/d*k;vel.z+=dz/d*k}}else{vel.x=damp(vel.x,0,1.2,dt);vel.z=damp(vel.z,0,1.2,dt)}}

  /* very steep ground: you slide, and can steer a little */
  if(P.grounded&&!P.swimming&&!climber()&&onLand(pos.x,pos.z,floor)&&deep<.4){grade(pos.x,pos.z);if(I.slope>STEEP+.12&&!road(pos.x,pos.z)){I.slide+=dt;if(I.slide>.18){const s=I.slope,k=Math.min(8,2+I.slide*9);vel.x=-I.gx/s*k+mx*1.6;vel.z=-I.gz/s*k+mz*1.6;if(Math.random()<dt*14)fx('burst','dust',pos,{n:3})}}else I.slide=Math.max(0,I.slide-dt*3)}else I.slide=Math.max(0,I.slide-dt*3);
  const x0=pos.x,z0=pos.z;const bumped=slip(dt);if(bumped&&bond.charge&&bond.charge.k==='SMASH'){bond.endCharge();fx('shake',.3);fx('burst','rock',pos,{n:8})}

  /* vertical */
  const g=ground(pos.x,pos.z,pos.y);P.gliding=P.gliding&&!P.grounded&&!P.swimming;
  if(P.swimming){P.grounded=false;I.air=0;I.peak=pos.y;const lv=G.world.waterAt(pos.x,pos.z),top=(lv===null?I.level:lv)-sink;
   if(P.bondKind==='SWIM'&&P.diving){let vy=0;if(inp.held('jump'))vy=5;else if(m)vy=-Math.sin(P.camPitch-.1)*speed*mv.y*.9;if(mv.y>0&&P.camPitch>.05&&P.camPitch<.45&&!inp.held('jump'))vy=-1.6;vel.y=damp(vel.y,vy,6,dt);pos.y=Math.max(g+.25,pos.y+vel.y*dt);if(pos.y>=top){pos.y=top;if(inp.held('jump')){P.diving=false;vel.y=0;if(bond.breach&&can)leap()}}if(Math.random()<dt*5){v.set(pos.x,pos.y+.8,pos.z);fx('burst','water',v,{n:2,size:.4})}}
   else{vel.y=damp(vel.y,(top+Math.sin(G.time*2.1)*.05-pos.y)*5,9,dt);pos.y+=vel.y*dt;if(pos.y<g)pos.y=g}
   if(P.bondKind!=='SWIM'){P.stamina-=dt*(m?5.2:2.4);I.rest=.5;if(P.stamina<=0){P.stamina=0;wash()}}}
  else if(P.grounded&&vel.y<=0){
   const drop=pos.y-g,d=Math.hypot(pos.x-x0,pos.z-z0);if(drop<=.32+d*1.5||drop<=0){pos.y=g;vel.y=0;I.coyote=.12;I.air=0;I.peak=pos.y}else{P.grounded=false;I.jumped=false;I.peak=pos.y}}
  if(!P.grounded&&!P.swimming){I.air+=dt;I.coyote-=dt;const held=can&&inp.held('jump');
   /* a short press is a short hop */
   if(I.jumped&&vel.y>3.5&&!held&&can)vel.y-=GRAV*1.1*dt;
   const wing=P.bondKind==='GLIDE',fall=g<pos.y-1.1,wantGlide=!P.dead&&!(I.top>0)&&(held&&(vel.y<1||I.air>.45)&&fall&&(!b||wing)&&(P.stamina>0||wing)||I.soft&&vel.y<0&&fall);
   if(wantGlide&&!P.gliding){P.gliding=true;aim.cancel();snd('glide',{pos});if(!b)fx('burst','leaf',pos,{n:6})}if(!wantGlide)P.gliding=false;
   if(P.gliding){vel.y=damp(vel.y,wing?-.9:-1.7,7,dt);I.peak=pos.y;if(!b&&!I.soft){P.stamina=Math.max(0,P.stamina-dt*8);I.rest=.4}}else vel.y=Math.max(-34,vel.y-GRAV*(b&&wing?.8:1)*dt);
   I.peak=Math.max(I.peak,pos.y);pos.y+=vel.y*dt;
   iron();const g2=ground(pos.x,pos.z,pos.y);if(pos.y<=g2&&vel.y<=0){pos.y=g2;land()}}
  clang(dt);

  /* stamina */
  if(I.rest<=0&&!P.swimming&&!P.gliding)P.stamina=Math.min(100,P.stamina+dt*(m?17:26));
  if(bond.burrow)P.invuln=Math.max(P.invuln,.1); /* nothing reaches you under the ground */
  P.bondKind==='SWIM'&&P.swimming&&(P.stamina=Math.min(100,P.stamina+dt*8));

  /* facing */
  const hs=Math.hypot(vel.x,vel.z);let turn=0;
  if(P.aim.active)face(P.camYaw+Math.PI,18,dt);
  else if(I.dodge>0||drive){}
  else if(I.faceT>0)face(I.faceYaw,20,dt);
  else if(m&&I.skid<=0)turn=face(Math.atan2(mx,mz),P.swimming?7:P.gliding?5:hs>9?9:13,dt);
  else if(P.locked&&P.grounded)face(Math.atan2(P.locked.pos.x-pos.x,P.locked.pos.z-pos.z),9,dt);
  I.lean=damp(I.lean,clamp(-turn*.35,-.22,.22)*Math.min(1,hs/6)*(P.gliding?1.8:1),8,dt);

  /* heard and seen */
  const loud=P.bondKind==='GLOW'?.6:1,want=bond.burrow?.08:P.sneaking?(hs>.4?.12:.02):P.gliding?.1:P.swimming?.3:hs>4.6?.8:hs>.4?.38:.05;P.noise=damp(P.noise,want*loud,want>P.noise?12:3,dt);
  P.hidden=bond.burrow||P.sneaking&&!!(G.flora.inTallGrass&&G.flora.inTallGrass(pos.x,pos.z));

  /* footsteps */
  if(P.grounded&&!P.swimming&&hs>.6&&!P.dodging){I.stepD+=hs*dt;const st=(hs>4.6?2.15:P.sneaking?1.1:1.45)*(b?.8:1);if(I.stepD>st){I.stepD=0;const wet=I.wet;if(!bond.burrow)snd(wet?'stepwater':'step',{pos,vol:P.sneaking?.15:hs>4.6?.6:.35});if(wet){v.set(pos.x,I.level,pos.z);fx('burst','water',v,{n:4,size:.5})}else if(hs>4.6||bond.burrow)fx('burst','dust',pos,{n:bond.burrow?5:2,size:.5})}}
  else if(P.swimming&&hs>1){I.stepD+=hs*dt;if(I.stepD>2.6&&!P.diving){I.stepD=0;snd('swim',{pos,vol:.4});v.set(pos.x,I.level,pos.z);fx('ring',v,{color:'#d8f4ff',r:1.1,t:.6})}}
  if(G.flora.bend&&P.grounded)G.flora.bend(pos,P.radius+.5);

  rescue(dt,m,mx,mz,level);place(dt,hs);
  I.camNear=cam.near;cam.update(dt);aim.draw(dt)}

 /* a grown SWIM buddy comes out of the water like a fish. The whole leap wants JUMP held; a tap is a small one */
 function leap(){I.jump(bond.breach);v.set(pos.x,I.level,pos.z);fx('burst','water',v,{n:26,size:1.3});fx('ring',v,{color:'#d8f4ff',r:3,t:.6});snd('splash',{pos});bond.model&&bond.model.play&&bond.model.play('b_swim')}
 function nearBank(){for(let i=0;i<8;i++){const a=i*.785,x=pos.x+Math.sin(a)*1.8,z=pos.z+Math.cos(a)*1.8;if(G.world.waterAt(x,z)===null||I.level-ground(x,z,pos.y+1)<DEEP)return true}return false}
 function land(){const h=I.peak-pos.y,vy=-vel.y;P.grounded=true;P.gliding=false;vel.y=0;I.air=0;I.jumped=false;I.coyote=.12;const soft=I.soft;I.soft=false;if(vy>4){snd('land',{pos,vol:clamp(vy/16,.2,.9)});fx('burst','dust',pos,{n:Math.min(16,4+vy*.6|0)});P.noise=Math.max(P.noise,clamp(vy/16,.2,.8))}
  const slid=I.slid;I.slid=false;if(!soft&&!slid&&!P.bonded&&h>12&&!I.wet&&G.playing){P.invuln=0;P.hurt(Math.min(60,(h-12)*3.5+6));fx('shake',.5)}if(G.playing&&P.bonded&&bond.model&&h>3)fx('shake',.12);I.peak=pos.y}

 /* never lost: below the land, not a number, or wedged somewhere */
 function rescue(dt,m,mx,mz,level){
  if(bad()||!(vel.x===vel.x&&vel.y===vel.y&&vel.z===vel.z)){pos.copy(safe[I.safeI]);vel.set(0,0,0)}
  const h=H(pos.x,pos.z);if(pos.y<h-.05){pos.y=h;vel.y=Math.max(0,vel.y);if(!P.swimming)P.grounded=true;I.peak=h}
  if(P.grounded&&!I.wet&&I.slope<1){const s=safe[I.safeI];if(Math.hypot(s.x-pos.x,s.z-pos.z)>2.5&&I.slide<=0){I.safeI=(I.safeI+1)%safe.length;safe[I.safeI].copy(pos)}if(level===null)shore.copy(pos)}
  if(m&&!P.dead&&!I.seq&&!P.frozen&&I.skid<=0&&!P.aim.active){if(Math.hypot(pos.x-I.anchor.x,pos.z-I.anchor.z)>.7||!I.stuckT){I.anchor.copy(pos);I.stuckT=dt;I.dirs=0}else{I.stuckT+=dt;I.dirs|=1<<(Math.floor((Math.atan2(mx,mz)+Math.PI)/(Math.PI/4))&7);
    let n=0;for(let q=I.dirs;q;q>>=1)n+=q&1;if(I.stuckT>2.2&&n>=3){I.stuckT=0;unstick()}}}}
 function unstick(){for(let k=0;k<safe.length;k++){const s=safe[(I.safeI+safe.length-k)%safe.length],d=Math.hypot(s.x-pos.x,s.z-pos.z);if(d>1.4){v.copy(s);G.world.collide(v,P.radius);if(Math.hypot(v.x-s.x,v.z-s.z)<.1){pos.copy(s);vel.set(0,0,0);I.peak=pos.y;fx('burst','puff',pos,{n:8});return}}}
  /* nothing remembered: spiral out to open ground */
  for(let r=1.5;r<14;r+=1)for(let a=0;a<6.28;a+=.5){const x=pos.x+Math.sin(a)*r,z=pos.z+Math.cos(a)*r;v.set(x,H(x,z),z);G.world.collide(v,P.radius);if(G.world.dome&&(G.world.dome.inner(v)!==I.inn||G.world.dome.wall(x,z,v.y,P.radius)))continue;if(Math.hypot(v.x-x,v.z-z)<.05&&grade(x,z)<.8&&G.world.waterAt(x,z)===null){pos.set(x,H(x,z),z);vel.set(0,0,0);I.peak=pos.y;return}}}

 function place(dt,hs=0){const r=model.root;r.position.copy(pos);I.lift=damp(I.lift,P.swimming&&!P.diving?P.bonded?P.bodyHeight*.28:.1+.55*Math.min(1,hs/1.6):0,6,dt);r.position.y+=I.lift;if(P.bonded)bond.pose(dt,hs);else{r.visible=!I.camNear;r.rotation.set(0,P.yaw,I.lean);bond.leave(dt)}
  if(model.setMove&&!P.bonded)model.setMove(hs,{sneak:P.sneaking,swim:P.swimming,air:!P.grounded&&!P.swimming,glide:P.gliding,vy:vel.y});if(dt&&model.update&&!model.auto&&!P.bonded)model.update(dt)}
 P.update=update;

 G.on('newgame',()=>{I.seq=null;if(P.bonded)bond.stop('reset');if(I.blackout)fade(0,.01);P.hp=100;P.dead=false;P.stamina=100;P.bondEnergy=1;P.sneaking=false;P.frozen=false;P.camPitch=cam.rest();P.teleport(SPOTS.spawn[0],SPOTS.spawn[1],Math.PI);cam.behind()});
 G.on('loaded',()=>{I.seq=null;if(P.bonded)bond.stop('reset');if(I.blackout)fade(0,.01);const d=G.save.d,q=d.pos;P.dead=false;P.frozen=false;P.hp=d.player&&d.player.hp>0?d.player.hp:100;P.stamina=100;P.bondEnergy=d.player&&d.player.bond!==undefined?d.player.bond:1;bond.stood=!!(d.player&&d.player.stood);P.camPitch=cam.rest();if(q&&isFinite(q[0])&&isFinite(q[1]))P.teleport(q[0],q[1],q[2]||0);else P.teleport(SPOTS.spawn[0],SPOTS.spawn[1],Math.PI);cam.behind()});
 G.on('saving',d=>{const w=P.swimming||P.diving||!P.grounded?shore:pos,q=G.inside&&G.inside.door;d.pos=q?q.map(n=>+n.toFixed(2)):[+w.x.toFixed(2),+w.z.toFixed(2),+P.yaw.toFixed(2)];d.player={hp:P.hp,bond:+P.bondEnergy.toFixed(2)};if(bond.stood)d.player.stood=1});
 G.on('mode',({to})=>{if(to!=='play'){aim.cancel();if(to!=='menu'){vel.x=vel.z=0}}});
 G.on('healed',()=>{P.hp=P.maxHp});
 pos.y=H(pos.x,pos.z);return P}
