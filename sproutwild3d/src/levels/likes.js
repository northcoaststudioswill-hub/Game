/* WHO LIKES WHAT. Every kind of buddy has a little game it jumps on the desk for, and one it walks away from. No numbers and no list anywhere: it is only ever seen in how it behaves.
   mood(sp,id) -> 2 loves it (jumps up) | 1 will do | 0 rather not (turns round and walks off; it still goes in if nobody else can).   sorted(list,id) -> the same species, keenest first
   Out of what it can do (BOND), what it is made of (type 0 EMBER 1 PEB 2 DEW 3 ZIP 4 LEAF 5 LUCKY) and how it is (temper). Of the games it may play the best is loved, the worst is not: everybody has both */
import {sp} from '../core/data.js';
/* [may play: these words (the same as each game's who()), for it, against it] */
const RULE={untitled_1:['GLIDE DASH','GLIDE curious ZIP','timid PEB LEAF'],two_hills:['','calm big PEB','GLOW EMBER fierce'],number_two:['DASH EMBER','DASH EMBER fierce','calm DEW'],the_dishes:['CLIMB DEW','DEW CLIMB calm','EMBER fierce LEAF'],
 planning_permission:['SMASH PEB','SMASH big fierce','timid curious'],not_deep:['SWIM GLOW','SWIM DEW calm','EMBER GLOW ZIP'],not_my_lawn:['DIG LEAF','DIG LEAF timid','PEB big'],flow_pros:['GLOW LUCKY','LUCKY GLOW curious','calm big']},TYPE=['EMBER','PEB','DEW','ZIP','LEAF','LUCKY'],memo={};
function table(id){const s=sp(id),T={};if(!s)return T;const is=new Set([s.bond,s.temper,...(s.t||[]).map(t=>TYPE[t]),s.h>1.55?'big':'']),n=q=>q.split(' ').reduce((k,w)=>k+(w&&is.has(w)?1:0),0),L=Object.keys(RULE).filter(g=>!RULE[g][0]||n(RULE[g][0])).map((g,i)=>[g,n(RULE[g][1])-n(RULE[g][2])+(RULE[g][0]?0:.8)+i*.01]).sort((a,b)=>b[1]-a[1]);
 L.forEach((q,i)=>{T[q[0]]=i===0||q[1]>=2?2:i===L.length-1||q[1]<-.9?0:1});return T}
export const mood=(id,game)=>{const t=memo[id]||(memo[id]=table(id));return t[game]??1};
export const sorted=(list,game)=>list.map((s,i)=>[s,i,mood(s,game)]).sort((a,b)=>b[2]-a[2]||a[1]-b[1]).map(q=>q[0]);
