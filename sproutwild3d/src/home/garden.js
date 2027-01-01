/* G.garden: EVERYTHING THAT GROWS AT HOME besides the crop plots, and what ERIN is to do next. Sums only; what you see of it is garden-look.js, the things themselves garden-things.js.
   A plant is a thing of the yard. It grows by itself, somebody picks it, it lies on THE PILE, it grows again. Nothing dies, dries out or waits for you. Full pile: it stays on the plant.
     list [{id,t,q (its grow, garden-things.js),ref,stand}] · up(p) something is to be had from it · k01(p) how far along · fruit(p) how many hang there · add(id) it is new: Erin goes there first
     gain(b) 1.1 for a crop plot Erin worked on, else 1 · six: the refs of the six newest beds and plots, which are hers today · spot(i) [x,z,yaw] where she stands at the i-th · reach(x,z) is that beside one of them
     factors {speed,more}: DEW buddies and the river (G.home.swim) make it quicker, LEAF buddies make it more · today {day,n} how often something was picked · pay(day) what the beds gave this morning
     pass(sec,o) the same sums for a stretch nobody watched
   ERIN's working hours in life-days.js go to the places 'bedg0'..'bedg5' and 'avenueg0'..'avenueg5'. They are answered here: your newest six, and her own old beds while you have none.
   Events: grew{id,k,n}. Saved in save.d.garden {v:1,g:{id:seconds},tree:{id:what it is},x:{kind:the rest of one},nu:[ref],dawn}. */
import {clamp} from '../core/kit.js';import {PLACES} from './life-days.js';import {SEED} from './garden-things.js';import {createLook} from './garden-look.js';
export const WAIT=8,TREES=24,LOW=30,PETALS=40,HOUSE=[40,3];
const DAY=840,LIGHT=[6.4,19.6],BED=['bed1','bed2','bed3','bed1','bed2','bed3'],AVE=['avenue1','avenue2','avenue1','avenue2','avenue1','avenue2'],ok=v=>typeof v==='number'&&isFinite(v);
export function createGarden(G,H){const Y=G.yard,F=G.flora,D=Y.draw,W=G.world,P={},V={key:'garden',list:[],factors:{speed:1,more:1},today:{day:0,n:0}};let S=null,stamp=-1,acc=0,syncT=0,sixT=0,six=[],bloom=false,vh=0,vday=0,vo=null;
 const fresh=()=>({v:1,g:{},tree:{},x:{},nu:[],dawn:0});S=fresh();
 for(const q of SEED){if(q.will&&typeof q.will[1]==='string')q.will[1]=q.will[1]==='shake'?t=>V.shake(t):t=>look.smell(t);if(q.n===18)q.live=(t,dt)=>look.turn(t,dt);if(q.n===21)q.live=(t,dt)=>look.house(t,dt);Y.add(q)}
 /* ---- how the yard draws them. In your hand it is the grown plant; on the ground it is only the earth, because the plant is one of flora.js's ---- */
 {const loose=D.loose,set=D.set;D.loose=t=>{const q=t.def.grow;if(!q||q.f==='glass'||q.f==='show')return loose(t);const e=t.e;t.e=q.shape?0:1;const g=loose(t);t.e=e;return g};
  D.set=L=>{for(const t of L)if(t.def.grow&&t.def.grow.shape)t.e=1;return set(L)};
  /* how many there may be */const full=Y.full,said=n=>n===21?'One is enough. Look at it.':n<12?'That is a forest. Stop':'That is a jungle. Stop';/* ours */
  Y.full=(n,x,z,id)=>{const q=Y.def(n),f=q&&q.grow&&q.grow.f;if(f==='tree'||f==='bush'||f==='reed'||f==='glass'){let c=0;for(const t of Y.things)if(t.id!==id&&t.def.grow&&(t.def.grow.f===f||f==='bush'&&t.def.grow.f==='reed'||f==='reed'&&t.def.grow.f==='bush'))c++;if(c>=(f==='tree'?TREES:f==='glass'?1:LOW))return said(n)}return full(n,x,z,id)}}
 /* ---- which plants there are ---- */
 function count(){if(stamp===Y.stamp)return;stamp=Y.stamp;const was=new Map(V.list.map(p=>[p.id,p])),L=[];for(const t of Y.things){const q=t.def.grow;if(!q||t.site)continue;let p=was.get(t.id);if(!p||p.t!==t){p={id:t.id,ref:'y'+t.id,t,q,nodes:[],stage:-1,told:0,pick:0};if(!ok(S.g[p.id]))S.g[p.id]=0}L.push(p);was.delete(t.id)}for(const p of was.values())bare(p);V.list=L;sixT=0;near=null}
 let near=null;const sprinkled=p=>{if(!near){near=new Map();const L=Y.things.filter(t=>t.n===28&&!t.site&&(!G.water||!G.water.has||G.water.has('y'+t.id)));for(const o of V.list)near.set(o,L.some(t=>Math.hypot(t.x-o.t.x,t.z-o.t.z)<5)?1.1:1)}return near.get(p)||1};
 V.add=id=>{const r=/^[a-z]/.test(String(id))?String(id):'y'+id,i=S.nu.indexOf(r);if(i>=0)S.nu.splice(i,1);S.nu.unshift(r);S.nu.length=Math.min(S.nu.length,12);sixT=0};
 G.on('yard',e=>{if(e.on==='put'){const t=Y.at(e.id);if(t&&t.def.grow&&!t.site)V.add(e.id)}else if(e.on==='take'){delete S.g[e.id];delete S.tree[e.id]}});
 G.on('siteDone',e=>{if(/^y/.test(e.ref)){const t=Y.at(e.ref);if(t&&t.def.grow)V.add(e.ref);if(t&&t.n===21&&!e.quiet)look.stands(t)}});G.on('built',e=>{if(e.k==='plot'&&!e.up){const r=H.list[e.i];if(r)V.add('b'+r.b.id)}});
 /* ---- Erin's six: the newest, then whatever else there is, then your crop plots ---- */
 const place=r=>{if(r[0]==='b'){const o=H.list.find(o=>'b'+o.b.id===r);return o&&o.b.k==='plot'&&!o.con?{x:o.b.x,z:o.b.z,yaw:o.b.yaw,w:5,d:5}:null}const t=Y.at(r);return t&&t.def.grow&&!t.site?{x:t.x,z:t.z,yaw:t.yaw,w:t.def.w,d:t.def.d}:null};
 function hers(){if(sixT>G.time&&sixT-G.time<3)return six;sixT=G.time+2;const L=S.nu.filter(place);for(const p of V.list.slice().reverse())if(L.length<6&&p.q.f!=='show'&&!L.includes(p.ref))L.push(p.ref);for(const r of H.list)if(L.length<6&&r.b.k==='plot'&&!r.con&&!L.includes('b'+r.b.id))L.push('b'+r.b.id);six=L.slice(0,6);return six}
 const spots=new Map();let spotAt='';V.spot=i=>{const L=hers(),r=L[i];if(!r)return null;const k=Y.stamp+'.'+H.list.length;if(k!==spotAt){spotAt=k;spots.clear()}if(spots.has(r))return spots.get(r);const q=place(r);let b=null;
  if(q)for(let k=0;k<12&&!b;k++){const a=q.yaw+[0,.5,-.5,1,-1,PI,1.57,-1.57,2.1,-2.1,2.6,-2.6][k],s=Math.sin(a),c=Math.cos(a),e=a-q.yaw,h=Math.min(q.w/2/Math.max(.01,Math.abs(Math.sin(e))),q.d/2/Math.max(.01,Math.abs(Math.cos(e))))+.42,x=q.x+s*h,z=q.z+c*h;if(Math.hypot(x,z+40)<39&&W.free(x,z,.32))b=[x,z,Math.atan2(q.x-x,q.z-z)]}
  spots.set(r,b);return b};
 for(let i=0;i<6;i++){Object.defineProperty(PLACES,'bedg'+i,{configurable:true,enumerable:false,get:()=>V.spot(i)||PLACES[BED[i]]});Object.defineProperty(PLACES,'avenueg'+i,{configurable:true,enumerable:false,get:()=>V.spot(5-i)||PLACES[AVE[i]]})}
 V.gain=b=>b&&b.k==='plot'&&hers().includes('b'+b.id)?1.1:1;V.reach=(x,z)=>hers().some(r=>{const q=place(r);return!!q&&Math.hypot(q.x-x,q.z-z)<Math.max(q.w,q.d)/2+1.5});Object.defineProperty(V,'six',{get:hers});
 /* ---- how far each one is. tree[id]: 0 it grows for the first time · 1 it has been had before: it comes back from what is left · 2 (fruit) it stands, and only the berries come again ---- */
 const st=p=>S.tree[p.id]|0,need=p=>{const q=p.q,s=st(p);return q.shape==='fruit'?(s===2?q.again:s===1?q.back:q.first):q.dawn?q.first||300:s?q.again:q.first||1};
 V.k01=p=>clamp((S.g[p.id]||0)/need(p),0,1);
 const grown=p=>p.q.shape==='fruit'?st(p)===2:p.q.shape==='blossom'?V.k01(p)>=1:V.k01(p)>=1;V.up=p=>!!p.q.k&&!p.q.dawn&&p.q.f!=='glass'&&(p.q.shape==='fruit'?st(p)===2&&V.k01(p)>=1:V.k01(p)>=1);
 V.fruit=p=>p.q.shape==='fruit'&&st(p)===2?Math.floor(V.k01(p)*p.q.n+1e-6):0;
 const pile=()=>H.pile,room=k=>pile()?pile().room(k):0;
 /* n of k onto the pile, and what LEAF got out of it besides. false: there is no room, it stays where it is */
 const put=(p,k,n,quiet)=>{if(n<=0||room(k)<n)return 0;S.x[k]=(S.x[k]||0)+n*(V.factors.more-1);const m=Math.min(room(k),n+Math.floor(S.x[k]+1e-9));S.x[k]-=m-n;pile().add(k,m);if(V.today.day!==G.sky.day)V.today={day:G.sky.day,n:0};V.today.n++;G.emit('grew',{id:p.id,k,n:m,quiet:!!quiet});return m};
 function pick(p,quiet){const q=p.q,n=put(p,q.k,q.n,quiet);if(!n)return false;if(quiet){had(p);return true}p.felling=1;had(p);look.harvest(p,q.k,n);return true}
 /* what is left of it */const had=(p,cut)=>{const q=p.q;S.g[p.id]=0;S.tree[p.id]=q.shape==='fruit'&&!cut?2:1;p.pick=0;p.told=0;if(!p.felling)sync(p)};
 /* the picture is done with it (garden-look.js) */V.done=p=>{p.felling=0;sync(p)};let turns=0;
 const power=()=>{const g=H.growers?H.growers():{dew:0,leaf:0};V.factors.more=1+.04*g.leaf;return V.factors.speed=(1+.04*g.dew)*(H.swim?H.swim():1)};
 function step(dt,h,quiet){const sp=power(),dark=h<5.5||h>=20,day=h>=LIGHT[0]&&h<LIGHT[1],L=hers();turns=Math.min(4,turns+dt/1.5);
  for(const p of V.list){const q=p.q;if(q.f==='show')continue;const wet=G.water&&G.water.has&&G.water.has(p.ref),f=sp*(L.includes(p.ref)?1.1:1)*sprinkled(p);
   if(q.f==='glass'){/* by day; with water by night as well. What has no room stays inside, twenty at most */if(!dark||wet)S.g[p.id]=Math.min(20,(S.g[p.id]||0)+dt*f*HOUSE[0]/DAY*(wet?1.25:1));let n=0;while(S.g[p.id]>=1&&put(p,'berry',1,true)){S.g[p.id]-=1;n++}if(n&&!quiet)look.out(p,n);continue}
   S.g[p.id]=Math.min(1e6,(S.g[p.id]||0)+dt*f);if(q.dawn)continue;
   if(q.shape==='fruit'&&st(p)!==2){if(S.g[p.id]>=need(p)){S.g[p.id]=0;S.tree[p.id]=2;if(!quiet)look.pop(p)}continue}
   if(S.g[p.id]<need(p)){p.pick=0;continue}if(!p.told&&!quiet){p.told=1;look.ripe(p)}
   /* a moment while somebody walks over, then it is picked: by day, one after the other */p.pick+=dt;if(p.pick>=WAIT&&day&&turns>=1&&!p.felling&&pick(p,quiet))turns--}}
 /* every morning at six, once: 40 petals at most, however many beds there are */
 function dawn(quiet,again=1){power();let n=0;const L=[];for(let r=0;r<again;r++)for(const p of V.list){const q=p.q;let k=q.dawn&&S.g[p.id]>=(q.shape?q.first:240)?q.dawn:q.f==='glass'&&(S.g[p.id]>0||p.t.e)?HOUSE[1]:0;k=Math.min(k,PETALS*again-n);if(!k)continue;const m=put(p,'petal',Math.min(k,room('petal')),true);if(m){n+=k;L.push([p,m])}}
  for(const p of V.list){const q=p.q;if(q.f==='bed'&&!p.t.e&&S.g[p.id]>=240||q.f==='glass'&&!p.t.e){p.t.e=1;bloom=true}}if(!quiet&&L.length)look.morning(L);V.gave={day:G.sky.day,n};return n}
 const idx=(d,h)=>d-(h<6?1:0);
 /* the hours the game was shut are reckoned up before the yard and I have read the save: mine follow in the next frame */let gone=0,goneAt=-1;const late=()=>{const t=gone;gone=0;if(t>0&&G.time-goneAt<9)pass(t,{away:true})};
 V.pass=(sec,o={})=>{if(!(sec>0))return;if(o.away){if(goneAt!==G.time)gone=0;goneAt=G.time;gone+=sec;return}pass(sec,o)};
 const pass=(sec,o)=>{count();if(vo!==o||!o){vo=o;vh=G.sky.hour;vday=G.sky.day}let left=sec;while(left>1e-6){const u=Math.min(5,left),was=vh;step(u,vh,true);vh+=o.hours!==undefined?u/26:u*(vh<5.5||vh>20?9.5/270:14.5/570);if(was<6&&vh>=6){dawn(true);if(!o.away)S.dawn=Math.max(S.dawn,idx(vday,6))}if(vh>=24){vh-=24;vday++;if(vh>=6){dawn(true);if(!o.away)S.dawn=Math.max(S.dawn,vday)}}left-=u}for(const p of V.list)sync(p)};
 /* the clock was only turned */G.on('waited',()=>{S.dawn=idx(G.sky.day,G.sky.hour)});
 /* ---- the plants themselves, in flora.js ---- */
 const bare=p=>{for(const o of p.nodes)F.takeNode(o);p.nodes.length=0;p.at=''};
 const fell=(p,o,who)=>{/* Will did it, or the crew for a site: works.js or he has it already */for(const q of p.nodes)if(q!==o)F.setNode(q,'stump');if(p.felling)return;look.cut(p,who);had(p,true)};
 function plant(p){const t=p.t,q=p.q,at=t.x+','+t.z+','+t.yaw;if(p.at===at&&p.nodes.length)return;bare(p);p.at=at;p.stage=-1;for(const u of q.two?[-q.two,q.two]:[0]){const x=t.x+Math.cos(t.yaw)*u,z=t.z-Math.sin(t.yaw)*u;p.nodes.push(F.addNode({kind:q.f,shape:q.shape,x,z,s:q.s*(.94+((t.id*7+(u>0?3:0))%5)*.03),yaw:t.yaw+t.id*2.4+u,home:p.id,list:q.list===undefined?1:q.list,hp:q.hp===undefined?q.f==='tree'?3:1:q.hp,give:q.cut||(q.k?[q.k,q.n]:null),tint:[1,1,1],onfell:(o,who)=>fell(p,o,who)}))}}
 /* three steps on the way up, each with a small pop */
 function stage(p){const q=p.q,s=st(p);if(grown(p))return 9;const k=V.k01(p);if(!s||q.dawn)return k<.34?1:k<.67?2:3;if(q.f!=='tree')return 0;return k<.3?0:k<.53?1:k<.77?2:3}
 const SIZE=[0,.3,.55,.8];
 function sync(p){if(!p.q.shape)return;const t=p.t,here=!t.site&&!D.isLoose(t.id)&&!D.hidden(t.id)&&Y.things.includes(t);if(!here){bare(p);return}plant(p);if(p.felling)return;const n=Y.busy?8:stage(p);if(n===p.stage)return;const was=p.stage;p.stage=n;for(const o of p.nodes)n===9?F.setNode(o,'up'):n===8?F.setNode(o,'young',.98):n?F.setNode(o,'young',SIZE[n]):F.setNode(o,'stump');if(was>=0&&was!==8&&n!==8&&n>was)look.pop(p)}
 V.sync=sync;
 /* USE on a fruit tree: what hangs there is yours */
 V.shake=t=>{const p=V.list.find(p=>p.t===t);if(!p||!p.nodes.length)return;const n=V.fruit(p);look.shaken(p,n);if(n){S.g[p.id]-=n/p.q.n*p.q.again;if(S.g[p.id]<0)S.g[p.id]=0;p.told=0;G.save.give('berry',n);G.emit('harvest',{k:'berry',n})}};
 /* ---- load and save ---- */
 function load(){for(const p of V.list)bare(p);V.list=[];stamp=-1;S=fresh();const o=G.save.d.garden;if(o&&typeof o==='object'){for(const k of['g','tree','x'])for(const i in o[k]||{})if(ok(o[k][i])&&o[k][i]>=0)S[k][i]=o[k][i];if(Array.isArray(o.nu))S.nu=o.nu.filter(r=>typeof r==='string').slice(0,12);if(ok(o.dawn))S.dawn=o.dawn}else S.dawn=idx(G.sky.day,G.sky.hour);vo=null;turns=0;acc=0;look.reset();V.today={day:0,n:0}}
 G.on('loaded',load);G.on('newgame',load);
 G.on('saving',d=>{const keep=o=>{const r={};for(const p of V.list)if(o[p.id])r[p.id]=Math.round(o[p.id]*100)/100;return r};if(stamp<0&&G.save.d.garden){return}if(!V.list.length&&!S.nu.length){delete d.garden;return}d.garden={v:1,g:keep(S.g),tree:keep(S.tree),x:Object.fromEntries(Object.entries(S.x).filter(e=>e[1]>.001).map(([k,v])=>[k,Math.round(v*1000)/1000])),nu:S.nu.slice(),dawn:S.dawn}});
 V._={get S(){return S},step,dawn,count,need,spots,place};
 const look=V.look=createLook(G,H,V);
 V.update=dt=>{if(G.mode==='title')return;count();if(gone>0)late();if(G.mode!=='menu'){acc+=dt;while(acc>=.5){acc-=.5;step(.5,G.sky.hour,false)}const i=idx(G.sky.day,G.sky.hour);if(i>S.dawn){if(S.dawn)dawn(false);S.dawn=i}}
  if((syncT-=dt)<=0){syncT=Y.busy?.1:.3;for(const p of V.list)sync(p);if(bloom&&!Y.busy){bloom=false;Y.settle()}}look.update(dt)};
 return V}
const PI=Math.PI;
