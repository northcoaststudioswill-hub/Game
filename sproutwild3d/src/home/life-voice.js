/* G.voice: people talking out in the world, without a box. One bubble over one head at a time, or one small caption at the bottom (upright, with the thumbs in the way, under the goal).
   over(id,text,{t,far=9,face,now}) -> bool   one line over a head. now:1 = it belongs to what they are doing this second, so it does not wait for the 12 s or the 45 s. false: not now (a fight, a scene, a talk, a meeting, a Guardian about, less than 12 s of quiet, too far, off the picture,
                                          or this one spoke less than 45 s ago)
   play([[id|'WILL'|'LOUIE'|'',text,{act,face,wait}],...],{need,scene,far}) -> Promise<'done'|'cut'>    a scene in speech. '' is the caption.
        act: a pose played as the line begins (without act they talk with their hands) · face: an expression · wait: seconds of silence after the line
        text '': nothing is said, only act and wait. A line stays 2.2 s or a second for every 14 letters, whichever is longer. A tap on the words, or ACT with nothing else in reach: next line.
        If a fight, a talk, a menu or anything else gets in the way it falls silent, and says the same line again when it is calm. A step may also be a function: it runs in its turn, and a promise is waited for.
        need: ()=>true go on | false wait | 'cut' end it here. scene:1 also plays while mode is 'scene'. A second play waits for nobody: it is refused ('cut') while one runs.
   pass(id) -> bool                       somebody went by, or pressed USE on them (then it answers at once): one of their own lines that fits the hour, the weather and what they are doing (life-lines.js). Nothing comes back before the rest was said
   pair() -> bool                         two people near each other, one line each (more than 9.5 m from you: a mumble, no words). Both are done by update() alone too
   anchor(id,()=>Vector3|null)            a speaker who is not in G.town.npcs. It is where the tail of the bubble points: a little over the head. null: not there
   caption(text,{t}) · stop() ends everything ('cut') · busy: something is up or a play is running · now: the id speaking, or '' for a caption, or null
   n.turn on an npc: {x,z}, look there and not at Will (while a pair talks); gone afterwards. */
import {THREE,clamp} from '../core/kit.js';import {LINES,PAIRS} from './life-lines.js';import {who} from '../ui/ui-art.js';import {mood} from '../ui/ui-talk-face.js';
const CSS=`.vo{position:absolute;left:0;top:0;width:max-content;max-width:min(262px,66vw);will-change:transform;opacity:0;transition:opacity .14s;pointer-events:none;z-index:1}.vo.on{opacity:1}
.vo .b{position:relative;background:var(--paper);color:#282838;border:2.5px solid var(--ink);border-radius:15px;box-shadow:inset 0 3px 0 var(--c),0 3px 0 rgba(20,16,30,.45);padding:8px 13px 8px;font-size:15px;line-height:1.24;font-weight:750;text-align:center;text-wrap:balance;overflow-wrap:break-word}
.vo.on .b{animation:vo .24s cubic-bezier(.2,1.6,.5,1)}@keyframes vo{from{transform:translateY(7px) scale(.82)}}
.vo.tap .b{pointer-events:auto;cursor:pointer}.vo.tap .b:after{content:"";position:absolute;inset:-9px}
.vo .n{display:none;font-size:11px;font-weight:900;letter-spacing:.07em;color:var(--c);line-height:1.1;margin:1px 0 2px}.vo.far .n{display:block}
.vo svg{position:absolute;left:0;top:calc(100% - 4px);width:22px;height:15px}.vo.far svg{display:none}
.vo.cap{max-width:min(440px,calc(100% - 28px))}.vo.cap .b{background:rgba(16,24,32,.86);color:var(--cream);border-color:var(--ink);box-shadow:none;border-radius:12px;padding:7px 14px 8px;font-size:15px;font-weight:700}.vo.cap svg{display:none}
@media (orientation:landscape) and (max-height:480px){.vo{max-width:min(270px,36vw)}.vo.cap{max-width:min(400px,46vw)}.vo .b{font-size:14.5px;padding:7px 12px}}`;
export const GAP=12,AGAIN=45,RATE=14;
export const hash=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return(h>>>0).toString(36).slice(-5)};
/* the next one out of a bag: one never said (the most fitting first), else the one said longest ago. said: keys in the order they were said */
export function pick(list,said,key=o=>hash(o.t)){let b=null,bs=1e9;for(let i=0;i<list.length;i++){const a=said.lastIndexOf(key(list[i])),s=a<0?-1000-(list[i].p||0)*100+i*.01:a;if(s<bs){bs=s;b=list[i]}}return b}
export function note(said,k){const i=said.indexOf(k);if(i>=0)said.splice(i,1);said.push(k);if(said.length>60)said.shift()}
export function createVoice(G){
 const anchors={},heads=new WeakMap(),v=new THREE.Vector3(),w=new THREE.Vector3(),rnd=Math.random;
 let el=null,bx,nm,tx,tail,cur=null,job=null,quietT=0,gapT=6,scanT=1,pairT=25,rects=[],rectT=0,fought=99,still=0;const lastSaid={},left={},lp=new THREE.Vector3(),pad=[0,0,0,0];let probe=null;
 const P=()=>G.player,npc=id=>G.town&&G.town.npcs?G.town.npcs[id]:null,D=()=>{const L=G.life&&G.life.D;if(L){L.said=L.said||{};return L.said}const s=G.save.d.life||(G.save.d.life={v:1,said:{},t:{},mom:{},hats:0,shells:0,met:{}});return s.said||(s.said={})};
 const where=id=>{try{return G.life&&G.life.where?G.life.where(id):null}catch(e){return null}};
 /* ---- may anybody speak at all ---- */
 function clear(scene){const u=G.ui,g=G.guardians,s=G.story;return(G.mode==='play'||scene&&G.mode==='scene')&&!(G.battle&&(G.battle.active||G.battle.guardian))&&!(g&&g.event)&&!(u&&(u.talking||u.meeting))&&!(G.joins&&G.joins.busy)&&!(P()&&P().dead)&&(scene||!(s&&s.busy)&&!(G.town&&(G.town.moving||G.town.waiting)))}
 /* ---- where a head is ---- */
 function model(id){if(id==='WILL')return P().model;const n=npc(id);if(!n||n.hidden||id!=='LOUIE'&&!n._m)return null;const m=n.model;return m&&m.root.visible!==false?m:null}
 function spot(id,out){if(id==='WILL'||npc(id)){const m=model(id);if(!m)return null;let h=heads.get(m);if(h===undefined){h=m.root.getObjectByName('head')||null;heads.set(m,h)}if(h){h.getWorldPosition(out);out.y+=id==='LOUIE'?.34:(id==='BIBI'||id==='BAKER')?.62:id==='GUARD'?.56:.46}else{out.copy(m.root.position);out.y+=(m.height||1.6)+.12}return out}
  const a=anchors[id];if(!a)return null;const q=a();return q?out.copy(q):null}
 const feet=id=>{if(id==='WILL')return P().pos;const n=npc(id);if(n)return n.hidden?null:n.pos;const a=anchors[id];return a?a():null};
 const dist=id=>{const p=feet(id);return p?Math.hypot(p.x-P().pos.x,p.z-P().pos.z):1e9};
 const asleep=(id,q)=>!!(q&&(q.in||/sleep|doze|lie/.test(q.act||'')&&id!=='SCOUT'));
 /* ---- the bubble ---- */
 function make(){const root=document.getElementById('ui');el=document.createElement('div');el.className='vo';el.innerHTML='<div class="b"><div class="n"></div><span></span></div><svg viewBox="0 0 22 15"><path d="M2 1C6 4 8 8 7 14 13 12 18 7 20 1Z" fill="#f8f4e0" stroke="#14101e" stroke-width="2.6" stroke-linejoin="round"/><path d="M3.500 0h15v2.600h-15Z" fill="#f8f4e0"/></svg>';[bx,tail]=el.children;[nm,tx]=bx.children;
  probe=document.createElement('div');probe.style.cssText='position:absolute;visibility:hidden;padding:var(--st) var(--sr) var(--sb) var(--sl)';const st=document.createElement('style');st.textContent=CSS;root.prepend(st,probe,el);
  bx.addEventListener('pointerdown',e=>{if(cur&&cur.t>.3){cur.end=true;e.preventDefault();e.stopPropagation()}})}
 /* everything of the HUD that is up: words never lie under a thumb or over a button */
 function measure(){rectT=.4;rects.length=0;const s=getComputedStyle(probe);pad[0]=parseFloat(s.paddingTop);pad[1]=parseFloat(s.paddingRight);pad[2]=parseFloat(s.paddingBottom);pad[3]=parseFloat(s.paddingLeft);const hud=document.querySelector('#ui .hud');if(!hud||hud.classList.contains('hide'))return;/* the yellow slips and the big names hang beside the HUD, not in it */for(const e of[...hud.querySelectorAll('.tb,.sq,.mv,.pr,.bld,.pbtn,.clock,.st,.cmp,.obj,.gb,.gev,.slip,.gain,.stick .o'),...document.querySelectorAll('#ui .toast:not(.out),#ui .banner.on h2,#ui .banner.on p')]){const r=e.getBoundingClientRect();if(r.width>4&&r.right>0&&r.left<innerWidth)rects.push(r)}}
 function show(id,text){if(!el)make();const cap=!id,p=who(id||'WILL');tx.textContent=text;nm.textContent=id==='WILL'?'WILL':p.n;el.className='vo'+(cap?' cap':'');el.style.setProperty('--c',p.c);el.style.display='';cur.w=el.offsetWidth;cur.h=el.offsetHeight;measure();place(true);void el.offsetWidth;el.classList.add('on')}
 /* p: a tail's length above the head. The box moves off anything it would cover, up first, then to the side */
 function hits(x,y){const a=x-cur.w/2-5,b=x+cur.w/2+5,c=y-cur.h-5,d=y+5;for(const r of rects)if(a<r.right&&b>r.left&&c<r.bottom&&d>r.top)return r;return null}
 function place(first){const W=innerWidth,H=innerHeight,hw=cur.w/2;let x,y,far=false,hx=0;const t0=pad[0]+(W<H?44:36);
  if(!cur.id&&W<H&&rects.length){/* upright the thumbs have the whole lower half and Will stands right above them, so it goes under the goal */x=W/2;y=t0+cur.h+4;for(let k=0;k<12;k++){const r=hits(x,y);if(!r)break;y=r.bottom+cur.h+10}}
  else if(!cur.id){x=W/2;y=H-pad[2]-6;/* between the stick and the thumbs if there is room, else over them */for(let k=0;k<30;k++){const r=hits(x,y);if(!r)break;const l=r.right+hw+9,q=r.left-hw-9;if(k<4&&r.left>W*.5&&q-hw>pad[3]+4&&!hits(q,y)){x=q;break}if(k<4&&r.right<W*.5&&l+hw<W-pad[1]-4&&!hits(l,y)){x=l;break}y=r.top-9}}
  else{const p=spot(cur.id,v);if(!p){cur.lost=(cur.lost||0)+(G.dt||.016);if(cur.x===undefined)return false;x=cur.x;y=cur.y;far=true}else{cur.lost=0;w.copy(p).project(G.camera);const back=w.z>1;x=(w.x+1)/2*W;y=(1-w.y)/2*H;hx=x;
    far=back||x<4||x>W-4||y<-10||y>H-10;if(back){x=x<W/2?W:0;y=H*.42}else y-=15;if(far)y=clamp(y,H*.24,H*.55)}
   x=clamp(x,hw+pad[3],W-hw-pad[1]);y=clamp(y,t0+cur.h,H-pad[2]-10);
   for(let k=0;k<5;k++){const r=hits(x,y);if(!r)break;const up=r.top-y-8,dn=r.bottom+cur.h-y+8,lf=r.left-hw-x-8,rt=r.right+hw-x+8,ok=(nx,ny)=>nx-hw>=pad[3]-2&&nx+hw<=W-pad[1]+2&&ny-cur.h>=pad[0]&&ny<=H-pad[2],c=[[0,up],[0,dn],[lf,0],[rt,0]].filter(q=>ok(x+q[0],y+q[1])).sort((a,b)=>Math.abs(a[0])+Math.abs(a[1])-Math.abs(b[0])-Math.abs(b[1]))[0];if(!c)break;x+=c[0];y+=c[1]}
   /* caught between several of them: the nearest place that is free */if(hits(x,y)){let b=1e9,bx=x,by=y;for(let j=pad[0]+cur.h;j<=H-pad[2]-4;j+=14)for(let i=hw+pad[3];i<=W-hw-pad[1];i+=18){const q=Math.abs(i-x)+Math.abs(j-y);if(q<b&&!hits(i,j)){b=q;bx=i;by=j}}x=bx;y=by}
   if(!first&&cur.x!==undefined){/* it follows, a little softly, so nothing jitters */const k=1-Math.exp(-16*(G.dt||.016));if(Math.hypot(x-cur.x,y-cur.y)<140){x=cur.x+(x-cur.x)*k;y=cur.y+(y-cur.y)*k}}}
  cur.x=x;cur.y=y;cur.far=far;el.classList.toggle('far',far&&!!cur.id);if(!far)tail.style.transform=`translateX(${clamp(hx-x+hw-11,12,cur.w-34).toFixed(1)}px)`;el.style.transform=`translate(${(x-hw).toFixed(1)}px,${(y-cur.h).toFixed(1)}px)`;return true}
 function hide(){if(el){el.classList.remove('on','tap')}}
 /* ---- one line ---- */
 function say(id,text,o={}){const t=o.t||Math.max(2.2,text.length/RATE);cur={id,text,t:0,len:o.mute?Math.min(2.4,t):t,mute:o.mute,tap:o.tap,blips:Math.min(t*.62,text.length*.05),bl:0,m:id?model(id):null,talk:false,face:!!id};
  if(id){lastSaid[id]=G.time;left[id]=0;if(id==='RUBY'||id==='THORN'){const L=G.life&&G.life.D;if(L)(L.met=L.met||{})[id]=1}const m=cur.m;if(m){m.setExpression&&m.setExpression(o.face||(id==='BOTTIE'?'angry':mood(id,text)));if(o.act)m.play&&m.play(o.act);else if(id!=='LOUIE'&&!o.still&&!m.playing&&m.play){m.play('talk');cur.talk=true}else if(id==='LOUIE'&&/woof|arf/i.test(text))m.play('talk')}}
  if(o.mute){snd('mumble',{pos:feet(id),vol:.9});cur.blips=0;return}show(id,text);if(o.tap)el.classList.add('tap')}
 function shut(){const c=cur;if(!c)return;cur=null;hide();const m=c.m;if(m&&c.id){if(c.talk&&m.playing==='talk')m.play(null);m.setExpression&&m.setExpression('neutral')}}
 const PITCH={MARCUS:.8,BIBI:.75,PIP:1.5,ERIN:1.25,MAMA:1.1,ELDER:.7,GUARD:1.0,GVIR:.72,RUBY:2,THORN:.45,BAKER:.7,LAMPER:.9,HATS:1.3,GYM:.95,SAV:.85,GASGUY:.65,SCOUT:1.3,DEREK:.75,RANGER:.8,KISS:.95};
 const snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}};
 function blip(dt){if(cur.t<cur.blips&&(cur.bl-=dt)<=0){cur.bl=.105;const p=feet(cur.id);snd('talk',{who:cur.id,pitch:PITCH[cur.id]||1,vol:.42,pos:cur.id==='WILL'?undefined:p||undefined})}}
 /* ---- a play ---- */
 function start(steps,o){return new Promise(res=>{job={steps,i:0,o:o||{},res,wait:0,run:null,held:false}})}
 function finish(how){const j=job;job=null;shut();gapT=Math.max(gapT,GAP);j.res(how)}
 function next(){const j=job;if(j.i>=j.steps.length)return finish('done');const s=j.steps[j.i];if(typeof s==='function'){j.run=1;let r;try{r=s()}catch(e){console.error('voice',e)}if(r&&r.then)r.then(()=>{if(job===j){j.run=null;j.i++}},()=>{if(job===j){j.run=null;j.i++}});else{j.run=null;j.i++}return}
  const[id,text,q={}]=s;if(!text){const m=id&&model(id);if(m&&q.act)m.play(q.act);if(m&&q.face&&m.setExpression)m.setExpression(q.face);j.i++;j.wait=q.wait||0;return}
  const m=id?spot(id,v):1;if(!m&&!q.off){/* they are not here (gone in, taken away): wait a little for them, then go on without this line */j.gone=(j.gone||0)+(G.dt||.016);if(j.gone<4)return;j.gone=0;j.i++;return}j.gone=0;
  say(id,text,{t:q.t,act:q.act,face:q.face,tap:true,mute:j.o.pair&&dist(id)>9.5});cur.job=1;cur.wait=q.wait||0}
 function playTick(dt){const j=job,need=j.o.need?j.o.need():true;if(need==='cut')return finish('cut');const ok=clear(j.o.scene)&&need!==false;
  if(!ok){j.calm=0;if(cur)shut();j.held=true;return}
  if(j.held){j.calm=(j.calm||0)+dt;if(j.calm<1.2)return;j.held=false}
  if(j.run)return;if(j.wait>0){j.wait-=dt;return}
  if(!cur){/* the name of a place is still up */if(!(G.ui.bannerOn&&!j.o.scene))next();return}
  if(cur.t>.3&&G.input&&G.input.pressed&&G.input.pressed('act')&&!(G.interact&&G.interact.now)){G.input.eat&&G.input.eat('act');cur.end=true}
  if(cur.t>=cur.len||cur.end){const w=cur.end?Math.min(.1,cur.wait):cur.wait;shut();j.i++;j.wait=w||.12}}
 /* ---- what is true now, for a line that only fits sometimes ---- */
 function ctx(id){const q=where(id)||{},s=G.sky,p=P();const c={id,h:s.hour,day:s.day,night:!!s.isNight,rain:(s.wet||0)>.35,n:G.save.d.sigils.length,act:q.act||'',key:q.key||'',fought,still,quest:G.save.d.quest,flags:G.save.d.flags||{},met:c2=>!!(G.save.d.life&&G.save.d.life.met&&G.save.d.life.met[c2]),near:(o,r=5)=>{const a=feet(id),b=feet(o);return!!(a&&b&&Math.hypot(a.x-b.x,a.z-b.z)<r)},d:dist(id)};c.on=c.d<4.2&&!!anchors[id]&&p.pos.y>G.world.heightAt(p.pos.x,p.pos.z)+.9;return c}
 const fits=(id,all)=>{const L=LINES[id];if(!L)return[];const c=ctx(id);if(!all&&asleep(id,where(id)))return[];return L.over.filter(l=>all||!l.w||!!l.w(c))};
 const inView=id=>{const p=spot(id,v);if(!p)return false;w.copy(p).project(G.camera);return w.z<1&&Math.abs(w.x)<.93&&w.y<.9&&w.y>-.75};
 const able=(id,far=9)=>{const n=npc(id);return!(n&&n.hidden)&&dist(id)<=far&&!(where(id)||{}).in&&inView(id)};
 const free=()=>!cur&&!job&&gapT<=0&&quietT>1.4&&clear()&&!(G.tales&&G.tales.now)&&!(G.ui&&G.ui.bannerOn);
 /* you pressed a button for it: then no waiting for quiet, only for whoever is speaking */
 let asked=-1;G.on('interact',()=>{asked=G.time});/* Corbin only gets one try a minute and a half, so three seconds of quiet will do for him */const mine=id=>asked===G.time?!job&&!cur&&clear():(LINES[id]&&LINES[id].own&&gapT<GAP-3?!cur&&!job&&quietT>1.4&&clear():free())&&G.time-(lastSaid[id]??-99)>=AGAIN;
 const T={LINES,PAIRS,get busy(){return!!cur||!!job},get now(){return cur?cur.id:null},get text(){return cur?cur.text:''},
  over(id,text,{t,far=9,face,now}={}){if(!text||!(now?!cur&&!job&&clear():mine(id))||!able(id,far))return false;say(id,text,{t:t||clamp(text.length/RATE,2.4,3.2),face});return true},
  play(steps,o){if(job&&job.o.pair)finish('cut');if(job)return Promise.resolve('cut');shut();return start(steps.slice(),o)},
  caption(text,{t}={}){if(cur&&!job)shut();if(cur)return false;say('',text,{t});return true},
  pass(id){if(id==='BIBI'||!mine(id)||!able(id))return false;const L=fits(id);if(!L.length)return false;const S=D(),a=S[id]||(S[id]=[]),l=pick(L,a);if(id==='RUBY'&&rnd()<.4){lastSaid[id]=G.time;snd('giggle',{pos:feet(id),vol:.8});return true}
   if(!T.over(id,l.t,{face:l.f}))return false;note(a,hash(l.t));gapT=0;cur.auto=1;return true},
  pair(i){if(!free())return false;const S=D(),day=S._||(S._=[-1,0]);if(day[0]!==G.sky.day){day[0]=G.sky.day;day[1]=0}if(i===undefined&&day[1]>=4)return false;const L=(i===undefined?PAIRS:[PAIRS[i]]).filter(q=>pairOk(q,i!==undefined));if(!L.length)return false;const a=S['&']||(S['&']=[]),q=pick(L,a,q=>hash(q.la+q.lb));note(a,hash(q.la+q.lb));day[1]++;talkPair(q);return true},
  anchor(id,f){if(f)anchors[id]=f;else delete anchors[id]},
  stop(){if(job)finish('cut');shut()},
  /* for tests */_:{fits,ctx,clear,rest(){gapT=0;quietT=9;for(const k in lastSaid)delete lastSaid[k]},get cur(){return cur},get job(){return job},get gap(){return gapT},get rects(){return rects},get el(){return el},hash},
  update(dt){if(!G.save||!G.player||!G.ui)return;const ok=clear();quietT=ok?quietT+dt:0;if(!cur&&!job)gapT-=dt;pairT-=dt;fought+=dt;if(G.battle&&G.battle.active)fought=0;const p=P().pos;still=lp.distanceToSquared(p)<.0009?still+dt:0;lp.copy(p);
   if(cur){cur.t+=dt;if(!cur.mute){if((rectT-=dt)<=0)measure();place();if(cur.id)blip(dt)}}
   if(job)playTick(dt);
   else if(cur){/* a line on its own ends at once when it is no longer the time for it */if(cur.t>=cur.len||cur.end||cur.id&&!ok||cur.lost>.3||cur.id&&dist(cur.id)>17){const auto=cur.auto;shut();gapT=GAP+(auto?rnd()*9:0)}}
   else if(ok&&(scanT-=dt)<=0){scanT=.35;scan()}}};
 /* ---- by itself: whoever you go past ---- */
 function pairOk(q,force){const a=npc(q.a),b=npc(q.b);if(!a||!b||a.hidden||b.hidden)return false;const da=dist(q.a),db=dist(q.b);if(Math.min(da,db)>14||Math.max(da,db)>19||Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z)>(q.r||5.4)||!inView(q.a)&&!inView(q.b))return false;const A=where(q.a),B=where(q.b);if(A&&asleep(q.a,A)||B&&asleep(q.b,B)||A&&A.in||B&&B.in)return false;return force||!q.w||!!q.w(ctx(q.a))}
 /* one line each, turned to each other. Too far off to make out: you see them talk and hear a mumble */
 function talkPair(q){const a=npc(q.a),b=npc(q.b),turn=on=>{a.turn=on?{x:b.pos.x,z:b.pos.z}:null;b.turn=on?{x:a.pos.x,z:a.pos.z}:null};turn(true);
  start([[q.a,q.la,{wait:.15,face:q.fa}],[q.b,q.lb,{face:q.fb}]],{pair:1,need:()=>!clear()||a.hidden||b.hidden||Math.min(dist(q.a),dist(q.b))>20?'cut':true}).then(()=>{turn(false);gapT=GAP+rnd()*8})}
 function scan(){if(gapT>0||quietT<1.4)return;if(pairT<=0&&T.pair()){pairT=40+rnd()*50;return}
  let b=null,bd=9;for(const id in LINES){if(LINES[id].own)continue;const n=npc(id);if(!n&&!anchors[id]||n&&(n.hidden||n.mum))continue;const d=dist(id);if(d>13)left[id]=1;if(d>=bd||d>9)continue;/* who has just said something and still has you standing there keeps it for later */if(G.time-(lastSaid[id]??-999)<(left[id]?AGAIN:95))continue;if(!inView(id)||!fits(id).length)continue;bd=d;b=id}
  if(b)T.pass(b)}
 /* you have just talked to somebody: they have said enough for now */
 G.on('mode',({from,to})=>{if(to==='talk'&&from==='play'&&G.town)for(const id in LINES)if(dist(id)<3.4)lastSaid[id]=G.time-AGAIN+22;if(from==='talk')gapT=Math.max(gapT,5)});
 const fresh=()=>{T.stop();for(const k in lastSaid)delete lastSaid[k];gapT=8;pairT=25;quietT=0};G.on('newgame',fresh);G.on('loaded',fresh);
 return T}
