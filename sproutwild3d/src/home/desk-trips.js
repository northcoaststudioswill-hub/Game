/* ALONE THROUGH THE CABLE (LORE 'Will's little games', LITTLEGAMES.md, COMPUTER.md K). A buddy that is close to Will (closeness step 2) goes into a WORK game by itself, is gone for a few hours of the valley's clock and
   comes home through the fiber: backside first out of the socket beside THE PILE. createTrips(G,desk,door) -> G.desk.games.trips:
     list [{b the buddy, g the game, t0, t1 hours since day 0, paid}] who is out · seat(id) -> {st:'free'|'out'|'done' (one seat a day and game), q, left hours}
     may(id) -> [{b,at:'box'|'party',m mood}] who could go now, keenest first, those at home before those with you · wants(id) -> the closest one that fits and is not close enough yet, or null
     send(id,uid,{quiet}) -> bool · watch(id) looks over its shoulder: the game's own hand plays it on the glass (desk-trips-watch.js) · quiet() the glass is needed for something else · load(id,b) what it brings
     home(q) it is simply home · busy a show is on (desk-trips-show.js) · force('home') tests: everybody is due now
   Nobody is ever in two places or in none: who is out is in neither d.party nor d.box, only here, saved in d.desk.out; d.desk.seat={game:day}. It is back in d.box the moment it lands; what it brought is on THE PILE at the pop.
   Events: tripOut{b,g} · tripHome{b,g,load,seen} */
import {sp} from '../core/data.js';import {createShows} from './desk-trips-show.js';import {createWatch} from './desk-trips-watch.js';
/* hours it stays away, and what the games bring: the same as a run of your own (LITTLEGAMES.md 'Loads') */
export const HOURS=5,LOAD={untitled_1:['fiber',6],two_hills:['berry',10],number_two:['fiber',6],the_dishes:['heart',1],not_deep:['ingot',3]},WORD={fiber:'fiber',berry:'berries',heart:'heart',ingot:'ingots',ore:'ore',wood:'wood',stone:'stone',petal:'petals'};
export function createTrips(G,desk,door){let tick=0,fresh=3;const P=()=>G.player,D=()=>{const d=desk.D();if(!Array.isArray(d.out))d.out=[];if(!d.seat||typeof d.seat!=='object')d.seat={};return d},now=()=>(G.sky.day||1)*24+G.sky.hour,trust=b=>door.trust(b);
 const T={get list(){return D().out},now,get busy(){return shows.busy},
  seat(id){const d=D(),q=d.out.find(q=>q.g===id);return q?{st:'out',q,left:Math.max(0,q.t1-now())}:{st:d.seat[id]===G.sky.day?'done':'free',q:null,left:0}},
  may(id,step=2){const g=door.info(id),s=G.save.d,L=[];if(!g)return L;const add=(b,at)=>{if(sp(b.sp)&&g.who(b.sp)&&trust(b)>=step)L.push({b,at,m:door.mood(b.sp,id)})};for(const b of s.box)add(b,'box');/* the last one beside you never goes */if(s.party.length>1)for(const b of s.party)add(b,'party');
   return L.sort((a,b)=>b.m-a.m||(a.at==='box'?0:1)-(b.at==='box'?0:1)||trust(b.b)-trust(a.b)||b.b.lv-a.b.lv)},
  wants(id){const g=door.info(id);let w=null;for(const b of g?G.save.d.party.concat(G.save.d.box):[])if(sp(b.sp)&&g.who(b.sp)&&trust(b)<2&&(!w||trust(b)>trust(w)))w=b;return w},
  load(id,b){const[k,n]=LOAD[id]||['fiber',4];return{k,n:n+(k!=='heart'&&b&&door.mood(b.sp,id)===2?Math.ceil(n/6):0)}},/* one it loves brings a little more of it */
  send(id,uid,o={}){const g=door.info(id),d=D(),s=G.save.d;if(!g||g.kind!=='work'||T.seat(id).st!=='free'||shows.busy)return false;const c=T.may(id).find(q=>q.b.uid===uid);if(!c)return false;const b=c.b,L=s[c.at],i=L.indexOf(b),lead=G.party.lead;
   L.splice(i,1);if(c.at==='party'){if(s.lead>i||s.lead>=L.length)s.lead=Math.max(0,s.lead-1);if(b===lead||s.party[s.lead]!==lead)G.emit('lead',G.party.lead)}
   const q={b,g:id,t0:now(),t1:now()+HOURS};d.out.push(q);d.seat[id]=G.sky.day;G.emit('tripOut',{b,g:id});G.save.write();if(!o.quiet)shows.out(q,g,door.mood(b.sp,id));return true},
  /* what it has on it goes on THE PILE, once. What does not fit there goes into his pocket */
  pay(q){if(q.paid)return q.load||null;q.paid=1;const l=q.load=T.load(q.g,q.b),pile=G.home&&G.home.pile;let n=0;try{n=pile?pile.add(l.k,l.n):0}catch(e){}if(n<l.n)G.save.give(l.k,l.n-n);return l},
  /* seen: he saw it come out. Else: one small slip, if he is at Sunkeep to read it */
  home(q,seen){const d=D(),i=d.out.indexOf(q);if(i<0)return false;const l=T.pay(q);d.out.splice(i,1);G.save.d.box.push(q.b);G.emit('tripHome',{b:q.b,g:q.g,load:l,seen:!!seen});if(!seen&&G.ui&&G.ui.slip&&near(75))G.ui.slip({kind:'news',sp:q.b.sp,title:q.b.nick||q.b.sp,text:'is home. '+l.n+' '+WORD[l.k]+' on the pile.'});G.save.write();return true},
  watch(id){const q=D().out.find(q=>q.g===id);return!!q&&!shows.busy&&view.open(q,door.info(id))},quiet(){view.stop()},
  force(k){if(k==='home')for(const q of D().out)q.t1=now()-.01;tick=0;fresh=0;return true},_shows:null,_view:null,
  update(dt){const d=D();if(G.mode==='title')return;shows.update(dt);view.update(dt);if(fresh>0&&G.mode==='play')fresh-=dt;if((tick-=dt)>0||!d.out.length)return;tick=.3;
   /* a kind this build does not know waits where such buddies wait (save.js) */for(let i=d.out.length-1;i>=0;i--){const q=d.out[i];if(q&&q.b&&!sp(q.b.sp)){d.out.splice(i,1);(G.save.d.strangers=G.save.d.strangers||[]).push({b:q.b,at:'box',i:99})}else if(!q||!q.b)d.out.splice(i,1)}
   if(G.mode!=='play'||shows.busy||view.on)return;const t=now();for(const q of d.out){if(t<q.t1)continue;
    /* just loaded, far away, or a long time ago: it has been home for a while */if(fresh>0||q.paid||t>q.t1+3){T.home(q);return}
    /* under the roof: it waits in the cable till he comes out. It has a sense of occasion */if(G.inside&&G.inside.in){if(G.inside.in==='cottage'||near(60))continue;T.home(q);return}
    if(near(52)&&calm()){shows.home(q);return}if(!near(75)){T.home(q);return}}}};
 const near=r=>{const p=G.inside&&G.inside.in&&G.inside.door,x=p?p[0]:P().pos.x,z=p?p[1]:P().pos.z;return Math.hypot(x-8.7,z+44)<r};
 const calm=()=>!P().dead&&!P().frozen&&!P().bonded&&!(G.battle&&(G.battle.active||G.battle.guardian))&&!(G.story&&G.story.busy)&&!(G.tales&&G.tales.now)&&!G.ui.meeting&&!G.ui.talking;
 const shows=createShows(G,desk,T),view=createWatch(G,desk,door,T);T._shows=shows;T._view=view;
 const reset=()=>{shows.reset();view.stop(true);fresh=3;tick=0;D()};G.on('newgame',reset);G.on('loaded',reset);G.on('slept',()=>{fresh=2});
 return T}
