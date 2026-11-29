/* =====================================================================
   OUTDOOR CAT — DOWN SOUTH (the part of town past the highway)
   POINTS        Knockout's eighth fighter, the one who lost his slot to
                 Marcus. Keeps score of everything. Lives by the gas
                 station, refs recess at the school, practices free throws
                 under the highway where nobody keeps score of him.
   OLD THORNBACK the old snapping turtle from Sprouts ("one shard down south
                 with Old Thornback"). Sleeps on the riverbank. Will came for
                 one sun shard once; there were two.
   THE SCHOOL    a bell, then recess: a yard full of kids and a kickball.
                 Kids run to pet you (purr, reputation). Bat the ball.
   THE UNDERPASS where a street runs under the highway: the highway is up on
                 a deck there, its cars go over your head, nothing up there
                 can hit you, and nobody looks for a cat under a bridge (heat
                 cools fast). Points's whistle is down there.
   THE RIVER     the creek's southern reach: Thornback's hollow, litter on
                 the bank, raccoons digging up the duck nests, and the sun
                 shard, downstream past the bend.
   THE GAS STATION  rats in the dumpster out back.
   ===================================================================== */
'use strict';
const DECKZ=24,RECESS=[[40,100],[190,250]];
/* ---------------- where things are ---------------- */
function southPlaces(M){const out={},W=(x,y)=>nbWalkable(M,x,y),pl=n=>(XNAMES.places||[]).find(p=>p[0]===n),mid=p=>[(p[1]+p[3])/2*MU,(p[2]+p[4])/2*MU];
 if(typeof MAPEXT==='undefined')return out;const y0=MAPEXT.y0*MU;
 const g=pl('THE GAS STATION');if(g){const c=mid(g);out.gasC=c;out.gas=W(c[0]+40,c[1]+10);out.gasBack=W(c[0]-40,c[1]-30)}
 const sc=pl('THE SCHOOL');if(sc){out.schoolR=[sc[1]*MU,sc[2]*MU,sc[3]*MU,sc[4]*MU];out.school=W(...mid(sc))}
 /* the river: the creek where it runs through the south, sampled every 40 units */
 const line=[];if(typeof OSMDATA!=='undefined')for(const st of OSMDATA.streams){for(let i=0;i+3<st.length;i+=2){const ax=st[i]*MU,ay=st[i+1]*MU,bx=st[i+2]*MU,by=st[i+3]*MU,l=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(l/40));
  for(let k=0;k<n;k++){const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n;if(y>y0+900&&x>150&&x<M.w-150&&y<M.h-150)line.push([x,y,(bx-ax)/(l||1),(by-ay)/(l||1)])}}}
 if(line.length>20){const tgt=out.school?[out.school[0]-1500,out.school[1]-300]:[2400,10500];let bi=0,bd=1e18;line.forEach((p,i)=>{const d=(p[0]-tgt[0])**2+(p[1]-tgt[1])**2;if(d<bd){bd=d;bi=i}});
  /* the bank: step out from the middle of the water until there is dry ground to stand on */
  const bank=(p,o)=>{let best=null;for(const sd of[Math.sign(o)||1,-(Math.sign(o)||1)])for(let d=8;d<260;d+=4){const x=p[0]-p[3]*d*sd,y=p[1]+p[2]*d*sd;if(M.cell(x,y)!==8&&!mapBlocked(M,x,y,6)){if(!best||d<best.d)best={d,x:x-p[3]*sd*Math.min(10,Math.abs(o)/3),y:y+p[2]*sd*Math.min(10,Math.abs(o)/3)};break}}return best?[best.x,best.y]:W(p[0],p[1])},h=line[bi];out.riverW=[h[0],h[1]];out.river=bank(h,30);out.riverLine=line;
  /* litter: two upstream, two down; the shard farther down, past the bend */
  const at=k=>line[clamp(bi+k,0,line.length-1)];out.litter=[-16,-7,8,17].map((k,i)=>bank(at(k),i%2?-22:22));
  const far=line.reduce((b,p)=>{const d=Math.hypot(p[0]-h[0],p[1]-h[1]);return d>1000&&d<1700&&(!b||Math.abs(d-1300)<Math.abs(Math.hypot(b[0]-h[0],b[1]-h[1])-1300))?p:b},null)||at(30);out.downriver=bank(far,26)}
 /* the underpass: where a street crosses under the highway */
 const B=[],F=NETW.edges.filter(e=>e.fast),O=NETW.edges.filter(e=>!e.fast);
 const seg=(a,b,c,d)=>{const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-9)return null;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;return t>=0&&t<=1&&u>=0&&u<=1?[a[0]+r[0]*t,a[1]+r[1]*t]:null};
 for(const f of F)for(let i=0;i+1<f.p.length;i++)for(const o of O)for(let j=0;j+1<o.p.length;j++){const q=seg(f.p[i],f.p[i+1],o.p[j],o.p[j+1]);if(!q)continue;
  const tx=f.p[i+1][0]-f.p[i][0],ty=f.p[i+1][1]-f.p[i][1],tl=Math.hypot(tx,ty)||1,cx=o.p[j+1][0]-o.p[j][0],cy=o.p[j+1][1]-o.p[j][1],cl=Math.hypot(cx,cy)||1,sn=Math.abs((tx*cy-ty*cx)/tl/cl)||1;
  B.push({x:q[0],y:q[1],tx:tx/tl,ty:ty/tl,hw:f.hw,half:(o.hw+26)/sn,road:o.i})}
 M.bridges=B;
 if(B.length){/* the one nearest the middle of town is THE UNDERPASS; its pair is the other carriageway */
  const a=B.reduce((b,p)=>Math.abs(p.x-M.w*.4)<Math.abs(b.x-M.w*.4)?p:b),b2=B.filter(p=>p!==a&&p.road===a.road||(p!==a&&Math.hypot(p.x-a.x,p.y-a.y)<300)).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y))[0];
  const m=b2?[(a.x+b2.x)/2,(a.y+b2.y)/2]:[a.x,a.y];out.underC=m;out.underpass=W(m[0]+a.tx*(a.half+6),m[1]+a.ty*(a.half+6));
  if(!PLACES.some(p=>p[0]==='THE UNDERPASS'))PLACES.unshift(['THE UNDERPASS',(m[0]-120)/MU,(m[1]-160)/MU,(m[0]+120)/MU,(m[1]+160)/MU,0])}
 {const W=wwSite(M);if(W)out.ww=[W.x,W.y+WWR+16]}
 return out}
/* a highway car up on the deck: how high */
function deckZ(v){const B=RUN.M.bridges;if(!B||!B.length)return 0;const E=NETW.edges[v.e];if(!E||!E.fast)return 0;const x=v.rx??v.x,y=v.ry??v.y;
 for(const b of B){const dx=x-b.x,dy=y-b.y,al=dx*b.tx+dy*b.ty,pe=-dx*b.ty+dy*b.tx;if(Math.abs(pe)<b.hw+14&&Math.abs(al)<b.half+90)return DECKZ*clamp((b.half+90-Math.abs(al))/90,0,1)}return 0}
/* under a deck: out of the rain, out of sight */
function underDeck(x,y){const B=RUN&&RUN.M&&RUN.M.bridges;if(!B)return null;for(const b of B){const dx=x-b.x,dy=y-b.y,al=dx*b.tx+dy*b.ty,pe=-dx*b.ty+dy*b.tx;if(Math.abs(pe)<b.hw+6&&Math.abs(al)<b.half)return b}return null}

/* ---------------- a trip ---------------- */
function southStart(){RUN.recess=null;RUN.recessW={};RUN.ball=null;RUN.thH=0;const M=RUN.M;if(!M.gen)return;const P=nbPlaces(M);
 /* rats behind the gas station while Points wants them gone */
 {const q=nbQ('POINTS'),s=nbS('POINTS');if(q&&s.given&&q.k==='kill'&&P.gasBack)for(let k=s.prog;k<q.num+1;k++){const p=nbWalkable(M,P.gasBack[0]+R(-50,50),P.gasBack[1]+R(-40,40));RUN.foes.push(mkFoe('rat',p[0],p[1]))}}
 /* raccoons in the duck nests */
 {const q=nbQ('THORNBACK'),s=nbS('THORNBACK');if(q&&s.given&&q.k==='kill'&&P.river)for(let k=s.prog;k<q.num+1;k++){const a=R(0,6.283),p=nbWalkable(M,P.river[0]+Math.cos(a)*R(90,220),P.river[1]+Math.sin(a)*R(90,220));RUN.foes.push(mkFoe('raccoon',p[0],p[1]))}}}
function southUpdate(dt){const M=RUN.M;if(!M.gen||RUN.inside)return;const P=nbPlaces(M);
 /* under the highway: heat cools fast */
 if(underDeck(C.x,C.y)){RUN.heatUnseen=(RUN.heatUnseen||0)+dt*2;if(!SV.underTold){SV.underTold=1;say('UNDER THE HIGHWAY. CARS GO OVER YOU UP THERE. NOBODY LOOKS FOR A CAT UNDER A BRIDGE.',4,'#a8c8e8')}}
 recessUpdate(dt,P);ballUpdate(dt)}
/* ---------------- recess ---------------- */
function bell(){const at=nbPlaces(RUN.M).school;if(!at||Math.hypot(at[0]-C.x,at[1]-C.y)>1400)return;for(let k=0;k<6;k++)setTimeout(()=>snd(1568,.09,0,'square',.025),k*110)}
function recessUpdate(dt,P){if(!P.schoolR)return;const wi=RECESS.findIndex(w=>RUN.t>=w[0]&&RUN.t<w[1]),near=nearAnyP(P.school[0],P.school[1],1500);let R0=RUN.recess;
 if(wi>=0&&!R0&&near&&!RUN.recessW[wi]){RUN.recessW[wi]=1;bell();R0=RUN.recess={kids:[],w:wi};const r=P.schoolR;
  for(let k=0;k<9;k++){const p=nbWalkable(RUN.M,lerp(r[0],r[2],R(.15,.85)),lerp(r[1],r[3],R(.15,.85)));const kid=pedSpawnAt('kid',p[0],p[1],{recess:R0,cool:R(0,3)});R0.kids.push(kid)}
  const c=nbWalkable(RUN.M,(r[0]+r[2])/2,(r[1]+r[3])/2);RUN.ball={x:c[0],y:c[1],vx:0,vy:0,z:0,vz:0};if(near&&Math.hypot(P.school[0]-C.x,P.school[1]-C.y)<1500)say('THE SCHOOL BELL: RECESS!',2.5,'#ffd94d')}
 if(R0&&(wi<0||R0.w!==wi)&&!R0.end){R0.end=true;bell();for(const k of R0.kids){k.leaveT=R(3,7);k.state=null;k.cool=99}}
 if(R0&&R0.end&&R0.kids.every(k=>k.gone)){RUN.recess=null;RUN.ball=null}}
/* a kid at recess: plays in the yard, chases the ball; the bell sends them in */
function recessKid(p,dt){const R0=p.recess,P=nbPlaces(RUN.M),r=P.schoolR;if(!R0)return false;
 if(p.leaveT!==undefined){p.leaveT-=dt;walkTo(p,P.school[0],P.school[1],50,dt);if(p.leaveT<=0)p.gone=true;return true}
 const b=RUN.ball;p.wT=(p.wT||0)-dt;
 if(b&&Math.hypot(b.x-p.x,b.y-p.y)<140&&(p.id<.6)){walkTo(p,b.x,b.y,58,dt);if(Math.hypot(b.x-p.x,b.y-p.y)<8&&b.z<4&&!(b.kick>RUN.t)){kickBall(Math.atan2(b.y-p.y,b.x-p.x)+R(-.7,.7),R(120,190));if(Math.random()<.3)pedSay(p,['KICK!','MINE!','RED TEAM!','HOME RUN!'][(Math.random()*4)|0],'#ffd94d')}return true}
 if(!p.wp||p.wT<=0||Math.hypot(p.wp[0]-p.x,p.wp[1]-p.y)<5){p.wT=R(1.5,4);p.wp=nbWalkable(RUN.M,clamp(p.x+R(-80,80),r[0]+20,r[2]-20),clamp(p.y+R(-80,80),r[1]+20,r[3]-20))}
 walkTo(p,p.wp[0],p.wp[1],p.spd*1.3,dt);if(Math.random()<dt*.06)pedSay(p,['TAG!','NOT IT!','FLOOR IS LAVA!','KITTY? WHERE?'][(Math.random()*4)|0]);return true}
/* a kid at recess petted you */
function recessPet(p){if(!p.recess)return;const q=nbQ('POINTS'),s=nbS('POINTS');if(q&&s.given&&q.k==='recess'&&s.prog<q.num){s.prog++;ftxt(C.x,C.y-10,'RECESS '+s.prog+'/'+q.num,'#ff9a3a');
  const n=RUN.npcs&&RUN.npcs.find(n=>n.id==='POINTS'&&!n.hidden);if(n&&Math.hypot(n.x-C.x,n.y-C.y)<400)nbSay(n,s.prog>=q.num?'THREE! *FWEEET* Come tell me!':'Plus '+(s.prog*5)+'!')}}
/* the kickball */
function kickBall(a,sp){const b=RUN.ball;if(!b)return;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;b.vz=R(40,90);b.kick=RUN.t+.4;noise(.05,.15,900,'lowpass')}
function ballUpdate(dt){const b=RUN.ball;if(!b)return;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vz-=240*dt;b.z=Math.max(0,b.z+b.vz*dt);if(b.z<=0&&b.vz<0)b.vz=-b.vz*.4>12?-b.vz*.4:0;
 const f=Math.pow(b.z>0?.9:.35,dt);b.vx*=f;b.vy*=f;const o={x:b.x,y:b.y};mapCollide(RUN.M,o,4);if(o.x!==b.x){b.vx=-b.vx*.6}if(o.y!==b.y){b.vy=-b.vy*.6}b.x=o.x;b.y=o.y;
 const r=nbPlaces(RUN.M).schoolR;if(r){if(b.x<r[0]||b.x>r[2])b.vx=-b.vx;if(b.y<r[1]||b.y>r[3])b.vy=-b.vy;b.x=clamp(b.x,r[0],r[2]);b.y=clamp(b.y,r[1],r[3])}
 /* a cat can bat it too */
 anyP(()=>{if(C.down||C.up)return false;const d=Math.hypot(b.x-C.x,b.y-C.y);if(d<12&&(C.swing>0||C.dashT>0)&&!(b.kick>RUN.t)){kickBall(Math.atan2(C.ay,C.ax),C.dashT>0?230:170);SV.stats.kicks=(SV.stats.kicks||0)+1;if(RUN.recess&&Math.random()<.6){const k=RUN.recess.kids.find(k=>!k.gone);if(k)pedSay(k,'THE CAT KICKED IT!','#ffd94d')}}return false})}

/* ---------------- what Points does ---------------- */
function southAct(n,dt,dc,wander){const a=n.act;
 if(a==='ref'){wander(70,n.B.spd*.7);if(n.cool<=0&&dc<320){n.cool=R(6,10);nbSay(n,RUN.recess&&!RUN.recess.end?['*FWEEET* Plus one, red team!','FOUL! That is a foul!','Kickball is not a contact sport!','Two points! Kickball does not even have two points!'][(Math.random()*4)|0]:'Recess at the bell. Plus five for being early.')}}
 else if(a==='shoot'){if(Math.hypot(n.x-n.at[0],n.y-n.at[1])>4)walkTo(n,n.at[0],n.at[1],n.B.spd,dt);if(n.cool<=0&&dc<300){n.cool=R(7,12);nbSay(n,['Point. BLANK.','Nothing but concrete.','Plus one. Nobody saw it. Still counts.'][(Math.random()*3)|0])}}
 else if(a==='score'){wander(30,n.B.spd*.5);if(n.cool<=0&&dc<300){const v=RUN.vehs.find(v=>Math.hypot(v.x-n.x,v.y-n.y)<120);if(v){n.cool=R(6,10);nbSay(n,['Plus three. Nice merge.','Minus two. No signal.','Plus one.','Minus five. That was a red light.'][(Math.random()*4)|0])}}}}
function southDrawNb(n){if(n.act==='shoot'){const u=(time*.9)%1,fx=n.x+Math.sin(n.yaw)*7,fz=n.y+Math.cos(n.yaw)*7;sprite(fx,6+Math.abs(Math.sin(u*Math.PI*3))*14,fz,3.6,hex('#ff8a30'),1,false)}
 if(n.act==='ref'&&n.talkT>0)sprite(n.x+Math.sin(n.yaw)*4,28,n.y+Math.cos(n.yaw)*4,2,hex('#ff9a3a'),1,true)}
/* friendship, down south */
function southPerks(n,dt,dc,lv){
 if(n.id==='POINTS'&&n.pk<=0&&dc<200){const vs=RUN.vehs.filter(v=>!v.wreck&&v.spd>25&&Math.hypot(v.x-C.x,v.y-C.y)<160);if(vs.length){n.pk=12;nbSay(n,'TIMEOUT! *FWEEEET*');for(const v of vs)v.stopT=2.5}}
 if(n.id==='THORNBACK'&&dc<90){RUN.heatUnseen=(RUN.heatUnseen||0)+dt*3;for(const e of RUN.foes){if(e.dead||FOES[e.kind].boss||e.team)continue;if(Math.hypot(e.x-n.x,e.y-n.y)<160&&!(e.flee>0)){e.flee=3;e.al=false;e.aw=0;e.mad=0}}}}

/* ---------------- drawing ---------------- */
function drawTurtle(n,talk){const dc=Math.hypot(n.x-C.x,n.y-C.y),awake=talk||dc<70,t=time;n.hd=lerp(n.hd||0,awake?1:0,Math.min(1,ADT*3));
 shadow(n.x,n.y,13,.35);mPush();mT(n.x,0,n.y);mRY(n.yaw);draw(MESH.turtle);
 mPush();mT(0,4+(awake?Math.sin(t*1.3)*.4:0),7+n.hd*4);if(talk)mRX(Math.sin(t*6)*.12);draw(MESH.turtleH);mPop();mPop();
 if(!awake){const u=(t*.4)%1;sprite(n.x+4+u*6,16+u*14,n.y,3+u*3,hex('#c8e8b8'),1-u,true)}}
function drawSouth(){if(RUN.inside)return;const M=RUN.M;
 const me=underDeck(C.x,C.y);for(const b of M.bridges||[]){if(!seen(b.x,b.y))continue;const yaw=Math.atan2(b.tx,b.ty),L=b.half*2+14,Wd=b.hw*2+12;
  /* the cat under this one (or the one beside it): see through the deck */
  b.fade=lerp(b.fade||1,me&&Math.hypot(me.x-b.x,me.y-b.y)<400?.3:1,Math.min(1,ADT*6));const dk=(m,o)=>b.fade<.98?drawT(m,Object.assign({a:b.fade},o)):draw(m,o);
  /* the deck, its rails and the shade under it */
  mPush();mT(b.x,DECKZ-2.5,b.y);mRY(yaw);mS(Wd,5,L);dk(MESH.cube,{c:[.62,.62,.6]});mPop();
  for(const s of[-1,1]){mPush();mT(b.x-b.ty*s*(Wd/2-1),DECKZ+2.5,b.y+b.tx*s*(Wd/2-1));mRY(yaw);mS(2,5,L);dk(MESH.cube,{c:[.72,.72,.7]});mPop()}
  for(const s of[-1,1])for(const u of[-1,1]){const px=b.x+b.tx*u*(b.half+2)-b.ty*s*(b.hw-6),pz=b.y+b.ty*u*(b.half+2)+b.tx*s*(b.hw-6);mPush();mT(px,0,pz);mS(7,DECKZ-5,7);draw(MESH.cube,{c:[.55,.55,.53]});mPop();
   /* the painted tag on the pillar: a little paw print */
   if(s<0&&u<0){mPush();mT(px-b.tx*3.6,10,pz-b.ty*3.6);mRY(yaw);mS(5,6,.4);draw(MESH.cube,{c:hex('#ffb040')});mPop()}}
  mPush();mT(b.x,.15,b.y);mRY(yaw);mS(Wd,.2,L);drawT(MESH.cube,{c:[0,0,.05],a:.32,unlit:true});mPop()}
 const bl=RUN.ball;if(bl&&seen(bl.x,bl.y)){shadow(bl.x,bl.y,3);mPush();mT(bl.x,3+bl.z,bl.y);mS(6);draw(MESH.sph,{c:hex('#e84a3a')});mPop()}}
function southMini(mx,my,k){const P=RUN&&RUN.M&&RUN.M.nbP;if(!P||!RUN.recess||RUN.recess.end||!P.school)return;r('#120a18',mx+P.school[0]*k-3,my+P.school[1]*k-3,6,6);r('#ffd94d',mx+P.school[0]*k-2,my+P.school[1]*k-2,4,4)}
function buildSouth(){let b;
 CAST.POINTS=human({top:'#ff8a30',top2:'#ffb060',pant:'#2a2a38',belt:'#1a1a22',skin:'#c89068',head:b=>{b.sph(0,6.6,-.3,5.4,3.4,5.3,8,5,'#1c1410','#2e221a');b.cyl(0,6.4,0,5.6,5.6,1.3,8,'#ffffff','#f0f0f0');b.box(0,6.4,5.3,3,1.3,.5,'#ff8a30');b.box(0,1.2,4.6,1.2,1.2,1.2,'#ff9a3a')}});
 /* Old Thornback: a shell like a boulder, a ridge of thorns down the back, a slow old head */
 b=new MB();b.sph(0,4.6,0,13,6.4,15,10,6,'#4a5a3a','#6a7a4a');b.box(0,1.2,0,22,2.4,26,'#5a5a40','#7a7a58');
 for(let i=0;i<5;i++)b.cyl(0,9+Math.sin(i/4*3.14)*1.6,-9+i*4.4,1.6,0,3,4,'#3a4a2a','#5a6a3a');
 for(const[x,z]of[[-11,8],[11,8],[-11,-8],[11,-8]])b.sph(x,1.4,z,3.4,2,3.8,6,4,'#6a7a50','#8a9a68');b.cyl(0,2,-14,1.8,0,5,4,'#6a7a50');MESH.turtle=b.done();
 b=new MB();b.sph(0,0,0,3.8,3.2,5,7,5,'#6a7a50','#8a9a68');b.box(-2,1,3.4,1,1,.6,'#e8d040');b.box(2,1,3.4,1,1,.6,'#e8d040');b.box(-2,1,3.7,.5,.8,.3,K);b.box(2,1,3.7,.5,.8,.3,K);b.box(0,-1,4.6,3,.5,.4,'#3a4a2a');MESH.turtleH=b.done();
 /* litter on the bank: a can and a plastic bag */
 b=new MB();b.cyl(0,1.2,0,1.4,1.4,4,6,'#c84a4a','#e8e8e8');b.sph(4,1,1,3,1.6,2.6,6,3,'#e8eef4','#ffffff');MESH.litter=b.done()}
function buildSouthDecor(D){
 D('scoreboard',b=>{for(const x of[-8,8])b.box(x,7,0,1.4,14,1.4,'#3a3a40');b.box(0,18,0,20,10,1.6,'#1a2a1a','#2a3a2a');b.box(-5,20.6,1,6,1.6,.4,'#ffffff');b.box(5,20.6,1,6,1.6,.4,'#ffffff');
  b.box(-5,16.4,1,3.4,4,.4,'#ff9a3a');b.box(5,16.4,1,1.4,4,.4,'#ff9a3a');b.box(0,23.6,0,20,1,1.8,'#ff8a30')});
 D('shard',b=>{b.box(0,1,0,8,2,8,'#7a7a70','#9a9a90');b.cyl(0,2,0,2.4,0,9,4,'#ffe27a','#fff6c0');b.cyl(0,2,0,2,2.4,2,4,'#e8c050','#ffe27a')})}
