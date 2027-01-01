/* The hand that plays NUMBER TWO when nobody does. hand({late,miss,wrong,greedy,rng}) -> f(S,I)
   late: how close it lets things come, in seconds (.2 = toots); miss: share it does not see; wrong: share of wrong swipes; greedy: goes for the letters */
import {LANE} from './course.js';
export function hand({late=.45,spread=.1,miss=0,wrong=0,greedy=true,rng=Math.random}={}){const plan=new Map();let wait=0;
 return(S,I)=>{I.sw='';wait-=1/120;if(S.mode==='scene'||S.mode==='sit'||S.mode==='drop'||wait>0)return;const v=Math.max(S.v,6),L=S.lane;
  const danger=(l,a,b)=>S.items.find(it=>it.up&&!it.st&&!it.done&&it.kin!=='get'&&it.kin!=='show'&&it.lanes.includes(l)&&it.s-S.s>a&&it.s-S.s<b);
  if(L===3){const lt=S.items.find(i=>i.k==='letter'&&i.o.n>0&&!i.st&&i.s>S.s);if(!(lt&&lt.s-S.s<v*1.2)&&S.voidT>.5||S.voidT>1.6){I.sw='l';wait=.2}return}
  if(greedy){const lt=S.items.find(i=>i.k==='letter'&&i.o.n>0&&i.up&&!i.st&&i.s-S.s>0&&i.s-S.s<v*1.1);if(lt&&!danger(2,-1,8)){I.sw='r';wait=.17;return}
   const fl=S.items.find(i=>i.k==='letter'&&i.o.n===0&&i.up&&!i.st&&i.s-S.s>0&&i.s-S.s<v*1.2);if(fl&&L!==1){I.sw=L<1?'r':'l';wait=.17;return}
   const bn=S.items.find(i=>i.k==='bean'&&i.up&&!i.st&&i.s-S.s>0&&i.s-S.s<v*.9);if(bn&&!bn.lanes.includes(L)){const d=bn.lanes[0]>L?1:-1;if(!danger(L+d,-1,7)){I.sw=d>0?'r':'l';wait=.2;return}}}
  const it=danger(L,-.5,v*1.4);if(!it)return;let p=plan.get(it.i);if(!p){p={at:late+(rng()*2-1)*spread,no:rng()<miss,bad:rng()<wrong};plan.set(it.i,p)}
  if(it.lanes.includes(L-1)&&L===1&&0||(it.lanes.length===2&&it.kin==='tall'&&L!==1&&it.lanes.includes(1)&&!p.two)){p.two=1;p.at+=.2}
  if(p.no||(it.s-S.s-.4)/(v+(it.k==='pram'?4.5:0))>p.at)return;let k;
  if(it.kin==='low'&&(it.lanes.length===3||rng()<.5))k='u';else if(it.kin==='high')k='d';else{const ok=l=>l>=0&&l<=2&&!it.lanes.includes(l)&&!danger(l,-1.2,v*.9);k=ok(L-1)&&(!ok(L+1)||rng()<.5)?'l':ok(L+1)?'r':L===0?'r':L===2?'l':it.lanes.includes(L-1)?'r':'l'}
  if(p.bad){k='lrud'[rng()*4|0];p.bad=false}if(S.y>0&&k==='u')return;I.sw=k;wait=.16}}
export const seeded=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
/* hands for tests: nobody, only up, only right, a monkey */
export const odd={off:()=>()=>{},up:()=>{let n=0;return(S,I)=>{I.sw=++n%60?'':'u'}},right:()=>{let n=0;return(S,I)=>{I.sw=++n%55?'':'r'}},monkey:rng=>{let n=0;return(S,I)=>{I.sw=++n%50?'':'lrud'[rng()*4|0]}}};
export function play(S,h,max=200){const I={sw:''};while(S.mode!=='done'&&S.t<max){h(S,I);S.step(I);S.ev.length=0}return S}
