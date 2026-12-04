/* =====================================================================
   THE SEEP: state, profiles, the camera, walking about and talking.
   ===================================================================== */
const PROF_KEY='seep.profiles.v1';
function blankProfile(i){return{name:'PLAYER '+(i+1),created:Date.now(),save:null,done:{},stats:{fights:0,blooms:0,flops:0,shown:0,wilts:0,sent:0}}}
let PROFILES=null,STORE_OK=true;
function profLoad(){if(PROFILES)return PROFILES;let p=null;try{p=JSON.parse(localStorage.getItem(PROF_KEY)||'null')}catch(e){STORE_OK=false}
 PROFILES=[0,1,2,3].map(i=>{const b=blankProfile(i),q=Object.assign(b,p&&p[i]||{});q.stats=Object.assign(blankProfile(i).stats,q.stats);return q});return PROFILES}
function profSave(){try{localStorage.setItem(PROF_KEY,JSON.stringify(PROFILES))}catch(e){STORE_OK=false}}
/* seats: who is on the couch. SEATS[0] hosts the story. */
let SEATS=[];
function seatIn(i){if(i===0&&!CB&&MODE==='dialog'&&SEATS.length>1&&COOPTALK<0){const h=IN[(SEATS[CTRL]||SEATS[0]).dev];if(h.ap)return h;for(const q of SEATS)if(IN[q.dev].ap){const m=Object.assign({},h);m.ap=true;m.a=true;return m}return h}
 const s=SEATS[i===0&&!CB?CTRL:i]||SEATS[0];return s?IN[s.dev]:NOIN}
function stat(k,n,seat){const s=SEATS[seat||0];if(!s)return;const q=profLoad()[s.prof].stats;q[k]=(q[k]||0)+(n||1)}

/* ---------- the run ---------- */
let G=null;
function newRun(hero){const other=hero==='will'?'erin':'will';
 G={v:1,hero,other,flags:{},party:[hero,other,'louie'],roster:{},bag:{pate:2},shek:20,keeps:[],area:'home',px:0,pz:20,shown:0,fought:0,rests:0,t:0};
 for(const id of G.party)joinRoster(id,1);return G}
function joinRoster(id,lv){if(G.roster[id])return;lv=lv||Math.max(1,Math.round(G.party.reduce((a,p)=>a+G.roster[p].lv,0)/G.party.length));
 G.roster[id]={lv,xp:XPLV[lv-1],keep:null,wilt:[],hp:0,light:0};const s=heroStats(id);G.roster[id].hp=s.mhp;G.roster[id].light=s.mlight}
function F(k){return G.flags[k]}
function setF(k,v){G.flags[k]=v===undefined?1:v}
function heroStats(id){const H=HEROES[id],R0=G.roster[id],lv=R0.lv,kp=R0.keep?KEEPS[R0.keep]:null;
 const row=H.row.slice();if(lv>=4)row.push('LUCKY');if(lv>=6)row.push(H.row[0]);if(lv>=9)row.push(H.row[1]);if(kp&&kp.row)row.push(kp.row);
 return{mhp:H.hp+(lv-1)*7+(kp&&kp.hp||0),mv:H.mv+(kp&&kp.mv||0),mlight:H.light+Math.floor(lv/3)+(kp&&kp.light||0),row,
  moves:H.moves.filter(m=>M[m].lv<=lv),spd:H.spd,pow:1+.12*(lv-1)}}
/* the row somebody actually has right now: the full row less what they have sent in talk */
function liveRow(id){const row=heroStats(id).row.slice();for(const t of G.roster[id].wilt){const i=row.lastIndexOf(t);if(i>=0)row.splice(i,1)}return row}
function canSend(type,n){let c=0;for(const id of G.party){const row=liveRow(id);c+=Math.min(row.filter(t=>t===type).length,Math.max(0,row.length-3))}return c>=n}
function countSprout(type){let c=0;for(const id of G.party)c+=liveRow(id).filter(t=>t===type).length;return c}
function doSend(type,n){const order=[G.hero].concat(G.party.filter(p=>p!==G.hero));for(const id of order){while(n>0){const row=liveRow(id);if(row.length<=3||!row.includes(type))break;G.roster[id].wilt.push(type);n--}}stat('sent')}
function restAll(){for(const id in G.roster){const s=G.roster[id];s.wilt=[];const h=heroStats(id);s.hp=h.mhp;s.light=h.mlight}G.rests++}
function addXP(n){const ups=[];for(const id in G.roster){const s=G.roster[id];s.xp+=n;while(s.lv<10&&s.xp>=XPLV[s.lv]){s.lv++;ups.push(id);const h=heroStats(id);s.hp=h.mhp;s.light=h.mlight}}return ups}
function give(item,n){G.bag[item]=(G.bag[item]||0)+(n||1)}
function giveKeep(k){if(!G.keeps.includes(k))G.keeps.push(k)}
function saveRun(){if(!G||!SEATS[0])return;const a=PA[0];if(a&&MODE==='explore'){G.px=a.x;G.pz=a.z}profLoad()[SEATS[0].prof].save=JSON.parse(JSON.stringify(G));profSave();toast('SAVED',1)}

/* ---------- little helpers ---------- */
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function toward(a,x,z,step){const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz);if(d<=step||d<.001){a.x=x;a.z=z;return true}a.x+=dx/d*step;a.z+=dz/d*step;return false}
function angTo(a,b){return Math.atan2(b.x-a.x,b.z-a.z)}
function turnTo(u,ang,k){let d=ang-u.face;while(d>3.1416)d-=6.2832;while(d<-3.1416)d+=6.2832;u.face+=d*Math.min(1,k)}
let TOAST=null;function toast(s,t){TOAST={s,t:t||2.4}}
/* walls: an area's solids are boxes {x,z,w,d} and rounds {x,z,r} */
function pushOut(p,rad){const A=AREA;for(const s of A.solids){if(s.r){const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz),m=s.r+rad;if(d<m){if(d<.001){p.x+=m}else{p.x=s.x+dx/d*m;p.z=s.z+dz/d*m}}}
  else{const hw=s.w/2+rad,hd=s.d/2+rad,dx=p.x-s.x,dz=p.z-s.z;if(Math.abs(dx)<hw&&Math.abs(dz)<hd){if(hw-Math.abs(dx)<hd-Math.abs(dz))p.x=s.x+(dx<0?-hw:hw);else p.z=s.z+(dz<0?-hd:hd)}}}
 p.x=clamp(p.x,-A.w/2+rad,A.w/2-rad);p.z=clamp(p.z,-A.d/2+rad,A.d/2-rad)}
function isBlocked(x,z,rad){const q={x,z};pushOut(q,rad);return Math.abs(q.x-x)+Math.abs(q.z-z)>.01}

/* ---------- actors ---------- */
function mkActor(model,x,z,o){return Object.assign({model,x,z,face:0,sc:1,r:6,seed:Math.random()*9,an:{t:Math.random()*9,ph:0,walk:0,act:0,cast:0,hurt:0,down:0},moving:false},o||{})}
function animActor(u,dt){const an=u.an;an.t+=dt;an.walk+=((u.moving?1:0)-an.walk)*Math.min(1,dt*10);if(u.moving)an.ph+=dt*11;
 an.act=Math.max(0,an.act-dt*2.6);an.cast=Math.max(0,an.cast-dt*1.8);an.hurt=Math.max(0,an.hurt-dt*3.5);an.down+=((u.downed||u.dead?1:0)-an.down)*Math.min(1,dt*7);u.moving=false}
let AREA=null,PA=[],NPCS=[],MODE='title',LEAD=0;
const AREAS={},AREACACHE={};
function heroActor(id,x,z){const H=HEROES[id];return mkActor(H.model,x,z,{hero:id,name:H.n,r:H.r||6,team:0})}
function buildParty(x,z){PA=G.party.map((id,i)=>heroActor(id,x-i*10,z+i*8));LEAD=0}
function enterArea(id,x,z,quiet){if(G){G.seen=G.seen||{};G.seen[id]=1}

 if(!AREACACHE[id]){const B=new Build(),A=AREAS[id](B);A.id=id;A.mesh=B.done();A.solids=B.solids;AREACACHE[id]=A}
 AREA=AREACACHE[id];G.area=id;const sp=AREA.spawn||[0,0];if(x===undefined){x=sp[0];z=sp[1]}
 buildParty(x,z);for(const a of PA)pushOut(a,a.r);refreshArea();CAM.tx=x;CAM.tz=z;musKey=AREA.music||'hearth';FXS.length=0;FLOATS.length=0;
 if(!quiet){BANNER={s:AREA.name,t:2.6};if(AREA.onEnter)AREA.onEnter()}}
/* which neighbours and things exist depends on the story so far */
function refreshArea(){NPCS=[];for(const n of AREA.npcs||[]){if(n.if&&!n.if())continue;if(n.hero&&G.party.includes(n.hero))continue;
  const a=mkActor(n.model,n.x,n.z,{face:n.face||0,name:n.name,talk:n.talk,npc:n,sc:n.sc||1,r:n.r||6,still:n.still});NPCS.push(a)}}
function findActor(id){return PA.find(a=>a.hero===id)||NPCS.find(a=>a.npc&&(a.npc.id===id||a.model===id))||(CB&&CB.units.find(u=>u.foe&&u.foe.id===id))}

/* ---------- camera: isometric or over the shoulder, switchable any time ---------- */
const CAM={style:'iso',yaw:.6,zoom:1,tx:0,ty:0,tz:0,ex:0,ey:100,ez:100,shake:0,fov:.5,focus:null};
function camToggle(){CAM.style=CAM.style==='iso'?'tp':'iso';OPT.cam=CAM.style==='iso'?0:1;optSave();toast(CAM.style==='iso'?'ISOMETRIC VIEW':'THIRD PERSON VIEW',1.4);SFX.sel()}
function camUpdate(dt,tgt,inp,close){
 if(inp){CAM.yaw-=inp.rx*dt*(.9+OPT.camSpd*.26)*(OPT.invX?-1:1);if(CAM.style==='iso')CAM.zoom=clamp(CAM.zoom+inp.ry*dt*.9*(OPT.invY?-1:1),.5,1.7);if(inp.l3p){CAM.yaw=.6;CAM.zoom=1;SFX.sel()}}
 const k=Math.min(1,dt*5);CAM.tx+=(tgt.x-CAM.tx)*k;CAM.tz+=(tgt.z-CAM.tz)*k;
 let pitch,d,fov,ty;
 if(CAM.style==='iso'){pitch=.84;d=(close?250:330)*CAM.zoom;fov=.5;ty=8}else{pitch=.36;d=close?64:74;fov=.92;ty=20}
 CAM.fov+=(fov-CAM.fov)*k;CAM.ty+=(ty-CAM.ty)*k;
 const ex=CAM.tx+Math.sin(CAM.yaw)*Math.cos(pitch)*d,ey=CAM.ty+Math.sin(pitch)*d,ez=CAM.tz+Math.cos(CAM.yaw)*Math.cos(pitch)*d;
 CAM.ex+=(ex-CAM.ex)*k;CAM.ey+=(ey-CAM.ey)*k;CAM.ez+=(ez-CAM.ez)*k;CAM.shake=Math.max(0,CAM.shake-dt*14)}
function camApply(){const s=OPT.shake?CAM.shake:0;setCam([CAM.ex+R(-s,s),CAM.ey+R(-s,s),CAM.ez],[CAM.tx,CAM.ty,CAM.tz],CAM.fov)}
/* stick -> ground direction, as the camera sees it */
function stickDir(inp){const lx=inp.lx,ly=inp.ly,m=Math.hypot(lx,ly);if(m<.2)return null;const c=Math.cos(CAM.yaw),s=Math.sin(CAM.yaw);
 return{x:lx*c+ly*s,z:-lx*s+ly*c,m:Math.min(1,m)}}

/* ---------- sparks, beams and numbers ---------- */
const FXS=[],FLOATS=[];let BANNER=null;
function burst(x,y,z,c,n,sp,sz){for(let i=0;i<(n||10);i++){const a=R(0,6.28),v=R(.3,1)*(sp||40);FXS.push({x,y,z,vx:Math.cos(a)*v,vy:R(10,60),vz:Math.sin(a)*v,c:hex(c),life:R(.3,.7),max:.7,sz:sz||4,g:1})}}
function beam(x0,z0,x1,z1,c,wid,life){FXS.push({beam:1,x0,z0,x1,z1,c:hex(c),wid:wid||6,life:life||.35,max:life||.35})}
function orb(x0,y0,z0,x1,y1,z1,c,t,sz,arc){FXS.push({orb:1,x0,y0,z0,x1,y1,z1,c:hex(c),life:t,max:t,sz:sz||6,arc:arc||0})}
function floatText(u,s,col,sz){FLOATS.push({x:u.x+R(-3,3),y:(u.h||22)*(u.sc||1)+R(0,4),z:u.z,s,col:col||'#fff',life:1.3,sz:sz||3})}
function fxUpdate(dt){for(let i=FXS.length-1;i>=0;i--){const p=FXS[i];p.life-=dt;if(p.life<=0){FXS.splice(i,1);continue}if(!p.beam&&!p.orb){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=120*dt;if(p.y<1){p.y=1;p.vy*=-.4}}}
 for(let i=FLOATS.length-1;i>=0;i--){const f=FLOATS[i];f.life-=dt;f.y+=dt*12;if(f.life<=0)FLOATS.splice(i,1)}}
function fxDraw(){for(const p of FXS){const k=p.life/p.max;
  if(p.beam){const dx=p.x1-p.x0,dz=p.z1-p.z0,len=Math.hypot(dx,dz);mPush();mT(p.x0,9,p.z0);mRY(Math.atan2(dx,dz));mS(p.wid*k,1,len);drawT(MESH.strip,{c:p.c,a:k,unlit:true,glow:true,nocull:true});mT(0,-8,0);drawT(MESH.strip,{c:p.c,a:k*.5,unlit:true,glow:true,nocull:true});mPop();
   for(let i=0;i<=4;i++)sprite(lerp(p.x0,p.x1,i/4),9,lerp(p.z0,p.z1,i/4),p.wid*2.2*k,p.c,k*.8,true)}
  else if(p.orb){const t=1-k;sprite(lerp(p.x0,p.x1,t),lerp(p.y0,p.y1,t)+Math.sin(t*3.14)*p.arc,lerp(p.z0,p.z1,t),p.sz,p.c,1,true)}
  else sprite(p.x,p.y,p.z,p.sz*k+1,p.c,k,p.g)}}
function floatsDraw(){for(const f of FLOATS){const q=project(f.x,f.y,f.z);if(!q)continue;hx.globalAlpha=Math.min(1,f.life*2.5);ctext(f.s,q.y,f.sz,f.col,undefined,q.x);hx.globalAlpha=1}}

/* ---------- drawing the place ---------- */
const ENV={
 day:{l:[.4,.85,.4],lc:[.82,.78,.66],amb:[.5,.52,.6],fog:'#a8d4ee',fn:520,ff:1250},
 dusk:{l:[.5,.6,.5],lc:[.9,.6,.45],amb:[.46,.4,.52],fog:'#e8a880',fn:480,ff:1200},
 night:{l:[.3,.8,.4],lc:[.4,.46,.7],amb:[.3,.3,.46],fog:'#141a3c',fn:400,ff:1100},
 in:{l:[.3,.9,.45],lc:[.78,.66,.52],amb:[.5,.42,.44],fog:'#120a12',fn:430,ff:900},
 slop:{l:[.3,.8,.5],lc:[.9,.6,.9],amb:[.55,.42,.6],fog:'#a050d0',fn:380,ff:1000}};
function envNow(){const e=ENV[AREA.env||'day'];if(AREA.env&&AREA.env!=='day')return e;
 /* the further the seep gets, the pinker the sky */
 const k=clamp((G&&G.flags.seep||0)/4,0,1)*.55;return{l:e.l,lc:mix3(e.lc,[.9,.6,.9],k),amb:mix3(e.amb,[.55,.42,.6],k),fog:mix3(hex(e.fog),hex('#c070d8'),k),fn:e.fn,ff:e.ff}}
function drawWorld(time){const e=envNow();setLight(e.l,e.lc,e.amb);setFog(e.fog,e.fn,e.ff);camApply();frameBegin();
 mId();draw(AREA.mesh);
 for(const g of AREA.glows||[])sprite(g[0],g[1],g[2],g[3]*(1+Math.sin(time*5+g[0])*.06),hex(g[4]),.8,true);
 if(AREA.draw)AREA.draw(time);
 const all=CB?CB.units.concat(NPCS.filter(n=>!n.hidden)):PA.concat(NPCS);
 for(const u of all){if(u.gone)continue;const o=u.tint||u.flash>0?{c:u.tint||WHITE,add:u.flash>0?u.flash*.6:0}:null;if(u.flash>0)u.flash-=.05;drawActor(u,o);drawShadow(u.x,u.z,(u.r||6)*1.05*(u.model==='algo'?2:1))}
 fxDraw()}

/* ---------- walking about ---------- */
let NEAR=null;
function quickWheel(){const sub=k=>()=>{openPause();PAUSE={k,sel:0,p:0,from:'explore'}};
 return[{n:'PARTY',col:'#3fb35a',d:'Who comes along, their moves and keepsakes.',go:sub('party')},{n:'BAG',col:'#e88020',d:'Lunch and other useful things.',go:sub('bag')},
  {n:'PATE',col:'#f0c070',sub:'×'+(G.bag.pate||0),d:'Feed a pate to whoever is most hurt.',dis:(G.bag.pate||0)<1?'NO PATE LEFT.':'',go:quickHeal},
  {n:'CAMERA',col:'#3d7be0',sub:CAM.style==='iso'?'ISOMETRIC':'THIRD PERSON',d:'Swap between isometric and third person.',go:camToggle},
  {n:'JOURNAL',col:'#ffd94d',d:'What to do next, and what the neighbours want.',go:sub('journal')},{n:'MAP',col:'#58d078',d:'Where everything is, and how the places join up.',go:sub('map')},
  {n:'OPTIONS',col:'#8a78c0',d:'Camera, text, difficulty, touch buttons, sound.',go:sub('opt')},{n:'CONTROLS',col:'#555c66',d:'Every button, on one page.',go:sub('ctl')}]}
function quickHeal(){if((G.bag.pate||0)<1){toast('NO PATE LEFT.',1.2);SFX.no();return}const t=G.party.map(p=>[p,G.roster[p].hp/heroStats(p).mhp]).sort((a,b)=>a[1]-b[1])[0];if(t[1]>=1){toast('NOBODY IS HURT.',1.2);SFX.no();return}
 G.bag.pate--;G.roster[t[0]].hp=Math.min(heroStats(t[0]).mhp,G.roster[t[0]].hp+ITEMS.pate.heal);toast(HEROES[t[0]].n+' FEELS BETTER.',1.4);SFX.heal()}
function exploreUpdate(dt){coopJoin(dt);if(SEATS.length>1&&PA.length>1){coopExplore(dt);return}CTRL=0;SPLIT=false;const inp0=seatIn(0);
 if(WHEEL){wheelUpdate(dt);for(const a of PA)animActor(a,dt);return}
 if(inp0.backp||inp0.r3p)camToggle();
 if(inp0.startp){openPause();return}
 if(inp0.ltp){wheelOpen(quickWheel(),'lt',0,'QUICK WHEEL');return}
 if(inp0.dup)quickHeal();if(inp0.ddp){openPause();PAUSE={k:'journal',from:'explore'};return}
 if(SEATS.length<2){if(inp0.rbp||inp0.drp){LEAD=(LEAD+1)%PA.length;SFX.sel()}if(inp0.lbp||inp0.dlp){LEAD=(LEAD+PA.length-1)%PA.length;SFX.sel()}}
 /* each seat walks its own member; the rest follow the leader in a line */
 const driven=new Set();
 for(let s=0;s<Math.max(1,SEATS.length);s++){const idx=s===0?LEAD:(s<PA.length?(s===LEAD?0:s):-1);if(idx<0)continue;const a=PA[idx],d=stickDir(seatIn(s));driven.add(idx);
  if(d){const sp=82*d.m*dt;a.x+=d.x/Math.max(d.m,.01)*sp*1;a.z+=d.z/Math.max(d.m,.01)*sp*1;pushOut(a,a.r);turnTo(a,Math.atan2(d.x,d.z),dt*14);a.moving=true}}
 let prev=PA[LEAD];for(let i=0;i<PA.length;i++){if(driven.has(i))continue;const a=PA[i],dd=dist(a,prev);
  if(dd>90){a.x=prev.x-8;a.z=prev.z+8}else if(dd>17){toward(a,prev.x,prev.z,Math.min(dd-16,(dd>40?110:76)*dt));pushOut(a,a.r);turnTo(a,angTo(a,prev),dt*10);a.moving=true}prev=a}
 for(const a of PA)animActor(a,dt);
 for(const n of NPCS){animActor(n,dt);if(!n.still&&dist(n,PA[LEAD])<46)turnTo(n,angTo(n,PA[LEAD]),dt*4)}
 const L=PA[LEAD];
 /* what is close enough to use */
 NEAR=null;let best=1e9;
 for(const n of NPCS){if(!n.talk)continue;const d=dist(n,L)-(n.r||6);if(d<20&&d<best){best=d;NEAR={label:'TALK',name:n.name,x:n.x,z:n.z,h:24*(n.sc||1),go:()=>runTalk(n.talk,n)}}}
 for(const t of AREA.things||[]){if(t.if&&!t.if())continue;const d=Math.hypot(t.x-L.x,t.z-L.z)-(t.r||0);if(d<16&&d<best){best=d;NEAR={label:t.label,name:t.name,x:t.x,z:t.z,h:t.h||14,go:t.go}}}
 if(NEAR&&inp0.ap){SFX.ok();NEAR.go();return}
 for(const x of AREA.exits||[]){if(Math.abs(L.x-x.x)<x.w/2&&Math.abs(L.z-x.z)<x.d/2){if(x.if&&!x.if()){if(!x._t||G.t-x._t>3){x._t=G.t;toast(x.no||'NOT YET.')}}else{SFX.step();enterArea(x.to,x.tx,x.tz);saveRun();return}}}
 for(const t of AREA.trigs||[]){if(t.once&&F(t.once))continue;if(t.if&&!t.if())continue;if(Math.hypot(t.x-L.x,t.z-L.z)<t.r){if(t.once)setF(t.once);t.go();return}}
 camUpdate(dt,{x:L.x,z:L.z},inp0)}

/* ---------- talking ----------
   A talk is a list. ['who','line'] speaks; {q:[...]} asks; {l:'name'} is a label;
   {go:'name'} jumps; {if:fn,go:'name'}; {do:fn}; {end:1}. A line may be {w:'..',e:'..'} to
   differ by who the keeper of this story is. 'hero' and 'other' stand for Will and Erin. */
let DLG=null;
const NAMES={'':['',null],thornback:['OLD THORNBACK','#f07878'],ruby:['RUBY','#f070a8'],kp:['KP','#f0c070'],npc:['NPC','#35e0ff'],ribbert:['RIBBERT','#8ae060'],robot:['LITTLE ROBOT','#c8d0dc'],algo:['THE ALGORITHM','#ff2e88'],
 hollow:['THE HOLLOW KEEPER','#8a78c0'],sign:['SIGN','#e8d8b8'],horsehouse:['THE HORSEHOUSE','#e06060'],scout:['SCOUT','#d8c8b0'],buyer:['A BUYER','#9a9aaa'],prince:['PRINCE','#8a80a0'],bed:['THE FRONT FLOWER BED','#e03078'],unrend:['THE UNRENDERED','#ff30e0'],ebottie:['LIL BOTTIE','#aab2c0'],nursery:['THE NURSERY','#f078c0'],reporter:['REPORTER','#9a9aaa'],tv:['THE TV','#88d0f8']};
function heroNow(){if(MODE==='dialog'&&COOPTALK>=0&&COOPTALK<coopN()){const b=seatBody(COOPTALK);if(b&&(b.hero==='will'||b.hero==='erin'))return b.hero}return G.hero}
function otherNow(){return heroNow()===G.hero?G.other:G.hero}
function who(id){if(id==='hero')id=heroNow();if(id==='other')id=otherNow();const H=HEROES[id];return H?{id,n:H.n,c:H.col}:{id,n:(NAMES[id]||[id.toUpperCase()])[0],c:(NAMES[id]||[0,'#e8e4f5'])[1]}}
function pickLine(t){if(typeof t==='function')t=t();if(t&&typeof t==='object')t=heroNow()==='will'?t.w:t.e;return t}
function runTalk(script,actor,done){if(typeof script==='string')script=TALK[script];if(typeof script==='function')script=script();if(!script){if(done)done();return}
 DLG={s:script,i:0,actor,done,line:null,ch:0,q:null,sel:0,prev:MODE==='dialog'?(DLG&&DLG.prev)||'explore':MODE};MODE='dialog';dlgStep()}
function dlgJump(l){const i=DLG.s.findIndex(e=>e&&e.l===l);if(i<0){console.warn('no label',l);dlgEnd();return}DLG.i=i+1;dlgStep()}
function dlgEnd(){const d=DLG;DLG=null;MODE=d.prev==='combat'&&CB?'combat':'explore';if(MODE==='explore'){refreshArea()}if(d.done)d.done()}
function dlgStep(){const D=DLG;for(;;){if(!DLG||DLG!==D)return;const e=D.s[D.i++];if(e===undefined||e.end){dlgEnd();return}
  if(Array.isArray(e)){const t=pickLine(e[1]);if(!t)continue;const w=who(e[0]);D.line={w,t};D.ch=0;D.q=null;const a=findActor(w.id);D.focus=a||D.focus;return}
  if(e.l)continue;
  if(e.if&&!e.if())continue;
  if(e.do){e.do();if(!DLG||DLG!==D)return;if(MODE!=='dialog')return}
  if(e.go){const i=D.s.findIndex(x=>x&&x.l===e.go);if(i<0){dlgEnd();return}D.i=i+1;continue}
  if(e.q){D.q=e.q.filter(c=>(!c.if||c.if())&&!(c.once&&F(c.once))).map(c=>({c,t:pickLine(c.t),ok:(!c.send||canSend(c.send[0],c.send[1]))&&(!c.need||c.need())}));D.sel=0;if(!D.q.length)continue;return}}}
function dlgUpdate(dt){const D=DLG,inp=seatIn(0);if(inp.backp||inp.r3p)camToggle();
 for(const a of PA)animActor(a,dt);for(const n of NPCS)animActor(n,dt);if(CB)for(const u of CB.units)if(!u.hero)animActor(u,dt);
 if(D.q){if(inp.u){D.sel=(D.sel+D.q.length-1)%D.q.length;SFX.sel()}if(inp.dn){D.sel=(D.sel+1)%D.q.length;SFX.sel()}
  if(inp.bp){const li=D.q.findIndex(o=>o.c.go==='x');if(li>=0&&D.sel!==li){D.sel=li;SFX.sel()}else if(li>=0){SFX.no();dlgJump('x');return}}
  if(inp.ap){const o=D.q[D.sel];if(!o.ok){SFX.no();return}SFX.ok();const c=o.c;if(c.send)doSend(c.send[0],c.send[1]);if(c.once)setF(c.once);if(c.do)c.do();if(!DLG||DLG!==D)return;D.q=null;if(c.go)dlgJump(c.go);else dlgStep()}}
 else if(D.line){const n=D.line.t.length;if(D.ch<n){D.ch+=dt*[34,70,150,99999][OPT.txt];if(((D.ch|0)%4)===0)SFX.talk();if(inp.ap||inp.bp)D.ch=n}else if(inp.ap||inp.bp){dlgStep()}}
 const f=D.focus||PA[LEAD];if(f)camUpdate(dt,{x:f.x,z:f.z},inp,true)}
function sproutIcon(t,x,y,s,dim){const T=TYPES[t];s=s||5;hx.globalAlpha=dim?.35:1;hx.fillStyle='#0c0814';hx.beginPath();hx.arc(x,y,s+1.2,0,7);hx.fill();
 const g=hx.createLinearGradient(0,y-s,0,y+s);g.addColorStop(0,T[2]);g.addColorStop(.5,T[0]);g.addColorStop(1,T[1]);hx.fillStyle=g;hx.beginPath();if(t==='PEB')hx.rect(x-s*.85,y-s*.85,s*1.7,s*1.7);else hx.arc(x,y,s,0,7);hx.fill();
 hx.fillStyle=t==='SLOP'?'#40f0a0':'#58c048';hx.fillRect(x-.6,y-s-2.6,1.2,2.6);hx.fillRect(x-2.6,y-s-3.4,2.2,1.3);hx.fillRect(x+.4,y-s-3.4,2.2,1.3);
 hx.fillStyle='#1a1020';hx.fillRect(x-s*.42,y-s*.2,s*.26,s*.5);hx.fillRect(x+s*.16,y-s*.2,s*.26,s*.5);hx.globalAlpha=1}
function dlgDraw(){const D=DLG,w=Math.min(VW-24,430,Math.max(236,VW-HL-HR-6)),x=clamp((HL+VW-HR)/2-w/2,4,VW-w-4),fs=portrait?3:2,lh=portrait?16:12;
 if(D.q){const rows=D.q.map(o=>{const sw=o.c.send?o.c.send[1]*11+tw('SEND '+o.c.send[1]+' '+o.c.send[0]+(o.ok?'':' (HAVE 0)'),1)+12:0;return{sw,L:wrapPx(o.t,w-34-sw,fs).slice(0,portrait?4:3)}});
  const hgt=rows.reduce((a,q)=>a+q.L.length*lh+5,0)+10,y=VH-hgt-12;panel(x,y,w,hgt,'#1d1530','#ffd94d');let yy=y+7;
  D.q.forEach((o,i)=>{const q=rows[i],sel=i===D.sel,rh=q.L.length*lh+5;if(sel)r('rgba(255,217,77,.16)',x+3,yy-2,w-6,rh-1);let tx=x+10;text(sel?'▶':'',tx,yy+1,2,'#ffd94d');tx+=10;
   if(o.c.send){for(let k=0;k<o.c.send[1];k++){sproutIcon(o.c.send[0],tx+5,yy+7,4.2,!o.ok);tx+=11}text('SEND '+o.c.send[1]+' '+o.c.send[0]+(o.ok?'':' (HAVE '+countSprout(o.c.send[0])+')'),tx+2,yy+3,1,o.ok?TYPES[o.c.send[0]][2]:'#806878');tx=x+20+q.sw}
   q.L.forEach((l,j)=>text(l,tx,yy+1+j*lh,fs,o.ok?(sel?'#fff':'#c8c0e0'):'#806878'));yy+=rh});
  if(!TOUCHUI)hints([['a','CHOOSE']],VH-10);return}
 if(!D.line)return;const ll=lh+1,L=wrapPx(D.line.t.slice(0,D.ch|0),w-22,fs),hgt=Math.max(46,wrapPx(D.line.t,w-22,fs).length*ll+24),y=VH-hgt-14;
 panel(x,y,w,hgt,'#1d1530',D.line.w.c||'#0c0814');
 if(D.line.w.n){const nw=tw(D.line.w.n,2)+14;panel(x+8,y-9,nw,14,D.line.w.c||'#3a3350');text(D.line.w.n,x+15,y-7,2,'#fff')}
 L.forEach((l,i)=>text(l,x+11,y+11+i*ll,fs,D.line.w.n?'#f8f0d8':'#c8c0e0'));
 if(D.ch>=D.line.t.length&&((performance.now()/400)|0)%2)text('▼',x+w-16,y+hgt-13,1,'#ffd94d')}
