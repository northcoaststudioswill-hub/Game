/* What a buddy at Sunkeep costs. Close by it is itself. Further off the same body is drawn from about a third of its triangles (every vertex stays one of
   its own, so colours, bones and the shader are untouched), and beyond 12 m of Will the real shadow becomes one soft dark spot on the ground.
   thin(actor) once, then far(actor,metres from the camera,metres from Will) every frame. blobs.put() for those without a shadow. */
import {THREE,clamp} from '../core/kit.js';
const cache=new Map(),NEAR=10.5,SHADE=12;
/* melt neighbouring vertices of one bone into one of them. Eyes and mouth are kept apart and thinned by their own face coordinates */
function coarse(g,cell){const p=g.attributes.position.array,F=g.attributes.aFace,B=g.attributes.skinIndex,W=g.attributes.skinWeight,I=g.index.array,n=p.length/3,key=new Map(),sum=[],who=new Int32Array(n),R=Math.round;
 for(let i=0;i<n;i++){const f=F?F.getZ(i):0,x=p[i*3],y=p[i*3+1],z=p[i*3+2];let id;if(f>.5)id=-(((R(f*16)*256+R(F.getX(i)*2)+128)*256+R(F.getY(i)*2)+128)*2+(x>0?1:0));else{let b=0,w=-1;for(let k=0;k<4;k++){const q=W.getComponent(i,k);if(q>w){w=q;b=B.getComponent(i,k)}}id=((b*256+R(x/cell)+128)*256+R(y/cell)+128)*256+R(z/cell)+128}
  let c=key.get(id);if(c===undefined){c=sum.length;key.set(id,c);sum.push([0,0,0,0,-1,1e9])}const s=sum[c];s[0]+=x;s[1]+=y;s[2]+=z;s[3]++;who[i]=c}
 for(let i=0;i<n;i++){const s=sum[who[i]],d=(p[i*3]-s[0]/s[3])**2+(p[i*3+1]-s[1]/s[3])**2+(p[i*3+2]-s[2]/s[3])**2;if(d<s[5]){s[5]=d;s[4]=i}}
 const out=[],had=new Set();for(let i=0;i<I.length;i+=3){const a=sum[who[I[i]]][4],b=sum[who[I[i+1]]][4],c=sum[who[I[i+2]]][4];if(a===b||b===c||a===c)continue;const m=Math.min(a,b,c),k=m===a?(a*n+b)*n+c:m===b?(b*n+c)*n+a:(c*n+a)*n+b;if(had.has(k))continue;had.add(k);out.push(a,b,c)}return out}
function packed(g){let e=cache.get(g);if(e)return e;const full=Array.from(g.index.array),n=full.length;let low=full;for(let c=.05;c<.12&&low.length>n*.4;c*=1.22)low=coarse(g,c);
 const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(full.concat(low));q.boundingBox=g.boundingBox;q.boundingSphere=g.boundingSphere;e={g:q,n,low:low.length};cache.set(g,e);return e}
/* a: {m: the model}. The shadow is always the thin body: nobody can tell from a shadow */
export function thin(a){const M=a.m.mesh;if(!M||!M.geometry||!M.geometry.index)return;const e=packed(M.geometry);M.geometry=e.g;a.far=false;a.tris=e;M.onBeforeRender=()=>a.far?e.g.setDrawRange(e.n,e.low):e.g.setDrawRange(0,e.n);M.onBeforeShadow=()=>e.g.setDrawRange(e.n,e.low)}
export function far(a,cam,will){if(a.far?cam<NEAR-1:cam>NEAR)a.far=!a.far;const M=a.m.mesh;if(M)M.castShadow=M.castShadow?will<SHADE+1:will<SHADE;return!M||!M.castShadow}
/* the same for whoever is out in the valley (o: {m: its model}), but only the body: its shadow stays its own. A tall one stays whole from further off.
   Working out the thin body of a kind takes a moment, so it is done once, one kind in a frame */
let busy=0;
export const calmDown=()=>{busy=0};
export function lite(o,cam){const near=NEAR*1.25*Math.max(1,o.m.height||1);if(!o.tris){const M=o.m.mesh;if(cam<near||!M||!M.geometry.index)return;if(!cache.has(M.geometry)){if(busy)return;busy=1}thin(o)}if(o.far?cam<near-1:cam>near)o.far=!o.far}
/* the soft spots: one draw call, the ground times a darker middle */
export function createBlobs(G,max=14){const g=new THREE.CircleGeometry(1,14);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=i?1:.46;c[i*3]=k;c[i*3+1]=k;c[i*3+2]=Math.min(1,k*1.12)}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.deleteAttribute('uv');
 const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),max),M=new THREE.Matrix4();m.count=0;m.visible=false;m.frustumCulled=false;m.renderOrder=1;m.name='soft shadows';G.scene.add(m);let n=0;
 return{mesh:m,begin(){n=0},put(x,y,z,r){if(n>=max)return;M.makeScale(r,1,r);M.setPosition(x,y+.05,z);m.setMatrixAt(n++,M)},end(){m.count=n;m.visible=n>0;if(n)m.instanceMatrix.needsUpdate=true}}}
