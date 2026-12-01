/* =====================================================================
   OUTDOOR CAT — CARS BACKING OUT, AND ANIMALS WITH MORE SENSE
   DRIVEWAYS  Now and then a car near you backs out of its driveway: reverse
              lights, a beep-beep, slowly out to the street, then it drives
              off. Its back end is the dangerous end; the warning works on it.
   STREETS    Animals don't follow you into the road. A dog stops at the curb
              and barks; only something already panicking (a bolting deer)
              runs across.
   DOGS       Each loose dog has its own nature: some guard their patch
              (they warn, then come at you), some are scared of cats and back
              away yapping, and only fight if cornered.
   BIRDS      Some birds are calm and some are skittish; a calm one busy
              pecking notices you later. Sneak close and pounce on one on the
              ground: it gets away, but you get a mouthful of feathers.
   ===================================================================== */
'use strict';
/* ---------------- cars backing out of driveways ---------------- */
function backerTick(dt){if(!RUN||RUN.M!==CITY||RUN.inside)return;const B=RUN.backers||(RUN.backers=[]);
 RUN.backT=(RUN.backT===undefined?R(6,14):RUN.backT)-dt;
 if(RUN.backT<=0&&B.length<2&&!RUN.noTraffic){RUN.backT=R(14,26);const used=RUN.drivUsed||(RUN.drivUsed=new Set());
  const cc=typeof spawnCenter==='function'?spawnCenter():C,L=(CITY.drives||[]).filter(d=>!d.parked&&!used.has(d)&&Math.hypot(d.a[0]-cc.x,d.a[1]-cc.y)<420&&Math.hypot(d.a[0]-cc.x,d.a[1]-cc.y)>90);
  if(L.length){const d=L[(Math.random()*L.length)|0];used.add(d);const tx=d.dir[0],ty=d.dir[1],cols=['#c03a3a','#3a6ac0','#e8e0d0','#3a8a5a','#e8b030','#888a90','#2a2a30'];
   B.push({kind:'car',x:d.a[0],y:d.a[1],tx,ty,face:[-tx,-ty],spd:0,vmax:30,len:42,wid:19,ph:'wait',t:R(.6,1.4),end:d.b,col:hex(cols[(Math.random()*cols.length)|0]),st:(Math.random()*4)|0,beepT:0})}}
 for(const v of B){v.t-=dt;
  if(v.ph==='wait'){v.spd=0;if(v.t<=0)v.ph='back'}
  else if(v.ph==='back'){v.spd=Math.min(16,v.spd+20*dt);v.x+=v.tx*v.spd*dt;v.y+=v.ty*v.spd*dt;v.beepT-=dt;
   if(v.beepT<=0){v.beepT=.55;if(typeof catDist==='function'?catDist(v.x,v.y)<260:Math.hypot(v.x-C.x,v.y-C.y)<260)snd(1300,.08,0,'square',.02)}
   if((v.end[0]-v.x)*v.tx+(v.end[1]-v.y)*v.ty<=0){v.ph='stop';v.t=.7;v.spd=0;const s=Math.random()<.5?1:-1;v.go=[-v.ty*s,v.tx*s]}}
  else if(v.ph==='stop'){if(v.t<=0){v.ph='drive';v.tx=v.go[0];v.ty=v.go[1];v.face=[v.tx,v.ty];v.t=7}}
  else if(v.ph==='drive'){v.spd=Math.min(70,v.spd+40*dt);v.x+=v.tx*v.spd*dt;v.y+=v.ty*v.spd*dt;if(v.t<=0)v.gone=1}
  /* the end it is moving toward is the end that hits */
  /* every cat on the street can be backed into */
  eachCat(()=>{if(v.spd>4&&!C.up&&!C.down&&C.inv<=0){const q=inRect(v,C.x,C.y,3);if(q){if(v.ph==='back'){q[0]=v.len/2;}vehicleHit(Object.assign({},v,{spd:v.ph==='back'?Math.max(v.spd,45):v.spd,vmax:v.ph==='back'?50:70}),q)}}})}
 RUN.backers=B.filter(v=>!v.gone)}
(()=>{const lu=lootUpdate;lootUpdate=function(dt){lu(dt);backerTick(dt)}})();
/* the warning knows about them too */
(()=>{const cw=carWarn;carWarn=function(dt){const V=RUN&&RUN.vehs;if(!V||!RUN.backers||!RUN.backers.length)return cw(dt);const add=RUN.backers.filter(v=>v.ph==='back'||v.ph==='drive');RUN.vehs=V.concat(add.map(v=>Object.assign({},v,{spd:Math.max(v.spd,13)})));try{cw(dt)}finally{RUN.vehs=V}}})();
(()=>{const dt0=drawTraffic;drawTraffic=function(){dt0.apply(this,arguments);if(!RUN.backers)return;
 for(const v of RUN.backers){if(!seen(v.x,v.y))continue;const yaw=Math.atan2(v.face[0],v.face[1]);shadow(v.x,v.y,19,.3);mPush();mT(v.x,0,v.y);mRY(yaw);draw(MESH['carB'+v.st]||MESH.carB,{c:v.col});draw(MESH['carD'+v.st]||MESH.carD);mPop();
  if(v.ph==='back'||v.ph==='wait')for(const s of[-1,1]){const lx=s*6,lz=-21,cs=Math.cos(yaw),sn=Math.sin(yaw);sprite(v.x+lx*cs+lz*sn,6.6,v.y-lx*sn+lz*cs,5,hex('#ffffff'),.85,true)}}}})();
/* ---------------- animals keep out of the road ---------------- */
(()=>{const fm=foeMove;foeMove=function(e,dx,dy,sp,dt){const M=RUN.M;if(M&&M.cell&&!FLY[e.kind]&&e.kind!=='deer'&&!(e.flee>0)&&!e.dead){const l=Math.hypot(dx,dy)||1,nx=e.x+dx/l*Math.max(6,sp*dt),ny=e.y+dy/l*Math.max(6,sp*dt);
  if(M.cell(nx,ny)===1&&M.cell(e.x,e.y)!==1){e.yaw=Math.atan2(dx,dy);if(e.kind==='dog'&&e.al&&!(e.curbT>RUN.t)){e.curbT=RUN.t+1.4;ftxt(e.x,e.y,'WOOF','#ffb060')}return}}return fm.apply(this,arguments)}})();
/* ---------------- dogs with a nature of their own; calm and skittish birds; catching one ---------------- */
(()=>{const fu=foeUpdate;foeUpdate=function(e,dt){
 if(e.kind==='dog'&&!e.dead&&!e.hunt){if(e.pers===undefined)e.pers=e.guard||e.job||RUN.site&&e.site?'guard':Math.random()<.4?'scared':'guard';
  if(e.pers==='scared'&&!(e.stun>0)&&!(e.mad>0)){const dx=C.x-e.x,dy=C.y-e.y,d=Math.hypot(dx,dy)||1;
   if(d<130&&!C.down){e.al=false;e.aw=0;e.yaw=Math.atan2(dx,dy);if(d<90)foeMove(e,-dx,-dy,FOES.dog.spd*.55,dt);e.yip=(e.yip||0)-dt;if(e.yip<=0){e.yip=R(.9,1.6);ftxt(e.x,e.y,'YIP!','#ffd0a0');snd(900,.06,700,'square',.02)}
    if(e.flash>0){e.flee=3;e.pers='guard'}return}}}
 if(FLY[e.kind]&&!e.dead){if(e.calm===undefined)e.calm=Math.random()<.5;
  if(e.calm&&e.st!=='fly'&&(e.z||0)<1&&!C.sneak){const d=Math.hypot(C.x-e.x,C.y-e.y);if(d>26&&d<60){e.peck=(e.peck||0)+dt;e.yaw+=Math.sin(time*7)*.02;e.t=Math.max(e.t||0,.5);return}}
  if(!e.calm&&e.st!=='fly'&&!C.sneak&&Math.hypot(C.x-e.x,C.y-e.y)<80){e.st='fly';e.t=R(7,14);e.ang=Math.atan2(e.y-e.hy,e.x-e.hx);ftxt(e.x,e.y,'FLAP','#c8c8d0')}
  /* a pounce that lands on a bird on the ground */
  if(e.st!=='fly'&&(e.z||0)<2&&C.dashT>0&&Math.hypot(C.x-e.x,C.y-e.y)<14){const F=FOES[e.kind];ftxt(e.x,e.y-4,'CAUGHT A MOUTHFUL OF FEATHERS','#ffd94d');
   dropItem(e.kind==='owl'?'owlfeather':'feather',e.x,e.y,true);if(Math.random()<.5)dropItem('feather',e.x,e.y,true);
   SV.stats.caughtPrey=(SV.stats.caughtPrey||0)+1;RUN.xp+=Math.round(F.xp/2);addXP(Math.round(F.xp/2));noise(.2,.2,2400);
   e.st='fly';e.t=R(10,16);e.z=4;e.hx=e.x+R(-300,300);e.hy=e.y+R(-300,300);e.ang=0;return}}
 return fu.apply(this,arguments)}})();
