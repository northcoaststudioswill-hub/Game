/* The follow camera. Owns G.camera's position, rotation and fov. createPlayerCamera(G,P) -> {update(dt),shot(o),snap(),behind(),nudge(k),view(target,{d,up}),rest()}
   camYaw: the camera sits at (sin camYaw, cos camYaw) from the player, so it looks along (-sin, -cos). camPitch > 0 looks down. */
import {THREE,clamp,damp,lerp,angDiff} from '../core/kit.js';
const V=()=>new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
export function createPlayerCamera(G,P){
 const cam=G.camera,focus=V(),piv=V(),fwd=V(),right=V(),want=V(),tmp=V(),mat=new THREE.Matrix4(),live={pos:V(),q:new THREE.Quaternion(),fov:56},from={pos:V(),q:new THREE.Quaternion(),fov:56},goal={pos:V(),look:V(),q:new THREE.Quaternion(),fov:0};
 const kick={k:0,t:9},spot=V(),C={dist:7,side:0,lift:.8,fovK:1,fy:0,high:1.35,raise:0,idleLook:9,blend:1,blendT:.8,shotOn:false,snapNow:true,near:false};
 const set3=(v,a,d)=>{if(!a)return v.copy(d);if(Array.isArray(a))return v.set(a[0],a[1],a[2]);const q=a.position||a.pos||a;return v.set(q.x,q.y===undefined?G.world.heightAt(q.x,q.z)+1.4:q.y,q.z)};
 const ground=(x,z)=>G.world.heightAt(x,z);
 /* shot({pos,look,t,fov}): ease to a scene camera (t=0 cuts). shot(null) eases back to the player. */
 C.shot=(o,back=.9)=>{from.pos.copy(cam.position);from.q.copy(cam.quaternion);from.fov=cam.fov;C.blend=0;
  if(!o){if(!C.shotOn)C.blend=1;C.shotOn=false;C.blendT=back;return}
  const t=o.t===undefined?1:o.t;set3(goal.pos,o.pos,cam.position);set3(goal.look,o.look,P.pos);if(!o.look)goal.look.y+=1.3;
  const g=ground(goal.pos.x,goal.pos.z)+.35;if(goal.pos.y<g)goal.pos.y=g;
  mat.lookAt(goal.pos,goal.look,UP);goal.q.setFromRotationMatrix(mat);goal.fov=o.fov||0;C.shotOn=true;C.blendT=t;if(t<=0)C.blend=1};
 C.snap=()=>{C.snapNow=true};
 C.behind=()=>{P.camYaw=P.yaw+Math.PI;C.snapNow=true};
 C.hold=()=>C.shotOn;
 /* a tiny kick forward: about 1.5 degrees of view, gone again in a fifth of a second */
 C.nudge=(k=1)=>{const s=G.save&&G.save.d&&G.save.d.set;if(s&&(s.shake===0||s.shake===false))return;kick.k=clamp(+k||0,-2,2);kick.t=0};
 /* where the camera looks from when nobody turns it: high enough to see the friends who walk behind you */
 C.rest=()=>innerWidth<innerHeight?.43:.33;
 /* a clear place to look at something from. target: Vector3, or anything with pos (and height). Tries eight directions, the nearest to where
    the camera is now first, then the same a little closer. Nothing solid, no leaves and no hill in between. Returns new vectors, or null */
 C.view=(target,o={})=>{const p=target&&(target.pos||target.position||target);if(!p||!isFinite(p.x+p.z))return null;const d=o.d||6,up=o.up===undefined?1.6:o.up,tall=target.height||target.model&&target.model.height||0,gy=ground(p.x,p.z),y0=p.y===undefined?gy:p.y;
  const look=new THREE.Vector3(p.x,tall?y0+tall*.55:Math.abs(y0-gy)<.3?y0+.9:y0,p.z),a0=Math.atan2(cam.position.x-p.x,cam.position.z-p.z),keep=piv.x,kz=piv.z;piv.x=p.x;piv.z=p.z;trees(d+5);piv.x=keep;piv.z=kz;let got=null;
  for(let q=0;q<3&&!got;q++){const r=d*(1-q*.2);for(let i=0;i<8&&!got;i++){const a=a0+(i+1>>1)*(i&1?1:-1)*Math.PI/4,x=look.x+Math.sin(a)*r,z=look.z+Math.cos(a)*r,g=ground(x,z),w=G.world.waterAt(x,z);spot.set(x,Math.max(look.y+up,g+.8,w===null?-99:w+.6),z);
    /* too far above it, standing in a wall, or inside a tree: next */
    if(spot.y-look.y>r*1.1||blockedAt(x,spot.y,z)||!open(spot,look,r))continue;got={pos:spot.clone(),look}}}
  near.length=0;return got};
 function open(a,b,d){const n=Math.ceil(d/.3);for(let i=0;i<n;i++){const k=i/n,x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k,z=a.z+(b.z-a.z)*k;if(y<ground(x,z)+.12)return false;const left=d*(1-k);if(inTop(x,y,z))return false;if(left>1.1&&blockedAt(x,y-.2,z))return false}return true}
 function blockedAt(x,y,z){tmp.set(x,y,z);const ox=x,oz=z;G.world.collide(tmp,.12);return Math.abs(tmp.x-ox)+Math.abs(tmp.z-oz)>.02}
 /* tree tops as squashed balls: middle height, half height, half width, for each flora shape */
 const TOP={round:[5.2,2.1,2.9],tall:[6.2,3,1.7],blossom:[4.1,1.4,2.9],fruit:[3.3,1.2,2],oak:[7,2.6,4.7],pine:[6.4,3.6,2.3],twist:[6,1.6,3.8]},DEF=[5,2,2.4],near=[];
 function trees(r){near.length=0;const N=G.flora&&G.flora.nodes;if(N)for(let i=0;i<N.length&&near.length<12;i++){const o=N[i];if(o.kind!=='tree'||o.alive===false||!o.pos)continue;const x=o.pos.x-piv.x,z=o.pos.z-piv.z;if(x*x+z*z<r*r)near.push(o)}}
 function inTop(x,y,z){for(let i=0;i<near.length;i++){const o=near[i],T=TOP[o.shape]||DEF,s=o.s||1,w=T[2]*s*.92,h=T[1]*s*.92,dx=(x-o.pos.x)/w,dy=(y-o.pos.y-T[0]*s)/h,dz=(z-o.pos.z)/w;if(dx*dx+dy*dy+dz*dz<1)return true}return false}
 C.update=dt=>{
  const inp=G.input,lk=inp.look,mode=G.mode,play=mode==='play'||mode==='build',tall=cam.aspect<1,b=P.bonded,h=P.bodyHeight,fast=Math.hypot(P.vel.x,P.vel.z);
  const baseFov=tall?68:56,aim=P.aim.active,lock=P.locked,bat=G.battle&&G.battle.active;
  if(play&&!P.dead){
   if(lk.x||lk.y){P.camYaw-=lk.x;P.camPitch=clamp(P.camPitch+lk.y,aim?-.95:-.55,1.25);C.idleLook=0}else C.idleLook+=dt;
   if(lock&&!aim&&C.idleLook>.7){/* keep you and the foe in one picture */
    const dx=lock.pos.x-P.pos.x,dz=lock.pos.z-P.pos.z,d=Math.hypot(dx,dz);if(d>1.2){let y=Math.atan2(-dx,-dz);const off=angDiff(y,P.camYaw),keep=tall?.16:.38;y+=clamp(off,-keep,keep);P.camYaw+=angDiff(P.camYaw,y)*(1-Math.exp(-4*dt));P.camPitch=damp(P.camPitch,tall?.38:.26,2.5,dt)}}
   else if(!aim&&C.idleLook>.9&&inp.device!=='keys'&&fast>2.4&&!P.frozen){/* gently swing round behind you while you run */
    const side=Math.sin(angDiff(P.camYaw+Math.PI,P.yaw)),k=Math.min(1,(C.idleLook-.9)/1.2);P.camYaw+=side*1.15*k*Math.min(1,fast/6)*dt;P.camPitch=damp(P.camPitch,C.rest(),.7*k,dt)}
   P.camYaw=angDiff(0,P.camYaw)}
  /* what this moment wants */
  let dist=tall?8.9:7.2,side=0,fovK=1,ndc=tall?.17:.08,high=Math.max(1.05,h*.78);
  if(b){dist*=.64+h*.18;}
  if(P.gliding){dist*=1.18;fovK=1.05}else if(fast>9)fovK=1.09;
  if(P.swimming){high=1.2;dist*=P.diving?.8:.95}if(P.climbing)dist*=1.15;
  if(bat){dist*=1.2;ndc=tall?.17:.1;if(tall)side=1} /* on a phone the move buttons sit low on the right: keep you clear of them */
  const g=guardian();if(g){const k=clamp(1.6-Math.hypot(g.pos.x-P.pos.x,g.pos.z-P.pos.z)/45,0,1);dist*=1+.42*k;high+=.9*k}
  if(lock&&!aim){const d=Math.hypot(lock.pos.x-P.pos.x,lock.pos.z-P.pos.z);dist+=Math.min(4,d*.22)}
  if(mode==='talk'){dist=tall?6.2:4.8;ndc=tall?.12:.05}
  /* talking to someone close: step round to the side, so you do not stand in front of them */
  {let to=0;if(mode==='talk'&&!C.shotOn&&G.town&&G.town.npcs){let n=null,bd=4;for(const k in G.town.npcs){const q=G.town.npcs[k];if(!q.pos||q.hidden)continue;const d=Math.hypot(q.pos.x-P.pos.x,q.pos.z-P.pos.z);if(d<bd){bd=d;n=q}}
    if(n){const beh=Math.atan2(P.pos.x-n.pos.x,P.pos.z-n.pos.z),off=angDiff(beh,P.camYaw);if(Math.abs(off)<.75)to=(C.orb<0||!C.orb&&off<0?-.75:.75)-off}}C.orb=damp(C.orb||0,to,4,dt);if(Math.abs(C.orb)<.002)C.orb=0}
  const camYaw=P.camYaw+C.orb;
  if(mode==='build'){dist*=1.35}
  if(aim){dist=tall?3.5:2.7;side=tall?.62:.95;high=1.55;ndc=0;fovK=.86}
  dist=Math.min(dist,tall?13.5:15);
  const kz=aim||C.dist<3.6&&!aim?7:3.2;
  C.side=damp(C.side,side,8,dt);C.fovK=damp(C.fovK,fovK,5,dt);C.high=damp(C.high,high,5,dt);
  C.lift=damp(C.lift,ndc*Math.tan(baseFov*Math.PI/360),5,dt);
  /* focus: x,z exact so steering feels tight, y soft so steps and hops do not shake the picture */
  const snap=C.snapNow;if(snap){C.fy=P.pos.y;C.dist=dist;C.raise=0}
  const ey=P.pos.y-C.fy;C.fy=Math.abs(ey)>4?P.pos.y-Math.sign(ey)*4:C.fy+ey*(1-Math.exp(-(P.grounded||P.swimming?11:7)*dt));
  focus.set(P.pos.x,C.fy,P.pos.z);
  if(lock&&!aim){const dx=lock.pos.x-P.pos.x,dz=lock.pos.z-P.pos.z,d=Math.hypot(dx,dz)||1,k=Math.min(2.4,d*.2);C.lx=damp(C.lx||0,dx/d*k,4,dt);C.lz=damp(C.lz||0,dz/d*k,4,dt)}else{C.lx=damp(C.lx||0,0,4,dt);C.lz=damp(C.lz||0,0,4,dt)}
  focus.x+=C.lx;focus.z+=C.lz;
  const cp=Math.cos(P.camPitch),sp=Math.sin(P.camPitch);fwd.set(-Math.sin(camYaw)*cp,-sp,-Math.cos(camYaw)*cp);right.set(Math.cos(camYaw),0,-Math.sin(camYaw));
  piv.copy(focus);piv.y+=C.high+C.lift*C.dist;piv.addScaledVector(right,C.side);
  /* look for something solid behind: anything thick (a house, a cliff) stops the camera; posts, trunks and boulders it may look past */
  let free=dist,run=0,start=0,soft=true,leafy=0;const n=Math.ceil(dist/.6);trees(dist+4.5);
  for(let i=1;i<=n;i++){const d=dist*i/n,x=piv.x-fwd.x*d,y=piv.y-fwd.y*d,z=piv.z-fwd.z*d;
   if(y<ground(x,z)-1.6){free=Math.max(1.3,d-.6);soft=false;break} /* a real hillside: come closer. Shallow ones are handled by rising. */
   if(blockedAt(x,y,z)){if(!run)start=d;run++;if(d-start>2.4){free=Math.max(1.3,start-.7);soft=false;break}}else run=0;
   if(near.length&&d>1.6&&!leafy&&inTop(x,y,z))leafy=d}
  if(run>0&&free===dist)free=Math.max(1.6,start-.7); /* do not stop inside a post */
  /* leaves: come in under them, unhurried, and never closer than still feels like a follow camera */
  if(leafy&&leafy-.9<free){const f=Math.max(tall?3.7:3.3,leafy-.9);if(f<free){free=f;soft=true}}
  C.dist=free<C.dist?damp(C.dist,free,free<dist-.01?(soft?4.5:11):kz,dt):damp(C.dist,free,Math.min(kz,aim?kz:2.2),dt);
  want.copy(piv).addScaledVector(fwd,-C.dist);
  /* never underground: rise smoothly, and always at least enough */
  let need=0;for(let i=0;i<5;i++){const a=i*1.2566,r=i?.55:0;need=Math.max(need,ground(want.x+Math.sin(a)*r,want.z+Math.cos(a)*r)+.38-want.y)}
  const w=G.world.waterAt(want.x,want.z);if(w!==null&&!P.diving)need=Math.max(need,w+.35-want.y);
  C.raise=need>C.raise?damp(C.raise,need,16,dt):damp(C.raise,Math.max(0,need),4,dt);if(snap)C.raise=Math.max(0,need);
  want.y+=Math.max(C.raise,need*.999);
  /* under the water with you, once you are well below */
  C.sub=damp(C.sub||0,P.diving&&w!==null?1:0,5,dt);if(C.sub>.02&&w!==null){const low=Math.max(ground(want.x,want.z)+.4,w-.55);if(want.y>low)want.y+=(low-want.y)*C.sub}
  live.pos.copy(want);
  if(C.raise>.001||C.sub>.02){tmp.copy(piv);const dx=tmp.x-want.x,dy=tmp.y-want.y,dz=tmp.z-want.z;if(dx*dx+dz*dz>.02){mat.lookAt(want,tmp,UP);live.q.setFromRotationMatrix(mat)}else dirQuat()}else dirQuat();
  live.fov=baseFov*C.fovK;C.snapNow=false;
  /* scenes */
  if(C.blend<1)C.blend=C.blendT<=0?1:Math.min(1,C.blend+dt/C.blendT);
  const T=C.shotOn?goal:live,tf=C.shotOn?(goal.fov||baseFov):live.fov;
  if(C.blend<1){const e=C.blend*C.blend*(3-2*C.blend);cam.position.lerpVectors(from.pos,T.pos,e);cam.quaternion.slerpQuaternions(from.q,T.q,e);setFov(lerp(from.fov,tf,e));const gy=ground(cam.position.x,cam.position.z)+.3;if(cam.position.y<gy)cam.position.y=gy}
  else{cam.position.copy(T.pos);cam.quaternion.copy(T.q);setFov(tf)}
  if(kick.t<.2){kick.t+=dt;const q=clamp(kick.t/.2,0,1);setFov(cam.fov-1.5*kick.k*(q<.2?q/.2:Math.pow(1-(q-.2)/.8,2)))}
  tmp.set(P.pos.x,P.pos.y+h*.6,P.pos.z);C.near=!C.shotOn&&cam.position.distanceTo(tmp)<Math.max(.95,P.radius+.55);
  cam.updateMatrixWorld()};
 function dirQuat(){tmp.set(0,0,0);mat.lookAt(tmp,fwd,UP);live.q.setFromRotationMatrix(mat)}
 function setFov(f){if(Math.abs(cam.fov-f)>.02){cam.fov=f;cam.updateProjectionMatrix()}}
 function guardian(){const g=G.battle&&G.battle.guardian;if(g&&g.pos)return g;if(g&&g.w&&g.w.pos)return g.w;for(const w of G.wild&&G.wild.list||[])if(w.guardian&&w.pos&&Math.hypot(w.pos.x-P.pos.x,w.pos.z-P.pos.z)<45)return w;return null}
 return C}
