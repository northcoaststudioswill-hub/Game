#!/usr/bin/env python3
# swarm2 (outer): the outer band and the shore of the circle. usage: patch.py in.html out.html
# Exact string replacements on pristine work27.html, each asserted to match once. Anchors are kept intact (new code goes in front).
import sys
s=open(sys.argv[1],encoding='utf-8').read()
R=[]
BLOCK=r'''/* swarm2 (outer): THE OUTER BAND AND THE SHORE get a ground plan. Will, on the sky map of the circle: "It needs polishing bad."
   Outside the outer road the island was a mown lawn with things stood on it: Brickland (where the game opens) had no yard, three
   roads ran into the sea, the beach was a bare band, and the lots of the shelved houses were grass. Everything here is a kind of
   thing the build already has (the cream front-walk paving, town trees, clipped hedges, the Bayfront's benches, beds and picnic
   table, the river deck's umbrellas and loungers, the lake pier's planks, the Dome gate's striped arm, pond stones, house bushes).
   No new place, sign, person or car. Where each goes is mine (flagged in the swarm2 report).
   Built here, after the seeded layout and after every bill, token, crate and report exists: nothing seeded moves, nothing later is
   placed against these colliders, the new trees join TREES just before the tree cards are made, and the load-time merge that follows
   folds all of it into the patches it already draws. */
{const S2O=window.__S2O={skip:[],made:{}},D2R=Math.PI/180,pol=(d,r)=>[Math.cos(d*D2R)*r,Math.sin(d*D2R)*r],sea=(x,z)=>Math.atan2(x,z);
 const HH=(a,b)=>{const h=Math.sin(a*91.7+b*233.3)*43758.5453;return h-Math.floor(h)},cnt=k=>{S2O.made[k]=(S2O.made[k]||0)+1};
 /* what is already there: nothing new goes on a road or its pavement, in the river, on a person's spot, a bill, a token, a part,
    a yard sign, a crate, a flyer, a spawn, a manhole, a jet, a report or a postcard */
 const TK=[],tk=(L,r,f)=>{for(const o of L||[]){const q=f?f(o):o;if(q&&isFinite(q.x)&&isFinite(q.z))TK.push([q.x,q.z,r])}};
 tk(TOWN,1.5);tk(CHARS,1.5);tk(CASH.filter(c=>c.oy-terrainH(c.ox,c.oz)<4),.9,c=>({x:c.ox,z:c.oz}));tk(SIGNS,1);tk(JT.list,1.1);tk(PARTS,1.2);
 tk(XT.crates,1.1);tk(XT.fly,.9);tk(SPAWNS,1);tk(MANH,1.3);tk(JETS,1.9);tk(IR.list,1);tk(POUNDS,1.6);tk(DET.pc,.9);
 const free=(x,z,r,tag,wet)=>{let ok=(wet||terrainH(x,z)>.3)&&!inChannel(x,z,1);
  if(ok)for(const[dx,dz]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(roadD(x+dx,z+dz)<4.95||!spotFree(x+dx,z+dz)){ok=false;break}
  if(ok&&TK.some(t=>Math.hypot(t[0]-x,t[1]-z)<t[2]+r))ok=false;
  if(!ok)S2O.skip.push(tag+' '+x.toFixed(1)+','+z.toFixed(1));else cnt(tag);return ok};
 /* materials: one finish, the one the town's tree trunks and house bushes already have in every patch of the band, so the load-time
    merge (which folds colours into one mesh per finish) adds nearly all of this to meshes that are drawn anyway */
 const R7=c=>vinyl(c,{roughness:.7}),R6=R7,BX=(w,h,d)=>new THREE.BoxGeometry(w,h,d);   /* plain boxes for slats, rails and legs: 12 triangles where a rounded box is 108 */
 const woodM=R7('#9a6a3e'),ironM=R7('#2b3a44'),curbM=R7('#b8b2a6'),soilM=R7('#5a4430'),leafM=R7('#3f8a3a'),hedgeM=R7('#2f8a3a'),bushM=R7('#2f9c24'),stoneM=R7('#b8bcc2'),
  postM=R7('#8a5a32'),slatM=R7('#a86c3a'),plankM=R6('#c98a52'),lmM=R6('#fbf8f0'),FLM=['#ff5fa2','#ffd23d','#ffffff','#b46cff','#ff7a3d'].map(R6),redM=R7('#ef4b4b'),whiteM=R7('#ffffff'),steelM=R7('#c8d0d8');
 /* paving: slabs in the cream of the houses' front walks, laid on the lie of the land (one mesh for all of it) */
 const PV=[],PU=[],py=(x,z)=>terrainH(x,z)+.05,quad=(a,b,c,d,f)=>{for(const q of[a,b,c,a,c,d]){PV.push(q[0],py(q[0],q[1]),q[1]);if(f)PU.push(...f(q[0],q[1]));else PU.push(q[0]/2,q[1]/2)}};
 const disc=(cx,cz,R)=>{const nr=Math.max(1,Math.ceil(R/1.1)),ns=Math.max(14,Math.ceil(R*7));for(let i=0;i<nr;i++){const r0=i/nr*R,r1=(i+1)/nr*R;for(let j=0;j<ns;j++){const a0=j/ns*TAU,a1=(j+1)/ns*TAU;
   quad([cx+Math.cos(a0)*r0,cz+Math.sin(a0)*r0],[cx+Math.cos(a1)*r0,cz+Math.sin(a1)*r0],[cx+Math.cos(a1)*r1,cz+Math.sin(a1)*r1],[cx+Math.cos(a0)*r1,cz+Math.sin(a0)*r1])}}};
 const strip=(pts,w)=>{for(let k=0;k<pts.length-1;k++){const[ax,az]=pts[k],[bx,bz]=pts[k+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L)),ux=(bx-ax)/L,uz=(bz-az)/L,px=-uz,pz=ux,m=Math.max(1,Math.ceil(w/1.2)),f=(x,z)=>[((x-ax)*ux+(z-az)*uz)/2,((x-ax)*px+(z-az)*pz)/2+.5];
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){const t0=i/n*L,t1=(i+1)/n*L,s0=-w/2+j/m*w,s1=-w/2+(j+1)/m*w;
    quad([ax+ux*t0+px*s0,az+uz*t0+pz*s0],[ax+ux*t0+px*s1,az+uz*t0+pz*s1],[ax+ux*t1+px*s1,az+uz*t1+pz*s1],[ax+ux*t1+px*s0,az+uz*t1+pz*s0],f)}
   if(k>0)disc(ax,az,w/2)}};
 /* a town tree, the same three-ball crown and the same materials as the seeded ones; it shakes like them and never holds a bill */
 const tkM=(TREES[0].g.children.find(m=>m.geometry&&m.geometry.type==='CylinderGeometry')||{}).material||R7('#8a5a32'),LF=[];
 for(const t of TREES){for(const m of t.g.children)if(m.geometry&&m.geometry.type==='SphereGeometry'&&!LF.includes(m.material))LF.push(m.material);if(LF.length>2)break}
 let tn=0;const tree=(x,z,s=1.05)=>{for(let k=0;k<4&&((Math.round(x*7)+Math.round(z*13))%5+5)%5===0;k++)x+=.15;if(!LF.length||!free(x,z,1.2,'tree'))return;
  const b=terrainH(x,z)-.2,g=new THREE.Group();g.position.set(x,b,z);g.rotation.y=tn*2.4;world.add(g);add(CYL(.25*s,.35*s,3*s,10),tkM,g,[0,1.5*s,0]);const l=LF[tn%LF.length];
  add(SPH(1.6*s,16,12),l,g,[0,3.6*s,0]);add(SPH(1.2*s,14,10),l,g,[.8*s,4.2*s,.3*s]);add(SPH(1.1*s,14,10),l,g,[-.7*s,4.1*s,-.4*s]);TREES.push({g,c:colCyl(x,z,.4*s,b,b+3*s,{tree:1})});tn++};
 /* a clipped hedge from a to b, in short lengths that follow the ground */
 const hedge=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.6)),l=L/n,ry=Math.atan2(x1-x0,z1-z0);
  for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);if(!free(x,z,.45,'hedge'))continue;const y=terrainH(x,z)-.06;add(RBOX(.8,.9,l+.04,.14),hedgeM,world,[x,y+.45,z],[0,ry,0]);colBox(x,z,.4,l/2,y,y+.9,ry)}};
 /* the Bayfront's flower bed, bench and picnic table */
 const bed=(x,z,ry,w=3,d=1.2,sd=0,force)=>{if(!force&&!free(x,z,Math.min(w,d)/2,'bed'))return;const g=grp(x,z,ry);add(BX(w,.24,d),curbM,g,[0,.12,0]);add(new THREE.BoxGeometry(w-.24,.05,d-.24),soilM,g,[0,.25,0]);
  const n=Math.round(w*4.6);for(let i=0;i<n;i++){const u=-(w/2-.3)+HH(sd+x,i)*(w-.6),v=-(d/2-.24)+HH(i,sd+z)*(d-.48);add(CYL(.015,.015,.22,4),leafM,g,[u,.37,v]);add(SPH(.07,5,4),FLM[(i+sd)%5],g,[u,.5,v])}
  if(w>2)for(const s of[-1,1])add(SPH(.32,8,6),leafM,g,[s*(w/2-.4),.45,0]);colBox(x,z,w/2,d/2,g.position.y,g.position.y+.3,ry)};
 const bench=(x,z,ry)=>{if(!free(x,z,1.1,'bench'))return;const g=grp(x,z,ry);add(BX(2.2,.08,.5),woodM,g,[0,.48,0]);add(BX(2.2,.42,.06),woodM,g,[0,.82,-.24],[-.12,0,0]);
  for(const s of[-.95,.95]){add(BX(.07,.48,.5),ironM,g,[s,.24,0]);add(BX(.07,.5,.07),ironM,g,[s,.8,-.25])}colBox(x,z,1.15,.32,g.position.y,g.position.y+1.05,ry)};
 const picnic=(x,z,ry)=>{if(!free(x,z,1.3,'picnic'))return;const g=grp(x,z,ry);add(BX(1.9,.07,.8),woodM,g,[0,.76,0]);for(const s of[-.68,.68])add(BX(1.9,.06,.28),woodM,g,[0,.45,s]);
  for(const s of[-.75,.75])add(BX(.06,.78,1.5),woodM,g,[s,.38,0]);colBox(x,z,1,.8,g.position.y,g.position.y+.8,ry)};
 /* the river deck's umbrella and two loungers, facing the sea; the top bounces like the deck's (its stripes are built, not a texture, so every umbrella on the beach merges into one mesh) */
 const BR={};const brolly=(deg,ci,r=96.4)=>{const[x,z]=pol(deg,r);if(Math.abs(terrainH(...pol(deg,r+1.2))-terrainH(...pol(deg,r-1.2)))>.75||!free(x,z,1.5,'brolly'))return;
  const c=AWN[ci%6],q=BR[c]||(BR[c]={pad:R6(c)}),g=grp(x,z,sea(x,z));g.position.y-=.04;
  for(const t of[-.9,.9]){add(BX(.7,.12,1.9),lmM,g,[t,.35,0]);add(BX(.62,.1,1.2),q.pad,g,[t,.46,.3]);add(BX(.62,.1,.7),q.pad,g,[t,.68,-.55],[-.6,0,0]);for(const k of[-.8,.8])add(CYL(.04,.04,.42,6),steelM,g,[t,.14,k])}
  add(CYL(.05,.05,2.7,8),steelM,g,[0,1.25,-1]);for(let i=0;i<8;i++)add(new THREE.ConeGeometry(1.6,.6,2,1,true,i*TAU/8,TAU/8),i%2?lmM:q.pad,g,[0,2.75,-1]);add(CYL(1.58,1.58,.02,16),lmM,g,[0,2.46,-1]);const[ux,uy,uz]=toWorld(g,0,0,-1);colCyl(ux,uz,1.35,uy+2.6,uy+2.85,{bounce:true})};
 /* pond stones at the waterline, house bushes where the lawn meets the sand */
 const rocks=(deg,n,r=98.3)=>{const[x,z]=pol(deg,r);if(!free(x,z,.6,'rocks',true))return;for(let i=0;i<n;i++){const a=HH(deg,i)*TAU,q=.3+HH(i,deg)*1.5,s=.34+HH(deg+i,7)*.34,rx=x+Math.cos(a)*q,rz=z+Math.sin(a)*q;
   add(SPH(s,8,6),stoneM,world,[rx,terrainH(rx,rz)+s*.22,rz],[0,i*1.7,0],[1,.62,1.15])}};
 const bush=(deg,n=3,r=93.9)=>{for(let i=0;i<n;i++){const[x,z]=pol(deg+[-.42,.4,.02][i%3],r+[0,.3,1.05][i%3]+HH(deg,i)*.3),s=[1,.8,1.2][i%3]+HH(i,deg)*.25;if(!free(x,z,.5,'bush'))continue;add(SPH(.55*s,9,7),bushM,world,[x,terrainH(x,z)+.32*s,z],[0,0,0],[1.15,.8,1])}};
 /* a road that reached the sea just stopped: now a striped barrier with a gap, and a plank jetty out over the water */
 const jetty=(deg,len)=>{const[x0,z0]=pol(deg,97.3),ry=sea(x0,z0),top=Math.max(.62,terrainH(...pol(deg,96.5))+.1),g=new THREE.Group();g.position.set(x0,0,z0);g.rotation.y=ry;world.add(g);cnt('jetty');
  add(RBOX(3,.3,len,.1),plankM,g,[0,top-.15,len/2]);for(let z=.5;z<=len-.2;z+=1.2)add(BX(3.04,.34,.16),slatM,g,[0,top-.15,z]);
  for(let z=1.6;z<=len+.01;z+=(len-1.9)/Math.round((len-1.9)/3.4))for(const x of[-1.4,1.4]){const tip=z>len-.5,[wx,,wz]=toWorld(g,x,0,z),b0=terrainH(wx,wz)-.6,t1=top-.2+(tip?1.05:0);add(CYL(.18,.18,t1-b0,10),postM,g,[x,(t1+b0)/2,z]);if(tip)add(CYL(.22,.22,.1,10),whiteM,g,[x,t1+.04,z])}
  {const[cx,,cz]=toWorld(g,0,0,len/2);colBox(cx,cz,1.5,len/2,-4,top,ry,{floorOnly:true})}
  for(const s of[-1,1]){const bx=s*3.15,[wx,,wz]=toWorld(g,bx,0,.25),by=terrainH(wx,wz);add(BX(2.9,.3,.14),redM,g,[bx,by+.82,.25]);for(const k of[-.8,.8])add(BX(.56,.32,.16),whiteM,g,[bx+k,by+.82,.25]);
   for(const e of[-1.35,1.35])add(CYL(.09,.09,1.05,8),whiteM,g,[bx+e,by+.5,.25]);colBox(wx,wz,1.45,.1,by,by+1,ry)}
  for(const s of[-1,1]){const[bx,bz]=pol(deg+s*4.7,93.6);bench(bx,bz,sea(bx,bz))}};
 /* a look-out where a shelved house's lot was left as lawn: a walk from the pavement between two hedges to a paved round with two
    benches that face the water and a bed either side */
 const lookout=(deg,rd=87.5)=>{const u=pol(deg,1),p=[-u[1],u[0]],at=(r,s)=>[u[0]*r+p[0]*s,u[1]*r+p[1]*s],[cx,cz]=at(rd,0);strip([at(76.5,0),at(rd,0)],1.6);disc(cx,cz,2.7);cnt('lookout');
  for(const s of[-1,1]){const[bx,bz]=at(rd+.2,s*1.75);bench(bx,bz,sea(cx,cz));const[fx,fz]=at(rd-.3,s*4.15);bed(fx,fz,sea(fx,fz),2.2,1.2,Math.round(deg)+s);
   const[h0x,h0z]=at(78.3,s*1.5),[h1x,h1z]=at(78.3-.12,s*5.4);hedge(h0x,h0z,h1x,h1z)}};
 /* ---- BRICKLAND, where the game opens: Brick starts on a paved round in the middle of the yard; the van's way in from the
    cul-de-sac becomes a drive past it to a round parking pad; walks run from the round to the shop door and to the foot of the
    water tower; Zeke's desk stands on paving; the door gets two beds and the pond a bench ---- */
 {const dd=BLDS.filter(b=>b.sign==='DRAIN DADDIES').sort((a,b)=>Math.hypot(a.g.position.x-BL.x,a.g.position.z-BL.z)-Math.hypot(b.g.position.x-BL.x,b.g.position.z-BL.z))[0];
  strip([[60.3,37],[65.3,38.2],[66.5,46.5],[70.3,50.5],[VAN.x,VAN.z]],3.6);disc(VAN.x,VAN.z,4.7);
  disc(SPAWN.x,SPAWN.z,4.2);if(dd){const g=dd.g,D=dd.D,[dx,,dz]=toWorld(g,0,0,D/2+.5);strip([[dx,dz],[SPAWN.x,SPAWN.z]],2.4);
   for(const s of[-1,1]){const[bx,,bz]=toWorld(g,s*2.12,0,D/2+.5);bed(bx,bz,g.rotation.y,1.25,.8,s+3,true);cnt('bed')}}
  disc(DESK.x,DESK.z+.4,2.5);
  strip([[SPAWN.x,SPAWN.z],[60.7,52.2],[59.4,55.1],[TOWER.x,TOWER.z]],1.8);disc(TOWER.x,TOWER.z,3.5);
  {const px=BL.x+12,pz=BL.z-6,bx=px+6.7*Math.cos(100*D2R),bz=pz+6.7*Math.sin(100*D2R);bench(bx,bz,Math.atan2(px-bx,pz-bz))}}
 /* ---- the three road ends ---- */
 jetty(0,13);jetty(90,10);jetty(180,12);
 /* ---- the beach: umbrellas in groups by the road ends, at Brickland and in the two coves by the Dome gate; stones on the points
    and bushes along the lawn's edge between them ---- */
 for(const[d,c]of[[33.5,4],[44,3],[24,0],[353,1],[7.5,5],[83,0],[97,2],[70,4],[110,1],[131,3],[158,5],[173,3],[187,5],[204.5,0],[246,2],[253,0],[287,1],[294,4],[340,2]])brolly(d,c);
 for(const[d,n]of[[15,4],[38.5,3],[52,5],[61,3],[118,4],[124,3],[150,5],[165,3],[196,4],[213,5],[222,4],[232,5],[238,3],[262,4],[277,3],[302,5],[312,4],[318,5],[327,4],[334,3],[346,4]])rocks(d,n);
 for(const d of[10,20,48,57,81,99,104,138,153,169,191,199,241,257,283,299,336,349])bush(d);
 /* ---- the lots of the shelved houses: look-outs (the two east ones share: a look-out and a picnic table), and trees in pairs
    that frame them and the three homes that stand alone. The two by the Dome gate mirror each other across the causeway road ---- */
 for(const d of[11,158,203.5,260,280])lookout(d);
 {const u=pol(19,1);strip([[u[0]*76.5,u[1]*76.5],[u[0]*82.2,u[1]*82.2]],1.6);disc(u[0]*83.6,u[1]*83.6,2.6);picnic(u[0]*83.6,u[1]*83.6,sea(u[0],u[1])+.25)}
 for(const d of[7,15,23,172.5,184.5,339.5,353.5]){const[x,z]=pol(d,80.6);tree(x,z,1+.08*HH(d,1))}
 /* ---- the Dome gate, the only way off the island: the hut and the watch tower stand on paving, striped wing fences run from
    them toward the water, and a pair of trees, one by each look-out walk, frames the road up to the sign ---- */
 {strip([[-5.9,GATE.z-2.4],[-5.9,GATE.z+2.4]],4.2);strip([[6.6,GATE.z-4.4],[6.6,GATE.z+2.4]],5.2);
  const wing=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/1.8),l=L/n,ry=Math.atan2(x1-x0,z1-z0);cnt('wing');
   for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);add(CYL(.09,.09,1.1,8),whiteM,world,[x,terrainH(x,z)+.5,z])}
   for(let i=0;i<n;i++){const x=lerp(x0,x1,(i+.5)/n),z=lerp(z0,z1,(i+.5)/n),y=(terrainH(lerp(x0,x1,i/n),lerp(z0,z1,i/n))+terrainH(lerp(x0,x1,(i+1)/n),lerp(z0,z1,(i+1)/n)))/2;
    add(BX(.14,.26,l),i%2?whiteM:redM,world,[x,y+.9,z],[0,ry,0]);add(BX(.08,.1,l),whiteM,world,[x,y+.45,z],[0,ry,0]);colBox(x,z,.1,l/2,y,y+1.05,ry)}};
  wing(-7.35,GATE.z-.6,-11.4,GATE.z-4.6);wing(8,GATE.z-2.4,11.4,GATE.z-4.6);
  for(const x of[-12.5,12.5])tree(x,GATE.z+8.5,1.1)}
 if(PV.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(PV,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(PU,2));g.computeVertexNormals();
  const t=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#d3c9b4';c.fillRect(0,0,w,h);for(let i=0;i<2;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#ece6d8':'#e4dccb';c.fillRect(i*128+2,j*128+2,124,124)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.85,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;world.add(m);S2O.pave=PV.length/9}}
'''
A1='/* ---------- trees, the old way (Will: "Mario 64 used some interesting techniques for graphics to optimize, like the trees").'
R.append((A1,BLOCK+A1,
 "one new block, placed after every collectable exists and just before the tree cards and the load-time merge: Brickland's drive, "
 "pad and walks; jetties and barriers at the three road ends; beach umbrellas, stones and bushes; look-outs on the shelved lots; "
 "framing trees; the Dome gate's paving, wing fences and avenue. Nothing seeded is made, moved or removed."))
for old,new,why in R:
    assert s.count(old)==1,(s.count(old),old[:80])
    s=s.replace(old,new)
open(sys.argv[2],'w',encoding='utf-8').write(s)
print('patched',len(R),'replacement(s)')
