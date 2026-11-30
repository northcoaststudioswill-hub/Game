/* =====================================================================
   OUTDOOR CAT — THE HIGHWAY, DOWN IN ITS CUT
   The highway runs below the town, in a cut with concrete walls, and a
   steel guard rail runs along the top on both sides: it is no place for a
   cat, and a cat cannot get down there. The streets that cross it go over
   it on bridges (Whisker St, the one north-south street, among them): walk
   across with the fast lanes rushing by underneath you. A bridge has a
   concrete parapet on each side, and nothing down on the highway can
   reach you up there. Up on the bridge is THE OVERPASS.
   ===================================================================== */
'use strict';
const HWY_Y=-18;   /* how far down the highway is */
function highwayBuild(M){const U=MU,E=MAPDATA.edges,F=E.filter(e=>e[4]==='m'),O=E.filter(e=>e[4]!=='m');
 const P=e=>{const p=[];for(let k=0;k<e[3].length;k+=2)p.push([e[3][k]*U,e[3][k+1]*U]);return p};
 const hwyAt=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h&&M.cell(x,y)===1&&M.rk[((y/MCELL)|0)*M.cols+((x/MCELL)|0)]===4;
 const streetAt=(x,y)=>M.cell(x,y)===1&&!hwyAt(x,y);
 /* the walls of the cut, and the rail along the top: wherever the highway's edge meets ground (not a bridge) */
 let rails=0,walls=0;
 for(const f of F){const p=P(f),hw=f[2]*U;
  for(let i=0;i+1<p.length;i++){const[a0,b0]=p[i],[a1,b1]=p[i+1],L=Math.hypot(a1-a0,b1-b0);if(L<1)continue;const tx=(a1-a0)/L,ty=(b1-b0)/L,nx=-ty,ny=tx,yaw=Math.atan2(tx,ty);
   for(const sd of[-1,1]){for(let t=0;t<L;t+=12){const len=Math.min(12,L-t)+.4,cx=a0+tx*(t+len/2),cy=b0+ty*(t+len/2);
     /* find the edge of the cut straight out from the middle */
     let e=hw-6;while(e<hw+30&&hwyAt(cx+nx*sd*(e+2),cy+ny*sd*(e+2)))e+=2;const wx=cx+nx*sd*(e+1),wy=cy+ny*sd*(e+1);
     if(wx<0||wy<0||wx>M.w||wy>M.h)continue;const top=M.cell(wx+nx*sd*3,wy+ny*sd*3);
     if(top===1&&!hwyAt(wx+nx*sd*3,wy+ny*sd*3)&&streetAt(wx+nx*sd*3,wy+ny*sd*3)){/* a street over it here: the bridge makes its own sides */}
     opAt(M,wx,wy,b=>{b.xf(wx,0,wy,0,yaw,0);b.box(-sd*.8,HWY_Y/2,0,1.6,-HWY_Y,len,'#a8a49c','#b8b4ac');b.rst()});walls++;
     if(streetAt(wx+nx*sd*4,wy+ny*sd*4)||streetAt(wx,wy))continue;
     const rx=wx+nx*sd*3,ry=wy+ny*sd*3;solid(M,rx-4,ry-4,8,8);rails++;
     opAt(M,rx,ry,b=>{b.xf(rx,0,ry,0,yaw,0).box(0,3.5,0,.8,7,.8,'#6e7278').box(-sd*.5,5.6,0,.5,2.6,len,'#b8bcc2','#d8dce0').rst()})}}}}
 /* the bridges: wherever a street crosses the highway, a deck edge and a parapet down each side over the cut */
 const seg=(a,b,c,d)=>{const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-9)return null;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;return t>=0&&t<=1&&u>=0&&u<=1?[a[0]+r[0]*t,a[1]+r[1]*t]:null};
 const done=[];let par=0;M.overpass=[];
 for(const o of O){const op=P(o),hw=o[2]*U;for(let j=0;j+1<op.length;j++){let hit=null;for(const f of F){const fp=P(f);for(let i=0;i+1<fp.length;i++){const q=seg(fp[i],fp[i+1],op[j],op[j+1]);if(q)hit=q}}
  if(!hit||done.some(d=>Math.hypot(d[0]-hit[0],d[1]-hit[1])<60))continue;done.push(hit);
  const[a0,b0]=op[j],[a1,b1]=op[j+1],L=Math.hypot(a1-a0,b1-b0),tx=(a1-a0)/L,ty=(b1-b0)/L,nx=-ty,ny=tx,yaw=Math.atan2(tx,ty);
  /* run along the street both ways from the crossing while there is cut beside it */
  let s0=0,s1=0;const cut=s=>{const x=hit[0]+tx*s,y=hit[1]+ty*s;return hwyAt(x+nx*(hw+6),y+ny*(hw+6))||hwyAt(x-nx*(hw+6),y-ny*(hw+6))};
  for(let s=0;s>-400;s-=4){if(cut(s))s0=s;else if(s<s0-30)break}for(let s=0;s<400;s+=4){if(cut(s))s1=s;else if(s>s1+30)break}
  s0-=6;s1+=6;const mx=hit[0]+tx*(s0+s1)/2,my=hit[1]+ty*(s0+s1)/2,span=s1-s0;M.overpass.push({x:mx,y:my,tx,ty,hw,span});
  for(const sd of[-1,1]){for(let s=s0;s<=s1;s+=8){const x=hit[0]+tx*s+nx*sd*(hw+3),y=hit[1]+ty*s+ny*sd*(hw+3);solid(M,x-4,y-4,8,8);par++}
   const px=mx+nx*sd*(hw+3),py=my+ny*sd*(hw+3);
   opAt(M,px,py,b=>{b.xf(px,0,py,0,yaw,0);b.box(0,3,0,3,6,span,'#b8b4ac','#d0ccc4');b.box(sd*1.6,-2,0,.6,6,span,'#8a867e');b.box(0,6.3,0,3.4,.6,span+1,'#c8c4bc');b.rst()})}}}
 M.hwyN={rails,walls,parapets:par,bridges:M.overpass.length};return M.hwyN}
highwayBuild(CITY);mapIndex(CITY);
