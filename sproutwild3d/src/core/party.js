/* Your buddies. A buddy is plain saved data: {uid,sp,lv,xp,hp,nick}. Three walk with you (party); the rest live at Sunkeep (box). */
import {sp,statsOf,xpFor,EVO} from './data.js';import {GROW_AT} from './species-grown.js';
export function createParty(G){const d=()=>G.save.d;const P={get list(){return d().party},get box(){return d().box},get lead(){return d().party[d().lead]||d().party[0]||null},
 cap:()=>3+(d().builds.some(b=>b.k==='barn')?12:0),stats:b=>statsOf(sp(b.sp),b.lv),
 /* every move it has learned so far; the four it keeps (b.mv if you chose, topped up with the newest) */
 known:b=>[...new Set(sp(b.sp).learn.filter(l=>l[0]<=b.lv).map(l=>l[1]))],
 moves(b){const k=P.known(b);if(!b.mv||!b.mv.length)return k.slice(-4);const m=b.mv.filter(id=>k.includes(id)).slice(0,4);for(let i=k.length-1;i>=0&&m.length<4;i--)if(!m.includes(k[i]))m.push(k[i]);return m},
 setMoves(b,ids){const k=P.known(b);b.mv=[...new Set(ids)].filter(id=>k.includes(id)).slice(0,4);G.emit('lead',P.lead);return P.moves(b)},

 make:(id,lv)=>({uid:Math.random().toString(36).slice(2,9),sp:id,lv,xp:0,hp:statsOf(sp(id),lv).hp}),
 add(b){d().caught[b.sp]=(d().caught[b.sp]||0)+1;d().seen[b.sp]=1;const to=d().party.length<3?'party':'box';d()[to].push(b);G.emit('joined',{buddy:b,to});return to},
 setLead(i){if(!d().party[i]||i===d().lead)return;d().lead=i;G.emit('lead',P.lead)},swap(pi,bi){const a=d().party[pi],b=d().box[bi];if(!b)return;if(a){d().party[pi]=b;d().box[bi]=a}else{d().party.push(b);d().box.splice(bi,1)}d().lead=Math.min(d().lead,d().party.length-1);G.emit('lead',P.lead)},
 healAll(){for(const b of d().party.concat(d().box))b.hp=P.stats(b).hp;G.emit('healed')},
 xp(b,n,{quiet=false}={}){const from=b.lv,had=P.moves(b);b.xp+=n;let up=0;while(b.xp>=xpFor(b.lv)&&b.lv<40){b.xp-=xpFor(b.lv);const m0=P.stats(b).hp;b.lv++;up++;b.hp+=P.stats(b).hp-m0}if(up){G.emit('levelup',{buddy:b,lv:b.lv,from,quiet});const now=P.moves(b),gone=had.filter(id=>!now.includes(id));let gi=0;for(const l of sp(b.sp).learn)if(l[0]>from&&l[0]<=b.lv)G.emit('learned',{buddy:b,move:l[1],out:now.includes(l[1])&&gi<gone.length?gone[gi++]:null,quiet});if(!quiet&&EVO[b.sp]&&b.lv>=GROW_AT)G.emit('canGrow',{buddy:b,to:EVO[b.sp]})}return up},
 grow(b){const to=EVO[b.sp];if(!to)return;const f=b.hp/P.stats(b).hp;b.sp=to;b.hp=Math.ceil(P.stats(b).hp*f);d().caught[to]=1;d().seen[to]=1;G.emit('grown',b);G.emit('lead',P.lead)}};
 return P}
