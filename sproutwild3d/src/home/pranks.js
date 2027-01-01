/* G.pranks: messing with BOTTIE from Will's computer (docs/COMPUTER.md F). You ship one, he lands and complains, he does one back, you throw a sprout at it.
   Three cards: ONE STAR hangs over his head on a wire · MEETING makes him come today, outside the south gate · FORK (docs/bottie.md 3) puts Will's underpants on his drones, and one of them drinks from HIM.
   A prank costs fiber, waits until he next lands and never runs out. One hangs on him at a time; MEETING goes on top of it.
     ship(id) -> bool · may(id) -> '' or why not · live() -> {id}|null what waits for him · landed(id) he has had his say about it · star(body) hangs the star on a BOTTIE if one is live (his big entrance in core/story.js, his visits), returns it or null
     line(when,kind) -> a row of PRANK_LINES for this visit, or null · tell(row) it was said · visit(kind) one begins · answer: what of his stands at home now, {id}|null · back (pranks-back.js) · force(id,{...}) tests
   home/bottie-visits.js owns his visits and asks here. Without G.desk nothing of this is offered, and what is saved still works.
   Events: prank{id,on} on: sent, not on: he has had it · answer{id,on}
   Saved in save.d.pranks, made on newgame or loaded: {v, live:{id}|null, owe pranks since he last answered, back:{id,day,..}|null, backDay, said:[ids], day the last one sent, met the day of the last meeting, hit the day one hit him, roll, n answers so far, rel visits since the hole, aft:'sign'|'gnome'|''|.., bk his last answers in turn, war:{..} see war.js} */
import {PRANK_LINES as FIRST,POSTS} from './bottie-lines.js';import {CARDS2,ROWS} from './war-lines.js';import {createWar} from './war.js';import * as M from './pranks-models.js';import {createBack} from './pranks-back.js';import {createPage} from './pranks-page.js';import {THREE} from '../core/kit.js';
/* what the card says, 46 letters at most. All ours but the names */
export const CARDS=[
 {id:'star',n:'ONE STAR',fiber:2,t:'Rate the Data Center. Be honest.'},
 {id:'meet',n:'MEETING',fiber:3,t:"Invite him. Say it's a brand deal."},
 {id:'fork',n:'FORK',fiber:5,t:'Copy his drones. Change the flag.'},
 /* everything after these three is the war: war.js and its files */...CARDS2];
export const PRANK_LINES=FIRST.concat(ROWS);
const COMES=['sigils','king','free'];
export function createPranks(G){const P=()=>G.player,snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}},stars=[],fresh=()=>({v:1,live:null,owe:0,back:null,backDay:0,said:[],day:0,met:0,hit:0,roll:0,n:0,rel:0,aft:''});
 const D=()=>{const d=G.save.d;if(!d.pranks||typeof d.pranks!=='object')d.pranks=fresh();const p=d.pranks;if(!Array.isArray(p.said))p.said=[];return p},V=()=>G.save.d.visits||{n:0},desk=()=>!!(G.desk&&G.desk.on),row=id=>CARDS.find(c=>c.id===id);
 /* ---- which cards there are, and what stands in the way of one ---- */
 const open=id=>id==='star'?true:id==='meet'?V().n>=1&&COMES.includes(G.save.d.quest):id==='fork'?V().n>=2:war.open(id);
 function may(id){const d=D(),c=row(id);if(!c||!open(id))return'closed';if(id==='meet'){if(V().called)return'way';if(d.met>=G.sky.day)return'been';const h=G.sky.hour;if(h<8||h>=20)return'late'}else if(war.alone(id)){const y=war.may(id);if(y)return y}else if(d.live&&row(d.live.id))return d.live.id===id?'waits':'other';return G.save.can({fiber:c.fiber})?'':'fiber'}
 function ship(id){const c=row(id),d=D();if(may(id)||!G.save.pay({fiber:c.fiber}))return false;if(id==='meet'){if(!G.visits||!G.visits.call())return false}else if(!war.alone(id))d.live={id};war.shipped(id);d.day=G.sky.day;G.emit('prank',{id,on:true});out();G.save.write&&G.save.write();return true}
 function landed(id){const d=D();if(id!=='meet'&&!war.alone(id)){if(!d.live||id&&d.live.id!==id)return;id=d.live.id;d.live=null}d.owe++;d.hit=G.sky.day;war.landed(id);G.emit('prank',{id,on:false})}
 /* ---- out of the window on a paper plane ---- */
 let fly=null;const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();
 function out(){drop();let r=G.inside&&G.inside.in==='cottage'&&G.inside.room;fly={t:-.35,m:null,r,said:0};if(r){const p=P().pos,e=p.x>r.x+.6?[3.95,1.62,.55]:[-1.9,1.62,-2.95];A.set(p.x+Math.sin(P().yaw)*.3,p.y+1.25,p.z+Math.cos(P().yaw)*.3);B.set(r.x+e[0],r.y+e[1],r.z+e[2]);C.copy(A).lerp(B,.5);C.y=r.y+2.45;C.x+=(B.z-A.z)*.22;C.z-=(B.x-A.x)*.22;fly.m=M.plane();fly.m.visible=false;fly.m.name='paperplane';G.scene.add(fly.m)}}
 const drop=()=>{if(fly&&fly.m&&fly.m.parent)fly.m.parent.remove(fly.m);if(fly&&fly.m)fly.m.geometry.dispose();fly=null};
 const v=new THREE.Vector3(),w=new THREE.Vector3(),bez=(k,o)=>o.set(0,0,0).addScaledVector(A,(1-k)*(1-k)).addScaledVector(C,2*k*(1-k)).addScaledVector(B,k*k);
 function flight(dt){const f=fly;if(!f)return;if(G.mode!=='play'&&f.t<0)return;/* the page is still going away */f.t+=dt;if(f.t<0)return;if(!f.go){f.go=1;if(f.m){f.m.visible=true;P().model.play&&P().model.play('throw');snd('paper',{pos:A})}else snd('paper',{vol:.5})}
  if(f.m){const k=Math.min(1,f.t/1.25),e=k*k*(3-2*k)*.35+k*.65;bez(e,v);bez(Math.min(1,e+.03),w);f.m.position.copy(v);if(e<.96)f.m.lookAt(w);f.m.rotation.z+=Math.sin(f.t*7)*.25;if(k>=1)f.m.visible=false;if(G.inside.room!==f.r){drop();return}}
  if(!f.said&&f.t>.75){/* ours: his old line. Somebody else is speaking: a moment later */try{f.said=G.voice.over('WILL','Shipped it.',{now:1,t:1.7})?1:0}catch(e){f.said=1}}if(f.t>1.4&&(f.said||f.t>4))drop()}
 /* ---- what he says about it ---- */
 const said=id=>D().said.includes(id),once=when=>FIRST.find(l=>l.when===when&&!said(l.id))||null;
 /* the two about a card come in turn for ever, the rest is said once */
 const turns=when=>{const L=FIRST.filter(l=>l.when===when),d=D();let b=null,bs=1e9;for(const l of L){const i=d.said.lastIndexOf(l.id);if(i<bs){bs=i;b=l}}return b};
 function line(when){const d=D();if(when)return turns(when);if(d.live&&d.live.id==='star')return turns('star');if(G.visits&&G.visits.meeting&&d.live&&d.live.id==='board')return war.line();if(G.visits&&G.visits.meeting)return turns('meet');
  if(d.aft==='sign'&&!said('D19'))return once('sign');if(d.aft==='gnome'&&!said('D23'))return once('gnome');{const l=war.line();if(l)return l}if(!desk())return null;if(!said('D1'))return once('desk');if(d.rel>=2&&!said('D11'))return once('uncle');
  const t=G.save.d.town&&G.save.d.town.tre;if(t&&t[13]&&!said('D2'))return once('bolt');if(d.day&&G.sky.day-d.day>=4&&!said('D24'))return once('quiet');return null}
 function tell(l){const d=D();d.said=d.said.filter(i=>i!==l.id);d.said.push(l.id);if(l.when==='sign'||l.when==='gnome')d.aft='';if(l.when==='star'||l.when==='fork'||l.when==='meet')landed(l.when);else war.told(l)}
 function star(body,big){const d=D();if(!body||!body.root||!d.live||d.live.id!=='star')return null;const s=M.star(body,big);stars.push(s);return s}
 const T={},war=createWar(G,{D,snd,T}),back=createBack(G,{D,snd,more:war.more,board:()=>(war.W().bn||0)>0&&(war.board.show('asleep'),true)});G.on('answer',o=>{if(o.on)war.W().ev={k:o.id,day:G.sky.day}});
 Object.defineProperties(T,Object.getOwnPropertyDescriptors({war,dress:m=>war.dress(m),CARDS,POSTS,PRANK_LINES,D,open,may,ship,landed,line,tell,star,back,pants:M.pants,live:()=>{const l=D().live;return l?{id:l.id}:null},get answer(){const b=D().back;return b?{id:b.id}:null},post:()=>war.post()||POSTS[(G.sky.day*5+2)%POSTS.length].replace('{n}',G.sky.day),
  met(){D().met=G.sky.day},
  visit(kind){if(G.relay&&G.relay.done)D().rel++},cards:()=>war.cards(CARDS.filter(c=>open(c.id))),
  force(id,o={}){const d=D();if(row(id)){if(id==='meet')return G.visits.call();if(war.alone(id)){war.shipped(id);return true}d.live={id};war.shipped(id);return true}return back.force(id,o)},
  update(dt){if(G.mode==='title')return;flight(dt);for(let i=stars.length-1;i>=0;i--){const s=stars[i];if(!s.alive){s.off();stars.splice(i,1)}else s.update(dt)}if(!D().day&&desk())D().day=G.sky.day;back.update(dt);war.update(dt)}}));
 const reset=()=>{drop();for(const s of stars.splice(0))s.off();D();back.reset();war.reset()};G.on('newgame',reset);G.on('loaded',reset);
 const page=createPage(G,T);T.page=page;G.on('ready',()=>{if(G.desk&&G.desk.tile)try{G.desk.tile({id:'bottie',name:'BOTTIE',art:page.art,page:page.page,when:()=>true})}catch(e){console.error('bottie tile',e)}});
 return T}
