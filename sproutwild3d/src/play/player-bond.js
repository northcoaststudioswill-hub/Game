/* BOND: Will turns to light and you are the buddy. Each species has one ability (species.bond):
   GLIDE high jump, long flight, flaps | SWIM fast, dives, never tires | DIG goes under the ground, hidden and quick, pops up
   DASH very fast, a charge that hits | CLIMB walks up steep rock | SMASH a heavy charge that breaks trees and rocks | GLOW lights the dark, shows hidden things
   ability button = act or throw (jump does the natural thing too; sneak = dive / dig). m1-m4 are the buddy's moves. */
import {THREE,clamp,damp,part,mesh,ball,GLOWMAT} from '../core/kit.js';import {sp,effect,TYPES} from '../core/data.js';
export const DRAIN=45,REFILL=40;
/* walk, run, jump speed, label, seconds between uses */
export const KIND={GLIDE:{walk:3.6,run:7.4,jump:12.5,label:'FLAP',cd:.45},SWIM:{walk:3.4,run:7,jump:8.6,label:'DIVE',cd:.4},DIG:{walk:3.6,run:7.2,jump:8.6,label:'DIG',cd:.6},DASH:{walk:4.2,run:12.5,jump:10,label:'CHARGE',cd:1.6},
 CLIMB:{walk:3.6,run:7.2,jump:9.5,label:'LEAP',cd:1.2},SMASH:{walk:3.4,run:7,jump:8,label:'SMASH',cd:2},GLOW:{walk:3.6,run:7.4,jump:9,label:'SHINE',cd:3}};
export function createPlayerBond(G,P,I){
 let want=0,model=null,buddy=null,cd=0,glow=null,ping=0,halo=null,moundT=0,stratT={},hidden=null;const v=new THREE.Vector3(),mound=mesh([part(ball(.55,1),'#8a6238',{s:[1,.45,1]}),part(ball(.3,1),'#a0764a',{p:[.32,.1,.2],s:[1,.6,1]}),part(ball(.26,1),'#74502c',{p:[-.34,.08,-.14],s:[1,.6,1]})]);mound.visible=false;G.scene.add(mound);
 const fx=(k,...a)=>{try{G.fx[k]&&G.fx[k](...a)}catch(e){}},snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}};
 const B={get model(){return model},burrow:false,charge:null,flaps:0};
 P.bondEnergy=1;P.ability=null;P.abilityReady=1;P.glow=0;
 const stats=()=>G.party.stats(buddy);
 B.start=b=>{b=b||G.party.lead;if(P.bonded||!b||P.dead||I.seq)return false;
  if(!(b.hp>0)){G.ui.toast&&G.ui.toast((b.nick||b.sp)+' needs rest first.');return false}
  if(P.bondEnergy<.25){G.ui.toast&&G.ui.toast('The bond is still gathering light.');return false}
  buddy=b;const s=sp(b.sp),col=TYPES[s.t[0]].l;model=G.creatures.make(b.sp,{});model.root.position.copy(P.pos);model.root.rotation.y=P.yaw;P.bonded=b;P.bondKind=s.bond;P.ability=KIND[s.bond];B.spec=KIND[s.bond];B.burrow=false;B.charge=null;cd=.2;want=0;
  P.aim.cancel();P.sneaking=false;P.model.root.visible=false;P.radius=clamp(model.radius||.45,.32,.85);P.bodyHeight=model.height||1;P.invuln=Math.max(P.invuln,.6);
  v.copy(P.pos).y+=1;fx('burst','light',v,{color:col,n:26,size:1});fx('ring',P.pos,{color:col,r:3,t:.5});snd('bond',{pos:P.pos});if(model.play)model.play('happy');G.input.rumble(.5,.2);
  if(s.bond==='GLOW'){if(!glow){glow=new THREE.PointLight('#ffd9a0',0,26,1);G.scene.add(glow)}glow.visible=true;P.glow=16;ping=.3}
  G.emit('bond',{buddy:b});return true};
 B.stop=(why)=>{if(!P.bonded)return;const b=P.bonded,wet=P.swimming||P.diving;if(B.burrow)B.dig(false,true);v.copy(P.pos).y+=.8;fx('burst','light',v,{color:'#fff0b8',n:22,size:1});snd('unbond',{pos:P.pos});
  if(model){model.dispose();model=null}mound.visible=false;if(glow)glow.visible=false;P.glow=0;P.bonded=null;P.bondKind=null;P.ability=null;B.charge=null;P.radius=.35;P.bodyHeight=1.7;P.model.root.visible=true;P.diving=false;
  /* land safely: float down for free, rested enough to swim to shore, and nothing can hurt you for a moment */
  I.soft=!P.grounded&&!wet;P.stamina=Math.max(P.stamina,60);P.invuln=Math.max(P.invuln,1);I.peak=P.pos.y;I.unlockShow=true;restore();
  G.emit('unbond',{buddy:b,why});};
 /* the lead normally walks beside you: it is you now, so do not draw it twice */
 function restore(){if(hidden&&hidden.root)hidden.root.visible=true;hidden=null}
 function hideActor(){const a=G.battle&&G.battle.buddy,m=a&&a.model;if(hidden&&hidden!==m)restore();if(m&&m.root&&a.data===buddy){m.root.visible=false;hidden=m}}
 B.dig=(on,quiet)=>{if(on===B.burrow)return;B.burrow=on;v.copy(P.pos).y+=.2;fx('burst','dust',v,{color:'#a0764a',n:18,size:.9});snd('dig',{pos:P.pos});if(on){P.vel.y=0}else{P.invuln=Math.max(P.invuln,.35);if(!quiet){P.vel.y=8;P.grounded=false;I.peak=P.pos.y;hitAround(2.3,45)}}};
 /* damage as the contract says, for bond charges */
 function strike(w,power){const s=stats(),t=sp(buddy.sp).t[0],d=w.stats&&w.stats.def||10,types=sp(w.sp)&&sp(w.sp).t||[];let n=((2*buddy.lv/5+2)*power*s.atk/d)/22+2;n*=effect(t,types)*(.92+Math.random()*.16);n=Math.round(n);
  /* a body slam should soften a wild buddy, never finish it */
  if(!w.guardian&&w.hp-n<1)n=Math.max(0,Math.floor(w.hp-1));if(n>0)G.wild.hit(w,{dmg:n,from:P.pos,type:t,by:'bond'});v.copy(w.pos).y+=.6;fx('burst','spark',v,{color:TYPES[t].l,n:12})}
 function hitAround(r,power,seen){let hit=0;for(const w of G.wild.list||[]){if(!w.pos||w.hp<=0||w.state==='calm'||seen&&seen.has(w))continue;const d=Math.hypot(w.pos.x-P.pos.x,w.pos.z-P.pos.z);if(d<r+(w.model&&w.model.radius||.5)&&Math.abs(w.pos.y-P.pos.y)<3){seen&&seen.add(w);strike(w,power);hit++}}return hit}
 function breakNodes(r){let n=0;const N=G.flora.nodes||[],fxx=Math.sin(P.yaw),fz=Math.cos(P.yaw);for(let i=0;i<N.length;i++){const o=N[i];if(o.alive===false||!o.pos)continue;const dx=o.pos.x-P.pos.x,dz=o.pos.z-P.pos.z,d=dx*dx+dz*dz;if(d<r*r&&(d<.5||dx*fxx+dz*fz>-.3)){G.flora.hitNode(o,99,'bond');n++}}return n}
 /* a charge cracks the cracked rocks; the other gates say which sprout they want */
 function ramGate(){const g=G.sprouts.gateNear&&G.sprouts.gateNear(P.pos,P.radius+.9);if(!g||g.shake>0)return false;if(g.kind!=='boulder'){G.sprouts.hitGate(g,{type:-1});return false}for(let i=0;i<3&&g.alive;i++)G.sprouts.hitGate(g,{type:1,stage:2});return true}
 B.use=()=>{if(cd>0||!P.bonded)return;const k=P.bondKind;cd=B.spec.cd;
  if(k==='GLIDE'){if(P.grounded||P.swimming)I.jump(B.spec.jump);else if(B.flaps<4){B.flaps++;P.vel.y=8.5;I.peak=P.pos.y;v.copy(P.pos);fx('burst','puff',v,{n:8,color:'#ffffff'});snd('flap',{pos:P.pos})}}
  else if(k==='SWIM'){if(P.swimming)P.diving=!P.diving,snd('splash',{pos:P.pos});else{cd=.2;I.jump(B.spec.jump)}}
  else if(k==='DIG'){if(B.burrow)B.dig(false);else if(P.grounded&&!P.swimming)B.dig(true);else cd=0}
  else if(k==='DASH'||k==='SMASH'){B.charge={t:k==='DASH'?.75:.85,k,seen:new Set(),n:0};P.invuln=Math.max(P.invuln,.35);if(model.play)model.play('strong');snd('charge',{pos:P.pos});fx('burst','dust',P.pos,{n:14})}
  else if(k==='CLIMB'){I.jump(11);P.vel.x+=Math.sin(P.yaw)*5;P.vel.z+=Math.cos(P.yaw)*5}
  else if(k==='GLOW'){reveal(32);fx('ring',P.pos,{color:'#ffe9a8',r:18,t:1});snd('light',{pos:P.pos});if(model.play)model.play('happy');if(glow)glow.userData.pulse=1}};
 /* twinkles over things that are easy to miss: ore, dark buddies in the grass, sprouts asleep in the soil */
 function reveal(r){let n=0;const mark=(p,c)=>{if(n++<10){v.copy(p).y+=.9;fx('burst','star',v,{color:c,n:5,size:.8})}};
  for(const o of G.flora.nodes||[])if(o.alive!==false&&o.kind==='ore'&&o.pos.distanceTo(P.pos)<r)mark(o.pos,'#ffd070');
  for(const w of G.wild.list||[])if(w.pos.distanceTo(P.pos)<r&&w.hp>0&&w.state!=='calm')mark(w.pos,'#ffb0f0');
  for(const h of G.world.secrets||[])if(h&&h.pos&&!h.found&&h.pos.distanceTo(P.pos)<r)mark(h.pos,'#b0f0ff')}
 /* returns true while a charge drives the movement */
 B.drive=(dt,mx,mz)=>{const c=B.charge;if(!c)return false;c.t-=dt;if(c.t<=0){B.charge=null;return false}
  const sm=c.k==='SMASH',want=sm?13:18;if(mx||mz){const y=Math.atan2(mx,mz);let d=y-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));P.yaw+=clamp(d,-2.2*dt,2.2*dt)}P.vel.x=Math.sin(P.yaw)*want;P.vel.z=Math.cos(P.yaw)*want;
  if(hitAround(P.radius+.9,sm?70:50,c.seen)){fx('shake',sm?.5:.3);fx('hitstop',.05);snd('hit',{pos:P.pos});if(sm)c.t=Math.min(c.t,.12)}
  if(sm&&(ramGate()||breakNodes(P.radius+1.7))){c.n++;fx('shake',.35)}
  c.d=(c.d||0)-dt;if(c.d<=0){c.d=.07;fx('burst','dust',P.pos,{n:3})}return true};
 B.update=(dt,can)=>{cd=Math.max(0,cd-dt);
  if(!P.bonded){P.bondEnergy=Math.min(1,P.bondEnergy+dt/REFILL);P.abilityReady=1;if(can&&G.input.pressed('bond'))B.start();return}
  P.abilityReady=1-cd/B.spec.cd;P.bondEnergy=Math.max(0,P.bondEnergy-dt/DRAIN);hideActor();P.model.root.visible=false;
  if(!G.save.d.party.includes(buddy)&&!G.save.d.box.includes(buddy)){B.stop('gone');return}
  if(buddy.hp<=0){B.stop('faint');return}if(P.bondEnergy<=0){B.stop('empty');return}
  if(can){const p=G.input;if(p.pressed('bond')){B.stop('you');return}
   if(p.pressed('act')||p.pressed('throw')||((P.bondKind==='DIG'||P.bondKind==='SWIM')&&p.pressed('sneak'))){p.eat('act');p.eat('throw');want=.4}
   if(want>0){want-=dt;if(cd<=0){want=0;B.use()}}
   if(!(G.battle&&G.battle.handlesBondMoves))for(let i=0;i<4;i++){const k='m'+(i+1);if(p.pressed(k))stratT[k]=0;if(stratT[k]>=0){if(p.held(k)){stratT[k]+=dt;if(stratT[k]>.32){stratT[k]=-1;move(i,true)}}else{stratT[k]=-1;move(i,false)}}}}
  if(P.grounded||P.swimming)B.flaps=0};
 function move(i,strong){if(B.burrow)B.dig(false);if(G.battle&&G.battle.useMove)G.battle.useMove(i,strong)}
 B.pose=(dt,speed)=>{if(!model)return;const r=model.root;r.position.copy(P.pos);if(P.swimming)r.position.y+=.05;r.rotation.set(0,P.yaw,I.lean*.7);r.visible=!B.burrow&&!I.camNear;if(model.setMove)model.setMove(speed,{air:!P.grounded&&!P.swimming,swim:P.swimming});if(model.update&&!model.auto)model.update(dt);
  mound.visible=B.burrow;if(B.burrow){moundT+=dt;mound.position.set(P.pos.x,P.pos.y-.04+Math.sin(moundT*14)*.03*Math.min(1,speed),P.pos.z);mound.rotation.y=P.yaw+Math.sin(moundT*9)*.15;const k=clamp((model.radius||.45)*1.9,.7,1.5);mound.scale.set(k,k,k)}
  if(glow&&glow.visible){const n=G.sky.isNight||G.world.regionAt(P.pos.x,P.pos.z).id==='GLOOM';glow.userData.pulse=damp(glow.userData.pulse||0,0,1.6,dt);glow.position.set(P.pos.x,P.pos.y+P.bodyHeight+2.2,P.pos.z);glow.intensity=(n?5:1.5)*(1+(glow.userData.pulse||0));ping-=dt;if(ping<=0){ping=2.6;reveal(18)}}};
 return B}
