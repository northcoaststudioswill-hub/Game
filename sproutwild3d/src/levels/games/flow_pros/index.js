/* FLOW PROS: THE PINBALL. "Paid for by Flow Pros. (They have not paid.)" One game of the shelf, by the interface in shell.js. A hangout game: brings nothing home, except the two of you closer.
   rules.js what is true | hand.js who plays when nobody does | table.js the table and who is stuck in it | ball.js your buddy, rolled up | draw.js what you see | touch.js your hands | tune.js what you hear */
import {sp} from '../../../core/data.js';import {STEP,createRules} from './rules.js';import {hand} from './hand.js';import {createDraw} from './draw.js';import {createTouch} from './touch.js';import {createSound} from './tune.js';import {makeTitle} from '../../shell-title-flow_pros.js';
export default G=>{let now=null;
 const lucky=s=>((sp(s)||{}).t||[]).includes(5),game={id:'flow_pros',title:'FLOW PROS: THE PINBALL',box:'Paid for by Flow Pros. (They have not paid.)',colors:['#3a1050','#ff5a9a'],kind:'hangout',who:s=>(sp(s)||{}).bond==='GLOW'||lucky(s),menu:()=>makeTitle(G,game,G.shell?G.shell.snd:{play(){},music(){}}),get now(){return now},hand:null,bot:hand,
  play(species='CLOVERIMP',o={}){if(now)game.dispose();return new Promise(res=>{const S=createRules({save:lucky(species),seed:o.seed||1+(Math.random()*99999|0)}),snd=createSound(G),H=createTouch(G,{onQuit:()=>finish({done:false,time:S.run})}),D=createDraw(G,S,species,H);const n=now={S,D,H,snd,species,I:{l:false,r:false,n:false},acc:0,freeze:0,stopped:false,miss:0};D.sfx=(k,...a)=>snd[k]&&snd[k](...a);D.update(0,1);
    function finish(r){if(n.stopped)return;n.stopped=true;snd.stop();res(r)}n.finish=finish})},
  update(dt){const n=now;if(!n)return;dt=Math.min(dt,.05);const{S,D,H,I,snd}=n;H.update(dt);const full=dt;if(n.freeze>0){n.freeze-=dt;dt*=.08}n.acc+=dt;I.l=H.l;I.r=H.r;I.n=!!H.n;H.n=0;let c=0;while(n.acc>=STEP&&c<28){if(game.hand)game.hand(S,I);S.step(I);I.n=false;n.acc-=STEP;c++;const e=S.ev;for(let i=0;i<e.length;i+=4)say(n,e[i],e[i+1],e[i+2],e[i+3]);e.length=0}if(c>=28)n.acc=0;
   snd.update(full,S);D.update(full,Math.min(1,n.acc/STEP));
   /* the ghost thumbs: until you have used them. In the water once more, because now they do something else */
   let b=0;if(!game.hand&&S.mode==='play'){if(!S.burst){if(!H.used[0]&&S.run>1.0)b|=1;if(!H.used[1]&&S.run>1.0)b|=2;if(S.drains>1&&H.any<2)b=3}else if(S.sub>.3&&S.quiet>1.5)b=S.t%1.1<.55?1:2}H.teach(b);
   if(D.over&&!n.stopped)n.finish({done:true,time:Math.round(S.run*10)/10,note:S.digits===10?'That was a feature, not a bug.':S.drains>4?'Works on my machine.':'Shipped it.',marks:[S.drains===0,!!S.dogsDry,S.digits===10&&S.drains<3],pays:{},drains:S.drains,dogs:S.dog,digits:S.digits,first:S.first,device:H.device})},
  draw(){now&&now.D.draw()},
  dispose(){const n=now;if(!n)return;now=null;if(!n.stopped){n.stopped=true;n.snd.stop()}n.H.dispose();n.D.dispose()}};
 function say(n,e,a,b,c){const{S,D,H,snd}=n;D.on(e,a,b,c);if(snd[e]&&e!=='update'&&e!=='stop')e==='shot'?snd.shot(a,b):snd[e](a,b);
  if(e==='bump'){H.buzz(14);n.freeze=.022}else if(e==='pipe'){H.buzz(26);n.freeze=.045}else if(e==='burst'){H.buzz([60,30,120]);n.freeze=.09}else if(e==='shot')H.buzz(10);else if(e==='pop'){H.buzz(300);n.freeze=.10}else if(e==='nudge')H.buzz(30);else if(e==='drain')H.buzz([20,40,20,40,20])}
 return game}
