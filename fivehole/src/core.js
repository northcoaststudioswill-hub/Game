/* =====================================================================
   FIVE HOLE — core: save, sound, input
   Pocket Lantern vs Mistake Bay, on ice. The shell (cash, Respect, ranks,
   tiers, trophies, contracts, the walk-around lot, the draft, the bets,
   the online lobby) is ON TWO's and GOT NEXT's; the picture is Rootdeep 64's.
   ===================================================================== */
const VERSION='0.72.0';
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0],sgn=v=>v<0?-1:1;
const hyp=Math.hypot,TAU=6.2832;
function hashS(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function dayKey(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}

/* ---------------- save ---------------- */
const SAVEKEY='fivehole_v1';
const ATTR=['spd','sht','hnd','pas','chk','sta'],ATTRN={spd:'SPEED',sht:'SHOT',hnd:'HANDS',pas:'PASSING',chk:'CHECKING',sta:'STAMINA'};
function newSave(){return{v:1,created:Date.now(),name:'',side:'PL',ch:'',look:null,style:0,up:{spd:0,sht:0,hnd:0,pas:0,chk:0,sta:0},hc:600,rep:0,
 owned:['st0','ce0'],stick:'st0',celly:'ce0',boost:'',life:{},ach:{},ladder:0,soBest:0,daily:null,tier:0,seenRank:0,homies:[],
 set:{sfx:8,music:6,cam:0,shake:1,voice:0,ctl:0,rp:1,gfx:0,refl:1},ts:0,camv:0,dr:{},hm:{},bd:{},bp:{F:0,H:0,P:0,D:0},bxp:{F:0,H:0,P:0,D:0},rv:{},crib:{own:[],sat:0,hung:0},drip:{own:[]},num:0}}
let S=newSave();
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVEKEY)||'null');if(s&&s.v===1){const d=newSave();S=Object.assign(d,s);S.up=Object.assign(newSave().up,s.up||{});S.set=Object.assign(newSave().set,s.set||{});S.life=s.life||{};if(!s.camv)S.set.cam=0;S.camv=5;achFix()}}catch(e){}}
/* v0.50: the bank's five trophies shared ids a25-a29 with five of Merv's, so earning one ticked the other. The bank's
   are b25-b29 now. Old saves: an a-flag also counts for the b one if its counter is there (no second payout), and an
   a-flag whose own counter isn't there comes off, so it can be earned (and paid) properly */
function achFix(){if(typeof ACH==='undefined'||!S||!S.ach||S.achv>=2)return;const L=S.life||{};
 for(const a of ACH)if(a.id[0]==='b'){const o='a'+a.id.slice(1);if(S.ach[o]&&(L[a.k]||0)>=a.t)S.ach[a.id]=1}
 for(const a of ACH)if(/^a2[5-9]$/.test(a.id)&&S.ach[a.id]&&(L[a.k]||0)<a.t)delete S.ach[a.id];S.achv=2}
let saveT=0;
function save(){S.ts=Date.now();try{localStorage.setItem(SAVEKEY,JSON.stringify(S))}catch(e){}saveT=4}
function saveCode(){try{return'FIVEHOLE1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){return''}}
function loadCode(c){try{c=String(c).trim();if(!c.startsWith('FIVEHOLE1:'))return false;const s=JSON.parse(decodeURIComponent(escape(atob(c.slice(10)))));if(!s||s.v!==1)return false;S=Object.assign(newSave(),s);save();return true}catch(e){return false}}
const life=(k,n)=>{S.life[k]=(S.life[k]||0)+(n===undefined?1:n)};
const lifeMax=(k,n)=>{if(n>(S.life[k]||0))S.life[k]=n};

/* ---------------- sound: all synthesised, no files ---------------- */
const FT={f:null,clk:0,pod:null,on:false};
let ac=null;
function audioWake(){try{if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(AC)ac=new AC()}if(ac&&ac.state==='suspended')ac.resume()}catch(e){}}
function snd(f,d,f2,type,vol){if(!ac||!S.set.sfx)return;vol=(vol||.05)*Math.pow(S.set.sfx/10,1.5)*1.6;d=d||.08;try{const o=ac.createOscillator(),ga=ac.createGain(),t=ac.currentTime;o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);ga.gain.setValueAtTime(vol,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(ga);ga.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function noise(d,vol,freq,type){if(!ac||!S.set.sfx)return;try{const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
 const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),ga=ac.createGain();s.buffer=b;fl.type=type||'lowpass';fl.frequency.value=freq||1200;ga.gain.value=(vol||.2)*Math.pow(S.set.sfx/10,1.5);s.connect(fl);fl.connect(ga);ga.connect(ac.destination);s.start()}catch(e){}}
const SFX={
 move:()=>snd(520,.04,0,'square',.03),ok:()=>snd(700,.07,1050,'square',.04),back:()=>snd(400,.07,260,'square',.04),no:()=>snd(160,.14,110,'square',.05),
 buy:()=>{snd(880,.08,1320,'square',.05);setTimeout(()=>snd(1320,.12,1760,'square',.05),80)},coin:()=>snd(1200,.06,1800,'triangle',.06),
 pass:()=>{noise(.05,.25,2400,'bandpass');snd(300,.05,200,'triangle',.05)},shot:()=>{noise(.08,.55,1600,'bandpass');snd(240,.08,90,'square',.07)},
 slap:()=>{noise(.12,.9,1100);noise(.05,.5,3600,'highpass');snd(160,.12,50,'square',.1)},
 board:()=>{noise(.1,.5,420);snd(130,.08,70,'square',.05)},post:()=>{snd(1900,.35,1700,'triangle',.1);snd(2850,.2,2600,'sine',.05)},
 hit:()=>{noise(.16,.9,520);snd(110,.16,40,'sawtooth',.1)},poke:()=>{snd(900,.04,500,'triangle',.06);noise(.04,.2,3200,'highpass')},
 save:()=>{noise(.1,.5,800);snd(220,.08,140,'triangle',.07)},skate:()=>noise(.07,.05,5200,'highpass'),stop:()=>noise(.18,.14,4200,'highpass'),
 whistle:()=>{snd(2100,.3,2050,'square',.05);snd(2300,.3,2250,'square',.04)},
 horn:()=>{for(const f of[146,185,220])snd(f,1.3,f,'sawtooth',.07)},
 crowd:()=>noise(1.6,.4,900,'bandpass'),ooh:()=>noise(.7,.22,600,'bandpass'),
 sup:()=>{snd(120,.7,900,'sawtooth',.09);snd(240,.7,1800,'square',.04)},boom:()=>{noise(.6,.9,400);snd(90,.6,30,'sawtooth',.12)},
 rank:()=>{[523,659,784,1047].forEach((f,i)=>setTimeout(()=>snd(f,.18,f,'square',.05),i*90))},pow:()=>snd(500,.2,1400,'sawtooth',.05),
 drop:()=>snd(700,.05,300,'triangle',.06),tick:()=>snd(1000,.03,0,'square',.03)};
function sfx(n){const f=SFX[n];if(f)f()}
function say(txt){if(!S.set.voice||!window.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(txt.toLowerCase());u.rate=1.05;u.pitch=.7;u.volume=Math.min(1,S.set.sfx/8);speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
/* music: the same little sequencer as Knockout's chiptune (triangle bass, square lead, kick, snare, hat), with two new loops for the ice */
const NT=n=>440*Math.pow(2,(n-69)/12);
const SONGS={
 game:{bpm:156,bass:[40,40,52,40,43,43,55,43,45,45,57,45,38,38,50,47,40,40,52,40,43,43,55,43,36,36,48,36,38,38,50,47],
  lead:[76,0,79,0,83,0,79,76,0,76,79,0,81,0,79,0,74,0,78,0,81,0,78,74,0,74,78,0,79,0,78,0,76,0,79,0,83,0,86,83,0,83,86,0,88,0,86,0,84,0,83,0,81,0,79,0,78,0,79,0,83,0,0,0],drum:'k.h.s.hkk.h.s.hh'},
 menu:{bpm:100,bass:[45,0,52,0,45,0,52,0,43,0,50,0,43,0,50,0,41,0,48,0,41,0,48,0,43,0,50,0,43,0,47,0],
  lead:[72,0,76,79,0,76,72,0,74,0,76,0,72,0,0,0,71,0,74,79,0,74,71,0,72,0,74,0,71,0,0,0,69,0,72,77,0,72,69,0,72,0,76,0,72,0,0,0,71,0,74,0,79,0,83,0,81,0,79,0,74,0,0,0],drum:'k...h...k.h.h...'}};
const MU={next:0,step:0,song:'',mg:null,nb:null};let musT=null,musKey='',musDuck=1;
function mnote(type,f,t,d,v,f2){const o=ac.createOscillator(),ga=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);ga.gain.setValueAtTime(v,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(ga);ga.connect(MU.mg);o.start(t);o.stop(t+d+.02)}
function mnoise(t,d,v,hp){if(!MU.nb){const n=ac.sampleRate*.2|0;MU.nb=ac.createBuffer(1,n,ac.sampleRate);const ch=MU.nb.getChannelData(0);for(let i=0;i<n;i++)ch[i]=Math.random()*2-1}
 const q=ac.createBufferSource(),f=ac.createBiquadFilter(),ga=ac.createGain();q.buffer=MU.nb;f.type='highpass';f.frequency.value=hp;ga.gain.setValueAtTime(v,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);q.connect(f);f.connect(ga);ga.connect(MU.mg);q.start(t);q.stop(t+d+.02)}
function musTick(){try{if(!ac||ac.state!=='running'||document.hidden)return;const vol=S.set.music;
 if(!MU.mg){MU.mg=ac.createGain();MU.mg.connect(ac.destination)}MU.mg.gain.value=Math.pow(vol/10,2)*.5*musDuck;if(!vol)return;
 const nm=musKey==='menu'?'menu':'game';if(nm!==MU.song){MU.song=nm;MU.step=0;MU.next=ac.currentTime+.08}if(MU.next<ac.currentTime-.2)MU.next=ac.currentTime+.05;
 const G=SONGS[nm],sd=60/G.bpm/4;
 while(MU.next<ac.currentTime+.14){const i=MU.step,t=MU.next,b=(i&1)?0:G.bass[(i>>1)%G.bass.length],l=G.lead[i%G.lead.length],dr=G.drum[i%G.drum.length];
  if(b)mnote('triangle',NT(b),t,sd*1.8,.2);if(l)mnote('square',NT(l),t,sd*(nm==='menu'?1.6:1.1),.045);
  if(dr==='k')mnote('sine',130,t,.11,.28,40);else if(dr==='s')mnoise(t,.09,.11,1500);else if(dr==='h')mnoise(t,.03,.045,6000);
  MU.next+=sd;MU.step++}}catch(e){}}
function music(key){if(!key)return;musKey=key;if(!musT)musT=setInterval(musTick,25)}

/* ---------------- input: keys, any gamepad, and the touch deck, merged into one player ---------------- */
const BTN=['a','b','sp','sup','dash','start','back','up','down','left','right'];
const IN={rx:0,ry:0,mx:0,my:0,cur:{},prev:{},pr:{},rl:{},rep:0,repDir:'',rp:'',touch:false,any:false,dev:'key'};
/* what you last played with: every hint names that device's buttons (Xbox names on a pad) */
const PAD=()=>IN.dev==='pad'&&!IN.touch;
const KP=(k,p)=>PAD()?p:k;
for(const b of BTN){IN.cur[b]=false;IN.prev[b]=false;IN.pr[b]=false;IN.rl[b]=false}
const KEYS={};
window.addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;KEYS[e.code]=true;KNEW[e.code]=1;IN.any=true;IN.dev='key';if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','Tab'].includes(e.code))e.preventDefault();audioWake()});
/* a tap shorter than a frame: keep the key down until the next frame has seen it, or it never happened (v0.54) */
const KNEW={},KLATE=[];
window.addEventListener('keyup',e=>{if(KNEW[e.code])KLATE.push(e.code);else KEYS[e.code]=false});
function keysSeen(){for(const k in KNEW)delete KNEW[k];while(KLATE.length)KEYS[KLATE.pop()]=false}
window.addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=false});
const TS={id:-1,ox:0,oy:0,x:0,y:0,rid:-1,rx:0,ry:0,btn:{},latch:{},rq:[],rk:'',sw:null,bid:-1,bsw:false};
/* the skill stick's flight recorder. A phone flick can land, move and lift between two frames; read once a frame, the game would
   never see it. Every change of zone (middle, a side, up, down, and how far) is queued, and the frames play the queue back one step
   each, the lift included, so the gesture arrives whole however quick the thumb or slow the frame */
function rq(x,y){const m=hyp(x,y),k=m<.3?'0':(Math.abs(x)>=Math.abs(y)*1.05?(x<0?'L':'R'):(y<0?'U':'D'))+(m>.7?'+':'');if(k===TS.rk){if(TS.rq.length){const l=TS.rq[TS.rq.length-1];l.x=x;l.y=y}return}TS.rk=k;TS.rq.push({x,y});if(TS.rq.length>10)TS.rq.splice(1,1)}
/* let go of a stick (1 left, 2 right, 3 both): also called when the pad hides under a finger, so nothing sticks */
function touchDrop(k){const g=id=>document.getElementById(id);
 if(k&1){TS.id=-1;TS.x=TS.y=0;g('nub').style.transform='';const b=g('stickbase');b.classList.remove('on');b.style.left=b.style.top=''}
 if(k&2){if(TS.rid>=0)rq(0,0);TS.rid=-1;TS.rx=TS.ry=0;g('rnub').style.transform='';const b=g('rbase');b.classList.remove('on');b.style.left=b.style.top=''}}
const HIT=[];let tapXY=null; /* menu hit boxes in virtual HUD space, rebuilt every frame */
function touchInit(){const zone=document.getElementById('stickzone'),nub=document.getElementById('nub'),base=document.getElementById('stickbase');
 const woke=()=>{IN.touch=true;IN.any=true;document.body.classList.add('touch');audioWake()};
 const mv=t=>{let dx=t.clientX-TS.ox,dy=t.clientY-TS.oy;TS.mvd=Math.max(TS.mvd||0,hyp(dx,dy));const l=hyp(dx,dy),mx=44;if(l>mx){dx=dx/l*mx;dy=dy/l*mx}TS.x=dx/mx;TS.y=dy/mx;nub.style.transform='translate('+dx+'px,'+dy+'px)'};
 const st=e=>{woke();for(const t of e.changedTouches){if(TS.id<0){TS.id=t.identifier;TS.ox=t.clientX;TS.oy=t.clientY;TS.t0=e.timeStamp;TS.mvd=0;const rc=zone.getBoundingClientRect();base.style.left=(t.clientX-rc.left)+'px';base.style.top=(t.clientY-rc.top)+'px';base.classList.add('on');mv(t)}}e.preventDefault()};
 const move=e=>{for(const t of e.changedTouches)if(t.identifier===TS.id)mv(t);e.preventDefault()};
 /* a quick tap that never moved is not a stick: it goes to the picture, so you can tap a teammate under your thumb's zone. Timed by the touches' own timestamps, so a slow frame can't turn a tap into a hold */
 const end=e=>{for(const t of e.changedTouches)if(t.identifier===TS.id){if(e.timeStamp-TS.t0<260&&TS.mvd<9)tap(t.clientX,t.clientY);touchDrop(1)}e.preventDefault()};
 zone.addEventListener('touchstart',st,{passive:false});zone.addEventListener('touchmove',move,{passive:false});zone.addEventListener('touchend',end,{passive:false});zone.addEventListener('touchcancel',end,{passive:false});
 {const rz=document.getElementById('rzone'),rb=document.getElementById('rbase'),rn=document.getElementById('rnub');
  /* the right stick floats too: wherever your thumb lands is the middle, so a flick from anywhere reads true */
  const rmv=t=>{let dx=t.clientX-TS.rox,dy=t.clientY-TS.roy;TS.rmvd=Math.max(TS.rmvd||0,hyp(dx,dy));const l=hyp(dx,dy),mx=38;if(l>mx){dx=dx/l*mx;dy=dy/l*mx}TS.rx=dx/mx;TS.ry=dy/mx;rq(TS.rx,TS.ry);rn.style.transform='translate('+dx+'px,'+dy+'px)'};
  const rs=e=>{woke();for(const t of e.changedTouches)if(TS.rid<0){TS.rid=t.identifier;TS.rox=t.clientX;TS.roy=t.clientY;TS.rt0=e.timeStamp;TS.rmvd=0;const rc=rz.getBoundingClientRect();rb.style.left=(t.clientX-rc.left)+'px';rb.style.top=(t.clientY-rc.top)+'px';rb.classList.add('on');rmv(t)}e.preventDefault()},rm=e=>{for(const t of e.changedTouches)if(t.identifier===TS.rid)rmv(t);e.preventDefault()},
   re=e=>{for(const t of e.changedTouches)if(t.identifier===TS.rid){if(e.timeStamp-TS.rt0<260&&TS.rmvd<9)tap(t.clientX,t.clientY);touchDrop(2)}e.preventDefault()};
  rz.addEventListener('touchstart',rs,{passive:false});rz.addEventListener('touchmove',rm,{passive:false});rz.addEventListener('touchend',re,{passive:false});rz.addEventListener('touchcancel',re,{passive:false})}
 /* iOS can lose a lift (a control hidden under the finger, a system swipe): when the last finger leaves the glass nothing is held,
    and a stick whose finger is no longer down lets go the moment a new finger lands */
 const allUp=()=>{touchDrop(3);for(const k in TS.btn)TS.btn[k]=false;for(const el of document.querySelectorAll('.tb.on'))el.classList.remove('on')};
 const sweep=e=>{if(!e.touches||!e.touches.length){allUp();return}const ids=[...e.touches].map(t=>t.identifier);if(TS.id>=0&&!ids.includes(TS.id))touchDrop(1);if(TS.rid>=0&&!ids.includes(TS.rid))touchDrop(2)};
 document.addEventListener('touchend',sweep);document.addEventListener('touchcancel',sweep);
 zone.addEventListener('touchstart',sweep,{capture:true});document.getElementById('rzone').addEventListener('touchstart',sweep,{capture:true});
 addEventListener('blur',allUp);document.addEventListener('visibilitychange',()=>{if(document.hidden)allUp()});
 document.addEventListener('gesturestart',e=>e.preventDefault());
 for(const el of document.querySelectorAll('[data-b]')){const b=el.dataset.b;
  const on=e=>{woke();TS.btn[b]=true;TS.latch[b]=true;el.classList.add('on');e.preventDefault()},off=e=>{TS.btn[b]=false;el.classList.remove('on');e.preventDefault()};
  el.addEventListener('touchstart',on,{passive:false});el.addEventListener('touchend',off,{passive:false});el.addEventListener('touchcancel',off,{passive:false});
   /* the phone's SHOOT reads a swipe across it: ◀▶ deke, ▼ toe drag, ▲ lets the shot go now. A swipe is not a shot: the hold drops quietly */
   if(b==='b'){const sw0=e=>{const t=e.changedTouches[0];TS.bid=t.identifier;TS.bx=t.clientX;TS.by=t.clientY;TS.bsw=false};
    const swm=e=>{if(TS.bsw)return;for(const t of e.changedTouches)if(t.identifier===TS.bid){const dx=t.clientX-TS.bx,dy=t.clientY-TS.by;if(hyp(dx,dy)<26)continue;TS.bsw=true;TS.btn.b=false;TS.lsw=(dx<0?'◀':'▶')+'/'+(dy<0?'▲':'▼')+Math.round(hyp(dx,dy));el.classList.remove('on');
     const d=Math.abs(dx)>Math.abs(dy)*.9?(dx<0?'L':'R'):dy>0?'D':'U';if(d!=='U')TS.sw={d,t:e.timeStamp}}e.preventDefault()};
    el.addEventListener('touchstart',sw0,{passive:false});el.addEventListener('touchmove',swm,{passive:false})}}
 /* taps and clicks on the picture: menus read them as hit boxes */
 const tap=(cx,cy)=>{const rc=stage.getBoundingClientRect();tapXY={x:(cx-rc.left)/rc.width*VW,y:(cy-rc.top)/rc.height*VH};audioWake();IN.any=true};
 stage.addEventListener('touchstart',e=>{woke();const t=e.changedTouches[0];if(t)tap(t.clientX,t.clientY);e.preventDefault()},{passive:false});
 stage.addEventListener('mousedown',e=>tap(e.clientX,e.clientY));
 if('ontouchstart' in window||navigator.maxTouchPoints>0)document.body.classList.add('touch');
 /* a phone or tablet (coarse pointer) talks touch from the first frame: hints, HUD and the fight bar say what to do with thumbs, not keys */
 if(matchMedia&&matchMedia('(pointer:coarse)').matches)IN.touch=true}
const axis=v=>Math.abs(v)<.2?0:v;
function pollInput(dt){const F=DEVF||devP1(),K=F.kb?KEYS:NOK;
 let mx=(K.KeyD?1:0)-(K.KeyA?1:0),my=(K.KeyS?1:0)-(K.KeyW?1:0),rx=0,ry=0;const two=S.set.ctl!==1&&inPlay(),ax_=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0),ay_=(K.ArrowDown?1:0)-(K.ArrowUp?1:0);
 if(two){rx=ax_;ry=ay_}else{mx=clamp(mx+ax_,-1,1);my=clamp(my+ay_,-1,1)}
 if(F.touch){if(TS.rq.length){const s=TS.rq.shift();rx=s.x;ry=s.y}else if(TS.rid>=0){rx=TS.rx;ry=TS.ry}}
 const c={a:!!(K.KeyK||K.KeyX||K.KeyE),b:!!(K.KeyJ||K.KeyZ||K.Space),sp:!!(K.KeyL||K.KeyC),sup:!!(K.KeyI||K.KeyV||K.KeyQ),dash:!!(K.ShiftLeft||K.ShiftRight),start:!!(K.Enter||K.KeyP),back:!!(K.Escape||K.Backspace)};
 if(F.touch){if(TS.id>=0||TS.x||TS.y){mx=axis(TS.x);my=axis(TS.y)}
 const L=TS.latch;for(const b of['a','b','sp','sup','dash','start'])if(TS.btn[b]||L[b])c[b]=true;TS.latch={}}
 const pads=navigator.getGamepads?navigator.getGamepads():[];
 /* on the ice with two sticks, a pad is NHL 14's Skill Stick layout button for button (the manual's Complete Controls):
    RT pass/switch · RB saucer, drop pass (tap with the move stick let go), dump (hold + RS up), poke · LB deke modifier, one-touch
    dekes, block pass · LT tap spin, hold vision/skate backwards · A hold protect puck, stick lift · Y instigate (and our SUPER)
    click LS hustle · click RS fake shot, hip check · D-pad quick plays · LB + RB held: drop to block · fights: LT grab, RT hold block, RT tap dodge */
 const nhl=two&&SCR==='match',FG=GM&&GM.fight,fme=!!(FG&&GM.P&&((COUCHP>=0?COUCHP:GM.you)===FG.a||(COUCHP>=0?COUCHP:GM.you)===FG.b)),PX={on:0,rb:0,lt:0,a:0,r3:0,rt:0,du:0,dd:0,dl:0,dr:0};
 for(let i=0;i<pads.length&&i<4;i++){const p=pads[i];if(!p||!p.connected||!F.pad(i))continue;const B=n=>!!(p.buttons[n]&&(p.buttons[n].pressed||p.buttons[n].value>.5));
   if(p.buttons.some(b=>b&&(b.pressed||b.value>.5))||p.axes.some(a=>Math.abs(a)>.5))IN.dev='pad';
  const ax=axis(p.axes[0]||0),ay=axis(p.axes[1]||0);if(ax||ay){mx=ax;my=ay}
  if(nhl){if(B(0)||B(9))IN.any=true;{const qx=axis(p.axes[2]||0),qy=axis(p.axes[3]||0);if(qx||qy){rx=qx;ry=qy}}
   const lt=B(6)||!!(p.buttons[6]&&p.buttons[6].value>.3);PX.on=1;PX.rb|=B(5);PX.lt|=lt;PX.a|=B(0);PX.r3|=B(11);PX.rt|=B(7);PX.du|=B(12);PX.dd|=B(13);PX.dl|=B(14);PX.dr|=B(15);
   if(fme){if(B(7))c.sp=true;if(lt)c.dash=true;if(B(3))c.sup=true}
   else{if(B(7))c.a=true;if(B(10))c.dash=true;if(B(4))c.sp=true;if(B(3))c.sup=true}
   if(B(9))c.start=true;continue}
  if(B(14)||B(15))mx=(B(15)?1:0)-(B(14)?1:0);if(B(12)||B(13))my=(B(13)?1:0)-(B(12)?1:0);
  if(B(0))c.a=true;if(B(2))c.b=true;if(B(3)){if(two)c.sup=true;else c.sp=true}if(B(1)){c.back=true;if(inPlay())c.sp=true}{const qx=axis(p.axes[2]||0),qy=axis(p.axes[3]||0);if(qx||qy){rx=qx;ry=qy}}
  if(two){if(B(7))c.a=true;if(B(5))c.b=true;if(B(6)||B(10))c.dash=true;if(B(4))c.sp=true}else{if(B(5)||B(7))c.dash=true;if(B(4)||B(6))c.sup=true}if(B(9))c.start=true;if(B(8))c.back=true;
  if(B(0)||B(9))IN.any=true}
 {const O=IN.px||{},X=IN.px={on:PX.on};for(const k of['rb','lt','a','r3','rt','du','dd','dl','dr']){const n=!!PX[k],o=!!O[k];X[k]=n;X[k+'Pr']=n&&!o;X[k+'Rel']=!n&&o;X[k+'T']=n?(o?(O[k+'T']||0)+dt:0):(O[k+'T']||0)}X.rbUsed=X.rbPr?false:!!O.rbUsed;X.ltUsed=X.ltPr?false:!!O.ltUsed}
 const l=hyp(mx,my);if(l>1){mx/=l;my/=l}IN.mx=mx;IN.my=my;{const rl=hyp(rx,ry);if(rl>1){rx/=rl;ry/=rl}IN.rx=rx;IN.ry=ry}
 c.left=mx<-.5;c.right=mx>.5;c.up=my<-.5;c.down=my>.5;
 for(const b of BTN){IN.cur[b]=!!c[b];IN.pr[b]=IN.cur[b]&&!IN.prev[b];IN.rl[b]=!IN.cur[b]&&IN.prev[b];IN.prev[b]=IN.cur[b]}
 const dir=c.up?'up':c.down?'down':c.left?'left':c.right?'right':'';
 if(dir&&dir===IN.repDir){IN.rep-=dt;if(IN.rep<=0){IN.rep=.13;IN.rp=dir}else IN.rp=''}else{IN.repDir=dir;IN.rep=.36;IN.rp=''}
 edgeAdd()}
/* v0.72 every press reaches the game exactly once. The screen draws at its own rate (60, 120, 144 Hz) and the game steps at 60, so a press can land on a
   frame with no step in it, and a slow frame can have several. Presses, releases, menu repeats and the pad's own edges (RB down, LT up...) wait in
   IN.pend until the next step takes them, and only that step sees them. Each couch player's IN has its own */
function edgeAdd(){const E=IN.pend||(IN.pend={pr:{},rl:{},px:{},rp:''});for(const b of BTN){if(IN.pr[b])E.pr[b]=1;if(IN.rl[b])E.rl[b]=1}if(IN.rp)E.rp=IN.rp;
 const X=IN.px;if(X)for(const k in X)if(X[k]===true&&(k.endsWith('Pr')||k.endsWith('Rel')))E.px[k]=1}
/* n: which step of this frame; wait: the game is frozen on a hit, so keep them for when it moves again */
function edgeTake(I,n,wait){const E=I.pend;if(!E)return;const go=n===0&&!wait;for(const b of BTN){I.pr[b]=go&&!!E.pr[b];I.rl[b]=go&&!!E.rl[b]}I.rp=go?E.rp:'';
 const X=I.px;if(X)for(const k in X)if(k.endsWith('Pr')||k.endsWith('Rel'))X[k]=go&&!!E.px[k];if(go)I.pend={pr:{},rl:{},px:{},rp:''}}
const pressed=b=>IN.pr[b]||IN.rp===b;
