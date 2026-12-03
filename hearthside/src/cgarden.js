/* =====================================================================
   THE COMMUNITY GARDEN.
   A fenced lot across the street. Six shared beds anyone can plant, water
   and harvest. Four more belong to neighbors (Marcus' peppers, Sav's
   lavender, Ranger's tomatoes, Mama and Ruby's herbs + toy cars). Your
   garden sprouts and grown baby sprouts can be PUT TO WORK in a bed:
   each kind helps differently. Every harvest counts toward the
   street's total, and the street throws a harvest party.
   ===================================================================== */
const CG=[17.2,9.8];
const cgBedPos=i=>i<6?[CG[0]-1.6+(i%3)*1.6,CG[1]-.8+Math.floor(i/3)*1.6]:[CG[0]-2.4+(i-6)*1.6,CG[1]+2.8];
const NB=[{id:'MARCUS',n:"MARCUS' PEPPERS",c:['#e83018','#f8a020'],hi:"Peppers! Don't tell Sav I put one in his. It's a gift.",done:"MARCUS: Bro. You watered my babies. They're gonna be SO spicy."},
 {id:'SAV',n:"SAV'S LAVENDER",c:['#9068d8','#c8a8f8'],hi:"Lavender. Calm in a plant. Sav says it's 'for the vibe.' It's also for the smell.",done:"SAV: Mm. Thank you. They were vibing but thirsty."},
 {id:'RANGER',n:"RANGER'S TOMATOES",c:['#d83020','#f87050'],hi:"Tomatoes in tidy rows. Each stake is labeled. One label says 'DAVE.' Nobody asks.",done:"RANGER: Appreciate it. A watered tomato is a respectful tomato."},
 {id:'MAMA',n:"MAMA'S HERBS",c:['#58a848','#a8e888'],hi:"Mama's herbs, and one toy car parked in the basil. Ruby's idea. She calls it 'Basil Street.'",done:"MAMA: Oh, you're a doll. Ruby will want to thank you. With a car."}];
const cgInit=()=>{if(S.cg)return S.cg;S.cg={b:Array.from({length:6},()=>({st:0,wet:false,f:0,w:null})),nw:{},total:0,party:0,nbN:{}};return S.cg};
const cgWork=()=>S?(cgInit(),S.cg.b.map(b=>b.w).filter(Boolean)):[];
function cgAway(k){return !!S&&!!S.cg&&S.cg.b.some(b=>b.w===k)}
const WK={g0:{n:'EMBER',t:'WARMS THE BED. 50% CHANCE IT GROWS AN EXTRA STAGE.',f:b=>{b.wet=true;if(b.st>0&&b.st<3&&Math.random()<.5)b.st++}},
 g1:{n:'PEB',t:'DIGS UP ₪ OR A SEED EACH MORNING.',f:b=>{if(Math.random()<.6){const c=RI(3,8);S.shek+=c;S.cg.pebC=(S.cg.pebC||0)+c}else give('seed')}},
 g2:{n:'DEW',t:'WATERS THE BED EVERY NIGHT.',f:b=>{b.wet=true}},
 g3:{n:'ZIP',t:'WATERS IT, AND PICKS RIPE FLOWERS INTO YOUR BAG.',f:b=>{b.wet=true;if(b.st===3){give(FLOWERS[b.f]);b.st=0;b.wet=false;cgCount(1)}}},
 g4:{n:'LEAF',t:'GROWS THE BED AN EXTRA STAGE EVERY NIGHT.',f:b=>{b.leaf=1}},
 g5:{n:'LUCKY',t:'EVERY HARVEST GIVES DOUBLE.',f:b=>{b.lk=1}}};
const wkOf=k=>k&&k[0]==='b'?{n:((S.babies||[])[+k.slice(1)]||{}).name||'BABY',t:'WATERS THE BED EVERY NIGHT. BABIES ARE HELPFUL.',f:b=>{b.wet=true}}:WK[k];
function cgCount(n){const C=cgInit();C.total+=n;S.stats.cgHarv=(S.stats.cgHarv||0)+n;
 if(C.total>=12&&!C.party){C.party=1;later(()=>toast('THE STREET WANTS A HARVEST PARTY. GO TO THE GARDEN GATE.'),900)}}
on('day',()=>{if(!S.cg)return;const C=S.cg;
 C.b.forEach(b=>{if(b.w&&!(wkOf(b.w))){b.w=null}
  b.lk=0;const w=b.w&&wkOf(b.w);if(w){w.f(b);S.cg.work=(S.cg.work||0)+1}
  if(b.st>0&&b.st<3&&b.wet)b.st++;if(b.leaf&&b.st>0&&b.st<3)b.st++;b.leaf=0;b.wet=false});
 C.nw={};
 if(C.pebC){const c=C.pebC;C.pebC=0;later(()=>toast('THE PEB SPROUT LEFT ₪'+c+' ON YOUR PORCH.'),2800)}});
/* ---- world ---- */
on('drawOut',near=>{if(!S||!near(CG[0],CG[1]))return;cgInit();
 const x0=CG[0]-3.5,x1=CG[0]+3.5,z0=CG[1]-2.6,z1=CG[1]+4.2;
 c3Box(x0,0,z0-.15,x1,.06,z1+.15,'#6a5238','#8a6a48',0);
 for(let x=x0;x<=x1+.01;x+=.7){if(Math.abs(x-CG[0])<.7)continue;c3Box(x-.04,0,z0-.04,x+.04,.7,z0+.04,'#d8c8a0');c3Box(x-.04,0,z1-.04,x+.04,.7,z1+.04,'#d8c8a0')}
 for(let z=z0;z<=z1+.01;z+=.7){c3Box(x0-.04,0,z-.04,x0+.04,.7,z+.04,'#d8c8a0');c3Box(x1-.04,0,z-.04,x1+.04,.7,z+.04,'#d8c8a0')}
 c3Box(x0,.5,z0-.02,CG[0]-.7,.56,z0+.02,'#d8c8a0');c3Box(CG[0]+.7,.5,z0-.02,x1,.56,z0+.02,'#d8c8a0');c3Box(x0,.5,z1-.02,x1,.56,z1+.02,'#d8c8a0');c3Box(x0-.02,.5,z0,x0+.02,.56,z1,'#d8c8a0');c3Box(x1-.02,.5,z0,x1+.02,.56,z1,'#d8c8a0');
 c3Box(CG[0]-.9,0,z0-.05,CG[0]-.8,1.5,z0+.05,'#8a5a38');c3Box(CG[0]+.8,0,z0-.05,CG[0]+.9,1.5,z0+.05,'#8a5a38');c3Box(CG[0]-1,1.3,z0-.06,CG[0]+1,1.7,z0+.06,'#58a048','#88d070');c3Box(CG[0]-.75,1.4,z0-.08,CG[0]+.75,1.45,z0-.06,'#fff8d8');c3Box(CG[0]-.5,1.5,z0-.08,CG[0]+.5,1.55,z0-.06,'#fff8d8');
 const C=S.cg;
 C.b.forEach((b,i)=>{const [x,z]=cgBedPos(i);c3Box(x-.6,0,z-.6,x+.6,.1,z+.6,'#5a3a20','#7a5030');c3Box(x-.55,.1,z-.55,x+.55,.14,z+.55,b.wet?'#2c1808':'#4a3018');
  if(b.st>0){c3Box(x-.02,.14,z-.02,x+.02,.14+b.st*.17,z+.02,'#2c8030');if(b.st>=2){c3Box(x-.2,.32,z-.02,x,.36,z+.02,'#58c048');c3Box(x,.42,z-.02,x+.2,.46,z+.02,'#58c048')}
   if(b.st===3){const c=FCOL[FLOWERS[b.f]]||['#f85888','#f8a0c8'];for(let j=0;j<3;j++){c3Push();c3T(x-.25+j*.25,.66+(j%2)*.08,z+(j-1)*.1);c3Ball(.1,.09,.1,c[0],c[1],5,2);c3Pop()}}}
  if(b.w){const k=b.w,ty=k[0]==='g'?+k[1]:((S.babies||[])[+k.slice(1)]||{ty:0}).ty;c3Sprout(x+.1+Math.sin(time*1.3+i)*.1,z+.62,ty,{stage:2,ang:Math.PI,hop:Math.abs(Math.sin(time*4+i))*.08});
   c3Box(x-.2,.4,z+.78,x-.08,.5,z+.9,'#6890c0','#a0c8f0')}});
 NB.forEach((n,j)=>{const [x,z]=cgBedPos(6+j);c3Box(x-.6,0,z-.6,x+.6,.1,z+.6,'#5a3a20','#7a5030');c3Box(x-.55,.1,z-.55,x+.55,.14,z+.55,C.nw[n.id]?'#2c1808':'#4a3018');
  for(let q=0;q<5;q++){c3Push();c3T(x-.4+q*.2,.14,z+((q%2)-.5)*.4);c3Ball(.1,.22,.1,'#3a8a38','#58b048',5,3);c3Push();c3T(0,.26,0);c3Ball(.09,.08,.09,n.c[0],n.c[1],5,2);c3Pop();c3Pop()}
  if(n.id==='MAMA'){c3Box(x+.3,.14,z-.5,x+.5,.26,z-.3,'#e03040','#ff6070')}
  c3Box(x-.04,.1,z+.62,x+.04,.55,z+.68,'#d8c8a0');c3Box(x-.2,.5,z+.6,x+.2,.62,z+.7,C.nw[n.id]?'#a8e888':'#fff0c0')})});
on('objsOut',out=>{cgInit();out.push({k:'cgsign',x:CG[0]+1.4,z:CG[1]-3.1,r:1.2,label:'COMMUNITY GARDEN'});
 S.cg.b.forEach((b,i)=>{const [x,z]=cgBedPos(i);out.push({k:'cgbed',x,z:z+.2,r:.95,i,label:b.st===0?'SHARED BED (EMPTY)':b.st===3?'SHARED BED (RIPE!)':b.wet?'SHARED BED (WATERED)':'SHARED BED'+(b.w?' ('+wkOf(b.w).n+' IS WORKING)':'')})});
 NB.forEach((n,j)=>{const [x,z]=cgBedPos(6+j);out.push({k:'cgnb',x,z:z+.2,r:.95,j,label:n.n+(S.cg.nw[n.id]?' (WATERED)':'')})})});
/* ---- use ---- */
function workers(){const L=[];for(const k in S.gsprouts||{})if(!cgAway('g'+k))L.push({k:'g'+k,l:GS_DO[k][0]+' SPROUT',r:WK['g'+k].n});
 (S.babies||[]).forEach((b,i)=>{if(b.st>=2&&b.st<3&&!cgAway('b'+i))L.push({k:'b'+i,l:(b.name||'BABY SPROUT'),r:'HELPER'})});return L}
function cgBed(i){const b=S.cg.b[i],O=[],lab=b.st===0?'PLANT SOMETHING':b.st===3?'HARVEST':b.wet?'ALREADY WATERED':'WATER IT';
 O.push({l:lab,f:()=>{const was=b.st,f=b.f,lk=b.lk;plotAct(b);if(was===3&&b.st===0){let n=1;if(b.lk||(b.w==='g5')){give(FLOWERS[f]);n++}cgCount(n);toast('+'+n+' FOR THE STREET. TOTAL: '+S.cg.total)}}});
 if(b.w){O.push({l:'SEND '+wkOf(b.w).n+' HOME',r:'',f:()=>{const k=b.w;b.w=null;toast('THE SPROUT HOPS HOME.')}});O.push({l:'WHAT DOES IT DO?',f:()=>say(null,wkOf(b.w).n+': '+wkOf(b.w).t)})}
 else{const W=workers();if(W.length)O.push({l:'PUT A SPROUT TO WORK',f:()=>choose('WHO WORKS THIS BED?',W.map(w=>({l:w.l,r:w.r,f:()=>{b.w=w.k;SFX.heart();const [x,z]=cgBedPos(i);heartFx(x,.7,z+.6,2);toast(wkOf(w.k).n+' ROLLS UP ITS LEAVES. '+wkOf(w.k).t);S.stats.cgPut=(S.stats.cgPut||0)+1}})))});else O.push({l:'NO SPROUT FREE',r:'FIND SOME AT THE MEADOW',off:true})}
 choose('SHARED BED',O)}
on('use',o=>{if(o.k==='cgbed'){cgInit();cgBed(o.i);return true}
 if(o.k==='cgnb'){const n=NB[o.j],C=cgInit();if(C.nw[n.id]){say(null,'Already watered today. '+n.hi);return true}
  choose(n.n,[{l:'WATER THEIR BED',f:()=>{C.nw[n.id]=1;C.nbN[n.id]=1;SFX.water();addHeart(n.id,1);const [x,z]=cgBedPos(6+o.j);heartFx(x,.7,z,2);say(null,n.done);S.stats.cgNb=(S.stats.cgNb||0)+1}},{l:'JUST LOOK',f:()=>say(null,n.hi)}]);return true}
 if(o.k==='cgsign'){const C=cgInit();const O=[{l:'READ THE SIGN',f:()=>say(null,['COMMUNITY GARDEN. PLANT. WATER. SHARE.','RULES: 1. NO PICKING OTHER PEOPLE\'S TOMATOES. 2. ONE TOY CAR PER BED. 3. SPROUTS MAY WORK. SPROUTS MUST NOT UNIONIZE.','HARVESTED FOR THE STREET: '+C.total+(C.total>=12?'':'. (12 FOR A PARTY.)')])}];
  if(C.party===1)O.push({l:'HOLD THE HARVEST PARTY',r:'SUPPER IN THE GARDEN',f:()=>harvestParty()});
  if(C.total>=30&&C.party===2&&!C.p2)O.push({l:'THE BIG HARVEST',r:'30 HARVESTED',f:()=>{C.p2=1;S.shek+=50;give('pack',2);addHeart('ERIN',1);addHeart('WILL',1);toast('THE STREET EATS FOR A WEEK. +₪50 AND 2 CARD PACKS.')}});
  choose('COMMUNITY GARDEN',O);return true}
 return false});
/* ---- the harvest party ---- */
const CGP=[['MARCUS',-2.6,1.3],['SAV',-.9,1.3],['RANGER',.8,1.3],['MAMA',2.5,1.3],['ERIN',-1.6,.3],['WILL',-.2,.3],['RUBY',1.4,.3]];
function harvestParty(){const C=cgInit();C.party=2;const [gx,gz]=CG,pp=w=>CGP.find(c=>c[0]===w),cam=w=>{const e=pp(w);return e?t=>[gx+e[1]+.5,1.15,gz-2.3-t*.05,gx+e[1],.95,gz+e[2],44]:t=>[gx+3.6-t*.1,2.3,gz-4.6,gx,.5,gz+.5,52]};
 const stage=o=>t=>{
  c3Box(gx-2.8,0,gz-1.1,gx+2.8,.4,gz-.4,'#e8c898','#fff0c8');c3Box(gx-2.85,.4,gz-1.15,gx+2.85,.46,gz-.35,'#c83030','#ff6060');
  for(let i=0;i<8;i++){c3Push();c3T(gx-2.4+i*.68,.52,gz-.75);c3Ball(.14,.12,.14,['#e83018','#f8c020','#9068d8','#58a848','#f85888'][i%5],'#ffffff',5,2);c3Pop()}
  for(const [id,dx,dz] of CGP){c3Person(gx+dx,gz+dz,Math.PI,Object.assign({},lookOf(id),{arm:id===o.who?.5+Math.abs(Math.sin(t*4))*.5:o.cheer?Math.abs(Math.sin(t*3+dx))*1.2:0}))}
  c3Dog(gx+3.1,gz+.2,-Math.PI/2,{sit:1,band:DOGS[0].band});c3Glow(gx,2.6,gz+.6,2.6+Math.sin(t*3)*.3,'#ffd890',.35)};
 const sh=(w,s,o)=>({cap:[w,s],sc:'out',env:'dusk',cam:cam(w),stage:stage(Object.assign({who:w},o||{}))});
 const hp=heroErin();
 cut=mkCut([{cap:['',"The community garden. Six shared beds, four neighbor beds, one very long table. Somebody brought a tablecloth. Somebody brought SEVEN tablecloths."],sc:'out',env:'dusk',cam:cam(''),stage:stage({}),nameCard:{n:'HARVEST PARTY',sub:'THE STREET EATS WHAT THE STREET GREW.'}},
  sh('MARCUS',"Bro. BRO. The peppers made it. All of them. I'm so proud I have to sit down. (Sits. Gets up.)"),
  sh('SAV',"The lavender smells so good it's basically a stranger hugging you. In a good way."),
  sh('RANGER',"For the record. The tomato labeled DAVE did the best. I stand by DAVE."),
  sh('MAMA',"Everybody take a plate. RUBY, that is not a plate, that is a toy car. Put the car down. Put the car— okay, the car can have a plate."),
  sh(hp?'ERIN':'WILL',hp?"I planted the first seed. I didn't think this many people would come. I really like this street.":"I planted something, watered it, and an entire dinner happened. That's the best deal I've ever gotten."),
  sh(hp?'WILL':'ERIN',hp?"Hearthside's got something good going. Don't tell Marcus I said that. He'll make it a speech.":"Look at them. Everybody brought something. It's the first time the whole street's eaten at one table."),
  sh('RUBY',"I made a ROAD out of tomatoes. Cars need roads. Here. Taste the road."),
  {cap:['',"The sprouts at work stand in a row along the beds, leaves up, very proud. Somebody gives them a tiny plate. They don't know what to do with it. They keep it anyway."],sc:'out',env:'dusk',cam:cam(''),stage:stage({cheer:1})}],
  ()=>{S.shek+=30;give('pack');addHeart('MARCUS',1);addHeart('SAV',1);addHeart('RANGER',1);addHeart('MAMA',1);addHeart('RUBY',1);S.stats.cgParty=1;toast('HARVEST PARTY. +₪30, A CARD PACK, AND FIVE FRIENDS HAPPIER.')})}
/* ---- neighbors visit on garden days ---- */
const cgDay=d=>d>=3&&d%5===2;
const CGSPOT={MARCUS:()=>cgBedPos(6),SAV:()=>cgBedPos(7),RANGER:()=>cgBedPos(8),MAMA:()=>cgBedPos(9)};
for(const id in CGSPOT){const old=SCHED[id];SCHED[id]=(h,d)=>{if(cgDay(d)&&h>=15&&h<17.5){const [x,z]=CGSPOT[id]();return['out',x+.1,z+1.15]}return old?old(h,d):null}}
ACH.push(['GREEN COMMUNITY','Harvest 12 things for the street',()=>(S.stats.cgHarv||0)>=12,20],['MANY HANDS','Have 3 sprouts working at once',()=>cgWork().length>=3,25],['GOOD NEIGHBOR','Water all four neighbors\' beds',()=>NB.every(n=>(S.cg&&S.cg.nbN&&S.cg.nbN[n.id])),20],['SPROUTS MUST NOT UNIONIZE','Throw a harvest party',()=>!!S.stats.cgParty,25]);
Object.assign(NEWS_T,{cgHarv:['THE COMMUNITY GARDEN IS GROWING','A shared lot has been fenced, planted and watered by neighbors AND, reportedly, by sprouts. A sign reads: SPROUTS MAY WORK.'],cgNb:['NEIGHBORS WATER NEIGHBORS',"Residents report someone watered their tomatoes while they weren't looking. Suspicion is high. Gratitude is higher."],cgParty:['HARVEST PARTY A SUCCESS','One long table, many dishes, one toy car with a plate. Nobody left hungry.']});
