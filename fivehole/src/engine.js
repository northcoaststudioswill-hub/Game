/* engine: Rootdeep 64's WebGL renderer, as used in Pocket Lantern vs Mistake Bay (unchanged) */
const cv=document.getElementById('gl'),hudCv=document.getElementById('hud'),stage=document.getElementById('stage');
const gl=cv.getContext('webgl',{antialias:true,alpha:false,depth:true,stencil:true,preserveDrawingBuffer:false})||cv.getContext('experimental-webgl');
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
/* FIVE HOLE: lit per pixel (soft sky/ground ambient, a key light, a specular sheen and a rim),
   the ice gets glints off the arena lamps, and the mirrored pass blends into the ice colour */
const VS=`attribute vec3 aP,aN,aC;attribute vec2 aU;
uniform mat4 uVP,uM;uniform vec3 uTint;uniform vec2 uFog;
varying vec3 vC,vN,vW;varying vec2 vU;varying float vF;
void main(){vec4 w=uM*vec4(aP,1.);gl_Position=uVP*w;vW=w.xyz;
 vN=mat3(uM)*aN;vC=aC*uTint;vU=aU;
 vF=clamp((gl_Position.w-uFog.x)/(uFog.y-uFog.x),0.,1.);}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uT;uniform vec3 uFogC,uL,uAmb,uLc,uAdd,uEye,uMixC;uniform float uA,uLit,uGold,uSpec,uShin,uRim,uIce,uMix;uniform vec3 uLamp[4];
varying vec3 vC,vN,vW;varying vec2 vU;varying float vF;
void main(){vec4 t=texture2D(uT,vU);vec3 c=vC;
 if(uLit>.5){vec3 n=normalize(vN),V=normalize(uEye-vW);float d=dot(n,uL),dw=max(d*.82+.18,0.);
  vec3 amb=uAmb*mix(.78,1.12,n.y*.5+.5);vec3 lit=amb+uLc*dw;
  vec3 H=normalize(uL+V);float sp=pow(max(dot(n,H),0.),uShin)*uSpec*step(0.,d);
  float rim=pow(1.-max(dot(n,V),0.),3.)*uRim;
  c=c*lit+(uLc+.25)*sp+vec3(.55,.6,.75)*rim;
  if(uIce>0.){float g=0.;for(int i=0;i<4;i++){vec3 Lp=normalize(uLamp[i]-vW);g+=pow(max(dot(n,normalize(Lp+V)),0.),90.);}
   float fr=pow(1.-max(dot(n,V),0.),4.);c+=vec3(1.,.98,.92)*g*.5*uIce+vec3(.75,.85,1.)*fr*.22*uIce;}
  float l=dot(c,vec3(.3,.59,.11));c=mix(c,mix(vec3(.36,.22,.04),vec3(1.,.88,.5),clamp(l*1.35,0.,1.))+vec3(.5,.4,.15)*sp*4.,uGold);
  c=min(c,vec3(.8))+.2*(1.-exp(-max(c-.8,0.)/.2));}
 c=c*t.rgb+uAdd;float a=uA*t.a;
 if(uMix>0.)a*=uMix*clamp(1.+vW.y*.03,0.,1.);
 gl_FragColor=vec4(mix(c,uFogC,vF),a);}`;
const RN={lamps:new Float32Array([-90,90,-40,90,90,40,-90,90,40,90,90,-40]),mir:0,mirC:[.8,.85,.9],m:m4(),stack:[],vp:m4(),tq:[],eye:[0,0,0],right:[1,0,0],up:[0,1,0],fogC:[0,0,0],fog:[300,700],w:320,h:240,asp:4/3,ok:!!gl};
let U={},prog=null,texWhite=null,curTex=null;
function glInit(){if(!gl)return;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));
 ['aP','aN','aC','aU'].forEach((n,i)=>gl.bindAttribLocation(prog,i,n));gl.linkProgram(prog);gl.useProgram(prog);
 for(const n of['uVP','uM','uL','uAmb','uLc','uAdd','uTint','uFog','uLit','uT','uFogC','uA','uGold','uEye','uSpec','uShin','uRim','uIce','uMix','uMixC','uLamp'])U[n]=gl.getUniformLocation(prog,n);
 for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);
 texWhite=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texWhite);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.uniform1i(U.uT,0)}
/* bilinear, mip-mapped, repeating: the N64 texture look */
function mkTex(canvas,clampEdge){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
 /* a size that is not a power of two cannot have mipmaps or repeat here; without this it draws black */
 const p2=v=>(v&(v-1))===0,ok=p2(canvas.width)&&p2(canvas.height);
 if(ok)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,ok?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const w=clampEdge||!ok?gl.CLAMP_TO_EDGE:gl.REPEAT;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);curTex=null;return t}

/* ---------- matrix stack ---------- */
const _t=m4(),_r=m4();
/* general 4x4 inverse (column-major), and helpers for building a frame from axes: the hockey rig aims limbs and the stick with them */
function inv4(m,o){const a00=m[0],a01=m[1],a02=m[2],a03=m[3],a10=m[4],a11=m[5],a12=m[6],a13=m[7],a20=m[8],a21=m[9],a22=m[10],a23=m[11],a30=m[12],a31=m[13],a32=m[14],a33=m[15];
 const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
 let d=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!d)return o;d=1/d;
 o[0]=(a11*b11-a12*b10+a13*b09)*d;o[1]=(a02*b10-a01*b11-a03*b09)*d;o[2]=(a31*b05-a32*b04+a33*b03)*d;o[3]=(a22*b04-a21*b05-a23*b03)*d;
 o[4]=(a12*b08-a10*b11-a13*b07)*d;o[5]=(a00*b11-a02*b08+a03*b07)*d;o[6]=(a32*b02-a30*b05-a33*b01)*d;o[7]=(a20*b05-a22*b02+a23*b01)*d;
 o[8]=(a10*b10-a11*b08+a13*b06)*d;o[9]=(a01*b08-a00*b10-a03*b06)*d;o[10]=(a30*b04-a31*b02+a33*b00)*d;o[11]=(a21*b02-a20*b04-a23*b00)*d;
 o[12]=(a11*b07-a10*b09-a12*b06)*d;o[13]=(a00*b09-a01*b07+a02*b06)*d;o[14]=(a31*b01-a30*b03-a32*b00)*d;o[15]=(a20*b03-a21*b01+a22*b00)*d;return o}
function xf4(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]}
function mFrame(o,X,Y,Z){_r.set([X[0],X[1],X[2],0,Y[0],Y[1],Y[2],0,Z[0],Z[1],Z[2],0,o[0],o[1],o[2],1]);_t.set(RN.m);m4mul(_t,_r,RN.m)}
const v3={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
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
function ribbon(a,b,c,d,ca,cb,cc,cd){if(RN.mir)return;const V=RN.rib,P=(q,col)=>V.push(q[0],q[1],q[2],0,1,0,col[0],col[1],col[2],0,0);P(a,ca);P(b,cb);P(c,cc);P(a,ca);P(c,cc);P(d,cd)}
function drawRibbons(){if(!RN.rib.length)return;if(!ribBuf)ribBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ribBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(RN.rib),gl.DYNAMIC_DRAW);
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,44,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,44,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,44,24);gl.vertexAttribPointer(3,2,gl.FLOAT,false,44,36);curMesh=null;
 mId();gl.uniformMatrix4fv(U.uM,false,RN.m);gl.uniform3f(U.uTint,1,1,1);gl.uniform3f(U.uAdd,0,0,0);gl.uniform1f(U.uLit,0);gl.uniform1f(U.uGold,0);gl.uniform1f(U.uA,1);gl.uniform1f(U.uIce,0);if(curTex!==texWhite){gl.bindTexture(gl.TEXTURE_2D,texWhite);curTex=texWhite}
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.uniform3f(U.uFogC,0,0,0);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,RN.rib.length/11);gl.enable(gl.CULL_FACE)}
function frameBegin(){RN.rib=[];gl.viewport(0,0,cv.width,cv.height);gl.clearColor(RN.fogC[0],RN.fogC[1],RN.fogC[2],1);gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.disable(gl.STENCIL_TEST);RN.mir=0;
 gl.uniform3fv(U.uEye,RN.eye);gl.uniform3fv(U.uLamp,RN.lamps);gl.uniform1f(U.uMix,0);
 gl.useProgram(prog);gl.uniformMatrix4fv(U.uVP,false,RN.vp);gl.uniform3fv(U.uL,lightDir);gl.uniform3fv(U.uAmb,ambCol);gl.uniform3fv(U.uLc,lightCol);
 gl.uniform3fv(U.uFogC,RN.fogC);gl.uniform2f(U.uFog,RN.fog[0],RN.fog[1]);gl.disable(gl.BLEND);gl.depthMask(true);RN.tq.length=0;mId();RN.stack.length=0;curMesh=null}
let curMesh=null;
function _issue(mesh,M,o){
 if(curMesh!==mesh){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buf);gl.vertexAttribPointer(0,3,gl.FLOAT,false,44,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,44,12);
  gl.vertexAttribPointer(2,3,gl.FLOAT,false,44,24);gl.vertexAttribPointer(3,2,gl.FLOAT,false,44,36);curMesh=mesh}
 gl.uniformMatrix4fv(U.uM,false,M);
 const c=o&&o.c||WHITE,f=o&&o.add||0;gl.uniform3f(U.uTint,c[0],c[1],c[2]);
 if(typeof f==='number')gl.uniform3f(U.uAdd,f,f,f);else gl.uniform3f(U.uAdd,f[0],f[1],f[2]);
 gl.uniform1f(U.uLit,o&&o.unlit?0:1);gl.uniform1f(U.uGold,o&&o.gold||0);gl.uniform1f(U.uA,o&&o.a!==undefined?o.a:1);
 gl.uniform1f(U.uSpec,o&&o.spec!==undefined?o.spec:.22);gl.uniform1f(U.uShin,o&&o.shin||22);gl.uniform1f(U.uRim,o&&o.rim!==undefined?o.rim:.14);gl.uniform1f(U.uIce,o&&o.ice||0);
 const tx=o&&o.tex||texWhite;if(curTex!==tx){gl.bindTexture(gl.TEXTURE_2D,tx);curTex=tx}
 gl.drawArrays(gl.TRIANGLES,0,mesh.n)}
/* opaque: drawn now with the current matrix */
/* XRAY: while set, solid draws are queued as a flat silhouette that shows only where something stands in front */
let XRAY=null;
function draw(mesh,o){if(RN.mir===2)return;if(XRAY){RN.tq.push({mesh,M:new Float32Array(RN.m),o:XRAY});return}_issue(mesh,RN.m,o)}
/* translucent / additive: queued, drawn after everything solid */
function drawT(mesh,o){if(RN.mir)return;RN.tq.push({mesh,M:new Float32Array(RN.m),o:o||{}})}
function frameEnd(){gl.enable(gl.BLEND);gl.depthMask(false);
 for(const q of RN.tq){if(q.o.glow){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.uniform3f(U.uFogC,0,0,0)}else{gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform3fv(U.uFogC,RN.fogC)}
  if(q.o.behind)gl.depthFunc(gl.GREATER);if(q.o.nocull)gl.disable(gl.CULL_FACE);_issue(q.mesh,q.M,q.o);if(q.o.nocull)gl.enable(gl.CULL_FACE);if(q.o.behind)gl.depthFunc(gl.LESS)}
 drawRibbons();gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform3fv(U.uFogC,RN.fogC)}
/* reflections in the ice. iceFn draws the sheet (marked in the stencil); fn draws what stands on it.
   The mirror image goes only where the ice is, depth-tested against itself, faded into the ice colour. */
function iceAndReflections(iceFn,fn,k,col){gl.enable(gl.STENCIL_TEST);gl.stencilMask(255);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);iceFn();
 if(!fn||!(k>0)){gl.disable(gl.STENCIL_TEST);return}
 gl.stencilFunc(gl.EQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.clear(gl.DEPTH_BUFFER_BIT);gl.frontFace(gl.CW);
 gl.uniform3f(U.uL,lightDir[0],-lightDir[1],lightDir[2]);gl.uniform1f(U.uMix,k);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);RN.mir=1;const sa=ADT;ADT=0;
 mPush();mS(1,-1,1);try{fn()}catch(e){console.error(e)}mPop();RN.mir=0;ADT=sa;
 gl.uniform1f(U.uMix,0);gl.disable(gl.BLEND);gl.uniform3fv(U.uL,lightDir);gl.frontFace(gl.CCW);gl.disable(gl.STENCIL_TEST);
 gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(false,false,false,false);RN.mir=3;iceFn();RN.mir=0;gl.colorMask(true,true,true,true)}
/* camera-facing sprite quad (needs MESH.quad from models.js) */
const _bb=m4();
function sprite(x,y,z,s,c,a,glow,sy){if(RN.mir)return;const r=RN.right,u=RN.up,f=RN.fwd,h=sy||s;
 _bb.set([r[0]*s,r[1]*s,r[2]*s,0,u[0]*h,u[1]*h,u[2]*h,0,-f[0],-f[1],-f[2],0,x,y,z,1]);
 RN.tq.push({mesh:MESH.quad,M:new Float32Array(_bb),o:{c:c,a:a===undefined?1:a,unlit:true,glow:!!glow,nocull:true,tex:TEXGLOW}})}
/* world -> HUD (virtual) coordinates */
function project(x,y,z){const m=RN.vp,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=0.01)return null;
 return{x:((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*VW,y:(1-((m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5+.5))*VH,w}}

/* ---------- layout: 3D canvas at cartridge resolution, HUD crisp on top ---------- */
let VW=400,VH=300,hudS=1,portrait=false;
const IRES=240; /* RETRO: the old internal resolution, like a 240p console */
let RS=1,RSema=1/60,RSlow=0,RShigh=0;
/* resolution follows the frame rate: down 15 % after 1.5 s under ~42 fps, back up after 6 s at full speed */
function rsTick(dt){if(!(dt>0)||dt>.25)return;RSema+=(dt-RSema)*.05;if(RSema>.024){RSlow+=dt;RShigh=0}else if(RSema<.0185){RShigh+=dt;RSlow=0}else{RSlow=0;RShigh=0}
 if(RSlow>1.5&&RS>.45){RS=Math.max(.45,RS*.85);RSlow=0;layout()}else if(RShigh>6&&RS<1){RS=Math.min(1,RS*1.12);RShigh=0;layout()}}
function layout(){const bw=window.innerWidth,bh=window.innerHeight;portrait=bh>bw*1.15;
 let w=bw,h=bh,full=false;try{full=SCR==='title'&&!MENUS.length}catch(e){full=true}if(portrait&&!full){h=Math.min(Math.round(bw*1.25),bh-290);}
 stage.style.width=w+'px';stage.style.height=h+'px';
 document.body.classList.toggle('portrait',portrait);document.body.style.setProperty('--deck',h+'px');
 const dpr=Math.min(2,window.devicePixelRatio||1);RN.asp=w/h;
 if(typeof S!=='undefined'&&S&&S.set&&S.set.gfx===1){RN.h=IRES;RN.w=Math.min(520,Math.round(IRES*RN.asp))}
 else{let rh=h*dpr*RS;const mx=1.7e6;if(rh*rh*RN.asp>mx)rh=Math.sqrt(mx/RN.asp);RN.h=Math.max(IRES,Math.round(rh));RN.w=Math.round(RN.h*RN.asp)}
 cv.width=RN.w;cv.height=RN.h;hudCv.width=Math.round(w*dpr);hudCv.height=Math.round(h*dpr);
 VH=300;VW=VH*RN.asp;if(VW<300){VW=300;VH=VW/RN.asp}hudS=hudCv.height/VH}
window.addEventListener('resize',layout);window.addEventListener('orientationchange',()=>setTimeout(layout,120));
