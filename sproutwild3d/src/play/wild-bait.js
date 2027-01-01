/* Food for wild buddies. A bait plate calls whoever is near, three at most. A thrown berry ({one:true}) calls one: the nearest that has not
   noticed you. It walks round to your side of the berry and eats with its back to where the berry came from. */
import {THREE,part,mesh,merge,ball,cyl,damp,dist2} from '../core/kit.js';
export const CALL=14,MEAL=7;
/* K: what wild.js lends: list, go, stop, face, anim, settle, note, unseen, blocked, fx, snd */
export function createBait(G,K){const baits=[],v=new THREE.Vector3();let plate=null,berry=null,frame=0;
 const plateGeo=()=>plate||(plate=merge([part(cyl(.42,.34,.09,9),'#6fae3e',{p:[0,.05,0]}),...[[0,.2,0,.17],[.19,.15,.05,.13],[-.17,.15,.1,.14],[.02,.15,-.2,.13],[-.08,.15,.22,.11]].map(([x,y,z,r],i)=>part(ball(r,1),i%2?'#d83a6a':'#f05a78',{p:[x,y,z]})),part(ball(.05,1),'#b8f078',{p:[0,.38,0]})]));
 const berryGeo=()=>berry||(berry=merge([part(ball(.24,2),(x,y)=>y>.12?'#ff8aa0':y<-.1?'#c02c58':'#ee4a70',{p:[0,.22,0],s:[1,.94,1]}),...[0,1,2,3].map(i=>part(ball(.1,1),'#7cc84a',{p:[Math.sin(i*1.571)*.1,.44,Math.cos(i*1.571)*.1],s:[Math.abs(Math.sin(i*1.571))*1.1+.45,.28,Math.abs(Math.cos(i*1.571))*1.1+.45]})),part(cyl(.022,.03,.14,5),'#5a9a34',{p:[.02,.51,0],r:[0,0,-.25]})]));
 /* placeBait() uses one of yours; placeBait(pos) means the caller has already paid */
 function place(pos,o={}){const d=G.save.d,p=G.player;if(!pos){if(!(d.items.bait>0))return false;d.items.bait--;pos=v.set(p.pos.x+Math.sin(p.yaw)*2.2,0,p.pos.z+Math.cos(p.yaw)*2.2)}
  const one=!!o.one,L=G.world.waterAt(pos.x,pos.z),y=G.world.groundAt?G.world.groundAt(pos.x,pos.z,(pos.y||G.world.heightAt(pos.x,pos.z))+.5):G.world.heightAt(pos.x,pos.z),m=mesh(one?berryGeo():plateGeo()),b={pos:new THREE.Vector3(pos.x,L!==null&&L>y?L-.12:y,pos.z),t:one?30:60,left:one?1:3,mesh:m,one,from:null,who:null,bite:0,wait:0};
  if(one){b.from=new THREE.Vector3().copy(o.from||p.pos);m.scale.setScalar(1)}m.position.copy(b.pos);G.scene.add(m);baits.push(b);K.fx('burst','leaf',b.pos,{n:one?4:8});K.snd('drop',b.pos);if(one)call(b);G.emit('bait',{pos:b.pos,one});return true}
 const drop=(b,i)=>{G.scene.remove(b.mesh);baits.splice(i,1)};
 const start=(w,b)=>{w.bait=b;w.state='eat';w.act='toBait';w.t=20;w.sign='eat';w.turn=0;w.stuck=0;w.animT=0;b.who=w};
 function call(b){let n=null,m=CALL;for(const w of K.list){if(w.guardian||w.state!=='roam'||w.bait||!K.unseen(w)||w.cool>1)continue;const d=dist2(w.pos,b.pos);if(d<m&&Math.abs(w.pos.y-b.pos.y)<6){m=d;n=w}}if(!n)return;
  start(n,b);n.model.play('notice');n.animT=.6;
  /* your side of the berry, or the berry itself where there is no room */
  let dx=b.from.x-b.pos.x,dz=b.from.z-b.pos.z;const l=Math.hypot(dx,dz)||1,q=n.radius+.42;dx/=l;dz/=l;n.goal.set(b.pos.x+dx*q,0,b.pos.z+dz*q);if(K.blocked(n,n.goal.x,n.goal.z))n.goal.set(b.pos.x,0,b.pos.z)}
 function update(dt){frame++;for(let i=baits.length-1;i>=0;i--){const b=baits[i];b.t-=dt;if(b.t<=0&&!(b.one&&b.who&&b.who.act==='munch')||b.left<=0){for(const w of K.list)if(w.bait===b){w.bait=null;if(w.state==='eat')K.settle(w,3)}drop(b,i);continue}
   if(b.one){const w=b.who;if(w&&(w.bait!==b||w.gone||w.state!=='eat')){b.who=null;b.wait=1.5}if(!b.who&&(b.wait-=dt)<=0){b.wait=.7;call(b)}b.mesh.scale.setScalar(Math.max(.15,1-b.bite*.8));continue}
   b.mesh.scale.setScalar(.55+b.left*.15);if((frame+i)%20===0)for(const w of K.list)if(!w.bait&&!w.guardian&&w.state==='roam'&&!w.gather&&dist2(w.pos,b.pos)<28&&w.fedAt!==b){start(w,b);break}}}
 /* one buddy in state 'eat' */
 function eat(w,dt){const b=w.bait;w.t-=dt;if(!b||w.t<=0)return K.settle(w,2);
  if(w.act==='toBait'){const there=b.one?Math.hypot(w.goal.x-w.pos.x,w.goal.z-w.pos.z)<.45||w.stuck>9&&dist2(w.pos,b.pos)<2.4:dist2(w.pos,b.pos)<w.radius+.9;if(there){w.act='munch';w.t=b.one?MEAL+1:9;w.animT=0}else{const g=b.one?w.goal:b.pos;K.go(w,g.x,g.z,b.one?2.5:1.9,dt)}return}
  K.stop(w,dt);if(b.one&&w.t>MEAL){w.pos.x=damp(w.pos.x,w.goal.x,5,dt);w.pos.z=damp(w.pos.z,w.goal.z,5,dt)}K.face(w,b.pos,dt,b.one?9:5);if(w.animT<=0){K.anim(w,'eat',1.2);if(w.near)K.snd('munch',w.pos,.5)}if(b.one)b.bite=1-Math.max(0,(w.t-1)/MEAL);
  if(w.t<1){b.left--;w.fedAt=b;w.bait=null;K.note(w.sp,'fed');K.fx('burst','heart',w.pos,{n:4});K.settle(w,4,b.one?0:6);G.emit('fed',{wild:w})}}
 return{baits,place,update,eat,clear(){for(const b of baits)G.scene.remove(b.mesh);baits.length=0}}}
