/* Where people walk. PATHS: the walking lines, tested clear of everything solid. createRoutes(G) -> way(ax,az,bx,bz) -> [[x,z],...] round walls and water, along the roads when it is far;
   line(name|i) -> the points of a walking line; clear(x0,z0,x1,z1): something was built there, look again. */
import {ROADS,riverAt,LAKES} from '../core/height.js';
export const PATHS={
 /* Sunkeep */
 gate:[[8,-21.6],[2.2,-23],[1.9,-17],[0,-12],[0,3],[0,30]],
 fire:[[9,-34],[8.2,-28.4],[8,-24.4],[9.9,-24.4]],
 marcus:[[14,-50],[14.6,-45.6],[12.9,-41],[8.4,-39.4],[8.2,-28.4],[8,-21.6],[9.9,-19.6]],
 avenue:[[8.4,-39.4],[7.2,-37.2],[5.6,-33.6],[2.2,-30],[2.2,-23]],
 east:[[14.6,-45.6],[12.4,-52],[13,-57.6],[27,-60.6],[37.5,-62],[52,-60],[62,-46],[67,-32]],
 eastRoad:[[37.5,-62],[40,-62]],
 dogs:[[7.3,-33],[8.2,-28.4],[8,-21.6],[2.2,-23],[1.9,-17],[0,-10],[0,14],[-2.6,48],[-3.4,64],[-7.4,76]],
 /* Lantern Town */
 lodge:[[-206.4,97.4],[-198,98.4],[-192,96],[-186.6,90],[-184,85.4],[-168,83.9],[-150,82.6],[-140.4,81.6],[-120,80]],
 bridge:[[-186.6,90],[-185.6,85],[-190,81],[-200,71]],
 elder:[[-188,78],[-186.4,86],[-184.2,93],[-190,97.8]],
 pip:[[-184.6,95.6],[-191,99.5],[-190.5,105.5],[-190.6,111],[-190.8,119.2]],
 stall:[[-178,90],[-178.8,89.1],[-180.9,88.9],[-182.6,90],[-183.6,93.4],[-184.6,95.6],[-189.6,98.4]],
 king:[[-141,82],[-160,83.4],[-178,84.8],[-185.4,90]],
 lamps:[[-201.2,113.8],[-201.4,108.6],[-199.8,106.2],[-197.6,104.8],[-194.6,105.6],[-193.4,109.6],[-190.6,111.3],[-186,112],[-178,110.6],[-175.4,109.4],[-174.6,103.4],[-169.8,101.6],[-168.2,96],[-164.6,89.4],[-155.5,86.8],[-145,79.6],[-155,83.4],[-167.2,81],[-181.2,81.4],[-190,84.6],[-197,87.9],[-201.6,92],[-202,95],[-200.6,99],[-201.4,108.6],[-201.2,113.8]],
 /* a few steps off the roads */
 camp1:[[70,118],[96,128],[118,144]],van:[[255.4,62],[262,62]],woods:[[10,216],[7,212]]};
/* the roads as they are built, but the first one steps round the two posts that stand in it */
const LINES=ROADS.map((R,i)=>i?R:[[0,-19],[0,30],[-2.4,54],[-2.6,66],[-8,75],...R.slice(3)]);
const CELL=.8,H2=Math.SQRT2;
export function createRoutes(G){const W=G.world;
 const wet=(x,z)=>{if(x<-340||riverAt(x,z).d<18)return W.waterAt(x,z)!==null;for(const[a,b,r]of LAKES)if(Math.abs(x-a)<r*1.6&&Math.abs(z-b)<r*1.6)return W.waterAt(x,z)!==null;return false};
 const ok=(x,z,r=.36)=>W.free(x,z,r)&&!wet(x,z);
 /* how far on to a bridge this is: 0 to 1, or -1 */
 const deck=(x,z,w=4)=>{for(const b of W.bridges||[]){const dx=b.b[0]-b.a[0],dz=b.b[1]-b.a[1],k=((x-b.a[0])*dx+(z-b.a[1])*dz)/(dx*dx+dz*dz);if(k>-.04&&k<1.04&&Math.hypot(x-b.a[0]-dx*k,z-b.a[1]-dz*k)<w)return k}return-1};
 /* the ground somebody stands on who is simply put there: on a bridge, not under it */
 const top=(x,z)=>{const h=W.heightAt(x,z);return deck(x,z)>=0?W.groundAt(x,z,h+30):W.groundAt(x,z,h+.4)};
 /* a piece of ground cut into cells, each looked at once */
 class Area{constructor(x0,z0,w,h){this.x0=x0;this.z0=z0;this.n=Math.ceil(w/CELL);this.m=Math.ceil(h/CELL);const N=this.n*this.m;this.c=new Uint8Array(N);this.g=new Float32Array(N);this.f=new Int32Array(N);this.s=new Uint8Array(N)}
  has(x,z){return x>this.x0+1&&z>this.z0+1&&x<this.x0+this.n*CELL-1&&z<this.z0+this.m*CELL-1}
  free(i,j){if(i<0||j<0||i>=this.n||j>=this.m)return false;const k=j*this.n+i;let v=this.c[k];if(!v)v=this.c[k]=ok(this.x0+(i+.5)*CELL,this.z0+(j+.5)*CELL)?1:2;return v===1}
  at(x,z){return this.free(Math.floor((x-this.x0)/CELL),Math.floor((z-this.z0)/CELL))}
  near(x,z){const i=Math.floor((x-this.x0)/CELL),j=Math.floor((z-this.z0)/CELL);if(this.free(i,j))return j*this.n+i;let b=-1,bd=1e9;for(let r=1;r<7&&b<0;r++)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.max(Math.abs(a),Math.abs(c))===r&&this.free(i+a,j+c)){const d=a*a+c*c;if(d<bd){bd=d;b=(j+c)*this.n+i+a}}return b}
  clear(){this.c.fill(0)}
  find(ax,az,bx,bz){const A=this.near(ax,az),B=this.near(bx,bz);if(A<0||B<0)return null;const n=this.n,g=this.g,f=this.f,s=this.s;g.fill(1e9);s.fill(0);const bi=B%n,bj=B/n|0,h=k=>{const x=Math.abs(k%n-bi),z=Math.abs((k/n|0)-bj);return Math.max(x,z)+.414*Math.min(x,z)};
   const Q=[A],K=[h(A)];g[A]=0;f[A]=-1;const pop=()=>{const r=Q[0],q=Q.pop(),k=K.pop();if(Q.length){let i=0;for(;;){let c=i*2+1;if(c>=Q.length)break;if(c+1<Q.length&&K[c+1]<K[c])c++;if(K[c]>=k)break;Q[i]=Q[c];K[i]=K[c];i=c}Q[i]=q;K[i]=k}return r},push=(v,k)=>{let i=Q.length;Q.push(v);K.push(k);while(i){const p=(i-1)>>1;if(K[p]<=k)break;Q[i]=Q[p];K[i]=K[p];i=p}Q[i]=v;K[i]=k};
   let n0=0;while(Q.length){const c=pop();if(s[c])continue;if(c===B){const P=[];for(let k=B;k>=0;k=f[k])P.push([this.x0+(k%n+.5)*CELL,this.z0+((k/n|0)+.5)*CELL]);return P.reverse()}s[c]=1;if(++n0>9000)return null;const i=c%n,j=c/n|0;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b||!this.free(i+a,j+b))continue;if(a&&b&&!(this.free(i+a,j)&&this.free(i,j+b)))continue;const k=(j+b)*n+i+a,q=g[c]+(a&&b?H2:1);if(q<g[k]&&!s[k]){g[k]=q;f[k]=c;push(k,q+h(k))}}}return null}}
 const areas=[new Area(-236,46,116,90),new Area(-46,-90,116,106)],made=[];
 const areaOf=(ax,az,bx,bz)=>{for(const A of areas)if(A.has(ax,az)&&A.has(bx,bz))return A;for(const A of made)if(A.has(ax,az)&&A.has(bx,bz))return A;const x0=Math.min(ax,bx)-14,z0=Math.min(az,bz)-14,A=new Area(x0,z0,Math.abs(ax-bx)+28,Math.abs(az-bz)+28);made.push(A);if(made.length>8)made.shift();return A};
 const line=(A,a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.4);for(let i=1;i<n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;if(!A.at(x,z)&&!ok(x,z,.42)||!W.free(x,z,.3))return false}return true};
 /* round what is in the way, corners cut */
 function local(ax,az,bx,bz){const a=[ax,az],b=[bx,bz],A=areaOf(ax,az,bx,bz);if(line(A,a,b))return[a,b];const P=A.find(ax,az,bx,bz);if(!P)return null;P[0]=a;P[P.length-1]=b;const out=[a];let i=0;while(i<P.length-1){let j=Math.min(P.length-1,i+46);while(j>i+1&&!line(A,P[i],P[j]))j--;out.push(P[j]);i=j}return out}
 /* the lines joined into one net */
 const N=[],E=[];const node=(x,z,r=.9)=>{for(let i=0;i<N.length;i++)if(Math.hypot(N[i][0]-x,N[i][1]-z)<r)return i;N.push([x,z]);E.push([]);return N.length-1},edge=(a,b)=>{if(a===b)return;const d=Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1]);if(!E[a].some(e=>e[0]===b)){E[a].push([b,d]);E[b].push([a,d])}};
 const add=L=>{let p=-1;for(let i=0;i<L.length;i++){if(i){const[ax,az]=L[i-1],[bx,bz]=L[i],d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/9);for(let k=1;k<n;k++){const q=node(ax+(bx-ax)*k/n,az+(bz-az)*k/n);edge(p,q);p=q}}const q=node(...L[i]);if(p>=0)edge(p,q);p=q}};
 for(const L of LINES)add(L);for(const k of['gate','marcus','avenue','east','eastRoad','lodge','bridge','camp1','van'])add(PATHS[k]);
 /* loose ends: each line's end is tied to the net where it is close */
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const d=Math.hypot(N[i][0]-N[j][0],N[i][1]-N[j][1]);if(d<5&&!E[i].some(e=>e[0]===j)&&(E[i].length<2||E[j].length<2))edge(i,j)}
 const D=[],F=[],S=[],over=N.map(p=>deck(p[0],p[1])>=0);
 function net(ax,az,bx,bz,ra=38,rb=38){let best=-1,bc=1e9;for(let i=0;i<N.length;i++){const d=Math.hypot(N[i][0]-ax,N[i][1]-az);D[i]=d<ra&&!over[i]?d*1.5:1e9;F[i]=-1;S[i]=0}for(;;){let c=-1,m=1e8;for(let i=0;i<N.length;i++)if(!S[i]&&D[i]<m){m=D[i];c=i}if(c<0||m>=bc)break;S[c]=1;const e=Math.hypot(N[c][0]-bx,N[c][1]-bz);if(e<rb&&!over[c]&&m+e*1.5<bc){bc=m+e*1.5;best=c}for(const[k,l]of E[c])if(m+l<D[k]){D[k]=m+l;F[k]=c}}
  if(best<0)return null;const P=[];for(let k=best;k>=0;k=F[k])P.push(N[k]);P.reverse();const out=[];for(let i=0;i<P.length;i++){const a=out[out.length-1],b=P[i+1];if(a&&b){const x=P[i][0]-a[0],z=P[i][1]-a[1],u=b[0]-P[i][0],w=b[1]-P[i][1];if(Math.abs(x*w-z*u)<.02*Math.hypot(x,z)*Math.hypot(u,w)&&x*u+z*w>0)continue}out.push(P[i])}return out}
 function way(ax,az,bx,bz){const d=Math.hypot(ax-bx,az-bz);if(d<.5)return[[ax,az],[bx,bz]];if(d<74){const p=local(ax,az,bx,bz);if(p&&(len(p)<d*1.9+12||d<18))return p}let m,a,b,s,e,ra=38,rb=38;/* the way on to the road and off it must be open ground, not the far bank */for(let t=0;t<8;t++){const q=net(ax,az,bx,bz,ra,rb);if(!q)break;m=q;a=m[0];b=m[m.length-1];s=local(ax,az,a[0],a[1]);e=local(b[0],b[1],bx,bz);const da=Math.hypot(a[0]-ax,a[1]-az),db=Math.hypot(b[0]-bx,b[1]-bz);if(s&&len(s)>da*2+6)s=null;if(e&&len(e)>db*2+6)e=null;if(s&&e)break;if(!s)ra=Math.max(3,da*.9);if(!e)rb=Math.max(3,db*.9)}
  if(!m)return local(ax,az,bx,bz)||[[ax,az],[bx,bz]];s=s||[[ax,az],a];e=e||[b,[bx,bz]];return s.concat(m.slice(1,-1).map(p=>p.slice()),m.length>1?e:e.slice(1))}
 return{way,local,ok,top,deck,N,E,line:k=>typeof k==='number'?LINES[k]:PATHS[k]||[],clear(){for(const A of areas)A.clear();made.length=0},nearFree(x,z,r=3){if(ok(x,z))return[x,z];for(let q=.5;q<=r;q+=.5)for(let i=0;i<12;i++){const a=i*.5236+q,X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q;if(ok(X,Z))return[X,Z]}return null}}}
export const len=P=>{let s=0;for(let i=1;i<P.length;i++)s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return s};
/* a line walked by the clock: stops {at:[x,z] or point number, t:seconds, act, k}. at(seconds) fills o {x,z,yaw,stop,done} */
export function track(P,{v=1.6,stops=[]}={}){const L=[];let t=0;const st=stops.map(s=>{let i=s.at;if(Array.isArray(i)){let bd=1e9;P.forEach((p,k)=>{if(s.after!==undefined&&k<s.after)return;const d=Math.hypot(p[0]-s.at[0],p[1]-s.at[1]);if(d<bd){bd=d;i=k}})}return{...s,i}});
 for(let i=0;i<P.length;i++){if(i){const[a,b]=P[i-1],[c,d]=P[i],l=Math.hypot(c-a,d-b);L.push({a,b,c,d,t0:t,t1:t+=l/v,yaw:Math.atan2(c-a,d-b)})}for(const s of st)if(s.i===i){const p=P[i];s.t0=t;L.push({a:p[0],b:p[1],c:p[0],d:p[1],t0:t,t1:t+=s.t,stop:s})}}
 return{T:t,v,P,L,stops:st,at(q,o){let i=o.i||0;if(i>=L.length||L[i].t0>q)i=0;while(i<L.length-1&&L[i].t1<=q)i++;o.i=i;const e=L[i],k=Math.max(0,Math.min(1,(q-e.t0)/(e.t1-e.t0||1)));o.x=e.a+(e.c-e.a)*k;o.z=e.b+(e.d-e.b)*k;if(!e.stop)o.yaw=e.yaw;o.stop=e.stop||null;o.done=q>=t;return o}}}
