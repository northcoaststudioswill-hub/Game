/* ONE OF THE PIES. The baker spat in one of three and forgot which. You throw them at people and watch their faces.
   What stays: the review over the door, and a queue every morning (three of them come before breakfast: DAYS is only wrapped, not changed). */
import {THREE} from '../core/kit.js';import {V,bone,dog,callDog,fetch,faceOf,closeUp,FACE} from './ask-words-stage.js';import {make} from './ask-words-props.js';import {DAYS,PLACES} from './life-days.js';
const PI=Math.PI,SQ=[-183,97],GAS=[-184.6,94.4,.36,{h:.46,chair:1}],CORNERS=[[-206,99.5],[-174,84],[-190,82],[-174,113],[-196,112]];
/* the queue, along the street from the counter */
PLACES.queue0=[-169.3,79.5,PI];PLACES.queue1=[-168.1,80.4,PI+.75];PLACES.queue2=[-166.9,81.5,PI+.75];
const done=()=>{const d=window.G&&window.G.save.d;return!!(d&&d.asks&&d.asks.done&&d.asks.done.pies)};
const queue=(id,k,h0,h1,cyc)=>{const was=DAYS[id];DAYS[id]=c=>{const B=was(c);if(!done())return B;const i=B.findIndex(b=>b[0]>h0);if(i<1||B[i-1][3]&&B[i-1][3].then&&id!=='LAMPER')return B;const next=B[i-1];const out=B.slice(0,i).filter(b=>b[0]<h0);out.push([h0,'queue'+k,'',{cyc}]);if(!B.some(b=>b[0]>=h1&&b[0]<h1+.6))out.push([h1,...next.slice(1)]);return out.concat(B.slice(i).filter(b=>b[0]>=h1))}};
queue('ELDER',0,7.1,8.9,[[0,'',6],[0,'offer',2.4],[0,'',5],[0,'laugh',2]]);queue('HATS',1,7.15,8,[[0,'',7],[0,'point',2],[0,'',6]]);queue('LAMPER',2,7.6,9.4,[[0,'doze',9],[0,'',3],[0,'wipe',1.8]]);
export default {id:'pies',who:'BAKER',name:'One of the pies',when:c=>c.q>=9&&c.h>6.4&&c.h<18.3,
 open:['I spat in one of these pies. I forgot which.','Take them round. Watch their faces.'],yes:['Give me the pies','That is disgusting'],
 todo:'Three pies for the square',
 steps:[{do:'play',at:SQ,r:14,leash:26,hour:[6.4,18.6],text:'Take the pies to the square and throw them at people',run}],
 end:[['BAKER',"Fine. I'll spit in ALL of them.",{act:'thumbdown',face:'angry'}]],
 keep(K,on){if(!on)return;const y=K.floor(-173.4,75.9);K.add(make('review'),-173.4,76.5,{yaw:0,up:2.66,s:.9})}};
async function run(K){const{G,P}=K,S=G.sprouts;let who='LOUIE',hit=null;
 /* they sit in the square. He is crying already */
 /* she has come to watch their faces */fetch(K,'BAKER',[-178.4,94.2,-1.9],{act:''},[[-174,84],[-190,82]]).catch(()=>{});const lamp=fetch(K,'LAMPER','benchB',{},CORNERS).catch(()=>{}),gas=fetch(K,'GASGUY',GAS,{act:''},CORNERS).then(()=>{G.things.chair&&G.things.chair(GAS[0],GAS[1],GAS[2])}).catch(()=>{});K.off(()=>G.things.chair&&G.things.chair(null));
 /* real ones, one after the other, down both cheeks */
 const drops=[0,1,2].map(i=>{const m=make('tear');m.visible=false;return{m,t:i*.55}});let sob=1;K.off(()=>{for(const d of drops)d.m.removeFromParent()});K.every(dt=>{const n=K.npc('LAMPER');if(!n._m||n.hidden||n.sit==null)return;const h=bone(n._m,'head');drops.forEach((d,i)=>{if(d.m.parent!==h)h.add(d.m);d.t+=dt*sob;const k=d.t/1.5%1;d.m.visible=k<.8;d.m.position.set(i%2?.062:-.062,FACE[1]+.005-.17*k*k,FACE[2]-.02-.02*k)})});
 const pie=make('pie');S.item('pie',{geo:pie.geometry});K.off(()=>S.item(null));
 const l=G.town.louie,mouth=V(),spot=id=>{if(id==='LOUIE'){if(!l.model)return null;return mouth.copy(l.pos).setY(l.pos.y+.55)}const n=K.npc(id);return n._m&&!n.hidden&&n.sit!=null?faceOf(n._m,mouth):null};
 for(const id of['LOUIE','LAMPER','GASGUY']){K.mark({pos:()=>spot(id),r:.42,pri:1,when:()=>who===id&&!hit,hit(s){if(s.item!=='pie')return'back';hit=id}})}K.point(()=>{if(hit||G.asks.scene)return null;const p=spot(who);if(p)p.up=.75;return p});
 callDog(K).catch(()=>{});(async()=>{await lamp;await K.wait(1);if(who!=='GASGUY')K.over('LAMPER','I am fine.',2.4)})().catch(()=>{});
 const splash=(m,id)=>{const f=faceOf(m);K.fx('burst','berry',f,{n:12});K.fx('burst','petal',f,{n:12,size:.6,color:'#a0286a'});K.fx('burst','dust',f,{n:8,size:.5,color:'#f0c078'});K.snd('hit_soft',f);K.snd('splash',f,{vol:.5,rate:1.5});K.shake(.15)};
 /* on the face, a moment of nothing, and then it goes south */
 const wear=async(m,hold)=>{const h=bone(m,'head'),p=make('pie'),s=make('smear');p.scale.setScalar(1.2);p.rotation.x=PI/2+.05;p.position.set(FACE[0],FACE[1],FACE[2]+.05);h.add(p);K.off(()=>{p.removeFromParent();s.removeFromParent()});splash(m);m.setExpression&&m.setExpression('out');await K.wait(hold);s.position.set(0,FACE[1]-.06,FACE[2]-.012);h.add(s);await K.during(.75,k=>{p.position.y=FACE[1]-.42*k*k;p.position.z=FACE[2]+.05+.05*k;p.rotation.x=PI/2+.05+k*k*1.1});const w=V();p.getWorldPosition(w);p.removeFromParent();K.snd('drop',w);K.fx('burst','puff',w,{n:3,size:.4});return s};
 const chew=async(m,s)=>{for(let i=0;i<s/.36;i++){m.setExpression&&m.setExpression(i%2?'neutral':'happy');if(i%2)K.snd('munch',m.root.position,{vol:.7});await K.wait(.36)}m.setExpression&&m.setExpression('neutral')};
 /* ---- Louie: the pie and the tin ---- */
 await K.until(()=>hit==='LOUIE');K.scene(true);{const d=dog(K),m=l.model,c=G.camera.position,yaw=Math.atan2(c.x-l.pos.x,c.z-l.pos.z)+.35;d.turn(yaw);const J=n=>bone(m,n),p=make('pie');J('head').add(p);K.off(()=>p.removeFromParent());p.position.set(0,.02,.24);p.rotation.x=.5;const cx=Math.sin(yaw+.4),cz=Math.cos(yaw+.4),R=K.tall?2.5:2.1;K.cam({pos:[l.pos.x+cx*R,l.pos.y+.75,l.pos.z+cz*R],look:[l.pos.x,l.pos.y+.42,l.pos.z],fov:K.tall?46:38,t:.35});
  K.fx('burst','petal',V(l.pos.x,l.pos.y+.6,l.pos.z),{n:8,size:.5,color:'#a0286a'});m.play('munch');for(let i=0;i<6;i++){K.snd('munch',l.pos);p.scale.setScalar(1-i*.07);p.position.z-=.012;await K.wait(.24)}/* and the tin */await K.wait(.35);p.material=p.material;K.snd('clang',l.pos,{vol:.5,rate:1.7});p.scale.setScalar(.4);await K.wait(.3);K.snd('clang',l.pos,{vol:.35,rate:2.2});p.removeFromParent();m.play('sit');await K.wait(.9);await K.say([['LOUIE','(ate the tin)',{wait:.3}]]);K.snd('puff',l.pos,{rate:.55});K.fx('burst','puff',V(l.pos.x+Math.sin(yaw)*.4,l.pos.y+.6,l.pos.z+Math.cos(yaw)*.4),{n:5,size:.5});await K.wait(.9);m.play('idle');d.off()}
 K.scene(false);who='LAMPER';hit=null;await K.all([lamp]);
 /* ---- the lamplighter: he was crying already ---- */
 await K.until(()=>hit==='LAMPER');K.scene(true);{const n=K.npc('LAMPER'),m=n.model;n.turn=null;closeUp(K,m,n.yaw,{d:1.75,side:.5,up:.12,t:.3,low:-.08});const s=await wear(m,.9);await K.wait(.4);await chew(m,1.5);K.mood('LAMPER','sad');await K.wait(.5);await K.say([['LAMPER',"It's lovely.",{act:'talk',face:'sad',wait:.55}],['LAMPER','No, I was crying before.',{act:'talk',face:'sad',wait:.5}]]);K.mood('LAMPER','neutral');s.removeFromParent()}
 K.scene(false);who='GASGUY';hit=null;await K.all([gas]);
 /* ---- Gas Guy ---- */
 await K.until(()=>hit==='GASGUY');K.scene(true);{const n=K.npc('GASGUY'),m=n.model;n.turn=null;K.act('GASGUY','');closeUp(K,m,n.yaw,{d:1.9,side:-.32,up:.06,t:.3,low:-.1});const s=await wear(m,1.5);await K.wait(.7);await chew(m,2.2);/* he stops */await K.wait(1.5);
  /* two fingers, like always. Then, very slowly, a third */
  let two=true,big=1.25;m.play('two');const h=bone(m,'handR'),g=new THREE.Group(),F=[-.036,.004,.044].map((x,i)=>{const f=make('finger');f.position.set(x,.1-Math.abs(i-1)*.006,0);f.rotation.z=(1-i)*.14;g.add(f);return f});g.add(make('fist'));F[2].scale.y=.01;F[2].visible=false;g.visible=false;K.add(g);const hw=V();let rt=1.3;K.off(()=>{two=false;h.scale.setScalar(1)});
  K.every(dt=>{if(!two)return;if((rt-=dt)<0){rt=.85;m.play('two',.36)}if(!g.visible)return;/* a hand anybody can count stands in for his, and turns to you */h.scale.setScalar(.01);h.updateWorldMatrix(true,false);hw.setFromMatrixPosition(h.matrixWorld);const c=G.camera.position,y=Math.atan2(c.x-hw.x,c.z-hw.z);g.position.set(hw.x+Math.sin(y)*.05,hw.y-.02,hw.z+Math.cos(y)*.05);g.rotation.set(0,y,.06);g.scale.setScalar(big)});await K.wait(.62);g.visible=true;await K.wait(1.3);
  closeUp(K,m,n.yaw,{d:1.5,side:-.12,up:.02,t:1.5,low:-.17,pan:-.15});K.during(1.4,k=>{big=1.25+.5*k*k*(3-2*k)}).catch(()=>{});await K.wait(1.6);F[2].visible=true;
  for(let i=0;i<4;i++){K.snd('tick',n.pos,{vol:.9,rate:.7+i*.12});await K.during(.34,k=>{F[2].scale.y=Math.max(.01,(i+k)/4)});await K.wait(.16)}K.fx('burst','star',faceOf(m).add(V(0,.35,0)),{n:8,size:.5,color:'#ffd94d'});K.snd('bell',n.pos);K.snd('twinkle',n.pos);await K.wait(1.1);await K.say([['GASGUY','...Moist.',{still:1,wait:1}]]);two=false;g.visible=false;h.scale.setScalar(1);K.act('GASGUY','');m.play(null);s.removeFromParent()}
 S.item(null);{const b=K.npc('BAKER');if(!b.hidden&&K.near(b.pos,14)){P.yaw=Math.atan2(b.pos.x-P.pos.x,b.pos.z-P.pos.z);P.camYaw=P.yaw+PI+.3}}K.scene(false);await K.wait(.3)}
