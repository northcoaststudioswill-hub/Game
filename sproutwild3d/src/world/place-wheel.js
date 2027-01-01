/* 5. THE WHEEL WITH THE TREE IN IT (docs/WORLD.md C.5). A Ferris wheel nobody took down, and the tree that grew up through the middle of it.
   Throw sprouts into the seats: a few rock it, three turn it, six and it goes. SIT and they all want in. Over the top a branch has it. JUMP. The ride is in place-wheel-ride.js, the song in place-wheel-song.js.
   Its own frame, a group at the foot: +x (t) is the way the seats look, out over the Wastes and the Peak; +z (n) is the side of the road. A seat's angle a: 0 at the bottom, t = R sin a, y = AX - R cos a. The ride runs a downwards: up behind, over the top, down in front.
   Even seats hang on the road side, odd ones behind, so the trunk has the middle to itself. */
import {THREE,box,cyl,noise,Mark} from './terrain-parts.js';import {part,merge,toon,damp,clamp,angDiff,rng} from '../core/kit.js';import {ROCK,patch} from './terrain-paint.js';import {buildShape,LEAF} from './flora-geo.js';import {createSong} from './place-wheel-song.js';import {createRide} from './place-wheel-ride.js';
const X=235,Z=65,YT=-2.97,T=Math.PI*2,R=9.4,N=12,AX=11.65,STEP=T/N,PIN=1.75,{sin,cos,PI,abs,max,min,hypot}=Math;
const PAINT=['#ee5a44','#f7bc3a','#46b0a6','#f490a4','#8a7ad6','#97cc58'],RED='#dc5a40',CREAM='#f3e2b6',TEAL='#4d9a96',RUST='#8c4a30',IRON='#5a5552';
const GREEN=['#2f6d30','#a4dc62'],FRESH=['#3f9136','#d2f07a'];
const C=new THREE.Color(),C2=new THREE.Color(),mixc=(a,b,k)=>C.set(a).lerp(C2.set(b),clamp(k,0,1));
/* old paint: it has gone to rust in places */
const old=(c,s=1)=>(x,y,z)=>mixc(c,RUST,(noise(x*1.3*s+3,y*1.3*s+z*2)-.62)*3.2);
const beam=(a,b,r,c,n=5)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),l=d.length(),g=new THREE.CylinderGeometry(r,r,l,n,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));const m=A.add(B).multiplyScalar(.5);return part(g,c,{p:[m.x,m.y,m.z]})};
/* leaves: diamonds seen from both sides, standing off whatever carries them, like the tops of the valley's trees. L: [x,y,z, and the way out] */
function leafGeo(L,r,c,size){const P=[],Q=[],K=[],A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3(),O=new THREE.Vector3();for(const l of L){O.set(l[0],l[1],l[2]);D.set(l[3],l[4],l[5]);A.set(r()-.5,-.55-r()*.5,r()-.5).addScaledVector(D,.5).normalize();B.crossVectors(A,D).normalize();const z=size*(.75+r()*.6),e=[O.clone().addScaledVector(A,-z*.4),O.clone().addScaledVector(B,z*.42).addScaledVector(D,.05),O.clone().addScaledVector(A,z*.75),O.clone().addScaledVector(B,-z*.42).addScaledVector(D,.05)],N=D.clone().setY(D.y+.35).normalize(),k=clamp(.45+D.y*.5+(r()-.5)*.4,0,1);
  for(const f of[[0,1,2],[0,2,3],[0,2,1],[0,3,2]])for(const j of f){P.push(e[j].x,e[j].y,e[j].z);Q.push(N.x,N.y,N.z);mixc(c[0],c[1],j===0?k-.2:k);K.push(C.r,C.g,C.b)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return g}
/* the top of one of the valley's own trees, without its trunk */
function crownGeo(name){const g=buildShape(name).near,p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array,f=g.attributes.fx.array,P=[],Q=[],K=[];for(let i=0;i<g.full;i+=3){let ok=true;for(let k=0;k<3;k++)if(f[(i+k)*3+2]<LEAF||f[(i+k)*3]<.05)ok=false;if(ok)for(let k=i*3;k<i*3+9;k++){P.push(p[k]);Q.push(n[k]);K.push(c[k])}}
 for(let i=0;i<K.length;i+=3){mixc('#2f7a34','#c4ea6c',(K[i+1]-.12)/.55);K[i]=C.r;K[i+1]=C.g;K[i+2]=C.b}
 const o=new THREE.BufferGeometry(),a=(v)=>new THREE.Float32BufferAttribute(v,3);o.setAttribute('position',a(P));o.setAttribute('normal',a(Q));o.setAttribute('color',a(K));/* and more leaves, for whoever sits right under it */const r=rng(3),L=[],m=P.length/3;for(let i=0;i<150;i++){const j=(r()*m|0)*3;L.push([P[j]+Q[j]*.06,P[j+1]+Q[j+1]*.06,P[j+2]+Q[j+2]*.06,Q[j],Q[j+1],Q[j+2]])}return merge([o,leafGeo(L,r,FRESH,.46)])}
/* one seat, hung from its pin. White takes the colour of the seat. It looks along +x */
function seatGeo(){const W='#ffffff',D='#8d8478',L=[part(cyl(.055,.055,1.56,4),'#6f6a64',{r:[PI/2,0,0]}),part(box(.66,.1,1.3),(x,y,z)=>y>0?'#f4ead8':'#b8ac98',{p:[-.02,-1.25,0]}),part(box(.11,.46,1.3),W,{p:[-.37,-1.02,0],r:[0,0,.2]}),part(cyl(.08,.08,1.36,6),'#fff6e2',{p:[-.42,-.78,0],r:[PI/2,0,0]}),
  part(box(.5,.07,1.2),D,{p:[.46,-1.72,0]}),part(cyl(.04,.04,1.36,4),'#7a736a',{p:[.4,-.94,0],r:[PI/2,0,0]})];
 for(const s of[-1,1]){L.push(part(cyl(.47,.47,.07,11),W,{p:[.0,-1.14,s*.68],r:[PI/2,0,0]}),part(cyl(.2,.2,.1,6),'#fff2cc',{p:[0,-1.14,s*.69],r:[PI/2,0,0]}));for(const q of[-1,1])L.push(beam([0,0,s*.7],[q*.36,-.9,s*.7],.035,D,4));L.push(beam([.3,-1.3,s*.58],[.6,-1.72,s*.58],.035,D,4))}
 return merge(L)}
function spinGeo(){const L=[],band=(x,y,z)=>{const k=Math.floor((Math.atan2(y,x)+T)/(T/24))%2;return old(k?RED:CREAM)(x,y,z)};
 for(const n of[-.95,.95]){L.push(part(new THREE.TorusGeometry(R,.17,5,40),band,{p:[0,0,n]}),part(new THREE.TorusGeometry(R-1.35,.085,4,36),old(TEAL),{p:[0,0,n]}),part(new THREE.TorusGeometry(3.7,.075,4,24),old(CREAM),{p:[0,0,n]}),part(cyl(.95,.95,.2,16),old('#f0b43c'),{p:[0,0,n*1.12],r:[PI/2,0,0]}),part(cyl(.42,.42,.34,10),RED,{p:[0,0,n*1.16],r:[PI/2,0,0]}));
  for(let i=0;i<N;i++){const a=i*STEP,s=sin(a),c=-cos(a);L.push(beam([s*.5,c*.5,n],[s*R,c*R,n],.075,old(CREAM),4));/* the sunburst round the hub */L.push(part(new THREE.ConeGeometry(.24,.9,4),i%2?RED:TEAL,{p:[s*1.32,c*1.32,n*1.1],r:[0,0,a+PI],s:[1,1,.3]}));for(const q of[0,.5]){const a0=(i+q)*STEP,a1=(i+q+.25)*STEP,a2=(i+q+.5)*STEP,r1=R-1.35;L.push(beam([sin(a0)*R,-cos(a0)*R,n],[sin(a1)*r1,-cos(a1)*r1,n],.045,TEAL,3),beam([sin(a1)*r1,-cos(a1)*r1,n],[sin(a2)*R,-cos(a2)*R,n],.045,TEAL,3))}
   /* the arm a seat hangs from: on one side only */if((i%2?-1:1)===Math.sign(n))L.push(beam([s*R,c*R,n],[s*R,c*R,n>0?2.55:-2.55],.075,IRON,5))}}
 return merge(L)}
export const createWheel=(G,W,K)=>{
 let G0=-1e9;for(let t=-5;t<=5;t+=1)for(let n=-3;n<=3;n+=1.5)if(hypot(t,n)<4.5)G0=max(G0,K.H(X+sin(YT)*t-cos(YT)*n,Z+cos(YT)*t+sin(YT)*n));
 const root=new THREE.Group();root.position.set(X,G0,Z);root.rotation.y=YT-PI/2;root.updateMatrixWorld(true);root.name='wheel';G.scene.add(root);const MW=root.matrixWorld.clone(),v=new THREE.Vector3(),q=new THREE.Quaternion(),m4=new THREE.Matrix4();
 const w=(t,y,n,out=new THREE.Vector3())=>out.set(t,y,n).applyMatrix4(MW),gy=(t,n)=>{w(t,0,n,v);return K.H(v.x,v.z)-G0};
 /* ---- what stands still: legs, tree, boards ---- */
 const M=K.mark('wheel'),put=g=>{g.applyMatrix4(MW);const c=g.attributes.color.array;let i=0;M.rock(g,()=>{const o=C.setRGB(c[i],c[i+1],c[i+2]);i+=3;return o})},rock=(g,c,o)=>put(part(g,c,o));
 const solid=(t,n,r,top)=>{w(t,0,n,v);K.solid({x:v.x,z:v.z,r,top:G0+top})};
 for(const s of[-1,1]){for(const q of[-1,1]){const f=[q*6.1,gy(q*6.1,s*3.5)-.4,s*3.5];put(beam(f,[q*.2,AX+.2,s*2.95],.2,old(TEAL),6));rock(box(1.1,.9,1.1),(x,y,z,nx,ny)=>ny>.5?'#a9b38a':'#948c80',{p:[f[0],f[1]+.35,f[2]],r:[0,.2*q,0]});solid(f[0],f[2],.6,1.2)}
  put(beam([-3.5,5.3,s*3.22],[3.5,5.3,s*3.22],.12,old(CREAM),5));put(beam([-3.5,5.3,s*3.22],[1.6,8.9,s*3.05],.07,old(CREAM),4));put(beam([3.5,5.3,s*3.22],[-1.6,8.9,s*3.05],.07,old(CREAM),4));rock(cyl(.5,.5,.3,10),old('#f0b43c'),{p:[0,AX,s*3.02],r:[PI/2,0,0]})}
 put(beam([0,AX,-3.1],[0,AX,3.1],.17,IRON,7));
 const bark=(x,y,z,nx,ny)=>mixc('#5a3d2c','#94694a',noise(x*.9+2,y*.35+z)*.95+ny*.25);
 const TR=[[.5,-1.2,0],[.75,1.6,0],[.15,5,.05],[-.55,8.4,0],[.05,AX,0],[.55,15,0],[-.1,18.6,-.05],[-.15,21.6,-.35],[.1,24.2,-2]],tube=(pts,r0,r1,o)=>{const L=pts.map(p=>w(...p).toArray());M.tube(L,r0,r1,bark,Object.assign({solid:false,rough:.22,k:8,n:20},o))};
 tube(TR,.8,.5,{n:26,k:9,rad:u=>u<.12?1.25-u*4.2:.76-.24*u+.16*Math.exp(-Math.pow((u-.52)/.05,2))});solid(.6,0,1.15,20);
 for(const[a,l]of[[0,2.6],[PI,2.9],[.7,1.5],[-.75,1.7],[2.5,1.5],[-2.4,1.6]])tube([[.6+cos(a)*.5,.9,sin(a)*.35],[.6+cos(a)*l*.6,.32,sin(a)*l*.6],[.6+cos(a)*l,gy(.6+cos(a)*l,sin(a)*l)-.25,sin(a)*l]],.42,.1,{n:6,k:6});
 for(const[a,b,c,d]of[[[-.4,8,0],[-2.4,9.2,.1],[-4.6,9.6,0],1],[[.35,13.8,0],[2.2,15.2,0],[4.2,15.5,.1],1.1],[[.3,16,0],[-1.8,17,0],[-3.1,16.8,-.05],.8]])tube([a,b,c],.26,.1,{n:7,k:5});
 const ivy=rng(5),leaves=(t,y,n,r,k,c,size=.3,s=[1,.8,1])=>{const L=[];for(let i=0;i<k;i++){const a=ivy()*T,h=ivy()*1.7-.7,q=Math.sqrt(max(0,1-h*h));L.push([t+cos(a)*q*r*s[0],y+h*r*s[1],n+sin(a)*q*r*s[2],cos(a)*q,h,sin(a)*q])}return leafGeo(L,ivy,c,size)};
 const lump=(t,y,n,r,s=[1,.8,1],c=GREEN,k=20)=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,sd=t*3+y;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),d=p.getZ(i),k=.78+.42*noise(a*1.7+sd,b*1.7+d*1.9);p.setXYZ(i,a*k,b*k,d*k)}rock(g,(x,yy,z)=>mixc(c[0],c[1],.42+yy*.6),{p:[t,y,n],s:[r*s[0],r*s[1],r*s[2]]});put(leaves(t,y,n,r*.95,k,c,.5,s))};
 for(const[t,y,r]of[[-4.7,9.9,.85],[-3.6,9.95,.6],[4.3,15.8,.85],[3.2,15.6,.6],[-3.2,17.1,.75]])lump(t,y,0,r,[1.35,.75,min(1,.66/r)],FRESH);
 /* something green is climbing three of the legs */
 for(const[q,s,h]of[[1,1,6.4],[-1,-1,7.4],[-1,1,2.8]])for(let y=.1;y<h;y+=.42){const k=y/AX;put(leaves(q*(6.1-5.9*k),y,s*(3.5-.55*k),.36-.022*y,4+(y<1.6?4:0),ivy()<.16?['#8a4aa0','#e2b0f2']:GREEN,.34))}
 for(let i=0;i<4;i++)rock(box(.62,.13,1.75),i%2?'#c89a62':'#b98a54',{p:[-1+i*.67,.27+(i===2?.03:0),3.5],r:[0,(i-1.5)*.03,i===1?.02:0]});for(const t of[-1,1])rock(box(.2,.5,1.5),'#7a5638',{p:[t*.95,.0,3.5]});
 {w(0,0,3.5,v);K.solid({x:v.x,z:v.z,w:2.7,d:1.75,yaw:YT-PI/2,y0:G0-1,y1:G0+.34})}
 M.done();for(const m of M.meshes)m.material=K.thin(m.material);
 /* ---- what moves ---- */
 const spin=new THREE.Mesh(spinGeo(),K.thin(ROCK)),bulbM=patch(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),{key:'lamp',far:.75}),BC=['#ffd45a','#ff7a4e','#74e6d4','#ff96d2'];
 const bulbs=new THREE.Mesh(merge([...Array(48)].map((_,i)=>{const a=(i>>1)/24*T+.065,n=i%2?1.17:-1.17;return part(new THREE.OctahedronGeometry(.23,0),BC[(i>>1)%4],{p:[sin(a)*R,-cos(a)*R,n]})})),bulbM);spin.position.y=AX;spin.add(bulbs);root.add(spin);spin.castShadow=spin.receiveShadow=true;
 const seatM=new THREE.InstancedMesh(seatGeo(),K.thin(ROCK),N);seatM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<N;i++)seatM.setColorAt(i,C.set(PAINT[i%6]));seatM.castShadow=seatM.receiveShadow=true;root.add(seatM);
 const leafM=patch(toon({side:THREE.DoubleSide}),{key:'wheel-leaf',far:.34}),crown=new THREE.Mesh(crownGeo('blossom'),leafM);crown.castShadow=crown.receiveShadow=true;crown.position.set(.1,20.1,-2.45);crown.scale.set(1.42,1.2,1.18);root.add(crown);
 /* the branch that has it in for whoever goes over the top. Its root is the origin, it points at the road */
 const branch=new THREE.Mesh((()=>{const L=[beam([0,0,0],[.05,-.35,1.2],.17,bark,6),beam([.05,-.35,1.2],[0,-.62,2.5],.12,bark,5),beam([0,-.62,2.5],[.1,-.5,3.3],.07,bark,5)],r=rng(8),F=[];for(let i=0;i<5;i++){const z=1.35+i*.45,x=(r()-.5)*.3,y=-.42+(r()-.5)*.2;L.push(part(new THREE.IcosahedronGeometry(.27+r()*.08,1),(x,y)=>mixc(FRESH[0],FRESH[1],.45+y*1.6),{p:[x,y,z],s:[1,.7,1]}));for(let k=0;k<11;k++){const a=r()*T,h=r()*1.8-.9,q=Math.sqrt(1-h*h);F.push([x+cos(a)*q*.32,y+h*.24,z+sin(a)*q*.32,cos(a)*q,h,sin(a)*q])}}L.push(leafGeo(F,r,FRESH,.42));return merge(L)})(),leafM);branch.castShadow=true;branch.position.set(.35,AX+R+.45,-.1);root.add(branch);
 /* ---- the state of things ---- */
 const S={G,W,K,X,Z,YT,R,N,AX,STEP,PIN,G0,MW,root,w,seatM,crown,branch,th:0,vel:0,wob:0,wv:0,sw:new Float32Array(N),sv:new Float32Array(N),bend:0,bv:0,shake:0,lit:0,crew:[],creakT:0,gap:-1,loose:null,
  a:i=>angDiff(0,S.th+S.wob+i*STEP),/* -PI..PI */
  pin(i,out){const a=S.a(i);return out.set(sin(a)*R,AX-cos(a)*R,i%2?-PIN:PIN)},
  /* a point of seat i, given from its pin: along, up, across. In the wheel's own frame, or the world's */
  inSeat(i,x,y,n,out){S.pin(i,out);const s=sin(S.sw[i]),c=cos(S.sw[i]);out.x+=x*c-y*s;out.y+=x*s+y*c;out.z+=n;return out},at(i,x,y,n,out){return S.inSeat(i,x,y,n,out).applyMatrix4(MW)},
  jolt(k){for(let i=0;i<N;i++)S.sv[i]+=k*(.6+.4*sin(i*2.4))},petals(n){w(0,AX+R+1,.8,v);K.fx('burst','petal',v,{n,size:1.1});K.fx('burst','leaf',v,{n:n>>1})}};
 const song=S.song=createSong(G,K),ride=S.ride=createRide(S),hub=w(0,AX,1.6);let last=0,glow=null,wind=3,gk=0,hum=0;
 K.clear([[238.4,59,.4],[231.2,56.7,.4],[232.7,73.8,.4],[245.4,67,.4],[238,73,.6],[230.3,82.4,.4],[w(0,0,3.8,v).x,v.z,2.1]]);K.ready(()=>{glow=G.sky.addGlow(w(0,2.4,.4),{color:'#ffa070',r:12,k:0,flicker:.05})});
 K.quiet(X,Z,15);
 const far=K.far(M,{see:225,sink:4,also:[root]});
 /* ---- how it turns ---- */
 function turn(dt){const n=S.crew.length,on=ride.on,go=ride.stuck?0:on?n>0:n>=3,top=n>=6?.33:n>=3?.25:.18;let c=1;S.go=go;
  if(ride.stuck)S.vel=0;
  else if(ride.wild>0){/* the branch has let go */const a=S.a(ride.seat);S.vel=damp(S.vel,-(.22+.95*clamp(abs(a)/1.5,0,1)),1.5,dt)}
  else if(go){/* it sticks and it slips, twelve times round */c=1-.8*Math.pow(max(0,sin(S.th*N)),6);S.vel=damp(S.vel,-top*c,2.2,dt)}
  else{/* only weight: the heavy side goes down. Empty, it rolls to where somebody could get in */let f=0;for(const h of S.crew)if(h.in>=1)f-=.11*sin(S.a(h.seat));if(on)f-=.2*sin(S.a(ride.seat));if(!f){let b=9;for(let i=0;i<N;i+=2)if(i!==S.gap){const a=S.a(i);if(abs(a)<abs(b))b=a}f=-.55*b}S.vel+=f*dt;S.vel*=Math.exp(-.75*dt)}
  S.th+=S.vel*dt;S.wv+=(-90*S.wob-7*S.wv)*dt;S.wob+=S.wv*dt;if(abs(S.th)>60)S.th-=Math.sign(S.th)*T*9;
  /* every seat that goes by the bottom of its groan */
  const k=Math.floor(S.th*N/T+.25);if(k!==last){last=k;if(abs(S.vel)>.04){S.jolt(-.16*Math.sign(S.vel));song.creak(hub,go||on?.6+.3*Math.random():.35);ride.creaked()}}
  if((wind-=dt)<0){wind=3+Math.random()*5;const q=.05+.06*Math.random();for(let i=0;i<N;i++)S.sv[i]+=q*(.7+.5*sin(i*1.9+G.time));if(abs(S.vel)<.02&&K.d<40&&Math.random()<.5)song.creak(hub,.25)}}
 function swing(dt){for(let i=0;i<N;i++){S.sv[i]+=(-7*S.sw[i]-(i===ride.seat&&ride.on?.75:1.1)*S.sv[i]+(ride.on&&i===ride.seat?ride.push*1.7:0))*dt;S.sw[i]=clamp(S.sw[i]+S.sv[i]*dt,-.85,.85)}
  /* the branch: a seat takes it along until it slips off */
  let to=0;for(let i=0;i<N;i+=2){if(i===S.gap)continue;const p=S.a(i),d=p<0?PI+p:p-PI;/* + before the top, - past it */if(d<.13&&d>-.42)to=max(to,.13-d)}S.pushed=to;
  if(to>0&&S.vel<=0&&!(ride.wild>0)){S.bend=damp(S.bend,to*1.55,16,dt);S.bv=0;S.held=1}else{if(S.held){S.held=0;S.bv=-S.bend*9;if(S.bend>.3){S.petals(5);S.shake=.5;K.snd('vine',hub,{vol:.5})}}S.bv+=(-120*S.bend-5*S.bv)*dt;S.bend+=S.bv*dt}S.shake=damp(S.shake,0,2.5,dt)}
 function draw(){spin.rotation.z=S.th+S.wob;for(let i=0;i<N;i++){if(i===S.gap){ride.fallen(m4);seatM.setMatrixAt(i,m4);continue}S.pin(i,v);const s=S.sw[i];m4.makeRotationZ(s);m4.setPosition(v);seatM.setMatrixAt(i,m4)}seatM.instanceMatrix.needsUpdate=true;
  branch.rotation.y=S.bend;branch.rotation.x=.05*S.bend;const t=G.time,j=S.shake;crown.rotation.z=.012*sin(t*.9)+.05*j*sin(t*31);crown.rotation.x=.01*sin(t*.7+1)+.04*j*sin(t*27)}
 /* the seats never leave this ball, the fallen one included */seatM.boundingSphere=new THREE.Sphere(new THREE.Vector3(2,AX,2),17);draw();
 /* ---- who lives here ---- */
 /* OHFER, in the spokes like the spider it is: feet on the wheel, back to the road, and round it goes */
 const OA=2.1,OR=2.55,oh=(t,o)=>{const a=OA+S.th+S.wob;return w(sin(a)*OR,AX-cos(a)*OR,1.1,o)},o0=oh(0,new THREE.Vector3()),mx=new THREE.Vector3(),my=new THREE.Vector3(0,0,1),mz=new THREE.Vector3();
 const spider=K.guest({id:'ohfer',sp:'OHFER',lv:[8,10],scale:1.35,at:()=>{oh(0,o0);return[o0.x,o0.z,o0.y]},yaw:YT-PI/2,stays:1,act:w=>{oh(0,o0);w.post.x=o0.x;w.post.y=o0.y;w.post.z=o0.z;w.act='post';w.t=1}});
 const badger=w(4.6,0,4.7),band=K.guest({id:'band',sp:'OOMPAPAW',lv:[8,10],at:[badger.x,badger.z],yaw:Math.atan2(-sin(YT)*.75-cos(YT)*.66,-cos(YT)*.75+sin(YT)*.66),stays:1,act:(b,dt)=>{/* no wheel, no song: it looks up at the thing and waits */b.still=hum>.12?0:(b.still||0)+dt;if(b.still>1.2&&(b.lk=(b.lk||0)-dt)<0){b.lk=2.2;b.model.play('look')}}});
 function guests(dt){const o=spider.live[0];K.mind(o,0);K.mind(band.live[0]);if(o){const r=o.model.root;if(o.perched&&hypot(o.pos.x-o.post.x,o.pos.z-o.post.z)<.9){oh(0,o0);o.pos.copy(o0);const a=S.th+S.wob+.5;mz.set(-sin(a),cos(a),0);mx.crossVectors(my,mz);m4.makeBasis(mx,my,mz);r.quaternion.setFromRotationMatrix(m4).premultiply(root.quaternion);r.position.copy(o0);o.cling=1;/* head down, it bows. Somebody has to */const up=cos(a)<-.93;if(up&&!o.bowed&&abs(S.vel)>.05){o.bowed=1;o.model.play('bow')}else if(!up)o.bowed=0}else if(o.cling){o.cling=0;r.rotation.set(0,o.yaw,0)}}
  const b=band.live[0],ok=b&&!/fight|flee|calm|lost/.test(b.state)&&hypot(b.pos.x-b.post.x,b.pos.z-b.post.z)<8;hum=damp(hum,abs(S.vel)>.03?clamp(abs(S.vel)/.27,.35,1.7):0,3,dt);song.run(dt,ok?b.pos:null,hum)}
 K.fresh(()=>{S.th=S.vel=S.wob=0;S.sw.fill(0);S.sv.fill(0);S.crew.length=0;song.hush();ride.reset()});
 return{x:X,z:Z,r:13,S,far,update(dt,d){dt=min(dt,.05);if(d>70&&!ride.on){if(S.crew.length)S.crew.length=0;if(d>240)return;/* from the road it is only the wind that moves it */if(d>90&&abs(S.vel)<.001)return}
  turn(dt);swing(dt);ride.update(dt,d);draw();guests(dt);/* the old bulbs come on by themselves as soon as it turns */
  S.lit=damp(S.lit,abs(S.vel)>.05||ride.on?1:0,ride.on||S.go?1.6:.5,dt);const n=G.sky&&G.sky.night||0,k=S.lit*(.75+.25*sin(G.time*13)*(S.lit<.9?1:.15));bulbM.color.setScalar(.42-.22*n+(.6+1.05*n)*k);if(glow&&abs(gk-k*n)>.02){gk=k*n;glow.set({k:gk*.4})}}}};
