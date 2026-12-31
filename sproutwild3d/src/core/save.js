/* G.save.d is the one saved object. Systems keep their saved state in their own key, and listen to 'saving' to write it and 'loaded' / 'newgame' to read it. */
import {sp} from './data.js';
const KEY='sproutwild3d-v1';
const DEF=()=>({v:1,name:'WILL',quest:'wake',flags:{},sigils:[],shown:0,lost:0,res:{wood:0,stone:0,berry:2,fiber:0,ore:0,ingot:0,petal:30,heart:0},items:{tonic:2,bait:0,bomb:0,cloak:0},party:[],box:[],lead:0,sprouts:[0,0,0,0,0,0],seen:{},caught:{},notes:{},posts:{BASE:1},regions:{BASE:1},builds:[],home:{lv:1},hour:8,day:1,pos:null,set:{music:7,sfx:8,invert:0,shake:1}});
export function createSave(G){let t=0;const S={d:DEF(),has(){try{return!!localStorage.getItem(KEY)}catch(e){return false}},reset(){const set=S.d.set;S.d=DEF();S.d.set=set},
 load(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o){const d=DEF();for(const k in d)if(o[k]&&typeof d[k]==='object'&&d[k]&&!Array.isArray(d[k]))o[k]=Object.assign(d[k],o[k]);S.d=Object.assign(d,o);return true}}catch(e){}return false},
 ok:true, /* did the last write work? */
 write(){G.emit('saving',S.d);try{localStorage.setItem(KEY,JSON.stringify(S.d));return S.ok=true}catch(e){return S.ok=false}},
 /* carry a save by hand: text() is one line of plain letters, paste(t) answers '' or why not. Nothing changes unless it is a real save */
 text(){G.emit('saving',S.d);const b=new TextEncoder().encode(JSON.stringify(S.d));let s='';for(let i=0;i<b.length;i+=4096)s+=String.fromCharCode(...b.subarray(i,i+4096));return'SW3D1:'+btoa(s)+':END'},
 paste(t){let o;try{const m=/SW3D1:([A-Za-z0-9+/=\s]+):\s*END/.exec(String(t||''));if(!m)return'That is not a save';o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/\s/g,'')),c=>c.charCodeAt(0))))}catch(e){return'That save is broken'}
  if(!o||typeof o!=='object'||!Array.isArray(o.party)||!Array.isArray(o.sigils)||!o.res||typeof o.day!=='number')return'That is not a save';if(o.party.concat(Array.isArray(o.box)?o.box:[]).some(b=>!b||!sp(b.sp)))return'That save is broken';
  try{localStorage.setItem(KEY,JSON.stringify(o));S.ok=true;return''}catch(e){S.ok=false;return'Your phone will not let me save'}},
 give(k,n=1,quiet){const b=S.d.res[k]!==undefined?S.d.res:S.d.items;b[k]=(b[k]||0)+n;G.emit('gain',{k,n,quiet})},
 can(cost){return Object.keys(cost).every(k=>(S.d.res[k]??S.d.items[k]??0)>=cost[k])},pay(cost){if(!S.can(cost))return false;for(const k in cost)(S.d.res[k]!==undefined?S.d.res:S.d.items)[k]-=cost[k];G.emit('spend',cost);return true},
 tick(dt){t+=dt;if(t>20){t=0;S.write()}}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.ready&&G.mode!=='title')S.write()});return S}
