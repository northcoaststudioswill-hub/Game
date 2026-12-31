/* The buddy shader: toon light, living eyes and mouth drawn in the fragment shader, the dark form and the light sweeping up it.
   Also the shared mote pool (haze, smoke, embers, sparks): one draw call for every buddy together, moved by the GPU. */
import {THREE,toon} from '../core/kit.js';
const VH=`
attribute vec2 aFx;attribute vec3 aFace;uniform float uT;varying vec2 vFx;varying vec3 vFace;varying vec3 vB;`;
const VB=`
vFx=aFx;vFace=aFace;vB=position;
if(aFx.y>0.){float w=aFx.y,a=uT*7.+position.y*17.;transformed+=w*vec3(sin(a+position.x*9.),.7*sin(uT*9.3+position.x*21.+position.z*13.),cos(a*.83+position.z*11.));}
else if(aFx.y<0.){float w=-aFx.y,a=uT*2.1+position.x*5.+position.z*5.;transformed+=w*vec3(sin(a),.25*sin(a*1.7),cos(a*.9));}`;
const FH=`
varying vec2 vFx;varying vec3 vFace;varying vec3 vB;
uniform float uT,uDark,uSweep,uGlow,uSeed;uniform vec4 uFace;uniform vec3 uGaze,uIris,uFlash,uSweepC,uLash,uKin;uniform vec4 uMouth;uniform float uFlashK,uLamp,uFold;uniform vec2 uEye;uniform vec3 uTip;
float litK;vec3 fEmit;
float ln(float d,float w){float a=fwidth(d)+1e-4;return 1.-smoothstep(w-a,w+a,abs(d));}
float inn(float d){float a=fwidth(d)+1e-4;return 1.-smoothstep(-a,a,d);}
/* p: eye space, +x away from the nose. uFace: lid, angry, happy, hurt */
vec3 eyeCol(vec2 p,float side,vec3 skin,float lit,out vec3 em){
 em=vec3(0.);float r=length(p);vec2 g=vec2(uGaze.x*side-uEye.x,uGaze.y-.03+uTip.y*side);vec2 q=(p-g)/vec2(.70,.78);float rp=length(q);
 vec3 white=mix(vec3(1.),vec3(.74,.78,.92),smoothstep(.15,.95,p.y));
 vec3 iris=mix(uIris*1.25,uIris*.3,smoothstep(-.75,.25,q.y));iris=mix(iris,vec3(.045,.025,.06),inn(length((q-vec2(0.,.10))*vec2(1.-.12*uTip.x,1.+uTip.x))-.66*uGaze.z));iris=mix(iris,vec3(.04,.02,.05),smoothstep(.80,.97,rp));
 vec3 c=mix(white,iris,inn(rp-1.));
 vec2 w=vec2(p.x*side,p.y)-vec2(uGaze.x,uGaze.y)*.55;
 float hl=max(inn(length((w-vec2(-.24,.36))/vec2(1.,1.15))-.235),inn(length(w-vec2(.27,-.30))-.115)*.85);
 vec3 dk=vec3(.012,.004,.02);float hot=exp(-dot(q,q)*4.5)*1.2+.22*exp(-dot(q,q)*1.1);
 /* unlit: a pale, lost look, like the moon through leaves. Only an angry one burns */
 float mad=smoothstep(.45,.85,uFace.y);float moon=inn(length(q)-.60)*(1.-inn(length(q-vec2(.26,.22))-.50));
 vec3 lost=mix(vec3(.80,.84,.60)*(moon*.62+hot*.10),vec3(2.0,.62,.10)*hot+vec3(1.5,1.1,.5)*exp(-dot(q,q)*20.),mad);
 c=mix(c,vec3(1.),hl);c=mix(dk,c,lit);em=mix(lost,vec3(.75)*hl,lit);
 if(uLamp>.5){c=mix(vec3(.10,.05,.02),mix(vec3(1.,.62,.12),vec3(1.,.93,.6),exp(-dot(p,p)*2.5)),smoothstep(1.,.8,r));em=mix(em,c*.75*uGlow,lit);}
 /* rim of the eye: a soft lash line, heavier on top */
 float rim=smoothstep(.86-.10*smoothstep(-.2,.9,p.y),.93,r);c=mix(c,uLash,rim);em*=1.-rim;
 /* lids */
 float ang=uFace.y,happy=uFace.z,lid=clamp(uFace.x,0.,1.);ang=mix(max(ang,.34),ang,lit);lid=mix(max(lid,.20*(1.-smoothstep(.45,.85,ang))),lid,lit);lid=min(1.,lid+uTip.z*(.5-.5*side));
 float bend=.30*(1.-p.x*p.x);
 float top=mix(1.25,-.20,lid)+ang*(.85*mix(p.x,1.5*abs(p.x)-.3,uEye.y)-.97)*(1.-lid)+bend*(1.-2.*lid)*step(.01,lid+abs(ang));
 float bot=mix(-1.3,-.22,lid)-bend*lid;
 float sh=max(p.y-top,bot-p.y);float cov=1.-inn(sh);
 vec3 sk=skin*(p.y>top?.90:1.);
 c=mix(c,sk,cov);em*=1.-cov;float edge=ln(p.y-top,.075)*step(.02,lid+abs(ang))*step(r,.99);c=mix(c,uLash,edge);em*=1.-edge;
 if(happy>.01){float y=p.y-(-.30+.62*(1.-p.x*p.x)*1.15);vec3 h=mix(skin,uLash,ln(y,.13)*step(abs(p.x),.82));c=mix(c,h,step(.5,happy));em*=1.-step(.5,happy);}
 if(uFace.w>.5){float y=abs(p.y+.02)-.62*(p.x+.62);vec3 h=mix(skin,uLash,ln(y,.12)*step(-.72,p.x)*step(p.x,.55));c=h;em=vec3(0.);}
 return c;}
/* uMouth: open, smile, fang, width */
vec3 mouthCol(vec2 p,vec3 skin,float lit){
 float o=uMouth.x,w=uMouth.w*(1.+.3*o),x=p.x/w,s=uMouth.y;if(abs(x)>1.15)return skin;
 float cv=s*.55*(x*x-.5);float top=cv+.10+o*.18,bt=cv+.10-o*1.05*sqrt(max(0.,1.-x*x));
 vec3 c=skin;float ed=smoothstep(1.02,.9,abs(x));
 float in_=inn(max(max(p.y-top,bt-p.y),abs(x)-.98))*step(.04,o);
 vec3 m=mix(vec3(.23,.035,.06),vec3(.86,.30,.33),inn(length((p-vec2(0.,bt+.10*o))/vec2(w*.62,.34*o+.01))-1.));
 float fg=max(inn(max(abs(abs(x)-.55)-.17*(1.-(top-p.y)/.42),p.y-top)),0.)*step(.5,uMouth.z)*step(top-.42,p.y);
 m=mix(m,vec3(1.,.98,.92),fg);c=mix(c,m,in_);
 float l=max(ln(p.y-top,.085),o>.04?ln(p.y-bt,.07):0.)*ed;float sl=dot(skin,vec3(.35,.5,.15));c=mix(c,sl<.06?skin*3.+vec3(.12,.09,.06):vec3(.13,.05,.07),l);
 if(uMouth.z>.5&&o<.2){float f2=inn(max(abs(abs(x)-.55)-.15*(1.-(top-p.y)/.36),p.y-top))*step(top-.36,p.y);c=mix(c,vec3(1.,.98,.92),f2);}
 return mix(mix(skin,vec3(.02,.0,.03),l),c,lit);}`;
const FC=`
{float h=vB.y+.035*sin(vB.x*9.+uT*3.1+uSeed)+.03*sin(vB.z*11.-uT*2.3);float fr=(1.-uDark)*1.36-.18;litK=1.-smoothstep(fr-.05,fr+.05,h);
vec3 skin=diffuseColor.rgb;fEmit=vec3(0.);bool isEye=vFace.z>.5&&vFace.z<2.5;
vec3 nn=normalize(vNormal);float nv=clamp(abs(dot(nn,normalize(vViewPosition))),0.,1.);
if(!isEye){if(vFace.z>2.5)diffuseColor.rgb=mouthCol(vFace.xy,skin,litK);
 fEmit=diffuseColor.rgb*vFx.x*uGlow*.42;
 diffuseColor.rgb*=mix(.62,1.,smoothstep(.04,.42,nv));}
float lum=dot(diffuseColor.rgb,vec3(.35,.5,.15));
/* the dark: a bud that never opened. Folded leaves lie over each other from the feet up, each with its own fine veins, and what light
   is left inside shows along the folds in the colour of its kind. The more light it has been given, the wider they glow */
vec3 dk;vec3 rimD;{float ax=abs(vB.x),w=vB.y*1.0-ax*.95+abs(vB.z)*.62+.012*sin(vB.x*23.+vB.z*17.),u=w*uFold,k=fract(u),fu=fwidth(u);
float seam=1.-smoothstep(.0,.075+fu,min(k,1.-k)),near=1.-smoothstep(.22,.6,fu);
float v=(ax*1.5+k*.16)*uFold*3.1,vk=abs(fract(v)-.5),vein=(1.-smoothstep(.0,.10+fwidth(v),vk))*(1.-smoothstep(.10,.32,fwidth(v)))*smoothstep(.12,.4,k);
float mid=1.-smoothstep(.006,.016+fwidth(vB.x),ax);
vec3 husk=mix(vec3(.012,.016,.015),vec3(.066,.066,.050),smoothstep(0.,.75,lum));husk=mix(husk,skin*.085,.34);
husk*=mix(.55,1.35,smoothstep(0.,.95,k))*(1.-.55*seam*near);husk+=vec3(.030,.040,.022)*vein*near;dk=husk;
float up=.5+.5*sin(vB.y*3.4-uT*1.5+uSeed),give=1.-uDark;
rimD=mix(uKin,vec3(1.,.72,.28),give*.8)*((seam*.62+mid*.62+vein*.13)*near*(.13+.34*up*up+give*1.3))+mix(vec3(.30,.36,.22),uKin,.45)*pow(1.-nv,3.)*.42;}
vec3 rimL=diffuseColor.rgb*vec3(1.1,1.,.8)*pow(1.-nv,3.)*(.35+.65*max(0.,nn.y))*.9;
if(isEye){vec3 em;vec3 dskin=mix(dk,skin,litK);diffuseColor.rgb=eyeCol(vFace.xy,vFace.z<1.5?1.:-1.,dskin,litK,em);fEmit=em;}
else{diffuseColor.rgb=mix(dk,diffuseColor.rgb,litK);fEmit=mix(fEmit*.08+rimD,fEmit+rimL,litK);}
/* by night a lit buddy keeps its own colour and a warm edge, so it is never taken for a dark one. Read from the scene's own lights: nothing by day */
#if NUM_DIR_LIGHTS>0&&NUM_HEMI_LIGHTS>0
{const vec3 LW=vec3(.35,.5,.15);float dim=1.-smoothstep(1.5,2.2,dot(directionalLights[0].color+hemisphereLights[0].skyColor,LW));
if(dim>0.){float l0=dot(diffuseColor.rgb,LW);
if(!isEye)fEmit+=dim*litK*(diffuseColor.rgb*vec3(1.12,1.,.72)*min(1.05,.085/(l0+.03))+vec3(1.,.60,.24)*pow(1.-nv,2.2)*(.19+.20*max(0.,nn.y)));
else fEmit+=dim*litK*diffuseColor.rgb*.22;}}
#endif
float d1=h-fr;fEmit+=uSweepC*uSweep*(exp(-d1*d1/.0011)*1.5+(d1<0.?exp(d1*7.)*.35:exp(-d1*26.)*.4));
diffuseColor.rgb=mix(diffuseColor.rgb,uFlash,uFlashK);fEmit+=uFlash*uFlashK*.55;}`;
let proto=null;
export function buddyMat(o){if(!proto){proto=toon();proto.name='buddy'}
 const m=proto.clone(),U=m.U={uT:{value:0},uDark:{value:0},uSweep:{value:0},uGlow:{value:1},uSeed:{value:Math.random()*9},uFace:{value:new THREE.Vector4(0,0,0,0)},uGaze:{value:new THREE.Vector3(0,0,1)},uMouth:{value:new THREE.Vector4(0,.7,o.fang?1:0,o.mouthW||.62)},uIris:{value:new THREE.Color(o.iris||'#5a3a28')},uLash:{value:new THREE.Color(o.lash||'#1c1020')},uFlash:{value:new THREE.Color('#fff')},uFlashK:{value:0},uLamp:{value:o.lamps?1:0},uSweepC:{value:new THREE.Color('#ffcf6a')},uKin:{value:new THREE.Color(o.kin||'#f8c070')},uFold:{value:o.fold||6},/* how far the eyes cross, and 1 for a body with a single eye: its lid frowns in the middle */uEye:{value:new THREE.Vector2(o.cross??.07,o.oneEye?1:0)},/* goats (set from opt.move): how flat the pupil lies, how far one eye sits above the other, how much lower one lid hangs. 0,0,0 for everybody else */uTip:{value:new THREE.Vector3(0,0,0)}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>'+VH).replace('#include <begin_vertex>','#include <begin_vertex>'+VB);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>'+FH).replace('#include <color_fragment>','#include <color_fragment>'+FC).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=fEmit;')};
 m.customProgramCacheKey=()=>'buddy4';return m}
/* the glowing Sigil on a Guardian: a ring, a diamond and the leaf inside it, as in the 2D game's Sigil disc */
export function sigilMat(c){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uC:{value:new THREE.Color(c||'#f8e060')},uK:{value:1}},polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
 vertexShader:'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 vU;uniform float uT,uK;uniform vec3 uC;float s(float d,float w){float a=fwidth(d)+.01;return 1.-smoothstep(w-a,w+a,abs(d));}
 void main(){vec2 p=vU;float r=length(p),dm=abs(p.x)*1.2+abs(p.y);float k=s(r-.86,.045)+s(dm-.70,.05)+s(dm-.52,.02);float a=atan(p.y,p.x);k+=s(r-.95,.025)*step(.2,sin(a*8.+uT*1.2));
  vec2 q=mat2(.88,-.48,.48,.88)*p;float lf=length(q/vec2(.17,.38))-1.;k+=(1.-smoothstep(-.05,.08,lf))*(1.-.75*s(p.x*.9+p.y*.0,.02));
  float pulse=.8+.2*sin(uT*3.);vec3 u2=uC*uC;vec3 c=mix(u2,vec3(1.),.10*k)*k*1.25+u2*.45*exp(-r*r*2.6)*(1.-smoothstep(.8,1.,r));gl_FragColor=vec4(c*pulse*uK*(1.-smoothstep(.97,1.,r)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})}
/* ---------- motes ---------- */
export function createMotes(G,N=360){
 const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);
 const A=(n)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*n),n);a.setUsage(THREE.DynamicDrawUsage);return a},p=A(4),v=A(4),s=A(4),c=A(4);q.setAttribute('aP',p);q.setAttribute('aV',v);q.setAttribute('aS',s);q.setAttribute('aC',c);q.instanceCount=N;for(let i=0;i<N;i++)p.array[i*4+3]=-99;
 const U={uT:{value:0}},m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  /* aP: xyz, birth. aV: velocity, life. aS: size0, size1, wobble, kind. aC: rgb, add */
  vertexShader:`attribute vec4 aP,aV,aS,aC;uniform float uT;varying vec2 vU;varying vec4 vC;varying float vK,vL;void main(){float a=(uT-aP.w)/aV.w;vL=a;vU=position.xy;vC=aC;vK=aS.w;if(a<0.||a>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
   float t=uT-aP.w;vec3 w=aP.xyz+aV.xyz*t;w.x+=sin(t*4.+aP.w*37.)*aS.z;w.z+=cos(t*3.3+aP.w*21.)*aS.z;vec4 mv=viewMatrix*vec4(w,1.);float z=mix(aS.x,aS.y,a);mv.xy+=position.xy*z;mv.z+=z*.6;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec2 vU;varying vec4 vC;varying float vK,vL;void main(){float r=length(vU);if(vL<0.||vL>1.)discard;float k;float f=min(1.,vL*6.)*(1.-vL);
   if(vK<.5)k=pow(max(0.,1.-r),1.4);          /* soft puff */
   else if(vK<1.5)k=smoothstep(.55,.4,r)+.5*max(0.,1.-r); /* ember */
   else if(vK<2.5){vec2 a=abs(vU);k=max(0.,1.-r)*(.05/(a.x*a.y*6.+.02));k=min(k,1.6);} /* spark star */
   else k=smoothstep(.08,.0,abs(r-.7)-.05)+.5*smoothstep(.16,.1,length(vU-vec2(-.3,.3))); /* bubble */
   float al=min(1.,k*f);gl_FragColor=vec4(vC.rgb,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   gl_FragColor=vec4(gl_FragColor.rgb*al,al*(1.-vC.a));
  }`});
 const M=new THREE.Mesh(q,m);M.frustumCulled=false;M.renderOrder=5;M.name='creature motes';let i=0;const _c=new THREE.Color();
 return{mesh:M,U,emit(x,y,z,vx,vy,vz,life,s0,s1,wob,kind,color,add){const j=i*4;i=(i+1)%N;_c.set(color);p.array[j]=x;p.array[j+1]=y;p.array[j+2]=z;p.array[j+3]=U.uT.value;v.array[j]=vx;v.array[j+1]=vy;v.array[j+2]=vz;v.array[j+3]=life;s.array[j]=s0;s.array[j+1]=s1;s.array[j+2]=wob;s.array[j+3]=kind;c.array[j]=_c.r;c.array[j+1]=_c.g;c.array[j+2]=_c.b;c.array[j+3]=add;p.needsUpdate=v.needsUpdate=s.needsUpdate=c.needsUpdate=true}}}
