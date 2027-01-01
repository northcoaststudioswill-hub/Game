/* Shared drawing helpers. Everything is vertex-coloured low poly with ONE shared toon material, so meshes can be merged. */
import * as THREE from 'three';import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE,mergeGeometries};
const ramp=(()=>{const t=new THREE.DataTexture(new Uint8Array([105,105,105,255,178,178,178,255,232,232,232,255,255,255,255,255]),4,1);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
export const toon=(o={})=>new THREE.MeshToonMaterial(Object.assign({vertexColors:true,gradientMap:ramp},o));
export const MAT=toon();                     /* the default: use it unless you need something special */
export const GLOWMAT=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}); /* lit things: lanterns, eyes, embers */
/* paint(geo,'#hex' or (x,y,z,nx,ny,nz)=>'#hex'|THREE.Color): bakes colour into the vertices; returns non-indexed geometry safe to merge */
const _c=new THREE.Color();
export function paint(geo,col){let g=geo.index?geo.toNonIndexed():geo;const p=g.attributes.position,n=g.attributes.normal,a=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const c=typeof col==='function'?col(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)):col;_c.set(c);a[i*3]=_c.r;a[i*3+1]=_c.g;a[i*3+2]=_c.b}
 g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');return g}
/* part(geo,colour,{p:[x,y,z],r:[x,y,z],s:number|[x,y,z]}) places and paints one piece; merge([...]) joins them */
export function part(geo,col,{p=[0,0,0],r=[0,0,0],s=1}={}){const m=new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),Array.isArray(s)?new THREE.Vector3(...s):new THREE.Vector3(s,s,s));const g=paint(geo,col);g.applyMatrix4(m);return g}
export const merge=parts=>mergeGeometries(parts,false);
export const ball=(r=1,d=2)=>new THREE.IcosahedronGeometry(r,d),box=(x,y,z)=>new THREE.BoxGeometry(x,y,z),cyl=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n),cone=(r,h,n=10)=>new THREE.ConeGeometry(r,h,n),cap=(r,l,n=10)=>new THREE.CapsuleGeometry(r,l,4,n),tor=(r,t,n=20)=>new THREE.TorusGeometry(r,t,8,n);
export const mesh=(parts,mat=MAT,shadow=true)=>{const m=new THREE.Mesh(Array.isArray(parts)?merge(parts):parts,mat);m.castShadow=shadow;m.receiveShadow=shadow;return m};
export const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),damp=(a,b,l,dt)=>a+(b-a)*(1-Math.exp(-l*dt)),angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export const dist2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
