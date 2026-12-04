/* THE SEEP: engine. The WebGL core below is Rootdeep 64's renderer, carried over unchanged so the look matches. */
/* =====================================================================
   ROOTDEEP 64 — engine
   A tiny WebGL renderer built for one look: late-90s cartridge 3D.
   Low internal resolution stretched soft, Gouraud vertex lighting,
   vertex-colour gradients, bilinear low-res textures, distance fog,
   blob shadows. No libraries; everything is drawn from code.
   ===================================================================== */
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
function MB(){this.v=[];this.m=null}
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
MB.prototype.done=function(){const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.v),gl.STATIC_DRAW);
 return{buf,n:this.v.length/11}};

/* ---------- shader ---------- */
const VS=`attribute vec3 aP,aN,aC;attribute vec2 aU;
uniform mat4 uVP,uM;uniform vec3 uL,uAmb,uLc,uAdd,uTint;uniform vec2 uFog;uniform float uLit;
varying vec3 vC;varying vec2 vU;varying float vF;
void main(){vec4 w=uM*vec4(aP,1.);gl_Position=uVP*w;
 vec3 n=normalize(mat3(uM)*aN);float d=max(dot(n,uL),0.);
 vec3 lit=mix(vec3(1.),uAmb+uLc*d,uLit);
 vC=aC*uTint*lit+uAdd;vU=aU;
 vF=clamp((gl_Position.w-uFog.x)/(uFog.y-uFog.x),0.,1.);}`;
const FS=`precision mediump float;uniform sampler2D uT;uniform vec3 uFogC;uniform float uA;
varying vec3 vC;varying vec2 vU;varying float vF;
void main(){vec4 t=texture2D(uT,vU);gl_FragColor=vec4(mix(vC*t.rgb,uFogC,vF),uA*t.a);}`;
const RN={m:m4(),stack:[],vp:m4(),tq:[],eye:[0,0,0],right:[1,0,0],up:[0,1,0],fogC:[0,0,0],fog:[300,700],w:320,h:240,asp:4/3,ok:!!gl};
let U={},prog=null,texWhite=null,curTex=null;
function glInit(){if(!gl)return;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));
 ['aP','aN','aC','aU'].forEach((n,i)=>gl.bindAttribLocation(prog,i,n));gl.linkProgram(prog);gl.useProgram(prog);
 for(const n of['uVP','uM','uL','uAmb','uLc','uAdd','uTint','uFog','uLit','uT','uFogC','uA'])U[n]=gl.getUniformLocation(prog,n);
 for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);
 texWhite=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texWhite);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.uniform1i(U.uT,0)}
/* bilinear, mip-mapped, repeating: the N64 texture look */
function mkTex(canvas,clampEdge){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const w=clampEdge?gl.CLAMP_TO_EDGE:gl.REPEAT;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);curTex=null;return t}

/* ---------- matrix stack ---------- */
const _t=m4(),_r=m4();
function mId(){RN.m.set([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}
function mPush(){RN.stack.push(new Float32Array(RN.m))}
function mPop(){RN.m.set(RN.stack.pop())}
function mT(x,y,z){const m=RN.m;m[12]+=m[0]*x+m[4]*y+m[8]*z;m[13]+=m[1]*x+m[5]*y+m[9]*z;m[14]+=m[2]*x+m[6]*y+m[10]*z}
function mS(x,y,z){const m=RN.m;if(y===undefined)y=z=x;m[0]*=x;m[1]*=x;m[2]*=x;m[4]*=y;m[5]*=y;m[6]*=y;m[8]*=z;m[9]*=z;m[10]*=z}
function mRY(a){const c=Math.cos(a),s=Math.sin(a);_r.set([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]);_t.set(RN.m);m4mul(_t,_r,RN.m)}
function mRX(a){const c=Math.cos(a),s=Math.sin(a);_r.set([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);_t.set(RN.m);m4mul(_t,_r,RN.m)}
function mRZ(a){const c=Math.cos(a),s=Math.sin(a);_r.set([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);_t.set(RN.m);m4mul(_t,_r,RN.m)}

/* ---------- frame ---------- */
const WHITE=[1,1,1],BLACK=[0,0,0];
let lightDir=[.35,.8,.48],lightCol=[.75,.72,.68],ambCol=[.42,.4,.46];
function setLight(dir,col,amb){const l=Math.hypot(dir[0],dir[1],dir[2]);lightDir=[dir[0]/l,dir[1]/l,dir[2]/l];lightCol=col;ambCol=amb}
function setFog(c,near,far){RN.fogC=hex(c);RN.fog=[near,far]}
function setCam(eye,tgt,fov){const p=m4persp(fov,RN.asp,4,1400),v=m4look(eye,tgt,[0,1,0]);m4mul(p,v,RN.vp);RN.eye=eye;
 RN.right=[v[0],v[4],v[8]];RN.up=[v[1],v[5],v[9]];RN.fwd=[-v[2],-v[6],-v[10]]}
/* trails: double-sided additive ribbons, rebuilt every frame into one buffer */
let ribBuf=null;
function ribbon(a,b,c,d,ca,cb,cc,cd){const V=RN.rib,P=(q,col)=>V.push(q[0],q[1],q[2],0,1,0,col[0],col[1],col[2],0,0);P(a,ca);P(b,cb);P(c,cc);P(a,ca);P(c,cc);P(d,cd)}
function drawRibbons(){if(!RN.rib.length)return;if(!ribBuf)ribBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ribBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(RN.rib),gl.DYNAMIC_DRAW);
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,44,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,44,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,44,24);gl.vertexAttribPointer(3,2,gl.FLOAT,false,44,36);curMesh=null;
 mId();gl.uniformMatrix4fv(U.uM,false,RN.m);gl.uniform3f(U.uTint,1,1,1);gl.uniform3f(U.uAdd,0,0,0);gl.uniform1f(U.uLit,0);gl.uniform1f(U.uA,1);if(curTex!==texWhite){gl.bindTexture(gl.TEXTURE_2D,texWhite);curTex=texWhite}
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.uniform3f(U.uFogC,0,0,0);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,RN.rib.length/11);gl.enable(gl.CULL_FACE)}
function frameBegin(){RN.rib=[];if(RN.vr){const q=RN.vr;gl.enable(gl.SCISSOR_TEST);gl.viewport(q[0],q[1],q[2],q[3]);gl.scissor(q[0],q[1],q[2],q[3])}else gl.viewport(0,0,cv.width,cv.height);gl.clearColor(RN.fogC[0],RN.fogC[1],RN.fogC[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.useProgram(prog);gl.uniformMatrix4fv(U.uVP,false,RN.vp);gl.uniform3fv(U.uL,lightDir);gl.uniform3fv(U.uAmb,ambCol);gl.uniform3fv(U.uLc,lightCol);
 gl.uniform3fv(U.uFogC,RN.fogC);gl.uniform2f(U.uFog,RN.fog[0],RN.fog[1]);gl.disable(gl.BLEND);gl.depthMask(true);RN.tq.length=0;mId();RN.stack.length=0;curMesh=null}
let curMesh=null;
function _issue(mesh,M,o){
 if(curMesh!==mesh){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buf);gl.vertexAttribPointer(0,3,gl.FLOAT,false,44,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,44,12);
  gl.vertexAttribPointer(2,3,gl.FLOAT,false,44,24);gl.vertexAttribPointer(3,2,gl.FLOAT,false,44,36);curMesh=mesh}
 gl.uniformMatrix4fv(U.uM,false,M);
 const c=o&&o.c||WHITE,f=o&&o.add||0;gl.uniform3f(U.uTint,c[0],c[1],c[2]);
 if(typeof f==='number')gl.uniform3f(U.uAdd,f,f,f);else gl.uniform3f(U.uAdd,f[0],f[1],f[2]);
 gl.uniform1f(U.uLit,o&&o.unlit?0:1);gl.uniform1f(U.uA,o&&o.a!==undefined?o.a:1);
 const tx=o&&o.tex||texWhite;if(curTex!==tx){gl.bindTexture(gl.TEXTURE_2D,tx);curTex=tx}
 gl.drawArrays(gl.TRIANGLES,0,mesh.n)}
/* opaque: drawn now with the current matrix */
/* XRAY: while set, solid draws are queued as a flat silhouette that shows only where something stands in front */
let XRAY=null;
function draw(mesh,o){if(XRAY){RN.tq.push({mesh,M:new Float32Array(RN.m),o:XRAY});return}_issue(mesh,RN.m,o)}
/* translucent / additive: queued, drawn after everything solid */
function drawT(mesh,o){RN.tq.push({mesh,M:new Float32Array(RN.m),o:o||{}})}
function frameEnd(){gl.enable(gl.BLEND);gl.depthMask(false);
 for(const q of RN.tq){if(q.o.glow){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.uniform3f(U.uFogC,0,0,0)}else{gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform3fv(U.uFogC,RN.fogC)}
  if(q.o.behind)gl.depthFunc(gl.GREATER);if(q.o.nocull)gl.disable(gl.CULL_FACE);_issue(q.mesh,q.M,q.o);if(q.o.nocull)gl.enable(gl.CULL_FACE);if(q.o.behind)gl.depthFunc(gl.LESS)}
 drawRibbons();gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform3fv(U.uFogC,RN.fogC)}
/* camera-facing sprite quad (needs MESH.quad from models.js) */
const _bb=m4();
function sprite(x,y,z,s,c,a,glow,sy){const r=RN.right,u=RN.up,f=RN.fwd,h=sy||s;
 _bb.set([r[0]*s,r[1]*s,r[2]*s,0,u[0]*h,u[1]*h,u[2]*h,0,-f[0],-f[1],-f[2],0,x,y,z,1]);
 RN.tq.push({mesh:MESH.quad,M:new Float32Array(_bb),o:{c:c,a:a===undefined?1:a,unlit:true,glow:!!glow,nocull:true,tex:TEXGLOW}})}
/* world -> HUD (virtual) coordinates */
function project(x,y,z){const m=RN.vp,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=0.01)return null;
 const nx=(m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5,ny=1-((m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5+.5);if(typeof PV!=='undefined'&&PV)return{x:PV.x+nx*PV.w,y:PV.y+ny*PV.h,w};
 return{x:nx*VW,y:ny*VH,w}}

/* ---------- layout: 3D canvas at cartridge resolution, HUD crisp on top ---------- */
let VW=400,VH=300,hudS=1,portrait=false,HL=0,HR=0,HT=0;
const IRES=240;
/* options: one set for the whole machine, kept in the browser */
const OPT_KEY='seep.options.v1';
const OPT={sfx:7,mus:5,cam:0,camSpd:5,invX:0,invY:0,txt:1,bspd:0,diff:1,endTurn:0,autoEnd:0,rumble:1,shake:1,ui:0,swapAB:0,tSize:1,tAlpha:6,hl:1};
function optLoad(){try{Object.assign(OPT,JSON.parse(localStorage.getItem(OPT_KEY)||'{}'))}catch(e){}}
function optSave(){try{localStorage.setItem(OPT_KEY,JSON.stringify(OPT))}catch(e){}}
/* the picture fills the window. On a phone held upright it sits on top, wide, with the pad on a deck below (as Rootdeep 64 does);
   held sideways the pad floats over the corners and the HUD keeps clear of it (HL, HR: the corners the thumbs own). */
function layout(){const bw=window.innerWidth,bh=window.innerHeight,touch=document.body.classList.contains('touch');portrait=touch&&bh>bw*1.1;
 let w=bw,h=bh;if(portrait)h=Math.max(Math.round(bw*.6),Math.min(Math.round(bw*1.4),bh-292));
 stage.style.width=w+'px';stage.style.height=h+'px';document.body.classList.toggle('portrait',portrait);
 const pad=document.getElementById('pad'),ts=[.84,1,1.16][OPT.tSize]||1;if(pad){pad.style.top=portrait?h+'px':'0';pad.style.setProperty('--ts',ts);pad.style.setProperty('--ta',(.15+OPT.tAlpha*.075).toFixed(2))}
 RN.asp=w/h;RN.h=IRES;RN.w=Math.min(560,Math.round(IRES*RN.asp));cv.width=RN.w;cv.height=RN.h;
 const dpr=Math.min(2,window.devicePixelRatio||1);hudCv.width=Math.round(w*dpr);hudCv.height=Math.round(h*dpr);
 VH=300/([1,1.12,1.25][OPT.ui]||1);VW=VH*RN.asp;if(VW<400){VW=400;VH=VW/RN.asp}hudS=hudCv.height/VH;
 const unit=h/VH;HL=HR=HT=0;if(touch&&!portrait){HL=172*ts/unit;HR=214*ts/unit;HT=150/unit;const band=VW-HL-HR;if(band<236){const k=(VW-236)/(HL+HR);HL*=k;HR*=k}}}
window.addEventListener('resize',layout);window.addEventListener('orientationchange',()=>setTimeout(layout,150));

/* =====================================================================
   input: Xbox controller first. Every pad, the keyboard and the touch
   overlay are devices (Drawerbound's scheme): the first to press A
   takes the next free seat.
   Pad: LS move · RS camera · A confirm · B back · X replant/sheet · Y end turn/rest
        LB/RB switch · VIEW or R3 camera style · START pause
   Keys: WASD move · arrows camera · Space/Enter A · Esc/Backspace B · F X · R Y
        Q/E LB/RB · V view · P pause
   ===================================================================== */
const KB={},KBTAP=new Set(),TOUCH={x:0,y:0,b:{},cx:0,cz:0},TTAP=new Set();
addEventListener('keydown',e=>{KB[e.code]=true;KBTAP.add(e.code);audioWake();if(/Arrow|Space|Backspace|Tab/.test(e.code))e.preventDefault()});
addEventListener('keyup',e=>{KB[e.code]=false});addEventListener('blur',()=>{for(const k in KB)KB[k]=false});
addEventListener('pointerdown',()=>audioWake());
const DEVICES=['pad0','pad1','pad2','pad3','kb','touch'];
const DEVNAME={pad0:'CONTROLLER 1',pad1:'CONTROLLER 2',pad2:'CONTROLLER 3',pad3:'CONTROLLER 4',kb:'KEYBOARD',touch:'TOUCH'};
const BTNS=['a','b','x','y','lb','rb','lt','rt','back','start','l3','r3','du','dd','dl','dr'];
function blankIn(){const s={lx:0,ly:0,rx:0,ry:0,conn:false,l:false,r:false,u:false,dn:false,_rep:0,_dir:''};for(const b of BTNS){s[b]=false;s[b+'p']=false}return s}
const IN={};for(const d of DEVICES)IN[d]=blankIn();const NOIN=blankIn();
let TOUCHUI=false;
function kd(c){return!!(KB[c]||KBTAP.has(c))}
function rawDev(d){
 if(d==='kb')return{conn:true,lx:(kd('KeyD')?1:0)-(kd('KeyA')?1:0),ly:(kd('KeyS')?1:0)-(kd('KeyW')?1:0),rx:(kd('ArrowRight')?1:0)-(kd('ArrowLeft')?1:0),ry:(kd('ArrowDown')?1:0)-(kd('ArrowUp')?1:0),
  a:kd('Space')||kd('Enter'),b:kd('Escape')||kd('Backspace'),x:kd('KeyF'),y:kd('KeyR'),lb:kd('KeyQ'),rb:kd('KeyE'),lt:kd('KeyZ'),rt:kd('KeyC'),back:kd('KeyV'),start:kd('KeyP'),l3:kd('KeyX'),r3:kd('KeyG'),
  du:kd('KeyI'),dd:kd('KeyK'),dl:kd('KeyJ'),dr:kd('KeyL')};
 if(d==='touch'){if(!TOUCHUI)return{conn:false};const t=TOUCH,bt=n=>!!(t.b[n]||TTAP.has(n)),q={conn:true,lx:t.x,ly:t.y,rx:clamp(t.cx/9,-4,4),ry:clamp(t.cz/9,-4,4)};t.cx=t.cz=0;for(const b of BTNS)q[b]=bt(b);return q}
 const pads=window.__pads||(navigator.getGamepads?navigator.getGamepads():[]),p=pads&&pads[+d.slice(3)];
 if(!p||!p.connected)return{conn:false};
 const bt=i=>!!(p.buttons[i]&&p.buttons[i].pressed),dz=(x,y)=>Math.hypot(x,y)<.24?[0,0]:[x,y];
 const L=dz(p.axes[0]||0,p.axes[1]||0),Rr=dz(p.axes[2]||0,p.axes[3]||0),sw=OPT.swapAB;
 return{conn:true,lx:L[0],ly:L[1],rx:Rr[0],ry:Rr[1],dx:(bt(15)?1:0)-(bt(14)?1:0),dy:(bt(13)?1:0)-(bt(12)?1:0),a:bt(sw?1:0),b:bt(sw?0:1),x:bt(sw?3:2),y:bt(sw?2:3),lb:bt(4),rb:bt(5),lt:bt(6),rt:bt(7),back:bt(8),start:bt(9),l3:bt(10),r3:bt(11),
  du:bt(12),dd:bt(13),dl:bt(14),dr:bt(15)}}
/* a short buzz in the hands of whoever is on a pad */
function rumble(str,ms){if(!OPT.rumble)return;try{const pads=navigator.getGamepads?navigator.getGamepads():[];for(const s of SEATS){if(s.dev.slice(0,3)!=='pad')continue;const p=pads[+s.dev.slice(3)],v=p&&p.vibrationActuator;if(v&&v.playEffect)v.playEffect('dual-rumble',{duration:ms||120,strongMagnitude:str,weakMagnitude:Math.min(1,str*1.4)})}}catch(e){}}
function pollInput(dt){for(const d of DEVICES){const q=rawDev(d),s=IN[d];
  for(const b of BTNS){s[b+'p']=!!q[b]&&!s[b];s[b]=!!q[b]}
  s.conn=!!q.conn;s.lx=q.lx||0;s.ly=q.ly||0;s.rx=q.rx||0;s.ry=q.ry||0;
  const mx=q.dx||s.lx,my=q.dy||s.ly,ax=Math.abs(mx),ay=Math.abs(my);
  const dir=ax>.5&&ax>=ay?(mx>0?'r':'l'):ay>.5?(my>0?'dn':'u'):'';
  s.l=s.r=s.u=s.dn=false;
  if(dir){if(dir!==s._dir){s[dir]=true;s._rep=.38}else{s._rep-=dt;if(s._rep<=0){s[dir]=true;s._rep=.12}}}
  s._dir=dir}
 KBTAP.clear();TTAP.clear()}
function anyDev(k){for(const d of DEVICES)if(IN[d][k])return d;return null}
/* which glyph set to show: the last device that did anything */
let LASTDEV='pad0';
function noteDev(){for(const d of DEVICES){const s=IN[d];if(s.ap||s.bp||s.xp||s.yp||s.startp||s.ltp||s.rtp||Math.abs(s.lx)+Math.abs(s.ly)>.5)LASTDEV=d}}

/* ---------- sound: two voices and a noise channel, all synthesised ---------- */
let ac=null;const SET=OPT;
function audioWake(){try{if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(AC)ac=new AC()}if(ac&&ac.state==='suspended')ac.resume()}catch(e){}}
function snd(f,d=.08,f2=0,type='square',vol=.045){if(!ac||!SET.sfx)return;vol*=Math.pow(SET.sfx/10,1.5)*1.4;try{const o=ac.createOscillator(),ga=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);ga.gain.setValueAtTime(vol,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(ga);ga.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function noise(d=.05,vol=.2,freq=2000,type='highpass'){if(!ac||!SET.sfx)return;try{const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
 const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),ga=ac.createGain();s.buffer=b;fl.type=type;fl.frequency.value=freq;ga.gain.value=vol*Math.pow(SET.sfx/10,1.5)*.5;s.connect(fl);fl.connect(ga);ga.connect(ac.destination);s.start()}catch(e){}}
const SFX={sel:()=>snd(660,.04,0,'square',.03),ok:()=>{snd(660,.06);setTimeout(()=>snd(990,.09),60)},no:()=>snd(220,.1,150,'square',.04),
 step:()=>noise(.03,.05,900,'lowpass'),hit:()=>{noise(.09,.35,700,'lowpass');snd(180,.1,70,'square',.06)},
 bloom:()=>{snd(660,.08,0,'triangle',.07);setTimeout(()=>snd(880,.08,0,'triangle',.07),70);setTimeout(()=>snd(1320,.16,0,'triangle',.07),140)},
 flop:()=>snd(200,.25,80,'sawtooth',.04),cast:()=>snd(440,.2,1200,'sine',.06),heal:()=>{snd(520,.12,780,'sine',.06);setTimeout(()=>snd(780,.16,1040,'sine',.05),100)},
 slop:()=>{snd(140,.3,60,'sawtooth',.05);noise(.2,.2,400,'lowpass')},turn:()=>snd(520,.07,700,'triangle',.05),win:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>snd(f,.2,0,'triangle',.07),i*120)),
 talk:()=>snd(300+Math.random()*200,.03,0,'square',.02),zap:()=>{snd(1400,.15,200,'sawtooth',.05);noise(.08,.2,3000)},boom:()=>{noise(.4,.6,300,'lowpass');snd(90,.4,30,'square',.08)}};
/* music: a slow arpeggio whose key follows the place */
const MUS={hearth:[196,246.94,293.66,392,329.63,293.66,246.94,220],fight:[146.83,174.61,220,261.63,220,174.61,164.81,196],slop:[138.59,164.81,207.65,277.18,233.08,155.56,185,116.54],title:[130.81,196,261.63,329.63,392,329.63,261.63,196]};
let musKey='title',musI=0;
setInterval(()=>{try{if(!ac||!SET.mus||document.hidden)return;const notes=MUS[musKey]||MUS.hearth,n=notes[musI++%notes.length],tt=ac.currentTime,v=.04*Math.pow(SET.mus/10,1.5);
 const o=ac.createOscillator(),ga=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(n,tt);ga.gain.setValueAtTime(v,tt);ga.gain.exponentialRampToValueAtTime(.001,tt+1.1);o.connect(ga);ga.connect(ac.destination);o.start(tt);o.stop(tt+1.15);
 if(musI%4===1){const o2=ac.createOscillator(),g2=ac.createGain();o2.type='sine';o2.frequency.setValueAtTime(n/2,tt);g2.gain.setValueAtTime(v*1.3,tt);g2.gain.exponentialRampToValueAtTime(.001,tt+2);o2.connect(g2);g2.connect(ac.destination);o2.start(tt);o2.stop(tt+2.05)}}catch(e){}},musKey==='fight'?300:420);

/* ---------- HUD drawing (virtual 300-high space), Rootdeep 64's lettering ---------- */
const FSZ=[0,8,10.5,14,20,32];
const FONT=s=>'900 '+s+'px "Arial Black","Avenir Next","Futura","Trebuchet MS","Helvetica Neue",Arial,sans-serif';
function tw(s,sz){hx.font=FONT(FSZ[sz]);return hx.measureText(s).width}
function text(s,x,y,sz,col,ol,al){hx.font=FONT(FSZ[sz]);hx.textBaseline='top';hx.textAlign=al||'left';
 if(ol!==null){hx.lineWidth=Math.max(2,FSZ[sz]*.3);hx.strokeStyle=ol||'#120a18';hx.lineJoin='round';hx.strokeText(s,x,y)}
 hx.fillStyle=col;hx.fillText(s,x,y)}
function ctext(s,y,sz,col,ol,cx){text(s,cx===undefined?VW/2:cx,y,sz,col,ol,'center')}
function rtext(s,x,y,sz,col,ol){text(s,x,y,sz,col,ol,'right')}
function r(c,x,y,w,h){hx.fillStyle=c;hx.fillRect(x,y,w,h)}
function wrapPx(s,maxW,sz){const out=[];for(const para of String(s).split('\n')){let l='';for(const w of para.split(' ')){const t=l?l+' '+w:w;if(l&&tw(t,sz)>maxW){out.push(l);l=w}else l=t}out.push(l)}return out}
function panel(x,y,w,h,c,edge){r('rgba(6,4,12,.55)',x+2,y+3,w,h);r(edge||'#0c0814',x-1,y-1,w+2,h+2);r(c||'#1d1530',x,y,w,h);r('rgba(255,255,255,.07)',x,y,w,1)}
function bar(x,y,w,h,f,c,bg){r('#0d0a14',x-1,y-1,w+2,h+2);r(bg||'#3a3350',x,y,w,h);r(c,x,y,Math.max(0,w*clamp(f,0,1)),h)}
function logoText(s,cx,y,px){hx.font=FONT(px);hx.textAlign='center';hx.textBaseline='top';hx.lineJoin='round';
 hx.lineWidth=px*.3;hx.strokeStyle='#1a0e06';hx.strokeText(s,cx,y+px*.07);hx.lineWidth=px*.16;hx.strokeStyle='#5a3208';hx.strokeText(s,cx,y);
 const g=hx.createLinearGradient(0,y,0,y+px);g.addColorStop(0,'#fff6b8');g.addColorStop(.45,'#ffd94d');g.addColorStop(.55,'#f0a020');g.addColorStop(1,'#c86010');hx.fillStyle=g;hx.fillText(s,cx,y)}
/* a button glyph: Xbox colours on a pad, key names on a keyboard */
const GLY={a:['A','#3aa858'],b:['B','#e23b5e'],x:['X','#2f7fd0'],y:['Y','#e8b820'],lb:['LB','#555c66'],rb:['RB','#555c66'],start:['≡','#555c66'],back:['⧉','#555c66'],lt:['LT','#6a5a88'],rt:['RT','#6a5a88'],l3:['L3','#555c66'],r3:['R3','#555c66'],dpad:['✚','#555c66'],du:['▲','#555c66'],dd:['▼','#555c66']};
const KEYN={a:'SPACE',b:'ESC',x:'F',y:'R',lb:'Q',rb:'E',start:'P',back:'V',lt:'Z',rt:'C',l3:'X',r3:'G',dpad:'J L',du:'I',dd:'K'};
function glyph(k,x,y){const kb=LASTDEV==='kb';if(kb){const s=KEYN[k],w=tw(s,1)+6;r('#0c0814',x-1,y-1,w+2,11);r('#e8e4f5',x,y,w,9);text(s,x+3,y+.5,1,'#1a1020',null);return w+3}
 const g=GLY[k],w=g[0].length>1?14:10;hx.fillStyle='#0c0814';hx.beginPath();hx.arc(x+w/2,y+4.5,6,0,7);hx.fill();hx.fillStyle=g[1];hx.beginPath();hx.arc(x+w/2,y+4.5,5,0,7);hx.fill();
 text(g[0],x+w/2,y+.5,1,'#fff',null,'center');return w+4}
/* a row of hints: [['a','TALK'],['y','REST']] centred or from x */
function hints(list,y,x){let w=0;const kb=LASTDEV==='kb';for(const[k,l]of list)w+=(kb?tw(KEYN[k],1)+9:(GLY[k][0].length>1?18:14))+tw(l,1)+8;
 let cx=x===undefined?VW/2-w/2:x;for(const[k,l]of list){cx+=glyph(k,cx,y);text(l,cx,y+.5,1,'#e8e4f5');cx+=tw(l,1)+8}}
