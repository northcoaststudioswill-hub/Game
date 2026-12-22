/* =====================================================================
   LIGHTSWARM 64 - models
   Built with Rootdeep 64's mesh builder. Will, Erin, Marcus, Ranger,
   Scout, Louie, the six sprouts and Will's bike are Rootdeep 64's own
   models, copied as they are. Derek, Mama, Corbin, Bibi, Bottie and Ruby
   are new figures made the same way (the same jointed body, their colours
   from the cartridge). The buddies, Pythorn and the meadow are new.
   ===================================================================== */
'use strict';
const MESH={};let TEXGLOW=null,TEXGRASS=null;
const K='#282038',SKIN='#f8dcb0',BOOT='#583828';
/* sprout types - Sprouts' own TYPES table */
const TYPES=[{n:'EMBER',c:'#f07830',d:'#983818',l:'#f8c070'},{n:'PEB',c:'#98a0b0',d:'#4c5466',l:'#dce2ea'},{n:'DEW',c:'#48a0f0',d:'#2050a8',l:'#b0e0f8'},
 {n:'ZIP',c:'#f0d020',d:'#806008',l:'#fff8a0'},{n:'LEAF',c:'#58c048',d:'#286028',l:'#b0f090'},{n:'LUCKY',c:'#f078c0',d:'#902868',l:'#ffc8e8'}];
const KIND={will:'WILL',erin:'ERIN',marcus:'MARCUS',derek:'DEREK',mama:'MAMA',corbin:'CORBIN',scout:'SCOUT',ranger:'RANGER',bibi:'BIBI',bottie:'BOTTIE',louie:'LOUIE',king:'KING',pip:'PIP',elder:'ELDER',points:'POINTS',grok:'GROK',fable:'FABLE',astra:'ASTRA'};
function buildMeshes(){let b;
 b=new MB();b.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],'#ffffff',0,0,0,[0,0,1,0,1,1,0,1]);MESH.quad=b.done();
 {const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);TEXGLOW=mkTex(c,true)}
 b=new MB();for(let i=0;i<40;i++){const a0=i/40*6.2832,a1=(i+1)/40*6.2832;b.p(0,0,0,0,1,0,[1,1,1]);b.p(Math.cos(a1),0,Math.sin(a1),0,1,0,[1,1,1]);b.p(Math.cos(a0),0,Math.sin(a0),0,1,0,[1,1,1])}MESH.disc=b.done();
 b=new MB();for(let i=0;i<56;i++){const a0=i/56*6.2832,a1=(i+1)/56*6.2832,r=.88;
  b.quad([Math.cos(a1)*r,0,Math.sin(a1)*r],[Math.cos(a1),0,Math.sin(a1)],[Math.cos(a0),0,Math.sin(a0)],[Math.cos(a0)*r,0,Math.sin(a0)*r],'#ffffff')}MESH.ring=b.done();
 /* a flat glow on the ground: the quad laid down, for light pools */
 b=new MB();b.quad([-1,0,1],[1,0,1],[1,0,-1],[-1,0,-1],'#ffffff',0,0,0,[0,0,1,0,1,1,0,1]);MESH.flat=b.done();
 b=new MB();b.sharp=1;b.box(0,0,0,1,1,1,'#ffffff');MESH.cube=b.done();
 b=new MB();b.sph(0,0,0,1,1,1,8,6,'#ffffff');MESH.sph=b.done();
 b=new MB();b.sph(0,0,0,1,1,1,10,6,'#ffffff');MESH.dome=b.done();
 b=new MB();b.cyl(0,0,0,1,1,1,8,'#ffffff');MESH.cyl=b.done();
 /* the meadow, one 64-unit tile: moonlit grass, drawn once into a small texture */
 {const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#3c6a3a';x.fillRect(0,0,64,64);
  let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<260;i++){x.fillStyle=['#2f5a30','#467a40','#355f34','#4f8648'][i%4];x.fillRect((rnd()*64)|0,(rnd()*64)|0,1+(rnd()*2|0),2+(rnd()*3|0))}
  for(let i=0;i<10;i++){x.fillStyle=i%2?'#5c8c50':'#6a9a58';x.fillRect((rnd()*64)|0,(rnd()*64)|0,1,1)}
  TEXGRASS=mkTex(c,false)}
 b=new MB();b.quad([0,0,64],[64,0,64],[64,0,0],[0,0,0],'#ffffff',0,0,0,[0,1,1,1,1,0,0,0]);MESH.tile=b.done();
 buildCast();buildBuds();buildBuddies();buildProps();buildRoster2();buildRoster();aliasRoster();buildWorlds();rigAll();buildThings()}

/* ---------- the cast ---------- */
const CAST={};
function buildCast(){let b;
 /* Rootdeep 64's own */
 CAST.WILL=human({top:'#30a898',top2:'#78e0c8',pant:'#2a8a7c',belt:'#583828',head:b=>{b.sph(0,6.4,-.2,5.5,3.9,5.4,8,5,'#9a5a2c','#c88848');b.box(0,5.5,4.7,7.2,1,3.2,'#9a5a2c','#c88848');b.sph(0,10,0,.9,.9,.9,5,3,'#c88848')}});
 CAST.ERIN=human({dress:1,top:'#9070d0',top2:'#c0a8f0',pant:SKIN,sleeve:'#9070d0',sleeve2:'#c0a8f0',head:b=>{b.sph(0,5.6,-1.1,5.7,5.4,5.3,8,6,'#b84828','#e87848');b.box(0,1.2,-3.8,8.4,7.6,2.6,'#b84828','#e87848');b.box(-4.6,3,1,1.5,5.5,3,'#b84828','#e87848');b.box(4.6,3,1,1.5,5.5,3,'#b84828','#e87848')}});
 CAST.MARCUS=human({top:'#e88020',top2:'#f8c060',pant:'#3a3a48',sleeve:'#e8e0d0',sleeve2:'#ffffff',head:b=>{b.sph(0,6.5,-.2,5.4,3.8,5.3,8,5,'#284878','#5080b8');b.box(0,5.6,4.9,7.4,1,3.6,'#284878');b.box(0,1.9,3.5,6.6,3,2.8,'#704828','#8a6038');b.box(-4,3,2,1.4,3.6,2.6,'#704828');b.box(4,3,2,1.4,3.6,2.6,'#704828')}});
 CAST.RANGER=human({top:'#506838',top2:'#88a060',pant:'#583828',belt:'#282038',skin:'#e8c098',head:b=>{b.cyl(0,6.7,0,8.2,8.2,.9,10,'#c8a060','#e8c888');b.cyl(0,7.4,0,4.6,3.9,3.6,8,'#c8a060','#e8c888');b.cyl(0,7.5,0,4.7,4.6,1.1,8,'#c03030')}});
 CAST.SCOUT=human({top:'#b89858',top2:'#e0c888',pant:'#8a7040',noeyes:1,head:b=>{b.sph(0,5.2,-.7,5.8,5.6,5.5,8,6,'#3c8840','#78c870');b.box(-2,4.7,4.5,2.6,2.3,.9,'#e0f8ff');b.box(2,4.7,4.5,2.6,2.3,.9,'#e0f8ff');b.box(0,4.7,4.4,1.6,.8,.7,K);b.box(-2,4.6,4.9,1,1.2,.4,K);b.box(2,4.6,4.9,1,1.2,.4,K)}});
 /* new for Lightswarm, in the same style */
 CAST.DEREK=human({top:'#1c64c8',top2:'#5a9cf0',pant:'#3a3a48',belt:'#282038',head:b=>{b.sph(0,6.5,-.2,5.4,3.8,5.3,8,5,'#1c64c8','#5a9cf0');b.box(0,5.6,4.9,7.4,1,3.6,'#f4f4f0');b.box(0,7.6,3.8,3,1.6,.6,'#f4f4f0')}});
 CAST.MAMA=human({top:'#983848',top2:'#c86070',pant:'#282038',head:b=>{b.sph(0,5.6,-1.1,5.7,5.4,5.3,8,6,'#4a2818','#7a4828');b.box(0,1.2,-3.8,8.4,7.6,2.6,'#4a2818','#7a4828');b.sph(0,9.6,-2.6,2.2,2,2.2,6,4,'#4a2818','#7a4828')}});
 CAST.CORBIN=human({top:'#202028',top2:'#46465a',pant:'#181020',sleeve:'#202028',belt:'#c02030',head:b=>{b.sph(0,7,-.4,5.4,3,5.3,8,5,'#1e1410','#3e2a20');b.box(0,8.6,3.4,5,1.6,2.4,'#1e1410','#3e2a20')}});
 CAST.BIBI=human({top:'#3a5a9a',top2:'#6a8ac8',pant:'#24304c',belt:'#f8d030',skin:'#f0d0b0',head:b=>{b.sph(0,7.2,-.8,5.5,3,5.2,8,5,'#b8b8c4','#e8e8f0');b.box(2.4,8.4,1.6,4,1.2,5,'#e8e8f0')}});
 CAST.BOTTIE=human({top:'#7050a0',top2:'#9878c8',pant:'#585070',skin:'#aab2c0',boot:'#383048',noeyes:1,head:b=>{b.box(0,4.6,4.2,7,3,1.2,'#181420');b.box(-1.8,4.6,4.9,1.6,1.4,.4,'#40a0ff');b.box(1.8,4.6,4.9,1.6,1.4,.4,'#40a0ff');b.cyl(0,9,0,.4,.4,3,4,'#585070');b.sph(0,12.3,0,1,1,1,5,3,'#f8a030')}});
 CAST.RUBY=human({top:'#f078a8',top2:'#f8a0c8',pant:'#181020',boot:'#f4f4f0',head:b=>{b.sph(0,6,-.6,5.5,4.6,5.3,8,5,'#2e1e1a','#4e342a')}});
 /* Louie: quadruped. body / head / leg / tail (Rootdeep 64's) */
 const L={},o='#e89040',e='#fff0d8',k='#30201c';
 b=new MB();b.box(0,0,0,7.6,5.8,11,o,'#f0a050');b.box(0,-2.4,.6,6,1.4,9,e);b.box(0,-.4,5,6.4,4.6,2,e);L.body=b.done();
 b=new MB();b.box(0,0,1,6.4,5.6,5.6,o,'#f0a050');b.box(0,-1.1,4.6,3.6,2.9,3,e);b.box(0,-.2,6.2,1.5,1.2,.9,k);b.box(-2.9,-1,2.2,.9,2.4,3,e);b.box(2.9,-1,2.2,.9,2.4,3,e);
 b.box(-1.7,1,3.9,1,1.4,.5,k);b.box(1.7,1,3.9,1,1.4,.5,k);
 b.cyl(-2.2,2.6,.2,1.5,0,3,4,o,k);b.cyl(2.2,2.6,.2,1.5,0,3,4,o,k);L.head=b.done();
 b=new MB();b.box(0,-2.3,0,1.9,4.6,1.9,o);b.box(0,-4.2,.2,2,.9,2.2,e);L.leg=b.done();
 b=new MB();b.sph(0,2,-1,1.7,2.4,2.4,6,4,o,e);b.sph(0,3.6,.4,1.4,1.4,1.6,5,3,e);L.tail=b.done();
 CAST.LOUIE=L;
 b=new MB();b.box(0,0,0,2.2,3.6,.5,'#181420');MESH.phone=b.done();b=new MB();b.box(0,0,0,1.8,3,.3,'#bfe8ff','#ffffff');MESH.phoneLit=b.done();
 /* BIKE LANE's bike (Rootdeep 64's) */
 b=new MB();for(const z of[-8,8]){b.xf(0,5,z,0,0,1.5708).cyl(0,-.7,0,5,5,1.4,10,'#18141c','#3a3442').cyl(0,-.9,0,2,2,1.8,6,'#c8c8d0').rst()}
 b.xf(0,7.5,0,.5,0,0).box(0,0,0,1.2,1.2,15,'#d83030','#f86050').rst();b.box(0,9.5,-3,1.2,7,1.2,'#d83030');b.box(0,13,-3.4,3.4,1.2,5,'#28222c');
 b.xf(0,10,7,-.3,0,0).box(0,0,0,1.1,9,1.1,'#c8c8d0').rst();b.box(0,14.4,5.6,9,1,1,'#28222c');b.box(0,12,9.4,5,3.4,3,'#c8a060','#e8c888');MESH.bike=b.done();
 /* the Flow Pros truck (Derek) and the Yukon (Mama): nose toward +x */
 b=new MB();b.box(-6,11,0,34,20,18,'#1c64c8','#5a9cf0');b.box(-6,8,9.2,30,6,.6,'#f4f4f0');b.box(17,8,0,14,14,17,'#f4f4f0');b.box(21,12,0,6,6,17.4,'#78b8f8');
 for(const x of[-16,14])for(const z of[-9,9])b.xf(x,3.6,z,1.5708,0,0).cyl(0,-1,0,3.6,3.6,2,8,'#181420').rst();MESH.truck=b.done();
 b=new MB();b.box(0,9,0,46,12,20,'#f4f4f0','#ffffff');b.box(-3,18,0,32,8,19,'#f4f4f0');b.box(-3,18,0,30,6,19.6,'#78b8f8');b.box(22.6,8,0,.6,4,14,'#c8c8d0');
 for(const x of[-14,14])for(const z of[-10,10])b.xf(x,4,z,1.5708,0,0).cyl(0,-1,0,4,4,2,8,'#181420').rst();MESH.yukon=b.done();
 /* Erin's paper plane (Louie rides it) */
 b=new MB();b.quad([0,0,10],[9,0,-6],[0,1,-4],[0,1,-4],'#f4f4f0');b.quad([0,0,10],[0,1,-4],[-9,0,-6],[-9,0,-6],'#f4f4f0');b.quad([0,0,10],[0,1,-4],[9,0,-6],[9,0,-6],'#d8d8e0');b.quad([0,0,10],[-9,0,-6],[0,1,-4],[0,1,-4],'#d8d8e0');b.quad([0,0,10],[0,-2,-5],[0,1,-4],[0,1,-4],'#d8d8e0');MESH.plane=b.done();
 /* the sigil stone */
 b=new MB();b.box(0,0,0,6,9,4,'#98a0b0','#dce2ea');b.box(0,1,2.1,3,3,.4,'#f8e060');MESH.sigil=b.done();
 /* berries and the gift chest */
 b=new MB();b.sph(0,2.6,0,2.4,2.4,2.4,6,4,'#c02848','#ff6a88');b.sph(2.4,2.2,1,2,2,2,6,4,'#c02848','#ff6a88');b.cyl(1,4.6,.4,.3,.2,2,4,'#2c6030');b.sph(1.8,6.4,.4,1.6,.5,.9,5,3,'#58c048');MESH.berry=b.done();
 b=new MB();b.box(0,3.6,0,12,7,8,'#8a5a28','#c89050');b.box(0,7.6,0,12.4,2.4,8.4,'#a06830','#d8a060');b.box(0,4.8,0,12.6,1.4,8.6,'#f8e060');b.box(0,4,4.4,2.2,3,.6,'#fff8c0');MESH.chest=b.done();
 /* thorn bolt (the Guardian's) and the boulder (Ranger) */
 b=new MB();b.sph(0,0,0,4,4,4,6,4,'#6a7080','#a0a8bc');MESH.rock=b.done();
 /* the lantern the keeper carries */
 b=new MB();b.box(0,0,0,2.4,3.4,2.4,'#3a2c22');b.box(0,0,0,2,2.6,2.6,'#f8e060','#fff8c0');b.box(0,2,0,1.6,.6,1.6,'#c04848');MESH.lantern=b.done();
 /* a lantern post (Ranger's) */
 b=new MB();b.cyl(0,0,0,1,1,22,6,'#5a3a20','#805030');b.box(2,21,0,8,1.4,1.4,'#5a3a20');b.box(5,18,0,4,5,4,'#3a2c22');b.box(5,18,0,3.2,4,4.4,'#f8e060','#fff8c0');MESH.post=b.done()}
/* jointed mesh set for a two-legged character (Rootdeep 64's) */
function human(o){const m={},sk=o.skin||SKIN,sl=o.sleeve||o.top,sl2=o.sleeve2||o.top2||o.top;let b;
 b=new MB();if(o.dress)b.cyl(0,-4.1,0,6,4.2,5.7,8,o.top,o.top2);else{b.box(0,1.2,0,8.2,2.6,5,o.pant);if(o.belt)b.box(0,2.2,0,8.6,1.1,5.4,o.belt)}m.pelvis=b.done();
 b=new MB();if(o.dress)b.cyl(0,-.7,0,4.3,3.8,5.7,8,o.top,o.top2);else b.box(0,2.5,0,8.4,5,5.2,o.top,o.top2);m.chest=b.done();
 b=new MB();b.box(0,-1.5,0,2.6,3.3,2.7,sl,sl2);m.uarm=b.done();
 b=new MB();b.box(0,-1.2,0,2.4,2.7,2.5,sl,sl2);b.sph(0,-2.9,0,1.6,1.6,1.6,6,4,sk);m.farm=b.done();
 b=new MB();b.box(0,-1.5,0,3,3.3,3.3,o.pant,o.pant2||o.pant);m.thigh=b.done();
 b=new MB();b.box(0,-1.2,0,2.8,2.8,3.1,o.pant);b.box(0,-2.5,.5,3.3,1.7,4.3,o.boot||BOOT);m.shin=b.done();
 b=new MB();b.hi=1;b.sph(0,4.6,0,5,4.8,4.8,8,6,shade(sk,.86),sk);
 if(!o.noeyes){b.box(-1.9,4.5,4.5,1.2,1.8,.7,K);b.box(1.9,4.5,4.5,1.2,1.8,.7,K)}
 o.head(b);m.head=b.done();return m}

/* ---------- the sprouts (Rootdeep 64's, from Sprouts' TYPES) ---------- */
const BUD=[];
function buildBuds(){for(let t=0;t<6;t++){const T=TYPES[t],b=new MB();
  if(t===1)b.box(0,3.1,0,5.6,5.6,5.6,T.d,T.c);else b.sph(0,3.2,0,3.3,3.3,3.3,7,5,T.d,T.c);
  b.sph(-.9,5,1.6,1.3,.9,1,4,3,T.l);
  b.box(-1.3,3.1,3,.9,1.6,.6,'#181020');b.box(1.3,3.1,3,.9,1.6,.6,'#181020');
  b.cyl(0,6,0,.4,.3,2.6,4,'#2c6030');b.sph(1.3,8.8,0,1.7,.5,1,5,3,'#58c048');b.sph(-1.3,8.6,0,1.7,.5,1,5,3,'#3c8840');
  if(t===3){b.box(-4,3.6,0,1.6,2.4,.5,'#ffffff');b.box(4,3.6,0,1.6,2.4,.5,'#ffffff')}
  if(t===4){b.sph(-3.6,3.4,0,1.5,2,.8,5,3,T.d,T.c);b.sph(3.6,3.4,0,1.5,2,.8,5,3,T.d,T.c)}
  if(t===5){b.box(2,4.6,2.6,.8,.8,.4,'#ffffff');b.box(-2.2,2,2.4,.7,.7,.4,'#ffffff')}
  if(t===0)b.cyl(0,8.4,0,1.1,0,2.4,5,'#f8c070','#fff3b0');
  BUD.push(b.done())}}
function drawBud(t,x,z,yaw,hop,sc,o){mPush();mT(x,hop||0,z);mRY(yaw||0);if(sc)mS(sc);draw(BUD[t],o);mPop()}
/* a soft dark patch where something touches the ground, and the long shadow the keeper's light throws off it */
function shadow(x,z,r,a){const m=GFX.q>1;mPush();mT(x,.35,z);mS(r*1.25,1,r*1.15);drawT(MESH.flat,{tex:TEXGLOW,c:BLACK,a:(a||.36)*(m?1.15:1.7),unlit:true,nocull:true});mPop();
 const K_=KEYL;if(!K_||GFX.q<1)return;const dx=x-K_.x,dz=z-K_.z,d=Math.hypot(dx,dz);if(d<7||d>K_.r)return;const f=1-d/K_.r,L=r*(1.6+d/38);mPush();mT(x+dx/d*L*.95,.4,z+dz/d*L*.95);mRY(Math.atan2(dx,dz));mS(r*(.95+d*.002),1,L*1.25);drawT(MESH.flat,{tex:TEXGLOW,c:BLACK,a:.72*Math.min(1,f*2),unlit:true,nocull:true});mPop()}

/* ---------- the buddies: built to stand about as tall as their cartridge sprite (sz), facing +z ----------
   ey = eye height and ez = eye depth, as fractions of sz, for the two glowing eyes the dark leaves on them */
const BUDDY={},BEYE={};
function buildBuddies(){let b;const eye=(id,ey,ez,ex)=>{BEYE[id]=[ey,ez,ex||.12]};
 /* CINDERCAP: an ember mushroom */
 b=new MB();b.cyl(0,0,0,3.4,2.8,7,7,'#e8d8b8','#fff0d0');b.sph(0,8,0,7.4,4.4,7.4,8,5,'#a83818','#f07030');for(let i=0;i<5;i++){const a=i*1.26;b.sph(Math.cos(a)*4.4,10.4,Math.sin(a)*4.4,1.1,.7,1.1,4,3,'#fff0c0')}BUDDY.CINDERCAP=b.done();eye('CINDERCAP',.3,.22);
 /* ZIPWIG: a quick yellow wisp of a thing with paper wings */
 b=new MB();b.sph(0,7,0,4,4.4,4,7,5,'#c09010','#f8e040');b.cyl(0,10.5,0,1.4,0,4,5,'#f8e040','#fff8a0');for(const s of[-1,1]){const a=[3*s,8,0],c=[11*s,13,-2],d=[10*s,7,-3];if(s>0){b.quad(a,d,c,c,'#ffffff');b.quad(a,c,d,d,'#e8e8f0')}else{b.quad(a,c,d,d,'#ffffff');b.quad(a,d,c,c,'#e8e8f0')}}
 b.cyl(-1.6,0,0,.6,.6,3.4,4,'#806008');b.cyl(1.6,0,0,.6,.6,3.4,4,'#806008');BUDDY.ZIPWIG=b.done();eye('ZIPWIG',.46,.24);
 /* CLOVERIMP: three-lobed clover head on a little body */
 b=new MB();b.sph(0,4,0,3.6,4,3.4,7,5,'#3c9040','#88d070');for(let i=0;i<3;i++){const a=i*2.09+1.57;b.sph(Math.cos(a)*3.2,11+Math.sin(a)*2.4,0,3.4,3.4,2.4,6,4,'#58b048','#b0f090')}b.cyl(0,7,0,.5,.5,2,4,'#286028');
 BUDDY.CLOVERIMP=b.done();eye('CLOVERIMP',.62,.15);
 /* DRIZZLET: a raindrop */
 b=new MB();b.sph(0,6,0,5.4,5.6,5.4,8,6,'#2050a8','#68b0f0');b.cyl(0,10,0,3.8,0,6.6,7,'#68b0f0','#b0e0f8');b.sph(-1.8,8.6,3.6,1.2,1.6,.8,4,3,'#d0f0ff');BUDDY.DRIZZLET=b.done();eye('DRIZZLET',.36,.3);
 /* PEBBLIT: a heavy little stone */
 b=new MB();b.box(0,6.8,0,13,12.6,12,'#4c5466','#98a0b0');b.box(0,13.6,0,9,2.4,9,'#7a8294','#b4bcc8');b.box(-6.8,6,2,3,4,3,'#4c5466');b.box(6.8,6,2,3,4,3,'#4c5466');b.box(-3,1,0,4,2,6,'#3c4456');b.box(3,1,0,4,2,6,'#3c4456');
 BUDDY.PEBBLIT=b.done();eye('PEBBLIT',.42,.3);
 /* FERNFANG: a fern-backed four-legger with white fangs */
 b=new MB();b.box(0,7,0,8,7,13,'#286028','#4c9a40');b.box(0,8,7.6,7,6,5,'#2c6830','#58a848');b.box(-1.6,5,10,1,2.4,1,'#ffffff');b.box(1.6,5,10,1,2.4,1,'#ffffff');
 for(let i=0;i<4;i++)b.xf(0,10.4,-4+i*3,-.5,0,0).cyl(0,0,0,1.6,0,5,4,'#3c8840','#a0e070').rst();
 for(const x of[-3,3])for(const z of[-4.4,4.4])b.box(x,2,z,2.2,4,2.2,'#1c4a20');BUDDY.FERNFANG=b.done();eye('FERNFANG',.48,.54);
 /* MELONKIN: a round striped melon on stubby feet */
 b=new MB();b.sph(0,8,0,7.6,7,7.6,10,6,'#2c6a2c','#58a848');for(let i=0;i<5;i++){const a=i*1.26;b.xf(Math.cos(a)*6.8,8,Math.sin(a)*6.8,0,-a,0).box(0,0,0,.6,10,2,'#a8e070').rst()}b.cyl(0,14.6,0,.6,.4,2.6,4,'#5a3a20');
 b.box(-3,1,1,3,2,4,'#286028');b.box(3,1,1,3,2,4,'#286028');BUDDY.MELONKIN=b.done();eye('MELONKIN',.42,.36);
 /* BOULDERHOUND: big stony hound */
 b=new MB();b.box(0,15,0,20,15,30,'#4c5466','#8890a2');b.box(0,19,18,15,14,12,'#5a6274','#98a0b0');b.box(0,13,24,9,6,6,'#3c4456');b.box(-6,27,15,4,6,4,'#4c5466');b.box(6,27,15,4,6,4,'#4c5466');
 for(const x of[-7,7])for(const z of[-10,10])b.box(x,4,z,6,9,6,'#3c4456');b.xf(0,20,-15,.7,0,0).box(0,0,0,3,3,9,'#5a6274').rst();BUDDY.BOULDERHOUND=b.done();eye('BOULDERHOUND',.5,.52,.1);
 /* BLOOMBOAR: a pink boar grown over with flowers, little white tusks */
 b=new MB();b.sph(0,16,0,13,12,19,10,6,'#a83868','#f078a8');b.sph(0,17,17,9,9,8,8,5,'#b84878','#f890b8');b.box(0,14,24.6,6,4.6,2,'#f8b8d0');b.box(-4,12,23,1.4,4,1.4,'#ffffff');b.box(4,12,23,1.4,4,1.4,'#ffffff');
 for(let i=0;i<7;i++){const a=i*.9,c=['#f8e060','#ffffff','#c060ff'][i%3];b.sph(Math.cos(a)*7,27+Math.sin(i*2.1)*1.4,Math.sin(a)*12-4,2.6,1.4,2.6,5,3,c,'#ffffff')}
 for(const x of[-7,7])for(const z of[-9,9])b.box(x,3,z,5,6,5,'#702848');BUDDY.BLOOMBOAR=b.done();eye('BLOOMBOAR',.44,.48,.12);
 /* LANTERNWISP: mostly glow, with a small paper lantern body */
 b=new MB();b.sph(0,10,0,4.4,5.4,4.4,7,5,'#f8c050','#fff8c0');b.box(0,15.6,0,3,1.2,3,'#c04848');b.box(0,4.2,0,2.4,1.2,2.4,'#c04848');BUDDY.LANTERNWISP=b.done();eye('LANTERNWISP',.5,.22);
 /* PYTHORN: a long dim snake. One head and one segment mesh, drawn along its own path */
 b=new MB();b.sph(0,9,4,10,8.4,13,10,6,'#3a2858','#7a58a8');b.box(0,6,15,11,4,6,'#2a1c44','#4a3470');b.cyl(-6,14,0,2.2,0,7,5,'#506838','#a0d060');b.cyl(6,14,0,2.2,0,7,5,'#506838','#a0d060');b.cyl(0,16,-4,2.4,0,8,5,'#506838','#a0d060');
 b.box(0,13,-12,5,2,8,'#c8a060','#e8c888'); /* the circus trunk lid it wears for a hat, more or less */
 MESH.pyHead=b.done();
 b=new MB();b.sph(0,7,0,8,7,8,8,5,'#2a1c44','#6a4a98');b.cyl(0,12.4,0,2,0,5,4,'#506838','#a0d060');MESH.pySeg=b.done();BEYE.PYTHORN=[.18,.34,.08]}

/* ---------- meadow props, by the cartridge's own hash: rock, stump, glowing mushroom, berry bush, flowers, old signpost ---------- */
const PROP=[];
function buildProps(){let b;
 b=new MB();b.sph(0,3,0,9,6,7,7,4,'#4c5466','#98a0b0');b.sph(6,2,3,4,3,4,6,3,'#5a6274','#a0a8bc');PROP.push(b.done());
 b=new MB();b.cyl(0,0,0,6,5.4,7,9,'#5a3a20','#7a5030');b.cyl(0,7,0,5.4,5.4,.4,9,'#c8a070','#e8c890');b.box(6,1.6,0,6,3,2.4,'#5a3a20');PROP.push(b.done());
 b=new MB();for(const [x,z,s] of[[0,0,1],[5,3,.7],[-4,4,.6]]){b.cyl(x,0,z,1*s,.8*s,5*s,5,'#e8e0d0');b.sph(x,5*s,z,3.4*s,2*s,3.4*s,6,4,'#3c88c8','#a0e8ff')}PROP.push(b.done());
 b=new MB();b.sph(0,5,0,9,6.4,8,8,5,'#1c4a20','#3c7838');for(let i=0;i<7;i++){const a=i*.9;b.sph(Math.cos(a)*7,5+Math.sin(i*1.7)*3,Math.sin(a)*6,1.3,1.3,1.3,4,3,'#c02848','#ff6a88')}PROP.push(b.done());
 b=new MB();for(let i=0;i<7;i++){const x=(i*37%11)-5,z=(i*23%9)-4;b.cyl(x,0,z,.3,.3,3+(i%3),3,'#2c6030');b.sph(x,3.4+(i%3),z,1.4,.8,1.4,5,3,['#f8e060','#ffffff','#c890ff','#f078a8'][i%4])}PROP.push(b.done());
 b=new MB();b.box(0,8,0,1.6,16,1.6,'#5a3a20','#805030');b.xf(1,13,0,0,0,.12).box(5,0,0,12,4,1,'#805030','#a07048').rst();b.box(-4,9,0,8,3,1,'#805030','#a07048');PROP.push(b.done())}
/* which props stand where: the cartridge's hash on a 72-unit grid */
function propAt(i,j){const h=hsh(i,j);if(h%5>1)return null;return{x:i*72+(h>>>4)%60,z:j*72+(h>>>10)%60,k:(h>>>16)%6,ry:(h%628)/100}}
