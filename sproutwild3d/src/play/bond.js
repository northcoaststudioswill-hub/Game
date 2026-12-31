/* G.bond: whether you may be your buddy at all (docs/COMPUTER.md A). player-bond.js is HOW it is done, this file is WHETHER.
   st 'new'   before the first time. In a fight the old phone buzzes and a torn message stands by the button: press it and you ARE your buddy for ten seconds, far too strong (the taste)
      'torn'  it threw you out. The button is grey, its letters are wrong, "...I can fix that."
      'on'    BOND v1.0 is in. A buddy lets you in from trust 1 on (G.party.trust)
   on  patched · torn · busy (a crash, a patch or its first words are running: the story waits) · tasting · live (the message is up in this fight) · over (the story's step is done) · clock seconds since the press
   may(b,o) -> '' yes, or 'new' 'torn' 'trust' 'inside'.  o.favor: somebody asked you for it, then trust does not matter        ask(b,o) -> what B.start should do, or false when it was refused (and shown)
   gift(wait) the opening, ERIN holds the phone out        patch({quiet}) · next null or ()=>({text,pos})|null: the goal between the cottage and the patch, set by whoever owns the way there · force('taste'|'torn'|'patch') for tests
   Events: phoneGiven (story.js) · bondBuzz{buddy} bondTaste{buddy} bondTorn{buddy} bondRefused{buddy,need} bondPatch · from party.js moment, closer
   Saved in d.bond={v:1,st,buzz fights it buzzed in,t seconds,all 1: everybody trusts you (tests),who uid of the first one,said the words after the crash are over,did you bonded since the patch,told MARCUS has explained it,old,how}
   How it looks: ui/ui-glitch.js. The sheet: ui/ui-patch.js. Every spoken line in here is OURS unless it says so. */
import {THREE,clamp,angDiff,part,mesh,box} from '../core/kit.js';import {TYPES,sp as spOf} from '../core/data.js';import {badSpot} from './wild-sense.js';import {createGlitch} from '../ui/ui-glitch.js';
export const TASTE=10,FAST={walk:1.5,run:1.55,jump:1.3,cd:.45},POWER=3.4;
const BEFORE=['wake','berries','starter','meadow','first','bond'],GANG=['PEBBLIT','FERNFANG'],START=['CUYAPUP','CUYAFLARE','BESSLING','BESSIE','GRASSKIN','MOSSMAN'];
/* ours: what MARCUS takes them for */
const ANIMAL={CUYAPUP:'dog',CUYAFLARE:'dog',BESSLING:'fish',BESSIE:'fish',GRASSKIN:'ape',MOSSMAN:'ape',CINDERCAP:'mushroom',PEBBLIT:'rock',FERNFANG:'wolf',DRIZZLET:'puddle',ZIPWIG:'bug',PECKLET:'chicken',LUCKNUT:'nut',CODPIECE:'cod',LANTERNWISP:'lamp',CLOVERIMP:'goblin',MELONKIN:'melon',MAGMOSS:'boulder',TIDEBUD:'salad'};
/* ours: the two sheets */
export const V1={v:'BOND v1.0',lines:['FIXED: keeper falls out of animal.','CHANGED: the animal has to like you first. Fair.','KNOWN ISSUE: smell.']},HOW={v:'BOND v1.0',lines:['FIXED: nothing. You have been doing this for weeks without it. HOW.']};
export function createBond(G){
 const P=G.player,V=()=>new THREE.Vector3(),v=V(),snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}},fx=(n,...a)=>{try{return G.fx[n]&&G.fx[n](...a)}catch(e){}},rnd=(a,b)=>a+Math.random()*(b-a);
 const isOld=d=>!!(d.flags&&d.flags.bonded)||!BEFORE.includes(d.quest),st=()=>{const d=G.save.d;return d.bond?d.bond.st:isOld(d)?'on':'new'},D=()=>{const d=G.save.d;return d.bond||(d.bond=isOld(d)?{v:1,st:'on',buzz:0,t:0,all:0,old:1}:{v:1,st:'new',buzz:0,t:0,all:0})};
 const actor=()=>{const a=G.battle&&G.battle.C&&G.battle.C.buddy;return a&&a.out&&a.model?a:null},all=()=>G.save.d.party.concat(G.save.d.box),byUid=u=>all().find(b=>b.uid===u)||null,nm=b=>b.nick||b.sp;
 const calm=()=>G.playing&&!P.dead&&!P.frozen&&!(G.story&&G.story.busy)&&!G.ui.meeting&&!G.ui.talking&&!(G.joins&&G.joins.busy)&&!(G.guardians&&G.guardians.event),fighting=()=>!!(G.battle.active&&!G.battle.guardian&&!(G.battle.C.boss&&G.battle.C.boss.on)),inn=()=>!!(G.inside&&G.inside.in);
 const Gl=createGlitch(G);let run=0,live=false,fightT=0,msgT=0,pend=0,stepT=0,gang=null,gangT=0,busy=false,words=0,pulseT=0,saveT=0,selfT=0,kneeT=0,boxT=0,beaten=[];
 /* ---- game time as promises. A new game or a load leaves them hanging for good, so no old scene goes on ---- */
 const naps=[],wait=s=>new Promise(ok=>naps.push([G.time+s,ok])),until=(f,m=9)=>new Promise(ok=>naps.push([G.time+m,ok,f]));
 const nap=()=>{for(let i=naps.length-1;i>=0;i--){const n=naps[i];if(G.time>=n[0]||n[2]&&n[2]())naps.splice(i,1)[0][1]()}};
 const scene=async f=>{if(busy)return;busy=true;const my=run;G.setMode('scene');P.frozen=true;try{await f()}catch(e){console.error('bond',e)}if(my!==run)return;P.frozen=false;P.model.play(null);P.model.lookAt&&P.model.lookAt(null);P.shot(null,.7);if(G.mode==='scene'||G.mode==='talk')G.setMode('play');busy=false};
 /* ---- the one place that decides ---- */
 /* a favor that turns you into somebody is running (asks.js K.light): his own button counts as well as theirs */
 const asked=()=>{const r=G.asks&&G.asks._&&G.asks._.run;return!!(r&&r.full)};
 const may=(b,o)=>{if(inn()&&G.inside.noBond!==false)return'inside';const s=st();if(s!=='on')return s;return o&&o.favor||asked()||G.party.trust(b)>=1?'':'trust'};
 function ask(b,o){const w=may(b,o);if(!w)return o||{};if(w==='new'&&(live||o&&o.taste))return{...o,taste:1};if(o&&o.stand)return false;if(w==='torn')stripe(b);else if(w==='trust')shy(b);return false}
 /* ---- the phone buzzes: six seconds into a fight, or at once when it gets tight ---- */
 function buzz(){const b=G.party.lead,d=D();live=true;d.buzz++;msgT=0;G.emit('bondBuzz',{buddy:b})}
 const hush=()=>{live=false;Gl.note(null)};
 function watch(dt){const b=G.party.lead,f=fighting()&&!P.bonded&&!P.dead;if(!f){if(live&&!P.bonded)hush();if(!G.battle.active)fightT=0;return}if(!(G.save.d.shown>0))return;fightT+=dt;if(!b||!(b.hp>0)){if(live)hush();return}if(!live){if(fightT<6&&P.hp>=P.maxHp/2)return;buzz()}
  /* five seconds up, two and a half away */
  if(msgT<=0){msgT=7.5;Gl.note('found',b.sp,5);snd('glitch_buzz',{vol:.9});G.input.rumble&&G.input.rumble(.5,.25)}msgT-=dt}
 /* ---- ten seconds ---- */
 let taste=null;
 G.on('bond',({buddy})=>{const d=D();if(!G.player.tasting){if(st()==='on')d.did=1;return}d.who=buddy.uid;taste={b:buddy};live=false;Gl.note(null);beaten=[];const a=G.battle.C.buddy;G.battle.C.buff(a,'atk',POWER,TASTE+2);snd('glitch_in',{pos:P.pos});G.emit('bondTaste',{buddy})});
 function ride(dt){/* every blow is a strong one and none has to rest. Nothing can hurt you, and nobody dies of it: they stop at a third of their health and sit down */
  P.invuln=Math.max(P.invuln,.5);G.battle.free=4;Gl.ride(P.bondEnergy);for(const w of G.battle.foes){if(w.boss||w.guardian)continue;w.spare=1;if(w.hp<=Math.ceil(w.maxHp*.34)&&!(w.down>0)){G.battle.C.lie(w);if(!beaten.includes(w))beaten.push(w)}else if(w.down>0&&w.down<3)w.down=w.stagger=4}}
 G.on('unbond',({buddy,why})=>{if(!taste)return;taste=null;for(const w of G.battle.foes)w.spare=0;G.battle.free=0;Gl.ride(null);if(why==='reset')return;const d=D();d.st='torn';d.who=buddy.uid;pend=0;G.emit('bondTorn',{buddy});G.save.d.flags.bonded=1;/* something else took you out of it (a trip): only the words are still owed */if(why==='torn')scene(()=>crash(buddy));else words=3});
 /* what lies there goes on lying till you have had time to light it; then it has had enough and runs */
 function tend(dt){for(let i=beaten.length-1;i>=0;i--){const w=beaten[i];if(w.gone||w.state!=='fight'||!(w.hp>0)){w.spare=0;beaten.splice(i,1);continue}if(taste||busy)continue;if(!(w.down>.4)){beaten.splice(i,1);w.spare=0;w.down=w.stagger=0;w.fought=0;w.state='flee';w.act='run';w.sign='spotted';w.t=4;w.far=24;w.caught=0;w.animT=0}}}
 /* ---- thrown out ---- */
 async function crash(b){const my=run,m=P.model,a=actor(),wet=P.swimming,y=P.yaw,from=P.pos.clone(),H=G.phoneUI&&G.phoneUI.H;Gl.tear(b.sp);snd('glitch_out');fx('shake',.5);G.input.rumble&&G.input.rumble(1,.4);P.invuln=4;
  if(!wet){P.grounded=false;P.vel.set(-Math.sin(y)*4.6,5.2,-Math.cos(y)*4.6)}m.play('hurt');fx('burst','spark',v.copy(from).setY(from.y+1),{color:'#7ee7ff',n:16});
  /* it stands where the two of you were, and looks */
  const put=()=>{if(!a||!a.model)return;a.pos.x=from.x;a.pos.z=from.z;a.yaw+=angDiff(a.yaw,Math.atan2(P.pos.x-from.x,P.pos.z-from.z))*.2;const r=a.model.root;r.visible=true;r.position.set(a.pos.x,a.pos.y,a.pos.z);r.rotation.set(0,a.yaw,0);a.model.lookAt&&a.model.lookAt(v.set(P.pos.x,P.pos.y+1,P.pos.z))};if(a){a.pos.copy(from);if(!wet)a.pos.y=G.world.groundAt(from.x,from.z,from.y+.8);a.yaw=y}
  let smoke=false,st=0;each=dt=>{put();P.yaw+=angDiff(P.yaw,Math.atan2(from.x-P.pos.x,from.z-P.pos.z))*Math.min(1,dt*8);if(smoke&&(st-=dt)<=0){st=.24;const q=H&&H.prop&&H.prop.parent?H.prop.getWorldPosition(v):v.set(P.pos.x+Math.sin(P.yaw)*.35,P.pos.y+.7,P.pos.z+Math.cos(P.yaw)*.35);fx('burst','puff',q,{n:1,size:.2,color:'#8a8a98'})}};
  await until(()=>P.grounded||P.swimming,7);if(my!==run)return;if(!wet){m.play('sit');fx('burst','dust',P.pos,{n:14,size:1});snd('thud',{pos:P.pos});fx('shake',.25)}phone(H,'lap');smoke=true;m.lookAt&&a&&m.lookAt(v.set(a.pos.x,a.pos.y+a.height*.7,a.pos.z).clone());m.setExpression&&m.setExpression('surprised');look(a);
  await wait(.8);if(a&&a.model.play)a.model.play('tilt');await wait(1.7);if(my!==run)return;await said(b,H,my);smoke=false;each=null;phone(H,null);stand();m.setExpression&&m.setExpression('neutral');for(const w of beaten)if(w.down>0)w.down=w.stagger=w.staggerMax=13;G.save.write()}
 let each=null;
 async function said(b,H,my){const m=P.model;/* Will's own line, out of the 2D game */await G.ui.say('WILL',['That was a feature, not a bug.']);if(my!==run)return;phone(H,'hand');m.setExpression&&m.setExpression('neutral');await wait(1.1);if(my!==run)return;D().said=1;/* Will's */await G.ui.say('WILL',['...I can fix that.']);if(my!==run)return;/* ours */await G.ui.say('MARCUS',['Bro. You were INSIDE the '+(ANIMAL[b.sp]||'animal')+'.'])}
 /* the little phone: smoking in his lap, then in his hand. It belongs to ui/phone-hold.js */
 function phone(H,at){try{if(!H||!H.take)return;if(!at){if(H.prop)H.prop.visible=false;H.prop&&H.prop.parent&&H.prop.parent.remove(H.prop);return}H.take();if(at==='lap'){H.prop.position.set(.02,.5,.42);H.prop.rotation.set(-1.1,Math.PI,.2);P.model.play('sit')}}catch(e){console.warn('bond phone',e)}}
 /* his face, the smoke, and the buddy looking up at him: from in front of Will, to one side. The grass on the way lies flat till it is over */
 const undo=[],stand=()=>{for(const f of undo.splice(0))try{f()}catch(e){}};
 function look(a){if(!a||G.ui.auto)return;let q=null;try{const W=G.ui._talk.views,p=P.pos,dx=a.pos.x-p.x,dz=a.pos.z-p.z,gap=Math.hypot(dx,dz)||1,y=Math.atan2(dx,dz),tall=innerWidth<innerHeight,cx=p.x+dx*.5,cz=p.z+dz*.5,d=(tall?5:4)+Math.max(0,gap-1.8)*.8,o=W.pair(p,a.pos,{ha:1.6,hb:Math.max(.6,a.height),fit:.4}),face=V().set(p.x,p.y+1.35,p.z),at=V();
   for(const t of[.95,-.95,.7,-.7,1.25,-1.25,1.5,-1.5]){at.set(cx+Math.sin(y+t)*d,0,cz+Math.cos(y+t)*d);const g=G.world.heightAt(at.x,at.z),w=G.world.waterAt(at.x,at.z);at.y=Math.max(p.y+1.15,g+.7,w===null?-99:w+.6);if(at.y>p.y+3||!W.clear(at,face,.9,false)||beaten.some(w=>Math.hypot(w.pos.x-at.x,w.pos.z-at.z)<2.6))continue;q={pos:at,look:V().set(cx,p.y+(tall?.3:.5),cz),fov:tall?46:38};break}
   q=q||o||P.view&&P.view(p,{d:4.6,up:1.5});if(q&&G.flora.clearArea)for(const k of[0,.4,.72,1])undo.push(G.flora.clearArea(cx+(q.pos.x-cx)*k,cz+(q.pos.z-cz)*k,[1.5,1.3,1.2,1.1][k*3|0]))}catch(e){console.warn('bond look',e)}if(q){q.t=.45;P.shot(q)}}
 /* the opening: ERIN holds it out. Cracked, taped, one spark. Called by story.js inside its own scene */
 let old=null;async function gift(w=wait){const n=G.town&&G.town.npcs.ERIN,m=n&&n._m;if(!m||!m.hand||n.hidden||G.ui.auto)return;if(!old){old=mesh([part(box(.1,.2,.02),'#24222e'),part(box(.085,.16,.004),'#9fd6e6',{p:[0,.006,.0115]}),part(box(.13,.026,.024),'#d8cba4',{p:[0,.055,0],r:[0,0,.5]}),part(box(.006,.12,.004),'#ffffff',{p:[.01,-.01,.0135],r:[0,0,.6]}),part(box(.006,.09,.004),'#ffffff',{p:[-.014,.03,.0135],r:[0,0,-.8]})],undefined,false)}
  m.hand.add(old);old.position.set(0,-.06,.05);old.rotation.set(-1.2,0,0);m.play('offer');await w(.7);snd('glitch_buzz',{vol:.35});fx('burst','spark',old.getWorldPosition(V()),{n:6,size:.5,color:'#7ee7ff'});await w(1);m.play(null);old.removeFromParent()}
 /* ---- grey button: one stripe, and it sniffs your hand ---- */
 let again=0;const act=(gen)=>{const a=actor(),C=G.battle.C;if(!a||C.active||C.busy(a)||!P.grounded||P.swimming||Math.hypot(a.pos.x-P.pos.x,a.pos.z-P.pos.z)>9)return;a.busy=C.run(gen(a),a)};
 const turn=(a,to,dt,k=9)=>{a.yaw+=clamp(angDiff(a.yaw,to),-k*dt,k*dt)},toMe=a=>Math.atan2(P.pos.x-a.pos.x,P.pos.z-a.pos.z);
 function stripe(b){if(G.time<again)return;again=G.time+1;Gl.stripe();snd('glitch_buzz',{vol:.5,rate:.8});act(function*(a){let k=0,s=0;P.model.lookAt&&P.model.lookAt(v.copy(a.pos).setY(a.pos.y+a.height*.7).clone());while(k<1.4&&Math.hypot(a.pos.x-P.pos.x,a.pos.z-P.pos.z)>a.radius+.75){const dt=yield 0;k+=dt;a.step(P.pos.x,P.pos.z,3.4,dt)}if(Math.hypot(P.vel.x,P.vel.z)<.5)P.model.play('offer');a.play('sniff');while(s<1.7){const dt=yield 0;s+=dt;turn(a,toMe(a),dt)}P.model.lookAt&&P.model.lookAt(null);if(P.model.playing==='offer')P.model.play(null)})}
 /* it does not know you well enough: a step back, its nose in the air, then its backside. The button shows the hearts it still wants */
 const need=b=>3-Math.min(2,b&&b.tr?b.tr.n|0:0);
 function shy(b){if(G.time<again)return;again=G.time+1.1;G.emit('bondRefused',{buddy:b,need:need(b)});Gl.want(b);snd('deny');const a=actor();if(a&&a.data===b){v.copy(a.pos);v.y+=a.height+.45;const n=need(b);fx('number',v,'\u2665'.repeat(3-n)+'\u2661'.repeat(n),'#ff9ac0',1.2);try{G.audio.voice&&G.audio.voice(b.sp,'angry',{pos:a.pos})}catch(e){}}
  act(function*(a){const y=toMe(a);a.play('hurt');let k=0;while(k<.3){const dt=yield 0;k+=dt;turn(a,y,dt,20);G.battle.C.go(a,a.pos.x-Math.sin(y)*5*dt,a.pos.z-Math.cos(y)*5*dt);a.lift=Math.sin(Math.min(1,k/.3)*Math.PI)*.35}a.lift=0;yield .35;a.play('shakeoff');k=0;while(k<2){const dt=yield 0;k+=dt;turn(a,y+Math.PI,dt,7)}})}
 /* ---- moments that make it trust you ---- */
 let mates=new Set();G.on('battleStart',()=>{mates=new Set();const b=G.party.lead;if(b)mates.add(b.uid)});G.on('lead',b=>{if(b&&G.battle&&G.battle.active)mates.add(b.uid)});G.on('battleEnd',({won})=>{if(!won)return;for(const u of mates){const b=byUid(u);if(b&&b.hp>0)G.party.moment(b,'fight')}});G.on('stroke',({buddy})=>G.party.moment(buddy,'stroke'));
 /* ---- the patch ---- */
 function patch({quiet=false}={}){const d=D();if(d.st==='on'){if(d.old&&!d.how){d.how=1;if(!quiet)ship(HOW);return true}return false}
  hush();d.st='on';d.said=1;const dear=[byUid(d.who),all().find(b=>START.includes(b.sp))||G.party.lead];for(const b of dear)if(b&&!(b.close>0))b.close=1;P.bondEnergy=1;G.emit('bondPatch',{});if(!quiet){words=2;ship(V1)}G.save.write();return true}
 const ship=s=>{if(!G.patch){if(words===2)words=1;return}G.patch.ship(s).then(()=>{if(words===2)words=1})};
 /* the next time it is quiet: his words from the 2D game, now that they are true. Then the button asks to be pressed */
 async function teach(){words=0;const my=run;busy=true;D().told=1;try{await G.ui.say('MARCUS',['Old keepers could walk as their buddies, bro. Hold out your hand and BOND. Each kind can do something you cannot.'])}catch(e){}if(my===run)busy=false}
 function pulse(dt){const d=D();if(d.did||d.all||d.old||words||busy)return;if(inn()||!calm()||P.bonded||fighting()||!(P.bondEnergy>.25)||!G.party.lead||may(G.party.lead)){return}pulseT+=dt;if(pulseT>2)G.ui.pulse&&G.ui.pulse('bond',.4)}
 /* ---- the first group: two friends of the one you lit, and they are angry ---- */
 G.on('quest',({id})=>{gang=null;gangT=stepT=0;pend=id==='bond'&&st()==='new'?3:0});
 function friends(){const p=P.pos,L=[];for(let i=0;i<GANG.length;i++){let ok=null;for(let n=0;n<40&&!ok;n++){const a=P.camYaw+Math.PI+(n<22?rnd(-.9,.9):rnd(-3.1,3.1)),r=16+rnd(-1,1)+(n>30?rnd(-3,4):0),x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(L.some(q=>Math.hypot(q[0]-x,q[1]-z)<3)||Math.abs(G.world.heightAt(x,z)-p.y)>5||G.world.waterAt(x,z)!==null||G.world.free&&!G.world.free(x,z,.8))continue;const bad=badSpot(G,x,z,GANG[i]);if(bad&&bad!=='road')continue;ok=[x,z]}if(!ok)return null;L.push(ok)}
  return L.map(([x,z],i)=>{const w=G.wild.spawn(GANG[i],2,x,z,{dark:1});/* these two mean it, lesson or not (wild.js) */w.gang=1;w.yaw=Math.atan2(p.x-x,p.z-z);w.awareness=1;w.state='alert';w.act='warn';w.sign='warn';w.t=1.3+i*.4;w.model.play('roar');snd('growl',{pos:w.pos,rate:1+i*.2});return w})}
 function first(dt){if(G.save.d.quest!=='bond'||st()!=='new'||P.bonded)return;if(pend>0){if(!calm()||G.battle.active)return;stepT+=dt;if((pend-=dt)>0)return;if(!P.grounded||P.swimming||!(gang=friends())){pend=stepT>70?0:1}return}
  if(!G.battle.active){if(!calm())return;stepT+=dt;/* they came, and it is over */if(gang&&gang.every(w=>w.gone||w.state!=='fight'&&w.state!=='alert'))gangT+=dt}}
 /* ---- nobody pressed it: at the door of the new cottage it goes off by itself. Will has to have the idea, or nobody wants the computer ---- */
 const home=()=>{const c=G.save.d.builds.find(b=>b.k==='cottage');return c&&!(c.con>0)?c:null};
 function door(dt){const s=st();if(s==='on')return;const c=home();if(!c||inn()||!calm()||G.battle.active||P.bonded||!P.grounded||P.swimming||G.tales&&G.tales.now||Math.hypot(c.x-P.pos.x,c.z-P.pos.z)>(s==='new'?12:8)){selfT=0;return}
  if(s==='new'){const b=G.party.lead;if(!b)return;if(!selfT){Gl.note('found',b.sp,2);snd('glitch_buzz');G.input.rumble&&G.input.rumble(.5,.4)}if((selfT+=dt)>.9){selfT=0;if(!(b.hp>0))b.hp=1;P.bond(b,{taste:1})}return}
  /* a tree without the room in the cottage: he sees to it on the doorstep */
  if(!G.cottage&&!G.relay&&(kneeT+=dt)>2)fix()}
 /* stand-in for the way to the computer (docs/COMPUTER.md H1): the box is enough. Quiet as soon as there is a G.relay */
 G.on('box',o=>{if(!G.relay&&(st()!=='on'||D().old&&!D().how))boxT=(o&&o.t||0)+.3});/* they have a word about the duck first */
 const fix=()=>{const d=D();if(!d.who&&G.party.lead)d.who=G.party.lead.uid;scene(async()=>{const my=run;P.vel.set(0,0,0);P.model.play('kneel');for(let i=0;i<5;i++){snd(i%2?'tick':'build',{pos:P.pos,vol:.5});await wait(.6);if(my!==run)return}patch()})};
 /* ---- new and loaded games. Nobody puts d.bond into DEF: missing means the save is older than this ---- */
 const fresh=()=>{run++;naps.length=0;each=null;undo.length=0;taste=null;live=busy=false;fightT=msgT=pend=stepT=gangT=words=pulseT=selfT=kneeT=again=boxT=0;gang=null;beaten=[];mates.clear();Gl.reset();phone(G.phoneUI&&G.phoneUI.H,null);P.model.play(null)};
 G.on('newgame',(o={})=>{fresh();const on=!!(o.skipIntro&&!o.fresh);G.save.d.bond={v:1,st:on?'on':'new',buzz:0,t:0,all:on?1:0}});
 G.on('loaded',()=>{fresh();const d=G.save.d,had=!!d.bond;if(D().st==='on'&&!had){for(const b of all().concat((d.joining||[]).map(e=>e&&e.b).filter(Boolean)))if(!(b.close>0))b.close=1}
  /* closed the game between the patch and his words, or in the middle of the crash */
  if(D().st==='on'&&!D().old&&!D().all&&!D().told)words=1;if(D().st==='torn'&&!D().said)words=3});
 async function owed(){words=0;const b=byUid(D().who)||G.party.lead;if(!b)return;const my=run;await scene(async()=>{P.vel.set(0,0,0);await said(b,G.phoneUI&&G.phoneUI.H,my);phone(G.phoneUI&&G.phoneUI.H,null)})}
 const S={get on(){return st()==='on'},get torn(){return st()==='torn'},get state(){return st()},get busy(){return busy||words>0||!!(G.patch&&G.patch.on)},get tasting(){return!!taste},get live(){return live},get clock(){return D().t||0},get need(){return need(G.party.lead)},next:null,
  /* the story may go on: it has happened, or nothing has for a while */
  get over(){return st()!=='new'?!S.busy&&!taste:stepT>75||gangT>7},
  may,ask,patch,gift,glitch:Gl,force(k){const b=G.party.lead;if(k==='taste')return!!P.bond(b,{taste:1});if(k==='torn'){const d=D();d.st='torn';d.said=1;d.who=b&&b.uid;G.save.d.flags.bonded=1;G.emit('bondTorn',{buddy:b});return true}if(k==='patch')return patch()},
  update(dt){if(G.mode==='title')return;nap();const m=G.mode,d=D();if(d.who&&d.st!=='on'&&m!=='menu'){d.t=(d.t||0)+dt}Gl.update(dt);if(each&&m!=='menu')each(dt);if(taste&&G.playing)ride(dt);if(beaten.length)tend(dt);if(!G.playing)return;
   if(d.st==='new'){watch(dt);first(dt)}if(d.st!=='on')door(dt);if(boxT>0&&(boxT-=dt)<=0){if(calm()&&!busy&&!P.bonded)fix();else boxT=.5}if(words===3&&calm()&&!G.battle.active)owed();if(words===1&&calm()&&!G.battle.active&&!(G.patch&&G.patch.on))teach();if(d.st==='on')pulse(dt)}};
 return S}
