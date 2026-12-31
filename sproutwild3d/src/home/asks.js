/* G.asks: THE VALLEY ASKS (docs/ROUND5.md B4, docs/ASKS.md). Somebody has a "!" over their head and a favour to ask. One runs at a time, taking another keeps your step.
   Nothing expires, nothing repeats, nothing pays. What it leaves behind stays for ever. One ask = one file ask-<id>.js; the list is asks-list.js.

   now -> {id,name,text,pos,who,step}|null   the one you said yes to: a line for the pause menu and a dot for the map
   busy   true only while it really holds you (a scene, a throwing game with you in the middle of it): then nobody else should start anything
   wants(id) -> bool   that person has a "!" now       talk(id) -> false, or a Promise when the talk was about an ask
   n, helped   how many there are, how many are done     force(id,step=0)  start it there (tests)     stop(why)  back to the start of the step     lamps  eight booleans while an ask has the street lamps, else null

   AN ASK  export default {id, who, name, when:c=>bool, open:['...'], yes:['I am in','Not now']|false, todo:'one line for the pause menu', steps:[...], end:[[id,'...',{act,face,wait}],...], keep:(K,on)=>{}}
     when(c)  c = {q number of the quest step, quest, n Sigils, ended, day, h, met(id), did(askId), exp expeditions open, trips, flags}
     open     lines in the talk box, spoken by who (or ['ID','...']). The last one stands over the two answers. yes:false: no words, no question, it starts at once
     begin    begin:K=>{} as each step begins: things that lie there while the ask runs
     end      said over the heads when the last step is done, wherever they stand. K.meet(who) first, or a {do:'back'} step
     keep     what stays: called with on=true when it is done and on every load after that. Everything it makes with K is put away again by itself on a new game
   A STEP  {do, text: its own line for the menu, at:[x,z]|K=>[x,z] (the dot, and where it happens), r, hour:[from,to] or from,to, ...}. If anything gets in the way it starts again from ITS beginning
     go     {at,r}                      be there
     hour   {hour:[from,to],at,r}       be there at that time of day (at may be left out)
     calm   {sp,at}                     have one of these, at Sunkeep or with you. If none is about near at, one turns up
     be     {at,r,form,t,move}          be bonded as form there (a species, or a skill: DIG, SMASH), still for t seconds (move:1 moving counts too). A button there does the BOND
     hit    {at:K=>[pos,...],r2,h,n,kinds,had(K,i) done before,open(K,i,done) may be hit now,each(K,kind,i,s),miss(K,kind,i,s)}   throw a sprout at each of them. each answers 'stay' (K.keep(s) was called), 'stick', false (does not count) or nothing
     carry  {hold,at,r}                 walk there with your hands full (no throwing)
     trip   {n,t,way:[[x,z],...],to}    n sprouts of the squad go off along way and are back at to after t seconds
     back   {who}                       go to them; they come to meet you
       every step may have also:K=>{} (runs as it begins: a friend who comes along, a thing that lies there) and back may have then:async K=>{} (they are in front of you now)
     play   {at,r,hour,run:async K=>{}} the one bit that is special. leash:m, how far you may go before it is called off (default r+18)

   K  everything is put away or given back whatever way it ends. Any wait is cut (it throws) when the step is called off, so just await and never clean up by hand.
     G W T P  id  far(at) -> metres from Will   near(at,r)   rnd(a,b)   day hour quest   mem {} saved with the ask    off(fn)   every(fn(dt))
     wait(s)  until(()=>bool,max) -> bool (false: max seconds went by)   during(s,(k,dt)=>{}) k 0..1   all([...])
     npc(id)  head(id) -> Vector3 a little over the head   claim(...ids) -> Promise (waits until they are free)   free(id)   send(id,to,{speed,act,item,face})   put(id,to,o)   act(id,pose,item)   once(id,pose)
     meet(id,{r}) they come up to Will, also out of their house   face(id,{x,z}|null)   mood(id,expression)
     say([[id|'WILL'|'',text,{act,face,wait}],...])   over the heads, one after the other   over(id,text,t)  one line, now
     prop(name,x,z,{yaw,up,s}) a thing from asks-props.js   add(object3D,x,z,o)   drop(object3D)   place(o,x,z,yaw,up)   glow(pos,{color,r,k}) -> {set}   clear(x,z,r) no plants there   solid({x,z,r,top}|{x,z,w,d,yaw,y0,y1})
     mark({pos,r,h,when,pri,hit(s)})   something to throw at      point(pos|()=>pos)  a small arrow over it, while you are within 45 m      use({pos,r,label,when,fn,pri})  a USE button
     body(sp,x,z,{dark,scale,yaw}) -> {model,pos,yaw,go(x,z,speed)->Promise,play(n),look(v),up,base:a fixed height,after(dt),veil()} a buddy that is not in the wild list and that nothing can hurt
     follow(b,{r}) that body trots after Will from now on      near spot: spot(x,z,r) -> [x,z] free ground near there or null
     keep(s) -> {type,stage,model,pos,yaw}  a thrown sprout stays with you as an actor; it goes back to the squad by itself     lend(n) -> [the same] taken from the squad      has(sp) -> the buddy or null
     bond(sp|buddy) -> bool   the light of the BOND does not run out while K lives, once you called it
     stand(x,z,yaw) puts Will there, out of the picture or in it, his sprouts behind him: do it on a cut (cam with t:0)
     scene(on) nobody can move, no buttons on the screen; pushing the stick hurries it (waits get short)     cam({pos:[x,y,z],look:[x,y,z],t,fov})|null   tall: held upright
     time(h,s) -> Promise  the clock runs on to hour h in s seconds   fx(name,...)   snd(name,pos,{vol,rate})   shake(k) */
import {THREE,GLOWMAT,part,merge,ball,cyl,cone,clamp,lerp,damp,angDiff,dist2} from '../core/kit.js';import {sp as spOf,WILDS} from '../core/data.js';import {ASKS} from './asks-list.js';import * as PROPS from './asks-props.js';import {SFX} from '../world/audio-sfx.js';
/* what to play until there is a sound of its own */const ALT={clack:['step_wood',2.1],clap:['step_stone',1.7]};
const CUT={cut:1},QUESTS=['wake','berries','starter','meadow','first','bond','home','plot','town','stone','sigils','king','bottie','end','free'],V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),SEE=40;
export function createAsks(G,T){
 const W=G.world,P=G.player,H=(x,z)=>W.heightAt(x,z),floor=(x,z)=>W.groundAt(x,z,H(x,z)+.6),by=id=>ASKS.find(a=>a.id===id),xz=a=>Array.isArray(a)?a:a?[a.x,a.z]:null,owners=[],stays={};
 let run=null,clk=0,restT=0,scanT=0,wanting=[],talked=null,fails=0,pushT=0,lampSet=null,booted=false;
 const D=()=>{const d=G.save.d,q=d.asks&&typeof d.asks==='object'?d.asks:d.asks={v:1};if(q.on===undefined)q.on=null;for(const k of['s','done','x'])if(!q[k]||typeof q[k]!=='object')q[k]={};return q};
 const quest=()=>QUESTS.indexOf(G.save.d.quest),live=()=>G.mode==='play'||G.mode==='scene'&&!!run&&!(G.story&&G.story.busy);
 const facts=()=>{const d=G.save.d,q=quest(),a=D();return{bond:!!G.bond&&G.bond.on,q,quest:d.quest,n:d.sigils.length,ended:!!d.flags.ended,day:G.sky.day,h:G.sky.hour,flags:d.flags,met:id=>!!(d.life&&d.life.met&&d.life.met[id]),did:id=>!!a.done[id],exp:q>6,trips:d.home&&d.home.trips||0}};
 const fighting=()=>!!(G.battle&&(G.battle.active||G.battle.guardian)),event=()=>!!(G.guardians&&G.guardians.event),taken=()=>!!(G.story&&G.story.busy)||!!(G.joins&&G.joins.busy)||!!(G.ui&&(G.ui.meeting||G.ui.talking))||!!(T.moving||T.waiting||T.talking),clear=()=>G.mode==='play'&&!P.dead&&!fighting()&&!event()&&!taken()&&!(G.tales&&G.tales.now);
 const within=(h,[a,b])=>a<=b?h>=a&&h<b:h>=a||h<b;
 /* ---------- one owner of things: a running step, or what an ask left behind ---------- */
 function owner(a,stay){const o={a,stay,dead:false,off:[],tick:[],waits:[],props:[],bodies:[],held:[],pts:[],who:[],scene:false,hurry:false,busy:false};owners.push(o);o.K=kit(o);return o}
 function close(o,gone){if(o.dead)return;o.dead=true;const i=owners.indexOf(o);if(i>=0)owners.splice(i,1);if(o.scene){if(gone){P.frozen=false;P.shot(null,0);if(G.mode==='scene')G.setMode('play')}else o.K.scene(false)}for(const f of o.off.splice(0).reverse())try{f(gone)}catch(e){console.error('ask',o.a.id,e)}
  for(const m of o.props)m.removeFromParent();for(const b of o.bodies)b.model.dispose();for(const h of o.held.splice(0))home(h,gone);for(const id of o.who.slice())letGo(o,id);for(const w of o.waits.splice(0))w.no(CUT)}
 const home=(h,gone)=>{if(gone)return;h.model.root.visible=true;h.model.root.rotation.x=h.model.root.rotation.z=0;const s=G.sprouts.back(h.model,h.pos);if(s&&h.hat)s.hat=h.hat};
 const letGo=(o,id)=>{const i=o.who.indexOf(id);if(i<0)return;o.who.splice(i,1);const n=T.npcs[id];if(n){n.turn=null;if(n._m){n._m.play(null);n._m.setExpression&&n._m.setExpression('neutral')}}try{G.life.release(id,'ask')}catch(e){}};
 function kit(o){const far=at=>{const q=xz(typeof at==='function'?at():at);return q?Math.hypot(q[0]-P.pos.x,q[1]-P.pos.z):1e9},vec=p=>p instanceof THREE.Vector3?p:Array.isArray(p)?p.length>2?V(...p):V(p[0],floor(p[0],p[1]),p[1]):V(p.x,p.y===undefined?floor(p.x,p.z):p.y,p.z);
  const track=f=>{o.off.push(f);return f},wait=s=>new Promise((ok,no)=>{if(o.dead)return no(CUT);o.waits.push({t:s,ok,no})}),until=(f,max=1e9)=>new Promise((ok,no)=>{if(o.dead)return no(CUT);o.waits.push({f,t:max,ok,no})}),guard=p=>Promise.resolve(p).then(v=>{if(o.dead)throw CUT;return v});
  const K={G,W,T,P,id:o.a.id,far,near:(at,r)=>far(at)<r,rnd:(a=0,b=1)=>a+Math.random()*(b-a),get day(){return G.sky.day},get hour(){return G.sky.hour},get quest(){return G.save.d.quest},get mem(){const x=D().x;return x[o.a.id]||(x[o.a.id]={})},get tall(){return innerWidth<innerHeight},get dead(){return o.dead},
   off:track,every:f=>{o.tick.push(f)},wait,until,all:L=>guard(Promise.all(L)),during:(s,f)=>new Promise((ok,no)=>{if(o.dead)return no(CUT);o.waits.push({during:f,t:s,s,ok,no})}),
   npc:id=>T.npcs[id],head(id){const n=T.npcs[id],m=id==='WILL'?P.model:n&&n._m,b=m&&(m._hd||(m._hd=m.root.getObjectByName('head')));if(b){const q=b.getWorldPosition(V());q.y+=.42;return q}const p=id==='WILL'?P.pos:n.pos;return V(p.x,p.y+2,p.z)},
   async claim(...ids){for(const id of ids){if(o.who.includes(id))continue;await until(()=>G.life&&G.life.claim(id,'ask'));o.who.push(id)}},free:id=>letGo(o,id),
   send:(id,to,q)=>guard(G.life.send(id,to,q||{})),put:(id,to,q)=>G.life.put(id,to,q||{}),act(id,a='',item){if(id==='WILL'){P.model.play(a||null);if(item!==undefined)P.model.hold(item);return}G.life.act(id,a,item)},once(id,a){const m=id==='WILL'?P.model:T.npcs[id]&&T.npcs[id]._m;return m?m.play(a)||0:0},
   face(id,p){const n=T.npcs[id];if(!n)return;if(!p){n.turn=null;return}n.turn={x:p.x,z:p.z};n.face=Math.atan2(p.x-n.pos.x,p.z-n.pos.z)},mood(id,e){const m=id==='WILL'?P.model:T.npcs[id]&&T.npcs[id]._m;m&&m.setExpression&&m.setExpression(e)},
   async meet(id,{r=2.3,speed=1.9}={}){await K.claim(id);const n=T.npcs[id],away=n.hidden&&(n.L.key==='away'||n.L.key==='carried'||far(n.pos)>40);if(away){let i=0;while(!await guard(G.life.bring(id,{r,from:15}))&&i++<6)await wait(1.5);return}
    for(let i=0;i<10;i++){const dx=n.pos.x-P.pos.x,dz=n.pos.z-P.pos.z,d=Math.hypot(dx,dz)||1;if(!n.hidden&&d<r+.8)break;const p=n.sit!=null&&d<r+2.4?null:[P.pos.x+dx/d*r,P.pos.z+dz/d*r];if(!p)break;const ok=K.send(id,p,{speed,face:P.pos});await Promise.race([ok,wait(1.4)])}G.life.act(id,'');K.face(id,P.pos)},
   async say(L,q={}){const V0=G.voice;await until(()=>!V0.busy||V0.busy&&!V0._.job&&!V0.now,8);const r=await guard(V0.play(L,Object.assign({far:34,scene:o.scene,need:()=>o.dead?'cut':P.bonded&&!q.bonded?false:true},q)));if(r!=='done')throw CUT},over:(id,t,s)=>G.voice.over(id,t,{now:1,far:40,t:s}),
   make:n=>make(n),prop(name,x,z,q={}){const m=make(name);return K.add(m,x,z,q)},drop(m){const i=o.props.indexOf(m);if(i>=0)o.props.splice(i,1);m.removeFromParent()},add(m,x,z,q={}){o.props.push(m);m._stay=o.stay;m._on=1;if(q.s)m.scale.setScalar(q.s);if(x!==undefined)K.place(m,x,z,q.yaw||0,q.up||0);G.scene.add(m);return m},place(m,x,z,yaw=m.rotation.y,up=0){m.position.set(x,floor(x,z)+up,z);m.rotation.y=yaw;return m},
   glow(pos,q){const h=G.sky.addGlow&&G.sky.addGlow(pos,q||{});if(!h)return{set(){},off(){}};track(()=>h());return{set:q=>h.set(q),off:h}},clear(x,z,r){const u=G.flora.clearArea&&G.flora.clearArea(x,z,r);if(u)track(u)},solid(c){track(c.w?W.addBox(c):W.addCollider(c))},
   mark(q){if(!G.sprouts.mark){console.warn('asks: sprouts.mark is missing');return()=>{}}return track(G.sprouts.mark(q))},point(p){const e=typeof p==='function'?p:()=>p;o.pts.push(e);return()=>{const i=o.pts.indexOf(e);if(i>=0)o.pts.splice(i,1)}},use:q=>track(G.interact.add(Object.assign({r:2.6,pri:1.5},q,{when:()=>!o.dead&&(!q.when||!!q.when())}))),
   body(sp,x,z,q={}){const m=G.creatures.make(sp,q.scale?{dark:q.dark||0,scale:q.scale}:{dark:q.dark||0}),b={sp,model:m,pos:V(x,floor(x,z),z),yaw:q.yaw||0,speed:0,to:null,up:0,ghost:q.ghost||0,play:n=>m.play(n),look:v=>m.lookAt(v),gone(){const i=o.bodies.indexOf(b);if(i>=0)o.bodies.splice(i,1);m.dispose()},
     go(x,z,speed=2){if(b.to)b.to.ok(false);return new Promise(ok=>{b.to={x,z,speed,ok,t:Math.hypot(x-b.pos.x,z-b.pos.z)/speed*2+1.5}})},stop(){if(b.to){b.to.ok(false);b.to=null}}};m.root.position.copy(b.pos);m.root.rotation.y=b.yaw;o.bodies.push(b);return b},
   follow(b,{r=2.6,speed=7.6}={}){let t=0;K.every(dt=>{const d=dist2(b.pos,P.pos);if(d>30&&!G.life.seen(b.pos.x,b.pos.z,1)&&P.grounded!==false){const a=P.camYaw+K.rnd(-.6,.6),p=K.spot(P.pos.x+Math.sin(a)*9,P.pos.z+Math.cos(a)*9,3);if(p){b.stop();b.pos.set(p[0],floor(...p),p[1])}return}if(b.held)return;if((t-=dt)>0)return;t=.18;if(d>r+.7){const a=Math.atan2(b.pos.x-P.pos.x,b.pos.z-P.pos.z);b.go(P.pos.x+Math.sin(a)*r,P.pos.z+Math.cos(a)*r,clamp(1.6+(d-r)*1.7,1.6,speed))}else{b.stop();b.yaw+=angDiff(b.yaw,Math.atan2(P.pos.x-b.pos.x,P.pos.z-b.pos.z))*.35}})},
   spot(x,z,r=4,room=.7){for(let i=0;i<26;i++){const a=i*2.4,q=i?r*Math.sqrt(i/26):0,X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q;if(W.free(X,Z,room)&&W.waterAt(X,Z)===null&&!(i<18&&G.flora.inTallGrass&&G.flora.inTallGrass(X,Z))&&Math.abs(H(X+.6,Z)-H(X-.6,Z))<.9&&Math.abs(H(X,Z+.6)-H(X,Z-.6))<.9)return[X,Z]}return null},
   keep(s){const model=G.sprouts.leave(s,{lend:1}),h={type:s.type,stage:s.stage,hat:s.hat||0,model,pos:s.pos.clone?s.pos.clone():V(s.pos.x,s.pos.y,s.pos.z),yaw:s.yaw||0,speed:0};o.held.push(h);return h},
   lend(n){const S=G.sprouts,L=S.list.filter(s=>s.state==='follow'||s.state==='back'||s.state==='play').sort((a,b)=>dist2(a.pos,P.pos)-dist2(b.pos,P.pos)).slice(0,n);return L.map(s=>{const h=K.keep(s);return h})},back(h){h.model.root.rotation.x=h.model.root.rotation.z=0;const i=o.held.indexOf(h);if(i>=0){o.held.splice(i,1);home(h)}},
   has:sp=>{const d=G.save.d,L=d.party.concat(d.box);return L.find(b=>b.sp===sp&&b.hp>0)||L.find(b=>b.sp===sp)||null},
   bond(q){const b=typeof q==='string'?K.has(q):q;if(!b)return false;if(P.bonded===b)return true;if(P.bonded)P.unbond();if(!(b.hp>0))b.hp=1;P.bondEnergy=1;o.full=1;return!!P.bond(b,{favor:1})},light(on=1){o.full=on},
   stand(x,z,yaw){P.vel.set(0,0,0);P.teleport(x,z,yaw);const S=G.sprouts;for(const s of S.list)if(s.state==='follow'||s.state==='back'){const a=Math.random()*6.28;s.pos.set(x-Math.sin(yaw)*1.4+Math.sin(a)*.8,0,z-Math.cos(yaw)*1.4+Math.cos(a)*.8);s.pos.y=floor(s.pos.x,s.pos.z)}},
   scene(on){if(!!on===o.scene)return;o.scene=!!on;o.hurry=false;pushT=0;if(on){G.setMode('scene');P.frozen=true}else{P.frozen=false;P.shot(null,.8);if(G.mode==='scene')G.setMode('play')}},
   cam(q){if(!q){P.shot(null,.8);o.cam=0;return}const c={...q,pos:vec(q.pos),look:vec(q.look)};if(!o.cam)track(()=>{if(o.cam)P.shot(null,.7)});o.cam=1;P.shot(c)},
   async time(h,s){let from=G.sky.hour,d=((h-from)%24+24)%24,last=0;await K.during(s,k=>{const e=d*(k-last);last=k;let q=G.sky.hour+e;if(q>=24)q-=24;G.sky.setHour(q)})},
   fx:(n,...a)=>{try{return G.fx[n]&&G.fx[n](...a)}catch(e){}},snd:(n,p,q)=>{const a=!SFX[n]&&ALT[n];try{G.audio.play(a?a[0]:n,Object.assign({pos:p},q,a?{rate:a[1]*(q&&q.rate||1)}:null))}catch(e){}},shake:k=>K.fx('shake',k),lamps(L){lampSet=L},floor};
  track(()=>{if(o.lamps)lampSet=null});return K}
 const make=n=>{const m=PROPS.prop&&PROPS.prop(n);if(m)return m;console.warn('asks: no prop '+n);return new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),GLOWMAT)};
 /* ---------- the steps ---------- */
 const at=(st,K)=>xz(typeof st.at==='function'?(q=>Array.isArray(q)&&q[0]&&typeof q[0]==='object'?q[0]:q)(st.at(K)):st.at);
 const here=(st,K,r)=>{const q=st.at&&at(st,K);return!q||K.near(q,r||st.r||8)},span=st=>st.hour||(st.from!==undefined?[st.from,st.to]:null),due=st=>!span(st)||within(G.sky.hour,span(st)),ready=(st,K,r)=>clear()&&due(st)&&here(st,K,r);
 const DO={
  go:(K,st)=>K.until(()=>G.mode==='play'&&here(st,K)),
  hour:(K,st)=>K.until(()=>G.mode==='play'&&due(st)&&here(st,K,st.r||30)),
  async calm(K,st){const q=()=>at(st,K);let t=0;K.every(dt=>{if((t-=dt)>0||!q()||K.has(st.sp))return;t=2;const[x,z]=q(),d=K.far([x,z]);if(d>95||d<26||G.wild.list.some(w=>w.sp===st.sp&&w.state!=='calm'&&Math.hypot(w.pos.x-x,w.pos.z-z)<70)||G.life.seen(x,z,1.4,95))return;const L=WILDS[W.regionAt(x,z).id]||WILDS.MEADOW,w=G.wild.spawn(st.sp,L.lv[0],x,z);K.off(()=>{});w.home.set(x,0,z)});await K.until(()=>!!K.has(st.sp)&&clear())},
  /* form: a species, or what it can do (DIG, SMASH, ...) */
  async be(K,st){let t=0;const kind=/^(DIG|DASH|GLIDE|SWIM|CLIMB|SMASH|GLOW)$/.test(st.form),fit=b=>!!b&&(kind?spOf(b.sp).bond===st.form:b.sp===st.form),d=G.save.d,who=()=>{const L=d.party.concat(d.box).filter(fit);return L.find(b=>b.hp>0)||L[0]||null};K.light();
   K.use({pos:()=>{const q=at(st,K);return V(q[0],P.pos.y,q[1])},r:Math.max(st.r||4,3),label:()=>{const b=who();return'BOND: '+(b&&(b.nick||b.sp)||'')},when:()=>!P.bonded&&!!who(),fn:()=>K.bond(who())});K.every(dt=>{t=P.bonded&&fit(P.bonded)&&here(st,K)&&(Math.hypot(P.vel.x,P.vel.z)<.6||st.move)?t+dt:0});await K.until(()=>t>=(st.t||3))},
  async hit(K,st,o){await K.until(()=>ready(st,K,st.near||34));const L=st.at(K);const P0=Array.isArray(L)&&L.length&&typeof L[0]==='object'?L:[L],done=P0.map((p,i)=>!!(st.had&&st.had(K,i))),need=st.n||P0.length;let n=done.filter(Boolean).length;o.busy=true;if(st.begin)await st.begin(K);
   P0.forEach((p,i)=>{const pos=p instanceof THREE.Vector3?p:p.pos||V(p[0],p[2]===undefined?floor(p[0],p[1]):p[2],p[1]),open=()=>(!done[i]||st.again)&&n<need&&(!st.open||st.open(K,i,done));K.mark({pos,r:p.r||st.r2||.8,h:p.h||st.h||1.2,when:open,pri:st.pri||3,hit(s){const k=s.type;if(st.kinds&&!st.kinds.includes(k)){return st.miss&&st.miss(K,k,i,s)||'back'}const r=st.each?st.each(K,k,i,s):undefined;if(r===false)return'back';if(!done[i]||st.again){done[i]=true;n++}return typeof r==='string'?r:'back'}});if(st.arrow!==false)K.point(()=>open()?pos:null)});
   await K.until(()=>n>=need);if(st.pause)await K.wait(st.pause)},
  async carry(K,st,o){P.model.hold(st.hold);o.full=0;o.hands=1;K.off(()=>P.model.hold(null));await K.until(()=>G.mode==='play'&&here(st,K,st.r||4))},
  async trip(K,st){await K.until(()=>clear()&&G.sprouts.count()>=(st.n||3));const L=K.lend(st.n||3);if(st.begin)st.begin(K,L);const w=st.way||[],end=xz(st.to)||w[0]||[P.pos.x,P.pos.z];await K.all(L.map((h,i)=>walk(K,h,w,i)));for(const h of L)h.model.root.visible=false;await K.wait(st.t||60);await K.until(()=>clear());const B=w.slice().reverse().concat([end]);L.forEach(h=>{h.model.root.visible=true});if(st.home)st.home(K,L);await K.all(L.map((h,i)=>walk(K,h,B,i)))},
  async back(K,st,o){const id=st.who||o.a.who;await K.until(()=>clear()&&(talked===id||K.near(T.npcs[id].pos,T.npcs[id].hidden?13:7)));talked=null;o.busy=true;await K.meet(id,st);if(st.then)await st.then(K)},
  async play(K,st,o){await K.until(()=>ready(st,K));o.busy=true;o.leash=st.at?(st.leash||(st.r||8)+18):0;await(st.run||st.play)(K)},
  async end(K,st,o){o.busy=true;const id=o.a.who;if(T.npcs[id]&&o.a.end.some(l=>l[0]===id)&&K.far(T.npcs[id].pos)>9)await K.meet(id);else if(T.npcs[id])await K.claim(id);if(id!=='KISS')K.face(id,P.pos);await K.say(o.a.end);await K.wait(.4)}};
 /* one of ours along a line, by hopping. h: {pos,yaw,speed,model} */
 async function walk(K,h,L,i=0){for(const q of L){const x=q[0]+Math.sin(i*2.1)*.5,z=q[1]+Math.cos(i*2.1)*.5;let t=Math.hypot(x-h.pos.x,z-h.pos.z)/3+2;await K.until(()=>{const dt=G.dt||.016,dx=x-h.pos.x,dz=z-h.pos.z,d=Math.hypot(dx,dz);t-=dt;if(d<.3||t<0){h.speed=0;return true}h.speed=3.2;h.yaw+=angDiff(h.yaw,Math.atan2(dx,dz))*Math.min(1,dt*9);h.pos.x+=dx/d*3.2*dt;h.pos.z+=dz/d*3.2*dt;h.pos.y=floor(h.pos.x,h.pos.z);return false})}}
 const stepsOf=a=>a.end&&a.end.length?a.steps.concat({do:'end'}):a.steps;
 /* ---------- from step to step ---------- */
 async function step(){const d=D(),a=by(d.on);if(!a){d.on=null;return}const L=stepsOf(a),i=Math.min(d.s[a.id]|0,L.length-1),st=L[i],o=run=owner(a);o.st=st;o.i=i;let ok=false,bad=false;try{if(a.begin)a.begin(o.K);if(st.also)st.also(o.K);await DO[st.do](o.K,st,o);ok=!o.dead}catch(e){if(e!==CUT){bad=true;console.error('ask '+a.id+' step '+i,e)}}
  if(o.dead)return;close(o);if(run===o)run=null;if(D()!==d||d.on!==a.id)return;if(!ok){restT=2;if(bad&&++fails>5){fails=0;d.on=null}return}fails=0;d.s[a.id]=i+1;restT=.15;
  if(i+1>=L.length){delete d.s[a.id];d.done[a.id]=G.sky.day||1;d.on=null;scanT=0;stay(a);G.emit('ask',{id:a.id,step:i+1,done:true})}else G.emit('ask',{id:a.id,step:i+1,done:false});if(G.mode!=='title')G.save.write();/* straight on, so nothing blinks */if(D().on===a.id&&clear())step()}
 function stop(why){const o=run;run=null;restT=why==='reset'?1:1.4;if(o){close(o,why==='reset');G.voice&&G.voice.stop&&G.voice.busy&&o.busy&&G.voice.stop()}}
 function take(id){const d=D();stop('swap');d.on=id;d.s[id]=d.s[id]|0;restT=0;scanT=0;fails=0;talked=null;scan();G.emit('ask',{id,step:d.s[id],done:false});G.save.write()}
 function stay(a){if(!a.keep||stays[a.id])return;const o=stays[a.id]=owner(a,1);try{a.keep(o.K,true)}catch(e){console.error('ask keeps '+a.id,e)}}
 function reset(){stop('reset');for(const k in stays){close(stays[k],true);delete stays[k]}lampSet=null;wanting.length=0;talked=null;scanT=.4;fails=0;const d=D();for(const a of ASKS)if(d.done[a.id])stay(a);}
 G.on('newgame',reset);G.on('loaded',reset);
 /* whatever breaks the day breaks the step: it starts again from its beginning */
 for(const e of['slept','waited','travel','faint'])G.on(e,()=>stop(e));G.on('battleStart',()=>{if(run&&run.busy)stop('fight')});G.on('guardianEvent',o=>{if(o.on&&o.kind!=='sign'&&run&&run.busy)stop('guardian')});
 /* ---------- who asks ---------- */
 function scan(){const d=D(),c=facts();wanting.length=0;if(c.q<4||G.save.d.quest==='end')return;/* from the top of the list, but whoever is near you comes before somebody at the other end of the valley: two you walk past every day must not keep all the others quiet */for(const near of[true,false])for(const a of ASKS){if(wanting.length>=2)return;const n=T.npcs[a.who];if(d.done[a.id]||d.on===a.id||!n||n.none||wanting.some(b=>b.who===a.who)||near&&(n.hidden||dist2(n.pos,P.pos)>70))continue;let ok=false;try{ok=a.when(c)}catch(e){}if(ok)wanting.push(a)}}
 const lines=async a=>{for(const l of a.open.slice(0,-1))await(Array.isArray(l)?G.ui.say(l[0],[l[1]],l[2]):G.ui.say(a.who,[l]))};
 function talk(id){if(event()||fighting())return false;const d=D(),on=d.on&&by(d.on);if(run&&run.st.do==='back'&&(run.st.who||on.who)===id&&!run.busy){talked=id;return Promise.resolve(true)}scan();const a=wanting.find(a=>a.who===id);if(!a){/* the running one: said again, once, then they talk as always */if(on&&on.who===id&&on.open.length&&run&&!run.busy&&A.told!==on.id+run.i){A.told=on.id+run.i;const l=on.open[on.open.length-1];return G.ui.say(Array.isArray(l)?l[0]:id,[Array.isArray(l)?l[1]:l]).then(()=>true)}return false}
  if(a.yes===false){take(a.id);return Promise.resolve(true)}return(async()=>{await lines(a);const l=a.open[a.open.length-1],q=Array.isArray(l)?l:[id,l],y=Array.isArray(a.yes)?a.yes:['I am in','Not now'],k=await G.ui.choice(q[0]+': '+q[1],y,{row:true});if(k===0){A.told=a.id+(D().s[a.id]|0);take(a.id)}return true})()}
 /* ---------- the "!" and the small arrows: two shapes, two draws at most ---------- */
 const dark=(g,s,p)=>{const q=part(g,'#3a1c08',{s,p});const a=q.attributes;for(const k in a){const b=a[k],n=b.itemSize,A=b.array;for(let i=0;i<A.length;i+=n*3)for(let j=0;j<n;j++){const t=A[i+n+j];A[i+n+j]=A[i+2*n+j];A[i+2*n+j]=t}}return q};
 const bar=()=>cyl(.115,.052,.42,10),dot=()=>ball(.075,2);
 const bang=merge([part(bar(),(x,y)=>y>.0?'#ffe25a':'#ffc21e',{p:[0,.36,0]}),part(ball(.115,2),'#ffe25a',{p:[0,.57,0],s:[1,.62,1]}),part(dot(),'#ffc21e',{p:[0,.05,0]}),dark(bar(),[1.42,1.12,1.42],[0,.36,0]),dark(ball(.115,2),[1.42,1.1,1.42],[0,.57,0]),dark(dot(),1.5,[0,.05,0])]);
 const arrow=merge([part(cone(.2,.3,4),'#ffe25a',{r:[Math.PI,0,0],p:[0,.15,0]}),dark(cone(.2,.3,4).rotateX(Math.PI),1.38,[0,.155,0])]);
 const inst=(g,n)=>{const m=new THREE.InstancedMesh(g,GLOWMAT,n);m.count=0;m.visible=false;m.frustumCulled=false;G.scene.add(m);return m},bangs=inst(bang,3),arrows=inst(arrow,12),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S1=V(),U=V(0,1,0),v=V();
 function draw(){const show=(G.mode==='play'||G.mode==='build')&&!(G.inside&&G.inside.in)&&!event()&&!fighting()&&!run?.busy,c=G.camera.position;let n=0;if(show&&!P.dead){const put=id=>{const q=T.npcs[id];if(!q||q.hidden||q.off||!q._m||!q._m.root.visible)return;const d=Math.hypot(q.pos.x-c.x,q.pos.z-c.z);if(d>SEE)return;const h=headOf(q),k=1+Math.max(0,d-7)*.045,b=Math.abs(Math.sin(G.time*3.2+q.pos.x));v.copy(h);v.y+=.12+b*.16;S1.set(k*(1.06-b*.08),k*(.92+b*.12),k*(1.06-b*.08));Q.setFromAxisAngle(U,G.time*1.4);bangs.setMatrixAt(n++,M.compose(v,Q,S1))};
   for(const a of wanting)put(a.who);if(run&&run.st.do==='back')put(run.st.who||run.a.who)}bangs.count=n;bangs.visible=n>0;if(n)bangs.instanceMatrix.needsUpdate=true;
  n=0;if(run&&live()&&!run.scene)for(const f of run.pts){const p=f();if(!p||n>11)continue;const d=Math.hypot(p.x-c.x,p.z-c.z);if(d>55)continue;const k=1+Math.max(0,d-8)*.05;v.set(p.x,p.y+(p.up||.5)+Math.abs(Math.sin(G.time*3+p.x))*.25,p.z);S1.setScalar(k);Q.setFromAxisAngle(U,G.time*1.6);arrows.setMatrixAt(n++,M.compose(v,Q,S1))}arrows.count=n;arrows.visible=n>0;if(n)arrows.instanceMatrix.needsUpdate=true}
 const headOf=q=>{const m=q._m,b=m._hd||(m._hd=m.root.getObjectByName('head'));if(!b)return v.copy(q.pos).setY(q.pos.y+2);b.getWorldPosition(v);v.y+=.42;return v};
 /* ---------- every frame ---------- */
 function tend(o,dt,on){const c=G.camera.position,F=G.phone?72:95;if(o.stay)for(const m of o.props)m.visible=!!m._on&&Math.hypot(m.position.x-c.x,m.position.z-c.z)<(m._far||F);
  for(const b of o.bodies){const d=Math.hypot(b.pos.x-c.x,b.pos.z-c.z),see=d<(o.stay?F*.6:110)&&!b.hide;b.model.root.visible=see;if(b.to&&on){const q=b.to,dx=q.x-b.pos.x,dz=q.z-b.pos.z,l=Math.hypot(dx,dz);q.t-=dt;if(l<.22||q.t<0){b.to=null;b.speed=0;q.ok(true)}else{b.speed=damp(b.speed,Math.min(q.speed,l*4+.4),9,dt);b.yaw+=angDiff(b.yaw,Math.atan2(dx,dz))*(1-Math.exp(-9*dt));const s=Math.min(l,b.speed*dt);b.pos.x+=dx/l*s;b.pos.z+=dz/l*s;if(!b.ghost)W.collide(b.pos,b.model.radius*.7)}}else if(!b.to)b.speed=damp(b.speed,b.walk||0,10,dt);
   if(!see){if(b.veil)b.veil();continue}b.pos.y=b.base!==undefined?b.base:damp(b.pos.y,W.groundAt(b.pos.x,b.pos.z,b.pos.y+.8),16,dt);const r=b.model.root;r.position.set(b.pos.x,b.pos.y+b.up,b.pos.z);r.rotation.y=b.yaw;b.model.setMove(b.speed);b.model.update(dt);if(b.after)b.after(dt)}
  for(const h of o.held){const r=h.model.root;r.position.copy(h.pos);r.rotation.y=h.yaw;h.model.setMove(h.speed||0,{});if(h.after)h.after(dt,r);h.model.update(dt)}
  if(!on)return;for(const f of o.tick)f(dt);if(o.full&&P.bonded)P.bondEnergy=1;if(o.dead)return;
  if(o.scene){const I=G.input,m=Math.abs(I.move.x)+Math.abs(I.move.y);pushT=m>.5?pushT+dt:Math.max(0,pushT-dt);if(pushT>.5||I.pressed('jump')||I.pressed('dodge'))o.hurry=true}
  for(const w of o.waits.slice()){if(o.dead)return;w.t-=dt*(o.hurry?7:1);let r;if(w.f){try{r=w.f()}catch(e){console.error('ask '+o.a.id,e);r=false}if(!r&&w.t>0)continue;r=!!r}else if(w.during){w.during(clamp(1-w.t/w.s,0,1),dt);if(w.t>0)continue;r=true}else if(w.t>0)continue;const i=o.waits.indexOf(w);if(i>=0){o.waits.splice(i,1);w.ok(r)}}
  if(o===run&&o.leash&&o.st.at&&!o.scene){const q=at(o.st,o.K);if(q&&o.K.far(q)>o.leash)stop('left')}}
 /* hands full: THROW does nothing */
 {const I=G.input,u=I.update;I.update=dt=>{const r=u&&u.call(I,dt);if(run&&run.hands)I.eat('throw');return r}}
 const A={list:ASKS,get now(){const d=G.save.d&&D(),a=d&&d.on&&by(d.on);if(!a)return null;const L=stepsOf(a),i=Math.min(d.s[a.id]|0,L.length-1),st=L[i],o=run&&run.a===a?run:null,w=T.npcs[a.who],t=st.text||st.todo||a.todo;let p=null;try{p=st.do==='back'||st.do==='end'||!st.at?(!st.at&&st.do!=='back'&&st.do!=='end')?null:[w.pos.x,w.pos.z]:at(st,o?o.K:bare(a))}catch(e){}return{id:a.id,name:a.name,text:typeof t==='function'?t(o?o.K:bare(a)):t,pos:p?V(p[0],H(p[0],p[1])+1.2,p[1]):null,who:a.who,step:i}},
  get busy(){return!!(run&&run.busy)},get scene(){return!!(run&&run.scene)},wants:id=>wanting.some(a=>a.who===id),talk,get n(){return ASKS.length},get helped(){return Object.keys(D().done).filter(k=>by(k)).length},get lamps(){return lampSet},stop,
  force(id,i=0){const d=D();if(!by(id))return false;delete d.done[id];if(stays[id]){close(stays[id]);delete stays[id]}stop('swap');d.on=id;d.s[id]=i;restT=0;return true},drop(){stop('swap');D().on=null},walk,_:{owners,stays,get run(){return run},get wanting(){return wanting.map(a=>a.id)},scan,facts,D},
  update(dt){if(!G.save.d||G.mode==='title')return;if(!booted){booted=true;reset()}clk+=dt;const on=live();if(G.mode==='play'){if((scanT-=dt)<=0){scanT=.6;scan()}if(!run&&D().on&&(restT-=dt)<=0&&clear())step()}
   for(const o of owners.slice())if(!o.dead)tend(o,G.mode==='menu'?0:dt,o.stay?G.mode!=='menu':on);draw()}};
 const bares={},bare=a=>bares[a.id]||(bares[a.id]={G,W,T,P,id:a.id,near:()=>false,far:()=>1e9,npc:id=>T.npcs[id],has:sp=>{const d=G.save.d;return d.party.concat(d.box).find(b=>b.sp===sp)||null},get mem(){const x=D().x;return x[a.id]||(x[a.id]={})},get day(){return G.sky.day},get hour(){return G.sky.hour},floor});
 return A}
