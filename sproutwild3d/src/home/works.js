/* G.works: everything at Sunkeep that takes time to put up. Buildings, upgrades, big things for the yard, pipes.
   A site has material it still needs, material that is there, and seconds of work left. All of that is a SUM in step(); what you see (works-look.js) only follows it.
     add(o) -> ref          o={ref,name,k?,x,z,yaw,y?,f:[w,d],h,need:{k:n},sec, paid?,st?,fit?,max?,crew?,front?,look?,done(quiet),undo(quiet)?,start()?,wait?,base?}
        need   what it costs. paid: it is all there already. Else nothing is taken from anybody and the crew gets it
        st     the object its state is written into: con (seconds left, .01 or more), T (all of them), need, got. Yours: put it into the save, hand it back after a load and it goes on where it was.
               A st with con and no T comes from an older game: that was paid for, and goes on with what it had left (o.old: how many seconds it had in all)
        fit    abilities that are better at it (default SMASH DIG CLIMB GLIDE)      max buddies at once (3)      crew 'home', or 'flow': Marcus and Derek do it, see go(ref)
        wait   1: work only starts when everything is there (an upgrade: the building goes on working till then), and start() is called at that moment
        base   hands that are always there (the first cottage: 6)
        look   (stage,k) is called at the start with (5,1): answer a Bag or a list of pieces round 0,0 and it grows out of them; answer nothing and draw it yourself, look is called again as it goes on
     of(ref) -> the site    first(ref) to the front    give(ref) -> how much of Will's pocket went into it    back(ref) everything goes to the pile, the site is gone
     go(ref,on) for crew 'flow': they are here and at it. If they never come the sum does it after one game day      why(ref) -> what it waits for, in words, or ''
     sites [] in the order they are served; six at once (those that wait for ingots or petals do not count), the next one waits as chalk      today() -> [{ref,name,left,need,stage}]      text(site) -> '3 of 8 stones, 0 of 4 logs'
   Events: site{ref} · siteDone{ref,k}. Saved: home.queue, the order. */
import {THREE,clamp} from '../core/kit.js';import {sp,BUILDS} from '../core/data.js';import {createLook} from './works-look.js';
export const ATONCE=6,DAY=840,FROMPILE=.3,FROMWILD=.06,REACH=100,GROWS=90;
const KIND={wood:'tree',stone:'rock',berry:'bush',fiber:'reed'},AVG={wood:2.5,stone:2,berry:2.5,fiber:2},HARD={wood:1,stone:1},FIT=['SMASH','DIG','CLIMB','GLIDE'];
const ONE={wood:'log',stone:'stone',berry:'berry',ingot:'ingot',petal:'petal',heart:'heart'},MANY={wood:'logs',stone:'stones',berry:'berries',ingot:'ingots',petal:'petals',heart:'hearts'};
export const unit=(k,n)=>(n===1?ONE:MANY)[k]||k;
/* hands -> how fast: a buddy (3) and three sprouts (3) are 1. Twice the hands, two thirds of the time */
export const speedOf=H=>clamp(Math.pow(Math.max(0,H)/6,.585),.4,2.5);
const sum=o=>{let n=0;for(const k in o)n+=o[k];return n},clean=o=>{const r={};if(o&&typeof o==='object')for(const k in o)if(typeof o[k]==='number'&&o[k]>0&&isFinite(o[k]))r[k]=Math.round(o[k]);return r};
export function createWorks(G,H){
 const d=()=>G.save.d,sites=[],W={sites,key:'works',book:{taken:0,built:0,back:0,spare:0}},HOME=[0,-40],v=new THREE.Vector3();
 const fromHome=p=>Math.hypot(p.x-HOME[0],p.z-HOME[1]),near=()=>fromHome(G.player.pos)<62,toWill=c=>Math.hypot(c.pos.x-G.player.pos.x,c.pos.z-G.player.pos.z);
 /* ---- where things come from ---- */
 const res=()=>d().res,pile={n:k=>H.pile?H.pile.n(k):0,take:(k,n)=>H.pile?H.pile.take(k,n):0,
  /* nothing is ever thrown away: what the pile has no room for goes into Will's pocket */
  add(k,n){if(n<=0)return;const got=H.pile?H.pile.add(k,n)||0:0;if(n-got>0)G.save.give(k,n-got,true)}};
 /* what lies ready beside the buildings counts as a pile of its own */
 const heap=k=>H.list.find(r=>!r.con&&(r.b.store||0)>=1&&(BUILDS.find(q=>q.k===r.b.k)||{}).yields===k);
 W.store=pile.add;
 let wildT=0,wild={};const nodes=k=>{const kind=KIND[k];if(!kind||!G.flora.nodes)return[];if(G.time>wildT){wildT=G.time+6;wild={}}return wild[k]||(wild[k]=G.flora.nodes.filter(n=>n.kind===kind&&!n.big&&!n.hidden&&fromHome(n.pos)<REACH))};
 const spare=k=>{const L=nodes(k);let a=0;for(const n of L)if(n.alive&&!n.hidden)a++;return a-Math.ceil(L.length/3)};
 const nodeFor=(c,k)=>{if(spare(k)<=0)return null;const p=G.player.pos;let b=null,bd=1e9;for(const n of nodes(k)){if(!n.alive||n.hidden||Math.hypot(n.pos.x-p.x,n.pos.z-p.z)<8||sites.some(o=>o!==c&&o.node&&o.node.n===n))continue;const q=Math.hypot(n.pos.x-c.x,n.pos.z-c.z)+/* and not far from the last one: whoever fells it has short legs */(c.last?.6*Math.hypot(n.pos.x-c.last.x,n.pos.z-c.last.z):0);if(q<bd){bd=q;b=n}}return b};
 /* ---- who there is: worked out every second, from the save and not from what is drawn ---- */
 let crewT=0,C={n:1,free:[],strong:false};
 const bond=b=>{const s=b&&sp(b.sp);return s?s.bond:''},strongOne=b=>bond(b)==='SMASH'||!!(H.skill?H.skill(b.sp):(sp(b.sp)||{}).work||{}).QUARRY;
 function crew(force){if(!force&&G.time<crewT)return C;crewT=G.time+1;const D=d();let n=0;if(H.carriers)n=H.carriers();else{for(const b of D.builds)if(b.team&&!(b.con&&!b.up))n+=b.team.length;n=Math.min(12,n+(H.has('barn')?6:H.has('cottage')?3:0))}
  const box=D.box||[],busy=b=>H.placeOf?H.placeOf(b.uid)>=0:D.builds.some(q=>q.worker===b.uid);let free=box.filter(b=>!busy(b));/* everybody has a place: one of them lends a hand all the same */if(!free.length&&box.length)free=[box[0]];
  const lead=G.party.lead;C={n:n||1,none:!n,free:free.map(b=>({b,a:bond(b)})),strong:box.some(strongOne)||!!lead&&near()&&strongOne(lead)};return C}
 /* ---- a site ---- */
 function add(o){const old=W.of(o.ref);if(old)drop(old);const st=o.st||{},old1=st.con>0,cost=clean(o.need),yaw=o.yaw||0,H0=G.world.heightAt(o.x,o.z),y=o.y===undefined?H0:o.y,f=o.f||[2,2];
  if(!(st.con>0)||!isFinite(st.con)){st.T=st.con=Math.max(.5,o.sec||30);st.need=o.paid?{}:{...cost};st.got=o.paid?{...cost}:{}}
  else if(!(st.T>0)){st.T=Math.max(st.con,o.old||0);st.need={};st.got={...cost}}else{st.con=Math.min(st.con,st.T);st.need=clean(st.need);st.got=clean(st.got)}
  const c={ref:o.ref,o,k:o.k||'',name:o.name||'SITE',x:o.x,z:o.z,yaw,y,f,h:o.h||2,height:o.h||2,fit:o.fit||FIT,max:o.max||3,crew:o.crew||'home',st,kind:'site',mark:1,alive:true,on:true,pos:new THREE.Vector3(o.x,y,o.z),r:o.r||null,rad:Math.max(...f)*.5+.35,
   hands:0,H:0,want:0,bud:0,spr:0,squad:0,speed:.4,idle:0,wants:false,acc:{},node:null,src:{},going:!o.wait||st.con<st.T-.001,shown:{},told:{},here:o.crew!=='flow',w:st.w||0,
   get gone(){return!c.alive},get need(){return st.need},get got(){return st.got},get T(){return st.T},get left(){return st.con},get left_s(){return st.con/Math.max(.05,c.speed)},get up(){return o.up||0},get i(){return c.r?H.list.indexOf(c.r):-1},
   get k01(){return 1-st.con/st.T},get have(){const g=sum(st.got),a=g+sum(st.need);return a?g/a:1},get stage(){const q=c.k01;return q<.2?1:q<.4?2:q<.7?3:q<.95?4:5},get byTeam(){return c.hands},
   spot:o.spot||(k=>ring(c,k)),own:o.own||[],
   at(s,out){if(s.siteOf!==c){const L=(G.sprouts.list||[]).filter(q=>q!==s&&q.siteOf===c&&mine(c,q.target)).map(q=>q.siteK);s.siteOf=c;s.siteK=0;while(L.includes(s.siteK))s.siteK++}const q=c.spot(s.siteK);out.x=q[0];out.z=q[1]}};
  const a=yaw,F=f[1]/2+.35;c.front=o.front||v.set(o.x+Math.sin(a)*F,y,o.z+Math.cos(a)*F).clone();
  for(const k in st.got)c.shown[k]=st.got[k];
  c.off=[G.interact.add({pos:()=>c.front,r:Math.max(2.7,c.rad*.6+1.2),/* whoever works there does not stand in the way of giving something */get pri(){return pocket(c)?1.8:.6},get long(){return!pocket(c)},label:()=>{const g=pocket(c);return g?'Give '+g[1]+' '+unit(g[0],g[1]):c.name+': '+brief(c)},when:()=>c.alive&&(!c.o.wait||c.going||!!pocket(c)),fn:()=>use(c)})];
  /* things that are no building have no mark of their own to throw at (buildings: sprouts-work.js) */
  if(!c.r&&G.sprouts&&G.sprouts.mark&&c.crew==='home')c.off.push(G.sprouts.mark({pos:c.pos,r:Math.max(...f)*.5,h:Math.min(3,c.h),when:()=>c.alive,things:false,hit:s=>{s.job=c;return'work'}}));
  const Q=d().home.queue||(d().home.queue=[]);if(!Q.includes(c.ref))Q.push(c.ref);sites.push(c);sort();look.changed();if(old1&&goneAt===G.time&&gone>0)late.push(c);G.emit('site',{ref:c.ref});if(o.wait&&(c.going||!c.chalk&&!sum(st.need))){c.going=true;if(o.start)o.start(c)}return c.ref}
 /* six at once. One that waits for something nobody can fetch here (ingots, petals) keeps its pegs but not its place: the next one in line may start. What has been begun is not wiped off the grass again */
 const jam=c=>!!lacks(c)&&!(c.going&&c.k01<c.have-1e-6),sort=again=>{const Q=d().home.queue||[];sites.sort((a,b)=>Q.indexOf(a.ref)-Q.indexOf(b.ref));let n=0,all=0,ch=false;for(const c of sites){if(again)c.open=false;const no=!(n<ATONCE&&all<ATONCE+4||c.open&&c.k01>.01);if(!no){c.open=true;all++;if(!jam(c))n++}if(c.chalk!==no){c.chalk=no;ch=true}}return ch};
 const mine=(c,o)=>o===c||!!o&&(o.site===c||o.src&&o.src.site===c);
 function ring(c,k){if(!c.ring){const X=c.f[0]/2+.35,Z=c.f[1]/2+.35,L=[[X*.35,Z],[-X*.4,Z],[X,Z*.35],[-X,Z*.3],[X*.85,Z],[-X*.85,Z],[X*.3,-Z],[-X*.4,-Z],[X,-Z*.5],[-X,-Z*.5]].map(([a,b])=>{const s=Math.sin(c.yaw),n=Math.cos(c.yaw);return[c.x+a*n+b*s,c.z-a*s+b*n]}),ok=L.filter(q=>!G.world.free||G.world.free(q[0],q[1],.2));c.ring=ok.length?ok:[L[0]]}return c.ring[k%c.ring.length]}
 function drop(c){c.alive=false;for(const f of c.off)f&&f();c.off.length=0;const i=sites.indexOf(c);if(i>=0)sites.splice(i,1);const Q=d().home.queue,j=Q?Q.indexOf(c.ref):-1;if(j>=0)Q.splice(j,1);sort();look.gone(c);look.changed()}
 /* ---- the sum. b seconds of building and f of fetching go by; live: Will may be watching ---- */
 let budget=null,only=null;
 function step(b,f,live){if(!sites.length)return false;const P=live?crew():C,act=sites.filter(c=>!c.chalk&&(!only||only.includes(c))),jobs=[],busy={};let moved=false;
  for(const c of act){let any=false;c.src={};for(const k in c.need){any=true;if(busy[k])continue;const s=source(c,k,live);if(s){if(s!=='wild'&&c.node&&c.node.k===k)c.node=null;busy[k]=1;c.src[k]=s;jobs.push([c,k,s])}else if(c.node&&c.node.k===k)c.node=null}if(!any&&c.o.wait&&!c.going){c.going=true;if(c.o.start)c.o.start(c);look.changed()}if(!any)c.node=null}
  /* who may go on: as far as the material reaches */
  const go=act.filter(c=>c.going&&c.k01<c.have-1e-6&&(c.here||(c.w+=b,c.st.w=c.w)>DAY));
  const nf=jobs.length?go.length?P.n/2:P.n:0;let nb=go.length?P.n-nf:0;const pool=P.free.slice();
  for(const c of act){let own=0,strong=0,n=0;if(go.includes(c)){own=Math.min(8,nb);nb-=own;
     if(c.crew==='flow'&&c.here)strong=6;else for(;n<c.max&&pool.length;n++){const j=pool.findIndex(q=>c.fit.includes(q.a));pool.splice(Math.max(0,j),1);strong+=j<0?3:4}
     if(live){let sq=0;for(const s of G.sprouts.list||[])if(s.state==='work'&&mine(c,s.target)&&Math.hypot(s.pos.x-c.x,s.pos.z-c.z)<c.rad+2.2)sq++;own=Math.min(8,own+sq);c.squad=sq;
      const q=G.battle&&G.battle.buddy;if(q&&q.pos&&q.data&&n<c.max&&!G.battle.active&&Math.hypot(q.pos.x-c.x,q.pos.z-c.z)<14)strong+=c.fit.includes(bond(q.data))?4:3}}
   c.want=own+strong;c.bud=n;c.spr=own}
  for(const c of go){/* they come one after the other */if(live)c.H+=clamp(c.want-c.H,-6*b,1.6*b);else c.H=c.want;c.speed=speedOf(c.H+(c.o.base||0));const stop=Math.max(0,c.T*(1-c.have)),was=c.st.con;c.st.con=Math.max(stop,was-b*c.speed);if(c.st.con<was)moved=true}
  for(const c of act)if(!go.includes(c)&&live){c.H=Math.max(0,c.H-3*b);if(c.have>=1)c.speed=speedOf(c.H+(c.o.base||0))}
  if(jobs.length){const each=nf/jobs.length;for(const[c,k,s]of jobs)if(bring(c,k,s,each,f,live))moved=true}
  for(const c of act)if(c.st.con<=1e-6&&!sum(c.need)){finish(c,!live);moved=true}
  return moved||jobs.length>0}
 const source=(c,k,live)=>{if(pile.n(k)>=1)return'pile';if(heap(k))return'heap';if(!KIND[k])return null;if(!live)return budget[k]>=1?'wild':null;/* one tree or rock at a time */if(c.node&&c.node.k!==k&&c.need[c.node.k]&&c.node.n.alive)return null;if(c.node&&c.node.k===k&&c.node.n.alive&&!c.node.n.hidden&&spare(k)>=0)return'wild';const n=nodeFor(c,k);if(n){c.node={k,n};return'wild'}return null};
 const lack=(c,k,n)=>{const m=Math.min(n,c.need[k]||0);if(m>0){c.need[k]-=m;c.got[k]=(c.got[k]||0)+m;if(!c.need[k])delete c.need[k]}return m};
 function bring(c,k,s,n,f,live){const wildly=s==='wild',R=n*(wildly?FROMWILD*(HARD[k]&&!C.strong?1/2:1):FROMPILE);c.acc[k]=(c.acc[k]||0)+R*f;let did=false;
  if(wildly&&live){c.node.p=c.acc[k]/AVG[k];if(c.acc[k]>=AVG[k]){c.acc[k]-=AVG[k];const n1=c.node.n,q=G.flora.hitNode(n1,9,{crew:1,pos:c.pos});c.node=null;c.last=n1.pos;if(q){const m=Math.min(q.n,c.need[k]||0);hand(c,k,q.n);look.fell(c,k,m,n1)};did=true}return did}
  while(c.acc[k]>=1&&c.need[k]){if(wildly){if(budget[k]<1)break;budget[k]--;W.book.taken++}else if(s==='pile'){if(pile.take(k,1)<1)break;W.book.taken++}else{const r=heap(k);if(!r)break;r.b.store-=1;W.book.taken++}c.acc[k]-=1;lack(c,k,1);W.book.built++;did=true}if(c.acc[k]>=1)c.acc[k]=.99;return did}
 /* a whole tree at once: this site first, then whoever else wants some, the rest goes to the pile */
 function hand(c,k,n){W.book.taken+=n;for(const o of[c,...sites])if(n>0){const m=lack(o,k,n);W.book.built+=m;n-=m}if(n>0){W.book.spare+=n;pile.add(k,n)}}
 function finish(c,quiet){drop(c);const st=c.st,o=c.o;delete st.con;delete st.T;delete st.need;delete st.got;delete st.w;if(o.done)o.done(quiet);G.emit('siteDone',{ref:c.ref,k:c.k,quiet:!!quiet});if(!quiet)look.cheer(c);G.save.write()}
 /* time that nobody watched, 20 s at a time (home-jobs.js). While the game was shut everything there goes at .3: fetching too, but building goes on in full.
    Trees are not felled then, but no more is fetched than there is and than grows back */
 let budAt=-1,bud={};W.pass=(sec,o)=>{if(!sites.length||!(sec>0))return;const full=o&&o.away?sec/.3:sec;crew(true);const fresh=budAt!==G.time;budAt=G.time;for(const k in KIND){const u=nodes(k).length*2/3*AVG[k];bud[k]=Math.min(u,fresh?Math.max(0,spare(k))*AVG[k]:(bud[k]||0)+u*sec/GROWS)}budget=bud;const n=Math.ceil(full/4);for(let i=0;i<n&&sites.length;i++)step(full/n,sec/n,false);budget=null;look.changed()};
 /* the yard and the pipes hand their sites in a moment after the hours away were reckoned up: they get theirs in the next frame */
 let gone=0,goneAt=-1;const late=[],after=()=>{const L=late.splice(0).filter(c=>c.alive),t=gone;gone=0;if(L.length&&t>0){only=L;try{pass(t,{away:true})}finally{only=null}}};const pass=W.pass;W.pass=(sec,o)=>{if(o&&o.away){if(goneAt!==G.time)gone=0;goneAt=G.time;gone+=sec}pass(sec,o)};
 /* ---- by hand ---- */
 const pocket=c=>{for(const k in c.need){const n=Math.min(c.need[k],Math.floor(res()[k]||0));if(n>0)return[k,n]}return null};
 W.give=ref=>{const c=W.of(ref);if(!c)return 0;let all=0,q;while((q=pocket(c))){res()[q[0]]-=q[1];G.emit('spend',{[q[0]]:q[1]});lack(c,q[0],q[1]);all+=q[1];if(G.fx.number)G.fx.number(v.set(c.front.x,c.y+1.7+all*.02,c.front.z),'+'+q[1]+' '+unit(q[0],q[1]),'#ffe9a0')}
  if(all){W.book.taken+=all;W.book.built+=all;look.landed(c);G.audio.play('place',{pos:c.front});if(G.player.model.play)G.player.model.play('build')}return all};
 W.first=ref=>{const Q=d().home.queue,i=Q?Q.indexOf(ref):-1;if(i<0)return false;Q.splice(i,1);Q.unshift(ref);sort(true);look.changed();return true};
 W.back=(ref,quiet)=>{const c=W.of(ref);if(!c)return false;const got={...c.got};drop(c);for(const k of['con','T','need','got','w'])delete c.st[k];for(const k in got){W.book.back+=got[k];pile.add(k,got[k])}if(c.o.undo)c.o.undo(quiet);if(!quiet){if(G.fx.burst)G.fx.burst('dust',v.set(c.x,c.y+.6,c.z),{n:20});G.audio.play('break',{pos:c.pos})}G.save.write();return true};
 W.go=(ref,on=true)=>{const c=W.of(ref);if(c)c.here=!!on;return!!c};
 W.of=ref=>sites.find(c=>c.ref===ref)||null;W.add=add;
 const clock=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+':'+String(s%60).padStart(2,'0')};W.clock=clock;
 W.text=c=>Object.keys(c.need).map(k=>(c.got[k]||0)+' of '+((c.got[k]||0)+c.need[k])+' '+unit(k,(c.got[k]||0)+c.need[k])).join(', ');
 const brief=c=>c.chalk?'waits its turn':sum(c.need)?W.text(c):clock(c.left_s);
 /* what it waits for. All of these are ours */
 const SAY={wood:'Wood. The trees round here are all down. They grow back.',stone:'Stone. There are six rocks round here and we ate them. They grow back.',berry:'Berries. The bushes are bare. Give them a minute.',fiber:'Fiber. The reeds are all cut. Give them a minute.',
  ore:'Ingots. The kiln is out of ore, and none grows here. Dig some up, or send EMBER.',petal:'Petals. They do not grow on trees here. Pip has them, and Pip wants berries.',heart:'Hearts. You cannot fetch those. You have to be nice to somebody.'};
 const lacks=c=>{for(const k in c.need)if(pile.n(k)<1&&!heap(k)&&!(KIND[k]&&(c.node&&c.node.k===k||spare(k)>0)))return k;return''};
 /* nothing comes and nothing can be built until something does */
 W.stuck=c=>!c.chalk&&!!lacks(c)&&!(c.going&&c.k01<c.have-1e-6);
 W.why=ref=>{const c=typeof ref==='string'?W.of(ref):ref;if(!c)return'';if(c.chalk)return'Six at a time. This one is next. Or the one after.';const k=lacks(c);if(!k)return'';if(k==='ingot')return!H.has('kiln')?(sites.some(q=>q.k==='kiln')?'Ingots. The kiln is not up yet. First that, then this.':'Ingots. There is no kiln here. Build one, or this stays a nice piece of string.'):(res().ore||0)+pile.n('ore')<1?SAY.ore:'Ingots. The kiln is on it.';return SAY[k]||'It needs '+k+'.'};
 /* the choices for a site, also shown on a building that waits for its upgrade: [[words,fn],...] */
 W.options=ref=>{const c=W.of(ref);if(!c)return[];const L=[],g=pocket(c);if(g)L.push(['Give '+g[1]+' '+unit(g[0],g[1]),()=>W.give(ref)]);if(sites.length>1&&sites[0]!==c)L.push(['This one first',()=>{W.first(ref);G.audio.play('tick')}]);if(!c.o.keep)L.push([c.o.wait?'Forget the upgrade':'Take it back',()=>W.back(ref)]);return L};
 async function use(c){if(pocket(c)){W.give(c.ref);return}const L=W.options(c.ref),w=W.why(c),t=sum(c.need)?W.text(c)+'.'+(w?' '+w:' The crew is getting it.'):c.crew==='flow'&&!c.here?'Everything is here except the plumbers.':clock(c.left_s)+' to go.',i=await G.ui.choice(c.name+': '+t,[...L.map(q=>q[0]),'Leave']);if(L[i]&&c.alive)L[i][1]()}
 W.today=()=>sites.map(c=>({ref:c.ref,name:c.name,left:Math.ceil(c.left_s),need:{...c.need},stage:c.stage}));
 /* ---- every frame ---- */
 const saidT={};let tick=0,ends=[],endT=0;
 function tell(c){/* it says early what it cannot get, once for each thing, while you are there */const k=lacks(c);if(!k||c.told[k]||c.chalk||KIND[k]||toWill(c)>40||!G.playing)return;c.told[k]=1;/* six things that wait for the same ingots are one word, not six */if(G.time<(saidT[k]||0))return;saidT[k]=G.time+300;const w=W.why(c);if(w)G.ui.toast(c.name+': '+w,{icon:c.k||k})}
 const kilnFirst=()=>{/* something waits for ingots and the kiln is on the list: the kiln goes first by itself */const k=sites.find(c=>c.k==='kiln'&&!c.up);if(k&&!H.has('kiln')&&sites.indexOf(k)>0&&sites.some(c=>c.need.ingot)&&sites.indexOf(k)>sites.findIndex(c=>c.need.ingot)){W.first(k.ref)}};
 function hands(dt){for(const c of sites){const n=Math.round(c.H);if(n!==c.hands){c.hands=n;if(c.r)G.emit('hands',{i:c.i,n})}/* the first cottage: somebody of the squad walks over by himself in the end */c.idle=c.squad?0:c.idle+dt;c.wants=!!c.o.base&&!c.squad&&c.idle>20&&toWill(c)<25;if(c.wants&&G.time>(c.asked||0)){c.asked=G.time+2.5;const w=G.sprouts.work;if(w&&w.help)w.help(c)}}}
 W.done=t=>{ends.push(t);endT=2.5};
 W.update=dt=>{const m=G.mode;if(m==='title')return;if(late.length)after();if(m!=='menu'){if((tick+=dt)>=.1){const t=Math.min(tick,.5);tick=0;step(t,t,true);hands(t)}if((W.slow=(W.slow||0)-dt)<=0){W.slow=1;kilnFirst();if(sites.length>ATONCE&&sort())look.changed();for(const c of sites)tell(c)}
   if(ends.length&&G.playing&&!(G.story&&G.story.busy)&&!G.player.frozen&&(endT-=dt)<=0){G.ui.toast('While you were out: '+(L=>L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0])([...new Set(ends)].map(t=>{const n=ends.filter(q=>q===t).length;return n>1?t.replace(/^the /,['','','two ','three ','four ','five '][n]||n+' ')+'S':t}))+' got finished.',{icon:'check'});ends=[]}}
  look.update(dt)};
 W.clear=()=>{for(const k in saidT)delete saidT[k];gone=0;late.length=0;while(sites.length){const c=sites.pop();c.alive=false;for(const f of c.off)f&&f();look.gone(c)}tick=0;ends=[];crewT=0;wildT=0;wild={};look.changed()};
 W._step=step;W._crew=crew;W._spare=spare;const look=W.look=createLook(G,W,H,{pile,crew,toWill,mine});return W}
