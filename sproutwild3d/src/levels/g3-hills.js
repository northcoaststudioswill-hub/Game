/* TWO HILLS. "An open world. It has two hills." One game of the shelf, by the interface in shell.js.
   g3-rules what is true | g3-hand who plays when nobody does | g3-island, g3-things, g3-draw what you see | g3-touch your hands | g3-tune what you hear */
import {STEP,OPEN_AT,createRules} from './g3-rules.js';import {hand} from './g3-hand.js';import {createDraw} from './g3-draw.js';import {createTouch} from './g3-touch.js';import {createSound} from './g3-tune.js';
export const twoHills=G=>{let now=null;
 const game={id:'two_hills',title:'TWO HILLS',kind:'work',box:'An open world. It has two hills.',colors:['#2585c8','#3cc6bc'],menu:()=>null,get now(){return now},hand:null,bot:hand,
  play(species='PECKLET',o={}){if(now)game.dispose();return new Promise(res=>{const S=createRules(),D=createDraw(G,S,species),snd=createSound(G),H=createTouch(G,{onQuit:()=>finish({done:false,time:S.run})});
    const n=now={S,D,H,snd,species,I:{x:0,y:0,a:false},acc:0,t:0,freeze:0,heavy:D.creature.height>1.5?1.3:.9,res,stopped:false,pops:0,o,steps:0,side:0,same:0,shy:0,L:{x:0,z:0}};D.sfx=(k,a)=>{if(k==='moo')snd.moo(1);else if(k==='moo2')snd.moo(1.5);else if(k==='plop')snd.splash(a?1:.6);else snd[k]&&snd[k]()};n.finish=finish;D.update(0,1,0);
    function finish(r){if(n.stopped)return;n.stopped=true;snd.stop();res(r)}})},
  update(dt){const n=now;if(!n)return;dt=Math.min(dt,.05);const{S,D,H,I,snd}=n;n.t+=dt;H.update();I.x=H.x;I.y=H.y;
   if(H.rel){H.rel=0;if(S.mode==='air'&&S.y>S.level()+1.2&&!S.slam&&S.air>.12)H.q=Math.max(1,H.q)}
   if(n.freeze>0){n.freeze-=dt;dt*=.12}n.acc+=dt;let c=0;while(n.acc>=STEP&&c<8){I.a=false;if(H.q>0&&!S.was){H.q--;I.a=true}if(game.hand)game.hand(S,I);S.step(I);n.acc-=STEP;c++;const e=S.ev;for(let i=0;i<e.length;i+=4)say(n,e[i],e[i+1],e[i+2],e[i+3]);e.length=0}if(c>=8)n.acc=0;
   const b=snd.beat();snd.update(S.mode!=='in'&&S.mode!=='up'&&S.mode!=='done');D.update(dt,Math.min(1,n.acc/STEP),b===null?n.t*2:b);
   /* bounced on the one hill for a while: MOVE. Over the other one and never slams: SLAM, and only while a slam would count */
   let tk=null;if(!game.hand&&!S.opened&&(S.mode==='air'&&!S.slam||S.mode==='touch')){if(n.same>=(H.any?2:1)&&S.x*n.side>-1.5)tk='move';else if(n.shy>=2&&S.mode==='air'&&S.air>.15&&S.vy<9&&S.y>S.level()+1.6){S.lead(n.L);if((n.L.x<0?'L':'R')!==S.last&&Math.hypot(Math.abs(n.L.x)-5.6,n.L.z)<5.9)tk='slam'}}H.teach(tk,-n.side);
   if(S.mode==='walk'){n.steps+=Math.hypot(S.vx,S.vz)*dt;if(n.steps>1.7){n.steps=0;try{G.audio.play('step_sand',{vol:.6,rate:n.heavy>1?.7:1.2})}catch(e){}}}
   if(S.mode==='done'&&D.gone>4.2&&!n.stopped){const sp=S.spots.filter(Boolean).length,m=[S.best>=12,sp===S.spots.length,S.semis.every(q=>q.got)];n.finish({done:true,time:Math.round(S.run*10)/10,note:S.wet>3?'Works on my machine.':S.best>=10?'That was a feature, not a bug.':'Shipped it.',marks:m,pays:{berry:10},drums:S.good,row:S.best,spots:sp,wet:S.wet,semis:S.semis.filter(q=>q.got).length,first:S.first,device:H.device})}},
  draw(){now&&now.D.draw()},
  dispose(){const n=now;if(!n)return;now=null;if(!n.stopped){n.stopped=true;n.snd.stop();n.res({done:false,time:n.S.run})}n.H.dispose();n.D.dispose()}};
 function say(n,e,a,b,c){const{S,D,H,snd}=n;D.on(e,a,b,c);
  if(e==='drum'){if(a){n.same=a===n.side?n.same+1:0;n.side=a}n.shy=b?0:n.shy+1;snd.drum(a||(S.x<0?-1:1),S.c,b,n.heavy);H.buzz(b?22:9);if(b&&S.c>=2)n.freeze=.035}else if(e==='late'){snd.drum(S.x<0?-1:1,S.c,2,n.heavy);H.buzz(22)}
  else if(e==='toss')snd.toss(b);else if(e==='slam')snd.slam();else if(e==='jump')snd.jump();else if(e==='thud')snd.thud(a);else if(e==='spot')snd.pop(n.pops++);else if(e==='semi')snd.semi();else if(e==='splash')snd.splash(1);else if(e==='burp')snd.burp();
  else if(e==='kick'){snd.kick(a,b);H.buzz(7)}else if(e==='swim')snd.swim();else if(e==='tired')snd.tired();else if(e==='scratch'){snd.scratch();H.buzz(12)}else if(e==='flick')snd.flick();else if(e==='open'){snd.sigh();snd.band()}else if(e==='shut'){snd.shut();H.buzz(30)}else if(e==='tremble'){snd.tremble();H.buzz([20,30,20,30,40,30,60])}else if(e==='blow'){snd.blow();H.buzz(400)}else if(e==='done')snd.plug()}
 return game};
