/* G.inside: ONE door system for every inside (cottage, relay room, whatever comes). An inside is a REAL FLOOR far outside the map: ground 14 everywhere beyond x 1000
   (core/height.js), so Will, sprouts, throwing, marks, the buddy, G.interact and G.life.put work in there as they do outside. G.mode stays 'play'.
   Same lights, no layers, nothing new to compile at the door. The valley is 1200 m away and the camera sees 60 m.

   const off=G.inside.add({              everything but id, door and size may be left out
     id:'relay', at:[1200,400],          middle of the inside, world x,z. x 1150 to 1300, |z| under 540, 150 m from the next one. cottage is [1200,-40]
     size:[w,d,h],                       metres
     door:()=>[x,z,yaw]|null,            OUTSIDE: the doorstep, where he comes out, yaw = the way he looks then (away from the house). null: there is no door now
     *build(root,room){...},             a generator (or a plain function). Runs once, in slices of 3 ms while Will is within 14 m of the door, the rest under the black.
                                         `yield` often. root: a Group at the middle of the floor. Put everything into it. Solid things: room.solid(...)
     spawn:[x,z,yaw],                    local, where he stands when he comes in. Left out: 1.1 m before the exit
     exit:[x,z,yaw,w],                   local, the doorway: walk there, keep pushing the way of yaw for .2 s and you are out. w how wide (1.3). null: only leave() goes out.
                                         Left out: the middle of the south wall. Keep something solid behind it
     rects:[[x0,z0,x1,z1],...],          local, where there is floor. A sprout, the buddy or Will found outside all of them is put back. Left out: size. May grow later
     cam:{d:[8.6,7.4],p:[.82,.62],min:[.6,.4],max:[1.2,1.1],mid:.35,up:.8},   the doll's house. [upright, sideways]: distance, looking down at rest and its limits.
                                         mid: how much of the way to the middle of the room it looks (0: at Will, for big rooms).  cam:false = the camera from outside (it needs walls that are solid)
                                         fit(p,w): p is where the camera would stand, room metres, w is Will: put it where nothing is in its way
     light:{bg:'#241a2c',bgNight:'#120e1c',dir:[-.55,1,.5],half:7,dark:0,fog:null,under:.35,set(o){}},   dir: where the light comes from, fixed. half: half the shadow box, metres.
                                         under: how far below the floor the dark begins (a floor slab may show its edge).  dark 0..1: glows burn as at night (relay: 1). fog [near,far] into bg. set({sun,hemi,night,hour,bg,fog}) every frame, last word (colours, intensity)
     pace:'walk',                        nobody runs in here. Left out: as outside
     eat:['throw',...],                  presses that do nothing in here
     noBond:true,                        G.bond.may() says 'inside'
     late(){}                            after everybody has moved this frame: put a body where the pose needs it.     louie:false: he stays outside
     mayLeave:()=>bool,                  false: the exit holds him
     enter(first){},tick(dt){},leave(why){},when:()=>bool   first: the first time since the game started. why 'door','gone','load','code'. when: may he go in now
   });
   room = {id,o,root,built,x,y,z, at(lx,lz)->[x,y,z] world, local(x,z)->[lx,lz], solid({x,z,w,d,yaw,h})|solid({x,z,r,h}) local -> remove (h left out: a wall). Make walls 1 m thick and more, outwards: sprouts are quick,
           wall(obj,{x,z,nx,nz,h,w,sill})  a wall that gets out of the picture: obj goes down into the floor when the camera is on its outer side, with all its children.
                                         x,z a point on it, nx,nz the way OUT of the room, w how wide it is (left out: endless), sill .18. Returns {k 1..0, off()}
           yaw,pitch: the angle he left}
   G.inside.in id|null · room (the one he is in, or null) · busy (a door is swinging) · enter(id)->Promise<bool> · leave(why)->Promise<bool>
   · door [x,z,yaw]|null the doorstep of the one he is in (map, save) · ready(id) · may(id) · get(id) · noBond · cam(dt,cam,C) · sky(o) · dark · gather() sprouts and buddy to Will
   event inside{id|null}. Travel, faint, load, a new game: he is out by himself. Saving inside saves the doorstep (player.js).
   The big rooms (barn, outhouse, ...) are inside-more.js; what they share is inside-kit.js.
   Lamps in here: G.sky.addGlow(pos,...) as outside. People: G.life.put(id,[x,z,yaw],{act}) after G.life.claim(id,by); release them in leave(). */
import {THREE,clamp,damp,angDiff} from '../core/kit.js';import {createMore} from './inside-more.js';
const NEAR=14,SLICE=3,IN=.18,SWAP=.30,HOLD=2,BACK=.2,PUSH=.2,FAR=60;
export function createInside(G){
 const list={},P=()=>G.player,V=()=>new THREE.Vector3(),v=V(),dirV=V(),foc=V(),pos=V(),fp=V(),fo=V(),fw=V(),mat=new THREE.Matrix4(),q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),bgA=new THREE.Color(),bgB=new THREE.Color(),bg=new THREE.Color();
 let cur=null,job=null,push=0,outPitch=.4,blend=1,bT=.5,mine=false,fresh=true,keepT=0,shadow0=null,cx=0,cz=0,cd=8,fov=56;const fromP=V(),fromQ=new THREE.Quaternion();let fromF=56;
 /* the dark round every room: one plane in the colour of the empty background */
 const voidM=new THREE.Mesh(new THREE.PlaneGeometry(160,160).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#241a2c',toneMapped:false}));voidM.visible=false;voidM.frustumCulled=false;voidM.renderOrder=-1;G.scene.add(voidM);
 const CAM={d:[8.6,7.4],p:[.82,.62],min:[.6,.4],max:[1.2,1.1],mid:.35,up:.8},LIGHT={bg:'#241a2c',bgNight:'#120e1c',dir:[-.55,1,.5],half:7,dark:0,fog:null,under:.35};
 const up=()=>G.camera.aspect<1?0:1;
 function add(o){const at=o.at||(o.id==='cottage'?[1200,-40]:[1200,400]),[w,d]=o.size||[8,6,2.8],y=G.world.heightAt(at[0],at[1]);
  const r={id:o.id,o,root:new THREE.Group(),built:false,it:null,x:at[0],y,z:at[1],walls:[],offs:[],yaw:0,pitch:null,n:0,cam:o.cam===false?null:Object.assign({},CAM,o.cam),light:Object.assign({},LIGHT,o.light),rects:o.rects||[[-w/2,-d/2,w/2,d/2]],exit:o.exit===undefined?[0,d/2-.15,0,1.3]:o.exit,
   at:(x,z)=>[r.x+x,r.y,r.z+z],local:(x,z)=>[x-r.x,z-r.z],
   solid(s){const h=s.h===undefined?6:s.h,f=s.r?G.world.addCollider({x:r.x+s.x,z:r.z+s.z,r:s.r,top:r.y+h}):G.world.addBox({x:r.x+s.x,z:r.z+s.z,w:s.w,d:s.d,yaw:s.yaw||0,y0:r.y-1,y1:r.y+h});r.offs.push(f);return f},
   wall(obj,q={}){const e={obj,x:q.x||0,z:q.z||0,nx:q.nx||0,nz:q.nz||0,h:q.h||(o.size||[0,0,2.8])[2],w:q.w||1e9,sill:q.sill===undefined?.18:q.sill,y0:obj.position.y,k:1,off(){const i=r.walls.indexOf(e);if(i>=0)r.walls.splice(i,1)}};r.walls.push(e);return e}};
  r.root.position.set(r.x,r.y,r.z);r.root.visible=false;G.scene.add(r.root);list[o.id]=r;
  return()=>{if(cur===r)drop('code');for(const f of r.offs)f();G.scene.remove(r.root);delete list[o.id]}}
 /* ---- building it, a little at a time ---- */
 function slice(r,ms){if(r.built)return;try{if(!r.it){const g=r.o.build?r.o.build(r.root,r):null;r.it=g&&g.next?g:[][Symbol.iterator]()}const t=performance.now();do{if(r.it.next().done){r.built=true;r.it=null;return}}while(performance.now()-t<ms)}catch(e){console.error('inside '+r.id,e);r.built=true;r.it=null}}
 const step=r=>{try{return r.o.door?r.o.door():null}catch(e){return null}};
 const quiet=()=>G.mode==='play'&&!P().dead&&!P().frozen&&!(G.battle&&(G.battle.active||G.battle.guardian))&&!(G.story&&G.story.busy)&&!(G.ui&&G.ui.talking);
 const may=id=>{const r=list[id];return!!r&&!cur&&!job&&quiet()&&!!step(r)&&!(r.o.when&&!r.o.when())};
 /* ---- through the door: .18 one step, .12 to black, moved, two frames under the black, .2 back ---- */
 function enter(id){const r=list[id];if(!may(id))return Promise.resolve(false);const p=P();if(p.bonded)p.unbond();p.frozen=true;try{if(id==='cottage'&&G.things)G.things.door('cottage',1)}catch(e){}G.audio.play('door',{pos:p.pos});
  return new Promise(ok=>{job={r,to:1,t:0,n:0,ok,door:step(r)}})}
 function leave(why='code'){if(!cur||job)return Promise.resolve(false);const r=cur;P().frozen=true;G.audio.play('door',{pos:P().pos});return new Promise(ok=>{job={r,to:0,t:IN*.5,n:0,ok,why}})}
 function work(dt){const j=job,r=j.r,p=P(),d=j.door||step(r);j.t+=dt;p.frozen=true;
  if(j.to&&!j.in&&d){/* one step towards the door */const a=d[2]+Math.PI;p.yaw+=angDiff(p.yaw,a)*(1-Math.exp(-14*dt));p.pos.x+=Math.sin(a)*1.2*dt;p.pos.z+=Math.cos(a)*1.2*dt}
  if(!j.f&&j.t>=IN){j.f=1;G.ui.fade(1,SWAP-IN)}
  if(!j.in){if(j.f&&j.t>=SWAP){j.in=1;if(j.to){if(!r.built)slice(r,1e9);arrive(r,j)}else away(j.why||'door')}return}
  if(++j.n===HOLD){G.ui.fade(0,BACK);p.frozen=false;job=null;j.ok(true)}}
 function arrive(r,j){const p=P();outPitch=p.camPitch;cur=r;r.root.visible=true;const e=r.exit,s=r.o.spawn||(e?[e[0]-Math.sin(e[2])*1.1,e[1]-Math.cos(e[2])*1.1,e[2]+Math.PI]:[0,0,Math.PI]);
  p.teleport(r.x+s[0],r.z+s[1],s[2]);p.camYaw=r.n?r.yaw:s[2]+Math.PI;if(r.cam){const i=up();p.camPitch=r.pitch===null?r.cam.p[i]:clamp(r.pitch,r.cam.min[i],r.cam.max[i])}
  push=0;mine=false;fresh=true;const first=!r.n;r.n++;set(true);walls(1);gather();if(r.o.enter)try{r.o.enter(first)}catch(x){console.error('enter '+r.id,x)}G.emit('inside',{id:r.id})}
 /* a house right behind him: the camera would stand in its wall. Then it stands before him instead, he comes towards it, and the stick goes on meaning what it meant inside */
 function front(d){const p=P();for(const k of[1.6,2.6,3.6]){v.set(d[0]-Math.sin(d[2])*k,p.pos.y+1.5,d[1]-Math.cos(d[2])*k);const x=v.x,z=v.z;G.world.collide(v,.2);if(Math.abs(v.x-x)+Math.abs(v.z-z)>.02){p.camYaw=d[2];return}}}
 /* out by the door */
 function away(why){const r=cur,d=step(r),p=P();drop(why);if(d){p.teleport(d[0],d[1],d[2]);p.camPitch=outPitch;p.resetCam();front(d);gather()}}
 /* he is out: by the door, or because something else moved him */
 function drop(why){const r=cur;if(!r)return;r.yaw=P().camYaw;r.pitch=P().camPitch;cur=null;r.root.visible=false;set(false);if(r.o.leave)try{r.o.leave(why)}catch(x){console.error('leave '+r.id,x)}G.emit('inside',{id:null})}
 function gone(why){if(job){const j=job;job=null;P().frozen=false;G.ui.fade(0,.2);j.ok(false)}if(cur)drop(why)}
 function set(on){const c=G.camera,s=G.sky.sun,k=s.shadow;c.far=on?FAR:900;c.updateProjectionMatrix();voidM.visible=on;if(on){voidM.position.set(cur.x,cur.y-cur.light.under,cur.z);bgA.set(cur.light.bg);bgB.set(cur.light.bgNight)}
  if(!shadow0)shadow0={h:k.camera.right,nb:k.normalBias};const h=on?cur.light.half:shadow0.h;Object.assign(k.camera,{left:-h,right:h,top:h,bottom:-h});k.camera.updateProjectionMatrix();k.normalBias=on?Math.max(.045,shadow0.nb*h/shadow0.h):shadow0.nb}
 /* whoever walks with him stands round him, on the floor */
 const inRoom=(r,x,z,m=0)=>r.rects.some(q=>x>=r.x+q[0]-m&&x<=r.x+q[2]+m&&z>=r.z+q[1]-m&&z<=r.z+q[3]+m);
 function beside(o,i){const p=P().pos;for(let n=0;n<10;n++){const a=(i+n)*2.4,k=.75+((i+n)%5)*.3;v.set(p.x+Math.sin(a)*k,p.y,p.z+Math.cos(a)*k);G.world.collide(v,.2);if(!cur||inRoom(cur,v.x,v.z,-.15))break;v.copy(p)}o.x=v.x;o.z=v.z;o.y=G.world.groundAt(v.x,v.z,p.y+.3)}
 const dog=()=>{const l=G.town&&G.town.louie;return l&&G.save.d.party.length?l:null};
 const LOOSE={follow:1,back:1,idle:1,play:1,fall:1,dazed:1};
 function gather(){let i=0;for(const s of G.sprouts&&G.sprouts.list||[])if(LOOSE[s.state]){if(s.state==='play')G.sprouts._.games.drop(s);if(s.state!=='back'||!s.item)s.state='follow';beside(s.pos,i++);s.vel.set(0,0,0);s.vy=0;s.air=false;s.stuck=0;s.ride=null;s.riders=0;s.wet=false}
  const b=G.battle&&G.battle.buddy;if(b&&b.out&&b.place)b.place(1.3);const l=dog();if(l&&(cur?cur.o.louie!==false:G.save.d.party.length))beside(l.pos,i+3)}
 /* once a quarter of a second: nobody is left in the dark */
 function keep(dt){if((keepT-=dt)>0)return;keepT=.25;const r=cur,p=P();let i=0;for(const s of G.sprouts&&G.sprouts.list||[]){i++;if(LOOSE[s.state]&&!inRoom(r,s.pos.x,s.pos.z,.3)){beside(s.pos,i);s.vel.set(0,0,0);s.stuck=0}}
  const b=G.battle&&G.battle.buddy;if(b&&b.out&&!p.bonded&&!inRoom(r,b.pos.x,b.pos.z,.35))b.place(1.2);const l=dog();if(l&&r.o.louie!==false&&!inRoom(r,l.pos.x,l.pos.z,.3)){beside(l.pos,2);l.stop()}if(!inRoom(r,p.pos.x,p.pos.z,1.2)){const s=r.o.spawn||[0,0,0];p.teleport(r.x+s[0],r.z+s[1],p.yaw)}}
 /* he keeps walking into the doorway */
 function exits(dt){const r=cur,e=r.exit,p=P(),m=G.input.move;if(!e||G.mode!=='play'||p.frozen||p.dead||r.o.mayLeave&&!r.o.mayLeave()){push=0;return}const dx=p.pos.x-r.x-e[0],dz=p.pos.z-r.z-e[1],s=Math.sin(e[2]),c=Math.cos(e[2]),along=dx*s+dz*c,side=Math.abs(dx*c-dz*s),k=Math.hypot(m.x,m.y);
  let to=0;if(k>.25){const a=p.camYaw;to=((m.x*Math.cos(a)-m.y*Math.sin(a))*s+(-m.x*Math.sin(a)-m.y*Math.cos(a))*c)/k}
  push=along>-.62&&along<.9&&side<(e[3]||1.3)/2+.15&&to>.55?push+dt:0;if(push>=PUSH){push=0;leave('door')}}
 function walls(snap,dt=0){const r=cur,c=G.camera.position;for(const w of r.walls){const s=(c.x-r.x-w.x)*w.nx+(c.z-r.z-w.z)*w.nz;let down=s>-.1;if(down&&w.w<1e8){/* a short one: only if the look goes through it */const f=P().pos,t=(f.x-r.x-w.x)*w.nx+(f.z-r.z-w.z)*w.nz,k=clamp(s/((s-t)||1e-3),0,1),x=c.x+(f.x-c.x)*k-r.x-w.x,z=c.z+(f.z-c.z)*k-r.z-w.z;down=t<.2&&Math.abs(x*w.nz-z*w.nx)<w.w/2+2.2}
   w.to=down?0:1;w.k=snap?w.to:clamp(w.k+Math.sign(w.to-w.k)*Math.min(Math.abs(w.to-w.k),dt/.15),0,1);const e=w.k*w.k*(3-2*w.k);w.obj.position.y=w.y0-(w.h-w.sill)*(1-e)}}
 /* ---- the doll's house camera. true: it has the picture ---- */
 function cam(dt,cm,C){const r=cur;if(!r||!r.cam){mine=false;return false}if(C&&C.hold()){mine=false;return false}
  const k=r.cam,p=P(),i=up(),lk=G.input.look;if(G.mode==='play'||G.mode==='build'){if(!p.dead){p.camYaw=angDiff(0,p.camYaw-lk.x);p.camPitch=clamp(p.camPitch+lk.y,k.min[i],k.max[i])}}
  const snap=fresh,tx=p.pos.x+(r.x-p.pos.x)*k.mid,tz=p.pos.z+(r.z-p.pos.z)*k.mid,td=k.d[i]*(G.mode==='talk'?.8:1);if(snap){cx=tx;cz=tz;cd=td;foc.y=p.pos.y}cx=damp(cx,tx,10,dt);cz=damp(cz,tz,10,dt);cd=damp(cd,td,5,dt);foc.set(cx,damp(foc.y,Math.max(r.y,p.pos.y-.8),6,dt),cz);
  const cp=Math.cos(p.camPitch),sp=Math.sin(p.camPitch);v.copy(foc);v.y+=k.up;pos.set(v.x+Math.sin(p.camYaw)*cp*cd,v.y+sp*cd,v.z+Math.cos(p.camYaw)*cp*cd);if(k.fit){fp.set(pos.x-r.x,pos.y-r.y,pos.z-r.z);k.fit(fp,fw.set(p.pos.x-r.x,p.pos.y-r.y,p.pos.z-r.z));fp.set(fp.x+r.x-pos.x,fp.y+r.y-pos.y,fp.z+r.z-pos.z);if(snap)fo.copy(fp);else fo.lerp(fp,1-Math.exp(-11*dt));pos.add(fo)}mat.lookAt(pos,v,UP);q.setFromRotationMatrix(mat);fov=i?56:68;
  /* a scene gives the picture back: glide, do not jump */
  if(!mine){mine=true;if(!snap){blend=0;fromP.copy(cm.position);fromQ.copy(cm.quaternion);fromF=cm.fov}else blend=1;bT=C&&C.blendT>.1?C.blendT:.5}fresh=false;
  if(blend<1){blend=Math.min(1,blend+dt/bT);const e=blend*blend*(3-2*blend);cm.position.lerpVectors(fromP,pos,e);cm.quaternion.slerpQuaternions(fromQ,q,e);if(cm.fov!==fromF+(fov-fromF)*e){cm.fov=fromF+(fov-fromF)*e;cm.updateProjectionMatrix()}}
  else{cm.position.copy(pos);cm.quaternion.copy(q);if(cm.fov!==fov){cm.fov=fov;cm.updateProjectionMatrix()}}
  p.sight=null;if(C){C.near=false;C.shotOn=false;C.snap()}cm.updateMatrixWorld();return true}
 /* ---- the air in there. Called by sky.js at the end of its own update, with its own objects ---- */
 function sky(o){const r=cur,on=!r;if(o.dome.visible!==on)o.dome.visible=o.clouds.visible=on;if(on)return;o.fall.visible=o.mote.visible=false;const L=r.light,F=o.fog,p=P().pos,n=o.night;bg.copy(bgA).lerp(bgB,n);G.renderer.setClearColor(bg,1);voidM.material.color.copy(bg);
  F.color.copy(bg);F.near=L.fog?L.fog[0]:400;F.far=L.fog?L.fog[1]:900;o.haze(bg);o.FOG.d[0]=0;o.FOG.b[3]=0;o.FOG.a[3]=0;o.FOG.c[2]=0;
  const h=L.half,d=dirV.set(...L.dir).normalize(),S=o.sun;v.set(r.cam?r.x+(p.x-r.x)*.5:p.x,r.y,r.cam?r.z+(p.z-r.z)*.5:p.z);const t=2*h/S.shadow.mapSize.x*8;v.x=Math.round(v.x/t)*t;v.z=Math.round(v.z/t)*t;S.target.position.copy(v);S.position.copy(v).addScaledVector(d,60);
  if(L.set)L.set({sun:S,hemi:o.hemi,night:n,hour:o.hour,bg,fog:F,post:o.post});
  /* last of all, everybody has moved: poses that are not the walking ones, and a dog that stays outside */if(r.o.late)r.o.late();const m=G.small;/* no birds in the room */if(m&&m.herd)m.herd.mesh.visible=m.cards.mesh.visible=false;const l=G.town&&G.town.louie;if(r.o.louie===false&&l&&l.model)l.model.root.visible=false}
 /* ---- every frame, before the player ---- */
 let more=null;function update(dt){(more||(more=createMore(G))).update(dt);if(G.mode==='title')return;const p=P();
  if(job){work(dt);if(cur)walls(0,dt);return}
  if(!cur){for(const k in list){const r=list[k];if(r.built)continue;const d=step(r);if(d&&Math.hypot(d[0]-p.pos.x,d[1]-p.pos.z)<NEAR)slice(r,SLICE)}if(p.pos.x>1000){/* should never be */const r=Object.values(list)[0],d=r&&step(r);if(d)p.teleport(d[0],d[1],d[2]);else p.teleport(0,-20,Math.PI)}return}
  /* a post, a map, a faint, a load moved him */
  if(p.pos.x<1000){drop('gone');p.camPitch=outPitch;p.resetCam();return}
  const o=cur.o,I=G.input;if(o.eat&&G.mode==='play')for(const k of o.eat)I.eat(k);if(o.noBond&&I.pressed('bond')&&!(G.bond&&G.bond.may))I.eat('bond');
  if(o.pace==='walk'){p.sneaking=false;I.running=false;const m=Math.hypot(I.move.x,I.move.y);if(m>.8){I.move.x*=.8/m;I.move.y*=.8/m}}
  if(G.mode!=='menu'){walls(0,dt);keep(dt);exits(dt)}if(cur===null||job)return;if(o.tick)try{o.tick(dt)}catch(e){if(!cur._e){cur._e=1;console.error('tick '+cur.id,e)}}}
 G.on('newgame',()=>gone('load'));G.on('loaded',()=>{gone('load');/* saved indoors: he wakes on the step */for(const k in list){const d=step(list[k]),p=P().pos;if(d&&Math.hypot(d[0]-p.x,d[1]-p.z)<.6)front(d)}});G.on('faint',()=>{if(job&&!cur)gone('gone')});
 const I={add,enter,leave,update,cam,sky,may,gather,inRoom:(x,z,m)=>!!cur&&inRoom(cur,x,z,m),ready:id=>!!(list[id]&&list[id].built),get:id=>list[id]||null,_step:step,_list:list,
  get in(){return cur?cur.id:null},get room(){return cur},get busy(){return!!job},get door(){return cur?step(cur):null},get noBond(){return!!(cur&&cur.o.noBond)},get dark(){return cur?cur.light.dark:0}};
 return I}
