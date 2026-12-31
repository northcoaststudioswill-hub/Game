/* The hands of a level: touch, keys, pad. Nothing drawn for the left thumb, the whole right half is JUMP, one round button for a charge.
   createHands(G,{onQuit}) -> {x,jump,act,device,left,tap(),show(kind),update(),dispose()} */
const CSS=`.lvl{position:fixed;inset:0;z-index:40;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:ui-rounded,"SF Pro Rounded","Avenir Next",system-ui,sans-serif;color:#fff3d0;overflow:hidden}
.lvl *{box-sizing:border-box;margin:0}.lvl .ab{position:absolute;right:calc(26px + env(safe-area-inset-right));bottom:calc(138px + env(safe-area-inset-bottom));width:76px;height:76px;border-radius:50%;border:3px solid #14101e;background:#ff9a3c;color:#14101e;font-weight:900;font-size:15px;display:grid;place-items:center;pointer-events:none;box-shadow:0 4px 0 #14101e;transition:opacity .12s,transform .08s}
.lvl .ab.wait{opacity:.34}.lvl .ab.dn{transform:translateY(3px) scale(.95);box-shadow:0 1px 0 #14101e}.lvl .off{display:none}
.lvl .out{position:absolute;top:calc(6px + env(safe-area-inset-top));right:calc(6px + env(safe-area-inset-right));width:48px;height:48px;border:0;background:none;padding:12px;opacity:.7}.lvl .out *{pointer-events:none}
.lvl .ln{position:absolute;height:4px;width:46px;border-radius:3px;background:#fff3d0;opacity:0;pointer-events:none;transition:opacity .2s}
.lvl .end{position:absolute;left:0;right:0;top:12%;text-align:center;font-weight:900;font-size:26px;line-height:1.25;pointer-events:none;text-shadow:0 2px 0 #14101e,0 0 6px #14101e;opacity:0;transition:opacity .25s}.lvl .end.on{opacity:1}.lvl .end small{display:block;font-size:15px;font-weight:700;opacity:.85;padding:0 20px}
.lvl .end div{font-size:min(26px,6.1vw);padding:0 12px}.lvl .end b{display:block;font-size:44px;line-height:1.15;color:#ffd257}.lvl .end svg{display:block;margin:6px auto 2px;width:min(88vw,460px);height:auto;overflow:visible}.lvl .end path{fill:none;stroke-width:4;stroke-linejoin:round;stroke-linecap:round;stroke:#ff9a3c}.lvl .end path.old{stroke:#cfc6ff;opacity:.35;stroke-width:3}
.lvl .end path.go{animation:lvlgo 1s cubic-bezier(.3,0,.4,1) both}@keyframes lvlgo{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.lvl .end ul{list-style:none;width:fit-content;max-width:94vw;background:rgba(24,18,58,.72);border-radius:14px;padding:5px 16px;margin:8px auto 0;font-size:16px;line-height:1.6}.lvl .end li{opacity:.75}.lvl .end li.ok{opacity:1;color:#b4f56e}.lvl .end li i{display:inline-block;width:14px;height:14px;border:2.5px solid currentColor;border-radius:4px;margin-right:9px;vertical-align:-2px}.lvl .end li.ok i{background:currentColor}
.lvl .end em{display:inline-block;margin-top:12px;font-style:normal;font-size:19px;background:#ff9a3c;color:#14101e;text-shadow:none;border:3px solid #14101e;border-radius:14px;padding:8px 22px;box-shadow:0 4px 0 #14101e}
.lvl .hint{position:absolute;right:0;bottom:calc(27% + env(safe-area-inset-bottom));width:50%;text-align:center;font-weight:900;font-size:24px;pointer-events:none;opacity:0;transition:opacity .15s;text-shadow:0 2px 0 #14101e,0 0 8px #14101e}.lvl .hint.on{opacity:1;animation:lvlp .5s ease-in-out infinite alternate}@keyframes lvlp{to{transform:scale(1.14)}}
.lvl .ab.pulse{animation:lvlp .3s ease-in-out infinite alternate}
.lvl .who{position:absolute;bottom:calc(24% + env(safe-area-inset-bottom));width:50%;text-align:center;font-weight:900;font-size:18px;pointer-events:none;text-shadow:0 2px 0 #14101e,0 0 6px #14101e}.lvl .who small{display:block;font-size:15px;font-weight:700;opacity:.85}
@media (orientation:landscape){.lvl .ab{right:calc(58px + env(safe-area-inset-right));bottom:calc(58px + env(safe-area-inset-bottom))}.lvl .end{top:3%;font-size:22px}.lvl .end b{font-size:32px;display:inline-block;margin-right:12px}.lvl .end svg{width:min(56vw,420px);margin:0 auto}.lvl .end ul{display:flex;justify-content:center;gap:20px;margin-top:2px;white-space:nowrap}.lvl .end em{margin-top:6px}.lvl .hint{bottom:14%}.lvl .who{bottom:8%}}`;
const el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;if(p)p.append(e);return e};
export function createHands(G,{onQuit,onTap}={}){
 const st=el('style');st.textContent=CSS;document.head.append(st);const root=el('div','lvl');document.body.append(root);
 const line=el('div','ln',root),ab=el('div','ab off',root),out=el('button','out',root),end=el('div','end',root),hint=el('div','hint',root),who=[el('div','who off',root),el('div','who off',root)];who[1].style.right='0';out.setAttribute('aria-label','Unplug');
 out.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#fff3d0" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>';
 const H={x:0,jump:false,act:false,device:'keys',left:false,any:false,root,quiet:false},T=new Map(),keys=new Set();let padJ=false,ax=0,box=null,qj=0,qa=0; /* a tap shorter than one picture still counts */
 const half=()=>innerWidth/2,over=(x,y)=>{if(!H.button)return false;box=box||ab.getBoundingClientRect();const dx=x-(box.left+box.width/2),dy=y-(box.top+box.height/2);return dx*dx+dy*dy<46*46};
 const sum=()=>{let j=0,a=0;ax=0;for(const p of T.values()){if(p.k==='l')ax=p.d;else if(p.act)a=1;else j=1}H.tj=!!j;H.ta=!!a;ab.classList.toggle('dn',!!a)};
 const down=e=>{if(e.target===out)return;e.preventDefault();H.device=e.pointerType==='mouse'?'mouse':'touch';H.any=true;if(onTap&&onTap(e.clientX,e.clientY))return;
  const l=e.clientX<half();T.set(e.pointerId,l?{k:'l',x:e.clientX,y:e.clientY,d:0,far:e.clientX}:{k:'r',act:over(e.clientX,e.clientY)});if(l){H.left=true}else if(over(e.clientX,e.clientY))qa=1;else qj=1;sum()};
 /* 9 px either way runs; 14 px back from the furthest point turns */
 const move=e=>{const p=T.get(e.pointerId);if(!p)return;if(p.k==='l'){const x=e.clientX;if(!p.d){if(Math.abs(x-p.x)>9){p.d=Math.sign(x-p.x);p.far=x}}else{if((x-p.far)*p.d>0)p.far=x;else if((p.far-x)*p.d>14){p.d=-p.d;p.far=x}}line.style.opacity=p.d?.35:.15;line.style.transform=`translate(${x-23+p.d*16}px,${p.y-46}px)`}else{const a=over(e.clientX,e.clientY);if(a!==p.act)p.act=a}sum()};
 const up=e=>{const p=T.get(e.pointerId);if(!p)return;T.delete(e.pointerId);if(p.k==='l')line.style.opacity=0;sum()};
 const L=[];const on=(t,n,f,o)=>{t.addEventListener(n,f,o);L.push([t,n,f,o])};
 on(root,'pointerdown',down,{passive:false});on(root,'pointermove',move);on(root,'pointerup',up);on(root,'pointercancel',up);on(root,'contextmenu',e=>e.preventDefault());on(root,'touchstart',e=>{if(e.target!==out)e.preventDefault()},{passive:false});
 on(out,'click',()=>onQuit&&onQuit());on(window,'resize',()=>{box=null});on(window,'blur',()=>{T.clear();keys.clear();sum()});
 /* the valley's own keys must not hear any of this */
 on(window,'keydown',e=>{if(e.metaKey||e.ctrlKey)return;e.stopImmediatePropagation();if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.repeat)return;H.device='keys';H.any=true;if(e.code==='Escape'){onQuit&&onQuit();return}if(onTap&&onTap(e.code==='ArrowLeft'||e.code==='KeyA'?0:/Right|KeyD|Space|Enter/.test(e.code)?innerWidth:-1,0))return;keys.add(e.code);if(/^(Space|KeyW|ArrowUp)$/.test(e.code))qj=1;if(/^(KeyE|KeyF|Shift)/.test(e.code))qa=1},true);
 on(window,'keyup',e=>{keys.delete(e.code)},true);
 const K=(...a)=>a.some(k=>keys.has(k));
 let hintT=0;H.hint=(s,t=1.5,btn)=>{hintT=s?t:0;if(s)hint.textContent=btn?'':s;hint.classList.toggle('on',!!s&&!btn);ab.classList.toggle('pulse',!!s&&!!btn)};
 H.update=dt=>{if(hintT>0&&(hintT-=dt||0)<=0)H.hint(null);let x=ax||0,j=!!H.tj||!!qj,a=!!H.ta||!!qa;qj=qa=0;const kx=(K('KeyD','ArrowRight')?1:0)-(K('KeyA','ArrowLeft')?1:0);if(kx){x=kx}if(K('Space','KeyW','ArrowUp'))j=true;if(K('KeyE','KeyF','ShiftLeft','ShiftRight'))a=true;
  const ps=navigator.getGamepads?navigator.getGamepads():[];for(const p of ps){if(!p||!p.connected)continue;const b=i=>p.buttons[i]&&p.buttons[i].pressed,px=b(15)?1:b(14)?-1:Math.abs(p.axes[0])>.25?p.axes[0]:0;if(px)x=Math.abs(px)>.8?Math.sign(px):px;const pj=b(0),any=pj||px;if(any&&!padJ){H.any=true;H.device='pad';if(onTap)onTap(px<0?0:innerWidth,0)}padJ=!!any;if(pj)j=true;if(b(2)||b(7))a=true;/* START unplugs, as everywhere on the shelf */if(b(9)&&!H.pS)onQuit&&onQuit();H.pS=!!b(9)}
  if(x)H.left=true;H.x=x;H.jump=j;H.act=a};
 H.show=label=>{H.button=label||null;box=null;ab.textContent=label||'';ab.classList.toggle('off',!label)};
 H.ready=k=>{const w=!k;if(H._w!==w){H._w=w;ab.classList.toggle('wait',w)}};
 H.names=(a,b)=>{[a,b].forEach((n,i)=>{who[i].classList.toggle('off',!n);if(n){who[i].textContent=n[0];const s=el('small','',who[i]);s.textContent=n[1]}})};
 H.say=(big,small)=>{end.classList.toggle('on',!!big);if(big){end.textContent=big;const s=el('small','',end);s.textContent=small||''}};
 /* one stroke: the whole way, as you flew it. Three times as high as it was, or it would be a straight line */
 const stroke=p=>{if(!p||p.length<6)return'';let s='';for(let i=0;i<p.length;i+=2)s+=(i?'L':'M')+((p[i]+16)*1.42).toFixed(1)+' '+(92-(Math.max(-9,Math.min(20,p[i+1]))+9)*3).toFixed(1);return s};
 H.card=o=>{end.classList.add('on');end.textContent='';const t=(g,x,c)=>{const e=el(g,c,end);e.textContent=x;return e};t('div',o.big);t('b',o.time);if(o.first)t('small',o.first);
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 460 96');const pa=(d,c)=>{if(!d)return;const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',d);e.setAttribute('class',c);if(c==='go'){e.setAttribute('pathLength','1');e.setAttribute('stroke-dasharray','1')}s.append(e)};pa(stroke(o.before),'old');pa(stroke(o.path),'go');end.append(s);
  const u=el('ul','',end);for(const[n,k]of o.marks){const l=el('li',k?'ok':'',u);el('i','',l);l.append(n)}t('em','AGAIN')};
 H.clear=()=>{qj=qa=0;T.clear();keys.clear();H.left=H.any=false;sum()};
 H.buzz=n=>{if(H.device==='touch')try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
 H.dispose=()=>{for(const[t,n,f,o]of L)t.removeEventListener(n,f,o);root.remove();st.remove()};
 return H}
