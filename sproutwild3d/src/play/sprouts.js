/* SPROUTS: the squad that follows you, and everything you throw them at.
   s.state: follow | hand | fly | stick | fall | idle | work | back | dazed | play | lug (carrying what a buddy got: gather.js). A sprout is never deleted: whatever happens it comes back.
   take(type,n) -> how many really left the squad (they run home to the Lantern's soil)    out [{i,n,t}], send(i) -> '' or why not: expeditions (sprouts-out.js)
   games(on) lets them play about while you stand still (sprouts-play.js)    hat(sprout,k) k 1..8 a colour of wool, true any, false none; worn until next morning
   workers: where the ones who live at Sunkeep are working (sprouts-home.js)    known() -> [6 x 0|1] the kinds he has had
   mark(), leave(s), back(body), item(name): things to throw at and things to throw (sprouts-marks.js)    work: the teams at the buildings (sprouts-work.js) */
import {THREE,part,merge,ball,box,cyl,cone,damp,clamp,angDiff,dist2,MAT} from '../core/kit.js';import {TYPES} from '../core/data.js';import {createGarden,GROW,SLOTS} from './sprouts-garden.js';import {createJoins} from './sprouts-join.js';
import {createOut} from './sprouts-out.js';import {createGames} from './sprouts-play.js';import {createAtHome} from './sprouts-home.js';import {createHeadgear,createShade} from './sprouts-walk.js';import {createMarks} from './sprouts-marks.js';import {createWork} from './sprouts-work.js';
const GA=2.399963,FAR=30,SIZE=1.3;
export function createSprouts(G){
 const R=Math.random,list=[],v=new THREE.Vector3(),u=new THREE.Vector3(),SW={swim:false,air:false},has=[0,0,0,0,0,0];let type=0,uid=1,cool=0,frame=0,nF=0,moving=false,berry=false;
 const fx=(n,a,b,c)=>G.fx[n]&&G.fx[n](a,b,c),snd=(n,p)=>G.audio.play&&G.audio.play(n,{pos:p});
 const cap=()=>8+4*G.save.d.builds.filter(b=>b.k==='pen').length+(G.home&&G.home.squadBonus||0);
 const counts=()=>{const c=[0,0,0,0,0,0];for(const s of list)c[s.type]++;return c};
 const count=()=>list.length,ready=s=>s.state==='follow'||s.state==='hand'||s.state==='play'||s.state==='back'&&!s.item&&dist2(s.pos,G.player.pos)<7;
 const available=()=>{const c=[0,0,0,0,0,0];for(const s of list)if(ready(s))c[s.type]++;return c};
 const sync=()=>{const c=counts();for(let i=0;i<6;i++){has[i]=c[i];G.save.d.sprouts[i]=c[i]}};
 function add(t,pos,stage=0,body=null){const p=G.player.pos,m=body||G.creatures.makeSprout(t);m.setStage(stage);const s={id:uid++,type:t,stage,model:m,pos:new THREE.Vector3(),vel:new THREE.Vector3(),yaw:R()*6.28,state:'follow',t:0,vy:0,air:false,wet:false,wl:null,ride:null,riders:0,slot:0,hopT:R()*2,seed:R()*100,from:new THREE.Vector3(),to:new THREE.Vector3(),T:1,arc:1,target:null,tr:null,off:new THREE.Vector3(),item:null,itemN:0,stuck:0,far:9,spin:0,leaf:null,wall:0,sx:0,sz:-1,side:1,row:0,lat:0,stay:1.05,glow:0,hug:null,handT:0};
  s.pos.copy(pos||p);if(!pos){s.pos.x+=(R()-.5)*3;s.pos.z+=(R()-.5)*3;s.pos.y=G.world.heightAt(s.pos.x,s.pos.z)}m.root.position.copy(s.pos);m.root.scale.setScalar(SIZE);list.push(s);garden.learn(t);if(!has[type])type=t;sync();return s}
 const S={list,has,cap,counts,count,available,add,join(t,stage,pos){const s=add(t,pos,stage);toss(s,3.2,(R()-.5)*2.4,(R()-.5)*2.4);s.model.play('pluck');return s}};
 const joins=G.joins=createJoins(G,S);G.on('battleStart',()=>setBerry(false));const garden=createGarden(G,S);S.gateNear=garden.gateNear;S.bush=garden.bush;S.hitGate=garden.hitGate;
 /* what THROW throws: one of the six kinds, or a berry. type is always 0 to 5; the berry is a flag of its own */
 const tell=()=>{for(const s of list)if(s.state==='hand')s.state='back';snd('tick');G.emit('sproutType',{type,berry})};
 const setType=t=>{if(!(t>=0&&t<6)||t===type&&!berry)return;type=t;berry=false;tell()};
 const mayBerry=()=>!!(G.save.d.shown>0&&G.save.d.res.berry>0);
 const setBerry=on=>{on=!!on&&mayBerry();if(on!==berry){berry=on;tell()}};
 let item=null;const setItem=(n,o={})=>{if(n===undefined)return item&&item.name;item=n?{name:n,geo:o.geo||null}:null;G.player.aim.air=!!(item&&o.air);tell();return n};
 function cycle(){if(!berry){for(let t=type+1;t<6;t++)if(has[t]){setType(t);return t}if(mayBerry()){setBerry(true);return type}}for(let t=0;t<6;t++)if(has[t]){setType(t);return t}if(berry)setBerry(false);return type}

 /* ---- throwing ---- */
 function toss(s,vy,vx,vz){s.state='fall';s.air=true;s.vy=vy;s.vel.set(vx,0,vz);s.t=0}
 const free=s=>{if(s.tr){s.tr.stop&&s.tr.stop();s.tr=null}s.target=null;s.hug=null};
 function pick(t){let b=null,bd=1e9;for(const s of list){if(s.type!==t||!ready(s))continue;const d=(s.state==='hand'?-9:0)+dist2(s.pos,G.player.pos)-s.stage*.4;if(d<bd){bd=d;b=s}}return b}
 function next(){let s=pick(type);if(!s)for(let i=1;i<6&&!s;i++)s=pick((type+i)%6);return s}
 const centre=(o,out)=>G.player.aim.centre(o,out);
 const wildish=o=>!!(o&&o.pos&&(o.sp||o.guardian));
 function throwAt(o){if(!o||cool>0)return null;const s=next();if(!s){snd('no');if(!list.length)G.ui.toast('No sprouts yet. Pluck some from the soil.');return null}const P=G.player;if(s.type!==type&&!pick(type))setType(s.type);
  if(s.state==='play')games.drop(s);s.state='fly';s.item=null;hold(s);s.ride=null;s.hug=null;s.flip=0;s.model.root.rotation.x=s.model.root.rotation.z=0;const A=P.aim;A.hand(s.from);
  if(o.pos){s.target=o;centre(o,s.to)}else{s.target=null;s.to.copy(o)}let d=Math.hypot(s.to.x-s.from.x,s.to.z-s.from.z);if(d>FAR+4){const k=(FAR+4)/d;s.to.lerpVectors(s.from,s.to,k);d=FAR+4}
  A.solve(s.from,s.to,s.target);s.arc=A.h;s.T=clamp(d/(s.type===3?27:19),.22,1.7)*(s.arc>.6+d*.13?1.25:1);s.t=0;s.pos.copy(s.from);s.model.play('throw');s.model.setTuck(true);s.model.setGlow(0);s.tr=G.fx.trail?G.fx.trail(s.model.root,{color:TYPES[s.type].l}):null;s.yaw=Math.atan2(s.to.x-s.from.x,s.to.z-s.from.z);cool=has[3]&&s.type===3?.12:.2;snd('sprout_throw',s.pos);G.emit('throw',{type:s.type,sprout:s});return s}
 /* a berry flies the same arc. Where it lands, somebody may come and look */
 const BF=[0,1,2].map(()=>({on:false,m:null,tr:null,t:0,T:1,h:1,from:new THREE.Vector3(),to:new THREE.Vector3(),pos:new THREE.Vector3()}));let berryHand=null;
 const thing=n=>item&&item.name===n&&item.geo||geo(n);
 function throwBerry(p,what=null){if(cool>0||!p)return false;const b=BF.find(b=>!b.on);if(!b||!what&&!mayBerry()){if(!what&&!mayBerry())setBerry(false);snd('no');return false}if(!what)G.save.pay({berry:1});const A=G.player.aim;A.hand(b.from);b.what=what;b.o=p.mark?p:null;if(b.o)centre(p,b.to);else b.to.copy(p);A.solve(b.from,b.to,b.o);b.h=A.h;b.T=clamp(Math.hypot(b.to.x-b.from.x,b.to.z-b.from.z)/19,.22,1.7);b.t=0;b.on=true;b.pos.copy(b.from);
  if(!b.m){b.m=new THREE.Mesh(geo('berry'),MAT);b.m.castShadow=true;G.scene.add(b.m)}b.m.geometry=what?thing(what):geo('berry');b.m.scale.setScalar(what?1:.85);b.m.position.copy(b.from);b.m.visible=true;b.tr=G.fx.trail?G.fx.trail(b.m,{color:'#ff8fb4',w:.08}):null;cool=.35;snd('sprout_throw',b.from);G.emit('throwBerry',{what});if(!what&&!(G.save.d.res.berry>0))setBerry(false);return true}
 function berries(dt){for(const b of BF){if(!b.on)continue;const A=G.player.aim,k0=b.t/b.T;b.t+=dt;const k1=Math.min(1,b.t/b.T);let k=k1,hit=0;const n=Math.max(1,Math.ceil((k1-k0)*b.from.distanceTo(b.to)/.3));for(let i=1;i<=n;i++){const q=k0+(k1-k0)*i/n;A.arcAt(q,b.pos,b.from,b.to,b.h);if(q>.04&&(hit=A.cut(b.pos.x,b.pos.y,b.pos.z,b.o,q>.5))){k=q;break}if(b.what&&q>.1&&marks.at(b.pos,b.o)){k=q;hit=3;break}}
   b.m.position.copy(b.pos);b.m.rotation.x+=dt*11;b.m.rotation.z+=dt*5;if(!hit&&k<1)continue;
   if(b.what){b.on=false;b.m.visible=false;b.tr&&b.tr.stop();let m=marks.at(b.pos,b.o,hit===2);if(!m&&b.o&&b.o.on&&marks.touch(b.o,b.pos,.9))m=b.o;fx('burst',b.what==='berry'?'leaf':'puff',b.pos,{n:6});snd('hit_soft',b.pos);if(m)marks.hit({item:b.what,type:-1,stage:0,pos:b.pos,from:b.from},m);else G.emit('itemLanded',{name:b.what,pos:b.pos});continue}
   b.on=false;b.m.visible=false;b.tr&&b.tr.stop();const l=G.world.waterAt(b.pos.x,b.pos.z);if(hit===2){b.pos.x-=(b.to.x-b.from.x)/(b.from.distanceTo(b.to)||1)*.5;b.pos.z-=(b.to.z-b.from.z)/(b.from.distanceTo(b.to)||1)*.5}b.pos.y=G.world.groundAt(b.pos.x,b.pos.z,b.pos.y);
   if(l!==null&&l>b.pos.y+.25){b.pos.y=l;fx('burst','water',b.pos,{n:10});snd('splash',b.pos);G.save.give('berry',1);G.ui.toast('It floated back to you.',{icon:'berry'});continue}
   fx('burst','leaf',b.pos,{n:4});if(G.wild.placeBait)G.wild.placeBait(b.pos,{one:true})}
  const A=G.player.aim,on=(berry||!!item)&&A.ready&&G.playing;if(on&&!berryHand){berryHand=new THREE.Mesh(geo('berry'),MAT);berryHand.scale.setScalar(.62);berryHand.castShadow=true;G.scene.add(berryHand)}if(berryHand){berryHand.visible=on&&cool<=0;if(on){berryHand.geometry=item?thing(item.name):geo('berry');palm(v);berryHand.position.copy(v);berryHand.rotation.y+=dt*2}}}
 /* the middle of Will's real right hand, wherever the pose has put it */
 function palm(out){const h=G.player.model.hand;if(!h)return G.player.aim.hand(out);h.updateWorldMatrix(true,false);return out.setFromMatrixPosition(h.matrixWorld)}
 function whistle(){const p=G.player.pos,here=!moving&&list.every(s=>(s.state==='follow'||s.state==='hand'||s.state==='play')&&dist2(s.pos,p)<6);if(here&&crew.called())return;fx('ring',p,{color:'#fff6b0',r:9,t:.6});snd('whistle',p);for(const s of list){if(s.state==='follow'||s.state==='hand'||s.state==='fly'||s.state==='back'||s.state==='lug')continue;if(s.state==='stick'||s.state==='fall'){s.recall=1;if(s.state==='stick'){free(s);toss(s,3,0,0)}continue}wake(s)}G.emit('whistle')}
 const wake=s=>{if(s.state==='play')games.drop(s);free(s);s.flip=0;s.hug=null;s.model.setTuck(false);s.model.setGlow(0);s.model.root.rotation.x=s.model.root.rotation.z=0;s.state='back';s.t=0};
 /* knocked silly for a while. The battle side calls these */
 function daze(s,t=5){if(s.state==='dazed'||s.state==='hand')return;if(s.state==='play')games.drop(s);free(s);s.state='dazed';s.t=t;s.vel.set(0,0,0);s.air=true;s.vy=Math.max(s.vy,2.5);fx('burst','star',s.pos,{n:5});snd('daze',s.pos)}
 function dazeNear(pos,r,t){let n=0;for(const s of list)if(s.state!=='fly'&&s.state!=='hand'&&dist2(s.pos,pos)<r&&Math.abs(s.pos.y-pos.y)<2.5){daze(s,t);n++}return n}

 /* ---- landing ---- */
 /* how it holds on tells you how near the light is: thrown off high while a foe shrugs it off; low, long and gold when one or two more will do it */
 function stick(s,w){const un=G.wild.unseen?G.wild.unseen(w):false,own=w.types?w.types.includes(s.type):false,l0=w.light||0,n=(own?2:1)*(s.stage===2?1.5:1);s.state='stick';s.t=0;s.stay=1.05;s.glow=0;s.target=w;s.hug=w;const a=Math.atan2(s.from.x-w.pos.x,s.from.z-w.pos.z)+(R()-.5)*1.5;s.off.set(a-w.yaw,.4+R()*.45,.78);s.model.setTuck(false);s.model.play('cheer');w.lastSprout=s;
  G.wild.shine(w,n,{unseen:un,type:s.type,sprout:s,from:s.from});if(s.stage===2)fx('burst','petal',s.pos,{n:8,color:TYPES[s.type].l});
  if(w.guardian||w.gone||w.state==='calm')return;const got=(w.light||0)-l0,full=n/(G.wild.need?G.wild.need(w):6+(w.lv||1)*.9);
  if(w.state==='fight'&&w.light<.4&&got<full*.6){/* shrugged off */s.hug=null;s.target=null;u.copy(s.pos);fx('burst','dark',u,{n:8,size:.7});snd('bounce',s.pos);const k=3.2+R()*1.2;toss(s,7.2,Math.sin(a)*k,Math.cos(a)*k);s.model.play('hurt');s.flip=1}
  else if(w.light>.75){s.stay=1.55;s.glow=1;s.off.y=.10+R()*.12;s.off.z=.98;s.model.play('hug')}}
 const DMG={0:{tree:2,bush:1,reed:1},1:{rock:3,ore:3},2:{bush:1.5,reed:1.5},3:{},4:{bush:3,reed:3,tree:1.6},5:{}};
 function startWork(s,n){s.state='work';s.target=n;s.t=.15;s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;s.swing=0;s.waste=0;s.wa=Math.atan2(s.pos.x-n.pos.x,s.pos.z-n.pos.z)+(R()-.5)*.4}
 function helpers(n,kind){const want=n.gate?3:2;let c=0;for(const s of list)if(s.state==='work'&&s.target===n)c++;for(const s of list){if(c>want)break;if(s.state!=='follow'||dist2(s.pos,n.pos)>16||n.gate&&s.type!==kind)continue;startWork(s,n);s.wa+=GA*c;c++}}
 function landed(s){s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;s.model.root.rotation.x=0;s.flip=0;s.model.setTuck(false);const g=garden.gateNear(s.pos,.7);if(g){land2(s,g);return}
  let n=s.target&&s.target.kind&&s.target.alive!==false?s.target:null;if(!n&&G.flora.nearestNode)n=G.flora.nearestNode(s.pos,null,1.6);if(n&&n.alive!==false&&n.pos&&dist2(n.pos,s.pos)<3.5){startWork(s,n);helpers(n);return}
  if(dist2(s.pos,garden.bush.pos)<1.7&&garden.pickBush()){s.state='idle';s.t=.8;return}
  if(Math.abs(s.pos.x-garden.bed.x)<7.4&&Math.abs(s.pos.z-garden.bed.z)<4.4&&(s.type===2||s.type===4)&&!(s.soilT>G.time)){s.soilT=G.time+40;garden.water(s.type===2?45:25,s.pos)}
  s.target=null;s.state='idle';s.t=1.1+R()*.9;const l=G.world.waterAt(s.pos.x,s.pos.z);if(l!==null&&l>s.pos.y-.3){fx('burst','water',s.pos,{n:10});snd('splash',s.pos)}else fx('burst','dust',s.pos,{n:5,size:.55})}
 function land2(s,g){s.pos.y=Math.max(s.pos.y,g.pos.y);startWork(s,g);helpers(g,s.type)}
 function fly(s,dt){s.t+=dt;const k=Math.min(1,s.t/s.T),w=s.target;if(w&&w.pos&&wildish(w)&&!w.gone){centre(w,u);const d=u.distanceTo(s.to),m=10*dt;s.to.lerp(u,d>m?m/d:1)}
  /* small steps, tested by the same rule that drew the dots */
  const k0=Math.max(0,(s.t-dt)/s.T),A=G.player.aim,sn=Math.max(1,Math.ceil((k-k0)*s.from.distanceTo(s.to)/.3));let cut=0,kk=k;for(let i=1;i<=sn;i++){kk=k0+(k-k0)*i/sn;A.arcAt(kk,s.pos,s.from,s.to,s.arc);if(kk>.04&&(cut=A.cut(s.pos.x,s.pos.y,s.pos.z,w,kk>.5)))break}
  s.model.root.rotation.x+=dt*13;
  if(k>.12)for(const o of G.wild.list){if(o.gone||o.state==='calm')continue;const r=(o.radius||.5)+.32,dx=o.pos.x-s.pos.x,dz=o.pos.z-s.pos.z,dy=s.pos.y-o.pos.y;if(dx*dx+dz*dz<r*r&&dy>-.4&&dy<(o.height||1)+.35)return hitWild(s,o)}
  const gd=G.battle.guardian;if(gd&&gd.pos&&k>.12&&!G.wild.list.includes(gd)){const r=(gd.radius||1.4)+.4;if(dist2(gd.pos,s.pos)<r&&s.pos.y<gd.pos.y+(gd.height||2.5)+.4)return hitWild(s,gd)}
  if(k>=1&&w&&wildish(w)&&!w.gone&&w.state!=='calm'&&dist2(w.pos,s.pos)<(w.radius||.5)+.9)return hitWild(s,w);
  {const m=k>.12||cut?marks.at(s.pos,w,cut):null;if(m)return hitMark(s,m)}
  if(cut===1){s.pos.y=Math.max(s.pos.y,G.world.groundAt(s.pos.x,s.pos.z,s.pos.y));return landed(s)}
  if(k>.25){const q=garden.gateNear(s.pos,-.5);if(q&&s.pos.y<q.pos.y+2){s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;s.model.root.rotation.x=0;return land2(s,q)}}
  /* a wall, a trunk, a rock: it bounces back off it */
  if(cut===2){const d=Math.hypot(s.to.x-s.from.x,s.to.z-s.from.z)||1;s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;s.target=null;fx('burst','dust',s.pos,{n:6});snd('bounce',s.pos);s.model.setTuck(false);s.model.root.rotation.x=0;toss(s,2.4,-(s.to.x-s.from.x)/d*2.2,-(s.to.z-s.from.z)/d*2.2);return}
  if(k>=1){if(w&&w.mark&&w.on&&marks.touch(w,s.pos,.9))return hitMark(s,w);const n=w&&w.kind&&w.alive!==false;if(n)return landed(s);const X=(s.to.x-s.from.x)/s.T*.35,Z=(s.to.z-s.from.z)/s.T*.35;s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;toss(s,-2,X,Z)}}
 const hitMark=(s,m)=>{s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;s.model.root.rotation.x=0;s.model.setTuck(false);marks.hit(s,m)};
 const hitWild=(s,w)=>{s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;s.model.root.rotation.x=0;stick(s,w)};

 /* ---- things they carry ---- */
 const itemGeo={};
 function geo(k){if(itemGeo[k])return itemGeo[k];const P={wood:()=>[part(cyl(.085,.085,.46,8),'#8a5a34',{r:[0,0,Math.PI/2]}),part(cyl(.07,.07,.475,8),'#ecd09c',{r:[0,0,Math.PI/2]})],stone:()=>[part(ball(.2,1),'#a4acba',{s:[1.1,.85,1]})],ore:()=>[part(ball(.19,1),'#70788c'),part(ball(.08,0),'#ffb040',{p:[.1,.1,.08]}),part(ball(.07,0),'#ffd060',{p:[-.1,.08,.1]})],berry:()=>[part(ball(.12,1),'#e0406a',{p:[.09,0,0]}),part(ball(.12,1),'#f05a80',{p:[-.09,.02,.03]}),part(cone(.05,.12,5),'#58c048',{p:[0,.13,0]})],fiber:()=>[part(cyl(.09,.12,.5,7),'#c8d070',{r:[0,0,1.4]}),part(cyl(.13,.13,.07,7),'#8a6a30',{r:[0,0,1.4]})],petal:()=>[part(ball(.13,1),'#ff9ed0',{s:[1.2,.4,1]})],pie:()=>[part(cyl(.19,.14,.09,14),'#c88a44'),part(cyl(.17,.17,.03,14),'#f0c070',{p:[0,.05,0]}),part(new THREE.TorusGeometry(.18,.028,5,16),'#e0a050',{p:[0,.05,0],r:[Math.PI/2,0,0]}),...[-.06,0,.06].map(x=>part(box(.022,.015,.13),'#8a2a48',{p:[x,.068,0]}))]};return itemGeo[k]=merge((P[k]||P.petal)())}
 function hold(s,k){if(s.held){s.model.root.remove(s.held);s.held=null}if(k){s.held=new THREE.Mesh(geo(k),MAT);s.held.castShadow=true;s.held.position.y=(s.model.height||.55)+.12;s.model.root.add(s.held)}}
 function carry(s,k,n){s.item=k;s.itemN=n;hold(s,k);s.model.play('carry');s.state='back';s.t=0;s.target=null}
 function deliver(s){const k=s.item,n=s.itemN;s.item=null;hold(s);if(n>0){G.save.give(k,n);v.copy(G.player.pos);v.y+=1.8;fx('number',v,'+'+n+' '+k,TYPES[s.type].l);snd('pick',s.pos)}s.model.play('cheer')}
 /* flora has already paid us. What walks home on a sprout's head is the show, plus the extra a PEB or a LUCKY brings */
 function take(s,got){const k=got.k;if(!k)return wake(s);let n=0;if(s.type===1)n=got.n||1;if(s.type===5){n=1;if(R()<.35)G.save.give('petal',2)}carry(s,k,n);for(const o of list)if(o!==s&&o.state==='work'&&o.target===s.was){if((o.type===1||o.type===5)&&!got.less)carry(o,k,1);else if(R()<.6)carry(o,k,0);else wake(o)}}
 function work(s,dt){const n=s.target,mk=n&&n.mark;if(mk&&(n.gone||n.on===false)){wake(s);s.model.play('cheer');s.vy=3;s.air=true;return}if(!n||n.alive===false||s.waste>3&&!mk)return wake(s);const r=n.gate?1.9:mk?(n.r||.6)+.35:n.kind==='tree'?.95:n.kind==='rock'||n.kind==='ore'?1.15:.8;u.set(n.pos.x+Math.sin(s.wa)*r,0,n.pos.z+Math.cos(s.wa)*r);if(mk&&n.at)n.at(s,u);const x=u.x,z=u.z,d=Math.hypot(x-s.pos.x,z-s.pos.z);
  s.waste=(s.waste||0)+(d>.5?dt*.6:0);if(d>.35){step(s,x,z,d>3?7:4,dt,true);if(d>1.2)return}else{s.vel.x*=.8;s.vel.z*=.8;fall(s,dt)}s.yaw+=angDiff(s.yaw,mk?Math.atan2(n.pos.x-s.pos.x,n.pos.z-s.pos.z):s.wa+Math.PI)*Math.min(1,dt*10);if((s.t-=dt)>0)return;s.t=s.type===3?.42:.62;s.vy=2.6;s.air=true;s.model.play('attack');
  if(mk){if(n.swing)n.swing(s);return}
  if(n.gate){if(!garden.hitGate(n,s)){if(++s.swing>1){toss(s,3.5,Math.sin(s.wa)*3,Math.cos(s.wa)*3);s.target=null}}else if(!n.alive)for(const o of list)if(o.state==='work'&&o.target===n){wake(o);o.model.play('cheer')}return}
  const got=G.gather.sprout(n,((DMG[s.type]||{})[n.kind]||1)*(s.stage===2?1.3:1),s);if(got&&typeof got==='object'){s.was=n;return take(s,got)}if(++s.swing>G.gather.tries(n))wake(s)}

 /* ---- getting about ---- */
 function fall(s,dt){const g=G.world.groundAt(s.pos.x,s.pos.z,s.pos.y+.7);let y=g;if(s.wet&&s.wl!==null)y=Math.max(y,s.wl-(s.type===2?.16:.02));if(s.ride)y=s.ride.pos.y+.42;
  if(s.air||s.pos.y>y+.12){s.vy-=17*dt;s.pos.y+=s.vy*dt;s.air=true;if(s.pos.y<=y){s.pos.y=y;s.vy=0;s.air=false}}else{s.pos.y=damp(s.pos.y,y,18,dt);if(s.pos.y<y-.9)s.pos.y=y}return !s.air}
 function step(s,x,z,speed,dt,noHop){const dx=x-s.pos.x,dz=z-s.pos.z,d=Math.hypot(dx,dz)||1e-4,sp=Math.min(speed,d*4.5),k=1-Math.exp(-(s.wet?4:9)*dt);s.vel.x+=(dx/d*sp-s.vel.x)*k;s.vel.z+=(dz/d*sp-s.vel.z)*k;s.pos.x+=s.vel.x*dt;s.pos.z+=s.vel.z*dt;const V=Math.hypot(s.vel.x,s.vel.z);
  if(V>.4)s.yaw+=angDiff(s.yaw,Math.atan2(s.vel.x,s.vel.z))*(1-Math.exp(-11*dt));if(!s.ride){if((frame+s.id)%2===0&&V>.3)G.world.collide(s.pos,.17);G.world.dome.keepOut(s.pos,null,.17)}
  if(!noHop&&!s.air&&!s.wet&&V>1.2&&(s.hopT-=dt*V*.32)<=0){s.hopT=.5+R()*1.6;s.vy=2.3+R()*1.1;s.air=true}fall(s,dt);return d}
 /* water: Dews swim. The rest ride on a Dew (two each) or paddle a leaf */
 function wetness(s){if((frame+s.id)%5)return;const p=s.pos,l=G.world.waterAt(p.x,p.z),was=s.wet;s.wl=l;s.wet=l!==null&&l-G.world.groundAt(p.x,p.z,p.y+.7)>.3;if(s.wet&&!was){fx('burst','water',p,{n:5})}
  if(s.type===2||s.state!=='follow'&&s.state!=='back'){s.ride=null;return}if(s.ride&&(!s.wet&&!s.ride.wet||!s.ride.wet||s.ride.state!=='follow'))unride(s);
  if(s.wet&&!s.ride)for(const o of list)if(o.type===2&&o.wet&&o.riders<2&&o.state==='follow'&&dist2(o.pos,p)<5){s.ride=o;o.riders++;s.vy=3;s.air=true;break}}
 const unride=s=>{if(s.ride)s.ride.riders=Math.max(0,s.ride.riders-1);s.ride=null;s.vy=2.6;s.air=true};
 /* behind the camera, where you cannot see it happen */
 function sneakBack(s){const p=G.player.pos,c=G.camera.position;let x=c.x-p.x,z=c.z-p.z;const l=Math.hypot(x,z);if(l<.5){x=-Math.sin(G.player.yaw);z=-Math.cos(G.player.yaw)}else{x/=l;z/=l}const d=Math.min(l,12)+1.6+R()*2.5,a=(R()-.5)*2.5;s.pos.set(p.x+x*d-z*a,0,p.z+z*d+x*a);s.pos.y=G.world.groundAt(s.pos.x,s.pos.z,p.y+3);const w=G.world.waterAt(s.pos.x,s.pos.z);if(w!==null)s.pos.y=Math.max(s.pos.y,w);s.vel.set(0,0,0);s.stuck=0;s.vy=0;s.air=false;if(s.ride)unride(s);s.state=s.item?'back':'follow'}
 /* ---- where they walk: fanned out on both sides of him, where you can see them; in file when the way is narrow ----
    FAN: places on one side, best first: [out, ahead]. head: the way the fan faces. fold: 0 fanned, 1 in file, for his left and his right */
 const FAN=[[1.02,-.12],[1.5,-.46],[1.52,.2],[2.05,-.18],[1.06,.5],[2.0,.42],[1.55,.8],[1.08,1.08],[2.12,.98],[1.6,1.36],[2.55,.12],[2.6,.66]],fold=[0,0],nar=[0,0],line=[],place2=[];let head=0,headAt=9,fanN=-1,fanT=0;
 const byLat=(a,b)=>b.lat-a.lat,byOut=(a,b)=>b[0]-a[0];
 function side(L,n0,n1,sd){const n=n1-n0;place2.length=0;for(let i=0;i<n;i++)place2.push(FAN[i]||(FAN[i]=[1.05+(i%4)*.5,1.3+(i>>2)*.42-1.3]));place2.sort(byOut);if(sd<0)place2.reverse();for(let i=0;i<n;i++){const s=L[n0+i],q=place2[i];s.side=sd;s.sx=q[0];s.sz=q[1];s.row=(sd>0?n-1-i:i)*2+(sd>0?0:1)}}
 function fan(dt){const P=G.player,p=P.pos,sp=moving?Math.hypot(P.vel.x,P.vel.z):0;fanT-=dt;
  if(sp>.5){const h=Math.atan2(P.vel.x,P.vel.z),d=angDiff(head,h);head=Math.abs(d)>1.9?h:head+d*(1-Math.exp(-5*dt))}
  /* who stands where: nobody crosses over when he turns round */
  if(nF&&(nF!==fanN||Math.abs(angDiff(headAt,head))>.8||fanT<=0&&moving)){fanN=nF;headAt=head;fanT=3;line.length=0;const cs=Math.cos(head),sn=Math.sin(head);for(const s of list)if(s.state==='follow'){s.lat=(s.pos.x-p.x)*cs-(s.pos.z-p.z)*sn;line.push(s)}line.sort(byLat);const m=(line.length+1)>>1;side(line,0,m,1);side(line,m,line.length,-1)}
  if(frame%7===0&&(P.grounded||P.swimming))for(let i=0;i<2;i++){let bad=0;for(let w=1.1;w<2;w+=.4){const q=i?-w:w,x=p.x+q*Math.cos(head)+Math.sin(head)*.2,z=p.z-q*Math.sin(head)+Math.cos(head)*.2,g=G.world.groundAt(x,z,p.y+.6),l=G.world.waterAt(x,z);if(Math.abs(g-p.y)>1.15||!P.swimming&&l!==null&&l-g>.45||G.world.free&&!G.world.free(x,z,.12)&&w<1.6)bad=1}nar[i]=bad}
  for(let i=0;i<2;i++)fold[i]=damp(fold[i],nar[i],nar[i]?7:3,dt)}
 /* a close picture (stroking, a first meeting, two people talking): nobody stands between the camera and who it looks at, or inside them.
    pw: the camera, the way it looks, how far, how wide. Each steps out on the side it is already on */
 const pw={on:0,n:0,x:0,z:0,ux:0,uz:0,d:0,tan:0,cap:0,end:0},at={x:0,z:0};
 function look(){const o=G.player.picture,c=G.camera;let on=0;if(o){const dx=o.look.x-o.pos.x,dz=o.look.z-o.pos.z,d=Math.hypot(dx,dz);if(d>1&&d<9.5&&Math.abs(o.look.y-o.pos.y)<4){on=1;if(!pw.on||Math.hypot(o.pos.x-pw.x,o.pos.z-pw.z)>1.5)pw.n++;pw.x=o.pos.x;pw.z=o.pos.z;pw.ux=dx/d;pw.uz=dz/d;pw.d=d;pw.tan=Math.tan((o.fov||c.fov)*Math.PI/360)*c.aspect;pw.cap=clamp(d*.36,1.3,2.6);pw.end=d+pw.cap*.65}}pw.on=on}
 const width=a=>Math.max(.3,a<pw.d*.75?pw.tan*a:Math.min(pw.tan*a,pw.cap))+.65,across=(x,z)=>(x-pw.x)*pw.uz-(z-pw.z)*pw.ux,along=(x,z)=>(x-pw.x)*pw.ux+(z-pw.z)*pw.uz;
 const inView=p=>{const a=along(p.x,p.z);return a>-.4&&a<pw.end&&Math.abs(across(p.x,p.z))<width(a)};
 function aside(s,x,z){at.x=x;at.z=z;if(s.pn!==pw.n){s.pn=pw.n;const b=across(s.pos.x,s.pos.z);s.ps=Math.abs(b)<.15?s.side||1:Math.sign(b)}const a=along(x,z);if(a<-.4||a>pw.end)return;const b=across(x,z),q=width(a)+(s.slot%3)*.3;if(b*s.ps>=q)return;const k=s.ps*q-b;at.x+=pw.uz*k;at.z-=pw.ux*k}
 function follow(s,dt){const P=G.player,p=P.pos,d=dist2(s.pos,p),far=s.state==='back';if(s.ride){const o=s.ride;s.pos.x=damp(s.pos.x,o.pos.x,14,dt);s.pos.z=damp(s.pos.z,o.pos.z,14,dt);s.yaw=o.yaw;fall(s,dt);s.vel.set(0,0,0);return}
  let x,z;if(far){x=p.x;z=p.z;if(d<(pw.on?4.5:2.4)){if(s.item)deliver(s);s.state='follow'}}else{const f=fold[s.side>0?0:1],w=moving?.08:.2,g=Math.max(0,(P.radius||.35)-.35),X=((G.camera.aspect<1?.42+s.sx*.58:s.sx)+g)*(1-f)+.26*f,Z=s.sz*(1-f)-(.85+g+s.row*.45)*f,sn=Math.sin(head),cs=Math.cos(head),q=s.side*X+Math.sin(G.time*.8+s.seed)*w,k=Z+Math.cos(G.time*.67+s.seed*2)*w;x=p.x+q*cs+k*sn;z=p.z-q*sn+k*cs}if(pw.on){aside(s,x,z);x=at.x;z=at.z}
  const e=Math.hypot(x-s.pos.x,z-s.pos.z);if(!far&&moving){/* aim a little ahead, so keeping pace does not mean falling behind */x+=P.vel.x*.222;z+=P.vel.z*.222}const base=s.type===3?10.5:8.6;
  /* stand about, look around, hop on the spot */
  if(!far&&e<.5&&!moving){s.vel.x*=.85;s.vel.z*=.85;fall(s,dt);if((s.hopT-=dt)<=0){s.hopT=1.5+R()*5;const q=R();if(q<.45&&!s.wet){s.vy=2.6;s.air=true}else if(q<.6)s.model.play('cheer');else s.yawTo=s.yaw+(R()-.5)*3}if(s.yawTo!==undefined){s.yaw+=angDiff(s.yaw,s.yawTo)*(1-Math.exp(-5*dt));if(Math.abs(angDiff(s.yaw,s.yawTo))<.05)s.yawTo=undefined}}
  else{s.yawTo=undefined;const speed=s.wet&&s.type!==2?5.4:s.item&&s.type!==1?6.6:base;step(s,x,z,far?speed:Math.min(speed,(moving?Math.hypot(P.vel.x,P.vel.z):0)+1.2+e*3.2),dt)}
  /* never underfoot */
  const dx=s.pos.x-p.x,dz=s.pos.z-p.z,q=Math.hypot(dx,dz);if(q<.72&&q>1e-3&&Math.abs(s.pos.y-p.y)<1.2){const k=(.72-q)/q*Math.min(1,dt*14);s.pos.x+=dx*k;s.pos.z+=dz*k}
  if(d>7){s.stuck+=s.far-d<dt*.8?dt:-dt*.5;if(s.stuck<0)s.stuck=0}else s.stuck=0;s.far=d;if((d>FAR+2||s.stuck>3.2&&d>9)&&!P.gliding&&(P.grounded!==false||P.swimming))sneakBack(s)}

 /* ---- every frame ---- */
 const LEAF=(()=>{const g=merge([part(new THREE.CircleGeometry(.36,9),'#58b048',{r:[-Math.PI/2,0,0],s:[1.25,1,1]}),part(new THREE.TorusGeometry(.36,.035,4,12),'#88d060',{r:[Math.PI/2,0,0],s:[1.25,1,1]})]),m=new THREE.InstancedMesh(g,MAT,40);m.count=0;m.frustumCulled=false;G.scene.add(m);return m})(),M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),ONE=new THREE.Vector3(1,1,1);
 function one(s,dt){const mode=s.state;if(mode==='lug')return;/* it has something of play/gather.js on its head, and that moves it */if(mode!=='stick'&&mode!=='fly'&&mode!=='hand')wetness(s);else if(s.ride)unride(s);
  switch(mode){case'follow':case'back':follow(s,dt);break;
   case'hand':{const P=G.player;if(!P.aim||!P.aim.ready){s.state='follow';s.air=true;s.vy=1;s.handT=0;s.model.root.rotation.x=s.model.root.rotation.z=0;s.model.play(null);break}
    /* it hops up into his real hand and cannot keep still there */
    palm(v);s.handT+=dt;const k=Math.min(1,s.handT/.11),q=G.time*9+s.seed;v.y-=.20;if(k<1)s.pos.lerp(v,Math.min(1,dt/.11/(1.0001-k+dt/.11)));else s.pos.copy(v);s.vel.set(0,0,0);s.yaw=P.yaw+Math.sin(q*.37)*.5;s.vy=0;s.model.root.rotation.z=Math.sin(q)*.16;s.model.root.rotation.x=-.12+Math.sin(q*.73)*.1;break}
   case'fly':fly(s,dt);break;
   case'stick':{const w=s.target;s.t+=dt;const held=w&&s.hug===w&&joins.has(w);if(!w||w.gone||w.state==='calm'&&!held||!held&&s.t>s.stay){const a=w?s.off.x+w.yaw:R()*6;const shaken=w&&!w.gone&&w.state==='fight'&&R()<.22;free(s);s.hug=null;s.model.setGlow(0);toss(s,3.4,Math.sin(a)*3,Math.cos(a)*3);if(shaken&&!s.glow)daze(s,3.5);break}if(s.glow)s.model.setGlow(held?1:.55+.45*Math.sin(s.t*9));const a=w.yaw+s.off.x,r=(w.radius||.5)*s.off.z;s.pos.set(w.pos.x+Math.sin(a)*r,w.pos.y+(w.height||1)*s.off.y+(s.glow?0:Math.abs(Math.sin(s.t*9))*.07),w.pos.z+Math.cos(a)*r);s.yaw=a+Math.PI;break}
   case'fall':s.t+=dt;if(s.flip)s.model.root.rotation.x-=dt*12;s.pos.x+=s.vel.x*dt;s.pos.z+=s.vel.z*dt;G.world.collide(s.pos,.17);G.world.dome.keepOut(s.pos,null,.17);if(fall(s,dt)||s.t>5){if(s.recall){s.recall=0;wake(s)}else landed(s)}break;
   case'idle':fall(s,dt);s.vel.set(0,0,0);if((s.t-=dt)<=0)wake(s);break;
   case'work':work(s,dt);break;
   case'play':games.drive(s,dt);break;
   case'dazed':fall(s,dt);s.t-=dt;s.model.root.rotation.z=1.15+Math.sin(G.time*5+s.seed)*.08;if(Math.floor(s.t*1.4)!==Math.floor((s.t+dt)*1.4)){v.copy(s.pos);v.y+=.6;fx('burst','star',v,{n:1,size:.6})}if(s.t<=0)wake(s)}
  if(s.gone)return; /* it left the squad in the middle of this */
  if(!(s.pos.y>-60&&s.pos.y<400)||s.pos.x!==s.pos.x||s.pos.z!==s.pos.z)sneakBack(s);
  const r=s.model.root;r.position.copy(s.pos);r.rotation.y=s.yaw;SW.swim=s.wet&&s.type===2;SW.air=s.air||s.state==='fly';s.model.setMove(s.state==='fly'||s.state==='stick'||s.state==='hand'?0:Math.hypot(s.vel.x,s.vel.z),SW);const z=s.state==='hand'?1.02:SIZE,q=r.scale.x;if(q!==z)r.scale.setScalar(Math.abs(q-z)<.01?z:damp(q,z,12,dt));s.model.update(dt)}
 function update(dt){if(G.mode==='title'||G.mode==='menu')return;frame++;cool-=dt;const P=G.player,p=P.pos;
  if(G.playing&&!P.bonded){if(G.input.pressed('whistle'))whistle()}if(G.playing&&G.input.pressed('type')&&(list.length||mayBerry()))cycle();if(berry&&!mayBerry())setBerry(false);
  moving=Math.hypot(P.vel?P.vel.x:0,P.vel?P.vel.z:0)>.3;look();nF=0;for(const s of list){if(s.state==='follow')s.slot=nF++;else if(pw.on&&s.state==='idle'&&s.t>.05&&inView(s.pos))s.t=.05}games.update(dt);fan(dt);
  if(P.aim&&P.aim.ready&&G.playing&&!berry&&!item){let h=null;for(const s of list)if(s.state==='hand')h=s;if(h&&h.type!==type&&pick(type)){h.state='follow';h.air=true;h.handT=0;h.model.root.rotation.x=h.model.root.rotation.z=0;h.model.play(null);h=null}if(!h&&cool<=0){const s=next();if(s){if(s.ride)unride(s);if(s.state==='play')games.drop(s);s.state='hand';s.handT=0;s.model.play('held');s.model.root.rotation.x=0}}}
  for(let i=0;i<list.length;i++){const a=list[i];if(a.state!=='follow'&&a.state!=='work'&&a.state!=='idle'||a.ride)continue;for(let j=i+1;j<list.length;j++){const b=list[j];if(b.state!=='follow'&&b.state!=='work'&&b.state!=='idle'||b.ride)continue;const X=b.pos.x-a.pos.x,Z=b.pos.z-a.pos.z,d=X*X+Z*Z;if(d<.16&&d>1e-6){const l=Math.sqrt(d),k=(.4-l)/l*Math.min(.5,dt*7);a.pos.x-=X*k;a.pos.z-=Z*k;b.pos.x+=X*k;b.pos.z+=Z*k}}}
  for(let i=0;i<list.length;i++){const s=list[i];one(s,dt);if(list[i]!==s)i--}let c=0;for(const s of list)if(s.wet&&s.type!==2&&!s.ride&&!s.air&&s.state!=='fly'&&c<40){QQ.setFromAxisAngle(UP,s.yaw);v.set(s.pos.x,s.pos.y+.015,s.pos.z);LEAF.setMatrixAt(c++,M4.compose(v,QQ,ONE))}LEAF.count=c;LEAF.visible=c>0;if(c)LEAF.instanceMatrix.needsUpdate=true;
  gear.draw(crew.heads(list),!!games.now);if(hatted&&hatDay!==G.sky.day&&G.sky.hour>=6){hatted=false;for(const s of list)s.hat=0}
  berries(dt);garden.update(dt);home.update(dt);crew.update(dt);expeditions.update(dt);shade(dt)}

 /* ---- leaving the squad, and hats ---- */
 let hatted=false,hatDay=0;const gear=createHeadgear(G),shade=createShade(G),games=createGames(G,S,{step,fall}),marks=createMarks(G,S,{startWork,helpers,toss}),expeditions=createOut(G,S,{geo}),home=createAtHome(G,S),crew=createWork(G,S,{add,wake,startWork,ready,home});S.work=crew;
 /* n of a kind out of the list, the ones nearest first and nobody who is in the air if it can be helped. The model goes along with whoever asked */
 const detach=s=>{if(s.item)deliver(s);if(s.state==='play')games.drop(s);if(s.ride)unride(s);for(const o of list)if(o.ride===s)unride(o);free(s);hold(s);s.gone=true;s.hat=0;s.model.setTuck(false);s.model.setGlow(0);s.model.play(null);s.model.root.rotation.x=s.model.root.rotation.z=0;s.model.root.scale.setScalar(SIZE);list.splice(list.indexOf(s),1)},settle=()=>{sync();if(!has[type]&&list.length)setType(list[0].type)};
 S.pull=(t,n)=>{const L=list.filter(s=>s.type===t).sort((a,b)=>(ready(b)?1:0)-(ready(a)?1:0)||dist2(a.pos,G.player.pos)-dist2(b.pos,G.player.pos)).slice(0,n);for(const s of L)detach(s);settle();return L};
 const lent=[];S.leave=(s,o)=>{if(!s||!list.includes(s))return null;detach(s);settle();if(o&&o.lend)lent.push({t:s.type,st:s.stage,m:s.model});return s.model};
 S.back=(m,pos)=>{const i=lent.findIndex(l=>l.m===m);if(i<0)return null;const l=lent.splice(i,1)[0],s=add(l.t,pos||m.root.position.clone(),l.st,m);m.play(null);wake(s);s.vy=3.4;s.air=true;return s};
 S.known=()=>garden.known.slice();S.item=setItem;S.mark=marks.mark;S.marks=marks.list;
 S.garden=garden;S.GROW=GROW;S.send=i=>expeditions.send(i);S.games=on=>{games.on=on!==false;return games.now};
 S.take=(t,n)=>{let k=0;while(k<n&&garden.soil.length<SLOTS){const s=S.pull(t,1)[0];if(!s)break;garden.plant(t,GROW[s.stage],s.pos.clone());s.model.dispose();k++}return k};
 S.hat=(s,on)=>{if(!s||!list.includes(s))return false;s.hat=on?on===true?1+((R()*8)|0):on:0;if(s.hat){hatted=true;hatDay=G.sky.day}return true};
 S._=({games,expeditions,home,marks});

 /* ---- saving ---- */
 function clear(){for(const s of list){free(s);hold(s);s.gone=true;s.model.dispose()}list.length=0;for(const l of lent)l.m.dispose();lent.length=0;item=null;G.player.aim.air=false;sync()}
 const place=()=>{const p=G.player.pos;for(const s of list){s.pos.set(p.x+(R()-.5)*3,0,p.z+1+R()*2);s.pos.y=G.world.heightAt(s.pos.x,s.pos.z)}head=G.player.yaw||0;fanN=-1};
 G.on('saving',d=>{sync();d.sproutwild=Object.assign(garden.save(),{squad:list.map(s=>s.hat?[s.type,s.stage,s.hat]:[s.type,s.stage]).concat(lent.map(l=>[l.t,l.st])),pick:type,hatDay})});
 G.on('newgame',()=>{clear();garden.clear();garden.plant(0,GROW[2]+1,null,9);garden.plant(2,GROW[2]+1,null,10);garden.plant(4,GROW[2]+1,null,11);type=0;berry=false;head=Math.PI});
 G.on('loaded',()=>{const d=G.save.d,o=d.sproutwild,old=d.sprouts.slice();clear();garden.load(o);hatted=false;if(o&&o.squad)for(const[t,st,h]of o.squad){const s=add(t,null,st);if(h){s.hat=h;hatted=true;hatDay=o.hatDay||0}}else old.forEach((n,t)=>{for(let i=0;i<n;i++)add(t)});berry=false;type=o&&o.pick||0;if(!has[type]&&list.length)type=list[0].type;place()});
 return Object.defineProperties(S,Object.getOwnPropertyDescriptors({garden,get out(){return expeditions.out},get workers(){return crew.busy()},gates:garden.patches,throwAt,whistle,daze,dazeNear,setType,setBerry,throwBerry,cycle,update,clear,get berry(){return berry},set berry(b){setBerry(b)},get cooling(){return Math.max(0,cool)},get type(){return type},set type(t){setType(t)},get soil(){return garden.soil}}))}
