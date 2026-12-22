/* =====================================================================
   LIGHTSWARM 64 (Rootdeep 64 engine; renderer state renamed RN -> GL3 so the cartridge keeps its RN) — engine
   A tiny WebGL renderer built for one look: late-90s cartridge 3D.
   Low internal resolution stretched soft, Gouraud vertex lighting,
   vertex-colour gradients, bilinear low-res textures, distance fog,
   blob shadows. No libraries; everything is drawn from code.
   ===================================================================== */
'use strict';
const cv=document.getElementById('gl'),hudCv=document.getElementById('hud'),stage=document.getElementById('stage');
const gl=cv.getContext('webgl',{antialias:false,alpha:false,depth:true,preserveDrawingBuffer:false})||cv.getContext('experimental-webgl');
const hx=hudCv.getContext('2d');
const R=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
function hex(c){if(Array.isArray(c))return c;const n=parseInt(c.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
function shade(c,k){c=hex(c);return[c[0]*k,c[1]*k,c[2]*k]}
function mix3(a,b,t){a=hex(a);b=hex(b);return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}

/* ---------- matrices (column-major) ---------- */
function m4(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}
function m4mul(a,b,o){
 const a0=a[0],a1=a[1],a2=a[2],a3=a[3],a4=a[4],a5=a[5],a6=a[6],a7=a[7],a8=a[8],a9=a[9],a10=a[10],a11=a[11],a12=a[12],a13=a[13],a14=a[14],a15=a[15];
 for(let i=0;i<4;i++){const b0=b[i*4],b1=b[i*4+1],b2=b[i*4+2],b3=b[i*4+3];
  o[i*4]=a0*b0+a4*b1+a8*b2+a12*b3;o[i*4+1]=a1*b0+a5*b1+a9*b2+a13*b3;o[i*4+2]=a2*b0+a6*b1+a10*b2+a14*b3;o[i*4+3]=a3*b0+a7*b1+a11*b2+a15*b3}
 return o}
function m4persp(fov,asp,n,f){const t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o}
function m4look(e,c,u){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2],l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;
 let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz)||1;xx/=l;xy/=l;xz/=l;
 const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
 return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])}

/* ---------- mesh builder ---------- */
function MB(){this.v=[];this.m=null;this.parts=[]}
const MESHES=[]; /* every mesh, until the rig has looked at them */
MB.prototype.xf=function(tx,ty,tz,rx,ry,rz){ /* local transform for the shapes that follow */
 rx=rx||0;ry=ry||0;rz=rz||0;const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
 /* R = Ry * Rx * Rz */
 this.m=[cy*cz+sy*sx*sz,cx*sz,-sy*cz+cy*sx*sz, -cy*sz+sy*sx*cz,cx*cz,sy*sz+cy*sx*cz, sy*cx,-sx,cy*cx, tx,ty,tz];return this};
MB.prototype.rst=function(){this.m=null;return this};
MB.prototype.p=function(x,y,z,nx,ny,nz,c,u,v){const m=this.m;
 if(m){const X=m[0]*x+m[3]*y+m[6]*z+m[9],Y=m[1]*x+m[4]*y+m[7]*z+m[10],Z=m[2]*x+m[5]*y+m[8]*z+m[11];
  const NX=m[0]*nx+m[3]*ny+m[6]*nz,NY=m[1]*nx+m[4]*ny+m[7]*nz,NZ=m[2]*nx+m[5]*ny+m[8]*nz;x=X;y=Y;z=Z;nx=NX;ny=NY;nz=NZ}
 this.v.push(x,y,z,nx,ny,nz,c[0],c[1],c[2],u||0,v||0)};
MB.prototype.quad=function(a,b,c,d,ca,cb,cc,cd,uv){ /* a,b,c,d counter-clockwise; flat normal */
 const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
 let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
 ca=hex(ca);cb=cb?hex(cb):ca;cc=cc?hex(cc):ca;cd=cd?hex(cd):ca;uv=uv||[0,0,0,0,0,0,0,0];
 const P=(q,c,i)=>this.p(q[0],q[1],q[2],nx,ny,nz,c,uv[i*2],uv[i*2+1]);
 P(a,ca,0);P(b,cb,1);P(c,cc,2);P(a,ca,0);P(c,cc,2);P(d,cd,3);return this};
/* box centred on (x,y,z); c = colour, c2 = optional top colour (vertex gradient) */
MB.prototype.box=function(x,y,z,w,h,d,c,c2){const a=w/2,b=h/2,e=d/2;c=hex(c);c2=c2?hex(c2):c;const dk=shade(c,.82);
 const x0=x-a,x1=x+a,y0=y-b,y1=y+b,z0=z-e,z1=z+e;
 this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],c,c,c2,c2);   /* front +z */
 this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],c,c,c2,c2);   /* back */
 this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],c,c,c2,c2);   /* right */
 this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],c,c,c2,c2);   /* left */
 this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],c2,c2,c2,c2); /* top */
 this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],dk,dk,dk,dk); /* bottom */
 return this};
/* cylinder / cone: base centre (x,y,z), radii r0 (bottom) r1 (top), smooth sides */
MB.prototype.cyl=function(x,y,z,r0,r1,h,seg,c,c2,nocap){c=hex(c);c2=c2?hex(c2):c;const sl=(r0-r1)/h;
 for(let i=0;i<seg;i++){const a0=i/seg*6.2832,a1=(i+1)/seg*6.2832,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
  const n0=1/Math.hypot(1,sl),A=[x+c0*r0,y,z+s0*r0],B=[x+c1*r0,y,z+s1*r0],C=[x+c1*r1,y+h,z+s1*r1],D=[x+c0*r1,y+h,z+s0*r1];
  this.p(A[0],A[1],A[2],c0*n0,sl*n0,s0*n0,c);this.p(C[0],C[1],C[2],c1*n0,sl*n0,s1*n0,c2);this.p(B[0],B[1],B[2],c1*n0,sl*n0,s1*n0,c);
  this.p(A[0],A[1],A[2],c0*n0,sl*n0,s0*n0,c);this.p(D[0],D[1],D[2],c0*n0,sl*n0,s0*n0,c2);this.p(C[0],C[1],C[2],c1*n0,sl*n0,s1*n0,c2);
  if(!nocap){if(r1>0.01){this.p(x,y+h,z,0,1,0,c2);this.p(C[0],C[1],C[2],0,1,0,c2);this.p(D[0],D[1],D[2],0,1,0,c2)}
   if(r0>0.01){const k=shade(c,.8);this.p(x,y,z,0,-1,0,k);this.p(A[0],A[1],A[2],0,-1,0,k);this.p(B[0],B[1],B[2],0,-1,0,k)}}}
 return this};
/* ellipsoid centred on (x,y,z); colour runs c (bottom) -> c2 (top) */
MB.prototype.sph=function(x,y,z,rx,ry,rz,seg,rings,c,c2){c=hex(c);c2=c2?hex(c2):c;
 const P=(i,j)=>{const th=i/seg*6.2832,ph=j/rings*3.14159,sp=Math.sin(ph),nx=Math.cos(th)*sp,ny=Math.cos(ph),nz=Math.sin(th)*sp;
  return[x+nx*rx,y+ny*ry,z+nz*rz,nx,ny,nz,mix3(c,c2,(ny+1)/2)]};
 const E=q=>this.p(q[0],q[1],q[2],q[3],q[4],q[5],q[6]);
 for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const a=P(i,j),b=P(i+1,j),d=P(i,j+1),e=P(i+1,j+1);
  if(j>0){E(a);E(b);E(d)}if(j<rings-1){E(b);E(e);E(d)}}
 return this};
for(const k of['box','cyl','sph','quad']){const f=MB.prototype[k];MB.prototype[k]=function(){if(this._in)return f.apply(this,arguments);this._in=1;const s=this.v.length/11;f.apply(this,arguments);this._in=0;this.parts.push([s,this.v.length/11,k]);return this}}
MB.prototype.done=function(){const buf=gl.createBuffer(),v=new Float32Array(this.v);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
 const m={buf,n:v.length/11,jb:null,rig:null,src:{v,parts:this.parts}};MESHES.push(m);return m};

/* ---------- shader ---------- */
/* Everything is drawn in batches: all copies of one mesh go to the card in a single call, each with its own place,
   tint, glow and pose. aJ is the joint a vertex hangs from (rig.js): x side or pivot x, y pivot y, z pivot z, w kind
   (1 leg, 2 arm, 3 wing, 4 rotor, 5 tail, 6 foot). iN is the pose: stride phase, stride size, strike 0..1, clock. */
const VS=`attribute vec3 aP,aN,aC;attribute vec2 aU;attribute vec4 aJ,iA,iB,iC,iT,iD,iN;
uniform mat4 uVP;uniform vec3 uL,uAmb,uLc,uE;uniform vec2 uFog;
varying vec4 vC;varying vec2 vU;varying float vF;
void main(){vec3 p=aP,n=aN;float k=aJ.w;
 if(k>.5){float sd=aJ.x<0.?3.14159:0.;
  if(k<2.5){float a=k<1.5?sin(iN.x+sd)*iN.y:-sin(iN.x+sd)*iN.y*.75-iN.z*(aJ.x>0.?2.:1.);float c=cos(a),s=sin(a);
   vec2 q=p.yz-aJ.yz;p.yz=aJ.yz+vec2(c*q.x-s*q.y,s*q.x+c*q.y);n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);}
  else if(k<3.5){float a=sin(iN.w)*.8*(aJ.x<0.?-1.:1.),c=cos(a),s=sin(a);vec2 q=p.xy-aJ.xy;p.xy=aJ.xy+vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
  else if(k<4.5){float a=iN.w*1.7,c=cos(a),s=sin(a);vec2 q=p.xz-aJ.xz;p.xz=aJ.xz+vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
  else if(k<5.5){float a=sin(iN.w*.6)*(.18+.3*iN.y),c=cos(a),s=sin(a);float qz=p.z-aJ.z,x=p.x;p.x=c*x-s*qz;p.z=aJ.z+s*x+c*qz;}
  else{float a=iN.x+sd;p.y+=max(0.,sin(a))*aJ.y*iN.y*1.6;p.z+=cos(a)*aJ.y*iN.y*1.2;}}
 vec4 h=vec4(p,1.);vec3 w=vec3(dot(iA,h),dot(iB,h),dot(iC,h));gl_Position=uVP*vec4(w,1.);
 vec3 lit=vec3(1.),rim=vec3(0.);
 if(iT.w>=0.){n=normalize(vec3(dot(iA.xyz,n),dot(iB.xyz,n),dot(iC.xyz,n)));lit=uAmb+uLc*max(dot(n,uL),0.);
  if(iT.w>0.){float r=1.-max(dot(n,normalize(uE-w)),0.);rim=vec3(.55,.6,.95)*r*r*iT.w;}}
 vC=vec4(aC*iT.rgb*lit+iD.rgb+rim,iD.a);vU=aU;
 vF=clamp((gl_Position.w-uFog.x)/(uFog.y-uFog.x),0.,1.);}`;
const FS=`precision mediump float;uniform sampler2D uT;uniform vec3 uFogC;
varying vec4 vC;varying vec2 vU;varying float vF;
void main(){vec4 t=texture2D(uT,vU);gl_FragColor=vec4(mix(vC.rgb*t.rgb,uFogC,vF),vC.a*t.a);}`;
const GL3={m:m4(),vp:m4(),rib:[],calls:0,eye:[0,0,0],right:[1,0,0],up:[0,1,0],fogC:[0,0,0],fog:[300,700],w:320,h:240,asp:4/3,ok:!!gl};
let U={},prog=null,texWhite=null,curTex=null,INST=null;
function glInit(){if(!gl)return;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));
 ['aP','aN','aC','aU','aJ','iA','iB','iC','iT','iD','iN'].forEach((n,i)=>gl.bindAttribLocation(prog,i,n));gl.linkProgram(prog);gl.useProgram(prog);
 for(const n of['uVP','uL','uAmb','uLc','uE','uFog','uT','uFogC'])U[n]=gl.getUniformLocation(prog,n);
 for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);
 INST=gl.getExtension('ANGLE_instanced_arrays');if(INST)for(let i=5;i<11;i++)INST.vertexAttribDivisorANGLE(i,1);
 texWhite=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texWhite);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.uniform1i(U.uT,0)}
/* bilinear, mip-mapped, repeating: the N64 texture look */
function mkTex(canvas,clampEdge){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const w=clampEdge?gl.CLAMP_TO_EDGE:gl.REPEAT;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);curTex=null;return t}

/* ---------- matrix stack ---------- */
const _stk=[];let _sp=0;
function mId(){const m=GL3.m;m.fill(0);m[0]=m[5]=m[10]=m[15]=1}
function mPush(){if(_sp>=_stk.length)_stk.push(m4());_stk[_sp++].set(GL3.m)}
function mPop(){GL3.m.set(_stk[--_sp])}
function mT(x,y,z){const m=GL3.m;m[12]+=m[0]*x+m[4]*y+m[8]*z;m[13]+=m[1]*x+m[5]*y+m[9]*z;m[14]+=m[2]*x+m[6]*y+m[10]*z}
function mS(x,y,z){const m=GL3.m;if(y===undefined)y=z=x;m[0]*=x;m[1]*=x;m[2]*=x;m[4]*=y;m[5]*=y;m[6]*=y;m[8]*=z;m[9]*=z;m[10]*=z}
function mRY(a){const m=GL3.m,c=Math.cos(a),s=Math.sin(a);for(let i=0;i<3;i++){const p=m[i],q=m[8+i];m[i]=c*p-s*q;m[8+i]=s*p+c*q}}
function mRX(a){const m=GL3.m,c=Math.cos(a),s=Math.sin(a);for(let i=4;i<7;i++){const p=m[i],q=m[4+i];m[i]=c*p+s*q;m[4+i]=c*q-s*p}}
function mRZ(a){const m=GL3.m,c=Math.cos(a),s=Math.sin(a);for(let i=0;i<3;i++){const p=m[i],q=m[4+i];m[i]=c*p+s*q;m[4+i]=c*q-s*p}}

/* ---------- frame ---------- */
const WHITE=[1,1,1],BLACK=[0,0,0];
let lightDir=[.35,.8,.48],lightCol=[.75,.72,.68],ambCol=[.42,.4,.46];
function setLight(dir,col,amb){const l=Math.hypot(dir[0],dir[1],dir[2]);lightDir=[dir[0]/l,dir[1]/l,dir[2]/l];lightCol=col;ambCol=amb}
function setFog(c,near,far){GL3.fogC=hex(c);GL3.fog=[near,far]}
function setCam(eye,tgt,fov){const p=m4persp(fov,GL3.asp,4,1400),v=m4look(eye,tgt,[0,1,0]);m4mul(p,v,GL3.vp);GL3.eye=eye;
 GL3.right=[v[0],v[4],v[8]];GL3.up=[v[1],v[5],v[9]];GL3.fwd=[-v[2],-v[6],-v[10]]}
/* trails: double-sided additive ribbons, rebuilt every frame into one buffer */
let ribBuf=null;
function ribbon(a,b,c,d,ca,cb,cc,cd){const V=GL3.rib,P=(q,col)=>V.push(q[0],q[1],q[2],0,1,0,col[0],col[1],col[2],0,0);P(a,ca);P(b,cb);P(c,cc);P(a,ca);P(c,cc);P(d,cd)}
function drawRibbons(){if(!GL3.rib.length)return;if(!ribBuf)ribBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ribBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(GL3.rib),gl.DYNAMIC_DRAW);
 vptr();for(let i=4;i<11;i++)gl.disableVertexAttribArray(i);gl.vertexAttrib4f(4,0,0,0,0);gl.vertexAttrib4f(5,1,0,0,0);gl.vertexAttrib4f(6,0,1,0,0);gl.vertexAttrib4f(7,0,0,1,0);gl.vertexAttrib4f(8,1,1,1,-1);gl.vertexAttrib4f(9,0,0,0,1);gl.vertexAttrib4f(10,0,0,0,0);
 useTex(texWhite);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.uniform3f(U.uFogC,0,0,0);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,GL3.rib.length/11);GL3.calls++;gl.enable(gl.CULL_FACE)}
function vptr(){gl.vertexAttribPointer(0,3,gl.FLOAT,false,44,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,44,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,44,24);gl.vertexAttribPointer(3,2,gl.FLOAT,false,44,36)}
function useTex(t){if(curTex!==t){gl.bindTexture(gl.TEXTURE_2D,t);curTex=t}}
function frameBegin(){GL3.rib.length=0;GL3.calls=0;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(GL3.fogC[0],GL3.fogC[1],GL3.fogC[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.useProgram(prog);gl.uniformMatrix4fv(U.uVP,false,GL3.vp);gl.uniform3fv(U.uL,lightDir);gl.uniform3fv(U.uAmb,ambCol);gl.uniform3fv(U.uLc,lightCol);gl.uniform3fv(U.uE,GL3.eye);
 gl.uniform3fv(U.uFogC,GL3.fogC);gl.uniform2f(U.uFog,GL3.fog[0],GL3.fog[1]);gl.disable(gl.BLEND);gl.depthMask(true);mId();_sp=0;Q.solid.reset();Q.floor.reset();Q.alpha.reset();Q.glow.reset()}
/* ---------- batches ----------
   solid: opaque, any order. floor: light pools flat on the ground. alpha: shadows, smoke, emoji, in the order they
   came. glow: everything additive, any order. A batch is one mesh with one texture. */
const ISZ=24;
function Batches(ordered){this.runs=[];this.n=0;this.ordered=ordered;this.at=new Map()}
Batches.prototype.reset=function(){this.n=0;this.at.clear()};
Batches.prototype.run=function(mesh,tex,cull){
 if(this.ordered){const l=this.n?this.runs[this.n-1]:null;if(l&&l.mesh===mesh&&l.tex===tex&&l.cull===cull)return l}
 else{let r=this.at.get(mesh);while(r){if(r.tex===tex&&r.cull===cull)return r;r=r.next}}
 let r=this.runs[this.n];if(!r)r=this.runs[this.n]={d:new Float32Array(ISZ*8),n:0,off:0};this.n++;r.mesh=mesh;r.tex=tex;r.cull=cull;r.n=0;r.next=null;
 if(!this.ordered){r.next=this.at.get(mesh)||null;this.at.set(mesh,r)}return r};
const Q={solid:new Batches(false),floor:new Batches(false),alpha:new Batches(true),glow:new Batches(false)};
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
function drawTM(mesh,m,o){const q=o.glow?(mesh===MESH.flat?Q.floor:Q.glow):Q.alpha;put(q.run(mesh,o.tex||texWhite,!o.nocull),m,o)}
function drawT(mesh,o){if(mesh)drawTM(mesh,GL3.m,o||{})}
function frameEnd(){upload();flush(Q.solid);gl.enable(gl.BLEND);gl.depthMask(false);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.uniform3f(U.uFogC,0,0,0);flush(Q.floor);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform3fv(U.uFogC,GL3.fogC);flush(Q.alpha);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.uniform3f(U.uFogC,0,0,0);flush(Q.glow);
 drawRibbons();gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform3fv(U.uFogC,GL3.fogC)}
/* camera-facing sprite quad (needs MESH.quad from models.js) */
const _bb=m4(),_so={c:null,a:1,unlit:true,glow:false,nocull:true,tex:null};
function face4(x,y,z,s,h){const r=GL3.right,u=GL3.up,f=GL3.fwd,b=_bb;b[0]=r[0]*s;b[1]=r[1]*s;b[2]=r[2]*s;b[4]=u[0]*h;b[5]=u[1]*h;b[6]=u[2]*h;b[8]=-f[0];b[9]=-f[1];b[10]=-f[2];b[12]=x;b[13]=y;b[14]=z;return b}
function sprite(x,y,z,s,c,a,glow,sy){_so.c=c;_so.a=a===undefined?1:a;_so.glow=!!glow;_so.tex=TEXGLOW;drawTM(MESH.quad,face4(x,y,z,s,sy||s),_so)}
/* world -> HUD (virtual) coordinates */
function project(x,y,z){const m=GL3.vp,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=0.01)return null;
 return{x:((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*VW,y:(1-((m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5+.5))*VH,w}}

/* ---------- layout: 3D canvas at cartridge resolution, HUD crisp on top ---------- */
let VW=400,VH=300,hudS=1,portrait=false;
const IRES=240; /* internal vertical resolution, like a 240p console */
function layout(){const bw=window.innerWidth,bh=window.innerHeight;portrait=bh>bw*1.15;
 let w=bw,h=bh;if(portrait&&document.body.classList.contains('touch')){h=Math.min(Math.round(bw*1.25),bh-290);}
 stage.style.width=w+'px';stage.style.height=h+'px';
 document.body.classList.toggle('portrait',portrait&&document.body.classList.contains('touch'));
 GL3.asp=w/h;GL3.h=IRES;GL3.w=Math.min(520,Math.round(IRES*GL3.asp));cv.width=GL3.w;cv.height=GL3.h;
 const dpr=Math.min(2,window.devicePixelRatio||1);hudCv.width=Math.round(w*dpr);hudCv.height=Math.round(h*dpr);
 VH=300;VW=VH*GL3.asp;if(VW<300){VW=300;VH=VW/GL3.asp}hudS=hudCv.height/VH}
window.addEventListener('resize',layout);window.addEventListener('orientationchange',()=>setTimeout(layout,120));
