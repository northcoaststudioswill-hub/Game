/* The hand that plays TWO HILLS when nobody does: the test that it can be finished, the picture behind the title, the clumsy player, the buddy sent alone.
   hand({late,off,miss,rng,press,know}) -> f(S,I). late: seconds behind; off: how far it aims beside; miss: share of slams forgotten; know: false = drifts about, slams when it likes */
import {STEP,HILL} from './g3-rules.js';
export function hand({late=0,off=0,miss=0,rng=Math.random,know=true,press=true,semi=false}={}){const n=Math.round(late/STEP),buf=Array.from({length:n+1},()=>[0,0,0]);let i=0,plan=null,fl=-1,old=0;
 const o=[0,0,0];return(S,I)=>{
  if(S.mode==='touch'||S.mode==='walk'||!plan){if(S.slams+S.plain*1000+S.wet!==fl||!plan||(old+=STEP)>1.6){old=0;fl=S.slams+S.plain*1000+S.wet;
     const s=S.last==='L'?1:S.last==='R'?-1:S.x<0?1:-1;plan={x:s*HILL.x*.72+(rng()*2-1)*off,z:(rng()*2-1)*(1.2+off*.6),no:rng()<miss,at:.22+rng()*.2};if(!know){plan.x=(rng()*2-1)*9;plan.z=(rng()*2-1)*6;plan.at=.2+rng()}}
  }
  let tx=plan.x,tz=plan.z;if(know&&S.opened&&S.open>.6){tx=(plan.x-Math.sign(plan.x)*HILL.x*.72)*.5;tz=-1.1+plan.z*.4}
  const dx=tx-S.x,dz=tz-S.z,l=Math.hypot(dx,dz);o[0]=l>.35?dx/Math.max(l,1.2):0;o[1]=l>.35?-dz/Math.max(l,1.2):0;
  o[2]=press&&S.mode==='air'&&!plan.no&&S.air>plan.at&&(know?l<2.4:true)&&S.y>S.level()+1?1:0;
  const b=buf[i];b[0]=o[0];b[1]=o[1];b[2]=o[2];i=(i+1)%(n+1);const q=n?buf[i]:b;I.x=q[0];I.y=q[1];I.a=!!q[2]}}
export const seeded=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
export function play(S,h,max=120,each){const I={x:0,y:0,a:false};while(S.mode!=='done'&&S.t<max){h(S,I);S.step(I);each&&each(S);S.ev.length=0}return S}
