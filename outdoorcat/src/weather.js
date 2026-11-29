/* =====================================================================
   OUTDOOR CAT — WEATHER AND SEASONS
   Three more kinds of day, each with real-life trouble in it:
   SNOW DAY   the yards are white, the streets are plowed. You are slower in
              snow and you leave tracks (anyone looking for you follows them:
              heat cools slower). Cars cannot stop: braking is about a quarter as good,
              and there are more wrecks. Fewer people out.
   FOGGY MORNING  you can see half a block. So can the drivers: they spot a
              cat in the road much later. Animals notice you later too.
   HALLOWEEN NIGHT  you go out at dusk. Trick-or-treaters in costumes on every
              sidewalk, pumpkins glowing on porches, and the neighbors put
              out bowls of cat treats. A black cat gets noticed.
   Snow only in the winter months, Halloween mostly in late October (the
   real calendar), fog any time.
   And THE CROW'S TIP: on the gate screen, once the Crow trusts you, trade
   him one shiny thing for where the good stuff is today.
   ===================================================================== */
'use strict';
Object.assign(DAYS,{snow:{n:'SNOW DAY',d:'The yards are white and the streets are plowed. You leave tracks. Cars cannot stop.'},
 fog:{n:'FOGGY MORNING',d:'Half a block and then nothing. The drivers cannot see you either.'},
 halloween:{n:'HALLOWEEN NIGHT',d:'Out at dusk. Kids in costumes everywhere, and treat bowls out for the cats.'}});
CONT.treats={n:'TREAT BOWL',t:.8,n0:1,n1:2,table:[['tuna',4],['wing',3],['catnip',1],['bones',2]]};
(()=>{const roll=rollDay;rollDay=function(){roll();if(SV.stats.trips<1)return;const d=new Date(),m=d.getMonth(),day=d.getDate(),r=Math.random();
 if(m===9&&day>=24&&r<.5)TODAY='halloween';else if((m>=10||m<=2)&&r<.3)TODAY='snow';else if(r>.88)TODAY='fog';else if(r>.84&&m!==9)TODAY='halloween'}})();
const snowDay=()=>RUN&&RUN.today==='snow',fogDay=()=>RUN&&RUN.today==='fog',halloween=()=>RUN&&RUN.today==='halloween';
/* the ground cats sink into: grass, parks, woods, dirt, trails */
const SNOWG={0:1,3:1,6:1,7:1,9:1};
const onSnow=()=>snowDay()&&!C.up&&RUN.M.cell&&SNOWG[RUN.M.cell(C.x,C.y)]===1;

function wxStart(){RUN.prints=[];RUN.pumpkins=[];RUN.tip=null;const M=RUN.M;
 if(RUN.today==='halloween'){RUN.t=RAID.dusk-10;
  /* pumpkins on porches, treat bowls on some of them */
  const H=(M.H||[]).filter(h=>h.kind==='house');for(let k=0;k<Math.min(70,H.length);k++){const h=H[(Math.random()*H.length)|0],d=[[0,1],[0,-1],[1,0],[-1,0]][h.face||0],fd=(h.face||0)<2?h.h:h.w,x=h.x+h.w/2+d[0]*(fd/2+6)+R(-10,10),y=h.y+h.h/2+d[1]*(fd/2+6);
   if(mapBlocked(M,x,y,3))continue;RUN.pumpkins.push({x,y,s:R(.8,1.3)});if(Math.random()<.45)RUN.cont.push({kind:'treats',x:x+R(-8,8),y:y+6,ry:0,id:'tr'+k})}
  say('HALLOWEEN. THE KIDS ARE OUT. SO ARE THE TREATS.',3.5,'#ff9a30')}
 if(RUN.today==='snow')say('SNOW. THE STREETS ARE PLOWED. THE YARDS ARE NOT. CARS SLIDE.',3.5,'#e8f4ff');
 if(RUN.today==='fog')say('FOG. YOU CANNOT SEE FAR. NEITHER CAN THE DRIVERS.',3.5,'#c8ccd4')}
function wxUpdate(dt){
 /* tracks in the snow, from every cat */
 if(snowDay())anyP(()=>{if(C.down||!onSnow())return false;const L=C.lastPrint;if(!L||Math.hypot(C.x-L.x,C.y-L.y)>9){const p={x:C.x,y:C.y,yaw:Math.atan2(C.ax,C.ay),t:28,s:RUN.prints.length%2};RUN.prints.push(p);C.lastPrint=p}return false});
 for(const p of RUN.prints||[])p.t-=dt;if(RUN.prints)RUN.prints=RUN.prints.filter(p=>p.t>0).slice(-400);
 /* a black cat on Halloween */
 if(halloween()&&RUN.peds&&!RUN.blackT){const coat=C.look?C.look.coat:(SV.cat||{}).coat;if(COATS[coat]&&/BLACK/.test(COATS[coat].n)){const p=RUN.peds.find(p=>p.type==='kid'&&Math.hypot(p.x-C.x,p.y-C.y)<90);if(p){RUN.blackT=1;pedSay(p,'A BLACK CAT! ON HALLOWEEN! SPOOKY!','#ff9a30');repAdd(2,C.x,C.y)}}}}
/* the sky and the fog */
function wxSky(S){if(!RUN)return S;if(RUN.today==='snow')return[S[0],[Math.min(1,S[1][0]*1.05+.05),Math.min(1,S[1][1]*1.05+.06),Math.min(1,S[1][2]*1.1+.1)],[S[2][0]+.12,S[2][1]+.13,S[2][2]+.16],mix3(S[3],'#e8eef4',.6)];
 if(RUN.today==='fog')return[S[0],[S[1][0]*.8,S[1][1]*.8,S[1][2]*.82],[S[2][0]+.1,S[2][1]+.1,S[2][2]+.1],mix3(S[3],'#b8bcc4',.8)];return S}
const wxFog=()=>fogDay()?[70,300]:snowDay()?[260,760]:[330,900];
/* white over the yards: one translucent sheet per tile, built the first snowy day */
function snowBuild(M){if(M.snowT)return M.snowT;const CH=700,T=new Map(),D=groundRects(M),S=MCELL,col=hex('#f4f8ff');
 for(const k of['grass','park','wood','dirt','trail']){const L=D[k];for(let i=0;i<L.length;i+=4){const x=L[i]*S,z=L[i+1]*S,X=x+L[i+2]*S,Z=z+L[i+3]*S,kx=Math.floor((x+X)/2/CH),ky=Math.floor((z+Z)/2/CH),key=kx+','+ky;
  let t=T.get(key);if(!t){t={b:new MB(),x:(kx+.5)*CH,y:(ky+.5)*CH};T.set(key,t)}t.b.quad([x,.18,Z],[X,.18,Z],[X,.18,z],[x,.18,z],'#f4f8ff','#f4f8ff','#f4f8ff','#f4f8ff')}}
 M.snowT=[...T.values()].map(t=>({x:t.x,y:t.y,m:t.b.done()}));return M.snowT}
function drawWeather(){if(!RUN||RUN.inside)return;const M=RUN.M;
 if(snowDay()){for(const t of snowBuild(M)){if(Math.abs(t.x-CAM.x)>830||t.y<CAM.z-920||t.y>CAM.z+670)continue;mPush();mId();drawT(t.m,{a:.78,c:[1,1,1]});mPop()}
  for(const p of RUN.prints){if(!seen(p.x,p.y))continue;const a=Math.min(1,p.t/6)*.55,ox=Math.cos(p.yaw)*(p.s?1.6:-1.6),oz=-Math.sin(p.yaw)*(p.s?1.6:-1.6);mPush();mT(p.x+ox,.3,p.y+oz);mS(1.3,1,1.6);drawT(MESH.disc,{c:hex('#8a96a8'),a,unlit:true});mPop()}
  const sc=hex('#ffffff');for(let i=0;i<150;i++){const fx=((i*97.3)%560)-280+Math.sin(time*.8+i)*8,fz=((i*61.7)%520)-380,h=(70-((time*28+i*37)%80));sprite(CAM.x+fx,h,CAM.z+fz,1.6,sc,.85,true)}}
 if(fogDay()){const fc=hex('#d0d4dc');for(let i=0;i<14;i++){const fx=((i*131.7)%600)-300+Math.sin(time*.1+i)*30,fz=((i*77.3)%400)-330;sprite(CAM.x+fx,14,CAM.z+fz,140,fc,.12,false)}}
 if(halloween())for(const p of RUN.pumpkins){if(!seen(p.x,p.y))continue;shadow(p.x,p.y,3*p.s);prop(MESH.pumpkin,p.x,0,p.y,p.x,p.s);const fl=.75+.25*Math.sin(time*9+p.x);sprite(p.x,4*p.s,p.y+3*p.s,6*p.s,hex('#ffb030'),.9*fl,true);sprite(p.x,5,p.y,30,hex('#ff8a20'),.18*fl*darkness()+.05,true)}}
/* trick-or-treaters: kids in sheets and witch hats */
function costume(p){if(!halloween()||p.type!=='kid')return;if(p.cos===undefined)p.cos=(Math.random()*3)|0;const s=p.type==='kid'?.72:1;
 if(p.cos===0){mPush();mT(p.x,0,p.y);mRY(p.yaw);mS(s);draw(MESH.ghost);mPop()}else if(p.cos===1){mPush();mT(p.x,20*s,p.y);mRY(p.yaw);mS(s);draw(MESH.witch);mPop()}else{mPush();mT(p.x,19*s,p.y);mS(s);draw(MESH.pumpkin);mPop()}}

/* ---------------- the Crow's tip ---------------- */
const SHINY=['key','spoon','tag','ring'];
const crowTrusts=()=>SV.m&&SV.m.CROW&&SV.m.CROW.ix>=1;
function crowPay(){for(const it of SHINY)if((SV.stash[it]||0)>0)return it;return null}
function crowBuy(){const it=crowPay();if(!crowTrusts()||!it||SV.tipToday)return false;SV.stash[it]--;SV.tipToday=true;svSave();snd(880,.08,1320,'triangle',.04);return it}
/* used when the trip starts: the four richest untouched spots far from home, and the lost pet if there is one */
function crowTipApply(){if(!SV.tipToday)return;SV.tipToday=false;const M=RUN.M,cand=M.cont.filter(c=>c.kind==='dump'||c.kind==='hoard'||c.kind==='donate'||c.kind==='crate'||c.kind==='pkg').map(c=>({c,f:farness(c.x,c.y)+(c.kind==='hoard'?1:c.kind==='dump'?.4:0)})).sort((a,b)=>b.f-a.f);
 RUN.tip=cand.slice(0,4).map(o=>o.c);{const td=(RUN.digs||[]).find(d=>d.kind==='tdig');if(td){RUN.tip.push(td);td.found=true}}if(!RUN.lost&&(SV.stats.trips||0)>=2){const r=Math.random;Math.random=()=>.01;lostStart();Math.random=r}if(RUN.lost)RUN.lost.tipped=true;
 setTimeout(()=>{if(RUN&&state==='raid')say('THE CROW: '+(RUN.lost?'A LOST CAT BY THE GOLD MARK. ':'')+'FOUR GOOD SPOTS, MARKED IN GOLD. YOU DID NOT HEAR IT FROM ME.',4.5,'#b8b8d0')},1200)}
function tipMini(mx,my,k){if(!RUN||!RUN.tip)return;for(const c of RUN.tip){if(RUN.looted[c.id])continue;const x=mx+c.x*k,y=my+c.y*k;hx.fillStyle='#120a18';hx.fillRect(x-3,y-3,6,6);hx.fillStyle=((time*3)|0)%2?'#ffd94d':'#fff0a0';hx.fillRect(x-2,y-2,4,4)}
 const L=RUN.lost;if(L&&L.tipped&&L.st==='lost'){const x=mx+L.x*k,y=my+L.y*k;hx.fillStyle='#ffd94d';hx.fillRect(x-2,y-2,4,4)}}

/* ---------------- what it looks like ---------------- */
function buildWeather(){let b;PROP.treats=PROP.bowl;
 b=new MB();b.sph(0,2.6,0,3.4,2.6,3.4,8,5,'#f08020','#ffa040');b.box(0,5.4,0,.8,1.4,.8,'#3a6a20');b.box(-1.1,2.8,3.1,1,1,.4,'#401800');b.box(1.1,2.8,3.1,1,1,.4,'#401800');b.box(0,1.6,3.2,2.4,.6,.4,'#401800');MESH.pumpkin=b.done();
 b=new MB();b.cyl(0,0,0,6.2,4.6,22,10,'#f4f4f8','#ffffff');b.sph(0,22,0,4.6,4,4.6,8,5,'#f4f4f8','#ffffff');b.box(-1.6,21.4,4.2,1.2,1.6,.5,'#101014');b.box(1.6,21.4,4.2,1.2,1.6,.5,'#101014');MESH.ghost=b.done();
 b=new MB();b.cyl(0,0,0,7,7,.8,10,'#1c1424','#3a2a4a');b.cyl(0,.6,0,3.8,.4,8,8,'#1c1424','#3a2a4a');b.cyl(0,1,0,3.9,3.9,1,8,'#8a3ac0');MESH.witch=b.done()}
