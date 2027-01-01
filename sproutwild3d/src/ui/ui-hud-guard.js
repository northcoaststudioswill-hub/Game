/* The Guardians' share of the HUD: one small line under the compass while an event runs (its Sigil, what to do, how far along), its Sigil at the edge of the picture when it
   is out of sight, and its Sigil on the compass on its day out. createGuard(G,U,{...}) -> {on, update(dt,W,H,sa), compass(ctx,...), key(), rects}
   on: a day out is running, so the goal keeps quiet. sign: the land shows its Guardian, so the goal and the big place names wait. Everything is read from G.guardians. */
import {sigil} from './ui-art.js';
const CSS=`.gev{position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--st) + 36px);display:flex;align-items:center;gap:8px;max-width:min(400px,calc(100% - 28px));width:max-content;background:rgba(16,24,32,.78);border:2px solid var(--ink);border-radius:13px;padding:5px 13px 5px 8px;font-size:14.5px;font-weight:800;line-height:1.18;animation:pill .3s cubic-bezier(.2,1.4,.5,1);box-shadow:inset 0 0 0 1.5px var(--c)}
.gev .s svg{width:22px;height:26px}.gev .p{display:flex;gap:4px;margin-top:4px}.gev .p:empty{display:none}.gev .p i{width:12px;height:12px;border-radius:3px;transform:rotate(45deg) scale(.8);background:rgba(255,255,255,.16);border:1.5px solid var(--ink);box-shadow:0 0 0 1px rgba(255,255,255,.35)}.gev .p i.f{background:var(--gold);box-shadow:0 0 0 1px #fff6c8;animation:gpip .35s cubic-bezier(.2,2,.4,1)}@keyframes gpip{from{transform:rotate(45deg) scale(1.9)}}
.gev .n{font-size:19px;font-weight:900;color:var(--gold);white-space:nowrap}.gev .n small{font-size:12px;color:var(--dim);font-weight:800}
.gmk{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}.gmk svg{position:absolute}.gmk .g svg{left:-13px;top:-16px;width:26px;height:32px;filter:drop-shadow(0 2px 0 rgba(20,16,30,.7))}.gmk .a svg{left:-27px;top:-27px;width:54px;height:54px}
@media (max-width:699px) and (orientation:portrait){.gev{top:calc(var(--st) + 94px)}}
@media (max-width:899px) and (orientation:landscape){.gev{top:calc(var(--st) + 34px);max-width:min(330px,42vw);font-size:13px;padding:4px 11px 4px 7px}.gev .p{margin-top:3px}.gev .p i{width:10px;height:10px}}`;
export function createGuard(G,U,{el,CL,T,HT,ST,XY,proj,avoid}){const {h}=U;el.append(Object.assign(document.createElement('style'),{textContent:CSS}));
 const s=h('div.s'),tx=h('div'),pi=h('div.p'),n=h('div.n.num'),box=h('div.gev.off',{},[s,h('div',{},[tx,pi]),n]),mg=h('div.g'),ma=h('div.a',{html:'<svg viewBox="0 0 54 54"><path d="M53 27 41 18v18Z" fill="#fff3b0" stroke="#14101e" stroke-width="2.500" stroke-linejoin="round"/></svg>'}),mk=h('div.gmk.off',{},[ma,mg]);el.append(box,mk);
 let col='',pn=-1;const ims={},A=()=>G.guardians,img=c=>{if(!ims[c]){const i=ims[c]=new Image();i.src='data:image/svg+xml;utf8,'+encodeURIComponent(sigil(c).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="40" height="48"'))}return ims[c]};
 const now=()=>{const a=A();return a&&a.event&&a.event.kind!=='arrive'?a.event:null};
 const X={box,mk,
  /* a day out has the picture: no goal, no other mark */
  get on(){const v=now();return!!v&&v.kind==='day'},get sign(){const v=now();return!!v&&v.kind==='sign'},get moves(){const v=now();return!!(v&&v.moves)},
  key(){const q=A()&&A().spot&&A().spot();return q?'g'+q.sp+(q.x/2|0)+','+(q.z/2|0)+(img(q.c).complete?1:0):''},
  compass(g,cw,sc,hd,p,wrap){const q=A()&&A().spot&&A().spot();if(!q)return;const dx=q.x-p.x,dz=q.z-p.z;if(Math.hypot(dx,dz)<5)return;let a=wrap(Math.atan2(dx,-dz)-hd);a=Math.max(-1.24,Math.min(1.24,a));const i=img(q.c),x=cw/2+a*sc;if(i.complete&&i.width)g.drawImage(i,x-10,3,20,24)},
  update(W,H,sa,touch){const v=now(),a=A()&&A().after,t=v?v.sayT>0?v.say:v.hint:a?a.text:'',c=v?v.c:a?a.c:'',m=v&&v.kind==='day'?v.max:0,on=!!(t||m);CL(box,'off',!on);if(on){if(c!==col){col=c;HT(s,sigil(c));ST(box,'--c',c)}T(tx,t);
    /* up to eight are drawn as lights, more than that as a number */
    const k=m>0&&m<=8?m:0;if(pn!==k){pn=k;pi.replaceChildren(...Array.from({length:k},()=>h('i')))}for(let i=0;i<k;i++)CL(pi.children[i],'f',i<v.score);CL(n,'off',!(m>8));if(m>8){const q=v.score+'<small> of '+m+'</small>';HT(n,q)}}
   const b=v&&v.kind==='day'&&v.e.K.body;if(!b){CL(mk,'off',1);return}const p=b.pos,q=proj(p.x,p.y+b.h*.6-b.sink,p.z),top=sa[0]+(W<H?150:78),bot=H-sa[2]-(touch?W<H?330:120:120),l=sa[3]+34,r=W-sa[1]-34-(touch&&W>H?150:0),away=q.behind||q.x<0||q.x>W||q.y<0||q.y>H;CL(mk,'off',!away);if(!away)return;HT(mg,sigil(v.c));
   let dx=q.x-W/2,dy=q.y-H/2;if(q.behind){dx=-dx;dy=Math.abs(dy)+80}const cx=(l+r)/2,cy=(top+bot)/2,f=Math.min(Math.abs(((dx>0?r:l)-cx)/(dx||1e-3)),Math.abs(((dy>0?bot:top)-cy)/(dy||1e-3))),z=avoid(Math.max(l,Math.min(r,cx+dx*f)),Math.max(top,Math.min(bot,cy+dy*f)),26);XY(mk,z.x,z.y);ma.style.transform='rotate('+Math.atan2(dy,dx).toFixed(2)+'rad)'}};
 return X}
