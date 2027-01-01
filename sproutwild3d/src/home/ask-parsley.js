/* THE MIDDLE OF THE PARSLEY. Erin wants to know who does the middle. You find out from underneath, through the leaves.
   The bed stands there from the moment she asks. Afterwards it has three signs, and everybody keeps to his own patch. */
import {mesh} from '../core/kit.js';import {sp} from '../core/data.js';import {V,bone,dog,callDog,keeper} from './ask-words-stage.js';import {make} from './ask-words-props.js';import {PLACES} from './life-days.js';
/* Marcus already stands at PLACES.parsley every morning at nine: that is his patch, the left one as you stand before the bed */
const[MX,MZ,YAW]=PLACES.parsley,fx=Math.sin(YAW),fz=Math.cos(YAW),LX=Math.cos(YAW),LZ=-Math.sin(YAW),GAP=1.05,BED=[MX-LX*GAP+fx,MZ-LZ*GAP+fz],BACK=YAW+Math.PI;
/* a place by the bed: a to the left of whoever stands before it, b metres towards him */
const at=(a,b)=>[BED[0]+LX*a-fx*b,BED[1]+LZ*a-fz*b];
const SIGNS=[['MARCUS',GAP,.13,.13],['RANGER',0,0,0],['LOUIE',-GAP,-.17,-.21]];
const plain=keeper('parsley',G=>{const m=make('parsley');m.position.set(BED[0],G.world.heightAt(...BED)+.02,BED[1]);m.rotation.y=BACK;G.flora.clearArea&&G.flora.clearArea(BED[0],BED[1],2.1);return{root:m}});
const digger=G=>{const d=G.save.d,ok=b=>b&&b.hp>0&&(sp(b.sp)||{}).bond==='DIG';return ok(G.party.lead)?G.party.lead:d.party.find(ok)||d.box.find(ok)||null};
export default {id:'parsley',who:'ERIN',name:'The middle of the parsley',when:c=>c.bond&&c.q>=7,
 open:['Somebody pisses on the parsley. Marcus does the left. Louie does the right.','WHO IS DOING THE MIDDLE?'],yes:['I will watch','God, no'],
 todo:'The parsley, before nine in the morning',
 steps:[{do:'play',at:K=>{plain(true);return BED},r:7,hour:[5.2,9.3],text:K=>digger(K.G)?'Get under the parsley, before nine in the morning':'Find a buddy that can DIG. A PEBBLIT will do',run}],
 end:[['ERIN','Good. I was worried it was a stranger.',{act:'offer',face:'happy'}]],
 keep(K,on){if(!on)return;plain(false);K.G.flora.clearArea&&K.G.flora.clearArea(BED[0],BED[1],2.1);/* bed and signs in one draw */const L=[make('parsley')];L[0].position.y=.02;for(const[n,a,r,t]of SIGNS){const m=make('sign',n);m.rotation.set(0,r,t,'YXZ');/* seen from the bed, -x is to their left */m.position.set(-a,-.03,-.6);L.push(m)}const one=mesh(L.map(m=>{m.updateMatrix();return m.geometry.clone().applyMatrix4(m.matrix)}));K.add(one,BED[0],BED[1],{yaw:BACK})}};
async function run(K){const{G,P,W}=K;
 /* under it: by the button there, or by your own DIG */
 let go=0;K.light();K.use({pos:V(BED[0],W.heightAt(...BED),BED[1]),r:3.6,pri:3,label:'Get under it',when:()=>!P.bonded&&!!digger(G),fn:()=>{if(K.bond(digger(G)))go=G.time+.75}});
 await K.until(()=>P.bonded&&P.bondKind==='DIG'&&K.near(BED,4)&&(P.hidden||go&&G.time>go));K.scene(true);let under=true;K.every(()=>{if(under&&P.bondModel)P.bondModel.root.visible=false});K.fx('burst','dust',P.pos,{n:20,size:.9,color:'#a0764a'});K.snd('dig',P.pos);await K.wait(.5);
 await K.claim('MARCUS','RANGER','ERIN');P.teleport(BED[0],BED[1],BACK);
 const gy=W.heightAt(...BED),tall=K.tall,leaves=[];for(const[a,b,s]of[[-.3,-.24,1],[.33,-.26,1.1],[.02,-.02,.85],[.7,-.05,1],[-.68,-.08,1.05]]){const[x,z]=at(a,b),m=K.add(make('parsleybit'),x,z,{yaw:a*7,up:.05,s:s*1.25});leaves.push({m,a,k:0,v:0,s:s*1.25,z:s*1.25})}
 let wet=null,ht=0;const pee=(a,on)=>{wet=on?a:null;ht=0};
 /* and nobody of ours stands before the lens */K.every(()=>{for(const s of G.sprouts.list){const x=s.pos.x-BED[0],z=s.pos.z-BED[1],q=Math.hypot(x,z)||1;if(q<3){s.pos.x=BED[0]+x/q*3;s.pos.z=BED[1]+z/q*3}}});
 K.every(dt=>{for(const l of leaves){l.s+=(l.z-l.s)*Math.min(1,dt*6);l.m.scale.setScalar(l.s);l.v+=(-l.k*90-l.v*7)*dt;l.k+=l.v*dt;l.m.rotation.z=l.k+Math.sin(G.time*1.3+l.a*4)*.045;l.m.rotation.x=l.k*.6}
  if(wet===null)return;if((ht-=dt)<0){ht=.85;K.snd('pour',V(BED[0],gy,BED[1]),{vol:.6,rate:1.15})}for(const l of leaves)if(Math.abs(l.a*2-wet)<1.3&&Math.random()<dt*12)l.v+=(Math.random()-.5)*4.5;if(Math.random()<dt*13){const[x,z]=at(wet+(Math.random()-.5)*.3,.15);K.fx('burst','water',V(x,gy+.24,z),{n:2,size:.35,color:'#ffe37a'})}});
 const from=(a,h,b=1,t=.7,e=.3)=>{const[x,z]=at(a*.4,-.7),[u,w]=at(a,b);K.cam({pos:[x,gy+e,z],look:[u,gy+h,w],fov:tall?86:64,t})},out=(id,a,b,v=1.7)=>K.send(id,at(a,b),{speed:v}).catch(()=>{});
 from(GAP,1.0,1,0);await K.wait(.8);
 /* the left */
 K.put('MARCUS',at(GAP+3,4.6),{});await K.send('MARCUS',at(GAP,1),{speed:1.8,face:YAW});await K.wait(.3);K.act('MARCUS','pee');await K.wait(.45);pee(GAP,1);await K.say([['MARCUS','Morning, ladies.',{act:'pee',wait:1.7}]],{bonded:1});pee(0,0);await K.wait(.7);K.act('MARCUS','');out('MARCUS',GAP+4,6);await K.wait(1.1);
 /* the right */
 from(-GAP,.46,.9,.8,.44);for(const l of leaves)if(l.a<.4)l.z*=.12;await callDog(K);const d=dog(K);if(d){const[x,z]=at(-GAP-2.6,3.4);d.set(x,z,YAW);d.to(...at(-GAP,.95),2.5);await d.arrive();d.turn(YAW-1.35);await K.wait(.75);d.lift=1;await K.wait(.4);pee(-GAP,1);await K.wait(1.7);pee(0,0);await K.wait(.25);d.lift=0;await K.wait(.4);
  /* and he kicks earth over it, most of it into the lens */d.turn(BACK);await K.wait(.4);for(let i=0;i<4;i++){const[a,b]=at(-GAP*.9,.45);K.fx('burst','dust',V(a,gy+.25,b),{n:6,size:.6,color:'#8a6238'});K.snd('dig',d.pos,{vol:.35,rate:1.4});for(const q of leaves)if(q.a<.1)q.v+=2.4;await K.wait(.17)}d.to(...at(-GAP-5,5.5),3.4);await K.wait(1.2)}
 /* the middle. Nothing. For quite a long time */
 from(0,1.12,1,.9);for(const l of leaves)if(l.a<.4)l.z/=.12;leaves[2].z=.55;await K.wait(2.4);
 K.put('RANGER',at(.2,7),{});const n=K.npc('RANGER');let s=.2,side=0;K.every(dt=>{if(n.go&&n.go.v>.3&&(s-=dt)<0){s=.6;K.snd('step',n.pos,{vol:1});for(const l of leaves)l.v+=.35}if(side)n.model.lookAt(V(at(side*4,1)[0],gy+1.5,at(side*4,1)[1]))});
 await K.send('RANGER',at(0,1),{speed:1.25,face:YAW});await K.wait(.45);/* he looks both ways */side=1;await K.wait(.8);side=-1;await K.wait(.8);side=0;n.model.lookAt(null);await K.wait(.3);
 K.act('RANGER','pee');await K.wait(.5);pee(0,1);await K.wait(3.2);pee(0,0);K.act('RANGER','');await K.wait(1.1);/* no, there is more */K.act('RANGER','pee');await K.wait(.3);pee(0,1);await K.wait(.9);pee(0,0);await K.wait(.45);pee(0,1);await K.wait(.22);pee(0,0);await K.wait(.9);K.act('RANGER','');
 /* one step back, to see what he has made */
 await K.send('RANGER',at(0,1.8),{speed:.9,face:YAW});await K.wait(.4);K.act('RANGER','');K.once('RANGER','straighten');await K.wait(1.7);await K.say([['RANGER','Straight.',{act:'talk',wait:.5}]],{bonded:1});
 /* up you come */
 for(const l of leaves)l.m.visible=false;{const[x,z]=at(tall?-6.6:-3.3,tall?1:1.9),[u,w]=at(0,tall?.5:.8);K.cam({pos:[x,gy+(tall?1.7:1.4),z],look:[u,gy+(tall?1.15:.85),w],fov:tall?58:42,t:.3})}await K.wait(.5);
 K.snd('dig',P.pos);K.snd('jump',P.pos);K.fx('burst','dust',V(BED[0],gy+.3,BED[1]),{n:26,size:1.1,color:'#8a6238'});K.fx('burst','leaf',V(BED[0],gy+.5,BED[1]),{n:16});K.shake(.2);P.teleport(BED[0],BED[1],BACK);under=false;P.unbond();P.vel.y=6;P.grounded=false;
 /* he keeps a bit of it on his head till she has seen it */
 const hat=make('parsleybit');hat.scale.setScalar(.95);hat.position.set(.03,.36,0);hat.rotation.z=.25;bone(P.model,'head').add(hat);const lose=()=>hat.removeFromParent();G.on('ask',o=>{if(o.id==='parsley'&&o.done)setTimeout(lose,2500)});for(const e of['loaded','newgame','slept'])G.on(e,lose);K.off(()=>{if(!done)lose()});let done=false;
 K.mood('WILL','surprised');K.every(()=>{if(done)return;n.model.lookAt(V(P.pos.x,P.pos.y+1.5,P.pos.z));P.model.lookAt(V(n.pos.x,n.pos.y+1.6,n.pos.z))});
 /* nobody says anything */
 await K.wait(2.6);K.once('RANGER','salute');await K.wait(1.7);out('RANGER',-1,8,1.4);await K.wait(1.5);K.mood('WILL','neutral');done=true;P.model.lookAt(null);n.model.lookAt(null);K.scene(false)}
