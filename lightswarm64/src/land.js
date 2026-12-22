/* =====================================================================
   LIGHTSWARM 64 - the land
   For each place: a ground texture worked out from noise (with height for
   bumps, and glow where something burns or is lit), what stands on it
   (grass that sways and parts round you, stones, snow, scraps), what
   drifts through the air, and the colours it is graded with.
   A place's ground is made the first time it is seen.
   ===================================================================== */
'use strict';
/* k kind, c dark/mid/light/accent, sz world units a tile covers, bump, gloss, mix how much the finer layer shows
   s what stands on it: [kind, density, colour low, colour high, height] ; air ; grade */
const LAND={
 hollow:{k:'grass',c:['#1c3a1c','#356032','#58863f','#9ab050'],sz:120,bump:2.2,gloss:.1,mix:.75,s:['grass',1,'#1e4020','#7cb04c',5.2,'#f8e8a0'],air:'fly',lift:[.12,.2,.75],gain:[1.02,1.02,1]},
 woods:{k:'grass',c:['#162c1a','#274828','#3e6634','#6a5030'],sz:110,bump:2.6,gloss:.1,mix:.75,s:['grass',1.1,'#12301a','#4f8a3c',6.2,'#c8e0a0'],air:'fly',mist:1,lift:[.05,.35,.4],gain:[.96,1.04,.94]},
 yard:{k:'slab',c:['#1c1a19','#353230','#4c4742','#6e4424'],sz:150,bump:2.4,gloss:.35,mix:0,s:['scrap',.35,'#3a3632','#9a6a3a',2],air:'dust',lift:[.5,.3,.2],gain:[1.06,1,.92]},
 badlands:{k:'dirt',c:['#2c2036','#4c3852','#6e5068','#c070a0'],sz:120,bump:2.6,gloss:.12,mix:.7,s:['grass',.45,'#5a2c60','#f088c8',5,'#8af0ff'],air:'spark',lift:[.4,.12,.55],gain:[1.02,.98,1.02]},
 block:{k:'asphalt',c:['#1e1e24','#34343c','#4a4a54','#62626c'],sz:130,bump:2,gloss:.4,mix:.6,s:['grass',.28,'#26321e','#7a8a4a',4],air:'dust',lift:[.2,.25,.8],gain:[1.02,1,1.02]},
 wastes:{k:'lava',c:['#140b09','#2c1a16','#46302a','#ff6a18'],sz:140,bump:3.4,gloss:.15,mix:.5,s:['rock',.7,'#2a1812','#5a3a2c',2.6],air:'ember',lift:[.45,.15,.12],gain:[1.04,.98,.93]},
 gloom:{k:'grass',c:['#12222a','#20383e','#345456','#5898b0'],sz:120,bump:2.2,gloss:.35,mix:.75,s:['grass',1,'#0e2c3a','#4aa8b0',5.6,'#a8f0ff'],air:'fly2',mist:1,lift:[.05,.25,.5],gain:[.96,1.01,1.05]},
 thornback:{k:'dirt',c:['#160e14','#2c1c24','#463038','#9a3040'],sz:110,bump:3,gloss:.2,mix:.7,s:['thorn',.6,'#2c1620','#a84858',6],air:'spore',mist:1,lift:[.4,.05,.3],gain:[1.02,.97,1]},
 tower:{k:'metal',c:['#10121a','#1e2434','#303a54','#40a0ff'],sz:96,bump:1.8,gloss:.55,mix:0,s:null,air:'spark2',lift:[.05,.15,.6],gain:[.98,1,1.06]},
 peak:{k:'rock',c:['#343a48','#505666','#707890','#a8b4cc'],sz:140,bump:3.2,gloss:.25,mix:.6,s:['rock',.55,'#4a5060','#98a0b4',3],air:'snow',lift:[.25,.35,.9],gain:[1,1.01,1.05]},
 pit:{k:'sand',c:['#1e110d','#3a241b','#5a3c2a','#641c20'],sz:120,bump:2,gloss:.08,mix:.7,s:['rock',.3,'#3a2418','#7a5a40',1.8],air:'dust',lift:[.4,.12,.15],gain:[1.04,.98,.94]},
 alley:{k:'cobble',c:['#121216','#28282e','#44444c','#5c5c66'],sz:90,bump:4,gloss:.7,mix:.25,s:null,air:'rain',mist:1,lift:[.25,.3,.5],gain:[.98,.99,1.04]},
 winter:{k:'snow',c:['#4a5a78','#62728e','#8090ac','#b4c6e4'],sz:150,bump:2.2,gloss:.3,mix:.55,s:['grass',.22,'#6a7488','#b8c4d8',5],air:'snow',lift:[.1,.3,1],gain:[.96,1,1.08]},
 cinderwell:{k:'brick',c:['#120a0c','#2a1a18','#3e2822','#ff6428'],sz:100,bump:3.2,gloss:.4,mix:0,s:['rock',.3,'#1e1210','#4a3028',1.8],air:'ember',mist:1,lift:[.45,.15,.12],gain:[1.04,.98,.94]},
 harbor:{k:'plank',c:['#24231a','#4a4634','#666046','#8a845c'],sz:110,bump:3,gloss:.4,mix:0,s:null,air:'rain',lift:[.35,.4,.25],gain:[1,1.02,.94]},
 drawer:{k:'plank',c:['#2e1c12','#4c301e','#68492c','#8c6a40'],sz:170,bump:1.8,gloss:.3,mix:0,s:null,air:'dust',lift:[.6,.35,.1],gain:[1.06,1,.9]},
 cages:{k:'court',c:['#1e1e24','#32323a','#464650','#ff2d78'],sz:190,bump:1.6,gloss:.35,mix:.2,s:null,air:'dust',lift:[.6,.1,.6],gain:[1.04,.98,1.03]},
 mall:{k:'tile',c:['#3a3734','#5c5854','#767069','#94908a'],sz:120,bump:1.6,gloss:.55,mix:0,s:null,air:'dust',lift:[.4,.2,.6],gain:[1,.99,1.02]}};
for(const k in LAND)GRADE[k]={lift:LAND[k].lift,gain:LAND[k].gain};
/* ---------- noise that wraps ---------- */
const NZ=(()=>{const a=new Float32Array(65536);let s=1234567;for(let i=0;i<65536;i++){s=(s*16807)%2147483647;a[i]=s/2147483647}return a})();
const nh=(x,y,s)=>NZ[(x*73+y*4099+s*911)&65535];
function vn(u,v,f,s){const x=u*f,y=v*f,i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const i0=((i%f)+f)%f,j0=((j%f)+f)%f,i1=(i0+1)%f,j1=(j0+1)%f;return(nh(i0,j0,s)*(1-a)+nh(i1,j0,s)*a)*(1-b)+(nh(i0,j1,s)*(1-a)+nh(i1,j1,s)*a)*b}
function fbm(u,v,f,o,s){let t=0,a=.5,n=0;for(let i=0;i<o;i++){t+=vn(u,v,f,s+i*17)*a;n+=a;a*=.5;f*=2}return t/n}
/* cells: nearest distance, gap to the next one, and which cell */
const WO=[0,0,0];function cells(u,v,f,s){const x=u*f,y=v*f,i=Math.floor(x),j=Math.floor(y);let d1=9,d2=9,id=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const p=((i+a)%f+f)%f,q=((j+b)%f+f)%f,dx=i+a+.15+.7*nh(p,q,s)-x,dy=j+b+.15+.7*nh(p,q,s+5)-y,d=Math.sqrt(dx*dx+dy*dy);if(d<d1){d2=d1;d1=d;id=nh(p,q,s+9)}else if(d<d2)d2=d}WO[0]=d1;WO[1]=d2-d1;WO[2]=id;return WO}
const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* each kind returns [shade 0..1 along dark-mid-light, accent 0..1, height 0..~.88, glow] */
const KIND_G={
 grass(u,v){const n=fbm(u,v,5,4,1),d=fbm(u*1,v,44,2,9),bl=vn(u,v+.03*vn(u,v,30,4),118,3)*.6+vn(u,v,60,5)*.4;const p=sst(.62,.72,fbm(u,v,7,3,31));return[n*.62+bl*.4-.02,p*.32+sst(.9,1,bl)*.3,.25+bl*.45+n*.18,0]},
 dirt(u,v){const n=fbm(u,v,5,5,2),c=cells(u,v,26,3),st=c[2]>.62?sst(.34,.18,c[0]):0,cr=1-sst(0,.05,Math.abs(fbm(u,v,6,3,40)-.5));return[n*.8+st*.35-cr*.18+.08,st*(c[2]>.94?.8:.08)+sst(.68,.8,fbm(u,v,8,3,51))*.3,.25+n*.3+st*.33-cr*.18,0]},
 sand(u,v){const n=fbm(u,v,4,5,6),r=.5+.5*Math.sin((v*26+fbm(u,v,4,3,8)*5)*6.283),g=vn(u,v,128,7),bl=sst(.64,.74,fbm(u,v,5,4,61));return[n*.55+r*.2+g*.22,bl*.55,.25+r*.3+n*.2,0]},
 snow(u,v){const n=fbm(u,v,3,4,11),r=fbm(u*1,v,12,3,12),g=vn(u,v,128,13);return[n*.5+r*.4+.08,g>.95?.9:0,.2+n*.4+r*.22,0]},
 rock(u,v){const n=fbm(u,v,5,5,14),rd=1-Math.abs(fbm(u,v,7,4,15)*2-1),c=cells(u,v,7,16),e=1-sst(0,.09,c[1]);return[n*.6+rd*.25-e*.3+c[2]*.15,sst(.62,.75,fbm(u,v,6,4,17))*.6,.2+n*.3+rd*.2-e*.18+c[2]*.12,0]},
 asphalt(u,v){const n=fbm(u,v,4,4,18),g=vn(u,v,128,19),g2=vn(u,v,64,20),cr=1-sst(0,.022,Math.abs(fbm(u,v,5,4,21)-.5)),p=sst(.6,.68,fbm(u,v,3,3,22));return[n*.4+g*.35+g2*.15-cr*.35-p*.12,g>.93?.7:0,.35+g*.2-cr*.3-p*.1,0]},
 court(u,v){const a=KIND_G.asphalt(u,v),w=.013,l=Math.min(Math.abs(u-.5),Math.abs(v-.5)),q=Math.abs(Math.hypot(u-.5,v-.5)-.24),wear=sst(.3,.5,fbm(u,v,20,3,23));if(l<w)return[a[0]*.4+.95*wear,0,a[2],0];if(q<w)return[a[0],wear*.95,a[2],0];return a},
 slab(u,v){const N=3,x=u*N,y=v*N,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,e=Math.min(a,1-a,b,1-b),s=nh(i,j,24),n=fbm(u,v,6,4,25),g=vn(u,v,128,26),gap=1-sst(.008,.026,e),cr=s>.5?1-sst(0,.018,Math.abs(fbm(u,v,5,4,27)-.5)):0,rust=sst(.6,.74,fbm(u,v,5,4,28));return[s*.25+n*.35+g*.2-gap*.6-cr*.3+.08,rust*.75,.42+g*.08+s*.08-gap*.35-cr*.18,0]},
 cobble(u,v){const c=cells(u,v,11,29),r=sst(.02,.2,c[1]),n=fbm(u,v,16,3,30);return[r*(.25+c[2]*.55)+n*.15,r*(c[2]>.86?.8:0),.12+r*.55*(1-c[0]*.55)+n*.08,0]},
 brick(u,v){const N=8,M=16,y=v*M,j=Math.floor(y),x=u*N+(j%2)*.5,i=Math.floor(x),a=x-i,b=y-j,e=Math.min(Math.min(a,1-a)*2,Math.min(b,1-b)),r=sst(.03,.14,e),s=nh(((i%N)+N)%N,j,33),n=fbm(u,v,14,3,34),hot=(1-r)*sst(.56,.66,fbm(u,v,4,3,35));return[r*(.2+s*.55)+n*.22-.05,hot,.15+r*.45+n*.1,hot]},
 lava(u,v){const w=.05*fbm(u,v,8,3,36),c=cells(u+w,v+w,6,37),e=1-sst(.012,.05,c[1]),n=fbm(u,v,9,5,38),h=sst(.42,.56,fbm(u,v,3,3,39));return[n*.75+c[2]*.2-(1-sst(.05,.16,c[1]))*.25,e*h,.3+n*.35+sst(.02,.2,c[1])*.2,e*h]},
 metal(u,v){const N=4,x=u*N,y=v*N,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,e=Math.min(a,1-a,b,1-b),s=nh(i,j,41),n=fbm(u,v,5,4,42),br=vn(u*.25,v,128,43),gap=1-sst(.01,.03,e);let rv=0;for(const p of[.12,.88])for(const q of[.12,.88])rv=Math.max(rv,sst(.036,.022,Math.hypot(a-p,b-q)));const lit=s>.72&&Math.abs(b-.5)<.022&&a>.2&&a<.8?1:0;return[s*.3+n*.3+br*.2+rv*.3-gap*.6+.05,lit,.45+rv*.25-gap*.35,lit]},
 plank(u,v){const N=7,x=u*N,i=Math.floor(x),a=x-i,o=nh(i,3,44),y=v*2+o,j=Math.floor(y),b=y-j,s=nh(i,((j%2)+2)%2,45),e=Math.min(a,1-a),en=Math.min(b,1-b),gap=Math.max(1-sst(.02,.055,e),1-sst(.003,.011,en)),gr=vn(u+.012*Math.sin(v*18.85+i),v*.0625+o,112,46),gr2=fbm(u,v*.25+o,16,3,47),kn=sst(.1,.02,Math.hypot((a-.5)*.7,(b-.3-o*.4)*1.6));return[s*.35+gr*.28+gr2*.3-gap*.85-kn*.3+.04,s>.7?gr2*.45:0,.45+gr*.13+gr2*.1-gap*.42,0]},
 tile(u,v){const N=4,x=u*N,y=v*N,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,e=Math.min(a,1-a,b,1-b),gap=1-sst(.008,.022,e),n=fbm(u+nh(i,j,48),v,6,4,49),ve=1-sst(0,.03,Math.abs(fbm(u+nh(i,j,50),v,4,4,52)-.5));return[((i+j)%2?.62:.3)+n*.22-ve*.1-gap*.6,ve*.2,.5+n*.04-gap*.3,0]}};
const GT_C={};let SHEET=null;
function groundOf(pl){pl=LAND[pl]?pl:'hollow';if(GT_C[pl])return GT_C[pl];const L=LAND[pl],N=256,d=new Uint8Array(N*N*4),c=L.c.map(hex),f=KIND_G[L.k];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=f((x+.5)/N,(y+.5)/N),s=clamp(g[0],0,1),q=clamp(g[1],0,1),lo=s<.5,t=lo?s*2:s*2-1,A=lo?c[0]:c[1],B=lo?c[1]:c[2],i=(y*N+x)*4;for(let k=0;k<3;k++)d[i+k]=255*lerp(lerp(A[k],B[k],t),c[3][k],q);d[i+3]=g[3]>.35?255:clamp(g[2],0,.86)*255}
 const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);texMode(false);
 const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);return GT_C[pl]={t,sz:L.sz,bump:L.bump,gloss:L.gloss,mix:L.mix}}
function sheet(){if(SHEET)return SHEET;const b=new MB(),R_=1500;b.quad([-R_,0,R_],[R_,0,R_],[R_,0,-R_],[-R_,0,-R_],'#ffffff');SHEET=b.done();MESHES.length=0;return SHEET}
/* ---------- what stands on it: patches 48 units across, three of each, laid by hash ---------- */
const PATCH={},PSZ=48;
function patches(pl){if(PATCH[pl])return PATCH[pl];const L=LAND[pl]&&LAND[pl].s;if(!L)return PATCH[pl]=[];const [k,den,c0,c1,H_,fl]=L,out=[];let sd=pl.length*977+7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let q=0;q<3;q++){const b=new MB(),J=[],C0=hex(c0),C1=hex(c1);
  const blade=(x,z,h,a,w,c,ct,ln)=>{const dx=Math.cos(a),dz=Math.sin(a),lx=-dz*ln,lz=dx*ln,m=mix3(c,ct,.55),P=(px,py,pz,col)=>{b.p(px,py,pz,lx*.02,1,lz*.02,col);J.push(0,h,0,7)};
   const A=[x-dx*w,0,z-dz*w],B=[x+dx*w,0,z+dz*w],C=[x+dx*w*.6+lx*.35,h*.55,z+dz*w*.6+lz*.35],D=[x-dx*w*.6+lx*.35,h*.55,z-dz*w*.6+lz*.35],T=[x+lx,h,z+lz];P(...A,c);P(...B,c);P(...C,m);P(...A,c);P(...C,m);P(...D,m);P(...D,m);P(...C,m);P(...T,ct)};
  if(k==='grass'||k==='thorn'){const n=Math.round(46*den);for(let i=0;i<n;i++){const cx=rnd()*PSZ,cz=rnd()*PSZ,cl=.75+rnd()*.5,m=k==='thorn'?3:5;for(let j=0;j<m;j++){const h=H_*(.45+rnd()*.7),sh=.8+rnd()*.4;blade(cx+(rnd()-.5)*4.4,cz+(rnd()-.5)*4.4,h,rnd()*6.283,k==='thorn'?.5:.42,shade(C0,sh),shade(C1,cl*sh),h*(.25+rnd()*.45))}
    if(fl&&rnd()<.07){const h=H_*1.05,c=hex(fl);blade(cx,cz,h,rnd()*6.283,.22,C0,C1,.3);const s0=b.v.length/11;b.sph(cx+.2,h,cz,.85,.6,.85,5,3,shade(c,.8),c);for(let v=s0;v<b.v.length/11;v++)J.push(0,h,0,7)}}}
  else{const n=Math.round(20*den);for(let i=0;i<n;i++){const s=H_*(.25+rnd()*rnd()*.95),c=mix3(C0,C1,rnd()),x=rnd()*PSZ,z=rnd()*PSZ,s0=b.v.length/11;if(k==='scrap'){b.xf(x,s*.3,z,rnd()-.5,rnd()*6,rnd()-.5).box(0,0,0,s*(.6+rnd()),s*.3,s*(.4+rnd()*1.6),shade(c,.8),c).rst()}else b.xf(x,s*.12,z,rnd()*.6,rnd()*6,rnd()*.6).sph(0,0,0,s*(.9+rnd()*.5),s*.7,s,5,3,shade(c,.7),c).rst();for(let v=s0;v<b.v.length/11;v++)J.push(0,0,0,0)}}
  if(!b.v.length)continue;const m=b.done();MESHES.length=0;if(k==='grass'||k==='thorn'){m.jb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.jb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(J),gl.STATIC_DRAW)}m.src=null;out.push(m)}
 return PATCH[pl]=out}
function scatter(pl,cx,cz,rx,rf,rb){const G_=QL[GFX.q].grass,P=G_?patches(pl):[];if(!P.length)return;const i0=Math.floor((cx-rx)/PSZ),i1=Math.floor((cx+rx)/PSZ),j0=Math.floor((cz-rf)/PSZ),j1=Math.floor((cz+rb)/PSZ),o={c:WHITE};
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const h=hsh(i*3+1,j*5+2);if(G_<1&&h%2)continue;const s=.8+((h>>>9)%40)/100,cl=.82+((h>>>17)%36)/100;mPush();mT((i+.5)*PSZ,0,(j+.5)*PSZ);mRY(((h>>>5)&3)*1.5708);mT(-PSZ/2,0,-PSZ/2);mS(1,s,1);o.c=[cl,cl,cl];put(Q.grass.run(P[(h>>>12)%P.length],texWhite,true),GL3.m,o);mPop()}}
/* ---------- what drifts through the air: the same specks every time, wrapped round the camera ---------- */
const AIR={fly:{n:34,c:'#d8ff70',s:2.4,y:22,vy:0,wob:14,blink:1,a:.95},fly2:{n:36,c:'#70f0ff',s:2.4,y:26,vy:2,wob:14,blink:1,a:.9},dust:{n:40,c:'#ffe0b0',s:1.1,y:40,vy:-2,wob:9,a:.3},spore:{n:44,c:'#ff90a8',s:1.6,y:36,vy:3,wob:10,a:.55},
 ember:{n:52,c:'#ff8030',s:1.7,y:60,vy:20,wob:10,blink:.4,a:.95},snow:{n:110,c:'#e8f2ff',s:1.7,y:80,vy:-22,wob:12,a:.75},rain:{n:120,c:'#a8c0e8',s:.5,y:110,vy:-190,wob:0,a:.28,sy:9},spark:{n:40,c:'#ff80d8',s:1.6,y:40,vy:7,wob:12,blink:.7,a:.8},spark2:{n:44,c:'#60b8ff',s:1.5,y:60,vy:14,wob:3,blink:.6,a:.85}};
function air(pl,cx,cz,R_){const L=LAND[pl]||LAND.hollow,A=AIR[L.air];if(!A||GFX.q<1)return;const c=hex(A.c),B=R_*2,n=Math.round(A.n*(GFX.q<2?.5:1));
 for(let i=0;i<n;i++){const h1=nh(i,1,3),h2=nh(i,2,3),h3=nh(i,3,3),t=GT*(.7+h3*.6);let x=h1*B+Math.sin(t*.7+i)*A.wob+(A.vy<-50?0:GT*3),z=h2*B+Math.cos(t*.6+i*2)*A.wob*.7,y=((h3*A.y+A.vy*GT*(.8+h1*.4))%A.y+A.y)%A.y+2;x=((x-cx)%B+B)%B-R_+cx;z=((z-cz)%B+B)%B-R_+cz;
  let a=A.a*Math.min(1,y/8,(A.y+2-y)/8+.05);if(A.blink)a*=1-A.blink+A.blink*Math.max(0,Math.sin(GT*(1.2+h1)+i*1.7));if(a>.03)sprite(x,y,z,A.s*(.7+h2*.7),c,a,true,A.sy)}
 if(L.mist&&GFX.q>1){const f=mix3(GL3.fogC,ambCol,.55);for(let i=0;i<9;i++){const h1=nh(i,5,3),h2=nh(i,6,3);let x=h1*B+GT*(3+h2*4),z=h2*B+Math.sin(GT*.1+i)*20;x=((x-cx)%B+B)%B-R_+cx;z=((z-cz)%B+B)%B-R_+cz;const e=1-Math.max(Math.abs(x-cx),Math.abs(z-cz))/R_;mPush();mT(x,7,z);mS(75+h1*50,1,42+h2*30);drawT(MESH.flat,{tex:TEXGLOW,c:f,a:.11*Math.min(1,e*3),unlit:true,nocull:true});mPop()}}}
/* a blot with a ragged edge and a few drops thrown off it */
let SPLT=null;function splatTex(){if(SPLT)return SPLT;const N=128,d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x+.5)/N,v=(y+.5)/N,dx=u*2-1,dy=v*2-1,a=Math.atan2(dy,dx),r=Math.hypot(dx,dy);const q0=.5+.5*Math.cos(a)*.7,q1=.5+.5*Math.sin(a)*.7;let e=.34+.3*fbm(q0,q1,5,2,70)+.5*Math.pow(vn(q0,q1,13,74),3);let k=sst(e+.03,e-.05,r);for(let i=0;i<9;i++){const b=i*2.4,q=.72+.2*nh(i,1,71),s=.03+.045*nh(i,2,71);k=Math.max(k,sst(s,s*.6,Math.hypot(dx-Math.cos(b)*q,dy-Math.sin(b)*q)))}
  const sh=.72+.4*fbm(u,v,5,3,72)-.25*sst(e-.22,e-.02,r)*.6,i=(y*N+x)*4;d[i]=d[i+1]=d[i+2]=clamp(sh,0,1)*255;d[i+3]=k*255}
 SPLT=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,SPLT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);texMode(true);return SPLT}
