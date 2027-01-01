/* Habits: the small things people do by themselves at the places life.js brings them to. Corbin asks, the guard nods off, Ruby runs, the sprout lover hands out hats, the lamps come on.
   Each is a short script (a generator): yield a number of seconds, or a promise. It has the person only as 'self', so a tale or a moment may take them at any time. */
import {angDiff} from '../core/kit.js';import {TABLE} from './life-days.js';import {KISSES,LINES} from './life-lines.js';import {createRiver} from './life-river.js';import {createGuards} from './life-guards.js';
export function createHabits(G,T,L,X){const{R,H,since,place,think,cycle,seen,vis,near,still,PLACES,LAMPT}=X,N=T.npcs,P=()=>G.player,on=id=>{const n=N[id];return n&&n.L&&!n.none&&!n.hidden?n:null},d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const shut=j=>{try{j.g.return()}catch(e){}};/* what it borrowed is given back, however it ends */
 const river=createRiver(G,{seen:(...a)=>X.seen(...a),near:(...a)=>X.near(...a),set:(n,a,i)=>L.act(n.L.id,a,i)});
 const jobs=[];let t1=0,t2=0,day=0,lampS='';const cool={};let camp='';
 const safe=()=>G.mode==='play'&&!(G.battle&&(G.battle.active||G.battle.guardian))&&!(G.guardians&&G.guardians.event)&&!(G.story&&G.story.busy)&&!(G.ui&&(G.ui.talking||G.ui.meeting))&&!T.talking;
 const at=(n,key)=>n&&n.L.st==='at'&&n.L.key===key&&!n.by;
 const set=(n,act,item)=>{L.act(n.L.id,act,item)};
 function run(n,gen){n.by='self';n.L.mine=1;const j={n,g:gen,t:0,p:null};n.L.job=j;jobs.push(j)}
 function end(j){const i=jobs.indexOf(j);if(i>=0)jobs.splice(i,1);const n=j.n;shut(j);if(n.L.job!==j)return;n.L.job=null;if(n.L.mine){n.L.mine=0;n.by=null;n.L.w=null;n.L.up=n.L.place&&n.L.place.near||null;think(n,false)}}
 const drop=n=>{const j=n.L.job;n.L.mine=0;n.L.job=null;n.by=null;if(j){const i=jobs.indexOf(j);if(i>=0)jobs.splice(i,1);shut(j)}};
 function step(j,dt){if(j.t>0&&(j.t-=dt)>0)return;if(j.p==='wait')return;const r=j.g.next(j.v);j.v=undefined;if(r.done){end(j);return}if(typeof r.value==='number')j.t=r.value;else if(r.value&&r.value.then){j.p='wait';r.value.then(v=>{j.v=v;j.p=null})}}
 /* ---- Corbin ---- */
 const FLOAT=1.95;/* how far in front of him the float lies */
 const ASK='Can I get a kiss?',KIDS={RUBY:1,PIP:1};/* never them */
 /* how he stands when he asks Will: a step to the side of the line from the camera, so the rose is in the picture and not behind Will's back */
 const beside=(n,p)=>{const c=G.camera.position,back=Math.atan2(p.x-c.x,p.z-c.z);let a=Math.atan2(n.pos.x-p.x,n.pos.z-p.z);const off=angDiff(back,a),k=innerWidth<innerHeight?.62:.5;if(Math.abs(off)<k)a=back+(off<0?-k:k);return[p.x+Math.sin(a)*1.75,p.z+Math.cos(a)*1.75]};
 function*kiss(n,who,pos){set(n,'',null);for(let i=0;i<5;i++){const p=pos();if(!p)break;const dx=n.pos.x-p.x,dz=n.pos.z-p.z,d=Math.hypot(dx,dz)||1,q=who==='WILL'?beside(n,p):[p.x+dx/d*1.8,p.z+dz/d*1.8];if(d<2.3&&(who!=='WILL'||Math.hypot(q[0]-n.pos.x,q[1]-n.pos.z)<.6))break;if(d>13)return;yield L.send('KISS',q,{speed:2.1})}
  const p=pos();if(!p||d2(p,n.pos)>4)return;n.face=Math.atan2(p.x-n.pos.x,p.z-n.pos.z);set(n,'offer');if(n._m)n._m.play('offer');if(G.voice&&G.voice.over)G.voice.over('KISS',ASK);yield 2.5;set(n,'droop');if(G.audio&&near(n,14)&&who==='WILL')G.audio.play('talk',{pos:n.pos,vol:.25});yield 1.8;set(n,'')}
 function asks(){const n=on('KISS');if(!at(n,'woods')||!safe())return;const p=P(),q=p.pos,d=d2(q,n.pos);
  if(d<9&&d>1&&G.time>(cool.WILL||0)&&!p.sneaking&&!(p.aim&&p.aim.active)&&!p.gliding&&!p.swimming&&!p.frozen){cool.WILL=G.time+90;run(n,kiss(n,'WILL',()=>p.pos));return}
  for(const o of T.list){if(o===n||o.hidden||!o.L||KIDS[o.id]||d2(o.pos,n.pos)>9||G.time<(cool[o.id]||0))continue;cool[o.id]=G.time+200;run(n,kiss(n,o.id,()=>o.hidden?null:o.pos));return}
  const b=G.battle&&G.battle.buddy;if(b&&b.out&&b.pos&&d2(b.pos,n.pos)<9&&G.time>(cool.buddy||0)&&d<14){cool.buddy=G.time+240;run(n,kiss(n,'buddy',()=>b.pos));return}
  if(near(n,60)&&G.time>(cool.sign||0)&&d>9){cool.sign=G.time+50;run(n,sign(n))}}
 function*sign(n){yield L.send('KISS','signask');set(n,'offer');yield 3;set(n,'droop');yield 2.4;set(n,'');yield 1}
 /* at the supper he goes round the table and asks every grown-up there. Every one of them answers (KISSES in life-lines.js), and nobody else speaks until he has sat down again */
 function*table(n){const V=G.voice,ids=L.supper.ids.filter(id=>id!=='KISS'&&!KIDS[id]),key=id=>{const o=N[id];return o.pos.z<TABLE[1]?o.pos.x:1000-o.pos.x};ids.sort((a,b)=>key(a)-key(b));const hear=()=>Math.hypot(P().pos.x-TABLE[0],P().pos.z-TABLE[1])<14;n.mum=1;
  try{for(const id of ids){const o=on(id);if(!o||o.sit==null)continue;const s=o.pos.z<TABLE[1]?-1:1;if(!(yield L.send('KISS',[o.pos.x+.5,o.pos.z+s*1.05],{speed:2.2})))return;const m=o._m,A=KISSES[id],turn=()=>{o.turn={x:n.pos.x,z:n.pos.z}};n.face=Math.atan2(o.pos.x-n.pos.x,o.pos.z-n.pos.z);set(n,'offer');if(n._m)n._m.play('offer');turn();
    if(hear()&&V&&V.play&&A&&safe()){for(let i=0;i<8&&V.busy;i++)yield .4;let done=0;V.play([['KISS',ASK,{act:'offer',wait:.1}],[id,A[0],{face:A[2],wait:.25}]],{need:()=>hear()&&n.by==='self'?true:'cut'}).then(()=>{done=1});for(let i=0;i<40&&!done;i++){if(V.now===id&&n.L.act!=='droop')set(n,'droop');yield .2}}
    else{yield 2;if(m)m.play('talk')}set(n,'droop');yield .9;o.turn=null;set(n,'')}}finally{n.mum=0;for(const id of ids)if(N[id])N[id].turn=null}}
 /* ---- Ruby: never still, never in the water, never more than fourteen metres from Mama ---- */
 function spot(n,r0,r1){const m=N.MAMA.hidden?{x:-330,z:-15}:N.MAMA.pos;for(let i=0;i<16;i++){const a=Math.random()*6.283,r=r0+Math.random()*(r1-r0),x=m.x+Math.sin(a)*r,z=m.z+Math.cos(a)*r;if(R.ok(x,z,.4)&&H(x,z)>.45&&Math.hypot(x-n.pos.x,z-n.pos.z)>2)return[x,z]}return null}
 function*play(n){let k=0;for(;;){if(k++%3===2){/* the car flies, and now she wants it back */set(n,'');n.model&&n._m&&n._m.play('throw');yield .5;n.L.item=null;const p=spot(n,3,11);if(p)yield L.send('RUBY',p,{speed:4.4});set(n,'',"toycar");if(n._m)n._m.play('cheer');yield 1.4}else{const p=spot(n,3,12);if(p)yield L.send('RUBY',p,{speed:3+Math.random()*1.6,item:'toycar'});if(Math.random()<.45&&n._m)n._m.play(Math.random()<.5?'cheer':'point');yield .5+Math.random()*2.2}}}
 /* ---- hats, up to three, on whoever has none ---- */
 const bare=()=>(G.sprouts&&G.sprouts.list||[]).filter(s=>s._hat).length>2?[]:(G.sprouts&&G.sprouts.list||[]).filter(s=>!s.hat&&!s._hat&&s.pos&&d2(s.pos,P().pos)<7);
 const HATLINE=LINES.HATS.over.find(l=>/^Hold still/.test(l.t)).t;
 function*hats(n){n.mum=1;try{let told=0;const L0=bare().slice(0,3-G.sprouts.list.filter(s=>s._hat).length);for(const s of L0){n.face=Math.atan2(s.pos.x-n.pos.x,s.pos.z-n.pos.z);const dx=s.pos.x-n.pos.x,dz=s.pos.z-n.pos.z,d=Math.hypot(dx,dz)||1;if(d>1.3&&d<7)yield L.send('HATS',[n.pos.x+dx/d*(d-.8),n.pos.z+dz/d*(d-.8)],{speed:2,item:'needles'});set(n,'',null);yield .1;set(n,'hatput',null);if(!told&&G.voice){if(G.voice.now==='HATS'&&!G.voice._.job)G.voice.stop();for(let i=0;i<8&&G.voice.busy;i++)yield .3;told=G.voice.over('HATS',HATLINE,{now:1,face:'happy'})?1:0}yield 1.1;s._hat=1;L.D.hats++;G.sprouts.hat&&G.sprouts.hat(s,true);if(G.fx.burst)G.fx.burst('puff',s.pos,{n:4,size:.5});yield 1.1}set(n,'')}finally{n.mum=0}}
 const guards=createGuards(G,T,L,{run,set,at,on,near,d2,safe});
 /* ---- the King's Servant sleeps on his feet until you are near ---- */
 function*nod(n){set(n,'doze');for(let t=0;t<14;t+=.25){if(d2(P().pos,n.pos)<9)break;yield .25}set(n,'');if(n._m)n._m.play('straighten');yield 1.2}
 /* somebody at his feet: he comes out from under the van until they have gone */
 function*out(n){set(n,'');do yield 1;while(d2(P().pos,n.pos)<7);yield 2}
 function*jolt(n,act,t){set(n,act);yield t;set(n,'')}
 function*give(n){/* two coffees: one is put down, looked at, and picked up again */set(n,'dab',"mugs");n.L.act='';yield 2;if(n._m)n._m.play('offer');yield 2.2;set(n,'');yield 2.6;set(n,'sip',"mugs");yield 14}
 /* the supper table comes out of the house with the big kitchen */
 function carry(){A.trips=1;A.tripT=40;A.got=0;const who=['BAKER','LAMPER'].map(on).filter(n=>n&&!n.by);if(!who.length){A.tripT=6;return}who.forEach((n,i)=>run(n,trip(n,i)))}
 function*trip(n,i){for(let k=0;k<2;k++){if(!(yield L.send(n.L.id,[-177.4+i*.9,117.3],{speed:2.4})))return;yield .6;n.L.item='crate';if(!(yield L.send(n.L.id,[TABLE[0]+1.6-i*3.4+k*.6,TABLE[1]+1.9],{speed:1.7,item:'crate',face:{x:TABLE[0],z:TABLE[1]}})))return;yield .5;n.L.item=null;if(n._m)n._m.play('straighten');if(A.trips){A.got++;G.things.table&&G.things.table(A.got);if(A.got>3)A.trips=0;R.clear()}yield 1.2}}
 const A={trips:0,tripT:0,got:0,guards,
  reset(){guards.reset();for(const j of jobs.splice(0)){shut(j);j.n.L.job=null;j.n.L.mine=0;j.n.by=null}for(const k in cool)delete cool[k];lampS='';day=0;t1=0;A.out=A.ev=undefined;A.trips=0;camp='';river.reset();if(G.save.d.life){A.camps();A.lamps()}},drop,
  /* Sav takes the beam. (id,x,z,{up}) is the tales' */
  begin(n,w,quick,wasIn){if(n.L.id!=='SAV'||quick||!wasIn)return false;const l=n.L,q=l.place;if(!seen(q.x,q.z,8,95)||!G.moments||!G.moments.beam)return false;const x=q.near?q.near[0]:q.x,z=q.near?q.near[1]:q.z;n.by='self';l.mine=1;l.beam=1;n.pos.set(x,G.world.groundAt(x,z,H(x,z)+.4),z);n.face=n.yaw=q.yaw||0;const done=()=>{l.beam=0;if(n.by!=='self')return;l.mine=0;n.by=null;n.hidden=false;l.st='at';l.act='';n.sit=null;l.w=null;think(n,false)};let r;try{r=G.moments.beam('SAV',x,z,{up:false})}catch(e){console.error('beam',e)}r&&r.then?r.then(done,done):done();return true},
  /* going away with somebody watching */
  leave(n){const l=n.L;if(l.id==='SAV'&&G.moments&&G.moments.beam){n.by='self';l.mine=1;l.act='';n.sit=null;const done=()=>{if(n.by==='self'){l.mine=0;n.by=null}n.hidden=true;l.st='in';l.key='away';n.go=null;l.w=null;think(n,true)};const up=l.up,go=()=>{if(n.by!=='self')return;let r;try{r=G.moments.beam('SAV',n.pos.x,n.pos.z,{up:true})}catch(e){}r&&r.then?r.then(done,done):done()};/* off the bench first */if(up)L.send('SAV',up,{speed:1.6}).then(go);else go();return}
   /* everybody else walks off until nobody looks */const c=P().pos;let p=null,bs=-1;for(let i=0;i<16;i++){const a=i*.393,x=n.pos.x+Math.sin(a)*26,z=n.pos.z+Math.cos(a)*26;if(!R.ok(x,z,.5))continue;const s=Math.hypot(x-c.x,z-c.z)-(seen(x,z,1.8,95)?20:0);if(s>bs){bs=s;p=[x,z]}}l.place=p?{x:p[0],z:p[1],yaw:null,h:null,near:null,lift:0,deck:0,key:'away'}:null;l.kind='in';l.house=null;if(!p){n.hidden=true;l.st='in';return}l.st='go';l.act='';X.go(n,p[0],p[1])},
  arrive(n,k,quiet){if(k==='give'&&!quiet)run(n,give(n));if(k==='plant'){const O=L.D;if(O.bedDay!==G.sky.day){O.bedDay=G.sky.day;O.bed=Math.min(10,(O.bed||0)+1)}if(G.things.grow)G.things.grow('erin',O.bed)}},
  track(n,name,go){if(name==='dogs'&&G.pack&&G.pack.walk){if(go)G.pack.walk(n.L.tr?n.L.tr.P:null,'MARCUS',()=>n.L.st==='track'&&n.L.tr?n.L.q*n.L.tr.v:-1);else G.pack.walk(null)}},
  stop(n,s){const l=n.L;if(s.k==='lamp'){const lit=G.save.d.sigils.length>=LAMPT[s.l],on=l.key==='lampsOn',q=G.things.lamps&&G.things.lamps[s.l];if(q){n.yaw=Math.atan2(q.x-n.pos.x,q.z-n.pos.z)}if(n._m&&near(n,60)){n._m.play(lit?'light':'shrug')}if(on&&lit&&near(n,40))G.audio.play('lamp',{pos:n.pos,vol:.5})}
   else if(s.k==='post'){let b=null,bd=9;for(const o of T.posts){const d=d2(o,n.pos);if(d<bd){bd=d;b=o}}if(b)n.yaw=Math.atan2(b.x-n.pos.x,b.z-n.pos.z)}},
  /* the lamps: his doing while he is on his round, else the clock's */
  lamps(){const own=G.asks&&G.asks.lamps,h=G.sky.hour,n=N.LAMPER,l=n&&n.L,n1=G.save.d.sigils.length;let s='';for(let i=0;i<8;i++){if(own){/* an ask has them (the date) */s+=own[i]?1:0;continue}let on;const off=X.line('lampsOff'),up=X.line('lampsOn'),sOn=up.stops.find(q=>q.l===i),sOff=off.stops.find(q=>q.l===i);
    if(l&&l.tr===up&&l.st==='track')on=l.q>=sOn.t0+1.2;else if(l&&l.tr===off&&l.st==='track')on=l.q<sOff.t0+.4;else on=h>=17.4?since(h,17.4)>=sOn.t0+1.2:h<6||since(h,6)<sOff.t0;s+=on&&n1>=LAMPT[i]?1:0}
   if(s===lampS)return;for(let i=0;i<8;i++)if(s[i]!==lampS[i]){const on=s[i]==='1';if(G.things.lamp)G.things.lamp(i,on);if(lampS)G.emit('lamp',{i,on})}lampS=s},
  camps(){const c=L.ctx,h=G.sky.hour,t=G.things;if(!c)return;const a=c.rd===1&&h>=13.6||c.rd===2&&h<6.6,b=c.rd===2&&h>=13.6||c.rd===3&&h<6.6;if(t.camp&&camp!==a+'|'+b){camp=a+'|'+b;t.camp('hollow',a);t.camp('east',b)}
   const out=!!L.supper&&h>=16.5||!!(L.D.sup&&L.D.sup.day===c.day-1&&h<6)||c.n>=4;if(out!==A.out){const was=A.out;A.out=out;if(out&&was===false&&G.playing&&seen(TABLE[0],TABLE[1],1.6,60)&&near({pos:{x:TABLE[0],z:TABLE[1]}},60))carry();else{A.trips=0;if(t.table)t.table(out)}R.clear()}
   /* carried out in four goes; if nobody is left to carry, it is done all the same */if(A.trips>0&&(A.tripT-=.4)<=0){A.trips=0;t.table&&t.table(true)}const ev=!!L.supper&&h>=19&&h<21.5;if(ev!==A.ev){A.ev=ev;G.emit('supper',{on:ev})}},out:false,ev:false,
  river,update(dt,pl){river.update(pl?dt:0,L.ctx);guards.update(dt);for(const j of jobs.slice()){if(j.n.L.job!==j){const i=jobs.indexOf(j);if(i>=0)jobs.splice(i,1);continue}/* the day went on: leave it at that */if(pl)step(j,dt)}
   if((t2-=dt)<=0){t2=.4;for(const n of L.list)if(n.go&&n.go.v>3&&!n.hidden&&near(n,45)&&G.small&&G.small.spook)G.small.spook(n.pos,5);A.lamps();A.camps()}
   if((t1-=dt)>0||!pl)return;t1=.3;asks();let n;const p=P();
   /* Derek's float sends out rings on the lake; what Marcus waters gets wet */
   if((n=on('DEREK'))&&n.L.act==='fish'&&near(n,45)&&(cool.float=(cool.float||0)-.3)<=0){cool.float=1.5;const x=n.pos.x+Math.sin(n.yaw)*FLOAT,z=n.pos.z+Math.cos(n.yaw)*FLOAT,y=G.world.waterAt(x,z);if(y!==null&&G.fx.ring)G.fx.ring({x,y:y+.04,z},{color:'#f0fbff',r:.75,t:1.3})}
   if((n=on('MARCUS'))&&n.L.act==='pee'&&near(n,22)&&n._m&&n._m.playing==='pee'&&G.fx.burst)G.fx.burst('petal',{x:n.pos.x+Math.sin(n.yaw)*.64,y:n.pos.y+.24,z:n.pos.z+Math.cos(n.yaw)*.64},{n:2,size:.35,color:'#ffe04a'});
   /* a script does not outlive the hour it belongs to */
   for(const j of jobs.slice()){const w=X.want(j.n)[0]+X.want(j.n)[2];if(w!==j.w0){if(j.w0!==undefined)end(j);else j.w0=w}}
   if(at(n=on('RUBY'),'play')&&near(n,90))run(n,play(n));if(at(n,'carpool')&&near(n,75))run(n,river.toss(n));
   if((n=on('KISS'))&&!n.by&&/^table/.test(n.L.key)&&n.L.st==='at'&&L.supper&&cool.table!==G.sky.day&&G.sky.hour>19.3&&G.sky.hour<21&&near(n,60)){cool.table=G.sky.day;run(n,table(n))}
   if(at(n=on('HATS'),'hatwait')&&d2(p.pos,n.pos)<4&&safe()&&bare().length)run(n,hats(n));
   if((at(n=on('GUARD'),'guard')||at(n,'gate2'))&&near(n,90)&&d2(p.pos,n.pos)>9&&(cool.nod=(cool.nod||60)-.3)<=0){cool.nod=90+Math.random()*120;run(n,nod(n))}
   guards.tick(.3);
   if(at(n=on('DEREK'),'under')&&d2(p.pos,n.pos)<4.6)run(n,out(n));
   if((n=on('GASGUY'))&&!n.by&&n.L.st==='at'){if(p.gliding&&d2(p.pos,n.pos)<26)run(n,jolt(n,'thumbdown',3));else if(cool.two){cool.two=0;run(n,jolt(n,'two',7))}}
   if((n=on('GYM'))&&n.L.st==='track'){const v=p.vel?Math.hypot(p.vel.x,p.vel.z):0,w=d2(p.pos,n.pos);n.L.fast=w<8&&v>4.3?1.42:Math.max(1,(n.L.fast||1)-.05)}
   if(G.sky.day!==day){if(day)for(const s of G.sprouts&&G.sprouts.list||[])if(s._hat){s._hat=0;G.sprouts.hat&&G.sprouts.hat(s,false)}day=G.sky.day}},
  talked(id){if(id==='GASGUY')cool.two=1}};
 return A}
