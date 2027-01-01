/* 6. THE LANES (docs/WORLD.md C.6): two bowling lanes in Squire's Woods. THROW from behind the line and the sprout lands, curls up and rolls, each kind its own way; DODGE on the boards and the ball is you;
   a buddy that can SMASH goes through the pins and the wall behind them. An OHFER has the other lane and has never hit anything.
   Built in place-lanes-build.js, the falling pins are in place-lanes-pins.js, OHFER in place-lanes-ohfer.js.
   Lane coordinates everywhere here: x across (his lane is lane 0 at +1.75, seen on the left; lane 1 at -1.75), y up from the boards, z along the lane, the line at -7, the first pin at 5.2, the wall at 8.45.
   Kept in the save (K.mem): w the day all ten went down in one throw, h and hl the day and the lane of the hole in the wall. */
import {THREE,part,merge,box,toon,MAT,clamp,damp,angDiff} from '../core/kit.js';import {TYPES} from '../core/data.js';
import {createRack,PIN} from './place-lanes-pins.js';import {build,pinGeo,LX,LINE,HEAD,END,BACK,HALF,GUT,WALL,PIT,GD} from './place-lanes-build.js';import {createOhfer} from './place-lanes-ohfer.js';
const AT={x:40,z:215,yaw:2.09,y:14.5},SI=Math.sin(AT.yaw),CO=Math.cos(AT.yaw),{sin,cos,abs,hypot,min,max,PI}=Math;
/* how each kind rolls: metres a second, weight, how much it minds a push */
const KIND=[{v:9.6,m:5,s:1},{v:4.7,m:16,s:.5},{v:9,m:5,s:1},{v:16.5,m:6,s:0},{v:8.4,m:5,s:0},{v:8.6,m:5,s:.8}],BR=.2,BIG=1.95,SMALL=1.3;
export const createLanes=(G,W,K)=>{const R=Math.random,B=build(G,W,K,AT),dyn=B.dyn,wx=(x,z)=>AT.x+SI*z+CO*x,wz=(x,z)=>AT.z+CO*z-SI*x,lx=(X,Z)=>(X-AT.x)*CO-(Z-AT.z)*SI,lz=(X,Z)=>(X-AT.x)*SI+(Z-AT.z)*CO;
 const V=K.V,at=(x,y,z,out=V())=>out.set(wx(x,z),AT.y+y,wz(x,z)),laneX=i=>i?-LX:LX,balls=[],racks=[],q4=new THREE.Quaternion(),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),v=V(),u=V(),m4=new THREE.Matrix4(),ONE=V(1,1,1),UP=V(0,1,0),ex=V(1,0,0);
 let now=0,cam=null,ride=null,hold=null,buddyT=0,wetT=[0,0],smell=[0,0],clackT=0,clacks=0,built=false,lean=0;
 /* ---- what is solid. The floor is one big table; the wall behind the pins comes in two halves, and a half can be gone ---- */
 const solid=(x,z,w,d,y0,y1)=>K.solid({x:wx(x,z),z:wz(x,z),w,d,yaw:AT.yaw,y0:AT.y+y0,y1:AT.y+y1});
 solid(0,(END-12)/2,6.84,END+12,-9,0);solid(0,(END+BACK)/2+.1,6.84,BACK-END+.2,-9,-PIT+.02);for(const q of[-1,1])solid(q*3.52,6.4,.24,4.5,-2,3.3);solid(0,6.2,.14,3.9,-2,.45);solid(0,6.1,7.2,4.6,2.95,3.45);solid(0,LINE-.42,.72,.6,-1,.6);solid(0,LINE-1.45,.8,1.4,-1,.24);
 {const y=AT.y;K.solid({x:wx(0,-12.85),z:wz(0,-12.85),w:6.7,d:1.8,yaw:AT.yaw,ys:[y-.66,y],y1:y});K.solid({x:wx(4.35,-9.7),z:wz(4.35,-9.7),w:3.5,d:1.9,yaw:Math.atan2(-CO,SI),ys:[y-1,y],y1:y})}
 for(const q of[-1,1])for(let z=LINE+.3;z<4;z+=.55)K.solid({x:wx(q*3.68,z),z:wz(q*3.68,z),r:.26,top:AT.y+.32});
 let wallOff=[];const wallSolid=(st,lane)=>{for(const f of wallOff)f();wallOff=[];for(let i=0;i<2;i++){const c=laneX(i);if(st===1&&i===lane){for(const q of[-1,1])wallOff.push(solid(c+q*1.36,BACK+.1,.72,.2,-2,2.6))}else wallOff.push(solid(c,BACK+.1,3.5,.2,-2,2.6))}};wallSolid(0,0);
 K.clear([[-12,0],[-12,4],[-8,2],[-8,-2.5],[-4,1.5],[-4,-2],[0,1.5],[0,-2],[4,1.5],[4,-2],[8,1],[8,-2]].map(([z,x])=>[wx(x,z),wz(x,z),z<-6?4.4:4.2]));
 K.quiet(AT.x,AT.z,17);
 /* ---- the pins, and the cords that put them back ---- */
 const pg=pinGeo(),pinsM=new THREE.InstancedMesh(pg,toon({emissive:new THREE.Color('#94866c')}),20);pinsM.castShadow=pinsM.receiveShadow=true;pinsM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);pinsM.setColorAt(0,new THREE.Color('#fff'));dyn.add(pinsM);
 const cordsM=new THREE.InstancedMesh(part(box(.014,1,.014),'#e8dcc0',{p:[0,.5,0]}),MAT,20);cordsM.visible=false;cordsM.frustumCulled=false;dyn.add(cordsM);
 const dust=new THREE.Color('#b9b48c'),white=new THREE.Color('#ffffff');
 for(let i=0;i<2;i++){const r=createRack({x:laneX(i),z:HEAD,end:END,half:HALF,wall:WALL,back:BACK,pit:PIT,gutter:GD,hit:knock});Object.assign(r,{i,n:0,judge:0,from:10,t:0,mode:'stand',cheer:0,by:null,old:i===1,lucky:null,pops:[],aim:V(),from0:[],hang:0});racks.push(r);for(let k=0;k<10;k++)pinsM.setColorAt(i*10+k,i?dust:white)}
 function knock(k,p,b){if(clackT>0||clacks>3||k<1.1)return;clackT=.022;clacks++;at(p.p[0],p.p[1]+.2,p.p[2],v);K.snd('clack',v.clone(),{vol:clamp(.14+k*.075,.15,.8),rate:.95+R()*.75});const r=p.p[0]>0?racks[0]:racks[1];if(r.old){r.old=false;for(let j=0;j<10;j++)pinsM.setColorAt(r.i*10+j,white);pinsM.instanceColor.needsUpdate=true;K.fx('burst','dust',at(r.x,.5,HEAD+.7),{n:26,size:1.1})}}
 /* a thin wet strip that a DEW leaves behind */
 const wetM=new THREE.Mesh(wetGeo(),new THREE.MeshBasicMaterial({color:'#7cc9f4',vertexColors:true,transparent:true,opacity:.42,depthWrite:false}));wetM.visible=false;wetM.renderOrder=2;dyn.add(wetM);
 function wetGeo(){const L=[],n=26,P=[],C=[];const w=z=>.17+.07*sin(z*2.1)+.05*sin(z*5.3);const put=(z0,z1,a0,b0,a1,b1,c)=>{P.push(a0,0,z0,a1,0,z1,b1,0,z1,a0,0,z0,b1,0,z1,b0,0,z0);for(let i=0;i<6;i++)C.push(...c)};for(let i=0;i<n;i++){const z0=i/n,z1=(i+1)/n,a=w(z0*12),b=w(z1*12),A=i?a:0,Bb=i<n-1?b:.05;put(z0,z1,-A,A,-Bb,Bb,[1,1,1]);if(i%4<2)put(z0,z1,-A*.55,-A*.35,-Bb*.55,-Bb*.35,[1.8,1.8,1.8])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}
 pinsM.boundingSphere=new THREE.Sphere(V(0,.6,HEAD+.8),5);place();
 const far=K.far(B.M,{see:150,sink:3,also:[dyn]});
 K.ready(()=>{lamp=G.sky.addGlow(at(0,1.7,HEAD+.1),{color:'#fff0cc',r:6.5,k:.72,flicker:.05});marks()});let lamp=null,buzz=3;

 /* ---- the names. (The brush has no nought: an O will do. It did for Marcus.) ---- */
 function board(fresh){const m=K.mem(),won=m.w|0,later=won&&K.day>won,rows=[[later?'MARCUS 3O1':'MARCUS 3OO',LX,3.40,.31,1,0,.012],['MARCUS 3OO',LX+.03,3.0,.31,2,0,-.01],['MARCUS 3OO',LX-.02,2.6,.31,5,0,.015]];if(won)rows.push(['WILL',LX+.05,2.17,.38,3,1,-.03]);B.score(rows);const st=m.h?K.day>m.h?2:1:0;B.wall(st,m.hl|0);wallSolid(st,m.hl|0);built=K.day}
 K.fresh(()=>{endRide();cam=null;hold=null;ride=null;for(const b of balls.slice())drop(b);for(const r of racks)clean(r);wetT[0]=wetT[1]=smell[0]=smell[1]=0;O.reset();board()});
 const clean=r=>{r.set();r.mode='stand';r.n=0;r.judge=0;r.t=0;r.pops.length=0;r.lucky=null;r.by=null;r.cheer=0};

 /* ---- something to aim at: the pin worth hitting ---- */
 const inFront=()=>{const p=G.player.pos,x=lx(p.x,p.z),z=lz(p.x,p.z);return z<HEAD-2&&z>-26&&abs(x)<6.5+max(0,-z-7)*.6},onFloor=(far)=>{const p=G.player.pos,x=lx(p.x,p.z),z=lz(p.x,p.z);return p.y>AT.y-(far?1.3:.5)&&p.y<AT.y+2.4&&z>(far?-17:-13.7)&&z<1&&abs(x)<(far&&z<-7?5:3.6)};let held=0;
 const mine=()=>lx(G.player.pos.x,G.player.pos.z)>-.05?0:1;
 function best(r){const L=r.mode==='stand'?r.pins.filter(p=>!p.down):[];if(!L.length)return r.pins[0];let b=L[0],bs=-9;for(const p of L){let s=-(p.p[2]-HEAD)*.55-abs(p.p[0]-r.x)*.12;for(const q of L)if(q!==p&&abs(q.p[0]-p.p[0])<.75&&q.p[2]>p.p[2])s+=.5;if(s>bs){bs=s;b=p}}return b}
 function marks(){for(const r of racks)G.sprouts.mark({r:.5,h:.75,range:28,pri:1,things:false,pos:()=>{const p=best(r);return at(p.mode?p.hx:p.p[0],0,min(p.p[2],HEAD+1.2),r.aim)},when:()=>K.d<34&&!K.busy()&&inFront(),quiet:()=>G.player.aim.active||onFloor()&&mine()!==r.i,hit(s){return through(s,r)?'stay':'back'}})}
 /* thrown from somewhere else, straight into them */
 function through(s,r){const d=hypot(s.to.x-s.from.x,s.to.z-s.from.z)||1,k=min(15,d/(s.T||.6));const h=K.lend(s,{lost})[0];if(!h)return false;h.own=1;h.model.setTuck(true);const X=(s.to.x-s.from.x)/d,Z=(s.to.z-s.from.z)/d,b=fresh(h,r);b.x=lx(s.pos.x,s.pos.z);b.y=clamp(s.pos.y-AT.y,BR,1);b.z=lz(s.pos.x,s.pos.z);b.vx=(X*CO-Z*SI)*k;b.vz=(X*SI+Z*CO)*k;b.fly=12;b.big=1.6;b.ph='hit';enter(b);return true}

 /* ---- a throw from behind the line ---- */
 const lost=(h,why)=>{const i=balls.findIndex(b=>b.h===h);if(i>=0){const b=balls[i];b.tr&&b.tr.stop();h.model.root.scale.setScalar(SMALL);h.model.setTuck(false);balls.splice(i,1)}};
 const drop=b=>{b.tr&&b.tr.stop();b.tr=null;const i=balls.indexOf(b);if(i>=0)balls.splice(i,1);if(b.h&&!b.h.gone)K.home(b.h)};
 function fresh(h,r){const b={h,type:h.type,r:BR,rack:r,m:KIND[h.type].m,x:0,y:0,z:0,vx:0,vy:0,vz:0,ph:'air',t:0,turn:R()*6,big:SMALL,yaw:0,hits:0,side:0,tick:0,tr:G.fx.trail?G.fx.trail(h.model.root,{color:TYPES[h.type].l,w:.1,t:.22}):null};balls.push(b);return b}
 G.on('throw',e=>{const s=e&&e.sprout;if(!s||K.d>24||!K.place||K.place.broken||!onFloor(1)||K.busy()||s.target&&(s.target.sp||s.target.guardian))return;const tap=!(held>0);if(tap&&abs(angDiff(AT.yaw,G.player.camYaw+PI))>(onFloor()?.75:.42))return;const x0=lx(s.from.x,s.from.z),z0=lz(s.from.x,s.from.z);let x1=lx(s.to.x,s.to.z),z1=lz(s.to.x,s.to.z);const d=hypot(x1-x0,z1-z0);if(!tap&&(d<.5||(z1-z0)/d<.72||z1<z0+1))return;
  const r=racks[(tap?mine()?-1:1:x0+(x1-x0)*clamp((LINE+3-z0)/(z1-z0),0,1))>0?0:1],h=K.lend(s,{lost})[0];if(!h)return;h.own=1;const b=fresh(h,r),k=KIND[b.type];if(tap){/* a tap is meant for the pins, whatever stood in front of the thumb */const p=best(r);x1=(r.mode==='stand'?p.p[0]:r.x)+(R()-.5)*(r.standing().length>9?.66:.3);z1=r.mode==='stand'?p.p[2]:HEAD}
  const land=max(z0+1.9,LINE+.75),f=(land-z0)/(z1-z0||1);b.x0=x0;b.y0=s.from.y-AT.y;b.z0=z0;b.x1=clamp(x0+(x1-x0)*f,r.x-.95,r.x+.95);b.z1=land;b.T=max(.2,(land-z0)/max(7,k.v*1.05));const L=hypot(x1-b.x1,max(2,z1-land));b.vz=k.v;b.vx=clamp((x1-b.x1)/max(2,z1-land),-.35,.35)*k.v;b.x=x0;b.y=b.y0;b.z=z0;h.model.setTuck(true);h.model.play('throw');b.aim=x1;b.side=R()<.5?-1:1;hold={x:G.player.pos.x,z:G.player.pos.z}});
 const bowl=['step_wood','thud'];
 /* it comes to the pins */
 function enter(b){const r=b.rack;if(b.in)return;b.in=1;if(r.mode!=='stand'){r.hurry=1;return}if(!(r.judge>0))r.from=r.standing().length;r.by=b;r.n++;r.judge=b.type===5&&b.h?3:2.3;r.first=0;b.from=r.from;
  if(b.h&&b.type===5){/* LUCKY: one stays. Always */const L=r.standing();if(L.length){const p=L.length===1?L[0]:L.filter(p=>p.n>2)[(R()*max(1,L.filter(p=>p.n>2).length))|0]||L[L.length-1];p.charm=1;r.lucky=p;r.pops.push({t:.5,k:'luck'})}}}
 const jolt=(p,k=1)=>racks[p.p[0]>0?0:1].kick(p,(R()-.5)*2.2*k,1.3*k+R()*k,(R()-.2)*2*k,(R()-.5)*8,(R()-.5)*8);

 /* ---- one ball, one frame ---- */
 function ball(b,dt){const h=b.h,r=b.rack,k=KIND[b.type];b.t+=dt;const wet=wetT[r.i]>0;let roll=0;
  if(b.ph==='air'){const q=min(1,b.t/b.T);b.x=b.x0+(b.x1-b.x0)*q;b.z=b.z0+(b.z1-b.z0)*q;b.y=b.y0+(BR-b.y0)*q*q+.25*4*q*(1-q)*.5;b.turn+=dt*9;b.big=SMALL+(BIG-SMALL)*q*q;if(q>=1){b.ph='roll';b.t=0;b.y=BR;b.hop=b.type===1?0:.9;b.vy=b.type===1?0:1.5;at(b.x,.05,b.z,v);K.snd(b.type===1?'thud':'step_wood',v,{vol:b.type===1?.7:.8,rate:b.type===1?.9:.7});K.snd('hit_soft',v,{vol:.5,rate:b.type===3?1.5:.8});K.fx('burst','dust',v,{n:b.type===1?9:4,size:.5});if(b.type===1)K.fx('shake',.16)}}
  else if(b.ph==='roll'){let sp=k.v*(wet&&b.type!==2?1.22:1);b.vz=damp(b.vz,sp,6,dt);
   /* a last little bounce after it lands */if(b.y>BR||b.vy>0){b.vy-=16*dt;b.y+=b.vy*dt;if(b.y<=BR){b.y=BR;b.vy=b.vy<-1.2?-b.vy*.35:0}}
   if(b.type===3){/* it cannot hold a straight line, and then it cannot hold the lane */const g=b.z>-3.6;b.x+=(g?(r.x+b.side*GUT-b.x)*min(1,dt*13):cos(b.t*24)*2.2*dt);if(abs(b.x-r.x)>GUT-.12)gutter(b)}
   else if(b.type===4){/* half way it changes its mind */if(b.z>-.9||b.back){b.back=(b.back||0)+dt;const q=min(1,b.back/.62),a=q*PI;b.vz=cos(a)*k.v*.75;b.vx=sin(a)*b.side*-1.75;if(q>=1){b.ph='back';b.vx=0;b.t=0}}}
   else if(steer&&k.s&&!b.in)b.vx=clamp(b.vx+steer*k.s*(wet?1.1:3.1)*dt,-2.6,2.6);
   if(wet&&b.type!==2&&b.type!==1)b.vx+=sin(now*5+b.side)*.9*dt;
   b.x+=b.vx*dt;b.z+=b.vz*dt;roll=1;if(b.type!==3&&b.type!==4&&b.ph==='roll'&&abs(b.x-r.x)>HALF+.06)gutter(b);
   if(b.ph==='roll'&&b.z>HEAD-1){if(!b.in)enter(b);b.ph='hit';b.y=BR}}
  else if(b.ph==='hit'){/* the pins move it now */roll=1;if(b.y>BR&&b.z<END)0;if(b.fly&&b.y<BR&&b.z<END){b.y=BR;b.vy=abs(b.vy)*.3}if(b.vz<1.2&&b.z<END&&!b.rev)b.vz+=3*dt*4;b.x=clamp(b.x,r.x-WALL+.2,r.x+WALL-.2);if(b.rev?b.z<HEAD-1:b.z>BACK-.24||b.t>(b.m>10?7:5.2)){if(b.rev){b.ph='back';b.t=0;b.vz=-9}else pit(b)}else if(b.z>END){b.y=damp(b.y,BR-PIT,14,dt);b.fly=0}}
  else if(b.ph==='gut'){roll=1;b.x=damp(b.x,b.gx,16,dt);b.y=damp(b.y,BR-GD*.8,18,dt);b.vz=damp(b.vz,k.v*(b.type===3?1.15:.8),4,dt);b.z+=b.vz*dt;if(b.z>BACK-.24)pit(b)}
  else if(b.ph==='pit'){const q=b.t;b.y=damp(b.y,BR-PIT,12,dt);b.turn+=dt*(3+8*max(0,.4-q));
   if(b.type===3&&!b.rev&&q>.16&&r.mode==='stand'){/* in the box it goes off like a pinball, and comes out through them the wrong way round */b.rev=1;b.in=0;b.ph='hit';b.t=0;b.z=BACK-.35;b.y=BR;b.vz=-12.5-R()*2;const U=r.standing(),p=U[(R()*U.length)|0]||r.pins[4];b.vx=clamp((p.p[0]-b.x)/max(.05,(b.z-p.p[2])/13.5),-10,10);b.m=8;if(!(r.judge>0))r.from=r.standing().length;r.by=b;r.n++;r.judge=2.3;b.in=1;at(b.x,.2,b.z,v);K.fx('burst','spark',v,{n:16});K.snd('attack_zip',v,{vol:.6});K.snd('bounce',v,{vol:.7,rate:1.3})}
   else if(q>.55){b.ph='return';b.t=0;b.x2=b.x;b.z2=b.z;b.tr&&b.tr.stop();b.tr=null}}
  else if(b.ph==='return'){/* the trough between the lanes brings it home */const q=min(1,b.t/.3);b.x=b.x2+(0-b.x2)*q*q;b.y=damp(b.y,.06,10,dt);if(q>=1||b.z<END){b.vz=-12.5;b.z+=b.vz*dt;roll=1}b.big=damp(b.big,1.45,5,dt);if(b.z<LINE-.75){b.z=LINE-.95;return arrive(b,.3)}}
  else if(b.ph==='back'){/* LEAF and ZIP come back up the lane by themselves */b.vz=damp(b.vz,b.type===3?-11:-7.5,4,dt);b.x+=(r.x+b.side*.3-b.x)*min(1,dt*2);b.z+=b.vz*dt;b.y=damp(b.y,BR,12,dt);b.big=damp(b.big,1.5,3,dt);roll=1;if(b.z<LINE+.4)return arrive(b,0)}
  /* how it looks: over and over, about its own middle */
  const sp=hypot(b.vx,b.vz);if(roll)b.turn+=(b.vz<0&&b.ph!=='hit'?-1:1)*sp/BR*.62*dt;const yaw=AT.yaw+(roll?Math.atan2(b.vx,abs(b.vz))*(b.vz<0?-1:1):0);qa.setFromAxisAngle(UP,yaw);qb.setFromAxisAngle(ex,b.turn);q4.copy(qa).multiply(qb);const rt=h.model.root,S=b.big;rt.scale.setScalar(S);rt.quaternion.copy(q4);u.set(0,.112*S,0).applyQuaternion(q4);at(b.x,b.y,b.z,v);rt.position.copy(v).sub(u);h.pos.copy(v);h.pos.y-=b.y-.02;h.yaw=yaw;h.model.setMove(0,AIR);h.model.update(dt);
  /* what it leaves behind, and the noise of it on the boards */
  if(roll&&(b.tick-=sp*dt)<=0){b.tick=b.type===1?.5:.62;v.y=AT.y+.06;const on=b.ph==='roll'||b.ph==='back';if(on||b.ph==='gut'||b.ph==='return'){K.snd('step_wood',v,{vol:b.type===1?.75:.42,rate:(b.type===1?.5:.72)+sp*.018+R()*.06});if(b.type===1){K.snd('thud',v,{vol:.3,rate:.7});if(on){K.fx('shake',.07);K.fx('burst','dust',v,{n:2,size:.45})}}}
   if(on||b.ph==='gut'){if(b.type===0)K.fx('burst','fire',v,{n:2,size:.42});if(b.type===2){K.fx('burst','water',v,{n:2,size:.2});wetT[r.i]=24;wetM.position.set(b.x,.017,LINE+.5);wetX=[b.x1,LINE+.5,b.z];wetLane=r.i}if(b.type===3)K.fx('burst','spark',v,{n:4,size:.6});if(b.type===4)K.fx('burst','leaf',v,{n:2,size:.6});if(b.type===5)K.fx('burst','petal',v,{n:3,size:.6})}}
  if(b.type===2&&b.ph==='roll'&&wetX)wetX[2]=b.z;return false}
 const AIR={air:false,swim:false};let wetX=null,wetLane=0,steer=0;
 const gutter=b=>{b.ph='gut';b.gx=b.rack.x+Math.sign(b.x-b.rack.x)*GUT;b.vx=0;b.t=0;at(b.x,0,b.z,v);K.snd('clack',v,{vol:.4,rate:.62});K.snd('hit_soft',v,{vol:.5,rate:.6});b.gutter=1;if(!b.in&&b.type!==3){b.in=1;const r=b.rack;if(r.mode==='stand'&&!(r.judge>0)){r.from=r.standing().length;r.n++;r.judge=1.9}}};
 function pit(b){const r=b.rack;b.ph='pit';b.t=0;b.z=BACK-.26;at(b.x,.2,BACK-.2,v);const heavy=b.type===1&&!b.gutter;K.snd('thud',v,{vol:heavy?1:.7,rate:heavy?.7:1});K.snd('step_wood',v,{vol:.7,rate:.55});K.fx('burst','dust',v,{n:heavy?18:7,size:heavy?1:.7});K.fx('shake',heavy?.42:.12);b.vx=b.vz=0;b.fly=0;
  if(heavy){/* the whole box jumps, and so does whatever still stands in it */K.snd('boom',v,{vol:.5});r.pops.push({t:.12,k:'boom'})}
  if(b.type===0&&!b.gutter&&b.h){smell[r.i]=3.2;K.snd('burp',v,{vol:.8,rate:.8});r.pops.push({t:1.0,k:'smell'})}}
 function arrive(b,y){const h=b.h;b.tr&&b.tr.stop();b.tr=null;const i=balls.indexOf(b);if(i>=0)balls.splice(i,1);h.model.root.scale.setScalar(SMALL);h.model.setTuck(false);at(b.x,y,b.z,h.pos);h.yaw=AT.yaw+PI;K.fx('burst',b.type===4?'leaf':'puff',h.pos,{n:5,size:.5});K.snd('pluck',h.pos,{vol:.45,rate:1.1});K.snd('sprout_happy',h.pos,{vol:.4});const m=h.model;K.home(h);m.play('cheer');return true}

 /* ---- the rack: what fell, what it means, and up it goes again ---- */
 function rack(r,dt){const hot=[];
  for(const b of balls)if(b.rack===r&&b.ph==='hit')hot.push(b);if(r.guest)hot.push(r.guest);if(r.mode==='stand')r.step(dt,hot);else for(const b of hot){b.x+=b.vx*dt;b.z+=b.vz*dt}r.guest=null;
  for(let i=r.pops.length-1;i>=0;i--){const o=r.pops[i];if((o.t-=dt)>0)continue;r.pops.splice(i,1);if(r.mode!=='stand')continue;const L=r.standing().filter(p=>p!==r.lucky&&!p.charm);
   if(o.k==='boom'){for(const p of L)if(p.ax[1]>.8)jolt(p,.75);if(L.length){r.pops.push({t:.4,k:'boom'});r.judge=max(r.judge,.9)}}
   else if(o.k==='luck'&&L.length){const p=L[0];jolt(p,1);K.fx('burst','light',at(p.p[0],.5,p.p[2]),{n:4,size:.4,color:'#ff9ad8'});K.snd('pluck',at(p.p[0],.6,p.p[2]),{vol:.4,rate:1.5});r.pops.push({t:.1,k:'luck'});r.judge=max(r.judge,1.6)}
   else if(o.k==='smell'&&L.length){/* one of them has had enough of it */const p=L[(R()*L.length)|0],a=R()*6.28;r.kick(p,sin(a)*.75,0,cos(a)*.75,cos(a)*2.3,-sin(a)*2.3);r.judge=max(r.judge,2);if((r.fainted=(r.fainted|0)+1)<2)r.pops.push({t:.85,k:'smell'})}}
  const left=r.standing().length;
  if(r.mode==='stand'){if(r.lucky&&r.judge<1.1){r.lucky.charm=max(0,r.lucky.charm-dt*.7);if(r.judge<=.05){const p=r.lucky;r.lucky=null;if(!p.down){p.charm=0;const a=p.p[0],c=p.p[2];r.stand(p);p.p[0]=a;p.p[2]=c;K.fx('burst','star',at(a,.9,c),{n:6,size:.7});K.snd('sprout_happy',at(a,.9,c),{vol:.5})}}}
   if(r.judge>0){r.judge-=dt;if(!left&&!r.first){r.first=1;r.judge=min(r.judge,1.5);if(r.from===10&&r.by!=='foot')strike(r);else if(r.by!=='foot'&&r.from>0)spare(r)}
    if(r.judge<=0){r.fainted=0;if(!left||r.n>=2||r.by==='foot')r.want=1}}
   if(r.want&&!balls.some(b=>b.rack===r&&(b.ph==='hit'||b.ph==='pit'&&b.type===3||b.ph==='roll'&&b.z>1))&&!clear(r)&&!(r.judge>0)){r.want=0;r.mode='up';r.t=0;r.hurry=0;r.from0=r.pins.map(p=>({p:p.p.slice(),q:new THREE.Quaternion(...p.q)}));K.snd('build',at(r.x,1.5,HEAD),{vol:.35,rate:1.3})}}
  else{const f=r.hurry?2.2:1;r.t+=dt*f;const t=r.t;for(const p of r.pins){const o=r.from0[p.n],d=p.n*.022,a=clamp((t-.28-d)/.5,0,1),e=a*a*(3-2*a),b=clamp((t-1.18)/.55,0,1),y=PIN.com+1.32*(1-b*b),w=sin(t*13+p.n*1.7)*.05*(1-b)*a,g=clamp((t-.55-d)/.4,0,1);qa.copy(o.q).slerp(IDQ,min(1,a*1.5));qb.setFromAxisAngle(ex,w*3);qa.multiply(qb);p.p[0]=o.p[0]+(p.hx-o.p[0])*max(e*.75,g*g*(3-2*g));p.p[2]=o.p[2]+(p.hz-o.p[2])*max(e*.75,g*g*(3-2*g))+w*.5;p.p[1]=o.p[1]+(y-o.p[1])*e;p.q[0]=qa.x;p.q[1]=qa.y;p.q[2]=qa.z;p.q[3]=qa.w}
   if(t>.5&&(r.tk=(r.tk||0)-dt)<0&&t<1.1){r.tk=.07;K.snd('clack',at(r.x,1.4,HEAD+.6),{vol:.16,rate:1.3+R()*.6})}
   if(t>=1.75){clean(r);K.snd('clack',at(r.x,0,HEAD+.6),{vol:.5,rate:.8});K.snd('thud',at(r.x,0,HEAD+.6),{vol:.35,rate:1.4});K.fx('burst','dust',at(r.x,.05,HEAD+.6),{n:6,size:.5})}}}
 const IDQ=new THREE.Quaternion();
 /* is anybody standing in the way of ten pins coming down? */
 const clear=r=>{const p=G.player.pos,x=lx(p.x,p.z),z=lz(p.x,p.z);return p.y<AT.y+2.6&&abs(x-r.x)<1.75&&z>HEAD-.75&&z<BACK+.2&&!(p.y>AT.y+2.9)};
 const squad=n=>{for(const s of G.sprouts.list)if(s.state==='follow'){s.model.play('cheer');if(R()<.7&&!s.air){s.vy=3+R()*1.6;s.air=true}}};
 function spare(r){squad();K.snd('sprout_happy',G.player.pos,{vol:.6});K.snd('stamp',at(r.x,1,HEAD),{vol:.7})}
 function strike(r){squad();const p=at(r.x,1.1,HEAD+.7);K.fx('shake',.35);K.fx('burst','star',p,{n:26,size:1.2});K.fx('ring',at(r.x,.1,HEAD+.7),{color:'#ffe27a',r:3.4,t:.5});K.snd('crit',p,{vol:.6});K.snd('join',p,{vol:.35});if(!ride&&!G.player.bonded&&K.near([wx(0,-9),wz(0,-9)],7))G.player.model.play('cheer');
  const m=K.mem();if(!m.w){m.w=K.day;later.push({t:.75,f(){board();const q=at(LX+.1,2.2,3.9);K.fx('burst','star',q,{n:22,size:.9});K.snd('stamp',q);K.snd('stampBig',q)}})}O.strike()}
 const later=[];

 /* ---- DODGE on the boards: the ball is him ---- */
 function rideOn(){const P=G.player,x=lx(P.pos.x,P.pos.z),z=lz(P.pos.x,P.pos.z);if(!P.dodging||P.bonded||P.frozen||!P.grounded||K.busy()||P.pos.y<AT.y-.25||z<LINE-2.4||z>HEAD-1.4||abs(abs(x)-LX)>HALF+.1)return;const a=angDiff(AT.yaw,P.yaw);if(abs(a)>.7)return;const r=racks[x>0?0:1];ride={r,x,z,vx:sin(a)*9,vz:9.5,t:0,spin:.0,y:0,in:0,out:0,px:P.pos.x,pz:P.pos.z,wet:wetT[r.i]>0};P.aim.cancel();P.frozen=true;P.locked=null;r.hurry=1;K.snd('dodge',P.pos,{vol:.8,rate:.8})}
 function endRide(){if(!ride)return;ride=null;if(G.player){G.player.frozen=false;G.player.model.root.rotation.x=0}if(cam&&cam.on){cam.t=min(cam.t,0)}}
 function riding(dt){const P=G.player,o=ride,r=o.r;o.t+=dt;if(P.dead||P.bonded||K.busy()||hypot(P.pos.x-o.px,P.pos.z-o.pz)>2.5||!P.frozen)return endRide();P.invuln=max(P.invuln,.2);
  if(!o.out){const s=stick();o.vx=clamp(damp(o.vx,0,2.2,dt)+s*13*dt*(o.gut?0:1),-3.4,3.4);if(!o.in&&!o.gut)o.vz=damp(o.vz,o.wet?13:10.5,3,dt);
   if(!o.gut&&!o.in&&abs(o.x-r.x)>HALF+.12){o.gut=r.x+Math.sign(o.x-r.x)*GUT;o.vx=0;K.snd('thud',P.pos,{vol:.7});K.snd('clack',P.pos,{vol:.5,rate:.6});K.fx('shake',.2)}
   if(o.gut){o.x=damp(o.x,o.gut,12,dt);o.vz=damp(o.vz,6.5,3,dt);o.y=damp(o.y,-GD,12,dt);o.z+=o.vz*dt}
   else if(o.z>HEAD-1.1){if(!o.in){o.in=1;o.b={x:o.x,y:.36,z:o.z,vx:o.vx,vz:max(9,o.vz),vy:0,r:.37,m:26,rack:r,type:-1};o.first=1;enter(o.b)}else{o.x=clamp(o.b.x,r.x-1.15,r.x+1.15);o.z=o.b.z}r.guest=o.b;if(o.first&&o.b.hits){o.first=0;K.fx('hitstop',.07);K.fx('shake',.4);K.snd('hit',P.pos,{vol:.6})}}
   else{o.x+=o.vx*dt;o.z+=o.vz*dt}
   o.spin+=o.vz/.42*dt;if((o.tk=(o.tk||0)-o.vz*dt)<0){o.tk=.8;K.snd('step_wood',P.pos,{vol:.7,rate:.6});K.fx('burst',o.wet?'water':'dust',P.pos,{n:3,size:.6})}
   if(o.z>END+.5){o.out=o.t;o.z=END+.62;o.x=clamp(o.x,r.x-1,r.x+1);K.snd('thud',P.pos,{vol:1,rate:.8});K.snd('boom',P.pos,{vol:.35});K.fx('shake',.45);K.fx('burst','dust',at(o.x,.1,BACK-.3),{n:18});P.model.play('faint')}}
  else{o.y=damp(o.y,-PIT+.03,12,dt);const e=o.t-o.out;if(e>1.5&&!o.up){o.up=1;P.model.play(r.standing().length?'hurt':'cheer')}if(e>2.0){P.yaw=AT.yaw+PI;return endRide()}}
  at(o.x,o.y,o.z,P.pos);o.px=P.pos.x;o.pz=P.pos.z;P.vel.set(0,0,0);P.yaw=AT.yaw+(o.out?PI*min(1,(o.t-o.out)*5):0);const m=P.model;if(!o.out&&(o.pl=(o.pl||0)-dt)<=0){o.pl=.45;m.play('dodge')}m.root.position.copy(P.pos);m.root.rotation.y=P.yaw}
 /* which way his thumb pushes, across the lane: + is towards his lane's outer side */
 function stick(){const i=G.input.move,P=G.player,c=cos(P.camYaw),s=sin(P.camYaw),X=i.x*c-i.y*s,Z=-i.x*s-i.y*c;return clamp(X*CO-Z*SI,-1,1)}
 function along(){const i=G.input.move,P=G.player,c=cos(P.camYaw),s=sin(P.camYaw),X=i.x*c-i.y*s,Z=-i.x*s-i.y*c;return X*SI+Z*CO}

 /* ---- feet, paws and charges among the pins ---- */
 function feet(dt){const P=G.player;if(ride||P.gliding)return;const x=lx(P.pos.x,P.pos.z),z=lz(P.pos.x,P.pos.z);if(P.pos.y>AT.y+1||P.pos.y<AT.y-.8||z<HEAD-1.6||z>BACK+1||abs(x)>3.4)return;const X=P.vel.x*CO-P.vel.z*SI,Z=P.vel.x*SI+P.vel.z*CO,sp=hypot(X,Z),r=racks[x>0?0:1],B0=P.bonded;if(sp<.8||r.mode!=='stand')return;
  const smash=B0&&P.bondKind==='SMASH'&&sp>9,b={x,y:.32,z,vx:X*1.05,vz:Z*1.05,vy:0,r:(B0?P.radius:.3)+.06,m:B0?30:9,hits:0,rack:r,type:-1};r.guest=b;const touch=r.pins.some(p=>!p.down&&hypot(p.p[0]-x,p.p[2]-z)<b.r+.32);
  if(touch&&!(r.judge>0)){r.from=r.standing().length;r.n++;r.first=0;r.judge=2.2;r.by=B0&&sp>9?b:'foot'}
  if(smash&&z>HEAD-.5&&!r.smashed){r.smashed=1;for(const p of r.standing())jolt(p,1.5);K.fx('hitstop',.08);K.fx('shake',.5)}if(smash&&z>END-1.5&&Z>6&&buddyT<=0){buddyT=2;const m=K.mem();m.h=K.day;m.hl=r.i;board();r.want=0;r.pops.push({t:.2,k:'boom'});const w=at(r.x,1,BACK+.1);K.fx('shake',1);K.fx('burst','rock',w,{n:30,color:'#a8693a',size:1.2});K.fx('burst','dust',w,{n:26,size:1.3});K.snd('rock_break',w);K.snd('tree_fall',w);K.snd('boom',w,{vol:.7})}}

 /* a buddy with its head down, on its way into the box: worth a look from the front row */
 const ram=()=>{const P=G.player;if(!P.bonded||P.bondKind!=='SMASH')return null;const x=lx(P.pos.x,P.pos.z),z=lz(P.pos.x,P.pos.z),Z=P.vel.x*SI+P.vel.z*CO;return Z>9&&z>-4&&z<HEAD-1&&abs(abs(x)-LX)<1.2&&P.pos.y<AT.y+1.2&&P.pos.y>AT.y-.3?{x:x>0?LX:-LX,z}:null};
 /* ---- the picture goes along with the first ball of a throw, and hands itself back at once if he does anything ---- */
 function look(dt){const P=G.player,I=G.input;if(cam&&cam.on){cam.t-=dt;const k=cam.hot;let go=cam.t<=0||!K.busyOk;for(const q of['throw','jump','dodge','act','bond','whistle','menu','map'])if(I.pressed(q))go=true;if(abs(I.look.x)+abs(I.look.y)>.02)go=true;if(k&&k!==ride&&!ride&&along()<-.4)go=true;if(!P.picture){cam=null;return}if(ride)go=false;if(go){P.shot(null,k===0?0:.5);cam=null}return}
  if(P.picture||P.aim.active)return;const w=ram();if(w){const tall=innerWidth<innerHeight;cam={on:1,hot:0,t:2.1};P.shot({pos:at(w.x+(w.x>0?-.5:.5),tall?1.75:1.6,tall?.1:.9),look:at(w.x,tall?.8:.7,HEAD+1.4),fov:tall?50:42,t:.3});return}if(P.bonded)return;let b=null;if(ride&&!ride.gut&&ride.z>-4&&!ride.out)b=ride;else if(!ride)for(const q of balls)if((q.ph==='roll')&&!q.seen&&q.type!==4&&q.rack.mode==='stand'&&q.rack.standing().length&&(HEAD-q.z)/KIND[q.type].v<.95&&onFloor())b=q;if(!b)return;b.seen=1;if(b.type===3&&R()<0)return;
  const tall=innerWidth<innerHeight,X=(b.r&&b.r.x!==undefined?b.r:b.rack).x,q=X>0?-1:1,t=clamp((HEAD-b.z)/(b===ride?10:KIND[b.type].v)*.95,.35,1);cam={on:1,hot:b,t:t+(b===ride?3.0:b.type===5?3.0:b.type===0?2.6:b.type===3?2.3:1.9)};P.shot({pos:at(X+q*.62,tall?1.62:1.5,tall?.35:1.25),look:at(X,tall?.55:.42,HEAD+.75),fov:tall?46:36,t})}
 function light(dt){if(!lamp)return;if((buzz-=dt)<0){buzz=buzz<-.5?4+R()*9:buzz;const k=buzz<0?R()<.5?.2:.8:.72;lamp.set({k})}}

 /* ---- drawing the twenty pins ---- */
 function place(){let cn=0;for(const r of racks)for(const p of r.pins){q4.set(p.q[0],p.q[1],p.q[2],p.q[3]);v.set(p.p[0],p.p[1],p.p[2]);pinsM.setMatrixAt(r.i*10+p.n,m4.compose(v,q4,ONE));if(r.mode==='up'){u.set(0,PIN.h-PIN.com-.02,0).applyQuaternion(q4).add(v);const top=2.62,drop=clamp(r.t/.24,0,1),lo=top+(u.y-top)*drop;qa.setFromUnitVectors(UP,w3.set(p.hx-u.x,top-lo,p.hz-u.z).normalize());const L=w3.set(p.hx-u.x,top-lo,p.hz-u.z).length();v.set(u.x,lo,u.z);cordsM.setMatrixAt(cn++,m4.compose(v,qa,s3.set(1,L,1)))}}pinsM.instanceMatrix.needsUpdate=true;cordsM.count=cn;cordsM.visible=cn>0;if(cn)cordsM.instanceMatrix.needsUpdate=true}
 const O=createOhfer(G,W,K,{AT,at,wx,wz,lx,lz,dyn,racks,balls,mine,onFloor,smell});let still=false;

 return{x:AT.x,z:AT.z,r:16,racks,balls,AT,at,lx,lz,ohfer:O,get ride(){return ride},get cam(){return cam},pinsM,update(dt,d){now+=dt;clackT-=dt;clacks=max(0,clacks-dt*40);buddyT-=dt;K.busyOk=!K.busy();const P=G.player;if(built!==K.day)board();
  if(d>70){if(ride)endRide();if(cam){if(P.picture)P.shot(null,0);cam=null}if(!still){still=true;for(const b of balls.slice())drop(b);for(const r of racks)clean(r);place()}return}still=false;light(dt);
  for(let i=later.length-1;i>=0;i--)if((later[i].t-=dt)<=0)later.splice(i,1)[0].f();
  held=P.aim.active?.3:held-dt;if(!ride)rideOn();if(ride)riding(dt);
  /* he leans, and the ball does what he wants. For as long as it rolls a push to the side moves the ball and not him */
  steer=0;let mineB=null;for(const b of balls)if((b.ph==='roll'||b.ph==='air')&&!b.in&&KIND[b.type].s)mineB=b;if(mineB&&hold&&!ride&&!P.bonded&&!P.aim.active&&!P.frozen){const s=stick();if(abs(s)>.25&&abs(along())<.6){steer=s;if(hypot(P.pos.x-hold.x,P.pos.z-hold.z)<1.2){P.pos.x+=(hold.x-P.pos.x)*min(1,dt*14);P.pos.z+=(hold.z-P.pos.z)*min(1,dt*14);P.vel.x*=.2;P.vel.z*=.2;P.yaw=AT.yaw}}else if(abs(along())>.3)hold=null}else if(!mineB)hold=null;
  lean=damp(lean,steer,9,dt);if(abs(lean)>.02&&!ride){const m=P.model.root;m.rotation.z-=lean*.42;m.position.y+=abs(lean)*.05}
  feet(dt);for(let i=balls.length-1;i>=0;i--){const b=balls[i];if(!b)continue;if(b.h.gone){b.tr&&b.tr.stop();balls.splice(i,1);continue}if(b.t>14){drop(b);continue}ball(b,dt)}
  for(const r of racks){rack(r,dt);if(r.mode!=='stand')r.smashed=0;if(wetT[r.i]>0)wetT[r.i]-=dt;if(smell[r.i]>0){smell[r.i]-=dt;if(R()<dt*9)K.fx('burst','puff',at(r.x+(R()-.5)*2,.3+R()*.7,HEAD-.9+R()*2.6),{n:1,size:.42,color:R()<.5?'#a9b04a':'#8a9a3e'})}}
  if(wetX&&wetT[wetLane]>0){const t=wetT[wetLane];wetM.visible=true;wetM.position.set(wetX[0],.017,wetX[1]);wetM.scale.set(1,1,max(.1,min(END,wetX[2])-wetX[1]));wetM.material.opacity=.42*min(1,t/6)}else{wetM.visible=false;wetX=null}
  look(dt);O.update(dt,d);place()}}};
const w3=new THREE.Vector3(),s3=new THREE.Vector3();
