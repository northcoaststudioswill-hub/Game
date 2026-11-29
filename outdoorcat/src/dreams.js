/* =====================================================================
   OUTDOOR CAT — CAT'S-EYE DREAMS
   Nap in the sunny window at home and you dream. Three dreams, in turn:
   THE YARN CANYON  giant balls of yarn roll down the canyon; dodge them
                    (they bounce you, they never hurt) and gather fish
                    crackers. Dream perk: carry one more thing next trip.
   THE TUNA MOON    a pale moon that smells of tuna, low gravity: POUNCE
                    is a huge floaty leap, and some stars only come down
                    to a cat in the air. Perk: a little faster next trip.
   THE RED DOT      a living room the size of a park and THE DOT. Catch it
                    five times. It does not want to be caught. Perk: one
                    more pounce next trip.
   Do well enough (most of them) and you wake up with the perk; either way
   you wake up in the window, warm.
   ===================================================================== */
'use strict';
const DREAMS=[{id:'yarn',n:'THE YARN CANYON',goal:8,time:45,ground:'#c87890',sky:'#f8c8d8',perk:'ONE MORE THING TO CARRY NEXT TRIP',need:5},
 {id:'moon',n:'THE TUNA MOON',goal:8,time:45,ground:'#e8e0a8',sky:'#1a1838',perk:'A LITTLE FASTER NEXT TRIP',need:5},
 {id:'laser',n:'THE RED DOT',goal:5,time:40,ground:'#c8a070',sky:'#f0e0c8',perk:'ONE MORE POUNCE NEXT TRIP',need:3}];
const DRW=400;let DR=null;
BADGES.push(['dream','SWEET DREAMS','Wake up from a dream with its perk.',()=>(SV.stats.dreams||0)>=1,'#c8a8f8']);
function dreamStart(){const D=DREAMS[(SV.dreamN||0)%DREAMS.length];SV.dreamN=(SV.dreamN||0)+1;DR={D,t:0,score:0,objs:[],pick:[],z:0,vz:0,dash:0,end:0,keep:{x:C.x,y:C.y,ax:C.ax,ay:C.ay}};
 C.x=DRW/2;C.y=DRW/2+60;C.ax=0;C.ay=-1;CAM.init=false;
 if(D.id==='yarn'){for(let k=0;k<6;k++)DR.objs.push({x:R(40,DRW-40),y:40+k*58,vx:(k%2?1:-1)*R(70,130),r:20,c:['#e84a6a','#58a8f8','#f8d030','#a8f080','#c878f0','#f89040'][k]});for(let k=0;k<12;k++)DR.pick.push({x:R(30,DRW-30),y:R(30,DRW-30),h:0})}
 if(D.id==='moon'){for(let k=0;k<12;k++)DR.pick.push({x:R(30,DRW-30),y:R(30,DRW-30),h:k%3===0?26:0});for(let k=0;k<7;k++)DR.objs.push({x:R(20,DRW-20),y:R(20,DRW-20),r:R(14,30)})}
 if(D.id==='laser'){DR.dot={x:DRW/2,y:120,vx:90,vy:60,t:0};for(const[x,y,w,h]of[[60,40,120,40],[260,300,100,50],[330,90,40,90]])DR.objs.push({x,y,w,h})}
 state='dream';snd(392,.6,523,'sine',.03);setTimeout(()=>snd(523,.8,659,'sine',.03),400)}
function dreamUpdate(dt){const D=DR.D;if(DR.end>0){DR.end-=dt;if(DR.end<=0)dreamWake();return}DR.t+=dt;
 /* moving in a dream */const sp=(D.id==='moon'?95:120)*(DR.dash>0?2.2:1),l=Math.hypot(IN.mx,IN.my);if(l>.2){C.ax=IN.mx/l;C.ay=IN.my/l;C.x+=IN.mx/Math.max(1,l)*sp*dt;C.y+=IN.my/Math.max(1,l)*sp*dt;C.mv=true}else C.mv=false;
 C.x=clamp(C.x,10,DRW-10);C.y=clamp(C.y,10,DRW-10);if(DR.dash>0)DR.dash-=dt;
 if(IN.pdash&&DR.z<=0){if(D.id==='moon'){DR.vz=70;snd(330,.3,660,'sine',.03)}else{DR.dash=.25;snd(500,.08,800,'triangle',.03)}}
 if(D.id==='moon'){DR.vz-=55*dt;DR.z=Math.max(0,DR.z+DR.vz*dt);if(DR.z<=0)DR.vz=0}
 /* the pieces */
 if(D.id==='yarn')for(const o of DR.objs){o.x+=o.vx*dt;if(o.x<-60)o.x=DRW+60;if(o.x>DRW+60)o.x=-60;const d=Math.hypot(C.x-o.x,C.y-o.y);if(d<o.r+6){const a=Math.atan2(C.y-o.y,C.x-o.x);C.x=o.x+Math.cos(a)*(o.r+10);C.y=o.y+Math.sin(a)*(o.r+10);if(!o.bt||o.bt<DR.t){o.bt=DR.t+.5;ftxt0('BOING');snd(180,.15,90,'sine',.04)}}}
 for(const p of DR.pick){if(p.got)continue;if(Math.hypot(C.x-p.x,C.y-p.y)<12&&(!p.h||DR.z>p.h*.6)){p.got=true;DR.score++;snd(880+DR.score*40,.08,0,'triangle',.035)}}
 if(D.id==='laser'){const o=DR.dot;o.t-=dt;if(o.t<=0){o.t=R(.4,1.2);const a=R(0,6.283),s=R(80,200);o.vx=Math.cos(a)*s;o.vy=Math.sin(a)*s}
  /* it runs from a cat that gets close */const dd=Math.hypot(o.x-C.x,o.y-C.y);if(dd<60&&Math.random()<dt*3){const a=Math.atan2(o.y-C.y,o.x-C.x)+R(-.8,.8);o.vx=Math.cos(a)*210;o.vy=Math.sin(a)*210}
  o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<10||o.x>DRW-10)o.vx=-o.vx;if(o.y<10||o.y>DRW-10)o.vy=-o.vy;o.x=clamp(o.x,10,DRW-10);o.y=clamp(o.y,10,DRW-10);
  if(dd<11){DR.score++;snd(1046,.1,0,'square',.03);o.x=R(30,DRW-30);o.y=R(30,DRW-30);o.t=0}}
 if(DR.score>=D.goal||DR.t>=D.time){DR.end=2.6;DR.won=DR.score>=D.need;if(DR.won){SV.buff=Object.assign(SV.buff||{},{dream:D.id});SV.stats.dreams=(SV.stats.dreams||0)+1}svSave()}}
let dreamMsg=null;const ftxt0=s=>{dreamMsg={s,t:.8}};
function dreamWake(){const K=DR.keep;C.x=K.x;C.y=K.y;C.ax=K.ax;C.ay=K.ay;CAM.init=false;state='house';C.stretch=1.5;const D=DR.D,w=DR.won;DR=null;
 say(w?'YOU WAKE UP IN THE WINDOW, WARM. DREAM PERK: '+D.perk+'.':'YOU WAKE UP IN THE WINDOW, WARM. (THE DREAM GOT AWAY.)',4,'#c8a8f8')}
function sceneDream(dt){const D=DR.D,night=D.id==='moon';setLight([.3,.9,.4],night?[.7,.7,.8]:[1,.95,.9],night?[.35,.33,.5]:[.62,.58,.62]);setFog(D.sky,500,900);camSet(C.x,C.y-10,dt,190,1.04);frameBegin();
 mPush();mT(DRW/2,-1,DRW/2);mS(DRW+400,2,DRW+400);draw(MESH.cube,{c:hex(D.ground)});mPop();
 /* a pattern on the dream floor, so you can tell you are moving */
 {const g2=hex(D.ground).map(v=>Math.min(1,v*1.12));for(let i=-2;i<12;i++)for(let j=-2;j<12;j++){if((i+j)&1)continue;mPush();mT(i*40+20,.05,j*40+20);mS(40,.1,40);draw(MESH.cube,{c:g2});mPop()}}
 /* the edge of the dream: soft posts */
 for(let k=0;k<24;k++){const a=k/24*6.283;sprite(DRW/2+Math.cos(a)*(DRW*.75),18,DRW/2+Math.sin(a)*(DRW*.75),26,hex(D.id==='moon'?'#8080c0':'#ffffff'),.35,true)}
 if(D.id==='yarn'){for(const s of[-1,1]){mPush();mT(s<0?-30:DRW+30,30,DRW/2);mS(40,60,DRW+200);draw(MESH.cube,{c:hex('#a85878')});mPop()}
  for(const o of DR.objs){shadow(o.x,o.y,o.r);mPush();mT(o.x,o.r,o.y);mRZ(-o.x/o.r*Math.sign(o.vx||1));mS(o.r);draw(MESH.sph,{c:hex(o.c)});mPop();for(let k=0;k<3;k++){mPush();mT(o.x,o.r,o.y);mRZ(-o.x/o.r+k);mS(o.r*1.02,o.r*.15,o.r*1.02);draw(MESH.sph,{c:hex('#ffffff'),});mPop()}}}
 if(D.id==='moon'){for(const o of DR.objs){mPush();mT(o.x,.2,o.y);mS(o.r,.3,o.r);draw(MESH.cyl,{c:hex('#c8c088')});mPop()}for(let k=0;k<40;k++)sprite(DRW/2+Math.cos(k*2.4)*600,120+Math.sin(k*1.7)*80,DRW/2+Math.sin(k*1.3)*600,3,hex('#ffffff'),.8,true)}
 if(D.id==='laser'){for(const o of DR.objs){mPush();mT(o.x+o.w/2,14,o.y+o.h/2);mS(o.w,28,o.h);draw(MESH.cube,{c:hex('#7a5aa8')});mPop()}const o=DR.dot;sprite(o.x,1,o.y,8,hex('#ff2030'),1,true);sprite(o.x,1,o.y,20,hex('#ff2030'),.35,true)}
 for(const p of DR.pick){if(p.got)continue;const y=(p.h||0)+4+Math.sin(time*3+p.x)*1.5;if(D.id==='yarn'){mPush();mT(p.x,y,p.y);mRY(time*2);mS(5,2,3);draw(MESH.cube,{c:hex('#f8a040')});mPop()}else{sprite(p.x,y,p.y,8,hex('#fff4a0'),1,true);if(p.h)ringAt(p.x,p.y,6,'#fff4a0',.4,true)}}
 shadow(C.x,C.y,5.4);drawBeast(myCat(),'dreamcat',C.x,C.y,Math.atan2(C.ax,C.ay),{cat:1,y:DR.z,happy:true,nosit:C.mv,jump:DR.z>0?clamp(.5-DR.vz/140,0,1):-1,dash:DR.dash>0});
 frameEnd()}
function hudDream(){const D=DR.D;r('rgba(20,10,30,.7)',0,0,VW,22);text('DREAM: '+D.n,10,6,1,'#c8a8f8',null);text(Math.max(0,Math.ceil(D.time-DR.t))+'s',VW-10,6,1,'#ffffff',null,'right');
 ctext((D.id==='laser'?'CAUGHT THE DOT ':D.id==='yarn'?'FISH CRACKERS ':'STARS ')+DR.score+'/'+D.goal,28,2,'#ffd94d','#120a18');
 if(DR.t<4)ctext(D.id==='yarn'?'DODGE THE YARN. GATHER THE CRACKERS.':D.id==='moon'?'POUNCE TO LEAP. SOME STARS ARE HIGH UP.':'CATCH THE DOT. IT WILL NOT MAKE IT EASY.',VH-40,1,'#ffffff','#120a18');
 if(dreamMsg&&(dreamMsg.t-=1/60)>0)ctext(dreamMsg.s,VH/2-40,2,'#ffffff','#120a18');
 if(DR.end>0){hx.globalAlpha=Math.min(1,(2.6-DR.end)/1.2);r('#f8f0ff',0,0,VW,VH);hx.globalAlpha=1;ctext(DR.won?'THE DREAM GIVES YOU SOMETHING: '+D.perk:'THE DREAM FADES...',VH/2,1,'#5a4a7a',null)}}
/* hooks: the nap, the state, the perk next trip */
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='dream'&&DR){time+=dt;IN=readIn();dreamUpdate(dt);return}gu(dt)}})();
(()=>{const ds=drawScene;drawScene=function(dt){if(state==='dream'&&DR){ADT=dt;return sceneDream(dt)}return ds(dt)}})();
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='dream'&&DR){hx.setTransform(hudS,0,0,hudS,0,0);hudDream()}}})();
/* the perk is kept apart from the home buffs (those are used up as the trip starts) */
(()=>{const rs=raidStart;raidStart=function(){const b=SV.buff||{};SV.dreamOn=b.dream||null;delete b.dream;const r0=rs.apply(this,arguments);if(SV.dreamOn){const D=DREAMS.find(x=>x.id===SV.dreamOn);if(D)setTimeout(()=>say('DREAM PERK: '+D.perk.replace(' NEXT TRIP','')+'.',3,'#c8a8f8'),2800)}return r0}})();
(()=>{const he=homeEnter;homeEnter=function(){SV.dreamOn=null;return he.apply(this,arguments)}})();
(()=>{const cs=catStats;catStats=function(){const s=cs(),d=SV.dreamOn;if(d==='yarn')s.pack+=1;if(d==='moon')s.spd*=1.12;if(d==='laser')s.charges+=1;return s}})();
