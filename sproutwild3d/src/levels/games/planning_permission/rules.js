/* PLANNING PERMISSION, the rules. No three.js, no sound: same presses, same run, in a browser or in plain node.
   createRules() -> S; S.step({x,y,a}) moves one STEP: x,y the stick (y up = away from you), a = lie down (one press).
   mode: drop (from the sky) walk air flat slide up wrap roll end done. S.ev = [name,a,b,c,...] flat, always three values after the name.
   Nobody can get stuck: a flop on nothing slides on its belly to the nearest house, a giant who is left alone lies down by itself, and so does one who only walks. */
import {makeTown,HALF,OFFICE,lane,LOOP} from './town.js';
export const STEP=1/120;
export const F={walk:6.6,run:2.6,acc:46,stop:60,runUp:1.15,        /* the longer it walks, the faster, and the bigger the flop */
 air:.42,high:3.4,far:3.0,farRun:2.8,R:2.85,rRun:.6,len:2.0,ring:6.2,      /* metres and seconds of one flop */
 flat:.30,up:.24,buffer:.22,aim:1.5,
 toss:1.45,tossHigh:15,tossR:6.4,tossRun:9.5,                       /* off the castle */
 rollV:11.5,rollAcc:21,rollR:2.15,rollHalf:2.6,rollFor:7.5,
 idle:4.6,idleNext:2.4,tired:8,slide:3.6,more:4};
const cl=(x,a,b)=>x<a?a:x>b?b:x,hyp=Math.hypot;
export function createRules(){const T=makeTown(),H=T.H,groups=T.groups;
 const S={town:T,H,groups,mode:'drop',mt:0,t:0,run:0,x:0,z:15.2,y:22,px:0,pz:15.2,py:22,vx:0,vz:0,hx:0,hz:-1,pace:0,ev:[],flops:0,best:0,count:0,down:0,done:0,quarter:[0,0,0,0],size:[0,0,0,0],
  dry:0,calm:0,since:0,auto:false,want:0,R:0,T:1,sx:0,sz:0,big:false,wrapped:false,left:0,empty:0,roll:0,mama:false,office:4,near:null,preN:0,van:null,vu:0,vs:0,open:false,ended:0,hop:0,first:true,edge:0};
 for(const h of H)if(h.grp>=0)S.size[h.q]++;const vanH=H.find(h=>h.type==='van');S.van=vanH;S.vu=19*.4;const say=(n,a=0,b=0,c=0)=>S.ev.push(n,a,b,c);
 const fall=(h,after,dx,dz)=>{if(!h.up)return false;h.up=false;h.at=S.t+after;h.fx=dx;h.fz=dz;S.down++;if(h.grp>=0)S.quarter[h.q]++;return true};
 /* everything that was copied from it goes too, one after the other */
 const chain=(g,from)=>{if(g.gone)return 0;g.gone=true;let n=0;g.m.forEach((h,i)=>{if(h===g.o)return;const dx=h.x-g.o.x,dz=h.z-g.o.z,l=hyp(dx,dz)||1;if(fall(h,.16+n*.085,dx/l,dz/l)){n++;say('pop',h.id,n,h.at)}});g.end=S.t+.16+n*.085;say('chain',n,g.o.id,g.q);return n};
 /* the print of a body: r wide to every side, len longer to the front and to the back. Returns how many went */
 const stamp=(x,z,r,ux,uz,soft,len=0)=>{let n=0;for(const h of H){if(!h.up)continue;const k=cl((h.x-x)*ux+(h.z-z)*uz,-len,len),dx=h.x-x-ux*k,dz=h.z-z-uz*k,d=hyp(dx,dz),e=r+h.w*.36;if(d>e)continue;const l=d||1;
   if(h.type==='mama'){if(S.t-(h.hit||-9)>1){h.hit=S.t;S.mama=true;say('mama',h.id)}continue}
   if(h.type==='tower'){const a=soft?[dx/l,dz/l]:[ux,uz];fall(h,0,a[0],a[1]);n++;S.beam={x:h.x,z:h.z,ux:a[0],uz:a[1],at:S.t+.62};say('tower',h.id,a[0],a[1])}
   else{fall(h,soft?0:d*.012,dx/l*.8+ux*.2,dz/l*.8+uz*.2);n++;say('fold',h.id,n,h.at)}
   if(h.type!=='copy'){say('orig',h.id);n+=chain(groups[h.grp]);if(h.type==='castle')S.tossed=h}}
  return n};
 const crush=n=>{if(n){S.dry=0;S.empty=Math.max(0,S.empty-1);S.count+=n;if(n>S.best)S.best=n}};
 const nearest=(only)=>{let b=null,bd=9e9;for(const h of H){if(!h.up||h.type==='mama'||only&&h.type==='copy')continue;const d=hyp(h.x-S.x,h.z-S.z);if(d<bd){bd=d;b=h}}return b};
 S.nearest=nearest;S.goal=()=>S.open?{x:0,z:0,type:'office',w:6}:nearest(true)||nearest(false);
 /* where it would come down if it lay down now */
 const L={x:0,z:0,r:0,mag:null};S.lead=(out=L)=>{const k=S.pace,d=F.far+F.farRun*k,mv=hyp(S.vx,S.vz)>1.2;const ux=S.hx,uz=S.hz;let x=S.x+ux*(mv?d:1.5),z=S.z+uz*(mv?d:1.5);const old=cl((S.run-40)/40,0,1);/* a long day makes it wider */out.r=F.R+F.rRun*k+1.4*old;out.mag=null;let bd=9e9;
  for(const g of groups){const h=g.o;if(!h.up)continue;const e=hyp(h.x-x,h.z-z);if(e<out.r+h.w*.36+F.aim+3*old&&e<bd){bd=e;out.mag=h}}
  if(out.mag&&bd>.6){const h=out.mag,q=Math.min(F.aim+2*old,bd)/bd;x+=(h.x-x)*q;z+=(h.z-z)*q}out.x=cl(x,-HALF,HALF);out.z=cl(z,-HALF,HALF);return out};
 const lie=auto=>{S.lead(L);S.mode='air';S.mt=0;S.T=F.air;S.up_=F.high+S.pace*1.3;S.R=L.r;S.sx=S.x;S.sz=S.z;S.tx=L.x;S.tz=L.z;S.big=false;S.auto=!!auto;S.want=0;S.flops++;S.calm=0;S.since=0;const dx=S.tx-S.x,dz=S.tz-S.z,l=hyp(dx,dz);if(l>.4){S.hx=dx/l;S.hz=dz/l}say('jump',auto?1:0)};
 const throwUp=(T,H_,R,x,z,big)=>{S.mode='air';S.mt=0;S.T=T;S.up_=H_;S.R=R;S.sx=S.x;S.sz=S.z;S.tx=cl(x,-HALF,HALF);S.tz=cl(z,-HALF,HALF);S.big=big};
 const land=()=>{S.mode='flat';S.mt=0;S.y=0;S.x=S.tx;S.z=S.tz;S.pace=0;const hx=S.hx,hz=S.hz,drop=S.first;S.first=false;
  if(hyp(S.x,S.z)<OFFICE+1.9+(S.big?1:0)){if(S.open)return finish();/* no. Not without the form */
   const a=hyp(S.x,S.z)>.5?Math.atan2(S.x,S.z):Math.atan2(-hx,-hz);say('no',S.x,S.z);const n=stamp(S.x,S.z,S.R,hx,hz);crush(n);throwUp(.62,4.6,F.R+.4,Math.sin(a)*8.6,Math.cos(a)*8.6,false);S.hx=Math.sin(a);S.hz=Math.cos(a);return}
  S.tossed=null;S.beam=S.beam&&S.beam.at>S.t?S.beam:null;const n=stamp(S.x,S.z,S.R,hx,hz,false,F.len);crush(n);say('flop',n,S.R,S.big?2:drop?1:0);
  if(S.tossed){S.mt=-.30;S.castle=S.tossed;say('castle',S.tossed.id)}
  else if(!n&&!drop){const h=S.open?S.goal():nearest(false),d=h?hyp(h.x-S.x,h.z-S.z):0;if(h&&d>.5){S.mode='slide';S.mt=0;S.slide=Math.min(F.slide+F.more*S.empty++,Math.max(0,d-(h.type==='office'?4.4:.6)));const l=d;S.hx=(h.x-S.x)/l;S.hz=(h.z-S.z)/l;S.sx=S.x;S.sz=S.z;S.got=0;say('slide')}}};
 const finish=()=>{S.mode='end';S.mt=0;S.ended=S.t;S.y=0;say('office');};
 /* show homes: five neat little ones where it comes down first. They belong to nobody */
 const cleared=q=>{let up=0;for(const h of H)if(h.q===q&&h.up)up++;return up===0};
 S.clear=[false,false,false,false];
 S.step=I=>{S.t+=STEP;S.mt+=STEP;S.px=S.x;S.py=S.y;S.pz=S.z;if(S.mode!=='drop'&&S.mode!=='end'&&S.mode!=='done')S.run+=STEP;S.dry+=STEP;S.since+=STEP;
  let ix=I.x,iz=-I.y;const m=hyp(ix,iz);if(m>1){ix/=m;iz/=m}const push=m>.15;if(push)S.calm=0;else S.calm+=STEP;if(I.a){S.want=F.buffer;S.calm=0}else S.want=Math.max(0,S.want-STEP);
  /* the van: idles round the block, drives off when somebody large comes near, and runs out of petrol */
  if(vanH.up){const dx=vanH.x-S.x,dz=vanH.z-S.z,d=hyp(dx,dz),f=d<9.5&&S.mode!=='drop'&&S.mode!=='end',tired=(S.fuel??1);let v=1.4;if(f){const a=lane(S.vu+.5),b=lane(S.vu-.5),away=hyp(a[0]-S.x,a[1]-S.z)>hyp(b[0]-S.x,b[1]-S.z)?1:-1;if(S.vd===undefined||S.t-S.vt>1.1&&d<6){if(S.vd!==away){S.vd=away;S.vt=S.t}}v=(3.2+3.6*tired);S.fuel=Math.max(0,tired-STEP/7);if(!S.fled){S.fled=true;say('flee')}}
   S.vs+=((f?v*(S.vd||1):1.2*(S.vd||1))-S.vs)*Math.min(1,STEP*5);S.vu+=S.vs*STEP;const p=lane(S.vu),s=Math.sign(S.vs)||1;vanH.x=p[0];vanH.z=p[1];vanH.rot=Math.atan2(p[2]*s,p[3]*s)}
  if(S.beam&&S.t>=S.beam.at){const b=S.beam;S.beam=null;let n=0;for(let i=2;i<=10;i+=2)n+=stamp(b.x+b.ux*i,b.z+b.uz*i,1.7,b.ux,b.uz,true);crush(n);say('timber',b.x+b.ux*5,b.z+b.uz*5,n)}
  /* whole quarter down: the office loses that floor */
  for(let q=0;q<4;q++)if(!S.clear[q]){if(S.quarter[q]>=S.size[q]*(.9-.55*cl((S.run-45)/45,0,1)))for(const g of groups)if(g.q===q&&!g.gone){const o=g.o;if(fall(o,.5,.7,.7)){say('fold',o.id,1,o.at);chain(g)}else chain(g)}
   if(cleared(q)){let last=0;for(const h of H)if(h.q===q)last=Math.max(last,h.at);if(S.t>last+.25){S.clear[q]=true;S.done++;S.office--;S.since=0;say('floor',q,S.done);if(S.done===4){S.open=true;say('open')}}}}
  const md=S.mode;
  if(md==='drop'){const T=.95;const u=S.mt/T;S.y=22*(1-u*u);if(u>=1){S.tx=S.x;S.tz=S.z;S.R=3.6;land()}}
  else if(md==='walk'){const v0=hyp(S.vx,S.vz),top=(F.walk+F.run*S.pace)*Math.min(1,m*1.1);if(push){S.pace=v0>4?Math.min(1,S.pace+STEP/F.runUp):Math.max(0,S.pace-STEP*3);const tx=ix/m*top,tz=iz/m*top;S.vx+=cl(tx-S.vx,-F.acc*STEP,F.acc*STEP);S.vz+=cl(tz-S.vz,-F.acc*STEP,F.acc*STEP);const v=hyp(S.vx,S.vz);if(v>1){S.hx=S.vx/v;S.hz=S.vz/v}}
    else{const k=Math.max(0,1-F.stop*STEP/Math.max(.001,v0));S.vx*=k;S.vz*=k;S.pace=Math.max(0,S.pace-STEP*1.6)}
    S.x+=S.vx*STEP;S.z+=S.vz*STEP;/* round the office, not through it */
    const d=hyp(S.x,S.z),r=OFFICE+1.2;if(d<r){const l=d||1;S.x=S.x/l*r;S.z=S.z/l*r;if(d===0)S.z=r}
    S.x=cl(S.x,-HALF,HALF);S.z=cl(S.z,-HALF,HALF);
    /* walking on against the end of the table: it trips over the edge of the mat and falls back in */
    if(push&&(Math.abs(S.x)>=HALF&&S.x*ix>.2||Math.abs(S.z)>=HALF&&S.z*iz>.2)){S.edge+=STEP;if(S.edge>.9){S.edge=0;say('edge');S.hx=-S.x/hyp(S.x,S.z);S.hz=-S.z/hyp(S.x,S.z);throwUp(.7,5,F.R+.6,S.x*.62,S.z*.62,false);S.flops++;S.since=0;return}}else S.edge=0;
    if((S.done>=2||S.run>38&&S.down>12)&&!S.wrapped&&S.since>.5&&S.done<4){S.wrapped=true;S.mode='wrap';S.mt=0;S.vx=S.vz=0;say('wrap');return}
    if(S.want>0)lie();else if(S.calm>(S.autos?F.idleNext:F.idle)||S.since>Math.max(3,F.tired-S.empty*2)*(S.run>60?.55:1)&&push){const h=S.open?S.goal():nearest(false);if(h){const dx=h.x-S.x,dz=h.z-S.z,l=hyp(dx,dz)||1;if(!push){S.hx=dx/l;S.hz=dz/l;const sp=l>4?7:0;S.vx=S.hx*sp;S.vz=S.hz*sp;S.autos=true}lie(true)}}
    if(push)S.autos=false}
  else if(md==='air'){const u=cl(S.mt/S.T,0,1),e=S.big?.42:.55;S.y=S.up_*(u<e?1-(1-u/e)**2:1-((u-e)/(1-e))**2.2);
    if(S.big){/* up there you steer */if(push){S.tx=cl(S.tx+ix*F.tossRun*STEP,-HALF,HALF);S.tz=cl(S.tz+iz*F.tossRun*STEP,-HALF,HALF)}S.x+=(S.tx-S.x)*Math.min(1,STEP*(4+14*u*u));S.z+=(S.tz-S.z)*Math.min(1,STEP*(4+14*u*u))}
    else{S.x=S.sx+(S.tx-S.sx)*u;S.z=S.sz+(S.tz-S.sz)*u;if(push&&S.mt<.2){S.tx=cl(S.tx+ix*3*STEP,-HALF,HALF);S.tz=cl(S.tz+iz*3*STEP,-HALF,HALF)}}
    if(u>=1){S.vx=S.vz=0;land()}}
  else if(md==='flat'){S.vx=S.vz=0;if(S.castle&&S.mt>=0){const h=S.castle;S.castle=null;say('toss',h.id);const g=nearest(true)||nearest(false);throwUp(F.toss,F.tossHigh,F.tossR,g?S.x+(g.x-S.x)*.7:0,g?S.z+(g.z-S.z)*.7:0,true);return}
    if(S.mt>F.flat||S.mt>.17&&(push||S.want>0)){S.mode='up';S.mt=0;say('up')}}
  else if(md==='slide'){const T=.5,u=cl(S.mt/T,0,1),k=1-(1-u)**2;S.x=cl(S.sx+S.hx*S.slide*k,-HALF,HALF);S.z=cl(S.sz+S.hz*S.slide*k,-HALF,HALF);const n=stamp(S.x,S.z,1.75,S.hx,S.hz);if(n){S.got+=n;crush(n)}if(u>=1){if(S.open&&hyp(S.x,S.z)<OFFICE+2.6)return finish();S.mode='up';S.mt=0;say('up')}}
  else if(md==='up'){if(push){S.vx+=(ix*F.walk-S.vx)*STEP*9;S.vz+=(iz*F.walk-S.vz)*STEP*9;S.x=cl(S.x+S.vx*STEP,-HALF,HALF);S.z=cl(S.z+S.vz*STEP,-HALF,HALF);const v=hyp(S.vx,S.vz);if(v>1){S.hx=S.vx/v;S.hz=S.vz/v}}if(S.mt>F.up){S.mode='walk';S.mt=0;S.calm=0}}
  else if(md==='wrap'){if(S.mt>1.35){S.mode='roll';S.mt=0;S.left=F.rollFor;S.rolled=0;const h=nearest();if(h){const l=hyp(h.x-S.x,h.z-S.z)||1;S.hx=(h.x-S.x)/l;S.hz=(h.z-S.z)/l}S.vx=S.hx*4;S.vz=S.hz*4;S.hop=0;S.ax=-S.hz;S.az=S.hx;say('roll')}}
  else if(md==='roll'){S.left-=STEP;let wx=ix,wz=iz;if(!push){const h=nearest();if(h){const dx=h.x-S.x,dz=h.z-S.z,l=hyp(dx,dz)||1;wx=dx/l*.55;wz=dz/l*.55}}
    S.vx+=(wx*F.rollV-S.vx)*Math.min(1,STEP*(push?3.4:1.6));S.vz+=(wz*F.rollV-S.vz)*Math.min(1,STEP*(push?3.4:1.6));const v=hyp(S.vx,S.vz);S.x+=S.vx*STEP;S.z+=S.vz*STEP;S.roll+=v*STEP/1.7;if(v>.8){S.hx=S.vx/v;S.hz=S.vz/v;/* the log turns, but slowly */let c=S.ax*-S.hz+S.az*S.hx;const s=c<0?-1:1,k=Math.min(1,STEP*7);S.ax+=(-S.hz*s-S.ax)*k;S.az+=(S.hx*s-S.az)*k;const l=hyp(S.ax,S.az)||1;S.ax/=l;S.az/=l}
    if(Math.abs(S.x)>HALF){S.x=cl(S.x,-HALF,HALF);S.vx*=-.7;say('edge')}if(Math.abs(S.z)>HALF){S.z=cl(S.z,-HALF,HALF);S.vz*=-.7;say('edge')}
    const d=hyp(S.x,S.z),r=OFFICE+1.9;if(d<r){const l=d||1,nx=S.x/l,nz=S.z/l,q=S.vx*nx+S.vz*nz;S.x=nx*r;S.z=nz*r;if(q<0){S.vx-=nx*q*1.9;S.vz-=nz*q*1.9;say('no',S.x,S.z)}}
    if(I.a&&S.hop<=0){S.hop=.42;say('hop')}if(S.hop>0){S.hop-=STEP;const u=1-S.hop/.42;S.y=2.2*4*u*(1-u);if(S.hop<=0){S.hop=0;S.y=0;S.tossed=null;const n=stamp(S.x,S.z,3.5,S.hx,S.hz);S.rolled+=n;crush(n);say('thump',n)}}
    else{let n=0;for(let i=-1;i<=1;i++)n+=stamp(S.x+S.ax*i*1.7,S.z+S.az*i*1.7,1.25,S.hx,S.hz,true);if(n){S.rolled+=n;crush(n)}if(S.tossed){const h=S.tossed;S.tossed=null;S.x=h.x;S.z=h.z;S.y=0;S.hop=0;say('snap');say('castle',h.id);S.mode='flat';S.mt=-.30;S.castle=h;S.vx=S.vz=0;S.since=0;return}}
    if(S.left<=0&&S.hop<=0||S.open&&S.mt>3){S.y=0;say('snap');throwUp(.7,6,4.2,S.x+S.hx*2,S.z+S.hz*2,false);S.since=0}}
  else if(md==='end'){S.x*=1-STEP*16;S.z*=1-STEP*16;if(S.mt>8.2)S.mode='done'}};
 return S}
