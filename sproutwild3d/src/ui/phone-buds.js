/* BUDDIES on Will's phone: two taps and they change places, wherever you are. docs/COMPUTER.md G, LORE 'TRANSFER BUDDIES BY PHONE'.
   The swap itself is G.party.swap, the same one the pause menu uses, and it happens at the first moment: whatever cuts the show, nobody is doubled and nobody is gone.
   createBuds(G,U,S) -> {page({want}), send(pi,bi) (tests), showing, update(dt), finish()}
     want: a BOND ability (DIG), a species, or a type name: those come first and are marked
   The show, under two seconds, any press ends it: a bar runs to 99 and hangs (that is where the two bodies are made), the phone goes down to his hand, one is sucked in, the other comes out of the glass backside first. */
import {THREE,clamp,lerp,damp} from '../core/kit.js';import {TYPES,sp} from '../core/data.js';import {icon,has} from './ui-art.js';
const ease=k=>k*k*(3-2*k),AB=/^(DIG|DASH|GLIDE|SWIM|CLIMB|SMASH|GLOW)$/;
export function createBuds(G,U,S){const {h,nav,snd}=U,d=()=>G.save.d,nm=b=>b.nick||b.sp;let sel=null,want='',X=null;
 const fits=b=>{if(!want)return false;const s=sp(b.sp);return AB.test(want)?s.bond===want:s.id===want||s.t.some(t=>TYPES[t].n===want)};
 const order=()=>d().box.map((b,i)=>({b,i})).sort((x,y)=>fits(y.b)-fits(x.b)||y.b.lv-x.b.lv||x.i-y.i);
 const max=b=>G.party.stats(b).hp,card=(b,from,i)=>{const s=sp(b.sp),k=b.hp/max(b),on=sel&&sel.from===from&&sel.i===i,c=h('button.bdc'+(on?'.sel':'')+(fits(b)?'.fit':'')+(b.hp<=0?'.ko':''),{f:1,key:from+i,go:()=>tap(from,i)},[h('div.p',{style:'--l:'+TYPES[s.t[0]].l+';--d:'+TYPES[s.t[0]].d},[U.photos.pic(b.sp,132)]),h('b'+(nm(b).length>(from==='box'?7:8)?'.lg':''),{text:nm(b)}),h('span',{html:`<i class="num">Lv ${b.lv}</i>${s.bond&&has(s.bond)?icon(s.bond):''}`}),h('div.hpb',{},[h('u',{style:`transform:scaleX(${clamp(k,0,1).toFixed(3)});background:${k<.25?'#ff6a4a':k<.5?'#ffd23f':'#7ee787'}`})])]);if(from==='party'&&i===d().lead)c.append(h('em',{html:icon('star')}));return c};
 function page(o={}){if(o.want!==undefined)want=String(o.want||'').toUpperCase();if(!o.keep)sel=null;const D=d(),room=D.party.length<3,p=D.party,B=order(),cards=[];
  for(let i=0;i<3;i++)cards.push(p[i]?card(p[i],'party',i):h('div.bdc.nil',{},[h('div.p',{html:''}),h('b',{text:'free'})]));
  const tip=!p.length&&!B.length?'Nobody yet. Show one the light.':sel?(sel.from==='party'?'Now somebody from home.':'Who goes home for it?'):!B.length?'Nobody is at home. They are all here.':room?'There is room. Tap one at Sunkeep.':'Tap one here, then one there.';
  const e=h('div.ph-pg.bds',{},[h('div.ph-t',{html:'Buddies'+(want?`<small class="wt">${has(want)?icon(want):''}The job wants ${want}</small>`:`<small>${p.length+B.length} of them</small>`)}),h('div.bdl',{text:'WITH YOU'}),h('div.bdr',{},cards),h('div.bdt',{},[h('span',{text:tip}),sel&&sel.from==='party'&&p.length>1?h('button.obt',{f:1,key:'home',text:'SEND HOME',go:()=>send(sel.i,-1)}):null]),
   h('div.bdl',{html:'AT SUNKEEP'+(B.length?`<small>${B.length}</small>`:'')}),h('div.bdg',{},B.map(x=>card(x.b,'box',x.i)))]);return e}
 function redraw(key){const m=S.main;if(!m||S.page!=='buds')return;const old=m.querySelector('.bds'),y=old?old.scrollTop:0;m.replaceChildren(page({keep:1}));const e=m.querySelector('.bds');e.classList.add('still');e.scrollTop=y;nav.cur=null;const L=nav.list(),f=L.find(q=>q._key===key)||L.find(q=>m.contains(q));if(f){nav.focusEl(f,true);if(U.touch())f.classList.remove('on')}}
 function tap(from,i){const D=d();if(X)return;
  if(from==='box'&&D.party.length<3){send(D.party.length,i);return}
  if(!sel||sel.from===from){const same=sel&&sel.i===i;sel=same?null:{from,i};snd('tick',{vol:.6});const L=order();redraw(same?from+i:from==='party'?(L[0]?'box'+L[0].i:from+i):'party'+d().lead);return}
  send(from==='party'?i:sel.i,from==='box'?i:sel.i)}
 /* pi: who goes (or the free place), bi: who comes, -1: only home */
 function send(pi,bi){const D=d(),P=G.player,B=G.battle;if(X||B&&(B.active||B.guardian)||P.bonded||P.dead||G.story&&G.story.busy)return false;const out=D.party[pi]||null,inn=bi>=0?D.box[bi]:null;if(!out&&!inn||!inn&&D.party.length<2)return false;const lead0=G.party.lead;
  if(inn)G.party.swap(pi,bi);else{/* one goes home and nobody comes: the last one beside you never does */D.party.splice(pi,1);D.box.push(out);if(D.lead>pi||D.lead>=D.party.length)D.lead=Math.max(0,D.lead-1);G.emit('lead',G.party.lead)}
  sel=null;const first=!S.line.D.mailed;S.line.D.mailed=(S.line.D.mailed||0)+1;if(out&&(first||Math.random()<.2))S.line.tell('mailed',{s:sp(out.sp).id[0]+sp(out.sp).id.slice(1).toLowerCase()});G.emit('mailed',{in:inn,out});
  start(inn,out,lead0);return true}
 /* ---- the show ---- */
 const v=new THREE.Vector3(),hand=new THREE.Vector3(),gate={x:0,y:0,z:0};
 function start(inn,out,lead0){const n=(inn||out),bar=h('div.bdx',{},[h('div.pp',{},[out?U.photos.pic(out.sp,132):h('i'),h('span',{html:'<svg viewBox="0 0 60 30"><path d="M4 15h44M38 5l12 10-12 10" fill="none" stroke="#fff3b0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'}),inn?U.photos.pic(inn.sp,132):h('i')]),h('b',{text:(inn?'SENDING ':'SENDING HOME ')+nm(n)+'...'}),h('div.bb',{},[h('u')]),h('em.num',{text:'0%'})]);
  X={inn,out,t:0,bar,u:bar.querySelector('u'),n:bar.querySelector('em'),was:!!lead0&&out===lead0&&G.battle.buddy&&G.battle.buddy.out};S.scr.append(bar);snd('sending',{vol:.6});S.lock(true)}
 function bodies(){const P=G.player,B=G.battle.buddy,a0=S.ang||0,tall=innerWidth<innerHeight,mk=b=>{const m=G.creatures.make(b.sp,{dark:0});m.update&&m.update(.03);return m};
  /* where it lands: a step towards you, beside him, and in the picture however you hold it. w: to the right of the picture, f: nearer */const spot=(w,f)=>{const x=P.pos.x+Math.sin(a0)*f+Math.cos(a0)*w,z=P.pos.z+Math.cos(a0)*f-Math.sin(a0)*w;return new THREE.Vector3(x,G.world.groundAt(x,z,P.pos.y+1),z)};
  const s0=B&&B.out&&B.model;if(X.out){X.mo=mk(X.out);X.po=spot(tall?-.56:-1.2,.5);X.mo.root.position.copy(X.po)}
  if(X.inn){X.mi=mk(X.inn);X.pi=spot(tall?.4:1.15,.45);X.mi.root.visible=false}
  if(s0){X.hid=B.model.root;X.hid.visible=false}X.g=new THREE.Vector3(P.pos.x,P.pos.y,P.pos.z);S.down();X.up=1}
 /* it fits out of the hand and into the hand: how big it may be there */
 const inHand=m=>.1/Math.max(.4,m.height||1);
 function anim(dt){const p=S.H.prop;if(p){p.updateWorldMatrix(true,false);hand.setFromMatrixPosition(p.matrixWorld)}else hand.set(X.g.x,X.g.y+1.05,X.g.z);const t=X.t-.62,face=Math.atan2(G.camera.position.x-X.g.x,G.camera.position.z-X.g.z);
  if(X.hid)X.hid.visible=false;
  if(X.mo){const k=clamp((t-.12)/.3,0,1),m=X.mo.root;if(!X.s1&&t>.1){X.s1=1;snd('suckin',{vol:.8})}m.visible=k<1;const e=k*k;v.copy(X.po).lerp(hand,e);v.y+=Math.sin(e*Math.PI)*.35;m.position.copy(v);const s=lerp(1,inHand(X.mo),e);m.scale.set(s*(1-.35*Math.sin(k*3.1)),s*(1+.6*Math.sin(k*3.1)),s);m.rotation.set(-1.2*e,face+e*5,0);X.mo.setMove(k>0?5:0,{air:k>0});X.mo.update(dt)}
  if(X.mi){const t0=X.mo?.42:.12,q=t-t0,m=X.mi.root;if(q>=0){m.visible=true;/* the backside, for a moment longer than anybody wants. Then all of it */const stuck=clamp(q/.2,0,1),fly=ease(clamp((q-.2)/.3,0,1)),s=lerp(lerp(.05,.38,stuck),1,fly);if(!X.s2){X.s2=1;snd('popout',{vol:.95});G.input.rumble&&G.input.rumble(.5,.15);G.audio.voice&&setTimeout(()=>{try{G.audio.voice(X&&X.inn?X.inn.sp:'','ask',{pos:G.player.pos})}catch(e){}},260)}
    v.copy(hand);v.y-=.12*stuck*(1-fly);v.lerp(X.pi,fly);v.y+=Math.sin(fly*Math.PI)*.55;m.position.copy(v);const wob=q<.2?Math.sin(q*70)*.12:0,land=clamp((q-.5)/.22,0,1),sq=land>0&&land<1?Math.sin(land*Math.PI)*.3:0;m.scale.set(s*(1+sq*.6),s*(1-sq),s*(1+sq*.6));
    /* backside to you, then it turns round in the air, lands, and shakes the phone off */const sh=q>.62?Math.sin((q-.62)*46)*.34*Math.max(0,1-(q-.62)/.5):0;m.rotation.set(lerp(.5,0,fly)+wob,face+Math.PI*(1-fly)+sh,wob*.8);if(q>.5&&!X.s3){X.s3=1;snd('land',{vol:.5});G.fx.burst('puff',X.pi,{n:7,size:.6,color:'#f4f4ea'});X.mi.play&&X.mi.play('happy')}X.mi.setMove(0,{air:q<.5});X.mi.update(dt)}}
  return X.mi?(X.mo?1.34:1.05):.5}
 function finish(){if(!X)return;const x=X;X=null;x.bar.remove();for(const m of[x.mo,x.mi])if(m){m.dispose?m.dispose():m.root.removeFromParent()}if(x.hid)x.hid.visible=true;S.lock(false);
  /* the one that walks with you now stands where it came out */const B=G.battle.buddy,L=G.party.lead;if(L&&x.inn===L&&L.hp>0&&x.pi&&B&&B.come){if(B.out)B.away(true);B.come(L,true);const P=G.player,a=x.pi||P.pos;B.pos.set(a.x,a.y,a.z);B.yaw=Math.atan2(P.pos.x-a.x,P.pos.z-a.z);if(B.model){B.model.root.position.copy(B.pos);B.model.root.rotation.y=B.yaw}}
  else if(x.inn&&x.pi&&G.fx){G.fx.burst('light',x.pi,{n:10,size:.7});snd('recall',{vol:.5})}
  if(S.on)S.close(true)}
 return{page,send,finish,tap,redraw,get showing(){return X},get want(){return want},
  update(dt){if(!X)return;const x=X;x.t+=dt;const k=x.t<.3?x.t/.3*.99:x.t<.56?.99:1;x.u.style.transform='scaleX('+k.toFixed(3)+')';x.n.textContent=Math.floor(k*100)+'%';if(!x.up){if(x.t>.42){try{bodies()}catch(e){console.error('mail',e);finish()}}return}if(x.t>.62){const T=anim(dt);if(X&&x.t-.62>T)finish()}}}}
