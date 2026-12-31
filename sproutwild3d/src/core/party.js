/* Your buddies. A buddy is plain saved data: {uid,sp,lv,xp,hp,nick}. Three walk with you (party); the rest live at Sunkeep (box). */
import {sp,statsOf,xpFor,EVO} from './data.js';
export function createParty(G){const d=()=>G.save.d;const P={get list(){return d().party},get box(){return d().box},get lead(){return d().party[d().lead]||d().party[0]||null},
 cap:()=>3+(d().builds.some(b=>b.k==='barn')?12:0),stats:b=>statsOf(sp(b.sp),b.lv),moves:b=>sp(b.sp).learn.filter(l=>l[0]<=b.lv).slice(-4).map(l=>l[1]),
 make:(id,lv)=>({uid:Math.random().toString(36).slice(2,9),sp:id,lv,xp:0,hp:statsOf(sp(id),lv).hp}),
 add(b){d().caught[b.sp]=(d().caught[b.sp]||0)+1;d().seen[b.sp]=1;const to=d().party.length<3?'party':'box';d()[to].push(b);G.emit('joined',{buddy:b,to});return to},
 setLead(i){if(!d().party[i]||i===d().lead)return;d().lead=i;G.emit('lead',P.lead)},swap(pi,bi){const a=d().party[pi],b=d().box[bi];if(!b)return;if(a){d().party[pi]=b;d().box[bi]=a}else{d().party.push(b);d().box.splice(bi,1)}d().lead=Math.min(d().lead,d().party.length-1);G.emit('lead',P.lead)},
 healAll(){for(const b of d().party.concat(d().box))b.hp=P.stats(b).hp;G.emit('healed')},
 xp(b,n){b.xp+=n;let up=0;while(b.xp>=xpFor(b.lv)&&b.lv<40){b.xp-=xpFor(b.lv);const m0=P.stats(b).hp;b.lv++;up++;b.hp+=P.stats(b).hp-m0}if(up){G.emit('levelup',{buddy:b,lv:b.lv});if(EVO[b.sp]&&b.lv>=16)G.emit('canGrow',{buddy:b,to:EVO[b.sp]})}return up},
 grow(b){const to=EVO[b.sp];if(!to)return;const f=b.hp/P.stats(b).hp;b.sp=to;b.hp=Math.ceil(P.stats(b).hp*f);d().caught[to]=1;d().seen[to]=1;G.emit('grown',b);G.emit('lead',P.lead)}};
 return P}
