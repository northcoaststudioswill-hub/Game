/* Inside things. roomCam(K,{...}) the picture in a small room: over his shoulder as always, but never through a wall; for the ship's belly and the white room under the salt.
   createInside(S) the dry room in the stuck ship: a bed under the open hatch, what the captain wrote on the wall, a dent that grows from outside. S: the ship (place-ship.js). */
import {THREE,part,merge,box,cyl,ball,tor,toon,damp,clamp} from '../core/kit.js';import {blend,noise} from './terrain-parts.js';import {letters} from '../home/life-things-models.js';import {ROOM,HATCH,HOLE,deck,bar} from './place-ship-build.js';
const {sin,cos,abs,max,min,PI,hypot,random:R}=Math;
/* clip(p,d,want) how far one can go back from p (a vector) along -d before a wall: metres. It eases in and out by itself; run(dt,on) every frame */
export function roomCam(K,{clip,fov=64,dist=4.4,high=1.45}){const G=K.G,V=()=>new THREE.Vector3(),a=V(),b=V(),p=V(),d=V(),cp=V(),cl=V(),sp=V(),sl=V(),shot={pos:cp,look:cl,t:0,fov};let on=false,k=0,D=dist,f0=56;
 const Q={get on(){return on},/* somebody else has the picture now */give(){on=false},off(back=.5){if(!on)return;on=false;if(G.player.picture)G.player.shot(null,back)},
  run(dt,want){const P=G.player;if(want&&(P.frozen&&!Q.hold||P.aim.active||G.mode!=='play'))want=false;if(!want){Q.off();return}
   if(!on){if(P.picture)return;on=true;k=0;sp.copy(G.camera.position);G.camera.getWorldDirection(sl).multiplyScalar(5).add(sp);f0=G.camera.fov;D=dist}
   const pt=clamp(P.camPitch-.08,-.5,.95),c=cos(pt);d.set(-sin(P.camYaw)*c,-sin(pt),-cos(P.camYaw)*c);p.copy(P.pos);p.y+=high;const w=clip(p,d,dist);D=w<D?damp(D,w,18,dt):damp(D,w,3,dt);cp.copy(p).addScaledVector(d,-D);cl.copy(p).addScaledVector(d,3);if(D<1.6){/* very close: step to the side, so that he is not all there is */const s=(1.6-D)*(G.camera.aspect<1?.22:.5)/* upright half a step is out of the picture */;a.set(cos(P.camYaw),0,-sin(P.camYaw));b.copy(cp).addScaledVector(a,s);if(clip(p,b.clone().sub(p).negate().normalize(),2)>=b.distanceTo(p)-.05)cp.copy(b)}
   k=min(1,k+dt/.45);const e=k*k*(3-2*k),tall=G.camera.aspect<1;shot.fov=f0+((tall?fov+12:fov)-f0)*e;if(k<1){cp.lerpVectors(sp,cp,e);cl.lerpVectors(sl,cl,e)}P.shot(shot)}};return Q}

export const BED={x:0,z:2.6,w:1.5,l:2.3,top:ROOM.floor+.66};
/* what he wrote. Ours */
const LOG=['DAY 1. STUCK.','DAY 2. STUCK.','DAY 3. A FISH IS HELPING.','DAY 4. MARRIED THE FISH.','DAY 12. SHE WANTS SPACE.','DAY 13. STILL PUSHING.'];
function geo(){const L=[],A=(g,c,p,r,s)=>L.push(part(g,c,{p,r,s})),{a,b,w,floor:F,top:T}=ROOM,wall=(x,y,z)=>{const n=noise(z*1.1+x*.7,y*.9),dr=noise(z*2.3+x*1.9+4,y*.14);let c=blend('#4c7b7a','#86b6a8',n*.6+(y-F)*.16);if(y<F-.1)c=blend('#6f4a36','#8a5a3c',n);else if(dr>.6)c=blend('#6f8478','#9a7a58',(dr-.6)*4);return c};
 const quad=(p,q,r,s,nx=6,ny=4)=>{const g=new THREE.PlaneGeometry(1,1,nx,ny),t=g.attributes.position,A3=new THREE.Vector3(),u=(i)=>[t.getX(i)+.5,t.getY(i)+.5];for(let i=0;i<t.count;i++){const[x,y]=u(i);for(const k of[0,1,2])A3.setComponent(k,(p[k]*(1-x)+q[k]*x)*(1-y)+(s[k]*(1-x)+r[k]*x)*y);t.setXYZ(i,A3.x,A3.y,A3.z)}g.computeVertexNormals();return g};
 /* walls: seen from within only */
 for(const s of[-1,1]){const H=s>0?HOLE.W:HOLE.E,X=s*w,seg=(z0,z1,y0,y1)=>L.push(part(s>0?quad([X,y0,z0],[X,y0,z1],[X,y1,z1],[X,y1,z0],Math.ceil((z1-z0)/1.2),3):quad([X,y0,z1],[X,y0,z0],[X,y1,z0],[X,y1,z1],Math.ceil((z1-z0)/1.2),3),wall));seg(a,H[0],F-.3,T);seg(H[1],b,F-.3,T);seg(H[0],H[1],2.56,T);
  /* ribs */for(const z of[1.2,3.6,...(s>0?[5.6,10.3]:[8.2,10.4])])A(box(.18,T-F,.16),'#8a4f30',[s*(w-.06),(T+F)/2,z])}
 L.push(part(quad([w,F-.3,b],[-w,F-.3,b],[-w,T,b],[w,T,b],8,4),wall),part(quad([-w,F-.3,a],[w,F-.3,a],[w,T,a],[-w,T,a],8,4),wall));
 /* the floor, wet; the ceiling, with the hatch in it */
 L.push(part(quad([-w,F-.03,b],[w,F-.03,b],[w,F-.03,a],[-w,F-.03,a],1,1),'#3c2a22'));for(let i=0;i<15;i++){const g=new THREE.PlaneGeometry(.47,b-a-.1*(i%3),1,4);g.rotateX(-PI/2);A(g,(x,y,z)=>blend(['#8a6244','#7a5439','#96704c'][i%3],'#6a4a34',noise(z*.6+i*3,i)*.8),[-w+.25+i*.497,F,(a+b)/2])}
 for(const[x,z,r]of[[-1.9,10.2,.75],[2.3,6,.6],[-2.9,1.3,.5],[1.7,9.3,.42]]){const g=new THREE.CircleGeometry(r,11);g.rotateX(-PI/2);A(g,'#7fb7c2',[x,F+.012,z],[0,x,0],[1.3,1,.8])}
 {const c='#6a8f88',h=HATCH;for(const[x0,x1,z0,z1]of[[-w,w,a,h.a],[-w,w,h.b,b],[-w,-h.w,h.a,h.b],[h.w,w,h.a,h.b]])L.push(part(quad([x0,T,z0],[x1,T,z0],[x1,T,z1],[x0,T,z1],2,3),(x,y,z)=>blend('#557a76',c,noise(x,z))));for(const s of[-1,1]){A(box(.1,.62,h.b-h.a),'#b85a2a',[s*(h.w+.05),T+.3,(h.a+h.b)/2]);A(box(h.w*2+.2,.62,.1),'#b85a2a',[0,T+.3,s>0?h.b+.05:h.a-.05])}for(const z of[.7,4.6,7.2,9.8])A(box(w*2,.2,.2),'#8a4f30',[0,T-.1,z])}
 /* pipes that go nowhere */
 bar(L,[-3.45,3.35,a],[-3.45,3.35,b],.11,'#c98a3a',7);bar(L,[3.4,3.5,a],[3.4,3.5,b],.08,'#b0604a',6);bar(L,[-3.45,3.35,9.4],[-3.45,F,9.4],.09,'#c98a3a',7);A(tor(.2,.045,10),'#d8323c',[-3.28,1.95,9.4],[0,PI/2,0]);
 /* the bed */
 {const q=BED,wd=(x,y,z)=>blend('#6a4226','#96663c',noise(x*4,z*3+y));A(box(q.w+.12,.32,q.l+.1),wd,[q.x,F+.2,q.z]);for(const s of[-1,1])A(box(q.w+.2,s<0?1.25:.56,.1),wd,[q.x,F+(s<0?.57:.25),q.z+s*(q.l/2+.06)]);
  const m=new THREE.BoxGeometry(q.w,.3,q.l,5,1,7),p=m.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setY(i,.15-.07*cos(p.getX(i)*2)*cos(p.getZ(i)*1.2)+.02*sin(p.getZ(i)*9));m.computeVertexNormals();A(m,'#f3ead6',[q.x,F+.51,q.z]);
  const pal=['#e86a5a','#f6c04a','#5fb0a8','#f29ab4','#7c86d8'];for(let i=0;i<5;i++)for(let j=0;j<5;j++)A(box(.335,.34+.03*sin(i*2+j*3),.3),pal[(i*2+j*3)%5],[q.x+(i-2)*.333,F+.54,q.z-.17+j*.295]);A(new THREE.SphereGeometry(.34,9,6),'#fffaf0',[q.x+.1,F+.76,q.z-.85],[0,.2,0],[1.25,.42,.75]);
}
 /* a table made of a crate, two plates. Two */
 A(box(.8,.66,.8),(x,y,z)=>blend('#a8743e','#c8935a',noise(x*5,y*7)),[-2.6,F+.33,3.2],[0,.15,0]);for(const z of[3.02,3.42]){A(cyl(.17,.12,.03,11),'#fff6ea',[-2.6,F+.68,z]);A(new THREE.ConeGeometry(.05,.18,4),'#8fa5b8',[-2.6,F+.71,z],[PI/2,.6,0])}A(cyl(.045,.055,.2,7),'#fff0d0',[-2.75,F+.76,3.24]);
 /* the wedding picture */
 {const X=-3.66,Y=2.45,Z=2.4;A(box(.07,.86,.72),'#f0c050',[X,Y,Z],[.05,0,0]);A(box(.09,.7,.56),'#cfe8ea',[X+.005,Y,Z],[.05,0,0]);A(ball(.09,1),'#e8b088',[X+.05,Y+.12,Z+.13],[0,0,0],[.4,1,1]);A(cyl(.1,.13,.3,7),'#2f3a5c',[X+.05,Y-.12,Z+.13],[0,0,0],[.35,1,1]);A(ball(.1,1),'#9fb6c6',[X+.05,Y+.08,Z-.12],[0,0,0],[.4,1.2,.8]);A(cyl(.09,.14,.3,7),'#ffffff',[X+.05,Y-.13,Z-.12],[0,0,0],[.35,1,1]);A(new THREE.ConeGeometry(.1,.16,5),'#ffffff',[X+.05,Y+.22,Z-.12],[0,0,0],[.4,1,1])}
 /* the log, in chalk, on the wall towards the bow */
 LOG.forEach((t,i)=>{const h=.28;A(letters(t,h,{seed:i*3+2,w:.2,fit:6.1,wob:.07}),'#fffdf0',[0-(i%2)*.1,3.56-i*.37,b-.03],[0,PI,(i%3-1)*.012])});
 for(let i=0;i<27;i++)A(box(.035,.24,.01),'#fff8e4',[w-.7-i*.11-(i/5|0)*.12,F+.26,b-.03],[0,0,i%5===4?1.1:.06*sin(i*5)]);
 return merge(L)}
const domeOf=()=>{const g=new THREE.SphereGeometry(.62,12,6,0,PI*2,0,PI/2);g.rotateZ(PI/2);/* it points to -x */return part(g,(x,y,z)=>x<-.42?'#c89a78':x<-.2?'#8f7a62':'#7a5a44')};
export function createInside(S){const{K,G,W}=S,g=new THREE.Group();g.visible=false;g.name='ship inside';S.root.add(g);const mat=toon();mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.34;\n#include <opaque_fragment>')};mat.customProgramCacheKey=()=>'ship-in';
 const room=new THREE.Mesh(geo(),mat),dent=new THREE.Mesh(domeOf(),mat);room.receiveShadow=true;room.matrixAutoUpdate=false;dent.position.set(ROOM.w-.02,2.05,11.1);g.add(room,dent);
 /* what falls in through the hatch */const ray=new THREE.Mesh((()=>{const L=[],h=HATCH,z=(h.a+h.b)/2,p=[],c=[];const top=[[-h.w,h.a],[h.w,h.a],[h.w,h.b],[-h.w,h.b]],y0=ROOM.top+.5,y1=ROOM.floor+.05;for(let i=0;i<4;i++){const a=top[i],b=top[(i+1)%4],o=q=>[q[0]*1.25+.5,(q[1]-z)*1.25+z+.3];const A=[a[0],y0,a[1]],B=[b[0],y0,b[1]],C=[o(a)[0],y1,o(a)[1]],D=[o(b)[0],y1,o(b)[1]];p.push(...A,...B,...D,...A,...D,...C);for(const k of[1,1,0,1,0,0])c.push(.11*k,.1*k,.065*k)}const G3=new THREE.BufferGeometry();G3.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G3.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return G3})(),new THREE.MeshBasicMaterial({vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false}));ray.renderOrder=2;g.add(ray);
 let bump=0,bv=0,drip=1,on=false,wasAir=false,vyWas=0,fly=0,sat=0;const v=new THREE.Vector3(),I={group:g,get on(){return on},room};
 const qv=new THREE.Vector3(),lp=()=>qv.copy(S.loc(G.player.pos)),yes=q=>q.x>-ROOM.w&&q.x<ROOM.w&&q.z>ROOM.a&&q.z<ROOM.b&&q.y<2.9&&q.y>-.4;
 /* how far back from p along -d before a wall, in the ship's frame */
 const c0=Math.cos(S.YAW),s0=Math.sin(S.YAW),cam=roomCam(K,{dist:4.6,clip(p,d,want){const q=S.loc(p),dx=-(d.x*c0-d.z*s0),dz=-(d.x*s0+d.z*c0),dy=-d.y;let t=want;const m=.28,f=(o,k,lo,hi)=>{if(k>1e-4)t=min(t,(hi-o)/k);else if(k<-1e-4)t=min(t,(lo-o)/k)};f(q.x,dx,-ROOM.w+m,ROOM.w-m);f(q.z,dz,ROOM.a+m,ROOM.b-m);f(q.y,dy,ROOM.floor+.25,ROOM.top-.3);return max(.25,t)}});
 I.cam=cam;
 /* somebody outside, with his head */
 I.thunk=()=>{bv-=7;if(on){K.snd('thud',S.at(ROOM.w,11.1,2),{vol:.75,rate:.7});K.fx('shake',.12);v.copy(S.vec(ROOM.w-.4,2,11.1));K.fx('burst','dust',v,{n:4,size:.5});if(sat>0&&++I.heard===2)K.say(S.at(3.2,11,2.9),'*THUNK*',{name:'WALL',t:1.6})}};I.heard=0;
 const bed=S.seat=K.sit({at:()=>[...S.at(BED.x,BED.z+1.2,ROOM.floor+.02).slice(0,3),S.YAW],yaw:S.YAW,h:.62,r:1.7,pri:.3,when:()=>on,out:()=>S.at(BED.x,BED.z+1.9,ROOM.floor),
  cam:tall=>({pos:S.vec(tall?-.9:-1.5,tall?2.6:2.4,tall?1:1.6),look:S.vec(tall?0:.15,tall?2.0:2.15,11.9),fov:tall?80:60,t:1.1}),on(){I.heard=0;K.snd('bounce',G.player.pos,{vol:.4,rate:.7})},off(){sat=0}});
 I.bed=bed;
 I.update=dt=>{const P=G.player,q=lp(),near=q.x>-9&&q.x<9&&q.z>-3&&q.z<15;g.visible=near;const was=on;on=near&&yes(q);if(!on&&was&&!bed.on)cam.off(q.y>2.6?.35:.5);sat=bed.on?sat+dt:0;
  if(!near)return;bv+=(-bump*140-bv*7)*dt;bump+=bv*dt;const n=min(6,(K.mem().n|0));dent.scale.set(.32+.045*n-bump*.35,.8+.05*n,.8+.05*n);
  if(bed.on)cam.give();else cam.run(dt,on);if(!on&&!fly)return;if((drip-=dt)<=0){drip=.7+R()*1.8;v.copy(S.vec((R()-.5)*6,ROOM.floor+.05,R()*11.5));K.fx('ring',v,{color:'#cfeef4',r:.35,t:.5});K.snd('plink',v,{vol:.3,rate:.7+R()*.5})}
  /* the bed: whoever comes down through the hatch goes up again; whoever jumps on it goes out */
  const over=abs(q.x-BED.x)<BED.w/2+.12&&abs(q.z-BED.z)<BED.l/2+.12;if(P.bonded||P.frozen||bed.on){fly=0;wasAir=false;return}
  if(fly){fly+=dt;const up=q.y<deck(BED.z)+.45;if(P.grounded&&fly>.1||P.gliding||fly>1.1)fly=0;else if(up&&P.vel.y>0&&fly<.7){P.vel.y=max(P.vel.y,12.5-fly*5);P.vel.x*=1-min(1,dt*6);P.vel.z*=1-min(1,dt*6);P.pos.x=damp(P.pos.x,S.wx(BED.x,BED.z),5,dt);P.pos.z=damp(P.pos.z,S.wz(BED.x,BED.z),5,dt)}}
  else if(over&&P.vel.y>6&&!P.grounded&&q.y<BED.top+.9){fly=.001;P.vel.y=13;K.snd('bounce',P.pos,{vol:.9,rate:.8});K.fx('burst','puff',P.pos,{n:9,size:.7});P.model.play&&P.model.play('cheer');for(const s of G.sprouts.list)if((s.state==='follow'||s.state==='idle')&&hypot(s.pos.x-P.pos.x,s.pos.z-P.pos.z)<3&&!s.air){s.vy=9+R()*2;s.air=true}}
  else if(over&&P.grounded&&wasAir&&vyWas<-7){P.vel.y=6.2;P.grounded=false;K.snd('bounce',P.pos,{vol:.8,rate:.7});K.fx('burst','puff',P.pos,{n:8,size:.7})}
  wasAir=!P.grounded&&!P.swimming;vyWas=P.vel.y};
 I.stop=()=>{cam.off(0);fly=0;on=false};return I}
