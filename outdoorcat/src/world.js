/* =====================================================================
   OUTDOOR CAT — the two maps
   HOME: Will and Erin's back yard (Marcus is over the east fence).
   CITY: the neighbourhood. Three blocks across, three down:

      THE ALLEY      | THE DINER        | THE LOT
      (alley cats)   | (the King's bins)| (the loose dog)
      ---------------- MAIN ST -----------------------
      houses         | THE PARK         | houses
      ---------------- MAPLE ST ----------------------
      houses         | neighbour, HOME, | houses
                     | MARCUS           |

   The simulation is flat (x across, y down the map = z in the picture),
   in Rootdeep's units. Every map is a list of boxes you bump into,
   things you can search, places animals start, and a list of drawing
   steps that are baked into one mesh when the game boots.
   ===================================================================== */
'use strict';
const W=320,H=260; /* the yard; also what the shared input layer calls the play area */
function seeded(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mkMap(w,h,base){return{w,h,base,blds:[],solids:[],bushes:[],cont:[],spawns:[],ext:[],lamps:[],bowls:[],paint:[],ops:[],quest:{},names:[]}}
const GRASS='#4f9440',WALK='#a8a498',ROAD='#484850',LOT='#5a5a62',ALLEY='#3e3c44',DIRT='#8a7450',PARK='#5aa648',PATH='#c8b080',WATER='#3a88c8',STONE='#b0a8a0',SOIL='#5a3c24';
function paint(M,x,y,w,h,c){M.paint.push({x,y,w,h,c})}
function solid(M,x,y,w,h,low){M.solids.push({x,y,w,h,low:!!low})}
function cont(M,kind,x,y,ry){const c={kind,x,y,ry:ry||0,id:M.cont.length};M.cont.push(c);return c}
function spawn(M,kind,x,y){M.spawns.push({kind,x,y})}

/* ---- pieces ---- */
/* a building is its own mesh, so it can turn to glass when the cat walks behind it */
function bld(M,x,y,w,h,ht,fn){M.blds.push({x,y,w,h,ht,fn})}
function house(M,x,y,w,h,wall,roof,trim,ht){ht=ht||34;solid(M,x,y,w,h);
 bld(M,x,y,w,h,ht+18,b=>{const cx=x+w/2,cz=y+h/2;b.box(cx,ht/2,cz,w,ht,h,shade(wall,.8),wall);
  b.box(cx,ht+2.5,cz,w+8,5,h+8,shade(roof,.75),roof);b.box(cx,ht+8,cz,w*.72,6,h*.66,shade(roof,.9),shade(roof,1.15));b.box(cx,ht+13,cz,w*.4,5,h*.3,roof,shade(roof,1.25));
  /* the side you can see: door, windows, a step */
  const z=y+h+.5;b.box(cx,9,z,9,18,1.2,shade(trim,.7),trim);b.box(cx+2.6,9,z+.7,1,1,.6,'#ffd94d');b.box(cx,1,z+3,14,2,6,STONE);
  for(const wx of[x+w*.2,x+w*.8]){b.box(wx,19,z,12,10,1,'#fff8e0');b.box(wx,19,z+.4,9.6,7.6,.6,'#8ac8e8','#d8f0ff');b.box(wx,19,z+.8,.8,7.6,.4,'#fff8e0')}
  b.box(x+w*.75,ht+17,cz-h*.1,6,12,6,'#8a4a3a','#a86050')})}
function shop(M,x,y,w,h,wall,awn,ht){ht=ht||42;solid(M,x,y,w,h);
 bld(M,x,y,w,h,ht+4,b=>{const cx=x+w/2,cz=y+h/2,z=y+h+.5;b.box(cx,ht/2,cz,w,ht,h,shade(wall,.75),wall);b.box(cx,ht+1.5,cz,w+3,3,h+3,shade(wall,.55));
  b.box(cx,13,z,w*.74,18,1,'#2a3a4a','#8ac8e8');b.box(cx-w*.3,10,z+.3,8,20,1,shade(awn,.6));
  b.xf(cx,26,z+5,.5,0,0).box(0,0,0,w*.86,1.4,12,shade(awn,.8),awn).rst();
  for(let i=0;i<4;i++)b.box(x+w*(.2+i*.2),ht-8,z,8,7,.8,'#1c2430','#506070')})}
function fenceH(M,x0,x1,y,gaps,col,ht){gaps=(gaps||[]).slice().sort((a,b)=>a[0]-b[0]);let x=x0;const seg=[];
 for(const g of gaps){if(g[0]>x)seg.push([x,g[0]]);x=g[1]}if(x<x1)seg.push([x,x1]);
 for(const s of seg){solid(M,s[0],y-1.5,s[1]-s[0],3);M.ops.push(b=>{const c=col||'#e8e0d0',h2=ht||12;b.box((s[0]+s[1])/2,h2*.55,y,s[1]-s[0],h2*.7,1.2,shade(c,.8),c);
   for(let px=s[0];px<=s[1]+.1;px+=Math.max(10,(s[1]-s[0])/Math.max(1,Math.round((s[1]-s[0])/22))))b.box(px,h2/2,y,2,h2,2,shade(c,.7),c)})}}
function fenceV(M,x,y0,y1,gaps,col,ht){gaps=(gaps||[]).slice().sort((a,b)=>a[0]-b[0]);let y=y0;const seg=[];
 for(const g of gaps){if(g[0]>y)seg.push([y,g[0]]);y=g[1]}if(y<y1)seg.push([y,y1]);
 for(const s of seg){solid(M,x-1.5,s[0],3,s[1]-s[0]);M.ops.push(b=>{const c=col||'#e8e0d0',h2=ht||12;b.box(x,h2*.55,(s[0]+s[1])/2,1.2,h2*.7,s[1]-s[0],shade(c,.8),c);
   for(let pz=s[0];pz<=s[1]+.1;pz+=Math.max(10,(s[1]-s[0])/Math.max(1,Math.round((s[1]-s[0])/22))))b.box(x,h2/2,pz,2,h2,2,shade(c,.7),c)})}}
function tree(M,x,y,s,pine){s=s||1;solid(M,x-4,y-4,8,8);M.ops.push(b=>{b.cyl(x,0,y,3.2*s,2.2*s,22*s,6,'#5a3a20','#7a5230');
  if(pine){b.cyl(x,14*s,y,15*s,0,26*s,7,'#1c5a30','#3c8a48');b.cyl(x,28*s,y,10*s,0,22*s,7,'#226a38','#4ca058')}
  else{b.sph(x,32*s,y,17*s,14*s,16*s,8,6,'#2c7028','#68c850');b.sph(x+8*s,41*s,y-3*s,10*s,9*s,10*s,7,5,'#3c8840','#80e060');b.sph(x-9*s,38*s,y+4*s,9*s,8*s,9*s,7,5,'#2c7028','#60c048')}})}
function bush(M,x,y,r){r=r||12;M.bushes.push({x,y,r});M.ops.push(b=>{b.sph(x,r*.5,y,r,r*.72,r*.9,7,5,'#1c5a24','#4ca83c');b.sph(x+r*.6,r*.4,y+r*.3,r*.6,r*.5,r*.6,6,4,'#226a2c','#58b848');b.sph(x-r*.55,r*.42,y-r*.2,r*.62,r*.5,r*.6,6,4,'#1c5a24','#44a038')})}
function car(M,x,y,col,horiz){const w=horiz?46:22,h=horiz?22:46;solid(M,x,y,w,h);
 M.ops.push(b=>{const cx=x+w/2,cz=y+h/2;b.box(cx,6,cz,w,8,h,shade(col,.7),col);b.box(cx,13,cz,horiz?w*.56:w*.86,7,horiz?h*.86:h*.56,'#28303c','#8ab0c8');b.box(cx,17,cz,horiz?w*.5:w*.8,1.4,horiz?h*.8:h*.5,shade(col,.9),col);
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])b.box(cx+sx*(w/2-(horiz?8:0)),3,cz+sz*(h/2-(horiz?0:8)),horiz?8:3,6,horiz?3:8,'#18141c')})}
function lamp(M,x,y){M.lamps.push({x,y});M.ops.push(b=>{b.cyl(x,0,y,1.6,1.1,40,5,'#2c3038','#50586a');b.box(x,41,y+3,3,2,9,'#2c3038');b.box(x,39.6,y+6,3.4,1.4,4,'#fff3b0')})}
function junk(M,x,y,w,h,rnd){solid(M,x,y,w,h);M.ops.push(b=>{for(let i=0;i<5;i++){const s=8+rnd()*10;b.xf(x+rnd()*w,s*.4,y+rnd()*h,0,rnd()*3,rnd()*.4-.2).box(0,0,0,s*1.4,s*.8,s,['#6a5a48','#585a66','#7a4a3a','#4a5a4a'][i%4]).rst()}
  b.box(x+w/2,5,y+h/2,w*.8,10,h*.8,'#4a4238','#6a6050')})}
function table(M,x,y){solid(M,x-13,y-7,26,14,true);M.ops.push(b=>{b.box(x,9,y,28,1.6,13,'#8a5a38','#b07848');b.box(x,5,y-10,28,1.4,5,'#7a4a28');b.box(x,5,y+10,28,1.4,5,'#7a4a28');
  for(const sx of[-10,10]){b.box(x+sx,4.5,y,2,9,22,'#6a4028')}})}

/* a house on its lot: front on the street, fenced yard behind with a gap, and a few things worth a look */
function lot(M,x,y,w,h,face,rnd,o){o=o||{};const hw=w-44,hh=66,hx=x+22,hy=face==='N'?y+18:y+h-hh-18;
 const pal=o.pal||[['#e8d8b8','#8a4a3a','#3a6a8a'],['#c8d8e0','#4a5a6a','#a03a3a'],['#e0c8a0','#5a6a3a','#6a4a2a'],['#d8c0d0','#5a4a6a','#2a6a5a'],['#f0e8d0','#a85a30','#2a4a6a']][(rnd()*5)|0];
 house(M,hx,hy,hw,hh,pal[0],pal[1],pal[2]);
 const yb=face==='N'?y+h-4:y+4,ys=face==='N'?hy+hh:hy,y0=Math.min(yb,ys),y1=Math.max(yb,ys);
 const gx=x+20+rnd()*(w-70);fenceH(M,x+3,x+w-3,yb,o.nogap?[]:[[gx,gx+28]]);fenceV(M,x+3,y0,y1);fenceV(M,x+w-3,y0,y1);
 const yardY=a=>face==='N'?lerp(hy+hh+14,y+h-16,a):lerp(y+16,hy-14,a),front=face==='N'?hy-8:hy+hh+8;
 if(!o.bare){
  cont(M,'can',hx-9,face==='N'?hy+10:hy+hh-10);
  if(rnd()<.55)cont(M,'pkg',hx+hw/2+14,face==='N'?hy-7:hy+hh+10);
  if(rnd()<.45)cont(M,'bin',hx+hw+9,face==='N'?hy+12:hy+hh-12);
  if(rnd()<.6)cont(M,'feeder',x+20+rnd()*(w-40),yardY(.3+rnd()*.5));
  if(rnd()<.35)M.bowls.push({x:hx+hw*.3,y:face==='N'?hy+hh+8:hy-8});
  tree(M,x+18+rnd()*(w-36),yardY(.25+rnd()*.6),.8+rnd()*.3,rnd()<.3);
  if(rnd()<.5)tree(M,x+18+rnd()*(w-36),yardY(.5+rnd()*.4),.7+rnd()*.3);
  bush(M,x+16+rnd()*(w-32),yardY(rnd()),10+rnd()*4);if(rnd()<.6)bush(M,x+14,front,9);
  if(rnd()<.5)spawn(M,'squirrel',x+w/2,yardY(.5))}
 return{hx,hy,hw,hh,front}}

/* ---------------- THE CITY ---------------- */
function buildCity(){const M=mkMap(1500,1100,GRASS),rnd=seeded(11);
 /* streets */
 paint(M,-300,320,2100,80,WALK);paint(M,-300,750,2100,80,WALK);paint(M,460,-300,80,1700,WALK);paint(M,990,-300,80,1700,WALK);
 paint(M,-300,330,2100,60,ROAD);paint(M,-300,760,2100,60,ROAD);paint(M,470,-300,60,1700,ROAD);paint(M,1000,-300,60,1700,ROAD);
 M.ops.push(b=>{for(let x=-280;x<1780;x+=44){if((x>450&&x<540)||(x>980&&x<1070))continue;for(const z of[360,790])b.quad([x,.4,z+1],[x+20,.4,z+1],[x+20,.4,z-1],[x,.4,z-1],'#e8d060')}
  for(let z=-280;z<1380;z+=44){if((z>310&&z<400)||(z>740&&z<830))continue;for(const x of[500,1030])b.quad([x-1,.4,z+20],[x+1,.4,z+20],[x+1,.4,z],[x-1,.4,z],'#e8d060')}});
 for(const[x,y]of[[120,324],[380,324],[640,324],[900,324],[1180,324],[1420,324],[250,822],[610,822],[930,822],[1250,822],[466,180],[466,600],[466,980],[1064,150],[1064,560],[1064,960]])lamp(M,x,y);
 car(M,120,392-58,'#c03a3a',true);car(M,700,334,'#3a6ac0',true);car(M,1260,334,'#e8e0d0',true);car(M,330,794,'#3a8a5a',true);car(M,1130,764,'#e8b030',true);car(M,474,620,'#6a4a8a');car(M,1034,880,'#888a90');
 cont(M,'can',452,326);cont(M,'can',548,744);cont(M,'bin',1076,828);cont(M,'can',984,396);cont(M,'bin',300,746);

 /* --- row 2 and 3: houses --- */
 for(let i=0;i<3;i++){lot(M,5+i*150,400,150,175,'N',rnd);lot(M,5+i*150,575,150,175,'S',rnd);lot(M,5+i*150,830,150,265,'N',rnd)}
 for(let i=0;i<3;i++){lot(M,1072+i*142,400,142,175,'N',rnd);lot(M,1072+i*142,575,142,175,'S',rnd);lot(M,1072+i*142,830,142,265,'N',rnd)}
 lot(M,545,830,140,265,'N',rnd);
 /* home, and Marcus next door */
 const home=lot(M,690,830,160,265,'N',rnd,{bare:1,pal:['#f0e0a8','#30786c','#30a898']});M.home={x:770,y:838};
 tree(M,720,1010,1.1);bush(M,820,980,13);M.bowls.push({x:740,y:home.hy+home.hh+10});
 const mar=lot(M,855,830,130,265,'N',rnd,{bare:1,pal:['#e8c8a0','#284878','#e88020']});cont(M,'can',mar.hx-9,mar.hy+12);cont(M,'bin',mar.hx-9,mar.hy+30);cont(M,'can',mar.hx+mar.hw+8,mar.hy+16);tree(M,930,1000,.9,true);
 M.names.push({x:770,y:880,n:'HOME'},{x:920,y:880,n:"MARCUS'S"});

 /* --- THE PARK --- */
 paint(M,540,400,450,350,PARK);paint(M,540,566,450,18,PATH);paint(M,756,400,18,350,PATH);
 paint(M,590,440,120,80,WATER);solid(M,594,444,112,72,true);cont(M,'pond',650,528);
 M.ops.push(b=>{for(let i=0;i<14;i++){const a=i/14*6.2832;b.sph(650+Math.cos(a)*64,1.5,480+Math.sin(a)*44,5,2.5,5,5,3,'#787880','#a8a8b0')}
  for(const[x,z]of[[620,470],[680,495],[655,455]])b.cyl(x,.5,z,6,6,.4,7,'#2c7028','#58b848')});
 for(const[x,y,s,p]of[[560,420,1,0],[730,430,1.1,0],[565,545,.9,1],[720,545,1,0],[600,620,1.2,0],[700,700,1,0],[560,720,1,1],[640,690,.9,0],[800,600,1.1,0],[950,610,1,0],[870,720,1.2,0],[970,730,.9,1],[800,430,.9,0],[975,420,1,1],[905,655,1,0]])tree(M,x,y,s,p);
 for(const[x,y]of[[610,560],[735,610],[820,700],[960,560],[790,545],[580,650],[930,700],[850,425],[690,540]])bush(M,x,y,11+((x*7)%5));
 table(M,640,640);cont(M,'basket',640,628);table(M,860,640);cont(M,'basket',872,652);table(M,700,420);
 cont(M,'feeder',590,590);cont(M,'feeder',930,440);cont(M,'can',750,560);cont(M,'can',982,574);cont(M,'bin',548,574);
 /* playground */
 paint(M,810,440,150,100,'#d8c090');solid(M,838,462,34,10,true);solid(M,915,470,8,44,true);
 M.ops.push(b=>{b.box(830,13,467,4,26,4,'#e84a5f');b.box(846,13,467,4,26,4,'#e84a5f');b.box(838,26,467,22,2,10,'#ffd94d');b.xf(862,13,467,0,0,-.75).box(0,0,0,36,1.6,9,'#58a8f8','#8ad0ff').rst();
  b.box(919,22,472,3,44,3,'#58a8f8');b.box(919,22,512,3,44,3,'#58a8f8');b.box(919,43,492,3,3,44,'#58a8f8');for(const z of[484,500]){b.box(919,26,z,.6,34,.6,'#c8c8d0');b.box(919,9,z,8,1.4,5,'#e84a5f')}});
 M.quest.q_ball={x:852,y:486};M.quest.q_glove={x:728,y:482};
 for(const[x,y]of[[610,600],[720,660],[880,590],[940,680],[580,430],[830,720]])spawn(M,'squirrel',x,y);
 spawn(M,'crow',680,600);spawn(M,'crow',900,450);spawn(M,'crow',800,680);
 M.names.push({x:765,y:575,n:'THE PARK'});

 /* --- THE ALLEY: shops on Main, the alley behind them --- */
 paint(M,-300,-300,760,620,ALLEY);
 shop(M,10,-4,140,68,'#8a5a4a','#a03a3a',50);shop(M,155,-4,150,68,'#6a6a72','#3a6a8a',46);shop(M,310,-4,142,68,'#7a6a52','#5a8a3a',52);
 shop(M,10,150,134,160,'#c8a078','#c03a3a');shop(M,166,150,134,160,'#a8b0b8','#3a6ac0');shop(M,322,150,130,160,'#d8c8a0','#3a8a5a');
 for(const x of[52,222,372]){cont(M,'dump',x+20,78);solid(M,x,68,40,20)}
 cont(M,'can',100,143);cont(M,'can',262,143);cont(M,'bin',404,143);cont(M,'crate',155,180);cont(M,'crate',311,200);cont(M,'can',155,300);
 for(const[x,y]of[[96,112],[196,104],[286,118],[352,106],[432,114],[155,236],[311,256]])spawn(M,'alleycat',x,y);
 M.ops.push(b=>{b.box(26,.5,108,16,1,14,'#2a2830');for(let i=0;i<4;i++)b.box(20+i*4,1.1,108,1.4,.4,12,'#101014')});
 M.ext.push({x:28,y:110,n:'STORM DRAIN'});M.names.push({x:230,y:108,n:'THE ALLEY'});

 /* --- THE DINER and its bins --- */
 paint(M,540,-300,450,620,LOT);
 solid(M,560,14,230,122);bld(M,560,14,230,122,56,b=>{b.box(675,20,75,230,40,122,'#c8ccd4','#f0f4f8');b.box(675,41.5,75,236,3,128,'#c03a3a');b.box(675,30,137,230,5,1.4,'#c03a3a');
  b.box(675,17,136.6,190,14,1,'#2a3a4a','#8ac8e8');b.box(585,10,136.8,10,20,1.2,'#8a3a3a','#c05a4a');b.box(675,50,90,80,12,4,'#e84a5f');b.box(675,50,92.2,70,7,.6,'#fff3b0')});
 M.ops.push(b=>{for(let i=0;i<6;i++)b.quad([570+i*34,.4,300],[572+i*34,.4,300],[572+i*34,.4,250],[570+i*34,.4,250],'#c8c8d0')});
 car(M,576,254,'#8a3a3a');car(M,644,254,'#d8d8e0');car(M,746,254,'#3a5a8a');
 cont(M,'can',700,146);cont(M,'can',800,150);cont(M,'bin',566,148);cont(M,'crate',810,24);
 /* the corral: the King lives here */
 fenceV(M,850,6,146,[[92,126]],'#8a6a48',16);fenceH(M,850,986,146,[],'#8a6a48',16);fenceV(M,986,6,146,[],'#8a6a48',16);fenceH(M,850,986,6,[],'#8a6a48',16);
 for(const x of[866,922]){cont(M,'dump',x+20,22);solid(M,x,12,40,20)}cont(M,'hoard',964,116);
 spawn(M,'king',915,84);spawn(M,'raccoon',880,118);spawn(M,'raccoon',958,56);spawn(M,'crow',700,160);spawn(M,'alleycat',760,200);
 M.quest.q_phone={x:822,y:60};M.names.push({x:700,y:200,n:'THE DINER'});
 M.night=[[886,32],[72,90],[242,90],[392,90],[1120,34]]; /* where raccoons climb out after dark */

 /* --- THE LOT: junk, crates, one dog --- */
 paint(M,1070,-300,730,620,DIRT);
 fenceH(M,1072,1500,314,[[1150,1182],[1380,1412]],'#9aa0a8',15);fenceV(M,1072,0,314,[[150,184]],'#9aa0a8',15);
 junk(M,1130,56,52,40,rnd);junk(M,1296,36,60,50,rnd);junk(M,1396,180,52,50,rnd);junk(M,1196,206,42,40,rnd);junk(M,1310,246,40,30,rnd);
 solid(M,1420,14,62,52);bld(M,1420,14,62,52,34,b=>{b.box(1451,15,40,62,30,52,'#7a8088','#a8b0b8');b.box(1451,31.5,40,68,3,58,'#5a3a2a');b.box(1440,9,66.6,10,18,1,'#4a3020')});
 for(const[x,y]of[[1196,62],[1372,66],[1462,96],[1250,262],[1444,262],[1100,280]])cont(M,'crate',x,y);cont(M,'dump',1120,22);solid(M,1100,12,40,20);
 spawn(M,'dog',1300,160);spawn(M,'crow',1230,120);spawn(M,'crow',1420,140);spawn(M,'alleycat',1166,296);spawn(M,'alleycat',1396,290);
 M.names.push({x:1290,y:150,n:'THE LOT'});
 M.ext.push({x:M.home.x,y:M.home.y,n:'HOME'});M.ext.push({x:1484,y:748,n:'THE CULVERT'});
 M.ops.push(b=>{b.cyl(1492,0,748,10,10,1,8,'#2a2830','#101014')});
 return M}

/* ---------------- HOME: the back yard ---------------- */
const HOMEPT={
 gate:{x:160,y:246},
 tree:{x:92,y:66,n:'SCRATCHING POST'},stash:{x:228,y:62,n:'THE STASH'},decor:{x:276,y:124,n:'THE TOY BOX'},
 WILL:{x:132,y:70},ERIN:{x:62,y:150},LOUIE:{x:180,y:176},MARCUS:{x:306,y:150,sx:330,sy:150},CROW:{x:52,y:236,sx:40,sy:252}
};
function buildHome(){const M=mkMap(W,H,GRASS);
 paint(M,-300,-300,920,340,GRASS);paint(M,60,40,200,44,STONE);paint(M,24,128,60,50,SOIL);paint(M,146,200,28,360,PATH);
 solid(M,-40,-40,400,80);solid(M,34,208,8,8);
 M.ops.push(b=>{/* the house, seen from the yard */
  b.box(160,23,20,330,46,40,'#c8b888','#f0e0a8');b.box(160,48.5,22,340,5,48,'#245a52','#30786c');b.box(160,56,14,250,10,30,'#2a6a60','#3a8a7c');
  b.box(160,10,40.6,12,20,1.2,'#267a6e','#30a898');b.box(160,3.4,41.4,5,5,.6,'#1a1418');/* the cat door */
  for(const wx of[70,250]){b.box(wx,22,40.4,26,16,1,'#fff8e0');b.box(wx,22,40.9,22,12.6,.6,'#8ac8e8','#d8f0ff');b.box(wx,22,41.3,1,12.6,.4,'#fff8e0')}
  b.box(160,1,46,30,2,10,STONE);b.box(215,7,44,3,14,3,'#5a3a20');b.box(215,15,44,10,2,6,'#ffd94d');
  /* fences: ours white, the one on Marcus's side is his */
  for(let z=40;z<=256;z+=24){b.box(4,7,z,2,14,2,'#c8c0b0','#f0e8d8');b.box(316,7,z,2,14,2,'#6a4a30','#8a6a48')}
  b.box(4,8,148,1.2,9,216,'#d8d0c0','#f8f0e0');b.box(316,8,148,1.2,9,216,'#7a5a3a','#9a7a50');
  for(let x=4;x<=316;x+=24){if(x>140&&x<180)continue;b.box(x,7,256,2,14,2,'#c8c0b0','#f0e8d8')}
  b.box(74,8,256,140,9,1.2,'#d8d0c0','#f8f0e0');b.box(246,8,256,140,9,1.2,'#d8d0c0','#f8f0e0');b.box(144,9,256,3,18,3,'#8a6a48');b.box(176,9,256,3,18,3,'#8a6a48');
  /* Erin's garden bed */
  b.box(54,1.2,153,64,2.4,54,'#6a4a2a','#8a6238');for(let i=0;i<8;i++){const x=32+(i%4)*15,z=138+((i/4)|0)*26;b.cyl(x,2,z,.6,.4,6,4,'#2c6030');b.sph(x,9,z,3.4,3,3.4,6,4,i%3?'#2c7028':'#c03a3a',i%3?'#68d050':'#f86050')}
  /* Marcus's place over the fence */
  b.box(390,22,120,90,44,150,'#b89870','#e8c8a0');b.box(390,47,120,98,6,158,'#1c3458','#284878');b.box(344.4,20,150,1,14,20,'#8ac8e8')});
 tree(M,38,212,1.15);bush(M,290,226,12);bush(M,22,96,9);
 M.lamps.push({x:215,y:44,low:1});
 return M}

/* ---------------- shared map helpers ---------------- */
/* push a circle out of every box; keep it on the map */
function mapCollide(M,o,r){for(let n=0;n<2;n++)for(const s of M.solids){const nx=clamp(o.x,s.x,s.x+s.w),ny=clamp(o.y,s.y,s.y+s.h),dx=o.x-nx,dy=o.y-ny,d2=dx*dx+dy*dy;
  if(d2>=r*r)continue;if(d2>.0001){const d=Math.sqrt(d2);o.x=nx+dx/d*r;o.y=ny+dy/d*r}
  else{const l=o.x-s.x,rr=s.x+s.w-o.x,t=o.y-s.y,bb=s.y+s.h-o.y,m=Math.min(l,rr,t,bb);if(m===l)o.x=s.x-r;else if(m===rr)o.x=s.x+s.w+r;else if(m===t)o.y=s.y-r;else o.y=s.y+s.h+r}}
 o.x=clamp(o.x,8,M.w-8);o.y=clamp(o.y,8,M.h-8)}
function mapBlocked(M,x,y,r){for(const s of M.solids)if(x>s.x-r&&x<s.x+s.w+r&&y>s.y-r&&y<s.y+s.h+r)return true;return x<8||y<8||x>M.w-8||y>M.h-8}
/* can a see b? walls and houses block, low things (tables, the pond) do not */
function mapLOS(M,ax,ay,bx,by){const dx=bx-ax,dy=by-ay;for(const s of M.solids){if(s.low||s.w<4||s.h<4)continue;
  let t0=0,t1=1;const e=[[-dx,ax-s.x],[dx,s.x+s.w-ax],[-dy,ay-s.y],[dy,s.y+s.h-ay]];let hit=true;
  for(const[p,q]of e){if(p===0){if(q<0){hit=false;break}}else{const t=q/p;if(p<0){if(t>t1){hit=false;break}if(t>t0)t0=t}else{if(t<t0){hit=false;break}if(t<t1)t1=t}}}
  if(hit)return false}return true}
function inBush(M,x,y){for(const b of M.bushes)if(Math.hypot(x-b.x,y-b.y)<b.r*.85)return true;return false}
const HOME=buildHome(),CITY=buildCity();
