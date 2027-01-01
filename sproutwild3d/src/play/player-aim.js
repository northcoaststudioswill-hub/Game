/* Throwing: tap = throw at the best thing ahead, hold = over-the-shoulder aim with an arc, release throws. Also battle lock-on.
   One truth for the dots and the throw: A.hand() says where it leaves, A.solve() walks the arc and says where it stops, A.cut() is what stops it.
   A.ready: a hand is up (pressed, aiming, or about to let go). A.blocked: something solid is in the way. A.h: how high the arc bows. */
import {THREE,ball,tor,mesh,part,clamp,damp,angDiff} from '../core/kit.js';import {TYPES} from '../core/data.js';
const WHITE=new THREE.Color('#ffffff'),V=()=>new THREE.Vector3(),HOLD=.17,RANGE=30,FIRE=.033; /* FIRE: from letting go to the sprout leaving the hand, on the swing */
export function createPlayerAim(G,P,I){
 const A=P.aim={active:false,origin:V(),dir:new THREE.Vector3(0,0,-1),target:null,point:V(),arcAt,h:1,ready:false,blocked:false,stop:1,hit:0,end:V()};
 const D=22,dotMat=new THREE.MeshBasicMaterial({color:'#fff6c8',transparent:true,opacity:.95,depthWrite:false,toneMapped:false,fog:false}),dots=new THREE.InstancedMesh(ball(.07,1),dotMat,D);dots.frustumCulled=false;dots.visible=false;dots.renderOrder=5;G.scene.add(dots);
 const ringMat=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85,depthWrite:false,depthTest:false,toneMapped:false,fog:false}),ring=new THREE.Mesh(tor(.5,.045,28).rotateX(Math.PI/2),ringMat);ring.visible=false;ring.renderOrder=5;G.scene.add(ring);
 const m4=new THREE.Matrix4(),v=V(),c=V(),best={t:null,wild:false},col=new THREE.Color();let hold=-1,t=0,unlockedByHand=false,lastBattle=false,lost=0,low=0,look=0,redK=0,skipA=null,skipB=null;
 const fire={on:false,t:0,target:null,point:V(),played:false},probe=V(),q0=V(),RED=new THREE.Color('#8f3a30'),PINK=new THREE.Color('#ff8fb4');
 const alive=w=>w&&w.pos&&!(w.hp<=0)&&w.state!=='calm'&&w.state!=='gone'&&!w.gone;
 const centre=(o,out)=>{out.copy(o.pos);if(o.mark){/* a mark: its exact point, or the middle of its near side if it is big */out.y+=Math.min(o.h*.55,2);const d=o.r>1?Math.hypot(P.pos.x-out.x,P.pos.z-out.z):0,k=d>1?Math.min(o.r*.8,d-1)/d:0;out.x+=(P.pos.x-out.x)*k;out.z+=(P.pos.z-out.z)*k;return out}const h=o.height||o.model&&o.model.height||(o.gate?1.6:o.kind==='tree'?3.2:1.2); /* same heights as sprouts.js, so the preview is the throw */return out.setY(o.pos.y+Math.min(h*.55,2.2))};
 A.centre=centre;
 /* point along the arc, k 0..1. The sprout systems can use the same curve so the preview tells the truth. */
 const bow=d=>.5+d*.13;
 function arcAt(k,out,from=A.origin,to=A.point,h=A.h){out.lerpVectors(from,to,k);out.y+=4*h*k*(1-k);return out}
 /* what is at this point of the path: 0 nothing, 1 the ground, a roof or water, 2 a wall, a trunk or a rock. The thing you are throwing at never counts as in the way */
 A.gap=0;A.cut=(x,y,z,o,wet,high)=>{const W=G.world;if(!high){A.gap=y-W.groundAt(x,z,y-.2);if(A.gap<.05)return 1}if(wet&&!high){const l=W.waterAt(x,z);if(l!==null&&y<l)return 1}
  if(o&&o.pos){const r=(o.r||o.radius||o.model&&o.model.radius||.6)+.6,ax=o.pos.x-x,az=o.pos.z-z;if(ax*ax+az*az<r*r)return 0}
  if(W.dome.cuts(x,y,z))return 2;probe.set(x,y-.55,z);W.collide(probe,.1);return Math.abs(probe.x-x)+Math.abs(probe.z-z)>.001?2:0};
 function walk(from,to,h,o){const d=Math.hypot(to.x-from.x,to.z-from.z),n=clamp(Math.ceil((d+h)/.32),8,110);let a=0,sure=0;A.stop=1; /* sure: well above the land up to here, so no need to ask again (asking is dear) */A.hit=0;
  for(let i=1;i<=n;i++){const k=i/n;arcAt(k,q0,from,to,h);if(k*d<.3&&d>1&&q0.y>G.world.groundAt(q0.x,q0.z,q0.y)+.05){a=k;continue}const s=k*(d+h),c0=A.cut(q0.x,q0.y,q0.z,o,k>.5,s<sure);if(s>=sure&&!c0)sure=s+A.gap*.4;
   if(c0){let b=k,hit=c0;for(let j=0;j<4;j++){const m=(a+b)/2;arcAt(m,q0,from,to,h);const c1=A.cut(q0.x,q0.y,q0.z,o,m>.5);if(c1){b=m;hit=c1}else a=m}A.stop=b;A.hit=hit;break}a=k}
  arcAt(A.stop,A.end,from,to,h);const far=Math.hypot(A.end.x-to.x,A.end.z-to.z);A.blocked=A.hit===2?far>.35:A.hit===1?far>1:false;return!A.blocked}
 /* the flat throw first; if something is in the way, a high lob over it; if that will not do either, the flat one, and it is blocked */
 A.solve=(from,to,o)=>{const d=Math.hypot(to.x-from.x,to.z-from.z),h=bow(d);A.h=h;if(walk(from,to,h,o)||d<2.5)return A;A.h=h+1.4+d*.14;if(walk(from,to,A.h,o))return A;A.h=h;walk(from,to,h,o);return A};
 /* the best throwable near a ray: least angle off, nearer wins ties. Fills best. */
 function search(ox,oy,oz,dx,dy,dz,cone,range,flat){best.t=null;best.wild=false;let bs=1e9;
  const test=(o,wild,rad)=>{if(o===skipA||o===skipB)return;centre(o,c);let ax=c.x-ox,ay=c.y-oy,az=c.z-oz;if(flat)ay=0;const d=Math.hypot(ax,ay,az);if(d<.4||d>range)return;
   if(Math.hypot(c.x-P.pos.x,c.z-P.pos.z)>RANGE)return;
   const ang=Math.acos(clamp((ax*dx+ay*dy+az*dz)/d,-1,1)),size=Math.atan((wild?(o.model&&o.model.radius||.6):rad||.6)/d),off=Math.max(0,ang-size);if(off>cone)return;
   const s=off/cone+d/range*(flat?1.3:.35)+(wild?0:.45-(o.pri||0)*.5);if(s<bs){bs=s;best.t=o;best.wild=wild}};
  const mk=G.sprouts&&G.sprouts.marks||[];for(let i=0;i<mk.length;i++){const m=mk[i];if(m.aim&&(!thing()||m.src.things!==false)){const p=m.pos;if(Math.abs(p.x-P.pos.x)<m.range&&Math.abs(p.z-P.pos.z)<m.range)test(m,false,m.r)}}if(thing())return best.t;
  for(const w of G.wild&&G.wild.list||[])if(alive(w))test(w,true);
  const gd=G.battle&&G.battle.guardian;if(gd&&gd.pos&&alive(gd)&&!(G.wild.list||[]).includes(gd))test(gd,true);
  const N=G.flora&&G.flora.nodes||[];for(let i=0;i<N.length;i++){const n=N[i];if(n.alive===false||!n.pos)continue;const x=n.pos.x-P.pos.x,z=n.pos.z-P.pos.z;if(x*x+z*z<324)test(n,false)}
  /* thorns, boulders and fires that cover a sprout patch */
  const pt=G.sprouts&&G.sprouts.gates||[];for(let i=0;i<pt.length;i++){const g=pt[i].gate;if(g&&g.alive&&Math.abs(g.pos.x-P.pos.x)<RANGE&&Math.abs(g.pos.z-P.pos.z)<RANGE)test(g,false,g.r*.7)}
  return best.t}
 function face(x,z,now){const y=Math.atan2(x-P.pos.x,z-P.pos.z);if(now)P.yaw=y;I.faceT=.35;I.faceYaw=y}
 /* where it leaves the hand: a fixed spot off his shoulder, turned towards the point, so the dots and the throw always agree */
 function hand(out){let y=P.yaw;const p=fire.on?fire.point:A.active?A.point:null;if(p){const dx=p.x-P.pos.x,dz=p.z-P.pos.z;if(dx*dx+dz*dz>.5)y=Math.atan2(dx,dz)}const s=Math.sin(y),k=Math.cos(y);return out.set(P.pos.x-k*.42+s*.3,P.pos.y+1.42-low*.28,P.pos.z+s*.42+k*.3)}
 A.hand=hand;
 const thing=()=>G.sprouts&&G.sprouts.item&&G.sprouts.item(); /* a pie: only marks are worth a pie */
 const noBerry=()=>!(G.sprouts&&G.sprouts.berry);
 function release(target){if(fire.on)launch();fire.on=true;fire.t=Math.max(FIRE,G.sprouts.cooling||0);fire.target=target;fire.point.copy(A.point);fire.played=false;swing();P.noise=Math.max(P.noise,.25)}
 /* his arm starts forward from the wound-up pose, and the sprout goes with it */
 function swing(){if(fire.played||fire.t>FIRE+.001)return;fire.played=true;const m=P.model;if(m.play)m.play('throw',m.wound||0);G.audio.play&&G.audio.play('throw',{pos:P.pos,vol:.7})}
 function launch(){if(!fire.on)return;swing();hand(A.origin);const o=fire.target,S=G.sprouts;if(thing())S.throwBerry(o&&alive(o)&&o.mark?o:fire.point,thing());else if(S.berry&&S.throwBerry)S.throwBerry(fire.point);else S.throwAt(o&&alive(o)?o:fire.point.clone());fire.on=false;fire.target=null;if(P.nudge)P.nudge(.6)}
 function quick(){let o=!thing()&&P.locked&&alive(P.locked)?P.locked:null;const fx=-Math.sin(P.camYaw),fz=-Math.cos(P.camYaw);
  if(!noBerry()&&!thing()){/* a berry goes down on the grass: just short of whoever is ahead */const w=o||search(P.pos.x,P.pos.y,P.pos.z,fx,0,fz,.6,18,true)&&best.wild&&best.t;let x=P.pos.x+fx*8,z=P.pos.z+fz*8;if(w){const dx=w.pos.x-P.pos.x,dz=w.pos.z-P.pos.z,d=Math.hypot(dx,dz)||1,k=Math.max(2,d-1.8)/d;x=P.pos.x+dx*k;z=P.pos.z+dz*k}A.target=null;A.point.set(x,G.world.groundAt(x,z,P.pos.y+2),z);face(x,z,true);release(null);return}
  /* the nearest thing ahead that it can really reach; if nothing can be reached, the nearest anyway */
  if(!o){skipA=skipB=null;for(let i=0;i<3;i++){const q=search(P.pos.x,P.pos.y,P.pos.z,fx,0,fz,.75,18,true);if(!q)break;if(!o)o=q;centre(q,A.point);A.solve(hand(A.origin),A.point,q);if(!A.blocked){o=q;break}if(i)skipB=q;else skipA=q}skipA=skipB=null}
  if(o){centre(o,A.point);A.target=o}else{A.target=null;const x=P.pos.x+fx*9,z=P.pos.z+fz*9;A.point.set(x,G.world.groundAt(x,z,P.pos.y+2),z)}
  face(A.point.x,A.point.z,true);release(o)}
 function stop(){A.active=false;A.target=null;A.blocked=false;dots.visible=ring.visible=false;hold=-1;A.ready=fire.on}
 A.cancel=()=>{if(fire.on&&fire.played&&G.playing&&!P.dead&&Math.hypot(fire.point.x-P.pos.x,fire.point.z-P.pos.z)<36)launch(); /* already on its way out of the hand */fire.on=false;fire.target=null;stop();pose(0)};
 /* wound up while a finger is down; the rig eases in and out by itself */
 function pose(k){const m=P.model;if(!m.setAim)return;if(!k){m.setAim(0,P.yaw,0);return}let y=P.yaw,e=.25;if(A.active){const dx=A.point.x-A.origin.x,dz=A.point.z-A.origin.z,d=Math.hypot(dx,dz);if(d>.5){y=Math.atan2(dx,dz);e=Math.atan2(A.point.y-A.origin.y+A.h*2.4,d)}}look=damp(look,e,9,G.dt||.016);m.setAim(k,y,look)}
 A.update=(dt,can)=>{const inp=G.input;t+=dt;low=damp(low,P.sneaking?1:0,10,dt);
  if(!can||P.bonded||P.swimming||P.gliding&&!A.air){if(hold>=0||A.active||fire.on)A.cancel();else if(P.model.aimed>.01)pose(0);A.ready=false;return}
  if(fire.on){fire.t-=dt;if(!fire.played)swing();if(fire.t<=0||I.dodge>0)launch();else if(fire.played)face(fire.point.x,fire.point.z,true)}
  if(I.dodge>0){if(hold>=0||A.active)stop();pose(0);A.ready=false;return}
  if(inp.pressed('throw')){hold=0;look=.25}
  if(hold>=0&&A.active&&(inp.pressed('dodge')||inp.pressed('bond')))stop();
  else if(hold>=0){
   if(inp.held('throw')){hold+=dt;if(hold>HOLD&&!A.active&&!fire.on){A.active=true;hand(A.origin);A.point.set(P.pos.x-Math.sin(P.camYaw)*9,P.pos.y,P.pos.z-Math.cos(P.camYaw)*9);if(P.locked&&noBerry()){centre(P.locked,c);const d=Math.hypot(c.x-P.pos.x,c.z-P.pos.z);P.camYaw=Math.atan2(-(c.x-P.pos.x),-(c.z-P.pos.z));P.camPitch=clamp(-Math.atan2(c.y-P.pos.y-1.6,d),-.6,.8)}else P.camPitch=clamp(P.camPitch-.18,-.6,.6)}}
   if(inp.released('throw')||!inp.held('throw')){if(A.active){const o=A.target;face(A.point.x,A.point.z,true);release(o);stop()}else{stop();quick()}}}
  A.ready=hold>=0||fire.on;pose(hold>=0&&!fire.on?1:0)};
 /* after the camera has moved: work out where the throw goes and draw it */
 A.draw=dt=>{if(!A.active)return;const cam=G.camera,dev=G.input.device,touch=dev==='touch',cone=touch?.2:dev==='pad'?.14:.06;
  A.dir.set(-Math.sin(P.camYaw)*Math.cos(P.camPitch),-Math.sin(P.camPitch),-Math.cos(P.camYaw)*Math.cos(P.camPitch));
  const berry=!noBerry()&&!thing(),o=berry?null:search(cam.position.x,cam.position.y,cam.position.z,A.dir.x,A.dir.y,A.dir.z,cone,RANGE+4,false);A.target=o;
  if(o){centre(o,A.point);
   /* pull the view softly towards it unless the thumb is moving fast */
   const k=(touch?3.2:dev==='pad'?2:0)*(best.wild?1:.45);if(k){const dx=A.point.x-cam.position.x,dy=A.point.y-cam.position.y,dz=A.point.z-cam.position.z,e=1-Math.exp(-k*dt);P.camYaw+=angDiff(P.camYaw,Math.atan2(-dx,-dz))*e;P.camPitch+=(-Math.atan2(dy,Math.hypot(dx,dz))-P.camPitch)*e}}
  else{const hit=ray(cam.position,A.dir,RANGE+4);if(hit)A.point.copy(hit);else{A.point.copy(cam.position).addScaledVector(A.dir,RANGE);land(A.point)}
   const d=Math.hypot(A.point.x-P.pos.x,A.point.z-P.pos.z);if(d>RANGE){const k=RANGE/d;A.point.x=P.pos.x+(A.point.x-P.pos.x)*k;A.point.z=P.pos.z+(A.point.z-P.pos.z)*k;land(A.point)}}
  hand(A.origin);A.solve(A.origin,A.point,o);redK=damp(redK,A.blocked?1:0,18,dt);if(berry)col.copy(PINK);else col.set(TYPES[G.sprouts.type||0].l).lerp(WHITE,.45);col.lerp(RED,redK);dotMat.color.copy(col);ringMat.color.set(o?(best.wild?'#ffe680':'#c8f0ff'):berry?'#ffc0d4':'#ffffff');
  /* the dots run along the arc and stop where the throw would stop; the last one marks the spot */
  const end=A.stop,num=A.blocked?Math.max(5,Math.ceil(D*Math.min(1,end*1.15))):D,flow=(t*1.1)%1,len=Math.hypot(A.point.x-P.pos.x,A.point.z-P.pos.z);for(let i=0;i<D;i++){let k=Math.min(1,(i+flow)/num)*end,s;if(i>=num)s=0;else if(i===num-1&&A.blocked){k=end;s=1.8+.25*Math.sin(t*11)}else s=(1+Math.min(1.6,k*len*.07))*(1-k*.25)*(k<.08?k/.08:1);arcAt(k,v);m4.makeScale(s,s,s);m4.setPosition(v);dots.setMatrixAt(i,m4)}dots.instanceMatrix.needsUpdate=true;dots.visible=true;
  ring.visible=!A.blocked;const r=o?(o.gate?o.r:o.model&&o.model.radius||.7)*2+.35:.9,p=1+.07*Math.sin(t*9);ring.scale.set(r*p,1,r*p);if(o)ring.position.set(o.pos.x,o.pos.y+.12,o.pos.z);else ring.position.set(A.end.x,A.end.y+.12,A.end.z)};
 /* a point in the open air comes down to whatever is under it */
 const land=p=>{const l=G.world.waterAt(p.x,p.z);p.y=Math.max(G.world.groundAt(p.x,p.z,p.y),l===null?-99:l)};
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
