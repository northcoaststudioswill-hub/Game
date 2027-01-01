/* G.staff: ERIN IS HR. She meets whoever is new, has a look at it, and writes one line. The words are staff-lines.js, the page is ui/ui-staff.js. A welcome and a joke: nothing here has to be done by you.
     line(uid) what she wrote, or '' while she has not met it · known(uid) · rows() [{uid,name,sp,lv,at:'party'|building's name|'',i,job,line}] sorted by what they do, for her file and for the phone · folder() what is in Marcus's, newest first
     greet(uid) she goes over now, if she can (tests, others) · busy · page(U,{frame,tile,ask,choose}) the page that ui-menu.js opens
   Who is new waits for her: once a day, by daylight, when Will is there and nothing else goes on. If there are three or more she staples them. Whoever she never got to see is filed quietly two mornings later.
   She only borrows herself (G.life.claim) and puts herself back. Event: filed{uid,n}. Saved in save.d.home: file{uid:number of the line}, fileDay, folder. */
import {hash} from './life-voice.js';import {sp} from '../core/data.js';import {dist2} from '../core/kit.js';import * as T from './staff-lines.js';import {createPage} from '../ui/ui-staff.js';
const R=Math.random,OWN=1000;/* numbers in the save: OWN is the line of its kind, below that one of the others */
export function createStaff(G,H){const HM=()=>G.save.d.home,box=()=>G.save.d.box,file=()=>{const h=HM();if(!h.file||typeof h.file!=='object')h.file={};return h.file},who=u=>box().find(b=>b.uid===u)||G.save.d.party.find(b=>b.uid===u)||null,num=u=>parseInt(hash(String(u)),36)||0;
 const V={key:'staff'};let job=null,gripe=null,gripeDay=-1,skip=0;const erin=()=>{const n=G.town&&G.town.npcs.ERIN;return n&&!n.hidden&&!n.none&&!n.off?n:null};
 /* ---- which line ---- */
 function others(b){const s=sp(b.sp),L=[];for(const t of s.t)L.push(...T.TYPE[t]);if(s.h>=1.8)L.push(...T.BIG);else if(s.h<=.9)L.push(...T.SMALL);return L.concat(T.ANY)}
 const text=(b,n)=>n>=OWN||n===undefined?T.KIND[b.sp]||T.FILED:others(b)[n%others(b).length]||T.FILED;
 /* the first of a kind gets its own line, the next one something for its type or its size. Never the same twice in the file while there is another */
 function write(b){const F=file();if(F[b.uid]!==undefined)return text(b,F[b.uid]);const all=box().concat(G.save.d.party),used=new Set(all.filter(o=>F[o.uid]!==undefined).map(o=>text(o,F[o.uid])));let n=OWN;if(!T.KIND[b.sp]||used.has(T.KIND[b.sp])){const L=others(b),s=num(b.uid);n=s%L.length;for(let i=0;i<L.length;i++)if(!used.has(L[(s+i)%L.length])){n=(s+i)%L.length;break}}F[b.uid]=n;return text(b,n)}
 V.known=u=>file()[u]!==undefined;V.line=u=>{const b=who(u),n=file()[u];return b&&n!==undefined?text(b,n):''};
 const waiting=()=>box().filter(b=>file()[b.uid]===undefined);V.waiting=waiting;
 /* ---- the file ---- */
 V.rows=()=>{const J=H.jobs||[],d=G.save.d,r=(b,at)=>{const j=at?null:J.find(j=>j.worker===b.uid),t=!at&&!j&&H.tasks&&H.tasks.of(b.uid),k=t?String(t.key):'';return{uid:b.uid,name:b.nick||b.sp,sp:b.sp,lv:b.lv,at:at?'party':j?j.n:'',i:j?j.i:-1,job:at?'Out with Will':j?'Works at the '+j.n:/^(dew|leaf|pick)$/.test(k)?'In the garden':t?'Lends a hand':H.what?H.what(b.sp):'',line:V.line(b.uid),k:at?9:j?0:t?1:2+['DIG','SMASH','CLIMB','GLIDE','SWIM','GLOW','DASH'].indexOf(H.talent?H.talent(b.sp):'')*.1}};
  return box().map(b=>r(b)).concat(d.party.map(b=>r(b,1))).sort((a,b)=>a.k-b.k||a.i-b.i||b.lv-a.lv)};
 const thick=()=>Math.min(T.FOLDER.length,4+(G.sky?G.sky.day:1)*2);V.folder=()=>{const n=HM().folder|0,L=T.FOLDER.slice(0,thick());const g=[];for(let i=0;i<Math.min(n,T.GRIPE.length);i++)g.push(T.GRIPE[(n-1-i)%T.GRIPE.length][1]);return g.concat(L.reverse())};
 /* ---- at the gate and in the yard ---- */
 const quiet=()=>G.mode==='play'&&!(G.battle&&(G.battle.active||G.battle.guardian))&&!(G.guardians&&G.guardians.event)&&!(G.tales&&G.tales.now)&&!(G.asks&&(G.asks.busy||G.asks.scene))&&!(G.moments&&G.moments.now)&&!(G.story&&G.story.busy)&&!(G.joins&&G.joins.busy)&&!(G.ui.talking||G.ui.meeting)&&!G.player.frozen&&!H.welcoming&&!(G.yard&&G.yard.busy);
 const over=(t,o)=>G.voice&&G.voice.over?G.voice.over('ERIN',t,Object.assign({now:1,far:16},o)):false,near=(p,r)=>dist2(p,G.player.pos)<r,snd=(n,p,vol=.4)=>{try{G.audio.play(n,{pos:p,vol})}catch(e){}};
 /* somebody Will can see, who is not in the middle of something */
 function pick(u){const L=H.crew&&H.crew.list||[],W=waiting();let b=null,bd=26;for(const a of L){if(u?a.b.uid!==u:!W.includes(a.b))continue;if(a.met||a.heart||/^(gift|feed|yard|wait|meet|bed|ring)$/.test(a.st))continue;const d=dist2(a.pos,G.player.pos);if(d<bd){bd=d;b=a}}return b}
 /* it stays where it is while she looks at it */
 const hold=a=>{a.st='idle';a.t=Math.max(a.t,1.2);a.tx=a.pos.x;a.tz=a.pos.z;a.pose=null;a.run=0;a.act=Math.max(a.act||0,1)};
 function*meet(n,a){const tall=a.m.height>1.45,A=(k,i)=>G.life.act('ERIN',k,i),b=a.b;const dx=n.pos.x-a.pos.x,dz=n.pos.z-a.pos.z,d=Math.hypot(dx,dz)||1,r=a.rad+1.05,W=G.world;
  if(d>14)over(T.HOLD,{t:1.8});let to=null;/* beside it as you see it, on her own side, so that nobody hides anybody */const c=G.camera.position,back=Math.atan2(c.x-a.pos.x,c.z-a.pos.z),sd=Math.sin(Math.atan2(dx,dz)-back)<0?-1:1;for(const q of[1.35,1.05,1.65,-1.35,-1.05,-1.65,.7,-.7,2.2,-2.2,3]){const an=back+q*sd,x=a.pos.x+Math.sin(an)*r,z=a.pos.z+Math.cos(an)*r;if(W.free(x,z,.34)&&Math.hypot(x-G.player.pos.x,z-G.player.pos.z)>.8){to=[x,z];break}}if(!to)return false;
  G.life.send('ERIN',to,{speed:d>9?3.6:2.4,face:{x:a.pos.x,z:a.pos.z},item:'book'});let t0=0;/* Will may stand on that very spot: beside it is good enough */const there=()=>n.L.st==='at'&&Math.hypot(n.pos.x-a.pos.x,n.pos.z-a.pos.z)<r+2;while(!there()&&t0<18)t0+=yield;if(!there())return false;const see=yaw=>{n.face=Math.atan2(a.pos.x-n.pos.x,a.pos.z-n.pos.z);a.yaw=yaw===undefined?Math.atan2(n.pos.x-a.pos.x,n.pos.z-a.pos.z):yaw};
  /* up. And down. And up again, if there is more of it */A('','book');see();a.m.play('notice');yield*wait(.6);A(tall?'faceup':'count','book');yield*wait(1.5);A(tall?'count':'','book');a.m.play('tilt');yield*wait(1.1);A('write','book');snd('rustle',n.pos,.3);yield*wait(2);
  const W1=waiting(),many=W1.length>2,t=write(b);let told=0;for(let q=0;q<3&&!(told=over(t,{t:Math.max(2.6,t.length/14)}));q+=yield);if(!told&&!G.ui.auto){delete file()[b.uid];return false}G.emit('filed',{uid:b.uid,n:1});HM().fileDay=G.sky.day;see();yield*wait(1.5);a.m.play(R()<.6?'happy':'look')||a.m.play('happy');yield*wait(Math.max(1.4,t.length/14-1.2));
  if(many){A('write','book');yield*wait(.7);for(const o of W1)if(o!==b){write(o);G.emit('filed',{uid:o.uid,n:W1.length})}for(let q=0;q<2&&!over(T.STACK);q+=yield);snd('clack',n.pos,.4);yield*wait(2)}else for(const o of W1)if(o!==b){write(o);G.emit('filed',{uid:o.uid,n:2})}
  A('',null);return true}
 function*wait(t){while(t>0)t-=yield}
 function start(a){const n=erin();if(!n||!a||job||gripe||!G.life||!G.life.claim('ERIN','staff'))return false;job={a,n,t:0,g:meet(n,a)};hold(a);const r=job.g.next(0);if(r.done){finish();return false}return true}
 function finish(){const j=job;job=null;if(G.life)G.life.release('ERIN','staff');skip=j&&HM().fileDay===G.sky.day?0:20;if(HM().fileDay===G.sky.day)G.save.write()}
 V.greet=u=>start(pick(u));Object.defineProperty(V,'busy',{get:()=>!!job||!!gripe});
 /* ---- complaints: somebody stands at her stand with one. She has a folder for that ---- */
 function complain(){const n=erin();if(!n||!H.tasks||n.by||n.L.key!=='stand'||n.L.st!=='at'||!near(n.pos,20)||!box().length)return false;const s=Math.sin(n.yaw),c=Math.cos(n.yaw),x=n.pos.x+s*1.5,z=n.pos.z+c*1.5;gripeDay=G.sky.day;gripe={n,t:0,s:0,k:T.GRIPE[(HM().folder|0)%T.GRIPE.length],on:0};gripe.task=H.tasks.add({key:'hr',x:n.pos.x,z:n.pos.z,r:1.25,yaw:n.yaw,fit:null,max:1,act:(a,dt)=>{gripe&&(gripe.on=a);if((a.act-=dt)>0)return;a.act=1.6+R();a.m.play(['notice','tilt','look','attack'][R()*4|0])}});return true}
 function hear(dt){const g=gripe,n=g.n;g.t+=dt;const stop=()=>{g.task.off();gripe=null;if(g.s)G.life.release('ERIN','staff')};if(g.t>40||!quiet()&&G.mode!=='menu'&&G.mode!=='talk'||!g.s&&(n.by||n.L.key!=='stand')||g.s&&n.by!=='staff'){stop();return}
  if(!g.s){if(g.on&&(g.w=(g.w||0)+dt)>3){if(!G.life.claim('ERIN','staff')){stop();return}g.s=1;g.w=0;n.face=Math.atan2(g.on.pos.x-n.pos.x,g.on.pos.z-n.pos.z);G.life.act('ERIN','','book')}return}
  g.w+=dt;if(g.s===1&&g.w>1){g.s=2;over(g.k[0]);G.life.act('ERIN','write','book')}else if(g.s===2&&g.w>4.4){g.s=3;HM().folder=(HM().folder|0)+1;if(g.on&&g.on.m)g.on.m.play('happy');G.emit('filed',{uid:'MARCUS',n:HM().folder})}else if(g.s===3&&g.w>5.6)stop()}
 /* ---- when ---- */
 /* the ones who were there before anybody wrote anything down */
 G.on('loaded',()=>{if(job)job=null;gripe=null;const h=HM();if(!h.file){const F=new Set(h.fresh||[]);for(const b of box())if(!F.has(b.uid))write(b)}for(const b of G.save.d.party)if(!V.known(b.uid))write(b);wait0=5});let wait0=4;
 G.on('newgame',()=>{job=null;gripe=null;wait0=4;gripeDay=-1});
 G.on('day',()=>{/* two mornings and she still has not seen it: then she asked around */const h=HM(),F=h.late||(h.late={});for(const b of box())if(!V.known(b.uid)){if(F[b.uid]&&F[b.uid]<G.sky.day-1){write(b);delete F[b.uid]}else if(!F[b.uid])F[b.uid]=G.sky.day}for(const u in F)if(V.known(u)||!who(+u||u))delete F[u]});
 /* whoever walks with you has been written down on the way. Nobody saw it, not even you */
 G.on('joined',({buddy,to})=>{if(to!=='box')write(buddy)});G.on('saving',()=>{const F=file(),all=new Set(box().concat(G.save.d.party).map(b=>String(b.uid)));for(const u in F)if(!all.has(String(u)))delete F[u]});
 V.update=dt=>{if(G.mode==='title')return;if(job){const j=job;if(G.mode==='menu'||G.mode==='talk')return;j.t+=dt;if(j.t>38||j.n.by!=='staff'||!H.crew.list.includes(j.a)||!quiet()&&G.mode==='play'&&(G.battle.active||G.story.busy)||G.mode==='scene'||!near(j.a.pos,45)){finish();return}hold(j.a);if(j.g.next(dt).done)finish();return}if(gripe){hear(dt);return}
  if((wait0-=dt)>0)return;wait0=.6;if(skip>0){skip-=.6;return}if(!G.life||!quiet()||!(H.crew&&H.crew.near))return;const h=G.sky.hour;if(h<6.8||h>18.3||G.life.calm()<1.6)return;const n=erin();if(!n||n.by||G.life.supper&&h>18||dist2(n.pos,G.player.pos)>58)return;
  if(HM().fileDay!==G.sky.day&&waiting().length){start(pick());return}if(gripeDay!==G.sky.day&&h>11.7&&h<13.6&&R()<.12)complain()};
 V.complain=complain;V.page=createPage(G,H,V);V._={write,text,others,get job(){return job},get gripe(){return gripe}};
 return V}
