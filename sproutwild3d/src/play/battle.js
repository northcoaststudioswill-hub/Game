/* Fights in the open world. battle.js: who fights whom, damage, commands, foes' minds. battle-moves.js: how each move looks and hits.
   battle-buddy.js: the lead walking with you. battle-boss.js, battle-bottie.js: Guardians. battle-tele.js: shapes on the ground.
   battle-tag.js: TAG IN, another buddy takes over: B.tag(i), B.tagRest(i), B.tagNext().
   Extra for others: B.free (seconds left of the free STRONG after a PERFECT dodge), B.slots(), B.threats, B.main (the foe commands go to), w.stagger (seconds left open) of w.staggerMax, w.poise 1..0 (at 0 it goes OPEN),
   B.lightFactor(w) (how much of your light gets in right now). w.firm: how much slower its balance goes (a big one). */
import {THREE,clamp,damp,angDiff} from '../core/kit.js';import {MOVES,TYPES,sp,effect} from '../core/data.js';
import {createTele,inside} from './battle-tele.js';import {createMoves,COOL,REACH} from './battle-moves.js';import {createBuddy} from './battle-buddy.js';import {createBosses} from './battle-boss.js';import {createTag} from './battle-tag.js';
const V=()=>new THREE.Vector3(),RUN=30,HOLD=.35;
export const TUNE={us:.31,foe:.85,angry:.15,soft:.3,open:1.2,down:1.35,player:1.35,evade:.5,xp:1,big:1.12};
/* balance (w.poise). plain, good: what a hit takes. strong: added for a STRONG one. A poor hit takes nothing. cloud, back: a second. rest: seconds untouched before
   it comes back. slow: seconds under half health until it slips by itself.
   steady: how much firmer each level above 4 stands. pack: two or three at once lose it quicker */
export const POISE={plain:.14,good:.28,strong:.22,steady:.04,nip:.015,perfect:.4,cloud:.045,back:.06,rest:3,open:3,slow:12,surprise:1/3,pack:[1,1.2,1.5]};
export function createBattle(G){const P=G.player,T=createTele(G),tasks=[],_a=V(),_b=V(),_c=V();
 const fx=(k,...a)=>{const f=G.fx&&G.fx[k];if(!f)return null;if(k==='beam'){a[0]=a[0].clone();a[1]=a[1].clone()}try{return f.apply(G.fx,a)}catch(e){if(!fx['e'+k]){fx['e'+k]=1;console.error('fx '+k,e)}return null}};
 const snd=(n,pos,vol)=>{try{G.audio.play(n,{pos,vol})}catch(e){}},toast=(t,o)=>{try{G.ui.toast(t,o)}catch(e){}},rnd=(a,b)=>a+Math.random()*(b-a);
 let cur=null;const C={G,T,fx,snd,toast,active:false,main:null,calmFor:99,slow:1,h:(x,z)=>G.world.heightAt(x,z),ground:(x,z,y)=>{const v=G.world.groundAt?G.world.groundAt(x,z,y):G.world.heightAt(x,z);return Number.isFinite(v)?v:G.world.heightAt(x,z)},water:(x,z)=>{const w=G.world.waterAt(x,z);return w===undefined?null:w},
  v:(x,y,z)=>_a.set(x,y,z),v2:(x,y,z)=>_b.set(x,y,z),collide:(p,r)=>G.world.collide(p,r)};
 /* ---- small scripts that run over time ---- */
 C.tasks=tasks;C.run=(g,owner=null)=>{if(cur&&cur.dead)return{dead:true};const t={g,owner,side:owner&&owner.side||'us',wait:0,props:[],shapes:[],dead:false,first:true};tasks.push(t);return t};
 const end=t=>{t.dead=true;for(const p of t.props)p.end();for(const s of t.shapes)T.cancel(s)};
 C.cancel=owner=>{for(const t of tasks)if(t.owner===owner&&!t.dead)end(t);if(owner){owner.lift=0;owner.busy=null;owner.entry=null}};
 C.busy=o=>!!(o.busy&&!o.busy.dead);
 const prop0=T.prop;T.prop=(k,s)=>{const p=prop0(k,s);if(cur)cur.props.push(p);return p};
 const spare=[];
 function runTasks(dt){for(let i=0;i<tasks.length;i++){const t=tasks[i];if(t.dead)continue;const d=dt*(t.side==='them'?C.slow:1);/* a step that ran every frame must not eat into the next wait, or a blow lands before its warning is over */t.wait=Math.max(t.wait,0)-d;if(t.wait>0)continue;let n=0;cur=t;
   /* a blow in here may end the whole fight; then whatever it went on to make is taken away again */
   try{while(!t.dead&&t.wait<=0){const r=t.g.next(d);if(r.done){t.dead=true;for(const p of t.props)p.end();break}if(!r.value)break;t.wait+=r.value;if(++n>20)break}}catch(e){console.error('battle task',e);end(t)}cur=null;if(t.dead)end(t)}
  spare.length=0;for(const t of tasks)if(!t.dead)spare.push(t);tasks.length=0;for(const t of spare)tasks.push(t)}
 /* ---- bodies ---- */
 const buddy=createBuddy(G,C);C.buddy=buddy;const isMe=c=>c===buddy&&P.bonded||c===me;
 const me={side:'us',kind:'player',pos:P.pos,get radius(){return .35},height:1.7,lift:0};C.me=me;
 C.body=c=>isMe(c)?P.pos:c.pos;C.rad=c=>c.phantom?.3:c.radius||c.model&&c.model.radius||.5;C.ok=c=>!!c&&(c.phantom||c===me&&P.hp>0||c===buddy&&(buddy.out||!!P.bonded)&&buddy.hp>0||c.side==='them'&&c.hp>0&&c.state!=='calm'&&!c.gone);
 let lastMade=null,bondM=null;{const mk=G.creatures.make;G.creatures.make=(...a)=>lastMade=mk.apply(G.creatures,a)}G.on('bond',()=>{bondM=P.bondModel||lastMade});C.bondModel=()=>P.bondModel||bondM||P.model;
 C.go=(c,x,z)=>{const p=C.body(c);_c.set(x,p.y,z);C.collide(_c,C.rad(c)*.7);if(c.arena){const a=c.arena,d=Math.hypot(_c.x-a.x,_c.z-a.z),m=a.r-1.5;if(d>m){_c.x=a.x+(_c.x-a.x)/d*m;_c.z=a.z+(_c.z-a.z)/d*m}}
  if(!isMe(c)&&!c.arena&&Math.abs(C.h(_c.x,_c.z)-C.h(p.x,p.z))>Math.hypot(_c.x-p.x,_c.z-p.z)*2.5+.35)return;p.x=_c.x;p.z=_c.z;if(isMe(c))P.yaw=c.yaw;else if(c!==buddy)p.y=C.h(p.x,p.z)};
 /* which way to walk: straight there if the way is clear, else the nearest clear angle, keeping to one side so it does not dither. Fills C.dx, C.dz */
 const ANG=[0,.55,1.05,1.6,2.2];C.steer=(c,dx,dz)=>{const p=C.body(c),W=G.world,r=C.rad(c)*.7+.12,far=r+1.1;C.dx=dx;C.dz=dz;if(!W.free)return;if(!W.free(p.x,p.z,r*.6))return;const s0=c.side0||(c.side0=Math.random()<.5?1:-1);
  for(let i=0;i<ANG.length;i++)for(let q=0;q<(i?2:1);q++){const a=ANG[i]*(q?-s0:s0),sn=Math.sin(a),cs=Math.cos(a),x=dx*cs+dz*sn,z=dz*cs-dx*sn;if(W.free(p.x+x*far*.5,p.z+z*far*.5,r)&&W.free(p.x+x*far,p.z+z*far,r)){if(q&&i>1)c.side0=-s0;C.dx=x;C.dz=z;return}}};
 C.anim=(c,n)=>{if(c===buddy)return buddy.play(n);if(c.model&&c.model.play)return c.model.play(n)};
 C.stun=(c,t)=>{if(!c||c.guardian||c.phantom||c.side!=='them')return;c.stunT=Math.max(c.stunT||0,t);if(t>=.4)interrupt(c)};
 C.slowFoe=(c,t)=>{if(c&&c.side==='them')c.slowT=t};
 C.knock=(c,t,d)=>{if(!C.ok(t)||t.guardian||t.phantom)return;const a=C.body(c),b=C.body(t),q=Math.hypot(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/q,uz=(b.z-a.z)/q;if(t===me)return;C.run(function*(){let k=0;while(k<.2){const dt=yield 0;k+=dt;if(!C.ok(t))return;C.go(t,C.body(t).x+ux*d*dt/.2,C.body(t).z+uz*d*dt/.2)}}(),null)};
 C.buff=(c,k,m,t)=>{(c.buff=c.buff||{})[k]={m,t}};const mod=(c,k)=>c.buff&&c.buff[k]?c.buff[k].m:1;
 C.threat=(c,s,t,o)=>{s.side='them';s.by=c;T.show(s,t,o||{color:c.dangerColor||'#ff5630'});if(cur){cur.shapes.push(s);if(cur.dead)T.cancel(s)}return s};
 const _l=V();C.ahead=t=>{const p=C.body(t);if(t!==me&&!(t===buddy&&P.bonded))return p;const k=Math.min(.3,2/(Math.hypot(P.vel.x,P.vel.z)||1));return _l.set(p.x+P.vel.x*k,p.y,p.z+P.vel.z*k)};
 const M=createMoves(C);C.M=M;
 /* ---- damage ---- */
 const typesOf=c=>c.types||(sp(c.sp)||{t:[]}).t,num=(p,h,t,col)=>fx('number',_c.set(p.x+rnd(-.3,.3),p.y+h,p.z),t,col);
 function power(att,def,mv,k){const a=att.stats,d=def.stats||{def:10};if(!a)return 1;const pw=(mv.p||mv.m.p)*(mv.auto?1:mv.strong?1.45:.8);return(((2*att.lv/5+2)*pw*a.atk*mod(att,'atk')/(d.def*mod(def,'def')))/22+2)*k*(att===buddy&&G.home&&G.home.gifts&&G.home.gifts.big?TUNE.big:1)*rnd(.92,1.08)}
 function hurtFoe(att,w,mv,k=1){if(!C.ok(w)||w.phantom)return 0;w.hitT=G.time;
  if(w.boss){const e=effect(mv.m.t,typesOf(w));return w.boss.hit(Math.max(1,Math.round(power(att,w,mv,k)*e*(P.bonded&&att===buddy?1.2:1))),e,mv,att)}
  const e=effect(mv.m.t,typesOf(w)),crit=!mv.auto&&Math.random()<(mv.m.crit?.3:.06);let n=power(att,w,mv,k)*TUNE.us*packK(1.15,1.3)*e*(crit?1.5:1)*(att===buddy&&P.bonded?1.2:1)*(w.stagger>0?1.2:1);n=Math.max(1,Math.round(n));
  /* what it does by itself only softens, and QUICK never finishes a foe. Only a STRONG one can, and only when the foe is already barely up. */
  const low=w.hp<=Math.max(1,w.maxHp*.15);if(mv.auto)n=Math.min(n,Math.floor(w.hp-w.maxHp*.42));
  else if(low&&!w.minion){/* your buddy can see it is beaten. It stops itself, unless you ask for a STRONG hit twice */
   if(mv.strong&&!mv.gentle&&w.askT>G.time)n=Math.ceil(w.hp);else{n=0;if(!mv.told){mv.told=1;if(mv.strong&&!mv.gentle)w.askT=G.time+4;num(w.pos,(w.height||1)+.6,'HOLDS BACK','#a0e0ff');toast(mv.strong&&!mv.gentle?'Another STRONG hit would lose it. Throw light!':'It is beaten. Throw light!');lie(w)}}}
  else if(w.hp-n<w.maxHp*.08)n=Math.ceil(w.hp-Math.max(1,w.maxHp*.08));if(n<=0)return 0;
  const p=w.pos,H=w.model&&w.model.height||1;num(p,H+.5,n+(crit?'!':''),crit?'#ff9ad8':e>1.2?'#ffd040':e<.9?'#b8c0d0':'#ffffff');if(!mv.auto&&!mv.told){mv.told=1;if(e>1.2){fx('number',_c.set(p.x,p.y+H+1.15,p.z),'STRONG!','#ff8a30');snd('super',p)}else if(e<.9)fx('number',_c.set(p.x,p.y+H+1.15,p.z),'weak','#98a4b8');if(crit)snd('crit',p)}
  if(w.model){w.model.flash&&w.model.flash('#ffffff');if(!C.busy(w)&&!mv.auto)w.model.play&&w.model.play('hurt')}snd(mv.auto?'hit_soft':'hit',p);if(!mv.auto){fx('hitstop',mv.strong||e>1.2?.07:.035);if(mv.strong)fx('shake',.2)}
  const sur=!mv.auto&&unaware(w);
  /* a buddy that is hit stands and fights, even a shy one */
  if(w.state!=='fight'){w.state='fight';w.awareness=1;w.fightT=0;w.bait=null;w.sign='spotted'}
  G.wild.hit(w,{dmg:n,from:C.body(att),type:mv.m.t,by:'buddy',eff:e,strong:!!mv.strong});join(w);if(w.hp>0&&w.hp<=w.maxHp*.15&&!w.minion)lie(w);else if(sur)surprise(w);else rattle(w,mv.auto?POISE.nip:worth(w,e,mv.strong)*Math.min(1,k));return n}
 /* ---- balance: good hits, STRONG hits and PERFECT dodges wear it down. At nothing it loses its feet, however healthy it is ---- */
 const worth=(w,e,strong)=>e<.9?0:((e>1.2?POISE.good:POISE.plain)+(strong?POISE.strong:0))/(1+Math.max(0,w.lv-4)*POISE.steady)/(w.firm||1);
 function rattle(w,k){if(!w||w.boss||!w.bt||!(w.hp>0)||w.stagger>0||w.state==='calm'||!foes.includes(w))return;w.poiseT=POISE.rest;if(k>0&&(w.poise-=k*packK(POISE.pack[1],POISE.pack[2]))<.005)openUp(w)}
 function openUp(w){C.cancel(w);w.poise=0;w.stagger=w.staggerMax=POISE.open;w.stunT=0;w.bt.star=0;C.anim(w,'hurt');const h=w.model&&w.model.height||1;fx('number',_c.set(w.pos.x,w.pos.y+h+1.45,w.pos.z),'OPEN!','#fff0a0');fx('ring',_a.set(w.pos.x,w.pos.y+.12,w.pos.z),{color:'#ffe970',r:C.rad(w)+1.7,t:.45});snd('stagger',w.pos);G.emit('stagger',{wild:w})}
 C.rattle=rattle;C.openUp=openUp;
 /* a first blow it never saw coming: it stumbles, half beaten already, and cannot answer for two seconds */
 const unaware=w=>!!w&&!w.boss&&!w.minion&&!w.guardian&&!w.staged&&w.state!=='fight'&&!foes.includes(w)&&!!G.wild.unseen&&!!G.wild.unseen(w);
 function surprise(w){if(!w.bt||!foes.includes(w))return;w.poise=POISE.surprise;w.poiseT=POISE.rest+2;w.stunT=2;w.dizzy=0;w.bt.cd=Math.max(w.bt.cd,2.1);/* the HUD says SURPRISE! when it hears the event */fx('burst','star',_a.set(w.pos.x,w.pos.y+(w.model&&w.model.height||1)+.3,w.pos.z),{color:'#ffd040',n:10,size:.8});snd('crit',w.pos);G.emit('surprise',{wild:w})}
 /* the charge of a bonded buddy goes straight to wild.js: give it the same rules */
 {const hit=G.wild.hit;G.wild.hit=(w,o)=>{const bond=o&&o.by==='bond'&&w&&!w.boss&&!w.minion,sur=bond&&unaware(w),r=hit(w,o);if(bond&&w.hp>0&&!w.gone&&w.state!=='calm'){if(sur){w.state='fight';w.awareness=1;w.sign='spotted';w.bait=null;join(w);surprise(w)}else rattle(w,worth(w,effect(o.type,typesOf(w)),false))}return r}}
 /* nearly beaten: it sits down in a pool of light and waits to be shown. It gets its breath back after a while */
 function lie(w){if(w.down>0||w.state==='calm'||!foes.includes(w))return;C.cancel(w);w.down=w.stagger=w.staggerMax=9;w.poise=0;w.bt.star=0;w.bt.lie=.95;C.anim(w,'faint');G.emit('stagger',{wild:w,down:true});snd('stagger',w.pos)}
 C.lie=lie;
 let dodgeT=-9,perfT=-9;const now=()=>G.time;
 function perfect(p,c){if(now()-perfT<.9)return;perfT=now();C.slowT=.95;B.free=4;fx('flash','#fff6c0',.12);fx('ring',_a.set(p.x,p.y+.2,p.z),{color:'#ffe970',r:3,t:.45});fx('hitstop',.06);snd('perfect',p);const w=c&&c.pos&&c.side==='them'?c:null;G.emit('perfect',{wild:w});if(w){if(sp(w.sp)&&!w.minion)note(w.sp,'perfect');rattle(w,POISE.perfect)}}
 const note=(id,k)=>{try{G.wild.note&&G.wild.note(id,k)}catch(e){}};
 const recent=()=>now()-dodgeT<.62;
 function hurtUs(att,who,mv,k=1){const p=C.body(who);if(who===me){let n=mv.dmg?mv.dmg*k:(7+att.lv*.36)*Math.sqrt(Math.max(20,mv.m.p)/45)*(mv.strong?1.35:1)*Math.min(1.5,mod(att,'atk'))*k*(att.weakT>0?.7:1)*TUNE.player*packK(.62,.5);n=Math.round(n*rnd(.94,1.06));if(n>0){fx('burst','spark',_a.set(p.x,p.y+1,p.z),{color:'#ff8060',n:10});P.hurt(n,C.body(att))}return}
  if(!buddy.data)return;const e=effect(mv.m.t,typesOf(buddy));let n=mv.dmg?buddy.maxHp*mv.dmg*k*.0115/Math.max(.7,mod(buddy,'def')):power(att,buddy,mv,k)*Math.min(1.4,e)*TUNE.foe*packK(.8,.68)*(att.weakT>0?.7:1);n=Math.max(1,Math.round(n));const d=buddy.data,was=d.hp;if(P.bonded){if(P.hurt(n,C.body(att))===false)return}else d.hp=Math.max(0,d.hp-n);num(p,buddy.height+.6,String(n),'#ff7060');snd('hurt_buddy',p);const m=P.bonded?C.bondModel():buddy.model;m&&m.flash&&m.flash('#ff5040');if(!C.busy(buddy))buddy.play('hurt');G.emit('buddyHurt',{buddy:d,n});if(P.bonded)fx('shake',.2);if(was>0&&d.hp<=0&&!P.bonded)buddy.downed()}
 const evFree=s=>s.low&&P.pos.y-C.h(P.pos.x,P.pos.z)>.7;
 /* what a shape does the moment it goes off. o: {k share of damage, sure main target, seen [] hit once only, debuff} */
 C.strike=(c,s,mv,o={})=>{const k=o.k||1,seen=o.seen;let n=0;
  if(c.side==='us'){for(const w of C.foesNear())if(!(seen&&seen.includes(w))&&C.ok(w)&&(inside(s,w.pos.x,w.pos.z,C.rad(w)+.35)||w===o.sure&&Math.hypot(w.pos.x-s.x,w.pos.z-s.z)<(s.r||2)+C.rad(w)+2)){seen&&seen.push(w);if(o.debuff){w.weakT=mv.strong?10:7;fx('number',_c.set(w.pos.x,w.pos.y+(w.height||1)+1.4,w.pos.z),'ATTACK DOWN','#b8d47a')}hurtFoe(c,w,mv,k);n++}if(!n&&mv.node&&!mv.nodeHit&&inside(s,mv.node.pos.x,mv.node.pos.z,mv.node.gate?1.7:1.1)){mv.nodeHit=true;seen&&seen.push(mv.node);hitNode(mv)}return n}
  /* the player */
  if(P.hp>0&&!(seen&&seen.includes(me))){const x=P.pos.x,z=P.pos.z,hit=inside(s,x,z,.22);if(hit&&!evFree(s)){seen&&seen.push(me);if(+P.invuln>0||P.invuln===true){if(recent())perfect(P.pos,c)}else if(!P.frozen){hurtUs(c,P.bonded?buddy:me,mv,k);n++}}else if(s.near&&recent())perfect(P.pos,c)}
  if(!P.bonded&&buddy.out&&buddy.hp>0&&!(seen&&seen.includes(buddy))&&inside(s,buddy.pos.x,buddy.pos.z,buddy.radius*.4)&&!(s.low&&buddy.lift>.4)){seen&&seen.push(buddy);if(buddy.inv>0){if(buddy.invCmd&&recent())perfect(buddy.pos,c)}else{hurtUs(c,buddy,mv,k);if(o.debuff){buddy.weakT=6}n++}}
  return n};
 /* a flying thing at a point */
 const orb={kind:'circle',x:0,z:0,r:.5};C.hitAt=(c,x,z,r,mv,o)=>{orb.x=x;orb.z=z;orb.r=r;const n=o.seen.length;C.strike(c,orb,mv,o);return o.seen.length>n&&(c.side==='us'||o.seen[o.seen.length-1]!==me||!(+P.invuln>0)||!recent())};
 const near=[];C.foesNear=()=>{near.length=0;const L=G.wild.list||[];for(const w of L)if(w&&w.pos&&w.hp>0&&w.state!=='calm'&&(w.pos.x-P.pos.x)**2+(w.pos.z-P.pos.z)**2<2500){if(!w.side)w.side='them';near.push(w)}for(const w of extra)if(w.hp>0&&!near.includes(w))near.push(w);return near};
 const extra=[];C.extra=extra;
 /* a tree, a rock, or something that lies over a patch. One blow a move, a STRONG one counts double */
 function hitNode(mv){const n=mv.node;if(n.alive===false)return;if(n.gate){if(G.sprouts.hitGate)G.sprouts.hitGate(n,{type:mv.m.t,stage:0,power:mv.strong?4:2,by:'buddy'});return}/* as well as it does its job at home */const b=P.bonded||buddy.data;if(b)G.gather.blow(n,b.sp,{k:mv.strong?2:1,pos:C.body(buddy)})}
 /* ---- who is in the fight ---- */
 const foes=[];C.foes=foes;
 /* light slides off a buddy that is still on its feet and angry. Soften it first, and throw most when it is OPEN */
 /* packs: gentler blows and quicker light, so three is a bigger fight but not three times the fight */
 const packK=(two,three)=>{let n=0;for(const f of foes)if(!f.boss&&!f.minion&&!(f.down>0))n++;return n>2?three:n>1?two:1};
 const lightFactor=w=>w&&!w.boss&&!w.minion&&foes.includes(w)?(w.down>0?TUNE.down:w.stagger>0?TUNE.open:w.hp<w.maxHp*.5?TUNE.soft:TUNE.angry)*packK(1.3,1.6):1;
 {const shine=G.wild.shine;G.wild.shine=(w,a,o)=>{const k=lightFactor(w);/* once for each opening */if(a>0&&w&&w.stagger>0&&!(w.down>0)&&!w.boss&&!w.minion&&w.bt&&!w.bt.lit&&foes.includes(w)){w.bt.lit=true;note(w.sp,'open')}return shine(w,a*k,o)}}
 function join(w){if(foes.includes(w))return;if(w.side!=='them')w.side='them';if(w.state!=='fight'&&!w.boss&&w.state!=='flee')w.state='fight';if(w.state!=='fight'&&!w.boss)return;w.bt=w.bt||{cd:rnd(.8,1.4),turn:Math.random()<.5?1:-1,stagIn:0,t:0};w.bt.stagIn=POISE.slow;w.bt.lit=false;w.stagger=0;w.down=0;w.poise=1;w.poiseT=0;w.staggerMax=POISE.open;w.buff=w.buff||{};foes.push(w);if(!C.active){C.active=B.active=true;B.foe=w;C.first=w;C.start=G.time;if(!w.boss){G.emit('battleStart',{foe:w});if(!w.minion)try{G.audio.music('battle')}catch(e){}}}}
 C.join=join;
 function leave(w){const i=foes.indexOf(w);if(i>=0)foes.splice(i,1);C.cancel(w);w.stagger=0;w.down=0;w.poise=1;if(C.main===w)C.main=null}C.leave=leave;
 function over(won){if(!C.active)return;for(const w of[...foes])leave(w);C.active=B.active=false;C.main=B.foe=null;C.cancel(buddy);queue=null;C.slow=1;C.slowT=0;C.calmFor=0;buddy.buff={};if(!boss.on){G.emit('battleEnd',{won});try{G.audio.music(null)}catch(e){}}}C.over=over;
 const gd=w=>Math.hypot(w.pos.x-P.pos.x,w.pos.z-P.pos.z);
 function watchFoes(){const L=G.wild.list||[];for(const w of L)if(w&&w.pos&&w.state==='fight'&&w.hp>0&&!w.boss&&!foes.includes(w)&&gd(w)<RUN)join(w);
  for(let i=foes.length-1;i>=0;i--){const w=foes[i];if(w.boss)continue;const gone=!L.includes(w)&&!extra.includes(w)||w.hp<=0||w.state==='calm';if(gone){C.won=true;leave(w)}else if(w.state!=='fight'){leave(w)}else if(gd(w)>RUN){w.state='roam';w.awareness=0;leave(w);C.won=false}else if(w.gang&&Math.hypot(w.pos.x,w.pos.z+40)<46){/* the first group ran after him all the way home: not past the wall, the Lantern keeps them off */w.gang=0;w.state='flee';w.act='run';w.t=4;w.far=24;w.caught=0;leave(w);C.won=false}}
  if(C.active&&!foes.length&&!boss.on){over(!!C.won);C.won=false}}
 G.on('calmed',({wild})=>xpGive(wild,1));G.on('lostBuddy',({wild})=>xpGive(wild,.5));
 function xpGive(w,k){if(!w||w.xpDone||w.minion)return;w.xpDone=true;const n=(8+6*(w.lv||1))*k*(w.guardian?3:w.big?2:1)*TUNE.xp,lead=G.party.lead;for(const b of G.party.list)if(b.hp>0||b===lead)G.party.xp(b,Math.round(b===lead?n:n*.6))}C.xpGive=xpGive;
 /* ---- foes' minds ---- */
 const interrupt=w=>{if(C.busy(w)&&!w.guardian){C.cancel(w);w.bt&&(w.bt.cd=Math.max(w.bt.cd,1.2))}};
 function pickMove(w){const L=(sp(w.sp).learn||[]).filter(l=>l[0]<=w.lv).slice(-4).map(l=>l[1]),dmg=L.filter(id=>MOVES[id].p);if(L.length>dmg.length&&Math.random()<.16&&!(w.buff&&(w.buff.atk||w.buff.def)))return L.find(id=>!MOVES[id].p);return dmg[Math.random()*dmg.length|0]||'tackle'}
 const aims=[];function pickUs(w){aims.length=0;if(P.bonded){return buddy}const t=(sp(w.sp)||{}).temper,b=C.ok(buddy);if(!b)return me;return Math.random()<(stillT>1.1?.85:t==='fierce'?.55:.42)?me:buddy}
 /* how each kind of buddy fights: act weights between attacks, how often it feints, how often it follows up, how close it likes to be */
 const STYLE=[{press:3,circle:2,back:1,flank:1,feint:.12,again:.38,near:3},{press:3,circle:1,back:0,flank:1,feint:.06,again:.12,near:2.8,heavy:.4},{press:1,circle:3,back:2,flank:2,feint:.14,again:.22,near:4,fast:1.35},{press:2,circle:1,back:2,flank:3,feint:.3,again:.28,near:3.6,fast:1.3,hop:1},{press:1,circle:2,back:3,flank:2,feint:.16,again:.16,near:4.4,hop:1},{press:1,circle:2,back:2,flank:3,feint:.36,again:.15,near:4,hop:1}];
 let stillT=0,packT=0;
 /* a quick spring to a new spot. No harm in it, only dust */
 function*spring(w,x,z,len,time=.26){C.steer(w,x,z);const sx=C.dx,sz=C.dz;w.model&&w.model.play&&w.model.play('dodge');fx('burst','dust',_a.set(w.pos.x,w.pos.y+.1,w.pos.z),{n:6});let k=0;while(k<1){const dt=yield 0,d=Math.min(1-k,dt/time);k+=d;C.go(w,w.pos.x+sx*len*d,w.pos.z+sz*len*d);w.lift=Math.sin(Math.min(1,k)*Math.PI)*.55}w.lift=0}
 /* it rears up as if to strike, with no shape on the ground, then moves instead */
 function*feint(w,t,st){C.anim(w,'windup');snd('windup',w.pos,.35);let k=.38;while(k>0){const dt=yield 0;k-=dt;if(C.ok(t))w.yaw+=clamp(angDiff(w.yaw,M.aim(w,t)),-8*dt,8*dt)}const a=w.yaw+(Math.random()<.5?1.35:-1.35);yield*spring(w,Math.sin(a),Math.cos(a),3)}
 let winding=0;
 function think(w,dt){const b=w.bt,s=sp(w.sp);b.t+=dt;w.weakT=Math.max(0,(w.weakT||0)-dt);w.slowT=Math.max(0,(w.slowT||0)-dt);w.stunT=Math.max(0,(w.stunT||0)-dt);for(const k in w.buff)if((w.buff[k].t-=dt)<=0)delete w.buff[k];w.fightSpeed=0;
  if(w.down>0){w.down-=dt;b.star=(b.star||0)-dt;b.lie=(b.lie||0)-dt;const H=w.model&&w.model.height||1;if(b.star<=0){b.star=.5;fx('ring',_a.set(w.pos.x,w.pos.y+.12,w.pos.z),{color:'#fff2a0',r:C.rad(w)+1.5,t:.6});fx('burst','light',_a.set(w.pos.x,w.pos.y+H*.6,w.pos.z),{color:'#fff0a0',n:5,size:.7})}if(b.lie<=0){b.lie=2.2;fx('number',_c.set(w.pos.x,w.pos.y+H+.9,w.pos.z),'THROW LIGHT!','#fff2a0');C.anim(w,'sleep')}w.stagger=w.down;if(w.down<=0){w.down=w.stagger=0;w.hp=Math.max(w.hp,Math.round(w.maxHp*.24));C.anim(w,'roar');w.poise=1;b.stagIn=POISE.slow;b.cd=1.1}return}
  if(w.stagger>0){w.stagger-=dt;b.star=(b.star||0)-dt;if(b.star<=0){b.star=.55;fx('burst','star',_a.set(w.pos.x,w.pos.y+(w.model&&w.model.height||1)+.3,w.pos.z),{color:'#ffe970',n:4,size:.7})}if(w.stagger<=0){w.stagger=0;w.poise=1;b.lit=false;b.stagIn=POISE.slow;b.cd=Math.max(b.cd,.9)}return}
  /* spores in its nose wear it down. Left alone, it finds its feet again */
  if(w.weakT>0){rattle(w,POISE.cloud*dt);if(w.stagger>0)return}else if((w.poiseT-=dt)<=0&&w.poise<1)w.poise=Math.min(1,w.poise+POISE.back*dt);
  /* the slow way, for a team that cannot find the right blow: hurt enough, it slips by itself now and then */
  if(w.hp<w.maxHp*.5&&(b.stagIn-=dt)<=0&&!(w.stunT>0))return openUp(w);
  /* nearly there: you can see it sway */
  if((w.poise<=.34||w.stunT>.5)&&(w.dizzy=(w.dizzy||0)-dt)<=0){w.dizzy=.8;fx('burst','star',_a.set(w.pos.x,w.pos.y+(w.model&&w.model.height||1)+.25,w.pos.z),{color:'#fff6d0',n:2,size:.5})}
  if(C.busy(w)||w.stunT>0)return;
  if(!b.who||!C.ok(b.who)||(P.bonded&&b.who!==buddy)||(b.whoT-=dt)<=0){b.who=pickUs(w);b.whoT=rnd(2.5,5)}const t=b.who;if(!C.ok(t))return;const q=C.body(t),dx=q.x-w.pos.x,dz=q.z-w.pos.z,d=Math.hypot(dx,dz)||1,g=d-C.rad(w)-C.rad(t),y=Math.atan2(dx,dz);w.yaw+=clamp(angDiff(w.yaw,y),-7*dt,7*dt);
  const st=STYLE[s.t[0]]||STYLE[0],pack=foes.length-(boss.on?1:0);b.cd-=dt*(w.slowT>0?.6:1)*(t===me&&stillT>1.1?1.5:1);if(!b.move&&b.cd<.6)b.move=pickMove(w);
  const turn=!winding&&packT<=0;if(b.cd<=0&&turn&&g<(REACH[b.move]||6)){
   if(!b.feinted&&Math.random()<st.feint){b.feinted=true;w.busy=C.run(feint(w,t,st),w);b.cd=.12;return}b.feinted=false;
   const strong=w.lv>5&&Math.random()<(st.heavy||.2)&&MOVES[b.move].p<90;w.windK=clamp(1.15-w.lv*.014,.8,1.1);w.busy=C.run(M.cast(w,t,b.move,strong),w);w.casting=w.busy;if(!w.minion&&G.wild.note)G.wild.note(w.sp,'moves');b.move=null;winding++;packT=pack>1?2:0;b.act=null;
   const more=!b.combo&&w.lv>3&&pack<2&&Math.random()<st.again;b.combo=more;b.cd=more?rnd(.35,.6):rnd(1.15,2.1)*(s.temper==='fierce'?.85:1)*clamp(1.22-w.lv*.012,.92,1.2)*(pack>1?1.15+pack*.12:1);return}
  /* between attacks it does something: press in, circle, spring back, or run round behind */
  b.actT=(b.actT||0)-dt;if(!b.act||b.actT<=0){let q=Math.random()*(st.press+st.circle+st.back+st.flank);b.act=(q-=st.press)<0?'press':(q-=st.circle)<0?'circle':(q-=st.back)<0?'back':'flank';b.actT=rnd(.9,1.9);b.turn=Math.random()<.5?1:-1;if(st.hop&&(b.act==='back'||b.act==='flank')&&b.cd>.5&&g<6){const a=y+(b.act==='back'?Math.PI:1.5*b.turn);w.busy=C.run(spring(w,Math.sin(a),Math.cos(a),2.8),w);return}}
  let want=(pack>1&&!turn?1.6:0)+(s.temper==='timid'?st.near+.8:st.near);if(b.act==='press')want-=1;if(b.act==='back')want+=1.8;if(b.cd<.6)want=Math.min(want,(REACH[b.move]||6)-2.4);
  const run=(3.3+s.spd*.08)*(st.fast||1);let v=0,mx=0,mz=0;if(g>want+.8){v=run;mx=dx/d;mz=dz/d;if(b.act==='flank'||g<want+3){mx+=dz/d*b.turn*.6;mz-=dx/d*b.turn*.6}}else if(g<want-1.2){v=run*.75;mx=-dx/d+dz/d*b.turn*.5;mz=-dz/d-dx/d*b.turn*.5}else{v=b.act==='flank'?run*.95:b.act==='circle'?run*.6:1.2;mx=dz/d*b.turn;mz=-dx/d*b.turn}
  /* room for the others in a pack */
  if(pack>1)for(const o of foes)if(o!==w&&!o.boss){const ox=w.pos.x-o.pos.x,oz=w.pos.z-o.pos.z,q=Math.hypot(ox,oz);if(q<3.2&&q>.01){mx+=ox/q*.9;mz+=oz/q*.9;v=Math.max(v,1.6)}}
  const ml=Math.hypot(mx,mz)||1;if(w.slowT>0)v*=.5;const side=w.side0;C.steer(w,mx/ml,mz/ml);b.v=damp(b.v||0,v,9,dt);if(w.side0!==side)b.turn=-b.turn;const x0=w.pos.x,z0=w.pos.z;C.go(w,x0+C.dx*b.v*dt,z0+C.dz*b.v*dt);w.speed=w.fightSpeed=Math.hypot(w.pos.x-x0,w.pos.z-z0)/Math.max(dt,1e-3);if(w.speed<b.v*.3&&b.v>1.5){b.jam=(b.jam||0)+dt;if(b.jam>.5){b.jam=0;b.turn=-b.turn;b.act='circle';b.actT=1}}else b.jam=0}
 /* ---- your buddy in a fight ---- */
 let orbit=0,autoT=1,orbDir=1,queue=null;const auto=id=>{const m=MOVES[id]||MOVES.tackle;return{id,m:{t:m.t,p:13},p:13,auto:true}};
 function*nip(t){const d=Math.max(0,M.gap(buddy,t)+.1);buddy.yaw=M.aim(buddy,t);C.anim(buddy,'attack');yield*M.dash(buddy,d,.16,{hop:.25,at:.7,hit(){const L=G.party.moves(buddy.data);if(C.ok(t)&&M.gap(buddy,t)<1.4)hurtFoe(buddy,t,auto(L[1]||L[0]))}});yield*M.dash(buddy,-1.5,.24,{hop:.3,at:2})}
 function*evade(sx,sz){buddy.inv=.42;C.fx('burst','dust',C.v(buddy.pos.x,buddy.pos.y+.1,buddy.pos.z),{n:6});let k=0;while(k<.24){const dt=yield 0;k+=dt;C.go(buddy,buddy.pos.x+sx*11*dt,buddy.pos.z+sz*11*dt);buddy.lift=Math.sin(Math.min(1,k/.24)*Math.PI)*.6}buddy.lift=0}
 const dodgeDir=s=>{let x,z;if(s.kind==='line'){const sn=Math.sin(s.yaw),cs=Math.cos(s.yaw),l=(buddy.pos.x-s.x)*cs-(buddy.pos.z-s.z)*sn,q=l>=0?1:-1;x=cs*q;z=-sn*q}else{x=buddy.pos.x-s.x;z=buddy.pos.z-s.z;const d=Math.hypot(x,z)||1;x/=d;z/=d;if(!x&&!z)x=1;if(s.r0){const mid=(s.r+s.r0)/2;if(d<mid){x=-x;z=-z}}}return[x,z]};
 function hop(s,cmd){if(buddy.entry)return;if(C.busy(buddy)&&!buddy.busy.auto&&!cmd)return;const[x,z]=s?dodgeDir(s):[Math.cos(buddy.yaw)*orbDir,-Math.sin(buddy.yaw)*orbDir];C.cancel(buddy);buddy.busy=C.run(evade(x,z),buddy);buddy.busy.auto=true;buddy.inv=.42;buddy.invCmd=!!cmd}
 C.buddyFight=dt=>{const t=target();C.main=t;
  for(const s of T.live)if(!s.done&&s.side==='them'&&!s.safe&&!s.hold&&s.t<.34&&!s.bseen&&inside(s,buddy.pos.x,buddy.pos.z,buddy.radius*.4)){s.bseen=1;if(buddy.inv<=0&&Math.random()<TUNE.evade+clamp(buddy.lv-(s.by&&s.by.lv||1),-6,6)*.03)hop(s)}
  for(const s of T.live)if(s.hold&&s.side==='them'&&!s.done&&!C.busy(buddy)&&inside(s,buddy.pos.x,buddy.pos.z,.6)&&buddy.inv<=0){hop(s);break}
  if(queue){queue.t-=dt;if(!C.busy(buddy)||buddy.busy.auto){const q=queue;queue=null;doMove(q)}else if(queue.t<=0)queue=null}
  if(C.busy(buddy)){buddy.lock=true;return buddy.speed}
  if(!t){const d=gd(buddy);if(d>3){buddy.step(P.pos.x,P.pos.z,clamp(d*2,2,9),dt);return 6}return 0}
  const g=M.gap(buddy,t),R=t.guardian?3.4:2.5;orbit+=dt*.35*orbDir;if(Math.random()<dt*.15)orbDir=-orbDir;autoT-=dt;
  if(gd(buddy)>24){buddy.step(P.pos.x,P.pos.z,9,dt);return 9}
  if(autoT<=0&&!(t.boss&&!t.boss.open)&&(t.boss||t.hp>t.maxHp*.46)&&g<4.5){autoT=rnd(1.6,2.4);buddy.busy=C.run(nip(t),buddy);buddy.busy.auto=true;return 3}
  /* stand to one side of the line between you and the foe */
  const pa=Math.atan2(P.pos.x-t.pos.x,P.pos.z-t.pos.z)+.9*orbDir+Math.sin(orbit)*.6,dd=C.rad(t)+C.rad(buddy)+R,gx=t.pos.x+Math.sin(pa)*dd,gz=t.pos.z+Math.cos(pa)*dd,q=Math.hypot(gx-buddy.pos.x,gz-buddy.pos.z);let v=0;if(q>.5){v=clamp(q*2.4,1.4,8);buddy.lock=q<3;buddy.step(gx,gz,v,dt);buddy.lock=false}
  if(q<3)buddy.yaw+=clamp(angDiff(buddy.yaw,M.aim(buddy,t)),-9*dt,9*dt);return v};
 function target(range=26){const l=P.locked;if(l&&foes.includes(l)&&C.ok(l))return l;let b=null,bd=1e9;for(const w of foes){if(!C.ok(w))continue;/* one that already sits and waits for light is left alone while others still stand */const g=gd(w),d=g+(w===C.main?-3:0)+(w.minion?-1:0)+(w.down>0?30:0);if(d<bd&&g<range){bd=d;b=w}}return b}
 C.target=target;/* a tag: what was waiting is gone, but a free STRONG is not lost */C.dropQueue=()=>{if(queue&&queue.free)B.free=Math.max(B.free,2);queue=null;autoT=1.4};
 /* a wild buddy in front that is not fighting yet */
 function anyWild(range){const l=P.locked;if(l&&l.pos&&l.hp>0&&l.state!=='calm'&&gd(l)<range+6)return l;let b=null,bd=1e9;const fxx=-Math.sin(P.camYaw),fz=-Math.cos(P.camYaw);for(const w of C.foesNear()){if(!C.ok(w)||w.guardian&&!w.boss)continue;const dx=w.pos.x-P.pos.x,dz=w.pos.z-P.pos.z,d=Math.hypot(dx,dz);if(d>range||(dx*fxx+dz*fz)/(d||1)<.2)continue;if(d<bd){bd=d;b=w}}return b}
 /* ---- commands ---- */
 const cds={},press=[-1,-1,-1,-1];
 const moves=()=>P.bonded?G.party.moves(P.bonded):G.party.lead?G.party.moves(G.party.lead):[];
 const key=id=>(buddy.data?buddy.data.uid:'')+id;
 const phantom={phantom:true,side:'them',pos:V(),hp:1,radius:.3};
 function*command(q){const t=q.t0,m=MOVES[q.id];if(!P.bonded&&!t.phantom&&m.p){let k=0;const R=q.node?1.6:(REACH[q.id]||5)*.7;while(k<1.3&&C.ok(t)&&M.gap(buddy,t)>R){const dt=yield 0;k+=dt;const b=C.body(t);buddy.step(b.x,b.z,10.5,dt)}}
  yield*M.cast(buddy,t,q.id,q.strong,{node:q.node,gentle:q.free})}
 /* with nobody to fight, a move works on the land: first what lies over a patch in front of you, then a tree or a rock. A kind that can do nothing for a gate only asks once in a while */
 const NODES=['tree','rock','ore','bush'],ahead=(p,r,k)=>{const y=P.bonded?P.yaw:P.camYaw+Math.PI,dx=p.x-P.pos.x,dz=p.z-P.pos.z,d=Math.hypot(dx,dz)||1;return d<r&&(dx*Math.sin(y)+dz*Math.cos(y))/d>k};
 function gateFor(id){let g=null;try{g=G.sprouts.gateNear?G.sprouts.gateNear(P.pos,7-1.75,P.bonded?P.yaw:P.camYaw+Math.PI):null}catch(e){}return g&&g.pos&&g.alive&&ahead(g.pos,7.01,.35)&&(g.want===undefined||g.want===MOVES[id].t||!(G.time-g.told<20))?g:null}
 function nodeFor(){let n=G.flora.nearestNode?G.flora.nearestNode(P.pos,NODES,P.bonded?5:7):null;return n&&P.bonded&&!ahead(n.pos,5,.35)?null:n}
 function doMove(q){let t=C.active?target():null,node=null;if(!t){t=anyWild(P.bonded?14:18);if(MOVES[q.id].p&&!(t&&t===P.locked)){const g=gateFor(q.id);if(g&&(!t||gd(t)>gd(g)))node=g,t=null}}if(!t&&MOVES[q.id].p){node=node||nodeFor();const a=C.body(buddy);if(node)phantom.pos.copy(node.pos);else{const y=P.bonded?P.yaw:P.camYaw+Math.PI;phantom.pos.set(a.x+Math.sin(y)*5,a.y,a.z+Math.cos(y)*5)}t=phantom}
  if(P.bonded&&t&&!t.phantom&&MOVES[q.id].p&&M.gap(buddy,t)>(REACH[q.id]||6)+3){const a=C.body(buddy);phantom.pos.set(a.x+Math.sin(P.yaw)*5,a.y,a.z+Math.cos(P.yaw)*5);t=phantom}
  if(!t)t=phantom;C.cancel(buddy);q.t0=t;q.node=node;buddy.busy=C.run(command(q),buddy);const total=COOL(q.id)*(q.strong?2:1);if(!q.free)cds[key(q.id)]={t:total,T:total};G.emit('move',{id:q.id,strong:q.strong,buddy:buddy.data})}
 const B={active:false,foes,foe:null,guardian:null,TUNE,handlesBondMoves:true,drivesFoes:true,free:0,threats:T.live,get buddy(){return buddy.out||P.bonded?buddy:null},get main(){return C.main},/* true while blows on the foe w (or the Guardian) do nothing and only light works */shielded:w=>{w=w||B.guardian;return!!(w&&w.shielded)},
  /* what your light is multiplied by on w right now, pack share and all. 1 when it is not in a fight */
  lightFactor,POISE,inside,C,
  moves,slots:()=>moves().map((id,i)=>({id,n:MOVES[id].n,t:MOVES[id].t,p:MOVES[id].p,cd:B.cooldown(i)})),
  /* 1 = just used, 0 = ready */
  cooldown(i){const id=moves()[i];const c=id&&cds[key(id)];return c&&c.t>0?c.t/c.T:0},cooldownLeft(i){const id=moves()[i],c=id&&cds[key(id)];return c?Math.max(0,c.t):0},
  useMove(i,strong=false){const id=moves()[i];if(!id||!G.playing)return false;if(!P.bonded&&!(buddy.out&&buddy.hp>0)){toast(G.party.lead?'Your buddy needs rest.':'No buddy yet.');return false}
   const free=B.free>0;if(!free&&B.cooldown(i)>0){snd('deny');return false}if(free){B.free=0;strong=true}const q={id,strong:!!strong,free,t:buddy.busy&&buddy.busy.tag?2.2:.9};if(C.busy(buddy)&&!buddy.busy.auto){if(P.bonded||queue){if(free)B.free=1;return false}queue=q;return true}doMove(q);return true},
  attack(att,id,t,strong){if(!att||!t)return;att.busy=C.run(M.cast(att,t,id,strong),att);return att.busy},
  tag:i=>tag.tag(i),tagRest:i=>tag.rest(i),tagNext:()=>tag.next(),
  startGuardian:i=>boss.start(i),recall(){if(buddy.out&&!P.bonded){buddy.away();buddy.whole()}},
  /* leave a fight at once (story, fast travel) */
  stop(){boss.stop('left');for(const w of[...foes]){if(!w.boss)w.state='roam'}over(false);clean()},
  update};
 const boss=createBosses(G,C,B);C.boss=boss;const tag=C.tag=createTag(G,C,B);
 function clean(){for(const t of tasks)end(t);tasks.length=0;T.clear();T.clearProps();buddy.lift=0;buddy.busy=null;buddy.entry=null;C.slow=1;C.slowT=0;queue=null}
 function buttons(dt){for(let i=0;i<4;i++){if(i===0&&G.phoneUI&&G.phoneUI.wantsUp&&G.phoneUI.wantsUp())continue;const k='m'+(i+1),I=G.input;if(I.pressed(k)){press[i]=0;I.eat(k)}if(press[i]<0)continue;if(I.held(k)){press[i]+=dt;if(press[i]>=HOLD){press[i]=-1;B.useMove(i,true)}}else{press[i]=-1;B.useMove(i,false)}}}
 let inv0=0,hurtNow=false,lost=0;G.on('hurt',()=>{hurtNow=true});G.on('bond',()=>{hurtNow=true;C.cancel(buddy)});G.on('unbond',()=>{hurtNow=true;C.cancel(buddy);if(buddy.data){buddy.pos.copy(P.pos);buddy.place(1.6)}});
 function dodgeWatch(){const v=P.invuln===true?1:+P.invuln||0,p=G.input.pressed('dodge')||v-inv0>.12&&!hurtNow;inv0=v;hurtNow=false;if(!p||now()-dodgeT<.25)return;dodgeT=now();let th=null;for(const s of T.live){if(s.done||s.side!=='them'||s.safe||s.hold)continue;if(s.t<.5&&inside(s,P.pos.x,P.pos.z,.25))s.near=true;if(s.t<.5&&buddy.out&&inside(s,buddy.pos.x,buddy.pos.z,buddy.radius*.4))th=s}
  /* your buddy hops when you do, if something is coming at it */
  if(C.active&&!P.bonded&&buddy.out&&(th||foes.some(w=>C.busy(w)&&w.bt&&w.bt.who===buddy)))hop(th,true)}
 function update(dt){if(G.mode==='title'||G.mode==='menu')return;if(!G.playing){if(buddy.out&&buddy.model&&buddy.model.update){buddy.model.setMove&&buddy.model.setMove(0,{});buddy.model.update(dt)}T.arenaUpdate(dt);boss.idle(dt);return}
  C.slowT=Math.max(0,(C.slowT||0)-dt);C.slow=C.slowT>0?C.slowT>.2?.22:1-C.slowT/.2*.78:1;if(B.free>0)B.free=Math.max(0,B.free-dt);
  for(const k in cds)if((cds[k].t-=dt)<=0)delete cds[k];
  dodgeWatch();if(!C.active)C.calmFor+=dt;watchFoes();boss.update(dt,dt*C.slow);buttons(dt);tag.update(dt);
  {stillT=Math.hypot(P.vel.x,P.vel.z)<.7?stillT+dt:0;packT=Math.max(0,packT-dt*C.slow);winding=0;for(const w of foes)if(!w.boss&&w.casting&&!w.casting.dead)winding++}const fd=dt*C.slow;for(let i=0;i<foes.length;i++)if(!foes[i].boss)think(foes[i],fd);
  runTasks(dt);T.update(dt,C.slow);if(P.bonded&&C.active){C.main=target();if(queue&&!C.busy(buddy)){const q=queue;queue=null;doMove(q)}}
  buddy.update(dt);T.arenaUpdate(dt);
  for(const w of foes){const r=w.model&&w.model.root;if(!r||w.boss)continue;if(w.lift)r.position.y=w.pos.y+w.lift;}}
 /* ---- losing, loading ---- */
 const reset=why=>{boss.stop(why);for(const w of[...foes])if(!w.boss)w.state='roam';over(false);clean()};
 G.on('faint',()=>reset('faint'));
 const fresh=()=>{reset('reset');boss.fresh();buddy.reset();tag.reset();for(const k in cds)delete cds[k];B.free=0;C.calmFor=99};G.on('newgame',fresh);G.on('loaded',fresh);
 G.on('healed',()=>buddy.whole());
 return B}
