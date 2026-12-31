/* What Will's old phone does to the picture: torn messages, the broken button, the tear when you are thrown out. Used by play/bond.js only.
   note('found',sp,seconds) the message by the button, note(null) takes it away · ride(k 1..0|null) the ten seconds, running out · tear(sp) the picture rips, C0NNECTION L0ST · stripe() one torn stripe
   want(b) the hearts on the button beat · button(el,bonded,T) the BOND button, called by ui-hud.js on glass: hidden, buzzing, torn, hearts, or BOND · update(dt) · reset()
   The word BOND is nowhere before the patch: not on the button, not in its aria-label. */
const LET=['8?N_','_0N?','B#_?','?%ND','8_#D'];/* broken letters. Never the word itself */
const CSS=`.gl-n{position:absolute;z-index:5;pointer-events:none;opacity:0;visibility:hidden;width:max-content;max-width:min(292px,calc(100vw - 32px));font-family:ui-monospace,Menlo,Consolas,monospace}
.gl-n.on{opacity:1;visibility:visible;animation:gln .22s steps(3)}
.gl-n .p{position:relative;background:#0c1322;color:#dffcff;padding:9px 15px 10px 14px;font-size:15px;line-height:1.32;font-weight:800;clip-path:polygon(0 7%,6% 0,17% 5%,31% 0,44% 6%,58% 1%,73% 6%,88% 0,100% 5%,98% 34%,100% 58%,97% 81%,99% 100%,84% 94%,69% 100%,52% 95%,37% 100%,21% 94%,9% 100%,1% 93%,3% 66%,0 41%);text-shadow:1.5px 0 #ff3d8a,-1.5px 0 #25d8ff}
.gl-n .p>b{display:flex;align-items:center;gap:8px;font-size:16px;margin-top:2px;color:#fff3b0}
.gl-n .p i{position:absolute;left:0;right:0;height:3px;background:rgba(120,240,255,.35);animation:glb 1.1s linear infinite}
.gl-n .key{text-shadow:none;font-family:inherit;flex:none}.gl-n .bt{width:26px;height:26px;flex:none;display:grid;place-items:center;border-radius:50%;border:2px solid #7ee7ff;background:#24324a}.gl-n .bt svg{width:16px;height:16px}
.gl-n .hold{letter-spacing:1px;font-size:16px;color:#7ee7ff}
.gl-n.j .p{transform:translateX(4px) skewX(-3deg)}
@keyframes gln{from{transform:translate(9px,-3px);opacity:.2}}@keyframes glb{from{top:-6%}to{top:104%}}
.gl-t{position:absolute;inset:0;width:100%;height:100%;z-index:6;pointer-events:none;display:none}
.gl-x{position:absolute;left:0;right:0;top:38%;z-index:7;pointer-events:none;display:none;text-align:center;font-family:ui-monospace,Menlo,Consolas,monospace}
.gl-x.on{display:block}.gl-x span{display:inline-block;background:#0c1322;color:#fff;font-size:clamp(21px,6.4vw,40px);font-weight:900;letter-spacing:.03em;padding:9px 20px;text-shadow:3px 0 #ff3d8a,-3px 0 #25d8ff;clip-path:polygon(0 12%,11% 0,27% 10%,46% 2%,64% 11%,82% 0,100% 13%,97% 52%,100% 88%,86% 100%,68% 90%,49% 100%,30% 91%,13% 100%,0 86%,3% 47%);animation:glj .34s steps(4) 3}
@keyframes glj{0%{transform:translateX(-14px) skewX(-9deg)}35%{transform:translateX(10px)}70%{transform:translateX(-5px) skewX(5deg)}}
#ui .tb.gb-off{display:none!important}
#ui .tb.gb-bz{background:#17304a!important;border-color:#7ee7ff!important;animation:gbz .42s steps(3) infinite;box-shadow:0 0 0 4px rgba(126,231,255,.35)}
#ui .tb.gb-bz .l,#ui .tb.gb-ri .l{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;letter-spacing:0;text-shadow:1px 0 #ff3d8a,-1px 0 #25d8ff}
@keyframes gbz{0%{transform:translate(2px,-1px) rotate(2deg)}40%{transform:translate(-2px,1px)}75%{transform:translate(1px,2px) rotate(-2deg) scale(1.05)}}
#ui .tb.gb-torn{background:rgba(58,60,70,.72)!important;color:#9a9ca8;clip-path:polygon(-20% -10%,53% -10%,45% 24%,58% 41%,44% 63%,52% 120%,-20% 120%,-20% -10%,120% -10%,120% 120%,57% 120%,50% 65%,64% 42%,51% 23%,59% -10%,120% -10%)}
#ui .tb.gb-torn svg{filter:grayscale(1) brightness(.72)}#ui .tb.gb-torn .l{color:#a4a6b2;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11px;letter-spacing:0;text-decoration:line-through}#ui .tb.gb-torn .rg{display:none}
#ui .tb.gb-hit{animation:gbz .16s steps(3) 3}
.gb-h{position:absolute;left:-16px;right:-16px;bottom:-4px;z-index:2;display:none;justify-content:center;gap:1px;pointer-events:none}.gb-h svg{width:17px!important;height:17px!important;overflow:visible}.gb-h path{fill:#2a2436;stroke:#ff9ac0;stroke-width:3}.gb-h .f path{fill:#ff6f9f;stroke:#14101e}
#ui .tb.gb-h1 .gb-h{display:flex}#ui .tb.gb-h1 .l{display:none}#ui .tb.gb-h1>span:not(.gb-h)>svg{filter:grayscale(.75) brightness(.8)}#ui .tb.gb-want .gb-h{animation:gbh .32s ease-in-out 4 alternate}@keyframes gbh{to{transform:scale(1.45)}}`;
const HEART='<svg viewBox="0 0 24 22"><path d="M12 20.500C3 14 1.500 9.500 1.500 7A5.500 5.500 0 0 1 12 4.300 5.500 5.500 0 0 1 22.500 7c0 2.500-1.500 7-10.500 13.500Z"/></svg>';
export function createGlitch(G){
 let box=null,sheet=null,big=null,cx=null,shot=null,btn=null,noteT=0,kind='',jit=0,tearT=0,tearI=0,bigT=0,oneT=0,wantT=0,hitT=0,letI=0,letT=0,said='',cls='';
 const h=(c,t='div')=>{const e=document.createElement(t);e.className=c;return e},ui=()=>document.getElementById('ui'),on=(e,c,v)=>{if(e)e.classList.toggle(c,!!v)};
 function make(){if(box)return;const s=document.createElement('style');s.textContent=CSS;box=h('gl-n');box.innerHTML='<div class="p"><i></i><span></span><b></b></div>';sheet=h('gl-t','canvas');big=h('gl-x');big.innerHTML='<span>C0NNECTION L0ST</span>';ui().append(s,box,sheet,big)}
 /* the button of whatever you are holding. On glass a small picture of the broken one */
 const key=()=>{const d=G.input.device;if(d==='touch'){const e=h('bt','span');e.innerHTML=G.ui&&G.ui.icon?G.ui.icon('bond'):'';return e}const e=h('key'+(d==='pad'?' rnd':''),'span');e.textContent=d==='pad'?'Y':'R';return e};
 /* over the moves and beside the button, never on them, never on the stick */
 function place(){const W=innerWidth,H=innerHeight,hud=ui().querySelector('.hud'),q=s=>{const e=hud&&hud.querySelector(s);if(!e||e.classList.contains('off'))return null;const r=e.getBoundingClientRect();return r.width?r:null},mv=W<H&&q('.moves .free')||q('.moves'),b=btn&&btn.isConnected?btn.getBoundingClientRect():null,r0=mv||(b&&b.width?b:null),w=box.offsetWidth,hh=box.offsetHeight;let x=W-w-16,y=H*.6;
  if(r0)if(W<H||r0.width>W*.4){x=Math.min(W-w-12,r0.right-w);y=r0.top-hh-12}else{x=r0.left-w-14;y=Math.min(b&&b.width?b.top-hh-14:1e9,r0.bottom-hh)}box.style.left=Math.max(12,x)+'px';box.style.top=Math.max(120,y)+'px'}
 function note(k,sp,t=5){if(!k){noteT=0;kind='';if(box)on(box,'on',0);return}make();kind=k;noteT=t;const[,a,b]=box.firstChild.children;/* ours */a.textContent='NEW DEVICE F0UND:';b.className='';b.replaceChildren(document.createTextNode(sp+'. PA1R?'),key());place();on(box,'on',0);void box.offsetWidth;on(box,'on',1)}
 let last=-1;function ride(k){if(k===null){last=-1;if(kind==='ride')note(null);return}const n=Math.ceil(k*10);if(kind!=='ride'){make();kind='ride';last=-1;on(box,'on',1)}noteT=1;if(n===last)return;last=n;const[,a,b]=box.firstChild.children;/* ours */a.textContent=n>3?'PA1RED':n>1?'UNST4BLE':'UNST4B';b.className='hold';b.textContent='\u25ae'.repeat(n)+'\u25af'.repeat(10-n);place()}
 /* the real picture, cut into strips and pushed apart. One extra frame is drawn for it, once */
 function snap(){try{const w=sheet.width=Math.round(innerWidth),hh=sheet.height=Math.round(innerHeight);cx=sheet.getContext('2d');shot=shot||document.createElement('canvas');shot.width=w;shot.height=hh;G.draw();shot.getContext('2d').drawImage(G.canvas,0,0,w,hh);return true}catch(e){return false}}
 function rip(k,n){const w=sheet.width,hh=sheet.height,R=Math.random;cx.clearRect(0,0,w,hh);if(n===1){const y=hh*(.3+R()*.2),q=hh*.07,d=w*.07*(R()<.5?-1:1);cx.drawImage(shot,0,y,w,q,d,y,w,q);cx.fillStyle='rgba(37,216,255,.55)';cx.fillRect(0,y-2,w,3);cx.fillStyle='rgba(255,61,138,.55)';cx.fillRect(0,y+q,w,3);return}
  let y=0;while(y<hh){const q=hh*(.025+R()*.1),d=(R()-.5)*w*.34*k;cx.drawImage(shot,0,y,w,q,d,y,w,q);if(d>0){cx.fillStyle='#0c1322';cx.fillRect(0,y,d,q)}else{cx.fillStyle='#0c1322';cx.fillRect(w+d,y,-d,q)}if(R()<.4){cx.fillStyle=R()<.5?'rgba(37,216,255,.3)':'rgba(255,61,138,.3)';cx.fillRect(0,y,w,q)}y+=q}}
 function tear(){make();note(null);tearT=0;tearI=0;if(snap()){tearT=.5;rip(1,9);sheet.style.display='block'}bigT=1.7;on(big,'on',0);void big.offsetWidth;on(big,'on',1)}
 function stripe(){make();hitT=.5;if(btn){on(btn,'gb-hit',0);void btn.offsetWidth;on(btn,'gb-hit',1)}if(tearT<=0&&snap()){oneT=.3;tearI=0;rip(1,1);sheet.style.display='block'}}
 const want=()=>{wantT=1.4;if(btn){on(btn,'gb-want',0);void btn.offsetWidth;on(btn,'gb-want',1)}};
 /* ---- the button. T writes text only when it changed (ui-hud.js) ---- */
 const NAME={off:'',bz:'A broken button',ri:'A broken button',torn:'A torn button',h1:'BOND: it does not trust you yet',on:'BOND'};
 function look(b,s){if(cls===s&&b._gb===s)return;for(const c of['off','bz','ri','torn','h1'])on(b,'gb-'+c,c===s);b._gb=cls=s;b.setAttribute('aria-label',NAME[s]||'A broken button')}
 function button(b,bonded,T){const B=G.bond;if(btn!==b){make();btn=b;b._h=h('gb-h','span');b._h.innerHTML=(HEART+HEART+HEART).replace(/<svg/g,'<svg');b.append(b._h)}const L=G.party.lead,s=/* nobody is anybody else indoors */G.inside&&G.inside.in?'off':B.on?(!bonded&&L&&B.may(L)==='trust'?'h1':'on'):B.tasting?'ri':B.live?'bz':B.torn?'torn':'off';look(b,s);
  if(s==='h1'){const n=3-B.need;if(b._n!==n){b._n=n;[...b._h.children].forEach((e,i)=>e.setAttribute('class',i<n?'f':''))}}T(b._l,s==='on'?(bonded?'STEP OUT':'BOND'):s==='torn'?'8_#D':s==='h1'?'':LET[letI])}
 return{note,ride,tear,stripe,want,button,get text(){return box&&box.classList.contains('on')?box.innerText:''},
  reset(){note(null);tearT=oneT=bigT=wantT=hitT=0;if(sheet)sheet.style.display='none';on(big,'on',0);if(btn){on(btn,'gb-want',0);on(btn,'gb-hit',0)}},
  update(dt){if(!box)return;/* while you build, the button turns the building */if(G.mode==='build'&&btn&&btn._gb!=='on')look(btn,'on');if((letT-=dt)<0){letT=.16+Math.random()*.2;letI=(letI+1+(Math.random()*3|0))%LET.length}
   if(noteT>0&&G.mode==='play'){if(kind!=='ride'&&(noteT-=dt)<=0)note(null);else if((jit-=dt)<0){jit=.12+Math.random()*.9;on(box,'j',Math.random()<.5)}}box.style.display=G.mode==='play'?'':'none';
   if(tearT>0){tearT-=dt;const n=Math.floor((.5-tearT)/.085);if(n!==tearI){tearI=n;rip(Math.max(.15,tearT*2),9)}if(tearT<=0)sheet.style.display='none'}else if(oneT>0){oneT-=dt;const n=Math.floor(oneT/.1);if(n!==tearI){tearI=n;rip(1,1)}if(oneT<=0)sheet.style.display='none'}
   if(bigT>0&&(bigT-=dt)<=0)on(big,'on',0);if(wantT>0&&(wantT-=dt)<=0)on(btn,'gb-want',0);if(hitT>0&&(hitT-=dt)<=0)on(btn,'gb-hit',0)}}}
