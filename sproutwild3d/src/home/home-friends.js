/* Friends: what the hearts, the Lantern's rings and coming home do.
   gifts {green,warm,big}   the three ring gifts of the 2D game, at 10, 20 and 30 buddies calmed. Paid out once each (home.rings)
   heartCost(b) -> 2|5|9|0 · giveHearts(b) -> bool: raises b.close (0 to 3), emits 'closer' {buddy,step}; the hearts fly from Will to it
   teach(hours): buddies who live here learn while you play, up to two levels below your strongest walker. The barn doubles it
   arriving (the HUD reads it as G.home.welcoming): true while new friends are about to meet Will, from just outside the walls until each has greeted him
   Coming home: new friends (home.fresh) run to meet you, those who learned something (home.learnt) hop once, one slip each. */
import {THREE,clamp,angDiff} from '../core/kit.js';import {xpFor} from '../core/data.js';import {GATES,RING,CEN} from './home-models.js';
export const COST=[2,5,9],GIFTS=[['green','GREEN HANDS','One more from everything you collect at home.'],['warm','WARM LIGHT','Your party heals a little after each win.'],['big','BIG HEART','Your buddies hit 12% harder.']];
const PER_HOUR=60/24,MAXRING=6,IN=50,OUT=62,TAU=Math.PI*2;
export const namesOf=L=>L.length<3?L.join(' and '):L[0]+', '+L[1]+' and '+(L.length-2)+' more';
export function createFriends(G,H,crew){const D=()=>G.save.d,HM=()=>D().home,P=G.player,nm=b=>b.nick||b.sp,box=u=>D().box.find(b=>b.uid===u),v=new THREE.Vector3();
 const slip=(title,text,sp)=>{if(G.ui.slip)G.ui.slip({kind:'news',title,text,sp});else G.ui.toast(title+': '+text,{sp})};
 /* ---- the rings ---- */
 const ringsDue=()=>Math.min(MAXRING,Math.floor((D().shown||0)/10)),gifts={get green(){return D().shown>=10},get warm(){return D().shown>=20},get big(){return D().shown>=30}};
 const calm=()=>G.playing&&!(G.battle&&(G.battle.active||G.battle.guardian))&&!(G.story&&G.story.busy)&&!P.frozen&&!P.dead;
 function payRings(){const h=HM(),was=h.rings||0,now=ringsDue();if(now<=was)return;/* not over the last scene: everybody is waiting there, and it comes right after */if(D().quest==='end')return;h.rings=now;const n=now-was,got=GIFTS.slice(was,now);G.save.give('heart',3*n);
  G.ui.banner&&G.ui.banner(n>1?'THE LANTERN HAS '+now+' RINGS':'THE LANTERN GROWS A RING',got.length===1&&n===1?got[0][1]+'. '+got[0][2]:got.length?got.map(g=>g[1]).join(', ')+', and '+3*n+' hearts':'Three hearts for the keeper.');G.audio.play('lantern');
  for(let i=was;i<now;i++)if(GIFTS[i])G.emit('ringGift',{n:(i+1)*10,name:GIFTS[i][1],text:GIFTS[i][2]});G.save.write()}
 G.on('battleEnd',o=>{if(!o||!o.won||!gifts.warm)return;let any=false;for(const b of G.party.list){const m=G.party.stats(b).hp;if(b.hp>0&&b.hp<m){b.hp=Math.min(m,b.hp+Math.ceil(m*.15));any=true}}if(P.hp>0&&P.hp<P.maxHp){P.heal(15);any=true}if(any){const a=actor(G.party.lead);v.copy(a?a.pos:P.pos).y+=.8;G.fx.burst&&G.fx.burst('heal',v,{color:'#ffd98a',n:10})}});
 /* ---- hearts ---- */
 function actor(b){if(!b)return null;const a=G.battle&&G.battle.buddy;if(a&&a.data===b&&a.model&&!P.bonded)return{pos:a.pos,m:a.model};const c=crew.actor(b.uid);return c&&crew.near?{pos:c.pos,m:c.m}:null}
 const heartCost=b=>b?COST[clamp(b.close||0,0,3)]||0:0;
 function giveHearts(b){const c=heartCost(b);if(!c||!G.save.pay({heart:c}))return false;b.close=(b.close||0)+1;const step=b.close,a=actor(b);
  const done=()=>{if(a){a.m.play('happy');v.copy(a.pos).y+=a.m.height*.7;G.fx.burst&&G.fx.burst('heart',v,{color:'#ff7ab0',n:8+step*4,size:P.frozen?.55:1});G.fx.ring&&G.fx.ring(v.setY(a.pos.y+.1),{color:'#ff9ac0',r:1.4+a.m.height*.6,t:.8});G.audio.play('heart',{pos:a.pos});try{G.audio.voice&&G.audio.voice(b.sp,'happy',{pos:a.pos})}catch(e){}}G.ui.toast(nm(b)+(G.bond&&!G.bond.on?[' is closer to you.',' is closer still.',' stands by you now.']:[' is closer to you. BOND lasts longer.',' is closer still. BOND comes back sooner.',' stands by you now.'])[step-1],{sp:b.sp})};
  if(a&&G.playing){v.copy(P.pos).y+=1.15;crew.fly(v,a,c,done);if(P.model.play&&!P.frozen)P.model.play('wave')}else done();
  G.emit('closer',{buddy:b,step});G.save.write();return true}
 /* ---- home teaches ---- */
 const acc=new Map();let lastH=null;
 function teach(hours){const d=D();if(!(hours>0)||!d.box.length||!d.party.length)return;let best=0;for(const b of d.party)best=Math.max(best,b.lv);const barn=H.has('barn')?2:1,cap=best-2;
  for(const b of d.box){if(b.lv>=cap){if(acc.has(b.uid))acc.delete(b.uid);continue}let q=(acc.get(b.uid)||0)+hours*PER_HOUR*barn*(G.water&&G.water.teach?G.water.teach():1);if(q>=3){let n=Math.floor(q);q-=n;const from=b.lv;while(n>0&&b.lv<cap){const k=Math.min(n,Math.max(1,xpFor(b.lv)-b.xp));G.party.xp(b,k,{quiet:true});n-=k}if(b.lv>from)(HM().learnt=HM().learnt||{})[b.uid]=b.lv}acc.set(b.uid,q)}}
 G.on('waited',()=>{lastH=G.sky.day*24+G.sky.hour});/* hours you only waited away teach nobody */
 function clock(){const now=G.sky.day*24+G.sky.hour;if(lastH!==null&&now>lastH&&now-lastH<=48)teach(now-lastH);lastH=now}
 /* ---- coming home ---- */
 const away=()=>Math.hypot(P.pos.x-CEN[0],P.pos.z-CEN[1])>IN;let out=false,staged=false,t=0,ct=0;
 G.on('joined',({buddy,to})=>{if(to==='box'&&away()){const h=HM();(h.fresh=h.fresh||[]).push(buddy.uid)}});
 G.on('travel',({id})=>{if(id==='BASE')out=true});
 const waitSpot=(i,o)=>{let g=GATES[0],bd=1e9;for(const q of GATES){const d=Math.hypot(CEN[0]+Math.sin(q.a)*RING-P.pos.x,CEN[1]+Math.cos(q.a)*RING-P.pos.z);if(d<bd){bd=d;g=q}}const r=RING-9-(i>>1)*1.5,s=(i%2?1:-1)*(1.7+(i>>1)*.5);return o.set(CEN[0]+Math.sin(g.a)*r+Math.cos(g.a)*s,0,CEN[1]+Math.cos(g.a)*r-Math.sin(g.a)*s)};
 function arrive(){out=false;staged=false;const h=HM(),fresh=(h.fresh||[]).map(box).filter(Boolean),L=h.learnt||{},wise=Object.keys(L).map(box).filter(b=>b&&!fresh.includes(b));h.fresh=[];h.learnt={};
  if(fresh.length){crew.meet(fresh.slice(-5).reverse(),waitSpot);slip('New at home',namesOf(fresh.slice().reverse().map(nm))+'.',fresh[fresh.length-1].sp)}
  if(wise.length){wise.sort((a,b)=>b.lv-a.lv);crew.wave(wise,fresh.length?3.2:1.2);slip('Learned at home',namesOf(wise.map(b=>nm(b)+' Lv'+b.lv))+'.',wise[0].sp)}if(fresh.length||wise.length)G.save.write()}
 const F={gifts,heartCost,giveHearts,teach,actor,
  get arriving(){if(G.mode==='title')return false;if(crew.greeting)return true;const h=HM();return out&&!!(h.fresh&&h.fresh.length)&&Math.hypot(P.pos.x-CEN[0],P.pos.z-CEN[1])<90},
  update(dt){if(G.mode==='title')return;if((ct-=dt)<=0){ct=.5;clock();if(calm())payRings()}if(G.inside&&G.inside.in)return;/* in his own house he is not away */
   if((t-=dt)>0||!G.playing)return;t=.2;const r=Math.hypot(P.pos.x-CEN[0],P.pos.z-CEN[1]),h=HM();if(r>OUT)out=true;
   if(out&&!staged&&r<90&&r>IN&&h.fresh&&h.fresh.length&&crew.near){staged=true;crew.first=h.fresh.slice(-5)}if(staged&&r>=100)staged=false;
   if(staged&&out&&r>IN)crew.stage(waitSpot);
   if(out&&r<=IN&&!(G.story&&G.story.busy)&&!P.frozen&&!P.gliding)arrive()}};
 G.on('newgame',()=>{acc.clear();lastH=null;out=false;staged=false;ct=1});
 G.on('loaded',()=>{acc.clear();lastH=null;staged=false;ct=1.5;const h=HM();h.fresh=(h.fresh||[]).filter(box);h.learnt=h.learnt||{};out=away()||h.fresh.length>0});
 return F}
