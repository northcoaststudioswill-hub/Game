/* NUMBER TWO. "There was never a Number One." A game of the shelf, by the interface in shell.js. Work game: brings fiber. Everything in here is ours, Will may strike or rename it.
   course what stands where | rules what is true | hand who plays when nobody does | art the drawings | draw the picture | touch your thumb | tune what you hear | the title is ../../shell-title-number_two.js */
import {STEP,createRules} from './rules.js';import {hand} from './hand.js';import {createDraw} from './draw.js';import {createTouch} from './touch.js';import {createSound} from './tune.js';import {sp} from '../../../core/data.js';import {makeTitle} from '../../shell-title-number_two.js';
const known={side:0,up:0,down:0};
export default G=>{let now=null;
 const game={id:'number_two',title:'NUMBER TWO',box:'There was never a Number One.',kind:'work',colors:['#c9527e','#ffd873'],who:s=>{const q=sp(s)||{};return q.bond==='DASH'||(q.t||[]).includes(0)},
  menu:()=>G.shell&&G.shell.snd?makeTitle(G,game,G.shell.snd):null,get now(){return now},hand:null,bot:hand,
  play(species='PECKLET',o={}){if(now)game.dispose();return new Promise(res=>{const S=createRules({seed:o.seed||1+(Math.random()*999|0),far:o.far||0});if((sp(species)||{}).bond==='DASH')S.fast=.4;const D=createDraw(G,S,species),snd=createSound(G),H=createTouch(G,{onQuit:()=>finish({done:false,time:S.run})}),n=now={S,D,H,snd,species,I:{sw:''},acc:0,t:0,freeze:0,slow:0,res,stopped:false,o,step:0,falls:0,finish};
    D.sfx=(k,a)=>{if(k==='toot'||k==='peep')snd[k](a)};D.update(0,1,0);function finish(r){if(n.stopped)return;n.stopped=true;snd.stop();res(r)}})},
  update(dt){const n=now;if(!n)return;dt=Math.min(dt,.05);const{S,D,H,I,snd}=n;n.t+=dt;H.update(dt);
   /* somebody who has not found it out: the world waits a little and a thumb shows it. Only once for each, and it does not wait for ever */
   const w=!game.hand&&S.want&&!known[S.want]&&!S.did[S.want]?S.want:null;if(w){n.slow+=dt;H.teach(w,S.wantD);if(n.slow>2.8){known[w]=1;n.slow=0;H.teach(null)}else dt*=.10}else if(n.slow){n.slow=0;H.teach(null)}
   if(n.freeze>0){n.freeze-=dt;dt*=.1}n.acc+=dt;let c=0;while(n.acc>=STEP&&c<8){I.sw='';if(H.q.length)I.sw=H.q.shift();else if(game.hand)game.hand(S,I);S.step(I);n.acc-=STEP;c++;const e=S.ev;for(let i=0;i<e.length;i+=3)say(n,e[i],e[i+1],e[i+2]);e.length=0}if(c>=8)n.acc=0;for(const k in known)if(S.did[k])known[k]=1;
   const b=snd.beat();snd.update();D.update(dt,1,b===null?n.t*2.2:b);
   if(S.mode==='run'&&!S.y&&S.slide<=0&&S.lane<3){n.step+=S.v*dt;if(n.step>2.4){n.step=0;try{G.audio.play('step_snow',{vol:.35,rate:1.4+.2*Math.random()})}catch(e){}}}
   if(S.mode==='done'&&!n.stopped){const L=S.letters.filter(Boolean).length,m=[S.bonks+S.falls===0,S.phews>=12,L===3];n.finish({done:true,time:Math.round(S.run*10)/10,note:m[0]?'Nobody saw that.':S.phews>=12?'Everybody smelled that.':S.bonks>=12?'Should have gone before we left.':L===3?'Fixed the sign. Not the toilet.':'Held it. Mostly.',marks:m,pays:{fiber:6},phews:S.phews,bonks:S.bonks,letters:L,gassed:S.gassed,falls:S.falls,device:H.device})}},
  draw(){now&&now.D.draw()},
  dispose(){const n=now;if(!n)return;now=null;if(!n.stopped){n.stopped=true;n.snd.stop();n.res({done:false,time:n.S.run})}n.H.dispose();n.D.dispose()}};
 function say(n,e,a,b){const{S,D,H,snd}=n;D.on(e,a,b);
  if(e==='side'){snd.side(a);H.buzz(6)}else if(e==='gas'){const it=S.items[a];if(b===2)snd.clack(it.qi,.34);else snd.flop()}else if(e==='phew'){snd.phew(a);H.buzz([10,20,26]);H.count(S.phews);n.freeze=.045}
  else if(e==='bonk'){snd.bonk();H.buzz(45);n.freeze=.07;H.teach(null)}else if(e==='beans'){a===3?snd.long():snd.beans();H.buzz([60,30,60,30,60]);n.freeze=.05}else if(e==='letter'){snd.letter();H.letter(a);H.buzz(20)}
  else if(e==='go'){snd.part(0)}else if(e==='knock'){snd.duck(.12);snd.knock()}else if(e==='open'){snd.latch();snd.voice(a===1?.95:.8,4)}else if(e==='blast'){snd.blast();H.buzz(120)}else if(e==='fell'){snd.fell();snd.voice(1.5,1)}else if(e==='over'){snd.duck(1);snd.part(1)}
  else if(e==='yoink'){snd.yoink();H.buzz(60)}else if(e==='rip'){snd.rip();snd.voice(.8,2);snd.part(-1);H.buzz(40)}else if(e==='boing'){snd.boing();snd.part(2);H.buzz(30)}else if(e==='slam'){snd.part(-1);snd.slam();H.hush();H.buzz(40)}else if(e==='relief'){snd.relief();H.buzz([200,40,120,40,300])}
  else if(e==='paw')snd.pat();else if(e==='gone'){snd.gone();setTimeout(()=>now===n&&snd.cricket(),250)}else if(snd[e])snd[e](a)}
 return game};
