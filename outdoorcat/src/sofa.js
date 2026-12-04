/* =====================================================================
   OUTDOOR CAT — DROP IN, DROP OUT (two on the couch, the whole game)
   Playing together is not a separate mode any more. A friend picks up a
   second controller and presses START (on the keyboard: the second
   player's , key; Enter on the keyboard when player one is on a pad) and
   their cat jumps in, right now, wherever you are:
     AT HOME  the screen splits. Each cat walks the yard on its own, with
          its own prompts: the folks, the presents, the scratching post,
          the stash, the Den, the shed, Sprout, the garden, the market,
          the gate. Where one goes in (the house, the Den, the shed) the
          other comes along, and the screen stays split in there too.
          A menu (the stash, the skills, talking) belongs to whoever
          opened it; the picture follows that cat.
     ON A TRIP  a friend can jump in mid-trip, next to you, and the trip
          becomes a trip for two (the team job and all). From the gate,
          with a friend in, everyone heads out together.
     DROPPING OUT  hold START for a second (or LEAVE THE COUCH in the
          pause menu a friend opens). On a trip, their cat heads home with
          what it carries, banked; you carry on, back to one screen.
     COMING HOME  a trip together ends at home, together, not at the
          lobby: two cats in the yard, ready to go again.
     YOUR CAT  a friend who opens the pause menu at home can change their
          own cat (name, coat, collar), remembered for next time.
   Player one is the save's own cat; friends live at Will & Erin's too.
   ===================================================================== */
'use strict';
const SOFA=[];   /* the friends: {seat,dev,look,c (their cat at home),prompt,hold} */
const P1V=mkDev('p1','P1');let P1DEV=DEV.kb1,LEADQ=null,SOFAIN=null,SOFAHOOK=0;
const SOROOM={home:1,house:1,denin:1,shedin:1};
const soMap=st=>({home:HOME,house:HOUSEM,denin:DENM,shedin:SHEDM})[st];
const soStep=st=>({home:homeUpdate,house:houseUpdate,denin:denInUpdate,shedin:shedInUpdate})[st];
const soScene=st=>({home:sceneHome,house:sceneHouse,denin:sceneDenIn,shedin:sceneShedIn})[st];
/* screens that are part of being at home (the menus and moments the yard opens) */
const SOHOME=s=>!RUN&&!/^(splash|title|menu|settings|keys|credits|lobby|intro|cat|pend|dream)$/.test(s);
const soCats=()=>[C0].concat(SOFA.map(q=>q.c));
const soFull=()=>1+SOFA.length>=4;
const soQ=dev=>SOFA.find(q=>q.dev===dev);
const p1Look=()=>{const c=SV.cat||{name:'KITTY',coat:0,collar:0};return{name:c.name,coat:c.coat,collar:c.collar,girl:c.girl}};
const BLANK={};for(const b of BTN)BLANK[b]=false;
/* a sharper picture to cut up, as on a trip together */
function soSharp(n){const hh=n>2?300:360;cv.height=hh;cv.width=Math.min(1100,Math.round(hh*RN.asp))}

/* ---------------- player one's own input: every controller that is not a friend's ---------------- */
(()=>{const ri=readIn;readIn=function(){if(SOFAIN)return readDev(SOFAIN.dev);if(!SOFA.length)return ri();const keep=[];
 for(const q of SOFA){const d=q.dev;keep.push([d,d.mx,d.my,d.cur,d.pr]);d.mx=0;d.my=0;d.cur=BLANK;d.pr=BLANK}
 try{return ri()}finally{for(const k of keep){k[0].mx=k[1];k[0].my=k[2];k[0].cur=k[3];k[0].pr=k[4]}}}})();
function p1Merge(){let mx=0,my=0;const cur={},pr={};for(const b of BTN){cur[b]=false;pr[b]=false}
 for(const id in DEV){const d=DEV[id];if(soQ(d)||!d.live&&id.startsWith('gp'))continue;if(Math.hypot(d.mx,d.my)>Math.hypot(mx,my)){mx=d.mx;my=d.my}for(const b of BTN){if(d.cur[b])cur[b]=true;if(d.pr[b])pr[b]=true}}
 let rp='';for(const id in DEV){const d=DEV[id];if(!soQ(d)&&d.rp){rp=d.rp;break}}P1V.rp=rp;P1V.mx=mx;P1V.my=my;P1V.cur=cur;P1V.pr=pr;P1V.id=P1DEV.id;P1V.label=P1DEV.label}

/* ---------------- who is player one, and who just pressed START to jump in ---------------- */
/* player one's controller stays theirs while they use it; another one takes over only after theirs has sat idle a few seconds.
   A free pad pressing A while player one plays gets told how to jump in. */
const SOUSE={};let soHintT=0;
function soTrack(){const used=d=>BTN.some(b=>b!=='start'&&d.pr[b])||Math.hypot(d.mx,d.my)>.5;
 if(used(P1DEV))SOUSE[P1DEV.id]=time;const p1idle=time-(SOUSE[P1DEV.id]??-99)>3;
 for(const id in DEV){const d=DEV[id];if(d===P1DEV||soQ(d)||id==='kb2'||!d.live||!used(d))continue;SOUSE[id]=time;
  if(p1idle)P1DEV=d;
  else if(d.pr.a&&id!=='touch'&&!soFull()&&time>soHintT&&(SOROOM[state]||state==='raid')){soHintT=time+4;say((d.label||'A PAD')+': PRESS START TO JUMP IN',2.5,'#58c8f8')}}
 if(!P1DEV.live)P1DEV=DEV.kb1}
function soJoinDev(){for(const id in DEV){const d=DEV[id];if(!d.live||id==='touch'||soQ(d))continue;if(coop()&&PARTY.some(p=>p.dev===d))continue;
  if(id==='kb2'?d.pr.a:(d.pr.start&&d!==P1DEV&&!(id==='kb1'&&!P1DEV.id.startsWith('gp'))))return d}return null}
function soSeat(){let s=1;const used=new Set([0].concat(SOFA.map(q=>q.seat)));while(used.has(s))s++;return s}
function soLook(seat){const mem=(SV.party||[])[seat];if(mem&&mem.look)return Object.assign({},mem.look);
 const mine=SV.cat?SV.cat.name:'';let name=CATNAMES[(seat*5+3)%CATNAMES.length];if(name===mine)name=CATNAMES[(seat*5+4)%CATNAMES.length];
 return{name,coat:(seat*3+1)%COATS.length,collar:seat%6,girl:seat%2===1}}
function soRemember(q){SV.party=SV.party||[];SV.party[q.seat]={look:Object.assign({},q.look),house:'HOME'};svSave()}
/* somewhere free beside a cat */
function soBeside(M,x,y){for(const o of[[14,4],[-14,4],[0,14],[0,-14],[16,-10],[-16,-10],[20,16],[-20,16],[26,0],[-26,0]]){const px=x+o[0],py=y+o[1];if(!mapBlocked(M,px,py,5))return[px,py]}return[x,y]}
function soCat(seat,look,x,y){const c=Object.assign({},C0),keep=C;C=c;try{catReset(x,y)}finally{C=keep}
 for(const k of['exts','homeX','homeY','space','taken','eject'])delete c[k];c.seat=seat;c.col=SEATC[seat];c.look=look;c.house='HOME';c.vx=c.vy=0;c.mv=false;c._cam={x,z:y,init:false,punch:0};return c}
function soJoin(dev){if(soFull())return;const seat=soSeat(),look=soLook(seat);if(dev.id==='kb2')kb2On=true;
 const q={seat,dev,look,c:null,prompt:null,hold:-1};SOFA.push(q);SOFA.sort((a,b)=>a.seat-b.seat);soRemember(q);
 if(RUN&&state==='raid'){tripJoin(q)}
 else{const M=soMap(state)||HOME,p=soBeside(M,C0.x,C0.y);q.c=soCat(seat,look,p[0],p[1]);soSharp(1+SOFA.length)}
 SOCUD.block=time+6;say(look.name+' JUMPS IN! (HOLD START TO DROP OUT)',3.5,SEATC[seat]);meow();snd(660,.08,990,'triangle',.04);setTimeout(()=>snd(880,.1,1320,'triangle',.04),110)}
function soLeave(q){const i=SOFA.indexOf(q);if(i<0)return;soRemember(q);
 if(RUN&&coop())tripLeave(q.dev);
 SOFA.splice(i,1);if(q.dev.id==='kb2')kb2On=false;if(LEADQ===q)LEADQ=null;
 if(!RUN||!coop()){if(SOFA.length)soSharp(1+SOFA.length);else layout()}
 say(q.look.name+' HEADS HOME. PRESS START ON THAT CONTROLLER TO JUMP BACK IN',3.5,SEATC[q.seat]);snd(440,.08,300,'triangle',.04)}
function soClear(){for(const q of SOFA)if(q.dev.id==='kb2')kb2On=false;SOFA.length=0;LEADQ=null}

/* ---------------- a trip: jumping in next to a friend, dropping out home ---------------- */
function tripJoin(q){if(!coop()){/* one cat out: the trip becomes a trip for two, player one first */
  const s={};for(const k of PSWAP)s[k]=RUN[k];C0.seat=0;C0.col=SEATC[0];C0.look=p1Look();C0.house='HOME';C0.homeX=CITY.home.x;C0.homeY=CITY.home.y;C0.exts=CITY.ext;C0.taken=C0.taken||[];C0.space=C0.space||SPC||'city';
  PARTY=[{seat:0,dev:P1V,look:C0.look,house:'HOME',c:C0,out:null,downT:0,rev:0,val:0,n:0,s,cam:{x:CAM.x,z:CAM.z,init:CAM.init,punch:CAM.punch||0},prompt:PROMPT,in:readDev(P1V)}];CUR=null;C=C0;useP(PARTY[0]);RUN.party=true}
 const host=PARTY.find(p=>!p.out&&!p.c.down)||PARTY[0],sp=spOf(host),M=sp===SPC?RUN.M:(SP[sp]&&SP[sp].M)||RUN.M,pt=soBeside(M,host.c.x,host.c.y);
 const keep=C,c=Object.assign({},host.c);C=c;try{catReset(pt[0],pt[1])}finally{C=keep}
 Object.assign(c,{seat:q.seat,col:SEATC[q.seat],look:q.look,house:'HOME',space:sp,taken:[],eject:null,homeX:CITY.home.x,homeY:CITY.home.y,exts:CITY.ext,inv:2,vx:0,vy:0});
 const p={seat:q.seat,dev:q.dev,look:q.look,house:'HOME',c,out:null,downT:0,rev:0,val:0,n:0,s:{pack:[],search:null,ext:null,extT:0,leftHome:false,trapN:0,nine:false,fullT:0,flow:null},cam:{x:c.x,z:c.y,init:false,punch:0},prompt:null,in:readDev(q.dev)};
 PARTY.push(p);PARTY.sort((a,b)=>a.seat-b.seat);soSharp(PARTY.length);if(!RUN.team)teamStart();
 RUN.rings.push({x:c.x,y:c.y,r:34,t:.6,c:c.col})}
function tripLeave(dev){const p=PARTY.find(q=>q.dev===dev);if(!p)return;const was=CUR;
 if(!p.out){useP(p);spaceUse(spOf(p));if(C.down){p.out='ko';p.lost=RUN.pack.length;RUN.pack=[]}else partyHome();spaceUse('city')}
 const other=PARTY.find(q=>q!==p);useP(was===p?other:was);
 if(PARTY.every(q=>q.out)){partyEnd();return}   /* nobody left out there: the trip is over (and they are on the list) */
 PARTY.splice(PARTY.indexOf(p),1);if(PARTY.length===1)tripSolo()}
/* back to one cat out: the solo trip carries on where it is */
function tripSolo(){const p=PARTY[0];useP(p);spaceUse(spOf(p));CUR=null;C=C0;PARTY=[];RUN.party=false;
 for(const k of['look','exts','homeX','homeY','house','seat','col'])delete C0[k];
 if(C0.down){C0.down=false;C0.hp=Math.max(1,Math.round(catStats().hp*.35));C0.inv=2}layout();CAM.init=false}

/* ---------------- a menu in your own half: the other player plays on ---------------- */
/* The menus the yard and the rooms open (talking, the skills, the stash, the toy box, the market, the Den's workshop,
   tinkering, the gate, the scrapbook, putting things down) open in the half of the cat that opened them, driven by
   that player's controller only. Everyone else keeps walking about their own half. Pause and naming a cat stay whole-screen. */
const SOHALF={talk:1,tree:1,stash:1,decor:1,place:1,market:1,den:1,tinker:1,deploy:1,dendeco:1,denplace:1,album:1};
const soHalf=st=>SOFA.length>0&&!RUN&&!!SOHALF[st]&&!!soRoom&&!(typeof CINE!=='undefined'&&CINE);
const soLeadCat=()=>LEADQ&&LEADQ.c?LEADQ.c:C0;
let soOwnMenu=false;
/* everybody but the one in the menu: a step in the room, walking only (no buttons: one menu at a time) */
function soStepOthers(dt){const lc=soLeadCat(),ms=state;
 for(const c of soCats()){if(!c||c===lc)continue;const q=SOFA.find(q=>q.c===c),dev=q?q.dev:P1V;
  const kc=C,ki=IN,kp=PROMPT,cam={x:CAM.x,z:CAM.z,init:CAM.init,punch:CAM.punch},lou=Object.assign({},LOU),ky=Object.assign({},KY),kin=Object.assign({},KIN),cine=typeof CINE!=='undefined'?CINE:null;
  const I=readDev(dev);for(const b of BTN)I['p'+b]=false;C=c;IN=I;PROMPT=q?q.prompt:c._prompt;state=soRoom;
  try{soStep(soRoom)(dt)}finally{if(q)q.prompt=PROMPT;else c._prompt=PROMPT;C=kc;IN=ki;PROMPT=kp;state=ms;Object.assign(CAM,cam);Object.assign(LOU,lou);Object.assign(KY,ky);Object.assign(KIN,kin);if(typeof CINE!=='undefined'&&!cine&&CINE)CINE=null}}}

/* ---------------- the frame: join, drop out, and a step for every cat at home ---------------- */
function soHold(dt){for(const q of SOFA.slice()){if(q.dev.cur.start){if(q.hold>=0)q.hold+=dt}else q.hold=0;
  if(q.hold>=1){q.hold=-1;if(state==='pause')state=pauseFrom;soLeave(q)}}}
function soGather(mover,st){const M=soMap(st);if(!M)return;SOCUD.block=time+5;for(const c of soCats()){if(c===mover)continue;const p=soBeside(M,mover.x,mover.y);c.x=p[0];c.y=p[1];c.vx=c.vy=0;c.ay=mover.ay;c.ax=mover.ax;if(c._cam)c._cam.init=false}if(mover._cam)mover._cam.init=false}
function soStepQ(q,dt,st){const kc=C,ki=IN,kp=PROMPT,cam={x:CAM.x,z:CAM.z,init:CAM.init,punch:CAM.punch},lou=Object.assign({},LOU),ky=Object.assign({},KY),kin=Object.assign({},KIN);
 C=q.c;IN=readDev(q.dev);PROMPT=q.prompt;try{soStep(st)(dt)}finally{q.prompt=PROMPT;C=kc;IN=ki;PROMPT=kp;Object.assign(CAM,cam);
  /* the yard's own life (Louie, Sprout) steps once a frame, not once a cat */
  Object.assign(LOU,lou);Object.assign(KY,ky);Object.assign(KIN,kin)}}
(()=>{const gu=gameUpdate;gameUpdate=function(dt){
 if(/^(title|menu)$/.test(state)&&SOFA.length){soClear();layout()}
 /* who is playing as player one: the controller that started the game or last moved the cat */
 if(/^(title|menu|cat)$/.test(state)){const d=pressedBy('a')||pressedBy('start');if(d&&d.id!=='kb2')P1DEV=d}else soTrack();
 p1Merge();
 const playing=(SOROOM[state]&&!RUN)||(state==='raid'&&RUN&&!(typeof CINE!=='undefined'&&CINE));
 if(playing&&!(typeof SHREAD!=='undefined'&&SHREAD)&&!soFull()){const d=soJoinDev();if(d){d.pr.start=false;d.pr.a=false;soJoin(d)}}
 if(SOFA.length)soHold(dt);
 /* a trip that began with one cat while a friend is on the couch: the friend comes too */
 if(state==='raid'&&RUN&&!coop()&&SOFA.length)for(const q of SOFA)if(!PARTY.some(p=>p.dev===q.dev)){q.c=null;tripJoin(q)}
 /* a friend's start opened the pause menu on a trip: it is theirs */
 const st=state;let opener=null;if(state==='raid'&&coop())for(const q of SOFA)if(q.dev.pr.start)opener=q;
 const lead=SOFA.length&&SOHOME(st)&&!SOROOM[st]&&LEADQ&&LEADQ.c?LEADQ:null;
 if(lead){C=lead.c;SOFAIN=lead}
 const half=soHalf(st);if(half){menuDev=LEADQ&&LEADQ.c?LEADQ.dev:P1V;soOwnMenu=true}else if(soOwnMenu){menuDev=null;soOwnMenu=false}
 try{gu(dt)}finally{if(lead){C=C0;SOFAIN=null}}
 if(half&&state===st)soStepOthers(dt);
 if(soOwnMenu&&!soHalf(state)){menuDev=null;soOwnMenu=false}
 if(st==='raid'&&state==='pause')LEADQ=opener;
 if(!SOFA.length||RUN){soRoom=null;return}
 let mover=lead?lead.c:C0;
 if(SOROOM[st]&&state===st&&!(typeof CINE!=='undefined'&&CINE)&&!(typeof SHREAD!=='undefined'&&SHREAD)){LEADQ=null;
  for(const q of SOFA){if(!q.c)continue;soStepQ(q,dt,st);if(state!==st){LEADQ=q;mover=q.c;break}}}
 /* somebody went through a door: everybody comes along */
 if(SOROOM[state]){if(soRoom&&state!==soRoom)soGather(mover,state);soRoom=state;C0._prompt=PROMPT}}})();
let soRoom=null;
/* home again (from the gate, a trip, the title): the friends come in beside you */
(()=>{const he=homeEnter;homeEnter=function(){const r=he.apply(this,arguments);SOCUD.block=time+5;for(const q of SOFA){const p=soBeside(HOME,C0.x,C0.y);if(!q.c)q.c=soCat(q.seat,q.look,p[0],p[1]);else{q.c.x=p[0];q.c.y=p[1];q.c._cam.init=false}}if(SOFA.length)soSharp(1+SOFA.length);return r}})();

/* ---------------- out the gate together ---------------- */
(()=>{const du=deployUpdate;deployUpdate=function(){if(SOFA.length&&pressed('a')&&!pressed('sp')){
  const seats=[{seat:0,dev:P1V,look:p1Look(),house:'HOME'}].concat(SOFA.map(q=>({seat:q.seat,dev:q.dev,look:Object.assign({},q.look),house:'HOME'})));
  LEADQ=null;partyStart(seats);return}return du.apply(this,arguments)}})();
(()=>{const hd=hudDeploy;hudDeploy=function(){hd.apply(this,arguments);if(SOFA.length)ctext('EVERYBODY GOES: '+[p1Look().name].concat(SOFA.map(q=>q.look.name)).join(', '),VH-34,1,'#a8f080','#120a18')}})();
/* a trip from the PLAY TOGETHER lobby: the friends are on the couch from now on */
(()=>{const ps=partyStart;partyStart=function(seats){const r=ps.apply(this,arguments);
 for(const p of PARTY){if(p.c===C0){if(p.dev!==P1V)P1DEV=p.dev;continue}if(!soQ(p.dev))SOFA.push({seat:p.seat,dev:p.dev,look:p.look,c:null,prompt:null,hold:-1})}SOFA.sort((a,b)=>a.seat-b.seat);
 /* Sprout stays with player one's cat */
 if(RUN&&RUN.kit){RUN.kit.x=C0.x+8;RUN.kit.y=C0.y+10}return r}})();
/* the end of a trip together: home, together, ready to go again */
(()=>{const pl=partyLeave;partyLeave=function(){const p0=PARTY.find(p=>p.c===C0);if(!SV.cat&&p0)SV.cat={name:p0.look.name,coat:p0.look.coat,collar:p0.look.collar,girl:p0.look.girl};
 for(const q of SOFA){q.c=null;const p=PARTY.find(p=>p.dev===q.dev);if(p)q.look=p.look}
 const r=pl.apply(this,arguments);if(!SV.cat)return r;LEADQ=null;homeEnter(true);musStart();return r}})();
/* a friend's own cat: YOUR CAT from the pause menu they opened */
let CATFOR=null;
(()=>{const co=catOpen;catOpen=function(first){const q=!first&&LEADQ&&LEADQ.c?LEADQ:null;const r=co.apply(this,arguments);CATFOR=q;if(q)CT=Object.assign({name:'',coat:0,collar:0,girl:false},q.look);return r}})();
(()=>{const cd=catDone;catDone=function(){const q=CATFOR;CATFOR=null;if(!q)return cd.apply(this,arguments);
 CT.name=(CT.name||'').trim().toUpperCase().slice(0,12)||q.look.name;Object.assign(q.look,{name:CT.name,coat:CT.coat,collar:CT.collar,girl:CT.girl});if(q.c)q.c.look=q.look;soRemember(q);CT=null;nameBox(false);meow();state='home'}})();
(()=>{const cu=catUpdate;catUpdate=function(dt){const r=cu.apply(this,arguments);if(state!=='cat')CATFOR=state==='cat'?CATFOR:null;return r}})();
/* the pause menu a friend opens: LEAVE THE COUCH, not QUIT */
(()=>{const pi=pauseItems;pauseItems=function(){const L=pi();if(LEADQ&&SOFA.includes(LEADQ)){const i=L.indexOf('quit');if(i>=0)L[i]='leave';else L.push('leave')}return L}})();
(()=>{const pu=pauseUpdate;pauseUpdate=function(){const L=pauseItems();if(pressed('a')&&L[uiSel]==='leave'){const q=LEADQ;state=pauseFrom;soLeave(q);return}if(pressed('b')||pressed('start')){const r=pu.apply(this,arguments);if(state!=='pause'&&pauseFrom!=='raid')LEADQ=null;return r}return pu.apply(this,arguments)}})();
(()=>{const hp=hudPause;hudPause=function(){const L=pauseItems(),i=L.indexOf('leave');const pi=pauseItems;if(i>=0)pauseItems=function(){const M=pi();M[M.indexOf('leave')]='quit';return M};
 try{hp.apply(this,arguments)}finally{pauseItems=pi}
 if(i>=0){const rc=pauseFrom==='raid',mw=CITY.w*178/CITY.h,bx=rc?PX+18+mw:PX+50,bw=rc?300-28-mw:200,yy=VH-12-L.length*21+i*21,on=i===uiSel;
  r(on?'#ffd94d':'#0c0814',bx-1,yy-4,bw+2,20);r(on?'#2a3242':'#1a2230',bx,yy-3,bw,18);if(on)text('>',bx+5,yy,1,'#ffd94d',null);ctext(LEADQ.look.name+' LEAVES THE COUCH',yy,1,'#ff8a7a',null,bx+bw/2)}
 if(LEADQ&&SOFA.includes(LEADQ))ctext(LEADQ.look.name+'\'S MENU',22,1,SEATC[LEADQ.seat],'#120a18');
 for(const q of SOFA)if(q.hold>.15)soTag({look:q.look,col:SEATC[q.seat]},q);
 if(!SOFA.length)ctext('A FRIEND CAN JUMP IN ANY TIME: START ON ANOTHER PAD (KEYBOARD: THE , KEY)',VH-4-8,1,'#8d94a8','#120a18')}})();

/* ---------------- the picture at home: one view each, everyone in every view ---------------- */
function soViews(n){return views(n)}
function soScenes(dt,ds){const L=soCats(),V=soViews(L.length),W=cv.width,H=cv.height,fa=RN.asp,keep=C,cam={x:CAM.x,z:CAM.z,init:CAM.init,punch:CAM.punch};const st=state,half=soHalf(st),lc=soLeadCat();
 L.forEach((c,i)=>{const v=V[i];C=c;const k=c._cam||(c._cam={x:c.x,z:c.y,init:false,punch:0});Object.assign(CAM,k);
  RN.view=[Math.round(v[0]*W),Math.round((1-v[1]-v[3])*H),Math.round(v[2]*W),Math.round(v[3]*H)];RN.asp=RN.view[2]/RN.view[3];ADT=i?0:dt;
  try{if(half&&c===lc)ds(dt);else if(half){state=soRoom;try{soScene(soRoom)(dt)}finally{state=st}}else soScene(st)(dt)}finally{Object.assign(k,{x:CAM.x,z:CAM.z,init:CAM.init,punch:CAM.punch});c._vp=new Float32Array(RN.vp)}});
 if(L.length===3){RN.view=[Math.round(.5*W),0,Math.round(.5*W),Math.round(.5*H)];RN.asp=RN.view[2]/RN.view[3];SOFAHOOK=1;frameBegin();frameEnd();SOFAHOOK=0}
 RN.view=null;RN.asp=fa;C=keep;Object.assign(CAM,C0._cam||cam)}
(()=>{const ds=drawScene;drawScene=function(dt){
 if(SOFA.length&&(SOROOM[state]||soHalf(state))&&!RUN&&!(typeof CINE!=='undefined'&&CINE))return soScenes(dt,ds);
 /* a menu at home: the picture follows the cat that opened it */
 if(SOFA.length&&SOHOME(state)&&LEADQ&&LEADQ.c){const keep=C;C=LEADQ.c;try{return ds(dt)}finally{C=keep}}
 return ds(dt)}})();
/* everyone else in the room, in every view */
(()=>{const fe=frameEnd;frameEnd=function(){if(SOFA.length&&!SOFAHOOK&&SOHOME(state)){const keep=C;SOFAHOOK=1;try{for(const c of soCats())if(c&&c!==keep){C=c;drawCat(false)}}finally{C=keep;SOFAHOOK=0}}return fe.apply(this,arguments)}})();
/* the HUD: the room's own HUD in each view, with that cat's prompt and buttons */
function soInView(v,fn){const FW=VW,FH=VH,px=v[0]*FW,py=v[1]*FH,pw=v[2]*FW,ph=v[3]*FH,k=Math.min(1,ph/250,pw/330),P=CanvasRenderingContext2D.prototype;
 hx.save();P.setTransform.call(hx,hudS*k,0,0,hudS*k,px*hudS,py*hudS);hx.beginPath();hx.rect(0,0,pw/k,ph/k);hx.clip();
 hx.setTransform=function(a,b,c,d,e,f){if(typeof a==='object')return P.setTransform.call(hx,a);return P.setTransform.call(hx,a*k,b*k,c*k,d*k,e*k+px*hudS,f*k+py*hudS)};hx.clearRect=function(){};VW=pw/k;VH=ph/k;
 try{fn()}finally{delete hx.setTransform;delete hx.clearRect;hx.restore();VW=FW;VH=FH}}
function soTag(c,q){const n=c.look?c.look.name:p1Look().name,col=c.col||SEATC[0];r(col,0,VH-14,tw(n,1)+12,14);text(n,6,VH-12,1,'#120a18',null);
 if(q&&q.hold>.15){const u=Math.min(1,q.hold);r('rgba(12,8,20,.85)',VW/2-70,VH/2-14,140,26);ctext('DROPPING OUT...',VH/2-10,1,'#ff8a7a',null,VW/2);r('#3a3040',VW/2-60,VH/2+2,120,5);r('#ff8a7a',VW/2-60,VH/2+2,120*u,5)}}
(()=>{const dh=drawHud;drawHud=function(){
 const half=soHalf(state),lc=soLeadCat(),ms=state;
 if(!(SOFA.length&&(SOROOM[state]||half)&&!RUN&&!(typeof CINE!=='undefined'&&CINE))){const r0=dh.apply(this,arguments);
  /* alone at home: how a friend gets in */
  if(!SOFA.length&&state==='home'&&!RUN&&SV.stats&&SV.stats.trips>=1){hx.setTransform(hudS,0,0,hudS,0,0);rtext('2P: START ON A 2ND PAD · KEYS 2: ,',VW-6,VH-10,1,'rgba(200,208,224,.55)',null)}
  if(SOFA.length&&state==='raid'&&RUN){hx.setTransform(hudS,0,0,hudS,0,0);for(const q of SOFA)if(q.hold>.15){const p=PARTY.findIndex(p=>p.dev===q.dev),v=p>=0?views(PARTY.length)[p]:[0,0,1,1];soInView(v,()=>soTag({look:q.look,col:SEATC[q.seat]},q))}}
  return r0}
 HIT=[];hx.setTransform(hudS,0,0,hudS,0,0);hx.clearRect(0,0,VW,VH);soP1Name=p1Look().name;const L=soCats(),V=soViews(L.length),keepC=C,keepP=PROMPT,vp=RN.vp,rd=typeof SHREAD!=='undefined'?SHREAD:null,bt=banT;
 if(rd)SHREAD=null;banT=0;   /* the messages for everyone: once, across the middle, not once a half */
 try{L.forEach((c,i)=>{const q=i?SOFA[i-1]:null;C=c;const inMenu=half&&c===lc;PROMPT=q?q.prompt:half&&!inMenu?C0._prompt:keepP;HUDDEV=q?q.dev:P1DEV;if(c._vp)RN.vp=c._vp;const sc=SV.cat;if(q&&sc)SV.cat=Object.assign({},sc,{name:q.look.name});
  if(half&&!inMenu)state=soRoom;
  try{soInView(V[i],()=>{dh.apply(this,arguments);hx.setTransform(hudS,0,0,hudS,0,0);soTag(c,q);
   if(half&&!inMenu){const who=LEADQ&&LEADQ.c?LEADQ.look.name:p1Look().name,what={talk:'IS TALKING',tree:'IS PICKING A SKILL',stash:'IS IN THE STASH',decor:'IS AT THE TOY BOX',place:'IS PUTTING SOMETHING DOWN',market:'IS AT THE MARKET',den:'IS AT THE WORKBENCH',tinker:'IS TINKERING',deploy:'IS AT THE GATE',dendeco:'IS DECORATING',denplace:'IS DECORATING',album:'IS IN THE SCRAPBOOK'}[ms]||'IS BUSY';
    ctext(who+' '+what,44,1,'#c8d0e0','#120a18')}})}finally{SV.cat=sc;state=ms}})}
 finally{C=keepC;PROMPT=keepP;HUDDEV=null;RN.vp=vp;if(rd)SHREAD=rd;banT=bt}
 if(banT>0){hx.setTransform(hudS,0,0,hudS,0,0);banner(banMsg,VH*.7,banCol)}
 hx.setTransform(hudS,0,0,hudS,0,0);hx.fillStyle='#0c0814';if(L.length===2){if(V[1][0]>0)hx.fillRect(VW/2-1.5,0,3,VH);else hx.fillRect(0,VH/2-1.5,VW,3)}else{hx.fillRect(VW/2-1.5,0,3,VH);hx.fillRect(0,VH/2-1.5,VW,3)}
 if(L.length===3)ctext('THE COUCH HAS ROOM FOR ONE MORE',VH*.75,1,'#8d94a8','#120a18',VW*.75);
 if(rd)hudRead()}})();

/* ---------------- Sprout comes along on a trip together, with player one ---------------- */
(()=>{const kr=kitRaid;kitRaid=function(dt){if(!coop())return kr.apply(this,arguments);const K=RUN.kit;if(!K)return;const p=PARTY.find(p=>p.c===C0);if(!p||p.out){K.home=1;return}
 const was=CUR,keep=PARTY;useP(p);spaceUse(spOf(p));PARTY=[p];try{kr.apply(this,arguments)}finally{PARTY=keep;spaceUse('city');useP(was)}}})();
(()=>{const dc=drawCats;drawCats=function(){const r=dc.apply(this,arguments);const K=RUN&&RUN.kit;if(coop()&&K&&!K.away&&!K.home&&SPC==='city'&&!RUN.inside){kDraw(K,{crouch:K.hide>0});if(K.mark&&C===C0&&seen(K.mark.x,K.mark.y))sprite(K.mark.x,16+Math.sin(time*5)*2,K.mark.y,5,hex('#c8d8e8'),.85,true)}return r}})();
/* the extra thing he carries is player one's */
(()=>{const cs=catStats;catStats=function(){const s=cs.apply(this,arguments);if(RUN&&RUN.kit&&state==='raid'&&coop()&&C!==C0)s.pack-=1;return s}})();
/* ---------------- A at home is handled after the step: every door and corner sees where the cat really is ---------------- */
for(const fn of['homeUpdate','houseUpdate','denInUpdate','shedInUpdate']){const o=eval(fn);
 const w=function(dt){if(!IN||!IN.pa)return o.apply(this,arguments);const st=state,keep=IN,first=Object.assign({},keep,{pa:false});IN=first;
  try{o.call(this,dt)}finally{IN=keep}if(state!==st)return;
  const press=Object.assign({},keep);for(const b of BTN)press['p'+b]=false;press.pa=true;IN=press;try{return o.call(this,0)}finally{IN=keep}};
 eval(fn+'=w')}
/* ---------------- who's who at home, and curling up together ---------------- */
/* a ring in each player's colour under every cat, and the other cats' names over them in your half */
(()=>{const fe=frameEnd;frameEnd=function(){if(SOFA.length&&!SOFAHOOK&&SOHOME(state))for(const c of soCats())if(c){ringAt(c.x,c.y,7,c.col||SEATC[0],.55,true);
  if(SOCUD.t>2.5&&SOCUD.on)for(let i=0;i<4;i++){const u=(time*.5+i/4)%1;sprite(SOCUD.x+Math.sin(time*2+i*2)*6,12+u*26,SOCUD.y,5.5,hex('#ff8cc0'),Math.min(1,(1-u)*1.6),true)}}
 return fe.apply(this,arguments)}})();
function soNames(me){for(const c of soCats()){if(!c||c===me)continue;let p=null;try{p=project(c.x,16,c.y)}catch(e){}if(!p||p.x<10||p.x>VW-10||p.y<10||p.y>VH-10)continue;
 const n=c.look?c.look.name:soP1Name||p1Look().name;ctext(n,p.y-12,1,c.col||SEATC[0],'#120a18',p.x)}}
(()=>{const st=soTag;soTag=function(c,q){if(SOFA.length&&!RUN&&(SOROOM[state]||soHalf(state)))soNames(c);return st.apply(this,arguments)}})();
/* two cats sitting still side by side: they curl up together (purring), and once a day it is worth a little XP */
const SOCUD={t:0,on:false,x:0,y:0,block:0};let soP1Name='';
(()=>{const gu=gameUpdate;gameUpdate=function(dt){const r=gu.apply(this,arguments);
 if(!SOFA.length||RUN||!SOROOM[state]){SOCUD.t=0;SOCUD.on=false;return r}
 const L=soCats().filter(Boolean);let pair=null;for(let i=0;i<L.length&&!pair;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(Math.hypot(a.x-b.x,a.y-b.y)<18&&!a.mv&&!b.mv){pair=[a,b];break}}
 if(!pair||time<SOCUD.block){SOCUD.t=0;SOCUD.on=false;return r}
 SOCUD.t+=dt;SOCUD.x=(pair[0].x+pair[1].x)/2;SOCUD.y=(pair[0].y+pair[1].y)/2;
 if(SOCUD.t>2.5&&!SOCUD.on){SOCUD.on=true;snd(180,.4,140,'sine',.03);const F=SV.fam||(SV.fam={});const nm=c=>c.look?c.look.name:p1Look().name;
  if(F.cuddle!==SV.stats.trips){F.cuddle=SV.stats.trips;const up=addXP(10);svSave();say(nm(pair[0])+' AND '+nm(pair[1])+' CURL UP TOGETHER. PURRRR. +10 XP'+(up?' · LEVEL '+SV.lvl+'!':''),3.5,'#f878a8')}
  else say(nm(pair[0])+' AND '+nm(pair[1])+' CURL UP TOGETHER. PURRRR.',2.5,'#f878a8')}
 if(SOCUD.on&&((SOCUD.t*2)|0)!==(((SOCUD.t-dt)*2)|0))snd(110+Math.random()*20,.25,90,'sine',.015);return r}})();
