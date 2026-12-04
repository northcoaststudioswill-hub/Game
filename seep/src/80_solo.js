/* ---------- going separate ways ----------
   One player can be doing their own thing while the rest of the game goes on:
   - talking to somebody while another player is in a different conversation (two talks at once);
   - left out of a fight that started a long way off: they keep exploring in their own picture and can walk over and JOIN;
   - inside a building on their own while the others stay outside (B at a door: GO IN ALONE).
   A player off on their own has a SOLO context: their own area, the people in it, their own talk, their own effects and
   camera. Each frame the game swaps that context in, runs it for that player only, and swaps it out again; the shared
   game never sees their input. Contexts fold back in by themselves when the player and the others are in the same place
   doing the same thing again. */
let SOLOM=null;
function seatArea(k){const S=SOLO[k];if(S)return S.area;return INSOLO>=0&&SOLOM?SOLOM.AREA:AREA}
function seatPlace(k){const S=SOLO[k],A=seatArea(k);if(!A)return'';if(A.id==='world'){const g=S?S.garea:(INSOLO>=0&&SOLOM?SOLOM.garea:G.area);return(typeof RNAME!=='undefined'&&RNAME[g])||String(g).toUpperCase()}return A.name||String(A.id).toUpperCase()}
{const ids=s=>PA.map((a,i)=>i).filter(i=>seatFor(i)===s).map(i=>PA[i].hero),
 soloOf=h=>SOLO.findIndex(S=>S&&S.ids.includes(h)),
 park=a=>{if(a._pk===undefined){a._pk=a.y||0;a.y=-900}},unpark=a=>{if(a._pk!==undefined){a.y=a._pk;delete a._pk}},
 firstMain=()=>{for(let k=0;k<coopN();k++)if(!SOLO[k])return k;return 0};
 /* where every body belongs in the shared game: away players are parked out of sight where the others are */
 const settle=()=>{for(const a of PA){const k=soloOf(a.hero);if(k<0){unpark(a);continue}const S=SOLO[k];
   if(S.area!==AREA){if(!S.park){const b=seatBody(firstMain());S.park={x:b?b.x:a.x,z:b?b.z:a.z}}park(a);a.x=S.park.x;a.z=S.park.z}
   else{unpark(a);const p=S.pos[a.hero];if(p){a.x=p.x;a.z=p.z;a.face=p.f}}}};
 function swapIn(s){const S=SOLO[s];INSOLO=s;
  SOLOM={AREA,NPCS,garea:G.area,DLG,MODE,CB,CTRL,COOPTALK,LEAD,NEAR,WHEEL,PAUSE,pend:G.pend,cam:camSave({}),RAWCAM,fx:FXS.splice(0),fl:FLOATS.splice(0)};
  const same=S.area===SOLOM.AREA;AREA=S.area;if(!same)NPCS=S.npcs||NPCS;G.area=S.garea||S.area.id;DLG=S.dlg;MODE=S.mode;CB=null;CTRL=s;COOPTALK=s;LEAD=CH[s];NEAR=S.near;WHEEL=null;PAUSE=null;G.pend=S.pend;
  FXS.push(...S.fx);FLOATS.push(...S.fl);camLoad(VIEWS[s]);
  for(const a of PA){const k=soloOf(a.hero);
   if(k===s){unpark(a);const p=S.pos[a.hero];if(p){a.x=p.x;a.z=p.z;a.face=p.f}continue}
   const there=k<0?SOLOM.AREA:SOLO[k].area;if(there!==S.area)park(a);else{unpark(a);if(k>=0){const p=SOLO[k].pos[a.hero];if(p){a.x=p.x;a.z=p.z}}}}}
 function swapOut(s){const S=SOLO[s],M=SOLOM;
  S.dlg=DLG;S.mode=MODE;S.garea=G.area;S.area=AREA;S.fx=FXS.splice(0);S.fl=FLOATS.splice(0);camSave(VIEWS[s]);
  if(AREA!==M.AREA)S.npcs=NPCS;else M.NPCS=NPCS;
  for(const a of PA)if(S.ids.includes(a.hero))S.pos[a.hero]={x:a.x,z:a.z,f:a.face};
  AREA=M.AREA;NPCS=M.NPCS;G.area=M.garea;DLG=M.DLG;MODE=M.MODE;CB=M.CB;CTRL=M.CTRL;COOPTALK=M.COOPTALK;LEAD=M.LEAD;NEAR=M.NEAR;WHEEL=M.WHEEL;PAUSE=M.PAUSE;G.pend=M.pend;
  FXS.push(...M.fx);FLOATS.push(...M.fl);camLoad(M.cam);RAWCAM=M.RAWCAM;INSOLO=-1;SOLOM=null;settle();
  if(S.save){S.save=false;saveRun()}}
 const within=(s,fn)=>{swapIn(s);try{return fn(SOLO[s])}finally{swapOut(s)}};
 function make(s){const S={s,area:AREA,npcs:null,fx:[],fl:[],pend:[],dlg:null,mode:'explore',ids:ids(s),pos:{},park:null,near:null,leave:null,garea:G.area,xh:0,save:false};
  for(const a of PA)if(S.ids.includes(a.hero))S.pos[a.hero]={x:a.x,z:a.z,f:a.face};SOLO[s]=S;
  if(STORY===s){STORY=firstMain();LEAD=CH[STORY]}return S}
 function fold(s,how){const S=SOLO[s];if(!S)return;SOLO[s]=undefined;
  const t=seatBody(firstMain());let k=0;
  for(const a of PA){if(!S.ids.includes(a.hero))continue;unpark(a);
   if(how==='near'&&t){const ang=(t.face||0)+Math.PI+(k-.5)*.7,rad=18+k*8;a.x=t.x+Math.sin(ang)*rad;a.z=t.z+Math.cos(ang)*rad;pushOut(a,a.r)}
   else{const p=S.pos[a.hero];if(p){a.x=p.x;a.z=p.z;a.face=p.f}}a._reg=undefined;k++}
  NEARS[s]=null;if(how==='near'&&t){burst(seatBody(s).x,12,seatBody(s).z,SEATCOL[s],16,50,4)}}
 /* travel on your own: the area is built (or reused) for you alone; the others stay where they are */
 function travel(id,x,z){const S=SOLO[INSOLO],bp=buildParty,mk=musKey,bn=BANNER,xf=typeof XF!=='undefined'?XF:null,keep={};
  for(const a of PA)if(!S.ids.includes(a.hero))keep[a.hero]=[a.x,a.z];
  buildParty=function(x,z){let k=0;for(const a of PA)if(S.ids.includes(a.hero)){a.x=x-k*10;a.z=z+k*8;k++}};
  try{enterArea(id,x,z,true)}finally{buildParty=bp;musKey=mk;BANNER=bn;if(xf!==null)XF=xf;for(const a of PA){const p=keep[a.hero];if(p){a.x=p[0];a.z=p[1]}}}
  for(const a of PA)if(S.ids.includes(a.hero))unpark(a);
  if(AREA===SOLOM.AREA){S.leave={k:'merge'};return}
  toast('P'+(INSOLO+1)+' WENT INTO '+((AREA.id==='world'?RNAME[G.area]:AREA.name)||id),2);SFX.step()}
 /* one player, on their own, for one frame */
 function stepSolo(s,dt){const S=SOLO[s],i=IN[SEATS[s].dev],a=seatBody(s);if(!a)return;
  if(MODE==='dialog'){if(DLG)dlgUpdate(dt);else MODE='explore';if(MODE==='explore'&&G.pend.length){const k=G.pend.shift();if(TALK[k])runTalk(k)}return}
  if(MODE!=='explore')return;
  if(typeof PANE!=='undefined'&&PANE[s]){PAUSE=PANE[s];pauseUpdate(dt);const nx=PAUSE;PAUSE=null;if(MODE!=='explore'){if(MODE==='pause'){MODE='explore';toast('WHO PLAYS WHOM: WHEN YOU ARE TOGETHER',2)}PANE[s]=null;return}
   if(nx&&nx.k==='couch'){toast('WHO PLAYS WHOM: WHEN YOU ARE TOGETHER',2);PANE[s]=null;return}if(nx)nx.mine=1;PANE[s]=nx||null;return}
  if(i.startp){PANE[s]={k:'top',sel:0,from:'explore',mine:1};SFX.sel();return}
  if(i.yp&&window.couchPing)window.couchPing(s);
  if(i.x){S.xh+=dt;if(S.xh>=.8){S.xh=-99;S.leave={k:'catchup'};return}}else S.xh=0;
  if(window.XHOLD)window.XHOLD[s]=S.xh;
  const d=stickDir(i),x0=a.x,z0=a.z;RAWCAM=true;
  if(d){const sp=82*d.m*dt;a.x+=d.x/Math.max(d.m,.01)*sp;a.z+=d.z/Math.max(d.m,.01)*sp;pushOut(a,a.r);turnTo(a,Math.atan2(d.x,d.z),dt*14);a.moving=true}
  if(AREA.id==='world'){const rg=regionAt(a.x,a.z);if(rg!==G.area){if(GATE[rg]&&!GATE[rg][0]()){a.x=x0;a.z=z0;if(!a._gt||G.t-a._gt>3){a._gt=G.t;toast(GATE[rg][1])}}else{G.area=rg;toast('P'+(s+1)+': '+(RNAME[rg]||rg),1.4)}}}
  let prev=a;for(const b of PA){if(b===a||!S.ids.includes(b.hero))continue;const dd=dist(b,prev);if(dd>120){b.x=prev.x-8;b.z=prev.z+8}else if(dd>17){toward(b,prev.x,prev.z,Math.min(dd-16,(dd>40?110:76)*dt));pushOut(b,b.r);turnTo(b,angTo(b,prev),dt*10);b.moving=true}prev=b}
  if(SOLOM.MODE!=='explore')for(const b of PA)if(S.ids.includes(b.hero))animActor(b,dt);
  if(AREA!==SOLOM.AREA)for(const q of NPCS){animActor(q,dt);if(!q.still&&dist(q,a)<46)turnTo(q,angTo(q,a),dt*4)}
  camUpdate(dt,{x:a.x,z:a.z},i);RAWCAM=false;
  /* places you find */
  if(typeof POI!=='undefined'){const rg=AREA.id==='world'?regionAt(a.x,a.z):AREA.id,P=POI[rg],o=AREA.id==='world'&&O[rg]?O[rg]:[0,0];if(P)for(let k=0;k<P.length;k++)if(!poiHas(rg,k)&&Math.hypot(P[k][1]+o[0]-a.x,P[k][2]+o[1]-a.z)<22){poiFind(rg,k);break}}
  /* talking, using, joining */
  let N=nearFor(a);const fight=SOLOM.CB;
  if(fight&&AREA===SOLOM.AREA){const u=fight.units.find(u=>!u.gone&&!u.dead&&dist(u,a)<230);if(u)N={label:'JOIN THE FIGHT',name:fight.enc&&fight.enc.name||'A FIGHT',x:a.x,z:a.z,h:34,go:()=>{S.leave={k:'join'}}}}
  S.near=N;NEAR=N;NEARS[s]=N;
  if(N&&i.ap){SFX.ok();N.go();return}
  for(const x of AREA.exits||[]){if(Math.abs(a.x-x.x)<x.w/2&&Math.abs(a.z-x.z)<x.d/2){if(x.if&&!x.if()){if(!x._t||G.t-x._t>3){x._t=G.t;toast(x.no||'NOT YET.')}}else{travel(x.to,x.tx,x.tz);return}}}
  for(const t of AREA.trigs||[]){if(t.once&&F(t.once))continue;if(t.if&&!t.if())continue;if(Math.hypot(t.x-a.x,t.z-a.z)<t.r){if(t.once)setF(t.once);t.go();return}}}
 /* the hooks the frame calls: the shared game first, with solo players' hands off the controls, then each solo player */
 window.soloPre=function(){if(!anySolo())return null;if(MODE==='title'||!G){SOLO.length=0;return null}settle();const kept={};SOLO.forEach((S,s)=>{if(S&&SEATS[s]){const d=SEATS[s].dev;kept[d]=IN[d];IN[d]=NOIN}});return kept};
 window.soloPost=function(dt,kept){if(kept)for(const d in kept)IN[d]=kept[d];if(!anySolo())return;if(MODE==='title'||MODE==='ending'||!G){SOLO.length=0;return}if(MODE==='pause')return;
  for(let s=0;s<SOLO.length;s++){if(!SOLO[s])continue;if(s>=coopN()){SOLO[s]=undefined;continue}within(s,S=>{stepSolo(s,dt);fxUpdate(dt)});const S=SOLO[s];
   if(S.mode==='title'){SOLO.length=0;goTitle();return}
   const L=S.leave;S.leave=null;
   if(L){if(L.k==='merge')fold(s,'pos');
    else if(L.k==='catchup'){fold(s,'near');toast('P'+(s+1)+' CAUGHT UP',1.8);SFX.bloom()}
    else if(L.k==='join'){if(CB&&MODE==='combat'&&S.area===AREA)joinFight(s);else fold(s,'pos')}
    else if(L.k==='fight'){const away=S.area!==AREA,a=seatBody(s),p=S.pos[a.hero],ar=S.area,ga=S.garea;
     if(MODE==='combat'){toast('ONE FIGHT AT A TIME. HELP THE OTHERS FIRST.',2.4);continue}
     if(MODE!=='explore'){S.leave=L;if(!S.held){S.held=1;toast('THE FIGHT STARTS WHEN THE TALK IS OVER',2.4)}continue}S.held=0;
     fold(s,'pos');if(away){if(ar.id==='world'){enterArea(ga,p.x-O[ga][0],p.z-O[ga][1])}else enterArea(ar.id,p.x,p.z)}
     STORY=s;CTRL=s;startFight(L.enc)}
    continue}
   /* folding back in */
   if(S.mode==='explore'&&S.area===AREA&&MODE==='explore'&&!(typeof PANE!=='undefined'&&PANE[s]))fold(s,'pos');
   else if(S.mode==='explore'&&MODE==='dialog'&&DLG&&COOPTALK<0){fold(s,S.area===AREA?'pos':'near');toast('P'+(s+1)+' IS NEEDED FOR THIS',2)}}};
 /* a second talk while the first goes on */
 window.startSide=function(s,N){if(!G||SOLO[s])return;make(s);within(s,()=>{MODE='explore';SFX.ok();N.go()});if(SOLO[s]&&SOLO[s].mode!=='dialog')fold(s,'pos')};
 /* B at a door: in you go, on your own */
 window.goAlone=function(s,x){if(SOLO[s])return;const S=make(s),b=seatBody(firstMain());S.park={x:b.x,z:b.z};within(s,()=>travel(x.to,x.tx,x.tz));
  if(SOLO[s]&&SOLO[s].leave&&SOLO[s].leave.k==='merge'){fold(s,'pos');return}rumbleSeat(s,.3,120)};
 /* running into a fight that is already going */
 function joinFight(s){const S=SOLO[s];fold(s,'pos');const C=CB;
  PA.forEach((a,i)=>{if(!S.ids.includes(a.hero)||C.units.includes(a))return;const id=a.hero,st=heroStats(id),R0=G.roster[id];
   Object.assign(a,{team:0,slot:i,hp:Math.max(1,Math.min(R0.hp,st.mhp)),mhp:st.mhp,mv:st.mv,row:liveRow(id),light:R0.light,mlight:st.mlight,glow:0,moves:st.moves,st:{},pow:st.pow,spd:st.spd,downed:false,dead:false,h:a.model==='louie'?14:24});
   const n=C.units.filter(t=>t.team===1&&!t.dead&&!t.gone).sort((p,q)=>dist(p,a)-dist(q,a))[0];if(n)a.face=angTo(a,n);C.units.push(a);C.order.push(a)});
  C.call={s:'P'+(s+1)+' JOINS THE FIGHT',sub:S.ids.map(h=>HEROES[h].n).join(' AND ')+' RUN IN.',t:2.2,col:SEATCOL[s]};SFX.win();rumbleSeat(s,.5,180)}
 /* a fight only takes the players who are near it */
 const sf=startFight;startFight=function(enc){
  if(INSOLO>=0){SOLO[INSOLO].leave={k:'fight',enc};return}
  if(!G||SEATS.length<2||coopN()<2)return sf.apply(this,arguments);
  const n=coopN(),ts=CTRL<n&&!SOLO[CTRL]?CTRL:firstMain(),tb=seatBody(ts),out=[];
  for(let s=0;s<n;s++){if(s===ts)continue;if(SOLO[s]){out.push(s);continue}const b=seatBody(s);if(b&&tb&&dist(b,tb)>300)out.push(s)}
  if(!out.length)return sf.apply(this,arguments);
  const ex=new Set(),was={};for(const s of out)for(const h of(SOLO[s]?SOLO[s].ids:ids(s)))ex.add(h);
  for(const a of PA)if(ex.has(a.hero))was[a.hero]={x:a.x,z:a.z,f:a.face};
  const r=sf.apply(this,arguments);if(!CB)return r;
  CB.units=CB.units.filter(u=>!(u.hero&&ex.has(u.hero)));CB.order=CB.order.filter(u=>!(u.hero&&ex.has(u.hero)));
  for(const a of PA){const w=was[a.hero];if(w){a.x=w.x;a.z=w.z;a.face=w.f}}
  for(const s of out)if(!SOLO[s]){make(s);toast('P'+(s+1)+' IS TOO FAR AWAY  ·  WALK OVER TO JOIN THE FIGHT',3)}
  return r};
 /* the pictures: where each player's is on the screen. In a fight the fighters keep the whole screen and anyone
    off on their own gets a window at the side, so the fight's own panels keep their room. */
 window.soloRects=function(){const n=coopN();if(!(CB&&MODE==='combat'&&anySolo()))return viewRects(n);
  const R=[],ins=[[.655,.25,.33,.36],[.012,.25,.33,.36],[.655,.62,.33,.3]];let k=0;for(let s=0;s<n;s++)R[s]=SOLO[s]?ins[Math.min(k++,2)]:[0,0,1,1];return R};
 coopDraw=function(scene){const listen=coopListen(),any=anySolo();if(!splitOn()&&!listen&&!any){scene();frameEnd();return}
  const n=coopN(),R=soloRects(),asp=RN.asp,keep=camSave({}),fight=CB&&MODE==='combat';let drewMain=false;
  const order=[...Array(n).keys()].sort((a,b)=>(SOLO[a]?1:0)-(SOLO[b]?1:0));
  for(const s of order){const q=R[s],v=VIEWS[s];if(!v)continue;v.vp=v.vp||new Float32Array(16);
   if(!SOLO[s]&&fight&&drewMain){continue}
   RN.vr=[Math.round(q[0]*cv.width),Math.round((1-q[1]-q[3])*cv.height),Math.round(q[2]*cv.width),Math.round(q[3]*cv.height)];RN.asp=asp*q[2]/q[3];
   if(SOLO[s]){swapIn(s);try{scene();frameEnd()}finally{v.vp.set(RN.vp);swapOut(s)}continue}
   camLoad(listen&&s===COOPTALK||MODE!=='explore'&&!listen?keep:v);scene();frameEnd();v.vp.set(RN.vp);if(fight)drewMain=true}
  if(fight){const m=VIEWS[firstMain()];for(let s=0;s<n;s++)if(!SOLO[s]&&VIEWS[s]&&VIEWS[s]!==m&&m.vp){VIEWS[s].vp=VIEWS[s].vp||new Float32Array(16);VIEWS[s].vp.set(m.vp)}}
  RN.vr=null;RN.asp=asp;gl.disable(gl.SCISSOR_TEST);camLoad(listen||MODE!=='explore'?keep:VIEWS[firstMain()])};
 /* the shared game's HUD keeps to the shared picture */
 const inMain=fn=>{const n=coopN(),R=soloRects(),ms=firstMain(),q=R[ms],W=VW,H=VH,pv=PV;if(q[2]>=1&&q[3]>=1)return fn();
  hx.save();hx.beginPath();hx.rect(q[0]*W,q[1]*H,q[2]*W,q[3]*H);hx.clip();hx.translate(q[0]*W,q[1]*H);VW=q[2]*W;VH=q[3]*H;PV={x:0,y:0,w:VW,h:VH};if(VIEWS[ms]&&VIEWS[ms].vp)RN.vp.set(VIEWS[ms].vp);
  try{fn()}finally{VW=W;VH=H;PV=pv;hx.restore()}};
 const dd=dlgDraw;dlgDraw=function(){if(INSOLO<0&&anySolo()&&!coopListen())return inMain(dd);return dd()};
 /* each solo player's own HUD, in their own picture */
 const ov=overlays;overlays=function(dt){if(anySolo()&&G&&MODE!=='title'&&MODE!=='pause'){const R=soloRects(),W=VW,H=VH,fight=CB&&MODE==='combat',FC=CB;
   for(let s=0;s<coopN();s++){if(!SOLO[s]||!VIEWS[s]||!VIEWS[s].vp)continue;const q=R[s];
    within(s,S=>{const X=q[0]*W,Y=q[1]*H,w=q[2]*W,h=q[3]*H,pv=PV,ld=LASTDEV;LASTDEV=SEATS[s].dev;hx.save();
     if(fight){r(SEATCOL[s],X-2,Y-2,w+4,h+4);hx.clearRect(X,Y,w,h)}
     hx.beginPath();hx.rect(X,Y,w,h);hx.clip();RN.vp.set(VIEWS[s].vp);
     try{if(MODE==='dialog'&&DLG){hx.translate(X,Y);VW=w;VH=h;dd()}
      else if(typeof PANE!=='undefined'&&PANE[s]){hx.translate(X,Y);VW=w;VH=h;PAUSE=PANE[s];pauseDraw();PAUSE=null}
      else if(fight){PV={x:X,y:Y,w,h};const me=seatBody(s),f=FC.units.filter(u=>u.team===1&&!u.dead&&!u.gone).sort((p,q)=>dist(p,me)-dist(q,me))[0];
       if(S.near){const l=S.near.label||'',gw=tw(KEYN.a||'A',1)+8,tl=gw+tw(l,2)+16,x0=X+w/2-tl/2,y0=Y+h-34;r('rgba(7,5,14,.85)',x0,y0,tl,18);const gx=x0+6+glyph('a',x0+6,y0+5);text(l,gx+2,y0+3,2,'#fff',null)}
       else if(f&&me){const l='WALK OVER TO JOIN THE FIGHT · '+Math.round(dist(f,me)/10)+'M';r('rgba(7,5,14,.75)',X+w/2-tw(l,1)/2-6,Y+6,tw(l,1)+12,11);ctext(l,Y+8,1,'#ffd34a',null,X+w/2)}}
      else{PV={x:X,y:Y,w,h};NEARS[s]=S.near;exploreHUDView(s)}}
     finally{VW=W;VH=H;PV=pv;hx.restore();LASTDEV=ld}
     const ex=!fight&&MODE==='explore'&&!(typeof PANE!=='undefined'&&PANE[s]),hb=seatBody(s),lab=ex?'P'+(s+1)+' '+(hb&&HEROES[hb.hero]?HEROES[hb.hero].n:''):'P'+(s+1)+' · '+seatPlace(s),lw=tw(lab,1)+10,lx=X+w-lw-4,ly=Y+h-13;r(SEATCOL[s],lx,ly,lw,10);ctext(lab,ly+1.5,1,'#fff',null,lx+lw/2)})}}
  ov(dt)};
 /* saving waits for the shared game */
 /* saving: anyone off alone in another place is written down, and put back there when the story is continued */
 const sr=saveRun;saveRun=function(){if(INSOLO>=0){SOLO[INSOLO].save=true;return}
  const ap=[];if(G)for(let s=0;s<SOLO.length;s++){const S=SOLO[s];if(!S||S.area===AREA)continue;const h=S.ids[0],p=S.pos[h];if(!p)continue;
   const w=S.area.id==='world',o=w&&O[S.garea]?O[S.garea]:[0,0];ap.push({s,id:w?S.garea:S.area.id,x:p.x-o[0],z:p.z-o[1]})}
  if(G){if(ap.length)G.apart=ap;else delete G.apart}
  try{return sr.apply(this,arguments)}finally{if(G)delete G.apart}};
 const putBack=()=>{const A=G.apart;delete G.apart;if(SEATS.length<2||coopN()<2)return;
  for(const e of A){const s=e.s;if(s>=coopN()||SOLO[s]||!SEATS[s]||!AREAS[e.id]&&!(O&&O[e.id]))continue;
   const S=make(s),b=seatBody(firstMain());S.park={x:b.x,z:b.z};within(s,()=>travel(e.id,e.x,e.z));
   if(SOLO[s]&&SOLO[s].leave&&SOLO[s].leave.k==='merge')fold(s,'pos');else if(SOLO[s])toast('P'+(s+1)+' IS STILL IN '+seatPlace(s),2.6)}};
 const spre=window.soloPre;window.soloPre=function(){if(G&&G.apart&&MODE==='explore'&&INSOLO<0)putBack();return spre.apply(this,arguments)};
 window.__solo={swapIn,swapOut,make,fold,within,travel}}
