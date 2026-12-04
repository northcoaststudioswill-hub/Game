/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — NO PARTS RETURNED, in THE RIB CAGE
   All new for this game. Party's flow (random fighters, one round a bout,
   first to N), locked in a cage built like a giant rib cage, with a roof.
   Here limbs come off when you take them: a throw that lands tears one off
   (a supers or a knockout can too). A limb on the floor can be picked up
   with the throw button when nobody is in reach, and thrown at them.
   Throw them into the bars for a CAGE SLAM.
   ===================================================================== */
'use strict';
const SKIN_CAGE={t:'NO PARTS RETURNED',sub:'LOCKED IN THE RIB CAGE. THROWS TEAR LIMBS OFF. PICK THEM UP.',win:' WALKS OUT OF THE CAGE',m:'cage',c:['#f0e8d4','#501010']};
const CAGEG=[
 {id:'cage_main',n:'LOCKED IN',sub:'Throw them and an arm comes with you. Throw it back.',timer:75,st:['ribcage'],limbs:1,rip:1},
 {id:'cage_grudge',n:'GRUDGE IN THE CAGE',sub:'You and your opposite. One door. It is locked.',timer:75,st:['ribcage'],limbs:1,rip:1,pair:1},
 {id:'cage_three',n:'THREE PARTS',sub:'Tear three limbs off them and the door opens.',timer:90,st:['ribcage'],limbs:1,rip:1}];
for(const g of CAGEG)PGX[g.id]=g;
const isRip=()=>!!(FT.cfg&&FT.cfg.party&&FT.cfg.party.rip);
const RIPW=['RIPPED OFF','TORN LOOSE','THAT IS MINE NOW','NO PARTS RETURNED','KEEP THE RECEIPT'];
const LIMBHIT=['RETURN TO SENDER','CATCH','ARM MAIL','IT IS YOURS ACTUALLY','SPECIAL DELIVERY'];
/* a landed throw: tear one off */
function limbThrow(f,o){if(!isRip()||o.hp<=0)return;const n=o.lost;sever(o,f,false);
 if(o.lost===n){o.hp=Math.max(0,o.hp-6);pop('NOTHING LEFT TO TAKE',o.x,40*o.sc,o.z,'#ffd94d',1.1);return}
 pop(pick(RIPW),f.x,46*f.sc,f.z,'#ffd94d',1.2);if(FT.cfg.party.id==='cage_three'&&nLost(o.lost)>=3)later(.7,()=>{if(FT.phase==='fight')endRound(f.ix,'THREE PARTS')})}
/* in the cage, health thresholds do not take limbs; you do. The knockout still takes one. */
const limbHitC=limbHit;limbHit=function(att,vic,src,dmg){if(!isRip())return limbHitC(att,vic,src,dmg);if(!vic||vic.lost===undefined)return;
 if(vic.hp<=0&&!vic.koLimb){vic.koLimb=1;sever(vic,att,true);return}
 if(src&&src.super&&!vic.supRip&&att!==vic&&dmg>=8){vic.supRip=1;sever(vic,att,false)}};
/* picking a limb up, throwing it */
const fThinkC=fThink;fThink=function(f,o,I,dt){if(isRip()&&FT.phase==='fight'&&I.th&&!f.holdL&&FT.lim&&(f.st==='idle'||f.st==='walk'||f.st==='run'||f.st==='block')&&Math.hypot(o.x-f.x,o.z-f.z)>15*Math.max(1,o.sc)){
  let best=null,bd=12*Math.max(1,f.sc);for(const L of FT.lim){if(L.rest<1||L.held||L.thrown||L.y<-5)continue;const d=Math.hypot(L.x-f.x,L.z-f.z);if(d<bd){bd=d;best=L}}
  if(best){I.th=false;best.held=f;f.holdL=best;sfx('grab');pop('PICKED UP',f.x,40*f.sc,f.z,'#e8e0cc',.8);
   later(.28,()=>{const L=f.holdL;if(!L)return;f.holdL=null;L.held=null;const t=FT.f[1-f.ix],dx=t.x-f.x,dz=t.z-f.z,l=Math.hypot(dx,dz)||1;
    L.x=f.x+dx/l*6;L.z=f.z+dz/l*6;L.y=(f.y||0)+20*f.sc;L.vx=dx/l*240;L.vz=dz/l*240;L.vy=55;L.rest=0;L.spl=1;L.sx=16;L.sy=3;L.thrown=f;f.yaw=Math.atan2(dx,dz);snd(420,.12,180,'triangle',.06)})}}
 fThinkC(f,o,I,dt)};
const limbTickC=limbTick;limbTick=function(dt){if(!FT.lim){limbTickC(dt);return}
 for(const L of FT.lim)if(L.held){const f=L.held;L.x=f.x+Math.sin(f.yaw)*3*f.sc;L.z=f.z+Math.cos(f.yaw)*3*f.sc;L.y=(f.y||0)+19*f.sc;L.rx=.4;L.ry=f.yaw;L.rest=1}
 limbTickC(dt);const S=FT.stage;
 /* a walled arena keeps its limbs: they bounce off the bars */
 if(S.edge&&S.edge.every(e=>e)&&!S.r)for(const L of FT.lim){if(L.held)continue;if(Math.abs(L.x)>S.hx){L.x=Math.sign(L.x)*S.hx;L.vx*=-.4}if(Math.abs(L.z)>S.hz){L.z=Math.sign(L.z)*S.hz;L.vz*=-.4}}
 for(const L of FT.lim){if(!L.thrown)continue;if(L.rest){L.thrown=null;continue}const o=FT.f[1-L.thrown.ix];
  if(o.st!=='ko'&&o.st!=='out'&&FT.phase==='fight'&&Math.hypot(L.x-o.x,L.z-o.z)<10*o.sc&&L.y<(o.y||0)+40*o.sc){const g=o.guard&&o.y<1;
   if(g){o.hp=Math.max(1,o.hp-1);pop('BLOCKED',o.x,30*o.sc,o.z,'#a8f0ff',.8);sfx('gi')}
   else{o.hp=Math.max(0,o.hp-8);o.st='hit';o.stun=.42;o.t=0;o.mv=null;o.flash=.14;o.kx=L.vx*.25;o.kz=L.vz*.25;gore(o,o.x,16*o.sc,o.z,L.vx/240,L.vz/240,8,false);pop(pick(LIMBHIT),o.x,36*o.sc,o.z,'#ffd94d',1.1);sfx('hit');FT.hstop=Math.max(FT.hstop,.06);
    const a=L.thrown;a.meter=Math.min(100,a.meter+8)}
   L.vx*=-.25;L.vz*=-.25;L.vy=40;L.thrown=null}}};
/* the bars: a hard landing against them is a CAGE SLAM */
const edgesC=edges;edges=function(f,S){const x0=f.x,z0=f.z,sp=Math.hypot(f.kx||0,f.kz||0);edgesC(f,S);
 if(S.id==='ribcage'&&FT.phase==='fight'&&(f.st==='air'||f.st==='hit'||f.st==='stag')&&sp>110&&(Math.abs(f.x-x0)>.3||Math.abs(f.z-z0)>.3)&&!(f.slamT>FT.clk)){f.slamT=FT.clk+.8;
  f.hp=Math.max(0,f.hp-5);f.flash=.12;FT.shake=Math.max(FT.shake||0,9);spark(f.x,14*f.sc,f.z,0,1,16,'#ffe9a0',1.2);pop('CAGE SLAM',f.x,40*f.sc,f.z,'#ffffff',1.2);snd(90,.4,50,'square',.12);snd(1600,.08,800,'sawtooth',.04);
  if(typeof crowdHit==='function')crowdHit(1)}};
/* the CPU knows the cage, roughly: it throws more and goes for the limbs */
const partyAiC=partyAi;partyAi=function(f,o,I){I=partyAiC(f,o,I);if(!isRip()||f.holdL)return I;const d=Math.hypot(o.x-f.x,o.z-f.z),busy=I.x||I.y||I.b||I.s1||I.s2||I.su||I.g||I.cmb;
 if(d<13*Math.max(1,o.sc)&&!busy&&Math.random()<.03){I.th=true;return I}
 if(d>24&&FT.lim&&!busy){let best=null,bd=40;for(const L of FT.lim){if(L.rest<1||L.held||L.thrown)continue;const k=Math.hypot(L.x-f.x,L.z-f.z);if(k<bd){bd=k;best=L}}
  if(best){const dx=best.x-f.x,dz=best.z-f.z,l=Math.hypot(dx,dz)||1;I.wx=dx/l;I.wz=dz/l;if(l<9)I.th=true}}return I};
const partyHudC=partyHud;partyHud=function(){partyHudC();if(!isRip())return;const id=FT.cfg.party.id,cx=VW/2;
 ctext(id==='cage_three'?'TEAR THREE OFF THEM':'THROWS TEAR LIMBS OFF',52,1,'#e8e0cc','#0c0814');
 for(const f of FT.f)if(f.holdL)(f.ix?rtext:text)('HOLDING A LIMB',f.ix?VW-12:12,VH-74,1,'#ffd94d','#0c0814')};

/* ---------- THE RIB CAGE ---------- */
{const S={id:'ribcage',t:'RIB CAGE',n:'THE RIB CAGE',side:'PL',sub:'A steel cage built like a giant rib cage, with a lid. One door. It is locked from outside.',hx:54,hz:46,edge:[1,1,1,1],out:'RING OUT',ppl:1};S.ix=STG.length;STG.push(S);STX.ribcage=S}
Object.assign(SLOOK,{ribcage:{tex:'metal',fc:[.86,.8,.78],skirt:'#2a2426',gnd:'#0a0808',gy:4,wall:['#3a3236','#8a8088',6,2],L:[[.25,.95,.3],[1,.88,.8],[.36,.3,.34]],fog:['#120a0c',260,900]}});
Object.assign(DECO,{
 ribcage(b,s,gy,far){const bone='#e8e0cc',bone2='#fff8e8',W=s.hx+8,H=74;
  /* the ribs: arches over the floor, front to back, and the spine along the top */
  for(let k=0;k<7;k++){const z=-s.hz+4+k*(s.hz*2-8)/6;for(let i=0;i<14;i++){const a0=Math.PI*i/14,a1=Math.PI*(i+1)/14,x0=Math.cos(a0)*W,y0=Math.sin(a0)*H,x1=Math.cos(a1)*W,y1=Math.sin(a1)*H,mx=(x0+x1)/2,my=(y0+y1)/2,l=Math.hypot(x1-x0,y1-y0);
   b.xf(mx,my,z,0,0,Math.atan2(y1-y0,x1-x0)).box(0,0,0,l+.6,2.6,2.6,bone,bone2).rst()}}
  for(let k=0;k<16;k++){const z=-s.hz-6+k*(s.hz*2+12)/15;b.box(0,H+2,z,5,4,4.4,bone,bone2);b.box(0,H+5,z,1.6,4,1.6,bone)}
  /* the cage: bars all round, three bands, the door at the front */
  for(const sz of[-1,1])for(let x=-s.hx;x<=s.hx;x+=6)b.box(x,30,sz*(s.hz+1.5),.7,60,.7,'#5a5258');
  for(const sx of[-1,1])for(let z=-s.hz;z<=s.hz;z+=6)b.box(sx*(s.hx+1.5),30,z,.7,60,.7,'#5a5258');
  for(const y of[20,40,60]){for(const sz of[-1,1])b.box(0,y,sz*(s.hz+1.5),s.hx*2+3,1,1,'#6a6268');for(const sx of[-1,1])b.box(sx*(s.hx+1.5),y,0,1,1,s.hz*2+3,'#6a6268')}
  b.box(0,24,s.hz+2.4,16,46,1.2,'#3a3236','#6a6268');b.box(5,26,s.hz+3.4,3,3,1.4,'#c8a030');
  /* the lid */
  for(let x=-s.hx;x<=s.hx;x+=9)b.box(x,61,0,.7,.7,s.hz*2+3,'#5a5258');
  /* outside: bleachers, chains, a floor of black */
  for(const sz of[-1,1])for(let r=0;r<4;r++)b.box(0,3+r*7,sz*(s.hz+18+r*9),s.hx*2+30,2,8,'#241c1e','#3a2e30');
  for(let i=0;i<6;i++){const x=-s.hx+8+i*(s.hx*2-16)/5;b.cyl(x,100,-s.hz-30,.5,.5,60,4,'#6a6268')}
  b.box(0,150,0,900,6,900,'#080606','#100c0c');
  far(14,190,300,(x,z,r)=>b.box(x,-gy+20,z,12+r()*10,40+r()*60,12+r()*10,'#1a1214','#2a1e20'))}});
Object.assign(LIFE,{
 ribcage(H){const{s,gy,t}=H;
  /* one bulb on a cord, swinging, and its pool of light; sparks where the bars weld */
  const sw=Math.sin(t*1.4)*6;H.sp(sw,56,0,10,[1,.9,.7],.9,true);H.sp(sw*.4,1.2,0,60,[1,.9,.7],.16,true);
  for(let i=0;i<4;i++){const u=(t*.9+i*.25)%1,x=(i%2?1:-1)*(s.hx+1.5),z=-s.hz+((i*37)%90);H.sp(x,20+(1-u)*20,z,1.5+2*(1-u),[1,.8,.4],1-u,true)}
  H.sign(['NO PARTS RETURNED'],'#401010','#f0e8d4',0,44,-s.hz-40,60,10,0,0,512,64);H.sign(['EXIT'],'#1a6a2a','#ffffff',0,50,s.hz+3,12,4,3.1416,0,128,48);
  H.who('mort',0,0,s.hz+12,3.1416,'idle');H.who('marcus',-30,10,s.hz+27,3.1416,'idle');H.who('trish',24,10,s.hz+27,3.1416,'idle');H.who('vexa',0,17,-s.hz-36,0,'idle');H.who('beef',-20,10,-s.hz-27,0,'idle');H.who('glenn',30,10,-s.hz-27,0,'idle')}});
Object.assign(SHZ,{ribcage:['THE CAGE RATTLES',()=>hzDrops('rock',5,{d:6})]});
