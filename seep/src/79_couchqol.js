/* ---------- couch quality of life ----------
   Y pings a spot every player can see. Holding X walks you (and your own people) to the nearest other player.
   In split screen each picture points to the others when they are out of sight, and shows its own player's buttons.
   In a fight, whose turn it is is said plainly, and that player's controller gives a nudge. */
const PINGS=[];
function rumbleSeat(s,str,ms){if(!OPT.rumble||!SEATS[s]||SEATS[s].dev.slice(0,3)!=='pad')return;try{const pads=navigator.getGamepads?navigator.getGamepads():[],p=pads[+SEATS[s].dev.slice(3)],v=p&&p.vibrationActuator;if(v&&v.playEffect)v.playEffect('dual-rumble',{duration:ms||120,strongMagnitude:str,weakMagnitude:Math.min(1,str*1.4)})}catch(e){}}
{const XH=[],coopOn=()=>SEATS.length>1&&PA.length>1&&coopN()>1;
 /* finding the other player, and getting there */
 const nearestOther=s=>{const me=seatBody(s);let best=null,bd=1e9;for(let k=0;k<coopN();k++){if(k===s||SOLO[k])continue;const b=seatBody(k);if(!b)continue;const d=Math.hypot(b.x-me.x,b.z-me.z);if(d<bd){bd=d;best=k}}return best===null?null:{k:best,d:bd}};
 const goTo=s=>{const o=nearestOther(s);if(!o)return;if(o.d<150){toast('P'+(s+1)+': ALREADY CLOSE',1.4);SFX.no();return}
  const t=seatBody(o.k),me=seatBody(s),a=(t.face||0)+Math.PI;burst(me.x,12,me.z,SEATCOL[s],14,50,4);
  let k=0;for(let i=0;i<PA.length;i++){if(seatFor(i)!==s&&PA[i]!==me)continue;const b=PA[i],ang=a+(k-.5)*.7,rad=b===me?18:28+k*4;b.x=t.x+Math.sin(ang)*rad;b.z=t.z+Math.cos(ang)*rad;pushOut(b,b.r);k++}
  burst(me.x,12,me.z,SEATCOL[s],18,60,5);SFX.bloom();rumbleSeat(s,.4,160);toast('P'+(s+1)+' CAUGHT UP WITH P'+(o.k+1),1.8)};
 const ping=s=>{const me=seatBody(s),f=me.face||0,x=me.x+Math.sin(f)*34,z=me.z+Math.cos(f)*34,P={s,x,z,t:0,area:AREA};const i=PINGS.findIndex(q=>q.s===s);if(i>=0)PINGS.splice(i,1);PINGS.push(P);
  burst(x,10,z,SEATCOL[s],14,46,4);SFX.sel();for(let k=0;k<SEATS.length;k++)if(k!==s)rumbleSeat(k,.2,80)};
 const ce=coopExplore;coopExplore=function(dt){
  for(const P of PINGS)P.t+=dt;for(let i=PINGS.length-1;i>=0;i--)if(PINGS[i].t>8)PINGS.splice(i,1);
  if(!WHEEL&&MODE==='explore'&&coopOn())for(let s=0;s<coopN();s++){if(typeof PANE!=='undefined'&&PANE[s]||SOLO[s])continue;const i=IN[SEATS[s].dev];
   if(i.yp){i.yp=false;ping(s)}
   if(i.x){XH[s]=(XH[s]||0)+dt;if(XH[s]>=.8){XH[s]=-99;goTo(s)}}else XH[s]=0}
  ce(dt)};
 window.XHOLD=XH;window.couchPing=ping;
 /* the pings, in every picture */
 const dw=drawWorld;drawWorld=function(time){dw(time);if(MODE!=='explore'&&MODE!=='dialog')return;for(const P of PINGS){if(P.area!==AREA)continue;const c=SEATCOL[P.s],k=Math.max(0,1-P.t/8);
  drawRing(P.x,P.z,8+Math.sin(time*5)*1.5,c,.85*k);drawRing(P.x,P.z,(P.t*30)%26+4,c,.4*k);sprite(P.x,18+Math.sin(time*4)*2,P.z,5,hex(c),.9*k,true);sprite(P.x,8,P.z,2.4,hex('#ffffff'),.7*k,true)}};
 /* arrows at the edge of a picture, pointing where somebody is */
 const arrow=(x,y,ang,col)=>{hx.save();hx.translate(x,y);hx.rotate(ang);hx.fillStyle='#07050e';hx.beginPath();hx.moveTo(0,-8);hx.lineTo(6.5,5);hx.lineTo(-6.5,5);hx.closePath();hx.fill();hx.fillStyle=col;hx.beginPath();hx.moveTo(0,-6);hx.lineTo(4.6,3.6);hx.lineTo(-4.6,3.6);hx.closePath();hx.fill();hx.restore()};
 const pointAt=(wx,wz,h,col,lab,from)=>{const X0=PV?PV.x:0,Y0=PV?PV.y:0,W0=PV?PV.w:VW,H0=PV?PV.h:VH,q=project(wx,h,wz);
  if(q&&q.x>X0+8&&q.x<X0+W0-8&&q.y>Y0+30&&q.y<Y0+H0-40)return q;
  const a=Math.atan2(wx-from.x,wz-from.z)-CAM.yaw,ex=clamp(X0+W0/2+Math.sin(a)*(W0/2-18),X0+14,X0+W0-14),ey=clamp(Y0+H0/2-Math.cos(a)*(H0/2-24),Y0+44,Y0+H0-46);
  arrow(ex,ey,a,col);ctext(lab,ey+(Math.cos(a)>0?9:-17),1,col,undefined,clamp(ex,X0+30,X0+W0-30));return null};
 const ev=exploreHUDView;exploreHUDView=function(sv){ev(sv);if(!coopOn()||!AREA)return;const me=sv<0?PA[LEAD]:seatBody(sv);if(!me)return;
  if(sv>=0)for(let k=0;k<coopN();k++){if(k===sv)continue;const b=seatBody(k);if(!b)continue;if(typeof seatArea==='function'&&seatArea(k)!==AREA){const l='P'+(k+1)+' IS IN '+seatPlace(k);r('rgba(7,5,14,.7)',PV.x+PV.w/2-tw(l,1)/2-6,PV.y+PV.h*.14+k*12,tw(l,1)+12,11);ctext(l,PV.y+PV.h*.14+k*12+2,1,SEATCOL[k],null,PV.x+PV.w/2);continue}const d=Math.round(Math.hypot(b.x-me.x,b.z-me.z)/10);pointAt(b.x,b.z,30,SEATCOL[k],'P'+(k+1)+'  '+d+'M',me)}
  for(const P of PINGS){if(P.area!==AREA)continue;const ob=seatBody(P.s);if(ob&&sv>=0&&P.s!==sv&&Math.hypot(ob.x-P.x,ob.z-P.z)<70){const q=project(P.x,26,P.z),X0=PV?PV.x:0,W0=PV?PV.w:VW;if(!q||q.x<X0||q.x>X0+W0)continue}const q=pointAt(P.x,P.z,26,SEATCOL[P.s],'P'+(P.s+1)+' PING',me);if(q&&P.t<6)ctext('P'+(P.s+1)+' HERE',q.y-14,1,'#fff',undefined,q.x)}
  /* holding X: a little bar fills */
  const hs=sv<0?[...Array(coopN()).keys()]:[sv];for(const s of hs){const h=XH[s]||0;if(h>.12){const b=seatBody(s),q=b&&project(b.x,34,b.z);if(q){r('#07050e',q.x-15,q.y-1,30,5);r(SEATCOL[s],q.x-14,q.y,28*Math.min(1,h/.8),3)}}}
  /* this player's own buttons, along the bottom of their picture */
  if(sv>=0&&PV&&!WHEEL&&MODE==='explore'&&!(typeof GATHER!=='undefined'&&GATHER)){const ld=LASTDEV;LASTDEV=SEATS[sv].dev;const y=PV.y+PV.h-12,items=[['y','PING'],['x','HOLD: CATCH UP']];
   let w=0;for(const[k,l]of items)w+=tw(KEYN[k]||'',1)+tw(l,1)+18;let x=PV.x+PV.w/2-w/2+10;hx.globalAlpha=.85;
   for(const[k,l]of items){x+=glyph(k,x,y);text(l,x,y+1.5,1,'#fff',null);x+=tw(l,1)+12}hx.globalAlpha=1;LASTDEV=ld}};
 /* who found it */
 const pf=poiFind;poiFind=function(a,i,quiet){const had=G.poi&&G.poi[a+':'+i];pf(a,i,quiet);if(had||!coopOn()||!TOAST)return;let best=0,bd=1e9;
  for(let s=0;s<coopN();s++){const b=seatBody(s);if(!b)continue;const P=POI[a][i],o=AREA.id==='world'&&O[a]?O[a]:[0,0],d=Math.hypot(P[1]+o[0]-b.x,P[2]+o[1]-b.z);if(d<bd){bd=d;best=s}}
  TOAST.s='P'+(best+1)+' '+TOAST.s;rumbleSeat(best,.3,120)};
 /* fights: whose turn, said plainly */
 let lastCur=null;const ch=combatHUD;combatHUD=function(time){const ld=LASTDEV,cu=CB&&CB.cur;if(SEATS.length>1&&cu&&cu.hero){const st=SEATS[seatFor(cu.slot)];if(st)LASTDEV=st.dev}try{ch(time)}finally{LASTDEV=ld}const C=CB;if(!C||SEATS.length<2)return;const u=C.cur;
  if(u!==lastCur){lastCur=u;if(u&&u.hero&&alive(u)){const s=seatFor(u.slot);rumbleSeat(s,.45,140)}}
  if(!u||!u.hero||C.phase==='won'||C.phase==='lost'||C.call)return;const s=seatFor(u.slot),l='P'+(s+1)+'  ·  '+u.name+"'S TURN",w=tw(l,2)+20,x=8,y=34;
  r('rgba(7,5,14,.8)',x,y,w,16);r(SEATCOL[s],x,y,4,16);text(l,x+10,y+3,2,'#fff',null)}}
