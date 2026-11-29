/* =====================================================================
   OUTDOOR CAT — MORE TO FIND
   New finds:  loose change, marbles, shiny buttons, hair ties, socks, a toy
               mouse, sunglasses, an earring, a wristwatch.
   New places to look, where things really end up:
     LITTLE FREE LIBRARY  the book box on a post in some front yards
     STORM DRAIN          the grates along the curbs: what washes down
     COMPOST BIN          back yards. Scraps, and the mice that like them
     SANDBOX              at the playgrounds: what kids lose
     YARD SALE TABLE      on YARD SALE days. Good stuff, and people watching
   Buried things: sneak and you can smell them (scent drifts up from the
   ground nearby). Walk close or sniff one out and a little mound shows:
   hold A to dig.
   THE TREASURES: fifteen one-of-a-kind things buried at fixed places
   around town, each with a hint on the TREASURE page of the stash. Bring
   one home and it goes on the shelf for good (lose it on the way and it
   goes back where it was). Three sets of five, each with a reward, and
   something for the lot.
   ===================================================================== */
'use strict';
Object.assign(ITEMS,{coin:{n:'LOOSE CHANGE',v:16,r:1,c:'#d8c070'},marble:{n:'MARBLE',v:14,r:1,c:'#58c8f8'},button:{n:'SHINY BUTTON',v:8,r:0,c:'#f0d0f0'},
 hairtie:{n:'HAIR TIE',v:5,r:0,c:'#a860d8'},sock:{n:'ODD SOCK',v:6,r:0,c:'#f8f0e8'},toymouse:{n:'TOY MOUSE',v:20,r:1,c:'#b0b0c0'},
 shades:{n:'SUNGLASSES',v:28,r:1,c:'#30343c'},earring:{n:'EARRING',v:60,r:2,c:'#ffe8a0'},watch:{n:'WRISTWATCH',v:70,r:2,c:'#c8d0d8'}});
Object.assign(CONT,{flib:{n:'LITTLE FREE LIBRARY',t:1.4,n0:1,n1:2,table:[['button',4],['string',3],['coin',3],['marble',2],['hairtie',2],['shades',1]]},
 drain:{n:'STORM DRAIN',t:2.2,n0:1,n1:1,table:[['coin',5],['cap',4],['key',2],['marble',2],['earring',1],['ring',.5]]},
 compost:{n:'COMPOST BIN',t:1.6,n0:1,n1:2,table:[['bones',5],['wing',3],['tuna',1],['acorn',2],['sock',1]]},
 sandbox:{n:'SANDBOX',t:2,n0:1,n1:2,table:[['marble',4],['toymouse',3],['hairtie',3],['coin',2],['button',2],['earring',.5]]},
 sale:{n:'YARD SALE TABLE',t:1.8,n0:1,n1:2,table:[['shades',3],['watch',2],['toymouse',3],['yarn',3],['marble',3],['earring',1],['spoon',1]]},
 dig:{n:'SOMETHING BURIED',t:2.4,n0:1,n1:1,table:[['coin',5],['button',4],['marble',3],['bones',3],['earring',1],['watch',.8],['ring',.4]]},
 tdig:{n:'SOMETHING BURIED',t:3,n0:0,n1:0,table:[['coin',1]]}});
DAYS.yardsale={n:'YARD SALE DAY',d:'Tables out on the lawns, full of good stuff. People are sitting right there watching them.'};
(()=>{const roll=rollDay;rollDay=function(){roll();if(SV.stats.trips>=2&&TODAY==='quiet'&&Math.random()<.35)TODAY='yardsale'}})();

/* ---------------- the treasures ---------------- */
/* id, name, colour, the hint on the shelf, where it is buried (a function of the map) */
const TREASURES=[
 {id:'t_bell',set:0,n:"THE ELDER'S DINNER BELL",c:'#e8c060',h:"In the Elder's roses. She rang it for dinner, a long time ago."},
 {id:'t_gring',set:0,n:"ERIN'S GRANDMA'S RING",c:'#fff0b0',h:'Erin lost it planting tulips at Marigold Park.'},
 {id:'t_ptag',set:0,n:"LOUIE'S PUPPY TAG",c:'#f0a050',h:'Louie buried it as a puppy. Somewhere with good digging in Grove Park.'},
 {id:'t_dice',set:0,n:"MARCUS'S LUCKY DICE",c:'#f8f8f8',h:'Double or nothing. He threw them over his back fence.'},
 {id:'t_phone0',set:0,n:"WILL'S FIRST PHONE",c:'#5a6a7a',h:'Down a drain by the drive-thru, years ago. One selfie on it.'},
 {id:'t_mic',set:1,n:"BOTTIE'S FIRST MIC",c:'#40a0ff',h:'Before the feed, there was a mic. Behind the thrift store.'},
 {id:'t_review',set:1,n:'A FIVE-STAR REVIEW',c:'#ffd94d',h:'Gas Guy wrote one once. He buried it at Fairlook Plaza out of shame.'},
 {id:'t_letter',set:1,n:"CORBIN'S FIRST LOVE LETTER",c:'#f070a8',h:'Never sent. Under a bench at Marigold Park.'},
 {id:'t_lens',set:1,n:"SCOUT'S LOST LENS",c:'#a8f0ff',h:'Where the creek bends in Grove Park.'},
 {id:'t_ckey',set:1,n:"THE CROW'S FIRST KEY",c:'#ffe060',h:'Hidden by the shelter in Grove Park, then forgotten.'},
 {id:'t_bottle',set:2,n:'A MESSAGE IN A BOTTLE',c:'#80d0a0',h:'Up the creek, past where the geese sleep.'},
 {id:'t_card',set:2,n:'A 1987 BASEBALL CARD',c:'#e86a5a',h:'Washed down the culvert at the end of Grove Park.'},
 {id:'t_gball',set:2,n:'THE GOLDEN TENNIS BALL',c:'#f0e040',h:'Somebody hit it out of the courts at Marigold Park.'},
 {id:'t_seed',set:2,n:'A SPROUT SEED',c:'#8af060',h:"It glows a little. It does not seem to be from here. Ranger's back yard."},
 {id:'t_stone',set:2,n:'THE ROOTSTONE',c:'#c99df0',h:"Deep under the Dumpster King's hoard, behind the drive-thru."}];
const TSETS=[{n:'THE FAMILY SET',reward:'+1 THING YOU CAN CARRY'},{n:'THE NEIGHBORS SET',reward:'EVERY NEIGHBOR LIKES YOU MORE'},{n:'THE OLD STREET SET',reward:'+10 HEALTH'}];
for(const T of TREASURES)ITEMS[T.id]={n:T.n,v:120,r:3,c:T.c,tr:1};
const trHave=id=>!!(SV.treasure&&SV.treasure[id]);
const trSetDone=k=>TREASURES.filter(t=>t.set===k).every(t=>trHave(t.id));
function trSpots(M){if(M.trS)return M.trS;const P=nbPlaces(M),H=nbHomes(M),W=(x,y)=>nbWalkable(M,x,y),back=h=>{const d=[[0,1],[0,-1],[1,0],[-1,0]][h.face||0],fd=(h.face||0)<2?h.h:h.w;return W(h.x+h.w/2-d[0]*(fd/2+22),h.y+h.h/2-d[1]*(fd/2+22))};
 const side=o=>o?W(o.door[0]+36,o.door[1]):P.parkW;let court=P.parkW;if(typeof OSMDATA!=='undefined'){const t=OSMDATA.pitches.find(p=>p.s==='tennis');if(t)court=W(t.c[0]*MU+70,t.c[1]*MU+40)}
 const at={t_bell:side(H.ELDER),t_gring:W(P.parkW[0]-90,P.parkW[1]+50),t_ptag:W(P.playE[0]+50,P.playE[1]-40),t_dice:M.marH?back(M.marH):P.plaza,t_phone0:W(P.drive[0]+40,P.drive[1]+60),
  t_mic:W(P.thrift[0]+60,P.thrift[1]-40),t_review:W(P.plaza[0]-120,P.plaza[1]+60),t_letter:W(P.parkW[0]+80,P.parkW[1]-60),t_lens:W(P.creek[0]-40,P.creek[1]+50),t_ckey:W(P.shelter[0]-50,P.shelter[1]+30),
  t_bottle:P.upcreek,t_card:P.culvert,t_gball:court,t_seed:H.RANGER?back(H.RANGER.h):P.creek,t_stone:W(P.king[0]+40,P.king[1]+30)};
 return M.trS=at}

/* ---------------- placing the new spots (once, when the town is built) ---------------- */
function lootWorld(M){const rnd=(()=>{let s=4242;return()=>((s=(s*16807)%2147483647)/2147483647)})(),W=(x,y)=>nbWalkable(M,x,y),H=(M.H||[]).filter(h=>h.kind==='house'&&h!==M.homeH);
 const front=(h,dx)=>{const d=[[0,1],[0,-1],[1,0],[-1,0]][h.face||0],fd=(h.face||0)<2?h.h:h.w;return W(h.x+h.w/2+d[0]*(fd/2+14)+d[1]*dx,h.y+h.h/2+d[1]*(fd/2+14)+d[0]*dx)};
 const backy=h=>{const d=[[0,1],[0,-1],[1,0],[-1,0]][h.face||0],fd=(h.face||0)<2?h.h:h.w;return W(h.x+h.w/2-d[0]*(fd/2+20),h.y+h.h/2-d[1]*(fd/2+20))};
 const used=[];const okAt=(p,r)=>!used.some(u=>Math.hypot(u[0]-p[0],u[1]-p[1])<r)&&!mapBlocked(M,p[0],p[1],5);
 for(let k=0,n=0;k<400&&n<24;k++){const h=H[(rnd()*H.length)|0],p=front(h,(rnd()<.5?-1:1)*Math.min(h.w,h.h)*.4);if(!okAt(p,260))continue;used.push(p);cont(M,'flib',p[0],p[1]);n++}
 for(let k=0,n=0;k<600&&n<40;k++){const h=H[(rnd()*H.length)|0],p=backy(h);if(!okAt(p,140)||M.cell(p[0],p[1])!==0)continue;used.push(p);cont(M,'compost',p[0],p[1]);n++}
 for(const pg of M.pg||[]){const p=W(pg[0]+30,pg[1]+24);cont(M,'sandbox',p[0],p[1])}
 /* storm drains on the curb, a short way back from the corners */
 const D=MAPDATA,U=MU;let n=0;for(const e of D.edges){if(n>=60)break;if(rnd()>.35||e[3].length<4)continue;const hw=e[2]*U,p0=[e[3][0]*U,e[3][1]*U],p1=[e[3][2]*U,e[3][3]*U],l=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])||1,tx=(p1[0]-p0[0])/l,ty=(p1[1]-p0[1])/l,s=Math.min(l*.6,hw+40),sd=rnd()<.5?1:-1;
  const x=p0[0]+tx*s-ty*sd*(hw-4),y=p0[1]+ty*s+tx*sd*(hw-4);if(M.cell(x,y)!==1||!okAt([x,y],200))continue;used.push([x,y]);cont(M,'drain',x,y,Math.atan2(tx,ty));n++}
 /* the treasures' graves */
 const S=trSpots(M);M.tdig=TREASURES.map(T=>{const p=S[T.id];return{kind:'tdig',x:p[0],y:p[1],ry:0,id:'T'+T.id,treasure:T.id}})}
lootWorld(CITY);

/* ---------------- each trip ---------------- */
function lootStart(){const M=RUN.M;RUN.digs=[];
 for(const t of M.tdig)if(!trHave(t.treasure)){const c=Object.assign({},t);RUN.cont.push(c);RUN.digs.push(c)}
 /* a dozen ordinary buried things, somewhere different every time */
 for(let k=0,n=0;k<400&&n<14;k++){const x=R(60,M.w-60),y=R(60,M.h-60),c=M.cell(x,y);if(!(c===0||c===3||c===6||c===9)||mapBlocked(M,x,y,6))continue;const d={kind:'dig',x,y,ry:0,id:'dg'+k};RUN.cont.push(d);RUN.digs.push(d);n++}
 if(RUN.today==='yardsale'){const H=(M.H||[]).filter(h=>h.kind==='house'&&Math.hypot(h.x-M.home.x,h.y-M.home.y)<2200&&Math.hypot(h.x-M.home.x,h.y-M.home.y)>200);
  for(let k=0;k<9&&H.length;k++){const h=H.splice((Math.random()*H.length)|0,1)[0],d=[[0,1],[0,-1],[1,0],[-1,0]][h.face||0],fd=(h.face||0)<2?h.h:h.w,x=h.x+h.w/2+d[0]*(fd/2+26),y=h.y+h.h/2+d[1]*(fd/2+26);if(mapBlocked(RUN.M,x,y,8))continue;
   for(let j=0;j<2;j++)RUN.cont.push({kind:'sale',x:x+(j?-16:16)*Math.abs(d[1])+(j?-16:16)*0,y:y+(j?-16:16)*Math.abs(d[0]),ry:0,id:'ys'+k+j});
   if(RUN.peds){const p=pedSpawnAt('walker',x+d[0]*18+12,y+d[1]*18+12,{free:true});p.seller=true}}
  say('YARD SALE DAY. TABLES ON THE LAWNS. THE SELLERS ARE WATCHING.',3.5,'#ffd94d')}}
/* noses: buried things are found by walking right over them, or smelled from further off while sneaking */
function lootUpdate(dt){for(const d of RUN.digs||[]){if(d.found||RUN.looted[d.id])continue;anyP(()=>{const dd=Math.hypot(C.x-d.x,C.y-d.y);if(dd<26||(C.sneak&&dd<(d.kind==='tdig'?110:80))){d.found=true;ftxt(d.x,d.y,d.kind==='tdig'?'YOU SMELL SOMETHING OLD':'SNIFF SNIFF','#c8e8a0');snd(700,.05,900,'triangle',.02)}return false})}}
/* scent drifting up from the ground near a sneaking cat, a mound where one has been found */
function drawLoot(){if(!RUN||!RUN.digs)return;const sneak=C.sneak;
 for(const d of RUN.digs){if(RUN.looted[d.id]||!seen(d.x,d.y))continue;const tr=d.kind==='tdig';
  if(d.found){shadow(d.x,d.y,6,.25);prop(MESH.mound,d.x,0,d.y,d.x);if(tr){const t=(time*.8)%1;sprite(d.x,4+t*14,d.y,3,hex('#ffd94d'),1-t,true)}}
  else if(sneak&&Math.hypot(C.x-d.x,C.y-d.y)<(tr?260:180)){for(let k=0;k<3;k++){const t=(time*.6+k/3)%1;sprite(d.x+Math.sin(time*3+k*2)*4,2+t*18,d.y,3.4,hex(tr?'#e8d870':'#b8e098'),.6*(1-t),true)}}
  else if(tr&&Math.hypot(C.x-d.x,C.y-d.y)<70&&((time*2+d.x)%3)<.15)sprite(d.x,2,d.y,5,hex('#fff0a0'),.9,true)}}
/* a treasure home: on the shelf, and the sets */
function trBank(list){if(!list.length)return[];SV.treasure=SV.treasure||{};const got=[];for(const id of list){if(!SV.treasure[id]){SV.treasure[id]=1;got.push(id)}}
 for(let k=0;k<3;k++){if(!trSetDone(k)||(SV.trSets||(SV.trSets={}))[k])continue;SV.trSets[k]=1;if(k===1)for(const id in NBS)nbRel(id,1,true);say(TSETS[k].n+' COMPLETE: '+TSETS[k].reward,5,'#ffd94d')}
 if(TREASURES.every(t=>trHave(t.id))&&!SV.deco.owned.shelf){SV.deco.owned.shelf=1;say('EVERY TREASURE ON THE STREET. THE TREASURE SHELF IS YOURS FOR THE YARD.',5,'#ffd94d')}return got}
DECOR.push({id:'shelf',n:'THE TREASURE SHELF',lock:'all15'});

/* ---------------- the TREASURE page of the stash ---------------- */
let tSel=0;
function treasureUpdate(){if(pressed('down')){tSel=(tSel+1)%TREASURES.length;snd(520,.03)}if(pressed('up')){tSel=(tSel+TREASURES.length-1)%TREASURES.length;snd(520,.03)}}
function hudTreasure(){shell('','');stashTabs();
 let y=38;const n=Object.keys(SV.treasure||{}).length;text(n+'/'+TREASURES.length+' ON THE SHELF',PX+14,VH-23,1,'#ffd94d',null);
 for(let k=0;k<3;k++){const done=trSetDone(k);text(TSETS[k].n,PX+12,y,1,done?'#a8f080':'#ffd94d',null);y+=11;
  for(const T of TREASURES.filter(t=>t.set===k)){const i=TREASURES.indexOf(T),h=trHave(T.id),on=i===tSel;hitbox(PX+10,y-1,280,11,on,()=>{tSel=i});if(on)r('rgba(255,217,77,.18)',PX+10,y-1,280,11);
   r(h?T.c:'#2a3242',PX+14,y+1,7,7);text(h?T.n:'? ? ?',PX+26,y,1,h?'#ffffff':'#6a7284',null);y+=11}
  rtext((done?'DONE: ':'')+TSETS[k].reward,PX+288,y-11*6,1,done?'#a8f080':'#8d94a8',null);y+=3}
 const T=TREASURES[tSel],h=trHave(T.id);panel(PX+10,y+2,280,30,'#16202c',h?T.c:'#3a4458');wrapPx(h?T.n+': on the shelf at home.':'WHERE: '+T.h,268,1).slice(0,2).forEach((l,i)=>text(l,PX+16,y+7+i*11,1,h?'#ffffff':'#e8e0c8',null));
 backRow(VH-28)}

/* ---------------- what it looks like ---------------- */
function buildLoot(){let b;
 b=new MB();b.box(0,7,0,1.6,14,1.6,'#6a4a30');b.box(0,17,0,9,8,7,'#c03a3a','#e05a4a');b.box(0,21.6,0,10.6,1.4,8.6,'#8a2a2a');b.box(0,17,3.6,7,6,.4,'#a8d8f0');b.box(-1.5,16,3.9,1,4,.3,'#3a6ac0');b.box(.5,16,3.9,1,4,.3,'#e8b030');PROP.flib=b.done();
 b=new MB();b.box(0,.15,0,14,.3,6,'#2a2a30');for(let i=-5;i<=5;i+=2.5)b.box(i,.35,0,1,.3,5,'#5a5a62');PROP.drain=b.done();
 b=new MB();b.box(0,6,0,12,12,12,'#2a6a3a','#3a8a4a');b.box(0,12.4,0,13,1,13,'#1a4a2a');PROP.compost=b.done();
 b=new MB();for(const[x,z,w,d]of[[0,-12,26,2],[0,12,26,2],[-12,0,2,26],[12,0,2,26]])b.box(x,1.5,z,w,3,d,'#a87a48');b.box(0,.6,0,22,1,22,'#e8d8a0');b.box(-4,2,3,3,3,3,'#e84a4a');b.box(5,1.6,-4,4,1,2,'#3a8ae0');PROP.sandbox=b.done();
 b=new MB();b.box(0,9,0,24,1.4,12,'#e8e0d0');for(const[x,z]of[[-10,-4],[10,-4],[-10,4],[10,4]])b.box(x,4.5,z,1.2,9,1.2,'#8a8a90');b.box(-6,11,0,6,3,5,'#3a6ac0');b.box(3,10.6,-2,4,2,3,'#e8b030');b.box(8,11.4,2,3,4,3,'#c03a3a');b.box(0,10.4,3,4,1,2,'#30343c');PROP.sale=b.done();
 b=new MB();b.sph(0,0,0,7,2.4,6,8,4,'#7a5a3a','#9a7a50');b.sph(3,1,2,2,1.4,2,6,3,'#6a4a30');MESH.mound=b.done();
 b=new MB();b.box(0,12,0,30,24,8,'#6a4a30','#8a6a48');for(const y of[6,14,22])b.box(0,y,1,28,1,8,'#4a3020');for(let i=0;i<5;i++){b.box(-11+i*5.5,9,2,3,4,3,TREASURES[i].c);b.box(-11+i*5.5,17,2,3,4,3,TREASURES[5+i].c);b.box(-11+i*5.5,25,2,3,3,3,TREASURES[10+i].c)}DM.shelf=b.done()}
