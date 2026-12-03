/* =====================================================================
   FIVE HOLE — two sticks. The left one is your feet, the right one is
   your stick, the way the big hockey games do it:
     with the puck   flick up = wrist shot · pull back, then push up = slap shot
                     pull back and let go = fake · left / right = deke that way
     without it      flick at somebody = body check · hold up while your line
                     has it = ready for the one-timer
     on the draw     pull back as it drops
     gloves off      up = the big one · down = jab · left / right = duck
   The buttons all still work; this sits on top of them.
   ===================================================================== */
const RSG={w:0,armed:true,nz:0};
const twoStick=()=>S.set.ctl!==1;
function stickGesture(p,I,dt){const G=GM,R=RSG,rx=IN.rx||0,ry=IN.ry||0,m=hyp(rx,ry),pk=G.puck,has=pk.own===p,F=G.fight,inF=F&&(p.i===F.a||p.i===F.b);
 const up=ry<-.55&&Math.abs(rx)<Math.abs(ry)*1.2,down=ry>.55&&Math.abs(rx)<Math.abs(ry)*1.2,side=Math.abs(rx)>.6&&Math.abs(rx)>=Math.abs(ry)*1.2?sgn(rx):0;
 if(m<.3){R.nz+=dt;R.armed=true;if(R.w&&R.nz>.17){R.w=0;if(has)I.fake=true}}else R.nz=0;
 if(inF){R.w=0;if(R.armed&&m>.6){R.armed=false;if(up)I.a=true;else if(down)I.bDown=true;else I.sp=true}return}
 if(G.phase==='faceoff'){R.w=0;if(R.armed&&down){R.armed=false;p.drawAt=G.t}return}
 if(!has)moveGestureReset();
 if(has&&!R.w&&moveGesture(p,I,dt,rx,ry)){R.armed=m<.3}
 else if(has){
  if(down){R.w=1;R.armed=false;I.bHeld=true}
  else if(R.w){if(up){R.w=0;R.armed=false;I.bHeld=false;I.slap=true}else I.bHeld=true}
  else if(R.armed&&m>.6){R.armed=false;if(up)I.wrist=true;else if(side){I.sp=true;I.dkDir=side<0?1:-1}}}
 else{R.w=0;const ours=pk.own?pk.own.team===p.team:!!(pk.to&&pk.to.team===p.team);
  if(ours){if(up)I.bHeld=true}
  else if(R.armed&&m>.7){R.armed=false;const w=camDir(rx,ry),l=hyp(w[0],w[1])||1;I.sp=true;I.ckx=w[0]/l;I.ckz=w[1]/l}}}
function localInput(p){const I=p.in,w=stickWorld();I.mx=w[0];I.mz=w[1];I.turbo=IN.cur.dash;I.a=I.a||IN.pr.a;passInput(p,I);I.sp=I.sp||IN.pr.sp;if(!twoStick())buttonMoves(p,I);I.sup=I.sup||IN.pr.sup;I.bDown=I.bDown||IN.pr.b;I.bHeld=IN.cur.b;p.autoAim=false;
 playInput();if(GM.phase==='faceoff'&&IN.pr.b)p.drawAt=GM.t;
 if(twoStick()){if(GM.puck.own!==p&&IN.pr.sup)I.bDown=true;stickGesture(p,I,DT)}}
/* the draw: pull back just as it drops and it goes to your line */
function faceoffDraw(){const G=GM,pk=G.puck,C=[0,1].map(t=>G.P.find(p=>p.team===t&&p.slot===0&&p.box<=0)),q=[0,0];
 C.forEach((c,t)=>{if(!c)return;if(c.human){const d=G.t-(c.drawAt===undefined?-9:c.drawAt);q[t]=d>=0&&d<.45?1.25-d:d<1.4?-1:0}else q[t]=rnd(0,.5+G.ai*.5)*(t===0&&!G.cfg.vs?.8:1);if(c)c.drawAt=undefined});
 let w=-1;if(C[0]&&C[1]){if(q[0]>q[1]&&q[0]>.25)w=0;else if(q[1]>q[0]&&q[1]>.25)w=1}
 for(let t=0;t<2;t++)if(C[t]&&C[t].human==='local'){if(w===t){call('WON THE DRAW','','#58d078');life('draws')}else if(q[t]<0)call('TOO EARLY','','#e84a5f')}
 if(w<0){pk.vx=rnd(-14,14);pk.vz=rnd(-10,10);return}
 const c=C[w],m=mates(c)[0];pk.last=c;pk.lastTeam=w;pk.noPick=C[1-w];pk.noT=G.t+.6;
 if(m){const dx=m.x-pk.x,dz=m.z-pk.z,l=hyp(dx,dz)||1;pk.vx=dx/l*105;pk.vz=dz/l*105;pk.to=m;pk.toT=G.t+1.3}else{pk.vx=-tdir(w)*70;pk.vz=rnd(-20,20)}fxs('pass')}
/* what the right stick does right now, for the label under your thumb */
function stickHint(){const G=GM,y=G&&G.P[G.you];if(!y||SCR==='hub')return'';const F=G.fight;if(F&&(y.i===F.a||y.i===F.b))return'▲ BIG ONE  ▼ JAB  ◀▶ DUCK';
 if(G.phase==='faceoff')return'▼ AS IT DROPS';const pk=G.puck;if(pk.own===y)return y.lax>0?'▲ THROW IT IN':'▲ SHOT  ▼▲ SLAP  ◀▶ DEKE  ◀▼ DRAG';
 if(pk.own&&pk.own.team===y.team)return'HOLD ▲ ONE-TIMER';return'FLICK AT THEM: CHECK'}
