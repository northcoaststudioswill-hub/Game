/* G.levels: `untitled_1`, the side view game on Will's computer. Not hooked into the valley. The desk (shell.js) plays it through games/untitled_1/index.js.
   L.play('untitled_1','PECKLET',{tune:'snappy'|'floaty',at:floppy}) -> starts it, on its own stage, over whatever is going on.
   L.guest=true: somebody else draws and keeps the page (the shell). L.onExit(result) when it is over, L.onQuit() on the cross.
   L.hand = f(S,out) plays instead of you (level-auto.js bot). L.leave(). L.now: the run, or null. Event levelDone{id,buddy,t,crashes}.
   Files: level-feel numbers | level-sim rules | level-auto bots and crumbs | level-touch hands and the card at the end | level-tune music |
   level-draw looks | level-things what moves | level-pose the body in the air | level-stage camera | worlds/ the course */
import {sp} from '../core/data.js';import {STEP,KIND} from './level-feel.js';import {createSim} from './level-sim.js';import {bot,layCrumbs} from './level-auto.js';import {createHands} from './level-touch.js';import {createDraw} from './level-draw.js';import {createStage} from './level-stage.js';import {createTune} from './level-tune.js';import {W as untitled} from './worlds/untitled-1.js';
const WORLDS={untitled_1:untitled},NOTES=[1,1.125,1.25,1.5,1.6667,2,2.25,2.5],WILL={GLIDE:44,DASH:38}; /* seconds. Good hands get there, sloppy ones do not; 58 for everybody was a present */
/* the best line anybody flew on this machine: a white arrow flies it again, next to you */
const MEM={},KEY='untitled_1.line',best=id=>{if(!MEM[id])try{MEM[id]=(JSON.parse(localStorage.getItem(KEY)||'{}'))[id]||null}catch(e){MEM[id]=null}return MEM[id]},keepBest=(id,b)=>{MEM[id]=b;try{localStorage.setItem(KEY,JSON.stringify({[id]:b}))}catch(e){}};
export function createLevels(G){let now=null,stage=null,old=null,sum=null;const tune=createTune(G),snd=(n,o)=>{try{G.audio&&G.audio.play(n,o)}catch(e){}};
 const L={get now(){return now},hand:null,bot,worlds:Object.keys(WORLDS),onEnd:null,onExit:null,guest:false,
  list:()=>Object.keys(KIND),
  play(id='untitled_1',species='PECKLET',o={}){const W0=WORLDS[id],kind=sp(species)&&sp(species).bond;if(!W0||!KIND[kind])return false;if(now)close();
   const tn=o.tune||'snappy',W=Object.assign({},W0,{crumbs:layCrumbs(W0,kind,tn).concat(W0.extra||[])});W.shelf=(W0.extra||[]).length;
   const S=createSim(W,{kind,tune:tn,at:o.at||0});
   if(!o.at){/* it falls out of the cable */S.y=S.py=S.y+8.5;S.on=null;S.jumped=true;S.air=1;S.flaps=0}
   now={id,species,kind,S,W,I:{x:0,jump:false,act:false},acc:0,auto:false,wait:0,stop:0,step:0,note:0,noteT:9,t:0,endT:0,o,steer:false,stuck:0,D:null,H:null,b:best(id)};
   now.D=createDraw(G,W,S,species);stage=stage||createStage(G);now.D.aspect=innerWidth/innerHeight;now.D.update(0,1,0);now.D.cam.w=0;now.D.cam.lead=(innerWidth<innerHeight?.29:.18)*11;now.D.cam.y=W.saves[o.at||0][1];
   now.H=createHands(G,{onQuit:quit,onTap:(x,y)=>now&&now.tap?now.tap(x,y):false});now.H.show(KIND[kind].button);
   if(!L.guest){if(!old){old=G.draw;G.draw=draw}G.mode!=='level'&&G.setMode&&G.setMode('level');const ui=document.getElementById('ui');if(ui)ui.style.visibility='hidden';if(G.audio&&G.audio.music)G.audio.music('none')}
   G.emit&&G.emit('levelStart',{id,buddy:species});return now},
  again(o){const n=now;if(!n)return;const dev=n.H.device;L.play(n.id,n.species,Object.assign({},n.o,o));now.H.device=dev},
  leave(){if(!now)return;close();tune.stop();sum=null;if(old){G.draw=old;old=null}if(L.guest)return;const ui=document.getElementById('ui');if(ui)ui.style.visibility='';if(G.audio&&G.audio.music)G.audio.music(null);G.setMode&&G.setMode(L.back||'play')},
  update,draw};
 function close(){now.H.dispose();now.D.dispose();now=null}
 function quit(){if(sum&&L.onExit)L.onExit(sum);else if(L.onQuit)L.onQuit();else L.leave()}
 function draw(){if(!now)return old&&old();const S=now.S;stage.draw(now.D,S.mode==='crash'&&S.mt<.15?1:0)}
 function say(n,v){const{S,D,H}=now;D.on(n,v);
  if(n==='jump'){snd('jump',{vol:.8});H.buzz(6)}else if(n==='land'){snd('land',{vol:.35+Math.min(1,v/15)*.8});if(S.on&&S.on.live)snd('bounce',{vol:.35,rate:1.5});H.buzz(8);now.step=0}else if(n==='flap'){snd('flap');H.buzz(6)}else if(n==='glide')snd('glide',{vol:.8});
  else if(n==='swoop'){snd('dodge',{vol:1.5,rate:.75+v*.02});snd('flap',{vol:1.2,rate:.8});H.buzz(16);now.stop=.035;H.hint(null)}
  else if(n==='fan'){snd('glide',{vol:1.5,rate:1.4});now.fanT=.55}else if(n==='charge'){snd('dodge',{vol:1.2,rate:.8});snd('strong',{vol:.25});H.buzz(14)}
  else if(n==='key'){snd('bounce',{vol:1.5,rate:.75});snd('clack',{vol:1.6,rate:.6});snd('jump',{vol:.7,rate:.8});H.buzz(24);now.stop=.04}
  else if(n==='smash'){snd('rock_break',{vol:1.1,rate:1.15});snd('shield_crack',{vol:.7});H.buzz(26);now.stop=.05;H.hint(null)}
  else if(n==='close'){snd('lost',{vol:.8});snd('clack',{vol:1.2})}
  else if(n==='hook'){snd('pluck',{vol:.9});H.buzz(10)}
  else if(n==='yank'){snd('mumble',{vol:.6,rate:1.6});snd('whistle',{vol:.55,rate:1.4});H.buzz(30);now.twang=.22}
  else if(n==='tight'){snd('clang',{vol:.45,rate:1.6});snd('bounce',{vol:1.3,rate:1.25});snd('land',{vol:.8});H.buzz(18);now.stop=.03}
  else if(n==='plug'){snd('stamp',{vol:1.1});snd('shine',{vol:.9});snd('glide',{vol:1.6,rate:.6});H.buzz(24)}
  else if(n==='wind'){snd('glide',{vol:1.3,rate:.7});if((now.winds=(now.winds||0)+1)>1&&S.kind==='GLIDE')H.hint('LET GO',1.6)}
  else if(n==='crumb'){now.note=now.noteT<1.1?Math.min(NOTES.length-1,now.note+1):0;now.noteT=0;snd('trail',{vol:.62,rate:NOTES[now.note]})}
  else if(n==='save'){snd('clack',{vol:1.1});snd('stamp',{vol:.7})}else if(n==='bonk'){snd('thud',{vol:.7});H.buzz(20);if(S.kind==='GLIDE'&&now.I.jump&&S.solids.some(s=>s.hang&&!s.off&&Math.abs(S.x-s.a)<1))H.hint('LET GO',1.8)}else if(n==='head')snd('thud',{vol:.35,rate:1.4});
  else if(n==='crash'){snd('glitch',{vol:1.2});H.buzz(30)}else if(n==='back')snd('ui_ok',{vol:.6});else if(n==='hotfix'){snd('whistle',{vol:.4});now.nail=.55}
  else if(n==='fix'){snd('whistle',{vol:.4});now.nail=.3}
  else if(n==='done'){H.show(null);H.hint(null);H.buzz(40);snd('whistle',{vol:.5,rate:.8});G.emit&&G.emit('levelDone',{id:now.id,buddy:now.species,t:v,crashes:S.crashes,where:S.where,fixed:S.fixed.length,auto:now.auto,steer:now.steer,first:S.first,tune:S.tune,yanks:S.yanks})}}
 /* the card: what he says, your time, the line you flew as one stroke, and what there still is to get */
 function finish(){const{S,H,W,b}=now,t=Math.round(S.run*10)/10,shelf=S.crumbs.slice(-W.shelf).filter(c=>c.got).length,marks=[!S.crashes,shelf===W.shelf,t<WILL[S.kind]].map(m=>m&&!now.alone),note=S.fixed.length?'That was a feature, not a bug.':S.crashes>=3?'Works on my machine.':'Shipped it.';
  const first=!b||t<b.t;if(first&&S.path.length>20)keepBest(now.id,{t,p:S.path.slice(0,1400)});
  sum={done:true,time:sum?Math.min(sum.time,t):t,note,marks:sum?marks.map((m,i)=>m||sum.marks[i]):marks,pays:{fiber:6}};
  H.card({big:note,time:t.toFixed(1)+' s',first:b&&first?(b.t-t).toFixed(1)+' s faster':'',path:S.path,before:b&&b.p,marks:[['no crash',marks[0]],['the high shelf, '+shelf+' of '+W.shelf,marks[1]],['faster than Will, '+WILL[S.kind]+' s',marks[2]]]});if(L.onEnd)L.onEnd(now)}
 function update(dt){if(!now)return;dt=Math.min(dt,.05);const{S,D,H,I}=now;now.t+=dt;now.noteT+=dt;H.update(dt);
  if(now.tap){I.x=0;I.jump=I.act=false}
  else if(!L.hand){/* nobody there any more, and it stands before a step: after a while it goes on alone. Touch the glass and it is yours again */
   now.quiet=H.x||H.jump||H.act?0:(now.quiet||0)+dt;if(!now.quiet)now.self=null;
   I.jump=H.jump;I.act=H.act;
   /* one thumb: nobody steers for a second and a half after the first hop, or for two and a half at all, and off it goes. Touch the left and it is yours again */
   if(H.x)H.left=true;
   if(H.left){now.steer=true;now.auto=false;I.x=H.x}else if(now.auto){I.x=.9;if(S.kind==='DASH'&&now.W.route.DASH.some(q=>q[2]==='act'&&S.x>=q[0]&&S.x<q[1]))I.act=true}else{I.x=0;now.wait+=dt;if(now.wait>(S.first>=0?1.5:2.5))now.auto=true}
   /* stands there and pushes: say the one word */
   now.stuck=S.mode==='run'&&S.on&&I.x&&Math.abs(S.vx)<.2?now.stuck+dt:0;if(now.stuck>.9){now.stuck=0;const r=S.K.charge&&S.reds.some(q=>!q.off&&Math.abs(q.a-S.x)<1.2);if(r)H.hint('CHARGE',2,true);else if(I.jump)S.jumpWas=false;/* holds the button already: it hops for him, then he lets go by himself */else if(now.quiet>9&&!now.self){now.self=bot(now.W.route[S.kind][S.tune]||now.W.route[S.kind],{late:.1});now.alone=true}else if(!now.self)H.hint('JUMP',2)}}
  if(now.stop>0){now.stop-=dt;D.update(dt*.12,1,tune.beat(now.t));return}
  now.acc+=dt;let n=0;while(now.acc>=STEP&&n<8){const h=L.hand||now.self;if(h&&!now.tap)h(S,I);S.step(I);now.acc-=STEP;n++;
   for(let i=0;i<S.ev.length;i++)if(typeof S.ev[i]==='string'){const v=S.ev[i+1];say(S.ev[i],v)}S.ev.length=0;if(now.stop>0)break}
  if(n>=8)now.acc=0;
  if(S.on&&Math.abs(S.vx)>1&&S.mode==='run'){now.step+=Math.abs(S.vx)*dt;if(now.step>(S.on.live?2.6:1.5)){now.step=0;if(S.on.live)snd('trail',{vol:.22,rate:.6+Math.abs(S.vx)*.05});else snd('step_wood',{vol:.55,rate:1.25})}}
  if(now.twang>0&&(now.twang-=dt)<=0){snd('bounce',{vol:1.6,rate:.7});snd('hurt',{vol:.5,rate:1.4})}
  if(S.fan&&(now.fanT-=dt)<0){now.fanT=.5;snd('glide',{vol:1.2,rate:1.5})}if(now.nail>0&&(now.nail-=dt)<=0){snd('build',{vol:.9});D.puff(8,S.x,S.y,0,1)}
  if(D.stuckIn&&!now.squeak){now.squeak=true;snd('burp',{vol:1,rate:1.3});H.buzz(20)}
  if(D.popped&&!now.popped){now.popped=true;snd('pop');snd('bounce',{vol:1.1,rate:.7});snd('join',{vol:.7})}
  if(H.ready&&S.K.charge)H.ready(S.cd<=0&&!S.aired);
  /* the arrow that flies your best run again */
  if(now.b&&S.mode!=='done'){const p=now.b.p,k=S.run*10,i=Math.floor(k)*2;if(i+3<p.length){const f=k%1;D.ghost(p[i]+(p[i+2]-p[i])*f,p[i+1]+(p[i+3]-p[i+1])*f)}else D.ghost(null)}else D.ghost(null);
  tune.update(S.maxX>214?1:S.maxX>128?.75:S.maxX>46?.4:0);D.update(dt,S.mode==='run'||S.mode==='yank'?now.acc/STEP:1,tune.beat(now.t));
  if(S.mode==='done'){now.endT+=dt;if(now.endT>1.75&&!now.told){now.told=true;finish();const n=now;now.tapT=.45;now.tap=(x)=>{if(now!==n||n.tapT>0||x<0)return true;snd('ui_ok');L.again();return true}}
   if(now.tapT>0)now.tapT-=dt;if(now.endT>5.4&&!now.o.stay){if(L.onExit){const f=sum;now.endT=-99;L.onExit(f)}else L.leave()}}}
 return L}
