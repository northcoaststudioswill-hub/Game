/* Where to put the camera when somebody has something to say. Pure looking: nothing here moves the camera itself.
   createViews(G) -> {pair(a,b,{ha,hb,also:[{x,y,z,r,h}] others who stand about, far: metres to keep from them, fit: 0..1 how much of a sideways picture is free above the words, head to feet}), low(at,{h,r,sp}), side}. Each returns {pos,look,fov} for G.player.shot, or null when there is no clear place. */
import {THREE,clamp,angDiff} from '../core/kit.js';
/* tree tops as squashed balls: middle height, half height, half width */
const TOP={round:[5.2,2.1,2.9],tall:[6.2,3,1.7],blossom:[4.1,1.4,2.9],fruit:[3.3,1.2,2],oak:[7,2.6,4.7],pine:[6.4,3.6,2.3],twist:[6,1.6,3.8]},DEF=[5,2,2.4];
const V=()=>new THREE.Vector3(),tan=d=>Math.tan(d*Math.PI/360);
export function createViews(G){const t=V(),tops=[],low=[],bod=[];
 const H=(x,z)=>G.world.heightAt(x,z),tall=()=>innerWidth<innerHeight;
 /* leaves and low plants near a place, gathered once for a whole search */
 function gather(x,z,r){tops.length=low.length=0;const N=G.flora&&G.flora.nodes;if(!N)return;for(const o of N){if(!o.pos||o.alive===false)continue;const dx=o.pos.x-x,dz=o.pos.z-z;if(dx*dx+dz*dz>r*r)continue;if(o.kind==='tree')tops.push(o);else low.push(o)}}
 /* a buddy turns on the spot, so it needs its whole length all round: a stag is far bigger than a pup */
 const room=B=>{const i=G.creatures.info&&B.sp?G.creatures.info(B.sp):null;return Math.max(.5,i?i.wide*(B.height||1)*.95:B.radius||.5)};
 /* people and buddies who could stand in the way. Your buddy stands still while people talk */
 function bodies(x,z,r,skip){bod.length=0;const add=(p,q,h)=>{if(p&&Math.hypot(p.x-x,p.z-z)<r&&!(skip&&skip.includes(p)))bod.push({x:p.x,z:p.z,y:p.y||0,r:q,h})};add(G.player.pos,.45,1.8);const B=G.battle&&G.battle.buddy;if(B&&B.out)add(B.pos,room(B),B.height||1);if(G.town)for(const k in G.town.npcs||{}){const n=G.town.npcs[k];if(!n.hidden)add(n.pos,k==='LOUIE'?.45:.5,k==='LOUIE'?.9:1.9)}for(const w of G.wild&&G.wild.list||[])add(w.pos,(w.radius||.5)+.1,w.height||1)}
 const blocked=(x,y,z,r=.14)=>{t.set(x,y,z);G.world.collide(t,r);return Math.abs(t.x-x)+Math.abs(t.z-z)>.02};
 function inside(x,y,z,m=1){for(const o of tops){const T=TOP[o.shape]||DEF,s=o.s||1,w=T[2]*s*m,h=T[1]*s*m,dx=(x-o.pos.x)/w,dy=(y-o.pos.y-T[0]*s)/h,dz=(z-o.pos.z)/w;if(dx*dx+dy*dy+dz*dz<1)return true;if(y<o.pos.y+T[0]*s&&Math.hypot(x-o.pos.x,z-o.pos.z)<.45*s*m)return true}
  for(const o of low){const s=o.s||1,r=(o.kind==='bush'?1.05:o.kind==='reed'?.6:.95)*s*m,h=(o.kind==='bush'?1.25:o.kind==='reed'?1.6:1.1)*s;if(y<o.pos.y+h&&y>o.pos.y-.5&&(x-o.pos.x)**2+(z-o.pos.z)**2<r*r)return true}return false}
 /* nothing solid, no leaves, no hill and nobody between a and b. slack: how far short of b it stops asking about walls */
 function clear(a,b,slack=.9,who=true,rise=.12){const D=a.distanceTo(b),n=Math.max(2,Math.ceil(D/.25));for(let i=0;i<=n;i++){const k=i/n,x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k,z=a.z+(b.z-a.z)*k,left=D*(1-k);if(left>.5&&y<H(x,z)+rise)return false;if(left>slack){if(inside(x,y,z,.95)||blocked(x,y-.1,z))return false}
   if(who&&left>.35)for(const o of bod)if(y<o.y+o.h&&y>o.y-.3&&(x-o.x)**2+(z-o.z)**2<o.r*o.r)return false}return true}
 const ok=(p,room=.75)=>{const w=G.world.waterAt(p.x,p.z);if(p.y<H(p.x,p.z)+.5||w!==null&&p.y<w+.45)return false;return!blocked(p.x,p.y,p.z,.3)&&!inside(p.x,p.y,p.z,1.22)&&!bod.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<o.r+(o.m||room)&&p.y<o.y+o.h+.4)};
 /* stalls, porches and awnings are only drawn, not solid. A real look through the town's own pieces, for the few places that passed everything else */
 const seen=(a,b)=>{const T=G.town;return!(T&&T.blocks&&T.blocks(a,b))};
 /* the same for Sunkeep: the Lantern's great roots are only drawn, too */
 const ray=new THREE.Ray(),bx=new THREE.Box3(),hit=V(),ta=V(),tb=V(),tc=V();
 function drawn(a,b){const D=a.distanceTo(b)-.25,O=G.home;if(D<=0||!O||!O.lantern)return false;ray.origin.copy(a);ray.direction.subVectors(b,a).normalize();for(const Q of[O.lantern.place,O._keep]){const C=Q&&Q.cul&&Q.cul[0];if(!C||!C.cells)continue;const A=C.mesh.geometry.attributes.position;for(const c of C.cells){if(!bx.copy(c.box).containsPoint(a)){const q=ray.intersectBox(bx,hit);if(!q||q.distanceTo(a)>D)continue}
   for(const r of c.v)if(r[0]&1)for(let i=r[1];i<r[2];i+=3){ta.fromBufferAttribute(A,i);tb.fromBufferAttribute(A,i+1);tc.fromBufferAttribute(A,i+2);if(ray.intersectTriangle(ta,tb,tc,false,hit)&&hit.distanceTo(a)<D)return true}}}return false}
 /* two people talking, from the side, their faces above the words. a stands nearer the camera's shoulder: that is Will */
 function pair(a,b,{ha=1.55,hb=1.55,also,far=.75,fit=0}={}){const up=tall(),fov=up?44:36,asp=innerWidth/innerHeight,T=tan(fov),gx=b.x-a.x,gz=b.z-a.z,gap=Math.hypot(gx,gz);if(gap<.3||gap>6)return null;const back=Math.atan2(-gx,-gz),mx=a.x+gx*.52,mz=a.z+gz*.52,fa=(a.y||0)+ha*.92,fb=(b.y||0)+hb*.92,face=(fa+fb)/2,cam=G.camera.position,cs=angDiff(back,Math.atan2(cam.x-mx,cam.z-mz))<0?-1:1;
  gather(mx,mz,13);bodies(mx,mz,10,[a,b]);if(also)for(const o of also)bod.push({...o,m:far});if(up)fit=0;const A=V(),B=V(),P=V();A.set(a.x,fa,a.z);B.set(b.x,fb,b.z);
  /* the chin counts as well as the brow: someone small behind a counter wants a higher look */const A2=V(),B2=V();A2.set(a.x,(a.y||0)+ha*.7,a.z);B2.set(b.x,(b.y||0)+hb*.64,b.z);
  /* a view can be open on both faces and still have a porch post through somebody's shoulder, or straight down the middle. Count what is in it */
  const E=V(),sees=also?(p,q)=>seen(p,q)&&!drawn(p,q):seen,open=(x,y,z)=>{E.set(x,y,z);return clear(P,E,.6)&&sees(P,E)},rank=()=>{let n=0;const l=Math.hypot(P.x-mx,P.z-mz)||1,ux=(P.z-mz)/l,uz=-(P.x-mx)/l;
   for(const s of[-.27,.27]){for(const h of[.9,.66,.42])if(!open(b.x+ux*s,(b.y||0)+hb*h,b.z+uz*s))n+=h>.5?3:1;for(const h of[.88,.6])if(!open(a.x+ux*s,(a.y||0)+ha*h,a.z+uz*s))n+=2}
   for(const k of[.27,.42,.58,.73])if(!open(a.x+gx*k,face-.25,a.z+gz*k))n+=1.5;return n};let best=null,low=99,tried=0;
  for(const[q,hi]of[[1,0],[.82,0],[1,1],[.8,1.5]])for(const g of up?[.92,1.1,.75,1.35,1.7,.55]:[1.12,1.3,.92,1.55,1.85,.7,.5])for(const s of[cs,-cs]){const an=back+g*s,w=(gap*Math.sin(Math.min(g,1.57))/2+.5+Math.abs(fa-fb)*.1),d=clamp(Math.max(w/(T*asp),up?4:3.5+Math.abs(fa-fb)*.8,fit?(ha+.3)/(T*1.76*fit):0)*q,2.6,9);
    P.set(mx+Math.sin(an)*d,0,mz+Math.cos(an)*d);P.y=Math.max(face+.12+hi,H(P.x,P.z)+.75);if(P.y>face+d*.62||!ok(P)||!clear(P,A,.6)||!clear(P,B,.6)||!sees(P,B)||!sees(P,B2)||!sees(P,A)||hi<1&&!sees(P,A2))continue;
    const n=rank();if(n<low){low=n;const y=fit?(a.y||0)+ha+.2-.86*d*T:face-(up?.30:.36)*d*T;best={pos:P.clone(),look:new THREE.Vector3(mx,y,mz),fov,mess:n}}if(!n||++tried>=9)return low<9?best:null}
  /* more than half hidden is no picture: the follow camera does better */return low<9?best:null}
 /* one small buddy where it stands, from low down on your side of it, with the valley behind */
 function lowShot(p,{h=1,r=.5,w=r*1.2}={}){const up=tall(),fov=up?42:34,asp=innerWidth/innerHeight,T=tan(fov),W=G.player.pos,to=Math.atan2(W.x-p.x,W.z-p.z),far=Math.hypot(W.x-p.x,W.z-p.z),view=Math.max(h/(up?.31:.47),(w*2+.25)/((up?.84:.5)*asp)),d0=clamp(view/(2*T),2.3,13),cam=G.camera.position,cs=angDiff(to,Math.atan2(cam.x-p.x,cam.z-p.z))<0?-1:1;
  gather(p.x,p.z,d0+7);bodies(p.x,p.z,d0+4);const C=V(),B=V(),E=V(),P=V(),L=V();C.set(p.x,p.y+h*.55,p.z);B.set(p.x,p.y+h*.95,p.z);
  for(let pass=0;pass<2;pass++)for(const q of[1,.86])for(const g of[.5,.75,.3,1.05,1.4,1.8,2.3,2.8])for(const s of[cs,-cs]){const an=to+g*s,d=d0*q;P.set(p.x+Math.sin(an)*d,0,p.z+Math.cos(an)*d);const gy=H(P.x,P.z),w=G.world.waterAt(P.x,P.z);P.y=Math.max(p.y+Math.min(h*.62+.22,1.7),gy+.72,w===null?-99:w+.6);
    if(P.y>p.y+h*.6+d*.42||!ok(P)||!clear(P,C,r+.35,true,.2)||!clear(P,B,r+.35))continue;
    /* both flanks open too, so it is never half behind a trunk */
    const nx=Math.cos(an)*r*.9,nz=-Math.sin(an)*r*.9;E.set(C.x+nx,C.y,C.z+nz);if(!clear(P,E,r+.35))continue;E.set(C.x-nx,C.y,C.z-nz);if(!clear(P,E,r+.35))continue;
    if(!seen(P,C))continue;
    /* first choice: the way there is clear as well */
    if(!pass&&!clear(P,cam,.5,true,.05))continue;
    L.set(p.x,p.y+h*.5-(up?.13:.21)*d*T,p.z);return{pos:P.clone(),look:L.clone(),fov,d,yaw:an,to,far}}
  return null}
 return{pair,low:lowShot,clear,tall}}
