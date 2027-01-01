/* G.cottage: Will's room. One room, 8 x 6 x 2.8 m, bigger inside than outside. Parts: cottage-things.js (the list and every line), cottage-models.js, cottage-place.js (placing), cottage-guests.js (who walks in),
   ui/ui-cottage.js (the BUILD list inside, choosing a face, pictures). The door, the camera and the light are G.inside (inside.js), id 'cottage'.
     enter() -> Promise<bool> · in · has(k) it stands or hangs there · owns(k) · give(k,o) for a deed: it stands or hangs there at once if there is room, else it waits under YOURS. -> bool, true = to be seen
       give('frame',{pic:'p3'}) a weird picture: into an empty frame on the wall, else a new one beside it · picture: set it to (id)=>canvas (scraps-pics.js), any size, square
     spot(k) -> {x,y,z,yaw}|null of the first one, on the floor of the room (yaw: the way its front looks) · front(k) -> [x,z,yaw] where somebody stands before it
     register(k,{n,d,size:[w,d,h],make()->Object3D,use(e),label,update(dt,obj,e),free:1,max,learn,cost,still}) something another file owns (the desk). Its back is at -z. Drawn as its own object, never merged.
       give(k) puts it up. 'desk' goes where the box is, and the box is gone. Nothing else may stand in that corner while the box is there
     faces() -> ids of who is inside · say(id,text) one line over a head · place(k) starts placing · placing k|null · page(u) the list (called by ui-menu.js build()) · sit(o) (see below) · redraw()
   Events: box{first,t} the box was used; t: seconds until our own lines about it are over · cottagePut{k} · cottageUse{k}
   Saved in save.d.cottage: {v:1, own:{couch:1} bought or given, put away ones too · put:[[k,x,z,r,v]] quarter metres from the middle, quarter turns, v kind or state · wall:[['frame',side,along,high,pic]] pic 0,
     ['CUYAPUP','Beans',12], ['@ERIN','',3] or ['pic','p3'] · loose:[pic] pictures in frames that were put away · first, box 0|1 used|2 gone, marcus, dog, iron, slat, scoot, said:{}, vis:{n,day}, cam:[yaw,pitch]}.
   The cottage taken down: all of it stays and stands again in the next one. */
import {THREE,MAT,GLOWMAT,merge,mesh,clamp,damp} from '../core/kit.js';import {MAKE,shell,SHELL,W,D,H,onWall} from './cottage-models.js';import {T,THINGS,START,SAY} from './cottage-things.js';
import {createPlacing} from './cottage-place.js';import {createGuests} from './cottage-guests.js';import {createCottageUI} from '../ui/ui-cottage.js';
const Q=.25,HOLD=.45,EAT=['throw','dodge','sneak','bond','whistle','lock','m1','m2','m3','m4','swap','type'];
const TINT=[[0,'#26346e'],[5,'#2c3c78'],[6.2,'#e8a888'],[8,'#ffffff'],[17,'#fff6e4'],[18.6,'#ffb27c'],[19.8,'#7c64a4'],[21,'#26346e'],[24,'#26346e']].map(([h,c])=>[h,new THREE.Color(c)]);
export function createCottage(G){
 const d=()=>G.save.d,P=()=>G.player,v=new THREE.Vector3(),tint=new THREE.Color(),wetC=new THREE.Color(),WHITE=new THREE.Color('#ffffff'),GREY=new THREE.Color('#8c9cb0'),WARM=new THREE.Color('#ffe8c8'),snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}};
 let room=null,stat=null,glow=null,things=[],offs=[],marks=[],lamps=[],walls={},hold=null,seat=null,air=false,bounce=0,bounceT=0,dirty=true,offInside=null,visT=0;
 const fresh=()=>({v:1,own:{},put:START.map(p=>p.slice()),wall:[],loose:[],first:0,box:0,said:{},vis:{n:0,day:0}});
 const S=()=>{const o=d();if(!o.cottage)o.cottage=fresh();const c=o.cottage;for(const k of['put','wall','loose'])if(!Array.isArray(c[k]))c[k]=k==='put'?fresh().put:[];for(const k of['own','said'])c[k]=c[k]||{};c.vis=c.vis||{n:0,day:0};return c};
 const home=()=>G.home.list.find(r=>r.b.k==='cottage'&&!r.con);
 const C={_models:{MAKE},_things:{T,THINGS},S,Q,picture:null,get in(){return G.inside.in==='cottage'},get room(){return room},get things(){return things},get placing(){return place.k},
  enter:()=>G.inside.enter('cottage'),known:e=>T[e[0]],W,D,H};
 const isIn=()=>G.inside.in==='cottage';
 /* a bag of painted pieces as something to look at */
 C._mesh=b=>{const g=new THREE.Group();if(b.m.length)g.add(mesh(b.m,MAT));if(b.w&&b.w.length)g.add(new THREE.Mesh(merge(b.w),GLOWMAT));return g};
 const pieces=(k,vv)=>MAKE[k](vv);
 /* ---- drawing it. Everything that only stands about is one mesh, what hangs belongs to its wall ---- */
 const baked={};/* geometry of a kind, made once */
 function geo(k,vv){const id=k+(vv||0);if(!baked[id]){const b=pieces(k,vv);baked[id]={m:merge(b.m),w:b.w&&b.w.length?merge(b.w):null}}return baked[id]}
 const M=new THREE.Matrix4();const matOf=e=>M.makeRotationY(e.yaw).setPosition(e.x,0,e.z);
 const swap=(m,geos,mat,parent,cast)=>{if(m){m.parent&&m.parent.remove(m);m.geometry.dispose()}if(!geos.length)return null;const n=new THREE.Mesh(geos.length>1?merge(geos):geos[0],mat);n.castShadow=!!cast;n.receiveShadow=mat===MAT;parent.add(n);return n};
 const entry=(p,i)=>{const t=T[p[0]];if(!t)return null;const r=((p[3]||0)%4+4)%4;return{k:p[0],t,p,i,x:p[1]*Q,z:p[2]*Q,r,yaw:r*Math.PI/2,w:r%2?t.d:t.w,d:r%2?t.w:t.d,v:p[4]}};
 function redraw(){dirty=false;if(!room||!room.built)return;const c=S(),ms=[],ws=[];things=c.put.map(entry).filter(Boolean);
  for(const e of things){if(e.i===place.skip)continue;if(e.t.reg){const o=e.t.obj||(e.t.obj=e.t.reg.make());if(o.parent!==room.root)room.root.add(o);o.visible=true;o.position.set(e.x,0,e.z);o.rotation.y=e.yaw;continue}const g=geo(e.k,e.v===undefined?e.t.v0:e.v),m=matOf(e);ms.push(g.m.clone().applyMatrix4(m));if(g.w)ws.push(g.w.clone().applyMatrix4(m))}
  for(const t of THINGS)if(t.reg&&t.obj&&!things.some(e=>e.k===t.k&&e.i!==place.skip))t.obj.visible=false;
  stat=swap(stat,ms,MAT,room.root,true);glow=swap(glow,ws,GLOWMAT,room.root,false);if(!room.sides)return;
  for(const s of['n','e','s','w']){const L=[],pics=[];c.wall.forEach((q,i)=>{if(q[1]!==s||q[0]!=='frame'||i===place.skipW)return;const[x,y,z,yaw]=onWall(s,q[2]*Q,[1.35,1.95][q[3]?1:0]);M.makeRotationY(yaw).setPosition(x,y,z);const inv=room.sides[s].matrix.clone().invert().multiply(M);L.push(geo('frame',i%3).m.clone().applyMatrix4(inv));if(q[4])pics.push([q[4],inv.clone()])});
   const o=walls[s]=walls[s]||{};o.m=swap(o.m,L,MAT,room.sides[s],false);o.p=ui.hang(o.p,pics,room.sides[s])}
  solids();touch();shine()}
 /* ---- what is solid ---- */
 let cols=[];function solids(on=!place.k){for(const f of cols)f();cols=[];if(!on)return;for(const e of things){if(e.t.flat||!e.t.h)continue;const s=(w,dd,x=0,z=0,h=e.t.h)=>{const c=Math.cos(e.yaw),n=Math.sin(e.yaw);cols.push(G.world.addBox({x:room.x+e.x+x*c+z*n,z:room.z+e.z-x*n+z*c,w,d:dd,yaw:e.yaw,y0:room.y-1,y1:room.y+h}))};
   if(e.k==='table'){s(1.1,1.1);s(.42,.42,0,-.72,.42);s(.42,.42,0,.72,.42)}else if(e.k==='couch'){s(2.1,.8);s(2.0,.3,0,-.32,.9)}else if(e.k==='throne'){s(.45,.7,0,.05);s(.48,.24,0,-.27,.95)}else s(Math.max(.3,e.t.w-.2),Math.max(.3,e.t.d-.2))}}
 /* ---- lamps that are on ---- */
 function shine(){for(const f of lamps)f();lamps=[];if(!isIn())return;for(const e of things)if(e.k==='lamp'&&e.v!==0&&e.i!==place.skip)lamps.push(G.sky.addGlow(new THREE.Vector3(room.x+e.x,room.y+.3,room.z+e.z),{color:'#ffae62',r:3.8,k:.42,flicker:.03}))}
 /* ---- USE. A short press uses it when the thumb lifts, a long one picks it up ---- */
 function touch(){for(const f of offs)f();offs=[];if(!isIn()||place.k)return;marks=[];const add=(o,x,z)=>{offs.push(G.interact.add(o));marks.push([o,o.pri,x,z])},near=new THREE.Vector3();
  for(const e of things){const q=new THREE.Vector3();add({pos:()=>{const p=P().pos;q.set(clamp(p.x,room.x+e.x-e.w/2+.1,room.x+e.x+e.w/2-.1),room.y,clamp(p.z,room.z+e.z-e.d/2+.1,room.z+e.z+e.d/2-.1));return q},r:.95,quiet:e.t.flat?1:0,pri:e.t.flat?-2:e.t.h<.3?1.4:1.5/* before a dog that is always there */,when:()=>!seat&&!hold,label:()=>(e.t.reg&&typeof e.t.reg.label==='function'?e.t.reg.label(e):e.t.reg&&e.t.reg.label)||labelOf(e),fn:()=>press(e)},e.x,e.z)}
  S().wall.forEach((w,i)=>{const[x,,z]=onWall(w[1],w[2]*Q,0,.35);add({pos:near.clone().set(room.x+x,room.y,room.z+z),r:.8,pri:1.2,when:()=>!seat&&!hold,label:'Picture',fn:()=>press({k:'frame',t:T.frame,wall:w,i})},x,z)})}
 /* two things within reach: the one he looks at */
 const facing=()=>{const p=P(),s=Math.sin(p.yaw),c=Math.cos(p.yaw);for(const m of marks){const x=room.x+m[2]-p.pos.x,z=room.z+m[3]-p.pos.z,l=Math.hypot(x,z)||1;m[0].pri=m[1]+(x*s+z*c)/l*.6}};
 const labelOf=e=>e.k==='lamp'?e.v===0?'Light it':'Put it out':e.k==='rug'?'Other pattern':e.k==='basket'?'Pet Louie':e.k==='bed'&&e.v===1?'Sleep, crooked':e.k==='box'&&!S().box?'Open the box':e.t.use;
 function press(e){if(e.t.still||e.t.reg&&e.t.reg.still)return use(e);hold={e,t:0}}
 function holding(dt){const h=hold;if(!h)return;if(G.mode!=='play'){hold=null;ui.ring(0);return}if(!G.input.held('act')){hold=null;ui.ring(0);use(h.e);return}h.t+=dt;if(h.t>.12)ui.ring(h.t/HOLD,h.e);if(h.t>=HOLD){hold=null;ui.ring(0);P().model.play&&P().model.play('build');place.lift(h.e)}}
 const say=(id,t,o)=>{try{return G.voice.over(id,t,Object.assign({now:1,far:30},o))}catch(e){return false}};C.say=say;
 const bagOf=(k,L)=>{const s=S().said,o=s[k]=(s[k]||[]).filter(i=>i<L.length);let r=L.map((_,i)=>i).filter(i=>!o.includes(i));if(!r.length){const last=o[o.length-1];o.length=0;r=L.map((_,i)=>i).filter(i=>i!==last||L.length<2)}const i=r[Math.random()*r.length|0];o.push(i);return L[i]};C.bag=bagOf;
 const chair=(e,x,z,h,yaw=0)=>{const c=Math.cos(e.yaw),n=Math.sin(e.yaw);return{x:room.x+e.x+x*c+z*n,z:room.z+e.z-x*n+z*c,yaw:e.yaw+yaw,h}};
 /* sit({x,z,yaw,h, act, t, until(dt), done}) Will sits or lies there (world x,z, h over the floor) until he is pushed, t is over, or USE */
 function sit(o){if(seat)stand();const p=P();seat=Object.assign({k:0},o);p.vel.set(0,0,0);p.model.seat&&p.model.seat(o.h);if(o.act)p.model.play(o.act);else if(!p.model.seat)p.model.play('sit');return seat}C.sit=sit;
 function stand(why){const s=seat;if(!s)return;seat=null;const m=P().model;m.seat&&m.seat(null);m.play&&m.play(null);m.hold&&m.hold(null);if(s.done)s.done(why)}C.stand=stand;
 function sitting(dt){const s=seat;if(!s)return;const I=G.input;s.k+=dt;P().vel.set(0,0,0);if(s.lock)return;if(s.until)s.until(dt,s);if(seat!==s)return;if(G.mode!=='play')return;const mv=Math.hypot(I.move.x,I.move.y)>.3,b=s.k>.35&&(I.pressed('act')||I.pressed('jump'));if(b){I.eat('act');I.eat('jump')}if(s.k>.35&&mv||b||s.t&&s.k>s.t)stand('up');else{I.move.x=I.move.y=0}}
 async function use(e){const c=S();G.emit('cottageUse',{k:e.k});if(e.t.reg)return e.t.reg.use&&e.t.reg.use(e);const at=v.set(room.x+(e.x||0),room.y+.6,room.z+(e.z||0)).clone();
  if(e.k==='mattress'||e.k==='bed'){const s=chair(e,-.4,e.k==='bed'?.1:.05,e.k==='bed'?.5:.2,0);sit({...s,act:'sleep',lock:1});/* the pose lies along x: head to the pillow */seat.yaw=e.yaw-Math.PI/2;seat.lie=1;await G.home.sleep();stand('morning');return}
  if(e.k==='table'){const side=Math.hypot(P().pos.x-chair(e,0,.72,0).x,P().pos.z-chair(e,0,.72,0).z)<Math.hypot(P().pos.x-chair(e,0,-.72,0).x,P().pos.z-chair(e,0,-.72,0).z)?1:-1,ok=d().res.berry>0;sit({...chair(e,0,side*.72,.45,side>0?Math.PI:0),act:ok?'eat':null});if(ok){G.save.pay({berry:1});P().heal(25);snd('pick',{pos:at});G.ui.toast(SAY.berry,{icon:'berry'})}else G.ui.toast(SAY.noBerry,{icon:'no'});return}
  if(e.k==='lamp'){e.p[4]=e.v===0?1:0;snd('tick',{pos:at});redraw();return}
  if(e.k==='rug'){e.p[4]=((e.v||0)+1)%4;snd('cut',{pos:at,vol:.5});G.fx.burst('dust',at.setY(room.y+.1),{n:8,size:.6});redraw();return}
  if(e.k==='couch'){const f=Math.random()<1/6,x=clamp((P().pos.x-room.x-e.x)*Math.cos(e.yaw)-(P().pos.z-room.z-e.z)*Math.sin(e.yaw),-.58,.58),m=guests.has('MARCUS')&&G.town.npcs.MARCUS,taken=m&&Math.hypot(m.pos.x-room.x-e.x,m.pos.z-room.z-e.z)<.6/* he sits in the middle of it */;sit({...chair(e,taken?x<0?-.58:.58:Math.round(x/.58)*.58,.1,.44),until:(dt,s)=>{if(f&&!s.f&&s.k>.9){s.f=1;snd(G.audio.has&&!G.audio.has('popout')?'puff':'popout',{pos:P().pos,rate:.72});G.fx.burst('puff',v.set(s.x,room.y+.5,s.z),{color:'#c8d890',n:7,size:.6})}if(s.f&&!s.g&&s.k>1.9){s.g=1;say('WILL',bagOf('couch',[SAY.couch,SAY.couch,SAY.couch,SAY.couchNot]))}}});snd('land',{pos:at,vol:.35});return}
  if(e.k==='basket'){const l=G.town&&G.town.louie;c.dog=c.dog||1;if(!l||!l.model)return;if(G.sky.isNight){say('WILL',SAY.louieBed);l.pet();return}l.go(at.x,at.z,{act:'sleep',t:25,run:3,face:e.yaw});l.pos.y=room.y+.1;snd('woof',{pos:at,vol:.6});G.fx.burst('heart',at.setY(room.y+.9),{color:'#ff7ab0',n:6});return}
  if(e.k==='throne'){sit({...chair(e,0,.06,.47),lock:0,t:5.2,until:(dt,s)=>{if(!s.f&&s.k>1.1){s.f=1;say('WILL',bagOf('throne',SAY.throne))}if(!s.g&&s.k>2.6){s.g=1;snd('popout',{pos:at,rate:1.25,vol:.7})}},done:()=>{snd('splash',{pos:at,vol:.7});snd('pour',{pos:at,rate:.7});G.fx.burst('water',v.set(at.x,room.y+.5,at.z),{n:9,size:.5});G.fx.shake&&G.fx.shake(.08);guests.react&&guests.react('throne')}});return}
  if(e.k==='crate'){G.ui.toast(bagOf('crate',SAY.crate));return}
  if(e.k==='frame')return ui.choose(e.wall);
  if(e.k==='box')return openBox(e,at)}
 function openBox(e,at){const c=S(),first=!c.box;P().model.play&&P().model.play('build');if(!first){say('WILL',bagOf('box',SAY.boxAgain));G.emit('box',{first:false,t:0});return}
  c.box=1;e.p[4]=1;snd('popout',{pos:at,vol:.6});G.fx.burst('dust',at,{n:14});redraw();const erin=G.town.npcs.ERIN,L=erin&&!erin.hidden&&guests.has('ERIN')?SAY.duck:SAY.duckAlone;G.emit('box',{first:true,t:6});G.voice.play(L.map(([w,t],i)=>[w,t,{wait:i?.2:.5}]),{far:30,need:()=>isIn()||'cut'}).catch(()=>{});G.save.write()}
 /* ---- JUMP on the bed. The fifth in a row is one too many ---- */
 function bed(dt){const p=P();bounceT-=dt;if(bounceT<0&&p.grounded)bounce=0;const e=!seat&&things.find(q=>q.k==='bed'&&Math.abs(p.pos.x-room.x-q.x)<q.w/2&&Math.abs(p.pos.z-room.z-q.z)<q.d/2);if(!e||place.k)return;if(p.grounded&&G.playing&&G.input.pressed('jump')){G.input.eat('jump');if(e.v===1){snd('no');return}p.vel.y=10.3;p.grounded=false;p.pos.y+=.02;bounce++;bounceT=2.4;snd('bounce',{pos:p.pos,rate:.9+bounce*.07});G.fx.burst('dust',p.pos,{n:4,size:.5});
   for(const s of G.sprouts.list)if(!s.air&&Math.abs(s.pos.x-room.x-e.x)<e.w/2&&Math.abs(s.pos.z-room.z-e.z)<e.d/2){s.vy=5;s.air=true}
   if(bounce>=5){bounce=0;e.p[4]=1;S().slat=G.sky.day;snd('break',{pos:p.pos});G.fx.burst('dust',p.pos,{n:16});G.fx.shake&&G.fx.shake(.2);redraw();say('WILL',SAY.slat)}}}
 function mend(){const c=S(),e=c.put.find(p=>p[0]==='bed');if(e&&e[4]===1&&(c.slat||0)<G.sky.day){e[4]=2;if(isIn()){redraw();setTimeout(()=>isIn()&&G.ui.toast(SAY.slatFixed,{icon:'cottage'}),2500)}}}
 /* ---- giving, owning ---- */
 const count=k=>S().put.filter(p=>p[0]===k).length+S().wall.filter(p=>p[0]===k).length;C.count=count;C.owns=k=>T[k]&&T[k].free?1:S().own[k]||0;C.spare=k=>Math.max(0,C.owns(k)-count(k));C.has=k=>count(k)>0;
 C.give=(k,o={})=>{const t=T[k],c=S();if(!t)return false;if(k==='frame'&&o.pic){const pic=Array.isArray(o.pic)?o.pic:['pic',o.pic],e=c.wall.find(w=>w[0]==='frame'&&!w[4]);if(e){e[4]=pic;dirty=true;return true}if(!C.spare('frame'))c.own.frame=(c.own.frame||0)+1;const w=place.freeWall();if(w&&count('frame')<t.max){c.wall.push(['frame',...w,pic]);dirty=true;return true}c.loose.push(pic);return false}
  if(count(k)+C.spare(k)>=t.max&&!t.reg)return false;if(!t.free)c.own[k]=(c.own[k]||0)+1;if(k==='desk'){const b=c.put.findIndex(p=>p[0]==='box'),at=b>=0?[START[2][1]-1,-10,0]:place.freeSpot(k);if(b>=0){c.put.splice(b,1);c.box=2}if(!at)return false;clearFor(k,at);c.put.push([k,...at]);dirty=true;return true}
  if(o.put!==false&&!t.wall){const at=place.freeSpot(k);if(at){c.put.push([k,...at]);dirty=true;G.emit('cottagePut',{k});return true}}dirty=true;return false};
 /* whatever stands where the desk goes moves out by itself, into YOURS if it must */
 function clearFor(k,at){const c=S(),t=T[k];const a={x:at[0]*Q,z:at[1]*Q,w:t.w,d:t.d+1};for(let i=c.put.length-1;i>=0;i--){const e=entry(c.put[i],i);if(!e||e.t.flat)continue;if(Math.abs(e.x-a.x)<(e.w+a.w)/2-.05&&Math.abs(e.z-a.z-.5)<(e.d+a.d)/2-.05){c.put.splice(i,1);if(e.t.free)c.own[e.k]=0;const s=place.freeSpot(e.k);if(s)c.put.push([e.k,...s,...(e.v===undefined?[]:[e.v])])}}}
 C.spot=k=>{if(!room)return null;const e=S().put.map(entry).find(e=>e&&e.k===k);return e?{x:room.x+e.x,y:room.y,z:room.z+e.z,yaw:e.yaw,w:e.t.w,d:e.t.d}:null};
 C.front=k=>{const s=C.spot(k);if(!s)return null;const a=s.d/2+.55;return[s.x+Math.sin(s.yaw)*a,s.z+Math.cos(s.yaw)*a,s.yaw+Math.PI]};
 C.register=(k,o)=>{const[w,dd,h]=o.size||[1,1,.7];T[k]=Object.assign({k,n:o.n||k.toUpperCase(),t:o.d||'',cost:o.cost||{},w,d:dd,h,max:o.max||1,use:'Use',free:o.free?1:0,learn:o.learn,still:o.still},{reg:o});const i=THINGS.findIndex(t=>t.k===k);if(i>=0)THINGS[i]=T[k];else THINGS.push(T[k]);dirty=true;return()=>{if(T[k].obj&&T[k].obj.parent)T[k].obj.parent.remove(T[k].obj);delete T[k];THINGS.splice(THINGS.findIndex(t=>t.k===k),1);dirty=true}};
 C.faces=()=>{if(!isIn())return[];const L=guests.list.slice();const l=G.town&&G.town.louie;if(l&&G.inside.inRoom(l.pos.x,l.pos.z,.3))L.push('LOUIE');const b=G.battle.buddy;if(b&&b.out)L.push(b.data.sp);return L};
 C.redraw=()=>{dirty=true};C.takeDown=async()=>{await G.inside.leave('code');const i=G.home.list.indexOf(home());if(i>=0)return G.home.takeDown(i)};
 C.page=u=>ui.page(u);C.place=(k,word)=>place.start(k,word);
 const place=createPlacing(G,C,{redraw,entry,solids,geo,onWall}),ui=createCottageUI(G,C,{geo,place}),guests=createGuests(G,C,{say,bagOf});C.guests=guests;C._place=place;C._ui=ui;
 /* ---- the room itself ---- */
 const light=o=>{const s=o.sun,h=o.hemi,n=o.night,w=G.sky.wet||0;/* less glare than outside, a warm bounce from the boards */s.intensity*=.8-.28*n;s.color.lerp(WARM,.35*(1-n));h.intensity*=.94-.3*n;h.groundColor.set(n>.5?'#5a4a70':'#b89068');
  let i=1;while(i<TINT.length-1&&TINT[i][0]<o.hour)i++;const a=TINT[i-1],b=TINT[i];tint.copy(a[1]).lerp(b[1],clamp((o.hour-a[0])/(b[0]-a[0]),0,1));if(w>.02)tint.multiply(wetC.copy(GREY).lerp(WHITE,1-w));if(SHELL.views)SHELL.views.color.copy(tint);if(SHELL.patch)SHELL.patch.opacity=.3*(1-n)*(1-w*.8)};
 offInside=G.inside.add({id:'cottage',at:[1200,-40],size:[W,D,H],pace:'walk',eat:EAT,noBond:true,exit:[0,D/2-.05,0,1.2],spawn:[0,D/2-1.05,Math.PI],door:()=>{const r=home();return r?[r.front.x,r.front.z,r.b.yaw||0]:null},light:{dir:[-.62,1,.42],half:6.4,set:light},
  *build(root,r){room=r;yield*shell(root,r);const c=S();for(const p of c.put)if(T[p[0]]&&!T[p[0]].reg){geo(p[0],p[4]);yield}redraw();yield},
  enter(first){room=G.inside.room;const c=S();if(c.cam&&first){P().camYaw=c.cam[0];P().camPitch=c.cam[1]}c.vis.n++;document.getElementById('ui').classList.add('in-ctg');redraw();mend();guests.enter()},
  tick(dt){if(dirty)redraw();{/* over the door: gone as soon as its wall goes, so the way out is a gap */const w=room.walls.find(w=>w.nz>.5);if(w&&room.sides.s.over)room.sides.s.over.visible=w.k>.55}if(place.k)place.update(dt);holding(dt);sitting(dt);bed(dt);facing();guests.update(dt);for(const e of things)if(e.t.reg&&e.t.reg.update)e.t.reg.update(dt,e.t.obj,e);if((visT-=dt)<=0){visT=1;if(d().res.ingot>0)S().iron=1;if(G.sky.isNight&&G.town.louie&&d().party.length&&!S().dog)S().dog=1}},
  late:()=>C.late(),leave(){const c=S();c.cam=[+P().camYaw.toFixed(2),+P().camPitch.toFixed(2)];if(place.k)place.stop();hold=null;ui.ring(0);if(seat)stand('out');document.getElementById('ui').classList.remove('in-ctg','ctg-b');for(const f of offs)f();offs=[];for(const f of lamps)f();lamps=[];guests.leave()}});
 /* after everybody has moved: the body of a Will who sits is on the seat, whatever his feet say */
 const lateDraw=()=>{guests.late();if(!seat||!isIn())return;const r=P().model.root;r.position.set(seat.x,room.y,seat.z);r.rotation.set(0,seat.yaw,0);if(seat.lie)r.position.y=room.y;P().yaw=seat.yaw};
 const load=()=>{S();dirty=true;for(const k in walls){const o=walls[k];if(o.p)o.p=ui.hang(o.p,[],room&&room.sides&&room.sides[k])}};G.on('newgame',load);G.on('loaded',load);G.on('slept',()=>{const c=S();if(isIn()&&G.town.louie&&d().party.length)c.dog=1;setTimeout(mend,0)});
 C.update=dt=>{guests.after(dt);if(isIn())ui.tick(dt);document.getElementById('ui').classList.toggle('ctg-b',!!place.k);document.getElementById('ui').classList.toggle('ctg-s',!!seat)};C.late=lateDraw;
 return C}
