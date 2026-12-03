/* =====================================================================
   GUTTERCROWN - the pit, the nine gates, the debt and the brass crown.

   What is Guttercrown's (as its other games quote it): the Deep Guild
   lends you a door and a debt and writes both in the Blood Ledger; the
   pit has nine gates; the crown at the top is brass ("it is brass");
   Marc takes bets ("I have ten on you"); the crowd's chants; and under
   the pit the Oracle of Time drags the dead back across the clock, and
   three times by the same hand is a contract. Marc's, the bookie's and
   the Oracle's lines below are theirs, word for word.

   What is ours: the numbers (coin, prizes, charges, the carried health),
   the layout of the arena, and Vexa's look, moves and lines (data.js).
   ===================================================================== */
const GCL={
 gate:['the Guild always collects','Marc has ten on you','bleed for coin','the sand remembers'],
 chant:['LOAF','BLEED FOR COIN','TEN ON THE NPC','FINISH IT','THE SAND REMEMBERS','OHHHH'],
 open:['Nine gates. Fight in the sand, beat the clock, and I pay out. The Guild always collects. I am not the Guild. I just collect near it.'],
 idle:['That crown on the pedestal? It is brass. I only want it for the tenth of the gate.','Ten on the dog. If the dog ever fights, I mean. Twenty on the dog.','The robot counts cards. It says it is only "tracking state".',
  'The man in the gold plate came by. Kael. He counted my coins back to me. Out loud. Every one.','Pick a winner, bro. Or do not, and be poor. Up to you.','Real ones bet big. I am just saying what real ones do, bro.','A plumber came through here earlier. Bet the rent on a coin flip. Finally, a peer.'],
 broke:['You have no coin, bro. I respect the confidence. Come back with coin.'],
 self:['You want to bet on YOURSELF? Bro. That is either heart or brain damage. I will take it.','Locked in. No refunds, bro. I checked, there is a rule.'],
 win:['Ha! I had money on that.','Ten on you. Twenty on you.','The Guild always collects. So do I.'],
 lose:['The bout is over. Marc pockets the bet. He is not even sorry.','Lost. The sand remembers. So does Marc.','Ooh. Bro. That is rough. Run it back?','Bro. It was RIGHT there. I basically showed you.','Bro. {T} died in like a minute. I timed it.'],
 time:['Out of time. The crowd chants LOAF at you. It is not a compliment.'],
 tie:['Tie goes to the house. House rules, bro. I am the house.'],
 crown:['You took gate nine. The crown is brass and it is yours. I still have ten on you, out of habit.'],
 rev:['On your feet, meat. No charge. That is a lie. There is always a charge, and I always collect.','Up, {T}, you useless streak of piss.','{T}, you die like you are being paid for it.','You are wearing thin, {T}. Like a rag. I can see daylight through you.','Still alive. How tedious.'],
 deal:['Dying is a signature. Yours is on file. In triplicate.','The offer stands. So do I. You, notably, do not.']};
const GCN=9,GC_ANG=k=>3.14159+(k-4)*.3;
function gcOpp(me){const pool=CH.filter(c=>c!==me&&c.id!=='kael'&&c.id!=='oracle'&&c.id!=='marcus').sort(()=>Math.random()-.5).slice(0,7).map(c=>c.id);
 /* gate eight is Kael, who came up through this pit in his gilded plate. Gate nine is the Pale Queen. */
 pool.push(me.id==='kael'?'marcus':'kael');pool.push('vexa');return pool}
function gcStart(){const me=G.p[0].ch;G.p[1].dev=null;G.gc={gate:1,list:gcOpp(me),coin:100,debt:900,hp:1,deaths:0,here:0,bet:0,sel:0,lvl:1,done:null,res:null,say:['MARC',GCL.open[0]]};gcGate(true)}
function gcBets(){const C=G.gc,L=[[0,'NO BET']];if(C.coin>=10)L.push([10,'TEN']);const h=Math.floor(C.coin/2);if(h>10)L.push([h,'HALF']);if(C.coin>10)L.push([C.coin,'ALL OF IT']);return L}
function gcGate(first){const C=G.gc,g=C.gate;G.p[1].ch=CHX[C.list[g-1]];G.stage='pit';C.sel=0;C.bet=0;C.lvl=clamp(g>=9?SET.cpu+1:SET.cpu-1+((g/3)|0),1,5);
 if(!first)C.say=['MARC',C.coin<10?GCL.broke[0]:pick(GCL.idle)];G.scr='gcgate';G.t=0;G.pause=null;FT.on=false;buildStage('pit');ANIM.delete('V0');ANIM.delete('V1');music('MB')}
/* called at the end of roundReset: what you had left comes through the gate with you */
function gcReset(){const C=G.gc,[a,b]=FT.f,g=C.gate;a.hp=a.red=Math.max(1,Math.round(a.max*C.hp));if(b.ch.id!=='vexa'){b.max=Math.round(b.ch.hp*(.78+.045*g));b.hp=b.red=b.max}
 FT.ann.sub=pick(GCL.gate);FT.ann.txt='GATE '+g+' OF '+GCN}
function gcEnd(w){const C=G.gc,g=C.gate,me=G.p[0].ch.n,R={w,g,bet:C.bet};C.res=R;
 if(w===0){R.prize=40*g;R.pay=C.bet*2;C.coin+=R.prize+R.pay;C.hp=Math.min(1,FT.f[0].hp/FT.f[0].max+.2);C.here=0;C.gate++;C.say=['MARC',pick(GCL.win)];if(C.gate>GCN){C.done='crown';SET.gcCrowns=(SET.gcCrowns||0)+1;SET.gcBest=Math.max(SET.gcBest===undefined?-1e9:SET.gcBest,C.coin-C.debt);saveSet();C.say=['MARC',GCL.crown[0]]}}
 else if(w===1){C.deaths++;C.here++;R.fee=30*g;C.debt+=R.fee;C.hp=1;R.time=FT.timer<=0&&!!FT.cfg.timer;
  if(C.here>=3){C.done='contract';C.say=['THE ORACLE',pick(GCL.deal)]}else C.say=Math.random()<.35?['MARC',(R.time?GCL.time[0]:pick(GCL.lose)).replace('{T}',me)]:['THE ORACLE',pick(GCL.rev).replace('{T}',me)]}
 else C.say=['MARC',GCL.tie[0]];
 C.bet=0;G.scr='gcres';G.t=0}
function gcUpdate(any,dt){const S=G.scr,C=G.gc,a=G.p[0],b=G.p[1];
 if(S==='gcgate'){if(!b.dev){for(const id in DEV){const d=DEV[id];if(d!==a.dev&&d.live&&(d.pr.a||d.pr.start)){b.dev=d;if(d===DEV.kb2)kb2On=true;sfx('ok');d.pr.a=false;return}}}else if(mIn(b.dev).back){b.dev=null;sfx('back');return}
  const I=mIn(a.dev),L=gcBets();if(I.left||I.up){C.sel=(C.sel+L.length-1)%L.length;sfx('move')}if(I.right||I.down){C.sel=(C.sel+1)%L.length;sfx('move')}
  if(I.back&&G.t>.4){sfx('back');go('menu');G.sel=MENU.findIndex(m=>m[2]==='gc');return}
  if((I.ok||I.start)&&G.t>.4){sfx('ok');C.bet=L[C.sel][0];C.coin-=C.bet;toVs();G.vsL[0]=G.p[0].ch.q[0]}}
 else if(S==='gcres'){fightUpdate(dt);if(G.t<1.2)return;if(any.ok||any.start){sfx('ok');if(C.done){G.scr='gcend';G.t=0;FT.on=false;music('menu');ANIM.delete('V0');sfx(C.done==='crown'?'sup':'boom')}else gcGate()}}
 else if(S==='gcend'){if(G.t>1.5&&(any.ok||any.start)){sfx('ok');go('menu');G.sel=MENU.findIndex(m=>m[2]==='gc')}}}
/* the picture behind the ledger and the ending */
function gcScene(dt){const S=G.scr,t=G.t,C=G.gc,end=S==='gcend';stageLight('pit');const a=end?t*.25:.5+Math.sin(t*.2)*.25;const es=end?FM[G.p[0].ch.id].s:1,D=end?34+30*es:70;setCam([Math.sin(a)*D,end?12+8*es:15,Math.cos(a)*D],[0,end?5+7*es:11,0],.62);frameBegin();drawStage('pit',a);
 if(end){const ch=G.p[0].ch,won=C.done==='crown';drawFighter({id:'V0',ch,x:0,y:0,z:0,yaw:a,st:won?'win':'ko',t:won?t:Math.min(t,1.2)},{});
  if(won){const k=ch.look.k||'h',hy=(k==='h'||k==='robot'?21.5:k==='neck'?24:k==='dog'?13:14)*FM[ch.id].s;mPush();mT(0,hy+Math.sin(t*2)*.4,0);mRY(t*1.2);mS(3.4);draw(OBJ.crown);mPop()}}
 else for(let i=0;i<2;i++)drawFighter({id:'V'+i,ch:G.p[i].ch,x:i?19:-19,y:0,z:0,yaw:i?-1.5708:1.5708,st:'idle',t},{});
 frameEnd()}
function gcSay(y){const C=G.gc,cx=VW/2,L=wrapPx('"'+C.say[1]+'"',VW-90,2).slice(0,4),h=L.length*13+20;panel(34,y,VW-68,h,'#1d1408','#d8a838');text(C.say[0]==='MARC'?'MARC, THE BOOKIE':'THE ORACLE OF TIME',42,y+4,1,C.say[0]==='MARC'?'#ffd94d':'#9ffcff');L.forEach((l,j)=>ctext(l,y+15+j*13,2,'#ffffff'));return h}
function gcLedger(x,y,w){const C=G.gc,net=C.coin-C.debt;panel(x,y,w,58,'#2a0c0c','#8a2a2a');ctext('THE BLOOD LEDGER',y+4,1,'#ff7a6b',undefined,x+w/2);
 text('COIN',x+8,y+16,2,'#e8e4f5');rtext(String(C.coin),x+w-8,y+16,2,'#ffd94d');text('OWED TO THE GUILD',x+8,y+29,2,'#e8e4f5');rtext(String(C.debt),x+w-8,y+29,2,'#ff7a6b');
 r('#8a2a2a',x+6,y+42,w-12,1);text(net<0?'IN THE RED':'IN THE BLACK',x+8,y+45,1,net<0?'#ff7a6b':'#7ff0d8');rtext((net<0?'-':'+')+Math.abs(net),x+w-8,y+45,1,net<0?'#ff7a6b':'#7ff0d8')}
function gcPips(y){const C=G.gc,cx=VW/2;for(let k=0;k<GCN;k++){const x=cx-GCN*9+k*18,done=k<C.gate-1,cur=k===C.gate-1&&!C.done;r('#0c0814',x,y,14,14);r(done?'#d8a838':cur?'#c83030':'#2a2040',x+1,y+1,12,12);text(String(k+1),x+7,y+3,1,done?'#1d1408':'#ffffff',undefined,'center')}}
function drawGc(){const S=G.scr,C=G.gc,cx=VW/2,t=G.t,a=G.p[0],b=G.p[1],g=C.gate;
 if(S==='gcgate'){r('rgba(8,4,2,.55)',0,0,VW,VH);logoText('GATE '+g+' OF '+GCN,cx,6,26,'#ffd94d','#a84a10');gcPips(38);
  const w=Math.min(190,cx-16);gcLedger(12,60,w);
  panel(VW-12-w,60,w,58,'#1d1530',SIDEC[b.ch.side]);text('BEHIND THE GATE',VW-4-w,64,1,'#a8a0c0');fitText(b.ch.n,VW-4-w,75,3,w-16,'#ffffff');fitText(b.ch.tag,VW-4-w,93,1,w-16,SIDEC[b.ch.side]);
  fitText(b.dev?'PLAYER 2 FIGHTS FOR THE GUILD':(t*2|0)%2?'P2: PRESS {a} TO FIGHT FOR THE GUILD':'',VW-4-w,105,1,w-14,b.dev?PCOL[1]:'#a8a0c0');
  const hh=gcSay(126);const L=gcBets(),by=132+hh,bw=Math.min(96,(VW-24)/L.length-6),x0=cx-(L.length*(bw+6)-6)/2;ctext('BET ON YOURSELF. MARC PAYS DOUBLE.',by,1,'#a8a0c0');
  L.forEach((o,i)=>{const on=i===C.sel,x=x0+i*(bw+6);panel(x,by+12,bw,30,on?'#5a3a10':'#1d1408',on?'#ffd94d':'#5a4a2a');ctext(o[1],by+16,2,on?'#ffffff':'#a8a0c0',undefined,x+bw/2);ctext(o[0]?o[0]+' COIN':'-',by+30,1,on?'#ffd94d':'#6a6050',undefined,x+bw/2)});
  ctext('YOU GO IN WITH '+Math.round(C.hp*100)+'% HEALTH  ·  '+(30+g*6)+' SECONDS  ·  DIED HERE '+C.here+' OF 3',VH-25,1,C.here===2?'#ff7a6b':'#e8e4f5');ctext('{a} OPEN THE GATE · LEFT / RIGHT BET · {b} WALK OUT',VH-13,1,'#a8a0c0')}
 else if(S==='gcres'){drawFightHud();if(t<1)return;const R=C.res;r('rgba(8,4,2,.74)',0,74,VW,168);
  if(R.w===0){logoText('GATE '+R.g+' CLEARED',cx,80,26,'#ffd94d','#a84a10');ctext('PRIZE +'+R.prize+(R.bet?'   ·   MARC PAYS +'+R.pay:''),112,2,'#7ff0d8')}
  else if(R.w===1){logoText(C.done?'THREE TIMES BY THE SAME HAND':'DRAGGED BACK ACROSS THE CLOCK',cx,80,Math.min(24,VW/22),'#9ffcff','#1f4a5a');ctext((C.done?'IS A CONTRACT.':'THE ORACLE CHARGES '+R.fee+'.')+(R.bet?'   ·   MARC KEEPS '+R.bet:''),112,2,'#ff7a6b')}
  else{logoText('NOBODY WINS',cx,80,26,'#e8e4f5','#6a6488');ctext(R.bet?'THE HOUSE KEEPS '+R.bet:'RUN IT BACK',112,2,'#a8a0c0')}
  gcPips(128);gcSay(148);ctext(C.done?'A':R.w===0?'{a} NEXT GATE':'{a} BACK TO GATE '+R.g+(C.done?'':'  ·  DIED HERE '+C.here+' OF 3'),226,2,(t*2|0)%2?'#ffffff':'#ffd94d')}
 else if(S==='gcend'){const won=C.done==='crown',net=C.coin-C.debt;r('rgba(8,4,2,.5)',0,0,VW,70);r('rgba(8,4,2,.6)',0,VH-118,VW,118);
  if(won){logoText('THE BRASS CROWN IS YOURS',cx,8,Math.min(30,VW/17),'#ffd94d','#a84a10');ctext('it is brass',44,3,'#e8e4f5')}
  else{logoText('THE ORACLE OWNS '+a.ch.n,cx,8,Math.min(26,VW/(a.ch.n.length+16)/.62),'#9ffcff','#1f4a5a');ctext('three times by the same hand is a contract',44,2,'#e8e4f5')}
  const w=Math.min(190,cx-16);gcLedger(12,VH-112,w);const x=VW-12-w;panel(x,VH-112,w,58,'#1d1530','#d8a838');
  fitText(won?(net>=0?'PAID IN FULL':'THE GUILD ALWAYS COLLECTS'):'FELL AT GATE '+C.gate,x+8,VH-108,2,w-16,won&&net>=0?'#7ff0d8':'#ff7a6b');text('GATES CLEARED',x+8,VH-92,1,'#e8e4f5');rtext((C.gate-1)+' OF '+GCN,x+w-8,VH-92,1,'#ffd94d');
  text('TIMES DRAGGED BACK',x+8,VH-81,1,'#e8e4f5');rtext(String(C.deaths),x+w-8,VH-81,1,'#9ffcff');text(won&&net<0?'STILL OWED':'',x+8,VH-70,1,'#e8e4f5');if(won&&net<0)rtext(String(-net),x+w-8,VH-70,1,'#ff7a6b');
  if(SET.gcCrowns)ctext('CROWNS TAKEN ON THIS MACHINE: '+SET.gcCrowns+'  ·  BEST LEDGER: '+(SET.gcBest<0?'-':'+')+Math.abs(SET.gcBest),VH-128,1,'#ffd94d');gcSay(VH-50);if(t>1.5&&(t*2|0)%2)ctext('{a} MAIN MENU',58,1,'#ffffff')}}
function gcHud(){const C=G.gc;if(!C||FT.phase==='intro'||G.scr!=='fight')return;ctext('GATE '+C.gate+' OF '+GCN+'  ·  '+C.coin+' COIN'+(C.bet?'  ·  '+C.bet+' ON YOU':''),46,1,'#ffd94d')}

/* ---------------- the arena ---------------- */
SLOOK.pit={tex:'stone',fc:[1,.82,.52],skirt:'#6a4a2a',gnd:'#140c06',gy:14,L:[[.25,.9,.4],[1,.84,.6],[.46,.36,.3]],fog:['#160c06',230,760]};
const PITC=['#d83030','#2a8ad8','#3fae4a','#d8a030'],PITS=[.62,1.05,-.62,-1.05];
DECO.pit=function(b,s,gy,far){const g=-gy,R=s.r,at=(a,rad,y,yaw)=>b.xf(Math.sin(a)*rad,y||0,Math.cos(a)*rad,0,yaw===undefined?a:yaw,0);
 /* the middle of the sand: trodden dark, and the stain nobody has ever got out. ("the sand remembers") */
 b.cyl(0,0,0,19.8,19.8,.22,28,'#a87a34','#c8964a',true);b.cyl(3,0,-2,7.5,7.5,.34,14,'#6a2418','#8a3020',true);b.cyl(-6,0,5,3,3,.34,10,'#6a2418','#8a3020',true);
 /* the wall round the sand: planks, two browns */
 for(let i=0;i<36;i++){const a=i/36*6.2832;at(a,R+2.2).box(0,3.4,0,10.9,6.8,4,i%2?'#5a3a2a':'#6a4434',i%2?'#7a5238':'#8a5c40').box(0,7.1,0,10.9,.7,4.6,'#3a2418').rst()}
 /* three tiers of stands */
 for(let t=0;t<3;t++){const Rt=R+16+t*13,top=6+t*8,n=26,w=6.2832*Rt/n+.6;for(let i=0;i<n;i++){const a=i/n*6.2832;at(a,Rt).box(0,(top+g)/2,0,w,top-g,13,'#2a1c16','#3a2a22').box(0,top+.25,-5.6,w,.5,1.8,'#4a3428').rst()}}
 /* the nine gates, along the back */
 for(let k=0;k<GCN;k++){const a=GC_ANG(k);at(a,R+7.5,0,a+3.14159).box(-5.4,11,0,2.6,22,3.4,'#4a4048','#6a5a60').box(5.4,11,0,2.6,22,3.4,'#4a4048','#6a5a60').box(0,23.4,0,14.4,3,4,'#5a4a50','#7a6a70').box(0,9.8,-1,8.4,19.6,1,'#0c0806');
  for(let j=-1;j<=1;j++)b.box(j*2.6,9.8,.6,.5,19.6,.5,'#8a6a2a','#c8962a');b.box(0,14,.6,8.4,.5,.5,'#8a6a2a').box(0,6,.6,8.4,.5,.5,'#8a6a2a').rst()}
 /* the crown's pedestal, above gate five */
 b.cyl(0,g,-(R+50),5,7.5,gy+38,8,'#6a4a16','#b8902e');b.cyl(0,38,-(R+50),7,5,2.4,8,'#b8902e','#e8c050');
 /* the Lamp Market stalls, in the four colours, and the bookie's table */
 PITS.forEach((a,i)=>{at(a,R+16,6).box(0,1.6,0,9,3.2,5,'#5a3a22','#7a5230').box(-4.2,5,-2.4,.5,10,.5,'#3a2a1e').box(4.2,5,-2.4,.5,10,.5,'#3a2a1e').box(-4.2,4,2.4,.5,8,.5,'#3a2a1e').box(4.2,4,2.4,.5,8,.5,'#3a2a1e').rst();
  b.xf(Math.sin(a)*(R+16),15.4,Math.cos(a)*(R+16),.2,a,0).box(0,0,0,10.4,.6,7,PITC[i],shade(PITC[i],1.3)).rst()});
 /* the Blood Ledger on its stand */
 at(.2,R+15,6).box(0,3,0,1.6,6,1.6,'#3a2a1e').rst();b.xf(Math.sin(.2)*(R+15),12.6,Math.cos(.2)*(R+15),.5,.2+3.14159,0).box(0,0,0,7,.9,5,'#6a1414','#8a2020').box(0,.6,0,6.2,.4,4.4,'#f4ead8').rst();
 /* torches on the wall */
 for(let i=0;i<12;i++){const a=(i+.5)/12*6.2832;b.cyl(Math.sin(a)*(R+4.4),6,Math.cos(a)*(R+4.4),.7,.5,6,6,'#3a2a1e','#5a4028');b.cyl(Math.sin(a)*(R+4.4),12,Math.cos(a)*(R+4.4),.9,1.5,1.4,6,'#8a6a2a','#c8962a')}
 /* under the sewers: the pillars that hold the city up, and the pipes */
 far(16,150,230,(x,z,rnd)=>{const h=150+rnd()*90;b.cyl(x,g,z,13,9,h,7,'#241810','#34241a');b.cyl(x,g+h*.55,z,15,15,5,7,'#3a2a1e','#4a3626')});
 far(9,260,380,(x,z,rnd,a)=>b.xf(x,60+rnd()*70,z,0,a,1.5708).cyl(0,-60,0,7,7,120,7,'#28342c','#3a4a3e').rst())};
LIFE.pit=function(H){const{s,t}=H,R=s.r,live=FT.on&&FT.phase==='fight',sp=live?7:2,C=G.mode==='gc'&&G.gc&&!G.gc.done?G.gc.gate:0;
 /* the crowd: it does not sit down while somebody is bleeding */
 for(let i=0;i<66;i++){const tr=i%3,a=(i+R3(i,1)*.7)/66*6.2832,Rt=R+18+tr*13,x=Math.sin(a)*Rt,z=Math.cos(a)*Rt;if(Math.abs(wrapA(a-3.14159))<1.42&&tr===0)continue;if(tr===0&&PITS.some(p=>Math.abs(wrapA(a-p))<.16))continue;
  const y=6+tr*8+Math.abs(Math.sin(t*sp*(.7+R3(i,2)*.6)+i))*(live?2:.5),c=['#7a3030','#30507a','#4a6a3a','#8a6a30','#5a3a6a','#6a6a70'][(R3(i,4)*6)|0];
  H.cube(x,y+2.3,z,2.8,4.6,2.2,c,a);H.ball(x,y+5.9,z,1.5,R3(i,6)<.2?'#8ac870':R3(i,6)<.3?'#b0b8c8':'#e8c098')}
 for(let i=0;i<12;i++){const a=(i+.5)/12*6.2832,x=Math.sin(a)*(R+4.4),z=Math.cos(a)*(R+4.4);H.sp(x,15+Math.sin(t*9+i)*.4,z,5+Math.sin(t*13+i*2),[1,.6,.2],.9,true);H.sp(x,16.5,z,2.6,[1,.9,.5],.9,true)}
 /* the crown. It is brass. */
 H.ob('crown',0,42.4+Math.sin(t*1.4)*.5,-(R+50),t*.7,6.5);H.sp(0,43,-(R+50),16,[1,.8,.3],.35,true);H.sign(['THE BRASS CROWN','it is brass'],'#140c06','#ffd400',0,56,-(R+50),40,10,0,0,256,64);
 for(let k=0;k<GCN;k++){const a=GC_ANG(k),x=Math.sin(a)*(R+5.2),z=Math.cos(a)*(R+5.2),done=C&&k<C-1,cur=C&&k===C-1;H.sign([String(k+1)],done?'#d8a838':cur?'#c83030':'#241810',done?'#1d1408':'#f4ead8',x,23.4,z,5,2.6,a+3.14159,0,64,32);
  if(cur)H.sp(x,10,z,12+Math.sin(t*6)*2,[1,.25,.15],.3,true)}
 /* Marc, under the red awning, and the book */
 {const a=PITS[0],x=Math.sin(a)*(R+18.5),z=Math.cos(a)*(R+18.5);H.who('marcus',x,6,z,a+3.14159,'idle',.9,[1,.84,.55],'marc');H.sign(['MARC OF THE LONG ODDS','ten on you. twenty on the dog.'],'#3a1010','#ffd400',Math.sin(a)*(R+16),19.5,Math.cos(a)*(R+16),13,3.3,a+3.14159,0,256,64)}
 H.sign(['THE BLOOD LEDGER','the Guild always collects'],'#2a0c0c','#f4ead8',Math.sin(.2)*(R+15),17.5,Math.cos(.2)*(R+15),13,3.3,.2+3.14159,0,256,64);
 H.sign(['THE LAMP MARKET','bleed for coin. climb the ledger.'],'#140c06','#d8a030',Math.sin(-.62)*(R+16),19.5,Math.cos(-.62)*(R+16),13,3.3,-.62+3.14159,0,256,64);
 PITS.forEach((a,i)=>{const x=Math.sin(a)*(R+13),z=Math.cos(a)*(R+13);H.sp(x,13.4+Math.sin(t*2+i)*.3,z,3.4,[1,.5,.2],.9,true)});
 /* what they shout */
 if(live){const k=(t/1.5)|0,u=(t/1.5)%1,a=R3(k,2)*6.2832,Rt=R+18+((R3(k,3)*3)|0)*13,y=20+((R3(k,3)*3)|0)*8+u*5;H.sign([GCL.chant[(R3(k,5)*GCL.chant.length)|0]],'#140c06','#ffd400',Math.sin(a)*Rt,y,Math.cos(a)*Rt,22,4.4,a+3.14159,0,256,48)}
 motes3(H,22,-R,R,2,44,-R,R,[1,.8,.5],1.1,.05,.4,true)};
