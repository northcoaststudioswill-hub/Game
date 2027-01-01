/* Who plays IT'S NOT THAT DEEP when nobody does. hand({late,off,miss,rng,kick,mash,steer,poke,aim}) -> f(S,I)
   late: seconds behind; off: metres beside; miss: share of kicks at the wrong moment; mash: presses a second instead of the rhythm; steer:false = never; aim:false = lets the sky decide */
import {STEP,DUCKS,JELLIES,EYES,MOUTH,B,path} from './rules.js';
export function hand({late=0,off=0,miss=0,rng=Math.random,kick=true,mash=0,steer=true,poke=false,aim=true,fix=null}={}){const n=Math.round(late/STEP),buf=Array.from({length:n+1},()=>[0,0,0]);let i=0,ox=0,oy=0,ot=0,at=.9,press=0,mt=0;const P={x:0,y:0},o=[0,0,0];
 return(S,I)=>{ot-=STEP;if(ot<=0){ot=.5+rng()*.9;ox=(rng()*2-1)*off;oy=(rng()*2-1)*off}
  let tx=0,ty=0;if(S.mode==='sky'){tx=aim?ox*.8:S.x;ty=aim?oy*.8:S.y}
  else{path(S.z+Math.max(1.5,S.v*.32),P);tx=P.x+ox;ty=P.y+oy;for(let k=0;k<DUCKS.length;k++){const q=DUCKS[k];if(!S.ducks[k]&&q.z>S.z+.2&&q.z<S.z+5){tx=q.x+ox*.7;ty=q.y+oy*.7;break}}
   if(off<2)for(const q of JELLIES){const dz=q.z-S.z;if(dz<-.5||dz>8)continue;const dx=tx-q.x,dy=ty-q.y,l=Math.hypot(dx,dy)||1,r=q.r+.95;if(l<r){tx=q.x+dx/l*r;ty=q.y+dy/l*r;if(l<.3){tx=q.x+(q.x>0?-r:r);ty=q.y}}}
   if(S.z>B.yawn&&S.z<B.gut){const t=poke&&!S.poke?EYES[1]:MOUTH;tx=t[0]*(poke&&!S.poke?1.25:1);ty=t[1]*(poke&&!S.poke?1.4:1)}}
  if(fix){tx=S.x+fix[0]*9;ty=S.y+fix[1]*9}
  const dx=tx-S.x,dy=ty-S.y,l=Math.hypot(dx,dy);o[0]=steer&&l>.15?dx/Math.max(l,1):0;o[1]=steer&&l>.15?dy/Math.max(l,1):0;
  let a=0;if(press>0){press-=STEP;a=1}else if(mash){mt-=STEP;if(mt<=0){mt=1/mash;press=.05}}else if(kick){if(S.mode==='sky'?S.h<9&&!S.ball:S.tau>at){press=.07;at=rng()<miss?.3+rng()*1.3:Math.max(.70,.86-late)+(rng()-.5)*.12}}
  o[2]=a;const b=buf[i];b[0]=o[0];b[1]=o[1];b[2]=o[2];i=(i+1)%(n+1);const q=n?buf[i]:b;I.x=q[0];I.y=q[1];I.a=!!q[2]}}
export const seeded=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
export function play(S,h,max=200,each){const I={x:0,y:0,a:false};while(S.mode!=='end'&&S.t<max){h(S,I);S.step(I);each&&each(S);S.ev.length=0}return S}
