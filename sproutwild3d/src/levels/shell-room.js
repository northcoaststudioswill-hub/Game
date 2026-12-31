/* A stand-in for the cottage at night: Will at his desk, a fat old monitor on a pile of books, a cold mug, the rig. createRoom(G) ->
   {scene,update(dt),screen:{w,h,y,U},spot (where the buddy stands),will,look(v),lean(k),type(k),chew(k),glow(hex),dispose()}. Anything with these can take its place later. */
import {THREE,part,merge,mesh,box,ball,cyl,cap,tor,cone,rng,damp,clamp,lerp,MAT,GLOWMAT} from '../core/kit.js';import {propGeo} from '../actors/chars-props.js';import {label} from './shell-letters.js';
export const SC={w:.96,h:.72,y:1.44};   /* the glass: its middle is at (0,y,0), it looks to +z */
const V3=THREE.Vector3;
/* the glass. From afar a picture; closer it is lamps, red green blue. It ripples like a pond, and it can bulge */
export function glassMat(){return new THREE.ShaderMaterial({uniforms:{tex:{value:null},t:{value:0},rip:{value:new THREE.Vector4(.5,.5,9,0)},bul:{value:new THREE.Vector4(.5,.5,0,0)},on:{value:1},sheen:{value:1},N:{value:new THREE.Vector2(120,90)}},
 vertexShader:`uniform vec4 bul,rip;uniform float t;varying vec2 v;varying float vB;varying vec3 vP;void main(){v=uv;vec3 p=position;vec2 q=(uv-.5)*2.;p.z+=.045*(1.-dot(q,q)*.5);vec2 d=(uv-bul.xy)*vec2(1.333,1.);float r=length(d);
  vB=exp(-pow(r/.26,2.))*bul.z;p.z+=vB*.13;
  vec2 e=(uv-rip.xy)*vec2(1.333,1.);float s=length(e);p.z+=sin(s*34.-rip.z*26.)*exp(-s*3.5)*exp(-rip.z*4.)*rip.w*.022;vP=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D tex;uniform float t,on,sheen;uniform vec4 rip,bul;uniform vec2 N;varying vec2 v;varying float vB;varying vec3 vP;
 void main(){vec2 e=(v-rip.xy)*vec2(1.333,1.);float s=length(e),w=sin(s*34.-rip.z*26.)*exp(-s*3.5)*exp(-rip.z*4.)*rip.w;vec2 uv=clamp(v+e/(s+.01)*w*.035,.002,.998);uv-=(v-bul.xy)*vB*.35;
  vec2 g=uv*N;float px=max(fwidth(g.x),fwidth(g.y));float k=smoothstep(.30,.09,px);vec3 far=texture2D(tex,uv).rgb;vec3 c=far;
  if(k>0.){vec2 id=floor(g),f=fract(g);vec3 q=texture2D(tex,(id+.5)/N).rgb;vec3 m=vec3(0.);for(int i=0;i<3;i++){vec2 o=(f-vec2((float(i)+.5)/3.,.5))/vec2(.145,.42);float a=1.-smoothstep(.72,1.,pow(pow(abs(o.x),4.)+pow(abs(o.y),4.),.25));m[i]=a*(.75+.5*(1.-dot(o,o)*.6));}vec3 l=(q*1.25+.10)*m*1.7;c=mix(far,l,k);}
  c*=1.-.05*(1.-k)*sin(v.y*N.y*6.2832);c+=vec3(.55,.8,1.)*max(0.,w)*.30;vec2 z=(v-.5)*2.;c*=1.-.35*pow(max(abs(z.x),abs(z.y)),8.);
  if(bul.z>.01){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));float l=dot(n,normalize(vec3(-.35,.75,.45)));c*=mix(1.,.42+1.0*max(0.,l),min(1.,bul.z));c+=vec3(1.,.95,.9)*pow(max(0.,dot(n,normalize(vec3(-.15,.5,.8)))),30.)*.5*min(1.,vB*3.);}c+=sheen*vec3(.10,.12,.18)*smoothstep(.02,.0,abs(v.x-v.y*.35-.02)-.05)*.6*(1.-k);
  gl_FragColor=vec4(c*on,1.);
  #include <colorspace_fragment>
 }`})}
export function createRoom(G){const scene=new THREE.Scene(),R=rng(77),trash=[],keep=x=>{trash.push(x);return x},toon=[],glow=[],put=(m,...g)=>m.push(...g);scene.background=new THREE.Color('#141030');
 const DY=.80,wood='#8a5a3a',woodL='#b07a4c';
 /* ---- walls, floor, night ---- */
 const wall=(x,y,z,a)=>{const k=clamp(y/2.9,0,1);return new THREE.Color('#40386f').lerp(new THREE.Color('#282250'),k)};
 put(toon,part(new THREE.PlaneGeometry(5.2,3,12,8),wall,{p:[0,1.5,-1.0]}),part(new THREE.PlaneGeometry(5.6,3,12,6),(x,y)=>new THREE.Color('#3a3266').lerp(new THREE.Color('#241e48'),y/3),{p:[-2.6,1.5,1.4],r:[0,Math.PI/2,0]}),part(new THREE.PlaneGeometry(5.6,3,12,6),wall,{p:[2.6,1.5,1.4],r:[0,-Math.PI/2,0]}),part(new THREE.PlaneGeometry(5.2,3,12,8),(x,y)=>new THREE.Color('#4a3a68').lerp(new THREE.Color('#2a2248'),y/3),{p:[0,1.5,3.6],r:[0,Math.PI,0]}));
 for(let i=0;i<13;i++)put(toon,part(box(.39,.05,4.7),i%2?'#5a3d44':'#523741',{p:[-2.4+i*.4,-.025,1.3]}));put(toon,part(new THREE.PlaneGeometry(5.2,4.8),'#1e1a3c',{p:[0,2.95,1.3],r:[Math.PI/2,0,0]}));
 put(toon,part(cyl(.95,.95,.02,28),'#3c8f8a',{p:[-.2,.012,1.3],s:[1.25,1,1]}),part(cyl(.8,.8,.024,28),'#f0dcae',{p:[-.2,.012,1.3],s:[1.25,1,1]}),part(cyl(.62,.62,.028,28),'#d8604c',{p:[-.2,.012,1.3],s:[1.25,1,1]}));
 /* the window: stars, a moon with a dent in it, the hill */
 const wx=-.98,wy=1.98;put(glow,part(new THREE.PlaneGeometry(.98,1.04,1,6),(x,y)=>new THREE.Color('#2c4fa8').lerp(new THREE.Color('#101c58'),clamp((y-1.5)/1,0,1)),{p:[wx,wy,-.985]}));for(let i=0;i<20;i++)put(glow,part(ball(.006+R()*.007,0),'#fff6da',{p:[wx-.45+R()*.9,wy-.2+R()*.68,-.97]}));put(glow,part(cyl(.13,.13,.01,22),'#ffeeb8',{p:[wx+.2,wy+.24,-.972],r:[Math.PI/2,0,0]}),part(cyl(.026,.026,.01,12),'#ecd293',{p:[wx+.16,wy+.27,-.964],r:[Math.PI/2,0,0]}),part(cyl(.034,.034,.01,12),'#ecd293',{p:[wx+.235,wy+.20,-.964],r:[Math.PI/2,0,0]}),part(ball(.6,2),'#14306a',{p:[wx-.2,wy-.95,-1.05],s:[1.1,.9,.25]}));
 for(const[x,y,w,h]of[[wx,wy+.54,1.12,.08],[wx,wy-.55,1.24,.09],[wx-.52,wy,.08,1.1],[wx+.52,wy,.08,1.1],[wx,wy,.04,1.04],[wx,wy,.98,.04]])put(toon,part(box(w,h,h<.06||w<.06?.05:.11),'#c79a6a',{p:[x,y,-.95]}));
 put(toon,part(cyl(.055,.04,.1,10),'#c8603c',{p:[wx-.28,wy-.45,-.88]}),...[0,1,2,3,4].map(i=>part(cone(.022,.2,5),'#4fae58',{p:[wx-.28+Math.cos(i*1.3)*.03,wy-.32,-.88+Math.sin(i*1.3)*.03],r:[Math.sin(i*1.3)*.5,0,-Math.cos(i*1.3)*.5]})));
 /* the shelf with the games he owns, all of them his own */
 const shelf=(x,y,w)=>{put(toon,part(box(w,.035,.26),woodL,{p:[x,y,-.87]}));let q=x-w/2+.05;while(q<x+w/2-.09){const bw=.035+R()*.05,bh=.19+R()*.12,c=['#d8604c','#3fae9c','#f0c04c','#7a6ad8','#e88ab0','#4a86c8'][R()*6|0];put(toon,part(box(bw,bh,.17),c,{p:[q+bw/2,y+.018+bh/2,-.87],r:[0,0,R()<.18?-.14:0]}));put(toon,part(box(bw*.55,.05,.005),'#fff0d0',{p:[q+bw/2,y+.03+bh*.7,-.783]}));q+=bw+.006+(R()<.12?.1:0)}};shelf(.98,2.12,1.3);shelf(1.1,1.66,.95);
 put(toon,part(ball(.075,2),'#ffd23c',{p:[1.42,2.2,-.80],s:[1,.85,1.15]}),part(ball(.05,2),'#ffd23c',{p:[1.42,2.285,-.75]}),part(cone(.022,.05,6),'#ff8a3c',{p:[1.42,2.28,-.69],r:[Math.PI/2,0,0]}));
 /* ---- the desk ---- */
 put(toon,part(box(2.5,.06,1.36),(x,y,z,nx,ny)=>ny>.5?'#a4704a':wood,{p:[0,DY-.03,-.18]}),part(box(.5,.72,1.1),'#6a4430',{p:[.94,.37,-.2]}),...[0,1,2].map(i=>part(box(.44,.2,.03),'#8a5a3a',{p:[.94,.16+i*.23,.36]})),...[0,1,2].map(i=>part(ball(.022,1),'#f0c04c',{p:[.94,.16+i*.23,.385]})),part(box(.07,.76,.07),wood,{p:[-1.17,.38,.4]}),part(box(.07,.76,.07),wood,{p:[-1.17,.38,-.78]}));
 /* three books and a pizza box hold the monitor up */
 const top=SC.y-SC.h/2-.135;let y=DY;for(const[w,h,c,r]of[[.86,.05,'#e8d3a8',.05],[.70,.045,'#3f7fae',-.06],[.74,.04,'#c8503c',.03]]){if(y+h>top+.01)break;put(toon,part(box(w,h,.56),(a,b,z,nx,ny,nz)=>nz>.7&&c!=='#e8d3a8'?'#f3e6c8':c,{p:[0,y+h/2,-.32],r:[0,r,0]}));y+=h}const lift=top-y;if(lift>.005)put(toon,part(box(.6,lift,.5),'#5a4a8a',{p:[0,y+lift/2,-.32]}));
 /* the monitor: fat, beige, taped */
 const bz='#d9cdb0',bd='#b3a583',W=SC.w,H=SC.h,f=.085,cy=SC.y;put(toon,part(box(W+f*2,f,.13),bz,{p:[0,cy+H/2+f/2,-.015]}),part(box(W+f*2,f+.05,.13),bz,{p:[0,cy-H/2-f/2-.025,-.015]}),part(box(f,H,.13),bz,{p:[-W/2-f/2,cy,-.015]}),part(box(f,H,.13),bz,{p:[W/2+f/2,cy,-.015]}));
 {const g=new THREE.CylinderGeometry(.44,.80,.56,4,1);g.rotateY(Math.PI/4);g.rotateX(-Math.PI/2);put(toon,part(g,(x,yy,z,nx,ny)=>ny>.4?'#cbbd9b':bd,{p:[0,cy-.02,-.36],s:[(W+f*2)/1.13,(H+f*2)/1.13,1]}))}
 for(const[a,x,yy]of[[1,0,H/2+.012],[1,0,-H/2-.012],[0,-W/2-.012,0],[0,W/2+.012,0]])put(toon,part(a?box(W+.05,.028,.06):box(.028,H+.05,.06),'#4a4152',{p:[x,cy+yy,.03]}));
 put(glow,part(ball(.012,1),'#7dff8a',{p:[W/2+.02,cy-H/2-.075,.055]}));put(toon,...[0,1,2].map(i=>part(cyl(.017,.017,.02,10),'#8a7d62',{p:[W/2-.10-i*.055,cy-H/2-.075,.055],r:[Math.PI/2,0,0]})),part(box(.17,.05,.004),'#efe5b8',{p:[-W/2+.02,cy+H/2+.045,.053],r:[0,0,-.5]}));
 /* a yellow note on the frame, the keyboard, papers, a mouse with a tail */
 put(toon,part(box(.13,.13,.004),'#ffe27a',{p:[-W/2-.035,cy-.12,.055],r:[0,0,.09]}),part(box(.09,.008,.002),'#6a5a3a',{p:[-W/2-.035,cy-.10,.059],r:[0,0,.09]}),part(box(.07,.008,.002),'#6a5a3a',{p:[-W/2-.04,cy-.125,.059],r:[0,0,.09]}));
 const kx=-.16,kz=.30;put(toon,part(box(.58,.035,.21),bz,{p:[kx,DY+.02,kz],r:[.07,0,0]}));for(let r=0;r<4;r++)for(let i=0;i<13;i++){const c=(i*7+r*3)%11===0?'#ff8a5c':(i+r)%9===0?'#4fc4b0':'#f4ecd6';put(toon,part(box(r===3&&i>3&&i<9?.044:.034,.018,.034),c,{p:[kx-.255+i*.0425,DY+.052-(r-1.5)*.0029,kz-.068+r*.045],r:[.07,0,0]}))}
 put(toon,part(ball(.045,2),bz,{p:[.24,DY+.018,.34],s:[.8,.55,1.2]}),part(box(.30,.006,.4),'#e8e2ff',{p:[-.72,DY+.004,.16],r:[0,.3,0]}),part(box(.28,.006,.38),'#fff8e0',{p:[-.76,DY+.010,.14],r:[0,.08,0]}),part(cap(.008,.18,6),'#ff7a3c',{p:[-.70,DY+.022,.2],r:[Math.PI/2,0,.7]}));
 /* the mug. It has been there since midnight */
 const mx=.235,mz=.09;put(toon,part(cyl(.058,.052,.125,18),(x,yy,z,nx,ny)=>ny>.5?'#2c1810':'#e8604c',{p:[mx,DY+.063,mz]}),part(tor(.036,.011,14),'#e8604c',{p:[mx+.07,DY+.066,mz]}),part(cyl(.049,.049,.004,18),'#3b2216',{p:[mx,DY+.122,mz]}),part(tor(.018,.003,10),'#8a7460',{p:[mx+.012,DY+.126,mz],r:[Math.PI/2,0,0]}),part(tor(.056,.004,20),'#6a4228',{p:[mx+.10,DY+.002,mz+.13],r:[Math.PI/2,0,0]}));
 /* the rig, and the torch beside it */
 for(const[n,x,z,s,ry]of[['rig',-.375,.10,1.35,.5],['torch',-.175,.075,1.2,-.5]]){const g=propGeo(n);if(!g)continue;const q=new THREE.Mesh(g,MAT),bb=(g.computeBoundingBox(),g.boundingBox);q.onBeforeRender=()=>g.setDrawRange(0,g.userData.base??Infinity);q.onAfterRender=()=>g.setDrawRange(0,Infinity);q.scale.setScalar(s);q.rotation.y=ry;q.position.set(x,DY-bb.min.y*s,z);scene.add(q)}
 /* a lamp with a bent neck, warm */
 put(toon,part(cyl(.09,.10,.025,18),'#2f8f86',{p:[1.0,DY+.013,-.35]}),part(cyl(.012,.012,.42,8),'#2f8f86',{p:[.97,DY+.21,-.35],r:[0,0,.12]}),part(cyl(.012,.012,.34,8),'#2f8f86',{p:[.84,DY+.54,-.30],r:[.2,0,.95]}),part(cone(.10,.15,18),'#38a89c',{p:[.68,DY+.61,-.25],r:[.15,0,-.35]}));put(glow,part(ball(.045,2),'#fff0b8',{p:[.665,DY+.545,-.24]}));
 /* cables: out of the back, over the edge, away */
 const tube=(pts,r,c)=>part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),22,r,6),c);put(toon,tube([[-.3,1.1,-.8],[-.7,.95,-.85],[-1.0,.84,-.7],[-1.27,.70,-.6],[-1.4,.2,-.5],[-1.9,.03,.1],[-2.5,.03,.6]],.022,'#e8a23c'),tube([[.2,1.1,-.8],[.5,.9,-.88],[.72,.82,-.8],[1.3,.83,-.6],[1.34,.4,-.55],[1.6,.02,-.5]],.014,'#4a4080'),tube([[-.16,.83,.2],[-.3,.82,.08],[-.2,.82,-.12]],.008,'#8a7d62'),tube([[.24,.82,.29],[.33,.82,.15],[.25,.83,-.05]],.007,'#8a7d62'));
 /* ---- what is behind him, for when we look out of the glass ---- */
 put(toon,part(box(.86,2.0,.07),'#8a5a3a',{p:[1.35,1.0,3.55]}),part(box(.7,.78,.03),'#9a6844',{p:[1.35,1.45,3.5]}),part(box(.7,.78,.03),'#9a6844',{p:[1.35,.52,3.5]}),part(ball(.04,1),'#f0c04c',{p:[1.05,.98,3.47]}),part(box(1.5,.42,.9),'#6a4a8a',{p:[-1.5,.22,3.05]}),part(box(1.42,.14,.86),'#f0dcc0',{p:[-1.5,.48,3.05]}),part(box(1.0,.16,.9),'#3fa89a',{p:[-1.72,.50,3.05]}),part(cap(.12,.42,8),'#fff3dc',{p:[-.98,.62,3.05],r:[Math.PI/2,0,0],s:[1,1,.6]}),part(box(.7,.9,.02),'#e8604c',{p:[-1.4,1.75,3.57],r:[0,0,.03]}),part(box(.56,.5,.02),'#ffd88a',{p:[-1.4,1.82,3.555],r:[0,0,.03]}),part(ball(.13,2),'#e8604c',{p:[-1.48,1.80,3.55],s:[1,1.1,.1]}),part(ball(.13,2),'#e8604c',{p:[-1.32,1.80,3.55],s:[1,1.1,.1]}));
 const gT=keep(merge(toon)),gG=keep(merge(glow)),mT=new THREE.Mesh(gT,MAT),mG=new THREE.Mesh(gG,GLOWMAT);scene.add(mT,mG);
 /* the chair turns */
 const chair=new THREE.Group();chair.add(new THREE.Mesh(keep(merge([part(cyl(.23,.21,.07,20),'#c8503c',{p:[0,.43,0]}),part(cyl(.03,.03,.32,8),'#4a4152',{p:[0,.25,0]}),...[0,1,2,3,4].map(i=>part(box(.24,.03,.045),'#4a4152',{p:[Math.cos(i*1.257)*.12,.08,-Math.sin(i*1.257)*.12],r:[0,i*1.257,0]})),...[0,1,2,3,4].map(i=>part(ball(.03,1),'#2a2436',{p:[Math.cos(i*1.257)*.24,.035,-Math.sin(i*1.257)*.24]})),part(box(.06,.3,.03),'#4a4152',{p:[0,.55,-.21]}),part(box(.36,.22,.05),'#c8503c',{p:[0,.72,-.215]})])),MAT));scene.add(chair);
 /* ---- the glass ---- */
 const gm=keep(glassMat()),U=gm.uniforms,glass=new THREE.Mesh(keep(new THREE.PlaneGeometry(W,H,48,36)),gm);glass.position.set(0,cy,0);scene.add(glass);
 /* ---- light ---- */
 const hemi=new THREE.HemisphereLight('#8f96f0','#3a2850',1.0),moon=new THREE.DirectionalLight('#8fb0ff',.75),blue=new THREE.PointLight('#7fd8ff',1.5,4,1.1),warm=new THREE.PointLight('#ffb060',1.35,3.2,1.2);moon.position.set(-3,3.4,2.5);blue.position.set(0,cy-.05,.42);warm.position.set(.72,DY+.52,.10);scene.add(hemi,moon,blue,warm);const want=new THREE.Color('#7fd8ff');
 /* ---- Will ---- */
 const will=G.chars.make('WILL');will.plain&&will.plain(false);scene.add(will.root);will.seat(.47);const J={};for(const b of will.mesh.skeleton.bones)J[b.name]=b;
 const S={type:1,lean:0,chew:0,t:0,x:-.46,z:.76,yaw:Math.PI-.30,turn:0,tt:0,press:0,nod:0},lookAt=new V3(0,cy,0);let tl=1;const vN=new V3();
 const X={scene,will,J,S,U,glass,chair,spot:new V3(.47,DY,.30),DY,cy,lookAt,keys:0,
  glow(c){want.set(c)},hit(){S.press=1},
  update(dt){S.t+=dt;U.t.value=S.t;U.rip.value.z+=dt;tl=damp(tl,S.type,8,dt);S.press=Math.max(0,S.press-dt*4);S.nod=Math.max(0,S.nod-dt*2.4);blue.color.lerp(want,1-Math.exp(-6*dt));blue.intensity=(1.5+.06*Math.sin(S.t*23)+.05*Math.sin(S.t*7.7))*U.on.value*(1-.62*S.lean);
   const z=S.z;will.root.position.set(S.x,0,z);will.root.rotation.y=lerp(S.yaw,Math.PI,S.lean)+S.turn;chair.position.set(S.x+S.lean*.05,0,S.z-S.lean*.06);chair.rotation.y=S.yaw+S.turn*1.0;will.lookAt(lookAt);will.update(dt);
   /* over the creature's own sitting: hands on the keys, and a lean into the light */
   const k=tl,b=Math.sin(S.t*17)*.05,c=Math.sin(S.t*21+1)*.05,p=S.press;for(const[s,q,o]of[['L',b,1],['R',c,-1]]){const a=J['arm'+s],f=J['fore'+s];if(!a)continue;a.rotation.x=lerp(a.rotation.x,-.80+q*.4,k);a.rotation.y=lerp(a.rotation.y,-.10*o,k);a.rotation.z=lerp(a.rotation.z,.10*o,k);f.rotation.x=lerp(f.rotation.x,-.72+q*1.6+(s==='R'?p*.25:0),k);f.rotation.y=0;f.rotation.z=lerp(f.rotation.z,-.12*o,k)}
   if(S.lean>0){J.spine.rotation.x+=.40*S.lean;J.chest.rotation.x+=.20*S.lean;J.head.rotation.x-=.50*S.lean;J.head.rotation.z+=Math.sin(S.t*2.1)*.05*S.lean}
   if(S.lean>0){/* his face ends up right in front of the glass, whatever the chair says */J.head.updateWorldMatrix(true,false);const N=vN.setFromMatrixPosition(J.head.matrixWorld);will.root.position.x+=(0-N.x)*S.lean;will.root.position.y+=(cy-.10-N.y)*S.lean;will.root.position.z+=(.62-N.z)*S.lean}
   if(S.nod>0)J.head.rotation.x+=Math.sin(S.nod*Math.PI*2)*.22*Math.min(1,S.nod*2);
   if(S.chew>0&&J.mopen){const m=.35+.65*Math.abs(Math.sin(S.t*8.5));J.mline.scale.setScalar(.001);J.mopen.scale.set(.85+.2*Math.sin(S.t*8.5),m*1.15,1);J.head.rotation.x+=.03*Math.sin(S.t*8.5)}},
  dispose(){will.dispose();for(const t of trash)t.dispose()}};
 return X}
