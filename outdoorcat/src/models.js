/* =====================================================================
   OUTDOOR CAT — models
   Chunky low-poly, built from boxes, balls and cones like Rootdeep 64.
   Will, Erin, Marcus and Louie are the same figures as in Rootdeep 64
   (same colours, same rig). Every four-legged animal here - the cat,
   alley cats, raccoons, squirrels, the dog - is hung on Louie's rig,
   so they all trot, pounce, flinch and sit with the same animation code.
   ===================================================================== */
'use strict';
const MESH={},CAST={},ANI={},PROP={},DM={};let TEXGLOW=null,TEXGROUND=null;
const K='#282038',SKIN='#f8dcb0',BOOT='#583828';
function buildMeshes(){let b;
 b=new MB();b.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],'#ffffff',0,0,0,[0,0,1,0,1,1,0,1]);MESH.quad=b.done();
 {const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);TEXGLOW=mkTex(c,true)}
 {const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),rnd=seeded(3);x.fillStyle='#e6e6e6';x.fillRect(0,0,64,64);
  for(let i=0;i<420;i++){const v=200+rnd()*55|0;x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(rnd()*64|0,rnd()*64|0,1+rnd()*3|0,1+rnd()*2|0)}TEXGROUND=mkTex(c)}
 b=new MB();for(let i=0;i<14;i++){const a0=i/14*6.2832,a1=(i+1)/14*6.2832;b.p(0,0,0,0,1,0,[1,1,1]);b.p(Math.cos(a1),0,Math.sin(a1),0,1,0,[1,1,1]);b.p(Math.cos(a0),0,Math.sin(a0),0,1,0,[1,1,1])}MESH.disc=b.done();
 b=new MB();for(let i=0;i<20;i++){const a0=i/20*6.2832,a1=(i+1)/20*6.2832,r=.84;b.quad([Math.cos(a1)*r,0,Math.sin(a1)*r],[Math.cos(a1),0,Math.sin(a1)],[Math.cos(a0),0,Math.sin(a0)],[Math.cos(a0)*r,0,Math.sin(a0)*r],'#ffffff')}MESH.ring=b.done();
 b=new MB();for(let i=0;i<8;i++){const a0=-1+i/8*2,a1=-1+(i+1)/8*2,r=.5,f0=[.4,.4,.4],f1=[1,1,1];b.quad([Math.sin(a0)*r,0,Math.cos(a0)*r],[Math.sin(a0),0,Math.cos(a0)],[Math.sin(a1),0,Math.cos(a1)],[Math.sin(a1)*r,0,Math.cos(a1)*r],f0,f1,f1,f0)}MESH.arc=b.done();
 b=new MB();b.box(0,0,0,1,1,1,'#ffffff');MESH.cube=b.done();
 b=new MB();b.sph(0,0,0,1,1,1,8,6,'#ffffff');MESH.sph=b.done();
 b=new MB();b.cyl(0,0,0,1,1,1,8,'#ffffff');MESH.cyl=b.done();
 buildCast();buildAnimals();buildProps();buildDecor();buildTraffic();buildNeighbors();buildGood();buildWeather();buildLoot();buildIndoors();buildTeam();buildSouth();buildStorm();buildHeist();buildWaterworks();buildSite();buildEscape();buildLF();buildWilds();buildCraft();buildNightWild();buildHomeUp();buildDenChest();
 for(const M of[HOME,CITY])buildMap(M)}

/* ---------- the people: the engine's rig and proportions, rounder parts (still low-poly) ---------- */
human=function(o){const m={},sk=o.skin||SKIN,sl=o.sleeve||o.top,sl2=o.sleeve2||o.top2||o.top;let b;
 b=new MB();if(o.dress)b.cyl(0,-4.1,0,6,4.2,5.7,10,o.top,o.top2);else{b.sph(0,1.3,0,4.3,1.7,2.7,8,4,o.pant,o.pant);if(o.belt)b.cyl(0,1.75,0,4.4,4.4,1.1,10,o.belt,o.belt)}m.pelvis=b.done();
 b=new MB();if(o.dress)b.cyl(0,-.7,0,4.3,3.8,5.7,10,o.top,o.top2);else{b.sph(0,2.6,0,4.4,3,2.8,10,6,o.top,o.top2);for(const sx of[-1,1])b.sph(sx*3.5,4.3,0,1.7,1.4,1.7,6,4,o.top,o.top2)}m.chest=b.done();
 b=new MB();b.cyl(0,-3.2,0,1.3,1.2,3.3,7,sl,sl2);m.uarm=b.done();
 b=new MB();b.cyl(0,-2.6,0,1.2,1.05,2.7,7,sl,sl2);b.sph(0,-2.9,0,1.6,1.6,1.6,6,4,sk);m.farm=b.done();
 b=new MB();b.cyl(0,-3.3,0,1.6,1.45,3.3,7,o.pant2||o.pant,o.pant);m.thigh=b.done();
 b=new MB();b.cyl(0,-2.6,0,1.45,1.35,2.7,7,o.pant,o.pant);b.sph(0,-2.6,.55,1.7,.95,2.2,7,4,o.boot||BOOT,o.boot||BOOT);m.shin=b.done();
 for(const eyes of['o','k','h']){b=new MB();b.sph(0,4.6,0,5,4.8,4.8,8,6,shade(sk,.86),sk);
  if(!o.noeyes)for(const sx of[-1,1]){if(eyes==='k')b.box(sx*1.9,4.3,4.6,1.4,.35,.5,K);else if(eyes==='h'){b.xf(sx*1.9-.35,4.6,4.6,0,0,.7).box(0,0,0,.9,.32,.4,K).rst();b.xf(sx*1.9+.35,4.6,4.6,0,0,-.7).box(0,0,0,.9,.32,.4,K).rst()}else{b.box(sx*1.9,4.5,4.5,1.2,1.8,.7,K);b.box(sx*1.9+.2,5.1,4.85,.4,.4,.2,'#ffffff')}}
  o.head(b);const hm=b.done();if(eyes==='k')m.headK=hm;else if(eyes==='h')m.headH=hm;else m.head=hm}return m};
/* ---------- the people, and Louie (as in Rootdeep 64's models.js) ---------- */
function buildCast(){let b;
 CAST.WILL=human({top:'#30a898',top2:'#78e0c8',pant:'#2a8a7c',belt:'#583828',head:b=>{b.sph(0,6.4,-.2,5.5,3.9,5.4,8,5,'#9a5a2c','#c88848');b.box(0,5.5,4.7,7.2,1,3.2,'#9a5a2c','#c88848');b.sph(0,10,0,.9,.9,.9,5,3,'#c88848')}});
 CAST.ERIN=human({dress:1,top:'#9070d0',top2:'#c0a8f0',pant:SKIN,sleeve:'#9070d0',sleeve2:'#c0a8f0',head:b=>{b.sph(0,5.6,-1.1,5.7,5.4,5.3,8,6,'#b84828','#e87848');b.box(0,1.2,-3.8,8.4,7.6,2.6,'#b84828','#e87848');b.box(-4.6,3,1,1.5,5.5,3,'#b84828','#e87848');b.box(4.6,3,1,1.5,5.5,3,'#b84828','#e87848')}});
 CAST.MARCUS=human({top:'#e88020',top2:'#f8c060',pant:'#3a3a48',sleeve:'#e8e0d0',sleeve2:'#ffffff',head:b=>{b.sph(0,6.5,-.2,5.4,3.8,5.3,8,5,'#284878','#5080b8');b.box(0,5.6,4.9,7.4,1,3.6,'#284878');b.box(0,1.9,3.5,6.6,3,2.8,'#704828','#8a6038');b.box(-4,3,2,1.4,3.6,2.6,'#704828');b.box(4,3,2,1.4,3.6,2.6,'#704828')}});
 const L={},o='#e89040',e='#fff0d8',k='#30201c';
 b=new MB();b.sph(0,0,0,3.9,3,6,8,6,o,'#f0a050');b.sph(0,-.2,3.6,3.5,2.9,2.8,7,5,o,'#f0a050');b.sph(0,.2,-3.8,3.6,2.9,2.7,7,5,o,'#f0a050');b.sph(0,-1.8,.6,3,1.4,4.8,7,4,e,e);b.sph(0,-.4,4.9,2.9,2.4,1.5,6,4,e,e);L.body=b.done();
 b=new MB();b.sph(0,.2,1,3.3,2.9,2.9,8,6,o,'#f0a050');b.sph(0,-1.1,4.4,1.9,1.5,1.7,6,4,e,e);b.box(-1.5,1.5,4.05,.3,.3,.2,'#ffffff');b.box(1.5,1.5,4.05,.3,.3,.2,'#ffffff');b.box(0,-.2,6.2,1.5,1.2,.9,k);b.box(-2.9,-1,2.2,.9,2.4,3,e);b.box(2.9,-1,2.2,.9,2.4,3,e);
 b.box(-1.7,1,3.9,1,1.4,.5,k);b.box(1.7,1,3.9,1,1.4,.5,k);b.cyl(-2.2,2.6,.2,1.5,0,3,4,o,k);b.cyl(2.2,2.6,.2,1.5,0,3,4,o,k);L.head=b.done();
 b=new MB();b.cyl(0,-4.4,0,1.05,.95,4.4,6,o,o);b.sph(0,-4.2,.35,1.15,.75,1.35,6,4,e,e);L.leg=b.done();
 b=new MB();b.sph(0,2,-1,1.7,2.4,2.4,6,4,o,e);b.sph(0,3.6,.4,1.4,1.4,1.6,5,3,e);L.tail=b.done();
 CAST.LOUIE=L}

/* ---------- four-legged things, on Louie's rig ---------- */
function mkCat(o){const m={},f=o.fur,f2=o.fur2||f,w=o.white||'#fff8ec',bl=o.belly||w,st=o.stripe;let b;
 /* rounder than it was, still low-poly: an oval body with a chest and hips, a round head with cheeks and a muzzle */
 const ytop=z=>2.55*Math.sqrt(Math.max(0,1-(z/6)*(z/6)));
 for(const[back,eyes]of[[0,'o'],[1,'o'],[0,'k'],[0,'h']]){
 b=new MB();b.sph(0,0,0,2.9,2.6,6,8,6,f,f2);b.sph(0,-.2,3.4,2.75,2.5,2.7,7,5,f,f2);b.sph(0,.25,-3.6,2.85,2.55,2.6,7,5,f,f2);
 b.sph(0,-1.45,.4,2.2,1.2,4.6,7,4,bl,bl);b.sph(0,-.5,4.9,2.1,1.9,1.3,6,4,bl,bl);
 if(o.patch)for(const p of o.patch)b.sph(p[1],p[2]*.9,p[3],p[4]*.55,Math.max(.6,p[5]*.5),p[6]*.55,6,4,p[0],p[0]);
 if(st){for(const z of[-3.8,-1.6,.6,2.8]){const y=ytop(z),wd=5.4*Math.sqrt(Math.max(.15,1-(z/6)*(z/6)));b.box(0,y-.12,z,wd*.66,.42,.85,st,st)}}
 if(o.collar){b.xf(0,.5,5.3,1.5708,0,0);b.cyl(0,-.65,0,2.75,2.75,1.3,10,o.collar,o.collar);b.rst();b.sph(0,-2.2,6.1,.75,.75,.45,6,4,'#ffd94d','#fff3b0')}m.body=b.done();
 b=new MB();b.sph(0,.35,1.6,3.25,2.85,2.75,8,6,f,f2);b.sph(-1.45,-.6,3.1,1.25,1,1.05,6,4,f2,f2);b.sph(1.45,-.6,3.1,1.25,1,1.05,6,4,f2,f2);b.sph(0,-1.05,3.65,1.05,.8,.95,6,4,w,w);
 b.box(0,-.35,4.4,.95,.7,.45,'#f08aa0');
 const E=o.eye||'#68d050';for(const sx of[-1,1]){if(eyes==='k')b.box(sx*1.45,.8,4.1,1.4,.3,.5,K);else if(eyes==='h'){b.xf(sx*1.45-.35,1,4.15,0,0,.7).box(0,0,0,.9,.28,.4,K).rst();b.xf(sx*1.45+.35,1,4.15,0,0,-.7).box(0,0,0,.9,.28,.4,K).rst()}else{b.box(sx*1.45,.95,4.05,1.35,1.65,.5,E);b.box(sx*1.45,.95,4.3,.5,1.4,.3,K);b.box(sx*1.25,1.45,4.42,.35,.35,.2,'#ffffff')}b.box(sx*2.35,-.85,3.75,1.5,.08,.08,'#e8e4dc');b.box(sx*2.3,-.5,3.75,1.4,.08,.08,'#e8e4dc')}
 if(back){b.cyl(-2.6,2.2,.4,1.7,0,o.torn?1:1.6,4,o.ear||f,'#f0a0b0');b.cyl(2.6,2.2,.4,1.7,0,1.6,4,o.ear||f,'#f0a0b0')}else{b.cyl(-2.05,2.45,1.4,1.45,0,o.torn?1.4:2.7,4,o.ear||f,'#f0a0b0');b.cyl(2.05,2.45,1.4,1.45,0,2.7,4,o.ear||f,'#f0a0b0')}
 if(o.hpatch)for(const p of o.hpatch)b.sph(p[1],p[2]*.95,p[3]+.3,p[4]*.6,Math.max(.6,p[5]*.6),p[6]*.6,6,4,p[0],p[0]);
 if(st){b.box(0,3,1.6,.7,.22,2.2,st,st);b.box(-1.1,2.85,2.1,.5,.22,1.4,st,st);b.box(1.1,2.85,2.1,.5,.22,1.4,st,st)}
 const hm=b.done();if(eyes==='k')m.headK=hm;else if(eyes==='h')m.headH=hm;else if(back)m.headB=hm;else m.head=hm}
 b=new MB();b.cyl(0,-4.4,0,.95,.85,4.4,6,f,f2);b.sph(0,-4.2,.35,1.05,.72,1.25,6,4,o.sock||f2,o.sock||f2);m.leg=b.done();
 b=new MB();b.xf(0,0,-1,-.18,0,0);b.cyl(0,0,0,.85,.72,4.8,7,f,f2);if(st)for(const y of[1.4,3.2])b.cyl(0,y,0,.92,.88,.8,7,st,st);b.rst();b.xf(0,4.7,-1.85,-.55,0,0);b.cyl(0,0,0,.72,.5,3,7,f2,f2);b.sph(0,3,0,.55,.7,.55,6,4,o.tip||f2,o.tip||f2);b.rst();m.tail=b.done();return m}
/* you: the coat and collar picked on the cat screen; built the first time each pair is needed */
const CATM={};
function catModel(coat,collar){const k=coat+','+collar;return CATM[k]||(CATM[k]=mkCat(Object.assign({},COATS[coat],{collar:COLLARS[collar][1]})))}
function myCat(){const c=SV.cat||{coat:0,collar:0};return catModel(c.coat,c.collar)}
function buildAnimals(){let b,m;
 /* you: orange tabby, white socks, a blue collar with a tag (placeholder look - Will hasn't said what the cat looks like) */
 ANI.cat=catModel(0,0);
 ANI.alleycat=mkCat({fur:'#4a4a58',fur2:'#70707e',belly:'#5a5a68',white:'#8a8a98',eye:'#f8d030',torn:1,sock:'#3a3a46'});
 ANI.alleycat2=mkCat({fur:'#2a2630',fur2:'#444050',belly:'#34303c',white:'#d8d0c8',eye:'#f8d030',torn:1,sock:'#fff8ec'});
 /* raccoon */
 m={};const g='#7a7a84',g2='#a4a4ae',dk='#2a2630';
 b=new MB();b.sph(0,.3,0,3.9,3.2,5.6,8,6,g,g2);b.sph(0,.5,-3.2,3.8,3.1,3,7,5,g,g2);b.sph(0,-1.9,.5,3,1.4,4.6,7,4,'#c8c4c0','#d8d4d0');m.body=b.done();
 b=new MB();b.sph(0,.4,1.5,3.4,2.7,2.6,8,6,g,g2);b.sph(0,.85,3.3,3.3,1.15,1.1,7,4,dk,dk);b.box(0,2.15,3.6,4.6,.5,.5,'#f0ece8');b.sph(0,-1,4.1,1.5,1.1,1.3,6,4,'#f0ece8','#ffffff');b.sph(0,-.6,5.3,.6,.5,.4,5,3,dk,dk);
 b.box(-1.5,.95,4.35,.6,.6,.3,'#ffffff');b.box(1.5,.95,4.35,.6,.6,.3,'#ffffff');b.sph(-2.5,3,1.1,1.3,1.4,.8,5,4,dk,g);b.sph(2.5,3,1.1,1.3,1.4,.8,5,4,dk,g);m.head=b.done();
 b=new MB();b.cyl(0,-4.4,0,1.1,.95,4.4,6,dk,dk);b.sph(0,-4.2,.4,1.2,.7,1.4,6,4,'#18141c','#2a2630');m.leg=b.done();
 b=new MB();b.xf(0,1.2,-1,-1.15,0,0);for(let i=0;i<5;i++){const r=1.6-i*.18;b.cyl(0,i*1.7,0,r,r-.12,1.7,8,i%2?dk:g,i%2?dk:g2)}b.sph(0,8.5,0,.8,.8,.8,6,4,dk,dk);b.rst();m.tail=b.done();ANI.raccoon=m;
 /* squirrel */
 m={};const s='#9a5a2a',s2='#c8843c';
 b=new MB();b.sph(0,0,0,2.5,2.5,4.6,8,6,s,s2);b.sph(0,-1,.6,1.9,1.4,3.4,7,4,'#f0d8b0','#f8e8c8');m.body=b.done();
 b=new MB();b.sph(0,.2,1.5,2.5,2.3,2.4,8,6,s,s2);for(const sx of[-1,1])b.sph(sx*1.3,-.6,2.9,1.05,.85,.9,6,4,'#f0d8b0','#f8e8c8');b.sph(0,-.3,3.8,.5,.4,.4,5,3,'#3a2018');
 b.box(-1.3,.9,3.55,.9,1.2,.4,K);b.box(1.3,.9,3.55,.9,1.2,.4,K);b.box(-1.15,1.3,3.78,.3,.3,.2,'#ffffff');b.box(1.45,1.3,3.78,.3,.3,.2,'#ffffff');b.cyl(-1.6,2.2,1,.9,0,2.2,4,s,s2);b.cyl(1.6,2.2,1,.9,0,2.2,4,s,s2);m.head=b.done();
 b=new MB();b.cyl(0,-4.4,0,.75,.65,4.4,6,s,s);b.sph(0,-4.2,.3,.85,.55,1,5,3,s2,s2);m.leg=b.done();
 b=new MB();b.sph(0,3.6,-2.4,2.8,4.6,3.2,6,5,s,s2);b.sph(0,8.6,-.8,3,3.2,3.2,6,5,s2,'#e8b060');m.tail=b.done();ANI.squirrel=m;
 /* skunk: black, one broad white stripe from nose to tail tip, a tail bigger than it is */
 m={};const sk='#1c1a22',sk2='#34303e',sw='#f4f0ea';
 b=new MB();b.sph(0,.4,0,3.3,2.8,5.3,8,6,sk,sk2);b.sph(0,.6,-3,3.3,2.8,2.8,7,5,sk,sk2);b.box(0,3.05,-.4,2.2,.5,9.4,sw,'#ffffff');m.body=b.done();
 b=new MB();b.sph(0,.1,1.7,2.6,2.3,2.5,8,6,sk,sk2);b.box(0,2.15,2,1.1,.35,3.6,sw,'#ffffff');b.sph(0,-.8,3.9,1.2,.95,1.1,6,4,sk,sk2);b.sph(0,-.4,5,.5,.4,.35,5,3,'#f08aa0');
 b.box(-1.25,.7,3.95,.8,.9,.4,'#101014');b.box(1.25,.7,3.95,.8,.9,.4,'#101014');b.box(-1.1,1.05,4.15,.28,.28,.2,'#ffffff');b.box(1.4,1.05,4.15,.28,.28,.2,'#ffffff');b.sph(-1.8,2.3,1,1,1,.7,5,3,sk);b.sph(1.8,2.3,1,1,1,.7,5,3,sk);m.head=b.done();
 b=new MB();b.cyl(0,-4.4,0,.85,.75,4.4,6,sk,sk);b.sph(0,-4.2,.3,.95,.6,1.1,5,3,sk,sk2);m.leg=b.done();
 b=new MB();b.sph(0,4.4,-2.6,3.6,5.4,3.4,7,5,sk,sk2);b.sph(0,9.2,-.6,3.8,3.6,3.6,7,5,sk2,sk);b.box(0,6.8,-1.4,1.8,9,.8,sw);b.sph(0,10.6,.2,2.2,1.6,2,6,4,sw,'#ffffff');m.tail=b.done();ANI.skunk=m;
 /* opossum: grizzled grey, white face, pink nose and a bare pink tail */
 m={};const og='#8a8890',og2='#b8b6bc';
 b=new MB();b.sph(0,.4,0,3.4,2.9,5.5,8,6,og,og2);b.sph(0,.6,-3,3.3,2.8,2.8,7,5,og,og2);b.sph(0,-1.6,.4,2.6,1.3,4.2,7,4,'#6a6870','#7a7880');m.body=b.done();
 b=new MB();b.sph(0,.1,1.4,2.5,2.2,2.4,8,6,'#e8e4e0','#ffffff');b.xf(0,-.4,3.2,1.5708,0,0);b.cyl(0,0,0,1.2,.5,2.8,6,'#f4f0ec','#ffffff');b.rst();b.sph(0,-.4,6.1,.6,.5,.45,5,3,'#f08aa0','#f8a8b8');
 b.box(-1.3,.8,3.4,.8,.8,.4,'#101014');b.box(1.3,.8,3.4,.8,.8,.4,'#101014');b.box(-1.15,1.1,3.62,.26,.26,.2,'#ffffff');b.box(1.45,1.1,3.62,.26,.26,.2,'#ffffff');b.sph(-2,2.3,.6,1.2,1.2,.5,5,3,'#2a2830');b.sph(2,2.3,.6,1.2,1.2,.5,5,3,'#2a2830');m.head=b.done();
 b=new MB();b.cyl(0,-4.4,0,.85,.75,4.4,6,'#2a2830','#2a2830');b.sph(0,-4.25,.35,1,.5,1.2,5,3,'#f0c8c8','#f8d8d8');m.leg=b.done();
 b=new MB();b.xf(0,.6,-1,-1.75,0,0);b.cyl(0,0,0,.95,.35,9,6,'#e8b0b8','#f8d0d4');b.rst();m.tail=b.done();ANI.opie=m;
 /* owl and hawk: the crow's shape, their own colours */
 for(const[k,c1,c2,face,beak]of[['owl','#6a5034','#a08058','#e8d8b0','#c89020'],['hawk','#7a4a28','#b07848','#f0e8d8','#e8c040']]){
  b=new MB();b.sph(0,0,0,3.2,3.2,5,7,5,c1,c2);b.sph(0,2.6,4,2.6,2.6,2.6,6,5,c1,c2);b.box(0,2.6,6.2,3.4,2.6,.6,face);b.xf(0,2,6.8,1.5708,0,0).cyl(0,0,0,.8,0,2.4,4,beak).rst();
  b.box(-1.1,3,6.6,1,1,.4,k==='owl'?'#f8d030':'#18141c');b.box(1.1,3,6.6,1,1,.4,k==='owl'?'#f8d030':'#18141c');if(k==='owl'){b.cyl(-1.6,4.6,4,.8,0,1.8,4,c1);b.cyl(1.6,4.6,4,.8,0,1.8,4,c1)}
  b.box(0,.2,-5.8,3.4,.8,4,c1);b.box(-1,-3.6,0,.6,2.6,.6,beak);b.box(1,-3.6,0,.6,2.6,.6,beak);MESH[k]=b.done();
  b=new MB();b.quad([0,0,-3],[11,0,-3.8],[12,0,2],[0,0,3],c1,c2,c2,c1);b.quad([0,0,-3],[0,0,3],[12,0,2],[11,0,-3.8],c1,c1,c2,c2);MESH[k+'W']=b.done()}
 b=new MB();b.box(0,1,0,6,2,6,'#6a4a2a');b.box(0,8,0,1.2,14,1.2,'#6a4a2a');b.box(0,17,0,9,8,8,'#c86a3a','#e88a50');b.xf(0,22.5,0,0,0,0).cyl(0,0,0,7.4,0,4,4,'#7a3a2a','#a04a3a').rst();b.box(0,17,4.1,2.6,2.6,.4,'#18141c');DM.birdhouse=b.done();
 b=new MB();b.box(0,1,0,6,2,6,'#3a3a40');b.cyl(0,2,0,1,.8,14,5,'#3a3a40','#5a5a62');b.sph(0,19,0,4.6,4.6,4.6,8,6,'#e8e4c8','#fffbe0');DM.moonlamp=b.done();
 /* the ice cream truck and a dropped cone */
 b=new MB();b.box(0,11,-4,21,17,40,'#f0ecf4','#ffffff');b.box(0,6.6,19,20,8,8,'#f0ecf4','#ffffff');b.box(0,9,-4,21.4,2.6,40.4,'#f070a8');b.box(0,14,-4,21.4,1.6,40.4,'#58c8f8');
  b.box(10.8,13,-6,.4,7,16,'#28303c','#5a7a9a');b.box(0,13.8,16.2,17,5,.6,'#28303c','#8ab0c8');for(const[x,z]of[[-9.2,14],[9.2,14],[-9.2,-16],[9.2,-16]])b.box(x,3,z,2.6,6,7,'#18141c');
  b.cyl(0,19.6,-6,3,0,9,6,'#d8a050','#f0c070');b.sph(0,23,-6,4,3.6,4,7,5,'#f8b8d0','#ffe0f0');b.sph(0,26,-6,2.6,2.4,2.6,6,4,'#8a5a3a','#a87050');MESH.icecream=b.done();
 b=new MB();b.xf(0,0,0,3.14159,0,0).cyl(0,-4,0,2,0,4,6,'#d8a050','#f0c070').rst();b.sph(0,4.6,0,2.4,2.2,2.4,6,4,'#f8b8d0','#ffe0f0');MESH.icone=b.done();
 b=new MB();b.cyl(0,0,0,1.2,1,1.6,6,'#3a3a40','#6a6a72');b.box(0,1.8,0,4,.6,.6,'#5a5a62');MESH.sprinkler=b.done();
 /* deer: tall, tan, a white tail; the bucks carry antlers */
 for(const buck of[0,1]){m={};const dt='#8a5a30',dt2='#b07840';
  b=new MB();b.sph(0,0,0,3.2,3,6.6,8,6,dt,dt2);b.sph(0,.2,3.8,3.1,3,3,7,5,dt,dt2);b.sph(0,.3,-4,3.1,3,2.9,7,5,dt,dt2);b.sph(0,-2.2,.4,2.4,1.1,5,7,4,'#e8dcc8','#f8ecd8');m.body=b.done();
  b=new MB();b.xf(0,0,.6,-.5,0,0).cyl(0,0,0,1.7,1.35,7,7,dt,dt2).rst();b.sph(0,5.6,2.8,2.1,2.1,3.2,8,6,dt,dt2);b.sph(0,4.9,5.6,1.3,1.2,1.5,6,4,'#6a4024','#8a5a34');b.sph(0,5.2,7,.6,.5,.4,5,3,'#18141c');
  b.box(-1.5,6.6,4.4,.9,1,.5,'#18141c');b.box(1.5,6.6,4.4,.9,1,.5,'#18141c');b.xf(-2.6,8,2,0,0,.9).cyl(0,0,0,1.2,.2,3.6,4,dt2,'#e8c8a0').rst();b.xf(2.6,8,2,0,0,-.9).cyl(0,0,0,1.2,.2,3.6,4,dt2,'#e8c8a0').rst();
  if(buck)for(const s of[-1,1]){b.xf(s*1.4,8.2,2.4,-.3,0,s*.45).cyl(0,0,0,.45,.3,6,4,'#e8dcc0','#fff4e0').rst();b.xf(s*2.6,11,3,.6,0,s*.2).cyl(0,0,0,.35,.2,3.4,4,'#e8dcc0').rst();b.xf(s*3,12,1.6,-.6,0,s*.6).cyl(0,0,0,.35,.2,3.4,4,'#e8dcc0').rst()}
  m.head=b.done();b=new MB();b.cyl(0,-6.8,0,.75,.55,6.8,6,dt,dt2);b.sph(0,-6.8,.2,.8,.5,1,5,3,'#2a1c14');m.leg=b.done();
  b=new MB();b.sph(0,1.2,-1,1.2,1.6,.8,6,4,dt,dt);b.sph(0,.8,-1.5,1,1.3,.5,6,4,'#ffffff','#ffffff');m.tail=b.done();ANI[buck?'buck':'deer']=m}
 /* BIG TOM: a huge brown tabby with a torn ear and a scar */
 ANI.tom=mkCat({fur:'#6a4a34',fur2:'#8a6448',stripe:'#3a2818',belly:'#a08060',white:'#c8b8a0',eye:'#f8d030',torn:1,sock:'#3a2818',hpatch:[['#e8c8c0',1.6,1.6,4.2,.4,2.6,.4]]});
 b=new MB();b.cyl(0,0,0,9,9,4,14,'#1c1a20','#3a3640');b.cyl(0,4,0,5.6,5.6,.3,12,'#2a2630');b.cyl(0,3,0,5.4,5.4,.8,12,'#c03a3a','#e05a5a');DM.tire=b.done();
 /* yard things the opossum hands over */
 b=new MB();b.box(0,1,0,8,2,8,'#3a3a40');b.cyl(0,2,0,1,.8,14,5,'#3a3a40','#5a5a62');b.box(0,17,0,5,6,5,'#ffe9a0','#fff8d0');b.cyl(0,20,0,4,0,3,4,'#2a2a30');DM.porchlamp=b.done();
 b=new MB();b.cyl(0,0,0,7,6,9,8,'#6a4a2a','#8a6238');b.cyl(0,9,0,5,5,.4,8,'#2a1a10');b.sph(4,10,2,1.6,1,1.6,5,3,'#c8a060','#e8c080');DM.stump=b.done();
 b=new MB();b.cyl(0,0,0,12,12,.8,10,'#787880','#a8a8b0');b.cyl(0,.6,0,10,10,.4,10,'#3a88c8','#7fc0e8');b.sph(4,1,2,1.6,.5,1,5,3,'#ff8a50');b.sph(-5,1.2,-3,2.4,.6,2.4,6,3,'#2c7028','#58b848');DM.pond=b.done();
 /* goose: a white loaf, a long neck, an orange beak, and opinions */
 b=new MB();b.sph(0,6,-.6,4.2,3.6,6.4,8,6,'#d8d4cc','#ffffff');b.sph(0,6.8,-6.4,2.8,2.2,2.4,6,4,'#c8c4bc','#f4f0ea');b.box(-1.4,1.6,0,.8,4,.8,'#f0901c');b.box(1.4,1.6,0,.8,4,.8,'#f0901c');
 b.box(-1.4,.2,.8,1.8,.4,2.4,'#f0901c');b.box(1.4,.2,.8,1.8,.4,2.4,'#f0901c');MESH.goose=b.done();
 b=new MB();b.cyl(0,0,0,1.5,1.2,9,6,'#e8e4dc','#ffffff');b.sph(0,9.6,.8,2.1,2.1,2.8,6,5,'#e8e4dc','#ffffff');b.xf(0,9.2,3.8,1.5708,0,0).cyl(0,0,0,1,.4,2.6,5,'#f0901c','#f8b040').rst();
 b.box(-1.5,10.2,1.6,.6,.6,.4,'#101014');b.box(1.5,10.2,1.6,.6,.6,.4,'#101014');MESH.gooseNeck=b.done();
 b=new MB();b.quad([0,0,-3],[0,0,3.6],[6.4,-1,2],[6,-1.6,-3.4],'#c8c4bc','#ffffff','#e8e4dc','#b8b4ac');b.quad([0,0,-3],[6,-1.6,-3.4],[6.4,-1,2],[0,0,3.6],'#c8c4bc','#b8b4ac','#e8e4dc','#ffffff');MESH.gooseW=b.done();
 /* crow */
 b=new MB();b.sph(0,0,0,3,3,5,7,5,'#18161e','#3a3848');b.sph(0,2.4,4.2,2.3,2.3,2.4,6,5,'#18161e','#34323e');b.xf(0,2.2,6,1.5708,0,0).cyl(0,0,0,.9,0,3.2,4,'#c89020','#f8c040').rst();
 b.box(-1.2,3,5.4,.8,.8,.5,'#f0f0f0');b.box(1.2,3,5.4,.8,.8,.5,'#f0f0f0');b.box(0,.4,-5.6,3.4,.8,4,'#101016');b.box(-1,-3.6,0,.5,2.6,.5,'#c89020');b.box(1,-3.6,0,.5,2.6,.5,'#c89020');MESH.crow=b.done();
 b=new MB();b.quad([0,0,-2.6],[9,0,-3.4],[10,0,2],[0,0,2.6],'#101016','#2a2834','#3a3848','#22202a');b.quad([0,0,-2.6],[0,0,2.6],[10,0,2],[9,0,-3.4],'#101016','#22202a','#3a3848','#2a2834');MESH.crowW=b.done();
 /* the King's crown: bottle caps on a wire */
 b=new MB();b.cyl(0,0,0,3.6,3.8,1.2,8,'#b8922a','#ffd94d');for(let i=0;i<6;i++){const a=i/6*6.2832;b.cyl(Math.cos(a)*3.4,1,Math.sin(a)*3.4,1.2,1.2,.5,6,'#c8c8d0','#ffffff');b.cyl(Math.cos(a)*3.4,1,Math.sin(a)*3.4,.7,0,2.2,4,'#ffd94d')}MESH.crown=b.done()}

/* ---------- things in the world ---------- */
function buildProps(){let b;
 b=new MB();b.cyl(0,0,0,5,5.6,11,8,'#70747e','#a0a4ae');for(let i=0;i<3;i++)b.cyl(0,2.5+i*3,0,5.7,5.7,.5,8,'#585c66');PROP.can=b.done();
 b=new MB();b.cyl(0,0,0,6.2,5.4,1.6,8,'#585c66','#888c96');b.box(0,2,0,2.6,1,1,'#40444e');PROP.canLid=b.done();
 b=new MB();b.box(0,6,0,10,12,9,'#2a5aa8','#4a8ae0');b.box(0,9,4.6,5,3,.4,'#ffffff');PROP.bin=b.done();
 b=new MB();b.box(0,9,0,40,18,20,'#2a6a3a','#3a9a50');b.box(0,4,10.2,34,3,.6,'#1c4a28');b.box(-21,10,0,2,3,8,'#1c4a28');b.box(21,10,0,2,3,8,'#1c4a28');for(const sx of[-17,17])for(const sz of[-8,8])b.box(sx,1,sz,4,2,3,'#18141c');PROP.dump=b.done();
 b=new MB();b.box(0,0,0,41,2,21,'#1c4a28','#2a6a3a');PROP.dumpLid=b.done();
 b=new MB();b.cyl(0,0,0,1,.8,20,5,'#6a4a2a','#8a6238');b.box(0,21,0,9,5,9,'#c8a060','#e8c888');b.cyl(0,23.5,0,8,0,5,4,'#a03a3a','#c85a4a');b.box(0,19.6,0,12,.8,12,'#8a6238');PROP.feeder=b.done();
 b=new MB();b.box(0,4,0,11,8,9,'#b88a50','#d8aa68');b.box(0,8.1,0,2.4,.3,9.2,'#e8dcb8');b.box(-2,5,4.6,4,2.6,.3,'#ffffff');PROP.pkg=b.done();
 b=new MB();b.box(0,3.4,0,11,6.8,8,'#c8964a','#e8be78');b.box(0,7,0,11.6,.8,8.6,'#a87a38');b.box(0,9.6,0,7,.8,1,'#a87a38');b.box(-3.4,8.2,0,.8,2.6,1,'#a87a38');b.box(3.4,8.2,0,.8,2.6,1,'#a87a38');b.box(0,7.3,2,10,.5,3,'#e84a5f');PROP.basket=b.done();
 b=new MB();b.box(0,8,0,13,16,11,'#3a6ac0','#6a9af0');b.box(0,16.4,0,13.6,1,11.6,'#2a4a90');b.box(0,11,5.6,9,3,.5,'#18141c');b.box(0,6,5.6,9,4,.4,'#ffffff');PROP.donate=b.done();
 b=new MB();b.box(0,5.5,0,14,11,12,'#7a5a38','#a07a4c');for(const sx of[-6.4,6.4])b.box(sx,5.5,0,1.4,11.4,12.4,'#5a4028');b.box(0,5.5,6.2,14.4,1.6,.6,'#5a4028');PROP.crate=b.done();
 b=new MB();for(let i=0;i<9;i++){const a=i*2.4,r=2+(i%4)*2.4;b.xf(Math.cos(a)*r,1.5+(i%3)*2.2,Math.sin(a)*r*.7,0,a,.3).box(0,0,0,5,3,4,['#c8c8d0','#ffd94d','#e8f0ff','#b8922a'][i%4]).rst()}b.sph(0,7.5,0,2,2,2,6,4,'#ffd94d','#fff3b0');PROP.hoard=b.done();
 b=new MB();b.cyl(0,0,0,4.6,3.6,2.4,8,'#c03a3a','#e86050');b.cyl(0,2,0,3.2,3.2,.6,8,'#8a5a30','#b07840');PROP.bowl=b.done();
 b=new MB();b.cyl(0,0,0,4.6,3.6,2.4,8,'#c03a3a','#e86050');b.cyl(0,1.9,0,3.2,3.2,.3,8,'#3a2a2a');PROP.bowlEmpty=b.done();
 b=new MB();b.box(0,0,0,3.4,3.4,3.4,'#c8c8c8','#ffffff');PROP.loot=b.done();
 b=new MB();for(let i=0;i<10;i++){const a=i/10*6.2832;b.xf(Math.cos(a)*6,.8,Math.sin(a)*6,0,-a,0).box(0,0,0,1.4,1.2,4.2,i%2?'#c8a060':'#a88040').rst()}b.box(7.5,2.5,0,1.2,5,1.2,'#6a4a2a');PROP.trap=b.done();
 /* home stations */
 b=new MB();b.box(0,1,0,16,2,16,'#8a6238','#b08850');b.cyl(0,2,0,3,3,22,8,'#c8a060','#e8c888');for(let i=0;i<6;i++)b.cyl(0,4+i*3.2,0,3.3,3.3,.7,8,'#a88040');b.box(0,25,0,13,2,13,'#8a6238','#b08850');b.sph(5,21,0,1.6,1.6,1.6,6,4,'#e84a5f','#ff8a9a');b.box(5,23.4,0,.3,2.6,.3,'#e8e0d0');PROP.scratch=b.done();
 b=new MB();b.box(0,5,0,18,10,14,'#b88a50','#d8aa68');b.box(0,5,0,16,10.4,12,'#3a2a1a');b.xf(-10.6,10,0,0,0,.9).box(0,0,0,6,.6,14,'#c89a60').rst();b.xf(10.6,10,0,0,0,-.9).box(0,0,0,6,.6,14,'#c89a60').rst();b.box(0,4,7.2,8,3,.3,'#e8dcb8');PROP.stash=b.done();
 b=new MB();b.box(0,5,0,18,10,12,'#c03a5a','#e86080');b.box(0,10.6,-5,18,1.4,2,'#a02a48');b.xf(0,14,-6.5,-.5,0,0).box(0,0,0,18,1.4,11,'#c03a5a','#e86080').rst();b.sph(-4,11.5,1,2.4,2.4,2.4,6,4,'#58a8f8','#a8d8ff');b.sph(3,11.2,-1,2,2,2,6,4,'#ffd94d','#fff3b0');b.box(0,5,6.2,5,3,.4,'#ffd94d');PROP.toybox=b.done();
 b=new MB();b.cyl(0,0,0,.9,0,7,4,'#ffffff');MESH.arrow=b.done()}

/* ---------- yard decorations ---------- */
function buildDecor(){let b;const D=(id,f)=>{b=new MB();f(b);DM[id]=b.done()};
 D('bed',b=>{b.cyl(0,0,0,10,10.6,3.4,10,'#3a6ac0','#6a9af0');b.cyl(0,3,0,7.4,7.4,.8,10,'#e8dcc8','#fff8ec')});
 D('flowers',b=>{b.box(0,1.4,0,24,2.8,10,'#6a4a2a','#8a6238');for(let i=0;i<7;i++){const x=-10+i*3.4;b.cyl(x,2.6,(i%2)*3-1.5,.4,.3,5+i%3,4,'#2c6030');b.sph(x,8.4+i%3,(i%2)*3-1.5,2,1.6,2,6,4,['#f070a8','#ffd94d','#f86050','#c0a8f0'][i%4],'#ffffff')}});
 D('bowl',b=>{b.cyl(0,0,0,6,4.6,3,8,'#e89040','#f8b860');b.cyl(0,2.6,0,4.4,4.4,.5,8,'#7fd0e8','#c8f0ff')});
 D('post',b=>{b.box(0,1,0,14,2,14,'#8a6238');b.cyl(0,2,0,2.6,2.6,34,8,'#c8a060','#e8c888');b.box(0,36,0,16,2,16,'#3a8a5a','#58b878');b.box(-6,18,0,10,1.6,10,'#3a8a5a','#58b878');b.cyl(-6,2,0,1.6,1.6,16,6,'#c8a060')});
 D('lights',b=>{for(const x of[-18,18])b.cyl(x,0,0,1,.8,26,5,'#5a3a20','#7a5230');for(let i=0;i<7;i++){const u=i/6,x=-18+u*36,y=26-Math.sin(u*3.14159)*5;b.sph(x,y,0,1.5,1.7,1.5,5,4,['#ffd94d','#f86050','#58c8f8','#a8f080'][i%4],'#ffffff')}b.box(0,23.6,0,36,.3,.3,'#282038')});
 D('bath',b=>{b.cyl(0,0,0,5,3.4,2,8,'#a8a8b0','#d0d0d8');b.cyl(0,2,0,2,2,10,8,'#b8b8c0','#e0e0e8');b.cyl(0,12,0,5,9,2.6,10,'#a8a8b0','#e0e0e8');b.cyl(0,14.2,0,7.6,7.6,.4,10,'#7fd0e8','#c8f0ff')});
 D('chime',b=>{b.cyl(0,0,0,1,.8,28,5,'#5a3a20','#7a5230');b.box(4,27,0,10,1,1,'#5a3a20');for(let i=0;i<4;i++){b.box(3+i*2.2,22-i*1.4,0,.2,9-i*2,.2,'#e8e0d0');b.cyl(3+i*2.2,17-i*.4,0,1.3,1.3,.5,6,'#c8c8d0','#ffffff')}});
 D('gnome',b=>{b.cyl(0,0,0,4,3.2,7,7,'#2a8a7c','#78e0c8');b.sph(0,9,0,3.2,3.2,3.2,7,5,'#e8c098',SKIN);b.sph(0,7.6,2,2.6,2.2,1.6,6,4,'#e8e0d0','#ffffff');b.cyl(0,10.6,0,3.6,0,7,7,'#9a5a2c','#c88848');b.box(-1.1,9.6,2.9,.7,.9,.4,K);b.box(1.1,9.6,2.9,.7,.9,.4,K)});
 D('perch',b=>{b.cyl(0,0,0,1.4,1,30,6,'#5a3a20','#7a5230');b.box(0,30,0,18,1.6,1.6,'#6a4a2a');b.box(0,1,0,8,2,8,'#5a3a20')});
 D('herbs',b=>{b.cyl(0,0,0,4.4,6,7,8,'#b85a30','#e08050');for(let i=0;i<6;i++){const a=i/6*6.28;b.sph(Math.cos(a)*3,9+i%2*2,Math.sin(a)*3,2.6,2.4,2.6,6,4,'#2c7028','#78e060')}b.sph(0,12,0,2.6,2.6,2.6,6,4,'#3c8840','#a8f080')});
 D('castle',b=>{const c='#b88a50',c2='#d8aa68';b.box(0,10,0,26,20,22,c,c2);b.box(0,5,11.2,9,10,.6,'#3a2a1a');for(const[x,z]of[[-11,-9],[11,-9],[-11,9],[11,9]]){b.box(x,14,z,8,28,8,c,c2);for(const[dx,dz]of[[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]])b.box(x+dx,29.4,z+dz,2.6,2.8,2.6,c2)}b.box(0,26,0,.6,12,.6,'#5a3a20');b.box(3,30,0,6,4,.4,'#e84a5f')});
 D('bells',b=>{for(const x of[-12,12])b.cyl(x,0,0,1,.8,22,5,'#5a3a20','#7a5230');b.box(0,21,0,24,.4,.4,'#e8e0d0');for(let i=0;i<4;i++){b.cyl(-9+i*6,15,0,2,2,4.4,7,'#a8a8b0','#e0e0e8');b.box(-9+i*6,20,0,.3,2.4,.3,'#e8e0d0')}});
 D('trophy',b=>{b.box(0,2,0,10,4,10,'#5a3a20','#7a5230');b.cyl(0,4,0,3.6,3.6,5,10,'#58a8f8','#a8d8ff');b.cyl(0,9,0,3.8,3.8,.6,10,'#c8c8d0','#ffffff');for(let i=0;i<4;i++)b.sph(0,11+i*2,-1-i*1.6,2,2,1.4,6,4,i%2?'#2a2630':'#7a7a84')});
 D('weather',b=>{b.cyl(0,0,0,1,.8,30,5,'#40444e','#70747e');b.box(0,31,0,16,.8,.8,'#c8c8d0');b.sph(8.5,31,0,2.4,1.4,.8,6,4,'#e8f0ff','#ffffff');b.box(-8,31,0,3,3,.5,'#e8f0ff');b.box(0,26,0,.8,.8,12,'#c8c8d0')});
 D('throne',b=>{b.box(0,5,0,16,6,14,'#7a2848','#a03a5c');b.box(0,13,-6,16,18,3,'#7a2848','#b04a6c');b.box(-8.4,8,0,3,8,14,'#6a2040','#8a3050');b.box(8.4,8,0,3,8,14,'#6a2040','#8a3050');for(const[x,z]of[[-6,-5],[6,-5],[-6,5],[6,5]])b.box(x,1,z,2,2,2,'#3a2a1a');b.box(0,8.6,1,12,1.4,10,'#e8c060','#ffd94d')});
 D('yarnb',b=>{b.cyl(0,0,0,6,7.4,6,9,'#c8964a','#e8be78');b.sph(-2,7.4,0,3,3,3,7,5,'#f070a8','#ffc0dc');b.sph(2.6,7,1,2.6,2.6,2.6,7,5,'#58a8f8','#a8d8ff');b.sph(.4,9,-2,2.4,2.4,2.4,7,5,'#ffd94d','#fff3b0')});
 D('acorns',b=>{for(let i=0;i<7;i++){const a=i*2.4,r=i<4?3.4:1.4,y=i<4?1.6:4.2;b.sph(Math.cos(a)*r,y,Math.sin(a)*r,1.9,2.2,1.9,6,4,'#a86a30','#c88a48');b.cyl(Math.cos(a)*r,y+1.4,Math.sin(a)*r,2,1.4,1.2,6,'#6a4020','#8a5a30')}});
 D('ftoy',b=>{b.box(0,1,0,7,2,7,'#6a4a2a');b.xf(0,2,0,0,0,.25).cyl(0,0,0,.5,.3,22,4,'#c8a060').rst();b.box(-5.6,19,0,.3,7,.3,'#e8e0d0');for(const[dx,c]of[[-1.6,'#58a8f8'],[0,'#f070a8'],[1.6,'#ffd94d']])b.sph(-5.6+dx,13.6,0,1,3,1.6,5,4,c,'#ffffff')});
 D('capline',b=>{for(let i=0;i<7;i++)b.cyl(-15+i*5,0,Math.sin(i*1.3)*1.5,2,2,.7,8,i%2?'#c8c8d0':'#ffd94d','#ffffff')});
 D('fishline',b=>{for(const x of[-16,16])b.cyl(x,0,0,1,.8,18,5,'#5a3a20','#7a5230');b.box(0,17,0,32,.3,.3,'#e8e0d0');for(let i=0;i<5;i++){const x=-12+i*6;b.box(x,13.6,0,.5,6,.5,'#e8e0d0');for(let j=0;j<3;j++)b.box(x,11.6+j*1.8,0,3-j*.6,.5,.5,'#e8e0d0');b.sph(x,16.4,0,1,1,.6,5,3,'#e8e0d0')}});buildNbDecor(D);buildSouthDecor(D);buildWwDecor(D);buildMktDecor(D)}

/* ---------- baking a map ----------
   The ground and everything standing on it are baked into tiles 700 units across; only tiles near the camera
   are drawn. The yard is one tile. Buildings are each their own mesh (they fade when the cat is behind them). */
/* the ground, as rectangles of one kind each, from the final cell grid (the trace plus OpenStreetMap) */
const GKIND=['grass','road','walk','park','lot','court','dirt','trail','water','wood'];
function groundRects(M){if(M.grects)return M.grects;const cols=M.cols,rows=M.rows,g=M.cg,seen=new Uint8Array(cols*rows),out={};for(const k of GKIND)out[k]=[];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c;if(seen[i])continue;const v=g[i];let w=1;while(c+w<cols&&w<64&&!seen[i+w]&&g[i+w]===v)w++;
  let h=1;outer:while(r+h<rows&&h<64){for(let k=0;k<w;k++){const j=(r+h)*cols+c+k;if(seen[j]||g[j]!==v)break outer}h++}
  for(let y=0;y<h;y++)seen.fill(1,(r+y)*cols+c,(r+y)*cols+c+w);out[GKIND[v]||'grass'].push(c,r,w,h)}
 return M.grects=out}
/* the town is built in 700-unit tiles, and a tile is only built (its ground, its smoothing, its props) when it is first
   needed: the ones by the camera at once, the rest a few at a time in spare frame time (mapPrefetch) */
const MAPCH=700;
function buildMap(M){const CH=MAPCH,T=new Map(),tile=(x,y,all)=>{const kx=Math.floor(x/CH),ky=Math.floor(y/CH),k=all||!M.gen?'all':kx+','+ky;let c=T.get(k);if(!c){c={g:new MB(),m:new MB(),x:(kx+.5)*CH,y:(ky+.5)*CH,kx,ky,all:k==='all',rects:[],ops:[]};T.set(k,c)}return c};
 const q=(b,x,z,X,Z,col,k)=>{const cc=shade(col,k);b.quad([x,0,Z],[X,0,Z],[X,0,z],[x,0,z],cc,cc,cc,cc,[x/40,Z/40,X/40,Z/40,X/40,z/40,x/40,z/40])};
 if(M.gen){const D=groundRects(M),S=MCELL;[['grass',GRASS],['road',ROAD],['walk',WALK],['park',PARK],['lot',LOT],['court','#4a8a7a'],['dirt','#8a6a4a'],['trail','#c4b494'],['water','#3a78a8'],['wood','#2f6e34']].forEach(([k,col])=>{const L=D[k];
   for(let i=0;i<L.length;i+=4){const x=L[i]*S,z=L[i+1]*S,X=x+L[i+2]*S,Z=z+L[i+3]*S;tile((x+X)/2,(z+Z)/2).rects.push(x,z,X,Z,col,1+(((i*7+L[i]*13)%7)-3)*.012)}});
  /* smooth the steps the pixel trace leaves: wherever two sides of a cell (and the corner between them) are another kind
     of ground, that ground takes the triangle on that corner. Diagonal streets, lot and park edges run straight; corners
     where streets meet get a rounded curb */
  M.smoothTile=(t,b)=>{const cg=M.cg,cols=M.cols,rows=M.rows,COL=[GRASS,ROAD,WALK,PARK,LOT,'#4a8a7a','#8a6a4a','#c4b494','#3a78a8','#2f6e34'].map(c=>shade(c,1)),y=.03;
   const at=(c,r)=>c<0||r<0||c>=cols||r>=rows?-1:cg[r*cols+c];let n=0;
   const c0=Math.max(0,Math.floor(t.kx*CH/S)),c1=Math.min(cols,Math.floor((t.kx+1)*CH/S)),r0=Math.max(0,Math.floor(t.ky*CH/S)),r1=Math.min(rows,Math.floor((t.ky+1)*CH/S));
   for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++){const me=cg[r*cols+c];
    for(let k=0;k<4;k++){const dx=k&1?1:-1,dy=k&2?1:-1,a=at(c+dx,r);if(a<0||a<=me||a!==at(c,r+dy)||a!==at(c+dx,r+dy))continue;
     /* how long the step is each way: run along the row while this ground has the other one beside it, same up the column */
     let nx=1,ny=1;while(nx<8&&at(c-dx*nx,r)===me&&at(c-dx*nx,r+dy)===a)nx++;while(ny<8&&at(c,r-dy*ny)===me&&at(c+dx,r-dy*ny)===a)ny++;
     const x0=c*S,x1=(c+1)*S,z0=r*S,z1=(r+1)*S,cx=dx<0?x0:x1,cz=dy<0?z0:z1,ox=dx<0?x1:x0,oz=dy<0?z1:z0;
     let p1,p2,p3;if(nx>=ny){p1=[cx,y,oz];p2=[cx,y,cz];p3=[cx-dx*nx*S,y,cz]}else{p1=[ox,y,cz];p2=[cx,y,cz];p3=[cx,y,cz-dy*ny*S]}
     if((p2[0]-p1[0])*(p3[2]-p1[2])-(p2[2]-p1[2])*(p3[0]-p1[0])>0){const t=p2;p2=p3;p3=t}
     const col=COL[a]||COL[0];b.quad(p1,p2,p3,p3,col,col,col,col,[p1[0]/40,p1[2]/40,p2[0]/40,p2[2]/40,p3[0]/40,p3[2]/40,p3[0]/40,p3[2]/40]);n++}}
   M.smoothN=(M.smoothN||0)+n}
  const b=tile(0,0,true).g,E=500;q(b,-E,-E,M.w+E,0,GRASS,.97);q(b,-E,M.h,M.w+E,M.h+E,GRASS,.97);q(b,-E,0,0,M.h,GRASS,.97);q(b,M.w,0,M.w+E,M.h,GRASS,.97)}
 else{const G=10,mg=300,cols=(M.w+mg*2)/G|0,rows=(M.h+mg*2)/G|0,grid=new Array(cols*rows).fill(M.base),b=tile(0,0).g;
  for(const p of M.paint){const c0=Math.max(0,Math.round((p.x+mg)/G)),c1=Math.min(cols,Math.round((p.x+p.w+mg)/G)),r0=Math.max(0,Math.round((p.y+mg)/G)),r1=Math.min(rows,Math.round((p.y+p.h+mg)/G));
   for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++)grid[r*cols+c]=p.c}
  for(let r=0;r<rows;r++){let c=0;while(c<cols){const col=grid[r*cols+c];let e=c+1;while(e<cols&&e-c<10&&grid[r*cols+e]===col)e++;q(b,c*G-mg,r*G-mg,e*G-mg,r*G-mg+G,col,1+(((r*7+c*13)%7)-3)*.014);c=e}}}
 for(const op of M.ops){const c=op.at?tile(op.at[0],op.at[1]):tile(0,0,true);if(c.all)op(c.m);else c.ops.push(op)}
 M.q=q;M.tiles=[...T.values()].map(c=>({x:c.x,y:c.y,kx:c.kx,ky:c.ky,all:c.all,job:c,built:false}));for(const t of M.tiles)if(t.all||!M.gen)tileBuild(M,t);
 for(const B of M.blds)B.mesh=null}
function tileBuild(M,t){if(t.built)return;const c=t.job,R=c.rects;for(let i=0;i<R.length;i+=6)M.q(c.g,R[i],R[i+1],R[i+2],R[i+3],R[i+4],R[i+5]);
 if(M.smoothTile&&!t.all)M.smoothTile(t,c.g);if(M.detailTile&&!t.all)M.detailTile(t,c.g,c.m);for(const op of c.ops)op(c.m);
 t.ground=c.g.v.length?c.g.done():null;t.mesh=c.m.v.length?c.m.done():null;t.built=true;t.job=null}
function bldMesh(B){if(!B.mesh){const b=new MB();B.fn(b);B.mesh=b.done()}return B.mesh}
/* spare time: build what the camera will need next, nearest first, a few milliseconds a frame */
function mapPrefetch(M,ms){if(!M||!M.tiles||!M.gen)return;const t0=performance.now(),cx=CAM.x,cz=CAM.z;let todo=M.pf;
 if(!todo||M.pfAt===undefined||Math.hypot(cx-M.pfAt[0],cz-M.pfAt[1])>200){M.pfAt=[cx,cz];todo=M.pf=M.tiles.filter(t=>!t.built&&Math.abs(t.x-cx)<1900&&Math.abs(t.y-cz)<1900).sort((a,b)=>Math.hypot(a.x-cx,a.y-cz)-Math.hypot(b.x-cx,b.y-cz))}
 while(todo.length&&performance.now()-t0<ms){const t=todo.shift();if(!t.built)tileBuild(M,t)}
 for(const B of bldsNear(M,cx-900,cx+900,cz-900,cz+900)){if(performance.now()-t0>=ms)break;if(!B.mesh)bldMesh(B)}}
