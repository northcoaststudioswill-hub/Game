/* PYTHORN: the moving hill. The design is docs/GUARDIANS.md, what K can do is at the top of guardian-kit.js.
   Three things carry all of it, and none of them costs anything while nothing happens:
     HILL   one strip of earth that heaves up over the head, lies down behind the body and stays as a furrow. One mesh. The line it leaves (stations every DS metres) is also the line the body follows
     WORM   bends the big model along that line, under the ground and out of it again in hoops. It works at the last moment before drawing, so whoever else moves the model need not know
     train  more wagons behind the model's own, for when it lies round you. It never stopped growing */
import {THREE,part,merge,toon,ball,box,cone,cyl,tor,clamp,angDiff} from '../core/kit.js';
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const DS=.65,N=300,M=11,DEEP=2.2,SOIL='#8a6238',LIGHT='#c89058';
/* ---- the strip of earth ---- */
const soilMat=()=>{const m=toon({flatShading:true}),u={S:{value:0},g:{value:0},t:{value:0},len:{value:9}};m.onBeforeCompile=s=>{s.uniforms.uS=u.S;s.uniforms.uG=u.g;s.uniforms.uT=u.t;s.uniforms.uL=u.len;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 gl;varying vec2 vGl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGl=gl;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vGl;uniform float uS,uG,uT,uL;').replace('#include <emissivemap_fragment>','float gk=vGl.x*uG*smoothstep(uL,uL+5.,uS-vGl.y)*(.72+.28*sin(vGl.y*.9-uT*2.2));totalEmissiveRadiance+=vec3(1.,.55,.15)*gk*gk*.95+vec3(.4,.2,.04)*gk*.25;')};m.customProgramCacheKey=()=>'pythorn soil';m.u=u;return m};
function Hill(K){const X=new Float32Array(N),Z=new Float32Array(N),Y=new Float32Array(N),W=new Float32Array(N),A=new Float32Array(N),GY=new Float32Array(N*M),RN=new Float32Array(N*M),C=new THREE.Color();
 const H={S:0,x:0,z:0,yaw:0,n:0,base:0,pool:null,h:1.25,w:1.75,len:9,fade:0,glow:1,calm:1,sway:.3,out:{x:0,y:0,z:0,yaw:0}};let pos,col,gl,mat,full=true,lo=0;
 function make(life){const g=new THREE.BufferGeometry(),ix=[];pos=new THREE.BufferAttribute(new Float32Array(N*M*3),3);col=new THREE.BufferAttribute(new Float32Array(N*M*3),3);gl=new THREE.BufferAttribute(new Float32Array(N*M*2),2);for(const a of[pos,col,gl])a.setUsage(THREE.DynamicDrawUsage);
  for(let i=0;i<N-1;i++)for(let j=0;j<M-1;j++){const a=i*M+j,b=a+M;ix.push(a,b,a+1,b,b+1,a+1)}g.setIndex(ix);g.setAttribute('position',pos);{const n=new Float32Array(N*M*3);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(n,3))}g.setAttribute('color',col);g.setAttribute('gl',gl);g.setDrawRange(0,0);
  const p=K.pool('furrow'+(H.id=(H.id||0)+1),g,1,{life});mat=soilMat();p.im.material=mat;p.im.receiveShadow=true;p.im.name='furrow of PYTHORN';p.im.onAfterRender=()=>{if(H.pool===p)lo=N};p.put(0,0,0,0);const end=p.end;p.end=soft=>{end(soft);if(p.dead)mat&&p.im.material.dispose()};
  /* it goes on by itself after the event: the glow dies down, then the pool sinks it away */
  const u=mat.u;p.step=dt=>{u.t.value+=dt;if(typeof life==='number')u.g.value=H.pool===p&&K.running?H.glow:H.glow*(1-sm(life*.6,life-4,p.t))};u.g.value=H.glow;return p}
 H.start=(x,z,yaw,life='event')=>{if(H.pool&&!H.pool.dead)H.pool.end(true);H.pool=make(life);H.n=0;H.base=0;H.S=0;H.x=x;H.z=z;H.yaw=yaw;H.calm=1;full=true;/* a line behind it to begin with, flat */const L=16;H.x-=sin(yaw)*L;H.z-=cos(yaw)*L;A0=A1=0;for(let i=0;i<Math.ceil(L/DS);i++){lay();H.x+=sin(yaw)*DS;H.z+=cos(yaw)*DS;H.S+=DS}A0=1;return H};
 let A0=1,A1=0;H.amp=v=>{A0=v};
 function lay(){if(H.n-H.base>=N){/* full: let the oldest eighth go */const k=40;for(const a of[X,Z,Y,W,A])a.copyWithin(0,k);for(const a of[GY,RN])a.copyWithin(0,k*M);for(const a of[pos,col])a.array.copyWithin(0,k*M*3);gl.array.copyWithin(0,k*M*2);H.base+=k;full=true}
  const i=H.n-H.base,s=H.n*DS,cx=cos(H.yaw),sx=-sin(H.yaw),c=col.array,g=gl.array;X[i]=H.x;Z[i]=H.z;W[i]=H.yaw;Y[i]=K.y(H.x,H.z);A1+=clamp(A0-A1,-.3,.3);A[i]=A1;
  for(let j=0;j<M;j++){const u=j/(M-1)*2-1,q=i*M+j,r=Math.random(),e=u*H.w*(.92+.16*Math.random())*1.25;GY[q]=K.y(H.x+cx*e,H.z+sx*e);RN[q]=r;pos.array[q*3]=H.x+cx*e+(r-.5)*.12;pos.array[q*3+2]=H.z+sx*e+(Math.random()-.5)*.25;
   const m=Math.abs(u);C.set(m>.9?'#3f6a30':m>.7?(r>.5?'#4a3820':'#3f5c2a'):r>.78?'#7c5a3a':r>.35?'#5a4029':'#43301f');C.toArray(c,q*3);g[q*2]=(m<.1?1:m<.3?.55:m<.5&&r>.55?.35:0)*(.6+.4*r)*A1;g[q*2+1]=s}H.n++;col.needsUpdate=gl.needsUpdate=true}
 /* where the line is s metres along it. Past the tip it goes straight on */
 H.at=(s,o=H.out)=>{const f=s/DS-H.base,m=H.n-H.base;if(m<2)return o;o.a=A[clamp(f|0,0,m-1)];if(f>=m-1||s>H.S){const d=s-H.S;o.x=H.x+sin(H.yaw)*d;o.z=H.z+cos(H.yaw)*d;o.yaw=H.yaw;o.y=K.y(o.x,o.z);return o}const i=clamp(f|0,0,m-2),k=clamp(f-i,0,1);o.x=X[i]+(X[i+1]-X[i])*k;o.z=Z[i]+(Z[i+1]-Z[i])*k;o.y=Y[i]+(Y[i+1]-Y[i])*k;o.yaw=W[i]+angDiff(W[i],W[i+1])*k;return o};
 H.go=(yaw,d)=>{H.yaw=yaw;const x=H.x,z=H.z;H.x+=sin(yaw)*d;H.z+=cos(yaw)*d;H.S+=d;while(H.S>=H.n*DS){const k=1-(H.S-H.n*DS)/Math.max(d,1e-4),X1=H.x,Z1=H.z;H.x=x+(X1-x)*k;H.z=z+(Z1-z)*k;lay();H.x=X1;H.z=Z1}};
 /* heave and settle: only the part that moves is worked out again */
 H.draw=t=>{const p=H.pool;if(!p||p.dead)return;const m=H.n-H.base,a=pos.array,i0=full?0:clamp(Math.floor((H.S-H.len-9)/DS)-H.base,0,m-1),L=H.len;
  for(let i=i0;i<m;i++){const s=(i+H.base)*DS,d=H.S-s,up=sm(-.1,2.6,d)*(1-sm(L-1,L+4,d))*H.calm*A[i],wave=1+.2*sin(d*1.25-t*7),low=sm(1,4,d)*A[i]*sm(0,14,i),nose=1+.35*sm(5,1.5,d);for(let j=0;j<M;j++){const q=i*M+j,u=Math.abs(j/(M-1)*2-1),r=RN[q],rid=H.h*nose*up*wave*Math.pow(Math.max(0,1-u*u*1.05),1.15)*(.72+.6*r),fur=low*(u<.3?.05+.08*r:u<.5?.18+.22*r:u<.7?.04+.12*r:-.35);a[q*3+1]=GY[q]+(up+low<.02||u>.95?-.35:Math.max(rid,fur)+.05)}}
  /* what has changed since it was last drawn, however many steps ago that was */lo=full?0:Math.min(lo,i0);pos.clearUpdateRanges();pos.addUpdateRange(lo*M*3,(m-lo)*M*3);pos.needsUpdate=true;full=false;p.im.geometry.setDrawRange(0,Math.max(0,m-1)*(M-1)*6);mat.u.S.value=H.S;mat.u.len.value=L;const c=H.at(H.S-Math.min(60,H.S*.5));p.x=c.x;p.z=c.z};
 /* how high the earth stands under a point: whoever is on the hill is carried up by it */
 H.rise=(x,z)=>{const m=H.n-H.base,i0=Math.max(0,Math.floor((H.S-H.len-4)/DS)-H.base);let b=99,bi=0;for(let i=i0;i<m;i++){const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<b){b=d;bi=i}}if(b>H.w*H.w)return 0;const u=Math.sqrt(b)/(H.w*1.25);return H.top((bi+H.base)*DS)*A[bi]*Math.pow(1-u*u,1.15)};
 H.top=s=>{const d=H.S-s;return H.h*.9*sm(-.1,2.6,d)*(1-sm(H.len-1,H.len+4,d))*H.calm};
 return H}
/* ---- the body along a line ---- */
function Worm(){const R=new THREE.Quaternion(),PQ=new THREE.Quaternion(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),v=new THREE.Vector3(),a={x:0,y:0,z:0,yaw:0},b={x:0,y:0,z:0,yaw:0};
 const w={m:null,k:0,to:0,rate:3,neck:1,s:0,line:null,stretch:1,L:0,girth:1,end:0,last:-1,hide:99,live:null,tip:{x:0,y:0,z:0,yaw:0,s:0},joint:{x:0,y:0,z:0,yaw:0,s:0}};const base=THREE.Group.prototype.updateMatrixWorld;
 w.wear=(m,G)=>{if(w.m===m)return w;w.off();w.m=m;const B={};m.mesh.skeleton.bones.forEach((q,i)=>{const W=new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(m.mesh.skeleton.boneInverses[i]).invert());B[q.name]={q,W,r:W.clone()}});for(const n in B){const p=B[n].q.parent;if(p&&B[p.name])B[n].r.sub(B[p.name].W)}
  w.B=B;w.segs=[];for(let i=1;B['seg'+i];i++)w.segs.push(B['seg'+i]);w.necks=['neck','neck2','neck3','head'].map(n=>B[n]);w.phi=w.necks.slice(0,3).map((n,i)=>Math.atan2(w.necks[i+1].r.y,w.necks[i+1].r.z));w.L=-w.segs[1].r.z*m.height;w.rad=w.segs[0].W.y*m.height;w.ahead=m.height*(w.necks[1].r.length()+w.necks[2].r.length()+w.necks[3].r.length()+.2);
  m.root.rotation.order='YXZ';m.root.updateMatrixWorld=function(f){if(w.k>.001&&w.m===m&&w.live&&!w.live())w.off();if(w.k>.001&&w.m===m){if(w.last!==G.time){w.last=G.time;try{bend()}catch(e){w.k=0}}}base.call(this,f)};return w};
 w.off=()=>{w.k=w.to=0;if(w.m){const r=w.m.root;r.rotation.set(0,r.rotation.y,0);w.m.mesh.frustumCulled=true}};
 w.tick=dt=>{const d=w.to-w.k,s=w.rate*dt;w.k=Math.abs(d)<=s?w.to:w.k+Math.sign(d)*s;if(!w.k&&!w.to&&w.m&&w.m.root.rotation.x)w.off()};
 const pitch=(p,q)=>{const dx=p.x-q.x,dz=p.z-q.z,y=q.yaw;return Math.atan2(p.y-q.y,dx*sin(y)+dz*cos(y))},turn=(q,to,k)=>{Q.copy(PQ).invert().multiply(to);if(k>=1)q.quaternion.copy(Q);else q.quaternion.slerp(Q,k)};
 function bend(){const m=w.m,h=m.height,k=w.k,f=w.line,r=m.root,L=w.L*w.stretch,B=w.B;m.mesh.frustumCulled=false;let s=w.s;f(s,a);
  /* the spot where the first wagon hangs on is the root of everything */
  let s1=s-L*.8;f(s1,b);let d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)||1;s1=s-L*.8*L/d;f(s1,b);b.yaw=(b.yaw+angDiff(b.yaw,a.yaw)*.5);let p=pitch(a,b);R.setFromEuler(E.set(-p,b.yaw,0));
  const x=r.position,g0=B.seg1.W;if(k>=1){x.set(a.x,a.y,a.z);r.quaternion.copy(R)}else{v.set(a.x,a.y,a.z);const y=r.rotation.y;r.rotation.set(0,y,0);/* where that spot is on the resting body */v.y-=w.rad;x.lerp(v,k);x.y+=w.rad*k;r.quaternion.slerp(R,k)}
  B.base.q.position.lerp(B.base.r,k);B.base.q.quaternion.slerp(PQ.identity(),k);const by=B.body.q;by.quaternion.slerp(PQ,k);v.copy(B.body.r);v.x-=g0.x;v.y-=g0.y;v.z-=g0.z;by.position.lerp(v,k);
  /* the train behind */
  PQ.copy(R);let pa=a,s0=s;for(let i=0;i<w.segs.length;i++){const g=w.segs[i],q=g.q,l=L*(i?1:1);let n=s0-l*.8;f(n,b);d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)||1;n=s0-l*.8*l/d;f(n,b);const yw=b.yaw;b.yaw=yw+angDiff(yw,a.yaw)*.5;p=pitch(a,b);R.setFromEuler(E.set(-p,b.yaw,0));b.yaw=yw;turn(q,R,k);PQ.copy(R);if(i){q.position.z=g.r.z*(1+(w.stretch-1)*k)}if(i===w.hide){w.joint.x=a.x;w.joint.y=a.y;w.joint.z=a.z;w.joint.yaw=a.yaw;w.joint.s=s0}if(i>=w.hide)q.scale.setScalar(1-.999*k);a.x=b.x;a.y=b.y;a.z=b.z;a.yaw=b.yaw;s0=n}w.end=s0;
  /* the neck in front: along the line, or up as it holds it by itself */
  const kn=k*w.neck;s0=s;{f(s-.3,b);f(s+.3,a);b.yaw=a.yaw;p=pitch(a,b);PQ.setFromEuler(E.set(-p,a.yaw,0));if(k<1)PQ.copy(r.quaternion)}
  for(let i=0;i<4;i++){const g=w.necks[i],l=i<3?w.necks[i+1].r.length()*h:.2*h;f(s0,b);f(s0+l,a);b.yaw=a.yaw;p=pitch(a,b);R.setFromEuler(E.set(-p+(i<3?w.phi[i]*.94:.04),a.yaw,0));if(kn>0){turn(g.q,R,kn);PQ.copy(R)}s0+=l}w.tip.s=s0;w.tip.x=a.x;w.tip.y=a.y;w.tip.z=a.z;w.tip.yaw=a.yaw;if(w.after)w.after()}
 return w}
/* ---- small things ---- */
const clod=()=>[part(new THREE.DodecahedronGeometry(.3,0),(x,y,z,nx,ny)=>ny>.4?'#7c5a3a':'#43301f',{s:[1.1,.8,1]}),part(new THREE.DodecahedronGeometry(.16,0),'#5a4029',{p:[.26,-.04,.12]})];
const tubeOf=(pts,n,r,m,k0,k1)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),g=new THREE.TubeGeometry(c,n,r,m),p=g.attributes.position,q=new THREE.Vector3();for(let i=0;i<=n;i++){c.getPointAt(i/n,q);const k=k0+(k1-k0)*i/n;for(let j=0;j<=m;j++){const v=i*(m+1)+j;p.setXYZ(v,q.x+(p.getX(v)-q.x)*k,q.y+(p.getY(v)-q.y)*k,q.z+(p.getZ(v)-q.z)*k)}}g.computeVertexNormals();return g};
/* a root that breaks out of the ground, leans over and points on */
const crook=()=>[part(tubeOf([[0,-.5,0],[0,.35,-.06],[.03,1.0,.08],[0,1.38,.5],[-.05,1.2,.92]],9,.17,6,1.25,.2),(x,y)=>y>1.1?'#c08a54':y>.4?'#96683c':'#6a4628'),part(cone(.07,.5,5),'#a87848',{p:[.16,.75,.1],r:[.3,0,-1]}),part(cone(.06,.4,5),'#a87848',{p:[-.15,1.05,.2],r:[.5,0,1.1]})];
/* a tall flower out of the furrow: made to be read from ten metres off */
const flower=()=>{const p=[part(tubeOf([[0,-.2,0],[.05,.3,.02],[0,.78,0]],5,.05,5,1.2,.8),'#4c8c34'),part(ball(.17,1),(x,y)=>y>.02?'#fff0a0':'#f0b030',{p:[0,.92,.02],s:[1,.75,1]})];for(let i=0;i<6;i++){const a=i/6*TAU;p.push(part(ball(.2,1),(x,y,z)=>z>.02?'#ff9ac0':'#f0588c',{p:[sin(a)*.27,.88,cos(a)*.27],r:[-.45,a,0],s:[.85,.32,1.25]}))}for(const q of[1,-1])p.push(part(ball(.2,1),'#6cb048',{p:[q*.2,.2,0],r:[0,0,q*.5],s:[1.3,.25,.6]}));return p};
/* what was buried: a knot of the good root, bound up tight and golden */
const knot=()=>[part(tor(.26,.105,12),(x,y)=>y>0?'#ffe08a':'#e8a83c',{p:[0,.5,0],r:[0,.3,0]}),part(tor(.26,.105,12),(x,y)=>y>0?'#ffd468':'#d8922c',{p:[0,.5,0],r:[0,1.87,0]}),part(ball(.13,1),'#fff6c8',{p:[0,.5,0]}),part(cone(.06,.4,5),'#e8a83c',{p:[.1,.92,0],r:[0,0,-.4]}),part(cone(.05,.3,5),'#7cc048',{p:[-.09,.9,0],r:[0,0,.6]})];
/* one more wagon, the same as its own: measured in heights of the model */
const wagon=()=>{const R=.128,L=.185,g=cyl(R,R,L*1.04,14).rotateX(Math.PI/2),t=[part(g,(x,y,z,nx,ny)=>ny<-.62?'#e8d878':Math.abs(y+.0)<.05&&Math.abs(x)>.08?'#c8402c':'#5a8a3a',{p:[0,0,-L/2]}),part(tor(R+.004,.014,14),'#2f4a1c'),part(cone(.034,.12,5),(x,y)=>y>0?'#a8c860':'#3a5a22',{p:[0,R+.035,-L*.6],r:[-.5,0,0]})];for(const s of[1,-1])t.push(part(box(.02,.05,.085),'#fff0b8',{p:[s*R,.0,-L/2]}));return t};
/* a hoop of root with flowers on it, for the ring that stays */
const arch=()=>{const p=[part(tubeOf([[-1.5,-.5,0],[-1.25,.55,.1],[0,1.5,-.08],[1.2,.6,.06],[1.5,-.5,0]],16,.2,7,1.15,.75),(x,y,z,nx,ny)=>ny>.35&&y>.3?'#6a9a40':y>.8?'#a87444':'#7a5230')];for(const[x,y,z,s,c,d]of[[0,1.72,0,1,'#ff9ac0','#f0588c'],[-.85,1.28,.12,.75,'#fff4e0','#f0c8a8'],[.8,1.22,-.1,.8,'#ffd468','#f09a3c'],[-1.32,.5,.1,.55,'#ff9ac0','#f0588c'],[1.36,.45,-.05,.6,'#fff4e0','#f0c8a8']]){p.push(part(ball(.17*s,1),'#ffe070',{p:[x,y+.08,z]}));for(let i=0;i<5;i++){const a=i/5*TAU+x;p.push(part(ball(.2*s,1),i%2?c:d,{p:[x+sin(a)*.27*s,y+.03,z+cos(a)*.27*s],r:[-.4,a,0],s:[.9,.35,1.3]}))}}for(const[x,y,q]of[[-.45,1.55,1],[.42,1.52,-1],[1.1,.9,-1],[-1.12,.95,1]])p.push(part(ball(.2,0),'#7cc048',{p:[x,y,.14*q],r:[.5*q,0,q*.4],s:[1.2,.22,.6]}));return p};
/* its own rounds of the Hollow: open ground all the way about, a different piece of it and another way round each day. Well clear of the promise stone at 262,182 */
const ROUND=[[160,121],[134,146],[157,172],[131,196],[160,213],[189,230],[222,231],[251,212],[243,181],[256,150],[240,133],[205,152]];
export function create(K,e){const G=K.G,g=e.g,H=Hill(K),w=Worm();let dir=0,t=0,v=0,mode='',mt=0,eyeT=0;
 const set=m=>{mode=m;mt=0},dist=(x,z)=>Math.hypot(H.x-x,H.z-z);
 /* ---- how high the body runs at s: on the ground up to `flat`, under it after that, and over it in hoops ---- */
 const hoops=[];let flat=-1e9,up=0,upTo=0;const line=(s,o)=>{H.at(s,o);let y=s<flat?w.rad:-DEEP;if(up>0){const d=(H.S-s)/upTo,k=sm(0,1,up*1.6-d*.6);y+=(w.rad-y)*k*(1-sinkT)+sin(clamp(up*1.6-d*.6,0,1)*Math.PI)*.9}for(const q of hoops)if(s>=q.a&&s<=q.b){const u=(s-q.a)/(q.b-q.a);y=q.y0+(-DEEP-q.y0)*u+q.h*Math.pow(sin(u*Math.PI),.9)}o.y+=y;return o};
 const hoop=(len,h,wait=1.5,y0=-DEEP)=>{const q={a:H.S+wait,b:H.S+wait+len,h:h+DEEP*.9,y0,n:0};hoops.push(q);if(hoops.length>4)hoops.shift();return q},over=()=>{const q=hoops[hoops.length-1];return!!q&&H.S>q.a-1&&H.S<q.b+.4};
 /* ---- where it goes: toward a point, round whatever stands in the way, never quite straight ---- */
 const OFF=[0,.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7,2.3,-2.3],clear=(x,z,r=1.15)=>K.free(x,z,r)&&!K.wet(x,z);
 const onward=()=>{while(wi<legs.length-1){const p=legs[wi],q=legs[wi+1],a=dist(p[0],p[1]);if(a>3.6&&!(a<9&&dist(q[0],q[1])<a+.5))break;if(p.turn)bed();wi++}};
 function steer(x,z,v,dt,rate=2.2){let a=Math.atan2(x-H.x,z-H.z);const lock=over();if(!lock){let bn=-1,ba=a;for(let i=0;i<OFF.length;i++){const b=a+OFF[i],s=sin(b),c=cos(b);let n=0;while(n<3&&clear(H.x+s*1.7*(n+1),H.z+c*1.7*(n+1)))n++;if(n>bn){bn=n;ba=b;if(n>2)break}}a=ba;if(bn<3)rate*=1.35;dir+=clamp(angDiff(dir,a),-rate*dt,rate*dt)}/* where a trunk or a great root stands it goes deeper and passes under */H.amp(lock||!K.free(H.x+sin(dir)*1.3,H.z+cos(dir)*1.3,.9)||!K.free(H.x,H.z,.9)?0:1);H.go(lock?dir:dir+H.sway*cos(H.S*.62),v*dt)}
 const runway=(n=16)=>{for(let d=2;d<=n;d+=2)if(!clear(H.x+sin(dir)*d,H.z+cos(dir)*d,1.5))return false;return true};
 const wake=(x,z,yaw,o)=>{K.show(x,z,yaw,o);w.wear(K.body.model,G);w.line=line;w.live=()=>K.body.on&&(!!G.guardians.event&&G.guardians.event.sp===e.sp||w.to===0);hoops.length=0;flat=-1e9;up=0;w.hide=99;w.neck=1;w.stretch=1;w.k=w.to=1;w.after=null;dir=yaw;t=0;v=0;stones=roots=null;rn=sn=0;rs=0};
 const eyes=(dt,x,z)=>{const I=G.input.look;if(I.x||I.y)eyeT=1.6;else if((eyeT-=dt)<0){eyeT=.4;K.glance(x,z,.6)}};
 /* ---- what goes with the hill: clods on its back, roots that crack up beside it, dirt thrown up where the body comes out and goes in ---- */
 let stones=null,roots=null,rn=0,sn=0,rs=0,ride=0,shT=0,duT=0;const RT=[],CL=[];
 function litter(dt){if(mode==='home')return;if(!stones)stones=K.pool('clods',clod,56);for(let i=0;i<56;i++){const c=CL[i]||(CL[i]={s:-99,l:0,r:0,z:1});if(c.s<H.S-H.len-5||!c.on){c.on=true;c.s=H.S-(c.first?1.2+K.rnd(2):K.rnd(H.len));c.first=1;c.l=K.rnd(-1,1)*H.w*.95;c.r=K.rnd(TAU);c.z=.45+K.rnd(.9)}const o=H.at(c.s),d=H.S-c.s,u=Math.abs(c.l)/H.w,k=H.top(c.s)*Math.max(0,1-u*u),j=Math.abs(sin(d*2.3+c.r))*.16*(d<H.len?1:0);if(o.a<.5||H.calm<.4&&mode==='in')stones.hide(i);else stones.put(i,o.x+cos(o.yaw)*c.l,K.y(o.x+cos(o.yaw)*c.l,o.z-sin(o.yaw)*c.l)+k+j+.06,o.z-sin(o.yaw)*c.l,c.z,c.r,c.r+d*.5,0)}}
 const crack=(s,side,size=1,out=1.75)=>{if(!roots)roots=K.pool('roots',crook,26,{life:'event',cast:true});const o=H.at(s),q=RT[rn%26]||(RT[rn%26]={});q.i=rn%26;q.x=o.x+cos(o.yaw)*side*out;q.z=o.z-sin(o.yaw)*side*out;if(!K.free(q.x,q.z,.4))return;q.y=K.y(q.x,q.z);q.a=o.yaw+(side>0?1:-1)*(.5+K.rnd(.7));q.t=0;q.s=size*(.8+K.rnd(.5));rn++;K.burst('dust',q.x,q.y+.2,q.z,5,SOIL,1);if(K.near(q.x,q.z)<30)K.snd('vine',q,{vol:.5,rate:.7+K.rnd(.3)})};
 function rooty(dt){if(roots)for(let i=0;i<RT.length;i++){const q=RT[i];if(!q||q.t===undefined)continue;q.t+=dt;const k=q.t<.3?1.15*sin(q.t/.3*1.75):q.t>9?Math.max(0,1-(q.t-9)/1.6):1;if(k<=0){roots.hide(q.i);q.t=undefined}else roots.put(q.i,q.x,q.y-.3*(1-k),q.z,q.s,q.a,.12*sin(t*3+i)*(q.t<1.2?1:.25),0,Math.max(.02,k))}}
 const spout=(x,z,k=1)=>{const y=K.y(x,z);K.burst('rock',x,y+.3,z,14*k,'#6a4c30',1.1);K.burst('dust',x,y+.3,z,18*k,SOIL,1.7);K.burst('leaf',x,y+.6,z,12*k,'#7cc048',1.2);K.ring(x,z,3.6*k,LIGHT,.5);K.snd('boom',{x,z},{vol:.55*k,rate:.9});K.snd('dig',{x,z},{vol:.7*k});K.shake(.55*k,x,z)};
 /* the body goes where the hill goes */
 function follow(dt,quake=1){t+=dt;mt+=dt;const B=K.body;w.s=H.S-w.ahead*Math.min(1,w.k*1.2);const o=H.at(w.s);B.pos.x=o.x;B.pos.z=o.z;B.pos.y=o.y;B.yaw=o.yaw;w.tick(dt);H.draw(t);litter(dt);rooty(dt);
  for(let i=0;i<hoops.length;i++){const q=hoops[i];if(q.n===0&&H.S>q.a+.4){q.n=1;if(q.y0<0){const a=H.at(q.a+.6);spout(a.x,a.z,1);K.voice(e.lit?'happy':'idle',.8)}}else if(q.n===1&&H.S>q.b-.4){q.n=2;const a=H.at(q.b-.5);spout(a.x,a.z,1.1)}}
  {const P=K.P,r=!P.grounded?0:H.rise(P.pos.x,P.pos.z),m=P.bonded?P.bondModel:P.model;ride+=(r-ride)*Math.min(1,dt*12);if(ride>.02&&m&&m.root)m.root.position.y+=ride}
  const d=K.near(H.x,H.z);G.flora.bend&&(G.flora.bend(H,1.9),G.flora.bend(H.at(H.S-3.5),1.9),G.flora.bend(H.at(H.S-7),1.8));
  if(v>.5&&!over()){if((duT-=dt)<=0){duT=.09;const a=H.at(H.S-1.2);K.burst('dust',a.x+K.rnd(-1,1),a.y+.8,a.z+K.rnd(-1,1),3,SOIL,1.1)}if((shT-=dt)<=0){shT=.34;K.snd('dig',{x:H.x,z:H.z},{vol:.55,rate:.6+K.rnd(.2)});if(d<34)K.shake(.26*quake,H.x,H.z)}}}
 /* its long tail, only while it is needed: wagons laid along the same line from where the model's own body stops */
 let cars=null,carN=0;const TA={x:0,y:0,z:0,yaw:0},TB={x:0,y:0,z:0,yaw:0};
 function trainOn(n){carN=n;if(!cars||cars.dead)cars=K.pool('wagons',wagon,44,{cast:true});cars.clear();w.hide=6;w.after=()=>{if(!cars||cars.dead||!carN)return;const h=K.body.model.height*w.k,L=w.L,a=TA,b=TB;a.x=w.joint.x;a.y=w.joint.y;a.z=w.joint.z;a.yaw=w.joint.yaw;let s=w.joint.s;for(let i=0;i<carN;i++){let n=s-L*.8;line(n,b);const d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)||1;n=s-L*.8*L/d;line(n,b);const f=carN-i,k=Math.min(1,.18+f*.1);cars.put(i,a.x,a.y-(1-k)*.12*h,a.z,h*k,b.yaw,-Math.atan2(a.y-b.y,Math.hypot(a.x-b.x,a.z-b.z)),0);a.x=b.x;a.y=b.y;a.z=b.z;s=n}}}
 const trainOff=()=>{carN=0;w.hide=99;if(cars&&!cars.dead)cars.clear();w.after=null};

 /* ================= THE SIGN: the moving hill ================= */
 let way=[],wi=0,turned=0,side=1,ang=0;
 const spotAhead=()=>{for(const d of[40,34,46,28])for(const o of[0,-9,9,-18,18,27,-27]){const p=K.ahead(d,o);if(clear(p[0],p[1],3)&&G.world.regionAt(p[0],p[1]).id===g.region&&Math.hypot(p[0]-g.x,p[1]-g.z)>8)return p}return K.ahead(30)};
 const roomy=(x,z,r=5.4,bad=0)=>{for(let i=0;i<10;i++){const a=i/10*TAU,X=x+sin(a)*r,Z=z+cos(a)*r;if(!clear(X,Z,1)||!clear(x+sin(a)*r*.5,z+cos(a)*r*.5,1)||Math.abs(K.y(X,Z)-K.y(x,z))>2.2){if(--bad<0)return false}}return true};
 const sign={from:[152,197],ready(){const q=K.near(g.x,g.z);return q>g.r+14&&q<108&&roomy(K.will.x,K.will.z,5.4,1)},
  start(){const W=K.will,p=spotAhead(),yaw=Math.atan2(W.x-p[0],W.z-p[1]);wake(p[0],p[1],yaw,{sink:1.5,solid:false,steps:0,sigil:false});H.len=10;H.h=1.35;H.w=1.9;H.glow=1;way=K.route(W.x,W.z,{x:p[0],z:p[1],r:1.7});wi=0;H.start(p[0],p[1],yaw,110);K.running=true;set('come');K.birds(p[0],p[1],16);K.snd('boom',{x:p[0],z:p[1]},{vol:.8,rate:.6,far:1});K.after(.5,()=>K.voice('idle',.9));turned=0;eyeT=.3},
  update(dt){const W=K.will,d=dist(W.x,W.z);
   if(mode==='come'){eyes(dt,H.x,H.z);v+=(clamp(d*.36,6.5,11)-v)*Math.min(1,dt*2.5);{while(wi<way.length-1&&dist(way[wi][0],way[wi][1])<4.2)wi++;const q=way[wi],near=d<15||!q;steer(near?W.x+cos(dir)*4.6*side:q[0],near?W.z-sin(dir)*4.6*side:q[1],v,dt,2.6)}if(d<8.5||mt>7.5){set('round');ang=Math.atan2(H.x-W.x,H.z-W.z);side=angDiff(dir,ang+Math.PI/2)**2<angDiff(dir,ang-Math.PI/2)**2?1:-1;rs=H.S}}
   else if(mode==='round'){/* once about him, wherever he goes meanwhile */const a=Math.atan2(H.x-W.x,H.z-W.z),q=angDiff(ang,a)*side;if(q>0)turned+=q;ang=a;v+=(7.6-v)*Math.min(1,dt*2);const n=a+side*.75;steer(W.x+sin(n)*5.4,W.z+cos(n)*5.4,v,dt,3.4);if(H.S-rs>2.3){rs=H.S;crack(H.S-2,-side,1.05,2);crack(H.S-2.6,side,.7,2)}if(d<1.7&&K.speed>.5)K.tumble(H.x,H.z,{hp:0,push:4});if(turned>TAU*.92||mt>6.5){set('off');way=K.route(g.x,g.z,{x:H.x,z:H.z,r:1.7});wi=0;K.hint('Follow the furrow.',5);K.glance(g.x,g.z,2)}}
   else{/* away to its own place, once out of the ground on the way */while(wi<way.length-1&&dist(way[wi][0],way[wi][1])<3.8)wi++;const p=way[wi]||[g.x,g.z];v+=((mt<1?6:11)-v)*Math.min(1,dt*2);steer(p[0],p[1],v,dt,2.8);if(!hoops.length&&mt>.5&&mt<4&&!over()&&runway(15)&&Math.abs(angDiff(dir,Math.atan2(g.x-H.x,g.z-H.z)))<1.2){hoop(11,3.3,1);K.glance(H.x+sin(dir)*8,H.z+cos(dir)*8,1.6,K.y(H.x,H.z)+3)}if(H.S-rs>7){rs=H.S;crack(H.S-2,K.chance(.5)?1:-1,.8,2.1)}if(dist(g.x,g.z)<1.6)return true}
   follow(dt);return false},
  stop(why){K.running=false;H.calm=0;H.draw(t);w.off();if(why==='done')spout(H.x,H.z,1)}};
 /* ================= THE DAY: the root run ================= */
 const GOAL=26,GROUPS=6,EACH=5;let blooms=null,knots=null,legs=[],got=0,laid=0,drop=null,back=0,lost=0,end=null,waitT=0,done=0,taken=0;
 const grab=(i,x,z)=>{got=Math.min(GOAL,blooms.got+knots.got);K.count(got,GOAL);K.nudge(.5);if(++taken%5===0)K.gift('fiber',1);if(got===GOAL){K.snd('secret',null,{vol:.7});if(mode==='run')K.hint('All of it! Stay with it!',3)}};
 const startAt=()=>{const i=K.day('where')*ROUND.length|0,d=K.day('way')<.5?1:-1;return[i,d]},point=(i,r=2.4)=>{const p=ROUND[((i%ROUND.length)+ROUND.length)%ROUND.length];return K.open(p[0],p[1],{r,max:18})||K.open(p[0],p[1],{r:2.4,max:18})||p};
 /* the last stop has room for a ring of it */
 const finish=i=>{const p=ROUND[((i%ROUND.length)+ROUND.length)%ROUND.length];for(let d=0;d<=22;d+=3.5)for(let k=0;k<(d?9:1);k++){const a=k/9*TAU+d,x=p[0]+sin(a)*d,z=p[1]+cos(a)*d;if(clear(x,z,2)&&roomy(x,z,4.8)&&K.slope(x,z)<.3)return[x,z]}return[g.x,g.z]};
 /* the way is worked out a leg a frame, while it gets ready */
 let legN=0;const plan=()=>{const[i,d]=startAt(),k=++legN,p=k===GROUPS?finish(i+d*k):point(i+d*k),r=K.route(p[0],p[1],{x:end[0],z:end[1],r:1.3});r[r.length-1].turn=k;legs.push(...r);end=p};
 const day={label:'Run with PYTHORN',hint:'Stay by the moving hill!',
  place(){const[i,d]=startAt(),p=point(i,5),q=point(i+d);return{x:p[0],z:p[1],yaw:Math.atan2(q[0]-p[0],q[1]-p[1])}},
  start(){const B=K.body;legs=[];end=[B.pos.x,B.pos.z];legN=0;plan();
   got=laid=back=lost=waitT=done=taken=0;drop=null;cars=null;blooms=knots=null;v=0;t=0;wi=0;stones=roots=null;RT.length=0;hoops.length=0;up=0;
   B.solid=false;B.sigil=false;B.steps=0;w.wear(B.model,G);w.k=w.to=0;w.hide=99;w.neck=1;w.stretch=1;w.after=null;w.line=line;w.live=()=>B.on;
   const n=legs[Math.min(3,legs.length-1)];dir=Math.atan2(n[0]-B.pos.x,n[1]-B.pos.z);K.face(n[0],n[1],4);K.look(true);K.play('happy');K.voice('happy');K.count(0,GOAL);H.len=6.4;H.h=1.15;H.w=1.6;ride=0;H.glow=.55;set('ready')},
  update(dt){const W=K.will,B=K.body;if(legN<GROUPS)plan();
   if(mode==='ready'){mt+=dt;if(mt>1.05&&!done){done=1;K.look(null);K.play('windup');K.snd('hiss',B.pos)}if(mt<1.6||legN<GROUPS)return false;/* up, over and in, head first, and the ground closes */
    dir=B.yaw;H.start(B.pos.x+sin(dir)*w.ahead,B.pos.z+cos(dir)*w.ahead,dir,'event');K.running=true;H.calm=0;w.rate=3.2;w.to=1;flat=H.S-1.2;hoop(8.5,2.2,-1.2,w.rad);v=6;set('in');K.play('b_dig');K.voice('join');
    blooms=K.blooms('flowers',flower,20,{r:1.5,color:'#ff9ac0',onTouch:grab,sound:'pick'});knots=K.blooms('knots',knot,12,{r:1.5,glow:true,color:'#ffd468',burst:'star',onTouch:grab,sound:'pick'});return false}
   const d=dist(W.x,W.z);
   if(mode==='in'){v+=(6-v)*dt*2;onward();const p=legs[wi];steer(p[0],p[1],v,dt,2);if(H.S>hoops[0].b){H.calm=Math.min(1,H.calm+dt*1.6)}B.sink=B.h*.4;if(H.S>hoops[0].b+9){B.steps=0;trainOn(16);set('run')}}
   else if(mode==='run'){B.sink=B.h*.4;onward();const p=legs[wi],last=wi===legs.length-1;
    /* it waits for you, in its way */const f=d<5?1.14:d>24?.62:d>17?.76:d>12?.9:1;v+=((5.35+.2*Math.min(5,laid))*f-v)*Math.min(1,dt*2.2);
    if(d>27&&!back){lost+=dt;if(lost>.9){back=1;set('back');K.hint('It came back for you. Run!',4);K.voice('ask')}}else lost=0;
    steer(p[0],p[1],v,dt,2.5);if(!laid&&!drop&&H.S>34)bed();
    const h=hoops[hoops.length-1];if(!over()&&H.S>h.b+22&&!drop&&wi<legs.length-4&&Math.abs(angDiff(dir,Math.atan2(p[0]-H.x,p[1]-H.z)))<.35&&straight()&&runway(15))hoop(12,2.9,1.2);
    if(last&&dist(end[0],end[1])<7.5){if(laid<GROUPS)bed();set('ring');side=angDiff(dir,Math.atan2(end[0]-H.x,end[1]-H.z))>0?1:-1;ang=Math.atan2(H.x-end[0],H.z-end[1]);turned=0;K.hint('Get inside the ring!');K.beacon(end[0],end[1],{h:9,t:7,r:1.6})}}
   else if(mode==='back'){B.sink=B.h*.4;v+=(9.5-v)*Math.min(1,dt*2.5);const a=Math.atan2(H.x-W.x,H.z-W.z);if(back===1){steer(W.x+cos(dir)*3.4,W.z-sin(dir)*3.4,v,dt,3);if(d<6.5||mt>8){back=2;turned=0;ang=a;side=angDiff(dir,a+Math.PI/2)**2<angDiff(dir,a-Math.PI/2)**2?1:-1}}else{const q=angDiff(ang,a)*side;if(q>0)turned+=q;ang=a;v+=(6.4-v)*Math.min(1,dt*4);const n=a+side*.8;steer(W.x+sin(n)*4.6,W.z+cos(n)*4.6,v,dt,3.6);if(turned>Math.PI*1.1||mt>14){set('run')}}}
   else if(mode==='ring'){B.sink=B.h*.4;const a=Math.atan2(H.x-end[0],H.z-end[1]),q=angDiff(ang,a)*side;if(q>0)turned+=q;ang=a;v+=(8.4-v)*Math.min(1,dt*2);const n=a+side*.62;const s=H.sway;H.sway=.1;steer(end[0]+sin(n)*4.5,end[1]+cos(n)*4.5,v,dt,4.4);H.sway=s;const inside=K.near(end[0],end[1])<3;waitT+=dt;
    /* it comes up where you will see its face: in front of the camera */
    if(turned>TAU*1.02&&(inside||waitT>11)&&!drop&&(turned>TAU*2.2||Math.abs(angDiff(a+side*.75,K.P.camYaw+Math.PI))<.3)){set('up');K.hint('');trainOn(38);upTo=w.ahead+w.L*46;up=.001;w.neck=1;spout(H.x,H.z,1.2);K.roar(.8);K.snd('rock_break',B.pos);H.h*=.8}}
   else if(mode==='up'){B.sink=0;up=Math.min(1.4,up+dt*.95);v+=((mt<.5?6:0)-v)*Math.min(1,dt*2.4);H.sway=.05;const a=Math.atan2(H.x-end[0],H.z-end[1]),n=a+side*.62;if(v>.1){steer(end[0]+sin(n)*4.4,end[1]+cos(n)*4.4,v,dt,5)}H.calm=Math.max(0,H.calm-dt*.8);
    if((duT-=dt)<=0&&up<1.1){duT=.05;const o=H.at(H.S-K.rnd(27));K.burst('rock',o.x,o.y+.4,o.z,3,'#6a4c30',1);K.burst('dust',o.x,o.y+.3,o.z,3,SOIL,1.5);if(K.chance(.4))K.burst('petal',o.x,o.y+.8,o.z,4,'#ff9ac0',1.2)}
    if(!G.input.look.x&&!G.input.look.y&&K.near(end[0],end[1])<4&&mt<3)K.glance(B.pos.x,B.pos.z,.3);if(up>.55)w.neck=Math.max(0,w.neck-dt*1.8);K.look(true);
    if(mt>1.25&&done<2){done=2;K.voice('happy');K.play('tilt');for(let i=0;i<10;i++){const q=i/10*TAU;K.after(.05*i,()=>K.burst('petal',end[0]+sin(q)*4.5,K.y(end[0],end[1])+1.2,end[1]+cos(q)*4.5,6,'#ff9ac0',1.4))}}
    if(mt>2.6&&done<3){done=3;K.play('puff');K.burst('heart',W.x,W.y+2,W.z,6,null,1.2)}
    if(mt>4.2){set('home');K.snd('dig',B.pos);for(const p of[blooms.pool,knots.pool,stones])p&&p.end(true)}}
   else if(mode==='home'){/* the long tail goes back under. What stays with you is the size it always was */sinkT=Math.min(1,mt/1.1);if(mt>1.25){follow(dt,.4);trainOff();if(cars&&!cars.dead)cars.end();w.rate=2.4;w.to=0;H.calm=0;const o=H.at(w.s);B.yaw=o.yaw;B.pos.y=K.y(o.x,o.z);B.solid=true;B.sigil=true;B.steps=.6;sinkT=0;w.live=()=>B.on;return true}}
   /* the camera drifts after it for thumbs that are busy, and leaves you alone while you look for yourself */if(mode!=='up'&&mode!=='home'&&d>3.5){const o=mode==='ring'&&K.near(end[0],end[1])>4;eyes(dt,o?end[0]:H.x,o?end[1]:H.z)}
   sow();follow(dt,.6);return false},
  result:()=>got/GOAL,need:.7,far:48,
  after(dt){w.tick(dt);return w.k<=.001},
  stop(why){K.running=false;if(why!=='done'){w.off();trainOff();sinkT=0;up=0;const B=K.body;if(B.on){B.solid=true;B.sigil=true;B.steps=.6;spout(B.pos.x,B.pos.z,.7)}}H.sway=.3;mode=''}};
 let sinkT=0;
 const straight=()=>{const q=legs[Math.min(legs.length-1,wi+4)];return Math.abs(angDiff(dir,Math.atan2(q[0]-H.x,q[1]-H.z)))<.4};
 /* a bed: five things come up out of the furrow behind the head, now on this side, now on that */
 const bed=()=>{if(laid>=GROUPS||drop)return;laid++;drop={s:H.S+.8,n:0,side:K.chance(.5)?1:-1};if(laid<3)K.hint(laid<2?'Grab what pops up!':'Flowers and roots. Grab them!',3)};
 const LAT=[0,2.5,-2.5,2.2,-1.1];
 const sow=()=>{if(!drop)return;while(drop&&H.S>drop.s+drop.n*2.7+2){const o=H.at(drop.s+drop.n*2.7),l=LAT[drop.n]*drop.side,k=(laid+drop.n)%4===3,f=k?knots:blooms;let x=o.x+cos(o.yaw)*l,z=o.z-sin(o.yaw)*l;if(!clear(x,z,.7)){x=o.x;z=o.z}f.add(x,z,{y:K.y(x,z)+.12,s:k?1.35:1.2+K.rnd(.35),life:5.6,wait:Math.abs(l)<1.5?(H.len-1)/Math.max(3,v):0});K.burst('rock',x,K.y(x,z)+.4,z,6,'#6a4c30',.9);K.burst(k?'star':'petal',x,K.y(x,z)+.9,z,7,k?'#ffd468':'#ff9ac0',1);K.snd('puff',{x,z},{vol:.6,rate:.9+.1*drop.n});if(++drop.n>=EACH)drop=null}};

 /* ================= THE ARRIVAL: up through the floor ================= */
 const wa=Worm(),PTS=[[3.2,-14,-2.6],[3.2,-7,-2.6],[3.2,-1,-2.6],[3.1,3.6,-2.4],[1.9,6.6,-1.4],[-.6,6.2,.4],[-2.6,3.2,1.9],[-3.7,.7,2.1],[-4.2,.55,0],[-3.4,.55,-2.6],[-1.3,.55,-3.6],[.2,.55,-2.4],[0,.55,0]],CN=160,CX=new Float32Array(CN),CY=new Float32Array(CN),CZ=new Float32Array(CN),CW=new Float32Array(CN);let CL2=0;
 const curve=(x,y,z,f,wd)=>{const c=new THREE.CatmullRomCurve3(PTS.map(p=>new THREE.Vector3(x+cos(f)*p[0]*wd+sin(f)*p[2],y+p[1],z-sin(f)*p[0]*wd+cos(f)*p[2])),false,'centripetal'),q=new THREE.Vector3();CL2=c.getLength();for(let i=0;i<CN;i++){c.getPointAt(i/(CN-1),q);CX[i]=q.x;CY[i]=q.y;CZ[i]=q.z}let last=f+2.4;for(let i=CN-1;i>=0;i--){const a=Math.min(CN-1,i+1),b=Math.max(0,i-1),dx=CX[a]-CX[b],dz=CZ[a]-CZ[b];if(Math.hypot(dx,dz)>.35*Math.abs(CY[a]-CY[b])+.02)last=Math.atan2(dx,dz);CW[i]=last}};
 const cline=(s,o)=>{const q=s/CL2*(CN-1);if(q>=CN-1){const d=s-CL2,y=CW[CN-1];o.x=CX[CN-1]+sin(y)*d;o.z=CZ[CN-1]+cos(y)*d;o.y=CY[CN-1];o.yaw=y;return o}if(q<=0){o.x=CX[0];o.z=CZ[0];o.y=CY[0]+s;o.yaw=CW[0];return o}const i=q|0,k=q-i;o.x=CX[i]+(CX[i+1]-CX[i])*k;o.y=CY[i]+(CY[i+1]-CY[i])*k;o.z=CZ[i]+(CZ[i+1]-CZ[i])*k;o.yaw=CW[i]+angDiff(CW[i],CW[i+1])*k;return o};
 function*arrive(b){const W=b.w,y0=b.y0,f=Math.atan2(K.will.x-g.x,K.will.z-g.z),R=W.model.root,C=(r,h,d)=>new THREE.Vector3(g.x+cos(f)*r+sin(f)*d,y0+h,g.z-sin(f)*r+cos(f)*d),tall=innerWidth<innerHeight;W.yaw=f;
  /* it is not there any more: only the floor, and something under it going round */
  R.visible=false;K.burst('dark',g.x,y0+1.2,g.z,26,null,1.6);K.burst('dust',g.x,y0+.4,g.z,20,SOIL,2);K.snd('dig',W.pos);K.shot({pos:C(tall?-4:-4.4,1.7,tall?12:10.2),look:C(tall?.1:.2,tall?2.5:3,0),t:.45});
  curve(g.x,y0,g.z,f,tall?.72:1);wa.wear(W.model,G);wa.line=cline;wa.live=()=>b.arriving&&W.model.root.visible!==false;wa.neck=1;wa.hide=99;const a0=f-1.4;let n=0,k=0,s=0,q=0;stones=roots=null;hoops.length=0;H.len=8;H.h=1.5;H.w=1.8;H.glow=0;H.start(g.x+sin(a0)*7.5,g.z+cos(a0)*7.5,a0+Math.PI/2,'event');K.running=true;H.sway=0;dir=a0+Math.PI/2;
  const hole=C(tall?2.3:3.2,0,-2.6);t=0;let u=0;while(u<.8){const dt=yield 0;u+=dt;t+=dt;const a=Math.atan2(H.x-g.x,H.z-g.z)+.6,r=u>.5?3.6:7.2;H.amp(1);const to=u>.5?Math.atan2(hole.x-H.x,hole.z-H.z):Math.atan2(g.x+sin(a)*r-H.x,g.z+cos(a)*r-H.z);dir+=clamp(angDiff(dir,to),-7*dt,7*dt);if(Math.hypot(hole.x-H.x,hole.z-H.z)>.8||u<.5)H.go(dir,17*dt);H.draw(t);litter(dt);if((q-=dt)<=0){q=.12;K.shake(.25+u*.35);K.snd('dig',hole,{vol:.7,rate:.6+u*.5});K.burst('dust',H.x,y0+.8,H.z,6,SOIL,1.4)}}
  /* and up */
  R.visible=true;R.position.set(hole.x,y0-6,hole.z);W.pos.set(g.x,y0,g.z);wa.k=wa.to=1;s=14-wa.ahead-.5;wa.s=s;K.shake(1.1);spout(hole.x,hole.z,1.8);K.burst('rock',hole.x,y0+1.5,hole.z,34,'#6a4c30',1.8);K.snd('rock_break',hole);K.snd('roar',W.pos,{vol:.8});rn=0;RT.length=0;for(let i=0;i<9;i++){const a=i/9*TAU;root(hole.x+sin(a)*1.9,hole.z+cos(a)*1.9,a,1.15)}
  const S1=CL2;let sp=19,land=false;b.play('b_glide');while(s<S1-.05){const dt=yield 0;t+=dt;sp+=((S1-s<7?3+(S1-s)*2.1:19)-sp)*Math.min(1,dt*9);s=Math.min(S1,s+sp*dt);wa.s=s;H.calm=Math.max(0,H.calm-dt*3);H.draw(t);litter(dt);rooty(dt);if((q-=dt)<=0){q=.07;K.burst('rock',hole.x,y0+.6,hole.z,3,'#6a4c30',1.1)}
   if(!land&&s+wa.ahead*.8>S1*.71){land=true;const p=C(tall?-2.7:-3.7,0,2);K.shake(.9);K.burst('dust',p.x,y0+.3,p.z,30,SOIL,2.2);K.burst('leaf',p.x,y0+.6,p.z,18,'#7cc048',1.4);K.ring(p.x,p.z,5,'#c8d070',.5);K.snd('boom',p)}if(s>S1-3)wa.neck=Math.max(0,wa.neck-dt*3.4);if(u>4)break;u+=dt}
  /* round itself, head high, and it looks at you */
  W.yaw=f;wa.rate=4.2;wa.to=0;b.play('roar');K.snd('roar',W.pos);K.shake(.8);K.ring(g.x,g.z,9,'#c8d070',.8);let o=.62;while(o>0){const dt=yield 0;o-=dt;t+=dt;wa.neck=Math.max(0,wa.neck-dt*5);wa.tick(dt);W.model.lookAt&&W.model.lookAt(K.will);H.draw(t);litter(dt);rooty(dt)}wa.off();K.running=false;H.sway=.3}
 const root=(x,z,a,s)=>{if(!roots||roots.dead)roots=K.pool('roots',crook,26,{life:'event',cast:true});const q=RT[rn%26]||(RT[rn%26]={});q.i=rn%26;q.x=x;q.z=z;q.y=K.y(x,z);q.a=a;q.t=0;q.s=s*(.85+K.rnd(.4));rn++};

 /* ================= WHAT STAYS: a ring of roots in flower ================= */
 let kept=null;const keepsake=(on,fresh)=>{if(!on){if(kept){kept.end();kept=null}return}if(kept&&!kept.dead)return;const n=13,R=8.6,p=kept=K.pool('ring of roots',arch,n,{life:'keep',cast:true});let u=fresh?-1.2:9;p.im.name='ring of roots in flower';const put=()=>{for(let i=0;i<n;i++){const a=i/n*TAU+.24,x=g.x+sin(a)*R,z=g.z+cos(a)*R,k=sm(0,.5,u-i*.11),q=k*(1+.18*sin(k*Math.PI));if(k<=0)p.hide(i);else p.put(i,x,K.y(x,z)-.12-(1-q)*1.4,z,.92+.16*sin(i*2.4),a,.06*sin(i*5),0,Math.max(.05,q)*(.92+.14*cos(i*3.1)))}};put();if(u<3)p.step=dt=>{const b=u;u+=dt;for(let i=0;i<n;i++)if(b<i*.11&&u>=i*.11){const a=i/n*TAU+.24,x=g.x+sin(a)*R,z=g.z+cos(a)*R;K.burst('petal',x,K.y(x,z)+1,z,10,'#ff9ac0',1.3);K.burst('dust',x,K.y(x,z)+.2,z,6,SOIL,1.2)}put();if(u>2.6)p.step=null}};
 return{sign,arrive,day,keepsake,dbg:{H,w,wa,hoops,get mode(){return mode},get got(){return got},get end(){return end},get blooms(){return blooms},get knots(){return knots},get legs(){return legs}}}}
