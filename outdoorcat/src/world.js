/* =====================================================================
   OUTDOOR CAT — the two maps
   HOME: Will and Erin's back yard (Marcus is over the east fence).
   CITY: the neighborhood, laid out from Will's own map (see buildCity):
   Lorain Rd with the drive-thru, the thrift store and Fairview Centre
   across the top, W 220th down the middle, Bain Park on the east side,
   Morton Park on the west, home a few doors east of 220th.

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

/* ---------------- THE NEIGHBORHOOD ---------------- */
/* Laid out from Will's own map, squared off and squeezed to fit: W 220th runs top to bottom, Lorain Rd
   across the top with the drive-thru, the thrift store and Fairview Centre on it; Hillsdale, N Park,
   Parkdale, home's street, Cromwell and Seabury step down the east side to W Park Dr and Bain Park;
   W 221st, Morton Ave, Morton Park, Spencer and Sharon on the west side. */
function road(M,n,x,y,w,h){const X=x<=0?x-300:x,Y=y,Wd=(x+w>=M.w?w+300:w)+(x<=0?300:0),Hd=y+h>=M.h?h+300:h;M.roads.push({n,x,y,w,h,X,Y,W:Wd,H:Hd});M.areas.push({n,x,y,w,h})}
function playground(M,x,y){paint(M,x,y,130,100,'#d8c090');solid(M,x+28,y+22,34,10,true);solid(M,x+101,y+30,8,44,true);
 M.ops.push(b=>{b.box(x+20,13,y+27,4,26,4,'#e84a5f');b.box(x+36,13,y+27,4,26,4,'#e84a5f');b.box(x+28,26,y+27,22,2,10,'#ffd94d');b.xf(x+52,13,y+27,0,0,-.75).box(0,0,0,36,1.6,9,'#58a8f8','#8ad0ff').rst();
  b.box(x+105,22,y+32,3,44,3,'#58a8f8');b.box(x+105,22,y+72,3,44,3,'#58a8f8');b.box(x+105,43,y+52,3,3,44,'#58a8f8');for(const z of[y+44,y+60]){b.box(x+105,26,z,.6,34,.6,'#c8c8d0');b.box(x+105,9,z,8,1.4,5,'#e84a5f')}})}
function buildCity(){const M=mkMap(1700,1600,GRASS),rnd=seeded(11);M.roads=[];M.areas=[];
 /* ground under the big places first, then the streets over them */
 paint(M,-300,140,600,260,LOT);paint(M,380,140,240,260,LOT);paint(M,700,140,1300,260,LOT);paint(M,20,790,340,262,PARK);paint(M,1200,700,800,800,PARK);
 road(M,'LORAIN RD',0,60,1700,80);road(M,'HILLSDALE AVE',300,400,1400,80);road(M,'N PARK DR',620,620,1080,80);road(M,'PARKDALE AVE',620,840,580,80);
 road(M,'HOME STREET',620,1060,1080,80);road(M,'CROMWELL AVE',620,1280,580,80);road(M,'SEABURY AVE',620,1500,1080,80);
 road(M,'MORTON AVE',0,700,620,80);road(M,'SPENCER LN',0,1060,620,80);road(M,'SHARON LN',0,1280,620,80);
 road(M,'W 221ST ST',300,140,80,560);road(M,'W 220TH ST',620,140,80,1460);road(M,'W PARK DR',1120,700,80,800);
 for(const r of M.roads)paint(M,r.X,r.Y,r.W,r.H,WALK);
 for(const r of M.roads){if(r.w>r.h)paint(M,r.X,r.y+10,r.W,r.h-20,ROAD);else paint(M,r.x+10,r.Y,r.w-20,r.H,ROAD)}
 M.ops.push(b=>{for(const r of M.roads){if(r.w>r.h)for(let x=r.x+12;x<r.x+r.w-20;x+=44)b.quad([x,.4,r.y+41],[x+20,.4,r.y+41],[x+20,.4,r.y+39],[x,.4,r.y+39],'#e8d060');
   else for(let z=r.y+12;z<r.y+r.h-20;z+=44)b.quad([r.x+39,.4,z+20],[r.x+41,.4,z+20],[r.x+41,.4,z],[r.x+39,.4,z],'#e8d060')}});
 for(let x=120;x<1700;x+=260)lamp(M,x,144);for(let y=330;y<1600;y+=250){lamp(M,626,y);lamp(M,1126,Math.max(760,y))}
 for(const[x,y]of[[800,484],[1300,484],[900,1064],[1500,1064],[820,844],[840,1284],[900,1504],[1400,1504],[150,704],[450,1064],[200,1284],[304,300],[304,560]])lamp(M,x,y);
 car(M,460,74,'#c03a3a',true);car(M,1040,104,'#3a6ac0',true);car(M,1460,74,'#e8e0d0',true);car(M,634,560,'#3a8a5a');car(M,664,1190,'#e8b030');car(M,800,1074,'#888a90',true);car(M,1010,854,'#6a4a8a',true);car(M,900,1294,'#3a5a8a',true);car(M,150,1104,'#8a3a3a',true);car(M,314,470,'#d8d8e0');
 cont(M,'bin',1114,1146);spawn(M,'alleycat',730,1100);spawn(M,'alleycat',1090,880);spawn(M,'squirrel',1040,1150);spawn(M,'crow',760,1100);
 cont(M,'can',706,836);cont(M,'can',614,696);cont(M,'bin',706,1276);cont(M,'can',1114,696);cont(M,'can',386,484);
 M.ops.push(b=>{for(let x=20;x<1700;x+=64)b.sph(x,9,30,22,12,10,6,4,'#1c5a24','#3c8a34')});solid(M,-20,18,1760,24);

 /* --- houses, east of 220th --- */
 for(let i=0;i<3;i++){lot(M,700+i*140,480,140,140,'N',rnd);lot(M,1200+i*166,480,166,140,'N',rnd);lot(M,700+i*140,700,140,140,'S',rnd);lot(M,700+i*140,1140,140,140,'N',rnd);lot(M,700+i*140,1360,140,140,'S',rnd)}
 lot(M,700,920,140,140,'S',rnd);
 /* home (the blue dot), and Marcus next door */
 const home=lot(M,840,920,140,140,'S',rnd,{bare:1,pal:['#f0e0a8','#30786c','#30a898']});M.home={x:910,y:home.front+2};
 tree(M,866,944,.9);bush(M,952,950,11);M.bowls.push({x:880,y:home.front});
 const mar=lot(M,980,920,140,140,'S',rnd,{bare:1,pal:['#e8c8a0','#284878','#e88020']});cont(M,'can',mar.hx+mar.hw+9,mar.hy+40);tree(M,1090,946,.8,true);
 M.areas.push({n:'HOME',x:840,y:920,w:140,h:140},{n:"MARCUS'S",x:980,y:920,w:140,h:140});
 /* --- houses, west of 220th --- */
 for(let i=0;i<2;i++){lot(M,380+i*120,480,120,140,'N',rnd);lot(M,10+i*145,560,145,140,'S',rnd);for(const[y,f]of[[780,'N'],[920,'S'],[1140,'N'],[1360,'N']])lot(M,380+i*120,y,120,140,f,rnd);lot(M,10+i*185,1140,185,140,'N',rnd);lot(M,10+i*185,1360,185,140,'N',rnd)}
 for(const[x,y,s,p]of[[420,650,1,0],[540,660,.9,1],[60,440,1.1,0],[180,470,1,1],[250,430,.9,0],[120,520,1,0],[80,1540,1,1],[300,1530,1.1,0],[520,1540,1,0],[800,1590,.9,0]])tree(M,x,y,s,p);
 for(const[x,y]of[[480,640],[150,450],[220,510],[400,1550],[200,1560]])bush(M,x,y,12);spawn(M,'squirrel',160,480);spawn(M,'squirrel',460,655);

 /* --- THE DRIVE-THRU on Lorain: the King lives in its bin corral --- */
 solid(M,50,170,140,90);bld(M,50,170,140,90,52,b=>{b.box(120,18,215,140,36,90,'#d8c8a8','#f4ecd8');b.box(120,38,215,148,4,98,'#c8281c');b.box(120,43,215,120,7,70,'#a81c14','#d83828');b.box(120,31,260.8,140,4,1.2,'#ffc820');
  b.box(120,15,260.6,96,14,1,'#2a3a4a','#8ac8e8');b.box(62,10,260.8,10,20,1.2,'#8a3a3a');b.box(49.4,16,200,1,10,14,'#8ac8e8');b.box(120,54,215,6,16,6,'#ffc820');b.box(120,64,215,22,8,3,'#ffc820','#ffe060')});
 M.ops.push(b=>{b.box(30,9,300,2,18,2,'#40444e');b.box(30,18,300,14,12,2,'#18141c','#30343e');b.box(30,18,301.2,11,9,.4,'#ffe9a0');for(let i=0;i<4;i++)b.quad([70+i*36,.4,392],[72+i*36,.4,392],[72+i*36,.4,340],[70+i*36,.4,340],'#c8c8d0')});
 fenceV(M,206,150,294,[[226,258]],'#8a6a48',16);fenceH(M,206,294,294,[],'#8a6a48',16);fenceV(M,294,150,294,[],'#8a6a48',16);fenceH(M,206,294,150,[],'#8a6a48',16);
 for(const x of[211,252]){cont(M,'dump',x+20,166);solid(M,x,156,40,20)}cont(M,'hoard',274,272);
 spawn(M,'king',250,224);spawn(M,'raccoon',226,270);spawn(M,'raccoon',280,204);spawn(M,'crow',130,320);spawn(M,'alleycat',160,300);
 cont(M,'can',40,272);cont(M,'can',120,270);cont(M,'bin',196,280);car(M,76,346,'#8a3a3a');car(M,148,346,'#d8d8e0');
 M.quest.q_phone={x:32,y:214};M.areas.push({n:'THE DRIVE-THRU',x:0,y:140,w:300,h:260});
 /* --- THE THRIFT STORE --- */
 shop(M,410,165,150,95,'#b8a0c8','#7a4a9a');for(const x of[436,470,504])cont(M,'donate',x,274);
 cont(M,'dump',592,182);solid(M,572,172,40,20);cont(M,'can',402,270);car(M,400,330,'#3a8a5a',true);car(M,520,336,'#c8a040',true);
 spawn(M,'alleycat',590,230);spawn(M,'crow',500,320);M.areas.push({n:'THE THRIFT STORE',x:380,y:140,w:240,h:260});
 /* --- FAIRVIEW CENTRE: shops, a parking lot, and the alley behind them --- */
 fenceH(M,700,1700,148,[[1180,1220]],'#8a8078',16);
 [['#c8a078','#c03a3a'],['#a8b0b8','#3a6ac0'],['#d8c8a0','#3a8a5a'],['#b8a890','#c8a020'],['#a8a0b8','#a03a8a']].forEach((c,i)=>shop(M,760+i*182,205,160,85,c[0],c[1]));
 for(const x of[790,990,1370,1560]){cont(M,'dump',x+20,168);solid(M,x,158,40,20)}
 cont(M,'crate',722,178);cont(M,'crate',736,236);cont(M,'crate',1676,246);cont(M,'can',930,198);cont(M,'can',1296,198);cont(M,'bin',1114,198);cont(M,'can',850,298);cont(M,'bin',1220,298);cont(M,'can',1560,298);
 for(const[x,y]of[[870,186],[960,182],[1100,188],[1250,184],[1460,188],[1620,184],[1668,206],[931,250],[1295,250]])spawn(M,'alleycat',x,y);
 M.ops.push(b=>{b.box(1674,.5,172,16,1,14,'#2a2830');for(let i=0;i<4;i++)b.box(1668+i*4,1.1,172,1.4,.4,12,'#101014');for(let i=0;i<18;i++)b.quad([760+i*50,.4,392],[762+i*50,.4,392],[762+i*50,.4,340],[760+i*50,.4,340],'#c8c8d0')});
 car(M,768,346,'#3a5a8a');car(M,918,346,'#c03a3a');car(M,1118,346,'#e8e0d0');car(M,1368,346,'#3a8a5a');car(M,1518,346,'#888a90');lamp(M,1000,330);lamp(M,1400,330);
 spawn(M,'crow',1050,330);spawn(M,'crow',1450,320);M.ext.push({x:1672,y:176,n:'STORM DRAIN'});M.areas.push({n:'FAIRVIEW CENTRE',x:700,y:140,w:1000,h:260});
 M.night=[[232,206],[592,216],[840,192],[1420,192],[1600,192]]; /* where raccoons climb out after dark */

 /* --- MORTON PARK: ball field, pool, playground --- */
 paint(M,40,800,130,110,DIRT);M.ops.push(b=>{for(const[x,z]of[[60,890],[150,890],[150,820],[60,820]])b.box(x,.6,z,6,1,6,'#f0f0f0');b.box(105,1,855,5,2,5,'#f0f0f0');for(let i=0;i<5;i++)b.box(46,7,810+i*22,1.2,14,1.2,'#9aa0a8');b.box(46,13,854,1,1,90,'#9aa0a8')});
 paint(M,220,810,110,70,WATER);solid(M,222,812,106,66,true);M.ops.push(b=>{b.box(275,1,810,116,2,4,'#e8e8f0');b.box(275,1,880,116,2,4,'#e8e8f0');b.box(218,1,845,4,2,74,'#e8e8f0');b.box(332,1,845,4,2,74,'#e8e8f0');b.box(240,5,806,2,10,2,'#c8c8d0');b.box(240,10,812,2,2,12,'#58a8f8')});
 playground(M,210,930);M.quest.q_ball={x:252,y:976};
 for(const[x,y,s,p]of[[36,930,1,0],[120,950,1.1,0],[60,1020,.9,1],[180,1030,1,0],[190,800,1,1],[346,900,1,0],[30,800,.9,0],[130,1000,1,0]])tree(M,x,y,s,p);
 for(const[x,y]of[[90,935],[160,1000],[340,1030],[200,905]])bush(M,x,y,12);
 table(M,100,980);cont(M,'basket',100,968);table(M,300,1040);cont(M,'feeder',170,925);cont(M,'can',196,792);cont(M,'bin',350,800);cont(M,'can',350,1046);
 cont(M,'basket',150,960).ev='picnic';cont(M,'basket',300,905).ev='picnic';
 for(const[x,y]of[[80,960],[140,1030],[320,1000],[200,860]])spawn(M,'squirrel',x,y);spawn(M,'crow',120,860);spawn(M,'crow',280,900);
 M.ext.push({x:200,y:1046,n:'MORTON PARK PATH'});M.areas.push({n:'MORTON PARK',x:20,y:790,w:340,h:262});

 /* --- BAIN PARK: woods, the creek, the cabin, and (most days) the dog --- */
 for(const[y,h]of[[700,150],[880,180],[1140,360]]){paint(M,1430,y,30,h,WATER);solid(M,1432,y,26,h,true)}paint(M,1200,858,500,14,PATH);
 M.ops.push(b=>{b.box(1445,2,865,40,1.4,26,'#8a6238','#b08850');for(const z of[853,877]){b.box(1445,6,z,40,1.2,1.4,'#6a4a2a');for(const x of[1427,1445,1463])b.box(x,4,z,1.6,8,1.6,'#6a4a2a')}
  for(let i=0;i<26;i++){const y=710+i*30;if((y>840&&y<890)||(y>1050&&y<1150))continue;b.sph(1428+(i%2)*34,1.4,y,4.6,2.4,4.6,5,3,'#787880','#a8a8b0')}});
 solid(M,1260,760,110,70);bld(M,1260,760,110,70,44,b=>{b.box(1315,14,795,110,28,70,'#6a4a2a','#8a6238');for(let i=0;i<4;i++)b.box(1315,4+i*7,830.4,110,.8,.6,'#4a3018');b.box(1315,31,795,120,6,80,'#3a5a34','#4a7a44');b.box(1315,38,795,84,8,50,'#3a5a34','#5a8a50');
  b.box(1315,9,830.6,10,18,1.2,'#3a2414');b.box(1285,16,830.5,14,9,1,'#fff8e0');b.box(1345,16,830.5,14,9,1,'#fff8e0');b.box(1350,40,780,8,18,8,'#787880','#a8a8b0')});
 {const tr=seeded(5);let n=0,g=0;while(n<46&&g++<600){const x=1212+tr()*476,y=712+tr()*776;if((x>1410&&x<1480)||(y>846&&y<884)||(y>1046&&y<1154)||(x>1240&&x<1390&&y>740&&y<850))continue;tree(M,x,y,.85+tr()*.4,tr()<.4);n++}
  for(let i=0;i<14;i++){const x=1220+tr()*460,y=720+tr()*760;if((x>1410&&x<1480)||(y>840&&y<890)||(y>1040&&y<1160))continue;bush(M,x,y,11+tr()*4)}}
 table(M,1300,900);cont(M,'basket',1300,888);table(M,1570,800);cont(M,'basket',1582,812);table(M,1300,1250);cont(M,'feeder',1240,730);cont(M,'feeder',1620,960);cont(M,'can',1208,1052);cont(M,'can',1208,1150);cont(M,'bin',1380,838);
 cont(M,'pond',1416,980);M.quest.q_glove={x:1404,y:946};cont(M,'basket',1340,1010).ev='picnic';
 junk(M,1610,1390,50,40,rnd);cont(M,'crate',1590,1420);cont(M,'crate',1672,1410);cont(M,'crate',1640,1450);
 for(const[x,y]of[[1260,880],[1340,1200],[1550,760],[1620,1000],[1240,1400],[1520,1220]])spawn(M,'squirrel',x,y);spawn(M,'crow',1360,960);spawn(M,'crow',1560,900);spawn(M,'crow',1300,1330);
 spawn(M,'dog',1570,1330);M.ext.push({x:1404,y:1478,n:'THE CULVERT'});M.ops.push(b=>{b.cyl(1445,0,1492,12,12,1,8,'#2a2830','#101014')});
 M.areas.push({n:'BAIN PARK',x:1200,y:700,w:500,h:800});
 M.ext.push({x:M.home.x,y:M.home.y,n:'HOME'});
 return M}
/* what to call where you are standing: a named place first, then the street */
function areaName(M,x,y){let b='';for(const a of M.areas)if(x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)b=a.n;return b}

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
