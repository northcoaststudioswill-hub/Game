/* =====================================================================
   OUTDOOR CAT — THE GROUND, CLOSER UP
   Added to each piece of town as it is built, and only from where things
   are (never the town's dice), so the same street always looks the same:
     LAWNS      soft patches a shade lighter or darker, and bare dirt here
                and there; grass tufts along the sidewalks
     SIDEWALKS  slab joints every few steps, and a pale curb where they
                meet the road
     ROADS      patched asphalt, the odd crack
     PARKS      fallen leaves and little wildflowers
   ===================================================================== */
'use strict';
(()=>{const M=CITY,S=MCELL,cg=M.cg,cols=M.cols,rows=M.rows,at=(c,r)=>c<0||r<0||c>=cols||r>=rows?-1:cg[r*cols+c];
 const uv=(p)=>[p[0]/40,p[2]/40];
 const tri=(b,p1,p2,p3,col)=>{if((p2[0]-p1[0])*(p3[2]-p1[2])-(p2[2]-p1[2])*(p3[0]-p1[0])>0){const t=p2;p2=p3;p3=t}b.quad(p1,p2,p3,p3,col,col,col,col,[...uv(p1),...uv(p2),...uv(p3),...uv(p3)])};
 const flat=(b,x0,z0,x1,z1,y,col)=>b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],col,col,col,col,[x0/40,z1/40,x1/40,z1/40,x1/40,z0/40,x0/40,z0/40]);
 const blob=(b,x,z,r,y,col,k)=>{const n=7,P=[];for(let i=0;i<n;i++){const a=i/n*6.283+hh(x,z,k+i)*.5,rr=r*(.7+hh(z,x,k+i)*.5);P.push([x+Math.cos(a)*rr,y,z+Math.sin(a)*rr])}const c0=[x,y,z];for(let i=0;i<n;i++)tri(b,c0,P[i],P[(i+1)%n],col)};
 const G1=shade(GRASS,1.07),G2=shade(GRASS,.93),DI='#8a7450',CURB='#d4d0c6',JOINT=shade(WALK,.82),PATCH=shade(ROAD,1.12),CRACK=shade(ROAD,.7),LEAF=['#c8782a','#d89a3a','#a85a28','#e8b848'],WF=['#f8e070','#ffffff','#f070c8','#b090f0'];
 M.detailTile=(t,g,m)=>{const c0=Math.max(0,Math.floor(t.kx*MAPCH/S)),c1=Math.min(cols,Math.floor((t.kx+1)*MAPCH/S)),r0=Math.max(0,Math.floor(t.ky*MAPCH/S)),r1=Math.min(rows,Math.floor((t.ky+1)*MAPCH/S));
  for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++){const k=cg[r*cols+c];if(k!==0&&k!==1&&k!==2&&k!==3)continue;let q=(c*374761393+r*668265263)|0;q=Math.imul(q^(q>>>13),1274126177);const h=((q^(q>>>16))>>>0)/4294967296,x=c*S,z=r*S;
   if(k===0){
    if(h<.006)blob(g,x+3,z+3,8+hh(r,c)*10,.04,hh(c,r,2)<.5?G1:G2,c);
    else if(h<.0075)blob(g,x+3,z+3,5+hh(r,c)*6,.05,DI,c+3);
    else if(h>.9){/* tufts along the sidewalk edge */const nb=at(c+1,r)===2||at(c-1,r)===2||at(c,r+1)===2||at(c,r-1)===2;if(nb){const tx=x+hh(r,c,4)*S,tz=z+hh(c,r,5)*S;for(let i=0;i<3;i++){const a=i*2.1+h*6;m.box(tx+Math.cos(a)*.8,1.2,tz+Math.sin(a)*.8,.5,2.4+i*.5,.5,'#4a8a30','#78c050')}}}}
   else if(k===2){
    if(c%3===0&&at(c-1,r)===2)flat(g,x-.25,z,x+.25,z+S,.05,JOINT);
    if(r%3===0&&at(c,r-1)===2)flat(g,x,z-.25,x+S,z+.25,.05,JOINT);
    if(at(c+1,r)===1)flat(g,x+S-1,z,x+S,z+S,.07,CURB);if(at(c-1,r)===1)flat(g,x,z,x+1,z+S,.07,CURB);
    if(at(c,r+1)===1)flat(g,x,z+S-1,x+S,z+S,.07,CURB);if(at(c,r-1)===1)flat(g,x,z,x+S,z+1,.07,CURB)}
   else if(k===1){
    if(h<.004)flat(g,x,z,x+S*(1.5+hh(r,c)*2),z+S*(1+hh(c,r,7)),.035,PATCH);
    else if(h<.006){const a=hh(r,c,8)*3.14;flat(g,x+2,z+2,x+2+Math.abs(Math.cos(a))*6+.4,z+2+Math.abs(Math.sin(a))*6+.4,.035,CRACK)}}
   else if(k===3){
    if(h<.05){const lx=x+hh(r,c,9)*S,lz=z+hh(c,r,10)*S;flat(g,lx,lz,lx+1.4,lz+1,.05,LEAF[(h*400|0)%4])}
    else if(h<.07){const lx=x+hh(r,c,11)*S,lz=z+hh(c,r,12)*S;m.box(lx,.9,lz,.3,1.8,.3,'#4a8a30');m.box(lx,2,lz,1.3,.6,1.3,WF[(h*500|0)%4])}}}}})();
