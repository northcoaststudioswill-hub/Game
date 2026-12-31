/* The dome (gradient, sun, moon, stars, high thin cloud), the painted clouds, and whatever falls or floats in the air. Four draw calls. */
import {THREE,rng} from '../core/kit.js';
const FAR='gl_Position.z=gl_Position.w*.99999;';
const OUT='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export function makeDome(P){const u={zen:{value:P.zen},mid:{value:P.mid},hor:{value:P.hor},glow:{value:P.glow},gi:{value:0},sunD:{value:new THREE.Vector3(0,1,0)},moonD:{value:new THREE.Vector3(0,1,0)},night:{value:0},t:{value:0},cover:{value:0},cl:{value:P.cl},sunC:{value:new THREE.Color('#fff2c4')},veil:{value:0}};
 const m=new THREE.Mesh(new THREE.IcosahedronGeometry(100,3),new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);'+FAR+'}',
 fragmentShader:`varying vec3 d;uniform vec3 zen,mid,hor,glow,sunD,moonD,cl,sunC;uniform float gi,night,t,cover,veil;
 float h1(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 n=normalize(d);float h=n.y;
  vec3 col=mix(hor,mid,smoothstep(-.01,.24,h));col=mix(col,zen,smoothstep(.12,.78,h));
  float sd=max(dot(n,sunD),0.);float s4=sd*sd*sd*sd;
  col+=glow*gi*(s4*.75+sd*.25)*(1.-smoothstep(.0,.55,h))*.62;
  float clear=1.-veil;
  /* sun: a soft round face with a warm collar */
  float up=smoothstep(-.12,-.02,sunD.y);
  col+=sunC*up*clear*(pow(sd,420.)*.55+pow(sd,40.)*.16);
  col=mix(col,sunC*2.6,smoothstep(.99885,.99915,sd)*up*clear);
  if(night>.01){
   float md=dot(n,moonD);
   vec3 mx=normalize(cross(vec3(0,1,0),moonD)),my=cross(moonD,mx);vec2 q=vec2(dot(n,mx),dot(n,my))/.062;
   float disc=smoothstep(1.,.95,length(q))*step(0.,md);
   float crat=smoothstep(.34,.27,length(q-vec2(.3,.28)))*.5+smoothstep(.24,.18,length(q-vec2(-.35,.1)))*.4+smoothstep(.19,.14,length(q-vec2(.02,-.45)))*.45+smoothstep(.13,.09,length(q-vec2(-.25,.55)))*.35;
   float shade=smoothstep(1.25,.2,length(q-vec2(.22,.2)));
   vec3 moon=mix(vec3(.5,.6,.92),vec3(1.02,1.02,.94),shade)*(1.-crat*.34);
   /* stars: one per cell, few big ones, a soft river of them */
   vec3 g=n*74.;vec3 id=floor(g);float r=h1(id);vec3 o=vec3(h1(id+3.1),h1(id+7.7),h1(id+1.9))*.6+.2;float ds=length(fract(g)-o);
   float big=step(.99,r);float st=step(.945,r)*smoothstep(.15+big*.15,.0,ds)*(.75+big*2.2)*(.72+.28*sin(t*(1.+r*2.)+r*900.));
   float band=exp(-pow(dot(n,normalize(vec3(.45,.42,-.8)))*3.4,2.));float cl2=vn(n.xz*5.+n.y*3.)*vn(n.zx*11.);
   float hi=smoothstep(.02,.3,h)*clear*(1.-cover*.6)*night;
   col+=mix(vec3(1.,.93,.8),vec3(.75,.87,1.),h1(id+5.))*st*hi;
   col+=(vec3(.24,.3,.62)*band*(.2+cl2)+vec3(.3,.18,.5)*band*band*cl2)*hi*.75;
   col+=vec3(.5,.62,1.)*(pow(max(md,0.),200.)*.22+pow(max(md,0.),24.)*.12)*night*clear;
   col=mix(col,moon,disc*night*clear);
  }
  /* high thin cloud, brushed */
  if(h>.04){vec2 p=n.xz/(h+.28);p=mat2(.8,-.6,.6,.8)*p;p.x*=.42;p.y+=.25*sin(p.x*3.);float w=vn(p*2.2+t*.006)*.55+vn(p*5.3-t*.004)*.3+vn(p*12.)*.15;
   col=mix(col,cl,smoothstep(.5,.9,w+cover*.08)*.26*smoothstep(.06,.3,h));}
  gl_FragColor=vec4(col,1.);`+OUT+'}'}));
 m.frustumCulled=false;m.renderOrder=900;m.matrixAutoUpdate=false;m.name='sky';return m}

/* Clouds are painted once into a small canvas (light in red, thickness in alpha) and shown on curved cards. */
function paintClouds(){const W=1024,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),r=rng(77);
 for(let k=0;k<4;k++){const ox=(k%2)*512,oy=(k>>1)*256,c=document.createElement('canvas');c.width=512;c.height=256;const y=c.getContext('2d');
  const puff=(px,py,s,lo)=>{const g=y.createRadialGradient(px-s*.28,py-s*.42,s*.05,px,py,s);const a=Math.round(255-lo*30),b=Math.round(178-lo*60),d=Math.round(105-lo*40);
   g.addColorStop(0,`rgba(${a},0,0,1)`);g.addColorStop(.5,`rgba(${b+40},0,0,1)`);g.addColorStop(.8,`rgba(${b+30},0,0,.95)`);g.addColorStop(.92,`rgba(${b+22},0,0,.5)`);g.addColorStop(1,`rgba(${b+16},0,0,0)`);y.fillStyle=g;y.beginPath();y.arc(px,py,s,0,7);y.fill()};
  const n=[5,4,6,3][k],base=188,hw=[190,150,205,110][k],hh=[1,1.15,.72,.8][k];
  for(let row=0;row<3;row++)for(let i=0;i<n*(row===1?2:1.6);i++){const u=(i+.5+(r()-.5)*.8)/(n*(row===1?2:1.6))*2-1,env=Math.pow(Math.max(0,1-u*u),.6),s=(row===0?58:row===1?46:34)*(.7+r()*.55)*(.55+env*.6)*hh;puff(256+u*hw*(row===2?1.02:.86),base-(row===0?env*88*hh:row===1?env*46*hh:4)-r()*10,s,row===2?1:row===1?.35:0)}
  /* flat soft belly */
  y.globalCompositeOperation='destination-out';const f=y.createLinearGradient(0,base+4,0,base+42);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(1,'rgba(0,0,0,1)');y.fillStyle=f;y.fillRect(0,base+4,512,120);
  y.globalCompositeOperation='source-atop';const s=y.createLinearGradient(0,60,0,base+25);s.addColorStop(0,'rgba(255,0,0,.35)');s.addColorStop(.45,'rgba(200,0,0,0)');s.addColorStop(1,'rgba(20,0,0,.62)');y.fillStyle=s;y.fillRect(0,0,512,256);
  x.drawImage(c,ox,oy)}
 const t=new THREE.CanvasTexture(cv);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.colorSpace=THREE.NoColorSpace;return t}
export function makeClouds(P){const N=26,g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,1,6,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
 const a=new Float32Array(N*4),b=new Float32Array(N*4),r=rng(12);const L=[];for(let i=0;i<N;i++){const small=i%3===2;L.push({az:i/N*6.283*1.0+r()*.22+(i%2)*.1,el:small?.36+r()*.4:.1+Math.pow(r(),1.4)*.2,s:small?.1+r()*.07:.2+r()*.17,k:small?2+(r()*2|0):r()*4|0,o:r(),f:r()<.5?-1:1})}
 L.sort((p,q)=>q.el-p.el);L.forEach((c,i)=>{a.set([c.az,c.el,c.s,c.k],i*4);b.set([c.o,.6+r()*.8,c.f,0],i*4)});
 g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('b',new THREE.InstancedBufferAttribute(b,4));g.instanceCount=N;
 const u={map:{value:paintClouds()},cl:{value:P.cl},cs:{value:P.cs},hor:{value:P.hor},glow:{value:P.glow},gi:{value:0},sunD:{value:new THREE.Vector3()},t:{value:0},cover:{value:.4}};
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,
 vertexShader:`attribute vec4 a,b;uniform float t,cover;varying vec2 vuv;varying vec4 v;uniform vec3 sunD;varying float el;
 void main(){float show=smoothstep(b.x-.12,b.x+.1,cover*1.1);float s=a.z*(.72+.28*show)*(1.+cover*.35);float az=a.x+t*.0011*b.y-position.x*s;float e=a.y+position.y*s;
  vec3 d=vec3(sin(az)*cos(e),sin(e),cos(az)*cos(e));vec2 c=vec2(mod(a.w,2.),1.-floor(a.w*.5));vec2 q=uv;if(b.z<0.)q.x=1.-q.x;vuv=(c+vec2(.004)+q*.992)*.5;
  el=e;float sd=max(dot(d,sunD),0.);v=vec4(show,sd*sd*sd*sd*sd*sd,smoothstep(-.02,.2,e),e);gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*d*100.,1.);`+FAR+'if(show<.01)gl_Position=vec4(2.,2.,2.,1.);}',
 fragmentShader:`uniform sampler2D map;uniform vec3 cl,cs,hor,glow;uniform float gi;varying vec2 vuv;varying vec4 v;varying float el;
 void main(){vec4 m=texture2D(map,vuv);float al=m.a*v.x;if(al<.01)discard;float l=smoothstep(.12,.92,m.r);
  vec3 c=mix(cs,cl,l);c+=glow*gi*v.y*(.25+(1.-m.a)*1.3+l*.25);c=mix(hor,c,.35+.65*v.z);gl_FragColor=vec4(c,al*(.45+.55*v.z)*.97);`+OUT+'}'}));
 m.frustumCulled=false;m.renderOrder=-50;m.matrixAutoUpdate=false;m.name='clouds';return m}

/* Air: n small cards in a box that wraps round the camera, moved by the graphics card */
export function makeAir(N){const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);const s=new Float32Array(N*4),r=rng(N*7+3);for(let i=0;i<s.length;i++)s[i]=r();g.setAttribute('s',new THREE.InstancedBufferAttribute(s,4));g.instanceCount=0;
 const u={off:{value:new THREE.Vector3()},box:{value:new THREE.Vector3(1,1,1)},vel:{value:new THREE.Vector3(0,-1,0)},p:{value:new THREE.Vector4()/* size stretch flutter spin */},q:{value:new THREE.Vector4()/* blink alpha add t */},c1:{value:new THREE.Color()},c2:{value:new THREE.Color()},tint:{value:new THREE.Color(1,1,1)}};
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
 vertexShader:`attribute vec4 s;uniform vec3 off,box,vel,c1,c2;uniform vec4 p,q;varying vec2 vu;varying vec4 vc;
 void main(){float t=q.w;vec3 b=s.xyz*box+off*(.75+s.w*.5);vec3 ph=s.wxy*6.283;b+=p.z*sin(vec3(t*.9,t*1.3,t*.7)*(.6+s.w)+ph);
  vec3 rel=mod(b-cameraPosition+box*.5,box)-box*.5;vec3 w=cameraPosition+rel;
  vec3 e=abs(rel)/(box*.5);float al=(1.-smoothstep(.72,1.,max(e.x,max(e.y,e.z))));float dc=length(rel);
  vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  float sz=p.x*(.6+s.w*.8);vec2 o=position.xy;
  if(p.y>2.){vec3 V=normalize(vel);R=normalize(cross(V,rel));U=V;o.y*=p.y;}else{o.y*=p.y;float an=p.w*(t*(1.5+s.x*3.)+s.y*6.28);float c=cos(an),k=sin(an);o=vec2(o.x*c-o.y*k,o.x*k+o.y*c);o.y*=mix(1.,abs(cos(t*(2.+s.z*2.)+s.x*9.)),p.w);}
  al*=smoothstep(sz*1.2+.3,sz*2.5+1.6,dc);al*=mix(1.,pow(.5+.5*sin(t*(1.2+s.z*1.6)+s.y*40.),2.),q.x);
  vc=vec4(mix(c1,c2,step(.5,s.z)),al*q.y);vu=position.xy*2.;gl_Position=projectionMatrix*viewMatrix*vec4(w+(R*o.x+U*o.y)*sz,1.);if(al<.004)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:`uniform vec4 p,q;uniform vec3 tint;varying vec2 vu;varying vec4 vc;void main(){float r=dot(vu,vu);float a=p.w>.5?step(r,.95):pow(max(1.-r,0.),1.6);a*=vc.a;gl_FragColor=vec4(vc.rgb*mix(tint,vec3(1.35),q.z),1.);`+OUT+`gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-q.z));}`}));
 m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=20;m.visible=false;let kind=null,def=null,amt=0;
 return{mesh:m,get kind(){return kind},get amt(){return amt},update(dt,want,k,t,tint,quality,wind,defs){
  if(want!==kind){amt-=dt*.7;if(amt<=0||!kind){amt=0;kind=want;def=kind&&defs[kind];if(def){u.box.value.set(...def.box);u.vel.value.set(...def.v);u.p.value.set(def.s,def.st,def.f,def.sp);u.c1.value.set(def.c1);u.c2.value.set(def.c2)}}}
  else amt=Math.min(k,amt+dt*.5);if(amt>k)amt=Math.max(k,amt-dt*.7);
  m.visible=!!def&&amt>.01;if(!m.visible)return;const v=u.vel.value;u.off.value.x+=v.x*dt*wind;u.off.value.y+=v.y*dt;u.off.value.z+=v.z*dt*wind;
  g.instanceCount=Math.max(4,Math.floor(N*Math.min(1,def.n*quality)));u.q.value.set(def.bl,def.a*amt,def.add,t);u.tint.value.copy(tint)}}}
