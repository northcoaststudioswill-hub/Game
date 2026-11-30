/* =====================================================================
   OUTDOOR CAT — traffic, people and other real-life trouble
   Everything here drives or walks the road network traced from Will's
   map (tools/mapgen.py: MAPDATA.nodes / MAPDATA.edges, the streets' centre
   lines with their widths). Cars keep right, sidewalks are offset past the
   kerb. Only what is near the cat exists: things spawn out of sight and
   go away when far.

   Cars, a bus, garbage trucks (they empty the bins they pass), police
   (they rush to accidents), the animal control van (if it spots you, an
   officer gets out with a net), bikers. People on the sidewalks: walkers,
   dog walkers (the dog lunges on its leash), joggers, kids (they grab you
   to pet you), grumps (SHOO! wakes every animal near), the mail carrier
   (leaves packages). Accidents: a wreck, spilled groceries, police, people
   come to look, traffic stops. Deer are in foeUpdate (game.js).
   ===================================================================== */
'use strict';
/* ---------------- the network ---------------- */
const NETW={nodes:[],edges:[],wide:0,dist:{}};
function netBuild(){const D=MAPDATA,U=D.unit;
 NETW.nodes=D.nodes.map(n=>({x:n[0]*U,y:n[1]*U,e:[]}));
 NETW.edges=D.edges.map((e,i)=>{const p=[];for(let k=0;k<e[3].length;k+=2)p.push([e[3][k]*U,e[3][k+1]*U]);const cum=[0];
  for(let k=1;k<p.length;k++)cum.push(cum[k-1]+Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));
  const E={i,fast:e[4]==='m',a:e[0],b:e[1],hw:Math.max(10,e[2]*U),p,cum,len:Math.max(1,cum[cum.length-1]),bins:[]};NETW.nodes[e[0]].e.push(i);if(e[1]!==e[0])NETW.nodes[e[1]].e.push(i);return E});
 /* pieces the trace left apart (a label sat on a crossing) are joined by short streets to the nearest crossing of the main network */
 /* a street that stops just short of the one it meets (the trace left a gap at the corner) is joined to it: the other
    street is split there into a real crossing. Crossings right next to each other are linked. */
 const mkE=(a,b,p)=>{const cum=[0];for(let k=1;k<p.length;k++)cum.push(cum[k-1]+Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));return{a,b,p,cum,len:Math.max(1,cum[cum.length-1]),bins:[]}};
 const split=(E,d)=>{const q=edgeAt(E,d),ni=NETW.nodes.length;NETW.nodes.push({x:q[0],y:q[1],e:[]});let k=1;while(k<E.p.length-1&&E.cum[k]<d)k++;
  const p1=E.p.slice(0,k).concat([[q[0],q[1]]]),p2=[[q[0],q[1]]].concat(E.p.slice(k)),b=E.b,E2=Object.assign(mkE(ni,b,p2),{i:NETW.edges.length,hw:E.hw});
  Object.assign(E,mkE(E.a,ni,p1));NETW.edges.push(E2);NETW.nodes[ni].e.push(E.i,E2.i);const B=NETW.nodes[b];B.e=B.e.map(x=>x===E.i?E2.i:x);if(b===E.a)B.e.push(E2.i);return ni};
 const link=(a,b,hw)=>{const A=NETW.nodes[a],B=NETW.nodes[b],E=Object.assign(mkE(a,b,[[A.x,A.y],[B.x,B.y]]),{i:NETW.edges.length,hw:hw||14,link:1});NETW.edges.push(E);A.e.push(E.i);B.e.push(E.i)};
 const nearB=n=>n.x<20||n.y<20||n.x>CITY.w-20||n.y>CITY.h-20;
 for(let ni=0;ni<NETW.nodes.length;ni++){const N=NETW.nodes[ni];if(N.e.length!==1||nearB(N))continue;const own=N.e[0];let best=null,bd=75;
  for(const E of NETW.edges){if(E.i===own)continue;for(let k=1;k<E.p.length;k++){const a=E.p[k-1],b=E.p[k],vx=b[0]-a[0],vy=b[1]-a[1],L=vx*vx+vy*vy||1,t=clamp(((N.x-a[0])*vx+(N.y-a[1])*vy)/L,0,1),d=Math.hypot(N.x-a[0]-vx*t,N.y-a[1]-vy*t);if(d<bd){bd=d;best=[E,E.cum[k-1]+t*Math.sqrt(L)]}}}
  if(!best)continue;const[E,d]=best;let tgt;if(d<20)tgt=E.a;else if(d>E.len-20)tgt=E.b;else tgt=split(E,d);if(tgt!==ni&&!NETW.nodes[tgt].e.some(ei=>otherEnd(NETW.edges[ei],tgt)===ni))link(ni,tgt,E.hw)}
 for(let i=0;i<NETW.nodes.length;i++)for(let j=i+1;j<NETW.nodes.length;j++){const A=NETW.nodes[i],B=NETW.nodes[j];if(Math.hypot(A.x-B.x,A.y-B.y)<45&&!A.e.some(ei=>otherEnd(NETW.edges[ei],i)===j))link(i,j)}
 const addE=(a,b)=>{const A=NETW.nodes[a],B=NETW.nodes[b],L=Math.hypot(A.x-B.x,A.y-B.y);const E={i:NETW.edges.length,a,b,hw:14,p:[[A.x,A.y],[B.x,B.y]],cum:[0,L],len:Math.max(1,L),bins:[],link:1};NETW.edges.push(E);A.e.push(E.i);B.e.push(E.i)};
 for(let pass=0;pass<40;pass++){const N=NETW.nodes.length,comp=new Int32Array(N).fill(-1);let nc=0;const size=[];
  for(let s=0;s<N;s++){if(comp[s]>=0)continue;let n=0;const q=[s];comp[s]=nc;while(q.length){const u=q.pop();n++;for(const ei of NETW.nodes[u].e){const o=otherEnd(NETW.edges[ei],u);if(comp[o]<0){comp[o]=nc;q.push(o)}}}size.push(n);nc++}
  if(nc<2)break;const main=size.indexOf(Math.max(...size));let best=null,bd=170;
  for(let i=0;i<N;i++){if(comp[i]===main)continue;for(let j=0;j<N;j++){if(comp[j]!==main)continue;const d=Math.hypot(NETW.nodes[i].x-NETW.nodes[j].x,NETW.nodes[i].y-NETW.nodes[j].y);if(d<bd){bd=d;best=[i,j]}}}
  if(!best)break;addE(best[0],best[1])}
 for(const n of NETW.nodes)n.out=n.x<20||n.y<20||n.x>CITY.w-20||n.y>CITY.h-20;
 const hw=NETW.edges.map(E=>E.hw).sort((a,b)=>a-b);NETW.wide=hw[Math.floor(hw.length*.7)]||20;
 /* the bins a garbage truck can reach from each street */
 for(const c of CITY.cont){if(c.kind!=='can'&&c.kind!=='bin')continue;for(const E of NETW.edges){for(let k=1;k<E.p.length;k++){if(segDist(c.x,c.y,E.p[k-1],E.p[k])<E.hw+170){E.bins.push(c);break}}}}}
function segDist(x,y,a,b){const vx=b[0]-a[0],vy=b[1]-a[1],L=vx*vx+vy*vy||1,t=clamp(((x-a[0])*vx+(y-a[1])*vy)/L,0,1);return Math.hypot(x-a[0]-vx*t,y-a[1]-vy*t)}
/* a point on a street, d from its first end, with the direction it runs */
function edgeAt(E,d){let k=1;while(k<E.p.length-1&&E.cum[k]<d)k++;const p0=E.p[k-1],p1=E.p[k],L=(E.cum[k]-E.cum[k-1])||1,t=clamp((d-E.cum[k-1])/L,0,1);
 return[p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t,(p1[0]-p0[0])/L,(p1[1]-p0[1])/L]}
/* where something on the street is: s along its way, kept to the right by off */
function laneAt(v){const E=NETW.edges[v.e],q=edgeAt(E,v.dir>0?v.s:E.len-v.s),tx=q[2]*v.dir,ty=q[3]*v.dir,off=v.ped?v.side*(E.hw+8):v.kind==='bike'?E.hw*.78:Math.min(E.hw*.5,17)-(v.pass>0?Math.min(E.hw*.5,17)*2:0);
 return{x:q[0]-ty*off,y:q[1]+tx*off,tx,ty}}
const otherEnd=(E,n)=>E.a===n?E.b:E.a;
/* how far every crossing is from one of them, for anything heading somewhere (police) */
function netDistTo(n){if(NETW.dist[n])return NETW.dist[n];const N=NETW.nodes.length,d=new Float32Array(N).fill(1e9),done=new Uint8Array(N);d[n]=0;
 for(let it=0;it<N;it++){let u=-1,bd=1e9;for(let i=0;i<N;i++)if(!done[i]&&d[i]<bd){bd=d[i];u=i}if(u<0)break;done[u]=1;for(const ei of NETW.nodes[u].e){const E=NETW.edges[ei],o=otherEnd(E,u);if(d[u]+E.len<d[o])d[o]=d[u]+E.len}}
 return NETW.dist[n]=d}
function nearestNode(x,y){let b=0,bd=1e9;NETW.nodes.forEach((n,i)=>{const d=Math.hypot(n.x-x,n.y-y);if(d<bd){bd=d;b=i}});return b}
/* at a crossing: pick the next street. Things heading somewhere take the shortest way; the bus keeps to wide streets; the rest wander */
function arrive(v){const E=NETW.edges[v.e],n=v.dir>0?E.b:E.a,N=NETW.nodes[n];
 if(N.out&&v.goal===undefined&&N.e.length<2)return false;
 let c=N.e.filter(i=>i!==v.e);if(!c.length)c=[v.e];
 const ang=i=>{const E2=NETW.edges[i],d2=E2.a===n?1:-1,p=E2.p,q=d2>0?[p[1][0]-p[0][0],p[1][1]-p[0][1]]:[p[p.length-2][0]-p[p.length-1][0],p[p.length-2][1]-p[p.length-1][1]],l=Math.hypot(q[0],q[1])||1;return 1-(q[0]*v.tx+q[1]*v.ty)/l};
 let pick;
 if(v.resp&&n===v.goal&&N.e.includes(v.resp.e))pick=v.resp.e;
 else if(v.hunt&&v.tgt&&N.e.includes(v.tgt.e)&&v.e!==v.tgt.e)pick=v.tgt.e;   /* hunting: turn onto the street the cat was seen on */   /* there: turn onto the street with the wreck */
 else if(v.goal!==undefined){const D=netDistTo(v.goal);pick=c.reduce((a,b)=>NETW.edges[a].len+D[otherEnd(NETW.edges[a],n)]<=NETW.edges[b].len+D[otherEnd(NETW.edges[b],n)]?a:b)}
 else if(v.kind==='bus')pick=c.reduce((a,b)=>ang(a)+(NETW.edges[a].hw<NETW.wide?1.5:0)<=ang(b)+(NETW.edges[b].hw<NETW.wide?1.5:0)?a:b);
 else{pick=c[(Math.random()*c.length)|0];if(Math.random()<.45)pick=c.reduce((a,b)=>ang(a)<=ang(b)?a:b)}
 const E2=NETW.edges[pick];v.e=pick;v.dir=E2.a===n?1:-1;if(E2.a===E2.b)v.dir=1;v.s=0;return true}
/* somewhere on a street between minD and maxD from the cat */
function streetNear(minD,maxD,filter,cx,cy){if(cx===undefined){const sc=spawnCenter();cx=sc.x;cy=sc.y}
 for(let k=0;k<60;k++){const E=NETW.edges[(Math.random()*NETW.edges.length)|0];if(filter&&!filter(E))continue;const s=Math.random()*E.len,q=edgeAt(E,s),d=Math.hypot(q[0]-cx,q[1]-cy);if(d>=minD&&d<=maxD)return{E,s}}return null}

/* ---------------- vehicles ---------------- */
const VK={car:{len:42,wid:19,v:[80,115],dmg:22},bus:{len:92,wid:24,v:[60,70],dmg:34},garbage:{len:68,wid:24,v:[40,48],dmg:30},
 police:{len:44,wid:20,v:[95,120],dmg:26},icecream:{len:46,wid:21,v:[28,36],dmg:16},van:{len:50,wid:21,v:[48,58],dmg:22},bike:{len:16,wid:6,v:[55,72],dmg:8}};
const CARCOL=['#c03a3a','#3a6ac0','#e8e0d0','#3a8a5a','#e8b030','#888a90','#2a2a30','#6a3a8a','#c8c8d0','#4a3a2a','#a82838','#1c3a6a'];
function vSpawn(kind,o){o=o||{};const K=VK[kind],f=streetNear(o.min||480,o.max||1000,kind==='bus'?E=>E.hw>=NETW.wide:null);if(!f)return null;const dir=Math.random()<.5?1:-1;
 const v=Object.assign({kind,e:f.E.i,dir,s:f.s,spd:0,vmax:R(K.v[0],K.v[1]),len:K.len,wid:K.wid,col:hex(CARCOL[(Math.random()*CARCOL.length)|0]),att:Math.random()<.72,honkT:0,stopT:0,wait:0,pass:0,
  id:Math.random(),x:0,y:0,rx:0,ry:0,yaw:0,tx:0,ty:1,rider:'P'+((Math.random()*8)|0)},o);delete v.min;delete v.max;
 v.spd=v.vmax*.85;place(v,true);RUN.vehs.push(v);return v}
function place(v,snap){const L=laneAt(v);v.x=L.x;v.y=L.y;v.tx=L.tx;v.ty=L.ty;const yw=Math.atan2(L.tx,L.ty);
 if(snap){v.rx=v.x;v.ry=v.y;v.yaw=yw}else{v.yaw+=wrapA(yw-v.yaw)*Math.min(1,ADTsim*7)}}
let ADTsim=1/60;
const vhonk=v=>{if(v.honkT>0)return;v.honkT=3;if(v.kind==='bike'){snd(1800,.08,0,'sine',.03);setTimeout(()=>snd(1800,.08,0,'sine',.03),110);ftxt(v.x,v.y,'DING DING','#ffffff');return}
 snd(400,.22,390,'square',.035);setTimeout(()=>snd(380,.3,370,'square',.035),160);ftxt(v.x,v.y,v.kind==='bus'?'HOOONK':'HONK','#ffd94d')};
function vUpdate(v,dt){const E=NETW.edges[v.e];if(v.honkT>0)v.honkT-=dt;
 if(v.wreck){v.spd=0;return}
 if(v.selling>0){v.selling-=dt;if(Math.random()<dt*.8){const x=v.x-v.ty*18+R(-8,8),y=v.y+v.tx*18+R(-8,8);if(!mapBlocked(RUN.M,x,y,3))RUN.treats.push({x,y,t:30})}}
 if(v.stopT>0){v.stopT-=dt;v.spd=Math.max(0,v.spd-320*dt);v.rx=lerp(v.rx,v.x,Math.min(1,dt*8));v.ry=lerp(v.ry,v.y,Math.min(1,dt*8));return}
 /* the ice cream truck plays its tune, pulls over now and then, and the kids come running */
 if(v.kind==='icecream'){v.tune=(v.tune||0)-ADTsim;if(v.tune<=0&&Math.hypot(v.x-C.x,v.y-C.y)<650){const N=[784,659,784,880,784,659,587,659];v.ni=((v.ni||0)+1)%N.length;v.tune=.26;snd(N[v.ni],.22,0,'triangle',.022)}
  v.drive=(v.drive===undefined?R(8,14):v.drive)-ADTsim;if(v.drive<=0){v.drive=R(12,18);v.stopT=8;v.selling=8;if(Math.hypot(v.x-C.x,v.y-C.y)<700)for(let k=0;k<2;k++){const p=pedSpawnAt('kid',v.x+R(-70,70),v.y+R(-70,70),{free:true,truck:v});p.cool=99}}}
 let tgt=v.vmax*(v.resp?1.35:1)*(E.fast?1.7:1),blocked=false;
 /* what is in my lane ahead */
 for(const w of RUN.vehs){if(w===v||w.gone)continue;const rx=w.x-v.x,ry=w.y-v.y,ah=rx*v.tx+ry*v.ty;if(ah<=0||ah>v.len/2+w.len/2+60)continue;const lat=-rx*v.ty+ry*v.tx;
  if(Math.abs(lat)<(v.wid+w.wid)*.42&&(w.wreck||w.stopT>0||w.tx*v.tx+w.ty*v.ty>.3)){const gap=ah-(v.len/2+w.len/2)-6;tgt=Math.min(tgt,Math.max(0,gap*2.2));if(w.wreck||w.stopT>2)blocked=true}}
 /* the cat in the road: most drivers brake and honk, some do not see it */
 if(!C.up&&!C.down){const rx=C.x-v.x,ry=C.y-v.y,ah=rx*v.tx+ry*v.ty,lat=-rx*v.ty+ry*v.tx;
  if(ah>0&&ah<(RUN.today==='fog'?55:95)&&Math.abs(lat)<v.wid/2+12){if(v.att||v.kind==='bike'){tgt=Math.min(tgt,Math.max(0,(ah-v.len/2-14)*1.8));if(ah<80)vhonk(v);if(v.kind!=='bike'&&v.spd>55&&ah<v.len/2+45)slamBrakes(v)}else if(ah<45)vhonk(v)}}
 /* stuck behind a wreck: after a while, go round it */
 if(blocked&&v.spd<6){v.wait+=dt;if(v.wait>4){v.pass=2.6;v.wait=0}}else v.wait=0;if(v.pass>0)v.pass-=dt;
 v.spd+=clamp(tgt-v.spd,-(RUN.today==='snow'?65:280)*dt,85*dt);v.s+=v.spd*dt;
 while(v.s>=NETW.edges[v.e].len){v.s-=NETW.edges[v.e].len;if(!arrive(v)){v.gone=true;return}}
 place(v);v.rx=lerp(v.rx,v.x,Math.min(1,dt*9));v.ry=lerp(v.ry,v.y,Math.min(1,dt*9));
 /* garbage trucks empty every can and bin they pass. Get there first */
 if(v.kind==='garbage')for(const c of NETW.edges[v.e].bins){if(RUN.looted[c.id])continue;if(Math.hypot(c.x-v.x,c.y-v.y)<v.hw2){RUN.looted[c.id]=1;v.stopT=1.5;v.emptied=(v.emptied||0)+1;
   noise(.35,.35,350,'lowpass');snd(140,.3,90,'sawtooth',.04);if(Math.hypot(c.x-C.x,c.y-C.y)<260)ftxt(c.x,c.y,'EMPTIED','#c8c8c8');
   if(RUN.search&&RUN.search.c===c){RUN.search=null;say('THE TRUCK GOT IT FIRST',2,'#ff8a7a')}break}}
 /* animal control: the van stops when it sees you, and an officer gets out */
 if((v.kind==='van'||v.kind==='police'&&v.hunt)&&!v.out&&!v.done&&!v.resp&&!C.down&&!C.up){const d=Math.hypot(C.x-v.x,C.y-v.y);if(d<125+heatLv()*18&&!(C.sneak&&hideSpot(RUN.M,C.x,C.y))&&mapLOS(RUN.M,v.x,v.y,C.x,C.y)){v.out=true;v.stopT=999;
   pedSpawnAt('catcher',v.x-v.ty*16,v.y+v.tx*16,v.kind==='police'?{van:v,mesh:'COP'}:{van:v});if(heatLv()>=4&&v.kind==='van')pedSpawnAt('catcher',v.x+v.ty*16,v.y-v.tx*16,{van:v,spd:64});if(heatLv()>=1)RUN.heatSeen={x:C.x,y:C.y};say(v.kind==='police'?'POLICE! THEY HAVE A NET!':'ANIMAL CONTROL! RUN!',3,'#ff8a7a');snd(900,.15,700,'square',.04)}}
 /* police on their way somewhere: when they get there, they stop */
 /* responding: if the other way along this street is shorter, turn round right here */
 const TG=v.resp&&!v.resp.done?v.resp:v.hunt&&v.tgt&&v.goal!==undefined?v.tgt:null;
 if(TG&&(v.uturnT=(v.uturnT||0)-ADTsim)<=0){v.uturnT=1;const Ee=NETW.edges[v.e],D=netDistTo(v.goal),nx=v.dir>0?Ee.b:Ee.a,fr=v.dir>0?Ee.a:Ee.b;
  const onIt=v.e===TG.e,da=v.dir>0?v.s:Ee.len-v.s,ad=onIt?(()=>{let k=0,bd=1e9;for(let t=0;t<Ee.len;t+=10){const q=edgeAt(Ee,t),d=Math.hypot(q[0]-TG.x,q[1]-TG.y);if(d<bd){bd=d;k=t}}return k})():0;
  const ahead=onIt?(v.dir>0?ad-v.s:(Ee.len-ad)-v.s):(Ee.len-v.s)+D[nx],behind=onIt?(ahead<0?-ahead:1e9):v.s+D[fr];
  if(behind<ahead-40||(onIt&&ahead<-20)){v.dir=-v.dir;v.s=Ee.len-v.s;v.spd*=.3;if(Math.hypot(v.x-C.x,v.y-C.y)<500)snd(260,.2,200,'square',.02)}}
 if(v.resp){const a=v.resp;if(a.done){v.resp=null;delete v.goal}else if(Math.hypot(a.x-v.x,a.y-v.y)<80){v.stopT=999;v.parked=a;if(!a.cop){a.cop=pedSpawnAt('cop',v.x-v.ty*16,v.y+v.tx*16,{acc:a})}}}
 if(v.spd>14)hits(v)}
/* hits: the cat, and anything else on four legs */
function inRect(v,x,y,m){const rx=x-v.x,ry=y-v.y,ah=rx*v.tx+ry*v.ty,lat=-rx*v.ty+ry*v.tx;return Math.abs(ah)<v.len/2+m&&Math.abs(lat)<v.wid/2+m?[ah,lat]:null}
function hits(v){const K=VK[v.kind];
 if(!C.up&&!C.down&&!(deckZ(v)>4||deckZ(v)<-4)&&(C.inv<=0||v.spd>LETHAL&&v.kind!=='bike'&&C.dashT<=0)&&inRect(v,C.x,C.y,4)){vehicleHit(v,inRect(v,C.x,C.y,4));if(!v.att&&v.kind!=='bike'){v.att=true;vhonk(v)}}
 for(const e of RUN.foes){if(e.dead||(e.z||0)>12||Math.abs(e.x-v.x)>80||Math.abs(e.y-v.y)>80)continue;const q=inRect(v,e.x,e.y,e.r*.6);if(!q)continue;
  const sg=Math.sign(q[1])||1;e.kx=-v.ty*sg*170+v.tx*v.spd;e.ky=v.tx*sg*170+v.ty*v.spd;e.stun=1.3;e.flee=2.5;e.hp=Math.max(1,e.hp-18);e.flash=.2;noise(.15,.4,300,'lowpass');
  if(e.kind==='deer'||e.kind==='dog'||FOES[e.kind].boss){if(v.kind!=='bike')crash(v,e.kind)}else if(Math.hypot(e.x-C.x,e.y-C.y)<300)ftxt(e.x,e.y,'YELP','#ffffff')}}

/* ---------------- accidents ---------------- */
function crash(v,cause){if(v.wreck)return;v.wreck=true;v.spd=0;v.spin=R(-.9,.9);const Ew=NETW.edges[v.e],na=NETW.nodes[Ew.a],nb=NETW.nodes[Ew.b],a={x:v.x,y:v.y,t:0,v,cause,e:v.e,node:Math.hypot(na.x-v.x,na.y-v.y)<Math.hypot(nb.x-v.x,nb.y-v.y)?Ew.a:Ew.b};RUN.accs.push(a);
 const d=Math.hypot(a.x-C.x,a.y-C.y);noise(.5,.6,220,'lowpass');snd(90,.5,40,'sawtooth',.06);if(d<350)RUN.shake=Math.max(RUN.shake,10);
 if(d<900)say(cause==='deer'?'A CAR HIT A DEER. A WRECK ON THE STREET.':'A CRASH! SIRENS ARE COMING.',3,'#ffb060');
 /* a car full of shopping spills it */
 if(v.kind==='car'&&Math.random()<.85){const n=2+((Math.random()*3)|0);for(let k=0;k<n;k++){const it=rollTable([['tuna',3],['wing',3],['bones',2],['catnip',1],['yarn',1],['spoon',.4]]);
   let x=a.x+R(-26,26),y=a.y+R(-26,26);if(!mapBlocked(RUN.M,x,y,4))dropItem(it,x,y,true)}}
 a.callT=R(7,12);   /* somebody calls it in; the police come a little later */
 for(let k=0;k<2;k++)pedSpawnNear(a.x,a.y,'look',a)}
function dispatch(a){
 let p=RUN.vehs.find(w=>w.kind==='police'&&!w.wreck&&!w.resp&&!w.gone&&netDistTo(a.node)[nearestNode(w.x,w.y)]<1600);
 if(!p){/* the nearest patrol by road comes: start out of sight, at whichever spot is closest to the wreck by road, facing the right way */
  const D=netDistTo(a.node);let best=null,bc=1e9;for(let k=0;k<20;k++){const f=streetNear(650,1100);if(!f)continue;const E=f.E,ca=D[E.a]+f.s,cb=D[E.b]+(E.len-f.s);const c=Math.min(ca,cb);if(c<bc){bc=c;best={E,s:f.s,dir:cb<ca?1:-1}}}
  if(best){p=vSpawn('police',{min:0,max:1e9});if(p){p.e=best.E.i;p.dir=best.dir;p.s=best.dir>0?best.s:best.E.len-best.s;place(p,true)}}}
 if(p){p.resp=a;p.goal=a.node;p.stopT=0}
 a.sent=true}
function accUpdate(dt){for(const a of RUN.accs){a.t+=dt;if(!a.sent&&(a.callT-=dt)<=0)dispatch(a);if(a.t>75&&Math.hypot(a.x-C.x,a.y-C.y)>320){a.done=true;a.v.gone=true;if(a.cop)a.cop.gone=true}}
 RUN.accs=RUN.accs.filter(a=>!a.done);
 /* now and then, somebody is not paying attention */
 RUN.accT-=dt;if(RUN.accT<=0){RUN.accT=RUN.today==='snow'?R(28,55):R(55,100);if(!RUN.accs.length&&Math.random()<.55){const c=RUN.vehs.filter(v=>v.kind==='car'&&!v.wreck&&v.spd>40&&Math.hypot(v.x-C.x,v.y-C.y)>220&&Math.hypot(v.x-C.x,v.y-C.y)<750);if(c.length)crash(c[(Math.random()*c.length)|0],'skid')}}}

/* ---------------- people ---------------- */
const PSPD={walker:[30,38],dogwalker:[27,33],jogger:[72,84],kid:[34,40],grump:[28,33],mail:[34,38],look:[30,36],catcher:[70,76],cop:[40,44]};
function pedMk(type,o){const v=Object.assign({ped:true,type,spd:R(PSPD[type][0],PSPD[type][1]),side:Math.random()<.5?1:-1,dir:Math.random()<.5?1:-1,id:Math.random(),x:0,y:0,yaw:0,tx:0,ty:1,cool:R(0,4),t:0,
  mesh:type==='kid'?'K'+((Math.random()*3)|0):type==='cop'?'COP':type==='catcher'?'ACO':type==='mail'?'MAIL':'P'+((Math.random()*8)|0)},o||{});
 if(type==='dogwalker')v.dog={x:0,y:0,yaw:0,col:[[.95,.95,.95],[.35,.3,.28],[1,.85,.6],[.6,.45,.3],[.2,.2,.22]][(Math.random()*5)|0],biteCd:0,barkT:0};
 if(type==='mail')v.dropT=R(4,9);return v}
function pedSpawn(type){const f=streetNear(330,900);if(!f)return null;const p=pedMk(type,{e:f.E.i,s:f.s});const L=laneAt(p);
 if(mapBlocked(RUN.M,L.x,L.y,5))return null;p.x=L.x;p.y=L.y;p.yaw=Math.atan2(L.tx,L.ty);if(p.dog){p.dog.x=p.x;p.dog.y=p.y}RUN.peds.push(p);return p}
function pedSpawnAt(type,x,y,o){const p=pedMk(type,Object.assign({e:0,s:0,free:true},o||{}));p.x=x;p.y=y;mapCollide(RUN.M,p,4);RUN.peds.push(p);return p}
function pedSpawnNear(x,y,type,acc){const f=streetNear(60,150,null,x,y);if(!f)return;const p=pedMk('walker',{e:f.E.i,s:f.s,watch:acc});const L=laneAt(p);p.x=L.x;p.y=L.y;RUN.peds.push(p)}
const pedSay=(p,s,c)=>{if(Math.hypot(p.x-C.x,p.y-C.y)<330){ftxt(p.x,p.y-4,s,c||'#ffffff');pedVoice(p,s)}p.talkT=1.2};
function walkTo(p,x,y,sp,dt){const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);if(d<1)return d;const k=Math.min(d,sp*dt);p.x+=dx/d*k;p.y+=dy/d*k;p.yaw+=wrapA(Math.atan2(dx,dy)-p.yaw)*Math.min(1,dt*8);mapCollide(RUN.M,p,4);return d}
function pedUpdate(p,dt){if(p.staff){staffUpdate(p,dt);if(p.talkT>0)p.talkT-=dt;return}if(p.hguard){if(p.talkT>0)p.talkT-=dt;return}p.t+=dt;if(p.cool>0)p.cool-=dt;if(p.talkT>0)p.talkT-=dt;const dc=Math.hypot(C.x-p.x,C.y-p.y);
 const hidden=C.sneak&&hideSpot(RUN.M,C.x,C.y),sees=dc<85&&!C.down&&!hidden&&!C.up;
 if(p.swing>0)p.swing-=dt;if(pedHostile(p,dt,dc,dc<130&&!C.down&&!hidden&&!C.up&&mapLOS(RUN.M,p.x,p.y,C.x,C.y)))return;
 /* the animal control officer: comes at you with the net */
 if(p.type==='catcher'){p.t2=(p.t2||0)+dt;if(p.home){if(walkTo(p,p.van.x,p.van.y,60,dt)<10){p.gone=true;if(!RUN.peds.some(o=>o!==p&&o.van===p.van&&!o.gone)){p.van.stopT=0;p.van.out=false;p.van.done=true;p.van.hunt=false}}return}
  const lvh=heatLv(),giveT=15+lvh*4,giveD=280+lvh*50;
  if(C.up||C.down||dc>giveD||p.t2>giveT){if(C.up&&p.t2<giveT){walkTo(p,C.x,C.y+14,40,dt);return}p.home=true;pedSay(p,'NEXT TIME, CAT');return}
  walkTo(p,C.x,C.y,p.spd*(1+lvh*.06),dt);if(dc<12&&C.inv<=0)caught();return}
 if(p.type==='cop'){if(p.acc&&!p.acc.done)walkTo(p,p.acc.x+14,p.acc.y+14,30,dt);if(Math.random()<dt*.15&&dc<200)pedSay(p,'MOVE ALONG');return}
 /* someone come to see the wreck */
 /* kids at the ice cream truck */
 if(p.truck){if(p.truck.gone||!(p.truck.selling>0)){p.gone=Math.hypot(p.x-C.x,p.y-C.y)>250;p.truck=p.gone?p.truck:null;if(!p.gone){p.free=true}return}walkTo(p,p.truck.x-p.truck.ty*16+(p.id-.5)*14,p.truck.y+p.truck.tx*16,46,dt);return}
 if(p.watch&&!p.watch.done){const w=p.watch;if(walkTo(p,w.x+(p.id-.5)*60,w.y+(p.id>.5?30:-30),p.spd,dt)<4)p.yaw+=wrapA(Math.atan2(w.x-p.x,w.y-p.y)-p.yaw)*Math.min(1,dt*4);if(Math.random()<dt*.1)pedSay(p,p.id>.5?'OH NO':'IS EVERYONE OKAY?');return}
 /* reactions */
 if(p.state==='chase'){p.t3=(p.t3||0)+dt;if(dc>150||p.t3>6||C.down){p.state=null;p.cool=15;pedSay(p,'AWW, KITTY...')}else{walkTo(p,C.x,C.y,56,dt);
   if(dc<10&&!C.up&&C.inv<=0){C.held=1.8;C.hp=Math.min(catStats().hp,C.hp+8);ftxt(C.x,C.y,'+8 PURR','#a8f080');pedSay(p,'SO SOFT!');p.state=null;p.cool=25;repAdd(1);recessPet(p)}}return}
 if(sees&&p.cool<=0){
  if(p.type==='kid'){p.state='chase';p.t3=0;pedSay(p,'KITTY!','#ffd94d');return}
  if(p.type==='grump'&&dc<65){p.cool=10;pedSay(p,'SHOO! GET OUT OF HERE!','#ff8a7a');noise(.2,.3,600);
   const l=dc||1;C.kx=(C.x-p.x)/l*160;C.ky=(C.y-p.y)/l*160;let n=0;for(const e of RUN.foes){if(e.dead||FOES[e.kind].boss||e.kind==='deer')continue;if(Math.hypot(e.x-C.x,e.y-C.y)<170){e.flee=2.5;e.aw=1;n++}}if(n)say('THE YELLING SENT EVERYTHING RUNNING',2,'#ffb060')}
  else if(p.type==='walker'&&dc<55){p.cool=14;pedSay(p,Math.random()<.5?'AWW, LOOK AT YOU':'HI KITTY');if((SV.rep||0)>=40&&Math.random()<.5){dropItem(Math.random()<.5?'tuna':'wing',p.x,p.y,true);pedSay(p,'THERE IS THAT GOOD KITTY. HERE.','#a8f080')}else if(Math.random()<.25){dropItem('wing',p.x,p.y,true);pedSay(p,'OOPS, MY LUNCH')}}}
 if(p.recess&&recessKid(p,dt))return;
 /* joggers do not stop for anyone */
 if(p.type==='jogger'&&dc<9&&!C.up&&C.inv<=0&&p.cool<=0){p.cool=3;const l=dc||1;C.kx=(C.x-p.x)/l*120;C.ky=(C.y-p.y)/l*120;C.daze=.35;pedSay(p,'SORRY!')}
 /* the dog on the leash */
 const g=p.dog;let pull=false;
 if(g){if(g.biteCd>0)g.biteCd-=dt;if(g.barkT>0)g.barkT-=dt;const dd=Math.hypot(C.x-g.x,C.y-g.y);
  if(g.scared>0)g.scared-=dt;if(dd<95&&!C.down&&!C.up&&!hidden&&!(g.scared>0)){pull=true;let tx=C.x,ty=C.y;const ox=tx-p.x,oy=ty-p.y,ol=Math.hypot(ox,oy);if(ol>44){tx=p.x+ox/ol*44;ty=p.y+oy/ol*44}
   const dx=tx-g.x,dy=ty-g.y,l=Math.hypot(dx,dy);if(l>1){g.x+=dx/l*Math.min(l,130*dt);g.y+=dy/l*Math.min(l,130*dt);g.yaw=Math.atan2(dx,dy)}
   if(g.barkT<=0){g.barkT=.7;snd(170,.1,110,'sawtooth',.04);if(dd<300)ftxt(g.x,g.y,'WOOF','#ffffff')}
   if(dd<11&&g.biteCd<=0){g.biteCd=1.5;RUN.hitBy='dog';hurtCat(8);if(!p.yelled){p.yelled=1;pedSay(p,'NO! BAD DOG!','#ff8a7a')}}
   if(C.up&&Math.random()<dt)ftxt(g.x,g.y,'WOOF','#ffffff')}
  else{const bx=p.x-p.tx*10+p.ty*7,by=p.y-p.ty*10-p.tx*7,dx=bx-g.x,dy=by-g.y,l=Math.hypot(dx,dy);if(l>1){g.x+=dx/l*Math.min(l,p.spd*1.6*dt);g.y+=dy/l*Math.min(l,p.spd*1.6*dt);g.yaw=Math.atan2(dx,dy)}}}
 /* the mail carrier leaves packages on porches */
 if(p.type==='mail'){p.dropT-=dt;if(p.dropT<=0){p.dropT=R(7,13);const x=p.x-p.ty*p.side*-18,y=p.y+p.tx*p.side*-18;if(!mapBlocked(RUN.M,x,y,6)){RUN.cont.push({kind:'pkg',x,y,ry:0,id:'m'+RUN.cont.length});if(dc<300)pedSay(p,'DELIVERY')}}}
 if(p.siteW){siteWalk(p,dt,dc);return}
 if(p.mover){moverWalk(p,dt,dc);return}
 /* walking the sidewalk: head for the point ahead on the lane, and keep going */
 if(pull)return;
 if(p.free){p.yaw+=wrapA(Math.atan2(C.x-p.x,C.y-p.y)-p.yaw)*Math.min(1,dt*2);return}   /* put down off any street: stand about */
 const L=laneAt(p);if(walkTo(p,L.x,L.y,p.spd*1.4,dt)<5){p.s+=p.spd*dt;while(p.s>=NETW.edges[p.e].len){p.s-=NETW.edges[p.e].len;if(!arrive(p)){p.gone=true;return}}}
 p.tx=L.tx;p.ty=L.ty}
/* caught. With a little heat it is a trip to the shelter and Will picks you up. With real heat (3 paws or more) it goes on
   your record: a strike. The second strike costs Will a fine (half of what is in the stash). The third: they keep you */
function caught(){if(C.down)return;if(coop())return partyCaught();if(heatLv()<3&&vetCatch())return;C.down=true;C.up=null;C.z=0;SV.stats.caught=(SV.stats.caught||0)+1;const lv=heatLv();let strike=0,fine=0,putdown=false;
 let standing=false;if(lv>=3&&(SV.rep||0)>=70){standing=true;SV.rep-=40}
 else if(lv>=3){SV.strikes=(SV.strikes||0)+1;strike=SV.strikes;SV.clean=0;if(strike===2)for(const k in SV.stash){const n=Math.floor(SV.stash[k]/2);fine+=n;SV.stash[k]-=n}if(strike>=3)putdown=true}
 RUN.result={ok:false,caught:true,lv,strike,fine,putdown,standing,lost:RUN.pack.length,kept:[],xp:RUN.xp,kills:RUN.kills,t:RUN.t,lvl:SV.lvl-RUN.was.lvl};RUN.overT=1.6;svSave();snd(300,.4,150,'square',.05)}

/* ---------------- the cat, pushed about ---------------- */
function catPushed(dt){let busy=false;
 if(C.kx||C.ky){C.x+=C.kx*dt;C.y+=C.ky*dt;C.kx*=Math.pow(.02,dt);C.ky*=Math.pow(.02,dt);if(Math.abs(C.kx)+Math.abs(C.ky)<6)C.kx=C.ky=0;mapCollide(RUN.M,C,5);busy=Math.abs(C.kx)+Math.abs(C.ky)>60}
 if(C.daze>0){C.daze-=dt;busy=true}if(C.held>0){C.held-=dt;busy=true}
 /* stopped cars are solid */
 for(const v of RUN.vehs){if(v.spd>15&&!v.wreck)continue;const q=inRect(v,C.x,C.y,5);if(!q)continue;const sg=Math.sign(q[1])||1,need=v.wid/2+5-Math.abs(q[1]),needA=v.len/2+5-Math.abs(q[0]);
  if(need<needA){C.x+=-v.ty*sg*need;C.y+=v.tx*sg*need}else{const sa=Math.sign(q[0])||1;C.x+=v.tx*sa*needA;C.y+=v.ty*sa*needA}}
 if(busy){C.mv=false;RUN.search=null}return busy}

/* ---------------- running it ---------------- */
function trafficStart(){RUN.vehs=[];RUN.peds=[];RUN.accs=[];RUN.cont=[];RUN.accT=R(45,80);RUN.spawnTT=0;
 RUN.garbageN=RUN.today==='trash'?2:Math.random()<.3?1:0;RUN.policeN=Math.random()<.6?1:0;RUN.vanN=SV.stats.trips>2&&Math.random()<.35?1:0;RUN.iceN=!RAINY[RUN.today]&&Math.random()<.5?1:0;RUN.treats=[];
 if(RUN.today==='trash')say('BIN DAY. THE GARBAGE TRUCKS ARE OUT. GET TO THE BINS FIRST.',4,'#ffd94d');
 heatStart();for(let k=0;k<6;k++)vSpawn('car',{min:200,max:900});for(let k=0;k<5;k++)pedSpawn(['walker','dogwalker','jogger','kid','grump'][k])}
function trafficUpdate(dt){ADTsim=dt;if(RUN.noTraffic){accUpdate(0);return}engineSounds(dt);const dk=night(),ds=dusk(),rain=RAINY[RUN.today];
 RUN.spawnTT-=dt;if(RUN.spawnTT<=0){RUN.spawnTT=.5;const n=k=>RUN.vehs.filter(v=>v.kind===k&&!v.gone).length,np=k=>RUN.peds.filter(p=>p.type===k&&!p.gone).length;
  const want={icecream:RUN.iceN&&!dk&&!ds?1:0,car:dk?(RUN.today==='storm'?3:4):rain?6:8,bike:dk||rain?0:2,bus:dk?0:1,garbage:RUN.garbageN,police:RUN.policeN,van:RUN.vanN&&!dk?1:0};
  heatSpawn();for(const k in want)if(n(k)<want[k]){const v=vSpawn(k);if(v&&k==='van'&&!RUN.vanSeen){RUN.vanSeen=1}if(v&&k==='garbage')v.hw2=NETW.edges[v.e].hw+170}
  const pw=Math.round((dk?2:ds?6:9)*(rain?(RUN.today==='storm'?.2:.5):RUN.today==='snow'?.6:RUN.today==='halloween'?1.6:1));if(RUN.peds.filter(p=>!p.free&&!p.watch).length<pw){const T=['walker','walker','dogwalker','dogwalker','jogger','kid','grump'];if(RUN.today==='halloween')T.push('kid','kid','kid','kid','kid');if(!dk&&!ds&&!np('mail'))T.push('mail','mail');if(ds)T.push('jogger','jogger');pedSpawn(T[(Math.random()*T.length)|0])}}
 for(const v of RUN.vehs){if(v.kind==='garbage'&&!v.hw2)v.hw2=NETW.edges[v.e].hw+170;withNearest(v.x,v.y,()=>vUpdate(v,dt));if(!v.resp&&!v.parked&&!v.wreck&&!v.out&&!v.hunt&&farAll(v.x,v.y,1400))v.gone=true;if(v.parked&&v.parked.done){v.parked=null;v.stopT=0;v.resp=null;delete v.goal}}
 RUN.vehs=RUN.vehs.filter(v=>!v.gone);
 for(const p of RUN.peds){withNearest(p.x,p.y,()=>pedUpdate(p,dt));if(!p.free&&farAll(p.x,p.y,1200))p.gone=true}
 RUN.peds=RUN.peds.filter(p=>!p.gone);accUpdate(dt);
 /* dropped ice cream: walk over it */
 for(const t of RUN.treats){t.t-=dt;if(!C.down&&!C.up&&Math.hypot(C.x-t.x,C.y-t.y)<10){t.t=0;C.hp=Math.min(catStats().hp,C.hp+15);ftxt(C.x,C.y,'+15 ICE CREAM','#f8b8d0');snd(880,.08,1320,'triangle',.04)}}
 RUN.treats=RUN.treats.filter(t=>t.t>0);
 /* police siren while racing */
 if(RUN.vehs.some(v=>v.resp&&!v.stopT&&Math.hypot(v.x-C.x,v.y-C.y)<700)){RUN.sirT=(RUN.sirT||0)-dt;if(RUN.sirT<=0){RUN.sirT=.9;snd(720,.4,980,'square',.018);setTimeout(()=>snd(980,.4,720,'square',.018),450)}}}
const catcherNear=()=>RUN.peds&&RUN.peds.some(p=>p.type==='catcher'&&!p.home&&Math.hypot(p.x-C.x,p.y-C.y)<110);

/* ---------------- what it looks like ---------------- */
function buildTraffic(){let b;
 /* a car: the body takes the paint colour, the rest does not */
 b=new MB();b.box(0,5.6,0,18,6.4,40,'#c8c8c8','#ffffff');b.box(0,11.4,-2,16,5.6,21,'#d8d8d8','#ffffff');MESH.carB=b.done();
 b=new MB();b.box(0,11.6,8.7,15,4.2,.6,'#28303c','#8ab0c8');b.box(0,11.6,-12.7,15,4.2,.6,'#28303c','#8ab0c8');for(const s of[-1,1])b.box(s*8.1,11.6,-2,.4,4.2,18,'#28303c','#7a9cb8');
  for(const[x,z]of[[-8.6,12],[8.6,12],[-8.6,-12],[8.6,-12]])b.box(x,3,z,2.6,6,7,'#18141c');b.box(0,4,20.2,18.4,2.4,.8,'#808488');b.box(0,4,-20.2,18.4,2.4,.8,'#808488');
  for(const s of[-1,1]){b.box(s*6,6.6,20.2,3.6,2,.6,'#fff8d0');b.box(s*6,6.6,-20.2,3.6,2,.6,'#d02020')}MESH.carD=b.done();
 b=new MB();b.box(0,5.6,0,18,6.4,40,'#18181c','#26262a');b.box(0,5.6,0,18.3,5.4,16,'#f0f0f0');b.box(0,11.4,-2,16,5.6,21,'#e8e8e8','#ffffff');b.box(0,14.8,-2,13,1.4,3,'#303030');MESH.police=b.done();
 b=new MB();b.box(0,12,0,22,20,90,'#d8d8d0','#ffffff');b.box(0,8,0,22.4,3,90.4,'#2a5ab0');for(const s of[-1,1])b.box(s*11.2,15.5,-4,.6,6,70,'#28303c','#8ab0c8');b.box(0,15,45.2,19,9,.6,'#28303c','#8ab0c8');b.box(0,21.4,45.3,12,2.4,.6,'#ff9a20');
  for(const z of[-30,30])for(const s of[-1,1])b.box(s*11,3.4,z,2.6,6.8,9,'#18141c');b.box(0,22.4,-10,16,1.4,30,'#b8b8b0');MESH.bus=b.done();
 b=new MB();b.box(0,9.5,25,22,14,16,'#2a7a3a','#3aa050');b.box(0,12,32.6,18,6,.6,'#28303c','#8ab0c8');b.box(0,14,-8,23,23,50,'#2a6a34','#3a8a48');b.box(0,8,-33.6,23,14,2.6,'#505a52');
  for(const z of[22,-10,-24])for(const s of[-1,1])b.box(s*11,3.6,z,2.6,7.2,8,'#18141c');b.box(0,17.6,25,6,1.2,3,'#e89020');MESH.garbage=b.done();
 b=new MB();b.box(0,10.5,-3,20,15,40,'#e8e8e0','#ffffff');b.box(0,6.8,20,19,8,8,'#e0e0d8','#f8f8f0');b.box(0,8.6,-3,20.4,2.4,40.4,'#e88a20');b.box(0,13.4,17.2,17,5,.6,'#28303c','#8ab0c8');
  for(const s of[-1,1])b.box(s*10.2,13,10,.4,4,8,'#28303c','#8ab0c8');for(const[x,z]of[[-9.2,14],[9.2,14],[-9.2,-15],[9.2,-15]])b.box(x,3,z,2.6,6,7,'#18141c');b.box(0,18.6,6,10,1.2,2.6,'#e89020');MESH.van=b.done();
 b=new MB();for(const z of[-5.6,5.6])b.xf(0,3.4,z,0,0,1.5708).cyl(0,-.4,0,3.4,3.4,.8,10,'#18141c','#3a3442').rst();b.xf(0,5.4,0,.25,0,0).box(0,0,0,.8,.8,11,'#c03a3a').rst();b.box(0,8.4,-3,.8,6,.8,'#c03a3a');b.box(0,9.6,5,7,.8,.8,'#28282c');b.box(0,11,-3,3,1,4,'#28282c');MESH.bike=b.done();
 /* the net on a pole */
 b=new MB();b.box(0,0,6,.6,.6,16,'#a8743a');b.box(0,0,15,5,1.4,4,'#d8b860');MESH.broom=b.done();
 b=new MB();b.box(0,0,6,.6,.6,14,'#8a8a90');b.xf(0,0,14,0,0,0).cyl(0,-.2,0,3,3,.4,10,'#c8c8c8').rst();MESH.net=b.done();
 /* people: a handful of outfits on the same jointed rig as Will and Erin */
 const HAIR=['#2a1c14','#5a3a20','#c8a060','#8a3a1c','#1c1c20','#a0a0a8'],SK=['#f8dcb0','#e8c098','#c89870','#8a5a3a','#6a4028'];
 const TOPS=[['#3a6ac0','#6a9af0'],['#c03a3a','#e86a6a'],['#3a8a5a','#6ab88a'],['#e8b030','#f8d070'],['#6a4a8a','#9a7aba'],['#e8e8e8','#ffffff'],['#2a2a30','#4a4a52'],['#e86a20','#f89a50']],PANTS=['#2a3a5a','#3a3a40','#6a5a40','#2a2a30','#4a6a8a'];
 for(let i=0;i<8;i++){const hc=HAIR[i%HAIR.length],cap=i%3===0,sk=SK[i%SK.length],t=TOPS[i];CAST['P'+i]=human({top:t[0],top2:t[1],pant:PANTS[i%PANTS.length],skin:sk,
  head:b=>{if(cap){b.sph(0,6.4,-.2,5.5,3.9,5.4,8,5,t[0],t[1]);b.box(0,5.5,4.7,7.2,1,3.2,t[0])}else{b.sph(0,6,-.9,5.6,4.6,5.4,8,6,hc,shade(hc,1.3));if(i%2)b.box(0,2.4,-4.4,4,6,2,hc)}}})}
 for(let i=0;i<3;i++){const t=TOPS[(i*3+1)%8];CAST['K'+i]=human({top:t[0],top2:t[1],pant:PANTS[i],skin:SK[i],head:b=>{b.sph(0,6,-.9,5.6,4.6,5.4,8,6,HAIR[i],shade(HAIR[i],1.3))}})}
 CAST.COP=human({top:'#1c2a4a',top2:'#2a3a6a',pant:'#1c2a4a',belt:'#18141c',head:b=>{b.cyl(0,6.6,0,5.2,5.4,3,8,'#1c2a4a','#2a3a6a');b.box(0,6.6,4.6,7,1,3,'#18141c');b.box(0,8,5.2,1.6,1.4,.4,'#ffd94d')}});
 CAST.ACO=human({top:'#a89060',top2:'#c8b080',pant:'#5a4a30',belt:'#3a2a1a',head:b=>{b.sph(0,6.4,-.2,5.5,3.9,5.4,8,5,'#5a4a30','#7a6a48');b.box(0,5.5,4.7,7.2,1,3.2,'#5a4a30')}});
 CAST.MAIL=human({top:'#4a6a9a',top2:'#7a9aca',pant:'#3a4a6a',head:b=>{b.cyl(0,6.6,0,5.6,5.6,2.4,8,'#e8e0c8','#f8f0d8');b.cyl(0,6.6,0,7.4,7.4,.5,10,'#e8e0c8')}})}
function drawTraffic(){const dk=Math.max(darkness(),RUN.today==='fog'?.7:0);
 for(const v of RUN.vehs){if(!seen(v.rx,v.ry))continue;const K=VK[v.kind];shadow(v.rx,v.ry,Math.max(K.len,K.wid)*.45,.3);
  const vz=deckZ(v);mPush();mT(v.rx,vz,v.ry);mRY(v.yaw+(v.wreck?v.spin:0));
  if(v.kind==='car'){const si=v.st===undefined?(v.st=(Math.random()*4)|0):v.st;draw(MESH['carB'+si]||MESH.carB,{c:v.col});draw(MESH['carD'+si]||MESH.carD)}
  else if(v.kind==='police'){draw(MESH.police);draw(MESH.carD)}
  else if(v.kind==='bike'){draw(MESH.bike)}
  else if(v.kind==='icecream'){draw(MESH.icecream)}
  else draw(MESH[v.kind]);
  mPop();
  if(v.kind==='bike'){drawCast(v.rider,v.rx,v.ry,v.yaw,{id:'rd'+v.id,y:4,nosit:true,scale:.95});continue}
  const fx=v.rx+v.tx*K.len*.5,fz=v.ry+v.ty*K.len*.5,bx=v.rx-v.tx*K.len*.5,bz=v.ry-v.ty*K.len*.5;
  if(dk>0&&!v.wreck){for(const s of[-1,1]){sprite(fx-v.ty*s*6,6,fz+v.tx*s*6,6,hex('#fff4c0'),.9*dk,true);sprite(fx+v.tx*14,1,fz+v.ty*14,22,hex('#fff4c0'),.22*dk,true);sprite(bx-v.ty*s*6,6,bz+v.tx*s*6,4,hex('#ff3020'),.8*dk,true)}}
  /* a driver on their phone: the screen glows in the windshield. Those ones will not stop */
  if(!v.att&&!v.wreck&&v.kind!=='bike'&&v.kind!=='police'&&v.kind!=='van'){const ph=.75+.25*Math.sin(time*9+v.id*50);sprite(v.rx+v.tx*3-v.ty*4,13,v.ry+v.ty*3+v.tx*4,5*ph,hex('#9ad0ff'),.95,true);sprite(v.rx+v.tx*3-v.ty*4,13,v.ry+v.ty*3+v.tx*4,12,hex('#5aa0ff'),.3*ph,true)}
  if(v.kind==='police'&&(v.resp||v.parked)){const on=((time*8)|0)%2;sprite(v.rx-v.ty*4,17,v.ry+v.tx*4,on?14:7,hex('#ff2020'),.95,true);sprite(v.rx+v.ty*4,17,v.ry-v.tx*4,on?7:14,hex('#2060ff'),.95,true)}
  if((v.kind==='garbage'||v.kind==='van')&&((time*3)|0)%2)sprite(v.rx+v.tx*(v.kind==='van'?6:25),v.kind==='van'?20:19,v.ry+v.ty*(v.kind==='van'?6:25),6,hex('#ffa020'),.9,true);
  if(v.wreck){const t=(time*.7)%1;for(let k=0;k<3;k++){const u=(t+k/3)%1;sprite(fx+R(-2,2),10+u*40,fz,8+u*14,[.5,.5,.52],.45*(1-u),false)}if(((time*2)|0)%2)for(const s of[-1,1])sprite(bx-v.ty*s*7,6,bz+v.tx*s*7,5,hex('#ffb020'),.9,true)}}
 for(const t of RUN.treats||[]){if(!seen(t.x,t.y))continue;shadow(t.x,t.y,2.5);prop(MESH.icone,t.x,4+Math.sin(time*4+t.x)*.6,t.y,time*2);sprite(t.x,6,t.y,10,hex('#f8b8d0'),.35,true)}
 for(const p of RUN.peds){if(!seen(p.x,p.y))continue;shadow(p.x,p.y,5);drawCast(p.mesh,p.x,p.y,p.yaw,{id:'pd'+p.id,scale:p.type==='kid'?.72:1,talk:p.talkT>0,npc:p.type==='grump'&&p.talkT>0?'MARCUS':null});costume(p);
  if(p.type==='catcher'){mPush();mT(p.x,10,p.y);mRY(p.yaw);mT(3,0,2);mRX(p.home?.6:-.25);draw(MESH.net);mPop()}
  if(p.broom&&p.state==='angry'){mPush();mT(p.x,11,p.y);mRY(p.yaw);mT(-3,0,2);mRX(p.swing>0?.9-p.swing*5:-.5);draw(MESH.broom);mPop()}
  const g=p.dog;if(g){shadow(g.x,g.y,5);drawCast('LOUIE',g.x,g.y,g.yaw,{id:'dg'+p.id,c:g.col,nosit:true,happy:true});
   const hx_=p.x+Math.cos(p.yaw)*4,hz=p.y-Math.sin(p.yaw)*4,dx=g.x-hx_,dz=g.y-hz,l=Math.hypot(dx,dz)||1;mPush();mT((hx_+g.x)/2,8,(hz+g.y)/2);mRY(Math.atan2(dx,dz));mRX(-Math.atan2(4,l));mS(.5,.5,l);draw(MESH.cube,{c:[.8,.2,.2],unlit:true});mPop()}}}
netBuild();
