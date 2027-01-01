/* Where sprouts come from: the soil bed at Sunkeep, the Great Lantern's offering, wild patches out in the regions, and the things that
   grow, burn or lie over some of those patches (each opened by one kind of sprout). */
import {THREE,part,mesh,merge,ball,box,cyl,cone,tor,GLOWMAT,rng,dist2} from '../core/kit.js';import {TYPES,SPOTS} from '../core/data.js';import {regionById} from '../core/height.js';import {badSpot} from './wild-sense.js';
const COLS=7,ROWS=4,SX=SPOTS.soil[0],SZ=SPOTS.soil[1];export const SLOTS=COLS*ROWS;
export const GROW=[16,110,280]; /* seconds in the soil to leaf, bud, flower */
export const stageOf=g=>g<GROW[0]?-1:g<GROW[1]?0:g<GROW[2]?1:2;
export const GATES={thorn:{type:4,hp:6,n:'THORNS',say:'Thorns. A LEAF sprout or buddy could clear these.'},bramble:{type:0,hp:6,n:'BRAMBLES',say:'Old dry brambles. An EMBER sprout or buddy could burn these.'},boulder:{type:1,hp:8,n:'CRACKED ROCK',say:'A cracked rock. A PEB sprout or buddy could break this.'},fire:{type:2,hp:6,n:'WILD FIRE',say:'A fire that will not go out. A DEW sprout or buddy could douse it.'}};
/* region: [kind of sprout, how many, what lies over it] */
const PATCH={MEADOW:[[1,2,null],[3,1,null],[0,2,'thorn'],[4,2,'bramble'],[5,1,'boulder']],SQUIRE:[[4,2,null],[1,2,'thorn'],[5,2,'bramble']],HOLLOW:[[4,2,null],[2,2,'bramble'],[5,2,'thorn']],WASTES:[[0,2,null],[1,3,'fire'],[3,2,'boulder']],SHORE:[[2,3,null],[3,2,'thorn'],[5,2,'boulder']],GLOOM:[[5,1,null],[2,2,'bramble'],[3,2,'fire']],PEAK:[[3,2,null],[1,2,'boulder'],[5,2,'fire']]};
export function createGarden(G,S){
 const soil=[],patches=[],up=new THREE.Vector3(),v=new THREE.Vector3(),H=(x,z)=>G.world.heightAt(x,z);let known=[1,0,1,0,1,0],grown=0,bushDay=0,sunDay=0;
 const slotPos=(i,o)=>{const x=SX+(i%COLS-(COLS-1)/2)*1.9,z=SZ+(Math.floor(i/COLS)-(ROWS-1)/2)*1.85;return o.set(x,H(x,z)+.13,z)};
 const fx=(n,a,b,c)=>G.fx[n]&&G.fx[n](a,b,c),snd=(n,p)=>G.audio.play&&G.audio.play(n,{pos:p});

 /* the bed and the bush are drawn from rounder stones close by and plainer ones from 24 m on: the same places, the same colours */
 const two=[],lod=(m,plain)=>{two.push([m,m.geometry,plain,m.getWorldPosition(new THREE.Vector3())])},rounds=()=>{const c=G.camera.position;for(const q of two){const d=c.distanceTo(q[3]),g=d>(q[0].geometry===q[2]?22:24)?q[2]:q[1];if(q[0].geometry!==g)q[0].geometry=g}};
 /* ---- the bed ---- */
 const bedParts=D=>{const R=rng(7),P=[],soilC=(x,y)=>y>.15?'#8a5a38':'#6b4229';P.push(part(box(14,.3,8),'#5e3a24',{p:[0,-.02,0]}));for(let r=0;r<ROWS;r++){const g=new THREE.CylinderGeometry(.62,.72,13.6,9,14,false,0,Math.PI);g.rotateZ(Math.PI/2);g.rotateX(-Math.PI/2);P.push(part(g,(x,y,z)=>soilC(x,y),{p:[0,.02,(r-1.5)*1.85],s:[1,.36,1]}))}
  for(let i=0;i<46;i++){const t=i/46*44;let x,z;if(t<14){x=t-7;z=-4}else if(t<22){x=7;z=t-18}else if(t<36){x=29-t;z=4}else{x=-7;z=40-t}const s=.3+R()*.2;P.push(part(ball(s,D),['#b8b0a0','#a39a8c','#cbc3b0','#9aa08e'][i%4],{p:[x+R()*.16-.08,.1+R()*.05,z+R()*.16-.08],r:[R()*3,R()*3,0],s:[1.15,.75,1]}))}
  for(const[x,z]of[[-7,-4],[7,-4],[-7,4],[7,4]]){P.push(part(cyl(.13,.17,1.15,7),'#7a5030',{p:[x,.55,z]}),part(cone(.24,.26,7),'#e8c060',{p:[x,1.22,z]}))}
  for(let i=0;i<9;i++)P.push(part(cone(.07,.3,5),i%2?'#6fc048':'#8fd45e',{p:[(R()-.5)*13,.22,(Math.floor(R()*3)-1)*1.85+(R()-.5)*.1],r:[R()*.4,0,R()*.5]}));return P};
 {const m=mesh(bedParts(1));m.position.set(SX,H(SX,SZ),SZ);G.scene.add(m);lod(m,merge(bedParts(0)));G.flora.clearArea&&G.flora.clearArea(SX,SZ,9)}
 /* a warm glow in the earth round every sprout that is ready */
 const HALO=(()=>{const g=new THREE.CircleGeometry(.78,20);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=i?0:1;c[i*3]=k;c[i*3+1]=k;c[i*3+2]=k}g.setAttribute('color',new THREE.BufferAttribute(c,3));const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),44);m.count=0;m.frustumCulled=false;m.renderOrder=2;m.setColorAt(0,new THREE.Color());G.scene.add(m);return m})(),HM=new THREE.Matrix4(),HC=TYPES.map(t=>new THREE.Color(t.l)),hc=new THREE.Color();
 const halo=(n,pos,type,y)=>{const k=1+Math.sin(G.time*2.4+pos.x*3)*.12;HM.makeScale(k,1,k);HM.setPosition(pos.x,y,pos.z);HALO.setMatrixAt(n,HM);HALO.setColorAt(n,hc.copy(HC[type]).multiplyScalar(.75+Math.sin(G.time*2.4+pos.x*3)*.2));return n+1};
 /* one berry bush always stands by the bed, so there is a first offering */
 const bush={pos:new THREE.Vector3(-26,H(-26,-43),-43),get alive(){return!bushDay}};let berries;
 {const R=rng(3),leaves=D=>[[0,.7,0,.75],[.6,.5,.25,.52],[-.58,.5,.1,.55],[.08,.5,-.52,.5],[-.1,.45,.55,.48]].map(([x,y,z,r])=>part(ball(r,D),(a,b)=>b>r*.35?'#8fd45e':b>-r*.2?'#5cb044':'#35803a',{p:[x,y,z],s:[1,.88,1]}));const b=mesh(leaves(2));b.position.copy(bush.pos);G.scene.add(b);lod(b,merge(leaves(1)));const Q=[],Q0=[];for(let i=0;i<16;i++){const a=i*2.4,y=.4+R()*.8,r=.95-(y-.4)*.45;for(const[L,D]of[[Q,1],[Q0,0]])L.push(part(ball(.1,D),i%3?'#e0406a':'#f878a0',{p:[Math.cos(a)*r,y,Math.sin(a)*r]}))}berries=mesh(Q);b.add(berries);lod(berries,merge(Q0));G.world.addCollider({x:bush.pos.x,z:bush.pos.z,r:.75,top:bush.pos.y+1.2});G.flora.clearArea&&G.flora.clearArea(-26,-43,2.5)}
 function pickBush(){if(bushDay)return false;bushDay=G.sky.day||G.save.d.day||1;berries.visible=false;G.save.give('berry',3);fx('burst','leaf',bush.pos,{n:12});snd('pick',bush.pos);G.emit('harvest',{k:'berry',n:3});return true}

 /* ---- seeds and growing ---- */
 const freeSlot=()=>{const used=new Set(soil.map(s=>s.slot));const f=[];for(let i=0;i<SLOTS;i++)if(!used.has(i))f.push(i);return f.length?f[Math.floor(Math.random()*f.length)]:-1};
 const sit=e=>{const st=stageOf(e.g);e.stage=st;const r=e.model.root;slotPos(e.slot,r.position);e.model.setStage(Math.max(0,st));r.position.y-=st<0?.02:.13;e.y=r.position.y;r.scale.setScalar(st<0?.6:1.6)};
 function plant(type,g=0,from=null,slot=freeSlot()){if(slot<0)return null;const e={slot,type,g,stage:-1,model:G.creatures.makeSprout(type),fly:null,y:0,yaw:Math.random()*6.28,pos:null};slotPos(slot,e.pos=new THREE.Vector3());sit(e);e.model.root.rotation.y=e.yaw;if(from)e.fly={t:0,T:1.1+Math.random()*.5,from:from.clone(),tr:G.fx.trail&&G.fx.trail(e.model.root,{color:TYPES[type].l})};soil.push(e);return e}
 const total=()=>soil.length+S.list.length;
 function newType(){const c=S.counts();for(const e of soil)c[e.type]++;let sum=0;const w=c.map((n,i)=>{const k=known[i]?(i===5?.45:1)/(1+n):0;sum+=k;return k});let r=Math.random()*sum;for(let i=0;i<6;i++)if((r-=w[i])<=0&&known[i])return i;return 0}
 function offer(){const d=G.save.d;if(!G.save.can({berry:3})){G.ui.toast('The Lantern takes 3 berries. You have '+d.res.berry+'.',{icon:'berry'});snd('no');return 0}if(total()>=S.cap()){G.ui.toast('The Lantern is content. Your squad and soil are full.');snd('no');return 0}
  G.save.pay({berry:3});const n=Math.min(2,S.cap()-total()),L=SPOTS.lantern;v.set(L[0],H(L[0],L[1])+5,L[1]+1);fx('burst','light',v,{n:30,color:'#ffe070'});fx('ring',up.set(L[0],H(L[0],L[1])+.2,L[1]),{color:'#ffe9a0',r:6,t:.8});snd('lantern',v);for(let i=0;i<n;i++)plant(newType(),0,v);
  if(!d.flags.lit)d.flags.lit=true;G.emit('offered',{n:3,seeds:n});return n}

 /* ---- wild patches ---- */
 const FLAME=[];
 function gateMesh(k,R){const P=[];if(k==='boulder'){const saw=q=>Math.abs((q%1+1)%1-.5)*2;P.push(part(ball(1.5,13),(x,y,z)=>{const a=Math.atan2(x,z),t=y*1.7;for(const[a0,w,lo]of[[.25,.075,-.9],[1.9,.06,-.5],[-1.5,.07,-1.2],[3,.06,-.7]])if(y>lo&&Math.abs(a-a0-(saw(t+a0)-.5)*.42)*Math.sqrt(x*x+z*z)/1.5<w*(1.25-Math.abs(y)*.45))return'#39414f';if(y>.1&&y<.9&&Math.abs(y-.45-(saw(a*2.2)-.5)*.3)<.055&&a>.2&&a<1.5)return'#39414f';return y>.7?'#cdd4de':y>-.2?'#98a2b2':'#6c7688'},{p:[0,.75,0],s:[1.1,.9,1]}),part(ball(.7,1),'#7c8698',{p:[1.25,.3,.7]}),part(ball(.5,1),'#98a2b2',{p:[-1.2,.25,.9]}),part(ball(.3,1),'#b4bcc8',{p:[.5,.18,1.6]}));return mesh(P)}
  if(k==='fire'){for(let i=0;i<9;i++){const a=i/9*6.28;P.push(part(cyl(.11,.13,1.5,6),i%2?'#4a3024':'#5e3c2a',{p:[Math.cos(a)*.75,.18,Math.sin(a)*.75],r:[1.35*Math.sin(a),a,1.35*Math.cos(a)]}))}const m=mesh(P),F=[];for(let i=0;i<8;i++){const a=i*2.4,r=i?.65:.05,h=i?.9+R()*.8:2.3;F.push(part(cone(.42,h,7),(x,y)=>y>h*.2?'#ff7a20':y>-h*.2?'#ffb030':'#fff0a0',{p:[Math.cos(a)*r,h*.5,Math.sin(a)*r]}))}const f=new THREE.Mesh(merge(F),GLOWMAT);m.add(f);m.userData.flame=f;return m}
  const thorn=k==='thorn';for(let i=0;i<15;i++){const a=R()*6.28,y=.15+R()*.5,t=.9+R()*.6;const g=new THREE.TorusGeometry(t,thorn?.09:.075,5,11,Math.PI);P.push(part(g,thorn?(i%2?'#4e8a48':'#2f6a3c'):(i%2?'#8a6040':'#6a4430'),{p:[(R()-.5)*.8,y*.3,(R()-.5)*.8],r:[(R()-.5)*.6,a,0]}));for(let j=0;j<5;j++){const q=.4+j*.58,X=Math.cos(q)*t,Y=Math.sin(q)*t;v.set(X*1.09,Y*1.09+y*.3,0).applyAxisAngle(up.set(0,1,0),a);P.push(part(cone(.055,.24,4),thorn?'#e8d8a0':'#c8a070',{p:[v.x,v.y,v.z],r:[0,a,q-Math.PI/2]}))}}
  if(thorn)for(let i=0;i<6;i++){const a=i*1.05;P.push(part(ball(.16,1),'#d060b8',{p:[Math.cos(a)*.75,.95+R()*.35,Math.sin(a)*.75]}))}return mesh(P)}
 let markGeo;const mark=()=>{if(!markGeo){const R=rng(11),P=[part(cyl(1.25,1.4,.16,14),(x,y)=>y>0?'#7a4e32':'#5e3a24',{p:[0,.02,0]})];for(let i=0;i<11;i++){const a=i/11*6.28;P.push(part(ball(.17+R()*.09,1),i%2?'#f2ead2':'#d8ceb4',{p:[Math.cos(a)*1.4,.08,Math.sin(a)*1.4],s:[1,.8,1]}))}markGeo=merge(P)}return mesh(markGeo)};
 {const R=rng(4242);let id=0;for(const reg in PATCH){const r=regionById(reg);for(const[type,n,gate]of PATCH[reg]){let x=0,z=0,ok=false;for(let t=0;t<160&&!ok;t++){const a=R()*6.28,d=(.12+R()*.72)*r.r;x=r.x+Math.sin(a)*d;z=r.z+Math.cos(a)*d;ok=!badSpot(G,x,z,'')&&G.world.regionAt(x,z).id===reg&&slope(x,z)<.42&&patches.every(p=>Math.hypot(p.pos.x-x,p.pos.z-z)>30)}
   if(!ok){id++;continue}const p={id:id++,type,n,region:reg,pos:new THREE.Vector3(x,H(x,z),z),day:0,taken:0,shown:null,kids:[],gate:null};if(gate){const k=GATES[gate];p.gate={gate:true,kind:gate,want:k.type,patch:p,pos:p.pos,hp:k.hp,max:k.hp,alive:true,r:1.75,mesh:null,off:null,shake:0,told:-99}}patches.push(p);G.flora.clearArea&&G.flora.clearArea(x,z,3.4)}}}
 function slope(x,z){return Math.hypot(H(x+1.5,z)-H(x-1.5,z),H(x,z+1.5)-H(x,z-1.5))/3}
 const gateOn=(p,on)=>{const g=p.gate;if(!g)return;if(on&&g.alive&&!g.off)g.off=G.world.addCollider({x:p.pos.x,z:p.pos.z,r:1.55,top:p.pos.y+2.2});if((!on||!g.alive)&&g.off){g.off();g.off=null}};
 function show(p){const o=p.shown=new THREE.Group();o.position.copy(p.pos);const m=mark(),e=1.2;m.rotation.set(Math.atan2(H(p.pos.x,p.pos.z+e)-H(p.pos.x,p.pos.z-e),2*e)*-1,0,Math.atan2(H(p.pos.x+e,p.pos.z)-H(p.pos.x-e,p.pos.z),2*e));o.add(m);
  if(p.gate&&p.gate.alive){p.gate.mesh=gateMesh(p.gate.kind,rng(p.id+5));o.add(p.gate.mesh)}G.scene.add(o);refill(p)}
 function refill(p){for(const k of p.kids)k.model.dispose();p.kids.length=0;if(!p.shown)return;for(let i=p.taken;i<p.n;i++){const a=i/p.n*6.28+p.id,r=p.n>1?.55:0,x=p.pos.x+Math.cos(a)*r,z=p.pos.z+Math.sin(a)*r,m=G.creatures.makeSprout(p.type),st=p.id%3===0?2:p.id%3===1?1:0;m.setStage(st);m.root.position.set(x,H(x,z)-.05,z);m.root.scale.setScalar(1.6);m.root.rotation.y=a;p.kids.push({model:m,stage:st,type:p.type,patch:p,pos:m.root.position.clone(),y:m.root.position.y})}}
 function hide(p){for(const k of p.kids)k.model.dispose();p.kids.length=0;p.shown.traverse(o=>{if(o.geometry&&o.geometry!==markGeo)o.geometry.dispose()});G.scene.remove(p.shown);p.shown=null;if(p.gate)p.gate.mesh=null}
 /* a sprout, or a buddy's move, works on a gate; true when it did any good. s: {type, stage, power: how many sprout blows it is worth} */
 function hitGate(g,s){if(!g.alive)return false;const k=GATES[g.kind],right=s.type===k.type;v.copy(g.pos);v.y+=1;if(!right){fx('burst','dust',v,{n:4});if(G.time-g.told>9){g.told=G.time;G.ui.toast(k.say)}return false}
  g.hp-=s.power||(s.stage===2?1.5:1);g.shake=.35;fx('burst',{thorn:'leaf',bramble:'fire',boulder:'rock',fire:'water'}[g.kind],v,{n:9});snd({thorn:'cut',bramble:'burn',boulder:'crack',fire:'douse'}[g.kind],g.pos);if(g.hp<=0)openGate(g);return true}
 function openGate(g,quiet){g.alive=false;gateOn(g.patch,false);if(g.mesh){g.patch.shown.remove(g.mesh);g.mesh.geometry.dispose();g.mesh=null}if(quiet)return;v.copy(g.pos);v.y+=.8;fx('burst',{thorn:'leaf',bramble:'fire',boulder:'rock',fire:'puff'}[g.kind],v,{n:30});fx('burst','light',v,{n:16});snd('open',g.pos);G.save.give('petal',5);G.emit('gate',{kind:g.kind,region:g.patch.region})}
 /* yaw, if given: only what lies in front of someone who faces that way */
 const gateNear=(pos,r,yaw)=>{for(const p of patches)if(p.gate&&p.gate.alive&&dist2(p.pos,pos)<p.gate.r+r&&Math.abs(p.pos.y-pos.y)<3.2&&(yaw===undefined||(p.pos.x-pos.x)*Math.sin(yaw)+(p.pos.z-pos.z)*Math.cos(yaw)>.35*dist2(p.pos,pos)))return p.gate;return null};

 /* ---- plucking ---- */
 let near=null;
 function findNear(){near=null;let b=1.9;const p=G.player.pos;if(dist2(p,bed)<10)for(const e of soil){if(e.stage<0||e.fly)continue;const d=dist2(e.pos,p);if(d<b){b=d;near=e}}for(const q of patches){if(!q.shown||q.gate&&q.gate.alive)continue;for(const k of q.kids){const d=dist2(k.pos,p);if(d<b){b=d;near=k}}}return near}
 const bed=new THREE.Vector3(SX,H(SX,SZ),SZ);
 function pluck(e=findNear()){if(!e)return null;const full=S.list.length>=S.cap(),q=e.patch;if(full&&(!q||soil.length>=SLOTS)){G.ui.toast('Your squad is full. Throw a few, or build a SPROUT PEN.');snd('no');return null}
  if(q){q.kids.splice(q.kids.indexOf(e),1);q.taken++;q.day=G.sky.day||G.save.d.day;if(!known[e.type]){known[e.type]=1;G.ui.toast('A new kind: '+TYPES[e.type].n+'! '+TYPES[e.type].tip,{icon:'sprout'})}}else soil.splice(soil.indexOf(e),1);e.model.dispose();
  v.copy(e.pos);v.y+=.2;fx('burst','dust',v,{n:8});fx('burst','leaf',v,{n:5});snd('pluck',e.pos);G.player.model.play&&G.player.model.play('pluck');let s=null;if(full){plant(e.type,GROW[Math.max(0,e.stage)]);G.ui.toast('Your squad is full, so it ran home to the soil.')}else s=S.join(e.type,e.stage,e.pos);G.emit('pluck',{type:e.type,wild:!!q});return s}
 let chain=0;
 G.interact.add({pos:()=>{const e=near;return e?e.pos:null},r:1.95,label:()=>'Pluck '+TYPES[near?near.type:0].n,when:()=>!!findNear(),fn:()=>{pluck();chain=.42}});
 {const L=SPOTS.lantern,p=new THREE.Vector3(L[0],H(L[0],L[1]),L[1]);G.interact.add({pos:p,r:9.2,label:()=>G.save.can({berry:3})?'Offer 3 berries':'Offer 3 berries (you have '+G.save.d.res.berry+')',when:()=>!near&&(!G.save.d.flags.lit||G.save.can({berry:3})),fn:offer});
  G.interact.add({pos:bush.pos,r:2.3,label:'Pick berries',when:()=>!bushDay,fn:pickBush})}

 /* ---- time ---- */
 function water(k,pos){let n=0;for(const e of soil)if(!e.fly&&e.g<GROW[2]){e.g+=k;n++;fx('burst','water',e.pos,{n:3})}if(n&&pos)snd('water',pos);return n}
 function dawn(day){for(const p of patches)if(p.taken&&p.day<day){p.taken=0;if(p.shown)refill(p)}if(bushDay&&bushDay<day){bushDay=0;berries.visible=true}}
 /* a day that only went by because Will waited brings nothing back: what was picked moves along with it */
 G.on('waited',({day})=>{const n=day-sunDay;sunDay=day;if(!(n>0))return;if(bushDay)bushDay+=n;for(const p of patches)if(p.taken)p.day+=n});
 G.on('slept',()=>{for(const e of soil)e.g=Math.max(e.g+150,GROW[0])});
 let tick=0,lastDay=0;
 function update(dt){sunDay=G.sky.day;tick-=dt;const p=G.player.pos,t=G.time;
  if(tick<=0){tick=.5;rounds();const day=G.save.d.day;if(day!==lastDay){lastDay=day;dawn(day)}for(const q of patches){const d=dist2(q.pos,p);if(!q.shown&&d<95)show(q);else if(q.shown&&d>115)hide(q);gateOn(q,d<60)}grown=0;for(const e of soil)if(e.stage>=0)grown++}
  let h=0;if(dist2(p,bed)<70)for(const e of soil)if(e.stage>=0&&!e.fly&&h<44)h=halo(h,e.pos,e.type,e.pos.y+.14);for(const q of patches)if(q.shown)for(const e of q.kids)if(h<44)h=halo(h,e.pos,e.type,e.y+.17);HALO.count=h;HALO.visible=h>0;if(h){HALO.instanceMatrix.needsUpdate=true;HALO.instanceColor.needsUpdate=true}
  let k=1;if(dist2(p,bed)<14){const c=S.has;if(c[2])k+=.5;if(c[4])k+=.35}k*=(G.home&&G.home.glow?G.home.glow():1)*(G.water&&G.water.soil?G.water.soil():1);
  for(const e of soil){const r=e.model.root;if(e.fly){const f=e.fly;f.t+=dt;const q=Math.min(1,f.t/f.T);r.position.lerpVectors(f.from,e.pos,q);r.position.y+=4*3.2*q*(1-q);r.rotation.x+=dt*9;if(q>=1){f.tr&&f.tr.stop&&f.tr.stop();e.fly=null;r.rotation.x=0;sit(e);fx('burst','dust',e.pos,{n:7});snd('plant',e.pos)}continue}
   e.g+=dt*k;const st=stageOf(e.g);if(st!==e.stage){sit(e);if(st>=0){fx('burst',st===2?'petal':'leaf',e.pos,{n:6,color:TYPES[e.type].l});snd('grow',e.pos)}}
   /* a small sway; the ripe ones wriggle when you are near */
   const j=st>=0&&dist2(e.pos,p)<4?.13:.04;r.rotation.z=Math.sin(t*(j>.1?7:1.7)+e.slot*1.3)*j;r.position.y=e.y+(st<0?0:Math.abs(Math.sin(t*2+e.slot))*.02);e.model.update&&e.model.update(dt)}
  for(const q of patches){if(!q.shown)continue;for(const e of q.kids){e.model.root.rotation.z=Math.sin(t*2.2+e.pos.x)*.09;e.model.update&&e.model.update(dt)}const g=q.gate;if(g&&g.mesh){if(g.shake>0)g.shake-=dt;g.mesh.rotation.z=g.shake>0?Math.sin(t*50)*.05:0;const s=.55+.45*g.hp/g.max;g.mesh.scale.setScalar(g.kind==='boulder'?1:s);const f=g.mesh.userData.flame;if(f){f.scale.set(1+Math.sin(t*9)*.07,1+Math.sin(t*13)*.13+Math.sin(t*7.3)*.09,1+Math.cos(t*8)*.07);f.rotation.y=t*.6}}}
  if(chain>0&&G.playing){chain-=dt;if(chain<=0&&G.input.held('act')&&findNear()&&S.list.length<S.cap()){pluck();chain=.34}}}
 function clear(){for(const e of soil){e.fly&&e.fly.tr&&e.fly.tr.stop&&e.fly.tr.stop();e.model.dispose()}soil.length=0;known=[1,0,1,0,1,0];bushDay=0;berries.visible=true;lastDay=0;near=null;for(const p of patches){p.taken=0;p.day=0;if(p.shown)hide(p);if(p.gate){p.gate.alive=true;p.gate.hp=p.gate.max;gateOn(p,false)}}}
 const save=()=>({soil:soil.map(e=>[e.slot,e.type,Math.round(e.g)]),known:known.slice(),bush:bushDay,patch:patches.filter(p=>p.taken).map(p=>[p.id,p.taken,p.day]),open:patches.filter(p=>p.gate&&!p.gate.alive).map(p=>p.id)});
 function load(o){clear();if(!o)return;for(const[sl,t,g]of o.soil||[])plant(t,g,null,sl);if(o.known)known=o.known.slice();bushDay=o.bush||0;berries.visible=!bushDay;for(const[id,n,d]of o.patch||[]){const p=patches.find(p=>p.id===id);if(p){p.taken=Math.min(p.n,n);p.day=d}}for(const id of o.open||[]){const p=patches.find(p=>p.id===id);if(p&&p.gate)openGate(p.gate,true)}}
 const learn=t=>{known[t]=1};
 return{soil,patches,bush,bed,plant,offer,pluck,pickBush,total,water,hitGate,gateNear,update,clear,save,load,learn,slotPos,get known(){return known}}}
