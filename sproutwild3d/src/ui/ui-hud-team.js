/* Your other two, in a fight: their faces stand beside the moves. A tap sends one in. The ring round a face is its health, and it empties when it has just been
   out and fills again while it rests; grey means it cannot stand. Out of a fight the same thing hides in your buddy's own face at the top left: a tap makes the
   next one walk with you, holding it opens BUDDIES. And the two short tips of the first fight, one at a time, each once ever.
   createTeam(G,U,{...}) -> {update(dt,fight,foe), layout(o), rects, faces}
   The fight itself is G.battle.tag(i), tagRest(i) 1..0 and tagNext(); i is the place in G.party.list. Without them a tap just changes who leads. */
import {TYPES,MOVES,effect,sp} from '../core/data.js';import {icon} from './ui-art.js';
const HOLD=.4,SLIP=28;
const CSS=`
.tf{position:absolute;width:56px;height:56px;pointer-events:auto;touch-action:none;transition:transform .26s cubic-bezier(.2,2.4,.4,1),opacity .2s}
.tf .c{position:absolute;inset:4px;border-radius:50%;background:radial-gradient(circle at 50% 38%,var(--l,#a8c8e8),var(--d,#26344a));box-shadow:0 3px 0 rgba(20,16,30,.55)}
.tf .c canvas{position:absolute;left:5px;top:4px;width:38px;height:38px}.tf svg.ring{position:absolute;inset:2px}
.tf .lv{position:absolute;right:0;bottom:0;background:var(--gold);color:var(--ink);border:2px solid var(--ink);border-radius:9px;font-size:10.5px;font-weight:900;line-height:1;padding:1.5px 3.5px;min-width:18px;text-align:center}
.tf .up{position:absolute;left:-2px;top:0;width:20px;height:20px;border-radius:50%;background:var(--leaf);border:2px solid var(--ink)}.tf .up svg{width:100%;height:100%}
.tf .key{position:absolute;left:15px;bottom:-10px;min-width:21px;height:20px;font-size:11px;padding:0 4px;border-width:1.5px;border-bottom-width:3px}
.tf.rest .c canvas{opacity:.55}.tf.rest .up,.tf.ko .up{display:none}.tf.ko .c{filter:grayscale(1) brightness(.62)}.tf.ko .lv{background:#8a93a0}
.tf.down{transform:scale(.84);transition-duration:.05s}
.tf.go:after{content:"";position:absolute;inset:0;border-radius:50%;border:4px solid var(--gold);pointer-events:none;animation:pls .9s infinite cubic-bezier(.2,.6,.4,1)}
.st .face{touch-action:none;transition:transform .26s cubic-bezier(.2,2.4,.4,1)}.st .face.down{transform:scale(.88);transition-duration:.05s}.st .face:after{content:"";position:absolute;inset:-7px -4px -9px -8px}
.st .face .swp{position:absolute;left:-6px;bottom:-4px;width:22px;height:22px;border-radius:50%;background:var(--cream);border:2px solid var(--ink);display:grid;place-items:center}.st .face .swp svg{width:15px;height:15px}
/* the counter gives way on the narrowest screens, and the free move's words stand beside the moves where there is no room over them */
.sq.sm .c,.sq.sm .pips{display:none}.hud .moves.col.sw .free{right:calc(100% + 8px);bottom:auto;top:6px}
.btip{position:absolute;display:flex;align-items:center;gap:7px;width:max-content;max-width:196px;background:var(--paper);color:#2c2430;border:2.5px solid var(--ink);border-radius:13px;padding:6px 12px 7px 8px;font-size:14px;font-weight:800;line-height:1.16;box-shadow:inset 0 -3px 0 var(--paper2),0 3px 0 rgba(20,16,30,.5);z-index:3;pointer-events:none;animation:btip .34s cubic-bezier(.2,1.6,.5,1)}
.btip svg{width:26px;height:26px;animation:btap .7s infinite alternate ease-in-out}
.btip:after{content:"";position:absolute;width:12px;height:12px;background:var(--paper2);border:solid var(--ink);border-width:0 2.5px 2.5px 0;transform:rotate(45deg);right:30px;bottom:-8.5px}
.btip.nt:after{display:none}.btip.sd{max-width:158px;font-size:13px}.btip.sd:after{right:-8px;bottom:auto;top:calc(50% - 6px);transform:rotate(-45deg);background:var(--paper)}
@media (orientation:landscape) and (max-height:340px){#ui .gb .ph{margin-top:3px;padding:1px 8px 2px;line-height:1.12}}
@keyframes btip{from{transform:translateY(10px) scale(.7);opacity:0}}@keyframes btap{to{transform:translateY(3px) scale(.88)}}`;
const UP='<svg viewBox="0 0 16 16"><path d="M8 3.200 13 11.200H3Z" fill="#14301c"/></svg>';
export function createTeam(G,U,{el,CL,T,HT,ST,setRing,ringSvg,face,mark}){const {h,snd}=U,P=()=>G.player,B=()=>G.battle;
 el.append(Object.assign(document.createElement('style'),{textContent:CSS}));
 const list=()=>G.party.list||[],leadAt=()=>Math.max(0,list().indexOf(G.party.lead)),rest=i=>{try{return B().tagRest?Math.max(0,Math.min(1,B().tagRest(i)||0)):0}catch(e){return 0}};
 const next=()=>{const L=list(),at=leadAt();try{if(B().tagNext)return B().tagNext()}catch(e){}for(let k=1;k<L.length;k++){const j=(at+k)%L.length;if(L[j].hp>0)return j}return-1};
 const others=()=>{const L=list(),at=leadAt();for(let i=0;i<L.length;i++)if(i!==at&&L[i].hp>0)return true;return false};
 const pop=(e,f)=>{try{e.animate(f,{duration:300,easing:'cubic-bezier(.2,1.5,.5,1)'})}catch(x){}},BUMP=[{transform:'scale(.6)'},{transform:'scale(1.16)',offset:.6},{transform:'scale(1)'}],NO=[{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}];
 function send(i){const b=list()[i];if(!b||!G.playing)return false;let ok=false;if(B().tag){try{ok=B().tag(i)}catch(e){console.error('tag',e)}}else if(b.hp>0&&!P().bonded){G.party.setLead(i);ok=true}return ok}
 /* a finger on a round face: down squeezes it, up near the same place is a tap. Works with the other thumb on the stick, and never turns the camera */
 function press(e,tap,down){e.addEventListener('pointerdown',v=>{if(e._id!=null)return;e._id=v.pointerId;e._x=v.clientX;e._y=v.clientY;try{e.setPointerCapture(v.pointerId)}catch(x){}CL(e,'down',1);down&&down();v.preventDefault()});
  const up=v=>{if(e._id!==v.pointerId)return;e._id=null;CL(e,'down',0);if(v.type==='pointerup'&&Math.hypot(v.clientX-e._x,v.clientY-e._y)<SLIP)tap()};for(const t of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(t,up);e.addEventListener('contextmenu',v=>v.preventDefault())}
 /* ---- the two faces ---- */
 const F=[0,1].map(()=>{const pic=U.photos.pic('CUYAPUP',114),c=h('div.c',{},[pic]),ring=h('div',{html:ringSvg(22,4,'#7ee787')}),lv=h('div.lv.num'),up=h('div.up.off',{html:UP}),k=h('span'),b=h('button.tf.off',{},[c,ring,lv,up,k]),f={b,pic,c,ring:ring.querySelector('.v'),lv,up,k,uid:null,i:-1,was:0,sig:''};
  press(b,()=>{if(f.i<0)return;if(send(f.i)){used=true;pop(b,BUMP)}else{/* a face that still rests is told so by the fight's own sound */if(!B().tag||!rest(f.i))snd('no',{vol:.6});pop(b,NO)}});el.append(b);return f});
 let used=false;
 /* the one that came out takes the place of the one that went in; the other stays where your thumb knows it */
 function seats(){const L=list(),at=leadAt();for(const f of F)if(f.uid!==null&&!L.some((b,i)=>i!==at&&b.uid===f.uid))f.uid=null;for(let i=0;i<L.length&&i<3;i++){if(i===at||F.some(f=>f.uid===L[i].uid))continue;const f=F.find(f=>f.uid===null);if(f){f.uid=L[i].uid;f.sig=''}}
  /* one alone stands in the near place */if(F[0].uid===null&&F[1].uid!==null){F[0].uid=F[1].uid;F[1].uid=null;F[0].sig=F[1].sig=''}for(const f of F)f.i=f.uid===null?-1:L.findIndex(b=>b.uid===f.uid)}
 function faces(on,foe){if(on)seats();const n=on?next():-1,free=on&&!(G.party.lead&&G.party.lead.hp>0),/* under a dark shield nobody's blow is a good one */ft=foe&&!(B().shielded&&B().shielded(foe))&&sp(foe.sp);
  for(const f of F){const b=on&&f.i>=0?list()[f.i]:null;CL(f.b,'off',!b);if(!b)continue;const m=G.party.stats(b).hp,k=b.hp/m,ko=!(b.hp>0),r=rest(f.i),key=!U.touch()&&f.i===n;
   const sig=b.uid+b.sp+b.lv+(ft?ft.id:'')+(b.mv||'');if(f.sig!==sig){f.sig=sig;if(f.pic._id!==b.sp)U.photos.put(f.pic,b.sp);const t=TYPES[(sp(b.sp)||{t:[4]}).t[0]];ST(f.c,'--l',t.l);ST(f.c,'--d',t.d);T(f.lv,b.lv);f.b.setAttribute('aria-label','Send in '+(b.nick||b.sp));
    CL(f.up,'off',!(ft&&G.party.moves(b).some(id=>MOVES[id].p&&effect(MOVES[id].t,ft.t)>1.2)))}
   CL(f.b,'ko',ko);CL(f.b,'rest',r>0&&!ko);setRing(f.ring,22,ko?0:r>0?1-r:1);ST(f.ring,'stroke',r>0?'#c8d4e0':k<.25?'#ff6a4a':k<.5?'#ffd23f':'#7ee787');if(f.was>0&&r===0&&!ko){pop(f.b,BUMP);snd('tick',{vol:.5})}f.was=ko?0:r;CL(f.b,'go',!ko&&r===0&&(free||tip.k==='face'));
   const ks=key?G.input.device:'';if(f.k._k!==ks){f.k._k=ks;f.k.replaceChildren(...(ks?[U.cap('swap')]:[]))}}}
 /* ---- your buddy's face, top left ---- */
 const swp=h('div.swp.off',{html:icon('swap')});face.append(swp);let held=-1;const can=()=>!P().bonded&&!P().dead&&!P().frozen&&others();
 press(face,()=>{const was=held;held=-1;if(was<0||!G.playing||!G.party.lead)return;if(can()){G.input.pulse('swap')}else{U.menu.open('buddies');U.eat()}},()=>{held=0});
 function hold(dt){if(held<0)return;if(face._id==null){held=-1;return}if((held+=dt)<HOLD||!G.playing)return;held=-1;face._id=null;CL(face,'down',0);if(G.party.lead){U.menu.open('buddies');U.eat()}}
 G.on('lead',()=>{if(G.playing){pop(face,BUMP);mark()}});
 /* ---- two tips, once each ---- */
 const tx=h('span'),box=h('div.btip.off',{},[h('span',{html:icon('tick')}),tx]),tip={k:'',t:0,wait:1.2,did:false};el.append(box);let L=null;
 const seen=()=>G.save.d.tips=G.save.d.tips||{};G.on('move',()=>{if(tip.k==='moves')tip.did=true});G.on('tag',()=>{used=true});
 const words=k=>k==='moves'?U.touch()?'Tap a move. Hold it for a big hit.':U.pad()?'Press \u25b2 \u25b6 \u25bc \u25c0 for a move. Hold for a big hit.':'Press 1 to 4 for a move. Hold for a big hit.':U.touch()?'Tap a face to swap.':'Press '+U.cap('swap').textContent+' to swap.';
 function tips(dt,on){const k=seen(),quiet=!on||!G.playing||P().dead||P().frozen||P().aim&&P().aim.active||B().free>0||!!G.ui.talking||!!(G.bond&&G.bond.live)/* one message at a time, and that one is torn */;
  /* somebody who has been out there for a while knows this */if(!k.moves&&G.save.d.shown>=8)k.moves=1;
  if(tip.k){tip.t+=dt;if(tip.t>1.5)k[tip.k]=1;const done=tip.k==='moves'?tip.did:used;if(quiet&&!(P().aim&&P().aim.active)||done&&tip.t>1.3||tip.t>7){if(done)k[tip.k]=1;tip.k='';tip.wait=2.5}}
  else if(on&&(tip.wait-=dt)<=0&&!quiet){const n=!k.moves?'moves':!k.face&&F[0].i>=0&&!used&&next()>=0?'face':'';if(n){tip.k=n;tip.t=0;tip.did=false;used=false;T(tx,words(n));place()}else tip.wait=.5}
  if(!on){tip.wait=1.2;tip.k='';used=false}
  CL(box,'off',!tip.k||quiet);if(tip.k==='moves'&&!quiet)G.ui.pulse('m1',.3)}
 /* ---- where they stand ---- */
 const put=(e,r,b)=>{e.style.right=r+'px';e.style.bottom=b+'px'};
 function place(){if(!L)return;const{R,B,tall,col,touch,mh,fr,fb}=L,m=tip.k!=='face';CL(box,'sd',!tall);
  if(tall)put(box,m||!col?R:R+98,m?B+(touch?98:0)+mh+10+(col?0:touch?64:58):fb[1]+64);
  /* sideways it stands to the left of what it speaks of. Where the moves have the faces in front of them it has no tail, or it would point at a face */
  else if(m&&touch&&col)put(box,R+122,B+236);else put(box,Math.max(fr[0],fr[1])+66,Math.min(fb[0],fb[1])+(fb[0]===fb[1]?6:m?36:18));CL(box,'nt',!tall&&m&&!(touch&&col))}
 return{faces:F.map(f=>f.b),tip:box,get tipping(){return tip.k},
  /* o: {touch,tall,col,tiny,small,short,R,B,mh}. R, B: the safe edges. mh: how high the moves stand */
  layout(o){L=o;const{R,B,touch,tall,col,small,short}=o;let r,b;
   if(touch){r=tall?col?[R+98,R+98]:[R,R+56]:col?[R+120,R+120]:[R+187,R+187];b=tall?col?[B+124,B+182]:[B+207,B+207]:col?[B+118,B+174]:/* lowest screens: a hand lower, so that a Guardian's words fit over them */[B+107,B+163]}
   else if(col){r=[R+120,R+120];b=[B+66,B+130]}else if(small||short){r=[R+122,R+180];b=[B+134,B+134]}else{r=[R,R+58];b=[B+71,B+71]}
   o.fr=r;o.fb=b;F.forEach((f,i)=>put(f.b,r[i],b[i]));place()},
  reset(){tip.k='';tip.wait=1.2;used=false;held=-1;for(const f of F){f.uid=null;f.i=-1;f.was=0;f.sig=''}},
  update(dt,on,foe){hold(dt);CL(swp,'off',!can()||G.mode!=='play');faces(on,foe);tips(dt,on)}}}
