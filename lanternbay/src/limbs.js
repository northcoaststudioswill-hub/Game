/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — limbs come off. All new for this game.
   On in PAY-PER-LIMB always, and anywhere else with Options: LIMBS COME OFF.
   A fighter loses a limb as their health passes 70%, 45% and 20%, another
   at the knockout, and one to every saw. At most one leg goes before the
   knockout. No arm: hits land softer (a fifth or so each). No leg: a hop,
   about a quarter slower. Stumps bleed (a little health, never the last).
   The weapon goes with the weapon arm. lost is a bitmask: 1 left arm,
   2 right arm, 4 left leg, 8 right leg (a number, so the KO replay keeps it).
   ===================================================================== */
'use strict';
const LIMBW=['THERE GOES AN ARM','DISARMED','LEG DAY IS OVER','THEY NEEDED THAT','NOT THE GOOD ARM','HOP IT OFF','WALK IT OFF. CAN\'T.','THAT WAS LOAD BEARING'];
const LIMBK=['FATALITY? NO. ACCOUNTING.','EVERYTHING MUST GO','SOME ASSEMBLY REQUIRED'];
const nLost=v=>(v&1)+(v>>1&1)+(v>>2&1)+(v>>3&1);
function limbsWanted(cfg){return !!((cfg.party&&cfg.party.limbs)||(SET.limbs&&cfg.mode!=='train'))}
function stumpDraw(f,s){const G=GORE(f.ch);mPush();mS(s*1.3,s*.9,s*1.3);mT(0,-.4,0);draw(MESH.cube,{c:hex(G[0])});mPop()}
/* where on the body a limb starts, in the world */
function limbAt(v,bit){if(bit===16){const ly=v.st==='ko'||v.st==='lose'||v.finCrawl,b=v.yaw+(v.finCrawl?0:3.1416);return ly?[v.x+Math.sin(b)*13*v.sc,(v.y||0)+2*v.sc,v.z+Math.cos(b)*13*v.sc]:[v.x,(v.y||0)+(HIP+2.4+7)*v.sc,v.z]}const sc=v.sc,arm=bit<4,sd=bit===1||bit===4?-1:1,w=(FM[v.ch.id].w||1),off=(arm?5.6:2.1)*w*sc*sd,y=(v.y||0)+(arm?HIP+2.4+4.2:HIP)*sc,
 cx=Math.cos(v.yaw),cz=-Math.sin(v.yaw);return[v.x+cx*off,y,v.z+cz*off]}
function sever(v,att,ko){let C=[1,2,4,8].filter(b=>!(v.lost&b));if(!ko&&(v.lost&12))C=C.filter(b=>b<4);if(!C.length)return;
 /* the first one is usually an arm */
 const bit=nLost(v.lost)===0&&!ko&&Math.random()<.7?C.filter(b=>b<4)[(Math.random()*C.filter(b=>b<4).length)|0]||C[0]:C[(Math.random()*C.length)|0];
 v.lost|=bit;v.bleedT=0;const[x,y,z]=limbAt(v,bit),dx=v.x-(att?att.x:v.x-1),dz=v.z-(att?att.z:v.z),l=Math.hypot(dx,dz)||1;
 FT.lim.push({bit,ch:v.ch,sc:v.sc,x,y,z,vx:dx/l*R(40,75)+R(-15,15),vy:R(90,140),vz:dz/l*R(40,75)+R(-15,15),rx:0,ry:v.yaw,sx:R(6,11)*(Math.random()<.5?-1:1),sy:R(-4,4),rest:0,spl:0,wpn:bit===2?v.ch.wpn:null});
 gore(v,x,y,z,dx/l,dz/l,22,true);gore(v,x,y,z,-dx/l,-dz/l,8,false);FT.hstop=Math.max(FT.hstop,.09);FT.shake=Math.max(FT.shake||0,7);
 snd(160,.25,60,'sawtooth',.12);snd(900,.06,0,'square',.05);
 pop(ko?pick(LIMBK):pick(LIMBW),v.x,40*v.sc,v.z,'#ff4a4a',1.3);if(typeof crowdHit==='function')crowdHit(1)}
function limbHit(att,vic,src,dmg){if(!vic||vic.lost===undefined)return;const n=nLost(vic.lost),g=FT.cfg.party?FT.cfg.party.id:'';
 if(g==='ppl_first'){if(att!==vic&&(dmg>=11||vic.st==='air'||vic.hp<=0)&&!FT.firstOff){FT.firstOff=1;sever(vic,att,false);later(.5,()=>{if(FT.phase==='fight')endRound(att.ix,'FIRST LIMB')})}return}
 if(vic.hp<=0){if(!vic.koLimb){vic.koLimb=1;sever(vic,att,true)}return}
 if(src&&src.obj==='saw'&&n<3){sever(vic,null,false);return}
 const T=[.7,.45,.2];if(n<3&&vic.hp/vic.max<T[n])sever(vic,att,false)}
/* flying limbs, and the stumps */
function limbTick(dt){if(!FT.limbs||!FT.lim)return;const S=FT.stage;
 for(const L of FT.lim){if(L.rest>=1)continue;L.vy-=330*dt;L.x+=L.vx*dt;L.y+=L.vy*dt;L.z+=L.vz*dt;
  if(L.rest){L.rx+=(1.5708-L.rx)*Math.min(1,dt*8);L.vx*=.9;L.vz*=.9}else{L.rx+=L.sx*dt;L.ry+=L.sy*dt}
  const fl=1.6*L.sc;if(L.y<=fl&&inFloor(S,L.x,L.z,0)){L.y=fl;if(!L.spl){L.spl=1;for(let i=0;i<4;i++)FT.fx.push({k:'b',x:L.x,y:2,z:L.z,vx:R(-30,30),vy:R(10,40),vz:R(-30,30),t:.9,t0:.9,c:GORE(L.ch)[0],s:R(2,3.4),dec:SET.blood===0?0:GORE(L.ch)[2]})}
   if(Math.abs(L.vy)>40){L.vy*=-.32;L.vx*=.6;L.vz*=.6;L.sx*=.5}else{L.vy=0;L.rest=Math.min(1,(L.rest||0)+dt*2.5)}}
  if(L.y<-260)L.rest=1}
 if(FT.phase!=='fight'&&FT.phase!=='ko')return;
 for(const f of FT.f){if(!f.lost)continue;f.bleedT=(f.bleedT||0)-dt;if(f.bleedT<=0){f.bleedT=.38;const n=nLost(f.lost);
   for(const b of[1,2,4,8,16])if(f.lost&b){const[x,y,z]=limbAt(f,b);if(f.st!=='ko'||Math.random()<.4)gore(f,x,y,z,R(-1,1),R(-1,1),2,false)}
   if(FT.phase==='fight'&&f.hp>1)f.hp=Math.max(1,f.hp-.15*n)}}}
function limbDraw(){if(!FT.lim)return;for(const L of FT.lim){if(L.y<-250)continue;const M=FM[L.ch.id],w=M.w||1;mPush();mT(L.x,L.y,L.z);mRY(L.ry);mRX(L.rx);mS(L.sc);
  if(L.bit===16){mT(0,-1,0);if(M.hs&&M.hs!==1)mS(M.hs);draw(M.head);mPop();continue}
  stumpDraw({ch:L.ch},L.bit<4?1.2:1.5);
  if(L.bit<4){mT(0,0,0);draw(M.uarm);mT(0,-3,0);draw(M.farm);if(L.wpn&&WM[L.wpn]){mT(0,-2.9,0);mRX(.2);draw(WM[L.wpn])}}
  else{draw(M.thigh);mT(0,-THIGH,0);draw(M.shin)}mPop()}}
/* hooks: the round starts whole; the limbs move with the fight */
const roundReset9=roundReset;roundReset=function(){roundReset9();FT.limbs=limbsWanted(FT.cfg);FT.lim=[];FT.firstOff=0;const st=FT.cfg.party&&FT.cfg.party.start||0;for(const f of FT.f){f.lost=st;f.bleedT=0;f.koLimb=0;f.nowpn=false}};
const fightUpdate9=fightUpdate;fightUpdate=function(dt){fightUpdate9(dt);if(FT.phase!=='replay')limbTick(Math.min(dt,.05))};
