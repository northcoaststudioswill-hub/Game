/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — ring outs
   Going over the edge used to be a fall and three rings. Now: the edge
   bursts, the fight stops for a beat, the one going over shouts, tumbles
   and whistles down, the camera goes out past the edge and watches them
   fall with the stage behind them, and what they land in decides the rest:
   water (a column of spray, then they sink), lava (sparks, then they sink),
   or the ground (dust, a bounce, and they lie there).
   ===================================================================== */
'use strict';
function roStart(f){if(FT.ro&&FT.ro.f===f)return;FT.ro={f,t0:FT.clk,a:Math.atan2(f.x,f.z)};const o=FT.f[1-f.ix];
 ringFx(f.x,1.2,f.z,34,'#ff8040',.45);ringFx(f.x,1.2,f.z,18,'#ffffff',.3);spark(f.x,6,f.z,f.kx,f.kz,26,'#ffb060',1.7);glowFx(f.x,8,f.z,70,'#ffd0a0',.3);
 for(let i=0;i<14;i++){const a=Math.atan2(f.kx,f.kz)+R(-.9,.9),v=R(30,90);FT.fx.push({k:'s',x:f.x,y:1,z:f.z,vx:Math.sin(a)*v,vy:R(20,90),vz:Math.cos(a)*v,t:R(.5,.9),t0:.9,c:'#c8b8a0',s:R(2,4)})}
 FT.hstop=Math.max(FT.hstop||0,.14);FT.shake=Math.max(FT.shake,8);FT.flash=Math.max(FT.flash||0,.08);sfx('big');crowdHit(1);
 callout(f,pick(f.ch.hurt&&f.ch.hurt.length?f.ch.hurt:['WHOA!']));if(o&&o.ch.q&&Math.random()<.6)later(.5,()=>callout(o,pick(o.ch.q)));
 snd(1300,1.6,160,'sine',.045)}
function roFall(f,dt){f._flip=(f._flip||0)-dt*7.5;if(f.y<-3&&Math.random()<.7)FT.fx.push({k:'s',x:f.x+R(-3,3),y:f.y+10*f.sc+R(-3,3),z:f.z+R(-3,3),vx:0,vy:-f.vy*.15,vz:0,t:.3,t0:.3,c:'#ffffff',s:R(1.5,3)})}
function roLand(f,S,gy){if(FT.koPend&&FT.phase==='ko'){announce(FT.koPend,1.8);FT.koPend=null}const K=SLOOK[S.id],y=-gy+1.6,kind=K.lava?'lava':K.water?'water':'ground',far=gy>40;f._flip=0;
 if(kind==='ground'){sfx('thud');sfx('big');FT.shake=Math.max(FT.shake,far?12:7);for(let i=0;i<3;i++)ringFx(f.x,y,f.z,22+i*16,'#d8d0c0',.5+i*.15);
  for(let i=0;i<30;i++){const a=R(0,6.2832),v=R(50,130);FT.fx.push({k:'s',x:f.x,y:y+1,z:f.z,vx:Math.sin(a)*v,vy:R(15,70),vz:Math.cos(a)*v,t:R(.5,1),t0:1,c:'#d8c8b0',s:R(3,6)})}
  pop(far?'...THUD.':'THUD',f.x,y+26,f.z,'#ffffff',1.3);f.vy=far?70:45;f._flip=-1.45;f.lie=1;return}
 const wat=kind==='water',c=wat?'#d8f4ff':'#ffa040',c2=wat?'#88c8f0':'#ff5020';sfx('splash');FT.shake=Math.max(FT.shake,far?10:6);
 for(let i=0;i<4;i++)ringFx(f.x,y,f.z,26+i*18,i%2?c2:c,.6+i*.15);glowFx(f.x,y+4,f.z,wat?60:90,wat?'#e8f8ff':'#ff8030',.5);
 for(let i=0;i<46;i++){const a=R(0,6.2832),v=R(0,45),col=i<30;FT.fx.push({k:'s',x:f.x+R(-4,4),y,z:f.z+R(-4,4),vx:Math.sin(a)*v,vy:col?R(140,290):R(40,110),vz:Math.cos(a)*v,t:R(.7,1.3),t0:1.3,c:i%3?c:c2,s:R(3,7)})}
 if(!wat)for(let i=0;i<12;i++)later(i*.08,()=>snd(R(2000,4000),.06,R(800,1500),'sawtooth',.012));
 pop(wat?'SPLOOSH':'TSSSSS',f.x,y+30,f.z,wat?'#c8f0ff':'#ffb040',1.4);f.sink=1}
function roAfter(f,S,gy,dt){if(f.lie){f._flip=-1.45;return}if(!f.sink)return;f.vy=-6;f._flip=0;const K=SLOOK[S.id],y=-gy+1;
 if(Math.random()<.35)FT.fx.push({k:'s',x:f.x+R(-5,5),y:y+R(0,2),z:f.z+R(-5,5),vx:0,vy:R(10,30),vz:0,t:.5,t0:.5,c:K.lava?'#ffa040':'#e8f8ff',s:R(1.5,3)});
 if(f.y<y-26*f.sc)f.vis=0}
/* the camera, while someone is going over: out past the edge, looking back at them with the stage behind */
function roCam(dt){const RO=FT.ro;if(!RO||FT.phase==='replay'||FT.phase==='win'||FT.frz)return null;const o=RO.f,e=FT.clk-RO.t0;if(o.st!=='out'||e>3.4)return null;
 const fall=Math.max(0,-o.y);if(FT.koPend&&e>1.5){announce(FT.koPend,1.8);FT.koPend=null}CAMF.a+=wrapA(RO.a-CAMF.a)*clamp(dt*3,0,1);return[o.x,o.z,o.y+8*o.sc,62+Math.min(30,fall*.2),18+Math.min(46,fall*.3)]}
