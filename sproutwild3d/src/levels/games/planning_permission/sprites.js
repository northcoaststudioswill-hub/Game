/* PLANNING PERMISSION: everything flat. People, trees, bits of card, puffs, pen strokes: one drawing call for all of them, one for their shadows.
   sp.begin(); sp.put(tile,x,y,z,w,h,rot,mode,aux); sp.end().  mode 0 stands up like a paper doll (from its feet), 1 faces you, 2 lies on the mat, 3 tumbles */
import {THREE} from '../../../core/kit.js';import {minMat} from './houses.js';
const V=`attribute vec4 iP;attribute vec4 iS;attribute vec4 iU;varying vec2 vT;varying float vA;void main(){vec2 q=position.xy;vec3 w;float c=cos(iP.w),s=sin(iP.w),m=iS.z;vec3 R=vec3(1.,0.,0.),U=vec3(0.,.906,-.423);
 if(m<.5){q=vec2(q.x*abs(iS.x),(q.y+.5)*iS.y);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);
 #ifdef SHADE
 U=vec3(0.,1.,0.);
 #endif
 }else if(m<1.5){q*=vec2(abs(iS.x),iS.y);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);}
 else if(m<2.5){q*=vec2(abs(iS.x),iS.y);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);U=vec3(0.,0.,-1.);}
 else{q*=vec2(abs(iS.x),iS.y);float a=iS.w,k=cos(a);U=vec3(s*k,sin(a),-c*k);R=vec3(c,0.,s);}
 w=iP.xyz+R*q.x+U*q.y;
 #ifdef SHADE
 if(m>.5&&m<2.5)w=vec3(0.,-99.,0.);else w=vec3(w.x+w.y*.52,.02,w.z+w.y*.30);
 #endif
 vT=iU.xy+vec2(iS.x<0.?1.-uv.x:uv.x,uv.y)*iU.zw;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
export function createSprites(art,keep,max=640){const g=keep(new THREE.InstancedBufferGeometry()),b=new THREE.PlaneGeometry(1,1);g.setIndex(b.index);g.setAttribute('position',b.attributes.position);g.setAttribute('uv',b.attributes.uv);const A=['iP','iS','iU'].map(k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a}),[P,S,U]=A;let n=0;const cut=.45;
 const m=keep(new THREE.ShaderMaterial({uniforms:{map:{value:art.tex}},vertexShader:V,side:THREE.DoubleSide,fragmentShader:`uniform sampler2D map;varying vec2 vT;void main(){vec4 c=texture2D(map,vT);if(c.a<${cut})discard;gl_FragColor=vec4(c.rgb,1.);
 #include <colorspace_fragment>
 }`})),sm=minMat('#define SHADE\n'+V,keep,{map:{value:art.tex}});sm.fragmentShader=sm.fragmentShader.replace('void main(){','uniform sampler2D map;varying vec2 vT;void main(){if(texture2D(map,vT).a<.45)discard;');
 const mesh=new THREE.Mesh(g,m),shade=new THREE.Mesh(g,sm);mesh.frustumCulled=shade.frustumCulled=false;shade.renderOrder=2;mesh.renderOrder=4;const group=new THREE.Group();group.add(shade,mesh);
 return{group,begin(){n=0},put(t,x,y,z,w,h,rot=0,mode=1,aux=0){if(n>=max)return;const u=typeof t==='string'?art.at(t):t;P.setXYZW(n,x,y,z,rot);S.setXYZW(n,w,h,mode,aux);U.setXYZW(n,u[0],u[1],u[2],u[3]);n++},end(){g.instanceCount=n;for(const a of A)a.needsUpdate=true}}}
