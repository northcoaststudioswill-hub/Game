/* ---------------- v0.84 board battles ----------------
   A man with the puck against the wall and somebody on him: both lock up, the puck's in their feet, and it goes to whoever wants it more.
   G.bb = {c the one with it, d the one on him, t, m from -1 (he rolls off) to 1 (it's dug out), nx nz toward the glass, tx tz along it}.
   Strength does some of it, a mate digging in does more, and you do the rest: tap to dig. PASS with the stick along the wall kicks it to that side.
   Not over the Link (both ends would have to agree who's winning). */
const bordOn=()=>{const G=GM;return!!G&&G.phase==='live'&&!G.net&&!G.so&&!G.dr&&!G.fight&&!G.ps&&G.cfg.mode!=='hub'&&G.cfg.mode!=='fs'};
/* which way the wall is, and how far, corners and all */
function wallOf(p){const ix=RX-CR,iz=RZ-CR,ax=Math.abs(p.x),az=Math.abs(p.z);if(ax>ix&&az>iz){const dx=ax-ix,dz=az-iz,l=hyp(dx,dz)||1;return{d:CR-l,nx:dx/l*sgn(p.x),nz:dz/l*sgn(p.z)}}return RX-ax<RZ-az?{d:RX-ax,nx:sgn(p.x),nz:0}:{d:RZ-az,nx:0,nz:sgn(p.z)}}
MVP.bord=p=>[3.4,CL*.35+1.3*Math.sin(GM.t*8),0];
const bordStr=(p,has)=>.5*(p.attr.chk*(has?.55:.85)+p.attr.hnd*(has?.45:.15))/70*(p.stam<20?.8:1)*(p.fx.giant>0?1.6:1)*(1+.07*bl(p,has?'roll':'muck')+.16*plG(p,'crow'));
function bordStart(c,d){const G=GM,w=wallOf(c),yw=Math.atan2(w.nx,w.nz),k=w.d-6.5;c.x+=w.nx*k;c.z+=w.nz*k;d.x=c.x-w.nx*7.5;d.z=c.z-w.nz*7.5;
 for(const p of[c,d]){p.st='bord';p.t=0;p.dur=99;p.vx=p.vz=0;p.yaw=yw;p.chg=0;p.dig=0;p.digT=-9;p.pinR=p===d?1:0;p.lax=0;p.reach=0;p.sh=0;if(p.ai){p.ai.shootT=0;p.ai.visT=0}}
 G.bb={c,d,t:0,m:0,nx:w.nx,nz:w.nz,tx:-w.nz,tz:w.nx,b:clamp((bordStr(d,0)-bordStr(c,1))*.8+rnd(-.62,.62),-.95,.95)};G.puck.co=null;fxs('board');G.shake=Math.max(G.shake,.14);const y=isMe(c)?c:isMe(d)?d:null;if(y){feel('boards',.5);y.mvName='BOARD BATTLE';y.mvShowT=.8}}
/* your hands while you're in one. Anything taps; PASS with the stick over kicks it along the wall */
function bordHands(p){const I=p.in,B=GM.bb;I.bHeld=I.bDown=I.bUp=I.wrist=I.slap=I.roll=I.fake=I.sp=I.protect=I.vision=I.strafe=I.sauce=false;I.cut=0;I.mv=0;I.sup=false;I.reach=0;if(!B)return;
 const w=p.lp||p.human==='local'?stickWorld():[0,0],al=w[0]*B.tx+w[1]*B.tz;if(p===B.c&&IN.pr.a&&Math.abs(al)>.35){p.kickS=sgn(al);I.a=false;return}
 const n=(IN.pr.a?1:0)+(IN.pr.b?1:0)+(IN.pr.sp?1:0)+(IN.px&&IN.px.on&&(IN.px.rbPr||IN.px.rtPr)?1:0);if(n&&GM.t-p.digT>.06){p.dig+=1;p.digT=GM.t;fxs2('tick')}I.a=false}
function bordEnd(kind,by){const G=GM,B=G.bb,{c,d,tx,tz,nx,nz}=B,pk=G.puck;G.bb=null;G.bbT=G.t+1.2;for(const p of[c,d]){p.bbT=G.t+4.5;p.dig=0;p.kickS=0;if(p.st==='bord'){p.st='skate';p.t=0}p.pinR=0}
 const me=p=>isMe(p)&&!p.lp,win=p=>{p.stats.bw=(p.stats.bw|0)+1;p.juice=Math.min(100,p.juice+10);if(p.human==='local'&&!p.lp){life('bw');life(p===c?'bwc':'bwd')}};
 if(kind==='roll'){const mt=mates(c).sort((a,b)=>dist(a,c)-dist(b,c))[0],dx=tdir(c.team),s=Math.abs(tx*dx)>.3?sgn(tx*dx):mt?sgn((mt.x-c.x)*tx+(mt.z-c.z)*tz)||1:1;c.vx=tx*s*66-nx*20;c.vz=tz*s*66-nz*20;c.yaw=Math.atan2(c.vx,c.vz);c.dgT=.7;pk.co=null;d.st='stag';d.t=0;d.dur=.55;d.fall=1;d.vx=-nx*8;d.vz=-nz*8;win(c);fxs('skate');pop('ROLLED OFF HIM',c.x,16,c.z,me(c)?'#58d078':me(d)?'#e84a5f':'#ffd94d')}
 else if(kind==='dug'){const m=by||d;loose(-nx*20,-nz*20,d,c);pk.x=c.x-nx*3;pk.z=c.z-nz*3;pk.y=0;pk.vy=0;take(m);if(pk.own===m){m.vx=-nx*42+tx*sgn(tx*tdir(m.team))*22;m.vz=-nz*42+tz*sgn(tx*tdir(m.team))*22;m.yaw=Math.atan2(m.vx,m.vz);pk.co=null}c.st='stag';c.t=0;c.dur=.6;c.fall=-1;c.vx=nx*4;c.vz=nz*4;m.stats.stl++;win(d);if(m!==d){win(m);pop('THIRD MAN IN',m.x,16,m.z,'#ffd94d')}else pop('DUG IT OUT',d.x,16,d.z,me(d)?'#58d078':me(c)?'#e84a5f':'#ffd94d');fxs('hit')}
 else if(kind==='kick'){const s=by,L=mates(c).filter(m=>((m.x-c.x)*tx+(m.z-c.z)*tz)*s>6).sort((a,b)=>dist(a,c)-dist(b,c)),m=L[0];pk.x=c.x+tx*s*4;pk.z=c.z+tz*s*4;if(m){const dx=m.x+m.vx*.4-pk.x,dz=m.z+m.vz*.4-pk.z,l=hyp(dx,dz)||1,v=clamp(l*2.6,95,190);loose(dx/l*v,dz/l*v,c,c);pk.to=m;pk.toT=G.t+1.4}else loose(tx*s*130-nx*8,tz*s*130-nz*8,c,c);c.stats.ps++;c.kickT=G.t;fxs('pass');pop('KICKED IT FREE',c.x,16,c.z,'#9ff5ff');if(m)win(c)}
 else{const s=Math.random()<.5?1:-1;loose(tx*s*rnd(35,70)-nx*rnd(18,34),tz*s*rnd(35,70)-nz*rnd(18,34),d,c);pk.x=c.x-nx*3+tx*s*5;pk.z=c.z-nz*3+tz*s*5;pop('IT SQUIRTS LOOSE',c.x,16,c.z,'#bfe3ff')}}
function bordStep(dt){const G=GM,pk=G.puck;if(G.bb){const B=G.bb,{c,d}=B;
  if(G.phase!=='live'){G.bb=null;for(const p of[c,d])if(p.st==='bord'){p.st='skate';p.t=0}return}
  if(c.st!=='bord'||d.st!=='bord'||pk.own!==c){/* somebody ran one of them over */const was=pk.own===c;G.bb=null;G.bbT=G.t+1;for(const p of[c,d]){p.bbT=G.t+3;if(p.st==='bord'){p.st='skate';p.t=0}}if(was&&c.st!=='skate')loose(-B.nx*30+rnd(-25,25),-B.nz*30+rnd(-25,25),null,c);return}
  B.t+=dt;const T3=q=>G.P.filter(p=>p.team===q.team&&p!==q&&!p.goalie&&p.box<=0&&p.st==='skate'&&dist(p,c)<17),hc=T3(c)[0],hd=T3(d)[0];
  let dm=B.b*1.35;/* the computer digs in fits; you dig when you tap */for(const[p,s]of[[c,-1],[d,1]]){if(p.human==='local'){const k=.115*(.65+bordStr(p,p===c)*.7);if(p.dig){B.m+=s*k*p.dig;p.dig=0}dm-=s*.16/* and he leans on you while you don't */}else{p.dgN=(p.dgN===undefined?rnd(.1,.4):p.dgN)-dt;if(p.dgN<=0){p.dgN=rnd(.12,.3);p.digT=G.t;B.m+=s*.07*(.6+.5*G.ai)*bordStr(p,p===c)/.5}}}
  if(hd)dm+=.42;if(hc)dm-=.3;B.m+=dm*dt;
  const jig=Math.cos(G.t*7)*.17;for(const p of[c,d]){p.vx=p.vz=0;p.x+=B.tx*jig;p.z+=B.tz*jig}
  if(c.kickS&&B.t>.2){bordEnd('kick',c.kickS);return}
  if(c.human===null&&B.t>.5&&Math.random()<dt*.38*(.5+G.ai*.5)){const m=mates(c).filter(m=>dist(m,c)<80&&laneClear(c,m,G.P.filter(q=>q.team!==c.team&&q!==d&&q.box<=0))).sort((a,b)=>dist(a,c)-dist(b,c))[0];if(m){bordEnd('kick',sgn((m.x-c.x)*B.tx+(m.z-c.z)*B.tz)||1);return}}
  if(B.m>=1)bordEnd('dug',hd&&Math.random()<.4?hd:null);else if(B.m<=-1)bordEnd('roll');else if(B.t>2.4)bordEnd('loose');return}
 if(!bordOn()||(G.bbT||0)>G.t)return;G.bbN=(G.bbN||0)-dt;if(G.bbN>0)return;G.bbN=.08;const c=pk.own;if(!c||c.goalie||c.st!=='skate'&&c.st!=='reach'||c.lax>0||(c.bbT||0)>G.t||c.dgT>.3)return;const w=wallOf(c);if(w.d>19||hyp(c.vx,c.vz)>84)return;
 /* not behind the nets: there's no wall there, there's a net */if(Math.abs(c.z)<GW+8&&Math.abs(c.x)>GX-6)return;
 for(const d of G.P){if(d.team===c.team||d.goalie||d.box>0||d.st!=='skate'||(d.bbT||0)>G.t)continue;const dx=d.x-c.x,dz=d.z-c.z,l=hyp(dx,dz);if(l>19||(dx*w.nx+dz*w.nz)>5)continue;const cl=-((d.vx-c.vx)*dx+(d.vz-c.vz)*dz)/(l||1);if(cl<-22)continue;
  /* a man you're steering has to be leaning on him to start one */if(d.human==='local'){const m=hyp(d.in.mx,d.in.mz);if(m<.3||-(d.in.mx*dx+d.in.mz*dz)/(l*m)<.35)continue}
  if(Math.random()<(d.human==='local'?.6:.75)){bordStart(c,d);return}}}
/* how it looks: him with his chest on the glass and his feet going, the other one low, a shoulder in his back, digging */
function bordPose(P,f,Sx,T){const t=Sx.t,k=ss(0,.14,T),q=1-ss(0,.22,f.digA===undefined?9:f.digA),s=Math.sin(t*9),kick=Math.max(0,Math.sin(t*7)),k2=Math.max(0,-Math.sin(t*7));
 if(f.pinR)ov(P,k,{rp:.5+.1*q+.09*s,cx:.52+.12*q,hx:-.3,cy:.34*s+.35*q,tw:.18+.1*s,rr:.13*s,lsx:1.25,lsz:.35,le:1.35,rsx:.95+.35*q,rsz:.3,re:.9-.5*q,lhx:1.05+.3*k2,rhx:.25-.2*k2,lk:1.8,rk:1+.5*kick,lhz:.28,rhz:.34});
 else ov(P,k,{rp:.24+.1*q,cx:.34+.06*q,hx:.12,hy:.5*s,cy:-.4*s,tw:-.15*s,rr:.19*s,lsx:1.7,lsz:.55,le:1.1,rsx:1.1,rsz:.35,re:1,lhx:.7+.5*kick,rhx:.7+.5*k2,lk:1.55+.4*kick,rk:1.55+.4*k2,lhz:.42,rhz:.42})}
/* the rope between them, over their heads, and what to press the first few times */
function bordHud(){const G=GM,B=G&&G.bb;if(!B||G.phase!=='live')return;const y=G.P[G.you],me=y===B.c?1:y===B.d?-1:0,p=project((B.c.x+B.d.x)/2,24,(B.c.z+B.d.z)/2);if(!p)return;const w=me?92:58,x=clamp(p.x-w/2,4,VW-w-4),yy=clamp(p.y-14,26,VH-60),mine=me?B.m*-me:0,u=me?(mine+1)/2:(1-B.m)/2,col=me?u>.5?'#58d078':'#e84a5f':'#ffd94d';
 panel(x-2,yy-2,w+4,me?11:8,'rgba(12,8,20,.88)',col);r('#2a2040',x,yy,w,me?7:4);r(col,x,yy,Math.max(1,w*clamp(u,0,1)),me?7:4);r('#ffffff',x+w/2-.5,yy-1,1,me?9:6);
 if(me&&lifeN('bw')<4){const t=IN.touch,s=me>0?(t?'TAP SHOOT TO FIGHT. STICK + PASS KICKS IT FREE.':KP('TAP J TO FIGHT. A DIRECTION + K KICKS IT FREE.','TAP X TO FIGHT. STICK + A KICKS IT FREE.')):(t?'TAP SHOOT TO DIG IT OUT.':KP('TAP J TO DIG IT OUT.','TAP X TO DIG IT OUT.')),q=Math.min(VW-12,tw(s,1)+16);panel((VW-q)/2,VH*.74,q,14,'rgba(12,8,20,.92)','#ffd94d');fitText(s,VW/2,VH*.74+3,1,q-8,'#ffd94d','center')}}
