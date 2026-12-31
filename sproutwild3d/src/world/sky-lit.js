/* What a lit Guardian leaves behind. While it happens: a wave that crosses the land (drawn by the shared fog text in sky-fog.js). For good: a tall
   soft column of light on that land's landmark, and small lights over its tall grass at night. Two draw calls in all, none before the first Sigil. */
import {THREE,rng} from '../core/kit.js';import {REGIONS} from '../core/height.js';import {GUARDIANS} from '../core/data.js';import {FOG} from './sky-fog.js';
const OUT='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n',ss=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
/* region: where the column stands, how far over the ground it starts, how tall it is; hue: the Sigil's colour, a little deeper so it shows by day */
const SPOT={SQUIRE:{x:27,z:377,y:26,h:150,hue:'#7ca6e8'},HOLLOW:{x:203,z:206,y:34,h:140,hue:'#f2a23a'},WASTES:{x:392,z:-108,y:40,h:150,hue:'#5cc43c'},GLOOM:{x:195,z:-300,y:-2,h:175,hue:'#ffe02a'}};
export const WAVE=5; /* seconds from the arena to the edge of the land */
export function createLit(G,scene){
 const L=GUARDIANS.filter(g=>SPOT[g.region]).map((g,i)=>{const r=REGIONS.find(q=>q.id===g.region);return{g,i,id:g.region,on:false,k:0,rise:0,R:r.r+Math.hypot(r.x-g.x,r.z-g.z)*.8,c:new THREE.Color(g.c),hue:new THREE.Color(SPOT[g.region].hue)}}),by={};for(const l of L)by[l.id]=l;
 let wave=null,wt=0;const wc=new THREE.Color();
 /* ---- the columns ---- */
 const q=new THREE.PlaneGeometry(2,1,1,1);q.translate(0,.5,0);const cg=new THREE.InstancedBufferGeometry();cg.index=q.index;cg.setAttribute('position',q.attributes.position);
 const pos=new THREE.InstancedBufferAttribute(new Float32Array(16),4),col=new THREE.InstancedBufferAttribute(new Float32Array(16),4);cg.setAttribute('a',pos);cg.setAttribute('c',col);cg.instanceCount=0;
 const cu={t:{value:0},night:{value:0}},columns=new THREE.Mesh(cg,new THREE.ShaderMaterial({uniforms:cu,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec4 a,c;varying vec2 u;varying vec4 k;varying float far;void main(){vec2 e=cameraPosition.xz-a.xz;float d=length(e);vec2 r=vec2(e.y,-e.x)/max(d,.01);float w=5.5+d*.024;
   u=position.xy;k=c;far=d;k.a*=smoothstep(22.,75.,d);vec3 p=a.xyz;p.xz+=r*position.x*w;p.y+=position.y*a.w*c.a;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(k.a<.004)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`uniform float t,night;varying vec2 u;varying vec4 k;varying float far;void main(){float x=abs(u.x),s=max(1.-x,0.);float skirt=s*s*(3.-2.*s),core=exp(-x*x*64.),mid=exp(-x*x*16.);
   float v=smoothstep(0.,.05,u.y)*pow(max(1.-u.y,0.),1.15);float drift=.88+.12*sin(u.y*19.-t*.55+sin(u.x*2.4+t*.3)*.7);
   vec3 c=k.rgb*(skirt*.26+mid*.8)+mix(k.rgb,vec3(1.),mix(.45,.72,night))*core*.85;float al=(skirt*.3+mid*.68+core*.2)*mix(1.,.4,night);
   float g=v*drift*k.a;gl_FragColor=vec4(c*mix(1.06,.8,night),1.);`+OUT+`gl_FragColor=vec4(gl_FragColor.rgb*g,min(al*g,1.));}`}));
 columns.frustumCulled=false;columns.matrixAutoUpdate=false;columns.renderOrder=6;columns.visible=false;columns.name='columns';scene.add(columns);
 /* ---- small lights over tall grass ---- */
 const MAX=G.phone?72:108,PER=6,lg=new THREE.InstancedBufferGeometry(),q2=new THREE.PlaneGeometry(2,2);lg.index=q2.index;lg.setAttribute('position',q2.attributes.position);
 const lp=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4),lc=new THREE.InstancedBufferAttribute(new Float32Array(MAX*3),3);lg.setAttribute('a',lp);lg.setAttribute('c',lc);lg.instanceCount=0;
 const lu={t:{value:0},k:{value:0}},lights=new THREE.Mesh(lg,new THREE.ShaderMaterial({uniforms:lu,transparent:true,depthWrite:false,fog:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
  vertexShader:`attribute vec4 a;attribute vec3 c;uniform float t,k;varying vec2 u;varying vec4 v;void main(){u=position.xy;float s=a.w*6.283;vec3 p=a.xyz+vec3(sin(t*.31+s)*.7,sin(t*.8+s*3.)*.16,cos(t*.27+s*2.)*.7);vec4 m=viewMatrix*vec4(p,1.);float d=length(m.xyz);
   float glow=.45+.55*pow(.5+.5*sin(t*(.7+a.w*.5)+s*5.),2.);v=vec4(c,k*glow*smoothstep(1.,3.,d)*(1.-smoothstep(48.,66.,d)));m.xy+=position.xy*(.2+.1*a.w+d*.0035);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying vec2 u;varying vec4 v;void main(){float f=max(1.-length(u),0.);gl_FragColor=vec4((v.rgb*f*f*.8+mix(v.rgb,vec3(1.),.6)*smoothstep(.72,.86,f)*1.1)*v.a,1.);
  #include <colorspace_fragment>
  }`}));lights.frustumCulled=false;lights.matrixAutoUpdate=false;lights.renderOrder=16;lights.visible=false;lights.name='grasslights';scene.add(lights);
 let scan=0,count=0;const warm=new THREE.Color('#ffe9a8'),tc=new THREE.Color();
 function gather(me){let n=0,made=0;const P=G.flora&&G.flora.patches;if(P)for(let i=0;i<P.length&&n<=MAX-PER;i++){const p=P[i],l=by[p.region];if(!l||l.k<.05)continue;const dx=p.x-me.x,dz=p.z-me.z;if(dx*dx+dz*dz>3600)continue;
   if(!p.lit){if(made++>2)continue;const r=rng(i*31+7);p.lit=[];for(let k=0;k<PER;k++){const a=r()*6.283,d=Math.sqrt(r())*p.r*.8,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;p.lit.push(x,G.world.heightAt(x,z)+1+r()*.7,z,r())}}
   tc.copy(l.hue).lerp(warm,.45);for(let k=0;k<PER;k++,n++){const o=k*4;lp.setXYZW(n,p.lit[o],p.lit[o+1],p.lit[o+2],p.lit[o+3]);lc.setXYZ(n,tc.r*l.k,tc.g*l.k,tc.b*l.k)}}
  count=lg.instanceCount=n;if(n){lp.needsUpdate=lc.needsUpdate=true}return made>2}
 const put=()=>{let n=0;for(const l of L)if(l.rise>.002){const s=SPOT[l.id];if(!l.y)l.y=G.world.heightAt(s.x,s.z)+s.y;pos.setXYZW(n,s.x,l.y,s.z,s.h);col.setXYZW(n,l.hue.r,l.hue.g,l.hue.b,l.rise);n++}cg.instanceCount=n;columns.visible=n>0;pos.needsUpdate=col.needsUpdate=true};
 const S={columns,lights,lands:L,get wave(){return wave&&wave.id},get front(){return FOG.w[2]},
  k:id=>by[id]?by[id].k:0,
  /* on loading: every land whose Sigil you hold is simply lit */
  read(){const got=G.save&&G.save.d.sigils||[];wave=null;FOG.w[3]=0;scan=0;for(const l of L){l.on=got.includes(l.g.sigil);l.k=l.rise=l.on?1:0}put()},
  start(g){const l=g&&by[g.region];if(!l||l.g.sp!==g.sp&&g.sp!==undefined)return false;l.on=true;wave=l;wt=0;FOG.w[0]=l.g.x;FOG.w[1]=l.g.z;wc.copy(l.c).lerp(l.hue,.6);FOG.wc[0]=wc.r;FOG.wc[1]=wc.g;FOG.wc[2]=wc.b;return true},
  update(dt,t,night){
   if(wave){wt+=dt;const u=Math.min(1,wt/WAVE);FOG.w[2]=2+(wave.R-2)*(u*.6+.4*u*u);FOG.w[3]=ss(0,.06,u)*(1-ss(.8,1,u));if(u>=1){FOG.w[3]=0;wave=null}}
   let moved=false;for(const l of L){const w=wave===l;if(l.on&&l.k<1)l.k=w?Math.max(l.k,ss(.15,1,wt/WAVE)):Math.min(1,l.k+dt*.5);if(l.on&&l.rise<1){const v=w?ss(1.2,4.6,wt):1;if(v!==l.rise){l.rise=Math.max(l.rise,v);moved=true}}}if(moved)put();
   cu.t.value=lu.t.value=t%3600;cu.night.value=night;const me=G.player&&G.player.pos;scan-=dt;if(scan<=0&&me){scan=.6;let any=false;if(night>.05)for(const l of L)if(l.k>.05)any=true;if(any){if(gather(me))scan=.1}else count=0}
   lu.k.value=night*(1-(G.sky&&G.sky.wet||0)*.5);lights.visible=count>0&&night>.05}};
 return S}
