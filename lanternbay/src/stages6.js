/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — THE CHOPPING BLOCK (all new for this game)
   Pay-Per-Limb's arena: a butcher's block the size of a house, under studio
   lights. A cleaver stuck in the back end, saws spinning on the corner
   posts, meat hooks overhead, a commentary desk, a crowd behind the rails.
   Walled all round so it ends by knockout; the buckets under the ends are for the limbs.
   It is in the stage picker for every mode, but Party, Game Night and the
   menu backdrop never deal it at random.
   ===================================================================== */
'use strict';
{const S={id:'chop',t:'BLOCK',n:'THE CHOPPING BLOCK',side:'MB',sub:'Pay-Per-Limb, live. A butcher block the size of a house. Walled in. Nobody leaves whole.',hx:72,hz:40,edge:[1,1,1,1],out:'RING OUT',ppl:1};S.ix=STG.length;STG.push(S);STX.chop=S}
Object.assign(SLOOK,{chop:{tex:'wood',fc:[1,.8,.66],skirt:'#7a4a2a',gnd:'#12060a',gy:70,wall:['#3a1a14','#c83020',7,2],L:[[.3,.9,.35],[1,.9,.84],[.42,.3,.34]],fog:['#1c060c',300,1000]}});
Object.assign(DECO,{
 chop(b,s,gy,far){
  /* the block itself: end grain down the sides, a dark stain round the top */
  b.box(0,-gy/2-.5,0,s.hx*2+8,gy-1,s.hz*2+8,'#9a6038','#c08050');for(let i=0;i<9;i++)b.box(0,-4-i*7.4,s.hz+4.1,s.hx*2+8,.6,.3,'#6a3a20');
  for(const sx of[-1,1])b.box(sx*(s.hx+4.1),-gy/2,0,.3,gy-2,s.hz*2+8,'#7a4428','#a06a40');
  /* the cleaver stuck in the back end, handle up */
  b.xf(-s.hx*.25,26,-s.hz-10,0,0,.1).box(0,0,0,74,40,2.2,'#c8ccd6','#f0f2f8').box(0,-19,0,74,2,2.4,'#e8eaf0').box(46,10,0,22,6,5,'#3a2014','#5a3420').rst();
  /* the bucket under each end */
  for(const sx of[-1,1]){b.cyl(sx*(s.hx+46),-gy-30,0,34,28,40,14,'#c02018','#e04030');b.cyl(sx*(s.hx+46),-gy-9.5,0,30,30,1,14,'#5a0808')}
  /* corner posts for the saws, rails and bleachers front and back */
  for(const sx of[-1,1])for(const sz of[-1,1])b.box(sx*(s.hx+2),9,sz*(s.hz+3),2.4,18,2.4,'#282830','#484850');
  for(const sz of[-1,1])for(let r=0;r<4;r++)b.box(0,4+r*7,sz*(s.hz+16+r*9),s.hx*2+20,2,8,'#2a1418','#4a2428');
  /* the commentary desk, stage right */
  b.box(s.hx+22,8,s.hz+8,20,9,10,'#181818','#c83020');b.box(s.hx+22,12.8,s.hz+8,22,.8,11,'#e8e8e8');
  /* studio rig: trusses and meat hooks */
  for(const sz of[-1,1])b.box(0,96,sz*(s.hz+6),s.hx*2+60,3,3,'#3a3a44','#5a5a66');for(const sx of[-1,0,1])b.box(sx*(s.hx+12),96,0,3,3,s.hz*2+20,'#3a3a44','#5a5a66');
  for(let i=0;i<8;i++){const x=-s.hx+10+i*(s.hx*2-20)/7,z=(i%2?1:-1)*(s.hz-6);b.cyl(x,82,z,.4,.4,28,4,'#8a8a90');b.xf(x,67,z,0,0,0).box(0,0,0,.6,4,.6,'#c8c8d0').box(1,-2.2,0,2.6,.6,.6,'#c8c8d0').rst()}
  b.box(0,140,0,800,6,800,'#0c0408','#140810');
  far(16,200,320,(x,z,r)=>b.box(x,-gy+20,z,10+r()*10,60+r()*60,10+r()*10,'#200810','#401018'))}});
Object.assign(LIFE,{
 chop(H){const{s,gy,t}=H;if(typeof sawObj==='function')sawObj();
  /* saws on the corner posts */
  for(const sx of[-1,1])for(const sz of[-1,1]){mPush();mT(sx*(s.hx+2),16,sz*(s.hz+3));mRY(sx*sz*.6);mT(0,5,0);mRZ(t*(9+sx));mT(0,-5,0);mS(1.2);draw(OBJ.saw);mPop();H.sp(sx*(s.hx+2),22,sz*(s.hz+3),8,[1,.9,.7],.25+.15*Math.sin(t*30+sx),true)}
  /* sweeping spotlights, neon, the PAY-PER-LIMB board */
  for(let i=0;i<4;i++){const a=t*.7+i*1.57,x=Math.cos(a)*s.hx*.7,z=Math.sin(a*1.3)*s.hz*.6;H.sp(x,1.2,z,26,[1,.95,.85],.16,true);H.sp(x,94,z,10,[1,1,.9],.8,true)}
  const fl=Math.sin(t*23)>-.85?1:.3;H.sign(['PAY-PER-LIMB','LIVE'],'#200810','#ff4030',0,58,-s.hz-30,70,16,0,0,512,128);H.sp(0,58,-s.hz-29,60,[1,.25,.2],.2*fl,true);
  H.sign(['LIMBS NOT INCLUDED'],'#c83020','#ffffff',-s.hx-30,34,0,40,8,1.5708,0,256,48);H.sign(['NO REFUNDS ON PARTS'],'#c83020','#ffffff',s.hx+30,34,0,40,8,-1.5708,0,256,48);
  H.sign(['STALE & UNFIT LIVE'],'#4868d8','#ffffff',s.hx+22,17,s.hz+3,20,3,3.1416,0,256,48);
  /* the desk: Kyron calls it, Bobby Ratchet reads the bill; the crowd */
  H.who('kyron',s.hx+17,9,s.hz+15,3.1416,'idle');H.who('ratchet',s.hx+27,9,s.hz+15,3.1416,'idle');
  H.who('mort',-s.hx-10,0,s.hz+18,2.6,'idle');H.who('marcus',-24,11,s.hz+25,3.1416,'idle');H.who('brick',14,11,s.hz+25,3.1416,'idle');H.who('saphhy',36,18,s.hz+34,3.1416,'idle');
  H.who('louie',-40,11,-s.hz-25,0,'idle');H.who('trish',8,18,-s.hz-34,0,'idle');H.who('derek',40,11,-s.hz-25,0,'idle')}});
Object.assign(SHZ,{chop:['SAWS ON THE BLOCK',()=>sawPass(2)]});
