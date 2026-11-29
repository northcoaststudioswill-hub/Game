/* =====================================================================
   OUTDOOR CAT — THE TOWN MAP
   THE TOWN MAP on the pause screen: the whole town, full height, with
   everybody and everything marked, and a legend beside it.
   A zooms in on where you are (four times closer, with names on the
   streets' places and on the neighbors); the stick looks around; A again
   for the whole town; B goes back.
   Marked: you (and the other cats), home and Marcus's, every neighbor
   out today, the build site, Marcus Waterworks, the school (it pulses
   while recess is on), the underpass, Thornback's river, the gas station,
   the raccoon crew's job, things to find, the Crow's tips, a lost pet,
   the team job, animals after you, police and the van, the heat circle,
   and a star on every place with a badge still to earn there.
   ===================================================================== */
'use strict';
let mapZ=0,mapC=[0,0];
function mapOpen(){mapZ=0;mapC=[C.x,C.y];state='map';snd(660,.05,0,'triangle',.03)}
function mapUpdate(dt){if(pressed('a')){mapZ=1-mapZ;mapC=[C.x,C.y];snd(mapZ?880:520,.04,0,'triangle',.03)}
 if(mapZ){const sp=900*dt;mapC[0]=clamp(mapC[0]+IN.mx*sp,0,CITY.w);mapC[1]=clamp(mapC[1]+IN.my*sp,0,CITY.h)}
 if(pressed('b')||pressed('start')||pressed('sel'))state='pause'}
/* the badges still to earn, by place */
function mapBadgePlaces(){const B=SV.badges||{},P=nbPlaces(CITY),S=CITY.site,W=wwSite(CITY),L=[],un=(...ids)=>ids.some(id=>!B[id]);
 if(S&&un('site','lunch','skid'))L.push([S.x+S.w/2,S.y+S.h/2]);if(W&&un('river','bro','party'))L.push([W.x,W.y]);if(P.school&&un('recess','kick'))L.push(P.school);
 if(P.underC&&un('bridge'))L.push(P.underC);if(P.downriver&&un('shard'))L.push(P.downriver);if(P.gas&&un('south'))L.push(P.gas);return L}
/* glyphs */
function gDot(x,y,c,l,s){s=s||4.5;hx.fillStyle='#0c0814';hx.beginPath();hx.arc(x,y,s+1.2,0,6.283);hx.fill();hx.fillStyle=c;hx.beginPath();hx.arc(x,y,s,0,6.283);hx.fill();if(l)text(l,x,y-4,1,'#0c0814',null,'center')}
function gSq(x,y,c,s){s=s||5;r('#0c0814',x-s-1,y-s-1,s*2+2,s*2+2);r(c,x-s,y-s,s*2,s*2)}
function gHouse(x,y,c){r('#0c0814',x-5,y-2,10,8);r(c,x-4,y-1,8,6);hx.fillStyle=c;hx.beginPath();hx.moveTo(x-6,y-1);hx.lineTo(x,y-7);hx.lineTo(x+6,y-1);hx.closePath();hx.fill()}
function gRing(x,y,c,s){hx.strokeStyle='#0c0814';hx.lineWidth=3.4;hx.beginPath();hx.arc(x,y,s||5,0,6.283);hx.stroke();hx.strokeStyle=c;hx.lineWidth=2;hx.beginPath();hx.arc(x,y,s||5,0,6.283);hx.stroke()}
function gYou(x,y,ax,ay,c){const a=Math.atan2(ay,ax);hx.fillStyle='#0c0814';hx.beginPath();for(const[u,v]of[[8,0],[-5,5],[-5,-5]])hx.lineTo(x+Math.cos(a)*u-Math.sin(a)*v*1.25,y+Math.sin(a)*u+Math.cos(a)*v*1.25);hx.closePath();hx.fill();
 hx.fillStyle=c;hx.beginPath();for(const[u,v]of[[6,0],[-3.5,3.5],[-3.5,-3.5]])hx.lineTo(x+Math.cos(a)*u-Math.sin(a)*v,y+Math.sin(a)*u+Math.cos(a)*v);hx.closePath();hx.fill()}
/* the legend's lines, with how things stand */
function mapLegend(){const S=CITY.site,P=nbPlaces(CITY),st=['A SLAB AND REBAR','THE FRAME','THE WALLS','SOLD'][siteStage()],ws=['A DIRT TRENCH','FILLED','FLOWING','THE SLIDE IS UP'][wwStage()],R0=RUN&&RUN.recess,J=RUN&&RUN.heist;
 const met=Object.keys(NBS).filter(id=>nbS(id).met).length;
 return[['you','YOU','#ffd94d'],['home','HOME (AND MARCUS\'S)','#a8f080'],['nb','NEIGHBORS: '+met+'/'+Object.keys(NBS).length+' MET','#f8c060'],
  S&&['site','THE BUILD SITE: '+st,'#ffd94d'],['ww','MARCUS WATERWORKS: '+ws,'#58c8f8'],P.school&&['school','THE SCHOOL: '+(R0&&!R0.end?'RECESS NOW':'RECESS AT THE BELL'),'#ff9a3a'],
  P.underC&&['bridge','THE UNDERPASS','#a8c8e8'],P.river&&['river',"THORNBACK'S RIVERBANK",'#8ac070'],P.gas&&['gas','THE GAS STATION','#d8b880'],
  J&&J.ph!=='done'&&J.ph!=='bust'&&['job','THE JOB: '+J.H.n,'#c8c8d8'],['find','THINGS TO FIND','#f070a8'],['star','A BADGE TO EARN HERE','#ffd94d'],['foe','AFTER YOU','#ff6a5a']].filter(Boolean)}
function legendGlyph(k,x,y,c){if(k==='you')gYou(x,y,1,0,c);else if(k==='home')gHouse(x,y+2,c);else if(k==='nb')gDot(x,y,c,'',3.5);else if(k==='site'||k==='gas')gSq(x,y,c,3.5);else if(k==='ww'||k==='bridge')gRing(x,y,c,4);
 else if(k==='school')gDot(x,y,c,'',4);else if(k==='river')gDot(x,y,c,'',4);else if(k==='job')gSq(x,y,c,3.5);else if(k==='find')gSq(x,y,c,2.5);else if(k==='star')starShape(x,y-5,10,c);else gDot(x,y,c,'',2.5)}
function hudMap(){r('rgba(12,8,20,.97)',0,0,VW,VH);if(!MINI)miniBuild();const M=CITY,top=22,AH=VH-top-20,LW=Math.min(190,VW*.36),AW=VW-LW-28,k0=Math.min(AH/M.h,AW/M.w),k=mapZ?k0*4:k0;
 ctext('FAIRLOOK GROVE',4,2,'#ffd94d');
 /* where the map sits: whole, it is centred in its box; zoomed, it is centred on where you look */
 const ox=10+(mapZ?AW/2-mapC[0]*k:(AW-M.w*k)/2),oy=top+(mapZ?AH/2-mapC[1]*k:(AH-M.h*k)/2),P=(x,y)=>[ox+x*k,oy+y*k];
 hx.save();hx.beginPath();hx.rect(10,top,AW,AH);hx.clip();r('#0c0814',10,top,AW,AH);hx.drawImage(MINI,ox,oy,M.w*k,M.h*k);if(typeof fogDraw==='function')fogDraw(ox,oy,k);
 /* places, by name, when close */
 if(mapZ){const seen=new Set();for(const p of PLACES){if(seen.has(p[0]))continue;seen.add(p[0]);const[x,y]=P((p[1]+p[3])/2*MU,(p[2]+p[4])/2*MU);if(x<10||x>10+AW||y<top||y>top+AH)continue;text(p[0],x,y+7,1,'#e8e4f5','#0c0814','center')}}
 const Pl=nbPlaces(M),S=M.site,W=wwSite(M);
 gHouse(...P(M.home.x,M.home.y),'#a8f080');if(M.marH)gHouse(...P(M.marH.x+M.marH.w/2,M.marH.y+M.marH.h/2),'#f8c060');
 if(S)gSq(...P(S.x+S.w/2,S.y+S.h/2),'#ffd94d',4);if(W)gRing(...P(W.x,W.y),'#58c8f8',4);
 if(Pl.school){const on=RUN&&RUN.recess&&!RUN.recess.end;gDot(...P(...Pl.school),'#ff9a3a','',on?4+1.5*Math.sin(time*6):4)}
 if(Pl.underC)gRing(...P(...Pl.underC),'#a8c8e8',4);if(Pl.river)gDot(...P(...Pl.river),'#8ac070','',4);if(Pl.gas)gSq(...P(...Pl.gas),'#d8b880',3.5);
 for(const b of mapBadgePlaces()){const[x,y]=P(b[0],b[1]);starShape(x+6,y-12,9,'#ffd94d')}
 if(RUN){for(const q of RUN.drops)if(q.q)gSq(...P(q.x,q.y),'#f070a8',2.5);
  for(const n of RUN.npcs||[]){if(n.hidden)continue;const[x,y]=P(n.x,n.y);gDot(x,y,n.B.c,'',mapZ?4:2.8);if(mapZ&&nbS(n.id).met)text(n.B.n,x,y+5,1,n.B.c,'#0c0814','center')}
  const J=RUN.heist;if(J&&J.ph!=='done'&&J.ph!=='bust'){const pt=J.ph==='meet'?J.meet:J.at;gSq(...P(pt[0],pt[1]),'#c8c8d8',3.5)}
  for(const e of RUN.foes)if(!e.dead&&e.al&&e.mad>0)gDot(...P(e.x,e.y),'#ff6a5a','',2.2);
  for(const v of RUN.vehs||[])if(v.kind==='police'||v.kind==='van')gSq(...P(v.x,v.y),v.kind==='van'?'#ffa020':(((time*6)|0)%2?'#ff3030':'#3060ff'),2);
  if(RUN.heatSeen&&heatLv()>=1){const[x,y]=P(RUN.heatSeen.x,RUN.heatSeen.y);gRing(x,y,'#ff5a4a',Math.max(5,(240+heatLv()*60)*k))}
  if(coop())for(const p of PARTY)if(!p.out){const[x,y]=P(p.c.x,p.c.y);gYou(x,y,p.c.ax,p.c.ay,p.c.col||'#ffd94d')}
  if(!coop()){const[x,y]=P(C.x,C.y);gYou(x,y,C.ax,C.ay,'#ffd94d')}}
 hx.restore();hx.strokeStyle='#3a3644';hx.lineWidth=1;hx.strokeRect(10.5,top+.5,AW-1,AH-1);
 /* the legend */
 let y=top+4;const lx=VW-LW-8;for(const[k2,s,c]of mapLegend()){legendGlyph(k2,lx+6,y+4,c);const L=wrapPx(s,LW-18,1).slice(0,2);L.forEach((l,i)=>text(l,lx+16,y+i*10,1,i?'#8d94a8':'#e8e4f5',null));y+=L.length*10+5}
 ctext('A: '+(mapZ?'THE WHOLE TOWN':'ZOOM IN')+(mapZ?' · STICK: LOOK AROUND':'')+' · B: BACK',VH-14,1,'#8d94a8')}
/* hooks: the pause menu item, the state */
(()=>{const pi=pauseItems;pauseItems=function(){const L=pi();if(pauseFrom==='raid'&&!L.includes('map'))L.splice(1,0,'map');return L}})();
(()=>{const pu=pauseUpdate;pauseUpdate=function(){const L=pauseItems();if(pressed('a')&&L[uiSel]==='map'){mapOpen();return}pu()}})();
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='map'){time+=dt;IN=readIn();mapUpdate(dt);return}gu(dt)}})();
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='map'){hx.setTransform(hudS,0,0,hudS,0,0);hudMap()}}})();
/* and on the small maps: the build site */
(()=>{const md=miniDraw;miniDraw=function(mx,my,k,big){md(mx,my,k,big);const S=CITY.site;if(S){r('#0c0814',mx+(S.x+S.w/2)*k-3,my+(S.y+S.h/2)*k-3,6,6);r('#ffd94d',mx+(S.x+S.w/2)*k-2,my+(S.y+S.h/2)*k-2,4,4)}}})();
