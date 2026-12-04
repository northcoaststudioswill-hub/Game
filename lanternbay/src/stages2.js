/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — stages, part two
   Eight more places (four from each side), extra scenery for the first
   twelve, and the things that live in every stage: signs with the
   worlds' own words on them, people watching, traffic, weather.
   Words on signs are taken from the show, Grok Fable Astra, Sootborn
   and Knockout unless the README says otherwise.
   ===================================================================== */
'use strict';
const GFAC=['#19e3ff','#ff2e88','#b6ff00','#c8a8ff'];
const FOLKC=['#e85838','#4868d8','#58c048','#f8d030','#c8a8ff','#f4f4f4','#ff2e88','#28a8a8'],FOLKS=['#f0c8a0','#c69472','#8a5a3a','#f8d8b8'];
/* a person in a crowd: a block and a head, baked into the scenery */
function folk(b,x,y,z,k){b.box(x,y+3.5,z,4,7,3,FOLKC[k%8]);b.sph(x,y+9,z,2,2.2,2,5,4,FOLKS[k%4])}
function bench(b,x,y,z,w,along){const W=along?3:w,D=along?w:3;b.box(x,y+3,z,W+1,1,D+1,'#8a6038','#a87848');b.box(x,y+1.5,z,W*.8,3,D*.8,'#5a3a26')}
function lamp(b,x,y,z,h,c){b.cyl(x,y,z,.8,.6,h,5,c||'#383040');b.box(x,y+h+1,z,3,2,3,'#fff8c0')}
function crate(b,x,y,z,sz,c){b.box(x,y+sz/2,z,sz,sz,sz,c||'#a87848','#c89858')}
function barrel(b,x,y,z,c){b.cyl(x,y,z,3,3,7,8,c||'#7a4a28','#a87848')}

Object.assign(SLOOK,{
 prison:{tex:'asphalt',fc:[.78,.8,.9],skirt:'#3a3c44',gnd:'#14161c',gy:6,wall:['#5a5e68','#8a8e98',14,5],L:[[.2,.9,.4],[.72,.8,1],[.34,.36,.48]],fog:['#0a0c14',240,780]},
 slop:{tex:'slop',fc:[.86,.8,.78],skirt:'#a888e0',gnd:'#c8b080',gy:14,L:[[.4,.8,.4],[.92,.84,.88],[.5,.44,.5]],fog:['#f0a8d0',320,1000],water:'#f0dca8'},
 cinder:{tex:'metal',fc:[.86,.66,.54],skirt:'#2a2220',gnd:'#a83008',gy:60,wall:['#3a302c','#6a5a50',6,2],L:[[.3,.85,.45],[1,.68,.44],[.42,.3,.3]],fog:['#1a0e0a',220,720],lava:1},
 debate:{tex:'wood',fc:[1,.95,.86],skirt:'#484048',gnd:'#c8a868',gy:10,L:[[.5,.8,.3],[1,.93,.76],[.54,.5,.5]],fog:['#f8d8a0',300,950]},
 studio:{tex:'carpet',fc:[.95,.84,.9],skirt:'#201828',gnd:'#100c18',gy:5,wall:['#2a2030','#4a3858',9,5],L:[[.2,.9,.4],[1,.88,.82],[.46,.4,.5]],fog:['#0c0814',240,760]},
 cellar:{tex:'stone',fc:[1,.86,.52],skirt:'#4a3818',gnd:'#160e04',gy:28,L:[[.25,.9,.4],[1,.82,.5],[.44,.34,.26]],fog:['#140c04',200,660]},
 dogpark:{tex:'grass',fc:[.9,1,.82],skirt:'#6a5030',gnd:'#4c9040',gy:5,wall:['#a8aab4','#d8dae0',7,1.2],L:[[.4,.85,.35],[1,.95,.82],[.52,.54,.5]],fog:['#b8e0f8',280,900]},
 tribunal:{tex:'wood',fc:[.92,.78,.66],skirt:'#3a2a20',gnd:'#20181a',gy:6,wall:['#5a3a26','#8a6038',8,5],L:[[.3,.9,.4],[1,.9,.78],[.46,.4,.42]],fog:['#18100c',240,760]}});

/* ---------------- eight new places ---------------- */
Object.assign(DECO,{
 /* GVIR'S PRISON: his own yard. The towers, the wire and the cell blocks are ours; the words on the walls are his. */
 prison(b,s,gy,far){
  for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*(s.hx+18),z=sz*(s.hz+18);for(const a of[-4,4])for(const c of[-4,4])b.box(x+a,22,z+c,1.6,56,1.6,'#484c58');
   b.box(x,53,z,16,2,16,'#3a3c44');b.box(x,60,z,14,12,14,'#5a5e68','#8a8e98');b.box(x,61,z+sz*-7.2,9,5,.5,'#182838');b.cyl(x,66,z,13,0,9,4,'#3a3c44','#585c68')}
  for(let x=-s.hx;x<=s.hx;x+=7)for(const z of[-s.hz-2.5,s.hz+2.5])b.sph(x,15.6,z,2,2,2,5,3,'#c8c8d0');
  for(let z=-s.hz;z<=s.hz;z+=7)for(const x of[-s.hx-2.5,s.hx+2.5])b.sph(x,15.6,z,2,2,2,5,3,'#c8c8d0');
  /* block A behind, blocks B and C at the sides */
  const blk=(x,z,w,d,face)=>{b.box(x,34,z,w,80,d,'#3c404c','#5c6070');b.box(x,76,z,w+6,4,d+6,'#2a2c34');
   for(let r=0;r<4;r++)for(let i=0;i<(face?w:d)/22-1;i++){const u=-(face?w:d)/2+18+i*22;
    if(face){b.box(x+u,10+r*17,z+d/2+.4,9,9,.6,(i*7+r*3)%5===0?'#f8e8a0':'#0c0e14');for(const k of[-3,0,3])b.box(x+u+k,10+r*17,z+d/2+.9,.7,9,.5,'#888c98')}
    else{const fx=x-Math.sign(x)*(w/2+.4);b.box(fx,10+r*17,z+u,.6,9,9,(i*5+r)%4===0?'#f8e8a0':'#0c0e14');for(const k of[-3,0,3])b.box(fx-Math.sign(x)*.5,10+r*17,z+u+k,.5,9,.7,'#888c98')}}};
  blk(0,-s.hz-70,250,50,true);blk(-s.hx-74,0,50,150,false);blk(s.hx+74,0,50,150,false);
  /* the minister's balcony over the north wall */
  b.box(0,17,-s.hz-12,44,2,16,'#5a5e68','#8a8e98');for(let i=-3;i<=3;i++)b.box(i*7,20.5,-s.hz-4.6,1,5,1,'#c8c8d0');b.box(0,23,-s.hz-4.6,44,1,1,'#c8c8d0');
  /* gate, floodlights, yard furniture outside the wall */
  b.box(0,16,s.hz+4,30,32,3,'#2a2c34');for(let i=-3;i<=3;i++)b.box(i*4,14,s.hz+5.8,1,26,1,'#888c98');
  for(const sx of[-1,1]){b.cyl(sx*40,0,-s.hz-9,1.2,1,70,5,'#888c98');b.box(sx*40,71,-s.hz-9,12,5,4,'#e8e8f0')}
  /* the riot's furniture: burning barrels on the wall, bedsheet ropes out of the windows, a mattress barricade */
  for(const sx of[-1,1])for(const sz of[-1,1])b.cyl(sx*(s.hx+2.5),14,sz*(s.hz+2.5),3,3,7,8,'#3a2c20','#6a4a30');
  for(const x of[-74,62,106])for(let k=0;k<8;k++)b.box(x+(k%2?.6:-.6),44-k*4.4,-s.hz-44,1.4,4.6,1,'#f4f4f4','#d8d8e0');
  for(let i=0;i<4;i++)b.box(-30+i*20,16.5+(i%2)*2,s.hz+2.5,16,5,6,['#88a8c8','#f4ead8','#a8c888','#f4ead8'][i],'#ffffff');
  far(40,245,255,(x,z)=>{b.box(x,-gy+12,z,2,24,2,'#484c58');b.sph(x,-gy+25,z,3,3,3,5,3,'#c8c8d0')});
  far(14,300,400,(x,z,r)=>b.sph(x,-gy-20,z,90+r()*60,50+r()*40,80,7,5,'#14161c','#22242c'))},

 /* THE SLOP VERSE: Grok Fable Astra's world. The Slop-O-Matic, Mount Dataset, the cola machine, the ducks. */
 slop(b,s,gy,far,tree){
  /* the Slop Factory on its hill */
  b.sph(-170,-gy-6,-130,70,34,60,9,5,'#88c868','#b6ff00');b.box(-170,36,-130,34,40,26,'#6a2ac8','#a060f0');b.cyl(-170,56,-130,6,20,18,8,'#8a4ad8','#c8a8ff');b.box(-170,40,-116.6,22,14,.6,'#101018');
  b.cyl(-150,16,-130,4,4,26,6,'#c8a8ff');b.box(-136,28,-130,26,5,5,'#c8a8ff');
  /* Mount Dataset: everything anyone ever posted */
  b.cyl(250,-gy,-320,170,10,300,9,'#b8b8cc','#f0f0ff');far(40,60,165,(x,z,r)=>b.box(250+x*.8,-gy+6+(165-Math.hypot(x,z))*1.5,-320+z*.8,9,7,9,GFAC[(r()*4)|0]));
  /* a hand with seven fingers. Do not count the fingers. */
  b.box(210,26-gy,170,46,60,16,'#f0c8a0','#f8d8b8');for(let i=0;i<7;i++)b.cyl(189+i*7,56-gy,170,3,2.4,30+((i*13)%5)*6,6,'#f0c8a0','#f8d8b8');b.cyl(186,10-gy,170,4,3,34,6,'#f0c8a0');
  /* floating platforms that were not designed by anybody */
  far(18,105,230,(x,z,r)=>{const y=-4+r()*40,R=10+r()*12;b.cyl(x,y,z,R*.7,R,4,8,GFAC[(r()*4)|0],'#ffffff');if(r()<.4)b.box(x,y+7,z,6,6,6,'#ff00ff','#101010')});
  /* missing textures */
  for(const p of[[-s.hx-24,-40],[s.hx+30,34],[-40,s.hz+30],[96,-s.hz-40]]){b.box(p[0],-gy+9,p[1],18,18,18,'#ff00ff','#101010');b.box(p[0]+6,-gy+23,p[1]-4,10,10,10,'#101010','#ff00ff')}
  /* the delve woods: a rich tapestry of trees */
  far(22,280,400,(x,z,r)=>tree(x,z,60+r()*50,['#ff9ecf','#c8a8ff','#9ffcff'][(r()*3)|0],'#ffffff'));
  /* slop cola, on a slab of its own, and the church */
  b.cyl(s.hx+34,-gy,-22,14,14,gy-1,8,'#c8a8ff','#ffffff');b.box(s.hx+34,9,-22,10,20,8,'#ff2e88','#ff80b8');b.box(s.hx+28.8,12,-22,.5,9,6,'#ffd400');
  b.box(-210,-gy+16,160,40,32,50,'#f4f4f4','#ffffff');b.cyl(-210,-gy+32,160,30,0,24,4,'#19e3ff','#9ffcff');b.box(-210,-gy+60,160,5,40,5,'#f4f4f4');b.cyl(-210,-gy+80,160,5,0,14,4,'#19e3ff');
  /* watcher platforms for whoever is not fighting */
  b.cyl(-s.hx-42,-2,-16,13,16,4,8,'#b6ff00','#ffffff');b.cyl(-s.hx-38,-2,34,11,14,4,8,'#19e3ff','#ffffff')},

 /* CINDERWELL, TIER SIX: Sootborn. Six tiers under the rock, the furnace under all of them. */
 cinder(b,s,gy,far){
  /* the tiers: terraces of rock on both sides, with lit windows */
  for(const sz of[-1,1])for(let t=0;t<6;t++){const z=sz*(120+t*24),y=(t-2.5)*34;b.box(0,y,z,640,34,26,'#2a2220','#4a3a34');
   for(let i=-9;i<=9;i++){if((i*7+t*5)%4===0)continue;b.box(i*32+((t*11)%14),y+4,z-sz*13.3,5,7,.6,(i+t)%3?'#f8c060':'#402818')}
   b.box(0,y+18,z-sz*11,640,1.4,1.4,'#6a5a50')}
  b.box(0,150,0,700,10,560,'#181210','#2a2220');
  /* risers and freight pipes */
  for(const p of[[-150,-70],[-60,-84],[70,-76],[160,-90],[-120,78],[30,88],[150,74]]){b.cyl(p[0],-gy,p[1],5,5,gy+150,7,'#5a4a40','#8a7060');b.sph(p[0],24,p[1],7,3,7,6,4,'#8a3020')}
  for(const z of[-58,62])for(const y of[26,40]){b.box(0,y,z,560,4,4,'#6a5a50','#8a7868');for(let x=-240;x<=240;x+=80)b.box(x,y,z,3,6,6,'#3a302c')}
  /* the gantry's legs and rail lamps */
  for(let x=-s.hx+8;x<=s.hx;x+=30)for(const z of[-s.hz-1,s.hz+1]){b.box(x,-gy/2,z,3,gy,3,'#3a302c');b.box(x,8.5,z,1.6,5,1.6,'#f8c060')}
  /* chimneys and the furnace mouths below */
  for(const p of[[-200,-30],[210,20],[-40,150],[90,-160]])b.cyl(p[0],-gy,p[1],22,14,90,8,'#2a2220','#5a3a2c');
  far(10,60,150,(x,z)=>b.cyl(x,-gy,z,16,12,8,8,'#3a1c14','#703020'));
  /* Lift Zero's shaft at the west end, and a side gantry */
  for(const a of[-8,8])for(const c of[-8,8])b.box(-s.hx-40+a,10,c,2,200,2,'#5a4a40');
  b.box(0,-1,-s.hz-18,36,2,16,'#4a3a34','#6a5a50');b.box(0,-gy/2-2,-s.hz-25,4,gy,4,'#3a302c');
  /* the Authority's pylon */
  b.box(s.hx+34,16,-20,8,gy+60,8,'#e8e4d8','#ffffff');b.box(s.hx+34,48,-20,12,3,12,'#d8b040')},

 /* THE IDIOT DEBATE: day 400. Two podiums, a crowd, the badlands. */
 debate(b,s,gy,far){
  for(const sx of[-1,1]){b.box(sx*26,-gy+12,-s.r-22,12,24,8,'#3a2a68','#6a58a8');b.box(sx*26,-gy+25,-s.r-22,14,2,10,'#f8d030');b.cyl(sx*26,-gy+26,-s.r-20,.4,.4,5,4,'#181818');b.sph(sx*26,-gy+32,-s.r-20,1.2,1.2,1.2,5,4,'#181818')}
  b.box(0,-gy+3,-s.r-22,90,6,22,'#484048','#686068');
  /* bleachers, three arcs of them, full */
  let k=0;for(const a0 of[.9,2.6,4.2])for(let r=0;r<4;r++)for(let i=0;i<9;i++){const a=a0+(i-4)*.085,R=s.r+34+r*11,x=Math.sin(a)*R,z=Math.cos(a)*R,y=-gy+4+r*5;b.box(x,y-3,z,9,6+r*.01,9,'#787080','#989098');folk(b,x,y,z,k++)}
  for(const sx of[-1,1]){b.cyl(sx*(s.r+26),-gy,-s.r-6,1.4,1,74,5,'#888098');b.box(sx*(s.r+26),66,-s.r-6,12,6,6,'#e8e8f0')}
  /* cameras */
  for(const a of[1.75,3.4,5.1]){const x=Math.sin(a)*(s.r+20),z=Math.cos(a)*(s.r+20);b.cyl(x,-gy,z,4,.6,gy+6,3,'#282830');b.box(x,8,z,5,4,7,'#181820')}
  /* the Ohio badlands */
  far(16,300,420,(x,z,r)=>{const h=50+r()*70;b.cyl(x,-gy,z,50+r()*40,40+r()*20,h,7,'#b86838','#e8a868');b.cyl(x,-gy+h,z,36,30,8,7,'#a85830','#d89858')});
  far(24,120,260,(x,z,r)=>{if(z>-60)b.cyl(x,-gy,z,2,1.4,10+r()*8,5,'#688848','#98b868')});
  b.box(150,-gy+10,120,3,20,3,'#7a5a38')},

 /* THE PODCAST STUDIO: the show's set, with Stale & Unfit's table in it. */
 studio(b,s,gy,far){
  /* back wall of foam */
  b.box(0,36,-s.hz-46,220,84,4,'#1a1420','#2a2030');for(let i=-8;i<=8;i++)for(let j=0;j<5;j++)b.box(i*12.5,6+j*15,-s.hz-43.6,11,13,1,(i+j)%2?'#3a2848':'#2a2038',(i+j)%2?'#5a4068':'#3a2c50');
  for(const sx of[-1,1]){b.box(sx*(s.hx+46),36,0,4,84,220,'#1a1420','#2a2030');for(let i=-5;i<=5;i++)for(let j=0;j<4;j++)if((i+j)%2)b.box(sx*(s.hx+43.6),10+j*18,i*18,1,14,14,'#3a2848','#5a4068')}
  /* the riser, the table, two chairs, two microphones */
  b.box(0,2,-s.hz-26,96,4,30,'#3a2c50','#5a4878');b.box(0,13,-s.hz-22,50,2,14,'#7a4a28','#a87848');for(const sx of[-1,1])b.box(sx*22,8,-s.hz-22,2,9,12,'#5a3a26');
  for(const sx of[-1,1]){b.cyl(sx*14,14,-s.hz-20,.5,.5,7,4,'#181818');b.sph(sx*14,22,-s.hz-20,1.6,2.2,1.6,6,4,'#282830','#585868');b.box(sx*14,14.5,-s.hz-20,4,1,4,'#181818')}
  b.cyl(0,14,-s.hz-22,1.5,1.2,4,6,'#f4f4f4');b.box(-6,14.6,-s.hz-24,5,.6,7,'#f4f4f4');
  /* cameras, softboxes, a truss of lights */
  for(const p of[[-s.hx-18,s.hz+18],[s.hx+18,s.hz+18],[0,s.hz+24]]){b.cyl(p[0],-gy,p[1],5,.6,gy+12,3,'#282830');b.box(p[0],15,p[1],6,5,9,'#181820','#383840');b.cyl(p[0],13.5,p[1]-6,2,2.6,3,6,'#101018')}
  for(const sx of[-1,1]){b.cyl(sx*(s.hx+20),-gy,-s.hz-12,1,1,gy+46,4,'#484858');b.box(sx*(s.hx+20),50,-s.hz-12,18,18,3,'#fff8e0','#ffffff')}
  for(const z of[-30,30])b.box(0,84,z,200,3,3,'#383840');for(const x of[-80,-40,0,40,80])b.box(x,84,0,3,3,90,'#383840');
  for(let i=0;i<10;i++)b.cyl(-80+((i*37)%161),78,i%2?-30:30,2.4,3.4,5,6,'#181820','#484858');
  /* the couch for whoever is next, a shelf of sponsors, a plant that is not real */
  b.box(s.hx+26,3,10,14,6,40,'#a83848','#d85868');b.box(s.hx+32,9,10,4,10,40,'#a83848','#d85868');
  b.box(-s.hx-26,14,-10,6,28,50,'#3a2c50','#5a4878');for(let i=0;i<5;i++)for(let j=0;j<3;j++)b.cyl(-s.hx-22.4,4+j*9,-28+i*9,1.4,1.4,4,6,['#ff2e88','#b6ff00','#ffd400'][(i+j)%3]);
  b.cyl(s.hx+24,0,-34,3,4,6,6,'#a85838');b.sph(s.hx+24,13,-34,5,8,5,6,4,'#3c8840','#78c870');
  b.box(0,95,0,360,4,360,'#0c0814','#181020')},

 /* MORT'S CELLAR OF GOLD: coins to the ceiling, and the pit under it. */
 cellar(b,s,gy,far){
  far(20,100,170,(x,z,r)=>{const R=26+r()*22;b.sph(x,-gy,z,R,R*1.2+r()*26,R,7,5,'#b88010','#f8d030')});
  far(60,74,150,(x,z,r)=>b.cyl(x,-gy+((r()*30)|0),z,2.2,2.2,2+r()*12,7,'#c89010','#ffe060'));
  far(14,238,250,(x,z)=>{b.cyl(x,-gy,z,14,12,170,8,'#3a2c20','#5a4630');b.box(x,138,z,40,10,40,'#4a3a28','#6a5438')});
  b.box(0,146,0,620,10,620,'#1c1408','#2c2010');
  /* shelves. One of them has your name on it already. */
  for(const p of[[0,-190,1],[0,190,1],[-190,0,0],[190,0,0]]){const W=p[2]?150:10,D=p[2]?10:150;b.box(p[0],30,p[1],W,90,D,'#3a2414','#5a3a20');
   for(let j=0;j<4;j++)for(let i=-5;i<=5;i++){const jx=p[0]+(p[2]?i*13:-Math.sign(p[0])*6),jz=p[1]+(p[2]?-Math.sign(p[1])*6:i*13);b.cyl(jx,-8+j*20,jz,2.4,2.4,6,6,'#88c8e8','#d8f4ff')}}
  /* his balcony and his desk */
  b.box(0,-gy/2+2,-s.r-34,54,gy+4,24,'#4a3818','#6a5428');b.box(0,9,-s.r-28,26,2,10,'#3a2414','#5a3a20');for(const sx of[-1,1])b.box(sx*11,6,-s.r-28,2,5,8,'#3a2414');
  b.box(-6,10.4,-s.r-27,6,.6,8,'#f4f4f4');for(let i=0;i<5;i++)b.cyl(4+i*2.4,10,-s.r-27,1,1,1+i*.9,7,'#f8d030');
  for(const sx of[-1,1]){b.cyl(sx*24,4,-s.r-26,1,1,10,5,'#f4ead8');b.cyl(sx*24,0,-s.r-26,3,2,4,6,'#c89010')}
  /* the wheel's post, chains into the pit, barrels */
  b.box(s.r+40,-gy/2+6,10,6,gy+52,6,'#3a2414');
  for(const a of[.8,2.4,3.9,5.5])for(let k=0;k<9;k++){const R=s.r+6+k*9;b.box(Math.sin(a)*R,-3-k*2.6,Math.cos(a)*R,3,1.6,3,k%2?'#888098':'#585868')}
  for(const p of[[-s.r-30,40],[-s.r-38,30],[-s.r-34,52]])b.cyl(p[0],-gy+20,p[1],5,5,10,8,'#7a4a28','#a87848');b.sph(-s.r-34,-gy,42,26,22,26,7,5,'#b88010','#f8d030')},

 /* THE DOG PARK: the show's. No Mayors. */
 dogpark(b,s,gy,far,tree){
  for(let x=-s.hx;x<=s.hx;x+=16)for(const z of[-s.hz-.6,s.hz+.6])b.cyl(x,0,z,.8,.8,8.4,5,'#787a84');for(let z=-s.hz;z<=s.hz;z+=16)for(const x of[-s.hx-.6,s.hx+.6])b.cyl(x,0,z,.8,.8,8.4,5,'#787a84');
  far(18,130,220,(x,z,r)=>tree(x,z,50+r()*30,'#3c8840','#78c870'));far(22,290,400,(x,z,r)=>tree(x,z,70+r()*40,'#2c7838','#68b868'));
  /* benches, a hydrant, the bag dispenser, the bowl */
  for(const x of[-50,0,50])bench(b,x,-gy,s.hz+14,22,false);for(const z of[-30,24])bench(b,-s.hx-14,-gy,z,22,true);
  b.cyl(s.hx+12,-gy,-40,2,2,6,7,'#e83030','#ff6050');b.sph(s.hx+12,-gy+7,-40,2.2,2,2.2,6,4,'#e83030');b.box(s.hx+12,-gy+4,-40,6,1.4,1.4,'#e83030');
  b.cyl(-s.hx-10,-gy,-52,.6,.6,12,5,'#787a84');b.box(-s.hx-10,-gy+12,-52,5,6,3,'#58a048','#88c868');
  b.cyl(s.hx+12,-gy,10,3.4,2.6,2,8,'#8898c8','#b8c8f0');
  /* agility: hoops, a ramp, a tunnel */
  for(let i=0;i<3;i++){const x=-40+i*40;for(const sx of[-1,1])b.cyl(x+sx*6,-gy,-s.hz-22,.7,.7,13,5,['#e83030','#f8d030','#4868d8'][i]);b.box(x,-gy+13,-s.hz-22,13,1.4,1.4,['#e83030','#f8d030','#4868d8'][i])}
  b.box(-80,-gy+3,-s.hz-24,20,1.4,8,'#f8a020');b.box(-80,-gy+1.5,-s.hz-24,2,3,8,'#7a5a38');for(let i=0;i<5;i++)b.cyl(74+i*5,-gy,-s.hz-24,5,5,.01+4.6,8,i%2?'#4868d8':'#f8d030');
  /* the kid side: a sandbox, a swing, somebody's shovel */
  b.box(s.hx+40,-gy+1,44,36,2,30,'#e8d098','#f8e4b8');for(const p of[[-18,0,2,30],[18,0,2,30],[0,-15,36,2],[0,15,36,2]])b.box(s.hx+40+p[0],-gy+1.6,44+p[1],p[2],3.2,p[3],'#a87848');
  b.cyl(s.hx+34,-gy+2,40,2,1.6,3,7,'#e83030');b.box(s.hx+46,-gy+3,50,1,6,1,'#f8d030');b.box(s.hx+46,-gy+2.4,51,3,.6,3,'#f8d030');
  for(const sx of[-1,1]){b.box(s.hx+40+sx*14,-gy+11,10,1.4,22,1.4,'#787a84')}b.box(s.hx+40,-gy+22,10,30,1.4,1.4,'#787a84');
  /* dog houses and a path */
  for(let i=0;i<3;i++){const x=-s.hx-40,z=-50+i*36;b.box(x,-gy+6,z,14,12,14,['#c83030','#4868d8','#f8a020'][i],'#f4f4f4');b.cyl(x,-gy+12,z,11,0,8,4,'#5a3a26','#8a6038');b.box(x+7.2,-gy+4,z,.5,8,6,'#181018')}
  for(let i=0;i<24;i++)b.box(-300+i*26,-gy+.15,s.hz+40+Math.sin(i*.7)*8,18,.3,12,'#d8c8a0')},

 /* THE H.O.A. TRIBUNAL: the people versus the Mayor. */
 tribunal(b,s,gy,far){
  /* the bench */
  b.box(0,8,-s.hz-18,90,20,22,'#5a3a26','#8a6038');b.box(0,19,-s.hz-9,94,2,6,'#3a2414');b.box(0,34,-s.hz-32,110,60,5,'#3a2a20','#5a4030');
  for(const sx of[-1,1]){b.cyl(sx*52,-gy,-s.hz-22,5,4.4,70,8,'#e8e0d0','#ffffff');b.box(sx*52,66,-s.hz-22,13,4,13,'#e8e0d0')}
  b.cyl(12,20,-s.hz-12,1.6,1.6,2,6,'#3a2414');
  /* two tables outside the rail */
  for(const sx of[-1,1]){b.box(sx*(s.hx+26),5,-6,18,2,34,'#7a4a28','#a87848');for(const z of[-20,8])b.box(sx*(s.hx+26),1,z,14,7,2,'#5a3a26');b.box(sx*(s.hx+38),4,-6,8,8,8,'#3a2414','#5a3a20');b.box(sx*(s.hx+42),10,-6,2,12,8,'#3a2414')}
  /* the evidence: cigars and champagne, monthly, from a friend */
  b.box(s.hx+24,7,-14,8,2,5,'#6a3a1c','#8a5a30');b.cyl(s.hx+24,6,2,1.6,1,7,6,'#285838','#48a868');b.cyl(s.hx+24,13,2,.6,.6,3,5,'#f8d030');
  /* the jury box, and the public below */
  b.box(-s.hx-26,3,36,34,8,22,'#5a3a26','#8a6038');
  for(let r=0;r<4;r++){const z=s.hz+22+r*14;b.box(0,-gy+3+r*.01,z,150,5,5,'#5a3a26','#7a5030');for(let i=0;i<12;i++)if((i*5+r*3)%7)folk(b,-66+i*12,-gy+4,z-3,i+r*3)}
  /* flags, a clock, the back of the hall */
  for(const sx of[-1,1]){b.cyl(sx*36,18,-s.hz-27,.6,.6,34,4,'#f8d030');b.box(sx*36+5,46,-s.hz-27,10,7,.6,sx<0?'#8a78d8':'#e86a5a')}
  b.cyl(0,54,-s.hz-29,6,6,1.4,10,'#f4f4f4');
  far(12,250,262,(x,z)=>b.cyl(x,-gy,z,9,8,120,8,'#3a2a20','#5a4030'));b.box(0,110,0,600,6,600,'#18100c','#281c14')}});

/* ---------------- more of the first twelve ---------------- */
const DECOX={
 garden(b,s,gy,far,tree){
  /* the beanstalk: one seed. very up. */
  b.cyl(310,-gy,-250,12,6,640,7,'#3c8840','#78c870');for(let i=0;i<12;i++)b.sph(310+(i%2?20:-20),30+i*48,-250,22,5,12,6,4,'#58a848','#98e080');
  /* the greenhouse, the shed, the compost */
  b.box(-s.hx-70,-gy+14,-20,44,28,60,'#a8d8e8','#e0f8ff');b.cyl(-s.hx-70,-gy+28,-20,40,0,16,4,'#c8e8f0','#ffffff');
  b.box(s.hx+66,-gy+13,-46,30,26,26,'#a85838','#d88858');b.cyl(s.hx+66,-gy+26,-46,26,0,12,4,'#583828');b.box(s.hx+50.6,-gy+9,-46,.6,18,9,'#3a2414');
  for(let i=0;i<3;i++)crate(b,s.hx+44+i*9,-gy,-20-i*3,7);
  /* the scarecrow, the wheelbarrow, the hives */
  b.box(s.hx+40,-gy+11,36,1.4,22,1.4,'#7a5a38');b.box(s.hx+40,-gy+16,36,16,1.4,1.4,'#7a5a38');b.box(s.hx+40,-gy+14,36,7,9,3,'#4868d8');b.sph(s.hx+40,-gy+23,36,3,3,3,6,4,'#f0d890');b.cyl(s.hx+40,-gy+25,36,5,2,3,7,'#a87848');
  b.box(-s.hx-30,-gy+4,40,10,4,7,'#e83030','#f86050');b.cyl(-s.hx-36,-gy,40,2.4,2.4,2,7,'#28222c');
  for(let i=0;i<3;i++){b.box(-s.hx-28-i*10,-gy+5,-58,7,9,7,'#f4f4f4','#ffffff');b.box(-s.hx-28-i*10,-gy+10,-58,8,1.4,8,'#f8d030')}
  /* rows beyond the fence */
  for(let r=0;r<5;r++)for(let i=0;i<14;i++){const x=-130+i*20,z=s.hz+50+r*18;b.box(x,-gy+4,z,1,8,1,'#7a5a38');b.sph(x,-gy+7,z,3.4,3.4,3.4,5,3,'#3c8840','#78c870');if((i+r)%2)b.sph(x+2,-gy+6,z+1.6,1.4,1.4,1.4,5,3,'#e83030')}
  b.cyl(-20,-gy,-s.hz-30,5,5,7,8,'#888098','#b8b0c8');b.box(-20,-gy+13,-s.hz-30,12,1.4,1.4,'#7a5a38')},
 hearth(b,s,gy,far){
  /* roots through the roof */
  b.sph(0,236,0,330,40,330,10,4,'#2a1c1c','#4a3430');
  far(26,90,235,(x,z,r)=>{const h=50+r()*90;b.cyl(x,196-h,z,.6,3+r()*3,h,5,'#4a3028','#6a4a3a')});
  /* the fireplace on the east side */
  b.box(s.hx+26,14,0,18,40,44,'#5a4a4a','#8a7468');b.box(s.hx+16.6,8,0,1.4,16,22,'#140c0c');b.box(s.hx+24,36,0,22,3,50,'#3a2c30');b.cyl(s.hx+26,34,0,6,4,150,6,'#5a4a4a','#6a5a58');
  b.cyl(s.hx+13,0,0,4,3,4,8,'#282028','#484048');
  /* shelves of jars on the walls, bunks, a rug of stools */
  for(let i=-4;i<=4;i++){b.cyl(i*13,9,-s.hz-2.5,1.6,1.6,3.4,6,['#58c048','#f8a020','#88c8e8','#e86a5a'][(i+4)%4]);b.cyl(i*13+5,9,s.hz+2.5,1.4,1,2.6,6,'#d8b078')}
  for(let i=0;i<3;i++){const z=-36+i*36;b.box(-s.hx-22,6,z,16,2,26,'#7a5a38','#9a7a50');b.box(-s.hx-22,20,z,16,2,26,'#7a5a38','#9a7a50');for(const a of[-7,7])for(const c of[-12,12])b.box(-s.hx-22+a,13,z+c,1.4,28,1.4,'#5a3a26');b.box(-s.hx-22,8.4,z,14,2,22,['#e86a5a','#4868d8','#58a048'][i])}
  for(let i=0;i<4;i++)b.cyl(-30+i*20,-gy,s.hz+18,3.4,3,7,7,'#7a5a38','#9a7a50');
  /* lantern strings */
  for(let i=0;i<9;i++){b.box(-64+i*16,44-Math.abs(i-4)*1.5,-s.hz-6,1.6,2.6,1.6,'#f8d030');b.box(-64+i*16,44-Math.abs(i-4)*1.5,s.hz+6,1.6,2.6,1.6,'#f8a020')}},
 vault(b,s,gy,far){
  /* the door nobody has opened */
  b.box(0,36,-190,120,110,14,'#2a4858','#4a7890');b.cyl(0,6,-181,40,40,.01+60,12,'#3a6078','#7ab8d0');b.sph(0,36,-174,9,9,5,8,5,'#d8b040','#f8e080');for(let i=0;i<8;i++){const a=i/8*6.2832;b.sph(Math.sin(a)*28,36+Math.cos(a)*24,-178,3,3,3,5,3,'#d8b040')}
  /* what the water took */
  for(const p of[[-110,-40,.7],[120,30,1],[-90,80,.5],[100,-90,.8]]){b.cyl(p[0],-gy,p[1],6,5,30*p[2],7,'#3a6078','#6aa8c0');b.sph(p[0],-gy+30*p[2]+5,p[1],5,6,5,6,4,'#3a6078','#7ab8d0')}
  for(const p of[[-88,10],[92,-30],[20,84],[-30,-80]]){b.box(p[0],-gy+3,p[1],12,8,9,'#7a4a28','#a87848');b.box(p[0],-gy+7.6,p[1],13,1.6,10,'#d8b040');for(let i=0;i<4;i++)b.sph(p[0]-3+i*2,-gy+9,p[1],1.6,1.4,1.6,5,3,'#f8d030')}
  /* chains from the dark */
  for(const p of[[-70,-60],[76,-54],[-74,62],[70,66]])for(let k=0;k<16;k++)b.box(p[0],14+k*10,p[1],k%2?3:1.4,8,k%2?1.4:3,'#5a7888');
  b.box(0,210,0,700,10,700,'#081420','#102838')},
 core(b,s,gy,far){
  /* four chains hold the stone */
  for(const a of[.78,2.36,3.93,5.5])for(let k=1;k<16;k++){const R=s.r+k*13;b.box(Math.sin(a)*R,-4+k*7,Math.cos(a)*R,k%2?5:3,k%2?3:5,6,'#3a2420','#6a4438')}
  for(const a of[.78,2.36,3.93,5.5]){const R=s.r+215;b.cyl(Math.sin(a)*R,-gy,Math.cos(a)*R,24,16,150,7,'#2a1210','#5a2a1c')}
  /* standing stones, low enough to see over */
  for(let i=0;i<12;i++){const a=i/12*6.2832+.26,R=s.r+34;b.box(Math.sin(a)*R,-gy+9,Math.cos(a)*R,7,18+((i*7)%4)*2,7,'#3a1c18','#703828')}
  /* what is left of the bridge */
  for(let k=0;k<4;k++)b.box(0,-2-k*.6,s.r+10+k*13,16,3,10,'#4a2820','#7a4838');b.box(0,-1,s.r+96,20,4,40,'#4a2820','#7a4838');
  far(14,200,330,(x,z,r)=>b.sph(x,-gy-4,z,26+r()*20,10+r()*8,26,6,4,'#701808','#f86020'))},
 sunkeep(b,s,gy,far,tree){
  /* the market under the wall */
  for(let i=0;i<7;i++){const x=-180+i*60,z=90+((i*37)%50),c=['#e86a5a','#4868d8','#f8d030','#58a048','#f4f4f4','#9070d0','#f8a020'][i];b.box(x,-gy+6,z,24,12,18,'#a87848','#c89858');b.cyl(x,-gy+12,z,20,0,12,4,c,'#ffffff');for(let j=0;j<3;j++)b.sph(x-6+j*6,-gy+13,z+9.6,2,2,2,5,3,['#e83030','#f8a020','#58c048'][j])}
  let k=0;for(let i=0;i<22;i++){const x=-200+((i*53)%400),z=70+((i*31)%110);folk(b,x,-gy,z,k++)}
  b.cyl(40,-gy,150,9,9,6,9,'#a89878','#d8c8a0');for(const sx of[-1,1])b.box(40+sx*8,-gy+10,150,1.4,12,1.4,'#7a5a38');b.box(40,-gy+16,150,20,1.6,6,'#a85838');
  for(let i=0;i<8;i++)b.sph(-240+i*14,-gy+4,60,6,5,6,6,4,'#d8b848','#f0d878');
  /* the mill, far out */
  b.cyl(-330,-gy,260,22,14,90,8,'#d8c8a0','#f0e4c0');b.cyl(-330,-gy+90,260,18,0,20,8,'#a84838');
  /* bunting along the battlements and the gate tower */
  for(let x=-s.hx+10;x<s.hx;x+=12)b.box(x,17.5,-s.hz-3,1,3,.4,['#e86a5a','#f8d030','#4868d8'][((x+200)/12|0)%3]);
  b.box(0,-gy+50,-290,60,100+gy,44,'#b8a888','#e8dcb8');b.cyl(0,60-gy+50,-290,44,0,40,4,'#c03030','#e86050');b.box(0,-gy+18,-267.6,22,36,.8,'#3a2414')},
 lantern(b,s,gy,far){
  /* waystones round the hilltop, and the path down */
  for(let i=0;i<10;i++){const a=i/10*6.2832+.3,R=s.r+16;b.box(Math.sin(a)*R,-3,Math.cos(a)*R,5,7+((i*5)%3)*1.6,3,'#485868','#7890a0')}
  for(let k=0;k<14;k++){const a=1.2+k*.22,R=s.r+26+k*15;b.box(Math.sin(a)*R,-6-k*5.4,Math.cos(a)*R,14,2,10,'#384858','#586878');if(k%3===0)lamp(b,Math.sin(a)*R+8,-6-k*5.4,Math.cos(a)*R,12,'#283848')}
  /* the keeper's hut and the ledge */
  b.box(-150,-34,90,30,24,26,'#283848','#485868');b.cyl(-150,-22,90,26,0,16,4,'#182838','#384858');b.box(-134.6,-36,90,.6,10,6,'#f8d880');
  b.box(0,-gy/2-1,-s.r-26,34,gy+2,16,'#283848','#485868');
  for(let i=0;i<7;i++)b.sph(-60+i*20+((i*13)%7),-gy+2,s.r+70+((i*17)%30),8,5,8,6,4,'#182838','#2c4860')},
 stand(b,s,gy,far){
  /* the barn, the silo, the truck that does not start */
  b.box(-260,-gy+30,-240,90,60,70,'#a83028','#d85848');b.cyl(-260,-gy+60,-240,74,0,34,4,'#583828','#8a5838');b.box(-260,-gy+18,-204.6,26,36,.8,'#f4f4f4');
  b.cyl(-190,-gy,-250,18,18,90,10,'#b8b8c0','#e8e8f0');b.sph(-190,-gy+90,-250,18,10,18,8,4,'#989aa4','#d8d8e0');
  b.box(s.hx+34,-gy+7,-30,20,8,40,'#4888b0','#78b8d8');b.box(s.hx+34,-gy+14,-40,18,8,16,'#4888b0','#a8d8f0');for(const a of[-9,9])for(const c of[-14,12])b.cyl(s.hx+34+a,-gy,-30+c,3.4,3.4,3,8,'#18141c');
  for(let i=0;i<5;i++)b.sph(s.hx+29+(i%2)*9,-gy+13,-24+i*3.4,3,2.6,3,6,4,'#f8a020','#f8c060');
  /* pumpkins, crates, the honesty box */
  for(let i=0;i<9;i++)b.sph(-60+i*14+((i*7)%5),-gy+3,s.hz+18+((i*11)%8),3.6+(i%3),3,3.6+(i%3),6,4,'#e87818','#f8a848');
  for(let i=0;i<4;i++)crate(b,58+i*8,10,-s.hz-16+((i*3)%4),6);b.box(-52,13.5,-s.hz-10,5,5,5,'#58a048');
  /* telephone poles down the road */
  for(let x=-420;x<=420;x+=120){b.cyl(x,-gy,s.hz+100,1.6,1.2,60,5,'#5a3a26');b.box(x,-gy+54,s.hz+100,16,1.4,1.4,'#5a3a26')}
  b.box(-s.hx-40,-gy+11,40,1.4,22,1.4,'#7a5a38');b.box(-s.hx-40,-gy+16,40,16,1.4,1.4,'#7a5a38');b.sph(-s.hx-40,-gy+23,40,3,3,3,6,4,'#f0d890');b.box(-s.hx-40,-gy+14,40,7,9,3,'#e86a5a')},
 gas(b,s,gy,far){
  /* the price pole, the ice box, the dumpster, the air hose */
  b.cyl(s.hx+40,-gy,30,2,2,80,6,'#e8e8f0');b.box(s.hx+40,70,30,30,30,4,'#c83030','#f06050');
  b.box(-70,-gy+9,-244,22,18,12,'#e8f0f8','#ffffff');b.box(96,-gy+8,-240,26,16,16,'#285838','#48a868');
  b.box(-s.hx-14,-gy+7,-10,5,14,5,'#e83030');b.cyl(-s.hx-14,-gy,-4,3,3,1.4,8,'#18141c');
  /* a car that has been here since Tuesday, tyres, cones */
  for(let i=0;i<3;i++)b.cyl(s.hx+16+i*1.5,-gy+i*2.4,-34,4.4,4.4,2.4,9,'#18141c','#383440');
  for(let i=0;i<4;i++){b.cyl(-40+i*26,-gy,s.hz+16,2.4,.4,6,6,'#f86020','#f8a060')}
  /* the store's windows and roof clutter */
  for(let i=-3;i<=3;i++)if(i)b.box(i*26,-gy+34,-249.4,16,12,.6,'#88c8f0');b.box(60,58,-280,18,10,14,'#888098');b.cyl(-60,54,-280,6,6,12,8,'#888098');
  /* streetlights down the road, the Dome's edge far off */
  for(let x=-400;x<=400;x+=100){b.cyl(x,-gy,s.hz+110,1.4,1,58,5,'#484850');b.box(x,-gy+58,s.hz+104,3,2,12,'#484850')}
  far(30,430,440,(x,z)=>b.box(x,60,z,6,200,6,'#282840'))},
 hall(b,s,gy,far){
  /* roof clutter: vents, a dish, a skylight, the stair hut */
  b.box(s.hx+30,-gy/2,-20,44,gy,70,'#787090','#9890b0');b.box(s.hx+30,6,-30,20,12,20,'#888098','#b8b0c8');b.cyl(s.hx+34,0,6,7,7,5,10,'#686078');
  b.box(-s.hx-34,-gy/2,10,48,gy,80,'#787090','#9890b0');b.cyl(-s.hx-30,0,-8,1,1,12,5,'#e8e8f0');b.sph(-s.hx-30,15,-8,9,3,9,8,4,'#e8e8f0','#ffffff');
  b.box(-s.hx-40,5,26,16,10,14,'#a84838','#d86858');b.box(-s.hx-31.6,4,26,.6,8,5,'#3a2414');
  b.box(0,-gy/2,s.hz+34,90,gy,40,'#787090','#9890b0');for(let i=-2;i<=2;i++)b.box(i*14,1,s.hz+30,10,2,16,'#88c8f0','#c8e8ff');
  /* the Mayor, in bronze, and the podium */
  b.box(0,-gy/2+3,-s.hz-30,30,gy+6,24,'#787090','#9890b0');b.box(0,9,-s.hz-30,10,6,10,'#888098','#b8b0c8');b.box(0,19,-s.hz-30,6,14,4,'#a87838','#d8a858');b.sph(0,29,-s.hz-30,3.4,3.6,3.4,6,4,'#a87838','#d8a858');b.box(5,24,-s.hz-30,8,2,2,'#a87838');
  b.box(-10,7,-s.hz-22,8,8,5,'#5a3a26','#8a6038');
  /* the square below, with the people in it */
  let k=0;for(let i=0;i<30;i++){const a=i*2.4,R=110+((i*37)%60);folk(b,Math.sin(a)*R,-gy,Math.cos(a)*R,k++)}},
 data(b,s,gy,far){
  /* cable trays, ducts */
  for(const z of[-s.hz-16,s.hz+16]){b.box(0,46,z,190,2,10,'#283850');for(let x=-80;x<=80;x+=20)b.box(x,43,z,1.4,6,1.4,'#f8a020')}
  for(const x of[-s.hx-16,s.hx+16])b.box(x,46,0,10,2,120,'#283850');
  for(const sx of[-1,1])b.box(sx*40,74,0,10,10,300,'#283040','#485878');
  /* the cooling units in the corners, the bucket under the leak, a ladder, a chair that spins */
  for(const sx of[-1,1])for(const sz of[-1,1])b.box(sx*(s.hx+16),14,sz*(s.hz+16),14,28,14,'#586078','#8898b8');
  b.cyl(s.hx-9,0,-s.hz+9,3,2.4,4,8,'#e83030');
  for(const a of[-3,3])b.box(-s.hx+8+a,14,-s.hz-1.5,1,28,1,'#c8c8d0');for(let i=0;i<6;i++)b.box(-s.hx+8,3+i*4.6,-s.hz-1.5,6,.8,.8,'#c8c8d0');
  /* the generator and the tank outside */
  b.box(-110,-gy+12,-s.hz-70,50,24,30,'#3a4050','#5a6478');b.cyl(110,-gy,-s.hz-70,16,16,40,10,'#586078','#8898b8');b.sph(110,-gy+40,-s.hz-70,16,8,16,8,4,'#586078','#8898b8')},
 pier(b,s,gy,far){
  /* crates, barrels, rods, a bench */
  for(const p of[[-80,1],[-74,1],[-78,-1],[40,1],[10,-1]]){crate(b,p[0],0,p[1]*(s.hz+5),7)}for(const x of[-30,70])b.box(x,-.6,s.hz+5,22,1.2,9,'#a87848');for(const x of[-80,-74,40])b.box(x,-.6,s.hz+5,10,1.2,9,'#a87848');b.box(-78,-.6,-s.hz-5,12,1.2,9,'#a87848');b.box(10,-.6,-s.hz-5,12,1.2,9,'#a87848');
  barrel(b,-28,0,s.hz+5);barrel(b,-22,0,s.hz+6,'#4868d8');barrel(b,74,0,s.hz+5,'#a83028');
  for(const x of[-50,-10,30,66])b.cyl(x,8,-s.hz-1.5,.3,.2,16,4,'#3a2414');
  /* the lighthouse, the boats' moorings, the far town */
  b.cyl(-300,-gy,-300,26,16,130,10,'#f4f4f4','#ffffff');b.cyl(-300,-gy+40,-300,23.6,20.6,24,10,'#e83030','#f86050');b.cyl(-300,-gy+130,-300,12,12,14,8,'#fff8c0');b.cyl(-300,-gy+144,-300,16,0,14,8,'#383040');b.sph(-300,-gy-6,-300,60,14,60,8,4,'#485868','#687888');
  for(const p of[[-60,-80],[60,90],[150,-70]])b.cyl(p[0],-gy,p[1],1.6,1.6,gy+2,5,'#5a3a26');
  far(22,360,400,(x,z,r)=>{if(z>0)b.box(x,-gy+10+r()*14,z,30,30+r()*20,30,'#583848','#885868')});
  /* the shop's roof clutter and nets */
  b.box(s.hx+20,36,-20,10,10,10,'#888098');for(let i=0;i<5;i++)b.sph(s.hx+7,6+i*4,18,1.6,1.6,1.6,5,3,i%2?'#e83030':'#f4f4f4')},
 lanes(b,s,gy,far){
  /* ball returns, seats, the shoe counter, the arcade */
  for(const sz of[-1,1]){b.box(s.hx-30,2,sz*(s.hz+6),40,4,5,'#402858','#7048a0');for(let i=0;i<4;i++)b.sph(s.hx-44+i*7,6.4,sz*(s.hz+6),2.6,2.6,2.6,7,5,['#e83030','#4868d8','#58c048','#f8d030'][i])}
  for(let i=0;i<6;i++){b.box(s.hx+40,15,-110+i*44,10,6,24,['#e86a5a','#f8a020'][i%2],'#f8c8a0');b.box(s.hx+46,20,-110+i*44,3,12,24,['#e86a5a','#f8a020'][i%2])}
  b.box(s.hx+78,22,-60,10,20,80,'#402858','#7048a0');for(let i=0;i<6;i++)for(let j=0;j<3;j++)b.box(s.hx+86,16+j*7,-92+i*13,6,5,9,j%2?'#281838':'#503070');
  for(let i=0;i<4;i++){b.box(s.hx+78,24,40+i*18,12,26,12,['#4868d8','#e83030','#58c048','#f8a020'][i],'#181018');b.box(s.hx+71.6,30,40+i*18,.6,9,8,'#88f0c0')}
  /* the snack bar's stools, and trophies nobody won */
  for(let i=0;i<5;i++){b.cyl(s.hx+62,12,150+i*12,.8,.8,8,5,'#c8c8d0');b.cyl(s.hx+62,20,150+i*12,3.4,3.4,1.6,8,'#e83030')}
  for(let i=0;i<5;i++){b.cyl(-s.hx-9.4,52+((i*3)%2),-70+i*8,1.2,2,5,6,'#f8d030','#fff0a0')}}};

/* ---------------- the life in them ---------------- */
function stageLife(id,s,K2,camA){CROWD.length=0;const fn=LIFE[id];if(!fn)return;const f3=LIFE3[id];const gy=K2.gy,t=time;
 const ed=RN.eye?Math.hypot(RN.eye[0],RN.eye[2])+12:1e9,fa=(x,z)=>{const d=Math.hypot(x,z);return camA===undefined||d<=20||d>ed?1:clamp((Math.abs(wrapA(Math.atan2(x,z)-camA))-.95)/.4,0,1)},hid=(x,z)=>fa(x,z)<.5;
 const busy=c=>(FT.on&&FT.f&&FT.f.some(f=>f.ch.id===c))||G.p.some(p=>p.ch&&p.ch.id===c&&(G.scr==='vs'||G.scr==='stage'));
 const H={s,gy,t,hid,
  sign(lines,bg,fg,x,y,z,w,h,yaw,add,tw,th){yaw=yaw||0;if(hid(x,z)||(RN.eye[0]-x)*Math.sin(yaw)+(RN.eye[2]-z)*Math.cos(yaw)<0)return;const k=id+'|'+[].concat(lines).join('|')+bg;drawSign(SIGN[k]||(SIGN[k]=signTex(lines,bg,fg,tw||256,th||64)),x,y,z,w,h,yaw||0,add)},
  /* somebody watching. Nobody watches a fight they are in. */
  who(c,x,y,z,yaw,st,sc,tint,key){const va=fa(x,z);if(va<.03||(!tint&&busy(c)))return;const ch=CHX[c]||XCH[c];if(!ch)return;const w=crowdAct(c,x,y,z,yaw||0,st||'idle',tint,sc||1);drawFighter({id:'bg'+(key||c),ch,x,y,z,yaw:w[0],st:w[1],t:t%4,vis:va<1?.35+.65*va:1},{noshadow:true,scale:sc||1,c:tint})},
  ob(k,x,y,z,yaw,sc){if(hid(x,z))return;mPush();mT(x,y,z);mRY(yaw||0);mS(sc||1);draw(OBJ[k]);mPop()},
  cube(x,y,z,w,h,d,c,yaw,rz){if(hid(x,z))return;mPush();mT(x,y,z);mRY(yaw||0);if(rz)mRZ(rz);mS(w,h,d);draw(MESH.cube,{c:hex(c)});mPop()},
  ball(x,y,z,r,c,ry){if(hid(x,z))return;mPush();mT(x,y,z);mS(r,ry||r,r);draw(MESH.sph,{c:hex(c)});mPop()},
  sp(x,y,z,sz,c,a,glow,sy){if(!hid(x,z))sprite(x,y,z,sz,c,a,glow!==false,sy)}};fn(H);if(f3)f3(H)}
const LIFE={
 garden(H){const{s,gy,t}=H;
  H.sign(["ERIN'S BEDS"],'#f4f4f4','#3c8840',0,13,-s.hz-3.4,44,8,0,0,256,48);H.sign(['A SLOW DAY','IS A GOOD DAY'],'#f0d890','#7a5a38',-s.hx-47.6,-gy+16,-20,30,12,1.5708);
  H.sign(['THE BEANSTALK','one seed. very up.'],'#3c8840','#f4f4f4',290,30,-236,60,22,0);
  for(let i=0;i<9;i++){const a=t*.5+i*1.9,x=Math.sin(a*.7+i)*(s.hx+30),z=Math.cos(a*.5+i*2)*(s.hz+26);H.sp(x,10+Math.sin(t*3+i)*4+i,z,2.2+Math.abs(Math.sin(t*14+i))*1.2,[[1,.6,.8],[1,.9,.4],[.7,.8,1]][i%3],.9,false)}
  for(let i=0;i<3;i++){const a=t*.8+i*2.1;H.sp(-s.hx-28-i*10+Math.sin(a*3)*5,-gy+14+Math.cos(a*4)*3,-58+Math.sin(a*2)*5,1.2,[1,.85,.2],.9,false)}
  H.who('mama',s.hx+20,-gy,10,-1.5708,'idle');H.who('ruby',s.hx+22,-gy,-14,-1.5708,'win');
  const w=Math.sin(t*.5)*40;H.ob('sprout',w,-gy,s.hz+38,w>0?1.57:-1.57,1)},
 hearth(H){const{s,gy,t}=H;
  const fl=Math.sin(t*11);H.sp(s.hx+15,7+fl*.6,0,14+fl*2,[1,.6,.22],.95);H.sp(s.hx+14,10,0,60,[1,.5,.2],.2);H.sp(s.hx+13,7,0,5+Math.sin(t*5),[.9,.9,1],.3,false);
  for(let i=0;i<9;i++){const u=Math.sin(t*2+i*.9)*.5+.5;H.sp(-64+i*16,44-Math.abs(i-4)*1.5,-s.hz-6,5+u*2,[1,.85,.4],.6+u*.3);H.sp(-64+i*16,44-Math.abs(i-4)*1.5,s.hz+6,5+u*2,[1,.7,.3],.6+u*.3)}
  for(let i=0;i<14;i++){const u=(t*.12+i*.31)%1,a=i*2.4;H.sp(Math.sin(a)*(40+i*5),u*90,Math.cos(a)*(40+i*5),1.6,[1,.8,.5],.5*(1-u))}
  H.sign(['HOME'],'#5a3a26','#f8d880',0,26,-s.hz-25,40,12,0,0,128,48);
  H.who('thorn',-22,0,s.hz+20,3.1416,'idle');H.who('ranger',10,0,s.hz+20,3.1416,'win');H.who('derek',-s.hx-22,8,0,1.5708,'idle',.9)},
 vault(H){const{s,gy,t}=H;
  for(let i=0;i<9;i++){const a=t*.25*(i%2?1:-1)+i*.7,R=80+i*14;H.sp(Math.sin(a)*R,-gy-1,Math.cos(a)*R,5,[1,.7,.3],.8)}
  for(let i=0;i<4;i++){const p=[[-88,10],[92,-30],[20,84],[-30,-80]][i];H.sp(p[0],-gy+12,p[1],12+2*Math.sin(t*3+i),[1,.85,.3],.35)}
  for(let i=0;i<5;i++){const x=-140+i*70,z=-120+((i*67)%200);H.sp(x,90,z,26,[.6,.85,1],.07,true,220)}
  for(let i=0;i<3;i++){const a=i*2.3+1,R=96+i*12,bob=Math.sin(t*1.1+i)*1.4;H.cube(Math.sin(a)*R,-gy+3+bob,Math.cos(a)*R,9,7,9,'#a87848',t*.1+i)}
  H.sp(0,36,-172,30+4*Math.sin(t*1.5),[1,.85,.4],.3)},
 core(H){const{s,gy,t}=H;
  H.sp(0,-gy+8,0,90+14*Math.sin(t*2.2),[1,.5,.15],.5);H.sp(0,-gy+8,0,40+8*Math.sin(t*4.4),[1,.9,.5],.5);
  for(let i=0;i<10;i++){const a=i*.63,R=250+((i*31)%60),u=(t*.4+i*.23)%1;H.sp(Math.sin(a)*R,120-u*130,Math.cos(a)*R,14,[1,.5,.15],.7,true,40)}
  for(let i=0;i<12;i++){const a=i/12*6.2832+.26,R=s.r+34;H.sp(Math.sin(a)*R,-gy+20+((i*7)%4)*2,Math.cos(a)*R,4+Math.sin(t*3+i),[1,.6,.2],.8)}
  for(let i=0;i<8;i++){const a=i*.9+t*.03,R=120+((i*47)%90),pp=Math.max(0,Math.sin(t*1.3+i*2));H.sp(Math.sin(a)*R,-gy+2+pp*14,Math.cos(a)*R,10*pp,[1,.7,.2],.8*pp)}},
 sunkeep(H){const{s,gy,t}=H;
  H.sign(['SUNKEEP','a nicer game leaked in here'],'#c03030','#fff8c0',0,-gy+84,-267,54,18,0,0,512,128);
  /* the mill */
  for(let i=0;i<4;i++){const a=t*.7+i*1.5708;H.cube(-330+Math.cos(a)*24,-gy+84+Math.sin(a)*24,238,46,5,1,'#f4ead8',0,a)}
  for(let i=0;i<7;i++){const a=t*.35+i*.9,R=200+i*18;H.sp(Math.sin(a)*R,150+i*9+Math.sin(t*2+i)*5,Math.cos(a)*R-100,4,[.15,.12,.12],.9,false,1.6)}
  for(let i=0;i<5;i++){const u=(t*.2+i*.2)%1;H.sp(-120+i*60,-gy+16+u*40,96+((i*37)%50),8+u*10,[.9,.9,.9],.3*(1-u),false)}
  for(const sx of[-1,1])H.sp(sx*(s.hx-4),16,-s.hz-3,7+Math.sin(t*9+sx),[1,.65,.25],.9);
  H.who('bibi',-70,8,-300,0,'idle',1.6);H.who('erin',-150,-gy,84,2.6,'idle')},
 lantern(H){const{s,gy,t}=H;
  H.sp(-340,330,-420,90,[.9,.95,1],.95);H.sp(-340,330,-420,220,[.6,.7,1],.2);
  for(let i=0;i<16;i++){const a=t*.3+i*1.3,R=s.r+10+((i*23)%50);H.sp(Math.sin(a+Math.sin(t+i))*R,4+((i*7)%20)+Math.sin(t*2+i)*3,Math.cos(a)*R,2,[.8,1,.5],.5+.5*Math.sin(t*4+i*2))}
  for(let k=0;k<14;k+=3){const a=1.2+k*.22,R=s.r+26+k*15;H.sp(Math.sin(a)*R+8,8-k*5.4,Math.cos(a)*R,10,[1,.85,.4],.7)}
  for(let i=0;i<6;i++){const a=t*2+i,R=30+i*4;H.sp(Math.sin(a)*R,84+Math.cos(a*1.3)*20,-250+Math.cos(a)*R,2.4,[1,.95,.8],.8,false)}
  const u=(t*.07)%1;if(u<.12)H.sp(400-u*5000,360-u*900,-500,6,[1,1,1],1,true);
  H.sp(-134,-36,90,8,[1,.85,.4],.7);
  H.who('elder',-8,0,-s.r-26,0,'idle');H.who('corbin',10,0,-s.r-26,0,'idle')},
 stand(H){const{s,gy,t}=H;
  H.sign(['TOMATOES','2 FOR $5'],'#f4f4f4','#c83030',-34,24,-s.hz-6.6,22,12,0,0,256,128);H.sign(['$1','(face: 60c)'],'#f0d890','#3a2414',34,24,-s.hz-6.6,18,10,0,0,256,128);
  /* the road */
  for(let i=0;i<3;i++){const sp=[150,-120,95][i],x=((t*sp+i*500)%1400+1400)%1400-700;H.ob(i===1?'van':'car',x,-gy,s.hz+50+i*22,sp>0?1.5708:-1.5708,i===1?1.1:1)}
  for(let i=0;i<5;i++){const a=t*.4+i*1.3;H.sp(-250+Math.sin(a)*60,-gy+90+i*8,-240+Math.cos(a)*40,3.4,[.12,.1,.1],.9,false,1.4)}
  for(let i=0;i<4;i++){const u=(t*.15+i*.25)%1;H.sp(-190,-gy+100+u*60,-250,10+u*16,[.92,.92,.92],.25*(1-u),false)}
  H.who('trish',-s.hx-12,10,-12,1.5708,'idle');H.who('saphhy',-s.hx-12,10,12,1.5708,'win');H.who('beef',s.hx+18,-gy,26,-1.5708,'idle')},
 gas(H){const{s,gy,t}=H;
  H.sign(['REGULAR 9.99','AIR  FREE'],'#101018','#fff8c0',s.hx+37.8,70,30,26,26,-1.5708,.15,256,256);
  H.sign(['ROLLER DOGS'],'#f8d030','#c83030',60,30,-248.5,50,10,0,0,256,48);H.sign(['ICE'],'#e8f0f8','#4868d8',-70,-gy+12,-237.6,14,8,0,0,128,64);
  H.sign(['FOR A BAD TIME','CALL THE MAYOR'],'#285838','#f4f4f4',96,-gy+9,-231.6,22,10,0,0,256,128);
  const fk=Math.sin(t*23)>-.3||Math.sin(t*3.1)>0;if(fk)H.sign(['OPEN'],'#101018','#ff4060',-104,30,-248.5,26,10,0,.3,128,48);
  for(let i=-2;i<=2;i++){const on=i!==1||Math.sin(t*17)>0;if(on)H.sp(i*40,82,-s.hz+22,14,[1,1,.85],.5)}
  for(let i=0;i<10;i++){const a=t*3+i*1.7;H.sp((i%5-2)*40+Math.sin(a)*6,76+Math.cos(a*1.3)*4,-s.hz+22+Math.cos(a)*6,1.4,[1,1,.8],.8,false)}
  for(let x=-400;x<=400;x+=100)H.sp(x,-gy+56,s.hz+99,16,[1,.8,.5],.5);
  const cx=((t*130)%1600)-800;H.ob('car',cx,-gy,s.hz+84,1.5708,1);H.sp(cx+14,-gy+5,s.hz+84,10,[1,1,.8],.6);
  H.ob('van',-s.hx-44,-gy,24,.4,1.1);H.ob('cone',-s.hx-22,-gy,34,0,1);
  H.who('gary',s.hx+24,-gy,-12,-1.5708,'idle');H.who('hank',-s.hx-26,-gy,2,1.5708,'idle');H.who('vern',s.hx+26,-gy,10,-1.5708,'win')},
 hall(H){const{s,gy,t}=H;
  H.sign(['THE MAYOR'],'#3a2a68','#f8d030',0,3.6,-s.hz-17.8,26,6,0,0,256,48);H.sign(['ALSO GLENN'],'#f4f4f4','#3a2a68',0,-1.4,-s.hz-17.8,18,4,0,0,256,48);
  H.sign(['VOTE','(AGAIN)'],'#e86a5a','#ffffff',s.hx+30,20,-19.6,18,14,0,0,256,128);
  H.sign(['Q: what is the Dome for','SAFE.'],'#f4f4f4','#3a2a68',-s.hx-34,18,60,44,16,0,0,512,128);
  H.sign(['TEMPORARY'],'#f8d030','#181018',0,5,s.hz+14.6,40,7,0,0,256,48);
  for(let i=0;i<8;i++){const a=t*.6+i*.8,R=s.hx+50+i*6;H.sp(Math.sin(a)*R,34+i*4+Math.sin(t*3+i)*3,Math.cos(a)*R,2.8,[.9,.9,.95],.9,false,1.2)}
  const a=t*.5;H.sp(Math.sin(a)*240,-gy+2,Math.cos(a)*240,70,[1,1,.8],.14);H.sp(s.hx+34,10+((t*8)%14),6,7,[.9,.9,.95],.2,false);
  H.who('todd',-s.hx-22,0,-24,1.5708,'idle');H.who('pappy',s.hx+22,0,22,-1.5708,'idle');H.who('glenn',10,0,s.hz+30,3.1416,'win')},
 data(H){const{s,gy,t}=H;
  H.sign(['PATCHING'],'#f8a020','#181018',-40,34,-s.hz-9.4,30,6,0,.1,256,48);H.sign(['SHIP IT'],'#101828','#40ff80',40,34,-s.hz-9.4,28,6,0,.2,256,48);
  H.sign(['SINCE DAY 1'],'#101828','#88c8f0',0,34,s.hz+9.4,34,6,3.1416,.1,256,48);H.sign(['LEAK'],'#f8d030','#181018',s.hx+9.2,12,-s.hz+10,10,5,-1.5708,0,128,48);
  const u=(t*1.4)%1;H.sp(s.hx-9,46-u*42,-s.hz+9,1.6,[.6,.85,1],.9,false,3);if(u>.9)H.sp(s.hx-9,5,-s.hz+9,6,[.6,.85,1],.5,false);
  for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*(s.hx+16),z=sz*(s.hz+16);for(let k=0;k<3;k++)H.cube(x,28.6,z,12,.6,2,'#182030',t*7+k*1.047+sx)}
  for(let i=0;i<6;i++){const u2=(t*.5+i*.17)%1;H.sp(-60+i*24,2+u2*30,(i%2?1:-1)*(s.hz-4),6+u2*8,[.6,.8,1],.14*(1-u2),false)}
  for(const sx of[-1,1])for(let i=0;i<8;i++){const z=((t*60+i*40)%300)-150;H.sp(sx*40,68,z,3,[.3,1,.6],.8)}
  H.who('cache',36,40,-s.hz-16,0,'win');H.who('zeke',-36,40,-s.hz-16,0,'idle');H.who('feed',0,40,s.hz+16,3.1416,'idle')},
 pier(H){const{s,gy,t}=H;
  H.sign(['FISHING','(no fish)'],'#f4e8c0','#285878',-s.hx+30,12,-s.hz-1.6,24,12,0,0,256,128);H.sign(['HIGH TIDE'],'#285878','#f4f4f4',20,10,-s.hz-1.6,20,5,0,0,256,48);
  H.sign(['dale was here'],'#a87848','#3a2414',-77,3.6,s.hz+8.6,7,2.4,0,0,256,48);
  /* the light turns */
  const a=t*.9;H.sp(-300,-gy+137,-300,26,[1,.95,.7],.9);for(let k=1;k<7;k++)H.sp(-300+Math.sin(a)*k*34,-gy+137,-300+Math.cos(a)*k*34,22+k*5,[1,.95,.7],.16);
  /* boats */
  for(let i=0;i<3;i++){const p=[[-60,-84],[60,94],[150,-74]][i],bob=Math.sin(t*1.2+i*2)*1.2,rk=Math.sin(t*.9+i)*.06;H.cube(p[0]+10,-gy+2.4+bob,p[1],22,4,9,['#e86a5a','#4888b0','#f4f4f4'][i],.2*i,rk);H.cube(p[0]+10,-gy+4.6+bob,p[1],18,.8,7,'#5a3a26',.2*i,rk)}
  H.who('hank',-50,-gy+3+Math.sin(t*1.2)*1.2,-84,1.2,'idle',.9);
  for(let i=0;i<7;i++){const b2=t*.5+i*1.1,R=90+i*20;H.sp(Math.sin(b2)*R,40+i*6+Math.sin(t*2+i)*4,Math.cos(b2*.8)*R,3.4,[.96,.96,.96],.95,false,1.3)}
  for(let i=0;i<8;i++){const x=((t*14+i*130)%900)-450;H.sp(x,-gy+2.2,(i%2?1:-1)*(60+i*22),26,[.85,.95,1],.2,false,2)}
  const j=(t*.23)%1;if(j<.2)H.sp(-120+j*60,-gy+2+Math.sin(j*15.7)*14,-110,4,[.7,.8,.9],.9,false);
  H.who('merv',s.hx+16,0,-18,-1.5708,'idle')},
 lanes(H){const{s,gy,t}=H;
  H.sign(['TRIVIA NITE'],'#f8d030','#402858',-s.hx-9.4,24,-90,50,9,1.5708,.1,256,48);H.sign(['BRICK   0 0 0','MORT   ???'],'#101018','#40ff80',-s.hx-9.4,62,70,60,16,1.5708,.2,256,96);
  H.sign(['DRAIN DADDIES'],'#101018','#ff60c0',-s.hx-9.4,62,-70,60,9,1.5708,.2,256,48);H.sign(['LOST SOCK'],'#f4f4f4','#402858',s.hx+72.8,36,-60,26,6,-1.5708,0,256,48);
  H.sign(['THE GUTTER','we go deep'],'#402858','#f8d030',s.hx+56,34,180,50,16,-1.5708,.1,256,128);
  /* somebody is bowling on the other lanes */
  for(const sz of[-1,1])for(let l=0;l<2;l++){const z=sz*(s.hz+10+l*84+42+((l*2+sz)*5)),u=((t*.35+l*.4+sz*.2)%1+1)%1;if(u<.75){const x=s.hx-10-u/.75*(s.hx*2-22);H.ball(x,2.6,z+Math.sin(u*9)*((l+sz)%2?6:1),2.6,['#e83030','#4868d8','#58c048','#9070d0'][l*2+(sz>0?1:0)])}}
  for(let i=0;i<4;i++)H.sp(s.hx+71,30,40+i*18,10,[.5,1,.8],.35+.2*Math.sin(t*6+i*2));
  const d=t*.8;for(let i=0;i<12;i++){const a=d+i*.52;H.sp(Math.sin(a)*70,1,Math.cos(a)*30,6,[[1,.4,.8],[.4,.8,1],[1,.9,.4]][i%3],.25)}
  H.ball(0,84,0,6,'#e8e8f0');H.sp(0,84,0,22,[1,1,1],.25+.1*Math.sin(t*5));
  H.who('volt',s.hx+40,12,-22,-1.5708,'win');H.who('desmond',s.hx+40,12,22,-1.5708,'idle');H.who('gary',s.hx+40,12,66,-1.5708,'idle')},

 prison(H){const{s,gy,t}=H;
  H.sign(["WE'RE THE LANDLORDS HERE.",'REMEMBER THAT.'],'#e8e8f0','#14161c',0,52,-s.hz-44.4,150,24,0,.05,512,128);
  H.sign(['WE ARE IN CHARGE HERE.'],'#14161c','#e8e8f0',s.hx+48.4,40,0,100,12,-1.5708,.05,512,64);
  H.sign(['BLOCK A'],'#f8d030','#14161c',-96,10,-s.hz-44.4,24,7,0,0,128,48);H.sign(['BLOCK B'],'#f8d030','#14161c',-s.hx-48.4,10,-50,24,7,1.5708,0,128,48);H.sign(['BLOCK C'],'#f8d030','#14161c',s.hx+48.4,10,-50,24,7,-1.5708,0,128,48);
  H.sign(['YARD TIME IS OVER'],'#c83030','#f4f4f4',0,26,s.hz+2.2,40,6,3.1416,0,256,48);
  /* searchlights */
  let k=0;for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*(s.hx+18),z=sz*(s.hz+18),a=t*(.5+k*.13)+k*1.7,lx=Math.sin(a)*50*(k%2?1:.6),lz=Math.cos(a*1.3)*34;k++;
   H.sp(x-sx*6,61,z-sz*6,12,[1,1,.85],.9);sprite(lx,1,lz,44,[1,1,.8],.16,true);for(let j=1;j<5;j++)H.sp(lerp(x,lx,j/5),lerp(61,1,j/5),lerp(z,lz,j/5),14+j*5,[1,1,.8],.05);
   if(Math.sin(t*6+k)>0)H.sp(x,76,z,6,[1,.15,.1],.9)}
  for(const sx of[-1,1]){H.sp(sx*40,71,-s.hz-7,30,[.9,.95,1],.5);H.sp(sx*40,40,-s.hz-7,90,[.8,.9,1],.06)}
  for(let i=0;i<10;i++){const a=t*4+i*2.1;H.sp(Math.sin(a)*8+(i%2?40:-40),70+Math.cos(a*1.4)*5,-s.hz-7+Math.cos(a)*6,1.2,[1,1,.9],.8,false)}
  H.who('gvir',-8,18,-s.hz-9,0,'taunt',1.1);H.who('trump',10,18,-s.hz-9,0,'idle',1.1);H.who('bibi',-s.hx-18,54,-s.hz-18,.8,'idle',.9);
  /* ---- the riot ---- */
  const I=['inmate1','inmate2','inmate3'],pulse=Math.max(0,Math.sin(t*5));
  /* running the wall tops */
  for(let i=0;i<5;i++){const sz=i%2?1:-1,ph=t*(.55+i*.09)+i*2.1,x=Math.sin(ph)*(s.hx-8);H.who(I[i%3],x,14,sz*(s.hz+2.5),Math.cos(ph)>0?1.5708:-1.5708,'idle',.9,null,'run'+i)}
  /* on the side walls, giving their opinion of the fight */
  for(let i=0;i<4;i++){const sx=i%2?1:-1,z=-26+((i/2)|0)*44,hop=Math.abs(Math.sin(t*6+i*1.7))*3;H.who(I[(i+1)%3],sx*(s.hx+2.5),14+hop,z,-sx*1.5708,i%3?'win':'taunt',.9,null,'yell'+i)}
  /* one of them has had enough */
  H.who('inmate2',-52,14.5,-s.hz-2.5,1.2,'ko',.9,null,'nap');
  /* a guard, not winning, behind the minister */
  {const ph=t*1.5,gx=Math.sin(ph)*17,d=Math.cos(ph)>0?1:-1;H.who('guard',gx,18,-s.hz-17,d*1.5708,'idle',.95,null,'grd');H.who('inmate1',gx-d*8,18,-s.hz-17,d*1.5708,'idle',.95,null,'chs')}
  /* arms through the bars, and whatever was in the cell */
  for(let r=0;r<4;r++)for(let i=0;i<10;i++){if((i*3+r*5)%4)continue;const x=-107+i*22,y=10+r*17,w=Math.sin(t*9+i*2+r);H.cube(x+w*2.4,y+Math.abs(w)*1.5,-s.hz-42.6,1.3,1.3,5,'#f86a10',w*.5);if((i+r)%3===0){const u=(t*.6+i*.37+r*.2)%1;H.sp(x,y+4+u*18,-s.hz-43,6+u*10,[1,.55,.15],.8*(1-u));H.sp(x,y+18+u*30,-s.hz-43,10+u*16,[.2,.2,.22],.5*(1-u),false)}}
  for(const sx of[-1,1])for(let r=0;r<4;r++)for(let i=0;i<5;i++){if((i*5+r*3)%3)continue;const w=Math.sin(t*8+i*3+r+sx);H.cube(sx*(s.hx+47),10+r*17+Math.abs(w)*1.5,-57+i*22+w*2.4,5,1.3,1.3,'#f86a10')}
  /* things coming over the wall */
  const TH=['can','bottle','chair','box','page','cone','rock','can','bottle'];
  for(let k=0;k<9;k++){const u=(t*(.38+k*.03)+k*.37)%1,a0=k*2.4+((t*(.38+k*.03)+k*.37)|0)*1.9,a1=a0+2.6+k*.3,x0=Math.sin(a0)*(s.hx+2),z0=Math.cos(a0)*(s.hz+2),x1=Math.sin(a1)*(s.hx+2),z1=Math.cos(a1)*(s.hz+2);
   H.ob(TH[k],lerp(x0,x1,u),20+Math.sin(u*3.1416)*(34+k*4),lerp(z0,z1,u),t*9+k,k===2||k===8?1:.8)}
  /* toilet paper */
  for(let k=0;k<5;k++){const u=(t*.3+k*.2)%1,a=k*1.4+1,x=Math.sin(a)*(s.hx-10)*(1-u*.6),z=Math.cos(a)*(s.hz+2)*(1-u*1.6),y=18+Math.sin(u*3.1416)*40;for(let j=0;j<6;j++){const v=Math.max(0,u-j*.025),yy=18+Math.sin(v*3.1416)*40;H.sp(Math.sin(a)*(s.hx-10)*(1-v*.6),yy,Math.cos(a)*(s.hz+2)*(1-v*1.6),2.2,[1,1,1],.9-j*.13,false)}}
  /* the barrels are on fire */
  for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*(s.hx+2.5),z=sz*(s.hz+2.5),f=Math.sin(t*11+sx+sz*2);H.sp(x,25+f,z,13+f*2,[1,.6,.2],.95);H.sp(x,26,z,44,[1,.45,.15],.22);for(let k=0;k<3;k++){const u=(t*.3+k*.33+sx*.1)%1;H.sp(x+u*10,30+u*60,z,12+u*24,[.16,.15,.16],.5*(1-u),false)}}
  /* somebody is leaving by the window */
  for(const p of[[-74,0],[62,.4],[106,.7]]){const u=(t*.12+p[1])%1,y=44-u*30;H.cube(p[0],y,-s.hz-42.6,3.6,6,2.6,'#f86a10');H.ball(p[0],y+5,-s.hz-42.6,2,'#c69472')}
  /* gas, alarms, a helicopter */
  for(let i=0;i<8;i++){const u=(t*.1+i*.125)%1,a=i*.8;H.sp(Math.sin(a)*(s.hx+14),8+u*14,Math.cos(a)*(s.hz+14),30+u*30,[.75,.8,.7],.16*(1-u),false)}
  if(pulse>.3){H.sign(['LOCKDOWN'],'#c81010','#ffffff',96,60,-s.hz-44.4,44,10,0,.4,256,64);H.sign(['LOCKDOWN'],'#c81010','#ffffff',-s.hx-48.4,60,30,44,10,1.5708,.4,256,64)}
  sprite(0,70,0,420,[1,.08,.06],.05*pulse,true);
  {const a=t*.55,x=Math.sin(a)*150,z=Math.cos(a)*105,y=124+Math.sin(t*1.3)*6;H.cube(x,y,z,8,7,18,'#22262e',a+1.5708);H.cube(x-Math.sin(a+1.5708)*13,y+1,z-Math.cos(a+1.5708)*13,2,2,12,'#22262e',a+1.5708);H.cube(x,y+5,z,34,.6,2.4,'#888c98',t*26);
   if(Math.sin(t*7)>0)H.sp(x,y-4,z,5,[1,.1,.1],.9);const lx=x*.28+Math.sin(t*1.1)*14,lz=z*.28;sprite(lx,1,lz,54,[.85,.92,1],.2,true);for(let j=1;j<6;j++)H.sp(lerp(x,lx,j/6),lerp(y,1,j/6),lerp(z,lz,j/6),12+j*6,[.85,.92,1],.05)}},

 slop(H){const{s,gy,t}=H;
  H.sign(['SLOP-O-MATIC 9000','data in · slop out'],'#101018','#b6ff00',-170,40,-116,22,14,0,.25,256,128);
  H.sign(['MOUNT DATASET','everything anyone ever posted'],'#ffffff','#6a2ac8',214,60,-190,90,22,0,0,512,128);
  H.sign(['100% REAL PLATFORM','(source: trust me)'],'#ffd400','#101018',0,10,-s.hz-18,60,14,0,0,512,128);
  H.sign(['SLOP COLA','67 aura · warm on purpose'],'#ff2e88','#ffd400',s.hx+28.4,24,-22,18,7,-1.5708,.2,256,96);
  H.sign(['THE WATER IS A JPEG','you can walk on it'],'#19e3ff','#101018',-40,-gy+12,s.hz+44,50,12,3.1416,0,512,128);
  H.sign(['CHURCH OF THE ALGORITHM','like · comment · subscribe · amen'],'#f4f4f4','#19e3ff',-210,-gy+40,134.4,48,10,3.1416,0,512,96);
  H.sign(['AI GENERATED','AI GENERATED','AI GENERATED'],'#101018','#ff2e88',210,-gy+70,161.4,40,18,3.1416,0,256,128);
  H.sign(['MISSING TEXTURE','ERROR: world_final_v2 not found'],'#ff00ff','#101010',-s.hx-24,-gy+26,-30.4,26,7,0,0,512,96);
  /* 67s, drifting */
  for(let i=0;i<6;i++){const a=t*.2+i*1.05,R=150+i*20;H.sign([['67','SKIBIDI','OHIO','AURA','RATIO','NPC'][i]],'#101018',GFAC[i%4],Math.sin(a)*R,60+i*12+Math.sin(t+i)*6,Math.cos(a)*R,24,9,a+1.5708,.3,128,48)}
  /* twelve slop ducks */
  for(let i=0;i<12;i++){const a=i*.52+t*.08,R=96+((i*29)%60),x=Math.sin(a)*R,z=Math.cos(a)*R,y=-gy+2.6+Math.sin(t*1.6+i)*.8;H.ball(x,y,z,3.4,'#ffd400',2.6);H.ball(x+Math.cos(a)*2.6,y+3,z-Math.sin(a)*2.6,1.9,'#ffd400');H.ball(x+Math.cos(a)*4.6,y+2.8,z-Math.sin(a)*4.6,.9,'#ff8020',.5)}
  /* geysers, drips, ooze */
  for(let i=0;i<5;i++){const a=i*1.3+.4,R=92+i*16,u=((t*.25+i*.37)%1);if(u<.3){const h=Math.sin(u/.3*3.1416)*46;H.sp(Math.sin(a)*R,-gy+h/2,Math.cos(a)*R,12,[.96,.88,.7],.7,false,h+6);H.sp(Math.sin(a)*R,-gy+h+4,Math.cos(a)*R,16,[1,.95,.8],.6,false)}}
  for(let i=0;i<12;i++){const u=(t*.3+i*.27)%1,a=i*2.2,R=120+((i*41)%110);H.sp(Math.sin(a)*R,70-u*80,Math.cos(a)*R,3+u*2,[.95,.86,.68],.7*(1-u),false,6)}
  /* the curtain, where the content stops */
  for(let i=0;i<40;i++){const a=i*.157,u=((t*(.2+(i%5)*.05)+i*.37)%1);H.sp(Math.sin(a)*520,300-u*340,Math.cos(a)*520,7,[.3,1,.4],.7*(1-u),true,26)}
  /* the hopper is working */
  const pr=(t*.5)%1;H.sp(-170,76+pr*-14,-130,8,[.7,.5,1],.8);H.sp(-123,28,-130,6+4*Math.sin(t*8),[.96,.88,.7],.8,false);H.sp(-123,28-pr*30,-130,5,[.96,.88,.7],.7*(1-pr),false);
  H.who('algo',-s.hx-42,2,-16,1.5708,'idle');H.who('corbin',-s.hx-38,2,34,1.5708,'win');H.who('nexx',s.hx+34,0,-4,-1.5708,'idle',.9)},

 cinder(H){const{s,gy,t}=H;
  H.sign(['THE AUTHORITY PROVIDES'],'#f4f0e4','#b08820',s.hx+29.8,34,-20,7.6,22,-1.5708,.1,96,256);
  H.sp(s.hx+29,52,-20,7,[1,.82,.25],.95);H.sp(s.hx+28.6,52,-20,2.4,[.1,.08,.05],1,false);
  H.sign(['SEALED BY THE COUNT'],'#e8e4d8','#3a302c',-s.hx-31.6,14,0,16,5,1.5708,0,256,48);
  H.sign(['LIFT ZERO'],'#3a302c','#f8c060',-s.hx-31.6,30,0,16,5,1.5708,.1,256,48);
  H.sign(['RISER 9'],'#f8c060','#2a2220',70,30,-70.8,14,5,0,0,128,48);H.sign(['FREIGHT 3'],'#f8c060','#2a2220',-60,30,-78.8,16,5,0,0,128,48);H.sign(['TIER SIX'],'#2a2220','#f8c060',0,22,-106.6,30,8,0,.1,256,48);
  /* the lift */
  const ly=Math.sin(t*.35)*70+40;H.cube(-s.hx-40,ly,0,14,16,14,'#6a5a50');H.sp(-s.hx-40,ly+3,0,9,[1,.8,.4],.6);
  /* smoke, soot, the furnace breathing */
  const C=[[-200,-30],[210,20],[-40,150],[90,-160]];for(let i=0;i<4;i++)for(let k=0;k<4;k++){const u=(t*.14+k*.25+i*.1)%1;H.sp(C[i][0]+u*20,30+u*110,C[i][1],26+u*40,[.14,.11,.1],.5*(1-u),false)}
  for(let i=0;i<24;i++){const u=(t*.08+i*.137)%1,a=i*2.4,R=30+((i*37)%140);H.sp(Math.sin(a)*R,120-u*150,Math.cos(a)*R,1.6,[.1,.08,.08],.8,false)}
  H.sp(0,-gy+10,0,260+40*Math.sin(t*.9),[1,.4,.1],.3);
  for(let x=-s.hx+8;x<=s.hx;x+=30)for(const z of[-s.hz-1,s.hz+1])H.sp(x,10,z,7,[1,.75,.35],.7);
  for(const sz of[-1,1])for(let i=0;i<10;i++){if(Math.sin(t*.3+i*7+sz)>.2)H.sp(-270+i*60+((i*13)%20),((i%6)-2.5)*34+4,sz*(107+(i%6)*24),8,[1,.75,.35],.35)}
  /* steam off a valve */
  for(let i=0;i<3;i++){const u=(t*.9+i*.33)%1;H.sp(-150+u*14,26+u*10,-66,5+u*10,[.9,.9,.9],.35*(1-u),false)}
  H.who('kael',-8,0,-s.hz-18,0,'idle');H.who('edric',10,0,-s.hz-18,0,'idle')},

 debate(H){const{s,gy,t}=H;
  H.sign(['THE IDIOT DEBATE','day 400. nobody has won.'],'#3a2a68','#f8d030',0,44,-s.r-34,110,26,0,.05,512,128);
  H.sign(['BYRON PAINS','40 feet tall · thinks you are an idiot'],'#16161c','#ffd400',-70,-gy+16,-s.r-40,44,12,0,0,512,128);
  H.sign(['FIGHT HIM WITH WORDS','join the chant'],'#f4f4f4','#3a2a68',70,-gy+16,-s.r-40,44,12,0,0,512,128);
  H.sign(['OHIO BADLANDS','only in Ohio'],'#58a048','#f4f4f4',150,-gy+24,120.8,30,10,3.1416,0,256,96);
  /* the man himself, when he is not in the ring */
  H.who('byron',0,-gy,-s.r-110,0,'idle',4.2);
  /* the crowd has opinions */
  const W=["YOU'RE AN IDIOT!",'YEAH!','WHAT HE SAID','IDIOT!'];
  for(let i=0;i<6;i++){const u=((t*.33+i*.41)%1),a0=[.9,2.6,4.2][i%3]+((i*7)%5-2)*.1,R=s.r+52;if(u<.6)H.sign([W[(i+((t*.33+i*.41)|0))%4]],'#101018','#b6ff00',Math.sin(a0)*R,22+u*22,Math.cos(a0)*R,26,6,a0,.3,256,48)}
  for(const sx of[-1,1])H.sp(sx*(s.r+26),66,-s.r-6,34,[1,1,.9],.4);
  for(const a of[1.75,3.4,5.1])if(Math.sin(t*5)>0)H.sp(Math.sin(a)*(s.r+20),11,Math.cos(a)*(s.r+20),3,[1,.1,.1],.9);
  /* tumbleweed */
  const tx=((t*40)%700)-350;H.ball(tx,-gy+4+Math.abs(Math.sin(t*4))*5,150,4.4,'#a88848');
  H.who('kyron',26,-gy+6,-s.r-34,0,'idle');H.who('bobbys',-26,-gy+6,-s.r-34,0,'win')},

 studio(H){const{s,gy,t}=H;
  const on=Math.sin(t*3)>-.6;H.sign(['ON AIR'],on?'#e01828':'#400810','#ffffff',0,70,-s.hz-43.4,40,11,0,on?.35:0,256,64);if(on)H.sp(0,70,-s.hz-42,70,[1,.15,.2],.16);
  H.sign(['STALE & UNFIT','the high value podcast · 3 hours · no edits'],'#4868d8','#ffffff',-62,46,-s.hz-43.2,56,16,0,.2,512,128);
  H.sign(['THE SCREWDRIVER PODCAST','how screwed are you?'],'#101018','#ff2e88',62,46,-s.hz-43.2,56,16,0,.25,512,128);
  H.sign(['THE RATCHET REPORT'],'#e85838','#ffffff',s.hx+43.4,56,-40,50,9,-1.5708,.15,512,64);
  H.sign(['THIS FALL SPONSORED BY','a mattress'],'#f4f4f4','#101018',-s.hx-43.4,56,40,50,13,1.5708,0,512,128);
  H.sign(['LIVE'],'#e01828','#ffffff',s.hx+43.4,72,30,16,7,-1.5708,.3,128,48);
  /* chat */
  const CH2=['first','is this real?','67 67 67','NPC NPC NPC','gang gang','W','L + RATIO','sent a rose'];for(let i=0;i<5;i++){const j=((t*1.2)|0)+i;H.sign([CH2[j%8]],'#181020',GFAC[j%4],-s.hx-43.4,12+i*7,-36,32,6,1.5708,.15,256,48)}
  /* fifteen notification bells, and reactions floating up off the set */
  for(let i=0;i<15;i++){const a=i*.42+t*.1,R=s.hx+16+((i*17)%20);H.ob('bello',Math.sin(a)*R,34+((i*13)%30)+Math.sin(t*2+i)*2,Math.cos(a)*R*.8,t+i,.8)}
  for(let i=0;i<8;i++){const u=(t*.25+i*.125)%1;H.ob('heart',-30+i*9+Math.sin(u*9+i)*4,16+u*50,-s.hz-24,t*2+i,.5*(1-u*.6))}
  /* ring light, tally lights, softboxes */
  if(!H.hid(0,s.hz+30)){mPush();mT(0,30,s.hz+30);mRX(1.5708);mS(13,1,13);drawT(MESH.ring,{c:[1,1,.95],a:.9,unlit:true,nocull:true,glow:true});mPop()}
  for(const p of[[-s.hx-18,s.hz+18],[s.hx+18,s.hz+18],[0,s.hz+24]])if(Math.sin(t*4+p[0])>0)H.sp(p[0],18.5,p[1],3,[1,.1,.1],.95);
  for(const sx of[-1,1])H.sp(sx*(s.hx+20),50,-s.hz-10,44,[1,.96,.86],.3);
  for(let i=0;i<10;i++)H.sp(-80+((i*37)%161),76,i%2?-30:30,10,[[1,.5,.8],[.5,.8,1],[1,.9,.6]][i%3],.5);
  H.who('kyron',-14,4,-s.hz-30,0,'idle');H.who('ratchet',14,4,-s.hz-30,0,'idle');H.who('bobbys',s.hx+24,6,4,-1.5708,'idle');H.who('byron',s.hx+24,6,22,-1.5708,'win')},

 cellar(H){const{s,gy,t}=H;
  H.sign(['the house always wins.','the house is mort.'],'#3a2414','#f8d030',0,40,-s.r-48,70,18,0,.1,512,128);
  H.sign(["MORT'S OTHER WORK",'the cellar of gold. by appointment.'],'#160e04','#f4ead8',-90,26,-184.6,60,14,0,0,512,128);
  /* WHEEL OF FORTUNE* (*his) */
  const wx=s.r+36.6,wy=40;H.sign(['WHEEL OF','FORTUNE*'],'#c83030','#f8d030',wx,64,10,30,12,-1.5708,.1,256,128);H.sign(['*his'],'#160e04','#f4ead8',wx,20,10,10,4,-1.5708,0,128,48);
  for(let i=0;i<8;i++){const a=t*1.1+i*.785;H.cube(wx,wy+Math.sin(a)*8,10+Math.cos(a)*8,1,5,5,['#c83030','#f8d030','#f4f4f4','#285838'][i%4],0,0)}H.ball(wx-.6,wy,10,2,'#f8d030');
  /* candles, and what is in the jars */
  for(const sx of[-1,1]){const f=Math.sin(t*10+sx);H.sp(sx*24,16+f*.3,-s.r-26,5+f,[1,.75,.3],.95);H.sp(sx*24,16,-s.r-26,26,[1,.6,.2],.2)}
  for(const p of[[0,-184,1],[0,184,1],[-184,0,0],[184,0,0]])for(let i=0;i<11;i+=2){const j=(i*3+((t*.2)|0))%4,pu=.4+.4*Math.sin(t*2+i+p[0]);H.sp(p[0]+(p[2]?(i-5)*13:0),-5+j*20,p[1]+(p[2]?0:(i-5)*13),7,[.6,.9,1],pu)}
  /* gold glints, coins falling, the pit */
  for(let i=0;i<26;i++){const a=i*2.4,R=90+((i*37)%80),tw=Math.max(0,Math.sin(t*3+i*1.7));H.sp(Math.sin(a)*R,-gy+10+((i*13)%60),Math.cos(a)*R,5*tw,[1,.95,.6],tw)}
  for(let i=0;i<6;i++){const u=(t*.4+i*.17)%1,a=i*1.1;H.ob('coin',Math.sin(a)*(s.r+26),100-u*120,Math.cos(a)*(s.r+26),t*6+i,.7)}
  H.sp(0,-gy+4,0,150+20*Math.sin(t*1.3),[.8,.15,.1],.3);
  for(let i=0;i<4;i++){const u=(t*.2+i*.25)%1;H.ob('page',Math.sin(i*1.6+u*3)*30,70-u*70,-s.r-30+Math.cos(i+u*4)*8,t+i,.8)}
  H.who('mort',0,10,-s.r-36,0,'idle');H.who('gary',-s.r-34,-gy+24,42,1.5708,'idle',.9)},

 dogpark(H){const{s,gy,t}=H;
  H.sign(['DOG PARK','no Mayors'],'#f4f4f4','#2a6a28',0,13,-s.hz-.8,30,12,0,0,256,128);H.sign(['BAGS'],'#58a048','#f4f4f4',-s.hx-8.4,-gy+12,-52,3,3,1.5708,0,128,64);
  /* every dog is sitting in a circle */
  const T=[[1,.9,.5],[.55,.4,.3],[1.1,1.1,1.1],[.35,.35,.4],[1,.7,.4]];
  for(let i=0;i<5;i++){const x=-60+i*30,z=-s.hz-12,hop=Math.max(0,Math.sin(t*5+i*1.3))*1.4;H.who('beef',x,-gy+hop,z,0,'idle',.8+(i%3)*.12,T[i],'dog'+i)}
  H.who('beef',20,-gy,s.hz+26,3.1416,'idle',1.1);H.who('zeke',-40,-gy,s.hz+24,3.1416,'idle');H.who('saphhy',s.hx+40,-gy+2,44,-1.5708,'win');H.who('trish',s.hx+50,-gy,34,-1.5708,'idle');H.who('louie',-s.hx-14,-gy,-4,1.5708,'idle');
  /* a ball, a frisbee, butterflies, birds */
  const bx=Math.sin(t*.7)*60,bh=Math.abs(Math.sin(t*3.2))*10;H.ball(bx,-gy+1.6+bh,s.hz+12,1.6,'#c8f030');
  const fa=t*.9;H.ball(Math.sin(fa)*(s.hx+30),18+Math.sin(t*1.7)*5,Math.cos(fa)*(s.hz+34),3.4,'#e83030',.5);
  for(let i=0;i<8;i++){const a=t*.5+i*1.9;H.sp(Math.sin(a*.7+i)*(s.hx+26),8+Math.sin(t*3+i)*4+i,Math.cos(a*.5+i*2)*(s.hz+24),2+Math.abs(Math.sin(t*14+i)),[[1,.9,.4],[1,.6,.8],[.8,.9,1]][i%3],.9,false)}
  for(let i=0;i<5;i++){const a=t*.4+i*1.2,R=160+i*20;H.sp(Math.sin(a)*R,90+i*8,Math.cos(a)*R,3.4,[.12,.1,.1],.9,false,1.4)}
  /* the swing */
  const sw=Math.sin(t*1.8)*.5;H.cube(s.hx+40+Math.sin(sw)*0,-gy+22-Math.cos(sw)*14,10+Math.sin(sw)*14,8,1,3,'#e86a5a')},

 tribunal(H){const{s,gy,t}=H;
  H.sign(['H.O.A. TRIBUNAL'],'#3a2a20','#f8d030',0,58,-s.hz-29.2,84,12,0,.05,512,64);
  H.sign(['THE PEOPLE'],'#f4f4f4','#3a2a20',-s.hx-16.8,3,-6,26,5,1.5708,0,256,48);H.sign(['THE MAYOR','(absent)'],'#f4f4f4','#3a2a20',s.hx+16.8,3,-6,26,7,-1.5708,0,256,96);
  H.sign(['HEARING POSTPONED','to after the election'],'#c83030','#f4f4f4',0,34+Math.sin(t*1.3)*.8,-s.hz-28.8,50,12,Math.sin(t*1.3)*.03,0,512,128);
  H.sign(['EXHIBIT A','cigars and champagne'],'#f0d890','#3a2414',s.hx+24,13,-24,16,5,-1.5708,0,256,96);
  const tk=t%60/60*6.2832;H.cube(0,56,-s.hz-28,.6,4.4,.4,'#181018',0,-tk);H.cube(0,56,-s.hz-27.8,.4,3,.4,'#c83030',0,-tk/12);
  for(let i=0;i<3;i++){H.sp(-40+i*40,96,10,26,[1,.9,.7],.3);H.sp(-40+i*40,96,10,8,[1,.95,.8],.9)}
  for(let i=0;i<12;i++){const u=(t*.05+i*.083)%1,a=i*2.4;H.sp(Math.sin(a)*50,90-u*90,Math.cos(a)*30,1.4,[1,.95,.8],.3,false)}
  H.who('edric',0,18,-s.hz-22,0,'idle');H.who('zeke',-s.hx-26,6,-14,1.5708,'idle');H.who('mort',-s.hx-26,6,4,1.5708,'idle');
  H.who('todd',-s.hx-30,7,30,1.5708,'idle');H.who('pappy',-s.hx-22,7,42,1.5708,'idle');H.who('june',-s.hx-34,7,42,1.5708,'win')}};
