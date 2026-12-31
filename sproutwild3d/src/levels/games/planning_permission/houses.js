/* PLANNING PERMISSION, the cardboard: every house is one glued box that can fold flat along its edges, all in one drawing call, with one hard shadow each.
   createHouses(T,art) -> {group,U,update(dt,S,view),hop(x,z,r,p),fold...}. What is true is in rules.js; this only leans, shakes and falls over. */
import {THREE,clamp,rng} from '../../../core/kit.js';
const SUN=[.52,.30];                                   /* a shadow is this much of its height long, to the right and to the front */
export const SHADOW='#8f98a0';
/* unit box with a roof: aH = share of the wall height, aR = share of the roof height, face 0 wall front 1 wall side 2 roof 3 underneath */
function boxGeo(){const P=[],Uv=[],D=[],q=(v,uv,face,sh)=>{for(const i of[0,1,2,0,2,3]){const a=v[i];P.push(a[0],a[1],a[2]);Uv.push(uv[i][0],uv[i][1]);D.push(a[3],face,sh)}},t=(v,uv,face,sh)=>{for(const i of[0,1,2]){const a=v[i];P.push(a[0],a[1],a[2]);Uv.push(uv[i][0],uv[i][1]);D.push(a[3],face,sh)}};const F=[[0,0],[1,0],[1,1],[0,1]],o=.5,e=.60;
 /* x,y(0|1 wall),z,roof */
 q([[-o,0,o,0],[o,0,o,0],[o,1,o,0],[-o,1,o,0]],F,0,.97);q([[o,0,-o,0],[-o,0,-o,0],[-o,1,-o,0],[o,1,-o,0]],F,0,.80);q([[o,0,o,0],[o,0,-o,0],[o,1,-o,0],[o,1,o,0]],F,1,.80);q([[-o,0,-o,0],[-o,0,o,0],[-o,1,o,0],[-o,1,-o,0]],F,1,.90);
 t([[o,1,o,0],[o,1,-o,0],[o,1,0,1]],[[0,.8],[1,.8],[.5,.98]],1,.80);t([[-o,1,-o,0],[-o,1,o,0],[-o,1,0,1]],[[0,.8],[1,.8],[.5,.98]],1,.90);
 q([[-e,1,e,-.12],[e,1,e,-.12],[e,1,0,1.04],[-e,1,0,1.04]],F,2,1);q([[e,1,-e,-.12],[-e,1,-e,-.12],[-e,1,0,1.04],[e,1,0,1.04]],F,2,.84);
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setAttribute('aD',new THREE.Float32BufferAttribute(D,3));return g}
const VERT=`attribute vec3 aD;attribute vec4 iP;attribute vec4 iS;attribute vec4 iF;attribute vec4 iW;attribute vec4 iX;attribute vec4 iR;varying vec2 vT;varying float vS;varying float vFace;varying float vGlow;varying vec2 vL;
 void main(){vec3 p=position;float h=(p.y*iS.y+aD.x*iS.w)*iX.x;vec2 q=p.xz*vec2(iS.x,iS.z)*iX.y;float c=cos(iP.w),s=sin(iP.w);q=vec2(q.x*c+q.y*s,-q.x*s+q.y*c);
 /* glued card: it folds sideways, the roof goes along */
 float sn=sin(iF.x),cs=cos(iF.x);vec3 w=vec3(iP.x+q.x+iF.y*h*sn,iP.y+iF.w+h*max(cs,0.),iP.z+q.y+iF.z*h*sn);
 #ifdef SHADE
 w=vec3(w.x+w.y*${SUN[0]},.02,w.z+w.y*${SUN[1]});
 #endif
 vT=aD.y<.5?iW.xy+uv*iW.zw:aD.y<1.5?iX.zw+uv*iW.zw*vec2(iS.z>0.&&iW.z>iW.w*1.4?.62:1.,1.):iR.xy+uv*iR.zw;vS=mix(aD.z,1.,abs(sn));vFace=aD.y;vL=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
export const minMat=(vert,keep,u={})=>keep(new THREE.ShaderMaterial({uniforms:u,vertexShader:vert,fragmentShader:`void main(){gl_FragColor=vec4(${new THREE.Color(SHADOW).convertLinearToSRGB().toArray().map(v=>v.toFixed(3)).join(',')},1.);}`,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.MinEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,side:THREE.DoubleSide}));
export function createHouses(T,art,keep){const H=T.H,n=H.length,geo=keep(boxGeo()),A={},mk=(k,s=4)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);A[k]=a;geo.setAttribute(k,a);return a},R=rng(12);
 for(const k of['iP','iS','iF','iW','iX','iR'])mk(k);geo.instanceCount=n;const U={map:{value:art.tex}};
 const m=keep(new THREE.ShaderMaterial({uniforms:U,vertexShader:VERT,side:THREE.DoubleSide,fragmentShader:`uniform sampler2D map;varying vec2 vT;varying float vS;varying float vFace;void main(){vec4 c=texture2D(map,vT);gl_FragColor=vec4(c.rgb*vS,1.);
 #include <colorspace_fragment>
 }`})),mesh=new THREE.Mesh(geo,m),sm=minMat('#define SHADE\n'+VERT,keep),shade=new THREE.Mesh(geo,sm);mesh.frustumCulled=shade.frustumCulled=false;shade.renderOrder=2;mesh.renderOrder=3;const group=new THREE.Group();group.add(shade,mesh);
 const X=H.map((h,i)=>{const a=h.type,co=h.type==='mama'?'roofM':'roof'+(h.roof??(h.q>3?i%4:h.q)),w=a==='mama'?'wM':a==='tower'?'tower':a==='van'?'van':'w'+(R()*5|0),s=a==='mama'?'wM':a==='tower'?'tower':a==='van'?'van':w==='w1'||w==='w4'?'s1':'s0',W=art.at(w),Q=art.at(s),V=art.at(co);A.iW.setXYZW(i,...W);A.iR.setXYZW(i,...V);
  const roof=a==='van'?.06:a==='tower'?.5:a==='castle'?.01:Math.min(h.w,h.d)*(.42+R()*.16);A.iS.setXYZW(i,h.w,h.h,h.d,roof);A.iX.setXYZW(i,1,1,Q[0],Q[1]);
  return{h,th:0,v:0,dx:0,dz:1,y:0,vy:0,s:1,sv:0,lay:.03+i*.0013,flat:false,back:0,tr:0,hide:a==='castle'}});
 const out={group,X,U,
  /* everything within r hops and rattles */
  hop(x,z,r,p){for(const o of X){if(o.flat)continue;const dx=o.h.x-x,dz=o.h.z-z,d=Math.hypot(dx,dz);if(d>r)continue;const k=p*(1-d/r);o.vy=Math.max(o.vy,2+7*k);const l=d||1;o.v+=(2+R()*3)*k*2+(d<r*.62?9*(1-d/r):0);o.dx=dx/l;o.dz=dz/l}},
  /* the moment of the belly: what is under it is flat at once, and the neighbours are pushed aside so that you see it lie there */
  crater(x,z,ux,uz,len,r){for(const o of X){const h=o.h,k=clamp((h.x-x)*ux+(h.z-z)*uz,-len,len),dx=h.x-x-ux*k,dz=h.z-z-uz*k,d=Math.hypot(dx,dz)||1;if(o.flat||h.type==='tower'||h.type==='castle')continue;if(!h.up&&d<r+2){o.dx=dx/d;o.dz=dz/d;o.th=1.42;o.v=2}else if(h.up&&d<r+2.4){o.dx=dx/d;o.dz=dz/d;o.th=1.0*clamp((r+2.4-d)/2.0,0,1);o.v=0}}},
  /* the whole town once more: from the middle outwards */
  rise(t){for(const o of X){o.back=t+.02+Math.hypot(o.h.x,o.h.z)*.034}},
  update(dt,t,S,near){for(let i=0;i<n;i++){const o=X[i],h=o.h;let goal=0,k=170,c=9;const fallen=!h.up&&t>=h.at&&!(o.back&&t>=o.back);
    if(fallen){if(!o.flat){o.flat=true;o.dx=h.fx||0;o.dz=h.fz||0;const l=Math.hypot(o.dx,o.dz);if(l<.01){o.dx=1;o.dz=0}else{o.dx/=l;o.dz/=l}o.v=Math.max(o.v,h.type==='tower'?.2:7);if(near&&near.under&&h.type!=='tower'&&Math.hypot(h.x-near.x,h.z-near.z)<near.under){o.th=1.35;o.v=2}out.onFall&&out.onFall(o)}
     o.v+=(h.type==='tower'?9:75)*dt*(h.type==='tower'?.25+Math.sin(o.th)*1.2:1);o.th+=o.v*dt;if(o.th>=1.5708){if(o.v>3&&h.type!=='tower'&&!o.b){o.v*=-.16;o.b=1}else{o.v=0;o.b=1}if(!o.hit){o.hit=1;out.onFlat&&out.onFlat(o)}o.th=1.5708}o.y=o.vy=0}
    else{if(o.flat){o.flat=false;o.hit=o.b=0;o.v=-15;o.s=.7;out.onRise&&out.onRise(o)}
     /* it leans out of the way of large feet */
     if(near&&near.r>0){const q=near.len?clamp((h.x-near.x)*near.ux+(h.z-near.z)*near.uz,-near.len,near.len):0,dx=h.x-near.x-(near.ux||0)*q,dz=h.z-near.z-(near.uz||0)*q,d=Math.hypot(dx,dz),r=near.r+h.w*.4;if(d<r&&h.type!=='tower'){const l=d||1;goal=Math.min(1.1,(1-d/r)*(near.len?2.6:1.25));o.dx+=(dx/l-o.dx)*Math.min(1,dt*14);o.dz+=(dz/l-o.dz)*Math.min(1,dt*14)}}
     o.v+=((goal-o.th)*k-o.v*c)*dt;o.th=clamp(o.th+o.v*dt,-.9,1.5);o.vy-=34*dt;o.y=Math.max(0,o.y+o.vy*dt);if(o.y===0&&o.vy<0){if(o.vy<-4)o.sv-=2.4;o.vy=0}
     o.sv+=((1-o.s)*260-o.sv*12)*dt;o.s=clamp(o.s+o.sv*dt,.4,1.5)}
    const tr=o.tr>0&&h.up?Math.sin(t*46+i)*.07*o.tr:0,sq=o.flat?1:o.s;o.tr=Math.max(0,o.tr-dt*5);const off=o.hide?-90:0;A.iP.setXYZW(i,h.x,off,h.z,h.rot);A.iF.setXYZW(i,o.th+tr,o.dx,o.dz,o.flat?o.lay+.02*Math.sin(Math.min(1.57,o.th)):o.y);A.iX.setX(i,sq);A.iX.setY(i,1/Math.sqrt(sq))}
   A.iP.needsUpdate=A.iF.needsUpdate=A.iX.needsUpdate=true}};
 return out}
