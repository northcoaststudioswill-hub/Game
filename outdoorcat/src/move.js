/* =====================================================================
   OUTDOOR CAT — HOW A CAT GETS ABOUT
   FEEL     The cat speeds up and settles quickly rather than starting and
            stopping dead: a short run-up, a short slide to a stop, quick
            turns. Analog sticks walk slow when pushed a little.
   OVER     Walk into a fence (or anything low and hoppable) and the cat hops
            straight over it, if there is room to land. No button.
   ALONG    Up on a fence (POUNCE at it), the stick walks the cat along the
            top, round corners onto the next run; push off to one side, or
            POUNCE, to hop down that side. A car roof or a dumpster lid is a
            small deck to walk about on; walk off an edge to hop down.
   FOR NEW THINGS  Everything above runs through TRAV:
            TRAV.perches  functions (M,c) -> places to jump up to near the
                          cat: {x,y,h,perch, surf:{line:[a,b]}|{rect:[x0,y0,x1,y1]}}
            TRAV.vault    functions (solid) -> true if a cat hops over it
                          (or mark a solid .vault / .noVault)
            TRAV.onVault, TRAV.onPerch  hooks run when it happens
            so a new climbable thing (a shed roof, a wall, a tree house
            ladder) is one line in its own file.
   Louie (a dog) does none of the hopping and climbing.
   ===================================================================== */
'use strict';
const TRAV={perches:[],vault:[],onVault:[],onPerch:[]};
const isDog=c=>!!(c&&c.look&&c.look.louie);
/* ---------------- what can be hopped over ---------------- */
TRAV.vault.push(s=>!!s.fence);                                  /* fences (back yards, the King's yard, ...) */
TRAV.vault.push(s=>!!s.low&&!s.car&&s.w<=40&&s.h<=40&&!s.noLowVault);   /* small low things: a bed of flowers, a log, a bench */
const canVault=s=>!s.noVault&&(s.vault||TRAV.vault.some(f=>f(s)));
/* ---------------- places to jump up to ---------------- */
/* the stores' awnings and roofs (src/stores.js) */
TRAV.perches.push((M,c)=>M.stores&&typeof storePerches==='function'?storePerches(M,c):[]);
TRAV.perches.push((M,c)=>{const L=[];for(const r of M.cars||[]){if(Math.abs(r.x+r.w/2-c.x)>60||Math.abs(r.y+r.h/2-c.y)>60)continue;L.push({x:clamp(c.x,r.x+5,r.x+r.w-5),y:clamp(c.y,r.y+5,r.y+r.h-5),h:PERCH_H.car,perch:'car',surf:{rect:[r.x+4,r.y+4,r.x+r.w-4,r.y+r.h-4]},reach:16})}return L});
TRAV.perches.push((M,c)=>{const L=[];for(const p of M.dumps||[]){if(Math.abs(p[0]-c.x)>60||Math.abs(p[1]-c.y)>60)continue;L.push({x:clamp(c.x,p[0]-16,p[0]+16),y:clamp(c.y,p[1]-6,p[1]+6),h:PERCH_H.dump,perch:'dump',surf:{rect:[p[0]-16,p[1]-7,p[0]+16,p[1]+7]},reach:18})}return L});
TRAV.perches.push((M,c)=>{const L=[];for(const f of M.fences||[]){if(c.x<Math.min(f.x0,f.x1)-20||c.x>Math.max(f.x0,f.x1)+20||c.y<Math.min(f.y0,f.y1)-20||c.y>Math.max(f.y0,f.y1)+20)continue;
  L.push({x:clamp(c.x,Math.min(f.x0,f.x1),Math.max(f.x0,f.x1)),y:clamp(c.y,Math.min(f.y0,f.y1),Math.max(f.y0,f.y1)),h:f.ht||12,perch:'fence',surf:{line:[[f.x0,f.y0],[f.x1,f.y1]],f},reach:12})}return L});
/* the nearest place to jump up to, a little ahead of the cat */
perchNear=function(M,c){const fx=c.ax,fy=c.ay;let b=null,bd=1e9;
 for(const P of TRAV.perches)for(const p of P(M,c)){const dx=p.x-c.x,dy=p.y-c.y,l=Math.hypot(dx,dy);if(l>=(p.reach||14)||!(l<3||(dx*fx+dy*fy)/l>.3))continue;if(l<bd){bd=l;b=p}}return b};
(()=>{const ju=jumpUp;jumpUp=function(p){if(isDog(C))return;const r0=ju.apply(this,arguments);for(const f of TRAV.onPerch)f(p);return r0}})();
/* ---------------- moving: a run-up and a slide ---------------- */
const MOVE={acc:16,dec:20,turn:26,vaultPush:.12,vaultMax:22};
moveCat=function(M,dt,spd){if(C.vaultT>0){C.vaultT-=dt;C.mv=true;return}   /* in the air over something (its own clock, not the picture's) */
 const l=Math.hypot(IN.mx,IN.my),want=l>.12,mag=Math.min(1,l);const tx=want?IN.mx/l*spd*mag:0,ty=want?IN.my/l*spd*mag:0;
 C.vx=C.vx||0;C.vy=C.vy||0;
 /* turning hard: most of the speed comes round with you (a cat pivots), the rest bleeds off */
 const k=Math.min(1,dt*(want?(C.vx*tx+C.vy*ty<0?MOVE.turn:MOVE.acc):MOVE.dec));C.vx+=(tx-C.vx)*k;C.vy+=(ty-C.vy)*k;
 if(!want&&Math.hypot(C.vx,C.vy)<4){C.vx=0;C.vy=0}
 if(want){C.ax=IN.mx/l;C.ay=IN.my/l}
 const x0=C.x,y0=C.y;C.x+=C.vx*dt;C.y+=C.vy*dt;mapCollide(M,C,5,state==='raid'&&C.sneak);
 /* what the wall took away, the cat does not keep pushing into */
 if(dt>0){const ax=(C.x-x0)/dt,ay=(C.y-y0)/dt;if(Math.abs(ax)<Math.abs(C.vx)*.5)C.vx=ax;if(Math.abs(ay)<Math.abs(C.vy)*.5)C.vy=ay}
 C.mv=want||Math.hypot(C.vx,C.vy)>10;
 /* pushing into something hoppable: over it */
 if(want&&state==='raid'&&RUN&&!RUN.inside&&!C.up&&!C.down&&!isDog(C)&&!C.mouth&&!C.sneak){const moved=Math.hypot(C.x-x0,C.y-y0),meant=spd*mag*dt;
  if(moved<meant*.35){C.pushT=(C.pushT||0)+dt;if(C.pushT>=MOVE.vaultPush){C.pushT=0;tryVault(M,C.ax,C.ay)}}else C.pushT=0}else C.pushT=0};
function tryVault(M,dx,dy){/* what is right in front, and is it hoppable */
 const L=solidsNear(M,C.x+dx*10-8,C.y+dy*10-8,C.x+dx*10+8,C.y+dy*10+8);let hit=null;
 for(let t=3;t<=12&&!hit;t+=1.5){const x=C.x+dx*t,y=C.y+dy*t;for(const s of L)if(x>s.x-1&&x<s.x+s.w+1&&y>s.y-1&&y<s.y+s.h+1){hit=s;break}}
 if(!hit||!canVault(hit))return false;
 /* the other side: first open spot past it (not too far) */
 const thick=Math.abs(dx)>Math.abs(dy)?hit.w:hit.h;for(let t=Math.max(10,thick+8);t<=Math.max(10,thick+8)+MOVE.vaultMax;t+=3){const x=C.x+dx*t,y=C.y+dy*t;
  if(x<6||y<6||x>M.w-6||y>M.h-6)return false;if(mapBlocked(M,x,y,5))continue;
  const hgt=hit.fence?(nearFence(M,hit)||12):6;const dur=.22+Math.min(.16,t/200);C.jA={x0:C.x,y0:C.y,z0:0,t:0,d:dur,h:hgt+5,vault:1};C.vaultT=dur;C.x=x;C.y=y;C.vx=dx*60;C.vy=dy*60;C.inv=Math.max(C.inv||0,.2);RUN.search=null;
  snd(620,.06,1000,'triangle',.035);noise(.05,.1,2600);if(!SV.vaulted){SV.vaulted=1;say('OVER THE FENCE. A CAT JUST WALKS INTO ONE AND HOPS IT.',3.2,'#a8f080')}
  for(const f of TRAV.onVault)f(hit,x,y);return true}
 return false}
function nearFence(M,s){const f=(M.fences||[]).find(f=>Math.abs(Math.min(f.x0,f.x1)-s.x)<3.5&&Math.abs(Math.min(f.y0,f.y1)-s.y)<3.5);return f&&f.ht}
/* ---------------- up on top: walking along a fence, or about on a roof ---------------- */
(()=>{const rs=raidStep;raidStep=function(dt,W){if(C.up&&C.up.surf&&!C.down&&state==='raid'&&RUN&&!RUN.overT)surfWalk(dt);return rs.apply(this,arguments)}})();
function surfWalk(dt){const p=C.up,S=p.surf,l=Math.hypot(IN.mx,IN.my);if(l<.25||C.upT<.3){p.offT=0;return}const mx=IN.mx/l,my=IN.my/l,M=RUN.M,spd=catStats().spd*.55*Math.min(1,l);
 if(S.line){let[a,b]=S.line;const vx=b[0]-a[0],vy=b[1]-a[1],L=Math.hypot(vx,vy)||1,tx=vx/L,ty=vy/L,along=mx*tx+my*ty,side=-mx*ty+my*tx;
  /* mostly sideways: off that side (after a moment, so walking a corner does not drop you) */
  const atEnd=u0=>u0<2||u0>L-2,u0=((p.x-a[0])*tx+(p.y-a[1])*ty);
  if(Math.abs(side)>.8&&!(atEnd(u0)&&(M.fences||[]).some(f=>f!==S.f&&[[f.x0,f.y0],[f.x1,f.y1]].some(e=>Math.hypot(e[0]-p.x,e[1]-p.y)<4)&&(()=>{const e2=Math.hypot(f.x0-p.x,f.y0-p.y)<4?[f.x1,f.y1]:[f.x0,f.y0],ll=Math.hypot(e2[0]-p.x,e2[1]-p.y)||1;return(mx*(e2[0]-p.x)+my*(e2[1]-p.y))/ll>.3})()))){p.offT=(p.offT||0)+dt;if(p.offT>.18)hopDown(mx,my);return}
  p.offT=0;
  /* at a corner steering along the next run: onto it */
  if(Math.abs(side)>.8){let nx=null,bn=.3;for(const f of M.fences||[]){if(f===S.f)continue;const e0=Math.hypot(f.x0-p.x,f.y0-p.y)<4,e1=Math.hypot(f.x1-p.x,f.y1-p.y)<4;if(!e0&&!e1)continue;
    const far=e0?[f.x1,f.y1]:[f.x0,f.y0],ll=Math.hypot(far[0]-p.x,far[1]-p.y)||1,nd=(mx*(far[0]-p.x)+my*(far[1]-p.y))/ll;if(nd>bn){bn=nd;nx=f}}if(nx){p.surf={line:[[nx.x0,nx.y0],[nx.x1,nx.y1]],f:nx};p.h=nx.ht||p.h;[a,b]=p.surf.line;return}}
  let x=p.x+tx*along*spd*dt,y=p.y+ty*along*spd*dt,u=((x-a[0])*tx+(y-a[1])*ty);
  /* the end of this run: onto the next one that starts here, or off the end */
  if(u<0||u>L){const end=u<0?a:b;let next=null,bn=-2;for(const f of M.fences||[]){if(f===S.f)continue;const e0=Math.hypot(f.x0-end[0],f.y0-end[1])<4,e1=Math.hypot(f.x1-end[0],f.y1-end[1])<4;if(!e0&&!e1)continue;const far=e0?[f.x1,f.y1]:[f.x0,f.y0],ll=Math.hypot(far[0]-end[0],far[1]-end[1])||1,nd=(mx*(far[0]-end[0])+my*(far[1]-end[1]))/ll;if(nd>bn){bn=nd;next=f}}
   if(next){/* round the corner only when steering along the next run; until then, wait at the corner */
    const far=Math.hypot(next.x0-end[0],next.y0-end[1])<4?[next.x1,next.y1]:[next.x0,next.y0],nl=Math.hypot(far[0]-end[0],far[1]-end[1])||1,nd=(mx*(far[0]-end[0])+my*(far[1]-end[1]))/nl;
    if(nd>.3){p.surf={line:[[next.x0,next.y0],[next.x1,next.y1]],f:next};p.h=next.ht||p.h}x=end[0];y=end[1]}else{hopDown(mx,my);return}}
  p.x=x;p.y=y;C.x=x;C.y=y;C.ax=mx;C.ay=my;C.walkTop=.2}
 else if(S.rect){const[x0,y0,x1,y1]=S.rect;let x=p.x+mx*spd*dt,y=p.y+my*spd*dt;
  if(x<x0||x>x1||y<y0||y>y1){p.offT=(p.offT||0)+dt;if(p.offT>.12){hopDown(mx,my);return}x=clamp(x,x0,x1);y=clamp(y,y0,y1)}else p.offT=0;
  p.x=x;p.y=y;C.x=x;C.y=y;C.ax=mx;C.ay=my;C.walkTop=.2}}
/* off a fence or a roof the way you are pushing: land on open ground, a step clear */
function hopDown(mx,my){const M=RUN.M,t=C.up;let gx=t.x+mx*12,gy=t.y+my*12;for(let d=12;d<=40;d+=4){const x=t.x+mx*d,y=t.y+my*d;if(!mapBlocked(M,x,y,5)){gx=x;gy=y;break}}
 C.jA={x0:t.x,y0:t.y,z0:C.z||0,t:0,d:.3,h:5};C.up=null;C.z=0;C.ax=mx;C.ay=my;C.x=gx;C.y=gy;C.vx=mx*50;C.vy=my*50;C.inv=Math.max(C.inv||0,.25);snd(380,.1,220,'triangle',.035)}
/* POUNCE on top hops down the way you face, clear of the fence (not back onto it) */
climbDown=(cd=>function(){if(C.up&&C.up.surf){const l=Math.hypot(IN.mx,IN.my),mx=l>.2?IN.mx/l:C.ax,my=l>.2?IN.my/l:C.ay;hopDown(mx,my);C.dashT=.12;return}return cd.apply(this,arguments)})(climbDown);
