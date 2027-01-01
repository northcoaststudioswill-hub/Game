/* G.moments: things that happen in the valley whether anybody looks or not (LIVING.md D2, D4, D12, D16, D18; Sav's beam, LORE.md). Nothing here takes the camera or the controls, says "new", counts or pays.
   now -> name|null · force(name) -> Promise (tests): 'sav' 'supper' 'escape' 'king' 'shells' 'doze'
   beam(id,x,z,{up=false,line}) -> Promise<bool>   a column of pale gold light falls, somebody floats down it from eight metres, or up and is gone. They are hidden before a landing and after a take-off.
   Saved in save.d.life.mom: name -> the day it last happened (savbeam: the day Sav first came), and save.d.life.shells. */
import {THREE,clamp,lerp,dist2} from '../core/kit.js';import {createClock,CUT} from './life-tales.js';import {shaft} from './life-tales-beam.js';import {PATHS} from './life-paths.js';import {TABLE} from './life-days.js';
export const SAV=['Yo. You good? For real?','...I took the beam. The beam was faster.'];/* See One, Send One, word for word */
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ease=k=>k*k*(3-2*k),SQ=[-186,102],PICNIC=[-331.6,-17.4],HEAP=[-331.5,-14.3];
export function createMoments(G){const P=()=>G.player,W=G.world,npc=id=>G.town&&G.town.npcs[id],K=createClock(),{wait,until,during}=K,v=V(),snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}},fx=(k,...a)=>G.fx[k]&&G.fx[k](...a),far=(x,z)=>Math.hypot(P().pos.x-x,P().pos.z-z),L=()=>G.life;
 const D=()=>{const o=G.life&&G.life.D||(G.save.d.life=G.save.d.life||{});o.mom=o.mom||{};return o},day=()=>G.sky.day,since=k=>{const d=D().mom[k];return d===undefined?99:day()-d};
 const floor=(x,z)=>W.groundAt(x,z,W.heightAt(x,z)+.4),ok=(x,z,r=.45)=>(!W.free||W.free(x,z,r))&&W.waterAt(x,z)===null,play=(id,n)=>{const q=npc(id);return q&&q._m&&!q.hidden?q._m.play(n):0},cam=(x,z)=>Math.hypot(G.camera.position.x-x,G.camera.position.z-z);
 let run=null,scanT=2,still=0,busyT=99,doze=null,seat=null,table=null;const lp=V();
 async function go(name,fn){if(run)return false;const tk=run={name,held:[],off:[]};let r=false;try{await fn(tk);r=run===tk}catch(e){if(e!==CUT)console.error('moment '+name,e)}if(!tk.dead)tidy(tk);if(run===tk)run=null;return r}
 function tidy(tk){for(const f of tk.off.splice(0))try{f()}catch(e){}for(const id of tk.held.splice(0)){const n=npc(id);if(n&&n._m){n._m.play(null);n._m.lookAt&&n._m.lookAt(null)}try{L().release(id,'moment')}catch(e){}}}
 function stop(){const tk=run;run=null;if(tk){tk.dead=true;tidy(tk)}K.wake();wakeWill();stand()}
 const claim=(tk,id)=>{if(npc(id)&&L().claim(id,'moment')){tk.held.push(id);return true}return false};
 /* ================= the beam ================= */
 const shafts=[];function beam(id,x,z,{up=false,line}={}){const n=npc(id);if(!n)return Promise.resolve(false);
  if(cam(x,z)>92||G.mode==='title'||G.mode==='menu'){n.lift=0;n.hidden=!!up;return Promise.resolve(true)}
  for(let i=shafts.length-1;i>=0;i--)if(shafts[i].id===id)shafts[i].end(false);
  return new Promise(res=>{const y=floor(x,z),m=shaft('#ffb42a','#ffe9a0'),u=m.material.uniforms;u.a.value.set(x,y+64,z);u.b.value.set(x,y-.05,z);u.w.value=.01;u.k.value=.62;u.z.value=.75;m.material.depthTest=true;G.scene.add(m);const at=V(x,y+.08,z),s={id,t:0,up,n,m,x,y,z,line,cue:0,end(good){const i=shafts.indexOf(s);if(i<0)return;shafts.splice(i,1);G.scene.remove(m);m.geometry.dispose();m.material.dispose();n.lift=0;n.hidden=up;if(n._m)n._m.root.scale.setScalar(1);res(good)}};
   s.at=at;shafts.push(s);if(!up){n.hidden=true;n.lift=8}})}
 const FALL=2.5,PRE=.45;function beams(dt){for(let i=shafts.length-1;i>=0;i--){const s=shafts[i],n=s.n,u=s.m.material.uniforms,t=s.t+=dt,T=PRE+FALL,k=clamp((t-PRE)/FALL,0,1),out=clamp((t-T-.15)/.45,0,1);u.t.value=t;u.w.value=1.15*Math.min(1,t/.3)*(1-out)+.001;u.b.value.y=lerp(s.y+64,s.y-.05,Math.min(1,t/.22));
   if(s.cue<1){s.cue=1;snd('travel',{pos:s.at,vol:.8,rate:1.15});snd('twinkle',{pos:s.at})}if(s.cue<2&&t>.22){s.cue=2;fx('ring',s.at,{color:'#ffe9a0',r:2.2,t:.7});fx('column',s.at,{color:'#ffdf90',h:14,t:FALL+.6,r:1.1,k:.8})}
   if(s.cue<3&&t>PRE){s.cue=3;n.off=false;if(!s.up){n.hidden=false;n.pos.set(s.x,s.y,s.z)}n.sit=null;n.model.play('point')}if(s.cue<4&&t>PRE+1.35&&k<.9){s.cue=4;n.model.play('point')}
   if(!s.up){n.lift=8*(1-ease(k));n.model.root.scale.setScalar(1)}else n.lift=9.5*k*k;if(k<1&&t>PRE&&Math.random()<dt*14)fx('burst','light',v.set(s.x+(Math.random()-.5)*.9,s.y+n.lift+Math.random()*1.6,s.z+(Math.random()-.5)*.9),{n:1,size:.4,color:'#ffe9a0'});
   if(s.cue<5&&k>=1){s.cue=5;if(s.up)n.hidden=true;else{n.lift=0;n.model.play(null);snd('land',{pos:s.at});fx('burst','dust',s.at,{n:9});fx('ring',s.at,{color:'#fff0b8',r:3,t:.6})}}
   if(out>=1){s.end(true);if(s.line&&G.voice&&G.voice.over)G.voice.over(s.id,s.line)}}}
 /* the first time waits until you are in the square and can see it. Nobody in town reacts much */
 async function sav(tk){const p=P().pos;if(!claim(tk,'SAV'))return;let b=null,bs=-1e9;for(let i=0;i<40;i++){const a=i*2.4,r=5.5+(i%5)*1.1,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(!ok(x,z,.7)||!ok(x+1.2,z)||!ok(x-1.2,z))continue;v.set(x,W.heightAt(x,z)+1,z).project(G.camera);const s=(v.z<1&&Math.abs(v.x)<.55?6:v.z<1&&Math.abs(v.x)<.85?2:-8)-Math.abs(v.x)*2-Math.abs(r-6.6)*.5-Math.hypot(x-SQ[0],z-SQ[1])*.05;if(s>bs){bs=s;b=[x,z]}}if(!b||bs<0)return;
  const n=npc('SAV');L().put('SAV',b,{});n.hidden=true;const turn=()=>{n.turn=null;n.face=Math.atan2(P().pos.x-n.pos.x,P().pos.z-n.pos.z)};let down=false;
  const land=async()=>{down=await beam('SAV',b[0],b[1]);if(!down)return;D().mom.savbeam=day();turn();await wait(.35)};
  if(G.voice&&G.voice.play)await G.voice.play([land,['SAV',SAV[0],{act:'talk',wait:.35}],['SAV',SAV[1],{act:'shrug'}]],{need:()=>{if(down)turn();return run!==tk||far(b[0],b[1])>24?'cut':true}});else await land();await wait(.6);G.save.write()}
 /* ================= D2. Supper: the noise of it ================= */
 async function supper(tk){let next=1,asleep=null;const S=L().supper,ids=S&&S.ids.length?S.ids:['BAKER'];let toast=false;
  for(;;){await wait(.5);const h=G.sky.hour;if(h>=21.45||h<18.9)break;const near=far(...TABLE)<34;if(!near)continue;const sat=ids.filter(id=>{const n=npc(id);return n&&!n.hidden&&n.sit!=null&&n.L&&/^table/.test(n.L.key||'')});if(sat.length<2)continue;
   if(!toast&&sat.length>=Math.min(4,ids.length)){toast=true;for(const id of sat)play(id,'cheer');snd('mine',{pos:npc(sat[0]).pos,vol:.5});await wait(.16);snd('mine',{pos:npc(sat[1]).pos,vol:.4,rate:1.2});snd('giggle',{pos:npc(sat[sat.length-1]).pos,vol:.6,rate:.75})}
   /* one of them always goes first */
   if(!asleep&&h>20.7){const id=sat.find(k=>k==='ELDER')||sat.find(k=>k==='MAMA')||sat[(day()*3)%sat.length];if(claim(tk,id)){asleep=id;L().act(id,'doze',null)}}
   if((next-=.5)<=0){next=2.4+Math.random()*3.4;const id=sat[Math.random()*sat.length|0],n=npc(id);if(id===asleep)snd('snore',{pos:n.pos,vol:.6});else{snd(id==='RUBY'||id==='PIP'||Math.random()<.22?'giggle':'mumble',{pos:n.pos,vol:.75,rate:id==='ELDER'||id==='BAKER'||id==='DEREK'?.78:1});if(Math.random()<.3)snd('munch',{pos:n.pos,vol:.5})}}}}
 /* the empty chair at the west end is his. Any move gets him up again */
 const CHAIR=[TABLE[0]-3.55,TABLE[1]];function sitDown(){const p=P();if(seat||p.bonded||p.frozen)return;const m=p.model,y=floor(CHAIR[0]-.9,CHAIR[1]),up=innerWidth<innerHeight;seat={t:0,y,x:p.pos.x,z:p.pos.z,at:CHAIR,yaw:Math.PI/2,act:'sip',out:[CHAIR[0]-1.3,CHAIR[1]]};p.frozen=true;p.teleport(CHAIR[0],CHAIR[1],Math.PI/2);m.seat?m.seat(.48):m.play('sit');m.hold&&m.hold('sandwich');m.play('sip');snd('land',{vol:.4});
  p.shot(up?{pos:V(TABLE[0]+7.4,y+4.3,TABLE[1]+3.4),look:V(TABLE[0]-.7,y+.7,TABLE[1]-.2),fov:58,t:1.6}:{pos:V(TABLE[0]-1.7,y+2.9,TABLE[1]+6.3),look:V(TABLE[0]+.15,y+.75,TABLE[1]-.3),fov:46,t:1.6})}
 function stand(){if(!seat)return;const p=P(),s=seat,free=ok(s.x,s.z,.3);seat=null;p.model.seat&&p.model.seat(null);p.model.hold&&p.model.hold(null);p.model.play(null);p.model.lookAt&&p.model.lookAt(null);p.frozen=false;p.teleport(free?s.x:s.out[0],free?s.z:s.out[1],s.yaw);p.shot(null,.8);s.end&&s.end()}
 /* a seat on a log by the fire: he stays as long as he likes, Louie comes and sits against his knee. (fx,fz) the fire */
 function sitFire(a,fx,fz){const p=P();if(seat||p.bonded||p.frozen)return false;const s=Math.sin(a),c=Math.cos(a),x=fx+s*2.9,z=fz+c*2.9,yaw=Math.atan2(-s,-c),y=W.heightAt(x,z),m=p.model,up=innerWidth<innerHeight,l=G.town&&G.town.louie;
  seat={t:0,y,x:p.pos.x,z:p.pos.z,at:[x,z],yaw,act:'',out:[fx+s*2.3,fz+c*2.3]};p.frozen=true;p.teleport(x,z,yaw);m.seat?m.seat(.57):m.play('sit');snd('land',{vol:.35});
  /* the camera sits down too, on the other side of him from the dog */
  const cs=c<0?1:-1,tx=c*cs,tz=-s*cs,k=[x-s*(up?2.7:2.2)+tx*(up?2.6:2.5),z-c*(up?2.7:2.2)+tz*(up?2.6:2.5)],lx=x-s*.45-tx*.62,lz=z-c*.45-tz*.62;p.shot({pos:V(k[0],y+(up?1.75:1.45),k[1]),look:V(x-tx*.3,y+(up?.95:.8),z-tz*.3),fov:up?52:44,t:1.3});
  if(l&&l.pos&&l.go&&!(l.state==='hunt')){const d=Math.hypot(l.pos.x-x,l.pos.z-z);if(d>8&&d<60)l.pos.set(x-tx*4.5,W.heightAt(x-tx*4.5,z-tz*4.5),z-tz*4.5);if(d<60){l.go(lx,lz,{act:'sit',t:9999,face:p.pos,run:3});seat.end=()=>l.stop&&l.stop();seat.dog=1}}
  return true}
 const pushed=()=>{const I=G.input;if(seat&&seat.dog===2&&I.pressed('act')&&G.interact.now)return false;if(Math.abs(I.move.x)+Math.abs(I.move.y)>.3)return true;for(const k of['act','jump','throw','dodge','bond','whistle','sneak'])if(I.pressed(k)){I.eat(k);return true}return false};
 /* ================= D4. The great escape ================= */
 async function escape(tk){const K0=G.pack;if(!K0)return;D().mom.escape=day();const m=npc('MARCUS'),home=m&&!m.hidden&&m._m&&dist2(m.pos,{x:7,z:-33})<34&&claim(tk,'MARCUS');snd('clang',{pos:{x:14.6,z:-45.6}});await wait(.35);snd('dogs',{pos:{x:13,z:-42}});K0.mode='escape';
  if(home){m._m.play('hurt');m._m.setExpression&&m._m.setExpression('surprised');await wait(.8);m._m.setExpression('neutral');const O=PATHS.dogs;L().send('MARCUS',[[2.2,-23],[1.9,-17],[0,-10],[0,12]],{speed:4.4})}
  for(let i=0;i<9;i++){await wait(2.4);if(K0.mode!=='escape')break;const d=K0.list&&K0.list[i%5];if(d&&far(d.pos.x,d.pos.z)<45)snd('dogs',{pos:d.pos,vol:.8,rate:.95+Math.random()*.15})}
  if(home){m._m.play('tired');await wait(4)}await until(()=>K0.mode!=='escape',50)}
 /* ================= D12. The King takes a walk ================= */
 async function king(tk){const A=PATHS.king,out=[[-122,80.6],...A],B=out.slice().reverse(),K1=npc('BIBI'),K2=npc('GUARD');if(!K1||L().seen(out[0][0],out[0][1],2)||L().seen(out[0][0]+3,out[0][1])||!claim(tk,'BIBI'))return;const g=K2&&claim(tk,'GUARD');D().mom.king=day();L().put('BIBI',out[0],{face:-Math.PI/2});if(g)L().put('GUARD',[out[0][0]+2.6,out[0][1]],{face:-Math.PI/2});
  let there=false,wt=2,lt=0,held=0;const back=(P0,q)=>P0.map(([x,z],i)=>{const a=P0[Math.max(0,i-1)],b=P0[Math.min(P0.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[x-(b[0]-a[0])/d*q,z-(b[1]-a[1])/d*q]});
  const leg=async P0=>{there=false;const r=L().send('BIBI',P0.slice(1),{speed:1.05}).then(v=>{there=true;return v});if(g)L().send('GUARD',back(P0,2.3).slice(1),{speed:1.05});
   await until(()=>{const n=K1,p=P().pos;wt-=G.dt;const dx=p.x-n.pos.x,dz=p.z-n.pos.z,d=Math.hypot(dx,dz);
    /* somebody in the way: he stops, palm out, and then he goes round */
    if(d<2.4&&dx*Math.sin(n.yaw)+dz*Math.cos(n.yaw)>.55*d&&held<=0&&n.L){held=9;n.L.hold=1.5;play('BIBI','wave')}held-=G.dt;
    if(wt<=0){wt=3.4+Math.random()*2.6;play('BIBI','wave')}
    if((lt-=G.dt)<=0){lt=.9;const l=G.town.louie;if(l&&l.go&&dist2(l.pos,n.pos)<17&&far(l.pos.x,l.pos.z)<30&&G.save.d.party.length)try{const b=(g?K2:n);l.go(b.pos.x-Math.sin(b.yaw)*1.7,b.pos.z-Math.cos(b.yaw)*1.7,{act:'stand',t:1.2})}catch(e){}}
    return there},120)};
  await leg(out);play('BIBI','chart');await wait(4);play('BIBI','talk');await wait(2.2);play('BIBI','wave');await wait(1.8);await leg(B);await until(()=>!L().seen(K1.pos.x,K1.pos.z)||cam(K1.pos.x,K1.pos.z)>80,14)}
 /* ================= D16. Shells ================= */
 const shell=n=>{D().shells=Math.min(30,(D().shells||0)+n);D().mom.shells=day();try{G.things&&G.things.grow&&G.things.grow('shells',D().shells)}catch(e){}};let pal=null;
 function drop(){if(pal){pal.m.dispose();pal=null}}
 async function shells(tk){const n=npc('MAMA');if(!n||n.hidden)return;const b=pal={m:G.creatures.make('TIDEBUD',{dark:0}),x:0,z:0,yaw:0,hop:0,v:0};tk.off.push(drop);const a0=Math.atan2(HEAP[0]-n.pos.x,HEAP[1]-n.pos.z);let from=null;for(let i=0;i<18&&!from;i++){const a=-1.2+(i+1>>1)*(i&1?1:-1)*.3,x=HEAP[0]+Math.sin(a)*13,z=HEAP[1]+Math.cos(a)*13;if(W.heightAt(x,z)>.2&&!L().seen(x,z,1))from=[x,z]}from=from||[HEAP[0]-9,HEAP[1]+9];b.x=from[0];b.z=from[1];b.yaw=Math.atan2(HEAP[0]-b.x,HEAP[1]-b.z);
  const show=()=>{b.m.root.position.set(b.x,floor(b.x,b.z)+Math.max(0,Math.sin(b.hop*Math.PI))*.28,b.z);b.m.root.rotation.y=b.yaw};show();b.show=show;
  const to=async(x,z,sp,rev)=>{await until(()=>{const dx=x-b.x,dz=z-b.z,d=Math.hypot(dx,dz);/* you stand in its way: it waits behind you */if(far(b.x,b.z)<1.5&&!rev){b.v=0;b.hop=0;return false}if(d<.15)return true;const s=Math.min(d,sp*G.dt);b.x+=dx/d*s;b.z+=dz/d*s;b.yaw=Math.atan2(dx,dz)+(rev?Math.PI:0);b.v=sp;b.hop=(b.hop+G.dt*2.1)%1;return false},16);b.v=0;b.hop=0};
  await to(HEAP[0]+(from[0]>HEAP[0]?.75:-.75),HEAP[1]+.35,2.6);b.yaw=Math.atan2(HEAP[0]-b.x,HEAP[1]-b.z);b.m.play('eat');await wait(.6);shell(1);v.set(HEAP[0],floor(...HEAP)+.3,HEAP[1]);fx('burst','petal',v,{n:4,size:.5,color:'#ffe0d0'});snd('plink',{pos:v});try{G.audio.voice&&G.audio.voice('TIDEBUD','happy',{pos:v})}catch(e){}if(!n.L||!/doze|sleep/.test(n.L.act||''))n.face=Math.atan2(b.x-n.pos.x,b.z-n.pos.z);await wait(1);b.m.play('happy');await wait(.9);await to(from[0],from[1],2.2,true)}
 /* ================= D18. Will is asleep on his feet ================= */
 function nod(){const p=P();if(doze)return;doze={t:0,s:2};p.model.play(p.model.play('doze')?'doze':'sit');p.model.setExpression&&p.model.setExpression('out');const l=G.town.louie;if(l&&l.go&&dist2(l.pos,p.pos)<14)try{l.go(p.pos.x+Math.sin(p.yaw+.5)*.62,p.pos.z+Math.cos(p.yaw+.5)*.62,{act:'sleep',t:600,face:{x:p.pos.x,z:p.pos.z}})}catch(e){}}
 function wakeWill(){if(!doze)return;doze=null;const p=P();p.model.play(null);p.model.setExpression&&p.model.setExpression('neutral');try{const l=G.town.louie;if(l&&l.stop)l.stop()}catch(e){}}
 /* ---- when ---- */
 const free=()=>L()&&L().calm&&!(G.tales&&G.tales.now)&&!(G.voice&&G.voice.now&&G.tales&&G.tales.now);
 function scan(){const d=G.save.d,h=G.sky.hour,q=d.quest,n=d.sigils.length,o=D(),c=free()?L().calm():0;if(q==='end')return;
  /* a morning nobody saw: she found it anyway */
  if(n>0&&since('shells')>0&&(o.mom.shells!==undefined||h>10)&&(h>=10||since('shells')>1)&&(h>=10||far(...PICNIC)>70))shell(Math.min(3,Math.max(1,Math.min(since('shells'),3))));
  if(run)return;
  if(n>=2&&!o.mom.savbeam&&h>=8.5&&h<21&&c>=4&&far(...SQ)<27&&P().grounded){go('sav',sav);return}
  if(L()&&L().supper&&h>=18.95&&h<21.4&&far(...TABLE)<60){go('supper',supper);return}
  if(c<8||busyT<40)return;
  if(n>0&&since('shells')>0&&h>=6.2&&h<9.8&&far(...PICNIC)<42&&far(...PICNIC)>2.5){go('shells',shells);return}
  if(day()%2===0&&since('escape')>=4&&day()>=2&&h>=16&&h<17.9&&far(0,-20)<52&&!['wake','berries','starter','meadow','first','bond'].includes(q)&&(G.sky.wet||0)<.3){go('escape',escape);return}
  if(d.flags.dome&&day()%3===0&&since('king')>=2&&h>=12&&h<13.3&&far(-165,85)<95&&(G.sky.wet||0)<.35)go('king',king)}
 const RUN={sav,supper,escape,king,shells,async doze(){nod();await wait(3)}};
 let off=null;function chair(){if(off)return;off=G.interact.add({pos:()=>table||(table=V(CHAIR[0]-.75,floor(CHAIR[0]-.9,CHAIR[1]),CHAIR[1])),r:1.5,pri:1,long:1,label:'Sit down',when:()=>!seat&&!!(G.things&&(G.things.tableOn===true||G.things.tableOn>=4))&&!(L().seat&&L().seat('table11')),fn:sitDown})}
 const T={get now(){return run?run.name:doze?'doze':shafts.length?'beam':null},beam,get seated(){return!!seat},sitFire,stand,get asleep(){return!!doze},_:{get busyT(){return busyT},set still(s){still=s}},SAV,
  async force(name){if(!RUN[name])return false;if(run){stop();await Promise.resolve()}return go(name,RUN[name])},
  update(dt){if(G.mode==='title')return;if(!off&&G.interact)chair();const p=P(),pl=G.mode==='play',fight=!!(G.battle&&(G.battle.active||G.battle.guardian));if(G.mode==='play'||G.mode==='scene'||G.mode==='talk'){beams(dt)}if(!pl){if(G.mode!=='menu'){busyT=0;if(doze)wakeWill()}return}
   K.tick(dt);busyT=fight||G.tales&&G.tales.now||G.guardians&&G.guardians.event||G.story&&G.story.busy?0:busyT+dt;if(fight&&run&&run.name!=='sav'){const near=run.name!=='escape';if(near)stop()}
   if(pal){pal.m.setMove(pal.v,{});pal.show&&pal.show();pal.m.update(dt)}
   if(seat){seat.t+=dt;p.pos.set(seat.at[0],seat.y,seat.at[1]);p.model.root.position.copy(p.pos);if(seat.act&&!p.model.playing)p.model.play(seat.act);if(seat.dog&&seat.dog<2&&seat.t>1.2){const l=G.town.louie;if(Math.hypot(l.pos.x-seat.at[0],l.pos.z-seat.at[1])<1.6){seat.dog=2;p.model.lookAt&&p.model.lookAt(l.pos);snd('woof',{pos:l.pos,vol:.35,rate:.8})}}if(fight||p.dead||seat.t>.5&&pushed())stand()}
   /* two minutes without a finger moving */
   const I=G.input,moved=lp.distanceToSquared(p.pos)>.0004||Math.abs(I.move.x)+Math.abs(I.move.y)>.05||Math.abs(I.look.x)+Math.abs(I.look.y)>.0004||p.aim.active;lp.copy(p.pos);const may=!moved&&!seat&&!fight&&p.grounded&&!p.bonded&&!p.swimming&&!p.gliding&&!p.frozen&&!p.dead&&!(G.guardians&&G.guardians.event)&&!(G.tales&&G.tales.now);still=may?still+dt:0;
   if(doze){doze.t+=dt;if(!may||pushed()){wakeWill();still=0}else if((doze.s-=dt)<=0){doze.s=3.1;snd('snore',{vol:.35})}}else if(still>120)nod();
   if((scanT-=dt)<=0){scanT=.5;scan()}}};
 const fresh=()=>{const tk=run;run=null;if(tk)tk.dead=true;K.wake();if(tk)for(const f of tk.off.splice(0))try{f()}catch(e){}for(const s of shafts.slice())s.end(false);drop();if(seat){seat=null;const p=P();p.frozen=false;p.model.seat&&p.model.seat(null);p.model.hold&&p.model.hold(null);p.shot(null,0)}wakeWill();still=0;busyT=20;table=null;scanT=2;const o=D();if(o.mom.shells===undefined&&G.save.d.sigils.length)o.mom.shells=day()};
 G.on('newgame',fresh);G.on('loaded',fresh);for(const e of['waited','slept','travel','faint'])G.on(e,()=>{stop();for(const s of shafts.slice())s.end(false)});
 return T}
