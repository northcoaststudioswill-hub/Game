/* Grass. 8 m tiles, made as you come near them and kept for a while; each frame the tiles in view are copied into two instanced meshes
   (full tufts close by, three-blade tufts further out). Tall grass uses the same shader with its own tufts and reaches further. */
import {THREE,toon,rng} from '../core/kit.js';import {heightAt,riverAt,roadDist,noise,LAKES,PADS,REGIONS} from '../core/height.js';import * as LAND from './terrain-ground.js';import {patchAt,regionSoft,rand} from './flora-plan.js';
export const BENDS=8;
export const GU={uT:{value:0},uWind:{value:1},uBend:{value:Array.from({length:BENDS},()=>new THREE.Vector4(0,-999,0,1))},uFar:{value:44},uTall:{value:95},uDen:{value:1}};
const T=8,F=14; /* tile size, floats per tuft */
const sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)},lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
/* tips of the short grass, and root / tip of the tall grass, by region */
const TIP={BASE:'#c4e868',MEADOW:'#d4ee6c',TOWN:'#d0e474',SQUIRE:'#8cc464',HOLLOW:'#90c46c',WASTES:'#f4bc6c',SHORE:'#dcec90',GLOOM:'#a884dc',PEAK:'#c4dca0'};
const TALL={BASE:['#3c8c34','#c8e858'],MEADOW:['#2f8a3c','#d8ec54'],TOWN:['#3c8c34','#d4e460'],SQUIRE:['#165440','#6cc47c'],HOLLOW:['#14584c','#7cd08c'],WASTES:['#8c3424','#ffc458'],SHORE:['#3c8868','#e4f0a0'],GLOOM:['#34206c','#c088ff'],PEAK:['#2c6c6c','#c8ecd0']};
const TIPS={},TALLS={};for(const k in TIP){TIPS[k]=lin(TIP[k]);TALLS[k]=TALL[k].map(lin)}
/* how much short grass a region wants, and its height */
const LUSH={BASE:[1,.72],MEADOW:[1,1.05],TOWN:[.9,.75],SQUIRE:[.85,1],HOLLOW:[.95,1.1],WASTES:[.5,1],SHORE:[1,1.1],GLOOM:[.8,.95],PEAK:[.75,.8]};
function tuft(blades,seg,{h=1,w=.05,spread=.2,seed=1,curve=.35}){const P=[],B=[],r=rng(seed);
 for(let i=0;i<blades;i++){const a=r()*6.283,q=spread*Math.sqrt((i+.3)/blades),x=Math.cos(i*2.4)*q,z=Math.sin(i*2.4)*q,hh=h*(.62+r()*.42),cx=Math.cos(a),cz=Math.sin(a),la=i*2.4+(r()-.5)*1.4,l=curve*(.5+r()*.8)*hh,rk=r();
  const at=(t,s)=>{const ww=w*(1-Math.pow(t,1.7))*(.8+rk*.4);return[x+cx*ww*s+Math.cos(la)*l*t*t,hh*t*(1-.12*t),z+cz*ww*s+Math.sin(la)*l*t*t,t]};
  for(let k=0;k<seg;k++){const t0=k/seg,t1=(k+1)/seg,a0=at(t0,-1),b0=at(t0,1),a1=at(t1,-1),b1=at(t1,1);const V=k===seg-1?[a0,b0,a1]:[a0,b0,a1,a1,b0,b1];for(const v of V){P.push(v[0],v[1],v[2]);B.push(v[3],rk)}}}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aB',new THREE.Float32BufferAttribute(B,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e6);return g}
function material(tall,far){const m=toon({side:THREE.DoubleSide,vertexColors:false});m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU);
  s.vertexShader=`attribute vec2 aB;attribute vec4 iP;attribute vec4 iD;attribute vec3 iR;attribute vec3 iT;uniform float uT,uWind,uFar,uTall;uniform vec4 uBend[${BENDS}];varying vec3 vG;\n`+s.vertexShader
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(iD.z,1.0,iD.w));')
   .replace('#include <begin_vertex>',`vec3 transformed;{float d=distance(iP.xyz,cameraPosition);float R=${tall?'uTall':'uFar'};
 /* tufts drop out one by one with distance (iD.y is the order), the rest get wider so the cover holds */
 float keep=${tall?'mix(1.0,.34,smoothstep(16.0,R*.8,d))':'mix(1.0,.1,smoothstep(7.0,R*.9,d))'};float k=smoothstep(keep+.06,keep-.06,iD.y)*(1.0-smoothstep(R*.82,R,d));
 float s=iD.x*k;float wide=${tall?'1.0+smoothstep(12.0,60.0,d)*1.9':'1.0+smoothstep(8.0,34.0,d)*2.2'};float c=cos(iP.w),sn=sin(iP.w);vec3 q=position;q.xz*=mix(wide,1.0,.35);q.xz=vec2(q.x*c-q.z*sn,q.x*sn+q.z*c);
 float t=aB.x,t2=t*t;vec3 w=iP.xyz+q*s;w.y-=.05;
 float g1=sin(dot(iP.xz,vec2(.16,.11))-uT*1.55),g2=sin(dot(iP.xz,vec2(.55,-.42))-uT*3.1+aB.y*4.0);float gust=smoothstep(-.2,1.0,g1);
 vec2 wind=vec2(.83,.56)*(.05+.2*gust+.055*g2)*uWind*s*${tall?'.95':'.8'};
 vec2 push=vec2(0.0);float flat_=0.0;for(int i=0;i<${BENDS};i++){vec4 b=uBend[i];vec2 e=iP.xz-b.xz;float l=length(e);float f=(1.0-smoothstep(b.w*.35,b.w,l))*(1.0-smoothstep(1.2,2.6,abs(iP.y-b.y)));push+=e/max(l,.05)*f;flat_=max(flat_,f);}
 w.xz+=(wind*(1.0-flat_*.7)+push*${tall?'.62':'.34'}*min(s,1.2))*t2;w.y-=flat_*t2*s*${tall?'.42':'.5'};
 ${tall?'':'float cd=smoothstep(.5,1.6,d);w=mix(iP.xyz,w,cd);'}
 transformed=w;
 float tip=${tall?'smoothstep(.12,1.0,t)':'pow(t,1.3)'};vec3 col=mix(iR,iT,tip*${tall?'1.0':'(1.0-smoothstep(uFar*.45,uFar*.95,d)*.75)'});
 col*=mix(${tall?'.62':'.8'},1.0,smoothstep(0.0,${tall?'.5':'.45'},t));col*=1.0+gust*t2*${tall?'.24':'.2'}+(aB.y-.5)*.16;vG=col;}`);
  s.fragmentShader='varying vec3 vG;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vG;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
 m.customProgramCacheKey=()=>'sw-grass'+(tall?'T':'S');return m}
export function createGrass(G,{patches,clears}){const phone=G.phone,D=Math.round(T*T*(phone?6:8.5)*(G.q.grass<.8?.8:1));GU.uFar.value=phone?38:46;GU.uTall.value=phone?80:105;
 const root=new THREE.Group();root.name='grass';G.scene.add(root);
 const layer=(geo,mat,cap)=>{const a=new THREE.InstancedInterleavedBuffer(new Float32Array(cap*F),F);a.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('iP',new THREE.InterleavedBufferAttribute(a,4,0));geo.setAttribute('iD',new THREE.InterleavedBufferAttribute(a,4,4));geo.setAttribute('iR',new THREE.InterleavedBufferAttribute(a,3,8));geo.setAttribute('iT',new THREE.InterleavedBufferAttribute(a,3,11));
  const m=new THREE.Mesh(geo,mat);m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;m.matrixAutoUpdate=false;root.add(m);return{m,geo,a,cap,n:0}};
 const mS=material(false),mT=material(true);
 const L={near:layer(tuft(5,2,{h:.42,w:.026,spread:.24,seed:4}),mS,phone?5200:9000),far:layer(tuft(3,1,{h:.42,w:.042,spread:.26,seed:9,curve:.2}),mS,phone?5200:9000),tnear:layer(tuft(7,3,{h:1.12,w:.042,spread:.34,seed:5,curve:.42}),mT,phone?2600:4200),tfar:layer(tuft(4,1,{h:1.08,w:.075,spread:.34,seed:6,curve:.25}),mT,phone?3000:4600)};
 const tiles=new Map(),cl=(x,z)=>{for(let i=0;i<clears.length;i++){const c=clears[i];if(!c)continue;const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz<c.r*c.r)return true}return false};
 const pidx=new Map();for(const p of patches){const q=p.r*1.45;for(let i=Math.floor((p.x-q)/T);i<=Math.floor((p.x+q)/T);i++)for(let j=Math.floor((p.z-q)/T);j<=Math.floor((p.z+q)/T);j++){const k=i*1000+j;let a=pidx.get(k);if(!a)pidx.set(k,a=[]);a.push(p)}}
 const tallAt=(x,z)=>{const a=pidx.get(Math.floor(x/T)*1000+Math.floor(z/T));let m=0;if(a)for(let i=0;i<a.length;i++){const v=patchAt(a[i],x,z);if(v>m)m=v}return m>0&&cl(x,z)?0:m};
 const E=4,g=E+1,st=T/E,H=new Float32Array(g*g),K=new Float32Array(g*g),Cc=new Float32Array(g*g*3),NX=new Float32Array(g*g),NZ=new Float32Array(g*g),HH=new Float32Array((g+1)*(g+1));
 function make(i,j){const x0=i*T,z0=j*T,r=rand(Math.imul(i+5000,73856093)^Math.imul(j+5000,19349663));let any=0,tot=0;
  for(let b=0;b<=g;b++)for(let a=0;a<=g;a++)HH[b*(g+1)+a]=heightAt(x0+a*st,z0+b*st);
  const id=regionSoft(x0+T/2,z0+T/2),lu=LUSH[id],tp=TIPS[id];
  for(let b=0;b<g;b++)for(let a=0;a<g;a++){const o=b*g+a,x=x0+a*st,z=z0+b*st,h=HH[b*(g+1)+a],nx=h-HH[b*(g+1)+a+1],nz=h-HH[(b+1)*(g+1)+a],q=1/Math.hypot(nx,nz,st);H[o]=h;NX[o]=nx*q;NZ[o]=nz*q;const A=LAND.paintAt?LAND.paintAt(x,z,h,st*q):{c:[.25,.55,.12],rock:0,snow:0,road:0};Cc[o*3]=A.c[0];Cc[o*3+1]=A.c[1];Cc[o*3+2]=A.c[2];
   let k=lu[0]*(1-A.rock)*(1-A.snow)*(1-sm(.3,.9,st*0+Math.hypot(nx,nz)/st));k*=sm(2.7,4.6,roadDist(x,z));if(x<-255){const u=noise(x*.09,z*.09);k*=sm(1.6+u*1.6,3.2+u*1.6,h)}
   const R=riverAt(x,z);if(R.d<22)k*=sm(R.y+.25,R.y+1,h);for(const[lx,lz,lr,ly]of LAKES)if(Math.hypot(x-lx,z-lz)<lr*1.7)k*=sm(ly+.2,ly+.8,h);if(Math.max(Math.abs(x),Math.abs(z))>470)k=0;K[o]=k;any=Math.max(any,k);tot+=k}
  const t={i,j,x:x0+T/2,z:z0+T/2,y:H[12],n:0,tn:0,d:null,td:null,used:0};const ps=pidx.get(i*1000+j);
  const lerpAt=(A,u,v,n=1,c=0)=>{const a=Math.min(E-1,u|0),b=Math.min(E-1,v|0),p=u-a,q=v-b,o=b*g+a;return(A[o*n+c]*(1-p)+A[(o+1)*n+c]*p)*(1-q)+(A[(o+g)*n+c]*(1-p)+A[(o+g+1)*n+c]*p)*q};
  const pad=PADS.some(p=>Math.hypot(t.x-p[0],t.z-p[1])<p[2])?.78:1;
  if(any>.03){const d=new Float32Array(D*F);let n=0;for(let q=0;q<D;q++){const u=r(),v=r(),e=r(),f=r(),w=r(),U=u*E,V=v*E,k=lerpAt(K,U,V),x=x0+u*T,z=z0+v*T;const nn=noise(x*.21+3,z*.21),clump=sm(.2,.62,nn);if(e>k*(.45+.7*clump))continue;if(ps&&tallAt(x,z)>.12)continue;if(clears.length&&cl(x,z))continue;
    const o=n*F;d[o]=x;d[o+1]=lerpAt(H,U,V);d[o+2]=z;d[o+3]=f*6.283;d[o+4]=lu[1]*pad*(.62+.55*clump+w*.35)*(.6+.4*Math.min(1,k*1.4));d[o+5]=q/D;d[o+6]=lerpAt(NX,U,V);d[o+7]=lerpAt(NZ,U,V);const y=.9+w*.14,m=.42+.3*clump+(f-.5)*.2;for(let c=0;c<3;c++){const b=lerpAt(Cc,U,V,3,c);d[o+8+c]=b*y;d[o+11+c]=(b*(1-m)+tp[c]*m)*1.06}n++}t.d=d.subarray(0,n*F);t.n=n}
  if(ps){const M=Math.round(T*T*(phone?4.2:5.6)),d=new Float32Array(M*F);let n=0;for(let q=0;q<M;q++){const u=r(),v=r(),f=r(),w=r(),x=x0+u*T,z=z0+v*T,k=tallAt(x,z);if(k<=.02)continue;const U=u*E,V=v*E;if(roadDist(x,z)<3.2)continue;let pid=id;for(const p of ps)if(patchAt(p,x,z)>0)pid=p.region;const c=TALLS[pid],o=n*F;d[o]=x;d[o+1]=lerpAt(H,U,V);d[o+2]=z;d[o+3]=f*6.283;d[o+4]=.52+.48*Math.min(1,k*1.3)*(.8+.35*w);d[o+5]=q/M;d[o+6]=lerpAt(NX,U,V)*.6;d[o+7]=lerpAt(NZ,U,V)*.6;const a=.88+.24*w;for(let e=0;e<3;e++){d[o+8+e]=c[0][e]*a;d[o+11+e]=c[1][e]*a}n++}t.td=d.subarray(0,n*F);t.tn=n}
  return t}
 let frame=0;const need=[],sph=new THREE.Sphere(),v3=new THREE.Vector3();
 const S={L,tiles,tallAt,dirty(x,z,r){for(const[k,t]of tiles)if(Math.hypot(t.x-x,t.z-z)<r+T)tiles.delete(k)},
  /* copy the tiles in view; budget = how many new tiles may be made now */
  fill(cam,fr,budget){frame++;const R=GU.uFar.value,RT=GU.uTall.value,cx=cam.x,cz=cam.z,ci=Math.floor(cx/T),cj=Math.floor(cz/T),n=Math.ceil(RT/T);for(const k in L)L[k].n=0;need.length=0;
   const push=(l,d,c)=>{c=Math.min(c,l.cap-l.n);if(c<=0)return;l.a.array.set(d.length===c*F?d:d.subarray(0,c*F),l.n*F);l.n+=c};
   for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const a=ci+i,b=cj+j,x=(a+.5)*T,z=(b+.5)*T,h=Math.hypot(x-cx,z-cz);if(h>RT+6)continue;const key=a*1000+b,tallHere=pidx.has(key);if(h>R+6&&!tallHere)continue;let t=tiles.get(key);
    if(!t){need.push([h,a,b,key]);continue}t.used=frame;sph.center.set(x,t.y+.5,z);sph.radius=7.5+h*.07;if(!fr.intersectsSphere(sph))continue;const d=Math.max(0,Math.hypot(h,cam.y-t.y)-5.7);
    if(t.n&&d<R){const keep=1-.9*sm(7,R*.9,d)+.07,c=Math.min(t.n,Math.ceil(t.n*keep));if(d<13)push(L.near,t.d,c);else push(L.far,t.d,c)}
    if(t.tn&&d<RT){const keep=1-.66*sm(16,RT*.8,d)+.07,c=Math.min(t.tn,Math.ceil(t.tn*keep));if(d<20)push(L.tnear,t.td,c);else push(L.tfar,t.td,c)}}
   for(const k in L){const l=L[k];l.geo.instanceCount=l.n;l.m.visible=l.n>0;if(l.n){l.a.clearUpdateRanges();l.a.addUpdateRange(0,l.n*F);l.a.needsUpdate=true}}
   if(need.length){need.sort((a,b)=>a[0]-b[0]);for(let q=0;q<Math.min(budget,need.length);q++)tiles.set(need[q][3],make(need[q][1],need[q][2]))}
   if(tiles.size>700)for(const[k,t]of tiles)if(frame-t.used>40)tiles.delete(k);
   return need.length>0}};
 return S}
