/* A small sculpting kit: distance fields in, light triangles out. Metres; below 0 is inside. */
import { MeshoptSimplifier as MS } from './vendor/meshopt_simplifier.js';
export const cl=(x,a,b)=>x<a?a:x>b?b:x, mixv=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)}, H=Math.hypot;
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
export const smax=(a,b,k)=>-smin(-a,-b,k);
export const ell=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=H(a,b,d),k1=H(a/r[0],b/r[1],d/r[2]);return k1<1e-6?-Math.min(...r):k0*(k0-1)/k1};
export const sph=(x,y,z,c,r)=>H(x-c[0],y-c[1],z-c[2])-r;
export const cone=(x,y,z,a,b,r1,r2)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];const t=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);return H(px-bx*t,py-by*t,pz-bz*t)-(r1+(r2-r1)*t)};
/* a patch lying on a body: base is the distance to the body, inside how far inside the pattern piece (poly), t how thick; edges rounded by r */
export const patch=(base,inside,t,r=.003)=>smax(inside,Math.max(base-t,-(base+.010)),r);
export const box=(x,y,z,c,h,r)=>{const a=Math.abs(x-c[0])-h[0]+r,b=Math.abs(y-c[1])-h[1]+r,d=Math.abs(z-c[2])-h[2]+r;return H(Math.max(a,0),Math.max(b,0),Math.max(d,0))+Math.min(Math.max(a,b,d),0)-r};
// signed distance to a 2D polygon
export const poly=(x,y,P)=>{let d=1e9,s=1;for(let i=0,j=P.length-1;i<P.length;j=i++){const ex=P[j][0]-P[i][0],ey=P[j][1]-P[i][1],wx=x-P[i][0],wy=y-P[i][1],t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1),bx=wx-ex*t,by=wy-ey*t;d=Math.min(d,bx*bx+by*by);const c1=y>=P[i][1],c2=y<P[j][1],c3=ex*wy>ey*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s}return s*Math.sqrt(d)};
// a tube of ellipses up the y axis: rings [y, rx, rz, cx, cz], squareness e
export const loft=(x,y,z,R,e=2)=>{let i=0;const n=R.length;while(i<n-2&&y>R[i+1][0])i++;const A=R[i],B=R[i+1];let t=cl((y-A[0])/(B[0]-A[0]),0,1);
 const A0=R[Math.max(0,i-1)],B1=R[Math.min(n-1,i+2)];const c=(k)=>{const p0=A0[k]||0,p1=A[k]||0,p2=B[k]||0,p3=B1[k]||0;return .5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t*t*t)};
 const rx=c(1),rz=c(2),cx=c(3),cz=c(4),a=Math.abs(x-cx)/rx,b=Math.abs(z-cz)/rz;const q=Math.pow(Math.pow(a,e)+Math.pow(b,e),1/e);const len=H(x-cx,z-cz);let d=q<1e-5?-Math.min(rx,rz):len*(1-1/q);
 const cap=Math.max(R[0][0]-y,y-R[n-1][0]);return cap>0?(d>0?H(d,cap):Math.max(d,cap)):Math.max(d,cap)};
// surface nets over a sparse block grid
export function mesh(f,lo,hi,h){
 const N=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[nx,ny,nz]=N,B=8,V=new Float32Array(nx*ny*nz).fill(1e3),id=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const c=f(lo[0]+(i+B/2)*h,lo[1]+(j+B/2)*h,lo[2]+(k+B/2)*h);if(Math.abs(c)>B*h*1.25+.012){const v=c>0?1e3:-1e3;for(let c2=k;c2<Math.min(k+B,nz);c2++)for(let b=j;b<Math.min(j+B,ny);b++)V.fill(v,id(i,b,c2),id(Math.min(i+B,nx)-1,b,c2)+1);continue;}
  for(let c2=k;c2<Math.min(k+B,nz);c2++)for(let b=j;b<Math.min(j+B,ny);b++)for(let a=i;a<Math.min(i+B,nx);a++)V[id(a,b,c2)]=f(lo[0]+a*h,lo[1]+b*h,lo[2]+c2*h);}
 const pos=[],idx=[],vi=new Int32Array(nx*ny*nz).fill(-1);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,sx=0,sy=0,sz=0;const g=(a,b,c)=>V[id(i+a,j+b,k+c)];let m=0;for(let q=0;q<8;q++)if(g(q&1,q>>1&1,q>>2&1)<0)m++;if(!m||m===8)continue;
  for(let q=0;q<8;q++)for(let ax=0;ax<3;ax++){if(q>>ax&1)continue;const r=q|1<<ax,a=g(q&1,q>>1&1,q>>2&1),b=g(r&1,r>>1&1,r>>2&1);if((a<0)===(b<0))continue;const t=cl(a/(a-b),0,1);sx+=(q&1)+(ax===0?t:0);sy+=(q>>1&1)+(ax===1?t:0);sz+=(q>>2&1)+(ax===2?t:0);n++}
  vi[id(i,j,k)]=pos.length/3;pos.push(lo[0]+(i+sx/n)*h,lo[1]+(j+sy/n)*h,lo[2]+(k+sz/n)*h)}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=V[id(i,j,k)]<0;for(let ax=0;ax<3;ax++){const o=[1,nx,nx*ny][ax],b=V[id(i,j,k)+o]<0;if(a===b)continue;const u=[1,nx,nx*ny][(ax+1)%3],v=[1,nx,nx*ny][(ax+2)%3],q=id(i,j,k),A=vi[q],Bv=vi[q-u],C=vi[q-u-v],D=vi[q-v];if(A<0||Bv<0||C<0||D<0)continue;if(a)idx.push(A,Bv,C,A,C,D);else idx.push(A,C,Bv,A,D,C)}}
 return {pos:new Float32Array(pos),idx:new Uint32Array(idx)}}
export const grad=(f,x,y,z,e=.0012)=>{const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=H(a,b,c)||1;return[a/l,b/l,c/l]};
/* one piece of somebody. q = { name, f, lo, hi, h: how fine, tris: [close, play, far], col(x,y,z) -> [r,g,b] linear, occ: what shades it, cw: how much colour matters, err, ne }
   Comes back with three lists of triangles over one list of points; the far ones use only the first points, the play ones a few more. */
export async function piece(q){
 await MS.ready;const {name,f,lo,hi,h,col}=q,tris=[].concat(q.tris),t0=Date.now(),m=mesh(f,lo,hi,h),nv=m.pos.length/3,A=new Float32Array(nv*6);
 for(let i=0;i<nv;i++){for(let s=0;s<2;s++){const x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2],d=f(x,y,z),g=grad(f,x,y,z),k=cl(d,-h,h)*.8;m.pos[i*3]-=g[0]*k;m.pos[i*3+1]-=g[1]*k;m.pos[i*3+2]-=g[2]*k}const x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2],c=col(x,y,z),g=grad(f,x,y,z,q.ne||.0016);for(let k=0;k<3;k++){A[i*6+k]=Math.sqrt(c[k]);A[i*6+3+k]=g[k]}}
 const cw=q.cw??.25,nw=q.nw??.04,L=[];let from=m.idx;for(let l=0;l<3;l++){const want=tris[l]??0;if(!want){L.push(new Uint32Array(0));continue}const[ix]=MS.simplifyWithAttributes(from,m.pos,3,A,6,[cw,cw,cw,nw,nw,nw],null,want*3,(q.err??.02)*[1,2.5,8][l],l===2?['Prune']:[]);L.push(ix);from=ix}
 const map=new Map(),order=[],n=[0,0,0];for(const l of[2,1,0]){for(const v of L[l])if(!map.has(v)){map.set(v,order.length);order.push(v)}n[l]=order.length}
 const pos=[],nor=[],color=[],occ=q.occ||f;for(const v of order){const x=m.pos[v*3],y=m.pos[v*3+1],z=m.pos[v*3+2],g=grad(f,x,y,z,q.ne||.0016);pos.push(x,y,z);nor.push(...g);let a=0,w=1,W=0;for(let s=1;s<=6;s++){const r=.0036*s*s+.003;a+=w*Math.max(0,r-Math.min(occ(x+g[0]*r,y+g[1]*r,z+g[2]*r),r))/r;W+=w;w*=.82}const ao=cl(1-a/W*1.1,0,1),c=col(x,y,z),k=mixv(q.dark??.34,1,ao);color.push(c[0]*k,c[1]*k,c[2]*k)}
 const idx=L.map(l=>Array.from(l,v=>map.get(v)));let sg=0;const I=idx.find(i=>i.length)||[];for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3],u=[0,1,2].map(k=>pos[b+k]-pos[a+k]),v=[0,1,2].map(k=>pos[c+k]-pos[a+k]);sg+=Math.sign((u[1]*v[2]-u[2]*v[1])*nor[a]+(u[2]*v[0]-u[0]*v[2])*nor[a+1]+(u[0]*v[1]-u[1]*v[0])*nor[a+2])}
 if(sg<0)for(const l of idx)for(let i=0;i<l.length;i+=3){const t=l[i+1];l[i+1]=l[i+2];l[i+2]=t}
 console.log(name.padEnd(9),String(m.idx.length/3).padStart(7),'->',idx.map(i=>i.length/3).join(' / ').padEnd(20),n.join(' / ').padEnd(20),'points',((Date.now()-t0)/1000).toFixed(1)+' s');return{name,pos,nor,color,idx,n}}
