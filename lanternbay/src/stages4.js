/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — stages, part four
   Four places named in the sources: the Hour Garden (Rootdeep 64, Grok
   Fable Astra), Lift Zero (Sootborn), Mount Dataset (the Slop Verse) and
   the Lamp Market (Guttercrown). How they are laid out as arenas, and the
   signs on them, are ours unless the README says otherwise.
   ===================================================================== */
'use strict';
Object.assign(SLOOK,{
 hourgdn:{tex:'grass',fc:[.7,.96,.92],skirt:'#1c5a58',gnd:'#0c2a30',gy:30,L:[[.3,.85,.4],[.84,.96,1],[.38,.48,.56]],fog:['#183848',260,860]},
 liftzero:{tex:'metal',fc:[.9,.7,.56],skirt:'#2a2220',gnd:'#100806',gy:12,wall:['#4a3c34','#8a7460',10,2],L:[[.25,.9,.35],[1,.7,.46],[.4,.3,.28]],fog:['#140a06',160,520]},
 dataset:{tex:'slop',fc:[.9,.86,.98],skirt:'#5848a0',gnd:'#382c70',gy:70,L:[[.45,.8,.3],[.96,.9,1],[.5,.46,.6]],fog:['#c8a8f0',300,1000]},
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
 lampmkt:['MIND THE CART',()=>hzRun({obj:'bike'},2,170,{d:7,push:140,eff:'kd'},{r:9})]});
