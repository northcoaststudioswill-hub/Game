/* ================================================================
   HEARTHSIDE 3D ENGINE
   Copied from Sprouts TV (sprouts-tv/src/sprouts3d.js, branch
   claude/gifted-pascal-7d963q): the software renderer, the shapes, and
   the cast and props, so Hearthside looks exactly like the Sprouts TV
   cutscenes. Changes from the original are marked HEARTHSIDE.
   ================================================================ */
let c3D=null; /* HEARTHSIDE: declared here (Sprouts TV declares it with its scenes) */
/* ---------- 1. the renderer ---------- */
const c3W=320,C3REF=240,c3NEAR=.25,c3DTH=[0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2];
let c3H=0,c3cv=null,c3cx=null,c3im=null,c3px=null,c3zb=null,c3stat={tris:0};
function c3Size(h){if(c3H===h&&c3px)return;c3H=h;if(typeof document!=='undefined'){c3cv=c3cv||document.createElement('canvas');c3cv.width=c3W;c3cv.height=h;c3cx=c3cv.getContext('2d');c3im=c3cx.createImageData(c3W,h);c3px=new Uint32Array(c3im.data.buffer)}else c3px=new Uint32Array(c3W*h);c3zb=new Float32Array(c3W*h)}
const c3HEX={};
function c3C(h){if(typeof h!=='string')return h;let c=c3HEX[h];if(!c){const n=parseInt(h.slice(1),16);c=c3HEX[h]=[n>>16,(n>>8)&255,n&255]}return c}
const c3Mix=(a,b,k)=>{a=c3C(a);b=c3C(b);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
const c3Sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)},c3Lp=(a,b,k)=>a+(b-a)*k;
const c3Hs=(x,y,k)=>{let n=Math.imul((x|0)+k*131,374761393)^Math.imul((y|0)+k*17,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};

/* a mesh: positions, normals, colours and glow per corner; triangles as (a, b, c, mode, alpha).
   mode 0 solid, 1 added light, 2 see-through; +8 = seen from both sides */
function c3New(){return{p:[],n:[],c:[],e:[],t:[]}}
let c3M=c3New(),c3X=[1,0,0,0,0,1,0,0,0,0,1,0],c3XS=[];
function c3Push(){c3XS.push(c3X)}
function c3Pop(){c3X=c3XS.pop()}
function c3Mul(b){const a=c3X;c3X=[a[0]*b[0]+a[1]*b[4]+a[2]*b[8],a[0]*b[1]+a[1]*b[5]+a[2]*b[9],a[0]*b[2]+a[1]*b[6]+a[2]*b[10],a[0]*b[3]+a[1]*b[7]+a[2]*b[11]+a[3],
 a[4]*b[0]+a[5]*b[4]+a[6]*b[8],a[4]*b[1]+a[5]*b[5]+a[6]*b[9],a[4]*b[2]+a[5]*b[6]+a[6]*b[10],a[4]*b[3]+a[5]*b[7]+a[6]*b[11]+a[7],
 a[8]*b[0]+a[9]*b[4]+a[10]*b[8],a[8]*b[1]+a[9]*b[5]+a[10]*b[9],a[8]*b[2]+a[9]*b[6]+a[10]*b[10],a[8]*b[3]+a[9]*b[7]+a[10]*b[11]+a[11]]}
function c3T(x,y,z){c3Mul([1,0,0,x,0,1,0,y,0,0,1,z])}
function c3RY(a){const c=Math.cos(a),s=Math.sin(a);c3Mul([c,0,s,0,0,1,0,0,-s,0,c,0])}
function c3RX(a){const c=Math.cos(a),s=Math.sin(a);c3Mul([1,0,0,0,0,c,-s,0,0,s,c,0])}
function c3RZ(a){const c=Math.cos(a),s=Math.sin(a);c3Mul([c,-s,0,0,s,c,0,0,0,0,1,0])}
function c3S(x,y,z){c3Mul([x,0,0,0,0,y,0,0,0,0,z,0])}
function c3V(x,y,z,nx,ny,nz,c,e){const m=c3X,M=c3M,i=M.p.length/3;M.p.push(m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]);
 const a=m[0]*nx+m[1]*ny+m[2]*nz,b=m[4]*nx+m[5]*ny+m[6]*nz,d=m[8]*nx+m[9]*ny+m[10]*nz,l=Math.hypot(a,b,d)||1;M.n.push(a/l,b/l,d/l);M.c.push(c[0],c[1],c[2]);M.e.push(e||0);return i}
/* a triangle, turned so its face agrees with the normal at its first corner */
function c3F(a,b,c,mode,al){const M=c3M,p=M.p,n=M.n,ux=p[b*3]-p[a*3],uy=p[b*3+1]-p[a*3+1],uz=p[b*3+2]-p[a*3+2],vx=p[c*3]-p[a*3],vy=p[c*3+1]-p[a*3+1],vz=p[c*3+2]-p[a*3+2];
 if((uy*vz-uz*vy)*n[a*3]+(uz*vx-ux*vz)*n[a*3+1]+(ux*vy-uy*vx)*n[a*3+2]<0){const q=b;b=c;c=q}M.t.push(a,b,c,mode||0,al===undefined?1:al)}
function c3Q(a,b,c,d,mode,al){c3F(a,b,c,mode,al);c3F(a,c,d,mode,al)}

/* the camera and the light */
let c3CE=[0,0,0],c3CR=[1,0,0],c3CU=[0,1,0],c3CF=[0,0,1],c3FL=200,c3EN=null;
function c3Cam(ex,ey,ez,tx,ty,tz,fov){if(C3GR)ey=Math.max(ey,c3G(ex,ez)+.4);let fx=tx-ex,fy=ty-ey,fz=tz-ez,l=Math.hypot(fx,fy,fz)||1;fx/=l;fy/=l;fz/=l;let rx=-fz,rz=fx;l=Math.hypot(rx,rz)||1;rx/=l;rz/=l;
 c3CE=[ex,ey,ez];c3CF=[fx,fy,fz];c3CR=[rx,0,rz];c3CU=[-rz*fy,rz*fx-rx*fz,rx*fy];c3FL=(C3REF/2)/Math.tan((fov||60)*Math.PI/360)}
const C3ENV={
 night:{sky:['#050818','#16204a'],amb:[.2,.24,.4],sun:[.2,.24,.38],sd:[-.45,.75,-.5],fog:'#0b1230',fn:16,ff:80,stars:1},
 dusk:{sky:['#3a3c80','#f0a070'],amb:[.5,.42,.5],sun:[.8,.5,.34],sd:[.75,.35,-.2],fog:'#c88878',fn:22,ff:95,stars:.3},
 dawn:{sky:['#5870c0','#f8c890'],amb:[.56,.5,.52],sun:[.85,.62,.42],sd:[.7,.4,-.3],fog:'#f0c0a0',fn:22,ff:100},
 day:{sky:['#3a86e0','#c8e8f8'],amb:[.6,.64,.7],sun:[.72,.7,.6],sd:[.35,.8,.45],fog:'#c0def0',fn:26,ff:110},
 gold:{sky:['#f08838','#f8e098'],amb:[.74,.62,.42],sun:[.95,.8,.45],sd:[.3,.7,.5],fog:'#f8d890',fn:24,ff:100}};
function c3Env(a,b,k){const A=C3ENV[a],B=C3ENV[b||a];k=k||0;const m=(p,q)=>[c3Lp(p[0],q[0],k),c3Lp(p[1],q[1],k),c3Lp(p[2],q[2],k)];
 c3EN={sky:[c3Mix(A.sky[0],B.sky[0],k),c3Mix(A.sky[1],B.sky[1],k)],amb:m(A.amb,B.amb),sun:m(A.sun,B.sun),sd:m(A.sd,B.sd),fog:c3Mix(A.fog,B.fog,k),fn:c3Lp(A.fn,B.fn,k),ff:c3Lp(A.ff,B.ff,k),stars:c3Lp(A.stars||0,B.stars||0,k),lamps:[]};
 const l=Math.hypot(...c3EN.sd);c3EN.sd=c3EN.sd.map(v=>v/l);return c3EN}
function c3Lamp(x,y,z,col,R,k){const c=c3C(col);c3EN.lamps.push([x,y,z,c[0]/255*k,c[1]/255*k,c[2]/255*k,R*R])}

/* sky: a gradient down to the horizon, stars that hold still as the camera turns, a moon */
const C3STAR=[];for(let i=0;i<90;i++){const a=c3Hs(i,3,1)*6.283,y=.06+c3Hs(i,5,2)*.9,q=Math.sqrt(1-y*y);C3STAR.push([Math.cos(a)*q,y,Math.sin(a)*q,c3Hs(i,7,3)])}
function c3Sky(t){const E=c3EN,H=c3H,px=c3px,f=c3CF,pit=Math.asin(Math.max(-1,Math.min(1,f[1]))),yh=H/2+Math.tan(pit)*c3FL,z=E.sky[0],h=E.sky[1],fg=E.fog,span=c3FL*.85;
 for(let y=0;y<H;y++){let r,g,b;if(y>=yh){r=fg[0];g=fg[1];b=fg[2]}else{const k=Math.max(0,Math.min(1,(yh-y)/span)),q=Math.sqrt(k);r=h[0]+(z[0]-h[0])*q;g=h[1]+(z[1]-h[1])*q;b=h[2]+(z[2]-h[2])*q;if(k<.12){const u=1-k/.12;r+=(fg[0]-r)*u*.6;g+=(fg[1]-g)*u*.6;b+=(fg[2]-b)*u*.6}}
  const d=c3DTH[(y&3)*4],d2=c3DTH[(y&3)*4+1],d3=c3DTH[(y&3)*4+2],d4=c3DTH[(y&3)*4+3],o=y*c3W,pk=q=>(255<<24)|(Math.min(255,b+q)&248)<<16|(Math.min(255,g+q)&248)<<8|(Math.min(255,r+q)&248),c0=pk(d),c1=pk(d2),c2=pk(d3),c4=pk(d4);
  for(let x=0;x<c3W;x+=4){px[o+x]=c0;px[o+x+1]=c1;px[o+x+2]=c2;px[o+x+3]=c4}}
 if(E.stars>0)for(const s of C3STAR){const zc=s[0]*f[0]+s[1]*f[1]+s[2]*f[2];if(zc<.1)continue;const x=(c3W/2+(s[0]*c3CR[0]+s[2]*c3CR[2])*c3FL/zc)|0,y=(H/2-(s[0]*c3CU[0]+s[1]*c3CU[1]+s[2]*c3CU[2])*c3FL/zc)|0;
  if(x<0||y<0||x>=c3W||y>=H||y>=yh-2)continue;const v=(120+s[3]*135)*E.stars*(.75+.25*Math.sin(t*2+s[3]*40))|0;px[y*c3W+x]=(255<<24)|v<<16|v<<8|(v*.92|0)}
 c3zb.fill(0)}
function c3Moon(dx,dy,dz,rad,col){const f=c3CF,l=Math.hypot(dx,dy,dz),x0=dx/l,y0=dy/l,z0=dz/l,zc=x0*f[0]+y0*f[1]+z0*f[2];if(zc<.15)return;const c=c3C(col),cx=c3W/2+(x0*c3CR[0]+z0*c3CR[2])*c3FL/zc,cy=c3H/2-(x0*c3CU[0]+y0*c3CU[1]+z0*c3CU[2])*c3FL/zc,R=rad*c3FL/200;
 for(let y=Math.max(0,(cy-R)|0);y<=Math.min(c3H-1,cy+R);y++)for(let x=Math.max(0,(cx-R)|0);x<=Math.min(c3W-1,cx+R);x++){const q=(x-cx)*(x-cx)+(y-cy)*(y-cy);if(q<=R*R){const k=((x-cx+R*.35)*(x-cx+R*.35)+(y-cy+R*.2)*(y-cy+R*.2))<R*R*.9?1:.82;c3px[y*c3W+x]=(255<<24)|(c[2]*k&248)<<16|(c[1]*k&248)<<8|(c[0]*k&248)}}}

/* one triangle into the buffer: colours run smoothly corner to corner, depth is tested per pixel */
function c3Ras(x0,y0,w0,r0,g0,b0,x1,y1,w1,r1,g1,b1,x2,y2,w2,r2,g2,b2,mode,al){
 const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(area>-1e-4&&area<1e-4)return;const inv=1/area,ax=y2-y0,bx=y1-y0,ay=x1-x0,by=x2-x0;
 const wdx=((w1-w0)*ax-(w2-w0)*bx)*inv,wdy=((w2-w0)*ay-(w1-w0)*by)*inv,rdx=((r1-r0)*ax-(r2-r0)*bx)*inv,rdy=((r2-r0)*ay-(r1-r0)*by)*inv,
  gdx=((g1-g0)*ax-(g2-g0)*bx)*inv,gdy=((g2-g0)*ay-(g1-g0)*by)*inv,bdx=((b1-b0)*ax-(b2-b0)*bx)*inv,bdy=((b2-b0)*ay-(b1-b0)*by)*inv;
 let ya=y0,yb=y1,yc=y2,xa=x0,xb=x1,xc=x2,q;if(yb<ya){q=ya;ya=yb;yb=q;q=xa;xa=xb;xb=q}if(yc<ya){q=ya;ya=yc;yc=q;q=xa;xa=xc;xc=q}if(yc<yb){q=yb;yb=yc;yc=q;q=xb;xb=xc;xc=q}
 const H=c3H,W=c3W,px=c3px,zb=c3zb,ys=Math.max(0,Math.ceil(ya-.5)),ye=Math.min(H-1,Math.ceil(yc-.5)-1),hl=yc-ya;if(hl<=0)return;c3stat.tris++;
 for(let y=ys;y<=ye;y++){const yy=y+.5,xl0=xa+(xc-xa)*(yy-ya)/hl,xr0=yy<yb?(yb-ya>0?xa+(xb-xa)*(yy-ya)/(yb-ya):xb):(yc-yb>0?xb+(xc-xb)*(yy-yb)/(yc-yb):xb);
  let xs=xl0<xr0?xl0:xr0,xe=xl0<xr0?xr0:xl0;xs=Math.max(0,Math.ceil(xs-.5));xe=Math.min(W-1,Math.ceil(xe-.5)-1);if(xe<xs)continue;
  const fx=xs+.5-x0,fy=yy-y0;let w=w0+fx*wdx+fy*wdy,r=r0+fx*rdx+fy*rdy,g=g0+fx*gdx+fy*gdy,b=b0+fx*bdx+fy*bdy,i=y*W+xs;const dr=(y&3)*4;
  if(mode===0)for(let x=xs;x<=xe;x++,i++){if(w>zb[i]){zb[i]=w;const d=c3DTH[dr+(x&3)];let R=r+d,G=g+d,B=b+d;R=R<0?0:R>255?255:R;G=G<0?0:G>255?255:G;B=B<0?0:B>255?255:B;px[i]=(255<<24)|(B&248)<<16|(G&248)<<8|(R&248)}w+=wdx;r+=rdx;g+=gdx;b+=bdx}
  else if(mode===1)for(let x=xs;x<=xe;x++,i++){if(w>zb[i]){const p=px[i],d=c3DTH[dr+(x&3)];let R=(p&255)+(r>0?r*al:0)+d,G=((p>>8)&255)+(g>0?g*al:0)+d,B=((p>>16)&255)+(b>0?b*al:0)+d;R=R>255?255:R;G=G>255?255:G;B=B>255?255:B;px[i]=(255<<24)|(B&248)<<16|(G&248)<<8|(R&248)}w+=wdx;r+=rdx;g+=gdx;b+=bdx}
  else for(let x=xs;x<=xe;x++,i++){if(w>zb[i]){const p=px[i],d=c3DTH[dr+(x&3)],pr=p&255,pg=(p>>8)&255,pb=(p>>16)&255;let R=pr+(r-pr)*al+d,G=pg+(g-pg)*al+d,B=pb+(b-pb)*al+d;R=R<0?0:R>255?255:R;G=G<0?0:G>255?255:G;B=B<0?0:B>255?255:B;px[i]=(255<<24)|(B&248)<<16|(G&248)<<8|(R&248)}w+=wdx;r+=rdx;g+=gdx;b+=bdx}}}
let c3DS=null;
/* draw a mesh: every corner is moved in front of the camera, lit and fogged once; then its triangles are filled.
   Solid ones first, then light and glass, so those blend over what is behind them. */
function c3Draw(M,pass){const n=M.p.length/3;if(!n)return;let S=M._s;if(!S||S.length<n*8){if(M===c3D&&c3DS&&c3DS.length>=n*8)S=c3DS;else{S=new Float32Array((n+512)*8);if(M===c3D)c3DS=S}M._s=S}
 const E=c3EN,P=M.p,N=M.n,C=M.c,EM=M.e,ce=c3CE,R=c3CR,U=c3CU,F=c3CF,fl=c3FL,hw=c3W/2,hh=c3H/2,amb=E.amb,sun=E.sun,sd=E.sd,fog=E.fog,fn=E.fn,fr=1/(E.ff-E.fn),L=E.lamps;
 if(pass!==1||!M._lit){M._lit=1;for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],dx=x-ce[0],dy=y-ce[1],dz=z-ce[2],xc=dx*R[0]+dz*R[2],yc=dx*U[0]+dy*U[1]+dz*U[2],zc=dx*F[0]+dy*F[1]+dz*F[2],o=i*8;
  const nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2],e0=EM[i],e=e0>1?1:e0;let lr=amb[0],lg=amb[1],lb=amb[2],d=nx*sd[0]+ny*sd[1]+nz*sd[2];if(d>0){lr+=sun[0]*d;lg+=sun[1]*d;lb+=sun[2]*d}
  for(let k=0;k<L.length;k++){const l=L[k],ax=l[0]-x,ay=l[1]-y,az=l[2]-z,q=ax*ax+ay*ay+az*az;if(q>l[6]*90)continue;let nd=(nx*ax+ny*ay+nz*az)/Math.sqrt(q+.001);if(nd<.25)nd=.25;const a=nd/(1+q/l[6]);lr+=l[3]*a;lg+=l[4]*a;lb+=l[5]*a}
  let r=C[i*3]*(e+(1-e)*lr),g=C[i*3+1]*(e+(1-e)*lg),b=C[i*3+2]*(e+(1-e)*lb),f=(zc-fn)*fr;f=f<0?0:f>1?1:f;if(e0>1)f=0;else if(e>0)f*=1-e*.6;
  r+=(fog[0]-r)*f;g+=(fog[1]-g)*f;b+=(fog[2]-b)*f;
  S[o]=xc;S[o+1]=yc;S[o+2]=zc;S[o+3]=r>255?255:r;S[o+4]=g>255?255:g;S[o+5]=b>255?255:b;if(zc>c3NEAR){const w=1/zc;S[o+6]=hw+xc*fl*w;S[o+7]=hh-yc*fl*w}}}
 const T=M.t,W=c3W,H=c3H;
 for(let k=0;k<T.length;k+=5){const md=T[k+3],mode=md&7;if(pass===0?mode!==0:mode===0)continue;const a=T[k]*8,b=T[k+1]*8,c=T[k+2]*8,za=S[a+2],zb=S[b+2],zc=S[c+2],al=T[k+4];
  if(za>c3NEAR&&zb>c3NEAR&&zc>c3NEAR){const x0=S[a+6],y0=S[a+7],x1=S[b+6],y1=S[b+7],x2=S[c+6],y2=S[c+7];
   if((x0<0&&x1<0&&x2<0)||(x0>W&&x1>W&&x2>W)||(y0<0&&y1<0&&y2<0)||(y0>H&&y1>H&&y2>H))continue;
   if(!(md&8)&&(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)>=0)continue;
   c3Ras(x0,y0,1/za,S[a+3],S[a+4],S[a+5],x1,y1,1/zb,S[b+3],S[b+4],S[b+5],x2,y2,1/zc,S[c+3],S[c+4],S[c+5],mode,al)}
  else if(za>c3NEAR||zb>c3NEAR||zc>c3NEAR){ /* crosses the near plane: cut it there */
   const V=[a,b,c],o=[];for(let i=0;i<3;i++){const p=V[i],q=V[(i+1)%3],zp=S[p+2],zq=S[q+2];if(zp>c3NEAR)o.push([S[p],S[p+1],zp,S[p+3],S[p+4],S[p+5]]);
    if((zp>c3NEAR)!==(zq>c3NEAR)){const u=(c3NEAR-zp)/(zq-zp);o.push([S[p]+(S[q]-S[p])*u,S[p+1]+(S[q+1]-S[p+1])*u,c3NEAR,S[p+3]+(S[q+3]-S[p+3])*u,S[p+4]+(S[q+4]-S[p+4])*u,S[p+5]+(S[q+5]-S[p+5])*u])}}
   for(const v of o){const w=1/v[2];v[6]=hw+v[0]*fl*w;v[7]=hh-v[1]*fl*w;v[2]=w}
   for(let i=1;i+1<o.length;i++){const p=o[0],q=o[i],s=o[i+1];if(!(md&8)&&(q[6]-p[6])*(s[7]-p[7])-(s[6]-p[6])*(q[7]-p[7])>=0)continue;c3Ras(p[6],p[7],p[2],p[3],p[4],p[5],q[6],q[7],q[2],q[3],q[4],q[5],s[6],s[7],s[2],s[3],s[4],s[5],mode,al)}}}}
/* is a ball of this size anywhere in the picture? (generous: it only has to rule out what is plainly off screen) */
function c3Seen(c,R){const dx=c[0]-c3CE[0],dy=c[1]-c3CE[1],dz=c[2]-c3CE[2],zc=dx*c3CF[0]+dy*c3CF[1]+dz*c3CF[2];if(zc<-R)return false;if(zc<R*1.2)return true; /* it reaches the camera: always in */
 const xc=dx*c3CR[0]+dz*c3CR[2],yc=dx*c3CU[0]+dy*c3CU[1]+dz*c3CU[2],k=(zc+R)/c3FL;
 return Math.abs(xc)<=k*c3W/2+R*1.5&&Math.abs(yc)<=k*c3H/2+R*1.5}
function c3Show(solid,clear){for(const m of solid)if(!m.bc||c3Seen(m.bc,m.br)){m._lit=0;c3Draw(m,0)}for(const m of clear){m._lit=0;c3Draw(m,0)}for(const m of clear)c3Draw(m,1)}

/* ---------- 2. shapes ---------- */
function c3Box(x0,y0,z0,x1,y1,z1,c,c2,e,mode,al){c=c3C(c);c2=c2?c3C(c2):c;const f=(nx,ny,nz,P)=>{const i=P.map(p=>c3V(p[0],p[1],p[2],nx,ny,nz,p[1]===y1?c2:c,e));c3Q(i[0],i[1],i[2],i[3],mode,al)};
 f(0,1,0,[[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0]]);f(0,-1,0,[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]);f(0,0,1,[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]);
 f(0,0,-1,[[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0]]);f(1,0,0,[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]]);f(-1,0,0,[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]])}
/* a tube, cone or prism round the Y axis: n sides, radius r0 at y0 and r1 at y1 */
function c3Cyl(n,r0,r1,y0,y1,c,c2,e,flat,off,mode,al){c=c3C(c);c2=c2?c3C(c2):c;const sl=(r0-r1)/(y1-y0||1),o=off||0,B=[],Tp=[];
 for(let i=0;i<=n;i++){const a=i/n*6.2832+o,ca=Math.cos(a),sa=Math.sin(a);if(flat){const am=(i+.5)/n*6.2832+o,cm=Math.cos(am),sm=Math.sin(am);
   if(i<n){const a2=(i+1)/n*6.2832+o,c2a=Math.cos(a2),s2a=Math.sin(a2),v0=c3V(r0*ca,y0,r0*sa,cm,sl,sm,c,e),v1=c3V(r0*c2a,y0,r0*s2a,cm,sl,sm,c,e),v2=c3V(r1*c2a,y1,r1*s2a,cm,sl,sm,c2,e),v3=c3V(r1*ca,y1,r1*sa,cm,sl,sm,c2,e);if(r1>0)c3Q(v0,v1,v2,v3,mode,al);else c3F(v0,v1,v3,mode,al)}}
  else{B.push(c3V(r0*ca,y0,r0*sa,ca,sl,sa,c,e));Tp.push(c3V(r1*ca,y1,r1*sa,ca,sl,sa,c2,e))}}
 if(!flat)for(let i=0;i<n;i++){if(r1>0)c3Q(B[i],B[i+1],Tp[i+1],Tp[i],mode,al);else c3F(B[i],B[i+1],Tp[i],mode,al)}
 if(r1>0){const m=c3V(0,y1,0,0,1,0,c2,e),R=[];for(let i=0;i<n;i++){const a=i/n*6.2832+o;R.push(c3V(r1*Math.cos(a),y1,r1*Math.sin(a),0,1,0,c2,e))}for(let i=0;i<n;i++)c3F(m,R[i],R[(i+1)%n],mode,al)}}
/* a ball or egg: c at the bottom, c2 at the top; lo and hi cut it (0 to 1, bottom to top) */
function c3Ball(rx,ry,rz,c,c2,S,Rg,e,lo,hi,mode,al){c=c3C(c);c2=c2?c3C(c2):c;S=S||7;Rg=Rg||5;lo=lo||0;hi=hi===undefined?1:hi;const I=[];
 for(let j=0;j<=Rg;j++){const u=lo+(hi-lo)*j/Rg,ph=(u-.5)*Math.PI,cp=Math.cos(ph),sp=Math.sin(ph),col=[c[0]+(c2[0]-c[0])*u,c[1]+(c2[1]-c[1])*u,c[2]+(c2[2]-c[2])*u],row=[];
  for(let i=0;i<=S;i++){const a=i/S*6.2832,x=cp*Math.cos(a),z=cp*Math.sin(a);row.push(c3V(rx*x,ry*sp,rz*z,x/rx,sp/ry,z/rz,col,e))}I.push(row)}
 for(let j=0;j<Rg;j++)for(let i=0;i<S;i++){const a=I[j][i],b=I[j][i+1],d=I[j+1][i+1],f=I[j+1][i],bot=lo+(hi-lo)*j/Rg<=.001,top=lo+(hi-lo)*(j+1)/Rg>=.999;if(bot)c3F(f,a,d,mode,al);else if(top)c3F(a,b,f,mode,al);else c3Q(a,b,d,f,mode,al)}}
/* a soft light that always faces the camera: bright in the middle, nothing at the rim */
function c3Glow(x,y,z,rad,col,al){col=c3C(col);const m=c3X,wx=m[0]*x+m[1]*y+m[2]*z+m[3],wy=m[4]*x+m[5]*y+m[6]*z+m[7],wz=m[8]*x+m[9]*y+m[10]*z+m[11],M=c3M,R=c3CR,U=c3CU,i0=M.p.length/3,K=[0,0,0];
 M.p.push(wx,wy,wz);M.n.push(0,1,0);M.c.push(col[0],col[1],col[2]);M.e.push(2);
 for(let i=0;i<8;i++){const a=i/8*6.2832,ca=Math.cos(a)*rad,sa=Math.sin(a)*rad;M.p.push(wx+R[0]*ca+U[0]*sa,wy+U[1]*sa,wz+R[2]*ca+U[2]*sa);M.n.push(0,1,0);M.c.push(K[0],K[1],K[2]);M.e.push(2)}
 for(let i=0;i<8;i++)M.t.push(i0,i0+1+i,i0+1+(i+1)%8,9,al===undefined?1:al)}
/* a flat round patch on the ground: shadows and ripples */
function c3Disc(x,y,z,rad,col,al,mode,rz){col=c3C(col);const m=c3V(x,y,z,0,1,0,col,0),R=[];for(let i=0;i<8;i++){const a=i/8*6.2832;R.push(c3V(x+Math.cos(a)*rad,y,z+Math.sin(a)*(rz||rad),0,1,0,col,0))}for(let i=0;i<8;i++)c3M.t.push(m,R[i],R[(i+1)%8],(mode||2)|8,al)}
/* a shaft of light from one point to another: two crossed blades, bright at the root */
function c3Beam(x0,y0,z0,x1,y1,z1,w0,w1,col,al){col=c3C(col);const far=[col[0]*.55,col[1]*.55,col[2]*.55],dx=x1-x0,dy=y1-y0,dz=z1-z0,l=Math.hypot(dx,dy,dz)||1,ax=-dz/l,az=dx/l,M=c3M;
 const q=(ox,oy,oz)=>{const i=M.p.length/3;[[x0,y0,z0,w0,col],[x1,y1,z1,w1,far]].forEach(([x,y,z,w,c])=>{for(const s of[-1,1]){M.p.push(x+ox*w*s,y+oy*w*s,z+oz*w*s);M.n.push(0,1,0);M.c.push(c[0],c[1],c[2]);M.e.push(2)}});M.t.push(i,i+1,i+3,9,al,i,i+3,i+2,9,al)};
 q(ax,0,az);q(0,1,0)}
/* ---------- trees ---------- */
function c3Tree(x,z,h,k){const y=c3G(x,z),d=['#1c5038','#184838','#285020','#122c28'][k%4],l=['#3c9858','#38907c','#58a040','#285c44'][k%4];c3Push();c3T(x,y-.1,z);c3Cyl(5,.2*h/3,.13*h/3,0,h*.42,'#3c2414','#6a4428');
 if(k%3===0){c3Cyl(6,h*.34,0,h*.3,h*.72,d,l);c3Cyl(6,h*.25,0,h*.58,h*1.05,d,l)}else{c3T(0,h*.68,0);c3Ball(h*.34,h*.36,h*.34,d,l,6,4)}c3Pop()}
/* ---------- 4. the cast and the props ---------- */
const C3K=[40,32,56];
function c3Shadow(x,y,z,rad){c3Disc(x,y+.055,z,rad,[0,0,0],.3)}
/* a person: big head, small body, the way the sprites are. o: cap, capL, coat, coatL, kind, walk, up, arm */
function c3Person(x,z,ang,o){const sk2=o.sit===true?1:+o.sit||0,y=o.y!==undefined?o.y:c3G(x,z),wk=o.walk?1:0,sw=Math.sin((o.walk||0)*9)*.6*wk,bob=Math.abs(Math.sin((o.walk||0)*9))*.05*wk,sk=c3C(o.skin||'#f8dcb0'),bt='#583828';
 if(!o.sit)c3Shadow(x,y,z,o.lie?.7:.44);c3Push();c3T(x,y+bob,z);c3RY(ang);if(o.kid)c3S(o.kid,o.kid,o.kid); /* HEARTHSIDE: kids */if(o.lie){c3T(0,.3,0);c3RX(-1.5708)}
 for(const s of[-1,1]){c3Push();c3T(s*.13,.36,0);c3RX(sk2?(-1.25+s*.08)*sk2+s*sw*(1-sk2):s*sw); /* HEARTHSIDE: sit can be part-way */c3Box(-.1,-.36,-.11,.1,0,.13,bt,o.legs||o.coat);c3Pop()}
 if(o.kind==='erin')c3Cyl(6,.36,.2,.24,.84,o.coat,o.coatL);else c3Cyl(6,.27,.21,.3,.84,o.coat,o.coatL);
 for(const s of[-1,1]){c3Push();c3T(s*.3,.78,0);c3RZ(s*.2);c3RX(-s*sw+(o.arm&&s>0?-o.arm:0)+(o.arms?-o.arms:0));c3Box(-.07,-.4,-.07,.07,0,.07,o.coat,o.coatL);c3Box(-.065,-.5,-.065,.065,-.4,.065,sk);c3Pop()}
 c3T(0,1.12,0);c3RX(-(o.up||0));c3Ball(.3,.28,.29,c3Mix(sk,'#d8a880',.5),sk,8,5);
 if(o.eyes==='red'){c3Box(-.18,-.05,.25,-.08,.06,.285,'#d85858','#f08080');c3Box(.08,-.05,.25,.18,.06,.285,'#d85858','#f08080');c3Box(-.17,-.03,.255,-.09,.015,.295,C3K);c3Box(.09,-.03,.255,.17,.015,.295,C3K)}
 else if(o.eyes==='sleepy'){c3Box(-.17,-.02,.255,-.09,.01,.295,C3K);c3Box(.09,-.02,.255,.17,.01,.295,C3K)}
 else if(o.eyes==='happy'){c3Box(-.17,.03,.255,-.09,.06,.295,C3K);c3Box(.09,.03,.255,.17,.06,.295,C3K)}
 else{c3Box(-.17,-.04,.255,-.09,.07,.295,C3K);c3Box(.09,-.04,.255,.17,.07,.295,C3K)} /* HEARTHSIDE: eyes */
 if(o.kind==='erin'){c3Ball(.33,.3,.32,o.cap,o.capL,8,3,0,.52,1);c3Push();c3T(0,-.04,-.14);c3Ball(.32,.34,.24,o.cap,o.capL,7,4);c3Pop();c3Box(-.33,-.2,-.1,-.25,.12,.14,o.cap);c3Box(.25,-.2,-.1,.33,.12,.14,o.cap)}
 else if(o.kind==='ranger'){c3Ball(.3,.3,.3,o.cap,o.capL,8,3,0,.55,1);c3Cyl(8,.52,.5,.06,.1,o.cap,o.capL);c3Cyl(8,.31,.3,.1,.17,'#c03030','#e05050');c3Box(-.3,-.12,-.26,.3,.04,-.1,'#583828')}
 else if(o.kind==='ruby'){/* HEARTHSIDE: Ruby, curls and pigtails with green bows */c3Ball(.34,.32,.33,o.cap,o.capL,8,3,0,.5,1);for(const sx of[-1,1]){c3Push();c3T(sx*.36,.05,-.05);c3Ball(.13,.16,.13,o.cap,o.capL,6,3);c3T(0,.14,0);c3Box(-.09,-.03,-.04,.09,.03,.04,'#3aa848','#58d868');c3Pop()}}
 else if(o.kind==='sav'){/* HEARTHSIDE: Sav, short hair and a beard, earbuds in */c3Ball(.32,.29,.31,o.cap,o.capL,8,3,0,.56,1);c3Box(-.2,-.24,.16,.2,-.1,.3,'#1a1410');c3Box(-.26,-.22,-.05,-.19,-.02,.26,'#1a1410');c3Box(.19,-.22,-.05,.26,-.02,.26,'#1a1410');c3Box(.29,-.03,-.03,.34,.05,.03,'#ffffff');c3Box(-.34,-.03,-.03,-.29,.05,.03,'#ffffff')}
 else{c3Ball(.325,.3,.315,o.cap,o.capL,8,3,0,.5,1);c3Box(-.24,.02,.18,.24,.07,.5,o.cap,o.capL);if(o.kind==='marcus'){c3Box(-.2,-.24,.16,.2,-.1,.3,'#704828');c3Box(-.26,-.22,-.05,-.19,-.02,.26,'#704828');c3Box(.19,-.22,-.05,.26,-.02,.26,'#704828')}else c3Box(-.3,-.12,-.26,.3,.04,-.1,'#583828')}
 c3Pop()}
const C3ERIN={cap:'#b84828',capL:'#e87848',coat:'#9070d0',coatL:'#c0a8f0',kind:'erin'},C3MARC={cap:'#284878',capL:'#5080b8',coat:'#e88020',coatL:'#f8c060',kind:'marcus'},C3RANG={cap:'#a88040',capL:'#e8c888',coat:'#506838',coatL:'#88a060',skin:'#e8c098',kind:'ranger'},C3DEREK={cap:'#1c4a98',capL:'#2a6ad0',coat:'#7a2a20',coatL:'#a03a2e',legs:'#3c4a66',skin:'#e8b088',kind:'marcus'};
/* a sprout: a round body in its own colours, two eyes, a stem with a leaf, a bud or a flower */
function c3Sprout(x,z,type,o){o=o||{};const T=TYPES[type%TYPES.length],y=(o.y!==undefined?o.y:c3G(x,z))+(o.hop||0),st=o.stage===undefined?2:o.stage;
 if(!o.noSh)c3Shadow(x,y-(o.hop||0),z,.2);c3Push();c3T(x,y,z);c3RY(o.ang||0);if(o.s)c3S(o.s,o.s,o.s);
 c3Push();c3T(0,.21,0);if(type%TYPES.length===1)c3Box(-.19,-.2,-.19,.19,.19,.19,T.d,T.c);else c3Ball(.2,.21,.2,T.d,c3Mix(T.c,T.l,.35),7,4);c3Pop();
 c3Box(-.11,.2,.165,-.05,.3,.2,C3K);c3Box(.05,.2,.165,.11,.3,.2,C3K);c3Box(-.02,.4,-.02,.02,.6,.02,'#2c6030');
 if(st===0){const a=c3V(0,.6,0,0,1,0,c3C('#70d850'),0),b=c3V(.16,.66,.04,0,1,0,c3C('#70d850'),0),c=c3V(.1,.6,-.1,0,1,0,c3C('#48a838'),0);c3M.t.push(a,b,c,8,1)}
 else if(st===1){c3T(0,.64,0);c3Ball(.06,.08,.06,'#c8b030','#f8f0a0',5,3)}
 else{c3T(0,.66,0);c3Ball(.12,.07,.12,FL[0],FL[1],6,3);c3T(0,.05,0);c3Ball(.04,.04,.04,'#f8d040','#f8d040',4,2)}
 c3Pop()}
/* Louie */
function c3Dog(x,z,ang,o){o=o||{};const y=o.y!==undefined?o.y:c3G(x,z),O=o.col||'#e89040',Cm=o.col2||'#fff0d8',wk=o.walk?Math.sin(o.walk*11)*.5:0,sit=o.sit?1:0;
 c3Shadow(x,y,z,.5*(o.s||1));c3Push();c3T(x,y+(o.walk?Math.abs(Math.sin(o.walk*11))*.04:0),z);c3RY(ang);if(o.s)c3S(o.s,o.s,o.s); /* HEARTHSIDE: any dog's colours and size */
 [[-.14,.26,1],[.14,.26,-1],[-.14,-.26,-1],[.14,-.26,1]].forEach(([lx,lz,s])=>{c3Push();c3T(lx,sit&&lz<0?.2:.34,lz);c3RX(wk*s);c3Box(-.06,sit&&lz<0?-.2:-.34,-.06,.06,0,.07,Cm,O);c3Pop()});
 c3Push();c3T(0,.5,-.02);c3RX(-sit*.55);c3Ball(.22,.2,.42,Cm,O,7,4);c3Pop();
 c3Push();c3T(0,.6+sit*.2,-.44+sit*.1);c3Ball(.1,.14,.12,Cm,Cm,5,3);c3Pop();
 c3T(0,.74+sit*.2,.34+sit*-.08);c3RX(-(o.up||0));c3Cyl(6,.2,.19,-.2,-.1,o.band||'#e03040');c3Ball(.21,.2,.21,c3Mix(O,Cm,.4),O,7,4);c3Box(-.085,-.11,.14,.085,0,.34,Cm);c3Box(-.035,-.03,.33,.035,.03,.37,C3K);
 if(o.eyes==='side'){c3Box(-.12,.025,.17,-.07,.055,.2,C3K);c3Box(.1,.025,.17,.15,.055,.2,C3K)}else if(o.eyes==='sleepy'){c3Box(-.14,.035,.17,-.08,.05,.2,C3K);c3Box(.08,.035,.17,.14,.05,.2,C3K)}else{c3Box(-.14,.02,.17,-.08,.08,.2,C3K);c3Box(.08,.02,.17,.14,.08,.2,C3K)} /* HEARTHSIDE: Louie's side-eye */
 for(const s of[-1,1]){c3Push();c3T(s*.13,.14,-.02);c3Cyl(3,.085,0,0,.17,O,Cm,0,1);c3Pop()}
 c3Pop()}
/* Old Thornback: a great red dome with a sleepy head. up: 0 asleep to 1 looking up */
function c3Thorn(x,z,ang,o){o=o||{};const y=c3G(x,z),br=1+Math.sin((o.t||0)*1.4)*.025,up=o.up||0;c3Shadow(x,y,z,2.2);c3Push();c3T(x,y,z);c3RY(ang);
 c3Push();c3T(0,.95*br,0);c3Ball(1.5,1.05*br,1.9,'#7a2030','#f07878',9,5);c3Pop();
 for(let k=0;k<9;k++){const a=k*.7+.4,rr=.6+(k%3)*.35;c3Push();c3T(Math.cos(a)*rr,1.9*br-rr*rr*.42,Math.sin(a)*rr*1.2);c3Ball(.15,.1,.15,'#c8a030','#f8d858',5,2);c3Pop()}
 for(const s of[-1,1])for(const f of[-1,1]){c3Push();c3T(s*1.05,.28,f*1.15);c3Ball(.36,.3,.4,'#7a2030','#b83848',5,3);c3Pop()}
 c3T(0,.7+up*.55,1.85);c3RX(-up*.5);c3Ball(.62,.52,.6,'#b83848','#f07878',8,4);c3Box(-.4,.02,.46,-.2,.02+.13*(.25+up*.75),.56,'#ffffff');c3Box(.2,.02,.46,.4,.02+.13*(.25+up*.75),.56,'#ffffff');
 c3Box(-.33,.02,.52,-.26,.02+.1*(.25+up*.75),.58,C3K);c3Box(.26,.02,.52,.33,.02+.1*(.25+up*.75),.58,C3K);c3Box(-.22,-.28,.44,.22,-.22,.6,'#f8f0d0');c3Pop()}
/* the Great Lantern: stone plinth with four sockets, a post, a glass cage, a red roof. L is how bright it burns */
function c3Lantern(L,n,o){o=o||{};const lit=n>0||o.force,gl=lit?c3Mix('#705838','#fff0a0',Math.min(1,L)):c3C('#4a3a30');
 c3Cyl(8,1.5,1.3,0,.22,'#585068','#888098',0,1);c3Cyl(8,1.2,1.05,.22,.62,'#686078','#b0a8c0',0,1);
 for(let i=0;i<4;i++){const a=i*1.5708+.785,x=Math.cos(a)*1.02,z=Math.sin(a)*1.02;c3Push();c3T(x,.62,z);c3RY(-a);c3Box(-.13,0,-.13,.13,.1,.13,i<n?'#f8d030':'#504860',i<n?'#fff8a0':'#504860',i<n?.9:0);c3Pop()}
 c3Box(-.17,.62,-.17,.17,2.5,.17,'#382818','#684830');c3Box(-.75,2.42,-.75,.75,2.56,.75,'#282038','#383048');
 for(const [sx,sz] of[[-1,-1],[1,-1],[1,1],[-1,1]])c3Box(sx*.68-.06,2.56,sz*.68-.06,sx*.68+.06,3.6,sz*.68+.06,'#282038');
 c3Box(-.6,2.6,-.6,.6,3.56,.6,gl,gl,lit?Math.min(1,.35+L*.65):0);
 c3Box(-.95,3.6,-.95,.95,3.74,.95,'#782828','#c04848');c3Push();c3T(0,3.74,0);c3Cyl(4,1.02,.12,0,.62,'#a03838','#e06060',0,1,.785);c3T(0,.66,0);c3Ball(.13,.13,.13,'#c04848','#f07070',5,3);c3Pop();
 if(lit&&L>0){c3Glow(0,3.08,0,1.5+L*1.3,'#ffe890',.5*Math.min(1.4,L));c3Glow(0,3.08,0,.8,'#fff8d0',.6*Math.min(1.2,L))}}
/* a puff of cloud: see-through, soft */
function c3Puff(x,y,z,rad,al){c3Push();c3T(x,y,z);c3Ball(rad,rad*.8,rad,[214,222,230],[255,255,255],6,3,.55,0,1,2,al);c3Pop()}
/* the Flow Pros van, side door open toward local +z. who: draw Marcus and Derek sitting in the door (1 both, 2 Derek only).
   rip 0 to 1: how big the cloud is */
let C3VAN=[-8.5,6.2,2.55];
function c3Van(who,rip,t,o){o=o||{};const V=o.pos||C3VAN,x=V[0],z=V[1],y=c3G(x,z)+(o.yo||0),W1='#c8ccd8',W2='#f4f6fa',K='#181420';c3Shadow(x,c3G(x,z),z,2.3);c3Push();c3T(x,y,z);c3RY(V[2]);if(o.tilt)c3RZ(o.tilt);
 c3Box(-2,.45,-.9,1.1,2.1,.9,W1,W2);c3Box(1.1,.45,-.86,2,1.3,.86,W1,W2);c3Box(1.1,1.3,-.82,1.55,2,.82,'#5888b8','#a8d0f0');c3Box(1.98,.8,-.7,2.03,1,.7,'#f8e060','#fff8a0',.6);c3Box(1.95,.45,-.9,2.06,.62,.9,'#383048');
 for(const s of[-1,1]){c3Box(-2.01,1,s*.9-.012,1.11,1.22,s*.9+.012,'#1c4a98','#2a6ad0');c3Box(1.2,1.38,s*.86-.01,1.5,1.9,s*.86+.01,'#5888b8','#a8d0f0')}
 c3Box(-1.25,.55,.5,.25,1.95,.915,K,'#241c30');c3Box(-1.25,.5,.9,.25,.58,1.12,'#383048','#686078');c3Box(-2.35,.55,.92,-1.25,1.95,.99,W1,W2);c3Box(-2.3,1,.99,-1.3,1.22,1.0,'#1c4a98','#2a6ad0');
 for(const wx of[-1.35,1.25])for(const s of[-1,1]){c3Push();c3T(wx,.42,s*.82);c3RX(s*1.5708);c3Cyl(8,.42,.42,-.1,.14,K,'#383048',0,1);c3Cyl(6,.2,.2,.14,.16,'#888098','#b0a8c0',0,1);c3Pop()}
 c3Box(-1.8,2.1,-.55,.9,2.2,-.4,'#a87040','#c89050');c3Box(-1.8,2.1,.1,.9,2.2,.25,'#a87040','#c89050');for(let k=0;k<5;k++)c3Box(-1.7+k*.62,2.1,-.55,-1.62+k*.62,2.17,.25,'#a87040');c3Box(-1.9,2.2,-.3,1,2.34,-.14,'#b86838','#e89860');
 if(who===3){const h1=o.hit||0,h2=o.hit2||0;c3Person(-.12,.72,-.1,Object.assign({},C3MARC,{y:.3,sit:1,arms:.9+h1*.6,up:-.1+h1*.25}));c3Person(-.88,.72,.15,Object.assign(c3Look(),{y:.3+(o.jump||0),sit:1,arms:.9+h2*.6,up:-.1+h2*.25}));
  const rx=h2>h1?-.86:-.1;c3Push();c3T(rx,1.02+Math.max(h1,h2)*.12,1.08);c3Cyl(6,.09,.06,0,.12,'#70c8b0','#c0fff0',.5,1);c3Cyl(6,.035,.035,.12,.36,'#a8e8d8','#e8fff8',.5,1);c3Pop();if(Math.max(h1,h2)>.2&&Math.max(h1,h2)<.95)c3Glow(rx+.12,1.1,1.14,.22,'#ff9040',.8)}
 else if(who){const hit=o.hit||0;if(who===1)c3Person(-.12,.72,o.mturn||0,Object.assign({},C3MARC,{y:.3,sit:1,arm:o.marm||0,up:.05}));
  c3Person(-.88,.72,.15,Object.assign({},C3DEREK,{y:.3,sit:1,arms:1.1+hit*.5,up:-.1+hit*.25}));
  c3Push();c3T(-.86,1.02+hit*.12,1.08);c3Cyl(6,.09,.06,0,.12,'#70c8b0','#c0fff0',.5,1);c3Cyl(6,.035,.035,.12,.36,'#a8e8d8','#e8fff8',.5,1);c3Pop();if(hit>.2&&hit<.95)c3Glow(-.74,1.1,1.14,.22,'#ff9040',.8)}
 c3Pop();
 if(rip>0){const n=[Math.sin(V[2]),Math.cos(V[2])],ax=[Math.cos(V[2]),-Math.sin(V[2])];for(let k=0;k<9;k++){const q=(t*.22+k*.111)%1,r0=(.35+q*1.3)*rip,sx=-.6+Math.sin(k*2.4)*.7;
   c3Puff(x+ax[0]*sx+n[0]*(1+q*1.6)+Math.sin(t+k)*.2,y+1.3+q*2.6,z+ax[1]*sx+n[1]*(1+q*1.6)+Math.cos(t*.8+k)*.2,r0,.42*(1-q)*Math.min(1,rip))}}}
const c3VanAt=(side,along,h)=>{const a=C3VAN[2];return[C3VAN[0]+Math.sin(a)*side+Math.cos(a)*along,h,C3VAN[1]+Math.cos(a)*side-Math.sin(a)*along]};
/* Marcus's hot tub: a barrel, hot water, and the Embers that heat it */
let C3TUB=[-9.6,2.6]; /* HEARTHSIDE: moved to Marcus's yard */
function c3Tub(t,full){const x=C3TUB[0],z=C3TUB[1],y=c3G(x,z);c3Shadow(x,y,z,1.7);c3Push();c3T(x,y,z);c3Cyl(10,1.25,1.4,0,1.05,'#6a4428','#c89050');c3Cyl(10,1.42,1.42,.3,.4,'#383048','#686078');c3Cyl(10,1.44,1.44,.75,.85,'#383048','#686078');
 if(full){c3Disc(0,.98,0,1.3,[120,190,240],.85,2);for(let k=0;k<5;k++){const q=(t*.35+k*.2)%1;c3Puff(Math.sin(k*2.1)*.7,1.2+q*2.2,Math.cos(k*1.7)*.7,.35+q*.5,.34*(1-q))}}c3Pop();
 if(full)for(let k=0;k<7;k++){const a=k*.9+.3;c3Sprout(x+Math.cos(a)*1.75,z+Math.sin(a)*1.75,0,{ang:Math.atan2(-Math.cos(a),-Math.sin(a)),hop:Math.abs(Math.sin(t*5+k))*.06});c3Glow(x+Math.cos(a)*1.75,y+.3,z+Math.sin(a)*1.75,.5,'#ff9040',.3)}}
/* moonblooms in Erin's garden. open 0 to 1: each one a little after the last */
function c3Moonblooms(open,t){const gx=C3GA[0],gz=C3GA[1],y=c3G(gx,gz);for(let k=0;k<10;k++){const fx=gx-3.2+(k%5)*1.55+((k/5)|0)*.5,fz=gz-1.6+((k/5)|0)*1.9+(k%2)*.3,o=c3Sm(k*.08,k*.08+.25,open);c3Push();c3T(fx,y+.14,fz);c3Box(-.02,0,-.02,.02,.5,.02,'#2c8030');c3T(0,.56,0);c3Ball(.07+o*.13,.09+o*.05,.07+o*.13,c3Mix('#6878a8','#a8c8ff',o),c3Mix('#8898c8','#ffffff',o),6,3,o*.9);c3Pop();if(o>.05)c3Glow(fx,y+.72,fz,.3+o*.45+Math.sin(t*2+k)*.04,'#a8c8ff',.42*o)}}
