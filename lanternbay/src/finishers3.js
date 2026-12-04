/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — seventh batch of restaged supers
   JUDGEMENT (Louie), THE VAN (Gary), PATE TIME (Beef),
   OLD STONES HUM AT NIGHT (Hank), HELLO, SMALL ONES (Big Merv).
   Already theirs: the super names, Louie's way of talking ("MUCH VICTORY.
   VERY GOOD BOY."), Gary's tag (DRIVES THE VAN. THAT IS HIS WHOLE PART.),
   "YEP.", "IS IT PATE TIME?", Hank's tag (OPINIONS ABOUT BOULDERS) and
   Merv's (JUST WANTS TO BE WARM). The cards, signs, gauges and the other
   words on them are ours.
   ===================================================================== */
'use strict';
SUPERS.louie=function(f,o){f.suEnd=2.2;callout(f,'WOOF.');const a=dirTo(f,o);ovSet('judge',f,o,2.4,{n:0,land:0});
 sActor(f,'louie',o.x+Math.sin(a)*70,o.z+Math.cos(a)*70,a+3.1416,1.7,{sc:5,st:'idle',tint:[1.3,1.3,1.1],eye:0});
 for(let i=0;i<4;i++)later(.25+i*.25,ovN('judge',L=>{L.n=i+1;snd(300-i*30,.12,0,'triangle',.05)}));
 sDrop(f,o.x,o.z,1.35,{track:1,lock:.2,r:19,col:[1,.95,.6],boom:'nuke',pop:'BORK!!',onLand:ovN('judge',L=>{L.land=FT.clk}),m:{d:32,push:120}})};

SUPERS.gary=function(f,o){f.suEnd=2.6;callout(f,'YEP.');ovSet('script',f,o,2.9,{n:1,st:0});const a=dirTo(f,o)+1.5708;
 const go=(t,dir,rev)=>later(t,()=>{const L=FT.ov;if(L&&L.k==='script')L.n=rev?3:2;sRun(f,o.x-Math.sin(a)*dir*150,o.z-Math.cos(a)*dir*150,a+(dir<0?3.1416:0),285,{obj:'van',sc:1.3,r:13,yaw:a,life:1.3,onHit:rev?ovN('script',L=>{L.st=FT.clk}):null,m:rev?{d:17,push:170}:{d:14,push:60,eff:null,stun:.8}});if(rev)for(let i=0;i<5;i++)later(i*.18,()=>snd(1040,.08,0,'square',.05))});
 go(0,1,0);go(1.15,-1,1)};

SUPERS.beef=function(f,o){f.suEnd=2.4;callout(f,'IS IT PATE TIME?');ovSet('pate',f,o,2.6,{n:0,big:0});
 for(let i=0;i<12;i++)sDrop(f,o.x,o.z,.4+i*.09,{track:1,ox:R(-15,15),oz:R(-15,15),lock:.15,r:8,fall:{fx:'can',sc:2.4,t:.25},rest:{t:1},boom:'soft',onLand:ovN('pate',L=>{L.n++;snd(1200+L.n*40,.03,0,'square',.03)}),m:{d:3.2,eff:null,stun:.3,push:10}});
 sDrop(f,o.x,o.z,1.65,{track:1,lock:.25,r:16,fall:{fx:'can',sc:7,t:.3},rest:{t:1},pop:'PATE TIME.',onLand:ovN('pate',L=>{L.big=FT.clk}),m:{d:10,push:50}})};

SUPERS.hank=function(f,o){f.suEnd=2.5;callout(f,'OLD STONES HUM AT NIGHT.');ovSet('signs',f,o,2.6,{n:0});
 for(let i=0;i<3;i++)later(i*.5,()=>{const L=FT.ov;if(L&&L.k==='signs')L.n=i+1;snd(80,.5,70,'sine',.08);const[s,c]=V(f),sx=f.x-s*70,sz=f.z-c*70,a=Math.atan2(o.x-sx,o.z-sz);sRun(f,sx,sz,a,235,{fxo:'rock',sc:2.6,r:11.5,life:1.6,m:{d:11,push:120,eff:i===2?'launch':'kd'}})})};

SUPERS.merv=function(f,o){f.suEnd=2.2;f.vis=0;glowFx(f.x,12,f.z,40,f.ch.col,.3);ovSet('therm',f,o,2.4,{land:0});
 sDrop(f,o.x,o.z,1.15,{track:1,lock:.3,r:27,fall:{chr:'merv',t:.4,spd:400},boom:'nuke',pop:'HELLO, SMALL ONES.',onLand:h=>{let x=h.x,z=h.z;if(!inFloor(FT.stage,x,z,5)){x=f.x;z=f.z}f.x=x;f.z=z;f.vis=1;const L=FT.ov;if(L&&L.k==='therm')L.land=FT.clk},m:{d:30,push:150}})};

const drawOv6=drawOv;drawOv=function(){drawOv6();const L=FT.ov;if(!L||FT.phase==='replay')return;const e=FT.clk-L.t0;if(e>L.T)return;const fin=Math.min(1,e*4,(L.T-e)*3),cx=VW/2;
 if(L.k==='judge'){const w=Math.min(210,VW*.42),x=12,y=46,h=118,C=['SIT','STAY','GOOD BOY','HAS PATE'];hx.globalAlpha=fin;r('#fff8ec',x,y,w,h);r('#e89040',x,y,w,18);text('BEST IN SHOW  ·  JUDGE: LOUIE',x+w/2,y+4,1,'#ffffff',null,'center');
  text('ENTRANT: '+L.o.ch.n,x+8,y+24,1,'#7a5a38',null);C.forEach((c,i)=>{const yy=y+40+i*15;text(c,x+10,yy,1,'#3a2a1c',null);if(i<L.n)text('0 / 10',x+w-10,yy,1,'#c83030',null,'right')});
  if(L.land){const u=Math.min(1,(FT.clk-L.land)*6);hx.save();hx.translate(x+w/2,y+h-14);hx.rotate(-.12);hx.scale(2-u,2-u);hx.globalAlpha=fin*u;hx.strokeStyle='#c83030';hx.lineWidth=2;hx.strokeRect(-62,-9,124,17);text('VERY JUDGED.',0,-6,1,'#c83030',null,'center');hx.restore()}
  const W=['SUCH LOOK','VERY STARE','MUCH WRONG','WOW. NO.'];hx.globalAlpha=fin;for(let i=0;i<Math.min(4,L.n);i++){const px=VW*(.6+.3*((i*.37)%1)),py=VH*(.24+.13*i)+Math.sin(FT.clk*2+i)*4;text(W[i],px,py,2,['#ff60c0','#40d0ff','#ffd94d','#80ff90'][i],'#000','center')}hx.globalAlpha=1;return}
 if(L.k==='script'){const w=Math.min(220,VW*.44),x=12,y=46,lh=14,Ls=['INT. VAN - DAY','GARY drives the van.','GARY: Yep.','GARY backs up the van.'],h=34+Ls.length*lh+18;hx.globalAlpha=fin;r('#fbfbf6',x,y,w,h);r('#d8d8d0',x,y+h-2,w,2);
  text('THE SHOW  ·  P. 47',x+w-8,y+5,1,'#8a8a80',null,'right');Ls.forEach((s,i)=>{const on=i===0||(i<=2&&L.n>=2)||(i===3&&L.n>=3);if(!on)return;const yy=y+20+i*lh;if(i===2||i===1&&L.n===2||i===3){r(i===3&&L.st?'#ffe878':'#fff2a8',x+6,yy-2,w-12,lh)}text(s,x+(i===2?40:10),yy,1,i===0?'#1a1a1a':'#2a2a2a',null)});
  if(L.st){const u=Math.min(1,(FT.clk-L.st)*6);hx.save();hx.translate(x+w/2,y+h+12);hx.rotate(-.06);hx.globalAlpha=fin*u;r('#c83030',-84,-9,168,18);text('THAT IS HIS WHOLE PART.',0,-5,1,'#ffffff',null,'center');hx.restore()}hx.globalAlpha=1;return}
 if(L.k==='pate'){const w=Math.min(190,VW*.38),x=12,y=46,h=104;hx.globalAlpha=fin;r('#c8ccd4',x,y,w,h);r('#a8acb4',x,y,w,6);r('#a8acb4',x,y+h-6,w,6);r('#d8a070',x,y+14,w,h-28);
  text("BEEF'S PATE",x+w/2,y+20,2,'#5a2a14',null,'center');text('GRAIN FREE · GOOD BOY APPROVED',x+w/2,y+40,1,'#7a4a24',null,'center');text('CANS: '+Math.min(12,L.n)+' / 12',x+w/2,y+56,1,'#3a1a08',null,'center');
  text(L.big?'IT IS PATE TIME.':'IS IT PATE TIME?',x+w/2,y+70,1,L.big?'#c83030':'#5a2a14',null,'center');hx.globalAlpha=1;return}
 if(L.k==='signs'){hx.globalAlpha=fin*.3;r('#06081a',0,0,VW,VH);hx.globalAlpha=fin;const S=['FALLING ROCKS','ROCKS STILL FALLING','TOLD YOU.'];
  for(let i=0;i<L.n;i++){const sz=Math.min(30,VW*.04),x=VW/2+(i-1)*sz*3.2,y=64+sz,u=Math.min(1,(e-i*.5)*5);hx.save();hx.translate(x,y);hx.rotate(Math.PI/4);hx.scale(u,u);r('#000',-sz-3,-sz-3,sz*2+6,sz*2+6);r('#f8d030',-sz,-sz,sz*2,sz*2);hx.restore();
   hx.globalAlpha=fin*u;const wds=S[i].split(' ');wds.forEach((wd,j)=>text(wd,x,y-wds.length*5+j*10,1,'#000',null,'center'));hx.globalAlpha=fin}hx.globalAlpha=1;return}
 if(L.k==='therm'){const x=VW-44,y=104,h=Math.min(150,VH*.32),k=L.land?1:Math.min(.92,e/1.15),bulb=13;hx.globalAlpha=fin;r('#f4f4f4',x-7,y,14,h);hx.fillStyle='#f4f4f4';hx.beginPath();hx.arc(x,y+h+bulb-4,bulb+3,0,6.2832);hx.fill();
  const col=k>.7?'#ff3020':k>.4?'#ff9020':'#40a0ff';r(col,x-4,y+h*(1-k),8,h*k);hx.fillStyle=col;hx.beginPath();hx.arc(x,y+h+bulb-4,bulb,0,6.2832);hx.fill();for(let i=0;i<=6;i++)r('#888',x+7,y+i*h/6,5,1.5);
  text(L.land?'WARM NOW.':'WARMER...',x,y-16,1,col,'#000','center');if(L.land)text('JUST WANTED TO BE WARM.',x-10,y+h+bulb*2+6,1,'#ffffff','#000','right');hx.globalAlpha=1;return}};
