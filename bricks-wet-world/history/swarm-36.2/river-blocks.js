/* ---------- swarm2 (river): the river band, r 43 to 76. All of it is built here, after the seeded stretch, so nothing placed at
   random moves. Mine (flagged in the report): how the bridges, the gates and the deck edge look. Lore: none added. ---------- */
/* swarm2 (river) 1: the five crossings are bridges. Each was a slab 6.8 m wide with square ends laid on the pool deck: the road's
   kerbs, pavements and lines stopped at it, and from the sky it was a blank grey rectangle. Now the road itself runs over the
   river: the deck's top is drawn with the ground's own paint (same asphalt, lines, kerb, pavement, to the pixel), it ramps into the
   road at both ends, and it carries a low wall with a stone cap, a chrome rail and four end posts, with beams and a soffit over the
   channel. The Brickland bridge also paves the junction at its far end, where the pool deck used to show through the road. */
{const TOPY=DECK+.05,WV=4.9,o7={roughness:.7,clearcoat:.15},cream=vinyl('#e9e3d6',o7),stone=vinyl('#fbf8f0',o7),beamM=vinyl('#cfc8b8',o7),blue=vinyl('#1f6fd0',o7),yel=vinyl('#ffc83d',o7);
 const gt=(GROUNDT||[]).find(m=>m.isMesh&&!m.isInstancedMesh&&m.userData.tc&&m.userData.tc.z>-150&&m.material&&String(m.material.customProgramCacheKey()).startsWith('paint|groundCol'));
 const yAt=(x,z)=>TOPY-.1*sstep(7.9,8.9,Math.abs(Math.hypot(x,z)-RR));
 /* a strip of road surface from a to b, hw either side, with a skirt down both edges */
 const strip=(ax,az,bx,bz,hw)=>(pos,idx)=>{const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,n=Math.ceil(L/.6),NV=8,W=NV+3,b0=pos.length/3;
  for(let i=0;i<=n;i++)for(let j=-1;j<=NV+1;j++){const t=L*i/n,v=-hw+2*hw*clamp(j,0,NV)/NV,x=ax+ux*t-uz*v,z=az+uz*t+ux*v;pos.push(x,yAt(x,z)-(j<0||j>NV?.3:0),z)}
  for(let i=0;i<n;i++)for(let j=0;j<W-1;j++){const a=b0+i*W+j,b=a+1,c=a+W,d=c+1;idx.push(a,b,c,b,d,c)}};
 const disc=(cx,cz,R)=>(pos,idx)=>{const b0=pos.length/3,NS=28,NR=5;pos.push(cx,yAt(cx,cz),cz);
  for(let r=1;r<=NR;r++)for(let s=0;s<NS;s++){const a=s/NS*TAU,x=cx+Math.cos(a)*R*r/NR,z=cz+Math.sin(a)*R*r/NR;pos.push(x,yAt(x,z),z)}
  for(let s=0;s<NS;s++){const s1=(s+1)%NS;idx.push(b0,b0+1+s1,b0+1+s);for(let r=1;r<NR;r++){const a=b0+1+(r-1)*NS+s,b=b0+1+(r-1)*NS+s1,c=a+NS,d=b+NS;idx.push(a,b,c,b,d,c)}}};
 const sheet=parts=>{const pos=[],idx=[];for(const f of parts)f(pos,idx);const g=new THREE.BufferGeometry(),nrm=new Float32Array(pos.length);for(let i=1;i<nrm.length;i+=3)nrm[i]=1;
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nrm,3));g.setIndex(idx);g.computeBoundingBox();g.computeBoundingSphere();
  const m=new THREE.Mesh(g,gt.material);m.receiveShadow=true;m.castShadow=false;m.userData.tc=g.boundingSphere.center.clone();m.userData.tr=g.boundingSphere.radius;scene.add(m);GROUNDT.push(m);return m};
 if(gt)for(const[bi,[cx,cz,ry,len]]of BRIDGES.entries()){const c=Math.cos(ry),s=Math.sin(ry),ux=c,uz=-s,at=(t,v)=>[cx+t*c+v*s,cz-t*s+v*c];
  const g=world.children.find(o=>o.isGroup&&Math.abs(o.position.x-cx)<.01&&Math.abs(o.position.z-cz)<.01&&Math.abs(o.position.y-(DECK-.02))<.01);if(!g)continue;
  /* the old slab, its strip of asphalt and the old railing go; the two girders stay */
  for(const m of g.children.slice())if(m.isMesh&&Math.abs(m.position.y+.38)>.01)g.remove(m);
  /* the road surface */
  if(bi<4)sheet([strip(cx-ux*9.4,cz-uz*9.4,cx+ux*9.4,cz+uz*9.4,4.75)]);
  else{const ex=BL.x-10,ez=BL.z-14,parts=[strip(cx-ux*11.8,cz-uz*11.8,ex,ez,4.75),disc(ex,ez,4.75)];
   for(const k of[0,2]){const dx=R2X[k]-ex,dz=R2X[k+1]-ez,l=Math.hypot(dx,dz);parts.push(strip(ex,ez,ex+dx/l*Math.min(l,14),ez+dz/l*Math.min(l,14),4.75))}sheet(parts)}
  /* walls, rails and end posts down both sides, wherever the side stands on the pool deck and clear of any other road */
  let s0=1e9,s1=-1e9;const runs=[];
  for(const sg of[-1,1]){const v=sg*WV;let best=null,a=null;
   for(let t=-12;t<=12.001;t+=.05){const[x,z]=at(t,v),ok=Math.abs(Math.hypot(x,z)-RR)<7.9&&roadD(x,z)>4.74;if(ok&&a===null)a=t;if((!ok||t>11.99)&&a!==null){if(!best||t-a>best[1]-best[0])best=[a,t-.05];a=null}}
   if(!best||best[1]-best[0]<3)continue;const[t0,t1]=best,L=t1-t0,tm=(t0+t1)/2;runs.push([sg,t0,t1]);
   add(RBOX(L-.3,.5,.36,.08),cream,g,[tm,.27,v]);add(RBOX(L-.3,.08,.46,.03),blue,g,[tm,.55,v]);add(CYL(.055,.055,L-.7,10),chrome,g,[tm,1.02,v],[0,0,Math.PI/2]);
   {const n=Math.max(2,Math.round((L-1.6)/2.3));for(let k=1;k<n;k++)add(CYL(.06,.06,.46,8),cream,g,[t0+.8+(L-1.6)*k/n,.8,v])}
   for(const tp of[t0+.31,t1-.31]){add(RBOX(.62,1.8,.62,.09),cream,g,[tp,.52,v]);add(RBOX(.67,.2,.67,.05),blue,g,[tp,1.05,v]);add(RBOX(.74,.1,.74,.04),stone,g,[tp,1.46,v]);add(SPH(.19,12,9),yel,g,[tp,1.68,v])}
   /* the edge beam, over the channel only */
   let c0=null,c1=null;for(let t=-9;t<=9;t+=.05){const[x,z]=at(t,v);if(Math.abs(Math.hypot(x,z)-RR)<RW+.12){if(c0===null)c0=t;c1=t}}
   if(c0!==null){add(new THREE.BoxGeometry(c1-c0,.56,.3),beamM,g,[(c0+c1)/2,-.26,v]);s0=Math.min(s0,c0);s1=Math.max(s1,c1)}}
  if(s1>s0)add(new THREE.BoxGeometry(s1-s0+.3,.2,2*WV),beamM,g,[(s0+s1)/2,-.07,0]);
  /* the floor reaches the walls and sits at the new height; the railing's walls move out to the new railing */
  for(const q of COLS)if(q.floorOnly&&q.k==='box'&&Math.abs(q.x-cx)<.01&&Math.abs(q.z-cz)<.01){q.hz=WV+.2;q.hx=Math.max(q.hx,7.9);q.y1=TOPY}
  const old=COLS.filter(q=>q.k==='box'&&!q.floorOnly&&Math.abs(q.hz-.09)<1e-6&&Math.abs(q.y1-(DECK+1.35))<1e-6&&Math.hypot(q.x-cx,q.z-cz)<6);
  for(const[sg,t0,t1]of runs){const[x,z]=at((t0+t1)/2,sg*WV),q=old.pop();if(q){q.x=x;q.z=z;q.hx=(t1-t0)/2;q.hz=.24;q.y0=DECK-.1;q.y1=DECK+1.15}else colBox(x,z,(t1-t0)/2,.24,DECK-.1,DECK+1.15,ry)}
  for(const q of old){q.y0=-99;q.y1=-98}}}
/* swarm2 (river) 2: the sluice gates. Each was built along the channel, not across it (two posts standing in the middle of the river
   with the beam lengthways between them), and the load-time merge froze all eight in place, so they stood in the gardens on day one
   as yellow bars on the path. Now each one spans the channel at its section line, posts on the two banks; the eight are two
   instanced draws that follow the river's state; and where the sections either side are at different stages the gate is shut: a
   steel leaf from the floor to the coping, so a dug section ends in a wall and a filled one has something holding its water in.
   A shut gate is solid. */
{const o={roughness:.6},steel=vinyl('#9aa3ab',o),dark=vinyl('#7d8891',o),yl=vinyl('#ffc83d',o),tmp=new THREE.Group(),tmp2=new THREE.Group();
 for(const x of[-RW-.3,RW+.3]){add(RBOX(.6,1.5,.6,.12),steel,tmp,[x,DECK+.65,0]);add(RBOX(.72,.14,.72,.05),dark,tmp,[x,DECK+.07,0])}
 add(RBOX(2*RW+1.2,.5,.5,.12),yl,tmp,[0,DECK+1.55,0]);
 for(const x of[-2.2,2.2]){add(RBOX(.5,.34,.62,.08),dark,tmp,[x,DECK+1.55,0]);add(CYL(.3,.3,.08,16),steel,tmp,[x,DECK+1.98,0]);add(CYL(.05,.05,.3,8),dark,tmp,[x,DECK+1.9,0])}
 const H=DECK-.02+2.02,W=2*RW-.06;add(new THREE.BoxGeometry(W,H,.16),steel,tmp2,[0,-2.02+H/2,0]);
 for(const y of[-1.55,-.75,.05])add(new THREE.BoxGeometry(W,.14,.3),dark,tmp2,[0,y,0]);for(const x of[-3,-1.5,0,1.5,3])add(new THREE.BoxGeometry(.12,H-.1,.24),dark,tmp2,[x,-2.02+H/2,0]);
 add(new THREE.BoxGeometry(W,.1,.28),yl,tmp2,[0,DECK-.07,0]);for(const x of[-2.2,2.2])add(CYL(.055,.055,1.36,8),dark,tmp2,[x,DECK+.64,0]);
 const mk=grp=>{for(const m of grp.children)if(m.geometry.index)m.geometry=m.geometry.toNonIndexed();const r=mergeMeshes(grp.children.slice(),true);r.gs.forEach(q=>q.dispose());const im=new THREE.InstancedMesh(r.M.geometry,r.M.material,SEGS);im.castShadow=true;im.receiveShadow=true;
  im.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,0,0),RR+RW+3);scene.add(im);return im};
 const frames=mk(tmp),leaves=mk(tmp2),MT=[],Z=new THREE.Matrix4().makeScale(0,0,0),cols=[],pcols=[];
 for(let i=0;i<SEGS;i++){const a=i/SEGS*TAU+SOFF,x=Math.cos(a)*RR,z=Math.sin(a)*RR;MT.push(new THREE.Matrix4().makeRotationY(-a).setPosition(x,0,z));
  const c=colBox(x,z,RW-.03,.14,-2.1,DECK-.02,-a);c._y=[c.y0,c.y1];c.y0=-99;c.y1=-98;cols.push(c);
  pcols.push([-1,1].map(sg=>colCyl(x+Math.cos(a)*sg*(RW+.3),z+Math.sin(a)*sg*(RW+.3),.36,DECK,DECK+1.4)))}
 /* the old gates were three loose pieces each; they come out of the scene, and the old show/hide is left with nothing to do */
 for(const q of ROPES.gates||[])for(const m of q.g.children.slice())q.g.remove(m);
 const gatesRefresh=()=>{let nf=0,nl=0;for(let i=0;i<SEGS;i++){const A=RSTG[(i+SEGS-1)%SEGS],B=RSTG[i],on=Math.max(A,B)>=1,shut=on&&A!==B,c=cols[i];
   frames.setMatrixAt(i,on?MT[i]:Z);leaves.setMatrixAt(i,shut?MT[i]:Z);if(on)nf++;if(shut)nl++;c.y0=shut?c._y[0]:-99;c.y1=shut?c._y[1]:-98;for(const q of pcols[i]){q.y0=on?DECK:-99;q.y1=on?DECK+1.4:-98}}
  frames.instanceMatrix.needsUpdate=true;leaves.instanceMatrix.needsUpdate=true;frames.visible=nf>0;leaves.visible=nl>0};
 /* the water's surface is cut at each section line. It was one ring whose corners were shared across the line, so where a full section
    met an empty one the surface sloped down through the gate for half a metre either side. Same number of triangles. */
 {const gs=[];for(let i=0;i<SEGS;i++)gs.push(new THREE.RingGeometry(RR-RW+.02,RR+RW-.02,45,6,-(SOFF+(i+1)*TAU/SEGS)+1e-4,TAU/SEGS-2e-4));
  const mg=mergeGeometries(gs,false);gs.forEach(q=>q.dispose());if(mg){river.geometry.dispose();river.geometry=mg}}
 gatesRefresh();{const _rr=riverRefresh;riverRefresh=function(){_rr();gatesRefresh()};window.__bww.riverRefresh=riverRefresh}
 window.__bww.RIVX={frames,leaves,cols,pcols}}
/* swarm2 (river) 3: the eight gardens were one garden eight times. Each section keeps its beds, but is planted in its own three
   colours (same six flower colours the build already has), so the walk round the ring changes as you go. */
{const FC=['#ff5fa2','#ffd23d','#ffffff','#ef4b4b','#b87aff','#ff9a3a'].map(c=>new THREE.Color(c)),PAL=[[0,2,4],[1,5,2],[3,2,1],[4,0,2],[5,1,3],[0,3,2],[1,4,2],[5,0,2]],M=new THREE.Matrix4();
 for(const q of RIV.secs){const h=q.g.children.find(m=>m.isInstancedMesh&&m.instanceColor&&m.geometry.type==='SphereGeometry'&&Math.abs(m.geometry.parameters.radius-.1)<1e-6);if(!h)continue;
  const pal=PAL[q.i%PAL.length];for(let k=0;k<h.count;k++){h.getMatrixAt(k,M);const x=M.elements[12],z=M.elements[14],r=Math.hypot(x,z),a=Math.atan2(z,x),d=Math.floor(((a%TAU)+TAU)%TAU*r/2.4+(r>RR?3:-3));h.setColorAt(k,FC[pal[((d%3)+3)%3]])}
  h.instanceColor.needsUpdate=true}}
/* swarm2 (river) 4: four of the pool deck's umbrella sets stood 2.4 m from a section's stake (sections 0, 2, 4 and 6), so the DIG HERE
   sign sat under the canopy. Those four move about 11 m along the deck, clear of the stake, the dirt pile and the arch; the
   canopy's bounce pad goes with them. */
{const V=new THREE.Vector3();for(const q of RIV.secs){const sa=Math.atan2(q.sz,q.sx);
  const g=world.children.find(o=>o.isGroup&&Math.abs(o.position.y-DECK)<1e-6&&Math.abs(Math.hypot(o.position.x,o.position.z)-(RR-RW-2.6))<.05&&Math.hypot(o.position.x-q.sx,o.position.z-q.sz)<4);if(!g)continue;
  g.updateMatrixWorld(true);V.set(0,0,-1).applyMatrix4(g.matrixWorld);const c=COLS.find(k=>k.k==='cyl'&&k.bounce&&Math.hypot(k.x-V.x,k.z-V.z)<.05);
  const a0=Math.atan2(g.position.z,g.position.x),r=RR-RW-2.6;let a=null;for(const d of[11,13,15,-11,-13]){const t=a0+d*Math.PI/180,x=Math.cos(t)*r,z=Math.sin(t)*r;if(spotFree(x,z)&&roadD(x,z)>6&&Math.abs(((t-.74+Math.PI)%TAU+TAU)%TAU-Math.PI)*RR>6){a=t;break}}
  if(a===null)continue;g.position.set(Math.cos(a)*r,DECK,Math.sin(a)*r);g.rotation.y=-a;g.updateMatrixWorld(true);if(c){V.set(0,0,-1).applyMatrix4(g.matrixWorld);c.x=V.x;c.z=V.z}}}
