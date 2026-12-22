/* =====================================================================
   LIGHTSWARM 64 - input
   One keeper, every device at once: the keyboard, any pad and the touch
   overlay all steer and all press. The cartridge's buttons map like this:

             Move            A (move / OK)   B (whistle / back)   SUPER (select)      START
   Pad       stick / d-pad   A               B                    Y, X or Select      Start
   Keys      WASD / arrows   Z, J, Space     X, K                 C, V, Q, Tab        Enter, P, Esc
   Touch     left thumb      A               B                    SUPER               START

   The cartridge's SELECT button (the super, the reroll, the second super)
   is called SUPER here, because that is what it does in play.
   ===================================================================== */
'use strict';
const KEYS={},KEYP={};let touchSeen=false,anyInput=false,lastDev='keys';
const BTN=['a','b','sel','start','left','right','up','down'];
const CUR={},PREV={},PR={};for(const b of BTN){CUR[b]=false;PREV[b]=false;PR[b]=false}
const keys={left:false,right:false,up:false,down:false,sel:false}; /* held, for the cartridge */
const MOVE={x:0,y:0};
let rep={dir:'',t:0,fire:''};
window.addEventListener('keydown',e=>{KEYS[e.code]=true;if(!e.repeat)KEYP[e.code]=true;anyInput=true;lastDev='keys';if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab','Enter'].includes(e.code))e.preventDefault();audioWake()});
window.addEventListener('keyup',e=>{KEYS[e.code]=false});
window.addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=false});

/* ---- touch: a floating stick under the left thumb, buttons on the right ---- */
const TS={id:-1,ox:0,oy:0,x:0,y:0,btn:{},latch:{}};
function touchInit(){const zone=document.getElementById('stickzone'),nub=document.getElementById('nub'),base=document.getElementById('stickbase');
 const woke=()=>{touchSeen=true;anyInput=true;lastDev='touch';if(!document.body.classList.contains('touch')){document.body.classList.add('touch');layout()}audioWake()};
 const mv=t=>{let dx=t.clientX-TS.ox,dy=t.clientY-TS.oy;const l=Math.hypot(dx,dy),mx=44;if(l>mx){dx=dx/l*mx;dy=dy/l*mx}TS.x=dx/mx;TS.y=dy/mx;nub.style.transform='translate('+dx+'px,'+dy+'px)'};
 const st=e=>{woke();for(const t of e.changedTouches){if(TS.id<0){TS.id=t.identifier;TS.ox=t.clientX;TS.oy=t.clientY;const rc=zone.getBoundingClientRect();base.style.left=(t.clientX-rc.left)+'px';base.style.top=(t.clientY-rc.top)+'px';base.classList.add('on');mv(t)}}e.preventDefault()};
 const move=e=>{for(const t of e.changedTouches)if(t.identifier===TS.id)mv(t);e.preventDefault()};
 const end=e=>{for(const t of e.changedTouches)if(t.identifier===TS.id){TS.id=-1;TS.x=TS.y=0;nub.style.transform='';base.classList.remove('on');base.style.left='';base.style.top=''}e.preventDefault()};
 zone.addEventListener('touchstart',st,{passive:false});zone.addEventListener('touchmove',move,{passive:false});zone.addEventListener('touchend',end,{passive:false});zone.addEventListener('touchcancel',end,{passive:false});
 for(const el of document.querySelectorAll('[data-b]')){const b=el.dataset.b;
  const on=e=>{woke();TS.btn[b]=true;TS.latch[b]=true;el.classList.add('on');e.preventDefault()},off=e=>{TS.btn[b]=false;el.classList.remove('on');e.preventDefault()};
  el.addEventListener('touchstart',on,{passive:false});el.addEventListener('touchend',off,{passive:false});el.addEventListener('touchcancel',off,{passive:false})}
 /* menus: tap a row to pick it, tap it again (or anywhere on a story card) to go on */
 document.addEventListener('touchstart',e=>{if(e.target.closest&&(e.target.closest('[data-b]')||e.target.closest('#stickzone')&&G.s==='play'))return;const t=e.changedTouches[0];if(!t)return;
  woke();if(G.s==='play')return;const rc=stage.getBoundingClientRect(),vx=(t.clientX-rc.left)/rc.width*VW,vy=(t.clientY-rc.top)/rc.height*VH;
  const h=HIT.find(h=>vx>=h.x&&vx<=h.x+h.w&&vy>=h.y&&vy<=h.y+h.h);
  if(h){if(h.on)TS.latch.a=true;else{h.set();snd(520,.04)}}else if(TAPANY.has(G.s))TS.latch.a=true;
  e.preventDefault()},{capture:true,passive:false});
 if('ontouchstart' in window||navigator.maxTouchPoints>0){document.body.classList.add('touch');layout()}}
const TAPANY=new Set(['story','how','super','report']);
let HIT=[];
function hitbox(x,y,w,h,on,set){HIT.push({x,y,w,h,on,set})}

function axis(v){return Math.abs(v)<.22?0:v}
function pollInput(dt){const K={};for(const k in KEYS)if(KEYS[k])K[k]=1;const F={};for(const k in KEYP)K[k]=F[k]=1;for(const k in KEYP)delete KEYP[k]; /* a tap shorter than a frame still counts */
 let mx=0,my=0;
 const kl=K.KeyA||K.ArrowLeft,kr=K.KeyD||K.ArrowRight,ku=K.KeyW||K.ArrowUp,kd=K.KeyS||K.ArrowDown;
 let c={a:!!(K.KeyZ||K.KeyJ||K.Space),b:!!(K.KeyX||K.KeyK||K.Backspace),sel:!!(K.KeyC||K.KeyV||K.KeyQ||K.Tab),start:!!(K.Enter||K.KeyP||K.Escape),left:!!kl,right:!!kr,up:!!ku,down:!!kd};
 mx=(kr?1:0)-(kl?1:0);my=(kd?1:0)-(ku?1:0);
 /* touch */
 const L=TS.latch;
 c.a=c.a||!!(TS.btn.a||L.a);c.b=c.b||!!(TS.btn.b||L.b);c.sel=c.sel||!!(TS.btn.sel||L.sel);c.start=c.start||!!(TS.btn.start||L.start);
 const tx=axis(TS.x),ty=axis(TS.y);if(tx||ty){mx=tx;my=ty}
 c.left=c.left||TS.x<-.5;c.right=c.right||TS.x>.5;c.up=c.up||TS.y<-.5;c.down=c.down||TS.y>.5;TS.latch={};
 /* pads */
 const pads=navigator.getGamepads?navigator.getGamepads():[];
 for(let i=0;i<pads.length&&i<8;i++){const p=pads[i];if(!p||!p.connected)continue;const B=n=>!!(p.buttons[n]&&(p.buttons[n].pressed||p.buttons[n].value>.5));
  let ax=axis(p.axes[0]||0),ay=axis(p.axes[1]||0);const dl=B(14),dr=B(15),du=B(12),dd=B(13);if(dl||dr)ax=(dr?1:0)-(dl?1:0);if(du||dd)ay=(dd?1:0)-(du?1:0);
  if(ax||ay){mx=ax;my=ay;lastDev='pad'}
  const pc={a:B(0),b:B(1),sel:B(2)||B(3)||B(8),start:B(9)};if(pc.a||pc.b||pc.sel||pc.start){lastDev='pad';anyInput=true}
  c.a=c.a||pc.a;c.b=c.b||pc.b;c.sel=c.sel||pc.sel;c.start=c.start||pc.start;c.left=c.left||ax<-.5;c.right=c.right||ax>.5;c.up=c.up||ay<-.5;c.down=c.down||ay>.5}
 /* the move vector: full speed in any direction once the stick is past the dead zone (the cartridge walked at one speed) */
 const l=Math.hypot(mx,my);if(l>.3){MOVE.x=mx/l;MOVE.y=my/l}else{MOVE.x=0;MOVE.y=0}
 /* two quick taps in back-to-back frames are two presses, even though the key never looked up in between */
 const nw={a:F.KeyZ||F.KeyJ||F.Space,b:F.KeyX||F.KeyK||F.Backspace,sel:F.KeyC||F.KeyV||F.KeyQ||F.Tab,start:F.Enter||F.KeyP||F.Escape,left:F.KeyA||F.ArrowLeft,right:F.KeyD||F.ArrowRight,up:F.KeyW||F.ArrowUp,down:F.KeyS||F.ArrowDown};
 for(const b of BTN){CUR[b]=c[b];PR[b]=CUR[b]&&(!PREV[b]||!!nw[b]);PREV[b]=CUR[b]}
 keys.left=c.left;keys.right=c.right;keys.up=c.up;keys.down=c.down;keys.sel=c.sel;
 if(c.a||c.start||l>.3)anyInput=true;
 /* menus auto-repeat on a held direction */
 const dir=c.up?'up':c.down?'down':c.left?'left':c.right?'right':'';rep.fire='';
 if(dir&&dir===rep.dir){rep.t-=dt;if(rep.t<=0){rep.t=.13;rep.fire=dir}}else{rep.dir=dir;rep.t=.38}}
function pressed(b){if(PR[b])return true;if(G.s!=='play'&&rep.fire===b)return true;return false}
/* the button names to show, for whatever was used last */
function bn(b){const t=lastDev==='touch',p=lastDev==='pad';
 if(b==='a')return t||p?'A':'Z';if(b==='b')return t||p?'B':'X';if(b==='sel')return t?'SUPER':p?'Y':'C';if(b==='start')return t?'START':p?'START':'ENTER';return b.toUpperCase()}
