/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — the fight
   A weapon fighter on an open floor. 8-way run (the stick moves you
   across the screen and into / out of it; you always face the other
   fighter), horizontals catch sidesteps, verticals hit harder and can
   be stepped, kicks are quick. Stand guard stops highs and mids, crouch
   guard stops lows, highs whiff over a crouch. Guard impact (toward +
   guard) turns an attack aside. Throws beat guard. Knock someone off an
   open edge and the round is over.
   ===================================================================== */
'use strict';
const FT={on:false,f:[],haz:[],fx:[],pop:[],call:[null,null],t:0,phase:'',pt:0,round:1,timer:60,hstop:0,slow:0,freeze:0,frz:null,shake:0,mvSeq:0,ann:null,cfg:null};
const CAMF={a:0,x:0,z:0,d:110,init:false};
const GRAV=520,FRIC=7,RAD=4.8;
const BTN_OF={h:'x',v:'y',k:'b'};
function mkFighter(ix,ch,ctl){return{ix,id:'F'+ix,ch,ctl,x:ix?24:-24,y:0,z:0,yaw:ix?-1.5708:1.5708,vx:0,vz:0,kx:0,kz:0,vy:0,hp:ch.hp,max:ch.hp,red:ch.hp,meter:0,gg:100,cd:[0,0],st:'intro',t:0,mv:null,buf:null,bufT:0,
 combo:0,jug:0,guard:false,crouch:false,ai:{},stun:0,flash:0,wins:0,dome:0,chain:0,chainT:0,runT:0,stepT:0,plat:0,vis:1,sc:FM[ch.id].s}}
function startFight(cfg){FT.cfg=cfg;FT.on=true;FT.f=[mkFighter(0,cfg.ch[0],cfg.ctl[0]),mkFighter(1,cfg.ch[1],cfg.ctl[1])];FT.round=1;FT.stage=STX[cfg.stage];buildStage(cfg.stage);ANIM.delete('F0');ANIM.delete('F1');
 CAMF.init=false;CAMF.a=0;music(FT.stage.side);
 /* handicap: Options sets each side's health in the modes where two sides sit down as equals */
 if(cfg.mode==='vs'||cfg.mode==='cpu'||cfg.mode==='team')FT.f.forEach((f,i)=>{f.max=Math.round(f.ch.hp*(SET['hc'+(i+1)]||100)/100)});roundReset()}
function roundResetCore(){FT.ro=null;FT.koPend=null;if(!FT.dec||FT.round===1)FT.dec=[];FT.cine=null;FT.pod=null;FT.ov=null;FT.riv=null;FT.clkfx=null;glFilter('');FT.later=[];FT.clk=0;FT.haz=[];FT.fx=[];FT.pop=[];FT.call=[null,null];FT.narr=null;FT.phase='intro';FT.pt=0;FT.timer=FT.cfg.timer||0;FT.hstop=0;FT.slow=0;FT.freeze=0;FT.frz=null;FT.winner=-1;FT.koText='';FT.trial=null;FT.tape=null;FT.rec=[];FT.hzT=R(8,12);FT.hzL=null;
 for(const f of FT.f){const i=f.ix;Object.assign(f,{x:i?24:-24,y:0,z:0,yaw:i?-1.5708:1.5708,vx:0,vz:0,kx:0,kz:0,vy:0,hp:f.max,red:f.max,gg:100,st:'intro',t:0,mv:null,buf:null,combo:0,jug:0,guard:false,crouch:false,stun:0,dome:0,vis:1,_spin:0,_flip:0,trail:0,cd:[0,0],ai:{},big:null,suEnd:0,nar:{},narT:0,narI:0,prog:0,selfT:0,jT:0,mvBtn:null,seat:0,pinT:0,rev:0,slowT:0,glT:0});const S=ANIM.get(f.id);if(S){S.posed=false;S.tips=[]}}
 announce('ROUND '+FT.round,1.1);if(FT.cfg.mode==='train')announce('TRAINING',1.1);FT.gk=1;for(const f of FT.f){f.psc=1;f.sc=FM[f.ch.id].s}if(FT.cfg.party)partyReset();if(FT.cfg.gc)gcReset();if(FT.cfg.team)teamReset()}
function announce(txt,t,sub){FT.ann={txt,t:t||1.2,t0:t||1.2,sub:sub||''};say(txt)}
function callout(f,txt,big){FT.call[f.ix]={txt,t:big?2.2:1.4,big:!!big}}
function pop(txt,x,y,z,c,t){if(txt)FT.pop.push({txt,x,y,z,t:t||.8,t0:t||.8,c:c||'#ffd94d'})}
function spark(x,y,z,dx,dz,n,c,sp){for(let i=0;i<n;i++){const a=Math.atan2(dx,dz)+R(-1.1,1.1),v=R(40,130)*(sp||1);FT.fx.push({k:'s',x,y,z,vx:Math.sin(a)*v,vy:R(10,110),vz:Math.cos(a)*v,t:R(.18,.4),t0:.4,c:c||'#ffe9a0',s:R(2.5,5.5)})}}
/* what comes out of them when they are hit: blood from people and dogs, oil and bolts from robots,
   whatever the eyes are full of, and stars from the two toddlers */
const GORE=ch=>{const L=ch.look||{};if(ch.id==='ruby'||ch.id==='saphhy')return['#fff3b0','#ffd94d',0];if(L.k==='robot')return['#181820','#c8c8d0',1];if(L.eye)return[L.eye,'#ffffff',1];if(L.k==='shell')return['#3aa838','#e8d8b0',1];return['#c00818','#f4f4f4',1]};
function gore(vic,x,y,z,dx,dz,n,big){const bl=SET.blood===undefined?2:SET.blood;if(!bl)return;if(bl===1){n=Math.ceil(n/3);big=false}const G=GORE(vic.ch),a0=Math.atan2(dx,dz),dk=bl===2||Math.random()<.35;
 for(let i=0;i<n;i++){const a=a0+R(-.9,.9),v=R(30,150)*(big?1.4:1);FT.fx.push({k:'b',x,y,z,vx:Math.sin(a)*v,vy:R(20,150),vz:Math.cos(a)*v,t:1.6,t0:1.6,c:G[0],s:R(2.2,4.6),dec:dk?G[2]:0})}
 if(big)for(let i=0;i<3;i++){const a=a0+R(-.7,.7),v=R(60,160);FT.fx.push({k:'b',x,y,z,vx:Math.sin(a)*v,vy:R(90,190),vz:Math.cos(a)*v,t:1.6,t0:1.6,c:G[1],s:1.8,dec:0,tooth:1})}}
function splat(x,z,r,c){if(!inFloor(FT.stage,x,z,1))return;FT.dec.push({x,z,r,c,a:R(0,6)});if(FT.dec.length>90)FT.dec.shift()}
/* what each weapon sounds like when it lands big (ours); kicks and body moves use HITW */
const HITX={stick:['CLICK','SELFIE','SNAP'],keyboard:['CLACK','CTRL+Z','ALT+F4','CLACKETY'],rake:['SCRITCH','RAKED','SKRITCH'],skillet:['CLANG','BONK','SIZZLE'],wrench:['CLONK','TORQUE','KLANG'],plunger:['SHLOOP','PLORP','SHLUCK'],
 fangs:['CHOMP','NOM','GRRR'],mic:['FEEDBACK','MIC CHECK','BOOM'],micstand:['FWEEEE','ONE TWO','THUNK'],scepter:['DECREE','BONK','KLANG'],scissors:['SNIP','RIBBON CUT','SHNK'],bag:['WHUMP','DIAPER','THWUMP'],carseat:['CLICK-CLACK','BUCKLED','THUD'],
 rose:['THORNY','SWOON','FWIP'],fork:['STAB','TINK','PRONG'],tireiron:['CLANK','LUG NUT','TONK'],cooler:['SLOSH','KA-CHUNK','ICE COLD'],nozzle:['PSSSH','FILL UP','GLUG'],squeegee:['SQUEAK','STREAK','SKREE'],tripod:['CLACK','TAKE TWO','THWACK'],
 ringlight:['FLASH','BRIGHT','POP'],axe:['THUNK','CHOP','TIMBER'],stopsign:['STOP','SCRAPE','SPANG'],spyglass:['SPOTTED','TONK','LOOKIT'],net:['NETTED','SWISH','FWUMP'],claws:['RAKE','SCRAPE','SKRRT'],trident:['STAB','SPLOOSH','TRIPLE'],
 noodle:['FWAP','BLOOP','SPLOOSH'],halberd:['SHUNK','CHOP','HALT'],baton:['CLICK','BONK','LIGHTS OUT'],club:['THWACK','CRACK','WHUD'],sock:['FWUMP','STINKY','THWAP'],ram:['KA-BLAM','BREACH','BOOM'],gram:['DONG','BRONZE','KLONG'],
 screwdriver:['SCREWED','TWIST','PLINK'],boom:['DOINK','ON AIR','THUMP'],toycar:['VROOM','BEEP BEEP','CRASH'],bell:['DING','DING DING','99+'],stamp:['DENIED','KA-CHUNK','FILED'],ratchet:['CLICK-CLICK','RATCHET','SCREWED'],table:['TABLED','WHAM','THUD'],
 thumb:['LIKED','THUMBS DOWN','SQUISH'],cane:['TAP','RAP','HMPH'],walker:['CLANK','SCOOTCH','THUNK'],fins:['FLAP','SLAP','SPLOOSH'],purse:['WHUMP','CLASP','THWAP'],hourglass:['TICK','SHHHH','GRAINS'],watch:['TICK','TOCK','LATE']};
const HITW=['CRUNCH','CRACK','SPLAT','OOF','WHAM','SNAP','THWACK','POW'];
function ringFx(x,y,z,r,c,t){FT.fx.push({k:'r',x,y,z,r,t:t||.4,t0:t||.4,c:c||'#ffffff'})}
function glowFx(x,y,z,s,c,t){FT.fx.push({k:'g',x,y,z,s,t:t||.3,t0:t||.3,c:c||'#ffffff'})}
const dirTo=(f,o)=>Math.atan2(o.x-f.x,o.z-f.z);
const vuln=f=>f.vis>.5&&!(f.st==='down'||f.st==='getup'||f.st==='ko'||f.st==='out'||f.st==='thrown'||f.st==='throw'||f.st==='win'||f.st==='lose'||f.st==='intro')&&FT.frz!==f;
/* small fighters only pay two fifths of the reach their size would cost them: at full price the three smallest could not land enough to win */
function reachOf(f,m){const sc=f.sc<1?f.sc+(1-f.sc)*.6:f.sc;return m.rch*((m.kick||m.sp)?1:f.ch.W.rch)*sc+RAD}

/* ---------- reading a controller ---------- */
const NOIN=()=>({wx:0,wz:0,dn:false,g:false,x:false,y:false,b:false,gp:false,th:false,s1:false,s2:false,su:false,hx:false,hy:false,hb:false,cmb:null});
/* HASBARA leaves you programmed for a while: the stick is backwards */
const progd=f=>f.prog>FT.clk;
function progIn(f,I){if(progd(f)||f.rev>FT.clk){I.wx=-I.wx;I.wz=-I.wz}return I}
function readCtl(f,o,dt){const c=f.ctl;if(FT.phase!=='fight')return NOIN();if(c.type==='script')return c.fn(f,o);
 if(FT.tape&&f.ix===0)return NOIN();
 if(c.type==='cpu'){let I=aiThink(f,o,dt);if(FT.cfg.party)I=partyAi(f,o,I);return progIn(f,I)}
 if(c.type==='dummy'){if(c.mode===5&&FT.tape){const I=devIn(FT.f[0].ctl.dev);FT.tape.buf.push(I);return I}if(c.mode===4&&c.tape&&c.tape.length)return Object.assign({},c.tape[(c.tp++)%c.tape.length]);const I=NOIN();if(c.mode===1)I.g=true;else if(c.mode===2){I.g=true;I.dn=true}return I}
 const d=c.dev,A=CAMF.a,ca=Math.cos(A),sa=Math.sin(A);
 return progIn(f,{wx:d.mx*ca+d.my*sa,wz:-d.mx*sa+d.my*ca,dn:d.my>.55&&d.my>Math.abs(d.mx)*1.1,g:d.cur.a,x:d.pr.x,y:d.pr.y,b:d.pr.b,gp:d.pr.a,th:d.pr.rb,s1:d.pr.lb,s2:d.pr.lt,su:d.pr.rt,hx:d.cur.x,hy:d.cur.y,hb:d.cur.b,cmb:null})}
/* two attack buttons at once: X+Y, Y+B, X+B */
function comboOf(I,b){const x=b==='x'||I.hx||I.x,y=b==='y'||I.hy||I.y,k=b==='b'||I.hb||I.b;return x&&y?'c1':y&&k?'c2':x&&k?'c3':null}
function startTaunt(f,o){f.st='taunt';f.t=0;f.guard=false;f.vx=f.vz=0;const c=f.ch,L=c.burn&&Math.random()<.6?pick(c.burn).replace('{T}',o.ch.n):pick(c.q);callout(f,jLine(f,o)||L);say(L);f.meter=Math.min(100,f.meter+10);sfx('sp')}
/* The J. Brick calls you one (his lines from the show, word for word); so does Marcus (his two source lines). */
function jLine(f,o){const id=f.ch.id;if(id==='brick'&&Math.random()<.7)return pick(JL.burn).replace('{T}',o.ch.n).toUpperCase();if(id==='marcus'&&Math.random()<.7)return(o.ch.id==='will'&&Math.random()<.4?JL.marcus[2]:pick(JL.marcus.slice(0,2))).toUpperCase();return null}
const isMis=(f,o)=>(f.ch.id==='byron'||f.ch.id==='kyron')&&FEM[o.ch.id];
function misCall(att,vic,force){if(!isMis(att,vic)||(!force&&(att.jT||0)>FT.clk))return;att.jT=FT.clk+6;callout(att,pick(MIS.ask));later(1.6,()=>{if(FT.phase==='fight')callout(vic,pick(MIS.back[vic.ch.id]).toUpperCase())})}
function jCall(att,vic){if((att.jT||0)>FT.clk)return;const l=jLine(att,vic);if(!l)return;att.jT=FT.clk+5;callout(att,l);const B=att.ch.id==='brick'&&JL.back[vic.ch.id];if(B)later(1.5,()=>{if(FT.phase==='fight')callout(vic,pick(B).toUpperCase())})}

/* ---------- starting things ---------- */
function startMove(f,key,o){const m=f.ch.MV[key]||MV[key],k=(m.kick||m.sp)?1:f.ch.W.spd;f.st='atk';f.t=0;f.mv=m;f.mvk=key;f.su=m.su*k*.84;f.ac=m.ac;f.rc=m.rc*k*.78;f.hitDone=false;f.whf=0;f.quaked=0;f.mvId=++FT.mvSeq;f.guard=false;f.crouch=!!m.tc;f.buf=null;f.run=false;
 if(o)f.yaw=dirTo(f,o);sfx(m.kick?'kick':m.t==='t'?'grab':'swing')}
function startSp(f,slot,o){const sp=f.ch.sp[slot];f.cd[slot]=sp.k==='dome'?7:5;f.sp=sp;f.spDone=0;f.guard=false;f.crouch=false;f.yaw=dirTo(f,o);callout(f,sp.n);sfx('sp');f.mvId=++FT.mvSeq;
 if(sp.k==='rush'){startMove(f,'rush',o);return}
 f.st='sp';f.t=0;if(sp.k==='dome'){f.dome=1.15;sfx('gi')}}
function startSuper(f,o){f.meter=0;f.st='super';f.t=0;f.suDone=false;f.guard=false;f.crouch=false;f.yaw=dirTo(f,o);f.mvId=++FT.mvSeq;FT.freeze=.85;FT.frz=f;callout(f,f.ch.su.n,true);say(f.ch.su.n);sfx('sup');
 glowFx(f.x,12*f.sc,f.z,70,f.ch.col,.85)}
function haz(f,o){const h=Object.assign({hid:++FT.mvSeq,own:f.ix,sh:'c',x:f.x,z:f.z,vx:0,vz:0,r:5,delay:0,life:1,hit:false,tk:0,dmgK:f.ch.pow,y:10*f.sc},o);FT.haz.push(h);return h}
function fireShot(f,sp,n){const s=Math.sin(f.yaw),c=Math.cos(f.yaw),low=sp.k==='low',v=sp.v||(low?150:180);sfx('shot');
 haz(f,{kind:'shot',x:f.x+s*7,z:f.z+c*7,vx:s*v,vz:c*v,r:sp.r||4.5,life:1.5,fx:sp.fx,y:low?2.5:11*f.sc,yaw:f.yaw,m:{d:sp.d||10,lv:low?'L':'M',push:60,stun:sp.stun||.34,eff:sp.stun>.5?'stag':null}})}

/* ---------- a hit lands (or doesn't) ---------- */
function resolveHit(att,vic,m,src){let dx=vic.x-src.x,dz=vic.z-src.z,l=Math.hypot(dx,dz);if(l<.01){dx=Math.sin(att.yaw);dz=Math.cos(att.yaw);l=1}dx/=l;dz/=l;
 const hy=(m.lv==='H'?17:m.lv==='L'?4:11)*vic.sc+vic.y,hx=vic.x-dx*3,hz=vic.z-dz*3;
 if(vic.dome>0&&!src.super){ringFx(vic.x,10,vic.z,26,'#a8f0ff',.3);sfx('gi');pop('NOPE',vic.x,24*vic.sc,vic.z,'#a8f0ff');if(src.melee){att.st='stag';att.stun=.55;att.t=0;att.mv=null;att._spin=0;att._flip=0;att.kx=-dx*90;att.kz=-dz*90}return 'dome'}
 if(vic.st==='gi'&&vic.t<.17&&src.melee){pop('GUARD IMPACT',vic.x,24*vic.sc,vic.z,'#80ff90');ringFx(hx,hy,hz,22,'#80ff90',.3);spark(hx,hy,hz,-dx,-dz,12,'#80ff90');sfx('gi');att.st='stag';att.stun=.55;att.t=0;att.mv=null;att._spin=0;att._flip=0;att.kx=-dx*70;att.kz=-dz*70;vic.st='idle';vic.meter=Math.min(100,vic.meter+10);FT.hstop=.13;rumble(vic.ctl.dev,.6,120);return 'gi'}
 const faceOK=Math.abs(wrapA(Math.atan2(src.x-vic.x,src.z-vic.z)-vic.yaw))<1.9||src.any,guarding=vic.guard&&(vic.st==='idle'||vic.st==='block')&&faceOK&&vic.y<1;
 const blocked=guarding&&!m.ub&&(vic.crouch?m.lv==='L':m.lv!=='L'),dk=(src.dmgK||1)*(progd(att)?.7:1);
 if(blocked){vic.st='block';vic.t=0;vic.stun=Math.max(.14,(src.rem||.2)+(m.ab===undefined?-.15:m.ab)-(src.shaft?.05:0));const p=(m.push||40)*.5;vic.kx=dx*p;vic.kz=dz*p;if(src.melee){att.kx-=dx*18;att.kz-=dz*18}
  vic.gg-=m.gd||m.d*1.1;if(m.chip)vic.hp=Math.max(1,vic.hp-m.d*m.chip*dk);att.meter=Math.min(100,att.meter+m.d*.3);vic.meter=Math.min(100,vic.meter+m.d*.25);
  spark(hx,hy,hz,-dx,-dz,6,'#a0d8ff',.7);sfx('block');FT.hstop=.05;att.fxB=time;
  if(vic.gg<=0){vic.gg=60;vic.st='stag';vic.stun=.9;vic.guard=false;pop('GUARD BREAK',vic.x,24*vic.sc,vic.z,'#ff7a6b');sfx('brk');ringFx(vic.x,10,vic.z,30,'#ff7a6b',.4)}
  return 'block'}
 const counter=vic.st==='atk'||vic.st==='sp'||vic.st==='gi',air=vic.y>1||vic.st==='air';
 let dmg=m.d*1.1*dk*(counter?1.25:1)*(src.super?Math.max(.5,1-.06*vic.combo):Math.max(.3,1-.12*vic.combo));vic.combo++;att.chain=vic.combo;att.chainT=1.4;if(att.lost&3)dmg*=1-.22*((att.lost&1)+(att.lost>>1&1));if(FT.cfg.party)dmg=partyDmg(att,vic,dmg,src);
 vic.hp-=dmg;att.fxL=time;vic.fxH=time;vic.fxC=vic.combo;if(src.neutral){att.chain=0;att.chainT=0}else att.meter=Math.min(100,att.meter+dmg*.9);vic.meter=Math.min(100,vic.meter+dmg*.55);
 vic.mv=null;vic._spin=0;vic._flip=0;vic.guard=false;vic.crouch=false;vic.flash=.12;vic.hz=m.lv;vic.t=0;vic.run=false;if(vic.st==='sp'||vic.st==='super')vic.vis=1;
 const big=dmg>=18||m.eff==='launch'||vic.hp<=0;narrHit(att,vic,m,dmg);
 if(vic.hp<=0){vic.hp=0;vic.st='air';vic.vy=Math.max(vic.vy,125);const p=Math.max(110,m.push||80);vic.kx=dx*p;vic.kz=dz*p}
 else if(air||m.eff==='launch'){vic.st='air';vic.vy=air?Math.max(55,112-20*vic.jug):168;if(air)vic.jug++;const p=Math.max(20,(m.push||20)*(air?.5:1));vic.kx=dx*p;vic.kz=dz*p}
 else if(m.eff==='kd'){vic.st='air';vic.vy=78;vic.kx=dx*(m.push||30);vic.kz=dz*(m.push||30)}
 else if(m.eff==='push'&&m.push>=200){vic.st='air';vic.vy=62;vic.kx=dx*m.push;vic.kz=dz*m.push}
 else if(m.eff==='stag'){vic.st='stag';vic.stun=m.stun||.7}
 else{vic.st='hit';vic.stun=m.stun||Math.max(.16,(src.rem||.15)+(m.ah===undefined?.08:m.ah));vic.kx=dx*(m.push||40)*1.3;vic.kz=dz*(m.push||40)*1.3}
 spark(hx,hy,hz,dx,dz,big?18:9,null,big?1.5:1.1);ringFx(hx,hy,hz,big?26:13,'#fff3b0',.25);if(big)ringFx(hx,hy,hz,40,'#ffffff',.18);glowFx(hx,hy,hz,big?56:26,'#ffffff',big?.16:.12);
 gore(vic,hx,hy,hz,dx,dz,Math.min(26,3+(dmg*.9|0))+(vic.hp<=0?16:0),big);if(big)crowdHit();if(big&&!counter&&vic.hp>0&&Math.random()<.6)pop(pick((!m.body&&!m.kick&&HITX[att.ch.wpn])||HITW),hx,hy+10,hz,'#ffffff');if(big)spark(hx,hy,hz,dx,dz,7,att.ch.col,1.2);
 if(vic.hp<=0){FT.flash=.22;if(GORE(vic.ch)[2]&&SET.blood!==0)for(let i=0;i<5;i++)splat(vic.x+R(-9,9),vic.z+R(-9,9),R(4,8),GORE(vic.ch)[0])}else if(big)FT.flash=.09;
 if(counter)pop('COUNTER',vic.x,26*vic.sc,vic.z,'#ff7a6b');
 sfx(big?'big':'hit');if(counter)sfx('crk');FT.hstop=(big?.16:.085)+(counter?.05:0);FT.shake=Math.max(FT.shake,big?7:2.8);FT.zoom=Math.max(FT.zoom||0,big?1:.45);rumble(vic.ctl.dev,big?1:.5,big?220:110);rumble(att.ctl.dev,.3,80);
 if(vic.combo===3&&vic.ch.hurt&&Math.random()<.5)callout(vic,pick(vic.ch.hurt));
 if(src.neutral)return 'hit';
 if(big&&(att.ch.id==='brick'||att.ch.id==='marcus'))jCall(att,vic);
 if(big)misCall(att,vic);else if(isMis(vic,att)&&Math.random()<.25)misCall(vic,att);
 if(FT.cfg.party)partyHit(att,vic);if(FT.limbs)limbHit(att,vic,src,dmg);if(FT.trial)trialHit(att,vic,src);
 return 'hit'}
const pick=a=>a[(Math.random()*a.length)|0];
function checkHit(f,o){if(f.st!=='atk'||f.hitDone)return;const m=f.mv,T=f.t;if(T<f.su||T>f.su+f.ac)return;if(!vuln(o))return;
 const dx=o.x-f.x,dz=o.z-f.z,d=Math.hypot(dx,dz),R=reachOf(f,m);if(d>R+(o.sc-1)*3)return;
 if(d>3&&Math.abs(wrapA(Math.atan2(dx,dz)-f.yaw))>m.arc/2)return;
 if(m.t==='t'){if(o.y>1||o.crouch||o.st==='air')return;f.hitDone=true;
  if(o.dome>0){resolveHit(f,o,m,{x:f.x,z:f.z,melee:true});return}
  f.st='throw';f.t=0;f.mv=null;f.backT=f.wantBack;o.st='thrown';o.t=0;o.by=f;o.guard=false;o.mv=null;o._spin=0;o._flip=0;o.kx=o.kz=0;sfx('grab');return}
 if(o.y>3&&m.lv==='L')return;if(m.lv==='H'&&o.crouch&&o.y<1)return;
 /* long weapons: the tip is the weapon, the shaft is a stick. Close in, a long hit lands soft; at the end of its reach it lands a little harder */
 const lw=f.ch.W===WCLS.long&&!m.kick&&!m.sp,zone=!lw?0:d<R*.42?-1:d>R*.78?1:0;
 f.hitDone=true;const res=resolveHit(f,o,m,{x:f.x,z:f.z,melee:true,rem:f.su+f.ac+f.rc-T,dmgK:(m.kick?1:f.ch.W.dmg)*f.ch.pow*(zone<0?.86:zone>0?1.12:1),shaft:zone<0});
 if(zone>0&&res==='hit')spark(o.x,(m.lv==='H'?17:m.lv==='L'?4:11)*o.sc+o.y,o.z,dx/(d||1),dz/(d||1),7,'#ffe08a',.6)}

/* ---------- one fighter, one frame ---------- */
function fThink(f,o,I,dt){f.t+=dt;if(f.flash>0)f.flash-=dt;if(f.dome>0)f.dome-=dt;if(f.chainT>0){f.chainT-=dt;if(f.chainT<=0)f.chain=0}
 f.cd[0]=Math.max(0,f.cd[0]-dt);f.cd[1]=Math.max(0,f.cd[1]-dt);f.gg=Math.min(100,f.gg+dt*(f.st==='block'?0:5));
 if(f.red>f.hp)f.red=Math.max(f.hp,f.red-dt*(f.st==='hit'||f.st==='air'?4:28));
 for(const b of['x','y','b'])if(I[b]){f.buf=b;f.bufT=.24}if(f.bufT>0){f.bufT-=dt;if(f.bufT<=0)f.buf=null}
 const s=Math.sin(f.yaw),c=Math.cos(f.yaw),fwd=I.wx*s+I.wz*c,lat=I.wx*c-I.wz*s,st=f.st;f.trail=0;if(f.seat&&st!=='seat'&&st!=='super'&&st!=='hit'&&st!=='stag')f.seat=0;if(f.seat&&FT.pod){const q=FT.pod.seats.find(q=>q[3]===f);if(q){f.x=q[0];f.z=q[1];f.yaw=q[2];f.kx=f.kz=0}}
 if(st==='idle'){f.vis=1;f.combo=0;f.jug=0;f.yaw+=wrapA(dirTo(f,o)-f.yaw)*clamp(dt*16,0,1);
  if(I.su&&f.meter>=100){startSuper(f,o);return}
  if(I.s1&&f.cd[0]<=0){startSp(f,0,o);return}if(I.s2&&f.cd[1]<=0){startSp(f,1,o);return}
  if(I.th||(I.g&&I.x)){f.wantBack=fwd<-.5;startMove(f,'thr',o);return}
  if(I.gp&&fwd>.5){f.st='gi';f.t=0;f.guard=false;f.vx=f.vz=0;sfx('swing');return}
  if(I.g&&I.y){startTaunt(f,o);return}
  if(I.cmb){startMove(f,I.cmb,o);return}
  if(f.buf&&!I.g){const b=f.buf,cm=comboOf(I,b),dir=I.dn?'d':fwd>.5?'f':fwd<-.5?'b':'';f.mvBtn=b;startMove(f,cm||(f.run?'rn':dir?dir+b:b+'1'),o);return}
  f.guard=I.g;f.crouch=I.g&&I.dn;
  if(f.guard){f.vx=f.vz=0;f.runT=0;f.run=false}
  else{const sp=61*f.ch.spd*((f.lost&12)===12?.45:f.lost&12?.72:1),mag=Math.min(1,Math.hypot(I.wx,I.wz));f.runT=fwd>.8?f.runT+dt:0;f.run=f.runT>.3&&Math.hypot(o.x-f.x,o.z-f.z)>30&&(f.lost&12)!==12;
   if(Math.abs(lat)>.6&&Math.abs(f.pLat||0)<.3)f.stepT=.16;if(f.stepT>0)f.stepT-=dt;f.pLat=lat;
   const vf=fwd*(fwd>0?sp*(f.run?1.9:1):sp*.74),vl=lat*sp*.92+(f.stepT>0?Math.sign(lat)*95:0),k=clamp(dt*18,0,1);
   f.vx=lerp(f.vx,(s*vf+c*vl)*(mag>0?1:0),k);f.vz=lerp(f.vz,(c*vf-s*vl)*(mag>0?1:0),k)}}
 else if(st==='taunt'){f.vx=f.vz=0;if(f.t>1)f.st='idle'}
 else if(st==='atk'){const m=f.mv,T=f.t;
  if(T<.09&&f.mvBtn&&!m.sp&&f.mvk[0]!=='c'&&f.mvk!=='thr'){const b2=['x','y','b'].find(b=>b!==f.mvBtn&&I[b]);if(b2){const cm=comboOf(I,f.mvBtn);if(cm){f.mvBtn=null;startMove(f,cm,o);return}}}
  if(m.an==='rush'){const on=T>=f.su&&T<f.su+f.ac;f.vx=on?s*260:0;f.vz=on?c*260:0;if(on&&Math.random()<.5)glowFx(f.x,10,f.z,16,f.ch.col,.2)}
  else if(T<f.su){const v=(m.lg||0)/f.su;f.vx=s*v;f.vz=c*v;if(m.t==='h')f.yaw+=clamp(wrapA(dirTo(f,o)-f.yaw),-2.4*dt,2.4*dt)}else{f.vx=f.vz=0}
  f.trail=(!m.kick&&m.t!=='t'&&T>f.su*.4&&T<f.su+f.ac+.07)?1:0;
  f._spin=m.spin?-ss(f.su*.25,f.su+f.ac,T)*6.2832*m.spin:0;f._flip=m.flip?-ss(f.su*.4,f.su+f.ac+f.rc*.5,T)*6.2832*m.flip:0;
  if(m.quake&&!f.quaked&&T>=f.su){f.quaked=1;ringFx(f.x+s*8,.6,f.z+c*8,24,'#e8d8c0',.35);FT.shake=Math.max(FT.shake,3);sfx('thud')}
  if(m.nx&&f.buf===(m.btn||BTN_OF[m.t])&&T>=f.su+f.ac+f.rc*.2&&T<f.su+f.ac+f.rc*.9){startMove(f,m.nx,o);return}
  if(f.ch.W===WCLS.long&&!f.hitDone&&!m.kick&&!m.sp&&!f.whf&&T>f.su+f.ac){f.whf=1;f.rc+=.07}
  if(T>=f.su+f.ac+f.rc){f.st='idle';f.mv=null;f._spin=0;f._flip=0}}
 else if(st==='hit'||st==='block'||st==='stag'){f.vx=f.vz=0;f.stun-=dt;if(f.stun<=0){f.st=f.seat&&FT.pod?'seat':'idle';f.guard=I.g}}
 else if(st==='seat'){f.vx=f.vz=0;f.kx=f.kz=0;if(!f.seat||!FT.pod){f.seat=0;f.st='idle'}}
 else if(st==='air'){f.vx=f.vz=0}
 else if(st==='down'){f.vx=f.vz=0;if(f.t>.5&&!(f.pinT>FT.clk)){f.st='getup';f.t=0;const mg=Math.hypot(I.wx,I.wz);if(mg>.4){f.kx=I.wx/mg*95;f.kz=I.wz/mg*95}}}
 else if(st==='getup'){if(f.t>.3){f.st='idle';f.combo=0;f.jug=0}}
 else if(st==='gi'){if(f.t>.42)f.st='idle'}
 else if(st==='thrown'){const by=f.by;if(by&&by.st==='throw'&&by.t<.24&&(I.th||(I.g&&I.x))){by.st='stag';by.stun=.3;by.t=0;f.st='hit';f.stun=.3;f.t=0;f.y=0;const dx=f.x-by.x,dz=f.z-by.z,l=Math.hypot(dx,dz)||1;f.kx=dx/l*90;f.kz=dz/l*90;by.kx=-f.kx;by.kz=-f.kz;pop('BREAK',f.x,24,f.z,'#80ff90');sfx('gi')}}
 else if(st==='throw'){f.vx=f.vz=0;const T=f.t;if(o.st==='thrown'&&o.by===f){const up=ss(.1,.4,T);if(T<.5){const sw=f.backT?ss(.25,.5,T)*3.1416:0,a=f.yaw+sw;o.x=f.x+Math.sin(a)*9*f.sc;o.z=f.z+Math.cos(a)*9*f.sc;o.y=up*9;o.yaw=a+3.1416}
    else{const a=f.yaw+(f.backT?3.1416:0),dk=f.ch.pow;o.st='air';o.t=0;o.vy=120;o.kx=Math.sin(a)*175;o.kz=Math.cos(a)*175;const dmg=22*dk*Math.max(.3,1-.12*o.combo);o.combo++;o.hp-=dmg;if(o.hp<0)o.hp=0;o.flash=.12;if(FT.limbs)limbThrow(f,o);f.meter=Math.min(100,f.meter+20);o.meter=Math.min(100,o.meter+12);
     spark(o.x,12,o.z,Math.sin(a),Math.cos(a),14);sfx('big');FT.hstop=.12;FT.shake=4;rumble(o.ctl.dev,1,220);if(f.backT)f.yaw=a}}
  if(T>.95){f.st='idle'}}
 else if(st==='sp'){f.vx=f.vz=0;const sp=f.sp,K=sp.k,T=f.t;
  if(K==='shot'||K==='low'){if(!f.spDone&&T>=.26){f.spDone=1;fireShot(f,sp)}if(T>.6)f.st='idle'}
  else if(K==='shot3'){const n=sp.n3||3;if(f.spDone<n&&T>=.22+f.spDone*.12){f.spDone++;fireShot(f,sp)}if(T>.36+n*.12)f.st='idle'}
  else if(K==='burst'){if(!f.spDone&&T>=.3){f.spDone=1;doBurst(f,o,sp)}if(T>.72)f.st='idle'}
  else if(K==='cloud'){if(!f.spDone&&T>=.3){f.spDone=1;haz(f,{kind:'cloud',x:f.x+s*24,z:f.z+c*24,r:18,life:3.4,tick:.45,fx:sp.fx,m:{d:3,lv:'M',stun:.24,push:10,gd:8}})}if(T>.62)f.st='idle'}
  else if(K==='pull'){if(!f.spDone&&T>=.28){f.spDone=1;const dx=o.x-f.x,dz=o.z-f.z,d=Math.hypot(dx,dz);f.rope=.28;f.ropeHit=false;
    if(vuln(o)&&d<66&&Math.abs(wrapA(Math.atan2(dx,dz)-f.yaw))<.42){const r=resolveHit(f,o,{d:6,lv:'M',eff:'stag',stun:.85,push:0},{x:f.x,z:f.z,melee:false,rem:.2,dmgK:f.ch.pow});
     if(r==='hit'){f.ropeHit=true;const pd=Math.max(0,d-15*f.sc)*FRIC;o.kx=-dx/d*pd;o.kz=-dz/d*pd;if(sp.steal){const st2=Math.min(o.meter,25);o.meter-=st2;f.meter=Math.min(100,f.meter+st2);pop('YOINK',o.x,26,o.z,'#ffd94d')}}}}
   if(f.rope>0)f.rope-=dt;if(T>.68)f.st='idle'}
  else if(K==='dome'){if(T>.7)f.st='idle'}
  else if(K==='blink'){if(T<.22)f.vis=1-T/.22;else{const a=dirTo(f,o),S=FT.stage;let nx=o.x+Math.sin(a)*14,nz=o.z+Math.cos(a)*14;if(!inFloor(S,nx,nz,6)){nx=o.x-Math.sin(a)*14;nz=o.z-Math.cos(a)*14}
    if(inFloor(S,nx,nz,5)){glowFx(f.x,10,f.z,30,f.ch.col,.3);f.x=nx;f.z=nz;const A=ANIM.get(f.id);if(A){A.x=nx;A.z=nz}}glowFx(f.x,10,f.z,30,f.ch.col,.3);f.vis=1;sfx('zap');startMove(f,'blink',o)}}}
 else if(st==='super'){f.vx=f.vz=0;if(!f.suDone&&f.t>=.85){f.suDone=true;doSuper(f,o)}if(f.t>(f.suEnd||1.4)){f.st='idle';f.vis=1}}
 else if(st==='out'||st==='ko'||st==='win'||st==='lose'||st==='intro'){f.vx=f.vz=0}}
function fMove(f,dt,S){const k=Math.exp(-FRIC*dt);if(f.slowT>FT.clk){f.vx*=.5;f.vz*=.5}f.x+=(f.vx+f.kx)*dt;f.z+=(f.vz+f.kz)*dt;if(f.st!=='out'){f.kx*=k;f.kz*=k}
 if(f.st==='air'||f.st==='out'||(f.y>0&&f.st!=='thrown')){f.vy-=GRAV*(FT.gk||1)*dt;f.y+=f.vy*dt;
  if(f.st==='out'){const gy=SLOOK[S.id].gy;if(!f.splash)roFall(f,dt);if(f.y<-gy+1&&!f.sink){f.y=-gy+1;f.vy=0;f.kx=f.kz=0;if(!f.splash){f.splash=1;roLand(f,S,gy)}}if(f.splash)roAfter(f,S,gy,dt)}
  else if(f.y<=0&&f.vy<0){f.y=0;f.vy=0;if(f.st==='air'){f.t=0;f.kx*=.35;f.kz*=.35;f.st=f.hp<=0?'ko':'down';sfx('thud');ringFx(f.x,.6,f.z,16,'#d8d0c0',.3);FT.shake=Math.max(FT.shake,2.6);gore(f,f.x,2,f.z,R(-1,1),R(-1,1),f.hp<=0?10:3)}}}}
/* walls stop you; open edges only let you through when a hit is still carrying you outward hard.
   A light hit, or one that has run out of push, leaves you teetering on the edge instead. */
const EDGE_V={hit:115,stag:115,air:62,ko:25};
/* set dressing on the floor (a bench, a planter, the crates on the pier) is solid: you are pushed out of it, and a hit that drives you into it stops there */
function propPush(f,S){if(f.st==='out'||f.st==='thrown'||f.vis<=.5)return;const P=(SM[S.id]||buildStage(S.id)).props;if(!P||!P.length)return;const rr=RAD*f.sc*.85;
 for(const q of P){if(f.y>q[4])continue;const nx=clamp(f.x,q[0]-q[2],q[0]+q[2]),nz=clamp(f.z,q[1]-q[3],q[1]+q[3]);let dx=f.x-nx,dz=f.z-nz,d=Math.hypot(dx,dz);if(d>=rr)continue;
  if(d<.01){const ex=q[2]-Math.abs(f.x-q[0]),ez=q[3]-Math.abs(f.z-q[1]);if(ex<ez){dx=Math.sign(f.x-q[0])||1;dz=0}else{dx=0;dz=Math.sign(f.z-q[1])||1}d=0;f.x=dx?q[0]+dx*(q[2]+rr):f.x;f.z=dz?q[1]+dz*(q[3]+rr):f.z}
  else{const ux=dx/d,uz=dz/d;f.x=nx+ux*rr;f.z=nz+uz*rr;dx=ux;dz=uz}
  const k=f.kx*dx+f.kz*dz;if(k<0){f.kx-=dx*k;f.kz-=dz*k}const v=f.vx*dx+f.vz*dz;if(v<0){f.vx-=dx*v;f.vz-=dz*v}}}
function edges(f,S){if(f.st==='out'||f.st==='thrown')return;const pushed=f.st==='hit'||f.st==='air'||f.st==='stag'||f.st==='ko',m=RAD;
 const goes=(nx,nz)=>{const v=(f.kx+f.vx)*nx+(f.kz+f.vz)*nz;if(v>=EDGE_V[f.st])return true;
  const k=f.kx*nx+f.kz*nz;if(k>0){f.kx-=nx*k;f.kz-=nz*k}if(!(f.teetT>FT.clk)){f.teetT=FT.clk+.9;pop('TEETER',f.x,26*f.sc,f.z,'#ffd94d');narrEdge(f)}return false};
 const out=()=>{if(FT.phase!=='fight'&&FT.phase!=='ko')return;f.st='out';f.t=0;f.vy=Math.min(Math.max(f.vy,20),60);f.splash=0;f.mv=null;const l=Math.hypot(f.kx,f.kz)||1,sp=Math.max(l,60);f.kx=f.kx/l*sp;f.kz=f.kz/l*sp;roStart(f)};
 const wall=(nx,nz)=>{const v=f.kx*nx+f.kz*nz;if(pushed&&v>75&&!(f.wallT>FT.t)){f.wallT=FT.t+.8;f.kx-=nx*v*1.4;f.kz-=nz*v*1.4;if(f.st==='hit')f.stun+=.28;f.hp=Math.max(f.hp>0?1:0,f.hp-6);pop('WALL',f.x,24,f.z,'#ffd94d');spark(f.x+nx*4,12,f.z+nz*4,-nx,-nz,14);gore(f,f.x+nx*3,12,f.z+nz*3,-nx,-nz,8);sfx('wall');FT.shake=6;FT.hstop=.08;if(f.st==='air')f.vy=Math.max(f.vy,60)}};
 if(S.r){const d=Math.hypot(f.x,f.z);if(!pushed)f.edgeGo=0;if(d<=S.r-m)f.edgeGo=0;if(d>S.r-m){if(pushed&&!S.edge[0]&&(f.edgeGo||goes(f.x/d,f.z/d))){f.edgeGo=1;if(d>S.r+1)out()}else{if(S.edge[0])wall(f.x/d,f.z/d);f.x*=(S.r-m)/d;f.z*=(S.r-m)/d}}return}
 if(!pushed||(Math.abs(f.x)<=S.hx-m&&Math.abs(f.z)<=S.hz-m))f.edgeGo=0;
 const ax=(v,h,wN,wP,isX)=>{if(v<-(h-m)){if(wN){wall(isX?-1:0,isX?0:-1);return -(h-m)}if(pushed&&(f.edgeGo||goes(isX?-1:0,isX?0:-1))){f.edgeGo=1;if(v<-(h+1))out();return v}return -(h-m)}
  if(v>h-m){if(wP){wall(isX?1:0,isX?0:1);return h-m}if(pushed&&(f.edgeGo||goes(isX?1:0,isX?0:1))){f.edgeGo=1;if(v>h+1)out();return v}return h-m}return v};
 f.x=ax(f.x,S.hx,S.edge[2],S.edge[3],true);if(f.st!=='out')f.z=ax(f.z,S.hz,S.edge[0],S.edge[1],false)}

/* ---------- specials and supers in flight ---------- */
function hazLand(h,own,vic){const k=h.kind;if(k==='wave'&&h.follow){h.x=own.x;h.z=own.z}if(h.onLand)h.onLand(h);
 if(k==='wave'){sfx('zap');if(h.quake){FT.shake=Math.max(FT.shake,5);sfx('thud')}return}
 if(k==='rushx'){sfx('swing');FT.fx.push({k:'streak',x:h.x,z:h.z,a:h.ang,t:.18,t0:.18,c:own.ch.col});return}
 if(k!=='drop')return;const b=h.boom||'big',col=h.col?'rgb('+h.col.map(v=>Math.min(255,v*255|0)).join(',')+')':'#ffe9a0';
 if(b==='nuke'){sfx('boom');FT.shake=9;glowFx(h.x,20,h.z,h.r*4.5,'#ffffff',.5);for(let i=0;i<4;i++)ringFx(h.x,1+i*8,h.z,h.r+i*16,'#ffb040',.6+i*.1);spark(h.x,6,h.z,0,1,40,'#ffb040',1.6)}
 else if(b==='water'){sfx('splash');for(let i=0;i<8;i++)FT.fx.push({k:'s',x:h.x+R(-6,6),y:2,z:h.z+R(-6,6),vx:R(-14,14),vy:R(120,240),vz:R(-14,14),t:.5,t0:.5,c:'#80d0ff',s:R(5,9)})}
 else if(b==='soft'){sfx('thud');ringFx(h.x,1,h.z,h.r,col,.25)}
 else{sfx('big');FT.shake=Math.max(FT.shake,4);ringFx(h.x,1,h.z,h.r+8,col,.35);spark(h.x,3,h.z,0,1,12)}
 if(h.rest){const fx=h.rest.fx||(h.fall&&h.fall.fx),sc=h.rest.sc||(h.fall&&h.fall.sc)||1;FT.fx.push({k:'o',fx,sc,x:h.x,z:h.z,yaw:h.rest.yaw||0,up:fx==='root',rise:h.rise,t:h.rest.t,t0:h.rest.t})}}
function hazUpdate(dt){for(const h of FT.haz){const own=FT.f[h.own],vic=FT.f[1-h.own];
  if(h.delay>0){h.delay-=dt;if(h.track&&h.delay>h.lock){h.x=vic.x+(h.ox||0);h.z=vic.z+(h.oz||0)}if(h.delay<=0)hazLand(h,own,vic);continue}
  h.life-=dt;h.x+=h.vx*dt;h.z+=h.vz*dt;if(h.tk>0)h.tk-=dt;const K=h.kind;
  if(K==='wave')h.rad+=h.spd*dt;
  else if(K==='beam'){if(h.grow)h.r=Math.min(h.r1,h.r+h.grow*dt);if(h.turn){const want=Math.atan2(vic.x-own.x,vic.z-own.z),cur=Math.atan2(h.dx,h.dz),na=cur+clamp(wrapA(want-cur),-h.turn*dt,h.turn*dt);h.dx=Math.sin(na);h.dz=Math.cos(na);own.yaw=na}}
  else if(K==='suck'){own.yaw=dirTo(own,vic);h.x=own.x+Math.sin(own.yaw)*h.front;h.z=own.z+Math.cos(own.yaw)*h.front;const dx=own.x-vic.x,dz=own.z-vic.z,d=Math.hypot(dx,dz);if(vuln(vic)&&d>h.near&&d<h.reach&&vic.st!=='air'){vic.x+=dx/d*h.pull*dt;vic.z+=dz/d*h.pull*dt}}
  else if(K==='shot'&&!inFloor(FT.stage,h.x,h.z,-90))h.life=0;
  if(!h.m||(h.hit&&!h.tick)||h.tk>0||!vuln(vic))continue;
  let on=false;const d=Math.hypot(vic.x-h.x,vic.z-h.z);
  if(h.sh==='b'){const rx=vic.x-own.x,rz=vic.z-own.z,al=rx*h.dx+rz*h.dz,pr=Math.abs(rx*h.dz-rz*h.dx);on=al>0&&al<h.len&&pr<h.r+RAD}else if(K==='wave')on=d>3&&Math.abs(d-h.rad)<6+RAD;else on=d<h.r+RAD;
  if(!on||(h.m.lv==='L'&&vic.y>3)||(K==='stamp'&&vic.y>16))continue;
  const src=h.sh==='b'||K==='burst'||K==='suck'?{x:own.x,z:own.z}:(K==='shot'||K==='stamp')?{x:h.x-h.vx*.05,z:h.z-h.vz*.05}:{x:h.x,z:h.z};
  const res=resolveHit(own,vic,h.m,Object.assign(src,{melee:false,rem:.12,dmgK:h.dmgK,super:h.super,neutral:h.neutral,any:K==='drop'||K==='rushx'||K==='cloud'||K==='wave'||K==='blast'}));h.hit=true;h.tk=h.tick||0;if(K==='shot')h.life=0;
  if(h.onHit)h.onHit(res,vic);if(res==='hit'){if(h.heal)own.hp=Math.min(own.max,own.hp+h.m.d*h.heal);if(h.pop)pop(h.pop,vic.x,28*vic.sc,vic.z,'#ffd94d',1.1)}}
 for(const h of FT.haz)if(!(h.delay>0||h.life>0)&&(h.chr||(h.fall&&h.fall.chr)))ANIM.delete('hz'+h.hid);
 FT.haz=FT.haz.filter(h=>h.delay>0||h.life>0)}
function hazDraw(){for(const h of FT.haz){const own=FT.f[h.own],vic=FT.f[1-h.own],t=time,K=h.kind;
  if(h.delay>0){const u=1-h.delay/h.d0,c=h.mc||[1,.85,.4];
   if(!h.nomark){mPush();mT(h.x,.6,h.z);mS(h.r);drawT(MESH.ring,{c,a:.5+.4*Math.sin(t*24),unlit:true});mPop();mPush();mT(h.x,.5,h.z);mS(h.r*u);drawT(MESH.disc,{c,a:.3,unlit:true});mPop()}
   const F=h.fall;if(F&&h.delay<F.t){const y=h.delay*(F.spd||520)+(F.chr?0:(FXS[F.fx]?(FXS[F.fx][1].length?4:FXS[F.fx][1]):4)*(F.sc||1)*.8);
    if(F.chr)drawFighter({id:'hz'+h.hid,ch:CHX[F.chr],x:h.x,y,z:h.z,yaw:own.yaw,st:'air',t:0},{noshadow:true});else{drawFxShape(F.fx,h.x,y,h.z,0,F.sc||1);if(F.fx==='bullet')sprite(h.x,y+6,h.z,20,[1,.6,.2],.8,true)}}
   continue}
  if(K==='shot')drawFxShape(h.fx,h.x,h.y,h.z,h.yaw,h.fx==='bubble'?h.r:1);
  else if(K==='stamp'){const sc=h.sc||1,hop=h.hopy?Math.abs(Math.sin(t*14+h.hid))*3:0;
   if(h.chr)drawFighter({id:'hz'+h.hid,ch:CHX[h.chr]||XCH[h.chr],x:h.x,y:0,z:h.z,yaw:h.yaw,st:'atk',t:.1,su:.2,ac:.3,rc:.3,mv:MV.rush},{scale:sc});
   else if(h.fxo)drawFxShape(h.fxo,h.x,FXS[h.fxo][1]*sc,h.z,h.yaw,sc);
   else{mPush();mT(h.x,hop,h.z);if(h.roll){mRY(h.yaw+1.5708);mT(0,5*sc,0);mRZ(-t*7);mT(0,-5*sc,0)}else mRY(h.yaw);mS(sc);draw(OBJ[h.obj]);mPop()}
   shadow(h.x,h.z,h.r)}
  else if(K==='beam'){const col=h.col||hex(FXS[h.fx]?FXS[h.fx][2]||'#fff3b0':'#fff3b0'),w=h.r*(1+.2*Math.sin(t*50))*clamp(h.life*5,0,1);mPush();mT(own.x+h.dx*h.len/2,11*own.sc,own.z+h.dz*h.len/2);mRY(Math.atan2(h.dx,h.dz));mPush();mS(w*1.6,w*1.6,h.len);drawT(MESH.cube,{c:col,a:.5,unlit:true,glow:true});mPop();mS(w*.7,w*.7,h.len);drawT(MESH.cube,{c:[1,1,1],a:.9,unlit:true,glow:true});mPop();sprite(own.x+h.dx*8,11*own.sc,own.z+h.dz*8,40,col,.8,true)}
  else if(K==='cloud'){const c=h.fx==='dab'?[.7,1,.6]:h.fx==='sleep'?[.7,.7,1]:[.8,.8,.7],a=clamp(h.life,0,1)*.42;for(let i=0;i<6;i++){const an=i*1.05+t*.6;sprite(h.x+Math.cos(an)*h.r*.5,8+Math.sin(t*1.3+i)*4,h.z+Math.sin(an)*h.r*.5,h.r*1.5,c,a,false)}}
  else if(K==='wave'){const c=hex(h.col),a=clamp(h.life*2,0,1);for(let i=0;i<2;i++){mPush();mT(h.x,1+i*3,h.z);mS(h.rad+i*3);drawT(MESH.ring,{c,a:a*(.9-i*.4),unlit:true,glow:true,nocull:true});mPop()}for(let i=0;i<10;i++){const an=i*.628+t;sprite(h.x+Math.cos(an)*h.rad,5,h.z+Math.sin(an)*h.rad,9,c,a*.6,true)}}
  else if(K==='drop'){const c=h.col||[1,.9,.6];sprite(h.x,20,h.z,h.r*2.2,c,.7,true,60)}
  else if(K==='actor'){const ch=CHX[h.chr]||XCH[h.chr],sc=h.sc||1,u=clamp(Math.min(h.life*3,(h.life0-h.life)*3),0,1);drawFighter({id:'hz'+h.hid,ch,x:h.x,y:0,z:h.z,yaw:h.yaw,st:h.st||'win',t,vis:u},{scale:sc,c:h.tint});
   if(h.sc>3){const hy=17*FM[ch.id].s*sc;sprite(h.x+Math.sin(h.yaw)*5*sc,hy,h.z+Math.cos(h.yaw)*5*sc,6*sc*(1+.3*Math.sin(t*20)),[1,.15,.1],.9,true)}}
  else if(K==='ray'){const a=h.from,c=h.col,w=3+Math.sin(t*40);ribbon([a[0],a[1]-w,a[2]],[a[0],a[1]+w,a[2]],[vic.x,6+w,vic.z],[vic.x,6-w,vic.z],c,c,[1,1,1],[1,1,1]);sprite(vic.x,6,vic.z,26+8*Math.sin(t*30),c,.8,true)}
  else if(K==='suck'){for(let i=0;i<8;i++){const u=((t*1.6+i/8)%1),px=lerp(vic.x,own.x,u),pz=lerp(vic.z,own.z,u);sprite(px+Math.sin(t*9+i)*4,9+Math.cos(t*7+i)*4,pz,5*(1-u)+2,[.8,1,.4],.7,true)}}}
 for(const f of FT.f){if(f.dome>0){mPush();mT(f.x,10*f.sc,f.z);mS(14*f.sc,15*f.sc,14*f.sc);drawT(MESH.sph,{c:hex(f.ch.col),a:.28+.1*Math.sin(time*20),unlit:true,glow:true});mPop()}
  if(f.st==='sp'&&f.sp.k==='pull'&&f.rope>0){const o=FT.f[1-f.ix],y=12*f.sc,ex=f.ropeHit?o.x:f.x+Math.sin(f.yaw)*60,ez=f.ropeHit?o.z:f.z+Math.cos(f.yaw)*60,c=hex(f.sp.fx==='water'?'#60b8f8':f.sp.fx==='towel'?'#f4f4f4':'#c8c8d0');ribbon([f.x,y-1,f.z],[f.x,y+1,f.z],[ex,y+1,ez],[ex,y-1,ez],c,c,c,c)}
  if(f.st==='super'&&f.t<.85){sprite(f.x,12*f.sc,f.z,50+30*Math.sin(time*30),hex(f.ch.col),.5,true);mPush();mT(f.x,.6,f.z);mS(10+f.t*30);drawT(MESH.ring,{c:hex(f.ch.col),a:.8,unlit:true,glow:true});mPop()}}}
function fxUpdate(dt){for(const p of FT.fx){p.t-=dt;if(p.k==='s'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=300*dt}}for(const p of FT.fx)if(p.k==='b'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=420*dt;if(p.y<=.3&&p.vy<0){if(p.dec)splat(p.x,p.z,p.s*R(.7,1.5),p.c);p.t=0}}FT.fx=FT.fx.filter(p=>p.t>0);for(const p of FT.pop)p.t-=dt;FT.pop=FT.pop.filter(p=>p.t>0)}
function fxDraw(){for(const d of FT.dec){mPush();mT(d.x,.42,d.z);mRY(d.a);mS(d.r,1,d.r*.72);drawT(MESH.disc,{c:hex(d.c),a:.82,unlit:true});mPop()}
 for(const p of FT.fx){const u=clamp(p.t/p.t0,0,1);if(p.k==='b')sprite(p.x,p.y,p.z,p.s,hex(p.c),1,false,p.tooth?p.s*1.4:undefined);else if(p.k==='s')sprite(p.x,p.y,p.z,p.s*u+1,hex(p.c),u,true);
  else if(p.k==='r'){mPush();mT(p.x,p.y,p.z);mS(p.r*(1.2-u));drawT(MESH.ring,{c:hex(p.c),a:u*.9,unlit:true,glow:true,nocull:true});mPop()}
  else if(p.k==='o'){const F=FXS[p.fx],sz=(F[1].length?4:F[1])*p.sc,e=Math.min(1,p.t*5),up=p.rise?Math.min(1,(p.t0-p.t)*9):1;drawFxShape(p.fx,p.x,p.y!==undefined?p.y:(sz*.8*up-sz*(1-up)),p.z,p.yaw||0,p.sc*e,undefined,true,p.up)}
  else if(p.k==='g')sprite(p.x,p.y,p.z,p.s*(1.4-u*.4),hex(p.c),u*.8,true);
  else if(p.k==='streak'){const c=hex(p.c),dx=Math.sin(p.a)*40,dz=Math.cos(p.a)*40;ribbon([p.x-dx,9,p.z-dz],[p.x-dx,13,p.z-dz],[p.x+dx,13,p.z+dz],[p.x+dx,9,p.z+dz],c,c,[1,1,1],[1,1,1]);sprite(p.x,11,p.z,26*u,[1,1,1],u,true)}}}

/* ---------- the round ---------- */
function endRound(win,text){if(FT.phase!=='fight')return;FT.phase='ko';FT.pt=0;FT.winner=win;FT.koText=text;FT.slow=1.3;sfx('ko');if(FT.ro&&FT.ro.f.st==='out'&&!FT.ro.f.splash)FT.koPend=text;else announce(text,2);FT.shake=11;FT.zoom=1.4;
 for(const f of FT.f){f.buf=null}}
function fightUpdateCore(dt){if(!FT.on)return;const[a,b]=FT.f,S=FT.stage,train=FT.cfg.mode==='train';FT.t+=dt;FT.pt+=dt;
 if(FT.ann){FT.ann.t-=dt;if(FT.ann.t<=0)FT.ann=null}for(let i=0;i<2;i++)if(FT.call[i]){FT.call[i].t-=dt;if(FT.call[i].t<=0)FT.call[i]=null}
 if(FT.shake>0)FT.shake=Math.max(0,FT.shake-dt*16);if(FT.flash>0)FT.flash-=dt;if(FT.hzL&&(FT.hzL.t-=dt)<=0)FT.hzL=null;
 if(FT.phase==='replay'){if(rpTick(dt))toWin();return}
 if(FT.phase==='intro'){if(FT.pt>1.25&&!FT.said){FT.said=1;announce('FIGHT!',.8);sfx('bell')}if(FT.pt>1.75){FT.phase='fight';FT.said=0;a.st=b.st='idle';a.t=b.t=0;misCall(a,b,1);misCall(b,a,1)}}
 if(FT.cine){const C=FT.cine;const skp=FT.f.some(f=>f.ctl.type==='dev'&&f.ctl.dev&&f.ctl.dev.pr.a);if(skp&&C.k==='gild'&&C.t>.8&&C.t<C.T-.4)C.t=C.T-.4;if(skp&&C.k==='pod'&&C.t>1&&C.t<C.vt)C.t=C.vt;C.t+=dt;if(C.tick)C.tick(C,dt);if(C.t>=C.T){FT.cine=null;if(C.done)C.done()}return}
 if(FT.freeze>0){FT.freeze-=dt;if(FT.frz)FT.frz.t+=dt;if(FT.freeze<=0)FT.frz=null;return}
 if(FT.hstop>0){FT.hstop-=dt;return}
 if(FT.slow>0){FT.slow-=dt;dt*=.3}
 ADT=dt;
 FT.clk+=dt;if(FT.later.length){const L=FT.later.filter(l=>l.t<=FT.clk);FT.later=FT.later.filter(l=>l.t>FT.clk);for(const l of L)l.fn()}
 for(const f of FT.f)if(progd(f)&&(f.progT=(f.progT||0)-dt)<=0){f.progT=1.15;pop(pick(HBTP),f.x,34*f.sc,f.z,'#40ff90',1.4);ringFx(f.x,22*f.sc,f.z,9,'#7a2ab0',.5)}
 const I0=readCtl(a,b,dt),I1=readCtl(b,a,dt);fThink(a,b,I0,dt);fThink(b,a,I1,dt);
 fMove(a,dt,S);fMove(b,dt,S);checkHit(a,b);checkHit(b,a);hazUpdate(dt);fxUpdate(dt);
 /* bodies do not overlap */
 if(a.y<6&&b.y<6&&a.st!=='thrown'&&b.st!=='thrown'&&a.st!=='out'&&b.st!=='out'&&a.vis>.5&&b.vis>.5){const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),mn=RAD*(a.sc+b.sc);if(d<mn){const ux=d>.01?dx/d:1,uz=d>.01?dz/d:0,p=(mn-d)/2;a.x-=ux*p;a.z-=uz*p;b.x+=ux*p;b.z+=uz*p}}
 propPush(a,S);propPush(b,S);edges(a,S);edges(b,S);if(FT.phase==='fight'||FT.phase==='ko')rpRecord();
 if(FT.phase==='fight'){narrTick();if(FT.cfg.party)partyTick(dt);else if(SET.hazard&&!train)hzTick(dt);if(FT.phase!=='fight'){}else if(FT.timer>0&&!train){FT.timer-=dt;if(FT.timer<=0){FT.timer=0;const pa=FT.cfg.party?partyScore(a):a.hp/a.max,pb=FT.cfg.party?partyScore(b):b.hp/b.max;endRound(pa===pb?-1:pa>pb?0:1,'TIME UP')}}
  const oa=a.st==='out',ob=b.st==='out',da=a.hp<=0,db=b.hp<=0;
  if(train){trialTick(dt);tapeTick(dt);for(const f of FT.f){if(f.st==='out'||(f.hp<=0&&(f.st==='ko'))){f.resetT=(f.resetT||0)+dt;if(f.resetT>1){f.resetT=0;f.hp=f.max;f.red=f.max;f.st='idle';f.y=0;f.kx=f.kz=0;if(!inFloor(S,f.x,f.z,6)){f.x=f.ix?20:-20;f.z=0}}}else if(f.st==='idle'&&f.hp<f.max&&f.combo===0)f.hp=Math.min(f.max,f.hp+dt*40);if(f.ctl.type!=='dev'||f.hp<=0){}f.meter=Math.min(100,f.meter+dt*12)}}
  else if(oa||ob)endRound(oa&&ob?-1:oa?1:0,S.out);
  else if(da||db)endRound(da&&db?-1:da?1:0,da&&db?'DOUBLE K.O.':(da?b:a).hp>=(da?b:a).max?'PERFECT':'K.O.')}
 else if(FT.phase==='ko'){if(FT.pt>2.3){if(rpWanted(FT.winner))rpStart();else toWin()}}
 else if(FT.phase==='win'){if(FT.pt>(FT.quote?3.2:1.8)){const need=FT.cfg.rounds,w=FT.f.findIndex(f=>f.wins>=need);if(w>=0){FT.phase='done';FT.matchWin=w;recMatch(w);G.matchEnd(w)}else{FT.round++;roundReset()}}}}
function toWin(){FT.phase='win';FT.pt=0;const w=FT.winner;{if(w>=0){const W=FT.f[w],L=FT.f[1-w];W.wins++;if(W.st==='idle'||W.st==='block'||W.st==='hit'){W.st='win';W.t=0}if(L.st==='idle'||L.st==='block'){L.st='lose';L.t=0}
     let line=L.ch.side==='MB'||!W.ch.burn?pick(W.ch.q.slice(1)):Math.random()<.5?pick(W.ch.q.slice(1)):pick(W.ch.burn).replace('{T}',L.ch.n);
     if(W.ch.id==='brick'&&Math.random()<.2)line=pick(JL.means).toUpperCase();else line=jLine(W,L)||line;if(isMis(W,L))line=pick(MIS.win);else if(isMis(L,W)){line=pick(MIS.back[W.ch.id]).toUpperCase();later(1.2,()=>callout(L,pick(MIS.lose)))}FT.quote={ix:w,txt:line};announce(W.ch.n+' WINS',2)}
    else{FT.quote=null;announce('DRAW',2)}}}
function fightCam(dt){if(FT.phase==='replay'){rpCam();return}const[a,b]=FT.f;let mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,my=9+Math.max(0,(a.y+b.y)*.3),dx=b.x-a.x,dz=b.z-a.z,sep=Math.hypot(dx,dz);
 if(a.st==='out'||b.st==='out'){const o=a.st==='out'?a:b,k=a.st==='out'?b:a;mx=lerp(k.x,o.x,.6);mz=lerp(k.z,o.z,.6);my=6+o.y*.5}
 const RC=roCam(dt);if(RC){mx=RC[0];mz=RC[1];my=RC[2]}
 if(!RC&&sep>9&&a.vis>.5&&b.vis>.5){const perp=Math.atan2(dx,dz)+1.5708,d0=wrapA(perp-CAMF.a),d1=wrapA(perp+3.1416-CAMF.a),df=Math.abs(d0)<Math.abs(d1)?d0:d1;CAMF.a+=df*clamp(dt*3.2,0,1)}
 let D=clamp(sep*.72+56,72,190)*Math.max(1,1.45/RN.asp),h=15+D*.15,fov=.72;if(RC){D=RC[3];h=RC[4]}
 if(FT.zoom>0){FT.zoom=Math.max(0,FT.zoom-dt*3.2);D*=1-.16*Math.min(1,FT.zoom);fov-=.05*Math.min(1,FT.zoom)}
 if(FT.frz){const f=FT.frz;mx=f.x;mz=f.z;my=12*f.sc;D=58;h=14}
 else if(FT.pod&&FT.pod.cam){const P=FT.pod;mx=P.x;mz=P.z;my=P.my;D=P.D;h=P.h;CAMF.a=P.a}
 else if(FT.phase==='intro'){D*=1+.5*Math.max(0,1-FT.pt/1.4)}
 else if(FT.phase==='win'&&FT.winner>=0){const f=FT.f[FT.winner];mx=f.x;mz=f.z;my=11*f.sc;D=62;h=13}
 const k=!CAMF.init||(FT.pod&&FT.pod.cut)?1:clamp(dt*(FT.frz||FT.zoom>0||RC?11:5),0,1);if(FT.pod)FT.pod.cut=0;CAMF.x=lerp(CAMF.x,mx,k);CAMF.z=lerp(CAMF.z,mz,k);CAMF.d=lerp(CAMF.d,D,k);CAMF.y=lerp(CAMF.y===undefined?my:CAMF.y,my,k);CAMF.h=lerp(CAMF.h===undefined?h:CAMF.h,h,k);CAMF.init=true;
 let A=CAMF.a;if(FT.phase==='intro')A+=Math.max(0,1-FT.pt/1.4)*1.1;if(FT.phase==='win')A+=Math.sin(FT.pt*.5)*.5;
 CAMF.aa=A;if(FT.phase==='win'&&FT.winner>=0){const f=FT.f[FT.winner];if(f.st==='win')f.yaw+=wrapA(A-f.yaw)*clamp(dt*6,0,1)}const sh=SET.shake?FT.shake:0,sx=R(-sh,sh)*.5,sy=R(-sh,sh)*.5;
 if(window.__cam){setCam(window.__cam[0],window.__cam[1],.6);return}
 setCam([CAMF.x+Math.sin(A)*CAMF.d+sx,CAMF.y+CAMF.h+sy,CAMF.z+Math.cos(A)*CAMF.d],[CAMF.x+sx,CAMF.y+sy,CAMF.z],fov)}
function fightDraw(dt){if(FT.hstop>0||FT.freeze>0)ADT=FT.freeze>0?dt:0;stageLight(FT.stage.id);fightCam(dt);frameBegin();drawStage(FT.stage.id,CAMF.aa);
 const mir=FT.f[0].ch===FT.f[1].ch;
 const rp=FT.phase==='replay';if(rp)ADT=dt;
 for(const f of(rp?rpFrame():FT.f)){const o={};if(f.flash>0)o.add=f.flash>.06?.55:.25;if(mir&&f.ix)o.c=[.72,.78,1.3];
  if(FT.frz&&FT.frz!==f)o.c=[.4,.4,.5];if(f.glT>FT.clk&&((time*24)|0)%3===0){o.add=.5;o.c=[R(.4,1.4),R(.4,1.4),R(.4,1.4)]}if(f.goldA!==undefined){const g=time-f.goldA;if(g<1.5)o.gold=g<.5?1:1-(g-.5)}if(f.st==='getup'&&((time*20)|0)%2)o.add=.2;
  if(f.big&&FT.clk<f.big.b)o.scale=1+.75*clamp(Math.min((FT.clk-f.big.a)*3,(f.big.b-FT.clk)*3),0,1);
  if(f.psc&&f.psc!==1)o.scale=(o.scale||1)*f.psc;if(f.tint&&!o.c)o.c=f.tint;
  drawFighter(f,o)}
 if(FT.cfg.party)partyDraw();if(FT.limbs)limbDraw();if(!rp){hazDraw();podDraw();finDraw()}fxDraw();frameEnd()}

