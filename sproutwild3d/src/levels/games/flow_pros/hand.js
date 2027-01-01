/* Who plays FLOW PROS when nobody does. hand({late,miss,rng,mash,hold}) -> f(S,I). late: seconds behind; miss: share of shots slept through; mash: both flippers n times a second; hold: never lets go; off: never presses */
import {STEP,PIV,PIPES,F,W} from './rules.js';
export function hand({late=0,miss=0,rng=Math.random,mash=0,hold=false,off=false}={}){const n=Math.round(late/STEP),buf=Array.from({length:n+1},()=>[0,0]);let i=0,t=0;const h=[0,0],sleep=[0,0],o=[0,0];
 return(S,I)=>{t+=STEP;I.n=false;if(off){I.l=I.r=false;return}if(hold){I.l=I.r=true;return}if(mash){const k=(t*mash)%1<.4;I.l=k;I.r=k;return}
  if(S.water>2.5){/* paddling: towards the next pipe, or up to the plug */const p=PIPES.findIndex((q,k)=>!S.pipes[k].burst),q=p<0?null:PIPES[p],tx=q?q.s*(W-.5):0,lead=S.x+S.vx*.35;for(let k=0;k<2;k++){if(h[k]>0)h[k]-=STEP}if(h[0]<=0&&h[1]<=0&&S.sub>.25&&S.push<=0&&(S.gap=(S.gap||0)-STEP)<=0){const k=tx>lead?0:1;h[k]=.10;S.gap=.32+rng()*.25+miss*.4}}
  else for(let k=0;k<2;k++){if(h[k]>0){h[k]-=STEP;continue}if(sleep[k]>0){sleep[k]-=STEP;continue}const s=k?-1:1,dx=(S.x-PIV[k][0])*s,T=.045+late,y=S.y+S.vy*T-5*T*T,x=dx+S.vx*s*T;if(S.mode==='play'&&S.vy<1&&x>.35&&x<1.95&&y<PIV[k][1]+.62-x*.30&&S.y>1){if(rng()<miss)sleep[k]=.5;else h[k]=.16}}
  o[0]=h[0]>0?1:0;o[1]=h[1]>0?1:0;const b=buf[i];b[0]=o[0];b[1]=o[1];i=(i+1)%(n+1);const q=n?buf[i]:b;I.l=!!q[0];I.r=!!q[1]}}
export const seeded=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
export function play(S,h,max=240,each){const I={l:false,r:false,n:false};while(S.mode!=='calm'&&S.t<max){h(S,I);S.step(I);each&&each(S);S.ev.length=0}return S}
