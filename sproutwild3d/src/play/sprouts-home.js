/* THE ONES WHO LIVE AT SUNKEEP. Three once there is a cottage, six with a barn, less one for every sprout that really works here (sprouts-work.js). They are not yours and nobody counts them. A DEW waters the beds. Two carry crates, one
   crate between them, from Erin's stand to the Lantern. The second two carry them back. At noon and at night all of them are asleep in the hay cart; at noon only once everybody has been brought his berry.
   Seen only near home. G.sprouts.workers: where somebody is working, for whoever likes to watch and point. */
import {THREE,part,merge,box,ball,MAT,dist2} from '../core/kit.js';import {walker,go,stand,face,show,load,drop} from './sprouts-walk.js';
const STAND=[8.5,-30.9],PILE=[3.55,-44.5],WAY=[[8.5,-30.9],[6.5,-34.2],[5,-40.5],[3.55,-43.9]],CART=[-15,-16.4,1.3];
/* where a bed can be reached from, and what to look at while watering */
const BEDS=[[-8.1,-36.2,-10,-37],[-11.5,-33.1,-12.5,-36],[-18.5,-33.1,-18,-36],[-24.0,-38,-21,-38],[-16.5,-42.9,-16,-40],[-5.9,-33.4,-4.3,-33],[-6.1,-8.4,-4.3,-8],[-6.1,-5.2,-4.3,-5]];
export function createAtHome(G,S){let L=[],n=0,tick=0,near=false,crates=null,pile=1,feed=0;G.on('meal',e=>{if(!e.quiet&&e.n&&near)feed=G.time+22});const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),ONE=new THREE.Vector3(1,1,1),v=new THREE.Vector3(),busy=[];
 const has=k=>G.home&&G.home.has&&G.home.has(k),fx=(k,...a)=>G.fx[k]&&G.fx[k](...a),far=()=>{const c=G.camera.position;return Math.hypot(c.x,c.z+34)};
 const nap=()=>{const h=G.sky.hour;return h>=12.03&&h<13.4&&G.time>feed||h>=20.2||h<6};
 const Y=(x,z)=>G.world.groundAt(x,z,G.world.heightAt(x,z)+.6);
 const CR=()=>{const m=new THREE.InstancedMesh(merge([part(box(.38,.28,.64),'#c08a50',{p:[0,.14,0]}),part(box(.42,.05,.68),'#8a5a34',{p:[0,.03,0]}),part(box(.42,.05,.68),'#8a5a34',{p:[0,.26,0]}),part(ball(.11,1),'#e85a5a',{p:[.05,.32,.18]}),part(ball(.1,1),'#ff9a30',{p:[-.06,.32,-.04]}),part(ball(.11,1),'#7ac050',{p:[.04,.32,-.2]}),part(ball(.08,1),'#b060c0',{p:[-.1,.31,.12]})]),MAT,8);m.count=0;m.visible=false;m.frustumCulled=false;m.castShadow=true;m.name='sprout crates';G.scene.add(m);return m};
 let cn=0;const crate=(x,y,z,yaw,tilt=0,roll=0)=>{if(!crates)crates=CR();E.set(tilt,yaw,roll,'YXZ');Q.setFromEuler(E);crates.setMatrixAt(cn++,M.compose(P.set(x,y,z),Q,ONE))};
 function clear(){for(const w of L)drop(w);L=[];n=0;if(crates){crates.count=0;crates.visible=false}busy.length=0}
 const cart=(k,o)=>{const[a,h,b]=[[-.36,1.6,.12],[.34,1.6,.0],[.30,1.6,.42],[-.28,1.6,-.28],[.42,.82,.86],[-.36,.82,.88]][k],c=Math.cos(CART[2]),s=Math.sin(CART[2]);o.set(CART[0]+a*c+b*s,G.world.heightAt(CART[0],CART[1])+h,CART[1]-a*s+b*c);return o};
 /* roles: 0 water, 1 front of a crate, 2 back of it. pair 0 goes to the Lantern, pair 1 takes it back */
 function make(k){const type=[2,1,4,2,0,3][k],m=G.creatures.makeSprout(type);m.setStage([2,1,0,1,2,2][k]);const w=walker(m,0,0,0);w.k=k;w.pair=k<3?0:1;w.role=k%3;w.i=k*3%BEDS.length;w.t=0;w.inBed=nap();const s=w.inBed?cart(k,v):v.set(w.role?STAND[0]-.6+k*.3:BEDS[w.i][0],0,w.role?STAND[1]-k*.3:BEDS[w.i][1]);w.pos.copy(s);if(!w.inBed)w.pos.y=Y(s.x,s.z);if(w.role===0&&!w.inBed)load(w,'can');return w}
 const pairs=[0,1].map(p=>({p,leg:p?1:0,i:p?3:0,t:p*6,drop:14+p*9,down:0}));
 function water(w,dt){const b=BEDS[w.i];if(w.t>0){w.t-=dt;stand(w,dt);face(w,b[2],b[3],dt);w.tilt=0;if((w.drip=(w.drip||0)-dt)<0){w.drip=.3;v.copy(w.pos);v.x+=Math.sin(w.yaw)*.5;v.z+=Math.cos(w.yaw)*.5;v.y+=.2;fx('burst','water',v,{n:2,size:.45})}if(w.t<=0){w.i=(w.i+(w.k?3:1))%BEDS.length;w.hop=.001}}
  else if(go(G,w,b[0],b[1],2.1,dt)<.3){w.t=3.6+Math.random()*2.5;if(Math.random()<.25)w.m.play('cheer')}
  show(G,w,dt)}
 /* one crate, two sprouts, no plan. Now and then they drop it, stand there, and look at it */
 function carry(q,dt){const a=L.find(w=>w.pair===q.p&&w.role===1),b=L.find(w=>w.pair===q.p&&w.role===2);if(!a||!b)return;const full=q.p?q.leg===1&&q.got:q.leg===0;
  if(q.t>0){q.t-=dt;for(const w of[a,b]){stand(w,dt);show(G,w,dt)}if(q.t<=0){q.leg^=1;q.i=q.leg?3:0;q.got=!q.p||pile>0;if(q.p&&q.leg===1&&q.got)pile--}}
  else if(q.down>0){q.down-=dt;for(const w of[a,b]){stand(w,dt);face(w,q.x,q.z,dt);show(G,w,dt)}crate(q.x,Y(q.x,q.z)+.02,q.z,q.yaw,.0,.0);if(q.down<=0){for(const w of[a,b]){w.m.play('carry');w.hop=.001}}return}
  else{const to=q.leg?-1:1,g=WAY[q.i],d=go(G,a,g[0],g[1],full?1.25:2.4,dt,full?.7:1.1);if(d<.35){const j=q.i+to;if(j<0||j>=WAY.length){/* there */if(full){if(!q.p)pile=Math.min(3,pile+1);for(const w of[a,b]){w.m.play(null);w.m.play('cheer')}snd(a.pos)}q.t=2.2+Math.random()*2;return void[a,b].forEach(w=>show(G,w,dt))}q.i=j}
   const bx=a.pos.x-Math.sin(a.yaw)*.56,bz=a.pos.z-Math.cos(a.yaw)*.56;go(G,b,bx,bz,full?2.2:2.6,dt,full?.7:1.1);show(G,a,dt);show(G,b,dt)
   if(full&&(q.drop-=dt)<0&&dist2(a.pos,b.pos)<1){q.drop=16+Math.random()*22;q.down=2.4;q.x=(a.pos.x+b.pos.x)/2;q.z=(a.pos.z+b.pos.z)/2;q.yaw=a.yaw+.5;for(const w of[a,b]){w.m.play('hurt')}fx('burst','dust',v.set(q.x,a.pos.y+.1,q.z),{n:6,size:.6});snd(a.pos,'build')}}
  if(full&&!(q.t>0)&&!(q.down>0)){const x=(a.pos.x+b.pos.x)/2,z=(a.pos.z+b.pos.z)/2,y=(a.m.root.position.y+b.m.root.position.y)/2+.31,wob=Math.sin(G.time*7+q.p)*.06;crate(x,y,z,Math.atan2(a.pos.x-b.pos.x,a.pos.z-b.pos.z)+wob,(b.m.root.position.y-a.m.root.position.y)*.9,wob);if(a.lift!==1){a.lift=b.lift=1;a.m.play('carry');b.m.play('carry')}}else a.lift=0}
 const snd=(p,n='place')=>{if(G.audio.play)G.audio.play(n,{pos:p,vol:.3})};
 /* up into the hay, a wriggle, and out */
 function bed(w,dt){cart(w.k,v);if(w.asleep){w.v=0;w.hop=0;w.tilt=1.25*(w.k%2?1:-1);w.yaw=CART[2]+w.k*1.1;w.pos.copy(v);if(w.m.root.visible){show(G,w,dt,v.y+.05+Math.sin(G.time*1.6+w.k)*.012);if((w.z=(w.z||Math.random()*4)-dt)<0){w.z=4+Math.random()*4;P.copy(v).y+=.4;fx('burst','puff',P,{n:1,size:.35})}}return}
  if(w.up>0){w.up+=dt/.5;const k=Math.min(1,w.up);w.pos.x=w.fx+(v.x-w.fx)*k;w.pos.z=w.fz+(v.z-w.fz)*k;show(G,w,dt,w.fy+(v.y-w.fy)*k+Math.sin(k*Math.PI)*.55);if(k>=1){w.up=0;w.asleep=true;w.m.play(null);w.m.play('hug')}return}
  const a=w.k*1.05,x=CART[0]+Math.sin(a)*1.75,z=CART[1]+Math.cos(a)*1.75;if(go(G,w,x,z,2.8,dt)<.35){w.up=.001;w.fx=w.pos.x;w.fz=w.pos.z;w.fy=w.pos.y;load(w,null)}show(G,w,dt)}
 function wake(w){w.asleep=false;w.inBed=false;w.up=0;w.tilt=0;w.m.play(null);w.pos.y=Y(w.pos.x,w.pos.z);const a=w.k*1.05;w.pos.x=CART[0]+Math.sin(a)*1.75;w.pos.z=CART[1]+Math.cos(a)*1.75;w.hop=.001;w.m.play('cheer');if(w.role===0)load(w,'can')}
 function update(dt){if((tick-=dt)<=0){tick=.4;near=far()<92&&G.mode!=='title';const w=!near?0:Math.max(0,(has('cottage')?has('barn')?6:3:0)-(S.work?S.work.real():0));if(w!==n){n=w;while(L.length>w)drop(L.pop())}/* one body a tick */if(L.length<n)L.push(make(L.length))}
  if(!L.length){if(crates&&crates.visible){crates.count=0;crates.visible=false}return}
  if(G.mode==='menu')return;const z=nap();cn=0;busy.length=0;for(const w of L){if(z&&!w.inBed){w.inBed=true;w.lift=0;w.m.play(null)}else if(!z&&w.inBed)wake(w);if(w.inBed){if(w.first===undefined){w.first=1;w.asleep=true;w.m.play('hug')}bed(w,dt)}else{w.first=1;/* half a crate team waters too */const alone=w.role&&!L.some(o=>o!==w&&o.pair===w.pair&&o.role);if(alone!==!!w.alone){w.alone=alone;w.lift=0;w.t=0;w.m.play(null);load(w,alone?'can':null)}if(w.role===0||alone)water(w,dt);busy.push(w.pos)}
   /* round Will, not through him */const p=G.player.pos,dx=w.pos.x-p.x,dz=w.pos.z-p.z,q=Math.hypot(dx,dz);if(q<.6&&q>.01&&!w.inBed){w.pos.x+=dx/q*(.6-q);w.pos.z+=dz/q*(.6-q)}}
  if(!z)for(const q of pairs)carry(q,dt);else if(G.sky.hour>21)pile=0;for(let i=0;i<pile;i++)crate(PILE[0]+[0,.04,-.5][i],Y(PILE[0],PILE[1]-.55)+[0,.30,0][i],PILE[1]-.55+[0,.02,.06][i],[.1,.45,-.3][i]);
  if(crates){crates.count=cn;crates.visible=cn>0;crates.instanceMatrix.needsUpdate=true}}
 for(const e of['newgame','loaded'])G.on(e,clear);
 return{update,nap,bed,wake,workers:busy,list:()=>L,pairs,get pile(){return pile}}}
