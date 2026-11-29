/* =====================================================================
   OUTDOOR CAT — DECORATE THE DEN
   THE DECOR CHEST by the den door:
     WALLPAPER  cardboard, mint stripes, sunny, brick, starry night, toy
                blocks, mossy. Each one past the first costs four finds
                of one kind. Left/right to look, A to buy or put it up.
     RUG        red, blue, green, rainbow, gold, plaid, the same way.
     DECORATIONS  anything from the toy box can go in the den instead of
                the yard: pick it, walk to the spot, A to set it down.
                Things in the den count for comfort too.
   ===================================================================== */
'use strict';
const DWALLS=[{id:'card',n:'CARDBOARD',c:'#c8a070',c2:'#e0bc88'},{id:'mint',n:'MINT STRIPES',c:'#88c8a8',c2:'#b8e8d0',k:'soft',st:'#e8fff4'},{id:'sunny',n:'SUNNY',c:'#e8c058',c2:'#f8e088',k:'food'},
 {id:'brick',n:'BRICK',c:'#a8503a',c2:'#c8684a',k:'build',st:'#e0d0c0'},{id:'starry',n:'STARRY NIGHT',c:'#2a3a6a',c2:'#3a4a8a',k:'shiny',dots:'#ffe9a0'},{id:'blocks',n:'TOY BLOCKS',c:'#58a8f8',c2:'#88c8ff',k:'toy',dots:'#f070a8'},{id:'mossy',n:'MOSSY',c:'#5a8a4a',c2:'#78a868',k:'curio',dots:'#c8a0ff'}];
const DRUGS=[{id:'red',n:'RED',c:'#c84a5f'},{id:'blue',n:'BLUE',c:'#3a6ad8',k:'soft'},{id:'green',n:'GREEN',c:'#4a9a4a',k:'soft'},{id:'rainbow',n:'RAINBOW',c:'#f8c830',k:'toy',bands:['#e84a4a','#f8c830','#58b848','#3a8ae8','#9060d0']},
 {id:'gold',n:'GOLD',c:'#e8b838',k:'shiny',edge:'#fff3b0'},{id:'plaid',n:'PLAID',c:'#8a3a3a',k:'build',bands:['#8a3a3a','#2a4a2a','#8a3a3a','#2a4a2a']}];
const DWCOST=4,DRCOST=3;
const dLook=()=>SV.denLook||(SV.denLook={wall:0,rug:0,own:{}});
const dOwn=(T,i)=>i===0||!!dLook().own[T[i].id];
/* spend n finds of a kind, cheapest first, never what a skill or an open mission needs */
function spendKind(k,n){if(denFree(k)<n)return false;const K=denKeep();let left=n;const ids=Object.keys(SV.stash).filter(id=>SV.stash[id]>0&&fListed(id)&&fCat(id)===k).sort((a,b)=>ITEMS[a].v-ITEMS[b].v);
 for(const id of ids){while(left>0&&SV.stash[id]>(K[id]||0)){SV.stash[id]--;left--}if(!left)break}return true}
/* the walls and rug are drawn each frame now, so they can change */
let dlPrev=null;
function dWall(){return DWALLS[dlPrev?dlPrev.wall:dLook().wall]||DWALLS[0]}
function dRug(){return DRUGS[dlPrev?dlPrev.rug:dLook().rug]||DRUGS[0]}
(()=>{const b=denInBuild;denInBuild=function(){b();DENM.ops.length=0;DENM.paint=(DENM.paint||[]).filter(p=>p.c!=='#c84a5f');
 DENM.ops.push(b=>{b.box(120,2.4,189,16,4.8,1,'#3a2a1a')})}})();
function denWallsDraw(){const W=dWall(),m=MESH.dwall[W.id];draw(m);const R=dRug();draw(MESH.drug[R.id])}
function buildDenLook(){const walls=[[-6,95,12,214],[246,95,12,214],[120,-6,264,12],[47,196,118,12],[193,196,118,12]];MESH.dwall={};MESH.drug={};
 for(const W of DWALLS){const b=new MB();for(const[x,y,w,h]of walls)b.box(x,11,y,w,22,h,W.c,W.c2);
  if(W.st)for(let i=0;i<12;i++)b.box(8+i*20,11,.2,5,22,.4,W.st,W.st);
  if(W.id==='brick')for(let r=0;r<5;r++)for(let i=0;i<13;i++)b.box(6+i*18+(r%2)*9,2.4+r*4.4,.25,16,3.6,.3,'#b8604a','#c8705a');
  if(W.dots)for(let i=0;i<26;i++)b.box(6+(i*37)%228,4+((i*13)%17),.3,1.6,1.6,.3,W.dots,W.dots);
  for(let i=0;i<5;i++)b.box(30+i*45,20,1,12,6,.4,['#ffd94d','#58c8f8','#f070a8','#a8f080','#e86a3a'][i]);MESH.dwall[W.id]=b.done()}
 for(const R of DRUGS){const b=new MB();b.box(120,.12,150,100,.2,40,R.edge||R.c);if(R.edge)b.box(120,.16,150,92,.2,32,R.c);
  if(R.bands)R.bands.forEach((c,i)=>{const w=100/R.bands.length;b.box(70+w*(i+.5),.18,150,w*.92,.2,40,c)});if(R.id==='plaid')for(let i=0;i<4;i++)b.box(120,.22,134+i*10,100,.2,2,'#e8c058');
  MESH.drug[R.id]=b.done()}}
(()=>{const sd=sceneDenIn;sceneDenIn=function(dt){const fb=frameBegin;frameBegin=function(){const r0=fb.apply(this,arguments);frameBegin=fb;denWallsDraw();
  for(const p of(SV.denDeco||[])){const m=DM[p.id];if(!m)continue;shadow(p.x,p.y,8,.25);prop(m,p.x,0,p.y,p.r||0,.8);if(p.id==='lights')sprite(p.x,20,p.y,30,hex('#ffe9a0'),.14+.04*Math.sin(time*3),true)}
  if(state==='denplace'&&DM[dPlacing]){const ok=dPlaceOK(),x=C.x+C.ax*12,y=C.y+C.ay*12;mPush();mT(x,0,y);mRY(Math.atan2(-C.ax,-C.ay));mS(.8);drawT(DM[dPlacing],{c:ok?[.7,1.2,.7]:[1.3,.5,.5],a:.7});mPop()}
  return r0};try{return sd(dt)}finally{frameBegin=fb}}})();
/* the decor chest */
const DCHEST={x:206,y:166};
(()=>{const dt=denInTargets;denInTargets=function(){const T=dt();T.push({k:'deco',x:DCHEST.x-4,y:DCHEST.y-16,n:'THE DECOR CHEST: WALLPAPER, RUG, DECORATIONS',r:16});return T}})();
(()=>{const du=denInUpdate;denInUpdate=function(dt){if(IN.pa&&PROMPT&&PROMPT.k==='deco'){const p=denInTargets().find(t=>t.k==='deco');if(Math.hypot(C.x-p.x,C.y-p.y)<p.r){snd(520,.05);state='dendeco';ddSel=0;dlPrev={wall:dLook().wall,rug:dLook().rug};return}}return du.apply(this,arguments)}})();
(()=>{const b=denInBuild;denInBuild=function(){b();solid(DENM,DCHEST.x-10,DCHEST.y-6,20,12);mapIndex(DENM)}})();
(()=>{const sd=sceneDenIn;sceneDenIn=function(dt){const fe=frameEnd;frameEnd=function(){shadow(DCHEST.x,DCHEST.y,10,.25);prop(MESH.dchest,DCHEST.x,0,DCHEST.y,0);frameEnd=fe;return fe.apply(this,arguments)};try{return sd(dt)}finally{frameEnd=fe}}})();
/* the chest's screen */
let ddSel=0,ddMsg='',ddMsgT=0,dPlacing=null;
function ddDecor(){return DECOR.filter(d=>SV.deco.owned[d.id]&&DM[d.id])}
function ddRows(){return 2+ddDecor().length+1}
function ddUpdate(){const n=ddRows();ddSel=nav(ddSel,n);const L=dLook();
 if(pressed('b')||pressed('start')){dlPrev=null;state='denin';return}
 if(ddSel<2&&(pressed('left')||pressed('right'))){const T=ddSel?DRUGS:DWALLS,key=ddSel?'rug':'wall',d=pressed('left')?-1:1;dlPrev[key]=(dlPrev[key]+d+T.length)%T.length;snd(520,.03);return}
 if(pressed('a')){
  if(ddSel<2){const T=ddSel?DRUGS:DWALLS,key=ddSel?'rug':'wall',i=dlPrev[key],X=T[i];
   if(dOwn(T,i)){L[key]=i;ddMsg=(ddSel?'THE RUG':'THE WALLS')+': '+X.n;ddMsgT=2;snd(660,.06,0,'triangle');svSave();return}
   const cost=ddSel?DRCOST:DWCOST;if(spendKind(X.k,cost)){L.own[X.id]=1;L[key]=i;ddMsg='PUT UP: '+X.n;ddMsgT=2.4;snd(523,.1,0,'triangle');setTimeout(()=>snd(784,.14,0,'triangle'),100);svSave()}
   else{ddMsg='NOT ENOUGH '+FKINDS.find(f=>f[0]===X.k)[1]+' FINDS TO SPARE ('+cost+')';ddMsgT=2.4;snd(200,.1,0,'square',.03)}return}
  const D=ddDecor();if(ddSel===n-1){SV.denDeco=[];svSave();ddMsg='EVERYTHING IN THE DEN PUT AWAY';ddMsgT=2;snd(300,.1,200);return}
  const d=D[ddSel-2];if(d){dPlacing=d.id;dlPrev=null;state='denplace';C.x=120;C.y=140;snd(520,.05)}}
 if(ddMsgT>0)ddMsgT-=1/60}
function hudDenDeco(){shell('THE DECOR CHEST','');const L=dLook(),D=ddDecor(),n=ddRows();
 [['WALLPAPER',DWALLS,'wall',DWCOST],['RUG',DRUGS,'rug',DRCOST]].forEach(([lab,T,key,cost],i)=>{const y=40+i*26,on=ddSel===i,j=dlPrev?dlPrev[key]:L[key],X=T[j],own=dOwn(T,j),cur=L[key]===j;
  hitbox(PX+8,y,284,24,on,()=>{ddSel=i});r(on?'#ffd94d':'#0c0814',PX+7,y-1,286,26);r(on?'#2a3242':'#1a2230',PX+8,y,284,24);r(X.c,PX+12,y+4,16,16);
  text(lab,PX+34,y+3,1,'#8d94a8',null);text('< '+X.n+' >',PX+34,y+13,1,'#ffffff',null);
  const K=X.k&&FKINDS.find(f=>f[0]===X.k);rtext(cur?'UP NOW':own?'PUT IT UP':cost+' '+K[1]+' (SPARE '+denFree(X.k)+')',PX+286,y+8,1,cur?'#a8f080':own?'#ffd94d':denFree(X.k)>=cost?'#ffd94d':'#ff8a7a',null)});
 const top=clamp(ddSel-2-4,0,Math.max(0,D.length+1-8));text('DECORATIONS (FROM THE TOY BOX)',PX+12,96,1,'#ffd94d',null);
 for(let k=top;k<Math.min(D.length+1,top+8);k++){const i=k+2,y=108+(k-top)*15,on=ddSel===i;hitbox(PX+8,y-2,284,14,on,()=>{ddSel=i});if(on)r('#2a3242',PX+8,y-2,284,14);
  if(k===D.length){text('PUT EVERYTHING IN THE DEN AWAY',PX+14,y,1,'#ff8a7a',null);continue}const d=D[k],inD=(SV.denDeco||[]).some(p=>p.id===d.id),inY=SV.deco.placed.some(p=>p.id===d.id);
  text(d.n,PX+14,y,1,'#ffffff',null);rtext(inD?'IN THE DEN · MOVE':inY?'IN THE YARD · BRING IN':'PLACE',PX+286,y,1,inD?'#a8f080':'#ffd94d',null)}
 if(!D.length)text('NOTHING IN THE TOY BOX YET.',PX+14,108,1,'#5a6274',null);
 if(ddMsgT>0)ctext(ddMsg,VH-44,1,'#a8f080',null);denBack2();ctext(touchSeen?'TAP, TAP AGAIN TO CHOOSE':(keyName('a')+': CHOOSE · LEFT/RIGHT: LOOK · '+keyName('b')+': BACK'),VH-30,1,'#8d94a8',null)}
function denBack2(){if(!touchSeen)return;const w=60,x=PX+300-w-10,y=VH-30;hitbox(x,y-3,w,16,false,()=>{dlPrev=null;state='denin'});r('#2a2434',x,y-3,w,16);ctext('BACK',y,1,'#c8c0d8',null,x+w/2)}
/* setting something down in the den */
function dPlaceOK(){const x=C.x+C.ax*12,y=C.y+C.ay*12;return x>14&&x<226&&y>14&&y<176&&!(Math.abs(x-120)<16&&y>160)&&!Object.values(DIN).some(p=>Math.hypot(p.x-x,p.y-y)<24)&&Math.hypot(DCHEST.x-x,DCHEST.y-y)>20}
function dPlaceUpdate(dt){moveCat(DENM,dt,catStats().spd);
 if(IN.pa){if(dPlaceOK()){SV.denDeco=(SV.denDeco||[]).filter(p=>p.id!==dPlacing);SV.deco.placed=SV.deco.placed.filter(p=>p.id!==dPlacing);SV.denDeco.push({id:dPlacing,x:Math.round(C.x+C.ax*12),y:Math.round(C.y+C.ay*12),r:+Math.atan2(-C.ax,-C.ay).toFixed(2)});
   svSave();snd(392,.08,0,'triangle');noise(.05,.2,900,'lowpass');state='dendeco';dlPrev={wall:dLook().wall,rug:dLook().rug}}else snd(140,.12,90,'sawtooth')}
 if(IN.pb||IN.pstart){state='dendeco';dlPrev={wall:dLook().wall,rug:dLook().rug}}}
/* placing it in the yard takes it out of the den */
(()=>{const pu=placeUpdate;placeUpdate=function(dt){pu(dt);if(SV.denDeco&&SV.deco.placed.some(p=>p.id===placing))SV.denDeco=SV.denDeco.filter(p=>p.id!==placing)}})();
(()=>{const cs=catStats;catStats=function(){const s=cs();s.hp+=2*((SV.denDeco||[]).length);return s}})();
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='dendeco'){time+=dt;IN=readIn();if(banT>0)banT-=dt;ddUpdate();return}if(state==='denplace'){time+=dt;IN=readIn();dPlaceUpdate(dt);return}gu(dt)}})();
(()=>{const ds=drawScene;drawScene=function(dt){if(state==='dendeco'){ADT=0;return sceneDenIn(0)}if(state==='denplace')return sceneDenIn(dt);return ds(dt)}})();
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='dendeco'){hx.setTransform(hudS,0,0,hudS,0,0);hudDenDeco()}if(state==='denplace'){hx.setTransform(hudS,0,0,hudS,0,0);banner(touchSeen?'PUT IT WHERE?':'PUT IT WHERE? '+bn('a')+' PLACE · '+bn('b')+' CANCEL',VH-40,dPlaceOK()?'#a8f080':'#ff8a7a')}}})();
function buildDenChest(){const b=new MB();b.box(0,5,0,20,10,12,'#8a5a3a','#a87a48');b.box(0,10.6,0,21,1.4,13,'#6a4028');for(const u of[-7,7])b.box(u,5,6.2,2,10.4,.4,'#c8a040');b.box(0,7,6.4,3,3,.4,'#e8c060');
 b.box(-4,12,0,6,2,4,'#e84a5f');b.box(4,12,2,4,1.4,3,'#58a8f8');MESH.dchest=b.done();buildDenLook()}
