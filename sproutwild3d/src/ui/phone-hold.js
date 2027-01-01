/* Will and the thing in his hand: the poses, the 3D phone, and where the camera goes when he takes it out.
   createHold(G) -> {take(), away(), selfie(on), prop, spot(kind,{x,w}) -> {pos,look,fov}, turn(dx), yaw, lens(o,{far,low}) , rect() -> where the little phone is on the glass} */
import {THREE,clamp,angDiff,part,merge,MAT,GLOWMAT} from '../core/kit.js';import {LOOP,WALKS,H,elbow} from '../actors/chars-poses.js';import {rbox,cylr,tube} from '../actors/chars-geo.js';import {CX,CY,HZ,NX,NY,NZ,SX} from '../actors/chars-rig.js';
const {sin,cos,PI}=Math;
/* A PHONE IN A HAND. grab(ph,model,side,{a,up,s}): it hangs on the hand itself, its back on the palm, the thumb over the near edge and the finger tips round the far one, so it goes wherever the
   hand goes. a: how far the fingers point up its back, up: how far its middle is above the palm, s its size (k: only for the hand, when the thing is wider than Will's), o: a thicker hand. drop(ph) takes it out again. The palm looks where the glass looks (PALM below). */
const FIST={};
function fist(side,c,up,s,a,o){const k=[side,c,up,s,a,o].join();if(FIST[k])return FIST[k];const m=side==='R'?1:-1,w=.0525*s,e=.0125*s,T=(p,r)=>part(tube(p,r,{n:7,steps:7}),c),g=[T([[m*(w-.02),-up-.022,-.024-o],[m*(w+.011),-up-.008,-.012],[m*(w+.009),-up+.012,e+.004],[m*(w-.018),-up+.032,e+.011],[m*(w-.038),-up+.043,e+.009]],[.018,.0175,.016,.0145,.0095])];
 for(let i=0;i<4;i++){const y=-up+Math.min(.034,w*Math.tan(a)*.8)+(i-1.5)*.0215;g.push(T([[-m*.022,y-.022*sin(a),-.02-o],[-m*(w-.006),y-.003,-.018],[-m*(w+.01),y,-.002],[-m*(w-.006),y+.002,e+.007]],[.0125,.0125,.0122,.0095]))}return FIST[k]=merge(g)}
export function grab(ph,model,side='R',{a=.6,up=.062,s=1,k:q=1,o=0}={}){const m=side==='R'?1:-1,L=model.mesh.skeleton.bones,b=L.find(q=>q.name==='hand'+side),g=model.mesh.geometry,k=L.indexOf(b);let c=model._skin||(model.id==='BOTTIE'?model._skin='#a4a8b4':0)/* steel */;if(!c){const S=g.attributes.skinIndex,C=g.attributes.color;for(let i=0;i<S.count&&!c;i++)if(S.getX(i)===k)c=model._skin='#'+new THREE.Color(C.getX(i),C.getY(i),C.getZ(i)).getHexString()}
 b.add(ph);ph.scale.setScalar(s);ph.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,m*cos(a),m*sin(a)),new THREE.Vector3(0,-sin(a),cos(a)),new THREE.Vector3(m,0,0)));ph.position.set(m*(.017+.012*s+o),-.06-sin(a)*up,.012+cos(a)*up);
 let f=ph.userData.fist;if(!f){f=ph.userData.fist=new THREE.Mesh(fist(side,c,up,s*q,a,o),MAT);f.castShadow=true;ph.add(f)}f.geometry=fist(side,c,up,s*q,a,o);f.scale.setScalar(1/s);f.visible=true;return ph}
export const drop=ph=>{if(ph.userData.fist)ph.userData.fist.visible=false;if(ph.parent)ph.parent.remove(ph);return ph};
/* the glass to his eyes, its top a little away from him, the right hand under it; the other one taps. c.st: his own measures, so it fits anybody */
export const PALM=[-.438,1.146,.817];
export function look(P,c,t){const tap=Math.max(0,sin(t*5.3))*(sin(t*.7+c.seed)>.1?1:0);P[SX]+=.03;P[CX]+=.05;P[NX]+=.24+.03*sin(t*.9);H(c,1,0,-.02,c.sy-.13*c.q,c.F+.21,...PALM);H(c,0,0,.085,c.sy-.12*c.q-tap*.006,c.F+.19+tap*.012,.35,-1.0,.5);elbow(c,1,-.9,-1,-.3);elbow(c,0,.9,-1,-.3);c.down=.75}
LOOP.phone=(P,c,t)=>{look(P,c,t);P[NZ]+=.05*sin(t*.45);P[HZ]+=.03*sin(t*.5)};
/* taken out in the middle of a run: it stays in his hand while he comes to a stop */WALKS.phone=WALKS.selfie=1;
/* a nod, for people who only need you to nod */
export const NOD={t:0};
/* held out at arm's length. The hand is at the edge of the picture; the lens is where the phone is */
LOOP.selfie=(P,c,t)=>{const b=sin(t*1.7+c.seed);if(NOD.t>0&&c.st.will)P[NX]+=.42*Math.abs(sin((.55-NOD.t)/.55*PI*2));P[SX]-=.04;P[CX]-=.03;P[CY]-=.18;P[NY]+=.1;P[NX]-=.05+.02*b;P[NZ]+=.06*sin(t*.6);H(c,1,0,-.27,c.sy-.02+.008*b,c.F+.52,-.532,.822,.535)/* the glass to his face: somebody may see him from outside */;elbow(c,1,-.7,-1,0);H(c,0,0,c.ax+.05,c.hip+.1,.05,1.2,0,.3);elbow(c,0,.6,-.6,-.7)};
export function createHold(G){
 const V=()=>new THREE.Vector3(),o={pos:V(),look:V(),t:0,fov:44},v=V(),w=V(),fwd=V(),P=()=>G.player;let prop=null,screen=null,yaw0=0,off=0,on=false;
 function build(){const b=[part(rbox(.105,.205,.02,{},.22,12,6),'#24222e'),part(rbox(.111,.045,.024,{p:[0,.055,0],r:[0,0,.32]},.12,8,4),'#d8cba4'),part(rbox(.034,.034,.012,{p:[.027,.07,-.012]},.3,8,4),'#14101e'),part(cylr(.01,.01,.014,8,{p:[.027,.07,-.014],r:[PI/2,0,0]}),'#6a88a8')];
  prop=new THREE.Mesh(merge(b),MAT);prop.castShadow=true;screen=new THREE.Mesh(part(new THREE.PlaneGeometry(.09,.18),'#bfe9ff'),GLOWMAT);screen.position.z=.0125;prop.add(screen);prop.visible=false}
 const S={get prop(){return prop},get yaw(){return P().yaw},
  /* he turns to where you are and gets it out */
  take(){if(!prop)build();const m=P().model;on=true;off=0;grab(prop,m);/* its glass to him */prop.visible=true;m.play&&m.play('phone')},
  /* out of the hand, put down somewhere on him: x y z and a turn, from his feet */
  lay(x,y,z,rx,ry,rz){P().model.root.add(prop);if(prop.userData.fist)prop.userData.fist.visible=false;prop.scale.setScalar(1);prop.position.set(x,y,z);prop.rotation.set(rx,ry,rz)},
  selfie(k){const m=P().model;m.play&&m.play(k?'selfie':'phone');if(prop)prop.visible=!k},
  hide(k){if(prop)prop.visible=!k},
  pose(n){const m=P().model;return m.play?m.play(n):0},
  away(){on=false;const m=P().model;m.play&&m.play(null);if(prop){prop.visible=false;prop.parent&&prop.parent.remove(prop)}P().shot(null,.5)},
  /* a clear place for the camera, as near as can be to where it already is (or to the angle from), and Will turned to it */
  face(d,up,from){const p=P().pos,cam=G.camera.position,a0=from===undefined?Math.atan2(cam.x-p.x,cam.z-p.z):from;for(let i=0;i<14;i++){const a=a0+(i%2?1:-1)*(i+1>>1)*.42,y=p.y+up;let ok=true;for(let k=1;k<=5&&ok;k++){const q=d*k/5*1.1,x=p.x+sin(a)*q,z=p.z+cos(a)*q;if(G.world.heightAt(x,z)>p.y+up*(.2+.8*k/5)-.25)ok=false;else{w.set(x,y-.6,z);G.world.collide(w,.2);if(Math.abs(w.x-x)+Math.abs(w.z-z)>.03)ok=false}}if(ok)return a}return a0},
  /* where Will's face should stand on the glass: nx, ny from -1 to 1 */
  frame(a,{d=1.5,h=1.05,fov=44,nx=0,ny=.6,turn=.35,aim=1.42}={}){const p=P().pos,asp=innerWidth/innerHeight,T=Math.tan(fov*PI/360);yaw0=a+turn;P().yaw=yaw0;o.pos.set(p.x+sin(a)*d,p.y+h,p.z+cos(a)*d);const y=p.y+aim,dd=d;/* step the look point aside so that the face lands where it is wanted */
   const rx=cos(a),rz=-sin(a),ox=-nx*T*asp*dd,oy=-ny*T*dd;o.look.set(p.x+rx*ox,y+oy,p.z+rz*ox);o.fov=fov;return o},
  /* the front camera. far: how long the arm is, low: how far under the eyes, side: off to one side */
  lens({far=.8,low=.12,side=.12,fov=58,aim=1.4,t=0,sway=1,dx=0}={}){const p=P().pos,T=G.time,a=P().yaw+side,q=sway*.012;o.pos.set(p.x+sin(a)*far+sin(T*1.3)*q,p.y+aim-low+sin(T*1.9)*q,p.z+cos(a)*far);o.look.set(p.x+sin(T*.8)*q*.6+cos(a)*dx,p.y+aim+.02,p.z-sin(a)*dx);o.fov=fov;o.t=t;return o},
  turn(dx){off+=dx;P().yaw+=dx},
  /* the little phone on the glass, in pixels */
  rect(){if(!prop||!prop.parent)return null;prop.updateWorldMatrix(true,false);v.set(0,.1025,0).applyMatrix4(prop.matrixWorld).project(G.camera);w.set(0,-.1025,0).applyMatrix4(prop.matrixWorld).project(G.camera);const W=innerWidth,H_=innerHeight,ax=(v.x+1)/2*W,ay=(1-v.y)/2*H_,bx=(w.x+1)/2*W,by=(1-w.y)/2*H_;/* behind the camera, or far outside the picture: as if it were not there */if(!(Math.abs(v.z)<1&&Math.abs(w.z)<1)||Math.abs(ax-W/2)>W||Math.abs(ay-H_/2)>H_)return null;return{x:(ax+bx)/2,y:(ay+by)/2,h:Math.max(20,Math.hypot(ax-bx,ay-by)),r:Math.atan2(ax-bx,-(ay-by))}}};return S}
