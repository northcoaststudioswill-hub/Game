/* Shape tools for people: every piece is indexed, smooth, vertex-coloured and tied to bones, then packed into ONE skinned geometry.
   Pieces may carry an ink line: a dark, slightly fatter, inside-out copy packed at the END of the index so it can be skipped (shadows, distance). */
import {THREE,clamp} from '../core/kit.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z),sst=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
const _c=new THREE.Color(),_d=new THREE.Color(),INK=new THREE.Color('#1c1026');
export const mix=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k);
const make=(pos,idx)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g};
export const xf=(g,{p=[0,0,0],r=[0,0,0],s=1}={})=>{const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...r));return g.applyMatrix4(new THREE.Matrix4().compose(V(...p),q,Array.isArray(s)?V(...s):V(s,s,s)))};
const clean=g=>{g.deleteAttribute('uv');return g};
/* one dial for how round everything is; small pieces get fewer sides */
export const FINE={q:.72};const q_=(n,lo)=>Math.max(lo,Math.round(n*FINE.q)),size=o=>{const s=o&&o.s;return Array.isArray(s)?Math.max(...s):s||1};
export const sph=(o,w=12,h=8)=>{const z=size(o);if(z<.024){w=Math.min(w,6);h=4}else if(z<.05){w=Math.min(w,8);h=Math.min(h,6)}return xf(clean(new THREE.SphereGeometry(1,q_(w,5),q_(h,4))),o)};
export const cylr=(a,b,h,n,o)=>xf(clean(new THREE.CylinderGeometry(a,b,h,q_(n,6))),o);
export const toru=(r,t,o,n=16,m=6,arc=Math.PI*2)=>xf(clean(new THREE.TorusGeometry(r,t,q_(m,4),q_(n,7),arc)),o);
const weld=g=>{g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,M=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e4)).join();if(!M.has(k))M.set(k,[]);M.get(k).push(i)}
 for(const L of M.values())if(L.length>1){const v=V(0,0,0);for(const i of L)v.add(V(n.getX(i),n.getY(i),n.getZ(i)));v.normalize();for(const i of L)n.setXYZ(i,v.x,v.y,v.z)}return g};
/* rounded box: a ball pushed toward its corners */
export const rbox=(sx,sy,sz,o={},pw=.38,w=12,h=8)=>{const m_=Math.max(sx,sy,sz);if(m_<.05){w=6;h=4}else if(m_<.1){w=8;h=6}w=Math.max(8,Math.round(w*FINE.q/2)*2);h=Math.max(4,Math.round(h*FINE.q/2)*2);const g=clean(new THREE.SphereGeometry(1,w,h)),p=g.attributes.position,f=v=>Math.sign(v)*Math.pow(Math.abs(v),pw);
 for(let i=0;i<p.count;i++)p.setXYZ(i,f(p.getX(i))*sx/2,f(p.getY(i))*sy/2,f(p.getZ(i))*sz/2);return xf(weld(g),o)};
/* a tapering, bending tube. pts [[x,y,z]..], r number per point, flat = thickness along `out`, out = which way the flat side looks.
   cap: 1 closes the start, 2 the end, 3 both. Leave out an end that is buried in something else */
export function tube(pts,rad,{n=8,flat=1,out=[0,0,1],steps=0,cap=3}={}){n=q_(n,Math.min(n,5));if(steps)steps=q_(steps,pts.length-1);let P=pts.map(p=>V(...p)),R=rad;
 if(steps){const c=new THREE.CatmullRomCurve3(P,false,'catmullrom',.5),N=[],Q=[];for(let i=0;i<=steps;i++){const t=i/steps,f=t*(P.length-1),k=Math.min(P.length-2,Math.floor(f));N.push(c.getPoint(t));Q.push(rad[k]+(rad[k+1]-rad[k])*(f-k))}P=N;R=Q}
 const pos=[],idx=[],O=V(...out),T=V(),S=V(),U=V(),m=P.length;
 for(let i=0;i<m;i++){T.subVectors(P[Math.min(m-1,i+1)],P[Math.max(0,i-1)]).normalize();S.crossVectors(O,T);if(S.lengthSq()<1e-5)S.crossVectors(V(1,0,.01),T);S.normalize();U.crossVectors(T,S);
  for(let k=0;k<n;k++){const a=k/n*Math.PI*2,x=Math.cos(a)*R[i],y=Math.sin(a)*R[i]*flat;pos.push(P[i].x+S.x*x+U.x*y,P[i].y+S.y*x+U.y*y,P[i].z+S.z*x+U.z*y)}}
 for(let i=0;i<m-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
 const e=(i,end)=>{const c=pos.length/3;T.subVectors(P[Math.min(m-1,i+1)],P[Math.max(0,i-1)]).normalize().multiplyScalar(R[i]*.55*(end?1:-1)*Math.min(1,flat*1.5));pos.push(P[i].x+T.x,P[i].y+T.y,P[i].z+T.z);for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;end?idx.push(a,b,c):idx.push(b,a,c)}};
 if(cap&1)e(0,false);if(cap&2)e(m-1,true);return make(pos,idx)}
/* stacked ovals, top to bottom or bottom to top: rings [y,rx,rz,z=0,x=0]; pw<1 squares them off */
export function loft(rings,n=16,{pw=1,open=false}={}){n=q_(n,8);const up=rings[0][0]<rings[rings.length-1][0],pos=[],idx=[],m=rings.length,f=v=>Math.sign(v)*Math.pow(Math.abs(v),pw);
 for(const[y,rx,rz,z=0,x=0]of rings)for(let k=0;k<n;k++){const a=k/n*Math.PI*2;pos.push(x+f(Math.sin(a))*rx,y,z+f(Math.cos(a))*rz)}
 const q=(a,b,c)=>up?idx.push(a,b,c):idx.push(a,c,b);
 for(let i=0;i<m-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;q(a,b,a+n);q(b,b+n,a+n)}
 if(!open)for(const i of[0,m-1]){const c=pos.length/3,r=rings[i];pos.push(r[4]||0,r[0],r[3]||0);for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;i?q(a,b,c):q(b,a,c)}}
 return make(pos,idx)}
const ringAt=(rings,y)=>{const d=rings[0][0]>rings[rings.length-1][0]?1:-1;for(let i=1;i<rings.length;i++){const a=rings[i-1],b=rings[i];if((y-b[0])*d>=0||i===rings.length-1){const t=clamp((a[0]-y)/((a[0]-b[0])||1e-6),0,1);return[1,2,3,4].map(k=>(a[k]||0)+((b[k]||0)-(a[k]||0))*t)}}return[0,0,0,0]};
/* add a ring exactly at height y, so a colour can change there */
export const cut=(rings,...ys)=>{let R=rings.slice();for(const y of ys){const[a,b,c,e]=ringAt(R,y),d=R[0][0]>R[R.length-1][0]?1:-1;let i=R.findIndex(r=>(y-r[0])*d>0);if(i<0)i=R.length;R=[...R.slice(0,i),[y,a,b,c,e],...R.slice(i)]}return R};
export const onLoft=(rings,a,y,off=0)=>{const[rx,rz,z,x]=ringAt(rings,y);return[x+Math.sin(a)*(rx+off),y,z+Math.cos(a)*(rz+off)]};
/* a piece of cloth lying on a loft: rows from y0 down to y1, span(t)->[angle0,angle1] */
export function patch(rings,y0,y1,span,off=.008,nu=6,nv=5){nu=q_(nu,2);nv=q_(nv,1);const w=Math.max(...[0,.5,1].map(t=>Math.abs(span(t)[1]-span(t)[0])));nu=Math.max(nu,Math.ceil(w/.44));
 /* rows also follow the rings underneath, so cloth never cuts through cloth */
 const H=y1-y0,Y=[];for(let j=0;j<=nv;j++)Y.push(j/nv);for(const r of rings){const t=(r[0]-y0)/H;if(t>.03&&t<.97){const i=Y.findIndex((v,k)=>k&&k<nv&&Math.abs(v-t)<.45/nv);if(i>0)Y[i]=t;else if(Y.every(v=>Math.abs(v-t)>.02))Y.push(t)}}Y.sort((a,b)=>a-b);nv=Y.length-1;
 const pos=[],idx=[],uv=[];for(let j=0;j<=nv;j++){const t=Y[j],y=y0+H*t,[a,b]=span(t);for(let i=0;i<=nu;i++){const o=typeof off==='function'?off(t,i/nu):off;pos.push(...onLoft(rings,a+(b-a)*i/nu,y,o&&o<.009?.009:o));uv.push(i/nu,t)}}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;idx.push(a,c,b,b,c,d)}const g=make(pos,idx);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.userData.flat=w<2.6;return g}
/* a strap across a loft: pts [[angle,y]..] */
export function strap(rings,pts,w,off=.012,steps=12){const pos=[],idx=[],P=[];for(let i=0;i<=steps;i++){const f=i/steps*(pts.length-1),k=Math.min(pts.length-2,Math.floor(f)),t=f-k;P.push([pts[k][0]+(pts[k+1][0]-pts[k][0])*t,pts[k][1]+(pts[k+1][1]-pts[k][1])*t])}
 for(let i=0;i<=steps;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(steps,i+1)],r=.17,dx=(b[0]-a[0])*r,dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;for(const s of[-1,1])pos.push(...onLoft(rings,P[i][0]+s*dy/l*w/2/r,P[i][1]-s*dx/l*w/2,off))}
 for(let i=0;i<steps;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}const g=make(pos,idx),n=g.attributes.normal,p=g.attributes.position;let k=0;for(let i=0;i<p.count;i++)k+=n.getX(i)*p.getX(i)+n.getZ(i)*p.getZ(i);if(k<0){idx.reverse();g.setIndex(idx);g.computeVertexNormals()}return g}
/* the head: an egg with cheeks and a chin. H={c:[x,y,z],W,H,D,jaw,cheek} */
export function headShape(H){const k=uy=>1-H.jaw*Math.pow(Math.max(0,-uy),1.7)+(H.cheek||0)*Math.exp(-Math.pow((uy+.38)/.26,2));
 const surf=(ux,uy,uz)=>{const q=k(uy);return[H.c[0]+ux*H.W*q,H.c[1]+uy*H.H,H.c[2]+uz*H.D*(uz>0?q*.5+.5:1)]};
 const fz=(x,y)=>{const uy=clamp(y/H.H,-1,1),q=k(uy),ux=x/(H.W*q);return Math.sqrt(Math.max(0,1-uy*uy-ux*ux))*H.D*(q*.5+.5)};
 return{surf,fz,H,ball(w=20,h=12){return this.shell(()=>Math.PI*.985,0,w,h)},
  at:(x,y,off=0)=>[H.c[0]+x,H.c[1]+y,H.c[2]+fz(x,y)+off],
  /* anything that covers the skull: lim(phi) = how far down (radians from the top), phi 0 = front */
  shell(lim,off,nu=18,nv=6,tuck=.02){nu=q_(nu,10);nv=q_(nv,4);const pos=[],idx=[],uv=[1,0],o=typeof off==='function'?off:()=>off,pt=(ph,th,d)=>{const u=[Math.sin(th)*Math.sin(ph),Math.cos(th),Math.sin(th)*Math.cos(ph)],s=surf(...u),n=V(u[0]/H.W,u[1]/H.H,u[2]/H.D).normalize();pos.push(s[0]+n.x*d,s[1]+n.y*d,s[2]+n.z*d)};
   pt(0,0,o(0,0));for(let j=1;j<=nv+1;j++)for(let i=0;i<nu;i++){const ph=i/nu*Math.PI*2,L=lim(ph),t=Math.min(1,j/nv);pt(ph,L*t+(j>nv?.03:0),j>nv?-tuck:o(ph,t));uv.push(Math.cos(ph),t)}
   for(let i=0;i<nu;i++)idx.push(0,1+i,1+(i+1)%nu);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=1+j*nu+i,b=1+j*nu+(i+1)%nu;idx.push(a,a+nu,b,b,a+nu,b+nu)}const g=make(pos,idx);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g},
  /* flat things drawn on the face */
  _n(g){const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const v=V((p.getX(i)-H.c[0])/H.W*.8,(p.getY(i)-H.c[1])/H.H*.6+.1,1).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g},
  disc(x,y,rx,ry,off,n=14,shape){const pos=[],idx=[];pos.push(...this.at(x,y,off));for(let i=0;i<n;i++){const a=i/n*Math.PI*2,q=shape?shape(a):[Math.cos(a),Math.sin(a)];pos.push(...this.at(x+q[0]*rx,y+q[1]*ry,off))}
   for(let i=0;i<n;i++){const a=1+i,b=1+(i+1)%n;idx.push(0,a,b)}return this._n(make(pos,idx))},
  line(pts,w,off){const pos=[],idx=[],m=pts.length;for(let i=0;i<m;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(m-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ww=(Array.isArray(w)?w[i]:w*Math.pow(Math.sin(Math.PI*(i+.6)/(m+.2)),.6))/2;pos.push(...this.at(pts[i][0]-dy/l*ww,pts[i][1]+dx/l*ww,off),...this.at(pts[i][0]+dy/l*ww,pts[i][1]-dx/l*ww,off))}
 for(let i=0;i<m-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}return this._n(make(pos,idx))}}}
export const arc=(x,y,w,h,n=7)=>Array.from({length:n},(_,i)=>{const t=i/(n-1)*2-1;return[x+t*w,y+h*(1-t*t)]});
/* crisp colour edges: each triangle takes one colour, from its middle; smooth light is kept */
/* f gets x,y,z,nx,ny,nz and, on patches, across,down (on hats: cos of the way round, how far down) */
const facets=(g,f)=>{const c=[],G=g.toNonIndexed(),P=G.attributes.position,N=G.attributes.normal;for(let i=0;i<P.count;i+=3){let q=[0,0,0,0,0,0],U=G.attributes.uv;if(U)q.push((U.getX(i)+U.getX(i+1)+U.getX(i+2))/3,(U.getY(i)+U.getY(i+1)+U.getY(i+2))/3);for(let j=0;j<3;j++){q[0]+=P.getX(i+j)/3;q[1]+=P.getY(i+j)/3;q[2]+=P.getZ(i+j)/3;q[3]+=N.getX(i+j)/3;q[4]+=N.getY(i+j)/3;q[5]+=N.getZ(i+j)/3}const k=f(...q);c.push(k,k,k)}
 G.setIndex([...Array(P.count).keys()]);G.userData.c=c;return{geo:G,col:c}};
/* collects pieces */
export class Build{constructor(bones){this.names=bones.map(b=>b[0]);this.P=[];this.ink=.006}
 /* bone: a name, or (x,y,z)=>[[name,weight],...] */
 add(geo,col,bone,{o=1,shade=.16,glow=0,hard=0}={}){if(geo.userData.flat)o=0;if(o){geo.computeBoundingSphere();if(geo.boundingSphere.radius<.055)o=0}if(hard)col=facets(geo,col);this.P.push({geo,col:col.col||col,bone,o,shade,glow});if(col.geo)this.P[this.P.length-1].geo=col.geo;return this}
 /* forget the triangles that lie wholly inside something else: `under` says where that is. bone: only what hangs on that bone; from: only pieces added since */
 cull(under,bone,from=0){for(const p of this.P.slice(from)){if(bone&&p.bone!==bone)continue;const q=p.geo.attributes.position,I=p.geo.index,k=[],on=i=>under(q.getX(i),q.getY(i),q.getZ(i));for(let i=0;i<I.count;i+=3){const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2);if(!(on(a)&&on(b)&&on(c)))k.push(a,b,c)}if(k.length<I.count)p.geo.setIndex(k)}return this}
 pack(glow=0){const L=this.P.filter(p=>p.glow==glow);if(!L.length)return null;let nv=0,ni=0;for(const p of L){const v=p.geo.attributes.position.count,q=p.geo.index.count;nv+=v*(p.o?2:1);ni+=q*(p.o?2:1)}
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),si=new Uint8Array(nv*4),sw=new Float32Array(nv*4),idx=new Uint16Array(ni);let v=0,q=0,q2=0;for(const p of L)q2+=p.geo.index.count;const base=q2;
  for(const p of L){const g=p.geo,P=g.attributes.position,N=g.attributes.normal,I=g.index,c=P.count;let y0=1e9,y1=-1e9;for(let i=0;i<c;i++){y0=Math.min(y0,P.getY(i));y1=Math.max(y1,P.getY(i))}
   for(let pass=0;pass<(p.o?2:1);pass++){for(let i=0;i<c;i++){const k=v+i,x=P.getX(i),y=P.getY(i),z=P.getZ(i),w=pass?this.ink*p.o:0;pos[k*3]=x+N.getX(i)*w;pos[k*3+1]=y+N.getY(i)*w;pos[k*3+2]=z+N.getZ(i)*w;nor[k*3]=N.getX(i);nor[k*3+1]=N.getY(i);nor[k*3+2]=N.getZ(i);
     _c.set(Array.isArray(p.col)?p.col[i]:typeof p.col==='function'?p.col(x,y,z,N.getX(i),N.getY(i),N.getZ(i)):p.col);if(p.shade&&!pass){const t=(y-y0)/((y1-y0)||1);_c.multiplyScalar(1-p.shade*(1-t)*(1-t)*1.5+p.shade*.25*t)}if(pass){_c.multiplyScalar(.27).lerp(INK,.3)}
     col[k*3]=_c.r;col[k*3+1]=_c.g;col[k*3+2]=_c.b;
     const W=typeof p.bone==='string'?null:p.bone(x,y,z);if(!W){si[k*4]=this.id(p.bone);sw[k*4]=1}else{let s=0;for(const a of W)s+=a[1];W.slice(0,4).forEach((a,j)=>{si[k*4+j]=this.id(a[0]);sw[k*4+j]=a[1]/s})}}
    if(!pass)for(let i=0;i<I.count;i++)idx[q++]=I.getX(i)+v;else for(let i=0;i<I.count;i+=3){idx[q2++]=I.getX(i)+v;idx[q2++]=I.getX(i+2)+v;idx[q2++]=I.getX(i+1)+v}
    v+=c}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setIndex(new THREE.BufferAttribute(idx,1));
  g.userData={base,all:ni};return g}
 id(n){const i=this.names.indexOf(n);if(i<0)throw new Error('no bone '+n);return i}}
