/* The valley, drawn from the height functions once, a few rows a frame, then kept. On its day out a Guardian's Sigil lies on it, where that Guardian is. */
import {REGIONS,ROADS,RIVER,heightAt,waterAt,roadDist} from '../core/height.js';import {sigil} from './ui-art.js';
export const SPAN=440,N=320;/* the map covers -SPAN..SPAN metres */
export const toMap=v=>(v+SPAN)/(2*SPAN)*100;
const PAL={BASE:[126,192,86],MEADOW:[122,200,84],TOWN:[148,196,98],SQUIRE:[78,146,84],HOLLOW:[92,134,72],WASTES:[214,140,82],SHORE:[232,214,150],GLOOM:[122,104,160],PEAK:[176,190,206]};
export function createMap(){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N),D=im.data,H=new Float32Array(N+1);let row=0,prev=new Float32Array(N+1),done=false;
 const step=2*SPAN/N;
 function line(j){const z=-SPAN+(j+.5)*step;for(let i=0;i<=N;i++)H[i]=heightAt(-SPAN+(i+.5)*step,z);if(j===0)prev.set(H);
  for(let i=0;i<N;i++){const x=-SPAN+(i+.5)*step,y=H[i],k=(j*N+i)*4;let r=0,G=0,b=0,w=0;const wl=waterAt(x,z);
   if(wl!==null){const d=Math.min(1,(wl-y)/7);r=96-46*d;G=176-66*d;b=222-42*d;if(d<.12){r=214;G=236;b=240}}
   else{for(const q of REGIONS){const d=Math.hypot(x-q.x,z-q.z)/q.r,e=1/(.01+d*d*d*d*d*d),p=PAL[q.id];w+=e;r+=p[0]*e;G+=p[1]*e;b+=p[2]*e}r/=w;G/=w;b/=w;
    let s=1+((H[i+1]-y)*-.05+(prev[i]-y)*.05);s=Math.max(.66,Math.min(1.24,s));const lv=Math.floor(y/11);if(lv!==Math.floor(H[i+1]/11)||lv!==Math.floor(prev[i]/11))s*=.84;if(y>78){r=G=b=246}
    if(roadDist(x,z)<4.2){r=246;G=224;b=164;s=Math.max(.95,s)}r*=s;G*=s;b*=s}
   D[k]=r;D[k+1]=G;D[k+2]=b;D[k+3]=255}
  prev.set(H)}
 const tick=(ms=2)=>{if(done)return;const t=performance.now();while(row<N&&performance.now()-t<ms)line(row++);if(row>=N){g.putImageData(im,0,0);done=true}};
 return{tick,get done(){return done},canvas(){while(!done)tick(1e9);const k=document.createElement('canvas');k.width=k.height=N;k.getContext('2d').drawImage(c,0,0);Promise.resolve().then(()=>out(k));return k}}}
/* a big one you have seen: its own face in a ring of its colour, and its name in the key. m: {sp,x,z,color} */
const col=c=>typeof c==='number'?'#'+c.toString(16).padStart(6,'0'):c||'#ffd23f';
export function bigPin(U,m){const e=U.h('div.mbig',{style:`left:${Math.max(4,Math.min(96,toMap(m.x))).toFixed(2)}%;top:${Math.max(4,Math.min(96,toMap(m.z))).toFixed(2)}%;--c:${col(m.color)}`},[U.photos.pic(m.sp,108)]);e.setAttribute('aria-label',m.sp);return e}
export const bigKey=(U,m)=>U.h('span.mbk',{style:'--c:'+col(m.color)},[U.photos.pic(m.sp,64),U.h('i',{text:m.sp})]);
/* the page is built round the drawing, so the Sigil goes on last, once all of it stands */
function out(k){const q=window.G&&G.guardians&&G.guardians.spot&&G.guardians.spot(),box=k.parentNode;if(!q||!box)return;const e=document.createElement('div');e.className='pin gday';e.style.cssText='left:'+toMap(q.x).toFixed(2)+'%;top:'+toMap(q.z).toFixed(2)+'%;pointer-events:none;z-index:2;background:radial-gradient(circle,rgba(255,243,176,.95) 30%,rgba(255,210,63,.55) 58%,rgba(255,210,63,0) 72%)';e.innerHTML=sigil(q.c);box.append(e);try{e.animate([{transform:'scale(.92)'},{transform:'scale(1.12)'}],{duration:800,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})}catch(x){}}
