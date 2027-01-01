/* TWO HILLS, the rules: an island, one body, no three.js, no sound. Same presses, same run, in a browser or in plain node. Spec: docs/LITTLEGAMES.md 5.
   x right, z towards you, y up, metres. createRules({n}) -> S; S.step({x,y,a}) moves one STEP: x,y the stick (y up = away from you), a the button.
   Jelly throws you by itself. The button in the air is the SLAM. Slam the OTHER hill and you go one step higher. That is the whole game.
   S.ev = [name,a,b,...] flat, always three values after the name; whoever draws empties it. */
export const STEP=1/120;
export const F={run:7.5,acc:75,air:8.4,airAcc:46,drift:7,        /* 8.4 in the air, not the 5.3 of the plan: with that the first bounce could not reach the other hill */
 up:36,down:44,half:2.5,soft:.55,look:.26,maxFall:30,            /* look: the very first time you are up there it hangs longer, so that you can look down */
 jump:13,out:[18,22,26,30],mid:22,band:24,flick:26,blow:36,      /* what throws you, m/s */
 slam:34,stand:.08,touch:.10,early:.16,late:.09,min:.14,         /* slam: stands still, then falls. Pressed a little early or late still counts */
 reach:2.8,help:9,wide:1.5};                                     /* a slam that would just miss is led there; falling just beside a hill pulls you over */
export const HILL={x:5.6,r:6,h:4},OPEN_AT=12,HAND_AT=5,SOFTLY=45;
/* the middle: after the scratching he has had enough and swims off, with you on him. The better you drum the faster he goes. He stops when he has passed three rocks, or when he is out of breath */
export const SWIM={at:7,far:170,max:8.4,v0:15,v1:38,push:10,kick:.42,soft:24,hand:14};
const HR=38.64,smax=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25},pw=Math.pow,hy=Math.hypot;
export const TOES=[];for(const s of[-1,1])for(let i=0;i<5;i++)TOES.push({x:s*(2.5+i*1.5),z:23.2-.13*i*i,r:1.3-.14*i,s,i});
export const DIMPLES=[[-2.3,-8.6],[2.3,-8.6]],MOLE=[3.6,-14.5];
/* the island without its toes: two hills, two legs of beach, the back. Below 0 it goes on under the water, so the sea can cut it cleanly */
export function land(x,z){let e=-3;
 for(const s of[-1,1]){const cx=s*(5.0-.022*z),w=3.55-.06*Math.max(0,z-4)*.9,q=(x-cx)/w;
  if(z>-2&&z<19.5){const c=z>14.5?(z-14.5)/3.6:0,d=1-q*q-c*c;if(d>-.6)e=smax(e,d>0?2.5*Math.sqrt(d)-.95:-.95+d*3,.5)}}
 if(z<-2&&z>-23){const w=7.0-1.1*Math.exp(-pw((z+11)/4.5,2))+.9*Math.min(1,Math.max(0,(-15-z)/6)),q=Math.abs(x)/w,c=z<-17?(-17-z)/4.6:0,d=1-pw(q,3.2)-c*c;let b=d>0?2.7*Math.sqrt(d)-.95:-.95+d*3;
  b-=.22*Math.exp(-x*x/.5)*(z<-6?1:0);for(const p of DIMPLES)b-=.42*Math.exp(-((x-p[0])**2+(z-p[1])**2)/.8);e=smax(e,b,.5)}
 for(const s of[-1,1]){const d=x-s*HILL.x,r=(d*d+z*z)/HR;if(r<1){const y=5*pw(1-r,.6)-1;e=s*x>-.4?smax(e,y,.35):Math.max(e,y)}}
 return e}
export const toeAt=(x,z)=>{for(const t of TOES){const q=(x-t.x)**2+(z-t.z)**2;if(q<t.r*t.r)return t}return null};
export function ground(x,z){if(z>20){const t=toeAt(x,z);return t?(1.25*t.r+.4)*Math.sqrt(1-((x-t.x)**2+(z-t.z)**2)/(t.r*t.r)*.95)-.4:-3}return land(x,z)}
/* what you stand on: 'L','R' the hills, 'toe', 'dim', 'band', 'firm', 'sea' */
export function what(x,z){if(z>20)return toeAt(x,z)?'toe':'sea';const y=land(x,z);if(y<=.02)return'sea';const s=x<0?-1:1,r=hy(x-s*HILL.x,z);if(r<5.95)return s<0?'L':'R';if(z<=-5&&z>-6.4&&Math.abs(x)<6.6)return'band';
 for(const p of DIMPLES)if(hy(x-p[0],z-p[1])<1.35)return'dim';return'firm'}
/* spots: they grow on the hills, and pop */
export const SPOTS=[[-5.4,-1.2],[-8.4,1.4],[-3.1,2.3],[-6.6,3.6],[-2.6,-2.6],[5.9,.4],[3.0,-1.7],[8.6,-1.6],[7.3,3.1],[3.4,3.0]].map(p=>({x:p[0],z:p[1],y:ground(p[0],p[1])}));
export const PLUG={x:0,y:18.4,z:0};
/* the hand out of the sea: in by .9 s, three strokes of .8 s, out by 4.4. x,z,y of its palm, k how far it is here */
export const HANDT=4.5;
export function handAt(t,o={}){const i=Math.min(1,Math.max(0,t/.9)),u=Math.min(1,Math.max(0,(t-3.4)/1.0)),e=i*i*(3-2*i)*(1-u*u*(3-2*u)),q=t<.9||t>3.4?0:Math.sin((t-.9)/.8*Math.PI*2);o.k=e;o.x=6.4+(1-e)*13;o.z=.4+q*2.1;o.y=5.0+(1-e)*(2.5-e*1)-(1-e)*7*(1-e);o.q=q;return o}
export function createRules({at=0}={}){
 const ev=[],S={t:0,run:0,x:-HILL.x,y:17,z:.6,px:0,py:0,pz:0,vx:0,vy:-6,vz:0,mode:'air',mt:0,ev,step_:0,c:0,last:null,n:0,good:0,row:0,best:0,slams:0,slam:0,buf:0,air:0,was:false,seen:false,plain:0,hang:false,apex:17,
  open:0,opened:false,swim:-1,swam:false,want:SWIM.v0,far0:0,go:0,sp:0,kk:0,side:0,hand:-1,handDone:false,wet:0,wr:0,home:[-HILL.x,.6],spots:SPOTS.map(()=>false),semis:[{x:TOES[0].x,y:3.6,z:TOES[0].z,got:false},{x:0,y:8.8,z:-10.4,got:false},{x:0,y:-9,z:0,got:false}],hits:[],first:-1,blown:false,lost:0,gx:0,gz:0};
 S.px=S.x;S.py=S.y;S.pz=S.z;const E=(n,a=0,b=0,c=0)=>{ev.push(n,a,b,c)},H={};S.H=handAt(-1,H);
 const go=(m)=>{S.mode=m;S.mt=0};
 const toss=(v,why)=>{S.vy=v;go('air');S.air=0;S.slam=0;S.apex=S.y+v*v/2/F.up;S.hang=!S.seen&&S.c>=2;if(S.c>=2)S.seen=true;E('toss',v,S.c,why)};
 const popAll=r=>{for(let i=0;i<SPOTS.length;i++)if(!S.spots[i]){const p=SPOTS[i];if(hy(p.x-S.x,p.z-S.z)<r){S.spots[i]=true;E('spot',i)}}};
 /* a landing on something that throws. id: which drum it was */
 function drum(id){const hit=S.slam>0||S.buf>0,other=id!==S.last,v=-S.vy;
  if(S.swim>=0)S.want=Math.min(SWIM.v1,S.want+(hit?SWIM.push:2));
  if(hit){S.slams++;S.plain=0;if(other){S.good++;S.row++;S.best=Math.max(S.best,S.row);if(!S.nudge)S.c=Math.min(3,S.c+1)}else S.row=0}else{S.plain++;S.row=0}
  /* nobody waits longer than ten seconds for the big view */
  if(!S.seen&&S.c<2&&(S.plain>=3&&S.run>5||S.run>8.4)){S.c=2;S.given=true}
  S.last=id;S.jelly=id;S.hit=hit;S.other=other;S.buf=0;S.slam=0;S.impact=v;go('touch');popAll(hit?2.3:1.5);E('drum',id==='L'?-1:id==='R'?1:0,hit?(other?2:1):0,v)}
 function down(){const k=what(S.x,S.z);S.y=Math.max(ground(S.x,S.z),0);
  if(S.open>.7&&Math.abs(S.x)<1.75&&Math.abs(S.z+1.1)<3.3){S.vx=S.vz=0;go('in');E('in',S.x,S.z);return}
  if(k==='sea'){S.wet++;/* twice in a row: the bubble takes you to a hill */if(++S.wr>=2){S.home[0]=S.x<0?-HILL.x:HILL.x;S.home[1]=.6}S.c=Math.max(0,S.c-1);S.row=0;S.fx=S.x;S.fz=S.z;S.vx=S.vz=S.vy=0;S.slam=0;go('bubble');E('splash',S.x,S.z);return}
  S.home[0]=S.x;S.home[1]=S.z;if(k==='L'||k==='R'){S.wr=0;S.home[0]=k==='L'?-HILL.x:HILL.x;S.home[1]=0;drum(k);return}
  if(k==='toe'||k==='dim'||k==='band'){drum(k==='toe'?'toe'+toeAt(S.x,S.z).x:k==='dim'?'dim'+(S.x<0?0:1):k);return}
  E('thud',-S.vy,S.slam>0?1:0);S.slam=0;if(S.c)S.c--;S.last=null;S.vy=0;go('walk')}
 S.step=I=>{const d=STEP,a=!!I.a,press=a&&!S.was;S.was=a;S.t+=d;S.mt+=d;S.px=S.x;S.py=S.y;S.pz=S.z;
  let ix=I.x||0,iz=-(I.y||0);const il=hy(ix,iz);if(il>1){ix/=il;iz/=il}
  if(S.mode==='done')return;S.run+=d;
  if(press&&S.first<0)S.first=S.run;
  /* the world: the hand, the crack */
  if(S.hand<0&&(S.good>=HAND_AT||S.run>SWIM.hand)&&!S.handDone&&!S.opened){S.hand=0;E('hand')}
  if(S.hand>=0){S.hand+=d;handAt(S.hand,H);const q=S.semis[2];q.x=H.x-1.5;q.y=H.y+1.6;q.z=H.z+1.9;if(S.hand>=HANDT){S.hand=-1;S.handDone=true;q.y=-9;H.k=0;E('handOff')}else for(let i=0;i<3;i++){const s=1.0+i*.8;if(S.hand>=s&&S.hand-d<s)E('scratch',i)}}
  if(S.swim<0&&!S.swam&&S.handDone&&!S.opened&&(S.good>=SWIM.at||S.run>SWIM.soft)&&S.mode!=='bubble'){S.swim=0;S.sp=0;S.kk=.1;E('swim')}
  if(S.swim>=0){S.swim+=d;const out=S.far0||S.go>=SWIM.far||S.swim>=SWIM.max;if(out&&!S.far0){S.far0=S.swim;E('tired')}const tv=out?0:S.want;S.want=Math.max(SWIM.v0,S.want-d*7);S.sp+=(tv-S.sp)*Math.min(1,d*(out?2.2:1.7));S.go+=S.sp*d;if(!out&&(S.kk-=d)<=0){S.kk=SWIM.kick*(1.25-.5*S.sp/SWIM.v1);S.side=S.side===1?-1:1;E('kick',S.side,S.sp/SWIM.v1)}if(out&&S.swim-S.far0>1.5){S.swim=-1;S.swam=true;S.sp=0;E('swum')}}
  if(!S.opened&&S.hand<0&&S.swim<0&&(S.swam&&(S.good>=OPEN_AT||(S.rest=(S.rest||0)+d)>4.5)||S.run>SOFTLY)){S.opened=true;E('open')}
  if(S.opened&&S.mode!=='up'&&!(S.mode==='in'&&S.mt>.18)&&S.open<1)S.open=Math.min(1,S.open+d/.8);if(S.open>.7&&S.mode!=='in'&&S.mode!=='up')S.pull=(S.pull||0)+d;
  if(S.buf>0)S.buf-=d;if(press)S.buf=F.early;
  const m=S.mode;
  if(m==='touch'){/* the jelly gives, and gives back. A press now still counts */
   if(press&&!S.hit&&S.mt<F.late){S.hit=true;S.slams++;S.plain=0;if(S.other){S.good++;S.row=1;S.c=Math.min(3,S.c+1)}S.buf=0;E('late',S.c)}
   const s=S.x+S.vx*d*.5,q=S.z+S.vz*d*.5;if(what(s,q)!=='sea'){S.x=s;S.z=q}S.y=Math.max(0,ground(S.x,S.z));if(S.mt>=F.touch){const j=S.jelly,big=j==='L'||j==='R';if(il<.1){S.vx*=.25;S.vz*=.25}S.buf=0;
     toss(big?F.out[S.c]:j==='band'?F.band:Math.max(F.mid,F.out[S.c]),big?0:1)}
   return pick()}
  if(m==='walk'){let tx=ix*F.run,tz=iz*F.run;const dx=tx-S.vx,dz=tz-S.vz,l=hy(dx,dz),k=l?Math.min(1,F.acc*d/l):0;S.vx+=dx*k;S.vz+=dz*k;S.x+=S.vx*d;S.z+=S.vz*d;const y=ground(S.x,S.z);
   if(y<=.02){if(S.y>.4){S.vy=0;go('air');S.air=0;S.apex=S.y}else down();return}if(y<S.y-.5){S.vy=0;go('air');S.air=0;S.apex=S.y;return}S.y=y;const w=what(S.x,S.z);
   if(w!=='firm'){S.vy=-3;down();return pick()}S.home[0]=S.x;S.home[1]=S.z;
   if(S.buf>0){S.buf=0;S.vy=F.jump;go('air');S.air=0;S.slam=0;S.apex=S.y+F.jump**2/72;E('jump')}return pick()}
  if(m==='air'){S.air+=d;
   /* ---- the slam ---- */
   if(press&&!S.slam&&S.air>F.min&&S.y>Math.max(0,ground(S.x,S.z))+.35){S.slam=1e-6;S.buf=0;S.vy=0;S.wx=S.wz=0;aim();E('slam',S.y)}
   if(S.slam>0){S.slam+=d;if(S.slam<F.stand+1e-6){S.vy=1.5;S.vx=S.vz=0}else{S.vy=-F.slam;S.vx=S.wx;S.vz=S.wz}}
   else{const g=(S.vy>0?F.up:F.down)*(Math.abs(S.vy)<(S.hang?6:F.half)?(S.hang?F.look:F.soft):1);S.vy=Math.max(-F.maxFall,S.vy-g*d);
    if(il>.05){const dx=ix*F.air-S.vx,dz=iz*F.air-S.vz,l=hy(dx,dz),k=l?Math.min(1,F.airAcc*d/l):0;S.vx+=dx*k;S.vz+=dz*k}
    else{const l=hy(S.vx,S.vz),k=l?Math.max(0,1-F.drift*d/l):0;S.vx*=k;S.vz*=k}
    /* only just beside it: the hill pulls you over, and an open crack pulls harder */
    if(S.vy<0){if(S.open>.7){const l=hy(S.x,(S.z+1.1)*.6);if(l<4.2+Math.max(0,S.pull-4)*1.5){const k=Math.min(1,d*16);S.vx+=(-S.x*4-S.vx)*k;S.vz+=(-(S.z+1.1)*3-S.vz)*k}}
     else for(const s of[-1,1]){const dx=s*HILL.x-S.x,l=hy(dx,S.z);if(l>5.6&&l<5.9+F.wide&&S.z>-4.6){S.vx+=dx/l*F.help*d*1.6;S.vz-=S.z/l*F.help*d*1.6}}}}
   S.x+=S.vx*d;S.z+=S.vz*d;S.y+=S.vy*d;
   /* never further out than you can see */
   const R=S.z<0?hy(S.x*.9,S.z*.62):hy(S.x*.9,S.z*.48);if(R>14.5){const k=14.5/R;S.x*=k;S.z*=k}
   /* the hand: it cannot hurt. It flicks */
   if(S.hand>.6&&S.hand<3.9&&S.vy<2&&Math.abs(S.y-H.y-.9)<1.3&&hy(S.x-H.x+.6,(S.z-H.z)*.8)<2.6){S.c=Math.max(2,S.c);S.last='hand';S.y=H.y+1.6;S.hang=false;toss(F.flick,2);E('flick');return pick()}
   if(S.vy<=0&&S.y<=Math.max(0,ground(S.x,S.z)))down();return pick()}
  if(m==='bubble'){/* up in a big bubble and over the last ground you had */
   const T=.75,u=Math.min(1,S.mt/T),e=u*u*(3-2*u),gy=Math.max(0,ground(S.home[0],S.home[1]));S.x=S.fx+(S.home[0]-S.fx)*e;S.z=S.fz+(S.home[1]-S.fz)*e;S.y=-.6+(gy+3.6)*e+Math.sin(u*Math.PI)*2.2;if(u>=1){S.vx=S.vy=S.vz=0;go('air');S.air=0;S.apex=S.y;S.last=null;E('burp')}return pick()}
  if(m==='in'){const u=Math.min(1,S.mt/.2);S.x+=(0-S.x)*Math.min(1,d*18);S.z+=(-1.1-S.z)*Math.min(1,d*18);S.y=2.4-u*4.2;if(S.mt>.18)S.open=Math.max(0,S.open-d/.14);if(S.mt>=.40&&S.mt-d<.40)E('shut');if(S.mt>=1.0&&S.mt-d<1.0)E('tremble');
   if(S.mt>=1.65){S.y=2.5;S.x=0;S.z=-1.1;S.blown=true;S.vy=F.blow;S.apex=20;go('up');E('blow')}return}
  if(m==='up'){S.open=S.mt<.5?.55*(1-S.mt/.5):0;S.vy-=F.up*d*(S.y>12?.9:1);S.x=0;S.z*=1-d*5;S.y+=S.vy*d;if(S.y>=PLUG.y-.6||S.vy<=1){S.y=PLUG.y-.6;S.mode='done';S.mt=0;E('done',S.run)}}};
 /* where a slam is led: into the open crack, or onto the other hill if it would only just miss it */
 function lead(o){let tx=null,tz=null;
  if(S.open>.7&&Math.abs(S.x)<5.2+Math.max(0,(S.pull||0)-4)&&Math.abs(S.z)<5.5+Math.max(0,(S.pull||0)-4)){tx=0;tz=-1.1+(S.z+1.1)*.25}
  else{let b=F.reach;for(const s of[-1,1]){const id=s<0?'L':'R',dx=S.x-s*HILL.x,l=hy(dx,S.z),e=l-4.6,k=id===S.last?e+3:e;if(l>4.6&&k<b){b=k;tx=s*HILL.x+dx/l*4.4;tz=S.z/l*4.4}else if(l<=4.6){if(id!==S.last||Math.abs(S.x)>1.6){tx=null;break}}}}
  o.x=tx===null?S.x:tx;o.z=tx===null?S.z:tz;return o}
 const Lo={};S.lead=lead;
 function aim(){const h=S.y-Math.max(0,ground(S.x,S.z)),T=Math.max(.07,h/F.slam),o=lead(Lo);S.wx=(o.x-S.x)/T;S.wz=(o.z-S.z)/T;const l=hy(S.wx,S.wz),m=38;if(l>m){S.wx*=m/l;S.wz*=m/l}}
 function pick(){for(const q of S.semis)if(!q.got&&hy(q.x-S.x,q.y-S.y-.5,q.z-S.z)<1.5){q.got=true;E('semi',S.semis.indexOf(q))}}
 S.level=()=>Math.max(0,ground(S.x,S.z));
 return S}
