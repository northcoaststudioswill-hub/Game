/* WILL'S OWN MOVES, on his phone. After a fight or two went badly he is tired of holding a carrot; at the desk he opens up the phone, and from then on one button in a
   fight does one thing. He HELPS: opens a guard, shoves, buys a second. The buddies stay the stars. It fills up again by itself. Nothing in the story needs any of it.
   One file a move: tricks-flash.js, tricks-bike.js, tricks-laser.js, tricks-hasbara.js. What you see of it on the glass: ui/ui-tricks.js.

   G.tricks  own {flash:1,...} what he has · cur the one on the button, or null · ready 0..1 · label its short word · name its whole name · fight: a foe is there
             idea 0 not yet, 1 had it, 2 he has been told where to go (the desk) · used how often this one has been used · good: right now it would do something
             learn(id,{quiet}) a new move, at the desk: it goes on the button, the patch note is shown (G.patch.ship if there is one). false: he has it, or no such move
             pick(id) another one on the button · use() does it, true if it goes · list [{id,name,label,art,text}] all four, for a page · stop() · force('idea'|'ready') for tests
   For the desk (job 6): when G.tricks.idea is 1 or 2 and scrap 1 is plugged in, call `await G.tricks.fix('flash')`: he opens the phone up (2.4 s, his hands, a spark), then learn(). Any other move: learn(id). HASBARA has two scraps: the desk counts them and calls learn once.
   The button is USE. While a foe is in the fight it is the phone's: this file runs before core/interact.js and eats the press. A light bomb goes first. Out of a fight it is the phone's
   only where there is nothing to use. Not while he is a buddy, in the water, in the air, frozen or down.
   Events: trick{id,n: how many felt it, out: not in a fight} · trickIdea{} · trickLearned{id}
   Saved: d.tricks={v,own,cur,idea,bad,fights,n:{flash:3}}. Made here on newgame, or on loaded when it is not there: an old save simply starts without a move.

   For the four files: K.start(generator) runs over game time (`yield s` waits, `yield 0` waits a frame and gives back dt). Whatever cuts it short (a menu, a faint, a bond) calls return() on it, so clean up in `finally`. */
import {THREE,part,merge,MAT,GLOWMAT,clamp,angDiff} from '../core/kit.js';import {rbox,cylr} from '../actors/chars-geo.js';import {H,elbow} from '../actors/chars-poses.js';import {NX,NZ,CX} from '../actors/chars-rig.js';import {pose} from './tricks-pose.js';
import {createFlash} from './tricks-flash.js';import {createBike} from './tricks-bike.js';import {createLaser} from './tricks-laser.js';import {createHasbara} from './tricks-hasbara.js';import {createTricksUI} from '../ui/ui-tricks.js';
/* near: 2, 4, 6 s sooner for a buddy that is close to him. floor: he never takes the last fifth of anybody. slow: how long a Guardian's next blow is held up (they run at a fifth of their speed meanwhile,
   the same as after a PERFECT dodge, so a warning on the ground never lies): 1.55 s of it is 1.2 s. bad, most: when he has the idea. low: hearts that count as badly */
export const TUNE={near:2,floor:.2,slow:1.55,bad:2,most:6,low:30,calm:3,out:5};
const {sin,cos,PI}=Math;
/* the carrot, and then the thing in his other pocket */
pose('carrot',(P,c,t)=>{P[NX]+=.2;P[CX]+=.03;P[NZ]+=.05*sin(t*1.4);H(c,1,0,-.03,c.sy-.17*c.q,c.F+.2,-.2,.3,-.2);elbow(c,1,-.9,-1,-.2);c.down=.5});
pose('peek',(P,c,t)=>{const tap=Math.max(0,sin(t*7));P[NX]+=.24;P[CX]+=.05;H(c,1,0,-.05,c.sy-.19*c.q,c.F+.24,.35,.5,-.35);H(c,0,0,.07,c.sy-.19*c.q+tap*.012,c.F+.23-tap*.012,.35,-.55,.4);elbow(c,1,-.9,-1,-.3);elbow(c,0,.9,-1,-.3);c.down=.75});
export function createTricks(G){const P=G.player,B=G.battle,C=B.C,V=()=>new THREE.Vector3(),v=V(),rnd=(a,b)=>a+Math.random()*(b-a);
 const DEF=()=>({v:1,own:{},cur:null,idea:0,bad:0,fights:0,n:{}}),D=()=>G.save.d.tricks||(G.save.d.tricks=DEF()),snd=(n,o)=>{try{G.audio.play(n,Object.assign({pos:P.pos},o))}catch(e){}};
 const left={};let job=null,spent=false,went=0,low=false,fighting=false,quiet=0,goodT=0,opening=false,held=null,carrot=null,game=0;
 /* ---- the phone in his hand: his own old one, big enough to read from behind him ---- */
 let ph=null,glass=null;
 function phone(on,o={}){if(!ph){ph=new THREE.Mesh(merge([part(rbox(.105,.205,.02,{},.22,12,6),'#24222e'),part(rbox(.111,.045,.024,{p:[0,.055,0],r:[0,0,.32]},.12,8,4),'#d8cba4'),part(rbox(.034,.034,.012,{p:[.027,.07,-.012]},.3,8,4),'#14101e'),part(cylr(.011,.011,.014,8,{p:[.027,.07,-.014],r:[PI/2,0,0]}),'#ffe9a0')]),MAT);ph.castShadow=true;
   glass=new THREE.Mesh(part(new THREE.PlaneGeometry(.09,.18),'#e4f6ff'),GLOWMAT);glass.position.z=.0125;ph.add(glass)}
  if(!on){if(ph.parent)ph.parent.remove(ph);return ph}/* null: only hand it over */if(!o)return ph;const{x=0,y=1.1,z=.5,rx=0,ry=PI,rz=0,s=1.55}=o;P.model.root.add(ph);ph.position.set(x,y,z);ph.rotation.set(rx,ry,rz,'YXZ');ph.scale.setScalar(s);return ph}
 /* put something where his hand is right now. side 'L' or 'R'; x, y, z: from the middle of the palm, as he faces */
 const bones={};function grip(o,side,x=0,y=0,z=0){const r=P.model.root,n='hand'+side,b=bones[n]&&bones[n].m===P.model?bones[n].b:(bones[n]={m:P.model,b:P.model.mesh.skeleton.bones.find(q=>q.name===n)}).b;r.updateWorldMatrix(true,true);v.set(0,-.085,.02).applyMatrix4(b.matrixWorld);r.worldToLocal(v);o.position.set(v.x+x,v.y+y,v.z+z)}
 /* where the phone is, in the world */
 const lens=(out,y=0,z=0)=>{ph.updateWorldMatrix(true,false);return out.set(0,y,z).applyMatrix4(ph.matrixWorld)};
 const lead=()=>G.party.lead,near=()=>{const b=lead();if(!b||!(b.hp>0))return 0;try{return clamp(G.party.trust?G.party.trust(b)|0:b.close|0,0,3)}catch(e){return 0}};
 const boss=w=>!!(w&&w.boss&&!w.drone);
 const K={G,P,C,THREE,TUNE,snd,rnd,phone,grip,lens,near,boss,angDiff,clamp,
  fx:C.fx,words:(p,h,t,c='#ffffff',s=1)=>C.fx('number',C.v(p.x,p.y+h,p.z),t,c,s),top:w=>w.height||w.model&&w.model.height||1,
  start(g){if(job)K.stop();job={g,w:0};return true},stop(){const j=job;job=null;if(j)try{j.g.return()}catch(e){console.error('trick',e)}},get busy(){return!!job},
  /* turn him, now, whatever the stick says */
  face(y){P.yaw=y;P.model.root.rotation.y=y},
  pose(n){const m=P.model;if(m.playing!==n&&(!n||m.playing!=='hurt'&&m.playing!=='dodge'))m.play(n)},
  /* one eye shut. face() of the model sets it again every frame, so this lasts exactly as long as it is asked for */
  wink(){const L=P.model.mesh.skeleton.bones;for(const b of L)if(b.name==='eyeR')b.scale.y=.001;else if(b.name==='arcR')b.scale.setScalar(1.15)},
  /* everybody who is in this fight and can feel something */
  foes(){const o=[];for(const w of C.foes)if(C.ok(w)&&!w.freed)o.push(w);return o},
  far:w=>Math.hypot(w.pos.x-P.pos.x,w.pos.z-P.pos.z)-C.rad(w),
  toMe:w=>Math.abs(angDiff(w.yaw,Math.atan2(P.pos.x-w.pos.x,P.pos.z-w.pos.z))),
  /* a Guardian or Bottie: nothing happens to them, only their next blow comes 1.2 s later */
  hold(w){C.slowT=Math.max(C.slowT||0,TUNE.slow);w.model&&w.model.flash&&w.model.flash('#ffffff')},
  tell(id,n){G.emit('trick',{id,n,out:!inFight()})},
  /* pushed away from a point */
  shove(x,z,w,d){C.knock({side:'us',pos:v.set(x,w.pos.y,z).clone()},w,d)},
  /* which way he means: at the foe, else where the camera looks */
  aim(){const t=C.active?C.target():null;return t?Math.atan2(t.pos.x-P.pos.x,t.pos.z-P.pos.z):P.camYaw+PI}};
 const all=[createFlash(K),createBike(K),createLaser(K),createHasbara(K)],by={};for(const m of all)by[m.id]=m;
 const cur=()=>{const d=D();return d.cur&&d.own[d.cur]?by[d.cur]:null},T0=m=>Math.max(4,m.cd-TUNE.near*near());
 const inFight=()=>!!(B.guardian||C.active&&C.foes.length);
 /* a light bomb has the button whenever it is on offer (battle-boss.js puts it there) */
 const bomb=()=>{const b=C.boss&&C.boss.on;return!!(b&&!b.busyScene&&b.w&&b.w.phase!==2&&G.save.d.items.bomb>0)};
 const able=()=>G.playing&&!P.bonded&&!P.frozen&&!P.dead&&P.hp>0&&!P.swimming&&!P.gliding&&P.grounded&&!P.dodging&&!job&&!held;
 /* out of a fight: nobody is in the middle of something, and there is nothing here to use */
 const idle=()=>!(G.story&&G.story.busy)&&!G.ui.talking&&!G.ui.meeting&&!(G.guardians&&G.guardians.event)&&!(G.joins&&G.joins.busy)&&!(G.asks&&G.asks.busy)&&!(G.tales&&G.tales.now)&&!(G.phoneUI&&(G.phoneUI.on||G.phoneUI.rings))&&!(G.bond&&G.bond.busy)&&!opening;
 const T={TUNE,K,get own(){return D().own},get cur(){const m=cur();return m?m.id:null},get idea(){return D().idea},get label(){const m=cur();return m?m.label:''},get name(){const m=cur();return m?m.name:''},get art(){const m=cur();return m?m.art:''},
  get ready(){const m=cur();if(!m)return 0;if(m.once)return spent?0:1;return left[m.id]>0?1-left[m.id]/T0(m):1},get fight(){return inFight()},get bomb(){return bomb()},get used(){const m=cur();return m?D().n[m.id]|0:0},good:false,get busy(){return!!job},
  list:all.map(m=>({id:m.id,name:m.name,label:m.label,art:m.art,text:m.text})),
  use(){const m=cur();if(!m||!able())return false;const f=inFight();if(f&&B.guardian&&C.boss.on&&C.boss.on.busyScene)return false;if(!f&&(!idle()||G.inside&&G.inside.in&&!m.inside))return false;if(!(T.ready>=1)){snd('deny');return false}
   const g=m.act(f);if(!g){snd('deny');return false}try{P.aim&&P.aim.cancel&&P.aim.cancel()}catch(e){}if(m.once&&f)spent=true;else left[m.id]=f?T0(m):TUNE.out;D().n[m.id]=(D().n[m.id]|0)+1;K.start(g);return true},
  pick(id){if(!by[id]||!D().own[id])return false;D().cur=id;return true},
  learn(id,{quiet:q}={}){const m=by[id],d=D();if(!m||d.own[id])return false;d.own[id]=1;d.cur=id;if(d.idea<2)d.idea=2;left[id]=0;G.emit('trickLearned',{id});if(!q)T.ui.note(m);return true},
  /* he opens the phone up. Everything else at the desk is the desk's */
  async fix(id){if(opening||D().own[id]||!by[id])return false;opening=true;const m=P.model,g0=game;try{phone(1,{y:1.03,z:.45,rx:-.75,x:-.01,s:1.15});m.play('peek');const wait=s=>new Promise(r=>{const t=G.time+s;held={t,r}});await wait(.8);snd('tick',{vol:.7});await wait(.55);for(let i=0;i<2;i++){lens(v);C.fx('burst','spark',v.clone(),{color:'#ffe9a0',n:7,size:.6});snd('zap',{vol:.35,rate:1.5});await wait(.35)}snd('craft',{vol:.7});await wait(.45)}finally{held=null;phone(0);m.play(null);opening=false}return g0===game&&T.learn(id)},
  stop:()=>K.stop(),force(k){if(k==='idea'){D().bad=9;quiet=99}else if(k==='ready'){for(const i in left)left[i]=0;spent=false}},update};
 /* ---- the idea. Two fights that went badly, or six, once he can be a buddy at will: then three quiet seconds, and there he stands ---- */
 const patched=()=>G.bond?!!G.bond.on:!!G.save.d.flags.bonded,due=()=>{const d=D();return d.idea===0&&!d.own.flash&&patched()&&(d.bad>=TUNE.bad||d.fights>=TUNE.most)};
 G.on('hurt',()=>{if(inFight()&&!P.bonded&&P.hp<TUNE.low)low=true});G.on('buddyDown',()=>{if(fighting)low=true});G.on('faint',()=>{if(fighting)low=true});
 G.on('battleStart',()=>{fighting=true;low=false;spent=false;for(const k in left)left[k]=0});G.on('battleEnd',()=>{if(!fighting)return;fighting=false;spent=false;for(const k in left)left[k]=Math.min(left[k],TUNE.out);const d=D();if(patched()&&d.idea===0){d.fights++;if(low)d.bad++}low=false;quiet=0});
 function thing(){if(!carrot){carrot=new THREE.Mesh(merge([part(new THREE.ConeGeometry(.034,.2,8),'#ff8a2c',{r:[PI,0,0]}),part(new THREE.ConeGeometry(.012,.1,4),'#58b048',{p:[.012,.14,0],r:[0,0,-.3]}),part(new THREE.ConeGeometry(.012,.12,4),'#6cc450',{p:[-.008,.15,.006],r:[.2,0,.15]}),part(new THREE.ConeGeometry(.01,.09,4),'#4a9c3c',{p:[0,.14,-.012],r:[-.35,0,0]})]),MAT);carrot.castShadow=true}return carrot}
 const say=(t,s)=>{try{return G.voice&&G.voice.over('WILL',t,{t:s,now:1,far:99})}catch(e){return false}};
 function*moment(){const m=P.model,c=thing();try{m.root.add(c);c.position.set(-.03,1.12,.42);c.rotation.set(.5,0,.35);c.scale.setScalar(1.25);m.play('carrot');snd('pick',{vol:.4});/* he turns to you, if he is standing about anyway */const turn=dt=>{if(Math.hypot(P.vel.x,P.vel.z)<.3)K.face(P.yaw+angDiff(P.yaw,P.camYaw+.4)*(1-Math.exp(-7*dt)))},hold=function*(t){while(t>0){const dt=yield 0;t-=dt;turn(dt);if(c.parent)grip(c,'R',.005,.07,.02)}};yield*hold(.7);
   /* LORE, his own thought */say("I'm standing here holding a carrot.",2.8);yield*hold(3);D().idea=1;G.emit('trickIdea',{});m.root.remove(c);snd('munch');yield*hold(.35);
   phone(1,{y:1.03,z:.45,rx:-.75,x:-.01,s:1.15});m.play('peek');snd('tick',{vol:.5});yield*hold(.5);/* ours */say('The phone has a flash. The carrot does not.',2.8);yield*hold(2.9)}finally{m.root.remove(c);phone(0);if(m.playing==='carrot'||m.playing==='peek')m.play(null)}}
 function mind(dt){const d=D();if(d.idea===1){/* told once where to go. A fight in between only makes it later */if(able()&&!inFight()&&idle()&&!G.ui.bannerOn&&!(G.voice&&G.voice.busy)&&(quiet+=dt)>.4){d.idea=2;T.ui.tell()}return}
  if(!due()||!able()||inFight()||C.calmFor<TUNE.calm||!idle()||G.ui.bannerOn||G.visits&&G.visits.now||G.voice&&G.voice.busy||P.aim&&P.aim.active){quiet=0;return}if((quiet+=dt)<TUNE.calm&&quiet<90)return;quiet=0;K.start(moment())}
 /* the stand-in for the desk, while there are no scraps in this tree: the box in the cottage */
 G.on('box',()=>{if(!G.scraps&&D().idea>=1&&!D().own.flash)T.fix('flash')});
 /* ---- every frame ---- */
 const step=dt=>{const j=job;j.w-=dt;let n=0;while(job===j&&j.w<=0){let r;try{r=j.g.next(dt)}catch(e){console.error('trick',e);j.g.return&&j.g.return();job=null;return}if(r.done){if(job===j)job=null;return}if(!r.value){j.w=0;return}j.w+=r.value;if(++n>20)return}};
 function update(dt){if(held&&G.time>=held.t){const r=held.r;held=null;r()}
  if(!G.playing){if(job&&G.mode!=='menu')K.stop();for(const m of all)m.tick&&m.tick(0,false);return}
  for(const k in left)if(left[k]>0)left[k]=Math.max(0,left[k]-dt);
  const m=cur(),I=G.input,f=inFight();
  if(job){if(P.dead||P.bonded||P.swimming||P.dodging)K.stop();else step(dt)}
  if(m&&!P.bonded&&!P.frozen&&I.pressed('act')){if(f){if(!bomb()){I.eat('act');T.use()}}else if(!G.interact.now&&!opening&&T.ready>=1&&able()&&idle()&&!(P.aim&&P.aim.active)){if(T.use())I.eat('act')}}
  for(const q of all)q.tick&&q.tick(dt,true);
  if((goodT-=dt)<=0){goodT=.2;T.good=!!(m&&f&&T.ready>=1&&able()&&m.good&&m.good())}
  mind(dt);T.ui.update(dt)}
 T.ui=createTricksUI(G,T);
 const fresh=()=>{K.stop();game++;for(const k in left)delete left[k];spent=low=fighting=false;quiet=0;for(const m of all)m.reset&&m.reset()};
 G.on('newgame',()=>{fresh();G.save.d.tricks=DEF()});G.on('loaded',()=>{fresh();const d=D(),q=DEF();for(const k in q)if(d[k]===undefined)d[k]=q[k]});G.on('faint',()=>K.stop());G.on('bond',()=>K.stop());
 return T}
