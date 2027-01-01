/* What the big rooms share (inside-barn.js, inside-loo.js, inside-van.js). The door system itself is inside.js.
     createRoomKit(G) -> K, one for all of them
     hall(o) = G.inside.add(o) with: the compass and the goal away, 'press any key' reveal(from,to,sec), a room that can be made again: K.again(id) after an upgrade
     bag(seed) a Bag with hot(geo,colour,o) for what glows   ·   put(room,bag,{cast,glow}) into the room, as one mesh each
     folds(bag,{name:bag,...}) -> hide(name,bool): pieces of one and the same mesh that can be put away. Give it to put() as the bag; no draw call more
     sit({x,z,yaw,h,act,until(dt,s),done(why)}) Will on a seat (world), up again by the stick, JUMP or USE · ride(f(t,dt)->[x,y,z,yaw?,tilt?]|null, {act,done}) Will carried along something, null: let go
     note(n,o) a sung note, n half tones up from a low one · lines(key,list) one after the other, none twice before all · over(id,text) one line over a head · quiet() nobody is busy with something else
     bodies: walkTo(a,dt,v) a body along a.path, y from the floor · use(o) something for USE that is there while the room is, room coordinates */
import {THREE,MAT,GLOWMAT,merge,part,clamp,damp,angDiff} from '../core/kit.js';import {Bag} from './home-kit.js';
class B3 extends Bag{constructor(s){super(s);this.w=[]}hot(g,c,o){this.w.push(part(g,c,o));return this}}
const CSS='#ui.in-room .cmp,#ui.in-room .edge,#ui.in-room .obj,#ui.in-room .hints,#ui.in-room .bld{display:none!important}.rm-h{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--sb,0px) + 76px);display:none;gap:14px;align-items:center;padding:7px 14px;border-radius:14px;background:rgba(16,24,32,.82);color:#fff;font-size:15px;font-weight:850;white-space:nowrap;pointer-events:none}.rm-h.on{display:flex}.rm-h b{color:#ffe070;margin-right:6px}@media (max-aspect-ratio:1/1){.rm-h{bottom:39%;font-size:14px}}';
const KEY={keys:{act:'E',jump:'SPACE'},pad:{act:'X',jump:'A'},touch:{act:'USE',jump:'JUMP'}};
export function createRoomKit(G){
 const P=()=>G.player,v=new THREE.Vector3(),K={},rooms={};let css=0,seat=null,ride=null,shot=0,next=null,offs=[],said={};
 K.snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}};K.fx=(k,...a)=>{try{G.fx[k]&&G.fx[k](...a)}catch(e){}};K.say=(id,t,o)=>{try{return G.voice.over(id,t,Object.assign({now:1,far:30},o))}catch(e){return false}};
 K.bag=s=>new B3(s);
 K.put=(root,b,{cast=true,recv=true,mat=MAT,glow=GLOWMAT}={})=>{const L=b.near?b.near():b.m,o={};if(L.length){o.m=new THREE.Mesh(merge(L),mat);o.m.castShadow=cast;o.m.receiveShadow=recv;root.add(o.m)}if(b.w&&b.w.length){o.w=new THREE.Mesh(merge(b.w),glow);root.add(o.w)}return o};
 K.folds=(b,S)=>{const L=b.near(),n=g=>g.attributes.position.count,R={};let at=L.reduce((a,g)=>a+n(g),0),m=null,keep=null;for(const k in S){const s=at;for(const g of S[k].near()){L.push(g);at+=n(g)}R[k]=[s,at-s,false]}
  const f=(k,on)=>{const q=R[k];if(!m||q[2]===on)return;q[2]=on;const p=m.geometry.attributes.position,a=q[0]*3,c=q[1]*3;if(on)p.array.fill(0,a,a+c);else p.array.set(keep.subarray(a,a+c),a);p.addUpdateRange(a,c);p.needsUpdate=true};f.near=()=>L;f.w=b.w;f.of=o=>{m=o.m;keep=m.geometry.attributes.position.array.slice();m.geometry.attributes.position.onUpload(function(){this.clearUpdateRanges()});return f};return f};
 K.lines=(k,L)=>{const o=said[k]=said[k]||[];if(o.length>=L.length)o.splice(0,o.length-1);let r=L.map((_,i)=>i).filter(i=>!o.includes(i));const i=r[Math.random()*r.length|0]??0;o.push(i);return L[i]};
 K.quiet=()=>G.mode==='play'&&!P().dead&&!(G.ui&&(G.ui.talking||G.ui.meeting))&&!(G.story&&G.story.busy)&&!G.inside.busy;
 /* ---- rooms ---- */
 K.hall=o=>{if(!css){css=1;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)}
  const R=rooms[o.id]={o,off:null},enter=o.enter,leave=o.leave,tick=o.tick,late=o.late;
  R.off=G.inside.add(Object.assign({},o,{enter(first){document.getElementById('ui').classList.add('in-room');K.off(G.interact.add({pos:()=>P().pos,r:9,pri:60,when:()=>!!word(),label:word,fn(){}}));enter&&enter(first)},
   tick(dt){if(shot>0){if(!G.inside.busy&&next){next();next=null}if((shot-=dt)<=0||!G.inside.busy&&K.any()){shot=0;next=null;P().shot(null,.9)}}sitting(dt);riding(dt);tick&&tick(dt)},
   late(){if(breath!==null){P().stamina=breath;breath=null}late&&late();const s=seat||ride;if(!s||!s.at)return;const r=P().model.root;r.position.set(s.at[0],s.at[1],s.at[2]);r.rotation.set(s.at[4]||0,s.at[3]||0,0)},
   leave(w){if(breath!==null){P().stamina=breath;breath=null}document.getElementById('ui').classList.remove('in-room');if(shot>0){shot=0;next=null;P().shot(null)}{/* wherever a load or a faint has put him, that is where he stays */const q=P().pos,x=q.x,y=q.y,z=q.z;if(seat)K.stand('out');if(ride)drop('out');q.set(x,y,z)}for(const f of offs)f();offs=[];K.hint(null);K.free();leave&&leave(w)}}));R.r=G.inside.get(o.id);return R.r};
 /* the room as its building is now. size, rects, exit may be new: change them on the room first (change(r)) */
 K.again=(id,change)=>{const r=G.inside.get(id);if(!r)return;for(const f of r.offs)f();r.offs.length=0;r.walls.length=0;r.root.traverse(m=>{if(m.isMesh&&m.geometry&&!m.isInstancedMesh&&!m.userData.keep)m.geometry.dispose()});r.root.clear();r.built=false;r.it=null;if(change)change(r)};
 const ANY=['act','jump','throw','dodge','menu','whistle','bond'];K.any=()=>{const I=G.input;return Math.hypot(I.move.x,I.move.y)>.35||ANY.some(k=>I.pressed(k))};
 /* a look at all of it: from one place to another. Anything at all ends it */
 K.reveal=(a,la,b,lb,sec,fov)=>{P().shot({pos:a,look:la,t:0,fov});next=()=>P().shot({pos:b,look:lb,t:sec*.92,fov});shot=sec};Object.defineProperty(K,'revealing',{get:()=>shot>0});
 K.use=o=>{const r=G.inside.room,q=new THREE.Vector3(),at=o.at;offs.push(G.interact.add(Object.assign({},o,{pos:typeof at==='function'?()=>{const a=at();return a?q.set(r.x+a[0],a[2]===undefined?P().pos.y:r.y+a[2],r.z+a[1]):null}:q.set(r.x+at[0],r.y+(at[2]||0),r.z+at[1]).clone(),when:()=>!seat&&!ride&&shot<=0&&!(o.when&&!o.when())})))};
 K.off=f=>offs.push(f);
 /* what USE is called while he sits or hangs on something. The press itself is read by whoever holds him */const word=()=>{const l=seat?seat.label===undefined?'Get up':seat.label:ride?ride.label:'';return typeof l==='function'?l():l};
 /* hint([['act','push'],['jump','think']]) what the buttons do now, by the name they have on what he holds. hint(null) away */let hEl=null,hK='';K.hint=L=>{const dev=G.input.device,k=L?dev+JSON.stringify(L):'';if(k===hK)return;hK=k;if(!hEl){hEl=document.createElement('div');hEl.className='rm-h';document.getElementById('ui').append(hEl)}hEl.classList.toggle('on',!!L);if(L){hEl.replaceChildren(...L.map(([a,t])=>{const s=document.createElement('span'),b=document.createElement('b');b.textContent=a?(KEY[dev]||KEY.keys)[a]:'';s.append(b,t);return s}))}};
 /* ---- Will on something ---- */
 K.sit=o=>{if(seat)K.stand();const p=P();p.vel.set(0,0,0);seat=Object.assign({k:0},o);seat.at=[o.x,o.y===undefined?p.pos.y:o.y,o.z,o.yaw,o.tilt||0];p.model.seat&&p.model.seat(o.h);if(o.act)p.model.play(o.act);return seat};
 K.stand=why=>{const s=seat;if(!s)return;seat=null;const m=P().model;m.seat&&m.seat(null);m.play&&m.play(null);m.hold&&m.hold(null);if(s.off){const p=P();p.pos.x=s.off[0];p.pos.z=s.off[1]}if(s.done)s.done(why||'up')};Object.defineProperty(K,'seat',{get:()=>seat});Object.defineProperty(K,'riding',{get:()=>ride});
 function sitting(dt){const s=seat;if(!s)return;const I=G.input,p=P();s.k+=dt;p.vel.set(0,0,0);p.yaw=s.yaw;if(s.until)s.until(dt,s);if(seat!==s||G.mode!=='play')return;const mv=Math.hypot(I.move.x,I.move.y)>.35;if(s.k>.4&&!s.lock&&(mv||I.pressed('jump')&&!s.keep||I.pressed('act')&&!s.keep)){I.eat('jump');I.eat('act');K.stand('up')}else I.move.x=I.move.y=0}
 K.ride=(f,o={})=>{const p=P();p.frozen=true;p.vel.set(0,0,0);ride=Object.assign({f,t:0},o);if(o.act)p.model.play(o.act);if(o.h!==undefined&&p.model.seat)p.model.seat(o.h)};
 const drop=why=>{const s=ride;ride=null;const p=P();p.frozen=false;p.model.seat&&p.model.seat(null);p.model.play&&p.model.play(null);if(s&&s.done)s.done(why,s)};
 function riding(dt){const s=ride;if(!s)return;if(G.mode!=='play'&&G.mode!=='talk'){return}s.t+=dt;const q=s.f(s.t,dt,s);if(!q){drop('end');return}s.at=[q[0],q[1],q[2],q[3]===undefined?P().yaw:q[3],q[4]||0];const p=P();p.pos.set(q[0],q[1],q[2]);p.yaw=s.at[3];p.grounded=true;p.vel.set(0,0,0)}
 /* call it every frame he is in the air and no leaf is wanted: a held JUMP would open one. His breath is put back before anybody sees it */let breath=null;K.noLeaf=()=>{const p=P();if(breath===null)breath=p.stamina;p.stamina=0};
 /* ---- small bodies on their way ---- */
 K.walkTo=(a,dt,sp)=>{const q=a.path&&a.path[0];if(!q){a.v=damp(a.v||0,0,9,dt);return true}const dx=q[0]-a.pos.x,dz=q[1]-a.pos.z,d=Math.hypot(dx,dz),st=sp*dt;if(d<=Math.max(st,.12)){a.path.shift();return!a.path.length}
  a.yaw+=angDiff(a.yaw,Math.atan2(dx,dz))*(1-Math.exp(-9*dt));a.v=damp(a.v||0,sp,9,dt);a.pos.x+=dx/d*st;a.pos.z+=dz/d*st;const g=G.world.groundAt(a.pos.x,a.pos.z,a.pos.y+.35);a.pos.y=g>a.pos.y?damp(a.pos.y,g,16,dt):Math.max(g,a.pos.y-6*dt);return false};
 /* ---- people. guest() lends one from the valley's day and stands him in the room; he is out by the door again when Will is, or with bye(id) ---- */
 const here=new Map(),back=[];K.guests=here;K.guest=(id,at,{act='',item=null,by='rooms'}={})=>{const r=G.inside.room,n=G.town&&G.town.npcs[id];if(!r||!n||n.none||here.has(id)||!G.life||!G.life.claim(id,by))return false;if(!G.life.put(id,[r.x+at[0],r.z+at[1],at[2],at[3]||{}],{act,item})){G.life.release(id,by);return false}here.set(id,by);return true};
 K.free=()=>{for(const[id,by]of here){const n=G.town.npcs[id];if(n)n.turn=null;const d=G.inside.door;back.push([id,by,d])}here.clear()};K.bye=id=>{const by=here.get(id);if(!by)return;here.delete(id);back.push([id,by,G.inside.door])};
 K.face=id=>{const n=G.town.npcs[id];if(n)n.turn={x:P().pos.x,z:P().pos.z}};
 /* every frame, also outside */K.update=()=>{for(const id of here.keys()){const n=G.town.npcs[id];if(!n||n.by!==here.get(id))here.delete(id)}if(back.length&&!G.inside.busy){let i=0;for(const[id,by,d]of back.splice(0)){const n=G.town.npcs[id];if(!n||n.by!==by)continue;if(d){const s=(i++%2?-1:1)*(1.5+i*.3);G.life.put(id,[d[0]+Math.cos(d[2])*s,d[1]-Math.sin(d[2])*s,d[2]],{})}G.life.release(id,by)}}};
 /* plain white paint for a loose thing */K.white=()=>white||(white=new THREE.MeshLambertMaterial({color:'#fffdf6'}));let white=null;
 K.note=(n,o={})=>K.snd(o.n||'sprout_happy',Object.assign({rate:Math.pow(2,n/12)*.62},o));
 const wipe=()=>{said={};here.clear();back.length=0};G.on('newgame',wipe);G.on('loaded',wipe);K.v=v;K.clamp=clamp;return K}
