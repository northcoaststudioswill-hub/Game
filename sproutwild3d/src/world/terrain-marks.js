/* The places you can see from far away. One merged mesh (plus one glowing mesh) each, culled on their own. */
import {THREE,box,cyl,cone,rng,heightAt,noise,shade,blend,open,Mark,FAR} from './terrain-parts.js';import {createBridges} from './terrain-bridges.js';import {createDome} from './terrain-dome.js';import {createRocky} from './terrain-rocky.js';import {roadDist,waterAt,RIVER,LAKES,riverAt} from '../core/height.js';import {GUARDIANS} from '../core/data.js';import {U,FOG,fogU} from './terrain-paint.js';import {FALL} from './terrain-water.js';
const T=Math.PI*2;
/* a standing stone: tapered, a little crooked, its top broken at a slant. half sizes a, c */
const slab=(a,h,c,sd)=>{const g=new THREE.CylinderGeometry(1,1.18,h,7,3).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+.3*noise(x*1.3+sd,z*1.3+y*.6);if(y>h*.45)y+=(noise(sd,3)-.5)*x*a*1.1-.12*h*Math.hypot(x,z)*.35;p.setXYZ(i,x*a*k,y,z*c*k)}g.computeVertexNormals();return g};
/* a round wall made of flat sides: BRICK lays its courses along the normal, and a smooth one smears them into streaks this far from 0,0 */
const facet=g=>{const q=g.toNonIndexed();q.computeVertexNormals();return q};
/* ---------- the Squire's castle: never finished, still guarded ---------- */
function castle(G,W){const M=Mark(G,W,'castle'),X=25,Z=330,R=34.5,r=rng(12),wall=(px,py,pz,nx,ny)=>ny>.6?shade('#c9ccd2',.95):blend('#7f8694','#b4b8c0',.35+noise(px*.4+3,py*.4+pz*.4)*.7),moss=(px,py,pz,nx,ny)=>ny>.6?C('#7fa858'):wall(px,py,pz,nx,ny);
 function C(h){return h}
 const tower=(x,z,rad,h,o={})=>{const g=heightAt(x,z),b=g-7,H=h+7;M.brick(facet(cyl(rad*.94,rad*1.12,H,10)),wall,{p:[x,b+H/2,z]});M.brick(facet(cyl(rad*1.22,rad*.98,1.5,10)),'#a4a9b4',{p:[x,g+h-.4,z]});
  const n=10;for(let i=0;i<n;i++){if(o.broken&&(i*7+o.broken)%10<5)continue;const a=(i+.5)/n*T;M.brick(box(rad*.42,1.3,.6),'#b9bdc6',{p:[x+Math.sin(a)*rad*(o.roof?.98:1.08)/* under the eaves, not through the roof */,g+h+.9,z+Math.cos(a)*rad*(o.roof?.98:1.08)],r:[0,a,0]})}
  if(o.roof){M.rock(cone(rad*1.38,rad*2.5,10),(px,py)=>blend('#3f5c94','#5f86c4',py/rad*.5+.5),{p:[x,g+h+rad*1.25+.5,z]});M.rock(cyl(.09,.09,3.4,5),'#d8c890',{p:[x,g+h+rad*2.5+1.6,z]});M.rock(box(2.1,1.1,.08),'#e8b83c',{p:[x+1.1,g+h+rad*2.5+2.7,z]})}
  if(o.broken){for(let i=0;i<4;i++){const a=o.broken+i*.5;M.brick(box(rad*.8,2.4-i*.4,.8),wall,{p:[x+Math.sin(a)*rad*.95,g+h+1,z+Math.cos(a)*rad*.95],r:[0,a,0]})}}
  /* three windows, two in the low towers: there they ran into one black stripe */for(let i=0,n=h<10.5?2:3;i<n;i++){const a=o.w??Math.atan2(X-x,Z-z);M.rock(box(.7,1.7,.3),'#2f3444',{p:[x+Math.sin(a)*rad*1.02,g+h*(.35+i*(n<3?.4:.22)),z+Math.cos(a)*rad*1.02],r:[0,a,0]})}M.solid(x,z,rad*1.1)};
 const P=[];for(let i=0;i<8;i++){const a=T/16+i*T/8;P.push([X+Math.sin(a)*R,Z+Math.cos(a)*R])} /* i=3,4 face the road to the north */
 tower(P[0][0],P[0][1],3.6,17,{roof:1});tower(P[7][0],P[7][1],3.4,12,{broken:2});tower(P[1][0],P[1][1],3,9,{broken:4});tower(P[2][0],P[2][1],3.6,15,{roof:1});tower(P[3][0],P[3][1],3,8,{broken:1});tower(P[4][0],P[4][1],3.2,11,{broken:3});tower(P[5][0],P[5][1],3.6,16,{roof:1});tower(P[6][0],P[6][1],3,7,{broken:5});
 /* walls: pieces of uneven height, a few fallen */
 for(let i=0;i<8;i++){const a=P[i],b=P[(i+1)%8],yaw=Math.atan2(b[0]-a[0],b[1]-a[1]),L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(i===3)continue;const n=7;for(let k=0;k<n;k++){const u=(k+.5)/n,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,f=r(),h=(i===1||i===6)?(k<2?5.4:k>4?4.2:1.4+f):4.8+(f<.25?-1.8:f*1.1),g=heightAt(x,z);
   M.brick(box(2.2,h+8,L/n+.04),h<3?moss:wall,{p:[x,g+(h-8)/2,z],r:[0,yaw,0]});W.addBox({x,z,w:2.2,d:L/n+.04,yaw,y0:g-8,y1:g+h});if(h>4.5)for(const s of[-.5,.5])M.brick(box(.7,1,L/n*.3),'#bcc0c9',{p:[x+Math.cos(yaw)*.75+Math.sin(yaw)*s*L/n*.5,g+h+.4,z-Math.sin(yaw)*.75+Math.cos(yaw)*s*L/n*.5],r:[0,yaw,0]})}}
 /* gatehouse, open wide enough for the road */
 const gz=P[3][1],gg=heightAt(X,gz);for(const s of[-1,1]){tower(X+s*7.4,gz,2.7,12.5,{roof:s>0?1:0,broken:s<0?6:0,w:Math.PI});}
 {const s=new THREE.Shape();s.moveTo(-5.4,5.2);s.lineTo(-5.4,10.8);s.lineTo(5.4,10.8);s.lineTo(5.4,5.2);s.lineTo(4.6,5.2);for(let i=1;i<=10;i++){const a=i/10*Math.PI;s.lineTo(Math.cos(a)*4.6,5.2+Math.sin(a)*3)}const g=new THREE.ExtrudeGeometry(s,{depth:3.4,bevelEnabled:false});M.brick(g,wall,{p:[X,gg-.2,gz-1.7]});W.addBox({x:X,z:gz,w:10.8,d:3.4,yaw:0,y0:gg+5,y1:gg+11});for(let i=0;i<4;i++)M.brick(box(1.4,1.2,.7),'#bcc0c9',{p:[X-4+i*2.6,gg+11.1,gz-1.3]});
  for(let i=0;i<5;i++)M.rock(box(.22,2.6-(i%2)*.7,.22),'#4a4038',{p:[X-3.2+i*1.6,gg+7.2,gz]});for(const q of[-1,1]){M.rock(box(1.7,5.6,.1),(px,py)=>blend('#a83a48','#d85a58',py*.12+.5),{p:[X+q*7.4,gg+6.6,gz-2.95]});M.rock(new THREE.OctahedronGeometry(.5),'#f0d068',{p:[X+q*7.4,gg+7.4,gz-3.02],s:[1,1.3,.15]})}}
 /* the keep behind, one side never built, with its scaffold still up */
 const kx=X+2,kz=Z+47,kg=heightAt(kx,kz),kh=33;for(const[dx,dz,w,d,h]of[[0,-6.25,14.7,2.2,kh],[-6.2,0,2.2,12.4,kh+4],[6.2,-1.5,2.2,9,kh-9],[0,6.25,14.7,2.2,kh-15]]){M.brick(box(w,h+8,d),wall,{p:[kx+dx,kg+(h-8)/2,kz+dz]});for(let i=0;i<Math.max(w,d)/2.4;i++){const u=i*2.4-Math.max(w,d)/2+1;M.brick(box(1.3,1.6+((i*5)%3)*.8,1.3),wall,{p:[kx+dx+(w>d?u:0),kg+h+.6,kz+dz+(w>d?0:u)]})}}W.addBox({x:kx,z:kz,w:14.8,d:14.8,yaw:0,y0:kg-8,y1:kg+30});
 for(const y of[9,17,25])for(const x of[-3.4,0,3.4])M.rock(box(1.2,2.8,.4),y===17&&x===0?'#ffd98a':'#2f3444',{p:[kx+x,kg+y,kz-7.25]});
 for(let l=0;l<4;l++){const y=kg+4+l*6;for(const q of[-6,0,6])M.rock(cyl(.16,.16,6.4,5),'#a8794a',{p:[kx+9.4,y+.4,kz+q]});M.rock(box(2.6,.25,13.4),'#c4945c',{p:[kx+8.6,y+3,kz]});M.rock(box(.18,8.6,.18),'#8f6238',{p:[kx+9.5,y+.4,kz],r:[.78,0,0]})}
 for(let i=0;i<34;i++){const a=r()*T,d=28+r()*18;M.boulder(X+Math.sin(a)*d,Z+Math.cos(a)*d,.5+r()*1.1,{c:'#b4b8c0',c2:'#7f8694',sy:.8,cap:r()<.4?'#7fa858':0})}
 M.done();return M}
/* ---------- Bottie's tower on the Peak ---------- */
function tower(G,W){const M=Mark(G,W,'tower'),/* and the same from Sunkeep, 340 m off: its outline, its eye, plain rocks at its foot */N=Mark(G,W,'tower'),X=-55,Z=-389,g=heightAt(X,Z),/* its windows: how high, and how far out its wall is there */WIN=[[3,10.36],[12,8.18],[23.6,6.58],[29,6]],I1='#4a4a58',I2='#6c6e80',CU='#b8703c',RD='#ff5030',r=rng(4);const iron=(px,py,pz,nx,ny)=>blend(I1,I2,.4+ny*.5+noise(px+7,py*.5)*.5),rust=(px,py,pz)=>blend('#7a4630',CU,noise(px*.9,py*.6+pz));
 M.rock(cyl(12.1,13.5,12,12).toNonIndexed(),rust,{p:[X,g-10,Z]});let y=g-6;for(const[a,b,h,c]of[[9.5,12,14,iron],[7,8.8,12,iron],[5.6,7,13,rust],[4.6,5.4,9,iron]]){M.rock(cyl(a,b,h,12).toNonIndexed(),c,{p:[X,y+h/2,Z]});if(a>5)M.rock(cyl(a+.9,a+.9,1.1,12),CU,{p:[X,y+h-.2,Z]});if(a>5)for(let i=0;i<12;i++){const q=(i+.5)/12*T;M.rock(new THREE.OctahedronGeometry(.42),'#d89a5c',{p:[X+Math.sin(q)*(a+.95),y+h-.2,Z+Math.cos(q)*(a+.95)]})}y+=h}
 /* the head: a robot's skull with one lit eye, watching the valley to the south */
 M.rock(new THREE.SphereGeometry(8.4,14,9),iron,{p:[X,y+5,Z],s:[1.12,.86,1]});M.rock(cyl(8.9,8.9,1.4,14),CU,{p:[X,y+4.2,Z],s:[1.08,1,1]});M.rock(cyl(4.4,4.9,1.8,14),'#2c2c38',{p:[X,y+6,Z+7.6],r:[Math.PI/2,0,0]});M.glow(cyl(3.3,3.3,.6,14),RD,{p:[X,y+6,Z+8.6],r:[Math.PI/2,0,0]});M.glow(cyl(1.4,1.4,.5,10),'#ffd0a0',{p:[X,y+6,Z+8.9],r:[Math.PI/2,0,0]});
 for(let i=-3;i<=3;i++)M.rock(box(1,1.7,.5),i%2?'#8a8c9c':'#c8cad4',{p:[X+i*1.35,y+1.1,Z+7.9-Math.abs(i)*.3]});
 for(const s of[-1,1]){M.rock(cyl(2.6,2.6,2,10),CU,{p:[X+s*9.4,y+5,Z],r:[0,0,Math.PI/2]});M.tube([[X+s*3,y+11,Z],[X+s*4.5,y+16,Z],[X+s*7,y+20,Z-1]],.35,.16,I2,{solid:false,n:8,k:5,rough:0});M.glow(new THREE.IcosahedronGeometry(.9,1),RD,{p:[X+s*7,y+20.6,Z-1]})}
 /* gears that jut from its sides */
 for(const[sx,gy,rr]of[[1,17,5.4],[-1,29,4.6],[1,38,3.4]]){const cx=X+sx*(gy<20?9.6:7),cy=g-6+gy;M.rock(cyl(rr,rr,1,16),rust,{p:[cx,cy,Z+3],r:[Math.PI/2,0,0]});M.rock(cyl(rr*.4,rr*.4,1.6,10),I2,{p:[cx,cy,Z+3],r:[Math.PI/2,0,0]});for(let i=0;i<10;i++){const q=i/10*T;M.rock(box(1.1,1.3,.9),CU,{p:[cx+Math.sin(q)*(rr+.4),cy+Math.cos(q)*(rr+.4),Z+3],r:[0,0,-q]})}}
 for(let i=0;i<4;i++)for(let k=0;k<3;k++){const q=(k-1)*.55;M.glow(box(1.1,.5,.3),i%2?'#ffb040':RD,{p:[X+Math.sin(q)*WIN[i][1],g+WIN[i][0],Z+Math.cos(q)*WIN[i][1]],r:[0,q,0]})}
 for(const[dx,dz]of[[-17,3],[17,2],[-13,-12],[14,-11]]){const bx=X+dx,bz=Z+dz,b=heightAt(bx,bz);M.tube([[bx,b-3,bz],[bx,b+5,bz],[X+dx*.75,b+10,Z+dz*.75],[X+dx*.35,g+17,Z+dz*.35]],1.3,1,rust,{n:12,k:8,rough:.05});M.rock(cyl(1.8,1.8,.7,8),I2,{p:[bx,b+1.4,bz]})}
 M.solid(X,Z,11.8);
 /* lamp pylons round the ring where you meet him */
 for(let i=0;i<9;i++){const a=i/9*T+.2,x=-55+Math.sin(a)*26,z=-350+Math.cos(a)*26,b=heightAt(x,z);if(!open(x,z,.9)||/* not pressed against his wall */Math.hypot(x-X,z-Z)<15)continue;M.rock(cyl(.5,.9,7,6),iron,{p:[x,b+2.6,z]});M.rock(box(1.5,.5,1.5),CU,{p:[x,b+6.2,z]});M.glow(new THREE.IcosahedronGeometry(.62,1),i%2?'#ff7a40':RD,{p:[x,b+7,z]});M.solid(x,z,.9)}
 for(let i=0;i<46;i++){const a=r()*T,d=29+r()*52,x=-55+Math.sin(a)*d,z=-345+Math.cos(a)*d*.9;if(Math.hypot(x-X,z-Z)<16||Math.abs(x-FALL.x)<12&&z>-275)continue;const q=1+r()*3,sy=.9+r()*.9;if(M.boulder(x,z,q,{c:'#a8b4c8',c2:'#8b98b2',cap:'#f4f8ff',sy})&&q>1.4)N.rock(new THREE.IcosahedronGeometry(1,0),(px,py,pz,nx,ny)=>ny>.6?'#eef3fc':blend('#8b98b2','#a8b4c8',.5+ny*.6),{p:[x,heightAt(x,z)+q*sy*.3,z],r:[0,x,0],s:[q*.98,q*sy*.98,q*.98]})}
 {N.rock(cyl(12.1,13.5,12,9),rust,{p:[X,g-10,Z]});let y=g-6;for(const[a,b,h,c]of[[9.5,12,14,iron],[7,8.8,12,iron],[5.6,7,13,rust],[4.6,5.4,9,iron]]){N.rock(new THREE.CylinderGeometry(a,b,h,9,1,true),c,{p:[X,y+h/2,Z]});N.rock(cyl(a+1.1,a+1.1,1.3,9),CU,{p:[X,y+h-.2,Z]});y+=h}
  N.rock(new THREE.SphereGeometry(8.4,10,6),iron,{p:[X,y+5,Z],s:[1.12,.86,1]});N.rock(cyl(8.9,8.9,1.4,10),CU,{p:[X,y+4.2,Z],s:[1.08,1,1]});N.rock(cyl(4.4,4.9,1.8,10),'#2c2c38',{p:[X,y+6,Z+7.6],r:[Math.PI/2,0,0]});N.glow(cyl(3.3,3.3,.6,10),RD,{p:[X,y+6,Z+8.6],r:[Math.PI/2,0,0]});N.glow(cyl(1.4,1.4,.5,7),'#ffd0a0',{p:[X,y+6,Z+8.9],r:[Math.PI/2,0,0]});N.rock(box(9,1.7,.5),'#b0b2c0',{p:[X,y+1.1,Z+7.5]});
  for(const s of[-1,1]){N.rock(cyl(2.6,2.6,2,8),CU,{p:[X+s*9.4,y+5,Z],r:[0,0,Math.PI/2]});N.rock(cyl(.2,.4,10.4,4),I2,{p:[X+s*5,y+15.5,Z],r:[0,0,-s*.4]});N.glow(new THREE.IcosahedronGeometry(.95,0),RD,{p:[X+s*7,y+20.6,Z-1]})}
  for(const[sx,gy,rr]of[[1,17,5.4],[-1,29,4.6],[1,38,3.4]])N.rock(cyl(rr+.7,rr+.7,1,10),rust,{p:[X+sx*(gy<20?9.6:7),g-6+gy,Z+3],r:[Math.PI/2,0,0]});
  for(let i=0;i<4;i++)for(let k=0;k<3;k++){const q=(k-1)*.55;N.glow(new THREE.PlaneGeometry(1.2,.55),i%2?'#ffb040':RD,{p:[X+Math.sin(q)*(WIN[i][1]+.2),g+WIN[i][0],Z+Math.cos(q)*(WIN[i][1]+.2)],r:[0,q,0]})}
  for(const[dx,dz]of[[-17,3],[17,2],[-13,-12],[14,-11]]){const b=heightAt(X+dx,Z+dz);N.rock(cyl(1.2,1.4,9,5),rust,{p:[X+dx,b+1.5,Z+dz]});const a=new THREE.Vector3(X+dx,b+5.6,Z+dz),c=new THREE.Vector3(X+dx*.35,g+17,Z+dz*.35),l=a.distanceTo(c),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),c.clone().sub(a).normalize()));a.add(c).multiplyScalar(.5);N.rock(cyl(1,1.2,l,5),rust,{p:a.toArray(),r:[e.x,e.y,e.z]})}}
 M.done();{const near=M.meshes.map(m=>m.geometry),plain=N.done().map(m=>{G.scene.remove(m);return m.geometry}),big=M.meshes[0].userData.big;let is=0;M.lod=d=>{const f=d>(is?190:200)?1:0;if(f!==is){is=f;M.meshes.forEach((m,i)=>{m.geometry=f?plain[i]:near[i]});M.meshes[0].userData.big=f?0:big}}}return M}
/* ---------- the great crooked tree of the Hollow ---------- */
function hollow(G,W){const M=Mark(G,W,'hollow'),X=207,Z=207,g=heightAt(X,Z),r=rng(9),bark=(px,py,pz,nx,ny)=>ny>.55?blend('#6f9a4a','#8fb858',noise(px*.5,pz*.5)):blend('#4e3a2c','#8a6646',noise(px*.55+2,pz*.55+py*.08)*.9+ny*.25);
 M.tube([[X,g-4,Z],[X-1,g+6,Z+1],[X+3.5,g+15,Z+2.5],[X-1.5,g+25,Z+1],[X-6,g+33,Z-2]],9,3.2,bark,{n:22,k:13,rough:.5,rad:u=>9.5*Math.pow(1-u,1.6)+3.1,solid:false});M.solid(X,Z,8.6);
 M.rock(new THREE.SphereGeometry(3.1,10,8),'#1c1614',{p:[X+.3,g+9.6,Z-5.6],s:[1,1.25,.5]});for(const s of[-1,1])M.glow(new THREE.IcosahedronGeometry(.42,1),'#ffd86a',{p:[X+.3+s*1.1,g+10.3,Z-7.05],s:[1,.7,.5]});
 /* branches and big soft crowns */
 for(const[dx,dy,dz,s]of[[-17,41,-8,8.2],[-6,46,4,8.8],[6,39,-3,7.4],[14,31,8,6.8],[-16,33,8,6.4],[2,36,13,6.6]]){M.tube([[X-1.5,g+24+dy*.05,Z+1],[X+dx*.5,g+dy*.78,Z+dz*.4],[X+dx,g+dy,Z+dz]],1.7,.6,bark,{n:8,k:6,solid:false});
  const gm=new THREE.IcosahedronGeometry(1,3),p=gm.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=.82+.42*noise(a*2.1+dx,b*2.1+c*2.3);p.setXYZ(i,a*k,b*k*(b<0?.55:.8),c*k)}gm.computeVertexNormals();M.rock(gm,(px,py)=>blend('#2f6a4c','#7cb858',py*.6+.45+noise(px*3,py*3)*.25),{p:[X+dx,g+dy+1,Z+dz],s})}
 /* roots: arches that ring the hollow and dive back into the ground */
 const arch=(a0,a1,d0,d1,h,w)=>{const am=(a0+a1)/2,p=[];for(let i=0;i<=6;i++){const u=i/6,a=a0+(a1-a0)*u,d=d0+(d1-d0)*u+Math.sin(u*Math.PI)*3,x=205+Math.sin(a)*d,z=165+Math.cos(a)*d;p.push([x,heightAt(x,z)-2.6+Math.sin(u*Math.PI)*h,z])}M.tube(p,w,w*.6,bark,{n:26,k:9,rad:u=>w*(1-.45*u),seed:am*9})};
 arch(-.15,-1.05,32,29,8.5,2.3);arch(.2,1.1,33,28,10,2.5);arch(.95,1.85,30,33,7.5,1.8);arch(-.95,-1.75,30,36,9,2);arch(-1.7,-2.5,31,35,6.5,1.5);arch(1.75,2.35,31,36,6,1.4);arch(-.6,-1.5,38,40,12,1.9);arch(.7,1.5,39,42,13,2);
 for(let i=0;i<7;i++){const a=i/7*T+.4,L=13+r()*9,x1=X+Math.sin(a)*L,z1=Z+Math.cos(a)*L;M.tube([[X+Math.sin(a)*5,g+4.5,Z+Math.cos(a)*5],[X+Math.sin(a+.12)*L*.6,g+1.6,Z+Math.cos(a+.12)*L*.6],[x1,heightAt(x1,z1)-1.4,z1]],2.3,.8,bark,{n:12,k:7})}
 for(let i=0;i<16;i++){const a=r()*T,d=23+r()*20,x=205+Math.sin(a)*d,z=165+Math.cos(a)*d;if(!open(x,z,1)||waterAt(x,z)!==null)continue;const b=heightAt(x,z),h=1+r()*1.9,q=h*.62;M.rock(cyl(h*.14,h*.2,h,6),'#efe2c8',{p:[x,b+h*.45,z]});M.rock(new THREE.SphereGeometry(q,9,5,0,T,0,1.6),(px,py)=>blend('#3f8f8a','#7fe0c8',py/q),{p:[x,b+h*.85,z]});M.glow(cyl(q*.86,q*.5,.08,9),'#9ff0d0',{p:[x,b+h*.85,z]})}
 M.done();return M}
/* ---------- the Ember Wastes ---------- */
const HOT=[]; /* the middles of the lava, for its light at night */
const BANDS=['#b8462c','#e0813f','#a53c2a','#f0a860','#c9573a','#d9713c'],strata=(off=0)=>{return(px,py,pz,nx,ny)=>{if(ny>.7)return shade('#f0a45c',.95+.1*noise(px,pz));const v=(py+off)*.42+noise(px*.12,pz*.12)*1.1,i=Math.floor(v);return shade(BANDS[((i%6)+6)%6],.92+.16*noise(px,py*2))}};
function wastes(G,W){const M=Mark(G,W,'wastes'),r=rng(31),col=strata();
 M.stack(392,-108,17,44,{n:18,col,sq:.16,yaw:.6,prof:[[0,1.35],[.12,1.12],[.3,1],[.33,1.06],[.52,.93],[.55,1],[.74,.88],[.78,.98],[.92,.92],[1,.84]]});M.stack(368,-146,10,30,{n:14,col});M.stack(404,-66,11,25,{n:14,col});M.stack(420,-140,14,36,{n:14,col});M.stack(278,-128,9,24,{n:13,col});M.stack(262,-24,7,17,{n:12,col});M.stack(392,-20,12,30,{n:14,col});
 for(const[x,z,h]of[[320,-128,13],[313,-118,9],[329,-136,16],[371,-70,11],[268,-88,12],[352,-36,10],[258,-104,9],[344,-150,12],[318,-6,9]]){if(!open(x,z,2.4))continue;M.stack(x,z,2,h,{n:9,col,prof:[[0,1.7],[.15,1.15],[.4,.8],[.68,.62],[.74,1.35],[.9,1.45],[1,1.05]],cr:1.25,sink:2})}
 const arch=(x,z,yaw,span,h,w)=>{const p=[],c=Math.cos(yaw),s=-Math.sin(yaw);for(let i=0;i<=8;i++){const a=i/8*Math.PI,u=-Math.cos(a)*span/2,ax=x+c*u,az=z+s*u;p.push([ax,Math.min(heightAt(ax,az),heightAt(x,z)+2)-2.5+Math.pow(Math.sin(a),.75)*(h+2.5),az])}M.tube(p,w,w,strata(3),{n:26,k:9,rad:u=>w*(1.35-.65*Math.sin(u*Math.PI)+.25*Math.exp(-Math.pow((u-.45)*9,2))),rough:.55,seed:x})};
 arch(299,-16,-.52,21,13,2.3);arch(333,-141,.5,22,17,2.8);arch(374,-40,1.1,17,12,2);
 /* cracks where the ground still glows */
 const cr=[],cc=[],lava=(x,z,a,n,w)=>{let px=x,pz=z,L=null;for(let i=0;i<=n;i++){const u=i/n,q=w*(1-Math.pow(Math.abs(u*2-1),2.4))*(.55+.75*noise(i*.9+x,z)),nx=Math.cos(a),nz=-Math.sin(a),ok=roadDist(px,pz)>4.4&&GUARDIANS.every(k=>Math.hypot(px-k.x,pz-k.z)>k.r+1.5)&&waterAt(px,pz)===null;
   const row=[-1.55,-1,0,1,1.55].map(s=>{const x=px+nx*s*q,z=pz+nz*s*q;return[x,heightAt(x,z)+(Math.abs(s)>1.2?.05:.11),z,1-Math.abs(s)/1.55]});if(L&&ok&&L.ok)for(let k=0;k<4;k++)for(const v of[L[k],row[k],L[k+1],L[k+1],row[k],row[k+1]]){cr.push(v[0],v[1],v[2]);cc.push(v[3])}
   L=row;L.ok=ok;if(ok&&i>2&&i<n-2)HOT.push([row[2][0],row[2][1],row[2][2],w]);if(ok&&i%3===1&&r()<.6){const s=r()<.5?-1:1;M.boulder(px+nx*s*(q*1.6+.8),pz+nz*s*(q*1.6+.8),.5+r()*.7,{c:'#8a4030',c2:'#4c2622',sy:.7})}a+=(r()-.5)*1.1;px+=Math.sin(a)*2;pz+=Math.cos(a)*2}};
 for(const[x,z,a,n,w]of[[372,-88,.4,18,1.5],[366,-122,2.4,16,1.3],[318,-100,3.6,20,1.4],[300,-78,2.2,16,1.2],[340,-52,1.2,16,1.2],[286,-104,.6,15,1.1],[352,-20,2.6,14,1.1],[384,-46,.2,14,1.2],[300,-118,2.9,18,1.4],[276,-56,.2,12,1]]){lava(x,z,a,n,w*1.7);lava(x+2,z+3,a+1.7,n>>1,w*1.2)}
 for(let i=0;i<40;i++){const x=255+r()*150,z=-160+r()*165;M.boulder(x,z,.8+r()*2.2,{c:'#e08a4c',c2:'#a03c28',sy:.7+r()*.6})}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(cr,3));g.setAttribute('aE',new THREE.Float32BufferAttribute(cc,1));const m=new THREE.ShaderMaterial({fog:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:Object.assign(fogU(),{uN:U.uN,uT:U.uT,uHaze:U.uHaze}),
  vertexShader:`attribute float aE;varying float vE;varying vec3 vWP;
  #include <fog_pars_vertex>
  void main(){vE=aE;vWP=position;vec4 mvPosition=viewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,fragmentShader:`uniform sampler2D uN;uniform float uT;uniform float uHaze;varying float vE;varying vec3 vWP;
  #include <fog_pars_fragment>
  void main(){float a=texture2D(uN,vWP.xz*.09+uT*.006).g,b=texture2D(uN,vWP.xz*.05-uT*.004).r;float e=vE+(a-.5)*.5;float pulse=.85+.15*sin(uT*1.3+vWP.x*.3);vec3 c=mix(vec3(.16,.05,.045),vec3(.95,.17,.02),smoothstep(.34,.44,e));c=mix(c,vec3(1.15,.5,.06)*pulse,smoothstep(.62,.72,e+(b-.5)*.7));gl_FragColor=vec4(c,1.0);
  ${FOG()}
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});const q=new THREE.Mesh(g,m);q.name='lava';G.scene.add(q);
 /* twelve lights along it, as far from one another as they can be */
 G.on('ready',()=>{if(!G.sky.addGlow||!HOT.length)return;const P=[HOT[HOT.length>>1]];while(P.length<12){let b=null,bd=0;for(const h of HOT){let d=1e9;for(const p of P)d=Math.min(d,Math.hypot(p[0]-h[0],p[2]-h[2]));if(d*(.6+h[3]*.25)>bd){bd=d*(.6+h[3]*.25);b=h}}if(!b)break;P.push(b)}for(const p of P)G.sky.addGlow(new THREE.Vector3(p[0],p[1]+.7,p[2]),{color:'#ff5a1c',r:8.5,k:.62,flicker:.16})});M.done();return M}
/* ---------- the shore ---------- */
function shore(G,W){const M=Mark(G,W,'stacks'),r=rng(77),col=(px,py,pz,nx,ny)=>ny>.6&&py>6?blend('#84bc58','#a4d468',noise(px*.4,pz*.4)):blend('#8c7660','#dcc69c',(noise(px*.1,py*.55+pz*.05)*.8+.15)+ny*.2);
 for(const[x,z,rr,h]of[[-428,-88,9,30],[-446,-62,6,20],[-436,-20,7.5,25],[-462,18,11,35],[-430,52,5,14],[-452,-140,10,28],[-425,-162,6,17],[-470,-100,7,22],[-455,90,8,21],[-418,-112,4,10]]){/* the wide foot comes up out of the sea: w is where the water stands on it */const w=Math.max(0,4-heightAt(x,z))/(h+4);
  M.stack(x,z,rr,h,{col:(px,py,pz,nx,ny)=>col(px,py<(w+.18)*(h+4)?0:py,pz,nx,ny),n:12,sink:4,cr:1.12,cap:'#94c860',dome:.09,lean:[(r()-.5)*4,(r()-.5)*4],prof:[[0,1.3],[w+.02,1.27],[w+.09,1.03],[w+.16,.84],...[[.44,.88],[.68,.8],[.72,.9],[.92,.98]].filter(q=>q[0]>w+.19),[1,.72]]})}
 /* a stone arch standing in the surf */
 const p=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI;p.push([-414-Math.cos(a)*13,-4+Math.pow(Math.sin(a),.7)*20,-48+Math.cos(a)*5])}M.tube(p,4,4,col,{n:24,k:9,rad:u=>4.6-1.9*Math.sin(u*Math.PI),rough:.6,force:true});
 for(let i=0;i<54;i++){const z=-185+r()*330,x=-368-r()*48;if(riverAt(x,z).d<20)continue;M.boulder(x,z,.7+r()*2.1,{c:'#c8b490',c2:'#8c7a64',sy:.75,cap:r()<.3?'#8cc05c':0})}
 M.done();return M}
/* ---------- the ring where the Gloom's guardian waits ---------- */
const RAY=new THREE.Raycaster();
function gloom(G,W){const M=Mark(G,W,'gloomring'),X=195,Z=-300,r=rng(66),rock=(px,py,pz,nx,ny)=>blend('#3a2f5c','#7c6aa8',ny*.45+.3+noise(px*.5,py*.4+pz*.5)*.4);
 const crystal=(x,z,h,w,lx,lz)=>{if(!open(x,z,w*1.4)||Math.hypot(x-125.1,z+292.6)<6.5){/* nor in front of the board of the drive-in */M.skipped++;return}const b=heightAt(x,z),g=cyl(w*.72,w,h,6).toNonIndexed();g.translate(0,h/2,0);const t=cone(w*.72,w*1.6,6).toNonIndexed();t.translate(0,h+w*.8,0);for(const q of[g,t])M.rock(q,(px,py)=>blend('#4c2f86','#c08cf4',py/(h+w)),{p:[x,b-1,z],r:[lz,0,-lx]});M.solid(x,z,w*1.15)};
 for(let i=0;i<13;i++){const a=i/13*T+.1,x=X+Math.sin(a)*28.5,z=Z+Math.cos(a)*28.5,h=6+((i*5)%4)*2.2;if(!open(x,z,1.9))continue;const b=heightAt(x,z);/* standing stones, leaning in */
  const st=new THREE.Mesh(slab(1.75,h+3,1,i*3+1));st.position.set(x,b+h/2-1.5,z);st.rotation.set((i%3-1)*.05,a,((i*3)%5-2)*.05);st.updateMatrixWorld();
  /* the rune lies on its face, however crooked that is: d(y,u) metres from its middle to the face, at height y, u to the side */
  const sa=Math.sin(a),ca=Math.cos(a),d=(y,u=0)=>{RAY.set(new THREE.Vector3(x-sa*6+ca*u,b+y,z-ca*6-sa*u),new THREE.Vector3(sa,0,ca));const q=RAY.intersectObject(st)[0];return q?6-q.distance:.93},on=(g,c,y,o,t=0)=>M.glow(g.rotateX(t),c,{p:[x-sa*o,b+y,z-ca*o],r:[0,a,0]});
  for(let k=0;k<4;k++){const y0=h*(.275+k*.1125),y1=y0+h*.1125,o0=Math.max(d(y0,-.14),d(y0,.14)),o1=Math.max(d(y1,-.14),d(y1,.14));on(box(.28,Math.hypot(y1-y0,o1-o0)+.04,.1),'#b070ff',(y0+y1)/2,(o0+o1)/2+.02,-Math.atan2(o1-o0,y1-y0))}
  {const y=h*.8,o0=Math.max(d(y-.55),d(y-.3,-.5),d(y-.3,.5)),o1=Math.max(d(y+.55),d(y+.3,-.5),d(y+.3,.5));on(new THREE.TorusGeometry(.62,.13,5,10),'#d0a0ff',y,(o0+o1)/2+.05,-Math.atan2(o1-o0,1.1))}
  M.rock(st.geometry,rock,{p:[x,b+h/2-1.5,z],r:[(i%3-1)*.05,a,((i*3)%5-2)*.05]});M.solid(x,z,1.75)}
 for(let i=0;i<30;i++){const a=r()*T,d=33+r()*52,x=X+Math.sin(a)*d,z=Z+12+Math.cos(a)*d,n=2+(r()*3|0);for(let k=0;k<n;k++){const q=k/n*T;crystal(x+Math.sin(q)*1.4*k*.6,z+Math.cos(q)*1.4*k*.6,(2+r()*5)*(k?.6:1),.5+r()*.6,Math.sin(q)*.35*(k?1:.2),Math.cos(q)*.35*(k?1:.2))}}
 /* thorn arches, black and bent */
 for(let i=0;i<9;i++){const a=r()*T,d=40+r()*42,x=X+Math.sin(a)*d,z=Z+14+Math.cos(a)*d,q=r()*T,s=6+r()*6,x2=x+Math.sin(q)*s*2,z2=z+Math.cos(q)*s*2;if(roadDist(x,z)<6||roadDist(x2,z2)<6||roadDist((x+x2)/2,(z+z2)/2)<5||Math.hypot(x-X,z-Z)<30||Math.hypot(x2-X,z2-Z)<30)continue;const m=[(x+x2)/2,(z+z2)/2],hh=6+r()*6;M.tube([[x,heightAt(x,z)-1.5,z],[x*.8+m[0]*.2,heightAt(x,z)+hh*.7,z*.8+m[1]*.2],[m[0],heightAt(...m)+hh*1.1,m[1]],[x2,heightAt(x2,z2)-1.5,z2]],1.1,.35,rock,{n:18,k:6});}
 for(let i=0;i<26;i++){const a=r()*T,d=28+r()*62;M.boulder(X+Math.sin(a)*d,Z+15+Math.cos(a)*d,.8+r()*2,{c:'#7464a4',c2:'#372c58',sy:.9})}
 M.done();return M}
/* ---------- old promise stones: small rings found off the road, three thousand years old ---------- */
function stones(G,W){const places=[],marks=[];for(const[x,z]of[[46,38],[-62,140],[86,176],[-52,262],[96,316],[-238,140],[-130,-40],[150,60],[262,182],[-300,50],[-286,-130],[140,-92],[60,-212],[-138,-300]]){const n=6,g0=heightAt(x,z);if(!open(x,z,6)||waterAt(x,z)!==null)continue;const M=Mark(G,W,'stones');marks.push(M);places.push({x,z});for(let i=0;i<n;i++){const a=i/n*T+x,d=4.6,px=x+Math.sin(a)*d,pz=z+Math.cos(a)*d,h=1.6+((i*7)%4)*.55,b=heightAt(px,pz);if(i===2){M.boulder(px,pz,.9,{sx:1.7,sy:.6,cap:'#84b458'});continue}M.rock(slab(.62,h+1.4,.42,i+x),(qx,qy,qz,nx,ny)=>ny>.6?shade('#8cbc5c',1):blend('#7e8478','#b8b6a4',qy/h+.4),{p:[px,b+h/2-.7,pz],r:[.06*((i%3)-1),a,.07*((i%2)*2-1)]});M.solid(px,pz,.66,b+h)}
  M.rock(cyl(1.5,1.8,.9,8).toNonIndexed(),(qx,qy,qz,nx,ny)=>ny>.6?shade('#c4c0ac',1):shade('#8c8c7e',1),{p:[x,g0+.05,z]});M.solid(x,z,1.6,g0+.5);/* a carved sprout, still faintly lit */
  M.glow(cyl(.12,.16,.06,6),'#ffe9a0',{p:[x,g0+.53,z],s:[1,1,4]});for(const s of[-1,1])M.glow(new THREE.SphereGeometry(.42,8,4),'#d8f48a',{p:[x+s*.42,g0+.52,z-.72],s:[1,.12,.55],r:[0,s*.5,0]});M.done()}
 return{places,marks}}
/* ---------- the cliff the river falls from, and rocks wherever a bank is too low to hold its water ---------- */
function banks(G,W){const M=Mark(G,W,'banks'),r=rng(8),wet={c:'#9aa2ac',c2:'#626a78',cap:'#7fb056'};
 for(const s of[-1,1])for(let i=0;i<7;i++){const z=FALL.z0+2+i*5.4,x=FALL.x+s*(9.2+r()*2);M.boulder(x,z,2.4+r()*1.7,Object.assign({sy:1.15,sink:-.15,force:true},wet))}for(let i=0;i<8;i++){const a=(i/7-.5)*2.4;M.boulder(FALL.x+Math.sin(a)*9.5,FALL.z1+2+Math.cos(a)*3.5-(Math.abs(a)>1?0:0),.7+r()*.9,Object.assign({force:true},wet))}
 let n=0;const weir=(x,z,level)=>{const g=heightAt(x,z),d=level-g;if(d<.05||roadDist(x,z)<5.4)return;n++;const rr=Math.max(1.1,d*.62+.8);M.boulder(x,z,rr,Object.assign({y:g,sink:.18,sx:1.15,sz:1.15,seed:n*3.7,sy:Math.max(.75,(d+.55)/rr*.62),force:true},wet))};
 for(const[x,z,rad,l]of LAKES){const k=Math.round(rad*1.5*T/2.3);for(let i=0;i<k;i++){const a=i/k*T,d=rad*1.5+(i%2)*.5;weir(x+Math.cos(a)*d,z+Math.sin(a)*d,l)}}
 for(let i=1;i<RIVER.length;i++){const a=RIVER[i-1],b=RIVER[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=0;d<L;d+=2.4)for(const s of[-1,1]){const x=a[0]+(b[0]-a[0])*d/L-(b[1]-a[1])/L*16*s,z=a[1]+(b[1]-a[1])*d/L+(b[0]-a[0])/L*16*s,R=riverAt(x,z);if(x<-345||R.d<15)continue;weir(x,z,R.y)}}
 M.weirs=n;M.done();return M}
export function createMarks(G,W){const bridges=createBridges(G,W),all=[castle,tower,hollow,wastes,shore,gloom,banks].map(f=>f(G,W)),st=stones(G,W),dome=createDome(G,W),rocky=createRocky(G,W);
 /* far landmarks. Rings of stones, bridges and the Gloom's ring are only drawn while they are near enough to see: they come up out of the ground as you
    get close, behind the haze. And nothing throws a shadow from further off than the light can carry it into the picture. see, cast: metres from its box; sink: how deep it waits */
 const more=G.phone?1:1.5,far=[],watch=(M,see,cast,sink)=>{const b=new THREE.Box3();for(const m of M.meshes){m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox)}far.push({M,b,see:see*more,cast,sink,k:1,on:true,sh:M.meshes.map(m=>m.castShadow)})};
 for(const M of st.marks)watch(M,150,62,4);for(const b of bridges)watch(b.mark,180,62,8);for(const M of all)if(M!==all[6])watch(M,M.name==='gloomring'?225:1e9,150,18);
 watch(rocky.mark,G.phone?150:190,40,6);const stretch=far[far.length-1];
 /* from a hundred metres on, with Sunkeep's wall between: only the tips of the highest rocks would show over it, a few dozen dots in the haze. The whole stretch waits below then */
 const walled=c=>{if(c.y>20||Math.hypot(c.x+88,c.z+94)<104)return false;for(const[x,z]of[[-70,-50],[-80,-94],[-84,-138]]){const dx=x-c.x,dz=z-c.z,t=Math.max(0,Math.min(1,(-c.x*dx+(-40-c.z)*dz)/(dx*dx+dz*dz)));if(Math.hypot(c.x+dx*t,c.z+dz*t+40)>37)return false}return true};
 const last=new THREE.Vector3(1e9,0,0),off=(b,c)=>Math.hypot(Math.max(b.min.x-c.x,0,c.x-b.max.x),Math.max(b.min.z-c.z,0,c.z-b.max.z));
 const drawFar=dt=>{const c=G.camera.position,jump=last.distanceToSquared(c)>900;last.copy(c);for(let i=0;i<far.length;i++){const f=far[i],d=off(f.b,c);if(f.on?d>f.see+8:d<f.see)f.on=!f.on;const was=f.k,on=f.on&&!(f===stretch&&walled(c)),k=f.k=jump?+on:Math.max(0,Math.min(1,was+(on?dt:-dt)*.9)),s=d<f.cast;if(f.M.lod)f.M.lod(d);
   for(let q=0;q<f.sh.length;q++){const m=f.M.meshes[q];if(f.sh[q])m.castShadow=s;m.visible=k>0;const big=m.userData.big&&d>FAR?m.userData.big:Infinity;if(big!==m.geometry.drawRange.count)m.geometry.setDrawRange(0,big);if(k!==was){m.position.y=-(1-k)*(1-k)*f.sink;m.updateMatrix()}}}};
 return{bridges,all:all.concat(st.marks),far,dome,openDome:dome.open,places:[{id:'castle',n:"THE SQUIRE'S CASTLE",x:25,z:330},{id:'tower',n:"BOTTIE'S TOWER",x:-55,z:-389},{id:'tree',n:'THE CROOKED TREE',x:207,z:207},{id:'mesa',n:'THE EMBER MESA',x:392,z:-108},{id:'stacks',n:'THE SEA STACKS',x:-435,z:-50},{id:'dome',n:'THE IRON DOME',x:195,z:-285},{id:'falls',n:'THE ROCKY FALLS',x:FALL.x,z:FALL.z1}].concat(st.places.map((p,i)=>({id:'stones'+i,n:'OLD PROMISE STONES',x:p.x,z:p.z,small:true}))),update(dt){dome.update(dt);rocky.update(dt);drawFar(dt)}}}
