/* THE DOOR TO THE LITTLE GAMES, and the only file outside src/levels that may know src/levels. createDoor(G,desk) -> G.desk.games:
     ready  somebody is on the other side, Will has said "...Huh." and at least one buddy lets him steer · owned() ids on the shelf · own(id) a new box · go(id,uid) in · open: he is in there · leave() out, always works
     connect({createShell,makers})  gives the door its other side. Nobody calls it in this tree: src/levels/shell.js is built elsewhere. When it is here, take the comment off the two lines below.
   What shell.js promises (the text at its top): createShell(G,makers,{buddies,store,owned}) -> {state,step(dt),draw(),go(id,species),own(ids)}, a game's play() gives {done,time,note,marks,pays}.
   WHAT THE DOOR DOES FOR IT. While he is in there G.mode is 'level' and G.step runs shell, audio and input and nothing else: the valley stands still. Coming back, by its own X, by ESC / B at the shelf, by UNPLUG or by an
   error thrown in there: mode 'play', G.step, G.draw, tone mapping, clear colour, scissor, render target and pixel ratio as they were. A game's own result comes past here (its play() is wrapped):
     best time and marks  d.desk.games[id]={t,m:[1,0,0],by,day}        pays  given once a game and day        the first runs of a day bring the two of you closer: G.party.moment(buddy,'game'), which counts by itself
     events levelStart{id,sp} · levelDone{id,sp,done,time}
   WHAT THE DOOR STILL WANTS FROM shell.js, both may be missing: show(on) its hands and buttons go when he is out (else its listeners stay awake), and a way out of its first page: the door's own X does that meanwhile. */
import {createShell} from '../levels/shell.js';import MAKERS from '../levels/shell-games.js';const SIDE={createShell,makers:MAKERS};
export const FREE=['untitled_1','two_hills'];/* these come with the idea. LITTLEGAMES.md 'How they get on the shelf' */
const PAYS=new Set(['wood','stone','berry','fiber','ore','ingot','petal','heart']);
const CSS='.dkx{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));z-index:30;width:48px;height:48px;border-radius:13px;background:#14101e;color:#fff3b0;border:2px solid #fff3b0;font:900 22px/1 ui-rounded,system-ui,sans-serif;pointer-events:auto;display:none}.dkx.on{display:block}';
export function createDoor(G,desk){let side=SIDE,shell=null,open=false,keep=null,x=null,cur=null;const D=()=>desk.D(),all=()=>G.save.d.party.concat(G.save.d.box);
 /* who lets him steer: trust 1 or more, one of each kind, the closest one */
 const crew=()=>{const by={};for(const b of all()){const t=G.party.trust?G.party.trust(b):b.close||0;if(t<1)continue;const o=by[b.sp];if(!o||t>o.t)by[b.sp]={b,t}}return by};
 const owned=()=>FREE.concat(G.scraps?G.scraps.boxes:[]).filter((id,i,a)=>a.indexOf(id)===i);
 /* every game's result comes past here */
 const wrap=m=>g0=>{const g=m(g0),play=g.play.bind(g);g.play=(sp,o)=>{const c=crew()[sp];cur={id:g.id,sp,b:c&&c.b};G.emit('levelStart',{id:g.id,sp});let p;try{p=Promise.resolve(play(sp,o))}catch(e){p=Promise.reject(e)}return p.then(r=>{result(g.id,sp,r||{done:false});return r},e=>{G.emit('levelDone',{id:g.id,sp,done:false});throw e})};return g};
 function result(id,sp,r){const day=G.sky.day||1,q=D().games,o=q[id]||(q[id]={}),b=cur&&cur.b;G.emit('levelDone',{id,sp,done:!!r.done,time:r.time||0});if(!r.done)return;
  if(r.time&&(!o.t||r.time<o.t)){o.t=+(+r.time).toFixed(2);o.by=sp}if(r.marks)o.m=r.marks.map((m,i)=>m||o.m&&o.m[i]?1:0);
  if(r.pays&&o.day!==day){for(const k in r.pays){const n=Math.min(20,Math.max(0,r.pays[k]|0));if(PAYS.has(k)&&n)G.save.give(k,n)}o.day=day}if(b&&G.party.moment&&all().includes(b))G.party.moment(b,'game');G.save.write()}
 const store={get(){const o={};for(const id in D().games){const g=D().games[id];o[id]={time:g.t,by:g.by,marks:(g.m||[]).map(Boolean)}}return o},set(){}};
 function enter(){if(open||!side)return false;const R=G.renderer,ids=Object.keys(crew());if(!ids.length)return false;
  keep={step:G.step,draw:G.draw,tone:R.toneMapping,exp:R.toneMappingExposure,auto:R.autoClear,col:R.getClearColor(new G.THREE.Color()),alpha:R.getClearAlpha(),sh:R.shadowMap.enabled,shAuto:R.shadowMap.autoUpdate,px:R.getPixelRatio()};
  try{if(!shell)shell=side.createShell(G,side.makers.map(wrap),{buddies:ids,store,owned:owned()});else shell.own&&shell.own(owned());shell.show&&shell.show(true)}catch(e){console.error('shell',e);keep=null;shell=null;return false}
  open=true;G.setMode('level');const ui=document.getElementById('ui');if(ui)ui.style.visibility='hidden';if(!x){const st=document.createElement('style');st.textContent=CSS;x=document.createElement('button');x.type='button';x.className='dkx';x.textContent='\u2715';x.setAttribute('aria-label','Unplug');x.addEventListener('click',e=>{e.stopPropagation();leave()});document.body.append(st,x)}
  let bad=0;const oops=e=>{console.error('level',e);if(++bad>2)leave('error')};G.step=dt=>{G.dt=dt;G.time+=dt;try{shell.step(dt)}catch(e){oops(e)}if(!open)return;const s=shell&&shell.state;x.classList.toggle('on',s!=='game');try{G.audio.update&&G.audio.update(dt)}catch(e){}G.input.endFrame&&G.input.endFrame()};
  G.draw=()=>{try{shell.draw()}catch(e){oops(e)}};return true}
 function leave(why){if(!open)return false;open=false;const k=keep,R=G.renderer;keep=null;x&&x.classList.remove('on');{const ui=document.getElementById('ui');if(ui)ui.style.visibility=''}/* pulled out of a running game: it takes everything of its own with it, and the shelf is made anew next time */if(shell&&shell.state!=='desk'&&shell.game){try{shell.game.dispose()}catch(e){}try{shell.dispose&&shell.dispose()}catch(e){}shell=null}try{shell&&shell.show&&shell.show(false)}catch(e){}if(why==='error')shell=null;
  G.step=k.step;G.draw=k.draw;R.setRenderTarget(null);R.setScissorTest(false);R.toneMapping=k.tone;R.toneMappingExposure=k.exp;R.autoClear=k.auto;R.setClearColor(k.col,k.alpha);R.shadowMap.enabled=k.sh;R.shadowMap.autoUpdate=k.shAuto;R.shadowMap.needsUpdate=true;if(R.getPixelRatio()!==k.px)R.setPixelRatio(k.px);dispatchEvent(new Event('resize'));
  try{G.audio.music&&G.audio.music(null)}catch(e){}G.setMode('play');for(const a of['act','jump','throw','dodge','bond','menu','map'])G.input.eat&&G.input.eat(a);if(why==='error')G.ui.toast('It crashed. That is on him.',{icon:'no'});return true}
 addEventListener('keydown',e=>{if(open&&(e.code==='Escape'||e.code==='Backspace')&&shell&&shell.state==='desk'){e.preventDefault();leave()}});
 G.on('newgame',()=>leave('load'));G.on('loaded',()=>leave('load'));
 return{get ready(){return!!side&&!!D().huh&&Object.keys(crew()).length>0},get side(){return!!side},get open(){return open},get shell(){return shell},owned,crew,connect(s){side=s;shell=null},
  go(id,uid){if(!enter())return false;if(id&&shell.go){const b=uid&&all().find(b=>b.uid===uid);shell.go(id,b&&b.sp)}return true},leave,_result:result}}
