/* ---------------- v0.73 THE ROAD, and things to do at home ----------------
   The Road is forty steps up on Respect. Every step pays something, and every third or so is a new animation: a celebration for the ice or
   an emote for the Pond. Everything new to earn hangs off this file: emotes, cellys, titles, outfit sets, and the things in the crib you can use. */

/* ---- the new cellys. road: which step gives it (otherwise it's for sale) ---- */
CELLYS.push({id:'ce8',n:'ROW THE BOAT',cost:600,rank:0,road:5},{id:'ce9',n:'RIDE THE STICK',cost:700,rank:0,road:10},{id:'ce10',n:'DOES NOT COMPUTE',cost:700,rank:2},{id:'ce11',n:'GOODNIGHT',cost:800,rank:0,road:17},
 {id:'ce12',n:'ICE ANGEL',cost:900,rank:0,road:23},{id:'ce13',n:'BELLY SLIDE',cost:1000,rank:0,road:28},{id:'ce14',n:'THE JIG',cost:1100,rank:0,road:34},{id:'ce15',n:'TAKE A BOW',cost:1300,rank:0,road:39},
 {id:'ce16',n:'SHEATHE IT',cost:900,rank:3},{id:'ce17',n:'THE CONDUCTOR',cost:1200,rank:4});
for(const c of CELLYS)ITEM[c.id]=c;
/* ---- the new emotes. free ones have no cost; set: comes with an outfit ---- */
EMOTES.push({id:'clap',n:'SLOW CLAP',dur:3.2,road:2,cost:200},{id:'bow',n:'TAKE A BOW',dur:2.2,road:8,cost:250},{id:'jacks',n:'JUMPING JACKS',dur:99,road:12,cost:300},{id:'robot',n:'THE CLANKER',dur:99,road:16,cost:400},
 {id:'mad',n:'STILL MAD',dur:99,road:21,cost:450},{id:'moon',n:'BACKWARDS SHUFFLE',dur:99,road:26,cost:500},{id:'zen',n:'THREE TENTS',dur:99,road:31,cost:600},{id:'baton',n:'THE BATON',dur:99,road:37,cost:800},
 {id:'point',n:'YOU. YES, YOU.',dur:2,cost:150},{id:'push',n:'PUSH-UPS',dur:99,cost:250},{id:'sleep',n:'GOODNIGHT',dur:2.8,cost:200},{id:'zoom',n:'ZOOMIES',dur:99,set:'shiba'},{id:'rich',n:'MAKE IT SNOW',dur:3,set:'gold'},{id:'flap',n:'THE WAVE MACHINE',dur:99,set:'flood'},
 {id:'bag',n:'BAG',dur:99,hide:1},{id:'guitar',n:'GUITAR',dur:99,hide:1},{id:'soak',n:'SOAK',dur:99,hide:1},{id:'arcade',n:'ARCADE',dur:99,hide:1});
const EMX={};for(const e of EMOTES)EMX[e.id]=e;
/* ---- clothes you can only get on the Road (need never comes true, so the store shows them and the step) ---- */
DRIP.push(
 {id:'dg20',slot:'glove',n:'ROAD GLOVES',c:'#ff8a3a',cost:1,need:'road',needT:'THE ROAD, STEP 6',say:'Worn in by somebody. Not by you. Not yet.'},
 {id:'dh20',slot:'hat',n:'LANTERN LIGHTER TOQUE',c:'#24222c',c2:'#ffd94d',p:'#ffd94d',cost:1,need:'road',needT:'THE ROAD, STEP 13',say:'THE ELDER: "SOMEBODY HAS TO LIGHT THEM. TONIGHT IT IS YOU."'},
 {id:'dw30',slot:'sweater',n:'HOMEGROWN',c:'#2a6a3a',s:'#ffd94d',s2:'#ffffff',k:'#ffd94d',cost:1,need:'road',needT:'THE ROAD, STEP 19',say:'ERIN: "PLANTED IT IN THE SPRING. PICKED IT THIS MORNING."'},
 {id:'db20',slot:'boot',n:'NORTHERN LIGHTS SKATES',c:'#58f0b0',cost:1,need:'road',needT:'THE ROAD, STEP 25',say:'They glow a bit. Vern says that is normal. Vern is guessing.'},
 {id:'dw31',slot:'sweater',n:'THE BIG FREEZE',c:'#bfe8ff',s:'#2850c0',s2:'#ffffff',k:'#2850c0',nc:'#2850c0',cost:1,need:'road',needT:'THE ROAD, STEP 30',say:'MORT: "I FLOODED THE POND THE NIGHT IT FROZE FOR GOOD. THIS WAS IN IT."'},
 {id:'ds20',slot:'scarf',n:'NORTHERN LIGHTS SCARF',c:'#58f0b0',c2:'#9070d0',cost:1,need:'road',needT:'THE ROAD, STEP 35',say:'Pappy watched the sky and knitted what he saw. He dropped a stitch at midnight.'},
 {id:'dw32',slot:'sweater',n:'END OF THE ROAD',c:'#1c1a24',s:'#f078a8',s2:'#ffd94d',k:'#f078a8',k2:'#ffd94d',nc:'#ffd94d',cost:1,need:'road',needT:'THE ROAD, STEP 100',say:'There is one of these. You are wearing it. HAL: "THAT IS A REAL SWEATER." NIGEL: "IS IT, HAL? IS ANYTHING?"'});
for(const d of DRIP)DRIPX[d.id]=d;
/* ---- the crib: things you can use ---- */
CRIB.push(
 {id:'cr_bag',n:'THE HEAVY BAG',cost:450,rank:0,d:'Hangs off the beam. Hit it in time: a round is fifteen seconds. First round of the day pays Respect.'},
 {id:'cr_guitar',n:'THE GUITAR',cost:500,rank:0,d:'Four chords and a bit of nerve. Play along, or just play.'},
 {id:'cr_tank',n:'THE FISH TANK',cost:550,rank:1,d:'Everything you have pulled through the ice, going round and round.'},
 {id:'cr_wall',n:'THE SWEATER WALL',cost:400,rank:1,d:'Your newest sweaters, up by the tube.'},
 {id:'cr_arcade',n:'FIVE HOLE \'86',cost:900,rank:1,d:'The cabinet from the back of the Gas-N-Go. One keeper, one puck, no continues.'},
 {id:'cr_tub',n:'THE HOT TUB',cost:1400,rank:2,d:'Out the side of the crib, steaming. A soak is +3 STAMINA for the rest of the day.'});
BANKSPOT.push({id:'bag',n:'HEAVY BAG',x:-150,z:192,c:'#e84a5f',r:7.5,say:'HIT IT WHEN THE RING CLOSES.',crib:1,need:'cr_bag'},{id:'guitar',n:'THE GUITAR',x:-110,z:203,c:'#ffd94d',r:7,say:'E MINOR. THE SAD ONE. THE GOOD ONE.',crib:1,need:'cr_guitar'},
 {id:'arcade',n:'FIVE HOLE \'86',x:-107,z:180,c:'#7de3ff',r:8,say:'INSERT NOTHING. IT IS YOURS.',crib:1,need:'cr_arcade'},{id:'tub',n:'THE HOT TUB',x:-78,z:199,c:'#ff8a3a',r:11,say:'IT IS MINUS NINE OUT HERE. IT IS NOT MINUS NINE IN THERE.',need:'cr_tub'},
 {id:'road',n:'THE ROAD',x:34,z:166,c:'#ffd94d',r:12,say:'A HUNDRED STEPS. EVERY ONE PAYS.'});

/* ---- titles: a line under your name ---- */
const TITLES=[{id:'new',n:'NEW IN TOWN',how:'Everybody starts here.',ok:()=>1},
 {id:'snp',n:'CORNER PICKER',how:'Score 100 goals.',ok:()=>lifeN('goals')>=100},{id:'ply',n:'SEES IT EARLY',how:'50 assists.',ok:()=>lifeN('ast')>=50},{id:'brd',n:'BOARD MEMBER',how:'Land 100 checks.',ok:()=>lifeN('hits')>=100},
 {id:'ngh',n:'GOOD NEIGHBOUR',how:'Do 10 odd jobs on the bank.',ok:()=>lifeN('jobs')>=10},{id:'ang',n:'MOSTLY PATIENCE',how:'Catch 25 things through the ice.',ok:()=>lifeN('fish')>=25},{id:'lad',n:'TOP RUNG',how:'Beat the whole Ladder.',ok:()=>S.ladder>=6},
 {id:'cup',n:'NOT A BUCKET',how:'Win the Cup.',ok:()=>lifeN('cups')>=1},{id:'glv',n:'GLOVES OFF',how:'Win 10 scraps.',ok:()=>lifeN('scraps')>=10},{id:'bag',n:'WORKS THE BAG',how:'Score 40 in a round on the heavy bag.',ok:()=>lifeN('bagBest')>=40},
 {id:'arc',n:'HIGH SCORE',how:'Score 25 on FIVE HOLE \'86.',ok:()=>lifeN('arcBest')>=25},{id:'r3',n:'POND RAT',road:3},{id:'r14',n:'NIGHT SHIFT',road:14},{id:'r22',n:'LANTERN LIGHTER',road:22},{id:'r33',n:'THE BIG FREEZE',road:33},{id:'r40',n:'NO TURNING BACK',road:40},
 {id:'sset',n:'DRESSED FOR IT',how:'Own every piece of any outfit.',ok:()=>SETS.some(setOwned)},{id:'sall',n:'THE WARDROBE',how:'Own every outfit.',ok:()=>SETS.every(setOwned)}];
const lifeN=k=>(S.life&&S.life[k])||0;
const titleHas=t=>t.road?roadS().at>=t.road:!!t.ok();
function myTitle(){const t=TITLES.find(x=>x.id===S.title);return t&&titleHas(t)?t.n:TITLES[0].n}
function titlesMenu(){openMenu({title:'TITLES',sub:()=>TITLES.filter(titleHas).length+' OF '+TITLES.length+' · SHOWS UNDER YOUR NAME',rows:()=>TITLES.map(t=>{const h=titleHas(t),on=myTitle()===t.n;return{t:t.n,r:on?'ON':h?'WEAR IT':t.road?'ROAD '+t.road:'NOT YET',rc:on?'#ffd94d':h?'#58d078':'#8d84a8',col:h?undefined:'#8d84a8',dis:!h,why:'NOT YET',
  d:t.road?'Step '+t.road+' on the Road.':t.how,on:()=>{S.title=t.id;sfx('ok');save()}}})})}

/* ---- outfits: wear every piece and get the bonus ---- */
const SETS=[{id:'lantern',n:'LANTERN SIDE',p:['dw2','ds2','dh3'],b:{pas:3}},{id:'bay',n:'BAY SIDE',p:['dw3','ds3','dh4'],b:{sht:3}},{id:'gas',n:'GAS-N-GO SHIFT',p:['dw4','ds8','dh9'],b:{sta:3}},{id:'dome',n:'TEMPORARILY RICH',p:['dw9','ds9','dh12'],b:{sht:2,pas:2}},
 {id:'ko',n:'KNOCKOUT TOUR',p:['dw12','ds11','dg8'],b:{chk:4}},{id:'shiba',n:'GOOD BOY',p:['dw15','dh11','db2'],b:{spd:3},em:'zoom'},{id:'flood',n:'FLOOD CREW',p:['dh7','dg3','db3'],b:{hnd:2,sta:2},em:'flap'},
 {id:'gold',n:'SOLID GOLD',p:['dg4','du6','db4','dh6'],b:{hnd:3,spd:2},em:'rich'},{id:'road',n:'THE LONG WAY',p:['dw32','dh20','dg20','db20','ds20'],b:{spd:2,sht:2,hnd:2,pas:2,chk:2,sta:2}}];
const setOwned=s=>{shoreSave();return s.p.every(dripOwned)};
const setOn=s=>setOwned(s)&&s.p.every(id=>S.drip[DRIPX[id].slot]===id);
/* what home gives you today: outfits and the tub */
function homeBuff(k){let v=0;for(const s of SETS)if(s.b[k]&&setOn(s))v+=s.b[k];if(k==='sta'&&S.home&&S.home.tub===dayKey())v+=3;return v}
const setBuffT=s=>Object.keys(s.b).map(k=>'+'+s.b[k]+' '+ATTRN[k]).join(', ');
function setsMenu(){shoreSave();SHOW={id:myCh().id};const m=openMenu({title:'OUTFITS',low:1,onClose:()=>{SHOW=null},sub:()=>SETS.filter(setOwned).length+' OF '+SETS.length+' · WEAR EVERY PIECE FOR THE BONUS',rows:()=>SETS.map(s=>{const n=s.p.filter(dripOwned).length,o=n===s.p.length,on=setOn(s);
  return{t:s.n,r:on?'ON':o?'PUT IT ON':n+' / '+s.p.length,rc:on?'#ffd94d':o?'#58d078':'#8d84a8',dis:!o||on,why:on?'YOU ARE WEARING IT':'YOU ARE MISSING SOME',d:setBuffT(s)+(s.em?' and the '+EMX[s.em].n+' emote':'')+'. '+s.p.map(id=>DRIPX[id].n+(dripOwned(id)?'':' (no)')).join(', ')+'.',
   on:()=>{for(const id of s.p)S.drip[DRIPX[id].slot]=id;kitClear();sfx('buy');save();refreshMe();toast(s.n+' · '+setBuffT(s),'#ffd94d')}}}).concat([{t:'DONE',col:'#58d078',on:closeMenu}])});return m}

/* ---- the Road ---- */
/* what each step pays: hc, bp (a badge point in every category), em emote, ce celly, dr clothes, it crib, ti title */
const ROAD=[['hc',60],['em','clap'],['ti','r3'],['hc',100],['ce','ce8'],['dr','dg20'],['bp',1],['em','bow'],['it','cr_guitar'],['ce','ce9'],
 ['hc',200],['em','jacks'],['dr','dh20'],['ti','r14'],['bp',2],['em','robot'],['ce','ce11'],['mv','kick'],['dr','dw30'],['it','cr_arcade'],
 ['em','mad'],['ti','r22'],['ce','ce12'],['mv','fslap'],['dr','db20'],['em','moon'],['bp',3],['ce','ce13'],['it','cr_tub'],['dr','dw31'],
 ['em','zen'],['mv','fors'],['ti','r33'],['ce','ce14'],['dr','ds20'],['bp',4],['em','baton'],['hc',1000],['ce','ce15'],['ti','r40']];
const roadAt=n=>n<=40?Math.round(6.9*n*n+20*n):11840+(n-40)*430;
function roadS(){if(!S.road||typeof S.road!=='object')S.road={at:0};return S.road}
/* how many steps your Respect has reached */
const roadReach=()=>{let n=0;while(n<ROAD.length&&S.rep>=roadAt(n+1))n++;return n};
const roadWait=()=>Math.max(0,roadReach()-roadS().at);
/* the ones that live with your gear, or in the stick rack */
const ROADG=k=>k==='st'?STICKS:(GKEYS.find(x=>x[0]===k)||[])[1],ROADGN={skate:'SKATES',horn:'GOAL HORN',gfx:'GOAL EFFECT',trail:'TRAIL',tape:'TAPE',puck:'PUCK',steel:'STEEL',st:'STICK'};
function roadName(q){const[k,v]=q;return k==='mv'?'MOVE: '+HMX[v].n:ROADGN[k]?ROADGN[k]+': '+ROADG(k).find(x=>x.id===v).n:k==='hc'?v+' HC':k==='bp'?v+' BADGE POINT'+(v>1?'S':'')+' IN EVERYTHING':k==='em'?'EMOTE: '+EMX[v].n:k==='ce'?'CELLY: '+ITEM[v].n:k==='dr'?DRIPX[v].n:k==='it'?'CRIB: '+CRIB.find(c=>c.id===v).n:'TITLE: '+TITLES.find(t=>t.id===v).n}
const ROADK={hc:'#58d078',bp:'#9ff5ff',em:'#f078a8',ce:'#ffd94d',dr:'#58a8f8',it:'#ff8a3a',ti:'#e8e4f5',skate:'#7de3ff',horn:'#e84a5f',gfx:'#ff9af0',trail:'#58f0b0',tape:'#c8a060',puck:'#a8a0c0',steel:'#c8ccd8',st:'#e88020',mv:'#7de3ff'};
/* hand one over. Already bought the thing? It pays what it cost */
function roadGive(q){const[k,v]=q;shoreSave();if(k==='hc'){S.hc+=v;return}if(k==='bp'){smartsInit();for(const c in S.bp)S.bp[c]+=v;return}
 if(k==='mv'){if(mvsS().includes(v)){S.hc+=HMX[v].cost;toast('YOU KNEW THAT ONE · +'+HMX[v].cost+' HC','#ffd94d')}else mvsS().push(v);return}
 if(k==='st'){if(!S.owned.includes(v))S.owned.push(v);return}if(ROADGN[k]){const g=earnS();if(!g.own.includes(v))g.own.push(v);return}
 if(k==='em'){emoS();if(!S.emo.includes(v))S.emo.push(v)}else if(k==='ce'){if(!S.owned.includes(v))S.owned.push(v)}else if(k==='dr'){if(!S.drip.own.includes(v))S.drip.own.push(v)}
 else if(k==='it'){if(cribHas(v)){const c=CRIB.find(c=>c.id===v).cost;S.hc+=c;toast('YOU HAD ONE. PAID '+c+' HC','#58d078')}else S.crib.own.push(v)}}
function roadClaim(){const R=roadS(),got=[];while(R.at<roadReach()){const q=ROAD[R.at];R.at++;roadGive(q);got.push(q)}if(!got.length){sfx('no');return}
 save();homeTrophies();sfx('rank');const an=got.slice().reverse().find(q=>q[0]==='em'||q[0]==='ce');
 infoMenu('THE ROAD · STEP '+R.at,got.map(q=>[roadName(q),q[0]==='em'?'EMOTES':q[0]==='ce'?'LOCKER ROOM':q[0]==='dr'?'THE CLOSET':q[0]==='it'?'YOUR CRIB':q[0]==='ti'?'TITLES':q[0]==='mv'?'LEARNED':ROADGN[q[0]]?'PRO SHOP':'PAID',ROADK[q[0]]]),
  /* and you try the new move on the spot */
  ()=>{const y=SCR==='hub'&&GM&&GM.P[0];if(an&&y){closeAll();if(an[0]==='em')emote(y,an[1]);else{y.celly=CELLYS.findIndex(c=>c.id===an[1]);y.st='celeb';y.t=0;setTimeout(()=>{if(y.st==='celeb'){y.st='skate';refreshMe()}},2600)}}})}
function animOf(q){return q[0]==='em'?{st:'emote',em:q[1]}:q[0]==='ce'?{st:'celeb',celly:CELLYS.findIndex(c=>c.id===q[1])}:null}
function roadMenu(){const R=roadS();SHOW={id:myCh().id};const m=openMenu({title:'THE ROAD',low:1,onClose:()=>{SHOW=null},sub:()=>{const n=roadReach();return'STEP '+R.at+' OF '+ROAD.length+(n<ROAD.length?' · NEXT AT '+roadAt(n+1)+' RESPECT (YOU HAVE '+S.rep+')':' · THE END OF IT')},
  rows:()=>{const w=roadWait(),out=[w?{t:'PICK UP '+w+(w>1?' THINGS':' THING'),col:'#58d078',on:()=>{closeMenu();roadClaim()}}:{t:'NOTHING WAITING',dis:1,why:'KEEP PLAYING',col:'#8d84a8',d:'Games, drills and odd jobs all pay Respect. Respect moves you along.'}];
   ROAD.forEach((q,i)=>{const got=i<R.at,rdy=i<roadReach();out.push({t:(i+1)+'. '+roadName(q),r:got?'GOT IT':rdy?'READY':roadAt(i+1)+'',rc:got?'#8d84a8':rdy?'#58d078':'#a8a0c0',col:got?'#8d84a8':ROADK[q[0]],anim:animOf(q),drip:q[0]==='dr'?q[1]:undefined,
    d:q[0]==='dr'?DRIPX[q[1]].say:q[0]==='it'?CRIB.find(c=>c.id===q[1]).d:q[0]==='ti'?'A line under your name. Pick it in the Locker Room.':q[0]==='em'?'For the Pond and the bank.':q[0]==='ce'?'For when it goes in.':q[0]==='mv'?HMX[q[1]].d+' '+howOf(HMX[q[1]])+'.':ROADGN[q[0]]?(g=>(g.buff?buffTxt(g)+'. ':'')+(g.d||''))(ROADG(q[0]).find(x=>x.id===q[1])):q[0]==='bp'?'Spends in Rink Smarts.':'',on:()=>{if(rdy&&!got){closeMenu();roadClaim()}}})});
   if(SHOW){const s=out[Math.min(m?m.sel:0,out.length-1)];SHOW.anim=s&&s.anim;SHOW.drip=s&&s.drip}return out}});m.sel=roadWait()?0:Math.min(ROAD.length,R.at+1);return m}
/* a line on the results screen when a step comes up */
function roadLine(rep0,L){const a=S.rep-rep0;if(a<=0)return;let n0=0;while(n0<ROAD.length&&rep0>=roadAt(n0+1))n0++;const n1=roadReach();if(n1>n0)L.push(['THE ROAD: STEP '+n1,roadName(ROAD[n1-1])+(n1-n0>1?' +'+(n1-n0-1)+' MORE':''),'#ffd94d'])}

/* ---- every animation you have and could have, with a look at each ---- */
function emoS(){if(!Array.isArray(S.emo))S.emo=[]}
const emoHas=e=>{emoS();return!e.cost&&!e.set||S.emo.includes(e.id)||!!e.set&&setOwned(SETS.find(s=>s.id===e.set))};
const emoMine=()=>EMOTES.filter(e=>!e.hide&&emoHas(e));
function movesOwnMenu(){emoS();SHOW={id:myCh().id};const how=e=>e.road?'STEP '+e.road+' ON THE ROAD':e.set?'OUTFIT: '+SETS.find(s=>s.id===e.set).n:'';
 const m=openMenu({title:'CELLYS AND EMOTES',low:1,onClose:()=>{SHOW=null},sub:()=>S.owned.filter(i=>i.startsWith('ce')).length+' / '+CELLYS.length+' CELLYS · '+emoMine().length+' / '+EMOTES.filter(e=>!e.hide).length+' EMOTES · '+S.hc+' HC',rows:()=>{const rk=rankOf(S.rep),R=[{sep:1,t:'WHEN IT GOES IN'}];
  CELLYS.forEach((c,i)=>{const own=S.owned.includes(c.id),on=S.celly===c.id,lock=!own&&(c.road||c.rank>rk);R.push({t:c.n,r:on?'ON':own?'USE IT':c.road?'ROAD '+c.road:c.rank>rk?RANKS[c.rank][0]:price(c)+' HC',rc:on?'#ffd94d':own?'#58d078':lock?'#8d84a8':'#58d078',col:own?undefined:'#a8a0c0',anim:{st:'celeb',celly:i},
   dis:on||lock||!own&&S.hc<price(c),why:on?'THAT IS THE ONE':c.road?how(c):lock?'RANK UP FIRST':'NOT ENOUGH HC',d:own?'Yours. Pick it and it plays after every goal you score.':c.road?'Comes at step '+c.road+' of the Road.':'Buy it here.',
   on:()=>{if(!own){S.hc-=price(c);S.owned.push(c.id);sfx('buy')}S.celly=c.id;save();refreshMe();toast(c.n+' · ON','#ffd94d')}})});
  R.push({sep:1,t:'ON THE POND'});for(const e of EMOTES){if(e.hide)continue;const own=emoHas(e),lock=!own&&(e.road||e.set);R.push({t:e.n,r:own?'YOURS':e.road?'ROAD '+e.road:e.set?'OUTFIT':price(e)+' HC',rc:own?'#58d078':lock?'#8d84a8':'#58d078',col:own?undefined:'#a8a0c0',anim:{st:'emote',em:e.id},dis:!!lock||!own&&S.hc<price(e),why:lock?how(e):'NOT ENOUGH HC',
   d:own?'Do it now.':e.road?'Comes at step '+e.road+' of the Road.':e.set?'Own the whole outfit: '+SETS.find(s=>s.id===e.set).n+'.':'Buy it here.',
   on:()=>{if(!own){S.hc-=price(e);S.emo.push(e.id);sfx('buy');save();toast(e.n+' · YOURS','#58d078');return}const y=SCR==='hub'&&GM&&GM.P[0];closeAll();if(y)emote(y,e.id)}})}
  if(SHOW){const s=R[Math.min(m?m.sel:1,R.length-1)];SHOW.anim=s&&s.anim}return R}});m.sel=1+Math.max(0,CELLYS.findIndex(c=>c.id===S.celly));return m}

/* ---- the poses: cellys 8 to 17. T is seconds since the goal ---- */
function cellyPose(P,c,T,sd){if(c>17){cellyPose3(P,c,T);return}const b=Math.abs(Math.sin(T*9));
 if(c===8){/* down on the ice, legs out, and row */const k=ss(0,.35,T),u=Math.sin(T*5.2);ov(P,k,{lhx:1.45+.12*u,rhx:1.45+.12*u,lk:.35+.3*(u+1),rk:.35+.3*(u+1),lhz:.16,rhz:.16,ry:SITE,rp:-.12+.28*u,cx:.1+.18*u,lsx:1.35+.25*u,rsx:1.35+.25*u,le:.75-.7*u,re:.75-.7*u,lsz:.05,rsz:.05,hx:-.25,wx:1.4})}
 else if(c===9){/* astride the stick, one arm going round over the head */const u=Math.sin(T*9);ov(P,1,{lhx:.55+.35*u,rhx:.55-.35*u,lk:1+.4*u,rk:1-.4*u,lhz:.3,rhz:.3,ry:b*.8,rp:.08,rsx:.7,rsz:-.2,re:.9,lsx:2.7+.25*Math.sin(T*14),lsz:.35+.3*Math.cos(T*14),le:.4,hx:-.2,tw:Math.sin(T*2.2)*.5})}
 else if(c===10){/* one joint at a time, with a stop between each */const s=Math.floor(T*3.2),q=ss(0,.3,(T*3.2)%1),A=[[1.57,0,1.57,0],[1.57,1.57,0,1.57],[0,1.57,1.57,0],[1.57,1.57,1.57,1.57]],a=A[s%4],z=A[(s+3)%4],m=i=>z[i]+(a[i]-z[i])*q;
  ov(P,1,{lsx:m(0),le:m(1),rsx:m(2),re:m(3),lsz:.1,rsz:.1,tw:((s%4<2?1:-1)*q+(s%4===0||s%4===2?-1:1)*(1-q)*(s%4<2?1:-1))*.35,hy:(s%2?.6:-.6)*q,lhx:.1,rhx:.1,lk:.2,rk:.2,rp:0,cx:0,hx:0,wx:1})}
 else if(c===11){/* two hands to the cheek, head down on them, and a little sway */const k=ss(0,.3,T);ov(P,k,{lsx:1.45,rsx:1.45,lsz:-.5,rsz:-.5,lsy:.45,rsy:-.45,le:2.1,re:2.1,hz:.55,hx:.18,rr:.1*Math.sin(T*2),lhx:.25,rhx:.25,lk:.45,rk:.45,rp:0,cx:.08,wx:1})}
 else if(c===12){/* flat out on the ice, wings going */const k=ss(.05,.4,T),fl=Math.sin(T*6);ov(P,k,{rp:-1.5,ry:LIEE,lsz:1.3+.95*fl,rsz:1.3+.95*fl,lsx:0,rsx:0,le:.1,re:.1,lhz:.3+.28*fl,rhz:.3+.28*fl,lhx:0,rhx:0,lk:0,rk:0,hx:.2,cx:0})}
 else if(c===13){/* a dive, and slide on the belly with the arms out front */const k=ss(0,.28,T),w=Math.sin(T*10)*.08;ov(P,k,{rp:1.5,ry:LIEE,lsx:2.95+w,rsx:2.95-w,lsz:.25,rsz:.25,le:.05,re:.05,lhx:-.12,rhx:-.12,lk:.35+.3*Math.sin(T*8),rk:.35-.3*Math.sin(T*8),lhz:.15,rhz:.15,hx:-.75,cx:-.15,wx:1.3})}
 else if(c===14){/* hands on hips, heels and toes */const u=Math.sin(T*10),s=u>0?1:0;ov(P,1,{lsx:.15,rsx:.15,lsz:.85,rsz:.85,le:1.9,re:1.9,lsy:.5,rsy:-.5,lhx:s?1.15:.1,rhx:s?.1:1.15,lk:s?1.35:.15,rk:s?.15:1.35,lhz:s?.25:.05,rhz:s?.05:.25,ry:b*1.1,rp:0,cx:-.05,hx:-.15,tw:Math.sin(T*2.5)*.4})}
 else if(c===15){/* one long bow, up, and one to the other side */const u=T%2.6,k=ss(.15,.55,u)*(1-ss(1.5,1.9,u)),s=Math.floor(T/2.6)%2?1:-1;ov(P,1,{rp:.02,cx:0,hx:-.1,lhx:.1,rhx:.1,lk:.15,rk:.15,wx:1});ov(P,k,{cx:1.15,rp:.12,hx:.35,cy:.35*s,lsx:s>0?.9:-.5,rsx:s>0?-.5:.9,lsz:s>0?-.3:.5,rsz:s>0?.5:-.3,le:s>0?1.6:.3,re:s>0?.3:1.6,lk:.35,rk:.35,lhx:.4,rhx:.4})}
 else if(c===16){/* swing it once like a sword, blow on it, and put it away at the hip */const a=ss(.05,.3,T)*(1-ss(.35,.55,T)),h=ss(.95,1.35,T);ov(P,1,{lhx:.35,rhx:.15,lk:.7,rk:.35,lhz:.3,rhz:.25,rp:0,cx:.05,hx:-.1,wx:1,rsx:1.7,re:1.5,rsz:.1,lsx:.3,le:.5});ov(P,a,{rsx:2.7,rsz:1.1,re:.1,cy:-.6,tw:-.4});ov(P,h,{rsx:.35,rsz:-.45,re:1.5,rsy:.4,lsx:.35,lsz:.35,le:1.35,cy:.4,hx:.25})}
 else{/* 17: both hands up, the whole crowd on a string */const u=Math.sin(T*4.4),v=Math.cos(T*4.4),q=Math.sin(T*8.8);ov(P,1,{lsx:1.9+.55*u,rsx:1.9+.55*u,lsz:.55+.45*v,rsz:.55+.45*v,le:.75+.35*q,re:.75+.35*q,rp:-.03,cx:-.08+.1*u,hx:-.25,lhx:.12,rhx:.12,lk:.25,rk:.25,ry:Math.abs(u)*.5,tw:Math.sin(T*1.1)*.35,wx:1.2})}}
/* how far the hips drop: sitting on the ice, and lying on it */
const SITE=-4.75,LIEE=.5;/* (lying pivots at the skates, so it needs no drop) */
/* ---- and the emotes ---- */
function emotePose2(P,f,T,t){if(emotePose3(P,f,T))return true;const k=Math.min(1,T/.25),em=f.em,b=Math.sin(t*7);
 if(em==='clap'){const u=T%.75,c=ss(0,.12,u)*(1-ss(.2,.65,u));ov(P,k,{lsx:1.2,rsx:1.2,lsz:.25-.75*c,rsz:.25-.75*c,lsy:.35,rsy:-.35,le:.75,re:.75,hx:.08,hy:.1*Math.sin(T),cx:.05})}
 else if(em==='bow')cellyPose(P,15,T*1.05,0);
 else if(em==='jacks'){const u=(1-Math.cos(t*8))/2;ov(P,k,{lsz:.15+2.55*u,rsz:.15+2.55*u,lsx:.1,rsx:.1,le:.15,re:.15,lhz:.05+.5*u,rhz:.05+.5*u,ry:Math.abs(Math.sin(t*8))*.9,lk:.15,rk:.15,lhx:.08,rhx:.08})}
 else if(em==='robot')cellyPose(P,10,T,0);
 else if(em==='mad'){/* on the back, everything kicking */const q=Math.sin(t*15);ov(P,k,{rp:-1.5,ry:LIEE,lsx:1.4+1.1*q,rsx:1.4-1.1*q,le:.6,re:.6,lsz:.35,rsz:.35,lhx:.75+.6*q,rhx:.75-.6*q,lk:1+.5*q,rk:1-.5*q,hy:Math.sin(t*11)*.6,hx:.15})}
 else if(em==='moon'){/* one heel flat and sliding back, the other up on the toe, then swap */const u=(t*1.5)%2,s=u<1,q=s?u:u-1;ov(P,k,{[s?'lhx':'rhx']:.5-.75*q,[s?'lk':'rk']:.08,[s?'rhx':'lhx']:-.1+.5*q,[s?'rk':'lk']:.95-.5*q,rp:.1,cx:.12,hx:-.15,lsx:.35+.3*Math.sin(t*4.7),rsx:.35-.3*Math.sin(t*4.7),le:.8,re:.8,ry:-.25})}
 else if(em==='zen'){/* cross-legged, hands on the knees, and not quite touching the snow */ov(P,k,{lhx:1.55,rhx:1.55,lhz:.75,rhz:.75,lk:2.35,rk:2.35,lhy:.5,rhy:.5,ry:SITE+1.5+Math.sin(t*1.6)*.5,rp:0,cx:0,lsx:.55,rsx:.55,lsz:.5,rsz:.5,le:.5,re:.5,hx:.05+Math.sin(t*.8)*.05})}
 else if(em==='baton')cellyPose(P,17,T,0);
 else if(em==='point'){const u=ss(.1,.3,T);ov(P,k,{rsx:1.6,rsz:.02,re:1.7*(1-u),lsz:.8,lsx:.1,le:1.8,lsy:.5,cy:-.25,rp:.06,hx:-.05,lhx:.3,lk:.4});ov(P,ss(1,1.15,T)*(1-ss(1.6,1.8,T)),{hx:.3})}
 else if(em==='push'){/* hands and toes, down and up */const u=(1-Math.cos(t*4.2))/2;ov(P,k,{rp:1.5-.17*(1-u),ry:.9,lsx:1.5,rsx:1.5,lsz:.35+.3*u,rsz:.35+.3*u,le:.2+1.5*u,re:.2+1.5*u,lhx:.02,rhx:.02,lk:.05,rk:.05,hx:-.55,cx:0})}
 else if(em==='sleep')cellyPose(P,11,T,0);
 else if(em==='zoom'){/* down low, elbows and knees, round and round after your own tail */const q=t*13;ov(P,k,{tw:t*5.5,rp:.55,cx:.5,hx:-.6,ry:-1.5+Math.abs(Math.sin(q))*.8,lsx:1+.9*Math.sin(q),rsx:1-.9*Math.sin(q),le:.6,re:.6,lhx:1+.7*Math.sin(q),rhx:1-.7*Math.sin(q),lk:1.7,rk:1.7,lhz:.15,rhz:.15})}
 else if(em==='rich'){/* one hand flat like a stack, the other flicking them off the top */const u=(T*4)%1;ov(P,k,{lsx:1.25,lsz:-.1,le:1.05,rsx:1.35,rsz:-.25+.7*u,re:1.5-1.2*u,rp:-.08,cx:-.1,hx:-.2,lhx:.2,rhx:.1,lk:.4,rk:.2,tw:Math.sin(t*1.6)*.4})}
 else if(em==='flap'){/* a wave through both arms, one end to the other */const w=p=>Math.sin(t*5-p);ov(P,k,{lsz:1.45+.35*w(0),le:.35+.45*w(.8),rsz:1.45+.35*w(3),re:.35+.45*w(2.2),lsx:.05,rsx:.05,hz:.15*w(1.5),rr:.08*w(1.5),lhx:.2,rhx:.2,lk:.4,rk:.4,ry:-.3})}
 else if(em==='bag'){/* hands up, bouncing; each punch its own arm */ov(P,1,{cy:.35,rp:.08,cx:.15,hx:.05,lhx:.45,rhx:.05,lk:.75,rk:.5,lhz:.15,rhz:.2,ry:Math.abs(Math.sin(t*6))*.5,lsx:1.15,rsx:1.05,lsz:.05,rsz:.05,le:2,re:2.1});
  const a=ACT.pt,j=ACT.pk;if(a<.42){const o=ss(0,.09,a)*(1-ss(.16,.4,a));if(j===2)ov(P,o,{rsx:1.55,rsz:.55,re:1.25,cy:-.85,tw:-.45,rp:.18,rk:.9,hx:.1});else if(j===1)ov(P,o,{rsx:1.6,re:.05,rsz:-.05,cy:-.55,tw:-.2,rp:.14});else ov(P,o,{lsx:1.6,le:.05,lsz:-.05,cy:.75,tw:.1,rp:.12})}}
 else if(em==='guitar'){const s=Math.sin(t*(ACT.hot>0?26:15)),h=ACT.hot>0?1:.3;ov(P,k,{lsx:.95,lsz:.75,le:1.25,lsy:.2,rsx:.5+.14*s,rsz:.05,re:1.5,rsy:.3,rp:-.05,cx:.08+.1*h*Math.sin(t*7.4),hx:.15+.28*h*Math.sin(t*7.4),lhx:.3,rhx:.05,lk:.55,rk:.25,lhz:.2,rhz:.2,ry:Math.abs(Math.sin(t*3.7))*.5*h,tw:-.15})}
 else if(em==='soak'){ov(P,1,{lhx:1.4,rhx:1.4,lk:.8+.1*Math.sin(t*1.1),rk:.8-.1*Math.sin(t*1.1),ry:-2.7+Math.sin(t*1.3)*.15,rp:-.2,cx:-.1,lsz:1.35,rsz:1.35,lsx:.3,rsx:.3,le:.35,re:.35,hx:-.35+Math.sin(t*.5)*.08})}
 else if(em==='arcade'){const m=ACT.on==='arcade'?ACT.mv||0:0;ov(P,1,{lsx:.95,rsx:.95+(ACT.pt<.12?.1:0),le:1.15,re:1.15,lsz:.12-m*.1,rsz:.08,rp:.06,cx:.15,hx:.12,lhx:.1,rhx:.1,lk:.2,rk:.2,rr:m*.08})}
 else return false;return true}

/* ---------------- doing things at home ---------------- */
const ACT={on:null,t:0,pt:9,pk:0,sc:0,co:0,sw:0,sv:0,hot:0,mv:0};
function homeS(){if(!S.home||typeof S.home!=='object')S.home={};return S.home}
function homeOpen(id){const y=GM&&GM.P[0];if(!y)return;homeS();closeAll();y.vx=y.vz=0;Object.assign(ACT,{on:id,t:0,pt:9,pk:0,sc:0,co:0,hot:0,mv:0,end:0,fb:'',fbT:0,seen:0});
 /* the camera comes round to the door side, so you can see yourself doing it */
 const at=(x,z,yaw,em)=>{y.x=x;y.z=z;y.yaw=yaw;GM.cam.yaw=id==='arcade'?yaw:id==='bag'?.55:0;GM.cam.init=0;emote(y,em,1)};
 if(id==='bag'){at(-149.5,194,-1.5708,'bag');ACT.per=1.05;ACT.ph=0;ACT.hit=0}
 else if(id==='guitar'){at(-112,199,3.1416,'guitar');ACT.beat=0;ACT.ch=0}
 else if(id==='tub'){at(-78,212,3.1416,'soak');if(S.home.tub!==dayKey()){S.home.tub=dayKey();life('soaks');save();refreshMe();toast('A GOOD SOAK · +3 STAMINA TODAY','#ff8a3a');sfx('coin')}}
 else if(id==='arcade'){at(-107,177.4,3.1416,'arcade');Object.assign(ACT,{px:0,gx:0,gv:1,b:null,left:3,over:0,lv:1})}
 else if(HOMEX[id]&&HOMEX[id].open)HOMEX[id].open(y,at)}
function homeStop(){const y=GM&&GM.P[0],id=ACT.on;ACT.on=null;if(y){y.st='skate';y.t=0;y.seat=0;if(id==='tub')y.z=198}}
/* a score at the end of a round: best, the day's pay, trophies */
function homeScore(k,sc,n){const H=homeS(),nb=sc>lifeN(k+'Best');lifeMax(k+'Best',sc);life(k+'Runs');if(H[k]!==dayKey()&&sc>0){H[k]=dayKey();const rep=10,hc=Math.min(60,sc);S.rep+=rep;S.hc+=hc;toast(n+' '+sc+' · +'+hc+' HC, +'+rep+' RESPECT','#58d078')}else toast(n+' '+sc+(nb?' · YOUR BEST':''),nb?'#ffd94d':'#e8e4f5');save();homeTrophies()}
function homeTrophies(){for(const a of checkAch())toast((a.id?'TROPHY: ':'')+a.n+' · +'+a.hc+' HC','#ffd94d')}
const CHORD=[[165,196,247],[131,165,196],[196,247,294],[147,185,220]];
function actStep(dt,y){ACT.pt+=dt;ACT.sv+=(-26*ACT.sw-1.7*ACT.sv)*dt;ACT.sw+=ACT.sv*dt;if(ACT.fbT>0)ACT.fbT-=dt;if(ACT.hot>0)ACT.hot-=dt;if(!ACT.on)return;if(y.st!=='emote'){ACT.on=null;return}if(MENUS.length)return;
 ACT.t+=dt;const go=IN.pr.a||IN.pr.b,out=IN.pr.back||IN.pr.start||IN.cur.dash&&ACT.t>.6||ACT.on!=='arcade'&&!(HOMEX[ACT.on]&&HOMEX[ACT.on].hold)&&ACT.t>.6&&hyp(IN.mx,IN.my)>.75;y.vx=y.vz=0;
 if(out){const o=ACT.on;if(o==='bag'&&ACT.sc>0&&!ACT.end)homeScore('bag',ACT.sc,'THE BAG:');if(o==='arcade'&&ACT.sc>0&&!ACT.over)homeScore('arc',ACT.sc,'\'86:');if(HOMEX[o]&&HOMEX[o].quit)HOMEX[o].quit();IN.pr.back=IN.pr.start=false;homeStop();return}
 if(HOMEX[ACT.on])HOMEX[ACT.on].step(dt,y,go);
 else if(ACT.on==='bag'){if(ACT.t>16){if(!ACT.end){ACT.end=1;homeScore('bag',ACT.sc,'THE BAG:')}if(ACT.t>17.4)homeStop();return}
  /* a ring closes on the bag every beat, quicker as it goes. On it is 3, near it is 1; a run of good ones counts double */
  ACT.per=Math.max(.58,1.05-ACT.t*.03);ACT.ph+=dt/ACT.per;if(ACT.ph>=1.22){ACT.ph-=1;if(!ACT.hit){ACT.co=0;ACT.fb='';}ACT.hit=0}
  if(go&&!ACT.hit&&ACT.t>.4){const off=Math.abs(ACT.ph-1)*ACT.per,q=off<.075?2:off<.17?1:0;ACT.hit=q?1:0;ACT.pk=q===2&&ACT.co>2&&ACT.co%3===2?2:1-(ACT.pk===1?1:0);ACT.pt=0;
   if(q){ACT.co=q===2?ACT.co+1:0;ACT.sc+=(q===2?3:1)*(ACT.co>=5?2:1);ACT.sv+=q===2?(ACT.pk===2?4.6:3):1.5;ACT.fb=q===2?(ACT.co>=5?'DOUBLE!':'CLEAN'):'OK';sfx('hit')}else{ACT.co=0;ACT.fb=ACT.ph<1?'EARLY':'LATE';sfx('tick')}ACT.fbT=.5}}
 else if(ACT.on==='guitar'){const n=Math.floor(ACT.t/.27);if(n!==ACT.beat){ACT.beat=n;const c=CHORD[Math.floor(n/8)%4],i=[0,1,2,1,2,1,0,1][n%8];snd(c[i]*2,.34,c[i]*2,'triangle',.05);if(n%8===0)snd(c[0],.6,c[0],'triangle',.05)}
  if(go){const c=CHORD[Math.floor(ACT.beat/8)%4];ACT.hot=1.2;ACT.sc++;for(const f of c)snd(f,.9,f*.995,'sawtooth',.035);snd(c[0]/2,.9,c[0]/2,'square',.03);if(ACT.sc===20){life('gigs');save();homeTrophies()}}}
 else if(ACT.on==='arcade'){if(ACT.over){if(ACT.t-ACT.over>.7&&go)homeOpen('arcade');return}
  ACT.mv=clamp(IN.mx,-1,1);ACT.px=clamp(ACT.px+ACT.mv*dt*1.9,-1,1);const v=.55+ACT.lv*.13;ACT.gx+=ACT.gv*v*dt;if(Math.abs(ACT.gx)>.52){ACT.gx=.52*sgn(ACT.gx);ACT.gv*=-1}if(Math.random()<dt*.25*ACT.lv)ACT.gv*=-1;
  if(!ACT.b&&go&&ACT.t>.3){ACT.b={x:ACT.px,y:0,vx:-ACT.px*.1};ACT.pt=0;snd(300,.08,600,'square',.05)}
  if(ACT.b){const B=ACT.b;B.y+=dt*2.3;B.x+=B.vx*dt;if(B.y>=1){const inNet=Math.abs(B.x)<.62,sv=Math.abs(B.x-ACT.gx)<.2,five=Math.abs(B.x-ACT.gx)<.035;if(inNet&&(!sv||five)){ACT.sc+=five?5:1;ACT.fb=five?'FIVE HOLE! +5':'GOAL';[660,880,1100].forEach((f,i)=>setTimeout(()=>snd(f,.08,f,'square',.05),i*70));if(ACT.sc>=ACT.lv*4)ACT.lv++}
    else{ACT.left--;ACT.fb=inNet?'SAVED':'WIDE';snd(180,.25,80,'square',.06);if(ACT.left<=0){ACT.over=ACT.t;homeScore('arc',ACT.sc,'\'86:')}}ACT.fbT=.8;ACT.b=null}}}}
function actHud(){if(!ACT.on)return false;const T=IN.touch,A=T?'PASS OR SHOOT':PAD()?'A':'K';if(HOMEX[ACT.on]){HOMEX[ACT.on].hud(A);return true}
 if(ACT.on==='bag'){const cx=VW/2,cy=VH*.46,p=ACT.ph;if(!ACT.end){hx.lineWidth=3;hx.strokeStyle='rgba(255,255,255,.55)';hx.beginPath();hx.arc(cx,cy,22,0,6.3);hx.stroke();if(!ACT.hit){const r=22+Math.max(0,1-p)*58;hx.strokeStyle=Math.abs(p-1)*ACT.per<.075?'#58d078':'#ffd94d';hx.beginPath();hx.arc(cx,cy,Math.max(16,r-(p>1?(p-1)*24:0)),0,6.3);hx.stroke()}hx.lineWidth=1}
  if(ACT.fbT>0)ctext(ACT.fb,cy-52-(.5-ACT.fbT)*14,3,ACT.fb==='CLEAN'||ACT.fb==='DOUBLE!'?'#58d078':ACT.fb==='OK'?'#ffd94d':'#e84a5f');
  ctext(String(ACT.sc),36,4,'#fff');ctext(ACT.end?'BEST '+lifeN('bagBest'):Math.max(0,Math.ceil(16-ACT.t))+' · '+(ACT.co>=5?'DOUBLES ON':ACT.co>1?ACT.co+' CLEAN':'BEST '+lifeN('bagBest')),62,1,ACT.co>=5?'#58d078':'#a8a0c0');ctext(A+' WHEN THE RING CLOSES',VH-24,1,'#e8e4f5')}
 else if(ACT.on==='guitar')ctext(A+' FOR A BIG ONE. MOVE TO STOP.',VH-24,1,'#e8e4f5');
 else if(ACT.on==='tub')ctext('AHHH. MOVE TO GET OUT.',VH-24,1,'#e8e4f5');
 else{/* the cabinet's own screen */const w=Math.min(VW-16,190),h=Math.min(VH-54,170),x=(VW-w)/2,y=(VH-h)/2-6,X=u=>x+w/2+u*w*.4,Y=v=>y+h-26-v*(h-66);r('#16121e',x-6,y-6,w+12,h+12);r('#e84a5f',x-6,y-6,w+12,3);r('#0a2a4a',x,y,w,h);r('#123a62',x,y+26,w,h-26);
  text('FIVE HOLE \'86',x+6,y+5,1,'#ffd94d',null);rtext(String(ACT.sc).padStart(3,'0'),x+w-6,y+5,1,'#fff',null);rtext('HI '+Math.max(ACT.sc,lifeN('arcBest')),x+w-6,y+15,1,'#7de3ff',null);for(let i=0;i<ACT.left;i++)r('#ffd94d',x+6+i*8,y+17,5,5);
  const nw=w*.4*.62;r('#e84a5f',x+w/2-nw,Y(1)-14,nw*2,2);r('#e84a5f',x+w/2-nw,Y(1)-14,2,16);r('#e84a5f',x+w/2+nw-2,Y(1)-14,2,16);r('#2a6aa0',x,Y(1)+2,w,1);
  const gx=X(ACT.gx),gw=w*.4*.2;r('#58d078',gx-gw,Y(1)-9,gw*2,5);r('#58d078',gx-gw,Y(1)-5,gw-2.4,7);r('#58d078',gx+2.4,Y(1)-5,gw-2.4,7);r('#f0c8a0',gx-3,Y(1)-14,6,5);
  const px=X(ACT.px);r('#f078a8',px-5,Y(0)+4,10,8);r('#f0c8a0',px-3,Y(0)-1,6,5);r('#c8a060',px+5,Y(0)+2,2,11);const B=ACT.b;r('#fff',(B?X(B.x):px+4)-2,(B?Y(B.y):Y(0)+1)-2,4,3);
  if(ACT.over){ctext('GAME OVER',y+h/2-14,3,'#e84a5f');ctext(A+': AGAIN',y+h/2+8,1,'#fff')}else if(ACT.fbT>0)ctext(ACT.fb,y+h/2-6,2,ACT.fb.startsWith('F')||ACT.fb==='GOAL'?'#58d078':'#e84a5f');
  for(let i=0;i<h;i+=3)r('rgba(0,0,0,.14)',x,y+i,w,1);ctext((T?'LEFT STICK MOVES':'LEFT AND RIGHT')+' · '+A+' SHOOTS · '+(T?'TURBO':PAD()?'B':'SHIFT')+' LEAVES',Math.min(VH-10,y+h+12),1,'#e8e4f5')}
 return true}

/* ---- what they look like ---- */
function homeBuild(mk){
 mk('cr_guitar',m=>{m.box(-110,.6,208,5,.6,4,'#3a2a20');m.box(-110,3,209.4,.7,5,.7,'#3a2a20')});
 mk('gtr',m=>{m.cyl(0,0,0,2.5,2.5,1.3,10,'#c8642a','#e88a4a');m.xf(0,0,3.1,0,0,0).cyl(0,0,0,1.9,1.9,1.3,10,'#c8642a','#e88a4a').rst();m.cyl(0,.7,1,.9,.9,.12,8,'#1c1410');m.box(0,.55,7.4,.8,.5,7.4,'#3a2418');m.box(0,.5,11.7,1.3,.5,1.7,'#24180f')});
 mk('bagm',m=>{m.cyl(0,-2.4,0,.18,.18,4.4,5,'#8890a0');m.cyl(0,-9.6,0,2.7,2.7,10.4,12,'#8a2a3a','#b03a4c');m.cyl(0,-6.4,0,2.78,2.78,.7,12,'#e8e4f5');m.cyl(0,-12.6,0,2.78,2.78,.7,12,'#e8e4f5')});
 mk('cr_tank',m=>{m.box(-147,3,171.6,11,6,4.6,'#5a3c2c','#7a5038');m.box(-147,6.3,171.6,11.4,.6,5,'#24222c');m.box(-147,13.7,171.6,11.4,.6,5,'#24222c');m.box(-147,7,171.6,10.4,.8,4.2,'#e8c88a');for(const s of[-3.4,-1,2.8])m.box(-147+s,8.4,171.2,.5,2.6+(s>0?1:0),.5,'#3a9a5a')});
 mk('cr_arcade',m=>{const x=-107,z=171.6,c='#2850c0';m.box(x,4.2,z,8,8.4,5,c,'#3a68e0');m.box(x,14.5,z-1,8,12.4,3,c,'#3a68e0');for(const s of[-1,1])m.box(x+s*4.1,10.5,z,.5,21,5.4,'#e84a5f');m.xf(x,8.9,z+1.9,.35,0,0).box(0,0,0,7.6,.7,3.6,'#1c1a24').rst();m.cyl(x-1.8,9.7,z+2,.28,.28,1.6,6,'#c8c8d0');m.cyl(x-1.8,10.7,z+2,.6,.6,.7,6,'#e84a5f');for(const s of[1,2.4])m.cyl(x+s,9.4,z+2.1,.5,.5,.4,6,s===1?'#ffd94d':'#58d078');m.box(x,19.3,z+.9,7.6,2.8,1,'#ffd94d')});
 mk('tubm',m=>{m.cyl(0,2.6,0,10,10,5.2,16,'#7a5038','#9a6a48');m.cyl(0,4.9,0,10.4,10.4,.9,16,'#5a3c2c','#8a5a3c');m.box(0,1,-11.6,6,2,3,'#7a5038','#9a6a48')});
 mk('tubw',m=>{m.cyl(0,5.36,0,9.2,9.2,.1,16,'#58c8e8')});
 mk('signm',m=>{m.box(0,9,0,1.4,18,1.4,'#5a3c2c','#7a5038');m.box(1.5,15.6,0,15,4,1,'#ffd94d','#ffe88a');m.xf(9.6,15.6,0,0,0,.7854).box(0,0,0,2.9,2.9,1,'#ffd94d').rst();m.box(-1.5,10.6,0,11,3,.9,'#f078a8','#ff9ac0');m.cyl(0,.8,0,3.4,2.4,1.6,8,'#e8f0fb')})}
function homeObs(o){if(cribHas('cr_bag'))o.push([-156,194,3.4]);if(cribHas('cr_guitar'))o.push([-113,206,-107,211]);if(cribHas('cr_tank'))o.push([-153,168,-141,174.4]);if(cribHas('cr_arcade'))o.push([-111.5,168,-102.5,174.4]);if(cribHas('cr_tub'))o.push([-78,212,10.4]);o.push([34,174,2.4]);return o}
/* outside: the sign and the tub */
function homeFar(inC){const w=roadWait();mPush();mT(34,0,174);mRY(3.1416+.12);draw(SH.item.signm);mPop();sprite(34,16,172,w?26:14,[1,.85,.35],w?.35+.2*Math.sin(time*4):.18,true);
 if(cribHas('cr_tub')){mPush();mT(-78,0,212);draw(SH.item.tubm);draw(SH.item.tubw,{c:[1,1,1],add:.08+.05*Math.sin(time*2.2)});mPop();for(let i=0;i<9;i++){const ph=(time*.22+i/9)%1,a=i*2.4;sprite(-78+Math.cos(a)*6+Math.sin(ph*5+i)*2,6+ph*20,212+Math.sin(a)*6,5+ph*13,[.85,.9,1],.24*(1-ph)*Math.min(1,ph*6))}sprite(-78,6,212,30,[1,.6,.3],.16,true)}}
/* inside: the bag swinging, the guitar, the tank, the cabinet's screen, the sweaters */
function homeDraw(){const c={c:[1.06,.97,.88]};
 if(cribHas('cr_bag')){mPush();mT(-156,20.4,194);mRZ(clamp(ACT.sw,-.7,.7));draw(SH.item.bagm,c);mPop();shadow(-156-Math.sin(ACT.sw)*10,194,3.4,.3)}
 const y=GM&&GM.P[0];if(cribHas('cr_guitar')&&!(ACT.on==='guitar')){mPush();mT(-110,5.4,208);mRX(-1.35);draw(SH.item.gtr,c);mPop()}
 if(ACT.on==='guitar'&&y){mPush();mT(y.x,9.6*SKS,y.z);mRY(y.yaw);mT(-1.2,0,3.6);mRY(1.5708);mRZ(-1.35);mRX(-.28);mS(1.05);draw(SH.item.gtr,c);mPop()}
 if(cribHas('cr_tank')&&!RN.mir){const f=S.fish&&S.fish.c||{};let i=0;for(const F of FISH){if(!f[F.id]||F.id==='mitten'||F.id==='puck'||F.id==='whistle'||i>8)continue;const t=time*(.35+(i%3)*.13)+i*1.7,s=Math.sin(t),big=.55+(i%3)*.16;mPush();mT(-147+s*4.1,8.6+(i*1.37)%4.2,171.6+Math.cos(t*1.3+i)*1.1);mRY(Math.cos(t)>0?1.5708:-1.5708);mS(.45*big,.8*big,1.9*big);draw(MESH.cube,{c:hex(F.id==='gperch'?'#f8d030':['#ff8a3a','#ffd94d','#58d8b0','#f078a8','#a8c8ff'][i%5])});mPop();i++}
  mPush();mT(-147,10.4,171.6);mS(10.6,6.4,4.4);drawT(MESH.cube,{c:[.45,.8,1],a:.22,unlit:true});mPop();sprite(-147,10.4,173.6,18,[.4,.8,1],.25,true)}
 if(cribHas('cr_arcade')){const k=.8+.2*Math.sin(time*9);mPush();mT(-107,14,172.2);mS(6.4,5.6,.2);draw(MESH.cube,{c:[.12*k,.42*k,.72*k],unlit:true});mPop();const g=Math.sin(time*1.7)*1.7;mPush();mT(-107+g,15.6,172.4);mS(1.4,.8,.1);draw(MESH.cube,{c:[.35,.85,.5],unlit:true});mPop();sprite(-107,14,174,15,[.3,.6,1],.35*k,true)}
 if(cribHas('cr_wall')){const L=((S.drip&&S.drip.own)||[]).map(i=>DRIPX[i]).filter(d=>d&&d.slot==='sweater'&&d.c).slice(-4).reverse(),X=[-147,-113,-105.4,-97.8];L.forEach((d,i)=>{const x=X[i],b=(dx,dy,w,h,z,col)=>{mPush();mT(x+dx,14.6+dy,z);mS(w,h,.3);draw(MESH.cube,{c:hex(col)});mPop()};b(0,0,7,8.4,220.6,'#5a3c2c');b(0,0,6.2,7.6,220.4,'#1d1828');b(0,-.3,3.2,4.8,220.1,d.c);for(const s of[-1,1])b(s*2.1,.9,1.3,2.4,220.1,d.c);b(0,-1.6,3.24,.8,219.9,d.s||'#ffffff');b(0,.5,1.1,1.1,219.9,d.k||'#ffd94d')})}}

/* ---- trophies for all of it ---- */
ACH.push({id:'c1',n:'ONE FOOT IN FRONT',d:'Reach step 10 of the Road.',k:'roadAt',t:10,hc:200},{id:'c2',n:'HALFWAY TO NOWHERE',d:'Reach step 20 of the Road.',k:'roadAt',t:20,hc:400},{id:'c3',n:'END OF THE ROAD',d:'All hundred steps.',k:'roadAt',t:100,hc:1500},
 {id:'c4',n:'THE BAG WORKS',d:'Score 40 in a round on the heavy bag.',k:'bagBest',t:40,hc:200},{id:'c5',n:'NO CONTINUES',d:'Score 25 on FIVE HOLE \'86.',k:'arcBest',t:25,hc:250},{id:'c6',n:'FOUR CHORDS',d:'Get through a whole set on the guitar (20 big ones in one go).',k:'gigs',t:1,hc:120},
 {id:'c7',n:'PRUNES',d:'Soak in the hot tub on 5 different days.',k:'soaks',t:5,hc:200},{id:'c8',n:'HEAD TO TOE',d:'Own every piece of 3 outfits.',k:'sets',t:3,hc:300},{id:'c9',n:'SHOWMAN',d:'Own 10 cellys.',k:'cellys',t:10,hc:300});
/* the ones counted from what you have */
function homeCount(){lifeMax('yardN',CRIB.filter(c=>c.yard&&cribHas(c.id)).length);lifeMax('roadAt',roadS().at);lifeMax('sets',SETS.filter(setOwned).length);lifeMax('cellys',S.owned.filter(i=>i.startsWith('ce')).length);earnCount()}
