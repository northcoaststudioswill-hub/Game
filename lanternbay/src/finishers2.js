/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — sixth batch of restaged supers
   SPROUT STAMPEDE (Erin), OLD STONES (Ranger), OLD ROOTS (Old Thornback),
   DEREK PULLS UP (Derek), COUNTY ZUCCHINI (June), THE BIG RED BUTTON
   (Lil Cache). They were a run or a drop with a word on it; each now has
   its own scene over the fight, like the batches in finishers.js.
   Lines already theirs: NICE AND STEADY., OLD STONES HUM AT NIGHT.,
   STAY ON THE PATH., THE ROOTS REMEMBER., GO HOME, SMALL ONE., YEP.,
   GROWS IT. COOKS IT. ENDS IT., DO NOT PRESS., I PRESSED IT.
   The van's top speed being eleven is from The Seep.
   The cards, dials, dialog boxes and the other words on them are ours.
   ===================================================================== */
'use strict';
SUPERS.erin=function(f,o){const[s,c]=V(f);f.suEnd=2.4;callout(f,'NICE AND STEADY.');ovSet('packet',f,o,2.8,{n:0,big:0});
 for(let i=0;i<11;i++){const off=(i-5)*4+R(-2,2),back=44+(i*37%5)*26;sRun(f,f.x-s*back-c*off,f.z-c*back+s*off,f.yaw,205,{obj:'sprout',r:6.5,hopy:1,onHit:ovN('packet',L=>{L.n++;snd(700+L.n*60,.05,0,'triangle',.04)}),m:{d:3.4,push:50,eff:null,stun:.4}})}
 sDrop(f,o.x,o.z,1.6,{track:1,lock:.2,r:15,rise:1,rest:{fx:'sprout',sc:5,t:1},col:[.6,1,.5],pop:'HARVEST.',onLand:ovN('packet',L=>{L.big=FT.clk;sfx('big')}),m:{d:15,push:130}})};

SUPERS.ranger=function(f,o){f.suEnd=2.4;callout(f,'OLD STONES HUM AT NIGHT.');ovSet('trail',f,o,2.7,{n:0,big:0});
 later(.4,()=>{const X=o.x,Z=o.z;for(let i=0;i<6;i++){const a=i/6*6.2832;sDrop(f,X+Math.cos(a)*20,Z+Math.sin(a)*20,.1+i*.09,{r:9,rise:1,rest:{fx:'rock',sc:2.6,t:1.6},onLand:ovN('trail',L=>{L.n=i+1;snd(110+i*8,.4,105+i*8,'sine',.06)}),m:{d:5,push:40,eff:null,stun:.5}})}
  sDrop(f,X,Z,1,{r:17,rise:1,rest:{fx:'rock',sc:4,t:1},pop:'OLD STONES.',onLand:ovN('trail',L=>{L.big=FT.clk;snd(70,.8,55,'sine',.12)}),m:{d:22,push:60}})})};

SUPERS.thorn=function(f,o){f.suEnd=2.6;callout(f,'...OH. HELLO, SMALL ONES.');ovSet('roots',f,o,2.9,{n:0});
 for(let i=0;i<6;i++)sDrop(f,o.x,o.z,.45+i*.3,{track:1,lock:.22,r:11,rise:1,rest:{fx:'root',sc:1.3,t:.8},mc:[.6,.4,.9],pop:i===5?'GO HOME, SMALL ONE.':'',onLand:ovN('roots',L=>{L.n=i+1;snd(90-i*6,.25,50,'sawtooth',.04)}),m:{d:6.5,push:20,eff:i===5?'launch':null,stun:.42}})};

SUPERS.derek=function(f,o){const[s,c]=V(f);f.suEnd=2;callout(f,'YEP.');ovSet('speedo',f,o,2.4,{hit:0,cans:0});
 for(let i=0;i<8;i++)later(i*.06,()=>snd(60+i*14,.07,0,'sawtooth',.04));
 sRun(f,f.x-s*90,f.z-c*90,f.yaw,300,{obj:'van',sc:1.45,r:14,onHit:ovN('speedo',L=>{if(!L.hit)L.hit=FT.clk}),m:{d:20,push:170}});
 for(let i=0;i<8;i++){const l=R(-9,9);sDrop(f,f.x+s*(14+i*17)+c*l,f.z+c*(14+i*17)-s*l,.45+i*.09,{r:8,fall:{fx:'can',sc:2,t:.2},rest:{t:1.5},boom:'soft',onLand:ovN('speedo',L=>{L.cans++}),m:{d:3,eff:null,stun:.3,push:10}})}};

SUPERS.june=function(f,o){const[s,c]=V(f);f.suEnd=2.2;ovSet('fair',f,o,2.9,{n:0,rib:0});
 later(.05,ovN('fair',L=>{L.n=1}));for(let i=0;i<3;i++)sDrop(f,o.x,o.z,.25+i*.18,{track:1,ox:R(-5,5),oz:R(-5,5),lock:.1,r:11,fall:{fx:'water',sc:2,t:.2},boom:'soft',col:[.5,.8,1],m:{d:3,eff:'stag',stun:i===2?1.1:.5,push:0}});
 later(.7,()=>{const L=FT.ov;if(L&&L.k==='fair')L.n=2;glowFx(o.x,6,o.z,40,'#ff9030',.4);spark(o.x,8,o.z,0,1,16,'#ffb040',1.2);snd(220,.3,160,'sawtooth',.04)});
 later(.85,()=>{const L=FT.ov;if(L&&L.k==='fair')L.n=3;sRun(f,f.x-s*80,f.z-c*80,f.yaw,230,{obj:'zuke',sc:3,r:17,roll:1,onHit:ovN('fair',L=>{L.rib=FT.clk;sfx('big')}),m:{d:26,push:160}})})};

SUPERS.cache=function(f,o){f.suEnd=2.3;FT.fx.push({k:'o',fx:'button',sc:1,x:f.x+Math.sin(f.yaw)*7,z:f.z+Math.cos(f.yaw)*7,y:3,t:1.6,t0:1.6});callout(f,'DO NOT PRESS.');ovSet('confirm',f,o,2.2,{cl:0});
 later(.45,ovN('confirm',L=>{L.cl=FT.clk;snd(1400,.03,0,'square',.05)}));[.62,.83,1.04].forEach((t,i)=>later(t,()=>snd(880,.08,0,'square',.05)));
 sDrop(f,f.x,f.z,1.25,{r:62,mc:[1,.2,.2],boom:'nuke',pop:'I PRESSED IT.',m:{d:34,push:190,chip:.35}})};

/* the cards for the six above */
const drawOv5=drawOv;drawOv=function(){drawOv5();const L=FT.ov;if(!L||FT.phase==='replay')return;const e=FT.clk-L.t0;if(e>L.T)return;const fin=Math.min(1,e*4,(L.T-e)*3),cx=VW/2;
 if(L.k==='packet'){const w=Math.min(200,VW*.4),x=12,y=46,h=128;hx.globalAlpha=fin;r('#f4ecd4',x,y,w,h);r('#9070d0',x,y,w,30);text("ERIN'S GARDEN",x+w/2,y+3,2,'#ffffff',null,'center');text('SPROUTS  ·  HEIRLOOM',x+w/2,y+19,1,'#e8dcff',null,'center');
  for(let i=0;i<3;i++){const g=Math.min(1,L.n/11);r('#5a3a26',x+16+i*(w-32)/2-6,y+70,12,4);r('#58a048',x+16+i*(w-32)/2-1,y+70-22*g,2,22*g);if(g>.3){r('#78c858',x+16+i*(w-32)/2-6,y+66-22*g,6,4);r('#78c858',x+16+i*(w-32)/2+1,y+63-22*g,6,4)}}
  text('PLANT: NOW.',x+8,y+80,1,'#5a4a38',null);text('WATER: NICE AND STEADY.',x+8,y+92,1,'#5a4a38',null);text('SPROUTED: '+Math.min(11,L.n)+' / 11',x+8,y+104,1,'#3a7a30',null);
  if(L.big){const u=Math.min(1,(FT.clk-L.big)*6);hx.save();hx.translate(x+w-44,y+h-14);hx.rotate(-.18);hx.scale(2-u,2-u);hx.globalAlpha=fin*u;hx.strokeStyle='#c83030';hx.lineWidth=2;hx.strokeRect(-36,-9,72,17);text('HARVEST',0,-6,1,'#c83030',null,'center');hx.restore()}
  hx.globalAlpha=1;return}
 if(L.k==='trail'){hx.globalAlpha=fin*.32;r('#0a1430',0,0,VW,VH);const w=Math.min(190,VW*.38),x=12,y=46,h=140;hx.globalAlpha=fin;r('#e8dcb8',x,y,w,h);r('#506838',x,y,w,16);text('TRAIL MAP  ·  HEARTHSIDE',x+5,y+4,1,'#ffffff',null);
  hx.strokeStyle='#8a6a48';hx.lineWidth=2;hx.setLineDash([4,4]);hx.beginPath();hx.moveTo(x+10,y+h-12);hx.bezierCurveTo(x+w*.2,y+40,x+w*.7,y+h-10,x+w/2,y+74);hx.stroke();hx.setLineDash([]);
  const mx=x+w/2,my=y+74;for(let i=0;i<6;i++){const a=i/6*6.2832,on=i<L.n;hx.fillStyle=on?'#6a6a70':'#c8bc98';hx.beginPath();hx.arc(mx+Math.cos(a)*26,my+Math.sin(a)*22,on?5:3,0,6.2832);hx.fill();if(on){hx.globalAlpha=fin*(.4+.3*Math.sin(FT.clk*9+i));hx.fillStyle='#9ad8ff';hx.beginPath();hx.arc(mx+Math.cos(a)*26,my+Math.sin(a)*22,8,0,6.2832);hx.fill();hx.globalAlpha=fin}}
  text('X',mx,my-6,2,'#c83030',null,'center');text('YOU ARE HERE',mx,my+10,1,'#c83030',null,'center');
  text(L.big?'OLD STONES.':'ROADS ARE QUIET.',x+w/2,y+h-26,1,'#3a3020',null,'center');if(L.big&&FT.clk-L.big>.3){hx.globalAlpha=fin;text('STAY ON THE PATH.',x+w/2,y+h+6,2,'#e8f0ff',null,'center')}hx.globalAlpha=1;return}
 if(L.k==='roots'){const g=Math.min(1,(L.n+Math.min(1,e*2))/7);hx.globalAlpha=fin;hx.lineCap='round';
  for(let i=0;i<10;i++){const side=i%4,t0=i*.37,x0=side===0?0:side===1?VW:(i*97)%VW,y0=side<2?(i*53)%VH:side===2?0:VH,ax=(cx-x0),ay=(VH/2-y0),len=g*(.38+(i%3)*.06);
   hx.strokeStyle=i%2?'#4a3424':'#6a4a30';hx.lineWidth=(16-i%3*3)*Math.min(1,VH/400);hx.beginPath();hx.moveTo(x0,y0);for(let k=1;k<=12;k++){const u=k/12*len,w=Math.sin(u*14+t0)*30*u;hx.lineTo(x0+ax*u-ay/VH*w,y0+ay*u+ax/VW*w)}hx.stroke()}
  hx.globalAlpha=fin*.25*g;r('#1c0c28',0,0,VW,VH);hx.globalAlpha=fin;if(L.n>=2)ctext('THE ROOTS REMEMBER.',22,3,'#d8b8ff','#1c0c28');hx.globalAlpha=1;return}
 if(L.k==='speedo'){const R0=Math.min(54,VH*.12),x=VW-R0-18,y=VH*.52,v=L.hit?11:Math.min(10.4,e*9),a=-3.6+v/11*4.0;hx.globalAlpha=fin;
  hx.fillStyle='#14161c';hx.beginPath();hx.arc(x,y,R0+6,0,6.2832);hx.fill();hx.fillStyle='#262a34';hx.beginPath();hx.arc(x,y,R0,0,6.2832);hx.fill();
  for(let i=0;i<=11;i++){const b=-3.6+i/11*4,red=i>=10;hx.strokeStyle=red?'#ff4040':'#e8e8f0';hx.lineWidth=red?3:2;hx.beginPath();hx.moveTo(x+Math.cos(b)*(R0-4),y+Math.sin(b)*(R0-4));hx.lineTo(x+Math.cos(b)*(R0-12),y+Math.sin(b)*(R0-12));hx.stroke();
   if(i%2===1||i===11||i===0)text(String(i),x+Math.cos(b)*(R0-22),y+Math.sin(b)*(R0-22)-5,1,red?'#ff6060':'#c8c8d0',null,'center')}
  const sh=L.hit?Math.sin(FT.clk*60)*.04:0;hx.strokeStyle='#ff8020';hx.lineWidth=3;hx.beginPath();hx.moveTo(x,y);hx.lineTo(x+Math.cos(a+sh)*(R0-8),y+Math.sin(a+sh)*(R0-8));hx.stroke();r('#e88020',x-4,y-4,8,8);
  text('VAN',x,y+R0*.35,1,'#e88020',null,'center');if(L.hit){text('TOP SPEED: ELEVEN.',x,y+R0+10,2,'#ffd94d',null,'center')}if(L.cans)text('FELL OUT THE BACK: '+L.cans,x,y-R0-20,1,'#c8c8d0',null,'center');hx.globalAlpha=1;return}
 if(L.k==='fair'){const w=Math.min(210,VW*.42),x=12,y=46,h=116,W=['GROWS IT.','COOKS IT.','ENDS IT.'];hx.globalAlpha=fin;r('#fffaf0',x,y,w,h);r('#e86a5a',x,y,w,18);text('COUNTY FAIR  ·  PRODUCE',x+w/2,y+4,1,'#ffffff',null,'center');
  text('CLASS 4: LARGEST ZUCCHINI',x+8,y+24,1,'#7a5a48',null);r('#e8d8c8',x+8,y+36,w-16,1);W.forEach((s,i)=>{if(i<L.n)text(s,x+12,y+42+i*16,2,i===2?'#c83020':'#4a3a30',null)});
  text('ENTRANT: JUNE',x+8,y+h-14,1,'#7a5a48',null);
  if(L.rib){const u=Math.min(1,(FT.clk-L.rib)*5),rx=x+w-34,ry=y+52-(1-u)*40;hx.globalAlpha=fin*u;r('#2848c8',rx-6,ry+10,5,26);r('#2848c8',rx+2,ry+10,5,26);hx.fillStyle='#3058e0';hx.beginPath();hx.arc(rx,ry+8,15,0,6.2832);hx.fill();hx.fillStyle='#f8d030';hx.beginPath();hx.arc(rx,ry+8,10,0,6.2832);hx.fill();text('1ST',rx,ry+3,1,'#2848c8',null,'center')}
  hx.globalAlpha=1;return}
 if(L.k==='confirm'){const w=Math.min(260,VW*.5),h=86,x=cx-w/2,y=56;hx.globalAlpha=fin;r('rgba(0,0,0,.5)',x+4,y+4,w,h);r('#e8eaf0',x,y,w,h);r('#7048b8',x,y,w,16);text('CLANKAWATCH  ·  CONFIRM',x+5,y+4,1,'#ffffff',null);
  text('LIL CACHE WANTS TO:',x+w/2,y+22,1,'#3a3a48',null,'center');text('PRESS THE BIG RED BUTTON',x+w/2,y+34,2,'#c82020',null,'center');
  const bw=w*.36,b1=x+w*.1,b2=x+w*.54,by=y+h-24,pr=L.cl&&FT.clk-L.cl<.15;r(pr?'#1c8a60':'#58d8b0',b1,by,bw,16);text('YES',b1+bw/2,by+4,1,'#10241c',null,'center');r('#58d8b0',b2,by,bw,16);text('ALSO YES',b2+bw/2,by+4,1,'#10241c',null,'center');
  const k=Math.min(1,e/.45),px=lerp(x+w*.9,b1+bw*.5,k),py=lerp(y+h+30,by+8,k);hx.fillStyle='#ffffff';hx.strokeStyle='#000';hx.lineWidth=1;hx.beginPath();hx.moveTo(px,py);hx.lineTo(px,py+14);hx.lineTo(px+4,py+10);hx.lineTo(px+9,py+10);hx.closePath();hx.fill();hx.stroke();
  if(L.cl){const t=FT.clk-L.cl,n=3-Math.floor((t-.17)/.21);if(t>.17&&n>=1){hx.globalAlpha=fin;ctext(String(n),y+h+16,4,'#ff3030','#000')}else if(t>.8)ctext('I PRESSED IT.',y+h+16,3,'#ffd94d','#000')}
  hx.globalAlpha=1;return}};
