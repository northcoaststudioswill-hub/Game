/* BOND: Will turns to light and you are the buddy. Each species has one ability (species.bond):
   GLIDE high jump, long flight, flaps | SWIM fast, dives, never tires | DIG goes under the ground, hidden and quick, pops up
   DASH very fast, a charge that hits | CLIMB walks up steep rock | SMASH a heavy charge that breaks trees and rocks | GLOW lights the dark, shows hidden things
   ability button = act or throw (jump does the natural thing too; sneak = dive / dig). m1-m4 are the buddy's moves.
   Grown forms can do more, and some bodies have a walk of their own (FORM): player-bond-grown.js. Closeness (buddy.close 0..3): 1 longer bond, 2 quicker refill, 3 it stands by you once a rest.
   Whether it may happen at all is G.bond's business (play/bond.js): B.start asks it. P.tasting: the ten seconds before the patch, faster and stronger, ended by 'torn', never by the button.
   The change itself is only a picture laid over the bond (chg): P.bonded, P.bondModel and the 'bond' event are all set on the first frame, and so is control. */
import {THREE,clamp,damp,part,mesh,ball,GLOWMAT} from '../core/kit.js';import {sp,effect,TYPES} from '../core/data.js';
import {createGrownBond,powers,bondStep,FORM} from './player-bond-grown.js';import {TASTE,FAST,POWER} from './bond.js';
export const DRAIN=45,REFILL=40;
const closeOf=b=>b&&b.close|0,refillOf=b=>closeOf(b)>=2?25:REFILL,NOW={now:true};
/* walk, run, jump speed, label, seconds between uses */
export const KIND={GLIDE:{walk:3.6,run:7.4,jump:12.5,label:'FLAP',cd:.45},SWIM:{walk:3.4,run:7,jump:8.6,label:'DIVE',cd:.4},DIG:{walk:3.6,run:7.2,jump:8.6,label:'DIG',cd:.6},DASH:{walk:4.2,run:12.5,jump:10,label:'CHARGE',cd:1.6},
 CLIMB:{walk:3.6,run:7.2,jump:9.5,label:'LEAP',cd:1.2},SMASH:{walk:3.4,run:7,jump:8,label:'SMASH',cd:2},GLOW:{walk:3.6,run:7.4,jump:9,label:'SHINE',cd:3}};
const POSE={DASH:'b_dash',SMASH:'b_smash',DIG:'b_dig',SWIM:'b_swim',GLIDE:'b_glide',CLIMB:'b_climb',GLOW:'b_glow'};
const IN=.45,OUT=.3,ease=q=>1-(1-q)*(1-q),grow=(q,a,b)=>q<=0?0:q<.62?a+(b-a)*ease(q/.62):q<1?b+(1-b)*(q-.62)/.38:1; /* a, then a little too big (b), then 1 */
export function createPlayerBond(G,P,I){
 const drainOf=b=>P.tasting?TASTE:closeOf(b)>=1?60:DRAIN;let want=0,form=null,model=null,buddy=null,cd=0,glow=null,ping=0,moundT=0,stratT={},hidden=null,pw=powers(''),leaps=0,digK=0,flick=0,restT=0,resting=false,lastBond=9,warmT=0,warmed=0;const v=new THREE.Vector3(),tint=new THREE.Color('#ffe890'),mound=mesh([part(ball(.55,1),'#8a6238',{s:[1,.45,1]}),part(ball(.3,1),'#a0764a',{p:[.32,.1,.2],s:[1,.6,1]}),part(ball(.26,1),'#74502c',{p:[-.34,.08,-.14],s:[1,.6,1]})]);mound.visible=false;G.scene.add(mound);
 const fx=(k,...a)=>{try{return G.fx[k]&&G.fx[k](...a)}catch(e){}},snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}};
 const quick=k=>({...k,walk:k.walk*FAST.walk,run:k.run*FAST.run,jump:k.jump*FAST.jump,cd:k.cd*FAST.cd});
 const B={get model(){return model},burrow:false,charge:null,flaps:0,stood:false,get maxFlaps(){return pw.flaps},get breach(){return pw.breach},get changing(){return chg.on}};
 const big=createGrownBond(G,P,I,{fx,snd,hitAround});B.big=big;
 P.bondEnergy=1;P.tasting=false;P.ability=null;P.abilityReady=1;P.glow=0;P.bondModel=null;P.bondStep=bondStep;
 const stats=()=>G.party.stats(buddy),act=n=>{if(model&&model.play&&!model.play(POSE[P.bondKind]))model.play(n)};
 /* ---- the change. on: 0 none, 1 going in, 2 coming out. ghost: the body you just left. mate: the buddy stepping out of the light beside you ---- */
 const chg={on:0,t:0,cue:0,ghost:null,mate:null,back:false,col:'#ffe890'},WR=P.model.root,goal={pos:P.pos,height:1.8},goal2={pos:new THREE.Vector3(),height:1};
 const actor=()=>{const a=G.battle&&G.battle.C&&G.battle.C.buddy;return a&&a.out&&a.model&&a.model.root?a:null};
 const pop=(m,k)=>{if(m.pop)m.pop(k);else m.root.scale.setScalar(Math.max(.001,k))};
 const streak=(from,to,time)=>{const d=Math.max(.6,v.copy(to.pos).sub(from).length());fx('projectile',{from,target:to,speed:d/time,kind:'light',color:chg.col,size:1.7,arc:Math.min(1.1,.35+d*.12)})};
 function settle(){if(!chg.on)return;if(chg.on===1&&model)pop(model,1);if(chg.ghost)chg.ghost.dispose();if(chg.mate)pop(chg.mate,1);chg.ghost=chg.mate=null;chg.on=0;WR.scale.setScalar(1);WR.visible=!P.bonded}
 function goIn(dt,speed){chg.t+=dt;const t=chg.t,w=t<.21?1-(t/.21)*(t/.21):0,q=clamp((t-.07)/(IN-.07),0,1);
  /* Will, all light, drawn up into it */
  if(w>.04&&!I.camNear){WR.visible=true;WR.scale.set(w*.9+.1*w*w,w*(1+.35*(1-w)),w*.9+.1*w*w);WR.position.y=P.pos.y+I.lift+(1-w)*P.bodyHeight*.55;WR.rotation.set(0,P.yaw+(1-w)*2.2,0);const m=P.model;m.flash&&m.flash();if(dt>0&&m.update){m.setMove(speed,NOW);m.update(dt)}}else{WR.visible=false;WR.scale.setScalar(1)}
  pop(model,Math.max(.001,grow(q,.2,1.12)));if(model.flash)model.flash(tint,t<.17?1:Math.max(0,1-(t-.17)/.3));
  if(chg.cue<1&&t>.07){chg.cue=1;v.copy(P.pos);v.y+=P.bodyHeight*.55;fx('burst','light',v,{color:chg.col,n:20,size:.72})}
  if(chg.cue<2&&t>.27){chg.cue=2;fx('ring',P.pos,{color:chg.col,r:2.2+P.radius*2,t:.45});if(speed<1&&P.grounded&&!B.charge&&!B.burrow&&model.play&&!model.clip)model.play('happy')}
  if(t>=IN){pop(model,1);chg.on=0;WR.scale.setScalar(1);WR.visible=false}}
 /* called by player.js while Will is himself again */
 B.leave=dt=>{if(chg.on!==2)return;chg.t+=dt;const t=chg.t,q=clamp(t/OUT,0,1),s=Math.max(.05,grow(q,.2,1.1)),g=chg.ghost;
  WR.scale.setScalar(s);if(t<.15&&P.model.flash)P.model.flash();if(chg.back)WR.rotation.x=-.34*Math.sin(Math.min(1,q*1.15)*Math.PI);
  if(g){const k=1-t/.14;if(k<=0){g.dispose();chg.ghost=null}else{g.root.position.copy(P.pos);pop(g,k);g.flash&&g.flash(tint,1);g.update&&g.update(dt)}}
  const a=actor(),m=chg.mate;if(m&&(!a||a.model!==m)){pop(m,1);chg.mate=null}else if(m){pop(m,Math.max(.001,grow(clamp((t-.07)/(OUT-.07),0,1),.2,1.12)));m.flash&&m.flash(tint,t<.16?1:Math.max(0,1-(t-.16)/.2))}
  if(t>=OUT)settle()};
 B.start=(b,o)=>{b=b||G.party.lead;if(P.bonded||!b||P.dead||I.seq)return false;if(G.bond&&!(o=G.bond.ask(b,o)))return false;const taste=!!(o&&o.taste);
  if(!(b.hp>0)){G.ui.toast&&G.ui.toast((b.nick||b.sp)+' needs rest first.');return false}
  if(taste)P.bondEnergy=1;if(P.bondEnergy<.25&&!(o&&o.stand)){G.ui.toast&&G.ui.toast('The bond is still gathering light.');return false}
  settle();buddy=b;const s=sp(b.sp),a=actor();pw=powers(b.sp);chg.col=TYPES[s.t[0]].l;tint.set(chg.col);model=G.creatures.make(b.sp,{});model.root.position.copy(P.pos);model.root.rotation.y=P.yaw;P.bonded=b;P.bondModel=model;P.bondKind=s.bond;P.tasting=taste;P.ability=KIND[s.bond];form=FORM[b.sp]||null;{const K0=form?Object.assign({},KIND[s.bond],form):KIND[s.bond];B.spec=taste?quick(K0):K0}B.burrow=false;B.charge=null;B.flaps=0;leaps=0;digK=0;flick=0;resting=false;cd=.2;want=0;lastBond=0;big.quiet();
  P.aim.cancel();P.sneaking=false;P.radius=clamp(model.radius||.45,.32,.85);P.bodyHeight=model.height||1;P.invuln=Math.max(P.invuln,.6);
  chg.on=1;chg.t=0;chg.cue=0;pop(model,.001);
  /* the buddy at your side becomes light and leaps into you */
  if(a&&a.data===b&&a.pos.distanceToSquared(P.pos)<900){const f=a.pos.clone();f.y+=(a.height||1)*.55;fx('burst','light',f,{color:chg.col,n:16,size:.9});goal.height=1.8;streak(f,goal,.11);a.model.root.visible=false}
  if(G.fx.swirl)fx('swirl',model.root,{color:chg.col,r:.55+P.radius*.6,h:Math.max(1.9,P.bodyHeight*1.15),t:.5});else fx('ring',P.pos,{color:chg.col,r:3,t:.5});
  snd('bond',{pos:P.pos});G.input.rumble(.5,.2);
  if(s.bond==='GLOW'){lamp(true);P.glow=16;ping=.6}
  G.emit('bond',{buddy:b});
  if(pw.grown){const F=G.save.d.flags,k=F.bondStep=F.bondStep||{},st=bondStep(b.sp);if(st&&!k[b.sp]&&G.playing){k[b.sp]=1;G.ui.toast&&G.ui.toast(st.n+'. '+st.d)}}
  return true};
 B.stop=(why)=>{if(!P.bonded)return;P.tasting=false;const b=P.bonded,wet=P.swimming||P.diving,quick=why==='reset'||why==='gone',old=model;if(B.burrow)B.dig(false,true);settle();
  model=P.bondModel=null;mound.visible=false;lamp(false);P.glow=0;P.bonded=null;P.bondKind=null;P.ability=null;B.charge=null;P.radius=.35;P.bodyHeight=1.7;WR.visible=true;P.diving=false;pw=powers('');resting=false;lastBond=0;big.quiet();
  /* land safely: float down for free, rested enough to swim to shore, and nothing can hurt you for a moment */
  I.soft=!P.grounded&&!wet;P.stamina=Math.max(P.stamina,60);P.invuln=Math.max(P.invuln,1);I.peak=P.pos.y;I.unlockShow=true;restore();
  if(!old||quick){if(old)old.dispose();G.emit('unbond',{buddy:b,why});return}
  v.copy(P.pos).y+=.9;fx('burst','light',v,{color:chg.col,n:20,size:1});fx('ring',P.pos,{color:chg.col,r:1.8,t:.35});snd('unbond',{pos:P.pos});
  chg.on=2;chg.t=0;chg.ghost=old;chg.back=false;WR.scale.setScalar(.05);old.root.visible=!I.camNear;
  /* Will lands in a short skid, unless you are already steering him */
  if(P.grounded&&!wet){const mv=G.input.move,still=Math.hypot(mv.x,mv.y)<.1,hs=Math.hypot(P.vel.x,P.vel.z);fx('burst','dust',P.pos,{n:10,size:.8});chg.back=still||hs<2;if(still){if(hs<2.6){P.vel.x=-Math.sin(P.yaw)*3.2;P.vel.z=-Math.cos(P.yaw)*3.2}else if(hs>7){P.vel.x*=7/hs;P.vel.z*=7/hs}I.skid=.24}}
  G.emit('unbond',{buddy:b,why});
  /* the other half of the light is the buddy, back beside you */
  const a=actor();if(a&&a.data===b){chg.mate=a.model;pop(a.model,.001);const f=P.pos.clone();f.y+=1;goal2.pos=a.pos;goal2.height=a.height||1;streak(f,goal2,.1)}};
 /* STANDS BY YOU: a blow that would have dropped Will finds his closest friend instead. Once a rest, never against a Guardian or Bottie */
 B.stand=()=>{const b=G.party.lead,g=G.battle;if(B.stood||b&&G.bond&&G.bond.may(b)||P.bonded||closeOf(b)<3||!(b.hp>0)||g&&(g.guardian||g.C&&g.C.boss&&g.C.boss.on))return false;if(!B.start(b,{stand:true}))return false;
  B.stood=true;P.bondEnergy=Math.max(P.bondEnergy,.5);P.invuln=Math.max(P.invuln,1.4);fx('flash',chg.col,.3,.5);fx('hitstop',.1);fx('shake',.35);v.copy(P.pos).y+=1;fx('burst','heart',v,{n:9});G.ui.toast&&G.ui.toast((b.nick||b.sp)+' stands by you!',{icon:'heart'});G.emit('stoodBy',{buddy:b});return true};
 G.on('healed',()=>{B.stood=false});G.on('slept',()=>{B.stood=false});G.on('newgame',()=>{B.stood=false;warmT=1});G.on('lead',()=>{warmT=Math.max(warmT,.8)});
 /* a GLOW buddy is one of the sky's own lamps while you are it. A light of its own would make every shader in view be built again, right when you press BOND */
 function lamp(on){if(glow){glow.off();glow=null}if(!on||!G.sky.glows||!G.sky.glows.add)return;const o={k:.8};glow={at:new THREE.Vector3().copy(P.pos),k:0,pulse:0,o};glow.off=G.sky.glows.add(glow.at,{color:'#ffd9a0',r:12.5,k:.02,flicker:.03})}
 /* the first BOND must not stutter: sculpt the lead, and have the shaders it needs ready */
 function warm(){const b=G.party.lead,R=G.renderer,S=G.sky;if(!b||P.bonded)return;if(G.creatures.warm)G.creatures.warm([b.sp]);if(warmed||!R.compile)return;warmed=1;P.model.flash&&P.model.flash();
  try{if(S.post&&S.post.main&&S.postOn&&!S.fallback)R.setRenderTarget(S.post.main);R.compile(G.scene,G.camera)}catch(e){}R.setRenderTarget(null)}
 /* the lead normally walks beside you: it is you now, so do not draw it twice */
 function restore(){if(hidden&&hidden.root)hidden.root.visible=true;hidden=null}
 function hideActor(){const a=G.battle&&G.battle.buddy,m=a&&a.model;if(hidden&&hidden!==m)restore();if(m&&m.root&&a.data===buddy){m.root.visible=false;hidden=m}}
 B.dig=(on,quiet)=>{if(on===B.burrow)return;B.burrow=on;v.copy(P.pos).y+=.2;fx('burst','dust',v,{color:'#a0764a',n:18,size:.9});snd('dig',{pos:P.pos});big.quiet();if(on){P.vel.y=0;act('dig')}else{P.invuln=Math.max(P.invuln,.35);if(!quiet){P.vel.y=8;P.grounded=false;I.peak=P.pos.y;if(model.play)model.play('notice');hitAround(2.3,45)}}};
 /* damage as the contract says, for bond charges */
 function strike(w,power){if(P.tasting)power*=POWER;const s=stats(),t=sp(buddy.sp).t[0],d=w.stats&&w.stats.def||10,types=sp(w.sp)&&sp(w.sp).t||[];let n=((2*buddy.lv/5+2)*power*s.atk/d)/22+2;n*=effect(t,types)*(.92+Math.random()*.16);n=Math.round(n);
  /* a body slam should soften a wild buddy, never finish it */
  if(!w.guardian&&w.hp-n<1)n=Math.max(0,Math.floor(w.hp-1));if(n>0)G.wild.hit(w,{dmg:n,from:P.pos,type:t,by:'bond'});v.copy(w.pos).y+=.6;fx('burst','spark',v,{color:TYPES[t].l,n:12})}
 function hitAround(r,power,seen){let hit=0;for(const w of G.wild.list||[]){if(!w.pos||w.hp<=0||w.state==='calm'||seen&&seen.has(w))continue;const d=Math.hypot(w.pos.x-P.pos.x,w.pos.z-P.pos.z);if(d<r+(w.model&&w.model.radius||.5)&&Math.abs(w.pos.y-P.pos.y)<3){seen&&seen.add(w);strike(w,power);hit++}}return hit}
 function breakNodes(r){let n=0;const N=G.flora.nodes||[],fxx=Math.sin(P.yaw),fz=Math.cos(P.yaw);for(let i=0;i<N.length;i++){const o=N[i];if(o.alive===false||!o.pos)continue;const dx=o.pos.x-P.pos.x,dz=o.pos.z-P.pos.z,d=dx*dx+dz*dz,q=o.big?r+o.r:r;if(d<q*q&&(d<.5||dx*fxx+dz*fz>-.3)){if(G.gather.smash(o,buddy.sp)||!o.big)n++}}return n}
 /* a charge cracks the cracked rocks; the other gates say which sprout they want */
 function ramGate(){const g=G.sprouts.gateNear&&G.sprouts.gateNear(P.pos,P.radius+.9);if(!g||g.shake>0)return false;if(g.kind!=='boulder'){G.sprouts.hitGate(g,{type:-1});return false}for(let i=0;i<3&&g.alive;i++)G.sprouts.hitGate(g,{type:1,stage:2});return true}
 B.use=()=>{if(cd>0||!P.bonded)return;const k=P.bondKind;cd=B.spec.cd;
  if(k==='GLIDE'){if(P.grounded||P.swimming)I.jump(B.spec.jump),act('happy');else if(B.flaps<pw.flaps){B.flaps++;act('happy');P.vel.y=8.5;I.peak=P.pos.y;v.copy(P.pos);fx('burst','puff',v,{n:8,color:'#ffffff'});snd('flap',{pos:P.pos})}}
  else if(k==='SWIM'){act('happy');if(P.swimming)P.diving=!P.diving,snd('splash',{pos:P.pos});else{cd=.2;I.jump(B.spec.jump)}}
  else if(k==='DIG'){if(B.burrow)B.dig(false);else if(P.grounded&&!P.swimming)B.dig(true);else cd=0}
  else if(k==='DASH'||k==='SMASH'){B.charge={t:k==='DASH'?.75:.85,k,seen:new Set(),n:0};P.invuln=Math.max(P.invuln,.35);act('strong');snd(form&&form.horn||'charge',{pos:P.pos});fx('burst','dust',P.pos,{n:14})}
  else if(k==='CLIMB'){if(P.grounded||P.swimming)leaps=0;else if(leaps>=pw.leaps&&pw.leaps>1){cd=0;return}leaps++;if(leaps<pw.leaps)cd=.16;act('happy');I.jump(11);P.vel.x+=Math.sin(P.yaw)*5;P.vel.z+=Math.cos(P.yaw)*5}
  else if(k==='GLOW'){reveal(32);fx('ring',P.pos,{color:'#ffe9a8',r:18,t:1});snd('light',{pos:P.pos});act('happy');if(pw.lay)big.lay(pw.lay);if(glow)glow.pulse=1}};
 /* twinkles over things that are easy to miss: ore, dark buddies in the grass, sprouts asleep in the soil */
 function reveal(r){let n=0;const mark=(p,c)=>{if(n++<10){v.copy(p).y+=.9;fx('burst','star',v,{color:c,n:5,size:.8})}};
  for(const o of G.flora.nodes||[])if(o.alive!==false&&o.kind==='ore'&&o.pos.distanceTo(P.pos)<r)mark(o.pos,'#ffd070');
  for(const w of G.wild.list||[])if(w.pos.distanceTo(P.pos)<r&&w.hp>0&&w.state!=='calm')mark(w.pos,'#ffb0f0');
  for(const h of G.world.secrets||[])if(h&&h.pos&&!h.found&&h.pos.distanceTo(P.pos)<r)mark(h.pos,'#b0f0ff')}
 /* the charge is over. A grown SMASH ends in a ring */
 B.endCharge=()=>{const c=B.charge;B.charge=null;if(c&&c.k==='SMASH'&&pw.ring)big.ring(pw.ring)};
 /* returns true while a charge drives the movement */
 B.drive=(dt,mx,mz)=>{const c=B.charge;if(!c)return false;c.t-=dt;if(c.t<=0){B.endCharge();return false}
  const sm=c.k==='SMASH',want=sm?13:18;if(mx||mz){const y=Math.atan2(mx,mz);let d=y-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));P.yaw+=clamp(d,-pw.turn*dt,pw.turn*dt)}P.vel.x=Math.sin(P.yaw)*want;P.vel.z=Math.cos(P.yaw)*want;
  if(hitAround(P.radius+.9,sm?70:50,c.seen)){fx('shake',sm?.5:.3);fx('hitstop',.05);snd('hit',{pos:P.pos});if(sm)c.t=Math.min(c.t,.12)}
  if(sm&&(ramGate()||breakNodes(P.radius+1.7))){c.n++;fx('shake',.35)}
  if(!sm&&pw.grown&&big.burst()){c.n++;fx('shake',.35);fx('hitstop',.05)}
  c.d=(c.d||0)-dt;if(c.d<=0){c.d=.07;fx('burst','dust',P.pos,{n:3})}return true};
 B.update=(dt,can)=>{cd=Math.max(0,cd-dt);lastBond+=dt;const press=can&&G.input.pressed('bond');
  /* a double tap is one tap */
  if(press&&lastBond<.25&&lastBond>0){G.input.eat('bond')}
  if(!P.bonded){P.bondEnergy=Math.min(1,P.bondEnergy+dt/refillOf(G.party.lead));P.abilityReady=1;if(warmT>0&&(warmT-=dt)<=0)warm();if(press&&G.input.pressed('bond'))B.start();return}
  /* a grown climber holding still on a cliff gets its breath back: the bond waits */
  if(pw.rest&&(restT-=dt)<=0){restT=.2;resting=P.grounded&&!I.m&&!!G.world.slopeAt&&G.world.slopeAt(P.pos.x,P.pos.z)>.9}P.resting=!!pw.rest&&resting&&P.grounded&&!I.m;
  P.abilityReady=Math.min(1,1-cd/B.spec.cd);if(!P.resting)P.bondEnergy=Math.max(0,P.bondEnergy-dt/drainOf(buddy));hideActor();WR.visible=false;
  if(!G.save.d.party.includes(buddy)&&!G.save.d.box.includes(buddy)){B.stop('gone');return}
  if(buddy.hp<=0){B.stop('faint');return}if(P.bondEnergy<=0){B.stop(P.tasting?'torn':'empty');return}
  if(can){const p=G.input;if(press&&p.pressed('bond')){if(P.tasting)p.eat('bond');else{B.stop('you');return}}
   if(p.pressed('act')||p.pressed('throw')||((P.bondKind==='DIG'||P.bondKind==='SWIM')&&p.pressed('sneak'))){p.eat('act');p.eat('throw');want=.4}
   if(want>0){want-=dt;if(cd<=0){want=0;B.use()}}
   if(!(G.battle&&G.battle.handlesBondMoves))for(let i=0;i<4;i++){const k='m'+(i+1);if(p.pressed(k))stratT[k]=0;if(stratT[k]>=0){if(p.held(k)){stratT[k]+=dt;if(stratT[k]>.32){stratT[k]=-1;move(i,true)}}else{stratT[k]=-1;move(i,false)}}}}
  if(form)big.gait(dt,B.spec,form,B.charge||B.burrow);
  if(P.grounded||P.swimming){B.flaps=0;leaps=0}if(B.burrow&&pw.nose)big.smell(dt,pw.nose)};
 function move(i,strong){if(B.burrow)B.dig(false);if(G.battle&&G.battle.useMove)G.battle.useMove(i,strong)}
 B.pose=(dt,speed)=>{if(!model)return;const r=model.root;r.position.copy(P.pos);if(P.swimming)r.position.y+=.05;r.rotation.set(0,P.yaw,I.lean*.7);
  /* it dives into the soil, and bursts out of it */
  digK=B.burrow?Math.min(1,digK+dt/.2):Math.max(0,digK-dt/.14);if(digK>0)r.position.y-=digK*digK*(model.height||1)*1.1;r.visible=digK<1&&!I.camNear;
  if(chg.on===1)goIn(dt,speed);else{const left=P.bondEnergy*drainOf(buddy);if(left<5&&model.flash){/* the light is running out: it flickers, faster and faster */flick+=dt*(2.2+(5-left)*1.1);const f=Math.max(0,Math.sin(flick*6.283));model.flash(tint,.15+.9*f*(1-left*.08))}}
  if(speed>1.5&&model.clip==='happy'&&!chg.on)model.play('');
  if(model.setMove)model.setMove(speed,{air:!P.grounded&&!P.swimming,swim:P.swimming});if(model.update&&!model.auto)model.update(dt);
  mound.visible=B.burrow;if(B.burrow){moundT+=dt;mound.position.set(P.pos.x,P.pos.y-.04+Math.sin(moundT*14)*.03*Math.min(1,speed),P.pos.z);mound.rotation.y=P.yaw+Math.sin(moundT*9)*.15;const k=clamp((model.radius||.45)*1.9,.7,1.5);mound.scale.set(k,k,k)}
  if(glow){glow.pulse=damp(glow.pulse,0,1.6,dt);glow.k=damp(glow.k,.26,4,dt);glow.at.set(P.pos.x,P.pos.y+P.bodyHeight*.8+1.1,P.pos.z);glow.o.k=glow.k*(1+1.1*glow.pulse);glow.off.set(glow.o);ping-=dt;if(ping<=0){ping=2.6;reveal(18)}}};
 return B}
