/* The hand that plays PLANNING PERMISSION when nobody does. hand(kind,{rng}) -> f(S,I): good, clumsy, stranger (drags about, lets go), stubborn (only taps), holder (never lets go), off (nothing) */
import {STEP} from './rules.js';
export const seeded=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
export function hand(kind='good',{rng=Math.random}={}){let late=kind==='clumsy'?30:kind==='good'?10:0,buf=[],t=0,wait=.3,dir=rng()*6.28,hold=0,tgt=null,off=[0,0],L={x:0,z:0,r:0,mag:null},rel=0;
 return(S,I)=>{t+=STEP;let x=0,y=0,a=false;
  if(kind==='stubborn'){wait-=STEP;if(wait<0){a=true;wait=.35+rng()*.3}}
  else if(kind==='holder'){x=Math.cos(1.1);y=Math.sin(1.1)}
  else if(kind==='stranger'){hold-=STEP;if(hold<0){if(rel<=0){rel=.25+rng()*.5;a=true}else{rel-=STEP;if(rel<=0){hold=.4+rng()*2;dir+=(rng()-.5)*3.2;if(Math.hypot(S.x,S.z)>19)dir=Math.atan2(S.z,-S.x)+(rng()-.5)}}}else{x=Math.cos(dir);y=Math.sin(dir)}}
  else if(kind!=='off'){const cl=kind==='clumsy';if(S.mode==='walk'||S.mode==='up'||S.mode==='flat'||S.mode==='roll'||S.mode==='air'&&S.big){
     if(!tgt||(tgt.type!=='office'&&!tgt.up)||S.open){const o=S.goal();if(o!==tgt){tgt=o;off=[(rng()*2-1)*(cl?1.9:.4),(rng()*2-1)*(cl?1.9:.4)]}}
     if(tgt){const dx=tgt.x+off[0]-S.x,dz=tgt.z+off[1]-S.z,l=Math.hypot(dx,dz)||1,jit=cl?.35*Math.sin(t*2.3):0,c=Math.cos(jit),s=Math.sin(jit);x=(dx*c-dz*s)/l;y=-(dx*s+dz*c)/l;
      /* round the office */if(S.mode==='walk'&&tgt.type!=='office'){const d=Math.hypot(S.x,S.z);if(d<7&&(S.x*x-S.z*y)<0){const k=S.x*-y*0+1,sx=S.z*x+S.x*y>0?1:-1;x+=-S.z/d*sx*-1.1;y+=-S.x/d*sx*1.1*-1}}
      if(S.mode==='walk'){S.lead(L);if(Math.hypot(L.x-tgt.x-off[0],L.z-tgt.z-off[1])<(tgt.type==='office'?4:1.3)||L.mag===tgt&&Math.hypot(L.x-tgt.x,L.z-tgt.z)<1.4||l<1.5){a=true;if(cl&&rng()<.15)off=[(rng()*2-1)*2,(rng()*2-1)*2]}}}}}
  buf.push([x,y,a]);const q=buf.length>late?buf.shift():[0,0,false];I.x=q[0];I.y=q[1];I.a=q[2]}}
export function play(S,h,max=240,each){const I={x:0,y:0,a:false};while(S.mode!=='done'&&S.mode!=='end'&&S.t<max){h(S,I);S.step(I);each&&each(S);S.ev.length=0}return S}
