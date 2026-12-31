/* Throwing: tap = throw at the best thing ahead, hold = over-the-shoulder aim with an arc, release throws. Also battle lock-on. */
import {THREE,ball,tor,mesh,part,clamp,damp,angDiff} from '../core/kit.js';import {TYPES} from '../core/data.js';
const WHITE=new THREE.Color('#ffffff'),V=()=>new THREE.Vector3(),HOLD=.17,RANGE=30;
export function createPlayerAim(G,P,I){
 const A=P.aim={active:false,origin:V(),dir:new THREE.Vector3(0,0,-1),target:null,point:V(),arcAt};
 const D=22,dotMat=new THREE.MeshBasicMaterial({color:'#fff6c8',transparent:true,opacity:.95,depthWrite:false,toneMapped:false,fog:false}),dots=new THREE.InstancedMesh(ball(.07,1),dotMat,D);dots.frustumCulled=false;dots.visible=false;dots.renderOrder=5;G.scene.add(dots);
 const ringMat=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85,depthWrite:false,depthTest:false,toneMapped:false,fog:false}),ring=new THREE.Mesh(tor(.5,.045,28).rotateX(Math.PI/2),ringMat);ring.visible=false;ring.renderOrder=5;G.scene.add(ring);
 const m4=new THREE.Matrix4(),v=V(),c=V(),best={t:null,wild:false},col=new THREE.Color();let hold=-1,t=0,unlockedByHand=false,lastBattle=false,lost=0;
 const alive=w=>w&&w.pos&&!(w.hp<=0)&&w.state!=='calm'&&w.state!=='gone'&&!w.gone;
 const centre=(o,out)=>{out.copy(o.pos);const h=o.height||o.model&&o.model.height||(o.gate?1.6:o.kind==='tree'?3.2:1.2); /* same heights as sprouts.js, so the preview is the throw */return out.setY(o.pos.y+Math.min(h*.55,2.2))};
 A.centre=centre;
 /* point along the arc, k 0..1. The sprout systems can use the same curve so the preview tells the truth. */
 function arcAt(k,out,from=A.origin,to=A.point){const d=Math.hypot(to.x-from.x,to.z-from.z),h=.5+d*.13;out.lerpVectors(from,to,k);out.y+=4*h*k*(1-k);return out}
 /* the best throwable near a ray: least angle off, nearer wins ties. Fills best. */
 function search(ox,oy,oz,dx,dy,dz,cone,range,flat){best.t=null;best.wild=false;let bs=1e9;
  const test=(o,wild,rad)=>{centre(o,c);let ax=c.x-ox,ay=c.y-oy,az=c.z-oz;if(flat)ay=0;const d=Math.hypot(ax,ay,az);if(d<.4||d>range)return;
   if(Math.hypot(c.x-P.pos.x,c.z-P.pos.z)>RANGE)return;
   const ang=Math.acos(clamp((ax*dx+ay*dy+az*dz)/d,-1,1)),size=Math.atan((wild?(o.model&&o.model.radius||.6):rad||.6)/d),off=Math.max(0,ang-size);if(off>cone)return;
   const s=off/cone+d/range*(flat?1.3:.35)+(wild?0:.45);if(s<bs){bs=s;best.t=o;best.wild=wild}};
  for(const w of G.wild&&G.wild.list||[])if(alive(w))test(w,true);
  const gd=G.battle&&G.battle.guardian;if(gd&&gd.pos&&alive(gd)&&!(G.wild.list||[]).includes(gd))test(gd,true);
  const N=G.flora&&G.flora.nodes||[];for(let i=0;i<N.length;i++){const n=N[i];if(n.alive===false||!n.pos)continue;const x=n.pos.x-P.pos.x,z=n.pos.z-P.pos.z;if(x*x+z*z<324)test(n,false)}
  /* thorns, boulders and fires that cover a sprout patch */
  const pt=G.sprouts&&G.sprouts.gates||[];for(let i=0;i<pt.length;i++){const g=pt[i].gate;if(g&&g.alive&&Math.abs(g.pos.x-P.pos.x)<RANGE&&Math.abs(g.pos.z-P.pos.z)<RANGE)test(g,false,g.r*.7)}
  return best.t}
 function face(x,z,now){const y=Math.atan2(x-P.pos.x,z-P.pos.z);if(now)P.yaw=y;I.faceT=.35;I.faceYaw=y}
 function hand(out){const s=Math.sin(P.yaw),k=Math.cos(P.yaw);return out.set(P.pos.x-k*.5+s*.3,P.pos.y+1.3,P.pos.z+s*.5+k*.3)}
 function release(target){if(P.model.play)P.model.play('throw');G.audio.play&&G.audio.play('throw',{pos:P.pos,vol:.7});P.noise=Math.max(P.noise,.25);hand(A.origin);G.sprouts.throwAt(target||A.point.clone())}
 function quick(){let o=P.locked&&alive(P.locked)?P.locked:null;const fx=-Math.sin(P.camYaw),fz=-Math.cos(P.camYaw);
  if(!o)o=search(P.pos.x,P.pos.y,P.pos.z,fx,0,fz,.75,18,true);
  if(o){centre(o,A.point);A.target=o}else{A.target=null;const x=P.pos.x+fx*9,z=P.pos.z+fz*9;A.point.set(x,G.world.groundAt(x,z,P.pos.y+2),z)}
  face(A.point.x,A.point.z,true);release(o)}
 function stop(){A.active=false;A.target=null;dots.visible=ring.visible=false;hold=-1}
 A.cancel=stop;
 A.update=(dt,can)=>{const inp=G.input;t+=dt;
  if(!can||P.bonded||P.swimming||P.gliding||I.dodge>0){if(hold>=0||A.active)stop();return}
  if(inp.pressed('throw'))hold=0;
  if(hold<0)return;
  if(A.active&&(inp.pressed('dodge')||inp.pressed('bond'))){stop();return}
  if(inp.held('throw')){hold+=dt;if(hold>HOLD&&!A.active){A.active=true;if(P.locked){centre(P.locked,c);const d=Math.hypot(c.x-P.pos.x,c.z-P.pos.z);P.camYaw=Math.atan2(-(c.x-P.pos.x),-(c.z-P.pos.z));P.camPitch=clamp(-Math.atan2(c.y-P.pos.y-1.6,d),-.6,.8)}else P.camPitch=clamp(P.camPitch-.18,-.6,.6)}}
  if(inp.released('throw')||!inp.held('throw')){if(A.active){const o=A.target;face(A.point.x,A.point.z,true);release(o);stop()}else{stop();quick()}return}};
 /* after the camera has moved: work out where the throw goes and draw it */
 A.draw=dt=>{if(!A.active)return;const cam=G.camera,dev=G.input.device,touch=dev==='touch',cone=touch?.2:dev==='pad'?.14:.06;
  A.dir.set(-Math.sin(P.camYaw)*Math.cos(P.camPitch),-Math.sin(P.camPitch),-Math.cos(P.camYaw)*Math.cos(P.camPitch));
  const o=search(cam.position.x,cam.position.y,cam.position.z,A.dir.x,A.dir.y,A.dir.z,cone,RANGE+4,false);A.target=o;
  if(o){centre(o,A.point);
   /* pull the view softly towards it unless the thumb is moving fast */
   const k=(touch?3.2:dev==='pad'?2:0)*(best.wild?1:.45);if(k){const dx=A.point.x-cam.position.x,dy=A.point.y-cam.position.y,dz=A.point.z-cam.position.z,e=1-Math.exp(-k*dt);P.camYaw+=angDiff(P.camYaw,Math.atan2(-dx,-dz))*e;P.camPitch+=(-Math.atan2(dy,Math.hypot(dx,dz))-P.camPitch)*e}}
  else{const hit=ray(cam.position,A.dir,RANGE+4);if(hit)A.point.copy(hit);else{A.point.copy(cam.position).addScaledVector(A.dir,RANGE);A.point.y=Math.max(A.point.y-6,G.world.heightAt(A.point.x,A.point.z))}
   const d=Math.hypot(A.point.x-P.pos.x,A.point.z-P.pos.z);if(d>RANGE){const k=RANGE/d;A.point.x=P.pos.x+(A.point.x-P.pos.x)*k;A.point.z=P.pos.z+(A.point.z-P.pos.z)*k;A.point.y=Math.max(G.world.heightAt(A.point.x,A.point.z),0)}}
  hand(A.origin);col.set(TYPES[G.sprouts.type||0].l).lerp(WHITE,.45);dotMat.color.copy(col);ringMat.color.set(o?(best.wild?'#ffe680':'#c8f0ff'):'#ffffff');
  const flow=(t*1.1)%1;for(let i=0;i<D;i++){const k=(i+flow)/D;arcAt(k,v);const s=(1+Math.min(1.6,k*Math.hypot(A.point.x-P.pos.x,A.point.z-P.pos.z)*.07))*(1-k*.25)*(k<.08?k/.08:1);m4.makeScale(s,s,s);m4.setPosition(v);dots.setMatrixAt(i,m4)}dots.instanceMatrix.needsUpdate=true;dots.visible=true;
  ring.visible=true;const r=o?(o.gate?o.r:o.model&&o.model.radius||.7)*2+.35:.9,p=1+.07*Math.sin(t*9);ring.scale.set(r*p,1,r*p);if(o)ring.position.set(o.pos.x,o.pos.y+.12,o.pos.z);else ring.position.set(A.point.x,A.point.y+.12,A.point.z)};
 function ray(o,d,max){if(G.world.rayGround){const h=G.world.rayGround(o,d,max);if(h)return h;return null}let p=0;for(let s=.5;s<max;s+=.5+s*.02){const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s;if(y<G.world.heightAt(x,z)){const k=(p+s)/2;return v.set(o.x+d.x*k,o.y+d.y*k,o.z+d.z*k)}p=s}return null}
 /* ---- lock-on ---- */
 function nearestFoe(not){let b=null,bd=28;const L=G.battle&&G.battle.active&&G.battle.foes&&G.battle.foes.length?G.battle.foes:G.wild&&G.wild.list||[];const fx=-Math.sin(P.camYaw),fz=-Math.cos(P.camYaw);
  for(const w of L){const q=w&&w.pos?w:null;if(!alive(q)||q===not)continue;const dx=q.pos.x-P.pos.x,dz=q.pos.z-P.pos.z,d=Math.hypot(dx,dz),f=(dx*fx+dz*fz)/(d||1),s=d*(f>.4?1:1.7)*(q.state==='fight'?.6:1);if(d<28&&s<bd){bd=s;b=q}}return b}
 A.lock=dt=>{const bat=!!(G.battle&&G.battle.active);if(bat&&!lastBattle)unlockedByHand=false;if(!bat&&lastBattle&&P.locked&&P.autoLocked)P.locked=null;lastBattle=bat;
  if(P.locked){const d=Math.hypot(P.locked.pos.x-P.pos.x,P.locked.pos.z-P.pos.z),listed=!G.wild.list||G.wild.list.includes(P.locked)||P.locked===(G.battle&&G.battle.guardian)||(G.battle&&G.battle.foes||[]).includes(P.locked);
   lost=alive(P.locked)&&listed&&d<36?0:lost+dt;if(lost>.15){lost=0;P.locked=bat?nearestFoe(P.locked):null}}
  if(G.input.pressed('lock')){if(P.locked){P.locked=null;unlockedByHand=true}else{P.locked=nearestFoe();P.autoLocked=false;unlockedByHand=false;if(!P.locked)P.camTo=P.yaw+Math.PI}}
  if(bat&&!P.locked&&!unlockedByHand&&G.input.device==='touch'){P.locked=nearestFoe();P.autoLocked=!!P.locked}};
 return A}
