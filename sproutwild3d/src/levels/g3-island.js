/* TWO HILLS, the island: jelly under cloth, in the sea, at noon. One mesh of the same land() the rules use; how it wobbles happens in the vertex shader.
   createIsland() -> {group,U,update,...}. Close to it a meadow with red flowers and a beach. From above: well. U.rev says how much of that you know. */
import {THREE} from '../core/kit.js';import {land,ground,TOES,HILL} from './g3-rules.js';
const V4=THREE.Vector4,V3=THREE.Vector3,V2=THREE.Vector2;
export const WAVES=6;
/* where a point of the island is right now. Shared by the island and everything that stands on it */
const MOVE=`uniform vec4 uW[${WAVES}],uL,uR,uDent;uniform float uOpen,uTrem,uT;
vec3 mv(vec3 p,float j){vec3 q=p;float wl=smoothstep(.7,-.7,p.x),wr=1.-wl;vec4 h=uL*wl+uR*wr;float m=clamp(p.y*.25,0.,1.1);
 q.y*=1.+h.y*j*min(m*1.6,1.);q.x+=((p.x+5.6)*uL.y*wl+(p.x-5.6)*uR.y*wr)*-.52*j;q.z+=p.z*h.y*-.46*j;q.xz+=h.xz*m*m*j;q.y+=h.w*smoothstep(3.,20.,p.z)*step(-.95,p.y);
 for(int i=0;i<${WAVES};i++){vec4 w=uW[i];if(w.w==0.)continue;float d=distance(p.xz,w.xy);q.y+=w.w*j*exp(-d*.30-2.6*w.z)*sin(13.*w.z-1.9*d)*smoothstep(w.z*13.+.8,w.z*13.-1.2,d);}
 float dd=distance(p.xz,uDent.xy)/uDent.w;q.y-=uDent.z*exp(-dd*dd)*min(1.,j+.1);
 if(uOpen>.001){float zf=smoothstep(3.6,1.6,abs(p.z+1.1)),ax=abs(p.x),s=p.x<0.?-1.:1.;q.x+=(ax<.02?0.:s)*1.25*uOpen*zf*exp(-pow(ax/4.2,2.));q.y-=3.4*uOpen*zf*(1.-smoothstep(.0,.42,ax));q.y+=.55*uOpen*zf*exp(-pow((ax-.7)/1.1,2.));}
 q.xz+=vec2(sin(uT*61.+p.z*2.),cos(uT*53.+p.x*2.))*uTrem*.05*j;q.y+=sin(uT*71.+p.x*3.+p.z*2.)*uTrem*.05;return q;}`;
/* soft light: no hard step anywhere, red in the shade, a wide shine and a small one. Nothing else in the game is lit like this */
export const LIT=`uniform vec3 uSun;vec3 lit(vec3 c,vec3 n,vec3 v,float wet,float ao){float d=dot(n,uSun)*.5+.5;vec3 k=mix(vec3(.60,.44,.62),vec3(1.10,1.05,.97),smoothstep(.16,.86,d));float f=pow(1.-max(0.,dot(n,v)),3.);
 vec3 h=normalize(uSun+v);float s=max(0.,dot(n,h));return c*k*ao+c*f*vec3(.30,.16,.10)+vec3(1.,.97,.88)*(pow(s,14.)*.13+pow(s,110.)*.42)*wet;}`;
const HEART=`float heart(vec2 p){p.x=abs(p.x);p.y+=.55;if(p.y+p.x>1.)return sqrt(dot(p-vec2(.25,.75),p-vec2(.25,.75)))-.3536;vec2 a=p-vec2(0.,1.),b=p-.5*max(p.x+p.y,0.);return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y);}`;
export const SUN=new V3(-.52,.74,.42).normalize();
const field=(f,x0,x1,z0,z1,s)=>{const nx=Math.round((x1-x0)/s),nz=Math.round((z1-z0)/s),P=[],N=[],J=[],I=[],H=new Float32Array((nx+1)*(nz+1)),at=new Int32Array((nx+1)*(nz+1)).fill(-1);
 for(let k=0;k<=nz;k++)for(let i=0;i<=nx;i++)H[k*(nx+1)+i]=f(x0+i*s,z0+k*s);
 const e=.06;const put=(i,k)=>{const q=k*(nx+1)+i;if(at[q]>=0)return at[q];const x=x0+i*s,z=z0+k*s,y=Math.max(H[q],-1.5),a=Math.max(-1.5,f(x+e,z))-Math.max(-1.5,f(x-e,z)),b=Math.max(-1.5,f(x,z+e))-Math.max(-1.5,f(x,z-e)),l=Math.hypot(a,b,2*e);P.push(x,y,z);N.push(-a/l,2*e/l,-b/l);
  const r=Math.hypot(Math.abs(x)-5.6,z);J.push(Math.max(.16+.22*Math.max(0,1-Math.abs(z-5)/9),1-Math.max(0,r-5.2)/1.6));return at[q]=P.length/3-1};
 for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const a=k*(nx+1)+i;if(Math.max(H[a],H[a+1],H[a+nx+1],H[a+nx+2])<-.95)continue;const A=put(i,k),B=put(i+1,k),C=put(i,k+1),D=put(i+1,k+1);if((i+k)&1)I.push(A,C,B,B,C,D);else I.push(A,C,D,A,D,B)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aJ',new THREE.Float32BufferAttribute(J,1));g.setIndex(I);return g};
/* the front, which he never did: flat, a bit of belly, two legs with knees */
const front=(x,z)=>{let e=-3;for(const s of[-1,1]){const q=(x-s*5)/3.3,c=z>14.5?(z-14.5)/3.6:0,d=1-q*q-c*c;if(z>0&&z<19&&d>0)e=Math.max(e,2*Math.sqrt(d)-.7+.35*Math.exp(-(((z-11)**2)/3)))}
 if(z<4.5&&z>-22){const w=z>-5?7.6+Math.max(0,z+5)*.22:7.0-.9*Math.exp(-(((z+10)/4)**2)),q=Math.abs(x)/w,c=z<-17?(-17-z)/4.6:z>1?(z-1)/3.5:0,d=1-q**3-c*c;if(d>0)e=Math.max(e,2.3*Math.sqrt(d)-.7+.9*Math.exp(-(x*x+(z+9)**2)/16))}return e};
export function createIsland(){
 const U={uT:{value:0},uW:{value:Array.from({length:WAVES},()=>new V4(0,0,0,0))},uL:{value:new V4()},uR:{value:new V4()},uDent:{value:new V4(0,0,0,1)},uOpen:{value:0},uTrem:{value:0},uSun:{value:SUN.clone()},uRev:{value:0},uGo:{value:0},uSwim:{value:0},uWarm:{value:0},uTL:{value:0},uTR:{value:0},uBeat:{value:0},
  uRing:{value:new V4(0,0,1,0)},uRingC:{value:new THREE.Color('#ffffff')},uShade:{value:new V4(0,0,1,0)},uBig:{value:new V4(0,0,1,0)},uBoom:{value:new V2(-1,0)},uK:{value:0}};
 const group=new THREE.Group(),trash=[],keep=x=>{trash.push(x);return x};
 const VERT=`attribute float aJ;varying vec3 vO,vN,vP;${MOVE}
 void main(){vec3 n=normal;n.y=max(n.y,.14);float e=.14;vec3 tx=normalize(vec3(1.,-n.x/n.y,0.))*e,tz=normalize(vec3(0.,-n.z/n.y,1.))*e;vec3 q=mv(position,aJ),a=mv(position+tx,aJ)-q,b=mv(position+tz,aJ)-q;
  vN=normalize(mat3(modelMatrix)*cross(b,a));vO=position;vec4 w=modelMatrix*vec4(q,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const RING=`uniform vec4 uRing,uShade,uBig;uniform vec3 uRingC;uniform float uK;
 vec3 marks(vec3 c,vec2 p){float d=distance(p,uShade.xy)/uShade.z;c*=1.-uShade.w*smoothstep(1.,.45,d);vec2 q=(p-uBig.xy)/uBig.z;c*=1.-uBig.w*smoothstep(1.1,.3,length(q*vec2(.8,1.)));
  float r=distance(p,uRing.xy),w=.11+.13*uK,aa=fwidth(r)+.02;float k=smoothstep(w+aa,w,abs(r-uRing.z))*.95+smoothstep(uRing.z,uRing.z*.2,r)*.16;return mix(c,uRingC,k*uRing.w);}`;
 const mat=keep(new THREE.ShaderMaterial({uniforms:U,vertexShader:VERT,fragmentShader:`varying vec3 vO,vN,vP;uniform float uRev,uWarm,uTL,uTR,uBeat,uOpen,uT;${LIT}${HEART}${RING}
 float h2(vec2 p){return fract(sin(dot(p,vec2(12.7,78.2)))*4375.5);}
 void main(){vec2 p=vO.xz;float ax=abs(vO.x);vec3 n=normalize(vN),v=normalize(cameraPosition-vP);
  /* skin, or a beach */
  float gr=h2(floor(p*5.)),blot=sin(p.x*.8+1.)*sin(p.y*.6+p.x*.3);vec3 sand=mix(vec3(.96,.80,.56),vec3(.99,.88,.66),.5+.5*blot)+(gr-.5)*.035,skin=mix(vec3(.96,.66,.52),vec3(.99,.73,.58),.5+.5*blot);skin=mix(skin,vec3(.96,.50,.43),.35*uWarm*exp(-ax*.12));
  vec3 c=mix(sand,skin,uRev);float wet=mix(.2,.75,uRev),ao=1.;
  if(vO.y<.28)c=mix(c,mix(vec3(.80,.60,.40),vec3(.90,.52,.45),uRev),smoothstep(.28,.0,vO.y)*.55);
  /* the line down the back, two dimples, the mole */
  if(p.y<-6.4){float bk=.3+.7*uRev;ao*=1.-bk*.22*exp(-ax*ax*9.);ao*=1.-bk*.30*(exp(-dot(p-vec2(-2.3,-8.6),p-vec2(-2.3,-8.6))*2.2)+exp(-dot(p-vec2(2.3,-8.6),p-vec2(2.3,-8.6))*2.2));}
  /* cloth: from the elastic down to the hems */
  float hem=6.5+.35*cos(ax*1.1),aa=fwidth(p.y)+.01,cl=smoothstep(hem+aa,hem-aa,p.y)*smoothstep(-6.4-aa,-6.4+aa,p.y);
  if(cl>.001){vec3 t=mix(vec3(.30,.70,.42),vec3(.16,.70,.66),uRev);t+=(sin(p.x*17.+sin(p.y*2.3)*2.)*sin(p.y*5.+sin(p.x*3.)*2.)*.022+blot*.03)*(1.-uRev);
   vec2 g=p/3.05;g.x+=mod(floor(g.y),2.)*.5;vec2 id=floor(g),f=fract(g)-.5;f.y=-f.y;float right=step(0.,vO.x),call=mix(uTL,uTR,right);float hd=heart(f*(2.05-.42*call*uBeat));float fw=fwidth(hd);
   /* up close: beds of small red flowers. From above: hearts */
   vec2 fl=p*2.6;vec2 fi=floor(fl);vec2 fo=fract(fl)-.5-(vec2(h2(fi),h2(fi+7.))-.5)*.5;float fr=length(fo)/(1.-.26*cos(atan(fo.y,fo.x)*5.+h2(fi)*6.)),dot1=smoothstep(.36,.30,fr)*step(hd,.16),eye=smoothstep(.12,.08,length(fo));
   vec3 red=mix(vec3(.95,.20,.36),vec3(1.,.33,.42),call*uBeat);vec3 meadow=mix(mix(t,vec3(.62,.80,.30),.35*smoothstep(.2,-.1,hd)),red,dot1);meadow=mix(meadow,vec3(1.,.86,.40),eye*dot1);
   vec3 cloth=mix(t,red,smoothstep(fw,-fw,hd));cloth=mix(cloth,vec3(1.,.66,.68),smoothstep(fw+.02,0.,abs(hd+.17))*.35*step(hd,0.));t=mix(meadow,cloth,uRev);
   /* the seam, the folds that run to it, the hems */
   float zf=smoothstep(3.6,1.6,abs(p.y+1.1));t*=1.-mix(.16,.55,uRev)*exp(-ax*ax*42.)*smoothstep(7.,5.,p.y);float fold=sin((p.y+ax*.35)*4.2)*exp(-ax*1.1)*.10*uRev;t*=1.+fold;ao*=mix(1.,.58+.42*smoothstep(0.,2.1,ax),smoothstep(6.8,4.,abs(p.y))*(.45+.55*uRev));
   float he=hem-p.y;t=mix(t,t*.80,smoothstep(.62,.58,he)*smoothstep(.50,.54,he));
   if(p.y<-5.0){float rib=.5+.5*sin(p.x*16.);t=vec3(.99,.93,.78)*(.90+.10*rib);float yy=p.y+5.7;t=mix(t,vec3(.93,.30,.38),smoothstep(.09,.06,abs(abs(yy)-.34)));}
   /* the crack: warm down there */
   if(uOpen>.001){float dk=smoothstep(.42,.05,ax)*zf*uOpen;t=mix(t,mix(vec3(.62,.10,.22),vec3(1.,.66,.22),smoothstep(.24,.0,ax)*(.7+.3*sin(uT*9.))),dk);}
   t=mix(t,t*vec3(1.16,.92,.88),uWarm*.5*exp(-ax*.16));c=mix(c,t,cl);wet=mix(wet,mix(.35,.8,uRev),cl);}
  else c*=1.-.34*smoothstep(.55,0.,min(abs(p.y-hem),abs(p.y+6.4)));
  gl_FragColor=vec4(marks(lit(c,n,v,wet,ao),vP.xz),1.);
  #include <colorspace_fragment>
 }`}));
 const body=new THREE.Mesh(keep(field(land,-13,13,-23,20,.22)),mat);body.frustumCulled=false;group.add(body);
 /* the toes: they have a wobble of their own, on the processor, there are only ten */
 const flesh=keep(new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 vN,vP,vC;attribute vec3 color;void main(){vec4 p=vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;n=mat3(instanceMatrix)*n;\n#endif\n#ifdef USE_INSTANCING_COLOR\nvC=color*instanceColor;\n#else\nvC=color;\n#endif\nvec4 w=modelMatrix*p;vN=normalize(mat3(modelMatrix)*n);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec3 vN,vP,vC;${LIT}${RING}void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);vec3 c=lit(vC,n,v,.5,1.);if(vP.y<3.6)c=marks(c,vP.xz);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`}));
 const toeG=new THREE.SphereGeometry(1,26,16),tp=toeG.attributes.position,tc=[],cc=new THREE.Color();for(let i=0;i<tp.count;i++){const x=tp.getX(i),y=tp.getY(i),z=tp.getZ(i),nail=z>.30&&y>.22&&Math.abs(x)<.52&&(x*x/.27+(z-.72)**2/.16<1);cc.set(nail?'#fff0e8':'#fbcfb6');tc.push(cc.r,cc.g,cc.b)}toeG.setAttribute('color',new THREE.Float32BufferAttribute(tc,3));keep(toeG);
 const toes=new THREE.InstancedMesh(toeG,flesh,TOES.length),toeV=TOES.map(()=>[0,0]),M=new THREE.Matrix4();toes.frustumCulled=false;group.add(toes);
 /* ---- the sea: how far it is to the shore, and what the noon sun throws on it, in one small picture ---- */
 const SX=-24,SZ=-34,NS=.25,W=192,Hh=256,shore=(ground,far)=>{const dist=new Float32Array(W*Hh);for(let k=0;k<Hh;k++)for(let i=0;i<W;i++){const x=SX+(i+.5)*NS,z=SZ+(k+.5)*NS;dist[k*W+i]=x>-13&&x<13&&z>-24&&z<26&&ground(x,z)>(far||0)?0:99}
 for(const dir of[1,-1])for(let q=0;q<W*Hh;q++){const o=dir>0?q:W*Hh-1-q,i=o%W,k=o/W|0;for(const[a,b,l]of[[1,0,1],[0,1,1],[1,1,1.414],[-1,1,1.414]]){const x=i-a*dir,y=k-b*dir;if(x>=0&&x<W&&y>=0&&y<Hh)dist[o]=Math.min(dist[o],dist[y*W+x]+l*NS)}}
 const px=new Uint8Array(W*Hh*4);for(let k=0;k<Hh;k++)for(let i=0;i<W;i++){const o=k*W+i,x=SX+(i+.5)*NS,z=SZ+(k+.5)*NS;let sh=0;for(let t=.5;t<7;t+=.5)if(ground(x+SUN.x*t,z+SUN.z*t)>SUN.y*t+.02){sh=1;break}px[o*4]=Math.min(255,dist[o]*25);px[o*4+1]=sh*255;px[o*4+3]=255}
 const tex=keep(new THREE.DataTexture(px,W,Hh));tex.magFilter=tex.minFilter=THREE.LinearFilter;tex.needsUpdate=true;return tex},tex=shore(ground);let tex2=null;
 const seaU=Object.assign({uD:{value:tex},uOn:{value:1},uSky:{value:new THREE.Color('#fff0d2')}},U);
 const sea=new THREE.Mesh(keep(new THREE.PlaneGeometry(500,500).rotateX(-Math.PI/2)),keep(new THREE.ShaderMaterial({uniforms:seaU,vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec3 vP;uniform sampler2D uD;uniform float uT,uOn,uK,uGo,uSwim;uniform vec3 uSky,uRingC;uniform vec2 uBoom;uniform vec4 uRing,uShade;uniform float uOpen;
  float h2(vec2 p){return fract(sin(dot(p,vec2(12.7,78.2)))*4375.5);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
  void main(){vec2 p=vP.xz,pg=p-vec2(0.,uGo);if(uOpen>.02&&abs(p.x)<2.4&&abs(p.y+1.1)<3.2)discard;float n1=ns(pg*.42+vec2(uT*.20,uT*.12)),n2=ns(pg*1.15-vec2(uT*.3,-uT*.17));vec2 uv=(p-vec2(${SX}.,${SZ}.))/vec2(${W*NS}.,${Hh*NS}.);vec4 t=texture2D(uD,uv);float inn=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.)*uOn;float d=mix(10.,t.r*10.2,inn)+(n1-.5)*.9*uOn;
   vec3 c=mix(vec3(.24,.80,.80),vec3(.05,.46,.76),smoothstep(.2,5.5,d));c=mix(c,vec3(.03,.36,.68),smoothstep(5.,10.,d));c*=.94+.12*ns(pg*.13+uT*.04)+.05*(n2-.5);c*=1.-.30*t.g*inn;
   float aa=fwidth(d)+.03;float f=smoothstep(.55+aa,.55,d+.25*(n2-.5));float w=1.35+.35*sin(uT*1.1+p.x*.15+p.y*.1);f=max(f,smoothstep(.13+aa,.10,abs(d-w-.3*n2))*.75*step(.32,n2));f=max(f,smoothstep(.09+aa,.06,abs(d-w-1.5-.7*n2))*.45*step(.5,n1));c=mix(c,vec3(.97,1.,1.),f*uOn);
   /* small strokes of light, as somebody draws a sea in a hurry */
   vec2 q=pg*vec2(.34,mix(.95,.5,uSwim));vec2 i=floor(q);float r=h2(i),tw=fract(r*7.+uT*.22);vec2 g=fract(q)-vec2(.3+.4*fract(r*13.),.5);float far=length(vP-cameraPosition);float st=step(.80,r)*smoothstep(.34,.28,abs(g.x))*smoothstep(.10,.05,abs(g.y+.05*sin(g.x*9.)))*sin(tw*3.14)*smoothstep(130.,50.,far);c=mix(c,vec3(.62,.93,.97),st*.8);
   /* what he throws up when he swims: two lines from the shoulders, and it boils behind his feet */
   if(uSwim>.01){float ax=abs(p.x),n3=ns(pg*vec2(.9,.35)),bw=7.+(p.y+23.)*.42,b1=smoothstep(1.7,.2,abs(ax-bw-1.2*(n3-.5)))*smoothstep(-26.,-19.,p.y),b2=smoothstep(9.+(p.y-20.)*.10,4.,ax)*smoothstep(17.,23.,p.y)*smoothstep(.28,.62,ns(pg*vec2(1.3,.5)+uT));
    float str=smoothstep(.80,.88,ns(pg*vec2(1.7,.09)+3.))*.55;c=mix(c,vec3(.97,1.,1.),clamp(max(max(b1*(.5+.5*step(.38,n3)),b2),str)*uSwim,0.,1.)*uOn);}
   /* the ring that runs out when it happens */
   if(uBoom.y>0.){float b=length(p)-uBoom.x;c=mix(c,vec3(1.),uBoom.y*(smoothstep(1.1,.0,abs(b))+.5*smoothstep(.7,.0,abs(b+3.))));}
   c*=1.-uShade.w*.7*smoothstep(1.,.45,distance(p,uShade.xy)/uShade.z);float rr=distance(p,uRing.xy),ww=.11+.13*uK;c=mix(c,uRingC,smoothstep(ww+.05,ww,abs(rr-uRing.z))*.7*uRing.w);
   c=mix(c,uSky,smoothstep(60.,170.,far));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`})));sea.frustumCulled=false;
 /* ---- the front ---- */
 let back=null;function finish(){if(back)return;const m=keep(new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 vO,vN,vP;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:`varying vec3 vO,vN,vP;${LIT}void main(){vec2 p=vO.xz,q=abs(fract(p/2.)-.5)*2.-.5;vec2 fw=fwidth(p)*.7;vec2 s=smoothstep(-fw,fw,q);float ck=s.x*s.y+(1.-s.x)*(1.-s.y);vec3 c=mix(vec3(.97,.90,.74),vec3(.14,.70,.64),ck);vec2 l=abs(fract(p)-.5);c*=1.-.18*smoothstep(.47,.49,max(l.x,l.y));gl_FragColor=vec4(lit(c,normalize(vN),normalize(cameraPosition-vP),.15,1.),1.);
   #include <colorspace_fragment>
  }`}));back=new THREE.Mesh(keep(field(front,-13,13,-22,19,.33)),m);back.rotation.z=Math.PI;back.position.y=-.9;back.frustumCulled=false;back.visible=false;group.add(back);tex2=shore((x,z)=>front(-x,z),.9)}
 /* ---- how each hill swings as a whole: slow springs, 1.6 times a second, and they do not stop when you leave. That is the joke ---- */
 const spr=[[0,0,0,0,0,0],[0,0,0,0,0,0]];let wi=0;const leg=[0,0],legT=[0,0];
 const I={group,sea,seaU,U,flesh,finish,trash,spr,front,
  /* a kick: this leg up, the other one down, and the hill on that side goes with it */
  kick(side,k){const s=side<0?0:1;legT[s]=2.0+.8*k;legT[1-s]=-.7;spr[s][3]+=2.6+2.2*k;spr[1-s][3]-=1.8+1.5*k;for(let i=0;i<5;i++)toeV[(s?5:0)+i][1]+=3+3*k},leg,
  /* r: how far he has turned, 0 to 1 */
  turned(r){if(!back)return;back.visible=r>.02;body.visible=toes.visible=r<.82;if(r>.5&&tex2)seaU.uD.value=tex2},
  hit(x,z,v,heavy){const s=x<0?0:1,a=spr[s],b=spr[1-s],k=Math.min(1.25,v/30)*heavy;a[3]-=5.2*k;a[1]+=0;b[3]-=1.7*k;a[4]+=(x-(s?5.6:-5.6))*-.55*k;a[5]+=z*-.5*k;b[4]+=(s?-1:1)*2.6*k;const w=U.uW.value[wi];wi=(wi+1)%WAVES;w.set(x,z,.0001,.85*k)},
  wave(x,z,a){const w=U.uW.value[wi];wi=(wi+1)%WAVES;w.set(x,z,.0001,a)},
  shove(s,vx,vz){spr[s][4]+=vx;spr[s][5]+=vz},toe(i,v){toeV[i][1]-=v},
  /* where a thing that stands at x,z on the ground is now, about: the hill's swing without its small waves */
  lift(x,y,z,o){const h=spr[x<0?0:1],c=x<0?-5.6:5.6,m=Math.min(1.1,Math.max(0,y*.25)),r=Math.hypot(x-c,z),j=Math.max(.2,1-Math.max(0,r-5.2)/1.6),s=x<0?U.uL.value:U.uR.value;const lg=Math.min(1,Math.max(0,(z-3)/17));o.set(x-(x-c)*s.y*.52*j+s.x*m*m*j,y*(1+s.y*j*Math.min(1,m*1.6))+s.w*lg*lg*(3-2*lg),z-z*s.y*.46*j+s.z*m*m*j);for(const w of U.uW.value){if(!w.w)continue;const d=Math.hypot(x-w.x,z-w.y);if(d<w.z*13)o.y+=w.w*j*Math.exp(-d*.3-2.6*w.z)*Math.sin(13*w.z-1.9*d)}return o},
  update(dt,t){U.uT.value=t;for(const w of U.uW.value)if(w.w){w.z+=dt;if(w.z>2.2)w.w=0}
   for(let s=0;s<2;s++){const a=spr[s];/* a[0..2] = lean x, squash, lean z; a[3..5] their speeds */let n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;while(n--){a[3]+=(-105*a[1]-2.7*a[3])*h;a[1]+=a[3]*h;a[4]+=(-72*a[0]-2.2*a[4])*h;a[0]+=a[4]*h;a[5]+=(-72*a[2]-2.2*a[5])*h;a[2]+=a[5]*h}a[1]=Math.max(-.42,Math.min(.40,a[1]));leg[s]+=(legT[s]-leg[s])*Math.min(1,dt*17);legT[s]*=Math.max(0,1-dt*6);(s?U.uR:U.uL).value.set(a[0],a[1],a[2],leg[s])}
   for(let i=0;i<TOES.length;i++){const q=toeV[i],T=TOES[i];q[1]+=(-190*q[0]-5*q[1])*dt;q[0]+=q[1]*dt;const k=1+Math.max(-.4,Math.min(.4,q[0]))+.02*Math.sin(t*1.3+i);const r=T.r;M.makeScale(r*(1.05-.3*(k-1)),(1.25*r+.4)*k,r*1.12*(1.05-.3*(k-1)));M.setPosition(T.x,-.4+leg[T.s<0?0:1]*1.05,T.z);toes.setMatrixAt(i,M)}toes.instanceMatrix.needsUpdate=true},
  dispose(){for(const t of trash)t.dispose();toes.dispose()}};
 return I}
