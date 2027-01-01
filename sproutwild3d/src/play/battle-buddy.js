/* The lead buddy walking with you: level with you on your left, idles with its own temper, notices things first, swims or flies as fits,
   comes out of light, rests at 0 hp. A.entry {k 0..1}: it is being thrown into a fight (battle-tag.js), a ball of light that turns over once and opens. A.squash 1..0: it has just landed. battle-buddy-stroke.js: stroking it. battle-buddy-signs.js: what shows before it grows. */
import {THREE,clamp,damp,angDiff} from '../core/kit.js';import {sp,TYPES} from '../core/data.js';import {createStroke} from './battle-buddy-stroke.js';import {signs} from './battle-buddy-signs.js';
export function createBuddy(G,C){const T=C.T,P=G.player,pos=new THREE.Vector3(),look=new THREE.Vector3(),tmp=new THREE.Vector3();
 const A={side:'us',kind:'buddy',data:null,pos,yaw:0,model:null,lift:0,out:false,inv:0,invCmd:false,speed:0,fx:0,mood:'stand',moodT:0,entry:null,squash:0,
  get hp(){return A.data?A.data.hp:0},get maxHp(){return A.data?G.party.stats(A.data).hp:1},get lv(){return A.data?A.data.lv:1},get sp(){return A.data&&A.data.sp},get radius(){return A.model?A.model.radius||.45:.45},get height(){return A.model?A.model.height||1:1},get stats(){return A.data?G.party.stats(A.data):null},buff:{}};
 let spec=null,uid='',spk='',still=0,stuck=0,far=0,comeIn=0,show=0,side=1,goal=new THREE.Vector3(),hasGoal=false,healT=0,fly=0,lookT=0,vis=0,nextT=0,px=0,pz=0,ga=0,tightT=0,tight=0,sideT=0,walked=0,ci=0,cn=0,lateT=0,inn=false,partT=0;const sg={},CN=48,cx=new Float32Array(CN),cz=new Float32Array(CN);
 const rnd=(a,b)=>a+Math.random()*(b-a),flier=()=>spec&&spec.bond==='GLIDE';
 const light=(p,h=1)=>{const c=TYPES[spec?spec.t[0]:5].l;C.fx('burst','light',C.v(p.x,p.y+h*.5,p.z),{color:c,n:26,size:1.1});C.fx('ring',C.v(p.x,p.y+.1,p.z),{color:c,r:1.8,t:.45})};
 function drop(){if(A.model){A.model.dispose();A.model=null}A.out=false;spk='';A.entry=null;A.squash=0}
 A.away=(quiet)=>{if(!A.out)return;C.cancel(A);if(!quiet){light(pos,A.height);C.fx('beam',C.v(pos.x,pos.y+.6,pos.z),C.v2(P.pos.x,P.pos.y+1.1,P.pos.z),{color:'#fff0b0',t:.35});C.snd('recall',pos)}drop()};
 /* the Iron Dome while it stands: it goes in and out by the gates, as you do, and is never left on the other side */
 const iron=()=>{const D=G.world.dome;return D&&D.standing?D:null};
 /* near the player, on dry ground if there is any, out of the way of the camera's middle */
 A.place=(dist=2.2)=>{let bx=P.pos.x,bz=P.pos.z,ok=false;for(let i=0;i<9;i++){const a=P.yaw+PLACE[i],x=P.pos.x+Math.sin(a)*dist,z=P.pos.z+Math.cos(a)*dist;tmp.set(x,P.pos.y,z);C.collide(tmp,.4);if(iron()&&(iron().wall(tmp.x,tmp.z,P.pos.y,A.radius)||iron().inner(tmp)!==iron().inner(P.pos)))continue;if(Math.abs(C.h(tmp.x,tmp.z)-P.pos.y)<2.2&&!C.water(tmp.x,tmp.z)){bx=tmp.x;bz=tmp.z;ok=true;break}}if(!ok){bx=P.pos.x+Math.sin(P.yaw+2)*1.2;bz=P.pos.z+Math.cos(P.yaw+2)*1.2}pos.set(bx,C.ground(bx,bz,P.pos.y+1),bz);inn=!!iron()&&iron().inner(P.pos);partT=0};
 A.come=(b,quiet)=>{drop();A.data=b;uid=b.uid;spk=b.sp;spec=sp(b.sp);A.buff={};A.place();A.yaw=P.yaw;A.model=G.creatures.make(b.sp,{dark:0});A.model.root.position.copy(pos);A.out=true;show=.001;A.mood='stand';A.moodT=1.5;hasGoal=false;A.lift=0;N.t=-1;N.hold=0;ga=P.yaw+LEFT;px=pos.x;pz=pos.z;if(!quiet){C.fx('beam',C.v2(P.pos.x,P.pos.y+1.1,P.pos.z),C.v(pos.x,pos.y+.5,pos.z),{color:'#fff0b0',t:.3});light(pos,A.height);C.snd('sendout',pos)}A.model.play&&A.model.play('happy')};
 A.play=n=>{const m=P.bonded?C.bondModel():A.model;if(m&&m.play)return m.play(n)||0;return 0};
 function step(tx,tz,v,dt,turn=9){const dx=tx-pos.x,dz=tz-pos.z,d=Math.hypot(dx,dz);if(d<.05)return d;const m=Math.min(d,v*dt);C.steer(A,dx/d,dz/d);const y=Math.atan2(C.dx,C.dz);tmp.set(pos.x+C.dx*m,pos.y,pos.z+C.dz*m);C.collide(tmp,A.radius*.7);pos.x=tmp.x;pos.z=tmp.z;if(!A.lock)A.yaw+=clamp(angDiff(A.yaw,y),-turn*dt,turn*dt);return d}
 A.step=step;
 function idle(dt){A.moodT-=dt;const t=spec.temper;
  if(A.moodT<=0){hasGoal=false;const r=Math.random();
   if(still>9&&(t==='calm'||r<.55)){A.mood='rest';A.moodT=rnd(4,8);A.play(G.sky.isNight||still>40?'sleep':'eat')}
   else if(still>7&&(t==='curious'&&r<.75||r<.3)){/* it stays by you for the first moments */A.mood='wander';A.moodT=rnd(2.5,4);const a=rnd(0,6.28),d=rnd(1.8,t==='curious'?5:3);goal.set(P.pos.x+Math.sin(a)*d,0,P.pos.z+Math.cos(a)*d);hasGoal=Math.abs(C.h(goal.x,goal.z)-P.pos.y)<2&&!C.water(goal.x,goal.z)}
   else if(t==='fierce'&&r<.6){A.mood='spar';A.moodT=rnd(2,3.5);A.play(r<.45?'attack':'roar')}
   else if(t==='timid'&&r<.7){A.mood='close';A.moodT=rnd(2,4);const a=P.yaw+Math.PI*.8*side;goal.set(P.pos.x+Math.sin(a)*1,0,P.pos.z+Math.cos(a)*1);hasGoal=true}
   else{A.mood='stand';A.moodT=rnd(2,4);if(r>.85)A.play('happy')}}
  let v=0;if(hasGoal){const d=Math.hypot(goal.x-pos.x,goal.z-pos.z);if(d>.35){step(goal.x,goal.z,1.7,dt,5);v=1.7}else{hasGoal=false;if(A.mood==='wander')A.play(Math.random()<.5?'eat':'notice')}}else if(A.mood==='stand'||A.mood==='close'){const y=Math.atan2(P.pos.x-pos.x,P.pos.z-pos.z);A.yaw+=angDiff(A.yaw,y)*Math.min(1,dt*2)}return v}
 function watch(dt){lookT-=dt;if(lookT>0)return;lookT=.4;if(!A.model.lookAt)return;let o=null,d=11;if(C.active&&C.main)o=C.main;else for(const w of G.wild.list||[]){if(!w.pos)continue;const q=Math.hypot(w.pos.x-pos.x,w.pos.z-pos.z);if(q<d){d=q;o=w}}
  if(o){look.copy(o.pos);look.y+=(o.model&&o.model.height||1)*.7;A.model.lookAt(look)}else if(still>1.5&&(A.mood==='stand'||A.mood==='close')){look.copy(P.pos);look.y+=1.4;A.model.lookAt(look)}else A.model.lookAt(null)}
 /* Will's own footsteps, one every .7 m. Where it is narrow (bridges, gates) or it has fallen behind, it walks in them */
 const crumb=()=>{const j=(ci+CN-1)%CN,x=P.pos.x,z=P.pos.z,d=cn?Math.hypot(cx[j]-x,cz[j]-z):9;if(d<.7)return;if(d>6&&cn)cn=0;cx[ci]=x;cz[ci]=z;ci=(ci+1)%CN;cn=Math.min(CN,cn+1)};
 function inSteps(dt,pv,pd,gap){let bi=-1,bd=1e9;for(let k=0;k<cn;k++){const j=(ci+CN-1-k)%CN,q=Math.hypot(cx[j]-pos.x,cz[j]-pos.z)+k*.02;if(q<bd){bd=q;bi=k}}if(bi<0||bd>7)return-1;if(pd<gap&&pv<.5||bi===0&&pd<gap)return 0;
  const k=bd>1.1?bi:Math.max(0,bi-2),j=(ci+CN-1-k)%CN,dx=cx[j]-pos.x,dz=cz[j]-pos.z,d=Math.hypot(dx,dz)||1,want=clamp(pv+(pd-gap)*2.2,0,Math.max(9,pv*1.4));A.fspeed=damp(A.fspeed||0,want,10,dt);const m=Math.min(d,A.fspeed*dt);
  tmp.set(pos.x+dx/d*m,pos.y,pos.z+dz/d*m);C.collide(tmp,Math.min(.33,A.radius*.7));pos.x=tmp.x;pos.z=tmp.z;if(m>.005)A.yaw+=clamp(angDiff(A.yaw,Math.atan2(dx,dz)),-10*dt,10*dt);return A.fspeed}
 function follow(dt){crumb();const pv=Math.hypot(P.vel.x,P.vel.z),pd=Math.hypot(P.pos.x-pos.x,P.pos.z-pos.z);if(pv<.4)still+=dt;else{still=0;if(A.mood!=='stand'){A.mood='stand';A.moodT=3.5}hasGoal=false}
  sense(dt,pv,pd);
  /* A.roam: until then it is on its way home from a job (gather.js), and may take its time */const lim=A.roam>G.time?52:26;if(pd>lim||lim<50&&Math.abs(P.pos.y-pos.y)>9){far+=dt;if(far>.5||pd>lim+19){far=0;light(pos,A.height);A.place();light(pos,A.height);A.yaw=P.yaw;show=.001;stuck=0;px=pos.x;pz=pos.z}return 0}far=0;
  if(N.t>=0)return noticing(dt);/* before resting, or a look that starts as you stop would never end */
  if(still>.8&&pd<5.5)return idle(dt);
  /* its place is level with you on your left. Where there is no room there (a bridge, a wall, a cliff) it drops in behind */
  const off=1.3+A.radius*.95;if((tightT-=dt)<=0){tightT=.2;const a=P.yaw+LEFT*side,x=P.pos.x+Math.sin(a)*off,z=P.pos.z+Math.cos(a)*off,wt=C.water(x,z);tight=Math.abs(C.ground(x,z,P.pos.y+.8)-P.pos.y)>1.5||G.world.free&&!G.world.free(x,z,A.radius*.6)||iron()&&iron().wall(x,z,P.pos.y,A.radius)||wt!==null&&!P.swimming&&wt>C.h(x,z)+.5?Math.min(3,tight+1):Math.max(0,tight-.5)}
  lateT=pd>5.5?lateT+dt:pd<3?0:Math.max(0,lateT-dt*.1);if(tight>=1.5||lateT>.5){const v=inSteps(dt,pv,pd,off+.5);if(v>=0){ga=Math.atan2(pos.x-P.pos.x,pos.z-P.pos.z);stuck=0;return v}}
  if(side<0&&(sideT-=dt)<=0)side=1;const vx=P.vel.x,vz=P.vel.z;ga+=angDiff(ga,P.yaw+(tight>=1.5?2.6:LEFT)*side)*(1-Math.exp(-(pv>4?4.5:3)*dt));
  const lead=tight<1.5?.1:0,gx=P.pos.x+Math.sin(ga)*off+vx*lead,gz=P.pos.z+Math.cos(ga)*off+vz*lead,ex=gx-pos.x,ez=gz-pos.z,d=Math.hypot(ex,ez);
  /* your own speed first, then whatever it takes to close the gap */
  let ux=vx+ex*3.2,uz=vz+ez*3.2;const top=Math.max(9,pv*1.4),want0=Math.hypot(ux,uz),want=d<.4&&pv<.6?0:clamp(want0,1.2,top);A.fspeed=damp(A.fspeed||0,want,10,dt);
  if(want){const k=want0||1;step(pos.x+ux/k*2,pos.z+uz/k*2,A.fspeed,dt,11)}else A.yaw+=angDiff(A.yaw,P.yaw)*Math.min(1,dt*3);
  const mv=Math.hypot(pos.x-px,pos.z-pz)/dt;if(want>2&&mv<want*.2)stuck+=dt;else stuck=Math.max(0,stuck-dt*2);if(stuck>1.6){stuck=0;side=-side;sideT=7;if(pd>4){light(pos,A.height);A.place();show=.001}}
  return want?A.fspeed:0}
 /* it notices first: a stop, ears up, and a look at something you have not found, or at a wild buddy still far off. Anything you ask of it comes before */
 const N=A.notice={t:-1,hold:0,cd:9,look:0,key:'',at:new THREE.Vector3()};
 function sense(dt,pv,pd){N.cd-=dt;walked=pv>1.2?walked+dt:Math.max(0,walked-dt);if(N.cd>0||walked<1.2||pd>7||(N.look-=dt)>0)return;N.look=.5;if(C.calmFor<4||G.story&&G.story.busy||P.gliding||P.swimming||P.frozen||P.aim.active)return;
  let k='',x=0,y=0,z=0;try{const f=G.finds&&G.finds.near&&G.finds.near(pos,45);if(f){k=(f.kind||'')+Math.round(f.x)+','+Math.round(f.z);if(k!==N.key){x=f.x;y=(f.y===undefined?C.h(x,f.z):f.y)+.5;z=f.z}else k=''}}catch(e){}
  if(!k){let bd=38;for(const w of G.wild.list||[]){if(!w.pos||w.guardian||w.hp<=0||w.state==='calm'||w.state==='fight')continue;const q=Math.hypot(w.pos.x-P.pos.x,w.pos.z-P.pos.z);if(q>20&&q<bd&&N.key!=='w'+w.id){bd=q;k='w'+w.id;x=w.pos.x;y=w.pos.y+.6;z=w.pos.z}}}
  if(!k){N.look=1;return}N.key=k;N.at.set(x,y,z);N.t=0;N.cd=25;hasGoal=false;A.play('notice');try{if(G.audio.voice)G.audio.voice(A.sp,'ask',{pos});else C.snd('notice',pos,.35)}catch(e){}}
 function noticing(dt){N.t+=dt;A.fspeed=damp(A.fspeed||0,0,16,dt);A.yaw+=angDiff(A.yaw,Math.atan2(N.at.x-pos.x,N.at.z-pos.z))*(1-Math.exp(-13*dt));if(N.t>.6){N.t=-1;N.hold=1.1}return 0}
 const drop1=()=>{N.t=-1;N.hold=0};
 const stroke=A.stroke=createStroke(G,C,A);
 A.downed=()=>{if(A.data)A.data.hp=0;C.cancel(A);const b=A.data;A.play('faint');G.emit('buddyDown',{buddy:b});C.toast((b.nick||b.sp)+' is out of light. It rests until a post or a tonic.');comeIn=1;nextT=2};
 A.update=dt=>{const b=G.party.lead;A.inv=Math.max(0,A.inv-dt);if(A.inv<=0)A.invCmd=false;for(const k in A.buff)if((A.buff[k].t-=dt)<=0)delete A.buff[k];
  /* fainted: lie a moment, go back as light, then the next one who can steps out */
  if(comeIn>0&&(comeIn-=dt)<=0)A.away();
  if(nextT>0){nextT-=dt;if(nextT<=0&&b&&b.hp<=0&&!P.bonded){const L=G.party.list,i=L.findIndex(q=>q.hp>0);if(i>=0){G.party.setLead(i);C.toast((L[i].nick||L[i].sp)+' steps out.')}}}
  stroke.update(dt);if(N.t>=0||N.hold>0){if(P.bonded||C.active||C.busy(A)||G.input.pressed('whistle')||G.input.pressed('bond'))drop1();else if(N.t<0)N.hold-=dt}
  if(P.bonded){A.data=P.bonded;pos.copy(P.pos);A.yaw=P.yaw;if(A.out&&A.model){A.model.root.visible=false}A.lift=0;still=0;return}
  if(!b){if(A.out)A.away(true);A.data=null;return}
  if(!A.out){if(comeIn<=0&&b.hp>0)A.come(b);else A.data=b;return}
  if(b.uid!==uid||b.sp!==spk){const grew=b.uid===uid;const x=pos.x,y=pos.y,z=pos.z;A.away(grew);A.come(b,grew);if(grew){pos.set(x,y,z);light(pos,A.height)}return}
  if(b.hp<=0&&comeIn<=0&&nextT<=0){A.downed();return}
  A.lock=false;let v=0;
  if(comeIn>0){v=0}else if(C.active){still=0;v=C.buddyFight(dt)}else if(stroke.on)v=stroke.move(dt);else if(C.busy(A)&&Math.hypot(P.pos.x-pos.x,P.pos.z-pos.z)<(A.busy.far||18)){still=0;hasGoal=false;v=A.speed}else v=follow(dt);
  if(iron()&&!A.entry){inn=iron().hold(pos,A.radius*.7,A.height,inn);if(inn!==iron().inner(P.pos)){partT+=dt;if(partT>1.4){light(pos,A.height);A.place();light(pos,A.height);show=.001;stuck=0;px=pos.x;pz=pos.z}}else partT=0}
  /* mends slowly while nothing is wrong */
  if(!C.active&&b.hp>0){healT+=dt;if(healT>1){healT=0;const m=A.maxHp;if(b.hp<m&&C.calmFor>6)b.hp=Math.min(m,b.hp+Math.max(1,Math.round(m*.02)))}}
  /* height: swim, fly or walk */
  const g=C.ground(pos.x,pos.z,pos.y+1.2),w=C.water(pos.x,pos.z);let y=g,air=false,swim=false;if(w!==null&&w>g+.35){if(flier()){y=w+.7;air=true}else if(w-g>A.height*.45){y=w-A.height*.45;swim=true}}
  if(flier()&&(P.gliding||v>6.5)){y+=.9;air=true}if(A.entry)air=true;else pos.y=pos.y>y+3||pos.y<y-3?y:damp(pos.y,y,y>pos.y?16:11,dt);
  const real=Math.hypot(pos.x-px,pos.z-pz)/Math.max(dt,1e-3);px=pos.x;pz=pos.z;A.speed=damp(A.speed,Math.min(real,12),12,dt);
  if(show>0){show+=dt*3.2;if(show>=1)show=0}const m=A.model;if(!m)return;const k=show>0?(show<.7?show/.7*1.12:1.12-(show-.7)/.3*.12):1;m.root.scale.setScalar(k);
  m.root.visible=true;m.root.position.set(pos.x,pos.y+A.lift,pos.z);m.root.rotation.y=A.yaw;tumble(m,dt);m.setMove&&m.setMove(A.speed<.15?0:A.speed,{air:air||A.lift>.5,swim});if(!stroke.on){watch(dt);if(N.t>=0||N.hold>0)m.lookAt&&m.lookAt(N.at)}if(signs(G,sg,b,m,m.root.position,A.yaw,dt,C.active||comeIn>0)&&!stroke.on&&A.speed<.3&&N.t<0&&N.hold<=0)m.lookAt&&m.lookAt(sg.look);m.update&&m.update(dt)};
 /* in the air it turns over once round its own middle and unfolds; when it lands it goes flat for a blink and springs up */
 function tumble(m,dt){const r=m.root,E=A.entry;if(E){const k=E.k,a=(1-k)*-TAU,h=m.height*.5,z=clamp(.45+k*1.5,.45,1.35),s=Math.sin(a)*h*z;r.rotation.order='YXZ';r.rotation.x=a;r.scale.setScalar(z);r.position.x-=Math.sin(A.yaw)*s;r.position.y+=h*z*(1-Math.cos(a));r.position.z-=Math.cos(A.yaw)*s;show=0;return}
  if(r.rotation.x)r.rotation.x=0;if(A.squash>0){A.squash=Math.max(0,A.squash-dt*2.6);const q=A.squash,w=q*Math.cos((1-q)*9)*.38,z=1+.35*q;r.scale.set(z*(1+w*.7),z*(1-w),z*(1+w*.7))}}
 A.whole=()=>{comeIn=0;nextT=0};
 A.reset=()=>{stroke.end(false);drop1();N.cd=9;N.key='';comeIn=nextT=0;drop();A.data=null;still=0};
 return A}
const TAU=Math.PI*2,LEFT=Math.PI/2,PLACE=[1.57,1.95,1.2,2.4,-1.57,-2.1,2.9,-2.7,.6];
