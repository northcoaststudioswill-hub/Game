/* Pools drawn in one call each: sparks and puffs (moved by the graphics card), live glows, ribbons, columns of light, floating words. */
import {THREE} from '../core/kit.js';
const PRE={side:THREE.DoubleSide,transparent:true,depthWrite:false,fog:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
const OUT='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const quad=()=>{const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);return g};
const add=(g,n,N,s,dyn=true)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*s),s);if(dyn)a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a};
/* 4 x 4 painted shapes: brightness in red, thickness in alpha */
export const T={dot:0,star:1,leaf:2,heart:3,puff:4,ring:5,shard:6,drop:7,streak:8,petal:9,flame:10,orb:11,note:12,cross:13};
function atlas(){const S=128,c=document.createElement('canvas');c.width=c.height=S*4;const x=c.getContext('2d');const at=(i,f)=>{x.save();x.translate((i%4+.5)*S,((i>>2)+.5)*S);x.beginPath();f(x);x.restore()};
 const rad=(r,st)=>{const g=x.createRadialGradient(0,0,0,0,0,r);for(const[p,v,a]of st)g.addColorStop(p,`rgba(${v},0,0,${a})`);x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill()};
 const lit=(a,b)=>{const g=x.createLinearGradient(-30,-50,24,50);g.addColorStop(0,`rgb(${a},0,0)`);g.addColorStop(1,`rgb(${b},0,0)`);x.fillStyle=g};
 at(0,()=>rad(60,[[0,255,1],[.25,255,.75],[.6,230,.2],[1,200,0]]));
 at(1,()=>{rad(56,[[0,255,.5],[.5,255,.12],[1,255,0]]);x.fillStyle='rgb(255,0,0)';x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?11:58;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill()});
 at(2,()=>{lit(255,130);x.moveTo(0,-56);x.bezierCurveTo(40,-24,34,30,0,56);x.bezierCurveTo(-34,30,-40,-24,0,-56);x.fill();x.strokeStyle='rgb(110,0,0)';x.lineWidth=4;x.beginPath();x.moveTo(0,-40);x.lineTo(0,52);x.stroke()});
 at(3,()=>{lit(255,165);x.moveTo(0,50);x.bezierCurveTo(-70,2,-54,-50,-24,-46);x.bezierCurveTo(-8,-44,0,-30,0,-22);x.bezierCurveTo(0,-30,8,-44,24,-46);x.bezierCurveTo(54,-50,70,2,0,50);x.fill();x.fillStyle='rgba(255,0,0,.9)';x.fillStyle='rgb(255,0,0)';x.beginPath();x.ellipse(-26,-24,9,13,.6,0,7);x.fill()});
 at(4,()=>{for(const[a,b,r,l]of[[-22,14,34,0],[24,12,34,0],[0,22,34,0],[-8,-14,38,1],[20,-10,26,1]]){const g=x.createRadialGradient(a-r*.3,b-r*.4,2,a,b,r);g.addColorStop(0,`rgba(255,0,0,1)`);g.addColorStop(.6,`rgba(${l?222:185},0,0,1)`);g.addColorStop(.9,`rgba(${l?170:140},0,0,.85)`);g.addColorStop(1,'rgba(130,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,7);x.fill()}});
 at(5,()=>rad(62,[[0,255,0],[.66,255,0],[.8,255,1],[.88,255,1],[1,255,0]]));
 at(6,()=>{lit(255,90);x.moveTo(-12,-46);x.lineTo(34,-26);x.lineTo(42,18);x.lineTo(4,48);x.lineTo(-42,20);x.lineTo(-38,-22);x.fill();x.fillStyle='rgb(255,0,0)';x.beginPath();x.moveTo(-12,-46);x.lineTo(34,-26);x.lineTo(-2,-6);x.lineTo(-38,-22);x.fill();x.fillStyle='rgb(120,0,0)';x.beginPath();x.moveTo(-2,-6);x.lineTo(34,-26);x.lineTo(42,18);x.lineTo(4,48);x.fill()});
 at(7,()=>{lit(255,150);x.moveTo(0,-54);x.bezierCurveTo(14,-20,34,0,34,20);x.arc(0,20,34,0,Math.PI);x.bezierCurveTo(-34,0,-14,-20,0,-54);x.fill();x.fillStyle='rgb(255,0,0)';x.beginPath();x.ellipse(-13,20,7,13,.3,0,7);x.fill()});
 at(8,()=>{const g=x.createLinearGradient(0,-60,0,60);g.addColorStop(0,'rgba(255,0,0,1)');g.addColorStop(.25,'rgba(255,0,0,.85)');g.addColorStop(1,'rgba(200,0,0,0)');x.fillStyle=g;x.moveTo(0,-62);x.quadraticCurveTo(16,-40,0,62);x.quadraticCurveTo(-16,-40,0,-62);x.fill()});
 at(9,()=>{lit(255,185);x.moveTo(0,54);x.bezierCurveTo(-52,20,-46,-44,-14,-50);x.quadraticCurveTo(-4,-48,0,-36);x.quadraticCurveTo(4,-48,14,-50);x.bezierCurveTo(46,-44,52,20,0,54);x.fill()});
 at(10,()=>{const g=x.createRadialGradient(0,22,4,0,10,60);g.addColorStop(0,'rgba(255,0,0,1)');g.addColorStop(.5,'rgba(190,0,0,.95)');g.addColorStop(1,'rgba(90,0,0,.7)');x.fillStyle=g;x.moveTo(4,-60);x.bezierCurveTo(10,-26,44,-12,38,22);x.bezierCurveTo(34,58,-34,58,-38,22);x.bezierCurveTo(-40,0,-18,-8,-20,-30);x.bezierCurveTo(-6,-22,0,-40,4,-60);x.fill()});
 at(11,()=>{rad(60,[[0,255,1],[.42,255,1],[.52,235,.65],[.7,220,.22],[1,200,0]])});
 at(12,()=>{x.fillStyle='rgb(255,0,0)';x.ellipse(-16,34,20,15,-.4,0,7);x.fill();x.fillRect(-2,-48,8,82);x.fillRect(-2,-48,34,14)});
 at(13,()=>{x.fillStyle='rgb(255,0,0)';x.roundRect(-14,-48,28,96,8);x.roundRect(-48,-14,96,28,8);x.fill()});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.flipY=false;return t}
export function makeParticles(N){const map=atlas(),g=quad(),A=add(g,'a',N,4),B=add(g,'b',N,4),C=add(g,'c',N,4),D=add(g,'d',N,4),E=add(g,'e',N,4),all=[A,B,C,D,E];D.setUsage(THREE.DynamicDrawUsage);
 /* a: place, birth  b: speed, life  c: colour, glow  d: size0 size1 shape spin  e: gravity drag stretch floor */
 const U={map:{value:map},t:{value:0},light:{value:new THREE.Color(1,1,1)}};
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial(Object.assign({uniforms:U,vertexShader:`attribute vec4 a,b,c,d,e;uniform float t;varying vec2 vu;varying vec4 vc;varying float vl;
 void main(){float age=t-a.w,k=age/b.w;if(age<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float dr=max(e.y,.001),ex=1.-exp(-dr*age);vec3 p=a.xyz+b.xyz*ex/dr;float gt=age-ex/dr;p.y-=e.x/dr*gt;vec3 vel=b.xyz*exp(-dr*age);vel.y-=e.x/dr*(1.-exp(-dr*age));
  if(e.w>-900.&&p.y<e.w){float under=e.w-p.y;p.y=e.w+min(.35,under*.35)*abs(sin(under*3.))*(1.-k);vel.y=0.;}
  float s=mix(d.x,d.y,1.-(1.-k)*(1.-k));s*=smoothstep(0.,.07,k)*(1.-smoothstep(.62,1.,k)*(d.y<=d.x?1.:.15));
  vec4 mv=viewMatrix*vec4(p,1.);vec2 o=position.xy*s;o.y=-o.y;
  if(e.z>0.){vec2 dv=(viewMatrix*vec4(vel,0.)).xy;float l=length(dv);dv=l>.01?dv/l:vec2(0.,1.);o.y*=1.+e.z*min(l,14.);o=vec2(dv.y*o.x-dv.x*o.y,-dv.x*o.x-dv.y*o.y);}
  else{float an=d.w*(age+a.x*7.)+a.z*9.;float cs=cos(an),sn=sin(an);if(d.w!=0.)o=vec2(o.x*cs-o.y*sn,o.x*sn+o.y*cs);}
  mv.xy+=o;mv.z+=min(.25,s*.5);gl_Position=projectionMatrix*mv;vu=(vec2(mod(d.z,4.),floor(d.z*.25))+uv)*.25;vc=c;vl=1.-smoothstep(c.w>.5?.45:.7,1.,k);vl*=smoothstep(.3,1.2,-mv.z);}`,
 fragmentShader:`uniform sampler2D map;uniform vec3 light;varying vec2 vu;varying vec4 vc;varying float vl;void main(){vec4 m=texture2D(map,vu);float al=m.a*vl;if(al<.01)discard;float l=m.r/max(m.a,.02);l=min(l,1.);
  vec3 col=vc.rgb*(.62+.62*l);if(vc.w>.5)col=mix(vc.rgb*1.5,vec3(1.6),smoothstep(.93,1.,l)*smoothstep(.55,1.,m.a)*.5);else col=col*light;
  gl_FragColor=vec4(col,1.);`+OUT+`gl_FragColor=vec4(gl_FragColor.rgb*al,al*(1.-min(vc.w,1.)*.75));}`},PRE)));
 m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=30;m.visible=false;let i=0,end=0,start=-1,wrote=0;
 return{mesh:m,U,map,N,alive:t=>t<end,
  put(t,px,py,pz,vx,vy,vz,life,r,gg,b,glow,s0,s1,shape,spin,grav,drag,stretch,floor){const j=i*4;A.array[j]=px;A.array[j+1]=py;A.array[j+2]=pz;A.array[j+3]=t;B.array[j]=vx;B.array[j+1]=vy;B.array[j+2]=vz;B.array[j+3]=life;C.array[j]=r;C.array[j+1]=gg;C.array[j+2]=b;C.array[j+3]=glow;D.array[j]=s0;D.array[j+1]=s1;D.array[j+2]=shape;D.array[j+3]=spin;E.array[j]=grav;E.array[j+1]=drag;E.array[j+2]=stretch;E.array[j+3]=floor;if(start<0)start=i;wrote++;i=(i+1)%N;if(t+life>end)end=t+life},
  update(t){U.t.value=t;m.visible=t<end;if(!m.visible&&t>400&&start<0){/* idle: safe to go on, times are rebased by the caller */}if(wrote){if(m.visible)for(const a of all){if(wrote>=N||start+wrote<=N)a.addUpdateRange(wrote>=N?0:start*4,Math.min(wrote,N)*4);else{a.addUpdateRange(start*4,(N-start)*4);a.addUpdateRange(0,(start+wrote-N)*4)}a.needsUpdate=true}start=-1;wrote=0}},
  rebase(){end=0;A.array.fill(-1e6);A.needsUpdate=true}}}
/* things that move every frame: heads of thrown light, flares */
export function makeLive(N,map){const g=quad(),A=add(g,'a',N,4),C=add(g,'c',N,4),D=add(g,'d',N,2);const m=new THREE.Mesh(g,new THREE.ShaderMaterial(Object.assign({uniforms:{map:{value:map}},vertexShader:`attribute vec4 a,c;attribute vec2 d;varying vec2 vu;varying vec4 vc;void main(){vec4 mv=viewMatrix*vec4(a.xyz,1.);float s=sin(d.y),k=cos(d.y);vec2 o=position.xy*a.w;mv.xy+=vec2(o.x*k-o.y*s,o.x*s+o.y*k);mv.z+=.2;gl_Position=projectionMatrix*mv;vc=c;vu=(vec2(mod(d.x,4.),floor(d.x*.25))+vec2(uv.x,1.-uv.y))*.25;}`,
  fragmentShader:`uniform sampler2D map;varying vec2 vu;varying vec4 vc;void main(){vec4 m=texture2D(map,vu);if(m.a<.01)discard;vec3 c=mix(vc.rgb*1.6,vec3(1.9),smoothstep(.75,1.,m.a)*.6);if(vc.a<.5)c=vc.rgb*(.5+.6*m.r);gl_FragColor=vec4(c,1.);`+OUT+`gl_FragColor=vec4(gl_FragColor.rgb*m.a,m.a*(1.-vc.a*.8));}`},PRE)));
 m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=31;m.visible=false;let n=0;
 return{mesh:m,begin(){n=0},put(p,s,c,shape,rot,glow=1){if(n>=N)return;const j=n*4;A.array[j]=p.x;A.array[j+1]=p.y;A.array[j+2]=p.z;A.array[j+3]=s;C.array[j]=c.r;C.array[j+1]=c.g;C.array[j+2]=c.b;C.array[j+3]=glow;D.array[n*2]=shape;D.array[n*2+1]=rot;n++},end(){g.instanceCount=n;m.visible=n>0;if(n)A.needsUpdate=C.needsUpdate=D.needsUpdate=true}}}
/* ribbons: trails and beams share one mesh. Each has SEG points */
export function makeRibbons(N,SEG=14){const V=N*SEG*2,g=new THREE.BufferGeometry(),mk=(n,s)=>{const a=new THREE.BufferAttribute(new Float32Array(V*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a},P=mk('position',3),D=mk('dir',4),C=mk('col',4),ix=[];
 for(let r=0;r<N;r++)for(let i=0;i<SEG-1;i++){const a=(r*SEG+i)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial(Object.assign({side:THREE.DoubleSide,vertexShader:`attribute vec4 dir,col;varying vec4 vc;varying float s;void main(){vec4 mv=viewMatrix*vec4(position,1.);vec2 d=(viewMatrix*vec4(dir.xyz,0.)).xy;float l=length(d);d=l>.0001?d/l:vec2(1.,0.);mv.xy+=vec2(-d.y,d.x)*dir.w;gl_Position=projectionMatrix*mv;vc=col;s=sign(dir.w);}`,
  fragmentShader:`varying vec4 vc;varying float s;void main(){float e=1.-abs(s);float a=vc.a*smoothstep(0.,.55,e);vec3 c=mix(vc.rgb*1.5,vec3(1.8),smoothstep(.6,1.,e)*vc.a*.7);gl_FragColor=vec4(c,1.);`+OUT+`gl_FragColor=vec4(gl_FragColor.rgb*a,a*.25);}`},PRE)));
 m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=29;m.visible=false;const used=new Array(N).fill(false);
 return{mesh:m,SEG,take(){const i=used.indexOf(false);if(i>=0)used[i]=true;return i},free(i){if(i<0)return;used[i]=false;for(let k=0;k<SEG*2;k++)D.array[((i*SEG)*2+k)*4+3]=0},
  /* pts: flat xyz list; wide(i 0..1), al(i 0..1) */
  set(i,pts,w0,w1,c,a0,a1){for(let k=0;k<SEG;k++){const q=k*3,n=Math.min(SEG-1,k+1)*3,b=Math.max(0,k-1)*3,u=k/(SEG-1),w=w0+(w1-w0)*u,al=a0+(a1-a0)*u,dx=pts[n]-pts[b],dy=pts[n+1]-pts[b+1],dz=pts[n+2]-pts[b+2];for(let s=0;s<2;s++){const v=(i*SEG+k)*2+s;P.array[v*3]=pts[q];P.array[v*3+1]=pts[q+1];P.array[v*3+2]=pts[q+2];D.array[v*4]=dx;D.array[v*4+1]=dy;D.array[v*4+2]=dz;D.array[v*4+3]=s?w:-w;C.array[v*4]=c.r;C.array[v*4+1]=c.g;C.array[v*4+2]=c.b;C.array[v*4+3]=al}}},
  end(){m.visible=used.includes(true);if(m.visible)P.needsUpdate=D.needsUpdate=C.needsUpdate=true}}}
/* tall shafts of light that stand up, shimmer and thin out. All of them are one draw call, and none when nothing is lit */
export function makeColumns(N=6){const g=quad(),A=add(g,'a',N,4),B=add(g,'b',N,4),C=add(g,'c',N,4),U={t:{value:0}};A.array.fill(-1e6);
 /* a: foot, birth  b: height, half width, life, seed  c: colour, strength */
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial(Object.assign({uniforms:U,vertexShader:`attribute vec4 a,b,c;uniform float t;varying vec2 q;varying vec4 vc;varying vec3 vk;void main(){float k=(t-a.w)/b.z;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 side=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));float d=-(viewMatrix*vec4(a.xyz,1.)).z,g=min(k/.2,1.);g=1.-(1.-g)*(1.-g)*(1.-g);
  float w=max(b.y,d*.013)*mix(.55,1.,g)*(1.-.72*smoothstep(.42,1.,k));vec3 p=a.xyz+side*position.x*2.*w;p.y+=(position.y+.5)*b.x*g;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  q=vec2(position.x*2.,position.y+.5);vc=c;vk=vec3(k,b.x*g,b.w);}`,
  fragmentShader:`uniform float t;varying vec2 q;varying vec4 vc;varying vec3 vk;void main(){float h=q.y*vk.y,x=abs(q.x)*mix(.62,1.12,smoothstep(0.,.32,q.y));if(x>1.)discard;
   float core=exp(-x*x*26.),soft=exp(-x*x*4.5)*(1.-x*x);float run=.72+.28*sin(h*1.7-t*19.+vk.z+q.x*3.)*sin(h*.6-t*9.+vk.z*2.-q.x*5.);
   float al=(soft*.42*run+core*.8)*smoothstep(0.,.02,q.y)*(1.-smoothstep(.45,1.,q.y))*(1.-smoothstep(.38,1.,vk.x))*vc.a;if(al<.004)discard;
   vec3 col=mix(vc.rgb*1.5,vec3(1.9,1.8,1.5),core*.8);gl_FragColor=vec4(col,1.);`+OUT+`gl_FragColor=vec4(gl_FragColor.rgb*al,al*.3);}`},PRE)));
 m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=28;m.visible=false;let i=0,end=0,dirty=false;
 return{mesh:m,put(t,p,h,r,T,col,k){const j=i*4;A.array[j]=p.x;A.array[j+1]=p.y;A.array[j+2]=p.z;A.array[j+3]=t;B.array[j]=h;B.array[j+1]=r;B.array[j+2]=T;B.array[j+3]=(t*7.3+i)%6.28;C.array[j]=col.r;C.array[j+1]=col.g;C.array[j+2]=col.b;C.array[j+3]=k;i=(i+1)%N;end=Math.max(end,t+T);dirty=true},
  update(t){U.t.value=t;m.visible=t<end;if(dirty){A.needsUpdate=B.needsUpdate=C.needsUpdate=true;dirty=false}},rebase(){end=0;A.array.fill(-1e6);A.needsUpdate=true}}}
/* floating words: each letter a card, painted into the sheet the first time it is used */
export function makeWords(N){const CW=64,COL=12,ROW=8,c=document.createElement('canvas');c.width=CW*COL;c.height=CW*ROW;const x=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.flipY=false;tex.colorSpace=THREE.NoColorSpace;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;const cell={},adv={};let nc=0;
 const glyph=ch=>{if(cell[ch]===undefined){const i=nc<COL*ROW?nc++:0;cell[ch]=i;x.save();x.translate((i%COL+.5)*CW,(Math.floor(i/COL)+.5)*CW);x.clearRect(-CW/2,-CW/2,CW,CW);x.font='900 44px ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold","Avenir Next",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=11;x.strokeStyle='rgb(0,0,0)';x.strokeText(ch,0,3);x.fillStyle='rgb(255,0,0)';x.fillText(ch,0,3);adv[ch]=Math.max(.2,x.measureText(ch).width/CW);x.restore();tex.needsUpdate=true}return cell[ch]};
 for(const ch of'0123456789+-!.xXABCDEFGHIJKLMNOPQRSTUVWYZ?')glyph(ch);
 const g=quad(),A=add(g,'a',N,4),B=add(g,'b',N,4),C=add(g,'c',N,4),U={map:{value:tex},t:{value:0},asp:{value:1}};
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial(Object.assign({uniforms:U,depthTest:false,vertexShader:`attribute vec4 a,b,c;uniform float t;varying vec2 vu;varying vec4 vc;void main(){float k=(t-a.w)/1.05;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float pop=k<.14?mix(.3,1.35,k/.14):mix(1.35,1.,smoothstep(.14,.3,k));vec4 mv=viewMatrix*vec4(a.xyz,1.);float d=max(-mv.z,.5),px=projectionMatrix[0][0]/d,py=projectionMatrix[1][1]/d;
  /* c.w is how wide the whole word is. On a narrow screen it may take about a third of the width, long ones a little more, and it is kept off the edges */
  float cap=min(min(.95,.47+.07*c.w)/(px*c.w),.155/py),s0=min(b.z*clamp(d*.092,.34,4.),cap),sz=min(s0*pop,cap*1.16),lim=max(0.,.97-.5*c.w*s0*px),cx=mv.x*px;if(abs(cx)<1.15)mv.x+=(clamp(cx,-lim,lim)-cx)/px;mv.xy+=vec2(b.x*sz+position.x*sz+b.w*k*1.1*min(d*.06,s0*.6),position.y*sz*-1.+(1.-(1.-k)*(1.-k))*d*.14);gl_Position=projectionMatrix*mv;
  vu=(vec2(mod(b.y,${COL}.),floor(b.y/${COL}.))+uv)/vec2(${COL}.,${ROW}.);vc=vec4(c.rgb,1.-smoothstep(.68,1.,k));}`,
  fragmentShader:`uniform sampler2D map;varying vec2 vu;varying vec4 vc;void main(){vec4 m=texture2D(map,vu);if(m.a<.02)discard;gl_FragColor=vec4(mix(vec3(.02,.015,.05),vc.rgb,m.r/max(m.a,.01)),1.);
  #include <colorspace_fragment>
  float a=m.a*vc.a;gl_FragColor=vec4(gl_FragColor.rgb*a,a);}`},PRE)));
 m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=60;m.visible=false;let i=0,end=0,dirty=false;
 return{mesh:m,put(t,p,text,col,size){text=String(text).slice(0,16);let W=0;for(const ch of text){glyph(ch);W+=ch===' '?.35:adv[ch]*.98}let o=-W/2;const drift=(Math.random()-.5)*1.2,jx=(Math.random()-.5)*.35,jy=Math.random()*.25;for(const ch of text){const w=ch===' '?.35:adv[ch]*.98;if(ch!==' '){const j=i*4;A.array[j]=p.x+jx;A.array[j+1]=p.y+jy;A.array[j+2]=p.z;A.array[j+3]=t;B.array[j]=o+w/2;B.array[j+1]=cell[ch];B.array[j+2]=size;B.array[j+3]=drift;C.array[j]=col.r;C.array[j+1]=col.g;C.array[j+2]=col.b;C.array[j+3]=Math.max(.4,W);i=(i+1)%N}o+=w}end=t+1.1;dirty=true},
  update(t){U.t.value=t;m.visible=t<end;if(dirty){A.needsUpdate=B.needsUpdate=C.needsUpdate=true;dirty=false}},rebase(){end=0;A.array.fill(-1e6);A.needsUpdate=true}}}
