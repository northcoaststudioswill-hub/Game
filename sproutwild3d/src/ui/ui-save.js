/* A save you can carry: COPY MY SAVE and PASTE A SAVE in SETTINGS, what CONTINUE says, and the one message when the phone will not save.
   The save as text is made and checked in core/save.js; this only looks at it first, so that you see what is in it before anything is replaced.
   createSaves(G,U,{tile,go}) -> {tiles(), words(o), update()}   go(): leave every page and play what is saved now. */
import {GUARDIANS,TYPES,sp} from '../core/data.js';
const KEY='sproutwild3d-v1',NUM=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'],num=n=>NUM[n]||n;
const CSS=`
#ui .svb{align-items:start;justify-items:center;padding-top:calc(var(--st) + 8px);overflow-y:auto}#ui .svb .card{max-width:460px;padding:15px 16px 16px}#ui .svb h3{margin-bottom:5px}#ui .svb p{margin-bottom:10px;font-size:14.5px;line-height:1.3}
#ui .svb textarea{display:block;width:100%;height:92px;resize:none;border-radius:10px;border:2px solid var(--ink);background:var(--paper);color:#282838;font:600 16px/1.25 ui-monospace,Menlo,monospace;padding:9px 10px;outline:none;pointer-events:auto;touch-action:auto;overflow-y:auto;word-break:break-all;-webkit-user-select:text;user-select:text;-webkit-touch-callout:default;-webkit-appearance:none}
#ui .svb textarea:focus{box-shadow:0 0 0 3px var(--gold)}
#ui .svb .sy{min-height:21px;margin:8px 2px 9px;font-size:14.5px;font-weight:800;line-height:1.25;color:var(--dim)}#ui .svb .sy.ok{color:var(--leaf)}#ui .svb .sy.bad{color:#ff9a84}
#ui .svb .rw2{display:grid;grid-template-columns:1fr 1fr;gap:9px}#ui .svb .rw2 .tile{justify-content:center;text-align:center;min-height:50px;font-weight:900}#ui .svb .rw2 .w{grid-column:1/-1}#ui .svb .rw2 .tile.gold:not(.on):not(.dis){background:var(--gold)!important;color:var(--ink)}
@media (orientation:landscape) and (max-height:480px){#ui .svb .card{max-width:640px;padding:10px 13px}#ui .svb p{margin-bottom:6px;font-size:13px}#ui .svb textarea{height:58px}#ui .svb .sy{margin:5px 2px 6px;min-height:18px;font-size:13px}#ui .svb .rw2{grid-template-columns:repeat(3,1fr)}#ui .svb .rw2 .w{grid-column:auto}#ui .svb .rw2 .tile{min-height:44px}}
#ui .kng{grid-column:1/-1;order:-1;display:flex;align-items:center;gap:9px;min-height:36px;padding:6px 12px;border-radius:10px;background:#16202a;border:2px solid transparent;font-size:14px;font-weight:800;line-height:1.2;color:var(--cream)}#ui .kng .cr2{width:26px;height:22px;flex:none}#ui .kng .cr2 svg{width:26px;height:22px}#ui .kng .bar{flex:1;min-width:44px;height:9px}#ui .kng.done{color:var(--leaf)}
@media (min-width:700px){#ui .pg.kg .now{grid-column:1/-2}#ui .pg.kg .kng{grid-column:-2;flex-wrap:wrap;row-gap:4px}#ui .kng .num{flex:1;min-width:0}#ui .kng .bar{flex:1 0 100%}}
#ui .title .tile .b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}`;
const CROWN='<svg viewBox="0 0 26 22" stroke="#14101e" stroke-width="2" stroke-linejoin="round"><path d="M4 19 2 6l6 5 5-9 5 9 6-5-2 13Z" fill="#ffd23f"/><circle cx="13" cy="14" r="2.200" fill="#e04838"/></svg>';
/* ---- what waits for you, in a few words. o is a saved object ---- */
const plural=(n,a)=>n+' '+a+(n===1?'':'s');
export const sum=o=>'Day '+(o.day||1)+' \u00b7 '+plural((o.party||[]).length+(o.box||[]).length,'buddy').replace('buddys','buddies')+' \u00b7 '+(o.sigils||[]).length+' of 4 Sigils';
/* whoever is next in the story, for a save that does not say */
const nextUp=o=>{const q=o.quest;if(q==='stone'||q==='sigils'){const g=GUARDIANS.find(g=>!(o.sigils||[]).includes(g.sigil));return g?g.sp:''}return q==='king'?'KING BIBI':q==='bottie'?'BOTTIE':''};
export function words(o){const out=['Day '+(o.day||1)+'.'],X=Array.isArray(o.exp)?o.exp.filter(e=>e&&e.n>0&&TYPES[e.i]):[],back=X.filter(e=>e.home||!(e.t>0)),L=back.length?back:X;
 if(L.length){const n=L.reduce((a,e)=>a+(e.n|0),0),one=L.every(e=>e.i===L[0].i);out.push(num(n)+' '+(one?TYPES[L[0].i].n:n===1?'sprout':'sprouts')+(n===1?' is':' are')+(back.length?' back.':' still out.'))}
 const g=o.goal,t=String((g&&typeof g==='object'?g.sp||g.text||g.t:g)||nextUp(o)||'').replace(/[.\s]+$/,'');if(t)out.push(t.length<=22?'Next:\u00a0'+t.replace(/ /g,'\u00a0')+'.':t+'.');else if(!L.length){const n=(o.party||[]).length+(o.box||[]).length;if(n)out.push(num(n)+(n===1?' buddy.':' buddies.'))}return out.join(' ')}
/* look into a text without keeping it: the save in it, or why not. A little stricter than save.js: buddies at home are checked too */
export function peek(t){t=String(t||'');if(!t.trim())return{why:''};const m=/SW3D1:([A-Za-z0-9+/=\s]+):\s*END/.exec(t);if(!m)return{why:/SW3D1:/.test(t)?'The end is missing. Copy all of it.':'That is not a save'};
 try{const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/\s/g,'')),c=>c.charCodeAt(0))));if(!o||typeof o!=='object'||!Array.isArray(o.party)||!Array.isArray(o.sigils)||!o.res||typeof o.day!=='number')return{why:'That is not a save'};
  if(o.party.concat(Array.isArray(o.box)?o.box:[]).some(b=>!b||!sp(b.sp)))return{why:'That save is broken'};return{o,why:''}}catch(e){return{why:'That save is broken'}}}
export function createSaves(G,U,{tile,go,ask,layer}){const {h,root,snd}=U;root.append(Object.assign(document.createElement('style'),{textContent:CSS}));let copied=false,told=false;
 const raw=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}},saved=()=>{try{const o=JSON.parse(raw());return o&&typeof o==='object'?o:null}catch(e){return null}};
 /* on the title nothing is loaded yet, so what lies in the phone is copied as it is. Asking the running game there would copy an empty valley */
 const text=()=>{if(G.mode!=='title')return G.save.text();const s=raw();if(!s)return'';const b=new TextEncoder().encode(s);let t='';for(let i=0;i<b.length;i+=4096)t+=String.fromCharCode(...b.subarray(i,i+4096));return'SW3D1:'+btoa(t)+':END'};
 /* a card with a box of text in it. It stands at the top, so the phone's keyboard comes up under it */
 function sheet(title,p,ta,rows,esc){const e=h('div.pop.svb',{},[h('div.card',{},[h('h3',{text:title}),p?h('p',{text:p}):null,ta,...rows])]),L=layer(e,()=>esc());/* a phone pushes the page up for its keyboard and does not always put it back */ta.addEventListener('blur',()=>{try{scrollTo(0,0)}catch(x){}});return()=>{try{ta.blur()}catch(x){}L()}}
 const area=o=>{const t=document.createElement('textarea');t.spellcheck=false;for(const[k,v]of Object.entries({autocapitalize:'off',autocorrect:'off',autocomplete:'off',...o}))t.setAttribute(k,v);return t},btn=(t,f,c='')=>{const b=h('button.tile'+c,{f:1,key:t,go:f},[h('span',{text:t})]);/* the box keeps the caret and what is selected in it */b.addEventListener('mousedown',e=>e.preventDefault());return b};
 const all=t=>{try{t.focus();t.select();t.setSelectionRange(0,t.value.length)}catch(e){}};
 /* ---- copy ---- */
 function byHand(s){const ta=area({readonly:'','aria-label':'Your save'});ta.value=s;const st=h('div.sy',{text:'Hold a finger on it, then Copy.'});let shut=null;const close=()=>shut&&shut();
  shut=sheet('COPY MY SAVE','This is your whole valley. Keep it in a note, or send it to yourself.',ta,[st,h('div.rw2',{},[btn('SELECT IT ALL',()=>{all(ta);let ok=false;try{ok=document.execCommand('copy')}catch(e){}st.textContent=ok?'Copied. Now paste it somewhere safe.':'Now choose Copy.';st.classList.toggle('ok',ok)}),btn('DONE',close)])],close);ta.addEventListener('focus',()=>all(ta))}
 function oldWay(s){const t=area({readonly:''});t.value=s;t.style.cssText='position:fixed;left:0;top:0;width:2em;height:2em;opacity:0;pointer-events:none;font-size:16px;user-select:text;-webkit-user-select:text';document.body.append(t);let ok=false;all(t);try{ok=document.execCommand('copy')}catch(e){}t.remove();return ok}
 async function copy(done){let s='';try{s=text()}catch(e){console.error(e)}if(!s)return G.ui.toast('There is no save yet.',{icon:'no'});if(copied){copied=false;byHand(s);return done()}
  let ok=false;const c=navigator.clipboard;if(c&&c.writeText)try{ok=await Promise.race([c.writeText(s).then(()=>true),new Promise(r=>setTimeout(()=>r(false),1500))])}catch(e){}if(!ok)ok=oldWay(s);
  if(ok){copied=true;snd('join',{vol:.5});G.ui.toast('Copied. Keep it in a note.',{icon:'check'})}else byHand(s);done()}
 /* ---- paste ---- */
 function paste(){const ta=area({placeholder:'Hold a finger here, then Paste','aria-label':'Paste a save here'}),st=h('div.sy'),c=navigator.clipboard,can=!!(c&&c.readText);let shut=null,o=null;const close=()=>shut&&shut();
  const look=()=>{const r=peek(ta.value);o=r.o||null;st.textContent=o?sum(o):r.why?r.why+(/[.]$/.test(r.why)?'':'.'):'';st.classList.toggle('ok',!!o);st.classList.toggle('bad',!!r.why);use.classList.toggle('dis',!o)};
  const use=btn('USE THIS SAVE',async()=>{look();if(!o){snd('no');if(!ta.value.trim()){st.textContent='Paste your save in the box first.';st.classList.add('bad')}return}ta.blur();const s=ta.value,old=saved();
    if(old){const k=await ask('Replace the save on this phone?','',[{t:'Keep mine',s:sum(old)},{t:'Use the pasted one',s:sum(o),c:'#ffd23f'}]);if(k!==1)return}
    await G.ui.fade(1,.3);/* from here to go() nothing may run in between: the old valley is still in memory and would save itself over the new one */
    const no=G.save.paste(s);if(no){G.ui.fade(0,.2);if(G.save.ok===false)told=true;st.textContent=no+'.';st.classList.remove('ok');st.classList.add('bad');snd('no');return}close();copied=false;go();G.ui.fade(0,.7)},'.gold.dis'+(can?'.w':''));
  const from=btn('PASTE',async()=>{let t='';try{t=await c.readText()}catch(e){}if(t){ta.value=t;look();U.nav.focusEl(use,true)}else{st.textContent='Hold a finger in the box, then Paste.';st.classList.remove('ok','bad');ta.focus()}});
  ta.addEventListener('input',look);shut=sheet('PASTE A SAVE','',ta,[st,h('div.rw2',{},[can?from:null,btn('NEVER MIND',close),use])],close);if(!can)try{ta.focus()}catch(e){}}
 return{words,saved,
  tiles(rebuild){const has=G.mode!=='title'||G.save.has();return[tile('slip','COPY MY SAVE',copied?'Copied. Tap again to see it':'Take your valley to another phone',()=>copy(rebuild),{key:'copy',dis:!has}),tile('bag','PASTE A SAVE','Go on with one you copied',paste,{key:'paste'})]},
  /* the King's count, from the first Sigil until his dome is down */
  king(){const d=G.save.d,n=d.shown||0,N=G.story.NEED||20;if(!d.sigils.length||d.flags.dome)return null;const ok=n>=N;return h('div.kng'+(ok?'.done':''),{},[h('div.cr2',{html:CROWN}),h('span.num',{text:'The King wants '+N+' calmed: '+(ok?'you have '+n:n+' so far')}),h('div.bar',{},[h('b',{style:`transform:scaleX(${Math.min(1,n/N)});background:${ok?'#7ee787':'#ff8ab0'}`})])])},
  /* said once, whenever it first happens, but not into the middle of a fight */
  update(){if(told||G.save.ok!==false||G.mode==='talk'||G.mode==='scene'||G.battle.active||G.battle.guardian)return;told=true;G.ui.toast('Your phone will not let me save.',{icon:'no',now:1})}}}
