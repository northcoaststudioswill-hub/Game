/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — more modes, all new for this game
   SURVIVAL: one health bar, fights until it runs out.
   TIME ATTACK: Arcade's six fights, one round each, on a clock.
   GAME NIGHT: Party's flow with eight games of its own. Party, Arcade and
   everything else are left exactly as they were; these sit beside them.
   ===================================================================== */
'use strict';
const fmtT=t=>{const m=(t/60)|0,s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2)};

/* ---------- SURVIVAL ---------- */
function svStart(){const a=G.p[0].ch;G.sv={n:0,hp:1,seen:[a.id],champ:false,best:false,lost:false};svNext()}
function svNext(){const S=G.sv,a=G.p[0].ch;S.champ=(S.n+1)%5===0;let id;
 if(S.champ&&a.opp&&!S.seen.slice(-2).includes(a.opp))id=a.opp;else{const L=CH.filter(c=>c!==a&&!S.seen.slice(-8).includes(c.id));id=(L.length?L:CH.filter(c=>c!==a))[(Math.random()*(L.length||1))|0].id}
 S.seen.push(id);G.arc={list:[id],i:0,lvl:clamp(SET.cpu-1+((S.n/3)|0)+(S.champ?1:0),1,5)};G.p[1].ch=CHX[id];G.stage=CHX[id].home;toVs()}
function svReset(){const S=G.sv,[a,b]=FT.f;a.hp=a.red=Math.max(1,Math.round(a.max*S.hp));if(S.champ){b.max=Math.round(b.max*1.3);b.hp=b.red=b.max;announce('CHAMPION',1.4,b.ch.n)}}

/* ---------- TIME ATTACK ---------- */
function taStart(){const a=G.p[0].ch,pool=CH.filter(c=>c!==a&&c.id!==a.opp).sort(()=>Math.random()-.5).slice(0,5).map(c=>c.id);pool.push(a.opp||'kael');
 G.ta={t:0,fails:0,done:false,best:false};G.arc={list:pool,i:0,lvl:SET.cpu};taNext()}
function taNext(){const A=G.arc;G.p[1].ch=CHX[A.list[A.i]];G.stage=G.p[1].ch.home;A.lvl=clamp(A.i===A.list.length-1?SET.cpu+1:SET.cpu,1,5);toVs()}

/* the end of a fight in either mode (the result screen follows) */
function modeEnd(w){const a=G.p[0].ch;
 if(G.mode==='surv'){const S=G.sv;if(w===0){S.n++;S.hp=Math.min(1,FT.f[0].hp/FT.f[0].max+.25)}else{S.lost=true;SET.svBest=SET.svBest||{};const o=SET.svBest[a.id]||0;S.prev=o;if(S.n>o){SET.svBest[a.id]=S.n;S.best=true}
   if(S.n>(SET.svTop||0)){SET.svTop=S.n;SET.svTopBy=a.n}saveSet()}}
 else{const T=G.ta;if(w===0){G.arc.i++;if(G.arc.i>=G.arc.list.length){T.done=true;SET.taBest=SET.taBest||{};const o=SET.taBest[a.id];T.prev=o;if(!o||T.t<o){SET.taBest[a.id]=T.t;T.best=true}if(!SET.taTop||T.t<SET.taTop){SET.taTop=T.t;SET.taTopBy=a.n}saveSet()}}else T.fails++}}
function modeRes(){const w=G.win;
 if(G.mode==='surv')return w===0?[['NEXT FIGHT','svnext'],['MAIN MENU','menu']]:[['TRY AGAIN','svagain'],['CHARACTER SELECT','sel'],['MAIN MENU','menu']];
 if(G.ta.done)return[['RUN IT AGAIN','taagain'],['CHARACTER SELECT','sel'],['MAIN MENU','menu']];
 return w===0?[['NEXT FIGHT','tanext'],['MAIN MENU','menu']]:[['RETRY (THE CLOCK KEEPS RUNNING)','again'],['MAIN MENU','menu']]}

/* hooks: health carried in, the clock, the HUD, the result screen */
const roundReset0=roundReset;roundReset=function(){roundReset0();if(FT.cfg.mode==='surv'&&G.sv)svReset()};
const fightUpdate0=fightUpdate;fightUpdate=function(dt){fightUpdate0(dt);if(G.mode==='ta'&&G.ta&&G.scr==='fight'&&FT.phase==='fight')G.ta.t+=dt};
const drawFightHud0=drawFightHud;drawFightHud=function(){drawFightHud0();if(FT.cine||FT.phase==='replay')return;
 if(G.mode==='ta'&&G.ta)ctext('TIME '+fmtT(G.ta.t)+'   ·   FIGHT '+Math.min(G.arc.i+1,G.arc.list.length)+' OF '+G.arc.list.length,40,1,'#a8f0ff','#0c0814');
 else if(G.mode==='surv'&&G.sv)ctext('SURVIVAL  ·  WINS '+G.sv.n+(G.sv.champ?'  ·  CHAMPION':''),40,1,G.sv.champ?'#ffd94d':'#a8f0ff','#0c0814')};
const drawResult0=drawResult;drawResult=function(){if(G.mode!=='surv'&&G.mode!=='ta'){drawResult0();return}const cx=VW/2,L=resItems(),w=G.win,y0=VH-40-L.length*24,a=G.p[0].ch;r('rgba(8,4,16,.6)',0,y0-76,VW,VH);
 if(G.mode==='surv'){const S=G.sv;if(w===0){ctext('WIN '+S.n,y0-70,4,PCOL[0]);ctext('YOU GO ON WITH '+Math.round(S.hp*100)+'% HEALTH'+((S.n+1)%5===0?'  ·  NEXT IS A CHAMPION':''),y0-36,2,'#e8e4f5')}
  else{ctext(S.n===1?'ONE WIN':S.n+' WINS',y0-70,4,'#ffd94d');ctext(S.best&&S.n?'NEW BEST FOR '+a.n:'BEST WITH '+a.n+': '+(SET.svBest&&SET.svBest[a.id]||0),y0-44,2,S.best&&S.n?((G.t*3|0)%2?'#ffd94d':'#ffffff'):'#e8e4f5');ctext('MOST EVER: '+(SET.svTop||0)+(SET.svTopBy?' ('+SET.svTopBy+')':''),y0-26,1,'#a8a0c0')}}
 else{const T=G.ta;if(T.done){ctext('CLEAR  '+fmtT(T.t),y0-70,4,'#ffd94d');ctext(T.best?'NEW BEST FOR '+a.n+(T.prev?' (WAS '+fmtT(T.prev)+')':''):'BEST WITH '+a.n+': '+fmtT(SET.taBest[a.id]),y0-44,2,T.best?((G.t*3|0)%2?'#ffd94d':'#ffffff'):'#e8e4f5');ctext('FASTEST EVER: '+fmtT(SET.taTop)+' ('+SET.taTopBy+')'+(T.fails?'  ·  RETRIES '+T.fails:''),y0-26,1,'#a8a0c0')}
  else{ctext(w===0?'YOU WIN':'YOU LOSE',y0-70,4,PCOL[w===0?0:1]);ctext('TIME SO FAR '+fmtT(T.t),y0-40,2,'#a8f0ff')}}
 L.forEach((m,i)=>{const on=i===G.res,y=y0+i*24;if(on)panel(cx-130,y-4,260,22,'#3a2a68','#ffd94d');fitText(m[0],cx,y,3,250,on?'#fff':'#a8a0c0','center')})};

/* ---------- GAME NIGHT: Party's flow, eight games of its own ---------- */
const ROUNDST=['core','lantern','debate','thornhollow','hourgdn','dataset','cellar','pit'];
const GNG=[
 {id:'crown',n:'THE BRASS CROWN',sub:'Wear it ten seconds. Hit the one wearing it to take it.',timer:60},
 {id:'five',n:'FIVE CLEAN HITS',sub:'Nobody gets hurt. Open a combo five times.',timer:50},
 {id:'glass',n:'GLASS JAW',sub:'Everything hits three times as hard.',timer:40},
 {id:'mirror',n:'MIRROR MATCH',sub:'Same fighter. Same moves. One of you is the copy.',timer:45,same:1},
 {id:'storm',n:'CLOSING TIME',sub:'The light is shrinking. Outside it, you hurt.',timer:0,st:ROUNDST},
 {id:'chaos',n:'HAZARD PAY',sub:'The arena joins in every four seconds.',timer:45},
 {id:'supon',n:'SUPERS ONLY',sub:'Only supers hurt. The meter fills by itself.',timer:55},
 {id:'dark',n:'POWER CUT',sub:'The lights are out. Every hit turns them on.',timer:45}];
for(const g of GNG)PGX[g.id]=g;
const GNS={crown:0,ct:[0,0],imm:0,hits:[0,0],t:0,rad:0,r0:0,hz:2,lit:0,fl:3};
const gnId=()=>FT.cfg&&FT.cfg.party?FT.cfg.party.id:'';
const partyReset0=partyReset;partyReset=function(){partyReset0();const id=gnId(),S=FT.stage;Object.assign(GNS,{crown:Math.random()<.5?0:1,ct:[0,0],imm:0,hits:[0,0],t:0,hz:2.5,lit:0,fl:3});GNS.r0=GNS.rad=(S.r||Math.min(S.hx,S.hz))-4;
 if(id==='supon')for(const f of FT.f)f.meter=50;for(const f of FT.f)f.tint=null;if(id==='mirror')FT.f[1].tint=[.45,.65,1.5]};
const partyDmg0=partyDmg;partyDmg=function(att,vic,dmg,src){const id=gnId();
 if(id==='five')return 0;if(id==='glass')return dmg*3;if(id==='crown')return dmg*.5;if(id==='supon')return src&&src.super?dmg*1.25:0;return partyDmg0(att,vic,dmg,src)};
const partyHit0=partyHit;partyHit=function(att,vic){const id=gnId();partyHit0(att,vic);
 if(id==='crown'&&GNS.crown===vic.ix&&GNS.imm<=0&&att.ix!==undefined&&att!==vic){GNS.crown=att.ix;GNS.imm=.8;pop('THE CROWN IS YOURS',att.x,32*att.sc,att.z,'#ffd94d',1);sfx('gi')}
 else if(id==='five'&&vic.combo===1&&att.ix!==undefined&&att!==vic){GNS.hits[att.ix]++;pop(['ONE','TWO','THREE','FOUR','FIVE'][Math.min(4,GNS.hits[att.ix]-1)],vic.x,32*vic.sc,vic.z,PCOL[att.ix],1)}
 else if(id==='dark')GNS.lit=.55};
const partyTick0=partyTick;partyTick=function(dt){partyTick0(dt);const id=gnId();if(FT.phase!=='fight')return;GNS.t+=dt;if(GNS.imm>0)GNS.imm-=dt;
 if(id==='crown'){const h=FT.f[GNS.crown];if(h.st!=='ko'&&h.st!=='out'){GNS.ct[GNS.crown]+=dt;if(GNS.ct[GNS.crown]>=10)endRound(GNS.crown,'LONG LIVE THE KING')}}
 else if(id==='five'){for(let i=0;i<2;i++)if(GNS.hits[i]>=5){endRound(i,'FIVE CLEAN HITS');break}}
 else if(id==='storm'){GNS.rad=Math.max(11,GNS.r0-(GNS.r0-11)*Math.min(1,GNS.t/32));for(const f of FT.f)if(f.hp>0&&f.st!=='out'&&Math.hypot(f.x,f.z)>GNS.rad){f.hp=Math.max(0,f.hp-dt*11);f.red=Math.max(f.hp,f.red);if(Math.random()<dt*4)spark(f.x,10*f.sc,f.z,0,1,4,'#ff6040',.7)}}
 else if(id==='chaos'){GNS.hz-=dt;if(GNS.hz<=0){GNS.hz=4;const H=SHZ[FT.stage.id];if(H){H[1]();FT.hzL={txt:H[0],t:2};sfx('sup')}}}
 else if(id==='supon'){for(const f of FT.f)if(f.st!=='super')f.meter=Math.min(100,f.meter+dt*15)}
 else if(id==='dark'){GNS.lit-=dt;GNS.fl-=dt;if(GNS.fl<=0){GNS.fl=R(3,5);GNS.lit=Math.max(GNS.lit,.18)}}};
const partyScore0=partyScore;partyScore=function(f){const id=gnId();return id==='crown'?GNS.ct[f.ix]:id==='five'?GNS.hits[f.ix]+f.hp/f.max*.01:partyScore0(f)};
const partyAi0=partyAi;partyAi=function(f,o,I){I=partyAi0(f,o,I);const id=gnId(),busy=I.x||I.y||I.b||I.th||I.s1||I.s2||I.su||I.g||I.cmb;const to=(x,z)=>{const dx=x-f.x,dz=z-f.z,l=Math.hypot(dx,dz)||1;I.wx=dx/l;I.wz=dz/l};
 if(id==='crown'&&GNS.crown===f.ix&&!busy){const dx=f.x-o.x,dz=f.z-o.z,l=Math.hypot(dx,dz)||1,S=FT.stage;if(l<55){let x=f.x+dx/l*30-dz/l*18,z=f.z+dz/l*30+dx/l*18;const lim=(S.r||Math.min(S.hx,S.hz))-12;const k=Math.hypot(x,z);if(k>lim){x*=lim/k;z*=lim/k}to(x,z)}}
 else if(id==='storm'&&!busy&&Math.hypot(f.x,f.z)>GNS.rad-8)to(0,0);
 else if(id==='supon'&&f.meter>=100&&Math.hypot(o.x-f.x,o.z-f.z)<60)I.su=true;
 return I};
const partyDraw0=partyDraw;partyDraw=function(){partyDraw0();const id=gnId(),t=time;
 if(id==='crown'){const f=FT.f[GNS.crown],M=FM[f.ch.id],k=f.ch.look.k||'h',y=(f.y||0)+((k==='h'||k==='robot'?15.5:k==='neck'?17:k==='dog'?8:9)+5.5*(M.hs||1)+4)*f.sc/M.s*M.s+Math.sin(t*4)*.6;mPush();mT(f.x,y,f.z);mRY(t*1.5);mS(6,2.2,6);draw(MESH.cyl,{c:hex('#d8a838')});mPop();
  for(let i=0;i<5;i++){const a=i*1.2566+t*1.5;mPush();mT(f.x+Math.sin(a)*5,y+2.6,f.z+Math.cos(a)*5);mS(1.4,3,1.4);draw(MESH.cube,{c:hex('#f0c850')});mPop()}sprite(f.x,y+1,f.z,10,hex('#ffe9a0'),.4,true)}
 else if(id==='storm'){mPush();mT(0,.6,0);mS(GNS.rad,1,GNS.rad);drawT(MESH.ring,{c:hex('#ff6040'),a:.9,unlit:true,glow:true});mPop();mPush();mT(0,.5,0);mS(GNS.rad,1,GNS.rad);drawT(MESH.disc,{c:hex('#ffe9a0'),a:.07,unlit:true});mPop()}};
const partyHud0=partyHud;partyHud=function(){partyHud0();const id=gnId(),cx=VW/2;
 if(id==='crown'){for(let i=0;i<2;i++){const w=70,x=i?cx+24:cx-24-w;r('#0c0814',x-1,51,w+2,7);r('#2a2040',x,52,w,5);const v=w*Math.min(1,GNS.ct[i]/10);r(PCOL[i],i?x:x+w-v,52,v,5)}ctext(FT.f[GNS.crown].ch.n+' HAS THE CROWN',60,1,'#ffd94d','#0c0814')}
 else if(id==='five'){for(let i=0;i<2;i++)for(let k=0;k<5;k++){const px=i?cx+24+k*12:cx-32-k*12;r('#0c0814',px-1,51,10,10);r(k<GNS.hits[i]?PCOL[i]:'#2a2040',px,52,8,8)}ctext('NO DAMAGE',64,1,'#a8f0ff','#0c0814')}
 else if(id==='storm')ctext('THE LIGHT IS CLOSING',52,1,'#ff9070','#0c0814');
 else if(id==='supon')ctext('ONLY SUPERS HURT',52,1,'#ffd94d','#0c0814');
 else if(id==='glass')ctext('TRIPLE DAMAGE',52,1,'#ff7a6b','#0c0814')};
/* the power cut darkens the 3D picture; the overlay code clears filters every frame, so this runs after it */
const drawOv8=drawOv;drawOv=function(){drawOv8();if(gnId()==='dark'&&FT.phase==='fight'&&!FT.ov&&GNS.lit<=0)glFilter('brightness(.2) saturate(.4)')};

/* ---------- the Party skins ---------- */
const SKIN_GN={t:'GAME NIGHT',sub:'EIGHT NEW GAMES. SAME RULES: ONE ROUND EACH.',win:' WINS GAME NIGHT',m:'night',c:['#ffd94d','#e05a10']};
const SKIN_PPL={t:'PAY-PER-LIMB',sub:'LIVE FROM THE CHOPPING BLOCK. RANDOM FIGHTERS. LIMBS EXTRA.',win:' TAKES THE CLEAVER BELT',m:'ppl',c:['#ff5040','#601010']};

/* ---------- PAY-PER-LIMB: random one-round fights on the Chopping Block, limbs on ---------- */
const PPLG=[
 {id:'ppl_main',n:'THE MAIN EVENT',sub:'Two random fighters. One round. Everything comes off.',timer:60,st:['chop'],limbs:1},
 {id:'ppl_grudge',n:'GRUDGE MATCH',sub:'You and your opposite. Finally.',timer:60,st:['chop'],limbs:1,pair:1},
 {id:'ppl_arm',n:'ONE ARM TIED',sub:'Both of you start a left arm short.',timer:60,st:['chop'],limbs:1,start:1},
 {id:'ppl_hop',n:'HOP TO IT',sub:'Both of you start a leg short.',timer:60,st:['chop'],limbs:1,start:4},
 {id:'ppl_saw',n:'SAW NIGHT',sub:'The saws run all fight. Every saw takes something.',timer:60,st:['chop'],limbs:1},
 {id:'ppl_first',n:'FIRST LIMB LOSES',sub:'The first hard hit takes a limb. And the round.',timer:45,st:['chop'],limbs:1}];
for(const g of PPLG)PGX[g.id]=g;
function sawObj(){if(OBJ.saw)return;const b=new MB();b.xf(0,5,0,1.5708,0,0).cyl(0,-.45,0,5,5,.9,18,'#b8bcc8','#e8ecf4').rst();b.xf(0,5,0,1.5708,0,0).cyl(0,-.6,0,1.4,1.4,1.2,8,'#c83020').rst();
 for(let i=0;i<14;i++){const a=i/14*6.2832;b.xf(Math.cos(a)*5.4,5+Math.sin(a)*5.4,0,0,0,a+.6).box(0,0,0,1.3,1.3,.5,'#d8dce4').rst()}OBJ.saw=b.done()}
function sawPass(n){sawObj();hzRun({obj:'saw',roll:1},n,170,{d:8,push:90,eff:'kd'},{r:7.5,sc:1.15});FT.hzL={txt:'SAWS ON THE BLOCK',t:1.8};snd(300,.6,520,'sawtooth',.06)}
const partyTick7=partyTick;partyTick=function(dt){partyTick7(dt);const id=gnId();if(!id.startsWith('ppl')||FT.phase!=='fight')return;
 GNS.saw=(GNS.saw===undefined?6:GNS.saw)-dt;if(GNS.saw<=0){GNS.saw=id==='ppl_saw'?3.2:R(9,12);sawPass(id==='ppl_saw'?2:1)}};
const partyReset7=partyReset;partyReset=function(){partyReset7();GNS.saw=gnId()==='ppl_saw'?2:7;if(gnId().startsWith('ppl'))sawObj()};
const partyHud7=partyHud;partyHud=function(){partyHud7();const id=gnId();if(!id.startsWith('ppl'))return;const[a,b]=FT.f,lb=f=>{const L=[];if(f.lost&1)L.push('L.ARM');if(f.lost&2)L.push('R.ARM');if(f.lost&4)L.push('L.LEG');if(f.lost&8)L.push('R.LEG');return L.length?'MISSING: '+L.join(' '):''};
 text(lb(a),12,VH-62,1,'#ff7a6b','#0c0814');rtext(lb(b),VW-12,VH-62,1,'#ff7a6b','#0c0814')};
