/* G.ui: the glue. Styles, a tiny element maker, one focus system for keys, pad and touch, then the parts:
   ui-hud (in play), ui-talk (dialogue, choices, reveals: one queue), ui-menu (title, pause and every page), ui-map, ui-art (icons, faces, buddy photos), ui-tap (fingers).
   For tests: G.ui.auto=true answers every talk at once (choices pick option 0). */
import {TYPES,EVO} from '../core/data.js';import {GROW_AT} from '../core/species-grown.js';import {CSS} from './ui-css.js';import {createPhotos,icon,has} from './ui-art.js';import {createHud} from './ui-hud.js';import {createTalk} from './ui-talk.js';import {createMenu} from './ui-menu.js';import {createTaps} from './ui-tap.js';import {createPhone} from './phone.js';
export function createUI(G){const root=document.getElementById('ui');root.append(Object.assign(document.createElement('style'),{textContent:CSS}));
 /* h('div.a.b',{text,html,on,f(ocusable),go,adj,key,style},[children]) */
 const h=(q,o={},kids)=>{const[t,...c]=q.split('.'),e=document.createElement(t);if(c.length)e.className=c.join(' ');if(t==='button'){e.type='button';e.tabIndex=-1}
  if(o.text!==undefined)e.textContent=o.text;if(o.html!==undefined)e.innerHTML=o.html;if(o.style)e.style.cssText=o.style;if(o.f)e._f=1;if(o.key)e._key=o.key;if(o.adj)e._adj=o.adj;if(o.sel)e._sel=o.sel;
  if(o.go){e._go=o.go;e.addEventListener('click',ev=>{ev.stopPropagation();if(e.isConnected){nav.focusEl(e,true);nav.fire(e)}})}
  if(kids)for(const k of kids)if(k)e.append(k);return e};
 const snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}};
 let keyUsed=false;const taps=createTaps(root);/* fingers: ui-tap.js */
 /* ---- focus: a stack of layers, the top one gets the keys ---- */
 const nav={stack:[],cur:null,
  push(l){this.stack.push(l);this.cur=null;l.last=null;const L=this.list();if(L.length)this.focusEl(L.find(e=>e._key&&e._key===l.want)||L[0],true)},
  pop(owner){const i=this.stack.findIndex(l=>l.owner===owner);if(i<0)return;this.stack.splice(i,1);this.cur=null;const t=this.top;if(t){const L=this.list();if(t.last&&L.includes(t.last))this.focusEl(t.last,true);else if(L.length)this.focusEl(L[0],true)}},
  get top(){return this.stack[this.stack.length-1]},
  list(){const t=this.top;if(!t||!t.el)return[];const out=[];const w=e=>{for(const c of e.children){if(c._f&&!c.classList.contains('off'))out.push(c);else if(c.children.length)w(c)}};w(t.el);return out},
  focusEl(e,quiet){if(!e)return;if(this.cur&&this.cur!==e)this.cur.classList.remove('on');const ch=this.cur!==e;this.cur=e;if(this.top)this.top.last=e;e.classList.add('on');if(ch&&!quiet)snd('tick',{vol:.35});
   if(ch){if(!e._still)this.see(e);if(e._sel)e._sel()}},
  see(e){const s=e.closest('.bd,.pop .card,.ph-pg');if(!s)return;const a=e.getBoundingClientRect(),b=s.getBoundingClientRect();if(a.top<b.top+14)s.scrollTop-=b.top+34-a.top;else if(a.bottom>b.bottom-14)s.scrollTop+=a.bottom-b.bottom+22},
  fire(e){if(e&&e._go){snd('select',{vol:.6});e._go(e)}},
  move(dx,dy){const t=this.top;if(!t)return;if(t.dir&&t.dir(dx,dy))return;const L=this.list();if(!L.length)return;if(!this.cur||!L.includes(this.cur)){this.focusEl(L[0]);return}
   if(dx&&this.cur._adj){this.cur._adj(dx);return}
   const a=this.cur.getBoundingClientRect(),ax=(a.left+a.right)/2,ay=(a.top+a.bottom)/2;let b=null,bs=1e9;for(const e of L){if(e===this.cur)continue;const r=e.getBoundingClientRect(),gx=dx>0?r.left-a.right:dx<0?a.left-r.right:0,gy=dy>0?r.top-a.bottom:dy<0?a.top-r.bottom:0,cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;
     if(dx?((cx-ax)*dx<4||gx<-Math.min(a.width,r.width)*.5):((cy-ay)*dy<4||gy<-Math.min(a.height,r.height)*.5))continue;
     const side=dx?Math.max(0,Math.max(r.top-a.bottom,a.top-r.bottom))*3+Math.abs(cy-ay)*.35:Math.max(0,Math.max(r.left-a.right,a.left-r.right))*3+Math.abs(cx-ax)*.35,s=Math.max(0,dx?gx:gy)+side;if(s<bs){bs=s;b=e}}
   if(b)this.focusEl(b)}};
 /* keys go in a queue read in update, so a press never counts twice */
 const keys=[],KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Enter:'ok',NumpadEnter:'ok',Space:'ok',KeyE:'ok',Escape:'back',Backspace:'back',KeyQ:'back',KeyM:'map',KeyP:'menu',KeyN:'phone'};
 addEventListener('keydown',e=>{/* writing in a box: every key but Escape is the box's own */if(e.target&&e.target.tagName==='TEXTAREA'&&e.code!=='Escape')return;if(e.code==='KeyB'&&!e.repeat&&hud.mayBuild()){menu.open('build');return}if(G.mode==='play'||G.mode==='build'||G.mode==='scene'&&!phone.on)return;const k=KM[e.code];if(!k)return;if(e.repeat&&(k==='ok'||k==='back'||k==='map'||k==='menu'))return;keyUsed=true;keys.push(k)});
 addEventListener('mousemove',e=>{if(G.mode==='play'||taps.recent()||e.movementX===0&&e.movementY===0)return;const b=e.target.closest&&e.target.closest('button');if(b&&b._f&&b!==nav.cur&&nav.list().includes(b))nav.focusEl(b,true)});
 const pad={},rep={t:0,d:''};
 function readPad(dt){let g=null;try{for(const p of navigator.getGamepads?navigator.getGamepads():[])if(p&&p.connected){g=p;break}}catch(e){}if(!g)return;const b=i=>!!(g.buttons[i]&&g.buttons[i].pressed),edge=(i,k)=>{const v=b(i);if(v&&!pad[i])keys.push(k);pad[i]=v};edge(0,'ok');edge(1,'back');edge(9,'menu');edge(8,'map');edge(4,'lb');edge(5,'rb');
  const x=g.axes[0]||0,y=g.axes[1]||0,d=b(12)||y<-.55?'u':b(13)||y>.55?'d':b(14)||x<-.55?'l':b(15)||x>.55?'r':'';if(d!==rep.d){rep.d=d;rep.t=.36;if(d)keys.push(d)}else if(d&&(rep.t-=dt)<0){rep.t=.12;keys.push(d)}}
 const ui=G.ui={auto:false};
 const U={h,root,
  /* the word BOND is nowhere before the patch (play/bond.js) */can:()=>G.bond&&!G.bond.on?'CAN':'BOND',
  /* ready: old enough and has somewhere to go. canGrow: '' when it may grow this second, or why not */
  ready:b=>!!(b&&EVO[b.sp]&&b.lv>=GROW_AT),canGrow(b){if(!U.ready(b))return'It is not ready yet';const P=G.player;if(G.battle&&(G.battle.active||G.battle.guardian))return'Not in the middle of a fight';if(P.bonded)return'Step out of the bond first';if(P.dead)return'Not just now';return''},nav,G,icon,snd,photos:createPhotos(G),touch:()=>G.input.device==='touch',pad:()=>G.input.device==='pad',
  chip:t=>h('span.chip',{text:TYPES[t].n,style:'--c:'+(t===1?TYPES[t].c:t===2?'#6cb8ff':TYPES[t].c)}),
  eat(){keys.length=0;for(const k of['act','jump','throw','dodge','menu','map','bond','sneak'])G.input.eat&&G.input.eat(k)},
  /* the name of a button on whatever you are holding */
  cap(a){const p=G.input.device==='pad',K={act:['E','X'],throw:['F','RT'],jump:['SPACE','A'],dodge:['V','B'],sneak:['C','L3'],bond:['R','Y'],type:['T',G.tricks&&G.tricks.cur&&!(G.player.aim&&G.player.aim.active)?'RT+LB':'LB'],trick:['Z','LB'],swap:['Q','RB'],lock:['G','LT'],map:['M','SELECT'],phone:['N','\u25b2'],menu:['ESC','START'],m1:['1','\u25b2'],m2:['2','\u25b6'],m3:['3','\u25bc'],m4:['4','\u25c0'],whistle:['X','R3'],ok:['ENTER','A'],back:['ESC','B']}[a]||['',''],B=p&&G.player&&G.player.bonded&&{m1:'RT',m2:'RB',m3:'LT',m4:'LB',lock:'R3',throw:'X'}[a];if(B)K[1]=B;return h('span.key'+(p&&K[1].length<2?'.rnd':''),{text:K[p?1:0]})}};
 const hud=U.hud=createHud(G,U),fadeEl=h('div.fade'),talk=U.talk=createTalk(G,U);root.append(fadeEl);const menu=U.menu=createMenu(G,U),phone=createPhone(G,U);
 /* ---- fade ---- */
 let fv=0,fa=0,fb=0,ft=0,fd=0,fres=null;
 ui.fade=(to=0,s=.5)=>{if(fres){const r=fres;fres=null;r()}fa=fv;fb=to;ft=0;fd=s;if(!(s>0)){fv=to;fadeEl.style.opacity=fv;return Promise.resolve()}return new Promise(r=>{fres=r})};
 const fadeTick=dt=>{if(fv===fb&&!fres)return;ft+=dt;const k=Math.min(1,ft/(fd||.01));fv=fa+(fb-fa)*k;fadeEl.style.opacity=fv.toFixed(3);if(k>=1&&fres){const r=fres;fres=null;r()}};
 Object.assign(ui,{toast:hud.toast,banner:hud.banner,perfect:hud.perfect,say:talk.say,choice:talk.choice,card:talk.card,reveal:meet,grow:talk.grow,open:menu.open,close:menu.close,icon,photo:(id,px)=>U.photos.pic(id,px),_talk:talk,prompt(){},objective(){}});
 Object.defineProperties(ui,{talking:{get:()=>talk.busy},meeting:{get:()=>meeting()},page:{get:()=>menu.page}});
 /* ---- after the fact: first meetings and growing wait for a quiet moment ---- */
 const later=[];let after=false;/* a meeting has been, or is on its way, and what comes right behind it has not had its turn yet */
 G.on('joined',({buddy})=>{U.photos.soon(buddy.sp);if((G.save.d.caught[buddy.sp]||0)===1){after=true;later.push({b:buddy,t:.6,k:'reveal'})}});
 /* asked for by hand (the first buddy of all): then it is not also waiting in the line */
 function meet(b,at){const i=later.findIndex(l=>l.b===b&&l.k==='reveal');if(i>=0){at=at||later[i].at;later.splice(i,1);after=true}return talk.reveal(b,at)}
 const growNow=l=>l.k==='grow'&&mine(l.b)&&U.canGrow(l.b)===''&&!G.player.swimming&&!G.player.gliding;
 /* G.ui.meeting: from the moment a first of its kind joins until its meeting is over, and until a buddy that is ready to grow has been asked about
    if it stood in the same line. The story and the notes wait for this */
 const meeting=()=>later.some(l=>l.k==='reveal')||talk.meeting||after&&(talk.busy||later.some(growNow));
 /* where it stood when the light broke, so it can be met there */
 G.on('calmed',({buddy,wild,pos,yaw})=>{const l=later.find(l=>l.b===buddy&&l.k==='reveal');if(!l)return;const p=pos||wild&&wild.pos;if(p)l.at={pos:{x:p.x,y:p.y,z:p.z},yaw:yaw??(wild&&wild.yaw)??0}});
 G.on('canGrow',({buddy})=>{if(buddy.later||later.some(l=>l.b===buddy&&l.k==='grow'))return;later.push({b:buddy,t:1.4,k:'grow'})});const clean=()=>{later.length=0;after=false;talk.reset();hud.reset()};G.on('newgame',clean);G.on('loaded',clean);
 /* asked once. After "Not yet" the sprout badge and the GROW button in BUDDIES stay */
 async function offer(b){const k=await ui.choice(b.sp+': '+(b.nick||b.sp)+' is glowing. It is ready to grow. Help it?',['GROW','Not yet']);if(k===0)await talk.grow(b);else{b.later=1;ui.toast('Whenever you like. Look in BUDDIES.',{sp:b.sp})}}
 const mine=b=>G.save.d.party.includes(b)||G.save.d.box.includes(b);
 ui.update=dt=>{readPad(dt);if(after&&!meeting())after=false;
  if(later.length&&G.playing&&!talk.busy&&!(G.joins&&G.joins.busy)&&!(G.battle&&(G.battle.active||G.battle.guardian))&&!(G.story&&G.story.busy)&&fv<.01){/* somebody new comes before somebody growing */const l=later.find(l=>l.k==='reveal')||later[0],P=G.player,gone=()=>later.splice(later.indexOf(l),1);
   if(l.k==='reveal'){if(!P.gliding&&!P.dead&&!P.frozen&&(l.t-=dt)<=0){gone();talk.reveal(l.b,l.at)}}else if(!mine(l.b)||!U.ready(l.b))gone();else if(growNow(l)&&(l.t-=dt)<=0){gone();offer(l.b)}}
  if(G.playing||G.mode==='build'){keys.length=0;if(G.playing&&!talk.busy){if(G.input.pressed('menu')){menu.open('pause');U.eat()}else if(G.input.pressed('map')){menu.open('map');U.eat()}}}
  else for(let i=0;i<8&&keys.length;i++){const k=keys.shift(),t=nav.top;if(phone.on&&phone.key(k))continue;if(!t)continue;
   if(k==='u'||k==='d'||k==='l'||k==='r')nav.move(k==='l'?-1:k==='r'?1:0,k==='u'?-1:k==='d'?1:0);
   else if(k==='ok'){if(!(t.ok&&t.ok())&&nav.cur&&nav.cur.isConnected&&nav.list().includes(nav.cur))nav.fire(nav.cur)}
   else if(k==='back')t.back&&t.back();else if(t.menu)t.menu(k)}
  talk.update(dt);hud.update(dt);menu.update(dt);phone.update(dt);fadeTick(dt);
  /* taking a buddy's picture stops the game for a moment. So the ones that will be needed are taken while people talk, in a menu or behind a fade,
     and never while a Guardian's light runs over the land */
  U.photos.tick(phone.on&&!phone.callUI.on||G.mode==='menu'||G.mode==='title'||fv>.6||talk.busy&&(talk.kind==='say'||talk.kind==='choice'),G.time<litT&&G.mode==='play')};
 let litT=0;const faces=()=>{for(const b of G.party.list)U.photos.soon(b.sp)};G.on('loaded',()=>{litT=0;faces()});G.on('newgame',()=>{litT=0});G.on('learned',o=>{if(o&&o.buddy)U.photos.soon(o.buddy.sp)});
 G.on('quest',({id})=>{if(id==='stone'||id==='sigils')for(const g of G.DATA.GUARDIANS)if(!G.save.d.sigils.includes(g.sigil))U.photos.soon(g.sp)});
 /* the last chance is the first instant of the fight, before anything moves */
 G.on('guardianStart',o=>{const g=o&&o.g;if(g&&g.sp&&g.sp!=='BOTTIE')U.photos.want(g.sp)});G.on('guardianLit',()=>{litT=G.time+9});
 G.on('mode',({to})=>{if(to!=='play')keys.length=0});
 return ui}
