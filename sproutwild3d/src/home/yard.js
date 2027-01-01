/* G.yard: everything at Sunkeep that is only for looks, laughs and sitting on. docs/decor.md 1 and 2, docs/SUNKEEP.md 3.
   kinds [def] · def(n) · add(def) others bring theirs (yard-list.js says what is in one; make(bag,lod 0|1,c,e), parts:[{p,make(bag,c,e)}], tint:[colours] or none, live(t,dt) every frame while you are at home: draw.pose(t,part,{rx,ry,rz,dx,dy,dz,sx,sy,sz}) moves its parts; will:[label,'sit'|...|t=>{}]; use:[{who,at,yaw,do}] with a `do` of yard-use.js, or your own and doing(a,t,u,dt))
   things [{id,n,def,x,z,yaw,c,e,site}] · put(n,x,z,yaw,c,{free,quiet}) -> id or 0 · move(id,x,z,yaw) · tint(id,c) · take(id,{gone}) back to the shed · why(n,x,z,yaw,id) -> '' or what is wrong
   at(id) · near(x,z,r) · blocks(x,z,w,d) something solid of the yard lies under that much ground · open({n}) up to look at it from above, with one of n in hand · shut()
   weight max (120: what it all may weigh; a thing weighs its triangles / 200, at least 1; 40 in any circle of 10 m) · shed {n:count} · shop() order(list) due: yard-post.js · use: yard-use.js
   ref 'y'+id. Events: yard{id,n,on:'put'|'move'|'take'} · parcel{list}. Something dear is a site first (G.works), or somebody has to bring what is missing.
   Saved in save.d.yard {v:1,nid,t:[[id,n,x*100,z*100,yaw in degrees,c,site|0,e]],shed,due,got}. A kind this build does not know stays in the save and is not drawn. */
import {clamp} from '../core/kit.js';import {LIST,FAMS,MOREFAMS} from './yard-list.js';import {createDraw,MODEL} from './yard-draw.js';import {createMap,hit,box} from './yard-map.js';import {PAINT} from './yard-models-a.js';import {SAYS} from './yard-models-a.js';import {FACES,SUIT} from './yard-models-b.js';import {createUse} from './yard-use.js';import {createHands} from './yard-hands.js';import {createPost} from './yard-post.js';
export const MAX=120,DENSE=40;const num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
export function createYard(G,H){
 const W=G.world,d=()=>G.save.d,kinds=[],byN={},things=[],off=new Map(),later=[];let nid=1,odd=[],dirty=false,shed={},got={};
 /* a rug lies on the path and not in it */
 const onPath=t=>{let h=0;for(const o of things)if(o!==t&&o.def.flat&&o.n!==84&&!o.site&&o.def.h>h&&hit(box(t.def,t.x,t.z,t.yaw),box(o.def,o.x,o.z,o.yaw)))h=o.def.h;return h};
 const floor=t=>W.heightAt(t.x,t.z)+(t.def.flat?.006+(t.id%7)*.004+(t.n===84?onPath(t):0):0);
 const Y={key:'yard',kinds,things,stamp:0,max:MAX,fams:FAMS.map(f=>f.slice()),get shed(){return shed},get got(){return got},def:n=>byN[n]||null,floor};
 const D=createDraw(G,floor);Y.draw=D;const map=Y.map=createMap(G,Y);
 /* how many colours, and what they are called */
 const own={48:SAYS.map(()=>'#f4ead0'),80:['#9a4a34','#e8eef4','#3a6ac0','#f07820','#ffc93c','#c87a3c']},NONE=[1,3,4,5,7,25,39,52,60,64,66,67,69,72,74,79,101];
 Y.add=def=>{if(byN[def.n])return byN[def.n];const m=MODEL[def.n];def.tints=def.tint||m&&m.tint||own[def.n]||(NONE.includes(def.n)||def.make?['#ffffff']:PAINT);def.cost=def.cost||{};def.w=def.w||1;def.d=def.d||1;def.h=def.h||1;kinds.push(def);byN[def.n]=def;if(!Y.fams.some(f=>f[0]===def.fam))Y.fams.push([def.fam,MOREFAMS[def.fam]||def.fam]);if(odd.length)read();return def};
 for(const q of LIST)Y.add({...q});
 const T0={26:1,40:2,41:1,42:3,43:5,44:2,45:4,47:3,53:1,55:5,59:2,70:1,71:2,73:1,75:1,76:2};Y.first=n=>T0[n]||0;
 Y.weigh=n=>{const q=byN[n];return q?q.wt||(q.wt=Math.max(1,D.shape(q,0,0).tris/200)):0};
 Object.defineProperties(Y,{weight:{get:()=>things.reduce((a,t)=>a+Y.weigh(t.n),0)},busy:{get:()=>hands.on}});
 Y.at=id=>things.find(t=>t.id===+String(id).replace('y',''))||null;Y.near=(x,z,r)=>things.filter(t=>Math.hypot(t.x-x,t.z-z)<r);
 /* room for one more there? '' or why not */
 Y.full=(n,x,z,id)=>{const w=Y.weigh(n);let a=w,b=w;for(const t of things)if(t.id!==id){const q=Y.weigh(t.n);a+=q;if(Math.hypot(t.x-x,t.z-z)<10)b+=q}return a>Y.max?"Put something back first. The wheel's off":b>DENSE?'Too much in one heap. Spread it out':''};/* ours */
 let fresh=false;const lookNow=()=>{if(fresh)return;for(const f of off.values())f();off.clear();map.look();for(const t of things)solid(t);fresh=true};Y.look=()=>{fresh=false;lookNow()};
 Y.why=(n,x,z,yaw,id)=>{const q=byN[n];if(!q)return'Unknown';lookNow();return map.why(q,x,z,yaw,id)||Y.full(n,x,z,id)};
 function solid(t){const q=t.def.solid,f0=off.get(t.id);if(f0)f0();off.delete(t.id);if(!q||t.site)return;const c=Math.cos(t.yaw),s=Math.sin(t.yaw),y=W.heightAt(t.x,t.z),L=q.map(o=>{const x=t.x+o[0]*c+o[1]*s,z=t.z-o[0]*s+o[1]*c;return o.length>4?W.addBox({x,z,w:o[2],d:o[3],yaw:t.yaw,y0:y-2,y1:y+o[4]}):W.addCollider({x,z,r:o[2],top:y+o[3]})});off.set(t.id,()=>L.forEach(f=>f()))}
 /* no grass comes up through what lies or stands on it. The lawn is only made again when you are done */
 const cut=new Map();function mow(){if(!G.flora||!G.flora.clearArea)return;const want=new Set();for(const t of things){if(t.site||t.def.w*t.def.d<.7)continue;const n=t.def.w>t.def.d*1.6?2:1,r=n>1?t.def.d*.62:Math.min(t.def.w,t.def.d)*.52;for(let i=0;i<n;i++){const u=n>1?(i-.5)*(t.def.w-t.def.d*.7):0,k=[t.x+Math.cos(t.yaw)*u,t.z-Math.sin(t.yaw)*u,r].map(v=>v.toFixed(2)).join();want.add(k);if(!cut.has(k))cut.set(k,G.flora.clearArea(...k.split(',').map(Number)))}}for(const[k,f]of cut)if(!want.has(k)){f();cut.delete(k)}}
 Y.change=(t,on)=>{Y.stamp++;dirty=true;G.emit('yard',{id:t.id,n:t.n,on})};
 const make=(id,n,x,z,yaw,c,e=0)=>({id,n,def:byN[n],x,z,yaw,c:clamp(c|0,0,byN[n].tints.length-1),e:num(e,0),site:0});
 /* put it down. In your hands (yard-hands.js) it is loose; from anywhere else it is simply there after the next merge */
 Y.put=(n,x,z,yaw=0,c,o={})=>{const q=byN[n];if(!q)return 0;if(!o.sure&&Y.why(n,x,z,yaw))return 0;if(!o.free&&!pay(n))return 0;const t=make(nid++,n,x,z,yaw,c===undefined?Y.first(n):c);t.e=q.k==='topiary'?-(G.sky?G.sky.day:1):0;things.push(t);if(o.from)t.from=o.from;lookNow();solid(t);D.loose(t);Y.change(t,'put');if(!o.hold)settle();return t.id};
 Y.move=(id,x,z,yaw)=>{const t=Y.at(id);if(!t||t.site)return false;t.x=x;t.z=z;if(yaw!==undefined)t.yaw=yaw;solid(t);D.hide(t.id);D.loose(t);use.free(t.id);Y.change(t,'move');return true};
 Y.tint=(id,c)=>{const t=Y.at(id);if(!t)return;const n=t.def.tints.length;t.c=((c%n)+n)%n;D.hide(t.id);D.loose(t);Y.stamp++;dirty=true};
 /* gone: not into the shed (undo gives the money back instead) */
 Y.take=(id,o={})=>{const t=Y.at(id);if(!t)return false;const f=off.get(t.id);if(f)f();off.delete(t.id);use.free(t.id);if(t.site&&G.works&&G.works.of&&G.works.of('y'+t.id)&&!o.sited)G.works.back('y'+t.id);D.drop(t.id);D.hide(t.id);things.splice(things.indexOf(t),1);if(!o.gone&&!t.site)shed[t.n]=(shed[t.n]||0)+1;Y.change(t,'take');if(!o.hold)settle();return true};
 /* paying: from the shed, else from your pocket. false: neither. what(n): 'shed', 'pay' or 'site' */
 Y.what=n=>shed[n]>0?'shed':G.save.can(byN[n].cost)?'pay':'site';
 function pay(n){if(shed[n]>0){if(--shed[n]<=0)delete shed[n];return'shed'}return G.save.pay(byN[n].cost)?'pay':''}Y.pay=pay;
 Y.refund=(n,how)=>{if(how==='shed')shed[n]=(shed[n]||0)+1;else if(how==='pay')for(const k in byN[n].cost)G.save.give(k,byN[n].cost[k],true)};
 /* ---- a site: it is dear, or something is missing. works.js does the rest; without it the thing is simply there ---- */
 const DEAR=50;Y.dear=n=>(byN[n].cost.petal||0)>DEAR||!!byN[n].big;const secs=q=>q.sec||(q.big||(q.cost.petal||0)>DEAR?40:Math.round(clamp(4+(q.w*q.d*q.h),5,14)));
 Y.build=(t,paid,st)=>{const w=G.works,q=t.def;if(!w||!w.add){if(!paid)return false;return true}t.site=st||t.site||{};if(typeof t.site!=='object')t.site={};if(paid&&!st)t.site.paid=1;const f=off.get(t.id);if(f)f();off.delete(t.id);D.drop(t.id);D.hide(t.id);
  w.add({ref:'y'+t.id,name:q.name,k:q.k,x:t.x,z:t.z,yaw:t.yaw,f:[q.w,q.d],h:Math.max(.8,q.h),need:{...q.cost},sec:secs(q),paid:!!t.site.paid,st:t.site,done(){t.site=0;solid(t);D.loose(t);dirty=true;Y.stamp++;settle();use.fresh(t);if(q.built)q.built(t)},undo(){if(things.includes(t))Y.take(t.id,{gone:1,sited:1})}});return true};
 /* ---- everything merged again: after DONE, after a load, when nobody holds anything ---- */
 let wait=0;const settle=()=>{wait=.05};Y.settle=()=>{wait=0;D.dropAll();D.set(things.filter(t=>!t.site));for(const t of later)D.hide(t.id);mow();dirty=false;use.again()};
 /* things on their way in on somebody's head: not to be seen yet */
 Y.coming=(t,on)=>{const i=later.indexOf(t);if(on&&i<0)later.push(t);else if(!on&&i>=0)later.splice(i,1);D.hide(t.id,on)};
 Y.blocks=(x,z,w,dd)=>{const me={x,z,yaw:0,a:w/2,b:dd/2};for(const t of things)if(!t.def.flat&&hit(me,box(t.def,t.x,t.z,t.yaw)))return true;return false};
 /* ---- save and load ---- */
 function read(){const L=odd;odd=[];for(const q of L){const[id,n,x,z,yaw,c,s,e]=Array.isArray(q)?q:[];if(!byN[n]||![id,x,z].every(v=>typeof v==='number'&&isFinite(v))||things.some(t=>t.id===id)){if(Array.isArray(q))odd.push(q);continue}const t=make(id,n,x/100,z/100,num(yaw,0)*Math.PI/180,num(c,0),e);things.push(t);nid=Math.max(nid,id+1);if(s&&typeof s==='object'){if(!Y.build(t,0,s))t.site=s}}settle();dirty=true}
 function load(){hands.drop();use.reset();for(const f of off.values())f();off.clear();for(const f of cut.values())f();cut.clear();things.length=0;later.length=0;D.dropAll();const o=d().yard||{};nid=Math.max(1,num(o.nid,1));shed={};for(const k in o.shed||{})if(o.shed[k]>0)shed[k]=o.shed[k]|0;got={...(o.got||{})};odd=Array.isArray(o.t)?o.t.slice():[];for(const q of odd)if(Array.isArray(q)&&q[0]>=nid)nid=q[0]+1;read();for(const t of things)solid(t);fresh=false;post.load(o);Y.settle()}
 G.on('loaded',load);G.on('newgame',load);
 G.on('saving',D0=>{if(!things.length&&!odd.length&&!Object.keys(shed).length&&!Object.keys(got).length&&!post.has()){if(D0.yard)delete D0.yard;return}D0.yard={v:1,nid,t:things.map(t=>[t.id,t.n,Math.round(t.x*100),Math.round(t.z*100),Math.round(t.yaw*180/Math.PI),t.c,t.site||0,t.e||0]).concat(odd),shed,got,...post.save()}});
 for(const e of['built','homeLevel'])G.on(e,()=>{fresh=false});
 Y.fit=()=>{fresh=false};
 const use=Y.use=createUse(G,H,Y),hands=Y.hands=createHands(G,H,Y),post=Y.post=createPost(G,H,Y);
 Y.open=o=>hands.open(o);Y.shut=()=>hands.shut();Y.shop=post.shop;Y.order=post.order;Object.defineProperty(Y,'due',{get:()=>post.due});Y.pic=(n,px=128,c)=>D.pic(byN[n],c===undefined?Y.first(n):c,px);
 /* overnight: the goose changes, a hat turns up on the pointed bush */
 G.on('day',()=>{let ch=false;for(const t of things){if(t.site)continue;if(t.def.k==='goose'&&!t.kept){t.c=(t.c+1+Math.floor(Math.random()*(t.def.tints.length-1)))%t.def.tints.length;ch=true}t.kept=0;if(t.def.k==='topiary'&&t.e<0&&G.sky&&G.sky.day>-t.e){t.e=1;ch=true}}if(ch)settle();use.dawn()});
 Y.suit=c=>SUIT[c];Y.face=c=>FACES[c];
 Y.update=dt=>{if(wait>0&&!hands.on&&(wait-=dt)<=0)Y.settle();D.update(dt);hands.update(dt);if(G.mode==='title')return;use.update(dt);post.update(dt)};
 return Y}
