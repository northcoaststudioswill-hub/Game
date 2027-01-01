/* Stagehands for the asks parsley, pies, ruby, bird and sold. Everything else they use is the asks' own K (home/asks.js).
   keeper(name,make) -> on(bool)   a thing that stands from the moment an ask is taken until the asks' own keep() takes over. make(G) -> {root,update(dt)?}. A load or a new game puts it away
   dog(K) -> Louie while a scene has him: he does not move by himself then. {pos, to(x,z,v), turn(yaw), lift 0..1 (a hind leg), model, away()}
   bone(model,name)   walker(K,h,{speed}) one of our own bodies {pos,yaw,speed} along points */
import {THREE,damp,angDiff} from '../core/kit.js';import {PLACES} from './life-days.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const bone=(m,n)=>m.root.getObjectByName(n);
const ups=new Map();let hung=0;
export function keeper(name,make){return on=>{const G=window.G,had=ups.get(name);if(!on){if(had){ups.delete(name);G.scene.remove(had.root)}return}if(had)return;hang(G);const o=make(G);G.scene.add(o.root);ups.set(name,o)}}
function hang(G){if(hung)return;hung=1;const clear=()=>{for(const o of ups.values())G.scene.remove(o.root);ups.clear()};G.on('newgame',clear);G.on('loaded',clear)}
export function dog(K){const G=K.G,l=G.town.louie,m=l.model,J={};if(!m)return null;m.root.traverse(o=>{if(o.isBone)J[o.name]=o});l.stop&&l.stop();let X=l.pos.x,Z=l.pos.z,sp=2.3,v=0,yaw=l.yaw||0,want=null,leg=0,on=true;
 const d={pos:l.pos,model:m,lift:0,there:true,to(x,z,s=2.3){X=x;Z=z;sp=s;d.there=false;want=null},turn(y){want=y},set(x,z,y){l.pos.set(x,K.floor(x,z),z);X=x;Z=z;if(y!==undefined)yaw=y;d.there=true},arrive:max=>K.until(()=>d.there,max||6),off(){on=false}};
 K.every(dt=>{if(!on||G.mode!=='scene')return;const dx=X-l.pos.x,dz=Z-l.pos.z,q=Math.hypot(dx,dz);d.there=q<.14;v=damp(v,d.there?0:sp,8,dt);if(!d.there){yaw+=angDiff(yaw,Math.atan2(dx,dz))*Math.min(1,dt*9);const s=Math.min(q,v*dt);l.pos.x+=dx/q*s;l.pos.z+=dz/q*s}else if(want!==null)yaw+=angDiff(yaw,want)*Math.min(1,dt*7);
  l.pos.y=K.floor(l.pos.x,l.pos.z);m.setMove(v,{});m.update(dt);const r=m.root;r.position.copy(l.pos);r.rotation.y=yaw;leg=damp(leg,d.lift,9,dt);if(leg>.01&&J.upRR){J.upRR.rotation.z-=leg*1.25;J.upRR.rotation.x-=leg*.35}r.rotation.z=leg*.17});
 K.off(()=>{m.root.rotation.z=0});return d}
export async function walker(K,h,L,speed=2.6){for(const[x,z]of L){let t=Math.hypot(x-h.pos.x,z-h.pos.z)/speed+3;await K.until(()=>{const dt=K.G.dt||.016,dx=x-h.pos.x,dz=z-h.pos.z,q=Math.hypot(dx,dz);if(q<.12||(t-=dt)<0)return true;const s=Math.min(q,speed*dt);h.speed=speed;h.yaw+=angDiff(h.yaw,Math.atan2(dx,dz))*Math.min(1,dt*9);h.pos.x+=dx/q*s;h.pos.z+=dz/q*s;h.pos.y=K.floor(h.pos.x,h.pos.z);return false})}h.speed=0}
/* somebody is wanted at a place. Unseen he is simply there; else he comes from the nearest of these corners nobody looks at */
/* two sent for in the same moment do not set out from the same spot */const last=[];let li=0;
export async function fetch(K,id,to,o={},from=[]){const G=K.G,L=G.life,n=K.npc(id),q=typeof to==='string'?PLACES[to]:to,seen=p=>L.seen(p[0],p[1],1.7,95),d=p=>Math.hypot(p[0]-q[0],p[1]-q[1]),taken=p=>last.filter(l=>G.time-l[2]<5&&G.time>=l[2]&&Math.hypot(p[0]-l[0],p[1]-l[1])<2).length;await K.claim(id);if(!n.hidden&&d([n.pos.x,n.pos.z])<16)return K.send(id,to,o);if(!seen(q)){K.put(id,to,o);return true}const f=from.filter(p=>!seen(p)&&K.far(p)>7).sort((a,b)=>d(a)-d(b)).sort((a,b)=>taken(a)-taken(b))[0];if(f)last[li++%5]=[f[0],f[1],G.time];if(f||n.hidden||K.far(n.pos)>60)K.put(id,f||from[0]||to,{});return K.send(id,to,Object.assign({speed:2.6},o))}
/* Louie, wherever he is, is suddenly here: from behind you, as he always comes */
export async function callDog(K){const G=K.G,l=G.town.louie,P=K.P;for(let i=0;i<3&&(!l.model||K.far(l.pos)>16);i++){const a=P.camYaw+(i-1)*.8,x=P.pos.x+Math.sin(a)*6,z=P.pos.z+Math.cos(a)*6,q=K.spot?K.spot(x,z,3):[x,z];if(q)l.pos.set(q[0],K.floor(q[0],q[1]),q[1]);await K.until(()=>!!l.model,.6)}return l.model}
/* where a face is, on the head bone */
export const FACE=[0,.17,.19];
export const faceOf=(m,out=V())=>{const h=bone(m,'head');h.updateWorldMatrix(true,false);return out.set(...FACE).applyMatrix4(h.matrixWorld)};
/* stand the camera before somebody's face: d metres off, side a little round, up a little above, pan what is to the right of the face comes into the middle */
export function closeUp(K,m,yaw,{d=1.5,side=.45,up=.1,t=.5,fov,low=0,pan=0}={}){const f=faceOf(m),a=yaw+side,tall=K.tall,q=tall?d*1.25:d;K.cam({pos:[f.x+Math.sin(a)*q,f.y+up,f.z+Math.cos(a)*q],look:[f.x+Math.cos(a)*pan,f.y+low,f.z-Math.sin(a)*pan],fov:fov||(tall?46:38),t})}
