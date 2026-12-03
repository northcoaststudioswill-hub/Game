/* ---------------- streets as whole runs, and junctions designed ----------------
   The trace gives streets as edges between nodes; a street that bends is several edges. streetChains joins edges of
   one kind through every bend into one run (a chain), smoothed once, so its lines, curbs and sidewalks run on
   unbroken. Where three or more runs meet is a junction, and juncBuild designs each one:
   - every street coming in (an approach) has a direction and a half width;
   - between each pair of neighbouring approaches is a corner: a curb that rounds the corner on a circle of radius
     JRF (a fillet), with the sidewalk filling the corner behind it; where the gap is wide (the far side of a T, the
     outside of a Y) the curb carries straight on round the junction instead;
   - how far back from the middle each approach's curb starts on each side (tL / tR) and where its crosswalk and its
     painted lines stop (S) follow from the corners;
   - the asphalt of the junction is one polygon through all of that, and the ground grid underneath is redrawn to
     match: street inside the curbs, the old pixel-trace lumps outside them handed back to the sidewalk or the ground.
   M.chains: [{P:[[x,z]..],a,b,hw,k,cut:[{tL,tR,S}|null,same for the far end]}]  M.juncs: [{x,y,ap,corners,poly,R}]
   Called from buildCity before anything is built on the ground; streetPaint (townlook.js) draws it all. */
const JRF=12,JWALK=14;
function streetChains(M,D){const U=MU,E=D.edges.map((e,i)=>({e,i,k:e[5]||1})).filter(o=>o.k!==4),at={};
 for(const o of E)for(const n of[o.e[0],o.e[1]])(at[n]=at[n]||[]).push(o);
 const used=new Set(),C=[],pts=(o,rev)=>{const a=o.e[3],P=[];for(let j=0;j<a.length;j+=2)P.push([a[j]*U,a[j+1]*U]);return rev?P.reverse():P};
 for(const o of E){if(used.has(o))continue;used.add(o);let P=pts(o,false),a=o.e[0],b=o.e[1],hw=o.e[2]*U,cur=o;
  /* on through every plain bend (two runs of the same kind meeting) */
  for(;;){const L=at[b];if(!L||L.length!==2||b===a)break;const nx=L[0]===cur?L[1]:L[0];if(nx===cur||used.has(nx)||nx.k!==o.k)break;used.add(nx);const rev=nx.e[1]===b;P=P.concat(pts(nx,rev).slice(1));b=rev?nx.e[0]:nx.e[1];hw=Math.max(hw,nx.e[2]*U);cur=nx}
  cur=o;for(;;){const L=at[a];if(!L||L.length!==2||a===b)break;const nx=L[0]===cur?L[1]:L[0];if(nx===cur||used.has(nx)||nx.k!==o.k)break;used.add(nx);const rev=nx.e[0]===a;P=pts(nx,rev).slice(0,-1).concat(P);a=rev?nx.e[1]:nx.e[0];hw=Math.max(hw,nx.e[2]*U);cur=nx}
  /* straighten (the trace's centre line wobbles a cell or so), then round the corners off twice */
  const rdp=(Q,eps)=>{if(Q.length<3)return Q;const p=Q[0],q=Q[Q.length-1],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;let md=0,mi=0;for(let i=1;i<Q.length-1;i++){const d=Math.abs((Q[i][0]-p[0])*dy-(Q[i][1]-p[1])*dx)/l;if(d>md){md=d;mi=i}}
   return md>eps?rdp(Q.slice(0,mi+1),eps).slice(0,-1).concat(rdp(Q.slice(mi),eps)):[p,q]};P=rdp(P,Math.min(10,hw*.35));
  for(let it=0;it<2;it++){if(P.length<3)break;const Q=[P[0]];for(let j=0;j+1<P.length;j++){const p=P[j],q=P[j+1];if(j>0)Q.push([p[0]*.75+q[0]*.25,p[1]*.75+q[1]*.25]);if(j+2<P.length)Q.push([p[0]*.25+q[0]*.75,p[1]*.25+q[1]*.75])}Q.push(P[P.length-1]);P=Q}
  C.push({P,a,b,hw,k:o.k,cut:[null,null]})}
 /* the kind of street a run is: what the ground under it says (the trace's edges are sometimes labelled wrong), and then
    the width that kind of street is */
 if(M.rk){const vote=c=>{const n={};const L=plLen(c.P);for(let t=8;t<L-8;t+=12){const q=plAt(c.P,t),i=((q[1]/MCELL)|0)*M.cols+((q[0]/MCELL)|0),v=M.rk[i];if(M.cg[i]===1&&v&&v!==4)n[v]=(n[v]||0)+1}
   let bk=c.k,bn=0;for(const v in n)if(n[v]>bn){bn=n[v];bk=+v}return bn>=3&&n[bk]>(n[c.k]||0)*1.5?bk:c.k};
  const kk=C.map(vote),hwK={};C.forEach((c,i)=>{if(kk[i]===c.k)(hwK[c.k]=hwK[c.k]||[]).push(c.hw)});
  C.forEach((c,i)=>{if(kk[i]===c.k)return;const L=(hwK[kk[i]]||[c.hw]).sort((a,b)=>a-b);c.k=kk[i];c.hw=L[L.length>>1];c.relabel=true})}
 const deg={};for(const c of C){deg[c.a]=(deg[c.a]||0)+1;deg[c.b]=(deg[c.b]||0)+1}
 M.chains=C;M.cdeg=deg;return C}
/* along a polyline: the point s along it */
function plAt(P,s){for(let j=0;j+1<P.length;j++){const l=Math.hypot(P[j+1][0]-P[j][0],P[j+1][1]-P[j][1]);if(s<=l||j+2===P.length){const u=l?Math.min(1,s/l):0;return[P[j][0]+(P[j+1][0]-P[j][0])*u,P[j][1]+(P[j+1][1]-P[j][1])*u]}s-=l}return P[P.length-1]}
function plLen(P){let L=0;for(let j=0;j+1<P.length;j++)L+=Math.hypot(P[j+1][0]-P[j][0],P[j+1][1]-P[j][1]);return L}
/* distance from a point to a polyline, and how far along it the nearest point is */
function plNear(P,x,y,maxS){let bd=1e9,bs=0,s0=0;for(let j=0;j+1<P.length&&s0<=maxS;j++){const a=P[j],b=P[j+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,u=clamp(((x-a[0])*dx+(y-a[1])*dy)/l2,0,1),d=Math.hypot(a[0]+dx*u-x,a[1]+dy*u-y),l=Math.sqrt(l2);if(d<bd){bd=d;bs=s0+u*l}s0+=l}return[bd,bs]}
function inPoly(Q,x,y){let o=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],b=Q[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])o=!o}return o}
/* one junction at (x,y): its approaches (sorted round), their corners, setbacks and asphalt */
function juncDesign(x,y,ap){ap.sort((p,q)=>p.a-q.a);const corners=[];
 for(let i=0;i<ap.length;i++){const A=ap[i],B=ap[(i+1)%ap.length];let th=B.a-A.a;if(th<=0)th+=Math.PI*2;if(ap.length===1)th=Math.PI*2;
  const n=[-A.u[1],A.u[0]],m=[B.u[1],-B.u[0]];
  const solve=off=>{const r=[m[0]*(B.hw+off)-n[0]*(A.hw+off),m[1]*(B.hw+off)-n[1]*(A.hw+off)],det=-(A.u[0]*B.u[1]-A.u[1]*B.u[0]);if(Math.abs(det)<1e-3)return null;
   return[(-r[0]*B.u[1]+B.u[0]*r[1])/det,(A.u[0]*r[1]-A.u[1]*r[0])/det]};
  const backAt=(Mp,lim)=>{const tb=solve(JWALK);if(!tb||tb[0]<0||tb[1]<0)return null;const Bk=[x+n[0]*(A.hw+JWALK)+A.u[0]*tb[0],y+n[1]*(A.hw+JWALK)+A.u[1]*tb[0]];if(Math.hypot(Bk[0]-Mp[0],Bk[1]-Mp[1])>lim)return null;
   const d=JWALK-(lim>30?JRF:0);return[Mp,[Mp[0]+n[0]*d,Mp[1]+n[1]*d],Bk,[Mp[0]+m[0]*d,Mp[1]+m[1]*d]]};
  let K=null;
  /* a proper corner: the curb rounds it on a circle of JRF, the sidewalk fills in behind */
  if(th>=.44&&th<=2.36){const ts=solve(JRF);if(ts&&ts[0]>=0&&ts[1]>=0&&ts[0]<220&&ts[1]<220){const[t,s]=ts,Ti=[x+n[0]*A.hw+A.u[0]*t,y+n[1]*A.hw+A.u[1]*t],Tj=[x+m[0]*B.hw+B.u[0]*s,y+m[1]*B.hw+B.u[1]*s],O=[Ti[0]+n[0]*JRF,Ti[1]+n[1]*JRF];
    let a0=Math.atan2(Ti[1]-O[1],Ti[0]-O[0]),a1=Math.atan2(Tj[1]-O[1],Tj[0]-O[0]),sw=a1-a0;while(sw>Math.PI)sw-=Math.PI*2;while(sw<-Math.PI)sw+=Math.PI*2;
    const N=Math.max(3,Math.ceil(Math.abs(sw)/.18)),arc=[];for(let k=0;k<=N;k++){const a=a0+sw*k/N;arc.push([O[0]+Math.cos(a)*JRF,O[1]+Math.sin(a)*JRF])}
    K={type:'fillet',arc,O,sw,back:backAt(O,34)};A.tL=t;B.tR=s}}
  /* nearly straight on: the two curbs simply meet (a mitre) */
  if(!K&&th>.44&&th<=Math.PI+.01){const ts=solve(0);if(ts&&ts[0]>=-1&&ts[1]>=-1&&ts[0]<220&&ts[1]<220){const t=Math.max(0,ts[0]),s=Math.max(0,ts[1]),Mp=[x+n[0]*A.hw+A.u[0]*t,y+n[1]*A.hw+A.u[1]*t];K={type:'miter',arc:[Mp],back:backAt(Mp,26)};A.tL=t;B.tR=s}}
  /* wide open: the curb carries on round the outside, centred on the junction */
  if(!K&&th>2.36){const a0=Math.atan2(n[1],n[0]);const sw=Math.max(0,th-Math.PI);const N=Math.max(1,Math.ceil(sw/.18)),arc=[];
   for(let k=0;k<=N;k++){const a=a0+sw*k/N,r=A.hw+(B.hw-A.hw)*k/N;arc.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}K={type:'round',arc,sw,r0:A.hw,r1:B.hw}}
  if(!K){/* a sharp wedge between two streets: they part where their edges do */const t=Math.min(200,(A.hw+B.hw)/Math.max(.2,Math.sin(Math.min(th,Math.PI/2))));A.tL=Math.max(A.tL,t);B.tR=Math.max(B.tR,t);K={type:'none',arc:[]}}
  corners.push(K)}
 for(const A of ap)A.S=Math.max(A.tL,A.tR,A.hw*.6)+2;
 const poly=[];ap.forEach((A,i)=>{const n=[-A.u[1],A.u[0]],m=[A.u[1],-A.u[0]],B=ap[(i+1)%ap.length],mB=[B.u[1],-B.u[0]];
  poly.push([x+m[0]*A.hw+A.u[0]*A.S,y+m[1]*A.hw+A.u[1]*A.S],[x+n[0]*A.hw+A.u[0]*A.S,y+n[1]*A.hw+A.u[1]*A.S]);
  if(corners[i].arc.length)for(const p of corners[i].arc)poly.push(p);else poly.push([x+n[0]*A.hw+A.u[0]*A.tL,y+n[1]*A.hw+A.u[1]*A.tL],[x+mB[0]*B.hw+B.u[0]*B.tR,y+mB[1]*B.hw+B.u[1]*B.tR])});
 const R=Math.max(...ap.map(A=>A.S))+Math.max(...ap.map(A=>A.hw))+JWALK+8;return{x,y,ap,corners,poly,R,k:Math.max(...ap.map(A=>A.k))}}
const juncAp=(x,y,P,c,end,extra)=>{const L=plLen(P),q=plAt(P,Math.min(L*.4,30+c.hw*.5)),dx=q[0]-x,dy=q[1]-y,l=Math.hypot(dx,dy)||1;return Object.assign({c,end,P,L,u:[dx/l,dy/l],hw:c.hw,k:c.k,tL:0,tR:0,a:Math.atan2(dy,dx)},extra||{})};
function juncBuild(M,D){const U=MU,C=streetChains(M,D),deg=M.cdeg,J=M.juncs=[];
 const byNode={};for(const c of C){(byNode[c.a]=byNode[c.a]||[]).push([c,0]);(byNode[c.b]=byNode[c.b]||[]).push([c,1])}
 /* a street that stops just short of where two others meet joins that junction */
 for(const c of C)for(const end of[0,1]){const n=end?c.b:c.a;if(deg[n]!==1)continue;const E=end?c.P[c.P.length-1]:c.P[0];
  for(const m in byNode){if(m==n||deg[m]<2)continue;const N0=D.nodes[m],hw=Math.max(...byNode[m].map(q=>q[0].hw));if(Math.hypot(N0[0]*U-E[0],N0[1]*U-E[1])<hw+14){byNode[m].push([c,end]);deg[m]++;deg[n]=0;break}}}
 for(const n in byNode){if(deg[n]<3)continue;const N0=D.nodes[n],x=N0[0]*U,y=N0[1]*U;
  const j=juncDesign(x,y,byNode[n].map(([c,end])=>juncAp(x,y,end?c.P.slice().reverse():c.P,c,end)));j.node=+n;
  for(const A of j.ap)A.c.cut[A.end]=A.end?{tL:A.tR,tR:A.tL,S:A.S,J:j}:{tL:A.tL,tR:A.tR,S:A.S,J:j};J.push(j)}
 /* a street that stops against the side of another (the trace never joined them): a T, not a dead end */
 for(const c of C)for(const end of[0,1]){const n=end?c.b:c.a;if(deg[n]!==1||c.cut[end])continue;const E=end?c.P[c.P.length-1]:c.P[0];if(E[0]<40||E[1]<40||E[0]>M.w-40||E[1]>M.h-40)continue;
  let best=null,bd=1e9;for(const o of C){if(o===c)continue;const[d,s]=plNear(o.P,E[0],E[1],1e9);if(d<o.hw+12&&d<bd){const L=plLen(o.P);if(s>o.hw+20&&s<L-o.hw-20){bd=d;best=[o,s,L]}}}
  if(!best)continue;const[o,sQ,L]=best,Q=plAt(o.P,sQ);
  const fw=[Q],bw=[Q];{let acc=0;for(let i=0;i+1<o.P.length;i++){const l=Math.hypot(o.P[i+1][0]-o.P[i][0],o.P[i+1][1]-o.P[i][1]);if(acc+l>sQ)fw.push(o.P[i+1]);acc+=l}
   acc=0;const back=[];for(let i=0;i+1<o.P.length;i++){const l=Math.hypot(o.P[i+1][0]-o.P[i][0],o.P[i+1][1]-o.P[i][1]);if(acc+l<=sQ)back.push(o.P[i+1]);acc+=l}back.unshift(o.P[0]);bw.push(...back.reverse().filter(p=>p!==Q))}
  const stubP=[Q].concat(end?c.P.slice().reverse():c.P);
  const j=juncDesign(Q[0],Q[1],[juncAp(Q[0],Q[1],stubP,c,end),juncAp(Q[0],Q[1],fw,o,-1,{dir:1}),juncAp(Q[0],Q[1],bw,o,-1,{dir:-1})]);j.node='T'+J.length;j.T=true;J.push(j);
  for(const A of j.ap){if(A.end!==-1){A.c.cut[A.end]=A.end?{tL:A.tR,tR:A.tL,S:A.S,J:j}:{tL:A.tL,tR:A.tR,S:A.S,J:j};continue}}
  const f=j.ap.find(A=>A.dir===1),b=j.ap.find(A=>A.dir===-1);(o.holes||(o.holes=[])).push({sd:1,s0:sQ-b.tR,s1:sQ+f.tL},{sd:-1,s0:sQ-b.tL,s1:sQ+f.tR})}
 /* the ground underneath, redrawn to match: street inside the curbs and down each approach; the trace's lumps outside them
    go back to sidewalk (where the sidewalk now is) or to the ground around */
 const cols=M.cols,rows=M.rows,cg=M.cg,rk=M.rk,S=MCELL;let fixed=0;
 for(const j of J){const c0=Math.max(0,Math.floor((j.x-j.R)/S)),c1=Math.min(cols-1,Math.floor((j.x+j.R)/S)),r0=Math.max(0,Math.floor((j.y-j.R)/S)),r1=Math.min(rows-1,Math.floor((j.y+j.R)/S));
  const cls=[];for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const px=c*S+S/2,py=r*S+S/2;if(Math.hypot(px-j.x,py-j.y)>j.R)continue;
   let road=inPoly(j.poly,px,py)?j.k:0,walk=false,bd=1e9;for(const A of j.ap){const[d,s]=plNear(A.P,px,py,j.R+30);if(s<A.S*.5)continue;if(d<=A.hw-.5){if(!inPoly(j.poly,px,py)&&d-A.hw<bd){bd=d-A.hw;road=A.k}}else if(d<=A.hw+JWALK)walk=true}
   if(!road)for(const K of j.corners){if(K.type==='fillet'&&Math.hypot(px-K.O[0],py-K.O[1])<JRF||K.back&&inPoly(K.back,px,py))walk=true;else if(K.type==='round'){const d=Math.hypot(px-j.x,py-j.y);if(d<Math.max(K.r0,K.r1)+JWALK)walk=true}}
   cls.push([r*cols+c,road,walk])}
  for(const[i,road,walk]of cls){if(road){if(cg[i]!==1||rk[i]!==road){cg[i]=1;rk[i]=road;fixed++}continue}if(cg[i]!==1&&!(cg[i]===2&&!walk))continue;
   if(walk){cg[i]=2;rk[i]=0;fixed++;continue}
   /* the ground round about, by majority */const cnt={};const cc=i%cols,rr=(i/cols)|0;for(let dr=-3;dr<=3;dr++)for(let dc=-3;dc<=3;dc++){const k=(rr+dr)*cols+cc+dc;if(k<0||k>=cg.length)continue;const v=cg[k];if(v!==1&&v!==2)cnt[v]=(cnt[v]||0)+1}
   let bv=0,bn=-1;for(const v in cnt)if(cnt[v]>bn){bn=cnt[v];bv=+v}cg[i]=bv;rk[i]=0;fixed++}}
 /* and every street along its length: the trace drew some wider or narrower than the street is. Asphalt out to the curb,
    sidewalk under the sidewalk, the rest given back to the ground round about. Dead ends keep their turnarounds, and the
    junctions (done above) and the map's edges are left as they are */
 {const claim=new Uint8Array(cols*rows),kind=new Uint8Array(cols*rows);
  for(const c of C){const L=plLen(c.P);for(let t=0;t<=L;t+=3){const q=plAt(c.P,t),q2=plAt(c.P,Math.min(L,t+3)),q0=t+3>L?plAt(c.P,Math.max(0,t-3)):q,dx=q2[0]-q0[0],dy=q2[1]-q0[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
    for(let o=-c.hw-JWALK;o<=c.hw+JWALK;o+=2.5){const x=q[0]+nx*o,y=q[1]+ny*o;if(x<0||y<0||x>=M.w||y>=M.h)continue;const i=((y/S)|0)*cols+((x/S)|0),v=Math.abs(o)<=c.hw-4?3:Math.abs(o)<=c.hw+.5?2:1;if(v>claim[i]){claim[i]=v;kind[i]=c.k}else if(v===2&&c.k>kind[i])kind[i]=c.k}}}
  /* never under a building the map has */
  const built=new Uint8Array(cols*rows);for(const L of[D.houses,D.blocks])for(let k=0;k<L.length;k+=4){const x0=L[k]*U,y0=L[k+1]*U,x1=x0+L[k+2]*U,y1=y0+L[k+3]*U;for(let r=Math.max(0,(y0/S)|0);r<Math.min(rows,Math.ceil(y1/S));r++)for(let c2=Math.max(0,(x0/S)|0);c2<Math.min(cols,Math.ceil(x1/S));c2++)built[r*cols+c2]=1}
  const keep=[];for(const c of C)for(const end of[0,1]){const n=end?c.b:c.a;if(deg[n]===1&&!c.cut[end]){const E=end?c.P[c.P.length-1]:c.P[0];keep.push([E[0],E[1],c.hw*2.6])}}
  for(const j of J)keep.push([j.x,j.y,j.R]);
  let fit=0;for(let r=0;r<rows;r++)for(let c2=0;c2<cols;c2++){const i=r*cols+c2,px=c2*S+S/2,py=r*S+S/2;if(px<60||py<60||px>M.w-60||py>M.h-60||rk[i]===4)continue;
   const v=cg[i];if(v!==1&&!(claim[i]===3&&(v===0||v===2||v===3)&&!built[i]))continue;if(keep.some(k=>Math.abs(k[0]-px)<k[2]&&Math.abs(k[1]-py)<k[2]&&Math.hypot(k[0]-px,k[1]-py)<k[2]))continue;
   if(claim[i]>=2){if(v!==1){cg[i]=1;rk[i]=kind[i];fit++}continue}
   if(claim[i]===1){cg[i]=2;rk[i]=0;fit++;continue}
   const cnt={};for(let dr=-3;dr<=3;dr++)for(let dc=-3;dc<=3;dc++){const k=(r+dr)*cols+c2+dc;if(k<0||k>=cg.length)continue;const w=cg[k];if(w!==1&&w!==2)cnt[w]=(cnt[w]||0)+1}
   let bv=0,bn=-1;for(const w in cnt)if(cnt[w]>bn){bn=cnt[w];bv=+w}cg[i]=bv;rk[i]=0;fit++}
  M.groundFit=fit}
 M.juncFix=fixed;return J}
/* drawn by streetPaint: each junction's asphalt, its curbs round the corners, and the sidewalk filling each corner */
function juncPaint(M,ribAdd,ROADC,CURB,SIDE){for(const j of M.juncs){const col=ROADC[j.k]||ROAD,P=j.poly;
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];ribAdd((a[0]+b[0]+j.x)/3,(a[1]+b[1]+j.y)/3,[[j.x,j.y],a,b,b,col,.036])}
  for(const K of j.corners){const A=K.arc;if(A.length<2&&K.type!=='miter')continue;
   if(K.type==='miter'){if(K.back){const B=K.back;ribAdd(B[0][0],B[0][1],[B[0],B[1],B[2],B[3],SIDE,.05])}continue}
   if(K.type==='fillet'){const O=K.O,io=(p,r)=>{const dx=p[0]-O[0],dy=p[1]-O[1],l=Math.hypot(dx,dy)||1;return[O[0]+dx/l*r,O[1]+dy/l*r]};
    for(let i=0;i+1<A.length;i++){const a=A[i],b=A[i+1],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
     ribAdd(mx,mz,[io(a,JRF+1),io(b,JRF+1),io(b,JRF-1.2),io(a,JRF-1.2),CURB,.08]);ribAdd(mx,mz,[io(a,JRF-1.2),io(b,JRF-1.2),O,O,SIDE,.05])}
    if(K.back){const B=K.back;ribAdd(B[0][0],B[0][1],[B[0],B[1],B[2],B[3],SIDE,.05])}}
   else{const io=(p,d)=>{const dx=p[0]-j.x,dy=p[1]-j.y,l=Math.hypot(dx,dy)||1;return[p[0]+dx/l*d,p[1]+dy/l*d]};
    for(let i=0;i+1<A.length;i++){const a=A[i],b=A[i+1],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
     ribAdd(mx,mz,[io(a,-1),io(b,-1),io(b,1.2),io(a,1.2),CURB,.08]);ribAdd(mx,mz,[io(a,1.2),io(b,1.2),io(b,JWALK),io(a,JWALK),SIDE,.05])}}}}}
