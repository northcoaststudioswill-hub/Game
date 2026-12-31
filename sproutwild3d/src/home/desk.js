/* G.desk: Will's computer, in the cottage (docs/COMPUTER.md D). It stands the moment its parts come home ('relayHome', job 5), crashes once, hums, and ships BOND v1.0.
     on it stands · open(view) · close() · page: what is on the glass now, or null · tile({id,name,art,when,page}) an icon on its desktop. page({close,focus}) gives an element 296 wide that never scrolls; its buttons carry _f, _key, _go
     duck(line) what the duck knows next · play(gameId,uid) into a little game (desk-games.js) · games the door to them · up(o) put it up now · cast(o) who comes to look at a picture: ids · dismiss() they go
     force('up'|'huh'|'boot'|'sav') tests
   How it looks: desk-model.js. The glass, big: ui/ui-desk.js. What is on the scraps: scraps.js.
   Events: desk{} it stands · huh{} · pictureSeen{id} from scraps.js
   Saved in d.desk={v:1,on,boot 1: it has crashed and been fixed,huh,noise,games:{two_hills:{t,m:[1,0,0],by,day}},day the last day he was in the cottage}. Every line in here is OURS unless it says so. */
import {THREE,clamp,angDiff} from '../core/kit.js';import {deskModel} from './desk-model.js';import {createDoor} from './desk-games.js';import {createDeskUI} from '../ui/ui-desk.js';import {SAY,SAV} from './scraps-list.js';
const BY='desk',CORE={ERIN:1,MARCUS:1,LOUIE:1,WILL:1};
export function createDesk(G){
 const P=G.player,D=()=>{const d=G.save.d;let o=d.desk;if(!o||typeof o!=='object')o=d.desk={v:1,on:0,boot:0,huh:0,noise:0,games:{},day:0};o.games=o.games||{};return o},snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}},fx=(n,...a)=>{try{return G.fx[n]&&G.fx[n](...a)}catch(e){}},v=new THREE.Vector3(),w=new THREE.Vector3();
 let M=null,run=0,busy=false,zoom=0,view=null,wantUp=false,bootT=0,huhT=0,outT=0,sav=0,duckLine='',napT=0,glow=null,dogT=9;const tiles=[],guests=[];
 /* game time as promises. A new game or a load leaves them hanging for good */
 const naps=[],wait=s=>new Promise(ok=>naps.push([G.time+s,ok]));let hurry=false;const nap=()=>{for(let i=naps.length-1;i>=0;i--)if(G.time>=naps[i][0]||hurry)naps.splice(i,1)[0][1]()};
 const isIn=()=>!!(G.inside&&G.inside.in==='cottage'),spot=()=>G.cottage&&G.cottage.spot('desk'),calm=()=>G.mode==='play'&&!P.dead&&!P.frozen&&!(G.story&&G.story.busy)&&!G.ui.talking&&!G.ui.meeting&&!(G.battle&&G.battle.active)&&!(G.inside&&G.inside.busy)&&!(G.patch&&G.patch.on)&&!(G.voice&&G.voice.busy);
 const say=(id,t,o)=>{try{/* over() is silent in a scene */if(G.mode==='scene'){G.voice.play([[id,t]],{scene:1,far:40}).catch(()=>{});return true}return G.voice.over(id,t,Object.assign({now:1,far:40},o))}catch(e){return false}},npc=id=>G.town&&G.town.npcs[id];
 /* a point of the desk, in the world */
 const at=(x,y,z,o=v)=>{const s=spot();if(!s)return null;const c=Math.cos(s.yaw),n=Math.sin(s.yaw);return o.set(s.x+x*c+z*n,s.y+y,s.z-x*n+z*c)};
 /* ---- it stands ---- */
 const model=()=>{if(!M){M=deskModel();M.root.name='desk'}return M.root};
 G.on('ready',()=>{if(!G.cottage)return;G.cottage.register('desk',{n:'THE COMPUTER',d:'A door on two trestles.',size:[1.8,.8,.75],free:1,max:1,make:model,label:'The computer',use:()=>{if(D().boot)S.open()},update:dt=>{if(!M)return;const h=D();if(h.boot&&M.mode==='off')M.screen('desk');if(M.mode==='desk')M.set({n:G.scraps?G.scraps.waiting:0,run:h.huh&&S.games.ready});M.tick(dt)}});
  G.cottage.picture=id=>G.scraps?G.scraps.pics.square(id):null});
 function up(o={}){const d=D();if(d.on)return false;d.on=1;if(G.scraps&&!G.scraps.have(1))G.scraps.give(1,{quiet:1});if(M)M.screen('off');if(G.cottage)G.cottage.give('desk');G.emit('desk',{});G.save.write();return true}
 /* ---- the first time it runs: a cursor, one crash, a hum ---- */
 async function boot(){if(busy||!isIn()||!spot())return;const my=run;busy=true;hurry=false;const f=G.cottage.front('desk'),s=spot();G.setMode('scene');P.frozen=true;P.vel.set(0,0,0);try{
   const from=Math.hypot(P.pos.x-f[0],P.pos.z-f[1]);if(from>.6){P.pos.x=f[0];P.pos.z=f[1]}P.yaw=f[2];M.screen('off');
   const a=at(.95,1.62,1.75,new THREE.Vector3()),b=at(-.1,1.0,-.05,new THREE.Vector3());P.shot({pos:a,look:b,t:.5});fx('burst','dust',at(0,.1,.3),{n:18,size:1});snd('thud',{pos:s});P.model.play('kneel');await wait(.8);snd('build',{pos:s,vol:.5});await wait(.5);P.model.play(null);snd('plug',{pos:s});fx('burst','spark',at(-.42,.3,.2),{color:'#a8f0ff',n:8,size:.6});await wait(.35);if(my!==run)return;
   M.screen('cursor');snd('deskon',{pos:s});P.model.play('tend');await wait(1);M.screen('type',{text:'> hello\n> hello???',cps:13});await wait(1.5);if(my!==run)return;
   M.screen('crash');snd('crash',{pos:s});fx('shake',.25);fx('burst','puff',at(-.42,.55,.1),{color:'#8a8a98',n:9,size:.8});P.model.play('hurt');await wait(1.25);if(my!==run)return;/* the oldest repair there is */P.model.play('attack');snd('thud',{pos:s,vol:.8});await wait(.3);fx('shake',.15);
   M.screen('desk');snd('patch',{vol:.6});fx('ring',at(-.1,.1,.4),{color:'#8ff0d8',r:2.4,t:.7});P.model.play('cheer');say('WILL',SAY.alive);await wait(2.3);
   /* whoever is there */const L=['MARCUS','DEREK','ERIN'].filter(id=>{const n=npc(id);return n&&n.model&&!n.hidden&&G.inside.inRoom(n.pos.x,n.pos.z,.3)});if(L.includes('MARCUS')){say('MARCUS',SAY.seen[0]);for(const id of L)npc(id).model.play('cough');P.model.play('cough');await wait(2.2)}
  }catch(e){console.error('desk',e)}if(my!==run)return;hurry=false;D().boot=1;M.screen('desk');P.model.play(null);P.shot(null,.6);P.frozen=false;G.setMode('play');busy=false;G.save.write();if(G.bond&&G.bond.patch)G.bond.patch()}
 /* ---- sitting down: over his shoulder to the glass ---- */
 function open(where){if(view||zoom||busy||!isIn()||!spot()||!D().boot||G.mode!=='play')return false;const m=M.glass,a=at(m[0],m[1]+.02,m[2]+(innerWidth<innerHeight?1.05:.6),new THREE.Vector3()),b=at(m[0],m[1],m[2],new THREE.Vector3());P.frozen=true;P.vel.set(0,0,0);const f=G.cottage.front('desk');P.yaw=f[2];P.model.play('tend');P.shot({pos:a,look:b,t:.5});zoom=.44;view=where||'home';snd('tick');return true}
 function close(){if(!view)return;view=null;zoom=0;ui.hide();P.model.play(null);if(P.model.root)P.model.root.visible=true;P.shot(null,.45);P.frozen=false;if(G.mode==='menu')G.setMode('play');for(const k of['act','jump','throw','dodge','bond','menu','map','sneak'])G.input.eat(k);snd('close',{vol:.5});outT=9;G.save.write()}
 /* ---- who comes to look. They are in the room before he turns round ---- */
 const met=id=>!!CORE[id]||!!(G.life&&G.life.D&&G.life.D.met&&G.life.D.met[id]);
 const here=id=>{if(id==='LOUIE'){const l=G.town&&G.town.louie;return!!(l&&l.model&&G.save.d.party.length)}const n=npc(id);return!!n&&!n.none&&(guests.includes(id)||!n.hidden&&isIn()&&G.inside.inRoom(n.pos.x,n.pos.z,.4))};
 const may=id=>{if(id==='BIBI'&&!G.save.d.flags.dome)return false;const h=G.sky.hour;if(id!=='ERIN'&&(h<7||h>=22.5))return false;const L=G.phoneUI&&G.phoneUI.line,g=L&&L.gone;if(g&&g.id===id)return false;return true};
 /* places on the floor round the desk, for people who stand and stare */
 const SPOTS=[[1.05,.95],[-1.1,1.0],[1.5,1.6],[-1.55,1.7]];
 function take(id,door,where){if(here(id)&&!where)return true;const n=npc(id);if(!n||n.none||!met(id)||!may(id)||!G.life||!isIn())return false;const R=G.inside.room;let x,z,yaw;if(door){[x,z]=[R.x,R.z+2.93];yaw=Math.PI}else{const s=spot();let q=null;for(const[a,b]of where?[where]:SPOTS){const c=at(a,0,b,w);const X=clamp(c.x,R.x-3.4,R.x+3.4),Z=clamp(c.z,R.z-2.4,R.z+2.3);if(Math.hypot(X-P.pos.x,Z-P.pos.z)<.65||guests.some(g=>{const m=npc(g);return m&&Math.hypot(m.pos.x-X,m.pos.z-Z)<.7})||G.cottage.things.some(e=>!e.t.flat&&e.k!=='desk'&&Math.abs(X-R.x-e.x)<e.w/2+.22&&Math.abs(Z-R.z-e.z)<e.d/2+.22))continue;q=[X,Z];break}if(!q)return false;[x,z]=q;const g=at(-.1,0,0,w);yaw=Math.atan2(g.x-x,g.z-z)}
  /* somebody who is in the room anyway stays where he is */if(!G.life.claim(id,BY)){if(!here(id))return false;/* at home already: one step over, and still a guest of the house */if(where)G.life.put(id,[x,z,yaw],{});return true}if(!G.life.put(id,[x,z,yaw],{})){G.life.release(id,BY);return false}if(!guests.includes(id))guests.push(id);const n2=npc(id);n2._dk={door:!!door};return true}
 /* back to their day: beside the doorstep, as cottage-guests.js does it */
 function home(id){const i=guests.indexOf(id);if(i<0)return;guests.splice(i,1);const n=npc(id);if(!n||n.by!==BY)return;n.turn=null;const r=G.home.list.find(r=>r.b.k==='cottage');if(r){const a=r.b.yaw||0,o=(i%2?1.5:-1.5)*(1+i*.3);G.life.put(id,[r.front.x+Math.cos(a)*o+Math.sin(a)*.6,r.front.z-Math.sin(a)*o+Math.cos(a)*.6,a],{})}G.life.release(id,BY)}
 async function walkOut(id){const n=npc(id);if(!n||n._dk&&n._dk.going)return;/* he never came in, so he only goes */if(n._dk&&n._dk.door){snd('door',{pos:n.pos,vol:.6});return home(id)}n._dk={going:1};const R=G.inside.room,my=run;if(R&&isIn()&&G.life.send)try{await G.life.send(id,[[R.x,R.z+1.9],[R.x,R.z+2.75]],{speed:1.9})}catch(e){}if(my!==run)return;if(guests.includes(id)){if(isIn())snd('door',{pos:n.pos,vol:.6});home(id)}}
 const dismiss=()=>{for(const id of guests.slice())home(id)};
 /* cast({see,with,at,alone}) -> who can see it now */
 function cast(c){const L=[];if(c.at==='screen'){if((G.save.d.visits&&G.save.d.visits.n>0)||(G.save.d.sigils||[]).length)L.push(c.see)}else if(c.see==='LOUIE'?here('LOUIE'):take(c.see,c.at==='door'))L.push(c.see);if(!L.length)return L;for(const id of c.with||[])if(id==='LOUIE'?here(id):take(id))L.push(id);
  /* the two of them alone with the wedding */if(c.alone)for(const id of guests.slice())if(id!==c.see)home(id);return L}
 /* ---- "...Huh." ---- */
 let bed=null;function lay(){if(bed){const a=G.battle&&G.battle.buddy;if(a&&a.model)a.model.root.visible=true;bed.dispose&&bed.dispose();bed.root.parent&&bed.root.parent.remove(bed.root);bed=null}}
 async function huh(){const d=D(),lead=G.party.lead,b=lead||G.save.d.party[0];if(busy||!b||!isIn()||!spot())return;const my=run;busy=true;d.huh=1;let push=0;const cut=()=>Math.hypot(G.input.move.x,G.input.move.y)>.3;
  try{lay();bed=G.creatures.make(b.sp,{dark:0});const k=Math.min(1,.62/Math.max(.3,bed.height||.7));bed.root.scale.setScalar((bed.root.scale.x||1)*k);const q=at(M.sleep[0],0,M.sleep[1]+.12,new THREE.Vector3());bed.root.position.copy(q);bed.root.rotation.y=spot().yaw+.5;if(!bed.root.parent)G.scene.add(bed.root);bed.play('sleep');
   const st=at(-.5,0,1.0,new THREE.Vector3());P.pos.x=st.x;P.pos.z=st.z;P.yaw=Math.atan2(q.x-st.x,q.z-st.z);G.setMode('scene');P.frozen=true;P.vel.set(0,0,0);P.model.play(null);const erin=take('ERIN',false,[.98,.8]),en=npc('ERIN'),glass=at(-.12,1.1,.1,new THREE.Vector3());if(erin&&en)en.turn={x:P.pos.x,z:P.pos.z};
   P.shot({pos:at(.4,1.42,innerWidth<innerHeight?3.6:2.75,new THREE.Vector3()),look:at(.16,.74,0,new THREE.Vector3()),t:0});P.model.lookAt&&P.model.lookAt(q);let armed=!cut(),out=false,told=false,talk=null;const end=G.time+13;
   const T=[[.7,glass],[1.4,q]];let i=0;const t0=G.time;while(G.time<end&&!out){await wait(.02);if(my!==run)return;if(!cut())armed=true;else if(armed||(push+=.033)>.6)out=true;if(i<T.length&&G.time-t0>T[i][0])P.model.lookAt&&P.model.lookAt(T[i++][1]);if(!told&&G.time-t0>1.9){told=true;talk=G.voice.play(erin?SAY.huh:SAY.huh.slice(0,1),{scene:1,far:40,need:()=>busy&&my===run?true:'cut'}).then(()=>wait(.4)).then(()=>{talk=0},()=>{talk=0})}if(told&&talk===0)break}if(out&&G.voice.stop)G.voice.stop()}catch(e){console.error('huh',e)}
  if(my!==run)return;lay();P.model.lookAt&&P.model.lookAt(null);P.shot(null,.5);P.frozen=false;if(G.mode==='scene')G.setMode('play');busy=false;outT=6;G.emit('huh',{});G.save.write()}
 /* ---- somebody asks Sav about the pictures. Once, wherever they stand (WILL's lines) ---- */
 function askSav(dt){const s=G.save.d.scraps;if(!s||s.sav||!G.scraps||!G.scraps.savDue||(sav-=dt)>0)return;sav=.7;const n=npc('SAV');if(!n||n.none||n.hidden||n.by||!calm())return;const d=Math.hypot(n.pos.x-P.pos.x,n.pos.z-P.pos.z);if(d>7.5||isIn())return;let who='WILL',bd=11;for(const id in G.town.npcs){if(id==='SAV'||id==='LOUIE'||id==='RUBY'||id==='BOTTIE')continue;const m=npc(id);if(!m||m.hidden||m.none||m.asleep||m.by)continue;const e=Math.hypot(m.pos.x-n.pos.x,m.pos.z-n.pos.z);if(e<bd){bd=e;who=id}}
  s.sav=1;G.voice.play([[who,SAV.ask,{wait:.3}],['SAV',SAV.say,{face:'neutral'}]],{far:30}).then(r=>{if(r==='cut')s.sav=0;else G.save.write()},()=>{s.sav=0})}
 const S={get on(){return!!D().on},get ready(){return!!(D().on&&D().boot)},get page(){return view&&!zoom?ui.view:null},get busy(){return busy},D,open,close,up,cast,dismiss,here,at,
  tile(t){const i=tiles.findIndex(q=>q.id===t.id);if(i>=0)tiles[i]=t;else tiles.push(t);return()=>{const j=tiles.indexOf(t);if(j>=0)tiles.splice(j,1)}},get tiles(){return tiles.filter(t=>{try{return!t.when||t.when()}catch(e){return false}})},
  duck(l){duckLine=l||''},get line(){return duckLine},play:(id,uid)=>S.games.go(id,uid),screen:(k,o)=>M&&M.screen(k,o),
  force(k){if(k==='up'){up();return true}if(k==='boot'){D().boot=0;bootT=.01;return true}if(k==='huh'){D().huh=0;huhT=.01;return true}if(k==='ready'){up();D().boot=1;return true}if(k==='sav'){sav=0;return true}},
  update(dt){nap();const d=D();if(G.mode==='title')return;if(zoom>0){if((zoom-=dt)<=0){zoom=0;if(view&&isIn()&&G.mode==='play'){G.setMode('menu');ui.show(view)}else if(view)close()}}if(view&&!zoom)ui.update(dt);
   if(busy&&G.mode==='scene'&&!hurry&&bootT<=0&&d.boot===0&&(G.input.pressed('act')||G.input.pressed('jump')))hurry=true;
   if(bed){bed.update(dt);/* it is the one that walks with him: not twice in one room */const a=G.battle.buddy;if(a&&a.model)a.model.root.visible=false}
   if(wantUp&&G.cottage&&(G.mode==='play'||G.mode==='scene')){wantUp=false;up()}
   if(d.on&&!d.boot&&isIn()&&!busy){if(calm()){bootT-=dt;if(bootT<=0){bootT=0;boot()}}else bootT=Math.max(bootT,.35)}
   else if(d.boot&&!d.huh&&(G.save.d.sigils||[]).length>=2&&isIn()&&!busy&&!view){if(calm()){huhT-=dt;if(huhT<=0)huh()}else huhT=Math.max(huhT,.5)}
   /* the screen lights the room, and Louie has found out that the thing under it is warm */const lit=d.boot&&isIn();if(lit&&!glow){const a=at(-.12,1.15,.55);if(a)glow=G.sky.addGlow(a.clone(),{color:'#7fe8dc',r:2.6,k:.34,flicker:.02})}else if(!lit&&glow){glow();glow=null}
   if(lit&&!busy&&!view&&G.mode==='play'&&dogT>0&&(dogT-=dt)<=0){const l=G.town&&G.town.louie,a=l&&here('LOUIE')&&!G.sky.isNight&&at(.05,0,.2);if(a)l.go(a.x,a.z,{act:'sleep',t:26,run:2.2,face:spot().yaw})}
   if(isIn())d.day=G.sky.day;else if(d.boot&&!d.huh&&!d.noise&&(G.save.d.sigils||[]).length>=2&&G.sky.day>d.day+1&&(napT-=dt)<0){napT=1;const e=npc('ERIN');if(e&&!e.hidden&&calm()&&Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)<9&&say('ERIN',SAY.noise,{t:2.6}))d.noise=1}
   if(guests.length&&!view&&!busy&&isIn()&&(outT-=dt)<=0)for(const id of guests)walkOut(id);askSav(dt);S.games.update&&S.games.update(dt)}};
 const ui=createDeskUI(G,S);S.ui=ui;S.games=createDoor(G,S);
 /* a buddy that sleeps under the desk is not also standing beside it */
 const reset=()=>{run++;naps.length=0;busy=false;view=null;zoom=0;hurry=false;ui.hide();guests.length=0;lay();wantUp=false;bootT=.8;huhT=1.6;D();if(M)M.screen('off');if(G.save.d.relay&&G.save.d.relay.home&&!D().on)wantUp=true};G.on('newgame',reset);G.on('loaded',reset);
 G.on('relayHome',()=>{wantUp=true;bootT=.5});G.on('inside',o=>{if(o.id==='cottage'){bootT=.7;huhT=1.5;dogT=14}else{if(view)close();dismiss();lay();if(busy){run++;naps.length=0;busy=false;P.frozen=false;P.shot(null,.3);if(G.mode==='scene')G.setMode('play')}}});G.on('slept',()=>{for(const id of guests.slice()){const n=npc(id);if(!n||n.by!==BY)guests.splice(guests.indexOf(id),1)}dismiss()});
 /* a tree without the relay room: the box in the cottage has done the patching (bond.js), so the desk comes with it */
 G.on('bondPatch',()=>{if(!G.relay&&G.cottage&&G.cottage.S().box)wantUp=true});
 return S}
