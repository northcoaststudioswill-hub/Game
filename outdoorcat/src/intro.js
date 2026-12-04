/* =====================================================================
   OUTDOOR CAT — THE INTRO
   A short film made in the engine, in the real town of Fairlook Grove,
   with its own tune. It plays the first time you press a button on the
   title (so the sound can start), and any time from the menu (WATCH THE
   INTRO). Each shot has one or more caption cards: a TAP (any button, or
   the screen) moves on to the next card; HOLD it to skip the whole intro.
     0  NORTH COAST STUDIOS PRESENTS (while the town loads)
     1  DRONE: up off the roof, and there is Fairlook Grove
     2  DRONE: down the main street, over the traffic
     3  the yard: Will, Erin, Louie, and you
     4  the neighbors: Mama and Bean, Marcus and his lazy river, Pip, Ranger
     5  what a cat can do: sniff out scents, snap photos, jump up on a car
     6  a trash can, and the Crow's market
     7  danger: a car that will not stop, the animal control van
     8  and more: storm nights, a job with the raccoon crew, four cats on one screen
     9  DRONE, after dark, over the lit town
     10 home by dark: down into the yard at dusk, the title
   Cameras are placed with a clear line to what they look at, so a house
   or a parked car never sits between the lens and the cat.
   ===================================================================== */
'use strict';
MOODS.intro={div:1,sc:[262,294,330,349,392,440,494,523],pat:[0],wave:'sine',dec:.05,bass:null,vol:.00001};
let INT=null;
const ISHOTS=[
 {d:4,cap:[''],mus:null},
 {d:8.5,cap:['THIS IS FAIRLOOK GROVE.','A REAL TOWN. THE NAMES ARE CHANGED, TO PROTECT THE CATS.'],mus:'calm'},
 {d:6,cap:['THE STREETS ARE BUSY. THE CARS DO NOT STOP FOR CATS.'],mus:'calm'},
 {d:8,cap:['WILL AND ERIN LIVE ON A QUIET STREET, WITH LOUIE: A SHIBA WHO THINKS HE IS A FIGHTER.','AND WITH YOU. THEIR OUTDOOR CAT.'],mus:'calm'},
 {d:13,cap:['MAMA HAS BEEN UP SINCE 4. BEAN HAS NOT SLEPT SINCE SHE WAS BORN.','MARCUS IS BUILDING A LAZY RIVER. IN HIS BACK YARD. BRO.','PIP WANTS A FRIEND. YOU WILL DO.','RANGER KEEPS THE PARKS. HE ALWAYS SHARES HIS BERRIES.'],mus:'bouncy',nb:['MAMA','MARCUS','PIP','RANGER']},
 {d:12,cap:['HOLD SNIFF, AND THE WORLD TURNS TO SCENT.','SNAP PHOTOS FOR YOUR SCRAPBOOK.','JUMP UP ON A CAR. NO DOG CAN REACH YOU UP THERE.'],mus:'bouncy',feat:['sniff','photo','perch']},
 {d:7,cap:['BINS. YARD SALES. BURIED TREASURE.','TRADE IT ALL AT THE CROW\'S MARKET. HE BUYS ANYTHING SHINY.'],mus:'bouncy'},
 {d:7.5,cap:['BUT BE CAREFUL. PEOPLE TALK, CARS ARE FAST,','AND ANIMAL CONTROL HAS A NET.'],mus:'tense'},
 {d:12,cap:['STORM NIGHTS. FALLING BRANCHES. FLOODED STREETS.','JOBS WITH THE RACCOON CREW. YOU KEEP LOOKOUT.','AND UP TO FOUR CATS ON ONE SCREEN.'],mus:'night',feat:['storm','heist','coop']},
 {d:6,cap:['AFTER DARK, THE TOWN LIGHTS UP.'],mus:'night'},
 {d:10,cap:['GO OUT. MAKE FRIENDS. BRING SOMETHING HOME.','AND WHATEVER HAPPENS OUT THERE...'],mus:'finale'}];
/* ---------------- the tune: its own, in sections that follow the shots ---------------- */
const ITUNE={
 calm:{sc:[262,294,330,349,392,440,494,523,587,659],mel:[4,-1,2,-1,4,5,7,-1,5,-1,4,2,0,-1,2,-1,4,-1,2,-1,4,5,7,9,8,-1,7,5,4,-1,-1,-1],bass:[0,5,3,4],w:'triangle',v:.024,hat:0},
 bouncy:{sc:[294,330,370,392,440,494,554,587,659,740],mel:[0,2,4,2,5,4,2,-1,0,2,4,7,5,-1,4,-1,7,5,4,2,4,5,7,-1,9,7,5,4,2,-1,0,-1],bass:[0,3,4,4],w:'square',v:.013,hat:1},
 tense:{sc:[220,247,262,294,330,349,392,440,494,523],mel:[0,-1,0,2,-1,0,5,-1,4,-1,2,-1,0,-1,-1,-1],bass:[0,0,5,4],w:'sawtooth',v:.01,hat:2},
 night:{sc:[196,220,247,262,294,330,370,392,440,494],mel:[4,-1,-1,-1,2,-1,-1,-1,5,-1,-1,4,2,-1,-1,-1],bass:[0,3,5,4],w:'sine',v:.028,hat:0},
 finale:{sc:[262,294,330,349,392,440,494,523,587,659],mel:[7,-1,5,-1,4,-1,5,7,9,-1,7,-1,5,4,2,-1,4,-1,5,-1,7,-1,9,8,7,-1,-1,-1,7,-1,-1,-1],bass:[0,5,3,4],w:'triangle',v:.026,hat:1}};
let itT=null,itI=0,itSec=null;
function introTune(){if(itT)return;itI=0;itT=setInterval(()=>{try{if(!INT||state!=='intro'){clearInterval(itT);itT=null;return}if(typeof ac==='undefined'||!ac||SV.mus===0)return;const S=ISHOTS[INT.shot],k=S&&S.mus;if(!k)return;if(k!==itSec){itSec=k;itI=0}
  const T=ITUNE[k],t=ac.currentTime,i=itI++,m=T.mel[i%T.mel.length];if(m>=0){musNote(T.sc[m],t,T.w,T.v,k==='night'?1.2:.32);if(k==='finale')musNote(T.sc[(m+2)%T.sc.length],t,'sine',T.v*.6,.5)}
  if(i%4===0)musNote(T.sc[T.bass[(i>>2)%T.bass.length]]/2,t,'sine',T.v*1.6,k==='night'?1.4:.9);
  if(T.hat===1&&i%2===1)noise(.03,.03,7000);if(T.hat===2&&i%4===2)noise(.08,.06,300,'lowpass');if(k==='finale'&&i%8===0)noise(.12,.05,200,'lowpass')}catch(e){}},230)}
/* ---------------- a camera with a clear view ----------------
   from (x,z), the first direction (starting from a preferred one) where nothing solid stands between the
   subject and a camera dist away, and the camera itself is not inside anything */
function iView(x,z,dist,pref){const M=CITY;for(let k=0;k<16;k++){const a=pref+(k%2?1:-1)*Math.ceil(k/2)*.39,ex=x+Math.cos(a)*dist,ez=z+Math.sin(a)*dist;
  let ok=!mapBlocked(M,ex,ez,6);for(let f=.15;ok&&f<=1;f+=.15)if(mapBlocked(M,x+(ex-x)*f,z+(ez-z)*f,3))ok=false;if(ok)return[Math.cos(a),Math.sin(a)]}return[Math.cos(pref),Math.sin(pref)]}
/* a clear spot near a point, with room around it for the camera */
function iOpen(x,z){return nbWalkable(CITY,x,z)}
/* ---------------- the cast and the places ---------------- */
function introStart(from){const M=CITY,H=M.home,P=nbPlaces(M),Hs=nbHomes(M);
 const en=nbEdgeNear(H.x,H.y+90),q=en?edgeAt(en.E,clamp(en.s,60,en.E.len-60)):[H.x,H.y+80,1,0];
 const can=M.cont.filter(c=>c.kind==='can').sort((a,b)=>Math.hypot(a.x-H.x,a.y-H.y)-Math.hypot(b.x-H.x,b.y-H.y))[0]||{x:H.x+40,y:H.y+40};
 const dump=(M.dumps&&M.dumps[0])||[P.drive[0],P.drive[1]],W=wwSite(M);
 const door=id=>Hs[id]?{d:Hs[id].door,cx:Hs[id].cx,cy:Hs[id].cy}:null;
 const car=M.cars.slice().sort((a,b)=>Math.hypot(a.x-H.x,a.y-H.y)-Math.hypot(b.x-H.x,b.y-H.y)).find(c=>!mapBlocked(M,c.x+c.w/2,c.y+c.h+30,8))||M.cars[0];
 INT={from:from||'title',t:0,shot:0,st:0,keep:{x:C.x,y:C.y,ax:C.ax,ay:C.ay,up:C.up,z:C.z},street:q,edge:en&&en.E,can,dump:{x:dump[0],y:dump[1]},park:P.parkE||P.creek,river:P.river,ww:W,car,
  nb:{MAMA:door('MAMA'),MARCUS:W?{d:[W.x-WWR-14,W.y-12],cx:W.x,cy:W.y}:door('MARCUS'),PIP:door('PIP'),RANGER:P.parkE?{d:P.parkE,cx:P.parkE[0]+40,cy:P.parkE[1]}:door('RANGER')},ready:false,cars:[],hold:0,views:{}};
 const parkOpen=iOpen(INT.park[0]+60,INT.park[1]+40);INT.parkSpot=parkOpen;
 /* the places it shows: build their part of town while the title card is up */
 const S=[[H.x,H.y,1300],[q[0],q[1],900],[can.x,can.y,500],[INT.dump.x,INT.dump.y,1100],[INT.park[0],INT.park[1],1000],[car.x,car.y,500]];for(const k in INT.nb){const n=INT.nb[k];if(n)S.push([n.d[0],n.d[1],500])}if(LITE)for(const s of S)s[2]=Math.min(s[2],600);
 INT.todoT=CITY.tiles.filter(t=>!t.built&&S.some(s=>Math.abs(t.x-s[0])<s[2]+350&&Math.abs(t.y-s[1])<s[2]+350));INT.todoB=[];const seenB=new Set();for(const s of S)for(const B of bldsNear(CITY,s[0]-s[2],s[0]+s[2],s[1]-s[2],s[1]+s[2]))if(!B.mesh&&!seenB.has(B)){seenB.add(B);INT.todoB.push(B)}
 /* cameras with a clear view, worked out once */
 for(const k in INT.nb){const n=INT.nb[k];if(!n)continue;const[fx,fz]=iFace(n);INT.views[k]=iView(n.d[0],n.d[1],60,Math.atan2(fz,fx))}
 INT.views.can=iView(can.x,can.y,55,Math.atan2(q[1]-can.y,q[0]-can.x));INT.views.park=iView(parkOpen[0],parkOpen[1],55,.6);INT.views.car=iView(car.x+car.w/2,car.y+car.h/2,70,1.57);INT.views.dump=iView(INT.dump.x,INT.dump.y+20,90,1.2);
 /* a few cars to drive about in the street shots */
 const E=NETW.edges.filter(e=>!e.fast&&Math.hypot(e.p[0][0]-H.x,e.p[0][1]-H.y)<1400);for(let k=0;k<12&&E.length;k++){const e=k<3&&INT.edge?INT.edge:E[(Math.random()*E.length)|0];INT.cars.push({e,s:R(0,e.len),sp:R(40,70),dir:Math.random()<.5?1:-1,col:['#c84a3a','#3a6ac0','#e8e8e0','#2a2a30','#58a858','#e8c040'][k%6]})}
 state='intro';CAM.init=false;RN.far=LITE?1500:2600;introTune()}
function introEnd(){const K=INT.keep;Object.assign(C,{x:K.x,y:K.y,ax:K.ax,ay:K.ay,up:K.up,z:K.z});state=INT.from==='menu'?'menu':'title';SV.introSeen=1;svSave();INT=null;CAM.init=false;RN.far=0;itSec=null}
/* a tap: on to the next caption card (or the next shot) */
function introNext(){const S=ISHOTS[INT.shot],n=S.cap.length,k=Math.min(n-1,Math.floor(INT.st/S.d*n));if(k<n-1){INT.st=(k+1)/n*S.d+.01}else{INT.st=0;INT.shot++;if(INT.shot>=ISHOTS.length){introEnd();return}introCue(INT.shot)}snd(660,.03,0,'triangle',.02)}
const IHOLD=.8;
function introUpdate(dt){INT.t+=dt;
 /* hold any button to skip it all; a tap moves on a card */
 const held=!!(IN.a||IN.b||IN.start||INT.touchDown);if(INT.t>.4){if(held)INT.hold+=dt;else{const tap=INT.hold>0&&INT.hold<IHOLD&&INT.shot>0;INT.hold=0;if(tap){introNext();if(!INT)return}}if(INT.hold>=IHOLD){introEnd();return}}
 if(!INT)return;
 /* the title card waits until the town is ready (up to eight seconds) */
 if(INT.shot===0){const t0=performance.now();while(INT.todoT.length&&performance.now()-t0<14)tileBuild(CITY,INT.todoT.shift());while(!INT.todoT.length&&INT.todoB.length&&performance.now()-t0<14)bldMesh(INT.todoB.shift());
  INT.ready=!INT.todoT.length&&!INT.todoB.length;if(!INT.ready&&INT.t<8){INT.st=Math.min(INT.st+dt,ISHOTS[0].d-.05);return}}
 INT.st+=dt;for(const c of INT.cars){c.s+=c.sp*dt*c.dir;if(c.s>c.e.len)c.s-=c.e.len;if(c.s<0)c.s+=c.e.len}
 const S=ISHOTS[INT.shot];if(INT.st>=S.d){INT.st=0;INT.shot++;if(INT.shot>=ISHOTS.length){introEnd();return}introCue(INT.shot)}}
function introCue(i){try{if(i===3)setTimeout(()=>typeof meow==='function'&&meow(),3000);if(i===7)setTimeout(()=>noise(.45,.3,4200,'bandpass'),1600);if(i===8)setTimeout(()=>noise(1.6,.25,110,'lowpass'),900);if(i===10&&typeof ACALL!=='undefined')setTimeout(()=>ACALL.dog(.5),5000)}catch(e){}}
/* on a phone: a tap moves on, a long press skips */
document.addEventListener('touchstart',e=>{if(state==='intro'&&INT){INT.touchDown=true;e.preventDefault()}},{capture:true,passive:false});
document.addEventListener('touchend',e=>{if(state==='intro'&&INT){INT.touchDown=false;e.preventDefault()}},{capture:true,passive:false});
/* ---------------- drawing ---------------- */
const ease=u=>u*u*(3-2*u);
function icam(eye,tgt,fov){CAM.x=tgt[0];CAM.z=tgt[2];CAM.init=true;setCam(eye,tgt,fov||.72)}
function iLight(k){if(k==='night'){setLight([.3,.8,.5],[.25,.28,.45],[.2,.2,.32]);setFog('#0c1020',600,2300)}else if(k==='dusk'){setLight([.6,.5,.3],[.95,.62,.42],[.44,.38,.46]);setFog('#e8a080',700,2300)}else if(k==='sniff'){setLight([.35,.8,.48],[.33,.31,.35],[.24,.2,.32]);setFog('#1a0e2a',500,1600)}else if(k==='storm'){setLight([.3,.8,.5],[.3,.32,.4],[.24,.25,.32]);setFog('#1e2430',400,1400)}else{setLight([.35,.8,.48],[.82,.78,.7],[.48,.48,.54]);setFog('#9cc8ec',800,2400)}}
/* the town around a point, all of it out to Rr: ground, trees, houses, a few cars */
function iTown(x,z,Rr){if(LITE)Rr=Math.min(Rr,600);for(const t of CITY.tiles){if(!t.all&&(Math.abs(t.x-x)>Rr+350||Math.abs(t.y-z)>Rr+350))continue;if(!t.built)tileBuild(CITY,t);if(t.ground)draw(t.ground,{tex:TEXGROUND});if(t.mesh)draw(t.mesh)}
 for(const B of bldsNear(CITY,x-Rr,x+Rr,z-Rr,z+Rr))draw(bldMesh(B));
 for(const c of INT.cars){const q=edgeAt(c.e,c.s);if(Math.abs(q[0]-x)>Rr||Math.abs(q[1]-z)>Rr)continue;const tx=q[2]*c.dir,ty=q[3]*c.dir,o=Math.min(17,c.e.hw*.5);iCar(q[0]-ty*o,q[1]+tx*o,Math.atan2(tx,ty),c.col)}}
function iLit(x,z,Rr,a){for(const B of bldsNear(CITY,x-Rr,x+Rr,z-Rr,z+Rr)){if(!B.win||((B.x*7+B.y*13)|0)%10>6)continue;for(const w of B.win){sprite(w[0],w[1],w[2],9,hex('#ffa040'),.95*a,true);sprite(w[0],w[1],w[2]+2,26,hex('#ffa040'),.35*a,true)}}
 for(const l of CITY.lamps){if(Math.abs(l.x-x)>Rr||Math.abs(l.y-z)>Rr)continue;sprite(l.x,39,l.y+6,24,hex('#ffe9a0'),.7*a,true)}}
function iCar(x,z,yaw,col,kind){mPush();mT(x,0,z);mRY(yaw);if(kind==='van')draw(MESH.van);else{draw(MESH.carB,{c:hex(col||'#3a6ac0')});draw(MESH.carD)}mPop();shadow(x,z,18,.3)}
function iCat(x,z,yaw,o,model){shadow(x,z,5.4);drawBeast(model||myCat(),'introcat'+((o&&o.tag)||''),x,z,yaw,Object.assign({cat:1,happy:true},o||{}))}
function iFace(n){const ax=n.cx-n.d[0],az=n.cy-n.d[1],l=Math.hypot(ax,az)||1;return[-ax/l,-az/l]}
/* look at (x,z) from a clear direction v, dist away, h up */
function iLook(x,z,v,dist,h,ty,fov){icam([x+v[0]*dist,h,z+v[1]*dist],[x,ty||8,z],fov)}
function iFeature(k,v){
 if(k==='sniff'){iLight('sniff');const p=INT.parkSpot,V=INT.views.park;iLook(p[0],p[1],V,58-v*12,26,6);frameBegin();iTown(p[0],p[1],600);iCat(p[0],p[1],Math.atan2(-V[0],-V[1])+.8,{crouch:true,tag:'s'});
  /* a squirrel and its trail in green, something buried in gold */const sx=p[0]+V[1]*30,sz=p[1]-V[0]*30;drawBeast(ANI.squirrel,'intsq',sx,sz,0,{scale:FOES.squirrel.sc});for(let j=0;j<6;j++)sprite(sx-j*6,4,sz+j*4,9,hex('#a8f080'),.55-j*.07,true);
  const gx=p[0]-V[1]*26,gz=p[1]+V[0]*26;for(let j=0;j<4;j++){const w=((time*.5+j/4)%1);sprite(gx,2+w*30,gz,6+w*6,hex('#ffd94d'),.6*(1-w),true)}frameEnd();return}
 if(k==='photo'){iLight('day');const p=INT.parkSpot,V=INT.views.park;iLook(p[0],p[1],V,50,18,8);frameBegin();iTown(p[0],p[1],600);const px=p[0]+V[1]*16+V[0]*6,pz=p[1]-V[0]*16+V[1]*6,dx=p[0]-V[0]*40-V[1]*10,dz=p[1]-V[1]*40+V[0]*10;iCat(px,pz,Math.atan2(dx-px,dz-pz),{tag:'p'});
 drawBeast(ANI.deer,'intdeer',dx,dz,Math.atan2(V[0],V[1])+1.2,{scale:FOES.deer.sc});if(v>.55&&v<.62)INT.flash=1;frameEnd();return}
 if(k==='perch'){iLight('day');const c=INT.car,cx=c.x+c.w/2,cz=c.y+c.h/2,V=INT.views.car;iLook(cx,cz,V,72,30,10);frameBegin();iTown(cx,cz,600);
  mPush();mT(cx,0,cz);mRY(c.w>c.h?1.5708:0);draw(MESH.carB,{c:hex('#3a6ac0')});draw(MESH.carD);mPop();const up=ease(clamp((v-.2)/.25,0,1));iCat(cx+V[0]*(1-up)*22,cz+V[1]*(1-up)*22,Math.atan2(V[0],V[1]),{y:16*up+Math.sin(up*Math.PI)*8,tag:'j',jump:up>0&&up<1?up:-1});
  const gx=cx+V[0]*26+V[1]*10,gz=cz+V[1]*26-V[0]*10;shadow(gx,gz,6);drawCast('LOUIE',gx,gz,Math.atan2(cx-gx,cz-gz),{id:'intdog',c:[.55,.42,.3],happy:false});if(((time*3)|0)%2&&up>.5)INT.woof=1;frameEnd();return}
 if(k==='storm'){iLight('storm');const q=INT.street,tx=q[2],ty=q[3];if(((time*1.3)|0)%4===0&&(time*1.3)%1<.15)setLight([.3,.8,.5],[1.2,1.2,1.3],[.8,.8,.9]);const cx=q[0]+tx*40,cz=q[1]+ty*40;
  iLook(cx,cz,[-ty,tx],80,30,6);frameBegin();iTown(cx,cz,600);for(let j=0;j<6;j++){mPush();mT(cx+tx*(j*24-60)-ty*(j%2?10:-8),.25,cz+ty*(j*24-60)+tx*(j%2?10:-8));mS(14,1,10);drawT(MESH.disc,{c:hex('#5a7a9a'),a:.5,unlit:true});mPop()}
  iCat(cx-ty*14,cz+tx*14,Math.atan2(tx,ty),{tag:'st',ears:true});for(let j=0;j<220;j++){const fx=((j*97.3)%420)-210,fz=((j*61.7)%380)-190,h=(70-((time*260+j*37)%80));sprite(cx+fx+((time*260+j*37)%80)*.4,h,cz+fz,1.2,hex('#c8d8ff'),.55,true,9)}frameEnd();return}
 if(k==='heist'){iLight('night');const d=INT.dump,V=INT.views.dump;iLook(d.x,d.y+20,V,95,34,8);frameBegin();iTown(d.x,d.y,700);prop(PROP.dump,d.x,0,d.y);
  for(let j=0;j<3;j++){const a=j*2.1+time*.3,x=d.x+Math.cos(a)*16,z=d.y+20+Math.sin(a)*7;shadow(x,z,5);drawBeast(ANI.raccoon,'intrac'+j,x,z,Math.atan2(d.x-x,d.y-z),{scale:FOES.raccoon.sc,atk:-1})}
  const lx=d.x+V[0]*20+V[1]*26,lz=d.y+20+V[1]*20-V[0]*26;ringAt(lx,lz,14,'#ffd94d',.6,true);iCat(lx,lz,Math.atan2(d.x-lx,d.y-lz),{tag:'h',crouch:true});
  const gx=d.x-V[1]*70,gz=d.y+20+V[0]*70;shadow(gx,gz,5);drawCast('P3',gx,gz,Math.atan2(d.x-gx,d.y-gz),{id:'intclerk'});sprite(gx+(d.x-gx)*.35,2,gz+(d.y-gz)*.35,40,hex('#fff4c0'),.3,true);iLit(d.x,d.y,700,1);frameEnd();return}
 if(k==='coop'){/* four views, four cats, four corners of town */const H=CITY.home,P=nbPlaces(CITY),spots=[[H.x,H.y+30],INT.parkSpot,P.plaza||[H.x+400,H.y],P.creek||[H.x-300,H.y+300]],W=cv.width,Hh=cv.height,cols=[0,3,5,2];
  spots.forEach((s,j)=>{RN.view=[j%2?W/2|0:0,j<2?Hh/2|0:0,W/2|0,Hh/2|0];const fa=RN.asp;RN.asp=RN.view[2]/RN.view[3];iLight('day');const p=iOpen(s[0],s[1]),V=iView(p[0],p[1],55,j);iLook(p[0],p[1],V,55,26,6);frameBegin();iTown(p[0],p[1],500);
   iCat(p[0],p[1],time*.8+j,{tag:'c'+j,happy:true,nosit:true},catModel(cols[j]%COATS.length,j%COLLARS.length));frameEnd();RN.asp=fa});RN.view=null;return}}
function sceneIntro(dt){const i=INT.shot,S=ISHOTS[i],u=Math.min(1,INT.st/S.d),e=ease(u),M=CITY,H=M.home;ADT=dt;
 if(i===0){setFog('#000000',1,2);setCam([0,10,0],[0,0,-10],.72);frameBegin();frameEnd();return}
 if(S.feat){const n=S.feat.length,k=Math.min(n-1,Math.floor(u*n)),v=u*n-k;return iFeature(S.feat[k],v)}
 if(i===1){/* drone: straight up off the roof, tilting to show the town */iLight('day');const h=95+e*305,back=120+e*440;icam([H.x+back*.35,h,H.y+back],[H.x,0,H.y-e*240],.85);frameBegin();iTown(H.x,H.y-e*200,1150);frameEnd();return}
 if(i===2){/* drone: low along the street, over the cars */iLight('day');const E=INT.edge;if(!E){frameBegin();frameEnd();return}const pos=edgeAt(E,E.len*.15+u*E.len*.7),tx=pos[2],ty=pos[3];
  icam([pos[0]-tx*120-ty*40,90-e*30,pos[1]-ty*120+tx*40],[pos[0]+tx*60,0,pos[1]+ty*60],.8);frameBegin();iTown(pos[0],pos[1],900);frameEnd();return}
 if(i===3){setLight([.35,.85,.45],[.86,.82,.72],[.52,.54,.58]);setFog('#9cc8ec',380,900);const cx=160,cz=124;CAM.x=cx;CAM.z=cz;setCam([cx-60+e*20,30-e*8,cz+95-e*35],[cx-4,9,cz-8],.72);
  const kc={x:C.x,y:C.y};C.x=cx;C.y=cz;frameBegin();drawYard();drawFolks();iCat(cx,cz,Math.PI,{});frameEnd();C.x=kc.x;C.y=kc.y;return}
 if(i===4){iLight('day');const L=S.nb,k=Math.min(L.length-1,Math.floor(u*L.length)),v=u*L.length-k,id=L[k],n=INT.nb[id];INT.who=id;if(!n){frameBegin();frameEnd();return}
  const V=INT.views[id]||iFace(n),d=n.d,side=(1-v)*.25,vx=V[0]*Math.cos(side)-V[1]*Math.sin(side),vz=V[0]*Math.sin(side)+V[1]*Math.cos(side),yaw=Math.atan2(V[0],V[1]);
  icam([d[0]+vx*60,24,d[1]+vz*60],[d[0],13,d[1]],.72);frameBegin();iTown(d[0],d[1],700);shadow(d[0],d[1],6);
  drawCast(id,d[0],d[1],yaw,{id:'int'+id,talk:v>.25&&v<.85,happy:true,scale:id==='PIP'?.74:1,npc:id==='RANGER'?'RANGER':null});
  if(id==='MAMA')prop(MESH.stroller,d[0]+Math.sin(yaw+1.2)*12,0,d[1]+Math.cos(yaw+1.2)*12,yaw);
  if(id==='MARCUS'&&INT.ww){const W=INT.ww;for(let j=0;j<28;j++){const a=j/28*6.283;mPush();mT(W.x+Math.cos(a)*WWR,.2,W.y+Math.sin(a)*WWR);mRY(-a);mS(WWW,.3,7.2);draw(MESH.cube,{c:hex('#3a8ac8')});mPop()}for(let j=0;j<3;j++){const a=time*.42+j*2.1;prop(MESH.floatie,W.x+Math.cos(a)*WWR,1,W.y+Math.sin(a)*WWR,-a)}}
  if(id==='PIP'){const kx=d[0]-V[0]*30+V[1]*20,kz=d[1]-V[1]*30-V[0]*20;mPush();mT(kx,46+Math.sin(time*2)*4,kz);mRZ(.6+Math.sin(time*1.5)*.2);mS(8,10,1);draw(MESH.cube,{c:hex('#e84a3a')});mPop()}
  if(id==='RANGER')for(let j=0;j<3;j++)sprite(d[0]+V[0]*7+Math.cos(yaw)*6+j*1.5,13,d[1]+V[1]*7-Math.sin(yaw)*6,2.2,hex('#9a3ac0'),1,true);frameEnd();return}
 if(i===6){iLight('day');const c=INT.can,V=INT.views.can;{const P=[V[1],-V[0]];icam([c.x+V[0]*(82-e*18)-P[0]*14,30-e*4,c.y+V[1]*(82-e*18)-P[1]*14],[c.x+P[0]*7,9,c.y+P[1]*7],.8)}frameBegin();iTown(c.x,c.y,600);prop(PROP.can,c.x+(u>.15&&u<.3?Math.sin(time*40)*.6:0),0,c.y);
  if(u<.3)prop(PROP.canLid,c.x,11,c.y);else{mPush();mT(c.x+8,.6,c.y+4);mRZ(.2);draw(PROP.canLid);mPop()}iCat(c.x+V[0]*6+V[1]*16,c.y+V[1]*6-V[0]*16,Math.atan2(-V[1],V[0]),{});
  if(u>.3){['#ffd94d','#c8ccd4','#e86a30','#58c8f8'].forEach((col,j)=>{const w=clamp((u-.3-j*.06)*4,0,1);sprite(c.x+(j-1.5)*5,12+w*18,c.y,5,hex(col),w>0?1:0,true)})}
  if(u>.55){const w=clamp((u-.55)/.3,0,1);mPush();mT(c.x-V[1]*30*(1-w)-V[0]*4,40-w*28,c.y+V[0]*30*(1-w)-V[1]*4);mRY(Math.atan2(-V[0],-V[1]));draw(MESH.crow);mPop()}frameEnd();return}
 if(i===7){iLight('day');const q=INT.street,tx=q[2],ty=q[3],cx=q[0],cz=q[1],first=u<.55,w=first?u/.55:(u-.55)/.45;
  if(first){icam([cx-ty*95+tx*25,26,cz+tx*95+ty*25],[cx+tx*20,6,cz+ty*20],.75);frameBegin();iTown(cx,cz,700);const cd=(1-w)*260-40;iCar(cx+tx*cd,cz+ty*cd,Math.atan2(-tx,-ty),'#e8e8e0');
   iCat(cx-ty*(w>.7?14:4),cz+tx*(w>.7?14:4),Math.atan2(-ty,tx),{dash:w>.6,ears:true});if(w>.65&&w<.8)iMsgSet('SCREEECH');frameEnd()}
  else{const vx=cx+tx*(w*160-80),vz=cz+ty*(w*160-80);icam([vx-ty*80,32,vz+tx*80],[vx,8,vz],.72);frameBegin();iTown(vx,vz,700);iCar(vx,vz,Math.atan2(tx,ty),null,'van');if(((time*3)|0)%2)sprite(vx+tx*6,20,vz+ty*6,8,hex('#ffa020'),.9,true);frameEnd()}return}
 if(i===9){/* drone over the lit town at night */setLight([.3,.8,.5],[.38,.4,.62],[.3,.3,.46]);setFog('#141a34',700,2400);const d=INT.dump;icam([d.x+120+e*200,80+e*280,d.y+150+e*350],[d.x,0,d.y-e*200],.85);frameBegin();iTown(d.x,d.y-e*150,1150);iLit(d.x,d.y-e*150,1150,1);frameEnd();return}
 if(i===10){/* home by dark: down from the sky into the yard */const dusk=u<.55;setLight([.6,.5,.3],dusk?[.95,.62,.42]:[.4,.38,.55],dusk?[.44,.38,.46]:[.22,.22,.34]);setFog(dusk?'#e8a080':'#141428',380,1000);
  const gx=HOMEPT.gate.x,gy=HOMEPT.gate.y,w=ease(Math.min(1,u/.55));CAM.x=gx;CAM.z=gy;setCam([gx+30-w*10,260-w*230,gy+260-w*180],[gx-10,6,gy-50],.72);
  const kc={x:C.x,y:C.y};C.x=gx;C.y=gy-40;frameBegin();drawYard();drawFolks();iCat(gx,gy-10-Math.min(1,u*1.5)*80,Math.PI,{});sprite(160,30,40,40,hex('#ffd080'),.4,true);frameEnd();C.x=kc.x;C.y=kc.y}}
let iMsg=null;const iMsgSet=s=>{iMsg={s,t:.6}};
function hudIntro(){const i=INT.shot,S=ISHOTS[i],u=INT.st/S.d,bar=VH*.12;
 if(i===0){r('#000000',0,0,VW,VH);const a=clamp(Math.min(INT.st/.8,(S.d-INT.st)/.8),0,1);hx.globalAlpha=a;ctext('NORTH COAST STUDIOS',VH/2-14,3,'#ffd94d',null);ctext('PRESENTS',VH/2+10,1,'#c8c8d8',null);hx.globalAlpha=1;
  if(!INT.ready&&INT.t>3)ctext('...',VH/2+40,1,'#5a5a6a',null);iSkipHint();return}
 r('#000000',0,0,VW,bar);r('#000000',0,VH-bar,VW,bar);
 const f=Math.max(0,1-INT.st/.5,i===ISHOTS.length-1?0:1-(S.d-INT.st)/.4);if(f>0){hx.globalAlpha=f;r('#000000',0,0,VW,VH);hx.globalAlpha=1}
 /* the caption: the shot's cards one after another, each typed out */
 const L=S.cap,n=L.length,k=Math.min(n-1,Math.floor(u*n)),sub=u*n-k,line=L[k]||'',typed=line.slice(0,Math.floor(Math.min(1,sub/.4)*line.length));
 wrapPx(typed,VW-60,2).slice(0,2).forEach((l,j)=>ctext(l,VH-bar+6+j*16,2,'#ffffff','#000000'));
 if(i===4&&INT.who&&NBS[INT.who]){const B=NBS[INT.who],v=(u*S.nb.length)%1;hx.globalAlpha=clamp(Math.min(v/.12,(1-v)/.12),0,1);text(B.n,24,bar+12,4,B.c,'#120a18');text(B.tag,26,bar+44,1,'#ffffff','#120a18');hx.globalAlpha=1}
 if(i===1&&u>.25&&u<.95){hx.globalAlpha=clamp(Math.min((u-.25)/.15,(.95-u)/.15),0,1);text('FAIRLOOK GROVE',24,bar+12,4,'#ffd94d','#120a18');hx.globalAlpha=1}
 /* the feature cards: a little of each one's HUD */
 if(S.feat){const fk=S.feat[k];if(fk==='sniff')text('SNIFFING',VW/2,VH-bar-22,1,'#c8a8f8','#120a18','center');
  if(fk==='photo'){const m=26,w=VW,h=VH;hx.globalAlpha=.85;for(const[x,y,dx,dy]of[[m,bar+8,1,1],[w-m,bar+8,-1,1],[m,h-bar-8,1,-1],[w-m,h-bar-8,-1,-1]]){r('#ffffff',x,y,dx*18,dy*2);r('#ffffff',x,y,dx*2,dy*18)}hx.globalAlpha=1;ctext('NEW: DEER',VH-bar-26,2,'#40a0ff','#120a18');
   if(INT.flash>0){hx.globalAlpha=INT.flash;r('#ffffff',0,0,VW,VH);hx.globalAlpha=1;INT.flash-=.08}}
  if(fk==='perch'&&INT.woof){INT.woof=0;ctext('WOOF',VH/2+10,2,'#ffffff','#120a18')}
  if(fk==='coop'){r('#000000',VW/2-1,bar,2,VH-bar*2);r('#000000',0,VH/2-1,VW,2);['MOCHI','PEPPER','NOODLE','MAX'].forEach((nm,j)=>text(nm,(j%2?VW/2:0)+8,(j<2?bar:VH/2)+6,1,['#ffd94d','#58c8f8','#f070a8','#a8f080'][j],'#120a18'))}}
 if(iMsg&&(iMsg.t-=1/60)>0)ctext(iMsg.s,VH/2-30,3,'#ffffff','#120a18');
 if(i===ISHOTS.length-1&&u>.55){const a=clamp((u-.55)/.2,0,1);hx.globalAlpha=a;logoText('OUTDOOR CAT',VW/2,VH*.26,40);ctext('HOME BY DARK',VH*.26+48,2,'#ffffff','#120a18');hx.globalAlpha=1}
 iSkipHint()}
function iSkipHint(){if(INT.t<.6)return;const h=clamp(INT.hold/IHOLD,0,1),x=VW-14,y=10;text(touchSeen?'TAP: NEXT · HOLD: SKIP':'TAP: NEXT · HOLD: SKIP',x-14,y-4,1,'#8d94a8',null,'right');
 if(h>0){hx.strokeStyle='#ffd94d';hx.lineWidth=2;hx.beginPath();hx.arc(x,y,6,-Math.PI/2,-Math.PI/2+h*6.283);hx.stroke()}}
/* hooks: the first time you press a button on the title (so the sound can start); from the menu any time */
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='intro'&&INT){time+=dt;IN=readIn();introUpdate(dt);return}const was=state;gu(dt);if(was==='title'&&state==='menu'&&!SV.introSeen&&!navigator.webdriver)introStart('menu')}})();
(()=>{const ds=drawScene;drawScene=function(dt){if(state==='intro'&&INT){return sceneIntro(dt)}return ds(dt)}})();
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='intro'&&INT){hx.setTransform(hudS,0,0,hudS,0,0);hudIntro()}}})();
(()=>{const mi=menuItems;menuItems=function(){MENUN.intro='WATCH THE INTRO';const L=mi();L.splice(L.length-1,0,'intro');return L}})();
(()=>{const mu=menuUpdate;menuUpdate=function(){const L=menuItems();if(pressed('a')&&L[menuSel]==='intro'){introStart('menu');return}mu()}})();
(()=>{const mm=musMoodNow;musMoodNow=function(){return state==='intro'?'intro':mm()}})();
