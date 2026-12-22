/* =====================================================================
   LIGHTSWARM 64 - the picture
   Built on top of the Rootdeep 64 engine (engine.js keeps its maths, mesh
   builder and camera). What this adds:
   - lighting worked out per pixel: moonlight, a sky and ground glow, and
     up to eight real lights. The keeper's light falls on whatever is near.
   - shadows cast by the moon, and long ones thrown by the keeper's light.
   - ground made for each place (grass, cobbles, planks, slabs, snow, ember
     cracks...) with bumps and shine, and grass or stones standing on it.
   - brightness above white, glow around what is bright, and a colour
     grade for each place.
   - five picture qualities. AUTO starts high and steps down if the frame
     rate drops. CLASSIC is the old 240-line picture.
   Everything that shares a mesh is still drawn in one call.
   ===================================================================== */
'use strict';
/* ---------- quality ---------- */
const QL=[{px:.06e6,sm:0,bloom:0,grass:0,ms:0,pcf:1},{px:.42e6,sm:0,bloom:1,grass:.5,ms:0,pcf:1},{px:1e6,sm:1024,bloom:1,grass:1,ms:2,pcf:4},{px:2.3e6,sm:2048,bloom:1,grass:1,ms:4,pcf:9}];
const GFX={q:-1,want:-2,auto:3,acc:0,n:0,skip:60,gl2:false,hdr:false,fbo:null};
function gfxPick(){const o=typeof opt==='function'?opt('gfx'):0;if(o===GFX.want&&GFX.q>=0)return;if(GFX.want===-2)GFX.auto=matchMedia('(pointer:coarse)').matches?2:3;GFX.want=o;gfxSet(o?o-1:GFX.auto)}
function gfxSet(q){if(q===GFX.q)return;GFX.q=q;GFX.skip=50;GFX.n=GFX.acc=0;layout();buildPrograms();gfxTargets()}
/* AUTO: watch the frame time, step down when it cannot keep up. It never steps back up in the middle of a run. */
function gfxWatch(dt){gfxPick();if(GFX.want!==0||document.hidden||dt<=0||dt>=.05&&GFX.skip>0){if(GFX.skip>0)GFX.skip--;return}if(GFX.skip>0){GFX.skip--;return}
 GFX.acc+=dt;if(++GFX.n>=50){const ms=GFX.acc/GFX.n*1000;GFX.n=GFX.acc=0;if(ms>22&&GFX.q>1){GFX.auto=GFX.q-1;gfxSet(GFX.auto)}else if(ms>30&&GFX.q===1){GFX.auto=0;gfxSet(0)}}}
/* ---------- shaders ---------- */
const V_RIG=`attribute vec3 aP,aN,aC;attribute vec2 aU;attribute vec4 aJ,iA,iB,iC,iT,iD,iN;
uniform mat4 uVP;uniform vec4 uHero;uniform float uTime;
void pose(out vec3 w,out vec3 n){vec3 p=aP;n=aN;float k=aJ.w;
 if(k>.5&&k<6.5){float sd=aJ.x<0.?3.14159:0.;
  if(k<2.5){float a=k<1.5?sin(iN.x+sd)*iN.y:-sin(iN.x+sd)*iN.y*.75-iN.z*(aJ.x>0.?2.:1.);float c=cos(a),s=sin(a);
   vec2 q=p.yz-aJ.yz;p.yz=aJ.yz+vec2(c*q.x-s*q.y,s*q.x+c*q.y);n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);}
  else if(k<3.5){float a=sin(iN.w)*.8*(aJ.x<0.?-1.:1.),c=cos(a),s=sin(a);vec2 q=p.xy-aJ.xy;p.xy=aJ.xy+vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
  else if(k<4.5){float a=iN.w*1.7,c=cos(a),s=sin(a);vec2 q=p.xz-aJ.xz;p.xz=aJ.xz+vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
  else if(k<5.5){float a=sin(iN.w*.6)*(.18+.3*iN.y),c=cos(a),s=sin(a);float qz=p.z-aJ.z,x=p.x;p.x=c*x-s*qz;p.z=aJ.z+s*x+c*qz;}
  else{float a=iN.x+sd;p.y+=max(0.,sin(a))*aJ.y*iN.y*1.6;p.z+=cos(a)*aJ.y*iN.y*1.2;}}
 vec4 h=vec4(p,1.);w=vec3(dot(iA,h),dot(iB,h),dot(iC,h));n=vec3(dot(iA.xyz,n),dot(iB.xyz,n),dot(iC.xyz,n));
 if(k>6.5){float s=p.y/aJ.y;s*=s;float g=sin(uTime*1.7+w.x*.045+w.z*.03)+.5*sin(uTime*3.9+w.x*.13);
  w.x+=s*(g*.7+.5);w.z+=s*g*.35;vec2 d=w.xz-uHero.xz;float r=length(d)+.01,f=max(0.,1.-r/13.);w.xz+=d/r*s*f*5.;w.y*=1.-s*f*.6;}}
`;
const VS_LIT=V_RIG+`varying vec4 vC,vN,vW;varying vec3 vA;varying vec2 vU;
void main(){vec3 w,n;pose(w,n);gl_Position=uVP*vec4(w,1.);vC=vec4(aC*iT.rgb,iD.a);vN=vec4(n,iT.w);vW=vec4(w,gl_Position.w);vA=iD.rgb;vU=aU;}`;
const VS_DEPTH=V_RIG+`void main(){vec3 w,n;pose(w,n);gl_Position=uVP*vec4(w,1.);}`;
const FS_DEPTH=`precision highp float;void main(){vec4 e=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`;
/* light on a surface: shared by things and ground */
const F_LIGHT=`uniform vec3 uL,uAmb,uLc,uE,uFogC;uniform vec2 uFog;uniform float uHS;uniform vec4 uPL[8];uniform vec3 uPC[8];uniform mat4 uSM;uniform float uSx;
#if SHADOW
uniform sampler2D uS;
float dz(vec2 u){return dot(texture2D(uS,u),vec4(1.,1./255.,1./65025.,1./16581375.));}
float shade(vec3 w,float nl){vec3 s=(uSM*vec4(w,1.)).xyz*.5+.5;vec2 e=abs(s.xy-.5);if(max(e.x,e.y)>.49)return 1.;float b=s.z-.0022-.004*(1.-nl),r=0.;
#if SHADOW==9
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)r+=step(b,dz(s.xy+vec2(i,j)*uSx*1.25));r/=9.;
#else
 r=(step(b,dz(s.xy+vec2(-.7,-.3)*uSx))+step(b,dz(s.xy+vec2(.3,-.7)*uSx))+step(b,dz(s.xy+vec2(.7,.3)*uSx))+step(b,dz(s.xy+vec2(-.3,.7)*uSx)))*.25;
#endif
 return mix(r,1.,smoothstep(.4,.49,max(e.x,e.y)));}
#else
float shade(vec3 w,float nl){return 1.;}
#endif
vec3 light(vec3 w,vec3 n,vec3 v,float gloss,float shine,out vec3 sp){float nl=max(dot(n,uL),0.);float sh=nl>0.?shade(w,nl):1.;
 vec3 c=uAmb*(.62+.38*n.y)+uLc*nl*sh;sp=uLc*pow(max(dot(n,normalize(uL+v)),0.),shine)*gloss*sh;
 for(int i=0;i<8;i++){float R=uPL[i].w;if(R<=0.)break;vec3 d=uPL[i].xyz-w;float r2=dot(d,d),f=1.-r2/(R*R);if(f>0.){vec3 l=d*inversesqrt(r2+1.);f*=f;c+=uPC[i]*f*(.22+.78*max(dot(n,l),0.))*(1.-.5*smoothstep(26.,4.,sqrt(r2)));sp+=uPC[i]*f*pow(max(dot(n,normalize(l+v)),0.),shine)*gloss;}}
 return c;}
vec3 foggy(vec3 c,float d){return mix(c,uFogC,clamp((d-uFog.x)/(uFog.y-uFog.x),0.,1.));}
`;
const FS_LIT=`precision highp float;uniform sampler2D uT;varying vec4 vC,vN,vW;varying vec3 vA;varying vec2 vU;
`+F_LIGHT+`void main(){vec4 t=texture2D(uT,vU);vec3 c=vC.rgb*t.rgb;
 if(vN.w>=-.5){vec3 n=normalize(vN.xyz),v=normalize(uE-vW.xyz),sp;c=c*light(vW.xyz,n,v,.3,22.,sp)+sp;
  if(vN.w>0.){float r=1.-max(dot(n,v),0.);c+=(uLc*.7+uAmb*.5)*r*r*r*vN.w*1.5;}}
 c+=vA;gl_FragColor=vec4(foggy(c,vW.w)*uHS,vC.a*t.a);}`;
const FS_FX=`precision mediump float;uniform sampler2D uT;uniform vec2 uFog;uniform float uHS;varying vec4 vC,vN,vW;varying vec3 vA;varying vec2 vU;
void main(){vec4 t=texture2D(uT,vU);float f=clamp((vW.w-uFog.x)/(uFog.y-uFog.x),0.,1.);gl_FragColor=vec4((vC.rgb*t.rgb+vA)*(1.-f)*uHS,vC.a*t.a);}`;
/* the ground is one big sheet; its texture is laid at three sizes so it never reads as a tile. Alpha is height, and at
   the very top of the range, glow. */
const FS_GROUND=`precision highp float;uniform sampler2D uT;uniform vec4 uG;varying vec4 vC,vN,vW;varying vec3 vA;varying vec2 vU;
`+F_LIGHT+`void main(){vec2 p=vW.xz;vec2 u=p*uG.x;vec4 a=texture2D(uT,u);vec4 b=texture2D(uT,vec2(-u.y,u.x)*2.73+.37);float m=texture2D(uT,p*uG.x*.137+.21).a+texture2D(uT,vec2(p.y,-p.x)*uG.x*.061).a;
 float k=uG.w;vec3 c=mix(a.rgb,a.rgb*(.55+b.a*.9),k)*(.62+m*.42);float e=.35*uG.x;
 float h=mix(a.a,a.a*.7+b.a*.3,k),hx=texture2D(uT,u+vec2(e*3.,0.)).a-a.a,hy=texture2D(uT,u+vec2(0.,e*3.)).a-a.a;
 float glow=smoothstep(.9,1.,a.a);vec3 n=normalize(vec3(-hx*uG.y*(1.-glow),1.,-hy*uG.y*(1.-glow))),v=normalize(uE-vW.xyz),sp;
 vec3 q=c*light(vW.xyz,n,v,uG.z*(.3+h),36.,sp)+sp;q=mix(q,a.rgb*1.9,glow);gl_FragColor=vec4(foggy(q,vW.w)*uHS,1.);}`;
const VS_POST=`attribute vec2 aP;varying vec2 v;void main(){v=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
const FS_BRIGHT=`precision mediump float;uniform sampler2D uT;uniform vec2 uP;uniform float uHS;varying vec2 v;
void main(){vec3 c=(texture2D(uT,v+uP*vec2(-1.,-1.)).rgb+texture2D(uT,v+uP*vec2(1.,-1.)).rgb+texture2D(uT,v+uP*vec2(-1.,1.)).rgb+texture2D(uT,v+uP).rgb)*.25/uHS;c=min(c,vec3(4.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.72,1.5,l)*uHS,1.);}`;
const FS_DOWN=`precision mediump float;uniform sampler2D uT;uniform vec2 uP;varying vec2 v;
void main(){gl_FragColor=(texture2D(uT,v)*4.+texture2D(uT,v+uP*vec2(-1.,-1.))+texture2D(uT,v+uP*vec2(1.,-1.))+texture2D(uT,v+uP*vec2(-1.,1.))+texture2D(uT,v+uP))*.125;}`;
const FS_UP=`precision mediump float;uniform sampler2D uT;uniform vec2 uP;varying vec2 v;
void main(){gl_FragColor=vec4((texture2D(uT,v+uP*vec2(-2.,0.)).rgb+texture2D(uT,v+uP*vec2(2.,0.)).rgb+texture2D(uT,v+uP*vec2(0.,2.)).rgb+texture2D(uT,v+uP*vec2(0.,-2.)).rgb+2.*(texture2D(uT,v+uP*vec2(-1.,-1.)).rgb+texture2D(uT,v+uP*vec2(1.,-1.)).rgb+texture2D(uT,v+uP*vec2(-1.,1.)).rgb+texture2D(uT,v+uP).rgb))/12.,1.);}`;
const FS_FINAL=`precision highp float;uniform sampler2D uT,uB;uniform float uHS,uBl,uT0,uAsp;uniform vec3 uLift,uGain;varying vec2 v;
void main(){vec3 c=texture2D(uT,v).rgb/uHS+texture2D(uB,v).rgb/uHS*uBl;c=c*uGain+uLift*.06;
 c*=.8;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c=mix(c,c*c*(3.-2.*c),.22);c=clamp(c,0.,1.);
 vec2 q=(v-.5)*vec2(min(1.,uAsp),min(1.,1./uAsp))*1.0;float d=dot(v-.5,v-.5);c*=1.-smoothstep(.18,.62,d)*.55;
 c+=(fract(sin(dot(v*917.+uT0,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;gl_FragColor=vec4(c,1.);}`;
const PRG={};let texWhite=null,curTex=null,INST=null,postBuf=null;
const ATTR=['aP','aN','aC','aU','aJ','iA','iB','iC','iT','iD','iN'];
function mkProg(vs,fs,post){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(o));return o};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));if(post)gl.bindAttribLocation(p,0,'aP');else ATTR.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}
 gl.useProgram(p);if(u.uT)gl.uniform1i(u.uT,0);if(u.uS)gl.uniform1i(u.uS,1);if(u.uB)gl.uniform1i(u.uB,1);return{p,u}}
let progKey=-1;
function buildPrograms(){const q=QL[GFX.q],k=q.sm?q.pcf:0;if(k===progKey)return;progKey=k;const d='#define SHADOW '+k+'\n';PRG.lit=mkProg(VS_LIT,d+FS_LIT);PRG.ground=mkProg(VS_LIT,d+FS_GROUND);
 if(!PRG.fx){PRG.fx=mkProg(VS_LIT,FS_FX);PRG.depth=mkProg(VS_DEPTH,FS_DEPTH);PRG.bright=mkProg(VS_POST,FS_BRIGHT,1);PRG.down=mkProg(VS_POST,FS_DOWN,1);PRG.up=mkProg(VS_POST,FS_UP,1);PRG.final=mkProg(VS_POST,FS_FINAL,1)}}
function glInit(){if(!gl)return;GFX.gl2=typeof WebGL2RenderingContext!=='undefined'&&gl instanceof WebGL2RenderingContext;
 if(GFX.gl2){INST={vertexAttribDivisorANGLE:(i,d)=>gl.vertexAttribDivisor(i,d),drawArraysInstancedANGLE:(m,f,n,c)=>gl.drawArraysInstanced(m,f,n,c)};GFX.hdr=!!gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear')}
 else INST=gl.getExtension('ANGLE_instanced_arrays');
 for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);if(INST)for(let i=5;i<11;i++)INST.vertexAttribDivisorANGLE(i,1);
 texWhite=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texWhite);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 postBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,postBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gfxPick()}
/* bilinear, mip-mapped, repeating */
function mkTex(canvas,clampEdge){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);texMode(clampEdge);return t}
function texMode(clampEdge){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const w=clampEdge?gl.CLAMP_TO_EDGE:gl.REPEAT;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);curTex=null}
/* ---------- where it is drawn: a bright-capable picture, a shadow map, and a chain of small ones for the glow ---------- */
function target(w,h,hdr,filt){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(hdr)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const [k,v] of[[gl.TEXTURE_MIN_FILTER,filt],[gl.TEXTURE_MAG_FILTER,filt],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);curTex=null;return{t,f,w,h}}
function depthBuf(w,h,ms){const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);if(ms)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,gl.DEPTH_COMPONENT24,w,h);else gl.renderbufferStorage(gl.RENDERBUFFER,GFX.gl2?gl.DEPTH_COMPONENT24:gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);return r}
const TG={};
function drop(o){if(!o)return;if(o.t)gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f);if(o.r)gl.deleteRenderbuffer(o.r);if(o.c)gl.deleteRenderbuffer(o.c)}
function gfxTargets(){if(GFX.q<0||!gl)return;const q=QL[GFX.q],w=cv.width,h=cv.height;gl.activeTexture(gl.TEXTURE0);
 for(const k of['scene','ms'])drop(TG[k]);(TG.bl||[]).forEach(drop);TG.ms=null;
 let hdr=GFX.hdr;const mk=()=>{TG.scene=target(w,h,hdr,gl.LINEAR);TG.scene.r=depthBuf(w,h,0);return gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE};
 if(!mk()&&hdr){drop(TG.scene);hdr=GFX.hdr=false;mk()}
 if(GFX.gl2&&q.ms){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);const c=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,c);const n=Math.min(q.ms,gl.getParameter(gl.MAX_SAMPLES));gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,hdr?gl.RGBA16F:gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);const r=depthBuf(w,h,n);TG.ms={f,c,r};if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE||gl.getError()){drop(TG.ms);TG.ms=null}}
 TG.bl=[];if(q.bloom){let a=w,b=h;for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);TG.bl.push(target(a,b,hdr,gl.LINEAR))}}
 if(q.sm!==(TG.sh?TG.sh.w:0)){drop(TG.sh);TG.sh=null;if(q.sm){TG.sh=target(q.sm,q.sm,false,gl.NEAREST);TG.sh.r=depthBuf(q.sm,q.sm,0)}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);curTex=null}
/* ---------- the frame's lights ---------- */
const LT={p:new Float32Array(32),c:new Float32Array(24),n:0},SMM=m4();
let KEYL=null; /* the keeper's light: things near it throw a long shadow away from it */
function addLight(x,y,z,r,c,k){if(LT.n>=8||r<=1||k<=0)return;const i=LT.n++;c=hex(c);LT.p[i*4]=x;LT.p[i*4+1]=y;LT.p[i*4+2]=z;LT.p[i*4+3]=r;LT.c[i*3]=c[0]*k;LT.c[i*3+1]=c[1]*k;LT.c[i*3+2]=c[2]*k}
const GRADE={d:{lift:[.2,.3,.9],gain:[1,1,1.04]}};
/* ---------- frame ---------- */
const WHITE=[1,1,1],BLACK=[0,0,0];
let lightDir=[.35,.8,.48],lightCol=[.75,.72,.68],ambCol=[.42,.4,.46];
function setLight(dir,col,amb){const l=Math.hypot(dir[0],dir[1],dir[2]);lightDir=[dir[0]/l,dir[1]/l,dir[2]/l];lightCol=col;ambCol=amb}
function setFog(c,near,far){GL3.fogC=hex(c);GL3.fog=[near,far]}
let ribBuf=null;
function ribbon(a,b,c,d,ca,cb,cc,cd){const V=GL3.rib,P=(q,col)=>V.push(q[0],q[1],q[2],0,1,0,col[0],col[1],col[2],0,0);P(a,ca);P(b,cb);P(c,cc);P(a,ca);P(c,cc);P(d,cd)}
function vptr(){gl.vertexAttribPointer(0,3,gl.FLOAT,false,44,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,44,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,44,24);gl.vertexAttribPointer(3,2,gl.FLOAT,false,44,36)}
function useTex(t){if(curTex!==t){gl.bindTexture(gl.TEXTURE_2D,t);curTex=t}}
function plain(){for(let i=4;i<11;i++)gl.disableVertexAttribArray(i);gl.vertexAttrib4f(4,0,0,0,0);gl.vertexAttrib4f(5,1,0,0,0);gl.vertexAttrib4f(6,0,1,0,0);gl.vertexAttrib4f(7,0,0,1,0);gl.vertexAttrib4f(8,1,1,1,0);gl.vertexAttrib4f(9,0,0,0,1);gl.vertexAttrib4f(10,0,0,0,0)}
function drawRibbons(){if(!GL3.rib.length)return;if(!ribBuf)ribBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ribBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(GL3.rib),gl.DYNAMIC_DRAW);
 vptr();plain();useTex(texWhite);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,GL3.rib.length/11);GL3.calls++;gl.enable(gl.CULL_FACE)}
function frameBegin(){GL3.rib.length=0;GL3.calls=0;GL3.gnd=null;LT.n=0;LT.p.fill(0);KEYL=null;mId();_sp=0;for(const k in Q)Q[k].reset()}
/* ---------- batches ----------
   solid: opaque, any order. grass: opaque, throws no shadow. floor: light pools flat on the ground. alpha: smoke and splats,
   in the order they came. emo: pictures that face the camera. glow: everything additive, any order. A batch is one mesh with one texture. */
const ISZ=24;
function Batches(ordered){this.runs=[];this.n=0;this.ordered=ordered;this.at=new Map()}
Batches.prototype.reset=function(){this.n=0;this.at.clear()};
Batches.prototype.run=function(mesh,tex,cull){
 if(this.ordered){const l=this.n?this.runs[this.n-1]:null;if(l&&l.mesh===mesh&&l.tex===tex&&l.cull===cull)return l}
 else{let r=this.at.get(mesh);while(r){if(r.tex===tex&&r.cull===cull)return r;r=r.next}}
 let r=this.runs[this.n];if(!r)r=this.runs[this.n]={d:new Float32Array(ISZ*8),n:0,off:0};this.n++;r.mesh=mesh;r.tex=tex;r.cull=cull;r.n=0;r.next=null;
 if(!this.ordered){r.next=this.at.get(mesh)||null;this.at.set(mesh,r)}return r};
const Q={solid:new Batches(false),grass:new Batches(false),floor:new Batches(false),alpha:new Batches(true),emo:new Batches(false),glow:new Batches(false)};
function put(r,m,o){let d=r.d,i=r.n*ISZ;if(i+ISZ>d.length){const e=new Float32Array(d.length*2);e.set(d);d=r.d=e}r.n++;
 d[i]=m[0];d[i+1]=m[4];d[i+2]=m[8];d[i+3]=m[12];d[i+4]=m[1];d[i+5]=m[5];d[i+6]=m[9];d[i+7]=m[13];d[i+8]=m[2];d[i+9]=m[6];d[i+10]=m[10];d[i+11]=m[14];
 const c=o&&o.c||WHITE,f=o&&o.add||0;d[i+12]=c[0];d[i+13]=c[1];d[i+14]=c[2];d[i+15]=o&&o.unlit?-1:o&&o.rim||0;
 if(typeof f==='number')d[i+16]=d[i+17]=d[i+18]=f;else{d[i+16]=f[0];d[i+17]=f[1];d[i+18]=f[2]}d[i+19]=o&&o.a!==undefined?o.a:1;
 const p=o&&o.an;if(p){d[i+20]=p[0];d[i+21]=p[1];d[i+22]=p[2];d[i+23]=p[3]}else d[i+20]=d[i+21]=d[i+22]=d[i+23]=0}
let instBuf=null,instAll=new Float32Array(ISZ*1024);
function upload(){let t=0;for(const k in Q){const q=Q[k];for(let i=0;i<q.n;i++){q.runs[i].off=t;t+=q.runs[i].n*ISZ}}
 if(t>instAll.length)instAll=new Float32Array(t*2);for(const k in Q){const q=Q[k];for(let i=0;i<q.n;i++){const r=q.runs[i];instAll.set(r.d.subarray(0,r.n*ISZ),r.off)}}
 if(!INST)return;if(!instBuf)instBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instBuf);gl.bufferData(gl.ARRAY_BUFFER,instAll.subarray(0,t),gl.STREAM_DRAW)}
function flush(q){for(let i=0;i<q.n;i++){const r=q.runs[i],m=r.mesh;gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);vptr();
  if(m.jb){gl.enableVertexAttribArray(4);gl.bindBuffer(gl.ARRAY_BUFFER,m.jb);gl.vertexAttribPointer(4,4,gl.FLOAT,false,16,0)}else{gl.disableVertexAttribArray(4);gl.vertexAttrib4f(4,0,0,0,0)}
  useTex(r.tex);if(!r.cull)gl.disable(gl.CULL_FACE);
  if(INST){gl.bindBuffer(gl.ARRAY_BUFFER,instBuf);for(let a=0;a<6;a++){gl.enableVertexAttribArray(5+a);gl.vertexAttribPointer(5+a,4,gl.FLOAT,false,ISZ*4,r.off*4+a*16)}INST.drawArraysInstancedANGLE(gl.TRIANGLES,0,m.n,r.n);GL3.calls++}
  else for(let j=0;j<r.n;j++){const o=r.off+j*ISZ;for(let a=0;a<6;a++){gl.disableVertexAttribArray(5+a);gl.vertexAttrib4f(5+a,instAll[o+a*4],instAll[o+a*4+1],instAll[o+a*4+2],instAll[o+a*4+3])}gl.drawArrays(gl.TRIANGLES,0,m.n);GL3.calls++}
  if(!r.cull)gl.enable(gl.CULL_FACE)}}
/* solid things: batched with the current matrix */
function draw(mesh,o){if(mesh)put(Q.solid.run(mesh,o&&o.tex||texWhite,true),GL3.m,o)}
/* see-through and glowing things: drawn after everything solid */
function drawTM(mesh,m,o){const q=o.glow?(mesh===MESH.flat?Q.floor:Q.glow):mesh===MESH.quad?Q.emo:Q.alpha;put(q.run(mesh,o.tex||texWhite,!o.nocull),m,o)}
function drawT(mesh,o){if(mesh)drawTM(mesh,GL3.m,o||{})}
/* moonlight's view of the field: square on to the light, held to whole texels so shadows do not crawl */
function shadowView(g){const L=lightDir,R_=g.R,Z=420;let rx=L[2],rz=-L[0],l=Math.hypot(rx,rz)||1;rx/=l;rz/=l;const ux=L[1]*rz,uy=L[2]*rx-L[0]*rz,uz=-L[1]*rx,px=2*R_/TG.sh.w;
 const ox=Math.round((rx*g.x+rz*g.z)/px)*px,oy=Math.round((ux*g.x+uz*g.z)/px)*px,oz=L[0]*g.x+L[2]*g.z,m=SMM;
 m[0]=rx/R_;m[4]=0;m[8]=rz/R_;m[12]=-ox/R_;m[1]=ux/R_;m[5]=uy/R_;m[9]=uz/R_;m[13]=-oy/R_;m[2]=-L[0]/Z;m[6]=-L[1]/Z;m[10]=-L[2]/Z;m[14]=oz/Z;m[3]=m[7]=m[11]=0;m[15]=1}
function setCommon(P,hs){gl.useProgram(P.p);const u=P.u;gl.uniformMatrix4fv(u.uVP,false,GL3.vp);const h=KEYL;gl.uniform4f(u.uHero,h?h.x:1e5,0,h?h.z:1e5,1);gl.uniform1f(u.uTime,GT);if(u.uHS)gl.uniform1f(u.uHS,hs);if(u.uFog)gl.uniform2f(u.uFog,GL3.fog[0],GL3.fog[1]);
 if(!u.uL)return;gl.uniform3fv(u.uL,lightDir);gl.uniform3fv(u.uAmb,ambCol);gl.uniform3fv(u.uLc,lightCol);gl.uniform3fv(u.uE,GL3.eye);gl.uniform3fv(u.uFogC,GL3.fogC);gl.uniform4fv(u.uPL,LT.p);gl.uniform3fv(u.uPC,LT.c);
 if(u.uSM){gl.uniformMatrix4fv(u.uSM,false,SMM);gl.uniform1f(u.uSx,1/TG.sh.w)}}
function tri(){gl.drawArrays(gl.TRIANGLES,0,3);GL3.calls++}
function frameEnd(){if(!TG.scene||TG.scene.w!==cv.width||TG.scene.h!==cv.height)gfxTargets();const hs=GFX.hdr?1:.5,sh=TG.sh,g=GL3.gnd||{x:0,z:0,R:180,pl:'hollow'};upload();
 gl.disable(gl.BLEND);gl.depthMask(true);
 if(sh){shadowView(g);gl.bindFramebuffer(gl.FRAMEBUFFER,sh.f);gl.viewport(0,0,sh.w,sh.h);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);setCommon(PRG.depth,1);gl.uniformMatrix4fv(PRG.depth.u.uVP,false,SMM);flush(Q.solid);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sh.t);gl.activeTexture(gl.TEXTURE0)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,(TG.ms||TG.scene).f);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(GL3.fogC[0]*hs,GL3.fogC[1]*hs,GL3.fogC[2]*hs,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 setCommon(PRG.lit,hs);flush(Q.solid);gl.disable(gl.CULL_FACE);flush(Q.grass);gl.enable(gl.CULL_FACE);
 if(GL3.gnd){const G_=groundOf(g.pl);setCommon(PRG.ground,hs);gl.uniform4f(PRG.ground.u.uG,1/G_.sz,G_.bump,G_.gloss,G_.mix);gl.bindBuffer(gl.ARRAY_BUFFER,sheet().buf);vptr();plain();gl.vertexAttrib4f(5,1,0,0,g.x);gl.vertexAttrib4f(7,0,0,1,g.z);useTex(G_.t);gl.drawArrays(gl.TRIANGLES,0,6);GL3.calls++}
 gl.enable(gl.BLEND);gl.depthMask(false);
 setCommon(PRG.fx,hs);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);flush(Q.floor);
 setCommon(PRG.lit,hs);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);flush(Q.alpha);flush(Q.emo);
 gl.useProgram(PRG.fx.p);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);flush(Q.glow);drawRibbons();
 gl.disable(gl.BLEND);post(hs);gl.depthMask(true);gl.enable(gl.DEPTH_TEST)}
function post(hs){const w=cv.width,h=cv.height;gl.disable(gl.DEPTH_TEST);
 if(TG.ms){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,TG.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,TG.scene.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST)}
 for(let i=1;i<11;i++)gl.disableVertexAttribArray(i);gl.bindBuffer(gl.ARRAY_BUFFER,postBuf);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
 const B=TG.bl,pass=(P,src,dst)=>{gl.useProgram(P.p);gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.w,dst.h);curTex=null;useTex(src.t);gl.uniform2f(P.u.uP,1/src.w,1/src.h);if(P.u.uHS)gl.uniform1f(P.u.uHS,hs);tri()};
 if(B.length){pass(PRG.bright,TG.scene,B[0]);for(let i=1;i<B.length;i++)pass(PRG.down,B[i-1],B[i]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=B.length-1;i>0;i--)pass(PRG.up,B[i],B[i-1]);gl.disable(gl.BLEND)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);const P=PRG.final,G_=GRADE[(GL3.gnd||{}).pl]||GRADE.d;gl.useProgram(P.p);curTex=null;useTex(TG.scene.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,B.length?B[0].t:texWhite);gl.activeTexture(gl.TEXTURE0);
 gl.uniform1f(P.u.uHS,hs);gl.uniform1f(P.u.uBl,B.length?.14:0);gl.uniform1f(P.u.uT0,GT%7);gl.uniform1f(P.u.uAsp,w/h);gl.uniform3fv(P.u.uLift,G_.lift);gl.uniform3fv(P.u.uGain,G_.gain);tri();
 for(let i=1;i<4;i++)gl.enableVertexAttribArray(i);curTex=null}
/* camera-facing sprite quad (needs MESH.quad from models.js) */
const _bb=m4(),_so={c:null,a:1,unlit:true,glow:false,nocull:true,tex:null};
function face4(x,y,z,s,h){const r=GL3.right,u=GL3.up,f=GL3.fwd,b=_bb;b[0]=r[0]*s;b[1]=r[1]*s;b[2]=r[2]*s;b[4]=u[0]*h;b[5]=u[1]*h;b[6]=u[2]*h;b[8]=-f[0];b[9]=-f[1];b[10]=-f[2];b[12]=x;b[13]=y;b[14]=z;return b}
function sprite(x,y,z,s,c,a,glow,sy){_so.c=c;_so.a=a===undefined?1:a;_so.glow=!!glow;_so.tex=TEXGLOW;drawTM(MESH.quad,face4(x,y,z,s,sy||s),_so)}
