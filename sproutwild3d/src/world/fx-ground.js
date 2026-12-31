/* Marks on the ground that follow its shape: warnings before an attack, and rings. */
import {THREE} from '../core/kit.js';
const RA=8,AN=40,VN=(RA+1)*(AN+1);
export function makeGround(G,scene,N=14){const idx=[];for(let i=0;i<RA;i++)for(let j=0;j<AN;j++){const a=i*(AN+1)+j,b=a+AN+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const vs=`attribute vec2 q;varying vec2 v;varying float dd;void main(){v=q;vec4 mv=viewMatrix*vec4(position,1.);float d=length(mv.xyz);dd=d;vec4 near=mv;near.xyz*=1.-min(.55/max(d,1.),.14);gl_Position=projectionMatrix*mv;vec4 c2=projectionMatrix*near;gl_Position.z=c2.z/c2.w*gl_Position.w;}`;
 /* v: circle and cone (across -1..1, out 0..1), line (across, along) */
 const fs=`varying vec2 v;varying float dd;uniform vec3 c;uniform float k,a,mode,R,W,t;uniform vec2 ed;
 void main(){float al=0.;vec3 col=c;float px=max(.045,dd*.0045);
  if(mode<.5){/* ring that opens */float r=v.y,w=.16*(1.-k*.55);float e=1.-pow(1.-k,2.6);float d=(r-e*(1.-w))/w;al=smoothstep(-1.,-.1,d)*(1.-smoothstep(.1,.45,d))*(1.-k)*(1.-k*.3);al+=(1.-smoothstep(0.,e,r))*.0+(1.-k)*.16*step(r,e);col=mix(c*1.5,vec3(1.7),smoothstep(.1,-.1,abs(d))*.6);}
  else{float edge;float grow;
   if(mode<1.5){edge=(1.-v.y)*R;grow=v.y;}
   else if(mode<2.5){edge=min((1.-v.y)*R,(1.-abs(v.x))*W*max(v.y,.02)*R);grow=v.y;}
   else{edge=min((1.-abs(v.x))*W,min(v.y,1.-v.y)*R);grow=v.y;}
   float rim=1.-smoothstep(px*1.6,px*2.6,edge);float dark=smoothstep(px*2.2,px*2.8,edge)*(1.-smoothstep(px*3.2,px*5.2,edge));
   float f=k;float fill=1.-smoothstep(f-.012,f+.012,grow);float front=smoothstep(f-.16,f,grow)*fill;
   float hot=smoothstep(.82,1.,k);float pulse=.5+.5*sin(t*(9.+hot*26.));
   float strip=step(.5,fract(grow*R*.42-t*1.4));
   al=.17+.05*strip+fill*(.36+.12*hot*pulse)+front*.34;col=c*(.75+fill*.45+front*.5);
   col=mix(col,vec3(1.6,1.35,1.1),hot*pulse*fill*.45);
   col=mix(col,c*.28,dark*.55);al=max(al,dark*.5);
   col=mix(col,mix(c*1.4,vec3(1.7),.55+.4*pulse*hot),rim);al=max(al,rim*.96);
   al*=smoothstep(0.,.07,k+a*.0)*1.;}
  al*=a;if(al<.004)discard;gl_FragColor=vec4(col,al);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
 const H=(x,z,y)=>{const W=G.world;return(W&&W.groundAt?W.groundAt(x,z,y+1.5):G.HEIGHT.heightAt(x,z))+.05};
 const pool=[];for(let i=0;i<N;i++){const g=new THREE.BufferGeometry();const P=new THREE.BufferAttribute(new Float32Array(VN*3),3),Q=new THREE.BufferAttribute(new Float32Array(VN*2),2);P.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',P);g.setAttribute('q',Q);g.setIndex(idx);
  const u={c:{value:new THREE.Color()},k:{value:0},a:{value:1},mode:{value:0},R:{value:1},W:{value:1},t:{value:0},ed:{value:new THREE.Vector2()}};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.matrixAutoUpdate=false;m.visible=false;m.renderOrder=10;scene.add(m);pool.push({m,g,P,Q,u,busy:false,id:0,t:0,T:1,out:0,ring:false})}
 let ids=0;const free=()=>{let o=pool.find(o=>!o.busy);if(!o){o=pool.filter(o=>o.ring).sort((a,b)=>a.T-a.t-(b.T-b.t))[0]||pool[0]}return o};
 function shape(o,mode,p,yaw,r,w){const a=o.P.array,q=o.Q.array;let n=0;const y0=p.y===undefined?0:p.y;
  for(let i=0;i<=RA;i++)for(let j=0;j<=AN;j++){const s=i/RA,u=j/AN*2-1;let x,z;if(mode<1.5){const an=u*Math.PI;x=p.x+Math.sin(an)*s*r;z=p.z+Math.cos(an)*s*r}else if(mode<2.5){const an=yaw+u*w;x=p.x+Math.sin(an)*s*r;z=p.z+Math.cos(an)*s*r}else{const fx=Math.sin(yaw),fz=Math.cos(yaw);x=p.x+fx*s*r+fz*u*w;z=p.z+fz*s*r-fx*u*w}
   const k=n*3;if(i===0&&j>0&&mode<2.5){a[k]=a[0];a[k+1]=a[1];a[k+2]=a[2]}else{a[k]=x;a[k+1]=H(x,z,y0);a[k+2]=z}q[n*2]=u;q[n*2+1]=s;n++}
  o.P.needsUpdate=o.Q.needsUpdate=true}
 function start(mode,p,yaw,r,w,T,color){const o=free();o.busy=true;o.id=++ids;o.t=0;o.T=Math.max(.05,T);o.out=0;o.ring=mode===0;shape(o,mode,p,yaw,r,w);o.u.mode.value=mode;o.u.c.value.set(color);o.u.R.value=r;o.u.W.value=mode===2?w:w;o.u.k.value=0;o.u.a.value=1;o.m.visible=true;return o}
 return{pool,ring:(p,r,t,c)=>start(0,p,0,r,1,t,c),
  /* kind circle: r. cone: r long, w = whole angle in radians. line: r long, w = whole width in metres */
  telegraph({kind='circle',pos,yaw=0,r=3,w,t=1,color='#ff4030'}){const mode=kind==='cone'?2:kind==='line'?3:1,hw=mode===2?(w||1.2)/2:mode===3?(w||1.6)/2:1,o=start(mode,pos,yaw,r,hw,t,color),id=o.id;return{get done(){return o.id!==id||!o.busy||o.out>0},get k(){return o.id===id?o.u.k.value:1},cancel(){if(o.id===id&&o.busy&&!o.out)o.out=.001}}},
  update(dt,t){for(const o of pool){if(!o.busy)continue;o.t+=dt;o.u.t.value=t%600;if(o.out){o.out+=dt/.16;o.u.a.value=1-o.out;if(o.out>=1){o.busy=false;o.m.visible=false}continue}const k=o.t/o.T;o.u.k.value=Math.min(1,k);if(k>=1){if(o.ring){o.busy=false;o.m.visible=false}else o.out=.001}}}}}
