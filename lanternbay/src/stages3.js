/* ============================================================
   stages3.js - a third pass over all twenty arenas: more to look
   at behind the fight, and more of it moving.
   DECO3[id] is baked into the scenery; LIFE3[id] runs every frame.
   Everything here is set dressing. The signs that quote a game are
   marked; the rest is ours.
   ============================================================ */
const R3=(i,k)=>{const x=Math.sin(i*127.1+(k||0)*311.7)*43758.5453;return x-Math.floor(x)};
/* a flock: n birds on a circle, wings as two flapping slabs */
function flock3(H,n,cx,cy,cz,rad,col,sp,sz){const t=H.t;sz=sz||1;for(let i=0;i<n;i++){const a=t*(sp||.3)+i*6.2832/n+R3(i,3),r=rad*(.6+R3(i,1)*.6),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=cy+Math.sin(t*.7+i)*6+i*2,f=Math.sin(t*9+i*2)*.7;
  H.cube(x,y,z,3.4*sz,.5*sz,1.4*sz,col,-a,f);H.cube(x,y,z,3.4*sz,.5*sz,1.4*sz,col,-a,-f)}}
/* motes: sprites that rise (or fall, sp<0) through a box and loop */
function motes3(H,n,x0,x1,y0,y1,z0,z1,c,sz,sp,a,glow){const t=H.t;for(let i=0;i<n;i++){let u=(t*(Math.abs(sp)||.1)*(.6+R3(i,2)*.8)+R3(i,5))%1;if(sp<0)u=1-u;
  H.sp(x0+(x1-x0)*R3(i,7)+Math.sin(t+i)*2,y0+(y1-y0)*u,z0+(z1-z0)*R3(i,9)+Math.cos(t*.8+i)*2,sz*(.7+R3(i,4)*.6),c,(a||.7)*Math.sin(u*3.14),glow)}}
/* a flag on a pole: four slabs, waving */
function flag3(H,x,y,z,w,h,c,yaw){const t=H.t;for(let i=0;i<4;i++)H.cube(x+Math.cos(yaw||0)*(i+.5)*w/4,y+Math.sin(t*4-i*.9+x)*.5*i*.5,z-Math.sin(yaw||0)*(i+.5)*w/4+Math.sin(t*5-i+x)*i*.4,w/4+.1,h,.5,i%2?c:c,yaw||0)}
/* a small thing walking back and forth on a line */
function pace3(H,x0,z0,x1,z1,sp,ph){const u=((H.t*sp+(ph||0))%2),k=u<1?u:2-u;return[x0+(x1-x0)*k,z0+(z1-z0)*k,u<1?1:-1]}

const DECO3={
 garden(b,s,gy){const g=-gy;
  /* the pond, the lily pads, the bird bath, the gnomes */
  b.cyl(-s.hx-40,g,74,26,26,.6,12,'#3878a8','#68b8e0');for(let i=0;i<6;i++)b.cyl(-s.hx-40+Math.cos(i*1.1)*16,g+.7,74+Math.sin(i*1.7)*14,3,3,.3,7,'#3c8840','#78c870');
  b.cyl(s.hx+26,g,60,1.6,2.4,7,6,'#c8c8d0');b.cyl(s.hx+26,g+7,60,5,6,1.6,8,'#d8d8e0','#68b8e0');
  for(let i=0;i<5;i++){const x=(i-2)*34+8,z=s.hz+16+(i%2)*6;b.cyl(x,g,z,2,1,5,6,'#3050c8');b.sph(x,g+6.4,z,1.8,1.8,1.8,5,4,'#f8dcb0');b.cyl(x,g+7.6,z,2,0,4.4,5,'#e83030')}
  /* flower beds along the fence, on the outside */
  for(let i=0;i<26;i++){const x=-s.hx+6+i*(s.hx*2-12)/25;b.box(x,g+2,-s.hz-9,.5,4,.5,'#3c8840');b.sph(x,g+5,-s.hz-9,1.8,1.8,1.8,5,3,['#f06898','#f8d030','#c0a8f0','#ffffff','#f08030'][i%5])}
  /* the clothesline, a trellis of beans, watering cans, the seed table */
  b.box(-s.hx-22,g+9,-30,1,18,1,'#8a6038');b.box(-s.hx-22,g+9,10,1,18,1,'#8a6038');b.box(-s.hx-22,g+17,-10,.3,.3,40,'#f4f4f4');
  for(let i=0;i<5;i++)b.box(-s.hx-22,g+13.4,-26+i*8,.4,7,5,['#f4f4f4','#9070d0','#30a898','#f8d030','#e88020'][i]);
  for(let i=0;i<6;i++){b.box(s.hx+20+i*5,g+8,-76,.6,16,.6,'#a87848');b.sph(s.hx+20+i*5,g+7+i%3*2,-76,2.2,5,2.2,5,4,'#3c8840','#78c870')}
  b.box(s.hx+32,g+16,-76,30,.6,.6,'#a87848');
  b.box(-s.hx-52,g+5,30,16,1,8,'#a87848','#c89858');for(const x of[-7,7])b.box(-s.hx-52+x,g+2.5,30,1,5,7,'#8a6038');for(let i=0;i<5;i++)b.box(-s.hx-58+i*3,g+6.4,30,2,1.8,2,['#f06898','#f8d030','#78c870','#e83030','#c0a8f0'][i]);
  b.cyl(-s.hx-12,g,s.hz+12,2.4,2,4,7,'#78a8c8','#a8d0e8');b.box(-s.hx-9,g+3.4,s.hz+12,3.4,.8,.8,'#78a8c8')},
 hearth(b,s,gy){const g=-gy;
  /* the cauldron on its hook, the woodpile, the long table set for everyone */
  b.cyl(s.hx+18,3,18,5,4,5,8,'#282028','#484050');b.box(s.hx+18,14,18,.6,14,.6,'#282028');
  for(let i=0;i<9;i++)b.xf(s.hx+12+(i%3)*3,2+((i/3)|0)*2.4,-26,1.5708,0,0).cyl(0,0,0,1.3,1.3,8,6,'#7a4a28','#c89858').rst();
  b.box(-10,g+7,-s.hz-22,50,1.4,10,'#7a4a28','#a06a3a');for(const x of[-32,12])b.box(x,g+3.5,-s.hz-22,2,7,8,'#5a3418');
  for(let i=0;i<8;i++){const x=-30+i*5.6;b.cyl(x,g+7.8,-s.hz-22+(i%2?2:-2),1.6,1.9,.5,7,'#e8e0d0');if(i%3===0)b.cyl(x+2,g+7.8,-s.hz-20,.8,.8,2,6,'#c8a040')}
  b.cyl(-10,g+7.8,-s.hz-22,2.4,2.4,1.4,8,'#a85838');b.sph(-10,g+10,-s.hz-22,2.2,1.6,2.2,6,3,'#d8a058','#f0c878');
  /* the bookshelf, a rocking chair, boots by the door, a loom */
  b.box(-s.hx-12,9,30,5,18,22,'#5a3418','#7a4a28');for(let j=0;j<3;j++)for(let i=0;i<7;i++)b.box(-s.hx-9.4,3.6+j*5.4,21+i*3,1.4,3.6+R3(i,j)*1.2,1.6,['#c03030','#3050c8','#3c8840','#f8d030','#7a3ab0'][(i+j)%5]);
  b.box(-s.hx-14,4,-14,7,1,7,'#8a6038');b.box(-s.hx-17,9,-14,1,10,7,'#8a6038');b.box(-s.hx-14,1,-17,7,.8,1,'#5a3418');b.box(-s.hx-14,1,-11,7,.8,1,'#5a3418');
  for(let i=0;i<4;i++)b.box(26+i*4,g+1.6,-s.hz-12,2.4,3.2,3.4,['#583828','#30a898','#9070d0','#e88020'][i]);
  /* mushrooms growing out of the stone, and jars with something glowing in them */
  for(let i=0;i<10;i++){const a=i*2.3,x=Math.cos(a)*(s.hx+26+R3(i)*20),z=Math.sin(a)*(s.hz+24+R3(i,2)*18);b.cyl(x,g,z,.9,.7,3+R3(i,3)*3,5,'#e8e0d0');b.sph(x,g+4+R3(i,3)*3,z,3,1.6,3,6,3,i%2?'#e85838':'#58c8d8','#ffffff')}},
 vault(b,s,gy){const g=-gy;
  /* the vault door, round, with its wheel, half under */
  b.xf(0,g+30,-s.hz-96,1.5708,0,0).cyl(0,0,0,58,58,10,16,'#3a5868','#587888').cyl(0,10,0,46,46,3,16,'#486878','#78a0b0').cyl(0,13,0,9,9,5,10,'#c8a040','#f8e080').rst();
  for(let i=0;i<8;i++){const a=i*.7854;b.xf(Math.cos(a)*17,g+30+Math.sin(a)*17,-s.hz-81,0,0,a).box(0,0,0,24,3,3,'#c8a040','#f8e080').rst()}
  for(let i=0;i<12;i++){const a=i*.5236;b.sph(Math.cos(a)*52,g+30+Math.sin(a)*52,-s.hz-84,3,3,3,5,3,'#283848')}
  /* a king's stone head, to the nose in it */
  b.sph(-s.hx-70,g+4,-40,26,30,26,8,6,'#587888','#88a8b8');b.box(-s.hx-70,g+30,-40,56,7,56,'#c8a040','#f8e080');for(let i=0;i<6;i++){const a=i/6*6.2832;b.cyl(-s.hx-70+Math.cos(a)*24,g+33,-40+Math.sin(a)*24,4,0,12,4,'#c8a040','#f8e080')}
  b.box(-s.hx-52,g+14,-30,2,5,6,'#182838');b.box(-s.hx-56,g+14,-56,6,5,2,'#182838');
  /* drowned shelves of strongboxes, a stair that goes down, pipes somebody patched */
  for(let i=0;i<7;i++){const x=s.hx+34+R3(i)*50,z=-60+i*22;b.box(x,g+1+R3(i,2)*3,z,9,6,7,'#6a4a28','#a87848');b.box(x,g+2+R3(i,2)*3,z+3.6,2,2,.5,'#f8d030')}
  for(let i=0;i<7;i++)b.box(s.hx+16+i*5,-1-i*2.2,-s.hz-20,6,2.4,22,'#486878','#688898');
  b.xf(-40,g+44,-s.hz-70,0,0,1.5708).cyl(0,0,0,4,4,150,7,'#58783a','#88a860').rst();b.cyl(60,g,-s.hz-70,4,4,48,7,'#58783a','#88a860');b.box(60,g+30,-s.hz-70,10,5,10,'#c8c8d0');b.box(20,g+44,-s.hz-70,12,10,10,'#e88020','#f8c060');
  /* coins on the bottom, close in */
  for(let i=0;i<40;i++){const a=i*2.4,r=70+R3(i)*30;b.cyl(Math.cos(a)*r*1.1,g+.3,Math.sin(a)*r*.85,1.4,1.4,.4,6,'#f8d030','#fff3b0')}},
 core(b,s,gy){const g=-gy;
  /* obsidian spires and the crystals in them */
  for(let i=0;i<14;i++){const a=i*.449+.2,r=s.r+46+R3(i)*70,x=Math.cos(a)*r,z=Math.sin(a)*r,h=30+R3(i,2)*50;if(z>40)continue;b.cyl(x,g,z,9+R3(i,3)*6,1,h,5,'#281418','#583038');
   for(let j=0;j<3;j++)b.xf(x+(j-1)*7,g+h*.3+j*6,z+5,.5*(j-1),0,.6*(j-1)).cyl(0,0,0,2.4,0,10,4,'#f86030','#ffd080').rst()}
  /* the old forge: anvil, bellows, a rack of hammers, a quench trough gone dry */
  const fx=-s.r-30,fz=-34;b.box(fx,g+3,fz,30,6,24,'#3a2428','#583038');b.box(fx,g+9,fz,8,3,4,'#282028','#585060');b.box(fx,g+11.5,fz,12,2,5,'#282028','#585060');
  b.box(fx-10,g+9,fz-6,8,6,10,'#7a4a28','#a06a3a');b.cyl(fx-10,g+9,fz,1,3,6,5,'#282028');b.box(fx+10,g+11,fz-8,1,10,1,'#585060');b.box(fx+10,g+16,fz-8,10,1,1,'#585060');for(let i=0;i<4;i++){b.box(fx+6+i*2.6,g+13,fz-8,.6,5,.6,'#7a4a28');b.box(fx+6+i*2.6,g+10.4,fz-8,2,1.6,1.4,'#c8c8d0')}
  /* a ring of rune stones on the rim, lit */
  for(let i=0;i<12;i++){const a=i/12*6.2832;b.box(Math.cos(a)*(s.r+5),-2,Math.sin(a)*(s.r+5),3,3,3,'#3a1c18','#583038');b.box(Math.cos(a)*(s.r+5),-.2,Math.sin(a)*(s.r+5),1.6,.5,1.6,'#f8a030','#fff0a0')}
  /* bones of something big that came here to be warm */
  for(let i=0;i<7;i++)b.xf(s.r+40+i*9,g,-50-i*4,0,0,.5).cyl(0,0,0,1.8,.8,24-Math.abs(i-3)*3,5,'#e8d8b0','#fff8e0').rst();
  b.sph(s.r+30,g+6,-44,9,7,11,7,5,'#e8d8b0','#fff8e0');b.box(s.r+26,g+7,-37,2,2,2,'#281418');b.box(s.r+33,g+7,-37,2,2,2,'#281418')},
 sunkeep(b,s,gy){const g=-gy;
  /* towers at both ends of the rampart, a ballista, racks, barrels, a brazier */
  for(const sx of[-1,1]){const x=sx*(s.hx+26);b.cyl(x,g,-s.hz-14,18,16,gy+34,8,'#c8b890','#f0e4c0');b.cyl(x,34,-s.hz-14,20,20,5,8,'#b8a880','#e0d4b0');b.cyl(x,39,-s.hz-14,19,0,22,8,'#c83830','#f06858');
   for(let i=0;i<3;i++)b.box(x-sx*15.6,6+i*9,-s.hz-14,.6,5,3,'#282038')}
  b.box(-40,3,-s.hz-9,10,2,4,'#7a4a28');b.xf(-40,6,-s.hz-9,0,0,.4).box(0,0,0,16,1.4,1.4,'#8a6038').rst();b.box(-40,6,-s.hz-9,2,1,12,'#8a6038');
  for(let i=0;i<4;i++){b.box(30+i*3,5,-s.hz-7.4,.6,10,.6,'#8a6038');b.cyl(30+i*3,10,-s.hz-7.4,1,0,2.4,4,'#c8c8d0')}
  for(let i=0;i<3;i++)b.cyl(56+i*7,0,-s.hz-9,3,3,7,8,'#7a4a28','#a87848');
  /* the town under the wall: roofs, a well, a chapel, smoke stacks, fields in strips */
  for(let i=0;i<16;i++){const x=-210+i*28+R3(i)*10,z=-s.hz-70-R3(i,2)*110;b.box(x,g+8,z,18,16,16,'#e8dcc0','#fff8e0');b.cyl(x,g+16,z,15,0,10,4,['#c83830','#a85838','#d88858'][i%3]);b.box(x+5,g+24,z,3,8,3,'#a89878')}
  b.cyl(60,g,-s.hz-50,7,7,5,8,'#a89878','#c8b890');b.box(60,g+12,-s.hz-50,12,1,2,'#7a4a28');b.cyl(60,g+12,-s.hz-50,8,0,6,4,'#a85838');
  b.box(-120,g+16,-s.hz-150,22,32,30,'#e8dcc0','#fff8e0');b.cyl(-120,g+32,-s.hz-162,8,0,44,4,'#586878');b.box(-120,g+80,-s.hz-162,1,10,1,'#f8d030');b.box(-120,g+82,-s.hz-162,6,1,1,'#f8d030');
  for(let i=0;i<10;i++)b.box(-260+i*56,g+.4,-s.hz-240,50,.6,90,['#c8b040','#689850','#a8c058','#886838'][i%4]);
  /* banners down the outer face */
  for(let i=0;i<7;i++){const x=-s.hx+14+i*(s.hx*2-28)/6;b.box(x,-10,-s.hz-9.2,8,16,.4,i%2?'#c83830':'#f8d030');b.cyl(x,-22,-s.hz-9.2,4,0,4,3,i%2?'#c83830':'#f8d030')}},
 lantern(b,s,gy){const g=-gy;
  /* THE GREAT LANTERN, cracked, on the far ridge. It is the reason anyone is up here. */
  const lx=0,lz=-250,G=g-30;b.cyl(lx,G-70,lz,60,34,60,8,'#283848','#3a5068');b.cyl(lx,G-10,lz,9,8,26,7,'#3a3040','#585068');
  b.cyl(lx,G+14,lz,42,34,6,8,'#c8a040','#f8e080');b.cyl(lx,G+20,lz,31,31,52,8,'#ffe9a0','#fff8d8');b.cyl(lx,G+72,lz,36,40,5,8,'#c8a040','#f8e080');b.cyl(lx,G+77,lz,38,0,30,8,'#8a6a18','#c8a040');b.sph(lx,G+109,lz,5,5,5,6,4,'#f8e080');
  for(let i=0;i<8;i++){const a=i*.7854;b.box(lx+Math.cos(a)*32,G+46,lz+Math.sin(a)*32,3,53,3,'#8a6a18','#c8a040')}
  /* the crack */
  for(let i=0;i<7;i++)b.box(lx-8+((i*13)%9)*.6-2+i*1.8,G+26+i*6.4,lz+31.6,3,7.4,1.4,'#281c10');b.box(lx+10,G+44,lz+31.6,9,2.4,1.4,'#281c10');b.box(lx-8,G+56,lz+31.6,8,2.4,1.4,'#281c10');
  /* the keepers' graves, small lanterns left at them, and the telescope */
  for(let i=0;i<9;i++){const a=3.5+i*.3,r=s.r+26+R3(i)*14,x=Math.cos(a)*r,z=Math.sin(a)*r;b.box(x,-6+3.5,z,5,7,1.6,'#586878','#8898a8');b.cyl(x,-2.5,z,2.5,2.5,1.6,6,'#586878','#8898a8');b.box(x+3.4,-8.6,z+2,1.6,2.4,1.6,'#f8d880','#fff8c0')}
  b.cyl(s.r+14,-4,-20,1,2.4,10,5,'#3a3040');b.xf(s.r+14,7,-20,-.7,.6,0).cyl(0,-5,0,1.6,2.4,13,7,'#c8a040','#f8e080').rst();
  /* the village, a long way down, with its windows lit */
  for(let i=0;i<26;i++){const a=i*.242,r=250+R3(i)*60,x=Math.cos(a)*r,z=Math.sin(a)*r-40;if(z>60)continue;b.box(x,g-66,z,16,14,14,'#283848','#3a5068');b.cyl(x,g-59,z,13,0,9,4,'#182838');b.box(x,g-66,z+7.2,4,4,.4,'#f8d880')}},
 prison(b,s,gy){const g=-gy;
  /* the yard's own things, outside the wall where the riot has thrown them: weights, a hoop, the laundry */
  b.box(-s.hx-14,6,34,12,1,2,'#787888');b.cyl(-s.hx-20,4,34,3,3,4,8,'#282028');b.cyl(-s.hx-8,4,34,3,3,4,8,'#282028');b.box(-s.hx-14,3,34,5,1.4,10,'#a03030');
  b.box(s.hx+10,10,-10,1,20,1,'#787888');b.box(s.hx+8,20,-10,6,5,.6,'#f4f4f4');b.cyl(s.hx+5.6,18,-10,2,2,.4,8,'#f06020');
  for(let i=0;i<6;i++)b.box(-34+i*6,g+13,s.hz+22,.4,7,4.4,i%2?'#f86a10':'#f4f4f4');
  /* tally marks. Somebody has been counting something. */
  for(let j=0;j<3;j++)for(let i=0;i<9;i++)if(i%5!==4)b.box(40+i*1.8+j*20,7,-s.hz-9.8,.5,4,.3,'#e8e8f0')},
 slop(b,s,gy){const g=-gy;
  /* a loading wheel that will not finish, a cursor, a stack of windows nobody closed */
  for(let i=0;i<8;i++){const a=i*.7854;b.sph(-150+Math.cos(a)*16,70+Math.sin(a)*16,-120,4,4,2,5,3,i<3?'#ffffff':'#8878a8')}
  for(let i=0;i<5;i++){b.box(130+i*6,36+i*6,-110-i*3,46,30,1,'#f4f4f8','#ffffff');b.box(130+i*6,52.5+i*6,-109.4-i*3,46,4,1,['#3a7af0','#ff2e88','#19e3ff','#b6ff00','#c8a8ff'][i]);b.box(150+i*6,52.5+i*6,-108.8-i*3,3,3,1,'#e83030')}
  /* a T-posing statue of nobody, and a stock photo tree with the watermark still on */
  b.box(-s.hx-40,10,10,6,14,5,'#c8c8d0');b.box(-s.hx-40,15,10,26,3,3,'#c8c8d0');b.sph(-s.hx-40,20,10,3.4,3.6,3.4,6,4,'#c8c8d0');b.cyl(-s.hx-40,0,10,8,9,3,8,'#8878a8');
  for(let i=0;i<9;i++)b.cyl(s.hx+30+(i%3)*5,3+((i/3)|0)*4,40,2,2,3.6,7,'#e83030','#f4f4f4')},
 cinder(b,s,gy){const g=-gy;
  /* cages of glowmoss on chains, a tool crib, lunch pails, a shrine to whoever fell */
  for(let i=0;i<8;i++){const x=-s.hx+12+i*(s.hx*2-24)/7;b.box(x,44,-s.hz-12,.5,30,.5,'#282028');b.box(x,26,-s.hz-12,4,6,4,'#3a3038');b.box(x,26,-s.hz-12,3,4.4,3,'#78e0a0','#c8ffe0')}
  b.box(-60,5,-s.hz-9,18,10,5,'#5a3418','#7a4a28');for(let i=0;i<6;i++)b.box(-67+i*2.8,7,-s.hz-6.3,.7,5,.4,'#c8c8d0');
  for(let i=0;i<4;i++){b.box(10+i*5,1.6,-s.hz-7.6,3,3.2,2.4,['#c8c8d0','#4868d8','#e83030','#c8a040'][i]);b.box(10+i*5,3.6,-s.hz-7.6,1.6,.5,.5,'#282028')}
  b.box(58,4,-s.hz-8,10,8,4,'#3a3038','#585060');for(let i=0;i<5;i++)b.cyl(54.5+i*1.8,8,-s.hz-7.4,.4,.4,2+R3(i)*2,4,'#f4f0e0');b.box(58,13,-s.hz-9,4,5,.6,'#c8a040')},
 debate(b,s,gy){const g=-gy;
  /* the food truck, the porta-johns, the merch table, cacti, a satellite van */
  b.box(-s.r-80,g+12,60,40,20,20,'#f4f4f4','#ffffff');b.box(-s.r-80,g+16,70.4,20,8,.6,'#282038');b.box(-s.r-80,g+24,74,24,1,8,'#e83030','#f8d030');for(const x of[-12,12])b.cyl(-s.r-80+x,g,66,4,4,4,8,'#282028');
  for(let i=0;i<4;i++){b.box(s.r+60+i*11,g+10,80,9,20,9,'#3878c8','#58a0e8');b.box(s.r+60+i*11,g+10,84.6,5,14,.4,'#e8f0f8')}
  b.box(s.r+60,g+5,30,24,1,9,'#a87848');for(let i=0;i<6;i++)b.box(s.r+50+i*4,g+6.6,30,3,2.4,3,i%2?'#ffd400':'#181818');
  for(let i=0;i<12;i++){const a=i*.52+.3,r=s.r+130+R3(i)*90,x=Math.cos(a)*r,z=Math.sin(a)*r;b.cyl(x,g,z,3,3,22,6,'#58883a','#88b860');b.cyl(x+5,g+8,z,1.6,1.6,8,5,'#58883a','#88b860');b.box(x+3,g+8,z,5,2.4,2.4,'#58883a')}
  b.box(s.r+110,g+11,-40,34,18,16,'#e8e8f0','#ffffff');b.cyl(s.r+110,g+20,-40,1,1,16,5,'#787888');b.sph(s.r+110,g+38,-40,9,3,9,8,3,'#c8c8d0','#ffffff');
  /* bones of the moderator */
  b.sph(-s.r-20,g+2,-20,2.6,2.4,3,5,4,'#f0e8d0');for(let i=0;i<4;i++)b.box(-s.r-26-i*2,g+1,-20+(i%2)*3,.8,.8,6,'#f0e8d0')},
 stand(b,s,gy){const g=-gy;
  /* sunflowers, the corn, a coop, the tractor's shed, a mailbox, hay */
  for(let i=0;i<14;i++){const x=-s.hx-20-R3(i)*60,z=-40+i*9;b.box(x,g+9,z,.8,18,.8,'#3c8840');b.cyl(x,g+17,z+.6,4,4,1,8,'#f8d030','#fff3b0');b.cyl(x,g+17,z+1.2,1.8,1.8,.6,6,'#5a3418')}
  for(let j=0;j<5;j++)for(let i=0;i<12;i++)b.cyl(s.hx+40+i*8,g,-s.hz-60-j*10,2,1,14+R3(i,j)*4,4,'#58a848','#c8d058');
  b.box(-30,g+7,-s.hz-70,22,14,16,'#c83830','#e85848');b.cyl(-30,g+14,-s.hz-70,18,0,8,4,'#f4f4f4');b.box(-30,g+4,-s.hz-61.8,5,6,.4,'#281c10');b.box(-22,g+2,-s.hz-58,10,.6,6,'#a87848');
  b.box(s.hx+30,g+6,s.hz+10,1,12,1,'#8a6038');b.box(s.hx+30,g+12,s.hz+11,4,3,6,'#4868d8');b.box(s.hx+32.2,g+13,s.hz+12,.4,3,1,'#e83030');
  for(let i=0;i<5;i++)b.xf(-s.hx-40+i*13,g+5,-s.hz-30,0,0,1.5708).cyl(0,-5,0,5,5,10,8,'#e8c860','#fff0a0').rst()},
 gas(b,s,gy){const g=-gy;
  /* vending machines, the propane cage, a payphone, newspaper boxes, oil stains, the car wash */
  for(let i=0;i<3;i++){b.box(-56+i*10,8,-s.hz-9,8,16,6,['#e83030','#3878c8','#58a848'][i],'#ffffff');b.box(-56+i*10,10,-s.hz-5.8,6,8,.4,'#182030');b.box(-56+i*10,3,-s.hz-5.8,5,2,.4,'#181818')}
  b.box(44,6,-s.hz-9,16,12,6,'#787888');for(let i=0;i<4;i++)b.cyl(38.5+i*3.6,1,-s.hz-9,1.5,1.5,7,6,'#f4f4f4','#c8c8d0');
  b.box(-s.hx-14,10,0,5,20,5,'#3878c8','#58a0e8');b.box(-s.hx-11.4,11,0,.4,6,3,'#182030');
  for(let i=0;i<3;i++)b.box(s.hx+10,g+4.5,-30+i*6,5,9,4.4,['#e83030','#f8d030','#3878c8'][i]);
  b.box(s.hx+110,g+14,-40,50,28,60,'#484858','#686878');b.box(s.hx+85,g+11,-40,.6,22,30,'#182030');for(let i=0;i<5;i++)b.cyl(s.hx+96,g,-58+i*9,2.4,2.4,22,6,i%2?'#3878c8':'#e83030');
  for(let i=0;i<12;i++)b.cyl(-70+i*13+R3(i)*6,g+.05,s.hz+26+R3(i,2)*20,4+R3(i,3)*3,4,.2,7,'#101018')},
 hall(b,s,gy){const g=-gy;
  /* THE DOME: ribs of it over the whole town */
  for(let k=0;k<5;k++){const yaw=k*.628;for(let i=1;i<9;i++){const a=i/9*3.1416,r=560;b.xf(Math.cos(yaw)*Math.cos(a)*r,g+Math.sin(a)*380,Math.sin(yaw)*Math.cos(a)*r-80,0,-yaw,a+1.5708).box(0,0,0,6,200,6,'#a898d8','#e0d8ff').rst()}}
  /* satellite dishes, a flag row, the window cleaner's cradle, the Mayor's deck chair and cooler */
  for(let i=0;i<5;i++){b.box(-s.hx-8,g+gy*.5+6,-40+i*20,1,gy+12,1,'#c8c8d0');}
  b.box(s.hx+6,-14,20,6,6,14,'#f8d030','#fff3b0');b.box(s.hx+6,6,14,.5,36,.5,'#282038');b.box(s.hx+6,6,26,.5,36,.5,'#282038');
  b.box(-44,2,-s.hz+8,10,1,5,'#e83030','#f4f4f4');b.xf(-49,5,-s.hz+8,0,0,.6).box(0,0,0,7,1,5,'#e83030','#f4f4f4').rst();b.box(-36,2,-s.hz+8,4,4,3,'#3878c8','#f4f4f4');
  /* other roofs, lower, with their own tanks and washing */
  for(let i=0;i<10;i++){const a=i*.63+.4,r=150+R3(i)*70,x=Math.cos(a)*r,z=Math.sin(a)*r-30,h=20+R3(i,2)*30;if(z>80)continue;b.box(x,g+h/2,z,40,h,36,'#787090','#9890b0');b.cyl(x+8,g+h,z,6,6,9,7,'#586078','#7880a0');for(let j=0;j<4;j++)b.box(x-12+j*6,g+h*.5,z+18.2,3,4,.4,'#f8e8a0')}},
 data(b,s,gy){const g=-gy;
  /* rows of racks beyond the wall, the cage, the whiteboard, a desk nobody sits at, pizza boxes */
  for(let j=0;j<3;j++)for(let i=0;i<9;i++){const x=-96+i*24,z=-s.hz-34-j*26;b.box(x,13,z,16,38,10,'#182030','#283850');for(let k=0;k<6;k++)b.box(x,2+k*5,z+5.2,13,.5,.3,'#0c1220')}
  b.box(-s.hx-16,8,20,6,16,26,'#283850');for(let i=0;i<7;i++)b.box(-s.hx-12.8,8,9+i*3.6,.3,16,.3,'#8898a8');
  b.box(s.hx+11,10,-10,.6,12,22,'#f4f4f8');b.box(s.hx+10.6,10,-10,.4,13,23,'#787888');
  b.box(s.hx+16,5,26,10,1,18,'#a87848');b.box(s.hx+16,8,24,2,5,8,'#182030');b.box(s.hx+14.8,8,24,.3,4,7,'#58d8b0');for(let i=0;i<4;i++)b.box(s.hx+16,6+i*.7,32,6,.6,6,'#c89858')},
 pier(b,s,gy){const g=-gy;
  /* the bait shack's things: coolers, buckets, a fish on a hook, life rings, the tide board */
  for(let i=0;i<3;i++)b.box(-70+i*7,2,-s.hz+3,5,4,3.4,['#e83030','#3878c8','#f4f4f4'][i],'#ffffff');
  for(let i=0;i<6;i++){const x=-90+i*36;b.cyl(x,1,s.hz-1,2.6,2.6,.8,8,'#e83030');b.cyl(x,1.1,s.hz-1,1.4,1.4,.8,8,'#f4f4f4')}
  /* rocks, a wreck's ribs, channel markers, the far shore's pines */
  for(let i=0;i<9;i++){const x=-200+i*50+R3(i)*20,z=-s.hz-80-R3(i,2)*90;b.sph(x,g,z,10+R3(i,3)*8,5+R3(i,4)*5,9,6,4,'#585868','#8888a0')}
  for(let i=0;i<7;i++)b.xf(150+i*8,g,-s.hz-60,0,0,.3-i*.1).cyl(0,0,0,1.6,.6,18,5,'#5a3a26','#8a6038').rst();
  for(let i=0;i<4;i++){const x=-150+i*100,z=s.hz+70+(i%2)*30;b.cyl(x,g,z,2.4,1.6,12,6,i%2?'#e83030':'#58a848');b.sph(x,g+13,z,1.6,1.6,1.6,5,3,'#f8f0a0')}
  for(let i=0;i<22;i++){const x=-330+i*30,z=-s.hz-250-R3(i)*30;b.cyl(x,g,z,12,0,44+R3(i,2)*20,5,'#285848','#48886a')}},
 lanes(b,s,gy){const g=-gy;
  /* scoreboards over the lanes, the disco ball's mount, the cosmic-bowling stars on the back wall */
  for(let i=0;i<4;i++){b.box(-57+i*38,34,-s.hz-18,26,10,2,'#181420','#282038');b.box(-57+i*38,34,-s.hz-16.8,24,8,.4,'#102838')}
  b.box(0,58,0,1,10,1,'#282038');
  for(let i=0;i<30;i++)b.box(-s.hx+R3(i)*s.hx*2,12+R3(i,2)*18,-s.hz-27.6,2,2,.4,['#ff2e88','#19e3ff','#f8d030','#b6ff00'][i%4]);
  /* shoes in the cubbies, a claw machine, a mop bucket */
  for(let j=0;j<3;j++)for(let i=0;i<8;i++)b.box(s.hx+14,3+j*4,-30+i*4,3,2,3,i%2?'#e83030':'#3878c8','#f4f4f4');
  b.box(-s.hx-14,10,-20,10,20,10,'#ff2e88','#ff80b8');b.box(-s.hx-9,13,-20,.4,10,8,'#c8f0ff');b.cyl(-s.hx-12,0,10,3,2.6,5,7,'#f8d030');b.box(-s.hx-12,9,10,.6,14,.6,'#a87848')},
 studio(b,s,gy){const g=-gy;
  /* cables taped to the floor outside the set, road cases, the snack table, a gong, cue cards */
  for(let i=0;i<5;i++)b.box(-40+i*20,g+.2,s.hz+14+R3(i)*8,18,.4,1,'#101014');
  for(let i=0;i<3;i++){b.box(s.hx+14,4+i*0,20+i*11,9,8,9,'#181820','#383848');b.box(s.hx+14,8.2,20+i*11,9.4,.6,9.4,'#c8c8d0')}
  b.box(-s.hx-14,5,24,8,1,20,'#f4f4f4');for(let i=0;i<6;i++)b.cyl(-s.hx-14,5.6,16+i*3.2,1.2,1.2,2+R3(i)*2,6,['#e83030','#f8d030','#58a848','#ff2e88'][i%4]);
  b.cyl(-s.hx-14,0,-24,.8,.8,18,5,'#383848');b.xf(-s.hx-12,12,-24,0,0,1.5708).cyl(0,0,0,6,6,1,10,'#c8a040','#f8e080').rst();
  /* the control room window, up and behind */
  b.box(0,40,-s.hz-30,60,16,2,'#181820');b.box(0,40,-s.hz-28.8,56,12,.4,'#283850');for(let i=0;i<9;i++)b.box(-24+i*6,35.6,-s.hz-28.4,3,1.6,.4,['#58d8b0','#e83030','#f8d030'][i%3])},
 cellar(b,s,gy){const g=-gy;
  /* the wheel he spins for you, hourglasses on every shelf, a rack of contracts, scales */
  b.xf(-s.r-34,24,-10,0,1.2,1.5708).cyl(0,0,0,18,18,2,12,'#7a1c1c','#c83030').rst();
  for(let i=0;i<7;i++){const a=2.6+i*.22,x=Math.cos(a)*(s.r+22),z=Math.sin(a)*(s.r+22);b.cyl(x,2,z,2,.4,3,6,'#f8e8a0');b.cyl(x,5,z,.4,2,3,6,'#f8e8a0');b.cyl(x,1.4,z,2.4,2.4,.6,6,'#7a4a28');b.cyl(x,8,z,2.4,2.4,.6,6,'#7a4a28')}
  for(let j=0;j<4;j++)for(let i=0;i<10;i++)b.xf(s.r+26,6+j*5,-30+i*4,0,0,1.5708).cyl(0,0,0,1.2,1.2,5,6,'#f4f0e0','#ffffff').rst();
  b.box(s.r+10,6,30,1,12,1,'#c8a040');b.box(s.r+10,12,30,14,1,1,'#c8a040');b.cyl(s.r+4,7,30,3.4,2,1,7,'#c8a040','#f8e080');b.cyl(s.r+16,9,30,3.4,2,1,7,'#c8a040','#f8e080');b.sph(s.r+4,8.6,30,2,1.4,2,5,3,'#f8d030')},
 dogpark(b,s,gy){const g=-gy;
  /* a duck pond, the ice cream cart, a notice board, tennis balls everywhere */
  b.cyl(s.hx+70,g,60,34,34,.6,12,'#3878a8','#68b8e0');for(let i=0;i<5;i++)b.cyl(s.hx+70+Math.cos(i*1.3)*24,g,60+Math.sin(i*1.3)*24,1,.4,9+i,4,'#58a848');
  b.box(-s.hx-30,g+7,50,14,10,8,'#f4f4f4','#ffffff');b.box(-s.hx-30,g+18,50,18,1,12,'#f06898','#88c8f0');for(const x of[-5,5])b.cyl(-s.hx-30+x,g,54,3,3,2,8,'#282028');b.cyl(-s.hx-30,g+12,50,.5,.5,6,4,'#c8c8d0');
  b.box(s.hx+14,g+10,-30,1,20,1,'#8a6038');b.box(s.hx+14,g+16,-30,1,10,14,'#a87848','#c89858');for(let i=0;i<5;i++)b.box(s.hx+13.4,g+13+((i*7)%5),-35+i*2.6,.3,3,2.2,['#f4f4f4','#f8d030','#f06898','#88c8f0'][i%4]);
  for(let i=0;i<16;i++)b.sph(-s.hx-10-R3(i)*60,g+1,-50+R3(i,2)*120,1,1,1,5,3,'#c8e830')},
 tribunal(b,s,gy){const g=-gy;
  /* portraits of every Mayor (one man), filing boxes to the ceiling, the stenographer's desk, a water cooler */
  for(let i=0;i<6;i++){const x=-60+i*24;b.box(x,34,-s.hz-39,12,15,1,'#c8a040','#f8e080');b.box(x,34,-s.hz-38.4,9.6,12.6,.4,'#3a3050');b.sph(x,35,-s.hz-38,3,3.4,.6,6,4,'#f4d0b8');b.box(x,30,-s.hz-38,7,4,.6,'#b8a8e8');b.box(x,37.6,-s.hz-37.8,4,1.4,.5,'#c8c8d0')}
  for(let j=0;j<5;j++)for(let i=0;i<4;i++)b.box(-s.hx-14,3+j*5.4,-30+i*8,9,5,7,'#c89858','#e8c088');
  b.box(-26,4,-s.hz+2,10,1,6,'#7a4a28');b.box(-26,6,-s.hz+2,5,3,4,'#282038');b.box(-26,2,-s.hz+6,5,4,4,'#5a3418');
  b.cyl(s.hx+12,0,-16,3,3,10,8,'#f4f4f4');b.cyl(s.hx+12,10,-16,2.6,2.2,6,8,'#88c8f0','#c0e4ff')}};

const LIFE3={
 garden(H){const{s,gy,t}=H,g=-gy;
  flock3(H,5,40,70,-90,70,'#f4f4f4',.25);
  /* the sprinkler */
  for(let i=0;i<8;i++){const u=(t*.9+i/8)%1,a=t*1.2+i*.4;H.sp(-s.hx-52+Math.cos(a)*u*18,g+2+Math.sin(u*3.14)*10,-70+Math.sin(a)*u*18,1.6,[.7,.9,1],.7*(1-u),false)}
  /* petals, pond ripples, laundry, bees on the beds, a frog */
  motes3(H,12,-s.hx-20,s.hx+20,50,-gy,-s.hz-30,s.hz+20,[1,.75,.85],1.8,-.07,.9,false);
  for(let i=0;i<3;i++){const u=(t*.4+i/3)%1;H.sp(-s.hx-40+i*6-6,g+1,74+i*4,4+u*12,[.8,.95,1],.5*(1-u),false,1+u*2)}
  for(let i=0;i<8;i++)H.sp(-s.hx+20+i*18+Math.sin(t*3+i)*5,g+7+Math.cos(t*5+i*2)*2,-s.hz-9+Math.sin(t*2+i)*3,1,[1,.85,.2],.9,false);
  const j=Math.abs(Math.sin(t*1.4))*6;H.ball(-s.hx-22,g+1.6+j,62,1.8,'#58a848',1.3)},
 hearth(H){const{s,gy,t}=H,g=-gy;
  /* steam off the cauldron, sparks up the chimney, candles on the long table, the mushrooms breathing */
  for(let i=0;i<6;i++){const u=(t*.3+i/6)%1;H.sp(s.hx+18+Math.sin(t+i)*2,9+u*22,18,4+u*7,[.9,.9,1],.35*(1-u),false)}
  motes3(H,8,s.hx+10,s.hx+20,8,60,-6,6,[1,.7,.2],1.3,.5,.9);
  for(let i=0;i<4;i++){const f=Math.sin(t*13+i*3)*.4;H.sp(-28+i*12,g+11+f*.3,-s.hz-22,3+f,[1,.8,.35],.9)}
  for(let i=0;i<10;i++){const a=i*2.3,x=Math.cos(a)*(s.hx+26+R3(i)*20),z=Math.sin(a)*(s.hz+24+R3(i,2)*18);H.sp(x,g+6+R3(i,3)*3,z,7+Math.sin(t*1.5+i)*2,i%2?[1,.4,.3]:[.4,.9,1],.3+Math.sin(t*1.5+i)*.12)}
  /* the rocking chair's cat, and dust in the light */
  H.ball(-s.hx-14,6+Math.sin(t*.8)*.15,-14,2.6,'#e89040',1.8);H.ball(-s.hx-14,8.2,-12.4,1.5,'#e89040');
  motes3(H,14,-s.hx,s.hx,4,50,-s.hz,s.hz,[1,.9,.7],.9,.05,.5,false)},
 vault(H){const{s,gy,t}=H,g=-gy;
  /* fish with lights in them, going round the slab */
  for(let i=0;i<7;i++){const a=t*(.25+R3(i)*.2)*(i%2?1:-1)+i,r=s.hx+26+R3(i,2)*50,x=Math.cos(a)*r,z=Math.sin(a)*r*.8,c=[[.4,1,.9],[1,.8,.3],[.6,.7,1]][i%3];
   H.ball(x,g-1.5,z,3,i%3===1?'#f8c040':'#58d8c8',1.2);H.sp(x,g+.5,z,12,c,.4)}
  /* drips from the dark, and the rings they make */
  for(let i=0;i<8;i++){const u=(t*.5+R3(i))%1,x=(R3(i,3)-.5)*260,z=-s.hz-20-R3(i,4)*60;if(u<.6)H.sp(x,90*(1-u/.6)+g,z,1.4,[.7,.9,1],.8,false,4);else{const k=(u-.6)/.4;H.sp(x,g+.6,z,4+k*14,[.7,.9,1],.5*(1-k),false,1+k*2)}}
  /* the pipe somebody patched is still leaking */
  for(let i=0;i<5;i++){const u=(t*1.2+i/5)%1;H.sp(20+u*5,g+38-u*u*38,-s.hz-64,2.2,[.6,.85,1],.8,false)}
  /* bubbles, shafts of light, the door's wheel thinking about turning, a crate that floats */
  motes3(H,10,-s.hx-60,s.hx+60,g,g+16,-s.hz-50,s.hz+10,[.8,.95,1],1.4,.25,.6,false);
  for(let i=0;i<4;i++)H.sp(-90+i*60,40,-s.hz-40,26,[.5,.8,1],.07+Math.sin(t*.6+i)*.03,true,120);
  H.sp(0,g+30,-s.hz-78,30+Math.sin(t*2)*4,[1,.85,.4],.25);
  H.cube(-40+Math.sin(t*.2)*20,g+1+Math.sin(t*1.3)*.6,s.hz+34,8,7,8,'#a87848',t*.1,Math.sin(t)*.1)},
 core(H){const{s,gy,t}=H,g=-gy;
  /* the lava spits */
  for(let i=0;i<9;i++){const u=(t*.45+R3(i))%1,a=R3(i,2)*6.28+Math.floor(t*.45+R3(i))*2.4,r=s.r+30+R3(i,3)*90,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>60)continue;
   H.sp(x,g+Math.sin(u*3.14)*34,z,5*(1-u*.5),[1,.6,.15],.95);H.sp(x,g+1,z,10+u*18,[1,.4,.1],.4*(1-u),true,2)}
  /* falls of it down the far wall, the runes taking turns, the forge still warm */
  for(let k=0;k<3;k++){const x=-150+k*150;for(let i=0;i<6;i++){const u=(t*.5+i/6)%1;H.sp(x+Math.sin(i)*3,g+120*(1-u),-210,14,[1,.5+u*.3,.1],.8,true,26)}H.sp(x,g+4,-206,50,[1,.5,.1],.4)}
  for(let i=0;i<12;i++){const a=i/12*6.2832,on=((t*2|0)%12)===i;H.sp(Math.cos(a)*(s.r+5),1.2,Math.sin(a)*(s.r+5),on?9:4,[1,.7,.2],on?.9:.35)}
  H.sp(-s.r-30,g+11,-34,12+Math.sin(t*7)*2,[1,.5,.15],.6);
  /* ash coming down, embers going up, something long in the lava */
  motes3(H,16,-140,140,g,90,-160,40,[1,.6,.2],1.6,.18,.9);motes3(H,10,-120,120,90,g,-120,60,[.5,.45,.45],1.5,-.06,.6,false);
  const st=t*.35;for(let i=0;i<9;i++){const a=st-i*.09,y=g-6+Math.sin(a*6+1)*13;if(y>g-3)H.ball(Math.cos(a)*(s.r+70),y,Math.sin(a)*(s.r+70)-20,6-i*.4,i?'#a82818':'#f86030')}},
 sunkeep(H){const{s,gy,t}=H,g=-gy;
  flock3(H,7,0,84,-150,120,'#f8f8f8',.2);
  for(const sx of[-1,1]){flag3(H,sx*(s.hx+26),66,-s.hz-14,14,8,sx<0?'#c83830':'#f8d030',0);H.cube(sx*(s.hx+26),62,-s.hz-14,.8,12,.8,'#7a4a28')}
  /* the watch walking the far battlement, a brazier, clouds, smoke from the town's chimneys, the sun */
  for(let i=0;i<3;i++){const p=pace3(H,-s.hx+10,-s.hz-5,s.hx-10,-s.hz-5,.05,i*.66);H.cube(p[0],9.5+Math.abs(Math.sin(t*6+i))*.6,p[1],3.4,7,2.6,'#a8b8d8');H.ball(p[0],15,p[1],2,'#f0c8a0');H.cube(p[0]+p[2]*2,12,p[1],.5,16,.5,'#7a4a28')}
  H.sp(70,6+Math.sin(t*12)*.5,-s.hz-9,7,[1,.6,.2],.9);
  for(let i=0;i<6;i++){const x=((t*4+i*130)%780)-390;H.sp(x,150+i*14,-420,90+i*10,[1,1,1],.5,false,34)}
  for(let i=0;i<16;i+=3){const x=-210+i*28+R3(i)*10+5,z=-s.hz-70-R3(i,2)*110;for(let k=0;k<3;k++){const u=(t*.2+k/3+i)%1;H.sp(x+u*10,g+30+u*30,z,5+u*8,[.9,.9,.9],.3*(1-u),false)}}
  H.sp(-260,230,-520,120,[1,.95,.6],.9);H.sp(-260,230,-520,300,[1,.9,.5],.18);
  /* the market under the wall, shopping */
  for(let i=0;i<6;i++){const p=pace3(H,-150+i*40,-s.hz-40-i*6,-110+i*40,-s.hz-60-i*3,.08+i*.01,i*.3);H.cube(p[0],g+4,p[1],3,7,2.6,FOLKC[i%8]);H.ball(p[0],g+9,p[1],1.8,'#f0c8a0')}},
 lantern(H){const{s,gy,t}=H,g=-gy;
  /* the Lantern: what light still comes out, and what leaks through the crack */
  const fl=.75+Math.sin(t*1.7)*.12+(Math.sin(t*23)>.96?-.4:0);H.sp(0,g+16,-242,130,[1,.85,.45],.4*fl);H.sp(0,g+16,-242,300,[1,.8,.4],.14*fl);
  for(let i=0;i<6;i++){const u=(t*.25+i/6)%1;H.sp(-4+i*3+Math.sin(t+i)*3,g-2+i*6-u*30,-216+u*50,5,[1,.9,.5],.8*(1-u))}
  /* stars, the moon, one that falls */
  for(let i=0;i<40;i++){const a=R3(i)*6.28,r=500+R3(i,2)*200;H.sp(Math.cos(a)*r,260+R3(i,3)*260,Math.sin(a)*r-100,3+R3(i,4)*3,[.9,.95,1],.5+Math.sin(t*2+i*3)*.35)}
  H.sp(330,380,-520,90,[.9,.95,1],.95);H.sp(330,380,-520,220,[.6,.7,1],.2);H.sp(350,392,-518,60,[.04,.06,.14],1,false);
  {const u=(t*.22)%1;if(u<.14){const k=u/.14;H.sp(-300+k*340,420-k*150,-480,7,[1,1,1],1-k,true);H.sp(-320+k*340,430-k*150,-480,5,[1,1,1],.5*(1-k),true)}}
  /* fireflies, the lights left at the graves, moths at them, somebody carrying a lamp up the path */
  motes3(H,22,-s.r-40,s.r+40,-4,30,-s.r-40,s.r+30,[.8,1,.4],1.8,.04,.9);
  for(let i=0;i<9;i++){const a=3.5+i*.3,r=s.r+26+R3(i)*14;H.sp(Math.cos(a)*r+3.4,-7.4,Math.sin(a)*r+2,6+Math.sin(t*3+i)*1.2,[1,.85,.4],.7)}
  for(let i=0;i<5;i++){const u=((t*.03+i*.2)%1),x=-200+u*150,z=120-u*150,y=g-60+u*(gy+54);H.sp(x,y+8,z,6,[1,.8,.4],.9);H.cube(x,y+3.5,z,3,7,2.6,'#3a5068')}
  /* window lights in the village coming on and off */
  for(let i=0;i<26;i+=2){const a=i*.242,r=250+R3(i)*60,z=Math.sin(a)*r-40;if(z>60||Math.sin(t*.3+i)<-.2)continue;H.sp(Math.cos(a)*r,g-66,z+8,7,[1,.85,.4],.6)}},
 prison(H){const{s,gy,t}=H,g=-gy;
  /* rats on the wall, the laundry in the wind, a spotlight hunting the yard outside, a ball nobody is getting back */
  for(let i=0;i<3;i++){const p=pace3(H,-s.hx,-s.hz-6,s.hx,-s.hz-6,.12+i*.03,i*.7);H.cube(p[0],.9,p[1]+12.5,2.4,1.2,1.2,'#585058');H.cube(p[0]-p[2]*2,1,p[1]+12.5,2,.3,.3,'#c88898')}
  const a=t*.5;H.sp(Math.cos(a)*(s.hx+60),g+1,Math.sin(a*1.3)*(s.hz+50),34,[1,1,.8],.25,true,6);
  const by=Math.abs(Math.sin(t*2.2))*14;H.ball(s.hx+16,1.6+by,-4,1.9,'#f06020')},
 slop(H){const{s,gy,t}=H,g=-gy;
  /* the wheel loads, the cursor wanders, the ads take turns. The ad copy is Grok Fable Astra's. */
  const k=(t*8|0)%8;H.sp(-150+Math.cos(k*.7854)*16,70+Math.sin(k*.7854)*16,-118,12,[1,1,1],.9);
  const cx=Math.sin(t*.4)*120,cy=50+Math.cos(t*.55)*26;H.cube(cx,cy,-90,3,9,1,'#ffffff',0,.5);H.cube(cx+2.6,cy-3.4,-90,2,6,1,'#ffffff',0,-.4);
  const AD=[['HOT SINGLE GPUs','IN YOUR AREA'],['Doctors HATE','this one brain cell'],['Local user gains 67 aura','with this one weird trick'],["Your van's extended warranty",'is about to expire']],i=(t*.25|0)%4;
  H.sign(AD[i],'#f4f4f8','#181020',160,58,-121,40,18,0,0,256,96);H.sign(AD[(i+2)%4],'#ffe9f4','#181020',-100,34,-s.hz-70,44,20,.4,0,256,96);
  /* pixels falling off the edge of the world */
  motes3(H,18,-s.hx-60,s.hx+60,60,g,-s.hz-60,s.hz,[1,.2,.6],2.2,-.12,.9,false);motes3(H,10,-s.hx-60,s.hx+60,60,g,-s.hz-60,s.hz,[.1,.9,1],2.2,-.1,.9,false)},
 cinder(H){const{s,gy,t}=H,g=-gy;
  /* an ore cart on the back rail, the glowmoss cages swinging, drips of slag, the shift whistle's steam */
  const p=pace3(H,-s.hx-60,-s.hz-22,s.hx+60,-s.hz-22,.04,0);H.cube(p[0],5,p[1],12,6,7,'#484048');H.cube(p[0],8.6,p[1],10,2,5,'#f86030');H.sp(p[0],10,p[1],10,[1,.5,.15],.5);for(const w of[-4,4])H.ball(p[0]+w,1.4,p[1]+3.6,1.5,'#282028');
  H.cube(0,1,-s.hz-22,s.hx*2+140,.5,.8,'#585060');
  for(let i=0;i<8;i++){const x=-s.hx+12+i*(s.hx*2-24)/7;H.sp(x+Math.sin(t*1.2+i)*1.2,26,-s.hz-12,9+Math.sin(t*2+i),[.5,1,.7],.45)}
  for(let i=0;i<7;i++){const u=(t*.6+R3(i))%1,x=(R3(i,2)-.5)*s.hx*2.4;H.sp(x,80-u*u*(80+gy),-s.hz-40-R3(i,3)*40,2.4,[1,.6,.15],.95,true,5)}
  for(let i=0;i<5;i++){const u=(t*.4+i/5)%1;H.sp(58+Math.sin(t*9+i)*.3,9+R3(i)*2+u*2,-s.hz-7.4+(i-2)*1.8-58+58,1.6,[1,.8,.4],.8)}
  /* workers on the far tier, small, carrying things */
  for(let i=0;i<4;i++){const q=pace3(H,-120+i*50,-s.hz-64,-80+i*50,-s.hz-64,.07,i*.5);H.cube(q[0],31,q[1],3,7,2.6,i%2?'#3a3440':'#7a3ab0');H.ball(q[0],36,q[1],1.8,'#e8b890');H.cube(q[0]+q[2]*2,33,q[1],3,3,3,'#a87848')}},
 debate(H){const{s,gy,t}=H,g=-gy;
  /* vultures, a camera drone, the day counter, heat off the badlands, a wrapper in the wind */
  flock3(H,4,0,120,-60,90,'#281c1c',.15,1.6);
  const a=t*.6,dx=Math.cos(a)*(s.r+16),dz=Math.sin(a)*(s.r+16);if(dz<30){H.cube(dx,30+Math.sin(t*3)*2,dz,4,1.6,4,'#282038');H.sp(dx,30.6+Math.sin(t*3)*2,dz,3,[1,.1,.1],Math.sin(t*10)>0?1:.1);for(const q of[[-3,-3],[3,-3],[-3,3],[3,3]])H.cube(dx+q[0],31.4+Math.sin(t*3)*2,dz+q[1],3.4,.2,.6,'#c8c8d0',t*40)}
  H.sign(['DAY 400','NOBODY HAS WON'],'#181818','#ffd400',-s.r-80,g+34,62,36,12,.5,0,256,80);
  for(let i=0;i<6;i++)H.sp(-200+i*80,g+6+Math.sin(t*2+i)*2,-260,70,[1,.9,.6],.08,false,10);
  const u=(t*.1)%1;H.cube(-200+u*400,g+2+Math.abs(Math.sin(t*4))*5,90,3,.3,2,'#f4f4f4',t*3,t*5);
  /* the truck's queue */
  for(let i=0;i<5;i++){H.cube(-s.r-66+i*6,g+3.5+(i===((t|0)%5)?.6:0),78,3,7,2.6,FOLKC[(i*3)%8]);H.ball(-s.r-66+i*6,g+9,78,1.8,FOLKS[i%4])}},
 stand(H){const{s,gy,t}=H,g=-gy;
  /* June's chickens, crows on the scarecrow's side, bees on the sunflowers, clouds, a kite somebody lost */
  for(let i=0;i<6;i++){const p=pace3(H,-50+i*14,-s.hz-52-(i%3)*5,-30+i*14,-s.hz-46-(i%2)*8,.1+R3(i)*.1,R3(i,2)*2),bob=Math.abs(Math.sin(t*5+i*2))*1.2;
   H.ball(p[0],g+2+bob*.3,p[1],2,i%2?'#f4f4f4':'#a85838',1.6);H.ball(p[0]+p[2]*1.6,g+3.6-bob,p[1],1,i%2?'#f4f4f4':'#a85838');H.cube(p[0]+p[2]*2.4,g+3.4-bob,p[1],.9,.5,.5,'#f8a030');H.cube(p[0]+p[2]*1.6,g+4.8-bob,p[1],.6,.8,.3,'#e83030')}
  flock3(H,4,-s.hx-50,40,-10,40,'#181818',.35);
  for(let i=0;i<8;i++)H.sp(-s.hx-20-R3(i*2)*60+Math.sin(t*3+i)*3,g+17+Math.cos(t*4+i)*2,-40+i*18+2,1,[1,.85,.2],.9,false);
  for(let i=0;i<5;i++){const x=((t*5+i*160)%820)-410;H.sp(x,170+i*12,-440,100,[1,1,1],.6,false,36)}
  const kx=150+Math.sin(t*.7)*20,ky=120+Math.sin(t*1.1)*10;H.cube(kx,ky,-160,10,10,.5,'#e83030',t*.2,.785);for(let i=1;i<5;i++)H.cube(kx-i*4,ky-8-i*7+Math.sin(t*3+i)*2,-160,2,2,.4,i%2?'#f8d030':'#3878c8')},
 gas(H){const{s,gy,t}=H,g=-gy;
  /* moths at the canopy lights, the vending machines' glow, a cat on the propane cage, a bag in the wind, steam from the grate */
  for(let k=0;k<4;k++)for(let i=0;i<4;i++){const a=t*(3+i)+i*2+k;H.sp(-60+k*40+Math.cos(a)*4,46+Math.sin(a*1.3)*3,Math.sin(a)*4,1.2,[1,1,.9],.8,false)}
  for(let i=0;i<3;i++)H.sp(-56+i*10,10,-s.hz-5,12,[[1,.3,.3],[.3,.6,1],[.4,1,.4]][i],.3+(i===1&&Math.sin(t*17)>.8?-.25:0));
  H.ball(44,13.6,-s.hz-9,2.6,'#282028',1.6);H.ball(46.4,15.4,-s.hz-9,1.5,'#282028');H.cube(41,14.5+Math.sin(t*2)*.6,-s.hz-9,.6,3,.6,'#282028',0,.5+Math.sin(t*2)*.3);H.sp(47.2,15.7,-s.hz-8,1,[.6,1,.3],.9);
  const u=(t*.07)%1;H.cube(-180+u*360,g+3+Math.abs(Math.sin(t*2.4))*8,s.hz+50,4,5,.3,'#f4f4f4',t*2,t*1.4);
  for(let i=0;i<5;i++){const v=(t*.3+i/5)%1;H.sp(-s.hx-30,g+v*26,30,5+v*9,[.8,.8,.9],.3*(1-v),false)}
  /* the car wash, running for nobody */
  for(let i=0;i<5;i++)H.cube(s.hx+96,g+11,-58+i*9,3,22,3,i%2?'#3878c8':'#e83030',t*4+i);H.sp(s.hx+86,g+26,-40,10,[.3,1,.4],Math.sin(t*3)>0?.8:.2)},
 hall(H){const{s,gy,t}=H,g=-gy;
  /* pigeons, the blimp, the Dome catching the light, the window cleaner going up and down */
  for(let i=0;i<6;i++){const x=-20+i*5+((i*7)%3),bob=Math.abs(Math.sin(t*6+i*2))*.6;H.ball(x,1.2,-s.hz+16+(i%2)*4,1.5,'#8888a0',1.2);H.ball(x+1,2.6-bob,-s.hz+16+(i%2)*4,.8,'#a8a8c0')}
  flock3(H,5,60,60,-80,60,'#8888a0',.5,.7);
  const bx=((t*6)%900)-450;H.ball(bx,220,-380,26,'#e8e8f0',56);H.cube(bx,198,-380,18,7,8,'#787090');H.sign(['RE-ELECT GLENN','(AGAIN)'],'#b8a8e8','#281c48',bx,180,-370,70,16,0,0,256,64);
  for(let i=0;i<8;i++){const a=t*.2+i*.8;H.sp(Math.cos(a)*400,g+250+Math.sin(a*2)*80,Math.sin(a)*300-80,30,[.9,.85,1],.25+Math.sin(t*2+i)*.15)}
  const wy=-14+Math.sin(t*.4)*14;H.cube(s.hx+6,wy+6,20,3,7,2.6,'#3878c8');H.ball(s.hx+6,wy+11,20,1.8,'#f0c8a0');H.cube(s.hx+3.6,wy+8+Math.sin(t*5)*2,20,.5,4,3,'#f4f4f4');
  /* the square's protest, signs going up and down */
  for(let i=0;i<8;i++)H.cube(-56+i*16,g+16+Math.abs(Math.sin(t*3+i*1.7))*5,s.hz+60+(i%3)*10,7,5,.5,i%2?'#f4f4f4':'#f8d030')},
 data(H){const{s,gy,t}=H,g=-gy;
  /* ten thousand little lights */
  for(let j=0;j<3;j++)for(let i=0;i<9;i++)for(let k=0;k<3;k++){const on=Math.sin(t*(3+R3(i,j)*9)+k*2+i)>0;if(on)H.sp(-96+i*24-4+k*4,6+((i+j+k)%6)*5,-s.hz-28.4-j*26,1.6,(i+k)%4?[.3,1,.5]:[1,.6,.1],.9)}
  /* the rack that is on fire a little, the robot vacuum, the alarm nobody answers, cold air */
  for(let i=0;i<4;i++){const u=(t*1.5+R3(i))%1;H.sp(48+R3(i,2)*8,20+u*12,-s.hz-28+u*4,1.4,[1,.9,.4],1-u)}H.sp(52,22,-s.hz-28,10+Math.sin(t*20)*3,[1,.6,.2],.25);
  for(let i=0;i<4;i++){const u=(t*.25+i/4)%1;H.sp(52,26+u*26,-s.hz-30,6+u*10,[.4,.4,.45],.35*(1-u),false)}
  const p=pace3(H,-s.hx-10,s.hz+12,s.hx+10,s.hz+12,.05,0);H.ball(p[0],g+1,p[1],3.4,'#282838',.3);H.sp(p[0]+p[2]*3,g+1.6,p[1],1.4,[.3,1,.5],.9);
  H.sp(0,52,-s.hz-12,26,[1,.1,.1],Math.sin(t*5)>0?.5:.05);
  motes3(H,10,-s.hx,s.hx,g,30,-s.hz-20,-s.hz,[.7,.9,1],5,.12,.15,false)},
 pier(H){const{s,gy,t}=H,g=-gy;
  /* gulls, fish that jump, bobbers, the buoy's bell light, a crab with somewhere to be, the sun going down */
  flock3(H,6,-40,60,-60,80,'#f8f8f8',.3);
  for(let i=0;i<3;i++){const u=(t*.3+i*.37)%1,x=-120+i*110+Math.floor(t*.3+i*.37)%3*20,z=s.hz+40+i*14;if(u<.3){const k=u/.3;H.ball(x+k*10,g+Math.sin(k*3.14)*12,z,2.2,'#88a8c8',1);}else if(u<.5){const k=(u-.3)/.2;H.sp(x+10,g+.6,z,4+k*14,[.9,.95,1],.6*(1-k),false,1+k*2)}}
  for(let i=0;i<4;i++){H.ball(-80+i*50,g+.6+Math.sin(t*2+i)*.5,s.hz+16+i*3,1.2,i%2?'#e83030':'#f4f4f4');H.cube(-80+i*50,g+8,s.hz+8+i*1.5,.2,.2,16+i*3,'#f4f4f4',0,0)}
  for(let i=0;i<4;i++){const x=-150+i*100,z=s.hz+70+(i%2)*30;H.sp(x,g+13,z,8,i%2?[1,.3,.3]:[.3,1,.4],Math.sin(t*2+i*1.5)>0?.9:.1)}
  const p=pace3(H,-s.hx+10,s.hz-3,s.hx-10,s.hz-3,.03,0);H.ball(p[0],1,p[1],1.8,'#e85838',.6);H.cube(p[0]-2,1.4,p[1],1,1,1,'#e85838');H.cube(p[0]+2,1.4,p[1],1,1,1,'#e85838');
  H.sp(260,g+50,-560,110,[1,.6,.3],.9);H.sp(260,g+50,-560,320,[1,.5,.25],.2);for(let i=0;i<7;i++)H.sp(200-i*22+Math.sin(t+i)*6,g+.6,-440+i*56,40-i*3,[1,.7,.4],.3,true,3)},
 lanes(H){const{s,gy,t}=H,g=-gy;
  /* the disco ball and what it throws, the scoreboards, the claw, the stars on the back wall */
  H.ball(0,50,0,6,'#d8d8e8');H.sp(0,50,0,14,[1,1,1],.3+Math.sin(t*6)*.1);
  for(let i=0;i<14;i++){const a=t*.7+i*.449,r=30+(i%4)*14,x=Math.cos(a)*r*1.6,z=Math.sin(a)*r;H.sp(x,.5,z,5,[[1,.2,.6],[.1,.9,1],[1,.9,.2],[.7,1,0]][i%4],.35,true,1.6)}
  for(let i=0;i<4;i++){const sc=((t*.2+i*3)|0)%10;H.sign([['STRIKE','GUTTER','SPARE','GUTTER'][(sc+i)%4],'FRAME '+(sc+1)],'#102838',['#19e3ff','#ff2e88','#f8d030','#b6ff00'][i],-57+i*38,34,-s.hz-16.4,23,7.4,0,.2,128,64)}
  H.cube(-s.hx-12,16+Math.sin(t*.8)*2,-20+Math.sin(t*.5)*2,1,5,1,'#c8c8d0');
  for(let i=0;i<30;i+=3)H.sp(-s.hx+R3(i)*s.hx*2,12+R3(i,2)*18,-s.hz-27,6,[[1,.2,.6],[.1,.9,1],[1,.9,.2]][i%3],.3+Math.sin(t*3+i)*.25)},
 studio(H){const{s,gy,t}=H,g=-gy;
  /* ON AIR, APPLAUSE, the meters in the control room, the producer, a boom mic, the gong waiting */
  H.sign(['ON AIR'],'#e83030','#ffffff',-44,40,-s.hz-27.6,18,7,0,Math.sin(t*2)>0?.5:0,128,48);
  if(Math.sin(t*.7)>.6)H.sign(['APPLAUSE'],'#f8d030','#181820',44,40,-s.hz-27.6,22,7,0,.5,128,48);
  for(let i=0;i<9;i++){const h=2+Math.abs(Math.sin(t*(5+i)+i*2))*7;H.cube(-24+i*6,38+h/2,-s.hz-28.2,3,h,.4,h>7?'#e83030':'#58d8b0')}
  H.cube(18,38,-s.hz-33,5,9,3,'#383848');H.ball(18,44.6,-s.hz-33,2.4,'#f0c8a0');H.cube(18,46,-s.hz-33,6,1,2,'#181820');
  const bx=Math.sin(t*.5)*8;H.cube(bx,30,-s.hz+10,.6,.6,34,'#383848',0,0);H.ball(bx,29,-s.hz+26,2,'#585868',1.6);
  motes3(H,8,-s.hx,s.hx,6,40,-s.hz,s.hz,[1,.9,.8],1,.04,.4,false)},
 cellar(H){const{s,gy,t}=H,g=-gy;
  /* the wheel turns, the sand runs, a contract writes itself, the scales never settle */
  for(let i=0;i<8;i++){const a=t*.8+i*.7854;H.cube(-s.r-33+Math.sin(1.2)*0,24+Math.sin(a)*14,-10+Math.cos(a)*14*.4,2.4,2.4,2.4,i%2?'#f8d030':'#181818')}
  for(let i=0;i<7;i++){const a=2.6+i*.22,u=(t*.8+i*.3)%1;H.sp(Math.cos(a)*(s.r+22),5-u*2.4,Math.sin(a)*(s.r+22),.9,[1,.9,.5],.9,false)}
  const qy=Math.sin(t*3)*.6;H.cube(s.r+26,30,-10,5,7,.4,'#f4f0e0',1.57,Math.sin(t)*.1);H.cube(s.r+25.6,31+qy,-10+Math.sin(t*6)*1.6,.5,3,.5,'#181818',0,.5);
  H.sp(s.r+4,8.6+Math.sin(t*1.3),30,5,[1,.9,.4],.5);
  /* rats, and the eyes further back */
  for(let i=0;i<2;i++){const p=pace3(H,-30+i*40,-s.r-16,10+i*40,-s.r-20,.1,i);H.cube(p[0],g+1,p[1],2.6,1.2,1.2,'#585058');H.cube(p[0]-p[2]*2.2,g+1,p[1],2,.3,.3,'#c88898')}
  for(let i=0;i<5;i++){if(Math.sin(t*.5+i*2)<0)continue;const a=3.6+i*.5,x=Math.cos(a)*190,z=Math.sin(a)*190;H.sp(x-2,20+i*6,z,1.6,[1,.3,.2],.9);H.sp(x+2,20+i*6,z,1.6,[1,.3,.2],.9)}},
 dogpark(H){const{s,gy,t}=H,g=-gy;
  /* ducks, a squirrel up and down a tree, the sprinkler, the cart's bell, a kite */
  for(let i=0;i<4;i++){const a=t*.2+i*1.6,x=s.hx+70+Math.cos(a)*18,z=60+Math.sin(a)*18;H.ball(x,g+1.4,z,2.2,i?'#f4f4f4':'#58a848',1.2);H.ball(x-Math.sin(a)*2,g+3,z+Math.cos(a)*2,1.1,i?'#f4f4f4':'#285828');H.cube(x-Math.sin(a)*3.2,g+2.8,z+Math.cos(a)*3.2,.8,.4,.8,'#f8a030',-a)}
  const sy=Math.abs(Math.sin(t*.9))*24;H.ball(-s.hx-36,g+6+sy,-20,1.6,'#a85838',2.2);H.cube(-s.hx-36,g+8.4+sy,-21.6,1,3,1,'#c87848',0,.4);
  for(let i=0;i<8;i++){const u=(t*.9+i/8)%1,a=t*1.4+i*.5;H.sp(s.hx+40+Math.cos(a)*u*16,g+2+Math.sin(u*3.14)*9,-60+Math.sin(a)*u*16,1.6,[.7,.9,1],.7*(1-u),false)}
  const kx=-120+Math.sin(t*.6)*24,ky=110+Math.sin(t)*10;H.cube(kx,ky,-140,10,10,.5,'#f8d030',t*.2,.785);for(let i=1;i<5;i++)H.cube(kx+i*4,ky-8-i*7+Math.sin(t*3+i)*2,-140,2,2,.4,i%2?'#e83030':'#3878c8');
  for(let i=0;i<4;i++){const x=((t*4+i*190)%800)-400;H.sp(x,180+i*10,-420,100,[1,1,1],.6,false,34)}
  H.sp(-s.hx-30,g+19+Math.abs(Math.sin(t*8))*.6,50,2.4,[1,.9,.3],.9,false)},
 tribunal(H){const{s,gy,t}=H,g=-gy;
  /* ceiling fans, papers that will not stay filed, the stenographer, the pendulum, the cooler */
  for(let k=0;k<3;k++){const x=-50+k*50;H.cube(x,60,-10,.8,8,.8,'#5a3418');for(let i=0;i<4;i++)H.cube(x,56,-10,22,.4,3,'#7a4a28',t*2.5+i*1.5708+k)}
  for(let i=0;i<7;i++){const u=(t*.12+R3(i))%1;H.cube(-s.hx-14+u*30+Math.sin(t*2+i)*6,30-u*30,-30+R3(i,2)*30,3,.2,4,'#f4f0e0',t+i,Math.sin(t*3+i))}
  const ty=Math.sin(t*14)*.4;H.cube(-26,7.4,-s.hz+7,3,7,2.6,'#583878');H.ball(-26,12.4,-s.hz+7,1.8,'#f0c8a0');H.cube(-27,7.6+ty,-s.hz+4.4,.8,.8,2,'#f0c8a0');H.cube(-25,7.6-ty,-s.hz+4.4,.8,.8,2,'#f0c8a0');
  const pa=Math.sin(t*2.4)*.4;H.cube(60+Math.sin(pa)*6,26-Math.cos(pa)*6+6,-s.hz-37,.5,12,.5,'#c8a040',0,pa);H.ball(60+Math.sin(pa)*12,26-Math.cos(pa)*12+6,-s.hz-37,1.8,'#f8d030');
  if((t%5)<.4)H.sp(s.hx+12,12+(t%5)*8,-16,2.4,[.8,.95,1],.8,false);
  motes3(H,10,-s.hx,s.hx,4,50,-s.hz,s.hz,[1,.95,.8],.9,.04,.4,false)}};
