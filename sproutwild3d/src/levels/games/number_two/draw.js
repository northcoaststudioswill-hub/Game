/* NUMBER TWO, the picture. Everything is paper: the road is the roll, the people are cardboard on sticks, the weather is cut out too. Only the one who runs is round.
   One sheet of drawings, one instanced mesh for all cards, a second for their shadows. createDraw(G,S,species) -> {on(name,a,b),update(dt,k,beat),draw(),dispose()}
   World: x right, y up, -z ahead. The road is bent in the shaders only; whatever stands on it is put there with roadH(). */
import {THREE,clamp,lerp,damp,rng} from '../../../core/kit.js';import {sp} from '../../../core/data.js';import {airPose} from '../../level-pose.js';
import {makeAtlas} from './art.js';import {LANE,T1,T2,T3} from './course.js';import {F} from './rules.js';
const PI=Math.PI,V3=THREE.Vector3,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},back=x=>{const c=2.2;x=clamp(x,0,1)-1;return 1+(c+1)*x*x*x+c*x*x};
export const SKY=[['#ffd873','#fff3c4','#ffc0a8'],['#ff9fc4','#ffe0e6','#c9a4ff'],['#6fdcc4','#eafff0','#7fb8ff']],ROADW=2.32;
const H=s=>.55*Math.sin(s*.055)+.45*Math.sin(s*.023+1.2);
const HG='float H(float s){return .55*sin(s*.055)+.45*sin(s*.023+1.2);}\nvec3 bend(vec3 w){float d=max(0.,-w.z-2.);w.y-=uB.x*d*d;w.x+=uB.y*d*d;return w;}\n';
/* the paper world, for the game and for its title */
/* one sheet of drawings for the title and the game together */
let AT=null,users=0;const atlas=()=>{users++;return AT=AT||makeAtlas(THREE)},free={dispose(){if(--users<=0&&AT){AT.dispose();AT=null;users=0}}};
export function paperWorld(){const A=atlas(),N=460,trash=[free],keep=x=>{trash.push(x);return x},U={uS:{value:0},uB:{value:new THREE.Vector2(.0009,0)},uT:{value:0},map:{value:A.tex},uCut:{value:-1e4},uEnd:{value:1e4},uTint:{value:new THREE.Color('#ffffff')},uBl:{value:new THREE.Vector4(0,0,.4,.2)},uPull:{value:0},uTear:{value:1e4}};
 const g=keep(new THREE.PlaneGeometry(1,1,2,5));g.translate(0,.5,0);const uv=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),ms=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);g.setAttribute('aU',uv);g.setAttribute('aM',ms);uv.setUsage(THREE.DynamicDrawUsage);ms.setUsage(THREE.DynamicDrawUsage);
 const vs=`attribute vec4 aU,aM;uniform float uS;uniform vec2 uB;varying vec2 v;varying vec4 m;varying float L;varying vec3 W;${HG}
  void main(){v=aU.xy+vec2(uv.x,uv.y)*aU.zw;m=aM;vec3 p=position;float k=p.y*p.y;p.z+=aM.x*k*.35;p.z+=aM.x*(p.x*p.x)*.3;vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vec3 n=normalize(mat3(instanceMatrix)*vec3(0.,-aM.x*.7*p.y,1.));L=.90+.10*n.z*n.z+.06*n.y;
  #ifdef SHADE
   float r=H(uS-w.z),h=max(0.,w.y-r);w.x+=h*.42;w.z-=h*.20;w.y=r+.018;W=vec3(w.x,h,w.z);if(aM.w<.5)w.y=-1e4;
  #endif
   w.xyz=aM.z>.5?w.xyz:bend(w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const mat=keep(new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:vs,fragmentShader:`uniform sampler2D map;uniform vec3 uTint;varying vec2 v;varying vec4 m;varying float L;void main(){vec4 t=texture2D(map,v);if(t.a<.5)discard;vec3 c=t.rgb/max(t.a,.5);if(!gl_FrontFacing&&m.y<.5)c=vec3(.93,.86,.74);c*=L;c=mix(c,uTint,clamp(m.y-1.,0.,1.));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`}));mat.alphaToCoverage=false;
 const sh=keep(new THREE.ShaderMaterial({uniforms:U,defines:{SHADE:1},side:THREE.DoubleSide,transparent:true,depthWrite:false,vertexShader:vs,fragmentShader:`uniform sampler2D map;uniform float uCut,uS,uEnd;varying vec2 v;varying vec4 m;varying vec3 W;void main(){if(texture2D(map,v).a<.5||abs(W.x)>${ROADW.toFixed(2)}||uS-W.z<uCut||uS-W.z>uEnd)discard;gl_FragColor=vec4(.36,.30,.62,.20*(1.-smoothstep(3.,7.,W.y)));}`}));
 const M=new THREE.InstancedMesh(g,mat,N),X=new THREE.InstancedMesh(g,sh,N);X.instanceMatrix=M.instanceMatrix;M.frustumCulled=X.frustumCulled=false;X.renderOrder=2;M.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 const q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),p=new V3(),s=new V3(),m=new THREE.Matrix4();let n=0;
 /* the road: 200 strips of paper. Quilted, a dotted line every six metres, torn or sucked away where it has to be */
 const RL=88,rg=keep(new THREE.PlaneGeometry(1,1,10,200)),rm=keep(new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`uniform float uS,uEnd,uPull,uT;uniform vec2 uB;varying float s,x,sh;${HG}
  void main(){float z=12.-uv.y*${RL}.;x=(uv.x-.5)*${(ROADW*2).toFixed(2)};s=uS-z;vec3 w=vec3(x,H(s),z);float ed=smoothstep(1.75,2.32,abs(x));w.y+=ed*ed*(.10+.09*sin(s*1.1+x));float rip=uPull*sin(s*2.2-uT*30.);w.y+=rip*.13*(1.-ed*.5);sh=rip*.10+cos(s*1.1+x)*ed*.05;/* where it still hangs from the roll */float k=smoothstep(uEnd-2.5,uEnd,s);w.y+=k*k*.9;w=bend(w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`uniform float uCut,uEnd,uT,uTear;uniform vec3 uTint;uniform vec4 uBl;uniform float uS;varying float s,x,sh;float tooth(float a){return abs(fract(a)-.5);}
  void main(){float j=tooth(x*3.1)*.35+tooth(x*7.7+.3)*.12;if(s<uCut+j||s>uEnd||abs(s-uTear)<.0+.001)discard;if(s>uTear-j&&s<uTear+7.)discard;vec3 c=vec3(1.,.995,.98);
   vec2 g=vec2(x*1.48,s*1.48);vec2 a=fract(g+vec2(.5*floor(mod(g.y,2.)),0.))-.5;float d=length(a);float f=max(abs(dFdy(s)),.001);float fade=clamp(1.-f*5.,0.,1.);c-=vec3(.05,.045,.02)*(smoothstep(.20,.24,d)-smoothstep(.27,.33,d))*fade;c+=.02*smoothstep(.22,.0,length(a-vec2(-.05,.06)))*fade;
   float p=abs(mod(s+3.,6.)-3.);float dash=step(.35,fract(x*3.2));float w=max(.035,f*.7);c=mix(c,vec3(.78,.80,.93),(1.-smoothstep(w,w+.03,p))*dash*.95);
   float l=abs(abs(x)-${(LANE/2).toFixed(3)});c=mix(c,vec3(.80,.87,.98),(1.-smoothstep(.02,.05,l))*step(.5,fract(s*.8))*.55);
   c=mix(c,uTint,.05+.10*smoothstep(1.6,2.32,abs(x)));c-=sh;c-=.10*smoothstep(2.20,2.32,abs(x));
   vec2 b=vec2(x-uBl.x,(s-uS-uBl.y));float k=length(b/vec2(uBl.z,uBl.z*.8));c=mix(c,vec3(.55,.52,.80),(1.-smoothstep(.75,1.,k))*uBl.w);if(!gl_FrontFacing)c*=vec3(.90,.88,.95);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`})),road=new THREE.Mesh(rg,rm);road.frustumCulled=false;
 /* the roll, as high as a house */
 const roll=new THREE.Group();{const R=3.3,W=ROADW*2,side=keep(new THREE.ShaderMaterial({uniforms:U,vertexShader:`uniform vec2 uB;varying vec3 o;varying vec3 n;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 uTint;varying vec3 o,n;void main(){float r=length(o.xy);vec3 c;if(abs(o.z)<${(W/2-.01).toFixed(2)}&&r>1.5){float a=atan(o.y,o.x);vec2 g=fract(vec2(a*7.,o.z*1.48))-.5;c=vec3(1.)-vec3(.05,.045,.02)*(smoothstep(.2,.24,length(g))-smoothstep(.27,.33,length(g)));c-=.10*(1.-smoothstep(.02,.05,abs(fract(a*.4775*2.)-.5)*1.))*step(.35,fract(o.z*3.2));}else if(r<1.02){c=vec3(.80,.60,.40);if(r<.86)c=vec3(.62,.42,.30);}else{c=vec3(.99,.985,1.)-.05*step(.6,fract(r*5.+atan(o.y,o.x)/6.2832));}
   c*=.86+.14*smoothstep(-.6,.7,n.y+n.z*.3);c=mix(c,uTint,.07);gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`})),c=new THREE.Mesh(keep(new THREE.CylinderGeometry(R,R,W,40,1)),side);c.geometry.rotateX(PI/2);c.rotation.y=PI/2;const holder=new THREE.Group();holder.add(c);roll.add(holder);roll.c=c;roll.R=R;roll.h=holder}
 /* the sky: two colours of paper, a third underneath, and a far row of clouds */
 const SU={a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},h:{value:.6},t:U.uT,ar:{value:1},sun:{value:new THREE.Vector2(.7,.86)}},sky=new THREE.Mesh(keep(new THREE.PlaneGeometry(2,2)),keep(new THREE.ShaderMaterial({uniforms:SU,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`uniform vec3 a,b,c;uniform float h,t,ar;uniform vec2 sun;varying vec2 v;
  float row(float x,float s){float i=floor(x*s),f=fract(x*s)-.5;float r=.34+.16*sin(i*12.9);return sqrt(max(0.,r*r-f*f))/s;}
  void main(){float y=v.y-h,x=(v.x-.5)*ar;vec3 k=mix(b,a,smoothstep(.0,.42,y));vec2 q=vec2((v.x-sun.x)*ar,v.y-sun.y);float d=length(q),ra=sin(atan(q.y,q.x)*9.+t*.25);k=mix(k,b,.30*smoothstep(-.02,.02,ra)*(1.-smoothstep(.1,.75,d)));k=mix(k,b,1.-smoothstep(.108,.110,d));k=mix(k,vec3(1.,.97,.80),1.-smoothstep(.088,.090,d));
   float w=min(1.,ar+.4);float e1=.018+row(x/w+t*.002+3.,7.)*w*.55;if(y<e1)k=mix(b,vec3(1.),.55);float e2=-.012+row(x/w-t*.003+7.3,5.)*w*.5;if(y<e2)k=mix(c,vec3(1.),.72);if(y<-.01)k=mix(mix(c,vec3(1.),.72),mix(c,b,.35),smoothstep(-.02,-.40,y));gl_FragColor=vec4(k,1.);
   #include <colorspace_fragment>
  }`})));sky.frustumCulled=false;sky.renderOrder=-10;
 const C=[0,1,2].map(i=>SKY[i].map(c=>new THREE.Color(c)));
 const w={A,U,M,X,road,roll,sky,SU,H,begin(){n=0},
  /* put(name,x,y,z,{ry,rx,rz,s,sx,sy,curl,flip,tint,shade,flat,mid}) : feet at x y z */
  put(name,x,y,z,o){const c=A.sp[name];if(!c||n>=N)return;const k=o&&o.s||1,W=c.w*k*(o&&o.sx||1),Hh=c.h*k*(o&&o.sy||1);if(o)e.set(o.rx||0,o.ry||0,o.rz||0);else e.set(0,0,0);q.setFromEuler(e);p.set(x,y,z);if(o&&o.mid){s.set(0,-Hh/2,0).applyQuaternion(q);p.add(s)}s.set(W*(o&&o.flip?-1:1),Hh,W);m.compose(p,q,s);M.setMatrixAt(n,m);uv.setXYZW(n,c.u[0],c.u[1],c.u[2],c.u[3]);ms.setXYZW(n,o&&o.curl||0,o&&o.both?1:o&&o.tint?1+o.tint:o&&o.flip?1:0,o&&o.flat?1:0,o&&o.shade===0?0:1);n++},
  end(){M.count=X.count=n;M.instanceMatrix.needsUpdate=uv.needsUpdate=ms.needsUpdate=true},
  mood(f){const i=Math.min(1,Math.floor(f)),k=f-i,a=C[i],b=C[i+1];for(let j=0;j<3;j++)[SU.a,SU.b,SU.c][j].value.copy(a[j]).lerp(b[j],k);U.uTint.value.copy(SU.a.value)},
  add(s){s.add(sky,road,roll,M,X)},dispose(){M.dispose();X.dispose();for(const x of trash)x.dispose()}};w.mood(0);return w}
export function createDraw(G,S,species){const scene=new THREE.Scene(),P=paperWorld(),U=P.U,spec=sp(species),rnd=rng(31),put=P.put;P.add(scene);
 scene.add(new THREE.HemisphereLight('#ffffff','#ffd8c8',2.3));const sun=new THREE.DirectionalLight('#fff6e0',2.2);sun.position.set(-4,9,7);scene.add(sun);
 /* the one you are. All get nearly the same size: a big one is a little bigger */
 const c=G.creatures.make(species,{parent:scene}),R=c.root,wide=c.radius/c.height,big=spec.h>1.5,want=Math.min(big?1.75:1.30,.74/wide),kk=want/c.height;c.mesh.castShadow=false;R.rotation.order='YXZ';const motes=G.creatures.motes,home=motes.mesh.parent;scene.add(motes.mesh);const pose=airPose(c),B={};for(const b of c.mesh.skeleton.bones)B[b.name]=b;const quad=!!B.legFL,qE=new THREE.Quaternion(),eE=new THREE.Euler(),twist=(b,x,y,z)=>{if(b)b.quaternion.multiply(qE.setFromEuler(eE.set(x,y,z)))};
 /* a thin felt pen line round it: half of them are as pale as the paper */
 const oW={value:.011/Math.sqrt(Math.max(.6,spec.h))},oM=new THREE.MeshBasicMaterial({color:'#8a4a78',side:THREE.BackSide,toneMapped:false});oM.onBeforeCompile=s=>{s.uniforms.oW=oW;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float oW;').replace('#include <begin_vertex>','vec3 transformed=position+normal*oW;')};const ol=new THREE.SkinnedMesh(c.mesh.geometry,oM);ol.bind(c.mesh.skeleton,c.mesh.bindMatrix);ol.frustumCulled=false;ol.scale.copy(c.mesh.scale);{const a=c.mesh.geometry.attributes.color;let q=0,n=0;if(a)for(let i=0;i<a.count;i+=7){q+=a.getX(i)*.35+a.getY(i)*.5+a.getZ(i)*.15;n++}ol.visible=n&&q/n>.42}R.add(ol);
 const cam=new THREE.PerspectiveCamera(60,1,.1,260),parts=[],says=[];for(let i=0;i<90;i++)parts.push({t:9,l:1,x:0,y:0,s:0,vx:0,vy:0,vs:0,k:'puff0',r:0,vr:0,a:1,g:0,grow:1});let pi=0,flung=[];
 const D={scene,cam,P,creature:c,want,sfx:null,shake:0,s:S.s,x:0,y:0,sq:0,yaw:PI,cy:0,k:0,door:0,sign:0,stall:0,mood:0,hud:null,run:0};let sv=0,t=0,pit=0,rol=0,cx=0,cyw=PI,cd=0,ch=0,ct=0,fov=60,first=true,gulp=0,ox=0,burst=0,tEnd=0,pawT=-1,wasS=0,endR=1e4,fallRoad=0,tw=0,swell=0,aim=0;
 const BG=[];for(let i=0;i<30;i++){const L=i%2?1:-1,near=i%3===0;BG.push({k:i%9===4?'ship':i%9===7?'soap':i%9===2?'brush':'cloud'+i%3,s:i/30*170,x:L*(near?7+rnd()*5:13+rnd()*20),y:near?-5.5-rnd()*3:-7-rnd()*3,f:rnd()<.5,z:.75+rnd()*.7,p:rnd()*6})}
 for(let i=0;i<9;i++)BG.push({k:'bubble',s:rnd()*170,x:(rnd()<.5?-1:1)*(4+rnd()*8),y:1+rnd()*6,f:false,z:.4+rnd()*.8,p:rnd()*6,b:1});
 const emit=(k,x,y,s,vx,vy,vs,l,a,grow=1,g=0)=>{const q=parts[pi=(pi+1)%parts.length];q.k=k;q.x=x;q.y=y;q.s=s;q.vx=vx;q.vy=vy;q.vs=vs;q.l=l;q.t=0;q.a=a;q.grow=grow;q.g=g;q.r=rnd()*6;q.vr=(rnd()-.5)*5};
 const puffs=(n,x,y,s,k=1,vs=0)=>{for(let i=0;i<n;i++){const a=rnd()*6.28,v=(1+rnd()*2.4)*k;emit('puff'+(rnd()*3|0),x+Math.cos(a)*.15,y+rnd()*.2,s,Math.cos(a)*v,.5+rnd()*1.6*k,vs+Math.sin(a)*v*.6,.55+rnd()*.5,(.34+rnd()*.34)*k,2.1)}},bits=(n,x,y,s,v=5,k='bit')=>{for(let i=0;i<n;i++){const a=rnd()*6.28;emit(k,x,y,s,Math.cos(a)*v*rnd(),2+rnd()*v,Math.sin(a)*v*rnd(),.7+rnd()*.4,.22+rnd()*.3,1,9)}};
 const speak=(i,x,y,s,l=1.1,o={})=>{says.push({i,x,y,s,l,t:0,...o});if(says.length>4)says.shift()},voice=(...n)=>{D.sfx&&D.sfx(...n)};
 let lastSay=-9;const LN={man:[5,10],lady:[5,4],reader:[9,11],mama:[6,7],q:[8,7,5,9],pram:[],duck:[],louie:[],log:[],lead:[]};
 const who=it=>it.k==='q'?['reader','lady','man','mama','sprout','lady','man','sprout2','reader'][(it.qi*5+it.g)%9]:it.a||(it.k==='louie'?'louie':it.k);
 D.on=(n,a,b)=>{const it=n==='gas'||n==='bonk'||n==='past'?S.items[a]:null;
  if(it&&n==='gas')it.why=b;if(n==='side'){sv+=2.4;rol=-a*.32;emit('puffw',S.x-a*.3,.05,S.s-.2,-a*2,.6,2,.3,.4,1.5)}
  else if(n==='edge'){sv-=4;rol=.4;bits(3,S.x-.5,.1,S.s,2)}
  else if(n==='jump'){sv+=6.5;if(a%3===0){puffs(3,S.x,.3,S.s-.3,.7);voice('toot',.5)}}
  else if(n==='land'){sv-=6;for(const s of[-1,1])emit('puffw',S.x+s*.3,.02,S.s,s*2.4,.5,3,.32,.45,1.5)}
  else if(n==='slide'){sv-=5;for(let i=0;i<4;i++)emit('puffw',S.x+(rnd()-.5)*.6,.02,S.s,(rnd()-.5)*3,.6+rnd(),4,.35,.4,1.6)}
  else if(n==='phew'){sv+=5;puffs(7,S.x+(S.items[b].x-S.x)*.45,.5,S.s,.8,S.v*.6);D.pop=1}
  else if(n==='gas'){if(b!==1&&b!==2)puffs(2,it.x,.7,it.s,.7);const L=LN[it.k]||[];if(L.length&&t-lastSay>(b===2?.55:.5)&&(b===1||rnd()<.6)){lastSay=t;const l=L[it.k==='q'?(it.qi+it.g)%4:rnd()*L.length|0];speak(l,it.x*.7,2.05,it.s,1.15,{sv:S.v*.55})}if(who(it)==='sheet'){bits(14,0,1.4,it.s,7)}}
  else if(n==='beans'){sv+=9;puffs(12,S.x,.5,S.s-.4,1.4,2);bits(6,S.x,1,S.s,5,'dot');D.shake=.35}
  else if(n==='bonk'){sv-=12;D.shake=.5;bits(10,S.x,1,S.s+.4,6);puffs(2,S.x,.2,S.s-.3,.5);it.vx=(it.x-S.x>.1?1:it.x-S.x<-.1?-1:rnd()<.5?1:-1)*(3+rnd()*4);it.vy=8+rnd()*3;it.vr=(rnd()-.5)*14;const L=LN[it.k]||[];if(L.length)speak(it.k==='mama'?4:4,it.x*.6,2.1,it.s+2,1)}
  else if(n==='letter'){sv+=5;bits(10,S.x,1.1,S.s+.5,6,'dot')}
  else if(n==='drop'){puffs(2,S.x,.3,S.s,.6);for(let i=0;i<5;i++)emit('puffw',S.x+(rnd()-.5),-.4,S.s,(rnd()-.5)*3,1,3,.5,.7,1.6)}
  else if(n==='back'){sv+=9;puffs(8,S.x,-.2,S.s-.2,1.1,4)}
  else if(n==='knock'){D.shake=.3;sv-=9;bits(4,S.x,1,S.s+.8,3)}
  else if(n==='open'){D.sign=a;D.openT=0;speak(a===1?0:2,.1,2.6,(a===1?T1:T2)-.35,a===1?1.05:.8,{fix:1,big:1})}
  else if(n==='blast'){sv+=12;for(let i=0;i<14;i++){const e=i%2?1:-1;emit('puff'+i%3,e*.15,.35,S.s-.3,e*(2+rnd()*6),rnd()*1.2,-rnd()*2,.35+rnd()*.25,.26+rnd()*.22,2)}D.shake=.6}
  else if(n==='fell'){D.stall=.0001;D.shake=.45;speak(1,.55,2.5,T1+1.8,.9,{fix:1})}
  else if(n==='over'){sv+=6}
  else if(n==='hand')D.hand=.0001;
  else if(n==='yoink'){sv-=8;D.shake=.35;for(let i=0;i<8;i++)emit('puffw',(rnd()-.5)*3,.1,S.s+i*.5,(rnd()-.5)*3,1.5,-3,.5,.6,1.6)}
  else if(n==='rip'){speak(3,.1,2.6,T2-.35,.8,{fix:1,big:1});U.uTear.value=S.s-3.6;D.shake=.3;bits(16,0,.2,S.s-3,5)}
  else if(n==='air'){U.uCut.value=1e5;D.roll0=0}
  else if(n==='fall'){sv+=6}
  else if(n==='newroad'){U.uCut.value=-1e4;U.uTear.value=1e4;D.mood=2;fallRoad=1;D.cy2=1;endR=S.s+3}
  else if(n==='boing'){sv-=13;for(let i=0;i<8;i++)emit('puffw',(rnd()-.5)*1.5,.05,S.s,(rnd()-.5)*6,1.2,(rnd()-.5)*5,.5,.6,1.7)}
  else if(n==='past'){if(it.k==='q'&&it.qi===2&&!it.st&&t-lastSay>1.2){lastSay=t;speak(rnd()<.6?8:4,it.x*.7,2.05,it.s+3,1.1,{sv:S.v*.5})}}
  else if(n==='row')D.shake=Math.max(D.shake,.15);
  else if(n==='slam'){D.shake=.5;tEnd=.0001;for(let i=0;i<6;i++)emit('puffw',(rnd()-.5)*2,.1,T3-.2,(rnd()-.5)*4,1,-3,.5,.6,1.6)}
  else if(n==='relief')swell=1.7;else if(n==='aah'){for(let i=0;i<7;i++)emit('puff'+i%3,(rnd()-.5)*.4,2.3,T3-.1,(rnd()-.5)*1.4,1.2+rnd()*1.6,-1.2-rnd(),1.4+rnd()*.6,.5+rnd()*.3,2)}
  else if(n==='gone')D.shake=.25;else if(n==='paw')pawT=0;else if(n==='tube')D.tubeT=0;else if(n==='ask')D.askT=0};
 const pp=new V3(),look=new V3(),tmp=new V3();
 D.update=(dt,a,beat)=>{t+=dt;U.uT.value=t;const s=D.s=S.s,x=D.x=S.x,h=H(s),bt=Math.max(0,1-(beat%1)*2.2),run=S.mode==='run'||S.mode==='fly',scn=S.mode==='scene'?S.scene:S.mode==='done'?'end':'',tall=innerHeight>innerWidth;U.uS.value=s;D.run+=dt;
  P.mood(damp(D.mood,S.part,1.6,dt)*0+(D.mood=damp(D.mood,S.part,S.part===2?3:1.5,dt)));U.uB.value.set(.0009,.0021*Math.sin(s*.013)*(scn==='end'||s>T3-60?1-ss(T3-70,T3-46,s):1));U.uPull.value=damp(U.uPull.value,S.pull,10,dt);
  if(scn==='end')U.uCut.value=S.cut>0?lerp(T3-9,T3+.9,Math.pow(S.cut,1.6)):-1e4;
  /* the roll: it runs on ahead, laying the road */
  const far=S.mode==='scene'&&S.scene==='start'?5+41*Math.pow(clamp(S.st/1.45,0,1),2.2):46;let re=s+far;if(S.s<T1)re=Math.min(re,1e4);if(fallRoad){endR=Math.min(s+46,endR+dt*62);re=endR;if(endR>=s+45.9)fallRoad=0}const lastR=T3+3.2;let rollOn=1;if(re>lastR){re=lastR;rollOn=0}U.uEnd.value=re;{const z=s-re,d=Math.max(0,-z-2),R=P.roll.R,sm=rollOn?1:Math.max(.0,1-(s+46-lastR)/9),k=.62+.38*Math.abs(Math.sin(s*.12));P.roll.visible=sm>.02&&!(scn==='two'&&S.st>3.3&&!S.new);P.roll.position.set(U.uB.value.y*d*d,H(re)+R*sm+.25*Math.max(0,Math.sin(s*.35))-U.uB.value.x*d*d+(rollOn?0:(1-sm)*9),z-.4);P.roll.scale.setScalar(Math.max(.01,sm));P.roll.rotation.y=Math.sin(s*.05)*.10;P.roll.h.rotation.x=-re/R}
  /* ---- the body ---- */
  sv+=(-330*D.sq-15*sv)*dt;D.sq=clamp(D.sq+sv*dt,-.46,.42);rol=damp(rol,0,9,dt);const fly=S.mode==='fly',air=S.y>.02&&!fly,sit=S.mode==='sit',sl=S.slide>0&&S.mode==='run',ride=scn==='two'&&S.st>.5&&S.st<2.25,wait=(scn==='one'&&S.st<1.72)||(scn==='two'&&S.st>=2.25&&S.st<4.35),fall=scn==='two'&&S.st>=4.35||S.mode==='drop';
  let sy=1+D.sq+(air?clamp(Math.abs(S.vy)*.006,0,.08):0),gone=scn==='end'&&S.st>.06;let yw=PI,p=0,rz=rol,up=0,bx=0;
  if(scn==='start'){gulp=Math.max(0,Math.sin(S.st*20))*ss(0,.2,S.st)*(1-ss(.7,.9,S.st));sy+=gulp*.10;bx=.05*Math.sin(t*44)*ss(.1,.3,S.st)*(1-ss(.8,1,S.st));rz=.09*Math.sin(t*22)*ss(.1,.3,S.st)*(1-ss(.8,1,S.st));if(c.play&&!D.hushed){D.hushed=1;c.play('hush')}}
  if(fly){p=1.15;up=.1;rz+=.16*Math.sin(t*9);sy*=1.06}else if(sl){p=-.95;up=-.04}else if(sit){p=-.62*Math.min(1,S.sitT*9)*(1-ss(.52,.7,S.sitT));rz+=.2*Math.sin(S.sitT*22)*(1-S.sitT)}else if(air)p=clamp(-S.vy*.028,-.35,.34);else if(ride){p=-.75;up=.02;rz=.14*Math.sin(t*23)}else if(wait){bx=.10*Math.sin(t*13);rz=.10*Math.sin(t*13);up=.07*Math.abs(Math.sin(t*13))}
  if(fall){p=.35;rz=.5*Math.sin(t*8);if(S.mode==='drop')up=-3.4*Math.sin(clamp(S.dropT/.85,0,1)*PI)}
  if(S.lane===3&&S.mode==='run'){/* he has not looked down yet */if(S.voidT>1.35){yw=PI+.0;p=.5*ss(1.35,1.5,S.voidT);bx=.05*Math.sin(t*46)}}
  if(scn==='two'&&S.st>3.45&&S.st<4.35){p=.45*ss(3.5,3.62,S.st)*(1-ss(3.75,3.85,S.st));yw=PI+(PI-.35)*ss(3.75,3.9,S.st);bx=0;up=0;rz=0}
  pit=damp(pit,p,sl||sit||fly?24:16,dt);D.yaw+=(yw-D.yaw)*(1-Math.exp(-18*dt));const dir=scn==='two'&&S.st>3.7?1:1;
  /* it holds it in: the hips go left and right with the tune */
  const hold=clamp(.35+s/T3*.75,0,1),wag=run&&!air&&!fly&&!sl?1:0;tw+=dt*(6+S.v*.62);const hip=wag*hold*Math.sin(tw)*.13;
  R.visible=!gone;const hh=fly?want*.42:0,q=kk;eE.set(pit,D.yaw,0);R.scale.set(q/Math.sqrt(sy)*(1+gulp*.12),q*sy,q/Math.sqrt(sy)*(1+gulp*.12));tmp.set(0,hh,0);
  /* pitch about the hips, seen from behind: forward is -z */
  const pv=fly||sl||sit||ride?want*.32:0,sp1=Math.sin(pit),cp=Math.cos(pit);const Y=h+S.y+up+want*0+(pv-pv*cp),Z=pv*sp1;R.position.set(x+bx+hip*.25,Math.max(Y,h+(fall?-99:-.05)),Z);R.rotation.set(pit*(Math.cos(D.yaw)<0?1:1),D.yaw,rz*(Math.cos(D.yaw)<0?-1:1)+hip,'YXZ');
  c.setMove(sit||wait||scn==='start'||ride||sl?0:run?Math.min(S.v,15)*.62*c.height/want:0,air||fly||fall?{air:1}:undefined);c.update(dt);pose.update(dt,air&&!sl,S.vy,false,fly);
  if(!quad){const g=(run&&!fly&&!air&&!sl?1:wait?1:ride?.0:0)*hold;if(g>.05){twist(B.armL,.95*g,0,-.25*g);twist(B.armR,.95*g,0,.25*g)}if(sl||sit||ride){twist(B.legL,-1.0,0,0);twist(B.legR,-1.0,0,0)}}else if(sl||ride){twist(B.legFL,-.7,0,0);twist(B.legFR,-.7,0,0)}
  if(fly&&rnd()<dt*55){const e=rnd()<.5?-1:1;emit('puff'+(rnd()*3|0),x+e*.12,S.y-.05,s-.75,e*(1+rnd()*3.2),-.3+rnd()*.8,S.v*.45,.5+rnd()*.3,.17+rnd()*.16,2.3)};
  if(ride&&rnd()<dt*30)emit('bit',x+(rnd()-.5)*3,.1,s-1+rnd(),(rnd()-.5)*3,2+rnd()*2,-2,.5,.8,1,8);
  if(run&&!air&&!fly&&S.part>0&&rnd()<dt*1.1){emit('puff0',x,.4,s-.3,(rnd()-.5),.5,3,.45,.2,1.8);voice('peep')}
  U.uBl.value.set(x+.12,.1,want*wide*1.5*(1+.05*S.y),R.visible&&S.lane<3&&S.mode!=='drop'?clamp(.42-.10*S.y,.1,.42):0);
  if(c.play&&S.mode==='sit'&&S.sitT<dt*2)c.play('hurt');
  /* ---- everything of cardboard ---- */
  P.begin();
  for(const b of BG){const w=170,q=((b.s-s*(b.b?1:.8))%w+w)%w-14,z=-q;if(z>9)continue;const yy=b.b?b.y+Math.sin(t*1.3+b.p)*.5:b.y+Math.sin(t*.7+b.p)*.3,fade=1;put(b.k,b.x*(1+Math.max(0,q)*.012),yy,z,{s:b.z*(b.k==='brush'?1.5:1)*fade,flip:b.f,rz:b.k==='brush'?.3:Math.sin(t*.8+b.p)*.04,shade:0,ry:b.x>0?-.18:.18})}
  const suck=scn==='end'&&S.cut>0?S.cut:0;
  for(const it of S.items){const z=s-it.s;if(!it.up||z<-60||z>9)continue;const k=who(it),pop=it.k==='letter'?1:back(clamp((T3,(46-(it.s-s))/5.2),0,1)),fl=(1-pop)*1.5;
   if(k==='bean'){if(!it.st)for(const l of it.lanes)put('bean',(l-1)*LANE,h2(it.s)+.18+.12*Math.abs(Math.sin(t*5+l)),z,{s:1.12*Math.max(.01,pop),ry:Math.sin(t*4+l)*.5,both:1});continue}
   if(k==='letter'){if(!it.st)put('L'+it.o.n,it.x,h2(it.s)+it.o.y+.12*Math.sin(t*4),z,{s:1,ry:Math.sin(t*2.6)*.6,both:1});continue}
   if(it.a==='sheet'){if(!it.st)put('sheet',0,h2(it.s),z,{rx:-fl});else{const q=it.t;for(const e of[-1,1])put(e<0?'sheetL':'sheetR',e*(1.05+q*5),h2(it.s)+q*2-q*q*6,z,{rz:-e*q*5,ry:e*q*3,both:1})}continue}
   if(it.a==='sign'){put('sign',it.x+LANE*1.75*(it.x<=0?1:-1),h2(it.s),z,{rx:-fl});continue}
   const wd=it.lanes.length===2&&it.k!=='duck'&&it.k!=='lead'&&it.k!=='log'?it.lanes:it.k==='louie'&&it.lanes.length===3?it.lanes:null,xs=wd?wd.map(l=>(l-1)*LANE):[it.x];
   xs.forEach((X0,j)=>{let y=h2(it.s),rx=-fl,rz=0,ry=0,X=X0,zz=z,nm=k,cu=0,sx=1,sc=k==='man'||k==='lady'||k==='reader'||k==='mama'?.97:1,both=0;const ph=it.phase*6+j;if(k==='duck'&&it.lanes[0]+it.lanes[1]===3)ry=0;
    if(it.k==='pram'&&!it.st)rz=.05*Math.sin(t*30);if(!it.st&&pop>.99){/* they rock with the polka */rz+=.055*Math.sin(beat*PI+ph*.0+j)*(k==='log'||k==='lead'?.25:1);y+=.05*bt*(k==='lead'?0:1)}
    if(it.st==='gas'){nm=k+'_g';const d=it.t,u=Math.min(1,d/.30),fa=1.52*(u<1?u*u*(1+.0):1)-.09*Math.sin(clamp((d-.30)/.22,0,1)*PI);if(k==='louie'||k==='pram'){rx=0;y+=Math.abs(Math.sin(it.t*13))*.28*Math.max(0,1-it.t);rz=.12*Math.sin(it.t*30)*Math.max(0,1-it.t)}else{rx=-fa;ry=(j?1:-1)*.12*u;cu=.5*Math.sin(u*PI);y+=.03}if(it.why!==2)zz-=(it.why?5.2:3)*(1-Math.exp(-it.t*4.5))}
    else if(it.st==='hit'){nm=A2(k)?k+'_g':k;const q=it.t;X+=(it.vx||4)*q+(j?1.5:0);y+=(it.vy||8)*q-9*q*q;zz-=9*q;rz=(it.vr||8)*q;both=1;if(q>2.2)return}
    if(suck&&it.s>s-60){const e=clamp(suck*1.5-(T3-it.s)/40,0,1),f=e*e;zz=lerp(zz,s-T3+.0,f);X=lerp(X,0,f);sc*=1-.9*ss(.75,1,e);if(e>=1)return;rz+=f*4;y+=.05}
    put(nm,X,y,zz,{rx,ry,rz,curl:cu,s:sc*Math.max(.02,pop>.3?1:pop*3.3),both,shade:it.st==='hit'&&it.t>1?0:1})})}
  /* the small rooms */
  room(1,T1,s);room(2,T2,s);room(3,T3,s);
  for(const q of parts){if((q.t+=dt)>q.l)continue;q.x+=q.vx*dt;q.y+=q.vy*dt;q.s+=q.vs*dt;q.vx*=1-2.2*dt;q.vs*=1-1.5*dt;if(q.g)q.vy-=q.g*dt;else q.vy*=1-1.5*dt;q.r+=q.vr*dt;const u=q.t/q.l,z=s-q.s;const nr=1-ss(.9,3.4,z);if(nr<.02)continue;put(q.k,q.x,h2(q.s)+q.y,z,{mid:1,s:q.a*(1+(q.grow-1)*Math.min(1,u*1.6))*(u>.65?1-(u-.65)/.35:1)*2*nr,rz:q.r,shade:q.g?1:0,both:1})}
  if(R.visible&&!gone&&D.sayOn!==0)for(let i=says.length-1;i>=0;i--){const q=says[i];q.t+=dt;if(q.t>q.l){says.splice(i,1);continue}if(!q.fix)q.s+=(q.sv||0)*dt;const z=q.fix?s-q.s+.35:Math.min(s-q.s,1.2),e=back(q.t/.14)*(q.t>q.l-.1?(q.l-q.t)/.1:1),lim=D.half?Math.max(0,D.half(z)-(P.A.sp['say'+q.i].w*.5+.1)):9;put('say'+q.i,clamp(q.x,(D.L?D.L.tx:0)-lim,(D.L?D.L.tx:0)+lim),h2(s-z)+q.y+.15*Math.min(1,q.t),z,{s:Math.max(.01,e)*(q.big?1.12:.92),shade:0,rz:.03*Math.sin(q.t*7)})}
  /* what fell off his sign: at the top, with holes in it */
  P.end();
  /* ---- the camera ---- */
  D.shake=Math.max(0,D.shake-dt*1.9);const still=G.shell&&G.shell.still;let yaw=0,dist=tall?6.7:4.9,ht=tall?3.2:2.35,tx=x*.62,ty=tall?.95:.85,tz=-6,fv=tall?63:46;
  if(scn==='start'){const u=ss(.55,1.35,S.st);yaw=PI*(1-u);dist=lerp(tall?3.6:3.4,dist,u);ht=lerp(1.0,ht,u);ty=lerp(want*.62,ty,u);tz=lerp(0,-6,u);if(still&&u<1){}}
  if(fly){fv+=still?2:11;dist-=.9;ht-=.5}
  if(ride){fv+=still?2:9}
  if(scn==='one'||scn==='two'&&S.st>2.25&&S.st<4.35){const o=scn==='one'?ss(0,.35,S.st)*(1-ss(1.75,2,S.st)):ss(2.25,2.6,S.st);dist=lerp(dist,tall?6.2:5.6,o);ht=lerp(ht,2.0,o);tx=0;ty=lerp(ty,tall?1.75:1.65,o);tz=lerp(tz,-1.4,o)}
  if(scn==='two'&&S.st>=4.35){ht=3.4;ty=1+Math.min(0,S.y)*.4}
  if(gone){const o=ss(.0,.9,S.st);tx=0;dist=lerp(6.2,tall?8.3:6.6,o);ht=lerp(ht,2.1,o);ty=lerp(1.6,tall?1.95:1.85,o);tz=lerp(-3,-.8,o)}
  const snap=first||S.new&&!D.jumped;if(S.new)D.jumped=1;const f=snap?1:1-Math.exp(-(gone||scn==='one'||scn==='two'?6:9)*dt);const L=D.L=D.L||{yaw,dist,ht,tx,ty,tz,fv,h};for(const[k,v]of[['yaw',yaw],['dist',dist],['ht',ht],['tx',tx],['ty',ty],['tz',tz],['fv',fv]])L[k]+=(v-L[k])*(scn==='start'?1:f);L.h=snap?h:damp(L.h,h+(fly?.4:0),7,dt);if(scn==='two'&&S.st>=4.35&&!S.new)L.h=h+S.y*.55;
  first=false};
 const A2=k=>!!P.A.sp[k+'_g'],h2=s=>H(s);
 function room(n,T,s){const z=s-T;if(z<-52||z>8)return;const h=H(T),pop=back(clamp((50-(T-s))/6,0,1)),q={rx:-(1-pop)*1.5};let fallK=0,flip=0;
  if(n===1&&D.stall){D.stall+=1/60;fallK=1}
  const te=n===3&&tEnd?S.st:0,sw=te>1&&te<2.75?1+.045*Math.sin(te*34)*(1-ss(2.5,2.75,te))+.07*ss(1,1.3,te)*(1-ss(2.45,2.7,te)):1,fz=te>3.25&&te<4.75?.05*Math.sin(te*38):0,dropY=0;
  if(n===1&&fallK){const u=Math.min(1,(S.scene==='one'&&S.mode==='scene'?Math.max(0,S.st-1.55):9)/.34),r=1.5*u*u;put('marcus',.62,h,z-1.7,{});put('stall',0,h+.05,z,{rx:-r});return}
  const y=h+dropY;put('stall',0,y,z,{rx:q.rx,rz:fz,sx:sw,sy:2-sw});if(pop<.95)return;
  const op=n===1?(S.scene==='one'&&S.mode==='scene'?ss(.38,.5,S.st)*(1-ss(1.3,1.45,S.st))*1.05:0):n===2?(S.scene==='two'&&S.mode==='scene'?ss(2.45,2.58,S.st)*1.05:0):s>T3-26&&!tEnd?ss(T3-26,T3-16,s)*1.45:tEnd?1.45*(1-ss(.0,.10,S.st)):0;
  if(n===3){put('back',0,y+.05,z+.03,{});if(op>.05)put('bowl',0,y+.02,z+.05,{s:1.05})}
  else if(op>.05)put(n===1?'hMarcus':'hDerek',.52,y+1.30,z+.06,{s:1.05,rz:.12+.05*Math.sin(t*9)});
  put(n===3&&!tEnd?'door2':'door',-.92+Math.cos(op)*.92,y+.03,z+.12+Math.sin(op)*.92,{ry:-op,both:1,sx:sw,rz:fz});
  if(n===2&&D.hand&&S.scene==='two'&&S.mode==='scene'&&S.st<2.5){const w=S.st,r=ss(.05,.32,w)*(1-ss(2.3,2.5,w)),pl=w>.55?.45+.45*Math.sin(w*24):0;put('hand',0,y+.10,z+.2+2.1*r-pl*.9,{s:2.1,rx:-PI/2+.06,rz:PI/2,mid:1,both:1})}
  if(n===3&&tEnd){if(pawT>=0){pawT+=1/60;const w=S.st-5.15,out=ss(0,.22,w)*(1-ss(2.05,2.3,w)),pat=w>.25&&w<.6||w>.75&&w<1?Math.abs(Math.sin(w*26))*.12:0;put('paw',.55-.35*out+.25*Math.sin(w*6),y-.02+pat-(1-out)*.5,z+.25+.35*out,{s:1.15});
    if(D.tubeT!==undefined){const u=S.st-5.75,yy=Math.max(.0,2.6-13*u*u),b2=u>.45?Math.abs(Math.sin((u-.45)*9))*.35*Math.max(0,1-(u-.45)*2):0;put('tube',-.35+Math.min(.25,u*.2),y+yy+b2+.32,z+.75,{s:1.1,mid:1,rz:yy>0?u*7:.0})}
    if(D.askT!==undefined){const u=S.st-6.1;put('ask',.95,y+2.5+.05*Math.sin(t*5),z+.5,{s:back(u/.16)*1.15,shade:0})}}}}
 const cc=new THREE.Color();
 D.half=z=>Math.tan(cam.fov*PI/360)*cam.aspect*Math.max(1,(D.L?D.L.dist:7)-z);
 D.draw=()=>{const Rr=G.renderer,L=D.L;if(!L)return;const W=innerWidth,Hh=innerHeight,still=G.shell&&G.shell.still,k=D.shake*D.shake*(still?.2:1);cam.aspect=W/Hh;cam.fov=L.fv;const cy=Math.cos(L.yaw),sy=Math.sin(L.yaw);pp.set(L.tx+sy*L.dist+.25*k*Math.sin(t*61),L.h+L.ht+.3*k*Math.sin(t*73),cy*L.dist);look.set(L.tx*(1-Math.abs(sy)),L.h+L.ty,L.tz*cy);cam.position.copy(pp);cam.up.set(.03*k*Math.sin(t*47)+U.uB.value.y*(still?0:12),1,0).normalize();cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  tmp.set(0,cam.position.y,-400).project(cam);P.SU.h.value=tmp.y*.5+.5-.02;P.SU.ar.value=W/Hh;P.SU.sun.value.set(W<Hh?.74:.80,W<Hh?.80:.78);
  const tm=Rr.toneMapping,ac=Rr.autoClear,al=Rr.getClearAlpha();Rr.getClearColor(cc);Rr.toneMapping=THREE.NoToneMapping;Rr.autoClear=true;Rr.setRenderTarget(null);Rr.setClearColor(0xfff3c4,1);Rr.render(scene,cam);Rr.toneMapping=tm;Rr.autoClear=ac;Rr.setClearColor(cc,al)};
 D.dispose=()=>{home&&home.add(motes.mesh);R.remove(ol);ol.skeleton=null;oM.dispose();c.dispose();P.dispose()};return D}
