#!/usr/bin/env python3
"""swarm2 (centre): the middle of the circle (r < 43 m), composed.
usage: patch.py in.html out.html      (in.html = pristine work27.html, or one already patched by the other two zones)
Every replacement is an exact string, asserted to occur once. Anchors are kept intact (new code goes in front of / behind them)."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
R = []   # (why, old, new)

# ------------------------------------------------------------------------------------------------------------------
# 1. the ground paint (the town's ground shader). No meshes, no draw calls, nothing seeded: one GLSL block.
GLSL = r"""const SW2C=`
 /* swarm2 (centre): the middle of the circle is laid out round the lake. Painted here, on the ground itself: a flagstone walk from
    every front door to the square, the walk across the old Gas-N-Go lawn from the Brickland road, City Hall's apron and High Tide's
    terrace in the square's own pavers, a paved threshold where each road meets the square, the dog park's gate and Beef's worn loop. */
 if(r>19.2&&r<41.){float sq=smoothstep(19.56-px,19.56+px,r),lw=smoothstep(4.75-px,4.75+px,rd);vec2 cq,cs2;
  if(rd<3.3&&r<21.3){float pq=r-16.5,rg=floor(pq/1.02),ca=atan(p.y,p.x)*18./1.3+rg*.5;
   vec3 pv=mix(${GL('#eadfca')},${GL('#d9c9ad')},hash(vec2(floor(ca),rg)));pv=mix(pv,${GL('#9c907c')},max(gline(ca,1.,.03,px*.8),gline(pq,1.02,.03,px))*(1.-far)*.85);
   pv=mix(pv,${GL('#b8a88c')},smoothstep(4.34-px,4.34+px,pq));
   c=mix(c,pv,(1.-smoothstep(3.2-px,3.2+px,rd))*(1.-smoothstep(4.62-px,4.62+px,pq))*sq);rough=mix(rough,.9,sq*(1.-smoothstep(4.62-px,4.62+px,pq)));}
  {float dl=abs(length(p-vec2(16.9,-15.5))-3.2);if(dl<1.3){float dn=vnoise(p*1.9);
   c=mix(c,mix(${GL('#c9a26b')},${GL('#b08a58')},vnoise(p*4.1)),(1.-smoothstep(.25+.3*dn,.6+.55*dn,dl))*sq*lw*.9);}}
  {float bd=1e3,bs=0.;
   cs2=sdSeg(p,vec2(-26.09,7.70),vec2(-18.51,5.46));if(cs2.x<bd){bd=cs2.x;bs=cs2.y;}
   cs2=sdSeg(p,vec2(-22.90,-11.45),vec2(-17.26,-8.63));if(cs2.x<bd){bd=cs2.x;bs=cs2.y;}
   cs2=sdSeg(p,vec2(-12.88,-17.72),vec2(-11.35,-15.61));if(cs2.x<bd){bd=cs2.x;bs=cs2.y;}
   cs2=sdSeg(p,vec2(-17.37,17.95),vec2(-13.42,13.87));if(cs2.x<bd){bd=cs2.x;bs=cs2.y;}
   cs2=sdSeg(p,vec2(-9.02,24.28),vec2(-6.72,18.09));if(cs2.x<bd){bd=cs2.x;bs=cs2.y;}
   cs2=sdSeg(p,vec2(8.57,24.97),vec2(6.27,18.25));if(cs2.x<bd){bd=cs2.x;bs=cs2.y;}
   cs2=sdSeg(p,vec2(17.72,7.90),vec2(33.50,12.32));if(cs2.x<bd){bd=cs2.x;bs=cs2.y;}
   cq=vec2(dot(p,vec2(.6803,.7332)),dot(p,vec2(.7332,-.6803)));if(cq.y>19.&&cq.y<20.9&&abs(cq.x)<bd){bd=abs(cq.x);bs=cq.y;}
   if(bd<1.2+px){vec3 wk=${GL('#ded7c8')}*(.95+.1*hash(vec2(floor(bs/1.6),floor(bd/.62))));
    wk=mix(wk,${GL('#a9a294')},max(gline(bs,1.6,.025,px),1.-smoothstep(.02,.02+px,abs(bd-.62)))*.8*(1.-far));
    wk=mix(wk,${GL('#c8c0b0')},smoothstep(1.06-px,1.06+px,bd));
    c=mix(c,wk,(1.-smoothstep(1.2-px,1.2+px,bd))*sq*lw);}}
  {float cm=0.,ce=0.;cq=p;
   if(abs(p.x)<7.7&&p.y<-17.&&p.y>-22.4){cm=1.-smoothstep(7.6-px,7.6+px,abs(p.x));ce=smoothstep(7.32-px,7.32+px,abs(p.x));}
   else{vec2 ct=vec2(dot(p,vec2(-.7226,.6912)),dot(p,vec2(.6912,.7226)));
    if(abs(ct.x)<5.2&&ct.y>17.&&ct.y<26.3){cq=ct;cm=1.-smoothstep(5.1-px,5.1+px,abs(ct.x));ce=smoothstep(4.82-px,4.82+px,abs(ct.x));}}
   if(cm>0.){float rw=floor(cq.y/1.02),cx2=cq.x/1.275+rw*.5;vec3 pv=mix(${GL('#eadfca')},${GL('#d9c9ad')},hash(vec2(floor(cx2),rw)+31.));
    pv=mix(pv,${GL('#9c907c')},max(gline(cx2,1.,.024,px*.8),gline(cq.y,1.02,.03,px))*(1.-far)*.85);pv=mix(pv,${GL('#b8a88c')},ce);
    c=mix(c,pv,cm*sq*lw);}}
 }
`;
"""
A = "const GLSL_GROUND_COL=`"
R.append(("the centre's ground paint, as one GLSL block kept in its own const (defined just before the ground shader's text)", A, GLSL + A))
A = " /* the lake that isn't there: dried, cracked mud */"
R.append(("the block runs inside groundCol after the square's pavers and before the lake bed, so the lake still wins inside r<16.5", A, " ${SW2C}\n" + A))

# ------------------------------------------------------------------------------------------------------------------
# 2. right after the seeded stretch and before the first static merge: High Tide's car park is put away
A = "relocate('merv',74.5,36.5,facing(74.5,36.5));aiInit();\n"
B = r"""/* swarm2 (centre): High Tide's forecourt was the one car park left in the square: a dark slab of bays facing the lake that no car can
   reach (cast-only town, and no drive to it). Its asphalt, bay lines and wheel stops are hidden here, after the seeded layout and before
   the static merge, so nothing seeded moves; the shop keeps its pavement, kerb and lamp, and the ground paints a terrace in the square's
   pavers where the slab was. Mine (flagged). */
{if(FORE.tide&&FORE.tide.g)for(const m of FORE.tide.g.children.slice(2))m.visible=false}
"""
R.append(("hide High Tide's asphalt lot (children 2.. of its forecourt group: slab, bay lines, wheel stops); kept seeded, just not drawn", A, A + B))

# ------------------------------------------------------------------------------------------------------------------
# 3. the square's own furniture (34.6 block): one bench steps aside for Spin City's walk
A = "for(const a of[2.62,3.55,4.42]){"
R.append(("the bench at 203 deg stood in the mouth of Spin City's new walk; it moves 1.5 m round the paving to the corner by the west road", A, "for(const a of[2.62,3.47,4.42]){"))

# 4. new dressing, built inside the 34.6 lake-square block (after the seed; merged by bakeWorld; trees join the instanced crowns)
A = " /* what the lake was hiding: on the bed, only seen once it is drained */"
B = r""" /* swarm2 (centre): the square's furniture stopped at the old Gas-N-Go: three benches and four lamps, all on the west and north.
    Two more benches and a lamp finish the ring on the east side (the new pieces share materials with what stands beside them, so
    they merge into draws that are already there). The old Gas-N-Go lawn becomes a small green on the walk in from
    the Brickland road: four trees in two pairs, a bench between them and two flower beds at the ring-road end. The dog park's fence
    ran across the square's paving and its gap faced nothing: it now follows the edge of the paving, with a gate on the square
    (where Beef's loop already goes) and a second rail. Kinds of things the build already has; where they go is mine (flagged). */
 {const legM=vinyl('#33403f',{roughness:.7}),bench=(x,z,ry)=>{const y=th(x,z),b=new THREE.Group();b.position.set(x,y,z);b.rotation.y=ry;world.add(b);
    for(const k of[-.13,.07])add(RBOX(1.9,.07,.17,.03),wood,b,[0,.46,k]);add(RBOX(1.9,.07,.17,.03),wood,b,[0,.46,-.33]);
    for(const yy of[.72,.92])add(RBOX(1.9,.12,.05,.02),wood,b,[0,yy,-.44]);
    for(const sx of[-.82,.82]){add(RBOX(.07,.46,.5,.02),legM,b,[sx,.23,-.13]);add(RBOX(.07,.62,.06,.02),legM,b,[sx,.68,-.45],[-.1,0,0]);add(RBOX(.07,.06,.4,.02),legM,b,[sx,.62,-.1])}
    colBox(x,z,1,.32,y,y+.5,ry)};
  for(const a of[5.90,.611]){const x=Math.cos(a)*18.3,z=Math.sin(a)*18.3;bench(x,z,facing(x,z))}
  bench(25.85,12.26,2.868);
  {const a=6.013,x=Math.cos(a)*19,z=Math.sin(a)*19,y=th(x,z),l=new THREE.Group();l.position.set(x,y,z);world.add(l);
   add(CYL(.13,.16,.22,10),ironM,l,[0,.11,0]);add(CYL(.055,.07,3,8),ironM,l,[0,1.6,0]);add(CYL(.16,.1,.14,10),ironM,l,[0,3.12,0]);add(SPH(.24,12,10),glow,l,[0,3.38,0]);add(CYL(.06,.17,.1,10),ironM,l,[0,3.62,0]);colCyl(x,z,.14,y,y+3.6)}
  /* the green: trees are made the way the town's trees are (same trunk and leaf materials, so the crowns join the instanced sets) */
  if(TREES.length){const trunk=TREES[0].g.children[0].material,leaf=[...new Set(TREES.flatMap(t=>t.g.children.filter(m=>m.isMesh&&m.geometry.type==='SphereGeometry').map(m=>m.material)))];
   [[24.73,6.96,1.05],[29.55,8.3,1.2],[23.22,12.35,1.15],[28.04,13.7,1]].forEach(([x,z,sc],i)=>{const b=th(x,z)-.2,g=new THREE.Group();g.position.set(x,b,z);world.add(g);
    add(CYL(.25*sc,.35*sc,3*sc,10),trunk,g,[0,1.5*sc,0]);const l=leaf[i%leaf.length];add(SPH(1.6*sc,16,12),l,g,[0,3.6*sc,0]);add(SPH(1.2*sc,14,10),l,g,[.8*sc,4.2*sc,.3*sc]);add(SPH(1.1*sc,14,10),l,g,[-.7*sc,4.1*sc,-.4*sc]);
    TREES.push({g,c:colCyl(x,z,.4*sc,b,b+3*sc,{tree:1})})})}
  {const soil=vinyl('#8a5a3a',{roughness:.7}),fc=['#ff5fa2','#ffd23d','#ef4b4b','#ffffff','#7a62d8','#3db35a'],fm=fc.map(k=>vinyl(k,{roughness:.7})),ry=-.273;
   for(const[x,z]of[[32.2,9.57],[30.97,13.99]]){const g=new THREE.Group(),y=th(x,z);g.position.set(x,y,z);g.rotation.y=ry;world.add(g);
    add(RBOX(2.6,.4,1.1,.08),soil,g,[0,.2,0]);for(let i=0;i<10;i++)add(SPH(.22,8,6),fm[(i*5+(i>4?2:0))%6],g,[-1+(i%5)*.5,.48,i<5?-.24:.24]);colBox(x,z,1.3,.55,y,y+.4,ry)}}
  /* the dog park's fence: the seeded posts and rail are hidden (not removed), and the new line is built from them */
  {const cx=DOG.x,cz=DOG.z,R=9,RS=19.9,old=[];
   for(const m of world.children){if(!m.isMesh||!m.geometry)continue;const g=m.geometry;
    if(g.type==='CylinderGeometry'&&Math.abs(g.parameters.height-1.1)<.01&&Math.abs(Math.hypot(m.position.x-cx,m.position.z-cz)-R)<.05)old.push(m);
    else if(g.type==='TubeGeometry'){g.computeBoundingSphere();const b=g.boundingSphere;if(Math.hypot(b.center.x-cx,b.center.z-cz)<1&&Math.abs(b.radius-R)<1)old.push(m)}}
   if(old.length>30){const post=old[0].material;for(const m of old)m.visible=false;
    const d=Math.hypot(cx,cz),ux=cx/d,uz=cz/d,x0=(d*d+RS*RS-R*R)/(2*d),h=Math.sqrt(RS*RS-x0*x0),A0=Math.atan2(cz,cx),dA=Math.asin(h/RS),gA=1.2/RS;
    const a1=Math.atan2(uz*x0+ux*h-cz,ux*x0-uz*h-cx),a2=Math.atan2(uz*x0-ux*h-cz,ux*x0+uz*h-cx),span=((a1-a2)%TAU+TAU)%TAU;
    const big=t=>{const a=a2+span*t;return[cx+Math.cos(a)*R,cz+Math.sin(a)*R]},sqp=a=>[Math.cos(a)*RS,Math.sin(a)*RS];
    const runs=[[...Array(81)].map((_,i)=>big(i/80)),[...Array(9)].map((_,i)=>sqp(A0-dA+(dA-gA)*i/8)),[...Array(9)].map((_,i)=>sqp(A0+gA+(dA-gA)*i/8))];
    const posts=[],nB=Math.round(R*span/1.41);for(let i=0;i<=nB;i++)posts.push(big(i/nB));for(const k of[1,2])posts.push(sqp(A0-dA+(dA-gA)*k/3),sqp(A0+gA+(dA-gA)*k/3));
    for(const[x,z]of posts)add(CYL(.08,.08,1.1,8),post,world,[x,th(x,z)+.55,z]);
    for(const sg of[-1,1]){const[x,z]=sqp(A0+sg*gA),y=th(x,z);add(CYL(.12,.12,1.5,10),post,world,[x,y+.75,z]);add(SPH(.19,12,9),post,world,[x,y+1.56,z])}
    for(const pts of runs)for(const hy of[1.05,.58]){const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,th(x,z)+hy,z))),pts.length*2,.06,6,false),post);m.castShadow=m.receiveShadow=true;world.add(m)}}}
 }
"""
R.append(("benches, a lamp, the green's trees/bench/flower beds and the dog park fence, built in the lake-square block where its bench and lamp materials are in scope", A, B + A))

for why, old, new in R:
    assert s.count(old) == 1, (why, s.count(old))
    s = s.replace(old, new)
open(dst, 'w', encoding='utf-8').write(s)
print('swarm2 centre: %d replacements applied' % len(R))
for why, _, _ in R: print(' -', why)
