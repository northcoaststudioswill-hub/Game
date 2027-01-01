/* G.guardians: what the four Guardians do outside their fights. A SIGN before you light one, its own ARRIVAL the first time you fight it, a DAY OUT once it is lit, and a greeting
   in its arena. The design is docs/GUARDIANS.md. One module for each Guardian (guardian-<name>.js) says what happens; guardian-kit.js is what they build with; this file decides
   when, saves it, pays for it, and cleans up whatever way it ends.
   list [{i,sp,g,lit,away,mod,K,out,home,spot}] · get(sp) · today: the sp with a day out, or null · event: {sp,kind:'sign'|'arrive'|'day',t,score,max,hint,say,moves,c} or null
   greet(sp) · startDay(sp) · stop(why) · spot() where today's one is · force(sp,kind,{go}) for tests
   Saved in save.d.guard: signs{sp:day} today{sp,day,done,told,paid} won{sp:n} greeted{sp:day} arrived{sp:1} day miss last gifts. A game day here turns at half past five in the morning.
   Opening the menu only holds an event, as it holds everything else. Quitting from it ends the event. */
import {GUARDIANS} from '../core/data.js';import {createKit} from './guardian-kit.js';
import {create as squire} from './guardian-stonesquire.js';import {create as python} from './guardian-pythorn.js';import {create as boar} from './guardian-bloomboar.js';import {create as unicorn} from './guardian-auricorn.js';
const MAKE=[squire,python,boar,unicorn],DAWN=5.5,LONG={sign:45,day:120,arrive:6},EARLY=['wake','berries','starter','meadow','first','bond'];
const NEWS={STONESQUIRE:'STONESQUIRE wants a friendly duel today.',PYTHORN:'PYTHORN is out digging today.',BLOOMBOAR:'BLOOMBOAR is out running today.',AURICORN:'AURICORN is out on a hill today.'};
/* what each has to give beside petals and hearts */
const GOODS={STONESQUIRE:['stone',8],PYTHORN:['fiber',6],BLOOMBOAR:['ore',4],AURICORN:['ingot',2]};
export function createGuardians(G){const P=G.player,near=(x,z)=>Math.hypot(P.pos.x-x,P.pos.z-z),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));let seenT=-1,calmT=0,nameT=0,slowT=0,waitT=0,later=[],shown=null;const zone={x:0,z:0,r:42};
 const day=()=>{const s=G.sky;return(s.hour<DAWN?-1:0)+(s.day||1)},fix=()=>{const d=G.save.d,q=d.guard&&typeof d.guard==='object'?d.guard:d.guard={};for(const k of['signs','won','greeted','arrived'])if(!q[k]||typeof q[k]!=='object')q[k]={};return q},own=()=>{const q=G.save.d.guard;return q&&q.arrived?q:fix()};
 const bossOf=e=>G.battle.C.boss.list[e.i],lit=e=>G.save.d.sigils.includes(e.g.sigil),safe=(e,n,f)=>{try{return f()}catch(x){if(!e['bad'+n]){e['bad'+n]=1;console.error('guardian '+e.sp+' '+n,x)}return undefined}};
 const S={event:null,day,after:null,
  get:sp=>S.list.find(e=>e.sp===sp)||null,get today(){const t=own().today;return t&&t.day===day()&&!t.done&&S.get(t.sp)?t.sp:null},
  /* where to look for the one that is out: itself, while it is near enough to be drawn */
  spot(){const sp=S.event&&S.event.kind==='day'?S.event.sp:S.today,e=sp&&S.get(sp);if(!e)return null;const p=e.K.body.on||S.event&&S.event.sp===sp?e.K.body.pos:e.spot||e.g;at.x=p.x;at.z=p.z;at.sp=sp;at.c=e.g.c;return at},
  gift(k,n){const o=own(),d=day();if(!o.gifts||o.gifts.day!==d)o.gifts={day:d,n:0};if(o.gifts.n>=12)return false;o.gifts.n+=n;G.save.give(k,n);return true}};const at={x:0,z:0,sp:'',c:''};
 S.list=GUARDIANS.map((g,i)=>{const e={i,sp:g.sp,g,lit:false,away:false,out:false,home:false,spot:null,kept:false,after:false,mod:null};e.K=createKit(G,S,e);e.mod=safe(e,'create',()=>MAKE[i](e.K,e))||{};return e});
 /* one Guardian, one place: its arena body is gone from the world while it is somewhere else */
 function away(e,v){if(e.away===v)return;e.away=v;const b=bossOf(e),w=b.w;b.away=v;if(!w)return;w.model.root.visible=!v;if(!v&&!b.lit&&!w.gone&&!G.wild.list.includes(w))G.wild.list.push(w);if(v){const i=G.wild.list.indexOf(w);if(i>=0)G.wild.list.splice(i,1);if(P.locked===w)P.locked=null}}
 const emit=(v,on,won)=>G.emit('guardianEvent',{sp:v.sp,kind:v.kind,on,score:v.score,max:v.max,won:!!won});
 /* ---- when nothing may start ---- */
 const fighting=()=>!!(G.battle.active||G.battle.guardian);
 const quiet=()=>G.playing&&!fighting()&&!P.frozen&&!P.dead&&!P.swimming&&!P.gliding&&!P.diving&&P.grounded&&!P.aim.active&&!(P.bonded&&P.hidden)&&!(G.story&&G.story.busy)&&!G.ui.meeting&&!G.ui.talking&&!(G.joins&&G.joins.busy)&&!G.wild.first&&!EARLY.includes(G.save.d.quest);
 /* ---- an event, from its first moment to its last ---- */
 const part=v=>v.e.mod[v.kind]||{};
 function begin(e,kind){const p=e.mod[kind]||{},K=e.K;S.event={sp:e.sp,kind,t:0,score:0,max:0,hint:kind==='day'&&p.hint||'',say:'',sayT:0,moves:false,c:e.g.c,e};{const t=own().today;if(kind==='day'&&t&&t.sp===e.sp)t.told=1}calmT=0;shown=null;e.after=false;K.begin();if(kind==='sign')away(e,true);if(kind==='day'){K.look(null);K.face(null);if(!G.wild.quiet.includes(zone))G.wild.quiet.push(zone)}
  emit(S.event,true);if(kind!=='arrive'){let ok=true;try{p.start&&p.start()}catch(x){ok=false;console.error('guardian '+e.sp+' '+kind,x)}if(!ok){S.stop('error');return false}}return true}
 S.stop=(why='stop')=>{const v=S.event;if(!v)return false;S.event=null;const e=v.e,K=e.K,p=part(v),hard=why==='reset',o=own();let won=false,r=0;const i=G.wild.quiet.indexOf(zone);if(i>=0)G.wild.quiet.splice(i,1);
  if(v.kind==='day'&&why==='done')r=clamp(+safe(e,'result',()=>p.result?p.result():1)||0,0,1);if(v.kind!=='arrive')safe(e,'stop',()=>p.stop&&p.stop(why));K.clean(why==='done'||why==='left');K.body.lift=K.body.sink=0;K.pop(1);K.look(null);K.face(null);
  if(v.kind==='sign'){if(!hard&&v.t<4&&why!=='done'&&why!=='error')delete o.signs[e.sp];if(K.body.on)K.vanish(e.i===3?'star':'dark');K.drop();away(e,false);if(v.t>=4&&/fight|scene|talk|error/.test(why))shown={text:'It is gone. For now.',t:3,c:e.g.c}}
  else if(v.kind==='arrive'){/* seen, once two seconds of it were. 0: cut short, so it comes again */if(!hard)o.arrived[e.sp]=v.t>=2?1:0}
  else if(hard)K.drop();else{if(why==='done')won=pay(e,r);else if(why!=='quit')shown={text:why==='left'?'Come back any time today.':'It stopped. Try again any time today.',t:3.6,c:e.g.c};if(!won)goBack(e);if(why==='done'&&p.after)e.after=true}
  emit(v,false,won);if(won&&!hard)G.save.write();return true};
 /* it pays once a day. A better try later the same day only adds what was missing */
 function pay(e,r){const o=own(),t=o.today,g=e.g,full=r>=.999,won=r>=((e.mod.day||{}).need||.7),k=won?full?1:.75:r>=.25?.3:0;if(!t||t.sp!==e.sp)return false;const add=k-(t.paid||0),give=(k,n)=>{n=Math.round(n);if(n>0)G.save.give(k,n)};
  if(add>0){t.paid=k;give('petal',16*add);give(GOODS[e.sp][0],GOODS[e.sp][1]*add);G.battle.C.xpGive({lv:g.lv},.8*add)}
  if(won&&!t.done){t.done=1;const first=!o.won[e.sp];o.won[e.sp]=(o.won[e.sp]||0)+1;give('heart',2);const ty=G.DATA.sp(e.sp).t[0];try{if(G.sprouts.list.length<G.sprouts.cap())G.sprouts.join(ty,2,e.K.body.on?e.K.body.pos:P.pos);else give('petal',6)}catch(x){give('petal',6)}
   const K=e.K,b=K.body;e.home=true;K.halt();K.look(true);K.face('will');K.play('happy');K.voice('join');K.snd('secret',null,{vol:.8});K.burst('star',b.pos.x,b.pos.y+b.h,b.pos.z,34,g.c,1.6);K.burst('heart',b.pos.x,b.pos.y+b.h*1.05,b.pos.z,6,null,1.3);if(first){e.kept=true;safe(e,'keepsake',()=>e.mod.keepsake&&e.mod.keepsake(true,true))}}
  shown={text:full?'Perfect! That was wonderful.':won?'Well done!':k?'So close! Try again today.':'Try again any time today.',t:3.4,c:g.c};return won}
 /* after a try that did not work out it walks back to where it waits */
 function goBack(e){const K=e.K,s=e.spot;if(!s||!K.body.on)return;const d=Math.hypot(K.body.pos.x-s.x,K.body.pos.z-s.z);if(d<1)return;if(K.far()>40){K.show(s.x,s.z,s.yaw||0);return}K.body.solid=true;K.walk(K.route(s.x,s.z),5);K.play('look')}
 /* ---- the day: who, where, and home again ---- */
 function roll(d){const o=own();if(o.day===undefined||o.day>d){o.day=d;return}if(d===o.day||S.event&&S.event.kind==='day')return;const gap=d-o.day;o.day=d;for(const e of S.list){e.K.morning();if(e.out)e.home=true;e.spot=null}const L=S.list.filter(e=>lit(e)&&e.mod.day);if(!L.length){o.today=null;return}
  const last=o.today?o.today.sp:o.last;o.miss=(o.miss||0)+gap;if(Math.random()>=.1+.35*o.miss){if(o.today)o.last=null;o.today=null;return}
  /* never the same one two days running, unless there is only one */
  const C=L.length>1?L.filter(e=>e.sp!==last):L,e=C[Math.random()*C.length|0];o.miss=0;o.last=e.sp;o.today={sp:e.sp,day:d};G.emit('guardianDay',{sp:e.sp})}
 const placeOf=e=>{const s=safe(e,'place',()=>e.mod.day.place&&e.mod.day.place());return s&&isFinite(s.x+s.z)?{x:s.x,z:s.z,yaw:s.yaw}:{x:e.g.x,z:e.g.z}};
 const inView=(e,x,z)=>{const d=near(x,z);return d<24||d<110&&e.K.onScreen(x,e.K.y(x,z)+2,z)};
 function sendOut(e){e.out=true;e.home=false;away(e,true);if(near(e.spot.x,e.spot.z)<125)stand(e)}
 function stand(e){const s=e.spot,K=e.K;K.show(s.x,s.z,s.yaw===undefined?Math.atan2(P.pos.x-s.x,P.pos.z-s.z):s.yaw);e.idleT=2}
 function home(e){e.K.drop();e.out=e.home=false;e.after=false;away(e,false)}
 function station(dt,d){const t=own().today;
  if(t&&t.day===d&&!t.done){const e=S.get(t.sp);if(e&&e.lit&&!e.out&&e.mod.day&&!fighting()&&!P.dead){if(!e.spot)e.spot=placeOf(e);const v=inView(e,e.g.x,e.g.z)||inView(e,e.spot.x,e.spot.z);waitT=v?waitT+dt:0;if(!v)sendOut(e);else if(waitT>25){waitT=0;sendOut(e);e.K.burst('star',e.spot.x,e.K.y(e.spot.x,e.spot.z)+2,e.spot.z,40,e.g.c,2)}}}
  for(let i=0;i<4;i++){const e=S.list[i],K=e.K,b=K.body;if(!e.out||S.event&&S.event.sp===e.sp)continue;const q=b.on?K.far():e.spot?near(e.spot.x,e.spot.z):999;
   if(e.home){if(!b.on||q>95||q>34&&!K.onScreen(b.pos.x,b.pos.y+b.h*.5,b.pos.z,1.15))home(e);else rest(e,dt,q);continue}
   if(!b.on){if(q<125&&e.spot)stand(e);continue}if(q>150){K.drop();continue}rest(e,dt,q)}}
 function rest(e,dt,q){const K=e.K,b=K.body,p=e.mod.day;K.tick(dt);if(!b.on||K.walking)return;if(p&&p.idle&&!e.home){safe(e,'idle',()=>p.idle(dt));return}K.look(q<16?true:null);if(q<16)K.face('will',1.6);else if(e.spot&&e.spot.yaw!==undefined)K.face(b.pos.x+Math.sin(e.spot.yaw),b.pos.z+Math.cos(e.spot.yaw),1.6);e.idleT-=dt;if(e.idleT<=0){e.idleT=5+K.rnd(5);if(q<40){K.play(K.chance(.5)?'happy':'look');K.burst('light',b.pos.x,b.pos.y+b.h*.7,b.pos.z,8,e.g.c)}}}
 S.startDay=sp=>{const e=S.get(sp);if(!e||S.event||!e.out||e.home||!e.K.body.on||fighting()||!G.playing||P.dead||!e.mod.day)return false;G.audio.play&&G.audio.play('notice');return begin(e,'day')};
 /* ---- the greeting: once a day, wherever it stands with nothing else to do ---- */
 const bodyOf=e=>{if(e.out)return e.K.body.on?e.K.body:null;const b=bossOf(e);return b.w&&b.lit&&!b.on&&!e.away?b.w:null};
 const mayGreet=e=>e.lit&&!S.event&&own().greeted[e.sp]!==day()&&!fighting()&&(!e.out||e.home)&&!!bodyOf(e);
 S.greet=sp=>{const e=S.get(sp);if(!e||!mayGreet(e))return false;const b=bodyOf(e),w=e.out?null:b,h=w?w.height:b.h;own().greeted[sp]=day();const v={sp,kind:'greet',score:1,max:1};
  if(w){w.animT=5;w.yaw+=0;w.model.play('notice');later.push([G.time+.45,()=>{if(w.gone)return;w.animT=4;w.model.play('bow');try{G.audio.voice(sp,'happy',{pos:w.pos})}catch(x){}}])}else e.K.greetWill();
  later.push([G.time+1.3,()=>{const p=b.pos;G.fx.burst('heart',{x:p.x,y:p.y+h*1.02,z:p.z},{n:8,size:1.5});G.fx.ring({x:p.x,y:p.y+.15,z:p.z},{color:e.g.c,r:5,t:.8});G.audio.play('heart',{pos:p})}]);G.save.give('heart',1);emit(v,true,true);return true};
 for(const e of S.list){G.interact.add({pos:()=>e.K.body.pos,r:5.4,pri:2,label:()=>e.mod.day&&e.mod.day.label||'Go with '+e.sp,when:()=>e.out&&!e.home&&e.K.body.on&&!e.K.walking&&!S.event&&!fighting(),fn:()=>S.startDay(e.sp)});
  G.interact.add({pos:()=>{const b=bodyOf(e);return b&&b.pos},r:5.6,label:'Greet '+e.sp,when:()=>mayGreet(e),fn:()=>S.greet(e.sp)})}
 /* ---- signs ---- */
 /* the big name of a place has the middle of the picture for a few seconds, and a sign is something to see: it waits. G.ui.bannerOn if the screen says so, and by the clock in any case */
 const named=()=>{const b=G.ui.bannerOn;return G.time<nameT||(typeof b==='function'?!!b.call(G.ui):!!b)};G.on('region',()=>{nameT=G.time+5});
 function look(d){const w=G.world.regionAt(P.pos.x,P.pos.z).id,e=S.list.find(e=>e.g.region===w&&!e.lit&&e.mod.sign);if(!e||own().signs[e.sp]===d||bossOf(e).on||!quiet()){calmT=0;return}
  /* the haze of the Gloom begins inside the dome, and so does its Guardian */
  {const o=G.world.dome;if(w==='GLOOM'&&(o&&o.inner?o.standing&&!o.inner(P.pos):Math.hypot(P.pos.x-195,P.pos.z+285)>99))return}/* and nobody is sent through the shut Iron Dome */{const o=G.world.dome;if(o&&o.bars&&o.bars(e.g.x,e.g.z))return}if(named()){calmT=Math.min(calmT,3);return}if((calmT+=.5)<4)return;const q=near(e.g.x,e.g.z),p=e.mod.sign;if(q<e.g.r+12)return;if(p.ready?!safe(e,'ready',()=>p.ready()):q>110)return;own().signs[e.sp]=d;begin(e,'sign')}
 /* ---- the arrival, asked for by battle-boss.js: the first try only. It drives the generator and calls arrived() when it is over, skipped or cut off ---- */
 S.arrival=b=>{const e=S.list[b.i];if(!e||!e.mod.arrive||own().arrived[e.sp]||own().arrived[e.sp]!==0&&(G.save.d.flags.tries||{})[b.i])return null;if(S.event)S.stop('fight');begin(e,'arrive');const g=safe(e,'arrive',()=>e.mod.arrive(b));if(!g||!g.next){S.stop('error');return null}return g};
 S.arrived=why=>{if(S.event&&S.event.kind==='arrive')S.stop(why||'done')};
 /* the fight wants its Guardian now */
 S.callBack=i=>{const e=S.list[i];if(!e)return;if(S.event&&S.event.e===e)S.stop('fight');if(e.out)home(e);away(e,false)};
 /* ---- every frame in play ---- */
 S.update=dt=>{if(!G.playing||G.time===seenT)return;seenT=G.time;const d=day();for(let i=0;i<4;i++){const e=S.list[i];e.lit=lit(e)}roll(d);
  /* the last word waits until he is on his feet again */if(shown&&!P.dead&&!P.frozen&&(shown.t-=dt)<=0)shown=null;S.after=shown;for(let i=0;i<later.length;i++)if(G.time>=later[i][0]){const f=later.splice(i--,1)[0][1];try{f()}catch(x){console.error('greet',x)}}
  station(dt,d);const v=S.event;if(v)run(v,dt);
  for(let i=0;i<4;i++){const e=S.list[i];if(e.after&&safe(e,'after',()=>e.mod.day.after(dt))!==false)e.after=false;if(e.K.busy)e.K.live(dt)}
  if((slowT-=dt)<=0){slowT=.5;if(!S.event)look(d);const o=own(),t=o.today;/* never once it has begun, nor when he is already on his way up to it */{const e=t&&S.get(t.sp);if(t&&t.day===d&&!t.told&&!t.done&&!S.event&&quiet()&&!(e&&e.spot&&near(e.spot.x,e.spot.z)<35)){t.told=1;if(e&&e.mod.day)G.ui.toast(e.mod.day.news||NEWS[t.sp],{sp:t.sp})}}
   for(const e of S.list){const k=!!o.won[e.sp]&&near(e.g.x,e.g.z)<130;if(k!==e.kept){e.kept=k;safe(e,'keepsake',()=>e.mod.keepsake&&e.mod.keepsake(k,false))}}}};
 function run(v,dt){const e=v.e,K=e.K,p=part(v);v.t+=dt;if(v.sayT>0)v.sayT-=dt;K.tick(dt);if(S.event!==v)return;if(v.kind==='arrive'){if(!G.battle.guardian)S.stop('stop');return}
  if(fighting()){S.stop('fight');return}if(P.dead){S.stop('faint');return}if(P.frozen){S.stop('scene');return}let over=false;try{over=p.update?p.update(dt):true}catch(x){console.error('guardian '+e.sp+' '+v.kind,x);S.stop('error');return}
  if(S.event!==v)return;if(over||v.t>LONG[v.kind]){S.stop('done');return}
  if(v.kind==='sign'){if(near(e.g.x,e.g.z)<e.g.r-1)S.stop('near');return}
  zone.x=P.pos.x;zone.z=P.pos.z;const f=(p.far||60);v.farT=K.far()>f?(v.farT||0)+dt:0;if(v.farT>.1&&v.farT-dt<=.1)K.hint('You are losing it!',2);if(v.farT>4||K.far()>f*2.2)S.stop('left')}
 /* ---- another game, another place ---- */
 function reset(){S.stop('reset');later=[];shown=S.after=null;calmT=waitT=nameT=0;for(const e of S.list){e.K.wipe();if(e.kept){e.kept=false;safe(e,'keepsake',()=>e.mod.keepsake&&e.mod.keepsake(false,false))}e.out=e.home=e.after=false;e.spot=null;e.away=false;const b=bossOf(e);b.away=false;if(b.w)b.w.model.root.visible=true;e.lit=lit(e)}fix()}
 G.on('newgame',reset);/* loaded near its place: it is there at once, for nobody saw it come */G.on('loaded',()=>{reset();const t=own().today;if(t&&!t.done&&t.day===day())waitT=99});G.on('faint',()=>S.stop('faint'));G.on('travel',()=>S.stop('travel'));G.on('battleStart',()=>{if(S.event&&S.event.kind!=='arrive')S.stop('fight')});G.on('guardianEnd',()=>S.arrived('stop'));
 G.on('mode',({to})=>{if(to==='title'||S.event&&S.event.kind!=='arrive'&&to!=='play'&&to!=='menu')S.stop(to==='title'?'quit':'talk')});
 /* a day that only went by because Will waited brings nothing new: what was done, and what is still open today, moves along with it */
 G.on('waited',()=>{const o=own(),n=o.day===undefined?0:day()-o.day;if(n<=0)return;o.day+=n;if(o.today)o.today.day+=n;if(o.gifts)o.gifts.day+=n;for(const k of['signs','greeted'])for(const sp in o[k])o[k][sp]+=n});
 /* ---- for tests: do it now, whatever the hour, the story or the light say ---- */
 S.force=(sp,kind,o={})=>{const e=S.get(sp),b=bossOf(e),g=e.g,sg=G.save.d.sigils,q=own(),want=kind==='day'||kind==='greet',i=sg.indexOf(g.sigil);S.stop('reset');if(e.out)home(e);if(want!==i>=0){if(want)sg.push(g.sigil);else sg.splice(i,1);b.drop()}e.lit=want;for(const k in e)if(k.startsWith('bad'))delete e[k];
  if(kind==='sign'){q.signs[sp]=day();return begin(e,'sign')}
  if(kind==='arrive'){delete q.arrived[sp];if(G.save.d.flags.tries)delete G.save.d.flags.tries[e.i];if(o.go!==false)P.teleport(g.x+1,g.z+11,Math.PI);if(!b.w)b.make();return G.battle.startGuardian(e.i)}
  if(kind==='greet'){delete q.greeted[sp];if(q.today&&q.today.sp===sp)q.today=null;if(o.go!==false)P.teleport(g.x,g.z+5,Math.PI);if(!b.w)b.make();return S.greet(sp)}
  if(o.keep!==true||!q.today||q.today.sp!==sp)q.today={sp,day:day(),told:1};q.day=day();e.spot=placeOf(e);e.home=false;e.out=true;away(e,true);const s=e.spot;if(o.go!==false){const a=s.yaw===undefined?0:s.yaw;P.teleport(s.x+Math.sin(a)*4.4,s.z+Math.cos(a)*4.4,a+Math.PI)}stand(e);return o.wait?true:S.startDay(sp)};
 return S}
