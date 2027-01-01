/* Where the van can go, and how. Plain numbers, no pictures.
   createVanRoads(road) -> route(ax,az,bx,bz) the way along the roads, a list of points · near(x,z) the nearest point of them {x,z}
   drive(from {x,z,yaw}, list) -> a trip. list: {exit:1} out of its place · {to:[x,z],off} along the roads to there, off: so far over on the right · {stop:name,t} · {enter:1} back into its place, backwards
     It turns round by itself, in three goes, when the next bit is behind it.
   trip: L metres, T seconds, stops [{s,name,t,t0,t1}], pose(s,out) {x,z,yaw,g 1|-1,v how fast here}, at(sec,out) {s,stop}, time(s) the second it gets there */
export const HOME=[266.6,61.2,2.62],CRUISE=4.8;const {sin,cos,PI,abs,min,max,hypot,atan2,sqrt}=Math,wrap=a=>atan2(sin(a),cos(a)),STEP=.5,ACC=1.5;
/* the ends of the roads as far as it goes: up to the gates of Sunkeep and the arch of the town, and never into the Gloom */
const NET=[[[0,17],[0,30],[-2.4,54],[-2.6,66],[-8,75],[4,120],[-4,175],[10,225]],[[-8,75],[-60,92],[-120,80],[-131,80.9]],[[4,120],[70,118],[130,140],[205,140]],[[205,140],[250,70],[290,0],[330,-70]],[[56,-55],[90,-40],[180,-50],[250,-62],[330,-70]]];
export function createVanRoads(){const N=[],E=[],id=p=>{let i=N.findIndex(q=>hypot(q[0]-p[0],q[1]-p[1])<.5);if(i<0){i=N.length;N.push(p);E.push([])}return i};
 const S=[];for(const R of NET)for(let i=1;i<R.length;i++){const a=id(R[i-1]),b=id(R[i]),l=hypot(N[a][0]-N[b][0],N[a][1]-N[b][1]);E[a].push([b,l]);E[b].push([a,l]);S.push([a,b,l])}
 const near=(x,z)=>{let b=null,bd=1e9;for(const[i,j,l]of S){const[ax,az]=N[i],dx=N[j][0]-ax,dz=N[j][1]-az,k=max(0,min(1,((x-ax)*dx+(z-az)*dz)/(l*l))),d=hypot(x-ax-dx*k,z-az-dz*k);if(d<bd){bd=d;b={x:ax+dx*k,z:az+dz*k,i,j,k,l,d}}}return b};
 function route(ax,az,bx,bz){const a=near(ax,az),b=near(bx,bz);if(a.i===b.i&&a.j===b.j)return[[a.x,a.z],[b.x,b.z]];const D=N.map(()=>1e9),F=N.map(()=>-1),done=N.map(()=>0);D[a.i]=a.k*a.l;D[a.j]=(1-a.k)*a.l;for(;;){let c=-1;for(let i=0;i<N.length;i++)if(!done[i]&&D[i]<1e9&&(c<0||D[i]<D[c]))c=i;if(c<0)break;done[c]=1;for(const[k,l]of E[c])if(D[c]+l<D[k]){D[k]=D[c]+l;F[k]=c}}
  let e=D[b.i]+b.k*b.l<D[b.j]+(1-b.k)*b.l?b.i:b.j;const P=[[b.x,b.z]];for(;e>=0;e=F[e])P.push(N[e]);P.push([a.x,a.z]);return P.reverse().filter((p,i,Q)=>!i||hypot(p[0]-Q[i-1][0],p[1]-Q[i-1][1])>.3)}
 /* corners cut as wide as a van needs */
 const round=P=>{const o=[P[0]];for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],la=hypot(a[0]-b[0],a[1]-b[1]),lc=hypot(c[0]-b[0],c[1]-b[1]),d=min(8,la*.46,lc*.46),p=[b[0]+(a[0]-b[0])/la*d,b[1]+(a[1]-b[1])/la*d],q=[b[0]+(c[0]-b[0])/lc*d,b[1]+(c[1]-b[1])/lc*d];for(let k=0;k<=8;k++){const u=k/8,w=1-u;o.push([w*w*p[0]+2*w*u*b[0]+u*u*q[0],w*w*p[1]+2*w*u*b[1]+u*u*q[1]])}}o.push(P[P.length-1]);return o};
 const even=P=>{const o=[P[0].slice()];let left=STEP;for(let i=1;i<P.length;i++){let[x,z]=P[i-1];const[u,w]=P[i];let l=hypot(u-x,w-z);while(l>=left){const k=left/l;x+=(u-x)*k;z+=(w-z)*k;l-=left;left=STEP;o.push([x,z])}left-=l}return o};
 const bez=(p,h,q,j,k=.45)=>{const d=hypot(q[0]-p[0],q[1]-p[1])*k,a=[p[0]+sin(h)*d,p[1]+cos(h)*d],b=[q[0]-sin(j)*d,q[1]-cos(j)*d],o=[];for(let i=0;i<=40;i++){const u=i/40,w=1-u;o.push([0,1].map(n=>w*w*w*p[n]+3*w*w*u*a[n]+3*w*u*u*b[n]+u*u*u*q[n]))}return even(o)};
 const H0=near(HOME[0],HOME[1]),hd=[.4962,-.8682],JOIN=[H0.x+hd[0]*21,H0.z+hd[1]*21],JY=atan2(hd[0],hd[1]);
 function drive(from,list){const X=[],Z=[],Y=[],G=[],stops=[];let c={x:from.x,z:from.z,yaw:from.yaw};
  /* a run of points in one gear. The way it faces is the way of the line, taken over a van's length */
  const run=(P,g,yaws)=>{const n=P.length,n0=X.length;for(let i=0;i<n;i++){let y;if(yaws)y=yaws[i];else{const a=P[max(0,i-3)],b=P[min(n-1,i+3)];y=atan2(b[0]-a[0],b[1]-a[1])+(g<0?PI:0)}X.push(P[i][0]);Z.push(P[i][1]);Y.push(y);G.push(g)}/* no jump of the nose where two runs meet */if(n0&&!yaws)for(let i=0;i<min(8,n);i++)Y[n0+i]=c.yaw+wrap(Y[n0+i]-c.yaw)*(i/8);const e=X.length-1;c={x:X[e],z:Z[e],yaw:Y[e]}};
  const mark=(name,t)=>stops.push({i:max(0,X.length-1),name,t});
  const turn=()=>{const r=5.2,arcs=[[1,1.12],[-1,1.1],[1,PI-2.22]];for(const[g,a]of arcs){const P=[],Q=[],n=Math.ceil(a*r/STEP);let{x,z,yaw}=c;for(let i=0;i<=n;i++){P.push([x,z]);Q.push(yaw);const m=yaw+a/n/2;x+=sin(m)*g*a*r/n;z+=cos(m)*g*a*r/n;yaw+=a/n}run(P,g,Q);if(a!==arcs[2][1])mark('gear',.7)}};
  for(const q of list){if(q.exit)run(bez([c.x,c.z],c.yaw,JOIN,JY),1);
   else if(q.enter){const P=bez(HOME,HOME[2],[c.x,c.z],c.yaw);mark('gear',1);run(P.reverse(),-1);const n=X.length;for(let i=0;i<6;i++)Y[n-1-i]=HOME[2]+wrap(Y[n-1-i]-HOME[2])*(i/6);c.yaw=HOME[2]}
   else if(q.stop)mark(q.stop,q.t);
   else{const R=route(c.x,c.z,...q.to),go=()=>{let P=R.filter((p,i)=>i===R.length-1||hypot(p[0]-c.x,p[1]-c.z)>9);const f=[c.x+sin(c.yaw)*3,c.z+cos(c.yaw)*3];/* on to the road first, then along it */if(P[0]){const a=near(c.x,c.z),dx=P[0][0]-a.x,dz=P[0][1]-a.z,l=hypot(dx,dz);if(l>16)P=[[a.x+dx/l*10,a.z+dz/l*10],...P]}return[[c.x,c.z],f,...P]};
    let P=go();const a=P[2]||P[1];if(abs(wrap(atan2(a[0]-c.x,a[1]-c.z)-c.yaw))>1.75){turn();P=go()}P=even(round(P));
    if(q.off){const n=P.length;P=P.map((p,i)=>{const k=max(0,1-abs(n-1-i)*STEP/15);if(!k||i<8)return p;const a=P[max(0,i-3)],b=P[min(n-1,i+3)],y=atan2(b[0]-a[0],b[1]-a[1]),w=q.off*k*k*(3-2*k);return[p[0]-cos(y)*w,p[1]+sin(y)*w]})}run(P,1)}}
  const n=X.length,s=new Float32Array(n),V=new Float32Array(n),T=new Float32Array(n);for(let i=1;i<n;i++)s[i]=s[i-1]+hypot(X[i]-X[i-1],Z[i]-Z[i-1]);
  for(let i=0;i<n;i++){const a=max(0,i-2),b=min(n-1,i+2),k=abs(wrap(Y[b]-Y[a]))/max(.4,s[b]-s[a]);V[i]=min(G[i]<0?1.7:CRUISE,sqrt(1.9/max(.02,k)),k>.12?2.2:99)}V[0]=V[n-1]=.25;for(const q of stops)V[q.i]=.25;for(let i=1;i<n;i++)V[i]=min(V[i],sqrt(V[i-1]**2+2*ACC*(s[i]-s[i-1])));for(let i=n-2;i>=0;i--)V[i]=min(V[i],sqrt(V[i+1]**2+2*ACC*(s[i+1]-s[i])));
  let t=0,k=0;for(let i=0;i<n;i++){if(i)t+=(s[i]-s[i-1])/max(.3,(V[i]+V[i-1])/2);T[i]=t;while(k<stops.length&&stops[k].i===i){const q=stops[k++];q.s=s[i];q.t0=t;t+=q.t;q.t1=t}}
  const find=(A,v)=>{let a=0,b=n-1;while(b-a>1){const m=(a+b)>>1;A[m]<=v?a=m:b=m}return a};
  return{L:s[n-1],T:t,stops,n,X,Z,Y,G,end:c,
   pose(q,o){q=max(0,min(s[n-1],q));const i=find(s,q),d=s[i+1]-s[i],k=d>1e-5?min(1,(q-s[i])/d):0;o.x=X[i]+(X[i+1]-X[i])*k;o.z=Z[i]+(Z[i+1]-Z[i])*k;o.yaw=Y[i]+wrap(Y[i+1]-Y[i])*k;o.g=G[k>.5?i+1:i];o.v=V[i]+(V[i+1]-V[i])*k;o.k=wrap(Y[i+1]-Y[i])/max(.2,d);return o},
   time(q){const i=find(s,q);let w=T[i]+(q-s[i])/max(.3,V[i]);for(const e of stops)if(e.i===i&&q>e.s+.01)w+=e.t;return w},
   at(w,o){o.stop=null;o.s=0;for(const e of stops)if(w>=e.t0&&w<e.t1){o.s=e.s;o.stop=e;return o}const i=find(T,w);let t0=T[i];for(const e of stops)if(e.i===i)t0=max(t0,e.t1);const d=T[min(n-1,i+1)]-t0;o.s=w>=t?s[n-1]:s[i]+(s[min(n-1,i+1)]-s[i])*(d>0?max(0,min(1,(w-t0)/d)):0);return o}}}
 return{near,route,drive,JOIN,H0,N}}
