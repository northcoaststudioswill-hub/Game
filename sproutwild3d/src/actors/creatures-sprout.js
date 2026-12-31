/* SPROUTS: palm-sized plant folk. One instanced mesh per kind (at most 6 draw calls for any number of them), all motion in the
   vertex shader. The stem grows a leaf, then a bud, then a flower (setStage 0..2). You move `root`; the instance follows it. */
import {THREE,toon,clamp,damp} from '../core/kit.js';import {TYPES} from '../core/data.js';
import {ell,capsule,rbox,lathe,sculpt,col,mix,tube,blade,orb,place,flame} from './creatures-geo.js';
/* part codes: 0 body 1 footL 2 footR 3 armL 4 armR 5 eye 10 leaf 11 bud 12 flower 13 stem 14 tip that flickers */
const VH=`attribute vec4 aPart;attribute vec4 iA,iB,iC;uniform float uT;
mat3 rX(float a){float s=sin(a),c=cos(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 rZ(float a){float s=sin(a),c=cos(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
/* iA: walk phase, move 0..1, arms up, squash. iB: stage, blink, lean, seed. iC: hop, cheer sway, grow, and last: above 0 rolled into a ball, below 0 glowing gold */
varying float vGo;
vec3 sprout(vec3 p){float k=aPart.x;vec3 o=aPart.yzw;float T=uT+iB.w*7.;
 if(k>9.5&&k<12.5&&abs(k-10.-iB.x)>.5)return vec3(0.,.24,0.);
 float s=sin(iA.x),mv=iA.y,tk=max(0.,iC.w);vGo=max(0.,-iC.w);
 if(k>.5&&k<2.5){float f=k<1.5?1.:-1.;float a=s*f;p.z+=a*.045*mv;p.y+=max(0.,cos(iA.x)*f)*.035*mv;p.y+=iC.x*.92+.05*tk;p.x*=1.-.3*tk;p.z*=1.-.45*tk;return p;}
 if(k>2.5&&k<4.5){float f=k<3.5?1.:-1.;p=rZ(f*(iA.z*2.1+.12*sin(T*3.)))*(rX(-s*f*mv*.9-1.5*tk)*(p-o))+o;}
 if(k>4.5&&k<5.5)p.y=o.y+(p.y-o.y)*(1.-.92*iB.y);
 if(k>13.5){float w=max(0.,p.y-o.y);p.x+=w*.35*sin(T*9.+p.y*20.);p.z+=w*.3*cos(T*7.7);}
 if(k>9.5&&k<13.5||k>13.5){float w=max(0.,p.y-.22);p.x+=w*(.18*sin(T*2.2)+.35*iC.y);p.z-=w*(iB.z*1.1-.12*sin(T*1.7));p.y+=w*iC.x*.25;p.z-=w*1.1*tk;p.y-=w*.8*tk;if(k<12.5&&k>9.5){vec3 q=vec3(0.,.315,0.);p=q+(p-q)*iC.z;}}
 float S=1.+iA.w;p.y*=S;p.xz/=sqrt(S);
 p=rX(iB.z)*p;p=rZ(iC.y*.22+s*mv*.10)*p;p.y+=abs(cos(iA.x))*.022*mv+iC.x;return p;}`;
const make1=t=>{const T=TYPES[t],b=col(T.c),d=col(T.d),l=col(T.l),I=[],pos=[],nor=[],cl=[],part=[],push=(g,c,k,o=[0,0,0])=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,b0=pos.length/3,key=new Map();for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),id=[x,y,z,n.getX(i),n.getY(i)].map(v=>Math.round(v*3000)).join();let j=key.get(id);if(j===undefined){j=pos.length/3;key.set(id,j);pos.push(x,y,z);nor.push(n.getX(i),n.getY(i),n.getZ(i));const q=typeof c==='function'?c(x,y,z):c;cl.push(...(typeof q==='string'?col(q):q));part.push(k,...o)}I.push(j)}};
 const P=(s,c=b,k=.03)=>Object.assign(s,{b:0,c,k}),skin=(prims,tris,paints=[])=>{const m=sculpt({prims,paints,tris,shade:.3,cols:.012}),b0=pos.length/3;pos.push(...m.pos);nor.push(...m.nor);cl.push(...m.col);for(let i=0;i<m.pos.length/3;i++)part.push(0,0,0,0);for(const i of m.idx)I.push(i+b0)};
 const belly=(r=.07)=>{const e=ell([0,.10,.09],[r,.055,.06]);return{f:e.d,c:mix(b,l,.75)}},hi=(x,y,z)=>mix(b,l,clamp((y-.12)*3.2,0,.55));
 let ey=.15,ez=.09,ex=.04,arm=true,fc=mix(d,'#201020',.25);
 if(t===0){skin([P(lathe([0,0,0],[[.05,.02],[.092,.055],[.105,.10],[.09,.155],[.055,.205],[.02,.235]]),(x,y)=>mix(b,'#ffd24a',clamp((y-.13)*6,0,.8)),.001)],150,[belly()]);push(flame(.12,.034,{n:3,s:5}),(x,y)=>mix('#ffd24a','#ff7a28',y*9),14,[0,.2,0]);pos.length&&shift(pos,part,14,.195,-.02);for(const s of[1,-1])push(place(flame(.075,.022,{n:2,s:4}),{p:[s*.075,.12,-.03],r:[-.5,0,-s*.7]}),(x,y)=>mix('#ffc040','#ff7a28',(y-.12)*12),14,[0,.13,0]);ez=.088}
 else if(t===1){skin([P(rbox([0,.115,0],[.098,.092,.085],.03),(x,y)=>mix(b,l,y>.17?.5:0),.001),P(rbox([.045,.19,-.02],[.05,.035,.05],.018,[0,.3,.12]),mix(b,l,.3),.008)],160,[belly(.06)]);ez=.084;ex=.043;ey=.145}
 else if(t===2){skin([P(lathe([0,0,0],[[.04,.02],[.09,.045],[.108,.09],[.098,.135],[.065,.185],[.03,.232],[.008,.262]]),hi,.001)],160,[belly(.075)]);push(place(new THREE.IcosahedronGeometry(.016,0),{p:[-.05,.185,.045],s:[.7,1.5,.5]}),'#ffffff',0)}
 else if(t===3){skin([P(ell([0,.115,0],[.092,.10,.085]),hi,.001)],150,[{f:(x,y,z)=>Math.abs(y-.095+.012*Math.sin(Math.atan2(x,z)*6))-.011+(z>.03?1:0),c:mix(d,'#3a3020',.3)},belly(.055)]);for(const s of[1,-1])for(const[r,L]of[[-.5,.15],[-1.05,.11]])push(place(blade(L,.07,{n:2,tip:.2,curl:.1}),{p:[s*.05,.15,-.07],r:[-.5,0,s*r]}),(x,y)=>mix('#fff8c0','#ffffff',.5),s>0?3:4,[s*.05,.15,-.07]);ez=.082}
 else if(t===4){skin([P(ell([0,.11,0],[.09,.095,.083]),hi,.001),P(capsule([0,.17,0],[0,.215,0],.05,.02),hi,.04)],150,[belly(.062)]);for(const s of[1,-1])push(place(blade(.13,.075,{n:3,curl:.5}),{p:[s*.075,.11,0],r:[.0,s*.3,-s*1.35]}),(x,y)=>mix(b,l,clamp(Math.abs(x)*5-.2,0,1)),s>0?3:4,[s*.075,.11,0]);arm=false;ez=.082}
 else{skin([P(ell([0,.115,0],[.096,.095,.086]),hi,.001),...[0,1,2,3,4].map(i=>P(capsule([0,.115,0],[Math.sin(i*1.2566)*.09,.115+Math.cos(i*1.2566)*.095,0],.04,.024),hi,.045))],220,[belly(.055)]);for(const[x,y,z]of[[.06,.175,.055],[-.07,.13,-.05],[.03,.12,-.085],[-.05,.185,.045]])push(place(new THREE.OctahedronGeometry(.016,0),{p:[x,y,z]}),'#fff4b0',0);ez=.082;ex=.038}
 /* feet, arms, eyes with a glint */
 for(const s of[1,-1]){const k=s>0;push(place(orb(.03,0),{p:[s*.043,.018,.012],s:[1,.75,1.4]}),mix(b,d,.55),k?1:2);if(arm)push(place(orb(.024,0),{p:[s*.112,.10,.01],s:[1.5,.8,.9],r:[0,0,-s*.6]}),mix(b,d,t===1?.4:.15),k?3:4,[s*.09,.11,0]);
  push(place(new THREE.SphereGeometry(.0168,7,4),{p:[s*ex,ey,ez],s:[1,1.35,.55]}),'#1a1020',5,[s*ex,ey,ez]);push(place(new THREE.OctahedronGeometry(.0062,0),{p:[s*ex-.005,ey+.009,ez+.0095]}),'#ffffff',5,[s*ex,ey,ez])}
 /* the stem and what it carries */
 const y0=t===0?.2:t===2?.235:.2;push(tube([[0,y0-.015,-.005],[.006,.275,-.012],[0,.32,-.005]],[.011,.008,.008],4,2),'#3a8a34',13);const lf=['#4aa83c','#98e068'];
 const L=(k,s,len)=>push(place(blade(len,len*.62,{n:3,curl:.8}),{p:[0,.315,-.005],r:[0,s*.25,-s*1.0]}),(x,y)=>mix(lf[0],lf[1],clamp(Math.abs(x)*9+.2,0,1)),k);
 L(10,1,.125);L(11,-1,.075);const pc=['#ff9a4a','#e8ecf6','#a8dcff','#fff07a','#fff6fa','#ff9ad8'][t];push(place(lathe3(.033,.075),{p:[0,.315,-.005]}),(x,y)=>mix(lf[0],pc,clamp((y-.33)*40,0,1)),11);
 for(let i=0;i<5;i++)push(place(blade(.07,.062,{n:2,curl:.6,tip:.1,base:.5}),{p:[0,.325,-.005],r:[1.0,0,0],turn:i*1.2566}),(x,y,z)=>mix('#ffffff',pc,clamp(Math.hypot(x,z)*22,0,1)),12);push(place(orb(.019,0),{p:[0,.336,-.005],s:[1,.8,1]}),t===3?'#ff9a3a':'#ffd24a',12);
 const g=new THREE.InstancedBufferGeometry(),f=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',f(pos,3));g.setAttribute('normal',f(nor,3));g.setAttribute('color',f(cl,3));g.setAttribute('aPart',f(part,4));g.setIndex(I);return g};
function shift(pos,part,k,dy,dz){for(let i=0;i<part.length;i+=4)if(part[i]===k&&pos[i/4*3+1]<.2){pos[i/4*3+1]+=dy;pos[i/4*3+2]+=dz}}
const lathe3=(r,h)=>new THREE.LatheGeometry([[.004,0],[r*.8,h*.22],[r,h*.45],[r*.6,h*.8],[.002,h]].map(p=>new THREE.Vector2(...p)),6);
export function createSproutKind(G,clock){
 const kinds=[],U={uT:{value:0}},live=[],_h=new THREE.Matrix4().makeScale(0,0,0);let mat,dep;
 const patch=m=>{m.onBeforeCompile=s=>{s.uniforms.uT=U.uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VH).replace('#include <begin_vertex>','vec3 transformed=sprout(position);');if(m.isMeshToonMaterial)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGo;').replace('#include <emissivemap_fragment>','{float nv=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=diffuseColor.rgb*(.10+.45*pow(1.-nv,2.5));totalEmissiveRadiance+=vec3(1.,.70,.20)*vGo*(.42+.75*pow(1.-nv,2.));}')};m.customProgramCacheKey=()=>'sprout'+m.type;return m};
 function kind(t){if(kinds[t])return kinds[t];mat=mat||patch(toon());dep=dep||patch(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}));const K={g:make1(t),n:0,list:[],m:null,cap:0};kinds[t]=K;grow(K,16);return K}
 function grow(K,cap){if(K.m){K.m.removeFromParent();K.m.dispose()}const g=K.g,A=()=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);a.setUsage(THREE.DynamicDrawUsage);return a};K.a=A();K.b=A();K.c=A();g.dispose();g.setAttribute('iA',K.a);g.setAttribute('iB',K.b);g.setAttribute('iC',K.c);
  const m=K.m=new THREE.InstancedMesh(g,mat,cap);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.customDepthMaterial=dep;m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;m.name='sprouts';K.cap=cap;m.count=0;
  /* copy every sprout's place just before the scene is drawn, whoever moved it */
  m.updateMatrixWorld=function(){U.uT.value=clock();const L=K.list;let n=0;for(let i=0;i<L.length;i++){const s=L[i];let v=s.root,vis=!!v.parent;while(v&&vis){if(!v.visible)vis=false;v=v.parent}if(!vis)continue;s.root.updateWorldMatrix(true,false);m.instanceMatrix.array.set(s.root.matrixWorld.elements,n*16);K.a.array.set(s.A,n*4);K.b.array.set(s.B,n*4);K.c.array.set(s.C,n*4);n++}m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=K.a.needsUpdate=K.b.needsUpdate=K.c.needsUpdate=true};
  G.scene.add(m)}
 const CT={held:1e9,hug:1e9,throw:.7,cheer:1.1,carry:1e9,pluck:.8,hurt:.4};
 function make(t=0,o={}){t=clamp(t|0,0,5);const K=kind(t),root=new THREE.Group();(o.parent||G.scene).add(root);let sp=0,mv=0,ph=Math.random()*6,clip=null,ct=0,bl=1+Math.random()*4,arm=0,sq=0,hop=0,lean=0,sway=0,carry=false,held=0,tuck=0,glow=0,glowT=0,wantTuck=false,gr=1,air=false,stage=2,tt=Math.random()*9;
  const s={type:t,root,height:.42,radius:.13,A:new Float32Array(4),B:new Float32Array(4),C:new Float32Array(4),stage:2,
   setMove(v,q){sp=v||0;air=!!(q&&q.air)},setStage(k){k=clamp(k|0,0,2);if(k!==stage){stage=s.stage=k;gr=.15}},
   play(n){if(n==='carry'){carry=true;return 0}if(!n||n==='idle'){carry=false;clip=null;return 0}carry=n==='throw'||n==='pluck'?false:carry;clip=n;ct=0;return CT[n]||.6},
   /* rolled into a ball (in flight); a gold glow 0..1 (held close to a buddy that is nearly light) */
   setTuck(on){wantTuck=!!on},setGlow(k){glowT=clamp(k||0,0,1)},
   update(dt){dt=Math.min(dt||0,.05);tt+=dt;mv=damp(mv,Math.min(1,sp/.8),10,dt);if(mv<.02&&!sp)mv=0;ph+=dt*(sp>0?5+Math.min(sp,7)*2.6:0);let A=carry?1:0,Q=.02*Math.sin(tt*3),H=0,L=mv*Math.min(.32,.05+sp*.05),W=0,shut=0;tuck=damp(tuck,wantTuck?1:0,wantTuck?34:16,dt);glow=damp(glow,glowT,12,dt);held=damp(held,clip==='held'?1:0,14,dt);if(held>.02)ph+=dt*17*held;
    if(air){A=1;L=.5;Q=.12}
    if(clip){ct+=dt;const u=ct/CT[clip];if(u>=1)clip=null;else if(clip==='held'){/* it cannot wait: legs going, arms out, wobbling all over */A=.55+.35*Math.sin(tt*7);Q=.09*Math.sin(tt*15);W=.75*Math.sin(tt*8.3)}else if(clip==='hug'){A=.5;L=.42;Q=.05+.05*Math.sin(tt*5);W=.12*Math.sin(tt*2.6);shut=1}else if(clip==='cheer'){const h=Math.abs(Math.sin(u*Math.PI*3));H=.13*h;Q=.16*h-.10*(1-h);A=1;W=Math.sin(u*Math.PI*6)}else if(clip==='throw'){Q=u<.2?-.3*u*5:.25*(1-u);A=1;L=.6*Math.min(1,u*4);W=0}else if(clip==='pluck'){Q=u<.4?.35*Math.sin(u/.4*1.57):-.22*Math.sin((u-.4)/.6*Math.PI);H=.16*Math.max(0,Math.sin(Math.min(1,Math.max(0,(u-.3)/.45))*Math.PI));A=1;W=.8*Math.sin(u*20)*(1-u)}else if(clip==='hurt'){Q=-.2*Math.sin(u*Math.PI);W=Math.sin(u*30)}}
    arm=damp(arm,A,16,dt);sq=damp(sq,Q,24,dt);hop=damp(hop,H,30,dt);lean=damp(lean,L,12,dt);sway=damp(sway,W,20,dt);gr=damp(gr,1,6,dt);bl-=dt;const bk=bl<.14?1:0;if(bl<0)bl=1.5+Math.random()*4;
    const a=s.A,b=s.B,c=s.C;a[0]=ph;a[1]=Math.max(mv,held*.95);a[2]=arm;a[3]=sq;b[0]=stage;b[1]=Math.max(bk,shut);b[2]=lean;c[0]=hop;c[1]=sway;c[2]=gr*(1+.35*Math.sin(Math.min(1,gr)*Math.PI));c[3]=tuck>.02?tuck:-glow},
   dispose(){const i=K.list.indexOf(s);if(i>=0)K.list.splice(i,1);root.removeFromParent()}};
  s.B[3]=Math.random();s.B[0]=2;s.C[2]=1;s.A[0]=ph;K.list.push(s);if(K.list.length>K.cap)grow(K,K.cap*2);return s}
 return{make,kinds,tris:t=>kind(t).g.index.count/3}}
