/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — NO PARTS RETURNED, in THE RIB CAGE
   All new for this game. Pick your fighter (a second player can join),
   then a normal match locked in a cage built like a giant rib cage.
   Every limb has its own health: hits wear it down (low hits the legs,
   high hits the arms) and when it runs out it comes off. Landed throws
   tear one off. Both legs gone and you crawl. Limbs on the floor can be
   picked up and thrown. Knock them hard into the bars for a CAGE SLAM.
   At match point the winner gets NO REFUNDS: a finisher, three to pick.
   ===================================================================== */
'use strict';
const isRip=()=>!!(FT.cfg&&FT.cfg.mode==='cage');
const LHP=34,BI={1:0,2:1,4:2,8:3};
const RIPW=['RIPPED OFF','TORN LOOSE','THAT IS MINE NOW','NO PARTS RETURNED','KEEP THE RECEIPT'];
const BUSTW=['BUSTED','SNAPPED CLEAN OFF','THAT WAS LOAD BEARING','IT CAME OFF IN MY HAND','OUT OF WARRANTY','DETACHED','LEG DAY IS OVER','PUT IT ON MY TAB'];
const LIMBHIT=['RETURN TO SENDER','CATCH','ARM MAIL','IT IS YOURS ACTUALLY','SPECIAL DELIVERY'];
const limbsWantedC=limbsWanted;limbsWanted=function(cfg){return cfg.mode==='cage'||limbsWantedC(cfg)};
/* take one particular limb off */
function severBit(v,att,bit,word){if(!bit||(v.lost&bit))return;v.lost|=bit;if(isRip()&&G.cage){const k=1-v.ix;if(bit===16)G.cage.heads[k]++;else G.cage.limbs[k]++}v.bleedT=0;const[x,y,z]=limbAt(v,bit),dx=v.x-(att?att.x:v.x-1),dz=v.z-(att?att.z:v.z),l=Math.hypot(dx,dz)||1;
 FT.lim.push({bit,ch:v.ch,sc:v.sc,x,y,z,vx:dx/l*R(40,85)+R(-20,20),vy:R(100,160),vz:dz/l*R(40,85)+R(-20,20),rx:0,ry:v.yaw,sx:R(6,12)*(Math.random()<.5?-1:1),sy:R(-4,4),rest:0,spl:0,wpn:bit===2?v.ch.wpn:null});
 if(bit===2)v.nowpn=true;
 gore(v,x,y,z,dx/l,dz/l,30,true);gore(v,x,y,z,-dx/l,-dz/l,14,true);gore(v,x,y,z,0,0,10,false);FT.hstop=Math.max(FT.hstop,.1);FT.shake=Math.max(FT.shake||0,9);
 snd(160,.25,60,'sawtooth',.12);snd(900,.06,0,'square',.05);snd(70,.3,40,'square',.1);
 if(word!==null)pop(word||pick(BUSTW),v.x,42*v.sc,v.z,'#ff4a4a',1.3);if(typeof crowdHit==='function'&&!FT.fin)crowdHit(0)}
const leftOf=(v,pref)=>{const C=[1,2,4,8].filter(b=>!(v.lost&b));if(!C.length)return 0;const P=pref?C.filter(b=>pref.includes(b)):[];return pick(P.length?P:C)};
/* the cage's limb rules: every limb has health; the KO takes one; no thresholds, no saws */
const limbHitC=limbHit;limbHit=function(att,vic,src,dmg){if(!isRip())return limbHitC(att,vic,src,dmg);if(!vic||vic.lost===undefined||att===vic)return;
 const m=FT.curM||{},dx=vic.x-att.x,dz=vic.z-att.z,l=Math.hypot(dx,dz)||1;
 /* more blood on every hit */
 gore(vic,vic.x,(m.lv==='L'?5:m.lv==='H'?17:12)*vic.sc+(vic.y||0),vic.z,dx/l,dz/l,4+Math.round(dmg*.8),dmg>=10);
 if(vic.hp<=0){if((vic.lost&15)!==15){severBit(vic,att,leftOf(vic),pick(['SOME ASSEMBLY REQUIRED','RUNNING ON NOTHING','THAT ONE WAS FREE','NOTHING LEFT TO PAY WITH']));if((vic.lost&15)===15)later(.4,()=>pop('NOTHING LEFT. FINISH IT.',vic.x,44*vic.sc,vic.z,'#ffd94d',1.5))}return}
 const legs=m.lv==='L'?.85:m.lv==='H'?.12:m.kick?.6:.35,want=Math.random()<legs?[4,8]:[1,2];let C=want.filter(b=>!(vic.lost&b));if(!C.length)C=[1,2,4,8].filter(b=>!(vic.lost&b));if(!C.length)return;
 C.sort((a,b)=>vic.ld[BI[b]]-vic.ld[BI[a]]);const bit=Math.random()<.7?C[0]:pick(C),k=BI[bit];vic.ld[k]+=dmg*(src&&src.super?1.6:1);
 if(vic.ld[k]>=LHP){severBit(vic,att,bit);if((vic.lost&12)===12)later(.5,()=>pop('NOW CRAWL',vic.x,34*vic.sc,vic.z,'#ffd94d',1.2))}
 else if(vic.ld[k]>=LHP*.55){const[x,y,z]=limbAt(vic,bit);gore(vic,x,y,z,dx/l,dz/l,6,false);if(!vic.crk||vic.crk[k]!==1){vic.crk=vic.crk||[];vic.crk[k]=1;pop('CRACK',x,y+10,z,'#ffb0a0',.7);snd(1200,.05,300,'square',.06)}}};
/* which move hit: limbHit wants to know high, mid or low */
const resolveHitC=resolveHit;resolveHit=function(att,vic,m,src){FT.curM=m;const pre=vic.lost,r=resolveHitC(att,vic,m,src);if(isRip()&&r==='hit'&&(pre&15)===15&&vic.hp>0){vic.hp=0;pop('KILLED',vic.x,40*vic.sc,vic.z,'#ff2020',1.5)}if(isRip()&&vic.hp<=0&&(pre&15)!==15){vic.hp=1;vic.red=Math.max(vic.red,1)}return r};
/* in the cage the only way to die is with nothing left attached */
function cageFloor(f){if(!isRip()||f.hp>0||(f.lost&15)===15||FT.phase!=='fight')return;f.hp=1;severBit(f,null,leftOf(f))}
const endRoundC=endRound;endRound=function(win,text){if(isRip()){if(text==='K.O.'||text==='PERFECT')text='KILLED';
  else if(text==='TIME UP'){const[a,b]=FT.f,la=nLost(a.lost),lb=nLost(b.lost);win=la!==lb?(la<lb?0:1):(Math.abs(a.hp/a.max-b.hp/b.max)<.001?-1:a.hp/a.max>b.hp/b.max?0:1)}}endRoundC(win,text)};
/* more of everything in the cage */
const goreC=gore;gore=function(vic,x,y,z,dx,dz,n,big){goreC(vic,x,y,z,dx,dz,isRip()?Math.round(n*1.6):n,big)};
HK.reset.push(function(){if(isRip()){for(const f of FT.f){if(!f.cageX){f.cageX=1;f.max*=3}f.hp=f.red=f.max}if(FT.timer>0)FT.timer=Math.max(FT.timer,180)}FT.fin=null;FT.finChk=0;FT.finDone=0;for(const f of FT.f){f.ld=[0,0,0,0];f.crk=null;f.supRip=0;f.holdL=null;f.finCrawl=0;f.finY=0;f._spin=0}});
/* a landed throw: tear one off, arms first */
function limbThrow(f,o){if(!isRip()||o.hp<=0)return;const b=leftOf(o,[1,2]);if(!b){o.hp=Math.max(0,o.hp-6);pop('NOTHING LEFT TO TAKE',o.x,40*o.sc,o.z,'#ffd94d',1.1);return}
 severBit(o,f,b,pick(RIPW));if((o.lost&12)===12)later(.5,()=>pop('NOW CRAWL',o.x,34*o.sc,o.z,'#ffd94d',1.2))}
/* picking a limb up, throwing it */
const fThinkC=fThink;fThink=function(f,o,I,dt){if(isRip()&&FT.phase==='fight'&&I.th&&!f.holdL&&FT.lim&&(f.lost&3)!==3&&(f.st==='idle'||f.st==='walk'||f.st==='run'||f.st==='block')&&Math.hypot(o.x-f.x,o.z-f.z)>15*Math.max(1,o.sc)){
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
const edgesC=edges;edges=function(f,S){const x0=f.x,z0=f.z,sp=Math.hypot(f.kx||0,f.kz||0);edgesC(f,S);cageFloor(f);
 if(S.id==='ribcage'&&FT.phase==='fight'&&(f.st==='air'||f.st==='hit'||f.st==='stag')&&sp>110&&(Math.abs(f.x-x0)>.3||Math.abs(f.z-z0)>.3)&&!(f.slamT>FT.clk)){f.slamT=FT.clk+.8;
  f.hp=Math.max(0,f.hp-5);cageFloor(f);f.flash=.12;FT.shake=Math.max(FT.shake||0,9);spark(f.x,14*f.sc,f.z,0,1,16,'#ffe9a0',1.2);gore(f,f.x,14*f.sc,f.z,-Math.sign(f.x),0,10,true);pop('CAGE SLAM',f.x,40*f.sc,f.z,'#ffffff',1.2);snd(90,.4,50,'square',.12);snd(1600,.08,800,'sawtooth',.04);
  if(typeof crowdHit==='function')crowdHit(1)}};
/* the CPU knows the cage, roughly: it throws more, sweeps the legs, goes for limbs on the floor */
const readCtlC=readCtl;readCtl=function(f,o,dt){const I=readCtlC(f,o,dt);if(isRip()&&(f.lost&15)===15&&FT.phase==='fight'){const N=NOIN();N.wx=I.wx*.5;N.wz=I.wz*.5;return N}if(!isRip()||f.ctl.type!=='cpu'||FT.phase!=='fight'||f.holdL)return I;const d=Math.hypot(o.x-f.x,o.z-f.z),busy=I.x||I.y||I.b||I.s1||I.s2||I.su||I.g||I.cmb||I.th;
 if(d<13*Math.max(1,o.sc)&&!busy&&Math.random()<.04){I.th=true;return I}
 if(d>24&&FT.lim&&!busy&&(f.lost&3)!==3){let best=null,bd=40;for(const L of FT.lim){if(L.rest<1||L.held||L.thrown)continue;const k=Math.hypot(L.x-f.x,L.z-f.z);if(k<bd){bd=k;best=L}}
  if(best){const dx=best.x-f.x,dz=best.z-f.z,l=Math.hypot(dx,dz)||1;I.wx=dx/l;I.wz=dz/l;if(l<9)I.th=true}}return I};
/* crawling with no legs; the finisher's poses */
const fPoseC=fPose;fPose=function(f,S){const P=fPoseC(f,S);if(!f.lost&&!f.finY&&!f.finCrawl)return P;const t=S.t;
 if(((f.lost&12)===12&&(f.st==='idle'||f.st==='walk'||f.st==='run'||f.st==='block'||f.st==='win'||f.st==='lose'||f.st==='hit'||f.st==='stag'||f.st==='throw'||f.st==='atk'))||f.finCrawl){const g=Math.sin(t*9);
  ov(P,1,{rp:1.3,cx:.15,hx:-.9,tw:0,hy:0,rsx:2.6+.6*g,lsx:2.6-.6*g,re:.3+.3*Math.max(0,-g),le:.3+.3*Math.max(0,g),rsz:.25,lsz:.25,sq:0})}
 if(f.finY){const u=clamp((FT.clk-f.finY)/.35,0,1),k=u<.4?u/.4:1-(u-.4)/.6;ov(P,1,{rsx:1.6-1.9*k,lsx:1.6-1.9*k,re:.3,le:.3,cx:-.35*k,hx:-.3*k,rsz:.3,lsz:.3})}
 return P};
/* wounds: the more a limb or the body has taken, the more it shows */
function wound(f,x,y,z,a,b,c){if(SET.blood===0)return;const G=GORE(f.ch);mPush();mT(x,y,z);mS(a,b,c);draw(MESH.cube,{c:hex(G[0])});mPop()}
function rigW(f,k,arm){const v=Math.min(1,f.ld[k]/LHP);if(v<.25)return;const s=.9+1.5*v;wound(f,0,-1.5,arm?1.38:1.68,s*.9,s,.3);if(v>.55)wound(f,arm?1.32:1.52,-2,0,.3,s*.8,s*.8);if(v>.8)wound(f,0,-2.6,arm?-1.38:-1.68,s*.8,s*.6,.3)}
function rigC(f){if(!f.max)return;const v=1-f.hp/f.max;if(v<.22)return;const s=1+2.2*v;wound(f,1.9,2.6,2.75,s,s*.8,.3);if(v>.45)wound(f,-2.2,3.5,2.75,s*.8,s*.7,.3);if(v>.65){wound(f,-.4,1.2,2.75,s*1.2,s*.5,.3);wound(f,1.2,2.5,-2.75,s,s,.3)}if(v>.85)wound(f,0,4.6,2.75,s*1.4,.6,.3)}

/* ---------- NO REFUNDS: the finisher at match point ---------- */
const FINW={tear:'PARTED OUT',spin:'CLEARANCE SALE',stomp:'EVERYTHING MUST GO',sig:''};
function fountain(v,n){const x=v.x,z=v.z,y=(v.y||0)+8*v.sc;for(let i=0;i<n;i++){const a=R(0,6.28);gore(v,x,y,z,Math.sin(a),Math.cos(a),6,true)}
 const G=GORE(v.ch);if(SET.blood!==0)for(let i=0;i<40;i++)FT.fx.push({k:'b',x,y,z,vx:R(-40,40),vy:R(90,200),vz:R(-40,40),t:1.4,t0:1.4,c:G[0],s:R(2,4),dec:G[2]})}
function finStart(k){const F=FT.fin;F.k=k;FT.finK=k;F.st='go';F.t=0;FT.slow=0;const W=FT.f[F.w],L=FT.f[1-F.w];announce('NO REFUNDS',1.2);sfx('sup');snd(55,.8,30,'sawtooth',.12);
 W.st='idle';W.t=0;L.lost=L.lost||0;F.steps=[];const go=(t,fn)=>F.steps.push([t,fn]);let T=.55;
 const near=()=>{const dx=L.x-W.x,dz=L.z-W.z,l=Math.hypot(dx,dz)||1;W.yaw=Math.atan2(dx,dz);return[dx/l,dz/l,l]};
 F.walk=1;
 if(k==='tear'){for(const b of[4,8])if(!(L.lost&b)){go(T,()=>{F.walk=0;W.finY=FT.clk;severBit(L,W,b,b===4?'ONE LEG':'THE OTHER LEG')});T+=.4}
  go(T,()=>{L.finCrawl=1;L.st='lose';L.t=0;pop('CRAWL',L.x,30*L.sc,L.z,'#ffd94d',1.4);F.crawl=1});T+=1.5;go(T,()=>{F.crawl=0;F.walk=1});T+=.5;
  for(const b of[1,2])if(!(L.lost&b)){go(T,()=>{F.walk=0;W.finY=FT.clk;severBit(L,W,b,b===1?'AN ARM':'THE WEAPON ARM')});T+=.4}
  go(T,()=>{F.walk=0;W.finY=FT.clk;severBit(L,W,16,'AND THE HEAD')});T+=.5}
 else if(k==='spin'){go(T,()=>{F.walk=0;F.spin=1});T+=1.3;go(T,()=>{F.spin=0;W._spin=0;for(const b of[1,2,4,8,16])if(!(L.lost&b))severBit(L,W,b,null);pop('ALL OF IT',L.x,40*L.sc,L.z,'#ff4a4a',1.4)});T+=.3}
 else if(k==='sig'){const armed=!(W.lost&2)&&HITX[W.ch.wpn],WD=armed?HITX[W.ch.wpn]:(typeof HITW!=='undefined'&&HITW.length?HITW:['WHAM','THUD','BOOT']);FINW.sig=pick(WD)+'!';
  for(let i=0;i<2;i++){go(T,()=>{F.walk=0;W.finY=FT.clk;gore(L,L.x,10*L.sc,L.z,R(-1,1),R(-1,1),8,true);pop(pick(WD),L.x+R(-6,6),36*L.sc,L.z,'#ffd94d',1);snd(140,.15,60,'square',.1);FT.shake=8});T+=.42}
  go(T,()=>{W.finY=FT.clk;severBit(L,W,16,null);const H=FT.lim[FT.lim.length-1],dx=L.x-W.x,dz=L.z-W.z,l=Math.hypot(dx,dz)||1;if(H&&H.bit===16){H.vx=dx/l*170;H.vz=dz/l*170;H.vy=300;H.sx=14}pop(FINW.sig,L.x,48*L.sc,L.z,'#ff4a4a',1.6);FT.shake=16;snd(60,.6,30,'sawtooth',.14)});T+=.6;
  go(T,()=>{const q=W.ch.q&&W.ch.q.length>1?pick(W.ch.q.slice(1)):null;if(q)pop(q,W.x,58*W.sc,W.z,'#ffffff',2.4)});T+=.2}
 else{go(T,()=>{F.walk=0;F.jump=FT.clk;F.jx=W.x;F.jz=W.z;snd(300,.3,900,'triangle',.08)});T+=.6;go(T,()=>{F.jump=0;W.y=0;FT.shake=16;snd(50,.5,30,'square',.16);for(const b of[1,2,4,8,16])if(!(L.lost&b))severBit(L,W,b,null);pop('FLATTENED',L.x,40*L.sc,L.z,'#ff4a4a',1.4);fountain(L,8)});T+=.3}
 go(T,()=>{fountain(L,6);FT.shake=12;announce(FINW[k],2.2);pop(W.ch.n+' TOOK EVERYTHING',W.x,50*W.sc,W.z,'#ffd94d',2);if(typeof crowdHit==='function')crowdHit(1);snd(40,1,20,'sawtooth',.14)});T+=2;
 go(T,()=>{L.finCrawl=0;L.st='ko';FT.fin=null;FT.finDone=1;FT.pt=1.4;W.st='win';W.t=0});F.near=near}
function finTick(dt){const F=FT.fin;F.t+=dt;FT.pt=0;const W=FT.f[F.w],L=FT.f[1-F.w];
 {const S=FT.stage,m=16*L.sc,tx=clamp(L.x,-S.hx+m,S.hx-m),tz=clamp(L.z,-S.hz+m,S.hz-m),k=Math.min(1,dt*3);if(!F.crawl){L.x+=(tx-L.x)*k;L.z+=(tz-L.z)*k}}
 if(F.st==='wait'){const c=W.ctl;let k=null;if(c.type==='dev'&&c.dev){const p=c.dev.pr;k=p.x?'tear':p.y?'spin':p.b?'stomp':p.a||p.rb?'sig':null}else if(F.t>1)k=c.pick||pick(['tear','spin','stomp','sig']);
  if(k)finStart(k);else if(F.t>4){FT.fin=null;FT.finDone=1;FT.pt=1.2;pop('SPARED. FOR NOW.',L.x,40*L.sc,L.z,'#a8f0ff',1.4)}return}
 const[ux,uz,l]=F.near();if(F.walk&&l>9*W.sc){W.x+=ux*70*dt;W.z+=uz*70*dt;W.st='walk'}else if(W.st==='walk')W.st='idle';
 if(F.crawl){const a=Math.atan2(L.x-W.x,L.z-W.z);L.yaw=a;L.x+=Math.sin(a)*12*dt;L.z+=Math.cos(a)*12*dt;const S=FT.stage;L.x=clamp(L.x,-S.hx+14,S.hx-14);L.z=clamp(L.z,-S.hz+14,S.hz-14);if(Math.random()<dt*6)gore(L,L.x,2,L.z,0,0,2,false)}
 if(F.spin){W._spin=(W._spin||0)+dt*28;if(Math.random()<dt*20)gore(L,L.x,12*L.sc,L.z,R(-1,1),R(-1,1),3,false)}
 {const S=FT.stage;W.x=clamp(W.x,-S.hx+6,S.hx-6);W.z=clamp(W.z,-S.hz+6,S.hz-6)}
 if(F.jump){const u=clamp((FT.clk-F.jump)/.6,0,1);W.y=Math.sin(u*Math.PI)*34;const S=FT.stage;W.x=clamp(lerp(F.jx,L.x-Math.sin(W.yaw)*5,u),-S.hx+6,S.hx-6);W.z=clamp(lerp(F.jz,L.z-Math.cos(W.yaw)*5,u),-S.hz+6,S.hz-6)}
 while(F.steps.length&&F.t>=F.steps[0][0])F.steps.shift()[1]()}
HK.preUpdate.push(function(dt){
 if(FT.on&&isRip()&&FT.phase==='ko'&&!FT.finChk){FT.finChk=1;const w=FT.winner,L=w>=0&&FT.f[1-w];if(L&&(FT.koText==='KILLED'||FT.koText==='BLED OUT')){FT.fin={w,t:0,st:'wait'};if(w===0&&FT.f[0].ctl.type==='dev'){SET.cageKills=(SET.cageKills||0)+1;saveSet()}}}});
HK.update.push(function(dt){if(FT.on&&isRip()&&FT.phase==='fight')for(const f of FT.f)if((f.lost&15)===15&&f.hp>0){f.hp=Math.max(0,f.hp-f.max*.045*Math.min(dt,.05));if(f.hp<=0){f.st='ko';endRound(1-f.ix,'BLED OUT')}}
 if(FT.on&&FT.fin&&FT.phase==='ko'&&!FT.cine&&!(FT.hstop>0)&&!(FT.freeze>0))finTick(Math.min(dt,.05))});
const rpWantedC=rpWanted;rpWanted=function(w){return FT.finDone?false:rpWantedC(w)};
/* the HUD: the rule, a body chart for each fighter, the finisher prompt */
HK.hud.push(function(){if(!isRip()||FT.phase==='replay')return;
 if(FT.phase==='intro'||FT.phase==='fight'&&FT.clk<4)ctext('TAKE ALL FOUR LIMBS. THEN THE KILL.',52,1,'#e8e0cc','#0c0814');
 for(const f of FT.f){if(!f.ld)continue;const x0=f.ix?VW-30:12,y0=VH-104,cb=SET.cb,col=k=>{const b=[1,2,4,8][k];if(f.lost&b)return cb?'#000000':'#3a0a0a';const v=f.ld[k]/LHP;return v<.3?'#e8e0cc':v<.65?(cb?'#ffd94d':'#ffb060'):(cb?'#4a6cff':'#ff4030')};
  r('rgba(8,4,16,.7)',x0-3,y0-3,24,36);r(f.lost&16?'#3a0a0a':'#e8e0cc',x0+7,y0,5,5);r(f.hp/f.max<.4?(cb?'#4a6cff':'#ff4030'):'#e8e0cc',x0+5,y0+6,9,11);r(col(0),x0+1,y0+6,3,10);r(col(1),x0+15,y0+6,3,10);r(col(2),x0+5,y0+18,4,11);r(col(3),x0+10,y0+18,4,11);
  if(f.holdL)(f.ix?rtext:text)('HOLDING A LIMB',f.ix?VW-36:36,y0+12,1,'#ffd94d','#0c0814')}
 const F=FT.fin;if(F&&F.st==='wait'){const W=FT.f[F.w],a=(FT.clk*4|0)%2?1:.7;hx.globalAlpha=a;r('rgba(40,0,0,.85)',VW/2-170,VH/2+24,340,40);hx.globalAlpha=1;ctext('NO REFUNDS',VH/2+28,2,'#ff4a4a','#0c0814');
  ctext(W.ctl.type==='dev'?gp('{x} TEAR  {y} SPIN  {b} STOMP  {a} SIGNATURE',W.ctl.dev):W.ch.n+' IS CHOOSING',VH/2+48,1,'#ffffff','#0c0814')}});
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

/* ---------- the result: who walked out, and what they took ---------- */
HK.reset.push(function(){if(isRip()&&FT.round===1)G.cage={limbs:[0,0],heads:[0,0],fin:[]}});
HK.preUpdate.push(function(){if(isRip()&&G.cage&&FT.fin&&FT.fin.k&&!FT.fin.logged){FT.fin.logged=1;G.cage.fin.push(FT.fin.k==='sig'?'SIGNATURE':FT.fin.k.toUpperCase())}});
HK.result.push(function(){if(G.mode!=='cage'||!G.cage||G.scr!=='result')return;const C=G.cage,w=G.win,cx=VW/2;if(w<0)return;const W=G.p[w].ch,a=Math.min(1,G.t*2);hx.globalAlpha=a;
 r('rgba(40,0,0,.82)',0,40,VW,22);fitText(W.n+' WALKS OUT OF THE CAGE',cx,44,2,VW-20,'#ffd94d','center');
 const pw=Math.min(220,VW*.42),x=VW-pw-10,y=70;r('rgba(8,4,16,.8)',x,y,pw,56);text('NO PARTS RETURNED',x+6,y+4,1,'#a8a0c0');
 for(let i=0;i<2;i++){const yy=y+17+i*12,c=G.p[i].ch;fitText(c.n,x+6,yy,1,pw*.45,PCOL[i]);rtext(C.limbs[i]+(C.limbs[i]===1?' LIMB  ':' LIMBS  ')+C.heads[i]+(C.heads[i]===1?' HEAD':' HEADS'),x+pw-6,yy,1,'#ffffff')}
 if(C.fin.length)fitText('FINISHERS: '+C.fin.join(', '),x+6,y+43,1,pw-12,'#ff7a6b');hx.globalAlpha=1});
