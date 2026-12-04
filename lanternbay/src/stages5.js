/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — stages, part five
   Seven places that belong to someone on the roster, each named and
   described in Will's newer games:
     THORNBACK'S HOLLOW   The Seep, Lightswarm 64
     THE ORACLE'S CELLAR  The Seep
     RANGER'S CABIN       The Seep, See One Send One
     BOTTIE'S TOWER       Lightswarm 64
     MARCUS'S GARAGE      Outdoor Cat, See One Send One
     DEREK'S LOT          The Seep, See One Send One
     THE MAYOR'S OFFICE   See One Send One (Bibi's)
   What is in each comes from those games; quoted signs are their words.
   How each is laid out as an arena, the hazards, and the ring out
   captions are ours. The README lists which is which.
   ===================================================================== */
'use strict';
Object.assign(SLOOK,{
 thornhollow:{tex:'dirt',fc:[.86,.78,.7],skirt:'#3a2a1c',gnd:'#1c140c',gy:6,L:[[.3,.85,.4],[1,.86,.6],[.36,.3,.28]],fog:['#140e0a',200,640]},
 oraclecellar:{tex:'stone',fc:[1,.86,.5],skirt:'#3a2408',gnd:'#1c1204',gy:6,wall:['#3a2408','#c8a040',10,4],L:[[.3,.9,.4],[1,.88,.6],[.48,.38,.24]],fog:['#1c1004',220,700]},
 rangercabin:{tex:'grass',fc:[.92,1,.84],skirt:'#5a3a26',gnd:'#4a8a40',gy:4,wall:['#6a4428','#a87048',5,1.6],L:[[.45,.85,.35],[1,.94,.8],[.5,.52,.46]],fog:['#c8e0f0',280,900]},
 bottietower:{tex:'metal',fc:[.7,.78,.92],skirt:'#14161f',gnd:'#0c0e16',gy:130,L:[[.25,.9,.4],[.62,.76,1],[.3,.34,.48]],fog:['#0a0c18',260,900]},
 garage:{tex:'store',fc:[.94,.94,.96],skirt:'#5a5a62',gnd:'#787880',gy:3,wall:['#a8a8a8','#c8c8c8',12,3],L:[[.3,.88,.4],[1,.96,.88],[.5,.5,.52]],fog:['#d8d8e0',260,860]},
 dereklot:{tex:'asphalt',fc:[1,.96,.88],skirt:'#5a5048',gnd:'#5a8a40',gy:3,wall:['#8a6a48','#a88a60',6,1.4],L:[[.5,.8,.3],[1,.9,.74],[.52,.5,.48]],fog:['#f0d8b0',280,940]},
 mayoroffice:{tex:'carpet',fc:[.62,.72,1],skirt:'#283850',gnd:'#141c28',gy:4,wall:['#c8b8a0','#e8dcc8',9,4],L:[[.3,.9,.4],[1,.95,.86],[.48,.48,.54]],fog:['#141824',220,700]}});

Object.assign(DECO,{
 /* THORNBACK'S HOLLOW. The Seep draws it as a ring of rocks round a dark patch; Lightswarm puts it far south, under the roots. */
 thornhollow(b,s,gy,far){
  for(let i=0;i<22;i++){const a=i/22*6.2832,r=s.r+5+(i%3)*2,h=9+(i*7)%8;b.sph(Math.cos(a)*r,h*.4,Math.sin(a)*r,6+(i%2)*2,h,6,6,4,'#6a5a48','#8a7a64')}
  /* roots coming down over it, and the old light at the back */
  for(let i=0;i<9;i++){const a=i/9*6.2832+.2;b.xf(Math.cos(a)*(s.r+24),40,Math.sin(a)*(s.r+24),.5*Math.sin(a),0,-.5*Math.cos(a)).cyl(0,-40,0,3,1.4,90,6,'#4a3424','#6a4a30').rst()}
  b.box(0,90,0,500,8,500,'#1c140c','#2a1e14');
  b.cyl(0,-gy,-s.r-46,14,10,30,8,'#5a4a3a','#7a6a54');b.sph(0,40,-s.r-46,10,10,10,8,6,'#f8d858','#fff6b8');
  /* bones of the bonehounds' dinners, grub holes */
  for(let i=0;i<10;i++){const a=i*2.3,r=s.r+18+(i*11)%30;b.box(Math.cos(a)*r,-gy+1,Math.sin(a)*r,7,1.2,1.2,'#d8ccb8');b.sph(Math.cos(a)*r+3,-gy+1.4,Math.sin(a)*r,1.4,1.4,1.4,5,3,'#e8e0d0')}
  for(let i=0;i<5;i++){const a=i*1.3+.6,r=s.r+34;b.cyl(Math.cos(a)*r,-gy,Math.sin(a)*r,6,5,1,8,'#100a06','#1c140c')}
  far(14,170,260,(x,z,r)=>b.cyl(x,-gy,z,16+r()*10,8,90+r()*20,7,'#3a2a1c','#4a3424'))},

 /* THE ORACLE'S CELLAR (The Seep): a golden throne room, a red runner, gold walls, a room of stopped clocks where the gold would be, and a door with sunlight behind it. */
 oraclecellar(b,s,gy,far){
  b.box(0,.06,0,30,.12,s.hz*2,'#7a1c2c','#a02c3c');
  for(const sx of[-1,1])b.box(sx*(s.hx+16),23,0,6,46,s.hz*2+40,'#3a2408','#c8a040');b.box(0,23,-s.hz-22,s.hx*2+40,46,6,'#3a2408','#c8a040');
  /* his throne at the back */
  b.box(0,4,-s.hz-12,24,8,14,'#c8a040','#fff0b0');b.box(0,18,-s.hz-17,24,28,4,'#c8a040','#fff0b0');for(const sx of[-1,1])b.box(sx*11,10,-s.hz-11,3,8,12,'#a88020','#e8c860');b.box(0,9,-s.hz-12,18,2,10,'#7a1c2c','#a02c3c');
  /* four hundred clocks on the walls, all stopped */
  for(let i=0;i<46;i++){const side=i%2?1:-1,z=-s.hz+4+((i/2)|0)*4.2,y=10+(i*7)%26;b.xf(side*(s.hx+12.8),y,z,0,side*-1.5708,0).cyl(0,0,0,2+(i%3),2+(i%3),.6,10,'#c8a040','#f8f0dc').rst()}
  for(let i=0;i<14;i++){const x=-s.hx+8+i*10,y=12+(i*5)%22;b.xf(x,y,-s.hz-18.8,1.5708,0,0).cyl(0,0,0,2.4+(i%2),2.4+(i%2),.6,10,'#c8a040','#f8f0dc').rst()}
  /* the clock door, with sunlight behind it */
  b.box(0,14,s.hz+20,22,28,2,'#5a3a14','#8a6020');b.box(0,14,s.hz+19,18,24,.4,'#fff6c8');
  for(const sx of[-1,1])for(const sz of[-1,1])b.cyl(sx*(s.hx+8),0,sz*(s.hz+8),3.4,3,40,8,'#c8a040','#fff0b0');
  b.box(0,48,0,s.hx*2+40,4,s.hz*2+40,'#2a1a06','#3a2408')},

 /* RANGER'S CABIN (See One Send One): a log cabin, green roof, and in the yard the tent, the fire, the logs and two stumps. */
 rangercabin(b,s,gy,far,tree){
  const cz=-s.hz-34;for(let i=0;i<9;i++)b.xf(0,-gy+2+i*3.2,cz,0,0,1.5708).cyl(0,-36,0,1.8,1.8,72,7,'#6a4428','#a87048').rst();
  b.xf(0,-gy+36,cz,0,0,0).box(0,6,-9,80,1.6,22,'#2c5c34','#4c8c50').rst();b.xf(0,-gy+36,cz+10,-.55,0,0).box(0,0,0,80,1.6,22,'#2c5c34','#4c8c50').rst();b.xf(0,-gy+36,cz-10,.55,0,0).box(0,0,0,80,1.6,22,'#2c5c34','#4c8c50').rst();
  b.box(0,-gy+10,cz+18.2,10,18,1,'#4a2c18');for(const x of[-22,22])b.box(x,-gy+16,cz+18.2,10,8,.6,'#f8e8a8');b.box(30,-gy+40,cz,5,16,5,'#787070');
  /* the yard things, out past the rail */
  b.cyl(-s.hx-24,-gy,10,14,0,16,4,'#5a7a38','#7a9a48');b.box(-s.hx-24+9.6,-gy+5,10,.4,10,8,'#2a3a18');
  b.cyl(s.hx+20,-gy,-10,7,7,1.4,8,'#585050');for(let i=0;i<4;i++)b.xf(s.hx+20,-gy+1.8,-10,0,i*.8,0).box(0,0,0,9,1.4,1.4,'#5a3a26').rst();
  for(let i=0;i<5;i++)b.xf(s.hx+40,-gy+2+((i/3)|0)*3,-30+(i%3)*4,0,0,1.5708).cyl(0,-8,0,1.6,1.6,16,7,'#7a5030','#c8a070').rst();
  for(const[x,z]of[[s.hx+14,6],[s.hx+28,4]])b.cyl(x,-gy,z,3,3,4,8,'#6a4428','#d8b080');
  far(24,140,260,(x,z,r)=>tree(x,z,60+r()*40,'#2c6a34','#4c8c48'));far(18,300,420,(x,z,r)=>tree(x,z,90+r()*40,'#245a2c','#3c7a40'))},

 /* BOTTIE'S TOWER (Lightswarm 64): up the stairs of a tower made of servers. You fight on the top. */
 bottietower(b,s,gy,far){
  b.box(0,-gy/2-2,0,s.hx*2-6,gy-4,s.hz*2-6,'#14161f','#2a2e40');
  for(let k=0;k<12;k++){const y=-12-k*10;for(const sx of[-1,1]){b.box(sx*(s.hx-2.6),y,0,.6,6,s.hz*2-14,'#20242e');b.box(0,y,sx*(s.hz-2.6),s.hx*2-14,6,.6,'#20242e')}}
  /* the stairs round the outside */
  for(let i=0;i<40;i++){const a=i*.35,r=s.hx+8;b.box(Math.cos(a)*r,-gy+i*3.2,Math.sin(a)*r,10,1.4,6,'#3a3e4c','#5a5e68')}
  /* antennas, a dish, the CLANK sigil, more towers of the Clankawatch round it */
  for(const[x,z,h]of[[-s.hx+4,-s.hz+4,40],[s.hx-4,-s.hz+4,28],[s.hx-4,s.hz-4,34]]){b.cyl(x,0,z,.8,.4,h,5,'#585c68');b.sph(x,h,z,1.4,1.4,1.4,5,3,'#ff4040')}
  b.xf(-s.hx-6,10,s.hz+6,.6,.8,0).cyl(0,0,0,10,2,4,12,'#a8acb8','#d4dae6').rst();
  far(10,200,320,(x,z,r)=>{const h=gy*(.5+r()*.7);b.box(x,-gy+h/2,z,40+r()*20,h,40+r()*20,'#14161f','#2a2e40')});
  far(16,420,560,(x,z,r)=>{const h=gy*(.4+r()*.5);b.box(x,-gy+h/2,z,60,h,60,'#101220','#1c2030')})},

 /* MARCUS'S GARAGE (Outdoor Cat): the door up all day, his car, his workbench, his paint shelf, a mini fridge and a jar of betting money. See One Send One adds the garage gym. */
 garage(b,s,gy,far){
  b.box(0,27,s.hz+2,s.hx*2+6,6,3,'#e8e8f0','#ffffff');for(let i=0;i<5;i++)b.box(0,28.8-i*.4,s.hz+4+i*3,s.hx*2,.4,3,'#d8d8e0');
  /* his car, parked along the side wall */
  b.box(-s.hx-26,5,0,22,8,46,'#284878','#5080b8');b.box(-s.hx-26,11,4,18,6,24,'#1c3458','#3a5888');for(const z of[-14,14])for(const x of[-10,10])b.xf(-s.hx-26+x,3,z,0,0,1.5708).cyl(0,-1.5,0,3.4,3.4,3,10,'#181818','#585858').rst();
  /* the workbench and the paint shelf at the back, the fridge and the jar */
  b.box(-20,5,-s.hz-12,40,10,10,'#8a6a48','#a88a60');b.box(-20,14,-s.hz-16,40,10,2,'#5a5a62');for(let i=0;i<9;i++)b.box(-36+i*4,14,-s.hz-15,1,4,.6,'#c8c8d0');
  for(let k=0;k<4;k++)for(let i=0;i<6;i++)b.cyl(18+i*5,6+k*7,-s.hz-14,1.8,1.8,4,8,['#e83030','#3878c8','#f8d030','#58a048','#f4f4f4','#c070ff'][(i+k)%6],'#c8c8d0');b.box(30,16,-s.hz-15,34,30,1,'#9a9aa2');
  b.box(s.hx+14,7,-24,12,14,12,'#e8e8f0','#ffffff');b.box(s.hx+7.8,10,-24,.4,2,4,'#a8a8b0');
  b.cyl(s.hx+14,14,-24,3,3,6,10,'#c8e0f0','#e8f4ff');for(let i=0;i<6;i++)b.sph(s.hx+14+((i%3)-1)*1.2,15+((i/3)|0)*1.6,-24,1,1,.3,5,3,'#58a048');
  /* the gym: a bench and a rack */
  b.box(s.hx+20,4,14,8,2,22,'#383848','#585868');b.box(s.hx+20,1.5,14,2,3,4,'#202028');for(const z of[4,24])b.box(s.hx+20,10,z,1.6,20,1.6,'#888898');b.xf(s.hx+20,17,14,1.5708,0,0).cyl(0,-14,0,.5,.5,28,6,'#c8c8d0').rst();for(const z of[2,26])b.xf(s.hx+20,17,z,1.5708,0,0).cyl(0,-1,0,5,5,2,10,'#202028').rst();
  /* the driveway and the street */
  b.box(0,-gy+.1,s.hz+40,s.hx*2,.2,70,'#b8b8b8');b.box(0,-gy,s.hz+120,700,.2,60,'#585868');for(let i=-6;i<=6;i++)b.box(i*50,-gy+.2,s.hz+120,20,.2,1.4,'#f8d030');
  far(14,230,330,(x,z,r)=>{if(z>0){const h=30+r()*20;b.box(x,-gy+h/2,z,50,h,40,['#b89870','#5c7498','#a84c38','#e8e2cc'][(r()*4)|0],'#3a3a40')}})},

 /* DEREK'S LOT (See One Send One): no house. Derek lives in the van, and this is where it is parked: the old couch outside, a grill, a pile of pipes. */
 dereklot(b,s,gy,far,tree){
  /* the van, parked across the back */
  b.box(-20,-gy+12,-s.hz-18,56,20,24,'#f4f4f4','#ffffff');b.box(16,-gy+9,-s.hz-18,16,14,22,'#f4f4f4','#ffffff');b.box(24.2,-gy+13,-s.hz-18,.4,6,18,'#284868');
  for(const x of[-38,-2,18])for(const z of[-s.hz-29,-s.hz-7])b.xf(x,-gy+4,z,1.5708,0,0).cyl(0,-2,0,4.4,4.4,4,10,'#181818','#585858').rst();
  for(let i=0;i<3;i++)b.box(-48+i*30,-gy+16,-s.hz-5.8,2,2,.3,'#f8a020');
  /* the couch, outside, where it lives now */
  b.box(-s.hx-22,-gy+4,8,12,6,34,'#6a5a3a','#8a7a50');b.box(-s.hx-28,-gy+10,8,3,10,34,'#6a5a3a','#8a7a50');for(const z of[-8,24])b.box(-s.hx-22,-gy+8,z,12,6,3,'#6a5a3a');
  /* the grill and the pipes */
  b.cyl(s.hx+16,-gy,-10,.6,.6,8,4,'#282828');b.sph(s.hx+16,-gy+10,-10,5,3.4,5,8,4,'#282828','#404040');
  for(let i=0;i<9;i++)b.xf(s.hx+20,-gy+1.6+((i/4)|0)*3,18+(i%4)*3.4,0,0,1.5708).cyl(0,-14,0,1.4,1.4,28,6,'#a8a8b0','#d8d8e0').rst();
  /* weeds through the cracks, the street, the houses on it */
  for(let i=0;i<20;i++){const x=-s.hx-10+(i*37)%(s.hx*2+20),z=s.hz+6+(i*13)%20;b.cyl(x,-gy,z,1.6,0,4,4,'#4a8a38')}
  b.box(0,-gy,s.hz+60,800,.2,40,'#585868');
  far(16,220,340,(x,z,r)=>{if(z<-40){const h=34+r()*16;b.box(x,-gy+h/2,z,46,h,36,['#6a4428','#5c7498','#e8e2cc','#a84c38'][(r()*4)|0],'#2c5c34')}else tree(x,z,60+r()*30,'#3c8840','#68b858')})},

 /* THE MAYOR'S OFFICE (See One Send One): Bibi's desk, the flag, the talking points binder, the comeback tour map, and a button that does one thing. */
 mayoroffice(b,s,gy,far){
  for(const sx of[-1,1])b.box(sx*(s.hx+14),24,0,4,48,s.hz*2+30,'#c8b8a0','#e8dcc8');b.box(0,24,-s.hz-16,s.hx*2+30,48,4,'#c8b8a0','#e8dcc8');
  for(const sx of[-1,1])b.box(sx*(s.hx+11.6),2,0,1,4,s.hz*2+26,'#5a3a26');
  /* the desk, the chair, the button */
  b.box(0,6,-s.hz-6,40,12,12,'#5a3a26','#8a6038');b.box(0,13,-s.hz-11,8,14,6,'#2a1c14','#3a2a1c');b.cyl(10,12,-s.hz-4,2,2,1.4,10,'#c03030','#ff5050');b.box(-12,12.6,-s.hz-4,8,1.4,6,'#3878c0','#78b0f0');
  /* the flag, the map on the wall, the window onto the plaza */
  b.cyl(-28,0,-s.hz-10,.6,.6,34,5,'#c8a040');
  b.box(28,26,-s.hz-13.6,30,20,1,'#f0e8d0','#ffffff');for(let i=0;i<9;i++)b.sph(16+(i*7)%26,20+(i*5)%14,-s.hz-13,.7,.7,.7,4,3,'#e83030');
  b.box(-30,28,-s.hz-13.6,26,18,.6,'#a8d8f8');b.box(-30,28,-s.hz-13.2,1,18,.6,'#5a3a26');
  for(let i=0;i<4;i++)b.box(-s.hx-12,18+i*6,-20+i*14,.6,10,14,['#f4f4f4','#e83030','#3878c0','#f8d030'][i]);
  for(let i=0;i<6;i++)b.box(s.hx+12,8+i*.8,-20+i*7,6,.8,5,'#f4f4f4','#f8f8f8');
  b.box(0,48,0,s.hx*2+30,2,s.hz*2+30,'#d8d0c0','#e8e0d0')}});

Object.assign(LIFE,{
 thornhollow(H){const{s,gy,t}=H;
  /* the old light at the back breathing, motes falling, a grub or two */
  const g=.6+Math.sin(t*1.3)*.2;H.sp(0,40,-s.r-46,30+8*g,[1,.85,.4],g,true);H.sp(0,40,-s.r-46,80,[1,.7,.3],.18,true);
  for(let i=0;i<14;i++){const u=(t*.05+i/14)%1,a=i*2.4;H.sp(Math.cos(a)*(10+i*3),86-u*90,Math.sin(a)*(10+i*3),1.6,[1,.95,.7],.8*(1-u),true)}
  for(let i=0;i<3;i++){const a=t*.2+i*2.1,r=s.r+30;H.ball(Math.cos(a)*r,-gy+2,Math.sin(a)*r,2.6,'#e8d8f0',.7);H.ball(Math.cos(a)*r+Math.cos(a+1.6)*2.6,-gy+2.2,Math.sin(a)*r+Math.sin(a+1.6)*2.6,1.8,'#c8b8d8')}
  H.sign(["THORNBACK'S HOLLOW"],'#2a1c14','#f8d858',0,24,-s.r-30,40,7,0,.1,512,64);
  H.who('thorn',-s.r-30,-gy,24,1.2,'idle',1.2)},

 oraclecellar(H){const{s,gy,t}=H;
  /* the light under the door, dust in it, candles; the Oracle on his throne when he is not fighting */
  H.sp(0,14,s.hz+18,40,[1,.95,.7],.35,true);for(let i=0;i<10;i++){const u=(t*.08+i/10)%1;H.sp(-8+(i*5)%16,2+u*26,s.hz+10-u*20,1.2,[1,.95,.7],.6*(1-u),true)}
  for(const sx of[-1,1])for(const sz of[-1,1])H.sp(sx*(s.hx+8),42+Math.sin(t*9+sx+sz)*.4,sz*(s.hz+8),6,[1,.8,.4],.9,true);
  H.sign(['FOUR HUNDRED CLOCKS'],'#3a2408','#f8e080',-s.hx-12.6,40,0,40,5,1.5708,0,512,64);H.sign(['ON ACCOUNT'],'#3a2408','#f8e080',s.hx+12.6,40,0,28,5,-1.5708,0,256,48);H.sign(['HIS THRONE'],'#3a2408','#f8e080',0,36,-s.hz-18.6,24,4,0,0,256,48);
  H.who('oracle',0,8,-s.hz-12,0,'idle',1.1);H.who('mort',s.hx+4,0,-s.hz+10,-.8,'idle')},

 rangercabin(H){const{s,gy,t}=H;
  /* the fire, smoke from the chimney, a hawk, Ranger and Louie */
  for(let i=0;i<5;i++){const fl=Math.sin(t*11+i*2);H.sp(s.hx+20+Math.sin(i*2)*2,-gy+3+i*1.4+fl*.4,-10+Math.cos(i*2)*2,5-i*.6+fl,[1,.62-i*.06,.25],.95,true)}
  for(let i=0;i<8;i++){const u=(t*.15+i/8)%1;H.sp(30+u*14,-gy+58+u*60,-s.hz-34-u*6,5+u*12,[.75,.72,.7],.35*(1-u),false)}
  const ha=t*.25;H.sp(Math.sin(ha)*150,130+Math.sin(t)*8,Math.cos(ha)*150,4,[.24,.16,.1],.95,false,1.6);
  H.sign(["RANGER'S CABIN"],'#4a2c18','#f8e8a8',0,-gy+24,-s.hz-15.4,30,5,0,0,256,48);
  H.who('ranger',s.hx+30,-gy,-24,-1.5708,'idle');H.who('louie',s.hx+24,-gy,8,-2,'idle')},

 bottietower(H){const{s,gy,t}=H;
  /* rack lights all the way down, the antenna lights, data going up, the sigil */
  for(let i=0;i<60;i++){const k=(i/6)|0,side=i%4,on=Math.sin(t*(3+i%5)+i)>0;if(!on)continue;const y=-12-k*10,c=i%3?[.34,.72,1]:[.3,1,.5],u=((i*13)%20)-10;
   if(side<2)H.sp(u*4,y,(side?1:-1)*(s.hz-2.2),2.4,c,.95,true);else H.sp((side===2?1:-1)*(s.hx-2.2),y,u*4,2.4,c,.95,true)}
  for(const[x,z,h]of[[-s.hx+4,-s.hz+4,40],[s.hx-4,-s.hz+4,28],[s.hx-4,s.hz-4,34]])H.sp(x,h,z,4,[1,.2,.2],(t*2+x)%1<.5?.95:.2,true);
  for(let i=0;i<12;i++){const u=(t*.3+i/12)%1;H.sp(Math.cos(i*2.4)*(s.hx+30),-gy+u*(gy+80),Math.sin(i*2.4)*(s.hz+30),2,[.4,.8,1],.8*(1-u),true)}
  H.sign(['THE FEED ALWAYS COLLECTS.'],'#14161f','#57b8ff',0,14,-s.hz-6,60,8,0,.15,512,64);H.sign(['BZZT'],'#14161f','#f8d030',s.hx+6,6,0,16,6,-1.5708,.15,256,64);
  H.who('bottie',-s.hx-10,-14,0,1.5708,'idle');H.who('cache',0,-24,s.hz+10,3.1416,'win')},

 garage(H){const{s,gy,t}=H;
  /* the strip lights buzzing, the radio, the sign over the bench; Marcus in there, and Will wanting in on the go-kart */
  for(let i=0;i<3;i++){const fl=(t*7+i*3)%11<.3?.3:1;H.cube(-40+i*40,28.6,0,4,.6,30,'#fff8e0');H.sp(-40+i*40,27,0,30,[1,.98,.9],.12*fl,true)}
  H.sign(['MY GARAGE. MY RULES.','RULE ONE: DO NOT TOUCH THE JAR.'],'#f4f4f4','#284878',-20,24,-s.hz-16.6,36,9,0,0,256,96);
  H.sign(['BETTING MONEY'],'#f4f4f4','#3a3a40',s.hx+14,19,-20.8,8,2,0,0,256,48);H.sign(['WINGS.','NOT FOR YOU.'],'#ffffff','#e83030',s.hx+7.6,6,-24,6,4,-1.5708,0,128,96);
  H.who('marcus',s.hx+16,0,-6,-1.5708,'idle');H.who('will',-s.hx-12,0,26,1.2,'idle');H.who('louie',-s.hx-10,0,-24,1.5708,'idle',.9)},

 dereklot(H){const{s,gy,t}=H;
  /* the van is a different colour every second (The Seep) */
  const vc=['#f4f4f4','#e83030','#3878c8','#f8d030','#58a048','#c070ff'][(t|0)%6];H.cube(-20,-gy+12,-s.hz-5.6,56,20,.3,vc);H.cube(-20,-gy+12,-s.hz-30.4,56,20,.3,vc);
  for(let i=0;i<6;i++){const u=(t*.4+i/6)%1;H.sp(s.hx+16,-gy+12+u*20,-10,3+u*6,[.7,.7,.72],.4*(1-u),false)}
  H.sign(['THE COUCH','rained on. forgiven.'],'#f4f0e0','#5a3a26',-s.hx-10,-gy+5,-12,14,6,1.5708,0,256,96);
  for(let i=0;i<2;i++){const x=((t*60+i*400)%800)-400;H.ob('car',x,-gy+.2,s.hz+54+i*12,i?-1.5708:1.5708,1)}
  H.who('derek',-s.hx-22,-gy+4,4,1.5708,'idle');H.who('marcus',-s.hx-20,-gy,28,1.2,'idle');H.who('gary',20,-gy,-s.hz-2,0,'idle')},

 mayoroffice(H){const{s,gy,t}=H;
  /* the flag, the map, the binder, the button, the campaign posters */
  for(let i=0;i<4;i++)H.cube(-28+3+i*3,30+Math.sin(t*2-i*.8)*.4,-s.hz-10,3,10,.3,i%2?'#f4f4f4':'#3878c0');
  H.sign(['COMEBACK TOUR','HEARTHSIDE (CURRENT)'],'#f0e8d0','#3a2a1c',28,38,-s.hz-13,30,5,0,0,256,96);
  H.sign(['TALKING POINTS'],'#3878c0','#ffffff',-12,13.4,-s.hz-4,7,1.6,0,0,256,48);
  H.sign(['NEXT. QUESTION.'],'#c03030','#ffffff',10,17,-s.hz-4,10,2.4,0,0,256,48);
  H.sign(['BACK BIBI'],'#3878c0','#ffffff',-s.hx-11.6,30,-30,18,8,1.5708,0,256,96);H.sign(['LET ME BE CLEAR.'],'#f4f4f4','#3878c0',s.hx+11.6,30,10,24,6,-1.5708,0,256,64);
  H.who('bibi',0,0,-s.hz-14,0,'idle');H.who('glenn',s.hx+4,0,s.hz+4,-2.4,'idle')}});

Object.assign(SHZ,{
 thornhollow:['THE ROOTS SHIFT',()=>hzDrops('rock',5,{d:7})],
 oraclecellar:['THE CLOCKS STRIKE',()=>hzDrops('light',6,{d:6},{sc:1.6,mc:[1,.86,.4]})],
 rangercabin:['THE FIRE POPS',()=>hzDrops('light',5,{d:5},{mc:[1,.6,.2]})],
 bottietower:['BZZT',()=>hzDrops('glitch',5,{d:8})],
 garage:['DO NOT TOUCH THE JAR',()=>hzDrops('coin',9,{d:3,eff:null,stun:.3},{r:7,sc:2})],
 dereklot:['THE VAN PEELS OUT',()=>hzRun({obj:'van'},1,190,{d:10,push:170,eff:'launch'},{r:12})],
 mayoroffice:['NEXT. QUESTION.',()=>hzDrops('page',8,{d:4,eff:null,stun:.4},{r:9})]});
