/* G.small: the small lives of the valley. Birds and gulls that go up when somebody runs at them, frogs, crabs, the squirrel Louie has never caught, butterflies,
   moths round the lamps and the eight bugs of Will's 2D game. Nothing to catch, nothing to collect: they get out of the way.
   spook(pos,r)  everything within r of pos leaves (runners, dogs, a fight) · far  what is out there, for tests: [{k,id,x,y,z,st}] · fresh()  put everybody out again
   Bodies and their shader: small-geo.js. What each kind does: small-ways.js. */
import {THREE,clamp,rng} from '../core/kit.js';import {makeHerd,makeCards} from './small-geo.js';import {WAYS} from './small-ways.js';
/* kind, how many on a phone, on a computer, which company they keep */
const HERD=[['bird',7,10,'birds'],['gull',3,4,'gulls'],['gull',2,2,'soar'],['squirrel',1,1,'squirrel'],['frog',3,3,'frogs'],['crab',4,5,'crabs'],['fly',5,8,'flies'],['moth',4,6,'moths'],['luna',1,1,'luna'],['ladybug',3,4,'ladybugs'],['woolly',1,2,'woolly'],['mantis',1,1,'mantis'],['mayfly',5,7,'mayflies'],['hell',1,1,'hell'],['cicada',2,2,'cicadas'],['firefly',6,9,'fireflies']];
export function createSmall(G){
 const W=G.world,ph=G.phone,herd=makeHerd(HERD.map(h=>[h[0],ph?h[1]:h[2]])),cards=makeCards(ph?64:90),S=herd.S,N=herd.N,R=rng(77),V=new THREE.Vector3(),V2=new THREE.Vector3(),wp=new THREE.Vector3();G.scene.add(herd.mesh,cards.mesh);
 const A=herd.list.map((o,i)=>({k:o.k,id:i,on:false,x:0,y:0,z:0,yaw:0,s:1,pitch:0,roll:0,wa:0,leg:0,fold:0,hp:0,hy:0,tail:0,gl:0,sq:0,wr:0,st:'',t:0,u:0,d:1,ax:0,ay:0,az:0,bx:0,by:0,bz:0,arc:0,up:1,wait:0,hx:0,hz:0,f:null,sh:.12,gy:0,lamp:null,seed:R()*6.283,next:'',n:0}));
 const groups=[];{let c=0;for(const h of HERD){const n=ph?h[1]:h[2];groups.push({name:h[3],L:A.slice(c,c+=n),on:false,cd:R()*2,x:0,y:0,z:0,t:0,way:WAYS[h[3]],up:0,data:null})}}
 /* who is moving about near Will, and how fast */
 const thr=Array.from({length:14},()=>({x:0,y:0,z:0,v:0,will:false}));let nt=0,spx=0,spz=0,spr=0,spt=0,lx=0,ly=0,lz=0,pd=0,rx=1e9,rz=0;
 const add=(x,y,z,v,will)=>{if(nt<thr.length){const q=thr[nt++];q.x=x;q.y=y;q.z=z;q.v=v;q.will=!!will}};
 function threats(dt){nt=0;const P=G.player.pos,v=G.player.vel;add(P.x,P.y,P.z,v?Math.hypot(v.x,v.z):0,true);const L=G.town&&G.town.louie;if(L&&L.pos){const q=Math.hypot(L.pos.x-lx,L.pos.z-lz)/Math.max(dt,.001);lx=L.pos.x;lz=L.pos.z;if(Math.hypot(lx-P.x,lz-P.z)<30&&q<30)add(lx,L.pos.y,lz,q*.8)}
  const T=G.town&&G.town.npcs;if(T)for(const k in T){const n=T[k];if(n.v>1&&!n.hidden&&Math.abs(n.pos.x-P.x)+Math.abs(n.pos.z-P.z)<40)add(n.pos.x,n.pos.y,n.pos.z,n.v)}
  /* a sprout that comes down among them */const Z=G.sprouts&&G.sprouts.list;if(Z)for(let i=0;i<Z.length;i++){const s=Z[i];if(s.state==='fly'&&s.pos.y-W.heightAt(s.pos.x,s.pos.z)<1.6)add(s.pos.x,s.pos.y,s.pos.z,2.5)}
  const B=G.wild&&G.wild.list;if(B)for(let i=0;i<B.length;i++){const w=B[i];if((w.state==='flee'||w.state==='fight')&&Math.abs(w.pos.x-P.x)+Math.abs(w.pos.z-P.z)<34)add(w.pos.x,w.pos.y,w.pos.z,5)}}
 const cam=()=>G.camera;
 const C={G,W,R,V,phone:ph,groups,id:'MEADOW',hour:12,night:0,wet:0,dome:true,fight:false,fresh:0,px:0,pz:0,py:0,fx:0,fz:1,day:1,
  /* the first one that comes too close: walking within near, running within run */
  scare(a,near,run){for(let i=0;i<nt;i++){const q=thr[i],dx=a.x-q.x,dz=a.z-q.z,r=q.v>3.2?run:q.v>.4?near:near*.7;if(dx*dx+dz*dz<r*r&&Math.abs(q.y-a.y)<8)return q}if(spt>0&&Math.hypot(a.x-spx,a.z-spz)<spr){const q=thr[thr.length-1];q.x=spx;q.z=spz;q.y=a.y;q.v=5;return q}return null},
  dist:(x,z)=>Math.hypot(x-C.px,z-C.pz),
  unseen(x,y,z){V2.set(x,y,z).project(cam());return V2.z>1||Math.abs(V2.x)>1.3||Math.abs(V2.y)>1.35},
  /* may one be put here now without popping up in front of him? */
  sly:(x,y,z,far)=>C.fresh>0||C.dist(x,z)>far||C.unseen(x,y,z),
  /* somewhere in front of him; held upright the picture is narrow, so look closer to the middle */
  ahead(near,far,w,out){const a=Math.atan2(C.fx,C.fz)+(R()-.5)*w*Math.min(1,.3+.45*cam().aspect),d=near+R()*(far-near);out.x=C.px+Math.sin(a)*d;out.z=C.pz+Math.cos(a)*d;return out},
  dry:(x,z,r=.4)=>W.waterAt(x,z)===null&&W.free(x,z,r)&&!(G.world.dome&&G.world.dome.bars&&G.world.dome.bars(x,z)),
  ground:(x,z,y)=>W.groundAt(x,z,y),
  put(a,x,y,z){a.on=true;a.x=x;a.y=a.gy=y;a.z=z;a.pitch=a.roll=a.wa=a.leg=a.fold=a.hp=a.hy=a.tail=a.gl=a.sq=a.wr=0;a.t=R()*2;a.st='';a.next='';a.wait=0;dirty=true},
  off(a){if(a.on){a.on=false;dirty=true}},
  /* from here to b in d seconds. arc: how high the middle lifts; next: what it does when it is there */
  go(a,x,y,z,d,arc,next,up=1){a.ax=a.x;a.ay=a.y;a.az=a.z;a.bx=x;a.by=y;a.bz=z;a.d=Math.max(.05,d);a.u=0;a.arc=arc;a.next=next;a.up=up;a.st='go'},
  /* one step of that. true when it has arrived */
  move(a,dt,turn=9){a.u=Math.min(1,a.u+dt/a.d);const u=a.u,x=a.ax+(a.bx-a.ax)*u,z=a.az+(a.bz-a.az)*u;if(turn&&(a.bx!==a.ax||a.bz!==a.az)){let q=Math.atan2(a.bx-a.ax,a.bz-a.az)-a.yaw;q-=Math.round(q/6.28319)*6.28319;a.yaw+=q*(1-Math.exp(-turn*dt))}a.x=x;a.z=z;a.y=a.ay+(a.by-a.ay)*(a.up===1?u:Math.pow(u,a.up))+a.arc*4*u*(1-u);if(u>=1){a.st=a.next;a.t=0;return true}return false},
  /* a way out that is not through a wall or a trunk */
  way(a,fx,fz){const b=Math.atan2(a.x-fx,a.z-fz)+(R()-.5)*.7;for(let i=0;i<8;i++){const q=b+(i+1>>1)*(i&1?.45:-.45),s=Math.sin(q),c=Math.cos(q);if(W.free(a.x+s*2,a.z+c*2,.35)&&W.free(a.x+s*4.5,a.z+c*4.5,.35)&&W.free(a.x+s*8,a.z+c*8,.3))return q}return b},
  /* up and gone */
  flee(a,q,dist,h,v,next='gone'){const x=a.x+Math.sin(q)*dist,z=a.z+Math.cos(q)*dist;let y=a.y+h;for(let i=1;i<4;i++)y=Math.max(y,W.heightAt(a.x+(x-a.x)*i/3,a.z+(z-a.z)*i/3)+h*.7);C.go(a,x,y,z,Math.hypot(dist,h)/v,0,next,.8)},
  sound(n,a,vol,rate){if(G.audio&&G.audio.play){wp.set(a.x,a.y,a.z);G.audio.play(n,{pos:wp,vol,rate})}},
  burst(k,a,o){if(G.fx&&G.fx.burst){wp.set(a.x,a.y+.05,a.z);G.fx.burst(k,wp,o)}},ring(a,o){if(G.fx&&G.fx.ring){wp.set(a.x,a.y+.05,a.z);G.fx.ring(wp,o)}},
  turn(a,to,k,dt){let q=to-a.yaw;q-=Math.round(q/6.28319)*6.28319;a.yaw+=q*(1-Math.exp(-k*dt));return q}};
 let dirty=true,turn=0,tick=0,hush=3;const drops=Array.from({length:ph?24:36},()=>({x:0,y:-999,z:0,t:R(),r:.2}));
 function clear(){for(const g of groups){g.on=false;g.cd=0;g.up=0;for(const a of g.L)a.on=false}dirty=true;C.fresh=1.1;turn=0;tick=0;hush=3}
 function look(){const s=G.sky,p=G.player.pos;C.id=W.regionAt(p.x,p.z).id;C.hour=s.hour;C.day=s.day;C.night=s.night||0;C.wet=s.wet||0;C.dome=!!s.dome;C.fight=!!(G.battle&&(G.battle.active||G.battle.guardian));C.flat=s.weather==='snow'}
 /* one company at a time looks for a place to be */
 function gather(g){if(g.on||g.cd>0||C.fight||!g.way.ok(C,g))return;if(g.way.find(C,g)){g.on=true;g.up=0;g.t=0}else g.cd=C.fresh>0?0:.5+R()*.8}
 function drop(dt){const on=C.wet>.12&&!C.flat;if(!on&&C.wet<.05){return}for(let i=0;i<drops.length;i++){const d=drops[i];d.t+=dt*1.9;if(d.t>=1){if(!on||i>drops.length*Math.min(1,C.wet*1.2)){d.t=1;continue}d.t=0;const a=R()*6.283,q=1+Math.sqrt(R())*7;d.x=C.px+C.fx*2+Math.sin(a)*q;d.z=C.pz+C.fz*2+Math.cos(a)*q;const w=W.waterAt(d.x,d.z);d.y=(w!==null?w:W.groundAt(d.x,d.z,C.py+1))+.035;d.r=.16+R()*.2}if(d.t<1&&d.y>-900)cards.put(d.x,d.y,d.z,d.r,1,d.t)}}
 const L={kinds:groups.map(g=>g.name),herd,cards,_:{A,groups,C,drops},get far(){return A.filter(a=>a.on).map(a=>({k:a.k,id:a.id,x:a.x,y:a.y,z:a.z,st:a.st,s:a.s}))},fresh:clear,
  /* the ground under a moving spook is asked for again and again, so it only lasts a moment */
  spook(p,r=7){if(!p)return;spx=p.x;spz=p.z;spr=r;spt=.25},
  update(dt){const P=G.player;if(!P||!G.sky)return;if(G.mode==='title'||G.q.low){if(herd.mesh.visible||cards.mesh.visible){for(const g of groups){g.on=false;for(const a of g.L)a.on=false}herd.show(()=>false);cards.begin();cards.end()}rx=1e9;return}if(G.mode==='menu')return;
   const p=P.pos;if(Math.hypot(p.x-rx,p.z-rz)>24){clear()}rx=p.x;rz=p.z;C.px=p.x;C.py=p.y;C.pz=p.z;cam().getWorldDirection(V);const l=Math.hypot(V.x,V.z)||1;C.fx=V.x/l;C.fz=V.z/l;
   /* the sky needs a frame or two to know the new hour */if(hush>0){hush--;tick=0;return}if((tick-=dt)<=0){tick=.3;look()}threats(dt);spt-=dt;C.fresh-=dt;const m=G.time;
   for(let i=0;i<(C.fresh>0?2:1);i++){turn=(turn+1)%groups.length;for(let k=0;k<(C.fresh>0?4:1);k++)gather(groups[turn])}
   cards.begin();
   for(const g of groups){if(!g.on){g.cd-=dt;continue}g.t+=dt;const y=g.way;let n=0;if(y.group)y.group(C,g,dt,m);for(let i=0;i<g.L.length;i++){const a=g.L[i];if(!a.on)continue;if(a.st==='gone'||C.dist(a.x,a.z)>(y.far||44)){C.off(a);continue}y.step(C,g,a,dt,m);if(a.on)n++}
    if(!n){g.on=false;g.cd=y.back?y.back[0]+R()*(y.back[1]-y.back[0]):8}}
   if(dirty){dirty=false;herd.show(i=>A[i].on)}
   if(herd.mesh.visible){for(let i=0;i<N;i++){const a=A[i];if(!a.on)continue;let o=i*4;S[o]=a.x;S[o+1]=a.y;S[o+2]=a.z;S[o+3]=a.yaw;o+=N*4;S[o]=a.s;S[o+1]=a.pitch;S[o+2]=a.roll;S[o+3]=a.wa;o+=N*4;S[o]=a.leg;S[o+1]=a.fold;S[o+2]=a.hp;S[o+3]=a.hy;o+=N*4;S[o]=a.tail;S[o+1]=a.gl;S[o+2]=a.sq;S[o+3]=a.wr;
     if(a.sh>0){const h=a.y-a.gy;if(h<5&&h>-.6)cards.put(a.x,a.gy+.03,a.z,a.sh*a.s*(1+h*.12),0,.5*(1-Math.max(0,h)/5)*(1-C.night*.4))}if(a.gl>.02&&a.k==='firefly')cards.put(a.x,a.y+.03*a.s,a.z,.1+.2*Math.min(1,a.gl),2,Math.min(1,a.gl*.55))}herd.tex.needsUpdate=true}
   drop(dt);cards.light.setScalar(clamp(1-C.night*.45,.4,1));cards.end()}};
 for(const e of['newgame','loaded','waited','slept','travel'])G.on(e,clear);G.on('battleStart',()=>L.spook(G.player.pos,16));G.on('guardianStart',()=>L.spook(G.player.pos,30));
 return L}
