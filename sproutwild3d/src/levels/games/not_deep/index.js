/* IT'S NOT THAT DEEP. "It is a hot tub. How deep can it be." One game of the shelf, by the interface in shell.js. A work game: brings ingots.
   rules.js what is true | hand.js who plays when nobody does | water.js the shaft | things.js what floats in it | tub.js the tub, and the two in it | draw.js what you see | touch.js your hands | tune.js what you hear */
import {sp} from '../../../core/data.js';import {STEP,DUCKS,B,createRules} from './rules.js';import {hand} from './hand.js';import {createDraw} from './draw.js';import {createTouch} from './touch.js';import {createSound} from './tune.js';import {makeTitle} from '../../shell-title-not_deep.js';
export default G=>{let now=null;const cl=(x,a,b)=>x<a?a:x>b?b:x;
 const game={id:'not_deep',title:"IT'S NOT THAT DEEP",box:'It is a hot tub. How deep can it be.',colors:['#0b5a78','#46dcd6'],kind:'work',who:s=>['SWIM','GLOW'].includes((sp(s)||{}).bond),menu:()=>makeTitle(G,game,G.shell?G.shell.snd:{play(){},music(){}}),get now(){return now},hand:null,bot:hand,
  play(species='BESSLING',o={}){if(now)game.dispose();return new Promise(res=>{const S=createRules({long:(sp(species)||{}).bond==='SWIM'}),snd=createSound(G),H=createTouch(G,{onQuit:()=>finish({done:false,time:S.run})}),D=createDraw(G,S,species,H);const n=now={S,D,H,snd,species,I:{x:0,y:0,a:false},acc:0,t:0,freeze:0,stopped:false,gx:0,gy:.3,buf:0,still:0,seen:0};D.sfx=(k,...a)=>snd[k]&&snd[k](...a);n.finish=finish;D.update(0,1);
    function finish(r){if(n.stopped)return;n.stopped=true;snd.stop();res(r)}})},
  update(dt){const n=now;if(!n)return;dt=Math.min(dt,.05);const{S,D,H,I,snd}=n;n.t+=dt;H.update();
   /* the thumb drags it about one to one; it stays where you left it */
   const tall=innerWidth<innerHeight,sky=S.mode==='sky',m=(tall?.029:.036)*(sky?1.7:1)*(tall?390/Math.min(innerWidth,520):390/Math.min(innerHeight,520)),lim=sky?19:6;n.gx=cl(n.gx+H.dx*m,-lim,lim);n.gy=cl(n.gy-H.dy*m,-lim,lim);if(H.dx||H.dy)n.still=0;else n.still+=dt;H.dx=H.dy=0;
   if(S.mode!==n.mode){n.mode=S.mode;n.gx=S.x;n.gy=S.y;n.free=true}
   if(n.freeze>0){n.freeze-=dt;dt*=.10}n.acc+=dt;let c=0;while(n.acc>=STEP&&c<8){I.a=false;if(H.q>0&&!S.was){H.q--;I.a=true}
    if(H.x||H.y){I.x=H.x;I.y=H.y;n.gx=S.x;n.gy=S.y;n.free=true}else{const ex=n.gx-S.x,ey=n.gy-S.y,k=sky?.55:1.35;if(n.free&&n.still>0&&!H.dx){I.x=I.y=0}else{n.free=false;I.x=cl(ex*k,-1,1);I.y=cl(ey*k,-1,1)}}
    if(sky&&(n.still>.2||S.h<30&&Math.hypot(S.x,S.y)<5.5)){n.gx+=(S.x-n.gx)*.05;n.gy+=(S.y-n.gy)*.05}
    if(S.hold>0||S.zone===2&&S.yawn){n.gx+=(S.x-n.gx)*.05;n.gy+=(S.y-n.gy)*.05}
    if(game.hand)game.hand(S,I);S.step(I);n.acc-=STEP;c++;const e=S.ev;for(let i=0;i<e.length;i+=4)say(n,e[i],e[i+1],e[i+2],e[i+3]);e.length=0}if(c>=8)n.acc=0;
   const b=snd.heart(dt,S);snd.depth(S);snd.update(dt,S);D.update(dt,Math.min(1,n.acc/STEP),b);
   /* only for who needs it: nobody has kicked yet, or not for a long time; nobody has steered yet */
   let tk=null;if(!game.hand&&S.mode==='swim'){if(S.kicks===0&&S.run>1.1||S.idle>4.5||S.good===0&&S.kicks>3&&S.run>4&&S.run<30)tk='kick';else if(H.moved<30&&S.run>6&&S.run<40)tk='steer'}else if(!game.hand&&S.mode==='sky'&&S.mt>1&&S.mt<4&&n.still>.5&&Math.hypot(S.x,S.y)>5&&!(H.x||H.y))tk='steer';H.teach(tk);
   if(D.over&&!n.stopped){const mk=[S.best>=10,S.squeezed===DUCKS.length,S.pokes>0];n.finish({done:true,time:Math.round(S.run*10)/10,note:S.miss?'Works on my machine.':S.best>=10?'That was a feature, not a bug.':'Shipped it.',marks:mk,pays:{ingot:3},best:S.best,ducks:S.squeezed,boings:S.hits,foam:S.foam,first:S.first,miss:S.miss,device:H.device})}},
  draw(){now&&now.D.draw()},
  dispose(){const n=now;if(!n)return;now=null;if(!n.stopped){n.stopped=true;n.snd.stop()}n.H.dispose();n.D.dispose()}};
 function say(n,e,a,b,c){const{S,D,H,snd}=n;D.on(e,a,b,c);
  if(e==='thump'){snd.thump(a);H.buzz(14);n.freeze=.02}else if(e==='kick')snd.kick();else if(e==='foam')snd.foam(a);else if(e==='duck'){snd.duck(b);H.buzz(8)}else if(e==='boing'){snd.boing();H.buzz(24);n.freeze=.05;n.gx=S.x+b*2.4;n.gy=S.y+c*2.4}else if(e==='wall')snd.wall();else if(e==='trunks')snd.trunks();else if(e==='warm')snd.warm();
  else if(e==='poke'){snd.poke();H.buzz([20,40,30]);n.freeze=.07}else if(e==='wake'||e==='yawn'||e==='lick'||e==='stuck'||e==='grab'||e==='flail'||e==='tuck'||e==='hole')snd[e]();else if(e==='zone'){if(a===3){snd.gulp();H.buzz(40)}}else if(e==='blorp'){snd.blorp();H.buzz(300)}else if(e==='flip'){snd.flip();snd.air()}
  if(e==='hole'){snd.hush();H.buzz(50)}else if(e==='splash')H.buzz(200)}
 return game}
