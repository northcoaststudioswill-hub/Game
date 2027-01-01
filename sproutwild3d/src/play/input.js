/* G.input: keyboard + mouse, touch and gamepad as one set of actions.
   move{x,y} -1..1 (y+ = forward), look{x,y} radians this frame (x+ = right, y+ = down), held/pressed/released(k), eat(k), set(k,down) for on-screen buttons.
   analog   true when move comes from a stick (or sim): pushing it fully means run.
   stick    {active,x,y,ox,oy,r}: thumbstick in CSS pixels for the UI to draw (o = origin, x,y = thumb).
   sim      tests: {x,y, lx,ly, any action:true}. x,y act like a stick; lx,ly are radians per second.
   A finger that holds an on-screen button and drags also looks around, so "hold THROW and slide" aims with one thumb.
   The stick stays alive under a thumb that never left the glass: through BOND, a throw, a talk or a scene. It rests while nobody may walk and
   takes up again after. Lift it and touch again near the same spot and it is the stick again, not the camera. */
const KEYS={KeyE:'act',Enter:'act',KeyF:'throw',KeyC:'sneak',ControlLeft:'sneak',ShiftLeft:'run',ShiftRight:'run',Space:'jump',KeyQ:'swap',KeyR:'bond',KeyV:'dodge',AltLeft:'dodge',Digit1:'m1',Digit2:'m2',Digit3:'m3',Digit4:'m4',Escape:'menu',KeyP:'menu',KeyM:'map',KeyX:'whistle',KeyT:'type',KeyZ:'trick',Tab:'lock',KeyG:'lock'};
const PAD=['jump','dodge','act','bond','type','swap','lock','throw','map','menu','sneak','whistle','m1','m3','m4','m2'];
/* while you ARE your buddy: its four moves lie under the fingers that never leave the sticks, RT RB LT LB. The cross still has them too. Changing sprout,
   swapping and calling mean nothing then; holding on to a foe goes to R3. */
const PAD_BOND={7:'m1',5:'m2',6:'m3',4:'m4',11:'lock'};
const ACTIONS=['act','throw','jump','run','sneak','dodge','bond','m1','m2','m3','m4','swap','whistle','lock','type','trick','menu','map'];
export function createInput(G){
 const cv=G.canvas,src={kb:{},ui:{},mouse:{},pad:{},sim:{}},SRC=Object.values(src),P={},R={};
 let mx=0,my=0,wheel=0,lockBad=false,wantExit=false,edgeX=0,runTap=0,autoRun=false,lastDown=null;
 const fingers=new Map();/* pointerId -> {kind:'stick'|'look'|'btn',x,y} */
 const stick={active:false,x:0,y:0,ox:0,oy:0,r:54,id:-1,off:-1e9};
 const down=k=>{for(const s of SRC)if(s[k])return true;return false};
 function put(s,k,v){const a=down(k);if(v)s[k]=1;else s[k]=0;const b=down(k);if(b&&!a)P[k]=1;if(a&&!b)R[k]=1}
 const typing=e=>{const t=e.target;return t&&(t.tagName==='INPUT'&&t.type!=='checkbox'||t.tagName==='TEXTAREA'||t.isContentEditable)};
 const walk=()=>G.mode==='play'||G.mode==='build';
 const set=()=>G.save&&G.save.d&&G.save.d.set||{};
 const I={move:{x:0,y:0},look:{x:0,y:0},analog:false,stick,sim:null,device:G.phone?'touch':'keys',wheel:0,sens:1,
  held:down,pressed:k=>!!P[k],released:k=>!!R[k],eat(k){P[k]=0},
  set(k,v){put(src.ui,k,v);if(v&&lastDown!==null){const f=fingers.get(lastDown);if(f&&f.kind==='idle')f.kind='btn'}},
  pulse(k){P[k]=1},rumble(k=.4,t=.12){try{const g=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);if(I.device==='pad'&&g&&g.vibrationActuator)g.vibrationActuator.playEffect('dual-rumble',{duration:t*1000,strongMagnitude:k,weakMagnitude:k});else if(I.device==='touch'&&navigator.vibrate)navigator.vibrate(t*300)}catch(e){}},
  clear(){for(const s of SRC)for(const k in s)if(s[k])put(s,k,0);dropFingers();autoRun=false}};
 function dropFingers(){stick.active=false;stick.id=-1;for(const[id,f]of fingers)f.kind='dead'}
 const unlock=()=>{try{G.audio&&G.audio.unlock&&G.audio.unlock()}catch(e){}};

 /* ---- keys ---- */
 addEventListener('keydown',e=>{if(typing(e))return;const k=KEYS[e.code]||e.code;if(e.code==='Tab'||e.code==='Space'||e.code==='AltLeft'||e.code.startsWith('Arrow'))e.preventDefault();if(e.repeat)return;I.device='keys';unlock();if(k==='run')runTap=performance.now();put(src.kb,k,1)});
 addEventListener('keyup',e=>{const k=KEYS[e.code]||e.code;if(k==='run'&&performance.now()-runTap<220)autoRun=!autoRun;put(src.kb,k,0)});
 addEventListener('blur',()=>I.clear());

 /* ---- mouse ---- */
 const locked=()=>document.pointerLockElement===cv;
 function grab(){if(lockBad||locked()||!cv.requestPointerLock)return;try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{lockBad=true})}catch(e){lockBad=true}}
 document.addEventListener('pointerlockerror',()=>{lockBad=true});
 /* Escape leaves pointer lock without a key event, so losing the lock while playing opens the menu */
 document.addEventListener('pointerlockchange',()=>{if(!locked()){if(!wantExit&&G.mode==='play')P.menu=1;wantExit=false;for(const k in src.mouse)if(src.mouse[k])put(src.mouse,k,0)}});
 const letGo=()=>{if(locked()){wantExit=true;document.exitPointerLock()}};
 cv.addEventListener('mousedown',e=>{if(I.device==='touch'&&performance.now()-lastTouch<800)return;I.device='keys';unlock();if(!walk())return;
  if(!locked()&&!lockBad){grab();if(G.mode==='play')return}
  const pl=G.player,k=e.button===0?(pl&&pl.bonded?'m1':G.mode==='build'?'act':'throw'):e.button===2?(pl&&pl.bonded?'act':'lock'):'whistle';put(src.mouse,k,1)});
 addEventListener('mouseup',e=>{const s=src.mouse;if(e.button===0){for(const k of['throw','m1','act'])if(s[k])put(s,k,0)}else if(e.button===2){for(const k of['lock','act'])if(s[k])put(s,k,0)}else if(s.whistle)put(s,'whistle',0)});
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 let lastTouch=-1e4;
 addEventListener('mousemove',e=>{if(performance.now()-lastTouch<800||!walk())return;
  if(locked()){mx+=Math.max(-150,Math.min(150,e.movementX));my+=Math.max(-150,Math.min(150,e.movementY));I.device='keys';edgeX=0}
  else if(lockBad&&e.target===cv){mx+=e.movementX;my+=e.movementY;const u=e.clientX/innerWidth;edgeX=u<.05?-1:u>.95?1:0}});
 cv.addEventListener('wheel',e=>{e.preventDefault();wheel+=Math.sign(e.deltaY);if(G.mode==='play')P.type=1},{passive:false});

 /* ---- touch: left part of the canvas is a floating stick, the rest looks around ---- */
 const inStick=(x,y)=>{const w=innerWidth,h=innerHeight;return x<w*(w<h?.5:.42)&&y>h*(w<h?.42:.25)};
 /* a thumb coming back: near where the stick just was, or on the left half while the other thumb is busy with a button */
 const back=(x,y)=>{if(performance.now()-stick.off<1500&&Math.hypot(x-stick.ox,y-stick.oy)<130)return true;if(x>innerWidth*.5||y<innerHeight*.2)return false;for(const f of fingers.values())if(f.kind==='btn')return true;return false};
 const take=(id,f)=>{f.kind='stick';stick.active=true;stick.id=id;stick.ox=stick.x=f.x;stick.oy=stick.y=f.y};
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){lastDown=null;return}lastTouch=performance.now();I.device='touch';unlock();lastDown=e.pointerId;
  /* the first finger down means no other is: forget any whose lift was never heard */
  if(e.isPrimary&&fingers.size){dropFingers();fingers.clear()}
  const f={kind:'idle',x:e.clientX,y:e.clientY,ui:!!(e.target.closest&&e.target.closest('button,label,input'))};fingers.set(e.pointerId,f);if(e.target!==cv||!walk())return;
  if(!stick.active&&(inStick(f.x,f.y)||back(f.x,f.y)))take(e.pointerId,f);else f.kind='look'},true);
 addEventListener('pointermove',e=>{const f=fingers.get(e.pointerId);if(!f)return;lastTouch=performance.now();const dx=e.clientX-f.x,dy=e.clientY-f.y;f.x=e.clientX;f.y=e.clientY;
  if(f.kind==='stick'){stick.x=f.x;stick.y=f.y;const ax=f.x-stick.ox,ay=f.y-stick.oy,d=Math.hypot(ax,ay),m=stick.r*1.35;if(d>m){stick.ox+=ax/d*(d-m);stick.oy+=ay/d*(d-m)}}
  else if((f.kind==='look'||f.kind==='btn')&&walk()){tx+=dx;ty+=dy}},true);
 let tx=0,ty=0;
 const lift=e=>{const f=fingers.get(e.pointerId);if(!f)return;lastTouch=performance.now();fingers.delete(e.pointerId);if(stick.id===e.pointerId){stick.active=false;stick.id=-1;stick.off=performance.now()}if(lastDown===e.pointerId)lastDown=null};
 addEventListener('pointerup',lift,true);addEventListener('pointercancel',lift,true);
 cv.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});cv.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});

 /* ---- modes ---- */
 G.on('mode',({to})=>{if(to!=='play'&&to!=='build')letGo();
  /* buttons on a hidden screen never get their pointerup: let go of them here. Real keys stay as they are. */
  for(const k in src.ui)if(src.ui[k])put(src.ui,k,0);for(const k in src.mouse)if(src.mouse[k])put(src.mouse,k,0);for(const f of fingers.values())if(f.kind==='btn')f.kind='dead';
  /* a thumb already resting where the stick lives when the walking starts again is the stick */
  if((to==='play'||to==='build')&&!stick.active)for(const[id,f]of fingers)if(f.kind==='idle'&&!f.ui&&inStick(f.x,f.y)){take(id,f);break}});

 const dz=(v,d=.16)=>Math.abs(v)<d?0:(v-Math.sign(v)*d)/(1-d);
 const mv=I.move,lk=I.look,as=Array(PAD.length).fill(null),PADS=new Set(PAD.concat(Object.values(PAD_BOND),'trick'));
 I.update=dt=>{
  let x=0,y=0,an=false;const kb=src.kb;
  x=(kb.KeyD||kb.ArrowRight?1:0)-(kb.KeyA||kb.ArrowLeft?1:0);y=(kb.KeyW||kb.ArrowUp?1:0)-(kb.KeyS||kb.ArrowDown?1:0);
  if(!x&&!y)autoRun=false;
  const s=I.sens*(set().sens||1);lk.x=mx*.0023*s;lk.y=my*.0021*s;mx=my=0;
  if(edgeX&&walk())lk.x+=edgeX*1.8*dt;
  if(stick.active&&walk()){const dx=(stick.x-stick.ox)/stick.r,dy=(stick.y-stick.oy)/stick.r,d=Math.hypot(dx,dy);if(d>.12){const m=Math.min(1,(d-.12)/.8)/d;x+=dx*m;y-=dy*m}an=true}
  if(tx||ty){const k=.0062*s*(G.player&&G.player.aim&&G.player.aim.active?.62:1);lk.x+=tx*k;lk.y+=ty*k*.85;tx=ty=0}
  /* pad */
  let g=null;if(navigator.getGamepads){try{for(const q of navigator.getGamepads())if(q&&q.connected&&q.axes.length>=2){g=q;break}}catch(e){}}
  if(g){const ax=dz(g.axes[0]),ay=dz(g.axes[1]),rx=dz(g.axes[2]||0),ry=dz(g.axes[3]||0);let any=ax||ay||rx||ry;
   if(ax||ay){x+=ax;y-=ay;an=true}
   if(rx||ry){const c=G.player&&G.player.aim&&G.player.aim.active?.55:1;lk.x+=rx*Math.abs(rx)*3.4*c*s*dt+rx*.5*c*dt;lk.y+=(ry*Math.abs(ry)*2.2+ry*.4)*c*s*dt}
   /* a button keeps the meaning it had when it went down, so stepping in or out with a finger on it fires nothing */
   const me=G.mode==='play'&&G.player&&G.player.bonded,on={};for(let i=0;i<PAD.length;i++){const b=g.buttons[i],v=!!(b&&(b.pressed||b.value>.45));if(!v){as[i]=null;continue}any=1;if(!as[i])as[i]=me&&PAD_BOND[i]||/* LB is his phone once it can do something (tricks.js). While he aims a throw it changes the sprout */(i===4&&G.mode==='play'&&G.tricks&&G.tricks.cur&&!(G.player.aim&&G.player.aim.active)?'trick':PAD[i]);on[as[i]]=1}
   for(const k of PADS)if(!!on[k]!==!!src.pad[k])put(src.pad,k,!!on[k])
   if(any)I.device='pad'}else{as.fill(null);for(const k in src.pad)if(src.pad[k])put(src.pad,k,0)}
  /* tests */
  const q=I.sim;if(q){if(q.x||q.y){x+=q.x||0;y+=q.y||0;an=true}lk.x+=(q.lx||0)*dt;lk.y+=(q.ly||0)*dt;for(const k of ACTIONS)if(!!q[k]!==!!src.sim[k])put(src.sim,k,!!q[k])}else for(const k in src.sim)if(src.sim[k])put(src.sim,k,0);
  const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}mv.x=x;mv.y=y;I.analog=an;I.running=down('run')||(!an&&autoRun);
  if(set().invert)lk.y=-lk.y;I.wheel=wheel;wheel=0};
 I.endFrame=()=>{for(const k in P)P[k]=0;for(const k in R)R[k]=0;lk.x=lk.y=0};
 return I}
