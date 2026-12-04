/* ---------- the couch: everyone has their own body, their own interactions, and, when they wander apart, their own half of the screen ----------
   CH[s] is the party member seat s is walking. CTRL is the seat that started the current talk, wheel or menu.
   While the keepers are close the picture is one shared view; past a couple of hundred paces it splits, and it joins again when they meet. */
let CTRL=0,SPLIT=false,PV=null,coopArea=null,COOPTALK=-1,RAWCAM=false,STORY=0,INSOLO=-1;const SOLO=[];function anySolo(){return SOLO.some(Boolean)}const CH=[0,1,2,3],VIEWS=[],NEARS=[],HOLD={};
const CK=['style','yaw','zoom','tx','ty','tz','ex','ey','ez','fov'];
function camLoad(v){if(v)for(const k of CK)CAM[k]=v[k]}
function camSave(v){for(const k of CK)v[k]=CAM[k];return v}
function coopN(){return Math.min(SEATS.length,PA.length)}
/* the party is shared out: G.own says whose each member is. Unclaimed members are dealt round the table. */
function ownerOf(i){const n=coopN();if(n<2||!PA[i])return 0;const o=G&&G.own&&G.own[PA[i].hero];return o!==undefined&&o<n?o:i%n}
function chFix(){const n=coopN(),used=new Set();for(let s=0;s<n;s++){let c=CH[s];if(c===undefined||c>=PA.length||used.has(c)||ownerOf(c)!==s){c=PA.findIndex((a,i)=>!used.has(i)&&ownerOf(i)===s&&!CH.slice(s+1,n).includes(i));if(c<0)c=PA.findIndex((a,i)=>!used.has(i)&&ownerOf(i)===s);if(c<0){c=0;while(used.has(c))c++}}CH[s]=c;used.add(c)}}
/* who plays party member i: whoever is walking them, else they are dealt round the table */
function seatFor(i){const n=coopN();if(n<2)return 0;for(let s=0;s<n;s++)if(CH[s]===i)return s;return ownerOf(i)}
function seatBody(s){return PA[CH[s]]}
function viewRects(n){return n===2?[[0,0,.5,1],[.5,0,.5,1]]:n===3?[[0,0,1/3,1],[1/3,0,1/3,1],[2/3,0,1/3,1]]:[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]]}
function splitOn(){return SPLIT&&MODE==='explore'&&coopN()>1&&VIEWS.length>=coopN()}
/* an unseated controller can sit down at any time: tap START to be told how, hold it to join */
function coopJoin(dt){if(MODE!=='explore'||SEATS.length>=4||!SEATS.length)return;
 for(const d of DEVICES){if(d==='touch'||SEATS.some(s=>s.dev===d))continue;const i=IN[d];
  if(i.start){HOLD[d]=(HOLD[d]||0)+dt;if(HOLD[d]>.7){HOLD[d]=-9;const used=SEATS.map(s=>s.prof),prof=[0,1,2,3].find(p=>!used.includes(p));SEATS.push({dev:d,prof:prof===undefined?0:prof});chFix();
    const b=seatBody(SEATS.length-1);toast('P'+SEATS.length+' JOINED'+(b&&SEATS.length<=PA.length?' AS '+b.name:'. NOBODY FREE TO WALK YET.'),2.4);SFX.win()}}
  else{if(HOLD[d]>0&&HOLD[d]<.7)toast('HOLD START TO JOIN AS P'+(SEATS.length+1),1.8);HOLD[d]=0}}}
function nearFor(L){let N=null,best=1e9;
 for(const n of NPCS){if(!n.talk)continue;const d=dist(n,L)-(n.r||6);if(d<20&&d<best){best=d;N={label:'TALK',name:n.name,x:n.x,z:n.z,h:24*(n.sc||1),go:()=>runTalk(n.talk,n)}}}
 for(const t of AREA.things||[]){if(t.if&&!t.if())continue;const d=Math.hypot(t.x-L.x,t.z-L.z)-(t.r||0);if(d<16&&d<best){best=d;N={label:t.label,name:t.name,x:t.x,z:t.z,h:t.h||14,go:t.go}}}
 return N}
function coopTake(s){CTRL=s;LEAD=CH[s];if(SPLIT)camLoad(VIEWS[s])}
function coopExplore(dt){chFix();const n=coopN();
 if(WHEEL){wheelUpdate(dt);for(let s=0;s<n;s++){if(s===CTRL||SOLO[s])continue;const a=seatBody(s),i=IN[SEATS[s].dev];if(SPLIT)camLoad(VIEWS[s]);const d=stickDir(i);
   if(d){const sp=82*d.m*dt;a.x+=d.x/Math.max(d.m,.01)*sp;a.z+=d.z/Math.max(d.m,.01)*sp;pushOut(a,a.r);turnTo(a,Math.atan2(d.x,d.z),dt*14);a.moving=true}if(SPLIT){camUpdate(dt,{x:a.x,z:a.z},i);camSave(VIEWS[s])}}
  if(SPLIT)camLoad(VIEWS[CTRL<n?CTRL:0]);for(const a of PA)animActor(a,dt);return}
 if(STORY>=n)STORY=0;if(SOLO[STORY]){const k=[0,1,2,3].find(k=>k<n&&!SOLO[k]);if(k!==undefined)STORY=k}CTRL=0;LEAD=CH[STORY];COOPTALK=-1;
 if(coopArea!==AREA){coopArea=AREA;SPLIT=false;VIEWS.length=0}
 for(let s=0;s<SEATS.length;s++)if(!VIEWS[s])VIEWS[s]=camSave({});
 coopGather(dt);
 /* menus, wheel, view, swapping bodies, leaving */
 for(let s=0;s<SEATS.length;s++){const i=IN[SEATS[s].dev],key='leave'+s;
  if(i.startp){CTRL=s;openPause();return}
  if(s>0){if(i.back){HOLD[key]=(HOLD[key]||0)+dt;if(HOLD[key]>1){HOLD[key]=0;SEATS.splice(s,1);VIEWS.splice(s,1);CH.splice(s,1);CH.push(3);SPLIT=false;camLoad(VIEWS[0]);toast('P'+(s+1)+' LEFT THE COUCH',2);SFX.no();return}}else HOLD[key]=0}
  if(s>=n)continue;
  if(i.backp||i.r3p){const v=VIEWS[s];v.style=v.style==='iso'?'tp':'iso';if(!SPLIT)CAM.style='iso';toast('P'+(s+1)+': '+(v.style==='iso'?'ISOMETRIC VIEW':'THIRD PERSON VIEW'),1.4);SFX.sel()}
  if(SOLO[s])continue;if(i.ltp){coopTake(s);wheelOpen(quickWheel().filter(w=>w.n!=='CAMERA'),'lt',0,'QUICK WHEEL');return}
  if(i.dup)quickHeal();if(i.ddp){CTRL=s;openPause();PAUSE={k:'journal',from:'explore'};return}
  const step=i.rbp||i.drp?1:i.lbp||i.dlp?-1:0;if(step&&PA.length>n){let c=CH[s];for(let k=0;k<PA.length;k++){c=(c+step+PA.length)%PA.length;if(ownerOf(c)===s&&!CH.slice(0,n).some((x,j)=>j!==s&&x===c))break}
   if(c!==CH[s]){CH[s]=c;SFX.sel();burst(PA[c].x,16,PA[c].z,SEATCOL[s],8,30,4)}}}
 LEAD=CH[STORY];
 /* one picture or several */
 let far=0;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)if(!SOLO[a]&&!SOLO[b])far=Math.max(far,dist(seatBody(a),seatBody(b)));
 const allIso=VIEWS.slice(0,n).every(v=>v.style==='iso'),want=!allIso||far>(SPLIT?150:205)||anySolo();
 if(want&&!SPLIT){for(let s=0;s<n;s++){const st=VIEWS[s].style;camSave(VIEWS[s]);VIEWS[s].style=st}SFX.sel()}
 if(!want&&SPLIT){camLoad(VIEWS[0]);CAM.style='iso';SFX.sel()}
 SPLIT=want;
 /* walking, each by their own camera */
 const driven=new Set();let cx=0,cz=0,nextStory=-1;
 for(let s=0;s<n;s++){const a=seatBody(s),i=IN[SEATS[s].dev];driven.add(CH[s]);if(SOLO[s])continue;if(SPLIT)camLoad(VIEWS[s]);const d=stickDir(i),x0=a.x,z0=a.z;
  if(d){const sp=82*d.m*dt;a.x+=d.x/Math.max(d.m,.01)*sp;a.z+=d.z/Math.max(d.m,.01)*sp;pushOut(a,a.r);turnTo(a,Math.atan2(d.x,d.z),dt*14);a.moving=true}
  /* gates hold for everybody, and a place greets whoever walks into it */
  if(AREA.id==='world'){const rg=regionAt(a.x,a.z);if(a._reg===undefined||a._area!==AREA)a._reg=rg,a._area=AREA;else if(rg!==a._reg){if(GATE[rg]&&!GATE[rg][0]()){a.x=x0;a.z=z0;if(!a._gt||G.t-a._gt>3){a._gt=G.t;toast(GATE[rg][1])}}else{a._reg=rg;if(rg!==G.area)nextStory=s}}}
  cx+=a.x/n;cz+=a.z/n;if(SPLIT){camUpdate(dt,{x:a.x,z:a.z},i);camSave(VIEWS[s])}}
 if(!SPLIT){let ci=NOIN;for(let s=0;s<n;s++){const i=IN[SEATS[s].dev];if(Math.abs(i.rx)+Math.abs(i.ry)>.2||i.l3p){ci=i;break}}camUpdate(dt,{x:cx,z:cz},ci)}
 /* everyone else walks behind whoever they belong to */
 const tail={};for(let i=0;i<PA.length;i++){if(driven.has(i)||SOLO[seatFor(i)])continue;const a=PA[i],s=seatFor(i),prev=tail[s]||seatBody(s),dd=dist(a,prev);tail[s]=a;
  if(dd>120){a.x=prev.x-8;a.z=prev.z+8}else if(dd>17){toward(a,prev.x,prev.z,Math.min(dd-16,(dd>40?110:76)*dt));pushOut(a,a.r);turnTo(a,angTo(a,prev),dt*10);a.moving=true}}
 for(const a of PA)animActor(a,dt);
 for(const q of NPCS){animActor(q,dt);if(q.still)continue;let b=null,bd=46;for(let s=0;s<n;s++){if(SOLO[s])continue;const d=dist(q,seatBody(s));if(d<bd){bd=d;b=seatBody(s)}}if(b)turnTo(q,angTo(q,b),dt*4)}
 /* using, doors and tripwires: anybody can */
 for(let s=0;s<n;s++)NEARS[s]=SOLO[s]?null:nearFor(seatBody(s));NEARS.length=n;NEAR=NEARS[0];
 for(let s=0;s<n;s++){const L=seatBody(s),i=IN[SEATS[s].dev];if(SOLO[s])continue;
  if(NEARS[s]&&i.ap){if(!SPLIT)for(let k=0;k<n;k++){const st=VIEWS[k].style;camSave(VIEWS[k]);VIEWS[k].style=st}coopTake(s);NEAR=NEARS[s];SFX.ok();COOPTALK=s;NEARS[s].go();return}
  for(const x of AREA.exits||[]){if(Math.abs(L.x-x.x)<x.w/2&&Math.abs(L.z-x.z)<x.d/2){if(x.if&&!x.if()){if(!x._t||G.t-x._t>3){x._t=G.t;toast(x.no||'NOT YET.')}}else if(coopDoor(s,x)){coopTake(s);SFX.step();enterArea(x.to,x.tx,x.tz);saveRun();return}}}
  for(const t of AREA.trigs||[]){if(t.once&&F(t.once))continue;if(t.if&&!t.if())continue;if(Math.hypot(t.x-L.x,t.z-L.z)<t.r){if(t.once)setF(t.once);coopTake(s);t.go();return}}}
 if(nextStory>=0){STORY=nextStory;LEAD=CH[STORY]}
 if(SPLIT)camLoad(VIEWS[0])}
/* a talk one player started belongs to that player: it plays in their part of the screen and everybody else carries on */
function coopListen(){return MODE==='dialog'&&COOPTALK>=0&&COOPTALK<coopN()&&coopN()>1&&DLG&&!CB&&VIEWS.length>=coopN()}
function coopRoam(dt){if(!coopListen()||INSOLO>=0)return;const n=coopN(),keep=camSave({}),driven=new Set();RAWCAM=true;for(let s=0;s<n;s++)driven.add(CH[s]);
 for(let s=0;s<n;s++){if(s===COOPTALK||SOLO[s])continue;const a=seatBody(s),i=IN[SEATS[s].dev];camLoad(VIEWS[s]);const d=stickDir(i);
  if(i.backp||i.r3p){CAM.style=CAM.style==='iso'?'tp':'iso';SFX.sel()}
  if(i.yp){LISTEN[s]=!LISTEN[s];SFX.sel()}
  if(d){const sp=82*d.m*dt;a.x+=d.x/Math.max(d.m,.01)*sp;a.z+=d.z/Math.max(d.m,.01)*sp;pushOut(a,a.r);turnTo(a,Math.atan2(d.x,d.z),dt*14);a.moving=true}
  NEARS[s]=nearFor(a);if(NEARS[s]&&i.ap&&typeof startSide==='function'){i.ap=false;camUpdate(dt,{x:a.x,z:a.z},i);camSave(VIEWS[s]);startSide(s,NEARS[s]);continue}
  camUpdate(dt,{x:a.x,z:a.z},i);camSave(VIEWS[s])}
 const tail={};for(let i=0;i<PA.length;i++){if(driven.has(i))continue;const a=PA[i],s=seatFor(i);if(s===COOPTALK||SOLO[s])continue;const prev=tail[s]||seatBody(s),dd=dist(a,prev);tail[s]=a;
  if(dd>17&&dd<=120){toward(a,prev.x,prev.z,Math.min(dd-16,(dd>40?110:76)*dt));pushOut(a,a.r);turnTo(a,angTo(a,prev),dt*10);a.moving=true}}
 RAWCAM=false;camLoad(keep)}
/* the talk's own words, squeezed into the talker's picture */
/* the others keep their own HUD, and can listen in (Y), like at a table: the talk shows in their picture too, without the buttons */
function coopDlgDraw(){const n=coopN(),R=viewRects(n),W=VW,H=VH;
 coopHUD(s=>{if(s!==COOPTALK)exploreHUDView(s)});
 const inView=(s,fn)=>{const q=R[s];hx.save();hx.beginPath();hx.rect(q[0]*W,q[1]*H,q[2]*W,q[3]*H);hx.clip();hx.translate(q[0]*W,q[1]*H);VW=q[2]*W;VH=q[3]*H;try{fn()}finally{VW=W;VH=H;hx.restore()}};
 {const ld=LASTDEV;LASTDEV=SEATS[COOPTALK].dev;try{inView(COOPTALK,dlgDraw)}finally{LASTDEV=ld}}
 for(let s=0;s<n;s++){if(s===COOPTALK||SOLO[s])continue;const ld=LASTDEV;LASTDEV=SEATS[s].dev;
  inView(s,()=>{if(LISTEN[s]){const hh=hints;hints=()=>{};try{dlgDraw()}finally{hints=hh}}
   const l=LISTEN[s]?'LISTENING TO P'+(COOPTALK+1)+'  ·  ':'P'+(COOPTALK+1)+' IS TALKING  ·  ',w=tw(l,1)+tw(LISTEN[s]?'STOP':'LISTEN IN',1)+28,y=VH*.24;r('rgba(7,5,14,.78)',VW/2-w/2,y,w,13);r(SEATCOL[COOPTALK],VW/2-w/2,y,3,13);
   text(l,VW/2-w/2+7,y+2.5,1,'#fff',null);const gx=VW/2-w/2+9+tw(l,1),gw=glyph('y',gx,y+.5);text(LISTEN[s]?'STOP':'LISTEN IN',gx+gw,y+2.5,1,'#ffd94d',null)});LASTDEV=ld}}
/* a door only takes everyone if everyone wants to go: the others are asked, in their own picture */
let GATHER=null;const LISTEN=[];
function coopDoor(s,x){const n=coopN();if(n<2)return true;if(GATHER&&GATHER.x===x&&GATHER.ok){GATHER=null;return true}
 const far=[];for(let k=0;k<n;k++){if(k===s||SOLO[k])continue;const b=seatBody(k);if(b&&Math.hypot(b.x-x.x,b.z-x.z)>110)far.push(k)}
 if(!far.length){GATHER=null;return true}if(GATHER&&GATHER.x===x||x._no&&G.t-x._no<5)return false;
 GATHER={s,x,t:0,far,ok:false,nm:(typeof MAPN!=='undefined'&&MAPN[x.to]&&MAPN[x.to][2])||String(x.to).toUpperCase()};SFX.sel();return false}
function coopGather(dt){const g=GATHER;if(!g)return;g.t+=dt;const b=seatBody(g.s),X=g.x;
 if(!b||g.s>=coopN()||Math.abs(b.x-X.x)>X.w/2+30||Math.abs(b.z-X.z)>X.d/2+30||g.t>20){GATHER=null;return}
 {const i=IN[SEATS[g.s].dev];if(i.bp&&typeof goAlone==='function'){i.bp=false;GATHER=null;goAlone(g.s,X);return}}
 for(const k of g.far){const i=IN[SEATS[k].dev];if(i.ap){i.ap=false;g.ok=true;SFX.ok();return}if(i.bp){i.bp=false;toast('P'+(k+1)+': NOT YET',1.8);SFX.no();X._no=G.t;GATHER=null;return}}}
function gatherDraw(sv){const g=GATHER;if(!g)return;const X0=PV?PV.x:0,Y0=PV?PV.y:0,W0=PV?PV.w:VW,H0=PV?PV.h:VH,cx=X0+W0/2,y=Y0+H0*.62;
 const ask=sv<0?g.far[0]:g.far.includes(sv)?sv:-1;
 if(sv===g.s||sv<0){const l='WAITING FOR '+g.far.map(k=>'P'+(k+1)).join(', ')+' TO COME TO '+g.nm,w=tw(l,1)+14;r('rgba(7,5,14,.8)',cx-w/2,y-(sv<0?18:0),w,13);text(l,cx-w/2+7,y-(sv<0?18:0)+2.5,1,'#fff',null)}
 if(sv===g.s){const ld=LASTDEV;LASTDEV=SEATS[g.s].dev;let gx=cx-46;gx+=glyph('b',gx,y+16);text('GO IN ALONE',gx,y+18,1,'#ffd94d',null);LASTDEV=ld}
 if(ask>=0){const ld=LASTDEV;LASTDEV=SEATS[ask].dev;const l='P'+(g.s+1)+' WANTS TO GO TO '+g.nm,w=Math.max(tw(l,1),150)+16;r('rgba(7,5,14,.85)',cx-w/2,y,w,26);r(SEATCOL[g.s],cx-w/2,y,3,26);ctext(l,y+3,1,'#fff',null,cx);
  let gx=cx-72;gx+=glyph('a',gx,y+13);text('GO TOGETHER',gx,y+15,1,'#7dff8a',null);gx=cx+12;gx+=glyph('b',gx,y+13);text('NOT YET',gx,y+15,1,'#e86a5a',null);LASTDEV=ld}}
/* the 3D picture: once, or once per player */
function coopDraw(scene){const listen=coopListen();if(!splitOn()&&!listen){scene();frameEnd();return}
 const n=coopN(),R=viewRects(n),asp=RN.asp,keep=camSave({});
 for(let s=0;s<n;s++){const q=R[s],v=VIEWS[s];camLoad(listen&&s===COOPTALK?keep:v);
  RN.vr=[Math.round(q[0]*cv.width),Math.round((1-q[1]-q[3])*cv.height),Math.round(q[2]*cv.width),Math.round(q[3]*cv.height)];RN.asp=asp*q[2]/q[3];
  scene();frameEnd();v.vp=v.vp||new Float32Array(16);v.vp.set(RN.vp)}
 RN.vr=null;RN.asp=asp;gl.disable(gl.SCISSOR_TEST);camLoad(listen?keep:VIEWS[0])}
/* the HUD that belongs to one picture */
function coopHUD(viewHUD){const n=coopN(),R=viewRects(n);
 for(let s=0;s<n;s++){const q=R[s],v=VIEWS[s];if(!v.vp||SOLO[s])continue;PV={x:q[0]*VW,y:q[1]*VH,w:q[2]*VW,h:q[3]*VH};RN.vp.set(v.vp);camLoad(v);
  hx.save();hx.beginPath();hx.rect(PV.x,PV.y,PV.w,PV.h);hx.clip();viewHUD(s);
  const b=seatBody(s),lab='P'+(s+1)+' '+b.name,w=tw(lab,1)+10,ly=PV.y+PV.h-13,lx=PV.x+PV.w-w-4;r(SEATCOL[s],lx,ly,w,10);ctext(lab,ly+1.5,1,'#fff',null,lx+w/2);hx.restore()}
 PV=null;RN.vp.set(VIEWS[0].vp);camLoad(VIEWS[0]);
 /* the seams */
 if(n===3){r('#07050e',VW/3-1,0,2,VH);r('#07050e',VW*2/3-1,0,2,VH)}else r('#07050e',VW/2-1,0,2,VH);if(n===4)r('#07050e',0,VH/2-1,VW,2)}
