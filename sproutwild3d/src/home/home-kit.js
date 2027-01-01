/* Drawing help for the two settlements: a Bag collects painted pieces, a Place turns one bag into a handful of draw calls.
   Things that come and go cost no draw call either. key(g,'name',n,max) tags a piece: it is drawn while Place.show('name',v) has v above n (and not above max).
   cloth(g,top,len) hangs a piece from the height top, so the wind moves its foot; hang(g) is for strings: they swing, and step out of the way of the camera; slim(g) for a pole that does.
   What lights a glow is its tier: 0..9 so many Sigils, -1 always, 10..29 Place.sw[tier-10] (30..39 the same, and as bright by day: fires),
   roomOf(h,r) window r of house h, set by Place.H[h]=(on, share of its rooms, a light going round: where, how wide), 300.. the glass of the van, 500+i the i-th light in the soul lamp. */
import {THREE,MAT,toon,part,merge,ball,box,cyl,cone,tor,rng} from '../core/kit.js';
const A=new THREE.Color(),B=new THREE.Color(),V=new THREE.Vector3(),Q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0);
export const mix=(a,b,k)=>'#'+A.set(a).lerp(B.set(b),k).getHexString();
export const lit=(c,k)=>k>0?mix(c,'#fff4d8',k):mix(c,'#1c1230',-k);
/* a box whose corners wander a little, the same way for shared corners: hand cut stone and timber */
export function rough(w,h,d,j=.04,seed=1){const g=box(w,h,d),p=g.attributes.position,r=rng(seed*7919+13),o=[];for(let i=0;i<24;i++)o.push((r()-.5)*2*j);
 for(let i=0;i<p.count;i++){const k=(p.getX(i)>0?1:0)+(p.getY(i)>0?2:0)+(p.getZ(i)>0?4:0);p.setXYZ(i,p.getX(i)+o[k*3],p.getY(i)+o[k*3+1],p.getZ(i)+o[k*3+2])}g.computeVertexNormals();return g}
/* a small round thing: twenty flat faces, shaded as if it were smooth */
export function blob(r=1,oct){const g=oct?new THREE.OctahedronGeometry(r,0):new THREE.IcosahedronGeometry(r,0),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){V.set(p.getX(i),p.getY(i),p.getZ(i)).normalize();n.setXYZ(i,V.x,V.y,V.z)}return g}
/* the same without its underside, for tiles and paving */
export function slab(w,h,d,j,seed){const g=rough(w,h,d,j,seed),q=[],I=g.index.array;for(let i=0;i<I.length;i+=6)if(i!==18)for(let k=0;k<6;k++)q.push(I[i+k]);g.setIndex(q);return g}
/* only the top of it: paving seen from further off */
export function topOf(w,h,d,j,seed){const g=rough(w,h,d,j,seed);g.setIndex(Array.from(g.index.array.slice(12,18)));return g}
/* a tube that tapers along points: roots, branches, ropes */
export function taper(pts,r0,r1,n=14,side=6){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),g=new THREE.TubeGeometry(c,n,1,side,false),p=g.attributes.position,q=new THREE.Vector3();
 for(let i=0;i<=n;i++){c.getPointAt(i/n,q);const r=r0+(r1-r0)*(i/n);for(let j=0;j<=side;j++){const k=i*(side+1)+j;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,q.y+(p.getY(k)-q.y)*r,q.z+(p.getZ(k)-q.z)*r)}}g.computeVertexNormals();return g}
export class Bag{
 constructor(seed=1){this.r=rng(seed);this.m=[];this.d=[];this.g=[];this.halo=[];this.smoke=[];this.anim=[]}
 R(a=0,b=1){return a+this.r()*(b-a)}
 v(c,k=.12){const n=(this.r()-.5)*2*k;return lit(c,n)}
 add(geo,c,o){const g=part(geo,c,o);this.m.push(g);return g} /* add() returns the piece: tag it with see() */
 det(geo,c,o){const g=part(geo,c,o);this.d.push(g);return g}
 /* on/off colours; tier: how many Sigils before it lights (0 every night, -1 always) */
 glow(geo,on,off='#54708c',tier=0,o){const g=part(geo,off,o),p=g.attributes.position,n=p.count,a=new Float32Array(n*3),t=new Float32Array(n).fill(tier),w=new Float32Array(n*2).fill(99);A.set(on);for(let i=0;i<n;i++){a[i*3]=A.r;a[i*3+1]=A.g;a[i*3+2]=A.b;if(tier>99){w[i*2]=p.getX(i);w[i*2+1]=p.getY(i)}}g.setAttribute('aOn',new THREE.BufferAttribute(a,3));g.setAttribute('aTier',new THREE.BufferAttribute(t,1));g.setAttribute('aW',new THREE.BufferAttribute(w,2));this.g.push(g);return g}
 lamp(x,y,z,s=1,c='#ffc860',tier=0,pool=0){this.halo.push([x,y,z,s,c,tier,pool])}
 stone(w,h,d,c,p,ry=0,j=.05){return this.add(slab(w,h,d,j,(this.r()*1e5)|0),this.v(c,.13),{p,r:[0,ry,0]})}
 /* pieces you would really see being built: everything but the stand-ins for far away */
 near(){return this.m.concat(this.d).filter(g=>!(g.userData.b&&!(g.userData.b&1)))}
 /* a squared beam from a to b */
 beam(a,b,w,c,h=w,det){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),g=box(w,h,l);Q.setFromUnitVectors(new THREE.Vector3(0,0,1),V.set(dx/l,dy/l,dz/l));if(Math.abs(dx)<1e-4&&Math.abs(dz)<1e-4)Q.setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2);
  else{Q.setFromEuler(new THREE.Euler(-Math.asin(dy/l),Math.atan2(dx,dz),0,'YXZ'))}
  const q=part(g,c);q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),Q,new THREE.Vector3(1,1,1)));(det?this.d:this.m).push(q);return q}
 /* put another bag here. ao darkens the foot of it, which seats it on the ground */
 put(b,x=0,y=0,z=0,yaw=0,ao=1){const M=new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z);
  for(const k of['m','d'])for(const g of b[k]){if(ao&&k==='m'){const p=g.attributes.position,c=g.attributes.color;for(let i=0;i<p.count;i++){const f=.66+.34*Math.min(1,Math.max(0,p.getY(i)/1.1));c.setXYZ(i,c.getX(i)*f,c.getY(i)*f,c.getZ(i)*(f*.9+.1))}}g.applyMatrix4(M);this[k].push(g)}
  for(const g of b.g){g.applyMatrix4(M);this.g.push(g)}
  const c=Math.cos(yaw),s=Math.sin(yaw),T=(a,b2)=>[x+a*c+b2*s,z-a*s+b2*c];
  for(const h of b.halo){const[u,w]=T(h[0],h[2]);this.halo.push([u,y+h[1],w,...h.slice(3)])}for(const h of b.smoke){const[u,w]=T(h[0],h[2]);this.smoke.push([u,y+h[1],w,...h.slice(3)])}
  for(const a of b.anim){const[u,w]=T(a.p[0],a.p[2]);this.anim.push({...a,p:[u,y+a.p[1],w],yaw:(a.yaw||0)+yaw})}return this}
}
export const roomOf=(h,r)=>100+h*20+r;
export const key=(g,k,n=0,max=1e9)=>{Object.assign(g.userData,{key:k,n,max});return g};
/* how much each corner of a piece moves in the wind: x how far (1 = 60 cm), y its own beat, z 1 = gone when the camera is in it */
const wind=(g,f,ph,nr)=>{const p=g.attributes.position,n=p.count,a=new Uint8Array(n*4);for(let i=0;i<n;i++){a[i*4]=Math.round(255*Math.min(1,Math.max(0,f(p.getY(i)))));a[i*4+1]=(ph*255)&255;a[i*4+2]=nr*255}g.userData.sw=a;return g};
export const cloth=(g,top,len,k=.6,ph=0,nr=0)=>wind(g,y=>{const u=Math.max(0,(top-y)/len);return k*u*u},ph,nr),hang=(g,k=.1,ph=0)=>wind(g,()=>k,ph,1),slim=g=>wind(g,()=>0,0,.5);
/* a town tree makes way for the camera as the wild ones do (flora.js). way(g,i): piece g belongs to tree i, 1..8; bag.ways holds where the trees are */
const GO={uGo:{value:new Float32Array(8)}};
export const way=(g,i)=>{const n=g.attributes.position.count,a=new Uint8Array(n*4);for(let k=0;k<n;k++)a[k*4+3]=i;g.userData.sw=a;return g};
/* ---- materials shared by everything that glows ---- */
export const NIGHT={uN:{value:0},uT:{value:0},uS:{value:300},uW:{value:.32}}; /* night 0..1, time, pixels per metre at 1 m, wind */
const SWAY='attribute vec4 aS;uniform float uW;\nvec3 sway(vec3 p){float g=smoothstep(-.3,1.,sin(dot(p.xz,vec2(.16,.11))-uT*1.55)),f=sin(uT*(2.3+aS.y)+aS.y*40.+p.y*1.7);return vec3(.83,.12*f,.56)*(aS.x*.6*((.1+.55*g)*(.35+uW)+.17*f*(.5+uW)));}\n',GV='uniform float uGo[8];varying float vGo;\n',
 /* how far a corner has gone out of the picture: a tree as its number says, a string from 7.5 m to 5 m and nothing at all of it nearer than 2.6 m, a string's pole from 6.5 m to 4.5 m */
 GONE='\n{int gi=int(aS.w*255.+.5);float gd=length(mvPosition.xyz);vGo=aS.z>.75?1.-smoothstep(5.,7.5,gd):aS.z>.3?1.-smoothstep(4.5,6.5,gd):gi>0&&gi<9?uGo[gi-1]:0.;}\nif(aS.z>.75&&-mvPosition.z<2.6)gl_Position.z=-2.*gl_Position.w;',
 GF=s=>'varying float vGo;\n'+s.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vGo>.02&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vGo)discard;');
const LVL=`uniform float uN,uL,uT,uSoul,uSw[30];uniform vec4 uH[10];
float lvl(float t){if(t<0.)return 1.;if(t<9.5)return t<=uL?1.:0.;if(t<99.)return uSw[int(t+.5)-10];if(t<299.){float c=t-100.;int h=int(floor(c/20.+.01));float r=c-float(h)*20.;vec4 q=uH[h];if(r>18.5)return q.x;return q.x*max(step(fract(r*.618+float(h)*.37),q.y),clamp((q.w-abs(r-q.z))*2.,0.,1.));}
 if(t<499.)return 1.;return t-500.<uSoul-.5?1.:0.;}\n`;
/* everything solid in a Place: the shared toon look, and cloth that moves */
const SOLID=toon();SOLID.onBeforeCompile=s=>{s.uniforms.uT=NIGHT.uT;s.uniforms.uW=NIGHT.uW;s.uniforms.uGo=GO.uGo;s.fragmentShader=GF(s.fragmentShader);s.vertexShader='uniform float uT;'+GV+SWAY+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;if(aS.x>0.)transformed+=sway(position);').replace('#include <project_vertex>','#include <project_vertex>'+GONE)};SOLID.customProgramCacheKey=()=>'place';
function glowMat(U){const m=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,GO);s.vertexShader='attribute vec3 aOn;attribute float aTier;attribute vec2 aW;uniform vec4 uFig;varying vec4 vF;\n'+LVL+GV+SWAY+s.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
 {float k=lvl(aTier);k=aTier<0.?1.:aTier>9.5&&aTier<99.?(aTier>29.5?k:k*mix(.75,1.,uN)):k*mix(.42,1.,uN);k*=.94+.06*sin(uT*3.+position.x*2.+position.z*3.);vColor.rgb=mix(color.rgb*mix(vec3(1.),vec3(.16,.19,.34),uN),aOn,k);
 vF=vec4(0.);if(aTier>99.&&aTier<299.&&abs(aTier-uFig.x)<.5)vF=vec4(aW,1.,uFig.y);else if(aTier>299.&&aTier<499.){vF=vec4(aW,2.,aTier-300.);vColor.rgb=color.rgb*mix(1.,.16,uN);}
 else if(aTier>499.)vF=vec4(0.,0.,3.,0.);}`)
 .replace('#include <begin_vertex>','vec3 transformed=position;if(aS.x>0.)transformed+=sway(position);if(aTier>499.){float q=aTier-500.;if(q>uSoul-.5)transformed=vec3(0.,-999.,0.);transformed+=vec3(sin(uT*(.6+fract(q*.37))+q*2.),sin(uT*(.9+fract(q*.61)*.6)+q)*1.6,cos(uT*(.7+fract(q*.23))+q*3.))*.028;}').replace('#include <project_vertex>','#include <project_vertex>'+GONE);
 /* somebody in a lit window; and the van: steamed up from inside, a glow behind it now and then, and a hand that wipes a hole to look out of */
 s.fragmentShader='varying vec4 vF;uniform vec4 uVan,uVan2;uniform float uN,uT;\n'+GF(s.fragmentShader).replace('#include <color_fragment>',`#include <color_fragment>
 if(vF.z>.5&&vF.z<1.5){vec2 p=vF.xy-vec2(vF.w,0.);float a=length((p-vec2(0.,.12))*vec2(1.,.86))-.13,b=max(abs(p.x)-.23+.5*max(p.y+.12,0.),p.y+.02);diffuseColor.rgb*=mix(1.,.16,smoothstep(.02,-.02,min(a,b)));}
 else if(vF.z>1.5&&vF.z<2.5){vec2 p=vF.xy;float n=.5+.5*sin(p.x*5.+sin(p.y*6.+uT*.35)*1.6+vF.w*2.),f=uVan.x*(.66+.34*n);vec3 st=mix(vec3(.93,.95,.96),vec3(.36,.40,.54),uN),c=diffuseColor.rgb;c=mix(c,vec3(1.,.74,.38)*(.55+.3*n),uVan2.x*.85);c=mix(c,st+vec3(.34,.2,.06)*uVan2.x,f);
  c+=vec3(1.,.42,.08)*uVan.y*(.25+1.15*exp(-dot(p-vec2(.1*sin(vF.w*3.),-.12),p-vec2(.1*sin(vF.w*3.),-.12))*9.));
  if(abs(vF.w-uVan2.y)<.5&&uVan2.z>0.){vec2 q=(p-vec2(-.04,.02))*vec2(.62,1.);float w=smoothstep(.02,-.03,length(q)-.17*uVan2.z-.012*sin(atan(q.y,q.x)*5.));vec3 in_=vec3(.13,.09,.12);for(int i=0;i<2;i++){vec2 e=p-vec2(float(i)*.13-.105,.03);float d=length(e*vec2(1.,uVan2.w));in_=mix(in_,vec3(.95,.93,.86),smoothstep(.045,.035,d));in_=mix(in_,vec3(.05),smoothstep(.024,.016,length(e-vec2(0.,-.008))));}c=mix(c,in_,w);}
  diffuseColor.rgb=c;}`)};return m}
const HV='attribute vec4 aH;attribute vec3 aC;uniform float uS;varying vec3 vC;\n'+LVL+'void main(){float t=aH.y,on=lvl(t);on*=t<0.||t>29.5&&t<99.?1.:t>9.5&&t<99.?.3+.7*uN:uN;on*=.9+.1*sin(uT*4.+position.x*3.+position.z);vC=aC*on;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float d=-m.z;vC*=smoothstep(170.,60.,d)*smoothstep(.6,2.5,d);gl_PointSize=on<.01?0.:min(420.,aH.x*uS/max(.5,d));}';
const HF='varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.6)+pow(max(0.,1.-d*2.6),2.)*.55;gl_FragColor=vec4(vC*a,1.);}';
const PV='attribute vec2 aP;attribute vec3 aC;varying vec3 vC;varying float vK;\n'+LVL+'void main(){float t=aP.y,on=lvl(t);on*=t<0.||t>29.5&&t<99.?.35+.65*uN:uN;vC=aC*on;vK=aP.x;vec4 m=modelViewMatrix*vec4(position,1.);vC*=smoothstep(170.,60.,-m.z);gl_Position=projectionMatrix*m;}';
const PF='varying vec3 vC;varying float vK;void main(){gl_FragColor=vec4(vC*vK*vK*.42,1.);}';
const addMat=(v,f,U)=>new THREE.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
/* ---- one draw call, many pieces ----
   Pieces are sorted into 9 m cells. The index buffer holds only what is in view and worth drawing at its distance, and after it a second,
   shorter list used for the shadow map: big pieces near you whose shadow falls into the picture.
   see(g,bands,noShadow): bands is a mask of [0-22 m, 22-45, 45-80, further] (beyond 160 m only what is big enough to see is left); noShadow 1 = never, 2 = not on phones. */
export const see=(g,b,ns=0)=>{if(b)g.userData.b=b;if(ns)g.userData.ns=ns;return g};
const BAND=[22,45,80,160],CELL=9,FR=new THREE.Frustum(),PM=new THREE.Matrix4(),SP=new THREE.Sphere(),BX=new THREE.Box3(),SZ=new THREE.Vector3(),CT=new THREE.Vector3();
const isOn=(K,r)=>{const v=+K[r[3]]||0;return v>r[4]&&v<=r[5]};
class Culled{
 constructor(pieces,mat,cast,phone,keys){this.keys=keys;const cells=new Map();for(const g of pieces){g.computeBoundingBox();const bb=g.boundingBox;bb.getSize(SZ);bb.getCenter(CT);const e=[SZ.x,SZ.y,SZ.z].sort((a,b)=>b-a),eff=Math.sqrt(e[0]*Math.max(e[1],.02))/2,D=eff*(phone?172:230);let b=g.userData.b;if(!b){b=1;for(let i=0;i<4;i++)if(D>BAND[i])b|=2<<i}else if(b&8&&D>BAND[3])b|=16
   const k=Math.floor(CT.x/CELL)+','+Math.floor(CT.z/CELL);let c=cells.get(k);if(!c)cells.set(k,c={box:new THREE.Box3(),L:[],s:new THREE.Sphere()});c.box.union(bb);const u=g.userData;c.L.push([b,cast&&(b&1)&&!(u.ns===1||u.ns&&phone)&&eff>.2?1:0,g,u.key||'',u.n||0,u.max===undefined?1e9:u.max])}
  const all=[];let n=0;this.cells=[...cells.values()];for(const c of this.cells){c.box.getBoundingSphere(c.s);c.L.sort((a,b)=>(a[3]<b[3]?-1:a[3]>b[3]?1:0)||a[4]-b[4]||a[5]-b[5]||a[0]-b[0]||a[1]-b[1]);c.v=[];c.sh=[];const run=(A,b,a,z,k,n,x)=>{const q=A[A.length-1];if(q&&q[0]===b&&q[2]===a&&q[3]===k&&q[4]===n&&q[5]===x)q[2]=z;else A.push([b,a,z,k,n,x,b])};for(const[b,s,g,k,kn,kx]of c.L){const m=g.attributes.position.count;run(c.v,b,n,n+m,k,kn,kx);if(s)run(c.sh,1,n,n+m,k,kn,kx);n+=m;all.push(g)}c.L=null}this.tag();
  const G=merge(all);if(all.some(g=>g.userData.sw)){const a=new Uint8Array(n*4);let o=0;for(const g of all){if(g.userData.sw)a.set(g.userData.sw,o);o+=g.attributes.position.count*4}G.setAttribute('aS',new THREE.BufferAttribute(a,4,true))}this.total=n;this.idx=new Uint32Array(n*2);G.setIndex(new THREE.BufferAttribute(this.idx,1));G.index.setUsage(THREE.DynamicDrawUsage);G.setDrawRange(0,0);this.vn=this.sn=0;
  const M=this.mesh=new THREE.Mesh(G,mat);M.frustumCulled=false;if(cast){M.onBeforeShadow=()=>G.setDrawRange(this.vn,this.sn);M.onAfterShadow=()=>G.setDrawRange(0,this.vn)}}
 /* pieces that are away have no band at all, so whoever looks through the cells (cameras) does not meet them either */
 tag(){for(const c of this.cells)for(const A of[c.v,c.sh])for(const r of A)if(r[3])r[0]=isOn(this.keys,r)?r[6]:0}
 update(cam,me,shadow,L){PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(PM);const I=this.idx,p=cam.position;let n=0;const put=(a,z)=>{while(a<z)I[n++]=a++};
  for(const c of this.cells){const d=c.box.distanceToPoint(p);SP.copy(c.s);SP.radius+=2+d*.06;if(!FR.intersectsSphere(SP))continue;const bit=d<BAND[0]?1:d<BAND[1]?2:d<BAND[2]?4:d<BAND[3]?8:16;for(const r of c.v)if(r[0]&bit)put(r[1],r[2])}this.vn=n;
  if(shadow)for(const c of this.cells)if(c.sh.length&&c.box.distanceToPoint(me)<shadow){/* follow its shadow down to the ground: if none of that is in the picture, leave it out */if(L){const r=c.s.radius+2,h=(c.box.max.y-c.box.min.y+2)/Math.max(.3,L.y),N=Math.ceil(h/r);let see=false;for(let i=0;i<=N&&!see;i++){SP.center.copy(c.s.center).addScaledVector(L,-h*i/N);SP.radius=r+SP.center.distanceTo(p)*.06;see=FR.intersectsSphere(SP)}if(!see)continue}
   for(const r of c.sh)if(r[0])put(r[1],r[2])}this.sn=n-this.vn;const g=this.mesh.geometry;g.setDrawRange(0,this.vn);g.index.clearUpdateRanges();g.index.addUpdateRange(0,n);g.index.needsUpdate=true;this.mesh.visible=n>0}
}
/* bag -> meshes. far: hidden beyond this distance */
export class Place{
 constructor(G,x,z,far=280){this.G=G;this.x=x;this.z=z;this.far=far;this.root=new THREE.Group();this.uL={value:0};this.keys={};this.sw=new Array(30).fill(0);this.H=Array.from({length:10},()=>new THREE.Vector4(1,1,0,0));this.fig=new THREE.Vector4(-1,0,0,0);this.van=new THREE.Vector4();this.van2=new THREE.Vector4(0,-1,0,1);this.uSoul={value:0};
  const U={uN:NIGHT.uN,uT:NIGHT.uT,uS:NIGHT.uS,uW:NIGHT.uW,uL:this.uL,uSoul:this.uSoul,uSw:{value:this.sw},uH:{value:this.H},uFig:{value:this.fig},uVan:{value:this.van},uVan2:{value:this.van2}};this.gm=glowMat(U);this.hm=addMat(HV,HF,U);this.pm=addMat(PV,PF,U);(G._places=G._places||[]).push(this);this.parts=[];this.smoke=[];G.scene.add(this.root)}
 clear(){for(const m of this.parts){this.root.remove(m);m.geometry.dispose()}this.parts.length=0;this.smoke=[];this.cul=null}
 /* show(name,how far along): true, false or a number, for the pieces tagged with key() */
 show(k,v){v=+v;if((this.keys[k]||0)!==v){this.keys[k]=v;this.cq=null;for(const c of this.cul||[])c.tag()}}
 set(bag){this.clear();this.name=bag.name||this.name;const put=(m,cast)=>{m.castShadow=cast;m.matrixAutoUpdate=false;this.root.add(m);this.parts.push(m);return m};
  this.cul=[];const solid=bag.m.concat(bag.d);for(const g of bag.d)if(g.userData.ns!==1)g.userData.ns=1;
  if(solid.length){const c=new Culled(solid,SOLID,true,this.G.phone,this.keys);put(c.mesh,true).receiveShadow=true;this.cul.push(c)}if(bag.g.length){const c=new Culled(bag.g,this.gm,false,false,this.keys);put(c.mesh,false);this.cul.push(c)}this.cq=null;
  if(bag.halo.length){const n=bag.halo.length,p=new Float32Array(n*3),h=new Float32Array(n*4),c=new Float32Array(n*3),pp=[],pa=[],pc=[];
   bag.halo.forEach((q,i)=>{p.set(q.slice(0,3),i*3);h.set([q[3]*2.4,q[5],0,0],i*4);A.set(q[4]);c.set([A.r*.5,A.g*.5,A.b*.5],i*3);if(q[6]){/* it lies on the ground, also where that leans: a flat one is cut off by the slope with a hard edge */const hy=(x,z)=>this.G.world.heightAt(x,z)+.17/* over the corners of the paving */;for(let k=0;k<14;k++){const a=k/14*6.2832,b=(k+1)/14*6.2832,R=q[6],ax=q[0]+Math.sin(a)*R,az=q[2]+Math.cos(a)*R,bx=q[0]+Math.sin(b)*R,bz=q[2]+Math.cos(b)*R;pp.push(q[0],hy(q[0],q[2]),q[2],ax,hy(ax,az),az,bx,hy(bx,bz),bz);pa.push(1,q[5],0,q[5],0,q[5]);for(let j=0;j<3;j++)pc.push(A.r,A.g,A.b)}}});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aH',new THREE.BufferAttribute(h,4));g.setAttribute('aC',new THREE.BufferAttribute(c,3));this.halo=put(new THREE.Points(g,this.hm),false);this.halo.renderOrder=6;
   if(pp.length){const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));g2.setAttribute('aP',new THREE.Float32BufferAttribute(pa,2));g2.setAttribute('aC',new THREE.Float32BufferAttribute(pc,3));this.pool=put(new THREE.Mesh(g2,this.pm),false);this.pool.renderOrder=5}}
  this.smoke=bag.smoke;this.ways=bag.ways||[]}
 near(){const c=this.G.camera,q=Math.hypot(c.position.x-this.x,c.position.z-this.z);this.root.visible=q<this.far;if(this.root.visible){this.cull();if(this.ways&&this.ways.length)this.clearWay()}return this.root.visible}
 /* trees that stand in the picture: gone in .2 s, back in half a second. Their shadow stays */
 clearWay(){const f=this.G.flora,t=NIGHT.uT.value,dt=Math.max(0,Math.min(.1,t-(this.wt||0))),U=GO.uGo.value;this.wt=t;if(!f||!f.inWay)return;for(const o of this.ways){if(f.inWay(o)){o.want=1;o.hold=.4}else if((o.hold-=dt)<=0)o.want=0;o.th=U[o.i-1]=o.want?Math.min(1,U[o.i-1]+dt*5):Math.max(0,U[o.i-1]-dt*2)}}
 /* sorts out again what to draw when the camera has moved or turned a little */
 cull(force){const c=this.G.camera;if(!this.cul)return;if(!force&&this.cq&&this.cq.angleTo(c.quaternion)<.05&&this.cp.distanceToSquared(c.position)<.8&&this.cf===c.projectionMatrix.elements[0])return;c.updateMatrixWorld();this.cq=(this.cq||new THREE.Quaternion()).copy(c.quaternion);this.cp=(this.cp||new THREE.Vector3()).copy(c.position);this.cf=c.projectionMatrix.elements[0];for(const k of this.cul)k.update(c,this.G.player?this.G.player.pos:c.position,k.mesh.castShadow?this.G.phone?30:44:0,this.G.sky&&this.G.sky.light)}
 stats(){const r=[0,0];for(const k of this.cul||[])if(this.root.visible){r[0]+=k.vn/3;r[1]+=k.sn/3}for(const m of this.parts)if(this.root.visible&&!m.geometry.index&&m.isMesh)r[0]+=m.geometry.attributes.position.count/3;return r}
}
/* chimney smoke: one instanced mesh for a whole place. An entry is [x,y,z,size,whose,how thick 0..1]; no number is 1 */
const M4=new THREE.Matrix4(),S3=new THREE.Vector3(),Q1=new THREE.Quaternion();
export class Smoke{constructor(G,max=90){this.G=G;this.mesh=new THREE.InstancedMesh(part(blob(.5),(x,y)=>lit('#e4e6f0',y*.7+.3)),MAT,max);this.mesh.frustumCulled=false;this.mesh.count=0;this.max=max;G.scene.add(this.mesh)}
 update(list,t,show){let n=0;if(show)for(let e=0;e<list.length;e++){const s=list[e],th=s[5]===undefined?1:s[5];if(th<=.02)continue;const k=(s[3]||1)*1.35*(.55+.45*th),m=th>.8?7:th>.4?5:4;for(let i=0;i<m&&n<this.max;i++){const f=(t*.16+i/m+e*.37)%1,sz=Math.sin(Math.min(1,f*1.15)*Math.PI)*(.55+f*1.15)*k*(.72+.5*((i*.618+e*.3)%1));if(sz<.02)continue;V.set(s[0]+Math.sin(f*5+i*2.4+e*2)*.42*f*k+f*f*1.9*k,s[1]+f*3.7*k,s[2]+Math.cos(i*2.4+f*4)*.38*f*k+f*f*.8);S3.setScalar(sz);M4.compose(V,Q1,S3);this.mesh.setMatrixAt(n++,M4)}}
  this.mesh.count=n;this.mesh.visible=n>0;if(n)this.mesh.instanceMatrix.needsUpdate=true}}
/* ---- storybook building pieces ---- */
/* gabled roof, ridge along x, eaves to +-z, with a dip and a flare. y is the eave height */
export function roof(b,{w,d,h,y,over=.45,col='#c85040',rows=5,trim='#6a4426',x=0,z=0,straw=0,fill='#efe0bc'}){
 const hd=d/2+over,f=s=>Math.pow(1-s,1.28)*(h+.12),sag=u=>-.16*(1-u*u)*Math.min(1,w/5),n=Math.max(3,Math.round((w+over*2)/(straw?.72:.7)));
 for(const sd of[-1,1])for(let i=0;i<rows;i++){const s0=i/rows,s1=(i+1)/rows,y0=f(s0),y1=f(s1),z0=s0*hd,z1=s1*hd,len=Math.hypot(z1-z0,y1-y0),an=Math.atan2(y0-y1,z1-z0);
  for(let j=0;j<n;j++){const off=straw?0:(i%2)*.5,u=((j+.5+off)/n)*2-1;if(u>1.02)continue;const tw=(w+over*2)/n,c=lit(b.v(col,.16),.10-s0*.12);
   /* where a tile hangs over the wall its underside shows */const hang=Math.abs(u)*(w/2+over)+tw/2>w/2-.04||z1>d/2-.05;
   see(b.add((hang?rough:slab)(tw*.98,straw?.24:.1,len*1.28,straw?.05:.022,(b.r()*1e5)|0),c,{p:[x+u*(w/2+over),y-.12+(y0+y1)/2+sag(u)+.06,z+sd*(z0+z1)/2],r:[sd*an+(b.r()-.5)*.03,0,(b.r()-.5)*.03]}),3,1)}}
 /* far away: two plain slabs a side */
 for(const sd of[-1,1])for(let i=0;i<2;i++){const s0=i/2,s1=(i+1)/2,y0=f(s0),y1=f(s1),z0=s0*hd,z1=s1*hd;see(b.add(slab(w+over*2,.16,Math.hypot(z1-z0,y1-y0)*1.05,0,1),lit(col,.04-i*.06),{p:[x,y-.1+(y0+y1)/2,z+sd*(z0+z1)/2],r:[sd*Math.atan2(y0-y1,z1-z0),0,0]}),12,1)}
 for(let j=0;j<n;j++){const u=((j+.5)/n)*2-1;see(b.add((j&&j<n-1?slab:rough)((w+over*2)/n*1.04,.17,.42,.03,j+3),b.v(lit(col,-.18),.08),{p:[x+u*(w/2+over),y+h+.04+sag(u),z]}),3,1)}
 /* the gable ends */
 const sh=new THREE.Shape(),N=7,hw=d/2;sh.moveTo(-hw,0);for(let i=N;i>=0;i--)sh.lineTo(-hw*i/N,(f(i/N*(d/2)/hd))-.2);for(let i=1;i<=N;i++)sh.lineTo(hw*i/N,(f(i/N*(d/2)/hd))-.2);sh.lineTo(hw,0);
 const e=new THREE.ExtrudeGeometry(sh,{depth:w-.08,bevelEnabled:false});e.translate(0,0,-(w-.08)/2);e.rotateY(Math.PI/2);/* its top is as dark as the roof: it shows between the tiles */b.add(e,(px,py,pz,nx,ny)=>ny>.2?lit(col,-.35):lit(fill,-.12+py/h*.1),{p:[x,y-.02,z]});
 for(const sx of[-1,1])for(const sd of[-1,1]){for(let i=0;i<4;i++){const a=i/4,c=(i+1)/4;b.beam([x+sx*(w/2+over*.78),y-.3+f(a),z+sd*a*hd],[x+sx*(w/2+over*.78),y-.3+f(c),z+sd*c*hd],.13,trim,.26)}}
 return{ridge:y+h}}
/* a glowing window in a frame, facing +z, turned by yaw */
export function windowAt(b,x,y,z,yaw,w=.8,h=1,{tier=0,trim='#6a4426',box:bx=1,sh=null,arch=0}={}){const q=new Bag((x*31+y*17+z*7+99)|0);
 q.glow(box(w,h,.06),'#ffc766','#5d7f9c',tier,{p:[0,0,.03]});q.glow(box(w*.8,h*.36,.07),'#ffe6a0','#86a8c0',tier,{p:[0,-h*.2,.045]});
 for(const s of[-1,1]){q.det(box(.12,h+.24,.16),trim,{p:[s*(w/2+.04),0,.06]});q.det(box(w+.34,.13,.2),lit(trim,s*.08),{p:[0,s*(h/2+.06),.07]})}
 q.det(box(.055,h,.1),trim,{p:[0,0,.05]});q.det(box(w,.055,.1),trim,{p:[0,.08,.05]});
 if(arch)q.det(new THREE.CylinderGeometry(w/2+.12,w/2+.12,.16,10,1,false,-Math.PI/2,Math.PI),trim,{p:[0,h/2+.04,.06],r:[-Math.PI/2,0,0]});
 if(sh)for(const s of[-1,1])q.det(rough(w*.46,h+.08,.07,.015,3),sh,{p:[s*(w*.76+.05),0,.07],r:[0,-s*.22,0]});
 if(bx){q.det(box(w+.3,.2,.28),lit(trim,.12),{p:[0,-h/2-.22,.2]});q.det(rough(w+.2,.16,.24,.04,(x*9+z)|0),'#4c9a3c',{p:[0,-h/2-.06,.21]});for(let i=0;i<4;i++){const c=['#f078c0','#ffd94d','#e85040','#b090e8','#fff3b0'][(q.r()*5)|0];q.det(new THREE.OctahedronGeometry(.115,0),c,{p:[(i-1.5)*(w+.1)/4+q.R(-.04,.04),-h/2+.08+q.R(0,.06),.24]})}}
 b.put(q,x,y,z,yaw,0)}
export function doorAt(b,x,y,z,yaw,{w=1.05,h=2.05,col='#3a7a8a',trim='#6a4426',tier=0,lamp=1,leaf=''}={}){const q=new Bag((x*13+z*5+77)|0),L=g=>leaf?key(g,leaf,-1,0):g;
 /* leaf: its name. The door itself is gone while Place.show(leaf) is on, and a warm room shows: then life-things.js draws one that swings */
 if(leaf)key(q.glow(box(w,h+.1,.04),'#ffb050','#e0a060',-1,{p:[0,h/2+.05,.0]}),leaf);if(leaf)key(q.glow(box(w*.62,h*.5,.05),'#ffd890','#f0c080',-1,{p:[0,h*.62,.0]}),leaf);
 for(let i=0;i<5;i++)L(q.det(rough(w/5*.97,h+(i===2?.22:i===1||i===3?.17:0),.1,.008,i+1),q.v(col,.07),{p:[(i-2)*w/5,h/2+(i===2?.11:i===1||i===3?.085:0),.06]}));
 for(const s of[-1,1])q.det(rough(.19,h+.1,.26,.02,s+5),trim,{p:[s*(w/2+.09),h/2,.08]});
 q.det(box(w+.46,.22,.3),lit(trim,-.1),{p:[0,h+.24,.08]});for(const t of[.45,1.5])L(q.det(box(w*.9,.07,.13),'#3a3440',{p:[0,t,.075]}));
 L(q.det(tor(.08,.025,10),'#f0c040',{p:[w*.32,h*.48,.15]}));L(q.glow(cyl(.13,.13,.06,8),'#ffc766','#5d7f9c',tier,{p:[0,h*.76,.1],r:[Math.PI/2,0,0]}));
 q.det(rough(w+.7,.16,.62,.03,9),'#a39a86',{p:[0,.02,.38]});
 if(lamp){const X=w/2+.42;q.det(box(.06,.06,.36),'#2e2a38',{p:[X,h-.02,.18]});q.glow(cyl(.1,.13,.26,6),'#ffd070','#d8c8a0',tier,{p:[X,h-.24,.34]});q.det(cone(.17,.13,6),'#2e2a38',{p:[X,h-.05,.34]});q.lamp(X,h-.24,.4,1.5,'#ffb850',tier,0)}
 b.put(q,x,y,z,yaw,0)}
/* timber framed house, front to +z */
export function house(o){const{w=6,d=5,h=2.7,f=1,wall='#f4e4c0',trim='#6a4426',roof:rc='#c85040',rh=2.4,ridge='x',door=0,doorCol='#3a7a8a',chim=1,jetty=0,seed=1,tier=0,porch=0,shut=null,dormer=0,straw=0,front=1,sink=1.6,hi=-1,id=''}=o,b=new Bag(seed),room=(k,i)=>hi<0?tier:roomOf(hi,k*6+i);
 b.add(box(w+.24,.55+sink,d+.24),(x,y)=>lit('#8f8878',-.05+(y>0?.06:-.1)),{p:[0,.2-sink/2,0]});
 for(const s of[-1,1])for(let i=0,n=Math.round(w/.85);i<n;i++)see(b.stone(w/n*.96,.5,.22,'#a39a86',[(i+.5-n/2)*w/n,.24,s*(d/2+.1)]),3,1);
 for(const s of[-1,1])for(let i=0,n=Math.round(d/.85);i<n;i++)see(b.stone(.22,.5,d/n*.96,'#a39a86',[s*(w/2+.1),.24,(i+.5-n/2)*d/n]),3,1);
 let y=.46,W=w,D=d;
 for(let k=0;k<f;k++){if(k&&jetty){W+=jetty*2;D+=jetty*2;for(let i=-2;i<=2;i++)b.beam([i*w/4.6,y-.42,d/2-.05],[i*w/4.6,y,D/2-.02],.14,trim)}
  const c=Array.isArray(wall)?wall[k%wall.length]:wall;b.add(new THREE.BoxGeometry(W,h,D,1,2,1),(x,py)=>lit(c,py<-.1?-.13:py>.1?-.02:.05),{p:[0,y+h/2,0]});
  const t=.17;for(const sx of[-1,1])for(const sz of[-1,1])see(b.add(rough(t*1.35,h,t*1.35,.02,seed+sx+sz*2+5),b.v(trim),{p:[sx*W/2,y+h/2,sz*D/2]}),0,1);
  for(const yy of[y+.07,y+h-.07])for(const s of[-1,1]){see(b.add(box(W+.1,t*1.1,t),b.v(trim,.07),{p:[0,yy,s*(D/2+.01)]}),0,1);see(b.add(box(t,t*1.1,D+.1),b.v(trim,.07),{p:[s*(W/2+.01),yy,0]}),0,1)}
  /* braces and studs */
  for(const s of[-1,1]){const zf=s*(D/2+.015);for(const e of[-1,1])b.beam([e*(W/2-.1),y+h*.42,zf],[e*(W/2-.75),y+h-.1,zf],.1,b.v(trim),.13,1);
   const xf=s*(W/2+.015);for(const e of[-1,1])b.beam([xf,y+.1,e*(D/2-.95)],[xf,y+h*.7,e*(D/2-.1)],.13,b.v(trim),.1,1)}
  /* windows */
  const wo={trim,sh:shut},yw=y+h*.55;
  if(k===0){if(front)doorAt(b,door,y-.3,D/2,0,{col:doorCol,trim:lit(trim,-.15),tier:room(3,1),leaf:hi<0?'':'door'+hi});for(const x of[-W*.3,W*.3])if(!front||Math.abs(x-door)>1.35)windowAt(b,x,yw,D/2,0,.9,1.05,{...wo,tier:room(k,x<0?0:1)})}
  else{const n=W>5.6?3:2;for(let i=0;i<n;i++)windowAt(b,(i-(n-1)/2)*W/(n+.15),yw,D/2,0,.78,1.02,{...wo,tier:room(k,i)})}
  for(const s of[-1,1])windowAt(b,s*W/2,yw,D>4.4?-D*.18:0,s*Math.PI/2,.8,1,{...wo,tier:room(k,s<0?3:4)});
  windowAt(b,k?W*.22:-W*.22,yw,-D/2,Math.PI,.8,1,{...wo,box:0,tier:room(k,5)});y+=h}
 const top=y;
 if(ridge==='x')roof(b,{w:W,d:D,h:rh,y,col:rc,trim,straw,rows:5});else{const q=new Bag(seed+3);roof(q,{w:D,d:W,h:rh,y:0,col:rc,trim,straw,rows:5});windowAt(q,D/2+.02,rh*.34,0,Math.PI/2,.62,.7,{tier:room(3,0),trim,box:0,arch:1});b.put(q,0,y,0,-Math.PI/2,0)}
 if(dormer){const q=new Bag(seed+8);q.add(box(1.3,1.15,1.5),wall.length&&Array.isArray(wall)?wall[0]:wall,{p:[0,.55,-.4]});windowAt(q,0,.6,.35,0,.62,.66,{tier:room(3,0),trim,box:0});const r=new Bag(4);roof(r,{w:1.6,d:1.3,h:.75,y:0,over:.2,col:rc,trim,rows:3});q.put(r,0,1.12,-.4,Math.PI/2,0);b.put(q,ridge==='x'?dormer*W*.2:0,top+rh*.12,ridge==='x'?D*.32:D*.3,0,0)}
 if(chim){const cx=W*.32*(seed%2?1:-1),cz=ridge==='x'?-D*.16:-D*.3,cy=top+rh+.35;for(let i=0;i<7;i++){const s=i===6?1.02:.8;b.stone(s,.5,s,'#a08c80',[cx,cy-2.7+i*.47,cz],i*.07,.035)}see(b.add(box(.78,3.2,.78),'#94827a',{p:[cx,cy-1.4,cz]}),8,1);b.add(cyl(.17,.22,.4,7),'#b06a3a',{p:[cx,cy+.45,cz]});b.smoke.push([cx,cy+.7,cz,.62,id])}
 if(porch){const pd=porch,pw=W+.2;b.add(box(pw,.3+sink,pd),(x,py)=>lit('#a87948',py>0?.02:-.25),{p:[0,.02-sink/2,D/2+pd/2+.1]});for(let i=0;i<Math.round(pw/.5);i++)b.det(box(.47,.05,pd),b.v('#b88a56',.12),{p:[-pw/2+.25+i*.5,.19,D/2+pd/2+.12]});
  for(let i=0;i<4;i++){const x=(i/3-.5)*(pw-.3);b.add(rough(.18,2.35,.18,.02,i+2),b.v(trim),{p:[x,1.3,D/2+pd]});if(i!==1)b.beam([x,.9,D/2+pd],[(Math.min(3,i+1)/3-.5)*(pw-.3),.9,D/2+pd],.09,trim)}
  b.beam([-pw/2,2.5,D/2+pd],[pw/2,2.5,D/2+pd],.2,trim);const n=Math.round(pw/.62);/* it makes way when the camera is in it */for(let j=0;j<3;j++)for(let i=0;i<n;i++)hang(b.add(rough(pw/n*1.02,.09,(pd-.1)/2.4*1.15,.02,i*3+j),b.v(rc,.15),{p:[(i+.5-n/2)*pw/n,3.06-j*.19,D/2+.2+j*(pd-.1)/2.4],r:[.19,0,0]}),0)}
 b.top=top+rh;return b}
/* a thin line from a to c, six triangles */
export function cord(b,a,c,r,col){V.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);const l=V.length();Q.setFromUnitVectors(UP,V.divideScalar(l));const g=part(new THREE.CylinderGeometry(r,r,l,3,1,true),col);g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2),Q,new THREE.Vector3(1,1,1)));b.d.push(g);return g}
/* a string of little lanterns that sags between two points. It swings a little, and is not drawn within 2.6 m of the camera */
export function string(b,a,c,{n=9,sag=.9,tier=0,cols=['#ffd070','#ff9a50','#ffe6a0','#ff7a6a','#8fe0c0'],s=1}={}){let px=a[0],py=a[1],pz=a[2];
 for(let i=1;i<=n;i++){const k=i/n,x=a[0]+(c[0]-a[0])*k,z=a[2]+(c[2]-a[2])*k,y=a[1]+(c[1]-a[1])*k-Math.sin(k*Math.PI)*sag;hang(see(cord(b,[px,py,pz],[x,y,z],.02,'#3a3040'),3),0);if(i<n){const cc=cols[(i+tier)%cols.length];for(const far of[0,1])hang(see(b.glow(far?blob(.165*s,1):ball(.15*s,0),cc,mix(cc,'#6a6070',.62),tier,{p:[x,y-.2*s,z],s:[1,1.25,1]}),far?6:1),.09,i*.31);hang(see(b.det(new THREE.CylinderGeometry(.05,.09,.08,4,1,true),'#3a3040',{p:[x,y-.03,z]}),1),.09,i*.31);b.lamp(x,y-.2*s,z,.95*s,cc,tier)}px=x;py=y;pz=z}}
/* a lamp post, the kind on every street */
export function lampPost(b,x,z,y,{h=3.1,tier=0,arm=0,pool=4.2}={}){const q=new Bag(((x*7+z*3)|0)+500);q.add(cyl(.2,.3,.42,8),'#8c8678',{p:[0,.2,0]});q.add(cyl(.055,.09,h,7),'#3c3648',{p:[0,h/2,0]});see(q.add(new THREE.TorusGeometry(.1,.035,5,8),'#5a5068',{p:[0,h*.72,0],r:[Math.PI/2,0,0]}),1);
 q.glow(cyl(.2,.14,.42,6),'#ffd880','#e0d0a8',tier,{p:[0,h+.16,0]});for(let i=0;i<6;i++){const a=i/6*6.283;q.det(box(.03,.46,.03),'#3c3648',{p:[Math.sin(a)*.18,h+.16,Math.cos(a)*.18]})}q.add(cone(.33,.26,6),'#4a4258',{p:[0,h+.5,0]});q.add(blob(.055,1),'#f0c040',{p:[0,h+.68,0]});q.add(cyl(.24,.18,.07,6),'#3c3648',{p:[0,h-.07,0]});
 q.lamp(0,h+.16,0,3,'#ffc060',tier,pool);for(const g of q.m)see(g,0,g.userData.ns||2);b.put(q,x,y,z,arm,0)}
export const still=b=>{for(const g of b.m)if(!g.userData.ns)g.userData.ns=2;return b};/* throws no shadow on phones */
export function bush(b,x,y,z,s=1,c='#4c9a3c',fl=null){for(let i=0;i<4;i++){const a=i*1.7+x,r=i?.34*s:0;see(b.add(i?blob((.44-i*.04)*s):ball(.42*s,1),(px,py)=>lit(c,py*.35/s),{p:[x+Math.sin(a)*r,y+.3*s+(i===0?.16*s:0),z+Math.cos(a)*r]}),0,2)}if(fl)for(let i=0;i<6;i++){const a=i*1.05+z;b.det(new THREE.OctahedronGeometry(.09*s,0),fl,{p:[x+Math.sin(a)*.52*s,y+(.35+(i%3)*.17)*s,z+Math.cos(a)*.52*s]})}}
export function flower(b,x,y,z,c,h=.4){b.det(new THREE.CylinderGeometry(.02,.03,h,3,1,true),'#3f8a38',{p:[x,y+h/2,z]});b.det(new THREE.OctahedronGeometry(.13,0),c,{p:[x,y+h,z],s:[1,.55,1]});b.det(new THREE.OctahedronGeometry(.06,0),'#fff3b0',{p:[x,y+h+.05,z]})}
export function barrel(b,x,y,z,s=1,c='#9a6a3c'){b.add(cyl(.3*s,.3*s,.8*s,8),(px,py)=>lit(c,py>0?.06:-.1),{p:[x,y+.4*s,z]});b.add(new THREE.CylinderGeometry(.35*s,.35*s,.42*s,8,1,true),lit(c,.04),{p:[x,y+.4*s,z]});for(const k of[.2,.6])b.det(new THREE.CylinderGeometry(.352*s,.352*s,.06*s,8,1,true),'#4a4454',{p:[x,y+k*s,z]})}
export function crate(b,x,y,z,s=.6,ry=0,c='#b08450'){b.add(box(s,s,s),lit(c,-.12),{p:[x,y+s/2,z],r:[0,ry,0]});const q=new Bag(3);for(const e of[-1,1])for(const f of[-1,1]){q.det(box(.09*s*1.6,s*1.04,.09*s*1.6),c,{p:[e*s/2,s/2,f*s/2]});q.det(box(s,.13*s,.06),c,{p:[0,s/2+e*s*.44,f*(s/2+.01)]});q.det(box(.06,.13*s,s),c,{p:[f*(s/2+.01),s/2+e*s*.44,0]})}b.put(q,x,y,z,ry,0)}
