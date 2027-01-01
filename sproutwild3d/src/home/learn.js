/* G.learn: SEE ONE, SEND ONE. The build list starts short; a thing is in it once you have learned it. docs/SUNKEEP.md 5.6, docs/LORE.md 'LEARNING'.
   Keys: a building ('kiln'), a thing of the yard ('y57'), 'pipe'.
     knows(key) -> bool      next: a key, or null: the ONE shadow in the list, something that could be shown to you here today
     see(key,by) it is earned: it will be shown when it is quiet      give(key,by) known this second ('patch' from the computer, 'PIP' from his counter)      list -> what is known
     force(id) -> Promise plays one lesson now (tests)      now the lesson that runs, or null      rows
   How a thing gets known: the deed is a fact in the save (learn-list.js), looked at once a second. Then somebody shows it, 3 to 6 s, when all is quiet and you are near him; walk off and it counts. Or, for what
   you only have to have seen, at once. And every row has a "by now it is simply true", so nothing can be missed and nothing the story or a home level asks for is ever unknown.
   Two a day at most are shown by people; buddies, sprouts and your own eyes do not count.
   Events: known{key,by}. Saved in save.d.know {v:1,k:{key:day},due:[row id],f:{bits},t:[day,how many shown by people]}: a save without it knows everything its deeds have earned, silently. */
import {createClock,CUT} from './life-tales.js';import {QUESTS} from './life-days.js';import {sp,BUILDS,GUARDIANS} from '../core/data.js';import {ROWS,HOME_,by as byRule} from './learn-list.js';import {createLearnLook} from './learn-look.js';
const hypot=Math.hypot,GAP=22,ADAY=2,NEAR=16;
export function createLearn(G,H){const d=()=>G.save.d,clock=createClock(),look=createLearnLook(G,H,clock),npc=id=>G.town&&G.town.npcs[id],P=()=>G.player.pos,far=(x,z)=>hypot(P().x-x,P().z-z),atHome=()=>far(0,-40)<41;
 const rows=ROWS.map(r=>({...r})),byKey={},byId={};for(const r of rows){byId[r.id]=r;for(const k of r.keys)byKey[k]=r}
 const K=()=>{const o=d(),k=o.know;return k&&typeof k==='object'&&k.k&&typeof k.k==='object'?(Array.isArray(k.due)||(k.due=[]),k.f||(k.f={}),k):o.know={v:1,k:{},due:[],f:{}}};
 let run=null,tick=0,gap=0,saw=0,far0=0,vis=0,sending=null,warned=false;const later=[];
 /* others bring things of their own: those nobody wrote a row for go by their `by` */
 const grow=()=>{if(!G.yard||G.yard.kinds.length===vis)return;vis=G.yard.kinds.length;for(const q of G.yard.kinds){const k='y'+q.n;if(byKey[k])continue;const r={id:k,keys:[k],...byRule(q.by)};rows.push(r);byKey[k]=byId[k]=r}};
 const there=k=>!/^y/.test(k)||!!(G.yard&&G.yard.def(+k.slice(1)));/* is there such a thing in this build? */
 const knows=k=>{grow();const r=byKey[k];return!r||!!r.free||K().k[k]!==undefined};
 const placed=k=>/^y/.test(k)?!!G.yard&&(G.yard.things.some(t=>t.n===+k.slice(1))||G.yard.shed[k.slice(1)]>0):k!=='pipe'&&d().builds.some(b=>b.k===k);
 /* ---- the facts ---- */
 const c={};function facts(){const D=d(),L=D.life||{},f=K().f,own=D.party.concat(D.box),kinds=Object.keys(D.caught||{}).filter(k=>D.caught[k]>0),W=D.water||{};
  return Object.assign(c,{q:QUESTS.indexOf(D.quest),n:D.sigils.length,lv:D.home.lv||1,day:G.sky?G.sky.day:D.day||1,f,own:own.length,has:k=>D.builds.some(b=>b.k===k),cot:D.builds.some(b=>b.k==='cottage'&&!(b.con&&!b.up)),lv2:D.builds.some(b=>b.k==='plot'&&b.lv>=2),
   met:id=>!!(L.met&&L.met[id])||['ERIN','MARCUS'].includes(id),did:id=>!!(D.asks&&D.asks.done&&D.asks.done[id]),lit:(...L0)=>L0.some(k=>kinds.includes(k)||GUARDIANS.some(g=>g.sp===k&&D.sigils.includes(g.sigil))),bond:s=>kinds.some(k=>(sp(k)||{}).bond===s),type:t=>kinds.some(k=>((sp(k)||{}).t||[]).includes(t)),
   been:id=>!!(D.regions&&D.regions[id]),dab:!!(L.t&&L.t.dab===2),crops:D.home.crops||0,things:(D.yard&&D.yard.t||[]).length+(G.yard?G.yard.things.length:0),pipes:(W.pipes||[]).length,sup:!!(L.sup&&L.sup.n>0&&(L.sup.day<G.sky.day||G.sky.hour>19.5)),sav:!!(L.mom&&L.mom.savbeam),visits:D.visits&&D.visits.n||0,trips:D.home.trips||0,signal:!!(G.mobile&&G.mobile.signal||G.yard&&G.yard.post&&G.yard.post.signal)})}
 /* nothing is shown before there is a roof: the cottage is put up first, and then the bed and the kiln */
 const based=c=>{c.base=c.q>=QUESTS.indexOf('plot')||c.has('cottage');return c.base};
 /* ---- known ---- */
 function put(r,by,quiet){const k=K(),L=r.keys.filter(q=>there(q)&&k.k[q]===undefined);for(const q of r.keys)if(k.k[q]===undefined)k.k[q]=G.sky?G.sky.day:1;for(const q of L)G.emit('known',{key:q,by});return quiet?[]:L.filter(q=>q!=='pipe')}
 const label=r=>r.as||look.nameOf(r.keys.find(there)||'');
 const paper=(r,at)=>{const k=r.keys.find(q=>there(q)&&q!=='pipe');if(k)look.fly({key:k,text:label(r),at})};
 /* several at once are one paper with all their names, or as many as it holds */
 const papers=L=>{if(!L.length)return;const k=L[0].keys.find(there),n=L.map(label).filter(Boolean);if(k)look.fly({key:k,text:n.length>3?n.slice(0,2).join(', ')+' AND MORE':n.join(', '),at:null})};
 /* an older save, or one from before all this: whatever it has done, it knows */
 function catchUp(){const c0=facts();grow();based(c0);const any=d().builds.length>0||c0.q>QUESTS.indexOf('plot');for(const r of rows){const on=r.free||any&&r.keys.some(k=>BUILDS.some(b=>b.k===k))||r.keys.some(placed)||c0.base&&(r.deed&&r.deed(c0)||r.late&&r.late(c0));if(on){put(r,'save',true);K().f['s_'+r.id]=2}}}
 function scan(){grow();const c0=facts(),k=K();if(!based(c0))return;const now=[],seen=[];
  for(const r of rows){if(r.free||!r.keys.some(there))continue;const open=r.keys.some(q=>there(q)&&k.k[q]===undefined),show=r.who&&!k.f['s_'+r.id];if(!open&&!show)continue;
   if(open&&r.late&&r.late(c0)){if(put(r,'late').length&&!r.who&&!k.f['s_'+r.id])seen.push(r);else now.push(r);if(!r.who)k.f['s_'+r.id]=1;else if(!k.due.includes(r.id))k.due.push(r.id);continue}
   if(open&&r.deed&&r.deed(c0)){if(!r.who){put(r,'seen');k.f['s_'+r.id]=1;seen.push(r)}else if(!k.due.includes(r.id))k.due.push(r.id)}}
  /* a lesson for something that stands there already is no lesson */k.due=k.due.filter(id=>{const r=byId[id];if(!r)return false;if(r.keys.some(placed)){put(r,'built');k.f['s_'+id]=2;return false}return!k.f['s_'+id]});
  /* what is simply true by now goes on one paper; what is still going to be shown keeps its own for then */const say=now.filter(r=>!r.who||!shownSoon(r));later.push(...seen);if(say.length)later.push(say);/* more than two of them: one paper for all, or it rains paper */if(later.length&&!run&&!look.flying&&quiet()>1.2&&!busy()){if(later.length>2)papers(later.splice(0).flat());else{const o=later.shift();Array.isArray(o)?papers(o):paper(o)}}}
 const shownSoon=r=>HOME_.includes(r.who)&&atHome();
 const quiet=()=>G.life&&G.life.calm?G.life.calm():0;
 const busy=()=>!G.playing||!G.life||!!(G.inside&&G.inside.in)||!!(G.tales&&G.tales.now)||!!(G.asks&&(G.asks.busy||G.asks.now&&G.asks.now.pos&&far(G.asks.now.pos.x,G.asks.now.pos.z)<30))||!!(G.moments&&(G.moments.now||G.moments.seated||G.moments.asleep))||!!(G.home&&(G.home.welcoming||G.home.busy||G.home.placing))||!!(G.yard&&(G.yard.busy||G.yard.use&&G.yard.use.sat))||!!(G.cheers&&(G.cheers.now||G.cheers.sesh.on))||!!(G.visits&&G.visits.now)||!!(G.guardians&&G.guardians.event)||!!(G.ui&&G.ui.bannerOn)||!!(G.voice&&G.voice.busy&&!run);
 /* ---- who can show his now ---- */
 const today=()=>{const t=K().t;return Array.isArray(t)&&t[0]===G.sky.day?t[1]:0},person=r=>!['BUDDY','SPROUTS','WILL'].includes(r.who);
 const can=r=>{const h=G.sky.hour;if(h<6||h>21.5)return false;if(!person(r))return r.who==='WILL'||atHome();if(today()>=ADAY&&K().k[r.keys[0]]===undefined&&!r.must)return false;const n=npc(r.who);if(!n||n.none||n.by||n.asleep)return false;if(HOME_.includes(r.who)){/* he comes home for it, if he has to */return atHome()&&!(G.van&&G.van.state==='drive'&&G.van.on&&G.van.on(r.who))&&!/^in:/.test(n.L&&n.L.key||'')}return!n.hidden&&!atHome()&&far(n.pos.x,n.pos.z)<NEAR};
 const must=r=>r.keys.includes('plot')||r.keys.includes('kiln');
 function pickRow(){const L=K().due.map(id=>byId[id]).filter(Boolean);return L.find(r=>must(r)&&can({...r,must:1}))||L.find(can)||null}
 /* ---- a lesson ---- */
 function finish(tk){if(tk.dead)return;tk.dead=true;for(const f of tk.off.splice(0))try{f()}catch(e){console.error('learn',e)}for(const id of tk.held.splice(0)){const n=npc(id);if(n&&n._m){n._m.play(null);n._m.setExpression&&n._m.setExpression('neutral')}try{G.life.release(id,'learn')}catch(e){}}}
 async function teach(r){if(run)return false;const tk=run={r,held:[],off:[],began:0,at:[P().x,P().z],t:0};let from=null,ok=false,pap=0;const k=K(),kept=()=>{const nu=put(r,r.who||'seen',false).length;if(nu&&person(r))k.t=[G.sky.day,today()+1];k.f['s_'+r.id]=1;k.due=k.due.filter(q=>q!==r.id)};
  try{from=await look.play(tk,r);ok=true;kept();await clock.until(()=>!(G.voice&&G.voice.busy),2.3);pap=1;paper(r,from);if(tk.fold)await tk.fold();await clock.wait(.9)}catch(e){if(e!==CUT)console.error('lesson '+r.id,e);/* you walked off in the middle of it: it counts */if(!ok&&tk.began&&!tk.off0&&d().know===k){kept();paper(r,null);ok=true}else if(ok&&!pap&&!tk.off0)paper(r,null)}
  finish(tk);if(run===tk)run=null;gap=ok?GAP:GAP*.5;if(!ok&&!tk.off0){r.no=(r.no||0)+1;/* it will not work out here: three times, then you simply know it */if(r.no>=3){r.no=0;if(d().know===k){kept();paper(r,null)}}}return ok}
 function stop(gone){const tk=run;if(!tk)return;tk.off0=gone;run=null;finish(tk);clock.wake()}
 /* ---- SEND ONE: the first one of it you put down, and whoever showed you stands beside it ---- */
 function first(key,x,z,rad){const r=byKey[key],f=K().f;if(!r||!r.who||f['s_'+r.id]!==1||f['o_'+r.id])return;f['o_'+r.id]=1;sending={r,x,z,rad,t:0}}
 G.on('site',({ref})=>{if(!ref||ref[0]!=='b')return;const o=H.list.find(o=>H.ref(o.b)===ref);if(o&&!o.b.up)first(o.b.k,o.b.x,o.b.z,Math.max(...o.f)/2)});G.on('yard',({id,n,on})=>{if(on!=='put')return;const t=G.yard.at(id);if(t)first('y'+n,t.x,t.z,Math.max(t.def.w,t.def.d)/2)});
 async function sendOne(o){const tk=run={r:o.r,held:[],off:[],began:1,at:[P().x,P().z],t:0,send:1};try{const who=o.r.who==='ERIN'?'ERIN':'MARCUS',n=npc(who);let is=null;if(n&&!n.hidden&&!n.by&&hypot(n.pos.x-o.x,n.pos.z-o.z)<48){const a=Math.atan2(P().x-o.x,P().z-o.z);let q=null;for(const s of[.9,-.9,1.5,-1.5,.4,-.4])if(!q){const x=o.x+Math.sin(a+s)*(o.rad+.8),z=o.z+Math.cos(a+s)*(o.rad+.8);if(look.free(x,z,.35)&&far(x,z)>1)q=[x,z]}if(q)is=await look.come(tk,who,q[0],q[1],P())}
   if(is){look.look(who,P().x,P().z);look.pose(who,'cheer');if(G.voice.busy)G.voice.stop();G.voice.over(who,'SEND ONE.',{now:1,far:24,t:2.6});await clock.wait(1.6);look.look(who,o.x,o.z);await clock.wait(4)}else if(far(o.x,o.z)<20){if(G.voice.busy)G.voice.stop();G.voice.over('WILL','...Send one.',{now:1,t:2.4});await clock.wait(1)}}catch(e){if(e!==CUT)console.error('send one',e)}finish(tk);if(run===tk)run=null;gap=Math.max(gap,6)}
 /* ---- what you did once, that no save says ---- */
 const bit=(k,on)=>{const f=K().f;if(on&&!f[k])f[k]=1};
 function bits(){const p=P(),f=K().f,s=d(),n=s.sigils.length;bit('ingot',s.res.ingot>0);if(!f.square)bit('square',n>=1&&far(-186,102)<13);if(!f.planks)bit('planks',G.player.grounded&&G.world.waterAt(p.x,p.z)!==null&&p.y>G.world.heightAt(p.x,p.z)+.35);if(!f.hatline)bit('hatline',n>=1&&far(-163.2,103.6)<9);if(!f.chair)bit('chair',far(16.6,-50.36)<5);if(!f.sign)bit('sign',far(4.4,-15.8)<3);if(!f.rain)bit('rain',(G.sky.wet||0)>.4&&atHome());
  if(far(-178,90)<5&&G.yard&&G.yard.post.odd){const o=G.yard.post.odd();if(o)bit('p'+o.n,1)}}
 G.on('interact',o=>{const l=o&&(typeof o.label==='function'?o.label():o.label)||'';if(/^Sit/.test(l))bit('sat',1);if(/^Knock/.test(l))bit('knock',1)});G.on('harvest',o=>{if(o&&o.k==='ingot')bit('ingot',1)});G.on('gain',o=>{if(o&&o.k==='ingot')bit('ingot',1)});
 const reset=()=>{stop(1);look.reset();sending=null;later.length=0;gap=8;tick=.6;vis=0;for(const r of rows)r.no=0};
 G.on('newgame',()=>{reset();d().know={v:1,k:{},due:[],f:{}}});G.on('loaded',()=>{reset();const had=d().know&&d().know.k;K();if(!had)catchUp()});for(const e of['slept','waited','travel','faint'])G.on(e,()=>stop(0));G.on('battleStart',()=>stop(0));
 const T={key:'learn',rows,look,knows,get now(){return run&&run.r.id},get list(){return Object.keys(K().k)},get due(){return K().due.slice()},_:{facts:()=>{const c0=facts();based(c0);return c0},scan,bits,byKey,byId,can,busy,pickRow,catchUp,get run(){return run},get gap(){return gap},set gap(v){gap=v},get sending(){return sending}},
  see(key,by){const r=byKey[key];if(!r||knows(key))return false;if(!r.who){T.give(key,by);return true}if(!K().due.includes(r.id))K().due.push(r.id);return true},
  give(key,by){grow();const r=byKey[key];if(!r||knows(key)&&!K().due.includes(r.id))return false;const one=r.keys.length>1&&by==='PIP'?{...r,keys:[key]}:r,n=put(one,by).length;K().f['s_'+r.id]=K().f['s_'+r.id]||1;K().due=K().due.filter(q=>q!==r.id);if(n)paper(one,null);return n>0},
  get next(){grow();if(!d().know)return null;const k=K();const L0=k.due.slice().sort((a,b)=>(/^y/.test(byId[a]&&byId[a].keys[0])?1:0)-(/^y/.test(byId[b]&&byId[b].keys[0])?1:0));for(const id of L0){const r=byId[id];if(r&&HOME_.includes(r.who)&&!(person(r)&&today()>=ADAY)){const q=r.keys.find(q=>there(q)&&k.k[q]===undefined);if(q)return q}}return k.k.plot===undefined?'plot':null},
  force(id){const r=byId[id];if(!r)return Promise.resolve(false);stop(1);gap=0;return Promise.resolve().then(()=>teach(r))},stop,
  update(dt){if(G.mode==='title')return;const go=G.mode==='play'||G.mode==='build';look.update(go?dt:0);if(!go)return;clock.tick(dt);if(run){run.t+=dt;if(run.tick)run.tick(dt);
     if(run&&(run.t>40||G.battle&&(G.battle.active||G.battle.guardian)||G.guardians&&G.guardians.event||G.tales&&G.tales.now||G.story&&G.story.busy||G.ui.talking&&!run.send||far(run.at[0],run.at[1])>(run.began?24:30)))stop(0)}
   gap-=dt;if((tick-=dt)>0)return;tick=1;bits();scan();if(run||busy())return;const q=quiet();if(sending){if(q<.8)return;const o=sending;sending=null;if(far(o.x,o.z)<34)sendOne(o);return}
   if(gap>0||q<4||look.flying||later.length)return;const r=pickRow();if(r)teach(r)}};
 return T}
