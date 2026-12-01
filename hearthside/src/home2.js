/* =====================================================================
   HOME 2.0: decorate mode (move and turn things on a grid, inside and in
   the backyard), paint and floors room by room, the hardware store,
   Marcus's room upgrades (game room, dab nook, garden shed), furniture
   ordered on the phone and dropped off by Derek in the van, the neighbor
   favors board at the Lantern, and the sprout house.
   ===================================================================== */
const Q90=Math.PI/2,rot90=a=>((Math.round((a||0)/Q90)+1)%4)*Q90;
const fpOf=(sz,a)=>Math.round((a||0)/Q90)%2?[sz[1],sz[0]]:sz;
const YARDB=[-3.2,-18.6,7.2,-10.4]; /* Will and Erin's backyard, for yard things */
const ZB={yard:YARDB,lot:[-31,5.7,-13,14.3]}; /* and the hangout lot across the street */
const zoneAt=(x,z)=>{for(const k in ZB){const B=ZB[k];if(x>B[0]-.3&&x<B[2]+.3&&z>B[1]-.3&&z<B[3]+(k==='yard'?.6:.3))return k}return null};
const inYard=(x,z)=>!!zoneAt(x,z);

/* ---------- more furniture: indoor and yard ---------- */
Object.assign(DECOR,{rigshelf:{n:'RIG SHELF',p:25,c:'#8a5a34',sz:[1.2,.5],use:'LOOK AT THE RIGS'},
 birdbath:{n:'BIRD BATH',p:14,c:'#d8d0c8',sz:[.7,.7],yard:1,use:'LOOK'},flamingo:{n:'PINK FLAMINGO',p:8,c:'#f070a8',sz:[.4,.4],yard:1,use:'LOOK'},
 firepit:{n:'FIRE PIT',p:30,c:'#e86020',sz:[1.2,1.2],yard:1,use:'SIT BY THE FIRE'},gnome:{n:'GARDEN GNOME',p:10,c:'#c02838',sz:[.4,.4],yard:1,use:'LOOK'},
 patiochair:{n:'PATIO CHAIR',p:16,c:'#3878c0',sz:[.7,.7],yard:1,use:'SIT'},yardlights:{n:'YARD LIGHTS',p:18,c:'#fff0a0',sz:[.3,2.4],yard:1,use:'LOOK'}});
for(const k of['rigshelf','birdbath','flamingo','firepit','gnome','patiochair','yardlights'])ITEMS[k]={n:DECOR[k].n,c:DECOR[k].c,decor:1,desc:DECOR[k].yard?'Yard furniture. Use it in your backyard to place it.':'Furniture. Use it at home to place it yourself.'};
SHOPS.find(s=>s.id==='furn').items.push({n:'RIG SHELF',p:25,give:['rigshelf',1]});
function decorMesh2(k){switch(k){
 case 'rigshelf':{c3Box(-.6,0,-.25,.6,1.4,.25,'#6a4428','#a87048');c3Box(-.56,.04,-.22,.56,1.36,.2,'#3c2414');for(const y of[.06,.7])c3Box(-.56,y,-.22,.56,y+.05,.22,'#8a5a34','#c89050');
  const own=['bubbler',...(S&&S.owned||[]).filter(q=>q.startsWith('rig:')).map(q=>q.slice(4)).filter(q=>q!=='bubbler')];own.slice(0,6).forEach((r2,i)=>{c3Push();c3T(-.38+(i%3)*.38,i<3?.75:.11,0);c3S(.85,.85,.85);rigMesh(r2);c3Pop()});c3Glow(0,.9,.25,.6,'#a070e8',.25);break}
 case 'birdbath':c3Cyl(8,.22,.16,0,.12,'#b8b0a8','#d8d0c8');c3Cyl(6,.08,.08,.12,.7,'#b8b0a8','#d8d0c8');c3Cyl(10,.34,.3,.7,.82,'#b8b0a8','#e8e0d8');c3Cyl(10,.28,.28,.82,.83,'#4890e0','#a8d8ff',.2,0,0,0,1);if(Math.sin(time*.7)>.2){c3Push();c3T(.18,.86,0);c3Ball(.07,.06,.1,'#c84030','#f07050',5,2);c3Pop()}break;
 case 'flamingo':c3Box(-.012,0,-.012,.012,.55,.012,'#f070a8');c3Push();c3T(0,.7,0);c3Ball(.13,.11,.22,'#e05890','#f8a0c8',6,3);c3T(0,.05,.18);c3Box(-.02,0,-.02,.02,.32,.02,'#e05890','#f8a0c8');c3T(0,.34,.02);c3Ball(.06,.06,.08,'#e05890','#f8a0c8',5,2);c3Box(-.015,-.02,.06,.015,.01,.14,'#202028');c3Pop();break;
 case 'firepit':{for(let i=0;i<9;i++){const a2=i/9*6.283;c3Push();c3T(Math.cos(a2)*.5,0,Math.sin(a2)*.5);c3Ball(.15,.12,.15,'#585068','#888098',5,2);c3Pop()}const lit=hour()>=17||hour()<6;if(lit){const f=.75+.25*Math.sin(time*11);c3Cyl(5,.25,0,0,.6*f,'#f08030','#f8e060',1,1);c3Glow(0,.4,0,1+f*.3,'#ffb050',.5)}else c3Box(-.3,0,-.05,.3,.1,.05,'#583018');break}
 case 'gnome':c3Cyl(6,.12,.1,0,.22,'#3878c0','#5898e0');c3Push();c3T(0,.3,0);c3Ball(.1,.1,.1,'#f8dcb0','#f8dcb0',5,3);c3Box(-.08,-.12,.04,.08,-.02,.11,'#f4f4f8');c3Pop();c3Cyl(6,.12,0,.36,.62,'#c02838','#f04050');break;
 case 'patiochair':c3Box(-.32,.36,-.3,.32,.42,.3,'#3878c0','#5898e0');c3Box(-.32,.42,-.32,.32,.9,-.26,'#3878c0','#5898e0');for(const a2 of[-.27,.27])for(const b of[-.25,.25])c3Box(a2-.025,0,b-.025,a2+.025,.36,b+.025,'#e8e8f0');break;
 case 'yardlights':{for(const s of[-1,1])c3Box(-.04,0,s*1.15-.04,.04,1.9,s*1.15+.04,'#583018','#8a5a3a');const on=nightF(hour())>.2;for(let i=0;i<8;i++){const lz=-1.05+i*.3,ly=1.85-Math.sin(i/7*Math.PI)*.3;c3Push();c3T(0,ly,lz);c3Ball(.05,.06,.05,['#f8e060','#f85888','#60d8a8','#60b8f8'][i%4],'#ffffff',4,2,on?1:.2);c3Pop()}if(on)c3Glow(0,1.6,0,1.6,'#ffe0a0',.25);break}}}

/* ---------- placing and moving things ---------- */
function liftable(){/* the things in reach you can move or turn */const out=[];
 if(P.scene==='in:home'){(S.decor||[]).forEach((d,i)=>{if(!d.yard)out.push({t:'decor',i,x:d.x,z:DECOR[d.k].wall?.6:d.z,n:DECOR[d.k].n})});HB.home.furn.forEach((f,i)=>{if(!f.lift&&FMOVE[f[0]])out.push({t:'furn',i,x:f[1],z:f[2],n:FMOVE[f[0]]})})}
 else if(P.scene==='out'&&inYard(P.x,P.z))(S.decor||[]).forEach((d,i)=>{if(d.yard)out.push({t:'decor',i,x:d.x,z:d.z,n:DECOR[d.k].n})});
 let best=null,bd=1.7;const fx=Math.sin(P.ang),fz=Math.cos(P.ang);for(const o of out){const dx=o.x-P.x,dz=o.z-P.z,d=Math.hypot(dx,dz),s=d-(d>.01?(dx*fx+dz*fz)/d:1)*.4;if(d<1.9&&s<bd){bd=s;best=o}}return best;}
const FMOVE={plant:'PLANT',dogbed:"LOUIE'S BED",rug:'RUG'},FMSZ={plant:[.5,.5],dogbed:[1,1],rug:[3.6,2.4]};
function placeYard(){return !!(P.place&&P.place.yard);}
startPlace=function(k){const D=DECOR[k];if(D.yard){const zn=P.scene==='out'?zoneAt(P.x,P.z):null;if(D.lot&&zn!=='lot'){say(null,'That goes in the hangout, across the street. Inside the fence.');return}if(!zn){say(null,'Outdoor stuff goes in your backyard, or the hangout lot across the street.');return}P.place={k,a:0,yard:1,zone:zn,pocket:1};toast('PLACING: '+D.n);return}
 if(P.scene!=='in:home'){say(null,'Furniture goes in your house. Take it home first.');return}P.place={k,a:0,pocket:1};toast('PLACING: '+D.n);};
placeSpot=function(){const pl=P.place,D=pl.furn!==undefined?null:DECOR[pl.k];if(D&&D.wall)return{x:clamp(Math.round(P.x*4)/4,1,10),z:.06};const a=P.ang,rr=pl.yard?1.3:1.1,x=Math.round((P.x+Math.sin(a)*rr)*4)/4,z=Math.round((P.z+Math.cos(a)*rr)*4)/4;const su=!pl.yard&&D&&D.top?surfaceAt(x,z):null;return{x,z,y:su?su[4]:0,su};};
function placeSz(){const pl=P.place;return fpOf(pl.furn!==undefined?FMSZ[pl.k]:DECOR[pl.k].sz,pl.a);}
placeOk=function(){const pl=P.place,p=placeSpot();
 if(pl.furn===undefined&&DECOR[pl.k].wall)return!(S.decor||[]).some(d=>!d.yard&&DECOR[d.k].wall&&Math.abs(d.x-p.x)<1.4);
 const [sw,sd]=placeSz(),w=sw/2,d2=sd/2;
 if(pl.yard){const B=ZB[pl.zone||'yard'];if(p.x-w<B[0]||p.x+w>B[2]||p.z-d2<B[1]||p.z+d2>B[3])return false;if((pl.zone||'yard')==='yard'&&p.x+w>-2.3&&p.x-w<1.9&&p.z+d2>-14.3&&p.z-d2<-11.5)return false; /* the garden beds */
  for(const [cx,cz] of[[p.x-w,p.z-d2],[p.x+w,p.z-d2],[p.x-w,p.z+d2],[p.x+w,p.z+d2],[p.x,p.z]])if(blocked(cx,cz))return false;return Math.hypot(p.x-P.x,p.z-P.z)>.5}
 if(p.x-w<.3||p.x+w>10.7||p.z-d2<.4||p.z+d2>6.6||(p.x>4.3&&p.x<6.7&&p.z+d2>5.6))return false;
 if(pl.k==='rug'||pl.k==='dogbed')return Math.hypot(p.x-P.x,p.z-P.z)>.3; /* you can walk on those */
 if(p.su)return !(S.decor||[]).some(d=>d.y&&Math.hypot(d.x-p.x,d.z-p.z)<.35); /* small things sit on tables and shelves */
 const RM=roomMesh(curHouse(),isNight());for(const b of RM.coll)if(p.x+w>b[0]&&p.x-w<b[2]&&p.z+d2>b[1]&&p.z-d2<b[3])return false;return Math.hypot(p.x-P.x,p.z-P.z)>.5;};
function dropBack(){/* put a lifted thing back where it was */const pl=P.place;if(!pl)return;if(pl.furn!==undefined){const f=HB.home.furn[pl.furn];delete f.lift}else if(pl.from)(S.decor||(S.decor=[])).push(pl.from);S.decorV=(S.decorV||0)+1;P.place=null;}
placeTick=function(){if(!P.place)return false;const pl=P.place;
 if(pl.yard?P.scene!=='out':P.scene!=='in:home'){dropBack();return false}
 if(pressed('b')){if(pl.pocket)toast('PUT IT BACK IN YOUR POCKET');dropBack();SFX.back();return true}
 if(pressed('y')||pressed('lb')||pressed('rb')){pl.a=rot90(pl.a);SFX.blip();return true}
 if(pressed('a')){if(!placeOk()){SFX.back();toast("IT DOESN'T FIT THERE");return true}const p=placeSpot();
  if(pl.furn!==undefined){const f=HB.home.furn[pl.furn];f[1]=p.x;f[2]=p.z;f[3]=pl.a;delete f.lift;(S.fmove||(S.fmove={}))[pl.furn]=[p.x,p.z,pl.a]}
  else{if(pl.pocket)take(pl.k);(S.decor||(S.decor=[])).push({k:pl.k,x:p.x,z:p.z,a:pl.a,y:p.y||undefined,yard:pl.yard?1:undefined,zone:pl.yard?pl.zone:undefined})}
  S.decorV=(S.decorV||0)+1;SFX.ok();toast((pl.pocket?'PLACED ':'MOVED ')+(pl.furn!==undefined?FMOVE[pl.k]:DECOR[pl.k].n));
  if(pl.pocket&&erinHome()&&!pl.yard&&Math.random()<.6)later(()=>say('ERIN',pick(["Oh, I like that there.","Hm. Okay. It's growing on me.","That's a Marcus couch, Will. ...Fine, it stays."])),300);P.place=null;return true}return false;};
drawGhost=function(){if(!P.place)return;const pl=P.place,p=placeSpot(),ok=placeOk();if(pl.yard)return; /* the yard ghost is drawn with the street */
 if(pl.furn!==undefined)furn(pl.k,p.x,p.z,pl.a,HB.home,isNight());else decorMesh(pl.k,p.x,p.z,pl.a,p.y);c3Disc(p.x,(p.y||0)+.04,p.z,p.su?.3:.55,ok?[80,220,120]:[240,80,90],.5,2);};
function lift(o){if(o.t==='furn'){const f=HB.home.furn[o.i];f.lift=1;P.place={k:f[0],a:f[3]||0,furn:o.i}}else{const d=S.decor.splice(o.i,1)[0];P.place={k:d.k,a:d.a||0,yard:d.yard,from:d}}S.decorV=(S.decorV||0)+1;SFX.pluck();}
function turnIt(o){if(o.t==='furn'){const f=HB.home.furn[o.i],a=rot90(f[3]);f[3]=a;(S.fmove||(S.fmove={}))[o.i]=[f[1],f[2],a]}else{const d=S.decor[o.i];d.a=rot90(d.a)}S.decorV=(S.decorV||0)+1;SFX.blip();}
/* decorate mode, from the pause menu: walk up to anything and move it or turn it */
on('playerTick',dt=>{if(!P.deco||P.place)return false;const here=P.scene==='in:home'||(P.scene==='out'&&inYard(P.x,P.z));
 if(!here){P.deco=null;toast('DECORATE MODE OFF');return false}
 if(pressed('b')){P.deco=null;SFX.back();toast('DECORATE MODE OFF');return true}const o=liftable();
 if(o&&pressed('a')){lift(o);return true}if(o&&pressed('y')){turnIt(o);return true}if(pressed('a')||pressed('y'))return true;return false;});
function startDeco(){if(!(P.scene==='in:home'||(P.scene==='out'&&inYard(P.x,P.z)))){say(null,'Decorate mode works at home, in your backyard, and in the hangout lot.');return}P.deco={};toast('DECORATE MODE: WALK UP TO SOMETHING');}
PAUSE.splice(PAUSE.indexOf('SAVE & QUIT'),0,'DECORATE');
const barY=()=>ring&&!menu&&!talk?H-74:H-60;
on('overlay',()=>{const bar=(parts)=>{const pw=promptW(parts),y=barY();r('rgba(24,16,32,.85)',W/2-pw/2-3,y,pw+6,13);prompt(parts,W/2-pw/2,y+2)};
 if(P.place){bar([['a',placeOk()?'PLACE':'NO ROOM'],['y','TURN'],['b',P.place.pocket?'CANCEL':'PUT BACK']]);return}
 if(P.deco){const o=liftable();if(o){const q=proj(o.x,P.scene==='out'?1.3:1.2,o.z);if(q){const s=o.n,w=tw(s,1)+8;r('rgba(24,16,32,.85)',clamp(q[0]-w/2,2,W-w-2),q[1]-12,w,11);text(s,clamp(q[0]-w/2,2,W-w-2)+4,q[1]-13,1,'#f8e060',null)}bar([['a','MOVE'],['y','TURN'],['b','DONE']])}else bar([['b','DONE DECORATING']])}});
/* decor: drawn turned, collisions turned */
decorInRoom=function(coll){for(const d of S.decor||[]){if(d.yard)continue;decorMesh(d.k,d.x,d.z,d.a,d.y);const D=DECOR[d.k];if(!D.wall&&!d.y){const [sw,sd]=fpOf(D.sz,d.a);coll.push([d.x-sw/2,d.z-sd/2,d.x+sw/2,d.z+sd/2])}}};
decorObjs=function(h,out){if(!h.home)return;(S.decor||[]).forEach((d,i)=>{if(d.yard)return;const D=DECOR[d.k];out.push({k:'decor',x:d.x,z:D.wall?.6:d.z,r:D.wall?1.2:d.y?1.3:1.1,label:D.use||D.n,h,di:i})})};
on('objsOut',out=>{(S.decor||[]).forEach((d,i)=>{if(!d.yard)return;const D=DECOR[d.k];out.push({k:'decor',x:d.x,z:d.z,r:Math.max(1,D.sz[0]*.6+.6),label:D.use||D.n,h:HB.home,di:i})})});
on('blocked',(x,z)=>{if(!S||!S.decor)return false;for(const d of S.decor){if(!d.yard)continue;const [sw,sd]=fpOf(DECOR[d.k].sz,d.a),rr=.3;if(x>d.x-sw/2-rr&&x<d.x+sw/2+rr&&z>d.z-sd/2-rr&&z<d.z+sd/2+rr)return true}return false});
on('drawOut',(near)=>{if(!S)return;for(const d of S.decor||[])if(d.yard&&near(d.x,d.z))decorMesh(d.k,d.x,d.z,d.a);
 if(P&&P.place&&P.place.yard&&P.scene==='out'){const p=placeSpot(),ok=placeOk();decorMesh(P.place.k,p.x,p.z,P.place.a);c3Disc(p.x,.06,p.z,.6,ok?[80,220,120]:[240,80,90],.5,2)}});
const decorUse0=decorUse;decorUse=function(o){const d=S.decor[o.di],D=DECOR[d.k];if(!DECOR[d.k]||!['rigshelf','birdbath','flamingo','firepit','gnome','patiochair','yardlights'].includes(d.k))return decorUse0(o);
 const pickUp={l:'PICK IT UP',f:()=>{S.decor.splice(o.di,1);S.decorV=(S.decorV||0)+1;give(d.k);toast(D.n+' IS IN YOUR POCKET')}};
 const use={rigshelf:{l:'LOOK AT THE RIGS',f:()=>{const own=['bubbler',...(S.owned||[]).filter(q=>q.startsWith('rig:')).map(q=>q.slice(4)).filter(q=>q!=='bubbler')];say(null,['The rig shelf: '+own.map(k=>RIGS[k].n).join(', ')+'.',own.length>=4?'The whole collection. Marcus would cry. Marcus has cried.':'Room for more. The smoke shop in town has more.'])}},
  birdbath:{l:'LOOK',f:()=>say(null,'A bird bath. A small red bird uses it like a hot tub. It has seen Marcus do it.')},flamingo:{l:'LOOK',f:()=>say(null,'A pink flamingo. Louie barked at it for an hour. Now they are friends.')},
  firepit:{l:'SIT BY THE FIRE',f:()=>{if(hour()<17){say(null,'The fire pit. It gets lit at sundown.');return}S.min+=30;P.sit={x:P.x,z:P.z};say(erinHome()?'ERIN':null,erinHome()?pick(["This is my favourite thing we own.","Stay out here a while. The house can wait."]):'You sit by the fire for a while. Louie sits closer.');if(!S.talked.firepit){S.talked.firepit=1;addHeart('ERIN',1)}}},
  gnome:{l:'LOOK',f:()=>say(null,pick(['A garden gnome. Marcus swears it moved.','The gnome stares at the grow tent. The gnome knows.']))},
  patiochair:{l:'SIT',f:()=>{P.sit={x:d.x,z:d.z};P.x=d.x;P.z=d.z;P.ang=(d.a||0)}},yardlights:{l:'LOOK',f:()=>say(null,'Yard lights. They come on at dusk. Erin says it feels like a cafe out here.')}}[d.k];
 choose(D.n,[use,{l:'MOVE IT',f:()=>lift({t:'decor',i:o.di})},{l:'TURN IT',f:()=>turnIt({t:'decor',i:o.di})},pickUp,{l:'LEAVE IT',f:()=>{}}]);};

/* ---------- paint and floors, room by room ---------- */
const ZONES=[['LIVING ROOM',0,4],['OFFICE',4,7.4],['BEDROOM',7.4,11]];
const PAINTS={cream:['CREAM','#d8c8a0','#f0e4c4'],sage:['SAGE','#a8b890','#d0dcc0'],sky:['SKY','#98b8d8','#c8e0f4'],peach:['PEACH','#e8b8a0','#f8dcc8'],lav:['LAVENDER','#b8a8d0','#dcd0f0'],night:['MIDNIGHT','#484868','#686890']};
const FLOORS={oak:['OAK','#8a5a34','#c08850'],pine:['PINE','#b88850','#e0b878'],checker:['CHECKER','#e8e0e8','#303038'],teal:['TEAL TILE','#408888','#68b0a8'],carpet:['CARPET','#806090','#a888b8']};
for(const k in PAINTS)if(k!=='cream')ITEMS['paint_'+k]={n:PAINTS[k][0]+' PAINT',c:PAINTS[k][1],desc:'Wall paint. Use it at home to paint a room.',use:it=>paintMenu(it,'paint',k)};
for(const k in FLOORS)if(k!=='oak')ITEMS['floor_'+k]={n:FLOORS[k][0]+' FLOOR',c:FLOORS[k][1],desc:'New flooring. Use it at home to redo a room.',use:it=>paintMenu(it,'floor',k)};
ITEMS.paint_cream={n:'CREAM PAINT',c:'#e8dcb8',desc:'The original wall colour. In case you miss it.',use:it=>paintMenu(it,'paint','cream')};ITEMS.floor_oak={n:'OAK FLOOR',c:'#a87048',desc:'The original floor. In case you miss it.',use:it=>paintMenu(it,'floor','oak')};
function paintMenu(it,kind,k){if(P.scene!=='in:home'){say(null,(kind==='paint'?'Paint':'Flooring')+' is for your house. Take it home.');return}
 choose(kind==='paint'?'PAINT WHICH ROOM?':'NEW FLOOR IN WHICH ROOM?',ZONES.map(([n],zi)=>({l:n,r:(kind==='paint'?PAINTS:FLOORS)[((kind==='paint'?S.paint:S.floors)||{})[zi]||(kind==='paint'?'cream':'oak')][0],f:()=>{take(it);const T=kind==='paint'?(S.paint||(S.paint={})):(S.floors||(S.floors={}));T[zi]=k;S.decorV=(S.decorV||0)+1;S.stats.reno=(S.stats.reno||0)+1;
  cut=mkCut([{cap:['',kind==='paint'?"Will and Erin paint the "+n.toLowerCase()+". Louie gets "+PAINTS[k][0].toLowerCase()+" on his tail.":"New "+FLOORS[k][0].toLowerCase()+" floor in the "+n.toLowerCase()+". Louie inspects every inch."],sc:'in:home',cam:t=>[ZONES[zi][1]+2+t*.1,2.2,6.2,ZONES[zi][1]+1.9,.8,2.4,48],stage:t=>{c3Person(ZONES[zi][1]+1.4,1,Math.PI,Object.assign({},WILL_LOOK,{arm:Math.abs(Math.sin(t*5))*.9}));if(!coop)c3Person(ZONES[zi][1]+2.6,1.1,Math.PI,Object.assign({},C3ERIN,{arm:Math.abs(Math.sin(t*5+1))*.9}));c3Dog(ZONES[zi][1]+2,2.6,.4,{y:0,sit:1,up:.2,band:DOGS[0].band})}},
   {cap:['ERIN',pick(["Okay. I love it. I love it. Do you love it?","It's so us. I don't know what that means. It's so us.","Marcus is going to say he could have done it faster. He could not."])],sc:'in:home',cam:t=>[ZONES[zi][1]+2,1.6,4.6,ZONES[zi][1]+2,1.2,.5,50]}],()=>{S.min+=60;addHeart('ERIN',1)})}})));}
function zoneOf(x){return x<4?0:x<7.4?1:2;}
function homeFloor(i,F1,F2){const zi=zoneOf(i+.5),k=(S.floors||{})[zi]||'oak';if(k==='oak')return false;const F=FLOORS[k];
 if(k==='checker'){for(let j=0;j<7;j++){const dark=(i+j)%2;c3Box(i,-.2,j,i+1,0,j+1,dark?F[2]:F[1],dark?c3Mix(F[2],'#ffffff',.1):'#ffffff')}return true}
 if(k==='carpet'){c3Box(i,-.2,0,i+1,0,7,F[1],F[2]);return true}c3Box(i,-.2,0,i+1,0,7,i%2?F[1]:c3Mix(F[1],'#000000',.06),i%2?F[2]:c3Mix(F[2],'#000000',.06));return true;}
function homeWalls(){const col=zi=>PAINTS[(S.paint||{})[zi]||'cream'];ZONES.forEach(([n,x0,x1],zi)=>{const c=col(zi);c3Box(zi===0?-.3:x0,0,-.3,zi===2?11.3:x1,3.3,0,c[1],c[2])});
 const L=col(0),Rr=col(2);c3Box(-.3,0,0,0,3.3,7,c3Mix(L[1],'#000000',.08),L[2]);c3Box(11,0,0,11.3,3.3,7,c3Mix(Rr[1],'#000000',.08),Rr[2]);}

/* ---------- the hardware store ---------- */
const HW=SHOPS.find(s=>s.id==='hardware');
for(const k of['sage','sky','peach','lav','night','cream'])HW.items.push({n:PAINTS[k][0]+' PAINT',p:k==='cream'?4:10,give:['paint_'+k,1]});
for(const k of['pine','checker','teal','carpet','oak'])HW.items.push({n:FLOORS[k][0]+' FLOOR',p:k==='oak'?4:15,give:['floor_'+k,1]});
for(const k of['birdbath','flamingo','gnome','patiochair','firepit','yardlights'])HW.items.push({n:DECOR[k].n,p:DECOR[k].p,give:[k,1]});
const KITS={gameroom:{n:'GAME ROOM',p:80},nook:{n:'DAB NOOK',p:50},shed:{n:'GARDEN SHED',p:60}};
for(const k in KITS)HW.items.push({n:KITS[k].n+' (MARCUS BUILDS)',p:KITS[k].p,kit:k,f:()=>orderKit(k)});
const ownedOf0=ownedOf;ownedOf=function(it){if(it.kit)return !!((S.built||{})[it.kit]||(S.kits||[]).includes(it.kit)||(S.build&&S.build.k===it.kit));return ownedOf0(it)};
function orderKit(k){(S.kits||(S.kits=[])).push(k);toast(KITS[k].n+' KIT BOUGHT. MARCUS BUILDS IT TOMORROW MORNING.');later(()=>{chatPost('MARCUS','bro the '+KITS[k].n.toLowerCase()+' kit??');chatPost('MARCUS','say less. tomorrow morning. i supervise myself')},900);}

/* ---------- Marcus builds it ---------- */
const SCHED_M0=SCHED.MARCUS;SCHED.MARCUS=(h,d)=>{if(S&&S.build&&S.build.day===d&&h>=9&&h<12)return S.build.k==='shed'?['out',4.6,-15.2]:['in:home',S.build.k==='nook'?7.4:8.4,S.build.k==='nook'?2.6:4.4];return SCHED_M0(h,d)};
on('day',()=>{if(S.build&&S.build.day<S.day)finishBuild();if(!S.build&&S.kits&&S.kits.length)S.build={k:S.kits.shift(),day:S.day};});
on('tick',()=>{if(S.build&&(S.build.day<S.day||(S.build.day===S.day&&hour()>=12)))finishBuild();});
function finishBuild(){const k=S.build.k;S.build=null;(S.built||(S.built={}))[k]=1;S.decorV=(S.decorV||0)+1;for(const k2 in ROOMS)if(k2.startsWith('home'))delete ROOMS[k2];
 if(k!=='shed')(S.decor||[]).forEach(d=>{if(!d.yard&&builtHits(d))give(d.k)});if(k!=='shed')S.decor=(S.decor||[]).filter(d=>d.yard||!builtHits(d));
 toast('MARCUS BUILT THE '+KITS[k].n+'!');chatPost('MARCUS',pick(['done. '+KITS[k].n.toLowerCase()+'. you are welcome','built it. no permits. dont ask','that '+KITS[k].n.toLowerCase()+' is a 10. i supervised me']));addHeart('MARCUS',1);}
const BUILT={gameroom:[['tv',10.45,4.9,Math.PI],['beanbag',8.7,4.2],['beanbag',8.7,5.5],['g_arcade',7.9,3.05]],nook:[['g_rigshelf',8.05,.32],['beanbag',7.85,1.75],['g_lamp',7.3,1.75],['g_lights',8,.06]]};
const BSZ={tv:[.6,1.9],beanbag:[.8,.8],g_arcade:[.8,.7],g_rigshelf:[1.2,.5],g_lamp:[.4,.4]};
const builtList=()=>Object.keys(BUILT).filter(k=>(S.built||{})[k]).flatMap(k=>BUILT[k]);
const builtHits=d=>{const D=DECOR[d.k];if(D.wall)return false;const [sw,sd]=fpOf(D.sz,d.a);return builtList().some(([k,x,z])=>{const s=BSZ[k];return s&&d.x+sw/2>x-s[0]/2&&d.x-sw/2<x+s[0]/2&&d.z+sd/2>z-s[1]/2&&d.z-sd/2<z+s[1]/2})};
on('room',(h,coll,night)=>{if(!h.home||!S)return;for(const [k,x,z,a] of builtList()){if(k==='g_arcade')decorMesh('arcade',x,z);else if(k==='g_rigshelf')decorMesh('rigshelf',x,z);else if(k==='g_lamp')decorMesh('lavalamp',x,z);else if(k==='g_lights')decorMesh('lights',x,z);else furn(k,x,z,a||0,h,night);const s=BSZ[k];if(s)coll.push([x-s[0]/2,z-s[1]/2,x+s[0]/2,z+s[1]/2])}});
on('objsIn',(h,out)=>{if(!h.home)return;for(const [k,x,z] of builtList()){const L={tv:'GAME ROOM TV',beanbag:'SIT',g_arcade:'PLAY KNOCKOUT',g_rigshelf:'LOOK AT THE RIGS'}[k];if(L)out.push({k:k==='tv'?'tv':k==='beanbag'?'beanbag':k,x,z,r:k==='tv'?1.3:1.1,label:L,h})}});
on('use',o=>{if(o.k==='g_arcade'){koStart('free');return true}if(o.k==='g_rigshelf'){nookMenu();return true}if(false){const own=['bubbler',...(S.owned||[]).filter(q=>q.startsWith('rig:')).map(q=>q.slice(4)).filter(q=>q!=='bubbler')];say(null,['The dab nook shelf: '+own.map(k=>RIGS[k].n).join(', ')+'.','Marcus built the shelf. Marcus put a sticker on it that says SEE ONE SEND ONE.']);return true}return false});
/* the garden shed, out back */
const SHED=[6.3,-15.4];
on('drawOut',near=>{if(!S||!(S.built||{}).shed||!near(SHED[0],SHED[1]))return;c3Push();c3T(SHED[0],0,SHED[1]);c3RY(-Q90);c3Box(-.8,0,-.65,.8,1.6,.65,'#6a8a58','#90b878');c3Cyl(4,1.2,0,1.6,2.3,'#5a3820','#8a5a34',0,1,.785);c3Box(-.35,0,.64,.35,1.3,.68,'#583018','#8a5a3a');c3Box(.4,.9,.64,.7,1.2,.68,'#88c8f0','#d0f0ff',.5);c3Box(-.75,0,.66,-.5,.5,.9,'#a06830');c3Pop();});
on('blocked',(x,z)=>!!(S&&(S.built||{}).shed&&Math.abs(x-SHED[0])<1+.3&&Math.abs(z-SHED[1])<1.1));
on('objsOut',out=>{if((S.built||{}).shed)out.push({k:'shed',x:SHED[0]-1.2,z:SHED[1],r:1.1,label:'GARDEN SHED',h:HB.home})});
on('use',o=>{if(o.k!=='shed')return false;if(!S.talked.shed){S.talked.shed=1;give('seed',2);give('treat',1);say(null,["The garden shed. Marcus labelled every shelf. One label says MARCUS'S SHELF. DO NOT.","Today's stash: +2 SEEDS, +1 DOG TREAT."])}else say(null,pick(["The shed smells like cut grass and Marcus's cologne.","A rake, a hose, and a cooler Marcus says is for emergencies."]));return true});

/* ---------- furniture on the phone, dropped off by Derek ---------- */
const PHONE_SHOP=()=>Object.keys(DECOR).map(k=>({k,n:DECOR[k].n,p:DECOR[k].p}));
function orderDecor(k){const D=DECOR[k];if(S.shek<D.p){SFX.back();toast('NOT ENOUGH SHEKELS');return}S.shek-=D.p;(S.orders||(S.orders=[])).push({k,at:S.min+90});SFX.ok();toast('ORDERED '+D.n+'. DEREK WILL BRING IT IN THE VAN.');}
on('tick',()=>{if(!S.orders||!S.orders.length)return;const h=hour();if(h<8||h>=23)return;const due=S.orders.filter(o=>o.at<=S.min);if(!due.length||cut||modalOn())return;S.orders=S.orders.filter(o=>o.at>S.min);
 due.forEach(o=>give(o.k));const names=due.map(o=>DECOR[o.k].n).join(', ');
 if(!S.talked.deliveryCut&&!S.seen.delivery){S.seen.delivery=1;S.talked.deliveryCut=1;const x0=VAN[0],x1=HB.home.x+3.2,mar=people('out').some(n=>n.id==='MARCUS')||truckHere()?1:2;
  cut=mkCut([{cap:['',"A delivery. Derek starts the van. The van has to go about forty feet."],env:h<18?'day':'gold',noVan:1,cam:t=>{const x=lerp(x0,x1,smooth(0,5,t));return[x+1,2,4.6,x,1,-3,46]},stage:t=>{const x=lerp(x0,x1,smooth(0,5,t));c3Van(mar,0,time,{pos:[x,VAN[1]+1.4,0]})}},
   {cap:['DEREK',"Package. For Will. I drive the van. Sometimes I drive it forty feet."],env:h<18?'day':'gold',noVan:1,cam:t=>[x1+2.6,1.6,1.8,x1-.6,1,VAN[1]+1.4,44],stage:t=>{c3Van(mar,0,time,{pos:[x1,VAN[1]+1.4,0]});c3Push();c3T(x1+1.6,0,VAN[1]+3);c3Box(-.3,0,-.25,.3,.45,.25,'#a87848','#c89868');c3Pop()}},
   ...(mar===1?[{cap:['MARCUS',"Bro, we're a delivery business now. FLOW PROS LOGISTICS. I supervise the box."],env:h<18?'day':'gold',noVan:1,cam:t=>[x1+2.6,1.6,1.8,x1-.6,1,VAN[1]+1.4,44],stage:t=>{c3Van(1,0,time,{pos:[x1,VAN[1]+1.4,0]})}}]:[])],()=>toast('DELIVERED: '+names+'. IT IS IN YOUR POCKET.'))}
 else{toast('DEREK DROPPED OFF: '+names+'. IN THE VAN. FORTY FEET.');SFX.ok()}});

/* ---------- neighbor favors, on the board at the Lantern ---------- */
const QBOARD=[-1.7,5.5];
const FAVORS=[{id:'planters',t:"Water Sav's planters",who:'SAV',touch:'planter'},{id:'bowls',t:"Fill Marcus's dog bowls",who:'MARCUS',touch:'bowls'},
 {id:'diesel',t:'Find Diesel. He wandered off.',who:'MARCUS',diesel:1},{id:'thorn',t:'Say goodnight to Thornback',who:'THORNBACK',talk:'THORNBACK',late:1},
 {id:'sprouts',t:'Pet 4 sprouts',who:'RANGER',buds:4},{id:'mow',t:'Mow your lawn',who:'ERIN',stat:'mows'},{id:'edge',t:'Edge the driveway',who:'ERIN',stat:'edges'},
 {id:'cook',t:'Cook something with Erin',who:'ERIN',stat:'cooks'},{id:'soda',t:'Bring Derek a soda',who:'DEREK',give:'soda'},{id:'berryR',t:'Bring Ranger some berries',who:'RANGER',give:'berry'},
 {id:'daisy',t:'Bring Erin a daisy',who:'ERIN',give:'daisy'},{id:'snackM',t:'Bring Marcus a snack',who:'MARCUS',give:'snack'},{id:'pie',t:'Bring Mama a slice of pie',who:'MAMA',give:'pie',visit:1},
 {id:'popcorn',t:'Bring Ruby some popcorn',who:'RUBY',give:'popcorn',visit:1},{id:'pancakeS',t:'Bring Sav some pancakes',who:'SAV',give:'pancakes'}];
function favorsToday(){if(S.qb&&S.qb.day===S.day)return S.qb.list;const pool=FAVORS.filter(f=>!f.visit||(visitDay(S.day)&&visitKind(S.day)==='home')).sort(()=>Math.random()-.5).slice(0,3);
 S.qb={day:S.day,list:pool.map(f=>({id:f.id,done:0,base:f.stat?(S.stats[f.stat]||0):0,n:0,pay:RI(8,14)}))};if(S.qb.list.some(q=>q.id==='diesel'))loseDiesel();return S.qb.list;}
const favorDef=id=>FAVORS.find(f=>f.id===id);
function favorDone(q){if(q.done)return;q.done=1;const f=favorDef(q.id);S.shek+=q.pay;addHeart(f.who,1);S.stats.favors=(S.stats.favors||0)+1;SFX.ok();toast('FAVOR DONE: '+f.t.toUpperCase()+'  +₪'+q.pay);
 if(S.qb.list.every(x=>x.done)&&!S.qb.bonus){S.qb.bonus=1;S.shek+=10;later(()=>toast('ALL THREE FAVORS. THE STREET OWES YOU ONE. +₪10'),1300)}}
const openFavors=()=>(S.qb&&S.qb.day===S.day?S.qb.list:[]).filter(q=>!q.done);
on('touch',o=>{for(const q of openFavors()){const f=favorDef(q.id);if(f.touch&&f.touch===o.k)favorDone(q)}});
on('give',(id,item)=>{for(const q of openFavors()){const f=favorDef(q.id);if(f.give===item&&f.who===id){take(item);favorDone(q);say(id,{SAV:"For me? Bro. Hydrate. ...Thank you.",DEREK:"...A soda. For the van. Thanks, man.",RANGER:"Fresh ones. You remembered.",ERIN:"Aw. Is this from the board? Doesn't matter. I love it.",MARCUS:"BRO. Snack delivery. You're on the team now.",MAMA:"Pie. Oh, thank God. Ruby, NO, that's Mama's pie.",RUBY:"MINE!"}[id]||'Thanks!');return true}}return false});
on('talk',id=>{for(const q of openFavors()){const f=favorDef(q.id);if(f.talk===id&&(!f.late||hour()>=17))favorDone(q)}});
on('bud',()=>{for(const q of openFavors()){const f=favorDef(q.id);if(f.buds&&++q.n>=f.buds)favorDone(q)}});
on('tick',()=>{for(const q of openFavors()){const f=favorDef(q.id);if(f.stat&&(S.stats[f.stat]||0)>q.base)favorDone(q)}});
const LOST=[[-27,4.2],[30.5,-1.2],[-5.5,12.2],[12,13.8],[-31.5,-2.4]];
function loseDiesel(){const d=dogs.find(q=>q.id==='diesel');if(!d)return;const p=pick(LOST);d.lost=1;d.scene='out';d.x=p[0];d.z=p[1];d.st='sit';}
on('dog',d=>{if(!d.lost)return false;d.lost=0;d.x=R(12,20);d.z=R(-18,-11);d.say={s:'r u f f .',t:2};SFX.bark(false);const q=openFavors().find(x=>x.id==='diesel');toast('FOUND DIESEL. HE WAS NOT LOST. HE WAS ON HIS WAY.');if(q)favorDone(q);return true});
on('load',()=>{if(S.qb&&S.qb.day===S.day&&S.qb.list.some(q=>q.id==='diesel'&&!q.done))loseDiesel()});
on('day',()=>{favorsToday()});
on('objsOut',out=>out.push({k:'qboard',x:QBOARD[0],z:QBOARD[1]+.5,r:1.2,label:'NEIGHBOR FAVORS'}));
on('use',o=>{if(o.k!=='qboard')return false;const L=favorsToday();choose('NEIGHBOR FAVORS  DAY '+S.day,L.map(q=>{const f=favorDef(q.id);return{l:f.t.toUpperCase(),r:q.done?'DONE':'₪'+q.pay,f:()=>{}}}).concat([{l:'OKAY',f:()=>{}}]));if(!S.talked.qboard){S.talked.qboard=1;later(()=>toast('FAVORS RESET EVERY MORNING'),300)}return true});
on('drawOut',near=>{if(!near(QBOARD[0],QBOARD[1]))return;c3Push();c3T(QBOARD[0],0,QBOARD[1]);for(const s of[-1,1])c3Box(s*.6-.05,0,-.05,s*.6+.05,1.6,.05,'#583018','#8a5a3a');c3Box(-.75,.8,-.06,.75,1.7,.04,'#8a5a34','#c89050');c3Box(-.78,1.7,-.1,.78,1.8,.1,'#5a3820','#8a5a34');
 const L=S&&S.qb&&S.qb.day===S.day?S.qb.list:[];for(let i=0;i<3;i++){const dn=L[i]&&L[i].done;c3Box(-.6+i*.42,1.02+(i%2)*.12,.04,-.3+i*.42,1.45+(i%2)*.12,.06,dn?'#90d890':['#f8e060','#f8a0c8','#a8d8ff'][i],dn?'#c0f0c0':'#ffffff');c3Box(-.47+i*.42,1.4+(i%2)*.12,.06,-.43+i*.42,1.44+(i%2)*.12,.08,'#e03040')}c3Pop();});
on('blocked',(x,z)=>Math.abs(x-QBOARD[0])<.95&&Math.abs(z-QBOARD[1])<.35);

/* ---------- the sprout house ---------- */
const SPH=[-2.75,-15.6];
SHOPS.find(s=>s.id==='nursery').items.push({n:'SPROUT HOUSE',p:25,kit:'sprouthouse',f:()=>{S.sproutHome=1;toast('YOU AND ERIN BUILD A LITTLE SPROUT HOUSE OUT BACK.');addHeart('ERIN',1)}});
const ownedOf1=ownedOf;ownedOf=function(it){if(it.kit==='sprouthouse')return !!S.sproutHome;return ownedOf1(it)};
const sproutNight=()=>{const h=hour();return h>=21||h<6.5};
on('drawOut',near=>{if(!S||!S.sproutHome||!near(SPH[0],SPH[1]))return;c3Push();c3T(SPH[0],0,SPH[1]);c3Box(-.3,0,-.25,.3,.42,.25,'#f0e0c0','#fff4e0');c3Cyl(8,.42,0,.42,.82,'#e04050','#f87080',0,1);for(let i=0;i<4;i++){c3Push();c3T(Math.cos(i*1.6)*.25,.6,Math.sin(i*1.6)*.25);c3Ball(.04,.04,.04,'#ffffff','#ffffff',4,2);c3Pop()}
 c3Box(-.1,0,.25,.1,.24,.27,'#583018','#8a5a3a');const nt=sproutNight();c3Box(.14,.22,.25,.24,.32,.27,nt?'#f8e060':'#88c8f0',nt?'#fff8a0':'#d0f0ff',nt?1:.3);c3Pop();
 if(sproutNight())for(let i=0;i<3;i++)c3Sprout(SPH[0]-.45+i*.45,SPH[1]+.7,i*2+1,{ang:0,hop:0});if(S.sproutGift)c3Push(),c3T(SPH[0]+.4,.08,SPH[1]+.45),c3Ball(.08,.08,.08,'#e83860','#f87090',5,2),c3Pop();});
on('blocked',(x,z)=>!!(S&&S.sproutHome&&Math.hypot(x-SPH[0],z-SPH[1])<.45));
on('objsOut',out=>{if(S.sproutHome)out.push({k:'sproutHouse',x:SPH[0]+.2,z:SPH[1]+.6,r:1,label:S.sproutGift?'SPROUT GIFT':'SPROUT HOUSE'})});
on('use',o=>{if(o.k!=='sproutHouse')return false;if(S.sproutGift){const it=S.sproutGift;S.sproutGift=0;give(it);SFX.pluck();toast('THE SPROUTS LEFT YOU A '+ITEMS[it].n);return true}
 say(null,sproutNight()?'Three sprouts are asleep in a row by the door. One is snoring. Sprouts can snore.':pick(['The sprout house. Tiny door, tiny window. The sprouts sleep here when they have been helping.','A sign on the door, in very small letters: HELPERS ONLY.']));return true});
on('day',()=>{if(S.sproutHome&&Math.random()<.7)S.sproutGift=pick(['berry','seed','berry','daisy'])});
on('overlay',()=>{if(!S.sproutHome||P.scene!=='out'||!sproutNight()||Math.hypot(P.x-SPH[0],P.z-SPH[1])>7)return;const q=proj(SPH[0],.9,SPH[1]+.7);if(q&&((time*1.5)|0)%2)text('z z',q[0]-6,q[1]-((time*6)%6),1,'#d8d4f8','#181020')});

/* ---------- loading: furniture moves, and Louie's bed ---------- */
on('load',()=>{const F=HB.home.furn;if(!HB.home.furn0)HB.home.furn0=F.map(f=>f.slice());F.forEach((f,i)=>{const o=HB.home.furn0[i];f[1]=o[1];f[2]=o[2];f[3]=o[3];delete f.lift});
 for(const i in S.fmove||{}){const f=F[i],m=S.fmove[i];if(f&&m){f[1]=m[0];f[2]=m[1];f[3]=m[2]}}for(const k in ROOMS)delete ROOMS[k];favorsToday();});
ACH.push(['INTERIOR DESIGN','Paint a room or change a floor',()=>(S.stats.reno||0)>=1,10],['GOOD NEIGHBOR','Do 10 neighbor favors',()=>(S.stats.favors||0)>=10,25],['MARCUS BUILT THIS','Get a room upgrade from Marcus',()=>Object.keys(S.built||{}).length>=1,20]);
