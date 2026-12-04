/* =====================================================================
   THE SEEP: more cinema.
   - Boss reveals. The first time a boss fight starts, the camera finds
     the boss low and close, lets it turn, then pulls back over both
     sides, with a name card. Press A to skip. Retries skip it.
   - Finishing blows. When a boss fight is won, time slows, the screen
     flashes, and the camera circles what is left of the boss before the
     win banner.
   - Hero shots. When Marcus, Sav or Bottie joins for good, they get a
     close orbit, their name and trade on a card, and a line.
   - Chapter cards for chapters two and three, over a crane shot.
   - The credits drift: the camera circles slowly behind the scroll.
   ===================================================================== */
{const W=(w,e)=>({w,e});
 const bossOf=C=>{if(!C)return null;const b=C.units.find(u=>u.foe&&u.foe.boss);if(b)return b;if(C.enc&&(C.enc.tier>=5||C.enc.id==='mbay')){const f=C.units.filter(u=>u.foe).sort((a,b)=>b.mhp-a.mhp);return f[0]||null}return null};
 const lerp=(a,b,k)=>a+(b-a)*k;
 const rig=(C,tx,ty,tz,d,pitch,yaw,fov,k)=>{const R=C.rig||(C.rig={tx:CAM.tx,ty:CAM.ty,tz:CAM.tz,ex:CAM.ex,ey:CAM.ey,ez:CAM.ez,fov:CAM.fov});
  const dd=d*(RN.asp<1.2?clamp(1.25/RN.asp,1,1.8):1),ex=tx+Math.sin(yaw)*Math.cos(pitch)*dd,ey=ty+Math.sin(pitch)*dd,ez=tz+Math.cos(yaw)*Math.cos(pitch)*dd;
  for(const[p,v]of[['tx',tx],['ty',ty],['tz',tz],['ex',ex],['ey',ey],['ez',ez],['fov',fov]])R[p]=lerp(R[p],v,k);Object.assign(CAM,R)};
 const sting=()=>{snd(98,.5,49,'sawtooth',.05);setTimeout(()=>snd(147,.6,73,'triangle',.05),180);rumble(.6,400)};
 const hit=()=>{snd(220,.08,40,'square',.06);setTimeout(()=>snd(523,.7,523,'triangle',.04),120);setTimeout(()=>snd(784,.9,784,'triangle',.03),260);rumble(1,500)};

 /* ---------- boss reveal ---------- */
 const _sf=startFight;startFight=function(enc){const r=_sf.apply(this,arguments);const C=CB;if(!C||MODE!=='combat')return r;const b=bossOf(C),id=C.enc&&C.enc.id;
  if(b&&id&&!F('rv_'+id)){setF('rv_'+id);
   C.q.unshift({t:0,dur:3.8,on:()=>{C.reveal={u:b,t:0,call:C.call,bark:C.bark};C.call=null;C.bark=null;C.rig=null;sting()}},{t:0,dur:0,on:()=>{const v=C.reveal;C.reveal=null;C.rig=null;if(v){if(v.call)C.call=Object.assign(v.call,{t:2});if(v.bark)C.bark=Object.assign(v.bark,{t:5})}}})}
  return r};
 /* ---------- finishing blow ---------- */
 const _ef=endFight;endFight=function(res){const C=CB;const b=bossOf(C);
  if(res==='won'&&C&&b&&!C.finDone&&C.phase!=='won'){C.finDone=1;C.phase='fin';C.q.length=0;C.aim=null;C.fin={u:b,t:0};C.rig=null;CAM.shake=5;hit();
   C.q.push({t:0,dur:1,on:null},{t:0,dur:0,on:()=>{C.fin=null;C.rig=null;_ef('won')}});return}
  return _ef.apply(this,arguments)};
 const _cu=combatUpdate;combatUpdate=function(dt){const C=CB;if(!C)return _cu(dt);
  if(C.reveal){C.reveal.t+=dt;const i={ap:SEATS.some(q=>IN[q.dev].ap)};if(i.ap&&C.reveal.t>.4&&C.q[0]){C.q[0].t=C.q[0].dur}}
  if(C.fin)C.fin.t+=dt;
  _cu(C.phase==='fin'?dt*.4:dt);
  if(CB!==C)return;const v=C.reveal,f=C.fin;
  if(v){const u=v.u,t=v.t,h=(u.h||24),fy=u.face||0;
   if(t<1.7)rig(C,u.x,h*.62,u.z,40+t*6,.1,fy+.5+t*.22,.5,t<.05?1:Math.min(1,dt*4));
   else{const P=C.units.filter(x=>x.team===0),mx=(P.reduce((a,x)=>a+x.x,0)/P.length+u.x)/2,mz=(P.reduce((a,x)=>a+x.z,0)/P.length+u.z)/2;rig(C,mx,10,mz,190,.45,fy+.5+t*.12,.6,Math.min(1,dt*2.2))}}
  else if(f){const u=f.u;rig(C,u.x,(u.h||24)*.5,u.z,58+(u.h||24)*.6-f.t*4,.24,(u.face||0)+.9+f.t*.5,.52,f.t<.05?1:Math.min(1,dt*3))}};
 const _ch=combatHUD;combatHUD=function(time){const C=CB;if(!C||!(C.reveal||C.fin))return _ch(time);
  const bar=VH*(portrait?.06:.11);r('#000',0,0,VW,bar);r('#000',0,VH-bar,VW,bar);
  if(C.reveal){const v=C.reveal,u=v.u,a=Math.min(1,Math.max(0,(v.t-.5)*2.5));if(a>0){const y=VH*(portrait?.66:.62);
    ctext((C.enc.name||'').toUpperCase(),y-16,1,'rgba(240,201,90,'+a+')');ctext(u.foe.n||u.name||'',y,4,'rgba(255,240,200,'+a+')');
    const L=wrapPx(u.foe.lore||'',Math.min(VW-40,380),2);L.slice(0,2).forEach((l,i)=>ctext(l,y+26+i*13,2,'rgba(220,210,240,'+a*.9+')'))}
   if(v.t>.6)text(LASTDEV==='kb'?'SPACE  SKIP':'A  SKIP',VW-58,VH-bar+4,1,'rgba(255,255,255,.55)')}
  if(C.fin){const f=C.fin,fl=Math.max(0,1-f.t*2.5);if(fl>0)r('rgba(255,250,230,'+fl+')',0,0,VW,VH);const a=Math.min(1,Math.max(0,(f.t-.5)*2));
   if(a>0){const y=VH*(portrait?.68:.64);ctext(f.u.foe.n||f.u.name||'',y,3,'rgba(255,240,200,'+a+')');ctext('SHOWN THE LIGHT',y+20,2,'rgba(240,201,90,'+a+')')}}};

 /* ---------- hero shots ---------- */
 const JOIN={marcus:'Bro. Flow Pros is on the job. Nobody touch the main valve.',sav:'Okay. Okay. I am coming. Somebody has to write the listing for whatever this is.',bottie:'beep. one percent. following you. this is not a feeling. it is a heading.'};
 const stand=id=>({do:()=>{cineOn();if(PA.some(a=>a.hero===id))return;const L=PA[LEAD],a=mkActor(HEROES[id].model,L.x+18,L.z-12,{name:'',npc:{id},still:1,r:6});a.face=Math.atan2(L.x-a.x,L.z-a.z);a.hshot=1;NPCS.push(a)}});
 const who=id=>({do:()=>{const a=PA.find(a=>a.hero===id)||NPCS.find(a=>a.npc&&a.npc.id===id);DLG.shotX={x:a?a.x:PA[LEAD].x,z:a?a.z:PA[LEAD].z,d:38,pitch:.08,yaw:(a?a.face:0)+.45,ty:15,fov:.5,k:2.2,orbit:.28,cut:1};DLG.shotA=null}});
 const pull=()=>({do:()=>{const L=PA[LEAD];DLG.shotX={x:L.x,z:L.z,d:120,pitch:.32,yaw:.6,ty:14,fov:.6,k:1.4,orbit:.06};DLG.shotA=null}});
 for(const id in JOIN)TALK['hshot_'+id]=[C.on,{do:()=>{DLG.autoG=0}},stand(id),who(id),C.wait(.9),C.card(HEROES[id].n,HEROES[id].cls+'  ·  '+HEROES[id].tag),[id,JOIN[id]],pull(),C.wait(.8),
  {do:()=>{for(let i=NPCS.length-1;i>=0;i--)if(NPCS[i].hshot)NPCS.splice(i,1)}},{end:1}];
 const _rec=recruit;recruit=function(id,keep){const had=G&&G.roster[id];_rec.apply(this,arguments);if(!had&&JOIN[id]&&G.roster[id]&&!F('hs_'+id)){setF('hs_'+id);later('hshot_'+id)}};

 /* ---------- chapter cards ---------- */
 const CH={2:['THREE PULLS','CHAPTER TWO'],3:['THE FOR-YOU PAGE','CHAPTER THREE']};
 for(const n in CH)TALK['chap_'+n]=[C.on,{do:()=>{DLG.autoG=0}},{do:()=>{const L=PA[LEAD];DLG.shotX={x:L.x,z:L.z,d:300,pitch:.62,yaw:.4,ty:10,fov:.6,k:3,orbit:.05,dolly:-26,cut:1};DLG.shotA=null}},C.wait(.8),C.card(CH[n][0],CH[n][1]),C.wait(1.4),{end:1}];
 const _eh=exploreHUD;exploreHUD=function(){const r=_eh.apply(this,arguments);if(G&&!CB&&MODE==='explore'&&AREA&&AREA.env!=='in')for(const n in CH)if(F('act'+n)&&!F('chap'+n)&&!F('act'+(+n+1))){setF('chap'+n);later('chap_'+n)}return r};


 /* ---------- the regulars, all four ---------- */
 {const BAY=[['zeke',-24],['june',-8],['brick',8],['beef',24]],line={zeke:'Shipped.',june:'Nobody touch my seeds.',brick:'Bro. We go deep.',beef:'Woof. (Pate time is when he says it is.)'};
  TALK.hshot_bay=[C.on,{do:()=>{DLG.autoG=0}},{do:()=>{const L=PA[LEAD];for(const[id,dx]of BAY){if(PA.some(a=>a.hero===id))continue;const a=mkActor(HEROES[id].model,L.x+dx,L.z-34,{name:'',npc:{id},still:1,r:id==='beef'?5:6,sc:id==='beef'?1.2:1});a.face=Math.PI;a.hshot=1;NPCS.push(a);burst(a.x,12,a.z,'#ffe680',12,40,4)}
    DLG.shotX={x:L.x,z:L.z-34,d:105,pitch:.2,yaw:Math.PI-.45,ty:12,fov:.55,k:2,orbit:.12,cut:1};DLG.shotA=null}},C.wait(1),C.card('THE REGULARS','ZEKE  ·  JUNE  ·  BRICK  ·  BEEF  ·  WEEKNIGHTS, CHANNEL SIX'),
   ...BAY.map(([id])=>[id,line[id]]),['hal','And they are walking with the other lot, Nigel.'],['nigel','Crossover episode, Hal. Ratings gold.'],
   {do:()=>{for(let i=NPCS.length-1;i>=0;i--)if(NPCS[i].hshot)NPCS.splice(i,1)}},{end:1}];
  const _e2=exploreHUD;exploreHUD=function(){const r=_e2.apply(this,arguments);if(G&&!CB&&MODE==='explore'&&G.roster.zeke&&!F('hs_bay')){setF('hs_bay');later('hshot_bay')}return r}}
 /* ---------- the credits drift ---------- */
 const _ed=endingDraw;endingDraw=function(dt){const E=ENDING;if(E){E.cx===undefined&&(E.cx=CAM.tx,E.cz=CAM.tz,E.a=CAM.yaw||0);E.a+=dt*.05;const d=230,p=.5;
  CAM.tx=E.cx;CAM.tz=E.cz;CAM.ty=10;CAM.ex=E.cx+Math.sin(E.a)*Math.cos(p)*d;CAM.ey=10+Math.sin(p)*d;CAM.ez=E.cz+Math.cos(E.a)*Math.cos(p)*d}return _ed(dt)};
}
