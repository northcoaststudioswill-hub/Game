/* The hand that plays THE DISHES when nobody does. hand(kind,{rng}) -> f(S,I): good, clumsy, stranger (pulls anywhere), stubborn (only taps), up (always the same pull, straight up), off (nothing) */
import {STEP} from './rules.js';import {diff} from './pile.js';
export function hand(kind='good',{rng=Math.random}={}){const wise=kind==='good';let wait=.3,aim=null,left=0,t=0;
 return(S,I)=>{t+=STEP;I.on=I.fire=I.tap=false;I.x=I.y=0;if(kind==='off')return;const sit=S.mode==='sit',air=S.mode==='air';
  if(kind==='stubborn'){wait-=STEP;if(wait<0){I.tap=true;wait=.3+rng()*.25}return}
  if(aim){I.on=true;const k=Math.min(1,1-left/aim.T);I.x=aim.x*k;I.y=aim.y*k;left-=STEP;if(left<=0&&!(wise&&S.mode==='sit'&&S.L[S.at].kind==='spin'&&S.lift<4.2&&(aim.w=(aim.w||0)+STEP)<2.4)){I.on=false;I.fire=true;I.x=aim.x;I.y=aim.y;aim=null;wait=kind==='good'?.12:kind==='clumsy'?.35+rng()*.4:.3+rng()*.6}return}
  if(!sit&&!(air&&kind==='good'&&!S.aimed&&S.vy<2&&S.mt>.1)){return}wait-=STEP;if(wait>0&&!air)return;
  if(kind==='up'){aim={x:0,y:.95,T:.35};left=.35;return}
  if(kind==='stranger'){const u=(rng()-.5)*2.4;aim={x:Math.sin(u)*(.4+rng()*.6),y:Math.cos(u)*(.4+rng()*.6),T:.3+rng()*.4};left=aim.T;return}
  const q=S.help();if(air){/* saves itself, or takes one more rim */if(q&&S.y>S.L[S.at].y+1){aim={x:q[0],y:q[1],T:.22};left=.22}return}
  let x,y;if(q){[x,y]=q}else{const d=diff(S.a,S.next().a);x=Math.sign(d)*.62;y=.75}if(kind==='clumsy'){const e=(rng()-.5)*.7,c=Math.cos(e),s=Math.sin(e),k=.78+rng()*.3;[x,y]=[(x*c-y*s)*k,(x*s+y*c)*k]}aim={x,y,T:kind==='good'?.28:.5};left=aim.T}}
export function play(S,h,max=300,each){const I={on:false,x:0,y:0,fire:false,tap:false};while(S.mode!=='done'&&S.mode!=='top'&&S.t<max){h(S,I);S.step(I);each&&each(S);S.ev.length=0}return S}
export const seeded=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
