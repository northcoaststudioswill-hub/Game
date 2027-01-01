/* G.water: WATER AT SUNKEEP, by Flow Pros. One pump, and one pipe between two things you pick. No nets, no pressure, nothing breaks, nothing to look after. docs/SUNKEEP.md 5.4, docs/LORE.md.
   A ref names a thing: 'b3' building (G.home.ref) · 'y7' yard thing · 'stand' Erin's farm stand · 'pump' the pump, whichever it is. Everything works without water. With it, it works better, and you see it.
   FOR OTHERS
     has(ref) is there water      can(ref) could there be, and there is none yet      list [{ref,name,x,z,gain,wet}] everything that can take some
     gain(b) 1.25 for a building that makes things · soil() 1.25 with a wet sprout pen · teach() 1.25 with a wet barn · meal() 1.35 with a tap at Erin's · sprinkled(x,z) 1.1 within five metres of a wet sprinkler
     offer(ref) -> [words,fn] | null    for whoever asks what USE on a thing should say
     quote(ref) -> {ok,why,ref,name,from,len,cost:{ingot},say:[[who,line]],when:'now'|'morning'}      call(ref,{phone:1}) -> the same, and it is booked (false: it cannot be). Without phone: boxes, as from a talk; a Promise
     shop() -> [{ref,name,gain,ingots}] what a phone can offer under "I've got a job"      ask() the talk with Marcus about it      pump() puts one by the well
     job null | {ref,name,id,state:'metal' the crew still brings ingots | 'later' they come at 9:30 | 'coming' | 'here'}       leak null | {ref,x,z}
     link(a,b) at once and for nothing (tests, stories)      cut(ref) takes its pipe away
     events  water{ref,on} · leak{ref,on}      learned keys: 'pipe' and 'y27'
   A thing that stands (or a yard thing with def.water) can have water: a plot, kiln, sawmill and quarry from level 2, the rest always. Take the middle one away and the next one hangs itself on to the one before. Nothing with water loses it but by your own hand.
   Saved: save.d.water {v:1,nid,pipes:[[id,a,b]],job:{id,a,b,n,day,h,gag,st}|null,leak:{day,next,ref,k,off},n: how many were laid,gag,box:{}}.   Looks: water-look.js. The two of them at work: flow-pros.js. Things for the yard: water-things.js. */
import {THREE,clamp} from '../core/kit.js';import {BUILDS} from '../core/data.js';import {FOOT} from './home-models.js';import {THINGS} from './water-things.js';import {createLook} from './water-look.js';import {createPros} from './flow-pros.js';import {createPick} from './water-pick.js';
export const PER=8,MOST=40,/* 40 s with the hands a normal home has: works.js counts the two of them as six, and the sprouts come on top */SEC=52,FROM={plot:2,kiln:2,sawmill:2,quarry:2,cottage:1,barn:1,pen:1};
/* what it is good for, in four words */
export const GOOD={plot:'it waters itself',kiln:'ingots a quarter quicker',sawmill:'the wheel turns',quarry:'finds ore now and then',cottage:'a bath, and the flush',barn:'they learn quicker',pen:'a puddle',stand:'better meals',greenhouse:'grows at night too',sprinkler:'two wet hours a day',shower:'you smell',tub:'a warm one',fountain:'petals in the bowl',outhouse:'finally'};/* ours */
const MAKES={plot:1,kiln:1,sawmill:1,quarry:1},{sin,cos,hypot,abs,max,min,floor,ceil,round}=Math,STAND=[11,-34.2],WELL=[-12.4,-25.8];
/* where the pipe comes in and the new thing stands, in the building's own metres; the first free one */
export const FIT={plot:[[2.62,-.9,0],[-2.62,-.9,0],[0,-2.62,0]],kiln:[[2.62,.95,.5],[-2.5,.3,-1.2],[2.2,-1.75,2.2]],quarry:[[3.05,.7,1.57],[-3.1,.1,-1.57],[.6,-3.1,3.14]],sawmill:[[-3.62,-1.62,0]],barn:[[4.22,.4,1.57],[-4.22,.4,-1.57],[0,-3.5,3.14]],cottage:[[3.2,-1.25,1.57],[-3.2,-1.25,-1.57],[-.4,-2.7,3.14]],pen:[[2.35,3.05,.4],[-2.35,3.05,-.4],[3.3,-1,1.6]],stand:[[14.35,-33.2,0],[14.35,-35.4,0],[8.1,-37.6,0]]};
/* and where in there the pipe itself comes up */
const PIN={kiln:[.36,0],barn:[-1.32,-.18],pen:[0,-.95],quarry:[-.75,-.1]};
export function createWater(G,H){
 const W=G.world,d=()=>G.save.d,Y=G.yard,HT=(x,z)=>W.heightAt(x,z),far=(x,z)=>hypot(x-G.player.pos.x,z-G.player.pos.z);
 const fresh=()=>({v:1,nid:1,pipes:[],job:null,leak:null,n:0,gag:-1,box:{}});let S=fresh(),wet=new Set(),routes=new Map(),dirty=true,moved=true,T=0,ports=new Map(),was='';
 const A={key:'water',get S(){return S},stamp:0};
 for(const q of THINGS)Y.add(q);
 /* ---- what there is ---- */
 const bOf=ref=>/^b/.test(ref)?H.list.find(r=>'b'+r.b.id===ref)||null:null,yOf=ref=>/^y/.test(ref)?Y.at(ref):null,thePump=()=>Y.things.find(t=>t.def.source&&!t.site)||null,anyPump=()=>Y.things.some(t=>t.def.source);
 const there=ref=>ref==='pump'?!!thePump():ref==='stand'||!!bOf(ref)||!!yOf(ref),kindOf=ref=>{if(ref==='stand'||ref==='pump')return ref;const r=bOf(ref);if(r)return r.b.k;const t=yOf(ref);return t?t.def.k:''};
 const stands=ref=>{const r=bOf(ref);if(r)return!r.con||!!r.con.up;const t=yOf(ref);return ref==='stand'||ref==='pump'?there(ref):!!t&&!t.site};
 /* a thing that has something to do with water at all, whatever its level */
 const takes=ref=>{if(ref==='stand')return true;const r=bOf(ref);if(r)return!!FROM[r.b.k];const t=yOf(ref);return!!t&&(!!t.def.water||t.def.k==='greenhouse')};
 const ripe=ref=>{const r=bOf(ref);return stands(ref)&&(!r||(r.b.lv||1)>=FROM[r.b.k])};
 const pipeTo=ref=>S.pipes.find(p=>p[2]===ref)||null,has=ref=>wet.has(ref);
 A.has=has;A.can=ref=>takes(ref)&&ripe(ref)&&!pipeTo(ref)&&!(S.job&&S.job.b===ref);
 const BN=k=>(BUILDS.find(b=>b.k===k)||{}).n||'',nameOf=ref=>{if(ref==='stand')return"ERIN'S STAND";if(ref==='pump')return'THE PUMP';const r=bOf(ref);if(r){const L=H.list.filter(q=>q.b.k===r.b.k);return BN(r.b.k)+(L.length>1?' '+(L.indexOf(r)+1):'')}const t=yOf(ref);return t?t.def.name:'SOMETHING'};A.name=nameOf;
 const middle=ref=>{if(ref==='pump'){const t=thePump();return t?[t.x,t.z]:WELL}if(ref==='stand')return STAND;const r=bOf(ref);if(r)return[r.b.x,r.b.z];const t=yOf(ref);return t?[t.x,t.z]:[0,-40]};A.at=middle;
 const refs=()=>['stand',...H.list.map(r=>'b'+r.b.id),...Y.things.map(t=>'y'+t.id)].filter(takes);A.refs=refs;
 Object.defineProperties(A,{list:{get:()=>refs().filter(ripe).map(ref=>{const[x,z]=middle(ref);return{ref,name:nameOf(ref),k:kindOf(ref),x,z,gain:GOOD[kindOf(ref)]||'',wet:has(ref)}})},wet:{get:()=>wet},pipes:{get:()=>S.pipes},pumpAt:{get:thePump}});
 /* ---- the tree: who gets it from whom ---- */
 function flood(quiet){const on=new Set();if(thePump())on.add('pump');for(let g=0;g<40;g++){let n=0;for(const p of S.pipes)if(!on.has(p[2])&&on.has(p[1])&&there(p[2])){on.add(p[2]);n++}if(!n)break}const old=wet;wet=on;for(const t of Y.things)if(t.def.water||t.def.k==='greenhouse'){const e=on.has('y'+t.id)?1:0;if(t.def.water&&(t.e?1:0)!==e){t.e=e;if(!t.site)sett=.05}}for(const r of on)if(!old.has(r))G.emit('water',{ref:r,on:true,quiet:!!quiet});for(const r of old)if(!on.has(r))G.emit('water',{ref:r,on:false})}
 let sett=0;
 /* something was taken down or put away: what hung on it hangs itself on to the one before */
 function tidy(){let ch=false;for(const p of S.pipes.slice()){const x=p[2];if(there(x))continue;for(const q of S.pipes)if(q[1]===x){q[1]=p[1];routes.delete(q[0])}if(S.job&&S.job.a===x)S.job.a=p[1];S.pipes.splice(S.pipes.indexOf(p),1);routes.delete(p[0]);ch=true}
  /* nobody hangs on something that never had any */for(const p of S.pipes)if(p[1]!=='pump'&&!pipeTo(p[1])){p[1]='pump';routes.delete(p[0]);ch=true}
  if(S.job&&!there(S.job.b)){const r='p'+S.job.id;if(G.works.of(r))G.works.back(r,true);S.job=null;pros.stop();ch=true}if(S.job&&S.job.a!=='pump'&&!pipeTo(S.job.a))S.job.a='pump';if(ch)change()}
 const change=()=>{dirty=true;moved=true;A.stamp++};
 A.link=(a,b)=>{if(!there(b)||!takes(b)||a===b||a!=='pump'&&!pipeTo(a)||pipeTo(b))return 0;const id=S.nid++;S.pipes.push([id,a,b]);change();flood();dirty=false;return id};
 A.cut=ref=>{const p=pipeTo(ref);if(!p)return false;for(const q of S.pipes)if(q[1]===ref){q[1]=p[1];routes.delete(q[0])}S.pipes.splice(S.pipes.indexOf(p),1);routes.delete(p[0]);change();flood();return true};
 /* ---- where it comes in ---- */
 function port(ref){const c=ports.get(ref),r=bOf(ref),t=ref==='pump'?thePump():yOf(ref),k=ref==='stand'?'':r?[r.b.x,r.b.z,r.b.yaw,r.b.k].join():t?[t.x,t.z,t.yaw].join():'';if(c&&c.k===k)return c;let L,x0=0,z0=0,yaw=0;if(ref==='stand')L=FIT.stand;else if(r){L=FIT[r.b.k]||[[0,FOOT[r.b.k][1]/2+.2,0]];x0=r.b.x;z0=r.b.z;yaw=r.b.yaw||0}else if(t){L=t.def.port||[[0,-t.def.d/2-.15],[t.def.w/2+.15,0],[-t.def.w/2-.15,0]];x0=t.x;z0=t.z;yaw=t.yaw||0}else return null;
  const s=sin(yaw),n=cos(yaw),M=L.map(q=>[x0+q[0]*n+q[1]*s,z0-q[0]*s+q[1]*n,yaw+(q[2]||0)]),ok=q=>W.free(q[0],q[1],.12)&&hypot(q[0],q[1]+40)<39&&!Y.things.some(o=>o!==t&&!o.def.flat&&hypot(o.x-q[0],o.z-q[1])<max(o.def.w,o.def.d)/2+.2),q=M.find(ok)||M[0],pin=PIN[r&&r.b.k]||[0,0],S1=sin(q[2]),C1=cos(q[2]),o={x:q[0],z:q[1],yaw:q[2],px:q[0]+pin[0]*C1+pin[1]*S1,pz:q[1]-pin[0]*S1+pin[1]*C1,k,i:M.indexOf(q),x0,z0,by:yaw};ports.set(ref,o);return o}
 A.port=port;
 /* ---- the way: half metres, round everything solid, few corners, not through Erin's beds ---- */
 const N=164,O=-41,ix=x=>floor((x-O)*2),iz=z=>floor((z+40-O)*2),X=i=>O+i/2+.25,Z=j=>-40+O+j/2+.25,open=new Int8Array(N*N),cost=new Float32Array(N*N*2),prev=new Int32Array(N*N*2),seen=new Uint32Array(N*N*2);let gen=0;
 const SOFT=[[-24.8,-43.8,-7.2,-32.2],[8.5,-38.4,14.2,-30.4],[16.6,-40.6,22.2,-34.2],[12.4,-54.2,19.6,-47.4]];
 /* under the avenue, the two roads and the Lantern's square nobody sees it */
 const under=(x,z)=>abs(x)<2.25&&z>-46&&z<2||abs(z+22)<1.3||hypot(x,z+52)<9.4&&hypot(x,z+52)>7;A.under=under;
 const isOpen=c=>{let v=open[c];if(!v){const x=X(c%N),z=Z(c/N|0),l=hypot(x,z+40);v=open[c]=l<39.2&&hypot(x,z+52)>7.4&&W.free(x,z,.13)?(SOFT.some(q=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3])||hypot(x-13.2,z+22)<4.6||H.list.some(r=>hypot(r.front.x-x,r.front.z-z)<1.2)?2:1):-1;/* and not across a puddle */if(v>0)for(const[ref,q]of ports)if(ref[0]==='b'&&kindOf(ref)==='pen'&&hypot(q.x-x,q.z-z)<1.25){open[c]=v=3;break}}return v};
 const nearest=(x,z)=>{const i=clamp(ix(x),1,N-2),j=clamp(iz(z),1,N-2);let b=-1,bd=1e9;for(let r=0;r<7&&b<0;r++)for(let a=-r;a<=r;a++)for(let e=-r;e<=r;e++){if(max(abs(a),abs(e))!==r)continue;const c=(j+e)*N+i+a;if(i+a<0||j+e<0||i+a>=N||j+e>=N||isOpen(c)<0)continue;const q=hypot(X(i+a)-x,Z(j+e)-z);if(q<bd){bd=q;b=c}}return b};
 function find(a,b,others){const A0=nearest(a.px,a.pz),B0=nearest(b.px,b.pz);if(A0<0||B0<0)return null;gen++;const heap=[],push=(f,s)=>{let i=heap.length;heap.push([f,s]);while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=heap[i][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c}}return t[1]};
  const bi=B0%N,bj=B0/N|0;let end=-1,n=0;for(const v of[0,1]){const s=A0*2+v;cost[s]=0;seen[s]=gen;prev[s]=-1;push(0,s)}
  while(heap.length&&n++<40000){const s=pop(),c=s>>1,v=s&1;if(c===B0){end=s;break}const i=c%N,j=c/N|0;for(let q=0;q<4;q++){const x=i+(q===0?1:q===1?-1:0),y=j+(q===2?1:q===3?-1:0),w=q<2?0:1;if(x<0||y<0||x>=N||y>=N)continue;const o=y*N+x,op=o===B0?1:isOpen(o);if(op<0)continue;const t=o*2+w,k=cost[s]+.5*(op===3?14:op===2?3:1)+(others&&others.has(o)?.6:0)+(w!==v&&s>>1!==A0?1.6:0);if(seen[t]===gen&&cost[t]<=k)continue;seen[t]=gen;cost[t]=k;prev[t]=s;push(k+(abs(bi-x)+abs(bj-y))*.5,t)}}
  if(end<0)return null;const P=[];for(let s=end;s>=0;s=prev[s])P.push([X((s>>1)%N),Z((s>>1)/N|0)]);P.reverse();const Q=[[a.px,a.pz]];for(let i=0;i<P.length;i++){const p=P[i-1],q=P[i+1];if(p&&q&&abs((q[0]-p[0])*(P[i][1]-p[1])-(q[1]-p[1])*(P[i][0]-p[0]))<1e-6)continue;Q.push(P[i])}Q.push([b.px,b.pz]);
  /* the last half metre is not a corner of its own. The far end first: the count is off once one has gone, and the pipe stopped short of what it goes to */for(const e of[Q.length-2,1])if(Q.length>3&&hypot(Q[e][0]-Q[e===1?0:Q.length-1][0],Q[e][1]-Q[e===1?0:Q.length-1][1])<.3)Q.splice(e,1);return lay(Q)}
 /* a line with its lengths: at(s) -> [x,y,z,yaw,under] */
 function lay(P){const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const len=L[L.length-1],R={P,L,len,at(s,o=[]){s=clamp(s,0,len);let i=1;while(i<P.length-1&&L[i]<s)i++;const k=(s-L[i-1])/max(1e-6,L[i]-L[i-1]),x=P[i-1][0]+(P[i][0]-P[i-1][0])*k,z=P[i-1][1]+(P[i][1]-P[i-1][1])*k,u=under(x,z);o[0]=x;o[1]=HT(x,z)+(u?-.14:.06);o[2]=z;o[3]=Math.atan2(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);o[4]=u;return o}};return R}
 const cellsOf=R=>{const o=new Set();for(let s=0;s<R.len;s+=.4){const p=R.at(s);o.add(iz(p[2])*N+ix(p[0]))}return o},taken=skip=>{const o=new Set();for(const[id,R]of routes)if(id!==skip)for(const c of cellsOf(R))o.add(c);return o};
 function route(id,a,b){const p=port(a),q=port(b);if(!p||!q)return null;const k=[p.px,p.pz,q.px,q.pz].map(v=>v.toFixed(2)).join();let R=routes.get(id);if(R&&R.key===k&&R.safe===A.ground)return R;/* it only moves when it has to */
  if(R&&R.key===k){let ok=true;for(let s=.8;s<R.len-.8&&ok;s+=.4){const o=R.at(s);if(!W.free(o[0],o[2],.1)||kindOf(b)!=='pen'&&kindOf(a)!=='pen'&&isOpen(iz(o[2])*N+ix(o[0]))===3)ok=false}if(ok){R.safe=A.ground;return R}}
  R=find(p,q,taken(id))||lay([[p.px,p.pz],[p.px,q.pz],[q.px,q.pz]].filter((v,i,L)=>!i||hypot(v[0]-L[i-1][0],v[1]-L[i-1][1])>.05));R.key=k;R.safe=A.ground;routes.set(id,R);return R}
 A.ground=0;A.route=id=>routes.get(id)||null;
 /* the ground may have changed: look again, but at nothing twice */
 function survey(){open.fill(0);A.ground++;for(const p of S.pipes)route(p[0],p[1],p[2]);if(S.job)route(S.job.id,S.job.a,S.job.b)}
 /* ---- from where, how long, how much ---- */
 function source(ref){const q=middle(ref),L=['pump',...S.pipes.map(p=>p[2])].filter(r=>r!==ref&&has(r)).map(r=>{const m=middle(r);return[r,hypot(m[0]-q[0],m[1]-q[1])]}).sort((a,b)=>a[1]-b[1]).slice(0,4);let b=null;for(const[r]of L){const R=find(port(r),port(ref),taken(-1));if(R&&(!b||R.len<b.R.len))b={from:r,R}}return b}
 const costOf=len=>max(1,ceil(len/PER)),hourOk=h=>h>=8&&h<17;A.hourOk=hourOk;
 const known=()=>{if(G.learn&&G.learn.knows)return!!G.learn.knows('pipe');const m=d().life&&d().life.met||{};return!!(H.has('cottage')&&m.MARCUS&&(m.DEREK||d().sigils.length>0))};A.known=known;
 /* ALL OURS from here, but for the ones marked */
 const NUM=['','One','Two','Three','Four','Five'],QUOTE=[(n,w)=>`Big job, bro. Four hundred ingots. ...${w}. And lunch.`,(n,w)=>`That's a two-man job. Three with Louie. Nine hundred. ...Fine. ${w}.`,(n,w)=>`Emergency rate, weekend rate, friend rate. That's ${n*100}. ...Drop the zeros, bro. ${w}.`,(n,w)=>`I'd do it for free, bro. But then what am I? ${w}.`,(n,w)=>`Derek's got a mattress to feed. ${n*7}. ...${w}. Don't tell him.`],NOPE={none:'No pump, no water, no Flow Pros. Pump first, bro. By the well.',job:'One hole at a time, bro. Derek only has the one shovel.',far:"That's forty metres of pipe, bro. Put something wet in between.",baby:'Too small. Bring me something with a second floor.',has:"It's already wet, bro. That's the good news AND the bad news."};
 A.quote=ref=>{const q={ok:false,why:'',ref,name:nameOf(ref),gain:GOOD[kindOf(ref)]||''},no=k=>{q.why=k;q.say=[['MARCUS',NOPE[k]]];return q};if(!there(ref)||!takes(ref))return no('baby');if(pipeTo(ref))return no('has');if(S.job)return no('job');if(!ripe(ref))return no('baby');if(!thePump())return no('none');if(moved)look_();const s=source(ref);if(!s||s.R.len>MOST)return no('far');
  const n=costOf(s.R.len),h=G.sky.hour,now=hourOk(h);Object.assign(q,{ok:true,from:s.from,fromName:nameOf(s.from),len:round(s.R.len),cost:{ingot:n},R:s.R,short:max(0,n-(d().res.ingot||0)),when:now?'now':'morning'});q.say=[['MARCUS',QUOTE[(S.n+ref.length*3+(+ref.slice(1)||0))%QUOTE.length](n,NUM[n]||''+n)]];
  q.say.push(['MARCUS',q.short?"You're short, bro. Your little guys bring the metal, then we roll.":now?"We're basically there. Don't look out the window.":'Nine thirty tomorrow. That is plumber for "in the morning".']);return q};
 function book(q){if(!q.ok||S.job)return false;const n=q.cost.ingot,paid=(d().res.ingot||0)>=n&&G.save.pay({ingot:n}),id=S.nid++,h=G.sky.hour,late=h>=17,gag=(max(0,S.gag|0)+1+floor(Math.random()*6))%8;S.gag=gag;S.job={id,a:q.from,b:q.ref,n,gag,day:G.sky.day+(late?1:0),h:hourOk(h)?0:9.5,st:{}};if(q.R){q.R.key='';q.R.safe=-1;routes.set(id,q.R);const p=port(q.from),t=port(q.ref);q.R.key=[p.px,p.pz,t.px,t.pz].map(v=>v.toFixed(2)).join();q.R.safe=A.ground}site(paid);moved=dirty=true;A.stamp++;G.save.write();return true}
 /* a hole beside the line, in the open: that is where the pegs and the clock are */
 function hole(R){let b=null,bs=-1e9;for(let s=min(1.2,R.len*.3);s<=R.len-min(.8,R.len*.2)+.01;s+=.5){const o=R.at(s),r=[1.5,1,.6,.3].find(r=>W.free(o[0],o[2],r))||0,q=r*3-abs(s/R.len-.55)*3-(o[4]?4:0);if(q>bs){bs=q;b=[o[0],o[2],o[3],s]}}return b||[R.P[0][0],R.P[0][1],0,0]}
 function site(paid){const j=S.job,R=route(j.id,j.a,j.b);if(!R)return;const h=j.hole=hole(R),ref='p'+j.id;j.st=j.st||{};G.works.add({ref,name:'PIPE FOR '+nameOf(j.b),k:'pipe',x:h[0],z:h[1],yaw:h[2],f:[1.15,1.15],h:1.15,/* the pallet stands beside the line, not on it */pal:[[1.3,1.35],[-1.3,1.35],[1.3,-1.35],[-1.3,-1.35]].find(([a,b])=>W.free(h[0]+a*cos(h[2])+b*sin(h[2]),h[1]-a*sin(h[2])+b*cos(h[2]),.5)),need:{ingot:j.n},sec:SEC,paid:!!paid,st:j.st,crew:'flow',look:()=>null,front:new THREE.Vector3(h[0]+cos(h[2])*.9,HT(h[0],h[1]),h[1]-sin(h[2])*.9),done:quiet=>done(quiet),undo(){S.job=null;routes.delete(j.id);change();pros.stop()}})}
 function done(quiet){const j=S.job;if(!j)return;S.job=null;S.n++;S.pipes.push([j.id,j.a,j.b]);if(!there(j.b))tidy();moved=true;dirty=false;flood();look.build();pros.finished(j,quiet)}
 Object.defineProperty(A,'job',{get:()=>{const j=S.job;if(!j)return null;const c=G.works.of('p'+j.id),lack=!!c&&Object.keys(c.need).length>0;return{ref:j.b,id:j.id,name:nameOf(j.b),from:j.a,site:'p'+j.id,state:lack?'metal':pros.state==='here'||pros.state==='coming'?pros.state:pros.due()?'coming':'later'}}});
 /* ---- talking about it ---- */
 let busy=false;const box=async f=>{if(busy)return false;busy=true;try{return await f()}finally{busy=false}};
 A.shop=()=>thePump()?refs().filter(A.can).map(ref=>({ref,name:nameOf(ref),gain:GOOD[kindOf(ref)]||''})).sort((a,b)=>{const m=G.player.pos,A1=middle(a.ref),B1=middle(b.ref);return hypot(A1[0]-m.x,A1[1]-m.z)-hypot(B1[0]-m.x,B1[1]-m.z)}):[];
 A.call=(ref,o={})=>{const q=A.quote(ref);if(o.phone)return q.ok&&book(q)?q:Object.assign(q,{ok:false});return box(async()=>{if(q.ok){const t='MARCUS: FLOW PROS. '+(S.n%2?'What did you do.':'What is it.'),k=await G.ui.choice(t,['Water for '+(ref==='stand'?'':'the ')+q.name+' ('+q.cost.ingot+(q.cost.ingot===1?' ingot)':' ingots)'),'Wrong number']);if(k!==0)return false;if(!A.can(ref)||!book(q))return false}await G.ui.say('MARCUS',q.say.map(l=>l[1]));return q.ok})};
 A.offer=ref=>known()&&A.can(ref)&&!S.job?anyPump()?thePump()?['Call Flow Pros: '+GOOD[kindOf(ref)],()=>A.call(ref)]:null:['Call Flow Pros',()=>A.ask()]:null;
 /* one by the well, wherever there is room for it: Marcus knows the place */
 A.pump=()=>{const q=Y.def(27);if(anyPump())return false;let at=null;for(let i=0;i<90&&!at;i++){const r=i?.35*Math.sqrt(i)*1.5:0,a=i*2.4,x=WELL[0]+sin(a)*r,z=WELL[1]+cos(a)*r,yaw=Math.atan2(-6-x,-27-z);if(hypot(x+13.3,z+29.2)<2.2||hypot(x+9.1,z+25.7)<2.1)continue;if(!Y.why(27,x,z,yaw,-1))at=[x,z,yaw]}if(!at)return false;const how=Y.what(27);if(how!=='site')Y.pay(27);const id=Y.put(27,at[0],at[1],at[2],0,{sure:1,free:1,hold:1}),t=Y.at(id);Y.build(t,how!=='site');Y.settle();G.save.write();return{id,x:at[0],z:at[1],paid:how!=='site'}};
 const page=(L,from)=>box(async()=>{const q=L.slice(from,from+4),more=L.length>from+4,k=await G.ui.choice('MARCUS: FLOW PROS. What is it.',[...q.map(o=>o.name+': '+o.gain),...(more?['Something else']:[]),'Wrong number']);return k<q.length?q[k]:more&&k===q.length?'more':null});
 A.ask=async()=>{if(!anyPump()){const c=Y.def(27).cost,k=await box(()=>G.ui.choice("MARCUS: You want water? You want a PUMP, bro. By the well. I know the spot. I've been standing on it.",['A pump: 10 wood, 4 stone, 2 ingots','Not now']));if(k!==0)return false;const r=A.pump();await G.ui.say('MARCUS',[r?r.paid?"String's up. Your guys build it, I'll allow it.":"String's up. Your guys fetch what's missing. I supervise.":"There's stuff on my spot, bro. Clear me a spot by the well."]);return!!r}
  if(!thePump()){await box(()=>G.ui.say('MARCUS',["Pump's not up yet. I can't lay pipe to a rumour."]));return false}if(S.job){await box(()=>G.ui.say('MARCUS',[NOPE.job]));return false}
  const L=A.shop();if(!L.length){await box(()=>G.ui.say('MARCUS',["Everything you own is wet, bro. I'm out of ideas. Build something."]));return false}let from=0;for(;;){const o=await page(L,from);if(o==='more'){from=from+4<L.length?from+4:0;continue}if(!o)return false;const q=A.quote(o.ref);if(q.ok)book(q);await box(()=>G.ui.say('MARCUS',q.say.map(l=>l[1])));return q.ok}};
 /* "I've got a job." when you talk to Marcus, in front of whatever else he has to say */
 let chat=0;const wants=()=>known()&&!S.job&&(!anyPump()||thePump()&&refs().some(A.can));
 A.talk=id=>{if(id!=='MARCUS'||chat>G.time||busy||!wants()||pros.state==='here'||G.story&&G.story.busy)return false;return(async()=>{const k=await G.ui.choice('MARCUS: '+(S.n?'Bro. Something leaking, or are you just happy to see me?':'Flow Pros, bro. We lay pipe. I say that a lot.'),["I've got a job.",'Just saying hi.'],{row:true});if(k===0)await A.ask();else if(k===1){chat=G.time+20;setTimeout(()=>{if(G.mode==='play'&&G.town)G.town.talk(id)},60)}return true})()};
 let hooked=null;const hook=()=>{const a=G.asks;if(!a||hooked===a)return;hooked=a;const t=a.talk;a.talk=id=>t(id)||A.talk(id)};
 /* ---- what it is worth ---- */
 const anyOf=k=>{for(const ref of wet)if(kindOf(ref)===k)return true;return false};let sum={pen:0,barn:0,stand:0,sp:[]};
 const reckon=()=>{sum={pen:anyOf('pen'),barn:anyOf('barn'),stand:wet.has('stand'),sp:Y.things.filter(t=>t.def.k==='sprinkler'&&wet.has('y'+t.id)).map(t=>[t.x,t.z])}};
 A.sprinkled=(x,z)=>sum.sp.some(p=>hypot(p[0]-x,p[1]-z)<5)?1.1:1;A.gain=b=>MAKES[b.k]?(wet.has('b'+b.id)?1.25:1)*(b.k==='plot'?A.sprinkled(b.x,b.z):1):1;A.soil=()=>sum.pen?1.25:1;A.teach=()=>sum.barn?1.25:1;A.meal=()=>sum.stand?1.35:1;
 /* one ore in twelve stones, from every quarry that is washed: the only ore at home */
 function wash(sec){for(const r of H.list){const b=r.b;if(b.k!=='quarry'||r.con||r.full||!wet.has('b'+b.id))continue;const q=(H.jobs||[]).find(o=>o.building===false&&H.list[o.i]===r);if(!q)continue;b.ore=(b.ore||0)+q.rate*sec/12;while(b.ore>=1){if(H.pile&&!H.pile.add('ore',1)){b.ore=1;break}b.ore-=1;look.nugget&&look.nugget(r)}}}
 A.pass=(sec,o)=>{wash(sec);if(S.job&&o&&o.away)G.works.go('p'+S.job.id,true)};
 G.on('slept',()=>{if(!anyOf('cottage')||S.box.bath===G.sky.day)return;S.box.bath=G.sky.day;G.save.give('heart',1);G.ui.toast('You had a bath. Everybody noticed. A heart.',{icon:'heart'})/* ours */});
 /* two petals in the little fountain each morning, six at most. Nobody asks */
 G.on('day',()=>{for(const t of Y.things)if(t.def.k==='fountain'&&wet.has('y'+t.id)){const f=S.box.f||(S.box.f={});f[t.id]=min(6,(f[t.id]||0)+2)}});
 /* ---- the leak: every third to fifth morning, one, where nobody walks. It takes nothing and is gone by evening ---- */
 function leakDay(){const day=G.sky.day,h=G.sky.hour;let l=S.leak;if(!S.pipes.length)return;if(!l||typeof l.next!=='number'||l.next>day+5)l=S.leak={day:0,next:day+3+(day*7+S.nid)%3,ref:null};if(l.ref&&(l.day!==day||h>=20||l.off||!pipeTo(l.ref))){stopLeak()}
  if(!l.ref&&day>=l.next&&h>=7&&h<17&&!S.job){const L=S.pipes.filter(p=>has(p[2])&&routes.get(p[0]));if(!L.length)return;const p=L[(day*5+S.n)%L.length],R=routes.get(p[0]);let k=-1,bs=-1;for(let s=1;s<R.len-.8;s+=.5){const o=R.at(s);if(o[4]||!W.free(o[0],o[2],.5))continue;const q=min(6,hypot(o[0],o[2]+22))+min(5,...H.list.map(r=>hypot(r.front.x-o[0],r.front.z-o[2])));if(q>bs){bs=q;k=s}}if(k<0){l.next=day+1;return}Object.assign(l,{day,ref:p[2],k:+k.toFixed(1),off:0,next:day+3+(day*7+S.n*5)%11%3});G.emit('leak',{ref:l.ref,on:true})}}
 const stopLeak=()=>{const l=S.leak,ref=l&&l.ref;if(!ref)return;l.ref=null;l.off=0;G.emit('leak',{ref,on:false})};A.kick=()=>{const l=A.leak;if(!l)return false;stopLeak();pros.kicked(l);return true};
 Object.defineProperty(A,'leak',{get:()=>{const l=S.leak;if(!l||!l.ref)return null;const p=pipeTo(l.ref),R=p&&routes.get(p[0]);if(!R)return null;const o=R.at(l.k);return{ref:l.ref,x:o[0],y:o[1],z:o[2],yaw:o[3],day:l.day}}});
 /* ---- USE on the yard's own ---- */
 const look=A.look=createLook(G,H,A,{kindOf,bOf,yOf,middle}),pros=A.pros=createPros(G,H,A,look),picker=A.picker=createPick(G,H,A);
 const will=(n,f)=>{const q=Y.def(n);q.will=[q.will[0],f,q.will[2]]};
 will(27,async t=>{const L=[];if(!S.job&&refs().some(A.can))L.push(['Lay a pipe',()=>picker.open()]);L.push(['Hit it',()=>pros.hit(t)],['Leave',null]);const k=await G.ui.choice('THE PUMP: '+(S.job?'One hole at a time.':S.pipes.length?'It pumps. '+S.pipes.length+(S.pipes.length===1?' pipe hangs':' pipes hang')+' on it.':'It pumps. Nothing hangs on it yet.'),L.map(q=>q[0]));if(L[k]&&L[k][1])L[k][1]()});
 will(32,t=>{const f=S.box.f||{},n=f[t.id]||0;if(n>0){f[t.id]=0;G.save.give('petal',n);look.splashAt(t.x,Y.floor(t)+.45,t.z,14);G.audio.play('collect',{pos:G.player.pos});G.ui.toast(n+' petals in the bowl. Do not think about how he does it.',{icon:'petal'})}else G.ui.toast(has('y'+t.id)?'He is still going. You have to respect it.':'Dry. He is trying.',{icon:'petal'})});
 will(33,t=>pros.wash(t,has('y'+t.id)));will(34,t=>pros.soak(t,has('y'+t.id)));will(115,t=>pros.knock(t));for(const n of[28,33,34,115])Y.def(n).doing=(a,t,u,dt)=>look.doing(a,t,u,dt,has('y'+t.id));
 for(const n of[27,28,32,33,34,115])Y.def(n).live=(t,dt)=>look.live(t,dt,has('y'+t.id));
 {const w=Y.why;/* one pump is enough trouble */Y.why=(n,x,z,yaw,id)=>n===27&&Y.things.some(t=>t.n===27&&t.id!==id)?'One pump. It is trouble enough':w(n,x,z,yaw,id)}
 /* ---- time ---- */
 function look_(){moved=false;tidy();survey();moved=false;look.build()}
 const sigOf=()=>H.list.map(r=>[r.b.id,r.b.k,r.b.lv,r.b.x,r.b.z,r.b.yaw,r.con&&!r.con.up?1:0].join()).join(';')+'|'+Y.stamp+'|'+Y.things.reduce((a,t)=>a+(t.site?1:0),0);
 for(const e of['built','yard','siteDone'])G.on(e,()=>{T=0});
 function load(){pros.stop(true);look.reset();const o=d().water,num=v=>typeof v==='number'&&isFinite(v);S=Object.assign(fresh(),o&&typeof o==='object'?o:{});if(!Array.isArray(S.pipes))S.pipes=[];if(!S.box||typeof S.box!=='object')S.box={};const got=new Set();S.pipes=S.pipes.filter(p=>Array.isArray(p)&&num(p[0])&&typeof p[1]==='string'&&typeof p[2]==='string'&&p[1]!==p[2]&&!got.has(p[2])&&got.add(p[2]));S.nid=max(+S.nid||1,1,...S.pipes.map(p=>p[0]+1),S.job?S.job.id+1:1);if(S.job&&(!num(S.job.id)||typeof S.job.b!=='string'||got.has(S.job.b)))S.job=null;d().water=S;routes.clear();ports.clear();wet=new Set();was='';T=0;moved=true;tidy();survey();flood(true);dirty=false;reckon();if(S.job)site(!1);look.build();moved=false;was=sigOf()}
 G.on('loaded',load);G.on('newgame',load);
 G.on('saving',D=>{if(!S.pipes.length&&!S.job&&!S.n)delete D.water;else D.water=S});
 A.update=dt=>{if(G.mode==='title')return;hook();if((T-=dt)<=0&&!Y.busy){T=.5;const s=sigOf();if(s!==was){was=s;dirty=moved=true}if(moved)look_();if(dirty){dirty=false;flood();look.build()}reckon();leakDay()}
  if(sett>0&&!Y.busy&&(sett-=dt)<=0)Y.settle();wT+=dt;if(wT>1){wash(wT);wT=0}pros.update(dt);look.update(dt);picker.update(dt)};let wT=0;
 A.reload=load;return A}
