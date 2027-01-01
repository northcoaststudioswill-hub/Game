/* 11. A FULL HOUSE. Every night King Bibi gives a speech to three empty chairs. Tonight there is a sprout on each. ZIP cannot sit, PEB falls asleep (it looks like respect), somebody claps, and he starts again from the top.
   He says nothing at all: arms, chart, marker. The sun comes up. From the next night on there are thirty chairs, all empty; the three at the front have cushions. */
import {THREE,MAT,angDiff} from '../core/kit.js';
const C=[177.2,-262.4,1.2],sin=Math.sin,cos=Math.cos,at=(x,z)=>[C[0]+x*cos(C[2])+z*sin(C[2]),C[1]-x*sin(C[2])+z*cos(C[2])],P0=at(0,4.5);
/* the three old ones, as they stand in his court (town-models.js) */
const FRONT=[0,1,2].map(i=>({p:at(-.45+(i-1)*1.05,4.5+(i===1?.25:0)),yaw:C[2]+Math.PI+(i-1)*.16})),SEAT=.44;
/* how each kind behaves at a speech */
const sits=(K,h,i,room)=>{const c=FRONT[i],y=K.floor(c.p[0],c.p[1])+SEAT;let t=Math.random(),n=0;h.pos.set(c.p[0]+sin(c.yaw)*.02,y,c.p[1]+cos(c.yaw)*.02);h.yaw=c.yaw;const T=h.type;if(T===1)h.model.play(null);
 h.after=(dt,r)=>{t+=dt;let up=0,rx=0,rz=0;
  if(T===3){up=Math.abs(sin(t*9))*.22;h.yaw=c.yaw+sin(t*3.1)*1.5;rz=sin(t*21)*.12;if((n-=dt)<0){n=.5+Math.random();K.fx('burst','spark',h.pos.clone().setY(y+.3),{n:2,size:.4,color:'#fff27a'})}}
  else if(T===1){up=.07;rx=.16;rz=.42+sin(t*1.1)*.05;if((n-=dt)<0){n=1.9;K.fx('number',h.pos.clone().setY(y+.75),'z','#cfe0ff',.7)}}
  else if(T===2){rz=sin(t*.9)*.06;if((n-=dt)<0){n=2.4;K.fx('burst','water',h.pos.clone().setY(y),{n:3,size:.4})}}
  else if(T===4){rz=sin(t*.8)*.09;if((n-=dt)<0){n=3.5+Math.random()*3;up=.1;K.fx('burst','leaf',h.pos.clone().setY(y+.45),{n:6,size:.6});K.snd('cough',h.pos,{vol:.35,rate:2})}}
  else if(T===5){if((n-=dt)<0){n=2.6+Math.random()*2.5;room.clap(h)}}else{rz=sin(t*1.3+i)*.05;if((n-=dt)<0){n=2+Math.random()*2;h.model.play('cheer')}}
  r.position.y+=up;r.rotation.x=rx;r.rotation.z=rz}};
export default {id:'crowd',who:'GUARD',name:'A full house',when:c=>(c.n>=3||c.ended)&&c.quest!=='king'&&c.quest!=='bottie',
 open:['Every night he gives a speech to three empty chairs.',"Get him a crowd. I can't clap any more."],yes:['I know three','Not now'],todo:'Fill three chairs for the King',
 steps:[{do:'hour',hour:[20.6,4],at:P0,r:42,text:"Be at the King's court at night"},
 {do:'play',hour:[20.6,4.2],at:P0,r:42,leash:70,text:'Throw a sprout onto each of his three chairs',run:async K=>{const on=[null,null,null],room={clap(h){h.model.play('cheer');for(let i=0;i<5;i++)setTimeout(()=>!K.dead&&K.snd('clap',h.pos,{vol:.7,rate:1+Math.random()*.3}),i*130);room.n=(room.n||0)+1}};let full=false;
  FRONT.forEach((c,i)=>{const p=new THREE.Vector3(c.p[0],K.floor(c.p[0],c.p[1]),c.p[1]);K.mark({pos:p,r:.55,h:1,pri:4,when:()=>!on[i],hit(s){on[i]=K.keep(s);sits(K,on[i],i,room);K.snd('sprout_happy',p);K.fx('burst','puff',p.clone().setY(p.y+.5),{n:6,size:.6});return'stay'}});K.point(()=>on[i]?null:Object.assign(p.clone().setY(p.y+.75),{up:.45}))});
  await K.until(()=>on.every(Boolean));await K.claim('BIBI','GUARD');K.scene(1);{const g=at(-.4,3.4);K.glow(new THREE.Vector3(g[0],K.floor(...P0)+2.3,g[1]),{color:'#ffdca8',r:5.5,k:.75})}const n=K.npc('BIBI'),S=at(.35,1.75),y=K.floor(...P0),yw=C[2]+.05;
  if(n.L.key!=='speech')K.put('BIBI',[S[0],S[1],yw],{face:yw});n.face=yw;const G0=at(3.9,3.1),gy=C[2]+Math.PI*.78;K.put('GUARD',[G0[0],G0[1],gy],{act:'doze',face:gy});
  /* over their heads, at him */const a=K.tall?at(-.95,8.4):at(-1.7,8),look=at(.1,2.4);K.cam({pos:[a[0],y+1.75,a[1]],look:[look[0],y+1.15,look[1]],fov:K.tall?50:42,t:0});const wl=at(-4.3,4.4);K.stand(wl[0],wl[1],Math.atan2(S[0]-wl[0],S[1]-wl[1]));K.act('BIBI','talk');await K.wait(2.6);
  /* the clap. He stops. He looks. He starts again from the top */const h=on.find(h=>h.type===5)||on.find(h=>h.type!==1)||on[0];room.clap(h);await K.wait(.35);K.act('BIBI','');K.mood('BIBI','surprised');K.fx('number',n.pos.clone().setY(n.pos.y+2.5),'!','#ffe27a',1.3);await K.wait(1.3);K.mood('BIBI','joy');K.act('BIBI','cheer');await K.wait(1.1);
  /* along the front row, face by face */const near=(x,t)=>{const f=at(x+.1,K.tall?2.75:2.95),q=at(x,4.6);K.cam({pos:[f[0],y+.95,f[1]],look:[q[0],y+.68,q[1]],fov:K.tall?50:40,t})};K.act('BIBI','talk');near(-1.6,0);await K.wait(1.1);near(.68,3.4);await K.wait(4.2);
  const w=at(-4.6,8.6),l3=at(.3,2.6);K.cam({pos:[w[0],y+(K.tall?3.4:2.7),w[1]],look:[l3[0],y+1.5,l3[1]],fov:K.tall?56:46,t:0});const acts=['talk','point','chart','cheer','talk','chart','point','talk'];let i=0,t=0;K.every(dt=>{if(room.over)return;if((t-=dt)<0){t=1.15;K.act('BIBI',acts[i++%acts.length]);if(i%3===0)K.once('GUARD','stretch')}});
  await K.time(5.42,9);room.over=1;K.act('BIBI','talk');await K.wait(1.2);K.act('BIBI','salute');room.clap(h);await K.wait(1.3);
  for(const h of on){h.after=null;K.back(h)}K.act('GUARD','');/* the guard, with the sun coming up behind him */const gn=K.npc('GUARD'),z=gy+.35,gc=K.tall?2.7:2.3;K.cam({pos:[G0[0]+sin(z)*gc,gn.pos.y+1.5,G0[1]+cos(z)*gc],look:[G0[0],gn.pos.y+1.35,G0[1]],fov:K.tall?46:38,t:0});K.face('GUARD',{x:G0[0]+sin(z)*gc,z:G0[1]+cos(z)*gc});await K.wait(.9);
  await K.say([['GUARD','He took questions.',{wait:.3}],['GUARD','Nobody asked any.',{wait:.8}],['GUARD','He took eleven.',{face:'pain',wait:.8}]]);K.scene(0)}}],
 end:null,
 keep(K){const D=K.G.save.d.asks.done;let m=null,cu=[];K.every(()=>{if(m||!(K.day>(D.crowd||0)))return;const src=K.make('chair'),L=[];for(let r=0;r<3;r++)for(let i=0;i<9;i++)L.push([(i-4)*.98-.45+(r%2?.4:0),5.95+r*1.12]);m=new THREE.InstancedMesh(src.geometry,src.material||MAT,L.length);const M=new THREE.Matrix4(),q=new THREE.Quaternion(),U=new THREE.Vector3(0,1,0),o=new THREE.Vector3(...[P0[0],0,P0[1]]);
   L.forEach(([x,z],i)=>{const p=at(x,z),yaw=Math.atan2(at(.35,1.75)[0]-p[0],at(.35,1.75)[1]-p[1])+sin(i*7.3)*.09;q.setFromAxisAngle(U,yaw);M.compose(new THREE.Vector3(p[0]-o.x,K.floor(p[0],p[1])-.02,p[1]-o.z),q,new THREE.Vector3(1,1,1));m.setMatrixAt(i,M);});K.clear(...at(-.3,7),4.2);m.computeBoundingSphere();m.castShadow=!K.G.phone;m.receiveShadow=true;K.add(m);m.position.copy(o);
   for(let r=0;r<3;r++){const a=at(-4.4+(r%2?.4:0),5.95+r*1.12),b=at(3.5+(r%2?.4:0),5.95+r*1.12);K.solid({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,w:8.4,d:.5,yaw:C[2],y0:K.floor(...a)-2,y1:K.floor(...a)+.9})}
   FRONT.forEach(c=>{const u=K.prop('cushion',c.p[0],c.p[1],{up:SEAT,yaw:c.yaw});cu.push(u)})})}};
