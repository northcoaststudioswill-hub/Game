/* Things you can use with the ACT button. add({pos:Vector3|()=>Vector3, r, label:string|()=>string, when:()=>bool, fn, pri: metres of head start over other things})  returns a remover.
   The nearest usable one is G.interact.now; the UI shows its label; ACT calls fn.
   long:1 = it opens a talk, a choice or another view, or holds Will still. THE ONE RULE FOR GUARDIANS: what would stop their event is not offered. On a day out that is everything, so a thumb
   that slips from DODGE loses nothing; during a sign only what is long. */
import {dist2} from './kit.js';
export function createInteract(G){const L=[];const may=o=>{const v=G.guardians&&G.guardians.event;return!v||v.kind==='arrive'||v.kind==='sign'&&!o.long};const I={now:null,add(o){o.r=o.r||2.4;L.push(o);return()=>{const i=L.indexOf(o);if(i>=0)L.splice(i,1)}},
 update(){I.now=null;if(!G.playing||G.player.bonded)return;let bd=1e9;for(const o of L){if(!may(o)||o.when&&!o.when())continue;const p=typeof o.pos==='function'?o.pos():o.pos;if(!p||Math.abs((p.y||0)-G.player.pos.y)>5&&p.y!==undefined&&!o.anyY)continue;const d=dist2(p,G.player.pos);if(d<o.r&&d-(o.pri||0)<bd){bd=d-(o.pri||0);I.now=o}}
  if(I.now&&G.input.pressed('act')){const o=I.now;G.input.eat('act');G.emit('interact',o);o.fn(o)}}};return I}
