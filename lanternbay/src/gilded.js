/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — Kael's Gilding
   Kael's super plays the Gilding the way Sootborn shows his memories in a
   fight: drawn pages, a caption, a line. Then he stands up gold, the gold
   falls away to the Accredited coat, and he counts ELEVEN. He stays gilded
   for the rest of the match, at the valve tech's power, with his gilded
   move set, and he narrates the fight. His next super is ELEVEN again.

   From Sootborn: the Table (a sealed pump room under Tier Six, three lamps
   off one arm, gold wire, a drip, nine chalk strokes), Ilse Marrin's "Come
   along, soot. One does not keep the table waiting.", bones / throat / eyes,
   the burns he would not let her take off his palms, the tall mirror, "a
   face my own mother would walk past", ELEVEN, and every narration line not
   marked * below. Lines marked * are new for this game.
   ===================================================================== */
'use strict';
const GN={
 idle:['MY NAME IS KAEL BRENNICK. UP HERE THEY KNOW ME BY ANOTHER.','MARA USED TO SAY: AIM IT UP, NOT SIDEWAYS. I AM AIMING, MARA.',
  'EVERY NIGHT I WASH THE ACCREDITED OFF MY HANDS AND CHECK THAT THE SOOT IS STILL THERE.','I DID NOT COME UP HERE TO BE KIND.',
  'YOUR DOORS STOOD OPEN ELEVEN SECONDS. THE WHOLE TIER WATCHED HER WALK. I COUNTED. I HAVE NEVER STOPPED.',
  'A NAME TRAVELS FAST UP HERE.','THEY TAUGHT ME TO KNEEL QUIETLY. I UNLEARNED IT.'],
 half:['HE IS AFRAID NOW. NOBODY EVER TAUGHT THEM WHAT TO DO WITH THAT.','I COULD KILL HIM. THAT IS NOT WHAT I CAME UP HERE FOR.'],
 full:'I DO NOT SPEND IT UP HERE. I BROUGHT IT UP THE LIFT WITH ME, AND I BANK IT.',
 eleven:['ONE FOR EVERY SECOND.','ELEVEN. FOR THE DOORS. FOR THE WASHER ON HER FINGER.'],
 edge:'ON THE EDGE. I WORKED A VALVE OVER A NINE FLOOR DROP FOR ELEVEN YEARS.*',
 edric:'EDRIC SORREL. THE NAME THEY GAVE ME. HE WEARS IT LIKE IT WAS ALWAYS HIS.*',
 lose:'NOT YET. NOT TODAY.'};
const nClean=s=>s.replace(/\*$/,'');
function narr(txt,force){if(!txt)return;const N=FT.narr;if(!force&&N&&time-N.at<N.T*.7)return;FT.narr={txt:nClean(txt),at:time,T:2+txt.length*.05}}
const isG=f=>f&&f.ch.id==='kaelg';
/* a gilded hit lands, or gilded Kael takes one */
function narrHit(att,vic,m,dmg){if(isG(att)&&m&&m.gild){spark(vic.x,14*vic.sc,vic.z,vic.x-att.x,vic.z-att.z,5,'#ffd24a',.8);
  if(m.nl&&FT.clk>(att.narT||0)&&(!att.nar[m.nm]||Math.random()<.2)){att.nar[m.nm]=1;att.narT=FT.clk+3.5;narr(m.nl)}}
 if(isG(att)&&!att.nar.half&&vic.hp>0&&vic.hp<vic.max*.5){att.nar.half=1;att.narT=FT.clk+4;narr(pick(GN.half),true)}
 if(isG(vic)&&dmg>=12&&FT.clk>(vic.narT||0)){vic.narT=FT.clk+5;narr(pick(vic.ch.hurt))}}
function narrEdge(f){const k=FT.f[1-f.ix];if(isG(k)&&FT.clk>(k.narT||0)&&!k.nar.edge){k.nar.edge=1;k.narT=FT.clk+4;narr(GN.edge)}}
function narrTick(){if(FT.phase!=='fight')return;for(const f of FT.f){if(!isG(f))continue;const o=FT.f[1-f.ix];
 if(f.meter>=100&&!f.nar.full){f.nar.full=1;f.narT=FT.clk+4;narr(GN.full)}
 if(FT.clk>(f.narI||0)){const first=!f.narI;f.narI=FT.clk+R(9,13);if(!first&&FT.clk>(f.narT||0)){f.narT=FT.clk+3;narr(o.ch.id==='edric'&&!f.nar.ed?(f.nar.ed=1,GN.edric):pick(GN.idle))}}}}
/* ELEVEN: the count, gilded or not */
function eleven(f,o,t0,gold){const N=['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN'];
 later(t0,()=>{const a=dirTo(f,o),x=o.x-Math.sin(a)*15,z=o.z-Math.cos(a)*15;if(inFloor(FT.stage,x,z,5)){f.x=x;f.z=z}glowFx(f.x,12,f.z,30,gold?'#ffd24a':'#ff5a4a',.3)});
 for(let i=0;i<11;i++)sHit(f,o,t0+.15+i*.15,i*2.2,{pop:N[i],r:16,m:i<10?{d:2.9,stun:.3,push:8}:{d:9,push:170,eff:'launch'}});
 if(gold)later(t0+.15+10*.15,()=>{for(let i=0;i<3;i++)ringFx(o.x,10,o.z,20+i*16,'#ffd24a',.4+i*.12);spark(o.x,14,o.z,0,0,22,'#ffd24a',1.3)})}
/* he stands up gold, and the gold falls away to the coat */
function gildNow(f,o){FT.trial=null;f.ch=CHX.kaelg;f.sc=FM.kaelg.s;f.gilded=1;f.nar={};f.narI=0;f.goldA=time;f.cd=[0,0];ANIM.delete(f.id);
 FT.freeze=1.1;FT.frz=f;f.suEnd=f.t+1.1+2.6;sfx('sup');FT.shake=6;
 for(let i=0;i<4;i++)ringFx(f.x,8+i*6,f.z,24+i*14,'#ffd24a',.5+i*.15);glowFx(f.x,16,f.z,70,'#fff2c0',.5);spark(f.x,16,f.z,0,0,30,'#ffd24a',1.4);
 narr('A FACE MY OWN MOTHER WOULD WALK PAST.',true);eleven(f,o,.15,true);later(.4,()=>narr(GN.eleven[0],true))}
/* training: put him in or out of the gold without the scene */
function gildSet(f,on){f.ch=on?CHX.kaelg:CHX.kael;f.sc=FM[f.ch.id].s;f.gilded=on?1:0;f.nar={};f.narI=0;f.cd=[0,0];ANIM.delete(f.id);FT.trial=null;FT.narr=null;if(on){f.goldA=time;ringFx(f.x,10,f.z,30,'#ffd24a',.5)}}
SUPERS.kael=function(f,o){f.suEnd=99;callout(f,'THE GILDING',true);FT.cine={k:'gild',t:0,T:6,f,o,done(){gildNow(f,o)}}};
SUPERS.kaelg=function(f,o){f.suEnd=2.6;callout(f,'ELEVEN. FOR THE DOORS.',true);f.goldA=time-.55;narr(pick(GN.eleven),true);eleven(f,o,.2,true)};

/* ---------- the Gilding, drawn ---------- */
function circ(x,y,rr,c){hx.fillStyle=c;hx.beginPath();hx.arc(x,y,rr,0,6.2832);hx.fill()}
function gCap(s,y,sz,bg,fg){const w=Math.min(VW-30,tw(s,sz)+24);r('#120a06',VW/2-w/2-2,y-2,w+4,FSZ[sz]+12);r(bg||'#efe6c8',VW/2-w/2,y,w,FSZ[sz]+8);let z=sz;while(z>1&&tw(s,z)>w-12)z--;text(s,VW/2,y+4+(FSZ[sz]-FSZ[z])/2,z,fg||'#1a1208',null,'center')}
function gFigure(x,y,s,gf,soot){/* lying on the table, feet left; gf: how far the gold has crept, feet to head */
 const sk='#d8b090',cl=soot?'#3a3440':'#c8c0b0',G='#e8c25a';const P=[[x-40*s,y-5*s,30*s,8*s,cl],[x-10*s,y-7*s,34*s,11*s,cl],[x-14*s,y-6*s,8*s,9*s,sk]];
 for(const p of P)r(p[4],p[0],p[1],p[2],p[3]);circ(x+31*s,y-2*s,7*s,sk);r(soot?'#2a2420':'#2a2420',x+33*s,y-9*s,7*s,8*s);
 if(gf>0){const gw=(80*s)*gf;hx.save();hx.beginPath();hx.rect(x-42*s,y-14*s,gw,26*s);hx.clip();for(const p of P)r(G,p[0],p[1],p[2],p[3]);circ(x+31*s,y-2*s,7*s,G);r('#e9cf7a',x+33*s,y-9*s,7*s,8*s);hx.restore();
  r('rgba(255,240,180,.8)',x-42*s+gw-1,y-12*s,2,22*s)}}
function gRoom(px,py,pw,ph,t){r('#0a1416',px,py,pw,ph);hx.fillStyle='#132428';for(let i=0;i<pw;i+=18)hx.fillRect(px+i,py,1,ph*.62);for(let j=0;j<ph*.62;j+=14)hx.fillRect(px,py+j,pw,1);
 hx.fillStyle='rgba(220,220,200,.55)';for(let i=0;i<9;i++)hx.fillRect(px+pw-70+i*6,py+16,2,16);
 r('#2a3a3e',px+pw*.5-1,py,2,24);r('#2a3a3e',px+pw*.28,py+24,pw*.44,2);
 for(let i=0;i<3;i++){const lx=px+pw*(.3+i*.2);r('#3a4a4e',lx-1,py+24,2,10);circ(lx,py+36,4,'#ffe8a0');hx.fillStyle='rgba(255,230,150,'+(.12+.04*Math.sin(t*9+i))+')';hx.beginPath();hx.moveTo(lx-4,py+38);hx.lineTo(lx+4,py+38);hx.lineTo(lx+26,py+ph*.66);hx.lineTo(lx-26,py+ph*.66);hx.fill()}}
function gTable(px,py,pw,ph){r('#4a4a52',px+pw*.2,py+ph*.66,pw*.6,7);r('#6a6a72',px+pw*.2,py+ph*.66,pw*.6,2);r('#2a2a32',px+pw*.24,py+ph*.66+7,5,ph*.3);r('#2a2a32',px+pw*.76-5,py+ph*.66+7,5,ph*.3)}
function gMask(x,y,t){r('#1a1a22',x-9,y,18,44);circ(x,y-6,8,'#e8e4d8');circ(x-3,y-7,1.6,'#ffd24a');circ(x+3,y-7,1.6,'#ffd24a');r('#1a1a22',x-9+Math.sin(t*2+x)*1,y+44,18,2)}
function gFace(x,y,s,gold){circ(x,y,22*s,'#d8b090');r(gold?'#e9cf7a':'#2a2420',x-22*s,y-26*s,44*s,14*s);for(let i=0;i<5;i++){hx.fillStyle=gold?'#e9cf7a':'#2a2420';hx.beginPath();hx.moveTo(x-20*s+i*10*s,y-20*s);hx.lineTo(x-15*s+i*10*s,y-34*s);hx.lineTo(x-10*s+i*10*s,y-20*s);hx.fill()}
 if(gold){r('#2a2420',x+4*s,y-30*s,6*s,16*s);r('#3a3440',x-22*s,y-12*s,44*s,4*s);r('#e8c25a',x-3*s,y-12*s,6*s,4*s)}
 const ec=gold?'#ffd24a':'#120a10';r(ec,x-10*s,y-4*s,5*s,6*s);r(ec,x+5*s,y-4*s,5*s,6*s);r('#3a3038',x-14*s,y+6*s,6*s,3*s);if(gold)r('#b86a5a',x+13*s,y-6*s,2*s,10*s);r('#6a2a28',x-5*s,y+10*s,10*s,2*s);
 r(gold?'#efe8d4':'#3a3440',x-26*s,y+22*s,52*s,20*s);if(gold){r('#e8c25a',x-26*s,y+22*s,52*s,3*s);circ(x,y+30*s,3*s,'#c8a45a')}}
function drawGild(C){const t=C.t,cx=VW/2,pw=Math.min(VW-40,440),ph=Math.min(170,VH-110),px=cx-pw/2,py=56,PG=[0,1.15,2.3,3.45,4.6,6],pg=PG.findIndex((s,i)=>t>=s&&t<PG[i+1]),u=(t-PG[pg])/(PG[pg+1]-PG[pg]);
 const fade=t>C.T-.4?(C.T-t)/.4:1;hx.globalAlpha=fade;r('#050302',0,0,VW,VH);r('#1a120a',px-4,py-4,pw+8,ph+8);r('#e8c25a',px-2,py-2,pw+4,ph+4);hx.save();hx.beginPath();hx.rect(px,py,pw,ph);hx.clip();
 if(pg===0){gRoom(px,py,pw,ph,t);gTable(px,py,pw,ph);gFigure(cx,py+ph*.66,1.15,0,true)}
 else if(pg===1){gRoom(px,py,pw,ph,t);gMask(px+pw*.26,py+ph*.3,t);gMask(px+pw*.74,py+ph*.3,t);gTable(px,py,pw,ph);gFigure(cx,py+ph*.66,1.15,.08,true);r('#e8c25a',cx+20,py+24,2,ph*.66-30)}
 else if(pg===2){r('#0a1416',px,py,pw,ph);gFigure(cx-10,py+ph*.62,2.2,Math.min(1,u*1.15),true);r('#e8c25a',cx+50,py,2,ph*.62-18);circ(cx+50,py+ph*.62-18+((t*60)%12),2.5,'#ffd24a');
  circ(px+40,py+40,16,'#8a6a2a');circ(px+40,py+40,12,'#e8c25a');circ(px+40,py+40,4,'#3a2a10')}
 else if(pg===3){r('#0a1416',px,py,pw,ph);for(const s of[-1,1]){const hx0=cx+s*62;r('#e8c25a',hx0-14,py+ph*.62,28,ph*.4);r('#fff2c0',hx0-14,py+ph*.62,28,2);hx.fillStyle='#d8b090';hx.beginPath();hx.ellipse(hx0,py+ph*.5,30,24,0,0,6.2832);hx.fill();
   for(let k=0;k<4;k++)r('#9a4a38',hx0-20+k*11,py+ph*.36+(k%2)*6,4,26);r('#e8c25a',hx0-30,py+ph*.62-4,60,4)}}
 else{r('#0a1416',px,py,pw,ph);const mw=Math.min(150,pw*.4),mx=cx-mw/2,my=py+10,mh=ph-20;r('#8a6a2a',mx-6,my-6,mw+12,mh+12);r('#e8c25a',mx-3,my-3,mw+6,mh+6);r('#1a2428',mx,my,mw,mh);
  const k=clamp((u-.25)*2.2,0,1);hx.save();hx.beginPath();hx.rect(mx,my,mw,mh);hx.clip();gFace(cx,my+mh*.42,mh/150,false);hx.beginPath();hx.rect(mx,my,mw*k,mh);hx.clip();gFace(cx,my+mh*.42,mh/150,true);hx.restore();if(k>0&&k<1)r('rgba(255,240,180,.9)',mx+mw*k-1,my,2,mh)}
 hx.restore();
 const pt=t-PG[pg];if(pt<.16){r('#efe6c8',px+pw*(1-pt/.16),py,pw*pt/.16,ph)}
 if(pg===0){gCap('HALF A YEAR AFTER THE FURNACE',18,2);gCap('A SEALED PUMP ROOM UNDER TIER SIX. THE TABLE.',py+ph+12,2)}
 else if(pg===1){gCap('ILSE MARRIN',18,1,'#e8c25a');gCap('"COME ALONG, SOOT. ONE DOES NOT KEEP THE TABLE WAITING."',py+ph+12,2)}
 else if(pg===2){gCap('THE GILDING',18,2,'#e8c25a');gCap('BONES. THROAT. EYES.',py+ph+12,3)}
 else if(pg===3){gCap('THE GILDING',18,2,'#e8c25a');gCap('SHE WOULD HAVE TAKEN THE BURNS OFF HIS PALMS. HE SAID NO.',py+ph+12,2)}
 else{gCap('KAEL BRENNICK',18,2,'#e8c25a');gCap('"A FACE MY OWN MOTHER WOULD WALK PAST."',py+ph+12,2)}
 if(t>.8)rtext('{a} SKIP',VW-14,VH-18,1,'#a8a0c0');hx.globalAlpha=1;
 if(!C.pg||C.pg!==pg+1){C.pg=pg+1;sfx(pg?'gi':'sup')}}
/* his narration, as a Sootborn caption */
function narrHud(){const N=FT.narr;if(!N||FT.cine)return;const e=time-N.at;if(e>N.T){FT.narr=null;return}const w=Math.min(VW-60,430),L=wrapPx(N.txt,w-58,2).slice(0,3),h=L.length*14+10,x=VW/2-w/2,y=62;
 hx.globalAlpha=Math.min(1,e*6,(N.T-e)*3);r('#120a06',x-2,y-2,w+4,h+4);r('#efe6c8',x,y,w,h);r('#e8c25a',x,y,42,h);text('KAEL',x+21,y+h/2-6,1,'#1a1208',null,'center');
 const n=Math.floor(e*70);let k=0;L.forEach((l,i)=>{const s=l.slice(0,Math.max(0,n-k));k+=l.length+1;if(s)text(s,x+50,y+5+i*14,2,'#1a1208',null)});hx.globalAlpha=1}
