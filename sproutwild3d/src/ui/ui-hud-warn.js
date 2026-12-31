/* Warnings at the edge of the picture: a red arrow for an attack that starts where you cannot see it, a red glow on the side a hit came from,
   and a warm bloom when a buddy joins. createWarn(G,h,{el,CL,proj,avoid}) -> {update(dt,W,H,box), hit(ev), hurt} */
import {clamp} from '../core/kit.js';
export function createWarn(G,h,{el,CL,proj,avoid}){
 const edge=h('div.hedge'),glow=h('div.bloom');el.prepend(edge,glow);const A=[];
 for(let i=0;i<2;i++){const e=h('div.warn.off',{html:'<svg viewBox="0 0 60 60"><path d="M30 5 53 44 30 35 7 44Z" fill="#e8301c" stroke="#14101e" stroke-width="9" stroke-linejoin="round"/><path d="M30 5 53 44 30 35 7 44Z" fill="#ff3a22" stroke="#fff0c8" stroke-width="3.500" stroke-linejoin="round"/></svg>'});el.append(e);A.push({e,by:null,t:9,a:0,s:null})}
 const P=()=>G.player;let k=0,ko=-1;
 /* ground bearing of a point from you, seen by the camera: 0 = up the screen, + = clockwise */
 const bearing=(x,z)=>{const p=P().pos,c=P().camYaw,dx=x-p.x,dz=z-p.z,s=Math.sin(c),q=Math.cos(c);return Math.atan2(dx*q-dz*s,-(dx*s+dz*q))};
 function hidden(by,W,H){const q=proj(by.pos.x,by.pos.y+(by.height||by.model&&by.model.height||1)*.55,by.pos.z);return q.behind||q.x<6||q.x>W-6||q.y<6||q.y>H-6}
 const X={bearing,arrows:A,get hurt(){return k},
  /* the player is thrown back from the blow, so that is where it came from when nobody says */
  hit(o){const v=P().vel,n=o&&o.n||0,from=o&&o.from;let a=null;if(from&&from.x!==undefined)a=bearing(from.x,from.z);else{const s=Math.hypot(v.x,v.z);if(Math.abs(s-4-Math.min(4,n*.12))<.02)a=bearing(P().pos.x-v.x,P().pos.z-v.z)}
   if(a===null)return false;k=1;const x=Math.sin(a),y=-Math.cos(a),m=Math.max(Math.abs(x),Math.abs(y));edge.style.setProperty('--x',(50+50*x/m).toFixed(1)+'%');edge.style.setProperty('--y',(50+50*y/m).toFixed(1)+'%');return true},
  bloom(){try{glow.animate([{opacity:0},{opacity:1,offset:.18},{opacity:0}],{duration:1300,easing:'ease-out'})}catch(e){}},
  /* box: {l,t,r,b} where arrows may stand */
  update(dt,W,H,l,t,r,b){if(k>0)k=Math.max(0,k-dt*1.7);const o=k>0?(k*.95).toFixed(2):'0';if(ko!==o){ko=o;edge.style.opacity=o}
   const B=G.battle,L=B&&(B.active||B.guardian)&&B.threats||null;let n=0;A[0].by=A[1].by=null;
   if(L)for(let i=0;i<L.length;i++){const s=L[i],by=s.by;if(!s||s.done||s.safe||s.hold||s.side!=='them'||!by||!by.pos||by===A[0].by||by===A[1].by)continue;if(!hidden(by,W,H))continue;
    let j=n<2?n++:A[0].t>A[1].t?0:1;if(A[j].by&&A[j].t<=s.t)continue;A[j].by=by;A[j].t=s.t;A[j].s=s}
   for(let i=0;i<2;i++){const w=A[i];CL(w.e,'off',!w.by);if(!w.by){w.s=null;continue}const a=bearing(w.by.pos.x,w.by.pos.z);w.a=a;const dx=Math.sin(a),dy=-Math.cos(a),cx=(l+r)/2,cy=(t+b)/2,q=Math.min((r-l)/2/Math.max(1e-3,Math.abs(dx)),(b-t)/2/Math.max(1e-3,Math.abs(dy)));
    const z=avoid(cx+dx*q,cy+dy*q,26),soon=clamp(1-w.t/1.2,0,1),pu=1+.16*Math.sin(G.time*(12+14*soon))+.18*soon;w.e.style.transform='translate('+z.x.toFixed(1)+'px,'+z.y.toFixed(1)+'px) rotate('+a.toFixed(3)+'rad) scale('+pu.toFixed(2)+')'}}};
 return X}
