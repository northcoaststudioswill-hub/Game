/* Where a thing of the yard may stand. One map of .5 m cells over the ground inside the wall, made when you go up to look at the yard: what is solid there, what has to stay open, and what a body
   .9 m wide can get through. Nothing gets walled in: before something solid goes down, one flood from the south gate must still reach every gate, door, place to use and place where somebody stands.
     look()              reads the world again (the yard's own solid things must be out of it: yard.js does that)
     why(def,x,z,yaw,id) -> '' or one short line     cells() for tests     reach(list) -> names that are cut off     hit(a,b) two turned boxes touch */
import {PLACES} from './life-days.js';import {PATHS} from './life-paths.js';import {FOOT} from './home-models.js';import {mine} from './home-odd.js';
export const R0=39.6,CX=0,CZ=-40;const S=.5,N=164,O=-41,{sin,cos,abs,hypot,floor,ceil,max,min}=Math;
const GATE=[[0,'the south gate'],[Math.atan2(37.5,-22),'the east gate'],[Math.atan2(-39.6,18),'the west gate'],[Math.PI,'the north gate']];
/* x,z,r and what it is called. Things to use at home: home.js, town.js */
const SPOTS=[[3.1,-43.1,.9,'the plaque'],[6.1,-44.9,1.6,'the pile'],[-13.5,-57.4,1.2,'the old stone'],[-9.1,-25.7,1.1,'the well'],[4.4,-15.8,1.1,'the board'],[11,-34.2,1.5,"Erin's stand"],[-15,-16.4,2.3,'the hay cart'],[-7.25,-27.2,1.4,'the bench by the well'],[-4.45,-15.55,1,'the hats'],[4.1,-3.6,.7,'the flag']];
/* ground that belongs to somebody: x0,z0,x1,z1 */
const RECT=[[-24.8,-43.8,-7.2,-32.2],[8.5,-38.4,14.2,-30.4],[16.6,-40.6,22.2,-34.2],[12.4,-54.2,19.6,-47.4]];
const WHO={stand:'ERIN',bed1:'ERIN',bed2:'ERIN',bed3:'ERIN',firebed:'ERIN',moon:'ERIN',chair:'MARCUS',pipes:'MARCUS',parsley:'MARCUS'};
export function box(def,x,z,yaw,grow=0){return{x,z,yaw,a:def.w/2+grow,b:def.d/2+grow}}
/* two turned boxes: do they touch? */
export function hit(p,q){const dx=q.x-p.x,dz=q.z-p.z;for(const[o,s]of[[p,1],[q,-1]]){const c=cos(o.yaw),n=sin(o.yaw),X=abs(dx*c-dz*n),Z=abs(dx*n+dz*c),t=(s>0?q:p),d=t.yaw-o.yaw,ca=abs(cos(d)),sa=abs(sin(d));if(X>o.a+t.a*ca+t.b*sa||Z>o.b+t.a*sa+t.b*ca)return false}return true}
export function createMap(G,Y){
 const hard=new Uint8Array(N*N),keep=new Uint8Array(N*N),shut=new Uint8Array(N*N),mark=new Uint8Array(N*N),tmp=new Uint8Array(N*N),F=new Int32Array(N*N),names=[''];let goals=[],start=0,was=[],key='';
 const ix=(x,z)=>{const i=floor((x-CX-O)/S),j=floor((z-CZ-O)/S);return i<0||j<0||i>=N||j>=N?-1:j*N+i},px=k=>CX+O+(k%N+.5)*S,pz=k=>CZ+O+((k/N|0)+.5)*S;
 const disc=(x,z,r,v)=>{for(let i=floor((x-r-CX-O)/S);i<=floor((x+r-CX-O)/S);i++)for(let j=floor((z-r-CZ-O)/S);j<=floor((z+r-CZ-O)/S);j++){if(i<0||j<0||i>=N||j>=N)continue;const k=j*N+i;if(hypot(px(k)-x,pz(k)-z)<=r)keep[k]=max(keep[k],v)}};
 const around=(x,z,r,f)=>{for(let i=max(0,floor((x-r-CX-O)/S));i<=min(N-1,floor((x+r-CX-O)/S));i++)for(let j=max(0,floor((z-r-CZ-O)/S));j<=min(N-1,floor((z+r-CZ-O)/S));j++)f(j*N+i)};
 const strip=(P,r,v)=>{for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i],n=ceil(hypot(c-a,d-b)/.4)||1;for(let k=0;k<=n;k++){const x=a+(c-a)*k/n,z=b+(d-b)*k/n;if(hypot(x-CX,z-CZ)<43)disc(x,z,r,v)}}};
 const goal=(x,z,n,who)=>{if(hypot(x-CX,z-CZ)<R0+1)goals.push({x,z,n,who:who||''})};
 const T={hard,keep,ix,get goals(){return goals}};
 /* keep: 1 only flat things may lie there, 2 nothing at all */
 T.look=()=>{const W=G.world,H=G.home;hard.fill(0);keep.fill(0);goals=[];key='';
  /* two metres at a time where the lawn is empty, half a metre at a time where something stands */for(let J=0;J<N;J+=4)for(let I=0;I<N;I+=4){const X=CX+O+(I+2)*S,Z=CZ+O+(J+2)*S,q=hypot(X-CX,Z-CZ),open=q<38&&W.free(X,Z,1.72);for(let j=J;j<J+4&&j<N;j++)for(let i=I;i<I+4&&i<N;i++){const k=j*N+i;shut[k]=0;if(open)continue;const x=px(k),z=pz(k),d=hypot(x-CX,z-CZ);if(d>43){hard[k]=2;shut[k]=1;continue}const f=W.free(x,z,.42);hard[k]=d<41&&!f&&!W.free(x,z,.1)?1:0;shut[k]=!f||d>40.6&&!GATE.some(g=>hypot(x-CX-sin(g[0])*40.6,z-CZ-cos(g[0])*40.6)<1.3)?1:0}}
  for(const[a,n]of GATE){const x=CX+sin(a)*40,z=CZ+cos(a)*40;disc(x,z,3.2,2);goal(CX+sin(a)*39.2,CZ+cos(a)*39.2,n)}
  strip([[0,1],[0,-46]],1.9,2);strip([[-41,-22],[34,-22]],.95,2);strip([[13,-59],[40,-62]],.95,2);strip([[0,-60],[0,-80]],.9,1);
  for(const k in PATHS)strip(PATHS[k],.7,1);disc(0,-52,9.9,2);disc(13.2,-22,4.7,2);disc(13.2,-22,5.6,1);
  for(const[x0,z0,x1,z1]of RECT)around((x0+x1)/2,(z0+z1)/2,hypot(x1-x0,z1-z0)/2,k=>{const x=px(k),z=pz(k);if(x>x0&&x<x1&&z>z0&&z<z1)keep[k]=2});
  for(const[x,z,r,n]of SPOTS){disc(x,z,r,1);goal(x,z,n)}
  for(const k in PLACES){const p=PLACES[k];if(hypot(p[0]-CX,p[1]-CZ)>42)continue;disc(p[0],p[1],.9,1);goal(p[0],p[1],k,WHO[k]);const q=p[3]&&p[3].near;if(q){disc(q[0],q[1],.7,1)}}
  for(const s of['HONKOLITH','TOADHOLE','ABYSMAL','ZEPPELOAF','DUNKLUMP','OHFER']){const m=mine(s);if(m)disc(m.x,m.z,1.5,1)}
  for(const r of H?H.list:[]){const b=r.b,f=FOOT[b.k]||[4,4],c=cos(b.yaw),s=sin(b.yaw),a=f[0]/2+.1,e=f[1]/2+.1;around(b.x,b.z,hypot(a,e)+.8,k=>{const dx=px(k)-b.x,dz=pz(k)-b.z,u=dx*c-dz*s,v=dx*s+dz*c;if(abs(u)<a&&abs(v)<e)hard[k]=1;else if(abs(u)<a+.45&&abs(v)<e+.45)keep[k]=max(keep[k],1)});
   disc(r.front.x+s*.9,r.front.z+c*.9,1.35,1);goal(r.front.x+s*.55,r.front.z+c*.55,'the '+b.k)}
  start=ix(0,-1.2);const L=flood(null);was=goals.filter(g=>near(g,L))};
 /* somebody .9 m wide, walking. extra: boxes that are in the way as well */
 function flood(boxes){mark.fill(0);tmp.set(shut);if(boxes)for(const b of boxes){const r=hypot(b.a,b.b);for(let i=max(0,floor((b.x-r-CX-O)/S));i<=min(N-1,floor((b.x+r-CX-O)/S));i++)for(let j=max(0,floor((b.z-r-CZ-O)/S));j<=min(N-1,floor((b.z+r-CZ-O)/S));j++){const k=j*N+i,dx=px(k)-b.x,dz=pz(k)-b.z,c=cos(b.yaw),s=sin(b.yaw);if(abs(dx*c-dz*s)<b.a&&abs(dx*s+dz*c)<b.b)tmp[k]=1}}
  let h=0,t=0;F[t++]=start;mark[start]=1;while(h<t){const k=F[h++],i=k%N;if(i>0&&!mark[k-1]&&!tmp[k-1]){mark[k-1]=1;F[t++]=k-1}if(i<N-1&&!mark[k+1]&&!tmp[k+1]){mark[k+1]=1;F[t++]=k+1}if(k>=N&&!mark[k-N]&&!tmp[k-N]){mark[k-N]=1;F[t++]=k-N}if(k<N*(N-1)&&!mark[k+N]&&!tmp[k+N]){mark[k+N]=1;F[t++]=k+N}}return mark}
 const near=(g,L)=>{const k=ix(g.x,g.z);if(k<0)return false;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(L[k+a+b*N])return true;return false};
 /* its solid parts as boxes in the world, with room for half a body round them */
 const solids=(def,x,z,yaw,grow=.42)=>{const c=cos(yaw),s=sin(yaw);return(def.solid||[]).map(q=>{const X=x+q[0]*c+q[1]*s,Z=z-q[0]*s+q[1]*c;return q.length>4?{x:X,z:Z,yaw,a:q[2]/2+grow,b:q[3]/2+grow}:{x:X,z:Z,yaw,a:q[2]+grow,b:q[2]+grow}})};
 T.solids=solids;T.reach=(boxes)=>{const L=flood(boxes);return was.filter(g=>!near(g,L))};
 const CUT={ERIN:'Erin has to get to her beds',MARCUS:'That is where Marcus lives'};/* ours */
 T.why=(def,x,z,yaw,id)=>{const c=cos(yaw),s=sin(yaw),a=def.w/2,b=def.d/2,nu=max(1,ceil(def.w/.4)),nv=max(1,ceil(def.d/.4));let kp=0;
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=(i/nu*2-1)*a,v=(j/nv*2-1)*b,X=x+u*c+v*s,Z=z-u*s+v*c;if(hypot(X-CX,Z-CZ)>R0)return'Inside the walls, please';const k=ix(X,Z);if(k<0)return'Inside the walls, please';if(hard[k])return'Something is already here';kp=max(kp,keep[k])}
  if(kp>1)return'Leave the paths and gardens clear';if(kp&&!def.flat)return'Somebody has to get past here';
  if(def.flat&&!def.solid)return'';const me=box(def,x,z,yaw,-.04);
  for(const t of Y.things){if(t.id===id||t.def.flat)continue;const q=box(t.def,t.x,t.z,t.yaw,-.04);if(hit(me,q))return'Something is already here';if(def.apart&&t.def.fam===def.fam&&hit(box(def,x,z,yaw,min(def.apart,t.def.apart||0)-.02),q))return def.fam==='GREEN'?'Leave a gap. No walls here':'Too close to the other one'}
  if(!def.solid)return'';const kk=def.n+','+Math.round(x*2)+','+Math.round(z*2)+','+Math.round(yaw*6)+','+Y.stamp+','+id;if(kk!==key){key=kk;const all=solids(def,x,z,yaw);for(const t of Y.things)if(t.id!==id&&t.def.solid)all.push(...solids(t.def,t.x,t.z,t.yaw));const L=T.reach(all);T.last=L.length?(CUT[L[0].who]||'Nobody gets to '+(L[0].who?L[0].who:/^[a-z0-9A-Z]+$/.test(L[0].n)?'their place':L[0].n)+' any more'):''}return T.last};
 return T}
