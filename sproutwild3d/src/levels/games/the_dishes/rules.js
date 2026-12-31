/* THE DISHES, the rules. No three.js, no sound: same presses, same run, in a browser or in plain node.
   createRules() -> S; S.step(I) moves one STEP. I: {on (aiming), x,y (the way it will fly, length 0..1 is the strength), fire (one press), tap (one press: a hop straight up)}.
   You live on the outside of a pile: a (round it, radians) and y (up). Falling onto a rim you stick to it. In the air time runs slowly while you aim, once per flight.
   mode: drop sit air bubble pot top done. S.ev = [name,a,b,c,...] flat, always three values after the name.
   A plate on a stick (kind spin) swings: S.dy is how far its rim is from where it lies, S.lift the speed it gives you when you let go now. l.gone: it has fallen off.
   Nobody can get stuck: after two hops that lead nowhere it walks along the rim to where the next one is, and left alone it goes on by itself. */
import {LEDGES,SPOONS,R0,TOP,POT,diff} from './pile.js';
export const STEP=1/120;
export const F={g:30,min:5.5,max:14.2,hold:.30,holdFor:.85,catch_:.55,drag:.35,fallMax:5.6,slide:1.15,spin:1.15,walk:2.6,idle:5.5,again:3.4,swing:4.6,amp:[.62,1.30],give:1.12};
const cl=(x,a,b)=>x<a?a:x>b?b:x,hyp=Math.hypot;
export function createRules(){const L=LEDGES.map(l=>l.kind==='spin'?{...l,gone:false}:l),spoons=SPOONS.map(s=>({...s}));
 const S={L,spoons,mode:'drop',mt:0,t:0,run:0,a:0,y:9,pa:0,py:9,va:0,vy:-4,at:0,ev:[],flings:0,own:0,arm:0,cramp:false,slips:0,best:0,air:0,aimed:false,held:0,slow:1,from:0,fy:0,same:0,calm:0,auto:0,autos:false,walkTo:null,face:0,lx:0,lz:0,wind:0,got:0,row:0,maxRow:0,airs:0,done:false,fork:-1,kind:0,since:0,dy:0,lift:0,far:0};
 const say=(n,a=0,b=0,c=0)=>S.ev.push(n,a,b,c);
 /* somebody who has hung about on one rim for long gets wider rims */
 const wide=l=>l.i>S.best?l.w+.9*S.kind:l.w,grab=l=>F.catch_+(l.i>S.best?.7*S.kind:0);
 S.next=()=>L[Math.min(L.length-1,S.at+1)];
 /* where a fling would go: fills out with points (a,y), returns the rim it would end on, or -1 */
 S.path=(x,y,out,n=26,dt=.045)=>{const p=Math.min(1,hyp(x,y));if(p<.02)return-1;const v=F.min+(F.max-F.min)*p;let va=x/p*v,vy=y/p*v+(S.mode==='sit'?S.lift:0),a=S.a,q=S.y,hit=-1;for(let i=0;i<n;i++){const sub=6,h=dt/sub;for(let j=0;j<sub;j++){const o=q;vy-=F.g*h;va*=1-F.drag*h;a+=va/R0*h;q+=vy*h;if(vy<0&&hit<0)for(const l of L)if(!l.gone&&o>=l.y-grab(l)&&q<l.y&&Math.abs(diff(l.a,a))<wide(l)){hit=l.i;q=l.y;break}if(hit>=0)break}if(out){out[i*2]=a;out[i*2+1]=q}if(hit>=0){if(out)for(let k=i+1;k<n;k++){out[k*2]=a;out[k*2+1]=q}break}}return hit};
 const throwIt=(x,y,own,hop)=>{/* somebody who has been throwing it anywhere for a while: it knows where the next rim is, and after a time it goes there */
  if(own)S.own++;else{if(S.mode==='sit'&&S.since>cl(9-(S.run-30)*.14,1.2,9)&&S.path(x,y)<=S.at){const q=S.help();if(q){x=q[0];y=q[1]}}}
  const p=Math.min(1,hyp(x,y)),v=F.min+(F.max-F.min)*p,k=p||1,air=S.mode==='air';const lift=air?0:S.lift*(hop?.62:1);S.va=x/k*v;S.vy=y/k*v+lift;S.dy=S.lift=0;S.far=lift;if(air){S.aimed=true;S.airs++}else{S.from=S.at;S.aimed=false;S.air=0;S.fy=S.y}S.mode='air';S.mt=0;S.held=0;S.walkTo=null;S.calm=0;S.flings++;S.fork=-1;say(air?'again':'fling',p,own?1:0,S.va);if(lift>3.2)say('cata',S.at,lift)};
 const sit=l=>{const up=l.i-S.at;S.mode='sit';S.mt=0;S.y=l.y;const v=S.vy;S.vy=0;S.va=0;S.aimed=false;S.held=0;
  if(l.i===S.from){S.same++;S.row=0}else if(up<0){S.slips++;S.same=0;S.row=0}else{S.same=0;S.row++;S.maxRow=Math.max(S.maxRow,S.row)}S.at=l.i;S.dy=S.lift=0;/* what nobody stands on any more stops turning */for(const q of L)if(q.gone===false&&q.i<l.i){q.gone=true;say('gone',q.i,S.air)}if(l.i>S.best){S.best=l.i;S.since=0}say('slap',l.i,up,v);
  if(l.kind==='fork'){S.fork=0;say('bend',l.i)}
  else if(l.kind==='pot'){S.mode='pot';say('pot',l.i)}
  else if(l.kind==='clean'){S.mode='top';say('top');S.end=S.t}};
 /* what it does when nobody helps: the overlap of this rim with the next one, then up */
 const plan=()=>{const l=L[S.at],n=S.next(),d=diff(S.a,n.a),reach=n.w*.72,w=Math.abs(d)>reach?S.a+Math.sign(d)*(Math.abs(d)-reach):S.a,lim=l.w*.9;return l.a+cl(diff(l.a,w),-lim,lim)};
 S.help=()=>{const n=S.next(),d=diff(S.a,n.a);let bx=0,by=1,bd=9e9;for(let x=-.95;x<=.951;x+=.1)for(const p of[.8,1]){const y=Math.sqrt(1-x*x);const h=S.path(x*p,y*p);if(h===n.i||n.kind==='fork'&&h===n.i+1||h>n.i&&n.kind==='spin'){const c=Math.abs(x-cl(d*.5,-.7,.7))+(1-p)*.2;if(c<bd){bd=c;bx=x*p;by=y*p}}}return bd<9e9?[bx,by]:null};
 S.step=I=>{S.t+=STEP;S.mt+=STEP;S.pa=S.a;S.py=S.y;const md=S.mode;let h=STEP;if(md!=='drop'&&md!=='top'&&md!=='done')S.run+=STEP;S.since+=STEP;S.kind=cl((S.since-7)/14,0,1);
  /* the pile leans to the side you hang on. Slowly. More, the higher you are */
  {const k=(md==='top'?.5:.25+.75*S.y/TOP),tx=Math.sin(S.a)*k,tz=Math.cos(S.a)*k,q=md==='drop'?0:.55;S.lx+=(tx-S.lx)*q*STEP;S.lz+=(tz-S.lz)*q*STEP}
  const busy=I.on||I.fire||I.tap;if(busy){S.calm=0;S.autos=false}else S.calm+=STEP;
  if(md==='drop'){S.vy-=F.g*.5*h;S.y+=S.vy*h;if(S.y<=L[0].y){S.from=-1;S.at=0;S.y=L[0].y;const v=S.vy;S.vy=0;S.mode='sit';S.mt=0;say('slap',0,0,v)}}
  else if(md==='sit'){const l=L[S.at];
    if(l.kind==='fork'){/* down it bends, and up you go */S.fork+=STEP;if(S.fork>.34){const n=L[S.at+1],d=diff(S.a,n.a);S.va=cl(d*R0,-4,4)*.55;S.vy=l.up;S.from=S.at;S.mode='air';S.mt=0;S.aimed=false;S.fy=S.y+2;say('boing',l.i)}return}
    if(l.kind==='spin'){/* down it goes under you, and up. The longer you stay, the wilder */const w=F.swing,A=F.amp[0]+(F.amp[1]-F.amp[0])*Math.min(1,S.mt/2.6);S.dy=-A*Math.sin(w*S.mt);const v=-A*w*Math.cos(w*S.mt);S.lift=v>0?v*F.give:v*.45;S.y=l.y+S.dy}else S.lift=0;
    if(I.fire)S.cramp=false;/* pulling back for ever: the arm gets tired */if(I.on){S.arm+=STEP;if(S.arm>(S.cramp?.6:5)&&hyp(I.x,I.y)>.05){S.arm=0;S.cramp=true;throwIt(I.x,I.y);return}}else S.arm=0;if(I.fire&&hyp(I.x,I.y)>.05){throwIt(I.x,I.y);return}if(I.tap){/* only tapping: it gets there, but it takes the stairs */if(S.same>=4&&S.since>2.7){const q=S.help();if(q){throwIt(q[0],q[1],true);return}}throwIt(0,.29,false,true);return}
    if(l.kind==='bowl'){S.a+=F.spin*l.dir*Math.min(1,S.mt*2)*h;l.turn=(l.turn||0)+F.spin*l.dir*Math.min(1,S.mt*2)*h}
    else if(l.kind==='grease'&&S.mt>.25){const v=F.slide*Math.min(1.6,(S.mt-.25)*1.3);S.a+=l.dir*v*h/R0;if(Math.abs(diff(l.a,S.a))>l.w){S.from=S.at;S.mode='air';S.mt=0;S.va=l.dir*1.5;S.vy=0;S.aimed=false;S.fy=S.y;say('slip',l.i);return}}
    if(!I.on||S.cramp){if(S.same>=3&&S.mt>.5||S.autos||S.calm>F.idle){const w=plan(),d=diff(S.a,w),v=F.walk*h/R0;if(Math.abs(d)>.02&&l.kind!=='bowl'){S.a+=cl(d,-v,v);S.walking=Math.sign(d)}else S.walking=0;
      if((S.calm>F.idle||S.autos&&S.calm>F.again)&&(Math.abs(d)<.05||S.mt>2.5)&&(l.kind!=='spin'||S.lift>F.amp[0]*F.swing*.9)){const q=S.help();S.autos=true;S.calm=0;if(q)throwIt(q[0],q[1],true);else throwIt(cl(diff(S.a,S.next().a),-.6,.6),.8,true)}}else S.walking=0}else S.walking=0}
  else if(md==='air'){S.air+=STEP;S.slow=1;
    if(I.on&&!S.cramp&&!S.aimed&&S.held<F.holdFor){S.held+=STEP;S.slow=F.hold;h*=F.hold;if(S.held===STEP)say('hush')}
    if(I.fire&&!S.aimed&&hyp(I.x,I.y)>.05){throwIt(I.x,I.y);return}if(I.tap&&!S.aimed&&S.air>.08){throwIt(0,.12);return}
    const o=S.y;S.vy-=F.g*h;S.va*=1-F.drag*h;S.a+=S.va/R0*h;S.y+=S.vy*h;S.fy=Math.max(S.fy,S.y);
    for(const s of spoons)if(!s.got&&Math.abs(s.y-S.y-.6)<1.25&&Math.abs(diff(s.a,S.a))*R0<1.25){s.got=true;S.got++;say('spoon',spoons.indexOf(s))}
    if(S.vy<0){for(const l of L)if(!l.gone&&o>=l.y-grab(l)&&S.y<l.y&&Math.abs(diff(l.a,S.a))<wide(l)+(l.i===S.best+1?.10:.04)){sit(l);return}
     /* after a long while on one rim the bubble comes at once, and not only when you are nearly back in the sink */
     if(S.kind>.5&&S.y<L[S.best].y-1.1){S.at=S.best;}
     if(S.at===S.best&&S.kind>.5&&S.y<L[S.best].y-1.1||S.fy-S.y>F.fallMax+2||S.y<.2||S.y<L[S.best].y-F.fallMax){S.mode='bubble';S.mt=0;S.slips++;S.row=0;S.ba=S.a;S.by=S.y;S.va=S.vy=0;const l=L[S.at];S.ta=l.a+cl(diff(l.a,S.a),-l.w*.6,l.w*.6);say('bubble')}}}
  else if(md==='bubble'){const u=cl(S.mt/.95,0,1),k=u*u*(3-2*u),l=L[S.at];S.a=S.ba+diff(S.ba,S.ta)*k;S.y=S.by+(l.y+.9-S.by)*k;if(u>=1){S.mode='air';S.mt=0;S.vy=0;S.va=0;S.fy=S.y;S.from=S.at;S.aimed=true;S.same++;say('pop')}}
  else if(md==='pot'){/* something has been growing. It tastes you. It does not like it */const l=L[POT];if(S.mt>2.35){const n=L[POT+1];S.mode='air';S.mt=0;S.vy=Math.sqrt(2*F.g*(n.y-l.y+1.3));S.va=diff(S.a,n.a)*R0*.5;S.from=S.at;S.fy=n.y+1.5;S.aimed=true;say('burp')}}
  else if(md==='top'){if(S.mt>10)S.mode='done'}};
 return S}
