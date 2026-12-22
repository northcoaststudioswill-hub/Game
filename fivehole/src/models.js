/* models and animation springs from Pocket Lantern vs Mistake Bay (unchanged apart from the patches in build.py) */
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
 buildWeapons();buildObjs();for(const c of CH.concat(BOSS))FM[c.id]=buildFighter(c);for(const k in XCH){XCH[k].id=k;XCH[k].W=WCLS.fist;FM[k]=buildFighter(XCH[k])}}
/* extras: in a super's scene, never on the roster. Trump is as drawn in Knockout's WAR CRIMINAL scene. */
const XCH={
 inmate1:{n:'INMATE',col:'#f86a10',look:{skin:'#c69472',hair:'buzz',hc:'#1c140e',top:'#f86a10',top2:'#ff8a30',bot:'#f86a10',boot:'#f4f4f4'}},
 inmate2:{n:'INMATE',col:'#f86a10',look:{skin:'#f0c8a0',hair:'bald',hc:'#503828',top:'#f86a10',top2:'#ff8a30',bot:'#f86a10',boot:'#f4f4f4',acc:['beard'],w:1.14}},
 inmate3:{n:'INMATE',col:'#f86a10',look:{skin:'#8a5a3a',hair:'buzz',hc:'#181818',top:'#f4f4f4',bot:'#f86a10',boot:'#f4f4f4',s:1.08}},
 guard:{n:'GUARD',col:'#2a3a5a',look:{skin:'#f0c8a0',hair:'buzz',hc:'#3a2414',hat:'cap',hatc:'#1c2440',top:'#2a3a5a',bot:'#1c2440',acc:['stache']}},
 trump:{n:'TRUMP',col:'#f0c040',look:{skin:'#f0a868',hair:'comb',hc:'#f0c040',top:'#1c2440',bot:'#1c2440',acc:['tie'],w:1.15}}};
function shadow(x,z,r,a){a=a===undefined?.36:a;if(NG.shOn){a*=.5;r*=.8}mPush();mT(x,.35,z);mS(r,1,r*.92);drawT(MESH.disc,{c:BLACK,a,unlit:true});mPop()}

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
 W('gram',b=>{b.box(0,0,5,1.2,1.2,10,'#efe8d4','#ffffff');b.xf(0,0,12,1.5708,0,0).cyl(0,-2.4,0,3,3,4.8,8,'#a87a3a','#e8c25a').rst();b.xf(0,0,7.5,0,0,0).cyl(0,-.4,0,2.6,2.6,.8,8,'#7a5ac8','#b89af8',true).rst();b.box(0,0,14.8,3.4,3.4,.8,'#6a4a22')});
 W('ram',b=>{b.box(0,0,5,1.2,1.2,10,'#3a3440','#6a6070');b.xf(0,0,12,1.5708,0,0).cyl(0,-2.4,0,3,3,4.8,8,'#585060','#989098').rst();b.xf(0,0,7.5,0,0,0).cyl(0,-.4,0,2.6,2.6,.8,8,'#a03020','#ff5a4a',true).rst();b.box(0,0,14.8,3.4,3.4,.8,'#28242c')});
 W('screwdriver',b=>{b.xf(0,0,0,1.5708,0,0).cyl(0,0,0,1.5,1.3,5.4,8,'#ff2e88','#ff80b8').rst();b.box(0,0,10.5,.8,.8,10,st,'#f0f0f8');b.box(0,0,16,1.8,.4,1.6,st,'#f0f0f8')});
 W('boom',b=>{b.box(0,0,3.4,.7,.7,6.8,'#282830');b.xf(0,0,6.8,-.5,0,0).box(0,0,2,.7,.7,4,'#282830').rst();b.sph(0,2,10.6,2,2,2.6,6,4,'#383840','#888890');b.box(0,2,8.4,2.4,2.4,.5,'#ffd400')});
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
 W('hourglass',b=>{b.box(0,0,6,.8,.8,12,'#1f4a5a','#3a8a9a');b.xf(0,0,14.6,1.5708,0,0).cyl(0,-2.8,0,2.5,.4,2.8,8,'#9ffcff','#e0ffff').cyl(0,0,0,.4,2.5,2.8,8,'#9ffcff','#e0ffff').cyl(0,-3.3,0,2.9,2.9,.5,8,'#1f4a5a','#3a8a9a').cyl(0,2.8,0,2.9,2.9,.5,8,'#1f4a5a','#3a8a9a').sph(0,-2.3,0,1.9,.9,1.9,6,3,'#ffe27a','#fff3b0').rst();for(let i=0;i<3;i++){const a=i/3*6.2832;b.box(Math.cos(a)*2.6,Math.sin(a)*2.6,14.35,.3,.3,6.2,'#1f4a5a')}});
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
 O('chairb',b=>{b.box(0,.6,0,1,.14,1,'#2a5a8a','#3a7ab8');b.box(0,1.2,-.45,1,1.1,.14,'#2a5a8a','#3a7ab8');for(const x of[-.4,.4])for(const z of[-.4,.4])b.box(x,.3,z,.12,.6,.12,'#28222c')});
 O('podtable',b=>{b.box(0,.95,0,1.3,.1,2.4,'#24242e','#3c3c4a');b.box(0,.89,0,1.32,.03,2.42,'#ff2e88');for(const z of[-.8,.8])b.box(0,.45,z,.22,.9,.22,'#18181e');b.box(0,.03,0,.9,.06,2,'#18181e')});
 O('podmic',b=>{b.box(0,.02,0,.42,.04,.32,'#1c1c22');b.box(0,.36,0,.07,.68,.07,'#30303a');b.box(0,.66,.06,.2,.06,.2,'#ff2e88');b.sph(0,.82,.06,.15,.22,.15,6,4,'#1c1c22','#4a4a56')});
 O('podscr',b=>{b.box(0,0,0,3.2,2,.24,'#16161e','#26262e');b.box(0,0,.13,3,1.8,.04,'#0a0a12');b.box(0,.74,.16,3,.3,.04,'#ff2e88','#ff70b0');for(let i=0;i<4;i++){b.box(-.45,.3-i*.3,.16,1.8,.13,.03,'#e8e8f0');b.box(1.08,.3-i*.3,.16,.62,.13,.03,i%2?'#ff4a5a':'#b6ff00')}b.box(0,-1.06,0,3.3,.12,.34,'#ff2e88')});
 O('podpole',b=>{b.box(0,.5,0,1,1,1,'#30303a','#44444e')});
 O('pump',b=>{b.box(0,.3,0,1,2.2,.7,'#d83030','#f05a50');b.box(0,.75,.36,.66,.5,.04,'#101418');b.box(0,.75,.385,.5,.12,.02,'#60ff90');b.box(0,1.48,0,1.1,.16,.8,'#f0f0f0');b.box(0,-.78,0,1.3,.08,1,'#3a3a40');b.box(.56,.3,.1,.12,.9,.12,'#202024');b.box(.62,-.1,.1,.2,.3,.2,'#ffd94d')});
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
const FXS={screen:['@screen',9,null,0,0],sheet:['@podscr',5,null,0,0],pump:['@pump',6,null,0,0],stampo:['@stampo',9,null,0,0],toycar:['@toycar',3,null,0,0],cookie:['@cookie',3,null,0,2],chairo:['@chairo',7,null,0,0],ad:['@ad',5,null,0,1],bello:['@bello',3.4,null,0,2],coin:['@coin',2.2,null,0,2],cash:['@cash',2.4,null,0,1],button:['@button',6,null,0,0],sprout:['@sprout',.6,null,0,0],laser:['cube',[1.6,1.6,9],'#ff5070',1,0],water:['sph',[3.2,3.2,5],'#60b8f8',1,0],bullet:['cube',[1,1,3.4],'#ffd94d',1,0],heart:['@heart',3.2,null,0,1],star:['@star',3.4,null,0,2],
 box:['@box',2.6,null,0,2],bottle:['@bottle',2.8,null,0,2],page:['@page',3,null,0,2],rock:['@rock',4.4,null,0,2],bubble:['sph',[1,1,1],'#bdeffb',1,0],thorn:['@thorn',2.6,null,0,0],
 arrow:['@arrow',3.2,null,0,0],wrap:['@wrap',2.4,null,0,2],slush:['sph',[2.6,2.6,2.6],'#2868f8',1,0],can:['@can',2.6,null,0,2],redline:['cube',[1.2,.5,10],'#ff2020',1,0],
 light:['sph',[3,3,3],'#fff3b0',1,0],crown:['@crown',9,null,0,1],bar:['@bar',9,null,0,0],cone:['@cone',8,null,0,0],tent:['@tent',10,null,0,0],glitch:['cube',[9,14,9],'#ff40c0',1,3],air:['sph',[3,3,3],'#e8f8ff',1,0],root:['@thorn',7,null,0,0]};
function drawFxShape(key,x,y,z,yaw,sc,a,still,up){const F=FXS[key]||FXS.light;mPush();mT(x,y,z);mRY(yaw||0);if(up)mRX(-1.5708);
 if(still){}else if(F[4]===1)mRY(time*4);else if(F[4]===2){mRX(time*9);mRZ(time*5)}else if(F[4]===3){mS(1+Math.sin(time*50)*.3,1,1+Math.cos(time*43)*.3)}
 if(F[0][0]==='@'){mS((F[1])*(sc||1));draw(OBJ[F[0].slice(1)])}
 else{const s=F[1];mS(s[0]*(sc||1),s[1]*(sc||1),s[2]*(sc||1));drawT(MESH[F[0]],{c:hex(key==='glitch'?['#ff40c0','#40f0ff','#fff040'][(time*20|0)%3]:F[2]),a:a===undefined?.9:a,unlit:true,glow:!!F[3]})}
 mPop()}

/* ---------- fighters ---------- */
const HAIRHEAD={erin:1,scout:1}; /* the HEADS that are hair, not a hat: a toque goes on over them */
const HEADS={ /* Rootdeep 64's heads, unchanged */
 will:b=>{b.sph(0,6.4,-.2,5.5,3.9,5.4,8,5,'#9a5a2c','#c88848');b.box(0,5.5,4.7,7.2,1,3.2,'#9a5a2c','#c88848');b.sph(0,10,0,.9,.9,.9,5,3,'#c88848')},
 erin:b=>{b.sph(0,5.6,-1.1,5.7,5.4,5.3,8,6,'#b84828','#e87848');b.box(0,1.2,-3.8,8.4,7.6,2.6,'#b84828','#e87848');b.box(-4.6,3,1,1.5,5.5,3,'#b84828','#e87848');b.box(4.6,3,1,1.5,5.5,3,'#b84828','#e87848')},
 marcus:b=>{b.sph(0,6.5,-.2,5.4,3.8,5.3,8,5,'#284878','#5080b8');b.box(0,5.6,4.9,7.4,1,3.6,'#284878');b.box(0,1.9,3.5,6.6,3,2.8,'#704828','#8a6038');b.box(-4,3,2,1.4,3.6,2.6,'#704828');b.box(4,3,2,1.4,3.6,2.6,'#704828')},
 ranger:b=>{b.cyl(0,6.7,0,8.2,8.2,.9,10,'#c8a060','#e8c888');b.cyl(0,7.4,0,4.6,3.9,3.6,8,'#c8a060','#e8c888');b.cyl(0,7.5,0,4.7,4.6,1.1,8,'#c03030')},
 scout:b=>{b.sph(0,5.2,-.7,5.8,5.6,5.5,8,6,'#3c8840','#78c870');b.box(-2,4.7,4.5,2.6,2.3,.9,'#e0f8ff');b.box(2,4.7,4.5,2.6,2.3,.9,'#e0f8ff');b.box(0,4.7,4.4,1.6,.8,.7,K);b.box(-2,4.6,4.9,1,1.2,.4,K);b.box(2,4.6,4.9,1,1.2,.4,K)}};
function hairHat(b,L){const hc0=L.hc||'#403020',hc=hc0,h2=shade(hc,1.3),bd=L.beardc||hc0,bd2=shade(bd,1.25),hat=L.hat,hC=L.hatc||'#c83838',hC2=shade(hC,1.3),A=L.acc||[];
 switch(hat?'':L.hair){case'buzz':b.sph(0,6.3,-.3,5.25,3.5,5.15,8,5,hc,h2);break;
  case'comb':b.sph(0,6.4,-.4,5.4,3.9,5.3,8,5,hc,h2);b.box(.6,8.6,2.4,6.6,1.6,4.4,hc,h2);break;
  case'bob':b.sph(0,5.8,-.9,5.7,5,5.3,8,6,hc,h2);b.box(-4.6,3.4,.6,1.5,4.6,3.4,hc);b.box(4.6,3.4,.6,1.5,4.6,3.4,hc);break;
  case'long':b.sph(0,5.6,-1.1,5.7,5.4,5.3,8,6,hc,h2);b.box(0,1,-3.8,8.4,8,2.6,hc,h2);b.box(-4.6,2.4,.6,1.5,6.4,3,hc);b.box(4.6,2.4,.6,1.5,6.4,3,hc);break;
  case'curly':for(let i=0;i<9;i++){const a=i/9*6.2832;b.sph(Math.cos(a)*3.9,7.2+(i%2),Math.sin(a)*3.9-.4,2.5,2.5,2.5,5,4,hc,h2)}b.sph(0,9,0,3.2,2.6,3.2,6,4,hc,h2);break;
  case'spike':b.sph(0,6.3,-.3,5.2,3.4,5.1,8,5,hc,h2);for(let i=0;i<6;i++){const a=i/6*6.2832;b.cyl(Math.cos(a)*2.6,8.4,Math.sin(a)*2.6,1.6,0,3.6,4,hc,h2)}b.cyl(0,8.8,0,1.8,0,4.2,4,hc,h2);break;
  case'pony':b.sph(0,6.3,-.3,5.25,3.5,5.15,8,5,hc,h2);b.sph(0,7,-5.4,1.8,1.8,1.8,5,4,hc);b.box(0,3.6,-6,1.6,5.4,1.4,hc,h2);break;
  case'flow':b.sph(0,6.2,-.6,5.6,4.3,5.4,8,6,hc,h2);for(let i=0;i<7;i++){const a=-1.5+i*.5;b.sph(Math.sin(a)*4.9,3.4-.5*Math.cos(a),-Math.cos(a)*4.6-.4,1.9,2.7,1.9,5,4,hc,h2)}break;
  case'mullet':b.sph(0,6.4,-.3,5.3,3.6,5.2,8,5,hc,h2);b.box(0,2.2,-4.3,7.4,7.6,2.4,hc,h2);b.box(0,-1.4,-4.7,5.8,2.4,2,hc);break;
  case'afro':b.sph(0,7.4,-.6,7.4,6.4,7,10,7,hc,h2);break;
  case'mohawk':for(let i=0;i<6;i++){const a=-.9+i*.42;b.box(0,6.2+Math.cos(a)*4.6,-Math.sin(a)*5,1.6,3.6,2.4,hc,h2)}break;
  case'braids':b.sph(0,6.2,-.4,5.35,3.8,5.2,8,5,hc,h2);for(const x of[-4.4,4.4])for(let i=0;i<5;i++)b.sph(x*(1+.03*i),3.4-i*1.9,-1.6,1.15,1.15,1.15,5,4,i%2?h2:hc);break;
  case'undercut':b.sph(0,5.7,-.4,5.1,3.2,5,8,5,shade(hc,.6));b.sph(.9,8.1,.4,4.6,2.3,4.8,8,5,hc,h2);b.box(2.2,7.4,3.9,5,1.9,2,hc,h2);break;
  case'bun':b.sph(0,6,-.6,5.5,4.4,5.3,8,5,hc,h2);b.sph(0,10.4,-1.6,2.5,2.3,2.5,6,4,hc,h2);break}
 if(hat&&L.hair&&L.hair!=='bald'){ /* hair showing under the hat */
  if(L.hair==='mullet'){b.box(0,2.2,-4.3,7.4,7.6,2.4,hc,h2);b.box(0,-1.4,-4.7,5.8,2.4,2,hc)}
  else if(L.hair==='braids'){for(const x of[-4.6,4.6])for(let i=0;i<5;i++)b.sph(x*(1+.03*i),3.2-i*1.9,-1.6,1.15,1.15,1.15,5,4,i%2?h2:hc)}
  else if(L.hair==='afro'){for(let i=0;i<9;i++){const a=.35+i*.72;b.sph(Math.cos(a)*5.2,4.6,-Math.abs(Math.sin(a))*4.2-.8,2.3,2.6,2.3,5,4,hc,h2)}}
  else if(L.hair==='flow'){for(let i=0;i<7;i++){const a=-1.5+i*.5;b.sph(Math.sin(a)*5,3.2-.5*Math.cos(a),-Math.cos(a)*4.7-.4,2,2.7,2,5,4,hc,h2)}}
  else if(L.hair==='bob'||L.hair==='long'){const lg=L.hair==='long';b.box(-4.5,lg?2.4:3.2,-1,1.4,lg?6.4:4.4,3,hc);b.box(4.5,lg?2.4:3.2,-1,1.4,lg?6.4:4.4,3,hc);b.box(0,lg?1.6:2.6,-3.8,8.4,lg?8:5,2.4,hc,h2);
   if(hat==='crown'||hat==='band'||hat==='visor')b.sph(0,5.3,-1.1,5.35,4.2,5.2,8,6,hc,h2)} /* a crown sits on hair, not on a bare scalp with panels stuck to it */
  else if(L.hair==='pony'){b.sph(0,5.6,-5.4,1.8,1.8,1.8,5,4,hc);b.box(0,2.4,-6,1.6,5,1.4,hc,h2)}
  else if(L.hair==='comb'){b.box(-4.45,5.7,-1.5,.9,2.2,3.8,hc);b.box(4.45,5.7,-1.5,.9,2.2,3.8,hc);b.box(0,4.9,-4.1,7.4,3.4,1.5,hc)}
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
 for(const a of A){if(a==='glasses'){const gc=L.glc||K;for(const x of[-2,2]){b.box(x,5.85,5,3,.45,.5,gc);b.box(x,3.45,5,3,.45,.5,gc);b.box(x-1.3,4.65,5,.45,2.6,.5,gc);b.box(x+1.3,4.65,5,.45,2.6,.5,gc);b.box(x+.6,5.2,4.95,.5,.6,.3,'#e8f8ff')}b.box(0,5,5,1.2,.4,.5,gc);b.box(-4.3,5,2.6,.4,.4,5,gc);b.box(4.3,5,2.6,.4,.4,5,gc)}
  else if(a==='shades')b.box(0,4.7,4.9,7.4,1.9,.7,'#101018');
  else if(a==='beard'){b.box(0,1.9,3.5,6.6,3,2.8,bd,bd2);b.box(-4,3,2,1.4,3.6,2.6,bd);b.box(4,3,2,1.4,3.6,2.6,bd);b.box(0,2.5,5,2,.5,.3,'#6a2a28')}
  else if(a==='longbeard'){b.box(0,1.6,3.6,6.4,3.4,2.6,bd,bd2);b.box(-4,3,2,1.4,3.6,2.6,bd);b.box(4,3,2,1.4,3.6,2.6,bd);b.cyl(0,-5.4,3.9,.5,3.1,7,5,bd,bd2);b.box(0,3.3,5,3.6,.9,.7,bd2);b.box(-1.9,6.1,4.9,2.3,.8,.7,bd2);b.box(1.9,6.1,4.9,2.3,.8,.7,bd2)}
  else if(a==='stubble'){const c=shade(L.skin||'#e8b890',.72);b.box(0,1.7,4,6,2.2,1.5,c);b.box(-4.2,2.6,2.4,.9,2.8,2.4,c);b.box(4.2,2.6,2.4,.9,2.8,2.4,c)}
  else if(a==='goatee'){b.box(0,1,4.5,2.8,2.2,1.4,bd,bd2);b.box(0,2.95,4.85,3.6,.7,.7,bd)}
  else if(a==='stitch'){b.box(2.6,6.9,4.35,2.4,.5,.4,'#f4f4f8');b.box(2.6,6.9,4.4,.5,1.3,.4,'#f4f4f8')}
  else if(a==='tooth')b.box(.75,2.25,4.85,.8,.7,.3,'#14101c');
  else if(a==='kippah')b.sph(0,9.1,-1.2,3.5,1.3,3.5,8,4,'#c8ccd8','#f8f8f8');
  else if(a==='phones'){b.cyl(0,9.4,0,5.3,5.3,.9,10,'#2a2a34','#4a4a58',true);b.box(-5.3,4.6,0,1.4,3.4,3,L.pc||'#ff2e88');b.box(5.3,4.6,0,1.4,3.4,3,L.pc||'#ff2e88')}
  else if(a==='stache'){b.box(0,2.9,4.9,4.4,1.1,.9,bd);b.box(-2.2,2.3,4.8,.8,.8,.7,bd);b.box(2.2,2.3,4.8,.8,.8,.7,bd)}}}
function buildFighter(ch){const L=ch.look,k=L.k||'h',w=L.w||1,m={w,s:L.s||1};let b;
 const P=(f)=>{b=new MB();f(b);return b.done()};
 if(k==='h'){const sk=L.skin||SKIN,top=L.top,top2=L.top2||shade(top,1.28),sl=L.sleeve||top,sl2=shade(sl,1.25),pant=L.bot,A=L.acc||[],H=x=>A.includes(x),boot=L.boot||BOOT;
  m.pelvis=P(b=>{if(L.dress){b.cyl(0,-4.1,0,6*w,4.2*w,5.7,8,top,top2);b.cyl(0,-4.1,0,6.25*w,6.1*w,.9,8,L.trim||top2,L.trim||top2);
    if(H('clock')){b.xf(0,.1,4.3,1.5708,0,0).cyl(0,0,0,2.4,2.4,.5,12,'#d8b040','#f8e080').cyl(0,.5,0,2,2,.25,12,'#fff8e7','#ffffff').rst();b.box(0,.8,5.15,.35,1.5,.2,K);b.box(.55,.1,5.15,1.2,.3,.2,K);for(let i=0;i<4;i++){const a=i*1.5708;b.box(Math.cos(a)*1.55,.1+Math.sin(a)*1.55,5.12,.3,.3,.2,'#1f4a5a')}}}
   else{b.box(0,1.2,0,8.2*w,2.6,5,pant);b.box(0,.6,2.55,.3,1.4,.2,shade(pant,.7));
    if(L.belt){b.box(0,2.2,0,8.6*w,1.1,5.4,L.belt);b.box(0,2.2,2.75,1.5,1.2,.3,'#f8d030','#fff3b0')}}
   if(H('toolbelt')){b.box(0,2.1,0,8.8*w,1.2,5.5,'#7a4a28','#a06a3a');b.box(-3.9*w,.9,1.4,1.8,2.2,2.4,'#5a3418','#7a4a28');b.box(3.9*w,.9,1.4,1.8,2.2,2.4,'#5a3418','#7a4a28');b.box(-3.9*w,2.6,1.6,.5,2.2,.5,'#c8c8d0');b.box(3.9*w,2.5,1.2,.6,1.8,.6,'#e83030');b.box(0,2.1,2.8,1.4,1.2,.3,'#c8c8d0')}
   if(H('holster')){b.box(0,2.2,0,8.7*w,1,5.4,K);b.box(4.4*w,.8,.4,1.4,2.6,2.4,K,'#484058');b.box(4.4*w,2.3,.4,1,1,1.6,'#787888');b.box(-4.3*w,1.2,.6,1.2,1.6,1.8,K)}
   if(H('apron'))b.box(0,.6,2.6,6.4*w,3.6,.5,L.apc||'#f4f0e0',shade(L.apc||'#f4f0e0',1.1));
   if(H('rings'))for(let i=0;i<10;i++){const a=i/10*6.2832;b.xf(Math.cos(a)*4.9*w,-.9,Math.sin(a)*4.9*w,0,-a,0).box(0,0,0,.5,.7,2.2,'#f8d030','#fff3b0').rst()}});
  m.chest=P(b=>{if(L.dress){b.cyl(0,-.7,0,4.3*w,3.8*w,5.7,8,top,top2);b.cyl(0,-.8,0,4.5*w,4.45*w,.8,8,L.cord||shade(top,.7),L.cord||shade(top,.9));b.cyl(0,4.4,0,3.95*w,3.9*w,.7,8,L.trim||top2,L.trim||top2)}
   else{b.box(0,2.5,0,8.4*w,5,5.2,top,top2);b.box(0,.25,0,8.5*w,.6,5.3,shade(top,.78));if(!L.hood&&!H('tie')&&!H('lapel'))b.box(0,4.7,2.5,2.4,.9,.5,sk)}
   if(L.over){b.box(0,1.8,2.7,6*w,4.6,.5,L.over,shade(L.over,1.25));b.box(-2.4*w,4.6,2.7,.9,2,.6,L.over);b.box(2.4*w,4.6,2.7,.9,2,.6,L.over);b.box(-2.4*w,3.9,3,.7,.7,.3,'#f8d030');b.box(2.4*w,3.9,3,.7,.7,.3,'#f8d030');b.box(0,2,3,2.6,1.6,.3,shade(L.over,.8));b.box(-2.4*w,2.6,-2.7,.9,6,.5,L.over);b.box(2.4*w,2.6,-2.7,.9,6,.5,L.over)}
   if(H('lapel')){b.box(0,3.5,2.62,2.2,3.2,.3,'#f4f4f4');b.xf(-1.7*w,3.3,2.72,0,0,.3).box(0,0,0,1.6,3.8,.4,shade(top,1.4)).rst();b.xf(1.7*w,3.3,2.72,0,0,-.3).box(0,0,0,1.6,3.8,.4,shade(top,1.4)).rst();b.box(.9,1,2.75,.6,.6,.3,K);b.box(.9,.1,2.75,.6,.6,.3,K)}
   if(H('tie')){b.box(0,3,2.8,1.2,3.8,.4,L.tiec||'#c03030');b.box(0,4.6,2.75,3,1.2,.4,'#f4f4f4');b.box(0,4.4,2.95,1.3,.9,.4,shade(L.tiec||'#c03030',.8))}
   if(H('buttons'))for(let i=0;i<3;i++)b.box(0,1+i*1.4,2.7,.7,.7,.3,L.btn||'#f4f4f4');
   if(H('zip')){b.box(0,2.4,2.66,.4,4.6,.3,'#d8d8e0');b.box(0,4.2,2.8,.8,.9,.3,'#f8d030')}
   if(H('pocket')){b.box(-2.2*w,3.2,2.68,2.2,1.9,.3,shade(top,.82));b.box(-2.6*w,4.3,2.75,.4,1.3,.3,'#3050c8');b.box(-1.9*w,4.2,2.75,.4,1.1,.3,'#e83030')}
   if(H('badge')){b.box(-2.3*w,3.4,2.72,1.8,1.8,.3,'#f8d030','#fff3b0');b.xf(-2.3*w,3.4,2.76,0,0,.785).box(0,0,0,1.6,1.6,.3,'#f8d030','#fff3b0').rst()}
   if(H('patch')){b.box(2.2*w,3.5,2.7,2.6,1.3,.3,'#f8f8f8');b.box(2.2*w,3.5,2.78,1.8,.4,.3,L.pc||'#c03030')}
   if(H('pin'))b.box(-2.6*w,3.8,2.95,.8,.8,.3,L.pinc||'#3a7af0');
   if(H('hivis')){b.box(0,1.5,0,8.55*w,.8,5.35,'#f8f040','#ffffa0');b.box(-2.2*w,3.4,0,1,3.4,5.35,'#f8f040','#ffffa0');b.box(2.2*w,3.4,0,1,3.4,5.35,'#f8f040','#ffffa0');b.box(0,1.5,0,8.6*w,.25,5.4,'#d8d8e0')}
   if(H('pouch')){b.box(0,1.2,2.66,4.8*w,1.9,.4,shade(top,.8));b.box(-.8,3.6,2.7,.3,2,.3,'#f0f0f0');b.box(.8,3.4,2.7,.3,2.4,.3,'#f0f0f0')}
   if(H('susp')){for(const x of[-2.3,2.3]){b.box(x*w,2.6,2.68,.9,5,.3,L.suc||'#a03030');b.box(x*w,2.6,-2.68,.9,5,.3,L.suc||'#a03030')}}
   if(H('apron')){b.box(0,2,2.7,5.6*w,4.4,.4,L.apc||'#f4f0e0',shade(L.apc||'#f4f0e0',1.1));b.box(0,1.6,2.95,2.6,1.4,.3,shade(L.apc||'#f4f0e0',.85))}
   if(H('cardi')){b.box(-2.9*w,2.4,2.66,2.5*w,4.9,.4,L.cc||'#8a6a48',shade(L.cc||'#8a6a48',1.2));b.box(2.9*w,2.4,2.66,2.5*w,4.9,.4,L.cc||'#8a6a48',shade(L.cc||'#8a6a48',1.2));for(let i=0;i<3;i++)b.box(1.9*w,.9+i*1.4,2.9,.6,.6,.3,'#f0e0c0')}
   if(H('sash'))b.xf(0,2.6,2.75,0,0,.7).box(0,0,0,1.6,9,.4,L.sashc||'#f8d030',L.sashc?shade(L.sashc,1.3):'#fff3b0').rst();
   if(H('chain')){b.box(0,3.6,2.75,3.6,.7,.4,'#f8d030');b.box(-1.6,4.3,2.7,.6,1,.4,'#f8d030');b.box(1.6,4.3,2.7,.6,1,.4,'#f8d030');b.box(0,2.5,2.8,1.6,1.6,.4,'#f8d030','#fff3b0')}
   if(H('plate')){b.box(0,2.8,2.7,7*w,4,.6,'#a8b8d8','#e0e8f8');b.box(-5*w,5.2,0,3,1.6,5.4,'#a8b8d8');b.box(5*w,5.2,0,3,1.6,5.4,'#a8b8d8')}
   if(H('cape'))b.box(0,-.6,-3.1,8.6*w,10.6,.6,L.sc||'#7a3ab0',shade(L.sc||'#7a3ab0',1.3));
   if(H('scarf')){b.box(0,5.1,0,7*w,1.3,5.8,L.sc||'#7a3ab0');b.box(2*w,3,2.8,1.6,3.6,.5,L.sc||'#7a3ab0');b.box(2*w,1.1,2.8,1.6,.5,.5,shade(L.sc||'#7a3ab0',1.4))}
   if(H('plate2'))b.box(0,1,2.75,3.6,1.1,.3,'#ffd400');
   if(H('pauld')){const g=L.trim||'#e8c25a';for(const s of[-1,1]){b.box(s*5.2*w,5.3,0,3.6,1.9,6,g,'#fff2c0');b.box(s*5.6*w,4.1,0,3,.9,5.4,shade(g,.75))}}
   if(H('washer')){b.xf(-1.3,4.4,2.72,0,0,-.45).box(0,0,0,.3,2.6,.3,'#5a5048').rst();b.xf(1.3,4.4,2.72,0,0,.45).box(0,0,0,.3,2.6,.3,'#5a5048').rst();
    b.xf(0,2.9,2.95,1.5708,0,0).cyl(0,0,0,1,1,.35,8,'#c8a45a','#fff2c0').rst();b.box(0,2.9,3.15,.6,.6,.1,'#2a2420')}
   if(H('cookie')){b.cyl(0,2.6,2.2,2.5,2.5,.6,10,'#2a6ad8','#5a9af8');b.box(-.9,3.6,2.9,1,1,.3,'#ffffff');b.box(.9,3.8,2.9,1,1,.3,'#ffffff');b.box(-.7,3.5,3.1,.4,.4,.2,K);b.box(1.1,3.7,3.1,.4,.4,.2,K);b.box(0,2,2.9,2.4,.9,.3,K);b.box(.4,1.8,3.1,1.1,1,.3,'#b8783a')}
   if(H('baby')){const bc=L.babyc||'#f8d030';b.box(0,1.6,3.6,5,5,2.2,bc,shade(bc,1.2));b.box(-2.2,4.4,2.9,.8,2.4,.6,shade(bc,.75));b.box(2.2,4.4,2.9,.8,2.4,.6,shade(bc,.75));b.sph(0,5,4.2,2.2,2.1,2,6,4,shade(sk,.9),sk);b.box(-.8,5.1,6,.5,.6,.3,K);b.box(.8,5.1,6,.5,.6,.3,K);b.box(0,4.3,6.1,.7,.7,.4,'#f06080');b.sph(0,6.6,4.2,1.9,1,1.8,5,3,shade(bc,1.3));b.sph(-2.6,-.4,4.4,.8,.8,.8,4,3,sk);b.sph(2.6,-.4,4.4,.8,.8,.8,4,3,sk)}});
  m.uarm=P(b=>{b.box(0,-1.5,0,2.6,3.3,2.7,sl,sl2);b.sph(0,.1,0,1.75,1.4,1.8,6,3,sl,sl2);if(H('stripe'))b.box(0,-1.5,0,2.75,3.3,.8,L.stc||'#f4f4f4')});
  m.farm=P(b=>{if(L.short){b.box(0,-1.2,0,2.2,2.7,2.3,shade(sk,.9),sk)}else{b.box(0,-1.2,0,2.4,2.7,2.5,sl,sl2);b.box(0,-2.3,0,2.6,.6,2.7,shade(sl,.75));if(H('stripe'))b.box(0,-1,0,2.55,2.2,.8,L.stc||'#f4f4f4')}
   if(H('wrist'))b.box(0,-2.2,0,2.7,.9,2.8,L.wrc||'#f4f4f4');if(H('watch')){b.box(0,-2.2,0,2.7,.6,2.8,K);b.box(1.3,-2.2,0,.4,1,1.2,'#f8d030')}
   if(L.glove){b.sph(0,-2.9,0,1.75,1.75,1.75,6,4,shade(L.glove,.8),L.glove);b.box(0,-2.2,0,2.7,.7,2.8,L.glove)}else b.sph(0,-2.9,0,1.6,1.6,1.6,6,4,shade(sk,.9),sk);
   b.box(.2,-3,1.3,.8,.9,.9,L.glove||sk)});
  m.thigh=P(b=>{b.box(0,-1.5,0,3,3.3,3.3,pant);if(H('stripe'))b.box(0,-1.5,0,3.15,3.3,.8,L.stc||'#f4f4f4');if(H('cargo'))b.box(0,-1.9,0,3.5,1.7,2.2,shade(pant,.82))});
  m.shin=P(b=>{if(L.shorts){b.box(0,-1.2,0,2.4,2.8,2.7,shade(sk,.9),sk);b.box(0,-1.9,0,2.6,1,2.9,'#f4f4f4')}else{b.box(0,-1.2,0,2.8,2.8,3.1,pant);if(H('stripe'))b.box(0,-1.2,0,2.95,2.8,.8,L.stc||'#f4f4f4')}
   b.box(0,-2.5,.5,3.3,1.7,4.3,boot,shade(boot,1.25));b.box(0,-3.2,.5,3.5,.45,4.5,shade(boot,.45));b.box(0,-2.1,2.2,2.4,.5,.9,shade(boot,1.5))});
  m.hs=L.hs||1;if(H('timerings'))m.rings=[[.7,7.4,'#9ffcff'],[9.2,5.4,'#9ffcff']];
  const HB=nh=>b=>{if(L.eye){b.sph(0,5.6,0,7.2,7,6.8,10,7,shade(sk,.8),sk);b.sph(0,5.6,5,4,4,2.4,8,5,shade(L.eye,.6),L.eye);b.sph(0,5.6,6.6,1.9,1.9,1.2,6,4,K);b.box(1,6.6,7.6,.8,.8,.3,'#ffffff');for(let i=0;i<6;i++){const a=i/6*6.2832;b.box(Math.cos(a)*5.4,5.6+Math.sin(a)*5.2,3.4,.5,.5,2.6,shade(L.eye,.8))}
     for(let i=0;i<9;i++){const a=i/9*6.2832+.3;b.xf(Math.cos(a)*6.9,5.6+Math.sin(a)*6.7,.5,0,0,a-1.5708).cyl(0,0,0,.9,0,3.2,4,shade(L.eye,.5),L.eye).rst()}
     for(let i=0;i<5;i++){const a=-.9+i*.45;b.box(Math.sin(a)*6.6,5.6+Math.cos(a)*6.4,3,.35,.35,1.8,'#e04060')}return}
   b.sph(0,4.6,0,5,4.8,4.8,8,6,shade(sk,.86),sk);
   if(L.head!=='scout'){ /* eyes, brows and mouth are drawn live now: faces.js */
    b.sph(-4.85,4.2,-.2,.9,1.3,1.1,5,3,shade(sk,.8),sk);b.sph(4.85,4.2,-.2,.9,1.3,1.1,5,3,shade(sk,.8),sk);
    b.box(0,3.5,4.95,1,.9,.7,shade(sk,.8));
    const beard=H('beard')||H('longbeard')||L.head==='marcus';
    m.face={k:'h',ec:hex(L.eyec||K),bc:shade(L.browc||L.hc||'#403020',.7),br:L.brow==='mad'?.26:L.brow==='sad'?-.2:L.brow==='up'?0:-.04,by:L.brow==='up'?6.3:L.brow==='mad'?5.9:6.1,
     mo:L.mouth||(beard?'':'flat'),my:H('stache')?1.85:2.3,mz:beard?5.12:H('stache')?4.45:4.6,top:11,sx:5.3};
    if(H('bags')){b.box(-1.9,3.4,4.62,1.5,.4,.4,'#8a6a8a');b.box(1.9,3.4,4.62,1.5,.4,.4,'#8a6a8a')}
    if(H('blush')){b.box(-3.2,3.3,4,1.2,.8,.5,'#f08a90');b.box(3.2,3.3,4,1.2,.8,.5,'#f08a90')}
    if(H('smudge')){b.box(-3,3.2,4.1,1.4,.9,.4,'#3a3038');b.box(2.4,6.4,4.3,1.6,.6,.4,'#3a3038')}
    if(H('lash')){b.box(-2.7,5.5,4.7,.5,.4,.4,K);b.box(2.7,5.5,4.7,.5,.4,.4,K)}}
   if(nh&&!(L.head&&HAIRHEAD[L.head]))hairHat(b,Object.assign({},L,{hat:null,hair:L.head?'buzz':L.hair}));else if(L.head)HEADS[L.head](b);else hairHat(b,L);
   if(H('flower')){b.sph(3.9,8,2.6,1,1,.7,5,3,'#f8d030');for(let i=0;i<5;i++){const a=i/5*6.2832;b.sph(3.9+Math.cos(a)*1.3,8+Math.sin(a)*1.3,2.5,.8,.8,.5,4,3,L.flc||'#f06898')}}
   /* gilded Kael: the band, the one streak the Gilding never took, the scar */
   if(H('band')){b.cyl(0,6.5,0,5.1,4.85,1.3,12,'#3a3440','#4a4450',true);b.box(0,7.1,4.95,2.4,1.3,.4,L.trim||'#e8c25a')}
   if(H('streak')){b.cyl(1.9,8.6,1.4,1.7,0,4.4,4,'#2a2420','#4a4038');b.box(1.9,7.4,2.6,1.4,2.4,2,'#2a2420')}
   if(H('scar'))b.box(2.7,5.3,4.72,.4,2.6,.3,'#b86a5a');
   if(H('goggles')){b.box(0,7,4.2,8.4,1,.8,'#3a2a20');for(const x of[-2,2]){b.xf(x,7.1,4.5,1.5708,0,0).cyl(0,0,0,1.6,1.6,.9,8,'#c8a040','#f8e080').rst();b.box(x,7.1,5.45,1.7,1.7,.2,'#80e0f8')}}
   if(H('bow')){b.box(-1.3,9.6,1,2,1.6,1,L.bowc||'#f04878');b.box(1.3,9.6,1,2,1.6,1,L.bowc||'#f04878');b.box(0,9.6,1.1,.9,.9,1.1,shade(L.bowc||'#f04878',.7))}
   if(H('pencil')){b.xf(5.2,5.6,.6,-.3,0,0).box(0,0,0,.5,.5,4.4,'#f8c020').rst()}
   if(H('cig')){b.box(1.6,2.2,5.8,.5,.5,2.6,'#f4f4f4');b.box(1.6,2.2,7.2,.55,.55,.5,'#f06020')}};m.head=P(HB(0));m.headT=()=>P(HB(1))}
 else if(k==='dog'){const o=L.c,e=L.c2,o2=shade(o,1.15),kk='#30201c';
  m.pelvis=P(b=>{b.box(0,1.2,0,8*w,2.8,5.2,o);b.xf(0,2.4,-2.8,-.5,0,0);if(L.ear==='up'){b.sph(0,2,-1,1.7,2.4,2.4,6,4,o,e);b.sph(0,3.6,.4,1.4,1.4,1.6,5,3,e)}else b.sph(0,.6,-.6,1.3,1.3,1.6,5,3,e);b.rst()});
  m.chest=P(b=>{b.box(0,2.5,0,8.4*w,5,5.4,o,o2);b.box(0,2.2,2.5,6*w,4.2,.8,e);b.box(0,5.3,0,8.6*w,.9,5.6,L.colc||'#c03030');b.cyl(0,4.1,3,.9,.9,.3,8,'#f8d030','#fff3b0');if(L.ear!=='up')for(let i=0;i<8;i++){const a=i/8*6.2832;b.xf(Math.cos(a)*4.4*w,5.3,Math.sin(a)*2.9,0,-a,-1.5708).cyl(0,0,0,.55,0,1.3,4,'#c8c8d0','#ffffff').rst()}});
  m.uarm=P(b=>{b.box(0,-1.5,0,2.6,3.3,2.7,o,o2);b.sph(0,.1,0,1.75,1.4,1.8,6,3,o,o2)});m.farm=P(b=>{b.box(0,-1.2,0,2.4,2.7,2.5,o);b.box(0,-2.9,.2,2.8,1.5,3,e);for(const x of[-.9,0,.9])b.box(x,-3.3,1.6,.25,.7,.5,kk)});
  m.thigh=P(b=>b.box(0,-1.5,0,3,3.3,3.3,o));m.shin=P(b=>{b.box(0,-1.2,0,2.8,2.8,3.1,o);b.box(0,-2.5,.5,3.3,1.7,4.3,e)});
  m.head=P(b=>{if(L.ear==='up'){b.box(0,4.6,.6,8.6,7.2,7.4,o,o2);b.box(0,3.2,4.9,4.8,3.6,3.4,e);b.box(0,4.2,6.8,1.9,1.5,1,kk);b.box(-3.6,3.4,2.4,1.2,3,3.4,e);b.box(3.6,3.4,2.4,1.2,3,3.4,e);
    b.box(-2.2,6,4.4,1.2,1.7,.5,kk);b.box(2.2,6,4.4,1.2,1.7,.5,kk);b.cyl(-2.9,8,.2,1.9,0,3.8,4,o,kk);b.cyl(2.9,8,.2,1.9,0,3.8,4,o,kk);b.box(-2.5,6.5,4.5,.4,.5,.3,'#ffffff');b.box(1.9,6.5,4.5,.4,.5,.3,'#ffffff');b.box(0,1.6,6.2,1.5,.5,1.8,'#f06080');b.box(0,2.2,6.5,3,.4,.5,kk);b.box(-3.4,5,3.9,1.6,1.2,.4,e);b.box(3.4,5,3.9,1.6,1.2,.4,e)}
   else{b.box(0,4.4,.4,10,7,7.6,o,o2);b.box(0,2.4,4.8,7.4,4.4,3,e);b.box(0,3.8,6.4,2.4,1.5,1,kk);b.box(-3.9,1.6,4.6,2.2,3.2,3.4,e);b.box(3.9,1.6,4.6,2.2,3.2,3.4,e);
    b.box(-2.6,6,4.3,1.3,1.5,.5,kk);b.box(2.6,6,4.3,1.3,1.5,.5,kk);b.box(-4.6,6.6,.4,2.6,2.8,3.4,e);b.box(4.6,6.6,.4,2.6,2.8,3.4,e);b.box(-1.6,1,6.2,.9,1.2,.6,'#ffffff');b.box(1.6,1,6.2,.9,1.2,.6,'#ffffff');
    b.box(-3,8.2,0,3,.8,6,L.c2);b.box(-2.9,6.5,4.4,.4,.4,.3,'#ffffff');b.box(2.3,6.5,4.4,.4,.4,.3,'#ffffff');b.xf(-2.6,7,4.3,0,0,-.35).box(0,0,0,2,.5,.5,kk).rst();b.xf(2.6,7,4.3,0,0,.35).box(0,0,0,2,.5,.5,kk).rst();b.box(0,5,5.2,.4,1.6,.4,shade(o,.8));b.box(-2.6,.4,5,2,.5,2.4,shade(e,.8));b.box(2.6,.4,5,2,.5,2.4,shade(e,.8))}})}
 else if(k==='robot'){const c=L.c,c2=L.c2,cl=shade(c,1.25),g=L.glow||'#40a0ff';
  m.pelvis=P(b=>b.box(0,1.2,0,7.6,2.6,4.8,c2));
  m.chest=P(b=>{b.box(0,2.6,0,9,5.4,5.6,c,cl);b.box(0,2.8,2.9,5,3,.4,c2);b.box(-1.2,3.2,3.1,1,1,.3,g);b.box(1.2,3.2,3.1,1,1,.3,'#ff5070');b.box(0,2,3.1,3.4,.5,.3,g);for(const x of[-3.7,3.7])for(const y of[.7,4.5])b.box(x,y,2.85,.6,.6,.3,c2);for(let i=0;i<3;i++)b.box(0,.6+i*.5,3,2.6,.2,.3,'#101420');b.box(0,5.2,0,5,.8,4,c2);b.box(0,2.6,-2.9,4.6,3.4,.6,c2);b.box(-1,2.6,-3.3,.8,2.6,.4,g);b.box(1,2.6,-3.3,.8,2.6,.4,'#ff5070');
   b.box(0,4.3,2.95,4.4,.6,.4,'#f8d030');b.box(-2.1,4.9,2.9,.6,1,.4,'#f8d030');b.box(2.1,4.9,2.9,.6,1,.4,'#f8d030');b.box(0,3.9,3.3,1.6,1.3,.4,'#f8d030','#fff3b0')});
  m.uarm=P(b=>{b.sph(0,0,0,1.9,1.9,1.9,6,4,c2);b.box(0,-1.7,0,1.9,3,1.9,c,cl);b.box(0,-1.7,0,2.05,.5,2.05,c2)});m.farm=P(b=>{b.sph(0,.2,0,1.5,1.5,1.5,5,3,c2);b.box(0,-1.2,0,2.6,2.7,2.6,c,cl);b.box(0,-3,0,2.2,1.4,2.4,c2);b.box(-.8,-3.9,.6,.6,1,.8,c2);b.box(.8,-3.9,.6,.6,1,.8,c2);b.box(0,-1.2,1.35,1.4,1.4,.2,g)});
  m.thigh=P(b=>{b.box(0,-1.5,0,2.2,3.3,2.4,c2);b.sph(0,-3,0,1.6,1.6,1.7,5,3,c,cl)});m.shin=P(b=>{b.box(0,-1.2,0,3,2.8,3.2,c,cl);b.box(0,-2.6,.5,3.5,1.5,4.5,c2);b.box(0,-3.2,.5,3.7,.4,4.7,'#101420');b.box(0,-1.2,1.65,1.6,1.8,.2,c2)});
  m.head=P(b=>{b.box(0,4.6,0,9.6,7.6,8,c,cl);b.box(0,5,4.1,7.6,2.6,.5,'#101420');b.box(-2,5,4.3,1.6,1.4,.3,g);b.box(2,5,4.3,1.6,1.4,.3,g);b.box(0,2.4,4.1,4,.6,.4,'#101420');
   b.box(-5.1,4.6,0,.8,2.6,2.6,c2);b.box(5.1,4.6,0,.8,2.6,2.6,c2);b.box(-5.6,4.6,0,.4,1.4,1.4,g);b.box(5.6,4.6,0,.4,1.4,1.4,g);for(let i=0;i<5;i++)b.box(-1.6+i*.8,2.4,4.35,.4,.5+((i*7)%3)*.25,.3,g);for(const x of[-4.2,4.2])for(const y of[1.4,7.8])b.box(x,y,4.05,.5,.5,.3,c2);
   if(L.hat)hairHat(b,{hat:L.hat,hatc:L.hatc});else{b.box(0,9.6,0,.5,2.6,.5,c2);b.sph(0,11.2,0,.9,.9,.9,5,3,g)}})}
 else if(k==='shell'){const c=L.c,c2=L.c2,cl=shade(c,1.3),bel='#e8d8b0';
  m.w=w*1.12;
  m.pelvis=P(b=>{b.box(0,1.2,0,9.4,2.8,6,c);b.xf(0,1.6,-3,-1.9,0,0).cyl(0,0,0,1.5,0,4.6,5,c,cl).rst()});
  m.chest=P(b=>{b.box(0,2.6,.4,9.6,5.6,5.4,c,cl);b.box(0,2.4,3.2,7,4.6,.6,bel);for(let i=0;i<3;i++)b.box(0,1+i*1.4,3.55,7,.25,.2,shade(bel,.7));b.box(0,2.4,3.55,.25,4.6,.2,shade(bel,.7));b.sph(0,3.2,-3.4,6.8,6.2,4.4,9,6,shade(c2,.75),c2);
   if(L.spike)for(let i=0;i<7;i++){const a=i/7*6.2832;b.xf(Math.cos(a)*3.6,3.2+Math.sin(a)*3.4,-6.6,-1.5708,0,0).cyl(0,0,0,1.1,0,3.4,4,'#4a2c5c','#e8d8f8').rst()}
   else for(let i=0;i<6;i++){const a=i/6*6.2832;b.sph(Math.cos(a)*3.4,3.2+Math.sin(a)*3,-7.2,1.5,1.5,.8,5,3,shade(c2,1.2))}});
  m.uarm=P(b=>b.box(0,-1.5,0,3.2,3.4,3.2,c,cl));m.farm=P(b=>{b.box(0,-1.2,0,3,2.8,3,c,cl);b.box(0,-3,.3,3.4,1.6,3.6,bel);for(const x of[-1,0,1])b.box(x,-3.6,1.8,.6,.8,1.2,'#f0f0f0')});
  m.thigh=P(b=>b.box(0,-1.5,0,3.6,3.3,3.8,c));m.shin=P(b=>{b.box(0,-1.2,0,3.4,2.8,3.6,c);b.box(0,-2.5,.5,4,1.7,4.8,bel)});
  m.head=P(b=>{b.sph(0,4,.6,4.6,4.2,5,8,6,c,cl);b.box(0,2.6,4.6,3.6,2,2.4,bel);b.box(-2,5,4.4,1.3,1.5,.6,K);b.box(2,5,4.4,1.3,1.5,.6,K);b.box(-2,6.2,4.2,1.8,.5,.8,shade(c,.7));b.box(2,6.2,4.2,1.8,.5,.8,shade(c,.7));b.box(-2.3,5.4,4.75,.4,.5,.2,'#ffffff');b.box(1.7,5.4,4.75,.4,.5,.2,'#ffffff');b.box(-.9,2.9,5.85,.4,.4,.2,K);b.box(.9,2.9,5.85,.4,.4,.2,K);b.box(0,1.9,5.85,2.6,.3,.2,shade(bel,.6));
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
 m.face=m.face||faceDesc(L,k);return m}

/* ---------- animation: Rootdeep 64's springs ---------- */
const ANIM=new Map();
/* limb length (v0.33): the cast came from a fighter with stubby limbs. On skates they read better longer, so every leg and arm
   is drawn this much longer than its mesh, and the hips sit higher to match. 1 = the fighter's proportions */
/* v0.36: a touch slimmer. The torso is 10% narrower and 6% shallower, the shoulders and hips come in with it,
   arms and legs are 8% thinner. TORSO is the box (chest frame, before w) the arms are kept out of */
/* v0.55: taller and slimmer again, so you can see them skate: longer legs and arms, a narrower, longer torso, thinner limbs, a smaller head.
   TY stretches the chest upward (shoulders SHY, neck NECK move with it); HEADK shrinks the head and face together */
const SLIM=.8,SLIMZ=.86,LIMBT=.8,SHX=5.1,HIPX=1.8,TY=1.2,SHY=4.2*TY,NECK=5*TY,HEADK=.72,TORSO={x:4.2*SLIM,z:2.7*SLIMZ,y0:-2.6,y1:5.6*TY};
const LEGK=1.72,ARMK=1.5,THIGH=3*LEGK,SHIN=3.35*LEGK,HIP=6.3+6.35*(LEGK-1),HIPUP=6.35*(LEGK-1),SITUP=HIPUP-.93*(THIGH-3);   /* how much higher a seated body sits with the longer legs */
const PK=['ry','rp','rr','sq','tw','pt','cx','cy','cz','hx','hy','hz','lsx','lsy','lsz','le','rsx','rsy','rsz','re','lhx','lhz','lk','rhx','rhz','rk','wx','lhy','rhy'];
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const eOut=t=>1-(1-t)*(1-t)*(1-t);
const wrapA=a=>((a+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;
function aState(id,x,z,yaw){let S=ANIM.get(id);if(!S){S={x,z,yaw,sp:0,ph:Math.random()*6,t:Math.random()*20,seed:Math.random()*6,cur:{},vel:{},init:false,posed:false};for(const k of PK){S.cur[k]=0;S.vel[k]=0}ANIM.set(id,S)}return S}
function aStep(S,x,z,dt){if(dt>0){const d=Math.hypot(x-S.x,z-S.z);let v=d/dt;if(d>30||!S.init)v=0;S.sp=lerp(S.sp,v,clamp(dt*14,0,1));if(S.sp>4)S.ph+=dt*(4+S.sp*.09);S.t+=dt;S.init=true}S.x=x;S.z=z}
function aSpring(S,P,dt,k,d){if(!S.posed){for(const key of PK){S.cur[key]=P[key];S.vel[key]=0}S.posed=true;return}
 if(dt<=0)return;/* v0.83 small steps however long the frame was: at 15 frames a second the quick spring used to overshoot further every time, and the body flew apart */const n=Math.min(8,Math.max(1,Math.ceil(dt/.0125))),h=dt/n;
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
 /* Bobby Screwdriver: a podcaster with a screwdriver. Pokes like a pen, reads while he stabs, screws it in. */
 poke:k=>({rsx:lerp(1.2,1.55,k),rsy:-.12,re:lerp(1.5,.1,k),wx:lerp(.9,1.5,k),cx:.08,tw:lerp(-.35,-.75,k),rp:.1*k,hy:lerp(.4,.8,k),rhx:.45,rk:.6,lhx:-.3,lk:.35,lsx:.7,le:1.7,lsz:.35,lsy:.2}),
 flick:k=>({rsx:lerp(1.1,1.5,k),rsy:lerp(-1.25,.95,k),re:lerp(1.5,.12,k),wx:lerp(.3,1.3,k),cy:lerp(-.45,.5,k),tw:lerp(-.15,-.95,k),hy:.6,rhx:.5,rk:.6,lhx:-.35,lk:.3,lsx:.9,le:1.6,lsz:.3}),
 ledger:k=>({rsx:1.5,rsy:lerp(1.5,-1.45,k),re:lerp(.8,.05,k),wx:1.2,cy:lerp(.85,-.9,k),tw:lerp(-1.25,.4,k),rp:.18*k,hy:lerp(1,-.3,k),rhx:lerp(.3,1.1,k),rk:lerp(.5,1.1,k),lhx:lerp(-.2,-.7,k),lk:.2,lsx:lerp(1.2,-.4,k),lsz:.6,le:lerp(1.5,.3,k)}),
 readout:k=>({rsx:1.5,rsy:-.15,re:lerp(1.9,0,k),wx:1.4,cx:.2,tw:lerp(-.3,-1.1,k),rp:.34*k,hy:.9,rhx:lerp(.3,1.15,k),rk:lerp(.5,1.05,k),lhx:lerp(-.2,-.9,k),lk:.15,lsx:2.25,le:.35,lsy:.45,lsz:.1}),
 rake:k=>Object.assign(squat({},.75),{rsx:lerp(.9,.55,k),rsy:lerp(1.2,-1.1,k),re:.15,wx:lerp(1.2,1.7,k),cy:lerp(.5,-.6,k),tw:lerp(-.9,0,k),rp:.38,hx:-.25,hy:.4,lsx:.4,lsz:.8,le:.6}),
 hookS:k=>({rsx:1.45,rsy:lerp(1.4,-.3,k),re:lerp(.3,1.2,k),wx:lerp(.6,1.6,k),cy:lerp(.6,-.5,k),tw:lerp(-1,-.3,k),rp:.12*k,hy:lerp(.8,.2,k),rhx:lerp(.4,.8,k),rk:.7,lhx:-.4,lk:.3,lsx:.4,lsz:.5,le:1.4}),
 pick:k=>({rsx:lerp(2.95,.95,k),rsy:-.15,re:lerp(1.1,.15,k),wx:lerp(-.4,1.65,k),cx:lerp(-.3,.5,k),tw:-.45,rp:.12*k,hy:.4,ry:-.4*k,rhx:lerp(.4,.9,k),rk:lerp(.5,1.1,k),lhx:-.4,lk:.3,lsx:lerp(1.3,.3,k),le:1.4,lsz:.3}),
 jerk:k=>({rsx:lerp(.2,2.35,k),rsy:-.3,re:lerp(1.6,.3,k),wx:lerp(1.4,.3,k),cx:lerp(.5,-.25,k),tw:lerp(-.2,-.8,k),ry:1.6*k,hy:.5,rhx:.6,rk:lerp(1.1,.3,k),lhx:-.3,lk:lerp(.9,.2,k),lsx:-.4,lsz:.5,le:.8}),
 twist:(k,a)=>{const z=k>.98?Math.sin(a*48):0;return{rsx:1.5,rsy:-.2+z*.28,re:lerp(1.9,0,k),wx:1.4,cx:.2,tw:lerp(-.3,-1.05,k)+z*.12,rp:.3*k,hy:lerp(.3,1,k),rhx:lerp(.3,1.1,k),rk:lerp(.5,1,k),lhx:lerp(-.2,-.85,k),lk:.15,lsx:lerp(.6,1.35,k),le:lerp(1.5,.5,k),lsy:.6,lsz:.2}},
 pry:k=>Object.assign(squat({},(1-k)*1),{rsx:lerp(.3,2.6,k),rsy:-.2,re:lerp(.4,.1,k),wx:lerp(1.6,-.2,k),lsx:lerp(.5,1.6,k),le:lerp(.5,1.4,k),lsy:.3,cx:lerp(.6,-.3,k),tw:-.4,ry:2.6*k,hy:.4}),
 gavel:k=>({rsx:lerp(3.05,.5,k),lsx:lerp(2.6,.6,k),re:lerp(.9,.2,k),le:lerp(1,.4,k),rsy:-.2,lsy:.35,wx:lerp(-1.2,-.5,k),cx:lerp(-.45,.7,k),rp:.2*k,tw:-.15,hy:.2,ry:Math.sin(k*3.14159)*3.5,rhx:lerp(.3,1,k),rk:lerp(.5,1.6,k),lhx:lerp(-.1,.4,k),lk:lerp(.4,1.3,k)}),
 slapL:k=>({lsx:1.45,lsy:lerp(1.1,-1,k),le:lerp(1,.15,k),lsz:.2,tw:lerp(.4,-.45,k),cy:lerp(.5,-.4,k),hy:lerp(.2,-.2,k),rsx:.6,re:1.5,rsy:-.3,wx:.2,rhx:.4,rk:.5,lhx:-.3,lk:.3}),
 teep:k=>({rhx:lerp(1.2,1.6,k),rk:lerp(2,.05,k),rp:lerp(-.05,-.35,k),tw:-.2,cx:-.1,hy:.2,lhx:-.1,lk:.3,rsx:.5,re:1.4,wx:-.2,lsx:lerp(1.2,2.4,k),le:.1,lsz:.15}),
 dismiss:k=>({lsx:1.5,le:lerp(1.8,0,k),lsy:lerp(.5,-.1,k),tw:lerp(.4,-.2,k),rsx:.4,re:1.3,wx:.2,cx:.15*k,rhx:.6,rk:.6,lhx:-.4,lk:.2,hy:lerp(.3,-.7,k)}),
 corks:k=>({rsx:1.52,rsy:-.1,re:lerp(1.5,0,k),wx:1.45,lsx:1.2,le:lerp(1.6,.6,k),lsy:.6,cx:.35,rp:.55*k,tw:0,hy:0,rhx:lerp(.4,1.3,k),rk:lerp(.6,1.2,k),lhx:lerp(-.2,-1.1,k),lk:.1,ry:1.2*k}),
 spread:k=>({rsx:1.5,lsx:1.5,rsy:lerp(-.6,1.3,k),lsy:lerp(.6,-1.3,k),re:lerp(1.2,.1,k),le:lerp(1.2,.1,k),wx:1.1,cx:lerp(.3,-.2,k),tw:0,hy:0,rp:-.1*k,rhx:.5,rk:.6,lhx:-.4,lk:.3}),
 rush:k=>({rp:1.02,sq:.2,rsx:2.9,re:0,rsy:0,rsz:.05,lsx:-1.1,le:.2,lsz:.3,lhx:-.55,rhx:-.22,lk:.5,rk:.95,hx:-.72,hy:0,cx:0,cy:0,tw:0,wx:1.2,ry:-1})};
function fPose(f,S){const P={};for(const k of PK)P[k]=0;const t=S.t,sd=S.seed,br=Math.sin(t*2.3+sd),st=f.st||'idle',T=f.t||0;
 ov(P,1,STANCE);P.cx+=.03*br;P.wx+=.04*br;P.ry=-.15+.12*br;P.rsx+=.03*Math.sin(t*1.7+sd);
 /* footwork: a shuffle driven by real ground speed */
 const w=clamp(S.sp/38,0,1);if(w>0){const s=Math.sin(S.ph),c=Math.cos(S.ph),a=.42*w+(f.run?.3:0);P.rhx+=s*a;P.lhx-=s*a;P.rk+=Math.max(0,c)*.7*w;P.lk+=Math.max(0,-c)*.7*w;P.ry+=Math.abs(c)*.5*w;P.cy+=s*.12*w;
  if(f.run){P.rp=.32;P.tw=-.15;P.hy=.15;P.lsx=-s*.9;P.le=1.2;P.rsx=.5+s*.4}}
 if(st==='idle'&&!f.guard&&!f.crouch&&!f.seat&&w<1)persIdle(P,f,S,1-w);
 if(st==='idle'||st==='block'){if(f.guard||st==='block'){const cr=f.crouch;ov(P,1,{rsx:1.25,re:1.75,rsy:-.75,wx:-.35,lsx:1.15,le:1.8,lsy:.5,lsz:.1,cx:cr?.34:-.04,tw:-.35,hy:.3});if(cr)ov(P,1,squat({},1));
   if(st==='block'){const j=Math.max(0,1-T/.14);P.rp-=.16*j;P.cx-=.14*j;P.rsx+=.2*j}}}
 else if(st==='atk'&&f.mv){const m=f.mv,k=ss(f.su*.45,f.su+f.ac,T),rec=clamp((T-f.su-f.ac)/Math.max(.01,f.rc),0,1),W=1-ss(.3,1,rec),fn=APOSE[m.an]||APOSE.cutR;ov(P,W,fn(eOut(k),T-f.su))}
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
 else if((st==='win'||st==='taunt'||st==='lose')&&persPose(P,f,S,st,T)){}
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
 else if(st==='intro'){const u=ss(0,1,T);ov(P,1-u,{tw:0,hy:0,cx:-.05,rsx:lerp(2.6,1,u),re:.4,wx:.3,lsx:.2,le:.4,rhx:0,lhx:0,rk:.1,lk:.1});persIntro(P,f,S,T)}
 /* sat down in the studio: Bobby's chair or the other one */
 if(f.seat&&(st==='seat'||st==='super'||st==='hit'||st==='stag')){const sp=FT.pod&&FT.pod.spk,me=sp&&(sp==='B')===(st==='super'),g=Math.sin(t*7);
  ov(P,1,{rhx:1.45,lhx:1.45,rk:1.5,lk:1.5,rhz:.16,lhz:.16,rp:-.06,rr:0,ry:0,cx:-.05,cy:0,cz:0,tw:0,hy:0,hx:0,hz:0,sq:0,pt:0,rsx:.55,lsx:.55,re:1.35,le:1.35,rsy:-.2,lsy:.2,rsz:.14,lsz:.14,wx:.5});
  if(st==='hit'||st==='stag')ov(P,1,{cx:-.4,hx:-.35,rp:-.2,rsz:.75,lsz:.75,rsx:.25,lsx:.25,re:.6,le:.6});
  else if(me&&st==='super')ov(P,1,{rsx:1.3+.1*g,re:.2,rsy:-.45,wx:1,cx:.14,tw:-.2,hy:-.25});
  else if(me)ov(P,1,{rsx:1.05,lsx:1.05,re:.5+.45*g,le:.5-.45*g,rsz:.55,lsz:.55,hx:-.12});
  else if(st!=='super')ov(P,1,{hx:.12+.05*Math.sin(t*1.3),cx:.12})}
 if(f.selfT>FT.clk)ov(P,1,{lsx:2.2,le:2.55,lsy:-.5,lsz:-.2,hx:-.55,hz:.35,cx:-.25,tw:.2,hy:-.2});
 return P}
/* a limb aimed from A to C: the mesh hangs down -Y for len units; it is stretched to fit and turned so its front faces the pole */
const _mroot=m4(),_minv=m4(),_mq=m4();
function limbSeg(A,C,len,mesh,dr,pole,ex){const d=v3.sub(C,A),L=v3.len(d)||1e-4,Yn=v3.mul(d,-1/L);let X=v3.cross(Yn,pole);if(v3.len(X)<1e-3)X=v3.cross(Yn,[0,0,1]);X=v3.norm(X);const Z=v3.cross(X,Yn);
 mPush();mFrame(A,v3.mul(X,LIMBT),v3.mul(Yn,L/len),v3.mul(Z,LIMBT));draw(mesh,dr);mPop();
 /* whatever hangs off the end (a glove) keeps its own size: drawn unstretched, moved to the real end */
 if(ex){mPush();mFrame(A,X,Yn,Z);mT(0,-(L-len),0);ex();mPop()}}
/* two-bone arm IK with a clavicle: the shoulder slides up to 1.5 toward a hand it can't reach, and the arm stretches up to 25% before it gives up */
/* how deep a point is inside the torso (chest frame), 0 when it's clear. r: the limb's half thickness */
function inTorso(p,w,r){const dx=TORSO.x*w+r-Math.abs(p[0]),dz=TORSO.z+r-Math.abs(p[2]),dy=Math.min(p[1]-TORSO.y0,TORSO.y1-p[1]);if(dx<=0||dz<=0||dy<=0)return 0;return Math.min(dx,dz,dy)}
function segIn(A,B,w,r){let s=0;for(let i=1;i<=5;i++){const t=i/5;s+=inTorso([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t],w,r)}return s}
let CLIP=null;
/* really through it: some part of either bone deeper than half a limb past the surface */
function deepIn(S,E,T,w){for(const[A,B]of[[S,E],[E,T]])for(let i=1;i<=6;i++){const t=i/6;if(inTorso([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t],w,-.6)>0)return true}return false} /* probes: set to {n,ik,fk,fixed} to count arms that hit the body */
function armIK(s,w,T,a,b){const S0=[s*SHX*w,SHY,0];let d=v3.sub(T,S0),L=v3.len(d);const R=a+b;
 const sl=clamp((L-R*.82)*.6,0,1.5),S=v3.add(S0,v3.mul(v3.norm([d[0],d[1]*.5,d[2]]),sl));d=v3.sub(T,S);L=v3.len(d)||1e-4;
 const k=clamp(L/(R*.97),1,1.25),reach=L<=R*.97*1.25;if(!reach){T=v3.add(S,v3.mul(d,R*.97*1.25/L));L=R*.97*1.25}a*=k;b*=k;
 const u=v3.mul(v3.sub(T,S),1/L),ca=clamp((a*a+L*L-b*b)/(2*a*L),-1,1),sa=Math.sqrt(1-ca*ca);let pole=[s*.9,-.55,-.7];
 const v=v3.norm(v3.sub(pole,v3.mul(u,v3.dot(pole,u)))),q=v3.cross(u,v),C=v3.add(S,v3.mul(u,a*ca)),el=ph=>v3.add(C,v3.add(v3.mul(v,a*sa*Math.cos(ph)),v3.mul(q,a*sa*Math.sin(ph))));
 /* the elbow can sit anywhere on a circle round the shoulder-hand line. Out and back is the habit; if that puts the
    upper arm or forearm through the chest, swing it round the circle to where it's clear (or least in) */
 let E=el(0),pen=segIn(S,E,w,1.1)+segIn(E,T,w,1.05);if(CLIP){CLIP.n++;if(pen>0)CLIP.ik++;if(deepIn(S,E,T,w))CLIP.deep0++;if(inTorso(T,w,-.6)>0)CLIP.hand=(CLIP.hand||0)+1;if(inTorso(T,w,.9)>0)CLIP.handT=(CLIP.handT||0)+1;if(CLIP.log&&CLIP.log.length<40&&inTorso(T,w,-.6)>0)CLIP.log.push(T.map(v=>+v.toFixed(1)))}
 if(pen>0){let best=pen,bp=0;for(const ph of[.45,-.45,.9,-.9,1.35,-1.35,1.8,-1.8,2.4,-2.4,3.1416]){const e=el(ph),pp=segIn(S,e,w,1.1)+segIn(e,T,w,1.05)+Math.abs(ph)*.02;if(pp<best){best=pp;bp=ph;if(pp<.05)break}}
  if(bp){E=el(bp);const n=v3.sub(E,C);pole=v3.add(n,v3.mul(u,v3.dot(pole,u)));if(CLIP&&best-Math.abs(bp)*.02<=0)CLIP.fixed++}}
 if(CLIP&&deepIn(S,E,T,w))CLIP.deep1++;
 return{S,E,T,reach,pole}}
/* a point given in the chest's frame, carried out through the pose to the skater's own (unscaled) frame: what drawRig
   does to the chest, without drawing. The stick's grip hangs off this, so it leans and turns with the body */
/* v0.76 leaning, the skates go out from under him as the hips come over: the man stays centred on where he is instead of tipping off it */
const leanX=c=>HIP*Math.sin(clamp(c.rr,-.7,.7))*.55;
function chestToRoot(c,g,kit,edge){let v=_rz(g,c.cz);v=_rx(v,c.cx);v=_ry(v,c.cy-c.pt);v=[v[0],v[1]+2.4,v[2]];v=_ry(v,c.pt);v=[v[0],v[1]+HIP,v[2]];
 v=_rz(v,c.rr);v=_rx(v,c.rp);if(edge)v=[v[0]+leanX(c),v[1],v[2]];v=_ry(v,c.tw);return[v[0],v[1]+c.ry*LEGK+(kit?1.2:0),v[2]]}
/* the same for an arm posed by angles: work out where elbow and hand land, and if they're in the body, raise the arm
   out to the side (abduct) until they aren't. Returns the extra abduction */
const _rx=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0],c*v[1]-s*v[2],s*v[1]+c*v[2]]},_ry=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[c*v[0]+s*v[2],v[1],-s*v[0]+c*v[2]]},_rz=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[c*v[0]-s*v[1],s*v[0]+c*v[1],v[2]]};
function armClear(s,w,az,ay,ax,el){const S0=[s*SHX*w,SHY,0],A=3*ARMK,B=2.9*ARMK;
 const at=dz=>{const R=v=>_rz(_ry(_rx(v,-ax),ay),s*(az+dz)),E=v3.add(S0,R([0,-A,0])),H=v3.add(E,R(_rx([0,-B,0],-Math.max(0,el))));return segIn(S0,E,w,1.1)+segIn(E,H,w,1.05)};
 const deep=dz=>{const R=v=>_rz(_ry(_rx(v,-ax),ay),s*(az+dz)),E=v3.add(S0,R([0,-A,0])),H=v3.add(E,R(_rx([0,-B,0],-Math.max(0,el))));return deepIn(S0,E,H,w)};
 let p=at(0);if(CLIP){CLIP.n++;if(p>0)CLIP.fk++;if(deep(0))CLIP.deep0++}if(p<=0)return 0;for(let dz=.12;dz<=1.2;dz+=.12){p=at(dz);if(p<=0){if(CLIP)CLIP.fixed++;return dz}}if(CLIP&&deep(1.2))CLIP.deep1++;return 1.2}
/* ---- the kit (v0.19): what a skater actually wears on the ice. Skates (boot, holder, a steel blade that catches the
   light), rubber guards over the blades when you walk off the ice, real hockey gloves, and a number on the back.
   Drawn over each character's own clothes, so everybody still looks like themselves. ---- */
const KIT={};
/* v0.52 team sweaters: in a team game, if you are wearing a sweater your line wears it too, and the other side wears
   theirs (the other side's home sweater, or whichever of the two you are not in). Off in OPTIONS, and off if you wear none */
function teamSw(f){try{if(!f||f.team===undefined||S.set.tsw===0||!GM||!GM.md||GM.md.size<2||GM.cfg.mode==='hub'||GM.so||GM.dr)return null;const me=GM.P[GM.you];if(!me)return null;
 const w=dripOn('sweater');if(!w||!w.c)return null;if(f.team===me.team)return w;return w.id==='dw3'?DRIPX.dw2:w.id==='dw2'?DRIPX.dw3:DRIPX[S.side==='MB'?'dw2':'dw3']}catch(e){return null}}
function kitF(f){return kitOf(f.ch,teamSw(f))}
function kitOf(ch,tw){const mine=typeof S!=='undefined'&&ch.id===(S.ch==='custom'?'me':S.ch)&&typeof dripOn==='function',dg=mine?dripOn('glove'):null,ds=mine?dripOn('scarf'):null,du=mine?dripOn('guard'):null,dh=mine?dripOn('hat'):null,db=mine?dripOn('boot'):null,dw=mine?dripOn('sweater'):tw||null,sl=mine&&typeof gearS==='function'?(STEELS.find(x=>x.id===gearS().steel)||STEELS[0]):null,
  key=ch.id+(mine?'|'+(S.num||0)+'|'+(dg&&dg.id)+'|'+(ds&&ds.id)+'|'+(du&&du.id)+'|'+(dh&&dh.id)+'|'+(db&&db.id)+'|'+(dw&&dw.id)+'|'+(sl&&sl.id)+'|'+gearOn('skate').id:tw?'|tw'+tw.id:'');let K=KIT[key];if(K)return K;
 const L=ch.look||{},col=ch.col||'#888888',gcol=dg&&dg.c||col,bk=L.k||'h',b0=new MB();
 /* v0.74 the pair you're in shows, unless you've put a colour over it in the closet */
 const sk=mine?gearOn('skate'):null,skc=!(db&&db.c)&&sk&&sk.id!=='sk0'?sk:null,bc=db&&db.c||skc&&skc.c||'#1c1a24';b0.box(0,-2.45,.45,3.7,2,4.8,bc,db&&db.c||skc?shade(bc,1.2):'#34303e');if(skc&&skc.c2)for(const y of[-1.9,-2.6])b0.box(0,y,.2,3.85,.35,3.4,skc.c2);b0.box(0,-3.05,2.75,3.3,.95,.7,'#2a2632','#48445a');b0.box(0,-1.35,-1.95,2.7,1.9,.6,col,shade(col,1.25));
 b0.box(0,-1.45,.6,3.85,.45,3.2,shade(col,.8),col);{const sc=sl?sl.c:'#e8ecf4';b0.box(0,-3.72,.45,1.15,.8,4.7,sc,shade(sc,1.15))}b0.box(0,-3.6,2.5,1.5,1,.7,'#e8ecf4');b0.box(0,-3.6,-1.6,1.5,1,.7,'#e8ecf4');
 const b1=new MB();b1.box(0,-3,.2,2.7,2.6,3.1,gcol,shade(gcol,1.25));b1.box(0,-1.75,.1,3.05,1.05,3.3,shade(gcol,.7),gcol);b1.box(0,-3.2,1.8,2.4,1.6,.4,shade(gcol,.85));
 for(const y of[-2.4,-3,-3.6])b1.box(0,y,2,2.5,.18,.2,shade(gcol,.6));
 K={skate:b0.done(),glove:b1.done(),num:null,n:0,dig:null,gc:hex(du&&du.c||['#e84a5f','#2a2440','#58d8b0','#ffd94d'][hashS(ch.id)%4]),scarf:null};
 /* the number: their own, or the one you picked in the closet */
 const hum=bk==='h'&&!L.dress&&!(L.acc||[]).includes('cape');if(hum){K.n=mine&&S.num?S.num:1+hashS(ch.id)%98;
  if(ds&&ds.c){const w=L.w||1,b2=new MB(),c2=ds.c2||shade(ds.c,1.3);b2.box(0,5.2,0,7.2*w,1.5,6,ds.c,c2);b2.box(1.9*w,3.1,2.9,1.7,3.8,.55,ds.c,c2);b2.box(1.9*w,1.1,2.9,1.8,.6,.6,c2);b2.box(-1.2*w,4.2,-3,1.6,3,.5,ds.c,c2);K.scarf=b2.done()}K.w=L.w||1;
  const lum=c=>{const h=hex(c);return h[0]*.3+h[1]*.59+h[2]*.11},sw=dw&&dw.c,tc=sw||L.top||'#888888',dk=lum(tc)>.62,nc=sw&&dw.nc||(dk?'#1c1a24':'#ffffff'),sh=dk?'#ffffff':shade(sw||L.top||col,.45);K.dig=numMesh(String(K.n),nc,sh);
  if(sw)swBuild(K,dw,L)}
  /* a toque from the closet. It takes the place of whatever hat your head came with (drawSkater swaps in the hatless head) */
  if(dh&&dh.c&&bk==='h'){const b3=new MB(),c=dh.c,c2=dh.c2||shade(c,1.25),cf=shade(c,.75);b3.sph(0,6.9,-.2,5.5,4.3,5.45,8,5,c,c2);b3.cyl(0,5.7,-.2,5.75,5.75,1.6,10,cf,c);
   if(dh.c2)for(const y of[7.6,9.2])b3.cyl(0,y,-.2,y<8?5.3:4.3,y<8?5.3:4.3,.55,10,dh.c2);if(dh.p)b3.sph(0,11.4,-.2,1.5,1.5,1.5,6,4,dh.p,shade(dh.p,1.2));K.hat=b3.done()}
 if(!hum&&bk==='h'&&L.dress&&dw&&dw.c){swBuild(K,dw,L);K.w=L.w||1;K.n=mine&&S.num?S.num:1+hashS(ch.id)%98;const dk=(h=>h[0]*.3+h[1]*.59+h[2]*.11)(hex(dw.c))>.62;K.dig=numMesh(String(K.n),dw.nc||(dk?'#1c1a24':'#ffffff'),dk?'#ffffff':shade(dw.c,.45))}
 KIT[key]=K;return K}
/* blocky stencil digits, seven segments each, for the back of a sweater */
const SEG7=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgedc','abc','abcdefg','abcdfg'];
function numMesh(str,c,sh){const b=new MB(),W=1.5,H=2.8,T=.42,gap=.45,n=str.length,tot=n*W+(n-1)*gap;
 for(let i=0;i<n;i++){const x0=-tot/2+i*(W+gap)+W/2,sg=SEG7[+str[i]]||'',P={a:[0,H/2,W,T],g:[0,0,W,T],d:[0,-H/2,W,T],f:[-W/2,H/4,T,H/2],b:[W/2,H/4,T,H/2],e:[-W/2,-H/4,T,H/2],c:[W/2,-H/4,T,H/2]};
  for(const k of sg){const q=P[k];b.box(x0+q[0],q[1],0,q[2]+.3,q[3]+.3,.12,sh);b.box(x0+q[0],q[1],.1,q[2],q[3],.12,c)}}return b.done()}
let KITBL=null,KITGD=null;
/* a sweater from the closet (or your team's): over the shirt, both sleeves, stripes at the hem and the elbows, a crest on the front */
function swBuild(K,dw,L){const w=L.w||1,c=dw.c,c2=shade(c,1.22),st=dw.s||'#ffffff',cr=dw.k||st,sk=L.skin||SKIN,b4=new MB();if(L.dress){b4.cyl(0,-.4,0,4.62*w,4.15*w,5.6,8,c,c2);b4.cyl(0,4.6,0,4.2*w,4.2*w,.75,8,st,st);b4.cyl(0,.1,0,4.66*w,4.6*w,.55,8,st,st);if(dw.s2)b4.cyl(0,.75,0,4.6*w,4.5*w,.35,8,dw.s2,dw.s2);
   b4.box(0,2.6,4.35*w,3.2,2.4,.3,cr,shade(cr,1.2));if(dw.k2)b4.box(0,2.6,4.55*w,1.6,1.2,.2,dw.k2)}else{
   b4.box(0,2.55,0,8.9*w,5.4,5.75,c,c2);b4.box(0,4.95,0,9*w,.75,5.85,st);b4.box(0,1.05,0,9*w,.55,5.85,st);if(dw.s2)b4.box(0,1.7,0,9*w,.35,5.85,dw.s2);
   b4.box(0,3.05,2.92,3.2,2.4,.3,cr,shade(cr,1.2));if(dw.k2)b4.box(0,3.05,3.1,1.6,1.2,.2,dw.k2);b4.box(0,5.2,2.8,2.4,.7,.5,st);}K.sw=b4.done();
   const b5=new MB();b5.box(0,-1.5,0,2.75,3.4,2.85,c,c2);b5.sph(0,.1,0,1.9,1.5,1.95,6,3,c,c2);b5.box(0,-1.7,0,2.85,.5,2.95,st);K.ua=b5.done();
   const b6=new MB();b6.box(0,-1.2,0,2.55,2.7,2.65,c,c2);b6.box(0,-.4,0,2.65,.5,2.75,st);b6.box(0,-2.3,0,2.7,.6,2.8,shade(c,.75));b6.sph(0,-2.9,0,1.6,1.6,1.6,6,4,shade(sk,.9),sk);K.fa=b6.done()}
function kitSkate(f,dr){const K=kitF(f);draw(K.skate,dr);
 if(!KITBL){let b=new MB();b.box(0,-4.36,.45,.34,.52,5.5,'#9aa6b8','#ffffff');b.box(0,-4.36,3.1,.34,.35,.6,'#9aa6b8');KITBL=b.done();b=new MB();b.box(0,-4.25,.45,.8,1,5.9,'#ffffff','#ffffff');KITGD=b.done()}
 if(f.kit===2)draw(KITGD,dr||{c:K.gc});else draw(KITBL,dr||{spec:1.4,shin:120,rim:.3})}
function kitGlove(f,dr){if(f.bare)return;draw(kitF(f).glove,dr)}
/* goalie gear, hung on the bones: leg pads on the shins, thigh guards, the catching glove and the blocker */
const GKW=[.97,.97,1];
function gkGear(k,f,dr){const Q=f.gkm,PD=Q&&Q.p.c?Q.p:null,GV=Q&&Q.v.c?Q.v:null,gl=k==='glove'||k==='blk',c=dr||{c:PD&&!gl?hex(PD.c):GKW},tc=dr||{c:hex(gl&&GV?GV.c:PD&&!gl?PD.c2:f.ch.col||'#888888')};mPush();
 if(k==='pad'){mT(0,-1.3,1.75);mS(3.7,5.6,1.7);draw(MESH.cube,c);mPop();mPush();mT(0,.45,1.6);mS(3.5,1.9,2.2);draw(MESH.cube,c);mT(0,-1.5,.15);mS(1.03,.28,1.03);draw(MESH.cube,tc);mPop();mPush();mT(0,-2.3,1.75);mS(3.75,.5,1.75);draw(MESH.cube,tc)}
 else if(k==='th'){mT(0,-1.7,1.55);mS(3.3,2.9,1.2);draw(MESH.cube,c)}
 else if(k==='glove'){mT(-.4,-3.4,.6);mRZ(-.3);mS(3.4,3.6,1.9);draw(MESH.cube,tc);mT(0,.05,.5);mS(.6,.6,.15);draw(MESH.cube,c)}
 else{mT(1.55,-3.1,.2);mS(.8,3.8,3);draw(MESH.cube,tc)}
 mPop()}
function drawRig(M,S,f,dr){if(f.ik)_mroot.set(RN.m);const c=S.cur,sq=clamp(c.sq,-.5,.6),sy=1+sq,sx=1/Math.sqrt(sy),w=M.w||1;
 const rl=THIGH*Math.cos(c.lhx)+SHIN*Math.cos(c.lhx-c.lk),rr=THIGH*Math.cos(c.rhx)+SHIN*Math.cos(c.rhx-c.rk);
 const flat=Math.abs(c.rp)>.75?0:1,gy=(f.edge?/* v0.76 a skate out to the side doesn't reach as far down, and a man leaning over is lower: sit him so the lower blade is on the ice */lerp(Math.max(rl,rr),Math.max(rl*Math.cos(c.rr-c.lhz),rr*Math.cos(c.rr+c.rhz))+HIP*(1-Math.cos(c.rr)),flat)-(THIGH+SHIN):Math.max(rl,rr)-(THIGH+SHIN))*flat;
 mT(0,c.ry*LEGK+gy+(f.kit?1.2:0),0);mRY(c.tw+(f._spin||0));if(f.edge)mT(leanX(c),0,0);
 if(f._flip){mT(0,9,0);mRX(f._flip);mT(0,-9,0)}
 mRX(c.rp);mRZ(c.rr);mS(sx,sy,sx);
 mT(0,HIP,0);mRY(c.pt);mPush();mS(SLIM,1,SLIMZ);draw(M.pelvis,dr);mPop();
 for(const s of[-1,1]){const hx2=s<0?c.lhx:c.rhx,hz2=s<0?c.lhz:c.rhz,kn=s<0?c.lk:c.rk,hy2=s<0?c.lhy:c.rhy;
  mPush();mT(s*HIPX*w,0,0);mRZ(s*hz2);mRX(-hx2);if(hy2)mRY(s*hy2);mPush();mS(LIMBT,LEGK,LIMBT);draw(M.thigh,dr);if(f.goalie)gkGear('th',f,dr);mPop();mT(0,-THIGH,0);mRX(Math.max(0,kn));mPush();mS(LIMBT,LEGK,LIMBT);draw(M.shin,dr);if(f.goalie)gkGear('pad',f,dr);mPop();mT(0,-(SHIN-3.35),0);if(f.kit)kitSkate(f,dr);mPop()}
 mT(0,2.4,0);mRY(c.cy-c.pt);mRX(c.cx);mRZ(c.cz);mPush();mS(SLIM,TY,SLIMZ);draw(M.chest,dr);if(f.kit&&!f.goalie){const K=kitF(f);if(K.dig){mPush();if(f._m)mS(-1,1,1);mT(0,2.7,-2.68);mRY(3.1416);draw(K.dig,dr);mPop()}if(K.sw)draw(K.sw,dr);if(K.scarf)draw(K.scarf,dr)}mPop();
 if(f.ik){inv4(RN.m,_minv);m4mul(_minv,_mroot,_mq);f.ik.free=[0,0]}
 const KS=f.kit&&!f.goalie?kitF(f):null,UA=KS&&KS.ua||M.uarm,FA=KS&&KS.fa||M.farm;
 for(const s of[-1,1]){const L=s<0,tg=f.ik&&(L?f.ik.T:f.ik.B);
  if(tg){const r=armIK(s,w,xf4(_mq,tg),3*ARMK,2.9*ARMK);if(r.reach||L){limbSeg(r.S,r.E,3,UA,dr,r.pole);limbSeg(r.E,r.T,2.9,FA,dr,r.pole,f.kit&&!f.goalie?()=>kitGlove(f,dr):null);continue}f.ik.free[1]=1}
  if(f.ik&&!L&&!f.ik.B)f.ik.free[1]=1;const ax=L?c.lsx:c.rsx,ay=L?c.lsy:c.rsy,az=L?c.lsz:c.rsz,el=L?c.le:c.re;
  const az2=az+(f.goalie?0:armClear(s,w,az,ay,ax,el));
  mPush();mT(s*SHX*w,SHY,0);mRZ(s*az2);mRY(ay);mRX(-ax);mPush();mS(LIMBT,ARMK,LIMBT);draw(UA,dr);mPop();mT(0,-3*ARMK,0);mRX(-Math.max(0,el));mPush();mS(LIMBT,ARMK,LIMBT);draw(FA,dr);mPop();mT(0,-2.9*(ARMK-1),0);if(f.goalie)gkGear(L?'glove':'blk',f,dr);else if(f.kit)kitGlove(f,dr);
  if(!L&&!f.ik){const wm=WM[f.ch.wpn];mT(0,-2.9,0);mRX(.2+c.wx);if(wm&&!f.nowpn)draw(wm,dr);
   if(f.trail>0)trailSample(S,Math.max(7,f.ch.W.len))}
  mPop()}
 mT(0,NECK,0);mRY(c.hy);mRX(c.hx);mRZ(c.hz);mS((M.hs||1)*HEADK);{const K=f.kit&&!f.goalie?kitF(f):null;if(K&&K.hat){if(!M.headT0)M.headT0=M.headT();draw(M.headT0,dr);draw(K.hat,dr)}else draw(M.head,dr)}drawFace(M,S,f,dr);if(f.gkm&&f.gkm.m.c)drawMask(f.gkm.m)}
/* one entry point. f: {id,ch,x,y,z,yaw,st,t,...}; o: {c,add,scale,frozen} */
function drawFighter(f,o){o=o||{};const dt=o.frozen?0:ADT,S=aState(f.id,f.x,f.z,f.yaw),M=FM[f.ch.id];
 aStep(S,f.x,f.z,dt);S.yaw=f.yaw;
 const fast=f.st&&f.st!=='idle'&&f.st!=='win'&&f.st!=='lose'&&f.st!=='intro',P=fPose(f,S);
 aSpring(S,P,dt,fast?1100:300,fast?44:24);
 if(f.vis!==undefined&&f.vis<=.02)return S;
 const dr=(o.c||o.add||o.gold)?{c:o.c,add:o.add,gold:o.gold}:null,sc=M.s*(o.scale||1)*(f.vis===undefined?1:f.vis);
 if(!o.noshadow&&(f.y||0)>-2)shadow(f.x,f.z,6.4*M.s*(1-Math.min(.6,(f.y||0)/50)));
 mPush();mT(f.x,f.y||0,f.z);mRY(S.yaw);mS(sc);drawRig(M,S,f,dr);mPop();
 if(M.rings&&!dr)for(let i=0;i<M.rings.length;i++){const R=M.rings[i];mPush();mT(f.x,(f.y||0)+R[0]*sc,f.z);mRX(Math.sin(time*1.3+i*2)*.14);mRZ(Math.cos(time*1.1+i)*.14);mRY(time*(i?-1.6:1.2));mS(R[1]*sc,1,R[1]*sc);drawT(MESH.ring,{c:hex(R[2]),a:.85,unlit:true});mPop()}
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
/* =====================================================================
   Faces and personality.  Eyes, brows and mouths are drawn live on top
   of the head, so everyone reacts: they wince, see stars, gloat, sweat,
   yell, blink.  PERS gives each fighter a temperament that changes how
   they stand around between exchanges and which face they pull when
   something happens.  The temperaments are this game's reading of the
   characters, not something the shows spell out (see README).
   ===================================================================== */
const PERS={will:'cheery',erin:'calm',marcus:'hype',louie:'hype',bottie:'stoic',bibi:'regal',mama:'tired',corbin:'cocky',gasguy:'grump',nexx:'cocky',ranger:'stoic',elder:'calm',oracle:'calm',kael:'stoic',
 bobbys:'cocky',byron:'regal',ruby:'kid',algo:'eerie',zeke:'cocky',june:'calm',brick:'hype',gary:'tired',beef:'hype',cache:'cocky',glenn:'cheery',trish:'grump',vern:'tired',desmond:'cocky',volt:'hype',
 hank:'grump',merv:'calm',todd:'nervous',pappy:'tired',mort:'regal',edric:'nervous',ratchet:'cocky',kyron:'cocky',saphhy:'eerie',feed:'nervous',vexa:'regal',kaelg:'regal'};
for(const id in CHX)CHX[id].per=PERS[id]||'calm';
/* named faces. ba: brow tilt (+ angry, - worried), by: brow lift, eo: how open the eyes are, es: eye shape, mo: mouth, asym: one brow up (+) or down (-) */
const FX={calm:{},mad:{ba:.34,by:-.15,mo:'grit'},fume:{ba:.4,by:-.2,mo:'grit',vein:1},yell:{ba:.38,by:-.1,eo:.9,mo:'open'},hurt:{es:'sq',ba:-.3,by:.25,mo:'open'},dizzy:{eo:.55,ba:-.16,mo:'wavy',dizzy:1},
 shock:{eo:1.3,ba:-.1,by:.5,mo:'o',bang:1},ko:{es:'x',ba:-.2,by:.2,mo:'tongue'},happy:{es:'hap',by:.25,mo:'grin'},sad:{ba:-.4,eo:.65,mo:'frown'},smug:{ba:.1,asym:.5,eo:.75,mo:'smirk'},
 worry:{ba:-.34,by:.15,mo:'wavy',sweat:1},annoy:{ba:.24,asym:-.35,eo:.7,mo:'flat'},grin:{ba:.16,mo:'grin'},sleepy:{eo:.5,ba:-.1},yawn:{eo:.1,by:.35,mo:'open'},focus:{ba:.2,eo:.85},stare:{eo:1.18},brow:{asym:.4}};
const FC={mc:hex('#6a2a28'),dk:hex('#3a1418'),wh:[1,1,1],tg:hex('#f06080'),k:hex(K),sw:hex('#8fd8ff'),vein:hex('#e83030'),ex:hex('#ffd94d')};
/* where the eyes are on everyone who is not built like a person: [x,y,z,w,h] per eye, lid colour, lid depth */
function faceDesc(L,k){
 if(L.eye)return{k:'eye',lc:shade(L.skin||SKIN,.9),top:13.5,sx:7};
 if(k==='h')return{k:'lid',e:[2,4.7,4.75,2.6,2.3],lc:hex('#3c8840'),d:.8,top:11.5,sx:5.6}; /* the scout's goggles */
 if(k==='dog')return L.ear==='up'?{k:'lid',e:[2.2,6,4.42,1.2,1.7],lc:hex(L.c),d:.7,top:11,sx:4.6}:{k:'lid',e:[2.6,6,4.36,1.3,1.5],lc:hex(L.c),d:.7,top:9.5,sx:5.3};
 if(k==='robot')return{k:'lid',e:[2,5,4.42,1.6,1.4],lc:hex('#101420'),d:.3,top:L.hat?11:12.5,sx:5.9,flat:1};
 if(k==='shell')return{k:'lid',e:[2,5,4.52,1.3,1.5],lc:hex(L.c),d:.8,top:L.spike?10.5:8.8,sx:4.8};
 if(k==='neck')return{k:'lid',e:[1.8,10.8,3.66,1.1,1.5],lc:hex(L.c),d:.7,top:14,sx:3.6,sy:10};
 if(k==='blob')return{k:'lid',e:[2,5,4.78,1.8,2.4],lc:hex(L.c),d:.8,top:12.5,sx:5.6};
 return null}
/* which face, right now */
function faceName(f,S,o){const st=f.st||'idle',p=f.ch.per,ago=x=>x===undefined?9:time-x,cold=p==='stoic'||p==='eerie',proud=p==='regal'||p==='grump';
 if(f.fx)return f.fx;
 if(st==='ko'||st==='out')return'ko';
 if(st==='hit'||st==='down')return'hurt';if(st==='stag')return'dizzy';if(st==='air'||st==='thrown')return f.hp<=0?'ko':'shock';
 if(st==='getup')return proud?'fume':'mad';
 if(st==='win')return cold||proud||p==='cocky'?'smug':'happy';
 if(st==='lose')return proud?'annoy':'sad';
 if(st==='taunt')return p==='cheery'||p==='hype'||p==='kid'?'happy':'smug';
 if(st==='super')return f.seat?'smug':'yell';
 if(st==='seat')return cold||p==='regal'?'annoy':'worry';
 if(st==='sp'||st==='throw')return'yell';
 if(st==='atk')return f.su+f.ac+f.rc>.75?'yell':'mad';
 if(st==='gi'||st==='block')return'focus';
 if(o){if(o.st==='super'&&!o.seat&&(o.t||0)<1.3)return cold||p==='regal'?'focus':'shock';
  if(o.st==='ko'||o.st==='out'||o.hp<=0)return cold?'calm':p==='cheery'||p==='hype'||p==='kid'?'happy':'smug'}
 if(ago(f.fxH)<1.2)return p==='nervous'||p==='tired'?'worry':p==='kid'||p==='cheery'?'sad':proud&&(f.fxC||0)>=2?'fume':'mad';
 if(ago(f.fxL)<.9)return cold?'focus':p==='cocky'||p==='regal'?'smug':p==='grump'?'grin':'happy';
 if(ago(f.fxB)<.6)return'annoy';
 if(o&&(o.st==='down'||o.st==='stag')&&(p==='cocky'||p==='regal'||p==='kid'))return'smug';
 if(f.guard)return'focus';
 if(f.max&&f.hp<f.max*.25&&st==='idle')return cold||p==='regal'?'mad':'worry';
 if(p==='tired')return(S.t+S.seed*3)%9<1.3?'yawn':'sleepy';
 if(p==='eerie')return'stare';
 if(p==='cocky')return'brow';
 return'calm'}
let _fdr=null;
function fdo(c){if(!_fdr)return{c};const d=_fdr.c;return{c:d?[c[0]*d[0],c[1]*d[1],c[2]*d[2]]:c,add:_fdr.add,gold:_fdr.gold}}
function fb(x,y,z,w,h,d,c,rz){mPush();mT(x,y,z);if(rz)mRZ(rz);mS(w,h,d);draw(MESH.cube,fdo(c));mPop()}
function fs(x,y,z,w,h,d,c){mPush();mT(x,y,z);mS(w,h,d);draw(MESH.sph,fdo(c));mPop()}
function drawMouth(mo,y,z){const C=FC;
 if(mo==='flat')fb(0,y,z,1.8,.4,.5,C.mc);
 else if(mo==='smile'){fb(0,y-.1,z,2,.4,.5,C.mc);fb(-1.2,y+.2,z-.1,.5,.5,.5,C.mc);fb(1.2,y+.2,z-.1,.5,.5,.5,C.mc)}
 else if(mo==='frown'){fb(0,y+.1,z,2,.4,.5,C.mc);fb(-1.2,y-.25,z-.1,.5,.5,.5,C.mc);fb(1.2,y-.25,z-.1,.5,.5,.5,C.mc)}
 else if(mo==='open'||mo==='tongue'){fb(0,y-.1,z-.05,1.7,1.3,.5,C.dk);fb(0,y+.35,z+.1,1.4,.35,.4,C.wh);if(mo==='tongue')fb(.35,y-.85,z+.18,.8,1.1,.4,C.tg);else fb(0,y-.5,z+.1,.9,.4,.4,C.tg)}
 else if(mo==='grin'){fb(0,y,z-.05,2.8,1,.5,C.dk);fb(0,y,z+.1,2.5,.7,.4,C.wh)}
 else if(mo==='grit'){fb(0,y,z-.05,2.3,.9,.5,C.dk);fb(0,y,z+.1,2,.6,.4,C.wh);fb(0,y,z+.16,2,.12,.4,C.dk);fb(0,y,z+.16,.12,.6,.4,C.dk)}
 else if(mo==='smirk'){fb(.2,y,z,1.8,.4,.5,C.mc);fb(1.3,y+.35,z-.1,.5,.5,.5,C.mc)}
 else if(mo==='o')fb(0,y-.1,z,1,1.15,.5,C.dk);
 else if(mo==='wavy'){fb(-.8,y+.15,z,.8,.4,.5,C.mc);fb(0,y-.15,z,.8,.4,.5,C.mc);fb(.8,y+.15,z,.8,.4,.5,C.mc)}}
function drawFace(M,S,f,dr){const F=M.face;if(!F)return;_fdr=dr;
 const o=typeof FT!=='undefined'&&FT.f?(FT.f[0]===f?FT.f[1]:FT.f[1]===f?FT.f[0]:null):null,nm=faceName(f,S,o),X=FX[nm]||FX.calm,t=S.t,p=f.ch.per;
 let eo=X.eo===undefined?1:X.eo;const es=X.es||'n';
 if(es==='n'&&eo>.4&&p!=='eerie'){const per=(p==='kid'?1.7:p==='nervous'?1.9:3)+S.seed*.25;if((t+S.seed*5)%per<.11)eo=.1}
 /* ease the brows and lids so faces change rather than snap */
 const A=S.fa||(S.fa={ba:X.ba||0,by:X.by||0,eo,as:X.asym||0}),k=ADT>0?clamp(ADT*20,0,1):0;A.ba=lerp(A.ba,X.ba||0,k);A.by=lerp(A.by,X.by||0,k);A.eo=lerp(A.eo,eo,clamp(k*1.8,0,1));A.as=lerp(A.as,X.asym||0,k);
 const wob=X.dizzy?Math.sin(t*9):0;
 if(F.k==='h'){const look=p==='nervous'&&nm==='calm'?.3*Math.sign(Math.sin(t*.9+S.seed)):0;
  for(const s of[-1,1]){const x=s*1.9+look;
   if(es==='x'){fb(x,4.5,4.5,2,.45,.7,F.ec,.785);fb(x,4.5,4.52,2,.45,.7,F.ec,-.785)}
   else if(es==='hap'){fb(x-.42,4.6,4.5,1.2,.45,.7,F.ec,.62);fb(x+.42,4.6,4.5,1.2,.45,.7,F.ec,-.62)}
   else if(es==='sq'){fb(x,4.9,4.5,1.35,.45,.7,F.ec,s*.5);fb(x,4.1,4.5,1.35,.45,.7,F.ec,-s*.5)}
   else{const e2=clamp(A.eo*(1+wob*s*.35),.1,1.4),h=Math.max(.3,1.8*e2);fb(x,4.5,4.5,1.2,h,.7,F.ec);if(e2>.5)fb(x-.3,4.5+h*.28,4.82,.45,.5,.2,FC.wh)}
   const up=s>0?A.as:0;fb(s*1.9,F.by+A.by+(up>0?up*.9:up*.5),4.85,1.9,.5,.6,F.bc,s*(F.br+A.ba)*(up>0?.3:1)-(up<0?up*.5:0))}
  const mo=X.mo||F.mo;if(mo)drawMouth(mo,F.my,F.mz)}
 else if(F.k==='lid'){const E=F.e,top=es==='x'?1:es==='sq'?.55:es==='hap'?0:clamp(1-A.eo,0,1),low=es==='sq'?.5:es==='hap'?.55:0,ba=F.flat?A.ba*.6:A.ba,tp=Math.max(top,Math.abs(ba)>.12?.3:0);
  for(const s of[-1,1]){const x=s*E[0],w=E[3]+.5,hh=E[4]+.3;
   if(tp>.02){const h=hh*tp;fb(x,E[1]+hh/2-h/2+.05,E[2],w,h,F.d,F.lc,s*ba*1.1)}
   if(low>.02){const h=hh*low;fb(x,E[1]-hh/2+h/2-.05,E[2],w,h,F.d,F.lc)}
   if(es==='x'){const c=F.flat?FC.vein:FC.k;fb(x,E[1],E[2]+.1,E[3]*1.25,.4,F.d,c,.785);fb(x,E[1],E[2]+.12,E[3]*1.25,.4,F.d,c,-.785)}}}
 else if(F.k==='eye'){const top=es==='x'?1:es==='sq'?.6:es==='hap'?0:clamp(1-A.eo,0,1)+(Math.abs(A.ba)>.12?.28:0),low=es==='sq'?.55:es==='hap'?.6:0;
  if(top>.02){const h=Math.min(4.5,top*4.5);fs(0,10-h,5.3,4.6,h,3.2,F.lc)}if(low>.02){const h=low*4.5;fs(0,1.2+h,5.3,4.6,h,3.2,F.lc)}}
 /* the cartoon marks: sweat, stars, a vein, a ! */
 const sy=F.sy||6.5;
 if(X.sweat)for(let i=0;i<2;i++){const ph=(t*.8+i*.5)%1;fs((i?-1:1)*F.sx,sy+1-ph*3.2,2.4,.5,.8,.5,FC.sw)}
 if(X.dizzy)for(let i=0;i<3;i++){const a=t*5+i*2.094;mPush();mT(Math.cos(a)*4.6,F.top+1.2+Math.sin(a*2)*.3,Math.sin(a)*4.6);mRY(-a*2);mRZ(.785);mS(1.3);draw(MESH.cube,fdo(FC.ex));mRX(.785);mRY(.785);draw(MESH.cube,fdo(FC.ex));mPop()}
 if(X.vein){const x=F.sx*.7,y=F.top-2.2,z=3.4;for(const[a,b]of[[-.55,0],[.55,0]]){fb(x+a,y,z,.4,1.5,.4,FC.vein);fb(x,y+a,z,1.5,.4,.4,FC.vein)}}
 if(X.bang&&o&&(o.t||0)<.7){fb(0,F.top+3.6,0,1,2.6,1,FC.ex);fb(0,F.top+1.4,0,1,.9,1,FC.ex)}
 _fdr=null}
/* how they stand around when nothing is happening: added on top of the stance, faded out as they move */
function persIdle(P,f,S,W){const p=f.ch.per,t=S.t,sd=S.seed,s=Math.sin,A=(k,v)=>{P[k]+=v*W};
 switch(p){
 case'cheery':A('ry',.5*Math.abs(s(t*3+sd)));A('hz',.07*s(t*1.5+sd));A('hx',-.05);break;
 case'hype':{const b=Math.abs(s(t*4.6+sd));A('ry',.95*b);A('rk',.12*(1-b));A('lk',.12*(1-b));A('lsx',.12*s(t*9.2+sd));A('cy',.06*s(t*2.3))}break;
 case'calm':A('hx',-.03);A('cx',-.02);break;
 case'stoic':A('cx',-.07);A('hx',-.03);P.ry=lerp(P.ry,-.15,W);break;
 case'regal':ov(P,W,{lsx:-.45,le:.9,lsz:.12,lsy:0});A('cx',-.12);A('hx',-.18);A('rsx',-.1);break;
 case'cocky':{A('cx',-.1);A('hx',-.08);A('hz',.13);A('rsx',-.22);A('re',-.2);const c=(t+sd*2)%7;if(c<1.3){const g=ss(0,.2,c)*(1-ss(1.1,1.3,c));ov(P,g*W,{lsx:1.45,lsy:-.1,lsz:.1,le:1.2+.7*s(t*13)})}}break;
 case'tired':{const c=((t+sd*3)%5.5)/5.5,d=c<.85?c/.85:1-(c-.85)/.15,nod=(f.ch.look.acc||[]).includes('baby')?.1:.28;A('cx',.16+.06*d);A('hx',.12+nod*d*d);A('rsx',-.28);A('lsx',-.22)}break;
 case'grump':{A('cx',.1);A('hx',.06);A('lsz',.12);A('re',.15);const c=(t+sd*2)%6.5;if(c<.9)A('hy',.3*s(c*14)*(1-c/.9))}break;
 case'nervous':{const g=s(t*.9+sd);A('cx',.12);A('le',.25);A('re',.2);A('ry',.1*s(t*23));A('hy',.32*Math.sign(g)*ss(.2,.9,Math.abs(g)));A('lsz',-.08)}break;
 case'kid':{const b=Math.max(0,s(t*5+sd));A('ry',1.6*b*b);A('rr',.09*s(t*2.5+sd));A('hz',.12*s(t*2.5+sd+1));A('lsz',.25*b)}break;
 case'eerie':{P.ry=lerp(P.ry,-.15,W);A('hz',.26*s(t*.6+sd));if((t+sd*2)%4.3<.1)A('hz',.35);A('cx',-.04)}break}}
/* winning, taunting, losing and walking in, by temperament. Returns false to fall through to the shared poses. */
function persPose(P,f,S,st,T){const p=f.ch.per,t=S.t,s=Math.sin,g=s(t*6),base={tw:0,hy:0,rhx:.08,lhx:.08,rk:.12,lk:.12,cx:0,wx:.6};let Q=null,W=1;
 if(st==='win'){
  if(p==='stoic')Q={tw:.5,hy:-.5,cx:-.05,hx:.12,rsx:.35,re:.3,lsx:.9,le:1.9,lsy:.9,lsz:.1,wx:1.2};                      /* weapon down, a small nod */
  else if(p==='regal')Q={cx:-.14,hx:-.25,lsx:-.45,le:.9,lsz:.12,rsx:.3,re:.2,rsz:.25,wx:1.3,hz:.05*s(t*1.5)};            /* does not even look at you */
  else if(p==='tired'){const y=.5+.5*s(t*1.6);Q={cx:-.25*y,hx:-.3*y,rsx:2.6*y+.2,lsx:2.6*y+.2,rsz:.5,lsz:.5,re:.6,le:.6,wx:.3}} /* a long stretch */
  else if(p==='nervous'){const k=Math.max(0,s(t*4));Q={cx:.05,hy:.5*s(t*1.8),rsx:.5+1.6*k,re:1.2,lsx:.5,le:1.6,lsy:.4,ry:.4*k}} /* looks round to check it counted */
  else if(p==='eerie')Q={hz:.45*s(t*.9),lsx:1.5,le:1.3+.3*s(t*2.2),lsz:.2,rsx:.2,re:.1,wx:1.3,cx:-.03};                 /* a slow wave */
  else if(p==='grump')Q={tw:.2,hy:-.2+.3*s(t*5)*(s(t*.8)>0?1:0),cx:-.1,hx:.1,rsx:1,lsx:1,rsy:-.9,lsy:.9,re:1.9,le:1.9,rsz:.1,lsz:.1,wx:-.6}; /* arms folded, shakes head */
  else if(p==='kid'){const b=Math.abs(s(t*7));Q={ry:3*b,rsx:2.8,lsx:2.8,rsz:.4+.3*g,lsz:.4-.3*g,re:.3,le:.3,rr:.15*g,rk:.5*b,lk:.5*b}}}
 else if(st==='taunt'){W=1-ss(.8,1,T);
  if(p==='regal')Q={cx:-.12,hx:-.2,hy:-.3,rsx:.3,re:.2,wx:1.2,lsx:1.3,lsz:.3,le:.9+.7*s(t*10),lsy:-.3};                 /* shoos you away */
  else if(p==='tired')Q={cx:.1,hx:.45,hy:-.35,lsx:1.25,le:1.9,lsy:.6,lsz:.1,rsx:.2,re:.2,wx:1.3};                       /* checks the time */
  else if(p==='nervous'){const fl=ss(.45,.55,T);Q={cx:.1+.3*fl,hx:.2*fl,lsx:lerp(1.6,1.2,fl),le:lerp(.6+.3*s(t*14),1.9,fl),lsz:.2,rsx:.6+.6*fl,re:1.5,rk:.3+.4*fl,lk:.3+.4*fl}} /* a small wave, then flinches */
  else if(p==='kid')Q={cx:.5,hx:-.4,rsx:1.6,lsx:1.6,re:2.2,le:2.2,rsz:.7+.3*g,lsz:.7-.3*g,rr:.1*g,ry:Math.abs(g)};      /* hands by the ears */
  else if(p==='eerie')Q={hz:1.1*ss(0,.35,T),hx:-.05,cx:-.03,rsx:.2,lsx:.2,re:.1,le:.1,wx:1.3};                         /* the head goes sideways */
  else if(p==='stoic')Q={rsx:1.5,re:.05,rsy:-.1,wx:.1,lsx:.2,le:.3,cx:.05}}                                            /* levels the weapon at you */
 else if(st==='lose'){
  if(p==='regal'||p==='grump'||p==='stoic')Q={tw:1.1,hy:.2,cx:-.05,hx:.15,rsx:1,lsx:1,rsy:-.9,lsy:.9,re:1.9,le:1.9,rsz:.1,lsz:.1,wx:-.6}; /* turns away, arms folded */
  else if(p==='kid'){const a=s(t*13);Q={cx:.2,hx:-.3,rsx:1.4+a,lsx:1.4-a,rsz:.6,lsz:.6,re:.6,le:.6,rhx:.5*Math.max(0,a),lhx:.5*Math.max(0,-a),rk:.9*Math.max(0,a),lk:.9*Math.max(0,-a),ry:.8*Math.abs(a)}} /* stamps */
  else if(p==='nervous')Q=squat({cx:.6,hx:.5,rsx:2.3,lsx:2.3,re:2.2,le:2.2,rsz:.3,lsz:.3,wx:1},1.2)}                    /* hands over the head */
 if(!Q)return false;ov(P,W,Object.assign(base,Q));return true}
function persIntro(P,f,S,T){const p=f.ch.per,t=S.t,s=Math.sin,W=1-ss(.9,1.5,T);if(W<=0)return;
 if(p==='hype'){const j=Math.max(0,s(t*12));ov(P,W,{ry:1.2*Math.abs(s(t*8)),lsx:1.2+.5*j,le:1.6-1.4*j,rsx:1.3,re:1.2})}
 else if(p==='tired')ov(P,W,{rsx:2.7,lsx:2.7,rsz:.5,lsz:.5,re:.5,le:.5,cx:-.25,hx:-.3});
 else if(p==='cocky')ov(P,W,{lsx:1.45,lsy:-.1,lsz:.1,le:1.2+.7*s(t*13),hz:.15,cx:-.1,rsx:.5,re:.6});
 else if(p==='regal')ov(P,W,{cx:-.12,hx:-.2+.2*ss(.3,.6,T)*(1-ss(.6,.9,T)),lsx:-.45,le:.9,rsx:.4,re:.2,wx:1.2});
 else if(p==='nervous')ov(P,W,{hy:.6*s(t*5),cx:.15,rsx:1.2,re:1.7,lsx:1.1,le:1.8});
 else if(p==='kid')ov(P,W,{ry:2.2*Math.abs(s(t*7)),rsx:2.6,lsx:2.6,rsz:.4,lsz:.4,re:.3,le:.3});
 else if(p==='eerie')ov(P,W,{hz:.5,rsx:.2,lsx:.2,re:.1,le:.1,wx:1.3,cx:-.03});
 else if(p==='grump')ov(P,W,{rsx:1,lsx:1,rsy:-.9,lsy:.9,re:1.9,le:1.9,rsz:.1,lsz:.1,cx:-.05,wx:-.6})}
