/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — input
   Xbox controller first. Every pad, two keyboard layouts and the touch
   overlay are "devices"; the first to press A is player 1.

   Pad:    stick / d-pad 8-way run · X horizontal · Y vertical · B kick ·
           A guard · LB special 1 · LT special 2 · RB throw · RT super · START pause
   Keys 1: WASD · J horizontal · I vertical · L kick · K guard ·
           U special 1 · N special 2 · O throw · M super · Enter pause
   Keys 2: arrows · numpad 4 / 8 / 6 / 5 · 7 special 1 · 1 special 2 ·
           9 throw · 3 super · numpad Enter pause
   ===================================================================== */
'use strict';
const BTN=['a','b','x','y','lb','rb','lt','rt','start','sel','left','right','up','down'];
function mkDev(id,label){const d={id,label,mx:0,my:0,cur:{},prev:{},pr:{},live:true,rep:0,repDir:'',rp:''};for(const b of BTN){d.cur[b]=false;d.prev[b]=false;d.pr[b]=false}return d}
const DEV={kb1:mkDev('kb1','KEYS'),kb2:mkDev('kb2','NUMPAD'),touch:mkDev('touch','TOUCH')};
const KEYS={};let kb2On=false,touchSeen=false;
window.addEventListener('keydown',e=>{if(typeof keysCapture==='function'&&keysCapture(e))return;KEYS[e.code]=true;if(e.code.startsWith('Arrow')||e.code.startsWith('Numpad')||['Space','Slash','Enter'].includes(e.code))e.preventDefault();audioWake()});
window.addEventListener('keyup',e=>{KEYS[e.code]=false});
window.addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=false});

/* ---- touch overlay (so a build can be checked on a phone; the game is meant for pads) ---- */
const TS={id:-1,ox:0,oy:0,x:0,y:0,btn:{},latch:{}};
function touchInit(){const zone=document.getElementById('stickzone'),nub=document.getElementById('nub'),base=document.getElementById('stickbase');
 const woke=()=>{touchSeen=true;document.body.classList.add('touch');audioWake()};
 const mv=t=>{let dx=t.clientX-TS.ox,dy=t.clientY-TS.oy;const l=Math.hypot(dx,dy),mx=44;if(l>mx){dx=dx/l*mx;dy=dy/l*mx}TS.x=dx/mx;TS.y=dy/mx;nub.style.transform='translate('+dx+'px,'+dy+'px)'};
 const st=e=>{woke();for(const t of e.changedTouches){if(TS.id<0){TS.id=t.identifier;TS.ox=t.clientX;TS.oy=t.clientY;const rc=zone.getBoundingClientRect();base.style.left=(t.clientX-rc.left)+'px';base.style.top=(t.clientY-rc.top)+'px';base.classList.add('on');mv(t)}}e.preventDefault()};
 const move=e=>{for(const t of e.changedTouches)if(t.identifier===TS.id)mv(t);e.preventDefault()};
 const end=e=>{for(const t of e.changedTouches)if(t.identifier===TS.id){TS.id=-1;TS.x=TS.y=0;nub.style.transform='';base.classList.remove('on');base.style.left='';base.style.top=''}e.preventDefault()};
 zone.addEventListener('touchstart',st,{passive:false});zone.addEventListener('touchmove',move,{passive:false});zone.addEventListener('touchend',end,{passive:false});zone.addEventListener('touchcancel',end,{passive:false});
 for(const el of document.querySelectorAll('[data-b]')){const b=el.dataset.b;
  const on=e=>{woke();TS.btn[b]=true;TS.latch[b]=true;el.classList.add('on');e.preventDefault()},off=e=>{TS.btn[b]=false;el.classList.remove('on');e.preventDefault()};
  el.addEventListener('touchstart',on,{passive:false});el.addEventListener('touchend',off,{passive:false});el.addEventListener('touchcancel',off,{passive:false})}
 /* a tap anywhere else is A in menus */
 document.addEventListener('touchstart',e=>{if(e.target.closest&&(e.target.closest('.tb')||e.target.closest('#stickzone')))return;if(G.scr==='fight')return;woke();TS.latch.a=true},{capture:true,passive:true});
 if('ontouchstart' in window||navigator.maxTouchPoints>0)document.body.classList.add('touch')}

/* keyboard 1's keys: these defaults, unless OPTIONS > KEYBOARD KEYS changed them (SET.keys) */
const KB1D={up:'KeyW',left:'KeyA',down:'KeyS',right:'KeyD',x:'KeyJ',y:'KeyI',b:'KeyL',a:'KeyK',rb:'KeyO',lb:'KeyU',lt:'KeyN',rt:'KeyM',start:'Enter'};
const kc=k=>(SET.keys&&SET.keys[k])||KB1D[k];
function axis(v){return Math.abs(v)<.24?0:v}
function pollInput(dt){
 const K=KEYS,k1=DEV.kb1,k2=DEV.kb2,two=kb2On;
 let l=K[kc('left')]||(!two&&K.ArrowLeft),r=K[kc('right')]||(!two&&K.ArrowRight),u=K[kc('up')]||(!two&&K.ArrowUp),d=K[kc('down')]||(!two&&K.ArrowDown);
 k1.mx=(r?1:0)-(l?1:0);k1.my=(d?1:0)-(u?1:0);
 k1.cur={a:!!(K[kc('a')]||K.Space),b:!!K[kc('b')],x:!!K[kc('x')],y:!!K[kc('y')],lb:!!K[kc('lb')],rb:!!K[kc('rb')],lt:!!K[kc('lt')],rt:!!K[kc('rt')],start:!!(K[kc('start')]||(!SET.keys&&K.KeyP)),sel:!!(K.Escape||K.Backspace),left:!!l,right:!!r,up:!!u,down:!!d};
 l=K.ArrowLeft;r=K.ArrowRight;u=K.ArrowUp;d=K.ArrowDown;
 k2.mx=two?(r?1:0)-(l?1:0):0;k2.my=two?(d?1:0)-(u?1:0):0;
 k2.cur={a:!!(K.Numpad5||K.Numpad2||K.Numpad0),b:!!K.Numpad6,x:!!K.Numpad4,y:!!K.Numpad8,lb:!!K.Numpad7,rb:!!K.Numpad9,lt:!!K.Numpad1,rt:!!K.Numpad3,start:!!K.NumpadEnter,sel:!!K.NumpadDecimal,left:!!(two&&l),right:!!(two&&r),up:!!(two&&u),down:!!(two&&d)};
 const t=DEV.touch,L=TS.latch,tb=n=>!!(TS.btn[n]||L[n]);t.mx=axis(TS.x);t.my=axis(TS.y);
 t.cur={a:tb('a'),b:tb('b'),x:tb('x'),y:tb('y'),lb:tb('lb'),rb:tb('rb'),lt:tb('lt'),rt:tb('rt'),start:tb('start'),sel:false,left:TS.x<-.5,right:TS.x>.5,up:TS.y<-.5,down:TS.y>.5};
 TS.latch={};
 const pads=navigator.getGamepads?navigator.getGamepads():[];
 for(let i=0;i<pads.length&&i<8;i++){const p=pads[i],id='gp'+i;
  if(!p||!p.connected){const g=DEV[id];if(g){g.live=false;g.mx=g.my=0;for(const b of BTN)g.cur[b]=false}continue}
  const dv=DEV[id]||(DEV[id]=mkDev(id,'PAD '+(i+1)));dv.live=true;dv.pad=p;const B=n=>!!(p.buttons[n]&&(p.buttons[n].pressed||p.buttons[n].value>.45));
  let mx=axis(p.axes[0]||0),my=axis(p.axes[1]||0);const dl=B(14),dr=B(15),du=B(12),dd=B(13);
  if(dl||dr)mx=(dr?1:0)-(dl?1:0);if(du||dd)my=(dd?1:0)-(du?1:0);
  dv.mx=mx;dv.my=my;
  dv.cur={a:B(0),b:B(1),x:B(2),y:B(3),lb:B(4),rb:B(5),lt:B(6),rt:B(7),start:B(9),sel:B(8),left:mx<-.5,right:mx>.5,up:my<-.5,down:my>.5}}
 for(const id in DEV){const dv=DEV[id];dv.any=false;for(const b of BTN){dv.pr[b]=dv.cur[b]&&!dv.prev[b];dv.prev[b]=dv.cur[b];if(dv.pr[b])dv.any=true}
  const dir=dv.cur.up?'up':dv.cur.down?'down':dv.cur.left?'left':dv.cur.right?'right':'';
  if(dir&&dir===dv.repDir){dv.rep-=dt;if(dv.rep<=0){dv.rep=.12;dv.rp=dir}else dv.rp=''}else{dv.repDir=dir;dv.rep=.36;dv.rp=''}}}
/* menu input from one device, or from every device */
function mIn(dv){const o={up:false,down:false,left:false,right:false,ok:false,back:false,x:false,y:false,start:false,lb:false,rb:false,dev:null};
 const L=dv?[dv]:Object.values(DEV);
 for(const d of L){if(!d)continue;for(const k of['up','down','left','right'])if(d.pr[k]||d.rp===k)o[k]=true;
  if(d.pr.a){o.ok=true;o.dev=o.dev||d}if(d.pr.start){o.start=true;o.dev=o.dev||d}if(d.pr.b||d.pr.sel)o.back=true;if(d.pr.x)o.x=true;if(d.pr.y)o.y=true;if(d.pr.lb)o.lb=true;if(d.pr.rb)o.rb=true}
 return o}
function rumble(dv,strong,ms){if(!dv||!dv.pad||!SET.rumble)return;try{const v=dv.pad.vibrationActuator;if(v&&v.playEffect)v.playEffect('dual-rumble',{duration:ms||120,strongMagnitude:strong,weakMagnitude:strong*.6})}catch(e){}}
