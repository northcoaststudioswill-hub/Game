/* Sprouts that are not in the squad right now: the ones on an expedition (sprouts-out.js) and the ones who live at Sunkeep (sprouts-home.js).
   A walker is {m: the model, pos, yaw, ...}. The squad's own ones never come through here. Also what they carry on their heads, and the hats. */
import {THREE,part,merge,ball,box,cyl,cone,tor,GLOWMAT,MAT,angDiff,damp} from '../core/kit.js';import {TYPES} from '../core/data.js';
export const SIZE=1.3;const SW={air:false};
export const walker=(m,x,y,z,yaw=0)=>{const w={m,pos:new THREE.Vector3(x,y,z),yaw,v:0,hop:0,hopT:Math.random()*.4,stuck:0,ghost:0,at:0,seed:Math.random()*9,tilt:0,load:null};m.root.scale.setScalar(SIZE);return w};
/* one step toward x,z in little hops. Returns what is left to go */
export function go(G,w,x,z,speed,dt,bounce=1){const dx=x-w.pos.x,dz=z-w.pos.z,d=Math.hypot(dx,dz);if(d<.12){w.v=damp(w.v,0,12,dt);return d}
 w.v=damp(w.v,Math.min(speed,d*4+.4),9,dt);w.yaw+=angDiff(w.yaw,Math.atan2(dx,dz))*(1-Math.exp(-10*dt));const n=Math.min(d,w.v*dt),ox=w.pos.x,oz=w.pos.z;w.pos.x+=dx/d*n;w.pos.z+=dz/d*n;
 /* held up by something solid for a second: small enough to get through anyway */
 if(w.ghost>0)w.ghost-=dt;else{G.world.collide(w.pos,.16);const got=(w.pos.x-ox)*dx/d+(w.pos.z-oz)*dz/d;if(got<n*.4)w.stuck+=dt;else w.stuck=Math.max(0,w.stuck-dt);if(w.stuck>.9){w.stuck=0;w.ghost=1.4}}
 if(bounce&&(w.hopT-=dt)<=0&&w.hop<=0){w.hop=.001;w.hopT=.42/bounce}return d}
export const stand=(w,dt)=>{w.v=damp(w.v,0,12,dt);if(w.v<.05)w.v=0};
export const face=(w,x,z,dt,k=8)=>{w.yaw+=angDiff(w.yaw,Math.atan2(x-w.pos.x,z-w.pos.z))*(1-Math.exp(-k*dt))};
/* y: where its feet are, or undefined for the ground under it */
export function show(G,w,dt,y){let up=0;if(w.hop>0){w.hop+=dt/.3;if(w.hop>=1)w.hop=0;else up=Math.sin(w.hop*Math.PI)*.17}if(y===undefined){const g=G.world.groundAt(w.pos.x,w.pos.z,w.pos.y+.7);w.pos.y=Math.abs(g-w.pos.y)>2?g:damp(w.pos.y,g,18,dt)}else w.pos.y=y;
 const r=w.m.root;r.position.set(w.pos.x,w.pos.y+up,w.pos.z);r.rotation.set(0,w.yaw,w.tilt);SW.air=false;w.m.setMove(w.v,SW);w.m.update(dt)}
export function drop(w){load(w,null);w.m.dispose()}
/* ---- on their heads. h is the top of a sprout, in its own measure ---- */
const TOP=.44,leafC='#58b048',GEO={
 /* the first of a party holds a light up */
 light:()=>[part(ball(.105,1),'#fff2b0',{p:[0,TOP+.17,0]}),part(ball(.06,1),'#ffffff',{p:[0,TOP+.17,0]})],
 bundle:()=>[part(cyl(.012,.014,.44,5),'#8a5a34',{p:[.05,TOP+.02,-.03],r:[.5,0,.75]}),part(ball(.095,1),'#e85a5a',{p:[-.13,TOP+.13,-.10],s:[1,.92,1]}),part(cone(.045,.07,5),'#f8d0a0',{p:[-.13,TOP+.24,-.10]}),part(ball(.022,0),'#ffffff',{p:[-.1,TOP+.15,-.01]}),part(ball(.022,0),'#ffffff',{p:[-.18,TOP+.1,-.02]})],
 can:()=>[part(cyl(.075,.085,.13,8),'#5aa0d8',{p:[0,.10,.17]}),part(cyl(.012,.02,.15,5),'#5aa0d8',{p:[0,.14,.29],r:[1.0,0,0]}),part(tor(.05,.010,8),'#3a78a8',{p:[0,.17,.12],r:[0,Math.PI/2,0]})]};
/* what sticks to them after a trip: mud to the waist, and one thing from there */
const MUD=()=>[0,1,2,3,4,5,6].map(i=>{const a=i*2.4,y=.035+(i%3)*.03;return part(ball(.034-(i%3)*.006,0),i%2?'#6a4a30':'#7d5a3a',{p:[Math.sin(a)*.098,y,Math.cos(a)*.094],s:[1,.75,1]})});
const FROM=[()=>[0,1,2,3].map(i=>part(ball(.04-.004*i,0),i%2?'#4a4450':'#6c6470',{p:[Math.sin(i*1.7)*.07,.2+i*.012,Math.cos(i*1.7)*.06-.02],s:[1,.5,1]})),()=>[part(ball(.045,0),'#a4acba',{p:[.075,.205,.02]}),part(ball(.03,0),'#c4ccd8',{p:[.03,.235,.05]})],
 ()=>[part(cone(.05,.07,7),'#ffd8c8',{p:[-.06,.225,.04],r:[.5,0,.5]}),part(cone(.03,.05,6),'#f8f0e0',{p:[.05,.24,.01],r:[0,0,-.5]})],()=>[0,1,2].map(i=>part(new THREE.OctahedronGeometry(.032,0),'#fff27a',{p:[Math.sin(i*2.1)*.1,.17+i*.03,Math.cos(i*2.1)*.09],s:[.5,1.5,.5]})),
 ()=>[0,1,2].map(i=>part(ball(.045,0),i%2?'#6a8a3a':'#88a848',{p:[Math.sin(i*2.4)*.075,.18+i*.02,Math.cos(i*2.4)*.07],s:[1,.55,1]})),()=>[0,1].map(i=>part(ball(.045,1),'#ff9ed0',{p:[i?.06:-.05,.22,i?.05:-.02],s:[1.1,.3,1],r:[.4,0,i?-.4:.3]}))];
const made={};
function geo(k,own){if(made[k])return made[k];if(GEO[k])return made[k]=merge(GEO[k]());
 /* 'back3 fiber': type 3, home again, with the find */
 const t=+k[4],f=k.slice(6),g=own?own(f).clone():merge([part(ball(.12,1),TYPES[t].l)]);g.scale(.8,.8,.8);g.translate(0,TOP+.11,0);return made[k]=merge([...MUD(),...FROM[t](),g])}
export function load(w,k,own){if(w.load){w.m.root.remove(w.load);w.load=null}if(!k)return;const m=w.load=new THREE.Mesh(geo(k,own),k==='light'?GLOWMAT:MAT);m.castShadow=false;m.receiveShadow=false;w.m.root.add(m)}
/* ---- hats and leaves on heads: one draw call each, for as many as there are ---- */
const E=new THREE.Euler(),Q=new THREE.Quaternion(),M=new THREE.Matrix4(),A=new THREE.Matrix4(),P=new THREE.Vector3(),ONE=new THREE.Vector3(1,1,1),WOOL=['#f05a5a','#48b0e8','#ffd040','#b078e8','#58c070','#ff8ac0','#f8f0e0','#ff9a40'].map(c=>new THREE.Color(c));
/* the same lean, sway and hop the shader gives the body, so nothing on a head slides off it */
export function onHead(m,y,out,dy=0){const b=m.B,c=m.C,a=m.A;E.set(b[2],0,c[1]*.22+Math.sin(a[0])*a[1]*.10,'ZXY');Q.setFromEuler(E);P.set(0,y*(1+a[3]),0).applyQuaternion(Q);P.y+=Math.abs(Math.cos(a[0]))*.022*a[1]+c[0]+dy;A.compose(P,Q,ONE);return out.multiplyMatrices(m.root.matrixWorld,A)}
export function createHeadgear(G){const mk=(parts,n,name)=>{const m=new THREE.InstancedMesh(merge(parts),MAT,n);m.count=0;m.visible=false;m.frustumCulled=false;m.castShadow=false;m.name=name;G.scene.add(m);return m};
 const hatG=[part(new THREE.CylinderGeometry(.088,.104,.05,10,1),'#ffffff',{p:[0,.0,0]}),part(new THREE.LatheGeometry([[.09,.02],[.086,.06],[.06,.105],[.02,.13]].map(p=>new THREE.Vector2(...p)),10),(x,y)=>(y*60|0)%2?'#ffffff':'#d8d0d0'),part(ball(.034,1),'#ffffff',{p:[.05,.135,.0]})];
 const lv=new THREE.LatheGeometry([[.0,.075],[.11,.06],[.2,.018],[.245,-.045]].map(p=>new THREE.Vector2(...p)),9);{const p=lv.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*1.25);lv.computeVertexNormals()}
 const under=lv.clone();{const I=under.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}const n=under.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));under.translate(0,-.006,0)}
 let hats=null,leaves=null;return{
  draw(list,play){let n=0,k=0;for(const s of list){if(s.hat&&s.state!=='hand'||s.hat){if(!hats){hats=mk(hatG,40,'sprout hats');hats.setColorAt(0,WOOL[0])}if(n<40&&s.model.root.visible){s.model.root.updateMatrixWorld();hats.setMatrixAt(n,onHead(s.model,[.2,.185,.205,.18,.175,.18][s.type],M));hats.setColorAt(n++,WOOL[(s.hat-1)%8])}}
    const g=play&&s.state==='play'&&s.prop;if(g){if(!leaves)leaves=mk([part(lv,(x,y,z)=>Math.abs(z)<.022?'#98e068':leafC),part(under,'#3f8a38'),part(cyl(.012,.012,.2,4),'#8ac85a',{p:[0,-.02,0]})],24,'leaf hats');if(k<24){s.model.root.updateMatrixWorld();leaves.setMatrixAt(k++,onHead(s.model,g.y,M,0));if(g.k!==1){A.makeScale(g.k,g.k,g.k);M.multiply(A);leaves.setMatrixAt(k-1,M)}}}}
   if(hats){hats.count=n;hats.visible=n>0;if(n){hats.instanceMatrix.needsUpdate=true;hats.instanceColor.needsUpdate=true}}if(leaves){leaves.count=k;leaves.visible=k>0;if(k)leaves.instanceMatrix.needsUpdate=true}}}}
/* On a phone only the sprouts within CAST metres of Will throw a shadow: those at work across the yard cost as much in the shadow map as in the picture, and theirs is three pixels wide.
   The kinds draw themselves (actors/creatures-sprout.js): after one has written down where its sprouts stand, the near ones are moved to the front, and the shadow stops after them */
const CAST=17;
export function createShade(G){let t=0;const swap=(a,n,i,j)=>{for(let k=0;k<n;k++){const q=a[i*n+k];a[i*n+k]=a[j*n+k];a[j*n+k]=q}};
 const wrap=m=>{const place=m.updateMatrixWorld,g=m.geometry;m.shaded=true;m.near=0;m.updateMatrixWorld=function(f){place.call(m,f);const p=G.player.pos,M=m.instanceMatrix.array,A=g.attributes;let n=0;for(let i=0;i<m.count;i++){if((M[i*16+12]-p.x)**2+(M[i*16+14]-p.z)**2>CAST*CAST)continue;if(i!==n){swap(M,16,i,n);swap(A.iA.array,4,i,n);swap(A.iB.array,4,i,n);swap(A.iC.array,4,i,n)}n++}m.near=n};
  m.onBeforeShadow=()=>{m.all=m.count;m.count=m.near};m.onAfterShadow=()=>{m.count=m.all}};
 return dt=>{if(!G.phone||(t-=dt)>0)return;t=1;for(const m of G.scene.children)if(m.name==='sprouts'&&!m.shaded)wrap(m)}}
