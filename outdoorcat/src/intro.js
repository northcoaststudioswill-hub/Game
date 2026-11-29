/* =====================================================================
   OUTDOOR CAT — THE INTRO
   A short film made in the engine, in the real town: it plays once after
   the splash (and any time from the menu: WATCH THE INTRO). Any button
   skips it.
     1 NORTH COAST STUDIOS PRESENTS
     2 over the rooftops: the neighborhood
     3 the yard: Will, Erin, Louie, and you
     4 out the gate: the street, a car going by
     5 the neighbors, one by one
     6 a trash can, and what is in it
     7 danger: a car that will not stop, the animal control van
     8 after dark: the raccoon crew at the dumpster
     9 home by dark: the porch light, the title
   ===================================================================== */
'use strict';
MOODS.intro={div:3,sc:[262,294,330,392,440,523,587,659],pat:[0,2,4,7,4,2,5,4,0,2,4,5,7,5,4,2],wave:'triangle',dec:.9,bass:[0,3,4,3],vol:.02,two:1};
let INT=null;
const ISHOTS=[
 {d:3.2,cap:''},
 {d:7.5,cap:'THIS IS THE NEIGHBORHOOD. A REAL ONE, WITH THE NAMES CHANGED.'},
 {d:7.5,cap:'WILL AND ERIN LIVE HERE, WITH LOUIE THE SHIBA. AND WITH YOU: THEIR OUTDOOR CAT.'},
 {d:6.5,cap:'EVERY DAY YOU GO OUT THE GATE. THE STREET IS BIG, AND IT IS ALIVE.'},
 {d:9.6,cap:'THE NEIGHBORS ALL NEED SOMETHING. HELP THEM, AND THEY LOOK OUT FOR YOU.'},
 {d:6.5,cap:'BINS, YARD SALES, BURIED TREASURE. CARRY HOME WHAT YOU FIND.'},
 {d:7.5,cap:'BUT THE CARS ARE FAST, AND PEOPLE TALK. BE A BAD CAT, AND ANIMAL CONTROL COMES.'},
 {d:7,cap:'AFTER DARK, THE RACCOONS RUN THE STREET.'},
 {d:8.5,cap:'WHATEVER HAPPENS OUT THERE...'}];
const INB=['GASGUY','CORBIN','MAMA','BOTTIE','POINTS','THORNBACK'];
function introStart(from){const M=CITY,H=M.home,P=nbPlaces(M),Hs=nbHomes(M);
 const en=nbEdgeNear(H.x,H.y+90),q=en?edgeAt(en.E,clamp(en.s,60,en.E.len-60)):[H.x,H.y+80,1,0];
 const can=M.cont.filter(c=>c.kind==='can').sort((a,b)=>Math.hypot(a.x-H.x,a.y-H.y)-Math.hypot(b.x-H.x,b.y-H.y))[0]||{x:H.x+40,y:H.y+40};
 const dump=(M.dumps&&M.dumps[0])||[P.drive[0],P.drive[1]];
 INT={from:from||'title',t:0,shot:0,st:0,keep:{x:C.x,y:C.y,ax:C.ax,ay:C.ay,up:C.up,z:C.z},street:q,can,dump:{x:dump[0],y:dump[1]},nb:INB.filter(id=>Hs[id]).map(id=>({id,door:Hs[id].door,c:Hs[id]})),built:0};
 /* the places it shows: build their map tiles while the title card is up */
 INT.spots=[[H.x,H.y],[q[0],q[1]],[can.x,can.y],[INT.dump.x,INT.dump.y]].concat(INT.nb.map(n=>n.door));
 state='intro';CAM.init=false}
function introEnd(){const K=INT.keep;Object.assign(C,{x:K.x,y:K.y,ax:K.ax,ay:K.ay,up:K.up,z:K.z});state=INT.from==='menu'?'menu':'title';SV.introSeen=1;svSave();INT=null;CAM.init=false}
function introUpdate(dt){INT.t+=dt;INT.st+=dt;
 if(INT.t>.6&&(pressed('a')||pressed('b')||pressed('start'))){introEnd();return}
 const S=ISHOTS[INT.shot];if(INT.st>=S.d){INT.st=0;INT.shot++;if(INT.shot>=ISHOTS.length){introEnd();return}introCue(INT.shot)}
 /* build the tiles the film will need, a few at a time */
 if(INT.shot===0){const t0=performance.now();for(const s of INT.spots){for(const t of CITY.tiles){if(t.built||Math.abs(t.x-s[0])>900||Math.abs(t.y-s[1])>900)continue;tileBuild(CITY,t);if(performance.now()-t0>10)return}}}}
function introCue(i){try{if(i===2)setTimeout(()=>typeof meow==='function'&&meow(),2500);if(i===3)noise(1.2,.12,180,'lowpass');if(i===6){setTimeout(()=>{noise(.45,.3,4200,'bandpass')},1500);setTimeout(()=>{snd(600,.15,0,'square',.03);setTimeout(()=>snd(800,.15,0,'square',.03),200)},4200)}
 if(i===7&&typeof ACALL!=='undefined')setTimeout(()=>ACALL.raccoon(.8),1500)}catch(e){}}
/* ---------------- drawing ---------------- */
const ease=u=>u*u*(3-2*u);
function icam(eye,tgt,fov){CAM.x=tgt[0];CAM.z=tgt[2];CAM.init=true;setCam(eye,tgt,fov||.72)}
function iCity(light){if(light==='night'){setLight([.3,.8,.5],[.25,.28,.45],[.18,.18,.3]);setFog('#0c1020',300,1100)}else if(light==='dusk'){setLight([.6,.5,.3],[.95,.6,.4],[.42,.36,.46]);setFog('#e8a080',400,1400)}else{setLight([.35,.8,.48],[.8,.76,.68],[.46,.46,.52]);setFog('#9cc8ec',500,1600)}}
function iCar(x,z,yaw,col,kind){mPush();mT(x,0,z);mRY(yaw);if(kind==='van')draw(MESH.van);else{draw(MESH.carB,{c:hex(col||'#3a6ac0')});draw(MESH.carD)}mPop();shadow(x,z,18,.3)}
function iCat(x,z,yaw,o){shadow(x,z,5.4);drawBeast(myCat(),'introcat',x,z,yaw,Object.assign({cat:1,happy:true},o||{}))}
function sceneIntro(dt){const i=INT.shot,u=Math.min(1,INT.st/ISHOTS[i].d),M=CITY,H=M.home,time0=time;ADT=dt;
 if(i===0){setFog('#000000',1,2);setCam([0,10,0],[0,0,-10],.72);frameBegin();frameEnd();return}
 if(i===1){iCity(u<.8?'day':'dusk');const e=ease(u);icam([H.x-500+e*380,420-e*160,H.y-800+e*560],[H.x-40+e*30,0,H.y-60+e*40],.8);frameBegin();drawMap(M);drawBlds(M);frameEnd();return}
 if(i===2){setLight([.35,.85,.45],[.86,.82,.72],[.52,.54,.58]);setFog('#9cc8ec',380,900);const e=ease(u),cx=160,cz=124;
  CAM.x=cx;CAM.z=cz;setCam([cx-60+e*20,30-e*8,cz+95-e*35],[cx-4,9,cz-8],.72);
  const keepC={x:C.x,y:C.y};C.x=cx;C.y=cz;frameBegin();drawYard();drawFolks();iCat(cx,cz,Math.PI,{});frameEnd();C.x=keepC.x;C.y=keepC.y;return}
 if(i===3){iCity('day');const q=INT.street,tx=q[2],ty=q[3],sx=H.x,sy=H.y+12,cx=sx+tx*u*60,cz=sy+ty*u*60+18,ex=cx-ty*70,ez=cz+tx*70;
  icam([ex,28,ez],[cx,6,cz],.75);frameBegin();drawMap(M);drawBlds(M);iCat(cx,cz,Math.atan2(tx,ty),{});
  const cs=(u*2.2-1.1)*300;iCar(q[0]+tx*cs-ty*(-8),q[1]+ty*cs+tx*(-8),Math.atan2(tx,ty),'#c84a3a');frameEnd();return}
 if(i===4){iCity('day');const n=INT.nb.length||1,k=Math.min(n-1,Math.floor(u*n)),v=u*n-k,N=INT.nb[k];if(!N){frameBegin();frameEnd();return}
  const d=N.door,ax=N.c.cx-d[0],az=N.c.cy-d[1],al=Math.hypot(ax,az)||1,dx=-ax/al,dz=-az/al,ex=d[0]+dx*60-dz*20*(1-v),ez=d[1]+dz*60+dx*20*(1-v),yaw=Math.atan2(dx,dz);
  icam([ex,24,ez],[d[0],14,d[1]],.7);frameBegin();drawMap(M);drawBlds(M);shadow(d[0],d[1],6);
  if(N.id==='BOTTIE')prop(MESH.bottie,d[0],0,d[1],yaw);else if(N.id==='THORNBACK'){prop(MESH.turtle,d[0],0,d[1],yaw);mPush();mT(d[0]+Math.sin(yaw)*11,4,d[1]+Math.cos(yaw)*11);mRY(yaw);draw(MESH.turtleH);mPop()}
  else{drawCast(N.id,d[0],d[1],yaw,{id:'int'+N.id,talk:v>.3&&v<.8,happy:true});if(N.id==='MAMA')prop(MESH.stroller,d[0]+Math.sin(yaw+1.2)*12,0,d[1]+Math.cos(yaw+1.2)*12,yaw)}
  INT.name=NBS[N.id]?NBS[N.id].n:N.id;INT.nameC=NBS[N.id]?NBS[N.id].c:'#ffffff';INT.tag=NBS[N.id]?NBS[N.id].tag:'';frameEnd();return}
 if(i===5){iCity('day');const c=INT.can,e=ease(u);icam([c.x+50-e*20,22,c.y+50-e*20],[c.x,8,c.y],.7);frameBegin();drawMap(M);drawBlds(M);prop(PROP.can,c.x+(u>.3&&u<.5?Math.sin(time*40)*.6:0),0,c.y);
  if(u<.5)prop(PROP.canLid,c.x,11,c.y);else{mPush();mT(c.x+8,.6,c.y+4);mRZ(.2);draw(PROP.canLid);mPop()}iCat(c.x-10,c.y+6,1.2,{});
  if(u>.5){const L=['#ffd94d','#c8ccd4','#e86a30','#58c8f8'];L.forEach((col,j)=>{const w=clamp((u-.5-j*.08)*4,0,1);sprite(c.x+(j-1.5)*5,12+w*18,c.y,5,hex(col),w>0?1:0,true)})}frameEnd();return}
 if(i===6){iCity('day');const q=INT.street,tx=q[2],ty=q[3],cx=q[0]+ty*0,cz=q[1],first=u<.55,w=first?u/.55:(u-.55)/.45;
  if(first){const ex=cx-ty*95+tx*25,ez=cz+tx*95+ty*25;icam([ex,26,ez],[cx+tx*20,6,cz+ty*20],.75);frameBegin();drawMap(M);drawBlds(M);
   const cd=(1-w)*260-40;iCar(cx+tx*cd,cz+ty*cd,Math.atan2(-tx,-ty),'#e8e8e0');iCat(cx-ty*(w>.7?14:4),cz+tx*(w>.7?14:4),Math.atan2(-ty,tx),{dash:w>.6,ears:true});if(w>.65&&w<.8)ftxt0i('SCREEECH');frameEnd()}
  else{const vx=cx+tx*(w*160-80),vz=cz+ty*(w*160-80);icam([vx-ty*70,30,vz+tx*70],[vx,8,vz],.72);frameBegin();drawMap(M);drawBlds(M);iCar(vx,vz,Math.atan2(tx,ty),null,'van');
   if(((time*3)|0)%2)sprite(vx+tx*6,20,vz+ty*6,8,hex('#ffa020'),.9,true);frameEnd()}return}
 if(i===7){iCity('night');const d=INT.dump,e=ease(u);icam([d.x+95-e*25,34,d.y+105-e*30],[d.x,8,d.y+10],.72);frameBegin();drawMap(M);drawBlds(M);prop(PROP.dump,d.x,0,d.y);
  for(let k=0;k<3;k++){const a=k*2.1+time*.3,x=d.x+Math.cos(a)*18,z=d.y+20+Math.sin(a)*8;shadow(x,z,5);drawBeast(ANI.raccoon,'intrac'+k,x,z,Math.atan2(d.x-x,d.y-z),{scale:FOES.raccoon.sc,atk:-1})}
  sprite(d.x-40,39,d.y+20,26,hex('#ffe9a0'),.6,true);for(const s of[-4,4])sprite(d.x+s+30,6,d.y+30,1.6,hex('#c8ff60'),.9,true);frameEnd();return}
 if(i===8){const dusk=u<.6;setLight([.6,.5,.3],dusk?[.95,.62,.42]:[.4,.38,.55],dusk?[.44,.38,.46]:[.22,.22,.34]);setFog(dusk?'#e8a080':'#141428',380,900);const e=ease(u),gx=HOMEPT.gate.x,gy=HOMEPT.gate.y;
  CAM.x=gx;CAM.z=gy;setCam([gx+30-e*20,30+e*30,gy+80+e*40],[gx-10,6,gy-40-e*40],.72);const keepC={x:C.x,y:C.y};C.x=gx;C.y=gy-30-e*80;
  frameBegin();drawYard();drawFolks();iCat(gx,gy-10-e*90,Math.PI,{});sprite(160,30,40,40,hex('#ffd080'),.35,true);frameEnd();C.x=keepC.x;C.y=keepC.y}}
let iMsg=null;const ftxt0i=s=>{iMsg={s,t:.6}};
function hudIntro(){const i=INT.shot,S=ISHOTS[i],u=INT.st/S.d,bar=VH*.12;
 if(i===0){r('#000000',0,0,VW,VH);const a=clamp(Math.min(INT.st/.8,(S.d-INT.st)/.8),0,1);hx.globalAlpha=a;ctext('NORTH COAST STUDIOS',VH/2-14,3,'#ffd94d',null);ctext('PRESENTS',VH/2+10,1,'#c8c8d8',null);hx.globalAlpha=1;return}
 r('#000000',0,0,VW,bar);r('#000000',0,VH-bar,VW,bar);
 /* fade at each cut */const f=Math.max(0,1-INT.st/.5,i===ISHOTS.length-1?0:1-(S.d-INT.st)/.4);if(f>0){hx.globalAlpha=f;r('#000000',0,0,VW,VH);hx.globalAlpha=1}
 const n=Math.floor(Math.min(1,INT.st/Math.max(1.5,S.d*.45))*S.cap.length);const L=wrapPx(S.cap.slice(0,n),VW-60,2);L.slice(0,2).forEach((l,j)=>ctext(l,VH-bar+6+j*16,2,'#ffffff','#000000'));
 if(i===4&&INT.name){const v=(u*(INT.nb.length||1))%1;hx.globalAlpha=clamp(Math.min(v/.15,(1-v)/.15),0,1);text(INT.name,24,bar+12,4,INT.nameC,'#120a18');if(INT.tag)text(INT.tag,26,bar+44,1,'#ffffff','#120a18');hx.globalAlpha=1}
 if(iMsg&&(iMsg.t-=1/60)>0)ctext(iMsg.s,VH/2-30,3,'#ffffff','#120a18');
 if(i===ISHOTS.length-1&&u>.45){const a=clamp((u-.45)/.25,0,1);hx.globalAlpha=a;logoText('OUTDOOR CAT',VW/2,VH*.28,40);ctext('HOME BY DARK',VH*.28+48,2,'#ffffff','#120a18');hx.globalAlpha=1}
 if(INT.t>.6)text(touchSeen?'TAP TO SKIP':'ANY BUTTON TO SKIP',VW-10,6,1,'#5a5a6a',null,'right')}
/* hooks: after the splash the first time; from the menu any time */
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='intro'&&INT){time+=dt;IN=readIn();introUpdate(dt);return}const was=state;gu(dt);if(was==='splash'&&state==='title'&&!SV.introSeen&&!navigator.webdriver)introStart('title')}})();
(()=>{const ds=drawScene;drawScene=function(dt){if(state==='intro'&&INT){return sceneIntro(dt)}return ds(dt)}})();
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='intro'&&INT){hx.setTransform(hudS,0,0,hudS,0,0);hudIntro()}}})();
(()=>{const mi=menuItems;menuItems=function(){MENUN.intro='WATCH THE INTRO';const L=mi();L.splice(L.length-1,0,'intro');return L}})();
(()=>{const mu=menuUpdate;menuUpdate=function(){const L=menuItems();if(pressed('a')&&L[menuSel]==='intro'){introStart('menu');return}mu()}})();
(()=>{const mm=musMoodNow;musMoodNow=function(){return state==='intro'?'intro':mm()}})();
