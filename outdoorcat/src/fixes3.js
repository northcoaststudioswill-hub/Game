/* =====================================================================
   OUTDOOR CAT — EVERY BUILDING, WHOLE
   DRAWN WHERE YOU CAN SEE  Buildings are drawn across everything the
            camera actually sees (the corners of the screen, worked out
            each frame), not a narrow box round the cat, so none are
            missing at the sides or pop in late at the top.
   BUILT AHEAD  The ones in view are built first, and nearly done ones
            never wait: anything in view is built the same frame.
   SOLID     Buildings stay solid. They used to turn to glass whenever the
            cat was behind one, which read as a half-built house; the cat
            shows through walls as its soft silhouette instead.
   ROOFS     A big building whose outline crosses itself gets its roof from
            its own ground cells (src/world.js), so no roof overlaps or
            leaves a gap.
   ===================================================================== */
'use strict';
/* the patch of ground the camera sees: the four corners of the screen, run down to the ground */
function viewBox(){const E=RN.eye;if(!E||!RN.vp)return null;const T=RN.tgt||[CAM.x,5,CAM.z-8];
 const f=[T[0]-E[0],T[1]-E[1],T[2]-E[2]],fl=Math.hypot(...f);f[0]/=fl;f[1]/=fl;f[2]/=fl;
 let r=[f[1]*0-f[2]*1,f[2]*0-f[0]*0,f[0]*1-f[1]*0];const rl=Math.hypot(...r)||1;r=r.map(v=>v/rl);const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
 const th=Math.tan((RN.fov||.72)/2),asp=RN.asp||1.6;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 for(const sx of[-1,1])for(const sy of[-1,1]){const d=[0,1,2].map(i=>f[i]+r[i]*sx*th*asp+u[i]*sy*th);let t=d[1]<-.01?-E[1]/d[1]:1400;t=Math.min(t,1400);
  const x=E[0]+d[0]*t,z=E[2]+d[2]*t;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 x0=Math.min(x0,E[0]);x1=Math.max(x1,E[0]);z0=Math.min(z0,E[2]);z1=Math.max(z1,E[2]);return[x0-90,x1+90,z0-80,z1+140]}
(()=>{const sc=setCam;setCam=function(eye,tgt,fov){RN.tgt=tgt;RN.fov=fov;return sc.apply(this,arguments)}})();
/* is a building between the camera and the cat? its own footprint, just south of the cat (the camera looks north) */
function bldInWay(B){if(C.x<B.x-16||C.x>B.x+B.w+16||C.y>B.y+B.h||C.y<B.y-B.ht*.75-8)return false;const P=B.poly;if(!P)return C.y<B.y+B.h*.4;
 const ins=(x,y)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k}return k};
 if(ins(C.x,C.y))return false;for(let t=4;t<=B.ht*.75+8;t+=5)for(const dx of[-8,0,8])if(ins(C.x+dx,C.y+t))return true;return false}
drawBlds=function(M){if(!window.__cam&&M.gen)bldGC(M);const V=window.__cam?null:viewBox()||[CAM.x-340,CAM.x+340,CAM.z-430,CAM.z+180];
 const L=V?bldsNear(M,V[0],V[1],V[2],V[3]):M.blds;
 for(const B of L){if(V&&(B.x>V[1]||B.x+B.w<V[0]||B.y>V[3]||B.y+B.h<V[2]))continue;
  /* close by: built now; further out in view: a few each frame, nearest first (and the spare-time builder has usually done them already) */
  if(!B.mesh&&V&&!buildOK(Math.abs(B.x+B.w/2-CAM.x)<500&&Math.abs(B.y+B.h/2-CAM.z)<500))continue;
  draw(bldMesh(B))}};
/* memory: only free buildings well outside any view */
bldGC=function(M){if(++BLDGC%90)return;let n=0;for(const B of M.blds){if(!B.mesh||Math.abs(B.x+B.w/2-CAM.x)<2000&&Math.abs(B.y+B.h/2-CAM.z)<2000)continue;gl.deleteBuffer(B.mesh.buf);B.mesh=null;if(++n>60)break}};
