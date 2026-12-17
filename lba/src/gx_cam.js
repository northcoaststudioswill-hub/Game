/* gx_cam.js: graphics swarm (fortieth pass). Ours. THE BROADCAST: cameras and shot composition.
   view.js still picks which camera is on (mode) and where it wants to stand. Every shot then goes past gxShot() below before it is eased, and the camera
   is touched once more after it is placed (the wrap of View.camera at the bottom). Nothing here knows a rule of the game; it only moves the camera.
   What it does:
   - THE PITCH IS ROCK STEADY. Behind the plate there is no drift, no shake, no wobble, and the lean-in of the windup is held (not let go) while the ball is on its way.
   - shake is no longer random noise: a soft damped sway, capped, sized to how far the subject is. None at all with prefers-reduced-motion.
   - a slight handheld drift on every shot that is not the pitch.
   - the field camera never looks past the wall behind the plate (a tall phone used to show a black band under the floor).
   - close shots are framed off the model's real height so no head is under the scorebug or off the top: the pitcher after a strikeout, the walk-up on a TV.
   - a walk gets a shot of its own (it used to be the hitter's back).
   - REPLAYS: a tripod picked for the play (side on to it, near where it ended, clear of the furniture and the benches), panning with the ball and
     zooming in as it gets there; slower for the last moment; and a wipe (a dark band that crosses the screen) in and out instead of a hard cut. */
const GXC={o:{px:0,py:0,pz:0,lx:0,ly:0,lz:0,fov:50,ceil:true},rm:false,init:false,sh:0,shT:0,lean:0,dw:0,rp:null,rpc:{x:0,y:0,z:0,ex:0,ey:0,ez:0,f:40,ok:false},wk:false,
 /* how much of each: all small. shake is metres of sway per metre of distance at full strength */CAP:{shake:.2,wob:.7},DR:.0042,SH:.011};
/* prefers-reduced-motion: no shake, no wobble, no lens kick, no drift, and the wipe is a plain dip */
function gxInit(){GXC.init=true;try{const q=window.matchMedia('(prefers-reduced-motion: reduce)');GXC.rm=q.matches;const f=e=>{GXC.rm=e.matches};if(q.addEventListener)q.addEventListener('change',f);else if(q.addListener)q.addListener(f)}catch(e){}
 /* the wipe: one dark band with a stripe each edge. It is never white and never the whole screen at once for more than a blink. */
 if(typeof document!=='undefined'&&document.head){const st=document.createElement('style');st.textContent='#gxwipe{position:fixed;inset:0;z-index:5;pointer-events:none;overflow:hidden;visibility:hidden}#gxwipe i{position:absolute;top:-10%;bottom:-10%;left:-45%;width:190%;background:linear-gradient(90deg,transparent 0,var(--amber) 0,var(--amber) 2.5%,var(--red) 2.5%,var(--red) 5%,var(--navy) 5%,var(--navy) 95%,var(--red) 95%,var(--red) 97.5%,var(--amber) 97.5%,var(--amber) 100%);transform:skewX(-14deg) translateX(-112%)}#gxwipe.a,#gxwipe.b{visibility:visible}#gxwipe.a i{animation:gxwa .52s cubic-bezier(.5,0,.5,1) forwards}#gxwipe.b i{animation:gxwb .52s cubic-bezier(.5,0,.5,1) forwards}@keyframes gxwa{0%{transform:skewX(-14deg) translateX(-112%)}100%{transform:skewX(-14deg) translateX(112%)}}@keyframes gxwb{0%{transform:skewX(-14deg) translateX(112%)}100%{transform:skewX(-14deg) translateX(-112%)}}'+
   '@media (prefers-reduced-motion:reduce){#gxwipe i{left:0;width:100%;top:0;bottom:0;background:var(--navy);transform:none!important;opacity:0}#gxwipe.a i,#gxwipe.b i{animation:gxwf .4s linear forwards}@keyframes gxwf{0%{opacity:0}40%{opacity:.9}60%{opacity:.9}100%{opacity:0}}}';document.head.appendChild(st);
  const w=document.createElement('div');w.id='gxwipe';w.appendChild(document.createElement('i'));(document.getElementById('hud')||document.body).appendChild(w);w.addEventListener('animationend',()=>{w.className=''});GXC.wipe=w}
}
/* the replay itself belongs to ui.js: these wraps only add the wipe, a beat for it to cover the cut, and the slow last moment */
function gxUI(){const U=typeof window!=='undefined'&&window.LBA;if(U&&U.rpGo&&!U._gxrp){U._gxrp=true;GXC._ui=true;const go=U.rpGo,stp=U.rpStep,end=U.rpEnd;
  U.rpGo=function(){const was=this.rp;go.call(this);if(this.rp&&this.rp!==was){this.rp.gxT=0;/* until the band is across, the view is still shown the play as it stands */this.rp.G=Object.create(this.G);gxWipe('a')}};
  U.rpStep=function(dt){const R=this.rp;/* the band is across the screen about .17s in: the replay starts under it */if(R.gxT<.17){R.gxT+=dt;return}const n=R.f.length,i0=R.i;stp.call(this,dt);
   if(this.rp===R){/* the last half second of the play runs slower still, eased in */const u=clamp((R.i-(n-34))/16,0,1)*clamp((n+6-R.i)/8,0,1),s=.5-.2*u*u*(3-2*u);R.i=i0+(R.i-i0)*(s/.5);if(!R.gxOut&&R.i>=n+28-6){R.gxOut=true;gxWipe('b')}}};
  U.rpEnd=function(){const R=this.rp;end.call(this);if(R&&!R.gxOut)gxWipe('b')}}}
function gxWipe(k){const w=GXC.wipe;if(!w)return;w.className='';void w.offsetWidth;w.className=k}
/* keep a low camera inside the room and out of the furniture (the rules' own boxes) */
function gxKeep(o,A,low){o.px=clamp(o.px,-A.hw+.28,A.hw-.28);if(o.pz<-A.depth+.28)o.pz=-A.depth+.28;if(A.ceil<50&&o.py>A.ceil-.14&&low)o.py=A.ceil-.14;if(o.py<.22)o.py=.22;
 if(A.obs)for(const b of A.obs){const m=.3;if(o.py<b.h+.25&&o.px>b.x0-m&&o.px<b.x1+m&&o.pz>b.z0-m&&o.pz<b.z1+m){/* out by the nearest side that is still in the room */const dl=o.px-(b.x0-m),dr=(b.x1+m)-o.px,dn=o.pz-(b.z0-m),df=(b.z1+m)-o.pz,L=b.x0-m>-A.hw+.28?dl:9,R=b.x1+m<A.hw-.28?dr:9,N=b.z0-m>-A.depth+.28?dn:9,mn=Math.min(L,R,N,df);if(mn===L)o.px=b.x0-m;else if(mn===R)o.px=b.x1+m;else if(mn===N)o.pz=b.z0-m;else o.pz=b.z1+m}}}
/* a standing shot of one character: put feet and the top of the head on two lines of the screen (fractions from the top), from a camera d away. Sets fov and ly. */
function gxFrame(o,v,top,bot,ft,fb,d){const oy=v.shift||0,yt=1-2*(ft+oy),yb=1-2*(fb+oy),k=(top-bot)/(yt-yb);/* k = d * tan(fov/2) */o.fov=clamp(2*Math.atan(k/d)/DEG,16,64);o.ly=top-yt*k}
function gxModel(v,G,side,c){if(!c)return null;const m=v.models[side+':'+c.id];return m&&m.root.visible?m:null}
/* is there furniture (a tall box of the rules') on the floor between here and there? walked in ten steps; only asked when a replay starts */
function gxBlocked(A,x0,z0,x1,z1){if(A.obs)for(const b of A.obs){if(b.h<.9)continue;for(let i=1;i<10;i++){const x=x0+(x1-x0)*i/10,z=z0+(z1-z0)*i/10;if(x>b.x0-.12&&x<b.x1+.12&&z>b.z0-.12&&z<b.z1+.12)return true}}return false}
/* REPLAY: pick the tripod once, from the frames that are about to be shown */
function gxReplayPick(v,G,A,R){const c=GXC.rpc,f=R.f,n=f.length,P=v.portrait;c.ok=false;if(!n)return;const E=f[n-1].ball;let S=f[0].ball,hi=0,si=0;
 /* the part worth watching starts when the ball leaves the bat */for(let i=0;i<n;i++){const b=f[i].ball;if(b.y>hi)hi=b.y;if(b.st==='loose'){S=b;si=i;break}}
 const L=window.LBA.G,k=L&&L.result?L.result.k:'',ex=clamp(E.x,-A.hw+.4,A.hw-.4),ez=clamp(E.z,-A.depth+.4,A.back-.6);let dx=ex-S.x,dz=ez-S.z;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;c.ex=ex;c.ey=clamp(E.y,.5,1.3);c.ez=ez;
 const D=P?5.4:4.4,T=GXC._t||(GXC._t={px:0,py:0,pz:0});let best=-1e9;
 if(k==='hr'){/* a home run: from out on the floor, off to the side it did not go, half way down the room: the pan starts on the hitter and ends on the wall it hit. Not from a wall: every room has things hung along its walls. */const sd=ex>0?-1:1;T.px=sd*Math.min(A.hw*.5,3.3);T.py=P?1.45:1.25;T.pz=clamp(ez*.45,-6.5,-3.2);gxKeep(T,A,true);c.x=T.px;c.y=T.py;c.z=T.pz}
 else for(let j=0;j<12;j++){/* everything else: round the place it ended, side on to the way the play came in, where there is room to stand */const a=j*Math.PI/6,cx=Math.sin(a),cz=Math.cos(a);T.px=ex+cx*D;T.py=k==='fly'?(P?1.2:.9):(P?1.55:1.15);T.pz=Math.min(ez+cz*D,A.back+1.2);gxKeep(T,A,true);const dd=Math.hypot(T.px-ex,T.pz-ez);
   const s=-Math.abs(cx*dx+cz*dz)*1.2-Math.abs(dd-D)*1.1+/* look up the room, toward the far wall, rather than out of it */cz*.5-/* never among the benches along the side walls */(Math.abs(T.px)>A.hw-2.3&&T.pz>-5.6&&T.pz<1.4?4:0)-/* and not staring through the hitter's back */(dd<2.2?5:0)-/* nor pressed against the far wall */(T.pz<-A.depth+1.3?1.2:0)+/* and with some air between it and the walls: there is furniture along them the rules do not know about */Math.min(2.2,A.hw-Math.abs(T.px),T.pz+A.depth)*.7-/* and nothing tall standing in the way (the lally column) */(gxBlocked(A,T.px,T.pz,ex,ez)?3:0);if(s>best){best=s;c.x=T.px;c.y=T.py;c.z=T.pz}}
 c.hr=k==='hr';c.f=P?52:38;c.ok=true}
function gxReplay(v,G,A,o,dt){const U=window.LBA,R=U&&U.rp,c=GXC.rpc;if(!R)return;if(GXC.rp!==R){GXC.rp=R;gxReplayPick(v,G,A,R);v.snap=true}if(!c.ok)return;
 const bp=v.ball.position,bx=v.ball.visible?bp.x:c.ex,by=v.ball.visible?Math.min(bp.y,A.ceil<50?A.ceil:6):c.ey,bz=v.ball.visible?bp.z:c.ez,P=v.portrait;
 /* look between the ball and where the play ends, leaning to the ball; wide enough for both, tight when they meet */
 const wb=c.hr?.88:.6,tx=bx*wb+c.ex*(1-wb),ty=clamp(by*wb+c.ey*(1-wb),.55,2.6)*.9+.1,tz=bz*wb+c.ez*(1-wb),d1=Math.hypot(bx-c.x,bz-c.z)||1,d2=Math.hypot(c.ex-c.x,c.ez-c.z)||1;
 const ca=clamp(((bx-c.x)*(c.ex-c.x)+(bz-c.z)*(c.ez-c.z))/(d1*d2),-1,1),th=Math.acos(ca),dm=Math.min(d1,d2),asp=v.cam.aspect;
 /* across: the two of them inside the middle 62% of the width. up and down: a standing character and the ball's height, inside the letterbox */
 /* a home run is the ball's shot: stay on it, a little ahead, all the way to the wall */const fh=c.hr?0:2*Math.atan(Math.tan(Math.min(1.2,th/2/.62))/asp)/DEG,fv=2*Math.atan((1.05+Math.abs(by-c.ey)*.5)/(dm*(P?.6:.8)))/DEG,want=clamp(Math.max(fh,fv),P?30:22,P?66:58);
 const kf=v.snap?1:Math.min(1,dt*(want>c.f?6:1.8));c.f+=(want-c.f)*kf;o.px=c.x;o.py=c.y;o.pz=c.z;o.lx=tx;/* the scorebug and the cards take the top of a phone, and the picture is shifted up under them: aim over their heads so they sit in the clear part */o.ly=ty+(P?Math.hypot(tx-c.x,tz-c.z)*Math.tan(c.f*DEG/2)*(2*(v.shift||0)+.1):0);o.lz=tz;o.fov=c.f;o.ceil=true}
/* THE SHOT. Called from View.camera with the shot view.js wants; returns the shot that is used. */
function gxShot(v,G,dt,px,py,pz,lx,ly,lz,fov,ceil){const o=GXC.o;o.px=px;o.py=py;o.pz=pz;o.lx=lx;o.ly=ly;o.lz=lz;o.fov=fov;o.ceil=ceil;if(!GXC.init)gxInit();if(!GXC._ui)gxUI();
 const A=v.ar?v.ar.A:ARENAS[0],P=v.portrait,m=v.mode,ph=G?G.phase:'',t=v.t,pitch=m==='plate'&&(ph==='windup'||ph==='delivery'||ph==='flight');
 /* shake, wobble, kick: taken off view.js's hands here. Capped; nothing while the pitch is on; nothing at all for reduced motion. */
 if(v.shake>0){if(!pitch&&!GXC.rm){const s=Math.min(v.shake,GXC.CAP.shake);if(s>GXC.sh){GXC.sh=s;GXC.shT=0}}v.shake=0}
 if(v.wob>GXC.CAP.wob)v.wob=GXC.CAP.wob;if(GXC.rm||pitch){v.wob=0;if(GXC.rm||ph!=='flight')v.punch=0}
 let walk=false;
 if(m==='plate'){/* THE PITCH. The lean-in of the windup stays where it got to until the pitch is over, then lets go slowly: the picture does not move while the ball is in the air. */
  const base=P?56:40;if(ph==='windup')GXC.lean=base-fov;else if(ph==='delivery'||ph==='flight'){/* exactly where the lens is now */if(v.fb!==undefined){o.fov=v.fb;GXC.lean=base-v.fb}else o.fov=base-GXC.lean}else{GXC.lean*=Math.max(0,1-dt*3);o.fov=base-GXC.lean}
  /* and the last crumb of the glide back from the field is dropped once the pitch is thrown */if(ph==='delivery'||ph==='flight')v.snap=true;
  if(!P){/* on a wide screen, a step to the right: the hitter's head and hands come off the pitcher */o.px+=.17;o.lx+=.05}
  /* A WALK: the hitter from the front, pleased (or not, if it hit them), instead of the back of their head */
  if(G&&ph==='dead'&&G.result&&G.result.k==='walk'&&G.pt>.3&&G.pt<G.deadT-.3&&v.batPos){const bm=gxModel(v,G,G.half,G.batter),bp=GXC._b||(GXC._b={x:0,z:0,s:1});/* wherever they have got to: some of them are off down the line already, and the camera backs away in front of them */bp.x=bm?bm.root.position.x:v.batPos.x;bp.z=bm?bm.root.position.z:v.batPos.z;bp.s=v.batPos.s;const top=((bm?bm.headY||1.5:1.5)+.3)*bp.s,d=P?4.4:3.4,u=clamp((G.pt-.3)/1.2,0,1);walk=true;o.px=bp.x+d*.5;o.py=1.15*bp.s;o.pz=bp.z-d*.87;o.lx=bp.x+(P?0:.25);o.lz=bp.z;gxFrame(o,v,top+.25*bp.s,0,P?.3:.2,P?.72:.94,d);o.fov-=u*2.5;gxKeep(o,A,true)}}
 else if(m==='field'){/* never past the wall behind the plate: slide the whole picture up the room until the bottom edge of the screen is on the floor */
  const tV=Math.tan(o.fov*DEG/2)*(1+2*(v.shift||0)),hd=Math.hypot(o.px-o.lx,o.pz-o.lz),el=Math.atan2(o.py-o.ly,hd),b=el+Math.atan(tV),ct=Math.cos(b)/Math.max(.05,Math.sin(b)),zb=o.pz-o.py*ct,over=zb-(A.back-.15);if(over>0){/* sideways to the lens (up the picture), so nobody gets any nearer or wider: the runner going to first stays in */const se=Math.sin(el),ce=Math.cos(el),s=over/Math.max(.2,se*(se+ce*ct));o.pz-=s*se*se;o.py+=s*ce*se;o.lz-=s}
  /* the high camera eases after the play, so a fast runner or a hard throw could get ahead of it and out of the side of the picture. Nobody leaves: the lens opens just enough to hold the ball and everybody running (and closes again by itself). */
  if(G&&v._fp&&v._fp.n){let fx=o.lx-o.px,fy=o.ly-o.py,fz=o.lz-o.pz;const fl=Math.hypot(fx,fy,fz)||1;fx/=fl;fy/=fl;fz/=fl;/* right = f x up, up = right x f */let rx=-fz,rz=fx;const rl=Math.hypot(rx,rz)||1;rx/=rl;rz/=rl;const ux=-rz*fy,uy=rz*fx-rx*fz,uz=rx*fy,t0=Math.tan(o.fov*DEG/2),asp=v.cam.aspect,sh=v.shift||0;let r=1;
   const bq=v.ball.visible?v.ball.position:null;for(let i=0;i<v._fp.n+(bq?1:0);i++){/* the last one is the ball at its real height: a pop up goes higher than the fit allows for */const q=i<v._fp.n?v._fp[i]:bq,dx=q.x-o.px,dz=q.z-o.pz;/* head and feet: twice for anybody standing */for(let j=0;j<(i<v._fp.n&&q.y>.3?2:1);j++){const dy=(j?0:q.y)-o.py,zc=dx*fx+dy*fy+dz*fz;if(zc<.5)continue;const nx=Math.abs(dx*rx+dz*rz)/(zc*t0*asp)/.93,ny=(dx*ux+dy*uy+dz*uz)/(zc*t0),my=ny>0?ny/((1-2*sh)*.97):-ny/((1+2*sh)*.96);if(nx>r)r=nx;if(my>r)r=my}}
   if(r>1)o.fov=2*Math.atan(t0*Math.min(r,1.4))/DEG}}
 else if(m==='kpit'){/* the pitcher after a strikeout: all of them in the clear part of the picture, arms and all */const pm=G&&gxModel(v,G,1-G.half,G.pitcher());if(pm){const sc=pm.s,top=((pm.headY||1.5)+.3)*sc+.42*sc,d=P?4.6:3.5,u=clamp((t-v.kpA)/.9,0,1);o.px=pm.root.position.x+(P?.9:1.1);o.py=1.2*sc;o.pz=pm.root.position.z+d;o.lx=pm.root.position.x+(P?0:.3);o.lz=pm.root.position.z;gxFrame(o,v,top,0,P?.27:.1,P?.74:.95,Math.hypot(d,o.px-o.lx));o.fov-=u*2.5}gxKeep(o,A,true)}
 else if(m==='walkup'){/* BUG FIX (forty-first pass, ours): this camera stood on the bench's side of the plate, and whoever was on the bench stood in front of it. It stands on the other side now, where nobody waits. */{const bq=v.batPos||{x:BOX.x,z:BOX.z,s:1};o.px=bq.x*.6-(P?2.0:1.5);v.cp.x=o.px}if(!P){/* on a TV the head was under the scorebug */const bp=v.batPos||{x:BOX.x,z:BOX.z,s:1},bm=G&&gxModel(v,G,G.half,G.batter),top=((bm?bm.headY||1.5:1.5)+.3)*bp.s;o.pz=bp.z-3.5;gxFrame(o,v,top,0,.2,.93,Math.hypot(o.px-bp.x,o.pz-bp.z));o.lx=bp.x+.55;v.cl.x=o.lx;v.cp.z=o.pz}gxKeep(o,A,true)}
 else if(m==='party'){/* the welcome at the plate: it was shot from behind, and whoever hit it walked up and stood with their back across the lens. Now from the infield, looking home: they come in face on, with their bench behind them. */const q=v.trotPos||{x:0,z:0,s:1};o.px=q.x*.3-2.2+Math.sin(t*.6)*.25;o.py=P?1.6:1.4;o.pz=q.z-(P?5.6:4.4);o.lx=q.x*.6+1.0;o.ly=.95;o.lz=q.z*.6-.1;o.fov=P?52:38;gxKeep(o,A,true)}
 else if(m==='break'){if(!P){/* on a TV the two having words were half off the left edge: bring them in, clear of the panel on the right */o.px-=.5;o.lx-=.5}}
 else if(m==='replay'&&G)gxReplay(v,G,A,o,dt);
 else if(m==='bag'||m==='trot'||m==='stare'||m==='stareB'||m==='stare2'||m==='super'||m==='hrwall')gxKeep(o,A,true);
 if(walk!==GXC.wk){GXC.wk=walk;v.snap=true}
 /* coming down from the high camera into a room with a ceiling is a cut, not a glide through the joists and the lamps */
 if(A.ceil<50&&v.cp.y>A.ceil+.1&&o.py<A.ceil&&o.ceil&&m!==v._fm)v.snap=true;
 /* drift: on for everything except the pitch view; less from the high camera, which is already far away */
 GXC.dwT=m==='plate'&&!walk?0:GXC.rm?0:m==='field'||m==='hrball'?.45:m==='stage'?0:1;return o}
/* after the camera is placed: the drift and the sway. Rotations only, tiny, and nothing is allocated. */
if(typeof View!=='undefined'){const cam0=View.prototype.camera;View.prototype.camera=function(dt,G){cam0.call(this,dt,G);const t=this.t,c=this.cam;
  GXC.dw+=((GXC.dwT||0)-GXC.dw)*Math.min(1,dt*(GXC.dwT?1.5:14));if(this.mode==='plate'&&!GXC.wk)GXC.dw=0;
  if(GXC.dw>.001){const a=GXC.DR*GXC.dw;c.rotateY((Math.sin(t*.53)+.55*Math.sin(t*1.31+1.3))*a);c.rotateX((Math.sin(t*.47+2.1)+.5*Math.sin(t*1.13+.4))*a*.7)}
  if(GXC.sh>0){GXC.shT+=dt;const e=GXC.sh*Math.exp(-GXC.shT*7),a=e*GXC.SH*4.2;if(e<.004||GXC.rm)GXC.sh=0;else{c.rotateY(Math.sin(GXC.shT*31)*a);c.rotateX(Math.cos(GXC.shT*27+.6)*a*.8)}}}}
