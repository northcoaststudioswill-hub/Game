/* What waits its turn. Nothing but the fight talks during a fight: pickups, levels, place names and news are held here (three at most, the
   same kinds folded together) and come out one by one once it is quiet. Slips are the small paper cards at the left edge.
   createSlips(G,U,{el,CL,T,HT,quiet,shown}) -> {slip(o), wait(item), fight(), update(dt,busy), hush(), reset(), on}
   shown = {gain(k,n), toast(o), place(id), banner(title,sub), level(buddy,lv)}: how the HUD puts each one up.
   slip {kind:'note'|'move'|'news', title, text, sub, sp, icon, gold, t, chip, keep}. Slips come 6 s apart and never in a fight. Moves learned together share
   one card. A move, a gold card and one with keep are never thrown away. quiet() is true while somebody joins, is met or comes home: slips wait. */
import {TYPES,MOVES,sp} from '../core/data.js';import {icon} from './ui-art.js';
export const GAP=6;
const DROP=['toast','place','gain','level','banner'];/* first to go when there is no room */
const CHECK='<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="var(--s1)" stroke="var(--s2)" stroke-width="3"/><circle cx="22" cy="22" r="14.500" fill="none" stroke="#fff" stroke-width="1.500" stroke-dasharray="2.500 2.500" opacity=".8"/>',MARK={green:CHECK+'<path d="m14 22.500 5.500 6L30 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',gold:CHECK+'<path d="m22 11 3.300 7 7.700 .9-5.700 5.200 1.500 7.600L22 27.900l-6.800 3.800 1.500-7.600-5.700-5.200 7.700-.9Z" fill="#fff" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/></svg>'};
export function createSlips(G,U,{el,CL,T,HT,quiet=()=>false,shown}){const {h}=U,snd=(a,b,v)=>{try{U.snd(a,{vol:v});const n=G.audio.unknown;if(n&&n[a])U.snd(b,{vol:v})}catch(e){}};
 const wait=[],q=[];let cur=null,t=0,leave=0,gap=0,stamped=false,calmT=0,nextT=0;
 const tale=()=>!!(G.tales&&G.tales.now);/* one of Will's own scenes is being told: everything here waits, and what was up comes back later */
 const fight=()=>!!(G.battle&&(G.battle.active||G.battle.guardian));
 /* ---- held messages ---- */
 function hold(o){let w=null;
  if(o.k==='gain'){w=wait.find(i=>i.k==='gain');if(w){w.m.set(o.r,(w.m.get(o.r)||0)+o.n);return}o={k:'gain',m:new Map([[o.r,o.n]])}}
  else if(o.k==='level'){w=wait.find(i=>i.k==='level');if(w){w.m.set(o.b,o.lv);return}o={k:'level',m:new Map([[o.b,o.lv]])}}
  else if(o.k==='place'||o.k==='banner'){w=wait.find(i=>i.k===o.k);if(w){Object.assign(w,o);return}}
  else if(wait.some(i=>i.text===o.text))return;
  wait.push(o);while(wait.length>3){let i=-1;for(const k of DROP)if((i=wait.findIndex(x=>x.k===k))>=0)break;wait.splice(Math.max(0,i),1)}}
 function next(){const o=wait.shift();if(o.k==='gain'){let n=0;for(const[r,k]of o.m)if(n++<4)shown.gain(r,k);return 1.6}
  if(o.k==='level'){levels(o.m);return 1.4}if(o.k==='toast'){shown.toast(o);return .5}if(o.k==='place'){shown.place(o.id);return .5}shown.banner(o.title,o.sub);return .5}
 /* the buddy walking with you shows its level over its head. The rest share one slip */
 function levels(m){const lead=G.player.bonded||G.party.lead,out=G.player.bonded||G.battle&&G.battle.buddy;let rest=[];for(const[b,lv]of m){if(b===lead&&out)shown.level(b,lv);else rest.push(b)}
  if(!rest.length)return;const first=rest[0],w=q.find(s=>s.lv);if(w){for(const b of rest)if(!w.lv.includes(b))w.lv.push(b);rest=w.lv}const text=rest.slice(0,3).map(b=>(b.nick||b.sp)+' '+b.lv).join(', ')+(rest.length>3?' and '+(rest.length-3)+' more':'');
  if(w){w.text=text;return}slip({kind:'news',title:'LEVEL UP',text,sp:first.sp,lv:rest})}
 function level(b,lv){const o={k:'level',b,lv};if(fight()||!G.playing)hold(o);else levels(new Map([[b,lv]]))}
 /* ---- the paper card ---- */
 const pic=U.photos.pic('CUYAPUP',112),ic=h('div.ic.off'),ph=h('div.ph2',{},[pic,ic]),ey=h('div.ey'),ti=h('b'),tx=h('div.tx2'),su=h('div.su'),st=h('div.stp.off'),card=h('div.slip.off',{},[ph,h('div.md',{},[ey,ti,tx,su]),st]);el.append(card);
 function slip(o){if(!o||!(o.text||o.title))return false;const S=G.save.d.set||{};if(o.kind==='note'&&(S.cards===0||S.cards===false))return false;
  if(q.some(s=>s.text===o.text&&s.title===o.title)||cur&&cur.text===o.text&&cur.title===o.title)return false;
  if(o.mv){const w=q.find(s=>s.mv&&s.mv.length<4);if(w){w.mv.push(...o.mv);return true}}
  q.push(o);const must=s=>s.gold||s.mv||s.keep;while(q.length>3){let i=q.findIndex(s=>s.kind==='note'&&!must(s));if(i<0)i=q.findIndex(s=>!must(s));if(i<0)break;q.splice(i,1)}return true}
 const line=m=>h('div.ln',{style:'--c:'+(m.t<0?'#b8b0a0':TYPES[m.t].c)},[h('i'),h('b',{text:m.n}),h('span',{text:m.who})]);
 function put(o){cur=o;t=leave=0;if(o.seen)o.seen();const many=o.mv&&o.mv.length>1?o.mv:null;if(many)o={...o,eye:'NEW MOVES',title:'',sub:'',chip:undefined,t:2.4+many.length*.6};stamped=false;const note=o.kind==='note',s=o.sp&&sp(o.sp);CL(pic,'off',!s);CL(ic,'off',!!s);if(s)U.photos.put(pic,o.sp);else HT(ic,icon(o.icon||'sprout'));ph.style.setProperty('--b',s?TYPES[s.t[0]].l:'#d8ecc8');
  T(ey,o.eye||(note?s&&o.title!==o.sp?o.sp:'NOTE DONE':o.kind==='move'?'NEW MOVE':''));CL(ey,'off',!ey.textContent);T(ti,o.title||'');CL(ti,'off',!o.title);
  if(o.chip!==undefined){tx.replaceChildren(U.chip(o.chip),' '+(o.text||''));tx._t=null}else if(many){tx.replaceChildren(...many.map(line));tx._t=null}else T(tx,o.text||'');T(su,o.sub||'');CL(su,'off',!o.sub);
  CL(card,'gold',!!o.gold);CL(card,'mm',!!many);CL(card,'nt',note);CL(st,'off',!note);if(note)HT(st,MARK[o.gold?'gold':'green']);CL(st,'on',0);cur.T=Math.min(4.8,Math.max(2,o.t||(1.7+((o.title||'').length+(o.text||'').length+(o.sub||'').length)*.018)));
  CL(card,'off',0);CL(card,'out',0);CL(el,'sl',1);card.classList.remove('in');void card.offsetWidth;card.classList.add('in');snd('slip','toast',.45)}
 function drop(){cur=null;gap=GAP;leave=0;CL(card,'off',1);CL(el,'sl',0)}
 const X={slip,card,level,fight,hold,get on(){return!!cur||tale()},get waiting(){return wait.length},get queued(){return q.length},
  /* a fight has begun, or something that cannot wait has come up: leave now, and come back later if nobody had time to read it */
  hush(){if(!cur)return;const o=cur,early=t<Math.max(1.2,o.T*.6);cur=null;leave=.2;CL(card,'out',1);gap=2;if(early)q.unshift(o)},
  /* a talk, a page or a scene has the picture: count the calm afresh after it */
  rest(){calmT=0;if(cur)X.hush()},
  reset(){wait.length=q.length=0;drop();gap=0;calmT=nextT=0},
  /* busy: something else is on the middle of the screen */
  update(dt,busy){const f=fight();if(cur&&(f||tale()||G.player.aim&&G.player.aim.active))X.hush();if(leave>0&&(leave-=dt)<=0){CL(card,'off',1);CL(el,'sl',0)}gap-=dt;const ok=!f&&G.playing&&!G.player.frozen&&!G.player.dead&&!(G.story&&G.story.busy)&&!tale()&&!(G.player.aim&&G.player.aim.active)&&!quiet();calmT=ok?calmT+dt:0;nextT-=dt;
   if(cur){t+=dt;if(!stamped&&t>.42){stamped=true;if(cur.kind==='note'){CL(st,'on',1);snd('stamp','select',.7)}}if(t>cur.T-.25)CL(card,'out',1);if(t>=cur.T)drop();return}
   if(calmT<1||busy)return;if(wait.length){if(nextT<=0)nextT=next();return}
   if(nextT<=0&&q.length&&gap<=0&&calmT>2)put(q.shift())}};
 /* ---- what other packages tell us ---- */
 const name=b=>b.nick||b.sp;
 G.on('noteDone',({sp:id,text,star,left})=>slip({kind:'note',sp:id,title:id,eye:star?'STAR NOTE':'NOTE DONE',text,gold:!!star,sub:left>0?left+(left===1?' note left':' notes left'):''}));
 G.on('pageDone',({sp:id})=>{for(let i=q.length-1;i>=0;i--)if(q[i].kind==='note'&&q[i].sp===id)q.splice(i,1);slip({kind:'note',sp:id,title:id,eye:'PAGE DONE',text:'Every note found. This kind knows you now.',gold:true,t:3})});
 G.on('learned',({buddy,move,out,quiet})=>{const M=MOVES[move];if(quiet||!M||!buddy)return;slip({kind:'move',sp:buddy.sp,eye:name(buddy)+' LEARNED',title:M.n,chip:M.t<0?undefined:M.t,text:M.d,sub:out&&MOVES[out]?'In place of '+MOVES[out].n:'',t:3,mv:[{who:name(buddy),n:M.n,t:M.t}]})});
 G.on('closer',({buddy,step})=>{if(buddy)slip({kind:'news',sp:buddy.sp,title:name(buddy),text:step>=3?'stands by you now.':'feels closer to you.'})});
 return X}
