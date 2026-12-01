/* =====================================================================
   OUTDOOR CAT — THE WILD PLACES, THE BACK YARDS, THE FINDS, THE DEN
   THE WILD PLACES  Twelve cat spots out in the open ground between the
     streets, where nobody mows: the Cat Colony, the Old Orchard, the
     Community Garden, the Kids' Fort, the Junk Lot, the Hollow Oak, the
     Muddy Pond, the Campsite, the Wildflower Meadow, the Old Shed Ruins,
     the Bird Tree and the Rock Pile. Each has its own things to search and
     its own finds. A grey ? on the town map until you walk in; then it is
     yours, named, for good. Find all twelve for a badge.
   THE BACK YARDS  Behind a lot of houses now: a grill, a clothesline, a
     veggie patch, a woodpile, a kiddie pool, a pile of toys, a trampoline
     (search under it) or a chicken coop. Every one is searchable.
   SIX KINDS OF FIND  Everything you bring home is FOOD, SOFT, BUILD, TOY,
     SHINY or CURIO, with thirty-odd new things to find out there.
   THE FINDS BOOK  A fourth page of the stash: every kind of thing in the
     world, a note on each and where it turns up. The first time you bring
     one home it is researched (+XP). Research every thing of a kind and
     you get a collar in its colour.
   THE DEN  A cardboard fort in the corner of the yard, six rooms, each
     built up three times from one kind of find:
       PANTRY (FOOD)        more health
       NEST (SOFT)          sneak and stay still, and you nap and heal
       WORKBENCH (BUILD)    carry more
       TOY CHEST (TOY)      search faster
       SHINY SHELF (SHINY)  the Crow pays more
       CURIO CABINET (CURIO) buried things marked when you head out
     It never spends what a skill or an open mission still needs.
   ===================================================================== */
'use strict';
/* ---------------- six kinds of find ---------------- */
const FKINDS=[['food','FOOD','#e8964a'],['soft','SOFT','#e8a8d8'],['build','BUILD','#c8925a'],['toy','TOY','#58c8f8'],['shiny','SHINY','#f8e070'],['curio','CURIO','#b090f0']];
Object.assign(ITEMS,{
 apple:{n:'FALLEN APPLE',v:6,r:0,c:'#e8483a',k:'food',d:'Bruised on one side. The good side is very good.'},
 honey:{n:'HONEY JAR',v:24,r:1,c:'#f0b030',k:'food',d:'Sticky. Worth it. The bees do not agree.'},
 hotdog:{n:'HOT DOG',v:12,r:0,c:'#d8704a',k:'food',d:'Fell through the grill. Finders keepers.'},
 carrot:{n:'GARDEN CARROT',v:7,r:0,c:'#f08a30',k:'food',d:'Cats do not eat carrots. Louie does.'},
 egg:{n:'BROWN EGG',v:10,r:0,c:'#d8b890',k:'food',d:'Carry it gently. Very gently.'},
 berries:{n:'WILD BERRIES',v:6,r:0,c:'#8a3ab0',k:'food',d:'Ranger says these ones are fine.'},
 cheese:{n:'CHEESE RIND',v:9,r:0,c:'#f8d860',k:'food',d:'The best part, and everyone throws it away.'},
 jerky:{n:'CAMP JERKY',v:22,r:1,c:'#8a4a2a',k:'food',d:'Salty, chewy, and a whole bag of it.'},
 wool:{n:'WOOL SCRAP',v:7,r:0,c:'#e8e0d8',k:'soft',d:'From a sweater that lost an argument with a fence.'},
 fluff:{n:'PILLOW FLUFF',v:6,r:0,c:'#f8f8ff',k:'soft',d:'Like a cloud you can carry.'},
 flannel:{n:'FLANNEL SHIRT',v:20,r:1,c:'#c84a4a',k:'soft',d:'Smells like campfire and dad.'},
 quilt:{n:'QUILT SQUARE',v:26,r:1,c:'#e8a040',k:'soft',d:'Somebody\'s grandma made this. You can tell.'},
 moss:{n:'SOFT MOSS',v:5,r:0,c:'#5aa848',k:'soft',d:'A green pillow that grows on rocks.'},
 twigs:{n:'TWIGS',v:4,r:0,c:'#8a6a40',k:'build',d:'A bundle. Good for building. Good for chewing.'},
 cardboard:{n:'CARDBOARD',v:6,r:0,c:'#c8a070',k:'build',d:'The finest building material known to cats.'},
 nails:{n:'BENT NAILS',v:8,r:0,c:'#8a8a98',k:'build',d:'Rusty, crooked, and still useful.'},
 cork:{n:'CORK',v:5,r:0,c:'#d8b070',k:'build',d:'Bounces wrong. Floats right.'},
 plank:{n:'SMALL PLANK',v:16,r:1,c:'#b07a48',k:'build',d:'A good flat board. Very hard to carry in a mouth.'},
 tarp:{n:'BLUE TARP',v:18,r:1,c:'#3a6ad8',k:'build',d:'Crinkly. Loud. Waterproof. Every fort needs one.'},
 pinecone:{n:'PINE CONE',v:5,r:0,c:'#a8784a',k:'toy',d:'Bat it once and it never rolls straight.'},
 bouncy:{n:'BOUNCY BALL',v:14,r:1,c:'#f04ab0',k:'toy',d:'Bounces higher than the fence. Ask how you know.'},
 toycar:{n:'TOY CAR',v:15,r:1,c:'#e83a3a',k:'toy',d:'Red, fast, and missing one wheel.'},
 kazoo:{n:'KAZOO',v:12,r:1,c:'#f8c830',k:'toy',d:'Makes the worst sound. You love it.'},
 comic:{n:'COMIC BOOK',v:18,r:1,c:'#58a8f8',k:'toy',d:'Issue 1 of CAPTAIN WHISKERS. Somebody wants it back.'},
 seaglass:{n:'SEA GLASS',v:20,r:1,c:'#7ad8c8',k:'shiny',d:'There is no sea. It is a mystery.'},
 bead:{n:'GLASS BEAD',v:10,r:0,c:'#f87ac8',k:'shiny',d:'From a bracelet that came apart at the playground.'},
 foil:{n:'FOIL BALL',v:6,r:0,c:'#e0e4ec',k:'shiny',d:'Shiny on every side. A perfect thing.'},
 medal:{n:'OLD MEDAL',v:55,r:2,c:'#e8b838',k:'shiny',d:'FIRST PLACE, FAIRLOOK GROVE PIE CONTEST. Marcus will have questions.'},
 fossil:{n:'FOSSIL SNAIL',v:48,r:2,c:'#c8b8a0',k:'curio',d:'A snail made of stone. Older than every house in town.'},
 arrowhead:{n:'STONE ARROWHEAD',v:60,r:2,c:'#7a6a60',k:'curio',d:'Somebody made this by hand, a very long time ago.'},
 oldphoto:{n:'OLD PHOTO',v:24,r:1,c:'#d8c8a8',k:'curio',d:'The town when it was all cow field. The Elder is in it, young.'},
 compass:{n:'BRASS COMPASS',v:50,r:2,c:'#c8a040',k:'curio',d:'Points home. No it does not. Yes it does.'},
 geode:{n:'GEODE',v:52,r:2,c:'#a070e0',k:'curio',d:'A plain rock with a purple room inside.'},
 skull:{n:'BIRD SKULL',v:30,r:1,c:'#f0ece0',k:'curio',d:'Tiny and perfect. You did not do this one.'}});
/* what kind every older find is */
{const K={food:'bones acorn tuna wing mouse rat chicken baguette fish',soft:'string feather yarn hairtie sock',build:'band rope screw tape pencil',
  toy:'catnip marble toymouse plush',shiny:'cap key spoon tag scale ring coin button earring watch shades',curio:'snowglobe mixtape'};
 for(const k in K)for(const id of K[k].split(' '))if(ITEMS[id])ITEMS[id].k=k}
const fCat=id=>(ITEMS[id]&&ITEMS[id].k)||'curio';
const fListed=id=>{const I=ITEMS[id];return I&&!I.q&&!I.tr&&!I.lf};
const fCatalog=()=>Object.keys(ITEMS).filter(fListed);

/* ---------------- what you search out there ---------------- */
Object.assign(CONT,{
 apples:{n:'FALLEN APPLES',t:1.2,n0:1,n1:2,table:[['apple',7],['twigs',2],['berries',1]]},
 hive:{n:'OLD BEEHIVE',t:2.4,loud:1,n0:1,n1:1,table:[['honey',6],['cork',1]]},
 carshell:{n:'RUSTY CAR',t:2.2,n0:1,n1:2,table:[['coin',4],['shades',2],['key',2],['compass',1],['oldphoto',1],['foil',2]]},
 junk:{n:'JUNK PILE',t:2,n0:1,n1:2,table:[['nails',5],['plank',3],['cardboard',4],['cork',2],['tarp',2],['foil',2],['screw',2]]},
 colbowl:{n:'COLONY FOOD BOWLS',t:1.2,n0:1,n1:2,table:[['tuna',3],['cheese',3],['fish',2],['bones',3],['egg',1]]},
 colbox:{n:'SHELTER BOX',t:1.4,n0:1,n1:2,table:[['fluff',4],['wool',3],['flannel',1],['quilt',1],['feather',2]]},
 gbed:{n:'RAISED BED',t:1.6,n0:1,n1:2,table:[['carrot',5],['berries',4],['moss',2],['twigs',2]]},
 gshed:{n:'TOOL SHED',t:2,n0:1,n1:2,table:[['nails',4],['twigs',2],['tarp',2],['plank',2],['tape',2],['wool',1]]},
 kidstash:{n:"KIDS' STASH",t:1.6,n0:1,n1:2,table:[['comic',4],['toycar',3],['kazoo',2],['bouncy',3],['marble',3],['foil',2]]},
 clubbox:{n:'CLUB BOX',t:1.8,n0:1,n1:2,table:[['comic',3],['bead',3],['medal',.6],['compass',.5],['kazoo',2]]},
 reeds:{n:'CATTAILS',t:1.6,n0:1,n1:2,table:[['feather',4],['cork',3],['seaglass',2],['fossil',.5]]},
 mudbank:{n:'MUDDY BANK',t:2.2,n0:1,n1:1,table:[['arrowhead',1],['seaglass',3],['bones',3],['fossil',1],['scale',1]]},
 hollow:{n:'HOLLOW IN THE OAK',t:2,n0:1,n1:3,table:[['acorn',6],['pinecone',4],['bead',2],['ring',.5],['medal',.5],['foil',2]]},
 cooler:{n:'CAMP COOLER',t:1.8,n0:1,n1:2,table:[['hotdog',4],['jerky',3],['cheese',3],['egg',2]]},
 tent:{n:'THE TENT',t:2,n0:1,n1:2,table:[['flannel',3],['quilt',2],['fluff',3],['compass',1],['comic',1]]},
 trunk:{n:'OLD TRUNK',t:2.8,loud:1,n0:2,n1:2,table:[['oldphoto',3],['medal',2],['quilt',2],['compass',1],['snowglobe',1],['watch',.5]]},
 boards:{n:'FALLEN BOARDS',t:1.8,n0:1,n1:2,table:[['plank',4],['nails',4],['mouse',1],['skull',.6]]},
 flowers:{n:'WILDFLOWERS',t:1.2,n0:1,n1:2,table:[['moss',3],['feather',2],['berries',3],['bead',1]]},
 mossrock:{n:'MOSSY ROCK',t:2,n0:1,n1:1,table:[['fossil',2],['geode',1],['arrowhead',1],['moss',3],['pinecone',2]]},
 bignest:{n:'FALLEN NEST',t:2,n0:1,n1:2,table:[['feather',5],['foil',3],['bead',3],['ring',.5],['earring',.5],['button',2],['skull',.5]]},
 rocks:{n:'ROCK PILE',t:2.4,n0:1,n1:1,table:[['geode',2],['fossil',2],['arrowhead',1.2],['seaglass',2],['moss',1]]},
 /* the back yards */
 grill:{n:'BACKYARD GRILL',t:1.6,n0:1,n1:1,table:[['hotdog',4],['wing',3],['cheese',2],['foil',3],['cork',1]]},
 clothes:{n:'CLOTHESLINE',t:1.4,n0:1,n1:1,table:[['sock',5],['hairtie',3],['flannel',2],['wool',2],['fluff',1]]},
 veg:{n:'VEGGIE PATCH',t:1.6,n0:1,n1:2,table:[['carrot',5],['berries',3],['moss',2],['twigs',2]]},
 wood:{n:'WOODPILE',t:1.8,n0:1,n1:1,table:[['twigs',5],['plank',2],['nails',2],['mouse',2],['fossil',.3]]},
 kpool:{n:'KIDDIE POOL',t:1.4,n0:1,n1:1,table:[['bouncy',3],['toycar',2],['marble',2],['seaglass',1],['band',2]]},
 toys:{n:'TOY PILE',t:1.6,n0:1,n1:2,table:[['toycar',3],['kazoo',2],['comic',2],['bouncy',3],['toymouse',1]]},
 tramp:{n:'UNDER THE TRAMPOLINE',t:1.8,n0:1,n1:1,table:[['coin',3],['bouncy',2],['hairtie',2],['earring',.5],['foil',2]]},
 coop:{n:'CHICKEN COOP',t:2,loud:1,n0:1,n1:2,table:[['egg',5],['feather',4]]}});

/* ---------------- finding the open ground ---------------- */
/* the wild places, in order, nearest home first */
const WILDS=[
 {id:'colony',n:'THE CAT COLONY',c:'#f0a860',d:'Cardboard shelters and full bowls. The colony cats let you rest here once a trip.'},
 {id:'orchard',n:'THE OLD ORCHARD',c:'#e8483a',d:'Apple trees from when this was all farms. Mind the beehive.'},
 {id:'garden',n:'THE COMMUNITY GARDEN',c:'#68c050',d:'Raised beds, a scarecrow, and a tool shed nobody locks.'},
 {id:'fort',n:"THE KIDS' FORT",c:'#58a8f8',d:'A platform up an old tree, a tire swing, and a club box. Members only. You are a member now.'},
 {id:'junk',n:'THE JUNK LOT',c:'#a89070',d:'A rusty car with no wheels and a lot of piles. Raccoons like it too.'},
 {id:'oak',n:'THE HOLLOW OAK',c:'#8a6a40',d:'The biggest tree in town, hollow at the bottom. The squirrels keep their savings in it.'},
 {id:'pond',n:'THE MUDDY POND',c:'#58a8c8',d:'Cattails and a mud bank. Old things wash up. So does a goose.'},
 {id:'camp',n:'THE CAMPSITE',c:'#e86a3a',d:'A tent, a fire ring and a cooler. Somebody comes back on weekends.'},
 {id:'meadow',n:'THE WILDFLOWER MEADOW',c:'#f070c8',d:'Flowers to your ears and butterflies. Look under the mossy rock.'},
 {id:'ruins',n:'THE OLD SHED RUINS',c:'#8a8070',d:'Four broken walls and an old trunk. A skunk lives here. It was here first.'},
 {id:'birdtree',n:'THE BIRD TREE',c:'#c8c8d8',d:'A tall dead tree full of nests. Sometimes one falls.'},
 {id:'rockpile',n:'THE ROCK PILE',c:'#a0a0a8',d:'Boulders from when they dug the highway. Crack-open rocks inside.'}];
function wildSpots(M){const G=40,cw=Math.ceil(M.w/G),ch=Math.ceil(M.h/G),busy=new Uint8Array(cw*ch);
 for(let r=0;r<ch;r++)for(let c=0;c<cw;c++)if(M.cell(c*G+20,r*G+20)!==0)busy[r*cw+c]=1;
 const mark=(x0,y0,x1,y1)=>{for(let y=Math.max(0,Math.floor(y0/G));y<=Math.min(ch-1,Math.floor(y1/G));y++)for(let x=Math.max(0,Math.floor(x0/G));x<=Math.min(cw-1,Math.floor(x1/G));x++)busy[y*cw+x]=1};
 for(const h of M.H||[])mark(h.x,h.y,h.x+h.w,h.y+h.h);for(const s of M.solids)if(s.w*s.h<40000)mark(s.x,s.y,s.x+s.w,s.y+s.h);
 const D=new Float32Array(cw*ch).fill(1e9);for(let i=0;i<D.length;i++)if(busy[i])D[i]=0;
 for(let r=0;r<ch;r++)for(let c=0;c<cw;c++){const i=r*cw+c;if(c>0)D[i]=Math.min(D[i],D[i-1]+1);if(r>0){D[i]=Math.min(D[i],D[i-cw]+1);if(c>0)D[i]=Math.min(D[i],D[i-cw-1]+1.414);if(c<cw-1)D[i]=Math.min(D[i],D[i-cw+1]+1.414)}}
 for(let r=ch-1;r>=0;r--)for(let c=cw-1;c>=0;c--){const i=r*cw+c;if(c<cw-1)D[i]=Math.min(D[i],D[i+1]+1);if(r<ch-1){D[i]=Math.min(D[i],D[i+cw]+1);if(c<cw-1)D[i]=Math.min(D[i],D[i+cw+1]+1.414);if(c>0)D[i]=Math.min(D[i],D[i+cw-1]+1.414)}}
 const P=nbPlaces(M),avoid=Object.values(P).filter(p=>Array.isArray(p)&&p.length>=2);if(M.site)avoid.push([M.site.x+M.site.w/2,M.site.y+M.site.h/2]);
 const L=[];for(let i=0;i<D.length;i++)if(D[i]*G>=170)L.push(i);L.sort((a,b)=>D[b]-D[a]);const pick=[];
 for(const i of L){const x=(i%cw)*G+20,y=((i/cw)|0)*G+20,R0=D[i]*G;if(x<300||y<300||x>M.w-300||y>M.h-300||Math.hypot(x-M.home.x,y-M.home.y)<600)continue;
  if(avoid.some(p=>Math.hypot(p[0]-x,p[1]-y)<400)||pick.some(p=>Math.hypot(p.x-x,p.y-y)<1100))continue;pick.push({x,y,R:Math.min(230,R0-50)})}
 pick.sort((a,b)=>Math.hypot(a.x-M.home.x,a.y-M.home.y)-Math.hypot(b.x-M.home.x,b.y-M.home.y));return pick.slice(0,WILDS.length)}

/* ---------------- building them ---------------- */
function wildBuild(M){const S=wildSpots(M),rnd=seeded(77);M.wilds=[];
 S.forEach((s,i)=>{const W=WILDS[i],x=s.x,y=s.y,R=s.R,P={id:W.id,x,y,R,cats:[],flutter:[]};M.wilds.push(P);
  const box=(dx,dy,w,h)=>solid(M,x+dx-w/2,y+dy-h/2,w,h),C=(k,dx,dy)=>cont(M,k,x+dx,y+dy),op=f=>opAt(M,x,y,b=>f(b,x,y));
  /* the ground: a worn patch, and a few wild trees round the edge */
  op(b=>{for(let k=0;k<5;k++){const a=k*1.3,d=R*.35*(.5+(k%3)*.3),rr=14+(k%3)*6;b.cyl(x+Math.cos(a)*d,.05,y+Math.sin(a)*d,rr,rr,.06,14,'#6e9a42','#7aa44a')}});
  for(let k=0;k<6;k++){const a=k*1.05+rnd(),d=R*(.92+rnd()*.12),tx=x+Math.cos(a)*d,ty=y+Math.sin(a)*d;if(M.cell(tx,ty)===0&&!mapBlocked(M,tx,ty,14))tree(M,tx,ty,.9+rnd()*.5,rnd()<.4)}
  WBUILD[W.id](M,P,{box,C,op,x,y,R,rnd})});
 mapIndex(M)}
/* each place's look and what is in it (local d = R/200 so the small ones still fit) */
const WBUILD={
 colony(M,P,{box,C,op,x,y,R}){const d=R/200;
  const sh=[[-60,-40],[50,-50],[-40,50],[70,40]].map(p=>[p[0]*d,p[1]*d]);
  op(b=>{for(const[u,v]of sh){b.box(x+u,7,y+v,20,14,16,'#c8a070','#e0bc88');b.box(x+u,7,y+v+8.2,9,9,.4,'#3a2a1a');b.box(x+u,14.8,y+v,22,1.4,18,'#3a6ad8','#4a7ae8')}
   b.cyl(x,.1,y,10,10,.2,10,'#b0a890');for(let k=0;k<3;k++)b.cyl(x-6+k*6,1.2,y+12,3,2.4,2.4,8,'#5a6ac0','#8a9ae0')});
  for(const[u,v]of sh)box(u,v,20,16);C('colbowl',0,12);C('colbowl',-14,-6);C('colbox',sh[0][0]+20,sh[0][1]);C('colbox',sh[3][0]-20,sh[3][1]);
  P.cats=[[-24,20,1.2],[28,14,-1.8],[6,-28,3],[-50,-6,.4],[46,-16,-2.6]].map(c=>({x:x+c[0]*d,y:y+c[1]*d,yaw:c[2]}))},
 orchard(M,P,{box,C,op,x,y,R}){const d=R/200,T=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)T.push([i*62*d+(j%2)*8,j*58*d]);
  op(b=>{for(const[u,v]of T){b.cyl(x+u,0,y+v,3.6,2.8,16,6,'#5a3a20','#7a5230');b.sph(x+u,24,y+v,15,12,15,8,5,'#2a7a30','#4aa040');for(let k=0;k<6;k++)b.sph(x+u+Math.cos(k)*12,20+(k%3)*4,y+v+Math.sin(k)*12,1.8,1.8,1.8,5,3,'#e8483a','#ff6a5a')}
   b.box(x+R*.62,4,y,10,8,10,'#e8d8a0');b.box(x+R*.62,9,y,11,2,11,'#c8a860');b.box(x+R*.62,4,y+5.2,3,1.4,.3,'#3a2a10')});
  for(const[u,v]of T)box(u,v,8,8);C('apples',T[0][0]+16,T[0][1]+14);C('apples',T[4][0]+16,T[4][1]+14);C('apples',T[8][0]-16,T[8][1]-14);C('hive',R*.62-16,0);
  for(const[u,v]of[[T[1][0]+20,T[1][1]],[T[7][0]-20,T[7][1]]])spawn(M,'squirrel',x+u,y+v)},
 garden(M,P,{box,C,op,x,y,R}){const d=R/200,B=[];for(let i=0;i<3;i++)for(let j=0;j<2;j++)B.push([(i-1)*54*d,(j?1:-1)*34*d]);
  op(b=>{for(const[u,v]of B){b.box(x+u,3,y+v,34,6,18,'#8a5a38','#a87a48');b.box(x+u,6.2,y+v,30,.6,14,'#4a3020');for(let k=0;k<5;k++)b.sph(x+u-12+k*6,8,y+v+((k%2)?3:-3),2.6,3,2.6,6,3,k%2?'#3a9a3a':'#58b848')}
   const sx=x,sy=y-R*.55;b.box(sx,9,sy,1.6,18,1.6,'#6a4a30');b.box(sx,14,sy,14,1.4,1.4,'#6a4a30');b.box(sx,13,sy,8,8,4,'#c84a4a');b.sph(sx,20,sy,3.6,3.6,3.6,6,4,'#e8d090');b.cyl(sx,23,sy,6,1,4,8,'#c8a040','#e8c060');
   const hx=x+R*.6,hy=y+R*.3;b.box(hx,10,hy,24,20,20,'#7a8a5a','#8a9a6a');b.box(hx,22,hy,28,4,24,'#5a4a3a');b.box(hx-12.2,8,hy,.4,14,8,'#4a3a2a')});
  for(const[u,v]of B)solid(M,x+u-17,y+v-9,34,18,true);box(0,-R*.55,6,4);box(R*.6,R*.3,24,20);
  C('gbed',B[0][0],B[0][1]+16);C('gbed',B[2][0],B[2][1]+16);C('gbed',B[5][0],B[5][1]-16);C('gshed',R*.6-20,R*.3);spawn(M,'crow',x-R*.4,y+R*.5);spawn(M,'crow',x+R*.2,y-R*.6)},
 fort(M,P,{box,C,op,x,y,R}){const d=R/200;
  op(b=>{b.cyl(x,0,y,8,6,48,8,'#5a3a20','#7a5230');b.sph(x,58,y,34,20,34,9,5,'#2a6a2a','#48a040');b.box(x,26,y+6,40,2,30,'#a87a48','#c8946a');
   for(const[u,v]of[[-19,-8],[19,-8],[-19,20],[19,20]])b.box(x+u,13,y+v,2,26,2,'#6a4a30');b.box(x,30,y-8,40,6,1.4,'#a87a48');b.box(x,36,y+6,44,1.6,32,'#3a6ad8','#4a7ae8');
   for(let k=0;k<6;k++)b.box(x+24,4+k*4,y+22,8,1,1,'#8a6a40');b.box(x+20,12,y+22,1,26,1,'#6a4a30');b.box(x+28,12,y+22,1,26,1,'#6a4a30');
   const tx=x-46*d,ty=y+30*d;b.box(tx,24,ty,1,22,1,'#d8d0b0');b.cyl(tx,8,ty,7,7,3,10,'#2a2a30','#3a3a40')});
  box(0,0,16,16);C('kidstash',30,30);C('kidstash',-30,-26);C('clubbox',0,34)},
 junk(M,P,{box,C,op,x,y,R}){const d=R/200;
  op(b=>{b.box(x,7,y,44,10,22,'#8a5a3a','#a86a40');b.box(x-2,15,y,26,8,20,'#7a4a30','#9a5a38');b.box(x-2,15,y,24.4,6,20.4,'#3a4a5a');b.box(x+22.4,8,y,.6,4,16,'#c8c8b8');
   for(const[u,v]of[[-14,-12],[14,-12],[-14,12],[14,12]])b.box(x+u,3,y+v,6,3,2,'#5a3a2a');
   for(const[u,v]of[[-80*d,-50*d],[70*d,60*d],[-70*d,70*d]]){for(let k=0;k<3;k++)b.cyl(x+u,k*4,y+v,7,7,3.6,10,'#2a2a30','#3a3a40')}
   for(const[u,v,c]of[[60*d,-60*d,'#b0b0a8'],[-20*d,80*d,'#c8a070'],[90*d,10*d,'#8a8a98']])b.sph(x+u,3,y+v,16,6,12,7,4,c,'#d0c8b0');
   b.box(x-90*d,12,y+5,10,24,9,'#e8e8e0','#f8f8f0')});
  box(0,0,44,22);for(const[u,v]of[[-80*d,-50*d],[70*d,60*d],[-70*d,70*d]])box(u,v,14,14);box(-90*d,5,10,9);
  C('carshell',0,18);C('junk',60*d,-60*d+18);C('junk',-20*d,80*d-18);C('junk',90*d-20,10*d);spawn(M,'raccoon',x+40*d,y-30*d);spawn(M,'alleycat',x-50*d,y+20*d)},
 oak(M,P,{box,C,op,x,y,R}){
  op(b=>{b.cyl(x,0,y,22,15,60,10,'#4a3018','#6a4828');b.box(x,8,y+19,14,14,4,'#1a1008');for(let k=0;k<5;k++){const a=k*1.26;b.cyl(x+Math.cos(a)*22,0,y+Math.sin(a)*22,6,1,5,6,'#4a3018')}
   b.sph(x,78,y,62,30,62,10,6,'#1e5a24','#3a8a30');b.sph(x+34,66,y+20,32,18,32,8,5,'#22622a','#44983a');b.sph(x-30,68,y-26,34,18,34,8,5,'#1e5a24','#3a8a30')});
  box(0,0,40,40);C('hollow',0,30);C('flowers',-R*.5,R*.35);for(let k=0;k<3;k++)spawn(M,'squirrel',x+Math.cos(k*2)*R*.6,y+Math.sin(k*2)*R*.6)},
 pond(M,P,{box,C,op,x,y,R}){const d=R/200,pr=70*d;
  op(b=>{b.cyl(x,.04,y,pr+10,pr+10,.1,16,'#5a4a30');b.cyl(x,.14,y,pr,pr,.1,16,'#3a7aa8','#4a8ab8');
   for(let k=0;k<22;k++){const a=k*.29+(k%2)*.6,rr=pr+4+(k%4)*3;if(a>4.6)continue;b.box(x+Math.cos(a)*rr,7,y+Math.sin(a)*rr,1,14,1,'#5a8a30');b.box(x+Math.cos(a)*rr,14,y+Math.sin(a)*rr,2,4,2,'#6a4020')}
   for(const[u,v]of[[-20,-10],[18,14],[4,-26]])b.cyl(x+u*d,.26,y+v*d,7,7,.1,8,'#4a9a40')});
  P.water={x,y,r:pr};C('reeds',Math.cos(1)*(pr+18),Math.sin(1)*(pr+18));C('reeds',Math.cos(3)*(pr+18),Math.sin(3)*(pr+18));C('mudbank',Math.cos(5.2)*(pr+14),Math.sin(5.2)*(pr+14));spawn(M,'goose',x+pr+40,y-20)},
 camp(M,P,{box,C,op,x,y,R}){const d=R/200;
  op(b=>{const tx=x-40*d,ty=y-20*d;b.box(tx,8,ty,30,16,22,'#e86a3a');b.box(tx,17,ty,32,2,4,'#c84a2a');b.box(tx,6,ty+11.2,8,12,.4,'#3a1a10');
   b.cyl(x+20*d,0,y+20*d,10,10,2,10,'#6a6a70','#8a8a90');for(let k=0;k<4;k++)b.box(x+20*d+Math.cos(k*.8)*3,2.4,y+20*d+Math.sin(k*.8)*3,8,1.6,1.6,'#5a3a20');
   for(const[u,v,r]of[[50,30,0],[20,55,1.4],[-10,40,.8]])b.box(x+u*d,3,y+v*d,r?6:20,6,r?20:6,'#6a4828','#8a6038');
   b.box(x+60*d,5,y-30*d,16,10,10,'#3a8ae8','#f8f8f8')});
  box(-40*d,-20*d,30,22);C('tent',-40*d,-20*d+20);C('cooler',60*d,-30*d+14);P.fire={x:x+20*d,y:y+20*d}},
 meadow(M,P,{box,C,op,x,y,R}){const cols=['#f070c8','#f8e070','#ffffff','#b090f0','#ff8a5a'];
  op(b=>{for(let k=0;k<170;k++){const a=k*2.399,rr=R*.9*Math.sqrt((k+.5)/170),fx=x+Math.cos(a)*rr,fy=y+Math.sin(a)*rr,h=4+(k%4)*1.5;b.box(fx,h/2,fy,1,h,1,'#4a9a3a');b.box(fx,h+.6,fy,4,2,4,cols[k%5]);if(k%3===0)b.box(fx+3,3,fy+2,1.6,6,1.6,'#5aa848')}
   b.sph(x+R*.3,4,y-R*.2,14,8,11,8,4,'#7a7a80','#5aa848')});
  box(R*.3,-R*.2,24,18);C('flowers',-R*.4,R*.1);C('flowers',R*.1,R*.5);C('flowers',-R*.1,-R*.5);C('mossrock',R*.3,-R*.2+16);
  P.flutter=Array.from({length:7},(_,k)=>({x:x+Math.cos(k*1.7)*R*.5,y:y+Math.sin(k*1.7)*R*.5,c:cols[k%5],p:k}))},
 ruins(M,P,{box,C,op,x,y,R}){
  op(b=>{b.box(x,.2,y,60,.4,50,'#6a5a48');b.box(x-30,10,y,3,20,50,'#7a6a58','#8a7a68');b.box(x+10,14,y-25,40,28,3,'#7a6a58','#8a7a68');b.box(x+30,5,y+10,3,10,30,'#6a5a48','#7a6a58');
   for(let k=0;k<5;k++)b.box(x-14+k*8,1.4+(k%2)*1.4,y+20-k*3,22,1.4,4,'#8a7a60');b.box(x+4,18,y-10,44,1.4,3,'#5a4a38')});
  solid(M,x-31.5,y-25,3,50);solid(M,x-10,y-26.5,40,3);solid(M,x+28.5,y-5,3,30);C('trunk',-8,-8);C('boards',8,20);C('boards',-50,30);spawn(M,'skunk',x+60,y+30)},
 birdtree(M,P,{box,C,op,x,y,R}){
  op(b=>{b.cyl(x,0,y,9,5,90,8,'#8a8070','#a89a88');for(const[a,h,l]of[[.4,50,30],[2.2,62,26],[3.9,74,22],[5.2,40,24]]){b.xf(x,h,y,0,a,.9);b.cyl(0,0,0,2.6,1,l,6,'#8a8070');b.rst();
    b.sph(x+Math.cos(a)*l*.7,h+l*.5,y-Math.sin(a)*l*.7,6,3,6,7,3,'#6a4a28','#8a6a38')}
   b.sph(x,92,y,8,4,8,7,3,'#6a4a28','#8a6a38')});
  box(0,0,16,16);C('bignest',20,18);C('feeder',-26,12);for(let k=0;k<3;k++)spawn(M,'crow',x+Math.cos(k*2.1)*R*.5,y+Math.sin(k*2.1)*R*.5)},
 rockpile(M,P,{box,C,op,x,y,R}){const d=R/200,Bs=[[-30,-20,22],[20,-30,18],[34,22,26],[-24,34,16],[0,0,14],[-60,10,12],[60,-6,12]].map(q=>[q[0]*d*1.3,q[1]*d*1.3,q[2]]);
  op(b=>{for(const[u,v,s]of Bs)b.sph(x+u,s*.45,y+v,s,s*.75,s*.9,8,5,'#8a8a90','#b0b0b8')});
  for(const[u,v,s]of Bs)box(u,v,s*1.5,s*1.4);C('rocks',Bs[4][0]+18,Bs[4][1]+16);C('rocks',Bs[2][0]-30,Bs[2][1]);C('mossrock',Bs[0][0],Bs[0][1]+26);spawn(M,'squirrel',x+R*.5,y+R*.5)}};

/* ---------------- the back yards ---------------- */
const YARDS=['grill','clothes','veg','wood','kpool','toys','tramp','coop'];
function yardBuild(M){const rnd=seeded(909),H=(M.H||[]).filter(h=>h.kind==='house'&&h!==M.homeH&&h!==M.marH),near=[];let n=0;
 const TD=M.tdig||[],tdOk=(x,y)=>!TD.some(t=>Math.abs(t.x-x)<60&&Math.abs(t.y-y)<60);
 const ok=(x,y)=>tdOk(x,y)&&M.cell(x,y)===0&&!mapBlocked(M,x,y,18)&&!M.cont.some(c=>Math.abs(c.x-x)<50&&Math.abs(c.y-y)<50)&&!near.some(p=>Math.abs(p[0]-x)<70&&Math.abs(p[1]-y)<70);
 for(const h of H){if(rnd()>.42)continue;const f=h.face||0,d=[[0,1],[0,-1],[1,0],[-1,0]][f],fd=f<2?h.h:h.w,side=(rnd()-.5)*(f<2?h.w:h.h)*.5;
  const x=h.x+h.w/2-d[0]*(fd/2+34)+d[1]*side,y=h.y+h.h/2-d[1]*(fd/2+34)+d[0]*side;if(!ok(x,y))continue;near.push([x,y]);const k=YARDS[(rnd()*YARDS.length)|0];yardOne(M,k,x,y);n++}
 for(const h of H){if(rnd()>.5)continue;const f=h.face||0,d=[[0,1],[0,-1],[1,0],[-1,0]][f],fd=f<2?h.h:h.w,side=(rnd()-.5)*(f<2?h.w:h.h)*.6;
  const x=h.x+h.w/2-d[0]*(fd/2+26)+d[1]*side,y=h.y+h.h/2-d[1]*(fd/2+26)+d[0]*side;if(!tdOk(x,y)||M.cell(x,y)!==0||mapBlocked(M,x,y,14)||near.some(p=>Math.abs(p[0]-x)<46&&Math.abs(p[1]-y)<46))continue;near.push([x,y]);yardDecor(M,(rnd()*6)|0,x,y,rnd)}
 M.yardN=n;mapIndex(M)}
/* just to look at: lawn chairs, a flower bed, a bird bath, a gnome, a hammock, a little shed */
function yardDecor(M,k,x,y,rnd){const cl=['#e84a4a','#3a8ae8','#f8c830','#58b848','#f070a8'][(rnd()*5)|0];opAt(M,x,y,b=>{
 if(k===0)for(const u of[-7,7]){b.box(x+u,3,y,7,1,7,cl);b.box(x+u,7,y-3.6,7,8,1,cl);for(const v of[-3,3])b.box(x+u+v,1.5,y,.8,3,6,'#e8e8e8')}
 if(k===1){b.box(x,.8,y,30,1.6,8,'#6a4a30');for(let i=0;i<7;i++)b.box(x-12+i*4,3,y+((i%2)?1.5:-1.5),2.6,2.6,2.6,['#f070c8','#f8e070','#ffffff','#e84a4a'][i%4])}
 if(k===2){b.cyl(x,0,y,2.4,1.8,9,8,'#b8b8b0','#d8d8d0');b.cyl(x,9,y,7,5.6,2,10,'#b8b8b0','#d8d8d0');b.cyl(x,10.6,y,5.8,5.8,.4,10,'#58a8f8','#88c8ff')}
 if(k===3){b.box(x,3,y,4,6,4,'#3a6ad8');b.sph(x,7,y,2.4,2.4,2.4,6,4,'#f0d0a8');b.cyl(x,8.6,y,2.6,.2,5,6,'#e84a3a');b.box(x,4.6,y+2.2,3,2,.4,'#f8f8f8')}
 if(k===4){for(const u of[-16,16])b.box(x+u,7,y,1.6,14,1.6,'#6a4a30');b.box(x,6,y,26,1.4,7,cl,'#ffffff')}
 if(k===5){b.box(x,7,y,18,14,14,cl,'#e8e0d0');b.box(x,15,y,20,2.4,16,'#5a4a3a');b.box(x,5,y+7.2,6,10,.4,'#3a2a1a')}});
 if(k===5)solid(M,x-9,y-7,18,14);else if(k===2)solid(M,x-3,y-3,6,6,true)}
function yardOne(M,k,x,y){
 if(k==='clothes')opAt(M,x,y,b=>{for(const u of[-20,20])b.box(x+u,9,y-6,1.2,18,1.2,'#8a8a90');b.box(x,17.4,y-6,40,.3,.3,'#e8e8e8');const cl=['#e84a4a','#f8f8ff','#3a6ad8','#f8c830'];for(let i=0;i<4;i++)b.box(x-14+i*9,14,y-6,6,6,.4,cl[i])});
 if(k==='tramp'){opAt(M,x,y,b=>{b.cyl(x,9,y,22,22,1,14,'#2a2a30','#1a1a20');b.cyl(x,10,y,23,23,.6,14,'#3a6ad8');for(let i=0;i<4;i++){const a=i*1.571+.785;b.box(x+Math.cos(a)*20,4.5,y+Math.sin(a)*20,1.2,9,1.2,'#8a8a90')}})}
 if(k==='coop'){opAt(M,x,y,b=>{b.box(x,8,y-8,26,12,16,'#c84a3a','#e86a4a');b.box(x,16,y-8,28,3,18,'#8a3a2a');b.box(x,4,y+.2,6,6,.4,'#3a1a10');for(const u of[-10,10])b.box(x+u,1,y-8,1.2,2,1.2,'#5a3a20')});solid(M,x-13,y-16,26,16,true)}
 if(k==='kpool')opAt(M,x,y,b=>{b.cyl(x,0,y,16,16,3,12,'#58c8f8','#88e0ff');b.cyl(x,3.05,y,14,14,.1,12,'#58a8f8')});
 if(k==='veg')opAt(M,x,y,b=>{b.box(x,.6,y,34,1.2,20,'#5a3a20');for(let i=0;i<8;i++)b.sph(x-14+(i%4)*9,3,y-5+((i/4)|0)*10,2.6,3,2.6,6,3,i%3?'#3a9a3a':'#e86a3a')});
 if(k==='wood'){opAt(M,x,y,b=>{for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const lx=x-9+i*6+r*3,ly=2.4+r*4.4;b.box(lx,ly,y-6,4.8,4.6,16,'#7a4a28','#9a6a40');for(const e of[2,-14])b.box(lx,ly,y+e,4,3.8,.3,'#d8b080')}});solid(M,x-12,y-14,24,16,true)}
 cont(M,k,x,y)}

/* ---------------- what they look like ---------------- */
function buildWilds(){let b;const P=(k,f)=>{b=new MB();f(b);PROP[k]=b.done()};
 P('apples',b=>{for(let k=0;k<5;k++)b.sph(Math.cos(k*1.3)*4,1.6,Math.sin(k*1.3)*4,1.8,1.8,1.8,6,4,'#e8483a','#ff6a5a')});
 P('hive',b=>{b.box(0,1,0,10,2,10,'#8a6a40');b.box(0,6,0,10,8,10,'#e8d8a0','#f8e8b0');b.box(0,10.6,0,11,1.4,11,'#c8a860');b.box(0,3,5.2,3,1.4,.3,'#3a2a10')});
 P('carshell',b=>{b.box(0,8,0,6,4,1,'#3a2a20');b.box(0,8,.6,4,2,.2,'#c8c8b8')});
 P('junk',b=>{b.sph(0,3,0,9,6,8,7,4,'#8a7a60','#a89a80');b.box(-3,7,1,6,1,2,'#b07a48');b.box(3,6,-2,2,4,2,'#8a8a98');b.box(0,4,4,5,3,1,'#c8a070')});
 P('colbowl',b=>{b.cyl(0,0,0,4,3,2.4,8,'#e84a5f','#f87a8f');b.sph(0,2.6,0,3,1,3,6,3,'#c8925a')});
 P('colbox',b=>{b.box(0,4,0,10,8,8,'#c8a070','#e0bc88');b.box(0,4,4.2,5,5,.3,'#3a2a1a');b.sph(0,8.6,0,4,1.2,3,6,3,'#f8f8ff')});
 P('gbed',b=>{for(let k=0;k<3;k++)b.sph(-4+k*4,1.6,0,1.8,2.4,1.8,6,3,'#f08a30','#58b848')});
 P('gshed',b=>{b.box(0,2,0,10,4,5,'#3a6ad8','#5a8af8');b.box(0,4.6,0,4,1,1,'#2a2a30')});
 P('kidstash',b=>{b.box(0,3,0,10,6,7,'#e8c040','#f8d860');b.box(0,6.4,0,10.4,.8,7.4,'#c84a3a');b.box(-2,7.4,0,3,1,4,'#58a8f8')});
 P('clubbox',b=>{b.box(0,4,0,12,8,8,'#6a4a30','#8a6a48');b.box(0,4,4.1,8,4,.3,'#f8f0e0');b.box(0,8.4,0,12.6,.8,8.6,'#4a3020')});
 P('reeds',b=>{for(let k=0;k<7;k++){const a=k*.9;b.box(Math.cos(a)*3,6,Math.sin(a)*3,.8,12,.8,'#5a8a30');b.box(Math.cos(a)*3,12,Math.sin(a)*3,1.6,3.4,1.6,'#6a4020')}});
 P('mudbank',b=>{b.sph(0,.4,0,9,1.6,7,7,3,'#5a4028','#7a5a38');b.box(2,1.6,1,2,1,1.4,'#7ad8c8')});
 P('hollow',b=>{b.sph(0,1,0,6,2,5,6,3,'#8a6a40','#a87a48');b.sph(2,2.4,1,1.6,1.6,1.6,5,3,'#a8784a')});
 P('cooler',b=>{b.box(0,4,0,14,8,8,'#3a8ae8','#f8f8f8');b.box(0,8.6,0,10,1,2,'#e8e8e8')});
 P('tent',b=>{b.box(0,1.2,0,8,2.4,4,'#c84a4a','#e86a5a');b.box(0,2.8,0,6,1,3,'#3a2a20')});
 P('trunk',b=>{b.box(0,5,0,16,10,10,'#6a3a20','#8a5a30');for(const u of[-6,6])b.box(u,5,0,1.4,10.4,10.4,'#c8a040');b.box(0,6,5.2,3,3,.4,'#e8c060')});
 P('boards',b=>{for(let k=0;k<4;k++)b.box(-3+k*2,1+k*1.2,0,20,1.2,3,'#8a7a60','#a89a80')});
 P('flowers',b=>{const c=['#f070c8','#f8e070','#ffffff','#b090f0'];for(let k=0;k<8;k++){b.box(Math.cos(k)*4,2.4,Math.sin(k)*4,.8,4.8,.8,'#4a9a3a');b.box(Math.cos(k)*4,5.2,Math.sin(k)*4,2.6,1.4,2.6,c[k%4])}});
 P('mossrock',b=>{b.sph(0,3,0,9,5,8,8,4,'#7a7a80','#5aa848')});
 P('bignest',b=>{b.sph(0,2,0,7,3,7,8,3,'#6a4a28','#8a6a38');b.sph(0,3.6,0,5,1.4,5,7,3,'#4a3018');b.sph(-1,4.4,1,1.4,1.8,1.4,5,3,'#a8d8f0')});
 P('rocks',b=>{b.sph(-3,2.4,0,5,4,5,7,4,'#8a8a90','#a0a0a8');b.sph(3,2,2,4,3.4,4,7,4,'#7a7a80','#9a9aa0');b.sph(1,4,-2,3,3,3,6,4,'#9a9aa0','#b0b0b8')});
 P('grill',b=>{b.box(0,5,0,1.2,10,1.2,'#2a2a30');b.sph(0,12,0,8,5,8,8,4,'#2a2a30','#3a3a40');b.box(0,12,0,15,.6,15,'#5a5a62');for(const u of[-6,6])b.box(u,3,3,1,6,1,'#2a2a30')});
 P('clothes',b=>{b.box(0,3,0,12,6,8,'#e8d8b0','#f8ecd0');b.box(-2,6.6,0,5,2,4,'#e84a4a');b.box(2,6.4,1,4,1.6,3,'#3a6ad8')});
 P('veg',b=>{b.sph(0,2,0,3,3,3,6,3,'#e86a3a','#3a9a3a')});
 P('wood',b=>{b.cyl(0,0,0,2.6,2.6,2,7,'#8a5a30','#c8a070');b.box(0,2.2,4,6,1,1,'#c8a070')});
 P('kpool',b=>{b.sph(0,2,0,3,3,3,7,4,'#f04ab0');b.box(5,1,2,4,2,2,'#e83a3a')});
 P('toys',b=>{b.box(-3,2,0,5,4,5,'#e84a3a');b.sph(3,2,2,2.4,2.4,2.4,6,4,'#58c8f8');b.box(1,1,-3,6,2,3,'#f8c830');b.box(4,5,-1,3,2,3,'#68c050')});
 P('tramp',b=>{b.cyl(0,.05,0,8,8,.1,8,'#5a8a30')});
 P('coop',b=>{b.box(0,2.4,8,10,4.8,5,'#c8a060','#e8c890');for(let k=0;k<3;k++)b.sph(-3+k*3,5.4,8,1.4,1.8,1.4,5,3,'#e8d8c0')});
 buildDen()}

/* ---------------- out there: finding them, resting at the colony, napping ---------------- */
function wildAt(x,y){for(const P of CITY.wilds||[])if(Math.hypot(x-P.x,y-P.y)<P.R+20)return P;return null}
const wildHave=id=>!!(SV.wild&&SV.wild[id]);
BADGES.push(['wilds','THE WILD PLACES','Find all twelve wild places.',()=>WILDS.every(W=>wildHave(W.id)),'#c8a0ff']);
(()=>{const an=areaName;areaName=function(M,x,y){if(M===CITY&&M.wilds){const P=wildAt(x,y);if(P)return WILDS.find(W=>W.id===P.id).n}return an.apply(this,arguments)}})();
function wildUpdate(dt){if(RUN&&RUN.curioTodo)curioMark();if(!RUN||RUN.inside||RUN.M!==CITY)return;const P=anyPlayerWild();if(P){const W=WILDS.find(w=>w.id===P.id),S=SV.wild||(SV.wild={});
  if(!S[P.id]){S[P.id]=1;if(typeof cineWild==='function')cineWild(P,W.n,W.d.split('.')[0].toUpperCase()+'.');const up=addXP(40);say('FOUND A WILD PLACE: '+W.n+'. '+W.d.split('.')[0].toUpperCase()+'.'+(up?' · LEVEL '+SV.lvl+'!':''),4.5,W.c);snd(523,.1,0,'triangle');setTimeout(()=>snd(659,.1,0,'triangle'),110);setTimeout(()=>snd(880,.18,0,'triangle'),220);svSave()}
  }
 eachCat(()=>wildCatTick(dt))}

/* what a wild place does for the cat in it (for each cat, together) */
function wildCatTick(dt){const P=wildAt(C.x,C.y);if(P){
  if(P.id==='colony'&&!RUN.colonyRest&&Math.hypot(C.x-P.x,C.y-P.y)<60){RUN.colonyRest=1;C.hp=Math.max(C.hp,catStats().hp);say('THE COLONY CATS MAKE ROOM. YOU REST A WHILE. FULL HEALTH.',3.5,'#f0a860');snd(180,.4,0,'sine',.05)}
  if(P.water&&Math.hypot(C.x-P.water.x,C.y-P.water.y)<P.water.r)C.wet=Math.max(C.wet||0,1.5)}
 /* the nest: sneak and stay still, and you curl up and nap */
 const L=denLv('nest');if(L&&!C.down){const still=C.sneak&&Math.abs(IN.mx||0)+Math.abs(IN.my||0)<.1&&!(C.hurt>0);RUN.napT=still?(RUN.napT||0)+dt:0;
  if(RUN.napT>2){const mx=catStats().hp;if(C.hp<mx){C.hp=Math.min(mx,C.hp+L*1.6*dt);RUN.napping=1}else RUN.napping=0}else RUN.napping=0}}
function anyPlayerWild(){if(!coop())return wildAt(C.x,C.y);for(const p of PARTY){if(p.out)continue;const P=wildAt(p.c.x,p.c.y);if(P)return P}return null}
(()=>{const lu=lootUpdate;lootUpdate=function(dt){lu(dt);wildUpdate(dt)}})();
(()=>{const dl=drawLoot;drawLoot=function(){dl();if(!RUN||RUN.inside||RUN.M!==CITY)return;
 for(const P of CITY.wilds||[]){if(!seen(P.x,P.y)&&Math.hypot(P.x-CAM.x,P.y-CAM.z)>P.R+400)continue;
  P.cats.forEach((c,i)=>{if(!seen(c.x,c.y))return;shadow(c.x,c.y,5);drawBeast(i%2?ANI.alleycat2||ANI.alleycat:ANI.alleycat,'col'+i,c.x,c.y,c.yaw+Math.sin(time*.4+i)*.3,{scale:.8,atk:-1})});
  for(const f of P.flutter){const fx=f.x+Math.sin(time*.7+f.p)*30,fy=f.y+Math.cos(time*.5+f.p*2)*24;if(seen(fx,fy))sprite(fx,8+Math.sin(time*6+f.p)*2,fy,2.4,hex(f.c),.9,true)}
  if(P.fire&&seen(P.fire.x,P.fire.y)){for(let k=0;k<3;k++){const t=(time*1.4+k/3)%1;sprite(P.fire.x+Math.sin(time*5+k)*1.4,3+t*10,P.fire.y,3.4-t*2,hex(k%2?'#ffb040':'#ff6a2a'),1-t,true)}}}
 if(RUN.napping){const t=(time*.7)%1;sprite(C.x+4+t*6,12+t*14,C.y,3+t*2,hex('#c8d8ff'),1-t,true)}}})();
/* a trip starts: the colony is open again, and the curio cabinet marks what is buried */
(()=>{const rs=raidStart;raidStart=function(){const r0=rs.apply(this,arguments);if(RUN){RUN.colonyRest=0;RUN.napT=0;const L=denLv('curio');
  RUN.curioTodo=L;curioMark()}return r0}})();
function curioMark(){const L=RUN&&RUN.curioTodo;if(!L||!RUN.digs||!RUN.digs.some(d=>!d.treasure))return;RUN.curioTodo=0;const D=RUN.digs.filter(d=>!d.found&&!d.treasure).slice(0,L*2);if(L>=3){const T=RUN.digs.find(d=>!d.found&&d.treasure);if(T)D.push(T)}for(const d of D)d.found=true;if(D.length)setTimeout(()=>say('THE CURIO CABINET: '+D.length+' BURIED THINGS MARKED. SNEAK NEAR TO SEE THEM.',3,'#b090f0'),2600)}

/* ---------------- the town map: wild places ---------------- */
(()=>{const hm=hudMap;hudMap=function(){hm();const M=CITY;if(!M.wilds)return;const top=22,AH=VH-top-20,LW=Math.min(190,VW*.36),AW=VW-LW-28,k0=Math.min(AH/M.h,AW/M.w),k=mapZ?k0*4:k0;
 const ox=10+(mapZ?AW/2-mapC[0]*k:(AW-M.w*k)/2),oy=top+(mapZ?AH/2-mapC[1]*k:(AH-M.h*k)/2);hx.save();hx.beginPath();hx.rect(10,top,AW,AH);hx.clip();
 for(const P of M.wilds){const W=WILDS.find(w=>w.id===P.id),x=ox+P.x*k,y=oy+P.y*k,h=wildHave(P.id);if(h){if(typeof wildIcon==='function')wildIcon(P.id,x,y,mapZ?16:10);else gDiamond(x,y,W.c,mapZ?5:3.6);if(mapZ)text(W.n,x,y+10,1,W.c,'#0c0814','center')}else{gDot(x,y,'#5a6274','',mapZ?4.5:3);text('?',x,y-4,1,'#e8e4f5',null,'center')}}
 hx.restore()}})();
function gDiamond(x,y,c,s){hx.fillStyle='#0c0814';hx.beginPath();hx.moveTo(x,y-s-1.6);hx.lineTo(x+s+1.6,y);hx.lineTo(x,y+s+1.6);hx.lineTo(x-s-1.6,y);hx.closePath();hx.fill();hx.fillStyle=c;hx.beginPath();hx.moveTo(x,y-s);hx.lineTo(x+s,y);hx.lineTo(x,y+s);hx.lineTo(x-s,y);hx.closePath();hx.fill()}
(()=>{const ml=mapLegend;mapLegend=function(){const L=ml(),i=L.findIndex(e=>e[0]==='find'),n=WILDS.filter(W=>wildHave(W.id)).length;L.splice(i<0?L.length:i,0,['wild','WILD PLACES: '+n+'/'+WILDS.length+' FOUND (? = NOT YET)','#c8a0ff']);return L}})();
(()=>{const lg=legendGlyph;legendGlyph=function(k,x,y,c){if(k==='wild')return gDiamond(x,y,c,3.6);return lg.apply(this,arguments)}})();

/* ---------------- the finds book: researching what you bring home ---------------- */
function fHave(id){return!!((SV.stats.found||{})[id])}
function fWhere(id){const L=[];for(const k in CONT)if(CONT[k].table&&CONT[k].table.some(t=>t[0]===id))L.push(CONT[k].n);for(const k in FOES)if((FOES[k].drop||[]).some(t=>t[0]===id))L.push(FOES[k].n);
 return[...new Set(L)].slice(0,4).join(', ')||'Somewhere out there.'}
function fKindDone(k){return fCatalog().filter(id=>fCat(id)===k).every(fHave)}
const FCOLLARS={food:['PICNIC','#e86a3a'],soft:['COTTON','#f0e0f0'],build:['BRICK','#b0583a'],toy:['CONFETTI','#f070a8'],shiny:['SILVER','#d8dce8'],curio:['COMPASS','#8a6a3a']};
function fCollars(){for(const[k]of FKINDS){const c=FCOLLARS[k];if(fKindDone(k)&&!COLLARS.some(x=>x[0]===c[0]))COLLARS.push(c)}}
(()=>{const sl=svLoad;svLoad=function(){sl.apply(this,arguments);fCollars()}})();
/* the first time a thing comes home, it is researched */
function fResearch(before){const FD=SV.stats.found||{},nw=Object.keys(FD).filter(id=>FD[id]&&!before[id]&&fListed(id));if(!nw.length)return;
 addXP(12*nw.length);const done=[];for(const[k,n]of FKINDS)if(fKindDone(k)&&!(SV.fDone||(SV.fDone={}))[k]){SV.fDone[k]=1;done.push(n)}fCollars();
 RUN&&(RUN.fNew=nw);setTimeout(()=>say('NEW IN THE FINDS BOOK: '+nw.map(i=>ITEMS[i].n).slice(0,3).join(', ')+(nw.length>3?' +'+(nw.length-3)+' MORE':'')+' (+'+12*nw.length+' XP)'+(done.length?' · EVERY '+done.join(', ')+' FIND: A NEW COLLAR!':''),5,'#b090f0'),400)}
for(const fn of['extractNow','partyHome']){const f=window[fn]||eval(fn);const w=function(){const before=Object.assign({},SV.stats.found||{});const r0=f.apply(this,arguments);try{fResearch(before)}catch(e){}return r0};eval(fn+'=w')}

/* ---------------- the stash, with four pages ---------------- */
let stScroll=0,fSel=0;
stashTabs=function(){['STASH','NOTES','TREASURES','FINDS'].forEach((t,i)=>{const x=PX+8+i*71,on=i===stashPage;hitbox(x,12,68,20,false,()=>{stashPage=i});r(on?'#ffd94d':'#1a2230',x,12,68,20);ctext(t,17,1,on?'#120a18':'#c8d0e0',null,x+34)})};
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='stash'){time+=dt;IN=readIn();if(banT>0)banT-=dt;stashUpdate4();return}gu(dt)}})();
function stashUpdate4(){if(stashPage===2)treasureUpdate();
 if(stashPage===0){if(pressed('down'))stScroll++;if(pressed('up'))stScroll=Math.max(0,stScroll-1)}
 if(stashPage===3){const n=fCatalog().length;if(pressed('down')){fSel=(fSel+1)%n;snd(520,.03)}if(pressed('up')){fSel=(fSel+n-1)%n;snd(520,.03)}}
 if(pressed('left')||pressed('right')){stashPage=(stashPage+(pressed('left')?3:1))%4;snd(520,.04)}else if(pressed('a')||pressed('b')||pressed('start'))state='home'}
function fPts(k){let n=0;for(const id in SV.stash)if(SV.stash[id]>0&&fListed(id)&&fCat(id)===k)n+=SV.stash[id];return n}
hudStash=function(){if(stashPage===1)return hudNotes();if(stashPage===2)return hudTreasure();if(stashPage===3)return hudFinds();shell('','');stashTabs();hitbox(0,0,VW,VH,true,null);
 FKINDS.forEach(([k,n,c],i)=>{const x=PX+8+i*48;r('#0c0814',x,36,46,14);r(c,x+1,37,3,12);text(n+' '+fPts(k),x+7,39,1,'#e8e4f5',null)});
 const ids=Object.keys(SV.stash).filter(id=>SV.stash[id]>0&&fListed(id)).sort((a,b)=>FKINDS.findIndex(f=>f[0]===fCat(a))-FKINDS.findIndex(f=>f[0]===fCat(b))||ITEMS[b].v-ITEMS[a].v);
 const cols=2,rh=13,rows=Math.max(1,Math.floor((VH-112)/rh)),pages=Math.max(1,Math.ceil(ids.length/cols)-rows+1);stScroll=Math.min(stScroll,pages-1);
 if(!ids.length)ctext('NOTHING HOME YET. GO FIND SOME THINGS.',80,1,'#8d94a8',null);
 ids.slice(stScroll*cols,(stScroll+rows)*cols).forEach((id,i)=>{const I=ITEMS[id],x=PX+10+(i%cols)*142,y=56+((i/cols)|0)*rh;r('#1e2836',x,y,136,rh-2);r(I.c,x+3,y+2,7,7);r((FKINDS.find(f=>f[0]===fCat(id))||[])[2]||'#888',x,y,2,rh-2);
  text(I.n,x+13,y+1,1,'#f0f0f8',null);rtext('x'+SV.stash[id],x+132,y+1,1,'#ffd94d',null)});
 if(pages>1)rtext((stScroll+1)+'/'+pages+' UP/DOWN',PX+290,VH-56,1,'#8d94a8',null);
 ctext('LEVEL '+SV.lvl+' · TRIPS '+SV.stats.trips+' · HOME '+SV.stats.home+' · KNOCKED OUT '+SV.stats.ko,VH-42,1,'#8d94a8',null);backRow(VH-28)};
function hudFinds(){shell('','');stashTabs();const L=fCatalog().sort((a,b)=>FKINDS.findIndex(f=>f[0]===fCat(a))-FKINDS.findIndex(f=>f[0]===fCat(b))||ITEMS[a].v-ITEMS[b].v);fSel=Math.min(fSel,L.length-1);
 const got=L.filter(fHave).length,rows=Math.floor((VH-106)/11),top=clamp(fSel-(rows>>1),0,Math.max(0,L.length-rows));text('RESEARCHED '+got+'/'+L.length,PX+10,38,1,'#ffd94d',null);
 L.slice(top,top+rows).forEach((id,j)=>{const i=top+j,I=ITEMS[id],h=fHave(id),y=50+j*11,on=i===fSel,kc=(FKINDS.find(f=>f[0]===fCat(id))||[])[2];hitbox(PX+8,y-1,140,11,on,()=>{fSel=i});if(on)r('rgba(255,217,77,.2)',PX+8,y-1,140,11);
  r(kc,PX+9,y,2,9);r(h?I.c:'#2a3242',PX+13,y+1,7,7);text(h?I.n:'? ? ?',PX+23,y,1,h?'#ffffff':'#6a7284',null)});
 const id=L[fSel],I=ITEMS[id],h=fHave(id),K=FKINDS.find(f=>f[0]===fCat(id)),x=PX+154,w=138;panel(x,50,w,VH-110,'#16202c',h?I.c:'#3a4458');
 text(h?I.n:'? ? ?',x+6,56,1,h?'#ffffff':'#8d94a8',null);r(K[2],x+6,68,40,10);text(K[1],x+9,69,1,'#0c0814',null);if(h)rtext('BROUGHT HOME '+(SV.stats.found[id]||0),x+w-6,69,1,'#a8f080',null);
 let y=84;if(h&&I.d){for(const l of wrapPx(I.d,w-12,1).slice(0,4)){text(l,x+6,y,1,'#e8e0c8',null);y+=10}y+=4}
 text('FOUND IN:',x+6,y,1,'#ffd94d',null);y+=10;for(const l of wrapPx(fWhere(id),w-12,1).slice(0,4)){text(l,x+6,y,1,'#c8c8d8',null);y+=10}
 const kd=FKINDS.map(([k,n,c])=>[n,c,L.filter(i=>fCat(i)===k)]);y=VH-56;kd.forEach(([n,c,ids],i)=>{const g=ids.filter(fHave).length,xx=PX+10+i*48;text(n,xx,y,1,g===ids.length?'#a8f080':c,null);text(g+'/'+ids.length,xx,y+9,1,'#8d94a8',null)});
 text('RESEARCH A WHOLE KIND FOR A COLLAR',PX+10,VH-36,1,'#8d94a8',null);backRow(VH-28)}

/* ---------------- THE DEN ---------------- */
const DENPT={x:262,y:212};
const DROOMS=[
 {id:'pantry',n:'PANTRY',k:'food',fx:L=>'+'+8*L+' HEALTH'},
 {id:'nest',n:'NEST',k:'soft',fx:L=>'NAPS HEAL '+(1.6*L).toFixed(1)+'/S'},
 {id:'bench',n:'WORKBENCH',k:'build',fx:L=>'CARRY +'+L},
 {id:'toys',n:'TOY CHEST',k:'toy',fx:L=>'SEARCH '+10*L+'% FASTER'},
 {id:'shiny',n:'SHINY SHELF',k:'shiny',fx:L=>'THE CROW PAYS +'+10*L+'%'},
 {id:'curio',n:'CURIO CABINET',k:'curio',fx:L=>(L*2)+' BURIED MARKED'+(L>=3?' +TREASURE':'')}];
const DCOST=[5,10,16];
function denLv(id){return(SV.den&&SV.den[id])||0}
/* what the den must leave alone: a skill's need, an open mission's ask */
function denKeep(){const K={};const add=(id,n)=>{K[id]=Math.max(K[id]||0,n)};
 for(const br of TREE)for(const n of br.nodes)if(n.need&&!has(n.id))add(n.need[0],n.need[1]);
 try{for(const who in MISSIONS){const m=mis(who),s=SV.m[who];if(m&&s&&s.given&&m.it&&m.num)add(m.it,m.num)}}catch(e){}return K}
function denFree(k){const K=denKeep();let n=0;for(const id in SV.stash)if(SV.stash[id]>0&&fListed(id)&&fCat(id)===k)n+=Math.max(0,SV.stash[id]-(K[id]||0));return n}
function denBuild(R){const L=denLv(R.id);if(L>=3)return'DONE';const c=DCOST[L];if(denFree(R.k)<c)return'NEED';const K=denKeep();let left=c;
 const ids=Object.keys(SV.stash).filter(id=>SV.stash[id]>0&&fListed(id)&&fCat(id)===R.k).sort((a,b)=>ITEMS[a].v-ITEMS[b].v);
 for(const id of ids){while(left>0&&SV.stash[id]>(K[id]||0)){SV.stash[id]--;left--}if(!left)break}
 (SV.den||(SV.den={}))[R.id]=L+1;svSave();return'OK'}
let denSel=0,denMsg='',denMsgT=0;
/* a BACK button for touch: back inside the den if that is where you came from */
function denBack(){const w=60,x=PX+300-w-10,y=VH-30;hitbox(x,y-3,w,16,false,()=>{const d=typeof denFrom!=='undefined'&&denFrom==='denin';state=d?'denin':'home';if(d)denFrom=null});r('#2a2434',x,y-3,w,16);ctext('BACK',y,1,'#c8c0d8',null,x+w/2)}
function denUpdate(){denSel=nav(denSel,DROOMS.length);if(pressed('b')||pressed('start')){state='home';return}
 if(pressed('a')){const R=DROOMS[denSel],res=denBuild(R),L=denLv(R.id);if(res==='OK'){denMsg=R.n+' LEVEL '+L+': '+R.fx(L);denMsgT=3;snd(523,.1,0,'triangle');setTimeout(()=>snd(784,.16,0,'triangle'),110)}
  else{denMsg=res==='DONE'?R.n+' IS ALL BUILT.':'NOT ENOUGH '+FKINDS.find(f=>f[0]===R.k)[1]+' FINDS TO SPARE.';denMsgT=2.4;snd(200,.1,0,'square',.03)}}
 if(denMsgT>0)denMsgT-=1/60}
function hudDen(){const tot=DROOMS.reduce((a,R)=>a+denLv(R.id),0);shell('THE DEN',tot+'/18 BUILT');text('EACH ROOM IS BUILT FROM ONE KIND OF FIND.',PX+12,38,1,'#c8c8d8',null);
 DROOMS.forEach((R,i)=>{const y=52+i*30,on=i===denSel,L=denLv(R.id),K=FKINDS.find(f=>f[0]===R.k),have=denFree(R.k),cost=DCOST[L];hitbox(PX+8,y,284,28,on,()=>{denSel=i});
  r(on?'#ffd94d':'#0c0814',PX+7,y-1,286,30);r(on?'#2a3242':'#1a2230',PX+8,y,284,28);r(K[2],PX+8,y,3,28);text(R.n,PX+16,y+3,1,'#ffffff',null);
  for(let p=0;p<3;p++)r(p<L?K[2]:'#3a4252',PX+100+p*10,y+4,8,7);
  text(L?R.fx(L):'NOT BUILT',PX+16,y+15,1,L?'#a8f080':'#6a7284',null);
  rtext(L>=3?'ALL BUILT':cost+' '+K[1]+' (SPARE '+have+')',PX+286,y+3,1,L>=3?'#a8f080':have>=cost?'#ffd94d':'#ff8a7a',null);if(L<3)rtext('NEXT: '+R.fx(L+1),PX+286,y+15,1,'#8d94a8',null)});
 if(denMsgT>0)ctext(denMsg,VH-44,1,'#a8f080',null);denBack();text(touchSeen?'TAP A ROOM, TAP AGAIN TO BUILD':(keyName('a')+': BUILD · LEFT/RIGHT: WORKSHOP'),PX+12,VH-30,1,'#8d94a8',null)}
(()=>{const ht=homeTargets;homeTargets=function(){const L=ht();L.push({k:'den',x:DENPT.x,y:DENPT.y+22,n:'THE DEN',r:18});return L}})();
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='den'){time+=dt;IN=readIn();denUpdate();return}gu(dt)}})();
(()=>{const ds=drawScene;drawScene=function(dt){if(state==='den'){ADT=0;const s=state;state='home';try{ds(0)}finally{state=s}return}return ds(dt)}})();
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='den'){hx.setTransform(hudS,0,0,hudS,0,0);hudDen()}}})();
/* what the rooms do */
(()=>{const cs=catStats;catStats=function(){const s=cs();s.hp+=8*denLv('pantry');s.pack+=denLv('bench');s.search*=1-.1*denLv('toys');return s}})();
(()=>{const mv=mktValue;mktValue=function(it){return Math.round(mv(it)*(1+.1*denLv('shiny')))}})();
/* the fort in the yard, growing a bit with every room */
function buildDen(){let b=new MB();b.box(0,9,0,34,18,24,'#c8a070','#e0bc88');b.box(0,9,12.2,12,13,.4,'#3a2a1a');b.box(-8,20,0,14,4,22,'#c8a070','#e0bc88');b.box(8,21,0,14,6,22,'#c8a070','#e0bc88');
 b.box(0,13,12.4,30,1,.4,'#e84a5f');b.box(12,28,0,.8,14,.8,'#6a4a30');b.box(15,33,0,6,4,.4,'#ffd94d');MESH.den=b.done();
 const R={};b=new MB();b.box(0,5,0,10,10,6,'#8a6238');b.box(0,8,0,8,1,5,'#5a4030');b.cyl(-2,0,0,1.4,1.4,3,6,'#58a8f8');b.cyl(2,0,0,1.4,1.4,3,6,'#e84a3a');b.cyl(-2,8.5,0,1.4,1.4,3,6,'#f0b030');R.pantry=b.done();
 b=new MB();b.cyl(0,0,0,9,9,3,10,'#e8a8d8','#f8c8e8');b.cyl(0,2,0,6,6,1.6,10,'#f8e8f8');R.nest=b.done();
 b=new MB();b.box(0,6,0,18,1.4,8,'#b07a48','#c8946a');for(const u of[-8,8])b.box(u,3,0,1.4,6,6,'#8a6238');b.box(-4,7.4,0,4,1,2,'#8a8a98');b.box(4,7.4,1,6,1,1,'#3a6ad8');R.bench=b.done();
 b=new MB();b.box(0,4,0,12,8,8,'#58c8f8','#88e0ff');b.box(0,8.6,0,12.6,1,8.6,'#3a8ae0');b.sph(-2,10,0,2,2,2,6,4,'#f04ab0');b.box(3,10,0,3,3,3,'#f8c830');R.toys=b.done();
 b=new MB();b.box(0,8,0,14,16,5,'#6a4a30','#8a6a48');for(const y of[5,11])b.box(0,y,1,13,.8,5,'#4a3020');for(let i=0;i<3;i++){b.box(-4+i*4,6.4,1,2,2,2,['#f8e070','#d8dce8','#7ad8c8'][i]);b.box(-4+i*4,12.4,1,2,2,2,['#e8b838','#f87ac8','#ffe8a0'][i])}R.shiny=b.done();
 b=new MB();b.box(0,10,0,12,20,6,'#4a3a5a','#6a5a7a');b.box(0,10,3.1,10,17,.3,'#a8d8f0');b.sph(-2,6,1,2,2,2,6,4,'#a070e0');b.box(2,13,1,3,2,2,'#c8b8a0');b.box(-1,16,1,2,2,2,'#c8a040');R.curio=b.done();MESH.denR=R}
const DENAT={pantry:[-30,-6],nest:[0,22],bench:[30,-4],toys:[-24,18],shiny:[28,16],curio:[-40,10]};
(()=>{const dy=drawYard;drawYard=function(){dy.apply(this,arguments);if(!MESH.den)return;shadow(DENPT.x,DENPT.y,22,.3);prop(MESH.den,DENPT.x,0,DENPT.y,0);
 for(const R of DROOMS){const L=denLv(R.id);if(!L)continue;const p=DENAT[R.id];prop(MESH.denR[R.id],DENPT.x+p[0]*.8,0,DENPT.y+p[1]*.6,0,.7+.15*L)}}})();
solid(HOME,DENPT.x-17,DENPT.y-12,34,24);mapIndex(HOME);

/* ---------------- put it all in the town ---------------- */
wildBuild(CITY);yardBuild(CITY);reachFix(CITY);mapIndex(CITY);
