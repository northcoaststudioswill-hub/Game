
(()=>{
const $=id=>document.getElementById(id);
const cv=$('screen'),g=cv.getContext('2d');
/* SPROUTS TV. The screen is TVW x TVH (16:9). W stays 240: every menu, card and caption is laid out in a 240-wide
   column, drawn in the middle of the screen (UX from the left). The valley itself is drawn across the whole width. */
/* ONE SOURCE, TWO BUILDS. build.py writes this file twice: once as it is (the television), once with POCKET true (a
   phone held upright: 240 wide, as tall as the screen allows, touch buttons, the handheld's 1.5x zoom). */
const POCKET=/*@POCKET*/false,TVW=POCKET?240:320;let TVH=POCKET?200:180,H=TVH,K=2,UIX=0;const W=240,UX=(TVW-W)/2,MW=92,MH=40,G=0,D=1,S=2,WA=3,TR=4,GT=5;
const HTX=28,HTY=20,HX=HTX*16+8,HY=HTY*16+8,DAYLEN=240,CAP=20,NT=6,PULL=25;
const TYPES=[
 {n:'EMBER',c:'#f07830',d:'#983818',l:'#f8c070',sp:74},
 {n:'PEB',c:'#98a0b0',d:'#4c5466',l:'#dce2ea',sp:66},
 {n:'DEW',c:'#48a0f0',d:'#2050a8',l:'#b0e0f8',sp:82},
 {n:'ZIP',c:'#f0d020',d:'#806008',l:'#fff8a0',sp:98},
 {n:'LEAF',c:'#58c048',d:'#286028',l:'#b0f090',sp:76},
 {n:'LUCKY',c:'#f078c0',d:'#902868',l:'#ffc8e8',sp:78}];
const BUGS=[
 {n:'LADYBUG',v:22,rng:28},{n:'SNAIL',v:5,rng:14},{n:'BUTTERFLY',v:78,rng:34,fly:1},
 {n:'DRAGONFLY',v:50,rng:22,fly:1,water:1},{n:'FIREFLY',v:40,rng:30,fly:1,dusk:1},{n:'SCARAB',v:104,rng:40},
 {n:'BEE',v:70,rng:30,fly:1},{n:'CRAB',v:30,rng:22},{n:'MOTH',v:55,rng:30,fly:1,dusk:1},{n:'FROG',v:45,rng:16}];
const BUG_AT=['IN GRASS','NORTH MEADOW','IN FIELDS','OVER PONDS','AT DUSK','FAR SOUTH','SUNNY ORCHARD','PEBBLE BEACH','AT DUSK','BY THE POND'];
const TRS=[['ACORN CAP','#9a5a2c'],['BLUE FEATHER','#60b8f8'],['OLD KEY','#c8a040'],['SEA SHELL','#f8c8d8'],['GLASS MARBLE','#60d8a8'],['GOLD COIN','#f8d030'],['FOSSIL','#c8c0a8'],['RED BUTTON','#e83040'],['TINY BELL','#f8e060'],['MOON PEBBLE','#a8c8ff'],['LOST SOCK','#f078c0'],['STAR CHIP','#ffffff']];
const R=(a,b)=>a+Math.random()*(b-a), d2=(e,x,y)=>(e.x-x)*(e.x-x)+(e.y-y)*(e.y-y);
const r=(c,x,y,w,h)=>{if(UIX&&x<=0&&x+w>=W){x=-UIX;w=TVW}g.fillStyle=c;g.fillRect(x,y,w,h)};

/* ---------- style catalogue: [name, colour, light colour, rarity 0-2] ---------- */
const STY={
 cap:[['ACORN','#9a5a2c','#c88848',0],['BERRY','#c02848','#f06080',0],['SKY','#3878d0','#78b0f8',0],['MOSS','#3c8840','#78c870',0],['PLUM','#7040a8','#a878e0',1],['GOLD','#d0a010','#f8e060',2],['SLATE','#586078','#98a0b8',0],['PUMPKIN','#e06818','#f8a858',1],['MINT','#48c0a0','#a0f0d8',1],['MIDNIGHT','#202848','#5060a0',2]],
 coat:[['TEAL','#30a898','#78e0c8',0],['EMBER','#e06028','#f8a868',0],['NAVY','#304890','#6888d0',0],['ROSE','#d05888','#f8a0c0',0],['SLATE','#586078','#98a0b8',1],['SNOW','#d8d8e8','#ffffff',1],['FOREST','#286838','#58a868',0],['LEMON','#e0c820','#fff080',1],['ROYAL','#6030b0','#f8d040',2],['SHADOW','#282030','#685878',2]],
 flower:[['PINK','#f8a0c8','#ffffff',0],['SUN','#f8d040','#fff8a0',0],['VIOLET','#a070e8','#e0d0ff',0],['SKY','#60b8f8','#e0f8ff',0],['SNOW','#ffffff','#d8e8f8',1],['FLAME','#f85030','#f8c040',1],['MINT','#60d8a8','#e0fff0',0],['PEACH','#f8a878','#fff0d8',1],['GOLD','#f8c020','#ffffff',2],['RAINBOW','#f85888','#ffffff',2]],
 ban:[['RED','#e03040','',0],['BLUE','#3070e0','',0],['GREEN','#30a050','',0],['GOLD','#e8b820','',1],['NONE','','',0],['PINK','#f070a8','',0],['PURPLE','#8848d0','',1],['SNOW','#ffffff','',2]],
 trail:[['NONE','','',0],['LEAVES','#58c048','',0],['BUBBLES','#a8d8ff','',0],['SPARKLES','#f8e060','',1],['HEARTS','#f85888','',1],['STARS','#ffffff','',2]]};
STY.hat=[['NONE','','',0],['STRAW','#e8c868','',0],['CHEF','#ffffff','',0],['DAISY CROWN','#f8a0c8','',1],['PARTY','#60b8f8','',1],['GOLD CROWN','#f8d030','',2],['SHADES','#383048','',3],['BEE BUDDY','#f8d030','',3],['THORN HORNS','#f07878','',3],['LOOKOUT CAP','#c04848','',3],['ANTENNAE','#58c048','',3],['SAILOR CAP','#ffffff','',3]];
const ROWS=[['CAP','cap'],['COAT','coat'],['FLOWER','flower'],['LOUIE','ban'],['TRAIL','trail'],['HATS','hat']];
const RAR=[['COMMON','#c8c0d8'],['RARE','#60b8f8'],['EPIC','#f8a060'],['BUILT','#a8f080']];
const RAINBOW=['#f85888','#f8a040','#f8e060','#60d880','#60b8f8','#a070e8'];
const ACH=[
 ['FIRST SPROUT','PLUCK YOUR FIRST SPROUT',5],['SMALL CREW','HAVE 20 SPROUTS AT ONCE',15],['BIG CREW','HAVE 40 SPROUTS AT ONCE',30],
 ['RAINBOW CREW','FIND ALL 6 SPROUT TYPES',25],['SHARD BEARER','BRING HOME A SUN SHARD',15],['LANTERN KEEPER','RELIGHT THE GREAT LANTERN',50],
 ['SWIFT KEEPER','RELIGHT IT WITHIN 6 DAYS',40],['OLD FRIEND','MAKE FRIENDS WITH OLD THORNBACK',40],['BUG SCHOLAR','CATCH ALL 10 KINDS OF BUGS',50],
 ['GOOD BOY','PET LOUIE 10 TIMES',15],['GREEN THUMB','HARVEST 10 FLOWERS',20],['BERRY BARON','BRING HOME 50 BERRIES',25],
 ['HELPING HAND','FINISH 10 MISSIONS',30],['FULL BLOOM','PLUCK 10 BLOOMED SPROUTS',15],['FLOWER FARMER','HARVEST 50 FLOWERS',40],
 ['HEAD GARDENER','OPEN ALL 12 GARDEN BEDS',30],['BEST FRIENDS','PET LOUIE 50 TIMES',30],['BUG FAN','CATCH 25 BUGS',25],
 ['STYLISH','OWN 10 STYLE ITEMS',20],['COLLECTOR','OWN EVERY STYLE ITEM',100],['LUCKY','OPEN 5 CAPSULES',15],
 ['REGULAR','3 DAY GIFT STREAK',20],['DEVOTED','7 DAY GIFT STREAK',50],['BERRY TYCOON','BRING HOME 200 BERRIES',50],
 ['DAILY DOER',"FINISH 10 OF ERIN'S DAILY ASKS",30],['SEASONED','REACH KEEPER RANK 5',30],['ORDER UP',"FILL 5 OF ERIN'S FLOWER ORDERS",25],['MOONLIGHT','GROW A MOONBLOOM',30],
 ['TREASURE HUNTER','FIND 6 TREASURES',30],['CURATOR','FIND EVERY TREASURE',80],['FULL HOUSE','10 SPROUTS LIVING AT HOME',20],['BIG FAMILY','30 SPROUTS LIVING AT HOME',40],['RENOVATOR','UPGRADE YOUR HOUSE',20],['BUILDER','FINISH A VALLEY PROJECT',30],['MASTER BUILDER','FINISH EVERY VALLEY PROJECT',100],['MAKING WAVES','OPEN MARCUS WATERWORKS',40]];
const DQ={pluck:['PLUCK 12 SPROUTS',12],berry:['BRING HOME 8 BERRIES',8],bug:['CATCH 2 BUGS',2],pet:['PET LOUIE 3 TIMES',3],throw:['THROW 40 SPROUTS',40],flower:['HARVEST 4 FLOWERS',4],grub:['BEAT A GRUB',1]};

/* ---------- saved progress ---------- */
const DEF=()=>({petals:0,xp:0,tix:1,ach:{},own:{cap:[0],coat:[0],flower:[0],ban:[0,4],trail:[0],hat:[0],rd:[]},eq:{cap:0,coat:0,flower:0,ban:0,trail:0,hat:0},bugs:[0,0,0,0,0,0,0,0,0,0],trs:[],
 life:{pets:0,berries:0,missions:0,blooms:0,flowers:0,bugs:0,pulls:0,dailies:0,grubs:0},last:'',streak:0,mus:6,sfx:7,dq:null,dog:{xp:0},ltix:0});
function fixMeta(s){const m=Object.assign(DEF(),s||{});m.own=Object.assign(DEF().own,(s||{}).own||{});m.eq=Object.assign(DEF().eq,(s||{}).eq||{});m.life=Object.assign(DEF().life,(s||{}).life||{});m.dog=Object.assign({xp:0},(s||{}).dog||{});while(m.bugs.length<BUGS.length)m.bugs.push(0);if(!Array.isArray(m.trs))m.trs=[];if(m.muted){m.sfx=0;delete m.muted}return m;}
let SAVE={t:0,meta:null,run:null},meta=DEF(),live=false,cloud=null,cloudBusy=false,cloudAt=0,cloudDone=false;
try{const a=JSON.parse(localStorage.getItem('sprouts-v2')||'null');if(a&&a.meta){SAVE=a;meta=fixMeta(a.meta)}
 else{const b=JSON.parse(localStorage.getItem('budlings-v1')||'null');if(b)meta=fixMeta(b)}}catch(e){}
function persist(force){try{SAVE.meta=meta;if(live)SAVE.run=snap();SAVE.t=Date.now();}catch(e){return}
 try{localStorage.setItem('sprouts-v2',JSON.stringify(SAVE))}catch(e){}
 if(cloud&&!cloudBusy&&(force||Date.now()-cloudAt>25000)){cloudBusy=true;cloudAt=Date.now();try{cloud.set({t:SAVE.t,json:JSON.stringify(SAVE)}).catch(()=>{}).then(()=>{cloudBusy=false})}catch(e){cloudBusy=false}}}
const save=()=>persist(false);
async function cloudInit(){try{if(typeof claude==='undefined'||!claude.use){cloudDone=true;return}const db=await claude.use('db'),user=await claude.use('user');if(!db||!user)return;const id=await user.id();if(!id)return;
 const ref=db.collection('data/users/'+id).doc('sprouts'),sn=await ref.get();cloud=ref;
 if(sn&&sn.exists){const d=sn.data();if(d&&d.json&&(d.t||0)>(SAVE.t||0)&&(state==='off'||state==='boot'||state==='menu')){const o=JSON.parse(d.json);if(o&&o.meta){SAVE=o;meta=fixMeta(o.meta);applyLook(meta.eq);loadWorld();try{localStorage.setItem('sprouts-v2',JSON.stringify(SAVE))}catch(e){}}}}
 else if(SAVE.t)persist(true);}catch(e){}cloudDone=true;}
const rankOf=xp=>{let k=1,need=60;while(xp>=need){xp-=need;k++;need+=40}return[k,xp,need]}; /* slower than the handheld (30, +15): a rank should be an event */
function earn(n){const a=rankOf(meta.xp)[0];meta.petals+=n;meta.xp+=n;const b=rankOf(meta.xp)[0];if(b>a){meta.tix+=b-a;news('KEEPER RANK '+b+'  +1 TICKET')}save();}
const today=()=>new Date().toDateString();
const dailyReady=()=>meta.last!==today();
function claimDaily(){const y=new Date(Date.now()-864e5).toDateString();meta.streak=meta.last===y?meta.streak+1:1;const a=10+5*Math.min(meta.streak-1,6);meta.last=today();meta.tix++;earn(a);return a;}
function dailies(){if(!meta.dq||meta.dq.d!==today()){const ids=['pluck','berry','bug','pet','throw'];if(meta.life.flowers>0)ids.push('flower');if(meta.life.grubs>0)ids.push('grub');
  for(let i=ids.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[ids[i],ids[j]]=[ids[j],ids[i]]}meta.dq={d:today(),q:ids.slice(0,3).map(id=>[id,0])}}return meta.dq;}
function bump(id,n=1){const dq=dailies();for(const q of dq.q)if(q[0]===id&&q[1]<DQ[id][1]){q[1]=Math.min(DQ[id][1],q[1]+n);if(q[1]>=DQ[id][1]){meta.life.dailies++;tod.dq=(tod.dq||0)+1;earn(8);if(dq.q.every(k=>k[1]>=DQ[k[0]][1])){meta.tix++;news('ALL 3 DAILY ASKS  +1 TICKET')}}}}
const ownCount=()=>Object.keys(STY).reduce((a,k)=>a+meta.own[k].length,0)-7;
const styTotal=Object.keys(STY).reduce((a,k)=>a+STY[k].length,0)-7;
/* scope 'sp': Sprouts' own machine (styles only). 'rd': the Lantern machine (Rootdeep unlocks only). None: both, for counting. */
function pool(scope){const o=[];if(scope!=='rd')for(const k in STY)STY[k].forEach((it,i)=>{if(it[3]<3&&!meta.own[k].includes(i))o.push({k,i,r:it[3]})});if(scope==='sp')return o;
 return o;}
/* RESET PULLS: everything that came out of a capsule goes back in, and every pull is refunded as a ticket.
   Starting styles and BUILT items (valley projects) stay. */
/* IMPORT A SAVE: looks, read-only, for a Sprouts save made by Sprouts TV or by Pocket Lantern in this same browser, and
   takes the newest. Nothing is written to those games. It replaces this game's save, so it asks twice. */
function importFind(){const out=[];for(const [nm,key] of [['SPROUTS TV','sprouts-tv:sprouts-v2'],['POCKET LANTERN','pl-alt:sprouts-v2'],['POCKET LANTERN','sprouts-v2']]){try{const raw=window.__rawGet&&window.__rawGet(key);if(!raw)continue;const o=JSON.parse(raw);if(o&&o.meta)out.push({nm,o})}catch(e){}}
 out.sort((a,b)=>(b.o.t||0)-(a.o.t||0));return out}
function importSave(){const f=importFind()[0];if(!f){flash='NO OTHER SPROUTS SAVE IN THIS BROWSER';flashT=3;snd(140,.1);return false}
 if(!impArm){impArm=1;flash='FOUND '+f.nm+(f.o.run?', DAY '+f.o.run.day:'')+'. A AGAIN TO BRING IT IN';flashT=6;snd(330,.1);return false}
 impArm=0;const keep={mus:meta.mus,sfx:meta.sfx,view:meta.view|0};SAVE={t:Date.now(),meta:fixMeta(Object.assign({},f.o.meta,keep)),run:f.o.run||null};meta=SAVE.meta;applyLook(meta.eq);loadWorld();persist(true);
 state='menu';mi=0;flash='BROUGHT IN FROM '+f.nm;flashT=4;snd(784,.1);later(()=>snd(1175,.25),110);return true}
function resetPulls(){const D=DEF();let n=0;for(const k in STY){const keep=meta.own[k].filter(i=>D.own[k].includes(i)||STY[k][i][3]===3);n+=meta.own[k].length-keep.length;meta.own[k]=keep;if(!keep.includes(meta.eq[k]))meta.eq[k]=D.eq[k]}
 meta.tix+=n;const nr=(meta.own.rd||[]).length;meta.own.rd=[];meta.ltix=(meta.ltix||0)+nr;applyLook(meta.eq);persist(true);return n+nr;}
const pulledCount=()=>{const D=DEF();let n=(meta.own.rd||[]).length;for(const k in STY)n+=meta.own[k].filter(i=>!D.own[k].includes(i)&&STY[k][i][3]!==3).length;return n};
function pullOne(scope){const p=pool(scope);if(!p.length)return null;const have=[0,1,2].filter(q=>p.some(x=>x.r===q)),w=[60,30,10];let x=Math.random()*have.reduce((a,q)=>a+w[q],0),rr=have[0];
 for(const q of have){x-=w[q];if(x<0){rr=q;break}}const c=p.filter(x=>x.r===rr);return c[(Math.random()*c.length)|0];}

/* ---------- input ---------- */
const keys={up:0,down:0,left:0,right:0,a:0,b:0,x:0,y:0,sel:0,start:0},prev={};
const pressed=k=>keys[k]&&!prev[k];
let ac=null;
function unlock(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();}catch(e){}
 try{if(typeof MUS!=='undefined'&&MUS.pending>=0&&MUS.loading){const i=MUS.pending;MUS.pending=-1;playStored(i,MUS.tok,true)}}catch(e){}}
function snd(f,d=.08,f2=0,type='square',vol=.045){if(!ac||!meta.sfx)return;vol*=Math.pow(meta.sfx/10,1.5)*1.4;try{const o=ac.createOscillator(),ga=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);ga.gain.setValueAtTime(vol,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(ga);ga.connect(ac.destination);o.start(t);o.stop(t+d+.02);}catch(e){}}
/* HOLD is for the stepped tests only (set through ?dev): the page's own loop stands still and timers run on the stepped clock,
   so a test run is the same every time instead of racing the real one */
let HOLD=0,HOLDT=0,HOLDQ=[];
const later=(f,ms)=>{if(HOLD){HOLDQ.push([HOLDT+ms/1000,f]);return}if(typeof setTimeout!=='undefined')setTimeout(f,ms)};
function holdTick(dt){HOLDT+=dt;for(let i=0;i<HOLDQ.length;i++)if(HOLDQ[i][0]<=HOLDT){const f=HOLDQ[i][1];HOLDQ.splice(i--,1);f()}}
function noise(d=.05,vol=.2,freq=2000,type='highpass'){if(!ac||!meta.sfx)return;try{const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
 const q=ac.createBufferSource(),f=ac.createBiquadFilter(),ga=ac.createGain();q.buffer=b;f.type=type;f.frequency.value=freq;ga.gain.value=vol*Math.pow(meta.sfx/10,1.5)*1.4;q.connect(f);f.connect(ga);ga.connect(ac.destination);q.start()}catch(e){}}
/* ---------- music ---------- */
const TRACKS=(window.SPROUT_TRACKS||[]).map(t=>Object.assign({},t,{img:null}));
TRACKS.forEach(t=>{try{const im=new Image();im.src=t.art;t.img=im}catch(e){}});
const MUS={pending:-1,from:'',list:'',src:null,gain:null,buf:null,bi:-1,cur:-1,last:-1,loading:false,tok:0,gap:0,fade:1,np:0,shown:-1};
const MENU_ST={intro:1,menu:1,rewards:1,caps:1,style:1,bugs:1};
function musWant(){if(state==='tv0'||state==='tvpwr')return'';if(state==='tvtitle')return'menu';if(state==='settings'||state==='controls')return setFrom==='pause'?'game':'menu';return 'game';} /* one song now, so there is one list: it carries on through the menus instead of starting over */
const musLevel=()=>Math.pow(meta.mus/10,2)*.85*(state==='pause'||((state==='settings'||state==='controls')&&setFrom==='pause')?.55:1);
function musGain(){if(!MUS.gain&&ac){MUS.gain=ac.createGain();MUS.gain.gain.value=0;MUS.gain.connect(ac.destination)}return MUS.gain;}
function getBuf(i){if(MUS.bi===i&&MUS.buf)return Promise.resolve(MUS.buf);
 return new Promise((res,rej)=>{try{const t=TRACKS[i];if(!t.bytes){const bin=atob(t.data),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);t.bytes=u;t.data=null}
  const ok=b=>{MUS.buf=b;MUS.bi=i;res(b)},p=ac.decodeAudioData(t.bytes.buffer.slice(0),ok,rej);if(p&&p.catch)p.catch(rej)}catch(e){rej(e)}});}
function stopSrc(){const s=MUS.src;MUS.src=null;MUS.cur=-1;if(s){try{s.onended=null;s.stop()}catch(e){}}}
function nextIdx(){const L=TRACKS.map((t,i)=>i).filter(i=>TRACKS[i].use.includes(MUS.list));if(!L.length)return -1;const c=L.filter(i=>i!==MUS.last),p=c.length?c:L;return p[(Math.random()*p.length)|0];}
let musEl=null;
function playStored(i,tok,inGesture){const t=TRACKS[i];try{
  if(!musEl){musEl=new Audio();musEl.preload='auto';ac.createMediaElementSource(musEl).connect(musGain());}
  const h={stop(){try{musEl.pause()}catch(e){}}},bad=()=>{t.bad=true;if(tok===MUS.tok){MUS.loading=false;MUS.gap=.1}};
  musEl.onerror=bad;musEl.onended=()=>{if(MUS.src===h){MUS.src=null;MUS.cur=-1;MUS.gap=MUS.list==='menu'?1.5:3}};
  musEl.src=t.url||'/_blob/'+t.blob;musEl.loop=true;musEl.currentTime=0;
  const p=musEl.play();if(!p||!p.then){bad();return}
  p.then(()=>{if(tok!==MUS.tok){musEl.pause();return}MUS.loading=false;MUS.pending=-1;MUS.src=h;MUS.cur=MUS.last=i;MUS.np=5.5;MUS.from='STORED';setStrip(i)})
   .catch(e=>{if(e&&e.name==='NotAllowedError'&&!inGesture){if(tok===MUS.tok)MUS.pending=i}else bad()});
 }catch(e){t.bad=true;MUS.loading=false;MUS.gap=.1}}
function playTrack(i){const tok=++MUS.tok;MUS.loading=true;if((TRACKS[i].blob||TRACKS[i].url)&&!TRACKS[i].bad){playStored(i,tok,false);return}
 if(!TRACKS[i].data&&!TRACKS[i].bytes){MUS.loading=false;MUS.gap=8;return}MUS.from='BUILT IN';
 getBuf(i).then(b=>{if(tok!==MUS.tok)return;MUS.loading=false;stopSrc();const s=ac.createBufferSource();s.buffer=b;s.connect(musGain());
  s.loop=true; /* the one song goes round */s.onended=()=>{if(MUS.src===s){MUS.src=null;MUS.cur=-1;MUS.gap=MUS.list==='menu'?1.5:3}};s.start();MUS.src=s;MUS.cur=MUS.last=i;MUS.np=5.5;setStrip(i);})
 .catch(()=>{if(tok!==MUS.tok)return;MUS.loading=false;MUS.gap=10;});}
function setStrip(i){const box=$('np');if(!box)return;MUS.shown=i;if(i<0){box.hidden=true;return}const t=TRACKS[i],tx=$('npText'),bx=$('npBox'),line='\u266A '+t.title+'  \u00B7  '+t.artist;
 box.hidden=false;try{$('npArt').src=t.art}catch(e){}tx.textContent=line;bx.classList.remove('roll');
 later(()=>{if(tx.scrollWidth>bx.clientWidth){tx.textContent=line+'\u2003\u2003\u2003'+line+'\u2003\u2003\u2003';bx.style.setProperty('--d',Math.max(8,line.length*.32)+'s');bx.classList.add('roll')}},30);}
function musTick(dt){scmTick();if(MUS.np>0)MUS.np-=dt;if(!ac||!TRACKS.length)return;const want=musWant(),g=musGain();if(!g)return;
 if(want!==MUS.list){if(MUS.src&&MUS.fade>0){MUS.fade=Math.max(0,MUS.fade-dt/.9);g.gain.setTargetAtTime(musLevel()*MUS.fade,ac.currentTime,.03);return}
  MUS.tok++;MUS.loading=false;MUS.pending=-1;stopSrc();MUS.list=want;MUS.gap=.4;MUS.fade=1;if(!want){setStrip(-1);return}}
 g.gain.setTargetAtTime(SCM.name?0:musLevel(),ac.currentTime,SCM.name?.2:MUS.duck?.5:.04);MUS.duck=SCM.name?1:(MUS.duck>0?MUS.duck-dt:0); /* under a scene the song is silent but still running */
 if(!MUS.src&&!MUS.loading&&MUS.list){MUS.gap-=dt;if(MUS.gap<=0){const i=nextIdx();if(i>=0)playTrack(i);else MUS.gap=5}}}

/* ---------- cutscene music ----------
   Six short themes, written as notes and played by the same kind of little oscillators the sound effects use, so
   they cost nothing in file size. Each 3D scene names one (SCENE_MUS). While a scene plays the song is turned down to
   nothing and keeps running underneath, so it has not started over when the scene ends.
   A theme: bpm, sw (swing: how late the off 16ths land, in 16ths), chords per bar [root midi, minor?], a lead line per
   bar ("note:length in 16ths", "-" is a rest), and which parts play. One bar is 16 steps. */
const SCM_T={
 lantern:{bpm:80,sw:0,scale:[0,2,4,5,7,9,11],ch:[[48,0],[45,1],[41,0],[43,0],[48,0],[45,1],[41,0],[43,0]],lead:['e5:4 g5:4 c6:6 -:2','a5:4 e5:4 c5:6 -:2','f5:4 a5:4 c6:4 a5:4','g5:6 d5:2 g5:8','e5:4 g5:4 c6:4 e6:4','d6:2 c6:2 a5:4 e5:6 -:2','f5:4 a5:4 c6:4 a5:4','g5:4 b5:4 d6:6 -:2'],lv:'triangle',arp:1,pad:1},
 van:{bpm:88,sw:.34,scale:[7,9,11,0,2,4,5],ch:[[43,0],[43,0],[48,0],[48,0],[43,0],[43,0],[41,0],[48,0]],lead:['-:4 d5:2 e5:2 g5:6 -:2','-:4 e5:2 d5:2 b4:6 -:2','-:4 e5:2 g5:2 a5:4 g5:2 e5:2','g5:8 -:8','-:4 d5:2 e5:2 g5:4 a5:2 b5:2','d6:6 b5:2 g5:6 -:2','-:4 f5:2 a5:2 c6:4 a5:2 f5:2','e5:4 d5:4 g5:8'],lv:'square',skank:1,reggae:1,drop:1},
 mystery:{bpm:60,sw:0,scale:[9,11,0,2,4,5,7,8],ch:[[45,1],[45,1],[41,0],[41,0],[38,1],[38,1],[40,0],[40,0]],lead:['a4:8 e5:8','c5:6 b4:2 a4:8','f4:8 c5:8','a4:6 g4:2 f4:8','d5:8 a4:8','f5:6 e5:2 d5:8','e5:8 b4:8','g#4:8 e4:8'],lv:'sine',drone:1,bell:1},
 triumph:{bpm:104,sw:0,scale:[2,4,6,7,9,11,1],ch:[[50,0],[43,0],[50,0],[45,0],[47,1],[43,0],[45,0],[50,0]],lead:['d5:2 d5:2 f#5:4 a5:4 d6:4','b5:6 a5:2 g5:8','f#5:2 f#5:2 a5:4 d6:4 f#6:4','e6:8 c#6:4 a5:4','d6:4 b5:4 f#5:4 b5:4','g5:4 b5:4 d6:6 b5:2','a5:4 c#6:4 e6:4 a5:2 c#6:2','d6:12 -:4'],lv:'square',arp:1,pad:1,beat:1,march:1},
 thorn:{bpm:66,sw:0,scale:[4,6,7,9,11,0,2,3],ch:[[40,1],[40,1],[36,0],[35,0]],lead:['e3:4 -:2 g3:2 b3:6 -:2','a3:2 g3:2 e3:8 -:4','c3:4 -:2 e3:2 g3:6 -:2','f#3:4 d#3:4 b2:8'],lv:'triangle',stomp:1,tuba:1},
 bottie:{bpm:120,sw:0,scale:[4,6,7,9,11,0,2,3],ch:[[40,1],[40,1],[36,0],[38,0],[40,1],[43,0],[45,1],[47,0]],lead:['e5:2 e5:2 g5:2 b5:2 e6:4 d6:2 b5:2','g5:4 -:2 b5:2 b5:4 a5:2 g5:2','e5:2 e5:2 g5:2 c6:2 e6:4 d6:2 c6:2','f#5:4 -:2 a5:2 d6:6 -:2','b5:2 b5:2 e6:2 b5:2 g5:4 e5:4','d6:2 b5:2 g5:2 b5:2 d6:4 b5:4','c6:2 a5:2 e5:2 a5:2 c6:4 e6:4','d#6:4 b5:4 f#5:4 b5:4'],lv:'square',arp:1,beat:1,stac:1},
 louie:{bpm:138,sw:0,scale:[5,7,9,10,0,2,4],ch:[[41,0],[41,0],[46,0],[48,0],[41,0],[38,1],[46,0],[41,0]],lead:['f5:2 a5:2 c6:2 a5:2 f5:2 a5:2 c6:4','d6:2 c6:2 a5:2 f5:2 g5:4 -:4','a#5:2 d6:2 f6:2 d6:2 a#5:2 d6:2 f6:4','e6:2 c6:2 g5:2 c6:2 e6:4 -:4','f5:2 a5:2 c6:2 f6:2 e6:2 c6:2 a5:4','d6:2 f6:2 d6:2 a5:2 f5:4 a5:4','a#5:2 d6:2 a#5:2 g5:2 f5:2 a#5:2 d6:4','f6:4 c6:4 f5:6 -:2'],lv:'square',skank:1,bounce:1,beat:1,stac:1}};
const SCENE_MUS={dawn:'mystery',open:'lantern',ranger:'lantern',scout:'lantern',marks:'lantern',s2:'lantern',s3:'lantern',key:'lantern',lens:'lantern',book:'lantern',moon:'lantern',
 van:'van',road:'van',job:'van',sesh:'van',fog:'van',munch:'van',knock:'van',hottub:'van',leak:'van',thorn:'thorn',watch:'thorn',slide:'thorn',blaze:'triumph',relight:'triumph',home:'triumph',
 call:'mystery',coast:'mystery',arch:'mystery',rest:'mystery',hum:'mystery',dc:'bottie',nuke:'bottie',bessie:'mystery',dream:'louie',zoomies:'louie',button:'louie'};
const scmHz=m=>440*Math.pow(2,(m-69)/12),scmNote=n=>{const m=/^([a-g])(#?)(\d)$/.exec(n);return m?[0,2,4,5,7,9,11]['cdefgab'.indexOf(m[1])]+(m[2]?1:0)+12*(+m[3]+1):-1},
 scmLead=str=>{const out=[];let at=0;for(const tk of str.split(' ')){const [n,l]=tk.split(':');if(n!=='-')out.push([at,scmNote(n),+l]);at+=+l}return out};
function scmTone(ctx,dest,type,f,t,d,vol,o){o=o||{};const os=ctx.createOscillator(),ga=ctx.createGain(),a=o.a||.012,rl=o.r||.08;os.type=type;os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
 if(o.vib){const lf=ctx.createOscillator(),lg=ctx.createGain();lf.frequency.value=o.vib;lg.gain.value=f*.006;lf.connect(lg);lg.connect(os.frequency);lf.start(t);lf.stop(t+d+rl+.02)}
 ga.gain.setValueAtTime(0,t);ga.gain.linearRampToValueAtTime(vol,t+a);if(o.dec)ga.gain.exponentialRampToValueAtTime(Math.max(.0006,vol*o.dec),t+d);else ga.gain.setValueAtTime(vol,t+Math.max(a,d-.01));ga.gain.linearRampToValueAtTime(0,t+d+rl);
 os.connect(ga);ga.connect(dest);os.start(t);os.stop(t+d+rl+.02)}
function scmHit(ctx,dest,t,d,vol,type,fq){const b=ctx.__nz||(ctx.__nz=(()=>{const n=ctx.sampleRate>>1,bf=ctx.createBuffer(1,n,ctx.sampleRate),c=bf.getChannelData(0);let s=12345;for(let i=0;i<n;i++){s=(s*1103515245+12345)&0x7fffffff;c[i]=s/0x3fffffff-1}return bf})()),q=ctx.createBufferSource(),f=ctx.createBiquadFilter(),ga=ctx.createGain();
 q.buffer=b;f.type=type;f.frequency.value=fq;ga.gain.setValueAtTime(vol,t);ga.gain.exponentialRampToValueAtTime(.0008,t+d);q.connect(f);f.connect(ga);ga.connect(dest);q.start(t,(t*7.13)%.2,d+.02)}
/* schedules one bar of a theme starting at time t; returns the time the bar ends */
function scmBar(ctx,dest,T,bar,t){const sd=60/T.bpm/4,at=s=>t+(s+(s%2?T.sw:0))*sd,c=T.ch[bar%T.ch.length],R=c[0],third=c[1]?3:4,tri=[0,third,7];
 for(const [s,m,l] of scmLead(T.lead[bar%T.lead.length])){const d=(T.stac?Math.min(l,1.4):l-.25)*sd;scmTone(ctx,dest,T.lv,scmHz(m),at(s),d,T.lv==='square'?.05:T.lv==='sine'?.11:.1,{vib:l>=6&&!T.bell?5:0,dec:T.bell?.12:T.stac?.4:.7,r:T.bell?.5:.08})}
 if(T.pad)for(const k of tri)scmTone(ctx,dest,'sine',scmHz(R+12+k),t,sd*15.5,.028,{a:.25,r:.3});
 if(T.arp)for(let s=0;s<16;s+=2)scmTone(ctx,dest,'triangle',scmHz(R+12+[0,7,12+third,7,12,7,12+third,7][s>>1]),at(s),sd*1.7,.04,{dec:.25});
 if(T.drone){scmTone(ctx,dest,'sine',scmHz(R),t,sd*16,.1,{a:.6,r:.5});scmTone(ctx,dest,'sine',scmHz(R+7)*1.003,t,sd*16,.05,{a:.8,r:.5})}
 if(T.bell)for(const s of [4,12])scmTone(ctx,dest,'sine',scmHz(R+36+tri[(bar+(s>>3))%3]),at(s),sd*3.5,.03,{dec:.05,r:.4});
 if(T.skank)for(const s of [2,6,10,14])for(const k of tri)scmTone(ctx,dest,'square',scmHz(R+12+k),at(s),sd*.8,.016,{dec:.3,r:.03});
 if(T.reggae)for(const [s,k,l] of [[0,0,3],[6,0,2],[8,-5,3],[12,-2,2],[14,0,1.6]])scmTone(ctx,dest,'triangle',scmHz(R-12+k),at(s),sd*l,.2,{dec:.6});
 if(T.bounce)for(const [s,k] of [[0,0],[4,-5],[8,0],[12,-5]])scmTone(ctx,dest,'triangle',scmHz(R-12+k),at(s),sd*2.4,.17,{dec:.4});
 if(T.march)for(const [s,k,l] of [[0,0,6],[8,0,3],[12,-5,3]])scmTone(ctx,dest,'triangle',scmHz(R-12+k),at(s),sd*l,.17,{dec:.6});
 if(T.tuba)for(const [s,k,l] of [[0,0,4],[6,0,1.6],[8,7,4]])scmTone(ctx,dest,'square',scmHz(R-12+k),at(s),sd*l,.05,{dec:.5,a:.03});
 if(T.stomp)for(const s of [0,8])scmTone(ctx,dest,'sine',95,at(s),.22,.3,{to:38,dec:.05,a:.004});
 if(T.drop){scmTone(ctx,dest,'sine',110,at(8),.16,.3,{to:44,dec:.05,a:.004});scmHit(ctx,dest,at(8),.09,.06,'bandpass',1700);for(const s of [2,6,10,14])scmHit(ctx,dest,at(s),.035,.03,'highpass',7000)}
 if(T.beat){for(const s of [0,8])scmTone(ctx,dest,'sine',120,at(s),.14,.26,{to:46,dec:.05,a:.004});for(const s of [4,12])scmHit(ctx,dest,at(s),.1,.07,'bandpass',1900);for(let s=0;s<16;s+=2)scmHit(ctx,dest,at(s),.03,.022,'highpass',7500)}
 return t+16*sd}
const SCM={name:'',g:null,bar:0,next:0};
function scmStop(){const g=SCM.g;SCM.name='';SCM.g=null;if(g&&ac){try{g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(0,ac.currentTime,.18)}catch(e){}later(()=>{try{g.disconnect()}catch(e){}},2500)}}
function scmTick(){if(!ac)return;const want=state==='c3'&&c3q&&meta.mus?SCENE_MUS[c3q.key]||'lantern':'';
 if(want!==SCM.name){scmStop();if(want){SCM.name=want;SCM.g=ac.createGain();SCM.g.gain.value=0;SCM.g.connect(ac.destination);SCM.bar=0;SCM.next=ac.currentTime+.12}}
 if(!SCM.name)return;SCM.g.gain.setTargetAtTime(Math.pow(meta.mus/10,2)*1.5,ac.currentTime,.15);
 let n=0;while(SCM.next<ac.currentTime+.4&&n++<3){if(SCM.next<ac.currentTime-.05)SCM.next=ac.currentTime+.05; /* the tab was asleep: pick up from now, not from then */SCM.next=scmBar(ac,SCM.g,SCM_T[SCM.name],SCM.bar++,SCM.next)}}

function bindBtn(id,key){const el=$(id);if(!el)return;
 el.addEventListener('pointerdown',e=>{e.preventDefault();unlock();keys[key]=1;el.classList.add('on');try{el.setPointerCapture(e.pointerId)}catch(_){}} );
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>el.addEventListener(n,()=>{keys[key]=0;el.classList.remove('on')}));}
bindBtn('bA','a');bindBtn('bB','b');bindBtn('bX','x');bindBtn('bY','y');bindBtn('bSel','sel');bindBtn('bSta','start');
const dp=$('dpad');
const DIRS={'0':[1,0],'1':[1,1],'2':[0,1],'3':[-1,1],'4':[-1,0],'-4':[-1,0],'-3':[-1,-1],'-2':[0,-1],'-1':[1,-1]};
function dpSet(e){const b=dp.getBoundingClientRect(),x=e.clientX-(b.left+b.width/2),y=e.clientY-(b.top+b.height/2);let v=[0,0];
 if(Math.hypot(x,y)>b.width*.09)v=DIRS[Math.round(Math.atan2(y,x)/(Math.PI/4))]||[0,0];
 keys.right=v[0]>0?1:0;keys.left=v[0]<0?1:0;keys.down=v[1]>0?1:0;keys.up=v[1]<0?1:0;dp.style.setProperty('--tx',v[0]);dp.style.setProperty('--ty',v[1]);}
function dpClr(){keys.left=keys.right=keys.up=keys.down=0;dp.style.setProperty('--tx',0);dp.style.setProperty('--ty',0);}
let dpDown=false;
if(dp){dp.addEventListener('pointerdown',e=>{e.preventDefault();unlock();dpDown=true;try{dp.setPointerCapture(e.pointerId)}catch(_){ }dpSet(e)});
dp.addEventListener('pointermove',e=>{if(dpDown)dpSet(e)});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>dp.addEventListener(n,()=>{dpDown=false;dpClr()}));}
const KM={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',z:'a',j:'a',' ':'a',x:'b',k:'b',c:'x',l:'x',v:'y',i:'y',q:'sel',e:'sel',Shift:'sel',Enter:'start',p:'start'};
addEventListener('keydown',e=>{const k=KM[e.key]||KM[e.key.toLowerCase()];if(k){keys[k]=1;unlock();e.preventDefault()}});
addEventListener('keyup',e=>{const k=KM[e.key]||KM[e.key.toLowerCase()];if(k)keys[k]=0});
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){persist(true);try{ac&&ac.suspend()}catch(e){}}else{try{ac&&ac.resume()}catch(e){}}});

/* ---------- text (drawn at double resolution so it stays sharp) ---------- */
const FS={1:10,2:11,3:15,4:19,5:25};
function setF(sc){g.font='700 '+FS[sc]+'px ui-monospace,"SF Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace';g.textBaseline='top';}
function tw0(s,sc=2){setF(sc);const m=g.measureText(String(s));return Math.ceil((m&&m.width)||String(s).length*FS[sc]*.6);}
/* test hook: when TBX is an array, every text box drawn is recorded (in logical pixels) so a test can check for overlaps */
let TBON=false,TBX=null,TBL=[];
/* Rootdeep (cartridge 3) places text by the real cap height, so the letters' tops land exactly at y on every font.
   With a 'top' baseline, iPhone's SF Mono draws a few pixels lower than desktop fonts, which pushed text onto the
   bottom edge of tags and boxes. Sprouts keeps its own tuned placement. */
const CAPH={};
function capOf(sc){if(CAPH[sc]===undefined){setF(sc);g.textBaseline='alphabetic';const m=g.measureText('H');CAPH[sc]=(m&&m.actualBoundingBoxAscent)||FS[sc]*.72;g.textBaseline='top'}return CAPH[sc]}
function text0(s,x,y,sc=2,c='#fff',sh='#181020'){s=String(s);const capN=false,cy=0;setF(sc);if(TBX){const m=g.getTransform(),w=g.measureText(s).width;TBX.push({s,x:(m.a*x+m.e)/2,y:(m.d*y+m.f)/2,w:w*m.a/2,h:FS[sc]*.8*m.d/2,sq:Math.abs(m.a-2)>.01&&Math.abs(m.a-4)>.01})}
 if(capN){g.textBaseline='alphabetic';y+=cy}
 if(sh){g.lineJoin='round';g.lineWidth=2;g.strokeStyle=sh;g.strokeText(s,x,y);g.fillStyle=sh;g.fillText(s,x+1,y+1)}g.fillStyle=c;g.fillText(s,x,y);if(capN)g.textBaseline='top';}
function ctext0(s,y,sc=2,c,sh){const w=tw(s,sc);if(w>W-6){g.save();g.translate(3,0);g.scale((W-6)/w,1);text(s,0,y,sc,c,sh);g.restore()}else text(s,Math.round((W-w)/2),y,sc,c,sh);}
const tw=tw0,text=text0,ctext=ctext0;
function rtext(s,xr,y,sc=2,c,sh){text(s,xr-tw(s,sc),y,sc,c,sh);}
function wrapPx(s,maxW,sc=2){const out=[];let l='';for(const w of String(s).split(' ')){const t=l?l+' '+w:w;if(l&&tw(t,sc)>maxW){out.push(l);l=w}else l=t}if(l)out.push(l);return out;}
function petalIcon(x,y){r('#f8a0c8',x+1,y,3,5);r('#f8a0c8',x,y+1,5,3);r('#f8d040',x+2,y+2,1,1);}
function ticketIcon(x,y){r('#f8e060',x,y,8,5);r('#281c30',x+2,y+1,1,3);r('#c89010',x+4,y+1,3,1);r('#c89010',x+4,y+3,3,1);}

/* ---------- sprites ---------- */
function mk(rows,pal){const c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const x=c.getContext('2d');
 rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const p=pal[row[i]];if(p){x.fillStyle=p;x.fillRect(i,j,1,1)}}});return c;}
function flip(s){const c=document.createElement('canvas');c.width=s.width;c.height=s.height;const x=c.getContext('2d');x.translate(s.width,0);x.scale(-1,1);x.drawImage(s,0,0);return c;}
const pTop=['....kkkk....','...kcccck...','..kcCCccck..','.kcCCcccccc.','.kkkkkkkkkk.'],
 pBot=['..kkkkkkkk..','.kttttttttk.','.ktTttttTtk.','..kttttttk..','..kbbkkbbk..','..kkk..kkk..'];
function buildP(c,C,t,T){const pal={k:'#282038',c,C,f:'#f8dcb0',t,T,b:'#583828'};
 const o={pd:mk([...pTop,'.kffffffffk.','.kfkffffkfk.','.kffffffffk.',...pBot],pal),pu:mk([...pTop,'.kcccccccck.','.kcccccCcck.','.kcccccccck.',...pBot],pal),pr:mk([...pTop,'.kccffffffk.','.kccfffkfkk.','.kccffffffk.',...pBot],pal)};o.pl=flip(o.pr);return o;}
let SP={},FL=['#f8a0c8','#ffffff'],BAN='#e03040',RB=false,flSeed=0;
function applyLook(l){const c=STY.cap[l.cap],t=STY.coat[l.coat],f=STY.flower[l.flower];Object.assign(SP,buildP(c[1],c[2],t[1],t[2]));FL=[f[1],f[2]];RB=f[0]==='RAINBOW';BAN=STY.ban[l.ban][1];}
applyLook(meta.eq);
const grubRows=['....kkkkkkk.....','..kkpppppppkk...','.kppPPpppppppk..','kppPPpppspppppk.','kpppppppppkkkpk.','kppsppppppkwwkkk','kpppppppppkwkkmk','kpppppppppppkkmk','.kppppppppppkkk.','..kkpkkppkkpk...','...kk..kk..kk...'];
const GR={r:mk(grubRows,{k:'#282038',p:'#8858c8',P:'#b890f0',s:'#f8d858',w:'#ffffff',m:'#f8f0d0'})};GR.l=flip(GR.r);
const BO={r:mk(grubRows,{k:'#281820',p:'#b83848',P:'#f07878',s:'#f8d858',w:'#ffffff',m:'#f8f0d0'})};BO.l=flip(BO.r);
const CHR={
 ERIN:[['....kkkk....','...khHHhk...','..khHhhhhk..','.khhhhhhhhk.','.khffffffhk.','.khfkffkfhk.','.khffffffhk.','.khhffffhhk.','.khkddddkhk.','.kkdDddddkk.','..kddddddk..','.kddDdddddk.','.kddddddddk.','..kkbkkbkk..'],{k:'#282038',h:'#b84828',H:'#e87848',f:'#f8dcb0',d:'#9070d0',D:'#c0a8f0',b:'#583828'}],
 MARCUS:[['....kkkk....','..kkcccckk..','.kcCCcccccc.','kkkkkkkkkkkk','.kffffffffk.','.kfkffffkfk.','.krrffffrrk.','.krrrrrrrrk.','..kkkkkkkk..','.ksttttttsk.','.kstTttTtsk.','..kttttttk..','..kbbkkbbk..','..kkk..kkk..'],{k:'#282038',c:'#284878',C:'#5080b8',f:'#f8dcb0',r:'#704828',s:'#e8e0d0',t:'#e88020',T:'#f8c060',b:'#583828'}],
 RANGER:[['....kkkk....','...khhhhk...','...khHHhk...','kkkkbbbbkkkk','khhhhhhhhhhk','.kkffffffkk.','.kfkffffkfk.','.kffffffffk.','..kkkkkkkk..','.kttttttttk.','.ktTttttTtk.','..kttttttk..','..kooKKook..','..kkk..kkk..'],{k:'#282038',h:'#c8a060',H:'#e8c888',b:'#c03030',f:'#e8c098',t:'#506838',T:'#88a060',o:'#583828',K:'#282038'}],
 SCOUT:[['....kkkk....','...kcccck...','..kcCCccck..','.kccccccccc.','.kcffffffck.','.kwwkffkwwk.','.kcffffffck.','.kkcffffckk.','..kkkkkkkk..','.kttttttttk.','.ktTttttTtk.','..kttttttk..','..kbbkkbbk..','..kkk..kkk..'],{k:'#282038',c:'#3c8840',C:'#78c870',f:'#f8dcb0',w:'#e0f8ff',t:'#b89858',T:'#e0c888',b:'#583828'}]};
const CH={};for(const k in CHR)CH[k]=mk(CHR[k][0],CHR[k][1]);CH.DEREK=mk(CHR.MARCUS[0],{k:'#282038',c:'#1c4a98',C:'#2a6ad0',f:'#e8b088',r:'#8a5f30',s:'#e8b088',t:'#a03a2e',T:'#c85848',b:'#583828'});
const louieTop=['..kk....kk..........','.kook..kook....kkk..','.koeokkoeok...kooek.','.kooooooook..koeeok.','kokoooookok..koeok..','koeeokoeeokkkkook...','keeeeeeeeoooooook...','.keeekeeeoooooooook.','..kkeeeeoooooooooek.','....keeeooooooooeek.','....keekkkkkkkkkeek.'];
const louieA=[...louieTop,'....kek.kek..kek.kek','....kkk.kkk..kkk.kkk'],louieB=[...louieTop,'...kek..kek.kek..kek','...kkk..kkk.kkk..kkk'];
const LP={k:'#30201c',o:'#e89040',e:'#fff0d8'},LW={k:'#ffffff',o:'#ffffff',e:'#ffffff'};
const louieE=['....................','...kkkkkk......kkk..','kkkoooooookkk.kooek.','keeoooooooeekkoeeok.',...louieA.slice(4)];
const LOU={l:[mk(louieA,LP),mk(louieB,LP)],w:mk(louieA,LW)};LOU.r=LOU.l.map(flip);LOU.wr=flip(LOU.w);LOU.e=mk(louieE,LP);LOU.er=flip(LOU.e);LOU.ew=mk(louieE,LW);LOU.ewr=flip(LOU.ew);
const LOU_PET=['WOOF!','MORE SCRATCHES.','SQUIRREL?!','IS IT PATE TIME?','BEST DAY EVER.','ARF! ARF!','RIGHT THERE. YES.'];
function spSay(s,t=2.4){if(typeof LO!=='undefined'&&LO)LO.say={s,t}}

/* ---------- tiles ---------- */
function tile(fn){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');fn((col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h)});return c;}
const grassV=[[[2,3],[9,6],[13,12],[5,11]],[[4,5],[11,2],[8,13],[14,8]],[[1,9],[6,1],[12,5],[10,12]]];
const TL={
 grass:grassV.map((v,n)=>tile(p=>{p('#58b858',0,0,16,16);v.forEach(([a,b])=>{p('#3c9848',a,b,2,1);p('#3c9848',a,b-1,1,1)});v.forEach(([a,b])=>p('#84d870',(a+7)%15,(b+6)%15,1,1));
   if(n===2){p('#ffffff',7,8,3,1);p('#ffffff',8,7,1,3);p('#f8d040',8,8,1,1)}})),
 dirt:tile(p=>{p('#d8b878',0,0,16,16);[[2,2],[10,4],[6,9],[13,12],[3,13]].forEach(([a,b])=>p('#b89858',a,b,2,1));[[7,2],[12,8],[2,7]].forEach(([a,b])=>p('#f0d8a0',a,b,1,1))}),
 soil:tile(p=>{p('#8a5a3a',0,0,16,16);[3,8,13].forEach((y,i)=>{p('#6e4428',i*2,y,9,1);p('#6e4428',i*2+11,y,4,1)});[[5,1],[12,6],[3,11]].forEach(([a,b])=>p('#a87850',a,b,1,1))}),
 water:[0,1].map(f=>tile(p=>{p('#3888e0',0,0,16,16);[[1,3],[9,7],[4,12]].forEach(([a,b])=>{p('#78b8f8',(a+f*4)%13,b,4,1);p('#a8d8ff',(a+f*4+1)%13,b,1,1)})})),
 tree:tile(p=>{p('#1c5038',0,0,16,16);p('#2c7848',1,1,14,13);p('#2c7848',0,3,16,9);p('#3c9858',2,2,10,8);p('#60c070',3,3,4,2);p('#60c070',8,5,3,1);p('#143828',1,13,14,3);p('#143828',5,10,1,1);p('#143828',11,9,1,1)}),
 gate:[tile(p=>{p('#281810',1,2,14,13);p('#583020',2,3,12,11);p('#885030',2,5,12,1);p('#885030',3,9,10,1);p('#885030',4,12,9,1);[[3,3],[8,4],[12,7],[5,8],[10,11],[2,12]].forEach(([a,b])=>p('#f08030',a,b,1,2));p('#f8d858',8,3,1,1);p('#f8d858',5,7,1,1)}),
  tile(p=>{p('#207088',1,5,6,11);p('#207088',5,1,7,15);p('#207088',10,6,5,10);p('#60d8e8',2,6,4,9);p('#90f0f8',6,2,5,13);p('#48b0d0',11,7,3,8);p('#ffffff',7,3,1,4);p('#ffffff',3,7,1,2);p('#ffffff',12,8,1,1)}),
  tile(p=>{p('#583018',0,5,16,3);p('#583018',0,11,16,3);p('#b07840',0,5,16,2);p('#b07840',0,11,16,2);[2,10].forEach(x=>{p('#583018',x,1,4,15);p('#c89050',x+1,2,2,13);p('#e8b878',x+1,2,1,3)})})]};

TL.wood=tile(p=>{p('#c89860',0,0,16,16);p('#a87848',0,7,16,1);p('#a87848',0,15,16,1);p('#a87848',5,0,1,7);p('#a87848',12,8,1,7);p('#e0b880',1,1,3,1);p('#e0b880',7,9,3,1)});
/* ---------- state ---------- */
let map,fieldL,fieldW,P,LO,buds,sprouts,items,foes,gates,bugs,npcs,plots,parts,spawns,trail,squad,sel,day,dayT,shards,run,tod,gard,won,time=0,msg='',msgT=0,cam,cur,wr,aT,found,winT,sndT=0,duskSaid,achT=0,saveT=0,petOK=false;
let Z=1,VW=TVW,VH=TVH; /* VIEW in Settings: WIDE shows 320 of the valley across, CLOSE zooms 1.5x like the handheld */
function setView(){Z=POCKET||(meta&&meta.view)?1.5:1;VW=Math.ceil(TVW/Z);VH=Math.ceil(TVH/Z)}
let SCW=240,TRN=null,hop=null,pan=null,card=null,scn=null,scnDone=null,sceneQ=[];
let manT=0,needT=-1,inHome=false,parked=[],resid=[],cineI=0,cineT=0,cpage=0;
let home={res:Array(NT).fill(0),jobs:[0,0,0],up:0},hi=0;
const DOOR={x:33*16+8,y:17*16+2};
const homeTotal=()=>home.res.reduce((a,b)=>a+b,0),homeLv=()=>Math.min(10,(homeTotal()/5)|0),capNow=()=>CAP+5*homeLv()+2*(rankOf(meta.xp)[0]-1);
const inSoil=q=>q.x>=400&&q.x<512&&q.y>=352&&q.y<400,crewCount=()=>buds.filter(b=>!b.gard).length+sprouts.filter(inSoil).length+seeds.length;
const HCAP=[10,20,35,50],UPCOST=[200,600,1400],homeCap=()=>HCAP[home.up|0];
const LOU_AT=[0,30,90,180,320,500],LOU_AB=['FETCHES LOST SPROUTS','SHARP NOSE: MORE BERRIES','PACK LEADER: FETCHES GROUPS','DOGGY PADDLE: FETCHES FROM WATER','GUARD DOG: SCARES GRUBS','TREASURE HOUND: FINDS TICKETS'];
const petAsk=()=>{const e=npcs&&npcs[0];return !!e&&e.st==='active'&&e.ms[e.mi]&&e.ms[e.mi].id==='e3'&&e.ms[e.mi].get()<e.ms[e.mi].goal};
const louLv=()=>{let k=1;for(let i=1;i<LOU_AT.length;i++)if(meta.dog.xp>=LOU_AT[i])k=i+1;return k};
function louXP(n){const a=louLv();meta.dog.xp+=n;const b=louLv();if(b>a){news('LOUIE REACHED LEVEL '+b);spSay('NEW TRICK!',3);if(mornQ)mornQ.push('LOUIE LEARNED '+LOU_AB[b-1]);else say('LOUIE LEARNED '+LOU_AB[b-1],6);snd(784,.1);later(()=>snd(1175,.25),110);save()}}
let state='tv0',mi=0,ri=0,si=0,pi=0,look=null,dlg=null,dlgPage=0,toasts=[],flash='',flashT=0,capS={ph:'idle',t:0,it:null},eraseArm=0,resetArm=0,seti=0,setFrom='menu';
const say=(s,t=4)=>{msg=s;msgT=t};
const VERSION='1.0'; /* shown in Settings and at the end of the credits */
const SETROWS=['MUSIC','SOUND FX','VIEW','CONTROLS','CREDITS','IMPORT A SAVE','RESET PULLS','ERASE EVERYTHING'].filter(k=>!(POCKET&&k==='VIEW'));let impArm=0;
/* CALM REWARDS. A toast is for a moment worth stopping for. Rank-ups, baskets, daily asks, rewards, orders and
   Louie's levels are kept as the day's news and read out in the evening report (a second page, ALSO TODAY).
   What happens overnight is told in one line with the morning greeting, not as a stack of pop-ups. */
let mornQ=null,rainT=0;const toast=s=>{if(mornQ){mornQ.push(s);return}toasts.push({s,t:3.2})};
const news=s=>{if(typeof tod==='undefined'||!tod)return;(tod.news=tod.news||[]).push(s)};
function carve(x,y,w,h,t=G){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j*MW+i]=t;}
function tileAt(px,py){const tx=px>>4,ty=py>>4;if(tx<0||ty<0||tx>=MW||ty>=MH)return TR;return map[ty*MW+tx];}
function free(px,py,swim){const t=tileAt(px,py);return t<=2||t===7||(swim&&t===WA);}
function moveEnt(e,dx,dy,rr,swim){const nx=e.x+dx;if(free(nx-rr,e.y-rr,swim)&&free(nx+rr,e.y-rr,swim)&&free(nx-rr,e.y+rr,swim)&&free(nx+rr,e.y+rr,swim))e.x=nx;
 const ny=e.y+dy;if(free(e.x-rr,ny-rr,swim)&&free(e.x+rr,ny-rr,swim)&&free(e.x-rr,ny+rr,swim)&&free(e.x+rr,ny+rr,swim))e.y=ny;}
function bfs(swim){const d=new Int16Array(MW*MH).fill(-1),q=[HTY*MW+HTX];d[q[0]]=0;for(let h=0;h<q.length;h++){const c=q[h],cx=c%MW,cy=(c/MW)|0;
 for(const [ax,ay] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+ax,ny=cy+ay;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const n=ny*MW+nx,t=map[n];if(d[n]<0&&(t<=2||(swim&&t===WA))){d[n]=d[c]+1;q.push(n)}}}return d;}
function pathTo(sx,sy,tx,ty,swim){const s0=(sy>>4)*MW+(sx>>4),t0=(ty>>4)*MW+(tx>>4);if(s0===t0)return[{x:tx,y:ty}];const prev=new Int32Array(MW*MH).fill(-1),q=[s0];prev[s0]=s0;
 for(let h=0;h<q.length;h++){const c=q[h];if(c===t0)break;const cx=c%MW,cy=(c/MW)|0;for(const [ax,ay] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+ax,ny=cy+ay;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const n=ny*MW+nx,tt=map[n];if(prev[n]<0&&(tt<=2||(swim&&tt===WA))){prev[n]=c;q.push(n)}}}
 if(prev[t0]<0)return null;const out=[];for(let c=t0;c!==s0;c=prev[c])out.push({x:(c%MW)*16+8,y:((c/MW)|0)*16+8});return out.reverse();}
function fields(){fieldL=bfs(false);fieldW=bfs(true);}
function mkGate(sub,tiles,id){tiles.forEach(([x,y])=>map[y*MW+x]=GT);const cx=tiles.reduce((a,t)=>a+t[0],0)/tiles.length*16+8,cy=tiles.reduce((a,t)=>a+t[1],0)/tiles.length*16+8;
 const hp=[30,45,45,80,1e9,1e9][sub];gates.push({kind:'ga',id,sub,tiles,hp,max:hp,alive:true,on:[],x:cx,y:cy});}
function openGate(ga,fx){ga.alive=false;if(ga.id==='jobsite')marcusAt();ga.tiles.forEach(([x,y])=>{map[y*MW+x]=(ga.sub===3||x===28||y===20)?D:G;if(fx)puff(x*16+8,y*16+8,['#f08030','#90f0f8','#c89050','#e8c888','#b0a8c0','#f89040'][ga.sub],8,45)});ga.tiles.forEach(([x,y])=>bakeMark(x,y));
 ga.on.slice().forEach(b=>{b.tgt=null;b.z=0;b.st=d2(b,P.x,P.y)<80*80?'follow':'idle'});ga.on.length=0;fields();}
function mkItem(sub,x,y){const def={lens:{w:10,seeds:0,r:7},key:{w:2,seeds:0,r:5},berry:{w:1,seeds:1,r:4},big:{w:3,seeds:3,r:7},husk:{w:2,seeds:2,r:5},shard:{w:4,seeds:0,r:6},nectar:{w:1,seeds:0,r:5},pear:{w:8,seeds:4,r:8},trs:{w:3,seeds:0,r:5}}[sub];const it={kind:'it',sub,x,y,alive:true,on:[],...def};items.push(it);return it;}
function mkFoe(x,y,boss){const e={kind:'en',x,y,hx:x,hy:y,boss,r:boss?13:7,hp:boss?150:20,max:boss?150:20,alive:true,on:[],st:'wander',t:0,cd:0,cdP:0,shake:0,face:1,wx:x,wy:y,wt:0};foes.push(e);return e;}
function mkBug(sp,x,y){const q={kind:'bug',sp,x,y,hx:x,hy:y,wx:x,wy:y,t:0,r:3,alive:true,on:[],hid:false,fx:1};bugs.push(q);return q;}
function mkSprout(type,x,y,age=0){sprouts.push({x,y,type,age});}
function mkBud(type,stage,x,y){const b={type,stage,x,y,z:0,st:'follow',tgt:null,t:0,fx:1,mv:false,a:R(0,6),dead:false,nh:0,gard:false,xp:0,star:false};buds.push(b);return b;}
const stageOf=s=>s.age<12?0:s.age<30?1:2;
const str=it=>it.on.reduce((a,b)=>a+(b.type===1?2:1),0);
function soilSpot(){for(let n=0;n<10;n++){const x=R(404,508),y=R(357,396);if(!sprouts.some(s=>d2(s,x,y)<49))return[x,y];}return[R(404,508),R(357,396)];}
const kinds=()=>meta.bugs.filter(x=>x>0).length;
const gardeners=()=>buds.filter(b=>b.gard).length,gardCap=()=>Math.max(5,plots.length); /* one gardener a bed is plenty: more only empties the crew */
const inGarden=(x,y)=>gard.open&&x>=640&&x<832&&y>=48&&y<160;
/* garden beds */
const BEDS=[[44,8],[48,8],[42,8],[50,8],[44,6],[48,6],[42,6],[50,6],[44,4],[48,4],[42,4],[50,4]];
const bedCount=()=>gard.harv<8?4:gard.harv<25?8:12;
function syncBeds(){const n=bedCount();while(plots.length<n){const [tx,ty]=BEDS[plots.length];map[ty*MW+tx]=S;bakeMark(tx,ty);plots.push({kind:'plot',x:tx*16+8,y:ty*16+9,r:5,alive:true,on:[],st:0,dry:true,t:0,flower:0,prog:0,claim:0});}}
const needs=p=>p.st===0||p.st===4||p.dry;
const FLOWERS=[{n:'DAISY',pl:'DAISIES',v:3,g:15,at:0},{n:'TULIP',pl:'TULIPS',v:5,g:22,at:10},{n:'SUNFLOWER',pl:'SUNFLOWERS',v:8,g:32,at:30},{n:'MOONBLOOM',pl:'MOONBLOOMS',v:12,g:45,at:60}];
const seedsOpen=()=>FLOWERS.filter(f=>gard.harv>=f.at).length;
const SIGN={x:47*16+8,y:7*16+12};
function newOrder(){const k=(Math.random()*seedsOpen())|0,need=4+((Math.random()*4)|0);gard.order={k,need,have:0,rw:Math.round(need*FLOWERS[k].v*1.5)};}

function mkNPCs(){
 const N=(name,tx,ty,col,pal,intro,bye,ms)=>({name,x:tx*16+8,y:ty*16+8,col,spr:CH[name]||buildP(...pal).pd,intro,bye,ms,mi:0,st:'new'});
 npcs=[
  N('ERIN',31,19,'#c8a8f8',['#b84828','#e87848','#9070d0','#c0a8f0'],
   "Right then, Will. Let's start small.",
   "Look at it all, Will. The lantern's lit and the garden's blooming. Not bad for the three of us.",[
   {id:'e1',t:'PLUCK 6 SPROUTS',say:"See the sprouts in the soil below the lantern? Walk up to one and press A to pluck it. They'll follow you anywhere.",get:()=>run.plucked,goal:6,rw:10},
   {id:'e2',t:'BRING HOME 5 BERRIES',say:"Face a berry and press A to throw a sprout at it. They carry it home, and the lantern turns berries into new sprouts. Hold B to call everyone back.",get:()=>run.delivered,goal:5,rw:12},
   {id:'e3',t:'PET LOUIE 3 TIMES',say:"Louie sniffs out berries and rounds up strays. Stand still facing him and press A when the heart pops up.",get:()=>run.pets,goal:3,rw:10},
   {id:'e4',t:'PLUCK 3 BLOOMED',say:"Leave sprouts in the soil a while. Leaf, then bud, then bloom. Bloomed sprouts are faster and stronger.",get:()=>run.bloom,goal:3,rw:15,tk:1},
   {id:'e5',t:'HARVEST 5 FLOWERS',garden:1,say:"You're a natural, Will. I've unlocked my garden for you! Go east through the berry field, then north past the fence. I'll meet you there.",
    hint:"Throw sprouts at the soil beds. They plant, water and pick the flowers all on their own, and they keep at it for as long as you leave them here. Dews water fastest.",get:()=>gard.harv,goal:5,rw:20},
   {id:'e6',t:'STATION 5 GARDENERS',say:"Picked flowers land in the basket by the path. Walk over it to collect your petals. The sign beside it picks which seeds get planted. Leave five sprouts here as gardeners and we'll never run short.",get:()=>gardeners(),goal:5,rw:20,tk:1},
   {id:'e12',t:'BRING HOME THE KEY',key:1,say:"That key the gardeners dug up says FLOW PROS. It's Marcus's. He closed the pond road out west for a 'job' and lost it here. Have the crew carry it home, then take it to his gate.",get:()=>run.key?1:0,goal:1,rw:15},
   {id:'e11',t:'SEND 5 SPROUTS HOME',say:"Crew getting crowded? Our house is in the corner of the Lantern Field. Walk in the front door and use the desk. Sprouts that move in live there and take a job: picking berries, making petals or training Louie. You choose who does what.",get:()=>homeTotal(),goal:5,rw:25},
   {id:'e7',t:'HAVE 15 SPROUTS',wake:1,say:"Now, those shards. Fair warning: purple grubs are waking up out there. They can't hurt a sprout, only spook it back into the soil, and Louie barks when one's near. Grow the crew to 15 first.",get:()=>run.maxCrew,goal:15,rw:25},
   {id:'e8',late:"Four sun shards, I was going to say. And you've brought every one of them home already. Will!",t:'BRING HOME 4 SHARDS',say:"Four sun shards: one east, one north, one on the island out west, and one down south with Old Thornback. Ranger, Scout and Marcus know the way.",get:()=>shards,goal:4,rw:50,tk:1},
   {id:'e9',t:'HARVEST 30 FLOWERS',say:"The Lantern's whole and it still skips, and I can't fix that by staring at it. A garden I can fix. More flowers open more beds. Let's fill this place.",get:()=>gard.harv,goal:30,rw:60,tk:1},
   {id:'e10',t:'FILL 5 FLOWER ORDERS',say:"I've started taking flower orders, Will. The banner at the top of the garden shows what I need. Bigger flowers take longer but pay better, and every third order earns a capsule ticket.",get:()=>gard.orders,goal:5,rw:60,tk:1}]),
  N('RANGER',29,14,'#f8a070',['#c03030','#f07060','#805838','#b08860'],
   "Ranger. I watch the paths. Two are blocked. Stay on the dirt and we'll get along.","Paths are clear. Stay on the dirt.",[
   {id:'r1',late:"Bramble blocked the north path. I see you burned it already. Saves me asking.",t:'BURN THE BRAMBLE',say:"Bramble blocks the north path. Only orange Embers can burn it. Throw them right at it.",get:()=>gates[0].alive?0:1,goal:1,rw:15},
   {id:'r2',t:'FIND A PEB',say:"Gray Pebs sleep up north. They carry double, and grubs can't budge them.",get:()=>found[1]?1:0,goal:1,rw:10},
   {id:'r3',late:"The west path was sealed with crystal. Was. Your Pebs got there before I did.",t:'SMASH THE WEST CRYSTAL',say:"The west path is sealed with crystal. Only Pebs can smash it.",get:()=>gates[1].alive?0:1,goal:1,rw:15},
   {id:'r5',late:"I was going to ask you to bridge the Crooked River, past Scout. You already have. Willow Falls is on the other side.",t:'BUILD THE ORCHARD BRIDGE',say:"One more path. A river cuts off the north end of the orchard, past Scout. That's the Crooked River. Throw a crowd of sprouts at the stakes and they'll build a bridge. Any kind will do. Willow Falls is on the other side.",get:()=>gates[5].alive?0:1,goal:1,rw:25},
   {id:'r4',t:'WAKE OLD THORNBACK',say:"Those marks lead south, to Old Thornback's hollow. The old folk called him the guardian of the light. He sleeps like a boulder. It takes a whole crowd of sprouts climbing on him to wake him.",late:"Those marks led south, to Old Thornback's hollow. And you had already been to see him. The old folk called him the guardian of the light. Looks like they were right.",get:()=>run.boss?1:0,goal:1,rw:50,tk:1},
   {id:'r6',t:'WALK THE FOUR TRAIL POSTS',say:"One more. Not a chore. My grandmother set those posts. One for every road a keeper might come in by. Nobody came. I kept them standing. Go stand at each one. Let them get a look at you.",late:"My grandmother set those posts. One for every road a keeper might come in by. You've stood at all four already. They've had a look at you. Good.",get hint(){if(!postsWait())return undefined;return postsLeft().some(z=>z[0]==='PEBBLE BEACH')?"The beach post is down the pond road, and Marcus has padlocked his job site right across it. That one waits on his key. It'll keep. So will I.":"The last one is east of the orchard, behind a stone door I have never once seen open. It'll keep. So will I."},wait:postsWait,get:()=>postsSeen(),goal:4,rw:40,tk:1}]),
  N('SCOUT',47,22,'#a8f080',['#3c8840','#78c870','#b89858','#e0c888'],
   "I'm Scout. I write things down. Bugs, mostly. Everything, really. Somebody has to. Want to help?","That's the notebook full. It's in your Collection, under NOTEBOOK. Read it. Somebody should.",[
   {id:'s1',t:'FIND A ZIP',say:"Yellow Zip sprouts grow in the far corner of this field. Zips are the fastest sprouts there are.",get:()=>found[3]?1:0,goal:1,rw:10},
   {id:'s2',t:'CATCH 3 BUGS',say:"Throw a sprout at a bug to catch it. Ladybugs are slow. Butterflies need someone quick, like a Zip.",get:()=>run.bugs,goal:3,rw:15},
   {id:'s3',t:'BEAT 3 GRUBS',wake:1,say:"Purple grubs spook sprouts back into the soil. Throw a bunch at one at once. Embers shoo them off fastest.",get:()=>run.foes,goal:3,rw:20},
   {id:'s4',t:'CATCH 4 KINDS OF BUGS',say:"Some bugs only come out at dusk, and one lives over water. Catch 4 different kinds.",get:()=>kinds(),goal:4,rw:30,tk:1},
   {id:'s7',t:'SEE THE LANTERNWISP',say:"One more for the notebook, and it isn't a bug. A pale light walks at night. By the Lantern, by the old arch at the falls. I've tried to draw her for a year and never got close. You might. Go after dark. Walk, don't run.",late:"A pale light walks at night, by the Lantern and the old arch. I was going to ask you to find her. You've SEEN her? Sit down. Tell me everything. Slowly.",get:()=>run.wbSeen&&run.wbSeen.LANTERNWISP?1:0,goal:1,rw:30,tk:1},
   {id:'s5',t:'FIND 10 GLIMMERS',say:"Seen the little lights lying about? Glimmers. Motes of the Lantern, I think, from when it cracked. Three in every place. Walk over one and it's yours. Find me ten.",get:()=>glimHave(),goal:10,rw:30,tk:1},
   {id:'s6',t:'FIND 20 GLIMMERS',say:"Ten! I'm drawing a map. Some are past the bridge, some out west, and I'd bet the garden has its three. Twenty this time.",get:()=>glimHave(),goal:20,rw:50,tk:1}]),
  N('MARCUS',17,23,'#78c8f8',['#284878','#5080b8','#e88020','#f8c060'],
   "Bro. BRO. Will! Perfect timing. I've got the best idea anyone has ever had. A lazy river. Around the WHOLE valley. Dews as lifeguards. Waterslide off the lantern. Marcus Waterworks, bro.","Waterworks is basically done, bro. In my head. Go enjoy that lantern.",[
   {id:'m0',t:'FIND THE FLOW PROS KEY',say:"One thing first. We shut the pond road for a job. Padlocked it. Very professional. Then I lost the key. Derek says that's on me. It's somewhere with flowers, bro. I remember flowers.",late:"One thing first. We lost the key to our own job site. Wait. You FOUND it? Bro. Derek. DEREK. We're back in business.",get:()=>run.key?1:0,goal:1,rw:20},
   {id:'m1',t:'FIND A DEW',say:"First I need staff. Blue Dews grow on the north shore. They swim, nobody else does. Go grab me a Dew, bro.",get:()=>found[2]?1:0,goal:1,rw:10},
   {id:'m2',late:"See that island, bro? Future VIP section. There WAS a shard on it. You already got it. Respect.",t:'BRING THE ISLAND SHARD',say:"See that island, bro? Future VIP section. There's a shard on it. Send your Dews into the water and they'll swim out and haul it home. I'd do it myself but these are new shoes.",get:()=>run.isle?1:0,goal:1,rw:30},
   {id:'m3',t:'CATCH A DRAGONFLY',say:"Last thing. Waterworks needs a mascot. Dragonflies over the pond, bro. Only a Dew can reach one. I've caught like a hundred. ...I've caught zero. Send one!",get:()=>meta.bugs[3]?1:0,goal:1,rw:20,tk:1},
   {id:'m4',t:'WIN THE BET: 8 BERRIES TODAY',bet:1,say:"Double or nothing, bro. I bet you forty petals your little guys can't haul eight berries home before the sun goes down. Today. Clock's running.",hint:"Eight berries home before dark, bro. If the sun beats you it's nothing, and we go again tomorrow. Double or nothing.",get:()=>betGot(),goal:8,rw:40,tk:1}])];
}
function init(){sceneQ.length=0; /* a scene queued in the last game does not follow Will into a new one */
 map=new Uint8Array(MW*MH).fill(TR);
 carve(21,15,14,11);carve(35,19,4,3);carve(39,13,14,13);carve(47,15,3,2,WA);carve(43,19,2,2,TR);
 carve(27,10,3,5);carve(19,2,18,8);carve(18,19,3,3);carve(3,12,15,15);carve(5,14,11,11,WA);carve(9,18,3,3);
 carve(27,26,3,5);carve(19,31,18,7);carve(40,3,12,7);carve(45,10,2,3);
 carve(53,19,2,3);carve(55,14,13,12);carve(59,19,2,2,TR);carve(64,16,2,2,TR);carve(61,23,2,1,WA);carve(4,27,2,3);carve(3,30,13,9);carve(3,33,13,2,D);carve(3,35,13,4,WA);
 carve(55,2,13,9);carve(55,2,5,3,WA);carve(55,5,2,6,WA);carve(55,11,13,2,WA);carve(60,13,2,1); /* Willow Falls: pool, stream, river, and the bank the bridge starts from */
 coastCarve();
 for(let x=18;x<=67;x++)if(map[20*MW+x]===G)map[20*MW+x]=D;
 for(let y=3;y<=36;y++)if(map[y*MW+28]===G)map[y*MW+28]=D;
 for(let y=7;y<=13;y++){map[y*MW+45]=D;map[y*MW+46]=D}
 for(let y=5;y<=19;y++)if(map[y*MW+61]===G)map[y*MW+61]=D;
 carve(25,22,7,3,S);carve(32,15,3,2,6);carve(45,30,11,7,7);home={res:Array(NT).fill(0),jobs:[0,0,0],up:0};
 gates=[];mkGate(0,[[27,12],[28,12],[29,12]],'northBramble');mkGate(1,[[19,19],[19,20],[19,21]],'westCrystal');mkGate(1,[[27,27],[28,27],[29,27]],'southCrystal');mkGate(0,[[27,29],[28,29],[29,29]],'southBramble');mkGate(2,[[45,11],[46,11]],'gardenFence');
 BR.clear();[[60,11],[61,11],[60,12],[61,12]].forEach(([x,y])=>BR.add(y*MW+x));mkGate(3,[[60,11],[61,11],[60,12],[61,12]],'orchardBridge');coastGates();mkGate(5,[[18,19],[18,20],[18,21]],'jobsite');
 buds=[];sprouts=[];items=[];foes=[];bugs=[];parts=[];trail=[];squad=[];toasts=[];plots=[];seeds=[];bakeDirty=true;mkWbuds();
 P={x:HX,y:HY+22,dx:0,dy:1,anim:0,stun:0,kx:0,ky:0,pluck:0,pl:null,mv:false,idle:0,tr:0};
 LO={x:HX-22,y:HY+26,sx:HX-22,sy:HY+26,st:'follow',t:0,tt:0,dt:0,fx:1,mv:false,cd:1,bark:3,alert:0,dig:R(25,40),tg:null,tx:0,ty:0};
 run={seen:{'LANTERN FIELD':1},grubs:false,plucked:0,delivered:0,bloom:0,pets:0,foes:0,bugs:0,maxCrew:0,boss:false,isle:false};
 tod={berries:0,flowers:0,bugs:0,spooked:0};gard={open:false,harv:0,basket:0,seed:0,order:null,orders:0};won=false;
 fields();
 const c=(tx,ty)=>[tx*16+8,ty*16+8];
 spawns=[];
 [[23,17],[33,17],[22,24],[41,15],[45,22],[50,15],[42,24],[48,19],[20,8],[31,3],[35,8],[9,18],[11,20]].forEach(([x,y])=>spawns.push({k:'berry',x,y}));
 [[46,23],[21,33],[35,36],[24,6]].forEach(([x,y])=>spawns.push({k:'big',x,y}));
 [[44,16],[49,23],[30,6],[4,26]].forEach(([x,y])=>spawns.push({k:'grub',x,y}));
 [[0,24,18],[0,42,18],[0,49,21],[1,22,7],[1,33,7],[2,45,14],[2,41,23],[2,32,23],[3,7,16],[3,13,22],[4,26,17],[4,30,5],[4,46,20],[5,22,36],[2,43,5],[0,49,5]].forEach(([sp,x,y])=>spawns.push({k:'bug',sp,x,y}));
 [[57,16],[60,22],[64,14],[66,23],[5,31],[12,31],[14,32]].forEach(([x,y])=>spawns.push({k:'berry',x,y}));[[59,17],[62,16],[66,19],[57,24],[63,21],[10,32]].forEach(([x,y])=>spawns.push({k:'big',x,y}));
 spawns.push({k:'grub',x:63,y:24});[[6,62,18],[6,58,21],[7,7,33],[7,12,34],[8,24,5],[8,43,16],[9,4,20],[9,16,15]].forEach(([sp,x,y])=>spawns.push({k:'bug',sp,x,y}));[[2,60,17],[2,64,22],[0,58,23],[3,6,36],[3,12,36],[1,13,32]].forEach(([sp,x,y])=>spawns.push({k:'bug',sp,x,y}));
 [[62,4],[66,3],[65,9],[58,7]].forEach(([x,y])=>spawns.push({k:'berry',x,y}));[[64,6],[58,9]].forEach(([x,y])=>spawns.push({k:'big',x,y}));spawns.push({k:'pear',x:66,y:6});
 [[63,3],[59,6],[41,22],[34,6],[62,18],[33,33]].forEach(([x,y])=>spawns.push({k:'nectar',x,y}));[[9,57,8],[3,57,3],[4,64,8],[4,60,9],[2,65,4],[8,62,9]].forEach(([sp,x,y])=>spawns.push({k:'bug',sp,x,y}));
 coastSpawns();
 spawns.forEach(s=>s.id=s.k+(s.sp===undefined?'':s.sp)+'@'+s.x+','+s.y);marcusAt();glimInit(); /* save ids: append new spawns at the end only */
 respawn();
 mkItem('shard',...c(51,19));const s2=mkItem('shard',...c(34,4));s2.w=6;const s3=mkItem('shard',...c(10,19));s3.w=5;s3.isle=true;
 mkFoe(...c(28,35),true);
 for(let i=0;i<6;i++){const [x,y]=soilSpot();mkSprout(0,x,y,8)}
 for(let i=0;i<5;i++)mkSprout(1,(21+i)*16+8,4*16+8,0);
 for(let i=0;i<5;i++)mkSprout(2,(6+i*2)*16+8,12*16+10,0);
 for(let i=0;i<3;i++)mkSprout(2,(6+i*3)*16+8,34*16+10,0);for(let i=0;i<4;i++)mkSprout(5,(58+i*2)*16+8,15*16+4,0);for(let i=0;i<4;i++)mkSprout(4,(45+i)*16+8,3*16+6,0);
 [[51,24],[52,24],[51,25],[52,25]].forEach(([x,y])=>mkSprout(3,x*16+8,y*16+6,0));for(let i=0;i<3;i++)mkSprout(4,(33+i)*16+8,4*16+8,0); /* a few Leafs in the North Meadow, so greens do not wait on the garden */
 for(let i=0;i<3;i++)mkSprout(2,(62+i)*16+8,2*16+10,0);for(let i=0;i<2;i++)mkSprout(5,(66+i)*16+4,9*16+8,0);
 mkNPCs();marcusAt();syncBeds();
 sel=0;day=1;dayT=0;shards=0;wr=0;aT=0;winT=0;duskSaid=false;found=Array(NT).fill(false);
 cam={x:P.x-VW/2,y:P.y-VH/2};cur={x:P.x,y:P.y+56};msg='';msgT=0;inHome=false;parked=[];newSpark();
}
/* where each kind grows wild. Every morning a patch that has been picked grows back up to two, so a kind is never used up */
const WILDP=[[1,[[21,4],[22,4],[23,4],[24,4],[25,4]],8,8],[2,[[6,12],[8,12],[10,12],[12,12],[14,12]],8,10],[2,[[6,34],[9,34],[12,34]],8,10],[2,[[62,2],[63,2],[64,2]],8,10],[5,[[58,15],[60,15],[62,15],[64,15]],8,4],[5,[[66,9],[67,9]],4,8],[4,[[45,3],[46,3],[47,3],[48,3]],8,6],[4,[[33,4],[34,4],[35,4]],8,8],[3,[[51,24],[52,24],[51,25],[52,25]],8,6]];
function wildRegrow(first){let n=0;for(const [t,pts,ox2,oy2] of WILDP){if(t===4&&pts[0][0]>=45&&!gard.open)continue;let k=0;for(const [tx,ty] of pts){if(k>=(first?9:2))break;const x=tx*16+ox2,y=ty*16+oy2;if(!sprouts.some(q=>Math.abs(q.x-x)<5&&Math.abs(q.y-y)<5)){mkSprout(t,x,y,0);k++;n++}}}return n}
function respawn(){for(const s of spawns){if((s.ref&&s.ref.alive)||(s.k==='grub'&&!run.grubs)||(s.x>=70&&!coastLive(s)))continue;const x=s.x*16+8,y=s.y*16+8;s.ref=s.k==='grub'?mkFoe(x,y,false):s.k==='bug'?mkBug(s.sp,x,y):mkItem(s.k,x,y);}}
function openGarden(fx){if(gard.open)return;gard.open=true;if(!gard.order)newOrder();openGate(gates[4],fx);const e=npcs[0];e.x=46*16+8;e.y=5*16+8;}

/* ---------- save / load of the run ---------- */
const LEGACY_NPC={ERIN:['e1','e2','e3','e4','e5','e6','e7','e8','e9'],RANGER:['r1','r2','r3','r4'],SCOUT:['s1','s2','s3','s4'],MARCUS:['m1','m2','m3']};
const LEGACY_GATES=['northBramble','westCrystal','southCrystal','southBramble','gardenFence'];
function snap(){const sid=o=>{const q=spawns.find(q=>q.ref===o);return q?q.id:''},G2={},N2={};
 gates.forEach(q=>G2[q.id]=[q.alive?1:0,Math.round(q.hp)]);npcs.forEach(n=>N2[n.name]=[n.st==='done'?'':n.ms[n.mi].id,n.st]);
 return{v:3,day,dayT:Math.round(dayT),shards,found,sel,run,tod,won,px:(inHome?DOOR.x:P.x)|0,py:(inHome?DOOR.y+12:P.y)|0,gates:G2,npcs:N2,
 sprouts:sprouts.concat(seeds.map(q=>({type:q.type,x:q.tx,y:q.ty,age:0}))).map(q=>[q.type,q.x|0,q.y|0,Math.round(q.age)]),buds:buds.map(b=>[b.type,b.stage,b.gard?1:0,b.x|0,b.y|0,Math.round(b.xp||0)]),home,
 items:items.filter(q=>q.alive).map(q=>[q.sub,q.x|0,q.y|0,q.w,q.isle?1:0,sid(q),q.tri===undefined?-1:q.tri]),foes:foes.filter(e=>e.alive).map(e=>[e.hx,e.hy,e.boss?1:0,Math.round(e.hp),sid(e)]),
 plots:plots.map(p=>[p.st,p.dry?1:0,Math.round(p.t),p.flower]),gard};}
function upgradeSave(o){if(o.v>=3)return o; /* version 2 stored gates, people and spawns by position */
 const G2={},N2={},names=['ERIN','RANGER','SCOUT','MARCUS'],sid=i=>i>=0&&spawns[i]?spawns[i].id:'';
 (o.gates||[]).forEach((q,i)=>{if(LEGACY_GATES[i])G2[LEGACY_GATES[i]]=q});
 (o.npcs||[]).forEach((q,i)=>{const L=LEGACY_NPC[names[i]];if(L)N2[names[i]]=[q[1]==='done'||!L[q[0]]?'':L[q[0]],q[1]==='done'||L[q[0]]?q[1]:'done']});
 o.items=(o.items||[]).map(q=>[q[0],q[1],q[2],q[3],q[4],sid(q[5])]);o.foes=(o.foes||[]).map(q=>[q[0],q[1],q[2],q[3],sid(q[4])]);
 o.plots=(o.plots||[]).map(q=>[q[0],q[1],q[2],0]);o.gates=G2;o.npcs=N2;o.v=3;return o;}
function restore(o){init();o=upgradeSave(o);day=o.day;dayT=o.dayT;shards=o.shards;found=o.found;while(found.length<NT)found.push(false);sel=o.sel;run=Object.assign(run,o.run);tod=Object.assign(tod,o.tod||{});won=!!o.won;gard=Object.assign(gard,o.gard,{open:false});
 gates.forEach(q=>{const k=o.gates[q.id];if(!k)return;if(!k[0]&&q.id!=='gardenFence')openGate(q);else q.hp=k[1]});
 npcs.forEach(n=>{const k=o.npcs[n.name];if(!k)return;if(k[1]==='done'){n.st='done';n.mi=n.ms.length;return}const i=n.ms.findIndex(m=>m.id===k[0]);n.mi=Math.max(0,i);n.st=k[1]==='new'&&i<=0?'new':'active'});
 if(o.home&&o.home.res){const t=o.home.res.reduce((a,b)=>a+b,0);home={res:o.home.res.slice(0,NT),jobs:(o.home.jobs||[0,t,0]).slice(0,3),up:o.home.up|0};while(home.res.length<NT)home.res.push(0)}
 if(o.gard&&o.gard.open)openGarden();if(run.call&&!run.leak&&(run.lens||o.items.some(q=>q[0]==='lens'))){run.leak=1;run.leakAsk=1}if(run.lit&&!run.fin){run.fin=1;run.finDay=day}
 P.x=o.px;P.y=o.py;if(!free(P.x,P.y,false)){P.x=HX;P.y=HY+22}LO.x=LO.sx=P.x-18;LO.y=LO.sy=P.y+4;
 sprouts=[];o.sprouts.forEach(q=>mkSprout(q[0],q[1],q[2],q[3]));
 buds=[];o.buds.forEach((q,i)=>{const b=mkBud(q[0],q[1],P.x+((i%7)-3)*5,P.y+6+((i/7)|0)*4);b.xp=q[5]||0;b.star=b.xp>=40;if(q[2]&&gard.open){b.gard=true;b.st='tend';b.x=q[3];b.y=q[4];b.t=R(0,1)}else if(!free(b.x,b.y,false)){b.x=P.x;b.y=P.y}});
 items=[];foes=[];spawns.forEach(q=>{if(q.k!=='bug')q.ref={alive:false}});
 o.items.forEach(q=>{const it=mkItem(q[0],q[1],q[2]);it.w=q[3];it.isle=!!q[4];if(q[6]>=0)it.tri=q[6];const sp=spawns.find(k=>k.id===q[5]);if(sp)sp.ref=it});
 o.foes.forEach(q=>{const e=mkFoe(q[0],q[1],!!q[2]);e.hp=q[3];const sp=spawns.find(k=>k.id===q[4]);if(sp)sp.ref=e});
 plots=[];syncBeds();(o.plots||[]).forEach((q,i)=>{const p=plots[i];if(p){p.st=q[0];p.dry=!!q[1];p.t=q[2];p.flower=Math.min(FLOWERS.length-1,q[3]|0)}});
 if(gard.open&&!gard.order)newOrder();
 if(!o.gates.jobsite&&!run.key){const e=npcs[0],k=e.ms.findIndex(m=>m.id==='e12');if(e.st==='done'||e.mi>k||npcs[3].st!=='new'||!gates[1].alive){run.key=1;if(e.st!=='done'&&e.ms[e.mi].id==='e12')e.mi++}}
 if(run.key){const j=coastGate('jobsite');if(j.alive&&!o.gates.jobsite)openGate(j)}else if(npcs[0].st==='active'&&npcs[0].ms[npcs[0].mi].id==='e12')keySpawn();marcusAt();
 if(shards>=4)won=true; /* the page was closed during the ending. (A lens that is home but not yet lit plays its scene that night.) */
 fields();digSync();cam.x=P.x-VW/2;cam.y=P.y-VH/2;}
let awayMsg=0;
function awayGrowth(){if(!live||!gard.open||!SAVE.t)return;const hrs=Math.min(8,(Date.now()-SAVE.t)/36e5);if(hrs<.17)return;const n=Math.min(gardeners(),plots.length);if(!n)return;
 const add=Math.min(150-gard.basket,Math.round(hrs*n*6));if(add>0){gard.basket+=add;gard.harv+=(add/6)|0;syncBeds();awayMsg=add}}
function loadWorld(){live=false;if(SAVE.run){try{restore(SAVE.run);live=true;awayGrowth();return}catch(e){SAVE.run=null}}init();}

/* ---------- rewards ---------- */
function unlock1(i){if(meta.ach[i])return;meta.ach[i]=1;news('REWARD: '+ACH[i][0]+'  +'+ACH[i][2]);earn(ACH[i][2]);snd(988,.05,1175,'triangle',.04);}
function checkAch(){const c=buds.length,L=meta.life;if(c>run.maxCrew)run.maxCrew=c;
 if(run.plucked>=1)unlock1(0);if(c>=20)unlock1(1);if(c>=40)unlock1(2);if(found.every(x=>x))unlock1(3);if(shards>=1)unlock1(4);
 if(shards>=4){unlock1(5);if(day<=6)unlock1(6)}if(run.boss)unlock1(7);if(kinds()>=BUGS.length)unlock1(8);if(meta.trs.length>=6)unlock1(28);if(meta.trs.length>=TRS.length)unlock1(29);if(homeTotal()>=10)unlock1(30);if(homeTotal()>=30)unlock1(31);if(home.up>0)unlock1(32);if(L.pets>=10)unlock1(9);if(L.flowers>=10)unlock1(10);
 if(L.berries>=50)unlock1(11);if(L.missions>=10)unlock1(12);if(L.blooms>=10)unlock1(13);if(L.flowers>=50)unlock1(14);if(plots.length>=12)unlock1(15);
 if(L.pets>=50)unlock1(16);if(L.bugs>=25)unlock1(17);metaAch();}
function metaAch(){const L=meta.life;if(ownCount()>=10)unlock1(18);if(ownCount()>=styTotal)unlock1(19);if(L.pulls>=5)unlock1(20);if(meta.streak>=3)unlock1(21);if(meta.streak>=7)unlock1(22);
 if(L.berries>=200)unlock1(23);if(L.dailies>=10)unlock1(24);if(rankOf(meta.xp)[0]>=5)unlock1(25);}

/* ---------- helpers ---------- */
function release(b){const t=b.tgt;if(t){const i=t.on.indexOf(b);if(i>=0)t.on.splice(i,1)}b.tgt=null;b.z=0;}
function puff(x,y,c,n=6,sp=30){for(let i=0;i<n;i++)parts.push({x,y,vx:R(-sp,sp),vy:R(-sp,sp*.3),life:R(.3,.6),c});}
function hearts(x,y){for(let i=0;i<3;i++)parts.push({x:x+R(-6,6),y:y-8,vx:R(-4,4),vy:-R(12,20),life:R(.7,1.1),c:'#f85888',gh:2});}
function gtile(ga,b){let best=null,bd=1e9;for(const [tx,ty] of ga.tiles){const x=tx*16+8,y=ty*16+8,d=d2(b,x,y);if(d<bd){bd=d;best={x,y,d}}}return best;}
function tpos(b){const t=b.tgt;if(t.kind==='ga')return gtile(t,b);return t;}
function findTarget(b,rad){let best=null,bd=rad*rad,wrong=null;
 for(const e of foes)if(e.alive){const d=d2(e,b.x,b.y)-e.r*e.r;if(d<bd){bd=d;best=e}}
 for(const it of items)if(it.alive&&str(it)<it.w*2){const d=d2(it,b.x,b.y);if(d<bd){bd=d;best=it}}
 for(const q of bugs)if(q.alive&&!q.hid){const d=d2(q,b.x,b.y);if(d<bd){bd=d;best=q}}
 if(DIG.alive){const d=d2(DIG,b.x,b.y);if(d<bd){bd=d;best=DIG}}
 if(gard.open)for(const p of plots)if(needs(p)&&!p.on.length&&p.claim<time){const d=d2(p,b.x,b.y);if(d<bd){bd=d;best=p}}
 for(const ga of gates)if(ga.alive){const d=gtile(ga,b).d;if(ga.sub!==3&&(ga.sub>1||ga.sub!==b.type)){if(d<900)wrong=ga;continue}if(d<bd){bd=d;best=ga}}
 if(!best&&wrong)say(['ONLY EMBERS BURN BRAMBLE','ONLY PEBS SMASH CRYSTAL',"ERIN HAS THE KEY TO THIS GATE",'','OLD STONE, WITH A SUN CUT INTO IT. IT WILL NOT BUDGE',run.key?'WALK UP TO IT. YOU HAVE THE KEY':'FLOW PROS JOB SITE. PADLOCKED. WHO HAS THE KEY?'][wrong.sub],3);
 return best;}
function go(b,tx,ty,sp,dt,swim,stop){const dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy);if(d>stop){const m=Math.min(d,sp*dt);moveEnt(b,dx/d*m,dy/d*m,1.5,swim);b.mv=true;if(Math.abs(dx)>1)b.fx=dx>0?1:-1;}return d;}
function spook(b){b.dead=true;release(b);puff(b.x,b.y,TYPES[b.type].l,6,40);const [x,y]=soilSpot();mkSprout(b.type,x,y,b.stage*14);tod.spooked++;snd(500,.15,250,'triangle');}
function bark(){snd(520,.05);later(()=>snd(660,.07),70);}
function facing(o,rad){const dx=o.x-P.x,dy=o.y-P.y,d=Math.hypot(dx,dy);return d<rad&&(d<6||(dx*P.dx+dy*P.dy)/d>.55);}

/* ---------- inside the house ---------- */
const RX=45*16,RY=30*16,DESK={x:RX+88,y:RY+8},RZ=[[8,24,46,26],[122,24,46,26],[8,70,50,28],[64,48,50,28]];
function mkRes(){resid=[];const J=home.jobs,pool=[],jobs=[];for(let t=0;t<NT;t++)for(let j=0;j<home.res[t];j++)pool.push(t);for(let j=0;j<3;j++)for(let k=0;k<J[j];k++)jobs.push(j);while(jobs.length<pool.length)jobs.push(3);
 const n=pool.length,m=Math.min(18,n);for(let i=0;i<m;i++){const k=Math.floor(i*n/m),z=RZ[jobs[k]];resid.push({type:pool[(k*7)%n],job:jobs[k],x:RX+z[0]+R(0,z[2]),y:RY+z[1]+R(0,z[3]),tx:0,ty:0,t:R(0,2),a:i*1.3,fx:1,mv:false,z:0,stage:2,star:false,st:'follow',hat:meta.eq.hat})}}
function updRes(dt){for(const q of resid){q.t-=dt;if(q.t<=0){const z=RZ[q.job];q.tx=RX+z[0]+R(0,z[2]);q.ty=RY+z[1]+R(0,z[3]);q.t=R(1.5,4)}const dx=q.tx-q.x,dy=q.ty-q.y,d=Math.hypot(dx,dy);q.mv=d>2;if(q.mv){q.x+=dx/d*18*dt;q.y+=dy/d*18*dt;q.fx=dx>0?1:-1}}}
function enterHome(){buds.forEach(b=>{if(b.st==='ride'){b.st='follow';b.z=0}});LO.riders=[];parked=buds.filter(b=>b.st==='follow');parked.forEach((b,k)=>{b.st='park';b.x=DOOR.x-18+(k%7)*6;b.y=DOOR.y+8+((k/7)|0)*5});
 inHome=true;P.x=RX+88;P.y=RY+94;P.dx=0;P.dy=-1;LO.st='follow';LO.x=LO.sx=P.x+20;LO.y=LO.sy=P.y-6;trail=[];mkRes();cam.x=RX+88-W/2;cam.y=RY+42-H/2;noise(.06,.3,500,'lowpass');snd(330,.08,440,'triangle',.06);}
function exitHome(){inHome=false;P.x=DOOR.x;P.y=DOOR.y+12;P.dx=0;P.dy=1;parked.forEach(b=>{if(b.st==='park')b.st='follow'});parked=[];LO.st='follow';LO.x=LO.sx=P.x-20;LO.y=LO.sy=P.y+4;trail=[];cam.x=P.x-VW/2;cam.y=P.y-VH/2;noise(.06,.3,500,'lowpass');}
/* What the house is for. Four places inside, each with a job in the bigger game:
   DESK   who lives here and what they do (pickers grow the crew, florists make petals, trainers level Louie,
          and every two who rest send one of your crew out bloomed in the morning); making the house bigger.
   BEDS   nap until dusk (for everything that only happens after dark) or sleep until morning.
   PANTRY with three pickers living here, pack a lunch once a day: the crew hauls a quarter faster until nightfall.
   FIRE   the story so far, and what to do next. */
const HST=[{id:'desk',x:RX+88,y:RY+8,r:36,t:'A: THE DESK',p:[5.5,1.5,.6]},{id:'bed',x:RX+160,y:RY+86,r:30,t:'A: THE BEDS',p:[10,1.3,5.2]},{id:'pantry',x:RX+22,y:RY+16,r:30,t:'A: THE PANTRY',p:[1.2,2.1,.5]},{id:'fire',x:RX+12,y:RY+62,r:27,t:'A: SIT BY THE FIRE',p:[.5,1.9,3.85]}];
const homeAt=()=>{let b=null,bd=1e9;for(const q of HST){const d=d2(P,q.x,q.y);if(d<q.r*q.r&&d<bd){bd=d;b=q}}return b};
let hsel=null;
function storySoFar(){const L=[];if(won)L.push('THE GREAT LANTERN IS WHOLE AGAIN.');else L.push(shards?shards+' OF THE 4 SUN SHARDS '+(shards===1?'IS':'ARE')+' HOME.':'THE LANTERN CRACKED. FOUR SHARDS ARE OUT THERE.');
 if(run.boss)L.push('OLD THORNBACK, WHO GUARDED A LIGHT, SLEEPS BY OURS NOW.');else if(shards>=1)L.push('SOMETHING LEFT MARKS BY THE LANTERN. BIG ONES.');
 if(run.keep)L.push('THE OLD STONES CALL THIS PLACE SUN KEEP.');if(run.key)L.push("MARCUS'S KEY TURNED UP IN ERIN'S GARDEN.");
 if(run.lit)L.push('TWO LIGHTS TALK ACROSS THE VALLEY NOW. BESSIE WATCHES.');else if(run.call)L.push('THE LANTERN CALLED. A SECOND LIGHT STANDS DARK ON THE LAKE.');
 const o=objective();L.push('NEXT:  '+(o?o.text.replace(/:\s+\d+ \/ \d+$/,''):'THE VALLEY IS YOURS. BUILD, GARDEN, EXPLORE.'));return L.slice(-5)}
/* THE WEDDING BOOK. Will and Erin were planning a wedding when they were called here. The book is by the fire. Its six
   pages fill in from things done in the valley; nothing in it is bought. With all six filled they set a date, which
   the book leaves open ('when the valley can spare us'): this game comes before Sproutwild, where they are not yet married. */
const WED=[['A PLACE',()=>!!run.keep,'THE OLD ARCH','SOMEWHERE OLD'],['FLOWERS',()=>seedsOpen()>=FLOWERS.length,'EVERY KIND WE GROW','EVERY KIND WE GROW'],['SOMETHING OLD',()=>meta.trs.length>=6,'SIX TREASURES','SIX TREASURES'],
 ['GUESTS',()=>npcs.every(n=>n.st!=='new')&&!!run.boss,'THE WHOLE VALLEY','THE WHOLE VALLEY'],['A RING BEARER',()=>louLv()>=4,'LOUIE, LEVEL 4','LOUIE, LEVEL 4'],['LIGHT',()=>!!run.fin,'BOTH LANTERNS LIT','BOTH LANTERNS LIT']];
const wedHas=i=>{try{return !!WED[i][1]()}catch(e){return false}},wedN=()=>WED.filter((q,i)=>wedHas(i)).length;
function wedObj(){return run.fin&&run.book&&!run.wed?{text:'THE WEDDING BOOK:  '+wedN()+' / '+WED.length,x:DOOR.x,y:DOOR.y,done:wedN()>=WED.length,col:'#c8a8f8'}:null}
function wedOpen(){run.book=1;const n=wedN();hsel={title:'THE WEDDING BOOK',sub:WED.map((q,i)=>(wedHas(i)?'+ ':'- ')+q[0]+': '+(wedHas(i)?q[2]:q[3])),i:0,opts:[]};
 if(run.wed)hsel.opts.push(['SAVE THE DATE',"WHEN THE VALLEY CAN SPARE US. ERIN'S HANDWRITING",()=>{state='play'}]);
 else if(n>=WED.length)hsel.opts.push(['SET THE DATE','EVERY PAGE IS FILLED IN',()=>{state='play';exitHome();c3Play('book',()=>{run.wed=1;meta.tix+=3;earn(100);card={t:0,sm:1,title:'SAVE THE DATE',sub:"The date is left open: when the valley can spare us. Three capsule tickets were tucked inside the cover.",art:()=>{r('#f8f0d8',96,52,48,40);r('#c8a8f8',96,52,48,6);r('#f85888',114,66,4,4);r('#f85888',122,66,4,4);r('#f85888',114,69,12,5);r('#f85888',116,74,8,3);r('#f85888',118,77,4,2)}};state='card';persist(true)})}]);
 hsel.opts.push(['CLOSE THE BOOK',n+' OF '+WED.length+' PAGES FILLED IN',()=>{state='play'}]);state='hsel'}
/* EXPEDITIONS, a taste of them. Once both lights are lit, five sprouts who live in the house can be sent to carry the
   light down a road. They are gone two days and one stays out there to keep it. The rest come home with a postcard. */
const EXPC=["A town down the south road had no lantern of its own. One of them stayed to keep it lit.","They reached the foot of the mountain. Something up there hums. One stayed to watch it.","A far meadow where no buddy had seen a light. They glowed until the buddies came. One stayed.","They followed the Crooked River until it had another name. One stayed and lit a window there."];
function expSend(){if(run.exp){flash='THEY ARE STILL OUT. BACK IN '+Math.max(1,run.exp.back-day)+(run.exp.back-day>1?' DAYS':' DAY');flashT=3;snd(140,.1);return}if(homeTotal()<5){flash='NEEDS 5 SPROUTS LIVING IN THE HOUSE';flashT=3;snd(140,.1);return}
 let n=5;const went=[];while(n>0){const t=home.res.findIndex(v=>v>0);if(t<0)break;home.res[t]--;went.push(t);n--}const J=home.jobs;let over=J[0]+J[1]+J[2]-homeTotal();for(let k=2;k>=0&&over>0;k--){const d=Math.min(J[k],over);J[k]-=d;over-=d}
 run.exp={back:day+2,t:went,n:(run.expN||0)};state='play';say('FIVE SPROUTS SET OUT WITH A LIGHT. BACK IN TWO DAYS',7);snd(523,.1);later(()=>snd(784,.25),120);persist(true)}
function expBack(){const X=run.exp;if(!X||day<X.back)return;run.exp=null;run.expN=(run.expN||0)+1;X.t.slice(1).forEach(t=>{home.res[t]=(home.res[t]||0)+1});const tk=run.expN%2===0;earn(30);if(tk)meta.tix++;
 later(()=>{if(state==='play'){card={t:0,sm:1,title:'A POSTCARD',sub:EXPC[X.n%EXPC.length]+'  +30'+(tk?' and a ticket.':'.'),art:()=>{r('#f8f0d8',90,50,60,40);r('#c8c0a8',90,50,60,1);r('#58c048',96,58,22,18);r('#88d0f8',96,58,22,8);r('#f8e060',104,60,4,4);r('#a33b2e',136,54,10,12);for(let k=0;k<3;k++)r('#a098b0',122,62+k*6,22,1)}};state='card'}},900);persist(true)}
function homeUse(q){snd(440,.06,660);flashT=0;const J=home.jobs;
 if(q.id==='desk'){state='house';hi=0;return}
 if(q.id==='bed')hsel={title:'THE BEDS',sub:['A REST CHANGES THE HOUR, NOT THE VALLEY.'],i:0,opts:[['NAP UNTIL DUSK','FOR ALL THAT ONLY HAPPENS AFTER DARK',()=>{if(dayT>=DAYLEN*.62){flash='IT IS EVENING ALREADY';flashT=2.5;snd(140,.1);return}const d=DAYLEN*.62-dayT;dayT=DAYLEN*.62;for(const q2 of sprouts)q2.age+=d;state='play';say('YOU WAKE AS THE LIGHT GOES LOW',5);snd(330,.3,220,'triangle',.06)}],
   ['SLEEP UNTIL MORNING','STRAIGHT TO THE EVENING REPORT',()=>{exitHome();state='play';dayT=DAYLEN-.01}],
   ["LOUIE'S MORNING",'SLEEP, AND WAKE A MINUTE EARLY AS LOUIE',()=>{run.louNext=1;exitHome();state='play';dayT=DAYLEN-.01}]]};
 else if(q.id==='pantry')hsel={title:'THE PANTRY',sub:['BERRY PICKERS LIVING HERE:  '+J[0],J[0]?'THEY LEAVE '+J[0]+' NEW '+(J[0]===1?'SPROUT':'SPROUTS')+' IN THE SOIL EACH MORNING.':'MOVE SPROUTS IN AT THE DESK AND MAKE THEM PICKERS.'],i:0,opts:[['PACK A LUNCH',tod.fed?'PACKED. THE CREW HAULS FASTER UNTIL NIGHTFALL':J[0]>=3?'ONCE A DAY: THE CREW HAULS A QUARTER FASTER':'NEEDS 3 BERRY PICKERS LIVING HERE',()=>{if(tod.fed){flash='ALREADY PACKED TODAY';flashT=2.5;snd(140,.1)}else if(J[0]<3){flash='NEEDS 3 BERRY PICKERS LIVING HERE';flashT=2.5;snd(140,.1)}else{tod.fed=1;state='play';toast('PACKED LUNCH: THE CREW HAULS FASTER TODAY');snd(660,.08,990);later(()=>snd(990,.15),90);persist()}}]]};
 else{hsel={title:'BY THE FIRE',sub:storySoFar(),i:0,opts:[['THE WEDDING BOOK',wedN()+' OF '+WED.length+' PAGES FILLED IN',wedOpen]]};if(run.fin)hsel.opts.push(['SEND AN EXPEDITION',run.exp?'FIVE ARE OUT WITH A LIGHT':'FIVE WHO LIVE HERE CARRY THE LIGHT DOWN A ROAD',expSend]);hsel.opts.push(['BACK TO IT','LOUIE STAYS A MOMENT LONGER',()=>{state='play'}])}
 state='hsel'}
const DIGHP=14,DIG={kind:'dig',x:0,y:0,r:5,alive:false,on:[]};
function digSync(){DIG.on.length=0;const q=run.spark;if(q){DIG.x=q.x;DIG.y=q.y;DIG.alive=true;if(q.hp===undefined)q.hp=DIGHP}else DIG.alive=false}
function updDig(dt){const n=DIG.on.length,q=run.spark;if(!n||!q)return;q.hp-=n*dt;DIG.on.forEach(b=>{b.fx=DIG.x>b.x?1:-1});if(Math.random()<dt*9)puff(DIG.x+R(-5,5),DIG.y,'#a87850',1,28);if(sndT<=0){snd(150+Math.random()*60,.03,90);sndT=.14}
 if(q.hp<=0){const it=mkItem('trs',q.x,q.y);it.tri=q.i;it.w=2+q.i%3;run.spark=null;DIG.alive=false;DIG.on.slice().forEach(b=>{b.z=0;b.tgt=it;b.st='seek';b.t=0});DIG.on.length=0;
  puff(q.x,q.y,'#f8e060',10,45);snd(784,.1);later(()=>snd(1175,.15),100);say('DUG UP: '+TRS[q.i][0]+'!  CARRY IT HOME TO THE LANTERN',5);spSay('DUG IT UP!',3);persist()}}
function newSpark(){run.spark=null;digSync();sniffT=20;const un=TRS.map((q,i)=>i).filter(i=>!meta.trs.includes(i)&&!items.some(k=>k.alive&&k.sub==='trs'&&k.tri===i));if(!un.length)return;const zs=ZONES.filter(z=>(run.seen&&run.seen[z[0]])||z[0]==='LANTERN FIELD');
 for(let k=0;k<40;k++){const z=zs[(Math.random()*zs.length)|0],tx=z[1]+((Math.random()*z[3])|0),ty=z[2]+((Math.random()*z[4])|0);if(map[ty*MW+tx]===G&&fieldL[ty*MW+tx]>=0&&d2({x:tx*16+8,y:ty*16+8},HX,HY)>60*60){run.spark={x:tx*16+8,y:ty*16+8,i:un[(Math.random()*un.length)|0],hp:DIGHP};digSync();return}}}
let sniffT=0;

/* ---------- objectives ---------- */
const SOIL={x:456,y:376},GARD={x:46*16,y:6*16+8};
const near=(list,ok)=>{let b=null,bd=1e12;for(const o of list)if(ok(o)){const d=d2(o,P.x,P.y);if(d<bd){bd=d;b=o}}return b};
/* ALT: the objective marker points at a berry you can reach right now (not one behind a gate that's still shut).
   Walkable tiles are flood-filled from the player about once a second; a berry within 2 tiles of them counts (sprouts are thrown). */
let reachC=null,reachT=-9;
function reachable(o){if(!reachC||time-reachT>1){reachT=time;const S=reachC&&reachC.length===MW*MH?reachC.fill(0):new Uint8Array(MW*MH),q=[(P.y>>4)*MW+(P.x>>4)];S[q[0]]=1;
  for(let h=0;h<q.length;h++){const c=q[h],x=c%MW,y=(c/MW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,n=ny*MW+nx;if(nx<0||ny<0||nx>=MW||ny>=MH||S[n]||!free(nx*16+8,ny*16+8,false))continue;S[n]=1;q.push(n)}}reachC=S}
 const tx=o.x>>4,ty=o.y>>4;for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const x=tx+dx,y=ty+dy;if(x>=0&&y>=0&&x<MW&&y<MH&&reachC[y*MW+x])return true}return false}
const isBerry=i=>i.alive&&(i.sub==='berry'||i.sub==='big');
const nearBerry=()=>near(items,i=>isBerry(i)&&reachable(i))||near(items,isBerry)||SOIL;
const nearShard=()=>near(items,i=>i.alive&&i.sub==='shard')||near(foes,e=>e.alive&&e.boss)||{x:HX,y:HY};
const nearBug=()=>near(bugs,q=>q.alive&&!q.hid)||{x:42*16,y:18*16};
const AT={e1:()=>near(sprouts,()=>true)||SOIL,e2:nearBerry,e3:()=>LO,e4:()=>near(sprouts,q=>inSoil(q)&&stageOf(q)===2)||SOIL,e5:()=>nearBed(),e6:()=>nearBed(),e7:nearBerry,e8:nearShard,e9:()=>nearBed(),e10:()=>nearBed(),e11:()=>DOOR,e12:()=>items.find(i=>i.alive&&i.sub==='key')||{x:HX,y:HY},
 r1:()=>gates[0],r2:()=>({x:23*16+8,y:4*16+8}),r3:()=>gates[1],r5:()=>gates[5],r4:()=>near(foes,e=>e.alive&&e.boss)||nearShard(),
 s5:()=>nearGlim(),s6:()=>nearGlim(),s1:()=>({x:51*16+8,y:24*16+8}),s2:nearBug,s3:()=>near(foes,e=>e.alive&&!e.boss)||{x:44*16,y:16*16},s4:nearBug,
 m0:()=>items.find(i=>i.alive&&i.sub==='key')||(gard.open?nearBed():npcs[0]),m4:nearBerry,r6:()=>{let b=null,bd=1e12;for(const z of postsLeft()){if(!postOpen(z))continue;const q=postXY(z),d=d2(P,q.x,q.y);if(d<bd){bd=d;b=q}}return b},
 s7:()=>wbuds.find(q=>q.id==='LANTERNWISP'&&!q.hid)||{x:65*16+8,y:8*16+8},m1:()=>({x:10*16,y:12*16+10}),m2:()=>near(items,i=>i.alive&&i.isle)||{x:HX,y:HY},m3:()=>({x:7*16+8,y:16*16+8})};
const nearBed=()=>(gard.open&&near(plots,p=>needs(p)&&!p.on.length))||GARD;
let OBJ=null,objT=0;
/* Which ask the arrow shows. It used to be Erin's until all twelve of hers were done, so the arrow never named anyone else.
   Now: Erin for her first three (they teach the controls); then any ask that is finished and waiting to be handed in;
   then, after each hand-in, someone Will has not met yet and can walk to; then whoever he last spoke to. */
const msDone=n=>n.st==='active'&&n.ms[n.mi].get()>=n.ms[n.mi].goal;
function tracked(){const e=npcs[0];if(e.st==='new'||(e.st==='active'&&e.mi<3))return e;
 const t=npcs.find(n=>n.name===run.trk&&n.st==='active');if(t&&msDone(t))return t;{const d=npcs.find(msDone);if(d)return d}
 if(run.meet){const m=npcs.find(n=>n.st==='new'&&reachable(n));if(m)return m}
 return t||(e.st==='active'?e:null)||npcs.find(n=>n.st==='active')||npcs.find(n=>n.st==='new'&&reachable(n))||null;}
function keepObj(){const br=gates[5];if(br&&br.alive)return{text:'BUILD THE ORCHARD BRIDGE',x:br.x,y:br.y,done:false,col:'#f8a070'};if(!run.keep)return{text:'SOMETHING OLD AT WILLOW FALLS',x:KEEP.x,y:KEEP.y+8,done:false,col:'#f8e060'};return null}
function objective(){{const c=finObj()||coastObj()||keyObj();if(c)return c}const n=tracked();if(!n)return keepObj()||wedObj()||pjObj();if(n.st==='new')return{text:'TALK TO '+n.name,x:n.x,y:n.y,done:false,col:n.col};
 const m=n.ms[n.mi],v=Math.min(m.get(),m.goal);if(v>=m.goal)return{text:'DONE! GO SEE '+n.name,x:n.x,y:n.y,done:true,col:n.col};
 if(m.wait&&m.wait())return keepObj()||wedObj()||pjObj(); /* an ask that cannot move yet does not hold the arrow on the person who gave it */
 const p=(AT[m.id]&&AT[m.id]())||n;return{text:m.t+':  '+v+' / '+m.goal,x:p.x,y:p.y,done:false,col:n.col};}
const ZONES=[['LANTERN FIELD',21,15,14,11,26,17],['BERRY FIELD',39,13,14,13,40,18],['NORTH MEADOW',19,2,18,8,26,8],["ERIN'S GARDEN",40,3,12,7,40,8],['DEW POND',3,12,15,15,17,18],["THORNBACK'S HOLLOW",19,31,18,7,26,31],['SUNNY ORCHARD',55,14,13,12,56,18],['PEBBLE BEACH',3,30,13,9,8,31],['WILLOW FALLS',55,2,13,9,63,7],['NORTH COAST',70,2,20,23,73,18]];
/* trail posts stand only where regions meet: home, the far south-west, the east, and the coast */
const POSTS=new Set(['LANTERN FIELD','PEBBLE BEACH','SUNNY ORCHARD','NORTH COAST']),PZ=ZONES.filter(z=>POSTS.has(z[0]));
const postXY=z=>({x:z[5]*16+8,y:z[6]*16+10});let tlist=[],ti=0;
function travelTo(z){const p=postXY(z);P.x=p.x;P.y=p.y+14;P.dx=0;P.dy=1;P.stun=0;trail=[];let k=0;buds.forEach(b=>{if(b.st==='follow'||b.st==='ride'){b.st='follow';b.z=0;b.x=P.x+((k%7)-3)*6;b.y=P.y+8+((k/7)|0)*5;if(!free(b.x,b.y,b.type===2)){b.x=P.x;b.y=P.y}k++}});
 LO.riders=[];LO.st='follow';LO.x=LO.sx=P.x+18;LO.y=LO.sy=P.y+2;if(!free(LO.x,LO.y,false)){LO.x=LO.sx=P.x;LO.y=LO.sy=P.y}cam.x=Math.max(0,Math.min(MW*16-VW,P.x-VW/2));cam.y=Math.max(0,Math.min(MH*16-VH,P.y-VH/2));zone=z[0];zoneT=2.2;state='play';noise(.35,.12,700,'lowpass');snd(440,.25,880,'triangle',.06);spSay('WHEE!')}
let zone='',zoneT=0;
const ZLINE={'BERRY FIELD':['ERIN',"Best berries in the valley. The big ones take three sprouts to lift."],'NORTH MEADOW':['RANGER',"Pebs nap up here. They're heavier than they look."],"ERIN'S GARDEN":['ERIN',"My pride and joy. Wipe your feet."],'DEW POND':['MARCUS',"Bro. This pond? Future Marcus Waterworks. Only Dews go in, though."],"THORNBACK'S HOLLOW":['ERIN',"Quiet now. Something very big is asleep in here."],'SUNNY ORCHARD':['ERIN',"The Luckies love it here. So do the bees."],'PEBBLE BEACH':['MARCUS',"Beach day, bro. The crabs respect me. Mind your toes anyway."],'WILLOW FALLS':['RANGER',"Hear that? These falls feed the Crooked River, and every pond in the valley. Somebody built up here once, too."]};
function zoneTick(dt){if(zoneT>0)zoneT-=dt;const tx=P.x>>4,ty=P.y>>4;for(const z of ZONES)if(tx>=z[1]&&tx<z[1]+z[3]&&ty>=z[2]&&ty<z[2]+z[4]){if(zone!==z[0]){zone=z[0];zoneT=2.2;run.seen=run.seen||{};if(!run.seen[z[0]]){run.seen[z[0]]=1;if(ZLINE[z[0]]&&state==='play'){pan={z,t:0,sx:cam.x,sy:cam.y};state='pan';snd(523,.12);later(()=>snd(784,.25),120)}}}return}}

/* ---------- talking ---------- */
function wakeGrubs(){if(run.grubs)return;run.grubs=true;respawn();}
/* THE STORY'S TURNS. Each person says one new thing the first time Will talks to them after each turn of the story:
   the Lantern made whole (mid), the call, the coast, the leak fixed, the lens home, the ending, the North Light at rest. */
const stageKey=()=>run.end?'end':run.hum?'hum':run.rest?'rest':run.fin?'fin':run.lens?'lens':run.leak?'leak':run.coastScn?'coast':run.call?'call':won?'mid':'';
const SL={
 /* the finale's 'hum' lines are Claude's (Dec 1) */
 ERIN:{hum:"It's been humming the whole time, Will. Under the planting, under the wedding book. Under everything.",mid:"It's whole, Will. And it still skips. I keep telling myself that's just what old lanterns do.",call:"A second lantern. All those nights it was calling, and we were asleep. Go east, Will. Take Louie.",coast:"A lighthouse with no light. Somebody built that to be seen from here. I want to know who.",leak:"Marcus fixed something? On purpose? ...I'm proud of him. Don't tell him.",lens:"It's home. Tonight, then. I've told everyone to come. Even Derek.",fin:"Two lights. I used to think we came here by accident, Will. I don't think that any more.",rest:"Ranger says it's resting, not out. I like that. We could all do with some of that."},
 RANGER:{hum:"My grandmother never went up the North Meadow after dark. Said the rock was listening. I thought she meant the wind.",mid:"Whole. Still skips. It did that when I was a boy. Nobody asked why.",call:"That door. I've walked past that stone forty years. Stay on the dirt out there.",coast:"North road. My grandmother set a post out there. I never found it. You did.",leak:"Plumbers in the North Light. She'd have laughed.",lens:"Tonight. I'll light the posts. Folk should be able to find their way.",fin:"Both lit. Paths clear. ...Somebody came, in the end.",rest:"It's gone low. Not out. It rests once it's been answered. That's the old way."},
 SCOUT:{hum:"Same note every night. I have a whole page that just says HUM. Now there's a door. I love a door.",mid:"It skips at the same time every night. I've got forty-one nights of it written down. That's not a fault. That's a habit.",call:"Two lights! I had 'one lantern' on page one. I've crossed it out. I love crossing things out.",coast:"A lake with no far side. Do you know how many pages that is?",leak:"Derek said 'not up to code' eleven times. I counted. Noted.",lens:"Tonight? I'll bring both pencils.",fin:"There she is. I wrote it all down, Will. This time somebody will know who lit it.",rest:"It went quiet on the third night. I timed it. Not out. Waiting."},
 MARCUS:{hum:"Bro, a door in a ROCK. Somebody poured footings up there. Professional footings. I'm almost jealous.",mid:"Whole lantern, bro. You know what a whole lantern needs? A waterslide. I'm just saying.",call:"A beam, bro. Across the WHOLE valley. That wasn't me. But it could've been.",coast:"Lakefront, bro. LAKE. FRONT. Derek, write that down. Derek doesn't write things down.",lens:"Tonight? I'll bring snacks. Louie already asked. Twice.",fin:"Two lights, one lake monster, zero leaks. Flow Pros, baby. Dap me up.",rest:"It's on low, bro. Saves oil. Derek set that. Probably."}};
function stageLine(n){const k=stageKey(),H=run.heard=run.heard||{};if(!k||H[n.name]===k)return null;H[n.name]=k;return(SL[n.name]&&SL[n.name][k])||null}
const leakNeed=()=>!!run.call&&!run.leak&&!!run.coastScn&&!coastGate('northPier').alive;
/* Marcus's bet: eight berries home in one day. A day that ends short is 'nothing' and the bet starts again in the morning. */
function betGot(){const B=run.bet;if(!B)return 0;if(B.won)return 8;const v=B.d===day?Math.max(0,tod.berries-B.b):0;if(v>=8)B.won=1;return v}
/* Ranger's posts: standing at one is enough */
const postsSeen=()=>Object.keys(run.posts||{}).length,postsLeft=()=>PZ.filter(z=>!(run.posts&&run.posts[z[0]])),postOpen=z=>{const q=postXY(z);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const tx=(q.x>>4)+dx,ty=(q.y>>4)+dy;if(tx>=0&&ty>=0&&tx<MW&&ty<MH&&fieldL[ty*MW+tx]>=0)return true}return false}, /* can be walked to from the Lantern as the gates stand */
 postsWait=()=>{const L=postsLeft();return L.length>0&&!L.some(postOpen)}; /* every post still to stand at is behind something shut (Marcus's padlock, the sun door): nothing Will can do about it yet */
function postTick(){for(const z of PZ){const p=postXY(z);if(d2(P,p.x,p.y)<26*26){const S=run.posts=run.posts||{};if(!S[z[0]]){S[z[0]]=1;floatAt(p.x,p.y-30,'THE POST HAS SEEN YOU  '+postsSeen()+' / 4','#f8a070');snd(660,.08,880,'triangle',.05);persist()}}}}
/* SCOUT'S NOTEBOOK: the fourth page of the Collection. Scout writes everything down, so the valley's story is kept
   here in her words, one page for each thing the player has found out. A page shows once its 'when' is true. */
const NOTES=[
 ['SUNKEEP',()=>true,"A lantern, a field, a house on old stones. Nobody here remembers who built any of it. That is why I write things down."],
 ['THE CRACK',()=>true,"It cracked in the night. Four shards went four ways. The nights got longer the same week. Noted."],
 ['THE KEEPERS',()=>npcs[0].mi>=3||npcs[0].st==='done',"Erin came for the garden. Will came up the south road, last. They were planning a wedding somewhere else. Ask why they came here instead and they go quiet. Neither of them knows."],
 ['RANGER',()=>npcs[1].st!=='new',"Ranger keeps the paths. His grandmother set the posts, one for every road a keeper might come in by. Forty years and nobody came. He kept them standing anyway. He will not tell you this. I got it one sentence at a time."],
 ['FLOW PROS',()=>npcs[3].st!=='new',"Marcus and Derek. Plumbers. They were rung about a leak, drove out here, and never found it. Derek is on time. Marcus has plans for the pond. I have stopped writing the plans down."],
 ['THE MARKS',()=>shards>=1,"Big marks by the Lantern. Something dragged something warm, south. Ranger says: stay on the dirt."],
 ['THORNBACK',()=>!!run.boss,"He was set to guard the light and has forgotten who asked. He took the last shard because he was cold. He is sorry. He is also very warm now, and the sprouts use him as a slide."],
 ['SUN KEEP',()=>!!run.keep,"An arch behind the falls. A lantern, sprouts, big creatures. '...promised to sprouts and buddies. Keep the...' Our house stands on the same stone. Somebody kept this light before us."],
 ['A PALE LIGHT',()=>!!(run.wbSeen&&run.wbSeen.LANTERNWISP),"She walks at night and will not be drawn. Erin saw a pale light on the road the night before she came here. Marcus saw one in his mirrors and thought it was the police. Will followed one on his bike. I think it was her. I think she went and got them."],
 ['THE SKIP',()=>won,"Whole again, and it still skips, once a night, at the same minute. Thornback says it did that before the crack. Not broken. Asking."],
 ['TWO LIGHTS',()=>!!run.call,"One to keep. One to call. The second stands on a rock in the Wending Lake. SUN CALL is cut over its door in the same hand as the arch."],
 ['THE JOB',()=>!!run.leak,"The leak Flow Pros were rung about was the North Light's oil line. No name, no number. 'Just a light on the line,' Derek says. He fixed it. It is up to code."],
 ['THERE SHE IS',()=>!!run.lit,"She stepped into the lens and the North Light opened its eye. She was its last flame. The light that calls keepers had gone dark, so she walked the roads and called them herself. Three of them came."],
 ['BESSIE',()=>!!run.lit,"Something very old lives in the lake. Marcus named her before anyone could stop him. She only wanted to say hello."],
 ['AT REST',()=>!!run.rest,"Three nights, then the North Light banked down to an ember. Ranger says that is what it does once it has been answered. It is not out. It is waiting until it is needed."],
 ['DATA CENTER',()=>!!run.end,"Under the mountain was a building full of black towers, and every one of them was writing us down. Then it was gone. So were Will, Erin and Louie. I'm keeping their page open."],
 ['THE MOUNTAIN',()=>!!run.fin,"Thornback says there was a third thing. Under the mountain. It hummed. That is all he will say. New notebook. I am going to need boots."]];
let notePg=0;const noteHas=i=>{try{return !!NOTES[i][1]()}catch(e){return false}},notesHave=()=>NOTES.filter((q,i)=>noteHas(i)).length;
function talk(n,met){if(n.name==='ERIN'&&gard.open&&inGarden(P.x,P.y)&&dayT/DAYLEN>.66&&!inHome&&!msDone(n)&&egg('moon'))return;if(n.name==='ERIN'&&n.st==='active'&&n.ms[n.mi].id==='e6'&&n.ms[n.mi].get()>=n.ms[n.mi].goal&&!run.keyScn&&!inHome){run.keyScn=1;c3Play('key',()=>talk(n));return}if(n.name==='MARCUS'&&n.st==='new'&&!met&&!inHome){c3Play('van',()=>talk(n,1));return}if((n.name==='RANGER'||n.name==='SCOUT')&&n.st==='new'&&!met&&!inHome){c3Play(n.name==='RANGER'?'ranger':'scout',()=>talk(n,1));return}const wasNew=n.st==='new',L=[],M=n.ms,offer=m=>{if(m.bet)run.bet={d:day,b:tod.berries};L.push(m.late&&m.get()>=m.goal?m.late:m.say);if(m.key||m.garden)run.meet=0; /* a story step keeps the arrow */if(m.wake)wakeGrubs();if(m.garden)openGarden(true);if(m.key)keySpawn()};
 if(!inHome){run.trk=n.name;if(n.st!=='active'||!msDone(n))run.meet=0;else run.meet=1}
 if(n.st==='new'){L.push(met?(n.name==='RANGER'?"Ranger. Two paths are blocked. You look like you can throw.":n.name==='SCOUT'?"I'm Scout. I write things down. Everything, really. Somebody has to. Want to help?":"So. Marcus Waterworks. You're in, bro. I already told Derek you're in."):n.intro);offer(M[0]);n.st='active';}
 else if(n.st==='active'){const m=M[n.mi],v=m.get();
  if(v>=m.goal){meta.life.missions++;if(m.tk)meta.tix++;earn(m.rw);L.push(n.name==='MARCUS'?["AYYY! That's my guy. Bring it in, bro.","BROOO. Told you. Never doubted you once. Dap me up.","LET'S GOOO! Waterworks is officially happening. Come here, bro."][n.mi%3]+' *DAP* Here, take '+m.rw+' petals'+(m.tk?' and a capsule ticket.':'.'):['Nicely done','You did it','Perfect','Lovely work'][n.mi%4]+(n.name==='ERIN'?', Will':'')+'! Here, take '+m.rw+' petals'+(m.tk?' and a capsule ticket.':'.'));if(n.name==='MARCUS')dap(n);n.mi++;snd(660,.08);later(()=>snd(990,.2),90);
   if(n.mi<M.length)offer(M[n.mi]);else{n.st='done';L.push(n.bye)}checkAch();}
  else L.push(m.hint||m.say,m.t+': '+Math.min(v,m.goal)+' / '+m.goal);}
 else L.push(n.name==='ERIN'?[n.bye,"Louie's been helping himself to the daisies again. I'm pretending I haven't noticed.","The moonblooms only open properly at dusk. Stick around this evening, Will.","If you ever want a quiet job, the garden always needs gardeners.","The wedding book is by the fire, Will. I started a list. Most of it is crossed out.","One sip of nectar and a sprout blooms on the spot. The blossoms open fresh every morning.","When Louie starts sniffing, something's buried close by. The crew can dig it up and carry it home.","The buddies were here before any of us. They never come close. But every night they sit and watch the lantern."][(day+run.pets)%8]:n.name==='MARCUS'?(dap(n),run.pjSeen&&run.pjSeen.ww&&!pjDone(PJ[0])&&(day+run.pets)%2===0?"Blueprint sign's up by the pond, bro. Bring me sprouts. Like, a LOT of sprouts.":pjDone(PJ[0])&&(day+run.pets)%3===0?"Waterworks, bro. Best thing anyone ever built. You helped. A little. A lot. Dap me up.":[n.bye,"Lazy river's coming, bro. I've got a guy. The guy is me.","I'd race you to the island but I'd win. Respectfully, bro.","See one, send one. That's the whole philosophy, bro. Write it down.","Dap me up. *DAP* Yeah. Feels right.","Next idea: a hot tub. Heated by Embers. Don't tell Erin yet."][(day+run.pets)%6]):n.bye);
 if(!inHome&&!wasNew){if(n.name==='MARCUS'&&leakNeed()&&!run.leakAsk){run.leakAsk=1;L.unshift("Hold up. A lighthouse. Leaking. Bro... the call we got. 'It's leaking.' Didn't say what. Didn't say where. THAT was the job. DEREK. We found the job.","Bring me ten sprouts at the North Light. Pipes don't carry themselves. Flow Pros, baby.")}else{const sl=stageLine(n);if(sl)L.unshift(sl)}}
 const pages=[];for(const p of L){const w=wrapPx(p,178);for(let i=0;i<w.length;i+=3)pages.push(w.slice(i,i+3))}
 dlg={name:n.name,col:n.col,spr:n.spr,pages};dlgPage=0;state='talk';snd(440,.05);}
function dap(n){floatAt(n.x,n.y-26,'DAPPED UP!','#78c8f8');noise(.05,.35,1800);later(()=>noise(.04,.25,2600),70);later(()=>snd(880,.06),120);const x=(n.x+P.x)/2,y=(n.y+P.y)/2-6;for(let k=0;k<10;k++)parts.push({x,y,vx:R(-30,30),vy:-R(10,40),life:R(.4,.8),c:k%2?'#f8c060':'#78c8f8'})}
const npcMark=n=>n.st==='new'?1:n.st==='active'&&n.ms[n.mi].get()>=n.ms[n.mi].goal?2:0;

/* ---------- power on: the console's own start-up, before the shelf (the games keep their own boot) ----------
   A match is struck in the dark, the lantern takes, the light spreads over the name, and one sprout for each
   cartridge hops in. Any button skips it. It plays once each time the page is opened. */
let pwrT=0,pwrS=0;const PWR_LEN=4.2,PWR_COL=TYPES.map(T=>T.c);
function pwrDone(){if(state!=='tvpwr')return;tvTitle()}
function pwrUpdate(dt){pwrT+=dt;const any=Object.keys(keys).some(k=>pressed(k));
 if(pwrT>.5&&!(pwrS&1)){pwrS|=1;noise(.06,.5,3200);noise(.25,.12,1200,'bandpass')}
 if(pwrT>.95&&!(pwrS&2)){pwrS|=2;snd(196,.5,392,'sine',.05)}
 if(pwrT>2.05&&!(pwrS&4)){pwrS|=4;snd(659,.1,0,'triangle',.05);later(()=>snd(784,.1,0,'triangle',.05),110);later(()=>snd(1047,.1,0,'triangle',.05),220);later(()=>snd(1319,.45,0,'triangle',.05),330)}
 if(pwrT>PWR_LEN||(pwrT>.3&&any))pwrDone()}
function pwrDraw(){const t=pwrT,cx=120,cy=Math.round(H*.3),k=Math.max(0,Math.min(1,(t-.95)/.9)),e=k*k*(3-2*k);r('#07060c',0,0,W,H);
 /* the light, spreading */
 if(t>.95&&g.createRadialGradient){const rad=20+e*190,gr=g.createRadialGradient(cx,cy,2,cx,cy,rad);gr.addColorStop(0,'rgba(255,214,110,'+(.55*Math.min(1,k*3)).toFixed(2)+')');gr.addColorStop(.35,'rgba(240,150,50,'+(.28*e).toFixed(2)+')');gr.addColorStop(1,'rgba(240,120,40,0)');g.fillStyle=gr;g.fillRect(-UX,0,TVW,H)}
 /* the match: a streak, then a spark */
 if(t>.3&&t<.62){const u=(t-.3)/.32;r('#b89858',Math.round(cx-50+u*44),cy+10-Math.round(u*8),14,2);r('#c04848',Math.round(cx-36+u*44),cy+9-Math.round(u*8),3,3)}
 if(t>.5&&t<1){const u=(t-.5)/.5;for(let i=0;i<9;i++){const a=i*.7+1,d=u*(10+i*3);r(i%2?'#fff8c0':'#f8a030',Math.round(cx+Math.cos(a)*d),Math.round(cy+4+Math.sin(a)*d-u*6),u<.6?2:1,u<.6?2:1)}}
 /* the lantern, three times life size */
 const L=(c,x,y,w,h)=>r(c,cx+x*3,cy+y*3,w*3,h*3),lit=t>.62,fl=lit?Math.sin(t*22)*.5+.5:0,dimc=t>.2?'#2a2238':'#07060c';
 L(lit?'#c04848':dimc,-5,-9,10,2);L(lit?'#802828':dimc,-3,-11,6,2);L(lit?'#f8d040':dimc,-1,-13,2,2);L(dimc,-4,-7,8,10);L(lit?'#3a2a1c':'#141020',-3,-6,6,8);L(lit?'#c04848':dimc,-5,3,10,2);L(lit?'#802828':dimc,-4,5,8,1);
 if(lit){const h=Math.min(6,Math.round((t-.62)*14));L('#f8a030',-2,2-h,4,h);L('#f8e060',-1,3-h+Math.round(fl),2,Math.max(1,h-1));if(h>3)L('#fff8c0',-1,-1,1,2)}
 /* the name, lit from the middle outward */
 if(t>1.25){const a=Math.min(1,(t-1.25)/.5),y=cy+38;g.globalAlpha=a;ctext('NORTH COAST',y,4,'#f8e060','#403010');ctext('STUDIOS',y+22,4,'#f8e060','#403010');g.globalAlpha=1;
  const sw=Math.round((1-a)*96);if(sw>0){r('#07060c',0,y-2,120-96+sw-24,60);r('#07060c',W-(120-96+sw-24),y-2,120,60)}}
 /* one sprout for each cartridge */
 if(t>1.7){const n=PWR_COL.length,y0=cy+104;for(let i=0;i<n;i++){const u=(t-1.7-i*.09)/.3;if(u<0)continue;const x=Math.round(120+(i-(n-1)/2)*20),hop=u<1?Math.round(Math.sin(u*Math.PI)*10):Math.round(Math.abs(Math.sin((t+i*.3)*5))*2),y=Math.min(y0,H-30)-hop;
   r('rgba(0,0,0,.4)',x-4,Math.min(y0,H-30)+1,9,2);r('#282038',x-4,y-8,9,9);r(PWR_COL[i],x-3,y-7,7,7);r('rgba(255,255,255,.45)',x-3,y-7,3,1);r('#181020',x-2,y-4,1,2);r('#181020',x+1,y-4,1,2);r('#2c6030',x,y-11,1,3);r('#70d850',x,y-12,3,1)}}
 if(t>2.3){g.globalAlpha=Math.min(1,(t-2.3)/.4);ctext('PRESENTS',Math.min(cy+112,H-12),1,'#c8c0d8',null);g.globalAlpha=1}
 if(t>PWR_LEN-.4)r('rgba(12,10,18,'+Math.min(1,(t-(PWR_LEN-.4))/.4).toFixed(2)+')',0,0,W,H)}
function eject(){persist(true);tvTitle();return}
/* ---------- update ---------- */
function nav(i,n){if(pressed('down')){snd(520,.04);return(i+1)%n}if(pressed('up')){snd(520,.04);return(i+n-1)%n}return i;}
const menuItems=()=>(live?['CONTINUE','NEW GAME']:['PLAY']).concat(['REWARDS','CAPSULES','STYLE','COLLECTION','SETTINGS','TITLE SCREEN']);
/* ERASE EVERYTHING: Sprouts back to a brand-new cartridge. The valley, petals, tickets, rank, styles and every capsule
   pull, rewards, the Collection, Louie's level, the scenes found, and all the counts. Sound settings stay. Nothing
   belonging to another cartridge is touched (Rootdeep's unlocks and the Lantern's own tickets are kept). */
let wipeI=0,wipeArm=0;
function wipeAll(){const keep={mus:meta.mus,sfx:meta.sfx,view:meta.view|0};meta=fixMeta(keep);SAVE={t:0,meta,run:null};live=false;applyLook(meta.eq);init();persist(true);state='menu';mi=0;flash='SPROUTS IS BRAND NEW AGAIN';flashT=4;snd(330,.3,110,'triangle',.08)}
function update(dt){if(HOLD)holdTick(dt);if(LOUM&&state==='play'){const K=Object.assign({},keys);for(const k in keys)if(k!=='start')keys[k]=0;try{update0(dt)}finally{for(const k in K)keys[k]=K[k]}if(LOUM&&state==='play')loumTick(dt,K);return}update0(dt)}
function update0(dt){if(state==='photo'){photoUpdate(dt);return}
 time+=dt;musTick(dt);if(msgT>0&&!toasts.length)msgT-=dt;sndT-=dt;if(flashT>0)flashT-=dt;
 if(toasts.length){toasts[0].t-=dt*(toasts.length>2?2:1);if(toasts[0].t<=0)toasts.shift()}
 if(TRN){TRN.t+=dt;if(!TRN.done&&TRN.t>=.3){TRN.done=true;TRN.fn()}if(TRN.t>=.68)TRN=null;return}
 if(state.slice(0,2)==='tv'){tvUpdate(dt);return}
 switch(state){
 case 'cine':{cineT+=dt;const end=()=>{state='play';const f=scnDone;scnDone=null;if(f)f();persist()};if(pressed('start')){end();return}
  if(pressed('a')||pressed('b')){if(cineT*38<scn[cineI][0].length)cineT=99;else if(++cineI>=scn.length)end();else{cineT=0;snd(440,.04)}}return}
 case 'c3':c3Update(dt);return;
 case 'hop':hop.t+=dt;if(hop.t>1.55||(hop.t>.3&&pressed('a')))travelTo(hop.z);return;
 case 'pan':{pan.t+=dt;const z=pan.z,cx=Math.max(0,Math.min(MW*16-VW,(z[1]+z[3]/2)*16-VW/2)),cy=Math.max(0,Math.min(MH*16-VH,(z[2]+z[4]/2)*16-VH/2)),k=pan.t<1.3?pan.t/1.3:pan.t<3.3?1:Math.max(0,1-(pan.t-3.3)/.9),e=k*k*(3-2*k);
  cam.x=pan.sx+(cx-pan.sx)*e;cam.y=pan.sy+(cy-pan.sy)*e;if(pan.t>4.2||(pan.t>.4&&(pressed('a')||pressed('b')))){cam.x=pan.sx;cam.y=pan.sy;state='play';zoneT=0}return}
 case 'card':card.t+=dt;if(card.t>.45&&(pressed('a')||pressed('b')||pressed('start')))state='play';return;
 case 'menu':{const it=menuItems(),was=mi;mi=nav(mi,it.length);if(mi!==was)eraseArm=0;
  if(!live){cam.x=HX-VW/2+Math.cos(time*.15)*60;cam.y=HY-VH/2+Math.sin(time*.2)*30}
  if(pressed('a')||pressed('start')){const k=it[mi];snd(660,.08,990);
   if((k==='CONTINUE'||k==='PLAY'||k==='NEW GAME')&&!cloudDone&&time<9){flash='CHECKING FOR YOUR SAVE...';flashT=1.5;return}
   if(k==='CONTINUE'){state='play';if(awayMsg){toast('WHILE YOU WERE AWAY:  +'+awayMsg+' IN THE BASKET');awayMsg=0}}
   else if(k==='NEW GAME'&&!eraseArm){eraseArm=1;flash='PRESS A AGAIN TO START OVER';flashT=4}
   else if(k==='PLAY'||k==='NEW GAME'){eraseArm=0;flashT=0;init();live=true;persist(true);c3Play('dawn',()=>c3Play('open',()=>talk(npcs[0])))}
   else if(k==='REWARDS'){state='rewards';ri=0}else if(k==='CAPSULES'){state='caps';capS={ph:'idle',t:0,it:null};flashT=0}else if(k==='STYLE'){state='style';si=0;look={...meta.eq}}else if(k==='BUG BOOK'||k==='COLLECTION'){state='bugs';cpage=0;csel=0;colFrom='menu'}else if(k==='SETTINGS'){state='settings';setFrom='menu';seti=0}else eject();}
  return;}
 case 'rewards':ri=nav(ri,ACH.length+4);if(pressed('a')&&ri===0){if(dailyReady()){const a=claimDaily();metaAch();flash='+'+a+' PETALS AND A TICKET!  STREAK '+meta.streak;flashT=3.5;snd(784,.1);later(()=>snd(1046,.2),100)}else snd(140,.08)}
  if(pressed('b')||pressed('start')){state='menu'}return;
 case 'caps':{const c=capS;c.t+=dt;
  if(c.ph==='idle'){if(pressed('b')||pressed('start')){state='menu';return}
   if(pressed('a')){if(!pool('sp').length){flash='YOU HAVE EVERYTHING!';flashT=2.5;snd(140,.1)}
    else if(meta.tix>0||meta.petals>=PULL){if(meta.tix>0)meta.tix--;else meta.petals-=PULL;c.it=pullOne('sp');c.ph='shake';c.t=0;meta.life.pulls++;snd(200,.5,500)}
    else{flash='NEED A TICKET OR '+PULL+' PETALS';flashT=2.5;snd(140,.1)}}}
  else if(c.ph==='shake'){if(c.t>1.3){c.ph='show';c.t=0;const it=c.it;meta.own[it.k].push(it.i);meta.eq[it.k]=it.i;applyLook(meta.eq);metaAch();save();snd(784,.1);later(()=>snd(988,.1),100);later(()=>snd(1319,.3),200)}}
  else if(c.t>.5&&(pressed('a')||pressed('b'))){c.ph='idle';c.t=0}
  return;}
 case 'style':{si=nav(si,ROWS.length);const key=ROWS[si][1],n=STY[key].length;
  if(pressed('right')){look[key]=(look[key]+1)%n;applyLook(look);snd(520,.04)}if(pressed('left')){look[key]=(look[key]+n-1)%n;applyLook(look);snd(520,.04)}
  if(pressed('a')){const o=look[key];if(meta.own[key].includes(o)){meta.eq[key]=o;save();snd(660,.08,990)}else{flash='WIN IT FROM A CAPSULE';flashT=2.5;snd(140,.1)}}
  if(pressed('b')||pressed('start')){applyLook(meta.eq);state='menu'}return;}
 case 'bugs':{const n=cpage===3?NOTES.length:cpage===2?C3LIST.length:cpage?TRS.length:BUGS.length,was=csel,one=cpage===3;if(pressed('down')&&csel+(one?1:2)<n)csel+=one?1:2;else if(pressed('up')&&csel>=(one?1:2))csel-=one?1:2;
  else if(pressed('right')){if(!one&&csel%2===0&&csel+1<n)csel++;else{cpage=(cpage+1)%4;csel=0}}else if(pressed('left')){if(!one&&csel%2===1)csel--;else{cpage=(cpage+3)%4;csel=0}}
  if(csel!==was||pressed('left')||pressed('right'))snd(520,.04);
  if(csel!==was||pressed('left')||pressed('right'))notePg=0;if(cpage===3&&pressed('a')){notePg=notePg?0:1;snd(520,.04);return}
  if(cpage===2&&pressed('a')){const k=C3LIST[csel][0];if(c3SeenScene(k)){snd(660,.08,990);c3Play(k,()=>{state='bugs'})}else snd(140,.08);return}
  if(pressed('b')||pressed('a')||pressed('start'))state=colFrom;return}
 case 'controls':if(pressed('a')||pressed('b')||pressed('start')){state='settings';snd(440,.05)}return;
 case 'credits':crT+=dt*(keys.down?4:1);if(pressed('a')||pressed('b')||pressed('start')||crT>crEnd()){state=crFrom;endT=0;if(crFrom==='end')persist(true);else snd(440,.05)}return;
 case 'end':endT+=dt;if(endT>1.2&&(pressed('a')||pressed('b')||pressed('start'))){state='play';persist(true)}return;
 case 'wipe':{if(pressed('up')||pressed('down')){wipeI=1-wipeI;wipeArm=0;snd(520,.04)}if(pressed('b')||pressed('start')){state='settings';return}
  if(pressed('a')){if(!wipeI){state='settings';snd(440,.05)}else if(wipeArm<2){wipeArm++;snd(330,.1)}else wipeAll()}return}
 case 'hsel':{const h=hsel;h.i=nav(h.i,h.opts.length);if(pressed('b')||pressed('start')){state='play';return}if(pressed('a'))h.opts[h.i][2]();return}
 case 'talk':if(pressed('a')||pressed('b')){dlgPage++;snd(440,.04);if(dlgPage>=dlg.pages.length){state='play';persist()}}return;
 case 'pause':spPauseUpdate();return;
 case 'guide':spGuideUpdate();return;
 case 'map':if(pressed('b')||pressed('a')||pressed('start'))state='pause';return;
 case 'house':{hi=nav(hi,7);const back=()=>{state='play';if(inHome)mkRes();persist()};if(pressed('b')||pressed('start')){back();return}
  const J=home.jobs,rest=()=>homeTotal()-J[0]-J[1]-J[2],jb=hi-2;
  if(jb>=0&&jb<3){if(pressed('right')){if(rest()>0){J[jb]++;snd(520,.04)}else{let o=-1;for(let i=0;i<3;i++)if(i!==jb&&J[i]>0&&(o<0||J[i]>J[o]))o=i;if(o>=0){J[o]--;J[jb]++;snd(520,.04)}else snd(140,.08)}}
   if(pressed('left')){if(J[jb]>0){J[jb]--;snd(520,.04)}else snd(140,.08)}}
  if(pressed('a')){const sq=inHome?parked:buds.filter(b=>b.st==='follow');
   if(hi===0){const c=sq.filter(b=>b.star);if(!c.length){flash='NO STAR SPROUTS WAITING OUTSIDE';flashT=2.5;snd(140,.1)}else moveIn(c)}
   else if(hi===1){const c=sq.filter(b=>!b.star).sort((a,b)=>a.stage-b.stage).slice(0,5);if(c.length<5){flash='BRING AT LEAST 5 SPROUTS WITH YOU';flashT=2.5;snd(140,.1)}else moveIn(c)}
   else if(hi===5){const c=UPCOST[home.up];if(c===undefined){flash='THIS IS THE BIGGEST HOUSE THERE IS';flashT=2.5;snd(140,.1)}else if(meta.petals<c){flash='NEED '+(c-meta.petals)+' MORE PETALS';flashT=2.5;snd(140,.1)}
    else{meta.petals-=c;home.up++;flash='BIGGER HOUSE! ROOM FOR '+homeCap()+' NOW';flashT=3.5;snd(523,.1);later(()=>snd(784,.1),110);later(()=>snd(1046,.25),220);checkAch();persist()}}
   else if(hi===6){if(inHome)exitHome();state='play';dayT=DAYLEN-.01}}return}
 case 'build':if(pressed('b')||pressed('start')){state='play';persist();return}if(pressed('a'))pjSend(bp);return;
 case 'travel':ti=nav(ti,tlist.length);if(pressed('b')||pressed('start'))state='play';else if(pressed('a')){hop={fx:P.x,fy:P.y,z:tlist[ti],t:0};state='hop';noise(.3,.1,700,'lowpass');snd(330,.5,990,'triangle',.05)}return;
 case 'settings':{const R=SETROWS,was=seti;seti=nav(seti,R.length);if(seti!==was){resetArm=0;impArm=0;flashT=0}const k=R[seti],lr=(pressed('right')?1:0)-(pressed('left')?1:0),vk=k==='MUSIC'?'mus':k==='SOUND FX'?'sfx':'';
  if(vk&&lr){const v=Math.max(0,Math.min(10,meta[vk]+lr));if(v!==meta[vk]){meta[vk]=v;save();if(vk==='sfx')snd(660,.07,990);else snd(520,.04)}}
  if(k==='VIEW'&&(lr||pressed('a'))){meta.view=meta.view?0:1;setView();cam.x=P.x-VW/2;cam.y=P.y-VH/2;save();snd(520,.04)}
  if(pressed('a')){if(k==='RESET PULLS'){const n=pulledCount();if(!n){flash='NOTHING YET';flashT=2;snd(140,.1)}else if(!resetArm){resetArm=1;snd(330,.1)}else{resetArm=0;const m=resetPulls();flash='RESET! +'+m+' TIX';flashT=3;snd(784,.1);later(()=>snd(523,.2),100)}}
   else if(k==='CONTROLS'){state='controls';snd(660,.06,880);return}
   else if(k==='CREDITS'){creditsOpen('settings');snd(660,.06,880);return}
   else if(k==='IMPORT A SAVE')importSave();else if(k==='ERASE EVERYTHING'){state='wipe';wipeI=0;wipeArm=0;return}}
  if(pressed('b')||pressed('start')){resetArm=0;impArm=0;state=setFrom}return;}
 case 'dayend':if(pressed('a')||pressed('start')){if(!tod.pg&&tod.news&&tod.news.length){tod.pg=1;snd(520,.04)}else newDay()}return;
 case 'win':if(pressed('a')||pressed('start')){state='play';persist(true)}return;
 }
 if(pressed('start')){persist(true);state='pause';pi=0;return;}
 if(pressed('y')&&!inHome&&!LOUM){photoOpen();return}
 if(sceneQ.length){const q=sceneQ.shift();playScene(q[0],q[1]);return}
 dayT+=dt;saveT+=dt;if(saveT>6){saveT=0;persist()}
 if(!tod.raid&&dayT>DAYLEN*.72&&!inHome)raidStart();
 if(!duskSaid&&dayT>DAYLEN*.82){duskSaid=true;say(won&&!run.call?"SUN'S GOING DOWN. THE LANTERN IS RESTLESS TONIGHT":"SUN'S GOING DOWN. NO RUSH.",5);snd(440,.3,220,'triangle',.08)}
 if(dayT>=DAYLEN){if(coastDue()){dayT=DAYLEN-.3;sceneQ.push(['3:call',coastOpen]);return} /* going to bed early must not sleep through the call */
  if(relightDue()){dayT=DAYLEN-.2;relightGo();return}
  if(run.pets>=5&&egg('dream')){dayT=DAYLEN-.05;return} /* Louie's dream plays once night has fallen, before the evening report */
  endDay();return;}
 achT-=dt;if(achT<=0){achT=.5;checkAch()}
 objT-=dt;if(objT<=0){objT=.3;OBJ=objective();pjTick();tipTick();loreTick();coastTick();keyTick();barkTick();postTick()}glimTick();zoneTick(dt);ambSound(dt);
 // player
 const mx=keys.right-keys.left,my=keys.down-keys.up;P.mv=false;
 if(P.stun>0){P.stun-=dt;moveEnt(P,P.kx*dt,P.ky*dt,4,false);}
 else if(P.pluck>0){P.pluck-=dt;if(P.pluck<=0)finishPluck();}
 else if(mx||my){const l=Math.hypot(mx,my);P.dx=mx/l;P.dy=my/l;moveEnt(P,P.dx*64*dt,P.dy*64*dt,4,false);P.anim+=dt;P.mv=true;
  const tr=STY.trail[meta.eq.trail];P.tr-=dt;if(tr[1]&&P.tr<=0){P.tr=.11;parts.push({x:P.x+R(-3,3),y:P.y+2,vx:R(-6,6),vy:-R(4,14),life:R(.5,.9),c:tr[1],gh:tr[0]==='HEARTS'?2:tr[0]==='STARS'?3:tr[0]==='BUBBLES'?4:5})}}
 P.idle=P.mv?0:P.idle+dt;
 if(inHome){updRes(dt);if(P.y>RY+104&&my>0){TRN={t:0,fn:exitHome};return}}
 else if(my<0&&P.stun<=0&&Math.abs(P.x-DOOR.x)<7&&P.y-DOOR.y<5&&P.y-DOOR.y>-3){TRN={t:0,fn:enterHome};return} /* walk into the door to go in */
 else if(run.spark){const d=d2(P,run.spark.x,run.spark.y);if(d<120*120){sniffT-=dt;if(sniffT<=0){sniffT=7;spSay('SNIFF SNIFF...')}}}
 const push=(x,y,rad)=>{const d=Math.sqrt(d2(P,x,y));if(d<rad&&d>0){P.x=x+(P.x-x)/d*rad;P.y=y+(P.y-y)/d*rad}};
 push(HX,HY-2,9);push(KEEP.x,KEEP.y-4,12);push(NLIGHT.x,NLIGHT.y-4,13);if(vanHere())push(VAN.x,VAN.y-5,13);for(const n of npcs)push(n.x,n.y,8);if(run.boss)push(THORN.x,THORN.y-5,13);
 if(!trail.length||d2(P,trail[0].x,trail[0].y)>16){trail.unshift({x:P.x,y:P.y});if(trail.length>70)trail.pop();}
 if(gard.open&&gard.basket>0&&d2(P,46*16,7*16+8)<15*15){floatAt(46*16,7*16-6,'+'+gard.basket,'#f8c8e0');tod.bask=(tod.bask||0)+gard.basket;earn(gard.basket);gard.basket=0;snd(700,.08,1100)}
 // cursor with gentle snap
 let cx=P.x+P.dx*56,cy=P.y+P.dy*56,sb=26*26,sn=null;
 /* the aim snaps to whatever is nearest the line from just ahead of Will out to the cursor, not only to things at the cursor itself:
    something lying close in front of him used to be impossible to pick */
 const sax=P.x+P.dx*10,say2=P.y+P.dy*10,svx=cx-sax,svy=cy-say2,svl=svx*svx+svy*svy||1;
 const tryS=(x,y,o)=>{const t=Math.max(0,Math.min(1,((x-sax)*svx+(y-say2)*svy)/svl)),qx=sax+svx*t,qy=say2+svy*t,d=(x-qx)*(x-qx)+(y-qy)*(y-qy)+t*.01;if(d<sb&&d2(P,x,y)<70*70&&(x-P.x)*P.dx+(y-P.y)*P.dy>2){sb=d;sn={x,y,o}}}; /* in front of him only */
 foes.forEach(e=>e.alive&&tryS(e.x,e.y,e));items.forEach(i=>i.alive&&tryS(i.x,i.y,i));gates.forEach(ga=>ga.alive&&ga.sub!==2&&ga.sub<4&&tryS(ga.x,ga.y,ga));if(DIG.alive)tryS(DIG.x,DIG.y,DIG);bugs.forEach(q=>q.alive&&!q.hid&&tryS(q.x,q.y,q));
 if(gard.open)plots.forEach(p=>needs(p)&&!p.on.length&&tryS(p.x,p.y,p));
 const signNear=gard.open&&facing(SIGN,24);
 if(sn){cx=sn.x;cy=sn.y}cur.x=cx;cur.y=cy;cur.o=sn?sn.o:null;
 {const dx=LO.x-P.x,dy=LO.y-P.y,d=Math.hypot(dx,dy)||1;petOK=(LO.st==='follow'||LO.st==='sit')&&P.idle>.2&&!sn&&!signNear&&(d<14||(d<34&&(dx*P.dx+dy*P.dy)/d>.3))} /* a wider reach and a wider angle than before; a throw at something still comes first */
 squad=buds.filter(b=>b.st==='follow');
 if(pressed('sel')){cycleSel();manT=4}
 // the right sprout steps up on its own, unless Select was pressed a moment ago
 if(manT>0)manT-=dt;needT=-1;{const o=sn&&sn.o;let pref=null;
  if(o){if(o.kind==='ga')pref=o.sub===3?[1,0,4,5,3,2]:[o.sub];else if(o.kind==='dig')pref=[1,0,4,5,3,2];else if(o.kind==='en')pref=[0,1,5,4,3,2];else if(o.kind==='bug')pref=BUGS[o.sp].water?[2]:[3,2,4,0,5,1];
   else if(o.kind==='plot')pref=o.st>0&&o.st<4?[2,4,0,1,3,5]:[4,2,0,3,5,1];else if(o.kind==='it')pref=o.isle||tileAt(o.x,o.y)===WA?[2]:o.w>=3?[1,0,5,3,4,2]:[5,3,0,4,2,1]}
  else if(tileAt(cx,cy)===WA)pref=[2];
  if(pref){const have=pref.find(t=>squad.some(b=>b.type===t));if(have===undefined){if(pref.length===1&&o)needT=pref[0]}else if(manT<=0||pref.length===1)sel=have}}
 if(keys.a){if(pressed('a')){doA(true);aT=.24;aN=0}else{aT-=dt;if(aT<=0){doA(false);aN++;aT=Math.max(.09,.2-aN*.02)}}}
 if(state!=='play')return;
 if(keys.b){wr=Math.min(48,(wr||8)+dt*110);call(cur.x,cur.y,wr);call(P.x,P.y,18);if(sndT<=0){snd(700+wr*9,.06);sndT=.08}}else wr=0;
 for(const s of sprouts)s.age+=dt*(tod.rain&&inSoil(s)?1.5:1);if(tod.rain&&(rainT-=dt)<=0){rainT=.55;noise(.6,.025,5200,'highpass')}
 squad.forEach((b,i)=>b.si=i);
 for(const b of buds)updBud(b,dt);
 for(const e of foes)if(e.alive)updFoe(e,dt);
 for(const it of items)if(it.alive)updItem(it,dt);
 for(const ga of gates)if(ga.alive)updGate(ga,dt);
 for(const q of bugs)if(q.alive)updBug(q,dt);
 if(gard.open)for(const p of plots)updPlot(p,dt);
 updDig(dt);updSeeds(dt);updWbuds(dt);for(const n of npcs)if(n.say&&n.say.t>0)n.say.t-=dt;if(floats.length){for(const q of floats){q.y-=11*dt;q.t-=dt}floats=floats.filter(q=>q.t>0)}if(flickT>0)flickT-=dt;
 updLouie(dt);
 buds=buds.filter(b=>!b.dead);
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(!p.gh)p.vy+=60*dt;}
 parts=parts.filter(p=>p.life>0);
 if(inHome){cam.x=RX+88-W/2;cam.y=RY+42-H/2;return}
 const tx=(LOUM?LO.x:P.x+P.dx*22)-VW/2,ty=(LOUM?LO.y:P.y+P.dy*16)-VH/2,kk=Math.min(1,dt*5);cam.x+=(tx-cam.x)*kk;cam.y+=(ty-cam.y)*kk;
 cam.x=Math.max(0,Math.min(MW*16-VW,cam.x));cam.y=Math.max(0,Math.min(MH*16-VH,cam.y));
}
let seeds=[],aN=0,ambS=4,rushN=0,rushT=-99;
/* the lantern spits each new seed out in an arc; it plants itself where it lands */
function updSeeds(dt){for(const q of seeds){q.t+=dt/.75;if(q.t>=1){q.done=true;mkSprout(q.type,q.tx,q.ty,0);puff(q.tx,q.ty,'#a87850',3,18);snd(1100+Math.random()*300,.04,700,'triangle',.04)}}if(seeds.length)seeds=seeds.filter(q=>!q.done)}
function sip(b,it){it.alive=false;const got=buds.filter(q=>!q.dead&&!q.gard&&q.stage<2&&(q===b||((q.st==='follow'||q.st==='idle')&&d2(q,it.x,it.y)<80*80))).sort((p,q)=>d2(p,it.x,it.y)-d2(q,it.x,it.y)).slice(0,12);
 got.forEach(q=>{q.stage=2;q.cheer=.9;puff(q.x,q.y-8,'#f8e060',3,22)});b.tgt=null;b.z=0;b.st=d2(b,P.x,P.y)<90*90?'follow':'idle';b.cheer=.9;puff(it.x,it.y-10,'#f8d040',12,45);
 snd(660,.08,990,'triangle',.07);later(()=>snd(880,.08,1320,'triangle',.07),90);later(()=>snd(1320,.2,1760,'triangle',.06),190);say(got.length?'NECTAR!  '+got.length+(got.length===1?' SPROUT':' SPROUTS')+' BLOOMED':'NECTAR!  BUT THE CREW HAD BLOOMED ALREADY',4)}
function tipTick(){if(state!=='play'||inHome)return;const T=run.tips=run.tips||{},br=gates[5];
 if(!T.br&&br&&br.alive&&d2(P,br.x,br.y)<64*64){T.br=1;say('THE CROOKED RIVER. THROW SPROUTS AT THE STAKES TO BUILD A BRIDGE',7)}
 else if(!T.ne&&items.some(i=>i.alive&&i.sub==='nectar'&&d2(P,i.x,i.y)<52*52)){T.ne=1;say('A NECTAR BLOSSOM! THROW A SPROUT AT IT AND THE CREW BLOOMS',7)}
 else if(!T.dg&&DIG.alive&&d2(P,DIG.x,DIG.y)<44*44){T.dg=1;say('SOMETHING IS BURIED HERE. THROW SPROUTS AT IT TO DIG',7)}}
function ambSound(dt){ambS-=dt;if(ambS>0||inHome)return;ambS=R(5,11);const f=dayT/DAYLEN;
 if(f<.6){const b=R(2300,3100);snd(b,.06,b*1.25,'sine',.012);later(()=>snd(b*1.1,.05,b*1.3,'sine',.01),110);if(Math.random()<.5)later(()=>snd(b*.95,.07,b*1.2,'sine',.01),240)}
 else if(f>.7)for(let k=0;k<3;k++)later(()=>snd(4300,.025,0,'square',.004),k*70)}
function moveIn(list){const room=homeCap()-homeTotal();if(room<=0){flash='THE HOUSE IS FULL. UPGRADE IT FIRST';flashT=3;snd(140,.1);return}list=list.slice(0,room);
 let pet=0;const a=homeLv();list.forEach(b=>{home.res[b.type]++;home.jobs[1]++;pet+=b.star?12:2;b.dead=true;release(b)});buds=buds.filter(b=>!b.dead);parked=parked.filter(b=>!b.dead);
 flash=list.length+' MOVED IN AS FLORISTS!   +'+pet+' PETALS';flashT=3.5;snd(660,.08,990);later(()=>snd(1175,.2),100);earn(pet);if(homeLv()>a)news('HOME LEVEL '+homeLv()+':  CREW ROOM +5');checkAch();persist();}
function cycleSel(){for(let n=1;n<=NT;n++){const t=(sel+n)%NT;if(squad.some(b=>b.type===t)){sel=t;snd(520,.05);return}}}
function call(x,y,rad){for(const b of buds){if(b.st==='follow'||b.st==='fly')continue;if(d2(b,x,y)<rad*rad){release(b);b.gard=false;b.st='follow';}}}
/* CREDITS. They roll once after the last scene, before the TWO LIGHTS card, and again from Settings. Songs are read from
   the songs in the build, so the names are whatever the files say. */
let crT=0,crFrom='win',endT=0;
const crLines=()=>{const L=[['SPROUTS',4,'#f8e060'],['',1],['A NORTH COAST STUDIOS GAME',2,'#ffffff'],['',1],['',1],['THE VALLEY',1,'#a8f080'],['WILL     ERIN     LOUIE',2,'#ffffff'],['MARCUS     DEREK',2,'#ffffff'],['RANGER     SCOUT',2,'#ffffff'],['OLD THORNBACK',2,'#ffffff'],['THE LANTERNWISP',2,'#ffffff'],['BESSIE',2,'#ffffff'],['',1],['',1],['MUSIC',1,'#a8f080']];
 TRACKS.filter(t=>t.use.includes('game')||t.use.includes('menu')).forEach(t=>{L.push([t.title.toUpperCase(),2,'#ffffff']);if(t.artist)L.push([t.artist.toUpperCase(),1,'#c8c0d8']);L.push(['',1])});
 L.push(['',1],['AND LIL BOTTIE',2,'#ffffff'],['AS HIMSELF',1,'#c8c0d8'],['',1],['',1],['AND EVERY SPROUT',2,'#ffffff'],['WHO CARRIED SOMETHING HOME',2,'#ffffff'],['',1],['',1],['',1],['THANK YOU FOR PLAYING',2,'#f8e060'],['',1],['VERSION '+VERSION,1,'#585070']);return L},
 crH=q=>q[1]===4?30:q[1]===2?15:10,crEnd=()=>(H+crLines().reduce((a,q)=>a+crH(q),0)-H*.45)/14+3;
function creditsOpen(from){crT=0;crFrom=from;state='credits'}
function drawCredits(){r('#0c0a18',0,-10,W,H+20);for(let i=0;i<40;i++){const tw2=.5+.5*Math.sin(time*1.5+i*2.1);r('rgba(248,240,200,'+(.15+.35*tw2).toFixed(2)+')',(i*83)%W,(i*47+((i*i)%29))%H,1,1)}
 let y=H-crT*14;const L=crLines(),stop=H*.45;const total=L.reduce((a,q)=>a+crH(q),0);y=Math.max(y,stop-total+15); /* the last line comes to rest in the middle */
 for(const q of L){if(q[0]&&y>-30&&y<H)ctext(q[0],Math.round(y),q[1],q[2],q[1]===4?'#783010':null);y+=crH(q)}
 if(crT>2&&((time*2)|0)%2)rtext('A: SKIP',W-4,H-18,1,'#585070',null)}
function drawEnd(){r('#04030a',0,-10,W,H+20);for(let i=0;i<60;i++){const tw2=.5+.5*Math.sin(time*1.3+i*1.7);r('rgba(248,240,200,'+(.12+.4*tw2).toFixed(2)+')',(i*83)%W,(i*47+((i*i)%31))%H,1,1)}
 const a=Math.min(1,endT/1.2);g.globalAlpha=a;ctext('THE END',H*.12|0,5,'#f8e060','#783010');ctext('OF SPROUTS',(H*.12|0)+34,2,'#c8c0d8',null);
 ctext('WILL, ERIN AND LOUIE',(H*.42|0),2,'#ffffff',null);ctext('WOKE UP SOMEWHERE ELSE.',(H*.42|0)+14,2,'#ffffff',null);ctext('TO BE CONTINUED IN',(H*.42|0)+34,2,'#a8f080',null);ctext('GROK ASTRA FABLE',(H*.42|0)+50,3,'#60c8ff','#102040');
 g.globalAlpha=1;if(endT>1.2&&((time*2)|0)%2)ctext('A: THE VALLEY IS STILL HERE. KEEP PLAYING',H-22,1,'#a098b0',null)}
function drawMtnDoor(){const X=26*16-ox,Y=0*16-oy;if(X<-110||X>VW+20||Y>VH+10)return;const op=run.hum&&!run.end,k='#383048';
 r(k,X,Y,96,32);r('#6c7084',X+1,Y+1,94,30);r('#8a8ea0',X+1,Y+1,94,3);[[6,10],[70,6],[14,22],[78,20],[40,4]].forEach(([a,b])=>r('#585c70',X+a,Y+b,12,2));
 r(k,X+32,Y+6,32,26);r(op?'#081424':run.end?'#2a1c1c':'#555868',X+33,Y+7,30,25);
 if(op){const p=.6+.4*Math.sin(time*6);r('rgba(96,200,255,'+(.35*p).toFixed(2)+')',X+28,Y+2,40,34);r('#60c0ff',X+36,Y+26,24,4);for(let i=0;i<3;i++)r('#3a90ff',X+38+i*7,Y+12+((time*3+i)|0)%10,3,2)}
 else if(run.end){r('#181010',X+36,Y+10,24,20);if(((time*2)|0)%2)r('#706868',X+44+((time*7)|0)%6,Y-4-((time*10)|0)%8,3,3)}}
function petLouie(){LO.st='sit';LO.t=1.6;hearts(LO.x,LO.y);run.pets++;meta.life.pets++;bump('pet');if((tod.petxp=(tod.petxp||0)+1)<=4)louXP(2);spSay(LOU_PET[(run.pets+day)%LOU_PET.length]);save();snd(880,.08,1320,'triangle',.07);if(run.pets===5)say('LOUIE YAWNS. HE WILL SLEEP WELL TONIGHT',4);else if(run.pets===10)egg('zoomies')}
function doA(fresh){
 if(P.pluck>0||P.stun>0)return;
 let s=null,bd=1e9;for(const q of sprouts){const d=d2(q,P.x,P.y);if(d<17*17&&q.age>.5){const k=d-stageOf(q)*400;if(k<bd){bd=k;s=q}}} /* the most grown sprout in reach, then the nearest */
 if(s){P.pluck=.2;P.pl=s;return;}
 if(fresh&&!inHome&&facing(DOOR,24)){TRN={t:0,fn:enterHome};return}
 if(fresh&&!inHome)for(const n of npcs)if(facing(n,P.mv?20:24)&&!(cur.o&&squad.length&&(d2(P,n.x,n.y)>16*16||d2(P,cur.x,cur.y)<d2(P,n.x,n.y)))&&!(petOK&&!P.mv&&petAsk())){talk(n);return} /* ...and while Erin's PET LOUIE ask is live, Louie comes round to Will's front with his heart up: then the scratch wins. She asks for it while Will is standing right in front of her, and A used to start her talking again */ /* A at someone talks, moving or not. If the aim has snapped onto something to throw at, the throw wins unless Will is right up against them */
 if(fresh&&!P.mv){
  if(petOK&&petAsk()&&!inHome){petLouie();return} /* during the ask the heart beats a sign, a post or the van behind him */
  /* the same rule as for people: when the aim has snapped onto something to throw at, the throw wins over a post, a sign, the van or the arch
     unless Will is right up against it. A berry behind a trail post used to open the travel list on every press */
  const at=(o,r)=>facing(o,r)&&!(cur.o&&squad.length&&(d2(P,o.x,o.y)>16*16||d2(P,cur.x,cur.y)<d2(P,o.x,o.y)));
  if(run.boss&&!inHome&&at(THORN,28)){if((run.thk=(run.thk||0)+1)===5)egg('slide');say(['THORNBACK: SO WARM. THANK YOU, KEEPER.',"THORNBACK: I'LL KEEP WATCH TONIGHT.",'THORNBACK: THE SMALL ONES TICKLE.'][(day+run.pets)%3],4);snd(110,.25,80,'sine',.3);return}
  if(!inHome&&vanHere()&&at(VAN,26)){vanUse();return}
  if(!inHome&&at(NLIGHT,34)){say(run.lit?['THE NORTH LIGHT. WARM STONE, AND A HUM LIKE THE LANTERN','...ONE TO KEEP THE LIGHT. ONE TO CALL THE KEEPERS.','SUN CALL. THE SAME HAND CARVED THE ARCH AT THE FALLS'][(day+run.pets)%3]:['THE NORTH LIGHT. ITS LAMP ROOM IS DARK AND COLD','CARVED OVER THE DOOR: ...ONE TO KEEP. ONE TO CALL...','SUN CALL. THE SAME HAND CARVED THE ARCH AT THE FALLS'][(day+run.pets)%3],6);snd(196,.2,147,'sine',.2);return}
  if(!inHome&&at(KEEP,30)){if(!run.keep)playScene('3:arch',()=>{run.keep=1;zone='';persist(true)});else say(['...PROMISED TO SPROUTS AND BUDDIES. KEEP THE...','SUN KEEP. AN ORDER, OR A NAME?','THE STONE IS WARM, LIKE THE LANTERN'][(day+run.pets)%3],5);snd(220,.2,165,'sine',.2);return}
  if(inHome){const q=homeAt();if(q)homeUse(q);return}
  {const p=PJ.find(p=>pjOpen(p)&&at({x:p.sx,y:p.sy},22));if(p){bp=p;state='build';flashT=0;snd(440,.06,660);return}}
  {const z=PZ.find(z=>at(postXY(z),22));if(z){run.seen=run.seen||{};tlist=PZ.filter(q=>(run.seen[q[0]]||q[0]==='LANTERN FIELD')&&q!==z);if(!tlist.length)say('NO OTHER PLACES FOUND YET. WALK THERE FIRST, THEN TRAVEL',5);else{state='travel';ti=0;snd(440,.06,660)}return}}
  if(gard.open&&at(SIGN,24)){const n=seedsOpen();if(n<2)say('MORE SEEDS UNLOCK AS YOU HARVEST',4);else{gard.seed=(Math.min(gard.seed,n-1)+1)%n;const f=FLOWERS[gard.seed];say('NOW PLANTING '+f.pl+':  '+f.v+' PETALS EACH',4);snd(660,.06,880)}return}
  if(petOK){petLouie();return}}
 let c=squad.filter(b=>b.type===sel);
 if(!c.length){if(!squad.length){if(fresh)snd(140,.08);return}cycleSel();c=squad.filter(b=>b.type===sel);if(!c.length)return;}
 let b=c[0],d=1e9;for(const q of c){const e=d2(q,P.x,P.y);if(e<d){d=e;b=q}}
 b.st='fly';b.sx=P.x;b.sy=P.y-4;b.tx=cur.x;b.ty=cur.y;b.t=0;b.ret=false;snd(500,.12,900);bump('throw');
}
function finishPluck(){const s=P.pl;P.pl=null;const i=sprouts.indexOf(s);if(i<0)return;sprouts.splice(i,1);const st=stageOf(s);
 mkBud(s.type,st,s.x,s.y);puff(s.x,s.y,'#a87850',5,25);snd(600,.07,1200);run.plucked++;bump('pluck');if(st===2){run.bloom++;meta.life.blooms++}
 if(!found[s.type]){found[s.type]=true;const ty=s.type;card={t:0,title:'NEW SPROUT: '+TYPES[ty].n,sub:['Embers fight hardest and burn through bramble.','Pebs carry double, smash crystal, and never get spooked.','Dews swim. Throw them at water. They water flowers fast too.','Zips are the fastest runners and haulers.','Leafs are the best gardeners.','Luckies bring home bonus seeds and petals.'][ty],art:()=>{g.save();g.translate(117,92);g.scale(3,3);drawBud({x:0,y:0,type:ty,stage:2,z:Math.abs(Math.sin(time*4))*1.5,mv:false,fx:1,st:'follow',a:1});g.restore()}};state='card';snd(784,.08);later(()=>snd(1175,.2),90)}
 if(!squad.some(b=>b.type===sel))sel=s.type;
}
function avoid(b){for(const n of npcs){const dx=b.x-n.x,dy=b.y-n.y,d=Math.hypot(dx,dy);if(d<13){const k=d||1;moveEnt(b,d?dx/k*(13-d):2,dy/k*(13-d),1.5,b.type===2)}}}
function updBud(b,dt){
 const T=TYPES[b.type],sp=T.sp*(b.stage===2?1.25:1),swim=b.type===2;b.mv=false;if(b.cheer>0)b.cheer-=dt;b.it=b.st==='idle'?(b.it||0)+dt:0;
 if(b.st==='carry'||b.st==='fight'||b.st==='work'){b.xp+=dt;if(!b.star&&b.xp>=40){b.star=true;puff(b.x,b.y-8,'#f8e060',6,30);snd(1175,.08,1568);if(!run.starSaid){run.starSaid=1;say('A SPROUT EARNED A GOLD STAR! STARS CAN MOVE INTO YOUR HOUSE',7)}}}
 if(!swim&&(b.st==='follow'||b.st==='idle')&&tileAt(b.x,b.y)===WA){puff(b.x,b.y,'#a8d8ff',5,30);b.st='fly';b.ret=true;b.sx=b.x;b.sy=b.y;b.tx=P.x;b.ty=P.y;b.t=0;snd(240,.08,160)}
 if(b.st==='follow'||b.st==='idle'){const tl=tileAt(b.x,b.y);if(tl===TR||tl===6){ /* set down inside a tree (a wide load in a narrow path): step out to the nearest open tile */
  for(const [ax,ay] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const nx=(b.x>>4)+ax,ny=(b.y>>4)+ay;if(free(nx*16+8,ny*16+8,false)){b.x=nx*16+8-ax*5;b.y=ny*16+8-ay*5;break}}}}
 switch(b.st){
 case 'follow':{const i=b.si||0,p=trail[Math.min(trail.length-1,2+((i/3)|0)*2)]||P;
   const tx=p.x+((i%3)-1)*6,ty=p.y+(((i*7)%5)-2)*2,d=Math.hypot(tx-b.x,ty-b.y);go(b,tx,ty,Math.min(sp,80)*(d>40?1.5:1),dt,swim,3);
   avoid(b);if(d2(b,P.x,P.y)>190*190)b.st='idle';break;}
 case 'idle':if(d2(b,P.x,P.y)<100&&P.stun<=0)b.st='follow';else avoid(b);break;
 case 'tend':b.t-=dt;if(b.t<=0){b.t=R(.6,1.4);let best=null,bd=1e9;for(const p of plots)if(needs(p)&&!p.on.length&&p.claim<time){const d=d2(p,b.x,b.y);if(d<bd){bd=d;best=p}}
   if(best){best.claim=time+4;b.tgt=best;b.st='seek';b.t=0}}break;
 case 'fly':{b.t+=dt/.38;const t=Math.max(0,Math.min(1,b.t));b.x=b.sx+(b.tx-b.sx)*t;b.y=b.sy+(b.ty-b.sy)*t;b.z=Math.sin(Math.PI*t)*18;b.mv=true;
   if(t>=1){b.z=0;if(b.ret){b.st='follow';break}
    if(tileAt(b.x,b.y)===GT){const tg=findTarget(b,30);if(tg&&tg.kind==='ga'){b.tgt=tg;b.st='seek';b.t=0;break}}
    {const f=swim?fieldW:fieldL;if(free(b.x,b.y,swim)&&f[(b.y>>4)*MW+(b.x>>4)]<0&&f[(P.y>>4)*MW+(P.x>>4)]>=0){b.ret=true;b.sx=b.x;b.sy=b.y;b.tx=P.x;b.ty=P.y;b.t=0;b.st='fly';snd(240,.08,160);break}} /* thrown clean over a shut gate: it comes back, or it would be stranded */
    if(!free(b.x,b.y,swim)){if(tileAt(b.x,b.y)===WA){puff(b.x,b.y,'#a8d8ff',5,30);if(b.type===0&&npcBy('MARCUS').st!=='new'&&(run.emb=(run.emb||0)+1)>=5)egg('hottub')}b.ret=true;b.sx=b.x;b.sy=b.y;b.tx=P.x;b.ty=P.y;b.t=0;b.st='fly';snd(240,.08,160);break;}
    const tg=findTarget(b,tileAt(b.x,b.y)===WA?64:44);
    if(tg){b.tgt=tg;b.st='seek';b.t=0;if(tg.kind==='plot'){b.gard=true;tg.claim=time+4}}else if(inGarden(b.x,b.y)&&gardeners()<gardCap()){b.gard=true;b.st='tend';b.t=.5}else{b.st='idle';if(inGarden(b.x,b.y)){const T=run.tips=run.tips||{};if(!T.gc){T.gc=1;say('THE BEDS HAVE ALL THE GARDENERS THEY NEED. THE REST WAIT FOR YOU',6)}}}}
   break;}
 case 'seek':{const t=b.tgt,out=()=>{b.tgt=null;b.st=b.gard?'tend':'idle';b.t=.5};if(!t||!t.alive||(t.kind==='plot'&&(!needs(t)||t.on.length))){out();break}
   const p=tpos(b),reach=t.kind==='en'?t.r+3:t.kind==='ga'?15:t.r+5,d=go(b,p.x,p.y,sp,dt,swim,reach-1);b.t+=dt;
   if(d<=reach){if(t.kind==='bug'){catchBug(b,t);break}
     if(t.kind==='it'&&t.sub==='nectar'){sip(b,t);break}
     if(t.kind==='it'&&str(t)>=t.w*2){out();break}
     t.on.push(b);b.a=R(0,6.28);b.st=t.kind==='en'?'fight':t.kind==='it'?'carry':'work';snd(380,.04);}
   else if(b.t>5)out();break;}
 case 'work':b.mv=true;b.z=Math.abs(Math.sin(time*14+b.a))*2;break;
 case 'stun':b.t-=dt;if(b.t<=0){b.z=0;if(b.tgt&&b.tgt.alive){b.st='seek';b.t=0}else{b.tgt=null;b.st='idle'}}break;
 }
}
function updPlot(p,dt){
 if(tod.rain&&p.dry&&p.st>=1&&p.st<=3)p.dry=false;
 if(p.st>=1&&p.st<=3&&!p.dry){p.t-=dt;if(p.t<=0){p.st++;p.dry=p.st<4&&!tod.rain}}
 if(!p.on.length)return;
 if(!needs(p)){p.on.slice().forEach(b=>{b.tgt=null;b.z=0;b.st='tend';b.t=.4});p.on.length=0;return}
 p.prog+=dt*p.on.reduce((a,b)=>a+(b.type===4?3:b.type===2?2.5:1),0);
 if(p.prog>=1.5){p.prog=0;
  if(p.st===0){p.st=1;p.dry=true;p.flower=Math.min(gard.seed,seedsOpen()-1);puff(p.x,p.y,'#a87850',4,25);snd(300,.06)}
  else if(p.st===4){const F=FLOWERS[p.flower],so=seedsOpen(),n=plots.length;p.st=0;p.dry=true;gard.harv++;gard.basket=Math.min(150,gard.basket+F.v);floatAt(p.x,p.y-16,'+'+F.v,'#f8c8e0');meta.life.flowers++;tod.flowers++;bump('flower');if(p.flower===3)unlock1(27);puff(p.x,p.y-8,FCOL[p.flower][0],8,40);snd(880,.07,1320);
   syncBeds();if(plots.length>n)say('THE GARDEN GREW! '+plots.length+' BEDS NOW',4);else if(seedsOpen()>so)say('NEW SEEDS: '+FLOWERS[so].pl+'! PICK THEM AT THE SEED SIGN',6);
   const o=gard.order;if(o&&o.k===p.flower&&++o.have>=o.need){gard.orders++;meta.life.orders=(meta.life.orders||0)+1;tod.ord=(tod.ord||0)+1;tod.ordp=(tod.ordp||0)+o.rw;say("ERIN'S ORDER IS FILLED",3);earn(o.rw);if(gard.orders%3===0){meta.tix++;news('3 FLOWER ORDERS FILLED  +1 TICKET')}if(meta.life.orders>=5)unlock1(26);newOrder()}}
  else{p.dry=false;p.t=FLOWERS[p.flower].g;puff(p.x,p.y-4,'#a8d8ff',5,25);snd(1000,.05,700)}
  p.on.slice().forEach(b=>{b.tgt=null;b.z=0;b.st='tend';b.t=R(.3,.9)});p.on.length=0;}
}
function catchBug(b,q){q.alive=false;b.tgt=null;b.st=d2(b,P.x,P.y)<90*90?'follow':'idle';const first=!meta.bugs[q.sp];meta.bugs[q.sp]++;meta.life.bugs++;run.bugs++;tod.bugs++;bump('bug');earn(first?10:pjDone(PJ[4])?6:2);
 puff(q.x,q.y,'#fff8a0',6,30);snd(900,.06,1400);later(()=>snd(1400,.1),70);say((first?'NEW BUG: ':'CAUGHT A ')+BUGS[q.sp].n+'!',3);}
function updBug(q,dt){const s=BUGS[q.sp];if(s.dusk&&dayT/DAYLEN<.6){q.hid=true;return}q.hid=false;
 let th=null,td=48*48;for(const b of buds)if(b.tgt===q){const d=d2(b,q.x,q.y);if(d<td){td=d;th=b}}
 let vx=0,vy=0;
 if(th){const d=Math.sqrt(td)||1;vx=(q.x-th.x)/d*s.v;vy=(q.y-th.y)/d*s.v;}
 else{q.t-=dt;if(q.t<=0){q.t=R(1,3);q.wx=q.hx+R(-s.rng,s.rng);q.wy=q.hy+R(-s.rng,s.rng)}const dx=q.wx-q.x,dy=q.wy-q.y,d=Math.hypot(dx,dy),v=Math.max(4,s.v*.3);if(d>2){vx=dx/d*v;vy=dy/d*v}}
 if(vx)q.fx=vx>0?1:-1;
 if(s.fly){const lim=s.rng+(th&&!s.water?26:0);q.x=Math.max(q.hx-lim,Math.min(q.hx+lim,q.x+vx*dt));q.y=Math.max(q.hy-lim,Math.min(q.hy+lim,q.y+vy*dt));}
 else moveEnt(q,vx*dt,vy*dt,2,false);}
/* LOUIE BY HAND. Used by a second player (couch co-op) and by Louie's morning. He walks where he is steered. A barks:
   grubs near him stop for a moment, strays near him hop on his back, and a buried sparkle gets a little shallower.
   B digs up a berry where he stands (once every 18 seconds). Riders hop off when he gets back to Will. With no
   input for five seconds he goes back to looking after himself. */
const LOK={up:0,down:0,left:0,right:0,a:0,b:0};let louMan=0,lokA=0,lokB=0,louCd=0,louDigCd=0;
function louBark(){const l=LO;bark();l.alert=.8;spSay('WOOF!',1);for(const e of foes)if(e.alive&&!e.boss&&d2(e,l.x,l.y)<64*64){e.scare=2.5;if(!e.raid)e.st='wander'}
 let n=0;for(const q of buds)if(q.st==='idle'&&!q.gard&&l.riders.length<8&&d2(q,l.x,l.y)<54*54){q.st='ride';q.tgt=null;l.riders.push(q);n++}if(n)spSay(n>1?'HOP ON, ALL '+n+'!':'HOP ON!',1.6);
 const s=run.spark;if(s&&d2(l,s.x,s.y)<28*28&&s.hp>2){s.hp=Math.max(2,s.hp-3);puff(s.x,s.y,'#a87850',4,28)}if(LOUM)loumBark()}
function louManual(dt){const l=LO,lv=louLv(),mx=LOK.right-LOK.left,my=LOK.down-LOK.up;louCd-=dt;louDigCd-=dt;if(l.st==='fetch'||l.st==='bring'){l.st='follow';l.path=null}
 if(mx||my){const k=1/Math.hypot(mx,my),sp=(LOUM?116:104)*dt;moveEnt(l,mx*k*sp,my*k*sp,3,lv>=4);l.mv=true;if(mx)l.fx=mx>0?1:-1;if(l.st==='sit')l.st='follow'}l.sx=l.x;l.sy=l.y;
 const A=LOK.a&&!lokA,B=LOK.b&&!lokB;lokA=LOK.a;lokB=LOK.b;if(A&&louCd<=0){louCd=.7;louBark()}
 if(B&&!LOUM){if(louDigCd>0)spSay('...',.8);else{louDigCd=18;l.st='dig';l.t=0;l.dt=1.3}}
 if(l.riders.length&&!LOUM&&d2(l,P.x,P.y)<30*30&&free(l.x,l.y,false)){l.riders.forEach((b,i)=>{b.st='follow';b.z=0;b.x=l.x+((i%3)-1)*5;b.y=l.y+4;if(!free(b.x,b.y,false)){b.x=l.x;b.y=l.y}});const n=l.riders.length;l.riders=[];bark();louXP(2*n);spSay(n>1?'BROUGHT '+n+'!':'BROUGHT ONE!')}}
/* LOUIE'S MORNING. Chosen at the beds. The next day starts a minute early, with Louie: six snacks hidden around the
   Lantern Field to sniff out, and a squirrel that will not hold still. Will sleeps through it. */
let LOUM=null;const SQSPOTS=[[23,16],[33,21],[22,24],[34,16],[27,25],[31,16]];
function loumStart(){const sn=[];for(let k=0;k<300&&sn.length<6;k++){const tx=21+((Math.random()*14)|0),ty=15+((Math.random()*11)|0),x=tx*16+8,y=ty*16+8;if(map[ty*MW+tx]===G&&d2({x,y},HX,HY)>44*44&&d2({x,y},DOOR.x,DOOR.y)>40*40&&!sn.some(q=>d2(q,x,y)<44*44))sn.push({x,y,got:0})}
 LOUM={t:70,sn,got:0,sq:{x:SQSPOTS[0][0]*16+8,y:SQSPOTS[0][1]*16+8,i:0,cd:0,runs:0,treed:0}};LO.riders=[];LO.st='follow';LO.x=LO.sx=DOOR.x+6;LO.y=LO.sy=DOOR.y+20;P.x=DOOR.x-12;P.y=DOOR.y+18;P.dx=0;P.dy=1;
 buds.forEach((b,i)=>{if(!b.gard){b.st='follow';b.x=P.x-10+(i%5)*5;b.y=P.y+6+((i/5)|0)*4}});trail=[];say('LOUIE IS UP BEFORE ANYONE. SNIFF OUT SIX SNACKS. A BARKS',8);bark()}
function loumBark(){const M=LOUM,s=M.sq;if(!s.treed&&d2(LO,s.x,s.y)<70*70){if(s.runs>=3){s.treed=1;floatAt(s.x,s.y-18,'TREED IT!','#f8a060');puff(s.x,s.y-10,'#58c048',10,40);snd(1200,.08,1800)}else floatAt(s.x,s.y-14,'CHK CHK!','#c89050')}}
function loumTick(dt,K){const M=LOUM,l=LO;for(const k in LOK)LOK[k]=K[k]|0;louMan=1;M.t-=dt;
 for(const q of M.sn)if(!q.got&&d2(l,q.x,q.y)<13*13){q.got=1;M.got++;floatAt(q.x,q.y-12,'CHOMP  '+M.got+' / 6','#f8a060');snd(700,.06,1000);hearts(l.x,l.y)}
 const s=M.sq;s.cd-=dt;if(!s.treed&&s.cd<=0&&d2(l,s.x,s.y)<40*40){s.cd=1.2;s.runs++;let b=s.i,bd=-1;SQSPOTS.forEach((q,i)=>{const d=d2(l,q[0]*16+8,q[1]*16+8);if(i!==s.i&&d>bd){bd=d;b=i}});s.i=b;puff(s.x,s.y-4,'#c89050',4,30);s.x=SQSPOTS[b][0]*16+8;s.y=SQSPOTS[b][1]*16+8;snd(1500,.04,2000)}
 if(M.t<=0||(M.got>=6&&(s.treed||M.t<55)))loumEnd()}
function loumEnd(){const M=LOUM;if(!M)return;LOUM=null;louMan=0;for(const k in LOK)LOK[k]=0;louXP(6+M.got*2+(M.sq.treed?6:0));earn(M.got*3);meta.life.loum=(meta.life.loum||0)+1;LO.x=LO.sx=P.x+18;LO.y=LO.sy=P.y+2;LO.st='follow';
 say('WILL IS UP. LOUIE FOUND '+M.got+' OF 6 SNACKS'+(M.sq.treed?' AND TREED THE SQUIRREL':'')+'.  +'+M.got*3,8);snd(660,.08);later(()=>snd(990,.2),90);if(M.got>=6&&M.sq.treed)news('LOUIE HAD A PERFECT MORNING');persist()}
function drawSnack(q){const x=Math.round(q.x-ox),y=Math.round(q.y-oy)-2+(((time*3+q.x)|0)%2);r('rgba(0,0,0,.25)',x-4,y+4,8,2);r('#281c30',x-5,y-1,10,5);r('#f8f0d8',x-4,y,8,3);r('#281c30',x-6,y-2,3,3);r('#f8f0d8',x-5,y-1,2,2);r('#281c30',x+3,y-2,3,3);r('#f8f0d8',x+3,y-1,2,2);r('#281c30',x-6,y+2,3,3);r('#f8f0d8',x-5,y+2,2,2);r('#281c30',x+3,y+2,3,3);r('#f8f0d8',x+3,y+2,2,2)}
function drawSquirrel(s){if(s.treed)return;const x=Math.round(s.x-ox),y=Math.round(s.y-oy)-(((time*8)|0)%2),k='#281c30';r('rgba(0,0,0,.25)',x-4,y+1,8,2);r(k,x+1,y-9,6,8);r('#c87838',x+2,y-8,4,6);r('#e8a868',x+3,y-7,2,3);r(k,x-5,y-6,7,7);r('#a05828',x-4,y-5,5,5);r(k,x-6,y-9,5,5);r('#a05828',x-5,y-8,3,3);r(k,x-5,y-7,1,1);r('#e8c8a0',x-3,y-3,2,2)}
function updLouie(dt){const l=LO,lv=louLv();if(l.say)l.say.t-=dt;l.mv=false;l.cd-=dt;l.bark-=dt;l.alert-=dt;
 l.riders=(l.riders||[]).filter(b=>!b.dead&&b.st==='ride');l.riders.forEach((b,i)=>{b.x=l.x+((i%3)-1)*4;b.y=l.y+1;b.z=9+((i/3)|0)*5;b.fx=l.fx});
 const walk=sp=>{const p=l.path&&l.path[0];if(!p)return true;const dx=p.x-l.x,dy=p.y-l.y,d=Math.hypot(dx,dy),m=sp*dt;if(d<=m+1){l.x=p.x;l.y=p.y;l.path.shift()}else{l.x+=dx/d*m;l.y+=dy/d*m}l.mv=true;if(Math.abs(dx)>1)l.fx=dx>0?1:-1;return !l.path.length};
 if(l.st==='fetch'){const b=l.tg;if(!b||b.dead||b.st!=='idle'){l.st=l.riders.length?'bring':'follow';l.rt=0;l.sx=l.x;l.sy=l.y;return}
  if(walk(118+lv*8)||d2(l,b.x,b.y)<14*14){const got=[b];if(lv>=3)for(const q of buds)if(q!==b&&q.st==='idle'&&!q.gard&&got.length<8&&d2(q,b.x,b.y)<70*70&&(lv>=4||tileAt(q.x,q.y)!==WA))got.push(q);
   got.forEach(q=>{q.st='ride';q.tgt=null;l.riders.push(q)});bark();louXP(3*got.length);l.st='bring';l.rt=0;l.path=null}return}
 if(l.st==='bring'){if(!l.riders.length){l.st='follow';l.sx=l.x;l.sy=l.y;return}l.rt-=dt;if(l.rt<=0||!l.path||!l.path.length){l.rt=.8;l.path=pathTo(l.x,l.y,P.x,P.y,true)||[{x:P.x,y:P.y}]}
  walk(118+lv*8);if(d2(l,P.x,P.y)<30*30&&free(l.x,l.y,false)){l.riders.forEach((b,i)=>{b.st='follow';b.z=0;b.x=l.x+((i%3)-1)*5;b.y=l.y+4;if(!free(b.x,b.y,false)){b.x=l.x;b.y=l.y}});const n=l.riders.length;l.riders=[];l.st='follow';l.sx=l.x;l.sy=l.y;bark();spSay(n>1?'FOUND '+n+'!':'FOUND ONE!')}return}
 if(!LOUM&&d2(l,P.x,P.y)>230*230){l.x=P.x+(free(P.x+20,P.y,false)?20:free(P.x-20,P.y,false)?-20:0);l.y=P.y+(l.x===P.x?10:2);l.sx=l.x;l.sy=l.y;l.st='follow'}
 if(louMan>0&&l.st!=='dig'){louMan-=dt;louManual(dt);return} /* a second player, or Louie's morning */
 if(l.st==='sit'){l.t-=dt;if(l.t<=0)l.st='follow';return}
 if(l.st==='dig'){if(l.t>0){const d=go(l,l.tx,l.ty,95,dt,false,3);l.tt+=dt;if(d<5||l.tt>3){l.t=0;l.dt=1.4}}
  else{l.dt-=dt;l.mv=true;if(Math.random()<dt*10)puff(l.x,l.y,'#a87850',1,30);if(l.dt<=0){mkItem(lv>=2&&Math.random()<.25?'big':'berry',l.x,l.y+2);spSay('BERRY!');bark();louXP(2);
   if(lv>=6&&!tod.tix&&Math.random()<.3){tod.tix=1;meta.tix++;toast('LOUIE FOUND A CAPSULE TICKET!');save()}l.st='follow';l.dig=R(40,60)*(lv>=2?.55:1)}}return}
 // keep to Will's side, clear of the crew trailing behind him; hold still when Will does
 if(l.bark<=0)for(const e of foes)if(e.alive&&d2(e,P.x,P.y)<82*82){l.bark=8;l.alert=1.3;bark();louXP(1);spSay('GRR! GRUB!',1.8);if(lv>=5&&!e.boss){e.scare=2.5;e.st='wander'}break}
 if(!P.mv&&P.idle>.45&&d2(l,P.x,P.y)<130*130&&!inHome&&petAsk()){ /* while Erin's PET LOUIE ask is the one in hand: when Will stops, Louie comes round to his front and waits */
  const fx=P.x+P.dx*17,fy=P.y+P.dy*13+3;if(free(fx,fy,false)){l.sx=fx;l.sy=fy}else{l.sx=P.x-P.dx*17;l.sy=P.y-P.dy*13+3}const dd=Math.hypot(l.sx-l.x,l.sy-l.y);if(dd>3)go(l,l.sx,l.sy,dd>30?118:70,dt,false,2);l.dig=Math.max(l.dig,1.5);l.cd=Math.max(l.cd,.4);return}
 if(P.mv&&!facing(l,30)){const px=-P.dy,py=P.dx;let sx=P.x-P.dx*4+px*24,sy=P.y-P.dy*4+py*24;if(!free(sx,sy,false)){sx=P.x-P.dx*4-px*24;sy=P.y-P.dy*4-py*24}if(!free(sx,sy,false)){sx=P.x+P.dx*20;sy=P.y+P.dy*20}if(free(sx,sy,false)){l.sx=sx;l.sy=sy}}
 const d=Math.hypot(l.sx-l.x,l.sy-l.y);if(d>4)go(l,l.sx,l.sy,d>50?118:84,dt,false,3);avoid(l);
 if(l.cd<=0){l.cd=.7;let best=null,bd=1e12;for(const b of buds)if(b.st==='idle'&&!b.gard&&b.nh<time&&d2(b,P.x,P.y)>30*30){if(tileAt(b.x,b.y)===WA&&lv<4)continue;const q=d2(b,l.x,l.y);if(q<bd){bd=q;best=b}}
  if(best){const p=pathTo(l.x,l.y,best.x,best.y,lv>=4);if(p){l.st='fetch';l.tg=best;l.path=p;return}best.nh=time+25}}
 l.dig-=dt;if(l.dig<=0){const a=R(0,6.28),rr=R(30,48),x=P.x+Math.cos(a)*rr,y=P.y+Math.sin(a)*rr,t=tileAt(x,y);
  if((t===G||t===D)&&!inGarden(x,y)&&items.filter(i=>i.alive&&i.sub==='berry').length<18){l.st='dig';l.tx=x;l.ty=y;l.t=1;l.tt=0}else l.dig=2}}
function fling(e,b,stun){const a=R(0,6.28),dd=e.r+R(8,16),nx=e.x+Math.cos(a)*dd,ny=e.y+Math.sin(a)*dd;if(free(nx,ny,b.type===2)){b.x=nx;b.y=ny}b.st='stun';b.t=stun;b.z=0;}
/* NIGHT GRUBS. From the third day, once grubs are awake, a few come out of the east trees at dusk and make for the
   Lantern's soil. One that gets there eats a seedling every few seconds (two at most) and burrows off. Sprouts thrown
   at it stop it like any grub. Thornback, once he lives by the Lantern, sees the first one off. It is the one thing in
   the valley that can be lost for good, and it is small: a handful of seedlings, never the crew. */
const RAIDSPOTS=[[34,24],[34,22],[33,25]];
/* WEATHER. From the third day about one day in five is a rain day (the same days in every game). Rain waters the garden's
   beds by itself, seedlings in the Lantern's soil grow half again as fast, snails and frogs come out, and the night grubs
   stay in. Ranger gives the forecast in the evening report. */
const wxOf=d=>d>=3&&hsh(d,11,5)<.22?'rain':'clear';
function drawRain(){if(!tod.rain||inHome)return;r('rgba(50,70,120,.17)',0,0,TVW,H);for(let i=0;i<46;i++){const x=((i*53+time*150)%(TVW+40))-20,y=(i*37+time*420)%H;r('rgba(200,220,255,.45)',Math.round(x),Math.round(y),1,5)}}
function raidN(){return !run.grubs||day<3||tod.rain?0:Math.min(3,1+((day-3)>>1))}
function raidStart(){tod.raid=1;let n=raidN();if(!n)return;if(run.boss){n--;if(!run.wtch){run.wtch=1;sceneQ.push(['3:watch',null])}else later(()=>{floatAt(THORN.x,THORN.y-34,'THORNBACK: NOT TONIGHT.','#f07878');snd(110,.3,80,'sine',.3)},1200)}
 for(let k=0;k<n;k++){const q=RAIDSPOTS[k],e=mkFoe(q[0]*16+8,q[1]*16+8,false);e.raid=1;e.t=0;e.rx=-24+k*24}
 if(n){const T=run.tips=run.tips||{};say(T.rd?'GRUBS ARE MAKING FOR THE SOIL':'GRUBS COME OUT AT DUSK AND MAKE FOR THE SOIL. THEY EAT SEEDLINGS. THROW SPROUTS AT THEM',T.rd?5:9);T.rd=1;bark()}tod.raidN=raidN()}
function raidSleep(){if(tod.raid)return;tod.raid=1;let n=raidN();if(!n)return;tod.raidN=n;if(run.boss)n--;const S=sprouts.filter(inSoil);n=Math.min(n,S.length);for(let k=0;k<n;k++){const i=sprouts.indexOf(S[k]);if(i>=0)sprouts.splice(i,1)}tod.eaten=(tod.eaten||0)+n}
function updRaid(e,dt){if(e.on.length)return;const tx=SOIL.x+(e.rx||0),ty=SOIL.y,d=Math.hypot(tx-e.x,ty-e.y);
 if(d>5){const v=10*dt;moveEnt(e,(tx-e.x)/d*v,(ty-e.y)/d*v,3,false);e.face=tx>e.x?1:-1;if(d>40||!inSoil(e))return}
 e.t+=dt;if(e.t>4){e.t=0;const s=near(sprouts,q=>inSoil(q)&&d2(q,e.x,e.y)<70*70);if(s){sprouts.splice(sprouts.indexOf(s),1);e.ate=(e.ate||0)+1;tod.eaten=(tod.eaten||0)+1;puff(s.x,s.y,'#a87850',6,30);floatAt(s.x,s.y-12,'MUNCH','#b890f0');snd(140,.12,90,'square',.05)}
  if(!s||e.ate>=2){e.alive=false;puff(e.x,e.y,'#b890f0',8,36);snd(180,.2,60,'sawtooth',.05)}}}
function updFoe(e,dt){
 e.cd-=dt;e.cdP-=dt;
 let dmg=0;e.on.forEach(b=>{dmg+=(b.type===0?2:1)*(b.stage===2?1.4:1);b.x=e.x+Math.cos(b.a)*(e.r-1);b.y=e.y+Math.sin(b.a)*(e.r-1)*.7;b.z=3+Math.abs(Math.sin(time*18+b.a))*3;b.mv=true;});
 if(dmg){e.hp-=dmg*dt;if(sndT<=0){snd(200+Math.random()*80,.03);sndT=.1}}
 if(e.hp<=0){e.alive=false;puff(e.x,e.y,e.boss?'#f07878':'#b890f0',14,50);snd(180,.4,50,'sawtooth',.07);run.foes++;meta.life.grubs++;bump('grub');
  const it=mkItem(e.boss?'shard':'husk',e.x,e.y);if(e.boss){it.w=8;if(free(it.x-22,it.y,false)&&fieldL[(it.y>>4)*MW+((it.x-22)>>4)]>=0)it.x-=22;run.boss=true;sceneQ.push(['3:thorn',null])}
  e.on.slice().forEach(b=>{b.z=0;b.tgt=it;b.st='seek';b.t=0});e.on.length=0;return;}
 if(e.on.length){e.shake+=dt;if(e.shake>(e.boss?4:5.5)){e.shake=0;e.on.slice().forEach(b=>fling(e,b,.7));e.on.length=0;snd(120,.15,60,'sawtooth')}}else e.shake=0;
 if(e.scare>0){e.scare-=dt;return}
 if(e.raid){updRaid(e,dt);return}
 if(e.st==='wind'){e.t-=dt;if(e.t<=0){let n=1;const rr=(e.r+8)*(e.r+8);
   for(const b of buds){if(!n)break;if(b.dead||b.st==='fly'||b.st==='fight')continue;if(d2(b,e.x,e.y)<rr){n--;if(b.type===1){release(b);fling(e,b,1);puff(b.x,b.y,'#dce2ea',4,30);snd(900,.05)}else spook(b)}}
   e.st='wander';e.cd=2.6}return;}
 let tg=null,bd=52*52;const far=d2(e,e.hx,e.hy)>100*100;
 if(!far){for(const b of buds){if(b.dead||b.st==='fly'||b.st==='fight'||b.gard)continue;const d=d2(b,e.x,e.y);if(d<bd){bd=d;tg=b}}
  if(!tg&&d2(P,e.x,e.y)<bd)tg=P;}
 if(tg){const d=Math.sqrt(d2(tg,e.x,e.y));if(d>e.r+2){const m=(e.boss?18:22)*dt;moveEnt(e,(tg.x-e.x)/d*m,(tg.y-e.y)/d*m,e.boss?8:5,false);e.face=tg.x>e.x?1:-1}
  if(tg===P){if(d<e.r+5&&e.cdP<=0){e.cdP=1.5;P.stun=.25;P.kx=(P.x-e.x)/(d||1)*110;P.ky=(P.y-e.y)/(d||1)*110;snd(150,.12,80)}}
  else if(d<e.r+6&&e.cd<=0){e.st='wind';e.t=.8;snd(260,.1,400)}}
 else{e.wt-=dt;if(e.wt<=0){e.wt=R(2,4);e.wx=e.hx+R(-30,30);e.wy=e.hy+R(-30,30)}
  const d=Math.hypot(e.wx-e.x,e.wy-e.y);if(d>3){const m=(far?30:11)*dt;moveEnt(e,(e.wx-e.x)/d*m,(e.wy-e.y)/d*m,e.boss?8:5,false);e.face=e.wx>e.x?1:-1}}
}
function updItem(it,dt){
 const n=it.on.length;if(!n)return;const s=str(it);let moving=false;
 if(s>=it.w){const f=it.on.every(b=>b.type===2)?fieldW:fieldL,tx=it.x>>4,ty=it.y>>4,d=f[ty*MW+tx];
  if(d>=0){let gx=HX,gy=HY+4;
   if(d>1){for(const [ax,ay] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=tx+ax,ny=ty+ay;if(nx>=0&&ny>=0&&nx<MW&&ny<MH&&f[ny*MW+nx]===d-1){gx=nx*16+8;gy=ny*16+8;break}}}
   const zf=it.on.filter(b=>b.type===3).length/n,dx=gx-it.x,dy=gy-it.y,dd=Math.hypot(dx,dy),sp=(22+18*Math.min(1,(s-it.w)/it.w))*(1+.7*zf)*(tod.fed?1.25:1);
   if(dd>.5){const m=Math.min(dd,sp*dt);it.x+=dx/dd*m;it.y+=dy/dd*m;moving=true}
   if(d<=1&&d2(it,HX,HY+4)<64){deliver(it);return}}
  else{let bx=-1,by=0,bd=1e9;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const nx=tx+i,ny=ty+j;if(nx<0||ny<0||nx>=MW||ny>=MH||f[ny*MW+nx]<0)continue;const q=i*i+j*j;if(q<bd){bd=q;bx=nx;by=ny}}
   if(bx>=0){const dx=bx*16+8-it.x,dy=by*16+8-it.y,dd=Math.hypot(dx,dy)||1,m=Math.min(dd,22*dt);it.x+=dx/dd*m;it.y+=dy/dd*m;moving=true}}}
 const strain=s<it.w;if(strain&&Math.random()<dt*4)parts.push({x:it.x+R(-7,7),y:it.y-9,vx:R(-10,10),vy:-R(12,22),life:.35,c:'#a8d8ff'});
 it.on.forEach((b,i)=>{const a=i/n*6.283+time*(moving?2:0);b.x=it.x+Math.cos(a)*(it.r+2);b.y=it.y+Math.sin(a)*(it.r+2)*.6+2;b.mv=moving;b.fx=Math.cos(a)>0?-1:1;b.z=strain?Math.abs(Math.sin(time*18+i*2))*1.5:0;});
}
function deliver(it){
 it.alive=false;const cnt=Array(NT).fill(0),lucky=it.on.some(b=>b.type===5);it.on.forEach(b=>cnt[b.type]++);const type=cnt.indexOf(Math.max(...cnt));
 const near=d2(P,HX,HY)<90*90;
 it.on.slice().forEach((b,i)=>{b.tgt=null;b.z=0;b.st=near?'follow':'idle';b.cheer=.8+i*.07;const a=i*1.3;b.x=HX+Math.cos(a)*16;b.y=HY+10+Math.sin(a)*6;});it.on.length=0;
 puff(HX,HY-22,'#f8e060',12,45);
 if(it.sub==='shard'){shards++;if(it.isle)run.isle=true;earn(10);snd(523,.12);later(()=>snd(659,.12),120);later(()=>snd(784,.12),240);later(()=>snd(1046,.3),360);
  sceneQ.push(shards>=4?['3:blaze',()=>{won=true;run.wonDay=day;toast('THE GREAT LANTERN IS WHOLE');persist(true)}]:[shards===1?'3:marks':'3:s'+shards,null]);checkAch();persist(true);return;}
 if(it.sub==='key'){run.key=1;run.meet=1;card={t:0,title:'FLOW PROS KEY',sub:"Stamped FLOW PROS. It fits the job site on the pond road, out west past the crystal.",art:()=>{g.save();g.translate(120,76);g.scale(3,3);keyArt(0,0);g.restore()}};state='card';earn(10);snd(784,.1);later(()=>snd(1175,.2),100);persist(true);return}
 if(it.sub==='lens'){run.lens=1;earn(60);meta.tix+=2;snd(523,.12);later(()=>snd(784,.12),120);later(()=>snd(1046,.3),240);if(dayT>DAYLEN*.78)relightGo();else sceneQ.push(['3:lens',()=>say('THE LENS IS HOME. TONIGHT THE LANTERN WILL WARM IT',8)]);persist(true);return}
 if(it.sub==='trs'){const i=it.tri|0;if(!meta.trs.includes(i))meta.trs.push(i);card={t:0,title:TRS[i][0],sub:TRL[i],art:()=>{g.save();g.translate(120,72);g.scale(4,4);trArt(i,0,0);g.restore()}};
  if(i===7)egg('button');state='card';earn(20);spSay('GOOD FIND!',3);snd(784,.1);later(()=>snd(1175,.12),100);later(()=>snd(1568,.25),200);checkAch();persist(true);return}
 if(it.sub!=='husk'){run.delivered++;meta.life.berries++;tod.berries++;bump('berry');earn(lucky?3:1);
  /* berries home in quick succession: the chime climbs, and five or ten in a row pay a little extra */
  rushN=time-rushT<8?rushN+1:1;rushT=time;if(rushN>1)later(()=>snd(700+Math.min(12,rushN)*70,.09,1000+Math.min(12,rushN)*80,'triangle',.06),200);if(rushN===5){earn(3);toast('BERRY RUSH!  5 IN A ROW  +3')}else if(rushN===10){earn(8);toast('BERRY FRENZY!  10 IN A ROW  +8')}}
 if(it.sub==='pear'){earn(10);toast('GOLDEN PEAR!  +10')}
 let made=0;for(let i=0;i<it.seeds+(lucky?1:0);i++){if(crewCount()>=capNow())break;const [x,y]=soilSpot();seeds.push({type,tx:x,ty:y,t:-made*.16});made++;}
 snd(700,.08,1000);later(()=>snd(900,.1,1300),90);
 if(made)floatAt(HX,HY-44,'+'+made+(made===1?' SEED':' SEEDS'),TYPES[type].l);
 if(!made)say('NO ROOM FOR MORE SPROUTS. SEND SOME HOME TO YOUR HOUSE',4);
}
function updGate(ga,dt){const n=ga.on.length;if(!n)return;ga.hp-=n*dt;if(sndT<=0){snd(ga.sub===3?300+Math.random()*120:ga.sub?1200:160,.03);sndT=.12}
 ga.on.forEach(b=>{b.fx=ga.x>b.x?1:-1});
 if(ga.hp<=0){openGate(ga,true);snd(300,.3,900,'triangle',.08);if(ga.id==='northPier')respawn();say(ga.id==='northPier'?'THE PIER IS BUILT! THE NORTH LIGHT IS IN REACH':ga.sub===3?'THE BRIDGE IS BUILT! WILLOW FALLS IS OPEN':ga.sub?'THE CRYSTAL SHATTERS!':'THE BRAMBLE BURNS AWAY!',4);persist(true);}}
function endDay(){raidSleep();foes.forEach(e=>{if(e.raid)e.alive=false});if(tod.raidN){if(tod.eaten)news('GRUBS GOT '+tod.eaten+(tod.eaten===1?' SEEDLING':' SEEDLINGS')+' IN THE NIGHT');else{earn(5);news('SOIL KEPT SAFE FROM THE GRUBS  +5')}}
 tod.strays=buds.filter(b=>!b.gard&&b.st!=='follow'&&b.st!=='park'&&d2(b,HX,HY)>150*150).length;if(tod.strays)louXP(Math.min(6,tod.strays));buds.forEach(b=>{if(!b.gard){b.tgt=null;b.z=0}});[...foes,...items,...gates,...bugs,DIG].forEach(o=>o.on.length=0);
 if(tod.berries>=6&&tod.berries>(meta.best||0)){meta.best=tod.berries;tod.best=1}
 const bonus=5+Math.min(15,tod.berries)+Math.min(15,tod.flowers*2)+(tod.best?5:0);tod.bonus=bonus;earn(bonus);{const N=[];if(tod.bask)N.push('GARDEN BASKETS  +'+tod.bask);if(tod.ord)N.push("ERIN'S ORDERS FILLED: "+tod.ord+'  +'+tod.ordp);if(tod.dq)N.push('DAILY ASKS DONE: '+tod.dq+'  +'+tod.dq*8);if(wxOf(day+1)==='rain')N.push('RANGER: RAIN TOMORROW. STAY ON THE DIRT');tod.news=N.concat(tod.news||[])}tod.pg=0;state='dayend';snd(330,.5,110,'triangle',.08);}
function newDay(){mornQ=[];try{newDay0()}finally{if(run.louNext){run.louNext=0;later(loumStart,50)}const q=mornQ;mornQ=null;tod.morn=q;say('DAY '+day+'. GOOD MORNING, WILL!'+(q.length?'   '+q.slice(0,4).join('   ·   ')+(q.length>4?'   ·   AND '+(q.length-4)+' MORE':''):''),q.length?9:4)}}
function newDay0(){if(run.fin&&!run.rest&&day>=(run.finDay||day)+3){run.rest=1;run.restDay=day;later(()=>toast('THE NORTH LIGHT HAS BANKED DOWN TO AN EMBER. IT RESTS'),600)}if(run.bet&&!run.bet.won)run.bet={d:day+1,b:0};
 mkWbuds();inHome=false;parked=[];day++;dayT=0;duskSaid=false;wr=0;tod={berries:0,flowers:0,bugs:0,spooked:0};P.x=HX;P.y=HY+22;P.dx=0;P.dy=1;P.stun=0;P.pluck=0;trail=[];parts=[];
 LO.x=LO.sx=P.x-22;LO.y=LO.sy=P.y+4;LO.st='follow';
 let k=0;buds.forEach(b=>{if(b.gard)return;b.st='follow';b.x=P.x+((k%7)-3)*6;b.y=P.y+8+((k/7)|0)*5;k++});
 for(const p of plots)if(p.st>=1&&p.st<=3&&!p.dry){p.st++;p.dry=p.st<4;p.t=0}
 if(day>=5)wakeGrubs();respawn();{const J=home.jobs;let made=0;const ty=TYPES.map((q,t)=>t).filter(t=>home.res[t]>0);for(let i=0;i<J[0];i++){if(crewCount()>=capNow())break;const [x,y]=soilSpot();mkSprout(ty[(Math.random()*ty.length)|0]||0,x,y,0);made++}
  {const rest=homeTotal()-J[0]-J[1]-J[2];let n=rest>>1,k2=0;for(const b of buds){if(k2>=n)break;if(!b.gard&&b.stage<2){b.stage=2;k2++}}if(k2)toast('HOME:  '+k2+' OF THE CREW WOKE BLOOMED')}
  if(J[2])louXP(J[2]*2);if(made||J[1]){toast('HOME:'+(made?'  +'+made+' SPROUTS':'')+(J[1]?'  +'+J[1]*2+' PETALS':''));if(J[1])earn(J[1]*2)}}
 if(!buds.length&&!sprouts.some(inSoil)&&!seeds.length){for(let i=0;i<3;i++){const [x,y]=soilSpot();mkSprout(0,x,y,8)}if(mornQ)mornQ.push('THE LANTERN GREW THREE EMBERS OVERNIGHT')} /* nobody left at all (every sprout sent to the house or a project): the Lantern starts Will off again. It used to count wild sprouts across the valley as 'some left', so it never fired */
 {const n=wildRegrow();const T=run.tips=run.tips||{};if(n&&!T.wr){T.wr=1;toast('WILD SPROUTS GROW BACK WHERE YOU FOUND THEM')}}
 newSpark();pjMorning();expBack();if(wxOf(day)==='rain'){tod.rain=1;toast('RAIN TODAY: THE GARDEN WATERS ITSELF');[[1,30,25],[1,24,21],[9,33,23]].forEach(([sp,x,y])=>mkBug(sp,x*16+8,y*16+8))}
 cam.x=P.x-VW/2;cam.y=P.y-VH/2;state='play';snd(440,.1,880);persist(true);}

/* ---------- menus, the Sproutwild way: slate background, a header band, tiles with icons ---------- */
const MSL={rewards:1,caps:1,style:1,bugs:1,pause:1,house:1,build:1,travel:1,settings:1,controls:1,credits:1,end:1,guide:1,wipe:1,hsel:1};
function mBack(){r('#101820',0,0,W,H);for(let i=0;i<34;i++)r('#16222c',(i*67)%W,(i*41)%H,2,2)}
function mHead(t,sc=3){r('#1d2b18',0,-4,W,22);r('#f8e060',0,18,W,1);r('#14101e',0,19,W,1);r('#2c6030',8,6,1,8);r('#58c048',5,4,3,3);r('#58c048',9,3,3,3);text(t,16,sc===3?1:3,sc,'#f8e060')}
function mFoot(y){r('#0c1218',0,y,W,H);r('#2a3846',0,y,W,1)}
function mTile(x,y,w,h,on){r(on?'#ffd23f':'#14101e',x,y,w,h);r(on?'#fff3b0':'#1f2a36',x+1,y+1,w-2,h-2);if(!on)r('#2a3846',x+1,y+1,w-2,1)}
function mIcon(k,x,y,on){const K='#14101e',a=on?'#a33b2e':'#ffd23f';
 if(k==='play'){r(K,x+2,y+1,3,10);r(K,x+5,y+2,2,8);r(K,x+7,y+3,2,6);r(K,x+9,y+4,1,4);r(a,x+3,y+2,2,8);r(a,x+5,y+3,2,6);r(a,x+7,y+4,2,4)}
 else if(k==='map'){r(K,x,y+1,12,10);r('#e8d8a8',x+1,y+2,10,8);r('#58b848',x+2,y+3,3,3);r('#7fd0e8',x+6,y+6,3,3);r('#a33b2e',x+7,y+3,2,2)}
 else if(k==='book'){r(K,x,y+1,12,10);r(a,x+1,y+2,5,8);r(a,x+6,y+2,5,8);r(K,x+6,y+2,1,8);r(K,x+2,y+4,3,1);r(K,x+8,y+4,2,1)}
 else if(k==='jar'){r(K,x+2,y,8,2);r(K,x+1,y+2,10,10);r('#7fd0e8',x+2,y+3,8,8);r('#ffd94d',x+4,y+6,2,2);r('#e04838',x+7,y+8,2,2)}
 else if(k==='gear'){r(K,x+2,y+2,8,8);r(K,x+5,y,2,12);r(K,x,y+5,12,2);r(a,x+3,y+3,6,6);r(K,x+5,y+5,2,2)}
 else{r(K,x+1,y,10,12);r('#8a6a48',x+2,y+1,8,11);r('#ffd94d',x+7,y+6,2,2)}}
const PMENU=[['RESUME','play'],['MAP','map'],['FIELD GUIDE','book'],['COLLECTION','jar'],['SETTINGS','gear'],['SAVE & QUIT','door']];
let colFrom='menu',gpage=0,gsel=0,csel=0;
const BUGL=["The valley's luck bug. Slow, kind, and easy to catch.",'Never in a hurry. Carries its house, like Marcus wishes he could.','Too quick for most sprouts. Send a Zip.','Hunts over the ponds. Only a Dew can reach one.','Comes out at dusk and drifts toward the lantern. Like everything does.','Gold shell, fast legs, far to the south. Worth the walk.','Works the orchard blossom. Erin wants a hive of them.','Sidesteps along Pebble Beach. It respects Marcus, he says.','A dusk flier. It circles any light and cannot say why.','Sits by the pond and judges your throwing.'];
function pauseSub(k){return k==='RESUME'?'keep playing':k==='MAP'?Object.keys(run.seen||{}).length+' / '+ZONES.length+' places':k==='FIELD GUIDE'?spGuideCount()+' entries':k==='COLLECTION'?(kinds()+meta.trs.length)+' of '+(BUGS.length+TRS.length)+' found':k==='SETTINGS'?'sound, music':'to the title'}
function spPauseUpdate(){const n=PMENU.length,was=pi;if(pressed('start')||pressed('b')){state='play';return}
 if(pressed('left')&&pi%2===1)pi--;else if(pressed('right')&&pi%2===0&&pi+1<n)pi++;else if(pressed('up')&&pi>=2)pi-=2;else if(pressed('down')&&pi+2<n)pi+=2;if(pi!==was)snd(520,.04);
 if(pressed('a')){const k=PMENU[pi][0];snd(660,.06,880);if(k==='RESUME')state='play';else if(k==='MAP')state='map';else if(k==='FIELD GUIDE'){state='guide';gpage=0;gsel=0}else if(k==='COLLECTION'){state='bugs';cpage=0;csel=0;colFrom='pause'}
  else if(k==='SETTINGS'){state='settings';setFrom='pause';seti=0}else{persist(true);state='menu';mi=0}}}
function drawPauseMenu(){mHead(zName(zone)||'THE VALLEY',2);const ds='DAY '+day;rtext(ds,W-44,3,2,'#c8c0d8');for(let i=0;i<4;i++){const x=W-38+i*9;r('#14101e',x,3,7,11);r(i<shards?'#f8d030':'#2a3340',x+1,4,5,9);if(i<shards)r('#fff8a0',x+1,5,1,4)}
 PMENU.forEach(([k,ic],i)=>{const x=4+(i%2)*118,y=23+((i/2)|0)*28,on=i===pi;mTile(x,y,114,26,on);r(on?'#f8e060':'#16202a',x+4,y+4,18,18);mIcon(ic,x+7,y+7,on);text(k,x+26,y+2,2,on?'#281c30':'#ffffff',null);text(pauseSub(k),x+26,y+14,1,on?'#5a4a28':'#8fa0b0',null)});
 mFoot(108);text('MISSIONS',6,110,1,'#f8a060',null);rtext('GLIMMERS '+glimHave()+' / '+GLIM.length,235,110,1,'#fff8a0',null);let y=121,any=false;{const c=coastObj();if(c){any=true;r(c.col,6,y+2,3,8);text(c.text,12,y,2,'#ffffff',null);y+=12}}
 for(const n of npcs)if(n.st==='active'){any=true;const m=n.ms[n.mi],v=Math.min(m.get(),m.goal),dn=v>=m.goal;r(n.col,6,y+2,3,8);if(tracked()===n){r('#f8e060',2,y+4,3,1);r('#f8e060',3,y+3,1,3)}text(n.name+': '+m.t,12,y,2,dn?'#a8f080':'#ffffff',null);rtext(v+' / '+m.goal,235,y,2,dn?'#a8f080':'#c8c0d8',null);y+=12}
 if(!any)text(npcs.every(n=>n.st==='done')?'ALL MISSIONS DONE!':'TALK TO ERIN BY THE LANTERN',12,y,2,'#c8c0d8',null)}
/* ---------- the field guide: sprouts, buddies, people and places, filled in as you meet them ---------- */
const GPAGES=['SPROUTS','BUDDIES','PEOPLE','PLACES'];
const GSPR=['Embers fight hardest and burn through bramble. Warm to hold.','Pebs carry double and smash crystal. Nothing spooks a Peb.','Dews swim, and water flowers fastest. The only sprouts that go in the pond.','Zips are the fastest runners and haulers. Never still.','Leafs are the best gardeners. Beds they tend grow quicker.','Luckies bring home bonus seeds and petals. Nobody knows how.'];
const GBUD={LANTERNWISP:'A pale light that walks the old arch at night. Some say she is waiting for someone.',BESSLING:'A lake serpent pup that keeps to the tide pool on the North Coast. Its mother is never far.'};
const GPPL=[['WILL','The new keeper of the Great Lantern. Throws sprouts first, asks questions later.'],['ERIN','Keeper of the garden. Warm, direct, and the only one who knows where everything is.'],['MARCUS','Plumbing boss. All gas, bro. Has a guy for everything. The guy is usually him.'],['RANGER','Watches the paths. Says little. Keeps the old trail posts standing for keepers who never came.'],['SCOUT','Writes everything down, because nobody here ever did. Still trying to draw the Lanternwisp.'],['LOUIE','Evolved shiba, est. 2018. Looks after snacks. Sniffs out berries, strays and buried things.'],['THORNBACK','The guardian of the light, older than the paths. He has forgotten who asked him to guard it.'],['DEREK',"Marcus's partner at Flow Pros. Drives the van. On time, every time. Still owed for gas."],['BESSIE','Lives in the Wending Lake. Very old, very slow, and fond of a light. Marcus named her, bro.']];
const GPLC=['Home. The Great Lantern has stood here longer than anyone can remember.','The best berries in the valley. Zips grow wild in the far corner.','Tall grass and wildflowers. Pebs nap up here, and so does something shyer.',"Erin's pride and joy. Flowers for petals, and orders to fill.",'Deep and cold. Only Dews swim it. Marcus has plans for it.','Dark moss and glowing mushrooms. Something very old sleeps in here.','Fruit trees, bees and Luckies. The Crooked River runs along its north edge.','Sand, shells and crabs. The water goes on further than anyone has swum.','The falls feed the Crooked River. An arch of old stone stands behind the willows.','Sand, wind and the Wending Lake, which has no far side. The North Light stands on its rock.'];
function spGuideList(p){const S=run.wbSeen||{};
 if(p===0)return TYPES.map((T,t)=>({n:T.n,known:found[t],d:GSPR[t],art:(x,y)=>{g.save();g.translate(x,y+14);g.scale(4,4);const sx=ox,sy=oy;ox=oy=0;drawBud({x:0,y:0,type:t,stage:2,z:Math.abs(Math.sin(time*4))*1.5,mv:false,fx:1,st:'follow',a:1});ox=sx;oy=sy;g.restore()}}));
 if(p===1)return WBDEF.map(([id,tx,ty])=>({n:id,known:!!S[id],d:GBUD[id]||(()=>{try{return wSp(id).d}catch(e){return''}})(),sub:'SEEN IN '+zName(ZONES[zoneAt(tx,ty)][0]),art:(x,y)=>{const c=wbSprite({id});if(c){g.imageSmoothingEnabled=true;g.drawImage(c,x-26,y-26,52,52);g.imageSmoothingEnabled=false}}}));
 if(p===2)return GPPL.map(([n,d])=>({n,known:n==='BESSIE'?!!run.lit:n==='DEREK'?npcBy('MARCUS').st!=='new':n!=='THORNBACK'||!!run.boss,d,art:(x,y)=>{if(n==='BESSIE'){r('#101c40',x-60,y-38,120,48);r('#2c5cb0',x-60,y+10,120,26);r('#78a8f0',x-60,y+10,120,1);g.save();g.translate(x-8,y+10);g.scale(2,2);bessieArt(0,0,1);g.restore()}else if(n==='LOUIE'){g.save();g.translate(x,y+10);g.scale(2,2);const sx=ox,sy=oy;ox=oy=0;drawDog({x:0,y:0,fx:-1,mv:false,st:((time/2)|0)%2?'sit':'follow',alert:0,say:null});ox=sx;oy=sy;g.restore()}else if(n==='THORNBACK')g.drawImage(BO.l,x-32,y-20,64,44);else g.drawImage(n==='WILL'?SP.pd:CH[n],x-18,y-22,36,42)}}));
 return ZONES.map((z,i)=>({n:zName(z[0]),sub:'GLIMMERS '+glimIn(i)+' / 3',known:!!(run.seen&&run.seen[z[0]])||i===0,d:i===0&&run.keep?'Home. The old stones call it Sun Keep. Somebody kept this light before us.':i===5&&run.boss?'Dark moss and glowing mushrooms. Old Thornback slept here, guarding a light.':i===9&&run.lit?'The Wending Lake has no far side. The North Light burns again, and something in the water watches it.':GPLC[i],art:(x,y)=>{if(!BG)return;const k=Math.min(118/(z[3]*16),56/(z[4]*16)),w=z[3]*16*k,h=z[4]*16*k;g.imageSmoothingEnabled=true;g.drawImage(BG[((time*2)|0)%2],z[1]*16,z[2]*16,z[3]*16,z[4]*16,Math.round(x-w/2),Math.round(y-h/2),Math.round(w),Math.round(h));g.imageSmoothingEnabled=false}}))}
const spGuideCount=()=>[0,1,2,3].reduce((a,p)=>a+spGuideList(p).filter(e=>e.known).length,0);
function spGuideUpdate(){const L=spGuideList(gpage);if(pressed('right')){gpage=(gpage+1)%4;gsel=0;snd(520,.04)}if(pressed('left')){gpage=(gpage+3)%4;gsel=0;snd(520,.04)}gsel=nav(gsel,L.length);if(pressed('b')||pressed('start'))state='pause'}
function spDrawGuide(){mHead('FIELD GUIDE');const L=spGuideList(gpage),e=L[Math.min(gsel,L.length-1)],hd='<  '+GPAGES[gpage]+' '+L.filter(q=>q.known).length+' / '+L.length+'  >';rtext(hd,236,5,1,'#a8f080',null);
 const rh=L.length>9?9:10;L.forEach((q,i)=>{const y=22+i*rh,on=i===gsel;if(on){r('#ffd23f',3,y,102,rh+1);r('#fff3b0',4,y+1,100,rh-1)}text(q.known?q.n.replace("THORNBACK'S ",''):'? ? ?',7,y,1,on?'#281c30':q.known?'#ffffff':'#607080',null)});
 r('#14101e',108,22,128,88);r(gpage===3?'#0c1218':'#1f2a36',109,23,126,86);
 if(e.known)e.art(172,64);else text('?',164,50,5,'#3a4656',null);
 mFoot(114);text(e.known?e.n:'NOT '+(gpage===0||gpage===3?'FOUND':'MET')+' YET',6,116,2,'#f8e060',null);if(e.known&&e.sub)rtext(e.sub,235,117,1,'#8fa0b0',null);
 wrapPx(e.known?e.d:(gpage===1?'Some creatures keep their distance. Walk softly.':gpage===3?'Walk there once and it goes in the guide.':'Keep exploring the valley.'),228,2).slice(0,3).forEach((l,i)=>text(l,6,129+i*12,2,'#e8e4f5',null))}
/* ---------- small talk: the people say a line as you walk past, one voice at a time ---------- */
const BARKS={ERIN:['THE SOIL IS WARM TODAY.','LOUIE ATE A DAISY AGAIN.','BLOOMED ONES WORK HARD.','LEAVE A FEW IN THE SOIL.'],MARCUS:['BRO.','FLOW PROS, BABY.','I HAVE GOT A GUY.','SEE ONE, SEND ONE.','NEW SHOES. NO SWIMMING.'],RANGER:['PATHS ARE QUIET.','FRESH BUDDY TRACKS.','OLD STONES HUM AT NIGHT','MIND THE GRUBS.'],SCOUT:['SHH. SOMETHING WATCHES.','I AM WRITING THIS DOWN.','BUGS LOVE THE DUSK.','EVER SEEN THE WISP?']};
let barkCD=6,floats=[];
function barkTick(){barkCD-=.3;if(barkCD>0||state!=='play'||inHome||msgT>0||toasts.length||(LO.say&&LO.say.t>0)||npcs.some(n=>n.say&&n.say.t>0))return;
 for(const n of npcs){if(d2(P,n.x,n.y)>46*46||(n.bt||0)>time||npcMark(n))continue;const f=dayT/DAYLEN,L=BARKS[n.name];if(!L)continue;
  n.say={s:n.name==='ERIN'&&f<.12?'MORNING, WILL!':n.name==='ERIN'&&f>.78?'THEY WATCH THE LIGHT.':n.name==='MARCUS'&&f>.8?'LONG DAY, BRO.':n.name==='SCOUT'&&run.eaten&&!n.fedSaid?(n.fedSaid=1,'THE BUDDIES LOOK WELL FED'):L[((n.bk=(n.bk||0)+1)+day)%L.length],t:2.8};n.bt=time+26;barkCD=9;snd(n.name==='MARCUS'?330:520,.04,0,'triangle',.03);return}}
function drawFloats(){if(state!=='play')return;for(const q of floats){const s=q.s,w=tw(s,1),x=Math.max(2,Math.min(TVW-w-2,Math.round((q.x-ox)*Z-w/2))),y=Math.round((q.y-oy)*Z);g.globalAlpha=Math.min(1,q.t*2.5);text(s,x,y,1,q.c);g.globalAlpha=1}}
function floatAt(x,y,s,c){floats.push({x,y,s,c:c||'#fff8c0',t:1.3})}

/* ---------- the prequel pass: this valley before it was called Sunkeep ----------
   Wild buddies live here but keep to themselves (they are not a system: nothing targets them). At night they come and
   sit at the edge of the lantern light. Sprite art is Sproutwild's (same scope), scaled down. */
/*@include buddies.js*/
const WBDEF=[['CINDERCAP',22,16],['PEBBLIT',32,6],['DRIZZLET',16,13],['ZIPWIG',50,22],['FERNFANG',22,33],['CLOVERIMP',65,24],['LANTERNWISP',65,8],['BESSLING',76,12]];
let wbuds=[],flickT=0,gdT=0;
function mkWbuds(){wbuds=WBDEF.map(([id,tx,ty],i)=>({id,hx:tx*16+8,hy:ty*16+8,x:tx*16+8,y:ty*16+8,wx:tx*16+8,wy:ty*16+8,t:R(0,3),fx:1,mv:false,a:i*1.7,path:null,night:false}))}
function wbSprite(q){if(q.spr===undefined){q.spr=null;try{const s=wSp(q.id),c=s&&s._spr&&(s._spr.ol||s._spr.img);if(c&&c.width){q.spr=c;q.sprF=flip(c)}}catch(e){}}return q.spr}
function updWbuds(dt){const f=dayT/DAYLEN;
 for(const q of wbuds){q.mv=false;const wisp=q.id==='LANTERNWISP'||q.id==='BESSLING';if(q.id==='BESSLING'){if(!run.call){q.hid=true;continue}q.hid=false}else if(q.id==='LANTERNWISP'){if(f<.6||(run.lit&&run.wbSeen&&run.wbSeen.LANTERNWISP)){q.hid=true;continue}q.hid=false}
  if(f>.74&&!q.night){q.night=true;const a=q.a*2.3,tx=HX+Math.cos(a)*50,ty=HY+8+Math.abs(Math.sin(a))*34;q.path=free(tx,ty,false)&&!wisp?pathTo(q.x,q.y,tx,ty,false):null}
  if(q.path&&q.path.length){const p=q.path[0],dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy),m=46*dt;if(d<=m+1){q.x=p.x;q.y=p.y;q.path.shift()}else{q.x+=dx/d*m;q.y+=dy/d*m}q.mv=true;if(Math.abs(dx)>1)q.fx=dx>0?1:-1;continue}
  if(q.night&&q.path){q.fx=HX>q.x?1:-1;continue} /* sitting at the light */
  if(q.fed>0)q.fed-=dt;
  if(q.hunt){const b=q.hunt.b;q.mv=false;
   if(b.dead||b.st!=='idle'||d2(P,b.x,b.y)<110*110||d2(P,q.x,q.y)<64*64){q.hunt=null;q.hp=null;q.fedT=time+10} /* Will is back: it thinks better of it */
   else if(d2(q,b.x,b.y)>11*11){const w=q.hp&&q.hp[0];if(!w){q.hp=pathTo(q.x,q.y,b.x,b.y,false);if(!q.hp){q.hunt=null;q.fedT=time+20}}else{const dx=w.x-q.x,dy=w.y-q.y,d=Math.hypot(dx,dy),m=24*dt;if(d<=m+1){q.x=w.x;q.y=w.y;q.hp.shift();if(!q.hp.length&&d2(q,b.x,b.y)>11*11)q.hp=[{x:b.x,y:b.y}]}else{q.x+=dx/d*m;q.y+=dy/d*m}q.mv=true;if(Math.abs(dx)>1)q.fx=dx>0?1:-1}}
   else{q.hunt.t+=dt;q.fx=b.x>q.x?1:-1;b.z=Math.abs(Math.sin(time*20))*1.5;if(Math.random()<dt*7)parts.push({x:b.x+R(-3,3),y:b.y-6,vx:R(-14,14),vy:-R(8,20),life:.4,c:TYPES[b.type].l});
    if(q.hunt.t>1.7){b.dead=true;release(b);puff(b.x,b.y-4,TYPES[b.type].l,7,30);snd(520,.08,780,'sine',.03);q.hunt=null;q.hp=null;q.fedT=time+90;q.fed=4;q.ate=(q.ate||0)+1;run.eaten=(run.eaten||0)+1}}
   if(q.hunt)continue}
  else if(!q.night&&(q.fedT||0)<time&&(q.ate||0)<2&&buds.length>=12){q.fedT=time+2;for(const b of buds)if(b.st==='idle'&&!b.gard&&!b.star&&(b.it||0)>30&&LO.tg!==b&&tileAt(b.x,b.y)!==WA&&d2(b,P.x,P.y)>150*150&&d2(b,q.x,q.y)<160*160&&!wbuds.some(o=>o.hunt&&o.hunt.b===b)){const hp=pathTo(q.x,q.y,b.x,b.y,false);if(hp){q.hunt={b,t:0};q.hp=hp}break}}
  let ax=0,ay=0;const near=o=>{const d=d2(o,q.x,q.y);if(d<36*36&&d>0){const k=Math.sqrt(d);ax+=(q.x-o.x)/k;ay+=(q.y-o.y)/k}};near(P);for(const b of buds)if(b.st!=='ride'&&b.st!=='park')near(b);
  if(ax||ay){const k=Math.hypot(ax,ay)||1;moveEnt(q,ax/k*58*dt,ay/k*58*dt,4,false);q.mv=true;q.fx=ax>0?1:-1;q.t=1.5;q.wx=q.x;q.wy=q.y;continue}
  q.t-=dt;if(q.t<=0){q.t=R(2,5);q.wx=q.hx+R(-26,26);q.wy=q.hy+R(-20,20)}
  const dx=q.wx-q.x,dy=q.wy-q.y,d=Math.hypot(dx,dy);if(d>3){moveEnt(q,dx/d*14*dt,dy/d*14*dt,4,false);q.mv=true;q.fx=dx>0?1:-1}}}
function drawWbud(q){const c=wbSprite(q),x=Math.round(q.x-ox),y=Math.round(q.y-oy),hop=q.mv?((time*8+q.a)|0)%2:0;r('rgba(0,0,0,.26)',x-6,y+1,12,3);
 if(c){g.imageSmoothingEnabled=true;g.drawImage(q.fx>0?q.sprF:c,x-10,y-17-hop,20,20);g.imageSmoothingEnabled=false}else{r('#383048',x-5,y-9-hop,10,10);r('#98a0b0',x-4,y-8-hop,8,8)}
 if(q.fed>0&&((time*4)|0)%2){r('#fff8a0',x+6,y-20,1,3);r('#fff8a0',x+5,y-19,3,1)}
 if(q.id==='LANTERNWISP'&&!q.hid){g.fillStyle='rgba(248,232,150,'+(.16+.08*Math.sin(time*4)).toFixed(2)+')';g.beginPath();g.arc(x,y-8,12,0,7);g.fill()}}
/* the old stone arch behind the willows */
const KEEP={x:66*16+8,y:2*16+12};
function drawKeep(){const x=Math.round(KEEP.x-ox),y=Math.round(KEEP.y-oy),k='#383048';r('rgba(0,0,0,.25)',x-13,y+1,26,3);
 r(k,x-13,y-22,26,24);r('#8088a0',x-12,y-21,24,22);r('#a0a8bc',x-12,y-21,24,2);r(k,x-7,y-14,14,16);r('#2c2840',x-6,y-13,12,15);
 [[-12,-12],[6,-9],[-11,-3],[8,-17]].forEach(([a,b])=>r('#6c7488',x+a,y+b,5,1));r('#48a850',x-12,y-21,7,2);r('#48a850',x+7,y-6,5,2);r('#58c048',x-10,y-19,3,1);
 r('#f8d040',x-1,y-20,3,3);r('#f8d040',x-3,y-19,7,1);r('#f8d040',x,y-22,1,7);r(run.keep?'#f8e060':'#585070',x-1,y-9,3,5);r(run.keep?'#fff8a0':'#6c6488',x,y-8,1,2);
 if(!run.keep&&state==='play'&&((time*3)|0)%3)text('!',x-2,y-38,3,'#f8e060')}
const zName=z=>z==='LANTERN FIELD'&&run&&run.keep?'SUNKEEP':z;
/* each treasure is a small memory of the valley from before anyone can remember */
const TRL=['Far too big for any oak here. What tree dropped this?','No bird in the valley is this blue. Not any more.','Stamped with a little sun. It fits no door we have.','Hold it close: it hums like a lake too wide to see across.',
 'Look close. A tiny valley inside, with a tiny light.','A crowned face, worn smooth. Nobody here knows any king.','A paw print pressed in stone. Older than the lantern?','Big and red. It says DO NOT PRESS. Louie pressed it. Nothing. Yet.',
 'Ring it, and every sprout turns to face the lantern.','Cold at noon, warm at night. It glows when the lantern dims.',"Marcus says it's his. It is far too small. He insists, bro.",'Flat and shiny, with gold lines. It fell out of the sky.'];
function loreTick(){if(state!=='play'||inHome)return;const T=run.tips=run.tips||{};
 if(!run.gdone&&(gdT=(gdT+1)%8)===0&&spGuideCount()>=TYPES.length+WBDEF.length+GPPL.length+ZONES.length){run.gdone=1;meta.tix+=2;toast('FIELD GUIDE COMPLETE!  +2 TICKETS');earn(30);snd(784,.1);later(()=>snd(1175,.25),110);save()}
 if(!T.gd&&gard.open&&inGarden(P.x,P.y)&&gardeners()>=3&&!buds.some(b=>b.st==='follow')){T.gd=1;say('GARDENERS STAY AND WORK. HOLD B NEAR THEM TO CALL THEM BACK',7)}
 {const S=run.wbSeen=run.wbSeen||{};for(const q of wbuds)if(!q.hid&&!S[q.id]&&d2(P,q.x,q.y)<70*70){S[q.id]=1;floatAt(q.x,q.y-22,'IN THE GUIDE: '+q.id,'#a8f080')}}
 if(!T.sd&&(found[1]||found[4])&&msgT<=0&&!toasts.length){T.sd=1;say('NEW SEEDS TAKE AFTER WHOEVER CARRIES THE BERRY HOME. SEND PEBS FOR PEBS, LEAFS FOR LEAFS',9)}
 else if(!T.wb&&wbuds.some(q=>!q.hid&&d2(P,q.x,q.y)<64*64)){T.wb=1;say('A WILD BUDDY. THEY KEEP TO THEMSELVES OUT HERE',6)}
 else if(!T.wn&&dayT/DAYLEN>.8&&d2(P,HX,HY)<90*90&&wbuds.some(q=>q.night&&q.path&&!q.path.length)){T.wn=1;say('THE BUDDIES COME AND SIT BY THE LIGHT AT NIGHT. NOBODY KNOWS WHY',7)}
 if(!tod.flick&&!run.lit&&dayT>DAYLEN*.88&&day>=2&&d2(P,HX,HY)<140*140){tod.flick=1;flickT=.45;snd(90,.3,60,'sawtooth',.05);spSay('GRR?',2);if(!T.fl){T.fl=1;say('THE LANTERN SKIPPED, LIKE A PICTURE JUMPING. THEN IT WAS FINE',7)}}}

/* ---------- the North Coast: what the Lantern was calling ----------
   After the fourth shard the Lantern, one night, throws a beam east (a 3D scene, src/sprouts3d.js). It opens the old
   sun door past the orchard. Beyond is a lake with no far side and a second lantern, the North Light, standing dark
   on a rock. Sprouts rebuild the pier, carry its lens the whole way home, and the Lantern relights it. */
const NLIGHT={x:86*16,y:5*16+6},BESS={x:0,y:0};
function coastCarve(){carve(68,11,2,2,WA);carve(70,2,20,8,WA);carve(70,10,20,15);carve(83,4,6,4);carve(78,12,3,2,WA);
 carve(76,14,2,2,TR);carve(81,22,3,2,TR);carve(88,15,2,3,TR);carve(72,23,2,2,TR);
 for(let x=70;x<=86;x++)map[20*MW+x]=D;for(let y=10;y<=19;y++){map[y*MW+85]=D;map[y*MW+86]=D}}
function coastGates(){mkGate(4,[[68,20],[69,20]],'sunDoor');const T=[[85,8],[86,8],[85,9],[86,9]];T.forEach(([x,y])=>BR.add(y*MW+x));mkGate(3,T,'northPier');const q=gates[gates.length-1];q.hp=q.max=120}
function coastSpawns(){[[72,12],[75,17],[79,23],[82,16],[88,12],[74,21]].forEach(([x,y])=>spawns.push({k:'berry',x,y}));[[77,18],[84,23],[89,21],[84,6]].forEach(([x,y])=>spawns.push({k:'big',x,y}));
 spawns.push({k:'nectar',x:80,y:17});spawns.push({k:'grub',x:87,y:22});[[7,73,11],[7,81,11],[7,87,11],[3,79,12],[9,77,11],[2,83,18]].forEach(([sp,x,y])=>spawns.push({k:'bug',sp,x,y}));spawns.push({k:'grub',x:80,y:19})}
const coastGate=id=>gates.find(q=>q.id===id),coastLive=s=>!!run.call&&!(s.y<10&&s.x>=83&&coastGate('northPier').alive);
function coastOpen(){run.call=1;const dr=coastGate('sunDoor');if(dr&&dr.alive)openGate(dr,false);
 if(!run.coastSp){run.coastSp=1;[[2,71,10],[2,73,10],[2,75,10],[2,82,10],[1,74,13],[1,75,13],[1,82,14],[5,84,18],[5,86,22],[5,79,21]].forEach(([t,x,y])=>mkSprout(t,x*16+8,y*16+8,0))}
 respawn();say('THE DOOR EAST OF THE ORCHARD IS OPEN',7);persist(true)}
/* THE SECOND ACT, in order: follow the beam, the coast, build the pier, fetch the plumbers (the lamp room leaks; it was the
   job Flow Pros were rung about), ten sprouts to the North Light, carry the lens home, and that night the relight and the ending. */
/* THE FINALE: the night after the North Light rests, the hum is loudest in the North Meadow; a door opens there; Will brings
   twelve sprouts down to the data center; lil Bottie nukes it; credits; THE END. */
const MTN={x:28*16+16,y:2*16+10};
function finObj(){if(!run||!run.rest||run.end)return null;if(!run.hum)return day>(run.restDay||0)?{text:'SOMETHING HUMS IN THE NORTH MEADOW',x:MTN.x,y:MTN.y+44,done:false,col:'#60c8ff'}:null;
 return{text:'THE DOOR IN THE ROCK: 12 SPROUTS  '+Math.min(12,squad.length)+' / 12',x:MTN.x,y:MTN.y,done:false,col:'#60c8ff'}}
function finEnd(){run.end=1;run.endDay=day;earn(100);persist(true);creditsOpen('end')}
function coastObj(){if(!run||!run.call||run.lit)return null;if(run.lens)return dayT<DAYLEN*.6?null:{text:'TONIGHT THE LANTERN WARMS THE LENS',x:HX,y:HY,done:false,col:'#a8c8ff'};const pr=coastGate('northPier'),c='#f8e060';
 if(!(run.seen&&run.seen['NORTH COAST']))return{text:'FOLLOW THE BEAM EAST',x:69*16,y:20*16+8,done:false,col:c};
 if(pr&&pr.alive)return{text:'BUILD THE OLD PIER',x:pr.x,y:pr.y,done:false,col:c};
 if(!run.leak){const m=npcBy('MARCUS');if(!run.leakAsk)return{text:run.tips&&run.tips.lk?'THE LAMP ROOM LEAKS. TELL MARCUS':'LOOK INSIDE THE NORTH LIGHT',x:run.tips&&run.tips.lk?m.x:NLIGHT.x,y:run.tips&&run.tips.lk?m.y:NLIGHT.y+22,done:false,col:run.tips&&run.tips.lk?'#78c8f8':c};
  return{text:'FLOW PROS JOB: 10 SPROUTS TO THE LIGHT:  '+Math.min(10,squad.length)+' / 10',x:NLIGHT.x,y:NLIGHT.y+22,done:false,col:'#78c8f8'}}
 const it=items.find(i=>i.alive&&i.sub==='lens');return it?{text:'CARRY THE LENS TO THE LANTERN',x:it.x,y:it.y,done:false,col:'#a8c8ff'}:null}
function leakDone(){run.leak=1;if(!run.lens&&!items.some(i=>i.alive&&i.sub==='lens'))mkItem('lens',88*16+2,6*16+8);earn(30);say('THE LAMP ROOM IS DRY. THE LENS CAN GO HOME NOW',8);persist(true)}
/* the pond road: Marcus shut it for a "job" and lost the key in Erin's garden. The gardeners dig it up (a 3D scene),
   the crew carries it home, and the gate opens when Will walks up with it. */
function keySpawn(){if(!run.key&&!items.some(i=>i.alive&&i.sub==='key'))mkItem('key',40*16+8,9*16+2)}
function keyArt(X,Y){const a='#a87818',b='#f8d858';r('#3a2c10',X-4,Y-6,7,7);r(b,X-3,Y-5,5,5);r('#3a2c10',X-2,Y-4,3,3);r('#3a2c10',X-2,Y,3,8);r(b,X-1,Y+1,1,6);r('#3a2c10',X,Y+4,4,2);r(b,X,Y+5,3,1);r('#3a2c10',X,Y+1,3,2);r(b,X,Y+2,2,1);r(a,X-3,Y-1,5,1)}
function keyObj(){if(!run||!run.key)return null;const j=coastGate('jobsite');return j&&j.alive&&!gates[1].alive?{text:'UNLOCK THE POND ROAD',x:j.x,y:j.y,done:false,col:'#78c8f8'}:null}
function keyTick(){if(state!=='play'||inHome)return;const j=coastGate('jobsite');if(!j||!j.alive)return;const T=run.tips=run.tips||{};
 if(d2(P,j.x,j.y)<46*46&&!gates[1].alive){if(run.key){openGate(j,true);for(let k=0;k<8;k++)puff(VAN.x-14+k*4,VAN.y,'#c8b898',2,26);marcusAt();noise(.8,.2,300,'lowpass');say('THE KEY FITS. FLOW PROS ROLL THROUGH TO THE POND',7);sceneQ.push(['3:road',null]);snd(300,.08,200);later(()=>snd(660,.1,990),140);later(()=>snd(990,.25),260);persist(true)}else if(!T.js){T.js=1;say('A FLOW PROS JOB SITE, PADLOCKED. SOMEBODY HAS LOST THE KEY',7)}}}
function drawJobsite(ga){const X=ga.tiles[0][0]*16-ox,Y=ga.tiles[0][1]*16-oy,cx=X+8,k='#281c30';if(X<-40||X>VW+24)return;r('rgba(0,0,0,.25)',cx-7,Y+47,14,2);
 for(const py of[-2,42]){r('#3c2414',cx-8,Y+py,16,3);r('#a87040',cx-7,Y+py,14,1);r('#3c2414',cx-7,Y+py+3,2,4);r('#3c2414',cx+5,Y+py+3,2,4)}
 r(k,cx-5,Y+1,10,42);for(let i=0;i<7;i++)r(i%2?'#f4f6fa':'#f08030',cx-4,Y+2+i*6,8,i<6?6:4);
 r(k,cx-15,Y+11,30,23);r('#2a6ad0',cx-14,Y+12,28,21);r('#5a9af0',cx-14,Y+12,28,1);text('FLOW',cx-12,Y+11,1,'#ffffff',null);text('PROS',cx-12,Y+20,1,'#ffffff',null);
 r('#3a2c10',cx-4,Y+35,8,7);r('#f8d858',cx-3,Y+36,6,5);r('#3a2c10',cx-1,Y+37,2,3);r('#686078',cx-2,Y+33,4,2);
 if(run.key&&((time*3)|0)%3)text('!',cx-2,Y-16,3,'#78c8f8')}
/* EASTER EGGS. The Flow Pros van is parked by the pond once Marcus has been met. A at it by day: they tear off to a
   job (and the van is gone until morning). A at it from dusk: see one, send one. Scenes play the first time; after
   that it is a line. Louie has three more: five scratches, ten scratches, and the red button coming home. */
/* FLOW PROS ARE LOCKED OUT OF THEIR OWN JOB. Until the pond road is opened the van is parked on the near side of the
   crystal, by the west path, with Marcus beside it: he can be met on the first day. Once the key opens the road they
   roll through to the Dew Pond, where they always were on the handheld. */
const VAN={x:13*16+8,y:25*16+12},VANSPOTS=[[13*16+8,25*16+12,17*16+8,23*16+8],[22*16+8,23*16+14,22*16+8,21*16+8]],vanHere=()=>!(tod&&tod.vanGone);
function marcusAt(){const j=(gates||[]).find(q=>q.id==='jobsite'),S=VANSPOTS[j&&j.alive?1:0],m=(npcs||[]).find(q=>q.name==='MARCUS');VAN.x=S[0];VAN.y=S[1];if(m){m.x=S[2];m.y=S[3]}}
function egg(k){const E=run.egg=run.egg||{};if(E[k])return false;E[k]=1;sceneQ.push(['3:'+k,null]);return true}
function vanUse(){const m=npcBy('MARCUS');if(m.st==='new'){talk(m);return}if(tod.rain&&egg('fog'))return;if(dayT/DAYLEN>.6){if(egg('sesh')){run.seshDay=day;return}if(tod.berries>=10&&egg('munch'))return;if(day>(run.seshDay||0)&&egg('knock'))return;say(['MARCUS: SEE ONE, SEND ONE, BRO.','DEREK: ...BRO.','THE VAN IS FOGGED UP FROM THE INSIDE. AGAIN.','DEREK: MARCUS OWES ME FOR GAS.','DEREK: A LAZY RIVER. HIS IDEA.','DEREK: THAT IS NOT UP TO CODE. NONE OF THIS IS.'][(day+run.pets)%6],5);snd(330,.06,220,'triangle',.05)}
 else{tod.vanGone=1;if(!(dayT/DAYLEN<.4&&egg('job')))say('FLOW PROS, BABY! THE VAN TEARS OFF TO A JOB. BACK BY MORNING',6);noise(.8,.2,300,'lowpass');snd(150,.4,110,'sawtooth',.06);for(let k=0;k<6;k++)puff(VAN.x-10+k*5,VAN.y,'#c8b898',2,26)}}
function drawVan2D(){const x=Math.round(VAN.x-ox),y=Math.round(VAN.y-oy),k='#282038';if(x<-40||x>VW+40||y<-20||y>VH+40)return;r('rgba(0,0,0,.28)',x-17,y+1,34,3);
 r(k,x-18,y-17,30,17);r('#e8ecf4',x-17,y-16,28,15);r('#c8ccd8',x-17,y-4,28,3);r(k,x+12,y-11,7,11);r('#e8ecf4',x+12,y-10,6,9);r('#78b0e0',x+13,y-9,4,4);r('#2a6ad0',x-17,y-9,35,2);
 r(k,x-9,y-15,11,12);r('#241c30',x-8,y-14,9,10);r('#f8e060',x+17,y-4,1,2);for(const wx of[-12,9]){r(k,x+wx-3,y-3,7,6);r('#686078',x+wx-1,y-1,3,2)}r('#c89050',x-15,y-19,24,2);
 if(dayT/DAYLEN>.6){for(let i=0;i<3;i++){const q=(time*.5+i*.33)%1;r('rgba(240,240,248,'+(.6*(1-q)).toFixed(2)+')',x-5+Math.round(Math.sin(time*2+i)*2),y-18-Math.round(q*12),3+i,3)}}
 if(state==='play'&&facing(VAN,26)&&((time*3)|0)%3)text('!',x-2,y-33,3,'#78c8f8')}
/* GLIMMERS: motes of the Lantern's light that settled around the valley when it cracked. Three in every place, thirty
   in all, picked up by walking over them. The spots are worked out from the map itself, so they are the same in every
   game and in old saves. Each is worth 2 petals; every ten a ticket; a place cleared 5 petals; all thirty 50 and 2 tickets. */
let GLIM=[];
function glimInit(){GLIM=[];const ok=new Uint8Array(MW*MH),q=[HTY*MW+HTX];ok[q[0]]=1;for(let h=0;h<q.length;h++){const c=q[h],cx=c%MW,cy=(c/MW)|0;for(const [ax,ay] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+ax,ny=cy+ay;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const n=ny*MW+nx,t=map[n];if(!ok[n]&&(t<=2||t===GT)){ok[n]=1;q.push(n)}}}
 const far=(x,y,o,d)=>Math.abs(x-o.x)>d||Math.abs(y-o.y)>d;
 ZONES.forEach((z,zi)=>{const c=[];for(let ty=z[2];ty<z[2]+z[4];ty++)for(let tx=z[1];tx<z[1]+z[3];tx++){if(map[ty*MW+tx]!==G||!ok[ty*MW+tx])continue;const x=tx*16+8,y=ty*16+8;
   if(!far(x,y,{x:HX,y:HY},40)||!far(x,y,DOOR,36)||!far(x,y,postXY(z),24)||VANSPOTS.some(q=>!far(x,y,{x:q[0],y:q[1]},34)||!far(x,y,{x:q[2],y:q[3]},20))||!far(x,y,KEEP,28)||!far(x,y,NLIGHT,30)||BEDS.some(b=>Math.abs(b[0]-tx)<2&&Math.abs(b[1]-ty)<2)||spawns.some(sp=>sp.x===tx&&sp.y===ty))continue;c.push([hsh(tx,ty,777+zi),x,y])}
  c.sort((a,b)=>a[0]-b[0]);const got=[];for(const k of c){if(got.length>=3)break;if(got.every(g2=>Math.abs(g2[1]-k[1])+Math.abs(g2[2]-k[2])>80))got.push(k)}for(const k of c){if(got.length>=3)break;if(!got.includes(k))got.push(k)}
  got.forEach(k=>GLIM.push({x:k[1],y:k[2]+2,z:zi}))})}
const glimHave=()=>run&&run.gl?Object.keys(run.gl).length:0,glimIn=zi=>GLIM.reduce((n,q,i)=>n+(q.z===zi&&run.gl&&run.gl[i]?1:0),0);
function glimTick(){if(inHome||!GLIM.length)return;const G2=run.gl=run.gl||{};for(let i=0;i<GLIM.length;i++){const q=GLIM[i];if(G2[i]||d2(P,q.x,q.y)>11*11)continue;G2[i]=1;const n=glimHave();earn(2);floatAt(q.x,q.y-14,'GLIMMER  '+n+' / '+GLIM.length,'#fff8a0');
  for(let k=0;k<8;k++)parts.push({x:q.x,y:q.y-4,vx:R(-26,26),vy:-R(10,44),life:R(.4,.8),c:k%2?'#fff8a0':'#f8e060',gh:3});snd(880+(n%10)*60,.08,1320+(n%10)*60,'triangle',.07);later(()=>snd(1320+(n%10)*60,.18,1760,'triangle',.05),90);
  if(glimIn(q.z)===3){earn(5);news('ALL 3 GLIMMERS IN '+zName(ZONES[q.z][0])+'  +5')}
  if(n===GLIM.length){earn(50);meta.tix+=2;toast('EVERY GLIMMER FOUND!  +50 AND 2 TICKETS')}else if(n%10===0){meta.tix++;toast(n+' GLIMMERS!  +1 TICKET')}
  if(n===1)say('A GLIMMER: A MOTE OF THE LANTERN. THREE HIDE IN EVERY PLACE',8);persist()}}
function drawGlim(q){const x=Math.round(q.x-ox),y=Math.round(q.y-oy)-6+Math.round(Math.sin(time*3+q.x)*2),tw2=((time*5+q.x)|0)%3;g.fillStyle='rgba(255,244,160,'+(.22+.1*Math.sin(time*4+q.y)).toFixed(2)+')';g.beginPath();g.arc(x+.5,y+.5,6,0,7);g.fill();
 r('#fff8a0',x,y-2-(tw2===0?1:0),1,5+(tw2===0?2:0));r('#fff8a0',x-2-(tw2===0?1:0),y,5+(tw2===0?2:0),1);r('#ffffff',x,y,1,1);r('#f8e060',x-1,y-1,1,1);r('#f8e060',x+1,y+1,1,1)}
const nearGlim=()=>{let b=null,bd=1e12;GLIM.forEach((q,i)=>{if(run.gl&&run.gl[i])return;if(!(run.seen&&run.seen[ZONES[q.z][0]])&&q.z!==0)return;const d=d2(P,q.x,q.y);if(d<bd){bd=d;b=q}});return b||{x:HX,y:HY}};
const coastDue=()=>won&&!run.call&&day>=2&&day>(run.wonDay||0)&&!inHome&&!sceneQ.length; /* never on the same evening as the ending */
/* the relight is a night scene ('That night the Lantern warms the cold lens'), so a lens brought home by day waits for dusk */
const relightDue=()=>!!run.lens&&!run.lit&&!sceneQ.length,relightGo=()=>sceneQ.push(['3:relight',()=>{run.lit=1;persist(true);c3Play('home',()=>{run.fin=1;run.finDay=day;run.book=1;won=true;state='win';persist(true)})}]);
const DEREKL=['YO. COLD ONE?','TELL MARCUS NOTHING.','THE VAN IS FINE. PROBABLY.','NINE BURGERS. ONE CUSTOMER.','I DRIVE. THAT IS MY PART.'];let derekT=0;
function coastTick(){if(state!=='play'||inHome||sceneQ.length)return;
 if(run.pj&&run.pj.lf&&run.pj.lf.s>=3&&time>derekT&&d2(P,71*16+42,15*16)<44*44&&msgT<=0&&!toasts.length){derekT=time+22;floatAt(71*16+42,15*16-18,'DEREK: '+DEREKL[(day+((time/22)|0))%DEREKL.length],'#5a9af0');snd(300,.04,0,'triangle',.03)}
 if(coastDue()&&dayT>DAYLEN*.78){sceneQ.push(['3:call',coastOpen]);return}
 if(relightDue()&&dayT>DAYLEN*.78){relightGo();return}
 if(run.fin&&!run.rest&&day>=(run.finDay||day)+3&&dayT>DAYLEN*.78){run.rest=1;run.restDay=day;sceneQ.push(['3:rest',()=>persist(true)]);return}
 if(run.rest&&!run.hum&&day>(run.restDay||0)&&(dayT>DAYLEN*.78||zone==='NORTH MEADOW')){run.hum=1;sceneQ.push(['3:hum',()=>{say('A DOOR HAS OPENED AT THE TOP OF THE NORTH MEADOW. BRING TWELVE SPROUTS',9);persist(true)}]);return}
 if(run.hum&&!run.end&&d2(P,MTN.x,MTN.y)<44*44){const T=run.tips=run.tips||{};if(squad.length>=12){sceneQ.push(['3:dc',()=>c3Play('nuke',finEnd)]);return}if(!T.mt||time>T.mt){T.mt=time+14;say('ERIN WANTS TWELVE SPROUTS WITH YOU. YOU HAVE '+squad.length,5)}}
 if(run.lit&&dayT/DAYLEN>.66&&P.y<10*16&&P.x>82*16)egg('bessie');
 if(!run.call)return;const T=run.tips=run.tips||{},pr=coastGate('northPier');
 if(!run.coastScn&&zone==='NORTH COAST'){run.coastScn=1;sceneQ.push(['3:coast',()=>{zoneT=2.2;persist(true)}]);return}
 if(leakNeed()&&d2(P,NLIGHT.x,NLIGHT.y+22)<52*52){if(!run.leakAsk){if(!T.lk){T.lk=1;say('THE LAMP ROOM IS ANKLE DEEP IN OIL AND LAKE WATER. THIS WANTS A PLUMBER',9);snd(160,.3,110,'sine',.2)}}else if(squad.length>=10){sceneQ.push(['3:leak',leakDone]);return}else if(!T.lk2||time>T.lk2){T.lk2=time+14;say('MARCUS WANTS TEN SPROUTS HERE. YOU HAVE '+squad.length,5)}}
 if(!T.pr&&pr&&pr.alive&&d2(P,pr.x,pr.y)<60*60){T.pr=1;say('AN OLD PIER. THROW SPROUTS AT THE STAKES TO BUILD IT',7)}
 else if(!T.ln&&items.some(i=>i.alive&&i.sub==='lens'&&d2(P,i.x,i.y)<56*56)){T.ln=1;say('THE LENS OF THE NORTH LIGHT. HEAVY, AND A LONG WAY FROM HOME',7)}}
function drawSunDoor(ga){const X=ga.tiles[0][0]*16-ox,Y=20*16-oy,k='#383048';if(X<-40||X>VW+8)return;r('rgba(0,0,0,.25)',X,Y+15,32,3);r(k,X,Y-12,32,28);r('#8088a0',X+1,Y-11,30,26);r('#a0a8bc',X+1,Y-11,30,2);r('#6c7488',X+15,Y-9,2,24);
 [[3,-6],[22,-3],[5,6],[24,9]].forEach(([a,b])=>r('#6c7488',X+a,Y+b,5,1));r('#48a850',X+1,Y-11,8,2);r('#58c048',X+24,Y-11,6,1);
 const c=won?(((time*2)|0)%2?'#f8d040':'#c8a040'):'#585070';r(c,X+12,Y-2,8,8);for(let i=0;i<8;i++){const a=i*.785+.39;r(c,Math.round(X+15+Math.cos(a)*8),Math.round(Y+1+Math.sin(a)*8),2,2)}r(k,X+15,Y-2,2,8)}
function lensArt(X,Y){const ws=[2,4,6,8,10,10,8,6,4,2];r('rgba(0,0,0,.25)',X-5,Y,10,2);ws.forEach((w,i)=>r('#4c5c88',X-w/2-1,Y-12+i,w+2,1));ws.forEach((w,i)=>{r('#a8c8f0',X-w/2,Y-12+i,w,1);r('#e8f4ff',X-w/2,Y-12+i,Math.max(1,(w/3)|0),1);if(i>4)r('#7898c8',X+w/2-2,Y-12+i,2,1)});
 r('#4c5c88',X-5,Y-7,10,1);if(((time*3)|0)%2){r('#ffffff',X+5,Y-14,1,3);r('#ffffff',X+4,Y-13,3,1)}}
function drawNLight(){const x=Math.round(NLIGHT.x-ox),y=Math.round(NLIGHT.y-oy),k='#383048',lit=!!run.lit&&!run.rest;if(x<-90||x>VW+90||y<-20||y>VH+90)return;
 r('rgba(0,0,0,.25)',x-11,y+1,22,3);
 for(let i=0;i<40;i++){const w=16-((i*6/40)|0),red=(i>10&&i<16)||(i>26&&i<31);r(k,x-w/2-1,y-i,w+2,1);r(red?'#a04848':'#a0a8bc',x-w/2,y-i,w,1);r(red?'#c86060':'#c8d0e0',x-w/2,y-i,2,1);r(red?'#7a3038':'#6c7488',x+w/2-3,y-i,3,1)}
 r(k,x-4,y-10,8,11);r('#2c2840',x-3,y-9,6,10);r('#f8d040',x-1,y-14,3,2);r(k,x-2,y-24,3,4);r(k,x+1,y-34,3,4);
 r(k,x-9,y-43,18,4);r('#585068',x-8,y-42,16,2);r(k,x-6,y-52,12,9);r(lit?'#f8e060':'#2c3050',x-5,y-51,10,8);if(lit)r('#fff8c0',x-2+(((time*3)|0)%2),y-49,3,5);r(k,x-2,y-51,1,8);r(k,x+2,y-51,1,8);
 r(k,x-8,y-56,16,4);r('#a04848',x-7,y-55,14,2);r(k,x-5,y-59,10,3);r('#a04848',x-4,y-58,8,2);r('#c86060',x-3,y-58,2,1);
 if(lit){const a=time*.5,n=dayT/DAYLEN>.6?.3:.12;g.fillStyle='rgba(255,236,150,'+n+')';g.beginPath();g.moveTo(x,y-47);g.lineTo(x+Math.cos(a-.12)*120,y-47+Math.sin(a-.12)*60);g.lineTo(x+Math.cos(a+.12)*120,y-47+Math.sin(a+.12)*60);g.fill();
  g.fillStyle='rgba(255,236,150,'+(.2+.06*Math.sin(time*4)).toFixed(2)+')';g.beginPath();g.arc(x,y-47,13,0,7);g.fill()}
 else if(run.call&&dayT/DAYLEN>.5){const wx=x+Math.round(Math.cos(time*1.1)*10),wy=y-48+Math.round(Math.sin(time*1.9)*3);g.fillStyle='rgba(248,232,150,.3)';g.beginPath();g.arc(wx,wy,5,0,7);g.fill();r('#fff8c0',wx-1,wy-1,2,2)}}
function bessieArt(x,y,head){const D='#143c44',L='#3c8c84',b=k=>Math.round(Math.sin(time*1.6+k*1.1));
 for(let k=0;k<3;k++){const hx=x+6+k*9,hy=y+b(k);r(D,hx-3,hy-4,6,1);r(D,hx-4,hy-3,8,3);r(L,hx-2,hy-4,3,1);r('rgba(255,255,255,.5)',hx-5,y,10,1)}
 if(head){const hy=y+b(4);r(D,x-3,hy-10,4,10);r(L,x-3,hy-10,1,9);r(D,x-9,hy-14,9,5);r(L,x-8,hy-14,5,1);r('#f8f0a0',x-7,hy-12,1,1);r('rgba(255,255,255,.5)',x-6,y,9,1)}}
function drawBessie(){BESS.x=(75.5+4.2*Math.cos(time*.12))*16;BESS.y=(5.6+2*Math.sin(time*.19))*16;const x=Math.round(BESS.x-ox),y=Math.round(BESS.y-oy);if(x<-40||x>VW+40||y<-20||y>VH+20)return;bessieArt(x,y,run.lit&&dayT/DAYLEN>.6)}
function coastBake(s){for(const [tx,ty] of [[68,19],[69,19],[68,21],[69,21]]){const X=tx*16,Y=ty*16+(ty<20?9:0);s('#383048',X,Y,16,7);s('#8088a0',X+1,Y+1,14,5);s('#a0a8bc',X+1,Y+1,14,1);s('#6c7488',X+7,Y+2,1,4)}}
/* ---------- the painted valley ----------
   The ground, shores, flowers and trees are painted once into two frames (BG, swapped twice a second so water,
   flowers and the falls move) plus OVR, a layer drawn over everyone: the treetops you walk behind.
   Repainted when the map changes (a gate opens, a bed is dug, the bridge is built). */
const hsh=(x,y,k)=>{let n=Math.imul((x|0)+k*131,374761393)^Math.imul((y|0)+k*17,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const TDEF=['#1c5038','#2c7848','#3c9858','#60c070'];
const THEME=[ /* same order as ZONES */
 {g:'#58b858',gd:'#3c9848',gl:'#84d870',tr:TDEF,fl:['#ffffff','#f8d040','#f8a0c8'],pr:[['flower',.10],['clover',.06]]},
 {g:'#54b452',gd:'#389044',gl:'#84d46c',tr:TDEF,fl:['#f85888','#ffffff','#f8d040'],pr:[['flower',.08],['clover',.12],['tall',.04]]},
 {g:'#74c460',gd:'#4ca048',gl:'#a8e080',tr:['#1c5038','#2c7848','#44a060','#78cc80'],fl:['#ffffff','#f8e060','#a070e8','#60b8f8'],pr:[['flower',.20],['tall',.16],['rock',.04]]},
 {g:'#62c062',gd:'#48a850',gl:'#90e078',tr:TDEF,fl:['#f8a0c8','#ffffff'],lawn:1,pr:[['flower',.05]]},
 {g:'#4cb070',gd:'#308858',gl:'#78d090',tr:['#184840','#247058','#349068','#58b888'],fl:['#60b8f8','#ffffff'],reed:1,pr:[['flower',.07],['tall',.10],['rock',.03]]},
 {g:'#3c8858',gd:'#286848',gl:'#58a870',tr:['#122c28','#1c4838','#285c44','#3c7858'],fl:['#a070e8','#60d8e8'],pr:[['shroom',.10],['fern',.10],['glow',.05],['rock',.04],['flower',.03]]},
 {g:'#7cc450',gd:'#58a040',gl:'#b0e070',tr:['#285020','#3c7c30','#58a040','#90d060'],fl:['#f8a0c8','#ffffff','#f8d040'],fruit:1,pr:[['petal',.22],['flower',.10],['clover',.05]]},
 {g:'#e8d498',gd:'#d0b878',gl:'#f8e8b8',tr:TDEF,fl:['#ffffff'],sand:1,pr:[['pebble',.14],['shell',.07],['star',.03]]},
 {g:'#50b880',gd:'#349868',gl:'#80d8a0',tr:['#184838','#28705c','#38907c','#68c0a0'],fl:['#60b8f8','#ffffff','#f8e060'],reed:1,willow:1,pr:[['flower',.16],['tall',.10],['glow',.03],['rock',.03]]},
 {g:'#e4d4a0',gd:'#c8b47c',gl:'#f8ecc0',tr:['#1c4840','#286858','#3c8870','#70b898'],fl:['#ffffff','#f8e060'],sand:1,pr:[['pebble',.10],['shell',.05],['rock',.04],['star',.02]]}];
let BG=null,OVR=null,bakeDirty=true,GLOW=[],ZC=null;
/* a changed tile: the next frame repaints just that patch of ground (true = repaint everything) */
function bakeMark(tx,ty){if(bakeDirty===true)return;const q=bakeDirty||(bakeDirty=[tx,ty,tx,ty]);q[0]=Math.min(q[0],tx);q[1]=Math.min(q[1],ty);q[2]=Math.max(q[2],tx);q[3]=Math.max(q[3],ty)}
const BR=new Set(); /* bridge tiles: water underneath, planks on top once it is built */
function zoneAt(tx,ty){if(!ZC){ZC=new Uint8Array(MW*MH);for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){let best=0,bd=1e9;for(let i=0;i<ZONES.length;i++){const z=ZONES[i],d=Math.max(z[1]-x,0,x-(z[1]+z[3]-1),z[2]-y,y-(z[2]+z[4]-1));if(d<bd){bd=d;best=i}}ZC[y*MW+x]=best}}
 return ZC[Math.max(0,Math.min(MH-1,ty))*MW+Math.max(0,Math.min(MW-1,tx))];}
function bridgeArt(p,X,Y,n,done){
 for(let i=0;i<n;i++){const y=Y+28-i*4;p('#583018',X+2,y,28,4);p(i%2?'#c89050':'#b88040',X+3,y,26,3);p('#e8b878',X+4+((i*5)%14),y,5,1)}
 if(done){p('#583018',X+1,Y,2,32);p('#583018',X+29,Y,2,32);p('#a87040',X+1,Y,1,32);p('#a87040',X+29,Y,1,32)}
 [[1,0],[28,0],[1,29],[28,29]].forEach(([a,b])=>{p('#3c2414',X+a,Y+b-4,3,7);p('#c89050',X+a+1,Y+b-4,1,5)});}
function bake(R){
 const Wp=MW*16,Hp=MH*16,mkc=()=>{const c=document.createElement('canvas');c.width=Wp;c.height=Hp;return c};
 if(!BG){BG=[mkc(),mkc()];OVR=mkc()}
 const c0=BG[0].getContext('2d'),c1=BG[1].getContext('2d'),co=OVR.getContext('2d');let ix0=0,iy0=0,ix1=MW-1,iy1=MH-1;
 if(R){ /* a patch: paint is clipped to the changed tiles and one tile round them; tiles one further out are walked too, since crowns and banks reach across */
  const x0=Math.max(0,R[0]-1)*16,y0=Math.max(0,R[1]-1)*16,x1=Math.min(MW,R[2]+2)*16,y1=Math.min(MH,R[3]+2)*16;ix0=Math.max(0,R[0]-2);iy0=Math.max(0,R[1]-2);ix1=Math.min(MW-1,R[2]+2);iy1=Math.min(MH-1,R[3]+2);
  for(const c of[c0,c1,co]){c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip()}co.clearRect(x0,y0,x1-x0,y1-y0);GLOW=GLOW.filter(q=>q.x<ix0*16||q.x>=ix1*16+16||q.y<iy0*16||q.y>=iy1*16+16)}
 else{co.clearRect(0,0,Wp,Hp);GLOW=[]}
 let cx=c0;const an=[],s=(c,x,y,w,h)=>{cx.fillStyle=c;cx.fillRect(x,y,w,h)},a=(c,x,y,w,h,f)=>an.push([c,x,y,w,h,f]);
 const T=(tx,ty)=>(tx<0||ty<0||tx>=MW||ty>=MH)?TR:map[ty*MW+tx],tree=(tx,ty)=>{const t=T(tx,ty);return t===TR||t===7},
  wat=(tx,ty)=>T(tx,ty)===WA||BR.has(ty*MW+tx),th=(tx,ty)=>THEME[zoneAt(tx,ty)]||THEME[0],
  kind=(tx,ty)=>tree(tx,ty)?'t':wat(tx,ty)?'w':T(tx,ty)===D?'d':T(tx,ty)===S?'s':'g';
 const disc=(x,y,rad,c,ymax)=>{for(let dy=-rad;dy<=rad;dy++){if(ymax!==undefined&&y+dy>ymax)break;const w=Math.round(Math.sqrt(rad*rad-dy*dy));s(c,x-w,y+dy,2*w+1,1)}};
 const at=(X,Y,tx,ty,k,mx=9,my=9)=>[X+2+((hsh(tx,ty,k)*mx)|0),Y+3+((hsh(tx,ty,k+1)*my)|0)];
 const PROP={
  flower(X,Y,tx,ty,t){const n=1+((hsh(tx,ty,51)*3)|0);for(let i=0;i<n;i++){const x=X+2+((hsh(tx,ty,52+i)*12)|0),y=Y+3+((hsh(tx,ty,56+i)*10)|0),c=t.fl[(hsh(tx,ty,60+i)*t.fl.length)|0];s(t.gd,x,y+1,1,2);
    for(const f of[0,1]){const yy=y-(f&&i%2===0?1:0);a(c,x-1,yy,3,1,f);a(c,x,yy-1,1,3,f);a(c==='#f8d040'||c==='#f8e060'?'#f08030':'#f8d040',x,yy,1,1,f)}}},
  tall(X,Y,tx,ty,t){for(let i=0;i<4;i++){const x=X+1+i*4+((hsh(tx,ty,70+i)*2)|0),y=Y+8+((hsh(tx,ty,74+i)*7)|0);s(t.gd,x,y-4,1,5);s(t.gl,x+1,y-2,1,3);for(const f of[0,1])a(t.gd,x+(f?1:0),y-5,1,1,f)}},
  rock(X,Y,tx,ty){const [x,y]=at(X,Y,tx,ty,80,6,6);s('rgba(0,0,0,.2)',x,y+4,7,1);s('#585c70',x,y,7,4);s('#585c70',x+1,y-1,5,1);s('#98a0b0',x+1,y,5,3);s('#dce2ea',x+1,y,2,1)},
  clover(X,Y,tx,ty,t){const [x,y]=at(X,Y,tx,ty,82);s(t.gd,x,y+1,5,2);s(t.gd,x+1,y,3,4);s(t.gl,x+1,y+1,1,1);s(t.gl,x+3,y+2,1,1)},
  shroom(X,Y,tx,ty){const [x,y]=at(X,Y,tx,ty,84);s('#f8f0d8',x+1,y+2,2,2);s('#801c1c',x-1,y+1,6,1);s('#c83838',x,y,4,2);s('#ffffff',x+1,y,1,1);s('#ffffff',x+3,y+1,1,1)},
  glow(X,Y,tx,ty){const [x,y]=at(X,Y,tx,ty,86);s('#d0f8ff',x+1,y+2,1,2);s('#2890a8',x-1,y+1,5,1);s('#60d8e8',x,y,3,2);s('#d0f8ff',x,y,1,1);GLOW.push({x:x+1,y:y+1})},
  fern(X,Y,tx,ty,t){const [x,y]=at(X,Y,tx,ty,88,6,6);for(let i=0;i<4;i++){s('#1c5c40',x+3-i,y+i,1,2);s('#1c5c40',x+4+i,y+i,1,2);s(t.gl,x+3-i,y+i,1,1)}s('#1c5c40',x+3,y,2,6)},
  petal(X,Y,tx,ty){for(let i=0;i<5;i++)s(i%2?'#f8a0c8':'#ffd0e4',X+((hsh(tx,ty,90+i)*15)|0),Y+((hsh(tx,ty,95+i)*15)|0),1,1)},
  pebble(X,Y,tx,ty){for(let i=0;i<2;i++){const [x,y]=at(X,Y,tx,ty,100+i*2,11,11);s('#8088a0',x,y,3,2);s('#c0c8d8',x,y,2,1)}},
  shell(X,Y,tx,ty){const [x,y]=at(X,Y,tx,ty,104);s('#d890a8',x,y+1,4,2);s('#f8c8d8',x,y,4,2);s('#ffffff',x+1,y,1,1);s('#d890a8',x+2,y,1,2)},
  star(X,Y,tx,ty){const [x,y]=at(X,Y,tx,ty,106);s('#c85830',x+1,y,1,5);s('#c85830',x-1,y+2,5,1);s('#f08860',x+1,y+1,1,3);s('#f08860',x,y+2,3,1)}};
 /* ground */
 for(let ty=iy0;ty<=iy1;ty++)for(let tx=ix0;tx<=ix1;tx++){const X=tx*16,Y=ty*16,k=kind(tx,ty),t=th(tx,ty);
  if(k==='t'){s(t.tr[0],X,Y,16,16);continue}
  if(k==='w'){let deep=true;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(!wat(tx+i,ty+j))deep=false;const base=deep?(t.sand?'#2c74cc':'#3080d8'):'#3c8ce0';
   s(base,X,Y,16,16);
   [[1,3],[9,7],[4,12]].forEach(([p,q],i)=>{const o=(hsh(tx,ty,i)*9)|0;for(const f of[0,1]){const x=X+(p+o+f*4)%12;a('#78b8f8',x,Y+q,4,1,f);a('#a8d8ff',x+1,Y+q,1,1,f)}});
   const n=!wat(tx,ty-1),so=!wat(tx,ty+1),w=!wat(tx-1,ty),e=!wat(tx+1,ty),nt=tree(tx,ty-1);
   if(w&&tree(tx-1,ty))s('rgba(8,28,48,.28)',X,Y,3,16);if(e&&tree(tx+1,ty))s('rgba(8,28,48,.28)',X+13,Y,3,16);if(so&&tree(tx,ty+1))s('rgba(8,28,48,.2)',X,Y+13,16,3);
   if(n){if(nt)s('#245c98',X,Y,16,4);else{s('#2868b8',X,Y,16,3);s(th(tx,ty-1).sand?'#f8e8b8':'#e8d8a0',X,Y,16,1)}for(let i=0;i<4;i++)for(const f of[0,1])a('#c8e8ff',X+i*4+f*2,Y+(nt?4:3),2,1,f)}
   if(so&&!tree(tx,ty+1))for(let i=0;i<4;i++)for(const f of[0,1])a('#a8d8ff',X+i*4+f*2,Y+15,2,1,f);
   if(w&&!tree(tx-1,ty))for(let i=0;i<4;i++)for(const f of[0,1])a('#a8d8ff',X,Y+i*4+f*2,1,2,f);
   if(e&&!tree(tx+1,ty))for(let i=0;i<4;i++)for(const f of[0,1])a('#a8d8ff',X+15,Y+i*4+f*2,1,2,f);
   if(t.sand&&!n)for(let i=0;i<2;i++)for(const f of[0,1])a('#c8e8ff',X+((hsh(tx,ty,110+i)*9)|0)+f*3,Y+3+i*8,5,1,f);
   if(deep&&t.reed&&!BR.has(ty*MW+tx)&&hsh(tx,ty,31)<.3){const px=X+3+((hsh(tx,ty,32)*7)|0),py=Y+5+((hsh(tx,ty,33)*6)|0);s('#286838',px,py,6,4);s('#48a850',px,py,5,3);s(base,px+2,py+1,2,1);if(hsh(tx,ty,34)<.45){s('#f8a0c8',px+3,py-1,2,2);s('#ffffff',px+3,py-1,1,1)}}
   if(n&&!nt&&t.reed&&!BR.has(ty*MW+tx)&&hsh(tx,ty,35)<.55)for(let i=0;i<3;i++){const rx=X+2+i*4+((hsh(tx,ty,36+i)*3)|0),hh=5+((hsh(tx,ty,40+i)*4)|0);s('#286028',rx,Y+6-hh,1,hh+2);for(const f of[0,1])a('#805030',rx+(f&&i%2?1:0),Y+4-hh,1,3,f)}
   continue}
  if(k==='d'){const wet=t.sand;s(wet?'#d4bc84':'#d8b878',X,Y,16,16);[[2,2],[10,4],[6,9],[13,12],[3,13]].forEach(([p,q],i)=>s(wet?'#bca468':'#b89858',X+(p+((hsh(tx,ty,i)*3)|0))%14,Y+q,2,1));[[7,2],[12,8],[2,7]].forEach(([p,q])=>s('#f0d8a0',X+p,Y+q,1,1));
   const fr=(nx,ny,fn)=>{if(kind(nx,ny)!=='g')return;const t2=th(nx,ny);for(let i=0;i<16;i++){const h1=hsh(tx*16+i,ty*16+(nx-tx)*3+(ny-ty)*5,7);fn(i,h1<.45?1:h1<.85?2:3,t2.g,t2.sand?t2.gd:t2.gd,h1)}};
   fr(tx,ty-1,(i,dp,c,c2,h1)=>{s(c,X+i,Y,1,dp);if(h1>.7)s(c2,X+i,Y+dp-1,1,1)});
   fr(tx,ty+1,(i,dp,c,c2,h1)=>{s(c,X+i,Y+16-dp,1,dp);if(h1>.7)s(c2,X+i,Y+16-dp,1,1)});
   fr(tx-1,ty,(i,dp,c,c2,h1)=>{s(c,X,Y+i,dp,1);if(h1>.7)s(c2,X+dp-1,Y+i,1,1)});
   fr(tx+1,ty,(i,dp,c,c2,h1)=>{s(c,X+16-dp,Y+i,dp,1);if(h1>.7)s(c2,X+16-dp,Y+i,1,1)});
   continue}
  if(k==='s'){s('#8a5a3a',X,Y,16,16);[3,8,13].forEach((y,i)=>{s('#6e4428',X+i*2,Y+y,9,1);s('#6e4428',X+i*2+11,Y+y,4,1)});[[5,1],[12,6],[3,11]].forEach(([p,q])=>s('#a87850',X+p,Y+q,1,1));
   if(kind(tx,ty-1)!=='s')s('#5a3820',X,Y,16,1);if(kind(tx,ty+1)!=='s')s('#5a3820',X,Y+15,16,1);if(kind(tx-1,ty)!=='s')s('#5a3820',X,Y,1,16);if(kind(tx+1,ty)!=='s')s('#5a3820',X+15,Y,1,16);continue}
  s(t.g,X,Y,16,16);if(t.lawn&&(tx+ty)%2)s('rgba(255,255,255,.07)',X,Y,16,16);
  if(t.sand){for(let i=0;i<5;i++)s(t.gd,X+((hsh(tx,ty,i)*15)|0),Y+((hsh(tx,ty,i+5)*15)|0),1,1);for(let i=0;i<3;i++)s(t.gl,X+((hsh(tx,ty,i+10)*14)|0),Y+((hsh(tx,ty,i+13)*15)|0),2,1)}
  else{for(let i=0;i<4;i++){const p=(hsh(tx,ty,i)*14)|0,q=1+((hsh(tx,ty,i+4)*14)|0);s(t.gd,X+p,Y+q,2,1);s(t.gd,X+p,Y+q-1,1,1)}for(let i=0;i<3;i++)s(t.gl,X+((hsh(tx,ty,i+8)*15)|0),Y+((hsh(tx,ty,i+11)*15)|0),1,1)}
  if(T(tx,ty)!==G||(tx===HTX&&ty===HTY))continue;
  let rr=hsh(tx,ty,50),pk=null;for(const [n,pp] of t.pr){if(rr<pp){pk=n;break}rr-=pp}
  if(pk)PROP[pk](X,Y,tx,ty,t);}
 /* trees: one round crown per tile, painted top row first so each row overlaps the one behind it */
 const blob=(x,y,rad,C,tx,ty,t,ymax)=>{disc(x,y,rad,C[0],ymax);disc(x,y-1,rad-1,C[1],ymax);disc(x-2,y-3,rad-4,C[2],ymax);
  const q=(c,px,py,w,h)=>{if(ymax===undefined||py+h-1<=ymax)s(c,px,py,w,h)};
  q(C[3],x-4,y-6,3,1);q(C[3],x-5,y-5,2,1);q(C[3],x-2,y-7,2,1);q(C[0],x+3,y+2,2,1);q(C[0],x-1,y+4,2,1);q(C[2],x+4,y-3,2,1);q(C[2],x+2,y+5,2,1);
  if(t.fruit&&hsh(tx,ty,22)<.6){q('#a01828',x-4,y,3,3);q('#e04050',x-4,y,2,2);q('#a01828',x+3,y-3,3,3);q('#e04050',x+3,y-3,2,2);if(hsh(tx,ty,23)<.5){q('#f8a0c8',x,y-5,2,1);q('#ffd0e4',x+1,y+3,1,1)}}
  if(t.willow)for(let i=0;i<4;i++){const wx=x-6+i*4,wl=4+((hsh(tx,ty,24+i)*4)|0);q(C[3],wx,y-1,1,wl);q(C[2],wx+1,y,1,wl-1)}};
 for(let ty=iy0;ty<=iy1;ty++)for(let tx=ix0;tx<=ix1;tx++)if(tree(tx,ty)){const X=tx*16,Y=ty*16,t=th(tx,ty),C=t.tr,front=ty+1<MH&&!tree(tx,ty+1),north=ty>0&&!tree(tx,ty-1);
  const px=X+8+((hsh(tx,ty,20)*3)|0)-1;let cy=Y+7+((hsh(tx,ty,21)*3)|0)-1,rad=9;
  if(front){const kS=kind(tx,ty+1);s(kS==='w'?'#3070b8':kS==='d'?'#b89858':kS==='s'?'#6e4428':th(tx,ty+1).gd,X,Y+11,16,5);s('rgba(10,30,20,.3)',X,Y+11,16,5);s('#3c2414',px-2,Y+9,4,7);s('#6a4428',px-1,Y+9,2,7);cy=Y+3;rad=8}
  else if(north)cy=Y+6;
  blob(px,cy,rad,C,tx,ty,t);
  if(north){cx=co;blob(px,cy,rad,C,tx,ty,t,Y+1);cx=c0}
  if(front&&kind(tx,ty+1)!=='w'){s('rgba(10,30,20,.26)',X+1,Y+16,14,3);s('rgba(10,30,20,.26)',X+3,Y+19,10,1)}}
 /* the falls: a rock face above the pool at the top of Willow Falls */
 {const X=55*16,W2=80,C=THEME[8].tr;s('#484058',X,0,W2,32);for(let i=0;i<7;i++){s('#5c5470',X+((i*29)%66),4+i*4,10+(i*7)%12,2);s('#383048',X+((i*37+11)%70),6+i*4,6,1)}s(C[1],X,0,W2,3);s(C[3],X+4,2,6,1);s(C[3],X+54,2,9,1);
  const fx=X+14,fw=44;s('#5898e8',fx,2,fw,31);s('#88c0f8',fx+2,2,fw-4,31);
  for(let i=0;i<8;i++)for(const f of[0,1]){const lx=fx+3+i*5+(i%2),ly=3+((i*11+f*6)%14);a('#e0f8ff',lx,ly,1,7,f);a('#e0f8ff',lx+2,ly+13,1,6,f);a('#ffffff',lx+1,3+(ly+19)%27,1,2,f)}
  for(let i=0;i<10;i++)for(const f of[0,1]){a('#ffffff',fx-3+i*5+f*2,31+((i+f)%2),4,3,f);a('#e0f8ff',fx-1+i*5-f*2,35,3,1,f)}}
 if(gates)for(const br of gates)if(br.sub===3&&!br.alive)bridgeArt(s,br.tiles[0][0]*16,br.tiles[0][1]*16,8,true);coastBake(s,a);
 c1.drawImage(BG[0],0,0);for(const [c,x,y,w,h,f] of an){const k=f?c1:c0;k.fillStyle=c;k.fillRect(x,y,w,h)}
 if(R)for(const c of[c0,c1,co])c.restore()}
/* things that drift on the air: pollen by day, petals in the orchard, spores in the hollow, fireflies at night */
let AMB=[],ambAt=0,NFLY=[];
function drawAmb(){const dt=Math.min(.1,Math.max(0,time-ambAt));ambAt=time;const vh=Math.ceil(H/Z);
 if(!AMB.length)for(let i=0;i<16;i++)AMB.push({x:R(0,VW),y:R(0,vh),a:R(0,6.28),s:R(.6,1.4),cx:cam.x,cy:cam.y});
 const night=dayT/DAYLEN>.66,k=night?'fly':({'SUNNY ORCHARD':'petal',"THORNBACK'S HOLLOW":'spore','WILLOW FALLS':'mist','PEBBLE BEACH':'spray','NORTH MEADOW':'fluff'})[zone]||'pollen';NFLY=[];
 for(let i=0;i<AMB.length;i++){const m=AMB[i];m.x-=cam.x-m.cx;m.y-=cam.y-m.cy;m.cx=cam.x;m.cy=cam.y;const w=Math.sin(time*1.3+m.a);
  if(k==='petal'){m.x+=(7+w*6)*dt;m.y+=10*m.s*dt}else if(k==='spore'||k==='mist'){m.x+=w*4*dt;m.y-=6*m.s*dt}else if(k==='fly'){m.x+=Math.cos(time*.7+m.a)*7*dt;m.y+=Math.sin(time*.9+m.a*2)*6*dt}else if(k==='spray'){m.x-=7*m.s*dt;m.y+=w*3*dt}else{m.x+=(k==='fluff'?10:5)*m.s*dt;m.y+=(w*4-2)*dt}
  m.x=((m.x%VW)+VW)%VW;m.y=((m.y%vh)+vh)%vh;const x=Math.round(m.x),y=Math.round(m.y);
  if(k==='fly'){if(i%2)continue;const on=Math.sin(time*2.2+m.a*3)>-.2;if(on){r('rgba(248,255,128,.28)',x-1,y-1,3,3);r('#f8ff80',x,y,1,1);NFLY.push(m)}}
  else if(k==='petal')r(i%2?'#f8a0c8':'#ffd0e4',x,y,(time*2+i|0)%2?2:1,(time*2+i|0)%2?1:2);
  else if(k==='spore'){if(i%2)r('rgba(144,240,208,.8)',x,y,1,1)}
  else if(k==='mist'){if(i%2)r('rgba(255,255,255,.45)',x,y,2,2)}
  else if(k==='spray'){if(i%3===0)r('rgba(255,255,255,.6)',x,y,2,1)}
  else if(k==='fluff'){if(i%2){r('rgba(255,255,255,.85)',x,y-1,1,3);r('rgba(255,255,255,.85)',x-1,y,3,1)}}
  else if(i%2)r('rgba(255,248,192,.75)',x,y,1,1)}}
function drawClouds(){if(dayT/DAYLEN>.8)return;g.fillStyle='rgba(10,40,50,.07)';const vh=Math.ceil(H/Z);
 for(let k=0;k<4;k++){const x=((time*5+k*430)%(MW*16+400))-200-ox,y=90+k*150+Math.sin(k*2.3)*40-oy;if(x<-150||x>VW+110||y<-60||y>vh+60)continue;g.beginPath();g.ellipse(x,y,90,34,0,0,7);g.ellipse(x+50,y+14,60,26,0,0,7);g.fill()}}
/* night: real dark, with pools of light round the lantern, the windows, the trail lamps and the fireflies */
let LT=null,LTS=null;
function drawNight(){const W=TVW,f=dayT/DAYLEN; /* the whole screen, not the 240 column */if(f<.12){r('rgba(255,190,140,'+((1-f/.12)*.10).toFixed(3)+')',0,0,W,H);return}if(f<=.6)return;const a=Math.min(1,(f-.6)/.4);
 r('rgba(240,120,40,'+(a*.12).toFixed(3)+')',0,0,W,H);
 if(!LT){LT=document.createElement('canvas');LT.width=W;LT.height=304}const c=LT.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,W,304);c.fillStyle='rgba(14,12,58,'+(a*a*.62).toFixed(3)+')';c.fillRect(0,0,W,H);c.globalCompositeOperation='destination-out';
 if(!LTS){LTS=document.createElement('canvas');LTS.width=LTS.height=64;const q=LTS.getContext('2d'),gr=q.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.5,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(0,0,64,64)}
 const L=(wx,wy,rad,k=1)=>{const x=(wx-ox)*Z,y=(wy-oy)*Z,rr=rad*Z;if(x<-rr||y<-rr||x>W+rr||y>H+rr)return;c.globalAlpha=k;c.drawImage(LTS,x-rr,y-rr,rr*2,rr*2)};
 L(HX,HY-22,(36+shards*13+Math.sin(time*9))*(flickT>0?.35:1),.95);L(32*16+11,14*16+32,15,.8);L(32*16+38,14*16+32,15,.8);L(P.x,P.y-4,24,.45);
 for(const z of PZ)if(!run.seen||run.seen[z[0]]||z[0]==='LANTERN FIELD'){const p=postXY(z);L(p.x+5,p.y-8,17,.8)}
 for(const q of GLOW)L(q.x,q.y,9,.7);for(const q of bugs)if(q.alive&&!q.hid&&q.sp===4)L(q.x,q.y-7,11,.8);
 for(const m of NFLY)L(m.x+ox,m.y+oy,7,.6);for(const q of wbuds)if(!q.hid&&q.id==='LANTERNWISP')L(q.x,q.y-8,16,.8);
 for(const it of items)if(it.alive&&(it.sub==='shard'||it.sub==='nectar'||it.sub==='trs'||it.sub==='lens'||it.sub==='key'))L(it.x,it.y-6,13,.7);if(run.lit)L(NLIGHT.x,NLIGHT.y-40,run.rest?15:46+Math.sin(time*2)*3,run.rest?.6:.95);
 if(run.spark)L(run.spark.x,run.spark.y-6,12,.7);GLIM.forEach((q,i)=>{if(!(run.gl&&run.gl[i]))L(q.x,q.y-6,10,.75)});
 if(pjDone(PJ[2]))L(520,534,34,.8);if(pjDone(PJ[4]))L(1072,400,24,.8);if(pjS(PJ[1]).s>=3)L(656,96,22,.8);if(pjDone(PJ[0]))L(164,206,30,.7);if(pjS(PJ[5]).s>=3)L(71*16+18,15*16-10,24,.8);
 c.globalAlpha=1;g.imageSmoothingEnabled=true;g.drawImage(LT,0,0,W,H,0,0,W,H);g.imageSmoothingEnabled=false;
 if(run.call&&!run.lit){const bx=(HX-ox)*Z,by=Math.round((HY-27-oy)*Z);if(by>-6&&by<H&&bx<W){const x0=Math.max(0,Math.round(bx)),k=a*(.8+.2*Math.sin(time*2));r('rgba(255,236,150,'+(.10*k).toFixed(3)+')',x0,by-3,W-x0,7);r('rgba(255,244,190,'+(.22*k).toFixed(3)+')',x0,by-1,W-x0,3)}}
 if(flickT>0)for(let k=0;k<4;k++){const y=((time*90+k*61)|0)%(H-12),h=4+k*2,dx=(k%2?1:-1)*(3+k*2);try{g.drawImage(cv,0,y*K,TVW*K,h*K,dx,y,TVW,h)}catch(e){}}
 const x=(HX-ox)*Z,y=(HY-22-oy)*Z,rr=(30+shards*10)*Z;if(x>-rr&&y>-rr&&x<W+rr&&y<H+rr){const gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,'rgba(255,214,120,'+(a*.30).toFixed(3)+')');gr.addColorStop(1,'rgba(255,214,120,0)');g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2)}}

/* ---------- draw ---------- */
let ox=0,oy=0;
function stemTop(sx,sy,st){if(st===0){r('#70d850',sx,sy-1,3,1);r('#70d850',sx+1,sy-2,2,1)}else if(st===1){r('#f8e060',sx-1,sy-2,3,2);r('#f8f0a0',sx,sy-3,1,1)}
 else{const c=RB?RAINBOW[Math.abs(flSeed)%6]:FL[0];r(c,sx-1,sy-3,3,3);r(FL[1],sx,sy-4,1,1);r(FL[1],sx-2,sy-2,1,1);r(FL[1],sx+2,sy-2,1,1);r('#f8d040',sx,sy-2,1,1)}}
function hatArt(i,x,y){const k='#383048';
 if(i===1){r(k,x-2,y-1,11,2);r('#e8c868',x-1,y-1,9,1);r(k,x+1,y-4,5,3);r('#e8c868',x+2,y-3,3,2);r('#c04848',x+2,y-2,3,1)}
 else if(i===2){r(k,x,y-6,7,7);r('#ffffff',x+1,y-5,5,5);r('#d8d8e8',x+1,y-1,5,1)}
 else if(i===3){r('#58c048',x,y-1,7,2);r('#f8a0c8',x,y-2,2,2);r('#f8e060',x+3,y-2,2,2);r('#ffffff',x+5,y-2,2,2)}
 else if(i===4){r(k,x+2,y-7,3,8);r('#60b8f8',x+3,y-6,1,2);r('#f85888',x+2,y-4,3,2);r('#60b8f8',x+1,y-2,5,2);r('#f8e060',x+3,y-8,1,2)}
 else if(i===6){r('#181020',x,y+2,3,3);r('#181020',x+4,y+2,3,3);r('#181020',x+2,y+2,3,1);r('#ffffff',x+1,y+2,1,1);r('#ffffff',x+5,y+2,1,1)}
 else if(i===7){r(k,x+1,y-5,6,5);r('#f8d030',x+2,y-4,4,3);r('#181020',x+3,y-4,1,3);r('#ffffff',x+1,y-7,2,2);r('#ffffff',x+5,y-7,2,2)}
 else if(i===8){r(k,x-1,y-4,3,4);r('#f8f0d8',x,y-3,1,3);r(k,x+5,y-4,3,4);r('#f8f0d8',x+6,y-3,1,3)}
 else if(i===9){r(k,x,y-4,7,4);r('#c04848',x+1,y-3,5,2);r(k,x+4,y-1,5,2);r('#a03030',x+5,y-1,3,1)}
 else if(i===11){r(k,x,y-4,7,4);r('#ffffff',x+1,y-3,5,2);r('#2a6ad0',x+1,y-1,5,1);r(k,x+3,y-5,2,1);r('#e83040',x+3,y-4,1,1)}
 else if(i===10){r(k,x+1,y-5,1,5);r(k,x+5,y-5,1,5);r('#58c048',x,y-6,2,2);r('#58c048',x+5,y-6,2,2)}
 else if(i===5){r(k,x,y-5,7,6);r('#f8d030',x+1,y-3,5,3);r('#f8d030',x+1,y-4,1,1);r('#f8d030',x+3,y-4,1,1);r('#f8d030',x+5,y-4,1,1);r('#e83040',x+3,y-2,1,1)}}
function drawBud(b){const T=TYPES[b.type],gx=Math.round(b.x-ox)-3,gy=Math.round(b.y-oy);
 r('rgba(0,0,0,.28)',gx+1,gy,5,2);
 const hop=b.mv?((time*10+b.a*3)|0)%2:0,x=gx,y=gy-7-Math.round(b.z)-hop-(b.cheer>0?Math.round(Math.abs(Math.sin(b.cheer*11))*4):0);
 if(b.st==='idle'){g.globalAlpha=.22+.12*Math.sin(time*4+b.a);g.fillStyle=T.l;g.beginPath();g.arc(x+3.5,y+3,8+Math.sin(time*4+b.a),0,7);g.fill();g.globalAlpha=1}
 flSeed=(b.a*9)|0;r('#2c6030',x+3,y-2,1,2);stemTop(x+3,y-2,b.stage);
 if(b.star){r('#b07808',x+5,y-7,3,3);r('#f8e060',x+6,y-8,1,5);r('#f8e060',x+4,y-6,5,1);if(((time*4+b.a)|0)%2)r('#ffffff',x+6,y-6,1,1)}
 if(b.type===1){r(T.d,x,y,7,7)}else if(b.type===2){r(T.d,x+2,y-1,3,1);r(T.d,x+1,y,5,7);r(T.d,x,y+2,7,4)}else{r(T.d,x+1,y,5,7);r(T.d,x,y+1,7,5)}
 r(T.c,x+1,y+1,5,5);r(T.l,x+1,y+1,2,1);
 if(b.type===3){r(T.d,x+1,y+5,5,1);const w=((time*14+b.a)|0)%2;r('#ffffff',x-1,y+1+w,1,2);r('#ffffff',x+7,y+1+w,1,2)}
 if(b.type===4){r(T.d,x-2,y+1,2,3);r(T.c,x-1,y+2,1,1);r(T.d,x+7,y+1,2,3);r(T.c,x+7,y+2,1,1)}
 if(b.type===5){r('#ffffff',x+3,y+1,1,1);r('#ffffff',x+5,y+5,1,1);r('#ffffff',x+1,y+5,1,1)}
 if(b.st==='stun'){r('#181020',x+1,y+3,2,1);r('#181020',x+4,y+3,2,1)}else{const ex=b.fx>0?1:0;r('#181020',x+1+ex,y+3,1,2);r('#181020',x+4+ex,y+3,1,2)}
 if(b.st==='idle'&&((time*2+b.x)|0)%2)r('#ffffff',x+6,y-5,1,1);
 if(b.hat)hatArt(b.hat,x,y);
}
function drawSprout(s){const x=Math.round(s.x-ox),y=Math.round(s.y-oy),T=TYPES[s.type],st=stageOf(s);
 r('#5a3820',x-3,y,7,2);r(T.d,x-2,y-2,5,2);r(T.c,x-1,y-2,3,1);r('#2c6030',x,y-5,1,3);flSeed=s.x|0;stemTop(x,y-5,st);
 if(s.age<.5)r('#ffffff',x-1,y-8,3,1);}
const FCOL=[['#ffffff','#f8d040'],['#f85888','#f8a0c8'],['#f8c020','#805018'],['#a8c8ff','#ffffff']];
function flowerHead(k,x,y){const c=FCOL[k];
 if(k===0){r(c[0],x-2,y-3,5,3);r(c[0],x-1,y-4,3,5);r(c[1],x,y-2,1,1)}
 else if(k===1){r(c[0],x-2,y-4,5,4);r(c[0],x-2,y-5,1,1);r(c[0],x,y-5,1,1);r(c[0],x+2,y-5,1,1);r(c[1],x-1,y-4,1,3)}
 else if(k===2){r(c[0],x-3,y-5,7,5);r(c[0],x-2,y-6,5,7);r(c[1],x-1,y-4,3,3)}
 else{r('rgba(168,200,255,.35)',x-4,y-7,9,9);r(c[0],x,y-6,1,7);r(c[0],x-1,y-5,3,5);r(c[0],x-2,y-4,5,3);r(c[1],x,y-3,1,1)}}
function drawSign(){const x=SIGN.x-ox,y=SIGN.y-oy;r('rgba(0,0,0,.25)',x-5,y+1,10,2);r('#583018',x-1,y-6,2,8);r('#583018',x-7,y-16,14,11);r('#c89050',x-6,y-15,12,9);flowerHead(Math.min(gard.seed,seedsOpen()-1),x,y-8);}
let noGard=false;
function drawBed(p){const x=Math.round(p.x-ox),y=Math.round(p.y-oy)+2,h=(p.flower===2?[0,3,7,10,12]:[0,3,6,8,9])[p.st],c=FCOL[p.flower];
 if(p.st===0){r('#6e4428',x-4,y-2,8,3);r('#a87850',x-2,y-3,4,1);if(!p.on.length&&noGard){const by=y-13+Math.round(Math.sin(time*5+p.x)*2);r('#181020',x-3,by-1,7,7);r('#f8e060',x-2,by,5,5);r('#281c30',x,by+1,1,3);r('#281c30',x-1,by+2,3,1)}}
 else{r('#2c8030',x,y-h,1,h);if(p.st>=2){r('#58c048',x-2,y-3,2,1);r('#58c048',x+1,y-4,2,1)}
  if(p.st===3)r(c[0],x-1,y-h-2,3,2);
  if(p.st===4){flowerHead(p.flower,x,y-h);if(((time*3+p.x)|0)%3===0)r('#ffffff',x+3,y-h-6,1,1)}
  else if(p.dry&&((time*2)|0)%2){r('#181020',x+3,y-h-8,5,6);r('#60b8f8',x+4,y-h-6,3,3);r('#60b8f8',x+5,y-h-7,1,1);r('#e0f8ff',x+4,y-h-5,1,1)}}
 if(p.on.length){r('#181020',x-6,y+3,12,3);r('#a8f080',x-5,y+4,Math.round(10*Math.min(1,p.prog/1.5)),1)}}
function drawBasket(){const x=46*16-ox,y=7*16+12-oy;r('rgba(0,0,0,.25)',x-6,y+1,12,2);r('#583018',x-6,y-5,12,7);r('#b07840',x-5,y-4,10,5);r('#805030',x-5,y-2,10,1);r('#583018',x-5,y-10,1,5);r('#583018',x+4,y-10,1,5);r('#583018',x-5,y-11,10,1);
 if(gard.basket>0){r('#f8a0c8',x-4,y-7,3,3);r('#f8d040',x-1,y-8,3,3);r('#a070e8',x+2,y-7,3,3);const s='+'+gard.basket;if(state==='play'||state==='talk')text(s,x-tw(s,2)/2,y-24,2,'#f8c8e0')}}
function drawBerry(x,y,s,c,cd,cl){x=Math.round(x);y=Math.round(y);r('rgba(0,0,0,.25)',x-2*s,y,4*s,2);const t=y-6*s;
 r(cd,x-2*s,t,4*s,6*s);r(cd,x-3*s,t+s,6*s,4*s);r(c,x-2*s,t+s,4*s,4*s);r(cl,x-2*s,t+s,s,s);r('#48a040',x-s,t-s,2*s,s);r('#48a040',x,t-2*s,s,s);}
function drawItem(it){const x=it.x-ox,y=it.y-oy-(it.on.length&&str(it)>=it.w?2+Math.round(Math.sin(time*8)):0);
 if(it.sub==='berry')drawBerry(x,y+3,1,'#e83860','#901838','#f8a8b8');
 else if(it.sub==='big')drawBerry(x,y+5,2,'#f0a020','#985808','#f8e088');
 else if(it.sub==='husk'){drawBerry(x,y+4,1,'#9070b8','#483060','#c0a8e0');r('#181020',Math.round(x)-2,Math.round(y)-1,1,1);r('#181020',Math.round(x)+1,Math.round(y)-1,1,1)}
 else if(it.sub==='nectar'){const X=Math.round(x),Y=Math.round(y)+4,b=Math.round(Math.sin(time*3+it.x));r('rgba(0,0,0,.25)',X-4,Y,8,2);g.fillStyle='rgba(248,224,96,'+(.16+.08*Math.sin(time*4)).toFixed(2)+')';g.beginPath();g.arc(X+.5,Y-12,10,0,7);g.fill();
  r('#2c8030',X,Y-9,1,9);r('#58c048',X-3,Y-4,3,1);r('#58c048',X+1,Y-6,3,1);r('#b05818',X-4,Y-17+b,9,8);r('#f8a040',X-3,Y-16+b,7,6);r('#f8d040',X-3,Y-16+b,3,2);r('#b05818',X-2,Y-10+b,1,2);r('#b05818',X+2,Y-10+b,1,2);
  const d=(time*1.2+it.x)%1;r('#fff8a0',X,Y-9+b+Math.round(d*4),1,2);r('#ffffff',X-2,Y-15+b,1,1)}
 else if(it.sub==='pear'){const X=Math.round(x),Y=Math.round(y)+7,ws=[4,6,6,8,10,12,12,12,10,8];r('rgba(0,0,0,.25)',X-6,Y,12,3);ws.forEach((w,i)=>r('#906008',X-w/2-1,Y-10+i,w+2,1));ws.forEach((w,i)=>{r('#f8c828',X-w/2,Y-10+i,w,1);r('#fff088',X-w/2,Y-10+i,Math.max(1,(w/3)|0),1)});
  r('#583018',X,Y-13,1,3);r('#58c048',X+1,Y-13,3,2);if(((time*3)|0)%2)r('#ffffff',X+5,Y-12,1,1)}
 else if(it.sub==='lens')lensArt(Math.round(x),Math.round(y)+5);
 else if(it.sub==='key'){const X=Math.round(x),Y=Math.round(y)+4;r('rgba(0,0,0,.25)',X-5,Y,10,2);keyArt(X,Y-6);if(((time*3)|0)%2){r('#ffffff',X+5,Y-13,1,3);r('#ffffff',X+4,Y-12,3,1)}}
 else if(it.sub==='trs'){const X=Math.round(x),Y=Math.round(y)+2;r('rgba(0,0,0,.25)',X-4,Y+3,8,2);trArt(it.tri|0,X,Y-3);if(((time*3)|0)%2){r('#ffffff',X+5,Y-10,1,3);r('#ffffff',X+4,Y-9,3,1)}}
 else{const X=Math.round(x),Y=Math.round(y)+5;r('rgba(0,0,0,.25)',X-4,Y,8,2);const ws=[2,4,6,8,8,6,6,4,4,2,2];
  ws.forEach((w,i)=>r('#906008',X-w/2-1,Y-12+i,w+2,1));ws.forEach((w,i)=>{r('#f8d030',X-w/2,Y-12+i,w,1);r('#fff8a0',X-w/2,Y-12+i,Math.max(1,w/2-1),1)});
  if(((time*3)|0)%2){r('#ffffff',X+4,Y-13,1,3);r('#ffffff',X+3,Y-12,3,1)}}
 const s=str(it);if((it.on.length||it.w>1)&&(state==='play'||state==='talk')){const t=s+'/'+it.w;text(t,Math.round(x)-tw(t,2)/2,Math.round(y)-(it.sub==='berry'?19:it.sub==='big'?24:it.sub==='pear'||it.sub==='lens'?27:23),2,s>=it.w?'#a8f080':it.on.length?'#f8a060':'#ffffff');}}
function drawFoe(e){const x=Math.round(e.x-ox),y=Math.round(e.y-oy),sh=e.st==='wind'?Math.round(Math.sin(time*60)):0;
 if(e.boss){r('rgba(0,0,0,.28)',x-13,y+3,26,4);g.drawImage(e.face>0?BO.r:BO.l,x-16+sh,y-17,32,22)}
 else{r('rgba(0,0,0,.28)',x-6,y+2,12,3);g.drawImage(e.face>0?GR.r:GR.l,x-8+sh,y-8+(((time*4+e.hx)|0)%2))}
 if(e.st==='wind')text('!',x-2,y-(e.boss?34:24),3,'#f84848');else if(e.boss&&!e.on.length)text('z',x+12,y-30-((time*3)|0)%5,2,'#b0c8f8');
 if(e.hp<e.max){const w=e.boss?28:14,t=y-(e.boss?21:11);r('#181020',x-w/2-1,t-1,w+2,4);r(e.boss?'#f8e060':'#f84848',x-w/2,t,Math.max(0,Math.round(w*e.hp/e.max)),2)}}
function bugArt(sp,x,y,fl){switch(sp){
 case 0:r('#181020',x-2,y-3,5,4);r('#e83030',x-1,y-3,3,3);r('#181020',x,y-3,1,3);r('#181020',x-1,y-2,1,1);break;
 case 1:r('#c8b080',x-3,y-1,6,1);r('#c8b080',x+2,y-3,1,2);r('#604020',x-3,y-5,4,4);r('#c08850',x-2,y-4,2,2);break;
 case 2:r('#181020',x,y-3,1,4);if(fl){r('#f8f8ff',x-3,y-4,3,2);r('#f8f8ff',x+1,y-4,3,2);r('#f8a0c8',x-2,y-2,2,2);r('#f8a0c8',x+1,y-2,2,2)}else{r('#f8f8ff',x-1,y-4,1,4);r('#f8f8ff',x+1,y-4,1,4)}break;
 case 3:r('#108898',x-3,y-1,7,1);r('#20d0e0',x-2,y-1,5,1);r('#181020',x+3,y-1,1,1);r('#d0f8ff',x-1,y-(fl?3:2),3,1);r('#d0f8ff',x-1,y+(fl?1:0),3,1);break;
 case 4:r('rgba(240,255,120,.3)',x-3,y-3,6,7);r('#403820',x-1,y-2,2,2);r(fl?'#f8ff80':'#c8e040',x-1,y,2,2);break;
 case 5:r('#181020',x-3,y-4,6,5);r('#f8d030',x-2,y-4,4,4);r('#fff8a0',x-2,y-4,2,1);r('#181020',x,y-4,1,4);break;
 case 6:r('#181020',x-3,y-3,6,4);r('#f8d030',x-2,y-3,1,4);r('#f8d030',x,y-3,1,4);r('#f8d030',x+2,y-3,1,3);r('#e0f8ff',x-2,y-(fl?5:4),4,1);break;
 case 7:r('#801818',x-3,y-3,7,3);r('#e85040',x-2,y-3,5,2);r('#e85040',x-5,y-5+(fl?1:0),2,2);r('#e85040',x+4,y-5+(fl?0:1),2,2);r('#181020',x-1,y-4,1,1);r('#181020',x+1,y-4,1,1);break;
 case 8:r('#403848',x,y-3,1,4);if(fl){r('#b0a8c0',x-3,y-4,3,3);r('#b0a8c0',x+1,y-4,3,3);r('#e8e0f0',x-2,y-3,1,1);r('#e8e0f0',x+2,y-3,1,1)}else{r('#b0a8c0',x-1,y-4,1,3);r('#b0a8c0',x+1,y-4,1,3)}break;
 case 9:{const h=fl?1:0;r('#286028',x-3,y-3-h,7,4);r('#58c048',x-2,y-3-h,5,3);r('#ffffff',x-3,y-5-h,2,2);r('#ffffff',x+1,y-5-h,2,2);r('#181020',x-2,y-5-h,1,1);r('#181020',x+2,y-5-h,1,1);break}}}
function drawBug(q){if(q.hid)return;const s=BUGS[q.sp];let x=Math.round(q.x-ox),y=Math.round(q.y-oy);
 if(s.fly){r('rgba(0,0,0,.2)',x-1,y,3,1);y-=7+Math.round(Math.sin(time*5+q.hx))}bugArt(q.sp,x,y,((time*12)|0)%2);}
function drawDog(d){const x=Math.round(d.x-ox),y=Math.round(d.y-oy),left=d.fx<0,fr=d.mv?((time*9)|0)%2:0,hop=d.mv&&fr?1:0,sit=d.st==='sit'?1:0;
 r('rgba(0,0,0,.3)',x-8,y+1,17,2);const X=x-10,Y=y-12-hop+sit,ears=d.st==='sit',w=ears?(left?LOU.ew:LOU.ewr):(left?LOU.w:LOU.wr);
 g.drawImage(w,X-1,Y);g.drawImage(w,X+1,Y);g.drawImage(w,X,Y-1);g.drawImage(w,X,Y+1);g.drawImage(ears?(left?LOU.e:LOU.er):(left?LOU.l:LOU.r)[fr],X,Y);
 if(BAN){r(BAN,left?X+7:X+10,Y+8,3,2);r(BAN,left?X+8:X+11,Y+10,1,1)}
 if(((time*(d.st==='sit'?12:5))|0)%2)r('#fff0d8',left?X+16:X+3,Y,1,1);
 if(d.st==='sit'){r('#f85888',left?X+4:X+14,Y+8,2,2)}
 if(d.st==='dig')r('#a87850',left?X-2:X+20,Y+10+hop,2,2);
 if(d.say&&d.say.t>0){const s=d.say.s,fz=SCW<W?1:2,w2=tw(s,fz)+8,bx=Math.max(2,Math.min(SCW-w2-2,Math.round(x-w2/2)));r('#181020',bx-1,Y-19,w2+2,16);r('#ffffff',bx,Y-18,w2,14);r('#181020',x-1,Y-3,3,2);r('#ffffff',x,Y-4,1,2);text(s,bx+4,Y-(fz===1?16:17),fz,'#281c30',null)}
 else if(d.alert>0)text('!',x-2,Y-15,3,'#f8e060');
 else if(d.pet){const by=Y-14+(((time*3)|0)%2);r('#181020',x-6,by-1,13,11);r('#ffffff',x-5,by,11,9);r('#f85888',x-3,by+2,2,2);r('#f85888',x+1,by+2,2,2);r('#f85888',x-3,by+3,6,2);r('#f85888',x-2,by+5,4,1);r('#f85888',x-1,by+6,2,1)}}
function drawNPC(n){const x=Math.round(n.x-ox),y=Math.round(n.y-oy);r('rgba(0,0,0,.28)',x-4,y+3,8,2);g.drawImage(n.spr,x-6,y-10-(((time*1.5+n.x)|0)%2));
 const m=npcMark(n);if(n.say&&n.say.t>0&&state==='play'){const s=n.say.s,w2=tw(s,1)+8,bx=Math.max(2,Math.min(SCW-w2-2,Math.round(x-w2/2)));r('#181020',bx-1,y-29,w2+2,16);r('#ffffff',bx,y-28,w2,14);r('#181020',x-1,y-13,3,2);r('#ffffff',x,y-14,1,2);text(s,bx+4,y-26,1,'#281c30',null)}
  else if(m&&state==='play'&&((time*3)|0)%3)text('!',x-2,y-27,3,m===2?'#a8f080':'#f8e060');}
function drawPlayer(){const x=Math.round(P.x-ox),y=Math.round(P.y-oy);r('rgba(0,0,0,.28)',x-4,y+3,8,2);
 const s=Math.abs(P.dy)>=Math.abs(P.dx)?(P.dy<0?SP.pu:SP.pd):(P.dx>0?SP.pr:SP.pl),bob=P.mv?((P.anim*8)|0)%2:0;
 g.drawImage(s,x-6,y-10-bob-(P.pluck>0?2:0));}
function drawHouse(){const X=32*16-ox,Y=14*16+2-oy,k='#383048';
 r('rgba(0,0,0,.25)',X+1,Y+45,47,3);r(k,X+33,Y+1,8,13);r('#888098',X+34,Y+2,6,12);r('#b0a8c0',X+34,Y+2,6,2);
 r(k,X+2,Y+18,44,29);r('#f0e0c0',X+3,Y+19,42,27);r('#d8c098',X+3,Y+41,42,5);
 for(let i=0;i<9;i++){r(k,X-2+i*2.5,Y+18-i*2,52-i*5,3);r(i%2?'#b84038':'#d05848',X-1+i*2.5,Y+18-i*2,50-i*5,2)}
 for(let i=0;i<3;i++){const u=(time*.35+i/3)%1;r('rgba(240,240,248,'+(.55*(1-u)).toFixed(2)+')',X+35+Math.round(Math.sin(time*1.5+i*2)*2+u*4),Y-2-Math.round(u*16),3+((u*2)|0),3+((u*2)|0))}
 r(k,X+18,Y+29,12,18);r('#805030',X+19,Y+30,10,16);r('#a87048',X+20,Y+31,4,14);r('#f8e060',X+26,Y+38,2,2);
 [6,33].forEach(wx=>{r(k,X+wx,Y+25,10,10);r(((time*.7+wx)|0)%5?'#88d0f8':'#f8e8a0',X+wx+1,Y+26,8,8);r(k,X+wx+4,Y+26,1,8);r(k,X+wx+1,Y+29,8,1);r('#58c048',X+wx,Y+35,10,2);r('#f8a0c8',X+wx+1,Y+34,2,2);r('#f8e060',X+wx+5,Y+34,2,2)});
 const n=Math.min(8,homeTotal()),sx=ox,sy=oy;let k2=0;for(let t=0;t<NT&&k2<n;t++)for(let j=0;j<home.res[t]&&k2<n;j++,k2++){const side=k2%2?31+((k2/2)|0)*5:3+((k2/2)|0)*5;drawBud({x:32*16+side+3,y:17*16+3+(k2%3),type:t,stage:2,z:Math.max(0,Math.sin(time*3+k2*2))*2,mv:false,fx:k2%2?-1:1,st:'follow',a:k2,star:false,hat:meta.eq.hat})}}
function drawPost(z){const p=postXY(z),x=p.x-ox,y=p.y-oy;r('rgba(0,0,0,.25)',x-5,y+1,10,2);r('#383048',x-2,y-17,4,19);r('#805030',x-1,y-16,2,17);r('#383048',x-9,y-16,15,6);r('#e8c888',x-8,y-15,13,4);r('#383048',x-5,y-9,15,6);r('#c89050',x-4,y-8,13,4);r('#383048',x-8,y-14,1,2);r('#383048',x+7,y-7,1,2);r('#58c048',x-2,y-19,4,2);r('#383048',x+3,y-11,5,6);r(dayT/DAYLEN>.6?(((time*4)|0)%2?'#fff8a0':'#f8e060'):'#8890a8',x+4,y-10,3,4)}
function trArt(i,x,y){const c=TRS[i][1],k='#181020',m=i%4;
 if(m===0){r(k,x-3,y-4,7,8);r(c,x-2,y-3,5,6)}else if(m===1){r(k,x-1,y-5,3,10);r(k,x-3,y-3,7,6);r(c,x,y-4,1,8);r(c,x-2,y-2,5,4)}
 else if(m===2){r(k,x-4,y-3,9,6);r(k,x-3,y-4,7,8);r(c,x-3,y-2,7,4);r(c,x-2,y-3,5,6)}else{r(k,x-1,y-5,3,10);r(k,x-4,y-2,9,4);r(c,x,y-4,1,8);r(c,x-3,y-1,7,2);r(c,x-1,y-2,3,4)}
 r('#ffffff',x-1,y-2,1,1);}
function drawSpark(){const q=run.spark,x=q.x-ox,y=q.y-oy,p=((time*5)|0)%4;r('#6e4428',x-4,y,8,2);r('#a87850',x-2,y-1,4,1);const yy=y-7-(p===1?1:0);g.fillStyle='rgba(248,224,96,'+(.18+.14*Math.sin(time*5)).toFixed(2)+')';g.beginPath();g.arc(x+.5,yy+.5,9,0,7);g.fill();r('#f8e060',x-1,yy-4,3,9);r('#f8e060',x-4,yy-1,9,3);if(p<2){r('#ffffff',x-1,yy-1,3,3)}else r('#ffffff',x,yy,1,1);r('#fff8a0',x+5,yy-5+(p%2),1,1);r('#fff8a0',x-6,yy+2-(p%2),1,1);
 if(q.hp<DIGHP){r('#181020',x-7,y+4,14,4);r('#f8d030',x-6,y+5,Math.round(12*Math.max(0,1-q.hp/DIGHP)),2)}}
function drawSeed(q){if(q.t<0)return;const t=Math.min(1,q.t),x=Math.round(HX+(q.tx-HX)*t-ox),gy=HY-8+(q.ty-HY+8)*t,y=Math.round(gy-Math.sin(Math.PI*t)*26-(1-t)*22-oy),T=TYPES[q.type];r('rgba(0,0,0,.22)',x-1,Math.round(gy-oy),3,1);r('#181020',x-2,y-2,5,5);r(T.c,x-1,y-1,3,3);r(T.l,x-1,y-1,1,1)}
function drawHome(){c3HomeDraw()}
const THORN={x:398,y:316};
function drawThorn(){const x=THORN.x-ox,y=THORN.y-oy,b=((time*1.2)|0)%2;r('rgba(0,0,0,.28)',x-13,y+1,26,4);g.drawImage(BO.r,x-16,y-20+b,32,22);if(dayT/DAYLEN>.6)text('z',x+14,y-30-((time*3)|0)%5,2,'#b0c8f8')}
function drawHearth(){const x=Math.round(HX-ox),y=Math.round(HY-oy),lit=shards/4,fl=Math.sin(time*9)>0?1:0;
 {const rr=18+shards*8+fl,gr=g.createRadialGradient(x,y-24,2,x,y-24,rr);gr.addColorStop(0,'rgba(255,232,130,'+(.20+lit*.22).toFixed(2)+')');gr.addColorStop(.6,'rgba(255,224,110,'+(.08+lit*.12).toFixed(2)+')');gr.addColorStop(1,'rgba(255,224,110,0)');g.fillStyle=gr;g.fillRect(x-rr,y-24-rr,rr*2,rr*2)}
 r('#383048',x-10,y-3,20,9);r('#888098',x-9,y-2,18,7);r('#b0a8c0',x-9,y-2,18,1);
 for(let i=0;i<4;i++)r(i<shards?'#f8d030':'#504860',x-7+i*4,y+1,2,2);
 r('#382818',x-2,y-18,4,16);r('#684830',x-1,y-18,2,16);
 r('#282038',x-7,y-32,14,14);r(shards?'#f8e060':'#705838',x-5,y-30,10,10);r(shards?'#fff8c0':'#907048',x-2+fl,y-27,3,5);r('#f08030',x-1,y-23,2,2);
 r('#782828',x-9,y-35,18,3);r('#c04848',x-9,y-35,18,2);r('#c04848',x-5,y-38,10,3);r('#f07070',x-4,y-38,3,1);}
function drawWorld(){const u=UIX;g.save();g.translate(-u,0);UIX=0;try{drawWorld0()}finally{g.restore();UIX=u}}
function drawWorld0(){
 ox=Math.round(cam.x);oy=Math.round(cam.y);if(inHome){drawHome();return}g.save();g.scale(Z,Z);SCW=VW;const wf=((time*2)|0)%2;
 if(bakeDirty||!BG){bake(bakeDirty===true||!BG?null:bakeDirty);bakeDirty=false}
 const bsx=Math.max(0,ox),bsy=Math.max(0,oy),bsw=Math.min(VW+1,MW*16-bsx),bsh=Math.min(Math.ceil(H/Z)+1,MH*16-bsy);
 g.drawImage(BG[wf],bsx,bsy,bsw,bsh,bsx-ox,bsy-oy,bsw,bsh);drawClouds();
 {const mx=894-ox,my=30-oy;if(mx>-60&&mx<VW+10&&my>-20&&my<VH+10)for(let k=0;k<7;k++){const u=(time*.9+k*.37)%1;r('rgba(255,255,255,'+(.55*(1-u)).toFixed(2)+')',Math.round(mx+((k*17)%44)+Math.sin(time*2+k)*2),Math.round(my+2-u*9),2,2)}}
 for(const br of gates)if(br.sub===3&&br.alive){const X=br.tiles[0][0]*16-ox,Y=br.tiles[0][1]*16-oy;if(X<-40||X>VW+8||Y<-40||Y>VH+40)continue;bridgeArt(r,X,Y,Math.floor((1-br.hp/br.max)*8),false);if(!br.on.length){const y=Y+2+Math.round(Math.sin(time*3)*1.5);r('#181020',X+10,y-2,13,11);r('#f8f0d8',X+11,y-1,11,9);r('#583018',X+12,y+1,9,2);r('#c89050',X+12,y+1,8,1);r('#583018',X+12,y+5,9,2);r('#c89050',X+12,y+5,8,1);r('#181020',X+15,y+9,3,1);r('#181020',X+16,y+10,1,1)}}
 if(run.hum)drawMtnDoor();
 for(const ga of gates)if(ga.alive){if(ga.sub===4)drawSunDoor(ga);if(ga.sub<3)ga.tiles.forEach(([tx,ty])=>{const jx=ga.on.length?Math.round(Math.sin(time*40+tx)):0;g.drawImage(TL.gate[ga.sub],tx*16-ox+jx,ty*16-oy)});
  if(ga.hp<ga.max){const x=Math.round(ga.x-ox),y=Math.round(ga.y-oy)-14;r('#181020',x-11,y-1,22,4);r('#f8d030',x-10,y,Math.round(20*ga.hp/ga.max),2)}}
 for(const ga of gates)if(ga.alive&&ga.sub<2){const T=TYPES[ga.sub],x=Math.round(ga.x-ox)-3,y=Math.round(ga.y-oy)-24+Math.round(Math.sin(time*3)*1.5);r('#181020',x-2,y-2,11,11);r('#f8f0d8',x-1,y-1,9,9);r(T.d,x,y,7,7);r(T.c,x+1,y+1,5,5);r('#181020',x+2,y+3,1,2);r('#181020',x+4,y+3,1,2);r('#181020',x+2,y+9,3,1);r('#181020',x+3,y+10,1,1)}
 LO.pet=petOK&&state==='play';
 const L=[],vh=Math.ceil(H/Z),see=(q,m=28)=>q.x>ox-m&&q.x<ox+VW+m&&q.y>oy-m&&q.y<oy+vh+m+16; /* only what is on screen (and a little round it) is drawn */
 for(const s of sprouts)if(see(s,12))L.push([s.y,drawSprout,s]);for(const q of seeds)L.push([q.ty,drawSeed,q]);for(const q of wbuds)if(!q.hid&&see(q))L.push([q.y,drawWbud,q]);if(see(KEEP,40))L.push([KEEP.y,drawKeep]);L.push([NLIGHT.y,drawNLight]);if(vanHere())L.push([VAN.y,drawVan2D]);if(LOUM){LOUM.sn.forEach(q=>{if(!q.got&&see(q,12))L.push([q.y,drawSnack,q])});L.push([LOUM.sq.y,drawSquirrel,LOUM.sq])}GLIM.forEach((q,i)=>{if(!(run.gl&&run.gl[i])&&see(q,12))L.push([q.y,drawGlim,q])});if(run.seen&&run.seen['NORTH COAST'])L.push([BESS.y,drawBessie]);for(const it of items)if(it.alive&&see(it,34))L.push([it.y+1,drawItem,it]);
 for(const e of foes)if(e.alive&&see(e,40))L.push([e.y,drawFoe,e]);for(const b of buds)if(see(b,22))L.push([b.y+(b.st==='fight'?4:0),drawBud,b]);
 for(const q of bugs)if(q.alive&&see(q,20))L.push([q.y,drawBug,q]);for(const n of npcs)if(see(n,90))L.push([n.y,drawNPC,n]);
 if(gard.open){noGard=!buds.some(b=>b.gard);if(ox+VW>620&&ox<850&&oy<190){for(const p of plots)L.push([p.y-2,drawBed,p]);L.push([7*16+12,drawBasket]);L.push([SIGN.y,drawSign])}}
 if(run.boss&&see(THORN,60))L.push([THORN.y,drawThorn]);pjDrawList(L);if(run.spark)L.push([run.spark.y,drawSpark]);if(see({x:33*16,y:16*16},110))L.push([17*16-3,drawHouse]);for(const z of PZ){const q=postXY(z);if(see(q,30))L.push([q.y,drawPost,z])}L.push([LO.y+12,drawDog,LO]);L.push([P.y,drawPlayer]);if(see({x:HX,y:HY},90))L.push([HY,drawHearth]);
 L.sort((a,b)=>a[0]-b[0]);for(const d of L)d[1](d[2]);
 g.drawImage(OVR,bsx,bsy,bsw,bsh,bsx-ox,bsy-oy,bsw,bsh);{const j=coastGate('jobsite');if(j&&j.alive)drawJobsite(j)}
 if(state==='play'&&d2(P,DOOR.x,DOOR.y+8)<34*34){const x=Math.round(DOOR.x-ox),y=Math.round(DOOR.y-oy)-30+Math.round(Math.sin(time*5)*1.5);r('#181020',x-5,y+3,11,4);r('#181020',x-3,y+1,7,2);r('#181020',x-1,y-1,3,2);r('#181020',x-2,y+7,5,5);r('#f8e060',x-3,y+4,7,2);r('#f8e060',x-1,y+2,3,2);r('#f8e060',x,y,1,2);r('#f8e060',x-1,y+6,3,5)}
 for(const p of parts){const x=Math.round(p.x-ox),y=Math.round(p.y-oy);
  if(p.gh===2){r(p.c,x-2,y-1,2,2);r(p.c,x+1,y-1,2,2);r(p.c,x-2,y,5,2);r(p.c,x-1,y+2,3,1);r(p.c,x,y+3,1,1)}
  else if(p.gh===3){r(p.c,x,y-2,1,5);r(p.c,x-2,y,5,1);r('#f8e060',x,y,1,1)}else if(p.gh===4){r(p.c,x-1,y-1,3,3);r('#ffffff',x-1,y-1,1,1)}else r(p.c,x,y,2,2)}
 if(state==='play'){const x=Math.round(cur.x-ox),y=Math.round(cur.y-oy),c=TYPES[sel].l,q=4+(((time*4)|0)%2);if(needT>=0){const s='NEEDS '+TYPES[needT].n+'S';text(s,Math.round(x-tw(s)/2),y+9,2,TYPES[needT].l)}
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{r('#181020',x+a*q-1,y+b*q-1,3,3);r(c,x+a*q,y+b*q,1,1);r(c,x+a*q-a,y+b*q,1,1);r(c,x+a*q,y+b*q-b,1,1)});
  if(wr>0)for(let i=0;i<16;i++){const a=i/16*6.283+time*5;r(i%2?'#ffffff':'#f8e060',Math.round(x+Math.cos(a)*wr),Math.round(y+Math.sin(a)*wr),2,2)}}
 drawAmb();
 g.restore();SCW=TVW;drawNight();drawRain();drawFloats();
}
function box(x,y,w,h,c='rgba(24,16,32,.82)'){r(c,x,y,w,h);}
const wrapHint=s=>wrapPx(s,TVW-16,1).slice(0,3);
function drawHUD(){
 const HL=()=>{g.save();g.translate(-UX,0)},HR=()=>{g.save();g.translate(UX,0)},HE=()=>g.restore(); /* TV: corners of the screen, not of the 240 column */
 HL();const ds='DAY '+day,dw=tw(ds);box(2,2,dw+66,15);text(ds,5,3,2,'#fff8c0');
 const bx=dw+10,bw=52,f=Math.min(1,dayT/DAYLEN);r('#504860',bx,8,bw,3);r('#f8d030',bx,8,Math.round(bw*(1-f)),3);const sx=bx+Math.round((bw-5)*f);r('#181020',sx-1,5,7,9);r(f>.8?'#f8a060':'#fff080',sx,6,5,7);
 if(tod.fed){const fx=dw+70;box(fx,2,24,15,'rgba(40,90,50,.85)');text('FED',fx+3,5,1,'#e0ffd0',null)}HE();
 HR();const ss=shards+' / 4',sw=tw(ss);box(W-sw-18,2,sw+16,15);r('#906008',W-sw-15,5,6,8);r('#f8d030',W-sw-14,4,4,10);r('#fff8a0',W-sw-14,5,1,5);text(ss,W-sw-5,3,2,'#fff8c0');HE();
 let x=2;const y=H-17;HL();
 for(let t=0;t<NT;t++){if(!found[t])continue;const n=String(squad.filter(b=>b.type===t).length),T=TYPES[t],on=t===sel,w=16+tw(n);
  r(on?'#f8e060':'rgba(24,16,32,.82)',x,y,w+2,15);if(on)r('#281c30',x+1,y+1,w,13);
  r(T.d,x+3,y+4,7,7);r(T.c,x+4,y+5,5,5);r(T.l,x+4,y+5,2,1);r('#181020',x+5,y+7,1,2);r('#181020',x+7,y+7,1,2);
  text(n,x+13,y+1,2,on?'#ffffff':'#b0a8c0',null);x+=w+4;}HE();
 if(zoneT>0&&state==='play'&&!inHome){const a=Math.min(1,zoneT*2,(2.2-zoneT)*4);const zn=zName(zone),zw=tw(zn,3)+22,zy=Math.round(H*.33); /* below the arrow's box and the garden's strip, which it used to sit on */g.globalAlpha=a;r('rgba(24,16,32,.82)',Math.round((W-zw)/2),zy-3,zw,21);r('#f8e060',Math.round((W-zw)/2),zy+16,zw,2);ctext(zn,zy,3,'#fff8c0','#403010');g.globalAlpha=1}
 HR();const tot=buds.filter(b=>!b.gard).length+' / '+capNow(),tw2=tw(tot);box(W-tw2-8,y,tw2+6,15);text(tot,W-tw2-5,y+1,2,'#c8f0a0');HE();
 let my=20;
 if(LOUM){const M=LOUM,s2="LOUIE'S MORNING   "+Math.max(0,Math.ceil(M.t))+'   SNACKS '+M.got+' / 6',w=tw(s2)+12;box(Math.round((W-w)/2),my,w,15,'rgba(24,16,32,.88)');r('#f8a060',Math.round((W-w)/2),my,3,15);ctext(s2,my+1,2,'#ffffff');my+=17;HL();const zx=Math.round((P.x-ox)*Z),zy=Math.round((P.y-oy)*Z);text('z',zx+6,zy-24-((time*4)|0)%4,2,'#b0c8f8');text('Z',zx+12,zy-34-((time*4)|0)%4,2,'#b0c8f8');HE()}
 else if(OBJ&&!inHome){const w=tw(OBJ.text)+12;box(Math.round((W-w)/2),my,w,15,'rgba(24,16,32,.88)');r(OBJ.done?'#a8f080':OBJ.col,Math.round((W-w)/2),my,3,15);ctext(OBJ.text,my+1,2,OBJ.done?'#a8f080':'#ffffff');my+=17;
  const tx=(OBJ.x-ox)*Z,ty=(OBJ.y-oy)*Z,col=OBJ.done?'#a8f080':'#f8e060',on=tx>10&&tx<TVW-10&&ty>44&&ty<H-24;
  if(state==='play'&&!inHome){HL();if(!on){const cx=TVW/2,cy=H/2,a=Math.atan2(ty-cy,tx-cx),k=Math.min((TVW/2-14)/Math.abs(Math.cos(a)||1e-6),(H/2-36)/Math.abs(Math.sin(a)||1e-6)),p=1+Math.sin(time*6)*2;
    g.save();g.translate(Math.round(cx+Math.cos(a)*(k+p)),Math.round(cy+6+Math.sin(a)*(k+p)));g.rotate(a);g.fillStyle='#181020';g.beginPath();g.moveTo(9,0);g.lineTo(-6,-8);g.lineTo(-6,8);g.fill();g.fillStyle=col;g.beginPath();g.moveTo(6,0);g.lineTo(-4,-5);g.lineTo(-4,5);g.fill();g.restore()}
   else if(d2(P,OBJ.x,OBJ.y)>34*34){const by=Math.round(ty-30+Math.sin(time*6)*2),bx=Math.round(tx);r('#181020',bx-4,by-1,9,5);r('#181020',bx-2,by+4,5,2);r('#181020',bx-1,by+6,3,1);r(col,bx-3,by,7,3);r(col,bx-1,by+3,3,2);r(col,bx,by+5,1,1)}HE()}}
 if(toasts.length){const s=toasts[0].s,sz=tw(s,2)+20<=TVW-8?2:1,w=tw(s,sz)+20; /* a long one drops to the small letters rather than run off the screen */r('#f8e060',Math.round((W-w)/2),my,w,17);r('#281c30',Math.round((W-w)/2)+1,my+1,w-2,15);petalIcon(Math.round((W-w)/2)+5,my+6);text(s,Math.round((W-w)/2)+14,my+(sz===2?2:5),sz,'#f8e060')}
 else if(msgT>0&&msg&&!inHome){const ls=wrapHint(msg),bh=4+ls.length*10,by=H-19-bh;g.save();g.translate(-UX,0);r('rgba(24,16,32,.86)',0,by,TVW,bh);r('#f8e060',0,by,TVW,1);ls.forEach((l,i)=>text(l,Math.round((TVW-tw(l,1))/2),by+3+i*10,1,'#ffffff'));g.restore()}
 else if(!inHome&&inGarden(P.x,P.y)){const o=gard.order,s=(o?'ERIN WANTS '+o.have+' / '+o.need+' '+FLOWERS[o.k].pl+'   ':'')+'GARDENERS '+gardeners();const w=tw(s)+8;box(Math.round((W-w)/2),my,w,15,'rgba(40,90,50,.85)');ctext(s,my+1,2,'#e0ffd0')}
}
function npCard(){if(MUS.np>0&&MUS.cur>=0&&state==='play'){g.save();g.translate(-UX,0);try{npCard0()}finally{g.restore()}}}
function npCard0(){{const t=TRACKS[MUS.cur],w=Math.max(tw(t.title,2),tw(t.artist,1),tw('NOW PLAYING',1))+42,k=Math.min(1,(5.5-MUS.np)*4,MUS.np*3),cx=Math.round(-w+(w+3)*k),cy=H-60;
  r('#181020',cx,cy,w,40);r('#f8f0d8',cx+1,cy+1,w-2,38);r('#181020',cx+4,cy+7,26,26);if(t.img&&t.img.complete)g.drawImage(t.img,cx+5,cy+8,24,24);
  text('NOW PLAYING',cx+35,cy+2,1,'#8858c8',null);text(t.title,cx+35,cy+13,2,'#281c30',null);text(t.artist,cx+35,cy+26,1,'#685878',null);}}
function walletBox(y){const p=String(meta.petals),t=String(meta.tix),w=tw(p)+tw(t)+34;box(W-w-3,y,w,15,'rgba(24,16,32,.88)');petalIcon(W-w,y+5);text(p,W-w+8,y+1,2,'#f8c8e0');ticketIcon(W-tw(t)-17,y+5);text(t,W-tw(t)-6,y+1,2,'#f8e060');}
function drawList(items,sel,y,step,max=7){const n=items.length,top=Math.max(0,Math.min(n-max,sel-((max/2)|0)));
 for(let k=0;k<Math.min(max,n);k++){const i=top+k,s=items[i],on=i===sel,yy=y+k*step;mTile(46,yy-2,148,step-1,on);ctext(s,yy-1,2,on?'#281c30':'#ffffff',on?null:undefined)}
 if(top>0){r('#f8e060',117,y-7,6,2);r('#f8e060',119,y-9,2,2)}if(top+max<n){const b=y+max*step-3;r('#f8e060',117,b,6,2);r('#f8e060',119,b+2,2,2)}return top;}
function drawPreview(x,y,w,h){r('#181020',x,y,w,h);g.save();g.beginPath();g.rect(x+1,y+1,w-2,h-2);g.clip();g.drawImage(TL.grass[0],x+1,y+1,w-2,h-2);g.drawImage(TL.grass[1],x+1,y+1+h/2,w-2,h/2);
 g.translate(x,y);g.scale(2,2);g.drawImage(SP.pd,5,4);const sx=ox,sy=oy;ox=oy=0;
 drawBud({x:w/2-10,y:17,type:(time|0)%NT,stage:2,z:0,mv:false,fx:-1,st:'follow',a:(time|0),hat:(look||meta.eq).hat});drawDog({x:w/4,y:h/2-5,fx:-1,mv:((time/2)|0)%2===0,st:'follow',alert:0});ox=sx;oy=sy;g.restore();
 const tr=STY.trail[(look||meta.eq).trail];if(tr[1]){for(let i=0;i<4;i++){const px=x+10+i*13,py=y+h-6-((time*20+i*9)%14);r(tr[1],px,py,3,3)}}}
const WHO={'LIL BOTTIE':'#aab2c0',SCOUT:'#a8e090',DEREK:'#5a9af0',ERIN:'#c8a8f8',RANGER:'#f8a070',MARCUS:'#78c8f8',THORNBACK:'#f07878',LOUIE:'#e89040'};
const SCN={
};
/* ---------- valley projects: sprouts move out for good to build things ---------- */
const npcBy=n=>npcs.find(q=>q.name===n)||{st:'',mi:0};
const PJ=[
 {id:'ww',name:'MARCUS WATERWORKS',who:'MARCUS',sx:216,sy:220,ky:230,box:[112,212,80,8],foc:[176,250],hat:6,visit:'SWIM DAY',
  open:()=>npcBy('MARCUS').st==='done',
  intro:"Marcus wants a waterpark! Take sprouts to his blueprint sign by the pond.",
  st:[['SWIM SPOT',{1:8}],['LIFEGUARD TOWER',{2:10,1:6}],['LAZY RIVER',{2:16}],['THE BIG SLIDE',{3:10,1:8,0:6}],['GRAND OPENING',{4:12,5:12},300]],
  tip:['PEBS DIG OUT A BEACH AND A SWIM SPOT','DEWS ON DUTY. PEBS HAUL THE WOOD','DEWS FLOAT TUBES AROUND THE ISLAND','ZIPS TEST IT. PEBS AND EMBERS BUILD IT','LEAFS AND LUCKIES DECORATE. THEN WE OPEN'],
  perk:'+10 PETALS EVERY MORNING. SPROUTS LOVE A SWIM DAY.'},
 {id:'gh',name:"ERIN'S GREENHOUSE",who:'ERIN',sx:664,sy:156,ky:110,box:[642,122,26,14],foc:[656,92],hat:7,visit:'GARDEN DAY',
  open:()=>gard.open,
  intro:"Erin dreams of a greenhouse. Her blueprint is in the garden.",
  st:[['WOODEN FRAME',{1:10}],['GLASS PANES',{3:10}],['WARM STOVE',{0:12}],['BEES AND BLOOMS',{4:12,5:8},150]],
  tip:['PEBS RAISE THE FRAME','ZIPS FIT AND POLISH EVERY PANE','EMBERS KEEP IT WARM AT NIGHT','LEAFS FILL THE SHELVES. LUCKIES BRING BEES'],
  perk:'WATERS YOUR GARDEN EVERY MORNING. +10 PETALS A DAY.'},
 {id:'den',name:"THORNBACK'S DEN",who:'THORNBACK',sx:472,sy:556,ky:541,box:[420,566,136,10],foc:[520,520],hat:8,visit:'NAP DAY',
  open:()=>!!run.boss,
  intro:"Thornback needs a warm den. His blueprint is in the hollow.",
  st:[['MOSS BED',{4:12}],['WARM STONES',{0:12,1:6}],['DEN LIGHTS',{3:8,5:6},100]],
  tip:['LEAFS GATHER THE SOFTEST MOSS','EMBERS HEAT THE STONES. PEBS ROLL THEM IN','ZIPS STRING LIGHTS. LUCKIES HANG A LANTERN'],
  perk:'THORNBACK FINDS YOU A TICKET EVERY THIRD MORNING.'},
 {id:'lo',name:"RANGER'S LOOKOUT",who:'RANGER',sx:536,sy:92,ky:79,box:[480,98,56,10],foc:[560,64],hat:9,visit:'STARGAZING',
  open:()=>npcBy('RANGER').mi>=2||npcBy('RANGER').st==='done',
  intro:"Ranger wants a lookout. The blueprint is in the north meadow.",
  st:[['STONE FOOTINGS',{1:12}],['TALL LADDER',{4:10}],['SPYGLASS',{3:8,2:6},100]],
  tip:['PEBS SET THE HEAVY STONES','LEAFS WEAVE A STURDY LADDER','A ZIP CLIMBS UP. DEWS POLISH THE LENS'],
  perk:'EACH MORNING RANGER SAYS WHERE A TREASURE SPARKLES.'},
 {id:'bh',name:"SCOUT'S BUG HOTEL",who:'SCOUT',sx:1032,sy:396,ky:415,box:[976,402,64,8],foc:[1060,392],hat:10,visit:'BUG WALK',
  open:()=>npcBy('SCOUT').st==='done',
  intro:"Scout wants a bug hotel. The blueprint is in the orchard.",
  st:[['TINY ROOMS',{4:10,1:6}],['FLOWER GARDEN',{5:8}],['NIGHT LIGHTS',{0:6,3:6},100]],
  tip:['LEAFS AND PEBS STACK STICKS AND BARK','LUCKIES PLANT FLOWERS FOR GUESTS','EMBERS AND ZIPS HANG LITTLE LIGHTS'],
  perk:'EVERY BUG YOU CATCH IS WORTH MORE PETALS.'},
 {id:'lf',name:'MARCUS LAKEFRONT',who:'MARCUS',sx:76*16+8,sy:17*16+12,ky:10*16+2,box:[72*16,11*16+4,90,10],foc:[75*16,11*16],hat:11,visit:'LAKE DAY',
  open:()=>!!run.lit,
  intro:"Marcus has plans for the lake. His blueprint is on the North Coast.",
  st:[['FISHING DOCK',{1:10,4:6}],['ROWBOATS',{2:12}],['SNACK SHACK',{0:8,5:8}],['GRAND OPENING',{3:10,5:6},200]],
  tip:['PEBS DRIVE THE POSTS. LEAFS LASH THE PLANKS','DEWS LAUNCH TWO LITTLE BOATS','EMBERS RUN THE GRILL. LUCKIES RUN THE TILL','ZIPS HANG THE FLAGS. THEN WE OPEN'],
  perk:'BESSIE LEAVES BERRIES ON THE BEACH EVERY MORNING. +10 PETALS A DAY.'}];
const pjS=p=>{run.pj=run.pj||{};return run.pj[p.id]||(run.pj[p.id]={s:0,got:[0,0,0,0,0,0],wt:[0,0,0,0,0,0],w:0,v:0})},
 pjDone=p=>pjS(p).s>=p.st.length,pjOpen=p=>{try{return !!p.open()}catch(e){return false}},PJV=2;
let bp=null;
function pjGone(b){b.dead=true;release(b);puff(b.x,b.y,TYPES[b.type].c,3,25)}
function pjSend(p){const s=pjS(p),sq=buds.filter(b=>b.st==='follow'&&!b.gard),bad=m=>{flash=m;flashT=2.6;snd(140,.1)};
 if(pjDone(p)){if(s.v>=PJV)return bad('COME BACK TOMORROW FOR MORE');if(sq.length<10)return bad('BRING 10 SPROUTS WITH YOU');
  sq.slice(0,10).forEach(b=>{s.wt[b.type]++;pjGone(b)});s.w+=10;s.v++;buds=buds.filter(b=>!b.dead);squad=squad.filter(b=>!b.dead);earn(20);louXP(4);
  flash='10 SPROUTS MOVED IN!  +20 PETALS';flashT=3.5;snd(660,.08,990);later(()=>snd(1175,.2),100);persist();return}
 const [nm,need,pet]=p.st[s.s];let sent=0;
 for(const t in need){const left=need[t]-s.got[t];if(left<=0)continue;sq.filter(b=>b.type==t&&!b.dead).slice(0,left).forEach(b=>{pjGone(b);s.got[t]++;s.wt[t]++;s.w++;sent++})}
 buds=buds.filter(b=>!b.dead);squad=squad.filter(b=>!b.dead);
 const ready=Object.keys(need).every(t=>s.got[t]>=need[t]);
 if(ready&&(!pet||meta.petals>=pet)){if(pet)meta.petals-=pet;pjStage(p);return}
 if(sent){earn(sent);flash=sent+' MOVED OUT TO BUILD!  +'+sent+' PETALS';flashT=3;snd(660,.08,990);later(()=>snd(990,.12),90);persist();return}
 bad(ready?'NEED '+(pet-meta.petals)+' MORE PETALS':'BRING THE SPROUTS IT NEEDS');}
function pjStage(p){const s=pjS(p);s.s++;s.got=[0,0,0,0,0,0];const fin=s.s>=p.st.length;earn(fin?60:20+10*s.s);
 if(fin){if(!meta.own.hat.includes(p.hat))meta.own.hat.push(p.hat);meta.tix++;unlock1(33);if(PJ.every(pjDone))unlock1(34);if(p.id==='ww')unlock1(35);metaAch();}
 state='play';sceneQ.push([p.id+s.s,null]);snd(523,.1);later(()=>snd(784,.1),110);later(()=>snd(1046,.25),220);checkAch();persist();}
function pjTick(){if(pjDone(PJ[2])){THORN.x=520;THORN.y=534}
 if(state!=='play'||sceneQ.length)return;run.pjSeen=run.pjSeen||{};
 for(const p of PJ)if(!run.pjSeen[p.id]&&pjOpen(p)){run.pjSeen[p.id]=1;card={t:0,title:'NEW PROJECT!',sub:p.intro,art:()=>pjIcon(p)};state='card';snd(784,.08);later(()=>snd(1175,.2),90);persist();return}}
function pjIcon(p){const spr=CH[p.who];if(spr)g.drawImage(spr,90,56,24,28);else g.drawImage(BO.l,84,62,32,22);
 r('#181020',122,54,30,30);r('#3870c8',123,55,28,28);for(let k=0;k<5;k++)r('#a8d0f8',126,59+k*5,6+((k*9)%16),1);r('#f8f0d8',140,68,8,8);r('#3870c8',142,70,4,4);}
function pjMorning(){let pet=0;for(const p of PJ){const s=pjS(p);s.v=0;if(pjDone(p))pet+=10}
 if(pjDone(PJ[1]))for(const q of plots)if(q.st>=1&&q.st<=3)q.dry=false;
 if(pjDone(PJ[2])&&day%3===0){meta.tix++;toast('THORNBACK FOUND YOU A TICKET')}
 if(pjDone(PJ[5])){let n=0;for(const [tx,ty] of [[73,12],[76,11],[81,11]]){const x=tx*16+8,y=ty*16+8;if(!items.some(i=>i.alive&&Math.abs(i.x-x)<4&&Math.abs(i.y-y)<4)){mkItem('big',x,y);n++}}if(n)toast('BESSIE LEFT BERRIES ON THE BEACH')}
 if(pet){earn(pet);toast('PROJECTS:  +'+pet+' PETALS')}
 if(pjDone(PJ[3])&&run.spark){const tx=run.spark.x>>4,ty=run.spark.y>>4,z=ZONES.find(z=>tx>=z[1]&&tx<z[1]+z[3]&&ty>=z[2]&&ty<z[2]+z[4]);if(z)toast('RANGER: A SPARKLE IN '+z[0])}}
function pjObj(){for(const p of PJ)if(pjOpen(p)&&!pjDone(p)){const s=pjS(p);return{text:'BUILD: '+p.st[s.s][0],x:p.sx,y:p.sy,done:false,col:WHO[p.who]||'#c8c0d8'}}return null}
function wkTypes(s,n){const o=[],tot=s.wt.reduce((a,b)=>a+b,0)||1;for(let t=0;t<NT;t++){const k=Math.round(s.wt[t]/tot*n);for(let i=0;i<k;i++)o.push(t)}while(o.length<n)o.push(o.length?o[0]:2);
 for(let i=o.length-1;i>0;i--){const j=(i*7+3)%(i+1);[o[i],o[j]]=[o[j],o[i]]}return o.slice(0,n)}
function pjDrawList(L){for(const p of PJ){if(!pjOpen(p))continue;const s=pjS(p);L.push([p.sy,drawPjSign,p]);if(s.s>0)L.push([p.ky,p.draw,s.s]);
 const n=Math.min(8,s.w),ty=wkTypes(s,n),[bx,by,bw,bh]=p.box;
 for(let k=0;k<n;k++){const ph=time*.6+k*1.7,x=bx+((k*37+11)%bw)+Math.sin(ph)*6,y=by+((k*13)%Math.max(1,bh));
  L.push([y,drawBud,{x,y,type:ty[k],stage:2,z:0,mv:Math.abs(Math.cos(ph))>.35,fx:Math.cos(ph)>0?1:-1,st:'follow',a:k,star:false,hat:meta.eq.hat}])}}}
function drawPjSign(p){const x=Math.round(p.sx-ox),y=Math.round(p.sy-oy),dn=pjDone(p),c=dn?'#f8d030':'#3870c8',l=dn?'#fff8a0':'#a8d0f8';
 r('rgba(0,0,0,.25)',x-6,y+1,12,2);r('#583018',x-1,y-6,2,8);r('#383048',x-8,y-17,16,12);r(c,x-7,y-16,14,10);r(l,x-5,y-14,10,1);r(l,x-5,y-11,6,1);r(l,x-5,y-8,9,1);
 if(!dn){const b=((time*2)|0)%2;r('#181020',x-2,y-28+b,5,9);r('#f8e060',x-1,y-27+b,3,5);r('#f8e060',x-1,y-21+b,3,2)}}
const pX=v=>Math.round(v-ox),pY=v=>Math.round(v-oy);
PJ[0].draw=s=>{
 if(s>=1){for(let tx=7;tx<=12;tx++){r('#e8d498',pX(tx*16),pY(13*16+5),16,11);r('#f8e8b8',pX(tx*16+3+(tx%3)*3),pY(13*16+8),2,1);r('#d0b878',pX(tx*16+9),pY(13*16+12),2,1)}
  r('#e8e0d0',pX(192),pY(252),56,1);for(let k=0;k<7;k++){const bx=pX(194+k*8),by=pY(250)+(((time*2+k)|0)%2);r(k%2?'#ffffff':'#e83040',bx-1,by,3,3)}}
 if(s>=2){const x=pX(244),y=pY(238);r('#181020',x-7,y-26,2,27);r('#181020',x+5,y-26,2,27);r('#f8f0d8',x-6,y-25,1,25);r('#f8f0d8',x+6,y-25,1,25);for(let k=0;k<3;k++)r('#f8f0d8',x-6,y-20+k*7,13,1);
  r('#181020',x-9,y-29,18,4);r('#c04848',x-8,y-28,16,2);r('#181020',x,y-44,1,15);for(let k=0;k<5;k++){r('#181020',x-11+k*4,y-47+Math.abs(k-2),5,4);r(k%2?'#ffffff':'#e83040',x-10+k*4,y-46+Math.abs(k-2),4,3)}
  drawBud({x:244,y:210,type:2,stage:2,z:0,mv:false,fx:-1,st:'follow',a:3,hat:meta.eq.hat})}
 if(s>=3){const ty=wkTypes(pjS(PJ[0]),8);for(let k=0;k<8;k++){const a=time*.25+k*.785,x=168+Math.cos(a)*42,y=312+Math.sin(a)*36,px=pX(x),py=pY(y);
  r('#181020',px-6,py-2,12,6);r(['#f85888','#f8a040','#f8e060','#60d880'][k%4],px-5,py-1,10,4);r('#ffffff',px-4,py-1,2,1);
  drawBud({x,y:y+1+Math.round(Math.sin(time*2+k)),type:ty[k],stage:2,z:0,mv:false,fx:Math.sin(a)>0?-1:1,st:'follow',a:k,hat:meta.eq.hat})}}
 if(s>=4){const x=pX(104),y=pY(222);r('#181020',x-6,y-24,2,24);r('#181020',x+4,y-24,2,24);for(let k=0;k<4;k++)r('#c89050',x-5,y-20+k*5,10,1);r('#181020',x-7,y-27,14,4);r('#f8d030',x-6,y-26,12,2);
  const at=u=>[108+u*20+Math.sin(u*3.14)*10,196+u*50];for(let k=0;k<=14;k++){const [sx,sy]=at(k/14);r('#181020',pX(sx)-3,pY(sy)-1,7,4);r(k%2?'#60b8f8':'#f8d030',pX(sx)-2,pY(sy),5,2)}
  const u=(time%3.2)/1.4;if(u<1){const [sx,sy]=at(u);drawBud({x:sx,y:sy+1,type:3,stage:2,z:0,mv:false,fx:1,st:'follow',a:7,hat:meta.eq.hat})}
  else if(u<1.6){const k=(u-1)/.6;g.strokeStyle='rgba(255,255,255,'+(1-k).toFixed(2)+')';g.lineWidth=1;g.beginPath();g.ellipse(pX(128),pY(247),3+k*10,1+k*4,0,0,7);g.stroke()}}
 if(s>=5){const a=pX(128),b=pX(200),t=pY(194);r('#583018',a-1,t,2,26);r('#583018',b-1,t,2,26);
  for(let k=0;k<=12;k++){const x=Math.round(a+(b-a)*k/12),y=t+2+Math.round(Math.sin(k/12*3.14)*5);r('#383048',x,y,2,1);if(k<12&&k!==5&&k!==6)r(RAINBOW[k%6],x+1,y+1,3,3)}
  const w=tw('WATERWORKS',1)+6,cx=Math.round((a+b)/2);r('#181020',cx-w/2-1,t+8,w+2,10);r('#3888e0',cx-w/2,t+9,w,8);text('WATERWORKS',cx-w/2+3,t+9,1,'#ffffff',null);
  [[146,216,'#f85888'],[184,216,'#f8a040']].forEach(([ux,uy,c])=>{const x=pX(ux),y=pY(uy);r('#583018',x,y-12,1,12);r('#181020',x-8,y-15,17,4);r(c,x-7,y-14,15,2)})}};
PJ[1].draw=s=>{const x=pX(642),y=pY(110);
 if(s>=2){g.fillStyle='rgba(168,216,248,.55)';g.fillRect(x+2,y-19,24,17);g.beginPath();g.moveTo(x+2,y-20);g.lineTo(x+14,y-29);g.lineTo(x+26,y-20);g.fill();r('rgba(255,255,255,.8)',x+5,y-16,1,6);r('rgba(255,255,255,.8)',x+18,y-15,1,4)}
 if(s>=3){g.fillStyle='rgba(248,160,64,.18)';g.fillRect(x+2,y-19,24,17);r('#383048',x+4,y-9,7,7);r(((time*6)|0)%2?'#f8a040':'#f8d030',x+5,y-6,5,2);r('#383048',x+20,y-36,3,9);
  for(let k=0;k<3;k++)r('rgba(225,225,235,.75)',x+20+Math.round(Math.sin(time*2+k)*2),y-40-((time*8+k*6)%18),3,3)}
 if(s>=4){for(let k=0;k<3;k++){r('#8a5a3a',x+13+k*4,y-6,3,4);flowerHead(k,x+14+k*4,y-8)}r('#383048',x+3,y-18,7,6);r('#f8d030',x+4,y-17,5,4);r('#383048',x+4,y-15,5,1);
  for(let k=0;k<2;k++){const a=time*2+k*3,bx=x+14+Math.round(Math.cos(a)*16),by=y-24+Math.round(Math.sin(a*1.3)*6);r('#f8d030',bx,by,2,2);r('#181020',bx+1,by,1,2);r('#ffffff',bx,by-1,2,1)}}
 if(s>=1){const W2='#583018';r(W2,x,y-20,2,20);r(W2,x+26,y-20,2,20);r(W2,x+13,y-29,2,29);r(W2,x,y-2,28,2);r(W2,x,y-21,28,2);
  for(let k=0;k<14;k++){r(W2,x+k,y-21-Math.round(k*9/13),1,2);r(W2,x+27-k,y-21-Math.round(k*9/13),1,2)}}};
PJ[2].draw=s=>{const x=pX(520),y=pY(540);
 if(s>=2){g.fillStyle='rgba(248,160,64,.14)';g.beginPath();g.ellipse(x,y-4,34,14,0,0,7);g.fill()}
 if(s>=1){g.fillStyle='#2c5c30';g.beginPath();g.ellipse(x,y-2,22,7,0,0,7);g.fill();g.fillStyle='#58a848';g.beginPath();g.ellipse(x,y-3,19,5,0,0,7);g.fill();for(let k=0;k<7;k++)r('#88d070',x-16+k*5,y-6+(k%2)*3,2,1)}
 if(s>=2)for(let k=0;k<10;k++){const a=k/10*6.283,sx=Math.round(x+Math.cos(a)*27),sy=Math.round(y-2+Math.sin(a)*10);r('#383048',sx-3,sy-2,7,5);r('#98a0b0',sx-2,sy-2,5,3);r(((time*3+k)|0)%3?'#f8a040':'#f8d030',sx-1,sy-1,2,1)}
 if(s>=3){r('#583018',x-30,y-24,2,24);r('#583018',x+29,y-24,2,24);for(let k=0;k<=12;k++){const lx=x-29+k*5,ly=y-23+Math.round(Math.sin(k/12*3.14)*6);r('#383048',lx,ly,5,1);if(k%2===0)r(((time*2+k)|0)%2?'#f8e060':RAINBOW[(k/2)%6],lx,ly+1,2,2)}
  r('#383048',x+27,y-31,6,7);r(((time*3)|0)%2?'#f8e060':'#fff8a0',x+28,y-30,4,5)}};
PJ[3].draw=s=>{const x=pX(568),y=pY(78);
 if(s>=2){r('#583018',x-8,y-40,2,36);r('#583018',x+6,y-40,2,36);for(let k=0;k<8;k++)r('#c89050',x-6,y-9-k*4,12,1);r('#583018',x-11,y-43,22,4);r('#c89050',x-10,y-42,20,2)}
 if(s>=1){r('#383048',x-11,y-6,22,7);r('#98a0b0',x-10,y-5,20,5);r('#dce2ea',x-9,y-5,6,1);r('#dce2ea',x+2,y-5,6,1)}
 if(s>=3){r('#583018',x-9,y-58,2,15);r('#583018',x+7,y-58,2,15);r('#181020',x-12,y-60,24,3);r('#c04848',x-11,y-59,22,1);r('#583018',x,y-70,1,10);const f=((time*3)|0)%2;r('#f8e060',x+1,y-70,5+f,3);
  drawBud({x:566,y:35,type:3,stage:2,z:0,mv:false,fx:1,st:'follow',a:5,hat:meta.eq.hat});r('#383048',x+2,y-50,7,2);if(((time*1.5)|0)%3===0)r('#ffffff',x+8,y-50,1,1)}};
PJ[4].draw=s=>{const x=pX(1072),y=pY(414);
 if(s>=1){r('#181020',x-14,y-31,28,31);r('#8a5a3a',x-13,y-30,26,29);for(let i=0;i<3;i++)for(let j=0;j<3;j++){const cx=x-12+i*8,cy=y-29+j*9;r('#3c2a20',cx,cy,7,8);r(['#c89050','#6a4c38','#78c870'][(i+j)%3],cx+1,cy+1,5,6);r('#3c2a20',cx+2,cy+2+((i*3+j)%3),3,1)}
  g.fillStyle='#583018';g.beginPath();g.moveTo(x-17,y-30);g.lineTo(x,y-42);g.lineTo(x+17,y-30);g.fill();r('#c04848',x-1,y-40,2,2)}
 if(s>=2){for(let k=0;k<6;k++)flowerHead(k%4,x-17+k*7,y+2);for(let k=0;k<2;k++){const a=time*1.6+k*3,bx=x+Math.round(Math.cos(a)*22),by=y-26+Math.round(Math.sin(a*1.4)*10),w=((time*10)|0)%2;r(['#f8a040','#60b8f8'][k],bx-1-w,by,2,2);r(['#f8a040','#60b8f8'][k],bx+1+w,by,2,2);r('#181020',bx,by,1,3)}}
 if(s>=3){for(const lx of[-16,15]){r('#181020',x+lx,y-14,3,5);r(((time*3+lx)|0)%2?'#f8e060':'#fff8a0',x+lx+1,y-13,1,3)}if(dayT/DAYLEN>.55)for(let k=0;k<5;k++)if(((time*2+k)|0)%2)r('#f8f080',x-20+((k*13+Math.round(time*5))%40),y-36+((k*7)%24),1,1)}};
PJ[5].draw=s=>{const x=pX(74*16),y=pY(10*16);
 if(s>=1){for(const px of[1,27]){r('#3c2414',x+px,y-30,3,34);r('#6a4428',x+px+1,y-30,1,32)}for(let i=0;i<8;i++){r('#583018',x+2,y-i*4,28,4);r(i%2?'#c89050':'#b88040',x+3,y-i*4,26,3);r('#e8b878',x+5+((i*5)%14),y-i*4,5,1)}}
 if(s>=2)for(let k=0;k<2;k++){const bx=x+44+k*30,by=y-14-k*9+Math.round(Math.sin(time*1.7+k*2)*1.5);r('rgba(255,255,255,.4)',bx-9,by+4,18,1);r('#3c2414',bx-8,by,16,4);r(k?'#e83040':'#2a6ad0',bx-7,by,14,2);r('#f4f6fa',bx-7,by+2,14,1);r('#c89050',bx-3,by-1,6,1);
   drawBud({x:bx+ox,y:by+oy+1,type:2,stage:2,z:0,mv:false,fx:k?-1:1,st:'follow',a:k,hat:meta.eq.hat})}
 if(s>=3){const hx=pX(71*16+4),hy=pY(15*16);r('rgba(0,0,0,.25)',hx-2,hy,34,3);r('#181020',hx,hy-22,30,22);r('#e8d8b8',hx+1,hy-21,28,20);r('#181020',hx+4,hy-13,22,8);r('#3c2a20',hx+5,hy-12,20,6);r('#c89050',hx+3,hy-6,24,2);
  for(let k=0;k<6;k++)r(k%2?'#f4f6fa':'#e83040',hx-2+k*6,hy-28,6,7);r('#181020',hx-2,hy-29,36,1);r('#383048',hx+24,hy-36,3,8);for(let k=0;k<2;k++)r('rgba(225,225,235,.7)',hx+24+Math.round(Math.sin(time*2+k)*2),hy-40-((time*8+k*7)%14),3,3);
  {const dx=hx+38,dy=hy+2;r('rgba(0,0,0,.28)',dx-4,dy+3,8,2);g.drawImage(CH.DEREK,dx-6,dy-10-(((time*1.5)|0)%2))}
  r(((time*6)|0)%2?'#f8a040':'#f8d030',hx+8,hy-11,4,2);drawBud({x:71*16+20,y:15*16+7,type:0,stage:2,z:0,mv:false,fx:1,st:'follow',a:2,hat:meta.eq.hat})}
 if(s>=4){const a=x-18,b=x+50,t=y-48;r('#583018',a,t,2,50);r('#583018',b,t,2,40);for(let k=0;k<=12;k++){const lx=Math.round(a+(b-a)*k/12),ly=t+2+Math.round(Math.sin(k/12*3.14)*5);r('#383048',lx,ly,2,1);if(k<12&&k!==5&&k!==6)r(RAINBOW[k%6],lx+1,ly+1,3,3)}
  const w=tw('LAKEFRONT',1)+6,cx=Math.round((a+b)/2);r('#181020',cx-w/2-1,t+8,w+2,10);r('#2a6ad0',cx-w/2,t+9,w,8);text('LAKEFRONT',cx-w/2+3,t+9,1,'#ffffff',null)}};
function drawPjBuild(){const p=bp,s=pjS(p),dn=pjDone(p),col=WHO[p.who]||'#c8c0d8';
 mHead(p.name,2);const tg=p.who,tgw=tw(tg,1)+6;r(col,5,19,tgw,9);text(tg,8,19,1,'#181020',null);
 for(let k=0;k<p.st.length;k++){const x=W-6-(p.st.length-k)*10;r('#181020',x,19,8,8);r(k<s.s?'#a8f080':k===s.s?'#f8e060':'#504860',x+1,20,6,6)}
 if(!dn){const [nm,need,pet]=p.st[s.s],sq=buds.filter(b=>b.st==='follow'&&!b.gard);ctext('STAGE '+(s.s+1)+': '+nm,33,2,'#ffffff');let y=52;
  for(const t in need){const T=TYPES[t],have=sq.filter(b=>b.type==t).length,got=s.got[t],n=need[t],ok=got>=n;
   r('#181020',8,y,11,11);r(T.d,9,y+1,9,9);r(T.c,10,y+2,7,7);r('#181020',11,y+4,1,2);r('#181020',15,y+4,1,2);text(T.n,24,y,2,ok?'#a8f080':'#ffffff');
   r('#181020',82,y+2,66,8);r('#383048',83,y+3,64,6);r(ok?'#a8f080':T.c,83,y+3,Math.round(64*Math.min(1,got/n)),6);
   rtext(got+'/'+n,196,y,2,ok?'#a8f080':'#ffffff');if(!ok)rtext('+'+Math.min(have,n-got),236,y,2,have?'#f8e060':'#706888');y+=15}
  if(pet){petalIcon(11,y+4);text('PETALS',24,y,2,'#f8c8e0');rtext(String(pet),196,y,2,meta.petals>=pet?'#a8f080':'#f8a060')}
  mFoot(112);ctext(flashT>0?flash:p.tip[s.s],115,2,flashT>0?'#a8f080':'#fff8c0');
  ctext('SPROUTS YOU SEND MOVE HERE FOR GOOD',132,1,'#a098b0');ctext('A: SEND SPROUTS      B: LEAVE',146,2,'#a098b0')}
 else{ctext('ALL BUILT!',34,3,'#a8f080');wrapPx(p.perk,226).slice(0,2).forEach((l,i)=>ctext(l,62+i*14,2,'#fff8c0'));ctext(p.visit+': SEND 10 SPROUTS',94,2,'#ffffff');
  mFoot(112);ctext(flashT>0?flash:'+20 PETALS EACH.  '+Math.max(0,PJV-s.v)+' LEFT TODAY',115,2,flashT>0?'#a8f080':'#f8c8e0');
  ctext('SPROUTS LIVING HERE: '+s.w,132,1,'#a098b0');ctext('A: SEND 10      B: LEAVE',146,2,'#a098b0')}}
Object.assign(SCN,{
 ww1:[["The Pebs dig out a swim spot and a sandy little beach. Marcus is already lying on it.",'pj:ww'],["Bro. BRO. Look at this beach. I said it'd take a week. Took an hour. I'm a visionary, bro.",'pj:ww','MARCUS']],
 ww2:[["A lifeguard tower rises over the pond. A very serious Dew climbs up and blows a tiny whistle.",'pj:ww'],["Safety first, bro. Then fun. Then MORE fun. That's the Waterworks promise.",'pj:ww','MARCUS']],
 ww3:[["Inner tubes drift around the island. The sprouts float in slow, happy circles.",'pj:ww'],["Lazy river is LIVE. Look at 'em float, bro. I dreamed this. Literally. Last Tuesday.",'pj:ww','MARCUS']],
 ww4:[["A big twisty slide drops right into the pond. The Zips go first. Then again. Then again.",'pj:ww'],["Fastest slide in the valley, bro. Only slide in the valley. Still counts.",'pj:ww','MARCUS']],
 ww5:[["Flags go up over the beach. The whole valley turns out for the grand opening.",'pj:ww'],["Ladies, gentlemen, sprouts. Welcome... to MARCUS WATERWORKS!",'pj:ww','MARCUS'],
  ["I can't believe you actually built a waterpark, Marcus.",'erin','ERIN'],["Couldn't have done it without my guy. Will. Bring it in, bro.",'dap','MARCUS'],["Woof! (Louie is already in the lazy river.)",'pj:ww','LOUIE'],
  ["Marcus gave your sprouts SHADES and a capsule ticket. Swim days are open: bring 10 sprouts to the sign for petals.",'pj:ww']],
 lf1:[["The Pebs drive posts into the shallows and the Leafs lash down planks. A dock, pointing at nothing yet.",'pj:lf'],["Lakefront, bro. I said it at the tower and I meant it. Derek's bringing the van round.",'pj:lf','MARCUS']],
 lf2:[["Two little rowboats slide off the sand. The Dews take the oars very seriously.",'pj:lf'],["Rentals, bro. First ride's free. Second ride is also free. I haven't worked out money yet.",'pj:lf','MARCUS']],
 lf3:[["A snack shack goes up on the beach. The Embers run the grill. The Luckies count the till.",'pj:lf'],["Something big just bought nine burgers and left a wet tip. Best customer we've got, bro.",'pj:lf','MARCUS']],
 lf4:[["Flags go up over the dock. The whole valley walks out through the sun door for opening day.",'pj:lf'],["MARCUS LAKEFRONT. Second location, bro. We're a chain now.",'pj:lf','MARCUS'],["Out past the dock, Bessie surfaces just long enough to look at the flags.",'pj:lf'],
  ["Marcus gave your sprouts a SAILOR CAP and a capsule ticket. Bessie will leave berries on the beach every morning.",'pj:lf']],
 gh1:[["The Pebs raise a little wooden frame in the corner of the garden.",'pj:gh'],["A greenhouse, Will. I've wanted one forever. Don't tell Marcus. He'll want to put a slide in it.",'pj:gh','ERIN']],
 gh2:[["The Zips fit pane after pane, then polish every one until it shines.",'pj:gh'],["Look at the light in there. It's like standing inside a sunbeam.",'pj:gh','ERIN']],
 gh3:[["The Embers settle in around a tiny stove. The greenhouse glows warm, even at night.",'pj:gh'],["Now the seedlings won't shiver. Neither will I.",'pj:gh','ERIN']],
 gh4:[["Leafs fill the shelves with blooms, and the Luckies coax a family of bees into a hive.",'pj:gh'],["It's perfect, Will. Thank you. Really.",'erin','ERIN'],["The greenhouse now waters the garden every morning. Erin gave your sprouts a BEE BUDDY and a capsule ticket.",'pj:gh']],
 den1:[["The Leafs pile soft moss into a bed, big enough for someone very big.",'pj:den'],["For... me? Nobody has ever made me a bed.",'pj:den','THORNBACK']],
 den2:[["The Embers warm a ring of stones. The hollow feels like a summer afternoon.",'pj:den'],["Warm stones. Warm everything. I may never leave.",'pj:den','THORNBACK']],
 den3:[["The Zips string tiny lights, and the Luckies hang a lantern of his very own.",'pj:den'],["A little lantern, just for me. Now I won't need to borrow yours.",'pj:den','THORNBACK'],
  ["Thornback moves in. Every third morning he finds you a ticket. Your sprouts get THORN HORNS, and you get a capsule ticket.",'pj:den']],
 lo1:[["The Pebs set heavy stone footings in the north meadow.",'pj:lo'],["Solid. A lookout's only as good as what it stands on.",'pj:lo','RANGER']],
 lo2:[["The Leafs weave a sturdy ladder and lash the tower together.",'pj:lo'],["Almost there. I can nearly see Marcus's pond from here. He's waving. He's always waving.",'pj:lo','RANGER']],
 lo3:[["A Zip scurries up with a spyglass, and the Dews polish the lens.",'pj:lo'],["Now I can see the whole valley. Every morning I'll tell you where something sparkles.",'pj:lo','RANGER'],["Ranger gave your sprouts a LOOKOUT CAP and a capsule ticket.",'pj:lo']],
 bh1:[["The Leafs and Pebs stack tiny rooms out of sticks, bark and moss.",'pj:bh'],["A bug hotel! Every room is a different kind of cozy.",'pj:bh','SCOUT']],
 bh2:[["The Luckies plant flowers all around it. The first guests flutter in.",'pj:bh'],["A butterfly just checked in. I'm writing this down.",'pj:bh','SCOUT']],
 bh3:[["Embers and Zips hang little night lights. The moths are thrilled.",'pj:bh'],["The bugs are so happy here, they're worth more petals now. And the sprouts can have these.",'pj:bh','SCOUT'],["Scout gave your sprouts ANTENNAE and a capsule ticket.",'pj:bh']]});

function playScene(k,done){if(k.slice(0,2)==='3:'){c3Play(k.slice(2),done);return}const q=SCN[k];scn=typeof q==='function'?q():q;cineI=0;cineT=0;scnDone=done||null;state='cine';}
function shardArt(X,Y){const ws=[2,4,6,8,8,6,6,4,4,2,2];ws.forEach((w,i)=>r('#906008',X-w/2-1,Y-12+i,w+2,1));ws.forEach((w,i)=>{r('#f8d030',X-w/2,Y-12+i,w,1);r('#fff8a0',X-w/2,Y-12+i,Math.max(1,w/2-1),1)});}
function drawCine(){const t=cineT,i=cineI,e=scn[i],art=e[1],sx=ox,sy=oy,hh=H-74,gy=hh-14,night=art==='relight',cave=art==='thorn'||art==='thorn2',gold=art==='party',dark=night||cave;ox=oy=0;
 if(cave){r('#181428',0,0,W,hh);g.fillStyle='#241c38';g.beginPath();g.arc(120,hh+40,170,0,7);g.fill();for(let k=0;k<9;k++)r('#2c2444',(k*29+8)%236,0,7,10+(k*7)%22);r('#2a3a30',0,hh-26,W,26);r('#1c2a24',0,hh-26,W,2)}
 else{if(night){r('#101838',0,0,W,hh);for(let k=0;k<30;k++)r(k%5?'#8090c8':'#ffffff',(k*53+17)%240,(k*29+7)%Math.max(20,hh-50),1,1);g.fillStyle='#182848'}
  else{(gold?[['#f89048',0],['#f8b868',.2],['#f8e098',.42]]:[['#f8b878',0],['#f8c890',.2],['#f8dca8',.42]]).forEach(([c,q])=>r(c,0,Math.round(hh*q),W,hh));g.fillStyle=gold?'#a0b858':'#78c078'}
  g.beginPath();g.arc(50,hh+14,72,0,7);g.arc(190,hh+30,92,0,7);g.fill();r(night?'#1c3828':gold?'#70a848':'#58b858',0,hh-26,W,26);r(night?'#142c20':'#3c9848',0,hh-26,W,2)}
 const heart=(x,y)=>{r('#f85888',x-2,y-1,2,2);r('#f85888',x+1,y-1,2,2);r('#f85888',x-2,y,5,2);r('#f85888',x-1,y+2,3,1);r('#f85888',x,y+3,1,1)};
 const big=(spr,x)=>g.drawImage(spr,x,gy-54,48,56),sm=(spr,x)=>{r('rgba(0,0,0,.28)',x+4,gy+2,16,3);g.drawImage(spr,x,gy-26,24,28)};
 const lant=(x,sc,n)=>{const sh=shards;if(n!==undefined)shards=n;g.save();g.translate(x,gy);g.scale(sc,sc);ox=HX;oy=HY;drawHearth();ox=oy=0;g.restore();shards=sh};
 const dog=(x,y,sc,sit,fx)=>{g.save();g.translate(x,y);g.scale(sc,sc);drawDog({x:0,y:0,fx:fx||-1,mv:false,st:sit?'sit':'follow',alert:0,say:null});g.restore()};
 const claw=(x,y)=>{for(let k=0;k<3;k++){r('#3c2a20',x+k*6,y-k,2,9);r('#6a4c38',x+k*6+2,y-k+1,1,7)}};
 const thorn=(x,y,k)=>{r('rgba(0,0,0,.3)',x+3*k,y-2*k,26*k,4*k);g.drawImage(BO.l,x,y-22*k,32*k,22*k)};
 if(art==='relight'){lant(120,2);if(t<.4)r('rgba(255,244,190,'+(1-t/.4).toFixed(2)+')',0,0,W,hh);for(let k=0;k<10;k++)r('#fff8a0',Math.round(120+Math.sin(k*2.1+t)*(24+k*5)),Math.round(gy-34-((t*22+k*13)%70)),1,1)}
 else if(art==='erin'){big(CH.ERIN,70);dog(158,gy,2,t>.8);if(t>1.1&&((t*2)|0)%2)heart(182,gy-34)}
 else if(art==='sprouts'){big(SP.pd,30);r('#8a5a3a',96,gy-6,136,10);r('#6e4428',96,gy-6,136,2);for(let k=0;k<6;k++){const a=t-.3-k*.28;if(a>0){g.save();g.translate(110+k*22,gy-2);g.scale(2,2);if(a<1.3)drawSprout({x:0,y:2,type:k%NT,age:a*28});else drawBud({x:0,y:0,type:k%NT,stage:1,z:Math.abs(Math.sin(t*5+k))*2,mv:true,fx:-1,st:'follow',a:k});g.restore()}}}
 else if(art==='types'){const tips=['BURN','SMASH','SWIM','RUN','GARDEN','BONUS'];for(let k=0;k<NT;k++){const x=22+k*39,a=t-k*.18;if(a>0){g.save();g.translate(x,gy-30);g.scale(3,3);drawBud({x:0,y:0,type:k,stage:2,z:Math.max(0,Math.sin(a*6))*Math.max(0,1-a)*4,mv:false,fx:1,st:'follow',a:k});g.restore();const n=TYPES[k].n;text(n,Math.round(x-tw(n,1)/2),gy-24,1,TYPES[k].l);text(tips[k],Math.round(x-tw(tips[k],1)/2),gy-13,1,'#ffffff')}}}
 else if(art==='home'){ox=32*16-24;oy=14*16+2-(gy-46);drawHouse();ox=oy=0;lant(196,1);r('rgba(0,0,0,.28)',112,gy+3,8,2);g.drawImage(SP.pd,110,gy-10);r('rgba(0,0,0,.28)',128,gy+3,8,2);g.drawImage(CH.ERIN,126,gy-10);dog(154,gy+3,1,true)}
 else if(art==='trail'){big(CH.MARCUS,26);g.fillStyle='#3888e0';g.save();g.translate(196,gy-4);g.scale(1,.3);g.beginPath();g.arc(0,0,40,0,7);g.fill();g.restore();r('#a8d8ff',180,gy-7,12,1);r('#a8d8ff',200,gy-2,8,1);for(let k=0;k<4;k++)if(t>.3+k*.3)claw(90+k*22,gy+2-(k%2)*7)}
 else if(art.slice(0,3)==='pj:'){const p=PJ.find(q=>q.id===art.slice(3)),cx=cam.x,cy=cam.y,vh=Math.ceil(H/Z);cam.x=Math.max(0,Math.min(MW*16-VW,p.foc[0]-VW/2));cam.y=Math.max(0,Math.min(MH*16-vh,p.foc[1]-(vh-50)/2));drawWorld();cam.x=cx;cam.y=cy;ox=oy=0;
  if(t<3)for(let k=0;k<16;k++)r(RAINBOW[k%6],Math.round((k*37+Math.sin(t*2+k)*10)%236),Math.round((t*50+k*23)%Math.max(30,hh-20)),2,2)}
 else if(art==='dap'){const d=Math.round(Math.max(0,.7-t)*50);big(SP.pd,50-d);g.save();g.translate(190+d,0);g.scale(-1,1);big(CH.MARCUS,0);g.restore();
  if(t>.7){const k=Math.min(1,(t-.7)*4);for(let i=0;i<10;i++){const a=i/10*6.283;r(i%2?'#f8e060':'#78c8f8',Math.round(120+Math.cos(a)*(8+k*22)),Math.round(gy-30+Math.sin(a)*(6+k*16)),2,2)}text('DAP!',100,Math.max(10,gy-96),4,'#f8e060')}}
 else if(cave){sm(SP.pr,22);dog(66,gy+3,1.5,art==='thorn2',1);const bob=art==='thorn2'?Math.round(Math.sin(t*4)):0;
  g.fillStyle='rgba(248,224,96,'+(.28+.12*Math.sin(t*3)).toFixed(2)+')';g.beginPath();g.arc(126,gy-6,art==='thorn'?13:20,0,7);g.fill();thorn(118,gy+4+bob,3.4);
  if(art==='thorn'){text('z',196,gy-84-((t*5)|0)%6,2,'#b0c8f8');text('Z',208,gy-98-((t*5)|0)%6,3,'#b0c8f8')}
  else{g.save();g.translate(110,gy+6);g.scale(2,2);shardArt(0,0);g.restore();if(((t*2)|0)%2){r('#a8d8ff',214,gy-66,2,4);r('#a8d8ff',213,gy-63,4,2)}}}
 else if(gold){thorn(2,gy-2,1.6);lant(120,2,4);sm(SP.pd,58);sm(CH.ERIN,82);sm(CH.MARCUS,146);sm(CH.RANGER,172);sm(CH.SCOUT,198);dog(120,gy+12,1.5,true);
  for(let k=0;k<8;k++){g.save();g.translate(18+k*29,gy+20);g.scale(1.5,1.5);drawBud({x:0,y:0,type:k%NT,stage:2,z:Math.abs(Math.sin(t*5+k*1.3))*4,mv:true,fx:k<4?1:-1,st:'follow',a:k});g.restore()}
  for(let k=0;k<12;k++)if(((t*2+k)|0)%3)r('#fff8a0',Math.round((k*47+20+Math.sin(t+k)*8)%236),Math.round(14+(k*31)%Math.max(30,hh-70)+Math.cos(t*1.3+k)*5),1,1)}
 r('#181020',4,H-72,232,68);r('#f8f0d8',5,H-71,230,66);if(e[2]){const w=tw(e[2])+10;r('#181020',8,H-82,w,15);r(WHO[e[2]]||'#c8c0d8',9,H-81,w-2,13);text(e[2],13,H-80,2,'#181020',null)}
 const ls=wrapPx(e[0],214),n=Math.floor(t*38);let c=0;ls.slice(0,4).forEach((l,k)=>{text(l.slice(0,Math.max(0,n-c)),12,H-66+k*15,2,'#281c30',null);c+=l.length+1});
 if(n>=e[0].length&&((time*3)|0)%2){r('#c02848',224,H-14,5,3);r('#c02848',225,H-11,3,1);r('#c02848',226,H-10,1,1)}
 rtext('START: SKIP',236,3,1,dark?'#8090c8':'#a87048',null);text((i+1)+' / '+scn.length,5,3,1,dark?'#8090c8':'#a87048',null);ox=sx;oy=sy;}
function draw(){if(state.slice(0,2)==='tv'){UIX=0;tvDraw();return}if(state==='photo'){UIX=0;c3PhotoDraw();return}g.save();g.translate(UX,0);UIX=UX;try{draw0()}finally{g.restore();UIX=0}}
function draw0(){
 const OY=(H-160)/2;
 if(state==='cine'){g.save();g.beginPath();g.rect(0,0,W,H);g.clip();const u=UIX;UIX=0;try{drawCine()}finally{UIX=u;g.restore()}tvEdges();return}
 if(state==='c3'){c3DrawScene();return}
 drawWorld();
 if(state==='play'||state==='talk'){drawHUD();npCard()}
 if(state==='pan'){const L=ZLINE[pan.z[0]],a=Math.min(1,pan.t*3,(4.2-pan.t)*3),bh=Math.round(30*a),ls=wrapPx(L[1],222);r('#0c0a12',0,0,W,bh);r('#0c0a12',0,H-Math.round(64*a),W,70);
  if(a>=1){ctext(pan.z[0],5,4,'#f8e060','#403010');const w=tw(L[0])+10;r(WHO[L[0]],8,H-61,w,13);text(L[0],13,H-61,2,'#181020',null);ls.forEach((l,i)=>text(l,10,H-45+i*14,2,'#ffffff',null))}return}
 const dim={menu:'rgba(20,12,40,.62)',rewards:'rgba(20,12,40,.86)',caps:'rgba(20,12,40,.88)',style:'rgba(20,12,40,.86)',bugs:'rgba(20,12,40,.86)',pause:'rgba(20,12,40,.82)',house:'rgba(20,12,40,.9)',build:'rgba(20,12,40,.9)',travel:'rgba(20,12,40,.86)',map:'rgba(12,8,24,.94)',hop:'rgba(12,8,24,.94)',card:'rgba(20,12,40,.72)',settings:'rgba(20,12,40,.88)',dayend:'rgba(16,10,50,.84)',win:'rgba(255,220,110,.35)'}[state];if(dim)r(dim,0,0,W,H);if(MSL[state])mBack();
 g.save();g.translate(0,state==='talk'?H-160:OY);
 if(state==='talk'){const pg=dlg.pages[dlgPage],w=tw(dlg.name)+10;
  r('#181020',4,99,232,58);r('#f8f0d8',5,100,230,56);r('#181020',8,90,w,15);r(dlg.col,9,91,w-2,13);text(dlg.name,13,92,2,'#181020',null);
  r('#181020',9,108,40,32);r(dlg.col,10,109,38,30);g.drawImage(dlg.spr,0,0,12,9,11,111,36,27);
  pg.forEach((l,i)=>text(l,54,108+i*15,2,'#281c30',null));if(((time*3)|0)%2){r('#c02848',224,148,5,3);r('#c02848',225,151,3,1);r('#c02848',226,152,1,1)}}
 else if(state==='menu'){ctext('SPROUTS',2,5,'#f8e060','#783010');const it=menuItems(),st=15,y0=35,top=drawList(it,mi,y0,st,7);
  const k=it.indexOf('REWARDS')-top;if(k>=0&&k<7&&dailyReady()&&((time*2)|0)%2)text('!',174,y0+k*st-3,3,'#f86048');
  const rk=rankOf(meta.xp);box(3,142,96,15,'rgba(24,16,32,.88)');text('RANK '+rk[0],6,143,2,'#a8f080');const bx=10+tw('RANK '+rk[0]);r('#504860',bx,148,96-bx,4);r('#a8f080',bx,148,Math.round((96-bx)*rk[1]/rk[2]),4);
  walletBox(142);if(flashT>0){box(0,140,W,19,'rgba(24,16,32,.95)');ctext(flash,143,2,'#f8a060')}}
 else if(state==='rewards'){mHead('REWARDS');walletBox(3);const dq=dailies(),N=ACH.length+4;
  const top=Math.max(0,Math.min(N-7,ri-3));
  for(let k=0;k<7;k++){const i=top+k,y=24+k*14,on=i===ri;if(i>=N)break;if(on)r('rgba(248,224,96,.22)',2,y-1,236,14);
   if(i===0){const rdy=dailyReady();petalIcon(6,y+4);text('DAILY GIFT',16,y,2,rdy?'#f8a060':'#a098b0');rtext(rdy?'A: CLAIM':'STREAK '+meta.streak,235,y,2,rdy?'#a8f080':'#a098b0')}
   else if(i<4){const q=dq.q[i-1],d=DQ[q[0]],dn=q[1]>=d[1];r(dn?'#a8f080':'#c8a8f8',6,y+3,6,6);text(d[0],16,y,2,dn?'#a8f080':'#ffffff');rtext(q[1]+' / '+d[1],235,y,2,dn?'#a8f080':'#c8a8f8')}
   else{const a=ACH[i-4],dn=meta.ach[i-4];r(dn?'#a8f080':'#504860',6,y+3,6,6);if(dn){r('#281c30',7,y+6,2,2);r('#281c30',9,y+4,2,2)}text(a[0],16,y,2,dn?'#ffffff':'#a098b0');rtext('+'+a[2],235,y,2,dn?'#a8f080':'#f8c8e0')}}
  mFoot(123);const dsc=flashT>0?flash:ri===0?(dailyReady()?'PETALS AND A CAPSULE TICKET, EVERY DAY':'COME BACK TOMORROW FOR MORE'):ri<4?"ERIN'S DAILY ASK: +8 EACH, ALL 3 = TICKET":ACH[ri-4][1];
  ctext(dsc,127,2,flashT>0?'#a8f080':'#fff8c0');ctext(Object.keys(meta.ach).length+' / '+ACH.length+' DONE      B: BACK',143,2,'#a098b0');}
 else if(state==='caps'){mHead('CAPSULES');walletBox(3);const c=capS,sh=c.ph==='shake'?Math.round(Math.sin(c.t*40)*2):0,mx=120+sh;
  if(c.ph!=='show'){r('#181020',mx-27,25,54,50);r('#b0e0f8',mx-25,27,50,46);r('#e0f8ff',mx-22,30,6,14);
   [['#f85888',-16,54],['#f8e060',-4,58],['#60b8f8',8,53],['#a070e8',-10,42],['#60d880',4,43],['#f8a040',14,62],['#f8a0c8',-18,64]].forEach(([col,a,b],i)=>{const j=c.ph==='shake'?Math.round(Math.sin(c.t*30+i)*2):0;r('#181020',mx+a-1,b-1+j,10,10);r(col,mx+a,b+j,8,8);r('#ffffff',mx+a,b+j,8,3)});
   r('#181020',mx-31,73,62,36);r('#e23b5e',mx-29,75,58,32);r('#9c1f3c',mx-29,101,58,6);r('#181020',mx-6,82,12,12);r('#f8e060',mx-4,84,8,8);r('#181020',mx-1,84,2,8);r('#181020',mx+12,92,12,10);r('#2a2238',mx+13,93,10,8);
   const left=pool('sp').length;ctext(left?(meta.tix>0?'A: OPEN ONE  (1 TICKET)':'A: OPEN ONE  ('+PULL+' PETALS)'):'YOU HAVE EVERY STYLE!',113,2,'#ffffff');
   if(flashT>0)ctext(flash,127,2,'#f8a060');else ctext('STYLES '+ownCount()+' / '+styTotal+'      TICKETS '+meta.tix,127,2,'#c8c0d8');
   ctext('COMMON 60 RARE 30 EPIC 10  B: BACK',143,2,'#a098b0');}
  else{const it=c.it,o=STY[it.k][it.i],ra=RAR[o[3]],lab=ROWS.find(q=>q[1]===it.k)[0];for(let i=0;i<10;i++){const a=i/10*6.283+c.t;r(ra[1],Math.round(120+Math.cos(a)*(50+Math.sin(c.t*3)*4)),Math.round(64+Math.sin(a)*34),2,2)}
   if(c.t<.4)r('rgba(255,255,255,'+(1-c.t/.4).toFixed(2)+')',0,-OY,W,H);drawPreview(86,26,68,70);ctext(ra[0],100,2,ra[1]);ctext(o[0]+' '+lab,113,3,'#ffffff');ctext("YOU'RE WEARING IT NOW",131,2,'#a8f080');if(c.t>.5&&((time*2)|0)%2)ctext('A: NICE!',145,2,'#c8c0d8');}}
 else if(state==='style'){mHead('STYLE');walletBox(3);
  ROWS.forEach(([lab,key],i)=>{const y=24+i*15,on=i===si,o=look[key],op=STY[key][o],own=meta.own[key].includes(o);if(on)r('rgba(248,224,96,.2)',2,y-1,160,15);
   text(lab,6,y,2,on?'#ffffff':'#a098b0');text((on?'< ':'')+op[0]+(on?' >':''),on?58:66,y,2,!own?'#807890':on?'#f8e060':'#c8c0d8');if(meta.eq[key]===o)r('#a8f080',152,y+4,5,5);});
  drawPreview(166,24,70,86);const key=ROWS[si][1],o=look[key],op=STY[key][o],own=meta.own[key].includes(o);
  ctext(flashT>0?flash:meta.eq[key]===o?'WEARING THIS NOW':own?'A: WEAR IT':(op[3]===3?'BUILT: FINISH A VALLEY PROJECT':RAR[op[3]][0]+': FOUND IN CAPSULES'),116,2,flashT>0?'#f8a060':own?'#a8f080':RAR[op[3]][1]);
  ctext(ownCount()+' / '+styTotal+' COLLECTED',130,2,'#c8c0d8');ctext('D-PAD: BROWSE AND TRY ON      B: BACK',144,2,'#a098b0');}
 else if(state==='bugs'&&cpage===3){mHead('COLLECTION');rtext('< NOTEBOOK '+notesHave()+'/'+NOTES.length+' >',236,5,1,'#a8f080');const top=Math.max(0,Math.min(NOTES.length-10,csel-5));
  for(let k=0;k<10;k++){const i=top+k;if(i>=NOTES.length)break;const y=22+k*13,on=i===csel,has=noteHas(i);mTile(4,y,96,12,on);text(has?NOTES[i][0]:'? ? ?',8,y+1,1,on?'#281c30':has?'#ffffff':'#607080',null)}
  {const pw=132+UX-4,has=noteHas(csel),ls=wrapPx(has?NOTES[csel][2]:'Scout fills a page each time something is found out. Keep going.',pw-18,1),more=ls.length>11;if(!more)notePg=0; /* the page uses the screen's spare width on a television */
   r('#f0e8d0',104,22,pw,132);r('#c04848',112,22,1,132);for(let k=1;k<12;k++)r('#d0d8e0',105,22+k*11,pw-2,1);
   text(has?NOTES[csel][0]:'NOT WRITTEN YET',116,25,1,'#a33b2e',null);ls.slice(notePg*11,notePg*11+11).forEach((l,j)=>text(l,116,37+j*10,1,'#281c30',null));if(more&&((time*2)|0)%2)rtext(notePg?'A: BACK':'A: MORE',104+pw-4,143,1,'#a33b2e',null)}
  ctext('UP / DOWN: PAGES      LEFT / RIGHT: THE REST OF THE COLLECTION',-OY+H-9,1,'#706888')}
 else if(state==='bugs'&&cpage===2){mHead('COLLECTION');rtext('< SCENES '+C3LIST.filter(q=>c3SeenScene(q[0])).length+'/'+C3LIST.length+' >',236,5,1,'#a8f080');
  const rows=Math.ceil(C3LIST.length/2),top=Math.max(0,Math.min(rows-5,((csel/2)|0)-2));
  C3LIST.forEach((q,i)=>{const rw=((i/2)|0)-top;if(rw<0||rw>4)return;const x=4+(i%2)*118,y=22+rw*18,has=c3SeenScene(q[0]),on=i===csel;mTile(x,y,114,17,on);r(has?'#2c3050':'#16202a',x+2,y+2,15,13);if(has){r('#f8e060',x+7,y+4,2,8);r('#f8e060',x+9,y+5,2,6);r('#f8e060',x+11,y+7,2,2)}else text('?',x+6,y+2,2,'#607080',null);
   const nm=has?q[1]:'? ? ?',w=tw(nm,2);if(w>90){g.save();g.translate(x+21,0);g.scale(90/w,1);text(nm,0,y+2,2,on?'#281c30':'#ffffff',null);g.restore()}else text(nm,x+21,y+2,2,on?'#281c30':has?'#ffffff':'#607080',null)});
  if(top>0){r('#f8e060',117,20,6,1);r('#f8e060',119,19,2,1)}if(top+5<rows){r('#f8e060',117,112,6,1);r('#f8e060',119,113,2,1)}
  {const q=C3LIST[csel],k=c3SeenScene(q[0]);mFoot(114);text(k?q[1]:'NOT SEEN YET',6,116,2,'#f8e060',null);wrapPx(k?q[2]+' Press A to watch it again.':csel>=C3HID?'A hidden scene ('+(C3LIST.length-C3HID)+' in all). '+q[2]:'The big moments of the story play as scenes. Each one is kept here once you have seen it.',228,2).slice(0,3).forEach((l,j)=>text(l,6,129+j*12,2,'#e8e4f5',null))}}
 else if(state==='bugs'){mHead('COLLECTION');rtext(cpage?'< TREASURES '+meta.trs.length+'/'+TRS.length+' >':'< BUGS '+kinds()+'/'+BUGS.length+' >',236,5,1,'#a8f080');
  if(!cpage)BUGS.forEach((b,i)=>{const x=4+(i%2)*118,y=22+((i/2)|0)*18,n=meta.bugs[i],on=i===csel;mTile(x,y,114,17,on);r(n?'#58b858':'#16202a',x+2,y+2,15,13);
   if(n){g.save();g.translate(x+9,y+12);g.scale(2,2);bugArt(i,0,0,((time*6)|0)%2);g.restore();text(b.n,x+21,y+2,2,on?'#281c30':'#ffffff',null);rtext('x'+n,x+111,y+4,1,on?'#5a4a28':'#a8f080',null)}
   else{text('?',x+6,y+2,2,'#607080',null);text(BUG_AT[i],x+21,y+4,1,on?'#5a4a28':'#8fa0b0',null)}});
  else TRS.forEach((q,i)=>{const x=4+(i%2)*118,y=22+((i/2)|0)*15,has=meta.trs.includes(i),on=i===csel;mTile(x,y,114,14,on);
   if(has){trArt(i,x+9,y+7);text(q[0],x+21,y+1,2,on?'#281c30':'#ffffff',null)}else text('? ? ?',x+21,y+1,2,on?'#5a4a28':'#607080',null)});
  {const i=csel,k=cpage?meta.trs.includes(i):meta.bugs[i]>0;mFoot(114);text(k?(cpage?TRS[i][0]:BUGS[i].n):cpage?'NOT FOUND YET':'NOT CAUGHT YET',6,116,2,'#f8e060',null);
   wrapPx(k?(cpage?TRL[i]:BUGL[i]):cpage?'A new sparkle hides each morning. Louie sniffs when one is close.':'Where: '+BUG_AT[i].toLowerCase()+'. Throw a sprout at one to catch it.',228,2).slice(0,3).forEach((l,j)=>text(l,6,129+j*12,2,'#e8e4f5',null))}}
 /* the map, the trail-post hop and the home desk: lost from this copy in the Nov 19 settings rewrite (they drew nothing
    since); put back Dec 1 from the copy before it, with the door in the meadow on the map */
 else if(state==='map'||state==='hop'){const hp=state==='hop',MS=2.5,mx=5,my=24,col=['#58b858','#d8b878','#8a5a3a','#3888e0','#1c5038','#58b858','#c04848'];
  for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const t=map[ty*MW+tx];if(t!==TR&&t!==7)r(col[t],mx+tx*MS,my+ty*MS,MS,MS)}
  for(const ga of gates)if(ga.alive)ga.tiles.forEach(([tx,ty])=>r(['#f08030','#90f0f8','#c89050','#3888e0','#b0a8c0','#f89040'][ga.sub],mx+tx*MS,my+ty*MS,MS,MS));
  const dot=(x,y,c,sz=4)=>{const X=Math.round(mx+x*MS/16-sz/2),Y=Math.round(my+y*MS/16-sz/2);r('#181020',X-1,Y-1,sz+2,sz+2);r(c,X,Y,sz,sz)};
  for(const z of PZ){const p=postXY(z);dot(p.x,p.y,'#e8c888',2)}
  if(run.spark&&((time*2)|0)%2)dot(run.spark.x,run.spark.y,'#f078c0',3);dot(HX,HY,'#f8e060',5);dot(DOOR.x,DOOR.y-20,'#c04848',5);for(const it of items)if(it.alive&&(it.sub==='shard'||it.sub==='lens'))dot(it.x,it.y,it.sub==='lens'?'#a8c8ff':'#f8d030',3);if(run.seen&&run.seen['NORTH COAST'])dot(NLIGHT.x,NLIGHT.y-10,run.lit?'#f8e060':'#8088a0',4);if(run.hum&&!run.end)dot(MTN.x,MTN.y,((time*3)|0)%2?'#60c8ff':'#d0f0ff',4);for(const n of npcs)dot(n.x,n.y,n.col);for(const p of PJ)if(pjOpen(p))dot(p.sx,p.sy,pjDone(p)?'#f8d030':'#3870c8',3);
  if(!hp&&OBJ&&((time*3)|0)%2){const X=Math.round(mx+OBJ.x*MS/16),Y=Math.round(my+OBJ.y*MS/16);r('#f8e060',X-5,Y-5,10,1);r('#f8e060',X-5,Y+4,10,1);r('#f8e060',X-5,Y-5,1,10);r('#f8e060',X+4,Y-5,1,10)}
  if(!hp){const wx=inHome?DOOR.x:P.x,wy=inHome?DOOR.y+10:P.y;if(!inHome)dot(LO.x,LO.y,'#e89040',3);dot(wx,wy,((time*4)|0)%2?'#ffffff':'#f85888',5)}
  else{const a=postXY(hop.z),k=Math.min(1,hop.t/1.2),e2=k*k*(3-2*k),at=q=>[hop.fx+(a.x-hop.fx)*q,hop.fy+(a.y-hop.fy)*q-Math.sin(Math.PI*q)*90];for(let q=0;q<=14;q++)if(q/14<=e2){const p=at(q/14);dot(p[0],p[1],'#fff8e0',1)}const p=at(e2);dot(p[0],p[1],'#f85888',5);dot(a.x,a.y,((time*5)|0)%2?'#f8e060':'#ffffff',4)}
  for(const z of ZONES)if(!run.seen||run.seen[z[0]]||z[0]==='LANTERN FIELD'){const n=zName(z[0]).replace('WILLOW ','').replace("THORNBACK'S ",'').replace("ERIN'S ",'').replace('SUNNY ','').replace('PEBBLE ','').replace(' FIELD','').replace('NORTH MEADOW','MEADOW').replace('NORTH COAST','COAST').replace('DEW ',''),w=tw(n,1);text(n,Math.max(2,Math.min(W-w-2,Math.round(mx+(z[1]+z[3]/2)*MS-w/2))),Math.round(my+(z[2]+z[4])*MS-1),1,'#fff8e0')}
  if(hp){ctext('TO '+zName(hop.z[0]),1,3,'#f8e060')}else{text('MAP',5,1,3,'#f8e060');let lx=64;[['WILL','#ffffff'],['LOUIE','#e89040'],['SHARD','#f8d030'],['HOME','#c04848']].forEach(([n,c])=>{r('#181020',lx,5,6,6);r(c,lx+1,6,4,4);text(n,lx+9,3,1,'#c8c0d8');lx+=tw(n,1)+17});
  box(170,146,70,14,'rgba(24,16,32,.9)');text('B: BACK',180,147,2,'#a098b0')}}
 else if(state==='house'){mHead('HOME');walletBox(3);const sq=inHome?parked:buds.filter(b=>b.st==='follow'),ns=sq.filter(b=>b.star).length,J=home.jobs,rest=homeTotal()-J[0]-J[1]-J[2],uc=UPCOST[home.up];
  const rows=[['MOVE IN STAR SPROUTS',ns+' HERE'],['MOVE IN 5 SPROUTS',sq.length-ns+' HERE'],['BERRY PICKERS',J[0]],['FLORISTS',J[1]],["LOUIE'S TRAINERS",J[2]],['BUILD A BIGGER HOUSE',uc?uc+' PETALS':'MAX'],['GO TO BED','']];
  rows.forEach(([l,v],i)=>{const y=21+i*13,on=i===hi,job=i>=2&&i<=4;mTile(3,y-2,234,13,on);text(l,9,y-1,2,on?'#281c30':job?'#a8f080':'#e8e4f5',null);rtext(job?(on?'<  '+v+'  >':String(v)):v,231,y-1,2,on?'#a33b2e':'#8fa0b0',null)});
  mFoot(112);ctext(flashT>0?flash:['WORKERS EARN GOLD STARS: +12 PETALS EACH','ANY SPROUTS WITH YOU: +2 PETALS EACH','EACH LEAVES 1 NEW SPROUT EVERY MORNING','EACH MAKES 2 PETALS EVERY MORNING','EACH GIVES LOUIE 2 XP EVERY MORNING',uc?'ROOM FOR '+HCAP[home.up+1]+' SPROUTS INSTEAD OF '+homeCap():'NO BIGGER HOUSE TO BUILD','SKIP TO THE EVENING REPORT'][hi],115,2,flashT>0?'#a8f080':'#fff8c0');
  text('LIVING '+homeTotal()+' / '+homeCap(),8,130,2,'#ffffff');rtext('RESTING '+rest+(rest>1?'  (BLOOM '+(rest>>1)+')':''),232,130,2,rest?'#a8f080':'#a098b0');
  text('HOME LV '+homeLv(),8,144,2,'#f8a060');ctext('LOUIE LV '+louLv(),144,2,'#e89040');rtext('CREW '+capNow(),232,144,2,'#c8f0a0');}
 else if(state==='settings'){mHead('SETTINGS');rtext('V'+VERSION,W-6,6,1,'#8f86a8',null);const R=SETROWS,pc=pulledCount();
  const rh=R.length>7?12:13,ry=R.length>7?21:23; /* eight rows on the television: a pixel tighter so BACK clears the strip below */
  R.forEach((k,i)=>{const y=ry+i*rh,on=seti===i,vk=k==='MUSIC'?'mus':k==='SOUND FX'?'sfx':'';if(on)r('rgba(248,224,96,.2)',2,y-1,236,rh);
   const lab=k==='RESET PULLS'&&on&&resetArm?'A AGAIN = RESET':k==='IMPORT A SAVE'&&on&&impArm?'A AGAIN = REPLACE THIS GAME':k;text(lab,8,y,2,k==='ERASE EVERYTHING'?(on?'#f8a060':'#c88868'):on?'#ffffff':'#c8c0d8');
   if(vk){for(let n=0;n<10;n++){const x=112+n*9;r('#181020',x,y+2,8,8);r(n<meta[vk]?(on?'#f8e060':'#a8f080'):'#504860',x+1,y+3,6,6)}rtext(meta[vk]?String(meta[vk]*10)+'%':'OFF',232,y,2,on?'#f8e060':'#a098b0')}
   if(k==='VIEW')rtext(meta.view?'< CLOSE >':'< WIDE >',232,y,2,on?'#f8e060':'#a098b0')});
  mFoot(116);const t=TRACKS[MUS.cur>=0?MUS.cur:MUS.shown];text('NOW PLAYING',8,118,1,'#a098b0');text(t?t.title+(t.artist?'  ·  '+t.artist:''):TRACKS.length?(meta.mus?'...':'MUSIC IS OFF'):'NO MUSIC LOADED',8,128,1,t?'#ffffff':'#a098b0');
  const k=R[seti],hint=flashT>0?flash:k==='VIEW'?(meta.view?'CLOSE: THE HANDHELD\'S ZOOM, 213 ACROSS':'WIDE: 320 OF THE VALLEY ACROSS'):k==='CONTROLS'?'EVERY BUTTON, FOR KEYBOARD AND CONTROLLER':k==='CREDITS'?'WHO IS IN IT, AND THE SONGS':k==='IMPORT A SAVE'?'BRINGS IN A SPROUTS TV OR POCKET LANTERN SAVE':k==='RESET PULLS'?(pc?'GIVES BACK '+pc+(pc===1?' ITEM FOR 1 TICKET':' ITEMS FOR '+pc+' TICKETS'):'NO CAPSULE PULLS TO RESET'):k==='ERASE EVERYTHING'?'A BRAND-NEW GAME. IT ASKS THREE TIMES FIRST':'UP / DOWN: CHOOSE    LEFT / RIGHT: CHANGE    B: BACK';
  wrapPx(hint,230,1).slice(0,2).forEach((l,i)=>ctext(l,140+i*9,1,flashT>0?'#f8a060':'#a098b0'))}
 else if(state==='credits')drawCredits();
 else if(state==='end')drawEnd();
 else if(state==='controls'){mHead('CONTROLS');
  /* one page, the same words the game uses everywhere else. The phone build has its buttons on the glass, so it lists those. */
  const R=POCKET?[['MOVE','THE PAD'],['THROW   TALK   PLUCK','A'],['CALL THE CREW BACK','HOLD B'],['NEXT KIND OF SPROUT','SELECT'],['PHOTO MODE','PHOTO'],['PAUSE AND MAP','START']]
   :[['MOVE','ARROWS WASD','STICK, PAD'],['THROW TALK PLUCK','Z, SPACE','A'],['CALL THE CREW','HOLD X','HOLD B'],['NEXT SPROUT KIND','Q, SHIFT','X, BUMPERS'],['PHOTO MODE','V','Y'],['PAUSE AND MAP','ENTER','START'],['FULL SCREEN','F','']];
  if(!POCKET){text('KEYBOARD',110,24,1,'#f8e060',null);text('CONTROLLER',180,24,1,'#f8e060',null)}
  R.forEach((q,i)=>{const y=(POCKET?26:35)+i*12;if(i%2===0)r('rgba(255,255,255,.05)',2,y-2,236,12);text(q[0],8,y,1,'#ffffff',null);if(POCKET)rtext(q[1],232,y,1,'#a8f080',null);else{text(q[1],110,y,1,'#a8f080',null);text(q[2],180,y,1,'#b0e0f8',null)}});
  const fy=POCKET?102:122,L=['THE AIM SNAPS TO WHAT IS IN FRONT OF','WILL AND PICKS THE RIGHT SPROUT FOR IT.'].concat(POCKET?[]:['PLAYER 2 IS LOUIE: A SECOND CONTROLLER,','OR NUMBER PAD 8 4 6 2, 0 BARKS, + DIGS.']);
  mFoot(fy);L.forEach((l,i)=>text(l,6,fy+4+i*9,1,i<2?'#c8c0d8':'#a8f080',null));ctext('B: BACK',fy+(POCKET?7:3)+L.length*9,1,'#a098b0',null)} /* it sat half off the bottom of the screen (TV), or on the last line (phone) */
 else if(state==='wipe'){mHead('ERASE EVERYTHING',2);['THIS PUTS SPROUTS BACK TO A BRAND-NEW','GAME. IT ERASES:','','  YOUR VALLEY AND THE STORY SO FAR','  PETALS, TICKETS AND KEEPER RANK','  EVERY STYLE AND CAPSULE PULL','  REWARDS, STREAK, THE COLLECTION','  THE SCENES FOUND, AND ALL STATS'].forEach((l,i)=>text(l,8,24+i*10,1,i<2?'#fff8c0':'#e8e4f5',null));
  mTile(8,108,224,14,wipeI===0);text('NO, GO BACK',14,109,2,wipeI===0?'#281c30':'#ffffff',null);mTile(8,124,224,14,wipeI===1);text(wipeI===1&&wipeArm?['','PRESS A AGAIN','ONCE MORE TO ERASE'][wipeArm]:'YES, ERASE EVERYTHING',14,125,2,wipeI===1?'#a33b2e':'#f8a060',null);ctext('SOUND AND VIEW SETTINGS ARE KEPT',143,1,'#a098b0')}
 else if(state==='hsel'){const h=hsel;mHead(h.title);let y=24;h.sub.forEach(l=>{wrapPx(l,226,1).forEach(q=>{text(q,7,y,1,/^NEXT:/.test(l)?'#f8e060':/^\+ /.test(l)?'#a8f080':/^- /.test(l)?'#8f86a8':'#e8e4f5',null);y+=10});y+=2});y=Math.max(y+4,96-(h.opts.length-1)*16);
  h.opts.forEach((o,i)=>{mTile(8,y+i*16,224,14,i===h.i);text(o[0],14,y+i*16+1,2,i===h.i?'#281c30':'#ffffff',null)});mFoot(132);ctext(flashT>0?flash:h.opts[h.i][1],135,1,flashT>0?'#f8a060':'#fff8c0');ctext('A: CHOOSE      B: LEAVE',147,1,'#a098b0')}
 else if(state==='build')drawPjBuild();
 else if(state==='travel'){mHead('TRAIL POST');ctext('WHERE TO, WILL?',28,2,'#c8c0d8');drawList(tlist.map(z=>zName(z[0])),ti,48,15,6);ctext('A: GO      B: STAY',146,2,'#a098b0');}
 else if(state==='card'){const sm=!!card.sm,ls=wrapPx(card.sub,sm?172:168,sm?1:2),k=Math.min(1,card.t*5); /* card.sm: a longer note in the small print (postcards) */r('#181020',28,28,184,112);r('#f8f0d8',29,29,182,110);r('#f8e060',29,29,182,18);ctext(card.title,31,2,'#281c30',null);g.save();g.translate(120,74);g.scale(k,k);g.translate(-120,-74);r('#c8e8a0',84,50,72,46);{const sx=ox,sy=oy;ox=oy=0;card.art();ox=sx;oy=sy}g.restore();ls.slice(0,sm?5:3).forEach((l,i)=>ctext(l,(sm?98:99)+i*(sm?9:13),sm?1:2,'#281c30',null));if(card.t>.45&&((time*2)|0)%2)ctext('A: OK',144,2,'#f8e060')}
 else if(state==='pause')drawPauseMenu();
 else if(state==='guide')spDrawGuide();
 else if(state==='dayend'&&tod.pg){ctext('ALSO TODAY',6,4,'#b0c8f8');const N=tod.news,mx=10,sh=N.slice(0,N.length>mx?mx-1:mx);sh.forEach((l,i)=>ctext(l,34+i*11,/^KEEPER RANK|^LOUIE/.test(l)?2:1,/^KEEPER RANK/.test(l)?'#f8e060':/^LOUIE/.test(l)?'#f8a060':/^REWARD/.test(l)?'#a8f080':'#e8e4f5'));if(N.length>sh.length)ctext('AND '+(N.length-sh.length)+' MORE',34+sh.length*11,1,'#a098b0');if(((time*2)|0)%2)ctext('A: SLEEP',147,2,'#a8f080')}
 else if(state==='dayend'){ctext('NIGHT FALLS',6,4,'#b0c8f8');ctext("ERIN'S EVENING REPORT, DAY "+day,32,2,'#c8a8f8');
  ctext('BERRIES BROUGHT HOME:  '+tod.berries,48,2);ctext('FLOWERS PICKED:  '+tod.flowers,60,2);ctext('BUGS CAUGHT:  '+tod.bugs,72,2);
  ctext(tod.strays?'LOUIE BROUGHT '+tod.strays+(tod.strays===1?' STRAY':' STRAYS')+' HOME.  CREW OF '+buds.length:'EVERYONE IS HOME SAFE.  CREW OF '+buds.length,86,2,'#a8f080');
  {const cnt=TYPES.map((q,t)=>buds.filter(b=>b.type===t).length),sh=cnt.map((n,t)=>t).filter(t=>cnt[t]>0),ws=sh.map(t=>14+tw(String(cnt[t]))+7);let x=Math.round((W-ws.reduce((a,b)=>a+b,0)+7)/2);sh.forEach((t,i)=>{const T=TYPES[t],y=100-Math.round(Math.max(0,Math.sin(time*5+i*1.1))*2);r(T.d,x,y+3,7,7);r(T.c,x+1,y+4,5,5);r(T.l,x+1,y+4,2,1);r('#181020',x+2,y+6,1,2);r('#181020',x+4,y+6,1,2);r('#2c6030',x+3,y+1,1,2);r('#f8a0c8',x+2,y-1,3,2);text(String(cnt[t]),x+10,99,2,T.l);x+=ws[i]})}
  ctext('DAY BONUS:  +'+tod.bonus+' PETALS',115,2,'#f8c8e0');
  ctext(tod.best?'A NEW BEST DAY FOR BERRIES!  +5':tod.berries+tod.flowers>12?'"What a day, Will!"':tod.berries+tod.flowers>3?'"Nice and steady, Will."':'"A slow day is still a good day."',129,2,'#c8a8f8');if(((time*2)|0)%2)ctext(tod.news&&tod.news.length?'A: ALSO TODAY ('+tod.news.length+')':'A: SLEEP',145,2,'#a8f080');}
 else if(state==='win'){r('rgba(20,16,40,.72)',0,20,W,120);ctext('TWO LIGHTS',30,5,'#f8e060','#783010');ctext('WILL, ERIN AND LOUIE DID IT',64,2);ctext('BOTH LIT IN '+day+(day===1?' DAY':' DAYS'),80,2,'#a8f080');ctext('THE VALLEY IS STILL GROWING...',96,2,'#c8a8f8');if(((time*2)|0)%2)ctext('A: KEEP PLAYING',118,2,'#b0e0f8');}
 g.restore();
 if(TRN){const k=TRN.t<.3?1-TRN.t/.3:Math.max(0,(TRN.t-.36)/.32);g.fillStyle='#0c0a12';g.beginPath();g.rect(-UX,0,TVW,H);g.arc(W/2,H/2,k*Math.hypot(TVW,H)/2,0,7,true);g.fill()}
}
/*@include sprouts3d.js*/
/* a screen drawn only in the 240 column has its first and last column of pixels stretched out to the screen's edges:
   skies, ground and boxes that reach the column's edge carry on to the edge of the television */
function tvEdges(){if(!UX)return;const w=UX*K,h=cv.height;g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;try{g.drawImage(cv,w,0,1,h,0,0,w,h);g.drawImage(cv,cv.width-w-1,0,1,h,cv.width-w,0,w,h)}catch(e){}g.restore()}
/* ---------- PHOTO MODE ----------
   Y (V on the keyboard) in the valley. The 3D renderer draws the place Will is standing, with Louie, the crew and
   anyone near, at the hour it is. Left and right turn the camera, up and down raise it, Select makes everyone wave,
   A saves the picture as a PNG at the screen's own resolution, B goes back. */
let PH=null;
function photoOpen(){PH={a:Math.atan2(P.dy||1,P.dx||0)+.5,h:1.6,d:5.5,wave:0,snap:0,fl:0,t:0,n:0};state='photo';snd(880,.05,1320)}
function photoUpdate(dt){const q=PH;q.t+=dt;if(q.fl>0)q.fl-=dt*2.5;const tr=(keys.right?1:0)-(keys.left?1:0),up=(keys.up?1:0)-(keys.down?1:0);q.a+=tr*dt*1.6;q.h=Math.max(.5,Math.min(9,q.h+up*dt*3));q.d=Math.max(3.5,Math.min(11,5.5+(q.h-1.6)*.6));
 if(pressed('sel')){q.wave=q.wave?0:1;snd(520,.04)}if(pressed('a')&&q.fl<=0){q.snap=1}if(pressed('b')||pressed('start')||pressed('y')){state='play';PH=null}}
function photoSave(){const q=PH;q.fl=1;q.n++;meta.life.photos=(meta.life.photos||0)+1;snd(1800,.03,900,'square',.05);later(()=>noise(.08,.2,2600),40);
 try{cv.toBlob(b=>{if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='sprouts-day'+day+'-'+meta.life.photos+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)},'image/png')}catch(e){}save()}
/* ---------- TV: controller ----------
   Any standard gamepad. Left stick or d-pad moves; A (bottom) acts, B (right) calls; X, Y, the shoulders and Back swap
   the sprout kind; Start pauses. Only changes are written into keys, so the keyboard keeps working beside it. */
const PADK={},PADMAP=[[0,'a'],[1,'b'],[2,'sel'],[3,'y'],[4,'sel'],[5,'sel'],[8,'sel'],[9,'start'],[12,'up'],[13,'down'],[14,'left'],[15,'right']];let padSeen=false;
function padRead(gp){const now={};for(const [b,k] of PADMAP)if(gp.buttons[b]&&(gp.buttons[b].pressed||gp.buttons[b].value>.5))now[k]=1;
 const ax=gp.axes[0]||0,ay=gp.axes[1]||0;if(Math.hypot(ax,ay)>.45){const a=Math.round(Math.atan2(ay,ax)/(Math.PI/4)),v=DIRS[a]||[0,0];if(v[0]>0)now.right=1;if(v[0]<0)now.left=1;if(v[1]>0)now.down=1;if(v[1]<0)now.up=1}return now}
/* COUCH CO-OP. The first controller is Will. A second controller (or the number pad) is Louie: see louManual. */
const P2KEY={Numpad8:'up',Numpad2:'down',Numpad5:'down',Numpad4:'left',Numpad6:'right',Numpad0:'a',NumpadEnter:'a',NumpadAdd:'b'},P2K={};
addEventListener('keydown',e=>{const k=P2KEY[e.code];if(k){P2K[k]=1;e.preventDefault()}});addEventListener('keyup',e=>{const k=P2KEY[e.code];if(k)P2K[k]=0});
function padPoll(){let ps;try{ps=navigator.getGamepads?navigator.getGamepads():[]}catch(e){return}const pads=[];for(const gp of ps)if(gp&&gp.connected)pads.push(gp);
 const now=pads[0]?padRead(pads[0]):{};for(const k in keys){const v=now[k]?1:0;if(v!==(PADK[k]|0)){PADK[k]=v;keys[k]=v;if(v){padSeen=true;unlock();tvAwake()}}}
 if(LOUM)return;const two=pads[1]?padRead(pads[1]):{};let any=0;for(const k in LOK){const v=two[k]||P2K[k]?1:0;LOK[k]=v;any|=v}
 if(any&&state==='play'&&!inHome){if(louMan<=0&&!meta.p2){meta.p2=1;toast('PLAYER 2 IS LOUIE:  STICK MOVES   A BARKS   B DIGS')}louMan=5}}
/* the pointer hides after a few still seconds; F or a double click goes full screen */
let tvIdleT=0;function tvAwake(){tvIdleT=0;document.body.classList.remove('idle')}
addEventListener('mousemove',tvAwake);addEventListener('keydown',e=>{if(e.key==='f'||e.key==='F')tvFull()});addEventListener('dblclick',tvFull);
function tvFull(){try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}catch(e){}}
/* ---------- TV: the way in ----------
   tv0     a dark screen until any button is pressed (a browser will not play sound before that)
   tvpwr   the studio card: the match, the lantern, NORTH COAST STUDIOS
   tvtitle the title, over the valley in 3D; Start goes on to the menu */
let tvT=0;
function tvTitle(){state='tvtitle';tvT=0;try{if(typeof document!=='undefined'&&document.title!=='Sprouts')document.title='Sprouts'}catch(e){}}
function tvUpdate(dt){tvT+=dt;tvIdleT+=dt;if(tvIdleT>3)document.body.classList.add('idle');const any=Object.keys(keys).some(k=>pressed(k));
 if(state==='tv0'){if(any){unlock();state='tvpwr';pwrT=0;pwrS=0}return}
 if(state==='tvpwr'){pwrUpdate(dt);return}
 if(state==='tvtitle'){if(tvT>1.2&&(pressed('a')||pressed('start'))){snd(660,.08,990);later(()=>snd(990,.2),90);state='menu';mi=0}}}
function tvDraw(){
 if(state==='tv0'){r('#07060c',0,0,TVW,TVH);g.save();g.translate(UX,0);UIX=UX;const cx=120,cy=Math.round(H*.36),L=(c,x,y,w,h)=>r(c,cx+x*3,cy+y*3,w*3,h*3),d='#2a2238';L(d,-5,-9,10,2);L(d,-3,-11,6,2);L(d,-4,-7,8,10);L('#141020',-3,-6,6,8);L(d,-5,3,10,2);L(d,-4,5,8,1);
  if(((time*1.6)|0)%2)ctext('PRESS ANY BUTTON',cy+50,2,'#c8c0d8',null);if(POCKET){g.restore();UIX=0;return}ctext('CONTROLLER:  STICK MOVE   A ACT   B CALL   X SWAP   START PAUSE',H-36,1,'#787090',null);ctext('KEYBOARD:  ARROWS MOVE   Z ACT   X CALL   SHIFT SWAP   ENTER PAUSE',H-25,1,'#787090',null);ctext('Y OR V: PHOTO MODE        A SECOND CONTROLLER PLAYS LOUIE',H-47,1,'#787090',null);ctext('F: FULL SCREEN',H-12,1,'#585070',null);g.restore();UIX=0;return}
 if(state==='tvpwr'){g.save();g.translate(UX,0);UIX=UX;try{pwrDraw()}finally{g.restore();UIX=0}return}
 c3TitleDraw(tvT)}
/* ---------- loop ---------- */
/* the canvas is drawn at the window's own resolution: K device pixels for each game pixel, a whole number, so pixel
   art stays square and text is drawn sharp instead of being stretched */
function fit(){if(POCKET){const p=cv.parentNode||{};let nh=Math.round(240*p.clientHeight/p.clientWidth/2)*2;nh=Math.max(160,Math.min(304,nh||200));K=2;if(cv.height!==nh*2||cv.width!==480){cv.width=480;cv.height=nh*2}H=TVH=nh;setView();return}
 const dpr=window.devicePixelRatio||1,k=Math.max(2,Math.min(12,Math.floor(Math.min(innerWidth*dpr/TVW,innerHeight*dpr/TVH))||2));
 if(k!==K||cv.width!==TVW*k){K=k;cv.width=TVW*K;cv.height=TVH*K}cv.style.width=(TVW*K/dpr)+'px';cv.style.height=(TVH*K/dpr)+'px';H=TVH;setView()}
fit();addEventListener('resize',fit);if(POCKET)try{new ResizeObserver(fit).observe(cv.parentNode)}catch(e){}
loadWorld();cloudInit();
let last=0;
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(HOLD){requestAnimationFrame(frame);return}
 padPoll();try{update(dt);g.setTransform(K,0,0,K,0,0);g.imageSmoothingEnabled=false;if(TBON)TBX=[];draw();if(TBON){TBL=TBX;TBX=null}}catch(err){console.error(err)}
 for(const k in keys)prev[k]=keys[k];
 requestAnimationFrame(frame);}
if(typeof requestAnimationFrame!=='undefined')requestAnimationFrame(frame);
window.__g={tb:{on:v=>{TBON=!!v},last:()=>TBL},
 ev:/[?&]dev\b/.test(location.search)?(s=>eval(s)):undefined,unlock,MUS,update,draw,keys,prev,snap,restore,persist,get s(){return{state,P,LO,buds,sprouts,items,foes,gates,bugs,npcs,plots,gard,shards,day,run,meta,live,SAVE}}};
})();
