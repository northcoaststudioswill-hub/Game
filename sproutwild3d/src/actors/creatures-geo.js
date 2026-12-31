/* Sculpting tools for the buddies. A body is a handful of soft shapes melted together (a signed distance field),
   turned into one smooth, evenly spaced skin. Markings are cut into the mesh so their edges stay crisp.
   Each shape belongs to a bone; the skin takes its weights from the shapes nearest to it. */
import {THREE,rng} from '../core/kit.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),_c=new THREE.Color(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
export const col=c=>{_c.set(c);return[_c.r,_c.g,_c.b]};
export const mix=(a,b,k)=>{const A=Array.isArray(a)?a:col(a),B=Array.isArray(b)?b:col(b);return[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k]};
export const grad=(stops)=>{const S=stops.map(([k,c])=>[k,col(c)]);return t=>{if(t<=S[0][0])return S[0][1];for(let i=1;i<S.length;i++)if(t<=S[i][0])return mix(S[i-1][1],S[i][1],(t-S[i-1][0])/(S[i][0]-S[i-1][0]));return S[S.length-1][1]}};
/* ---------- soft shapes ---------- */
function xf(p,rot){if(!rot)return(x,y,z,o)=>{o[0]=x-p[0];o[1]=y-p[1];o[2]=z-p[2]};
 const e=new THREE.Matrix4().makeRotationFromEuler(_e.set(rot[0],rot[1],rot[2])).elements;
 return(x,y,z,o)=>{x-=p[0];y-=p[1];z-=p[2];o[0]=e[0]*x+e[1]*y+e[2]*z;o[1]=e[4]*x+e[5]*y+e[6]*z;o[2]=e[8]*x+e[9]*y+e[10]*z}}
const _o=[0,0,0];
export function ell(p,r,rot){const t=xf(p,rot),[a,b,c]=r,mn=Math.min(a,b,c),R=Math.max(a,b,c);return{lo:p.map((v,i)=>v-(rot?R:r[i])),hi:p.map((v,i)=>v+(rot?R:r[i])),c:p,
 d(x,y,z){t(x,y,z,_o);const X=_o[0],Y=_o[1],Z=_o[2],k0=Math.sqrt(X*X/a/a+Y*Y/b/b+Z*Z/c/c),k1=Math.sqrt(X*X/a/a/a/a+Y*Y/b/b/b/b+Z*Z/c/c/c/c);return k1<1e-6?-mn:k0*(k0-1)/k1}}}
export function capsule(a,b,ra,rb=ra){const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],L=bx*bx+by*by+bz*bz||1e-9,R=Math.max(ra,rb);return{lo:a.map((v,i)=>Math.min(v,b[i])-R),hi:a.map((v,i)=>Math.max(v,b[i])+R),c:a.map((v,i)=>(v+b[i])/2),
 d(x,y,z){x-=a[0];y-=a[1];z-=a[2];let t=(x*bx+y*by+z*bz)/L;t=t<0?0:t>1?1:t;x-=bx*t;y-=by*t;z-=bz*t;return Math.sqrt(x*x+y*y+z*z)-(ra+(rb-ra)*t)}}}
export function rbox(p,h,r,rot){const t=xf(p,rot),R=Math.hypot(...h);return{lo:p.map((v,i)=>v-(rot?R:h[i])),hi:p.map((v,i)=>v+(rot?R:h[i])),c:p,
 d(x,y,z){t(x,y,z,_o);const X=Math.abs(_o[0])-h[0]+r,Y=Math.abs(_o[1])-h[1]+r,Z=Math.abs(_o[2])-h[2]+r,a=Math.max(X,0),b=Math.max(Y,0),c=Math.max(Z,0);return Math.sqrt(a*a+b*b+c*c)+Math.min(Math.max(X,Y,Z),0)-r}}}
/* a surface of revolution round the y axis through p: prof=[[radius,y],...] from bottom to top */
export function lathe(p,prof,rot){const t=xf(p,rot),n=prof.length;let R=0,y0=1e9,y1=-1e9;for(const[r,y]of prof){R=Math.max(R,r);y0=Math.min(y0,y);y1=Math.max(y1,y)}const Q=rot?Math.hypot(R,Math.max(-y0,y1)):0;
 return{lo:rot?p.map(v=>v-Q):[p[0]-R,p[1]+y0,p[2]-R],hi:rot?p.map(v=>v+Q):[p[0]+R,p[1]+y1,p[2]+R],c:[p[0],p[1]+(y0+y1)/2,p[2]],
 d(x,y,z){t(x,y,z,_o);const u=Math.hypot(_o[0],_o[2]),v=_o[1];let best=1e9,s=1;
  /* polygon distance: the profile closed along the axis */
  for(let i=0;i<=n;i++){const A=i===0?[0,prof[0][1]]:prof[i-1],B=i===n?[0,prof[n-1][1]]:prof[i],ex=B[0]-A[0],ey=B[1]-A[1],wx=u-A[0],wy=v-A[1],k=Math.max(0,Math.min(1,(wx*ex+wy*ey)/(ex*ex+ey*ey||1e-9))),dx=wx-ex*k,dy=wy-ey*k;best=Math.min(best,dx*dx+dy*dy);
   const c1=v>=A[1],c2=v<B[1],c3=ex*wy>ey*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s}
  return s*Math.sqrt(best)}}}
/* all shapes of one skin melted together */
export function field(prims){const n=prims.length;return(x,y,z)=>{let d=1e9;for(let i=0;i<n;i++){const P=prims[i],e=P.d(x,y,z);if(i===0){d=e;continue}const k=P.k;const h=k-Math.abs(d-e);d=(d<e?d:e)-(h>0?h*h/(4*k):0)}return d}}
/* ---------- the skin ---------- */
function nets(F,lo,hi,cell){
 const nx=Math.ceil((hi[0]-lo[0])/cell)+3,ny=Math.ceil((hi[1]-lo[1])/cell)+3,nz=Math.ceil((hi[2]-lo[2])/cell)+3,ox=lo[0]-cell*1.02,oy=lo[1]-cell*1.02,oz=lo[2]-cell*1.02;
 const val=new Float32Array(nx*ny*nz),B=4,sk=cell*B*1.5;
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const c=F(ox+(i+1.5)*cell,oy+(j+1.5)*cell,oz+(k+1.5)*cell),far=Math.abs(c)>sk;
  for(let K=k;K<Math.min(nz,k+B);K++)for(let J=j;J<Math.min(ny,j+B);J++)for(let I=i;I<Math.min(nx,i+B);I++)val[I+nx*(J+ny*K)]=far?c:F(ox+I*cell,oy+J*cell,oz+K*cell)}
 const idx=new Int32Array(nx*ny*nz).fill(-1),pos=[],tri=[],at=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0,sx=0,sy=0,sz=0,c=0;const g=at(i,j,k),v=[val[g],val[g+1],val[g+nx],val[g+nx+1],val[g+nx*ny],val[g+nx*ny+1],val[g+nx*ny+nx],val[g+nx*ny+nx+1]];
  for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(m===0||m===255)continue;
  for(let a=0;a<8;a++)for(let b=0;b<3;b++){const e=a|1<<b;if(e===a)continue;if((v[a]<0)!==(v[e]<0)){const t=v[a]/(v[a]-v[e]);sx+=(a&1)+(b===0?t:0);sy+=(a>>1&1)+(b===1?t:0);sz+=(a>>2&1)+(b===2?t:0);c++}}
  idx[g]=pos.length/3;pos.push(ox+(i+sx/c)*cell,oy+(j+sy/c)*cell,oz+(k+sz/c)*cell)}
 const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;if(f){const t=b;b=d;d=t}const D=(p,q)=>{const x=pos[p*3]-pos[q*3],y=pos[p*3+1]-pos[q*3+1],z=pos[p*3+2]-pos[q*3+2];return x*x+y*y+z*z};if(D(a,c)<D(b,d))tri.push(a,b,c,a,c,d);else tri.push(a,b,d,b,c,d)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const g=at(i,j,k),s=val[g]<0;
  if(s!==(val[g+1]<0))quad(idx[at(i,j-1,k-1)],idx[at(i,j,k-1)],idx[g],idx[at(i,j-1,k)],!s);
  if(s!==(val[g+nx]<0))quad(idx[at(i-1,j,k-1)],idx[at(i-1,j,k)],idx[g],idx[at(i,j,k-1)],!s);
  if(s!==(val[g+nx*ny]<0))quad(idx[at(i-1,j-1,k)],idx[at(i,j-1,k)],idx[g],idx[at(i-1,j,k)],!s)}
 return{pos,tri}}
const E=.0015;
export function gradient(F,x,y,z,o){const a=F(x+E,y,z)-F(x-E,y,z),b=F(x,y+E,z)-F(x,y-E,z),c=F(x,y,z+E)-F(x,y,z-E),l=Math.hypot(a,b,c)||1;o[0]=a/l;o[1]=b/l;o[2]=c/l;o[3]=l/(2*E);return o}
const _g=[0,0,0,1];
const settle=(F,p,i,n=2)=>{for(let q=0;q<n;q++){const d=F(p[i],p[i+1],p[i+2]);gradient(F,p[i],p[i+1],p[i+2],_g);const s=Math.max(-.03,Math.min(.03,d/Math.max(.4,_g[3])));p[i]-=_g[0]*s;p[i+1]-=_g[1]*s;p[i+2]-=_g[2]*s}};
/* top 4 bone weights at a point */
export function weigh(prims,x,y,z,soft){const W={};let mn=1e9;const ds=prims.map(P=>{const d=P.d(x,y,z);if(d<mn)mn=d;return d});ds.forEach((d,i)=>{const w=Math.exp(-(d-mn)/(prims[i].soft||soft));if(w>.02)W[prims[i].b]=(W[prims[i].b]||0)+w});
 const L=Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,b)=>a+b[1],0);return L.map(([b,w])=>[+b,w/s])}
/* prims:[{d,lo,hi,b:bone index,c:[r,g,b],k}], paints:[{f(x,y,z)->signed,c|c(x,y,z),glow}] -> {pos,nor,col,glow,skin,idx} */
export function sculpt({prims,paints=[],tris=1800,soft=.05,shade=.42,cols=.012}){
 const F=field(prims),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];let mk=0;for(const P of prims){mk=Math.max(mk,P.k);for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],P.lo[i]);hi[i]=Math.max(hi[i],P.hi[i])}}for(let i=0;i<3;i++){lo[i]-=mk*.3;hi[i]+=mk*.3}
 const size=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]),c0=size/18,q0=nets(F,lo,hi,c0).tri.length/3,cell=Math.max(size/64,c0*Math.sqrt(q0/tris)),M=nets(F,lo,hi,cell),p=M.pos,T=M.tri,n=p.length/3;
 /* settle on the true surface and even the spacing out */
 const nb=Array.from({length:n},()=>new Set());for(let i=0;i<T.length;i+=3){const[a,b,c]=[T[i],T[i+1],T[i+2]];nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
 for(let i=0;i<n;i++)settle(F,p,i*3);
 for(let r=0;r<2;r++){const q=p.slice();for(let i=0;i<n;i++){let x=0,y=0,z=0;for(const j of nb[i]){x+=p[j*3];y+=p[j*3+1];z+=p[j*3+2]}const l=nb[i].size||1;q[i*3]=p[i*3]*.4+x/l*.6;q[i*3+1]=p[i*3+1]*.4+y/l*.6;q[i*3+2]=p[i*3+2]*.4+z/l*.6}for(let i=0;i<n*3;i++)p[i]=q[i];for(let i=0;i<n;i++)settle(F,p,i*3)}
 /* cut the markings in: pull the nearer end of every crossed edge onto the line */
 const lock=new Uint8Array(n),fv=paints.map(()=>new Float32Array(n));
 paints.forEach((P,pi)=>{const f=fv[pi];for(let i=0;i<n;i++)f[i]=P.f(p[i*3],p[i*3+1],p[i*3+2]);if(P.soft)return;
  for(let i=0;i<n;i++){if(lock[i])continue;let b=-1,bt=.62;for(const j of nb[i])if((f[i]<0)!==(f[j]<0)){const t=Math.abs(f[i])/(Math.abs(f[i])+Math.abs(f[j])||1);if(t<bt){bt=t;b=j}}
   if(b>=0&&(bt<=.5||lock[b])){for(let a=0;a<3;a++)p[i*3+a]+=(p[b*3+a]-p[i*3+a])*bt;settle(F,p,i*3,1);lock[i]=1;f[i]=0;for(let q=0;q<pi;q++)if(Math.abs(fv[q][i])>1e-9)fv[q][i]=paints[q].f(p[i*3],p[i*3+1],p[i*3+2])}}});
 const nor=new Float32Array(n*3),base=new Float32Array(n*3),occ=new Float32Array(n),skin=[];const g=[0,0,0,1];
 for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];gradient(F,x,y,z,g);nor[i*3]=g[0];nor[i*3+1]=g[1];nor[i*3+2]=g[2];
  let o=0;for(const s of[.05,.12])o+=Math.max(0,1-F(x+g[0]*s,y+g[1]*s,z+g[2]*s)/s);occ[i]=1-shade*Math.min(1,o*.62)-.1*Math.max(0,-g[1]);
  let mn=1e9;const ds=prims.map(P=>{const d=P.d(x,y,z);if(d<mn)mn=d;return d});let s=0;for(let q=0;q<prims.length;q++){const w=Math.exp(-(ds[q]-mn)/cols);s+=w;const c=typeof prims[q].c==='function'?prims[q].c(x,y,z):prims[q].c;for(let a=0;a<3;a++)base[i*3+a]+=c[a]*w}for(let a=0;a<3;a++)base[i*3+a]/=s;
  skin.push(weigh(prims,x,y,z,soft))}
 /* a marked face takes its marking's colour whole; vertices on a line are doubled */
 const O={pos:[],nor:[],col:[],glow:[],skin:[],idx:[]},key=new Map();
 for(let i=0;i<T.length;i+=3){let m=-1;for(let q=0;q<paints.length;q++){const f=fv[q];if(!paints[q].soft&&f[T[i]]+f[T[i+1]]+f[T[i+2]]<0)m=q}
  for(let a=0;a<3;a++){const v=T[i+a],k=v*32+m+1;let o=key.get(k);if(o===undefined){o=O.pos.length/3;key.set(k,o);O.pos.push(p[v*3],p[v*3+1],p[v*3+2]);O.nor.push(nor[v*3],nor[v*3+1],nor[v*3+2]);
    let c=m<0?[base[v*3],base[v*3+1],base[v*3+2]]:paints[m].c;if(typeof c==='function')c=c(p[v*3],p[v*3+1],p[v*3+2]);
    for(let q=0;q<paints.length;q++)if(paints[q].soft){const w=Math.max(0,Math.min(1,.5-fv[q][v]/paints[q].soft));if(w>0&&(m<0||paints[q].over))c=mix(c,paints[q].c,w*(paints[q].a||1))}
    /* shade leans to violet, never to grey */
    const h=occ[v],gl=m<0?0:paints[m].glow||0,u=gl?1:h;O.col.push(c[0]*(u*.96+.04),c[1]*(u*1.02-.02),c[2]*(u*.8+.2));O.glow.push(gl);O.skin.push(skin[v])}
   O.idx.push(o)}}
 return O}
/* walk from outside onto the skin along dir; returns [x,y,z] or null */
export function cast(F,o,d,max=2){let x=o[0],y=o[1],z=o[2],t=0;for(let i=0;i<90&&t<max;i++){const s=F(x,y,z);if(s<.0006)return[x,y,z];const q=Math.max(.0008,s*.7);x+=d[0]*q;y+=d[1]*q;z+=d[2]*q;t+=q}return null}
/* ---------- shapes added on top: leaves, horns, flames, petals, blocks ---------- */
export const flat=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
export function tube(pts,rad,sides=6,segs=pts.length*2,{sq=1}={}){const c=pts.length===2?null:new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal'),P=[],N=[],I=[],pr=V(0,0,0),A=V(...pts[0]),B=V(...pts[pts.length-1]),t=V(0,0,0),nx=V(1,0,0),bn=V(0,0,0);
 const tang=u=>c?c.getTangent(u,t):t.copy(B).sub(A).normalize();tang(0);if(Math.abs(t.x)>.9)nx.set(0,0,1);nx.addScaledVector(t,-nx.dot(t)).normalize();
 for(let i=0;i<=segs;i++){const u=i/segs;if(c)c.getPoint(u,pr);else pr.lerpVectors(A,B,u);tang(u);nx.addScaledVector(t,-nx.dot(t)).normalize();bn.crossVectors(t,nx);const f=u*(rad.length-1),k=Math.min(rad.length-2,Math.floor(f)),r=rad.length<2?rad[0]:rad[k]+(rad[k+1]-rad[k])*(f-k);
  for(let j=0;j<sides;j++){const a=j/sides*Math.PI*2,C=Math.cos(a),S=Math.sin(a)*sq;P.push(pr.x+(nx.x*C+bn.x*S)*r,pr.y+(nx.y*C+bn.y*S)*r,pr.z+(nx.z*C+bn.z*S)*r);N.push(nx.x*C+bn.x*S,nx.y*C+bn.y*S,nx.z*C+bn.z*S)}}
 for(let i=0;i<segs;i++)for(let j=0;j<sides;j++){const a=i*sides+j,b=i*sides+(j+1)%sides;I.push(a,b,a+sides,b,b+sides,a+sides)}
 for(const e of[0,segs]){const r=rad[e?rad.length-1:0];if(r<.002)continue;if(c)c.getPoint(e/segs,pr);else pr.copy(e?B:A);tang(e/segs);const s=e?1:-1,o=P.length/3;P.push(pr.x+t.x*r*.5*s,pr.y+t.y*r*.5*s,pr.z+t.z*r*.5*s);N.push(t.x*s,t.y*s,t.z*s);for(let j=0;j<sides;j++){const a=e*sides+j,b=e*sides+(j+1)%sides;if(e)I.push(a,b,o);else I.push(b,a,o)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g}
/* a leaf or petal blade growing along +y, face to +z. curl bends the tip back; cup folds the edges up; tip 0 round..1 pointed */
export function blade(len,wid,{n=6,curl=.5,cup=.25,tip=.7,th=.05,base=.25}={}){const P=[],I=[];let y=0,z=0,a=0;const st=len/n;
 for(let i=0;i<=n;i++){const u=i/n,w=wid*.5*Math.pow(Math.sin(Math.PI*Math.min(1,base*.5+u*(1-base*.5))),.55+tip*.55)*(i===n?(tip<.3?.62:.02):1),t=wid*th*(1-u*.7)+.0008,C=Math.cos(a),S=Math.sin(a);
  /* left, front rib, right, back */
  const e=w*cup;for(const[x,d]of[[-w,e],[0,t],[w,e],[0,-t]])P.push(x,y+S*-d,z+C*d);
  a+=-curl/n;y+=Math.cos(a)*st;z+=Math.sin(a)*st}
 for(let i=0;i<n;i++)for(let j=0;j<4;j++){const p=i*4+j,q=i*4+(j+1)%4;I.push(p,p+4,q,q,p+4,q+4)}I.push(0,1,3,1,2,3);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const f=g.toNonIndexed();
 /* one crease down the middle, smooth along the length: average normals by strip and vertex */
 f.computeVertexNormals();const pp=f.attributes.position,nn=f.attributes.normal,M=new Map(),ix=g.index;for(let i=0;i<pp.count;i++){const j=i%6<3?0:0,s=((i/6|0)%4)+'_'+ix.getX(i);const v=M.get(s)||V(0,0,0);v.x+=nn.getX(i);v.y+=nn.getY(i);v.z+=nn.getZ(i);M.set(s,v)}
 for(let i=0;i<pp.count;i++){const v=M.get(((i/6|0)%4)+'_'+ix.getX(i)),l=v.length()||1;nn.setXYZ(i,v.x/l,v.y/l,v.z/l)}return f}
/* a tongue of flame along +y, tip leaning over */
export function flame(h,r,{lean=.25,n=7,s=7}={}){const pts=[[0,0,0]],rad=[r*.35];for(let i=1;i<=n;i++){const u=i/n;pts.push([Math.sin(u*2.4)*lean*h*.35,u*h,-lean*h*u*u*.5]);rad.push(r*Math.pow(Math.sin(Math.PI*Math.min(.999,.2+u*.8)),.9)*(u>.98?0:1)+.0006)}return tube(pts,rad,s,n)}
export function rock(r,seed=1,det=1,j=.18){const g=new THREE.IcosahedronGeometry(r,det),p=g.attributes.position,R={};const rn=rng(seed);for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1000)).join();const s=R[k]||(R[k]=1-j+rn()*j*2);p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s)}return flat(g)}
/* a block with cut edges */
export function block(x,y,z,b=.02,open=false){const g=new THREE.BufferGeometry(),P=[],h=[x/2,y/2,z/2],I=[];const vs=(sx,sy,sz)=>[[sx*h[0],sy*(h[1]-b),sz*(h[2]-b)],[sx*(h[0]-b),sy*h[1],sz*(h[2]-b)],[sx*(h[0]-b),sy*(h[1]-b),sz*h[2]]];
 const tri=(a,c,d)=>{const m=[(a[0]+c[0]+d[0]),(a[1]+c[1]+d[1]),(a[2]+c[2]+d[2])],u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(open&&Math.min(a[2],c[2],d[2])<-h[2]+b*1.01&&Math.max(a[2],c[2],d[2])<h[2]*.3)return;if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)P.push(...a,...d,...c);else P.push(...a,...c,...d)},quad=(a,c,d,e)=>{tri(a,c,d);tri(a,d,e)};
 for(let a=0;a<3;a++)for(const s of[-1,1]){const q=[];for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const S=[0,0,0];S[a]=s;S[(a+1)%3]=u;S[(a+2)%3]=v;q.push(vs(...S)[a])}quad(...q)}
 for(let a=0;a<3;a++)for(const u of[-1,1])for(const v of[-1,1]){const A=[0,0,0],B=[0,0,0],i=(a+1)%3,j=(a+2)%3;A[a]=-1;B[a]=1;A[i]=B[i]=u;A[j]=B[j]=v;quad(vs(...A)[i],vs(...B)[i],vs(...B)[j],vs(...A)[j])}
 for(const a of[-1,1])for(const c of[-1,1])for(const d of[-1,1])tri(...vs(a,c,d));
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g}
export const orb=(r,d=1)=>smooth(new THREE.IcosahedronGeometry(r,d),r);
function smooth(g){const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const l=Math.hypot(p.getX(i),p.getY(i),p.getZ(i))||1;n.setXYZ(i,p.getX(i)/l,p.getY(i)/l,p.getZ(i)/l)}return g}
/* turn: spin round the y axis through the origin after everything else (rings of petals) */
export const place=(g,{p=[0,0,0],r=[0,0,0],s=1,turn=0}={})=>{const S=Array.isArray(s)?s:[s,s,s];_q.setFromEuler(_e.set(...r));if(turn)_q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),turn));_m.compose(V(...p),_q,V(...S));return g.clone().applyMatrix4(_m)};
