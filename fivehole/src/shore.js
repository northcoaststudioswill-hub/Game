/* =====================================================================
   FIVE HOLE — the Shore (v0.19). The near bank of the Pond, off the ice.
   Two gates in the boards. Step through one and the blades come off the
   ice: guards on, you walk. On the bank: your crib (walk in, the roof
   comes off for the camera), Edric's corner store, Hank's bench by the
   fire barrel, Gary and his van, Ruby's snowman, Trish with a shovel,
   people lacing up on the benches. Footprints stay in the snow.
   The crib fills up with what you buy, and some of it helps on the ice.
   ===================================================================== */
const GATES=[-38,38],GHW=15;   /* two wide gates: 30 across, room for a skater and a half either side */
const SHACKB={x0:37,x1:73,z0:195,z1:216,h:17};
const LANDX=235,LANDZ=245;
const CRIBB={x0:-168,x1:-92,z0:168,z1:222,h:22,d0:-138,d1:-122};
const STOREB={x0:100,x1:160,z0:176,z1:214,h:20};
const SH={};let FOOTS=null;
const SHORE={ic:0,inCrib:false,near:null,pup:null,emT:0};
const gateAt=x=>{for(const g of GATES)if(Math.abs(x-g)<GHW)return g;return null};
function onIce(x,z){const ix=RX-CR,iz=RZ-CR,ax=Math.abs(x),az=Math.abs(z);if(ax>ix&&az>iz)return hyp(ax-ix,az-iz)<CR;return ax<RX&&az<RZ}
const inCribAt=(x,z)=>x>CRIBB.x0&&x<CRIBB.x1&&z>CRIBB.z0&&z<CRIBB.z1;

/* ---------------- what's in the crib ---------------- */
const CRIB=[
 {id:'cr_rug',n:'THE RUG',cost:120,rank:0,d:'Ties the room together.'},
 {id:'cr_rack',n:'STICK RACK',cost:150,rank:0,d:'Every stick you own, up on the wall.'},
 {id:'cr_lights',n:'STRING LIGHTS',cost:200,rank:0,d:'Bulbs along the eaves. You can see them from centre ice.'},
 {id:'cr_shelf',n:'TROPHY SHELF',cost:250,rank:0,d:'A little cup on it for every trophy you have won.'},
 {id:'cr_tape',n:'TAPE BENCH',cost:300,rank:1,d:'Fresh tape before every game. +2 HANDS.',buff:{hnd:2}},
 {id:'cr_kettle',n:'THE KETTLE',cost:350,rank:1,d:'Hot chocolate on the way out the door. Every game starts with a quarter of a SUPER.'},
 {id:'cr_flag',n:'THE FLAG',cost:400,rank:1,d:'Your side\'s colours, up on the roof. Games pay 10% more HC.'},
 {id:'cr_sharp',n:'SKATE SHARPENER',cost:450,rank:1,d:'A proper edge, every time. +2 SPEED.',buff:{spd:2}},
 {id:'cr_couch',n:'COUCH AND THE TUBE',cost:500,rank:1,d:'Sit down once a day for +15 RESPECT. The highlights are always on.'},
 {id:'cr_weights',n:'WEIGHT BENCH',cost:600,rank:2,d:'Mostly a coat rack. +2 CHECKING.',buff:{chk:2}},
 {id:'cr_records',n:'RECORD PLAYER',cost:650,rank:2,d:'Something warm on, low. Games pay 10% more RESPECT.'},
 {id:'cr_neon',n:'NEON SIGN',cost:800,rank:2,d:'FIVE HOLE in pink, over the tube.'},
 {id:'cr_pup',n:'A PUP',cost:1000,rank:2,d:'Follows you everywhere off the ice. Waits at the gate while you skate.'},
 {id:'cr_poster',n:'POND CLASSIC POSTER',cost:90,rank:0,d:'Pappy printed forty. Thirty-nine are still in his truck.'},
 {id:'cr_sled',n:'SNOWMOBILE',cost:750,rank:1,d:'Parked out front of the crib. Saves your legs getting to the rink. +2 STAMINA.',buff:{sta:2}}];
/* the closet: small stuff, all looks. Scarves, glove colours, guard colours */
const DRIP=[
 {id:'dg0',slot:'glove',n:'YOUR COLOUR',c:null,cost:0},{id:'dg1',slot:'glove',n:'BLACK GLOVES',c:'#24222c',cost:90},{id:'dg2',slot:'glove',n:'RED GLOVES',c:'#c83030',cost:90},
 {id:'dg3',slot:'glove',n:'ROYAL GLOVES',c:'#2850c0',cost:90},{id:'dg4',slot:'glove',n:'GOLD GLOVES',c:'#f8d030',cost:400,rank:3},
 {id:'du0',slot:'guard',n:'RED GUARDS',c:'#e84a5f',cost:0},{id:'du1',slot:'guard',n:'MINT GUARDS',c:'#58d8b0',cost:60},{id:'du2',slot:'guard',n:'SUNNY GUARDS',c:'#ffd94d',cost:60},{id:'du3',slot:'guard',n:'NIGHT GUARDS',c:'#2a2440',cost:60},
 {id:'ds0',slot:'scarf',n:'NO SCARF',c:null,cost:0},{id:'ds1',slot:'scarf',n:'GRAN\'S RED SCARF',c:'#c83030',cost:120},{id:'ds2',slot:'scarf',n:'LANTERN SCARF',c:'#ffd94d',cost:150},
 {id:'ds3',slot:'scarf',n:'BAY SCARF',c:'#30a898',cost:150},{id:'ds4',slot:'scarf',n:'CANDY STRIPE',c:'#f078a8',c2:'#ffffff',cost:260,rank:2},
 {id:'dg5',slot:'glove',n:'WHITE GLOVES',c:'#e8ecf4',cost:90},{id:'dg6',slot:'glove',n:'FOREST GLOVES',c:'#2a6a3a',cost:120},{id:'dg7',slot:'glove',n:'BUBBLEGUM GLOVES',c:'#f078a8',cost:160,rank:1},
 {id:'du4',slot:'guard',n:'ORANGE GUARDS',c:'#ff8a3a',cost:60},{id:'du5',slot:'guard',n:'ICE GUARDS',c:'#7de3ff',cost:80},{id:'du6',slot:'guard',n:'GOLD GUARDS',c:'#f8d030',cost:300,rank:3},
 {id:'ds5',slot:'scarf',n:'MOSS SCARF',c:'#4a7a3a',cost:140},{id:'ds6',slot:'scarf',n:'NIGHT SHIFT SCARF',c:'#2a2440',c2:'#ffd94d',cost:220,rank:1},{id:'ds7',slot:'scarf',n:'FIVE HOLE SCARF',c:'#f078a8',c2:'#1c1a24',cost:320,rank:2},
 {id:'dh0',slot:'hat',n:'NO TOQUE',c:null,cost:0},{id:'dh1',slot:'hat',n:'GREY TOQUE',c:'#8a8a96',cost:80},{id:'dh2',slot:'hat',n:'RED POM TOQUE',c:'#c83030',p:'#ffffff',cost:140},
 {id:'dh3',slot:'hat',n:'LANTERN TOQUE',c:'#ffd94d',p:'#1c1a24',cost:160},{id:'dh4',slot:'hat',n:'BAY TOQUE',c:'#30a898',p:'#ffffff',cost:160},{id:'dh5',slot:'hat',n:'BARBER POLE TOQUE',c:'#f078a8',c2:'#ffffff',p:'#f078a8',cost:240,rank:2},
 {id:'dh6',slot:'hat',n:'GOLD POM TOQUE',c:'#24222c',p:'#f8d030',cost:420,rank:3},
 {id:'db0',slot:'boot',n:'BLACK SKATES',c:null,cost:0},{id:'db1',slot:'boot',n:'WHITE SKATES',c:'#e8ecf4',cost:120},{id:'db2',slot:'boot',n:'TAN RETROS',c:'#b08050',cost:180,rank:1},
 {id:'db3',slot:'boot',n:'ROYAL SKATES',c:'#2850c0',cost:160},{id:'db4',slot:'boot',n:'GOLD SKATES',c:'#f8d030',cost:500,rank:3},
 /* v0.50: sweaters, and the lore drip. say is the line on the tag; need is a trophy you have to have won first */
 {id:'dw0',slot:'sweater',n:'NO SWEATER',c:null,cost:0},
 {id:'dw1',slot:'sweater',n:'MERV\'S PRACTICE GREY',c:'#8a8a96',s:'#c83030',k:'#c83030',cost:90,say:'MERV: "IF YOU CAN READ THIS, YOU ARE NOT SKATING HARD ENOUGH."'},
 {id:'dw2',slot:'sweater',n:'POCKET LANTERN HOME',c:'#40c8b0',s:'#ffffff',k:'#ffd94d',cost:220,say:'Teal, for the side of the light. The crest is a lantern if you squint.'},
 {id:'dw3',slot:'sweater',n:'MISTAKE BAY AWAY',c:'#f0a030',s:'#1c2440',k:'#1c2440',k2:'#ffffff',cost:220,say:'Orange, for the side that ships it broken. ZEKE: "IT\'S A FEATURE."'},
 {id:'dw4',slot:'sweater',n:'GAS-N-GO OIL CHANGE',c:'#c83030',s:'#ffd94d',k:'#ffffff',k2:'#c83030',cost:260,rank:1,say:'VERN: "WORKED EVERY HOLIDAY SINCE THE DOME. GOT A SWEATER OUT OF IT."'},
 {id:'dw5',slot:'sweater',n:'DRAIN DADDIES',c:'#4a5a48',s:'#c8a060',k:'#c8c8d0',cost:260,rank:1,say:'BRICK: "ALL GAS, BRO. THE SWEATER IS ALSO GAS."'},
 {id:'dw6',slot:'sweater',n:'GARY\'S VAN',c:'#5a4a8a',s:'#c8c8d0',k:'#ffffff',cost:240,rank:1,say:'GARY: "YEP."'},
 {id:'dw7',slot:'sweater',n:'THE CAGE',c:'#24222c',s:'#e84a5f',k:'#e84a5f',cost:320,rank:2,say:'Open gym issue. The Champ does pilates in one. Nobody has seen the Champ.'},
 {id:'dw8',slot:'sweater',n:'UP SINCE FOUR',c:'#e8dcc8',s:'#7a3ab0',k:'#7a3ab0',cost:300,rank:2,say:'TRISH: "I\'VE ALREADY LIVED YOUR WHOLE DAY. IN THIS."',nc:'#7a3ab0'},
 {id:'dw9',slot:'sweater',n:'THE DOME · TEMPORARILY',c:'#1c2440',s:'#e8c25a',s2:'#ffffff',k:'#e8c25a',cost:600,rank:3,say:'MAYOR GLENN: "THE SWEATER IS TEMPORARY. IT\'S IN WRITING. I WROTE IT."'},
 {id:'dw10',slot:'sweater',n:'GOLDEN PERCH',c:'#f8d030',s:'#2a6a3a',k:'#2a6a3a',nc:'#2a6a3a',cost:400,need:'b29',needT:'CATCH THE GOLDEN PERCH',say:'Pappy said it wasn\'t real. Pappy was wrong. Pappy has to look at this.'},
 {id:'dw11',slot:'sweater',n:'NORTH COAST CUP',c:'#e8ecf4',s:'#2850c0',s2:'#c83030',k:'#ffd94d',k2:'#c83030',cost:1000,need:'a23',needT:'WIN THE CUP',say:'THE ELDER: "THE FIRST CUP WAS A BUCKET. THIS SWEATER IS NOT A BUCKET. WEAR IT."'},
 {id:'dh7',slot:'hat',n:'FLOOD CREW TOQUE',c:'#2850c0',c2:'#7de3ff',p:'#ffffff',cost:180,rank:1,say:'MORT: "THE ICE TOLD ME TO FLOOD IT. THE TOQUE WAS MY IDEA."'},
 {id:'dh8',slot:'hat',n:'DRAIN DADDIES TOQUE',c:'#4a5a48',p:'#c8a060',cost:160,say:'BRICK: "TIE GOES TO THE HOUSE, BRO. THE TOQUE GOES ON THE HEAD."'},
 {id:'ds8',slot:'scarf',n:'GAS-N-GO SCARF',c:'#c83030',c2:'#ffd94d',cost:180,say:'Smells a little like the pumps. Vern calls that character.'},
 {id:'ds9',slot:'scarf',n:'DOME SCARF',c:'#1c2440',c2:'#e8c25a',cost:350,rank:3,say:'Knitted under the Dome. Temporarily.'}];
const DRIPX={};for(const d of DRIP)DRIPX[d.id]=d;
function cribHas(id){return!!(S.crib&&S.crib.own&&S.crib.own.includes(id))}
function cribBuff(k){let v=0;for(const it of CRIB)if(it.buff&&it.buff[k]&&cribHas(it.id))v+=it.buff[k];return v}
function dripOn(slot){const id=S.drip&&S.drip[slot];return id&&DRIPX[id]||DRIP.find(d=>d.slot===slot&&!d.cost)}
function dripOwned(id){const d=DRIPX[id];return!d.cost||!!(S.drip&&S.drip.own&&S.drip.own.includes(id))}
function shoreSave(){if(!S.crib)S.crib={own:[],sat:0,hung:0};if(!S.crib.own)S.crib.own=[];if(!S.drip)S.drip={own:[]};if(!S.drip.own)S.drip.own=[]}

/* ---------------- building it ---------------- */
/* a wall panel from (x0,z0) to (x1,z1), facing to the left of that direction (the box's front rule) */
function pan(b,x0,z0,x1,z1,y0,y1,c,c2){b.quad([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],c,c,c2||c,c2||c)}
/* a box room: outside faces (out=1) or inside faces (out=0), with a door gap in the front (low z) wall */
function room(b,B,out,c,c2){const{x0,x1,z0,z1,h}=B,d0=B.d0,d1=B.d1;
 if(!out){pan(b,x1,z1,x0,z1,0,h,c,c2);pan(b,x0,z1,x0,z0,0,h,c,c2);pan(b,x1,z0,x1,z1,0,h,c,c2);
  if(d0!==undefined){pan(b,x0,z0,d0,z0,0,h,c,c2);pan(b,d1,z0,x1,z0,0,h,c,c2);pan(b,d0,z0,d1,z0,15,h,c,c2)}else pan(b,x0,z0,x1,z0,0,h,c,c2)}
 else{pan(b,x0,z1,x1,z1,0,h,c,c2);pan(b,x0,z0,x0,z1,0,h,c,c2);pan(b,x1,z1,x1,z0,0,h,c,c2);
  if(d0!==undefined){pan(b,d0,z0,x0,z0,0,h,c,c2);pan(b,x1,z0,d1,z0,0,h,c,c2);pan(b,d1,z0,d0,z0,15,h,c,c2)}else pan(b,x1,z0,x0,z0,0,h,c,c2)}}
/* a gable roof along x, snow on it, overhanging */
function roof(b,B,c){const o=5,x0=B.x0-o,x1=B.x1+o,z0=B.z0-o,z1=B.z1+o,zm=(B.z0+B.z1)/2,h=B.h,r=h+15,sn='#eef4ff';
 b.quad([x0,h,z0],[x1,h,z0],[x1,r,zm],[x0,r,zm],c,c,sn,sn);b.quad([x1,h,z1],[x0,h,z1],[x0,r,zm],[x1,r,zm],c,c,sn,sn);
 b.quad([x1,h-.8,z0],[x0,h-.8,z0],[x0,h,z0],[x1,h,z0],'#2a2030');b.quad([x0,h-.8,z1],[x1,h-.8,z1],[x1,h,z1],[x0,h,z1],'#2a2030');
 for(const s of[-1,1]){const x=s<0?B.x0:B.x1;b.quad(s<0?[x,h,B.z1]:[x,h,B.z0],s<0?[x,h,B.z0]:[x,h,B.z1],[x,r-1,zm],[x,r-1,zm],shade(c,1.2))}
 for(const s of[-1,1])b.box((x0+x1)/2,h+.6,s<0?z0+1.5:z1-1.5,x1-x0,1.4,3,'#e8f0fb','#ffffff')}
function logs(b,B,c){const{x0,x1,z0,z1,h}=B;for(let y=2.6;y<h;y+=3.2){b.box((x0+x1)/2,y,z1,x1-x0+1.6,.7,.9,c);b.box(x0,y,(z0+z1)/2,.9,.7,z1-z0+1.6,c);b.box(x1,y,(z0+z1)/2,.9,.7,z1-z0+1.6,c);
  if(B.d0!==undefined){if(y<15){b.box((x0+B.d0)/2,y,z0,B.d0-x0+1.6,.7,.9,c);b.box((B.d1+x1)/2,y,z0,x1-B.d1+1.6,.7,.9,c)}else b.box((x0+x1)/2,y,z0,x1-x0+1.6,.7,.9,c)}else b.box((x0+x1)/2,y,z0,x1-x0+1.6,.7,.9,c)}
 for(const x of[x0,x1])for(const z of[z0,z1])b.box(x,h/2,z,2.2,h,2.2,shade(c,.8))}
function win(b,x,y,z,w,h,face,frame){/* a window frame on a wall facing -z (face=-1) or +z (face=1) or x (face=±2) */
 const fx=Math.abs(face)===2,s=face>0?1:-1,t=.9;if(fx){b.box(x,y+h/2,z,t,1,w+2,frame);b.box(x,y-h/2,z,t+.8,1,w+3,frame);b.box(x,y,z-w/2,t,h,1,frame);b.box(x,y,z+w/2,t,h,1,frame);b.box(x,y,z,t,h,.5,frame);b.box(x,y,z,t,.5,w,frame)}
 else{b.box(x,y+h/2,z,w+2,1,t,frame);b.box(x,y-h/2,z,w+3,1,t+.8,frame);b.box(x-w/2,y,z,1,h,t,frame);b.box(x+w/2,y,z,1,h,t,frame);b.box(x,y,z,.5,h,t,frame);b.box(x,y,z,w,.5,t,frame)}}
function glass(b,x,y,z,w,h,face,c){const fx=Math.abs(face)===2,s=face>0?1:-1;
 if(fx)pan(b,x+s*.55,s>0?z+w/2:z-w/2,x+s*.55,s>0?z-w/2:z+w/2,y-h/2,y+h/2,c);else pan(b,s>0?x-w/2:x+w/2,z+s*.55,s>0?x+w/2:x-w/2,z+s*.55,y-h/2,y+h/2,c)}
/* trees for the far bank, the same pines as the Pond's */
function pine(b,x,z,h){b.cyl(x,0,z,3,3,10,5,'#4a3020');b.cyl(x,8,z,15,0,h*.6,6,'#1e5a40','#3a8a60');b.cyl(x,8+h*.35,z,11,0,h*.5,6,'#28704e','#e8f0fb')}

const SHOREOB=[]; /* the things you can't walk through: circles [x,z,r] and boxes [x0,z0,x1,z1] */
function shoreBuild(){if(SH.ok)return;SH.ok=1;let b;const wood='#6a4a38',wood2='#8a6448',dk='#3a2a30';
 /* the static bank: paths, benches, the store, the bench and barrel, the van, the snowman, lamps, trees */
 b=new MB();const mat='#3a3c4c',mat2='#4a4c5e';
 for(const g of GATES)b.box(g,.12,122,GHW*2-2,.24,44,mat,mat2);b.box(55,.12,170,13,.24,48,mat,mat2);b.box(0,.12,146,330,.24,13,mat,mat2);b.box(-130,.12,157,13,.24,22,mat,mat2);b.box(130,.12,161,13,.24,30,mat,mat2);b.box(0,.12,158,13,.24,24,mat,mat2);
 /* benches against the boards, bags under them, a few sticks leaning on the boards */
 for(const sx of[-1,1]){const x=sx*86;b.box(x,3.2,97,38,1.2,6,wood2,'#a07a58');for(const lx of[-16,0,16])b.box(x+lx,1.3,97,1.4,2.6,5,dk);b.box(x,6,99.6,38,4.4,1,wood);
  b.box(x-10,1.6,103,9,3.2,5,sx<0?'#2850c0':'#c83030',sx<0?'#4870e0':'#e85050');b.box(x+9,1.4,104,8,2.8,4.6,'#2a2834','#3a3848');
  for(let i=0;i<3;i++)b.xf(x-14+i*5,0,90.5,-.22,0,0).box(0,6.5,0,.8,13,.8,['#b08850','#c83030','#30a898'][i]).rst()}
 /* the corner store: Edric's. Clapboard, an awning, a lit window, a sign */
 {const B=STOREB;room(b,B,1,'#5a6a88','#6a7a98');for(let y=2;y<B.h;y+=2.4){b.box((B.x0+B.x1)/2,y,B.z0-.2,B.x1-B.x0,.4,.6,'#4a5878');b.box(B.x0-.2,y,(B.z0+B.z1)/2,.6,.4,B.z1-B.z0,'#4a5878');b.box(B.x1+.2,y,(B.z0+B.z1)/2,.6,.4,B.z1-B.z0,'#4a5878')}
  b.quad([B.x0-3,B.h,B.z0-3],[B.x1+3,B.h,B.z0-3],[B.x1+3,B.h,B.z1+3],[B.x0-3,B.h,B.z1+3],'#3a3448');b.box((B.x0+B.x1)/2,B.h+1,(B.z0+B.z1)/2,B.x1-B.x0+6,2,B.z1-B.z0+6,'#e8f0fb','#ffffff');
  for(let i=0;i<6;i++){const x=B.x0+5+i*10;b.xf(x,14,B.z0-5,.45,0,0).box(0,0,0,10,.5,10,i%2?'#ffffff':'#e84a5f').rst()}
  win(b,113,8,B.z0-.6,16,9,-1,'#2a2440');win(b,147,8,B.z0-.6,16,9,-1,'#2a2440');b.box(130,7,B.z0-.4,10,14,.6,'#2a2440');b.box(130,7,B.z0-.6,8,13,.4,'#6a4a38');
  b.box(130,B.h+5,B.z0+1,40,8,1.4,'#2a2440');b.box(116,3,B.z0-6,8,6,6,'#3a7af0','#5a9aff');b.box(144,3.5,B.z0-6,6,7,6,'#c8c8d0','#e8e8f0');b.box(144,7.2,B.z0-6,6.4,.6,6.4,'#e84a5f')}
 /* Hank's bench and the fire barrel */
 b.box(0,2.2,186,34,4.4,6,'#5a3a28','#7a5038');b.box(0,4.5,186,34,.6,6.4,'#e8f0fb');b.cyl(-22,0,172,4,4,9,10,'#5a5a68','#7a7a88');b.cyl(-22,9,172,4.2,4.2,.6,10,'#3a3a48');
 for(const x of[-30,-14])b.box(x,1,176,4,2,8,'#5a3a28');
 /* Gary's van, nose to the pond */
 b.box(205,9,150,22,14,44,'#e8e4f5','#ffffff');b.box(205,4,150,23,4,45,'#c8c4d8');b.box(205,13,128.6,18,7,.6,'#203048','#405878');for(const z of[134,166])for(const x of[194,216])b.xf(x,3.6,z,0,0,1.5708).cyl(0,-1,0,3.6,3.6,2,10,'#1c1a24','#3a3848').rst();
 b.box(205,9,150.5,23.2,2.4,30,'#30a898');
 /* Ruby's snowman */
 b.sph(-45,5,212,7,6,7,10,6,'#e8eef8','#ffffff');b.sph(-45,13,212,5,4.5,5,10,6,'#e8eef8','#ffffff');b.sph(-45,19.5,212,3.6,3.4,3.6,8,5,'#e8eef8','#ffffff');
 b.xf(-45,19.5,208.6,1.5708,0,0).cyl(0,0,0,.6,0,3,5,'#e88020').rst();b.box(-45,13.5,207.2,.8,.8,.6,dk);b.box(-45,11,207.4,.8,.8,.6,dk);b.box(-46.4,20.4,209,.7,.7,.5,dk);b.box(-43.6,20.4,209,.7,.7,.5,dk);
 b.cyl(-45,22.6,212,3,3,.5,8,dk);b.cyl(-45,22.8,212,2.1,2.1,3.8,8,dk);b.xf(-51,13,212,0,0,.9).box(0,0,0,.6,9,.6,'#4a3020').rst();b.xf(-39,13,212,0,0,-.9).box(0,0,0,.6,9,.6,'#4a3020').rst();
 /* v0.42 Pappy's bracket board for the Pond Classic: two posts, a slate, the bracket in chalk */
 {const x=-62,z=194;for(const sx of[-12,12])b.box(x+sx,8,z,1.2,16,1.2,'#4a3020');b.box(x,11,z,24,10,.8,'#1a2030','#243048');
  for(let i=0;i<4;i++){const y=7.2+i*2.5;b.box(x-9.6,y,z-.5,3.6,.3,.2,'#e4e8f4');}for(let i=0;i<2;i++){const y=8.45+i*5;b.box(x-7.7,y,z-.5,.3,2.8,.2,'#e4e8f4');b.box(x-5.9,y,z-.5,3.4,.3,.2,'#e4e8f4')}
  for(let i=0;i<4;i++){const y=7.2+i*2.5;b.box(x+9.6,y,z-.5,3.6,.3,.2,'#e4e8f4')}for(let i=0;i<2;i++){const y=8.45+i*5;b.box(x+7.7,y,z-.5,.3,2.8,.2,'#e4e8f4');b.box(x+5.9,y,z-.5,3.4,.3,.2,'#e4e8f4')}
  for(const sx of[-1,1]){b.box(x+sx*4.2,10.95,z-.5,.3,5.3,.2,'#e4e8f4');b.box(x+sx*2.6,10.95,z-.5,3.2,.3,.2,'#e4e8f4')}b.box(x,10.95,z-.5,2,1.6,.2,'#ffd94d')}
 /* the Shack: Gas Guy's. A booth with an open front, a counter, a slanted roof, the menu board */
 {const B=SHACKB,xm=(B.x0+B.x1)/2;b.box(xm,B.h/2,B.z1,B.x1-B.x0,B.h,1.4,'#7a3a2a','#9a5038');for(const x of[B.x0,B.x1])b.box(x,B.h/2,(B.z0+B.z1)/2,1.4,B.h,B.z1-B.z0,'#7a3a2a','#9a5038');
  for(let y=1.6;y<B.h;y+=2.6){b.box(xm,y,B.z1-.8,B.x1-B.x0-1,.3,.3,'#5a2a20');}
  b.box(xm,3.2,B.z0+1,B.x1-B.x0,6.4,2.4,'#5a3a28','#7a5038');b.box(xm,6.6,B.z0+.6,B.x1-B.x0+1.6,.6,4,'#e8e4d8','#ffffff');
  b.xf(xm,B.h+1.6,(B.z0+B.z1)/2,-.16,0,0).box(0,0,0,B.x1-B.x0+6,1.2,B.z1-B.z0+7,'#3a3448','#4a4458').rst();b.xf(xm,B.h+2.4,(B.z0+B.z1)/2,-.16,0,0).box(0,0,0,B.x1-B.x0+6.4,.8,B.z1-B.z0+7.4,'#e8f0fb','#ffffff').rst();
  for(let i=0;i<5;i++){const x=B.x0+3.6+i*7.2;b.xf(x,B.h-1.2,B.z0-2.4,.5,0,0).box(0,0,0,7.2,.4,6,i%2?'#f8e8c0':'#e88020').rst()}
  b.box(xm,12,B.z1-1.6,22,7,.6,'#2a2440');for(const x of[B.x0+5,B.x1-5]){b.cyl(x,6.9,B.z0+1,1,1,1.8,8,'#f4f0e0');b.cyl(x,8.7,B.z0+1,1.05,1.05,.25,8,'#5a3020')}
  b.cyl(B.x1+5,0,B.z0+3,2.6,2.6,5,8,'#3a7af0','#5a9aff');b.box(B.x0-5,2,B.z0+2,5,4,5,'#c83030','#e85050')}
 /* lamps on the bank, a mailbox by the crib, trees behind it all */
 for(const x of[-150,-75,75,150]){b.cyl(x,0,140,1.1,.8,30,6,'#2a2838','#4a4858');b.box(x,31.5,140,4.6,5,4.6,'#2a2838','#4a4858');b.cyl(x,34,140,3.6,0,2.4,4,'#2a2838')}
 b.cyl(-104,0,160,.5,.5,8,5,'#4a3020');b.box(-104,9,160,3,3,5,'#2850c0','#4870e0');b.box(-102.3,10.5,158.5,.4,3,.4,'#e84a5f');
 for(let i=0;i<16;i++){const x=-260+i*35+((i*37)%13),z=262+((i*53)%40)+(x>-275&&x<-15?118:0);pine(b,x,z,40+((i*29)%26))}
 for(const s of[-1,1])for(let i=0;i<4;i++)pine(b,s*(262+((i*41)%30)),120+i*38,38+((i*17)%22));
 SH.bank=b.done();
 /* lit glass and the store sign: drawn unlit, so they glow */
 b=new MB();const wg='#ffd890';{const B=STOREB;glass(b,113,8,B.z0-.6,15,8,-1,'#ffe0a0');glass(b,147,8,B.z0-.6,15,8,-1,'#ffe0a0');b.box(130,B.h+5,B.z0-.2,36,5.5,.6,'#58d8b0','#9ff5e8')}
 b.box(-62,17.6,193.4,22,2.6,.5,'#7de3ff','#c8f4ff');
 {const B=SHACKB,xm=(B.x0+B.x1)/2;b.box(xm,B.h+6.2,B.z0-1.6,26,4.6,.6,'#ff8a3a','#ffc080');for(let i=0;i<4;i++)b.box(xm-6+i*4,12.6-i%2*1.4,B.z1-2,2.6,.6,.3,'#ffe0a0')}
 for(const x of[-150,-75,75,150])b.box(x,31.5,140,3.6,4,3.6,'#ffe8b0','#fff4d0');
 for(const g of GATES){for(const zf of[-.6,1.6])for(let i=0;i<=10;i++){const x=g-GHW-1.5+i*(GHW*2+3)/10;b.box(x,20.2,RZ+zf,1,1,.4,['#ff6a6a','#ffd94d','#7de3ff','#58d078'][i%4])}
  for(const zf of[-.05,1.05])b.box(g,25.6,RZ+zf,GHW*1.4,3.4,.3,'#a8c8ff','#e0ecff')}
 SH.glow=b.done();
 /* the crib from outside: logs, a roof with snow on it, a chimney, a porch, lit windows */
 {const B=CRIBB;b=new MB();room(b,B,1,wood,wood2);logs(b,B,'#5a3c2c');roof(b,B,'#4a3440');b.box(-158,B.h+6,178,6,22,6,'#6a5a5a','#8a7a7a');b.box(-158,B.h+17.4,178,7,1.2,7,'#e8f0fb');
  b.box(-130,.8,163,22,1.6,9,'#5a3c2c','#7a5038');b.box(-130,15.6,167.6,18,1.4,1.6,'#3a2a20');for(const x of[-139,-121])b.box(x,7.5,167.4,1.4,15,1.6,'#3a2a20');
  for(const x of[-155,-105])win(b,x,11,B.z0-.6,13,9,-1,'#3a2a20');win(b,B.x0-.6,11,195,13,9,-2,'#3a2a20');win(b,B.x1+.6,11,195,13,9,2,'#3a2a20');
  b.box(-130,7.5,B.z0-.4,15.6,15,.4,'#4a3020');SH.cribOut=b.done();
  b=new MB();for(const x of[-155,-105])glass(b,x,11,B.z0-.6,12,8,-1,wg);glass(b,B.x0-.6,11,195,12,8,-2,wg);glass(b,B.x1+.6,11,195,12,8,2,wg);SH.cribWin=b.done();
  /* inside: floorboards, warm walls, the stove, the bunk, the closet. The rest is bought */
  b=new MB();for(let i=0;i<10;i++){const z=B.z0+i*(B.z1-B.z0)/10+2.7;b.box((B.x0+B.x1)/2,.3,z,B.x1-B.x0,.6,5.2,i%2?'#8a6448':'#7a5840','#9a7458')}
  room(b,B,0,'#b08060','#c8a078');b.box((B.x0+B.x1)/2,1,B.z1-.8,B.x1-B.x0,2,1,'#5a3c2c');b.box(B.x0+.8,1,(B.z0+B.z1)/2,1,2,B.z1-B.z0,'#5a3c2c');b.box(B.x1-.8,1,(B.z0+B.z1)/2,1,2,B.z1-B.z0,'#5a3c2c');
  for(const x of[-155,-105])glass(b,x,11,B.z0+.4,12,8,1,'#1a2448');glass(b,B.x0+.4,11,195,12,8,2,'#1a2448');glass(b,B.x1-.4,11,195,12,8,-2,'#1a2448');
  b.box(-158,4,178,9,8,8,'#2a2830','#3a3840');b.box(-158,8.4,178,10,.8,9,'#3a3840');b.cyl(-158,8.8,178,1.4,1.4,14,6,'#2a2830');b.box(-158,3.4,182.1,5,3.4,.4,'#e86020');
  b.box(-99,2.4,188,10,4.8,24,'#5a3c2c','#7a5038');b.box(-99,5.4,188,9.4,1.4,23,'#e8e4f5','#ffffff');b.box(-99,6.5,198,8,1.4,4,'#f4f0e0');b.box(-99,6.2,184,9.6,.9,14,'#c83030','#e85050');
  b.box(-160,11,214,13,22,9,'#5a3c2c','#7a5038');b.box(-160,11,209.4,.5,20,.4,'#2a2020');b.box(-158.5,11,209.3,.6,2.2,.6,'#f8d030');
  SH.cribIn=b.done();
  /* the bought things, each its own mesh */
  const I=SH.item={},mk=(id,f)=>{const m=new MB();f(m);I[id]=m.done()};
  mk('cr_rug',m=>{m.box(-130,.7,192,34,.25,20,'#8a2a3a');m.box(-130,.78,192,30,.2,16,'#c84a5a');m.box(-130,.84,192,20,.2,8,'#e8c070')});
  mk('cr_rack',m=>{m.box(-93,12,212,.8,1,18,'#5a3c2c');m.box(-93,4,212,.8,1,18,'#5a3c2c')});
  mk('cr_shelf',m=>{m.box(-166.4,12,197,2.4,.8,24,'#5a3c2c','#7a5038');m.box(-166.4,7,197,2.4,.8,24,'#5a3c2c','#7a5038')});
  mk('cr_tape',m=>{m.box(-108,5,214,14,1,7,'#7a5038','#9a6a48');for(const x of[-114,-102])m.box(x,2.2,214,1,4.4,6,'#3a2a20');m.cyl(-111,5.5,214,1.3,1.3,1.4,8,'#f4f4f4');m.cyl(-106,5.5,214,1.3,1.3,1.4,8,'#2a2834');m.cyl(-103,5.5,213,1,1,1.2,8,'#e84a5f')});
  mk('cr_sharp',m=>{m.box(-144,3,215,8,6,6,'#4a4a58','#6a6a78');m.box(-144,7.2,215,6,2.4,4,'#3a7af0','#5a9aff');m.xf(-144,7.6,212.9,1.5708,0,0).cyl(0,0,0,1.6,1.6,.6,10,'#c8c8d0','#ffffff').rst()});
  mk('cr_couch',m=>{m.box(-130,2.6,205,28,5.2,9,'#2850c0','#4870e0');m.box(-130,7,201,28,6,2.4,'#2850c0','#4870e0');for(const x of[-144,-116])m.box(x,5,205,2.6,6,9,'#2040a0','#3860d0');
   m.box(-130,4,218.6,18,8,5,'#3a2a20');m.box(-130,12,218,16,12,6,'#2a2834','#3a3848');m.box(-130,12,214.9,13,9,.3,'#101420')});
  mk('cr_kettle',m=>{m.cyl(-160,8.8,176.5,1.6,1.4,2.4,8,'#c83030','#e85050');m.box(-160,11.6,176.5,.5,.8,2.4,'#2a2020')});
  mk('cr_weights',m=>{m.box(-118,2.6,182,6,1,14,'#2a2834','#3a3848');for(const z of[176,188])m.box(-118,1.2,z,1,2.4,1,'#5a5a68');for(const s of[-1,1])m.box(-118,7.5,180,.6,.6,14,'#8890a0');
   for(const z of[173.5,186.5])m.xf(-118,7.5,z,1.5708,0,0).cyl(0,-.6,0,2.6,2.6,1.2,10,'#2a2834').rst()});
  mk('cr_records',m=>{m.box(-119,3,216,7,6,5,'#5a3c2c','#7a5038');m.box(-119,6.3,216,6.4,.6,4.6,'#2a2834');m.cyl(-119.5,6.6,216,2,2,.2,12,'#101014','#202028');m.box(-117,7,214.5,.4,.4,2,'#c8c8d0')});
  mk('cr_poster',m=>{m.box(-155,12,168.7,10,13,.3,'#f078a8');m.box(-155,12,168.9,8.6,11.6,.2,'#1d1530');m.box(-155,15.4,169.1,7,1.4,.2,'#ffd94d');m.cyl(-155,10.6,169.1,2.4,2.4,.2,10,'#101014','#3a3448');m.box(-155,6.8,169.1,6,.8,.2,'#58d8b0')});
  mk('cr_sled',m=>{const x=-160,z=151,c='#e84a5f',c2='#ff7a8a',k='#24222c';m.box(x,2.2,z,12,2.4,5.4,c,c2);m.box(x+4.5,3.6,z,4,2.4,5,c,c2);m.box(x-1,4.2,z,6,1.6,3.6,k,'#3a3842');
   m.box(x+3.6,5.6,z,.6,2.6,4.4,'#a8d8f0','#e0f4ff');m.box(x+2.2,5,z,.5,.5,6,'#c8c8d0');for(const s of[-1,1])m.box(x+6.5,.5,z+s*2.6,7,.4,.9,'#c8c8d0','#ffffff');m.box(x-3,.9,z,7,1.4,4.4,k);
   m.box(x-6.2,3.2,z,.4,1,4,'#ffd94d')});
  mk('cr_flag',m=>{m.cyl(-96,B.h+10,195,.5,.5,22,5,'#c8c8d0')});
  mk('cr_lights',m=>{m.box(-130,B.h-1.2,B.z0-5.6,B.x1-B.x0+10,.3,.3,'#2a2020')});
 }
 homeBuild((id,f)=>{const m=new MB();f(m);SH.item[id]=m.done()});
 /* the boards, with two gates on the near side, and their backs, so the bank can see them */
 {const P=rinkPath(7),n=P.length,segs=[];for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];
   if(Math.abs(p[1]-RZ)<.01&&Math.abs(q[1]-RZ)<.01){const xs=[p[0]];for(const g of GATES.slice().sort((a,c)=>c-a)){xs.push(g+GHW,g-GHW)}xs.push(q[0]);for(let k=0;k<xs.length;k+=2)segs.push([[xs[k],RZ],[xs[k+1],RZ]])}
   else segs.push([p,q])}
  const wall=(h0,h1,c,c2,back)=>{const m=new MB();for(const[p,q]of segs){const A=[p[0],h0,p[1]],B=[q[0],h0,q[1]],C=[q[0],h1,q[1]],D=[p[0],h1,p[1]];if(back)m.quad(A,B,C,D,c,c,c2,c2);else m.quad(B,A,D,C,c,c,c2,c2)}return m.done()};
  SH.boards=wall(0,7.5,'#e4e8f4','#ffffff');SH.kick=wall(0,1.4,'#f0c020','#ffd94d');SH.back=wall(0,7.5,'#7a6a5a','#9a8a78',1);
  b=new MB();const ro=(v,near)=>near?[v[0],7.6,v[1]+2.6]:[v[0]*1.035,7.6,v[1]*1.035];for(const[p,q]of segs){const nr=Math.abs(p[1]-RZ)<.01&&Math.abs(q[1]-RZ)<.01;b.quad([p[0],7.6,p[1]],[q[0],7.6,q[1]],ro(q,nr),ro(p,nr),'#ffffff')}SH.rail=b.done();
  /* the gates themselves, swung open onto the bank */
  b=new MB();for(const g of GATES){for(const sd of[-1,1]){const hx=g+sd*GHW,dl=GHW*.8;b.box(hx,3.75,RZ+dl/2,1,7.5,dl,'#e4e8f4','#ffffff');b.box(hx-sd*.6,.7,RZ+dl/2,.2,1.4,dl,'#f0c020');b.box(hx,3.6,RZ+dl-1.5,1.2,1.2,1.2,'#8890a0')}
   for(const x of[g-GHW,g+GHW])b.box(x,4,RZ+.5,1.6,8,1.6,'#c8d0e0');
   /* the arch over it: two posts, a beam, bulbs and a board */
   for(const x of[g-GHW-1.5,g+GHW+1.5]){b.box(x,11,RZ+.5,1.8,22,1.8,'#3a3c4c','#5a5c6e');b.box(x,22.4,RZ+.5,2.4,.8,2.4,'#e8f0fb')}b.box(g,21.4,RZ+.5,GHW*2+5,1.4,1.4,'#3a3c4c','#5a5c6e');b.box(g,25.6,RZ+.5,GHW*1.4+1.2,4.4,.8,'#2a2440')}SH.gates=b.done()}
 /* the pup */
 b=new MB();b.box(0,4,0,4.2,3.6,8,'#d88a3a','#f0a050');b.box(0,3,.2,3.4,1.8,7,'#f4ece0');b.box(0,7,4.6,4.4,4,4.4,'#d88a3a','#f0a050');b.box(0,5.6,6.9,2.6,2,1.6,'#f4ece0');b.box(0,6.2,7.8,1,.8,.4,'#1c1a24');
 for(const s of[-1,1]){b.xf(s*1.4,9.6,4,0,0,s*-.25).cyl(0,0,0,.9,0,2.2,4,'#d88a3a').rst();b.box(s*1.1,7.6,6.75,.7,.7,.3,'#1c1a24')}SH.pup=b.done();
 b=new MB();for(const x of[-1.3,1.3])for(const z of[-2.8,2.8])b.box(x,1.1,z,1.2,2.6,1.2,'#d88a3a');SH.pupLegs=b.done();
 b=new MB();b.xf(0,0,0,-.8,0,0).cyl(0,0,0,1,.4,3.2,5,'#d88a3a','#f4ece0').rst();SH.pupTail=b.done();
 /* where you can't walk */
 const o=SHOREOB;o.length=0;const C=CRIBB,w=1.2;
 o.push([C.x0-w,C.z0-w,C.d0,C.z0+w],[C.d1,C.z0-w,C.x1+w,C.z0+w],[C.x0-w,C.z1-w,C.x1+w,C.z1+w],[C.x0-w,C.z0-w,C.x0+w,C.z1+w],[C.x1-w,C.z0-w,C.x1+w,C.z1+w]);
 o.push([STOREB.x0,STOREB.z0,STOREB.x1,STOREB.z1],[194,128,216,172],[-17,183,17,189],[-105,94,-67,105],[67,94,105,105],[-162.5,174,-153.5,182],[-104,176,-94,200],[-166.5,209.5,-153.5,218.5]);
 for(const g of GATES)for(const sd of[-1,1])o.push([g+sd*GHW-.6,RZ,g+sd*GHW+.6,RZ+GHW*.8]);o.push([SHACKB.x0-1,SHACKB.z0-.5,SHACKB.x1+1,SHACKB.z1+1],[SHACKB.x1+2.4,SHACKB.z0+.4,SHACKB.x1+7.6,SHACKB.z0+5.6],[SHACKB.x0-7.5,SHACKB.z0-.5,SHACKB.x0-2.5,SHACKB.z0+4.5]);
 o.push([HILL.x-HILL.w-8,198,HILL.x+HILL.w+8,HILL.z1+40],[HILL.x+HILL.w+11,196,HILL.x+HILL.w+13,208],[HILL.x-HILL.w-13,200,HILL.x-HILL.w-7,212],[-22,172,4.5],[-45,212,7],[-75,140,2],[75,140,2],[-150,140,2],[150,140,2],[-104,160,1.6],[116,170,4],[144,170,4])}
/* the things you bought that stand on the floor are in the way too */
function cribObs(){const o=[];if(cribHas('cr_couch'))o.push([-144,200,-116,209.5],[-139,215,-121,221]);if(cribHas('cr_tape'))o.push([-115,210,-101,218]);if(cribHas('cr_sharp'))o.push([-148,212,-140,218]);
 if(cribHas('cr_weights'))o.push([-121,175,-115,189]);if(cribHas('cr_sled'))o.push([-167,147,-151,155]);if(cribHas('cr_records'))o.push([-123,213,-115,219]);yardObs(o);return ACT.on==='tub'?o:homeObs(o)}

/* ---------------- walking: off the ice, no edges, no glide ---------------- */
function walkPhys(p,I,turbo,dt){const W=turbo?44:27,m=Math.min(1,hyp(I.mx,I.mz)),tx=I.mx*W,tz=I.mz*W,k=1-Math.exp(-(m>.1?7:10)*dt);
 p.vx+=(tx-p.vx)*k;p.vz+=(tz-p.vz)*k;p.hst=0;p.carve=0;p.coast=0;
 /* footprints, left and right, every stride */
 const sp=hyp(p.vx,p.vz);p.wd=(p.wd||0)+sp*dt;if(sp>6&&p.wd>6.4&&!inCribAt(p.x,p.z)&&FOOTS){p.wd=0;p.ft=-(p.ft||1);const ux=p.vx/sp,uz=p.vz/sp,ox=uz*1.5*p.ft,oz=-ux*1.5*p.ft;
  decalAdd(FOOTS,p.x+ox-ux*1.3,p.z+oz-uz*1.3,p.x+ox+ux*1.3,p.z+oz+uz*1.3,1.5,1.7,[.66,.72,.86],1);if(Math.random()<.5)sfx2('step')}}
function sfx2(k){try{fxs2(k)}catch(e){}}
function pushOut(p,r,ob){let n=null;for(const q of ob){if(q.length===3){const dx=p.x-q[0],dz=p.z-q[1],d=hyp(dx,dz),R=q[2]+r;if(d<R&&d>1e-3){p.x=q[0]+dx/d*R;p.z=q[1]+dz/d*R;n=[dx/d,dz/d]}}
  else{const x0=q[0]-r,x1=q[2]+r,z0=q[1]-r,z1=q[3]+r;if(p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1){const L=[p.x-x0,x1-p.x,p.z-z0,z1-p.z],i=L.indexOf(Math.min(...L));
   if(i===0){p.x=x0;n=[-1,0]}else if(i===1){p.x=x1;n=[1,0]}else if(i===2){p.z=z0;n=[0,-1]}else{p.z=z1;n=[0,1]}}}}
 if(n){const d=p.vx*n[0]+p.vz*n[1];if(d<0){p.vx-=d*n[0];p.vz-=d*n[1]}}return n}
/* the hub's walls: the boards everywhere but the gates, then the bank */
function hubClamp(p){const pk=GM.puck;
 if(!p.land){const g=gateAt(p.x);
  gateFunnel(p,-1);
  if(g!==null&&p.z>RZ-14&&Math.abs(p.x-g)<GHW-2){if(p.z>RZ-6)p.x=clamp(p.x,g-GHW+4,g+GHW-4);
   if(p.z>RZ+2){p.land=1;if(pk.own===p){pk.own=null;pk.vx=p.vx*.2;pk.vz=-20;pk.z=RZ-8}sfx2('stop')}return null}
  return rinkClamp(p,5)}
 gateFunnel(p,1);
 {const g=gateAt(p.x);if(g!==null&&Math.abs(p.x-g)<GHW-2&&p.z<RZ+10){if(p.z<RZ-2)p.land=0;if(p.z<RZ+6)p.x=clamp(p.x,g-GHW+4,g+GHW-4);return null}}
 {const y=yardClamp(p);if(y)return pushOut(p,4,SHOREOB.concat(cribObs()))||y.n}
 let n=null;if(p.z<RZ+6){p.z=RZ+6;n=[0,1]}if(p.z>LANDZ){p.z=LANDZ;n=[0,-1]}if(Math.abs(p.x)>LANDX){p.x=sgn(p.x)*LANDX;n=[-sgn(p.x),0]}
 if(n){const d=p.vx*n[0]+p.vz*n[1];if(d<0){p.vx-=d*n[0];p.vz-=d*n[1]}}
 return pushOut(p,4,SHOREOB.concat(cribObs()))||n}

/* heading for a gate and a little off line: the boards steer you into it instead of stopping you dead.
   side -1 = on the ice going out (+z), 1 = on the bank coming back (-z) */
function gateFunnel(p,side){const d=side<0?RZ-p.z:p.z-RZ;if(d>34||d<-2)return;const vz=side<0?p.vz:-p.vz,want=side<0?(p.in&&p.in.mz||0):-(p.in&&p.in.mz||0);if(vz<6&&want<.35)return;
 const g=GATES.reduce((a,c)=>Math.abs(c-p.x)<Math.abs(a-p.x)?c:a),off=p.x-g;if(Math.abs(off)>GHW+16||Math.abs(off)<GHW-6)return;
 const k=Math.min(1,(1-Math.max(0,d)/34)*5*(1/60));p.x-=(Math.abs(off)-(GHW-6))*sgn(off)*k*2}
/* ---------------- people on the bank ---------------- */
const BANK=[
 {id:'edric',x:130,z:167,yaw:3.1416,st:'stand',say:'I OPENED EARLY. YOU CAN TELL BECAUSE I AM HERE.'},
 {id:'hank',x:7,z:184,yaw:3.1416,st:'sit',say:'SIT DOWN. THE BOULDERS CAN WAIT.'},
 {id:'derek',x:194,z:186,yaw:3.1416,st:'stand',say:'YEP.'},
 {id:'gary',x:191,z:150,yaw:-1.5708,st:'lean',say:'I DRIVE THE VAN. TODAY THE VAN IS PARKED. SO.'},
 {id:'ruby',x:-35,z:206,yaw:-2.2,st:'build',say:'HIS NAME IS ALSO RUBY.'},
 {id:'desmond',x:-94,z:RZ+13,yaw:3.1416,st:'lace',say:'QUICK QUESTION. WHICH ONE IS THE LEFT SKATE.'},
 {id:'nexx',x:78,z:RZ+13,yaw:3.1416,st:'film',say:'STAY THERE. NO, THERE. OK, NOW DO SOMETHING.'},
 {id:'gasguy',x:55,z:203,yaw:3.1416,st:'stand',say:'AIR IS FREE. THE COCOA IS NOT.'},
 {id:'pappy',x:-50,z:190,yaw:3.1416,st:'stand',say:'I HAVE RUN THE CLASSIC SINCE BEFORE THE DOME. THE BRACKET IS IN PENCIL. I HAVE A RUBBER.'},
 {id:'trish',x:0,z:146,yaw:1.5708,st:'shovel',walk:1,say:'UP SINCE FOUR. THE PATH WAS NOT GOING TO SHOVEL ITSELF.'}];
function bankPos(B){if(typeof SBF!=='undefined'&&SBF.on&&SBF.B===B){const y=GM&&GM.P[0];return{x:SBF.pos[0],z:SBF.pos[1],yaw:y?Math.atan2(y.x-SBF.pos[0],y.z-SBF.pos[1]):B.yaw,spd:0}}if(!B.walk)return B;const t=time*.09,x=Math.sin(t)*140,vx=Math.cos(t);return{x,z:146,yaw:vx>0?1.5708:-1.5708,spd:Math.abs(vx)*12}}
function bankNear(y){let best=null,bd=17;for(const B of BANK){if(!CHX[B.id])continue;const q=bankPos(B),d=hyp(q.x-y.x,q.z-y.z);if(d<bd){bd=d;best=B}}return best}

/* walk-up spots off the ice, the way the booths work on it */
const BANKSPOT=[
 {id:'store',n:'CORNER STORE',host:'edric',x:130,z:162,c:'#58d8b0',r:15},
 {id:'bench',n:'THE BENCH',host:'hank',x:0,z:172,c:'#e88020',r:14},
 {id:'closet',n:'THE CLOSET',x:-151,z:205,c:'#f078a8',r:11,say:'GLOVES, GUARDS, SCARVES. YOUR NUMBER.',crib:1},
 {id:'couch',n:'THE COUCH',x:-130,z:195,c:'#58a8f8',r:10,say:'THE HIGHLIGHTS ARE ON. THEY ARE ALWAYS ON.',crib:1,need:'cr_couch'},
 {id:'fish',n:'ICE FISHING',x:-212,z:203,c:'#7de3ff',r:11,say:'A HOLE, A LINE, A BUCKET. MOSTLY PATIENCE.'},
 {id:'shack',n:'THE SHACK',host:'gasguy',x:55,z:186,c:'#ff8a3a',r:14},
 {id:'classic',n:'THE POND CLASSIC',host:'pappy',x:-62,z:176,c:'#7de3ff',r:13},
 {id:'hill',n:'THE HILL',host:'derek',x:210,z:180,c:'#9ff5e8',r:13},
 {id:'mirror',n:'MY CRIB',x:-130,z:178,c:'#ffd94d',r:9,say:'HOME. WHAT YOU HAVE, AND WHAT IT DOES.',crib:1}];
function spotNear(y){let best=null,bd=1e9;for(const s of BANKSPOT){if(s.need&&!cribHas(s.need))continue;const d=hyp(y.x-s.x,y.z-s.z);if(d<s.r&&d<bd){bd=d;best=s}}return best}
function spotSay(s){if(s.say)return s.say;const c=CHX[s.host];return c?c.n+': '+HOSTSAY[s.host]:''}
Object.assign(HOSTSAY,{pappy:'EIGHT TEAMS. ONE WEEK. NO REMATCHES. I KEEP THE PENCIL.',gasguy:'CUT FROM KNOCKOUT. NOW I DO COCOA. STILL MAD.',edric:'I AM THE CLERK. I HAVE ALWAYS BEEN THE CLERK.',hank:'THE BOULDERS ARE MOVING. NOBODY LISTENS.'});

/* ---------------- the menus ---------------- */
function openSpot(id){if(id==='fish'&&FSH.on)return;sfx('ok');if(id==='fish'){HUBD=id;bucketMenu();return}HUBD=id;shoreSave();
 if(id==='store')storeMenu();else if(id==='bench')benchMenu();else if(id==='closet')closetMenu();else if(id==='couch')couchSit();else if(id==='mirror')cribMenu();else if(id==='shack')shackMenu();else if(id==='classic')classicMenu();else if(id==='hill')sledStart();else if(id==='road')roadMenu();else if(id==='market')marketMenu();else if(id==='juke')jukeMenu();else homeOpen(id)}
/* Gas Guy's shack: one thing in your pocket for the next game. Eat it at the puck drop */
const SNACK=[{id:'sn0',n:'HOT COCOA',d:'+6 PASSING next game. Warm hands, soft passes.',cost:30,k:'pas',v:6},
 {id:'sn1',n:'HAND WARMERS',d:'+6 HANDS next game. Two in each glove.',cost:45,k:'hnd',v:6},
 {id:'sn2',n:'THE BIG PRETZEL',d:'+6 SHOT next game. The size of your head. Salt optional.',cost:45,k:'sht',v:6},
 {id:'sn3',n:'GAS GUY CHILI',d:'+6 CHECKING next game. Do not ask what is in it.',cost:55,k:'chk',v:6}];
function pocketSnack(){return S.pocket&&SNACK.find(x=>x.id===S.pocket)||null}
function shackMenu(){openMenu({title:'THE SHACK',sub:()=>{const q=pocketSnack();return'GAS GUY · '+S.hc+' HC'+(q?' · IN YOUR POCKET: '+q.n:'')},rows:()=>SNACK.map(it=>{const q=pocketSnack(),has=q&&q.id===it.id;
  return{t:it.n,r:has?'IN YOUR POCKET':it.cost+' HC',rc:has?'#8d84a8':'#58d078',dis:has||S.hc<it.cost,why:has?'ONE AT A TIME':'NOT ENOUGH HC',d:it.d+(q&&!has?' Swaps out the '+q.n+'.':''),
   on:()=>{S.hc-=it.cost;S.pocket=it.id;sfx('buy');save();refreshMe();toast(it.n+' · IN YOUR POCKET','#ff8a3a')}}})})}
/* straight to a spot on the bank, from the hub menu */
function goSpot(id){const s=BANKSPOT.find(q=>q.id===id),y=GM&&GM.P[0];if(!s||!y)return;const pk=GM.puck;if(pk.own===y)pk.own=null;y.land=1;y.x=s.x;y.z=s.z-(s.r-4);y.vx=y.vz=0;y.yaw=0;y.st='skate';y.t=0;GM.cam.yaw=0;SHORE.inCrib=false}
/* Edric's deal: one thing a day, 30% off. Picked the first time you walk in that day, from what you don't have yet and
   can buy at your rank, and it stays that thing all day, bought or not */
function storeDeal(){const k=dayKey(),rk=rankOf(S.rep);if(!S.deal||S.deal.k!==k){const pool=CRIB.filter(it=>!cribHas(it.id)&&(!it.yard||yardOn())&&(it.rank||0)<=rk).concat(DRIP.filter(d=>d.cost&&!d.need&&!dripOwned(d.id)&&(d.rank||0)<=rk));
  S.deal={k,id:pool.length?pool[(hashS('deal'+k)>>>3)%pool.length].id:null};save()}return S.deal.id}
function storeMenu(){shoreSave();const deal=storeDeal(),rk=()=>rankOf(S.rep),pr=it=>Math.round(price(it)*(it.id===deal?.7:1)),tap=own=>IN.touch&&!own?' Tap again to buy.':'';
 const crow=(it,tag)=>{const own=cribHas(it.id),ny=it.yard&&!yardOn(),lock=ny||(it.rank||0)>rk();return{t:(tag||'')+it.n,r:own?it.yard?'IN THE YARD':'IN THE CRIB':ny?'NEEDS THE YARD':lock?RANKS[it.rank][0]:pr(it)+' HC',rc:own?'#8d84a8':lock?'#e84a5f':tag?'#ffd94d':'#58d078',dis:own||lock||S.hc<pr(it),why:own?'YOU HAVE ONE':ny?'BUY THE BACK YARD FIRST':lock?'RANK UP FIRST':'NOT ENOUGH HC',d:it.d+tap(own),peek:1,
   on:()=>{S.hc-=pr(it);S.crib.own.push(it.id);sfx('buy');save();refreshMe();toast(it.n+' · IN THE CRIB','#58d078')}}};
 const drow=(d,tag)=>{const own=dripOwned(d.id),need=d.need&&!S.ach[d.need],lock=need||(d.rank||0)>rk();return{t:(tag||'')+d.n,r:own?'IN THE CLOSET':need?d.needT:lock?RANKS[d.rank][0]:pr(d)+' HC',rc:own?'#8d84a8':lock?'#e84a5f':tag?'#ffd94d':'#58d078',dis:own||lock||S.hc<pr(d),why:own?'YOU HAVE IT':need?d.needT+' FIRST':lock?'RANK UP FIRST':'NOT ENOUGH HC',
   d:(d.say?d.say+' ':'')+(own?'In your closet.':'You\'re trying it on.')+(tap(own)||' Buy it and it goes straight on.'),peek:1,drip:d.id,
   on:()=>{S.hc-=pr(d);S.drip.own.push(d.id);S.drip[d.slot]=d.id;kitClear();sfx('buy');save();toast(d.n+' · ON','#58d078')}}};
 const m=openMenu({title:'CORNER STORE',tryOn:1,low:1,sub:()=>'EDRIC SORREL, CLERK · '+S.hc+' HC',rows:()=>{const R=jobRows('edric');
  if(deal){const it=CRIB.find(c=>c.id===deal),d=DRIPX[deal],row=it?crow(it,'DEAL · '):drow(d,'DEAL · ');R.push({sep:1,t:'EDRIC\'S DEAL · 30% OFF TODAY'});
   if((it?cribHas(deal):dripOwned(deal))){row.r='SOLD';row.d='That one\'s yours. A new deal tomorrow.'}R.push(row)}
  R.push({sep:1,t:'FOR THE CRIB'});for(const it of CRIB)R.push(crow(it));
  R.push({sep:1,t:'FOR THE CLOSET'});for(const d of DRIP)if(d.cost)R.push(drow(d));
  return R}});m.sel=Math.max(0,m.rows().findIndex(r=>!r.sep))}
const STORIES=['BEFORE THE POND WAS THE POND, IT WAS A PUDDLE WITH AMBITION.','PAPPY SAYS THREE TENTS. IT WAS TWO TENTS AND A TARP.','THE ELDER SAW THE FIRST CUP. IT WAS A BUCKET. HE STILL HAS THE BUCKET.',
 'MERV ONCE STOOD IN NET FOR A WHOLE WINTER. NOBODY SCORED. NOBODY ASKED HIM TO MOVE.','VERN FLOODED THE LOT ON PURPOSE. I WAS THERE. IT WAS NOT ON PURPOSE.','THE BOULDERS ON LANTERN HILL MOVE AN INCH A YEAR. TOWARD THE POND. I HAVE MEASURED.',
 'GARY HAS NEVER ONCE TURNED THE VAN OFF. NOBODY KNOWS WHAT HAPPENS IF HE DOES.','A GOOD STOP SPRAYS SNOW. A GREAT STOP SPRAYS IT ON SOMEBODY.','KEEP YOUR STICK ON THE ICE. NOT FOR HOCKEY. JUST AS A GENERAL RULE.'];
function benchMenu(){shoreSave();const k=dayKey(),fresh=S.crib.hung!==k,st=STORIES[(hashS('st'+k)>>>3)%STORIES.length];
 if(fresh){S.crib.hung=k;S.rep+=15;life('hung');save();toast('HUNG OUT WITH HANK · +15 RESPECT','#7de3ff')}
 const y=GM&&GM.P[0];if(y){y.x=-6;y.z=185;y.yaw=3.1416;y.vx=y.vz=0;GM.cam.yaw=3.1416;emote(y,'sit',1)}
 openMenu({title:'THE BENCH',sub:'HANK: '+st,low:1,rows:()=>[{t:fresh?'+15 RESPECT. COME BACK TOMORROW.':'HANK HAS TOLD YOU TODAY\'S ONE.',dis:1,why:''}].concat(jobRows('hank'),[{t:'GET UP',on:closeMenu}])})}
function couchSit(){shoreSave();const k=dayKey(),y=GM&&GM.P[0];if(y){y.x=-130;y.z=205;y.yaw=0;y.vx=y.vz=0;GM.cam.yaw=0;emote(y,'sit',1)}
 if(S.crib.sat!==k){S.crib.sat=k;S.rep+=15;save();toast('PUT YOUR FEET UP · +15 RESPECT','#7de3ff')}else toast('THE HIGHLIGHTS. AGAIN.','#a8a0c0')}
function cribMenu(){shoreSave();openMenu({title:(S.name||myCh().n)+'\'S CRIB',sub:()=>S.crib.own.length+' OF '+CRIB.length+' THINGS · EDRIC SELLS THE REST',rows:()=>CRIB.map(it=>({t:it.n,r:cribHas(it.id)?'HERE':'NOT YET',rc:cribHas(it.id)?'#58d078':'#8d84a8',d:it.d,dis:!cribHas(it.id),why:'THE CORNER STORE HAS ONE'})).concat([{sep:1,t:'GIFTS FROM THE BANK'}],GIFTS.map(g=>({t:g.n,r:giftHas(g.id)?'HERE':'NOT YET',rc:giftHas(g.id)?'#f078a8':'#8d84a8',d:g.d,dis:!giftHas(g.id),why:'EARN IT ON THE BANK'})))})}
function closetMenu(){shoreSave();SHOW={id:myCh().id};const slot=(sl,lab)=>{const L=DRIP.filter(d=>d.slot===sl&&dripOwned(d.id)),cur=dripOn(sl),i=Math.max(0,L.indexOf(cur));
  return{t:lab,r:cur.n,adj:1,d:L.length>1?'Left and right to change. More at the corner store.':'Only the one so far. Edric has more.',on:dd=>{const n=L[(i+(dd||1)+L.length)%L.length];S.drip[sl]=n.id;kitClear();save()}}};
 openMenu({title:'THE CLOSET',sub:'WHAT YOU WEAR ON THE ICE',low:1,onClose:()=>{SHOW=null},rows:()=>[slot('glove','GLOVES'),slot('guard','BLADE GUARDS'),slot('scarf','SCARF'),slot('sweater','SWEATER'),slot('hat','TOQUE'),slot('boot','SKATES'),{t:'OUTFITS',col:'#ffd94d',r:SETS.filter(setOwned).length+' / '+SETS.length,d:'Wear every piece of one and it pays you back on the ice.',on:setsMenu},{t:'LOOKS',r:(S.looks||[]).filter(x=>x).length+' / 3',d:'Save what you have on, and put a whole look on in one go.',on:looksMenu},
  {t:'NUMBER',r:String(S.num||kitOf(myCh()).n||'--'),adj:1,d:'Your number, on your back.',on:dd=>{const n=S.num||kitOf(myCh()).n||10;S.num=((n-1+(dd||1)+99)%99)+1;kitClear();save()}},{t:'DONE',col:'#58d078',on:closeMenu}]})}
/* v0.51: three saved looks. A look is every closet slot plus your number */
const LOOKSL=['glove','guard','scarf','sweater','hat','boot'];
function lookName(L){const w=L.sweater&&DRIPX[L.sweater],h=L.hat&&DRIPX[L.hat];return(w&&w.c?w.n:'NO SWEATER')+(h&&h.c?' + '+h.n:'')}
function looksMenu(){if(!S.looks)S.looks=[null,null,null];openMenu({title:'LOOKS',sub:'THREE OUTFITS, READY TO GO',low:1,rows:()=>S.looks.map((L,i)=>({t:'LOOK '+(i+1),r:L?lookName(L):'EMPTY',rc:L?'#ffd94d':'#8d84a8',d:L?'Press to wear it, or save over it.':'Press to save what you have on.',
  on:()=>{const save1=()=>{const o={num:S.num||0};for(const k of LOOKSL)o[k]=S.drip[k]||null;S.looks[i]=o;save();toast('LOOK '+(i+1)+' SAVED','#58d078')};
   if(!L){save1();return}openMenu({title:'LOOK '+(i+1),sub:lookName(L),low:1,rows:[{t:'WEAR IT',col:'#58d078',on:()=>{for(const k of LOOKSL){const v=L[k];if(!v||dripOwned(v))S.drip[k]=v||undefined}if(L.num)S.num=L.num;kitClear();save();closeMenu();toast('LOOK '+(i+1)+' ON','#58d078')}},
    {t:'SAVE WHAT I HAVE ON HERE',on:()=>{save1();closeMenu()}},{t:'BACK',on:closeMenu}]})}})).concat([{t:'DONE',col:'#58d078',on:closeMenu}])})}
function kitClear(){for(const k in KIT)delete KIT[k]}

/* ---------------- emotes ---------------- */
const EMOTES=[{id:'wave',n:'WAVE',dur:1.6},{id:'tap',n:'STICK TAP',dur:1.2},{id:'shrug',n:'SHRUG',dur:1.2},{id:'flex',n:'FLEX',dur:1.6},{id:'sit',n:'SIT',dur:99},{id:'angel',n:'SNOW ANGEL',dur:99,land:1},{id:'dance',n:'DANCE',dur:99},{id:'throw',n:'THROW',dur:.45,hide:1}];
function emote(p,id,seat){const E=EMOTES.find(e=>e.id===id);if(!E)return;if(E.land&&!p.land){toast('ON THE SNOW, NOT THE ICE','#e84a5f');return}p.st='emote';p.em=id;p.t=0;p.seat=seat?1:0;p.vx*=.2;p.vz*=.2;SHORE.emT=0}
function goHome(){const y=GM&&GM.P[0];if(!y)return;const pk=GM.puck;if(pk.own===y)pk.own=null;y.land=1;y.x=-130;y.z=182;y.vx=y.vz=0;y.yaw=0;y.st='skate';y.t=0;SHORE.ic=1;GM.cam.yaw=0;GM.cam.init=0;sfx('ok')}
function emoteMenu(){openMenu({title:'EMOTES',sub:'ANY KEY OR STICK TO STOP',low:1,rows:emoMine().map((e,i)=>({t:(IN.touch||PAD()||i>8?'':(i+1)+'  ')+e.n,on:()=>{closeAll();const y=GM&&GM.P[0];if(y)emote(y,e.id)}})).concat([{t:'GET MORE',col:'#ffd94d',on:()=>{closeMenu();movesOwnMenu()}}])})}
function emotePose(P,f,T,t){if(f.em==='pad'){const a=ACT.pt;if(a<.6)shotPose(P,f,a,.8);else ov(P,1,{tw:.2,cy:.4,cx:.45,rp:.2,lhx:.9,rhx:.9,lk:1.6,rk:1.6,lhz:.25,rhz:.25,hx:-.3,hy:-.4});return P}if(emotePose2(P,f,T,t))return P;const k=Math.min(1,T/.2),em=f.em,b=Math.sin(t*7);
 if(em==='wave')ov(P,k,{rsx:2.7,rsz:.5,re:.6+.5*Math.sin(t*12),hy:.2,lsx:.2,le:.3});
 else if(em==='tap'){const u=Math.abs(Math.sin(t*9));ov(P,k,{rsx:.9+.5*u,re:.4,lsx:.9+.5*u,le:.4,rp:.15,hx:.2})}
 else if(em==='shrug')ov(P,k*Math.sin(clamp(T/1.2,0,1)*3.14),{lsx:.4,rsx:.4,le:1.8,re:1.8,lsz:.7,rsz:.7,ry:.6,hz:.25});
 else if(em==='flex')ov(P,k,{lsx:1.6,rsx:1.6,lsz:1.2,rsz:1.2,le:2.2,re:2.2,lsy:.6,rsy:-.6,cx:-.1,ry:Math.abs(b)*.2});
 else if(em==='sit')ov(P,k,{lhx:1.5,rhx:1.5,lk:1.5,rk:1.5,ry:f.seat?(1.4-SITUP)/LEGK:-3.7,rp:-.08,lsx:.5,rsx:.5,le:.6,re:.6,lsz:.2,rsz:.2,hx:Math.sin(t*.7)*.08});
 else if(em==='angel'){const fl=Math.sin(t*4);ov(P,k,{rp:-1.5,ry:.5,lsz:1.2+.9*fl,rsz:1.2+.9*fl,lsx:0,rsx:0,le:.1,re:.1,lhz:.3+.25*fl,rhz:.3+.25*fl,lhx:0,rhx:0,lk:0,rk:0,hx:.2})}
 else if(em==='throw'){const u=clamp(T/.45,0,1),w=u<.4?u/.4:1-(u-.4)/.6;ov(P,1,{rsx:.6+2.4*w-1.4*(1-w)*(u>.4?1:0),rsz:.3,re:1.6-1.2*w,tw:-.4*w+.3*(u>.4?1-w:0),lsx:.8,le:.5})}
 else if(em==='dance')ov(P,k,{tw:Math.sin(t*5)*.5,ry:Math.abs(b)*.9,lsx:1.4+.9*b,rsx:1.4-.9*b,le:1.2,re:1.2,lhx:.4+.3*b,rhx:.4-.3*b,lk:.6,rk:.6,hz:.2*b,cy:.3*b});
 return P}

/* ---------------- the hub's half of it: called from hubStep / drawHub ---------------- */
function shoreStep(dt,y){shoreBuild();if(!FOOTS)FOOTS=decalNew(600,140);
 y.land=y.land||0;const ic=inCribAt(y.x,y.z);SHORE.inCrib=ic;SHORE.ic+=((ic?1:0)-SHORE.ic)*Math.min(1,dt*4);
 if(y.st==='emote'){SHORE.emT+=dt;const E=EMOTES.find(e=>e.id===y.em)||EMOTES[0];if(!ACT.on&&!(typeof FSH!=='undefined'&&FSH.on)&&!y.sled&&((SHORE.emT>.35&&(hyp(y.in.mx,y.in.mz)>.3||y.in.a||y.in.turbo))||y.t>E.dur)){y.st='skate';y.t=0;y.seat=0}}
 if(!MENUS.length&&!ACT.on){const M=emoMine();for(let i=0;i<Math.min(9,M.length);i++)if(KEYS['Digit'+(i+1)]){KEYS['Digit'+(i+1)]=false;emote(y,M[i].id)}}actStep(dt,y);
 /* the pup: trots after you on the bank, sits at the gate while you skate */
 if(cribHas('cr_pup')){const P=SHORE.pup||(SHORE.pup={x:-130,z:160,yaw:0,vx:0,vz:0,sit:0,t:0});let tx=y.x,tz=y.z;
  if(!y.land){const g=GATES.reduce((a,c)=>Math.abs(c-y.x)<Math.abs(a-y.x)?c:a);tx=g+6;tz=RZ+10}
  const dx=tx-P.x,dz=tz-P.z,d=hyp(dx,dz),want=y.land?14:3,sp=d>want?Math.min(60,(d-want)*2.6):0;P.vx+=((d>0?dx/d:0)*sp-P.vx)*Math.min(1,dt*6);P.vz+=((d>0?dz/d:0)*sp-P.vz)*Math.min(1,dt*6);
  P.x+=P.vx*dt;P.z+=P.vz*dt;const s=hyp(P.vx,P.vz);if(s>3)P.yaw+=clamp(wrapA(Math.atan2(P.vx,P.vz)-P.yaw),-8*dt,8*dt);else P.yaw+=clamp(wrapA(Math.atan2(y.x-P.x,y.z-P.z)-P.yaw),-3*dt,3*dt);
  if(P.z<RZ+5)P.z=RZ+5;pushOut(P,3,SHOREOB.concat(cribObs()));P.sit+=((s<4?1:0)-P.sit)*Math.min(1,dt*5);P.t+=dt*(2+s*.25)}}
function shoreTalk(y){if(!y.land)return null;const B=bankNear(y);return B}
function drawShoreFar(o){shoreBuild();draw(SH.bank);draw(SH.glow,{unlit:true});const B=CRIBB,inC=o&&o.inCrib;
 /* the crib: from outside, or with the roof off and the near wall gone when you're in it */
 if(!inC){draw(SH.cribOut);draw(SH.cribWin,{unlit:true})}
 /* lamp light, the store's glow, smoke out of the chimney */
 for(const x of[-75,75])sprite(x,31,140,26,[1,.85,.55],.45,true);sprite(130,10,STOREB.z0-4,44,[1,.82,.5],.3,true);sprite(130,STOREB.h+5,STOREB.z0-2,40,[.35,.85,.7],.35,true);
 if(!inC)for(const x of[-155,-105])sprite(x,11,B.z0-2,26,[1,.78,.42],.32,true);
 for(let i=0;i<8;i++){const ph=(time*.18+i/8)%1,x=-158+Math.sin(ph*5+i)*3+ph*14,y=B.h+18+ph*46;sprite(x,y,178+ph*4,6+ph*16,[.7,.74,.84],.22*(1-ph)*Math.min(1,ph*8))}
 /* the fire barrel */
 {const fl=.85+.15*Math.sin(time*17)*Math.sin(time*7.3);sprite(-22,12,172,16*fl,[1,.6,.25],.7,true);sprite(-22,15,172,9,[1,.9,.5],.7,true);sprite(-22,12,172,52,[1,.55,.2],.18,true);
  for(let i=0;i<4;i++){const ph=(time*.9+i/4)%1;sprite(-22+Math.sin(i*2+time)*2,12+ph*14,172,2.2*(1-ph),[1,.7,.3],.8*(1-ph),true)}}
 if(cribHas('cr_lights')&&!inC){const C=['#ff4f8b','#ffd94d','#58d8b0','#58a8f8','#f078a8'];for(let i=0;i<14;i++){const x=B.x0-4+i*(B.x1-B.x0+8)/13;sprite(x,B.h-1.6,B.z0-5.6,3.2,hex(C[i%5]),.9,true)}}
 if(cribHas('cr_flag')){const c=sideCol(S.side);mPush();mT(-96,B.h+30,195);mRY(Math.sin(time*1.3)*.25);mT(0,0,-5);mS(.3,6,10);draw(MESH.cube,{c:hex(c)});mPop();draw(SH.item.cr_flag)}
 if(cribHas('cr_lights')&&!inC)draw(SH.item.cr_lights);
 if(cribHas('cr_sled'))draw(SH.item.cr_sled);homeFar(inC);
}
function drawShorePeople(inC){if(inC||SHORE.ic>.02)drawCrib(inC);if(!inC)yardDraw();
 /* the bank's people */
 SKALE=SKS;const e=RN.eye,fw=RN.fwd;for(const Bq of BANK){const c=CHX[Bq.id];if(!c)continue;const q=bankPos(Bq),dx=q.x-e[0],dz=q.z-e[2];if(dx*fw[0]+dz*fw[2]<-15||dx*dx+dz*dz>520*520)continue;drawSkater({id:'bk'+Bq.id,ch:skCh(c,'st0'),x:q.x,z:q.z,yaw:q.yaw,st:Bq.walk?'skate':'bank',bk:Bq.st,t:time,spd:q.spd||0,land:1,nowpn:1},{nokit:Bq.id!=='desmond'})}
 /* Trish's shovel */
 {const q=bankPos(BANK.find(b=>b.id==='trish'));mPush();mT(q.x+Math.sin(q.yaw)*9,1,q.z);mRY(q.yaw);mS(6,.6,4);draw(MESH.cube,{c:[.75,.78,.85]});mPop()}
 drawPup();SKALE=1}
function drawCrib(inC){const B=CRIBB;draw(SH.cribIn,{c:[1.06,.97,.88]});for(const it of CRIB)if(cribHas(it.id)&&SH.item[it.id]&&it.id!=='cr_flag'&&it.id!=='cr_lights'&&it.id!=='cr_sled')draw(SH.item[it.id],{c:[1.06,.97,.88]});
 homeDraw();
 /* the stove's fire, the lamp, the tube */
 const fl=.85+.15*Math.sin(time*13);sprite(-158,4,182.6,7*fl,[1,.55,.2],.7,true);sprite(-130,19,195,60,[1,.8,.5],.14,true);
 if(cribHas('cr_couch')){const k=.5+.5*Math.sin(time*3.1)*Math.sin(time*1.7);sprite(-130,12,214.4,12,[.4+.3*k,.6,1],.55,true);mPush();mT(-130,12,214.7);mS(12.6,8.6,.1);draw(MESH.cube,{c:[.25+.25*k,.42+.2*k,.62],unlit:true});mPop()}
 if(cribHas('cr_neon')){const fz=Math.sin(time*23)>.96?.4:1;mPush();mT(-130,19.6,221);mS(20,2.2,.3);draw(MESH.cube,{c:[1*fz,.3*fz,.6*fz],unlit:true});mPop();sprite(-130,19.6,220,30,[1,.3,.6],.4*fz,true)}
 if(cribHas('cr_records')&&!RN.mir){for(let i=0;i<3;i++){const ph=(time*.4+i/3)%1;sprite(-119+Math.sin(ph*6+i)*3,9+ph*10,216,1.6,[1,.9,.6],.7*(1-ph),true)}}
 if(cribHas('cr_kettle'))for(let i=0;i<3;i++){const ph=(time*.5+i/3)%1;sprite(-160,13+ph*6,176.5,1.6+ph*2,[.9,.92,1],.3*(1-ph))}
 /* the stick rack: everything you own */
 if(cribHas('cr_rack')){let i=0;for(const id of S.owned){const st=STICKS.find(s=>s.id===id);if(!st)continue;const wm=WM['hs_'+id];if(!wm)continue;mPush();mT(-94.2,2.2,205+i*2.4);mRZ(-1.5708+.1);mRX(-1.5708);mS(.9);draw(wm);mPop();i++;if(i>6)break}}
 /* the trophy shelf: a cup for every trophy */
 if(cribHas('cr_shelf')){let n=0;for(const a of ACH)if(S.ach[a.id]){const row=n<10?0:1,i=n%10,x=-165.6,z=186.5+i*2.3,yb=row?7.4:12.4;mPush();mT(x,yb,z);mS(.55);draw(OBJ.cup||MESH.cube,{c:[1,.85,.3],gold:.6});mPop();n++;if(n>=20)break}}}
function drawPup(){const P=SHORE.pup;if(!P||!cribHas('cr_pup'))return;const s=hyp(P.vx,P.vz),b=Math.abs(Math.sin(P.t*3))*Math.min(1,s/10)*1.2;
 shadow(P.x,P.z,4.5);mPush();mT(P.x,b-P.sit*1.6,P.z);mRY(P.yaw);mS(.75);if(P.sit>.5){mPush();mRX(-.35*P.sit);draw(SH.pup);mPop()}else draw(SH.pup);draw(SH.pupLegs);
 mPush();mT(0,6,-4);mRZ(Math.sin(time*(P.sit>.5?9:14))*.6);draw(SH.pupTail);mPop();mPop()}
/* the bank's people pose: sitting on the bench, leaning on the van, filming, lacing up, rolling a snowball, shovelling */
function bankPose(P,f,Sx){const t=Sx.t,sd=Sx.seed,b=Math.sin(t*2+sd);
 switch(f.bk){case'sit':emotePose(P,{em:'sit',seat:1},1,t);P.hy=Math.sin(t*.4)*.4;break;
  case'lean':ov(P,1,{rp:-.12,lsx:.3,rsx:.3,le:1.9,re:1.9,lsz:-.4,rsz:-.4,lhz:.12,rhx:.25,rk:.4,hy:Math.sin(t*.3)*.5});break;
  case'film':ov(P,1,{rsx:1.6,re:1.4,rsz:-.2,lsx:1.4,le:1.6,lsz:-.2,hx:.1,ry:b*.15,tw:Math.sin(t*.5)*.4});break;
  case'lace':ov(P,1,{lhx:1.5,rhx:1.5,lk:1.5,rk:1.5,ry:1,rp:.55,hx:.5,lsx:1.2,rsx:1.2,le:.9,re:.9,lsz:-.1,rsz:-.1,cx:.3+.06*b});break;
  case'build':ov(P,1,{rp:.7,cx:.3,lhx:.5,rhx:.5,lk:1,rk:1,lsx:1.4+.2*b,rsx:1.4-.2*b,le:.4,re:.4,hx:.3});break;
  case'shovel':ov(P,1,{rp:.35,cx:.2,lsx:1.2,rsx:1,le:.6,re:.8,lsz:-.3,rsz:-.3,hx:.1})}
 return P}
/* walking: heel and toe, arms swinging opposite, upright */
function walkPose(P,f,Sx){const sp=Sx.sp,w=clamp(sp/28,0,1.5),ph=Sx.ph,sn=Math.sin(ph),cs=Math.cos(ph),a=.48*Math.min(1,w);
 ov(P,1,{lhx:a*sn,rhx:-a*sn,lk:.12+.7*Math.max(0,cs)*Math.min(1,w),rk:.12+.7*Math.max(0,-cs)*Math.min(1,w),lhz:.05,rhz:.05,rp:.06+.08*Math.max(0,w-1),cx:.05,hx:-.05,ry:.35*Math.abs(cs)*Math.min(1,w),
  rsx:.15+.55*sn*Math.min(1,w),lsx:.15-.55*sn*Math.min(1,w),le:.35+.3*Math.max(0,w-1),re:.35,lsz:.12,rsz:.12,tw:.08*sn*w,cy:-.06*sn*w,rr:0,pt:0,wx:.6});
 if(w<.08){P.lhx=P.rhx=.04;P.lk=P.rk=.08;P.ry=0;P.lsx=P.rsx=.15}return P}
