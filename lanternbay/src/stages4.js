/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — stages, part four
   Ten more places. Four take a name the sources already use (the Hour
   Garden, Lift Zero, Mount Dataset, the Lamp Market); the rest are built
   from a fighter's own tag (Ranger and Hank watch the roads, Brick's
   LAZY RIVER, Big Merv just wants to be warm, Todd guards the Dome,
   Pappy remembers three tents, Gary drives the van). Every layout and
   every sign in this file is ours unless the README says otherwise.
   ===================================================================== */
'use strict';
Object.assign(SLOOK,{
 hourgdn:{tex:'grass',fc:[.7,.96,.92],skirt:'#1c5a58',gnd:'#0c2a30',gy:30,L:[[.3,.85,.4],[.84,.96,1],[.38,.48,.56]],fog:['#183848',260,860]},
 liftzero:{tex:'metal',fc:[.9,.7,.56],skirt:'#2a2220',gnd:'#100806',gy:12,wall:['#4a3c34','#8a7460',10,2],L:[[.25,.9,.35],[1,.7,.46],[.4,.3,.28]],fog:['#140a06',160,520]},
 dataset:{tex:'slop',fc:[.9,.86,.98],skirt:'#5848a0',gnd:'#382c70',gy:70,L:[[.45,.8,.3],[.96,.9,1],[.5,.46,.6]],fog:['#c8a8f0',300,1000]},
 roads:{tex:'road',fc:[1,.94,.84],skirt:'#6a5030',gnd:'#7a9a50',gy:4,wall:['#7a5a38','#a87848',7,1.4],L:[[.5,.8,.3],[1,.9,.74],[.52,.5,.46]],fog:['#f0d0a0',300,980]},
 river:{tex:'tile',fc:[.95,1,1],skirt:'#3898c8',gnd:'#2a88c0',gy:3,L:[[.4,.85,.35],[1,.96,.86],[.56,.6,.62]],fog:['#b8e8ff',300,960],water:'#38b0e8'},
 icelake:{tex:'ice',fc:[.9,.96,1],skirt:'#6890b0',gnd:'#9ab8d0',gy:3,L:[[.3,.85,.4],[.86,.92,1],[.6,.66,.76]],fog:['#c8d8ec',260,820]},
 domewall:{tex:'asphalt',fc:[.92,.9,1],skirt:'#585068',gnd:'#4a5058',gy:4,wall:['#a8c8f0','#d8f0ff',26,2],L:[[.4,.85,.35],[.92,.88,1],[.5,.5,.6]],fog:['#c8b8f0',300,940]},
 tents:{tex:'sand',fc:[1,.9,.72],skirt:'#8a6a40',gnd:'#b08850',gy:3,L:[[.6,.7,.3],[1,.86,.62],[.56,.48,.4]],fog:['#e8c890',260,900]},
 van:{tex:'metal',fc:[.94,.96,1],skirt:'#e8e8f0',gnd:'#5a8a40',gy:24,L:[[.4,.85,.35],[1,.94,.84],[.52,.52,.56]],fog:['#a8d0f0',320,1100]},
 lampmkt:{tex:'stone',fc:[.86,.76,.7],skirt:'#3a2c24',gnd:'#1c1410',gy:4,wall:['#4a3a30','#6a5444',9,4],L:[[.2,.9,.4],[1,.78,.52],[.42,.34,.34]],fog:['#160c0a',220,700]}});

const LANTC=['#ff5040','#f8d030','#40e0a0','#40a0ff','#c070ff','#ff80c0'];
Object.assign(DECO,{
 /* THE HOUR GARDEN (Grok Fable Astra names it; the Oracle's hourglass is its glass). A round lawn on a column of rock: a clock ring round the edge, hourglasses the size of houses, hedges cut into numbers. */
 hourgdn(b,s,gy,far,tree){
  for(let i=0;i<12;i++){const a=i/12*6.2832,x=Math.sin(a)*(s.r+5),z=-Math.cos(a)*(s.r+5);b.cyl(x,-1,z,2.4,2,1.6,6,'#f0e8d0','#fffaf0')}
  for(const[x,z]of[[-s.r-34,20],[s.r+34,-20]])b.cyl(x,-10,z,6,9,12,8,'#285a5a','#3a7a78');
  b.cyl(0,-gy,0,s.r*.72,s.r*.96,gy-1,20,'#285a5a','#3a7a78');
  /* the big glasses round the rim, out of reach */
  for(let i=0;i<5;i++){const a=i/5*6.2832+.3,x=Math.sin(a)*(s.r+46),z=-Math.cos(a)*(s.r+46),h=46+i%2*14;
   b.cyl(x,-gy,z,9,9,gy+2,8,'#1c5a58','#2a8a84');b.cyl(x,2,z,13,13,3,10,'#2a8a84','#48c8b8');b.cyl(x,2+h,z,13,13,3,10,'#2a8a84','#48c8b8');
   b.cyl(x,5,z,11,1.6,h/2-1,10,'#a8e0f0');b.cyl(x,4+h/2,z,1.6,11,h/2-1,10,'#a8e0f0');b.cyl(x,5,z,9,4,h*.18,10,'#e8c060','#f8d880');
   for(const k of[0,2.094,4.189])b.box(x+Math.sin(k)*12,2+h/2,z+Math.cos(k)*12,1.4,h,1.4,'#2a8a84')}
  /* hedges and flowers below, the column, the far mountains */
  far(18,150,240,(x,z,r)=>{b.cyl(x,-gy,z,14+r()*10,10,gy+10+r()*20,8,'#1c4a40','#2c6a58')});
  far(22,300,420,(x,z,r)=>b.cyl(x,-gy,z,40+r()*30,0,140+r()*120,6,'#1c3a48','#3a6a80'));
  for(let i=0;i<30;i++){const a=i*2.4,r=s.r+14+(i*7)%30;b.sph(Math.cos(a)*r,-gy+gy*.2+(i%5)*6,Math.sin(a)*r,3,3,3,5,3,['#a8e0f0','#f8d880','#48c8b8','#f4f0e0'][i%4])}},

 /* LIFT ZERO (Sootborn names it). The cage between the tiers. Grating on every side, so nobody falls out; the shaft goes by. */
 liftzero(b,s,gy,far){
  for(const sx of[-1,1])for(const sz of[-1,1]){b.box(sx*(s.hx+2),9,sz*(s.hz+2),4,30,4,'#2a2220','#4a3a30')}
  b.box(0,26,0,s.hx*2+8,2,4,'#2a2220');b.box(0,26,0,4,2,s.hz*2+8,'#2a2220');b.cyl(0,27,0,3,3,4,8,'#3a302c');b.cyl(0,31,0,.7,.7,400,5,'#585048');b.cyl(4,31,0,.7,.7,400,5,'#585048');
  /* the shaft itself */
  const W=s.hx+30;for(const sx of[-1,1]){b.box(sx*W,0,0,4,800,W*2,'#1c1412','#2a2018');b.box(0,0,sx*W,W*2,800,4,'#1c1412','#2a2018')}
  for(let i=0;i<4;i++)b.box((i%2?1:-1)*(W-6),0,(i<2?1:-1)*(W-6),6,800,6,'#3a2a20');
  /* the control box and the light */
  b.box(-s.hx+6,6,-s.hz-5,10,10,4,'#584838','#786048');b.box(-s.hx+3,7,-s.hz-2.8,2,2,.6,'#e83020');b.box(-s.hx+8,7,-s.hz-2.8,2,2,.6,'#30c040')},

 /* MOUNT DATASET (the Slop Verse's mountain, from Grok Fable Astra). The flat top of everything anybody ever posted. */
 dataset(b,s,gy,far){
  /* the mountain under you, in strata of old posts */
  for(let k=0;k<6;k++){const r0=s.r+k*26,h=gy/6;b.cyl(0,-(k+1)*h,0,r0+22,r0,h+.1,14,['#f0dca8','#a888e0','#19e3ff','#ff2e88','#b6ff00','#c8a8ff'][k],shade(['#f0dca8','#a888e0','#19e3ff','#ff2e88','#b6ff00','#c8a8ff'][k],1.2))}
  /* junk on the slopes: screens, cards, a duck */
  for(let i=0;i<40;i++){const a=i*2.3,r=s.r+10+(i*13)%120,y=-((r-s.r)/130)*gy+2;b.box(Math.cos(a)*r,y,Math.sin(a)*r,4+(i%4)*3,3+(i%3)*3,1.2,['#101018','#f4f4f4','#ff2e88','#19e3ff','#f8d030'][i%5],'#ffffff')}
  for(let i=0;i<6;i++){const a=i*1.05+.4,r=s.r+30+i*12;b.sph(Math.cos(a)*r,-gy*(i*12+30)/130+4,Math.sin(a)*r,4,3.4,5,6,4,'#f8d030');b.sph(Math.cos(a)*r,-gy*(i*12+30)/130+8,Math.sin(a)*r+3,2.4,2.4,2.4,6,4,'#f8d030');b.box(Math.cos(a)*r,-gy*(i*12+30)/130+8,Math.sin(a)*r+5.4,1.6,.8,1.8,'#f88020')}
  /* the summit flag, other peaks of the Verse */
  b.cyl(-s.r-8,0,-10,.6,.6,40,4,'#c8c8d0');
  far(14,330,460,(x,z,r)=>b.cyl(x,-gy-40,z,50+r()*40,0,180+r()*160,5,['#a888e0','#f0a8d0','#88c8f0'][(r()*3)|0],'#ffffff'))},

 /* THE CROSSROADS. Ranger and Hank both watch the roads. This is where four of them meet: fences at the front and back, the roads go off the sides. */
 roads(b,s,gy,far,tree){
  for(let x=-s.hx;x<=s.hx;x+=12)for(const z of[-s.hz-.7,s.hz+.7])b.box(x,3.5,z,1.2,7,1.2,'#7a5a38');
  /* the roads going on: east and west on the floor's line, north and south beyond the fences */
  b.box(0,-gy+.2,0,900,.4,30,'#a89878');b.box(0,-gy+.2,0,30,.4,900,'#a89878');
  for(let i=-14;i<=14;i++)if(Math.abs(i)>2){b.box(i*30,-gy+.45,0,12,.2,1.2,'#f4f0e0');b.box(0,-gy+.45,i*30,1.2,.2,12,'#f4f0e0')}
  /* the signpost and the waystones */
  b.cyl(-s.hx-14,-gy,-s.hz-14,1,1,30,6,'#7a5a38');for(const[k,y,c]of[[0,26,'#f4e8c0'],[1.2,21,'#e8d8a8'],[2.4,16,'#f4e8c0']])b.xf(-s.hx-14,y-gy,-s.hz-14,0,k,0).box(6,0,0,14,3.4,1,c,'#ffffff').rst();
  for(const p of[[1,1],[1,-1],[-1,1]])b.box(p[0]*(s.hx+18),-gy+5,p[1]*(s.hz+18),5,10,3,'#989098','#b8b0b8');
  /* Hank's boulders, which he has opinions about */
  for(const p of[[110,-90,16],[150,-60,10],[-120,96,13],[180,140,22],[-200,-160,26]])b.sph(p[0],-gy+p[2]*.6,p[1],p[2],p[2]*.8,p[2]*.9,7,5,'#787070','#a8a0a0');
  far(24,160,280,(x,z,r)=>{if(Math.abs(x)>30&&Math.abs(z)>30)tree(x,z,50+r()*40,'#4a8838','#88c060')});
  far(10,380,460,(x,z,r)=>b.cyl(x,-gy,z,60+r()*40,0,100+r()*80,6,'#8a9a70','#b8c098'))},

 /* THE LAZY RIVER (Brick's super is called that). An island in the middle of it: the tiles are the floor, the river goes round. */
 river(b,s,gy,far){
  /* the outer deck beyond the water, loungers, umbrellas, the slide */
  const R=s.hx+46;b.box(0,-gy+1,-s.hz-60,R*2+60,2,40,'#e8f0f4','#f8ffff');b.box(0,-gy+1,s.hz+60,R*2+60,2,40,'#e8f0f4','#f8ffff');b.box(-R-14,-gy+1,0,30,2,s.hz*2+80,'#e8f0f4','#f8ffff');b.box(R+14,-gy+1,0,30,2,s.hz*2+80,'#e8f0f4','#f8ffff');
  for(let i=0;i<6;i++){const x=-75+i*30,z=-s.hz-58;b.box(x,-gy+3,z,8,1.2,18,['#ff7a30','#40b0e0','#f8d030'][i%3]);if(i%2===0){b.cyl(x+12,-gy+2,z,.5,.5,22,4,'#f4f4f4');b.cyl(x+12,-gy+22,z,14,0,5,8,['#ff5040','#40a0ff','#f8d030'][(i/2)%3],'#ffffff')}}
  /* the slide: a tower and a tube coming round */
  b.box(R+10,-gy+30,-60,16,60,16,'#f8d030','#ffe070');for(let i=0;i<14;i++){const a=i*.42,y=60-i*4.2;b.sph(R+10+Math.cos(a)*22,-gy+y,-60+Math.sin(a)*22,6,5,6,6,4,'#ff5040')}
  /* the lifeguard chair (nobody in it) and the island's own edge */
  b.box(-s.hx-26,-gy+8,s.hz+30,2,16,2,'#f4f4f4');b.box(-s.hx-18,-gy+8,s.hz+30,2,16,2,'#f4f4f4');b.box(-s.hx-22,-gy+16,s.hz+30,10,1.4,8,'#e83030','#ff5050');b.box(-s.hx-22,-gy+20,s.hz+33,10,7,1,'#e83030');
  for(let i=0;i<10;i++){const a=i*.63;b.sph(Math.cos(a)*230,-gy+20,Math.sin(a)*230-40,30,24,30,7,5,'#58a848','#88c868')}
  far(10,300,380,(x,z)=>{b.cyl(x,-gy,z,2,1.6,60,5,'#8a6038');b.sph(x,-gy+62,z,16,5,16,7,3,'#48a040')})},

 /* THE LAKE, FROZEN. Big Merv just wants to be warm. He is out here anyway, at his hole. */
 icelake(b,s,gy,far,tree){
  b.cyl(0,-gy-.2,0,640,640,.4,24,'#88a8c4','#a8c4dc');for(let i=0;i<18;i++){const a=i*2.3,r=s.r+30+(i*41)%220;b.cyl(Math.cos(a)*r,-gy,Math.sin(a)*r,8+(i%4)*5,10+(i%4)*5,.6,9,'#e8f0f8','#ffffff')}
  /* huts, holes, a sled, a truck that should not be out here */
  for(const[x,z,c]of[[-s.r-40,-30,'#c83030'],[s.r+36,-48,'#4868d8'],[-30,-s.r-44,'#f8a020'],[60,s.r+40,'#58a048']]){b.box(x,-gy+7,z,16,14,14,c,'#f4f4f4');b.cyl(x,-gy+14,z,12,0,7,4,'#5a3a26','#f4f4f4');b.box(x+8.2,-gy+5,z,.4,9,5,'#181018');b.cyl(x+4,-gy+18,z+3,.8,.8,6,5,'#585058')}
  for(let i=0;i<8;i++){const a=i*.8+.2,r=s.r+20+(i*17)%60;b.cyl(Math.cos(a)*r,-gy,Math.sin(a)*r,3.4,3.4,.5,8,'#183858','#285878')}
  b.box(s.r+70,-gy+6,40,30,12,16,'#384858','#586878');b.box(s.r+80,-gy+14,40,12,8,14,'#384858');for(const z of[32,48])for(const x of[-8,10])b.cyl(s.r+70+x,-gy+3,40+(z-40)*1.05,3,3,2,8,'#181818');
  b.box(-s.r-30,-gy+1.2,40,14,1,5,'#a83020');for(const z of[-2,2])b.box(-s.r-30,-gy+.4,40+z,16,.6,.6,'#c8c8d0');
  /* the shore, snowy pines */
  far(30,280,420,(x,z,r)=>{const h=50+r()*50;b.cyl(x,-gy,z,3,3,h*.3,5,'#5a3a26');for(let k=0;k<3;k++)b.cyl(x,-gy+h*(.25+k*.22),z,h*(.28-k*.07),0,h*.36,7,'#2c5848','#f4f8ff')});
  far(10,520,600,(x,z,r)=>b.cyl(x,-gy,z,80+r()*40,0,140+r()*90,6,'#98a8c0','#f4f8ff'))},

 /* THE DOME WALL. Officer Todd's post, at the edge of town, where the Dome comes down. The back is the Dome; the front is the ditch. */
 domewall(b,s,gy,far){
  /* the Dome: a curve of glass panes going up and back */
  for(let k=0;k<8;k++){const a=k*.2,y=Math.sin(a)*260,z=-s.hz-2-(1-Math.cos(a))*260;for(let i=-6;i<=6;i++)b.box(i*36,y+13,z,35,26,1.4,'#a8c8f0','#d8f0ff')}
  for(let i=-6;i<=6;i++)for(let k=0;k<8;k++){const a=k*.2;b.box(i*36+18,Math.sin(a)*260+13,-s.hz-2-(1-Math.cos(a))*260,1.4,27,2.6,'#c8d0e0')}
  /* Todd's booth and the barrier arm */
  b.box(s.hx+20,-gy+12,-10,18,24,16,'#f4f4f4','#ffffff');b.box(s.hx+20,-gy+25,-10,22,2,20,'#3a4468');b.box(s.hx+10.8,-gy+15,-10,.5,8,10,'#88c8f0');
  b.box(s.hx+8,-gy+5,8,3,10,3,'#e8e8e8');b.box(s.hx+8,-gy+9,30,1.4,1.4,44,'#e83030','#ffffff');
  /* the ditch in front, and the road going out of town under the glass */
  b.box(0,-gy-6,s.hz+30,s.hx*2+120,2,40,'#384028','#4a5a30');
  b.box(s.hx+60,-gy+.2,-150,40,.4,320,'#585868');for(let i=0;i<8;i++)b.box(s.hx+60,-gy+.45,-290+i*40,1.2,.2,16,'#f8d030');
  /* the town behind Todd's back */
  for(let i=0;i<16;i++){const x=-280+i*36,z=s.hz+90+(i*29)%60,h=16+(i*13)%30;b.box(x,-gy+h/2,z,26,h,22,['#d8c8b8','#b8c8d8','#e8d8a8','#c8b8d8'][i%4],'#8a6a5a')}},

 /* THREE TENTS (Pappy remembers when this was three tents). Mistake Bay the way he tells it: a dirt field, a fire, a wagon, and the three tents. */
 tents(b,s,gy,far){
  const T=[[-58,-s.hz-30,'#e8d8b0'],[0,-s.hz-40,'#d8c0a0'],[58,-s.hz-30,'#e8d0a8']];
  for(const[x,z,c]of T){b.cyl(x,-gy,z,22,0,34,4,shade(c,.8),c);b.box(x,-gy+8,z+15.4,8,16,.4,'#3a2414');b.cyl(x,-gy+34,z,.6,.6,10,4,'#5a3a26');b.box(x+3,-gy+42,z,6,3.4,.3,'#c83030')}
  /* the campfire, logs round it, the wagon */
  b.cyl(-s.hx-24,-gy,10,7,7,1.2,8,'#585050');for(let i=0;i<4;i++)b.xf(-s.hx-24,-gy+1.4,10,0,i*.8,0).box(0,0,0,10,1.6,1.6,'#5a3a26').rst();
  for(const a of[0,1.6,3.2,4.8])b.xf(-s.hx-24+Math.sin(a)*14,-gy+2,10+Math.cos(a)*14,0,a,0).box(0,0,0,12,3,3,'#7a5030','#8a6038').rst();
  b.box(s.hx+30,-gy+9,20,30,8,16,'#8a6038','#a87848');for(const x of[-10,10])for(const z of[-9,9])b.cyl(s.hx+30+x,-gy+6,20+z,6,6,1.2,10,'#5a3a26');
  for(let i=0;i<5;i++)b.xf(s.hx+30-12+i*6,-gy+13,20,0,0,0).box(0,6,0,1,1,18,'#e8dcc0').rst();b.sph(s.hx+30,-gy+13,20,15,11,9,8,4,'#f0e4c8','#f8f0dc');
  /* a well, a fence that does not go all the way round, the hills */
  b.cyl(-40,-gy,s.hz+30,7,7,6,10,'#989090','#b8b0a8');for(const sx of[-1,1])b.box(-40+sx*6,-gy+10,s.hz+30,1,10,1,'#5a3a26');b.box(-40,-gy+15,s.hz+30,14,4,9,'#7a4a28');
  for(let x=-140;x<=40;x+=14)b.box(x,-gy+3,s.hz+50,1.2,6,1.2,'#7a5a38');b.box(-50,-gy+5,s.hz+50,180,1,1,'#8a6a48');
  far(16,260,420,(x,z,r)=>b.sph(x,-gy-30,z,100+r()*80,60+r()*50,100+r()*80,8,5,'#c8a060','#e0c088'))},

 /* THE VAN, MOVING. Gary drives the van. That is his whole part. On the roof, on the highway; he has not noticed. */
 van(b,s,gy,far){
  /* the box truck under the roof: body, cab, wheels, ladder */
  b.box(0,-gy/2+2,0,s.hx*2,gy-4,s.hz*2,'#f4f4f4','#ffffff');b.box(s.hx+14,-gy/2-2,0,26,gy-8,s.hz*2-2,'#f4f4f4','#ffffff');
  b.box(s.hx+27.2,-gy/2+2,0,.6,8,s.hz*2-8,'#284868');b.box(s.hx+14,-gy/2+3,s.hz-.8,10,7,.6,'#284868');b.box(s.hx+14,-gy/2+3,-s.hz+.8,10,7,.6,'#284868');
  for(const x of[-s.hx+16,-s.hx+32,s.hx-14,s.hx+16])for(const z of[-s.hz+1,s.hz-1])b.xf(x,-gy+6,z,1.5708,0,0).cyl(0,-2,0,6,6,4,10,'#181818','#585858').rst();
  for(const z of[-s.hz-.6,s.hz+.6])b.box(-10,-gy/2,z,90,7,.4,'#f8a020');
  for(let i=0;i<5;i++)b.box(-s.hx-.6,-gy+6+i*4,8,.6,.8,8,'#a8a8b0');
  /* the roof: ribs, a vent, the rails along the edge, a tarp strapped down at the back */
  for(let x=-s.hx+8;x<s.hx;x+=12)b.box(x,.15,0,1.4,.3,s.hz*2-2,'#d8d8e0');for(const z of[-s.hz+.6,s.hz-.6])b.box(0,.7,z,s.hx*2,1.4,.8,'#a8a8b0');
  b.box(s.hx-10,.8,-s.hz+8,8,1.6,8,'#c8c8d0','#e8e8f0');b.box(-s.hx+8,.9,s.hz-8,10,1.8,8,'#4868a8','#5878b8');
  /* the cab roof and the logo panel on the side */
  b.box(s.hx+14,-6,0,26,2,s.hz*2-2,'#f4f4f4','#ffffff');for(const z of[-s.hz-.3,s.hz+.3])b.box(-6,-gy/2+1,z,60,10,.3,'#284868');
  /* the road and the shoulders: the moving parts are in the stage's life */
  b.box(0,-gy-.1,0,1800,.2,90,'#38383e');for(const z of[-60,60])b.box(0,-gy-.2,z,1800,.2,40,'#6a8040');
  b.box(0,-gy+1.2,-47,1800,2.4,1.4,'#c8c8d0');b.box(0,-gy+1.2,47,1800,2.4,1.4,'#c8c8d0')},

 /* THE LAMP MARKET (named in Guttercrown). Stalls under strings of lanterns, the back wall of shopfronts; the street runs off the front. */
 lampmkt(b,s,gy,far){
  for(let i=-4;i<=4;i++){const x=i*22,z=-s.hz-16,c=LANTC[(i+4)%6];b.box(x,10,z,18,20,14,'#4a3a30','#6a5444');b.box(x,21,z+8,20,1,8,c,shade(c,1.3));b.box(x,6,z+7.4,14,4,1,'#7a5a38','#a87848');
   for(let k=0;k<4;k++)b.sph(x-6+k*4,8.6,z+6,1.4,1.4,1.4,5,3,LANTC[(k+i+9)%6])}
  for(const sx of[-1,1]){b.box(sx*(s.hx+16),10,-10,14,20,40,'#4a3a30','#6a5444');b.box(sx*(s.hx+8),21,-10,8,1,42,LANTC[sx<0?0:3])}
  /* the poles the lantern strings hang from */
  for(const sx of[-1,1])for(const z of[-s.hz-6,s.hz+10])b.cyl(sx*(s.hx+4),0,z,.9,.8,34,5,'#3a2c24');
  /* the street out front: cobbles going off into the dark, more stalls across it */
  b.box(0,-gy+.2,s.hz+40,s.hx*2+200,.4,60,'#3a3230');for(let i=-5;i<=5;i++){const x=i*30,z=s.hz+82;b.box(x,-gy+9,z,22,18,14,'#3a2c24','#5a4434');b.box(x,-gy+19,z-8,24,1,8,LANTC[(i+11)%6])}
  for(let i=0;i<10;i++)crate(b,-s.hx-20+(i%3)*5,0,10+((i/3)|0)*6,4+(i%2)*1.6,i%2?'#7a5a38':'#a87848');
  far(14,240,300,(x,z,r)=>{const h=60+r()*90;b.box(x,-gy+h/2,z,40,h,40,'#2a201c','#3a2c24')})}});

/* ---------------- what moves ---------------- */
Object.assign(LIFE,{
 hourgdn(H){const{s,gy,t}=H;
  /* the two pale blue rings turning round the garden, the hand on the clock ring, sand falling in the glasses, minute petals */
  for(let k=0;k<2;k++)for(let i=0;i<36;i++){const a=i/36*6.2832+t*(k?.12:-.08),R=s.r+24+k*14,tl=.5+k*.3;H.sp(Math.sin(a)*R,40+k*16+Math.sin(a)*Math.sin(tl)*R*.25,-Math.cos(a)*R,3.2,[.66,.86,1],.55,true)}
  const ha=t*.1;H.cube(Math.sin(ha)*s.r*.5,.4,-Math.cos(ha)*s.r*.5,1.4,.4,s.r,'#2a8a84',ha);
  for(let i=0;i<5;i++){const a=i/5*6.2832+.3,x=Math.sin(a)*(s.r+46),z=-Math.cos(a)*(s.r+46),h=46+i%2*14;for(let k=0;k<4;k++){const u=(t*.9+k/4+i*.13)%1;H.sp(x,4+h/2-u*h*.3,z,1.2,[1,.86,.4],.9,true)}}
  for(let i=0;i<12;i++){const u=(t*.07+i/12)%1,a=i*2.1+t*.2;H.sp(Math.sin(a)*(30+u*60),70-u*90,Math.cos(a)*(30+u*60),1.8,[[.66,.86,1],[1,.86,.4],[.9,.95,1]][i%3],.9,false)}
  H.sign(['THE HOUR GARDEN','do not pick the minutes'],'#1c5a58','#f8f0dc',0,8,-s.r-30,40,10,0,0,256,96);
  H.who('oracle',-s.r-34,2,20,1.5708,'idle');H.who('mort',s.r+34,2,-20,-1.5708,'idle')},

 liftzero(H){const{s,gy,t}=H;
  /* the shaft goes up past you: tier landings, lamps, numbers */
  const sp=40,W=s.hx+27;for(let k=0;k<4;k++){const y=((k*110+t*sp)%440)-180;
   for(const sx of[-1,1]){H.cube(sx*W,y,0,6,3,W*2-6,'#4a3a30');H.cube(0,y,sx*W,W*2-6,3,6,'#4a3a30');H.sp(sx*(W-4),y+8,sx*20,4,[1,.7,.3],.9,true)}
   H.sign(['TIER '+['SEVEN','SIX','FIVE','FOUR'][k]],'#2a2018','#f8a040',0,y+14,-W+2.2,40,7,0,.1,256,48)}
  /* sparks from the cable, the lamp swinging, the cage rattling */
  for(let i=0;i<6;i++){const u=(t*1.6+i/6)%1;H.sp(2+Math.sin(i*3)*u*6,31-u*20,Math.cos(i*3)*u*6,1.2,[1,.8,.3],1-u,true)}
  const sw=Math.sin(t*1.3)*.25;H.cube(Math.sin(sw)*8,22-Math.cos(sw)*8+8,0,.4,8,.4,'#585048',0,sw);H.sp(Math.sin(sw)*16,22-Math.cos(sw)*16+8,0,9,[1,.75,.4],.85,true);
  H.sign(['THE AUTHORITY','PROVIDES'],'#2a2018','#f8d080',0,18,s.hz+1.4,30,10,3.1416,0,256,96);
  H.sp(-s.hx+3,7,-s.hz-2.4,2.4,[1,.2,.1],(t%1)<.5?.9:.2,true)},

 dataset(H){const{s,gy,t}=H;
  /* the flag at the top, new data falling on the slopes, slop ducks bobbing, ads in the sky */
  H.cube(-s.r-8+6,36+Math.sin(t*3)*.6,-10,12,7,.4,'#ff2e88',Math.sin(t*2)*.2);H.sign(['SUMMIT'],'#ff2e88','#ffffff',-s.r-2,36,-9.6,11,5,0,0,128,48);
  for(let i=0;i<14;i++){const u=(t*.25+i/14)%1,a=i*2.4;H.cube(Math.cos(a)*(s.r+20+u*40),140-u*200,Math.sin(a)*(s.r+20+u*40),5,3.4,.4,['#f4f4f4','#19e3ff','#ff2e88','#b6ff00'][i%4],t+i,t*.7+i)}
  H.sign(['MOUNT DATASET','every post. ever.'],'#382c70','#b6ff00',0,-gy*.2,-s.r-48,60,18,0,.05,256,96);
  for(let i=0;i<3;i++){const a=t*.12+i*2.1,R=260;H.sign([['YOUR DATA','IS OUR DATA'],['TRAINED ON','YOU'],['100% REAL','(source: trust me)']][i],['#ff2e88','#19e3ff','#b6ff00'][i],'#101018',Math.sin(a)*R,150+i*20,-Math.cos(a)*R,70,26,-a+3.1416,0,256,96)}
  H.who('algo',s.r+24,-gy*.18,0,-1.5708,'idle');H.who('nexx',-12,-gy*.22,s.r+26,3.1416,'win')},

 roads(H){const{s,gy,t}=H;
  H.sign(['GARDEN','LANTERN HILL','GAS-N-GO'],'#f4e8c0','#5a3a26',-s.hx-8,24-gy,-s.hz-12,14,10,0,0,256,128);
  /* traffic on the far roads, dust, a hawk, Ranger and Hank each watching a different road */
  for(let i=0;i<3;i++){const u=((t*.08+i/3)%1)*2-1;H.ob(i%2?'van':'car',8*(i%2?1:-1),-gy+.4,u*440,u>0?0:0,1)}
  for(let i=0;i<10;i++){const u=(t*.3+i/10)%1;H.sp(-s.hx-40-u*80,-gy+3+u*8,Math.sin(i*3)*8,4+u*6,[.86,.76,.6],.4*(1-u),false)}
  const ha=t*.25;H.sp(Math.sin(ha)*140,120+Math.sin(t)*8,Math.cos(ha)*140,4,[.24,.16,.1],.95,false,1.6);
  H.who('ranger',-30,-gy,-s.hz-24,0,'idle');H.who('hank',40,-gy,s.hz+22,3.1416,'idle')},

 river(H){const{s,gy,t}=H;
  /* inner tubes going round, with people in them, a beach ball, splashes */
  const R=[s.hx+22,s.hz+22];for(let i=0;i<9;i++){const a=t*.14+i/9*6.2832,x=Math.cos(a)*R[0],z=Math.sin(a)*R[1];
   H.ball(x,-gy+1.6,z,6,['#ff7a30','#f8d030','#ff5080'][i%3],1.4);H.ball(x,-gy+2.2,z,3.4,'#2a88c0',.8);if(i%3===0)H.who(['brick','zeke','volt'][(i/3)|0],x,-gy-2,z,a+3.1416,'idle',.9,null,'tube'+i)}
  const bx=Math.sin(t*.6)*50,bh=Math.abs(Math.sin(t*2.4))*16;H.ball(bx,-gy+3+bh,-s.hz-30,3,'#f4f4f4');
  for(let i=0;i<10;i++){const u=(t*1.3+i/10)%1,a=i*.7;H.sp(Math.cos(a)*R[0],-gy+2+Math.sin(u*3.14)*5,Math.sin(a)*R[1],2.4,[.85,.95,1],.7*(1-u),false)}
  H.sign(['NO RUNNING'],'#f4f4f4','#e83030',-s.hx-18,-gy+26,s.hz+31.2,14,4,3.1416,0,256,48);H.sign(['LAZY RIVER','est. by Brick'],'#40b0e0','#ffffff',0,-gy+20,-s.hz-79,60,16,0,0,256,96);
  H.who('brick',-s.hx-22,-gy+17,s.hz+30,3.1416,'idle')},

 icelake(H){const{s,gy,t}=H;
  /* snow, breath, Merv at his hole, wind in the pines, fish under the ice */
  for(let i=0;i<60;i++){const u=(t*.12+R3(i))%1;H.sp((R3(i,2)-.5)*400+Math.sin(t+i)*8,120-u*140,(R3(i,3)-.5)*400,1.4,[1,1,1],.9,false)}
  H.who('merv',s.r+26,-gy,10,-1.5708,'idle');H.sign(['WARM?','NO'],'#c83030','#ffffff',s.r+44,-gy+12,-48,10,8,-1.5708,0,128,96);
  for(let i=0;i<3;i++){const u=(t*.4+i/3)%1;H.sp(s.r+22,-gy+22+u*8,10,3+u*5,[1,1,1],.5*(1-u),false)}
  for(let i=0;i<5;i++){const a=t*.3+i*1.3,r=s.r*.5+i*6;H.cube(Math.cos(a)*r,-.6,Math.sin(a)*r,4,.3,1.4,'#2a5878',-a)}},

 domewall(H){const{s,gy,t}=H;
  /* light running over the glass, the barrier going up and down, cars waiting, Todd's radio */
  for(let k=0;k<6;k++){const u=((t*.05+k/6)%1),a=u*1.4;H.sp(-240+u*480,Math.sin(a)*260+13,-s.hz-2-(1-Math.cos(a))*260+3,30,[1,1,1],.18,true)}
  H.sign(["DOME LIMIT","papers, please. snacks, please."],'#3a4468','#f8f0dc',s.hx+20,-gy+20,-1.8,16,6,0,0,256,96);
  for(let i=0;i<3;i++)H.ob(i%2?'van':'car',s.hx+60,-gy+.4,-40-i*34,3.1416,1);
  H.sign(['YOU ARE NOW LEAVING','MISTAKE BAY','(you are not)'],'#285838','#f4f4f4',s.hx+84,-gy+16,-70,30,14,-1.5708,0,256,128);
  H.who('todd',s.hx+22,-gy,8,-1.5708,'idle');H.who('glenn',-60,-gy,s.hz+60,3.1416,'win')},

 tents(H){const{s,gy,t}=H;
  /* the fire, smoke, a tumbleweed, the old-timers watching, a hawk */
  for(let i=0;i<5;i++){const fl=Math.sin(t*11+i*2);H.sp(-s.hx-24+Math.sin(i*2)*2,-gy+3+i*1.4+fl*.4,10+Math.cos(i*2)*2,5-i*.6+fl,[1,.62-i*.06,.25],.95,true)}
  for(let i=0;i<8;i++){const u=(t*.18+i/8)%1;H.sp(-s.hx-24+u*20,-gy+10+u*70,10-u*10,4+u*14,[.7,.66,.6],.4*(1-u),false)}
  const tw=((t*30)%700)-350;H.ball(tw,-gy+4+Math.abs(Math.sin(t*5))*5,s.hz+28,4,'#a88850');
  H.sign(['MISTAKE BAY','POP. 3'],'#8a6038','#f8f0dc',-s.hx-10,-gy+12,-s.hz-6,22,10,.6,0,256,96);
  H.who('pappy',-s.hx-40,-gy,10,1.5708,'idle');H.who('june',-s.hx-24,-gy,-6,0,'idle');
  H.sp(200,90,-300,70,[1,.8,.5],.35,true)},

 van(H){const{s,gy,t}=H;
  /* the road going by: lane marks, trees, signs, cars passing, Gary's arm out the window */
  const sp=320;for(let i=0;i<24;i++){const x=((i*80-t*sp)%1920+1920)%1920-960;H.cube(x,-gy+.1,0,26,.2,1.6,'#f4f0d0')}
  for(let i=0;i<20;i++){const x=((i*96-t*sp)%1920+1920)%1920-960,z=(i%2?1:-1)*(110+(i*37)%90);H.cube(x,-gy+12,z,3,24,3,'#5a3a26');H.ball(x,-gy+30,z,12,i%3?'#3c8840':'#58a048',1.1)}
  for(let i=0;i<2;i++){const x=((i*960-t*sp)%1920+1920)%1920-960;H.cube(x,-gy+30,-58,2,60,2,'#787a84');H.cube(x,-gy+30,58,2,60,2,'#787a84');H.cube(x,-gy+58,0,2,10,118,'#285838');
   H.sign(i?['MISTAKE BAY','NEXT 4 EXITS']:['GAS-N-GO','EXIT 9'],'#285838','#f4f4f4',x+1.4,-gy+58,0,56,9,1.5708,0,256,96)}
  for(let i=0;i<2;i++){const x=((i*700+t*140)%1600)-800;H.ob('car',x,-gy+.4,-26,1.5708,1)}
  H.who('gary',s.hx+22,-gy+8,-s.hz-2,1.5708,'idle',1,null,'drv');
  for(let i=0;i<6;i++){const u=(t*2+i/6)%1;H.sp(-s.hx-14-u*40,-gy+8,(i%2?1:-1)*10,4+u*8,[.6,.6,.62],.35*(1-u),false)}
  H.sign(['DRAIN DADDIES'],'#284868','#f8d030',-6,-gy/2+1,s.hz+.6,56,8,0,0,256,48)},

 lampmkt(H){const{s,gy,t}=H;
  /* strings of lanterns swaying across the floor, shoppers, steam off a pot, moths */
  for(let r=0;r<3;r++){const z=-s.hz-6+r*(s.hz*2+16)/2;for(let i=0;i<18;i++){const x=-s.hx-4+i*(s.hx*2+8)/17,sag=Math.sin(i/17*3.1416)*8,sw=Math.sin(t*1.4+i*.5+r)*.8;
   H.sp(x,32-sag+sw*.3,z+sw,3.4,hex(LANTC[(i+r)%6]),.95,true)}}
  for(let i=0;i<6;i++){const u=((t*.06+i/6)%1)*2-1;H.who(['vexa','ranger','june','zeke','merv','pappy'][i],u*(s.hx+100),-gy,s.hz+40+(i%3)*8,u<0?1.5708:-1.5708,'idle',1,[.5,.42,.4],'mk'+i)}
  for(let i=0;i<6;i++){const u=(t*.5+i/6)%1;H.sp(-44,9+u*14,-s.hz-9,2+u*4,[.9,.9,.9],.4*(1-u),false)}
  H.sign(['THE LAMP MARKET'],'#3a2c24','#f8d030',0,26,-s.hz-8.8,70,9,0,.1,512,64);H.sign(['NO REFUNDS','NO HAGGLING','(HAGGLING)'],'#f8f0dc','#3a2c24',s.hx+8.8,10,-10,14,12,-1.5708,0,256,128)}});

Object.assign(SHZ,{
 hourgdn:['THE SAND RUNS OUT',()=>hzDrops('light',6,{d:6},{sc:1.6,mc:[1,.86,.4]})],
 liftzero:['SHIFT CHANGE',()=>hzDrops('bar',5,{d:7})],
 dataset:['NEW DATA INCOMING',()=>hzDrops('page',8,{d:4,eff:null,stun:.4},{r:9})],
 roads:['BOULDER',()=>hzRun({obj:'boulder',roll:1,sc:1.6},2,170,{d:8,push:160},{r:12})],
 river:['WAVE POOL',()=>hzDrops('water',6,{d:5,push:90},{boom:'water'})],
 icelake:['THE ICE CRACKS',()=>hzDrops('water',5,{d:6,eff:'kd'},{boom:'water',mc:[.7,.9,1]})],
 domewall:["MAYOR'S ORDERS",()=>hzDrops('cone',6,{d:5})],
 tents:['TUMBLEWEED',()=>hzRun({obj:'weed',roll:1},4,180,{d:4,push:80})],
 van:['ROAD WORK',()=>hzDrops('cone',6,{d:5,push:70})],
 lampmkt:['MIND THE CART',()=>hzRun({obj:'bike'},2,170,{d:7,push:140,eff:'kd'},{r:9})]});
