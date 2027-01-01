/* A SPEAKER's uncle: the floor cleaner of the Data Center. He does not hate you. You are dirt. (docs/COMPUTER.md C)
   U.st  off · round (his way round the racks) · alert (he has seen dirt: .6 s to step out of his light) · rush · suck (sprouts on their way in) · chew · gulp (Will on his way in) · hold (Will is in there) · stop (a sprout in the socket) · flat (the drum) · race · bite (a shutter) · cough · stuck (outside, for ever)
   He never hurts anybody: sprouts come out of his back, clean. Will comes out of his front, at the last shutter, without his trousers.
   R is the shared bag of relay.js. Everything in world metres. */
import {THREE,angDiff,clamp,damp,dist2} from '../core/kit.js';import {uncle as pieces,fan,mk,ROOM,HOT} from './relay-models.js';
export const LEN=6.6,HALF=.52,BODY=1.3,EYE=.55,NAP=8,BARE=60;
const LOOSE={follow:1,back:1,idle:1,play:1,work:1,dazed:1,fall:1};
export function createUncle(G,R){
 const V=()=>new THREE.Vector3(),P=G.player,v=V(),pos=V(),root=new THREE.Group(),lampC=new THREE.Color(),want=new THREE.Color(),GRN=new THREE.Color('#59ffa0'),YEL=new THREE.Color('#ffd84a'),REDC=new THREE.Color('#ff4632'),OFF=new THREE.Color('#1c2a26');
 let made=null,cone=null,mous=null,side=null,yaw=0,st='off',t=0,sp=0,wp=0,ph=0,prey=null,rest=0,seeT=0,belly=[],rider=null,sq=1,wob=0,gulpFrom=V(),dest=null,arc=null,offMark=null,runS=0,caught=0,shut=null,pathRace=null,roarT=0,stuckAt=null,look=0,big=1;
 function build(){if(made)return;const u=pieces();made=new THREE.Group();const body=mk(u.body,ROOM,true,false),eyeM=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});mous=new THREE.Group();mous.add(mk(u.mous,ROOM,false,false));mous.position.set(0,.62,1.16);side=[1,-1].map(s=>{const m=mk(u.side,ROOM,false,false);m.position.set(s*1.08,.12,.98);return m});
  const eye=mk(u.eye,eyeM),sock=mk(u.sock,eyeM);made.add(body,mous,...side,eye,sock);made.eye=eyeM;cone=new THREE.Mesh(fan(LEN,HALF),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false,side:THREE.DoubleSide}));cone.renderOrder=4;cone.position.y=.05;root.add(made,cone)}
 const mouth=out=>out.set(pos.x+Math.sin(yaw)*1.35,pos.y+.55,pos.z+Math.cos(yaw)*1.35),back=out=>out.set(pos.x-Math.sin(yaw)*1.08,pos.y+1.12,pos.z-Math.cos(yaw)*1.08);
 const set=(s,time=0)=>{st=s;t=time;U.k=0};
 const turn=(y,rate,dt)=>{const d=angDiff(yaw,y);yaw+=clamp(d,-rate*dt,rate*dt);return Math.abs(d)};
 const face=p=>Math.atan2(p.x-pos.x,p.z-pos.z);
 /* does he see this spot? in his light, and no rack between */
 function sees(p){const dx=p.x-pos.x,dz=p.z-pos.z,d=Math.hypot(dx,dz);if(d>LEN||d<.2)return d<.2;if(d>1.7&&Math.abs(angDiff(yaw,Math.atan2(dx,dz)))>HALF)return false;if(d<=1.7&&Math.abs(angDiff(yaw,Math.atan2(dx,dz)))>1.2)return false;return!R.blocked(pos.x,pos.z,p.x,p.z)}
 const isDirt=s=>LOOSE[s.state]&&!s.ride&&R.inAisle(s.pos);
 function dirt(){let b=null,bd=1e9;for(const s of G.sprouts.list)if(isDirt(s)&&sees(s.pos)){const d=dist2(s.pos,pos);if(d<bd){bd=d;b={s,get pos(){return s.pos},ok:()=>G.sprouts.list.includes(s)&&!!LOOSE[s.state]}}}
  const c=R.carry.near(pos,sees);if(c){const d=dist2(c.pos,pos);if(d<bd){bd=d;b={c,get pos(){return c.pos},ok:()=>c.st==='go'}}}
  if(R.inAisle(P.pos)&&!(P.invuln>0)&&!P.frozen&&sees(P.pos)){const d=dist2(P.pos,pos)*1.1;if(d<bd)b={will:1,pos:P.pos,ok:()=>!P.frozen}}return b}
 /* out of the squad for a moment, body and all */
 function swallow(list){belly=[];for(const s of list){const m=G.sprouts.leave(s,{lend:1});if(m){m.setTuck&&m.setTuck(false);m.play('hurt');belly.push({m,from:m.root.position.clone(),in:0})}}}
 function eatSprouts(){const near=G.sprouts.list.filter(s=>isDirt(s)&&dist2(s.pos,pos)<3.6&&Math.abs(angDiff(yaw,face(s.pos)))<1.3).sort((a,b)=>dist2(a.pos,pos)-dist2(b.pos,pos)).slice(0,2);swallow(near)}
 const spitOut=()=>{back(v);for(const b of belly){const s=G.sprouts.back(b.m,v.clone());b.m.root.visible=true;b.m.root.scale.setScalar(1.3);if(!s)continue;const a=yaw+Math.PI+(Math.random()-.5)*1.5;s.state='fall';s.air=true;s.recall=1;s.t=0;s.vy=5.4;s.vel.set(Math.sin(a)*3.4,0,Math.cos(a)*3.4);G.fx.burst('star',v,{color:'#c8fff0',n:9,size:.7})}if(belly.length){R.snd('relay_burp',pos);G.fx.burst('puff',v,{color:'#b8e8a8',n:10,size:.8})}belly=[]};
 function gulp(to){prey=null;P.frozen=true;P.vel.set(0,0,0);gulpFrom.copy(P.pos);dest=to;set('gulp');R.snd('relay_slurp',pos);G.input.rumble&&G.input.rumble(.7,.4)}
 /* his moustache is upon him */
 const reach=()=>Math.hypot(P.pos.x-pos.x,P.pos.z-pos.z)<BODY+.75;
 function hit(s){/* a sprout has reached the socket */const from=Math.abs(angDiff(yaw+Math.PI,Math.atan2(s.from.x-pos.x,s.from.z-pos.z)));if(from>1.75)return'back';const m=G.sprouts.leave(s,{lend:1});if(!m)return'back';m.play('cheer');rider=m;prey=null;if(belly.length)spitOut();set('stop',NAP);R.snd('relay_plug',pos);R.snd('relay_down',pos);G.fx.burst('spark',back(v),{n:12});R.ev('nap');return'stay'}
 function unplug(kick=true){if(!rider)return;const m=rider;rider=null;const s=G.sprouts.back(m,back(v).clone());if(s&&kick){const a=yaw+Math.PI;s.state='fall';s.recall=1;s.air=true;s.t=0;s.vy=5;s.vel.set(Math.sin(a)*2.6,0,Math.cos(a)*2.6)}R.snd('bounce',pos)}
 /* ---- his round ---- */
 const near=()=>{let b=0,bd=1e9;const L=R.loop;for(let i=0;i<L.length;i++){const d=Math.hypot(L[i][0]-pos.x,L[i][1]-pos.z);if(d<bd&&!R.blocked(pos.x,pos.z,L[i][0],L[i][1])){bd=d;b=i}}return b};
 function go(x,z,speed,dt,rate=1.9){const y=Math.atan2(x-pos.x,z-pos.z),off=turn(y,rate,dt);sp=damp(sp,off>.9?.15*speed:speed*Math.cos(Math.min(1.2,off)),6,dt);pos.x+=Math.sin(yaw)*sp*dt;pos.z+=Math.cos(yaw)*sp*dt;R.fence(pos,BODY);return Math.hypot(x-pos.x,z-pos.z)}
 function round(dt){const L=R.loop;if(U.hurry>0)U.hurry-=dt;if(go(L[wp][0],L[wp][1],U.hurry>0?2.9:1.95,dt)<.9)wp=(wp+1)%L.length;if((rest-=dt)>0)return;if((seeT-=dt)>0)return;seeT=.1;const d=dirt();if(d){prey=d;set('alert',EYE);R.snd('relay_see',pos);R.mark(pos,'!')}}
 function alert(dt){sp=damp(sp,0,9,dt);turn(face(prey.pos),1.5,dt);if((t-=dt)>0)return;if(prey.ok()&&sees(prey.pos)){set('rush',1.8);R.snd('relay_slurp',pos)}else{const d=dirt();if(d){prey=d;set('rush',1.8);R.snd('relay_slurp',pos)}else{prey=null;R.mark(pos,'?');rest=.8;set('round');wp=near()}}}
 function rush(dt){t-=dt;if(!prey.ok()||t<=0||dist2(prey.pos,pos)>LEN+2.5){prey=null;rest=1.6;set('round');wp=near();return}go(prey.pos.x,prey.pos.z,prey.will?4.3:4.9,dt,3.2);mouth(v);if(Math.random()<dt*24){const a=yaw+(Math.random()-.5)*1.4,r=1.5+Math.random()*1.6;G.fx.beam({x:pos.x+Math.sin(a)*r*1.4,y:pos.y+.3,z:pos.z+Math.cos(a)*r*1.4},v.clone(),{color:'#a8ffd0',t:.16,w:.05})}
  if(P.frozen!==true&&!(P.invuln>0)&&reach()&&Math.abs(angDiff(yaw,face(P.pos)))<1.1){gulp(R.lastShutter());return}
  if(!prey.will&&dist2(prey.pos,pos)<BODY+1.25){if(prey.c)R.carry.spill(prey.c);eatSprouts();prey=null;set('suck');R.snd('relay_slurp',pos)}}
 function suck(dt){U.k+=dt/.4;sp=damp(sp,0,9,dt);mouth(v);for(const b of belly){const k=clamp(U.k,0,1),r=b.m.root;r.position.lerpVectors(b.from,v,k*k);r.position.y+=Math.sin(k*3.1)*.5;r.scale.setScalar(1.3*(1-k*.8));r.rotation.x+=dt*14}if(U.k>=1){for(const b of belly)b.m.root.visible=false;set('chew',belly.length?1.5:.5)}}
 function chew(dt){wob=1;if((t-=dt)>0)return;spitOut();rest=1.9;set(pathRace?'race':'round');if(!pathRace)wp=near()}
 /* ---- Will inside, and out again ---- */
 function gulpT(dt){U.k+=dt/.32;mouth(v);const k=Math.min(1,U.k);P.vel.set(0,0,0);P.pos.lerpVectors(gulpFrom,v,k);P.pos.y=pos.y;R.shrink(1-k*.85);if(k>=1){R.hide(true);set('hold',.95)}}
 function hold(dt){wob=1.6;big=damp(big,1.13,8,dt);P.pos.set(pos.x,pos.y,pos.z);P.vel.set(0,0,0);if((t-=dt)>0)return;big=1;R.hide(false);R.shrink(1);R.strip(BARE);R.snd('relay_burp',pos);G.fx.burst('puff',mouth(v),{color:'#b8e8a8',n:18,size:1.2});G.fx.shake(.25);arc={k:0,a:v.clone().setY(pos.y+.4),b:dest.clone()};yaw=Math.atan2(dest.x-pos.x,dest.z-pos.z);caught++;U.caught++;R.ev('eaten');rest=3.2;set(pathRace?(caught>=3?'cough':'chew'):'chew',pathRace?(caught>=3?11:2.1):1.2)}
 function fly(dt){if(!arc)return;arc.k+=dt/Math.max(.7,arc.a.distanceTo(arc.b)/15);const k=Math.min(1,arc.k);P.frozen=true;P.vel.set(0,0,0);P.grounded=false;P.invuln=3;P.pos.lerpVectors(arc.a,arc.b,k);P.pos.y+=Math.sin(k*Math.PI)*3.2;P.model.play&&!P.model.playing&&P.model.play('hurt');if(k>=1){arc=null;P.frozen=false;P.invuln=2.6;P.teleport(dest.x,dest.z,P.yaw);G.fx.burst('dust',P.pos,{n:14});R.snd('thud',P.pos);P.model.play('sit');R.landed()}}
 /* ---- the race: along one line, faster when you are far, softer when you are near. After three times he has had enough of you for a while ---- */
 function race(dt){const L=pathRace,me=R.where(P.pos),gap=me-runS;let to=gap>16?7.6:gap>9?5.7:gap>5?4.7:4.2;if(caught>=3)to=Math.min(to,3.1);if(rest>0){to=0;rest-=dt}if(U.lag>0){to=0;U.lag-=dt}sp=damp(sp,to,4,dt);
  /* close by he comes straight for him, wherever he hides. Never past him: nobody has this in front of him */
  const near=gap<5.5,q=near?P.pos:L.at(Math.min(L.len,runS+1.6)),dx=q.x-pos.x,dz=q.z-pos.z,l=Math.hypot(dx,dz)||1,m=Math.min(l,sp*dt);turn(Math.atan2(dx,dz),4.5,dt);pos.x+=dx/l*m;pos.z+=dz/l*m;R.round(pos,BODY);runS=Math.min(L.len,L.where(pos.x,pos.z));R.bites(runS);const s=R.gate(runS);if(s){shut=s;set('bite',3);return}
  if((roarT-=dt)<=0){roarT=1.7;R.snd('relay_brush',pos)}
  /* dust that did not keep up */const slow=G.sprouts.list.filter(s=>LOOSE[s.state]&&dist2(s.pos,pos)<1.9).slice(0,2);if(slow.length&&!belly.length){swallow(slow);U.k=0;for(const b of belly)b.m.root.visible=false;U.spitT=1.3;R.snd('relay_slurp',pos)}
  if(belly.length&&(U.spitT-=dt)<=0)spitOut();
  if(!arc&&!P.frozen&&!(P.invuln>0)&&reach()&&rest<=0)gulp(R.lastShutter())}
 function bite(dt){sp=damp(sp,0,9,dt);wob=1.3;if((U.biteT=(U.biteT||0)-dt)<=0){U.biteT=.3;R.snd('relay_chomp',pos);mouth(v).setY(pos.y+1);G.fx.burst('spark',v,{n:8});R.shake(shut)}if((t-=dt)<=0){R.eaten(shut);shut=null;set('race')}}
 function cough(dt){sp=damp(sp,0,9,dt);wob=.6+Math.sin(G.time*9)*.6;if((U.biteT=(U.biteT||0)-dt)<=0){U.biteT=.9;R.snd('relay_cough',pos);G.fx.burst('dust',mouth(v),{n:8,size:.8})}if((t-=dt)<=0)set('race')}
 /* ---- looks ---- */
 function draw(dt){if(!made)return;ph+=dt;const quick=st==='rush'||st==='race',nap=st==='stop',hy=nap?0:Math.sin(ph*(quick?17:7))*.018;root.position.copy(pos);root.rotation.y=yaw;sq=damp(sq,st==='flat'?.3:nap?.93:1,st==='flat'?22:5,dt);const w=wob*Math.sin(ph*21)*.05;made.scale.set(big*(1+(1-sq)*.35+w),big*sq*(1-w),big*(1+(1-sq)*.35+w));made.position.y=hy;made.rotation.x=quick?.05*Math.sin(ph*13)+.04:nap?.07:0;made.rotation.z=nap?.03*Math.sin(ph*1.6):st==='cough'?.05*Math.sin(ph*9):.012*Math.sin(ph*5);wob=damp(wob,0,6,dt);
  const mw=nap?.05:quick?.5:.22;mous.rotation.z=Math.sin(ph*(quick?19:6))*mw*.35;mous.rotation.x=nap?.12+.1*Math.sin(ph*2.2):Math.sin(ph*(quick?23:8.5))*mw*.4;for(const[i,m]of side.entries())if(!nap)m.rotation.y+=dt*(quick?16:6)*(i?-1:1);
  want.copy(nap||st==='flat'||st==='cough'?OFF:st==='alert'||st==='suck'||st==='chew'?YEL:quick||st==='bite'?REDC:GRN);if(st==='stuck')want.copy(GRN).multiplyScalar(.75+.25*Math.sin(ph*2));lampC.lerp(want,1-Math.exp(-9*dt));made.eye.color.copy(lampC);
  const on=st==='round'||st==='alert'||st==='rush'||st==='race';cone.visible=on&&!(rest>.4&&st==='round');if(cone.visible){cone.material.color.copy(lampC).multiplyScalar(st==='alert'?.7+.3*Math.sin(ph*30):.62);cone.material.opacity=1}
  if(rider){const r=rider.root;back(v);r.position.copy(v);r.position.y-=.05;r.rotation.set(-.7,yaw,Math.sin(ph*17)*.16);rider.setMove(3);rider.update(dt)}}
 const U={get st(){return st},get pos(){return pos},get yaw(){return yaw},get t(){return t},root,k:0,caught:0,lag:0,hurry:0,sore:0,get s(){return runS},get busy(){return!!arc||st==='gulp'||st==='hold'},get awake(){return st!=='off'&&st!=='stuck'&&st!=='stop'&&st!=='flat'},build,sees,
  /* in the cold aisle, on his round */
  start(i=0){build();U.off();if(!root.parent)G.scene.add(root);root.visible=true;pos.set(R.loop[i][0],R.y,R.loop[i][1]);wp=(i+1)%R.loop.length;yaw=Math.atan2(R.loop[wp][0]-pos.x,R.loop[wp][1]-pos.z);lampC.copy(GRN);pathRace=null;caught=0;rest=0;big=sq=1;set('round');offMark=G.sprouts.mark({pos:()=>rider||!root.visible?null:back(look2),r:.75,h:0,pri:.95,range:16,when:()=>!(U.sore>0)&&(st==='round'||st==='alert'||st==='rush'||st==='chew'||st==='suck'),quiet:()=>Math.abs(angDiff(yaw+Math.PI,face(P.pos)))>1.5,hit})},
  race(path,s0){build();const y=yaw;U.off();if(!root.parent)G.scene.add(root);root.visible=true;pathRace=path;runS=s0;caught=0;rest=0;big=sq=1;const q=path.at(s0),f=path.at(s0+1);pos.set(q.x,R.y,q.z);yaw=Math.atan2(f.x-q.x,f.z-q.z);sp=0;lampC.copy(REDC);set('race')},
  /* something was moved: he comes and looks, quicker than usual */
  hear(p){U.hurry=24;if(st!=='round')return;let b=wp,bd=1e9;for(let i=0;i<R.loop.length;i++){const d=Math.hypot(R.loop[i][0]-p.x,R.loop[i][1]-p.z);if(d<bd){bd=d;b=i}}if(!R.blocked(pos.x,pos.z,R.loop[b][0],R.loop[b][1]))wp=b;R.mark(pos,'?')},
  /* the drum has been over him */
  flat(){if(st==='off'||st==='stuck'||U.busy)return;unplug(false);prey=null;if(belly.length)spitOut();set('flat',3.4);G.fx.burst('star',v.copy(pos).setY(pos.y+1.4),{n:14});R.snd('relay_down',pos)},
  /* for ever: only his upper half, up in the grass */
  stick(p,y){build();U.off();if(!root.parent)G.scene.add(root);root.visible=true;pos.copy(p);yaw=y;big=sq=1;sp=0;set('stuck');cone.visible=false},
  put(p,y){pos.copy(p);if(y!==undefined)yaw=y},pop(){wob=2.2},
  /* gone: everybody he has comes home */
  off(){if(offMark){offMark();offMark=null}for(const b of belly){b.m.root.visible=true;b.m.root.scale.setScalar(1.3);G.sprouts.back(b.m,P.pos.clone())}belly=[];if(rider){const m=rider;rider=null;G.sprouts.back(m,P.pos.clone())}if(st==='gulp'||st==='hold'||arc){arc=null;R.hide(false);R.shrink(1);P.frozen=false}prey=null;pathRace=null;shut=null;st='off';root.visible=false},
  /* a load: the bodies are not ours any more */forget(){belly=[];rider=null;arc=null;if(offMark){offMark();offMark=null}prey=null;pathRace=null;st='off';root.visible=false;R.hide(false);R.shrink(1)},
  update(dt){if(st==='off')return;if(U.sore>0)U.sore-=dt;if(arc)fly(dt);switch(st){case'round':round(dt);break;case'alert':alert(dt);break;case'rush':rush(dt);break;case'suck':suck(dt);break;case'chew':chew(dt);break;case'gulp':gulpT(dt);break;case'hold':hold(dt);break;case'stop':sp=0;if((U.zT=(U.zT||0)-dt)<=0){U.zT=1.4;R.snd('relay_snore',pos);G.fx.burst('note',v.copy(pos).setY(pos.y+1.9),{n:1,color:'#a8ffd0'})}if((t-=dt)<=0){unplug();R.snd('relay_up',pos);rest=1;U.sore=4;set('round');wp=near()}break;case'flat':if((t-=dt)<=0){set('round');rest=1.5;wp=near()}break;case'race':race(dt);break;case'bite':bite(dt);break;case'cough':cough(dt);break}
   /* nobody walks through him */
   if(!U.busy&&!P.frozen&&st!=='stuck'&&st!=='race'){const dx=P.pos.x-pos.x,dz=P.pos.z-pos.z,d=Math.hypot(dx,dz),r=BODY+.32;if(d<r&&d>.01){P.pos.x=pos.x+dx/d*r;P.pos.z=pos.z+dz/d*r;G.world.collide(P.pos,.34)}}
   {const b=G.battle.buddy;if(b&&b.out&&st!=='stuck'){const dx=b.pos.x-pos.x,dz=b.pos.z-pos.z,d=Math.hypot(dx,dz),r=BODY+.3;if(d<r&&d>.01){b.pos.x=pos.x+dx/d*r;b.pos.z=pos.z+dz/d*r;G.world.collide(b.pos,.3)}}}
   draw(dt)}};
 const look2=V();return U}
