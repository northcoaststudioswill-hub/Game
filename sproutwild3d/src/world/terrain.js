/* G.world: the land, its water, its landmarks, and every question about what is solid and where the ground is. */
import {THREE} from '../core/kit.js';import {heightAt as land,waterAt as rawWater,riverAt,regionAt,roadDist,SEA} from '../core/height.js';
import {createSpace} from './terrain-space.js';import {createGround} from './terrain-ground.js';import {createWater} from './terrain-water.js';import {createMarks} from './terrain-marks.js';import {createPlaces} from './places.js';import {createEdge} from './terrain-edge.js';import {createFinds} from './finds.js';import {createCrag,CRAG} from './finds-crag.js';
/* the Lookout (finds-crag.js) is a rock you can climb: it is part of the land for everyone who asks G.world */
const crag=createCrag(land),heightAt=crag.heightAt;
export function createWorld(G){const S=createSpace(heightAt),ground=createGround(G),water=createWater(G);
 /* near the mouth the river runs above sea level, so the higher of the two wins */
 const waterAt=(x,z)=>{const w=rawWater(x,z);if(w===SEA&&x<-250){const R=riverAt(x,z);if(R.d<16&&R.y>SEA)return R.y}return w};
 const slope=(x,z)=>{const e=.8;return Math.hypot(heightAt(x-e,z)-heightAt(x+e,z),heightAt(x,z-e)-heightAt(x,z+e))/(2*e)};
 const W={heightAt,waterAt,regionAt,groundAt:S.groundAt,collide:S.collide,free:S.free,addCollider:S.addCollider,addBox:S.addBox,addDeck:S.addDeck,ground,water,
  normalAt(x,z,out){const e=.6;return(out||new THREE.Vector3()).set(heightAt(x-e,z)-heightAt(x+e,z),2*e,heightAt(x,z-e)-heightAt(x,z+e)).normalize()},
  slopeAt:slope,climbable:(x,z)=>slope(x,z)>.95&&roadDist(x,z)>5,
  /* first ground, deck or water surface along a ray; dir must be a unit vector */
  rayGround(o,d,max=100,out){let t=0,pt=0;const under=q=>{const x=o.x+d.x*q,y=o.y+d.y*q,z=o.z+d.z*q;return y-S.groundAt(x,z,y+.6)};let gap=under(0);if(gap<0)return(out||new THREE.Vector3()).copy(o);
   while(t<max){pt=t;t=Math.min(max,t+Math.max(.35,Math.min(8,gap*.45)));gap=under(t);if(gap<=0){let a=pt,b=t;for(let i=0;i<9;i++){const m=(a+b)/2;if(under(m)>0)a=m;else b=m}
     const v=(out||new THREE.Vector3()).set(o.x+d.x*b,o.y+d.y*b,o.z+d.z*b),w=waterAt(v.x,v.z);if(w!==null&&v.y<w&&o.y>w&&d.y<0){const k=(w-o.y)/d.y;v.set(o.x+d.x*k,w,o.z+d.z*k)}return v}if(t>=max)break}return null},
  update(dt){ground.update();water.update(dt);marks.update(dt);W.places.update(dt);G.finds.update(dt)}};
 const marks=createMarks(G,W);W.places=createPlaces(G,W);W.edge=createEdge(G,W,W.places.kit.watch);W.marks=marks;W.landmarks=marks.places;W.bridges=marks.bridges;W.openDome=marks.openDome;W.dome=marks.dome;crag.draw(G,W);
 /* old promise stones: small finds off the road. Also what GLOW points out while bonded (secrets) */
 W.secrets=marks.places.filter(p=>p.small).map(p=>({id:p.id,pos:new THREE.Vector3(p.x,heightAt(p.x,p.z)+.6,p.z),found:false}));
 /* finding them, the light trails and the gatherings are all in finds.js */
 G.finds=createFinds(G,W);
 /* once the plants exist, part them round walls, decks and standing stones */
 G.on('ready',()=>{const F=G.flora;if(!F||!F.clearArea)return;for(const b of W.bridges)for(let d=0;d<=b.L;d+=4)F.clearArea(b.a[0]+(b.b[0]-b.a[0])*d/b.L,b.a[1]+(b.b[1]-b.a[1])*d/b.L,4.2);for(const s of W.secrets)F.clearArea(s.pos.x,s.pos.z,5.4);
  for(const[x,z,r]of[[27,377,9],[-55,-389,14],[207,207,10],[25,295.5,9],[CRAG.x,CRAG.z,12.6],/* two bushes on the sharp top beside the Peak's post: they hung in the air */[-13.35,-356.14,.5],[-11.44,-361.34,.5]])F.clearArea(x,z,r);for(const n of F.nodes||[])if(n.kind!=='bush'&&S.solidMark(n.pos.x,n.pos.z,n.kind==='tree'?.5:.1))F.clearArea(n.pos.x,n.pos.z,.05)});
 S.seal();return W}
