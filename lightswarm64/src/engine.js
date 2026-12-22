/* =====================================================================
   LIGHTSWARM 64 (Rootdeep 64 engine; renderer state renamed RN -> GL3 so the cartridge keeps its RN) — engine
   A tiny WebGL renderer built for one look: late-90s cartridge 3D.
   Low internal resolution stretched soft, Gouraud vertex lighting,
   vertex-colour gradients, bilinear low-res textures, distance fog,
   blob shadows. No libraries; everything is drawn from code.
   ===================================================================== */
'use strict';
const cv=document.getElementById('gl'),hudCv=document.getElementById('hud'),stage=document.getElementById('stage');
const _co={antialias:false,alpha:false,depth:false,preserveDrawingBuffer:false,powerPreference:'high-performance'};
const gl=(!window.__gl1&&cv.getContext('webgl2',_co))||cv.getContext('webgl',_co)||cv.getContext('experimental-webgl');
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
/* box centred on (x,y,z), edges rounded off; c = colour, c2 = optional top colour (vertex gradient). Faces keep their flat
   normals and the edge strips run from one to the next, so light rolls round the corners. */
MB.prototype.box=function(x,y,z,w,h,d,c,c2){const a=w/2,b=h/2,e=d/2;c=hex(c);c2=c2?hex(c2):c;const dk=shade(c,.82),mn=Math.min(w,h,d),r=mn<1.1||this.sharp?0:Math.min(1.5,mn*.2),V=[a-r,b-r,e-r],F=[a,b,e],O=[x,y,z];
 const at=(s,k)=>{const q=[s[0]*V[0],s[1]*V[1],s[2]*V[2]];q[k]=s[k]*F[k];return q},col=(q,k,s)=>k===1&&s[1]<0?dk:mix3(c,c2,clamp(q[1]/h+.5,0,1));
 const P=(s,k)=>{const q=at(s,k),n=[0,0,0];n[k]=s[k];return{q,n,c:col(q,k,s)}};
 const T=(A,B,C)=>{const u=[B.q[0]-A.q[0],B.q[1]-A.q[1],B.q[2]-A.q[2]],v=[C.q[0]-A.q[0],C.q[1]-A.q[1],C.q[2]-A.q[2]],m=[A.n[0]+B.n[0]+C.n[0],A.n[1]+B.n[1]+C.n[1],A.n[2]+B.n[2]+C.n[2]];
  if((u[1]*v[2]-u[2]*v[1])*m[0]+(u[2]*v[0]-u[0]*v[2])*m[1]+(u[0]*v[1]-u[1]*v[0])*m[2]<0){const t=B;B=C;C=t}for(const g of[A,B,C])this.p(O[0]+g.q[0],O[1]+g.q[1],O[2]+g.q[2],g.n[0],g.n[1],g.n[2],g.c)};
 for(let k=0;k<3;k++){const i=(k+1)%3,j=(k+2)%3;for(const s of[-1,1]){const S=(p,q)=>{const o=[0,0,0];o[k]=s;o[i]=p;o[j]=q;return P(o,k)};const A=S(-1,-1),B=S(1,-1),C=S(1,1),D=S(-1,1);T(A,B,C);T(A,C,D)}
  if(r)for(const s of[-1,1])for(const t of[-1,1]){const S=(u,f)=>{const o=[0,0,0];o[k]=u;o[i]=s;o[j]=t;return P(o,f)};const A=S(-1,i),B=S(1,i),C=S(1,j),D=S(-1,j);T(A,B,C);T(A,C,D)}}
 if(r)for(const p of[-1,1])for(const q of[-1,1])for(const s of[-1,1]){const o=[p,q,s];T(P(o,0),P(o,1),P(o,2))}
 return this};
/* cylinder / cone: base centre (x,y,z), radii r0 (bottom) r1 (top), smooth sides */
MB.prototype.cyl=function(x,y,z,r0,r1,h,seg,c,c2,nocap){if(seg>=6)seg=Math.max(seg,Math.max(r0,r1)>5?18:12);c=hex(c);c2=c2?hex(c2):c;const sl=(r0-r1)/h;
 for(let i=0;i<seg;i++){const a0=i/seg*6.2832,a1=(i+1)/seg*6.2832,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
  const n0=1/Math.hypot(1,sl),A=[x+c0*r0,y,z+s0*r0],B=[x+c1*r0,y,z+s1*r0],C=[x+c1*r1,y+h,z+s1*r1],D=[x+c0*r1,y+h,z+s0*r1];
  this.p(A[0],A[1],A[2],c0*n0,sl*n0,s0*n0,c);this.p(C[0],C[1],C[2],c1*n0,sl*n0,s1*n0,c2);this.p(B[0],B[1],B[2],c1*n0,sl*n0,s1*n0,c);
  this.p(A[0],A[1],A[2],c0*n0,sl*n0,s0*n0,c);this.p(D[0],D[1],D[2],c0*n0,sl*n0,s0*n0,c2);this.p(C[0],C[1],C[2],c1*n0,sl*n0,s1*n0,c2);
  if(!nocap){if(r1>0.01){this.p(x,y+h,z,0,1,0,c2);this.p(C[0],C[1],C[2],0,1,0,c2);this.p(D[0],D[1],D[2],0,1,0,c2)}
   if(r0>0.01){const k=shade(c,.8);this.p(x,y,z,0,-1,0,k);this.p(A[0],A[1],A[2],0,-1,0,k);this.p(B[0],B[1],B[2],0,-1,0,k)}}}
 return this};
/* ellipsoid centred on (x,y,z); colour runs c (bottom) -> c2 (top) */
MB.prototype.sph=function(x,y,z,rx,ry,rz,seg,rings,c,c2){const R_=Math.max(rx,ry,rz);if(seg>=6||R_<2.6){const n=this.hi?20:R_>9?16:R_>4?12:R_>2?9:7;seg=Math.max(seg,n);rings=Math.max(rings,Math.round(n*.6))} /* few-sided big ones are meant to be cut like stone */
 c=hex(c);c2=c2?hex(c2):c;
 const P=(i,j)=>{const th=i/seg*6.2832,ph=j/rings*3.14159,sp=Math.sin(ph),nx=Math.cos(th)*sp,ny=Math.cos(ph),nz=Math.sin(th)*sp;
  return[x+nx*rx,y+ny*ry,z+nz*rz,nx,ny,nz,mix3(c,c2,(ny+1)/2)]};
 const E=q=>this.p(q[0],q[1],q[2],q[3],q[4],q[5],q[6]);
 for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const a=P(i,j),b=P(i+1,j),d=P(i,j+1),e=P(i+1,j+1);
  if(j>0){E(a);E(b);E(d)}if(j<rings-1){E(b);E(e);E(d)}}
 return this};
for(const k of['box','cyl','sph','quad']){const f=MB.prototype[k];MB.prototype[k]=function(){if(this._in)return f.apply(this,arguments);this._in=1;const s=this.v.length/11;f.apply(this,arguments);this._in=0;this.parts.push([s,this.v.length/11,k]);return this}}
MB.prototype.done=function(){const buf=gl.createBuffer(),v=new Float32Array(this.v);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
 const m={buf,n:v.length/11,jb:null,rig:null,src:{v,parts:this.parts}};MESHES.push(m);return m};

const GL3={m:m4(),vp:m4(),rib:[],calls:0,gnd:null,eye:[0,0,0],right:[1,0,0],up:[0,1,0],fogC:[0,0,0],fog:[300,700],w:320,h:240,asp:4/3,ok:!!gl};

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

/* ---------- camera ---------- */
function setCam(eye,tgt,fov){const p=m4persp(fov,GL3.asp,4,1400),v=m4look(eye,tgt,[0,1,0]);m4mul(p,v,GL3.vp);GL3.eye=eye;
 GL3.right=[v[0],v[4],v[8]];GL3.up=[v[1],v[5],v[9]];GL3.fwd=[-v[2],-v[6],-v[10]]}
/* world -> HUD (virtual) coordinates */
function project(x,y,z){const m=GL3.vp,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=0.01)return null;
 return{x:((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*VW,y:(1-((m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5+.5))*VH,w}}

/* ---------- layout: the 3D picture at the chosen quality (gfx.js), HUD crisp on top ---------- */
let VW=400,VH=300,hudS=1,portrait=false;
function layout(){const bw=window.innerWidth,bh=window.innerHeight;portrait=bh>bw*1.15;
 let w=bw,h=bh;if(portrait&&document.body.classList.contains('touch')){h=Math.min(Math.round(bw*1.25),bh-290);}
 stage.style.width=w+'px';stage.style.height=h+'px';
 document.body.classList.toggle('portrait',portrait&&document.body.classList.contains('touch'));
 GL3.asp=w/h;const dpr=Math.min(2,window.devicePixelRatio||1),k=Math.min(1,Math.sqrt(QL[Math.max(0,GFX.q)].px/(w*h*dpr*dpr)));const cw=Math.max(2,Math.round(w*dpr*k)),ch=Math.max(2,Math.round(h*dpr*k));if(cv.width!==cw)cv.width=cw;if(cv.height!==ch)cv.height=ch;GL3.w=cw;GL3.h=ch;
 hudCv.width=Math.round(w*dpr);hudCv.height=Math.round(h*dpr);
 VH=300;VW=VH*GL3.asp;if(VW<300){VW=300;VH=VW/GL3.asp}hudS=hudCv.height/VH}
window.addEventListener('resize',layout);window.addEventListener('orientationchange',()=>setTimeout(layout,120));
