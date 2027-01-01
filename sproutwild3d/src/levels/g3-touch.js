/* TWO HILLS, the hands. Two thumbs: left half a stick under the thumb, right half all button. One thumb: drag anywhere steers, let go in the air and it slams, a tap is the button.
   createTouch(G,{onQuit}) -> {x,y,q (presses waiting),rel (let go: only counts in the air),device,update(),buzz(),dispose()}. Pad: stick or cross, A, START unplugs. Keys: WASD or arrows, Space. */
const CSS=`.th{position:fixed;inset:0;z-index:41;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overflow:hidden}
.th button{position:absolute;top:calc(6px + env(safe-area-inset-top));right:calc(6px + env(safe-area-inset-right));width:48px;height:48px;border:0;background:none;padding:12px;opacity:.75}
.th i{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .15s}.th .a{width:104px;height:104px;margin:-52px;border:3px solid #fff;background:rgba(255,255,255,.10)}.th .b{width:44px;height:44px;margin:-22px;background:#fff}
.th .ln{position:absolute;bottom:calc(17% + env(safe-area-inset-bottom));width:120px;text-align:center;pointer-events:none;opacity:0;transition:opacity .2s;font-family:ui-rounded,"SF Pro Rounded","Avenir Next",system-ui,sans-serif;color:#fff;font-weight:900;font-size:24px;line-height:1.15;text-shadow:0 2px 0 #14506e,0 0 8px #14506e}.th .ln.on{opacity:1}.th .ln small{display:block;font-size:16px;font-weight:700}
.th .mvh{left:calc(25% - 60px)}.th .sl{left:calc(75% - 60px)}.th .ln u{display:block;position:relative;width:104px;height:104px;margin:0 auto 6px;border-radius:50%;border:3px solid #fff;background:rgba(20,80,110,.35)}.th .ln u:after{content:"";position:absolute;left:27px;top:27px;width:44px;height:44px;border-radius:50%;background:#fff}
.th .mvh.on u:after{animation:thm 1.1s ease-in-out infinite}.th .sl u{width:84px;height:84px;background:#fff04a;border-color:#14506e}.th .sl u:after{display:none}.th .sl.on u{animation:ths .32s ease-in-out infinite alternate}
@keyframes thm{0%,20%{transform:none}60%,90%{transform:translateX(calc(var(--d)*44px))}100%{transform:none}}@keyframes ths{to{transform:scale(.84)}}@media (orientation:landscape){.th .ln{bottom:8%}}`;
const el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;if(p)p.append(e);return e};
export function createTouch(G,{onQuit}={}){const st=el('style');st.textContent=CSS;document.head.append(st);const root=el('div','th');document.body.append(root);const A=el('i','a',root),B=el('i','b',root),out=el('button','',root);out.setAttribute('aria-label','Unplug');
 out.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" style="filter:drop-shadow(0 1px 1px #0457)"><path d="M5 5l14 14M19 5L5 19"/></svg>';
 const H={x:0,y:0,q:0,rel:0,two:false,device:'touch',any:false,root},T=new Map(),keys=new Set(),now=()=>performance.now();let sx=0,sy=0,padA=false,stick=null;
 if(!G.phone){let p=false;try{p=[...(navigator.getGamepads?navigator.getGamepads():[])].some(q=>q&&q.connected)}catch(e){}H.device=p?'pad':'keys'}
 /* one word for somebody who has not found it out: teach('move',-1|1), teach('slam'), teach(null) */
 const mv=el('div','ln mvh',root),sl=el('div','ln sl',root),say={touch:['drag','tap'],mouse:['drag','click'],pad:['stick','A'],keys:['arrow keys','Space']};let tk=null;for(const[e,w]of[[mv,'MOVE'],[sl,'SLAM']]){el('u','',e);e.append(w);el('small','',e)}
 H.teach=(k,d)=>{if(k===tk)return;tk=k;mv.classList.toggle('on',k==='move');sl.classList.toggle('on',k==='slam');if(k==='move')mv.style.setProperty('--d',d);if(k)(k==='move'?mv:sl).lastChild.textContent=say[H.device][k==='move'?0:1]};
 const show=p=>{const o=p?1:0;A.style.opacity=o*.35;B.style.opacity=o*.55;if(p){A.style.transform=`translate(${p.x}px,${p.y}px)`;B.style.transform=`translate(${p.x+sx*46}px,${p.y+sy*46}px)`}};
 const press=()=>{H.q=Math.min(2,H.q+1);H.any=true};
 const down=e=>{if(out.contains(e.target))return;e.preventDefault();e.stopPropagation();H.device=e.pointerType==='mouse'?'mouse':'touch';H.any=true;const p={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:now(),live:false,done:false};
  /* the second finger is always the button; so is the right half, once you have shown that you have two thumbs */
  if(stick&&T.has(stick)){H.two=true;p.done=true;p.btn=true;press()}else if(H.two&&e.clientX>innerWidth*.5){p.done=true;p.btn=true;press()}else if(e.clientX<=innerWidth*.5)stick=e.pointerId;
  T.set(e.pointerId,p);try{root.setPointerCapture(e.pointerId)}catch(x){}};
 const move=e=>{const p=T.get(e.pointerId);if(!p||p.btn)return;let dx=e.clientX-p.x,dy=e.clientY-p.y,l=Math.hypot(dx,dy);if(!p.live&&l<8)return;if(p.done)return;p.live=true;stick=e.pointerId;const R=46;if(l>62){const k=(l-62)/l;p.x+=dx*k;p.y+=dy*k;dx-=dx*k;dy-=dy*k;l=62}const k=l<7?0:Math.min(1,(l-7)/34)/l;sx=dx*k;sy=dy*k;show(p)};
 const up=e=>{const p=T.get(e.pointerId);if(!p)return;T.delete(e.pointerId);if(p.btn)return;if(stick===e.pointerId){stick=null;sx=sy=0;show(null)}if(!p.live&&!p.done)press();else if(p.live&&!H.two)H.rel=1};
 const L=[],on=(t,n,f,o)=>{t.addEventListener(n,f,o);L.push([t,n,f,o])};on(root,'pointerdown',down,{passive:false});on(root,'pointermove',move);on(root,'pointerup',up);on(root,'pointercancel',e=>{const p=T.get(e.pointerId);if(p){p.done=true;p.live=false;up(e)}});on(root,'contextmenu',e=>e.preventDefault());on(root,'touchstart',e=>{if(!out.contains(e.target))e.preventDefault()},{passive:false});
 on(out,'click',()=>onQuit&&onQuit());on(window,'blur',()=>{T.clear();keys.clear();stick=null;sx=sy=0;show(null)});
 on(window,'keydown',e=>{if(e.metaKey||e.ctrlKey)return;e.stopImmediatePropagation();if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.repeat)return;H.device='keys';H.any=true;if(e.code==='Escape'){onQuit&&onQuit();return}keys.add(e.code);if(/^(Space|Enter|KeyE)$/.test(e.code))press()},true);on(window,'keyup',e=>{keys.delete(e.code)},true);
 const K=(a,b)=>keys.has(a)||keys.has(b)?1:0;
 H.update=()=>{
  /* a finger that rests on the glass without moving is a press as well, only a little later */
  for(const p of T.values())if(!p.live&&!p.done&&now()-p.t>140){if(H.two||p.x0>innerWidth*.5){p.done=true;p.btn=true;press()}}
  let x=sx,y=-sy;const kx=K('KeyD','ArrowRight')-K('KeyA','ArrowLeft'),ky=K('KeyW','ArrowUp')-K('KeyS','ArrowDown');if(kx||ky){x=kx;y=ky}
  let a=false;for(const p of navigator.getGamepads?navigator.getGamepads():[]){if(!p||!p.connected)continue;const b=i=>!!(p.buttons[i]&&p.buttons[i].pressed);let gx=(p.axes[0]||0),gy=-(p.axes[1]||0);if(Math.hypot(gx,gy)<.22)gx=gy=0;gx+=b(15)-b(14);gy+=b(12)-b(13);if(gx||gy){x=gx;y=gy;H.device='pad';H.any=true}if(b(0)||b(2)||b(7))a=true;if(b(9)&&!H.bWas)onQuit&&onQuit();H.bWas=b(9)}
  if(a&&!padA){H.device='pad';press()}padA=a;const l=Math.hypot(x,y);H.x=l>1?x/l:x;H.y=l>1?y/l:y};
 H.buzz=n=>{if(H.device==='touch')try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
 H.dispose=()=>{for(const[t,n,f,o]of L)t.removeEventListener(n,f,o);root.remove();st.remove()};return H}
