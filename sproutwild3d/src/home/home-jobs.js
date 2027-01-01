/* WHO MAKES, WHO CARRIES, AND WHAT IT COMES TO. Sums only, no bodies: what you see (home-crew.js, sprouts-work.js) follows from here and never the other way round.
   BUDDIES MAKE: one place at every kiln, plot, quarry and sawmill (b.worker). The best free one goes there by itself, every two seconds. b.hand 0 it did, 1 you chose it, 2 you want nobody there.
     Called into your party it keeps its place for one game day (b.was, b.wt seconds left) and walks straight back when it is sent home.
   SPROUTS CARRY: b.team takes what lies beside the building to THE PILE (home-pile.js). With no buddy they make things as well, slowly.
   Puts these on G.home, for everybody:
     place(i,uid|null,hand=1) -> bool · placeOf(uid) -> i|-1 · best(i) -> uid|null · choices(i) -> [{b,s,i}] best first, i where it works now or -1
     skill(sp) -> {KINDLING:1..} · skillAt(sp,k) 0..3 · talent(sp) -> 'DIG' · what(sp) -> one line · talents() -> {SMASH:n..} n: best three fully, the rest a third, only those without a place
     growers() -> {dew,leaf} · carriers() -> n, 12 at most · dash() 0..3 how much a party is helped · glow() 1..1.1 for the sprouts in the soil · swim() 1..1.2 for everything planted · fed(uid)
     pile · tasks.add({key,x,z,r,fit:['SMASH'],max,act}) -> {who:[uid],off()}: hands for a job somewhere. fit: abilities or skills it would like. act(a,dt) runs for one that is drawn and there, or is the name of a clip
     pass(sec,o) the same sums for a stretch nobody watched: o.hours how far the clock goes meanwhile, o.away the clock comes back afterwards. H.more's pass(sec,o) are called every 20 s of it
   Events: place{i,uid} · meal{h,n,quiet} · talent{k,item,n,day,quiet} · pile{k,n} */
import {BUILDS} from '../core/data.js';import {workOf,skillAt,wayAt,talentOf,what,ABLE} from '../core/species-work.js';import {createPile} from './home-pile.js';import {ALONE,effort} from './home-team.js';
export const MAKES=[.7,1.3,1.8,2.4],TOGETHER=1.2,CARRY=.08,DAY=840;
const LOAD=[1,2,1,1.5,1,1],YIELD={};for(const b of BUILDS)if(b.yields)YIELD[b.k]=b.yields;
/* the day at home. 6.5: whoever is much better at a job than the one doing it takes over, unless you chose */
const EV=[[6.5,'shift'],[8,'SWIM'],[9,'SMASH'],[10,'DIG'],[12,'meal'],[15,'CLIMB'],[16,'GLIDE'],[18,'meal'],[20,'GLOW']];
const top3=L=>{L.sort((a,b)=>b-a);let s=0;L.forEach((v,i)=>{s+=i<3?v:v/3});return s};
export function createJobs(G,H,{list,BASE,capOf,teamOf}){const D=()=>G.save.d,HM=()=>D().home,box=()=>D().box,who=u=>u?box().find(b=>b.uid===u)||null:null,pile=createPile(G);let sT=0,live=false;
 const makes=r=>!!BASE[r.b.k],idx=r=>list.indexOf(r),placeOf=u=>u?list.findIndex(r=>makes(r)&&r.b.worker===u):-1;
 /* ---- places ---- */
 const free=()=>{const t=new Set();for(const r of list)if(makes(r)){if(r.b.worker)t.add(r.b.worker);if(r.b.was)t.add(r.b.was)}return box().filter(b=>!t.has(b.uid))};
 /* one that is good at anything goes where nobody else is */
 const good=(a,k)=>skillAt(a.sp,k)*100+(wayAt(a.sp,k)==='CHARGE'?0:45)+a.lv;
 function sit(r,u,hand){const b=r.b;b.worker=u;b.hand=hand;delete b.was;delete b.wt;G.emit('place',{i:idx(r),uid:u})}
 function place(i,u,hand=1){const r=list[i];if(!r||!makes(r)||r.con&&!r.con.up&&!r.b.up)return false;if(!u){const had=r.b.worker||r.b.was;sit(r,null,hand);return!!had}if(!who(u))return false;for(const o of list)if(o!==r&&makes(o)){if(o.b.worker===u)sit(o,null,0);else if(o.b.was===u){delete o.b.was;delete o.b.wt}}sit(r,u,hand);seat(0);return true}
 const best=i=>{const r=list[i];if(!r||!makes(r))return null;let b=null;for(const a of free())if(skillAt(a.sp,r.b.k)&&(!b||good(a,r.b.k)>good(b,r.b.k)))b=a;return b&&b.uid};
 /* everybody at home, those who would be good there first. s: 0 it has no idea */
 const choices=i=>{const r=list[i];if(!r||!makes(r))return[];const k=r.b.k;return box().filter(b=>b.uid!==r.b.worker).map(b=>({b,s:skillAt(b.sp,k),i:placeOf(b.uid)})).sort((a,c)=>c.s-a.s||(a.i>=0?1:0)-(c.i>=0?1:0)||c.b.lv-a.b.lv)};
 function seat(dt){const P=D().party,used=new Set();
  for(const r of list){if(!makes(r))continue;const b=r.b;if(b.worker===undefined)b.worker=null;if(b.hand===undefined)b.hand=0;
   if(b.worker&&(used.has(b.worker)||!who(b.worker))){const w=b.worker;b.worker=null;if(!used.has(w)&&P.some(a=>a.uid===w)){b.was=w;b.wt=DAY}G.emit('place',{i:idx(r),uid:null})}
   if(b.was){if(!P.some(a=>a.uid===b.was)&&!who(b.was))delete b.was;else if(!b.worker&&who(b.was)&&!used.has(b.was)&&placeOf(b.was)<0){b.worker=b.was;delete b.was;delete b.wt;G.emit('place',{i:idx(r),uid:b.worker})}else if(b.worker||(b.wt=(b.wt>0?b.wt:0)-dt)<=0){delete b.was;delete b.wt;if(b.hand===1&&!b.worker)b.hand=0}}
   if(b.worker)used.add(b.worker)}
  /* one of each kind before a second, then the best pair first, until nobody fits any more */
  for(let g=0;g<20;g++){const F=free(),manned=new Set(list.filter(r=>makes(r)&&(r.b.worker||r.b.was)).map(r=>r.b.k));let bs=0,bu=null,br=null;for(const r of list){const b=r.b;if(!makes(r)||b.worker||b.was||b.hand===2||r.con&&!r.con.up&&!b.up)continue;for(const a of F){if(!skillAt(a.sp,b.k))continue;const q=good(a,b.k)+(manned.has(b.k)?0:1000);if(q>bs){bs=q;bu=a;br=r}}}if(!br)break;sit(br,bu.uid,0)}}
 function shift(){for(const r of list){if(!makes(r)||!r.b.worker||r.b.hand)continue;const u=best(idx(r)),w=who(r.b.worker);if(u&&w&&skillAt(who(u).sp,r.b.k)>skillAt(w.sp,r.b.k))sit(r,u,0)}seat(0)}
 /* ---- what they are worth ---- */
 function talents(){const o={},T=new Set();for(const r of list)if(makes(r)&&r.b.worker)T.add(r.b.worker);for(const k of ABLE)o[k]=0;for(const b of box())if(!T.has(b.uid))o[talentOf(b.sp)]++;for(const k of ABLE)o[k]=Math.min(3,o[k])+Math.max(0,o[k]-3)/3;return o}
 function growers(){const w=[],l=[];for(const b of box()){const s=workOf(b.sp);if(s.WATERING)w.push(s.WATERING);if(s.PLANTING)l.push(s.PLANTING)}return{dew:Math.min(8,top3(w)),leaf:Math.min(8,top3(l))}}
 const fedK=()=>Math.max(1.25,G.water&&G.water.meal?+G.water.meal()||0:0),fed=u=>{const m=HM().meal;return!!m&&(m.n>0)&&(m.u===1||Array.isArray(m.u)&&m.u.includes(u))};
 const swim=()=>1+.05*Math.min(4,HM().tal&&HM().tal.sw||0),glow=()=>shine,dash=()=>Math.min(3,talents().DASH);
 /* which building the night light falls on: the first with somebody at it */
 const lit=h=>{if(h>=6&&h<20||!(talents().GLOW>0))return null;let b=null;for(const r of list)if(makes(r)&&!r.con&&(r.b.worker||teamOf(r.b).length)){if(!b||r.b.worker&&!b.b.worker)b=r}return b};
 const doing=r=>{const n=teamOf(r.b).length,w=who(r.b.worker);return w?MAKES[skillAt(w.sp,r.b.k)]*(n?TOGETHER:1):Math.max(ALONE,.2*n)};
 let grow=1,night=null,mealK=1.25,shine=1;const ready=h=>{shine=1+.1*Math.min(1,talents().GLOW);const g=growers();grow=(1+.04*g.dew+.04*g.leaf)*swim();night=lit(h);mealK=fedK()};
 function rateOf(r){const b=r.b;return BASE[b.k]?BASE[b.k]*Math.max(b.fl||0,doing(r))*(1+.45*((b.lv||1)-1))*(b.worker&&who(b.worker)&&fed(b.worker)?mealK:1)*(b.k==='plot'?grow:1)*(r===night?1.25:1)*(G.water&&G.water.gain?G.water.gain(b):1)*(G.garden&&G.garden.gain?G.garden.gain(b):1)*((HM().lv||1)>=6?1.25:1):0}
 const rate=r=>{ready(G.sky.hour);return rateOf(r)};
 /* ---- making and carrying ---- */
 function ore(){if(pile.take('ore',1))return true;if(D().res.ore<1)return false;D().res.ore--;return true}
 function step(dt,h){ready(h);for(const r of list){const b=r.b;r.busy=false;if(r.con||!BASE[b.k])continue;const cap=capOf(b),T=teamOf(b),k=YIELD[b.k];b.store=Math.max(0,b.store||0);
   if(b.store<cap){let add=rateOf(r)*dt;
    if(b.k==='kiln'){/* each ingot takes one ore, the pile's first */while(add>0&&b.store<cap){const fr=b.store%1;if(fr<1e-6&&!b.hot){if(!ore())break;b.hot=1}const st=Math.min(add,1-fr);b.store+=st;add-=st;if(b.store%1<1e-6||b.store%1>1-1e-6){b.store=Math.round(b.store);b.hot=0}r.busy=true}}
    else{b.store=Math.min(cap,b.store+add);r.busy=T.length>0||!!b.worker}}else b.store=cap;
   r.full=b.store>=cap;
   /* the team's own errands: one thing after the other, by how strong they are */
   if(!T.length||b.store<1){b.mv=Math.min(b.mv||0,1);if(!T.length)delete b.mv;continue}
   let q=0,x=0;for(const[t]of T){q+=LOAD[t];if(t===5)x+=.1}const w=who(b.worker);if(w)x+=.1*(workOf(w.sp).FORTUNE||0);if(H.gifts&&H.gifts.green)x+=.1;
   b.mv=(b.mv||0)+q*CARRY*dt;while(b.mv>=1&&b.store>=1){if(!pile.add(k,1)){b.mv=1;break}b.store-=1;b.mv-=1;if(b.store<1e-6)b.store=0;if(k==='berry')HM().crops=(HM().crops||0)+1;b.ex=(b.ex||0)+x;if(b.ex>=1){b.ex-=1;pile.add(k,1)}}if(b.store<1)b.mv=Math.min(b.mv,1)}}
 /* ---- twice a day a berry each, and what those without a place bring ---- */
 function meal(h,day,quiet){const L=[],B=box();for(const r of list)if(makes(r)&&who(r.b.worker))L.push(r.b.worker);for(const b of B)if(!L.includes(b.uid))L.push(b.uid);const n=pile.take('berry',L.length);HM().meal={day,h,n,u:n>=L.length?1:L.slice(0,n)};G.emit('meal',{h,n,quiet})}
 function talent(k,day,quiet){const n=talents()[k];const T=HM().tal;if(k==='SWIM')T.sw=n;if(!n)return;const say=(item,q)=>{const g=q>0?pile.add(item,q):0;G.emit('talent',{k,item,n:g,day,quiet})},R=q=>Math.max(1,Math.round(q*n));
  if(k==='SMASH')say(day%2?'wood':'stone',R(3));else if(k==='DIG'){say('ore',R(2));if(day%3===0)pile.add('petal',2)}else if(k==='CLIMB')say('berry',R(4));else if(k==='GLIDE')say('fiber',R(3));else if(k==='SWIM'){say('petal',day%4===0?2:0)}else say('',0)}
 const fire=(e,day,quiet)=>e[1]==='shift'?shift():e[1]==='meal'?meal(e[0],day,quiet):talent(e[1],day,quiet);
 function clock(day,h,quiet){let T=HM().tal;const now=()=>{let m=0;EV.forEach((e,i)=>{if(h>=e[0])m|=1<<i});return m};if(!T||typeof T.day!=='number'||T.day>day){HM().tal={day,done:now(),sw:T&&T.sw||0};return}
  if(T.day<day){if(day-T.day===1)EV.forEach((e,i)=>{if(!(T.done>>i&1)){T.done|=1<<i;fire(e,T.day,true)}});T.day=day;T.done=0}
  EV.forEach((e,i)=>{if(h>=e[0]&&!(T.done>>i&1)){T.done|=1<<i;fire(e,day,quiet)}})}
 /* hours you only waited away bring nothing, and cost nothing */
 G.on('waited',()=>{const T=HM().tal;if(!T)return;T.day=G.sky.day;T.done=0;EV.forEach((e,i)=>{if(G.sky.hour>=e[0])T.done|=1<<i})});
 function produce(dt){sT-=dt;if(sT<=0){sT=2;seat(2);hands()}step(dt,G.sky.hour);clock(G.sky.day,G.sky.hour,false);pile.solid()}
 function pass(sec,o={}){if(!(sec>0))return;seat(0);let h=G.sky.hour,day=G.sky.day,left=sec;const was=o.away?JSON.stringify(HM().tal||null):'';if(!HM().tal)clock(day,h,true);
  while(left>1e-6){const s=Math.min(20,left);for(let q=0;q<s-1e-6;q+=5){const u=Math.min(5,s-q);h+=o.hours!==undefined?o.hours*u/sec:u*(h<5.5||h>20?9.5/270:14.5/570);if(h>=24){h-=24;day++}step(u,h);clock(day,h,true)}for(const r of list)if(r.b.wt>0)r.b.wt-=s;for(const m of H.more||[])if(m.pass)m.pass(s,o);left-=s}
  if(o.away){const T=JSON.parse(was);if(T)HM().tal=T;else delete HM().tal}seat(0)}
 /* ---- hands for a job somewhere: sites, beds, pipes ---- */
 const L=[];function hands(){const F=free(),busy=new Set();for(const t of L){for(let i=t.who.length-1;i>=0;i--)if(busy.has(t.who[i])||!who(t.who[i]))t.who.splice(i,1);while(t.who.length>t.max)t.who.pop();for(const u of t.who)busy.add(u)}
  const fits=(t,b)=>t.fit&&(t.fit.includes(talentOf(b.sp))||t.fit.some(k=>workOf(b.sp)[k]))?1:0;
  for(const t of L)while(t.who.length<t.max){let b=null,bs=-1;for(const a of F){if(busy.has(a.uid))continue;const s=100+fits(t,a)*50+a.lv*.1;if(s>bs){bs=s;b=a}}
   /* then those whose building is full */if(!b)for(const r of list){const a=makes(r)&&r.full&&who(r.b.worker);if(a&&!busy.has(a.uid)&&fits(t,a)*50+a.lv*.1>bs){bs=fits(t,a)*50+a.lv*.1;b=a}}
   if(!b)break;busy.add(b.uid);t.who.push(b.uid)}}
 const tasks={list:L,of:u=>L.find(t=>t.who.includes(u))||null,add(o){const t=Object.assign({key:'',x:0,z:0,r:2,fit:null,max:1,act:null},o,{who:[]});t.off=()=>{const i=L.indexOf(t);if(i>=0)L.splice(i,1);t.who.length=0};L.push(t);hands();return t}};
 const clear=()=>{L.length=0;sT=0};G.on('newgame',clear);G.on('loaded',clear);G.on('lead',()=>{sT=0});
 Object.assign(H,{place,placeOf,best,choices,skill:workOf,skillAt,talent:talentOf,talents,what,growers,dash,glow,swim,fed,tasks,pile,pass,carriers:()=>{let n=0;for(const r of list)n+=(r.b.team||[]).length;return Math.min(12,n+(H.has('barn')?6:H.has('cottage')?3:0))}});
 return{rate,produce,pass,seat,meal,talent,clock,effort}}
