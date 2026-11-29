/* =====================================================================
   OUTDOOR CAT — THE WILD PLACES AFTER DARK
   When night falls on a trip, six of the wild places change:
     THE WILDFLOWER MEADOW  fireflies, and the moonflowers open
     THE JUNK LOT           the raccoon swap meet, round a dropped flashlight
     THE BIRD TREE          the owls are home; pellets under the branches
     THE MUDDY POND         the frogs sing, and the moon on the water shows
                            what is shining in the mud
     THE CAMPSITE           the campers are back: a big fire, s'mores
     THE ROCK PILE          one of the rocks glows. It fell from the sky.
   Each has its own night-only thing to search, with rarer finds. The
   first time you see one it goes in the book (+30 XP); all six, a badge.
   ===================================================================== */
'use strict';
Object.assign(ITEMS,{
 moonpetal:{n:'MOONFLOWER PETAL',v:26,r:1,c:'#e8f0ff',k:'soft',d:'Only opens at night. Glows a little in your mouth.'},
 owlfeather:{n:'OWL FEATHER',v:40,r:2,c:'#c8a878',k:'soft',d:'Makes no sound at all when you drop it. Try it.'},
 moonstone:{n:'MOONSTONE',v:62,r:2,c:'#d8e8ff',k:'shiny',d:'Found where the moon touches the pond. Probably a coincidence.'},
 marshmallow:{n:'MARSHMALLOW',v:9,r:0,c:'#fff8f0',k:'food',d:'Toasted on one side. The campers will not miss one.'},
 meteorite:{n:'METEORITE',v:90,r:2,c:'#5a5a6a',k:'curio',d:'A small black rock from very far away. Still a little warm.'},
 firefly:{n:'FIREFLY JAR',v:30,r:1,c:'#e8f070',k:'curio',d:'Somebody caught them and left the lid loose. Let them go at home.'}});
Object.assign(CONT,{
 moonflowers:{n:'MOONFLOWERS',t:1.4,n0:1,n1:2,table:[['moonpetal',6],['firefly',2],['moss',2],['bead',1]]},
 swapmeet:{n:'THE RACCOON SWAP MEET',t:2.2,n0:2,n1:2,table:[['watch',2],['earring',2],['compass',1],['ring',1],['medal',1],['shades',3],['coin',4],['key',3]]},
 pellets:{n:'OWL PELLETS',t:1.8,n0:1,n1:2,table:[['owlfeather',4],['skull',3],['bones',3],['button',1]]},
 moonmud:{n:'MOON ON THE WATER',t:2.4,n0:1,n1:1,table:[['moonstone',3],['seaglass',3],['fossil',1],['ring',.5]]},
 smores:{n:"THE CAMPERS' S'MORES",t:1.6,n0:1,n1:2,table:[['marshmallow',6],['hotdog',3],['jerky',2],['flannel',1]]},
 skyrock:{n:'THE GLOWING ROCK',t:3,loud:1,n0:1,n1:1,table:[['meteorite',4],['geode',2]]}});
const NWILD={meadow:{n:'FIREFLIES AT THE MEADOW',k:'moonflowers',dx:0,dy:-30},junk:{n:'THE RACCOON SWAP MEET',k:'swapmeet',dx:-40,dy:-40},birdtree:{n:'THE OWLS ARE HOME',k:'pellets',dx:-20,dy:-24},
 pond:{n:'THE FROG CHORUS',k:'moonmud',dx:0,dy:0},camp:{n:'THE CAMPERS ARE BACK',k:'smores',dx:30,dy:44},rockpile:{n:'THE ROCK THAT FELL',k:'skyrock',dx:-6,dy:-60}};
BADGES.push(['nightwild','AFTER DARK','See all six wild places at night.',()=>Object.keys(NWILD).every(id=>SV.wildNight&&SV.wildNight[id]),'#8a9ae8']);
/* night falls: the night-only things appear */
function nwSpot(P){const N=NWILD[P.id],d=P.R/200;if(P.id==='pond'){const w=P.water;return nbWalkable(CITY,w.x+w.r+16,w.y+10)}return nbWalkable(CITY,P.x+N.dx*d,P.y+N.dy*d)}
function nwTick(dt){if(!RUN||RUN.inside||RUN.M!==CITY||!CITY.wilds)return;if(!night())return;
 if(!RUN.nw){RUN.nw={};for(const P of CITY.wilds){if(!NWILD[P.id])continue;const p=nwSpot(P),c={kind:NWILD[P.id].k,x:p[0],y:p[1],ry:0,id:'nw'+P.id,nw:P.id};RUN.cont.push(c);RUN.nw[P.id]=c}}
 const P=anyPlayerWild();if(P&&NWILD[P.id]){const S=SV.wildNight||(SV.wildNight={});if(!S[P.id]){S[P.id]=1;if(typeof cineWild==='function')cineWild(P,'AFTER DARK: '+NWILD[P.id].n,'SOMETHING HERE ONLY HAPPENS AT NIGHT.','night:'+P.id);const up=addXP(30);say('AFTER DARK: '+NWILD[P.id].n+'.'+(up?' · LEVEL '+SV.lvl+'!':''),4,'#8a9ae8');snd(392,.12,0,'triangle');setTimeout(()=>snd(523,.16,0,'triangle'),140);svSave()}}
 /* the frogs */
 const pd=CITY.wilds.find(p=>p.id==='pond');if(pd&&!coop()&&Math.hypot(C.x-pd.x,C.y-pd.y)<pd.R+160){RUN.frogT=(RUN.frogT||0)-dt;if(RUN.frogT<=0){RUN.frogT=R(.3,1.1);const f=R(140,220);snd(f,.08,f*.7,'square',.012)}}}
(()=>{const lu=lootUpdate;lootUpdate=function(dt){lu(dt);nwTick(dt)}})();
/* what it looks like */
(()=>{const dl=drawLoot;drawLoot=function(){dl();if(!RUN||!RUN.nw||RUN.inside||RUN.M!==CITY)return;
 for(const id in RUN.nw){const c=RUN.nw[id];if(seen(c.x,c.y))drawCont(c)}
 for(const P of CITY.wilds){if(!NWILD[P.id]||(!seen(P.x,P.y)&&Math.hypot(P.x-CAM.x,P.y-CAM.z)>P.R+300))continue;const d=P.R/200;
  if(P.id==='meadow')for(let k=0;k<26;k++){const a=k*2.399,rr=P.R*.8*Math.sqrt((k+.5)/26),fx=P.x+Math.cos(a)*rr+Math.sin(time*.6+k)*12,fy=P.y+Math.sin(a)*rr+Math.cos(time*.5+k*1.3)*10,on=.5+.5*Math.sin(time*3+k*1.7);if(seen(fx,fy))sprite(fx,6+Math.sin(time*1.3+k)*4,fy,2+on*1.6,hex('#e8f070'),.3+.7*on,true)}
  if(P.id==='junk'){const c=RUN.nw.junk;sprite(c.x,3,c.y-6,10,hex('#fff4c0'),.35,true);for(let k=0;k<3;k++){const a=k*2.1+.4,x=c.x+Math.cos(a)*18,z=c.y+Math.sin(a)*14;if(!seen(x,z))continue;shadow(x,z,5);drawBeast(ANI.raccoon,'swap'+k,x,z,Math.atan2(c.x-x,c.y-z)+Math.sin(time+k)*.2,{scale:FOES.raccoon.sc,atk:-1})}}
  if(P.id==='birdtree')for(const[a,h,l]of[[.4,50,30],[2.2,62,26],[3.9,74,22]]){const x=P.x+Math.cos(a)*l*.7,z=P.y-Math.sin(a)*l*.7;if(!seen(x,z))continue;mPush();mT(x,h+l*.5+4,z);mRY(Math.atan2(C.x-x,C.y-z));mS(1.04);draw(MESH.owl);mPush();mT(1.6,1,-.5);mRZ(.15);draw(MESH.owlW);mPop();mPush();mS(-1,1,1);gl.frontFace(gl.CW);mT(1.6,1,-.5);mRZ(.15);draw(MESH.owlW);gl.frontFace(gl.CCW);mPop();mPop();
   if(Math.sin(time*.7+a)>.97)sprite(x,h+l*.5+8,z,1.6,hex('#ffe070'),1,true)}
  if(P.id==='pond'){const w=P.water;sprite(w.x+w.r*.3,.6,w.y-w.r*.2,w.r*.35,hex('#e8f0ff'),.35+.1*Math.sin(time),true);for(let k=0;k<5;k++){const a=k*1.25,x=w.x+Math.cos(a)*w.r*.8,z=w.y+Math.sin(a)*w.r*.8;if(seen(x,z)){shadow(x,z,2,.4);mPush();mT(x,.8,z);mS(2.4,1.4+.6*Math.max(0,Math.sin(time*5+k*2)),2.4);drawT(MESH.sph,{c:hex('#4a8a3a')});mPop()}}}
  if(P.id==='camp'&&P.fire){const f=P.fire;sprite(f.x,8,f.y,24,hex('#ff9a40'),.4,true);for(let k=0;k<7;k++){const t=(time*1.6+k/7)%1;sprite(f.x+Math.sin(time*6+k)*2.4,3+t*16,f.y,5-t*3,hex(k%2?'#ffd040':'#ff6020'),1-t,true)}
   for(let k=0;k<2;k++){const a=k*2.6+1.2,x=f.x+Math.cos(a)*20*d+6,z=f.y+Math.sin(a)*20*d;if(!seen(x,z))continue;shadow(x,z,6);drawCast(k?'P3':'P2',x,z,Math.atan2(f.x-x,f.y-z),{id:'camper'+k})}}
  if(P.id==='rockpile'){const c=RUN.nw.rockpile;if(!RUN.looted[c.id]){sprite(c.x,4,c.y-8,9+Math.sin(time*2)*1.5,hex('#a0c8ff'),.5,true);sprite(c.x,6,c.y-8,3,hex('#ffffff'),.8,true)}}}}})();
/* the town map: after dark, a moon on each night spot */
(()=>{const hm=hudMap;hudMap=function(){hm();if(!RUN||!RUN.nw||!CITY.wilds)return;const M=CITY,top=22,AH=VH-top-20,LW=Math.min(190,VW*.36),AW=VW-LW-28,k0=Math.min(AH/M.h,AW/M.w),k=mapZ?k0*4:k0;
 const ox=10+(mapZ?AW/2-mapC[0]*k:(AW-M.w*k)/2),oy=top+(mapZ?AH/2-mapC[1]*k:(AH-M.h*k)/2);hx.save();hx.beginPath();hx.rect(10,top,AW,AH);hx.clip();
 for(const P of M.wilds){if(!NWILD[P.id]||!wildHave(P.id))continue;const x=ox+P.x*k+7,y=oy+P.y*k-7;hx.fillStyle='#e8f0ff';hx.beginPath();hx.arc(x,y,3.4,0,6.283);hx.fill();hx.fillStyle='#0c0814';hx.beginPath();hx.arc(x+1.6,y-1,3,0,6.283);hx.fill()}hx.restore()}})();
(()=>{const ml=mapLegend;mapLegend=function(){const L=ml();if(RUN&&RUN.nw){const i=L.findIndex(e=>e[0]==='wild');L.splice(i+1,0,['moon','AFTER DARK: '+Object.keys(NWILD).filter(id=>SV.wildNight&&SV.wildNight[id]).length+'/6 SEEN','#e8f0ff'])}return L}})();
(()=>{const lg=legendGlyph;legendGlyph=function(k,x,y,c){if(k==='moon'){hx.fillStyle=c;hx.beginPath();hx.arc(x,y,3.6,0,6.283);hx.fill();hx.fillStyle='#0c0814';hx.beginPath();hx.arc(x+1.6,y-1,3.2,0,6.283);hx.fill();return}return lg.apply(this,arguments)}})();
function buildNightWild(){let b;const P=(k,f)=>{b=new MB();f(b);PROP[k]=b.done()};
 P('moonflowers',b=>{for(let k=0;k<7;k++){const a=k*.9;b.box(Math.cos(a)*5,3,Math.sin(a)*5,.8,6,.8,'#3a7a3a');b.box(Math.cos(a)*5,6.4,Math.sin(a)*5,3.4,1.2,3.4,'#f0f4ff','#ffffff')}});
 P('swapmeet',b=>{b.box(0,1.4,0,22,1,14,'#8a5a3a','#a87a48');b.box(-5,2.6,-2,4,1.6,3,'#e8b838');b.box(1,2.6,2,3,1.4,2,'#c8d0d8');b.box(6,2.6,-3,2,2,2,'#7ad8c8');b.cyl(-8,2,4,1.4,1.4,6,6,'#2a2a30');b.box(-4,2.6,4,3,1,2,'#30343c')});
 P('pellets',b=>{for(let k=0;k<4;k++)b.sph(Math.cos(k*1.6)*3,1.2,Math.sin(k*1.6)*3,1.8,1.2,1.4,6,3,'#7a6a58','#9a8a70')});
 P('moonmud',b=>{b.sph(0,.3,0,7,1,6,8,3,'#4a3a28','#6a5a40');b.box(1,1,0,2,.8,1.4,'#d8e8ff')});
 P('smores',b=>{b.box(0,2,0,12,1,7,'#6a4828','#8a6038');for(let k=0;k<3;k++){b.box(-3+k*3,3,0,2,.6,2,'#8a4a2a');b.box(-3+k*3,3.8,0,1.8,1.2,1.8,'#fff8f0')}});
 P('skyrock',b=>{b.sph(0,3,0,5,4,5,7,4,'#3a3a48','#5a5a6a');b.sph(0,5,0,2,2,2,6,4,'#a0c8ff')})}
