/* =====================================================================
   THE SEEP: models. Chunky low-poly figures in the Rootdeep 64 manner:
   boxes, cones and squashed spheres with a dark-to-light vertex gradient,
   no textures, blob shadows. The people keep their colours from Sprouts,
   Knockout, See One Send One and Grok Fable Astra.
   ===================================================================== */
const MESH={},LOOK={};let TEXGLOW=null;
const K='#282038',SKIN='#f8dcb0',BOOT='#583828';
const TYPES={EMBER:['#f07830','#983818','#f8c070'],PEB:['#98a0b0','#4c5466','#dce2ea'],DEW:['#48a0f0','#2050a8','#b0e0f8'],ZIP:['#f0d020','#806008','#fff8a0'],LEAF:['#58c048','#286028','#b0f090'],LUCKY:['#f078c0','#902868','#ffc8e8'],SLOP:['#b048e0','#40f0a0','#f8e060']};
const TYPEN=['EMBER','PEB','DEW','ZIP','LEAF','LUCKY'];

/* a person: seven rigid pieces (Rootdeep 64's proportions) */
function human(o){const m={},sk=o.skin||SKIN,sl=o.sleeve||o.top,sl2=o.sleeve2||o.top2||o.top;let b;
 b=new MB();if(o.dress)b.cyl(0,-4.1,0,6,4.2,5.7,8,o.top,o.top2);else{b.box(0,1.2,0,8.2,2.6,5,o.pant);if(o.belt)b.box(0,2.2,0,8.6,1.1,5.4,o.belt)}m.pelvis=b.done();
 b=new MB();if(o.dress)b.cyl(0,-.7,0,4.3,3.8,5.7,8,o.top,o.top2);else b.box(0,2.5,0,8.4,5,5.2,o.top,o.top2);if(o.chest)o.chest(b);m.chest=b.done();
 b=new MB();b.box(0,-1.5,0,2.6,3.3,2.7,sl,sl2);m.uarm=b.done();
 b=new MB();b.box(0,-1.2,0,2.4,2.7,2.5,o.fore||sl,o.fore||sl2);b.sph(0,-2.9,0,1.6,1.6,1.6,6,4,o.hand||sk);m.farm=b.done();
 b=new MB();b.box(0,-1.5,0,3,3.3,3.3,o.pant,o.pant2||o.pant);m.thigh=b.done();
 b=new MB();b.box(0,-1.2,0,2.8,2.8,3.1,o.shin||o.pant);b.box(0,-2.5,.5,3.3,1.7,4.3,o.boot||BOOT);m.shin=b.done();
 b=new MB();b.sph(0,4.6,0,5,4.8,4.8,8,6,shade(sk,.86),sk);
 if(!o.noeyes){b.box(-1.9,4.5,4.5,1.2,1.8,.7,K);b.box(1.9,4.5,4.5,1.2,1.8,.7,K)}
 if(o.head)o.head(b);m.head=b.done();m.human=true;return m}
const cap=(c,c2,stem)=>b=>{b.sph(0,7,0,5.4,3.4,5.2,8,4,c,c2);b.box(0,6.2,4.6,6.4,.9,3.4,c);if(stem)b.sph(0,10.4,0,.9,.9,.9,5,3,c)};
const hair=(c,c2,long)=>b=>{b.sph(0,6.6,-.6,5.4,4,5.3,8,4,c,c2);if(long){b.box(0,3.6,-4.2,8.4,6.4,2.4,c,c2);b.box(-4.9,3.6,-.6,1.6,5.4,3.6,c,c2);b.box(4.9,3.6,-.6,1.6,5.4,3.6,c,c2)}};
const beard=c=>b=>{b.box(0,1.9,3.6,5.4,2.4,2.2,c);b.box(-3.6,3,2,1.6,3.4,3,c);b.box(3.6,3,2,1.6,3.4,3,c)};
const both=(...f)=>b=>f.forEach(g=>g(b));
/* every person in the game, by id */
const PEOPLE={
 will:{top:'#30a898',top2:'#78e0c8',pant:'#2a8a7c',belt:BOOT,head:cap('#9a5a2c','#c88848',1)},
 erin:{dress:1,top:'#9070d0',top2:'#c0a8f0',pant:SKIN,head:hair('#b84828','#e87848',1)},
 marcus:{top:'#e88020',top2:'#f8c060',sleeve:'#e8e0d0',pant:'#3a3a48',head:both(cap('#284878','#5080b8'),beard('#704828'))},
 derek:{top:'#7a2a20',top2:'#a84838',pant:'#3a3a48',head:both(cap('#1c4a98','#3c6ac0'),beard('#3a2a20'))},
 sav:{top:'#22344e',top2:'#3a5478',pant:'#2a2a38',skin:'#c89868',head:hair('#1c1410','#3a2a20')},
 ranger:{top:'#506838',top2:'#88a060',pant:BOOT,skin:'#e8c098',head:b=>{b.cyl(0,7.6,0,7.4,7.4,.8,10,'#c8a060','#e8c888');b.cyl(0,8.2,0,4.2,3.6,3.4,10,'#c8a060','#e8c888');b.cyl(0,8.3,0,4.3,4.3,1,10,'#c03030')}},
 mama:{top:'#7a2434',top2:'#a83c50',pant:'#34486c',skin:'#e8b890',head:b=>{hair('#2e1e1a','#4e342a',1)(b);b.sph(0,10.6,-1.4,2.4,2.2,2.4,6,4,'#2e1e1a','#4e342a')}},
 kp:{top:'#3a8a8a',top2:'#68c0b8',pant:'#4a4a5a',head:hair('#b0a898','#e0d8c8')},
 ruby:{top:'#f070a8',top2:'#f8a8c8',pant:'#5a78c0',head:b=>{hair('#5a3a22','#8a5a32')(b);b.box(-3.6,9.8,0,2,1.4,1.4,'#58c048');b.box(3.6,9.8,0,2,1.4,1.4,'#58c048')}},
 bibi:{top:'#24304c',top2:'#3a4a70',pant:'#1c2438',boot:'#101018',head:b=>{hair('#d8d8e0','#f8f8fc')(b);b.cyl(0,9.6,0,4,4.4,2.4,6,'#d8a020','#ffe060',1);b.box(0,-.2,3.2,1.4,3,.8,'#c02030')}},
 corbin:{top:'#d83c8c',top2:'#f078b0',pant:'#d83c8c',shin:'#c02030',boot:'#c02030',skin:'#b07850',head:hair('#1c1410','#2c2018'),chest:b=>b.box(0,2,-3,9,7,.8,'#c02030','#e04050')},
 gas:{top:'#34466e',top2:'#4c62a0',pant:'#eeeeea',boot:'#16161c',skin:'#e8c098',head:cap('#b89058','#d8b880')},
 kael:{top:'#4a4650',top2:'#8a8690',pant:'#3a3640',boot:'#2a2630',head:b=>{hair('#2a2420','#4a4038')(b);b.box(0,6.4,4.6,5,1,.8,'#c8a040')},chest:b=>{b.box(0,2,-3,8,8,.8,'#5a2c8a','#7a48b0');b.box(0,4.4,2.8,6,1.4,.6,'#d8b040')}},
 david:{dress:1,top:'#2a1a3a',top2:'#4a3060',pant:'#2a1a3a',head:b=>{hair('#e8e8f0','#ffffff',1)(b);b.cyl(0,8,0,8.4,8.4,.7,10,'#101018');b.cyl(0,8.6,0,4.2,3.8,3.4,8,'#101018','#2a2030');b.box(-1.9,4.5,4.6,1.3,1.2,.7,'#f0c95a');b.box(1.9,4.5,4.6,1.3,1.2,.7,'#f0c95a')},chest:b=>b.cyl(0,-.6,0,4.5,4.5,.8,8,'#f0c95a')},
 bottie:{skin:'#c8d0dc',top:'#aab2c0',top2:'#e4eaf2',pant:'#1c1c24',boot:'#0c0c12',noeyes:1,hand:'#3a4050',head:b=>{b.box(0,4.6,3.6,8.6,3,2.6,'#101420');b.box(-2,4.6,5,1.6,1,.5,'#40a0ff');b.box(2,4.6,5,1.6,1,.5,'#40a0ff');b.cyl(0,9.2,0,.4,.4,3,4,'#3a4050');b.sph(0,12.6,0,1,1,1,5,3,'#e03040')},chest:b=>{b.box(0,3.6,2.8,5.6,.9,.6,'#f0c030');b.box(0,2,3,1.8,1.8,.6,'#ffe060')}},
 sprite_npc:{top:'#35e0ff',top2:'#a0f4ff',pant:'#35e0ff',boot:'#b6ff00',skin:'#ffd9b0',noeyes:1,head:b=>{cap('#ff2e88','#ff78b0')(b);b.box(0,4.6,4.4,8,1.6,.9,'#101018')}},
 buyer:{top:'#6a6a7a',top2:'#9a9aaa',pant:'#3a3a48',head:hair('#5a4a3a','#7a6a5a')},
};
function person(id){if(!LOOK[id])LOOK[id]=human(PEOPLE[id]||PEOPLE.buyer);return LOOK[id]}

/* pose: an = {ph walk phase, walk 0..1, act 0..1 strike, cast 0..1, hurt 0..1, down 0..1, t} */
function drawHuman(P,an,o){
 const w=an.walk||0,sw=Math.sin(an.ph||0)*w,act=an.act||0,cs=an.cast||0,hurt=an.hurt||0,dn=an.down||0;
 const bob=Math.abs(Math.cos(an.ph||0))*w*.7+Math.sin((an.t||0)*2.2)*.18;
 if(dn>0){mT(0,dn*2.4,0);mRX(-dn*1.5)}
 mT(0,0,act*4-hurt*2);mRX(act*.28-hurt*.25);
 mPush();mT(0,6.3+bob,0);draw(P.pelvis,o);
 for(const s of[-1,1]){mPush();mT(s*2.2,0,0);mRX(-s*sw*.85);draw(P.thigh,o);mT(0,-3,0);mRX(Math.max(0,s*sw)*1.1+dn*.2);draw(P.shin,o);mPop()}
 mT(0,2.5,0);mRX(w*.08);draw(P.chest,o);
 for(const s of[-1,1]){mPush();mT(s*5.5,4.2,0);mRZ(s*(.12+cs*.5));
  mRX(s*sw*.9-(s>0?Math.sin(act*3.14)*2.3:0)-cs*2.5-dn*.6);draw(P.uarm,o);mT(0,-3,0);mRX(-.25-w*.3-cs*.2);draw(P.farm,o);mPop()}
 mT(0,5,0);mRX(-hurt*.35+cs*-.15);mRY(Math.sin((an.t||0)*.7)*.12*(1-w));draw(P.head,o);mPop()}

/* a dog: body mesh + one leg mesh drawn four times */
function mkDog(c,c2,dk,collar){const b=new MB();c2=c2||c;dk=dk||'#30201c';
 b.box(0,5.4,0,4.8,4.2,9.4,c,shade(c,1.08));b.box(0,3.5,0,3.6,1,7.4,c2);
 b.box(0,8.6,5.6,4.8,4.4,4.4,c,shade(c,1.08));b.box(0,7.6,8.2,2.6,2.2,2.2,c2);b.box(-2.1,7.6,6.6,.8,2.2,2.6,c2);b.box(2.1,7.6,6.6,.8,2.2,2.6,c2);
 b.box(0,8.3,9.4,1,.9,.6,dk);b.box(-1.3,9.4,7.9,.8,.9,.4,dk);b.box(1.3,9.4,7.9,.8,.9,.4,dk);
 b.cyl(-1.6,10.6,5.2,1,0,2.4,4,c,dk);b.cyl(1.6,10.6,5.2,1,0,2.4,4,c,dk);
 b.sph(0,8.6,-5,1.6,1.6,1.6,5,3,c,c2);b.sph(0,10,-4,1.3,1.3,1.3,5,3,c2);
 if(collar)b.box(0,7.2,3.4,5,1.2,1.2,collar);
 const body=b.done(),l=new MB();l.box(0,-1.7,0,1.4,3.4,1.4,c);l.box(0,-3.2,.2,1.5,.8,1.8,c2);return{dog:true,body,leg:l.done()}}
const DOGS={louie:['#e89040','#fff0d8','#30201c','#e03040'],scout:['#6a5a48','#d8c8b0','#30201c','#3a8a3a'],prince:['#2a2430','#3a3440'],biscuit:['#e8b860','#f8e0a0'],nova:['#7888a0','#a8b8c8'],cheech:['#8a5a3a','#b08058'],peanut:['#d89058','#f0c090'],diesel:['#585868','#787888']};
function dog(id){if(!LOOK[id])LOOK[id]=mkDog(...(DOGS[id]||DOGS.louie));return LOOK[id]}
function drawDog(P,an,o){const w=an.walk||0,sw=Math.sin((an.ph||0)*1.6)*w,act=an.act||0,dn=an.down||0;
 if(dn>0){mT(0,dn*2,0);mRZ(dn*1.5)}
 mT(0,Math.abs(sw)*.8+Math.sin(act*3.14)*5,act*5-(an.hurt||0)*2);mRX(-Math.sin(act*3.14)*.3);draw(P.body,o);
 for(const[x,z,s]of[[-1.6,3,1],[1.6,3,-1],[-1.6,-3,-1],[1.6,-3,1]]){mPush();mT(x,3.6,z);mRX(s*sw*.9);draw(P.leg,o);mPop()}}

/* ---------- everything else: one mesh each, facing +z, feet on the ground ---------- */
function buildMeshes(){let b;
 b=new MB();b.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],'#ffffff',0,0,0,[0,0,1,0,1,1,0,1]);MESH.quad=b.done();
 {const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);TEXGLOW=mkTex(c,true)}
 b=new MB();for(let i=0;i<16;i++){const a0=i/16*6.2832,a1=(i+1)/16*6.2832;b.p(0,0,0,0,1,0,[1,1,1]);b.p(Math.cos(a1),0,Math.sin(a1),0,1,0,[1,1,1]);b.p(Math.cos(a0),0,Math.sin(a0),0,1,0,[1,1,1])}MESH.disc=b.done();
 b=new MB();for(let i=0;i<28;i++){const a0=i/28*6.2832,a1=(i+1)/28*6.2832,q=.9;
  b.quad([Math.cos(a1)*q,0,Math.sin(a1)*q],[Math.cos(a1),0,Math.sin(a1)],[Math.cos(a0),0,Math.sin(a0)],[Math.cos(a0)*q,0,Math.sin(a0)*q],'#ffffff')}MESH.ring=b.done();
 /* cone wedge for aiming (unit radius, half-angle .5 rad) and a unit strip for lines */
 b=new MB();for(let i=0;i<8;i++){const a0=-.5+i/8,a1=-.5+(i+1)/8;b.p(0,0,0,0,1,0,[1,1,1]);b.p(Math.sin(a0),0,Math.cos(a0),0,1,0,[1,1,1]);b.p(Math.sin(a1),0,Math.cos(a1),0,1,0,[1,1,1])}MESH.cone=b.done();
 b=new MB();b.quad([-.5,0,0],[-.5,0,1],[.5,0,1],[.5,0,0],'#ffffff');MESH.strip=b.done();
 b=new MB();b.sph(0,0,0,1,1,1,8,6,'#cccccc','#ffffff');MESH.ball=b.done();
 b=new MB();b.box(0,.5,0,1,1,1,'#cccccc','#ffffff');MESH.cube=b.done();
 /* sprouts, one per type */
 for(const t in TYPES){const T=TYPES[t];b=new MB();
  if(t==='PEB')b.box(0,3.3,0,5.6,5.6,5.6,T[1],T[0]);else b.sph(0,3.3,0,3.3,3.3,3.3,7,5,T[1],T[0]);
  b.sph(-1,4.6,1.6,1,1,.8,5,3,T[2]);b.box(-1.1,3.4,3.1,.7,1.2,.5,K);b.box(1.1,3.4,3.1,.7,1.2,.5,K);
  b.cyl(0,6.3,0,.35,.3,2.2,4,'#286028','#58c048');b.sph(-1.3,8.6,0,1.5,.5,.9,5,3,'#58c048','#b0f090');b.sph(1.3,8.6,0,1.5,.5,.9,5,3,'#58c048','#b0f090');
  if(t==='EMBER')b.cyl(0,8.6,0,1,0,2.6,5,'#f07830','#f8e060');if(t==='SLOP'){b.sph(2.4,1,1,1.6,1,1.4,5,3,T[1]);b.box(.2,3.4,3.1,.7,1.2,.5,K)}
  MESH['sp'+t]=b.done()}
 /* --- slopverse things --- */
 b=new MB();b.cyl(0,0,0,1,.8,11,5,'#2a7030','#58c048');b.sph(-2.6,5,0,3,.7,1.4,5,3,'#286028','#58c048');b.sph(2.6,7,0,3,.7,1.4,5,3,'#286028','#58c048');
 for(let i=0;i<6;i++){const a=i/6*6.28;b.sph(Math.cos(a)*5,14+Math.sin(a)*5,-.6,2.6,2.6,1,5,3,'#e03078','#ff90c0')}
 b.sph(0,14,0,4.4,4.4,3.6,7,5,'#801838','#c02858');b.box(0,13,3.2,5.6,2.4,1.4,'#300818');
 for(let i=0;i<4;i++){b.cyl(-2.1+i*1.4,13.9,3.6,.5,0,1.2,3,'#ffffff');b.cyl(-2.1+i*1.4,12.1,3.6,0,.5,1.2,3,'#ffffff')}
 b.box(-1.8,16,3.4,1.2,1.4,.6,'#f8e060');b.box(1.8,16,3.4,1.2,1.4,.6,'#f8e060');MESH.bloom=b.done();
 b=new MB();b.sph(0,14,0,7,4.6,5,7,5,'#a8a0c0','#f8f4ff');b.sph(-5.4,12.6,1,4.4,3.4,4,6,4,'#9890b0','#e8e4f5');b.sph(5.4,13,-.6,4.6,3.6,4,6,4,'#9890b0','#e8e4f5');
 b.cyl(4,4,0,1.5,1.5,9,6,'#606878','#98a0b0');b.cyl(-4,7,0,1.2,1.2,6,6,'#606878','#98a0b0');b.xf(4,4,0,0,0,1.57).cyl(0,0,0,1.5,1.5,5,6,'#606878','#98a0b0');b.rst();
 b.box(-2.4,14.4,4.6,1.4,2,.6,K);b.box(2.4,14.4,4.6,1.4,2,.6,K);b.box(0,12.2,4.8,3,1,.6,'#b048e0');b.sph(-1,2,2,1,1.6,1,5,3,'#40f0a0');MESH.clog=b.done();
 b=new MB();b.box(0,11,0,9,9,3.4,shade(SKIN,.8),SKIN);for(let i=0;i<6;i++)b.box(-4.1+i*1.64,18.6+(i%3)*1.1,0,1.4,6.4+(i%3)*2,2.6,shade(SKIN,.9),SKIN);
 b.box(-2.4,3.4,0,2,6.8,2.4,shade(SKIN,.8),SKIN);b.box(2.4,3.4,0,2,6.8,2.4,shade(SKIN,.8),SKIN);b.sph(0,11.4,1.8,2.6,2.6,1,6,4,'#ffffff');b.box(0,11.4,2.8,1.4,1.4,.5,'#b048e0');MESH.hand=b.done();
 b=new MB();b.sph(0,9,0,7,7,7,5,3,'#f048c8','#40f8f8');b.box(-2.6,10.4,5.4,2,2.4,.8,'#101018');b.box(2.6,10.4,5.4,2,2.4,.8,'#101018');b.box(0,6.6,5.6,4.6,1.2,.8,'#101018');b.box(-2.6,11.2,5.9,.8,.8,.4,'#ffffff');b.box(2.6,11.2,5.9,.8,.8,.4,'#ffffff');
 b.box(-3,1.2,0,2,2.4,2.6,'#f8e060');b.box(3,1.2,0,2,2.4,2.6,'#f8e060');MESH.halluc=b.done();
 b=new MB();b.box(0,8,0,9,8,6,'#6a6e78','#9aa0ac');b.box(0,15,0,6.4,5,5.4,'#7a7e88','#b0b6c0');b.box(0,15.2,2.6,5.4,1.6,.8,'#e02030');
 b.box(-6,9,2,2.4,2.4,7,'#4a4e58','#6a6e78');b.box(6,9,2,2.4,2.4,7,'#4a4e58','#6a6e78');b.box(-2.4,2,0,3,4,4,'#4a4e58');b.box(2.4,2,0,3,4,4,'#4a4e58');b.cyl(0,17.5,0,.3,.3,3,4,'#3a3e48');MESH.clanker=b.done();
 b=new MB();b.box(0,11,0,13,9,3,'#e8ecf4','#ffffff');b.cyl(-3,3.4,0,.2,2.2,3.4,3,'#e8ecf4','#ffffff');for(let i=-1;i<2;i++)b.box(i*3.4,11,1.7,1.8,1.8,.6,'#3d7be0');
 b.box(-2,1.4,0,1.6,2.8,2,'#3d7be0');b.box(2,1.4,0,1.6,2.8,2,'#3d7be0');b.box(-3,14.6,1.7,1.4,.9,.5,K);b.box(3,14.6,1.7,1.4,.9,.5,K);MESH.reply=b.done();
 b=new MB();b.cyl(0,0,0,3.4,2,13,6,'#3c2414','#6a4428');b.cyl(0,10,0,2,10,7,7,'#286020','#70c048');b.cyl(0,16,0,9,3,7,7,'#40a038','#a0e060');
 for(let i=0;i<5;i++){const a=i/5*6.28;b.sph(Math.cos(a)*8.6,8.4,Math.sin(a)*8.6,1.6,3.4,1.6,5,3,'#70c048','#40f0a0')}
 b.box(-1.6,8,2.8,1.2,2,.6,'#f8e060');b.box(1.6,8,2.8,1.2,2,.6,'#f8e060');b.box(0,5,2.9,3,1,.6,'#1c1014');MESH.meltree=b.done();
 b=new MB();b.box(0,17,0,18,13,22,'#b89868','#e8d8b8');b.xf(0,23.5,0,0,0,.785).box(0,0,0,13,13,24,'#a03838','#e06060');b.rst();
 for(const[x,z]of[[-6,8],[6,8],[-6,-8],[6,-8]]){b.box(x,6,z,3.4,12,3.4,'#6a4428','#9a6a40');b.box(x,1,z+.6,4.2,2,5,'#1c1014')}
 b.xf(0,22,13,-.5,0,0).box(0,0,0,6,14,6,'#9a6a40','#c89868');b.rst();b.box(0,30,18,6,6,11,'#9a6a40','#c89868');b.box(0,28,23.6,5,3,2,'#1c1014');
 b.box(-3.2,31.6,19,.8,2,2,'#f8e060');b.box(3.2,31.6,19,.8,2,2,'#f8e060');b.cyl(-2,33,15,1,0,3,4,'#6a4428');b.cyl(2,33,15,1,0,3,4,'#6a4428');
 b.box(0,15,11.2,4,7,.6,'#583018');b.box(-5.6,18,11.2,3,3,.6,'#f8e060');b.box(5.6,18,11.2,3,3,.6,'#f8e060');b.sph(0,20,-12,2,7,2,5,4,'#3c2414','#6a4428');MESH.horsehouse=b.done();
 /* the unrendered: a bear made of missing-texture checker */
 b=new MB();const ck=(i)=>i%2?'#ff30e0':'#181018';let n=0;
 for(let x=-1;x<2;x++)for(let y=0;y<3;y++)for(let z=-1;z<1;z++)b.box(x*6,9+y*6,z*6+3,6,6,6,ck(n++),ck(n));
 for(let x=-1;x<1;x++)for(let y=0;y<2;y++)b.box(x*5+2.5,28+y*5,3,5,5,7,ck(n++));b.box(-5,39,3,3,3,3,ck(0));b.box(5,39,3,3,3,3,ck(1));
 b.box(-2.6,32,6.8,1.6,1.6,.6,'#ffffff');b.box(2.6,32,6.8,1.6,1.6,.6,'#ffffff');b.box(0,28.6,7,4,1.4,.8,'#ffffff');
 for(const s of[-1,1]){b.box(s*11,18,5,5,5,12,ck(n++));for(let i=-1;i<2;i++)b.cyl(s*11+i*1.6,16,11,.7,0,4,3,'#ffffff');b.box(s*5,3,0,6,6,7,ck(n++))}MESH.unrend=b.done();
 /* the algorithm: a pyramid with one eye */
 b=new MB();b.cyl(0,6,0,13,0,20,4,'#f048c8','#40f8f8');b.cyl(0,6,0,13,0,-4,4,'#f8e060','#f86030');b.sph(0,14,5.4,4.6,4.6,2,8,5,'#d8d8e8','#ffffff');b.sph(0,14,6.8,2.2,2.2,1,6,4,'#ff2e88');b.box(0,14,7.6,1.2,1.2,.5,'#101018');MESH.algo=b.done();
 b=new MB();b.cyl(0,0,0,2,2,9,6,'#606878','#98a0b0');b.cyl(0,9,0,5,5,1.4,8,'#c02030','#f05060');b.cyl(0,10.4,0,1.2,1.2,1.6,5,'#3a3e48');b.box(0,9.7,0,10,.8,1.2,'#801020');b.box(0,9.7,0,1.2,.8,10,'#801020');MESH.valve=b.done();
 b=new MB();b.box(0,3,0,3.6,3.4,3,'#8a92a0','#c8d0dc');b.box(0,6,0,3,2.6,2.8,'#a0a8b6','#e4eaf2');b.box(0,6.1,1.4,2.4,.8,.5,'#40a0ff');b.box(-1.1,.7,0,1,1.4,1.4,'#3a4050');b.box(1.1,.7,0,1,1.4,1.4,'#3a4050');b.cyl(0,7.2,0,.2,.2,1.6,3,'#3a4050');MESH.robot=b.done();
 /* --- friends who are not people --- */
 b=new MB();b.cyl(0,0,0,6.4,6.4,1.4,10,'#d8a020','#ffe060');b.box(0,9,0,9,15,8,'#777067','#9d968c');b.box(0,13,4.2,9.6,1.6,1.6,'#676057');b.box(0,9,4.6,2.4,6,2.4,'#8d867c');b.box(0,11.6,4.4,8.4,1.8,1,'#101018');b.box(0,4.4,4.2,4,1,.6,'#474037');
 b.box(-5,9,0,1.2,5,2.6,'#777067');b.box(5,9,0,1.2,5,2.6,'#777067');MESH.grok=b.done();
 b=new MB();b.xf(-3.6,12,0,0,0,.35).box(0,0,0,7,10,1.2,'#5a1cc0','#7a2cff');b.xf(-3.3,12.2,.5,0,0,.35).box(0,0,0,6.2,9,.8,'#f0e8d0','#fff8e7');
 b.xf(3.6,12,0,0,0,-.35).box(0,0,0,7,10,1.2,'#5a1cc0','#7a2cff');b.xf(3.3,12.2,.5,0,0,-.35).box(0,0,0,6.2,9,.8,'#f0e8d0','#fff8e7');b.rst();
 b.box(-3,13,1.4,1.2,1.6,.5,K);b.box(3,13,1.4,1.2,1.6,.5,K);b.cyl(0,17,0,5,5,.6,8,'#3b1a8a');b.cyl(0,17.4,0,3,0,6,8,'#3b1a8a','#6a3ad0');b.cyl(0,17.6,0,3.1,3.1,.9,8,'#f0c030');b.box(0,7,.6,1,5,.4,'#ff2e88');MESH.fable=b.done();
 b=new MB();b.sph(0,14,0,4,4,2.6,7,5,'#e0a800','#ffe860');for(let i=0;i<5;i++){const a=i/5*6.2832;b.xf(Math.sin(a)*3,14+Math.cos(a)*3,0,0,0,-a).cyl(0,0,0,2.6,0,6,4,'#e0a800','#fff0a0');}b.rst();
 b.box(-1.5,14.4,2.6,1,1.5,.5,K);b.box(1.5,14.4,2.6,1,1.5,.5,K);
 for(let h=0;h<3;h++){const a=h/3*6.28,x=Math.cos(a)*9,z=Math.sin(a)*9,y=12+h*2;b.box(x,y,z,2.6,2.6,1.2,'#f0e0c0','#fff8e7');for(let f=0;f<6+h;f++)b.box(x-1.6+f*.5,y+2,z,.4,1.6+(f%2)*.6,.6,'#fff8e7')}MESH.astra=b.done();
 b=new MB();b.sph(0,3,0,22,17,19,10,6,'#7a2030','#f07878');for(let i=0;i<9;i++){const a=i/9*6.28,q=i%3?12:6;b.cyl(Math.cos(a)*q,13+(i%3?0:4),Math.sin(a)*q,2.4,0,7,5,'#d8a020','#ffe060')}
 b.sph(0,6,18,7,6,5,7,5,'#903040','#f08888');b.box(-3,8,22.4,1.4,1.8,.8,K);b.box(3,8,22.4,1.4,1.8,.8,K);MESH.thornback=b.done();
 b=new MB();b.sph(0,5,0,6,5,6,7,5,'#3a8a3a','#8ae060');b.sph(-2.6,9.6,2.4,1.8,1.8,1.8,5,4,'#ffffff');b.sph(2.6,9.6,2.4,1.8,1.8,1.8,5,4,'#ffffff');b.box(-2.6,9.8,4,1,1,.5,K);b.box(2.6,9.8,4,1,1,.5,K);b.box(0,5.4,5.6,5,.8,.6,'#286028');MESH.ribbert=b.done();
}
/* how to draw any actor: model id -> mesh + default scale + hover */
const CREATURE={bloom:[1,0],clog:[1.1,3],hand:[1,0],halluc:[1,2],clanker:[1,0],reply:[1,0],meltree:[1.25,0],horsehouse:[1.15,0],unrend:[1,0],algo:[2.2,8],valve:[1.2,0],robot:[1,0],grok:[1,2],fable:[1,4],astra:[1,5],thornback:[1,0],ribbert:[1,0]};
function drawActor(u,o){const m=u.model,an=u.an;mPush();mT(u.x,u.y||0,u.z);mRY(u.face||0);mS(u.sc||1);
 if(PEOPLE[m]){drawHuman(person(m),an,o)}
 else if(DOGS[m]){drawDog(dog(m),an,o)}
 else{const C=CREATURE[m]||[1,0],t=an.t||0,act=an.act||0,hurt=an.hurt||0,dn=an.down||0;mS(C[0]);
  mT(0,C[1]+Math.sin(t*2.4+(u.seed||0))*(C[1]?1.2:.3)+Math.sin(act*3.14)*3,act*5-hurt*2);
  if(m==='algo'||m==='halluc')mRY(t*(m==='algo'?.5:1.4));
  mS(1+hurt*.15-dn*.2,1-hurt*.18-dn*.85,1+hurt*.15-dn*.2);mRX(-(an.cast||0)*.2);draw(MESH[m]||MESH.halluc,o)}
 mPop()}
function drawShadow(x,z,rad,a){mPush();mT(x,.35,z);mS(rad,1,rad*.92);drawT(MESH.disc,{c:BLACK,a:a||.34,unlit:true});mPop()}
function drawRing(x,z,rad,c,a,y){mPush();mT(x,y||.5,z);mS(rad,1,rad);drawT(MESH.ring,{c:hex(c),a:a===undefined?.9:a,unlit:true,nocull:true});mPop()}
function drawDisc(x,z,rad,c,a,y){mPush();mT(x,y||.42,z);mS(rad,1,rad);drawT(MESH.disc,{c:hex(c),a:a,unlit:true,nocull:true});mPop()}

/* ---------- places: one static mesh per area, built from these pieces ---------- */
function Build(){this.b=new MB();this.solids=[]}
Build.prototype.at=function(x,z,ry){this.b.xf(x,0,z,0,ry||0,0);return this.b};
Build.prototype.solid=function(x,z,w,d){this.solids.push({x,z,w,d})};
Build.prototype.round=function(x,z,r){this.solids.push({x,z,r})};
Build.prototype.ground=function(w,d,c1,c2,cell,checker){const b=this.b;b.rst();cell=cell||24;const nx=Math.ceil(w/cell),nz=Math.ceil(d/cell);
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x0=-w/2+i*cell,z0=-d/2+j*cell,k=checker?((i+j)%2?0:1):((Math.sin(i*12.9898+j*78.233)*43758.5453)%1+1)%1,c=mix3(c1,c2,k);
  b.quad([x0,0,z0+cell],[x0+cell,0,z0+cell],[x0+cell,0,z0],[x0,0,z0],c)}
 const e=shade(c1,.62),E=900;b.quad([-E,-.2,E],[E,-.2,E],[E,-.2,-E],[-E,-.2,-E],e)};
Build.prototype.patch=function(x,z,w,d,c,c2,y){this.b.rst();y=y||.12;c2=c2||c;this.b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,c,c2,c2)};
Build.prototype.tree=function(x,z,k,s){const b=this.at(x,z),G=[['#1c5038','#3c9858'],['#184838','#38907c'],['#285020','#58a040'],['#a050d0','#40f0a0']][k||0];s=s||1;
 b.cyl(0,0,0,2.2*s,1.6*s,9*s,5,'#3c2414','#6a4428');if(k===2)b.sph(0,17*s,0,8.5*s,8.5*s,8.5*s,6,4,G[0],G[1]);else{b.cyl(0,7*s,0,9*s,0,13*s,6,G[0],G[1]);b.cyl(0,14*s,0,6.5*s,0,11*s,6,G[0],G[1])}this.round(x,z,3.2*s)};
Build.prototype.house=function(x,z,w,d,h,wall,roof,o){o=o||{};const b=this.at(x,z);
 b.box(0,h/2,0,w,h,d,wall||'#b89868',shade(wall||'#b89868',1.25));
 const rw=w+6,rh=h*.55;b.quad([-rw/2,h,d/2+3],[rw/2,h,d/2+3],[rw/2,h+rh,0],[-rw/2,h+rh,0],roof||'#a03838',roof||'#a03838',shade(roof||'#a03838',1.35),shade(roof||'#a03838',1.35));
 b.quad([rw/2,h,-d/2-3],[-rw/2,h,-d/2-3],[-rw/2,h+rh,0],[rw/2,h+rh,0],shade(roof||'#a03838',.8));
 for(const s of[-1,1])b.quad([s*w/2,h,s*d/2],[s*w/2,h,-s*d/2],[s*w/2,h+rh*.94,0],[s*w/2,h+rh*.94,0],wall,wall,shade(wall,1.2),shade(wall,1.2));
 b.box(o.door===undefined?0:o.door,7.5,d/2+.3,7,15,.8,'#583018','#7a4828');b.box((o.door||0)+2.2,7.5,d/2+.8,.8,.8,.5,'#f8e060');
 for(const wx of o.win||[-w*.3,w*.3])b.box(wx,h*.58,d/2+.3,7,6,.8,o.lit?'#f8e060':'#88d0f8','#d8f0ff');
 if(o.chim)b.box(w*.3,h+rh*.9,-d*.15,5,10,5,'#806858','#a08878');
 if(o.sign){b.box(0,h+2.4,d/2+1,w*.7,6,1.2,o.sign,shade(o.sign,1.3))}
 this.solid(x,z,w+2,d+2)};
Build.prototype.fence=function(x0,z0,x1,z1,c){const n=Math.max(1,Math.round(Math.hypot(x1-x0,z1-z0)/12)),b=this.b;b.rst();c=c||'#c8b088';
 for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);b.box(x,3.5,z,1.6,7,1.6,shade(c,.8),c)}
 const horiz=Math.abs(x1-x0)>Math.abs(z1-z0),len=Math.hypot(x1-x0,z1-z0);b.box((x0+x1)/2,5,(z0+z1)/2,horiz?len:1,1.2,horiz?1:len,c);b.box((x0+x1)/2,2.6,(z0+z1)/2,horiz?len:1,1.2,horiz?1:len,c);
 this.solid((x0+x1)/2,(z0+z1)/2,horiz?len:2.4,horiz?2.4:len)};
Build.prototype.lantern=function(x,z){const b=this.at(x,z);b.cyl(0,0,0,13,11,4,8,'#70707c','#a0a0ac');b.cyl(0,4,0,8,7,3,8,'#80808c','#b0b0bc');b.cyl(0,7,0,1.6,1.6,20,6,'#4a3010','#6e4a20');
 b.box(0,27,0,11,1.6,11,'#4a3010','#6e4a20');for(const[sx,sz]of[[-4.6,-4.6],[4.6,-4.6],[-4.6,4.6],[4.6,4.6]])b.box(sx,33,sz,1.2,11,1.2,'#4a3010','#6e4a20');
 b.cyl(0,38.6,0,10,0,8,4,'#a03838','#e06060');this.round(x,z,12)};
Build.prototype.van=function(x,z,ry,c){const b=this.at(x,z,ry);c=c||'#c8ccd8';b.box(0,8.5,0,13,11,28,shade(c,.8),c);b.box(0,10.6,14.2,11,4,.8,'#405878','#88b0d8');b.box(0,5,14.4,12,2,.8,'#3a3e48');
 for(const[wx,wz]of[[-6.4,9],[6.4,9],[-6.4,-9],[6.4,-9]])b.xf(x,0,z,0,ry||0,0).cyl(wx,3,wz,3,3,0.01,6,'#181820'),b.box(wx,3,wz,1.6,6,6,'#181820');
 b.box(-6.7,9,2,.5,3,10,'#e88020');this.solid(x,z,ry?30:15,ry?15:30)};
Build.prototype.rock=function(x,z,s,c){const b=this.at(x,z,x*.3);s=s||1;b.sph(0,2*s,0,5*s,3.6*s,4.4*s,5,3,c||'#5a5a68',shade(c||'#8a8a98',1));this.round(x,z,4*s)};
Build.prototype.bed=function(x,z,w,d,cols){const b=this.at(x,z);b.box(0,1,0,w,2,d,'#5a3a22','#6e4a2a');b.box(0,2.1,0,w-2,.4,d-2,'#3a2414');
 cols=cols||['#f8e060','#f078c0','#ffffff','#e03040'];let i=0;for(let fx=-w/2+4;fx<w/2-2;fx+=6)for(let fz=-d/2+4;fz<d/2-2;fz+=6){b.cyl(fx,2,fz,.4,.4,3.4,3,'#286028','#58c048');b.sph(fx,6.2,fz,1.6,1.3,1.6,5,3,cols[i%cols.length],shade(cols[i++%cols.length],1.3))}this.solid(x,z,w,d)};
Build.prototype.pond=function(x,z,r,c){const b=this.b;b.rst();for(let i=0;i<14;i++){const a0=i/14*6.2832,a1=(i+1)/14*6.2832;b.quad([x,.2,z],[x+Math.cos(a1)*r,.2,z+Math.sin(a1)*r*.8],[x+Math.cos(a0)*r,.2,z+Math.sin(a0)*r*.8],[x,.2,z],c||'#3a80d0',c||'#88c8f8',c||'#88c8f8',c||'#3a80d0')}this.round(x,z,r*.72)};
Build.prototype.box=function(x,z,w,h,d,c,c2,nosolid){this.b.rst();this.b.box(x,h/2,z,w,h,d,c,c2);if(!nosolid)this.solid(x,z,w,d)};
Build.prototype.pillar=function(x,z,c,h){const b=this.at(x,z);b.cyl(0,0,0,5,3.4,h,6,c,shade(c,1.3));b.sph(0,h+2,0,6.4,4,6.4,6,4,'#e8e4f5','#ffffff');b.sph(4,h*.4,0,1.6,5,1.6,5,3,c);this.round(x,z,5)};
Build.prototype.portal=function(x,z,ry){const b=this.at(x,z,ry);for(let i=0;i<16;i++){const a=i/16*6.2832;b.box(Math.cos(a)*15,18+Math.sin(a)*15,0,5,5,3,i%2?'#a060ff':'#60f0ff')}};
Build.prototype.tub=function(x,z){const b=this.at(x,z);b.cyl(0,0,0,11,11,6,8,'#6a4428','#9a6a40');b.cyl(0,5.6,0,9.4,9.4,.8,8,'#58b8f0','#b0e8ff');this.round(x,z,11)};
Build.prototype.stage=function(x,z,w,d,c){const b=this.at(x,z);b.box(0,2,0,w,4,d,c||'#6a4428','#9a6a40');this.solid(x,z,w,d)};
Build.prototype.sign=function(x,z,c){const b=this.at(x,z);b.box(0,5,0,1.4,10,1.4,'#6a4428');b.box(0,10,.4,12,7,1,c||'#e8d8b8',shade(c||'#e8d8b8',1.2));this.round(x,z,2)};
Build.prototype.done=function(){this.b.rst();return this.b.done()};
