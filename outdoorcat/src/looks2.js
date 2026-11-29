/* =====================================================================
   OUTDOOR CAT — LOOKS, ROUND TWO
   CARS     four shapes (sedan, hatchback, pickup, SUV) with a sloped
            windshield and back window, round wheels with hubcaps, a
            grille, bumpers and mirrors; parked and moving alike. After
            dark, headlights and tail lights glow.
   FACES    the cat and everyone in town blink now and then; happy eyes
            when they are happy; eyes shut for a nap.
   TITLE    golden light over the yard, dust in the air, a sun glow, the
            logo with cat ears on its O, and a softly pulsing start line.
   ===================================================================== */
'use strict';
/* ---------------- cars ---------------- */
const CARSTY=[{n:'sedan',zb:[-12,9],zt:[-7,4],yt:14.2},{n:'hatch',zb:[-16,8],zt:[-14,3],yt:14.4},{n:'pickup',zb:[0,11],zt:[2,8],yt:14.6},{n:'suv',zb:[-17,10],zt:[-16,5],yt:16.2}];
function face(b,P,col,c0){const a=P[0],u=[P[1][0]-a[0],P[1][1]-a[1],P[1][2]-a[2]],v=[P[2][0]-a[0],P[2][1]-a[1],P[2][2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 const fc=P.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4,s[2]+p[2]/4],[0,0,0]),d=(fc[0]-c0[0])*n[0]+(fc[1]-c0[1])*n[1]+(fc[2]-c0[2])*n[2];const Q=d<0?[P[0],P[3],P[2],P[1]]:P;b.quad(Q[0],Q[1],Q[2],Q[3],col,col,col,col)}
/* builds at the origin, facing +z, 18 wide and 40 long; body: paint, detail: glass, wheels, lights */
function carGeo(b,paint,si,body,detail,T){const base=()=>T?b.xf(T.x,0,T.z,0,T.ry,0):b.rst();base();const S=CARSTY[si%CARSTY.length],W=18,L=40,hw0=W/2-1.2,hw1=W/2-2.6,yb=8.4,c0=[0,(yb+S.yt)/2,(S.zb[0]+S.zb[1])/2];
 const v=(sx,y,z,top)=>[sx*(top?hw1:hw0),y,z],B0=[v(-1,yb,S.zb[0]),v(1,yb,S.zb[0]),v(1,yb,S.zb[1]),v(-1,yb,S.zb[1])],T0=[v(-1,S.yt,S.zt[0],1),v(1,S.yt,S.zt[0],1),v(1,S.yt,S.zt[1],1),v(-1,S.yt,S.zt[1],1)];
 if(body){const p2=shade(paint,1.12);b.box(0,5.4,0,W,6,L,shade(paint,.78),paint);b.box(0,8.2,0,W-.6,.6,L-1,p2,p2);
  face(b,T0,p2,c0);for(const sx of[-1,1])b.box(sx*(W/2+.7),10,S.zb[1]-2.5,1.4,1.2,.9,paint,p2);
  if(S.n==='pickup'){for(const sx of[-1,1])b.box(sx*(W/2-.6),9.9,-9.5,1.2,3,19,paint,p2);b.box(0,9.9,-19.4,W,3,1.2,paint,p2)}
  if(S.n==='suv'){for(const sx of[-1,1])b.box(sx*(hw1-1),S.yt+.6,(S.zt[0]+S.zt[1])/2,.8,.8,S.zt[1]-S.zt[0]-2,'#3a3a40')}}
 if(detail){const gl='#2a3442',gl2='#8ab4cc';face(b,[B0[2],B0[3],T0[3],T0[2]],gl2,c0);face(b,[B0[0],B0[1],T0[1],T0[0]],gl,c0);face(b,[B0[0],B0[3],T0[3],T0[0]],gl,c0);face(b,[B0[1],B0[2],T0[2],T0[1]],gl,c0);
  if(S.n==='pickup')b.box(0,8.8,-9.5,W-2.4,.4,18,'#3a3a40');
  b.box(0,3.6,L/2+.5,W-1,2.2,1.2,'#6a6e74','#9aa0a6');b.box(0,3.6,-L/2-.5,W-1,2.2,1.2,'#6a6e74','#9aa0a6');b.box(0,6.4,L/2+.15,8,2.6,.5,'#2a2a30');
  for(const sx of[-1,1]){b.box(sx*6.2,6.6,L/2+.2,3.6,2,.6,'#fff8d0','#ffffff');b.box(sx*6.6,6.6,-L/2-.2,3,2,.6,'#d02020','#ff5050');b.box(sx*(W/2+.06),5.6,-1,.12,5,.3,'#5a5a60')}
  for(const z of[12,-12])for(const sx of[-1,1]){const lx=sx*(W/2-1),ry=T?T.ry:0,cs=Math.cos(ry),sn=Math.sin(ry);b.xf((T?T.x:0)+lx*cs+z*sn,3.2,(T?T.z:0)-lx*sn+z*cs,0,ry,sx*-1.5708);b.cyl(0,-1.3,0,3.2,3.2,2.6,10,'#18141c','#2a2a30');b.cyl(0,1.3,0,1.7,1.7,.2,8,'#c8ccd4','#e8ecf0');base()}}b.rst()}
(()=>{const bt=buildTraffic;buildTraffic=function(){bt.apply(this,arguments);for(let i=0;i<4;i++){let b=new MB();carGeo(b,'#e8e8e8',i,1,0);MESH['carB'+i]=b.done();b=new MB();carGeo(b,'#ffffff',i,0,1);MESH['carD'+i]=b.done()}
 MESH.carB=MESH.carB0;MESH.carD=MESH.carD0;let b=new MB();carGeo(b,'#18181c',0,1,0);b.box(0,6,0,18.3,4.4,14,'#f0f0f0');b.box(0,14.9,-2,12,1.4,3,'#303030');b.box(-3.6,15.8,-2,4,1,2.4,'#e02020');b.box(3.6,15.8,-2,4,1,2.4,'#2050e0');MESH.police=b.done()}})();
/* after dark: the lights */
(()=>{const dt=drawTraffic;drawTraffic=function(){dt.apply(this,arguments);
 if(darkness()>.25&&!RUN.inside)for(const v of RUN.vehs){if(!seen(v.rx,v.ry)||v.wreck||v.kind==='bike')continue;const K=VK[v.kind],hl=(K.len||40)/2+1,cs=Math.cos(v.yaw),sn=Math.sin(v.yaw),P=(lx,lz)=>[v.rx+lx*cs+lz*sn,v.ry-lx*sn+lz*cs];
  for(const sx of[-1,1]){const f=P(sx*6,hl),t=P(sx*6,-hl);sprite(f[0],6.6,f[1],7,hex('#fff4c0'),.85,true);sprite(t[0],6.6,t[1],3.6,hex('#ff3020'),.8,true)}
  const g=P(0,hl+22);sprite(g[0],1,g[1],22,hex('#fff4c0'),.12,true)}}})();
/* ---------------- faces: blinks and moods ---------------- */
const fhash=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))|0;return((h>>>0)%1000)/1000};
(()=>{const db=drawBeast;drawBeast=function(M,id,x,z,yaw,o){if(M&&M.headK){const k=fhash(id),blink=((time+k*11)%3.9)<.13,sleep=id==='cat'&&RUN&&RUN.napping,happy=o&&o.happy&&Math.sin(time*.7+k*9)>-.2;
  const h=sleep||blink?M.headK:happy&&M.headH?M.headH:null;if(h)M=Object.assign({},M,{head:h})}return db.call(this,M,id,x,z,yaw,o)}})();
(()=>{const dc=drawCast;drawCast=function(kind,x,z,yaw,o){const m=CAST[kind];if(m&&m.headK){const id=(o&&o.id)||kind,k=fhash(id),blink=((time+k*13)%4.3)<.13,happy=o&&(o.happy||o.talk)&&Math.sin(time*.6+k*7)>.2;
  const h=blink?m.headK:happy?m.headH:null;if(h){const h0=m.head;m.head=h;try{return dc.apply(this,arguments)}finally{m.head=h0}}}return dc.apply(this,arguments)}})();
/* ---------------- the title ---------------- */
(()=>{const st=sceneTitle;sceneTitle=function(dt){setLight([.6,.42,.3],[1,.66,.42],[.5,.4,.46]);setFog('#f0a070',300,820);const a=time*.07;
 CAM.init=false;setCam([160+Math.sin(a)*80,46+Math.sin(a*.7)*6,206+Math.cos(a)*36],[160,12,122],.72);frameBegin();drawYard();if(typeof drawFolks==='function'&&typeof LOU!=='undefined'){const lx=LOU.x,ly=LOU.y;LOU.x=-9999;LOU.y=-9999;try{drawFolks()}finally{LOU.x=lx;LOU.y=ly}}
 shadow(160,150,5.4);drawBeast(myCat(),'title',160,150,Math.sin(a)*.9+.2,{happy:true});shadow(205,140,7);drawCast('LOUIE',205,140,-1,{id:'tL',happy:true});
 sprite(250,70,-40,90,hex('#ffd090'),.35,true);sprite(250,70,-40,34,hex('#fff0c0'),.5,true);
 for(let i=0;i<26;i++){const px=60+((i*53.7+time*4)%220),pz=60+((i*31.3)%150),py=8+((i*17.1+time*3)%40);sprite(px,py,pz,.9+(i%3)*.3,hex('#fff0c8'),.35+.25*Math.sin(time*2+i),true)}frameEnd()}})();
hudTitle=function(){const g=hx.createLinearGradient(0,0,0,VH);g.addColorStop(0,'rgba(30,14,8,.55)');g.addColorStop(.45,'rgba(30,14,8,0)');g.addColorStop(1,'rgba(20,10,8,.72)');hx.fillStyle=g;hx.fillRect(0,0,VW,VH);
 const lk=Math.min(1,VW/400),px=44*lk,y=VH*.1+Math.sin(time*1.4)*1.5;hx.font=FONT(px);const w=hx.measureText('OUTDOOR CAT').width,ow=hx.measureText('O').width,x0=VW/2-w/2;
 /* cat ears on the O */for(const[ex,dir]of[[x0+ow*.18,-1],[x0+ow*.82,1]]){const ey=y+px*.1;hx.fillStyle='#3a1c0c';hx.beginPath();hx.moveTo(ex-px*.17,ey+2);hx.lineTo(ex+dir*px*.05,ey-px*.34);hx.lineTo(ex+px*.17,ey+2);hx.closePath();hx.fill();
  hx.fillStyle='#ffc050';hx.beginPath();hx.moveTo(ex-px*.12,ey);hx.lineTo(ex+dir*px*.05,ey-px*.27);hx.lineTo(ex+px*.12,ey);hx.closePath();hx.fill();hx.fillStyle='#f08aa0';hx.beginPath();hx.moveTo(ex-px*.05,ey-1);hx.lineTo(ex+dir*px*.04,ey-px*.17);hx.lineTo(ex+px*.06,ey-1);hx.closePath();hx.fill()}
 logoText('OUTDOOR CAT',VW/2,y,px);
 /* a paw print after the T */{const pxp=x0+w+px*.28,pyp=y+px*.55,s=px*.11;hx.fillStyle='#ffc050';hx.strokeStyle='#3a1c0c';hx.lineWidth=2;for(const[dx,dy,r]of[[0,0,s*1.25],[-s*1.4,-s*1.3,s*.55],[-s*.5,-s*2,s*.55],[s*.5,-s*2,s*.55],[s*1.4,-s*1.3,s*.55]]){hx.beginPath();hx.arc(pxp+dx,pyp+dy,r,0,6.283);hx.fill();hx.stroke()}}
 ctext("WILL  AND  ERIN'S  CAT  ·  OUT  THE  GATE,  HOME  BY  DARK",VH*.1+56*lk,1,'#ffe9c8','#120a18');
 if(SV.cat)ctext(SV.cat.name,VH*.1+70*lk,3,'#ffffff','#120a18');
 if(SV.stats.trips)ctext('LEVEL '+SV.lvl+'  ·  TRIPS '+SV.stats.trips+'  ·  MADE IT HOME '+SV.stats.home,VH-62,1,'#e8d8c0','#120a18');
 hx.globalAlpha=.55+.45*Math.sin(time*3.2);ctext(touchSeen?'TAP  TO  START':'PRESS  '+bn('a'),VH-46,3,'#ffffff');hx.globalAlpha=1};
