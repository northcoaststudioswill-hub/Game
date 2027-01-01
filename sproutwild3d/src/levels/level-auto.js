/* Who plays when nobody does: the hand that lays the crumbs, tests the course, helps one thumb, and is the buddy you send alone.
   A route is a list of [from,to,what]: between those metres JUMP is held, or the ability is pressed. Over a loose end it needs no route: run to the
   end of the line there is, jump, fly as far as it goes. */
import {STEP} from './level-feel.js';import {createSim} from './level-sim.js';
/* bot(route,{late,early,miss,rng}) -> f(S,out): fills out.x, out.jump, out.act. late: seconds behind; early, miss: share of the presses gone wrong */
export function bot(route,{late=0,off=0,miss=0,rng=Math.random,x=1}={}){
 const n=Math.round(late/STEP),past=new Float32Array(Math.max(1,n));let i=0,stuck=0,esc=0,cr=0,plan=null,fly=false,edge=.7,no2=false,wall=0,dive=0;
 const roll=()=>{plan=route.map(([a,b,w])=>{const o=(rng()*2-1)*off;return[a+o,b+o*.5,w,rng()<miss]});edge=.7+(rng()*2-1)*off*.7;no2=rng()<miss};roll();
 return(S,out)=>{if(S.crashes+S.yanks!==cr){cr=S.crashes+S.yanks;roll();past.fill(S.x)}
  let px=S.x;if(n){px=past[i];past[i]=S.x;i=(i+1)%n;if(S.t<late)px=-99}
  out.x=x;out.jump=out.act=false;if(S.mode!=='run'){fly=false;return}
  const c=S.cab;
  if(c&&px>=c.x-1.6){const e=S.lineEnd(c)-edge;const low=S.kind==='DASH'&&S.solids.some(s=>s.hang&&!s.off&&s.a>e&&s.a<e+16);if(S.on){dive=0;fly=!no2&&px>e;if(low)out.act=px>e+.3;else out.jump=fly}else if(fly){out.jump=!low;
    /* a glider falls first and flies then: that is twice as far */
    if(S.kind==='GLIDE'&&!late&&S.vy<=0&&!dive&&!(px>c.to-5))dive=1;if(dive===1){if(S.y<c.y+.2&&S.vy<-9||px>c.to-4)dive=2;else out.jump=false}
    if(S.kind==='DASH'&&S.vy<-2)out.act=true}}
  else{fly=false;for(const[a,b,w,no]of plan)if(!no&&px>=a&&px<b)out[w==='act'?'act':'jump']=true}
  /* a window in the way: fold, fall, open */
  if(S.kind==='GLIDE'&&!S.on&&S.vy<3)for(const s of S.solids)if(s.hang&&!s.off&&px>s.a-5.2&&px<s.a+.2&&S.y+S.F.h>s.b-.25)out.jump=false;
  /* pushed against a wall: jump, as anybody would. Against a red one: CHARGE, and if you have none, again from further back */
  if(S.on&&Math.abs(S.vx)<.2)stuck+=STEP;else stuck=0;if(stuck>.12+late){wall++;esc=.45;stuck=0}
  if(esc>0){esc-=STEP;out.jump=esc<.43&&!(S.on&&esc<.3);if(wall%2)out.act=true}}}
export function play(S,hand,max=120){const I={x:0,jump:false,act:false};while(S.mode!=='done'&&S.t<max){hand(S,I);S.step(I);}return S}
/* crumbs lie exactly on the line of a good run: play it once, look where it passed */
export function layCrumbs(W,kind,tune){const w=Object.assign({},W,{crumbs:[]}),S=createSim(w,{kind,tune}),hand=bot(W.route[kind][tune]||W.route[kind]),I={x:0,jump:false,act:false},want=W.crumbsAt[kind]||W.crumbsAt.all,out=[];let k=0;
 while(S.mode!=='done'&&S.t<90&&k<want.length){hand(S,I);S.step(I);while(k<want.length&&S.x>=want[k]){out.push([want[k],S.y+.5]);k++}}return out}
