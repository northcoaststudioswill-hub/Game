/* G.life: where everybody is and what they do. The tables are in life-days.js, the walking lines in life-paths.js, one-off habits (asking for kisses, hats, naps) in life-habits.js.
   calm() -> seconds everything has been quiet · where(id) -> {x,z,key,act,in}|null (the same object each time: read it, do not keep it) · seen(x,z,h=1.6,far=70) -> could the player see something appear here now
   claim(id,by) -> bool (by 'tale'|'moment'; false while pinned, gone or taken) · release(id,by): they walk back, or are put there if nobody sees it
   send(id,to,{speed,act,item,face}) -> Promise<bool>  to: place key, [x,z] or [[x,z],...]. false: taken over, or the clock jumped · bring(id,{r=2.2,from=16}) -> Promise<bool> comes from out of sight up to Will
   put(id,to,{act,item,face}) at once · act(id,act,item) for somebody claimed · seat(key) -> id|null · road(i|name) · way(ax,az,bx,bz) round walls and water · jump(h) set the hour, everybody in place · D what is saved
   quick(n,block): be there at once · supper: null or {ids,keys} · ctx: what the tables see · on an npc: n.go {v} while life walks them, n.hello pose|null, n.still, n.off (left out, far away), n.by who has them */
import {THREE,clamp,damp,angDiff} from '../core/kit.js';import {POSTS} from '../core/data.js';
import {DAYS,PLACES,DOORS,SEATS,RAIN,QUESTS,NOTES,VIEWS,LAST,CHAIRS,ROYAL,guests,HOUSE_OF} from './life-days.js';import {createRoutes,track,len,PATHS} from './life-paths.js';import {createHabits} from './life-habits.js';
import {slots,createFinale} from './life-ending.js';import {createVoice} from './life-voice.js';import {createThings} from './life-things.js';import {createPack} from './life-pack.js';import {createMoments} from './life-moments.js';import {createTales} from './life-tales.js';import {createSmall} from '../world/small.js';
import {createVan} from './life-van.js';
/* seconds of play from midnight to h */
const ND=270/9.5,DD=570/14.5,secs=h=>h<5.5?h*ND:h<20?5.5*ND+(h-5.5)*DD:5.5*ND+14.5*DD+(h-20)*ND;
export function createLife(G,T){
 G.voice=createVoice(G);G.things=createThings(G,T);G.pack=createPack(G);G.small=createSmall(G);
 const W=G.world,H=(x,z)=>W.heightAt(x,z),R=createRoutes(G),npcs=T.npcs,list=[],v=new THREE.Vector3(),fr=new THREE.Frustum(),pm=new THREE.Matrix4(),sph=new THREE.Sphere(v,1);
 const live=()=>G.mode!=='title'&&G.mode!=='menu',P=()=>G.player.pos,sky=()=>G.sky,quest=()=>QUESTS.indexOf(G.save.d.quest);
 const D=()=>{const d=G.save.d,o=d.life||(d.life={v:1});for(const k of['said','t','mom','met'])o[k]=o[k]||{};o.hats=o.hats||0;o.shells=o.shells||0;return o};
 let calmT=0,fT=-1,age=0,tick=0,ctx=null,sig='',arcOn=false,arcAway=0,fightT=99,fx=0,fz=0,crowdT=0,sculptT=0,booted=false;
 for(const id in DAYS){const n=npcs[id];if(!n)continue;n.L={id,tab:null,w:null,st:'at',key:'',act:'',item:null,place:null,path:null,i:0,res:null,cyc:0,cycT:0,q:0,o:{},out:{x:0,z:0,key:'',act:'',in:false}};list.push(n)}
 /* ---- what the tables look at ---- */
 function look(){const d=G.save.d,day=sky().day,q=quest(),h=sky().hour,n=d.sigils.length,O=D();if(q>=9&&!O.sd)O.sd=day;
  const c={day,odd:day%2===1,n,q,ended:!!d.flags.ended,dome:!d.flags.dome,shut:!!(W.dome&&W.dome.closed),D:O,sd:O.sd||0,rd:(day-1)%4,auri:!!(G.guardians&&G.guardians.today==='AURICORN'),cot:cottage(),tub:!!(d.asks&&d.asks.done&&d.asks.done.tub),site,scout:null,gas:null,seat:null};
  {const L=NOTES.filter(p=>d.posts[W.regionAt(p[0],p[1]).id]||Math.hypot(p[0]-14.5,p[1]-151)<1);const g=G.finds&&G.finds.gathering,gp=g&&(g.pos||g),pick=gp&&gp.x!==undefined?beside(gp.x,gp.z,15):null,p=pick||L[(day*7+1)%L.length];c.scout=[p[0],p[1],p[2]||0,{},'notes']}
  {const L=VIEWS.filter(p=>d.regions[p[0]]);if(L.length){const p=L[(day*5+2)%L.length],k=p[4]&&PLACES[p[4]];c.gas=k?[k[0],k[1],k[2],k[3],'view:'+p[0]]:[p[1],p[2],p[3],{h:.46,chair:1},'view:'+p[0]]}}
  /* supper: the evening after each Sigil, and every fourth evening once the story is over */
  const s=O.sup||(O.sup={n:0,day:0});if(h<17&&q!==13){if(n>s.n){s.n=n;s.day=day}else if(c.ended&&day%4===0&&s.day<day)s.day=day}
  L.supper=null;if(s.day===day&&n>0){const ids=guests({...c}),keys={};ids.forEach((id,i)=>keys[id]=ROYAL[id]??CHAIRS[i]);L.supper={ids,keys};for(const id of ids)if(npcs[id])npcs[id].L.home=0;c.seat=id=>keys[id]===undefined?null:''+keys[id]}
  return c}
 const beside=(x,z,r)=>{for(let i=0;i<14;i++){const a=i*.9+1,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(R.ok(X,Z,.6)&&Math.abs(H(X,Z)-H(x,z))<4)return[X,Z,Math.atan2(x-X,z-Z)]}return null};
 function cottage(){const b=(G.save.d.builds||[]).find(b=>b.k==='cottage'&&!b.con);if(!b)return null;const a=b.yaw||0,s=Math.sin(a),c=Math.cos(a);return[b.x+3.9*s,b.z+3.9*c,a+Math.PI,[b.x+2.7*s,b.z+2.7*c]]}
 /* three metres from the nearest building site or somebody at work: for those who only watch */
 function site(){const h=G.home;if(!h)return null;const s=h.sites&&h.sites[0]||G.works&&G.works.sites.find(c=>!c.chalk),b=s?s.r?s.r.b:s:(G.save.d.builds||[]).find(b=>b.team&&b.team.length||b.worker);if(!b)return null;for(let i=0;i<16;i++){const a=(b.yaw||0)+(i%2?1:-1)*(i>>1)*.42,x=b.x+Math.sin(a)*6.4,z=b.z+Math.cos(a)*6.4;if(R.ok(x,z,.5))return[x,z,a+Math.PI,{},'site']}return null}
 /* ---- places ---- */
 const door=h=>h==='cottage'?cottage()||[...PLACES.firebed.slice(0,3),PLACES.firebed]:h==='van'?G.van&&G.van.door()||[263.7,61.6,1.05,[264.3,61.8]]:h==='yukon'?[-335.6,-21.4,-1.9,[-336.2,-21.8]]:h==='tent'?[18,157.9,2.2,[18.6,157.4]]:DOORS[h];
 /* one man on each side of the road at the east gate: s 1 Ben Gvir, -1 the King's Servant */const GATE=s=>{const o=W.dome&&W.dome.gates&&W.dome.gates[0];return o?[o.x+o.nx*6.6-o.nz*4.6*s,o.z+o.nz*6.6+o.nx*4.6*s,Math.atan2(o.nx,o.nz)+.25*s]:s>0?[182.4,-264.6,1.2]:[179.2,-257.4,1.2]};
 function place(key){let p,k='';if(typeof key==='function'){p=key(ctx)||PLACES.loaf;k=p[4]||'loaf'}else if(Array.isArray(key))p=key;else if(key==='gate'||key==='gate2'){p=GATE(key==='gate'?1:-1);k=key}else if(key==='play'){p=[-331.5,-12.4,.4];k=key}else{p=PLACES[key];k=key}if(!p)return null;
  const o=p[3]||{},q={x:p[0],z:p[1],yaw:p[2]===undefined?null:p[2],h:o.h===undefined?null:o.h,near:o.near||null,lift:o.lift||0,deck:o.deck||0,chair:o.chair||0,set:o.set||0,key:k||(typeof key==='string'?key:'')};
  if(q.h===null&&!q.lift&&!q.deck&&!q.set&&!R.ok(q.x,q.z,.3)){const f=R.nearFree(q.x,q.z,3);if(f){q.x=f[0];q.z=f[1]}}return q}
 const floor=q=>(q.h!==null||q.set)&&!q.deck?H(q.x,q.z):W.groundAt(q.x,q.z,H(q.x,q.z)+.4);
 /* ---- tracks: lines walked by the clock ---- */
 const TR={};const straight=(id,s=2.6)=>{const p=POSTS.find(p=>p.id===id);return{at:[p.x,p.z],t:s,act:'straighten',k:'post'}};
 const lampStops=(P,off)=>[4,5,7,1,0,2,3,6].map((l,i)=>({at:[3,8,11,14,15,17,18,22][i],t:off?1:2.5,k:'lamp',l})).map(s=>off?{...s,at:P.length-1-s.at}:s);
 const LAMPT=[0,0,1,0,2,1,0,2];/* which Sigil wakes each lamp, as in town-models.js */
 function line(name){if(TR[name])return TR[name];const p=k=>PLACES[k],w=(...K)=>{let out=[];for(let i=1;i<K.length;i++){const s=R.way(K[i-1][0],K[i-1][1],K[i][0],K[i][1]);out=out.concat(out.length?s.slice(1):s)}return out},back=P=>P.concat(P.slice(0,-1).reverse());let P,o={};const S='SHORE',M='MEADOW',B='BASE';
  if(name==='shoreOut'){P=w(p('post'),[-311,-28.5]);o.stops=[straight(S)]}else if(name==='shoreBack')P=w(p('shoreRock'),p('post'));else if(name==='toCamp1'){P=w(p('post'),p('camp1'));o.stops=[straight(M)]}else if(name==='toTea'){P=w(p('camp1'),p('tea'));o.stops=[straight(M),straight(B)]}else if(name==='toCamp2')P=w(p('tea'),p('camp2'));else if(name==='toLodge'){P=w(p('camp2'),[2.2,-23],p('post'));o.stops=[straight(B),straight(M)]}
  else if(name==='dogs'){P=back(PATHS.dogs);P[P.length-1]=[9.9,-19.6];P.splice(P.length-2,1);o.v=2.5}
  else if(name==='square'){P=[p('counter'),[-169.6,80.2]];for(let i=0;i<=16;i++){const a=2.2-i/16*6.283;P.push([-186+Math.sin(a)*5.6,102+Math.cos(a)*5.6])}P.push([-171,81],p('counter'));P=w(p('counter'),P[2]).concat(P.slice(3,-2),w(P[P.length-3],p('counter')).slice(1));o.v=1.25}
  else if(name==='lampsOn'){P=PATHS.lamps;o.v=2;o.stops=lampStops(P)}else if(name==='lampsOff'){P=PATHS.lamps.slice().reverse();o.v=2.6;o.stops=lampStops(P,1)}
  else if(name==='shoreRun'){P=back([[-232,38],[-240,30],[-300,-20],[-311,-28.5]]);o.v=4.2}else if(name==='homeRun'){P=back(w(p('gymfloor'),[-3,60],[0,6]));o.v=4.2}else if(name==='evenRun'){P=back(w(p('gymfloor'),[-311,-28.5]));o.v=4.2}
  else return null;return TR[name]=track(P,o)}
 const since=(h,h0)=>secs(h)-secs(h0);
 /* ---- what somebody ought to be doing now ---- */
 const PIN={};const pin=(id,key,act,o)=>PIN[id+key]||(PIN[id+key]=[0,key,act,o||{}]);
 const arcSpec=(id)=>{const L0=arcList(),up=innerWidth<innerHeight,k='arc'+(up?'u':'w')+L0.join('')+':'+id,q=PIN[k]?0:slots(L0,up)[id];if(PIN[k])return PIN[k];if(!q)return null;PLACES[k]=[q[0],q[1],Math.atan2(-q[0],-52-q[1])];return PIN[k]=[0,k,'',{put:1,plain:1}]};
 let arcL=null;const arcList=()=>{if(arcL)return arcL;const m=D().met;let L0=LAST.filter(k=>npcs[k]&&(m[k]||k==='ERIN'||k==='MARCUS'));if(L0.length<5)L0=LAST.slice(0,8);return arcL=L0.filter(k=>npcs[k]&&!npcs[k].none&&(k!=='RUBY'||L0.includes('MAMA'))).slice(0,11)};
 function pinned(id){const q=G.save.d.quest;if(arcOn){return arcSpec(id)}if(id==='ERIN'&&q==='wake')return pin(id,'stand','');if(id==='ELDER'&&q==='town')return pin(id,'count','');if(id==='BIBI'&&q==='king')return pin(id,'throne','chart');return null}
 const RP={};
 function want(n){const l=n.L,id=l.id,p=pinned(id);if(p)return p;const h=sky().hour,B=l.tab;let b=B[0];for(const x of B)if(x[0]<=h)b=x;
  if(!inside(b)&&HOUSE_OF(id)&&(l.home||G.phone&&L.supper&&h>=18.9&&h<21.5&&!L.supper.ids.includes(id)&&!(id==='LAMPER'&&h<20.1)&&(id!=='RANGER'||ctx.rd%3===0)))return pin(id,'in:'+HOUSE_OF(id),'');
  if(G.van){const w=G.van.want(n,b);if(w)return w}
  if(l.flee)return l.flee;
  if(l.wet){const r=RAIN[id];
   /* ten seconds of it first, with her face up. Then under her own awning */
   if(id==='ERIN'&&!inside(b)){if(!l.wetT){const q=l.st==='at'&&l.place&&l.place.near,p=[q?q[0]:n.pos.x,q?q[1]:n.pos.z,n.yaw,{},'rain'];l.wetT=G.time;l.soak=[0,()=>p,'faceup',{}]}if(G.time-l.wetT<11)return l.soak}
   if(r&&(id==='RUBY'?b[1]!=='in:yukon':!inside(b))&&!(typeof b[1]==='string'&&/^(rocker|stall|sill|table)/.test(b[1])&&r()[0].startsWith(b[1].slice(0,4)))){const k=id+'rain';return RP[k]||(RP[k]=(q=>[0,q[0],q[1],{item:q[2],v:3.6}])(r()))}}
  return b}
 const inside=b=>typeof b[1]==='string'&&(b[1].startsWith('in:')||b[1]==='away'||b[1]==='carried');
 /* ---- being somewhere ---- */
 const seen=(x,z,h=1.6,far=70)=>{const c=G.camera;if(G.mode==='title')return false;const dx=x-c.position.x,dz=z-c.position.z;if(dx*dx+dz*dz>far*far)return false;if(fT!==G.time){fT=G.time;c.updateMatrixWorld();pm.multiplyMatrices(c.projectionMatrix,pm.copy(c.matrixWorld).invert());fr.setFromProjectionMatrix(pm)}sph.center.set(x,H(x,z)+h*.5,z);sph.radius=h*.5+.6;return fr.intersectsSphere(sph)};
 const vis=n=>!n.hidden&&!n.off&&seen(n.pos.x,n.pos.z,1.7,95);
 const settle=(l,ok)=>{const r=l.res;l.res=null;if(r)r(ok)};
 const setPos=(n,x,z,y)=>{n.pos.set(x,y===undefined?R.top(x,z):y,z)};
 function hide(n,on){if(n.hidden===on)return;n.hidden=on;if(!on)n.vis=0}
 /* there: hands busy */
 function arrive(n,quiet){const l=n.L,w=l.w,q=l.place;n.go=null;l.path=null;if(l.kind==='in'){l.st='in';l.act='';l.item=null;if(!quiet&&near(n,40)&&l.house)shutDoor(n,l.house);hide(n,true);n.sit=null}
  else{l.st='at';l.act=l.a0;l.item=l.i0;if(q){if(q.yaw!==null)n.face=q.yaw;if(quiet){n.yaw=n.face;setPos(n,q.x,q.z,floor(q))}else{n.pos.x=q.x;n.pos.z=q.z;n.pos.y=floor(q)}n.sit=q.h;n.lift=q.lift;if(q.chair&&G.things.chair)G.things.chair(q.x,q.z,q.yaw)}}
  l.cyc=0;l.cycT=0;if(l.cy&&l.cy.length)cycle(n,l.cy[0],quiet);still(n);const r=l.res;l.res=null;if(r)r(true);G.emit('arrive',{id:l.id,key:l.key});if(w&&w[3]&&w[3].arrive)HB.arrive(n,w[3].arrive,quiet)}
 const SLEEP=/^(doze|sleep)$/;const still=n=>{const l=n.L;n.still=l.st==='at'&&(n.sit!==null&&n.sit!==undefined||!!l.act);n.asleep=SLEEP.test(l.act)&&l.st==='at'};
 const cycle=(n,c,quiet)=>{const l=n.L;l.act=c[1];l.item=c[3]!==undefined?c[3]:l.i0;l.cycT=c[2];still(n)};
 const near=(n,r)=>{const c=G.camera.position;return(n.pos.x-c.x)**2+(n.pos.z-c.z)**2<r*r};
 function shutDoor(n,h){const t=G.things;if((DOORS[h]||h==='cottage')&&t.door){t.door(h,true);setTimeout(()=>t.door(h,false),900)}G.audio.play('door',{pos:n.pos,vol:.5})}
 /* set somebody on their way to a block's place. quick: be there now */
 function begin(n,w,quick){const l=n.L,o=w[3]||{},was=l.key,wasIn=l.st==='in';l.w=w;l.back=null;l.resume=undefined;l.a0=w[2]||'';l.i0=o.item||null;l.cy=o.cyc||null;l.v=o.v||1.6;l.put=!!o.put;l.tr=null;/* on the way to a line that is no longer wanted: do not start walking it on arrival */l.lead=0;l.lead=0;/* he may have been on his way to a line */l.plain=!!o.plain||/^table/.test(w[1]);settle(l,false);l.asked=0;
  if(typeof w[1]==='string'&&w[1].startsWith('on:')){const name=w[1].slice(3),t=line(name);if(t){const h0=since(sky().hour,w[0]);l.tr=t;l.key=name;l.kind='on';l.place=null;if(!o.loop&&h0>=t.T&&o.then){finishTrack(n,quick);return}l.o.i=0;at(t,h0,o.loop,l.o);l.stop=null;l.item=l.i0;l.act=l.a0;n.lift=0;l.side=0;HB.track(n,name,true);
    if(quick||!vis(n)&&!seen(l.o.x,l.o.z,1.7,95)){hide(n,false);n.sit=null;l.q=h0;setPos(n,l.o.x,l.o.z);n.yaw=n.face=l.o.yaw||0;l.st='track';n.go={v:0}}else{/* walk to where the line is now, and go on from there */hide(n,false);l.q=h0>8?h0+8:0;at(t,l.q,o.loop,l.o);l.st='go';l.lead=1;go(n,l.o.x,l.o.z)}still(n);return}}
  const k=w[1];l.house=null;if(typeof k==='string'&&(k.startsWith('in:')||k==='away'||k==='carried')){l.kind='in';l.key=k;const h=k.startsWith('in:')?k.slice(3):null;l.house=h;const p=k==='away'||k==='carried'?null:door(h);l.place=p?{x:p[0],z:p[1],yaw:p[2],h:null,near:null,lift:0,deck:0,key:k,step:p[3]}:null;
   if(h==='cottage'&&!cottage()){l.kind='at';l.a0='sleep';l.place=place('firebed')}
   else if(quick||wasIn||!l.place&&!(k==='away'&&vis(n))||!vis(n)&&!seen(p[0],p[1],1.7,95)){if(l.place)setPos(n,l.place.x,l.place.z);arrive(n,true);return}
   else if(!l.place){HB.leave(n);return}}
  else{l.kind='at';l.place=place(k);if(!l.place)return;l.key=l.place.key;if(HB.begin(n,w,quick,wasIn))return}
  const q=l.place;if(quick||!vis(n)&&!seen(q.x,q.z,1.7,95)&&(l.put||wasIn&&was==='away'||Math.hypot(q.x-n.pos.x,q.z-n.pos.z)>130||far(n,q))){hide(n,false);arrive(n,true);return}
  if(wasIn){if(was==='away'||was==='carried'&&!n.near){/* out of nowhere is not possible: try again when nobody looks */l.w=null;return}hide(n,false);n.pos.y=W.groundAt(n.pos.x,n.pos.z,H(n.pos.x,n.pos.z)+.4);if(l.house0&&near(n,40))shutDoor(n,l.house0)}
  l.st='go';l.act='';l.item=o.carry||(/^(mugs|tray|rod|pole|toycar|book|guitar|bag|sign)$/.test(l.i0||'')?l.i0:null);go(n,q.near?q.near[0]:q.x,q.near?q.near[1]:q.z,w)}
 /* far from the player both ends: nobody could tell */
 const far=(n,q)=>{const c=P();return Math.hypot(n.pos.x-c.x,n.pos.z-c.z)>110&&Math.hypot(q.x-c.x,q.z-c.z)>110};
 let routeT=0;const queue=[];
 function go(n,x,z){const l=n.L;l.to=[x,z];l.path=null;l.i=0;l.stuck=0;l.pt=0;l.ghost=0;n.go={v:0};still(n);if(!queue.includes(n))queue.push(n)}
 function route(n){const l=n.L;if(!l.to||!n.go)return;let sx=n.pos.x,sz=n.pos.z;const pre=[];if(l.up){pre.push([sx,sz]);sx=l.up[0];sz=l.up[1]}else{const s=R.ok(sx,sz,.3)?null:R.nearFree(sx,sz,2.4);if(s){pre.push([sx,sz]);sx=s[0];sz=s[1]}}
  n.sit=null;n.lift=0;l.path=pre.concat(l.pts||R.way(sx,sz,l.to[0],l.to[1]));l.pts=null;l.soft=pre.length;const q=l.place;if(!l.lead&&q&&(q.near||q.step)){l.path.push(q.step||[q.x,q.z]);l.last=1}else l.last=0;l.i=1;l.up=null;l.left=len(l.path)}
 function finishTrack(n,quick){const l=n.L,w=l.w,t=w[3].then;HB.track(n,l.key,false);l.tr=null;if(!t){l.st='at';n.go=null;return}l.pw=w;const nw=t._w||(t._w=[w[0],t[0],t[1],t[2]||{}]);begin(n,nw,quick);l.w=w;l.after=nw}
 const at=(t,q,loop,o)=>t.at(loop?((q%t.T)+t.T)%t.T:q,o);
 /* ---- walking ---- */
 function walk(n,dt){const l=n.L,p=n.pos,talk=n===T.speaking||T.with===l.id;if(!l.path){n.go.v=0;return}if(talk||l.hold>0){l.hold-=dt;n.go.v=0;return}
  const close=near(n,100),c=P(),drawn=close&&!n.hidden;let i=l.i;const E=l.path;
  /* a long way and nobody looks: simply be there. If only the far end is in view, come in from just out of sight */
  if((l.put||!drawn&&far(n,l.place||n.pos))&&(l.pt+=dt)>.4&&!l.lead){l.pt=0;if(!vis(n)){const q=l.place,X=q?q.x:l.to[0],Z=q?q.z:l.to[1];if(!seen(X,Z,1.7,95)){arrive(n,true);return}if(l.put)for(let j=E.length-1;j>l.i;j--){const a=E[j-1],b=E[j],m=Math.hypot(a[0]-b[0],a[1]-b[1]);for(let k=0;k<m;k+=5){const x=b[0]+(a[0]-b[0])*k/m,z=b[1]+(a[1]-b[1])*k/m;if(!seen(x,z,1.7,95)){l.i=j;l.was=undefined;setPos(n,x,z);return}}}}}
  let v0=l.run||l.v;if(l.wet&&l.v<3)v0=3.4;const e=E[i],dx=e[0]-p.x,dz=e[1]-p.z,L0=Math.hypot(dx,dz),step=v0*dt;
  if(L0<=Math.max(step,.12)){if(i>=E.length-1){if(l.lead){l.lead=0;l.st='track';l.path=null;n.go=null;return}arrive(n,false);return}l.i++;l.ghost=0;return}
  /* Will is standing just there: beside him is good enough. In a seat of theirs: they wait next to it */
  if(drawn&&G.playing&&L0<(l.stuck>5?3:1.5)&&(l.stuck>5||Math.hypot(e[0]-c.x,e[1]-c.z)<.95)&&Math.abs(c.y-p.y)<1.6){if(i<E.length-1&&!(l.last&&i===E.length-2)){l.i++;return}if(l.lead){l.lead=0;l.st='track';l.path=null;n.go=null;return}const q=l.place;if(q){l.place={...q,x:p.x,z:p.z,near:null,step:null,h:null,set:1,deck:q.deck,yaw:l.last&&q.near||q.yaw===null?Math.atan2(c.x-p.x,c.z-p.z):q.yaw};if(l.kind==='at'&&l.last){l.back=q;l.backT=3}}l.stuck=0;arrive(n,false);return}
  let ax=dx/L0,az=dz/L0;const clip=l.last&&i===E.length-1||i<=l.soft&&l.soft;
  /* Will in the way: round him, or wait a moment */
  if(drawn&&G.playing){const ux=c.x-p.x,uz=c.z-p.z,d=Math.hypot(ux,uz);if(d<1.5&&ux*ax+uz*az>.2*d){const s=ux*az-uz*ax>0?-1:1;const k=(1.5-d)/1.1*1.5;const tx=ax-az*-s*k,tz=az+ax*-s*k,m=Math.hypot(tx,tz);ax=tx/m;az=tz/m}if(d<.72&&d>.01&&!clip){p.x-=ux/d*(.72-d);p.z-=uz/d*(.72-d)}}
  n.go.v=v0;const y0=Math.atan2(ax,az);n.yaw+=angDiff(n.yaw,y0)*(1-Math.exp(-(v0>3?11:7)*dt));p.x+=ax*step;p.z+=az*step;
  if(!drawn){l.was2=false;return}if(!l.was2){l.was2=true;p.y=R.top(p.x,p.z)}if(!clip&&!(l.ghost>0))W.collide(p,.28);else l.ghost-=dt;
  p.y=clip&&l.last&&i===E.length-1&&l.place?p.y+(floor(l.place)-p.y)*Math.min(1,dt*6):W.groundAt(p.x,p.z,p.y);
  if((l.ck=(l.ck||0)+dt)>.7){l.ck=0;const L1=Math.hypot(e[0]-p.x,e[1]-p.z)+i*-1000;if(l.was!==undefined&&Math.abs(l.was-L1)<.7*v0*.25){l.stuck++;if(l.stuck===1&&!l.last&&!l.lead){queue.push(n);l.path=null}else l.ghost=1.1}l.was=L1}}
 /* how far to the side of his line somebody passes Will: the shorter way round, if there is room */
 const pass=(l,c)=>{const O=l.o,s=Math.sin(O.yaw),k=Math.cos(O.yaw),lat=(c.z-O.z)*s-(c.x-O.x)*k;if(!l.sg){const room=g=>{const m=lat+g*1.2;for(const a of[0,1.2,2.4])if(!R.ok(O.x-k*m+s*a,O.z+s*m+k*a,.3))return 9;return Math.abs(m)};const a=room(1),b=room(-1);l.sg=a<b?1:a>b?-1:lat>0?-1:1}return clamp(lat+l.sg*1.2,-2.2,2.2)};
 /* something solid a step ahead, this far to the side */
 const shut=(O,m)=>{const s=Math.sin(O.yaw),k=Math.cos(O.yaw);return!W.free(O.x-k*m+s*.8,O.z+s*m+k*.8,.3)||!W.free(O.x-k*m,O.z+s*m,.3)};
 function follow(n,dt){const l=n.L,t=l.tr;if(!t||!l.w){l.st='at';l.w=null;n.go=null;return}const o=l.w[3]||{},w=since(sky().hour,l.w[0]),close=near(n,100)&&vis(n),talk=n===T.speaking||T.with===l.id||l.hold>0;if(l.hold>0)l.hold-=dt;if(!n.go)n.go={v:0};
  const wq=o.loop?w:Math.min(w,t.T);if(!close&&!talk&&(Math.abs(wq-l.q)<.4||(at(t,wq,o.loop,l.o),!seen(l.o.x,l.o.z,1.7,95))))l.q=wq;
  else if(!talk){const c=P(),ux=c.x-n.pos.x,uz=c.z-n.pos.z,d=Math.hypot(ux,uz),on=ux*Math.sin(n.yaw)+uz*Math.cos(n.yaw),f=G.playing&&d<2.2&&on>.5*d,by=f||l.sg&&d<2.2&&on>-.5;const tight=f&&d<.95;l.tight=tight?(l.tight||0)+dt:0;let to=by?pass(l,c):l.sg=0,q=by?5:1.6;if(Math.abs(to)+Math.abs(l.side||0)>.1&&(shut(l.o,to)||shut(l.o,l.side))){to=0;q=8}l.side=damp(l.side||0,to,q,dt);/* close by: he waits, but not for good */if(!tight||l.tight>4)l.q+=dt*clamp(1+(w-l.q)*.06,.8,1.25)*(l.fast||1)}
  const ox=n.pos.x,oz=n.pos.z;at(t,l.q,o.loop,l.o);const O=l.o;let x=O.x,z=O.z;if(Math.abs(l.side)>.02){x+=Math.cos(O.yaw)*-l.side;z-=Math.sin(O.yaw)*-l.side}
  if(O.stop!==l.stop){if(O.stop)HB.stop(n,O.stop);l.stop=O.stop}
  if(l.near=near(n,100)){n.pos.x=x;n.pos.z=z;if(Math.abs(l.side)>.02)W.collide(n.pos,.28);n.pos.y=l.was2?W.groundAt(x,z,n.pos.y):R.top(x,z)}else{n.pos.x=x;n.pos.z=z}l.was2=l.near&&Math.hypot(x-ox,z-oz)<1
  n.go.v=O.stop||talk?0:t.v*(dt>0?clamp(Math.hypot(n.pos.x-ox,n.pos.z-oz)/dt/t.v,0,1.4):0);l.act=O.stop?O.stop.act||'':l.a0;if(!talk&&!O.stop)n.yaw+=angDiff(n.yaw,O.yaw)*(1-Math.exp(-8*dt));n.face=n.yaw;
  if(!o.loop&&l.q>=t.T-.01)finishTrack(n,!vis(n))}
 /* ---- once a quarter of a second each ---- */
 /* the tables were made again, but nothing changed for this one */
 const same=(n,w)=>{const a=n.L.w;if(a[0]!==w[0]||a[2]!==w[2])return false;if(a[1]===w[1])return true;if(typeof w[1]!=='function'||typeof a[1]!=='function')return false;const p=w[1](ctx),q=n.L.place;return!!(p&&q&&Math.hypot(p[0]-q.x,p[1]-q.z)<3.2)};
 function think(n,quick){const l=n.L,r=sky().wet||0;if(n.none)return;l.wet=l.wet?r>.15:r>.35;if(n.by)return;const w=want(n);if(!l.wet)l.wetT=0;
  if(w!==l.w&&!quick&&l.w&&same(n,w)){l.w=w;l.a0=l.after?l.a0:w[2]||'';if(!l.after)l.cy=w[3]&&w[3].cyc||null;return}
  if(w!==l.w){l.after=null;l.up=l.place&&l.place.near&&l.st==='at'?l.place.near:null;l.house0=l.st==='in'?l.house:null;if(l.tr)HB.track(n,l.key,false);begin(n,w,quick);return}
  if(l.st==='at'&&l.key==='site'&&!vis(n)){const p=site();if(p&&Math.hypot(p[0]-n.pos.x,p[1]-n.pos.z)>5)l.w=null}}
 function hands(n,dt){const l=n.L;if(l.st!=='at'||!l.cy||n.by&&!l.mine)return;if(n===T.speaking||T.with===l.id)return;if((l.cycT-=dt)>0)return;l.cyc=(l.cyc+1)%l.cy.length;const c=l.cy[l.cyc];if(c[0]&&c[0]!==l.key){/* on to the next bed */const q=place(c[0]);if(!q)return;const keep=l.cyc;if(!vis(n)&&!seen(q.x,q.z,1.7,95)){l.place=q;l.key=q.key;setPos(n,q.x,q.z,floor(q));n.yaw=n.face=q.yaw;cycle(n,c)}else{l.place=q;l.key=q.key;l.item=c[3]!==undefined&&/^(can|crate|bag|tray)$/.test(c[3]||'')?c[3]:null;l.act='';l.st='go';l.resume=keep;go(n,q.x,q.z)}}else cycle(n,c)}
 /* ---- their bodies: what is in the hand, how they sit. Works on whatever the body can do so far ---- */
 function dress(n,dt){const m=n._m;if(!m||!m.root.visible)return;const l=n.L,talk=n===T.speaking||T.with===l.id,s=l.st==='at'?n.sit:null,seat=s===undefined?null:s;
  if(m._seat!==seat){m._seat=seat;if(m.seat)m.seat(seat)}if(m._item!==l.item){m._item=l.item;if(m.hold)m.hold(l.item)}
  const pl=!FIN.on&&!!(l.plain&&l.st==='at'||G.phone&&!near(n,m._plain?11:13));if(m.plain&&m._plain!==pl)m.plain(m._plain=pl);
  if(l.id==='MAMA'&&m.baby){const r=npcs.RUBY,on=!r||r.none||r.hidden&&!(l.wet&&r.L.key==='in:yukon');if(m._baby!==on)m.baby(m._baby=on)}
  const a=talk?'':l.act||(seat!==null&&!m.seat?'sit':/^(tray|crate|mugs|bag)$/.test(l.item||'')&&l.st!=='at'?'carry':'');const now=m.playing;
  if(m._act&&m._act!==a){if(now===m._act)m.play(null);m._act=''}
  if(a&&now!==a&&!now&&(m._re=(m._re||0)-dt)<=0){m._act=a;m._re=m.play(a)>0?.05:1.6}}
 /* ---- crowds: seven bodies on a phone, fourteen on a computer. Only somebody over forty metres off is left out; nearer than that the least needed stay in the house ---- */
 const RANK=['GYM','SAV','HATS','GASGUY','LAMPER','RANGER','BAKER'],order=[];
 function crowd(){const c=G.camera.position,cap=G.phone?arcOn||L.supper&&sky().hour>18.6&&sky().hour<21.6?8:7:14;order.length=0;for(const n of T.list){if(n.hidden||n.none)continue;n._d=Math.hypot(n.pos.x-c.x,n.pos.z-c.z);if(n._d<(n.far||92)+6)order.push(n);else n.off=false}order.sort((a,b)=>a._d-b._d);let close=0;for(let i=0;i<order.length;i++){const n=order[i];if(n._d<40)close++;const off=i>=cap&&n._d>40;if(off!==!!n.off)n.off=off}
  if(close>cap){for(const id of RANK){const n=npcs[id],l=n&&n.L;if(l&&!l.home&&!n.by&&!n.hidden&&n._d<60&&HOUSE_OF(id)&&!(L.supper&&L.supper.ids.includes(id)&&sky().hour>17)){l.home=1;break}}}else if(close<cap-1)for(const n of list)if(n.L.home&&!(L.supper&&sky().hour>18.4&&sky().hour<21.5)&&!seen(...door(HOUSE_OF(n.L.id)).slice(0,2))){n.L.home=0;break}}
 /* a fight: they get out of the way, indoors if that is near */
 function fights(){const B=G.battle,on=!!(B&&(B.active||B.guardian));if(on){fightT=0;const f=B.foes&&B.foes[0],p=f&&f.pos||P();fx=p.x;fz=p.z}for(const n of list){const l=n.L;if(n.hidden||n.by||/^(BIBI|GUARD|GVIR)$/.test(l.id)){if(!on)l.flee=null;continue}if(on&&!l.flee&&Math.min(Math.hypot(n.pos.x-fx,n.pos.z-fz),Math.hypot(n.pos.x-P().x,n.pos.z-P().z))<15){const h=HOUSE_OF(l.id),dr=h&&door(h);if(dr&&Math.hypot(dr[0]-n.pos.x,dr[1]-n.pos.z)<30&&Math.hypot(dr[0]-fx,dr[1]-fz)>6){l.flee=[0,'in:'+h,'',{v:4}];continue}
     let b=null,bs=-1;for(let i=0;i<14;i++){const a=i*.449,x=fx+Math.sin(a)*21,z=fz+Math.cos(a)*21;if(!R.ok(x,z,.5)||Math.abs(H(x,z)-n.pos.y)>6)continue;const s=30-Math.hypot(x-n.pos.x,z-n.pos.z);if(s>bs){bs=s;b=[x,z,Math.atan2(fx-x,fz-z),{},'safe']}}if(b)l.flee=[0,b,'',{v:4}]}else if(!on&&fightT>3.5&&l.flee)l.flee=null}}
 /* ---- everything set up ---- */
 function tables(){ctx=look();for(const n of list){const l=n.L;l.tab=DAYS[l.id](ctx)}arcL=null}
 function all(){for(const n of list){n.by=null;const l=n.L;l.flee=null;l.home=0;l.wetT=-99;settle(l,false);l.w=null;l.st='at';n.go=null;l.path=null;l.lead=0;l.side=0;l.hold=0}queue.length=0;arcOn=G.save.d.quest==='end';tables();HB.reset();sig=signOf();if(G.van)G.van.snap();for(const n of list)think(n,true);calmT=0}
 const signOf=()=>{const d=G.save.d;return sky().day+d.quest+d.sigils.length+(d.flags.dome?1:0)+(W.dome&&W.dome.closed?1:0)+(d.flags.ended?1:0)+(d.asks&&d.asks.done&&d.asks.done.tub?1:0)+(D().mom.savbeam?1:0)+(cottage()?1:0)+(sky().hour>=17?1:0)};
 const L=G.life={get D(){return D()},get ctx(){return ctx},supper:null,list,_:{R,line,PLACES,queue,npcs,look,vis,dress},
  calm:()=>calmT,seen,road:R.line,way:R.way,
  where(id){const n=npcs[id];if(!n||n.none)return null;const l=n.L,o=l?l.out:(n.out||(n.out={}));o.x=n.pos.x;o.z=n.pos.z;o.key=l?l.key:'';o.act=l?l.act:'';o.in=!!n.hidden;return o},
  seat(key){for(const n of list)if(!n.hidden&&n.L.place&&n.L.place.key===key&&n.L.kind==='at')return n.L.id;return null},
  claim(id,by){const n=npcs[id];if(!n||!n.L||n.none||pinned(id)||n.by&&n.by!==by&&n.by!=='self')return false;if(n.L.mine)HB.drop(n);if(G.van)G.van.let(id);n.by=by;return true},
  release(id,by){const n=npcs[id];if(!n||!n.L||n.by!==by)return false;n.by=null;settle(n.L,false);n.L.w=null;if(n.L.st==='at')n.L.up=n.L.place&&n.L.place.near||null;think(n,false);return true},
  send(id,to,{speed=1.6,act='',item=null,face,sit}={}){const n=npcs[id];if(!n||!n.L||n.none)return Promise.resolve(false);const l=n.L;settle(l,false);l.back=null;l.resume=undefined;if(l.tr){HB.track(n,l.key,false);l.tr=null}l.up=l.st==='at'&&l.place&&l.place.near||null;if(l.st==='at'&&typeof to==='string'&&l.key===to&&!n.hidden&&l.place){l.act=act;l.item=item;l.cy=null;still(n);return Promise.resolve(true)}const pts=Array.isArray(to)&&Array.isArray(to[0])?to:null,e=pts?pts[pts.length-1]:null,p=pts?{x:e[0],z:e[1],yaw:null,h:null,near:null,lift:0,deck:0,key:''}:place(to);if(!p)return Promise.resolve(false);
   if(n.hidden){hide(n,false);n.pos.y=W.groundAt(n.pos.x,n.pos.z,H(n.pos.x,n.pos.z)+.4)}if(typeof face==='number')p.yaw=face;else if(face)p.yaw=Math.atan2(face.x-p.x,face.z-p.z);if(p.yaw===undefined)p.yaw=null;l.kind='at';l.house=null;l.place=p;l.key=p.key;l.a0=act;l.i0=item;l.cy=null;l.v=speed;l.put=false;l.lead=0;l.st='go';l.act='';l.item=item;l.w=l.w||null;l.plain=false;l.pts=pts?[[n.pos.x,n.pos.z],...pts]:null;const pr=new Promise(ok=>{l.res=ok});if(p.near)go(n,p.near[0],p.near[1]);else go(n,p.x,p.z);
   /* nobody looks: they are there when the time is up */l.due=G.time+Math.hypot(p.x-n.pos.x,p.z-n.pos.z)/speed*2.2+4;return pr},
  put(id,to,{act='',item=null,face}={}){const n=npcs[id];if(!n||!n.L)return false;const l=n.L,p=place(to);if(!p)return false;settle(l,false);l.back=null;l.resume=undefined;if(l.tr){HB.track(n,l.key,false);l.tr=null}if(face!==undefined)p.yaw=face;if(p.yaw===undefined)p.yaw=null;l.kind='at';l.place=p;l.key=p.key;l.a0=act;l.i0=item;l.cy=null;hide(n,false);arrive(n,true);return true},
  act(id,act='',item){const n=npcs[id];if(!n||!n.L)return;n.L.act=act;if(item!==undefined)n.L.item=item;n.L.cy=null;still(n)},
  async bring(id,{r=2.2,from=16,speed=2.2}={}){const n=npcs[id];if(!n||!n.L||n.none)return false;const c=P(),b=G.player.camYaw+0;let p=null;for(let i=0;i<20&&!p;i++){const a=b+(i%2?1:-1)*(i>>1)*.3,d=from+(i%3),x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d;if(!R.ok(x,z,.5)||seen(x,z,1.8)||Math.abs(H(x,z)-c.y)>5||W.dome&&W.dome.bars&&W.dome.bars(x,z))continue;const w=R.local(x,z,c.x,c.z);if(w&&len(w)<d*1.7)p=[x,z]}if(!p)return false;if(!L.put(id,p))return false;const l=n.L;n.yaw=n.face=Math.atan2(c.x-p[0],c.z-p[1]);
   for(let i=0;i<14;i++){const q=P(),dx=n.pos.x-q.x,dz=n.pos.z-q.z,d=Math.hypot(dx,dz)||1;if(d<=r+.35){n.face=Math.atan2(-dx,-dz);return true}const t=[q.x+dx/d*r,q.z+dz/d*r],pr=L.send(id,t,{speed:d>9?speed*1.35:speed,face:q});l.chase=[q.x,q.z];const ok=await pr;if(!ok&&l.chase!==1)return false;if(!n.by&&i>1&&!l.w)return false}return false},
  /* the last scene: who comes, and all of them in their places this instant, drawn as well as they can be */
  arc:()=>arcList(),gather(){arcOn=true;arcAway=0;arcL=null;for(const id of arcList()){const n=npcs[id],l=n.L;if(l.mine)HB.drop(n);n.by=null;l.flee=null;l.home=0;l.w=null;n.off=false;think(n,true);n.model.root.visible=true}},
  jump(h){const s=sky();if(s.setHour)s.setHour(h);sig='';age=99;all()},
  reset(){booted=true;age=0;arcAway=0;const had=D();if(had.sd===undefined&&quest()>=9)had.sd=1;for(const k in TR)delete TR[k];R.clear();all()},
  quick(n,w){begin(n,w,true);n.L.w=w},
  /* Will leans on somebody: they step aside */
  aside(n){const l=n.L;if(!l||l.st!=='at'||n.sit!==null&&n.sit!==undefined||n.lift||l.hold>0||n.by)return;const c=P(),a=Math.atan2(n.pos.x-c.x,n.pos.z-c.z);for(const k of[.9,-.9,1.5,-1.5,0]){const x=n.pos.x+Math.sin(a+k)*1.1,z=n.pos.z+Math.cos(a+k)*1.1;if(R.ok(x,z,.35)){const cy=l.cy,q=l.place;l.place={...(q||{}),x,z,near:null,step:null,h:null,yaw:q&&q.yaw!==null?q.yaw:n.face};l.st='go';l.act='';l.cy=cy;l.back=q;l.backT=5;go(n,x,z);return}}},
  update(dt){age+=dt;const on=live(),pl=G.mode==='play'||G.mode==='build';if(!booted&&G.save.d&&G.time>.05){booted=true;all()}
   if(booted&&on){
    const u=G.ui,B=G.battle,Q=G.player,quiet=G.mode==='play'&&!(B&&(B.active||B.guardian))&&!(G.guardians&&G.guardians.event)&&!(G.story&&G.story.busy)&&!(G.joins&&G.joins.busy)&&!(G.tales&&G.tales.now)&&!(u&&(u.meeting||u.talking))&&!T.talking&&!T.waiting&&!T.moving&&Q.grounded!==false&&!Q.bonded&&!Q.gliding&&!Q.swimming&&!Q.frozen&&!Q.dead;calmT=quiet?calmT+dt:0;fightT+=dt;
    if(queue.length&&(routeT-=dt)<=0){routeT=.05;route(queue.shift())}
    if((tick-=dt)<=0){tick=.25;const s=signOf();if(s!==sig){sig=s;const q=G.save.d.quest;if(q==='end'&&!arcOn){arcOn=true;arcAway=0}tables()}
     if(arcOn&&G.save.d.quest!=='end'){/* they stay until you have been away */const d=Math.hypot(P().x,P().z+52);if(d>60||q0()<13)arcOn=false}
     if(pl)fights();for(const n of list)think(n,false)}
    if((crowdT-=dt)<=0){crowdT=.5;crowd()}
    for(const n of list){const l=n.L;if(n.none)continue;if(l.st==='go'){if(l.due&&G.time>l.due&&l.res&&!vis(n)&&l.place&&!seen(l.place.x,l.place.z)){l.due=0;arrive(n,true)}else if(n.go){walk(n,dt);if(l.st==='at'&&l.resume!==undefined){const k=l.resume;l.resume=undefined;l.cyc=k;if(l.cy)cycle(n,l.cy[k])}}}else if(l.st==='track'){if(l.tr&&l.w)follow(n,dt);else{l.st='at';l.w=null}/* its walk was taken away under its feet: think again */}else if(l.st==='at'){hands(n,dt);if(l.back&&(l.backT-=dt)<=0&&Math.hypot(P().x-l.back.x,P().z-l.back.z)>1.3){l.place=l.back;l.back=null;l.st='go';l.act='';go(n,l.place.x,l.place.z)}}
     dress(n,dt)}
    HB.update(dt,pl)}
   else for(const n of list)dress(n,dt);
   sculpt(dt);FIN.update(dt);
   for(const k of['voice','things','van','pack','small','moments','tales'])if(G[k]&&G[k].update)try{G[k].update(dt)}catch(e){if(!L.err){L.err=1;console.error('life '+k,e)}}}};
 const q0=()=>quest();
 /* bodies are made ahead of time while a menu, a talk or the title is up, never two in one frame */
 function sculpt(dt){if(G.mode==='play'||G.mode==='build'||(sculptT-=dt)>0)return;sculptT=.35;let b=null,bd=1e9;for(const n of T.list){if(n._m||n.none)continue;const d=Math.hypot(n.pos.x-P().x,n.pos.z-P().z)+(n.hidden?60:0);if(d<bd){bd=d;b=n}}if(b&&(turn=!turn))b.model.root.visible=false;else{/* and the long walks are worked out then too */const k=WALKS.find(k=>!TR[k]);if(k&&booted)line(k)}}
 let turn=false;const WALKS=['toTea','toCamp1','toCamp2','toLodge','shoreOut','shoreBack','homeRun','evenRun','shoreRun','square','dogs','lampsOn','lampsOff'];
 /* may this body be made now? New ones keep off the first six seconds unless they stand right there */
 L.mayMake=(n,d)=>age>6||d<34||G.mode!=='play';
 const HB=createHabits(G,T,L,{R,H,secs,since,place,begin,think,go,arrive,cycle,hide,setPos,vis,seen,near,line,still,PLACES,LAMPT,door,want,list,settle});L.habits=HB;
 const FIN=createFinale(G,T,L);L.finale=FIN.finale;
 G.on('waited',all);G.on('slept',all);const reway=()=>{R.clear();for(const k of['toTea','toCamp2','toLodge','homeRun'])delete TR[k]};G.on('built',reway);G.on('yard',reway);G.on('quest',()=>{sig=''});
 G.moments=createMoments(G);G.tales=createTales(G);G.van=createVan(G,T,L);return L}
