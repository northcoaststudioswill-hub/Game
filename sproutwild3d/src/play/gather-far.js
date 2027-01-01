/* SENDING FROM AFAR, for gather.js: what Will looks at, whether the buddy can get there, and the mark it has on the glass.
     pick(was,best) -> node|null    the grown tree, rock or vein nearest the middle of the picture, up to LOOK metres off and in sight. was: the one it is now, which has a head start, so that nothing flickers
     reach(sp,pos,radius,n) -> bool    walked through in the mind, with the same legs the buddy has: round trunks and walls, through water (they swim), not up a cliff and not through the Iron Dome
     draw(list)    [{n,b,s,k}] k 'now' USE would send it there · 'go' it is on its way or at it · 'next' after that.   A round face on a pin: that is a BUDDY. A sprout is the arc and the sprout on the THROW button */
import {THREE,clamp,angDiff} from '../core/kit.js';import {TYPES,sp} from '../core/data.js';
export const LOOK=18,CONE=.17,STICKY=.34;
const KINDS={tree:1,rock:1,ore:1},{sin,cos,hypot,atan2,abs,max,min}=Math;
export function createFar(G,C){const P=G.player,F=G.flora,v=new THREE.Vector3(),top=[];
 const topOf=n=>n.big?n.kind==='tree'?4.6:3.6:n.kind==='tree'?2.9:1.25*(n.s||1)+.75;
 /* from his eyes: no hill and nothing as wide as a wall in between. A trunk or two do not count */
 function sight(n){const W=G.world,x=P.pos.x,z=P.pos.z,y=P.pos.y+1.6,dx=n.x-x,dz=n.z-z,d=hypot(dx,dz),to=n.y+1.5,end=d-n.r-.4;let solid=0;for(let s=.9;s<end;s+=.6){const k=s/d,X=x+dx*k,Z=z+dz*k;if(W.heightAt(X,Z)>y+(to-y)*k-.1)return false;if(W.free&&!W.free(X,Z,.05)){if(++solid>3)return false}else solid=max(0,solid-.5)}return!(W.dome&&W.dome.standing&&W.dome.side&&W.dome.inner(P.pos)!==W.dome.inner(n.pos))}
 function pick(was,ok){const c=G.camera,f=P.camYaw+Math.PI,cx=c.position.x,cz=c.position.z,px=P.pos.x,pz=P.pos.z,N=F.nodes;top.length=0;
  for(let i=0;i<N.length;i++){const n=N[i];if(!KINDS[n.kind]||!n.alive||n.hidden||n.young||n.home)continue;const dx=n.x-px,dz=n.z-pz;if(dx>24||dx<-24||dz>24||dz<-24)continue;const d=hypot(dx,dz)-n.r,mine=n===was;if(d>LOOK+(mine?2:0)||d<1.2||abs(n.y-P.pos.y)>14)continue;const ex=n.x-cx,ez=n.z-cz,D=hypot(ex,ez),a=max(0,abs(angDiff(f,atan2(ex,ez)))-Math.atan(min(n.r,1.2)/D));if(a>CONE*(mine?1.5:1)||!ok(n))continue;
   const s=a/CONE+d/LOOK*.6-(n.big?.35:0)-(mine?STICKY:0);if(top.length<5||s<top[top.length-1].q){n.q=s;top.push(n);top.sort((a,b)=>a.q-b.q);if(top.length>5)top.pop()}}
  for(const n of top){v.set(n.x,n.y+min(1.4,topOf(n)*.5),n.z).project(c);if(v.z<1&&abs(v.x)<.9&&abs(v.y)<.92&&sight(n))return n}return null}
 const body={pos:new THREE.Vector3(),radius:.5,side0:0};
 function reach(id,pos,radius,n){const W=G.world,D=W.dome,b=body,climbs=/CLIMB|GLIDE/.test((sp(id)||{}).bond),inn=D&&D.standing?D.inner(pos):null;if(inn!==null&&D.inner(n.pos)!==inn)return false;b.pos.copy(pos);b.radius=radius;b.side0=0;let best=1e9,lost=0,h=W.heightAt(pos.x,pos.z);
  for(let i=0;i<150;i++){const dx=n.x-b.pos.x,dz=n.z-b.pos.z,d=hypot(dx,dz),left=d-n.r-radius;if(left<.95)return true;if(left<best-.15){best=left;lost=0}else if(++lost>16)return false;C.steer(b,dx/d,dz/d);b.pos.x+=C.dx*.6;b.pos.z+=C.dz*.6;b.pos.y=h;C.collide(b.pos,radius*.7);if(inn!==null&&D.wall&&D.wall(b.pos.x,b.pos.z,h,radius*.6))return false;const q=W.heightAt(b.pos.x,b.pos.z);if(!climbs&&abs(q-h)>1.9)return false;h=q}return false}
 /* ---- the marks ---- */
 const M=[];let box=null;
 function make(){const ui=document.getElementById('ui');if(!ui)return null;if(!box){const st=document.createElement('style');st.textContent=`.gmk{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform;opacity:0;transition:opacity .14s;z-index:1}.gmk.on{opacity:1}
.gmk .f{position:absolute;left:-23px;bottom:13px;width:46px;height:46px;box-sizing:border-box;border-radius:50%;background:#f8f4e0;border:3px solid #14101e;box-shadow:inset 0 0 0 3px var(--c),0 3px 0 rgba(20,16,30,.4);display:grid;place-items:center;overflow:hidden}.gmk .f canvas{width:38px;height:38px}
.gmk .t{position:absolute;left:-8px;bottom:0;width:16px;height:16px}.gmk .a{position:absolute;left:50%;bottom:53px;transform:translateX(-50%);font:900 19px/15px ui-rounded,system-ui,sans-serif;letter-spacing:-1px;color:#ffe070;white-space:nowrap;-webkit-text-stroke:4px #14101e;paint-order:stroke fill}
.gmk.now.on .f{animation:gmk .28s cubic-bezier(.2,1.7,.5,1)}.gmk.go .a,.gmk.next .a{display:none}.gmk.go .in{transform:scale(.72)}.gmk.next .in{transform:scale(.55)}.gmk.next .f{background:#cfd6e2}.gmk.no .f{filter:grayscale(1) brightness(.75)}@keyframes gmk{from{transform:scale(.4)}}`;box=document.createElement('div');box.style.transition='opacity .2s';box.append(st);ui.prepend(box)}
  const e=document.createElement('div');e.className='gmk';e.innerHTML='<div class="in"><div class="a"></div><div class="f"></div><svg class="t" viewBox="0 0 16 16"><path d="M1.500 1 8 14 14.500 1Z" fill="#14101e"/></svg></div>';box.append(e);const m={e,a:e.querySelector('.a'),f:e.querySelector('.f'),n:null,sp:'',k:'',x:0,y:0,on:false,no:0,s:-1};M.push(m);return m}
 const hide=m=>{if(m.on){m.on=false;m.e.classList.remove('on')}m.n=null};
 function draw(list){const c=G.camera,W=innerWidth,H=innerHeight,show=G.mode==='play'&&!P.picture&&!C.active&&!(G.ui&&G.ui.talking);/* a big name on the screen: the marks let it be read */if(box){const o=G.ui&&G.ui.bannerOn?'0':'';if(box.style.opacity!==o)box.style.opacity=o}for(let i=0;i<Math.max(list.length,M.length);i++){const q=show&&list[i],m=M[i]||(q&&make());if(!m)continue;if(!q){hide(m);continue}
   v.set(q.n.x,q.n.y+topOf(q.n),q.n.z).project(c);if(v.z>1||abs(v.x)>1.05||v.y<-1){hide(m);continue}const x=clamp((v.x+1)/2*W,34,W-34),y=clamp((1-v.y)/2*H,H<W?104:150,H*.72);
   if(m.sp!==q.b.sp){m.sp=q.b.sp;const p=G.ui&&G.ui.photo&&G.ui.photo(q.b.sp,96);m.f.replaceChildren(...(p?[p]:[]));m.e.style.setProperty('--c',TYPES[sp(q.b.sp).t[0]].c)}if(m.s!==q.s){m.s=q.s;m.a.textContent=q.s?'>'.repeat(q.s):'?'}
   const k=q.k+(q.no?' no':'');if(m.k!==k||!m.on||m.n!==q.n){m.k=k;m.n=q.n;m.on=true;m.e.className='gmk '+k;void m.e.offsetWidth;m.e.classList.add('on')}const t='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';if(m.t!==t){m.t=t;m.e.style.transform=t}}}
 return{pick,reach,draw,sight,marks:M}}
