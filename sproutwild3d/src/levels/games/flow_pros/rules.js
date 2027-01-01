/* FLOW PROS: THE PINBALL, the rules. No three.js, no sound. Same presses, same run, in a browser or in plain node.
   The table lies flat: x right (-W..W), y up the table (0 = your end, L = the far end), metres. createRules({save}) -> S; S.step({l,r,n}): the two flippers held or not, n = a nudge (true for one step).
   Hit a pipe three times and it bursts. Nobody ever wrote the part that stops it. The water comes up the table; in water you float, and the flippers paddle. Three pipes, and it is full.
   S.ev = [name,a,b,c] flat; whoever draws empties it. */
export const STEP=1/480,W=4.2,L=15.6,R=.52;
export const F={g:10.5,e:.42,max:23,up:1/.055,down:1/.12,rest:-.50,hi:.50,len:1.56,r0:.27,r1:.17,bump:12.5,paddle:8.6,side:3.7,cool:.24,level:[-3,7.0,11.4,16.6]};
export const PIV=[[-2.22,2.95],[2.22,2.95]],DRAIN=.2;
/* round things: what it is, where, how big, how hard it throws */
export const BUMP=[{id:'belly',x:0,y:8.0,r:1.18,v:13},{id:'hat',x:-2.15,y:10.35,r:.60,v:11.5},{id:'boiler',x:2.15,y:10.35,r:.64,v:11.5},{id:'butt',x:0,y:14.55,r:.92,v:11}];
/* the pipes: on the wall, from y to y; side -1 left, 1 right */
export const PIPES=[{s:-1,a:5.9,b:7.7},{s:1,a:7.5,b:9.3},{s:-1,a:11.1,b:12.6}],PX=.34;
export const DOGS=[[-2.85,12.75],[-2.12,13.42],[-1.28,13.85],[1.28,13.85],[2.12,13.42],[2.85,12.75]].map(([x,y])=>({x,y,r:.33}));
/* CALL 216-555-0142 (nobody's number): which one rings the next digit */
export const NUMBER='2165550142',ORDER=[0,1,2,0,2,1,0,2,1,3];
const hy=Math.hypot,cl=(x,a,b)=>x<a?a:x>b?b:x,arc=(cx,cy,r,a,b,n)=>{const o=[];for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;o.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r])}return o};
/* the wall you roll along, once round, from the left flipper up and over to the right one */
export const RIM=[[-2.28,3.12],[-W,4.95],...arc(-W+2.9,L-2.9,2.9,Math.PI,Math.PI/2,9),...arc(W-2.9,L-2.9,2.9,Math.PI/2,0,9),[W,4.95],[2.28,3.12]];
export function createRules({save=false,seed=7}={}){const ev=[];let sd=seed;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const S={ev,t:0,run:0,mode:'start',mt:0,x:0,y:-1.2,vx:0,vy:0,px:0,py:0,fl:[{a:F.rest,w:0,on:false,c:0},{a:F.rest,w:0,on:false,c:0}],water:-3,goal:-3,bx:0,by:BUMP[0].y,sub:0,pipes:PIPES.map(()=>({hits:0,burst:false,t:0})),burst:0,dogs:DOGS.map(()=>({down:false,t:0})),dog:0,digits:0,lit:ORDER[0],drains:0,hits:0,flips:0,hot:0,push:0,phase:0,butt:0,nud:0,quiet:0,first:-1,save,out:0,sx:0,sy:0};
 const E=(n,a=0,b=0,c=0)=>{ev.push(n,a,b,c)},go=m=>{S.mode=m;S.mt=0};
 const spit=()=>{go('play');S.x=0;S.y=1.3;const a=(rnd()-.5)*.52;const v=17.6+rnd()*1.6;S.vx=Math.sin(a)*v;S.vy=Math.cos(a)*v;S.px=S.x;S.py=S.y;S.clear=.5;E('spit')};
 const hurt=(i,v)=>{const p=S.pipes[i];if(p.burst||S.mode!=='play')return;p.hits++;p.t=1.1;S.phase=0;E('pipe',i,p.hits,v);if(p.hits>=3){p.burst=true;S.burst++;S.goal=F.level[S.burst];S.leakT=0;E('burst',i,S.burst)}};
 const digit=k=>{if(S.digits<10&&ORDER[S.digits]===k){S.digits++;S.lit=S.digits<10?ORDER[S.digits]:-1;E('digit',S.digits)}};
 /* off something round or flat: n points to the ball */
 const off=(nx,ny,pen,e,sv=0)=>{S.x+=nx*pen;S.y+=ny*pen;const vn=S.vx*nx+S.vy*ny-sv;if(vn<0){const k=-(1+e)*vn;S.vx+=nx*k;S.vy+=ny*k}return-vn};
 function walls(){for(let i=0;i<RIM.length-1;i++){const[ax,ay]=RIM[i],[bx,by]=RIM[i+1],dx=bx-ax,dy=by-ay,ll=dx*dx+dy*dy,t=cl(((S.x-ax)*dx+(S.y-ay)*dy)/ll,0,1),qx=S.x-ax-dx*t,qy=S.y-ay-dy*t,l=hy(qx,qy);
   /* always back inside: the rim runs clockwise, inside is on its right */
   const len=Math.sqrt(ll),nx=dy/len,ny=-dx/len,sd2=qx*nx+qy*ny;if(l<R||sd2<0&&l<1.4&&t>0&&t<1){const px=t>0&&t<1?nx:qx/(l||1),py=t>0&&t<1?ny:qy/(l||1),pen=t>0&&t<1?R-sd2:R-l;const v=off(px,py,pen,S.sub>.4?.2:F.e);if(v>2.4&&S.hot<=0){E('wall',v);S.hot=.05}}}}
 function flippers(){for(let i=0;i<2;i++){const f=S.fl[i],s=i?-1:1,[ox,oy]=PIV[i],cs=Math.cos(f.a)*s,sn=Math.sin(f.a),rx=S.x-ox,ry=S.y-oy,t=cl((rx*cs+ry*sn)/F.len,0,1),qx=rx-cs*F.len*t,qy=ry-sn*F.len*t,l=hy(qx,qy)||1e-4,rad=F.r0+(F.r1-F.r0)*t+R;if(l<rad){const nx=qx/l,ny=qy/l,vx=-sn*F.len*t*f.w,vy=cs*F.len*t*f.w*s*s,ux=-sn*s*0;/* how fast the flipper itself moves there */
    const wx=-Math.sin(f.a)*s*F.len*t*f.w,wy=Math.cos(f.a)*F.len*t*f.w,sv=wx*nx+wy*ny,v=off(nx,ny,rad-l,f.w>0?.30:.22,sv);if(f.w>0&&v>3&&f.c<=0){f.c=.12;const sp=hy(S.vx,S.vy);E('shot',i,sp,t)}else if(v>2.5&&S.hot<=0){E('tap',v);S.hot=.06}}}}
 S.step=I=>{const d=STEP;S.t+=d;S.mt+=d;S.px=S.x;S.py=S.y;S.hot-=d;S.quiet+=d;if(S.mode!=='done')S.run+=d;
  /* the water */
  if(S.water<S.goal)S.water=Math.min(S.goal,S.water+d*(S.burst===3?3.2:2.4));
  /* flippers: up in .055, down in .12, always, whatever else is going on */
  for(let i=0;i<2;i++){const f=S.fl[i],on=!!(i?I.r:I.l),wet=S.water>2.5?.38:1;if(on&&!f.on){S.flips++;S.quiet=0;if(S.first<0)S.first=S.run;E('flip',i);
     /* in the water it is a paddle: up, and away from the side you press */
     if(S.mode==='play'&&S.sub>.12&&S.push<=0){S.push=F.cool;S.vx+=(i?-1:1)*F.side;S.vy=Math.max(S.vy*.35,0)+F.paddle*(.72+.28*S.sub);E('paddle',i)}}if(!on&&f.on)E('drop',i);f.on=on;const go2=on?F.hi:F.rest,rate=(on?F.up:F.down)*(F.hi-F.rest)*wet;if(f.a<go2){f.w=rate;f.a+=rate*d;if(f.a>=go2){f.a=go2;f.w=0}}else if(f.a>go2){f.w=-rate;f.a-=rate*d;if(f.a<=go2){f.a=go2;f.w=0}}else f.w=0;f.c-=d}
  /* Derek comes loose and floats */
  if(S.water>8.6&&S.mode==='play'){S.by=Math.max(S.by,Math.min(S.water-.5,12.0));const a=S.t*.55;S.bx+=(Math.sin(a)*1.5-S.bx)*d*1.2}
  if(S.push>0)S.push-=d;for(const p of S.pipes)if(p.t>0)p.t-=d;
  for(let i=0;i<6;i++){const g=S.dogs[i];if(g.w>0&&(g.w-=d)<=0){g.down=true;S.dog++;E('dog',i,S.dog);if(S.dog===6){S.dogsDone=true;S.dogsDry=S.burst<2;E('dogs')}}}
  if(S.mode==='start'){if(S.mt>.55)spit();return}
  if(S.mode==='gone'){if(S.mt>1.05)spit();return}
  if(S.mode==='pop'){/* the plug is out: round and round and up */const k=Math.min(1,S.mt/1.5),a=S.pa+S.mt*(5+9*k),r=S.pr*(1-k);S.x=BUMP[3].x+Math.cos(a)*r*1.2;S.y=BUMP[3].y+.2+Math.sin(a)*r*.8;if(S.mt>.35)S.water=Math.max(-3,S.water-d*11.5);if(S.mt>1.9){S.water=S.goal=-3;go('calm');E('calm')}return}
  if(S.mode==='calm'||S.mode==='done')return;
  /* ---- play ---- */
  S.phase+=d;if(I.n&&S.nud<2){S.nud++;S.vy+=3.2;S.vx+=S.x>0?-1.8:1.8;E('nudge')}if(S.quiet<d*2)S.nud=0;
  S.sub=cl((S.water-(S.y-R))/(2*R),0,1);S.vy+=(-F.g+S.sub*21.5)*d;if(S.sub>0){const k=1-S.sub*1.9*d;S.vx*=k;S.vy*=k;S.vx+=Math.sin(S.t*1.7)*.9*S.sub*d}else{S.vx*=1-.05*d;S.vy*=1-.05*d}
  const v=hy(S.vx,S.vy);if(v>F.max){S.vx*=F.max/v;S.vy*=F.max/v}S.x+=S.vx*d;S.y+=S.vy*d;
  if(S.water>1){if(S.was!==undefined&&S.was<=0&&S.sub>0&&v>3)E('splash',v);S.was=S.sub}
  if(S.clear>0)S.clear-=d;/* over the hole the table gets narrow; and whoever is down there when the water comes is carried up between the flippers */
  if(S.y<2.5){const m=Math.max(.42,(S.y-.35)*.52+.5);if(Math.abs(S.x)>m){S.x=Math.sign(S.x)*m;S.vx*=-.35}}if(S.water>1&&S.y<3.7)S.vx+=(-S.x*26-S.vx*4)*d;
  if(S.y<4.6&&S.water<1&&!(S.clear>.32))flippers();walls();
  for(let i=0;i<BUMP.length;i++){const b=BUMP[i],dx=S.x-(i?b.x:S.bx),dy=S.y-(i?b.y:S.by),l=hy(dx,dy)||1e-4;if(l<b.r+R){const nx=l>1e-3?dx/l:0,ny=l>1e-3?dy/l:-1,soft=S.sub>.5?.62:1;off(nx,ny,b.r+R-l,0);const vn=S.vx*nx+S.vy*ny,want=b.v*soft;if(vn<want){S.vx+=nx*(want-vn);S.vy+=ny*(want-vn)}/* never straight up and down for ever */S.vx+=(rnd()-.5)*1.6;S.hits++;digit(i);E('bump',i,nx,ny);if(i===3&&S.burst===3&&S.water>L-1.6){S.butt++;if(S.butt>=3)pop()}}}
  for(let i=0;i<6;i++){const g=S.dogs[i];if(g.down||g.w>0)continue;const q=DOGS[i],dx=S.x-q.x,dy=S.y-q.y,l=hy(dx,dy)||1e-4;if(l<q.r+R){const vv=off(dx/l,dy/l,q.r+R-l,.55);if(vv>.8||S.sub>.3){g.w=i===5?1.3:.02;E('woof',i)}}}
  for(let i=0;i<3;i++){const p=PIPES[i],q=S.pipes[i],wx=p.s*(W-PX);if(S.y>p.a-R*.5&&S.y<p.b+R*.5&&(wx-S.x)*p.s<R){const vn=S.vx*p.s;S.x=wx-p.s*R;if(vn>0){S.vx=-S.vx*(q.burst?.4:.62);const wet=S.sub>.3||S.water>4;if(vn>(wet?1.6:4.6)&&q.t<=0){if(q.burst)E('clang',i);else{hurt(i,vn);/* steam: it blows you off */if(!q.burst){S.vx=-p.s*(wet?6.2:8.5);S.vy+=wet?-1.5:1.5}}}else if(vn>2)E('clang',i)}}}
  /* it gives in by itself in the end: nobody stays here for ever */
  if(S.burst<3&&S.phase>[17,13,13][S.burst]*cl(1.3-S.run/110,.4,1)){S.phase-=6;let i=S.pipes.findIndex(p=>!p.burst&&p.hits>0);if(i<0)i=S.pipes.findIndex(p=>!p.burst);hurt(i,0)}
  if(S.burst===3&&S.water>L-1.6){S.full=(S.full||0)+d;const b=BUMP[3],dx=b.x-S.x,dy=b.y-S.y,l=hy(dx,dy)||1,k=1.5+S.full*.9;S.vx+=dx/l*k*d;S.vy+=dy/l*k*d;if(S.full>13)pop()}
  {const v2=hy(S.vx,S.vy);if(v2>F.max){S.vx*=F.max/v2;S.vy*=F.max/v2}}
  /* stuck on something: a shove from below */
  if(hy(S.vx,S.vy)<.25&&S.y>4.4){S.st=(S.st||0)+d;if(S.st>1.2){S.st=0;S.vx+=(rnd()-.5)*7;S.vy+=5;E('nudge')}}else S.st=0;
  if(S.y<DRAIN&&S.water<2){S.drains++;if(S.save&&S.drains===1){S.vy=18;S.y=DRAIN+.1;S.clear=.5;S.lucky=1;E('lucky');return}go('gone');E('drain',S.drains)}};
 function pop(){if(S.mode!=='play')return;S.pr=Math.max(1.6,hy(S.x-BUMP[3].x,S.y-BUMP[3].y));S.pa=Math.atan2(S.y-BUMP[3].y,S.x-BUMP[3].x);go('pop');E('pop')}
 S.finish=()=>{S.mode='done'};return S}
