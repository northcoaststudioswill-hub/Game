/* How the yard is drawn. What stands still is one mesh (with its light, its halo and its pool of light: four calls at most, however full), sorted into 9 m cells by home-kit.js Place: near shape
   under 22 m, far shape after that. What you have in your hands is loose. What moves by itself is one batch for all of it, and only near you.
     shape(def,c,e) -> {near,far,parts,whole,glow,tris}   built once, kept
     set(things)    merges everything (when you press DONE, after a load)     hide(id,on)  one thing out of the merged picture, for nothing
     loose(t) -> Group     its body while it is in your hands     drop(id)
     part(t,i,m)    where the i-th moving part of a thing is, as a matrix in the world     rest(t)  back to how it stands      lively(t) is it near enough to be seen moving */
import {THREE,MAT,GLOWMAT,toon,mergeGeometries} from '../core/kit.js';import {Bag,Place} from './home-kit.js';import {A} from './yard-models-a.js';import {B} from './yard-models-b.js';
export const MODEL={...A,...B};
const M=new THREE.Matrix4(),M2=new THREE.Matrix4(),Q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),ONE=new THREE.Vector3(1,1,1);
export const triOf=g=>g?(g.index?g.index.count:g.attributes.position.count)/3:0;
/* many painted pieces into one, with what the wind does to them */
function join(L){if(!L.length)return null;let n=0,sw=false;for(const g of L){n+=g.attributes.position.count;if(g.userData.sw)sw=true}const g=mergeGeometries(L,false);g.userData={};if(sw){const a=new Uint8Array(n*4);let o=0;for(const q of L){if(q.userData.sw)a.set(q.userData.sw,o);o+=q.attributes.position.count*4}g.userData.sw=a}return g}
const lamps=g=>{if(!g)return null;const q=g.clone();q.setAttribute('color',q.attributes.aOn.clone());for(const k of['aOn','aTier','aW'])q.deleteAttribute(k);return q};
export function createDraw(G,floor){
 const place=new Place(G,0,-40,G.phone?120:170),cache=new Map(),loose=new Map(),S={place,looseN:0};const bmat=toon();let batch=null,slots=new Map(),haloAt=new Map(),poolAt=new Map(),off=new Set(),gone=new Set();place.sw[10]=1;place.sw[11]=0;
 S.shape=(def,c=0,e=0)=>{e=Math.max(0,e||0);const k=def.n+'.'+c+'.'+(e||0);let s=cache.get(k);if(s)return s;const md=def.make?{near:b=>def.make(b,0,c,e),far:b=>def.make(b,1,c,e),parts:def.parts}:MODEL[def.n],seed=def.n*7+1;
  const bag=f=>{const q=new Bag(seed),b=new Bag(1);f(q);b.put(q,0,0,0,0,1);return b};const near=bag(b=>md.near(b,c,e)),far=bag(b=>md.far(b,c,e));
  const parts=(md.parts||[]).map(p=>{const b=bag(q=>p.make(q,c,e));return{p:p.p,geo:join(b.m.concat(b.d))}});
  s={near:join(near.m.concat(near.d)),glow:join(near.g),halo:near.halo,far:join(far.m.concat(far.d)),farGlow:join(far.g),parts};
  s.tris=triOf(s.near)+triOf(s.glow)+parts.reduce((a,p)=>a+triOf(p.geo),0);cache.set(k,s);return s};
 /* near shape and moving parts in one piece, for your hands and for photographs */
 S.whole=(def,c,e)=>{const s=S.shape(def,c,e);if(s.whole)return s;const L=[];if(s.near)L.push(s.near);for(const p of s.parts){const g=p.geo.clone();g.translate(...p.p);L.push(g)}s.whole=join(L);s.lit=lamps(s.glow);return s};
 const at=t=>M.makeRotationY(t.yaw).setPosition(t.x,floor(t),t.z);
 S.set=things=>{const b=new Bag(1);b.name='yard';S._h={};haloAt.clear();poolAt.clear();off.clear();gone.clear();place.keys={};let parts=0,verts=0;const kinds=new Map();
  for(const t of things){const s=S.shape(t.def,t.c,t.e),k='y'+t.id,m=at(t);place.keys[k]=1;off.add(k);
   const add=(g,list,band,ns)=>{if(!g)return;const q=g.clone();q.applyMatrix4(m);Object.assign(q.userData,{b:band,key:k,n:0,max:1e9});if(g.userData.sw)q.userData.sw=g.userData.sw;if(ns)q.userData.ns=ns;list.push(q)};
   /* the shadow of a small thing is not worth a phone's time, that of a flat one nobody's */const ns=t.def.flat?1:t.def.h<1?2:0;add(s.near,b.m,1,ns);add(s.far,b.m,t.def.h<.5?6:14,1);add(s.glow,b.g,1);add(s.farGlow,b.g,14);
   for(const h of s.halo){const c=Math.cos(t.yaw),z=Math.sin(t.yaw);(haloAt.get(t.id)||haloAt.set(t.id,[]).get(t.id)).push(b.halo.length);if(h[6])poolAt.set(t.id,b.halo.filter(q=>q[6]).length);b.halo.push([t.x+h[0]*c+h[2]*z,floor(t)+h[1],t.z-h[0]*z+h[2]*c,...h.slice(3)])}
   for(const p of s.parts){parts++;if(!kinds.has(p.geo)){kinds.set(p.geo,-1);verts+=p.geo.attributes.position.count}}}
  place.set(b);if(batch){G.scene.remove(batch);batch.dispose();batch=null}slots.clear();
  if(parts){batch=new THREE.BatchedMesh(parts,verts,0,bmat);batch.name='yard moves';batch.sortObjects=false;batch.perObjectFrustumCulled=false;batch.frustumCulled=false;batch.castShadow=!G.phone;batch.receiveShadow=true;for(const g of kinds.keys())kinds.set(g,batch.addGeometry(g));
   for(const t of things){const s=S.shape(t.def,t.c,t.e);if(!s.parts.length)continue;const o={t,ids:s.parts.map(p=>batch.addInstance(kinds.get(p.geo))),on:false};for(const i of o.ids)batch.setVisibleAt(i,false);slots.set(t.id,o)}G.scene.add(batch);batch.visible=false}
  /* which cell each thing with a moving part ended up in: its near shape and its moving part come and go together */
  if(place.cul&&place.cul[0])for(const c of place.cul[0].cells)for(const r of c.v)if(r[3]){const o=slots.get(+r[3].slice(1));if(o&&(r[6]===1||!o.cell))o.cell=c}
  for(const o of slots.values())S.rest(o.t);tellT=0;S.tris=things.reduce((a,t)=>a+S.shape(t.def,t.c,t.e).tris,0)};
 const setHalo=(id,on)=>{const H=place.halo,L=haloAt.get(id);if(!H||!L)return;const a=H.geometry.attributes.aH;for(const i of L){const o=S._h||(S._h={});if(o[i]===undefined)o[i]=a.getX(i);a.setX(i,on?o[i]:0)}a.needsUpdate=true;const p=poolAt.get(id);if(p!==undefined&&place.pool){const q=place.pool.geometry.attributes.aP;for(let i=0;i<14;i++)q.setX((p*14+i)*3,on?1:0);q.needsUpdate=true}};
 S.hide=(id,on=true)=>{const k='y'+id;if(!off.has(k))return;place.show(k,on?0:1);on?gone.add(id):gone.delete(id);setHalo(id,!on);const o=slots.get(id);if(o)tellT=0};S.hidden=id=>gone.has(id);S.has=id=>off.has('y'+id);
 S.loose=t=>{let g=loose.get(t.id);const k=t.def.n+'.'+t.c+'.'+(t.e||0);if(g&&g.userData.k!==k){S.drop(t.id);g=null}if(!g){const s=S.whole(t.def,t.c,t.e);g=new THREE.Group();g.userData.k=k;if(s.whole){const m=new THREE.Mesh(s.whole,MAT);m.castShadow=m.receiveShadow=true;g.add(m);g.userData.m=m}if(s.lit){const m=new THREE.Mesh(s.lit,GLOWMAT);g.add(m)}G.scene.add(g);loose.set(t.id,g)}g.position.set(t.x,floor(t),t.z);g.rotation.y=t.yaw;return g};
 S.drop=id=>{const g=loose.get(id);if(g){G.scene.remove(g);loose.delete(id)}};S.dropAll=()=>{for(const id of[...loose.keys()])S.drop(id)};Object.defineProperty(S,'looseN',{get:()=>loose.size});S.isLoose=id=>loose.has(id);
 S.part=(t,i,m)=>{const o=slots.get(t.id);if(o)batch.setMatrixAt(o.ids[i],m)};
 /* the usual ways to put one: turned about its own hanging point by rx, ry, rz (its own axes), moved by dx, dy, dz, squeezed */
 const E=new THREE.Euler();S.pose=(t,i,{rx=0,ry=0,rz=0,dx=0,dy=0,dz=0,sx=1,sy=1,sz=1}={})=>{const o=slots.get(t.id);if(!o)return;const p=S.shape(t.def,t.c,t.e).parts[i].p;at(t);E.set(rx,ry,rz,'YXZ');Q.setFromEuler(E);M2.compose(V.set(p[0]+dx,p[1]+dy,p[2]+dz),Q,ONE.set(sx,sy,sz));batch.setMatrixAt(o.ids[i],M2.premultiply(M))};
 S.rest=t=>{const o=slots.get(t.id);if(o)for(let i=0;i<o.ids.length;i++)S.pose(t,i)};
 S.lively=t=>{const o=slots.get(t.id);return!!(o&&o.on)};
 let tellT=0;
 S.update=dt=>{place.near();if(!batch)return;if((tellT-=dt)>0)return;tellT=.12;const c=G.camera.position;let any=false;for(const[id,o]of slots){const on=place.root.visible&&!gone.has(id)&&!!o.cell&&o.cell.box.distanceToPoint(c)<22;if(on!==o.on){o.on=on;for(const i of o.ids)batch.setVisibleAt(i,on)}if(on)any=true}batch.visible=any};
 S.batch=()=>batch;S.placeOf=()=>place;
 /* ---- photographs: lit like the buddies' ones, on nothing ---- */
 let ph=null;const shots=new Map();S.pic=(def,c=0,px=128)=>{const k=def.n+'.'+c;let s=shots.get(k);if(!s){s=shoot(def,c);shots.set(k,s)}const o=document.createElement('canvas');o.width=o.height=px;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,px,px);return o};S.shot=(def,c=0)=>shots.has(def.n+'.'+c);
 const Z=192,LUT=new Uint8Array(256);for(let i=0;i<256;i++){const c=i/255;LUT[i]=Math.round(255*(c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055))}
 function shoot(def,c){if(!ph){const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,1,.1,80),a=new THREE.DirectionalLight('#fff4dc',2.6),b=new THREE.DirectionalLight('#8fc0ff',.9);a.position.set(3,5,6);b.position.set(-4,2,-3);sc.add(new THREE.HemisphereLight('#f4faff','#8a9a78',1.9),a,b);ph={sc,cam,rt:new THREE.WebGLRenderTarget(Z,Z,{samples:4}),buf:new Uint8Array(Z*Z*4)}}
  const s=S.whole(def,c,def.photo||0),g=new THREE.Group();if(s.whole)g.add(new THREE.Mesh(s.whole,MAT));if(s.lit)g.add(new THREE.Mesh(s.lit,GLOWMAT));g.rotation.y=.5;ph.sc.add(g);g.updateMatrixWorld(true);const bx=new THREE.Box3().setFromObject(g),ce=bx.getCenter(new THREE.Vector3()),cam=ph.cam,up=def.flat?1.1:.42;
  cam.position.set(ce.x,ce.y+Math.sin(up)*20,ce.z+Math.cos(up)*20);cam.lookAt(ce);cam.updateMatrixWorld();let r=.01;cam.zoom=1;cam.updateProjectionMatrix();g.traverse(o=>{const p=o.geometry&&o.geometry.attributes.position;if(p)for(let i=0;i<p.count;i+=3){V.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).project(cam);r=Math.max(r,Math.abs(V.x),Math.abs(V.y))}});cam.zoom=.9/r;cam.updateProjectionMatrix();
  const R=G.renderer,ot=R.getRenderTarget(),oc=R.getClearColor(new THREE.Color()),oa=R.getClearAlpha(),sh=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(ph.rt);R.setClearColor(0,0);R.clear();R.render(ph.sc,cam);R.readRenderTargetPixels(ph.rt,0,0,Z,Z,ph.buf);R.setRenderTarget(ot);R.setClearColor(oc,oa);R.shadowMap.autoUpdate=sh;ph.sc.remove(g);
  const can=document.createElement('canvas');can.width=can.height=Z;const x=can.getContext('2d'),im=x.createImageData(Z,Z),D=im.data,b=ph.buf;for(let y=0;y<Z;y++)for(let k=0;k<Z;k++){const i=((Z-1-y)*Z+k)*4,j=(y*Z+k)*4,al=b[i+3];if(!al)continue;const f=255/al;D[j]=LUT[Math.min(255,b[i]*f|0)];D[j+1]=LUT[Math.min(255,b[i+1]*f|0)];D[j+2]=LUT[Math.min(255,b[i+2]*f|0)];D[j+3]=al}
  x.putImageData(im,0,0);/* an ink edge, like everything on paper here */const o=document.createElement('canvas');o.width=o.height=Z;const w=o.getContext('2d'),k=document.createElement('canvas');k.width=k.height=Z;const kg=k.getContext('2d');kg.drawImage(can,0,0);kg.globalCompositeOperation='source-in';kg.fillStyle='#14101e';kg.fillRect(0,0,Z,Z);for(let i=0;i<12;i++)w.drawImage(k,Math.cos(i/12*6.283)*3,Math.sin(i/12*6.283)*3);w.drawImage(can,0,0);return o}
 return S}
