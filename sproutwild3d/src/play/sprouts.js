/* SPROUTS: the squad that follows you, and everything you throw them at.
   s.state: follow | hand | fly | stick | fall | idle | work | back | dazed. A sprout is never deleted: whatever happens it comes back. */
import {THREE,part,merge,ball,box,cyl,cone,damp,clamp,angDiff,dist2,MAT} from '../core/kit.js';import {TYPES} from '../core/data.js';import {createGarden,GROW} from './sprouts-garden.js';
const GA=2.399963,FAR=30,SIZE=1.3;
export function createSprouts(G){
 const R=Math.random,list=[],v=new THREE.Vector3(),u=new THREE.Vector3(),anchor=new THREE.Vector3(),SW={swim:false,air:false},has=[0,0,0,0,0,0];let type=0,uid=1,cool=0,frame=0,nF=0,moving=false;
 const fx=(n,a,b,c)=>G.fx[n]&&G.fx[n](a,b,c),snd=(n,p)=>G.audio.play&&G.audio.play(n,{pos:p});
 const cap=()=>8+4*G.save.d.builds.filter(b=>b.k==='pen').length+(G.home&&G.home.squadBonus||0);
 const counts=()=>{const c=[0,0,0,0,0,0];for(const s of list)c[s.type]++;return c};
 const count=()=>list.length,ready=s=>s.state==='follow'||s.state==='hand'||s.state==='back'&&!s.item&&dist2(s.pos,G.player.pos)<7;
 const available=()=>{const c=[0,0,0,0,0,0];for(const s of list)if(ready(s))c[s.type]++;return c};
 const sync=()=>{const c=counts();for(let i=0;i<6;i++){has[i]=c[i];G.save.d.sprouts[i]=c[i]}};
 function add(t,pos,stage=0){const p=G.player.pos,m=G.creatures.makeSprout(t);m.setStage(stage);const s={id:uid++,type:t,stage,model:m,pos:new THREE.Vector3(),vel:new THREE.Vector3(),yaw:R()*6.28,state:'follow',t:0,vy:0,air:false,wet:false,wl:null,ride:null,riders:0,slot:0,hopT:R()*2,seed:R()*100,from:new THREE.Vector3(),to:new THREE.Vector3(),T:1,arc:1,target:null,tr:null,off:new THREE.Vector3(),item:null,itemN:0,stuck:0,far:9,spin:0,leaf:null,wall:0};
  s.pos.copy(pos||p);if(!pos){s.pos.x+=(R()-.5)*3;s.pos.z+=(R()-.5)*3;s.pos.y=G.world.heightAt(s.pos.x,s.pos.z)}m.root.position.copy(s.pos);m.root.scale.setScalar(SIZE);list.push(s);garden.learn(t);if(!has[type])type=t;sync();return s}
 const S={list,has,cap,counts,count,available,add,join(t,stage,pos){const s=add(t,pos,stage);toss(s,3.2,(R()-.5)*2.4,(R()-.5)*2.4);s.model.play('pluck');return s}};
 const garden=createGarden(G,S);S.gateNear=garden.gateNear;S.bush=garden.bush;S.hitGate=garden.hitGate;
 const setType=t=>{if(t===type||!(t>=0&&t<6))return;type=t;for(const s of list)if(s.state==='hand')s.state='back';snd('tick');G.emit('sproutType',{type})};
 function cycle(){for(let i=1;i<=6;i++){const t=(type+i)%6;if(has[t]){setType(t);return t}}return type}

 /* ---- throwing ---- */
 function toss(s,vy,vx,vz){s.state='fall';s.air=true;s.vy=vy;s.vel.set(vx,0,vz);s.t=0}
 const free=s=>{if(s.tr){s.tr.stop&&s.tr.stop();s.tr=null}s.target=null};
 function pick(t){let b=null,bd=1e9;for(const s of list){if(s.type!==t||!ready(s))continue;const d=(s.state==='hand'?-9:0)+dist2(s.pos,G.player.pos)-s.stage*.4;if(d<bd){bd=d;b=s}}return b}
 function next(){let s=pick(type);if(!s)for(let i=1;i<6&&!s;i++)s=pick((type+i)%6);return s}
 const centre=(o,out)=>out.set(o.pos.x,o.pos.y+Math.min((o.height||(o.model&&o.model.height)||(o.gate?1.6:o.kind==='tree'?3.2:1.2))*.55,2.2),o.pos.z);
 const wildish=o=>!!(o&&o.pos&&(o.sp||o.guardian));
 function throwAt(o){if(!o||cool>0)return null;const s=next();if(!s){snd('no');if(!list.length)G.ui.toast('No sprouts yet. Pluck some from the soil.');return null}const P=G.player;if(s.type!==type&&!pick(type))setType(s.type);
  s.state='fly';s.item=null;hold(s);s.ride=null;if(P.aim&&P.aim.origin&&P.aim.origin.lengthSq()>0&&P.aim.origin.distanceTo(P.pos)<3)s.from.copy(P.aim.origin);else s.from.set(P.pos.x+Math.sin(P.yaw)*.3,P.pos.y+1.35,P.pos.z+Math.cos(P.yaw)*.3);
  if(o.pos){s.target=o;centre(o,s.to)}else{s.target=null;s.to.copy(o)}let d=Math.hypot(s.to.x-s.from.x,s.to.z-s.from.z);if(d>FAR+4){const k=(FAR+4)/d;s.to.lerpVectors(s.from,s.to,k);d=FAR+4}
  s.T=clamp(d/(s.type===3?27:19),.22,1.7);s.arc=.5+d*.13;s.t=0;s.pos.copy(s.from);s.model.play('throw');s.tr=G.fx.trail?G.fx.trail(s.model.root,{color:TYPES[s.type].l}):null;s.yaw=Math.atan2(s.to.x-s.from.x,s.to.z-s.from.z);cool=has[3]&&s.type===3?.12:.2;snd('sprout_throw',s.pos);G.emit('throw',{type:s.type,sprout:s});return s}
 function whistle(){const p=G.player.pos;fx('ring',p,{color:'#fff6b0',r:9,t:.6});snd('whistle',p);for(const s of list){if(s.state==='follow'||s.state==='hand'||s.state==='fly'||s.state==='back')continue;if(s.state==='stick'||s.state==='fall'){s.recall=1;if(s.state==='stick'){free(s);toss(s,3,0,0)}continue}wake(s)}G.emit('whistle')}
 const wake=s=>{free(s);s.model.root.rotation.x=s.model.root.rotation.z=0;s.state='back';s.t=0};
 /* knocked silly for a while. The battle side calls these */
 function daze(s,t=5){if(s.state==='dazed'||s.state==='hand')return;free(s);s.state='dazed';s.t=t;s.vel.set(0,0,0);s.air=true;s.vy=Math.max(s.vy,2.5);fx('burst','star',s.pos,{n:5});snd('daze',s.pos)}
 function dazeNear(pos,r,t){let n=0;for(const s of list)if(s.state!=='fly'&&s.state!=='hand'&&dist2(s.pos,pos)<r&&Math.abs(s.pos.y-pos.y)<2.5){daze(s,t);n++}return n}

 /* ---- landing ---- */
 function stick(s,w){const un=G.wild.unseen?G.wild.unseen(w):false,own=w.types?w.types.includes(s.type):false;s.state='stick';s.t=0;s.target=w;const a=Math.atan2(s.from.x-w.pos.x,s.from.z-w.pos.z)+(R()-.5)*1.5;s.off.set(a-w.yaw,.4+R()*.45,.78);s.model.play('cheer');
  G.wild.shine(w,(own?2:1)*(s.stage===2?1.5:1),{unseen:un,type:s.type,sprout:s});if(s.stage===2)fx('burst','petal',s.pos,{n:8,color:TYPES[s.type].l})}
 const DMG={0:{tree:2,bush:1,reed:1},1:{rock:3,ore:3},2:{bush:1.5,reed:1.5},3:{},4:{bush:3,reed:3,tree:1.6},5:{}};
 function startWork(s,n){s.state='work';s.target=n;s.t=.15;s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;s.swing=0;s.waste=0;s.wa=Math.atan2(s.pos.x-n.pos.x,s.pos.z-n.pos.z)+(R()-.5)*.4}
 function helpers(n,kind){const want=n.gate?3:2;let c=0;for(const s of list)if(s.state==='work'&&s.target===n)c++;for(const s of list){if(c>want)break;if(s.state!=='follow'||dist2(s.pos,n.pos)>16||n.gate&&s.type!==kind)continue;startWork(s,n);s.wa+=GA*c;c++}}
 function landed(s){s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;s.model.root.rotation.x=0;const g=garden.gateNear(s.pos,.7);if(g){land2(s,g);return}
  let n=s.target&&s.target.kind&&s.target.alive!==false?s.target:null;if(!n&&G.flora.nearestNode)n=G.flora.nearestNode(s.pos,null,1.6);if(n&&n.alive!==false&&n.pos&&dist2(n.pos,s.pos)<3.5){startWork(s,n);helpers(n);return}
  if(dist2(s.pos,garden.bush.pos)<1.7&&garden.pickBush()){s.state='idle';s.t=.8;return}
  if(Math.abs(s.pos.x-garden.bed.x)<7.4&&Math.abs(s.pos.z-garden.bed.z)<4.4&&(s.type===2||s.type===4)&&!(s.soilT>G.time)){s.soilT=G.time+40;garden.water(s.type===2?45:25,s.pos)}
  s.target=null;s.state='idle';s.t=1.1+R()*.9;const l=G.world.waterAt(s.pos.x,s.pos.z);if(l!==null&&l>s.pos.y-.3){fx('burst','water',s.pos,{n:10});snd('splash',s.pos)}else fx('burst','dust',s.pos,{n:5})}
 function land2(s,g){s.pos.y=Math.max(s.pos.y,g.pos.y);startWork(s,g);helpers(g,s.type)}
 function fly(s,dt){s.t+=dt;const k=Math.min(1,s.t/s.T),w=s.target;if(w&&w.pos&&wildish(w)&&!w.gone){centre(w,u);const d=u.distanceTo(s.to),m=10*dt;s.to.lerp(u,d>m?m/d:1)}
  s.pos.lerpVectors(s.from,s.to,k);s.pos.y+=4*s.arc*k*(1-k);s.model.root.rotation.x+=dt*13;
  if(k>.12)for(const o of G.wild.list){if(o.gone||o.state==='calm')continue;const r=(o.radius||.5)+.32,dx=o.pos.x-s.pos.x,dz=o.pos.z-s.pos.z,dy=s.pos.y-o.pos.y;if(dx*dx+dz*dz<r*r&&dy>-.4&&dy<(o.height||1)+.35)return hitWild(s,o)}
  const gd=G.battle.guardian;if(gd&&gd.pos&&k>.12&&!G.wild.list.includes(gd)){const r=(gd.radius||1.4)+.4;if(dist2(gd.pos,s.pos)<r&&s.pos.y<gd.pos.y+(gd.height||2.5)+.4)return hitWild(s,gd)}
  if(k>=1&&w&&wildish(w)&&!w.gone&&w.state!=='calm'&&dist2(w.pos,s.pos)<(w.radius||.5)+.9)return hitWild(s,w);
  if(k>.25){const g=G.world.groundAt(s.pos.x,s.pos.z,s.pos.y+.5);if(s.pos.y<g+.05){s.pos.y=g;return landed(s)}const q=garden.gateNear(s.pos,-.5);if(q&&s.pos.y<q.pos.y+2){s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;s.model.root.rotation.x=0;return land2(s,q)}}
  if(k>=1){const n=w&&w.kind&&w.alive!==false;if(n)return landed(s);const X=(s.to.x-s.from.x)/s.T*.35,Z=(s.to.z-s.from.z)/s.T*.35;s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;toss(s,-2,X,Z)}}
 const hitWild=(s,w)=>{s.tr&&s.tr.stop&&s.tr.stop();s.tr=null;s.model.root.rotation.x=0;stick(s,w)};

 /* ---- things they carry ---- */
 const itemGeo={};
 function geo(k){if(itemGeo[k])return itemGeo[k];const P={wood:()=>[part(cyl(.085,.085,.46,8),'#8a5a34',{r:[0,0,Math.PI/2]}),part(cyl(.07,.07,.475,8),'#ecd09c',{r:[0,0,Math.PI/2]})],stone:()=>[part(ball(.2,1),'#a4acba',{s:[1.1,.85,1]})],ore:()=>[part(ball(.19,1),'#70788c'),part(ball(.08,0),'#ffb040',{p:[.1,.1,.08]}),part(ball(.07,0),'#ffd060',{p:[-.1,.08,.1]})],berry:()=>[part(ball(.12,1),'#e0406a',{p:[.09,0,0]}),part(ball(.12,1),'#f05a80',{p:[-.09,.02,.03]}),part(cone(.05,.12,5),'#58c048',{p:[0,.13,0]})],fiber:()=>[part(cyl(.09,.12,.5,7),'#c8d070',{r:[0,0,1.4]}),part(cyl(.13,.13,.07,7),'#8a6a30',{r:[0,0,1.4]})],petal:()=>[part(ball(.13,1),'#ff9ed0',{s:[1.2,.4,1]})]};return itemGeo[k]=merge((P[k]||P.petal)())}
 function hold(s,k){if(s.held){s.model.root.remove(s.held);s.held=null}if(k){s.held=new THREE.Mesh(geo(k),MAT);s.held.castShadow=true;s.held.position.y=(s.model.height||.55)+.12;s.model.root.add(s.held)}}
 function carry(s,k,n){s.item=k;s.itemN=n;hold(s,k);s.model.play('carry');s.state='back';s.t=0;s.target=null}
 function deliver(s){const k=s.item,n=s.itemN;s.item=null;hold(s);if(n>0){G.save.give(k,n);v.copy(G.player.pos);v.y+=1.8;fx('number',v,'+'+n+' '+k,TYPES[s.type].l);snd('pick',s.pos)}s.model.play('cheer')}
 /* flora has already paid us. What walks home on a sprout's head is the show, plus the extra a PEB or a LUCKY brings */
 function take(s,got){const k=got.k;if(!k)return wake(s);let n=0;if(s.type===1)n=got.n||1;if(s.type===5){n=1;if(R()<.35)G.save.give('petal',2)}carry(s,k,n);for(const o of list)if(o!==s&&o.state==='work'&&o.target===s.was){if(o.type===1||o.type===5)carry(o,k,1);else if(R()<.6)carry(o,k,0);else wake(o)}}
 function work(s,dt){const n=s.target;if(!n||n.alive===false||s.waste>3)return wake(s);const r=n.gate?1.9:n.kind==='tree'?.95:n.kind==='rock'||n.kind==='ore'?1.15:.8,x=n.pos.x+Math.sin(s.wa)*r,z=n.pos.z+Math.cos(s.wa)*r,d=Math.hypot(x-s.pos.x,z-s.pos.z);
  s.waste=(s.waste||0)+(d>.5?dt*.6:0);if(d>.35){step(s,x,z,d>3?7:4,dt,true);if(d>1.2)return}else{s.vel.x*=.8;s.vel.z*=.8;fall(s,dt)}s.yaw+=angDiff(s.yaw,s.wa+Math.PI)*Math.min(1,dt*10);if((s.t-=dt)>0)return;s.t=s.type===3?.42:.62;s.vy=2.6;s.air=true;s.model.play('attack');
  if(n.gate){if(!garden.hitGate(n,s)){if(++s.swing>1){toss(s,3.5,Math.sin(s.wa)*3,Math.cos(s.wa)*3);s.target=null}}else if(!n.alive)for(const o of list)if(o.state==='work'&&o.target===n){wake(o);o.model.play('cheer')}return}
  const got=G.flora.hitNode(n,((DMG[s.type]||{})[n.kind]||1)*(s.stage===2?1.3:1),s);if(got&&typeof got==='object'){s.was=n;return take(s,got)}if(++s.swing>11)wake(s)}

 /* ---- getting about ---- */
 function fall(s,dt){const g=G.world.groundAt(s.pos.x,s.pos.z,s.pos.y+.7);let y=g;if(s.wet&&s.wl!==null)y=Math.max(y,s.wl-(s.type===2?.16:.02));if(s.ride)y=s.ride.pos.y+.42;
  if(s.air||s.pos.y>y+.12){s.vy-=17*dt;s.pos.y+=s.vy*dt;s.air=true;if(s.pos.y<=y){s.pos.y=y;s.vy=0;s.air=false}}else{s.pos.y=damp(s.pos.y,y,18,dt);if(s.pos.y<y-.9)s.pos.y=y}return !s.air}
 function step(s,x,z,speed,dt,noHop){const dx=x-s.pos.x,dz=z-s.pos.z,d=Math.hypot(dx,dz)||1e-4,sp=Math.min(speed,d*4.5),k=1-Math.exp(-(s.wet?4:9)*dt);s.vel.x+=(dx/d*sp-s.vel.x)*k;s.vel.z+=(dz/d*sp-s.vel.z)*k;s.pos.x+=s.vel.x*dt;s.pos.z+=s.vel.z*dt;const V=Math.hypot(s.vel.x,s.vel.z);
  if(V>.4)s.yaw+=angDiff(s.yaw,Math.atan2(s.vel.x,s.vel.z))*(1-Math.exp(-11*dt));if((frame+s.id)%2===0&&V>.3&&!s.ride)G.world.collide(s.pos,.17);
  if(!noHop&&!s.air&&!s.wet&&V>1.2&&(s.hopT-=dt*V*.32)<=0){s.hopT=.5+R()*1.6;s.vy=2.3+R()*1.1;s.air=true}fall(s,dt);return d}
 /* water: Dews swim. The rest ride on a Dew (two each) or paddle a leaf */
 function wetness(s){if((frame+s.id)%5)return;const p=s.pos,l=G.world.waterAt(p.x,p.z),was=s.wet;s.wl=l;s.wet=l!==null&&l-G.world.groundAt(p.x,p.z,p.y+.7)>.3;if(s.wet&&!was){fx('burst','water',p,{n:5})}
  if(s.type===2||s.state!=='follow'&&s.state!=='back'){s.ride=null;return}if(s.ride&&(!s.wet&&!s.ride.wet||!s.ride.wet||s.ride.state!=='follow'))unride(s);
  if(s.wet&&!s.ride)for(const o of list)if(o.type===2&&o.wet&&o.riders<2&&o.state==='follow'&&dist2(o.pos,p)<5){s.ride=o;o.riders++;s.vy=3;s.air=true;break}}
 const unride=s=>{if(s.ride)s.ride.riders=Math.max(0,s.ride.riders-1);s.ride=null;s.vy=2.6;s.air=true};
 /* behind the camera, where you cannot see it happen */
 function sneakBack(s){const p=G.player.pos,c=G.camera.position;let x=c.x-p.x,z=c.z-p.z;const l=Math.hypot(x,z);if(l<.5){x=-Math.sin(G.player.yaw);z=-Math.cos(G.player.yaw)}else{x/=l;z/=l}const d=Math.min(l,12)+1.6+R()*2.5,a=(R()-.5)*2.5;s.pos.set(p.x+x*d-z*a,0,p.z+z*d+x*a);s.pos.y=G.world.groundAt(s.pos.x,s.pos.z,p.y+3);const w=G.world.waterAt(s.pos.x,s.pos.z);if(w!==null)s.pos.y=Math.max(s.pos.y,w);s.vel.set(0,0,0);s.stuck=0;s.vy=0;s.air=false;if(s.ride)unride(s);s.state=s.item?'back':'follow'}
 function follow(s,dt){const P=G.player,p=P.pos,d=dist2(s.pos,p),far=s.state==='back';if(s.ride){const o=s.ride;s.pos.x=damp(s.pos.x,o.pos.x,14,dt);s.pos.z=damp(s.pos.z,o.pos.z,14,dt);s.yaw=o.yaw;fall(s,dt);s.vel.set(0,0,0);return}
  let x,z;if(far){x=p.x;z=p.z;if(d<2.4){if(s.item)deliver(s);s.state='follow'}}else{const i=s.slot,r=.36+.47*Math.sqrt(i+.4),a=i*GA+Math.sin(G.time*.23+s.seed)*.35,wob=.16;x=anchor.x+Math.sin(a)*r+Math.sin(G.time*.8+s.seed)*wob;z=anchor.z+Math.cos(a)*r+Math.cos(G.time*.67+s.seed*2)*wob}
  const e=Math.hypot(x-s.pos.x,z-s.pos.z),base=s.type===3?10.5:8.6;
  /* stand about, look around, hop on the spot */
  if(!far&&e<.5&&!moving){s.vel.x*=.85;s.vel.z*=.85;fall(s,dt);if((s.hopT-=dt)<=0){s.hopT=1.5+R()*5;const q=R();if(q<.45&&!s.wet){s.vy=2.6;s.air=true}else if(q<.6)s.model.play('cheer');else s.yawTo=s.yaw+(R()-.5)*3}if(s.yawTo!==undefined){s.yaw+=angDiff(s.yaw,s.yawTo)*(1-Math.exp(-5*dt));if(Math.abs(angDiff(s.yaw,s.yawTo))<.05)s.yawTo=undefined}}
  else{s.yawTo=undefined;const speed=s.wet&&s.type!==2?5.4:s.item&&s.type!==1?6.6:base;step(s,x,z,far?speed:Math.min(speed,1.2+e*3.2),dt)}
  /* never underfoot */
  const dx=s.pos.x-p.x,dz=s.pos.z-p.z,q=Math.hypot(dx,dz);if(q<.72&&q>1e-3&&Math.abs(s.pos.y-p.y)<1.2){const k=(.72-q)/q*Math.min(1,dt*14);s.pos.x+=dx*k;s.pos.z+=dz*k}
  if(d>7){s.stuck+=s.far-d<dt*.8?dt:-dt*.5;if(s.stuck<0)s.stuck=0}else s.stuck=0;s.far=d;if((d>FAR+2||s.stuck>3.2&&d>9)&&!P.gliding&&(P.grounded!==false||P.swimming))sneakBack(s)}

 /* ---- every frame ---- */
 const LEAF=(()=>{const g=merge([part(new THREE.CircleGeometry(.36,9),'#58b048',{r:[-Math.PI/2,0,0],s:[1.25,1,1]}),part(new THREE.TorusGeometry(.36,.035,4,12),'#88d060',{r:[Math.PI/2,0,0],s:[1.25,1,1]})]),m=new THREE.InstancedMesh(g,MAT,40);m.count=0;m.frustumCulled=false;G.scene.add(m);return m})(),M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),ONE=new THREE.Vector3(1,1,1);
 function one(s,dt){const mode=s.state;if(mode!=='stick'&&mode!=='fly'&&mode!=='hand')wetness(s);else if(s.ride)unride(s);
  switch(mode){case'follow':case'back':follow(s,dt);break;
   case'hand':{const P=G.player,o=P.aim&&P.aim.origin;if(!P.aim||!P.aim.active){s.state='follow';s.air=true;s.vy=1;break}if(o&&o.lengthSq()>0&&o.distanceTo(P.pos)<3)v.copy(o);else v.set(P.pos.x,P.pos.y+1.35,P.pos.z);v.y+=.02;const k=1-Math.exp(-22*dt);s.pos.lerp(v,k);s.vel.set(0,0,0);s.yaw=P.camYaw+Math.PI;s.vy=0;break}
   case'fly':fly(s,dt);break;
   case'stick':{const w=s.target;s.t+=dt;if(!w||w.gone||w.state==='calm'||s.t>1.05){const a=w?s.off.x+w.yaw:R()*6;const shaken=w&&!w.gone&&w.state==='fight'&&R()<.22;free(s);toss(s,3.4,Math.sin(a)*3,Math.cos(a)*3);if(shaken)daze(s,3.5);break}const a=w.yaw+s.off.x,r=(w.radius||.5)*s.off.z;s.pos.set(w.pos.x+Math.sin(a)*r,w.pos.y+(w.height||1)*s.off.y+Math.abs(Math.sin(s.t*9))*.07,w.pos.z+Math.cos(a)*r);s.yaw=a+Math.PI;break}
   case'fall':s.t+=dt;s.pos.x+=s.vel.x*dt;s.pos.z+=s.vel.z*dt;G.world.collide(s.pos,.17);if(fall(s,dt)||s.t>5){if(s.recall){s.recall=0;wake(s)}else landed(s)}break;
   case'idle':fall(s,dt);s.vel.set(0,0,0);if((s.t-=dt)<=0)wake(s);break;
   case'work':work(s,dt);break;
   case'dazed':fall(s,dt);s.t-=dt;s.model.root.rotation.z=1.15+Math.sin(G.time*5+s.seed)*.08;if(Math.floor(s.t*1.4)!==Math.floor((s.t+dt)*1.4)){v.copy(s.pos);v.y+=.6;fx('burst','star',v,{n:1,size:.6})}if(s.t<=0)wake(s)}
  if(!(s.pos.y>-60&&s.pos.y<400)||s.pos.x!==s.pos.x||s.pos.z!==s.pos.z)sneakBack(s);
  const r=s.model.root;r.position.copy(s.pos);r.rotation.y=s.yaw;SW.swim=s.wet&&s.type===2;SW.air=s.air||s.state==='fly';s.model.setMove(s.state==='fly'||s.state==='stick'||s.state==='hand'?0:Math.hypot(s.vel.x,s.vel.z),SW);s.model.update(dt)}
 function update(dt){if(G.mode==='title'||G.mode==='menu')return;frame++;cool-=dt;const P=G.player,p=P.pos;
  if(G.playing&&!P.bonded){if(G.input.pressed('whistle'))whistle()}if(G.playing&&G.input.pressed('type')&&list.length)cycle();
  /* the bunch hangs off a point that drags along behind you */
  const dx=anchor.x-p.x,dz=anchor.z-p.z,q=Math.hypot(dx,dz),n=1.35+.3*Math.sqrt(nF);if(q>40||q<1e-3){anchor.set(p.x-Math.sin(P.yaw)*n,0,p.z-Math.cos(P.yaw)*n)}else if(Math.abs(q-n)>.02){const k=(q>n?1-Math.exp(-14*dt):1-Math.exp(-3*dt))*(n-q)/q;anchor.x+=dx*k;anchor.z+=dz*k}
  moving=Math.hypot(P.vel?P.vel.x:0,P.vel?P.vel.z:0)>.3;if(P.aim&&P.aim.active&&G.playing){let h=null;for(const s of list)if(s.state==='hand')h=s;if(h&&h.type!==type&&pick(type)){h.state='follow';h.air=true;h=null}if(!h&&cool<=0){const s=next();if(s){if(s.ride)unride(s);s.state='hand';s.model.root.rotation.x=0}}}
  nF=0;for(const s of list)if(s.state==='follow')s.slot=nF++;
  for(let i=0;i<list.length;i++){const a=list[i];if(a.state!=='follow'&&a.state!=='work'&&a.state!=='idle'||a.ride)continue;for(let j=i+1;j<list.length;j++){const b=list[j];if(b.state!=='follow'&&b.state!=='work'&&b.state!=='idle'||b.ride)continue;const X=b.pos.x-a.pos.x,Z=b.pos.z-a.pos.z,d=X*X+Z*Z;if(d<.16&&d>1e-6){const l=Math.sqrt(d),k=(.4-l)/l*Math.min(.5,dt*7);a.pos.x-=X*k;a.pos.z-=Z*k;b.pos.x+=X*k;b.pos.z+=Z*k}}}
  for(const s of list)one(s,dt);let c=0;for(const s of list)if(s.wet&&s.type!==2&&!s.ride&&!s.air&&s.state!=='fly'&&c<40){QQ.setFromAxisAngle(UP,s.yaw);v.set(s.pos.x,s.pos.y+.015,s.pos.z);LEAF.setMatrixAt(c++,M4.compose(v,QQ,ONE))}LEAF.count=c;LEAF.visible=c>0;if(c)LEAF.instanceMatrix.needsUpdate=true;
  garden.update(dt)}

 /* ---- saving ---- */
 function clear(){for(const s of list){free(s);hold(s);s.model.dispose()}list.length=0;sync()}
 const place=()=>{const p=G.player.pos;for(const s of list){s.pos.set(p.x+(R()-.5)*3,0,p.z+1+R()*2);s.pos.y=G.world.heightAt(s.pos.x,s.pos.z)}anchor.set(1e5,0,1e5)};
 G.on('saving',d=>{sync();d.sproutwild=Object.assign(garden.save(),{squad:list.map(s=>[s.type,s.stage]),pick:type})});
 G.on('newgame',()=>{clear();garden.clear();garden.plant(0,GROW[2]+1,null,9);garden.plant(2,GROW[2]+1,null,10);garden.plant(4,GROW[2]+1,null,11);type=0;anchor.set(1e5,0,1e5)});
 G.on('loaded',()=>{const d=G.save.d,o=d.sproutwild,old=d.sprouts.slice();clear();garden.load(o);if(o&&o.squad)for(const[t,st]of o.squad)add(t,null,st);else old.forEach((n,t)=>{for(let i=0;i<n;i++)add(t)});type=o&&o.pick||0;if(!has[type]&&list.length)type=list[0].type;place()});
 return Object.defineProperties(S,Object.getOwnPropertyDescriptors({garden,gates:garden.patches,throwAt,whistle,daze,dazeNear,setType,cycle,update,clear,get type(){return type},set type(t){setType(t)},get soil(){return garden.soil}}))}
