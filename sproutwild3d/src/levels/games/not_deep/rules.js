/* IT'S NOT THAT DEEP, the rules: one body in a hot tub without a bottom. No three.js, no sound. Same presses, same run, in a browser or in plain node.
   x right, y up on the glass, z = how deep you are, metres. createRules({long}) -> S; S.step({x,y,a}): x,y where you want to go (-1..1 each way), a = the button is down.
   KICK, then glide. When the glide has run out (.9 s after the last kick, and every .9 s from then on) the next one adds up; hurry and you only make foam. That is the whole game.
   if (y < -100) y = -y;   The bottom is the sky. S.ev = [name,a,b,c] flat; whoever draws empties it. */
export const STEP=1/120;
export const F={sink:2.6,fade:1.05,kick:8.2,add:.62,top:12.6,ok:7.6,foam:.5,beat:.90,near:.24,hard:.44,lat:8.6,acc:46,brake:9,duck:14.5,fallG:30,fall:27};
export const B={trunks:26,cloud:46,A:78,C:150,wake:163,yawn:174,face:192,gut:193,out:246,D:248,end:300,sky:128},EYES=[[-3.1,2.7],[3.1,2.7]],MOUTH=[0,-1.5],TUB=2.3,START=[10.5,-7];
const hy=Math.hypot,lerp=(a,b,k)=>a+(b-a)*k,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* how wide it is down there, and the line the flip-flop takes */
export const wide=z=>z<4?2.5+z*.85:z<B.C?6:z<B.face-9?6.6:z<B.face?lerp(6.6,6.2,ss(B.face-9,B.face,z)):z<B.out-7?3.5+.5*Math.sin(z*.42)-.6*(1-ss(B.gut,B.gut+5,z)):z<B.D+1?lerp(3.6,1.7,ss(B.out-7,B.out,z)):lerp(3,7,ss(B.D,B.D+9,z));
export const path=(z,o)=>{const k=z<B.face?ss(3,22,z)*(1-ss(B.face-22,B.face-5,z)):z<B.D?.42:ss(B.D,B.D+10,z)*(1-ss(B.end-16,B.end-6,z));o.x=k*(2.7*Math.sin(z*.062)+1.1*Math.sin(z*.027+2));o.y=k*(2.1*Math.sin(z*.047+1.2)+.8*Math.sin(z*.09));if(z>B.face-22&&z<B.face+6)o.y+=MOUTH[1]*ss(B.face-22,B.face-5,z)*(1-ss(B.face,B.face+6,z));return o};
const P={x:0,y:0};
/* what is in the tub: ducks in rows on the good line, jellies beside it and sometimes right on it */
export const ROWS=[[13,5],[56,5],[92,6],[128,6],[206,4],[266,4]];
export const DUCKS=[];for(const[z,n]of ROWS)for(let i=0;i<n;i++){const q=z+i*3.1;path(q,P);DUCKS.push({x:P.x,y:P.y,z:q})}
const JJ=[[41,0,0],[50,1,2.4],[72,2.2,2.3],[80,-1,2.6],[87,0,0],[104,3.4,2.5],[113,.6,1.2],[121,0,0],[126,2.6,2.6],[139,1.2,2.4],[146,0,0],[153,4,2.7],[158,2.6,1.0],[256,1,2.4],[262,4,2.4],[281,0,0],[287,2.4,2.4]];
export const JELLIES=JJ.map(([z,a,d],i)=>{path(z,P);return{x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,z,r:1.15+.25*(i%3),i}});
export function createRules({long=false}={}){const ev=[],S={ev,t:0,run:0,mode:'swim',mt:0,x:0,y:.3,z:-1.2,px:0,py:.3,pz:-1.2,vx:0,vy:0,v:9,tau:.0,n:0,best:0,good:0,kicks:0,foam:0,was:false,first:-1,idle:0,
  ducks:DUCKS.map(()=>false),squeezed:0,safe:0,hits:0,ff:{x:0,y:0,z:12},gap:12,wake:0,yawn:0,poke:0,pokes:0,back:0,trunks:false,hold:0,h:B.sky,miss:false,centre:0,ball:false,hx:0,hy:0,zone:0,near:long?F.near+.06:F.near,T0:.66};
 /* how far you are from a beat: 0 is on it. The first beat comes .9 s after a kick */
 S.off=t=>{const k=Math.max(1,Math.round(t/F.beat));return t-k*F.beat};
 const E=(n,a=0,b=0,c=0)=>{ev.push(n,a,b,c)},go=m=>{S.mode=m;S.mt=0};
 const boost=(v)=>{S.v=Math.max(S.v,Math.min(v,F.top+1.4))};
 function kick(){S.kicks++;S.idle=0;if(S.first<0)S.first=S.run;const t=S.tau;
  if(t<F.hard){S.v+=F.foam;S.foam++;S.n=0;S.tau=0;E('foam',S.foam);return}
  if(Math.abs(S.off(t))<=S.near){if(t>1.4)S.n>>=1;S.n++;S.good++;S.best=Math.max(S.best,S.n);S.v=Math.min(F.top,Math.max(S.v,F.kick)+F.add*Math.min(S.n,6)*.5+.35*Math.min(S.n,6));S.foam=0;S.tau=0;E('thump',S.n,S.v);return}
  if(t>1.3)S.n>>=1;S.v=Math.max(S.v+.6,F.ok);S.tau=0;S.foam=0;E('kick',t<S.T0?-1:1)}
 S.step=I=>{const d=STEP,a=!!I.a,press=a&&!S.was;S.was=a;S.t+=d;S.mt+=d;S.px=S.x;S.py=S.y;S.pz=S.mode==='sky'?S.h:S.z;S.tau+=d;S.idle+=d;if(S.safe>0)S.safe-=d;
  if(S.mode==='done'||S.mode==='end')return;S.run+=d;
  let ix=cl(I.x||0,-1,1),iy=cl(I.y||0,-1,1);const il=hy(ix,iy);if(il>1){ix/=il;iy/=il}if(il>.1)S.idle=Math.min(S.idle,6);
  if(S.mode==='sky')return sky(d,ix,iy,press);
  if(S.mode==='grab'){if(S.mt>1.75){go('sky');S.h=B.sky;S.pz=S.h;S.x=S.px=START[0];S.y=S.py=START[1];S.vx=S.vy=0;S.v=0;S.tau=0;E('flip')}return}
  if(press)kick();
  /* ---- on and down ---- */
  const pull=S.idle>5?3.2:0;if(S.back>0){S.back-=d;S.v=-5*S.back/.4}else S.v+=(F.sink+pull-S.v)*F.fade*d;
  const L=F.lat*(S.v>8?1.12:1);let tx=ix*L,ty=iy*L;const ax=tx-S.vx,ay=ty-S.vy,al=hy(ax,ay),m=il>.04?F.acc:F.brake;if(S.hold>0)S.hold-=d;else if(al>1e-4){const k=il>.04?Math.min(1,m*d/al):Math.min(1,m*d*.6);S.vx+=ax*k;S.vy+=ay*k}
  /* ---- the face. It breathes in ---- */
  if(S.z>B.wake&&!S.wake){S.wake=1e-6;E('wake')}if(S.wake)S.wake+=d;
  if(S.z>B.yawn&&!S.yawn){S.yawn=1e-6;E('yawn')}if(S.yawn&&S.z<B.gut){S.yawn+=d;const k=(S.poke?34:9)*ss(0,1.2,S.yawn),dx=MOUTH[0]-S.x,dy=MOUTH[1]-S.y,l=hy(dx,dy)||1;S.vx+=dx/l*Math.min(l,1)*k*d;S.vy+=dy/l*Math.min(l,1)*k*d;if(S.back<=0)S.v=Math.max(S.v,6.5);
   if(S.back<=0&&S.z>B.face-2.6&&!S.poke)for(let i=0;i<2;i++)if(hy(S.x-EYES[i][0],S.y-EYES[i][1])<1.75){S.poke=i+1;S.pokes++;S.back=.4;S.hold=.4;S.vx=-Math.sign(EYES[i][0])*3;S.vy=-7;S.n=0;E('poke',i)}
   if(S.z>B.face-1.2&&hy(S.x-MOUTH[0],S.y-MOUTH[1])>1.9){S.z=B.face-1.2;S.x+=(MOUTH[0]-S.x)*Math.min(1,d*7);S.y+=(MOUTH[1]-S.y)*Math.min(1,d*7);if(!S.lick){S.lick=1e-6;E('lick')}S.lick+=d;/* whoever does not want to is licked in */if(S.lick>.35){S.x+=(MOUTH[0]-S.x)*Math.min(1,d*22);S.y+=(MOUTH[1]-S.y)*Math.min(1,d*22);S.vx=S.vy=0;S.hold=.3}}}
  S.x+=S.vx*d;S.y+=S.vy*d;S.z+=S.v*d;const z=S.z,R=wide(z)-.75,l=hy(S.x,S.y);
  if(l>R){const k=R/l,nx=S.x/l,ny=S.y/l,vn=S.vx*nx+S.vy*ny;S.x*=k;S.y*=k;if(vn>0){S.vx-=nx*vn*1.05;S.vy-=ny*vn*1.05;if(vn>4&&S.safe<=0){E('wall',vn);S.safe=.15}}}
  /* ---- things ---- */
  if(z>4&&!S.trunks&&z>B.trunks){S.trunks=true;E('trunks')}
  if(z>B.cloud&&!S.warm){S.warm=1;S.v=Math.max(S.v,9);E('warm')}
  for(let i=0;i<DUCKS.length;i++){const q=DUCKS[i];if(S.ducks[i]||z<q.z-1.3||z>q.z+.9)continue;if(hy(S.x-q.x,S.y-q.y)<1.45){S.ducks[i]=true;S.squeezed++;S.row=(S.rowT>0?S.row:0)+1;S.rowT=1.1;S.n=Math.max(S.n,1);boost(F.duck);S.tau=Math.max(S.tau,S.T0);S.idle=0;E('duck',i,S.row)}}
  if(S.rowT>0)S.rowT-=d;
  if(S.safe<=0)for(const q of JELLIES){if(z<q.z-1.2||z>q.z+.7)continue;const dx=S.x-q.x,dy=S.y-q.y,e=hy(dx,dy);if(e<q.r+.45){const nx=e>.05?dx/e:1,ny=e>.05?dy/e:0,c=l>R-1?-1:1;S.vx=nx*9.5*c;S.vy=ny*9.5*c;S.v*=.42;S.n>>=1;S.hold=.22;S.safe=.7;S.hits++;S.tau=.2;E('boing',q.i,nx,ny);break}}
  /* the flip-flop: always just ahead of you */
  const g=z>B.end-22?B.end-z:Math.max(6.5,13-S.n*.8);S.gap+=(g-S.gap)*Math.min(1,d*(z>B.end-22?6:1.4));S.ff.z=Math.min(B.end-.25,z+S.gap);path(S.ff.z,S.ff);
  const zn=z<B.A?0:z<B.C?1:z<B.gut?2:z<B.D?3:4;if(zn!==S.zone){S.zone=zn;E('zone',zn)}
  /* the way out of there */
  if(z>B.out&&S.zone===3){if(!S.plug){S.plug=1e-6;E('stuck')}S.plug+=d;S.z=Math.min(S.z,B.out+.25);S.v=0;S.x*=1-d*9;S.y*=1-d*9;if(S.plug>.75){S.z=B.D+.1;S.zone=4;S.v=25;S.n=0;S.tau=.3;E('blorp');E('zone',4)}}
  if(S.zone===4&&z>B.end-13){S.vx+=((S.ff.x-S.x)*4-S.vx)*d*6;S.vy+=((S.ff.y-S.y)*4-S.vy)*d*6;S.v=Math.max(S.v,5)}
  if(S.z>=B.end-1.2){S.z=B.end-1.2;S.v=0;S.vx=S.vy=0;go('grab');E('grab')}};
 /* a hundred metres over the same tub. Steer. The ring closes when you get there: kick then, and it is a real one */
 function sky(d,ix,iy,press){if(S.mt<.62){S.v=0;if(press)E('flail');return}
  S.v=Math.min(F.fall,S.v+F.fallG*d);const tx=ix*12.5,ty=iy*12.5,ax=tx-S.vx,ay=ty-S.vy;const k=Math.min(1,d*(Math.abs(ix)+Math.abs(iy)>.04?5.5:1.6));S.vx+=ax*k;S.vy+=ay*k;
  const l=hy(S.x,S.y);/* close enough: it leads you in */if(S.h<46&&l<8.5&&l>.3){const f=(1-S.h/46)*26*(l<5?1:.5);S.vx-=S.x/l*f*d;S.vy-=S.y/l*f*d;if(l<2)S.vx*=1-d*4,S.vy*=1-d*4}
  S.x+=S.vx*d;S.y+=S.vy*d;const q=hy(S.x,S.y);if(q>19){S.x*=19/q;S.y*=19/q}S.h-=S.v*d;
  if(press){S.kicks++;if(S.h<11&&!S.ball){S.ball=true;E('tuck')}else E('flail')}
  if(S.h<=0){S.h=0;S.centre=q;S.miss=q>TUB+.35;S.hx=S.x;S.hy=S.y;go('end');E(S.miss?'hole':'splash',S.ball?1:0,q)}}
 S.done=()=>{S.mode='done'};
 return S}
