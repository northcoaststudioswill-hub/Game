/* =====================================================================
   LIGHTSWARM 64 - models for the wider roster (places.js)
   Built the same way as models.js. Colours are taken from each
   character's home game where it has them (Sproutwild's species table,
   Clankawatch's drone palette, Grok Fable Astra's cast).
   ===================================================================== */
'use strict';
const KMESH={},GROUND={},PROPS={},EMOJI={};
function buildRoster(){let b;
 /* ---------- keepers on two legs ---------- */
 CAST.PIP=human({top:'#f07830',top2:'#f8a060',pant:'#3a5a90',head:b=>{b.sph(0,6.4,-.2,5.5,3.9,5.4,8,5,'#d8a010','#f0c020');b.box(0,5.5,4.7,7.2,1,3.2,'#d8a010','#f0c020')}});
 CAST.ELDER=human({dress:1,top:'#7a5a3a',top2:'#a07a50',pant:'#5a4028',sleeve:'#7a5a3a',skin:'#f0d0b0',head:b=>{b.sph(0,6.6,-.8,5.4,3.6,5.2,8,5,'#a8a8b0','#e0e0e8');b.box(0,1.4,3.6,6,6,2.6,'#b0b0b8','#e8e8f0');b.box(0,3.4,4.7,4,1,1,'#e8e8f0')}});
 CAST.POINTS=human({top:'#ff9a3a',top2:'#ffc070',pant:'#28324a',belt:'#181420',head:b=>{b.sph(0,6.9,-.3,5.4,3.4,5.3,8,5,'#2a1c14','#4a3020');b.box(0,1.6,5.2,1.4,1,2.4,'#ff9a3a');b.box(0,1.6,6.4,1.8,1.4,1,'#f8d030')}});
 /* ---------- keepers that are not people ---------- */
 /* the Sprout King: a big leaf sprout with a crown, the court around him */
 b=new MB();b.sph(0,6.4,0,6.6,6.4,6.6,9,6,'#3c9040','#c8e8a0');b.sph(-1.8,9.4,3.2,2.4,1.6,1.8,5,3,'#e8f8c8');
 b.box(-2.4,6.4,6,1.6,2.8,1,'#181020');b.box(2.4,6.4,6,1.6,2.8,1,'#181020');b.sph(-4,4.6,5,1.4,1,.6,5,3,'#f8a0c8');b.sph(4,4.6,5,1.4,1,.6,5,3,'#f8a0c8');
 b.sph(-6.8,6.6,0,2.6,3.4,1.4,5,3,'#286028','#58c048');b.sph(6.8,6.6,0,2.6,3.4,1.4,5,3,'#286028','#58c048');
 b.cyl(0,12.4,0,4.4,4.8,3.2,8,'#c89010','#f8d030');for(let i=0;i<5;i++){const a=i/5*6.2832;b.cyl(Math.cos(a)*4.2,15.6,Math.sin(a)*4.2,1.2,0,2.6,4,'#f8d030','#fff0a0')}b.sph(0,14,4.6,1.1,1.1,.6,5,3,'#e04060');
 b.cyl(0,15.4,0,.5,.4,3,4,'#2c6030');b.sph(1.6,18.4,0,2,.6,1.2,5,3,'#58c048');KMESH.KING=b.done();
 /* Grok: a moai head that hops */
 b=new MB();b.box(0,11,0,12,22,11,'#6a6258','#a09888');b.box(0,23,-.6,13,3,12,'#5a5248','#8a8274');b.box(0,13,6.4,4,9,3,'#7a7266','#b0a898');
 b.box(-3.4,17,5.6,3.4,1.6,1,'#2a2420');b.box(3.4,17,5.6,3.4,1.6,1,'#2a2420');b.box(0,7,5.8,6,1.4,1,'#3a342c');b.box(-6.4,13,0,1.4,8,3,'#5a5248');b.box(6.4,13,0,1.4,8,3,'#5a5248');KMESH.GROK=b.done();
 /* Fable: an open book that floats, purple covers, a wizard hat */
 b=new MB();b.xf(-5,12,0,0,0,.35).box(0,0,0,10,1,14,'#5a18c8','#7a2cff').box(0,.9,0,9.4,1,13.4,'#f0e8d0','#fff8e7').rst();
 b.xf(5,12,0,0,0,-.35).box(0,0,0,10,1,14,'#5a18c8','#7a2cff').box(0,.9,0,9.4,1,13.4,'#f0e8d0','#fff8e7').rst();
 b.sph(-3.6,15.4,3,2,2,1,6,4,'#ffffff');b.sph(3.6,15.4,3,2,2,1,6,4,'#ffffff');b.sph(-3.2,15.4,3.9,.9,.9,.5,5,3,'#181020');b.sph(3.9,15.2,3.9,.9,.9,.5,5,3,'#181020');
 b.cyl(0,16,-2,6,0,11,8,'#2a1068','#3b1a8a');b.cyl(0,16,-2,6.4,6.4,.8,8,'#ffd400');b.box(0,6,-6,1.6,8,.4,'#ff2e88');KMESH.FABLE=b.done();
 /* Astra: a gold star with googly eyes (her three hands are drawn moving round her) */
 b=new MB();for(let i=0;i<5;i++){const a=i/5*6.2832-1.5708,a2=a+.628;b.quad([0,12,2.4],[Math.cos(a2)*4.2,12-Math.sin(a2)*4.2,0],[Math.cos(a)*10,12-Math.sin(a)*10,0],[Math.cos(a)*10,12-Math.sin(a)*10,0],'#ffd400','#ffe860','#fff0a0');
  b.quad([0,12,2.4],[Math.cos(a)*10,12-Math.sin(a)*10,0],[Math.cos(a-.628)*4.2,12-Math.sin(a-.628)*4.2,0],[Math.cos(a-.628)*4.2,12-Math.sin(a-.628)*4.2,0],'#f0b800','#fff0a0','#ffd400');
  b.quad([0,12,-2.4],[Math.cos(a)*10,12-Math.sin(a)*10,0],[Math.cos(a2)*4.2,12-Math.sin(a2)*4.2,0],[Math.cos(a2)*4.2,12-Math.sin(a2)*4.2,0],'#c08a00');
  b.quad([0,12,-2.4],[Math.cos(a-.628)*4.2,12-Math.sin(a-.628)*4.2,0],[Math.cos(a)*10,12-Math.sin(a)*10,0],[Math.cos(a)*10,12-Math.sin(a)*10,0],'#c08a00')}
 b.sph(-2.4,13.4,2.6,1.8,1.8,.8,6,4,'#ffffff');b.sph(2.4,13.4,2.6,1.8,1.8,.8,6,4,'#ffffff');b.sph(-2,13,3.3,.8,.8,.4,5,3,'#181020');b.sph(2.8,13.8,3.3,.8,.8,.4,5,3,'#181020');KMESH.ASTRA=b.done();
 b=new MB();b.sph(0,0,0,1.8,1.4,1.2,6,4,'#f8dcb0','#fff0d8');for(let i=0;i<5;i++)b.box(-1.6+i*.8,1.6,0,.5,1.8,.5,'#f8dcb0');MESH.hand=b.done();

 /* ---------- Squire's Woods ---------- */
 const eye=(id,ey,ez,ex)=>{BEYE[id]=[ey,ez,ex||.12]};
 b=new MB();b.box(0,4,0,9,8,12,'#c89a30','#f0d020');b.box(0,6,6.6,6,5,3,'#d8aa40','#fff6d8');b.box(-1.6,12,5,1.4,6,1,'#fff6d8');b.box(1.6,12,5,1.4,6,1,'#fff6d8');b.sph(0,6,-6.6,2,2,2,5,3,'#fff6d8');BUDDY.VOLTHARE=b.done();eye('VOLTHARE',.42,.5);
 b=new MB();b.sph(0,7,0,9,7,8,8,5,'#7a5438','#9a6c48');b.sph(0,11,0,8,4,7,8,4,'#3c8a30','#58c048');for(let i=0;i<4;i++)b.sph(Math.cos(i*1.6)*6,6,Math.sin(i*1.6)*6,1.4,1.4,1.4,4,3,'#f8a030','#ffd060');BUDDY.MAGMOSS=b.done();eye('MAGMOSS',.36,.38);
 b=new MB();b.sph(0,6,0,5.4,5.6,5.4,8,6,'#2060b0','#48a0f0');b.sph(-3,12,0,3,1,1.6,5,3,'#3c8840','#58c048');b.sph(3,12,0,3,1,1.6,5,3,'#3c8840','#58c048');b.cyl(0,10.6,0,.4,.3,2,4,'#2c6030');BUDDY.TIDEBUD=b.done();eye('TIDEBUD',.36,.3);
 b=new MB();for(let i=0;i<4;i++)b.sph(0,4,4-i*3.4,4.4-i*.5,4-i*.5,3,7,4,'#8a60c8','#b890f0');BUDDY.GRUBLET=b.done();eye('GRUBLET',.32,.4);
 b=new MB();b.sph(0,6,0,6,5,8,8,5,'#6a4a20','#a87f3f');b.cyl(0,8,7,1.4,0,6,5,'#c8c0b0','#e8e0d0');for(const s of[-1,1])for(const z of[-4,0,4])b.box(s*6,2,z,4,1,1,'#3a2a14');BUDDY.ROOTBEETLE=b.done();eye('ROOTBEETLE',.36,.36);
 b=new MB();b.sph(0,9,0,3,5,3,7,5,'#4a3a76','#6a5a96');b.quad([0,10,0],[-12,16,-1],[-10,4,-1],[-10,4,-1],'#6a5a96');b.quad([0,10,0],[-10,4,-1],[-12,16,-1],[-12,16,-1],'#4a3a76');b.quad([0,10,0],[10,4,-1],[12,16,-1],[12,16,-1],'#6a5a96');b.quad([0,10,0],[12,16,-1],[10,4,-1],[10,4,-1],'#4a3a76');BUDDY.MOTHSHADE=b.done();eye('MOTHSHADE',.62,.16);
 b=new MB();for(let i=0;i<5;i++)b.sph(0,12-i*.6,14-i*8,12-i*1.3,11-i*1.2,7,8,5,'#7a52a8','#a87fd0');b.sph(0,20,16,3,3,3,5,3,'#c99df0');BUDDY.GRUBMOTHER=b.done();eye('GRUBMOTHER',.4,.48,.12);
 b=new MB();b.sph(0,14,0,13,13,11,10,6,'#3f8a9a','#5fb8c8');b.sph(0,28,0,8,7,8,8,5,'#3f8a9a','#5fb8c8');b.cyl(0,33,0,7,8,4,8,'#c8a020','#f8d030');for(let i=0;i<5;i++){const a=i/5*6.2832;b.cyl(Math.cos(a)*7,37,Math.sin(a)*7,1.4,0,3,4,'#f8d030')}
 b.box(-12,6,6,5,10,5,'#3f8a9a');b.box(12,6,6,5,10,5,'#3f8a9a');BUDDY.DROWNEDKING=b.done();eye('DROWNEDKING',.66,.2,.08);
 /* Stonesquire: a gatehouse that stood up. Stone, moss, a shield, yellow eyes in a slot */
 b=new MB();b.box(0,26,0,30,30,24,'#6e727e','#a8acb6');for(let i=0;i<4;i++)b.box(-11.2+i*7.5,43,0,5,5,24,'#8c909c','#b8bcc6');b.box(0,30,12.4,20,4,1,'#181420');
 b.box(-8,6,0,9,14,12,'#5c606c','#8c909c');b.box(8,6,0,9,14,12,'#5c606c','#8c909c');b.box(0,16,12.6,12,12,1,'#3a2c22');b.sph(0,38,0,14,3,12,8,3,'#3c8840','#58b848');
 b.box(-20,22,6,4,26,20,'#a08040','#c0a050');b.box(-22.2,22,6,.6,10,4,'#f8e060');MESH.squire=b.done();BEYE.STONESQUIRE=[.5,.22,.1];
 /* ---------- The Clanker Yard (Clankawatch palette) ---------- */
 const st='#5c6478',st2='#8a94a8',hi='#dde4f0',bl='#57b8ff';
 const rotors=(b,y,r)=>{for(const s of[-1,1])for(const t of[-1,1]){b.cyl(s*r,y,t*r,.5,.5,2,4,'#20242e');b.cyl(s*r,y+2,t*r,3.4,3.4,.3,8,'#c8d0e0')}};
 b=new MB();b.sph(0,9,0,4,3,4,7,4,st,st2);b.sph(0,9,3.4,1.6,1.6,.8,5,3,'#e4f6ff');rotors(b,9,4);BUDDY.BIT=b.done();eye('BIT',.64,.3);
 b=new MB();b.box(0,11,0,10,5,10,st,st2);b.sph(0,11,5,2.6,2.6,1,6,4,'#20242e');rotors(b,12,6.6);BUDDY.DRONE=b.done();eye('DRONE',.62,.34,.02);
 b=new MB();b.box(0,8,0,5,4,12,st,hi);b.cyl(0,8,-6,2,1.2,3,6,'#f08030','#ffd94d');b.quad([2,8,0],[9,8,-4],[2,8,-5],[2,8,-5],st2);b.quad([-2,8,0],[-2,8,-5],[-9,8,-4],[-9,8,-4],st2);BUDDY.DART=b.done();eye('DART',.52,.4,.06);
 b=new MB();b.box(0,9,0,10,9,8,'#7a8494','#aab2c0');b.box(0,11,4.2,7,2.6,.6,'#ff2020');b.box(-4,2.4,0,3,4,9,'#2a2e3a');b.box(4,2.4,0,3,4,9,'#2a2e3a');b.cyl(0,13.6,0,.4,.4,3,4,'#20242e');b.sph(0,17,0,1,1,1,5,3,'#ff2020');BUDDY.CLANKER=b.done();eye('CLANKER',.56,.24);
 b=new MB();b.box(0,9,0,16,9,13,'#8a6410','#e8c040');b.box(0,14,0,12,2,10,'#e8c040','#fff0a0');b.box(-7,3,0,4,5,14,'#20242e');b.box(7,3,0,4,5,14,'#20242e');BUDDY.PLATED=b.done();eye('PLATED',.5,.32);
 b=new MB();b.box(0,12,0,14,8,14,'#7a8494','#b0b8c8');b.box(0,16.4,0,10,1,10,hi);for(let i=0;i<3;i++)b.sph(-4+i*4,8,7,1.6,1.6,1,5,3,'#57b8ff');rotors(b,13,8.4);BUDDY.CARRIER=b.done();eye('CARRIER',.6,.34);
 b=new MB();b.box(0,8,0,11,8,10,'#b07c08','#f8d030');b.box(0,14,2,7,5,6,'#f8d030');b.box(0,6,7,12,2,6,'#5c6478');b.box(-5,2,0,3,4,11,'#20242e');b.box(5,2,0,3,4,11,'#20242e');BUDDY.LOADER=b.done();BEYE.LOADER=[.72,.26,.1];
 b=new MB();b.box(0,14,0,13,10,24,'#15151a','#3a3a44');b.box(0,19,15,10,9,9,'#15151a','#3a3a44');b.box(0,19,19.6,8,1.4,1,'#ff1010');for(const x of[-5,5])for(const z of[-8,8])b.box(x,4,z,3,9,3,'#2a2a30');BUDDY.DOGBOT=b.done();eye('DOGBOT',.5,.5,.08);
 b=new MB();b.box(0,14,0,22,16,40,'#8a6410','#f8d030');for(let i=0;i<4;i++)b.box(0,23,-14+i*8,18,2,2,'#e8c040');b.box(0,12,21,20,10,2,'#e8384f');for(let i=0;i<3;i++)b.box(-8+i*8,3,0,6,6,42,'#20242e');BUDDY.HARVESTER=b.done();eye('HARVESTER',.42,.48,.12);
 /* Bottie Prime: a giant Bottie head on jets, twin blue eyes, yellow hands */
 b=new MB();b.box(0,30,0,34,28,28,'#aab2c0','#e4eaf2');b.box(0,31,14.4,28,14,1,'#101420');b.cyl(0,44,0,1,1,8,5,'#20242e');b.sph(0,54,0,3,3,3,6,4,'#ff5040');
 b.box(-24,24,6,7,7,7,'#b07c08','#f8d030');b.box(24,24,6,7,7,7,'#b07c08','#f8d030');b.cyl(-9,8,0,4,6,8,6,'#5c6478');b.cyl(9,8,0,4,6,8,6,'#5c6478');MESH.prime=b.done();BEYE.BOTTIEPRIME=[.5,.24,.14];
 /* ---------- The Ohio Badlands: hallucinations are low-poly shapes with something on their head ---------- */
 const shape=(id,f,c1,c2,em,ey)=>{const b=new MB();f(b,c1,c2);b.sph(-2,ey,5.6,1.8,1.8,.8,5,3,'#ffffff');b.sph(2,ey,5.6,1.8,1.8,.8,5,3,'#ffffff');b.sph(-1.6,ey,6.3,.8,.8,.4,4,3,'#101010');b.sph(2.4,ey+.6,6.3,.8,.8,.4,4,3,'#101010');BUDDY[id]=b.done();BEYE[id]=[ey/18,.34,.12];EMOJI[id]=em};
 shape('SHARKINI',(b,c,d)=>{b.sph(0,8,0,7,7,7,5,3,c,d);b.cyl(0,14,-2,3,0,6,3,c,d)},'#3a6a90','#7ab0d8',['🦈','🥐'],9);
 shape('BEAVERINO',(b,c,d)=>{b.box(0,8,0,11,11,11,c,d)},'#7a4a28','#c08850',['🦫','☕'],9);
 shape('FROGACCINO',(b,c,d)=>{for(let i=0;i<8;i++){const a=i/8*6.2832;b.sph(Math.cos(a)*5,7,Math.sin(a)*5,2.6,2.6,2.6,5,3,c,d)}},'#3a8a30','#8ad860',['🐸','🍌'],8);
 shape('DUCKOPTERO',(b,c,d)=>{b.cyl(0,4,0,6,0,12,4,c,d)},'#c8a010','#ffe050',['🦆','🚁'],8);
 shape('CROCODILLO',(b,c,d)=>{b.cyl(0,2,0,7,0,14,6,c,d);b.box(0,5,7,6,3,7,c)},'#2a6a3a','#5aa060',['🐊','🍞'],8);
 shape('CRABBALONE',(b,c,d)=>{b.box(0,9,0,15,10,12,c,d);b.box(-10,7,4,4,4,4,c);b.box(10,7,4,4,4,4,c)},'#c03828','#f07050',['🦀','🍔'],10);
 b=new MB();b.box(0,18,0,26,26,26,'#7a8494','#aab2c0');b.box(0,22,13.4,20,6,1,'#ff2020');b.box(-10,3,0,6,6,28,'#2a2e3a');b.box(10,3,0,6,6,28,'#2a2e3a');b.cyl(0,31,0,.8,.8,6,4,'#20242e');b.sph(0,38,0,2,2,2,5,3,'#ff2020');BUDDY.CLANK3000=b.done();BEYE.CLANK3000=[.56,.34,.1];EMOJI.CLANK3000=['🤖'];
 b=new MB();const seg=(b,x,y,w,h)=>b.box(x,y,0,w,h,4,'#b02868','#ff2e88');seg(b,-8,36,10,2.4);seg(b,-13,30,2.4,10);seg(b,-13,18,2.4,10);seg(b,-8,12,10,2.4);seg(b,-3,18,2.4,10);seg(b,-8,24,10,2.4);seg(b,8,36,10,2.4);seg(b,13,30,2.4,10);seg(b,13,18,2.4,10);
 b.cyl(-8,0,0,3,3,10,6,'#20242e');b.cyl(8,0,0,3,3,10,6,'#20242e');BUDDY.ROT67=b.done();BEYE.ROT67=[.55,.1,.18];EMOJI.ROT67=['🗿'];
 /* the Algorithm: a rainbow pyramid with one big eye; rings and likes go round it */
 b=new MB();const cols=['#ff2e88','#ff8a20','#ffd400','#40d060','#40a0ff','#7a2cff'];for(let i=0;i<6;i++)b.cyl(0,i*6,0,26-i*4.2,26-(i+1)*4.2,6,4,cols[i]);b.sph(0,26,14,8,8,4,10,6,'#ffffff');b.sph(0,26,17.6,4,4,1,8,5,'#ff2e88');b.sph(0,26,18.8,1.8,1.8,.6,6,4,'#101010');MESH.algo=b.done();BEYE.ALGORITHM=[.4,.28,.01];
 /* ---------- grounds and props for each place ---------- */
 const tex=(base,dots,seed)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,64,64);let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<260;i++){x.fillStyle=dots[i%dots.length];x.fillRect((rnd()*64)|0,(rnd()*64)|0,1+(rnd()*2|0),2+(rnd()*3|0))}return mkTex(c,false)};
 GROUND.hollow=TEXGRASS;
 GROUND.woods=tex('#2e5230',['#22422a','#3a6236','#2a4a2c','#4a7240','#5a4a30'],11);
 GROUND.yard=tex('#5a5650',['#4a4642','#6a6660','#3e3a36','#7a7066','#8a5a30'],13);
 GROUND.badlands=tex('#6a4a6a',['#5a3a5a','#7a5a7a','#8a5a6a','#4a3a5a','#c87aa0'],17);
 PROPS.hollow=PROP;
 const tree=()=>{const b=new MB();b.cyl(0,0,0,3,2.4,16,7,'#4a3220','#6a4a30');b.sph(0,24,0,12,12,12,8,5,'#1c4a20','#3c7838');b.sph(5,18,3,8,7,8,7,4,'#24522a','#46884a');return b.done()};
 const tower=()=>{const b=new MB();b.box(0,10,0,14,20,14,'#6e727e','#a8acb6');for(let i=0;i<4;i++)b.box(-5+(i%2)*10,21.4,-5+((i/2)|0)*10,4,3,4,'#8c909c');return b.done()};
 PROPS.woods=[tree(),tree(),PROP[0],PROP[1],tower(),PROP[2]];
 const barrel=()=>{const b=new MB();b.cyl(0,0,0,4,4,10,8,'#8a3a20','#c85a30');b.cyl(0,3,0,4.2,4.2,1,8,'#3a3a40');b.cyl(0,7,0,4.2,4.2,1,8,'#3a3a40');return b.done()};
 const scrap=()=>{const b=new MB();b.box(0,3,0,14,6,10,'#5c6478','#8a94a8');b.xf(3,8,0,.3,.5,.2).box(0,0,0,8,4,6,'#7a8494','#aab2c0').rst();b.xf(-4,7,2,1.57,0,0).cyl(0,-1,0,3,3,2,8,'#20242e').rst();return b.done()};
 const tire=()=>{const b=new MB();for(let i=0;i<3;i++)b.xf(0,1.6+i*3.2,0,0,i,0).cyl(0,-1.4,0,6,6,2.8,10,'#18181c','#2a2a30').rst();return b.done()};
 const pole=()=>{const b=new MB();b.cyl(0,0,0,.8,.8,26,5,'#3a3a40');b.box(0,26,3,3,2,6,'#3a3a40');b.box(0,25,5,2.4,.8,2.4,'#fff0c0');return b.done()};
 PROPS.yard=[scrap(),barrel(),tire(),scrap(),pole(),barrel()];
 const moai=()=>{const b=new MB();b.box(0,8,0,8,16,7,'#6a6258','#a09888');b.box(0,16.6,0,9,2,8,'#5a5248');b.box(-2.2,12,3.6,2.2,1,1,'#2a2420');b.box(2.2,12,3.6,2.2,1,1,'#2a2420');return b.done()};
 const sign=(c)=>{const b=new MB();b.box(0,6,0,1.4,12,1.4,'#3a3a40');b.box(0,13,0,12,6,1,c,'#ffffff');return b.done()};
 const shard=()=>{const b=new MB();b.cyl(0,0,0,5,0,14,4,'#7a2cff','#ff2e88');b.cyl(4,0,3,3,0,8,4,'#40a0ff','#9ffcff');return b.done()};
 PROPS.badlands=[moai(),sign('#ff2e88'),shard(),PROP[4],sign('#ffd400'),shard()];
 /* emoji, drawn into little textures for the hallucinations to wear */
 for(const id in EMOJI)EMOJI[id]=EMOJI[id].map(e=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='48px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,32,36);return mkTex(c,true)})}
