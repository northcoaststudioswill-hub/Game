/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — models and animation
   Same approach as Rootdeep 64's models.js / anim.js: chunky low-poly
   jointed figures, a target pose built from what the fighter is doing,
   and every joint chasing it on a spring. Will, Erin, Marcus, Ranger
   and Scout wear their Rootdeep 64 heads and colours unchanged; the
   show's cast is built from the LOOKS table in sitcom/src/stage.js.
   ===================================================================== */
'use strict';
const MESH={},WM={},FM={},OBJ={};let TEXGLOW=null,time=0,ADT=0;
const K='#282038',SKIN='#f8dcb0',BOOT='#583828';
function buildBase(){let b;
 b=new MB();b.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],'#ffffff',0,0,0,[0,0,1,0,1,1,0,1]);MESH.quad=b.done();
 {const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);TEXGLOW=mkTex(c,true)}
 b=new MB();for(let i=0;i<16;i++){const a0=i/16*6.2832,a1=(i+1)/16*6.2832;b.p(0,0,0,0,1,0,[1,1,1]);b.p(Math.cos(a1),0,Math.sin(a1),0,1,0,[1,1,1]);b.p(Math.cos(a0),0,Math.sin(a0),0,1,0,[1,1,1])}MESH.disc=b.done();
 b=new MB();for(let i=0;i<24;i++){const a0=i/24*6.2832,a1=(i+1)/24*6.2832,r=.84;
  b.quad([Math.cos(a1)*r,0,Math.sin(a1)*r],[Math.cos(a1),0,Math.sin(a1)],[Math.cos(a0),0,Math.sin(a0)],[Math.cos(a0)*r,0,Math.sin(a0)*r],'#ffffff')}MESH.ring=b.done();
 b=new MB();b.box(0,0,0,1,1,1,'#ffffff');MESH.cube=b.done();
 b=new MB();b.sph(0,0,0,1,1,1,8,6,'#ffffff');MESH.sph=b.done();
 b=new MB();b.cyl(0,0,0,1,1,1,8,'#ffffff');MESH.cyl=b.done();
 b=new MB();b.cyl(0,0,0,1,0,1,6,'#ffffff');MESH.cone=b.done();
 buildWeapons();buildObjs();for(const c of CH)FM[c.id]=buildFighter(c);for(const k in XCH){XCH[k].id=k;XCH[k].W=WCLS.fist;FM[k]=buildFighter(XCH[k])}}
/* extras: in a super's scene, never on the roster. Trump is as drawn in Knockout's WAR CRIMINAL scene. */
const XCH={
 inmate1:{n:'INMATE',col:'#f86a10',look:{skin:'#c69472',hair:'buzz',hc:'#1c140e',top:'#f86a10',top2:'#ff8a30',bot:'#f86a10',boot:'#f4f4f4'}},
 inmate2:{n:'INMATE',col:'#f86a10',look:{skin:'#f0c8a0',hair:'bald',hc:'#503828',top:'#f86a10',top2:'#ff8a30',bot:'#f86a10',boot:'#f4f4f4',acc:['beard'],w:1.14}},
 inmate3:{n:'INMATE',col:'#f86a10',look:{skin:'#8a5a3a',hair:'buzz',hc:'#181818',top:'#f4f4f4',bot:'#f86a10',boot:'#f4f4f4',s:1.08}},
 guard:{n:'GUARD',col:'#2a3a5a',look:{skin:'#f0c8a0',hair:'buzz',hc:'#3a2414',hat:'cap',hatc:'#1c2440',top:'#2a3a5a',bot:'#1c2440',acc:['stache']}},
 trump:{n:'TRUMP',col:'#f0c040',look:{skin:'#f0a868',hair:'comb',hc:'#f0c040',top:'#1c2440',bot:'#1c2440',acc:['tie'],w:1.15}}};
function shadow(x,z,r,a){mPush();mT(x,.35,z);mS(r,1,r*.92);drawT(MESH.disc,{c:BLACK,a:a===undefined?.36:a,unlit:true});mPop()}

/* ---------- weapons: held in the right hand, pointing +z ---------- */
function buildWeapons(){const W=(id,f)=>{const b=new MB();f(b);WM[id]=b.done()},st='#c8c8d0',wd='#7a4a28',gd='#f8d030';
 W('stick',b=>{b.box(0,0,7,.7,.7,14,st);b.box(0,0,15,2.4,3.8,.6,'#181420');b.box(0,0,15.4,2,3.2,.2,'#bfe8ff','#ffffff');b.box(0,0,-.4,1,1,2,K)});
 W('keyboard',b=>{b.box(0,0,6,1.1,4.6,11,'#2a2a34','#4a4a58');for(let i=0;i<4;i++)b.box(.7,0,2.4+i*2.4,.4,3.8,1.6,i%2?'#e0a820':'#e8e8f0');b.box(0,0,-.2,1,1.4,1.6,K)});
 W('rake',b=>{b.box(0,0,7.5,.8,.8,15,wd);b.box(0,0,15,5.6,.8,.8,'#586068');for(let i=-2;i<=2;i++)b.box(i*1.3,-1.2,15,.4,1.8,.5,'#8890a0')});
 W('skillet',b=>{b.box(0,0,2.4,.9,.9,5,'#181418');b.cyl(0,-.7,8.4,4,3.6,1.4,8,'#181418','#3a3640')});
 W('wrench',b=>{b.box(0,0,5,1.3,1.3,10,'#b02828','#d84848');b.box(0,0,10.6,1.6,4.6,2.2,'#8890a0','#c8c8d0');b.box(0,1.6,12.4,1.6,1.4,2,'#8890a0');b.box(0,-1.6,12.4,1.6,1.4,2,'#8890a0')});
 W('plunger',b=>{b.box(0,0,7.5,.8,.8,15,wd,'#a06a40');b.xf(0,0,15,1.5708,0,0).cyl(0,0,0,1.2,3.4,3,8,'#b02828','#d84848').rst()});
 W('mic',b=>{b.box(0,0,2.6,1.1,1.1,5,'#181420');b.sph(0,0,6.2,1.8,1.8,1.8,6,4,'#c8a020',gd)});
 W('micstand',b=>{b.box(0,0,7,.6,.6,14,st);b.sph(0,0,15,1.7,1.7,1.7,6,4,'#383840','#888890');b.cyl(0,-2.2,-1,2.4,2.4,.5,6,'#383840')});
 W('scepter',b=>{b.box(0,0,5,.9,.9,10,gd,'#fff3b0');b.sph(0,0,10.8,2,2,2,6,4,'#c03030','#ff7060');b.box(0,0,12.6,.6,2.4,.6,gd);b.box(0,0,12.6,2,.6,.6,gd)});
 W('scissors',b=>{b.xf(0,0,0,0,.14,0).box(0,0,8,.5,1.8,12,st,'#f0f0f8').rst();b.xf(0,0,0,0,-.14,0).box(0,0,8,.5,1.8,12,st,'#f0f0f8').rst();b.cyl(-1.6,-.4,0,1.5,1.5,.8,6,'#c03030');b.cyl(1.6,-.4,0,1.5,1.5,.8,6,'#c03030');b.box(0,0,2,.9,2.2,.9,gd)});
 W('bag',b=>{b.box(0,0,3,.5,.5,6,'#f0c0d0');b.box(0,0,9,4.4,5.4,6.4,'#f0a8c0','#f8d0e0');b.box(2.3,0,9,.4,2,2,'#ffffff')});
 W('carseat',b=>{b.box(0,0,2.6,.7,.7,5,'#383840');b.box(0,-1.5,8.6,5.6,2,6.4,'#404858','#606878');b.box(0,1.4,6.2,5.6,5,1.4,'#404858','#606878');b.box(0,-.2,8.6,4.4,.8,5,'#88c8f0')});
 W('rose',b=>{b.box(0,0,3.4,.4,.4,6.8,'#2c8040');b.sph(0,0,7.4,1.5,1.5,1.5,6,4,'#c02030','#ff5070');b.box(.9,0,4,1.2,.2,.8,'#58c048')});
 W('fork',b=>{b.box(0,0,3,.7,.7,6,st);for(let i=-1;i<=1;i++)b.box(i*.8,0,7.2,.4,.4,2.6,'#f0f0f8')});
 W('tireiron',b=>{b.box(0,0,5.5,.9,.9,11,'#383840','#686870');b.box(0,-.8,11,.9,2.4,1.2,'#383840')});
 W('cooler',b=>{b.box(0,0,3,.6,.6,6,'#e8e8f0');b.box(0,-2,9,5.4,4.6,7.4,'#d83030','#f06050');b.box(0,.6,9,5.6,.8,7.6,'#f0f0f8')});
 W('nozzle',b=>{b.box(0,0,6,.9,.9,12,'#181418');b.box(0,-1,13,1.6,3.4,2.4,'#c83030');b.box(0,.6,15.4,.9,.9,3.4,st)});
 W('squeegee',b=>{b.box(0,0,7.5,.7,.7,15,'#e8c040');b.box(0,0,15,6.4,.6,1.2,'#181418');b.box(0,0,15.9,6.4,.3,.8,'#58a8f8')});
 W('tripod',b=>{b.box(0,0,7,.7,.7,14,'#282830');for(const a of[-.3,.3])b.xf(0,0,0,0,a,0).box(0,-.4,2,.5,.5,4,'#282830').rst();b.box(0,0,15,2.4,3.6,.6,'#181420');b.box(0,0,15.4,2,3,.2,'#ff5070')});
 W('ringlight',b=>{b.box(0,0,3.4,.8,.8,6.8,'#282830');for(let i=0;i<10;i++){const a=i/10*6.2832;b.box(Math.cos(a)*3.6,Math.sin(a)*3.6,11,1.8,1.8,1,'#fff8d0','#ffffff')}});
 W('axe',b=>{b.box(0,0,6,1,1,12,wd);b.box(0,-2.2,10.4,.7,4.6,3.6,'#8890a0','#d8d8e0')});
 W('stopsign',b=>{b.box(0,0,5.5,.8,.8,11,st);b.xf(0,0,13.4,0,1.5708,0).cyl(0,-.3,0,4.6,4.6,.6,8,'#c82020','#e84040').rst();b.box(.5,0,13.4,.2,1,5.4,'#ffffff')});
 W('spyglass',b=>{b.box(0,0,2.4,1.5,1.5,4.8,'#8a6030');b.box(0,0,5.8,1.2,1.2,2.4,gd);b.box(0,0,7.2,1.7,1.7,.5,'#bfe8ff')});
 W('net',b=>{b.box(0,0,6.5,.6,.6,13,wd);for(let i=0;i<8;i++){const a=i/8*6.2832;b.box(Math.cos(a)*3,Math.sin(a)*3,15.4,1.4,1.4,.5,'#e8e8f0')}b.cyl(0,-3,15.4,2.6,.4,3,6,'#d8f0d8','#f0fff0',true)});
 W('trident',b=>{b.box(0,0,7,.8,.8,14,'#3f8a9a','#8adce8');b.box(0,0,14,5,.8,.8,gd);for(const x of[-2.2,0,2.2])b.xf(x,0,14.2,1.5708,0,0).cyl(0,0,0,.7,0,x?3.4:4.6,4,gd,'#fff3b0').rst()});
 W('noodle',b=>{b.xf(0,0,0,1.5708,0,0).cyl(0,0,0,1.3,1.3,15,6,'#f060a0','#f8a0c8').rst();b.xf(0,0,15,1.9,0,0).cyl(0,0,0,1.3,1.3,3,6,'#f8a0c8').rst()});
 W('halberd',b=>{b.box(0,0,7.5,.8,.8,15,wd);b.box(0,-1.8,13.6,.6,4,3.6,'#a8b8d8','#e0e8f8');b.xf(0,0,15,1.5708,0,0).cyl(0,0,0,.9,0,3.6,4,'#e0e8f8').rst()});
 W('baton',b=>{b.box(0,0,5,1.3,1.3,10,'#181418','#383840');b.box(0,0,10.4,1.8,1.8,1.4,'#383840');b.box(0,0,11.2,1.4,1.4,.3,'#fff8a0')});
 W('club',b=>{b.box(0,0,6,1.1,1.1,12,'#181418','#383840');b.box(0,-1.4,1.6,1,2.6,1,'#181418');b.box(0,0,-.3,1.4,1.4,.8,'#383840')});
 W('sock',b=>{b.box(0,0,3.4,2.2,2.2,6.8,'#e8e8f0','#ffffff');b.box(0,-1.5,7.2,2.2,4.6,2.4,'#e8e8f0','#ffffff');b.box(0,0,.6,2.4,2.4,1.2,'#c83838');b.box(0,-3.4,7.2,2.3,1.2,2.5,'#c83838')});
 W('ram',b=>{b.box(0,0,5,1.2,1.2,10,'#3a3440','#6a6070');b.xf(0,0,12,1.5708,0,0).cyl(0,-2.4,0,3,3,4.8,8,'#585060','#989098').rst();b.xf(0,0,7.5,0,0,0).cyl(0,-.4,0,2.6,2.6,.8,8,'#a03020','#ff5a4a',true).rst();b.box(0,0,14.8,3.4,3.4,.8,'#28242c')});
 W('screwdriver',b=>{b.xf(0,0,0,1.5708,0,0).cyl(0,0,0,1.5,1.3,5.4,8,'#ff2e88','#ff80b8').rst();b.box(0,0,10.5,.8,.8,10,st,'#f0f0f8');b.box(0,0,16,1.8,.4,1.6,st,'#f0f0f8')});
 W('boom',b=>{b.box(0,0,5,.7,.7,10,'#282830');b.xf(0,0,10,-.5,0,0).box(0,0,3.4,.7,.7,7,'#282830').rst();b.sph(0,3.4,16.6,2,2,2.6,6,4,'#383840','#888890');b.box(0,3.4,14.4,2.4,2.4,.5,'#ffd400')});
 W('toycar',b=>{b.box(0,0,4,3.4,2,6.4,'#e03030','#ff7060');b.box(0,1.5,3.6,3,1.4,3.4,'#e03030','#ff7060');b.box(0,1.6,5.4,2.6,1,.3,'#bfe8ff');for(const x of[-1.8,1.8])for(const z of[1.8,6.2])b.box(x,-1,z,.7,1.4,1.4,'#18141c')});
 W('bell',b=>{b.box(0,0,5,.9,.9,10,'#8a6a18',gd);b.xf(0,0,12.6,1.5708,0,0).cyl(0,-2.4,0,3.6,1.4,4.2,8,'#c8a020',gd).rst();b.sph(0,0,9.4,1,1,1,5,3,'#ff3030','#ff8080');b.box(0,0,15.4,1.2,1.2,1,gd)});
 W('stamp',b=>{b.box(0,0,3.6,1.6,1.6,7.2,wd,'#a06a40');b.sph(0,0,-.2,1.6,1.6,1.6,6,4,wd,'#a06a40');b.box(0,0,9,4.6,4.6,3.2,'#383040','#686070');b.box(0,0,10.9,4.8,4.8,.6,'#c02020','#ff4040')});
 W('ratchet',b=>{b.box(0,0,5.4,1.2,.7,10.8,st,'#f0f0f8');b.xf(0,0,12,0,1.5708,0).cyl(0,-.6,0,2.2,2.2,1.2,8,'#8890a0','#d8d8e0').rst();b.box(0,0,12,.8,1.4,1.6,'#e85838');b.box(0,0,-.3,1.4,.9,1.6,'#e85838')});
 W('table',b=>{b.box(0,0,2.6,.9,.9,5.2,'#5a3a22');b.box(0,0,6,8.4,.9,8.4,'#7a4a28','#a06a40');for(const x of[-3.6,3.6])for(const z of[2.4,9.6])b.box(x,-2.6,z,.8,5,.8,'#5a3a22')});
 W('visor',b=>{b.cyl(0,-.4,3,3.6,3.6,1.4,8,'#e8e8f0','#ffffff',true);b.box(0,-.4,6.6,6.4,.6,3.4,'#20a0a8','#60e0e8')});
 W('thumb',b=>{b.box(0,0,3.4,3.6,3.2,4.4,'#f0b890','#f8d0b0');b.box(0,1.2,8.4,2.2,2.4,6.4,'#f0b890','#f8d0b0');b.sph(0,1.2,11.8,1.2,1.3,1.2,6,4,'#f8d0b0');b.box(0,-1.4,.2,4,1,2,'#e838a8')});
 W('cane',b=>{b.box(0,0,5.5,.8,.8,11,'#5a3a22','#8a6040');b.box(0,-1,-.3,.9,2.8,.9,'#5a3a22')});
 W('walker',b=>{for(const x of[-2.8,2.8]){b.box(x,0,5,.6,.6,10,st);b.box(x,-3.4,5,.6,.6,10,st);b.box(x,-1.7,10,.6,4,.6,st)}b.box(0,0,10,6.2,.6,.6,st);b.box(0,0,1,6.2,.6,.6,st);b.sph(-2.8,-3.4,10,.9,.9,.9,5,3,'#c8e038');b.sph(2.8,-3.4,10,.9,.9,.9,5,3,'#c8e038')});
 W('purse',b=>{b.box(0,0,3,.4,.4,6,gd);b.box(0,0,8.6,2.4,4.4,5.6,'#c02868','#f060a0');b.box(1.3,.6,8.6,.3,1,1.6,gd)});
 W('hourglass',b=>{b.box(0,0,7,.8,.8,14,'#8a6a18',gd);b.xf(0,0,14.5,1.5708,0,0).cyl(0,0,0,2.2,.4,2.4,6,'#f8e8a0','#ffffff').cyl(0,2.4,0,.4,2.2,2.4,6,'#f8e8a0','#ffffff').rst()});
 W('watch',b=>{for(let i=0;i<4;i++)b.box(0,0,1.4+i*2.2,.6,.9,1.3,gd);b.xf(0,0,11.6,0,1.5708,0).cyl(0,-.5,0,3,3,1,10,gd,'#fff3b0').rst();b.box(.6,0,11.6,.2,.4,2.2,K)})}

/* ---------- things that charge across or fall out of the sky ---------- */
function buildObjs(){const O=(id,f)=>{const b=new MB();f(b);OBJ[id]=b.done()};
 /* BIKE LANE's bike, from Rootdeep 64 */
 O('bike',b=>{for(const z of[-8,8]){b.xf(0,5,z,0,0,1.5708).cyl(0,-.7,0,5,5,1.4,10,'#18141c','#3a3442').cyl(0,-.9,0,2,2,1.8,6,'#c8c8d0').rst()}
  b.xf(0,7.5,0,.5,0,0).box(0,0,0,1.2,1.2,15,'#d83030','#f86050').rst();b.box(0,9.5,-3,1.2,7,1.2,'#d83030');b.box(0,13,-3.4,3.4,1.2,5,'#28222c');
  b.xf(0,10,7,-.3,0,0).box(0,0,0,1.1,9,1.1,'#c8c8d0').rst();b.box(0,14.4,5.6,9,1,1,'#28222c')});
 O('sprout',b=>{b.sph(0,4,0,3.4,4,3.4,7,5,'#58c048','#a8f080');b.box(-1.2,4.6,3,.9,1.3,.5,K);b.box(1.2,4.6,3,.9,1.3,.5,K);b.cyl(0,7.6,0,.4,.3,2.4,4,'#2c6030');b.sph(1.3,10.2,0,1.8,.5,1,5,3,'#58c048');b.box(-1.4,.6,0,1.4,1.2,1.8,'#2c6030');b.box(1.4,.6,0,1.4,1.2,1.8,'#2c6030')});
 O('chair',b=>{b.box(0,6,0,7,.8,7,'#b8b8c0','#e0e0e8');b.box(0,11,-3.2,7,8,.8,'#b8b8c0','#e0e0e8');for(const x of[-3,3])for(const z of[-3,3])b.box(x,3,z,.7,6,.7,'#686870')});
 const car=(b,c,c2,van)=>{b.box(0,6,0,12,7,van?26:24,c,c2);b.box(0,van?13:11.5,van?-2:-1,11,van?7:5,van?20:13,c,c2);b.box(0,van?13:11.5,van?8.2:5.7,10,van?5:4,.6,'#88c8f0');
  for(const x of[-6,6])for(const z of[-8,8])b.xf(x,3,z,0,0,1.5708).cyl(0,-.8,0,3,3,1.6,8,'#18141c','#3a3442').rst();b.box(-4,6,12.2,2,1.6,.5,'#fff8a0');b.box(4,6,12.2,2,1.6,.5,'#fff8a0')};
 O('car',b=>car(b,'#28324a','#485878',false));O('van',b=>{car(b,'#e8e8f0','#ffffff',true);b.box(6.1,10,-2,.3,4,12,'#20a0a8');b.box(-6.1,10,-2,.3,4,12,'#20a0a8')});
 O('goose',b=>{b.sph(0,7,0,3.6,3.4,5.4,7,5,'#d8d8e0','#ffffff');b.cyl(0,8,3.4,1.1,.9,6,5,'#f0f0f0','#ffffff');b.sph(0,14.6,3.8,1.6,1.5,1.9,6,4,'#ffffff');b.box(0,14.4,6,1.1,.8,2.4,'#f09020');b.box(-.9,15,5,.5,.6,.4,K);b.box(.9,15,5,.5,.6,.4,K);
  b.box(-1.4,2,0,.7,4,.7,'#f09020');b.box(1.4,2,0,.7,4,.7,'#f09020');b.box(-3.8,7.6,-.4,.8,2.6,6,'#c8c8d0');b.box(3.8,7.6,-.4,.8,2.6,6,'#c8c8d0')});
 O('zuke',b=>{b.xf(0,5,0,1.5708,0,0).cyl(0,-9,0,4.4,4.8,18,8,'#2c7030','#58a848').rst();b.sph(0,5,9,4.8,4.8,3,8,4,'#58a848','#78c860');b.box(0,5,-10,1.4,1.4,2.6,'#8a6030');b.box(0,10.4,2,3.6,.4,5.6,'#2858c8')});
 /* falling things, roughly unit size, scaled when drawn */
 O('coin',b=>{b.xf(0,0,0,1.5708,0,0).cyl(0,-.12,0,1,1,.24,10,'#c8a020','#f8d030').rst()});O('cash',b=>{b.box(0,0,0,2,.9,1.1,'#208040','#60d880');b.box(0,0,0,.5,.94,1.14,'#f8d030')});
 O('button',b=>{b.cyl(0,-.5,0,1.3,1.3,.5,10,'#484858','#686878');b.cyl(0,0,0,.95,.85,.5,10,'#c02020','#ff4040')});
 O('screen',b=>{b.box(0,0,0,3.2,2,.2,'#0c0c14','#1a1a26');b.box(0,.86,.12,3.2,.28,.06,'#ff2e88');for(let i=0;i<4;i++){b.box(-.5,.4-i*.34,.12,1.8,.16,.05,'#ffffff');b.box(1.1,.4-i*.34,.12,.6,.16,.05,i%2?'#b6ff00':'#ff6a6a')}b.box(0,-1.6,0,.2,1.4,.2,'#383840')});
 O('stampo',b=>{b.cyl(0,.4,0,.34,.34,1.2,8,'#7a4a28','#a06a40');b.sph(0,1.7,0,.44,.44,.44,6,4,'#7a4a28','#a06a40');b.box(0,-.5,0,1.9,.9,1.9,'#383040','#686070');b.box(0,-1,0,2,.14,2,'#c02020','#ff4040')});
 O('toycar',b=>{b.box(0,.5,0,1,.5,2,'#e03030','#ff7060');b.box(0,.95,-.1,.9,.45,1,'#e03030','#ff7060');for(const x of[-.55,.55])for(const z of[-.6,.6])b.box(x,.2,z,.2,.42,.42,'#18141c')});
 O('cookie',b=>{b.cyl(0,-.12,0,1,1,.24,10,'#b8783a','#d8a060');for(const[x,z]of[[.3,.2],[-.4,.3],[.1,-.5],[-.2,-.1]])b.box(x,.14,z,.22,.1,.22,'#4a2a14')});
 O('chairo',b=>{b.box(0,.6,0,1,.14,1,'#8a1c2c','#c03040');b.box(0,1.2,-.45,1,1.1,.14,'#8a1c2c','#c03040');for(const x of[-.4,.4])for(const z of[-.4,.4])b.box(x,.3,z,.12,.6,.12,'#28222c')});
 O('ad',b=>{b.box(0,0,0,2.6,1.6,.16,'#fff040','#ffffa0');b.box(0,.45,.1,2,.3,.05,'#e838a8');b.box(0,-.1,.1,1.6,.2,.05,'#181020');b.box(.95,.62,.12,.3,.3,.05,'#181020')});
 O('bello',b=>{b.cyl(0,-.6,0,1,.4,1.3,8,'#c8a020','#f8d030');b.sph(0,-.7,0,.3,.3,.3,5,3,'#ff3030');b.box(0,.8,0,.3,.3,.3,'#f8d030')});
 O('yukon',b=>{b.box(0,7,0,13,8,30,'#f0f0f4','#ffffff');b.box(0,14.5,-2,12,7,22,'#f0f0f4','#ffffff');b.box(0,14.5,9.2,11,5,.6,'#88c8f0');for(const x of[-6.5,6.5])for(const z of[-10,10])b.xf(x,3.4,z,0,0,1.5708).cyl(0,-.9,0,3.4,3.4,1.8,8,'#18141c','#3a3442').rst();b.box(-4.4,7,15.2,2.2,1.8,.5,'#fff8a0');b.box(4.4,7,15.2,2.2,1.8,.5,'#fff8a0')});
 O('rock',b=>b.sph(0,0,0,1,.85,.95,6,4,'#585060','#989098'));
 O('page',b=>{b.box(0,0,0,1.5,.08,2,'#e8e8f0','#ffffff');b.box(0,.06,-.3,1,.04,.12,K);b.box(0,.06,.2,1,.04,.12,K)});
 O('star',b=>{for(let i=0;i<5;i++){const a=i/5*6.2832;b.xf(0,0,0,0,0,a).cyl(0,.2,0,.42,0,1,3,'#f8a020','#fff3b0').rst()}b.sph(0,0,0,.5,.5,.3,5,3,'#f8d030')});
 O('crown',b=>{b.cyl(0,-.4,0,1,1.06,.6,10,'#c8a020','#f8d030');for(let i=0;i<5;i++){const a=i/5*6.2832;b.cyl(Math.cos(a)*.9,.2,Math.sin(a)*.9,.25,0,.8,4,'#f8d030','#fff3b0')}});
 O('can',b=>{b.cyl(0,-.7,0,.6,.6,1.4,8,'#c8c8d0','#f0f0f8');b.cyl(0,-.3,0,.63,.63,.6,8,'#c03030')});
 O('bar',b=>{b.box(0,0,0,.3,2.4,.3,'#686878','#c8c8d8');b.box(.7,0,0,.3,2.4,.3,'#686878','#c8c8d8');b.box(-.7,0,0,.3,2.4,.3,'#686878','#c8c8d8');b.box(0,1.1,0,2,.3,.4,'#484858')});
 O('cone',b=>{b.cyl(0,-.8,0,.7,.15,1.8,8,'#f06820','#f8a040');b.box(0,-.86,0,1.8,.16,1.8,'#f06820');b.cyl(0,-.2,0,.48,.36,.4,8,'#ffffff')});
 O('tent',b=>{b.cyl(0,-.8,0,1.3,0,1.9,4,'#c86030','#f0a060');b.box(0,-.5,.75,.5,.7,.1,K)});
 O('heart',b=>{b.sph(-.45,.25,0,.6,.6,.45,6,4,'#f05888','#ff90b0');b.sph(.45,.25,0,.6,.6,.45,6,4,'#f05888','#ff90b0');b.xf(0,.2,0,3.1416,0,0).cyl(0,0,0,.95,0,1.2,6,'#f05888').rst()});
 O('bottle',b=>{b.cyl(0,-.8,0,.5,.5,1.2,6,'#e8f4ff','#ffffff');b.cyl(0,.4,0,.3,.2,.5,5,'#f0a8c0')});
 O('box',b=>{b.box(0,0,0,1.6,1.6,1.6,'#b08850','#d8b078');b.box(0,0,0,1.64,.3,1.64,'#e8e0c0')});
 O('arrow',b=>{b.box(0,0,0,.2,.2,2.6,'#8a6030');b.xf(0,0,1.3,1.5708,0,0).cyl(0,0,0,.4,0,.9,4,'#c8c8d0').rst()});
 O('thorn',b=>{b.xf(0,0,-.8,1.5708,0,0).cyl(0,0,0,.5,0,2.2,4,'#4a2c5c','#e8d8f8').rst()});
 O('wrap',b=>{b.xf(0,0,-1,1.5708,0,0).cyl(0,0,0,.6,.6,2,6,'#f0e0b0','#fff0d0').rst();b.sph(0,0,1,.55,.55,.3,5,3,'#c02030','#58c048')})}
/* how a projectile / falling thing is drawn: [mesh, size, colour, glows, spins] */
const FXS={screen:['@screen',9,null,0,0],stampo:['@stampo',9,null,0,0],toycar:['@toycar',3,null,0,0],cookie:['@cookie',3,null,0,2],chairo:['@chairo',7,null,0,0],ad:['@ad',5,null,0,1],bello:['@bello',3.4,null,0,2],coin:['@coin',2.2,null,0,2],cash:['@cash',2.4,null,0,1],button:['@button',6,null,0,0],sprout:['@sprout',.6,null,0,0],laser:['cube',[1.6,1.6,9],'#ff5070',1,0],water:['sph',[3.2,3.2,5],'#60b8f8',1,0],bullet:['cube',[1,1,3.4],'#ffd94d',1,0],heart:['@heart',3.2,null,0,1],star:['@star',3.4,null,0,2],
 box:['@box',2.6,null,0,2],bottle:['@bottle',2.8,null,0,2],page:['@page',3,null,0,2],rock:['@rock',4.4,null,0,2],bubble:['sph',[1,1,1],'#bdeffb',1,0],thorn:['@thorn',2.6,null,0,0],
 arrow:['@arrow',3.2,null,0,0],wrap:['@wrap',2.4,null,0,2],slush:['sph',[2.6,2.6,2.6],'#2868f8',1,0],can:['@can',2.6,null,0,2],redline:['cube',[1.2,.5,10],'#ff2020',1,0],
 light:['sph',[3,3,3],'#fff3b0',1,0],crown:['@crown',9,null,0,1],bar:['@bar',9,null,0,0],cone:['@cone',8,null,0,0],tent:['@tent',10,null,0,0],glitch:['cube',[9,14,9],'#ff40c0',1,3],air:['sph',[3,3,3],'#e8f8ff',1,0],root:['@thorn',7,null,0,0]};
function drawFxShape(key,x,y,z,yaw,sc,a,still,up){const F=FXS[key]||FXS.light;mPush();mT(x,y,z);mRY(yaw||0);if(up)mRX(-1.5708);
 if(still){}else if(F[4]===1)mRY(time*4);else if(F[4]===2){mRX(time*9);mRZ(time*5)}else if(F[4]===3){mS(1+Math.sin(time*50)*.3,1,1+Math.cos(time*43)*.3)}
 if(F[0][0]==='@'){mS((F[1])*(sc||1));draw(OBJ[F[0].slice(1)])}
 else{const s=F[1];mS(s[0]*(sc||1),s[1]*(sc||1),s[2]*(sc||1));drawT(MESH[F[0]],{c:hex(key==='glitch'?['#ff40c0','#40f0ff','#fff040'][(time*20|0)%3]:F[2]),a:a===undefined?.9:a,unlit:true,glow:!!F[3]})}
 mPop()}

/* ---------- fighters ---------- */
const HEADS={ /* Rootdeep 64's heads, unchanged */
 will:b=>{b.sph(0,6.4,-.2,5.5,3.9,5.4,8,5,'#9a5a2c','#c88848');b.box(0,5.5,4.7,7.2,1,3.2,'#9a5a2c','#c88848');b.sph(0,10,0,.9,.9,.9,5,3,'#c88848')},
 erin:b=>{b.sph(0,5.6,-1.1,5.7,5.4,5.3,8,6,'#b84828','#e87848');b.box(0,1.2,-3.8,8.4,7.6,2.6,'#b84828','#e87848');b.box(-4.6,3,1,1.5,5.5,3,'#b84828','#e87848');b.box(4.6,3,1,1.5,5.5,3,'#b84828','#e87848')},
 marcus:b=>{b.sph(0,6.5,-.2,5.4,3.8,5.3,8,5,'#284878','#5080b8');b.box(0,5.6,4.9,7.4,1,3.6,'#284878');b.box(0,1.9,3.5,6.6,3,2.8,'#704828','#8a6038');b.box(-4,3,2,1.4,3.6,2.6,'#704828');b.box(4,3,2,1.4,3.6,2.6,'#704828')},
 ranger:b=>{b.cyl(0,6.7,0,8.2,8.2,.9,10,'#c8a060','#e8c888');b.cyl(0,7.4,0,4.6,3.9,3.6,8,'#c8a060','#e8c888');b.cyl(0,7.5,0,4.7,4.6,1.1,8,'#c03030')},
 scout:b=>{b.sph(0,5.2,-.7,5.8,5.6,5.5,8,6,'#3c8840','#78c870');b.box(-2,4.7,4.5,2.6,2.3,.9,'#e0f8ff');b.box(2,4.7,4.5,2.6,2.3,.9,'#e0f8ff');b.box(0,4.7,4.4,1.6,.8,.7,K);b.box(-2,4.6,4.9,1,1.2,.4,K);b.box(2,4.6,4.9,1,1.2,.4,K)}};
function hairHat(b,L){const hc=L.hc||'#403020',h2=shade(hc,1.3),hat=L.hat,hC=L.hatc||'#c83838',hC2=shade(hC,1.3),A=L.acc||[];
 switch(hat?'':L.hair){case'buzz':b.sph(0,6.3,-.3,5.25,3.5,5.15,8,5,hc,h2);break;
  case'comb':b.sph(0,6.4,-.4,5.4,3.9,5.3,8,5,hc,h2);b.box(.6,8.6,2.4,6.6,1.6,4.4,hc,h2);break;
  case'bob':b.sph(0,5.8,-.9,5.7,5,5.3,8,6,hc,h2);b.box(-4.6,3.4,.6,1.5,4.6,3.4,hc);b.box(4.6,3.4,.6,1.5,4.6,3.4,hc);break;
  case'long':b.sph(0,5.6,-1.1,5.7,5.4,5.3,8,6,hc,h2);b.box(0,1,-3.8,8.4,8,2.6,hc,h2);b.box(-4.6,2.4,.6,1.5,6.4,3,hc);b.box(4.6,2.4,.6,1.5,6.4,3,hc);break;
  case'curly':for(let i=0;i<9;i++){const a=i/9*6.2832;b.sph(Math.cos(a)*3.9,7.2+(i%2),Math.sin(a)*3.9-.4,2.5,2.5,2.5,5,4,hc,h2)}b.sph(0,9,0,3.2,2.6,3.2,6,4,hc,h2);break;
  case'spike':b.sph(0,6.3,-.3,5.2,3.4,5.1,8,5,hc,h2);for(let i=0;i<6;i++){const a=i/6*6.2832;b.cyl(Math.cos(a)*2.6,8.4,Math.sin(a)*2.6,1.6,0,3.6,4,hc,h2)}b.cyl(0,8.8,0,1.8,0,4.2,4,hc,h2);break;
  case'pony':b.sph(0,6.3,-.3,5.25,3.5,5.15,8,5,hc,h2);b.sph(0,7,-5.4,1.8,1.8,1.8,5,4,hc);b.box(0,3.6,-6,1.6,5.4,1.4,hc,h2);break;
  case'bun':b.sph(0,6,-.6,5.5,4.4,5.3,8,5,hc,h2);b.sph(0,10.4,-1.6,2.5,2.3,2.5,6,4,hc,h2);break}
 if(hat&&L.hair&&L.hair!=='bald'){ /* hair showing under the hat */
  if(L.hair==='bob'||L.hair==='long'){b.box(-4.6,3.2,.2,1.5,L.hair==='long'?6.4:4.4,3.6,hc);b.box(4.6,3.2,.2,1.5,L.hair==='long'?6.4:4.4,3.6,hc);b.box(0,2.6,-3.8,8.4,L.hair==='long'?8:5,2.4,hc,h2)}
  else if(L.hair==='pony'){b.sph(0,5.6,-5.4,1.8,1.8,1.8,5,4,hc);b.box(0,2.4,-6,1.6,5,1.4,hc,h2)}
  else if(L.hair==='comb'){b.box(-4.4,5,-.4,1.2,3,5,hc);b.box(4.4,5,-.4,1.2,3,5,hc);b.box(0,4.6,-4.2,7.6,3.6,1.6,hc)}
  else if(L.hair==='spike')for(const x of[-3.6,3.6])b.cyl(x,5.4,-1,1.4,0,3,4,hc,h2)}
 switch(hat){case'cap':b.sph(0,6.5,-.2,5.4,3.8,5.3,8,5,hC,hC2);b.box(0,5.6,4.9,7.4,1,3.6,hC);break;
  case'visor':b.cyl(0,6.2,0,5.2,5.2,1.4,10,hC,hC2,true);b.box(0,6.2,5.4,7.2,.8,3.8,hC,hC2);break;
  case'sun':b.cyl(0,6.6,0,9,9,.8,12,hC,hC2);b.cyl(0,7.2,0,4.8,4.4,2.8,8,hC,hC2);b.cyl(0,7.3,0,4.9,4.85,.9,8,'#e86a5a');break;
  case'wide':b.cyl(0,6.7,0,8.2,8.2,.9,10,hC,hC2);b.cyl(0,7.4,0,4.6,3.9,3.6,8,hC,hC2);break;
  case'crown':b.cyl(0,7.6,0,4.3,4.7,2,10,shade(hC,.8),hC);for(let i=0;i<5;i++){const a=i/5*6.2832+.3;b.cyl(Math.cos(a)*4.2,9.4,Math.sin(a)*4.2,1.1,0,3,4,hC,'#fff3b0')}break;
  case'helmet':b.sph(0,6,-.2,5.7,4.6,5.6,8,5,hC,hC2);b.cyl(0,5.6,0,6.2,6.2,.8,10,shade(hC,.8));b.box(0,10.4,0,1,1.6,5,'#c03030');break;
  case'band':b.cyl(0,6.6,0,5.15,5.15,1.3,10,hC,hC2,true);break;
  case'bucket':b.cyl(0,6.4,0,6.6,4.6,3.6,10,hC,hC2);break;
  case'hood':b.sph(0,5.3,-.9,6,5.9,5.8,8,6,shade(hC,.75),hC);b.box(0,1.4,-3.8,8.8,7,2.6,shade(hC,.75),hC);b.cyl(0,10.4,-1.4,2.4,0,3.4,5,hC);break}
 if(L.hood){b.sph(0,4.2,-3.2,5.6,5.2,3.6,7,5,shade(L.hood,.7),L.hood)}
 for(const a of A){if(a==='glasses'){b.box(-2,4.7,4.9,2.7,2.4,.5,'#e8f4ff');b.box(2,4.7,4.9,2.7,2.4,.5,'#e8f4ff');b.box(0,4.9,4.8,7.6,.5,.5,K)}
  else if(a==='shades')b.box(0,4.7,4.9,7.4,1.9,.7,'#101018');
  else if(a==='beard'){b.box(0,1.9,3.5,6.6,3,2.8,hc,h2);b.box(-4,3,2,1.4,3.6,2.6,hc);b.box(4,3,2,1.4,3.6,2.6,hc)}
  else if(a==='longbeard'){b.box(0,1.6,3.6,6.4,3.4,2.6,hc,h2);b.cyl(0,-4.6,3.8,.4,3,6,5,hc,h2)}
  else if(a==='kippah')b.sph(0,9.1,-1.2,3.5,1.3,3.5,8,4,'#c8ccd8','#f8f8f8');
  else if(a==='phones'){b.cyl(0,9.4,0,5.3,5.3,.9,10,'#2a2a34','#4a4a58',true);b.box(-5.3,4.6,0,1.4,3.4,3,L.pc||'#ff2e88');b.box(5.3,4.6,0,1.4,3.4,3,L.pc||'#ff2e88')}
  else if(a==='stache')b.box(0,2.6,4.9,4.4,1.1,.9,hc)}}
function buildFighter(ch){const L=ch.look,k=L.k||'h',w=L.w||1,m={w,s:L.s||1};let b;
 const P=(f)=>{b=new MB();f(b);return b.done()};
 if(k==='h'){const sk=L.skin||SKIN,top=L.top,top2=L.top2||shade(top,1.28),sl=L.sleeve||top,sl2=shade(sl,1.25),pant=L.bot,A=L.acc||[];
  m.pelvis=P(b=>{if(L.dress)b.cyl(0,-4.1,0,6*w,4.2*w,5.7,8,top,top2);else{b.box(0,1.2,0,8.2*w,2.6,5,pant);if(L.belt)b.box(0,2.2,0,8.6*w,1.1,5.4,L.belt)}});
  m.chest=P(b=>{if(L.dress)b.cyl(0,-.7,0,4.3*w,3.8*w,5.7,8,top,top2);else b.box(0,2.5,0,8.4*w,5,5.2,top,top2);
   if(L.over){b.box(0,1.8,2.7,6*w,4.6,.5,L.over,shade(L.over,1.25));b.box(-2.4*w,4.6,2.7,.9,2,.6,L.over);b.box(2.4*w,4.6,2.7,.9,2,.6,L.over)}
   if(A.includes('tie')){b.box(0,3,2.7,1.2,3.8,.4,'#c03030');b.box(0,4.6,2.7,3,1.2,.4,'#f4f4f4')}
   if(A.includes('sash'))b.xf(0,2.6,2.75,0,0,.7).box(0,0,0,1.6,9,.4,'#f8d030','#fff3b0').rst();
   if(A.includes('chain')){b.box(0,3.6,2.75,3.6,.7,.4,'#f8d030');b.box(0,2.6,2.75,1.4,1.4,.4,'#f8d030')}
   if(A.includes('plate')){b.box(0,2.8,2.7,7*w,4,.6,'#a8b8d8','#e0e8f8');b.box(-5*w,5.2,0,3,1.6,5.4,'#a8b8d8');b.box(5*w,5.2,0,3,1.6,5.4,'#a8b8d8')}
   if(A.includes('cape'))b.box(0,-.6,-3.1,8.6*w,10.6,.6,L.sc||'#7a3ab0',shade(L.sc||'#7a3ab0',1.3));
   if(A.includes('scarf')){b.box(0,5.1,0,7*w,1.3,5.8,L.sc||'#7a3ab0');b.box(2*w,3,2.8,1.6,3.6,.5,L.sc||'#7a3ab0')}
   if(A.includes('plate2'))b.box(0,1,2.75,3.6,1.1,.3,'#ffd400');
   if(A.includes('cookie')){b.cyl(0,2.6,2.2,2.5,2.5,.6,10,'#2a6ad8','#5a9af8');b.box(-.9,3.6,2.9,1,1,.3,'#ffffff');b.box(.9,3.8,2.9,1,1,.3,'#ffffff');b.box(-.7,3.5,3.1,.4,.4,.2,K);b.box(1.1,3.7,3.1,.4,.4,.2,K);b.box(0,2,2.9,2.4,.9,.3,K);b.box(.4,1.8,3.1,1.1,1,.3,'#b8783a')}
   if(A.includes('baby')){b.box(0,1.6,3.6,5,5,2.2,L.babyc||'#f8d030');b.sph(0,5,4.2,2.2,2.1,2,6,4,shade(sk,.9),sk);b.box(-.8,5.1,6,.5,.6,.3,K);b.box(.8,5.1,6,.5,.6,.3,K)}});
  m.uarm=P(b=>b.box(0,-1.5,0,2.6,3.3,2.7,sl,sl2));m.farm=P(b=>{b.box(0,-1.2,0,2.4,2.7,2.5,sl,sl2);b.sph(0,-2.9,0,1.6,1.6,1.6,6,4,sk)});
  m.thigh=P(b=>b.box(0,-1.5,0,3,3.3,3.3,pant));m.shin=P(b=>{b.box(0,-1.2,0,2.8,2.8,3.1,pant);b.box(0,-2.5,.5,3.3,1.7,4.3,L.boot||BOOT)});
  m.hs=L.hs||1;
  m.head=P(b=>{if(L.eye){b.sph(0,5.6,0,7.2,7,6.8,10,7,shade(sk,.8),sk);b.sph(0,5.6,5,4,4,2.4,8,5,shade(L.eye,.6),L.eye);b.sph(0,5.6,6.6,1.9,1.9,1.2,6,4,K);b.box(1,6.6,7.6,.8,.8,.3,'#ffffff');for(let i=0;i<6;i++){const a=i/6*6.2832;b.box(Math.cos(a)*5.4,5.6+Math.sin(a)*5.2,3.4,.5,.5,2.6,shade(L.eye,.8))}return}
   b.sph(0,4.6,0,5,4.8,4.8,8,6,shade(sk,.86),sk);if(L.head!=='scout'){b.box(-1.9,4.5,4.5,1.2,1.8,.7,K);b.box(1.9,4.5,4.5,1.2,1.8,.7,K)}
   if(L.head)HEADS[L.head](b);else hairHat(b,L)})}
 else if(k==='dog'){const o=L.c,e=L.c2,o2=shade(o,1.15),kk='#30201c';
  m.pelvis=P(b=>{b.box(0,1.2,0,8*w,2.8,5.2,o);b.xf(0,2.4,-2.8,-.5,0,0);if(L.ear==='up'){b.sph(0,2,-1,1.7,2.4,2.4,6,4,o,e);b.sph(0,3.6,.4,1.4,1.4,1.6,5,3,e)}else b.sph(0,.6,-.6,1.3,1.3,1.6,5,3,e);b.rst()});
  m.chest=P(b=>{b.box(0,2.5,0,8.4*w,5,5.4,o,o2);b.box(0,2.2,2.5,6*w,4.2,.8,e);b.box(0,5.3,0,8.6*w,.9,5.6,'#c03030')});
  m.uarm=P(b=>b.box(0,-1.5,0,2.6,3.3,2.7,o,o2));m.farm=P(b=>{b.box(0,-1.2,0,2.4,2.7,2.5,o);b.box(0,-2.9,.2,2.8,1.5,3,e)});
  m.thigh=P(b=>b.box(0,-1.5,0,3,3.3,3.3,o));m.shin=P(b=>{b.box(0,-1.2,0,2.8,2.8,3.1,o);b.box(0,-2.5,.5,3.3,1.7,4.3,e)});
  m.head=P(b=>{if(L.ear==='up'){b.box(0,4.6,.6,8.6,7.2,7.4,o,o2);b.box(0,3.2,4.9,4.8,3.6,3.4,e);b.box(0,4.2,6.8,1.9,1.5,1,kk);b.box(-3.6,3.4,2.4,1.2,3,3.4,e);b.box(3.6,3.4,2.4,1.2,3,3.4,e);
    b.box(-2.2,6,4.4,1.2,1.7,.5,kk);b.box(2.2,6,4.4,1.2,1.7,.5,kk);b.cyl(-2.9,8,.2,1.9,0,3.8,4,o,kk);b.cyl(2.9,8,.2,1.9,0,3.8,4,o,kk)}
   else{b.box(0,4.4,.4,10,7,7.6,o,o2);b.box(0,2.4,4.8,7.4,4.4,3,e);b.box(0,3.8,6.4,2.4,1.5,1,kk);b.box(-3.9,1.6,4.6,2.2,3.2,3.4,e);b.box(3.9,1.6,4.6,2.2,3.2,3.4,e);
    b.box(-2.6,6,4.3,1.3,1.5,.5,kk);b.box(2.6,6,4.3,1.3,1.5,.5,kk);b.box(-4.6,6.6,.4,2.6,2.8,3.4,e);b.box(4.6,6.6,.4,2.6,2.8,3.4,e);b.box(-1.6,1,6.2,.9,1.2,.6,'#ffffff');b.box(1.6,1,6.2,.9,1.2,.6,'#ffffff');
    b.box(-3,8.2,0,3,.8,6,L.c2);}})}
 else if(k==='robot'){const c=L.c,c2=L.c2,cl=shade(c,1.25),g=L.glow||'#40a0ff';
  m.pelvis=P(b=>b.box(0,1.2,0,7.6,2.6,4.8,c2));
  m.chest=P(b=>{b.box(0,2.6,0,9,5.4,5.6,c,cl);b.box(0,2.8,2.9,5,3,.4,c2);b.box(-1.2,3.2,3.1,1,1,.3,g);b.box(1.2,3.2,3.1,1,1,.3,'#ff5070');b.box(0,2,3.1,3.4,.5,.3,g)});
  m.uarm=P(b=>{b.sph(0,0,0,1.9,1.9,1.9,6,4,c2);b.box(0,-1.7,0,1.9,3,1.9,c,cl)});m.farm=P(b=>{b.box(0,-1.2,0,2.6,2.7,2.6,c,cl);b.box(0,-3,0,2.2,1.4,2.4,c2)});
  m.thigh=P(b=>b.box(0,-1.5,0,2.2,3.3,2.4,c2));m.shin=P(b=>{b.box(0,-1.2,0,3,2.8,3.2,c,cl);b.box(0,-2.6,.5,3.5,1.5,4.5,c2)});
  m.head=P(b=>{b.box(0,4.6,0,9.6,7.6,8,c,cl);b.box(0,5,4.1,7.6,2.6,.5,'#101420');b.box(-2,5,4.3,1.6,1.4,.3,g);b.box(2,5,4.3,1.6,1.4,.3,g);b.box(0,2.4,4.1,4,.6,.4,'#101420');
   b.box(-5.1,4.6,0,.8,2.6,2.6,c2);b.box(5.1,4.6,0,.8,2.6,2.6,c2);
   if(L.hat)hairHat(b,{hat:L.hat,hatc:L.hatc});else{b.box(0,9.6,0,.5,2.6,.5,c2);b.sph(0,11.2,0,.9,.9,.9,5,3,g)}})}
 else if(k==='shell'){const c=L.c,c2=L.c2,cl=shade(c,1.3),bel='#e8d8b0';
  m.w=w*1.12;
  m.pelvis=P(b=>{b.box(0,1.2,0,9.4,2.8,6,c);b.xf(0,1.6,-3,-1.9,0,0).cyl(0,0,0,1.5,0,4.6,5,c,cl).rst()});
  m.chest=P(b=>{b.box(0,2.6,.4,9.6,5.6,5.4,c,cl);b.box(0,2.4,3.2,7,4.6,.6,bel);b.sph(0,3.2,-3.4,6.8,6.2,4.4,9,6,shade(c2,.75),c2);
   if(L.spike)for(let i=0;i<7;i++){const a=i/7*6.2832;b.xf(Math.cos(a)*3.6,3.2+Math.sin(a)*3.4,-6.6,-1.5708,0,0).cyl(0,0,0,1.1,0,3.4,4,'#4a2c5c','#e8d8f8').rst()}
   else for(let i=0;i<6;i++){const a=i/6*6.2832;b.sph(Math.cos(a)*3.4,3.2+Math.sin(a)*3,-7.2,1.5,1.5,.8,5,3,shade(c2,1.2))}});
  m.uarm=P(b=>b.box(0,-1.5,0,3.2,3.4,3.2,c,cl));m.farm=P(b=>{b.box(0,-1.2,0,3,2.8,3,c,cl);b.box(0,-3,.3,3.4,1.6,3.6,bel);for(const x of[-1,0,1])b.box(x,-3.6,1.8,.6,.8,1.2,'#f0f0f0')});
  m.thigh=P(b=>b.box(0,-1.5,0,3.6,3.3,3.8,c));m.shin=P(b=>{b.box(0,-1.2,0,3.4,2.8,3.6,c);b.box(0,-2.5,.5,4,1.7,4.8,bel)});
  m.head=P(b=>{b.sph(0,4,.6,4.6,4.2,5,8,6,c,cl);b.box(0,2.6,4.6,3.6,2,2.4,bel);b.box(-2,5,4.4,1.3,1.5,.6,K);b.box(2,5,4.4,1.3,1.5,.6,K);b.box(-2,6.2,4.2,1.8,.5,.8,shade(c,.7));b.box(2,6.2,4.2,1.8,.5,.8,shade(c,.7));
   if(L.spike){b.cyl(-2,7.4,0,1,0,2.6,4,'#4a2c5c','#e8d8f8');b.cyl(2,7.4,0,1,0,2.6,4,'#4a2c5c','#e8d8f8')}})}
 else if(k==='neck'){const c=L.c,c2=L.c2,cl=shade(c,1.3);
  m.pelvis=P(b=>{b.box(0,1.2,0,8.6,2.8,5.6,c);b.xf(0,1.4,-2.6,-1.9,0,0).cyl(0,0,0,2.4,0,9,6,c,c2).rst()});
  m.chest=P(b=>{b.sph(0,2.8,0,5.4,4.2,3.9,8,6,c,cl);b.box(0,2.2,3.2,5.6,4.4,.8,c2);for(let i=0;i<3;i++)b.cyl(0,3+i*1.8,-3.6,1.2,0,2,4,c2)});
  m.uarm=P(b=>b.box(0,-1.5,0,2.6,3.3,2.7,c,cl));m.farm=P(b=>{b.box(0,-1.2,0,2.4,2.7,2.5,c,cl);b.box(0,-3.2,.4,3.6,1,4.4,c2)});
  m.thigh=P(b=>b.box(0,-1.5,0,3.2,3.3,3.5,c));m.shin=P(b=>{b.box(0,-1.2,0,3,2.8,3.3,c);b.box(0,-2.5,.8,4.2,1.4,5.2,c2)});
  m.head=P(b=>{b.cyl(0,-1,0,2.4,1.9,9,7,c,cl);b.sph(0,10,1,3.4,3,4.4,8,6,c,cl);b.box(0,8.8,4.6,3,1.8,2.4,c2);b.box(-1.8,10.8,3.6,1.1,1.5,.6,K);b.box(1.8,10.8,3.6,1.1,1.5,.6,K);
   for(let i=0;i<4;i++)b.cyl(0,2+i*2.2,-2.2,.9,0,1.6,4,c2);
   if(L.lash){b.box(-1.8,11.9,3.7,1.6,.4,.6,K);b.box(1.8,11.9,3.7,1.6,.4,.6,K);b.box(0,8.3,5.7,2.2,.6,.4,'#f05888');b.sph(-3.2,9.2,.4,.7,.7,.7,5,3,'#f8d030');b.sph(3.2,9.2,.4,.7,.7,.7,5,3,'#f8d030')}})}
 else if(k==='blob'){const c=L.c,c2=L.c2,bel='#bdeffb';
  m.w=1.12;
  m.pelvis=P(b=>b.sph(0,.6,0,6.2,3.8,5.6,9,5,shade(c,.85),c));
  m.chest=P(b=>{b.sph(0,2.8,0,6.6,4.6,5.6,10,6,c,c2);b.sph(0,1.6,3.4,4.6,3.2,2.2,8,5,bel,'#e6fbff');for(let i=0;i<5;i++){const a=i/5*3.14;b.sph(Math.cos(a)*6.4,.2,Math.sin(a)*-5.4,1.5,1.1,1.5,5,3,c)}});
  m.uarm=P(b=>b.box(0,-1.5,0,3,3.3,3,c,c2));m.farm=P(b=>{b.box(0,-1.2,0,2.8,2.7,2.8,c,c2);b.sph(0,-2.9,0,1.8,1.8,1.8,6,4,bel)});
  m.thigh=P(b=>b.box(0,-1.5,0,3.4,3.3,3.6,c));m.shin=P(b=>{b.box(0,-1.2,0,3.2,2.8,3.4,c);b.box(0,-2.5,.5,3.8,1.7,4.6,shade(c,.7))});
  m.head=P(b=>{b.sph(0,4.4,0,5.4,5,5.2,10,6,c,c2);b.box(-2,5,4.4,1.8,2.4,.8,'#ffffff');b.box(2,5,4.4,1.8,2.4,.8,'#ffffff');b.box(-2,4.8,4.9,.9,1.2,.4,'#102028');b.box(2,4.8,4.9,.9,1.2,.4,'#102028');b.sph(0,2.2,4,2.6,1.6,1.6,6,4,bel);
   hairHat(b,{hat:'crown',hatc:L.hatc})})}
 return m}

/* ---------- animation: Rootdeep 64's springs ---------- */
const ANIM=new Map();
const HIP=6.3,THIGH=3,SHIN=3.35;
const PK=['ry','rp','rr','sq','tw','pt','cx','cy','cz','hx','hy','hz','lsx','lsy','lsz','le','rsx','rsy','rsz','re','lhx','lhz','lk','rhx','rhz','rk','wx'];
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const eOut=t=>1-(1-t)*(1-t)*(1-t);
const wrapA=a=>((a+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;
function aState(id,x,z,yaw){let S=ANIM.get(id);if(!S){S={x,z,yaw,sp:0,ph:Math.random()*6,t:Math.random()*20,seed:Math.random()*6,cur:{},vel:{},init:false,posed:false};for(const k of PK){S.cur[k]=0;S.vel[k]=0}ANIM.set(id,S)}return S}
function aStep(S,x,z,dt){if(dt>0){const d=Math.hypot(x-S.x,z-S.z);let v=d/dt;if(d>30||!S.init)v=0;S.sp=lerp(S.sp,v,clamp(dt*14,0,1));if(S.sp>4)S.ph+=dt*(4+S.sp*.09);S.t+=dt;S.init=true}S.x=x;S.z=z}
function aSpring(S,P,dt,k,d){if(!S.posed){for(const key of PK){S.cur[key]=P[key];S.vel[key]=0}S.posed=true;return}
 if(dt<=0)return;const n=dt>.02?2:1,h=dt/n;
 for(let i=0;i<n;i++)for(const key of PK){let v=S.vel[key];const c=S.cur[key];v+=((P[key]-c)*k-v*d)*h;S.vel[key]=v;S.cur[key]=c+v*h}}
function ov(P,w,T){if(w<=0)return;for(const k in T)P[k]=lerp(P[k],T[k],w)}
function squat(T,h){T.lhx=h;T.rhx=h;T.lk=h*2;T.rk=h*2;return T}
/* fighting stance: weapon side forward, knees bent, head on the opponent */
const STANCE={tw:-.55,rhx:.42,rk:.52,lhx:-.3,lk:.42,lhz:.1,rhz:.1,cx:.1,cy:.12,hy:.5,rsx:1,re:1.05,rsz:.1,rsy:-.15,wx:.55,lsx:.55,le:1.5,lsz:.25,lsy:.2};
/* attack poses: k = how far through the strike (0 wound up, 1 followed through) */
const APOSE={
 cutR:k=>({rsx:1.4,rsy:lerp(1.25,-1.05,k),re:.5*(1-k)+.08,wx:1.05,cy:lerp(.55,-.65,k),tw:lerp(-.95,.1,k),rp:.14*k,hy:lerp(.9,0,k),rhx:.5+.2*k,rk:.6,lhx:-.4,lk:.3,lsx:-.3,lsz:.5,le:.8}),
 cutL:k=>({rsx:1.4,rsy:lerp(-1.15,1.2,k),re:.6*(1-k)+.08,wx:1.05,cy:lerp(-.65,.5,k),tw:lerp(.25,-1.05,k),rp:.12,hy:lerp(-.2,1,k),rhx:.55,rk:.6,lhx:-.4,lk:.3,lsx:.4,lsz:.6,le:1}),
 spin:k=>({rsx:1.45,rsy:.75,re:.05,wx:1.15,cy:.3,tw:-.6,rp:.1,hy:.4,rhx:.4,rk:.5,lhx:-.3,lk:.4,lsx:.2,lsz:1.1,le:.3}),
 lungeH:k=>({rsx:1.25,rsy:lerp(1.05,-.7,k),re:.3*(1-k),wx:1.2,cy:lerp(.45,-.5,k),tw:lerp(-.9,-.2,k),rp:.3,hy:.5,rhx:1,rk:1,lhx:-.75,lk:.15,lsx:-.6,lsz:.4,le:.4}),
 sweep:k=>({rsx:.75,rsy:lerp(1.3,-1.15,k),re:.1,wx:1.3,cy:lerp(.5,-.6,k),tw:lerp(-.9,0,k),rp:.42,hx:-.3,hy:.4,rhx:1.2,rk:2.1,lhx:.9,lk:1.9,lsx:.3,lsz:.9,le:.5}),
 chop:k=>({rsx:lerp(2.95,.55,k),rsy:-.1,re:lerp(.9,.04,k),wx:lerp(-.2,1.05,k),cx:lerp(-.28,.42,k),tw:-.5,rp:.1*k,hy:.45,rhx:.6,rk:.7,lhx:-.4,lk:.3,lsx:lerp(1.2,-.3,k),le:.9,lsz:.3}),
 upcut:k=>({rsx:lerp(.1,2.75,k),rsy:lerp(-.5,.1,k),re:.1,wx:1.15,cx:lerp(.42,-.3,k),tw:lerp(-.3,-.8,k),ry:2.4*k,hy:.5,rhx:.5,rk:lerp(1,.2,k),lhx:-.2,lk:lerp(.8,.1,k),lsx:-.5,lsz:.5,le:.6}),
 stab:k=>({rsx:1.48,rsy:-.2,re:lerp(1.9,0,k),wx:1.37,cx:.15,tw:lerp(-.3,-1.05,k),rp:.32*k,hy:lerp(.3,1,k),rhx:lerp(.3,1.05,k),rk:lerp(.5,1,k),lhx:lerp(-.2,-.8,k),lk:.15,lsx:-.9,lsz:.5,le:.3}),
 rise:k=>Object.assign(squat({},(1-k)*.9),{rsx:lerp(.05,2.9,k),rsy:-.2,re:.1,wx:1.2,cx:lerp(.5,-.35,k),tw:-.5,ry:3.4*k,hy:.45,lsx:lerp(.4,-.8,k),lsz:.6,le:.5}),
 heavy:k=>({rsx:lerp(3.05,.42,k),lsx:lerp(2.95,.5,k),re:.3,le:.45,rsy:-.25,lsy:.3,lsz:-.3,rsz:-.15,wx:lerp(-.95,.95,k),cx:lerp(-.45,.62,k),tw:-.2,hy:.2,ry:Math.sin(k*3.14159)*4.5,rhx:lerp(.3,.9,k),rk:lerp(.5,1.5,k),lhx:lerp(-.1,.3,k),lk:lerp(.4,1.2,k)}),
 kickH:k=>({rhx:lerp(.5,1.85,k),rk:lerp(1.7,.02,k),rp:-.3*k,tw:-.25,cx:.1,hy:.25,lhx:-.1,lk:.25,rsx:.4,re:1.3,lsx:.9,le:1.3,lsz:.5,rsz:.5,wx:.3}),
 kickM:k=>({rhx:lerp(.9,1.35,k),rk:lerp(2,.02,k),rp:-.2*k,tw:-.7,cx:.05,hy:.7,lhx:-.15,lk:.3,rsx:.3,re:1.2,lsx:.8,le:1.2,lsz:.6,rsz:.4,wx:.3}),
 kickL:k=>({rhx:lerp(.6,1.25,k),rk:lerp(1.6,.04,k),rp:-.1,tw:-.4,cx:.35,hy:.4,lhx:1,lk:2,rsx:.2,re:1,lsx:.6,le:1.1,lsz:.7,rsz:.5,wx:.3}),
 flip:k=>({rhx:lerp(.4,1.6,k),rk:lerp(1.4,.1,k),lhx:lerp(.4,1,k),lk:lerp(1.2,.6,k),cx:-.2,tw:0,hy:0,rsx:-.5,lsx:-.5,rsz:.7,lsz:.7,re:.4,le:.4,ry:Math.sin(k*3.14159)*9}),
 grab:k=>({rsx:lerp(.6,1.4,k),lsx:lerp(.6,1.4,k),re:lerp(1.2,.25,k),le:lerp(1.2,.25,k),rsy:-.25,lsy:.25,tw:0,hy:0,cx:.25,rp:.15*k,rhx:.8,rk:.8,lhx:-.5,lk:.2,wx:-.4}),
 /* body techniques */
 jab:k=>({lsx:1.5,le:lerp(1.9,0,k),lsy:.1,tw:lerp(-.3,.5,k),cy:lerp(-.2,.4,k),hy:lerp(.3,-.4,k),rsx:.6,re:1.6,rhx:.3,lhx:-.3,rk:.4,lk:.4}),
 backhand:k=>({lsx:1.4,lsy:lerp(-1.2,1.1,k),le:.2,lsz:.2,tw:lerp(.5,-.6,k),cy:lerp(.5,-.5,k),hy:.2,rsx:.5,re:1.4,rhx:.4,rk:.5,lhx:-.3,lk:.3}),
 shoulder:k=>({rp:.5,tw:lerp(-.6,-1.3,k),cx:.3,hy:1,rsx:.2,re:1.9,lsx:-.4,le:.6,rhx:lerp(.4,1.1,k),rk:1,lhx:-.7,lk:.2,ry:-.5}),
 slide:k=>({rp:lerp(-.3,-1.1,k),rhx:1.3,rk:0,lhx:.6,lk:1.4,lsx:-.6,rsx:-.4,hx:.6,tw:0,hy:0,cx:0,wx:1}),
 wide:k=>({rsx:1.45,lsx:1.45,rsy:lerp(1.1,-1,k),lsy:lerp(.6,-.9,k),re:.2,le:.9,wx:1.1,cy:lerp(.6,-.7,k),tw:lerp(-1,.2,k),rhx:.6,rk:.7,lhx:-.5,lk:.3,hy:lerp(.9,0,k)}),
 shove:k=>({rsx:1.5,lsx:1.5,re:lerp(1.9,0,k),le:lerp(1.9,0,k),tw:0,hy:0,cx:.2*k,rp:.15*k,rhx:.7,rk:.7,lhx:-.5,lk:.2,wx:-.6}),
 tail:k=>({rp:.45,cx:.3,hx:-.4,rsz:.9,lsz:.9,rsx:.2,lsx:.2,tw:0,hy:0,rhx:.6,rk:.9,lhx:.2,lk:.8}),
 headbutt:k=>({cx:lerp(-.5,.8,k),hx:lerp(-.5,.5,k),rp:lerp(-.15,.35,k),tw:0,hy:0,rsx:-.5,lsx:-.5,re:.6,le:.6,rhx:.7,rk:.8,lhx:-.4,lk:.3}),
 slam:k=>({rsx:lerp(3,.9,k),lsx:lerp(3,.9,k),re:.1,le:.1,cx:lerp(-.4,.8,k),tw:0,hy:0,ry:Math.sin(k*3.14159)*7,rhx:lerp(.2,1.2,k),lhx:lerp(.2,1.2,k),rk:lerp(.4,2.2,k),lk:lerp(.4,2.2,k),wx:lerp(-.6,1,k)}),
 pounce:k=>({rp:lerp(.2,.95,k),ry:Math.sin(k*3.14159)*8,rsx:2.6,lsx:2.6,re:.3,le:.3,rsz:.3,lsz:.3,hx:-.6,tw:0,hy:0,rhx:-.4,lhx:-.3,rk:.8,lk:.6,wx:.8}),
 belly:k=>({rp:lerp(-.2,1.45,k),ry:Math.sin(k*3.14159)*12-2*k,rsz:1.3,lsz:1.3,rsx:.3,lsx:.3,hx:-.5,tw:0,hy:0,rhx:-.2,lhx:-.2,rk:.3,lk:.3,wx:1}),
 uppercutL:k=>({lsx:lerp(.2,2.8,k),le:lerp(1.6,.5,k),tw:lerp(-.6,.4,k),cx:lerp(.4,-.3,k),ry:5*k,hy:0,rsx:.4,re:1.5,rhx:.3,lhx:.3,rk:lerp(1,.1,k),lk:lerp(1,.1,k)}),
 hammer:k=>({rsx:lerp(2.9,.7,k),lsx:lerp(2.9,.7,k),rsy:-.4,lsy:.4,re:.5,le:.5,cx:lerp(-.3,.6,k),tw:0,hy:0,rhx:.6,rk:lerp(.5,1.2,k),lhx:-.3,lk:lerp(.3,.9,k),wx:.3}),
 knee:k=>({rhx:lerp(.3,1.7,k),rk:2.2,rp:-.15*k,tw:-.3,hy:.3,cx:.3,rsx:1.2,lsx:1.2,re:1.2,le:1.2,lhx:-.2,lk:.2,ry:1.5*k}),
 dropkick:k=>({rp:lerp(-.2,-1.2,k),ry:Math.sin(k*3.14159)*5+5*k,rhx:lerp(.9,1.35,k),lhx:lerp(.9,1.35,k),rk:lerp(1.8,0,k),lk:lerp(1.8,0,k),rsx:-.4,lsx:-.4,rsz:.6,lsz:.6,tw:0,hy:0,hx:.5}),
 stomp:k=>({rhx:lerp(1.5,.5,k),rk:lerp(1.9,.1,k),tw:-.2,hy:.2,cx:lerp(-.1,.3,k),rsx:.8,lsx:.8,rsz:.5,lsz:.5,lhx:-.1,lk:.2,ry:lerp(1.5,0,k)}),
 hop:k=>({ry:Math.sin(k*3.14159)*7,rhx:lerp(.4,1.7,k),rk:lerp(1.8,0,k),lhx:.5,lk:1.5,rp:-.25*k,tw:-.2,hy:.2,rsx:.3,lsx:.8,rsz:.5,lsz:.5}),
 bite:k=>({cx:lerp(-.2,.6,k),hx:lerp(-.7,.3,k),rp:lerp(0,.4,k),tw:0,hy:0,rsx:.9,lsx:.9,re:.8,le:.8,rsz:.3,lsz:.3,rhx:.8,rk:.9,lhx:-.5,lk:.2}),
 hip:k=>({tw:lerp(-.3,-1.5,k),rr:lerp(0,-.35,k),cx:-.1,hy:1.3,rsx:.4,lsx:.4,rsz:.6,lsz:.6,rhx:.5,rk:.5,lhx:-.4,lk:.3}),
 /* run attacks and two-button moves */
 roundK:k=>({rhx:lerp(.4,1.5,k),rhz:lerp(.2,1.1,k),rk:lerp(1.6,.05,k),rp:-.25*k,rr:-.3*k,tw:lerp(.6,-.9,k),hy:.6,cx:.1,lhx:-.1,lk:.3,rsx:.3,lsx:.9,rsz:.8,lsz:.7,re:.9,le:1.1,wx:.4}),
 axeK:k=>({rhx:lerp(2.5,.5,k),rk:lerp(.1,.05,k),rp:lerp(-.3,.2,k),cx:lerp(-.2,.3,k),tw:-.2,hy:.2,lhx:-.1,lk:.25,rsx:.6,lsx:.9,rsz:.7,lsz:.7,re:.8,le:.8,ry:1.2*(1-k),wx:.4}),
 cart:k=>({rsx:2.9,lsx:2.9,rsz:.5,lsz:.5,re:.05,le:.05,rhx:lerp(.2,1.2,k),lhx:lerp(-.2,-1,k),rhz:.5,lhz:.5,rk:.1,lk:.1,tw:0,hy:0,cx:0,ry:Math.sin(k*3.14159)*6,wx:1}),
 palms:k=>({rsx:1.5,lsx:1.5,re:lerp(2,0,k),le:lerp(2,0,k),rsy:-.15,lsy:.15,tw:0,hy:0,cx:lerp(-.2,.35,k),rp:.25*k,rhx:lerp(.3,1,k),rk:.9,lhx:lerp(-.1,-.8,k),lk:.15,wx:-.9,sq:-.08*k}),
 elbow:k=>({rsx:1.5,re:2.3,rsy:lerp(1.2,-.6,k),rsz:.3,tw:lerp(-.9,.3,k),cy:lerp(.5,-.4,k),hy:lerp(.8,-.2,k),cx:.15,rp:.15*k,lsx:.5,le:1.6,rhx:.7,rk:.8,lhx:-.5,lk:.2,wx:-.4}),
 superman:k=>({rp:lerp(.2,1.1,k),ry:Math.sin(k*3.14159)*9,lsx:lerp(.6,2.9,k),le:lerp(1.8,0,k),rsx:-.6,re:.4,hx:-.8,tw:0,hy:0,cx:0,rhx:-.5,lhx:-.2,rk:.9,lk:.3,wx:1.2}),
 tornado:k=>({rsz:1.4,lsz:1.4,rsx:.2,lsx:.2,re:.05,le:.05,tw:0,hy:0,cx:-.1,rp:.1,ry:2+Math.sin(k*3.14159)*3,rhx:.3,lhx:-.2,rhz:.3,lhz:.3,rk:.5,lk:.9,wx:1.3}),
 groundpound:k=>({ry:Math.sin(Math.min(1,k*1.15)*3.14159)*15,rsx:lerp(3,.4,k),lsx:lerp(3,.4,k),re:lerp(.8,.1,k),le:lerp(.8,.1,k),cx:lerp(-.5,.9,k),rp:.2*k,tw:0,hy:0,rhx:lerp(1.4,1.3,k),lhx:lerp(1.4,1.3,k),rk:lerp(2.3,2.4,k),lk:lerp(2.3,2.4,k),wx:lerp(-.8,1.2,k)}),
 dive:k=>({rp:lerp(.4,1.5,k),ry:Math.sin(k*3.14159)*3-1.5*k,rsx:2.9,lsx:2.9,re:.05,le:.05,rsz:.15,lsz:.15,hx:-1,tw:0,hy:0,cx:0,rhx:-.3,lhx:-.3,rk:.2,lk:.2,wx:1.2}),
 skyward:k=>Object.assign(squat({},(1-k)*1.1),{rsx:lerp(-.3,3.05,k),lsx:lerp(-.2,2.6,k),rsy:-.1,re:.05,le:.4,wx:1.2,cx:lerp(.6,-.45,k),tw:-.3,hy:.3,ry:9*k}),
 twirl:k=>({rsx:1.5,rsy:.2,rsz:.4,re:.05,wx:1.45,lsx:1.5,lsz:1.2,le:.05,cy:0,tw:0,hy:0,cx:.05,rp:.08,rhx:.5,rk:.7,lhx:-.4,lk:.5,ry:1+Math.sin(k*6.2832)*1}),
 charge:k=>({rp:.7,tw:-1.2,hy:1.2,cx:.2,rsx:.3,re:2.1,rsz:.2,lsx:-.7,le:.5,rhx:lerp(-.5,1.2,k),rk:1.1,lhx:lerp(1,-.8,k),lk:.6,ry:-.6,hx:-.5,wx:.3}),
 drill:k=>({rsx:1.52,rsy:-.1,re:lerp(1.6,0,k),wx:1.4,lsx:1.4,le:lerp(1.8,.3,k),lsy:.5,cx:.25,rp:.5*k,tw:0,hy:0,rhx:lerp(.4,1.2,k),rk:lerp(.6,1.1,k),lhx:lerp(-.2,-1,k),lk:.1,ry:1.5*k}),
 rush:k=>({rp:1.02,sq:.2,rsx:2.9,re:0,rsy:0,rsz:.05,lsx:-1.1,le:.2,lsz:.3,lhx:-.55,rhx:-.22,lk:.5,rk:.95,hx:-.72,hy:0,cx:0,cy:0,tw:0,wx:1.2,ry:-1})};
function fPose(f,S){const P={};for(const k of PK)P[k]=0;const t=S.t,sd=S.seed,br=Math.sin(t*2.3+sd),st=f.st||'idle',T=f.t||0;
 ov(P,1,STANCE);P.cx+=.03*br;P.wx+=.04*br;P.ry=-.15+.12*br;P.rsx+=.03*Math.sin(t*1.7+sd);
 /* footwork: a shuffle driven by real ground speed */
 const w=clamp(S.sp/38,0,1);if(w>0){const s=Math.sin(S.ph),c=Math.cos(S.ph),a=.42*w+(f.run?.3:0);P.rhx+=s*a;P.lhx-=s*a;P.rk+=Math.max(0,c)*.7*w;P.lk+=Math.max(0,-c)*.7*w;P.ry+=Math.abs(c)*.5*w;P.cy+=s*.12*w;
  if(f.run){P.rp=.32;P.tw=-.15;P.hy=.15;P.lsx=-s*.9;P.le=1.2;P.rsx=.5+s*.4}}
 if(st==='idle'||st==='block'){if(f.guard||st==='block'){const cr=f.crouch;ov(P,1,{rsx:1.25,re:1.75,rsy:-.75,wx:-.35,lsx:1.15,le:1.8,lsy:.5,lsz:.1,cx:cr?.34:-.04,tw:-.35,hy:.3});if(cr)ov(P,1,squat({},1));
   if(st==='block'){const j=Math.max(0,1-T/.14);P.rp-=.16*j;P.cx-=.14*j;P.rsx+=.2*j}}}
 else if(st==='atk'&&f.mv){const m=f.mv,k=ss(f.su*.45,f.su+f.ac,T),rec=clamp((T-f.su-f.ac)/Math.max(.01,f.rc),0,1),W=1-ss(.3,1,rec),fn=APOSE[m.an]||APOSE.cutR;ov(P,W,fn(eOut(k)))}
 else if(st==='gi'){const k=ss(0,.12,T),W=1-ss(.2,.42,T);ov(P,W,{rsx:1.7,rsy:lerp(.9,-.8,k),re:.5,wx:.1,lsx:.3,cy:lerp(.4,-.4,k),tw:-.7,hy:.6})}
 else if(st==='hit'){const j=Math.max(0,1-T/.3),h=.5+.5*j,z=f.hz||'M';
  if(z==='H')ov(P,h,{hx:-.6,cx:-.42,rp:-.24,rsx:-.3,lsx:-.4,rsz:.8,lsz:.8,re:.5,le:.5,tw:-.2,hy:.1,rhx:.1,lhx:-.3,wx:1});
  else if(z==='L')ov(P,h,{rhx:.9,rk:1.5,rp:.3,cx:.3,hx:.2,lsz:.9,rsz:.7,rsx:.5,lsx:.2,tw:-.3,hy:.3,wx:1});
  else ov(P,h,{cx:.72,rp:.14,hx:.4,rsx:.8,lsx:.9,re:1.5,le:1.6,rsy:-.5,lsy:.5,tw:-.2,hy:.1,rhx:.5,rk:.9,lhx:.1,lk:.7,wx:.8})}
 else if(st==='stag'){const sw=Math.sin(t*9);ov(P,1,{cx:.55+.1*sw,rp:.1,hx:.45,hz:.2*sw,rr:.1*sw,rsx:.2,lsx:.2,re:.3,le:.3,rsz:.25,lsz:.25,tw:-.2,hy:0,rhx:.5,rk:1,lhx:.2,lk:.8,wx:1.3})}
 else if(st==='air'||st==='thrown'||st==='out'){const fl=Math.sin(t*17);ov(P,1,{rp:-1.15,ry:1,lsz:1.2+.2*fl,rsz:1.1-.2*fl,lsx:-.3,rsx:-.2,le:.4,re:.6,lhx:.5+.3*fl,rhx:.3-.3*fl,lk:.7,rk:.9,hx:.3,hy:0,cx:-.1,tw:0,cy:0,wx:1.3});
  if(st==='out')ov(P,1,{rp:-.5,lsx:2.4+fl*.5,rsx:2.4-fl*.5,lsz:.6,rsz:.6,lhx:.4+fl*.6,rhx:.4-fl*.6})}
 else if(st==='down'||st==='ko')ov(P,1,{rp:-1.52,ry:2.5,lsz:1.2,rsz:1.08,lsx:-.2,rsx:-.1,le:.4,re:.7,lhx:.1,rhx:-.05,lhz:.26,rhz:.2,lk:.1,rk:.55,hy:.5,hx:-.1,cx:0,cy:0,tw:0,sq:0,wx:1.3});
 else if(st==='getup'){const u=ss(0,.3,T);ov(P,1-u,squat({rp:-.5,ry:.5,cx:.6,lsx:.4,rsx:.4,lsz:.6,rsz:.6,tw:0,hy:0},1.1))}
 else if(st==='throw'){const a=T,g=ss(0,.14,a),hv=ss(.3,.52,a),W=1-ss(.7,.95,a);ov(P,W,{rsx:lerp(1.4,2.7,hv),lsx:lerp(1.4,2.7,hv),re:lerp(.9,.1,hv),le:lerp(.9,.1,hv),rsy:-.2,lsy:.2,cx:lerp(.3,-.4,hv),rp:lerp(.2,-.2,hv),tw:lerp(0,f.backT?2.6:.0,hv),hy:0,rhx:.7,rk:1,lhx:.3,lk:.8,wx:-.2,ry:-g})}
 else if(st==='sp'){const K=f.sp.k,a=T,fire=ss(.12,.3,a),W=1-ss(.5,.75,a);
  if(K==='burst')ov(P,W,{lsx:lerp(.5,2.9,fire),rsx:lerp(.5,2.6,fire),lsz:.5,rsz:.5,le:.2,re:.2,cx:-.3*fire,tw:0,hy:0,rp:-.12,ry:1.5*fire,wx:.2,rhx:.3,lhx:.3,rk:.4,lk:.4});
  else if(K==='cloud')ov(P,W,{lsx:1.5,le:lerp(2.2,1.2,fire),lsy:.4,rsx:.3,cx:lerp(-.3,.3,fire),hx:lerp(-.4,.2,fire),tw:-.1,hy:.1,rp:lerp(-.15,.1,fire)});
  else if(K==='dome')ov(P,1,squat({lsx:1.3,rsx:1.3,le:1.9,re:1.9,lsy:.7,rsy:-.7,cx:.25,tw:0,hy:0,wx:-.5},.55));
  else if(K==='blink')ov(P,W,{rp:.6,sq:-.3*ss(0,.2,a),lsx:-.6,rsx:-.6,tw:0,hy:0});
  else ov(P,W,{lsx:lerp(.95,1.52,fire),rsx:lerp(.95,1.52,fire),le:lerp(1.95,.04,fire),re:lerp(1.95,.04,fire),lsz:lerp(.12,-.34,fire),rsz:lerp(.12,-.34,fire),rp:lerp(.12,-.25,fire),cx:lerp(.22,-.14,fire),cy:0,tw:0,hy:0,rhx:.46,lhx:-.46,rk:.3,lk:.26,hx:.1,sq:.06*fire,wx:.5})}
 else if(st==='super'){const a=T,c=1-ss(.75,.95,a),sh=Math.sin(t*40)*.03;ov(P,1,{lsx:lerp(1.5,-.5,c),rsx:lerp(1.5,-.5,c),lsz:lerp(-.2,1.1,c),rsz:lerp(-.2,1.1,c),le:.3,re:.3,cx:lerp(-.1,-.35,c)+sh,rp:-.15*c,tw:0,hy:0,hx:-.3*c,ry:3*c,rhx:.3,lhx:.3,rk:.6,lk:.6,wx:.4,cz:sh})}
 else if(st==='win'&&(f.ch.ix||0)%4===1){const g=Math.sin(t*4);ov(P,1,{tw:.3,hy:-.3,cx:-.2,hx:-.2,rsx:3,re:.05,rsz:.15,wx:.1,lsx:.3,lsz:.8,le:1.9,rhx:.1,lhx:-.1,rk:.1,lk:.1,ry:.4*Math.abs(g)})}
 else if(st==='win'&&(f.ch.ix||0)%4===2){const g=Math.sin(t*5);ov(P,1,{tw:.2,hy:-.2,cx:-.12,hx:.25+.2*Math.max(0,g),rsx:1,lsx:1,rsy:-.9,lsy:.9,re:1.9,le:1.9,rsz:.1,lsz:.1,rhx:.15,lhx:-.15,rhz:.15,lhz:.15,rk:.1,lk:.1,wx:-.6})}
 else if(st==='win'&&(f.ch.ix||0)%4===3){const g=Math.sin(t*8),g2=Math.cos(t*8);ov(P,1,{tw:.7*g,hy:-.4*g,cy:.3*g,cx:0,rsx:1.6+.9*g,lsx:1.6-.9*g,re:1,le:1,rsz:.4,lsz:.4,rhx:.4*g2,lhx:-.4*g2,rk:.5+.4*g2,lk:.5-.4*g2,ry:Math.abs(g)*2,rr:.12*g,wx:.4})}
 else if(st==='win'){const g=Math.sin(t*6),g2=Math.cos(t*6);ov(P,1,{tw:0,hy:0,cx:-.15,rsx:2.7+.2*g,lsx:2.4+.2*g2,rsz:.3,lsz:.4,re:.3,le:.5,rhx:.1,lhx:.1,rk:.2+.2*Math.max(0,g),lk:.2+.2*Math.max(0,-g),ry:Math.abs(g)*1.6,wx:.2,rsy:0,lsy:0})}
 else if(st==='taunt'){const g=Math.sin(t*9),W=1-ss(.8,1,T),v=(f.ch.ix||0)%5;
  ov(P,W,v===0?{tw:-.2,hy:.2,rsx:.4,re:.3,lsx:1.5,le:.05,lsy:-.1,cx:.15,rp:.1,rhx:.5,lhx:-.3,rk:.5,lk:.3,wx:1}
   :v===1?{tw:0,hy:0,lsx:1.45,le:1.1+.8*g,lsy:.1,rsx:.2,cx:-.1,rhx:.1,lhx:.1,rk:.2,lk:.2,wx:1,hz:.15*g}
   :v===2?{tw:0,hy:0,cx:-.3,hx:-.4+.1*g,rsx:.5,lsx:.5,rsz:.9,lsz:.9,re:1.9,le:1.9,ry:Math.abs(g)*.8,rhx:.05,lhx:.05,rk:.1,lk:.1,wx:.6}
   :v===3?{tw:.6*g,hy:-.3*g,cy:.3*g,rsx:2.4+.4*g,lsx:2.4-.4*g,re:.8,le:.8,rhx:.3+.3*g,lhx:.3-.3*g,rk:.6,lk:.6,ry:Math.abs(g)*1.4,cx:0,wx:.3}
   :{tw:0,hy:0,cx:.95*ss(0,.25,T),hx:.3,rsx:.3,lsx:-.6,rsz:.5,lsz:.2,re:.2,le:1.4,rhx:.2,lhx:.2,rk:.3,lk:.3,wx:1.2})}
 else if(st==='lose')ov(P,1,squat({tw:0,hy:0,cx:.7,hx:.5,rsx:.3,lsx:.3,re:.2,le:.2,rsz:.2,lsz:.2,wx:1.4},1.15));
 else if(st==='intro'){const u=ss(0,1,T);ov(P,1-u,{tw:0,hy:0,cx:-.05,rsx:lerp(2.6,1,u),re:.4,wx:.3,lsx:.2,le:.4,rhx:0,lhx:0,rk:.1,lk:.1})}
 if(f.selfT>FT.clk)ov(P,1,{lsx:2.2,le:2.55,lsy:-.5,lsz:-.2,hx:-.55,hz:.35,cx:-.25,tw:.2,hy:-.2});
 return P}
function drawRig(M,S,f,dr){const c=S.cur,sq=clamp(c.sq,-.5,.6),sy=1+sq,sx=1/Math.sqrt(sy),w=M.w||1;
 const rl=THIGH*Math.cos(c.lhx)+SHIN*Math.cos(c.lhx-c.lk),rr=THIGH*Math.cos(c.rhx)+SHIN*Math.cos(c.rhx-c.rk);
 const flat=Math.abs(c.rp)>.75?0:1,gy=(Math.max(rl,rr)-(THIGH+SHIN))*flat;
 mT(0,c.ry+gy,0);mRY(c.tw+(f._spin||0));
 if(f._flip){mT(0,9,0);mRX(f._flip);mT(0,-9,0)}
 mRX(c.rp);mRZ(c.rr);mS(sx,sy,sx);
 mT(0,HIP,0);mRY(c.pt);draw(M.pelvis,dr);
 for(const s of[-1,1]){const hx2=s<0?c.lhx:c.rhx,hz2=s<0?c.lhz:c.rhz,kn=s<0?c.lk:c.rk;
  mPush();mT(s*2.1*w,0,0);mRZ(s*hz2);mRX(-hx2);draw(M.thigh,dr);mT(0,-THIGH,0);mRX(Math.max(0,kn));draw(M.shin,dr);mPop()}
 mT(0,2.4,0);mRY(c.cy-c.pt);mRX(c.cx);mRZ(c.cz);draw(M.chest,dr);
 for(const s of[-1,1]){const L=s<0,ax=L?c.lsx:c.rsx,ay=L?c.lsy:c.rsy,az=L?c.lsz:c.rsz,el=L?c.le:c.re;
  mPush();mT(s*5.6*w,4.2,0);mRZ(s*az);mRY(ay);mRX(-ax);draw(M.uarm,dr);mT(0,-3,0);mRX(-Math.max(0,el));draw(M.farm,dr);
  if(!L){const wm=WM[f.ch.wpn];mT(0,-2.9,0);mRX(.2+c.wx);if(wm&&!f.nowpn)draw(wm,dr);
   if(f.trail>0)trailSample(S,Math.max(7,f.ch.W.len))}
  mPop()}
 mT(0,5,0);mRY(c.hy);mRX(c.hx);mRZ(c.hz);if(M.hs&&M.hs!==1)mS(M.hs);draw(M.head,dr)}
/* one entry point. f: {id,ch,x,y,z,yaw,st,t,...}; o: {c,add,scale,frozen} */
function drawFighter(f,o){o=o||{};const dt=o.frozen?0:ADT,S=aState(f.id,f.x,f.z,f.yaw),M=FM[f.ch.id];
 aStep(S,f.x,f.z,dt);S.yaw=f.yaw;
 const fast=f.st&&f.st!=='idle'&&f.st!=='win'&&f.st!=='lose'&&f.st!=='intro',P=fPose(f,S);
 aSpring(S,P,dt,fast?1100:300,fast?44:24);
 if(f.vis!==undefined&&f.vis<=.02)return S;
 const dr=(o.c||o.add)?{c:o.c,add:o.add}:null,sc=M.s*(o.scale||1)*(f.vis===undefined?1:f.vis);
 if(!o.noshadow&&(f.y||0)>-2)shadow(f.x,f.z,6.4*M.s*(1-Math.min(.6,(f.y||0)/50)));
 mPush();mT(f.x,f.y||0,f.z);mRY(S.yaw);mS(sc);drawRig(M,S,f,dr);mPop();
 if(S.tips&&S.tips.length)trailDraw(S,f.ch.col);return S}
/* weapon trails (Rootdeep 64's fx.js) */
function wpt(x,y,z){const m=RN.m;return[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]}
function trailSample(S,len){const now=time;S.tips=S.tips||[];S.tips.push({a:wpt(0,0,1.5),b:wpt(0,0,len),t:now});while(S.tips.length&&now-S.tips[0].t>.16)S.tips.shift()}
function trailDraw(S,col){const T=S.tips;while(T.length&&time-T[0].t>.16)T.shift();if(T.length<2)return;const c=hex(col),now=time;
 for(let i=1;i<T.length;i++){const p=T[i-1],q=T[i];if(q.t-p.t>.06)continue;const fa=clamp(1-(now-p.t)/.16,0,1),fb=clamp(1-(now-q.t)/.16,0,1);if(fa<=0&&fb<=0)continue;
  const ca=[c[0]*fa,c[1]*fa,c[2]*fa],cb=[c[0]*fb,c[1]*fb,c[2]*fb],wa=[fa*.9,fa*.9,fa*.9],wb=[fb*.9,fb*.9,fb*.9];
  ribbon(p.a,p.b,q.b,q.a,ca,ca,cb,cb);
  const ea=[lerp(p.a[0],p.b[0],.8),lerp(p.a[1],p.b[1],.8),lerp(p.a[2],p.b[2],.8)],eb=[lerp(q.a[0],q.b[0],.8),lerp(q.a[1],q.b[1],.8),lerp(q.a[2],q.b[2],.8)];
  ribbon(ea,p.b,q.b,eb,wa,wa,wb,wb)}}
