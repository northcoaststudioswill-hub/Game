/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — PARTY
   Two players (or one and the CPU), random fighters, random games,
   first to five. Every game is the fight with one rule bent, on an
   arena that suits it. One round each. Winner takes a point.
   The names lean on the roster's own words where they fit.
   ===================================================================== */
'use strict';
const OPENST=['vault','core','lantern','hall','debate','cellar','slop'];
const PGAMES=[
 {id:'rumble',n:'RANDOM RUMBLE',sub:'Nobody picked. Fight.',timer:45},
 {id:'sudden',n:'ONE HIT',sub:'One hit ends it. Guard something.',timer:30},
 {id:'sumo',n:'PUSHING MATCH',sub:'Nobody gets hurt. Somebody leaves.',timer:40,st:OPENST},
 {id:'supers',n:'SUPER SPAM',sub:'The meter is always full.',timer:45},
 {id:'tiny',n:'TINY TERRORS',sub:'Everyone is very small and very angry.',timer:45,sc:.5},
 {id:'giant',n:'FORTY FEET TALL',sub:'Everyone is enormous. The floor is not.',timer:45,sc:1.5},
 {id:'nuke',n:'NUKE THE DATA CENTER',sub:'One of you is holding it. Hit them and it is theirs.',timer:0,st:['data']},
 {id:'hasbara',n:'HASBARA HOUR',sub:'Both of you are programmed. Left is right.',timer:45},
 {id:'hill',n:'HOLD THE LANTERN',sub:'Stand in the light alone. Eight seconds wins.',timer:60,st:['lantern']},
 {id:'gold',n:'THE HOUSE ALWAYS WINS',sub:'Grab the gold. Get hit and you drop half.',timer:40,st:['cellar']},
 {id:'bleed',n:'BLEED OUT',sub:'You are both dying. Hitting them helps.',timer:0},
 {id:'nonap',n:'NO NAP',sub:'Ruby against Saphhy. Nobody has slept.',timer:45,st:['dogpark'],ch:['ruby','saphhy']},
 {id:'moon',n:'AIR IS FREE',sub:'Hardly any gravity. Everything launches.',timer:45,gk:.3},
 {id:'swap',n:'OPPOSITE DAY',sub:'Every seven seconds you swap bodies.',timer:50,pair:1}];
const PGX={};for(const g of PGAMES)PGX[g.id]=g;
const PT={hold:0,nt:0,imm:0,hill:[0,0],gold:[0,0],coins:[],ct:0,swT:0,swap:false};

/* ---------- the rules, hooked into the fight ---------- */
function partyReset(){const g=FT.cfg.party,[a,b]=FT.f;Object.assign(PT,{hold:Math.random()<.5?0:1,nt:13+Math.random()*5,imm:0,hill:[0,0],gold:[0,0],coins:[],ct:0,swT:7,swap:false,boom:0});
 a.ctl=FT.cfg.ctl[0];b.ctl=FT.cfg.ctl[1];FT.gk=g.gk||1;
 for(const f of FT.f){f.psc=g.sc||1;f.sc=FM[f.ch.id].s*f.psc;if(g.id==='sudden'){f.hp=f.red=1}if(g.id==='hasbara')f.prog=1e9;if(g.id==='supers')f.meter=100}
 announce(g.n,1.4)}
function partyDmg(att,vic,dmg){const g=FT.cfg.party.id;
 if(g==='sumo'||g==='nuke'||g==='gold')return 0;
 if(g==='bleed')att.hp=Math.min(att.max,att.hp+dmg*.8);
 if(g==='sudden')return 999;
 return dmg}
function partyHit(att,vic){const g=FT.cfg.party.id;
 if(g==='sumo'){vic.kx*=2.1;vic.kz*=2.1;if(vic.st==='hit'){vic.kx+=Math.sign(vic.kx)*40;vic.kz+=Math.sign(vic.kz)*40}}
 else if(g==='nuke'){if(PT.hold===att.ix&&PT.imm<=0){PT.hold=vic.ix;PT.imm=.7;pop('YOURS',vic.x,30*vic.sc,vic.z,'#ff4a4a');sfx('gi')}}
 else if(g==='gold'){const n=Math.ceil(PT.gold[vic.ix]/2);if(n>0){PT.gold[vic.ix]-=n;pop('-'+n,vic.x,28*vic.sc,vic.z,'#ff7a6b');for(let i=0;i<Math.min(n,8);i++){const a=Math.random()*6.28,r=10+Math.random()*16,x=vic.x+Math.cos(a)*r,z=vic.z+Math.sin(a)*r;if(inFloor(FT.stage,x,z,5))PT.coins.push({x,z,t:9,v:Math.max(1,(n/Math.min(n,8))|0)})}}}}
/* runs every frame of a live round */
function partyTick(dt){const g=FT.cfg.party.id,[a,b]=FT.f,S=FT.stage;if(PT.imm>0)PT.imm-=dt;
 if(g==='supers'){for(const f of FT.f)if(f.st!=='super')f.meter=Math.min(100,f.meter+dt*45)}
 else if(g==='hasbara'){for(const f of FT.f)f.prog=1e9}
 else if(g==='bleed'){for(const f of FT.f)if(f.hp>0)f.hp=Math.max(0,f.hp-dt*4.5)}
 else if(g==='nuke'){PT.nt-=dt;if(PT.nt<=0&&!PT.boom){PT.boom=1;const v=FT.f[PT.hold];sfx('boom');FT.shake=12;FT.flash=.3;glowFx(v.x,20,v.z,160,'#ffffff',.6);for(let i=0;i<4;i++)ringFx(v.x,1+i*8,v.z,30+i*18,'#ffb040',.6+i*.1);spark(v.x,8,v.z,0,1,44,'#ffb040',1.7);
   v.hp=0;v.st='air';v.vy=190;v.kx=R(-60,60);v.kz=R(-60,60);v.mv=null}}
 else if(g==='hill'){const ia=Math.hypot(a.x,a.z)<17&&a.st!=='ko'&&a.st!=='down',ib=Math.hypot(b.x,b.z)<17&&b.st!=='ko'&&b.st!=='down';PT.own=ia&&!ib?0:ib&&!ia?1:ia&&ib?2:-1;
  if(PT.own===0||PT.own===1){PT.hill[PT.own]+=dt;if(PT.hill[PT.own]>=8){endRound(PT.own,'THE LANTERN IS HELD')}}}
 else if(g==='gold'){PT.ct-=dt;if(PT.ct<=0&&PT.coins.length<14){PT.ct=.55;const a2=Math.random()*6.28,r=Math.random()*(S.r-8);PT.coins.push({x:Math.cos(a2)*r,z:Math.sin(a2)*r,t:12,v:Math.random()<.12?5:1})}
  for(const c of PT.coins){c.t-=dt;for(const f of FT.f)if(c.t>0&&f.st!=='ko'&&f.st!=='down'&&f.st!=='air'&&Math.hypot(f.x-c.x,f.z-c.z)<7.5*Math.max(1,f.sc)){PT.gold[f.ix]+=c.v;c.t=0;sfx('ok');pop('+'+c.v,c.x,14,c.z,'#ffd94d',.5)}}
  PT.coins=PT.coins.filter(c=>c.t>0)}
 else if(g==='swap'){PT.swT-=dt;if(PT.swT<=0){PT.swT=7;PT.swap=!PT.swap;const c=a.ctl;a.ctl=b.ctl;b.ctl=c;a.buf=b.buf=null;sfx('zap');FT.flash=.12;announce('SWAP!',.7);for(const f of FT.f){glowFx(f.x,12,f.z,50,'#ffffff',.3);ringFx(f.x,2,f.z,22,'#ffd94d',.4)}}}}
/* who is ahead when the clock runs out */
function partyScore(f){const g=FT.cfg.party.id;return g==='sumo'?-Math.hypot(f.x,f.z):g==='hill'?PT.hill[f.ix]:g==='gold'?PT.gold[f.ix]:f.hp/f.max}
/* the CPU knows what game it is in, roughly */
function partyAi(f,o,I){const g=FT.cfg.party.id,busy=I.x||I.y||I.b||I.th||I.s1||I.s2||I.su||I.g||I.cmb;const to=(x,z)=>{const dx=x-f.x,dz=z-f.z,l=Math.hypot(dx,dz)||1;I.wx=dx/l;I.wz=dz/l};
 if(g==='hill'){if(!busy&&Math.hypot(f.x,f.z)>9)to(0,0)}
 else if(g==='gold'){if(!busy&&PT.coins.length){let b=null,bd=1e9;for(const c of PT.coins){const d=Math.hypot(c.x-f.x,c.z-f.z)-c.v*4;if(d<bd){bd=d;b=c}}if(b&&(bd<50||Math.hypot(o.x-f.x,o.z-f.z)>40))to(b.x,b.z)}}
 else if(g==='nuke'){if(PT.hold!==f.ix&&!I.g){const dx=f.x-o.x,dz=f.z-o.z,l=Math.hypot(dx,dz)||1,S=FT.stage;let x=f.x+dx/l*30-dz/l*18*(f.ai.sd||1),z=f.z+dz/l*30+dx/l*18*(f.ai.sd||1);x=clamp(x,-S.hx+10,S.hx-10);z=clamp(z,-S.hz+10,S.hz-10);if(l<70){to(x,z);I.x=I.y=I.b=false;I.th=false}}}
 else if(g==='sumo'){const S=FT.stage,lim=(S.r||Math.min(S.hx,S.hz))-14;if(!busy&&Math.hypot(f.x,f.z)>lim)to(0,0)}
 return I}

/* ---------- drawn in the world ---------- */
function partyDraw(){const g=FT.cfg.party.id,t=time;
 if(g==='hill'){const c=PT.own===0?PCOL[0]:PT.own===1?PCOL[1]:PT.own===2?'#ffffff':'#ffe9a0';mPush();mT(0,.5,0);mS(17,1,17);drawT(MESH.ring,{c:hex(c),a:.9,unlit:true,glow:true});mPop();
  mPush();mT(0,.45,0);mS(16,1,16);drawT(MESH.disc,{c:hex(c),a:.16+Math.sin(t*4)*.05,unlit:true});mPop();sprite(0,30,0,26+Math.sin(t*3)*3,hex('#ffe9a0'),.5,true);sprite(0,30,0,8,hex('#ffffff'),.9,true)}
 else if(g==='gold'){for(const c of PT.coins){if(c.t<2&&((t*10)|0)%2)continue;const s=c.v>1?3.4:2.2;mPush();mT(c.x,2.4+Math.sin(t*4+c.x)*.6,c.z);mRY(t*3+c.z);mRX(1.5708);mS(s,.5,s);draw(MESH.cyl,{c:hex(c.v>1?'#fff3b0':'#f8d030')});mPop();if(c.v>1)sprite(c.x,3,c.z,9,hex('#ffe9a0'),.5,true)}}
 else if(g==='nuke'&&!PT.boom){const f=FT.f[PT.hold],y=(f.y||0)+25*f.sc+Math.sin(t*6),fast=PT.nt<4?18:PT.nt<8?10:5,on=Math.sin(t*fast)>0;
  mPush();mT(f.x,y,f.z);mS(3.6,4.6,3.6);draw(MESH.sph,{c:hex('#282830')});mPop();mPush();mT(f.x,y-5,f.z);mS(2.6,1.6,2.6);draw(MESH.cube,{c:hex('#585868')});mPop();
  sprite(f.x,y+5.5,f.z,on?9:4,hex('#ff3030'),on?1:.5,true);mPush();mT(f.x,.5,f.z);mS(10+Math.sin(t*fast)*1.5,1,10+Math.sin(t*fast)*1.5);drawT(MESH.ring,{c:hex('#ff3030'),a:.8,unlit:true,glow:true});mPop()}}
/* drawn on the HUD */
function partyHud(){const g=FT.cfg.party,cx=VW/2,id=g.id,[a,b]=FT.f;
 const who=f=>f.ctl.type==='dev'?(f.ctl.dev===G.p[0].dev?'P1':'P2'):'CPU',col=f=>f.ctl.type==='dev'&&f.ctl.dev===G.p[0].dev?PCOL[0]:PCOL[1];
 if(id==='swap'){text(who(a),12,58,3,col(a),'#0c0814');rtext(who(b),VW-12,58,3,col(b),'#0c0814');ctext('SWAP IN '+Math.ceil(PT.swT),40,2,PT.swT<2?'#ff7a6b':'#ffd94d','#0c0814')}
 else ctext(g.n,40,1,'#ffd94d','#0c0814');
 if(id==='hill'){for(let i=0;i<2;i++){const w=70,x=i?cx+24:cx-24-w;r('#0c0814',x-1,51,w+2,7);r('#2a2040',x,52,w,5);const v=w*Math.min(1,PT.hill[i]/8);r(PCOL[i],i?x:x+w-v,52,v,5)}ctext(PT.own===2?'CONTESTED':'',60,1,'#ffffff','#0c0814')}
 else if(id==='gold'){text(PT.gold[0]+' GOLD',12,58,3,'#ffd94d','#0c0814');rtext(PT.gold[1]+' GOLD',VW-12,58,3,'#ffd94d','#0c0814')}
 else if(id==='nuke'&&!PT.boom){const n=Math.ceil(PT.nt);ctext(String(n),52,5,n<=3?((time*8|0)%2?'#ff4a4a':'#ffffff'):'#ffd94d','#0c0814');ctext(FT.f[PT.hold].ch.n+' HAS IT',86,2,'#ff7a6b','#0c0814')}
 else if(id==='sumo')ctext('NO DAMAGE',52,1,'#a8f0ff','#0c0814');
 else if(id==='bleed')ctext('HITS HEAL',52,1,'#ff7a6b','#0c0814')}

/* ---------- the session ---------- */
function partyStart(){const o=G.pty||{};G.pty={score:[0,0],goal:o.goal||5,n:0,last:[],done:false,list:o.list,night:o.night,skin:o.skin};partyNext()}
function partyNext(){const P=G.pty,GL=P.list||PGAMES,keep=Math.min(5,GL.length-2);let g;do{g=GL[(Math.random()*GL.length)|0]}while(P.last.includes(g.id));P.last.push(g.id);if(P.last.length>keep)P.last.shift();P.game=g;P.n++;
 let a,b;if(g.same){a=rndCh();b=a}else if(g.ch){a=CHX[g.ch[0]];b=CHX[g.ch[1]];if(Math.random()<.5){const c=a;a=b;b=c}}else{a=rndCh();if(g.pair)b=CHX[a.opp];else do{b=rndCh()}while(b===a)}
 G.p[0].ch=a;G.p[1].ch=b;const SP=STG.filter(x=>!x.ppl);G.stage=g.st?g.st[(Math.random()*g.st.length)|0]:SP[(Math.random()*SP.length)|0].id;
 G.scr='pwheel';G.t=0;G.pause=null;FT.on=false;buildStage(G.stage);ANIM.delete('V0');ANIM.delete('V1');music(STX[G.stage].side);sfx('sup')}
function partyEnd(w){const P=G.pty;if(w>=0){const pl=PT.swap?1-w:w;P.score[pl]++;P.lastWin=pl;if(P.score[pl]>=P.goal)P.done=true}G.scr='pscore';G.t=0}
function partyUpdate(any,dt){const S=G.scr,P=G.pty,a=G.p[0],b=G.p[1];
 if(S==='party'){if(!b.dev){for(const id in DEV){const d=DEV[id];if(d!==a.dev&&d.live&&(d.pr.a||d.pr.start)){b.dev=d;if(d===DEV.kb2)kb2On=true;sfx('ok');d.pr.a=false;return}}}
  else if(mIn(b.dev).back){b.dev=null;sfx('back');return}
  const I=mIn(a.dev);if(I.left||I.right){const L=[3,5,7,10];P.goal=L[(L.indexOf(P.goal)+(I.right?1:L.length-1))%L.length];sfx('move')}
  if(I.back){sfx('back');const k=P.skin?P.skin.m:'party',ai=ARCM.findIndex(x=>x[2]===k);if(ai>=0){go('arcmenu');G.sel=ai}else{go('menu');G.sel=MENU.findIndex(m=>m[2]===k)}return}
  if(I.ok||I.start){sfx('ok');partyStart()}}
 else if(S==='pwheel'){if(G.t>4.2||(G.t>1.3&&(any.ok||any.start)))startMatch()}
 else if(S==='pscore'){fightUpdate(dt);if(G.t<1.2)return;if(any.ok||any.start){sfx('ok');if(P.done)partyStart();else partyNext()}else if(any.back&&P.done){sfx('back');go('menu')}}}
function drawParty(){const S=G.scr,P=G.pty,cx=VW/2,t=G.t,a=G.p[0],b=G.p[1];
 const names=()=>[a.dev?a.dev.label:'P1',b.dev?b.dev.label:'CPU'];
 if(S==='party'){r('rgba(8,4,16,.62)',0,0,VW,VH);logoText(P.skin?P.skin.t:'PARTY',cx,14,34,P.skin?P.skin.c[0]:'#ffd94d',P.skin?P.skin.c[1]:'#e05a10');ctext(P.skin?P.skin.sub:'RANDOM FIGHTERS. RANDOM GAMES. ONE ROUND EACH.',56,2,'#e8e4f5');
  panel(cx-190,80,170,60,'#1d2a48',PCOL[0]);ctext('PLAYER 1',86,3,PCOL[0],undefined,cx-105);ctext(names()[0],110,2,'#ffffff',undefined,cx-105);
  panel(cx+20,80,170,60,'#481d2a',PCOL[1]);ctext(b.dev?'PLAYER 2':'CPU ('+CPUN[SET.cpu]+')',86,3,PCOL[1],undefined,cx+105);ctext(b.dev?names()[1]:((t*2|0)%2?'PRESS {a} TO JOIN':''),110,2,'#ffffff',undefined,cx+105);
  panel(cx-120,156,240,26,'#3a2a68','#ffd94d');ctext('‹  FIRST TO '+P.goal+'  ›',161,3,'#ffffff');
  const GL=P.list||PGAMES,per=Math.ceil(GL.length/2);GL.forEach((g,i)=>{const col=i<per?0:1;fitText(g.n,cx+(col?8:-8),196+(i%per)*11,1,cx-20,'#a8a0c0',col?'left':'right')});
  ctext('{a} START · LEFT / RIGHT POINTS · {b} BACK',VH-13,1,'#a8a0c0')}
 else if(S==='pwheel'){const g=P.game,spin=t<1,nm=spin?(P.list||PGAMES)[((t*14)|0)%(P.list||PGAMES).length].n:g.n;r('rgba(8,4,16,.7)',0,0,VW,96);r('rgba(8,4,16,.7)',0,VH-58,VW,58);
  ctext('GAME '+P.n+'   ·   '+P.score[0]+' - '+P.score[1]+'   ·   FIRST TO '+P.goal,8,2,'#a8a0c0');
  logoText(nm,cx,26,Math.min(34,VW/(nm.length*.7)),spin?'#ffffff':'#ffd94d',spin?'#8888a0':'#e05a10');if(!spin)ctext(g.sub,70,3,'#ffffff');
  if(!spin){const w=cx-20;fitText(a.ch.n,12,VH-50,4,w,PCOL[0]);fitText(b.ch.n,VW-12,VH-50,4,w,PCOL[1],'right');text(names()[0],12,VH-26,2,'#e8e4f5');rtext(names()[1],VW-12,VH-26,2,'#e8e4f5');ctext(STX[G.stage].n,VH-13,1,'#a8a0c0')}}
 else if(S==='pscore'){drawFightHud();if(t<1)return;r('rgba(8,4,16,.72)',0,90,VW,130);const w=P.lastWin;
  if(P.done){logoText((w?(b.dev?'PLAYER 2':'THE CPU'):'PLAYER 1')+(P.skin?P.skin.win:' WINS THE PARTY'),cx,98,Math.min(28,VW/18),PCOL[w],'#ffffff')}else ctext(FT.winner<0?'NOBODY GETS THAT ONE':(w?(b.dev?'PLAYER 2':'CPU'):'PLAYER 1')+' TAKES '+P.game.n,102,3,FT.winner<0?'#a8a0c0':PCOL[w]);
  for(let i=0;i<2;i++){const x=i?cx+30:cx-30;hx.textAlign='center';text(String(P.score[i]),x+(i?24:-24),134,5,PCOL[i],'#0c0814','center');for(let k=0;k<P.goal;k++){const px=i?cx+60+k*11:cx-60-k*11-8;r('#0c0814',px-1,177,10,10);r(k<P.score[i]?PCOL[i]:'#2a2040',px,178,8,8)}}
  ctext('-',138,5,'#ffffff');ctext(P.done?'{a} PLAY AGAIN · {b} MAIN MENU':'{a} NEXT GAME',200,2,(t*2|0)%2?'#ffffff':'#ffd94d')}}
