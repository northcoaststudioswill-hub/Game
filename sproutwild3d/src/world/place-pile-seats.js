/* Three free seats a long way from the pile (docs/WORLD.md E.9): the top of the Lookout, a flat rock by the Shore, and the castle wall where it is low enough to climb. Sitting there earns nothing. That is the point.
   The plan's spot for the Shore rock, (-314.6,-31.4), is the middle of the road and has no rock, so there is a small one now, off the road, that looks at the arch in the sea.
   The seats hang on a kit of their own so that they work wherever he is: S.d is his distance to the nearest of them. */
import {THREE,shade,noise} from './terrain-parts.js';import {CRAG} from './finds-crag.js';
const {sin,cos,hypot,min,PI}=Math;
export const ROCK_AT={x:-327,z:-31.5,yaw:-1.5};
export function createSeats(G,W,K){let S=null;const list=[],{x,z,yaw}=ROCK_AT,gy=K.H(x,z),M=K.mark('shore seat');
 {const g=new THREE.CylinderGeometry(1,1.16,.9,9,2).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),y=p.getY(i),b=p.getZ(i),k=.86+.3*noise(a*1.5+3,b*1.5+y*.8);p.setXYZ(i,a*k*1.25,y,b*k*.86)}g.computeVertexNormals();
  M.rock(g,(a,y,b,nx,ny)=>ny>.7?shade('#ecd3a4',.94+.1*noise(a*2,b*2)):shade(noise(y*7,a+b)>.5?'#c8a27c':'#b08a68',.94+.12*noise(a*2+5,b*2)),{p:[x,gy+.05,z],r:[0,yaw,0]});for(const[a,d,r]of[[.7,1.5,.3],[2.5,1.35,.22],[4.4,1.5,.26]])M.boulder(x+sin(a)*d,z+cos(a)*d,r,{c:'#d8b890',c2:'#a88460',solid:false,force:true})}
 M.done();K.far(M,{see:120,cast:45,sink:1.5});K.solid({x:x,z,r:.98,top:gy+.5});K.clear([[x,z,1.6]]);
 const SEATS=[{id:'lookout',x:CRAG.x+2.1,z:CRAG.z-.5,yaw:1.72,h:.1},{id:'shore',x:x+sin(yaw)*.55,z:z+cos(yaw)*.55,yaw,h:.12},{id:'castle',x:57.55,z:322,yaw:PI/2,h:.1,cam:y=>t=>({pos:[t?53.4:53.8,y+(t?2.6:2),t?326.2:326],look:[66,y+.4,317.5],fov:t?66:54})}];
 K.ready(()=>{S=G.world.places.kit.of('seats');for(const q of SEATS){const y=W.groundAt(q.x,q.z,99);list.push(Object.assign(S.sit({at:[q.x,q.z,y],yaw:q.yaw,h:q.h,r:1.7,/* he gets up a step back: one ahead is the edge */out:[q.x-sin(q.yaw)*.6,q.z-cos(q.yaw)*.6,y],cam:q.cam&&(t=>{const c=q.cam(y)(t),v=a=>K.V(a[0],a[1],a[2]);return{pos:v(c.pos),look:v(c.look),fov:c.fov}})}),{id:q.id}))}});
 return{list,SEATS,get K(){return S},update(){if(!S)return;const p=G.player.pos;let d=1e9;for(const q of SEATS)d=min(d,hypot(p.x-q.x,p.z-q.z));S.d=d}}}
