/* Lamps. Any number can be added; the four nearest are real lights, the rest are soft halos and a pool of light on the ground (one draw call). */
import {THREE,damp} from '../core/kit.js';
export function makeGlows(G,scene,MAXL){const MAX=72,L=[],lights=[];for(let i=0;i<MAXL;i++){const l=new THREE.PointLight('#ffd890',0,12,1.6);l.castShadow=false;l._e=null;l._k=0;lights.push(l);scene.add(l)}
 const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2);g.index=q.index;g.setAttribute('position',q.attributes.position);
 const pa=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4),ca=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4);pa.setUsage(THREE.DynamicDrawUsage);ca.setUsage(THREE.DynamicDrawUsage);const sa=new THREE.InstancedBufferAttribute(new Float32Array(MAX*2),2);sa.setUsage(THREE.DynamicDrawUsage);g.setAttribute('s',sa);g.setAttribute('a',pa);g.setAttribute('c',ca);g.instanceCount=0;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
 vertexShader:`attribute vec4 a,c;attribute vec2 s;varying vec2 u;varying vec4 k;void main(){u=position.xy;k=c;vec3 p=a.xyz;float r=abs(a.w);
  if(a.w<0.){p+=vec3(position.x,position.x*s.x-position.y*s.y,-position.y)*r;vec4 mv=viewMatrix*vec4(p,1.);mv.xyz*=1.-min(.5/max(length(mv.xyz),1.),.1);gl_Position=projectionMatrix*mv;}
  else{vec4 mv=viewMatrix*vec4(p,1.);float d=length(mv.xyz);k.a*=smoothstep(.8,3.5,d)*(1.-smoothstep(170.,300.,d));mv.xy+=position.xy*r*(1.+d*.012);mv.xyz*=1.-min(.6/max(d,1.),.2);gl_Position=projectionMatrix*mv;}}`,
 fragmentShader:`varying vec2 u;varying vec4 k;void main(){float r=min(length(u),1.);float f=1.-r;gl_FragColor=vec4(k.rgb*(f*f*f*.8+f*f*.2)*k.a,1.);
 #include <colorspace_fragment>
 }`}));m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=15;m.visible=false;scene.add(m);
 const P=e=>typeof e.pos==='function'?e.pos():e.pos;let tm=0;const near=[];
 const A={list:L,lights,mesh:m,add(pos,{color='#ffd890',r=7,k=1,y=0,flicker=.06,halo=1,land=0}={}){/* halo 0: light on what is near it, but no soft ball in the air (nothing hangs there). land 1: its pool lies on the land, not on the step or the fountain it stands over */const e={pos,h:halo,land,sx:0,sz:0,c:new THREE.Color(color),r,k,y,fl:flicker,s:Math.random()*9,d:0,on:true,gy:null,gx:1e9,gz:1e9};L.push(e);
   const off=()=>{const i=L.indexOf(e);if(i>=0)L.splice(i,1);e.on=false;for(const l of lights)if(l._e===e)l._e=null};off.remove=off;off.set=o=>{if(o.color)e.c.set(o.color);if(o.r!==undefined)e.r=o.r;if(o.k!==undefined)e.k=o.k};return off},
  update(dt,t,night){const me=G.player&&G.player.pos;if(!me)return;for(const e of L){const p=P(e);e.p=p||null;e.d=p?Math.hypot(p.x-me.x,p.z-me.z):1e9}
   tm-=dt;if(tm<=0){tm=.3;near.length=0;for(const e of L)if(e.p&&e.k>.01&&e.d<e.r*2+26)near.push(e);near.sort((a,b)=>a.d-b.d);near.length=Math.min(near.length,lights.length)}
   const I=.06+.94*night;
   for(const l of lights)if(l._e&&!near.includes(l._e)||!l._e){l._k=damp(l._k,0,7,dt);if(l._k<.03){l._k=0;l._e=null;for(const e of near)if(!lights.some(o=>o._e===e)){l._e=e;break}}}else l._k=damp(l._k,1,5,dt);
   for(const l of lights){const e=l._e;if(!e||!e.p){l.intensity=0;continue}const f=1-e.fl+e.fl*Math.sin(t*7+e.s)*Math.sin(t*11.3+e.s*2);l.position.set(e.p.x,(e.p.y||0)+e.y+.35,e.p.z);l.color.copy(e.c);l.distance=e.r*2.1;l.intensity=l._k*e.k*f*I*e.r*1.7}
   let n=0;const a=pa.array,c=ca.array,s=sa.array;
   for(const e of L){if(!e.p||e.k<.01||e.d>300||n>MAX-2)continue;const p=e.p,f=1-e.fl+e.fl*Math.sin(t*7+e.s),i=n*4;a[i]=p.x;a[i+1]=(p.y||0)+e.y;a[i+2]=p.z;a[i+3]=e.r*.2;c[i]=e.c.r;c[i+1]=e.c.g;c[i+2]=e.c.b;c[i+3]=e.k*f*(.07+.62*night)*e.h;s[n*2]=s[n*2+1]=0;n++;
    if(night>.05&&e.d<120){if(Math.abs(p.x-e.gx)+Math.abs(p.z-e.gz)>.5){e.gx=p.x;e.gz=p.z;e.gy=!G.world?0:e.land?G.world.heightAt(p.x,p.z):G.world.groundAt?G.world.groundAt(p.x,p.z,p.y||0):0;/* how the ground leans under it, unless it stands on something built */if(G.world&&G.world.heightAt){const H=G.world.heightAt,q=e.r*.4,flat=Math.abs(H(p.x,p.z)-e.gy)>.05;e.sx=flat?0:(H(p.x+q,p.z)-H(p.x-q,p.z))/(2*q);e.sz=flat?0:(H(p.x,p.z+q)-H(p.x,p.z-q))/(2*q)}}const h=Math.max(0,(p.y||0)+e.y-e.gy);if(h<e.r){const j=n*4;a[j]=p.x;a[j+1]=e.gy+(e.r>9?.17:.12);/* under the feet of whoever sits by a small lamp */a[j+2]=p.z;a[j+3]=-e.r*.85;s[n*2]=e.sx;s[n*2+1]=e.sz;c[j]=e.c.r;c[j+1]=e.c.g;c[j+2]=e.c.b;let lit=0;for(const l of lights)if(l._e===e)lit=l._k;c[j+3]=e.k*f*night*(1-h/e.r)*(.34-.22*lit);n++}}}
   g.instanceCount=n;m.visible=n>0;if(n){pa.needsUpdate=ca.needsUpdate=sa.needsUpdate=true}}};return A}
