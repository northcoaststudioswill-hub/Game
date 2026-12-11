// Severed Identity (Unquiet): materials. One surface shader for skin, fabric, tape, hair and concrete,
// plus the Echo silhouette and the projected anatomical shadow.
import * as THREE from './three.module.min.js';

export const G = {
  uTime: { value: 0 }, uSun: { value: new THREE.Vector3(-.5, .78, .38).normalize() }, uSunCol: { value: new THREE.Color(.62, .64, .7) },
  uSky: { value: new THREE.Color(.13, .15, .18) }, uGnd: { value: new THREE.Color(.07, .06, .055) },
  uTorchPos: { value: new THREE.Vector3(0, -50, 0) }, uTorchCol: { value: new THREE.Color(1, .6, .22) },
  uImpact: { value: 0 }, uDist: { value: 0 },
  // the room's own lights (lamps, braziers, tags): up to eight, nearest Ode first. xyz + reach, and colour * strength
  uLP: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, uLC: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) },
  // the city itself is lit cooler and lower than its people, so the lamps read as pools; the haze it falls away into
  uEnvAmb: { value: 1 }, uEnvSun: { value: 1 }, uFog: { value: new THREE.Color(.1, .1, .1) }, uFogK: { value: 0 }, uOrn: { value: 0 }, uHalf: { value: 6 }, uGrain: { value: .018 }, uTapeCol: { value: new THREE.Color(.07, .62, .58) }, uView: { value: new THREE.Vector3(1, 1, 1).normalize() }
};

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return n3(p)*.5+n3(p*2.03)*.3+n3(p*4.1)*.2;}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.,id=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),c=i+o;vec2 r=o+vec2(h21(c),h21(c+17.3))*.85-f;float d=dot(r,r);
  if(d<d1){d2=d1;d1=d;id=h21(c+5.1);}else if(d<d2)d2=d;}
 return vec3(sqrt(d1),sqrt(d2),id);}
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
uniform float uTime,uImpact,uGrain,uControl,uSeize,uDesat,uDist,uHalf;
uniform vec3 uSun,uSunCol,uSky,uGnd,uTorchPos,uTorchCol,uView,uTint,uTapeCol;
uniform vec4 uLP[8]; uniform vec3 uLC[8]; uniform float uEnvAmb,uEnvSun,uFogK,uOrn; uniform vec3 uFog;
varying vec3 vW,vN,vR; varying vec4 vCol,vFx;
${NOISE}
void main(){
 vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
 float kind=floor(vFx.y+.5); vec3 R=vR; vec3 alb=vCol.rgb*uTint; float ao=vCol.a; float spec=0.;
 if(kind<.5){ // skin: matte, uneven, slightly warmer in places
  alb*=.94+.12*n3(R*45.); alb=mix(alb,alb*vec3(1.1,.9,.86),smoothstep(.5,.8,n3(R*9.+3.))*.45);
  { vec3 fc=R*230.; alb*=1.-.2*step(.993,h31(floor(fc)))*smoothstep(.4,.12,length(fract(fc)-.5)); } spec=.05; // a few freckles: small, round and soft, not square flecks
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
 else if(kind<7.5){ // pale Halcyon concrete, with the faded seven-spoke sigil of the Cantors
  vec2 g=vW.xz; vec2 t=abs(fract(g/1.8)-.5); float line=smoothstep(.485,.5,max(t.x,t.y));
  alb*=.72+.4*fbm(vW*1.1)+.12*n3(vW*38.); alb*=1.-line*.4;
 }else if(kind<8.5){ // Halcyon flagstones: pale limestone laid in courses, worn at the edges, grimy by the walls
  vec2 g=vW.xz; float row=floor(g.y/.9), L=1.05+.55*h21(vec2(row,9.)), off=h21(vec2(row,3.))*2.;
  vec2 cid=vec2(floor((g.x+off)/L),row); vec2 lp=vec2(fract((g.x+off)/L)*L,fract(g.y/.9)*.9);
  float e=min(min(lp.x,L-lp.x),min(lp.y,.9-lp.y))+(n3(vec3(g*9.,1.))-.5)*.035;
  float mortar=1.-smoothstep(.014,.032,e), st=h21(cid*1.7+.3);
  alb*=.8+.24*st; alb*=.84+.26*fbm(vec3(g*1.6,st*9.)); alb*=.94+.09*n3(vec3(g*34.,2.));
  alb*=1.+.07*smoothstep(.1,.035,e)*(1.-mortar);
  alb*=mix(vec3(1.),vec3(1.05,1.,.93),h21(cid+2.3))*mix(vec3(1.),vec3(.95,.99,1.04),h21(cid+8.1)); // each stone from a slightly different bed
  vec2 cq=min(lp,vec2(L,.9)-lp); float chip=step(.78,h21(cid+4.4))*(1.-smoothstep(.05,.09+.05*h21(cid+1.),length(cq)+(n3(vec3(g*14.,4.))-.5)*.05)); // chipped corners
  float stn=smoothstep(.6,.8,fbm(vec3(g*.32,11.)))*(.6+.4*n3(vec3(g*3.,2.))); alb=mix(alb,alb*vec3(.8,.76,.7),stn*.45); // old spills, worked into the stone
  float cr=1.-abs(n3(vec3(g*1.6,st*5.))*2.-1.); alb*=1.-.35*smoothstep(.985,.998,cr)*step(.82,st)*smoothstep(.02,.08,e);
  if(uDist>3.5&&uDist<4.5) alb*=mod(cid.x+cid.y,2.)<.5?.78:1.06; // the Halls: dark and pale marble, alternating
  if(uDist>3.5) { float v=abs(sin(g.x*2.+g.y*1.3+fbm(vec3(g*1.8,st))*7.)); alb*=1.-.22*smoothstep(.06,0.,v); spec=.25; }
  if(uDist>1.5&&uDist<2.5){ float wet=smoothstep(.55,.75,fbm(vec3(g*.6,4.))); alb*=1.-.28*wet; spec=mix(spec,.6,wet); alb=mix(alb,alb*vec3(.8,.9,1.05),wet); }
  if(uDist>2.5&&uDist<3.5){ float rs=smoothstep(.6,.85,fbm(vec3(g*.9,7.))); alb=mix(alb,alb*vec3(1.25,.85,.6),rs*.7); }
  float wd=min(uHalf-abs(g.x),uHalf-abs(g.y)); alb*=mix(.62,1.,smoothstep(0.,1.8,wd)); ao*=mix(.75,1.,smoothstep(0.,.7,wd));
  alb=mix(alb,alb*.3,max(mortar,chip*.85)); ao*=1.-max(mortar,chip)*.4;
  if(uOrn>.5){ // the border every Halcyon square is laid with: dark slate, a brass inlay each side, the seven-spoke rosette repeated
   float bw=wd; vec2 bp=vec2(abs(g.x)>abs(g.y)?g.y:g.x,bw);
   float band=smoothstep(.36,.4,bw)*smoothstep(1.24,1.2,bw);
   if(band>0.){ vec3 sl=vec3(.24,.26,.27)*(.85+.25*fbm(vec3(g*2.,5.)))*(.9+.1*n3(vec3(g*30.,1.)));
    float seg=fract(bp.x/1.4); float joint=smoothstep(.012,0.,abs(seg-.5)*1.4-.69);
    vec2 q=vec2((seg-.5)*1.4,bw-.8); float r=length(q),a=atan(q.y,q.x);
    float ros=smoothstep(.018,0.,abs(r-.25))+smoothstep(.02,0.,abs(fract(a/6.2832*7.)-.5)*r*.9)*step(.07,r)*step(r,.25)+smoothstep(.05,.03,r);
    float wearB=.55+.45*n3(vec3(g*4.,9.));
    sl=mix(sl,sl*.45,clamp(ros,0.,1.)*wearB); sl*=1.-joint*.5;
    alb=mix(alb,sl,band); spec=mix(spec,.18,band); ao*=1.-band*.08; }
   float inl=smoothstep(.022,.006,abs(bw-.4))+smoothstep(.022,.006,abs(bw-1.2));
   alb=mix(alb,vec3(.6,.47,.24)*(.7+.4*n3(vec3(g*9.,3.))),inl*.85); spec=mix(spec,.7,inl);
   // the drain channel inside the border, a grate every pace
   float ch=smoothstep(1.34,1.37,bw)*smoothstep(1.58,1.55,bw); float bar=step(.62,abs(fract(bp.x/.2)-.5)*2.);
   alb=mix(alb,mix(vec3(.035,.035,.04),vec3(.3,.27,.21)*(.8+.4*n3(vec3(g*20.,2.))),bar),ch*.92); spec=mix(spec,.4*bar,ch); ao*=1.-ch*.3*(1.-bar); }
  // the Cantors' sigil, worn into the floor at the heart of every square; brass at the gate
  float r=length(g),a=atan(g.y,g.x);
  float ring=smoothstep(.05,0.,abs(r-3.6))+smoothstep(.035,0.,abs(r-2.6));
  float sp=smoothstep(.035,0.,abs(fract(a/6.2832*7.)-.5)*r*.698)*step(2.6,r)*step(r,3.6);
  float sig=clamp(ring+sp,0.,1.)*(.5+.5*n3(vW*6.));
  if(uDist>4.5){ alb=mix(alb,vec3(.62,.46,.2),sig*.9); spec=mix(spec,.8,sig); } else alb*=1.-sig*.35; // carved, not glowing: violet on the floor always means danger
  // the cliff face under the floor's edge: laid courses, not the floor pattern smeared downward, falling away into the dark
  if(abs(n.y)<.5){ vec2 uv=abs(n.x)>abs(n.z)?vec2(vW.z,vW.y):vec2(vW.x,vW.y); float row=floor(uv.y/.34), off=mod(row,2.)*.41;
   vec2 lp=vec2(fract((uv.x+off)/.82)*.82,fract(uv.y/.34)*.34); float e=min(min(lp.x,.82-lp.x),min(lp.y,.34-lp.y))+(n3(vec3(uv*10.,5.))-.5)*.02;
   float mor=1.-smoothstep(.01,.026,e); alb=vCol.rgb*uTint*(.72+.22*h21(vec2(floor((uv.x+off)/.82),row)))*(.88+.2*fbm(vec3(uv*2.,3.)));
   alb*=(1.-mor*.65)*mix(.12,.85,smoothstep(-1.,-.02,vW.y)); ao=vCol.a; spec=0.; }
 }else if(kind<9.5){ // ashlar walls: dressed blocks in courses, damp at the foot, streaked where rain ran
  vec3 an=abs(n); vec2 uv=an.y>.6?vW.xz:(an.x>an.z?vec2(vW.z,vW.y):vec2(vW.x,vW.y));
  float row=floor(uv.y/.42), off=mod(row,2.)*.45; vec2 cid=vec2(floor((uv.x+off)/.9),row);
  vec2 lp=vec2(fract((uv.x+off)/.9)*.9,fract(uv.y/.42)*.42); float e=min(min(lp.x,.9-lp.x),min(lp.y,.42-lp.y))+(n3(vec3(uv*11.,3.))-.5)*.03;
  float mortar=an.y>.6?0.:1.-smoothstep(.012,.028,e), st=h21(cid+.7);
  alb*=.82+.22*st; alb*=.86+.22*fbm(vec3(uv*2.,st*7.)); alb*=1.+.06*smoothstep(.07,.02,e);
  float streak=smoothstep(.5,.9,n3(vec3(uv.x*7.,uv.y*.35,1.)))*smoothstep(3.2,.6,vW.y); alb*=1.-.3*streak;
  alb*=mix(.6,1.,smoothstep(0.,.9,vW.y));
  float hush=smoothstep(.62,.8,fbm(vec3(uv*1.3,9.)))*smoothstep(1.6,.2,vW.y); alb=mix(alb,alb*vec3(.85,.7,1.1),hush*.6); // violet hush mould
  if(uDist>.5&&uDist<1.5){ float ww=smoothstep(.45,.55,fbm(vec3(uv*1.5,2.))); alb=mix(alb,alb*1.25+.04,ww*.7); } // flaking whitewash in the market
  if(uDist>2.5&&uDist<3.5) alb*=1.-.35*smoothstep(1.8,3.2,vW.y)*fbm(vec3(uv*3.,5.)); // bell soot
  if(uDist>3.5&&an.y<.6){ float band=step(1.5,vW.y)*step(vW.y,2.15); alb=mix(alb,vec3(.13,.1,.24)*(.8+.3*fbm(vec3(uv*4.,1.))),band*.85);
   alb=mix(alb,vec3(.6,.46,.22),(smoothstep(.025,0.,abs(vW.y-1.5))+smoothstep(.025,0.,abs(vW.y-2.15)))); spec=band*.3; }
  alb=mix(alb,alb*.35,mortar); ao*=1.-mortar*.35;
 }else if(kind<10.5){ // timber: boards with grain, darker in the seams
  vec3 an=abs(n); float across=an.y>.6?vW.x+vW.z*.3:vW.y, along=an.y>.6?vW.z-vW.x*.3:(an.x>an.z?vW.z:vW.x);
  float bd=fract(across/.17), id=h21(vec2(floor(across/.17),4.));
  float gr=sin(along*3.+fbm(vec3(along*.8,across*30.,id*9.))*9.+id*20.)*.5+.5;
  alb*=.72+.3*id; alb*=.82+.25*gr*gr; alb*=.9+.15*n3(vec3(along*40.,across*200.,id));
  float seam=1.-smoothstep(.0,.07,min(bd,1.-bd)); alb*=1.-.55*seam;
  if(h31(vec3(floor(along*5.),floor(across/.17),1.))>.93&&length(vec2(fract(along*5.)-.5,bd-.5)*vec2(1.,2.))<.12) alb*=.3; // nail heads
 }else if(kind<11.5){ // bronze: warm metal, green verdigris in the hollows
  alb*=.85+.3*n3(R*20.); float pat=smoothstep(.45,.75,fbm(R*5.+3.)+(.3-R.y)*.3); alb=mix(alb,vec3(.22,.42,.36),pat*.75); spec=mix(.9,.15,pat);
 }else if(kind<12.5){ // salt crust: plates with raised white ridges, glinting
  vec2 g=vW.xz+vec2(n3(vec3(vW.xz*1.3,1.)),n3(vec3(vW.xz*1.3,7.)))*.5; vec3 v=vor(g*.9); float ridge=smoothstep(.07,.0,v.y-v.x)*(.45+.55*n3(vec3(g*3.,2.)));
  alb*=.86+.16*v.z; alb*=.88+.2*fbm(vec3(g*2.5,1.)); alb=mix(alb,vec3(.96,.95,.92),ridge*.5);
  vec3 v2=vor(g*5.); alb=mix(alb,alb*1.12,smoothstep(.06,0.,v2.y-v2.x)*.5);
  alb*=1.-.18*smoothstep(.55,.8,fbm(vec3(g*.25,6.)));
  float gl=step(.9985,h31(floor(vW*70.)))*(.5+.5*sin(uTime*3.+h31(floor(vW*70.))*40.)); alb+=gl*.6; spec=.1+ridge*.3;
 }else if(kind<13.5){ // fluted porcelain columns, veined like the Stilled
  float a=atan(R.x,R.z); float fl=cos(a*18.)*.5+.5; alb*=.86+.16*fl; ao*=.75+.25*fl;
  float v=abs(sin(R.y*2.4+a*1.3+fbm(R*3.)*6.)); alb*=1.-.3*smoothstep(.05,0.,v); alb*=.9+.15*n3(R*25.);
  alb*=mix(.7,1.,smoothstep(0.,.6,vW.y)); spec=.35;
 }else if(kind<14.5){ // striped canvas awnings
  float stp=step(.5,fract(R.x*3.2+(n3(R*8.)-.5)*.06)); alb=mix(alb,vec3(.78,.74,.64),stp*.85);
  alb*=.85+.2*fbm(R*vec3(6.,6.,6.)); alb*=1.+sin(R.x*600.)*sin(R.z*600.)*.05;
 }else if(kind<15.5){ // still water
  vec2 g=vW.xz; float w=n3(vec3(g*3.,uTime*.5))+n3(vec3(g*7.,-uTime*.7))*.5; alb*=.7+.25*w; spec=.9;
 }else { // the city beyond the walls: pale facades with dark windows, and now and then a lamp
  vec3 an=abs(n); vec2 uv=an.x>an.z?vec2(vW.z,vW.y):vec2(vW.x,vW.y);
  alb*=.85+.25*fbm(vec3(uv*.7,2.)); vec2 wc=floor(vec2(uv.x/1.3,uv.y/1.7)); vec2 wl=fract(vec2(uv.x/1.3,uv.y/1.7));
  float win=step(.3,wl.x)*step(wl.x,.7)*step(.25,wl.y)*step(wl.y,.8)*step(an.y,.5)*max(step(2.,vW.y),step(vW.y,-1.6));
  float lit=step(.94,h21(wc+3.))*(.8+.2*sin(uTime*.7+h21(wc)*9.));
  alb=mix(alb,vec3(.03,.03,.05),win*(1.-lit)); alb=mix(alb,vec3(1.,.85,.6)*3.,win*lit);
  alb*=1.-.4*smoothstep(.04,0.,abs(fract(vW.y/5.1)-.5)-.48);
 }
 // signal wire: wraps of coloured cable, wound tight with a frayed edge
 float tp=vFx.x;
 if(tp>.01){ float m=smoothstep(.47,.53,tp+(n3(R*75.)-.5)*.45);
  vec3 yel=uTapeCol*(.72+.38*n3(R*130.)); yel*=1.-.35*smoothstep(.45,.9,sin(R.y*900.)*.5+.5);
  alb=mix(alb,yel,m); }
 // control: the Stillness turns skin to porcelain, glazed and hairline-cracked, spreading from the hands and throat
 float ord=vFx.z;
 if(ord<5.){ float e=ord+(fbm(R*36.)-.5)*.2; float mk=smoothstep(uControl+.012,uControl-.012,e)*step(.004,uControl); // none at all until the Stillness has a hold
  float rid=1.-abs(n3(R*24.+7.)*2.-1.); float cr=smoothstep(.9,.975,rid);
  float edge=smoothstep(uControl+.22,uControl+.02,e)*step(.02,uControl)*(1.-mk);
  alb=mix(alb,vec3(.86,.85,.82)*(.92+.1*n3(R*60.)),mk); alb=mix(alb,vec3(.06,.05,.09),clamp(cr*(mk*.85+edge*.7),0.,1.)); spec=mix(spec,.5,mk); }
 float ndl=dot(n,uSun),w=ndl*.5+.5;
 float env=step(uControl,-.5);
 vec3 amb=mix(uGnd,uSky,n.y*.5+.5); vec3 sunc=uSunCol;
 if(env>.5){ float ag=dot(amb,vec3(.333)); amb=mix(vec3(ag),amb,.55)*vec3(.9,.97,1.12)*uEnvAmb; sunc*=uEnvSun; } // the city: cool, flat, lower
 vec3 lit=sunc*(w*w*.8+max(ndl,0.)*.4)+amb;
 for(int i=0;i<8;i++){ vec4 L=uLP[i]; if(L.w<=0.) continue; vec3 lv=L.xyz-vW; float d2=dot(lv,lv); float at=max(0.,1.-d2/(L.w*L.w)); at*=at;
  lit+=uLC[i]*at*(max(dot(n,lv*inversesqrt(d2+.0001)),0.)*.8+.2); }
 vec3 tv=uTorchPos-vW; float td=dot(tv,tv); vec3 tl=normalize(tv);
 lit+=uTorchCol*(max(dot(n,tl),0.)*.85+.15)*(2.4/(1.+td*.8));
 float rim=pow(1.-max(dot(n,uView),0.),3.);
 vec3 col=alb*lit*mix(.3,1.,ao)+rim*uSky*.3*ao;
 col+=spec*pow(max(dot(n,normalize(uSun+uView)),0.),24.)*uSunCol*ao;
 float lum=dot(col,vec3(.3,.59,.11)); col=mix(col,vec3(lum),uDesat);
 if(uSeize>.001&&kind<6.5){ float hole=smoothstep(.5,.78,n3(R*12.+floor(uTime*7.)*.41))*vFx.w*uSeize;
  if(ign(gl_FragCoord.xy)<hole*1.5) discard; }
 col+=(h21(gl_FragCoord.xy*.71)-.5)*uGrain*(.35+lum); // a fine, still tooth to the surface; no crawling film grain
 col=mix(col,kind>6.5?vec3(.92,.9,.84):vec3(.008),uImpact);
 if(env>.5&&uFogK>0.){ // the haze: whatever falls away below or beyond the square fades into the place's own air
  float below=smoothstep(-.2,-3.4,vW.y), far=smoothstep(uHalf+1.5,uHalf+26.,length(vW.xz)), low=smoothstep(uHalf-2.5,uHalf+1.,max(abs(vW.x),abs(vW.z)))*smoothstep(1.2,0.,vW.y)*.18;
  col=mix(col,uFog,clamp(max(below*.84,far*.7)+low,0.,1.)*uFogK); }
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
 // smooth, not stippled: the echo is a soft wash of colour, strongest at its rim
 float rim=1.-abs(dot(normalize(vN),uView));
 vec3 c=uEchoCol*(.4+.9*rim);
 gl_FragColor=vec4(mix(c,vec3(.3),uImpact),clamp(uEchoA*(.55+.6*rim),0.,1.));
}`;

const SHADOW_V = `
uniform vec3 uSun; uniform float uStretch; uniform vec2 uSkew;
${SKIN_V}
void main(){ vec3 n; vec3 p=siPos(n); vec4 wp=modelMatrix*vec4(p,1.); float h=max(wp.y,0.);
 wp.xz-=uSun.xz/uSun.y*h*uStretch+uSkew*h; wp.y=.012; gl_Position=projectionMatrix*viewMatrix*wp; }`;
const SHADOW_F = `uniform vec4 uShCol; void main(){ gl_FragColor=vec4(uShCol.rgb,uShCol.a*.62); }`; // never pure black: the floor shows through

export function surfMat(U, tint = [1, 1, 1]) {
  return new THREE.ShaderMaterial({ uniforms: { ...G, ...U, uTint: { value: new THREE.Color(...tint) } }, vertexShader: SURF_V, fragmentShader: SURF_F, side: THREE.DoubleSide });
}
export function echoMat(col, additive) {
  const m = new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime, uView: G.uView, uImpact: G.uImpact, uEchoCol: { value: new THREE.Color(...col) }, uEchoA: { value: 0 } },
    vertexShader: ECHO_V, fragmentShader: ECHO_F, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 6 });
  if (additive) { m.blending = THREE.AdditiveBlending; m.transparent = true; m.depthWrite = false; }
  else { m.transparent = true; m.depthWrite = false; } // dark echoes are drawn before the bodies, so they always sit behind them
  return m;
}
// Shadows are the character's own skinned anatomy flattened onto the ground along the light.
// The stencil keeps overlapping limbs from darkening twice.
export function shadowMat(col, stretch = 1) {
  return new THREE.ShaderMaterial({ uniforms: { uSun: G.uSun, uStretch: { value: stretch }, uSkew: { value: new THREE.Vector2() }, uShCol: { value: new THREE.Vector4(...col) } },
    vertexShader: SHADOW_V, fragmentShader: SHADOW_F, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    stencilWrite: true, stencilRef: 0, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.IncrementStencilOp });
}
