// Severed Identity (Unquiet): materials. One surface shader for skin, fabric, tape, hair and concrete,
// plus the Echo silhouette and the projected anatomical shadow.
import * as THREE from './three.module.min.js';

export const G = {
  uTime: { value: 0 }, uSun: { value: new THREE.Vector3(-.5, .78, .38).normalize() }, uSunCol: { value: new THREE.Color(.62, .64, .7) },
  uSky: { value: new THREE.Color(.13, .15, .18) }, uGnd: { value: new THREE.Color(.07, .06, .055) },
  uTorchPos: { value: new THREE.Vector3(0, -50, 0) }, uTorchCol: { value: new THREE.Color(1, .6, .22) },
  uImpact: { value: 0 }, uGrain: { value: .07 }, uTapeCol: { value: new THREE.Color(.07, .62, .58) }, uView: { value: new THREE.Vector3(1, 1, 1).normalize() }
};

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return n3(p)*.5+n3(p*2.03)*.3+n3(p*4.1)*.2;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
const SKIN_V = `
#include <skinning_pars_vertex>
vec3 siPos(out vec3 nrm){
 vec3 transformed=position; vec3 objectNormal=normal;
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 nrm=objectNormal; return transformed;
}`;

const SURF_V = `
attribute vec4 aCol; attribute vec4 aFx;
varying vec3 vW,vN,vR; varying vec4 vCol,vFx;
${SKIN_V}
void main(){ vec3 n; vec3 p=siPos(n); vec4 wp=modelMatrix*vec4(p,1.);
 vW=wp.xyz; vN=mat3(modelMatrix)*n; vR=position; vCol=aCol; vFx=aFx; gl_Position=projectionMatrix*viewMatrix*wp; }`;

const SURF_F = `
uniform float uTime,uImpact,uGrain,uControl,uSeize,uDesat;
uniform vec3 uSun,uSunCol,uSky,uGnd,uTorchPos,uTorchCol,uView,uTint,uTapeCol;
varying vec3 vW,vN,vR; varying vec4 vCol,vFx;
${NOISE}
void main(){
 vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
 float kind=floor(vFx.y+.5); vec3 R=vR; vec3 alb=vCol.rgb*uTint; float ao=vCol.a; float spec=0.;
 if(kind<.5){ // skin: matte, uneven, slightly warmer in places
  alb*=.94+.12*n3(R*45.); alb=mix(alb,alb*vec3(1.1,.9,.86),smoothstep(.5,.8,n3(R*9.+3.))*.45);
  alb*=1.-.35*step(.992,h31(floor(R*230.))); spec=.05;
 }else if(kind<3.5){ // woven fabric
  float F=kind<1.5?950.:kind<2.5?520.:720.;
  float fw=max(fwidth(R.y),fwidth(R.x+R.z))*F; float weave=sin(R.y*F)*sin((R.x+R.z)*F)*clamp(1.-fw*.5,0.,1.);
  alb*=1.+weave*(kind<2.5?.09:.05);
  alb*=.86+.28*fbm(R*vec3(9.,3.,9.));
  if(kind>2.5) alb*=.7+.55*smoothstep(.25,.75,n3(vec3(atan(R.x,R.z)*6.,R.y*1.3,2.)));
  alb=mix(alb,vec3(.4,.39,.36),smoothstep(.4,0.,vW.y)*.4*n3(R*26.));
 }else if(kind<4.5){ alb*=.55+.9*n3(R*vec3(70.,170.,70.)); spec=.08; }
 else if(kind<5.5){ alb*=.8+.3*n3(R*30.); spec=.12; }
 else if(kind<6.5){ spec=.5; }
 else { // pale Halcyon concrete, with the faded seven-spoke sigil of the Cantors
  vec2 g=vW.xz; vec2 t=abs(fract(g/1.8)-.5); float line=smoothstep(.485,.5,max(t.x,t.y));
  alb*=.72+.4*fbm(vW*1.1)+.12*n3(vW*38.); alb*=1.-line*.4;
  float r=length(g),a=atan(g.y,g.x);
  float ring=smoothstep(.05,0.,abs(r-3.6))+smoothstep(.035,0.,abs(r-2.6));
  float sp=smoothstep(.035,0.,abs(fract(a/6.2832*7.)-.5)*r*.698)*step(2.6,r)*step(r,3.6);
  alb=mix(alb,vec3(.2,.12,.36),clamp(ring+sp,0.,1.)*.6*(.5+.5*n3(vW*6.)));
 }
 // signal wire: wraps of coloured cable, wound tight with a frayed edge
 float tp=vFx.x;
 if(tp>.01){ float m=smoothstep(.47,.53,tp+(n3(R*75.)-.5)*.45);
  vec3 yel=uTapeCol*(.72+.38*n3(R*130.)); yel*=1.-.35*smoothstep(.45,.9,sin(R.y*900.)*.5+.5);
  alb=mix(alb,yel,m); }
 // control: the Stillness turns skin to porcelain, glazed and hairline-cracked, spreading from the hands and throat
 float ord=vFx.z;
 if(ord<5.){ float e=ord+(fbm(R*36.)-.5)*.2; float mk=smoothstep(uControl+.012,uControl-.012,e);
  float rid=1.-abs(n3(R*24.+7.)*2.-1.); float cr=smoothstep(.9,.975,rid);
  float edge=smoothstep(uControl+.22,uControl+.02,e)*step(.02,uControl)*(1.-mk);
  alb=mix(alb,vec3(.86,.85,.82)*(.92+.1*n3(R*60.)),mk); alb=mix(alb,vec3(.06,.05,.09),clamp(cr*(mk*.85+edge*.7),0.,1.)); spec=mix(spec,.5,mk); }
 float ndl=dot(n,uSun),w=ndl*.5+.5;
 vec3 lit=uSunCol*(w*w*.8+max(ndl,0.)*.4)+mix(uGnd,uSky,n.y*.5+.5);
 vec3 tv=uTorchPos-vW; float td=dot(tv,tv); vec3 tl=normalize(tv);
 lit+=uTorchCol*(max(dot(n,tl),0.)*.85+.15)*(2.4/(1.+td*.8));
 float rim=pow(1.-max(dot(n,uView),0.),3.);
 vec3 col=alb*lit*mix(.3,1.,ao)+rim*uSky*.3*ao;
 col+=spec*pow(max(dot(n,normalize(uSun+uView)),0.),24.)*uSunCol*ao;
 float lum=dot(col,vec3(.3,.59,.11)); col=mix(col,vec3(lum),uDesat);
 if(uSeize>.001&&kind<6.5){ float hole=smoothstep(.5,.78,n3(R*12.+floor(uTime*7.)*.41))*vFx.w*uSeize;
  if(ign(gl_FragCoord.xy)<hole*1.5) discard; }
 col+=(h21(gl_FragCoord.xy*.71+floor(uTime*12.)*17.13)-.5)*uGrain*(.35+lum);
 col=mix(col,kind>6.5?vec3(.92,.9,.84):vec3(.008),uImpact);
 col=col/(1.+col*.3);
 gl_FragColor=vec4(pow(max(col,0.),vec3(1./2.2)),1.);
}`;

const ECHO_V = `
varying vec3 vN;
${SKIN_V}
void main(){ vec3 n; vec3 p=siPos(n); vN=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.); }`;
const ECHO_F = `
uniform vec3 uEchoCol,uView; uniform float uEchoA,uTime,uImpact; varying vec3 vN;
${NOISE}
void main(){
 if(ign(gl_FragCoord.xy+floor(uTime*12.)*3.)>uEchoA) discard;
 float rim=1.-abs(dot(normalize(vN),uView));
 vec3 c=uEchoCol*(.4+.9*rim)+(h21(gl_FragCoord.xy+uTime)-.5)*.04;
 gl_FragColor=vec4(mix(c,vec3(.3),uImpact),1.);
}`;

const SHADOW_V = `
uniform vec3 uSun; uniform float uStretch; uniform vec2 uSkew;
${SKIN_V}
void main(){ vec3 n; vec3 p=siPos(n); vec4 wp=modelMatrix*vec4(p,1.); float h=max(wp.y,0.);
 wp.xz-=uSun.xz/uSun.y*h*uStretch+uSkew*h; wp.y=.012; gl_Position=projectionMatrix*viewMatrix*wp; }`;
const SHADOW_F = `uniform vec4 uShCol; void main(){ gl_FragColor=uShCol; }`;

export function surfMat(U, tint = [1, 1, 1]) {
  return new THREE.ShaderMaterial({ uniforms: { ...G, ...U, uTint: { value: new THREE.Color(...tint) } }, vertexShader: SURF_V, fragmentShader: SURF_F, side: THREE.DoubleSide });
}
export function echoMat(col, additive) {
  const m = new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime, uView: G.uView, uImpact: G.uImpact, uEchoCol: { value: new THREE.Color(...col) }, uEchoA: { value: 0 } },
    vertexShader: ECHO_V, fragmentShader: ECHO_F, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 6 });
  if (additive) { m.blending = THREE.AdditiveBlending; m.transparent = true; m.depthWrite = false; }
  else m.depthWrite = false; // dark echoes are drawn before the bodies, so they always sit behind them
  return m;
}
// Shadows are the character's own skinned anatomy flattened onto the ground along the light.
// The stencil keeps overlapping limbs from darkening twice.
export function shadowMat(col, stretch = 1) {
  return new THREE.ShaderMaterial({ uniforms: { uSun: G.uSun, uStretch: { value: stretch }, uSkew: { value: new THREE.Vector2() }, uShCol: { value: new THREE.Vector4(...col) } },
    vertexShader: SHADOW_V, fragmentShader: SHADOW_F, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    stencilWrite: true, stencilRef: 0, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.IncrementStencilOp });
}
