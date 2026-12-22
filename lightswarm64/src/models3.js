/* =====================================================================
   LIGHTSWARM 64 - models for everybody else (roster.js)
   Same builder as models.js / models2.js. Colours from each character's
   home game where the survey found them.
   ===================================================================== */
'use strict';
const BIGM={},BIGS={},BSCALE={},BTINT={},KSC={};
Object.assign(KIND,{hero:'HEROD',kael:'KAEL',david:'DAVID',carl:'CARL',grindset:'GRINDSET',trench:'TRENCH',deb:'DEB',marc:'MARC',bobby:'BOBBY',bigeth:'BIGETH',brad:'BRAD',triston:'TRISTON',slopez:'SLOPEZ',nickland:'NICKLAND',
 ribbert:'RIBBERT',byron:'BYRON',chromewell:'CHROMEWELL',bessielive:'BESSIELIVE',kiss:'KISS',domeguard:'DOMEGUARD',gasguy:'GASGUY',crow:'CROWK',opie:'OPIE',ruby:'RUBY',bean:'BEAN',gvir:'GVIR',trump:'TRUMP',fenty:'FENTY',keeperbefore:'KEEPERB'});
/* a four-legged animal facing +z; returns where the head is for the eyes */
function q4(b,o){const L=o.len||12,Wd=o.w||7,Hh=o.h||6,lg=o.leg||5,y0=o.y0||0,y=y0+lg+Hh/2,hs=o.hs||Hh*.9;
 b.box(0,y,0,Wd,Hh,L,o.c,o.c2);
 for(const sx of[-1,1])for(const sz of[-1,1])b.box(sx*(Wd/2-1.2),y0+lg/2,sz*(L/2-1.8),o.lw||2.2,lg,o.lw||2.2,o.lc||o.c);
 const hy=y+Hh*.35+(o.hup||0),hz=L/2+hs*.35;b.box(0,hy,hz,hs*1.05,hs,hs,o.hc||o.c,o.hc2||o.c2);
 if(o.snout)b.box(0,hy-hs*.15,hz+hs*.6,hs*.55,hs*.45,hs*.45,o.snout);
 if(o.ears)for(const s of[-1,1])b.box(s*hs*.3,hy+hs*.5+o.ears*hs*.4,hz-hs*.1,hs*.26,hs*o.ears,hs*.2,o.ec||o.c);
 if(o.tail)b.xf(0,y+Hh*.3,-L/2,o.ta===undefined?-.8:o.ta,0,0).box(0,0,-o.tail/2,o.tw||2,o.tw||2,o.tail,o.tc||o.c,o.tc2||o.c2).rst();
 return{hy,hz:hz+hs*.5,hs}}
function bird(b,o){const s=o.s||1,y=(o.leg||3)*s;b.sph(0,y+4*s,0,3.6*s,3.4*s,5*s,8,5,o.c,o.c2);b.sph(0,y+8*s,3.4*s,2.6*s,2.6*s,2.6*s,7,5,o.hc||o.c,o.hc2||o.c2);
 b.xf(0,y+7.6*s,6*s,1.57,0,0).cyl(0,0,0,.9*s,0,2.6*s,5,o.beak||'#f0b020').rst();
 for(const sx of[-1,1]){b.quad([sx*2.6*s,y+5*s,2*s],[sx*(o.wing||8)*s,y+(o.wy||6)*s,-1*s],[sx*(o.wing||8)*s*.7,y+(o.wy||6)*s-1.4*s,-5*s],[sx*2.6*s,y+4*s,-3*s],o.wc||o.c2||o.c);
  b.quad([sx*2.6*s,y+5*s,2*s],[sx*2.6*s,y+4*s,-3*s],[sx*(o.wing||8)*s*.7,y+(o.wy||6)*s-1.4*s,-5*s],[sx*(o.wing||8)*s,y+(o.wy||6)*s,-1*s],o.wc||o.c);b.box(sx*1.2*s,y/2,0,.6*s,y,.6*s,o.beak||'#f0b020')}
 b.box(0,y+4*s,-5.6*s,3*s,1*s,3*s,o.tc||o.c);return{hy:y+8*s,hz:5.6*s,hs:2.6*s}}
/* a person who stands still (council, foremen): body, head, a hat */
function person(b,o){const s=o.s||1;b.box(-1.6*s,3*s,0,2.6*s,6*s,2.8*s,o.pant);b.box(1.6*s,3*s,0,2.6*s,6*s,2.8*s,o.pant);b.box(0,9.5*s,0,8*s,7*s,4.6*s,o.top,o.top2);
 b.box(-5*s,9.6*s,0,2.2*s,6.4*s,2.4*s,o.top);b.box(5*s,9.6*s,0,2.2*s,6.4*s,2.4*s,o.top);b.sph(0,16.4*s,0,4.4*s,4.4*s,4.2*s,8,6,o.skin||'#f0c8a0',o.skin2||o.skin||'#f8dcb0');
 if(o.hair)b.sph(0,18.6*s,-.6*s,4.6*s,2.6*s,4.4*s,8,4,o.hair);if(o.tie)b.box(0,9.6*s,2.4*s,1*s,5*s,.4*s,o.tie);if(o.extra)o.extra(b,s);return{hy:16.6*s,hz:4.2*s,hs:4*s}}
function setEye(id,h,sz){BEYE[id]=[h.hy/sz,h.hz/sz,Math.max(.06,h.hs*.3/sz)]}
function bottieMesh(s){const b=new MB();for(let i=0;i<4;i++)b.cyl(0,i*5*s,0,(9-i*.8)*s,(9-i*.8)*s,4.4*s,10,i%2?'#3a80f0':'#2a6ad0','#5a9cff');
 b.sph(0,26*s,0,7*s,6.4*s,6.4*s,10,6,'#c8ccd4','#e4eaf2');b.box(0,26.4*s,5.4*s,9*s,3*s,2*s,'#101420');b.box(-2.4*s,26.4*s,6.5*s,2*s,1.4*s,.4*s,'#40a0ff');b.box(2.4*s,26.4*s,6.5*s,2*s,1.4*s,.4*s,'#40a0ff');
 b.cyl(0,32*s,0,.5*s,.5*s,4*s,4,'#c8ccd4');b.sph(0,37*s,0,1.6*s,1.6*s,1.6*s,6,4,'#ff2020');for(let i=0;i<10;i++){const a=i/10*6.283;b.sph(Math.cos(a)*7*s,20.6*s,Math.sin(a)*7*s+1*s,1*s,1*s,1*s,4,3,'#ffd400')}
 for(const x of[-1,1])b.sph(x*12*s,14*s,2*s,3*s,3*s,3*s,6,4,'#f8d030','#fff070');return b.done()}
function buildRoster2(){let b,h;
 /* ---------- THE BLOCK: Outdoor Cat's animals ---------- */
 b=new MB();h=q4(b,{len:8,w:5,h:4.4,leg:2.4,c:'#8a5a30',c2:'#b07a48',hs:4.2,ears:.5,tail:9,ta:-1.9,tw:4,tc:'#b07a48',tc2:'#d8a870',snout:'#c09070'});BUDDY.SQUIRREL=b.done();setEye('SQUIRREL',h,14);
 b=new MB();h=q4(b,{len:11,w:5,h:5,leg:5,c:'#6a6a72',c2:'#9a9aa4',hs:5,ears:.6,tail:9,ta:-1.1,tw:1.4});BUDDY.ALLEYCAT=b.done();setEye('ALLEYCAT',h,16);
 b=new MB();h=q4(b,{len:12,w:7,h:6,leg:4,c:'#5a5a62',c2:'#8a8a94',hs:6,ears:.5,snout:'#2a2a30',tail:8,ta:-.6,tw:3,tc:'#3a3a42',tc2:'#9a9aa4'});b.box(0,h.hy+.4,h.hz-1,6.4,1.6,1,'#1c1c22');BUDDY.RACCOON=b.done();setEye('RACCOON',h,18);
 b=new MB();h=bird(b,{c:'#1c1c26',c2:'#3a3a4a',beak:'#3a3a40',s:1});BUDDY.CROW=b.done();setEye('CROW',h,14);
 b=new MB();h=q4(b,{len:11,w:7,h:5.4,leg:3,c:'#1c1c22',c2:'#2a2a34',hs:5,tail:10,ta:-1.6,tw:5,tc:'#f0f0f4',tc2:'#1c1c22'});b.box(0,h.hy+2.6,h.hz-2,1.6,1,5,'#f0f0f4');BUDDY.SKUNK=b.done();setEye('SKUNK',h,16);
 b=new MB();h=bird(b,{c:'#e8e8ec',c2:'#ffffff',hc:'#1c1c22',beak:'#f08020',s:1.25,wing:7});b.xf(0,7,4,-.4,0,0).cyl(0,0,0,1.4,1.2,6,6,'#1c1c22').rst();BUDDY.GOOSE=b.done();setEye('GOOSE',h,18);
 b=new MB();h=q4(b,{len:7,w:4,h:3.4,leg:1.6,c:'#5a4a40',c2:'#7a6a60',hs:3.4,ears:.4,ec:'#d8a0a0',tail:8,ta:-.2,tw:.8,tc:'#d8a0a0',snout:'#d8a0a0'});BUDDY.RAT=b.done();setEye('RAT',h,11);
 b=new MB();h=q4(b,{len:14,w:6,h:6,leg:7,c:'#a08050',c2:'#c8a878',hs:5.6,ears:.8,snout:'#d8c0a0',tail:8,ta:-.4,tw:3,tc:'#806040'});BUDDY.COYOTE=b.done();setEye('COYOTE',h,20);
 b=new MB();b.sph(0,8,0,5.4,7,5,8,6,'#7a5a30','#a8885a');b.sph(0,10,3.4,4,4,1.6,8,5,'#e0c898');b.box(-2.6,15,0,1.4,2.6,1.4,'#7a5a30');b.box(2.6,15,0,1.4,2.6,1.4,'#7a5a30');for(const x of[-1,1])b.sph(x*1.8,10.4,4.8,1.6,1.6,.6,6,4,'#f8d030');b.xf(0,8.8,5.4,1.57,0,0).cyl(0,0,0,.7,0,1.6,4,'#3a3020').rst();BUDDY.OWL=b.done();BEYE.OWL=[.65,.32,.11];
 b=new MB();h=bird(b,{c:'#6a4020',c2:'#a87040',hc:'#e8e0d0',beak:'#f0c020',s:1.1,wing:11,wy:7});BUDDY.HAWK=b.done();setEye('HAWK',h,16);
 b=new MB();h=q4(b,{len:15,w:6,h:7,leg:10,c:'#a07040',c2:'#c89868',hs:5.4,ears:.7,hup:4,snout:'#5a3a20',tail:2,ta:.6,tc:'#f0f0f0'});for(const x of[-1,1]){b.xf(x*2,h.hy+3,h.hz-2,0,0,x*.5).box(0,3,0,.8,6,.8,'#e8d8b8').rst();b.xf(x*3.6,h.hy+6,h.hz-2,0,0,x*1.1).box(0,1.6,0,.6,3,.6,'#e8d8b8').rst()}BUDDY.DEER=b.done();setEye('DEER',h,24);
 b=new MB();h=q4(b,{len:24,w:12,h:12,leg:10,c:'#b07030',c2:'#e0a050',hs:11,ears:.6,snout:'#f0d8b0',tail:9,ta:-1.2,tw:3});b.box(0,h.hy-6,h.hz-5,12,2,2,'#c02020');BUDDY.LOOSEDOG=b.done();setEye('LOOSEDOG',h,38);
 b=new MB();h=q4(b,{len:28,w:12,h:12,leg:12,c:'#d07020',c2:'#f0a040',hs:12,ears:.7,tail:22,ta:-1,tw:3});for(let i=0;i<4;i++)b.box(0,h.hy-6+i*.1,-8+i*6,12.4,12.4,1.4,'#a04810');BUDDY.BIGTOM=b.done();setEye('BIGTOM',h,44);
 /* the Dumpster King: a giant raccoon in a crown, on his dumpster */
 b=new MB();b.box(0,9,0,42,18,26,'#2a6a3a','#3a8a4a');b.box(0,18.6,0,44,1.6,28,'#1a4a2a');b.box(-14,14,13.4,6,3,1,'#f0f0f0');
 h=q4(b,{y0:19,len:26,w:16,h:14,leg:6,c:'#5a5a62',c2:'#8a8a94',hs:14,ears:.5,snout:'#2a2a30',tail:20,ta:-.4,tw:6,tc:'#3a3a42',tc2:'#9a9aa4'});b.box(0,h.hy+1,h.hz-2,15,3.6,2,'#1c1c22');
 for(let i=0;i<5;i++)b.cyl(-6+i*3,h.hy+h.hs*.5+1,h.hz-h.hs*.6,1,0,4,4,'#f8d030');b.box(0,h.hy+h.hs*.5+.4,h.hz-h.hs*.6,16,2,12,'#d8a010','#f8d030');BIGM.DUMPSTERKING=b.done();BEYE.DUMPSTERKING=[.66,.62,.08];
 /* ---------- THE EMBER WASTES ---------- */
 b=new MB();b.cyl(0,0,0,3.4,3,9,8,'#f8e8c8','#fff0d8');b.sph(0,11,0,10,6,10,10,5,'#8e2413','#d84a28');for(let i=0;i<6;i++){const a=i*1.05;b.sph(Math.cos(a)*6,14.6,Math.sin(a)*6,1.6,1,1.6,5,3,'#f8d040')}b.cyl(0,15.6,0,2.4,1,3,6,'#f8d040','#fff8a0');BUDDY.EMBERCAP=b.done();BEYE.EMBERCAP=[.32,.18,.09];
 b=new MB();b.sph(0,8,0,4.6,5.4,4.6,8,6,'#f07830','#f8c070');b.cyl(0,12,0,3,0,7,6,'#f8a040','#fff070');b.sph(0,7,0,2.6,2.6,2.6,6,4,'#fff8c0');BUDDY.EMBERWISP=b.done();BEYE.EMBERWISP=[.5,.3,.1];
 const pup=(s,c,c2,f1,f2)=>{const b=new MB();const h=q4(b,{len:10*s,w:6*s,h:5.6*s,leg:4*s,c,c2,hs:6*s,ears:.6,snout:'#e0c0a0',tail:7*s,ta:-1.3,tw:2.6*s,tc:f1,tc2:f2});b.sph(0,(4+5.6+4)*s,-6*s-6*s*.5,3*s,4*s,3*s,6,4,f1,f2);return[b.done(),h]};
 [BUDDY.CUYAPUP,h]=pup(1,'#5c4238','#8a6858','#f8902c','#ffe070');setEye('CUYAPUP',h,18);
 [BUDDY.CUYAFLARE,h]=pup(2.1,'#4e362e','#7a5848','#f8902c','#ffe070');setEye('CUYAFLARE',h,40);
 b=new MB();b.sph(0,6,0,6,6,6,8,6,'#4a8a30','#7ac74f');b.sph(0,7,5,3.4,2.4,1.6,6,4,'#2a1820');for(let i=0;i<5;i++){const a=i*1.26;b.xf(Math.cos(a)*4,11,Math.sin(a)*4,Math.cos(a)*.6,0,Math.sin(a)*.6).box(0,2,0,1.4,5,3,'#58c048','#a8f080').rst()}BUDDY.SPORESPITTER=b.done();BEYE.SPORESPITTER=[.6,.24,.14];
 b=new MB();b.cyl(0,0,0,2.4,2.2,6,7,'#e8f0e8');b.sph(0,9,0,7,6,7,9,5,'#2a9a80','#5ad0b0');for(let i=0;i<7;i++){const a=i*.9;b.sph(Math.cos(a)*5,12,Math.sin(a)*5,1.2,1.2,1.2,4,3,'#c8fff0')}BUDDY.PUFFCAP=b.done();BEYE.PUFFCAP=[.4,.3,.12];
 b=new MB();h=q4(b,{len:22,w:10,h:10,leg:10,c:'#2f7a2e',c2:'#4cb040',hs:10,ears:.9,snout:'#98e078',tail:12,ta:-.9,tw:4});for(let i=0;i<6;i++)b.xf(0,h.hy-2,8-i*4,-.6,0,0).box(0,4,0,9-i,1,4,'#98e078','#c8ffb0').rst();BUDDY.FERNHOWL=b.done();setEye('FERNHOWL',h,44);
 /* ---------- GLOOM HOLLOW ---------- */
 const shard=(s)=>{const b=new MB();b.cyl(0,0,0,4*s,0,16*s,4,'#78a8d8','#e0f4ff');b.xf(4*s,0,2*s,0,0,.4).cyl(0,0,0,2.6*s,0,10*s,4,'#a8d8f8','#ffffff').rst();b.xf(-3*s,0,-2*s,0,0,-.4).cyl(0,0,0,2.4*s,0,9*s,4,'#a8d8f8','#ffffff').rst();return b.done()};
 BUDDY.SHARDLING=shard(1);BEYE.SHARDLING=[.5,.2,.09];BUDDY.GLASSMITE=shard(.5);BEYE.GLASSMITE=[.45,.22,.12];
 b=new MB();b.sph(0,5,0,7,4,6,8,5,'#2a70b8','#60b8f8');for(const x of[-1,1]){b.sph(x*8,6,3,2.6,2,2,6,4,'#60b8f8','#a8d8f8');for(const z of[-3,0,3])b.box(x*7,2,z,3,1,1,'#2a70b8')}b.sph(0,8,0,8,7,8,10,6,'#a8e8ff','#e0f8ff');BUDDY.BUBBLECRAB=b.done();BEYE.BUBBLECRAB=[.5,.3,.1];
 const ness=(s,c,c2)=>{const b=new MB();b.sph(0,5*s,0,6*s,4.6*s,8*s,9,5,c,c2);b.sph(0,4*s,2*s,4.4*s,3*s,6*s,8,4,'#c8f0e8');b.xf(0,7*s,5*s,-.5,0,0).cyl(0,0,0,2*s,1.6*s,9*s,6,c,c2).rst();b.sph(0,14.6*s,9.6*s,2.8*s,2.4*s,3.6*s,7,5,c,c2);for(const x of[-1,1])b.box(x*6*s,3*s,2*s,5*s,1*s,3*s,'#ffe070');b.box(0,4*s,-9*s,1.6*s,1.6*s,5*s,c);return b.done()};
 BUDDY.BESSLING=ness(1,'#2a8088','#3aa0a8');BEYE.BESSLING=[.8,.6,.08];BUDDY.BESSIE=ness(2.4,'#1e6c78','#2e8c98');BEYE.BESSIE=[.8,.56,.08];
 const moss=(s)=>{const b=new MB();b.box(-2.6*s,3*s,0,3.4*s,6*s,3.4*s,'#4a6a2a');b.box(2.6*s,3*s,0,3.4*s,6*s,3.4*s,'#4a6a2a');b.sph(0,11*s,0,7*s,7*s,5.6*s,8,6,'#5a7a30','#6a8c3a');b.box(-7*s,9*s,0,3*s,9*s,3*s,'#5a7a30');b.box(7*s,9*s,0,3*s,9*s,3*s,'#5a7a30');
  b.sph(0,14*s,4*s,3.6*s,3*s,1.6*s,7,4,'#e0c090');b.cyl(0,18*s,0,.4*s,.4*s,3*s,4,'#4a8a30');b.sph(-1.4*s,21*s,0,1.8*s,.8*s,1.2*s,5,3,'#8fd45e');b.sph(1.4*s,21*s,0,1.8*s,.8*s,1.2*s,5,3,'#8fd45e');return b.done()};
 BUDDY.GRASSKIN=moss(.8);BEYE.GRASSKIN=[.6,.3,.08];BUDDY.MOSSMAN=moss(2.2);BEYE.MOSSMAN=[.6,.28,.08];
 b=new MB();h=q4(b,{len:14,w:6,h:7,leg:9,c:'#2a6ab0',c2:'#3a8ad8',hs:5.4,ears:.5,hup:3,snout:'#1a4a80',tail:2,ta:.4});for(const x of[-1,1]){for(let i=0;i<3;i++)b.xf(x*(2+i*1.4),h.hy+3+i*2.4,h.hz-2,0,0,x*(.3+i*.3)).box(0,1.4,0,.8,3,.8,'#ff9a8a','#dff2ff').rst()}BUDDY.TIDESTAG=b.done();setEye('TIDESTAG',h,24);
 /* Auricorn: a golden foal with a horn. Small model, drawn big. */
 b=new MB();h=q4(b,{len:14,w:6,h:7,leg:9,c:'#d8b058',c2:'#f8d878',hs:5.6,ears:.6,hup:4,snout:'#f8e8b0',tail:8,ta:-.5,tw:2.6,tc:'#fff0a0'});b.xf(0,h.hy+h.hs*.5,h.hz-1,.9,0,0).cyl(0,0,0,1,0,7,5,'#ffd94d','#fff8c0').rst();b.box(0,h.hy+1,h.hz-h.hs-2,1.6,6,4,'#fff0a0');
 BUDDY.AURICORN=b.done();setEye('AURICORN',h,20);BIGM.AURICORN=BUDDY.AURICORN;BIGS.AURICORN=3;
 /* ---------- THORNBACK'S HOLLOW ---------- */
 b=new MB();h=q4(b,{len:13,w:5,h:5,leg:6,c:'#b8ac98',c2:'#e8e0d0',hs:5.4,ears:.4,snout:'#d8ccb8',tail:6,ta:-.8,tw:1.2});for(let i=0;i<4;i++)b.box(0,h.hy-3,-4+i*2.6,6,1,1,'#5a5048');BUDDY.BONEHOUND=b.done();setEye('BONEHOUND',h,20);
 b=new MB();for(let i=0;i<6;i++){const z=24-i*11,r=14-Math.abs(i-1.5)*1.6;b.sph(0,r,z,r,r,8,9,6,'#a02838','#f07878');for(let k=0;k<3;k++)b.xf((k-1)*7,r*1.8,z,0,0,(k-1)*.5).cyl(0,0,0,2.2,0,8,5,'#d8b030','#f8d858').rst()}
 b.sph(0,12,32,9,8,4,8,5,'#ffffff','#f8e8e8');BIGM.THORNBACK=b.done();BEYE.THORNBACK=[.3,.62,.1];
 b=new MB();b.box(-2,6,0,3.4,12,3.4,'#c8c4d8');b.box(2,6,0,3.4,12,3.4,'#c8c4d8');b.box(0,18,0,10,12,6,'#d8d4e8','#f0ecff');b.sph(0,28,0,5.4,5.6,5.2,8,6,'#e8e4f5','#ffffff');b.box(0,28,4.4,7,4,1,'#181020');for(let i=0;i<5;i++)b.cyl(-4+i*2,33,0,.8,0,4,4,'#f8d030');b.cyl(7,14,3,.6,.6,10,4,'#a89870');b.sph(7,20,3,1.8,2.4,1.8,6,4,'#c8c0ff');
 BUDDY.HOLLOWKEEPER=b.done();BEYE.HOLLOWKEEPER=[.64,.12,.06];
 /* ---------- BOTTIE'S TOWER ---------- */
 const rot=(b,y,r)=>{for(const x of[-1,1])for(const z of[-1,1]){b.cyl(x*r,y,z*r,.4,.4,2,4,'#20242e');b.box(x*r,y+2,z*r,6,.3,1,'#c8d0e0')}};
 b=new MB();b.box(0,9,0,14,3,10,'#14161f','#4a5070');b.sph(0,9,5,1.6,1.6,1,5,3,'#57b8ff');rot(b,10,7);BUDDY.STEALTH=b.done();BEYE.STEALTH=[.55,.36,.05];
 b=new MB();b.box(0,11,0,13,11,13,'#7a8494','#d4dae6');b.box(0,11,6.8,9,4,1,'#20242e');b.box(-7,4,0,3,6,12,'#20242e');b.box(7,4,0,3,6,12,'#20242e');BUDDY.HARDCASE=b.done();BEYE.HARDCASE=[.55,.36,.08];
 b=new MB();b.box(0,11,0,10,6,10,'#5c6478','#8a94a8');b.box(0,15,0,6,1.6,1.6,'#58e070');b.box(0,15,0,1.6,1.6,6,'#58e070');b.box(0,15,0,1.6,4,1.6,'#58e070');rot(b,12,6);BUDDY.PATCHER=b.done();BEYE.PATCHER=[.68,.32,.1];
 b=new MB();b.box(0,10,0,10,8,10,'#5c6478','#8a94a8');b.sph(0,11,0,10,10,10,10,6,'#5ac8f0','#8fe4ff');BUDDY.SHIELDER=b.done();BEYE.SHIELDER=[.6,.3,.1];
 b=new MB();b.box(0,8,-2,10,8,10,'#b07c08','#f8d030');b.xf(0,8,3,1.57,0,0).cyl(0,0,0,4,0,10,6,'#8a94a8','#dde4f0').rst();b.box(-5,3,-2,3,4,10,'#20242e');b.box(5,3,-2,3,4,10,'#20242e');BUDDY.DRILLER=b.done();BEYE.DRILLER=[.66,.1,.12];
 b=new MB();b.box(0,20,0,30,18,30,'#5c6478','#8a94a8');b.sph(0,18,15,10,8,3,9,5,'#0c0e14');b.sph(0,18,15.6,7,5,2,8,4,'#58e070');for(let i=0;i<5;i++)b.box(-10+i*5,10,15.5,2.6,4,1,'#dde4f0');rot(b,30,13);BUDDY.SCRAPER=b.done();BEYE.SCRAPER=[.66,.3,.18];
 BUDDY.LILBOTTIE=bottieMesh(1);BEYE.LILBOTTIE=[.62,.18,.06];BIGM.BOTTIEBOSS=bottieMesh(2.1);BEYE.BOTTIEBOSS=[.86,.2,.05];
 const boss=(id,top,top2,hat,extra)=>{const b=new MB();const h=person(b,{s:1.9,top,top2,pant:'#1c1c24',tie:'#c02030',skin:'#f0c8a0',hair:hat,extra});BUDDY[id]=b.done();setEye(id,h,36)};
 boss('FOREMAN','#f8a020','#f8d030','#f8d030',(b,s)=>{b.box(0,20.4*s,0,9.4*s,1.6*s,9.4*s,'#f8d030');b.box(0,9*s,2.5*s,7*s,2*s,.4*s,'#c8ccd4')});
 boss('SHIFTMGR','#3a6ea8','#5a8ec8','#3a2a20',(b,s)=>{b.box(3*s,11*s,2.6*s,2*s,1*s,.4*s,'#f0f0f0');b.box(6*s,8*s,3*s,4*s,5*s,1*s,'#d8c890')});
 boss('SUP404','#c02030','#e04050','#202024',(b,s)=>{b.box(0,24*s,0,10*s,6*s,1*s,'#101014');b.box(0,24*s,.6*s,8*s,4*s,.2*s,'#ff3030')});
 boss('COUNCIL','#2a2a38','#4a4a58','#c8c8c8',(b,s)=>{b.box(0,7*s,3*s,10*s,6*s,1*s,'#8a5a30','#c89058')});
 b=new MB();b.sph(0,14,0,14,14,12,10,7,'#c02070','#ff2e88');b.sph(0,26,0,9,6,9,8,5,'#ff8a20','#ffd400');BUDDY.GERALD=b.done();BEYE.GERALD=[.5,.3,.12];EMOJI.GERALD=['🫠','👁️'];
 /* ---------- ZEPHYR PEAK: the First Keeper, a statue that walked ---------- */
 b=new MB();b.box(0,4,0,40,8,40,'#6e7280','#9ca0aa');b.cyl(0,8,0,10,13,30,10,'#8c8a80','#b8b4a8');b.sph(0,46,0,8,9,8,9,6,'#a8a498','#c8c4b8');b.box(0,46,7,8,6,1,'#7a766c');
 b.box(-12,32,0,5,14,5,'#a8a498');b.xf(12,40,0,0,0,-.2).box(0,4,0,5,16,5,'#a8a498').rst();b.cyl(14,56,0,.8,.8,8,4,'#6a6050');b.sph(14,64,0,4,5,4,8,5,'#f8d030','#fff8c0');BIGM.FIRSTKEEPER=b.done();BEYE.FIRSTKEEPER=[.72,.14,.06];
 /* elite versions of buddies made big, and recoloured old ones */
 Object.assign(BSCALE,{VOLTHAREX:2.3,EMBERCAPX:2.1,AURICORNX:2,BLOOMBOARX:1.5});
 Object.assign(BTINT,{GRUBMOTHERO:[.7,1.2,.6],DROWNEDICE:[1.2,1.4,1.6],VOLTHAREX:[1.2,1.2,1.4],EMBERCAPX:[1.3,.8,.6]});
 BIGS.BLOOMBOARG=3.2;
 /* ---------- keepers that are not people ---------- */
 b=new MB();b.sph(0,5,0,7,5,7.6,9,6,'#3c8a30','#58c048');b.sph(0,7,5,6,4,3,8,5,'#f0f0c0');for(const x of[-1,1]){b.sph(x*3.6,11,3,2.6,2.6,2.6,7,5,'#58c048');b.sph(x*3.6,11.6,5,1.6,1.6,1,6,4,'#ffffff');b.sph(x*3.6,11.6,5.8,.8,.8,.4,4,3,'#101010');b.box(x*6,2,4,3,1.4,4,'#3c8a30');b.box(x*6,2,-4,4,2,5,'#3c8a30')}b.box(0,7.6,7.4,6,.6,.6,'#c04050');KMESH.RIBBERT=b.done();KSC.RIBBERT=1.1;
 b=new MB();b.sph(0,5,0,7,5,10,9,5,'#1e6c78','#2e8c98');b.xf(0,7,6,-.4,0,0).cyl(0,0,0,2.6,2,12,6,'#1e6c78','#2e8c98').rst();b.sph(0,19,11,3.4,3,4.4,7,5,'#2e8c98','#4ab0b8');for(const x of[-1,1]){b.sph(x*1.6,20.6,14.4,1.2,1.2,.6,5,3,'#ffffff');b.box(x*7,2,3,6,1,4,'#ffe070')}b.sph(0,25,11,1.6,1.6,1.6,6,4,'#ff2020');KMESH.BESSIELIVE=b.done();
 b=new MB();bird(b,{c:'#a8a8c0',c2:'#d8d8f0',beak:'#3a3a40',s:1.8,wing:9});b.sph(0,20,6,1,1,1,5,3,'#ffd400');KMESH.CROWK=b.done();
 /* ---------- people: the new keepers and the city scene ---------- */
 const H=(id,o)=>{CAST[id]=human(o)};
 H('HEROD',{top:'#35e0ff',top2:'#9ffcff',pant:'#1c2a40',head:b=>{b.sph(0,6.6,-.6,5.4,3.4,5.2,8,5,'#ff2e88','#ff70b0');b.box(0,5.8,-5,6,1,3,'#ff2e88');b.box(0,4.6,4.8,7,1.6,.8,'#101014');b.box(0,-2,5.4,3,4.6,.6,'#202024');b.box(0,-2,5.8,2.4,3.6,.2,'#9ffcff')}});
 H('KAEL',{top:'#4a4650',top2:'#7a3cc8',pant:'#2a2830',belt:'#7a3cc8',head:b=>{b.sph(0,6.6,-.6,5.4,3.4,5.2,8,5,'#2a2420','#4a3a30');b.box(0,0,-3.4,9,7,1,'#7a3cc8')}});
 H('DAVID',{dress:1,top:'#1f4a5a',top2:'#2f6a7a',pant:'#1f4a5a',head:b=>{b.sph(0,6.6,-.6,5.4,3.4,5.2,8,5,'#8a8a90','#c8c8d0');b.cyl(0,11.6,0,6,6,.4,14,'#9ffcff');b.cyl(0,12.4,0,4.4,4.4,.4,14,'#9ffcff');b.cyl(0,3,5.6,2.4,2.4,.4,10,'#f0f0e0')}});
 H('CARL',{top:'#6a5a3a',top2:'#8a7a5a',pant:'#3a3a30',head:b=>{b.cyl(0,8,0,5,0,9,8,'#a8acb8','#e8ecf6');b.box(0,4,5,2,1,.6,'#5a4030')}});
 H('GRINDSET',{top:'#111111',top2:'#2a2a2a',pant:'#111111',head:b=>{b.sph(0,6.8,-.6,5.3,2.6,5,8,5,'#1a1a1a');b.box(0,4.8,4.8,7.4,1.6,.8,'#050505');for(let i=0;i<7;i++)b.sph(-3+i,-1.6+Math.abs(i-3)*.4,4.6,.6,.6,.6,4,3,'#ffd400')}});
 H('TRENCH',{dress:1,top:'#5a4a32',top2:'#7a6a4a',pant:'#3a3020',head:b=>{b.cyl(0,8.4,0,7.4,7.4,.8,12,'#3a3020');b.cyl(0,9,0,4.4,4,4,10,'#4a3a28');b.box(0,4.8,4.8,7.4,1.6,.8,'#050505');b.box(0,1.6,4.6,6,3,1,'#7a6a4a')}});
 H('DEB',{top:'#c85a8a',top2:'#e080a8',pant:'#3a4a6a',head:b=>{b.sph(0,7,-1,5.4,3.6,5.2,8,5,'#d0b060','#e0c070');b.sph(0,9.6,-3,2.6,2.6,2.6,6,4,'#e0c070');b.cyl(0,11.2,0,3,0,4,6,'#c8ccd6','#e8ecf6')}});
 H('MARC',{top:'#6a2a3a',top2:'#8a3a4a',pant:'#2a2028',head:b=>{b.sph(0,6.6,-.6,5.4,3.4,5.2,8,5,'#1a1410','#3a2a20');b.box(5,-3,3,1,4,3,'#f0e8d0')}});
 H('BOBBY',{top:'#1c1c22',top2:'#303038',pant:'#1c1c22',head:b=>{b.sph(0,7,-.6,5.4,3,5.2,8,5,'#3a2a20');for(const x of[-1,1])b.sph(x*5.4,4.6,0,1.4,2.4,2.4,6,4,'#ff2e88');b.box(0,8.6,0,11,.8,1.4,'#ff2e88')}});
 H('BIGETH',{top:'#16161c',top2:'#28282e',pant:'#16161c',belt:'#3a3a40',head:b=>{b.sph(0,6.8,-.6,5.4,3,5.2,8,5,'#1a1410');b.box(0,1,4.2,7,4,2,'#2a2018');for(const x of[-1,1])b.sph(x*5.4,4.6,0,1.4,2.4,2.4,6,4,'#ff2e88');b.box(0,8.6,0,11,.8,1.4,'#ff2e88')}});
 H('BRAD',{top:'#1a2440',top2:'#2a3860',pant:'#1a2440',head:b=>{b.sph(0,7,-.4,5.5,3.4,5.3,8,5,'#a07830','#c89848');b.box(2,8.6,1,4,1.4,5,'#c89848');b.box(0,-3,5.2,1.2,4,.4,'#d8a030')}});
 H('TRISTON',{top:'#ffd400',top2:'#fff070',pant:'#1c1c24',head:b=>{b.sph(0,5,0,5,.6,5,8,3,'#e8c090');b.box(0,4.8,4.8,7.4,1.6,.8,'#050505');for(let i=0;i<9;i++)b.sph(-4+i,-1.4+Math.abs(i-4)*.5,4.6,.7,.7,.7,4,3,'#ffd400')}});
 H('SLOPEZ',{dress:1,top:'#c8a070',top2:'#e0c090',pant:'#4a3a28',head:b=>{b.cyl(0,8.6,0,7.4,7.4,.6,12,'#3a2e24');b.cyl(0,9,0,4.4,3.8,4,10,'#3a2e24');b.box(0,9.4,0,9,1,9,'#5a4a3a')}});
 H('NICKLAND',{top:'#2a2a30',top2:'#3a3a40',pant:'#202024',head:b=>{b.sph(0,6.8,-.6,5.4,3.2,5.2,8,5,'#a8a8a8','#d0d0d0');b.box(0,4.8,4.8,7.4,1.6,.8,'#050505')}});
 H('BYRON',{top:'#58a040',top2:'#88c868',pant:'#3a5a28',head:b=>{b.sph(0,6.6,-.6,5.4,3.4,5.2,8,5,'#6a4a20');for(let i=0;i<9;i++)b.box(-4+i,9.4,0,.4,2+(i%3),.4,'#58c048')}});
 H('CHROMEWELL',{top:'#e8e8f0',top2:'#ffffff',pant:'#3a3a48',head:b=>{b.sph(0,6.8,-.6,5.4,3,5.2,8,5,'#c8ccd4','#e4eaf2');b.box(-2,4.6,5,3,2.6,.6,'#40a0ff');b.box(2.4,4.6,4.8,2.4,2.4,.6,'#c8ccd4');b.box(4,-2,4.4,1.2,4,1.2,'#ff5070')}});
 H('KISS',{top:'#17141c',top2:'#2a2430',pant:'#17141c',skin:'#f4f0ea',head:b=>{b.sph(0,6.4,-.6,5.6,4,5.4,8,5,'#17141c');b.box(-2.6,7,4.6,1.6,1.6,.4,'#ffd400')}});
 H('DOMEGUARD',{top:'#5a6a3a',top2:'#7a8a5a',pant:'#4a5a34',belt:'#3a3020',head:b=>{b.sph(0,7.2,0,6.2,4,6,8,5,'#4a5a34','#5a6a3a');b.box(0,5.4,5,8,1,1.6,'#4a5a34')}});
 H('GASGUY',{top:'#d8b880',top2:'#f0d8a8',pant:'#4a4030',belt:'#2a2018',head:b=>{b.sph(0,6.6,-.2,5.5,3.6,5.4,8,5,'#c02020','#e04040');b.box(0,5.6,4.8,7.4,1,3.4,'#c02020');b.box(0,-2,5.2,3,2,.4,'#f0f0f0')}});
 H('OPIE',{top:'#d8c8d0',top2:'#e8d8e0',pant:'#a898a8',noeyes:1,head:b=>{b.box(0,4.6,4.7,6,3,.4,'#a898a8')}});
 H('BEAN',{top:'#f8d8e0',top2:'#ffffff',pant:'#f8d8e0',head:b=>{b.sph(0,8.6,0,1.4,1.4,1.4,5,3,'#a07040');b.cyl(0,2,5.4,2,2,.6,8,'#f8a8c8');b.sph(0,2,6,1,1,1,5,3,'#f8a8c8')}});KSC.BEAN=.5;
 KSC.RUBY=.62;
 H('KEEPERB',{top:'#c8bfe6',top2:'#e6e0f6',pant:'#a8a0c8',skin:'#e6e0f6',head:b=>{b.sph(0,6.6,-.6,5.4,3.4,5.2,8,5,'#b8b0d8','#d8d0f0')}});
 /* the city scene, from Knockout's colours */
 H('GVIR',{top:'#f4f4f4',top2:'#ffffff',pant:'#1c1c28',skin:'#e8b890',head:b=>{b.sph(0,6.8,-.6,5.4,3,5.2,8,5,'#2a2220','#3a3230');b.sph(0,8.6,-.8,3.8,1.4,3.8,7,4,'#f8f8f8','#c8ccd8');for(const x of[-1,1])b.box(x*1.9,4.5,4.9,2.4,2.2,.4,'#1c1c24')}});
 H('TRUMP',{top:'#1c2440',top2:'#2a3458',pant:'#1c2440',skin:'#f0a868',head:b=>{b.sph(0,7,-.4,5.8,3.6,5.6,8,5,'#d89820','#f0c040');b.xf(0,8.4,2.6,.5,0,0).box(0,0,0,9,1.6,5,'#f0c040').rst();b.box(0,-2.4,5.4,1.6,6,.4,'#d82020')}});
 H('FENTY',{top:'#24304c',top2:'#3a4a6a',pant:'#24304c',skin:'#e6b48e',head:b=>{b.sph(0,7.2,-.8,5.5,3,5.2,8,5,'#b0b0bc','#f0f0f4');b.box(2.8,4.6,0,5.4,9.8,9.8,'#6a7280','#aab2c0');b.box(2.4,4.6,4.9,1.6,1.6,.6,'#ff3030')}});
 /* ---------- grounds and props ---------- */
 const tex=(base,dots,seed)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,64,64);let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<260;i++){x.fillStyle=dots[i%dots.length];x.fillRect((rnd()*64)|0,(rnd()*64)|0,1+(rnd()*2|0),2+(rnd()*3|0))}return mkTex(c,false)};
 GROUND.block=tex('#3a3a40',['#2e2e34','#46464e','#34343a','#5a5048','#6a6a70'],21);
 GROUND.wastes=tex('#4a2a1a',['#3a1e12','#5a3420','#6a2a10','#f07830','#2a1a10'],23);
 GROUND.gloom=tex('#1e3a4a',['#162e3c','#284a5a','#1a3440','#60b8f8','#3a5a50'],27);
 GROUND.thornback=tex('#2a1e26',['#20161c','#3a2830','#4a3020','#b83848','#1a1218'],29);
 GROUND.tower=tex('#1a1e2a',['#14161f','#242a3a','#20242e','#40a0ff','#3a4050'],31);
 GROUND.peak=tex('#666a76',['#5a5e6a','#767a86','#545864','#868a96','#4a4e5a'],37);
 const M=f=>{const b=new MB();f(b);return b.done()};
 PROPS.block=[M(b=>{b.box(0,7,0,22,14,14,'#2a6a3a','#3a8a4a');b.box(0,14.6,0,23,1,15,'#1a4a2a')}),M(b=>{b.cyl(0,0,0,4,3.6,10,10,'#7a8494','#aab2c0');b.cyl(0,10,0,4.4,4.4,1,10,'#5c6478')}),M(b=>{for(let i=0;i<7;i++)b.box(-12+i*4,7,0,2.6,14,1,'#8a6a40','#a8885a');b.box(0,10,0,30,1.4,1,'#6a4a30')}),
  M(b=>{b.box(0,5,0,16,6,30,'#c02030','#e04050');b.box(0,10,-2,14,5,16,'#a8c8e0');for(const x of[-1,1])for(const z of[-1,1])b.xf(x*8,3,z*10,0,0,1.57).cyl(0,-1,0,3,3,2,8,'#18181c').rst()}),M(b=>{b.cyl(0,0,0,.8,.8,24,5,'#3a3a40');b.box(0,24,2,3,2,5,'#3a3a40');b.box(0,23,4,2,.8,2,'#fff0c0')}),M(b=>{for(let i=0;i<4;i++)b.sph(-4+i*3,2,(i%2)*3,3,2.4,3,6,4,'#1c1c22','#3a3a40')})];
 PROPS.wastes=[M(b=>{b.sph(0,4,0,8,6,7,7,4,'#3a1e12','#6a2a10');b.sph(3,8,0,2,2,2,5,3,'#f8a030','#ffe070')}),M(b=>{b.cyl(0,0,0,2,1,18,6,'#2a1a10','#4a2a1a');b.xf(0,12,0,0,0,.9).cyl(0,0,0,1,.4,9,5,'#2a1a10').rst();b.xf(0,15,0,0,0,-.8).cyl(0,0,0,1,.4,7,5,'#2a1a10').rst()}),
  M(b=>{for(let i=0;i<3;i++)b.cyl(-5+i*5,0,0,2,1.4,8+i*3,8,'#a8d8f8','#e0f4ff')}),M(b=>{b.cyl(0,0,0,6,6,1,10,'#f07830','#ffe070')}),M(b=>{b.sph(0,3,0,6,4,6,7,4,'#5a3420','#7a4a30')}),PROP[1]];
 PROPS.gloom=[M(b=>{b.cyl(0,0,0,4,0,16,4,'#78a8d8','#e0f4ff');b.cyl(5,0,2,3,0,10,4,'#a8d8f8','#ffffff')}),M(b=>{for(let i=0;i<6;i++)b.cyl(-4+i*1.6,0,(i%2)*2,.4,.3,10+(i%3)*3,4,'#3a6a40','#6a9a60')}),M(b=>{b.cyl(0,0,0,8,8,.6,12,'#2a6a50','#3a8a60');b.sph(2,1,1,1.6,1,1.6,5,3,'#f078c0')}),PROP[0],PROP[4],M(b=>{b.cyl(0,0,0,3,0,12,4,'#78a8d8','#e0f4ff')})];
 PROPS.thornback=[M(b=>{for(let i=0;i<4;i++)b.xf(0,2,0,0,i*1.57,.6).cyl(0,0,0,2,.4,16,6,'#4a3020','#6a4a30').rst()}),M(b=>{b.box(0,1,0,8,2,3,'#e8e0d0');b.sph(4,2,0,2,2,2,5,3,'#e8e0d0');b.sph(-4,2,0,2,2,2,5,3,'#e8e0d0')}),PROP[1],
  M(b=>{b.cyl(0,0,0,1.6,1.4,6,6,'#d8d0c8');b.sph(0,7,0,5,3,5,8,4,'#8a2838','#b83848')}),M(b=>{b.sph(0,6,0,9,7,8,8,5,'#3a2a30','#5a4048')}),PROP[0]];
 PROPS.tower=[M(b=>{b.box(0,12,0,10,24,8,'#1a1e2a','#2a3040');for(let i=0;i<6;i++)b.box(0,3+i*3.6,4.1,8,.6,.2,i%2?'#40a0ff':'#58e070')}),M(b=>{b.box(0,12,0,10,24,8,'#1a1e2a','#2a3040');for(let i=0;i<6;i++)b.box(0,3+i*3.6,4.1,8,.6,.2,'#ff3030')}),
  M(b=>{b.box(0,8,0,12,8,1,'#101014');b.box(0,8,.6,10,6,.2,'#40a0ff');b.box(0,2,0,1.4,4,1.4,'#3a3a40')}),M(b=>{for(let i=0;i<5;i++)b.xf(0,.6,0,0,i*.6,0).box(0,0,0,20,.8,.8,'#20242e').rst()}),M(b=>{b.box(0,3,0,14,6,10,'#5c6478','#8a94a8')}),M(b=>{b.box(0,12,0,10,24,8,'#1a1e2a','#2a3040')})];
 PROPS.peak=[M(b=>{b.sph(0,6,0,10,8,9,7,4,'#8a909c','#c8ccd4');b.sph(0,12,0,8,3,7,7,3,'#ffffff')}),M(b=>{b.cyl(0,0,0,7,0,22,6,'#6a7080','#a8acb6');b.cyl(0,13,0,3.4,0,9,6,'#ffffff')}),PROP[1],
  M(b=>{b.box(0,3,0,8,6,8,'#8c8a80');b.cyl(0,6,0,2.4,3,12,8,'#a8a498');b.sph(0,20,0,2.6,3,2.6,6,4,'#a8a498')}),M(b=>{b.sph(0,2,0,6,3,6,7,3,'#ffffff','#e8f0ff')}),PROP[4]];
 /* Trump's resort: gold, tall, a sign */
 b=new MB();b.box(0,3,0,40,6,30,'#c8a030','#f8d030');for(let i=0;i<4;i++)b.box(0,10+i*12,0,26-i*4,12,20-i*3,i%2?'#d8b040':'#f8d030','#fff0a0');for(let i=0;i<4;i++)for(let k=0;k<3;k++)b.box(-8+k*8,12+i*12,10.4-i*1.5,3,4,.4,'#40a0ff');
 b.box(0,62,0,16,6,1,'#101014');b.box(0,62,.6,14,4,.2,'#f8d030');b.cyl(-16,6,12,.4,.4,10,4,'#5a4020');b.sph(-16,17,12,4,2,4,6,3,'#3a9a40');b.cyl(16,6,12,.4,.4,10,4,'#5a4020');b.sph(16,17,12,4,2,4,6,3,'#3a9a40');MESH.resort=b.done();
}
const EMOC={};
function emoTex(s){if(EMOC[s])return EMOC[s];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='48px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(s,32,36);const t=mkTex(c,true);t.g=s;return EMOC[s]=t}
/* elites that are an old buddy, bigger: share the mesh and eyes */
function aliasRoster(){const A={VOLTHAREX:'VOLTHARE',EMBERCAPX:'EMBERCAP',AURICORNX:'AURICORN',BLOOMBOARX:'BLOOMBOAR',GRUBMOTHERO:'GRUBMOTHER',DROWNEDICE:'DROWNEDKING'};
 for(const k in A){BUDDY[k]=BUDDY[A[k]];if(BEYE[A[k]]){const e=BEYE[A[k]],s=(A[k]==='AURICORN'?20:EN[A[k]].sz)/EN[k].sz*(BSCALE[k]||1);BEYE[k]=[e[0]*s,e[1]*s,e[2]*s]}}
 if(BUDDY.BLOOMBOAR){BIGM.BLOOMBOARG=BUDDY.BLOOMBOAR;const e=BEYE.BLOOMBOAR;if(e){const s=EN.BLOOMBOAR.sz/64*3.2;BEYE.BLOOMBOARG=[e[0]*s,e[1]*s,e[2]*s]}}}
