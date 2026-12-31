/* The dive. createTunnel(G): the inside of the cable, one woven tube with two bends, the lamps of the screen in front of it, and somebody fat coming the other way.
   createDive(G,room,tun,ov) -> {menuCam(cam),into({buddy,title,short}),out({buddy,title})}, both -> {t,update(dt),draw(),skip(),done}.
   No fade and no black: the end of the tube is a hole, and what is behind the hole is the real title screen (or the real room), already running. */
import {THREE,part,merge,box,ball,cyl,rng,clamp,lerp,damp,MAT,GLOWMAT} from '../core/kit.js';import {SC} from './shell-room.js';
const V3=THREE.Vector3,Q4=THREE.Quaternion,UP=new V3(0,1,0),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},ein=x=>x*x,eout=x=>1-(1-x)*(1-x);
const v1=new V3(),v2=new V3(),v3=new V3(),v4=new V3(),q1=new Q4(),q2=new Q4(),q3=new Q4(),m1=new THREE.Matrix4(),e1=new THREE.Euler();
/* a buddy that is carried from picture to picture: one body, never built twice. size: how tall it is here */
export function carry(G,species){const c=G.creatures.make(species,{parent:new THREE.Scene()}),B={};for(const b of c.mesh.skeleton.bones)B[b.name]=b;const four=!!B.legFL,legs=[B.legL||B.legBL,B.legR||B.legBR].filter(Boolean),wide=c.radius/c.height;
 const X={c,species,four,legs,wide,size:1,kick:0,t:0,in(scene){if(c.root.parent!==scene)scene.add(c.root);if(G.creatures.motes.mesh.parent!==scene)scene.add(G.creatures.motes.mesh);c.root.visible=true;return X},
  stand(p,yaw,size,sq=0){X.size=size;const k=size/c.height,w=1/Math.sqrt(1+sq);c.root.position.copy(p);c.root.quaternion.setFromAxisAngle(UP,yaw);c.root.scale.set(k*w,k*(1+sq),k*w)},
  /* head first along dir, hips at p, rolled by a, pulled long by L */
  fly(p,dir,size,roll=0,L=1){X.size=size;const k=size/c.height,h=c.height,t=1/Math.sqrt(L);
   if(four){q1.setFromUnitVectors(v1.set(0,0,1),v2.copy(dir).normalize());q2.setFromAxisAngle(v2,roll);c.root.scale.set(k*t,k*t,k*L);v1.set(0,.42*h*k*t,-.22*h*k*L)}
   else{q1.setFromUnitVectors(UP,v2.copy(dir).normalize());/* belly down */q3.setFromAxisAngle(UP,Math.PI);q1.multiply(q3);q2.setFromAxisAngle(v2,roll);c.root.scale.set(k*t,k*L,k*t);v1.set(0,.34*h*k*L,0)}
   q1.premultiply(q2);c.root.quaternion.copy(q1);c.root.position.copy(p).sub(v1.applyQuaternion(q1))},
  update(dt,mv=0,o){X.t+=dt;c.setMove(mv,o);c.update(dt);if(X.kick>0)for(let i=0;i<legs.length;i++){legs[i].rotation.x+=X.kick*(.55*Math.sin(X.t*34+i*Math.PI)-.1);legs[i].rotation.z+=X.kick*.16*(i?-1:1)}},
  dispose(){if(G.creatures.motes.mesh.parent)G.creatures.motes.mesh.parent.remove(G.creatures.motes.mesh);c.dispose()}};return X}
/* something over everything: a hole that closes in one colour, and the rim of the glass seen from inside */
export function overlay(G){const m=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{r:{value:2},c:{value:new THREE.Vector2(.5,.5)},col:{value:new THREE.Color('#000')},a:{value:1},rim:{value:0},t:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform float r,a,rim,t;uniform vec2 c;uniform vec3 col;varying vec2 v;void main(){vec2 k=a>1.?vec2(a,1.):vec2(1.,1./a);float d=length((v-c)*k);float w=fwidth(d)*1.2;float o=smoothstep(r-w,r+w,d);vec3 q=col;
   if(rim>0.){vec2 z=abs(v-.5)*2.;float p=pow(pow(z.x,7.)+pow(z.y,7.),1./7.);float b=smoothstep(.86,.97,p)*rim;float s=.10*rim*step(.5,fract(gl_FragCoord.y/6.));float g=smoothstep(.80,.93,p)*(1.-smoothstep(.93,.99,p));vec3 f=mix(vec3(.02,.02,.05),vec3(.25,.75,.85),g*.7);float al=max(b,s);q=mix(b>s?f:vec3(.02,.05,.12),q,o);o=max(o,al);}
   gl_FragColor=vec4(q,o);
   #include <colorspace_fragment>
  }`}),s=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;s.add(q);const U=m.uniforms;
 return{U,mat:m,draw(){if(U.r.value>1.6&&U.rim.value<=0)return;U.a.value=innerWidth/innerHeight;const R=G.renderer,ac=R.autoClear;R.autoClear=false;R.render(s,cam);R.autoClear=ac},scene:s,cam}}
export function createTunnel(G){const scene=new THREE.Scene(),R=rng(9),LEN=52,RAD=1.75;
 const curve=new THREE.CatmullRomCurve3([[0,0,0],[0,0,-6],[.8,.3,-13],[6.5,2.4,-20],[8.4,.2,-27],[3.4,-3.2,-34],[-1.4,-1.2,-41],[-1.6,0,-47],[-1.6,0,-53]].map(p=>new V3(...p)));curve.arcLengthDivisions=400;
 const U={a:{value:new THREE.Color('#2585c8')},b:{value:new THREE.Color('#3cc6bc')},t:{value:0},go:{value:0}};
 const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,150,RAD,28,false),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:U,vertexShader:'varying vec2 v;varying float d;void main(){v=uv;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
  fragmentShader:`uniform vec3 a,b;uniform float t,go;varying vec2 v;varying float d;
  float hump(float s){s=abs(fract(s)-.5)*2.;return 1.-smoothstep(.62,.80,s);} float rnd(float s){s=(fract(s)-.5)*2.;return sqrt(max(0.,1.-s*s*1.4));}
  void main(){float p=v.x*${(LEN*.40).toFixed(2)},c=v.y*6.;float A=p+c,B=p-c;float w=mod(floor(A)+floor(B),2.);float ha=hump(A),hb=hump(B);float top=w<.5?1.:0.;float useA=max(ha*top,ha*(1.-hb));useA=step(.5,useA);float any=max(ha,hb);
   float sh=useA>.5?rnd(A):rnd(B);float lap=useA>.5?(1.-top)*(1.-smoothstep(.55,1.25,abs(fract(B)-.5)*2.+.0)):top*(1.-smoothstep(.55,1.25,abs(fract(A)-.5)*2.));float under=(useA>.5?(1.-top):top)*max(ha*hb,0.);vec3 k=useA>.5?a*1.15:b;
   float along=useA>.5?B:A;float id=useA>.5?floor(A):floor(B)+17.;float pulse=pow(max(0.,sin(along*1.0472-t*9.+id*2.0944)),22.);
   vec3 col=k*(.20+.95*pow(sh,1.6))*(1.-.62*lap)+vec3(1.,.98,.9)*pow(sh,16.)*.30;col+=(k*.6+vec3(.85,.9,.8))*pulse*sh*1.1;
   vec3 gap=mix(a,b,.5)*.05+b*pow(max(0.,sin(p*1.7-t*6.)),8.)*.35;col=mix(gap,col,any);
   float far=smoothstep(4.,34.,d);col=mix(col,mix(a,b,.4)*.14,far*.88);col+=vec3(1.,.96,.86)*smoothstep(.90,1.,v.x)*.85;
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`}));scene.add(tube);scene.background=null;
 /* lamps, each as big as a house. The gap between two of them is just wide enough */
 const NX=19,NY=7,lg=merge([part(new THREE.CapsuleGeometry(.36,1.7,5,12),(x,y,z,nx,ny,nz)=>new THREE.Color().setScalar(.10+1.0*Math.pow(Math.max(0,nz),2.2)*(1-.35*Math.abs(y)/1.2)))]),lamps=new THREE.InstancedMesh(lg,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),NX*NY),cl=new THREE.Color();
 for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const n=j*NX+i;m1.makeTranslation((i-(NX-1)/2+.5)*1.02-.0,(j-(NY-1)/2)*2.75,3.4);m1.scale(v1.set(1,1,.8));lamps.setMatrixAt(n,m1);const k=.45+.75*R();lamps.setColorAt(n,cl.setRGB(...[[1.6,.16,.18],[.14,1.3,.26],[.16,.36,1.8]][i%3].map(x=>x*k)))}lamps.frustumCulled=false;scene.add(lamps);
 /* light rushing past */
 const NS=70,stG=new THREE.BoxGeometry(.022,.022,1),stm=new THREE.InstancedMesh(stG,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75,toneMapped:false,depthWrite:false}),NS),sd=[];for(let i=0;i<NS;i++)sd.push([R(),R()*6.283,.75+R()*.8,1+R()*2]);stm.frustumCulled=false;scene.add(stm);
 /* somebody going home, backside first */
 const fat=new THREE.Group(),fg=(()=>{const c='#f2b27e',k=(x,y,z,nx,ny,nz)=>nz>.2?'#ffc794':c;return merge([part(ball(.62,3),k,{p:[.30,0,.35],s:[.86,1,.95]}),part(ball(.62,3),k,{p:[-.30,0,.35],s:[.86,1,.95]}),part(ball(.80,3),'#d8824e',{p:[0,.05,-.75],s:[1,.95,1.5]}),part(ball(.17,2),'#fff0d8',{p:[0,.55,.72]}),part(ball(.2,2),'#8a4a30',{p:[.55,-.62,.55],s:[.8,.7,1.3]}),part(ball(.2,2),'#8a4a30',{p:[-.55,-.62,.55],s:[.8,.7,1.3]})])})(),fm=new THREE.Mesh(fg,MAT);fat.add(fm);scene.add(fat);
 const hemi=new THREE.HemisphereLight('#ffffff','#7f78c8',1.9),dir=new THREE.DirectionalLight('#fff4dc',2.2);dir.position.set(.4,1,.8);scene.add(hemi,dir,dir.target);
 const cam=new THREE.PerspectiveCamera(80,1,.05,90),up=new V3(),T={scene,cam,curve,LEN,lamps,
  colors(a,b){U.a.value.set(a);U.b.value.set(b)},
  /* s: metres along the cable, below 0: still in front of the lamps. roll with the bends */
  at(s,o){if(s<0)return o.set(0,0,-s);return curve.getPointAt(Math.min(1,s/curve.getLength()),o)},
  place(s,fov,shake=0){const L=curve.getLength();T.at(s,cam.position);if(s<=0)cam.position.z=-s;const a=clamp((s+4.2)/L,0,1);curve.getPointAt(a,v1);if(s+4.2>L)v1.addScaledVector(curve.getTangentAt(1,v2),s+4.2-L);if(s>L)cam.position.addScaledVector(curve.getTangentAt(1,v2),s-L);const roll=Math.sin(clamp(s/L,0,1)*Math.PI*2)*.55*(1-ss(L*.8,L,s));up.set(Math.sin(roll),Math.cos(roll),0);cam.up.copy(up);cam.lookAt(v1);cam.fov=fov;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();cam.updateMatrixWorld()},
  /* the buddy, ahead of the camera by d metres */
  body(B,s,d,t,back){const L=curve.getLength(),k=clamp((s+d)/L,0,1);T.at(s+d,v3);curve.getTangentAt(k,v4);if(back)v4.negate();const w=.38;v3.x+=Math.cos(t*7)*w*.6;v3.y+=Math.sin(t*9)*w*.5-.12;B.fly(v3,v4,1.45,t*(back?-8:10),1.55-.25*Math.sin(t*20))},
  fatAt(s,t){const L=curve.getLength();fat.visible=s>.3&&s<L-1;if(!fat.visible)return;curve.getPointAt(s/L,v3);curve.getTangentAt(s/L,v4);fat.position.copy(v3);fat.quaternion.setFromUnitVectors(v1.set(0,0,-1),v4);fat.translateX(.86);fat.translateY(-.30);fat.rotateZ(.35+Math.sin(t*16)*.16);const w=1+.07*Math.sin(t*38);fat.scale.set(.72*w,.72/w,1.05)},
  update(dt,s,speed){U.t.value+=dt;const L=curve.getLength();for(let i=0;i<NS;i++){const[a,b,r,l]=sd[i],p=((a*L*1+U.t.value*-6)%L+L)%L/L;curve.getPointAt(p,v3);curve.getTangentAt(p,v4);q1.setFromUnitVectors(v1.set(0,0,-1),v4);v2.set(Math.cos(b)*r,Math.sin(b)*r,0).applyQuaternion(q1);v3.add(v2);m1.compose(v3,q1,v1.set(1,1,l*(.4+speed*.05)));stm.setMatrixAt(i,m1)}stm.instanceMatrix.needsUpdate=true},
  draw(clear){const r=G.renderer,ac=r.autoClear;r.autoClear=false;if(clear){r.setClearColor(U.a.value.clone().multiplyScalar(.035),1);r.clear()}else r.clearDepth();r.render(scene,cam);r.autoClear=ac},
  dispose(){scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material!==MAT&&o.material.dispose();o.isInstancedMesh&&o.dispose()}})}};return T}
/* ---------------------------------------------------------------- the two flights ---------------------------------------------------------------- */
export function createDive(G,room,tun,ov,snd){const cam=new THREE.PerspectiveCamera(40,1,.02,30),p0=new V3(),l0=new V3(),up=()=>innerWidth<innerHeight;let f0=40;
 /* the chair's view: upright the glass fills the width, sideways the height */
 const menuPose=()=>{const a=innerWidth/innerHeight;if(a<1){f0=58;const d=(SC.w+.26)/(2*Math.tan(f0*Math.PI/360)*a);p0.set(.10,SC.y+.40,d);l0.set(.02,SC.y-.10,0)}else{f0=38;const d=(SC.h+.50)/(2*Math.tan(f0*Math.PI/360));p0.set(.16,SC.y+.34,d);l0.set(.02,SC.y-.10,0)}};
 const set=(p,l,f,roll=0)=>{cam.position.copy(p);cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(l);cam.fov=f;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
 const sway=t=>{menuPose();p0.x+=Math.sin(t*.5)*.02;p0.y+=Math.sin(t*.37)*.012};
 const drawRoom=()=>{const r=G.renderer;r.autoClear=true;r.render(room.scene,cam)};
 const C=new V3(0,SC.y-.03,0),pos=new V3(),look=new V3(),dir=new V3(),hip=new V3();
 const D={cam,drawRoom,menuCam(t){sway(t);set(p0,l0,f0)},
  /* ---- in ---- */
  into({buddy:B,title:T,short,onRoomEnd}){const S=room.S,A={t:0,done:false,stage:'room',n:0},J0=.16,HIT=.42,POP=.76,GLASS=.94,END=1.80,LAND=2.0,h=B.four?.40:.50;const say=(k,at,f)=>{if(!A[k]&&A.t>=at){A[k]=1;f()}};sway(0);const from=room.spot.clone(),yaw0=Math.PI-.25;
   const leave=()=>{if(A.out)return;A.out=1;A.stage='tunnel';room.U.rip.value.w=0;room.U.bul.value.z=0;S.type=1;onRoomEnd&&onRoomEnd()};
   const arrive=()=>{if(A.arr)return;A.arr=1;A.stage='title';B.kick=0;T.arrive(B)};
   A.skip=()=>{if(A.t<.15||A.arr)return;leave();arrive();A.t=END;A.done=true};
   A.update=dt=>{if(A.done)return;A.t+=dt*(short&&A.t<HIT?2.4:1);const t=A.t;
    if(t<GLASS){/* the room */
     say('s1',0,()=>{snd.play('ui_ok');snd.muffle(1);room.hit();S.nod=1;B.c.play('notice')});say('s2',.12,()=>snd.play('clack',{rate:1.3}));say('s3',J0,()=>snd.play('jump',{vol:.9}));
     B.in(room.scene);
     if(t<J0){B.kick=0;B.stand(from,yaw0,h,-.28*Math.sin(clamp(t/J0,0,1)*Math.PI*.8));B.update(dt)}
     else if(t<HIT){const k=(t-J0)/(HIT-J0);pos.lerpVectors(from,C,eout(k));pos.y+=h*.34*(1-k)+Math.sin(k*Math.PI)*.17;pos.z=lerp(from.z,.10,k);dir.set((1-k)*-.6,lerp(1,-.05,ss(0,.7,k)),-ss(0,.6,k)-.05);B.fly(pos,dir,h,k*k*Math.PI*2,1.12);B.kick=.4;B.update(dt,0,{air:1})}
     else if(t<POP){/* stuck at the hips */
      say('hit',HIT,()=>{const r=room.U.rip.value;r.set(.5,.46,0,1);snd.play('thud',{vol:.9});snd.play('swim',{vol:1.1});snd.play('bounce',{rate:1.5,vol:.7})});const k=t-HIT,w=Math.sin(k*58)*.09;hip.set(C.x+w*.12,C.y+Math.sin(k*40)*.006,.075-.02*k);dir.set(w,.05+w*.3,-1);B.fly(hip,dir,h*1.06,w*1.8,1-.06*Math.sin(k*44));B.kick=1;B.update(dt,0,{air:1});say('sq',HIT+.1,()=>snd.play('beat',{rate:1.7,vol:.8}))}
     else{say('pop',POP,()=>{room.U.rip.value.set(.5,.46,0,1.7);snd.play('pop',{vol:1.5});snd.whoosh(1.05);S.nod=1});const k=(t-POP)/.07;hip.set(C.x,C.y,.07-k*.7);dir.set(0,0,-1);B.fly(hip,dir,h,0,1.3);if(k>1)B.c.root.visible=false;B.update(dt,0,{air:1})}
     room.update(dt);
     /* past his ear, brake, and after it */
     const a=ss(0,HIT+.03,t),b=ss(HIT-.02,POP,t),c=ein(clamp((t-POP)/(GLASS-POP),0,1));sway(0);v1.set(.05,SC.y+.10,1.05);v2.set(.10,SC.y+.05,up()?.98:.86);pos.lerpVectors(p0,v1,a).lerp(v2,b);v3.set(.012,SC.y-.012,.052);pos.lerp(v3,c);look.lerpVectors(l0,C,a);look.z=-c*.6;look.lerp(v3.set(.012,SC.y-.012,-1),c);set(pos,look,lerp(lerp(f0,up()?54:44,b),84,c),(a-b)*-.05+c*.10)}
    else{leave();const L=tun.curve.getLength(),k=clamp((t-GLASS)/(END-GLASS),0,1);
     say('t0',GLASS,()=>snd.play('glitch',{vol:.5,rate:1.4}));
     /* out of the lamps, along, and brake hard at the hole */
     const Q=.20,s=k<Q?lerp(-10.5,0,Math.pow(k/Q,1.25)):lerp(0,L+.6,1-Math.pow(1-(k-Q)/(1-Q),1.5));A.s=s;A.k=k;tun.update(dt,s,30*(1-k));
     if(k<1){tun.place(s,lerp(86,lerp(80,T.cam.fov,ss(.75,1,k)),ss(0,.3,k)));A.showTitle=s>L*.52;if(A.showTitle){say('tu',0,()=>{T.hush&&T.hush();snd.muffle(0);T.music()});T.update(dt*.5)}
      const d=lerp(2.2,3.6,ss(0,.4,k))+ss(.72,1,k)*7;if(s+d<L+.2){B.in(tun.scene);B.kick=.7;tun.body(B,Math.max(0,s),d,t);B.update(dt,0,{air:1});B.c.root.visible=k>.05}else B.c.root.visible=false;
      tun.fatAt(lerp(L*.72,L*.08,clamp((k-.18)/.5,0,1)),t);say('sqz',GLASS+.30,()=>snd.play('burp',{vol:.5,rate:1.5}))}
     else{arrive();T.update(dt);if(t>=LAND)A.done=true}}};
   A.draw=()=>{if(A.stage==='room')drawRoom();else if(A.stage==='tunnel'){if(A.showTitle)T.draw();tun.draw(!A.showTitle)}else T.draw()};
   return A},
  /* ---- out ---- */
  out({buddy:B,title:T,short}){const S=room.S,A={t:0,done:false,stage:'title'},IN=.20,TUB=.66,FACE=1.06,ROUND=1.42,POP=1.72,END=2.0,h=B.four?.40:.50;const say=(k,at,f)=>{if(!A[k]&&A.t>=at){A[k]=1;f()}};const from=C.clone();let face0=null;sway(0);
   const end=()=>{S.lean=0;S.chew=0;S.type=1;S.turn=0;room.U.bul.value.z=0;ov.U.rim.value=0;ov.U.r.value=2;B.kick=0;B.in(room.scene);B.stand(room.spot,Math.PI-.25,h);snd.muffle(0);A.stage='room';sway(0);set(p0,l0,f0);A.done=true};
   A.skip=()=>{if(A.t<.15||A.done)return;end()};
   A.update=dt=>{if(A.done)return;A.t+=dt;const t=A.t,L=tun.curve.getLength();ov.U.rim.value=0;
    if(t<IN){say('a',0,()=>{T.leave&&T.leave(B);snd.play('unbond',{vol:.9});snd.whoosh(.8);snd.muffle(1)});T.update(dt);const k=t/IN;T.screen(B,ov.U.c.value);ov.U.r.value=lerp(1.2,0,ein(k));ov.U.col.value.set(T.colors[1])}
    else if(t<TUB){A.stage='tunnel';const k=(t-IN)/(TUB-IN),s=lerp(1,L+.3,Math.pow(k,.92));ov.U.c.value.set(.5,.5);ov.U.r.value=lerp(0,1.8,ss(0,.22,k));tun.update(dt,s,30);tun.place(s,82);A.see=s>L*.52;S.lean=1;S.chew=1;S.type=0;room.update(dt);const d=3+4*k;if(s+d<L){B.in(tun.scene);B.kick=.8;tun.body(B,s,d,t,true);B.update(dt,0,{air:1})}else B.c.root.visible=false;tun.fatAt(-1);inside(0)}
    else if(t<FACE){A.stage='glass';say('f',TUB,()=>snd.play('chop',{vol:.25,rate:.7}));say('f2',TUB+.2,()=>snd.play('chop',{vol:.25,rate:.75}));room.update(dt);inside((t-TUB)/(FACE-TUB));ov.U.rim.value=1}
    else{A.stage='room';say('g',FACE,()=>{room.U.rip.value.set(.5,.5,0,1.2);snd.play('swim',{vol:.8});snd.muffle(0)});const k=clamp((t-FACE)/(ROUND-FACE),0,1),e=k*k*(3-2*k);S.lean=1-ss(.15,.9,k);S.chew=k<.5?1:0;if(k>.6)S.type=1;
     /* out through the glass, round him with our eyes on him, and in close for what comes next */
     sway(0);const near=ss(.55,1,k)*(1-ss(POP,END,t)),q0=1-e;v1.set(0,SC.y-.02,.06);v2.set(1.25,SC.y+.42,.55);pos.set(0,0,0).addScaledVector(v1,q0*q0).addScaledVector(v2,2*q0*e).addScaledVector(p0,e*e);pos.lerp(v3.set(.16,SC.y+.12,.98),near*.72);look.copy(face0);look.lerp(l0,ss(.30,.95,k));look.lerp(C,near*.8);set(pos,look,lerp(up()?80:62,f0,ss(.1,1,k)),Math.sin(k*Math.PI)*.12);
     const U=room.U.bul.value;if(t<POP){const q=ss(ROUND-.20,ROUND-.06,t),z=clamp((t-ROUND+.06)/.10,0,1);U.set(.5,.46,q*(1-z*.75),0);
      /* backside first. Stuck again */if(z>0){say('b',ROUND-.06,()=>{snd.play('swim',{vol:.9});room.U.rip.value.set(.5,.46,0,1.1)});say('b2',ROUND+.1,()=>snd.play('beat',{rate:1.7,vol:.8}));const w=Math.sin(t*55)*.09*z;hip.set(C.x+w*.12,C.y+Math.sin(t*39)*.006,lerp(-.24,.075,z));dir.set(w,.05+w*.3,-1);B.in(room.scene);B.fly(hip,dir,h*1.06,w*1.8,1-.06*Math.sin(t*44));B.kick=1;B.update(dt,0,{air:1})}else B.c.root.visible=false}
     else{say('p',POP,()=>{snd.play('pop',{vol:1.6});snd.play('burp',{vol:.4,rate:1.6});room.U.rip.value.set(.5,.46,0,1.6);S.nod=1;B.in(room.scene);B.c.play('happy')});U.z=Math.max(0,U.z-dt*9);const q=clamp((t-POP)/(END-POP),0,1);from.set(0,SC.y-.1,.12);pos.lerpVectors(from,room.spot,q);pos.y+=Math.sin(q*Math.PI)*.16;B.kick=.6*(1-q);B.stand(pos,Math.PI-.25+(1-q)*4.5,h,q>.92?-.25:.12);B.update(dt,0,q<1?{air:1}:undefined);if(q>=1){snd.play('land',{vol:.8});S.type=1;end()}}
     room.update(dt)}};
   const inside=k=>{/* just behind the glass, looking out at a far too big face */room.J.head.updateWorldMatrix(true,false);v3.setFromMatrixPosition(room.J.head.matrixWorld);v3.y+=.115;if(!face0)face0=v3.clone();face0.lerp(v3,.25);v1.set(.02*Math.sin(k*3),SC.y-.02,.06);set(v1,face0,up()?80:62)};
   A.draw=()=>{if(A.stage==='title')T.draw();else if(A.stage==='tunnel'){if(A.see)drawRoom();tun.draw(!A.see)}else drawRoom();ov.draw()};
   return A}};
 return D}
