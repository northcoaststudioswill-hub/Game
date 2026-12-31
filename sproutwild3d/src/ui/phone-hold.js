/* Will and the thing in his hand: the poses, the 3D phone, and where the camera goes when he takes it out.
   createHold(G) -> {take(), away(), selfie(on), prop, spot(kind,{x,w}) -> {pos,look,fov}, turn(dx), yaw, lens(o,{far,low}) , rect() -> where the little phone is on the glass} */
import {THREE,clamp,angDiff,part,merge,MAT,GLOWMAT} from '../core/kit.js';import {LOOP,H,elbow} from '../actors/chars-poses.js';import {rbox,cylr} from '../actors/chars-geo.js';import {CX,CY,HZ,NX,NY,NZ,SX} from '../actors/chars-rig.js';
const {sin,cos,PI}=Math;
/* looking down at it, one thumb busy. c.st: his own measures, so it fits anybody */
LOOP.phone=(P,c,t)=>{const tap=Math.max(0,sin(t*5.3))*(sin(t*.7+c.seed)>.1?1:0);P[SX]+=.03;P[CX]+=.05;P[NX]+=.24+.03*sin(t*.9);P[NZ]+=.05*sin(t*.45);P[HZ]+=.03*sin(t*.5);H(c,1,0,-.055,c.sy-.2*c.q,c.F+.25,.35,.5,-.35);H(c,0,0,.075,c.sy-.2*c.q+tap*.012,c.F+.24-tap*.012,.35,-.55,.4);elbow(c,1,-.9,-1,-.3);elbow(c,0,.9,-1,-.3);c.down=.75};
/* a nod, for people who only need you to nod */
export const NOD={t:0};
/* held out at arm's length. The hand is at the edge of the picture; the lens is where the phone is */
LOOP.selfie=(P,c,t)=>{const b=sin(t*1.7+c.seed);if(NOD.t>0&&c.st.will)P[NX]+=.42*Math.abs(sin((.55-NOD.t)/.55*PI*2));P[SX]-=.04;P[CX]-=.03;P[CY]-=.18;P[NY]+=.1;P[NX]-=.05+.02*b;P[NZ]+=.06*sin(t*.6);H(c,1,0,-.27,c.sy-.02+.008*b,c.F+.52,.1,.1,-.5);elbow(c,1,-.7,-1,0);H(c,0,0,c.ax+.05,c.hip+.1,.05,1.2,0,.3);elbow(c,0,.6,-.6,-.7)};
export function createHold(G){
 const V=()=>new THREE.Vector3(),o={pos:V(),look:V(),t:0,fov:44},v=V(),w=V(),fwd=V(),P=()=>G.player;let prop=null,screen=null,yaw0=0,off=0,on=false;
 function build(){const b=[part(rbox(.105,.205,.02,{},.22,12,6),'#24222e'),part(rbox(.111,.045,.024,{p:[0,.055,0],r:[0,0,.32]},.12,8,4),'#d8cba4'),part(rbox(.034,.034,.012,{p:[.027,.07,-.012]},.3,8,4),'#14101e'),part(cylr(.01,.01,.014,8,{p:[.027,.07,-.014],r:[PI/2,0,0]}),'#6a88a8')];
  prop=new THREE.Mesh(merge(b),MAT);prop.castShadow=true;screen=new THREE.Mesh(part(new THREE.PlaneGeometry(.09,.18),'#bfe9ff'),GLOWMAT);screen.position.z=.0125;prop.add(screen);prop.visible=false}
 const S={get prop(){return prop},get yaw(){return P().yaw},
  /* he turns to where you are and gets it out */
  take(){if(!prop)build();const m=P().model;on=true;off=0;m.root.add(prop);prop.position.set(-.01,1.03,.45);prop.rotation.set(-.75,PI,0);/* its glass to him */prop.visible=true;m.play&&m.play('phone')},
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
  rect(){if(!prop||!prop.parent)return null;prop.updateWorldMatrix(true,false);v.set(0,.1025,0).applyMatrix4(prop.matrixWorld).project(G.camera);w.set(0,-.1025,0).applyMatrix4(prop.matrixWorld).project(G.camera);const W=innerWidth,H_=innerHeight,ax=(v.x+1)/2*W,ay=(1-v.y)/2*H_,bx=(w.x+1)/2*W,by=(1-w.y)/2*H_;return{x:(ax+bx)/2,y:(ay+by)/2,h:Math.max(20,Math.hypot(ax-bx,ay-by)),r:Math.atan2(ax-bx,-(ay-by))}}};return S}
