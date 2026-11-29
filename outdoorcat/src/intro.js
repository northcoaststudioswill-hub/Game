/* =====================================================================
   OUTDOOR CAT — THE INTRO
   A short film made in the engine, in the real town, with its own tune.
   It plays the first time you press a button on the title (so the sound
   can start), and any time from the menu (WATCH THE INTRO). Any button
   skips it.
     0  NORTH COAST STUDIOS PRESENTS (while the town loads)
     1  DRONE: up off the roof, and there is Fairlook Grove
     2  DRONE: down the main street, over the traffic
     3  the yard: Will, Erin, Louie, and you
     4  the Elder's porch: Lantern, the cat before you
     5  the neighbors: Mama and Bean, Marcus and his lazy river, Pip, Ranger
     6  DRONE: round the park and the creek (a turtle is asleep down there)
     7  a trash can, and what is in it; the Crow buys anything shiny
     8  danger: a car that will not stop, the animal control van
     9  DRONE, after dark: the raccoon crew, the lit windows
     10 home by dark: down into the yard at dusk, the title
   ===================================================================== */
'use strict';
MOODS.intro={div:1,sc:[262,294,330,349,392,440,494,523],pat:[0],wave:'sine',dec:.05,bass:null,vol:.00001};
let INT=null;
const ISHOTS=[
 {d:4,cap:[''],mus:null},
 {d:8.5,cap:['THIS IS FAIRLOOK GROVE.','A REAL TOWN. THE NAMES ARE CHANGED, TO PROTECT THE CATS.'],mus:'calm'},
 {d:6.5,cap:['THE STREETS ARE BUSY. THE CARS DO NOT STOP FOR CATS.'],mus:'calm'},
 {d:8,cap:['WILL AND ERIN LIVE ON A QUIET STREET, WITH LOUIE: A SHIBA WHO THINKS HE IS A FIGHTER.','AND WITH YOU. THEIR OUTDOOR CAT.'],mus:'calm'},
 {d:7.5,cap:['BEFORE YOU, A CAT NAMED LANTERN KEPT THIS STREET.','THE ELDER STILL LEAVES A BOWL OUT FOR HER.'],mus:'calm'},
 {d:13,cap:['MAMA HAS BEEN UP SINCE 4. BEAN HAS NOT SLEPT SINCE SHE WAS BORN.','MARCUS IS BUILDING A LAZY RIVER. IN HIS BACK YARD. BRO.','PIP WANTS A FRIEND. YOU WILL DO.','RANGER KEEPS THE PARKS. HE ALWAYS SHARES HIS BERRIES.'],mus:'bouncy',nb:['MAMA','MARCUS','PIP','RANGER']},
 {d:7,cap:['THERE ARE PARKS, AND A CREEK, AND A TURTLE WHO HAS BEEN ASLEEP FOR FIFTY WINTERS.'],mus:'bouncy'},
 {d:6.5,cap:['BINS. YARD SALES. BURIED TREASURE.','THE CROW BUYS ANYTHING SHINY.'],mus:'bouncy'},
 {d:7.5,cap:['BUT BE CAREFUL. PEOPLE TALK, CARS ARE FAST,','AND ANIMAL CONTROL HAS A NET.'],mus:'tense'},
 {d:8,cap:['AFTER DARK, THE RACCOONS RUN THE TOWN.','THEY ARE ALWAYS LOOKING FOR A CAT ON LOOKOUT.'],mus:'night'},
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
/* ---------------- the cast and the places ---------------- */
function introStart(from){const M=CITY,H=M.home,P=nbPlaces(M),Hs=nbHomes(M);
 const en=nbEdgeNear(H.x,H.y+90),q=en?edgeAt(en.E,clamp(en.s,60,en.E.len-60)):[H.x,H.y+80,1,0];
 const can=M.cont.filter(c=>c.kind==='can').sort((a,b)=>Math.hypot(a.x-H.x,a.y-H.y)-Math.hypot(b.x-H.x,b.y-H.y))[0]||{x:H.x+40,y:H.y+40};
 const dump=(M.dumps&&M.dumps[0])||[P.drive[0],P.drive[1]],W=wwSite(M);
 const door=id=>Hs[id]?{d:Hs[id].door,cx:Hs[id].cx,cy:Hs[id].cy}:null;
 INT={from:from||'title',t:0,shot:0,st:0,keep:{x:C.x,y:C.y,ax:C.ax,ay:C.ay,up:C.up,z:C.z},street:q,edge:en&&en.E,can,dump:{x:dump[0],y:dump[1]},park:P.parkE||P.creek,river:P.river,ww:W,
  elder:door('ELDER'),nb:{MAMA:door('MAMA'),MARCUS:W?{d:[W.x-WWR-14,W.y-12],cx:W.x,cy:W.y}:door('MARCUS'),PIP:door('PIP'),RANGER:P.parkE?{d:P.parkE,cx:P.parkE[0]+40,cy:P.parkE[1]}:door('RANGER')},ready:false,cars:[]};
 /* the places it shows: build their part of town while the title card is up */
 const S=[[H.x,H.y,1300],[q[0],q[1],900],[can.x,can.y,500],[INT.dump.x,INT.dump.y,1100],[INT.park[0],INT.park[1],1000]];for(const k in INT.nb){const n=INT.nb[k];if(n)S.push([n.d[0],n.d[1],500])}if(INT.elder)S.push([INT.elder.d[0],INT.elder.d[1],500]);
 INT.todoT=CITY.tiles.filter(t=>!t.built&&S.some(s=>Math.abs(t.x-s[0])<s[2]+350&&Math.abs(t.y-s[1])<s[2]+350));INT.todoB=[];const seenB=new Set();for(const s of S)for(const B of bldsNear(CITY,s[0]-s[2],s[0]+s[2],s[1]-s[2],s[1]+s[2]))if(!B.mesh&&!seenB.has(B)){seenB.add(B);INT.todoB.push(B)}
 /* a few cars to drive about in the street shots */
 const E=NETW.edges.filter(e=>!e.fast&&Math.hypot(e.p[0][0]-H.x,e.p[0][1]-H.y)<1400);for(let k=0;k<12&&E.length;k++){const e=k<3&&INT.edge?INT.edge:E[(Math.random()*E.length)|0];INT.cars.push({e,s:R(0,e.len),sp:R(40,70),dir:Math.random()<.5?1:-1,col:['#c84a3a','#3a6ac0','#e8e8e0','#2a2a30','#58a858','#e8c040'][k%6]})}
 state='intro';CAM.init=false;RN.far=2600;introTune()}
function introEnd(){const K=INT.keep;Object.assign(C,{x:K.x,y:K.y,ax:K.ax,ay:K.ay,up:K.up,z:K.z});state=INT.from==='menu'?'menu':'title';SV.introSeen=1;svSave();INT=null;CAM.init=false;RN.far=0;itSec=null}
function introUpdate(dt){INT.t+=dt;
 if(INT.t>.6&&(pressed('a')||pressed('b')||pressed('start'))){introEnd();return}
 /* the title card waits until the town is ready (up to eight seconds) */
 if(INT.shot===0){const t0=performance.now();while(INT.todoT.length&&performance.now()-t0<14)tileBuild(CITY,INT.todoT.shift());while(!INT.todoT.length&&INT.todoB.length&&performance.now()-t0<14)bldMesh(INT.todoB.shift());
  INT.ready=!INT.todoT.length&&!INT.todoB.length;if(!INT.ready&&INT.t<8){INT.st=Math.min(INT.st+dt,ISHOTS[0].d-.05);return}}
 INT.st+=dt;for(const c of INT.cars){c.s+=c.sp*dt*c.dir;if(c.s>c.e.len)c.s-=c.e.len;if(c.s<0)c.s+=c.e.len}
 const S=ISHOTS[INT.shot];if(INT.st>=S.d){INT.st=0;INT.shot++;if(INT.shot>=ISHOTS.length){introEnd();return}introCue(INT.shot)}}
function introCue(i){try{if(i===3)setTimeout(()=>typeof meow==='function'&&meow(),3000);if(i===8)setTimeout(()=>noise(.45,.3,4200,'bandpass'),1600);if(i===9&&typeof ACALL!=='undefined')setTimeout(()=>ACALL.raccoon(.8),1800);if(i===10&&typeof ACALL!=='undefined')setTimeout(()=>ACALL.dog(.5),5000)}catch(e){}}
/* ---------------- drawing ---------------- */
const ease=u=>u*u*(3-2*u);
function icam(eye,tgt,fov){CAM.x=tgt[0];CAM.z=tgt[2];CAM.init=true;setCam(eye,tgt,fov||.72)}
function iLight(k){if(k==='night'){setLight([.3,.8,.5],[.25,.28,.45],[.2,.2,.32]);setFog('#0c1020',600,2300)}else if(k==='dusk'){setLight([.6,.5,.3],[.95,.62,.42],[.44,.38,.46]);setFog('#e8a080',700,2300)}else{setLight([.35,.8,.48],[.82,.78,.7],[.48,.48,.54]);setFog('#9cc8ec',800,2400)}}
/* the town around a point, all of it out to Rr: ground, trees, houses, a few cars */
function iTown(x,z,Rr){for(const t of CITY.tiles){if(!t.all&&(Math.abs(t.x-x)>Rr+350||Math.abs(t.y-z)>Rr+350))continue;if(!t.built)tileBuild(CITY,t);if(t.ground)draw(t.ground,{tex:TEXGROUND});if(t.mesh)draw(t.mesh)}
 for(const B of bldsNear(CITY,x-Rr,x+Rr,z-Rr,z+Rr))draw(bldMesh(B));
 for(const c of INT.cars){const q=edgeAt(c.e,c.s);if(Math.abs(q[0]-x)>Rr||Math.abs(q[1]-z)>Rr)continue;const tx=q[2]*c.dir,ty=q[3]*c.dir,o=Math.min(17,c.e.hw*.5);iCar(q[0]-ty*o,q[1]+tx*o,Math.atan2(tx,ty),c.col)}}
function iLit(x,z,Rr,a){for(const B of bldsNear(CITY,x-Rr,x+Rr,z-Rr,z+Rr)){if(!B.win||((B.x*7+B.y*13)|0)%10>6)continue;for(const w of B.win){sprite(w[0],w[1],w[2],9,hex('#ffa040'),.95*a,true);sprite(w[0],w[1],w[2]+2,26,hex('#ffa040'),.35*a,true)}}
 for(const l of CITY.lamps){if(Math.abs(l.x-x)>Rr||Math.abs(l.y-z)>Rr)continue;sprite(l.x,39,l.y+6,24,hex('#ffe9a0'),.7*a,true)}}
function iCar(x,z,yaw,col,kind){mPush();mT(x,0,z);mRY(yaw);if(kind==='van')draw(MESH.van);else{draw(MESH.carB,{c:hex(col||'#3a6ac0')});draw(MESH.carD)}mPop();shadow(x,z,18,.3)}
function iCat(x,z,yaw,o){shadow(x,z,5.4);drawBeast(myCat(),'introcat',x,z,yaw,Object.assign({cat:1,happy:true},o||{}))}
function iFace(n){const ax=n.cx-n.d[0],az=n.cy-n.d[1],l=Math.hypot(ax,az)||1;return[-ax/l,-az/l]}
function sceneIntro(dt){const i=INT.shot,u=Math.min(1,INT.st/ISHOTS[i].d),e=ease(u),M=CITY,H=M.home;ADT=dt;
 if(i===0){setFog('#000000',1,2);setCam([0,10,0],[0,0,-10],.72);frameBegin();frameEnd();return}
 if(i===1){/* drone: straight up off the roof, tilting to show the town */iLight('day');const h=40+e*360,back=40+e*520;icam([H.x+back*.35,h,H.y+back],[H.x,0,H.y-e*240],.85);frameBegin();iTown(H.x,H.y-e*200,1150);frameEnd();return}
 if(i===2){/* drone: low along the street, over the cars */iLight('day');const E=INT.edge;if(!E){frameBegin();frameEnd();return}const pos=edgeAt(E,E.len*.15+u*E.len*.7),tx=pos[2],ty=pos[3];
  icam([pos[0]-tx*120-ty*40,90-e*30,pos[1]-ty*120+tx*40],[pos[0]+tx*60,0,pos[1]+ty*60],.8);frameBegin();iTown(pos[0],pos[1],900);frameEnd();return}
 if(i===3){setLight([.35,.85,.45],[.86,.82,.72],[.52,.54,.58]);setFog('#9cc8ec',380,900);const cx=160,cz=124;CAM.x=cx;CAM.z=cz;setCam([cx-60+e*20,30-e*8,cz+95-e*35],[cx-4,9,cz-8],.72);
  const kc={x:C.x,y:C.y};C.x=cx;C.y=cz;frameBegin();drawYard();drawFolks();iCat(cx,cz,Math.PI,{});frameEnd();C.x=kc.x;C.y=kc.y;return}
 if(i===4){iLight('dusk');const n=INT.elder;if(!n){frameBegin();frameEnd();return}const[fx,fz]=iFace(n),d=n.d,ex=d[0]+fx*75+fz*(20-e*12),ez=d[1]+fz*75-fx*(20-e*12),yaw=Math.atan2(fx,fz);
  icam([ex,32-e*4,ez],[d[0],10,d[1]],.72);frameBegin();iTown(d[0],d[1],700);const rx=d[0]+Math.cos(yaw)*12,rz=d[1]-Math.sin(yaw)*12;prop(MESH.rocker,rx,0,rz,yaw+Math.sin(time*1.4)*.04);
  shadow(d[0],d[1],5);drawCast('ELDER',d[0],d[1],yaw,{id:'intEl',talk:u>.5});prop(PROP.bowl,d[0]+fx*14,0,d[1]+fz*14);iCat(d[0]+fx*18-fz*16,d[1]+fz*18+fx*16,yaw+Math.PI+.6,{});
  /* Lantern: a warm glow where she used to sit */sprite(d[0]+fx*14,6,d[1]+fz*14,18,hex('#ffd080'),.25+.1*Math.sin(time*2),true);frameEnd();return}
 if(i===5){iLight('day');const L=ISHOTS[5].nb,k=Math.min(L.length-1,Math.floor(u*L.length)),v=u*L.length-k,id=L[k],n=INT.nb[id];INT.who=id;if(!n){frameBegin();frameEnd();return}
  const[fx,fz]=iFace(n),d=n.d,ex=d[0]+fx*60-fz*20*(1-v),ez=d[1]+fz*60+fx*20*(1-v),yaw=Math.atan2(fx,fz);icam([ex,24,ez],[d[0],13,d[1]],.72);frameBegin();iTown(d[0],d[1],700);shadow(d[0],d[1],6);
  drawCast(id,d[0],d[1],yaw,{id:'int'+id,talk:v>.25&&v<.85,happy:true,scale:id==='PIP'?.74:1,npc:id==='RANGER'?'RANGER':null});
  if(id==='MAMA')prop(MESH.stroller,d[0]+Math.sin(yaw+1.2)*12,0,d[1]+Math.cos(yaw+1.2)*12,yaw);
  if(id==='MARCUS'&&INT.ww){const W=INT.ww;for(let j=0;j<28;j++){const a=j/28*6.283;mPush();mT(W.x+Math.cos(a)*WWR,.2,W.y+Math.sin(a)*WWR);mRY(-a);mS(WWW,.3,7.2);draw(MESH.cube,{c:hex('#3a8ac8')});mPop()}for(let j=0;j<3;j++){const a=time*.42+j*2.1;prop(MESH.floatie,W.x+Math.cos(a)*WWR,1,W.y+Math.sin(a)*WWR,-a)}}
  if(id==='PIP'){const kx=d[0]-fx*30+fz*20,kz=d[1]-fz*30-fx*20;mPush();mT(kx,46+Math.sin(time*2)*4,kz);mRZ(.6+Math.sin(time*1.5)*.2);mS(8,10,1);draw(MESH.cube,{c:hex('#e84a3a')});mPop()}
  if(id==='RANGER')for(let j=0;j<3;j++)sprite(d[0]+fx*7+Math.cos(yaw)*6+j*1.5,13,d[1]+fz*7-Math.sin(yaw)*6,2.2,hex('#9a3ac0'),1,true);frameEnd();return}
 if(i===6){/* drone: round the park and the creek */iLight('day');const p=INT.park,a=u*1.6+.4,rr=340-e*60;icam([p[0]+Math.cos(a)*rr,200-e*40,p[1]+Math.sin(a)*rr],[p[0],0,p[1]],.8);frameBegin();iTown(p[0],p[1],1000);
  if(INT.river&&Math.hypot(INT.river[0]-p[0],INT.river[1]-p[1])<900)prop(MESH.turtle,INT.river[0],0,INT.river[1],0);frameEnd();return}
 if(i===7){iLight('day');const c=INT.can;icam([c.x+50-e*20,22,c.y+50-e*20],[c.x,8,c.y],.7);frameBegin();iTown(c.x,c.y,600);prop(PROP.can,c.x+(u>.3&&u<.5?Math.sin(time*40)*.6:0),0,c.y);
  if(u<.5)prop(PROP.canLid,c.x,11,c.y);else{mPush();mT(c.x+8,.6,c.y+4);mRZ(.2);draw(PROP.canLid);mPop()}iCat(c.x-10,c.y+6,1.2,{});
  if(u>.5){['#ffd94d','#c8ccd4','#e86a30','#58c8f8'].forEach((col,j)=>{const w=clamp((u-.5-j*.08)*4,0,1);sprite(c.x+(j-1.5)*5,12+w*18,c.y,5,hex(col),w>0?1:0,true)})}
  if(u>.7){/* the Crow comes down for the shiny one */const w=clamp((u-.7)/.3,0,1);mPush();mT(c.x+30-w*18,40-w*26,c.y-10+w*8);mRY(-1);draw(MESH.crow);mPop()}frameEnd();return}
 if(i===8){iLight('day');const q=INT.street,tx=q[2],ty=q[3],cx=q[0],cz=q[1],first=u<.55,w=first?u/.55:(u-.55)/.45;
  if(first){icam([cx-ty*95+tx*25,26,cz+tx*95+ty*25],[cx+tx*20,6,cz+ty*20],.75);frameBegin();iTown(cx,cz,700);const cd=(1-w)*260-40;iCar(cx+tx*cd,cz+ty*cd,Math.atan2(-tx,-ty),'#e8e8e0');
   iCat(cx-ty*(w>.7?14:4),cz+tx*(w>.7?14:4),Math.atan2(-ty,tx),{dash:w>.6,ears:true});if(w>.65&&w<.8)iMsgSet('SCREEECH');frameEnd()}
  else{const vx=cx+tx*(w*160-80),vz=cz+ty*(w*160-80);icam([vx-ty*80,32,vz+tx*80],[vx,8,vz],.72);frameBegin();iTown(vx,vz,700);iCar(vx,vz,Math.atan2(tx,ty),null,'van');if(((time*3)|0)%2)sprite(vx+tx*6,20,vz+ty*6,8,hex('#ffa020'),.9,true);frameEnd()}return}
 if(i===9){/* night: the crew at the dumpster, then the drone lifts over the lit town */iLight('night');const d=INT.dump;
  if(u<.55){const w=ease(u/.55);icam([d.x+95-w*25,34,d.y+105-w*30],[d.x,8,d.y+10],.72);frameBegin();iTown(d.x,d.y,700);prop(PROP.dump,d.x,0,d.y);
   for(let k=0;k<3;k++){const a=k*2.1+time*.3,x=d.x+Math.cos(a)*18,z=d.y+20+Math.sin(a)*8;shadow(x,z,5);drawBeast(ANI.raccoon,'intrac'+k,x,z,Math.atan2(d.x-x,d.y-z),{scale:FOES.raccoon.sc,atk:-1})}iLit(d.x,d.y,700,1);frameEnd()}
  else{const w=ease((u-.55)/.45);icam([d.x+120+w*200,60+w*300,d.y+150+w*350],[d.x,0,d.y-w*200],.85);frameBegin();iTown(d.x,d.y-w*150,1150);iLit(d.x,d.y-w*150,1150,1);frameEnd()}return}
 if(i===10){/* home by dark: down from the sky into the yard */const dusk=u<.55;setLight([.6,.5,.3],dusk?[.95,.62,.42]:[.4,.38,.55],dusk?[.44,.38,.46]:[.22,.22,.34]);setFog(dusk?'#e8a080':'#141428',380,1000);
  const gx=HOMEPT.gate.x,gy=HOMEPT.gate.y,w=ease(Math.min(1,u/.55));CAM.x=gx;CAM.z=gy;setCam([gx+30-w*10,260-w*230,gy+260-w*180],[gx-10,6,gy-50],.72);
  const kc={x:C.x,y:C.y};C.x=gx;C.y=gy-40;frameBegin();drawYard();drawFolks();iCat(gx,gy-10-Math.min(1,u*1.5)*80,Math.PI,{});sprite(160,30,40,40,hex('#ffd080'),.4,true);frameEnd();C.x=kc.x;C.y=kc.y}}
let iMsg=null;const iMsgSet=s=>{iMsg={s,t:.6}};
function hudIntro(){const i=INT.shot,S=ISHOTS[i],u=INT.st/S.d,bar=VH*.12;
 if(i===0){r('#000000',0,0,VW,VH);const a=clamp(Math.min(INT.st/.8,(S.d-INT.st)/.8),0,1);hx.globalAlpha=a;ctext('NORTH COAST STUDIOS',VH/2-14,3,'#ffd94d',null);ctext('PRESENTS',VH/2+10,1,'#c8c8d8',null);hx.globalAlpha=1;
  if(!INT.ready&&INT.t>3)ctext('...',VH/2+40,1,'#5a5a6a',null);return}
 r('#000000',0,0,VW,bar);r('#000000',0,VH-bar,VW,bar);
 const f=Math.max(0,1-INT.st/.5,i===ISHOTS.length-1?0:1-(S.d-INT.st)/.4);if(f>0){hx.globalAlpha=f;r('#000000',0,0,VW,VH);hx.globalAlpha=1}
 /* the caption: the shot's lines one after another, each typed out */
 const L=S.cap,n=L.length,k=Math.min(n-1,Math.floor(u*n)),sub=u*n-k,line=L[k]||'',typed=line.slice(0,Math.floor(Math.min(1,sub/.45)*line.length));
 wrapPx(typed,VW-60,2).slice(0,2).forEach((l,j)=>ctext(l,VH-bar+6+j*16,2,'#ffffff','#000000'));
 if(i===5&&INT.who&&NBS[INT.who]){const B=NBS[INT.who],v=(u*S.nb.length)%1;hx.globalAlpha=clamp(Math.min(v/.12,(1-v)/.12),0,1);text(B.n,24,bar+12,4,B.c,'#120a18');text(B.tag,26,bar+44,1,'#ffffff','#120a18');hx.globalAlpha=1}
 if(i===1&&u>.25&&u<.95){hx.globalAlpha=clamp(Math.min((u-.25)/.15,(.95-u)/.15),0,1);text('FAIRLOOK GROVE',24,bar+12,4,'#ffd94d','#120a18');hx.globalAlpha=1}
 if(iMsg&&(iMsg.t-=1/60)>0)ctext(iMsg.s,VH/2-30,3,'#ffffff','#120a18');
 if(i===ISHOTS.length-1&&u>.55){const a=clamp((u-.55)/.2,0,1);hx.globalAlpha=a;logoText('OUTDOOR CAT',VW/2,VH*.26,40);ctext('HOME BY DARK',VH*.26+48,2,'#ffffff','#120a18');hx.globalAlpha=1}
 if(INT.t>.6)text(touchSeen?'TAP TO SKIP':'ANY BUTTON TO SKIP',VW-10,6,1,'#5a5a6a',null,'right')}
/* hooks: the first time you press a button on the title (so the sound can start); from the menu any time */
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='intro'&&INT){time+=dt;IN=readIn();introUpdate(dt);return}const was=state;gu(dt);if(was==='title'&&state==='menu'&&!SV.introSeen&&!navigator.webdriver)introStart('menu')}})();
(()=>{const ds=drawScene;drawScene=function(dt){if(state==='intro'&&INT){return sceneIntro(dt)}return ds(dt)}})();
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='intro'&&INT){hx.setTransform(hudS,0,0,hudS,0,0);hudIntro()}}})();
(()=>{const mi=menuItems;menuItems=function(){MENUN.intro='WATCH THE INTRO';const L=mi();L.splice(L.length-1,0,'intro');return L}})();
(()=>{const mu=menuUpdate;menuUpdate=function(){const L=menuItems();if(pressed('a')&&L[menuSel]==='intro'){introStart('menu');return}mu()}})();
(()=>{const mm=musMoodNow;musMoodNow=function(){return state==='intro'?'intro':mm()}})();
