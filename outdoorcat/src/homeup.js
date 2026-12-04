/* =====================================================================
   OUTDOOR CAT — HOME UPGRADES YOU CAN SEE
   INSIDE THE DEN  Walk in through the cardboard door. Six corners, one
     for each room, and each fills up as you build it: shelves of cans in
     the pantry, a big soft nest, a workbench with tools, a toy chest
     spilling over, a shelf of shiny things, a glass curio cabinet.
     Walk up to one to build it up. The workbench opens the WORKSHOP.
     Built, two of them do something right there: a snack from the
     PANTRY (well fed next trip) and a curl-up in the NEST (well rested),
     once a day each.
   THE TROPHY SHELF  In the house, on the wall by the couch: every rare
     find you have ever brought home, on show.
   SOUVENIRS  Every wild place you find leaves a little something by the
     yard fence: an apple crate, a hubcap, a geode, a cattail pot...
   ===================================================================== */
'use strict';
/* ---------------- inside the den ---------------- */
let DENM=null;const DIN={door:{x:120,y:170},pantry:{x:40,y:42},nest:{x:120,y:40},bench:{x:200,y:42},toys:{x:34,y:112},shiny:{x:206,y:112},curio:{x:120,y:98}};
function denInBuild(){const M=mkMap(240,190,'#a88458');DENM=M;M.night=[];M.home={x:120,y:160};M.cell=()=>-1;paint(M,0,0,240,190,'#a88458');paint(M,70,130,100,40,'#c84a5f');
 const wall=(x,y,w,h)=>{solid(M,x,y,w,h);M.ops.push(b=>b.box(x+w/2,11,y+h/2,w,22,h,'#c8a070','#e0bc88'))};wall(-12,-12,264,12);wall(-12,0,12,190);wall(240,0,12,190);wall(-12,190,118,12);wall(134,190,118,12);
 M.ops.push(b=>{b.box(120,2.4,189,16,4.8,1,'#3a2a1a');for(let i=0;i<5;i++)b.box(30+i*45,20,1,12,6,.4,['#ffd94d','#58c8f8','#f070a8','#a8f080','#e86a3a'][i]);b.box(120,24,1,70,4,.6,'#e84a5f')});
 for(const k of['pantry','bench','toys','shiny','curio']){const p=DIN[k];solid(M,p.x-12,p.y-8,24,12)}solid(M,DIN.nest.x-14,DIN.nest.y-10,28,14,true);
 mapIndex(M);reachFix(M)}
function trophyBlock(){if(HOUSEM&&!HOUSEM.trophy){HOUSEM.trophy=1;solid(HOUSEM,TROPHY.x-37,TROPHY.y-3,74,8);mapIndex(HOUSEM)}}
function denInTargets(){const T=[{k:'out',x:DIN.door.x,y:DIN.door.y,n:'OUT TO THE YARD',r:16}],H=houseDay();
 for(const R of DROOMS){const p=DIN[R.id],L=denLv(R.id);let n=L>=3?R.n+': ALL BUILT':L?'BUILD UP THE '+R.n:'BUILD THE '+R.n;
  if(R.id==='bench')n='THE WORKBENCH: MAKE THINGS';if(R.id==='pantry'&&L&&!H.dpan)n='A SNACK FROM THE PANTRY';if(R.id==='nest'&&L&&!H.dnest)n='CURL UP IN THE NEST';
  T.push({k:R.id,x:p.x,y:p.y+22,n,r:18})}return T}
let denFrom=null;
function denInUpdate(dt){moveCat(DENM,dt,catStats().spd*(IN.sup?.5:1));C.sneak=IN.sup;const H=houseDay();
 PROMPT=null;let bd=1e9;for(const t of denInTargets()){const d=Math.hypot(C.x-t.x,C.y-t.y);if(d<t.r&&d<bd){bd=d;PROMPT=t}}
 if(IN.pa&&PROMPT){const k=PROMPT.k;snd(520,.05);
  if(k==='out'){state='home';catReset(DENPT.x,DENPT.y+30);C.ay=1;CAM.init=false;return}
  if(k==='pantry'&&denLv('pantry')&&!H.dpan){H.dpan=1;SV.buff=Object.assign(SV.buff||{},{fed:1});say('A SNACK FROM YOUR OWN PANTRY. WELL FED: +15 HEALTH NEXT TRIP.',3,'#e8964a');svSave();return}
  if(k==='nest'&&denLv('nest')&&!H.dnest){H.dnest=1;C.stretch=1.5;SV.buff=Object.assign(SV.buff||{},{rested:1});say('YOU CURL UP IN THE NEST. WELL RESTED: AN EXTRA POUNCE NEXT TRIP.',3.2,'#e8a8d8');svSave();return}
  denFrom='denin';denTab=k==='bench'?1:0;if(k!=='bench'){const i=DROOMS.findIndex(R=>R.id===k);if(i<0)return;denSel=i}state='den';return}
 else if(IN.pa)meow();
 if(IN.pstart){uiSel=0;pauseFrom='denin';state='pause'}}
/* the den screen goes back inside, if that is where you came from */
(()=>{const du=denUpdate;denUpdate=function(){du.apply(this,arguments);if(state==='home'&&denFrom==='denin'){state='denin';denFrom=null}}})();
/* the yard door goes in */
(()=>{const hu=homeUpdate;homeUpdate=function(dt){if(IN.pa&&PROMPT&&PROMPT.k==='den'){const p=homeTargets().find(t=>t.k==='den');if(p&&Math.hypot(C.x-p.x,C.y-p.y)<p.r){snd(520,.05);state='denin';catReset(DIN.door.x,DIN.door.y-16);C.ay=-1;CAM.init=false;return}}return hu.apply(this,arguments)}})();
(()=>{const ht=homeTargets;homeTargets=function(){return ht().map(t=>t.k==='den'?Object.assign({},t,{n:'INTO THE DEN'}):t)}})();
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='denin'){time+=dt;IN=readIn();if(banT>0)banT-=dt;denInUpdate(dt);return}gu(dt)}})();
function sceneDenIn(dt){setLight([.3,.9,.4],[.9,.8,.66],[.5,.45,.4]);setFog('#3a2a18',600,1100);camSet(lerp(120,C.x,.3),lerp(96,C.y,.35),dt,250,1.05);frameBegin();drawMap(DENM);
 for(const R of DROOMS){const p=DIN[R.id],L=denLv(R.id),K=FKINDS.find(f=>f[0]===R.k);shadow(p.x,p.y,14,.25);
  if(!L){prop(MESH.denPad,p.x,0,p.y,0);sprite(p.x,10+Math.sin(time*2+p.x)*1.5,p.y,3,hex(K[2]),.6,true);continue}
  const s=1.5+.2*L;prop(MESH.denR[R.id],p.x,0,p.y,0,s);if(L>=2)prop(MESH.denR[R.id],p.x-14,0,p.y+2,.3,s*.6);if(L>=3)prop(MESH.denR[R.id],p.x+14,0,p.y+2,-.3,s*.6);
  if(L>=3)sprite(p.x,30,p.y,4+Math.sin(time*3)*.8,hex('#ffd94d'),.8,true)}
 drawCat(false);frameEnd()}
(()=>{const ds=drawScene;drawScene=function(dt){if(state==='denin'||(state==='pause'&&pauseFrom==='denin'))return sceneDenIn(state==='denin'?dt:0);
 if(state==='den'&&denFrom==='denin'){ADT=0;return sceneDenIn(0)}return ds(dt)}})();
function hudDenIn(){hudLevel();ctext('THE DEN',8,1,'#ffffff','#120a18');const tot=DROOMS.reduce((a,R)=>a+denLv(R.id),0);ctext(tot+'/18 BUILT',20,1,'#ffd94d','#120a18');
 if(PROMPT)banner((touchSeen?'':bn('a')+'  ')+PROMPT.n,VH-64,'#ffffff');const B=SV.buff||{};let x=12;if(B.fed){text('WELL FED',x,40,1,'#a8f080','#120a18');x+=60}if(B.rested)text('WELL RESTED',x,40,1,'#ffe9a0','#120a18')}
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='denin'){hx.setTransform(hudS,0,0,hudS,0,0);hudDenIn()}}})();

/* ---------------- the trophy shelf, in the house ---------------- */
const TROPHY={x:262,y:150};
const trophies=()=>Object.keys(ITEMS).filter(id=>fListed(id)&&ITEMS[id].r===2).sort((a,b)=>ITEMS[a].v-ITEMS[b].v);
(()=>{const ht=houseTargets;houseTargets=function(){const T=ht();T.push({k:'shelf',x:TROPHY.x,y:TROPHY.y+22,n:'LOOK AT THE TROPHY SHELF',r:16});return T}})();
(()=>{const hu=houseUpdate;houseUpdate=function(dt){const was=state;hu(dt);if(state===was&&IN.pa&&PROMPT&&PROMPT.k==='shelf'){const L=trophies(),h=L.filter(fHave);
 say(h.length?'THE TROPHY SHELF: '+h.length+'/'+L.length+' RARE FINDS. THE BEST: '+ITEMS[h[h.length-1]].n+'.':'THE TROPHY SHELF IS EMPTY. BRING HOME SOMETHING RARE.',3.6,'#ffd94d')}}})();
(()=>{const sh=sceneHouse;sceneHouse=function(dt){const fe=frameEnd;frameEnd=function(){drawTrophies();frameEnd=fe;return fe.apply(this,arguments)};try{return sh(dt)}finally{frameEnd=fe}}})();
function drawTrophies(){shadow(TROPHY.x,TROPHY.y,30,.25);prop(MESH.trophy,TROPHY.x,0,TROPHY.y,0);const L=trophies();L.forEach((id,i)=>{if(!fHave(id))return;const row=(i/8)|0,col=i%8,x=TROPHY.x-28+col*8,y=10+row*9;
 mPush();mT(x,y+1.6,TROPHY.y+1);mRY(time*.6+i);mS(3.4,3.4,3.4);drawT(MESH.cube,{c:hex(ITEMS[id].c)});mPop()})}

/* ---------------- souvenirs from the wild places, by the yard fence ---------------- */
const SOUV={colony:[298,146],orchard:[298,166],garden:[298,186],fort:[298,206],junk:[298,226],oak:[298,246],pond:[188,256],camp:[202,256],meadow:[216,256],ruins:[230,256],birdtree:[244,256],rockpile:[258,256]};
(()=>{const dy=drawYard;drawYard=function(){dy.apply(this,arguments);if(!MESH.souv)return;for(const id in SOUV)if(wildHave(id)){const p=SOUV[id];shadow(p[0],p[1],5,.25);prop(MESH.souv[id],p[0],0,p[1],0)}}})();
function buildHomeUp(){let b=new MB();b.box(0,.3,0,22,.6,14,'#b08858','#c8a070');b.box(0,4,-6,10,8,1,'#e0bc88');MESH.denPad=b.done();
 b=new MB();for(let r=0;r<3;r++)b.box(0,9+r*9,1,72,1.2,5,'#6a4a30','#8a6a48');for(const u of[-36,36])b.box(u,14,1,1.6,28,5,'#5a4030');b.box(0,31,1,30,4,.6,'#ffd94d');MESH.trophy=b.done();
 const S={},P=(k,f)=>{b=new MB();f(b);S[k]=b.done()};
 P('colony',b=>{b.box(0,3,0,7,6,6,'#c8a070','#e0bc88');b.box(0,6.6,0,8,.8,7,'#3a6ad8')});
 P('orchard',b=>{b.box(0,2.5,0,8,5,6,'#a87a48');for(let k=0;k<4;k++)b.sph(-2+k%2*4,5.6,-1.4+(k>>1)*2.8,1.6,1.6,1.6,5,3,'#e8483a')});
 P('garden',b=>{b.cyl(0,0,0,3,3,6,8,'#58b848','#78d068');b.box(3.6,4,0,4,1,1,'#58b848')});
 P('fort',b=>{b.cyl(0,0,0,5,5,2.4,10,'#2a2a30','#3a3a40')});
 P('junk',b=>{b.cyl(0,0,0,4.6,4.6,1,10,'#c8ccd4','#e8ecf4');b.cyl(0,1,0,1.6,1.6,.6,8,'#8a8a98')});
 P('oak',b=>{b.sph(0,3,0,3,3.4,3,7,4,'#a86a30','#c88a48');b.cyl(0,6,0,3.2,2.6,1.6,8,'#6a4a28')});
 P('pond',b=>{b.cyl(0,0,0,3,2.4,4,8,'#c86a3a');for(let k=0;k<3;k++){b.box(-1+k,8,0,.6,8,.6,'#5a8a30');b.box(-1+k,12,0,1.2,3,1.2,'#6a4020')}});
 P('camp',b=>{b.box(0,3,0,7,1,6,'#3a6a3a');b.box(0,6,-3,7,6,1,'#3a6a3a');for(const u of[-3,3])b.box(u,1.5,0,.6,3,6,'#8a8a90')});
 P('meadow',b=>{b.cyl(0,0,0,2.6,2,3.6,8,'#c86a3a');for(let k=0;k<4;k++){b.box(Math.cos(k*1.6)*1.4,5,Math.sin(k*1.6)*1.4,.5,3,.5,'#4a9a3a');b.box(Math.cos(k*1.6)*1.4,6.8,Math.sin(k*1.6)*1.4,1.8,1,1.8,['#f070c8','#f8e070','#ffffff','#b090f0'][k])}});
 P('ruins',b=>{b.box(0,4,0,.8,8,.8,'#6a5a48');b.box(0,7,0,8,3,.6,'#8a7a60','#a89a80')});
 P('birdtree',b=>{b.sph(0,1.6,0,4,2,4,7,3,'#6a4a28','#8a6a38');b.sph(-1,2.8,.6,1,1.3,1,5,3,'#a8d8f0');b.sph(1,2.8,-.4,1,1.3,1,5,3,'#a8d8f0')});
 P('rockpile',b=>{b.sph(0,2.4,0,3.6,3,3.4,7,4,'#8a8a90','#a0a0a8');b.sph(1.6,3,1.6,1.6,1.6,1,6,3,'#a070e0')});
 MESH.souv=S;denInBuild();buildMap(DENM);trophyBlock()}
