/* =====================================================================
   OUTDOOR CAT — PLAY TOGETHER (local split screen, up to 4 cats)
   Like four friends round an N64: one screen, cut in two or four, each
   player their own cat with their own controller (keyboard 1, keyboard 2,
   pads, the touch buttons), each living at the house they picked.

   How it works without rewriting the game: everything in the trip talks
   to one cat, C, and a handful of per-cat fields on RUN (what you carry,
   what you are searching, the way home...). PARTY holds one of those per
   player and useP() swaps them in. Each frame every cat takes its own
   step with its own controller; the street (animals, traffic, heat, the
   neighbors) steps once, and anything that reacts to "the cat" reacts to
   whichever cat is nearest to it.

   A knocked-out cat can be helped up by another standing next to it.
   Run over (the vet), caught (the shelter) or home on its porch: that cat
   is done for the trip. When every cat is done, the trip is over. Loot
   and XP go to the household: it is one street.
   ===================================================================== */
'use strict';
let PARTY=[],CUR=null,LOBBY=[];
const C0=C;   /* player one's cat: the same object single player uses */
const coop=()=>PARTY.length>1&&!!RUN;
const PSWAP=['pack','search','ext','extT','leftHome','trapN','nine','fullT','flow','warn','stk','snackUsed','decoyUsed','lureUsed','colonyRest','napT','napping'];
/* the extra lines on a cat's screen (car warning, the way home, what is new in your pack, smells, the lost-and-found notes, the camera): solo draws them once, together each view draws its own */
const HUDX=[];
/* run something for every cat standing on this street, each in turn as "the cat" (with its own controller); alone, just for the cat */
function eachCat(fn){if(!coop())return fn();const was=CUR,keep=IN;for(const p of PARTY){if(p.out||p.c.down||spOf(p)!==SPC)continue;useP(p);IN=p.in;fn()}if(CUR!==was)useP(was);IN=keep}
function saveP(p){for(const k of PSWAP)p.s[k]=RUN[k];p.cam.x=CAM.x;p.cam.z=CAM.z;p.cam.init=CAM.init;p.cam.punch=CAM.punch||0;p.prompt=PROMPT}
function loadP(p){C=p.c;for(const k of PSWAP)RUN[k]=p.s[k];CAM.x=p.cam.x;CAM.z=p.cam.z;CAM.init=p.cam.init;CAM.punch=p.cam.punch;PROMPT=p.prompt}
function useP(p){if(!p||CUR===p||!RUN)return;if(CUR)saveP(CUR);loadP(p);CUR=p}
const liveP=()=>PARTY.filter(p=>!p.out);
const spOf=p=>p.c.space||'city';
function nearestP(x,y){let b=null,bd=1e9;for(const p of PARTY){if(p.out||spOf(p)!==SPC)continue;const d=Math.hypot(p.c.x-x,p.c.y-y)+(p.c.down?300:0);if(d<bd){bd=d;b=p}}return b||CUR}
function withNearest(x,y,fn){if(!coop())return fn();const was=CUR,n=nearestP(x,y);if(n!==was)useP(n);const r=fn();if(CUR!==was)useP(was);return r}
/* run fn as each cat in turn (true from any of them counts) */
function anyP(fn){if(!coop())return fn();const was=CUR;let r=false;for(const p of PARTY){if(p.out||spOf(p)!==SPC)continue;useP(p);if(fn())r=true}useP(was);return r}
const nearAnyP=(x,y,d)=>coop()?PARTY.some(p=>!p.out&&spOf(p)===SPC&&Math.abs(p.c.x-x)<d&&Math.abs(p.c.y-y)<d):Math.abs(x-C.x)<d&&Math.abs(y-C.y)<d;
const farAll=(x,y,d)=>coop()?PARTY.every(p=>p.out||spOf(p)!==SPC||Math.hypot(p.c.x-x,p.c.y-y)>d):Math.hypot(x-C.x,y-C.y)>d;
/* new traffic and people turn up around each cat in turn */
let spawnRR=0;function spawnCenter(){if(!coop())return C;const L=liveP().filter(p=>spOf(p)==='city');if(!L.length)return C;spawnRR=(spawnRR+1)%L.length;return L[spawnRR].c}
/* the ways home on the map: the yard's, plus every party cat's own porch */
function extAll(){const M=RUN.M;if(!coop()||RUN.inside)return M.ext;const out=M.ext.slice();for(const p of PARTY)if(p.house!=='HOME')out.push(p.c.exts[0]);return out}

/* ---------------- the houses you can live at ---------------- */
function houseList(){const H=nbHomes(CITY),L=[{id:'HOME',n:"WILL & ERIN'S",who:'WILL AND ERIN',c:'#30a898'},{id:'MARCUS',n:"MARCUS'S",who:'MARCUS',c:'#e88020'}];
 for(const id in NBS)if(H[id]&&!NBS[id].nohouse)L.push({id,n:NBS[id].n.replace(/^THE /,'')+"'S",who:NBS[id].n,c:NBS[id].c});return L}
function houseDoor(id){const M=CITY;if(id==='HOME')return[M.home.x,M.home.y];
 if(id==='MARCUS'){const h=M.marH;return nbWalkable(M,h.x+h.w/2,h.y+h.h+12)}const o=nbHomes(M)[id];return o?o.door:[M.home.x,M.home.y]}

/* ---------------- one controller, read on its own ---------------- */
function readDev(d){const o={mx:d.mx,my:d.my};const l=Math.hypot(o.mx,o.my);if(l>1){o.mx/=l;o.my/=l}for(const b of BTN){o[b]=!!d.cur[b];o['p'+b]=!!d.pr[b]}return o}

/* ---------------- starting a party trip ---------------- */
const SEATC=['#ffd94d','#58c8f8','#f878a8','#8ae060'];
function partyStart(seats){raidStart();RUN.party=true;PARTY=[];CUR=null;const M=RUN.M;
 seats.forEach((s,i)=>{const c=i===0?C0:Object.assign({},C0);C=c;const d=houseDoor(s.house);catReset(d[0],d[1]+(s.house==='HOME'?2:0));
  c.seat=i;c.col=SEATC[s.seat];c.look=s.look;c.house=s.house;c.space='city';c.taken=[];c.eject=null;c.homeX=d[0];c.homeY=d[1];
  c.exts=s.house==='HOME'?M.ext:[{x:d[0],y:d[1],n:(houseList().find(h=>h.id===s.house)||{n:'HOME'}).n+' PORCH'}];
  const p={seat:s.seat,dev:s.dev,look:s.look,house:s.house,c,out:null,downT:0,rev:0,val:0,n:0,
   s:{pack:i===0?RUN.pack:[],search:null,ext:null,extT:0,leftHome:false,trapN:i===0?RUN.trapN:0,nine:false,fullT:0,flow:null},cam:{x:d[0],z:d[1],init:false,punch:0},prompt:null,in:readDev(s.dev)};
  PARTY.push(p)});
 C=C0;CUR=null;useP(PARTY[0]);
 /* a sharper picture to cut up (two cats: halves 180 tall; three or four: quarters 150 tall, still sharper than the N64's 120) */
 {const hh=PARTY.length>2?300:360;cv.height=hh;cv.width=Math.min(1100,Math.round(hh*RN.asp))}
 teamStart();say(PARTY.length+' CATS OUT. HOME BY DARK, EVERYBODY.',3,'#ffffff')}
function partyUpdate(dt){for(const p of PARTY)p.in=readDev(p.dev);
 let first=true;const firstIn={};
 for(const p of PARTY){if(p.out||p.c.down)continue;useP(p);spaceUse(spOf(p));IN=p.in;const sp=spOf(p);raidStep(dt,!firstIn[sp]);firstIn[sp]=1;first=false;if(state!=='raid')return}
 spaceUse('city');
 if(first){/* nobody standing: the street keeps going, the downed are out */for(const p of PARTY)if(!p.out){p.out='ko';p.lost=p.s.pack.length}}
 teamUpdate(dt);
 /* helping each other up */
 for(const p of PARTY){if(p.out||!p.c.down)continue;p.downT+=dt;const help=PARTY.some(q=>q!==p&&!q.out&&!q.c.down&&spOf(q)===spOf(p)&&Math.hypot(q.c.x-p.c.x,q.c.y-p.c.y)<22);
  if(help){p.rev+=dt;if(p.rev>=2.2){const was=CUR;useP(p);C.down=false;C.hp=Math.round(catStats().hp*.35);C.inv=2;RUN.rings.push({x:C.x,y:C.y,r:30,t:.5,c:p.c.col});useP(was);p.rev=0;p.downT=0;say(p.look.name+' IS BACK UP',2,p.c.col);snd(660,.1,990,'triangle',.04)}}
  else p.rev=Math.max(0,p.rev-dt*.5);
  if(p.downT>45){p.out='ko';p.lost=p.s.pack.length;if(CUR===p)RUN.pack=[];p.s.pack=[];say(p.look.name+' WOKE UP IN THEIR OWN YARD. THE LOOT IS GONE.',3,'#ff8a7a')}}
 /* two cats sitting still together groom each other */
 for(let i=0;i<PARTY.length;i++)for(let j=i+1;j<PARTY.length;j++){const a=PARTY[i],b=PARTY[j];if(a.out||b.out||a.c.down||b.c.down)continue;const near=Math.hypot(a.c.x-b.c.x,a.c.y-b.c.y)<16&&!a.c.mv&&!b.c.mv&&!(a.c.hurt>0)&&!(b.c.hurt>0);
  const k=a.seat+'-'+b.seat,G=RUN.groom||(RUN.groom={});G[k]=near?(G[k]||0)+dt:0;if(G[k]>1.5){const mx=catStats().hp;for(const q of[a,b]){q.c.hp=Math.min(mx,q.c.hp+4*dt);q.c.groom=.4}if(((G[k]*2)|0)!==(((G[k]-dt)*2)|0)){ftxt((a.c.x+b.c.x)/2,(a.c.y+b.c.y)/2,'GROOMING','#f8b8d0');RUN.parts.push({x:(a.c.x+b.c.x)/2,y:(a.c.y+b.c.y)/2,z:12,vx:0,vy:0,vz:20,life:.8,c:'#f878a8'})}}}
 if(PARTY.every(p=>p.out))partyEnd()}
/* a party cat went down: the street does not end for everyone */
function partyDown(by){const p=CUR;C.up=null;C.z=0;C.hp=0;
 if(by&&VNAME[by]&&by!=='bike'){p.out='vet';p.by=by;p.lost=RUN.pack.length;RUN.pack=[];C.down=true;say(p.look.name+': '+VNAME[by]+' NEVER SAW THEM. OFF TO THE VET.',3.5,'#ff6a5a');return}
 C.down=true;p.downT=0;p.rev=0;SV.stats.ko++;say(p.look.name+' IS DOWN. STAND BY THEM TO HELP THEM UP.',3,p.c.col)}
function partyCaught(){const p=CUR;p.out='caught';p.lost=RUN.pack.length;RUN.pack=[];C.down=true;C.up=null;SV.stats.caught=(SV.stats.caught||0)+1;say('ANIMAL CONTROL GOT '+p.look.name+'. THE SHELTER CALLS HOME.',3.5,'#ff8a7a')}
function partyHome(){const p=CUR;let val=0;const FD=SV.stats.found||(SV.stats.found={});
 const trL=[];val+=mouthBank();for(const it of RUN.pack){if(ITEMS[it].q){misCount('find',it);nbFound(it)}else if(ITEMS[it].tr)trL.push(it);else{FD[it]=(FD[it]||0)+1;SV.stash[it]=(SV.stash[it]||0)+1}val+=ITEMS[it].v}trBank(trL);
 p.val=val;p.n=RUN.pack.length;RUN.pack=[];p.out='home';C.cheer=1.1;addXP(val);misCount('extract');SV.stats.home++;svSave();
 say(p.look.name+' MADE IT HOME'+(p.n?' WITH '+p.n+' THING'+(p.n>1?'S':''):''),3,p.c.col);snd(523,.1,0,'triangle');setTimeout(()=>snd(784,.16,0,'triangle'),110)}
function partyEnd(){if(state==='pend')return;spaceUse('city');RUN.pres=PARTY.map(p=>({name:p.look.name,col:p.c.col,out:p.out,by:p.by,val:p.val,n:p.n,lost:p.lost||0}));RUN.xpParty=RUN.xp;RUN.teamScore=teamEnd();svSave();state='pend';RUN.endT=0;snd(392,.2,0,'triangle',.05)}
function partyQuit(){for(const p of PARTY)if(!p.out){p.out='quit';p.lost=(p===CUR?RUN.pack:p.s.pack).length}partyEnd()}
function partyLeave(){C=C0;for(const k of['look','exts','homeX','homeY','house','seat','col'])delete C0[k];CUR=null;PARTY=[];layout();for(const s of LOBBY)s.ready=false;state='lobby';holdRepeat()}

/* ---------------- the picture: one view each ---------------- */
/* views in screen fractions [x, y from the top, w, h]. Two players: side by side on a wide screen, stacked on a tall one */
function views(n){const wide=cv.width>=cv.height*1.15;if(n===2)return wide?[[0,0,.5,1],[.5,0,.5,1]]:[[0,0,1,.5],[0,.5,1,.5]];return[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]]}
function partyScene(dt){const V=views(PARTY.length),W=cv.width,H=cv.height,keep=CUR,ad=ADT,fa=RN.asp;
 PARTY.forEach((p,i)=>{const v=V[i];useP(p);RN.view=[Math.round(v[0]*W),Math.round((1-v[1]-v[3])*H),Math.round(v[2]*W),Math.round(v[3]*H)];p.vr=RN.view.slice();RN.asp=RN.view[2]/RN.view[3];
  spaceUse(spOf(p));if(i>0)ADT=0;sceneRaid(dt);ADT=ad;p.vp=new Float32Array(RN.vp)});
 /* three players: the fourth square is the whole street */
 if(PARTY.length===3){RN.view=[Math.round(.5*W),0,Math.round(.5*W),Math.round(.5*H)];RN.asp=RN.view[2]/RN.view[3];frameBegin();frameEnd()}
 RN.view=null;RN.asp=fa;useP(keep);if(keep)spaceUse(spOf(keep))}
function drawCats(){if(!coop())return drawCat(true);const keep=C;for(const p of PARTY){if(p.out||spOf(p)!==SPC)continue;C=p.c;drawCat(true)}C=keep}
/* the HUD, one per view, scaled to fit */
function partyHud(){const V=views(PARTY.length),FW=VW,FH=VH,keep=CUR,vp=RN.vp;
 PARTY.forEach((p,i)=>{const v=V[i],px=v[0]*FW,py=v[1]*FH,pw=v[2]*FW,ph=v[3]*FH,k=Math.min(1,ph/250,pw/330);useP(p);spaceUse(spOf(p));if(p.vp)RN.vp=p.vp;
  hx.save();hx.setTransform(hudS*k,0,0,hudS*k,px*hudS,py*hudS);VW=pw/k;VH=ph/k;hx.beginPath();hx.rect(0,0,VW,VH);hx.clip();
  HUDDEV=p.dev;if(!p.out){hudRaid();teamHud();if(!p.c.down){const ki=IN;IN=p.in;for(const f of HUDX)f();IN=ki}}HUDDEV=null;partyTags(p);
  /* who this is */
  r(p.c.col,0,VH-14,tw(p.look.name,1)+12,14);text(p.look.name,6,VH-12,1,'#120a18',null);
  if(p.out){r('rgba(8,12,20,.7)',0,0,VW,VH);const T={home:['HOME SAFE','#a8f080'],ko:['OUT COLD','#ff8a7a'],vet:['AT THE VET','#ff6a5a'],caught:['AT THE SHELTER','#ff8a7a'],quit:['WENT HOME','#c8c8d0']}[p.out];
   ctext(T[0],VH/2-20,3,T[1],'#120a18');ctext(p.out==='home'?(p.n?p.n+' THINGS BANKED':'CAME HOME EMPTY'):'WAITING FOR THE OTHERS',VH/2+6,1,'#e0e0e8','#120a18')}
  else if(p.c.down){r('rgba(40,8,8,.45)',0,0,VW,VH);ctext('DOWN!',VH/2-24,3,'#ff6a5a','#120a18');ctext('A FRIEND CAN HELP YOU UP',VH/2+2,1,'#ffffff','#120a18');bar(VW/2-60,VH/2+16,120,7,p.rev/2.2,p.c.col);bar(VW/2-60,VH/2+28,120,4,1-p.downT/45,'#ff8a7a')}
  hx.restore()});
 VW=FW;VH=FH;RN.vp=vp;useP(keep);if(keep)spaceUse(spOf(keep));
 /* the lines between */
 hx.fillStyle='#0c0814';if(PARTY.length===2){if(V[1][0]>0)hx.fillRect(VW/2-1.5,0,3,VH);else hx.fillRect(0,VH/2-1.5,VW,3)}else{hx.fillRect(VW/2-1.5,0,3,VH);hx.fillRect(0,VH/2-1.5,VW,3)}
 if(PARTY.length===3){if(!MINI)miniBuild();const k=Math.min((VW/2-20)/CITY.w,(VH/2-30)/CITY.h),mw=CITY.w*k,mx=VW*.75-mw/2,my=VH*.75-CITY.h*k/2+6;miniDraw(mx,my,k,true);
  for(const p of PARTY){if(p.out)continue;r('#120a18',mx+p.c.x*k-3,my+p.c.y*k-3,6,6);r(p.c.col,mx+p.c.x*k-2,my+p.c.y*k-2,4,4)}ctext('THE STREET',VH*.75-CITY.h*k/2-8,1,'#ffffff','#120a18',VW*.75)}}
/* the others, as seen from your view: a name over each, and a pointer when they are off screen */
function partyTags(me){let ty=VH-30;for(const p of PARTY){if(p===me||p.out)continue;if(spOf(p)!==spOf(me)){const n=spOf(p)==='city'?'OUTSIDE':(ROOMS[spOf(p)]||{}).n||'INSIDE';rtext(p.look.name+': '+n,VW-6,ty,1,p.c.col,'#120a18');ty-=10;continue}const c=p.c,q=project(c.x,22,c.y);if(q&&q.x>10&&q.x<VW-10&&q.y>10&&q.y<VH-10){ctext(p.look.name+(c.down?' - HELP!':''),q.y-6,1,c.col,'#120a18',q.x)}
  else{const a=Math.atan2(c.y-me.c.y,c.x-me.c.x),ax=VW/2+Math.cos(a)*VW*.4,ay=VH/2+Math.sin(a)*VH*.36;hx.save();hx.translate(ax,ay);hx.rotate(a);hx.fillStyle=c.col;hx.strokeStyle='#120a18';hx.lineWidth=2;hx.beginPath();hx.moveTo(8,0);hx.lineTo(-5,-5);hx.lineTo(-5,5);hx.closePath();hx.stroke();hx.fill();hx.restore();
   ctext(p.look.name,ay+8,1,c.col,'#120a18',clamp(ax,30,VW-30))}}}
/* the end of a party trip */
function hudPartyEnd(){const R0=RUN.pres||[];r('rgba(14,18,26,.86)',0,0,VW,VH);ctext(R0.some(p=>p.out==='home')?'THE STREET IS QUIET':'A ROUGH DAY OUT',22,3,'#ffd94d','#120a18');
 let y=64;const W0=Math.min(VW-30,360),x=(VW-W0)/2;
 for(const p of R0){panel(x,y,W0,30,'#16202c',p.col);text(p.name,x+10,y+5,2,p.col,null);
  const T={home:'HOME · '+(p.n||0)+' THINGS · +'+(p.val||0)+' XP',ko:'OUT COLD · LOST '+p.lost,vet:'HIT BY '+(VNAME[p.by]||'A CAR')+' · THE VET',caught:'ANIMAL CONTROL · THE SHELTER',quit:'WENT HOME EARLY'}[p.out]||'';
  rtext(T,x+W0-10,y+11,1,p.out==='home'?'#a8f080':'#ff8a7a',null);y+=36}
 if(RUN.team)ctext('TEAM JOB: '+RUN.team.J.n+(RUN.team.done?' · DONE':' · NOT THIS TIME')+'   ·   TEAM SCORE +'+(RUN.teamScore||0)+'  (ALL TIME '+((SV.team||{}).score||0)+')',y-2,1,RUN.team.done?'#a8f080':'#ffd94d','#120a18'),y+=12;
 ctext('LEVEL '+SV.lvl+' · THE STREET STASH: '+Object.values(SV.stash).reduce((a,b)=>a+b,0)+' THINGS',y+10,1,'#c8d0e0','#120a18');
 if((RUN.endT||0)>.8){hx.globalAlpha=Math.min(1,(RUN.endT-.8)*3)*(.6+.4*Math.sin(time*4));ctext(touchSeen?'TAP':bn('a')+'  PLAY AGAIN',VH-36,2,'#ffffff');hx.globalAlpha=1}}
function partyEndUpdate(dt){RUN.endT=(RUN.endT||0)+dt;if(RUN.endT>.8&&(pressed('a')||pressed('start')))partyLeave()}
