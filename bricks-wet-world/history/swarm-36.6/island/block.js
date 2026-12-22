/* 36.6 (island): the island's finishing pass. Hills: a kerbed walk with log steps up to Mort's Wheel and to the Lantern, proper bearings
   for both, meadow instead of mowing stripes. Buildings: sides and backs get pilasters, a string course and upper windows. The climbing
   blocks are banded crates, the Brickland pipes have flanges and grates, the jetties and the beach have their gear, and the water moves.
   Kinds of things the town already has; where they stand and how they look is mine (flagged in the 36.6 report). Lettering is canon.
   The scenery is made just before the load-time merge (hooked on simplifyWorld), after everything else stands, so nothing later is
   placed against it and nearly all of it folds into meshes that are drawn anyway. */
{const I6=window.__I6={n:{},log:[]},V3=THREE.Vector3,UP=new V3(0,1,0),SX=LITE?.5:1;let sd=36661;const R=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646},rr=(a,b)=>a+(b-a)*R();
 const cnt=k=>{I6.n[k]=(I6.n[k]||0)+1},RM={},M=c=>{if(!RM[c]){RM[c]=vinyl(c,{roughness:.7});RM[c].userData.i6=c}return RM[c]},BX=(w,h,d)=>new THREE.BoxGeometry(w,h,d),RB=(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,1,r),/* one bevel, smooth-shaded: a third of the triangles */ pol=(d,r)=>[Math.cos(d*Math.PI/180)*r,Math.sin(d*Math.PI/180)*r];
 const KM=HL3.K[0],KL=HL3.K[1],hp=(k,a,t)=>[k.nx+k.ux*a-k.uz*t,k.nz+k.uz*a+k.ux*t];   /* a out to sea, t along the shore, from the hill's top */
 const rod=(p,a,b,r,m,s=8,r2=r)=>{const A=new V3(...a),d=new V3(...b).sub(A),L=d.length(),q=add(CYL(r2,r,L,s),m,p,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]);q.quaternion.setFromUnitVectors(UP,d.multiplyScalar(1/L));return q};
 const at=(x,z,ry=0,dy=0)=>{const g=new THREE.Group();g.position.set(x,terrainH(x,z)+dy,z);g.rotation.y=ry;world.add(g);return g};
 /* what is already somewhere: nothing new goes on it */
 let TK=null,NC=[];const taken=()=>{TK=[];const tk=(L,r,f)=>{for(const o of L||[]){const q=f?f(o):o;if(q&&isFinite(q.x)&&isFinite(q.z)&&Math.hypot(q.x,q.z)<130)TK.push([q.x,q.z,r])}};
  tk(TOWN,1.1);tk(CHARS,1.1);tk(CASH.filter(c=>c.oy-terrainH(c.ox,c.oz)<3),.7,c=>({x:c.ox,z:c.oz}));tk(SIGNS,.8);tk(JT.list,.9);tk(PARTS,1);tk(XT.crates,1.1);tk(XT.fly,.8);tk(SPAWNS,.8);tk(MANH,1.2);tk(JETS,1.8);try{tk(IR.list,.9)}catch(e){/* the reports are laid out later than the trees */}tk(POUNDS,1.4);tk(DET.pc,.9);
  tk(JOBS,2.2,j=>({x:j.door[0],z:j.door[2]}));NC=COLS.filter(c=>!c.floorOnly&&c.y1>-50&&Math.abs(c.x)<130&&Math.abs(c.z)<130)};
 const free=(x,z,r,road=4.95)=>roadD(x,z)>road+r&&!inChannel(x,z,r)&&!TK.some(t=>Math.hypot(t[0]-x,t[1]-z)<t[2]+r)&&!NC.some(c=>Math.abs(c.x-x)<12&&Math.abs(c.z-z)<12&&over(c,x,z,r)&&c.y0<terrainH(x,z)+1.5&&c.y1>terrainH(x,z)+.05);

 /* ---- trees on the two hills, now, so they join the town's trees (they shake, they never hold a bill) ---- */
 {const tk=TREES[0].g.children[0].material,LF=[];for(const t of TREES){for(const m of t.g.children)if(m.geometry.type==='SphereGeometry'&&!LF.includes(m.material))LF.push(m.material);if(LF.length>2)break}
  taken();let n=0;for(const[k,a,t,s]of[[KM,-19,-9,1.1],[KM,-11,-17,1],[KM,-17,19.5,1.15],[KM,-7,20,.95],[KM,8,-15,1.05],[KL,-17,10.5,1.1],[KL,-7,16,1],[KL,-15,-12.5,1.05],[KL,7,-13.5,.95]]){
   let[x,z]=hp(k,a,t);for(let q=0;q<4&&((Math.round(x*7)+Math.round(z*13))%5+5)%5===0;q++)x+=.15;if(!free(x,z,1.2)){I6.log.push('tree '+x.toFixed(1)+','+z.toFixed(1));continue}
   const b=terrainH(x,z)-.2,g=new THREE.Group();g.position.set(x,b,z);g.rotation.y=n*2.4;world.add(g);add(CYL(.25*s,.35*s,3*s,10),tk,g,[0,1.5*s,0]);const l=LF[n%LF.length];
   add(SPH(1.6*s,16,12),l,g,[0,3.6*s,0]);add(SPH(1.2*s,14,10),l,g,[.8*s,4.2*s,.3*s]);add(SPH(1.1*s,14,10),l,g,[-.7*s,4.1*s,-.4*s]);TREES.push({g,c:colCyl(x,z,.4*s,b,b+3*s,{tree:1})});n++;cnt('tree')}}

 /* ---- the ground's paint: the hills are meadow, not lawn; the sand gets wet near the sea, has shells, and the sea laps at it ---- */
 {const e=HL3.K.map(k=>`q6=p-vec2(${F(k.nx)},${F(k.nz)});a6=dot(q6,vec2(${F(k.ux)},${F(k.uz)}));t6=(q6.y*${F(k.ux)}-q6.x*${F(k.uz)})/${F(k.Rt)};a6/=a6<0.?${F(k.Rin)}:${F(k.Rout)};hm=max(hm,1.-smoothstep(.8,1.,sqrt(a6*a6+t6*t6)+.16*(vnoise(p*.45)-.5)));`).join('\n');
  const RP=[['vec3 groundCol(vec3 w,out float rough){','uniform float i6t;\nvec3 groundCol(vec3 w,out float rough){'],
   ['tri=abs(fract(sv)-.5)*2.,stripe=smoothstep(.5-px*.4,.5+px*.4,tri);',`tri=abs(fract(sv)-.5)*2.,stripe=smoothstep(.5-px*.4,.5+px*.4,tri),hm=0.;
 if(r>75.){vec2 q6;float a6,t6;${e}stripe=mix(stripe,smoothstep(.3,.7,vnoise(p*.16)*.6+vnoise(p*.5)*.4),hm);}`],
   ['/* the beach */',`if(hm>0.){c=mix(c,c*vec3(1.16,.98,.72),hm*.55*smoothstep(.35,.75,vnoise(p*.3+9.)));if(far<1.){vec2 i6=floor(p*1.7);float h6=hash(i6);
  if(h6>.78){vec2 f6=fract(p*1.7)-.5-vec2(hash(i6+3.)-.5,hash(i6+7.)-.5)*.6;c=mix(c,h6>.93?${GL('#ffffff')}:h6>.85?${GL('#ffe27a')}:${GL('#ff9ac4')},(1.-smoothstep(.07,.07+px*1.7+.02,length(f6)))*hm*(1.-far));}}}
 /* the beach */`],
   /* the sand starts 1.7 m further in, so the beach is wide enough to stand on */
   [`rIsl(p)>${F(ISL-11)}`,`rIsl(p)>${F(ISL-13)}`],[`smoothstep(${F(ISL-9.5)},${F(ISL-7.5)},rIsl(p)+`,`smoothstep(${F(ISL-11.2)},${F(ISL-9.2)},rIsl(p)+`],
   [`sc=mix(sc,${GL('#49a9c4')}`,`if(r<150.){sc*=vec3(.95,.88,.74);sc*=1.-.24*smoothstep(.95,.55,w.y+(vnoise(p*.7)-.5)*.3);
  if(far<1.){vec2 i6=floor(p*1.3);float h6=hash(i6+11.);if(h6>.9){vec2 f6=fract(p*1.3)-.5-vec2(hash(i6+3.)-.5,hash(i6+7.)-.5)*.5;f6.y*=1.5;sc=mix(sc,h6>.96?${GL('#ffc2b0')}:${GL('#fff6e4')},(1.-smoothstep(.07,.09+px,length(f6)))*(1.-far));}}
  float lv=.26+.14*sin(i6t*.8+vnoise(p*.13)*9.)+.03*(vnoise(p*1.6)-.5);sc=mix(sc,${GL('#8fe3e6')},(1.-smoothstep(lv-.03,lv,w.y))*.75);sc=mix(sc,vec3(1.),smoothstep(lv-.11,lv-.02,w.y)*(1.-smoothstep(lv,lv+.02+px*.3,w.y))*.95);}
 sc=mix(sc,${GL('#49a9c4')}`]];
  for(const m of new Set((GROUNDT||[]).filter(q=>q.userData.tc&&q.userData.tc.z>-150&&!q.isInstancedMesh).map(q=>q.material))){const k0=String(m.customProgramCacheKey());if(!k0.startsWith('paint|groundCol'))continue;const ob=m.onBeforeCompile;
   m.onBeforeCompile=(sh,r)=>{ob(sh,r);sh.uniforms.i6t=waterU.t;for(const[a,b]of RP){if(sh.fragmentShader.split(a).length!==2)I6.log.push('paint '+a.slice(0,30));sh.fragmentShader=sh.fragmentShader.replace(a,()=>b)}};
   m.customProgramCacheKey=()=>k0+'|i6';m.needsUpdate=true;cnt('paint')}
  /* the lake was one flat blue: paler over the shallows, with slow ripples */
  const wm=LAKEEV.water&&LAKEEV.water.material;if(wm){wm.onBeforeCompile=sh=>{sh.uniforms.i6t=waterU.t;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vL6;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL6=position.xz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vL6;uniform float i6t;').replace('#include <color_fragment>',`#include <color_fragment>
{float r6=length(vL6);diffuseColor.rgb=mix(diffuseColor.rgb,${GL('#58c8d8')},smoothstep(5.5,13.5,r6)*.62);vec2 p6=vL6*1.7;float v6=0.;for(int i=0;i<3;i++){p6=vec2(p6.x+sin(p6.y*1.1+i6t*.55),p6.y+sin(p6.x*.9-i6t*.4));v6+=sin(p6.x)*sin(p6.y);}
 diffuseColor.rgb+=smoothstep(1.3,2.5,v6)*.13+smoothstep(.2,1.4,v6)*.035;}`)};wm.customProgramCacheKey=()=>'lake6';wm.needsUpdate=true}}

 const cream=M('#fbf8f0'),stone=M('#cfc8b8'),stoneD=M('#b8b2a6'),grey=M('#b8bcc2'),iron=M('#2b3a44'),wood=M('#9a6a3e'),woodD=M('#6e4424'),red=M('#ef4b4b'),yel=M('#ffc83d'),leaf=M('#3f8a3a'),hedge=M('#2f8a3a'),bushM=M('#2f9c24'),teal=M('#13a3ad'),dark=M('#1c2a33'),steel=M('#9aa3ab');
 const FLM=['#ff5fa2','#ffd23d','#ffffff','#b46cff','#ff7a3d'];

 const PV=[],PU=[],KP=[],WK=[],DS=[];   /* paving, kerbs, and where the walks and rounds are */
 const quad=(a,b,c,d,f)=>{for(const q of[a,b,c,a,c,d]){PV.push(q[0],terrainH(q[0],q[1])+.05,q[1]);const u=f?f(q):[q[0]/2,q[1]/2];PU.push(u[0],u[1])}};
 const kerb=(ax,az,bx,bz,ox,oz,qx=ox,qz=oz)=>{/* a low kerb stone from a to b; ox,oz (and qx,qz at b) point away from the paving */const w=.2,y=(x,z)=>terrainH(x,z),A=[ax,az],B=[bx,bz],C=[bx+qx*w,bz+qz*w],D=[ax+ox*w,az+oz*w],h=.13;
  const P3=(p,t)=>[p[0],y(p[0],p[1])+t,p[1]],tri=(p,q,r)=>KP.push(...p,...q,...r),face=(p,q,r,s)=>{tri(p,q,r);tri(p,r,s)};
  face(P3(A,h),P3(D,h),P3(C,h),P3(B,h));face(P3(D,h),P3(D,-.12),P3(C,-.12),P3(C,h));face(P3(A,-.02),P3(A,h),P3(B,h),P3(B,-.02))};
 const walk=(ctrl,w)=>{const cv=new THREE.CatmullRomCurve3(ctrl.map(([x,z])=>new V3(x,0,z)),false,'centripetal'),L=cv.getLength(),n=Math.ceil(L/.8),S=[];
  for(let i=0;i<=n;i++){const p=cv.getPointAt(i/n),t=cv.getTangentAt(i/n);S.push([p.x,p.z,-t.z,t.x,L*i/n,t.x,t.z])}
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){const v0=-w/2+j*w/2,v1=v0+w/2,p=(s,v)=>[s[0]+s[2]*v,s[1]+s[3]*v,s[4]/2,v/2+.5];if([p(S[i],v0),p(S[i],v1),p(S[i+1],v1),p(S[i+1],v0)].every(q=>DS.some(d=>Math.hypot(q[0]-d[0],q[1]-d[1])<d[2]-.02)))continue;quad(p(S[i],v0),p(S[i],v1),p(S[i+1],v1),p(S[i+1],v0),q=>[q[2],q[3]])}
  /* log steps where it climbs */
  for(let q=.9,l=-9;q<L;q+=.35){if(q-l<1.15)continue;const s=S[Math.min(n,Math.round(q/L*n))],g=(terrainH(s[0]+s[5]*.5,s[1]+s[6]*.5)-terrainH(s[0]-s[5]*.5,s[1]-s[6]*.5));if(Math.abs(g)<.16)continue;l=q;const hw=w/2,yl=terrainH(s[0]-s[2]*hw,s[1]-s[3]*hw),yr=terrainH(s[0]+s[2]*hw,s[1]+s[3]*hw),q6=add(BX(w-.06,.2,.26),wood,world,[s[0],(yl+yr)/2+.06,s[1]]),X=new V3(s[2]*w,yr-yl,s[3]*w).normalize(),Z=new V3().crossVectors(X,UP).normalize();q6.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,new V3().crossVectors(Z,X),Z));cnt('step')}
  WK.push([S,w]);return S};
 const disc=(cx,cz,R0)=>{const nr=Math.max(1,Math.ceil(R0/1.1)),ns=Math.max(16,Math.ceil(R0*7));for(let i=0;i<nr;i++){const a=i/nr*R0,b=(i+1)/nr*R0;for(let j=0;j<ns;j++){const t0=j/ns*TAU,t1=(j+1)/ns*TAU;
   quad([cx+Math.cos(t0)*a,cz+Math.sin(t0)*a],[cx+Math.cos(t1)*a,cz+Math.sin(t1)*a],[cx+Math.cos(t1)*b,cz+Math.sin(t1)*b],[cx+Math.cos(t0)*b,cz+Math.sin(t0)*b])}}DS.push([cx,cz,R0,ns])};
 const onPave=(x,z,p=0)=>DS.some(d=>Math.hypot(x-d[0],z-d[1])<d[2]+p)||WK.some(([S,w])=>S.some(s=>Math.hypot(s[0]-x,s[1]-z)<w/2+p));
 const kerbs=()=>{/* f(q): the point q of the way along, and its outward side. Where a kerb runs into a round or another walk it is cut to the join */
  const run=(f,skip)=>{const A=f(0),B=f(1),k=skip(f(.5)[0],f(.5)[1]),n=skip(A[0],A[1])===k&&skip(B[0],B[1])===k?1:6;for(let i=0;i<n;i++){const a=f(i/n),b=f((i+1)/n),m=f((i+.5)/n);if(!skip(m[0],m[1]))kerb(...a.slice(0,2),...b.slice(0,2),a[2],a[3],b[2],b[3])}};
  for(const W of WK){const[S,w]=W;for(const sg of[-1,1])for(let i=0;i<S.length-1;i++){const a=sg>0?S[i]:S[i+1],b=sg>0?S[i+1]:S[i],o=w/2;
   run(q=>{const X=(a[2]+(b[2]-a[2])*q)*sg,Z=(a[3]+(b[3]-a[3])*q)*sg;return[a[0]+(b[0]-a[0])*q+X*o,a[1]+(b[1]-a[1])*q+Z*o,X,Z]},(x,z)=>DS.some(d=>Math.hypot(x-d[0],z-d[1])<d[2])||WK.some(V=>V!==W&&V[0].some(s=>Math.hypot(s[0]-x,s[1]-z)<V[1]/2))||roadD(x,z)<4.8)}}
  for(const d of DS)for(let j=0;j<d[3];j++){const t0=j/d[3]*TAU,t1=(j+1)/d[3]*TAU;run(q=>{const t=t1+(t0-t1)*q,c=Math.cos(t),s=Math.sin(t);return[d[0]+c*d[2],d[1]+s*d[2],c,s]},(x,z)=>WK.some(V=>V[0].some((s,i)=>{const n=V[0][i+1]||s,h=[(s[0]+n[0])/2,(s[1]+n[1])/2];return Math.hypot(s[0]-x,s[1]-z)<V[1]/2||Math.hypot(h[0]-x,h[1]-z)<V[1]/2}))||DS.some(e=>e!==d&&Math.hypot(x-e[0],z-e[1])<e[2]))}};
 const bench=(x,z,ry,force)=>{if(!force&&!free(x,z,1)){I6.log.push('bench '+x.toFixed(1)+','+z.toFixed(1));return}const g=at(x,z,ry);for(const k of[-.13,.07])add(BX(1.9,.07,.17),wood,g,[0,.46,k]);add(BX(1.9,.07,.17),wood,g,[0,.46,-.33]);for(const y of[.72,.92])add(BX(1.9,.12,.05),wood,g,[0,y,-.44]);
  for(const s of[-.82,.82]){add(BX(.07,.6,.5),iron,g,[s,.16,-.13]);add(BX(.07,.62,.06),iron,g,[s,.68,-.45],[-.1,0,0])}colBox(x,z,1,.32,g.position.y,g.position.y+.5,ry);cnt('bench')};
 const gatePost=(x,z,ball)=>{if(!free(x,z,.35,4.6)){I6.log.push('post '+x.toFixed(1)+','+z.toFixed(1));return}const y=terrainH(x,z);add(RB(.62,1.5,.62,.08),stone,world,[x,y+.55,z]);add(RB(.8,.16,.8,.05),cream,world,[x,y+1.36,z]);add(SPH(.26,12,9),ball,world,[x,y+1.66,z]);colBox(x,z,.31,.31,y,y+1.44)};

 /* ---- MORT'S HILL ---- */
 function mortHill(){const k=KM,Wg=new THREE.Group();Wg.position.set(WHEEL.x,WHEEL.b,WHEEL.z);Wg.rotation.y=WHEEL.ry;world.add(Wg);
  disc(WHEEL.x,WHEEL.z,4.7);const[qx,qz]=hp(k,0,9.4);disc(qx,qz,2.7);
  const S=walk([[-28.3,9],[-23,12.6],[-15,14.6],[-8,12.8],[-3,10.4],[0,9.4]].map(([a,t])=>hp(k,a,t)),2.2);walk([[-1.2,8.3],[-2.4,6.8],[-2.35,5],[-1.9,3.4]].map(([a,t])=>hp(k,a,t)),1.7);
  {const s=S[1];for(const sg of[-1,1])gatePost(s[0]+s[2]*1.65*sg+s[5]*.2,s[1]+s[3]*1.65*sg+s[6]*.2,yel)}
  /* the Wheel stood on two bare poles: footings, raking struts and ties, a cap on the axle */
  const br=M('#4a2c1a'),gy=(x,z)=>{const[a,,b]=toWorld(Wg,x,0,z);return terrainH(a,b)-WHEEL.b};
  for(const s of[-1,1]){for(const x of[-3.9,0,3.9]){const z=s*(x?2.95:1.02),y=gy(x,z);add(RB(x?1.3:1.5,.9,x?1.3:1.1,.1),stone,Wg,[x,y+.02,z]);add(RB(x?.9:1.1,.14,x?.9:.9,.04),iron,Wg,[x,y+.52,z]);const[wx,,wz]=toWorld(Wg,x,0,z);colBox(wx,wz,.65,.6,WHEEL.b+y-.4,WHEEL.b+y+.47,WHEEL.ry);
     if(x){rod(Wg,[x,y+.5,z],[Math.sign(x)*.12,10.9,s*2.42],.26,br,10,.2);colCyl(wx,wz,.32,WHEEL.b+y,WHEEL.b+y+3)}}
   for(const y of[3.6,7.2]){const f=1-(y-.5)/10.4,x=3.9*f,z=s*(2.95-.53*(1-f));rod(Wg,[-x,y,z],[x,y,z],.13,br,8)}
   add(CYL(.62,.62,.5,20),yel,Wg,[0,11,s*2.6],[Math.PI/2,0,0]);add(CYL(.3,.3,.62,12),br,Wg,[0,11,s*2.6],[Math.PI/2,0,0])}
  /* canon: "The wheel has eight wedges and three of them say MORT." It turns with the rim. One draw. */
  {const L=['MORT','A MINUTE','MORT','A TAX','NOTHING (YET)','MORT','A SOUL CONTRACT','TWO CANS'],/* the other five: LORE.md, "Mort's Wheel" */t=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#4a2c1a';c.fillRect(0,0,w,h);c.translate(128,128);c.textAlign='center';c.textBaseline='middle';
     for(let i=0;i<8;i++){const a=i*TAU/8,mo=L[i]==='MORT';c.fillStyle=mo?'#6a58a8':i%2?'#ffc83d':'#fbf3d8';c.beginPath();c.moveTo(0,0);c.arc(0,0,122,a-TAU/16,a+TAU/16);c.closePath();c.fill();c.strokeStyle='#4a2c1a';c.lineWidth=3;c.stroke();
      c.save();c.rotate(a);c.fillStyle=mo?'#ffe9a8':'#4a2c1a';const wd=L[i].split(' ');if(mo){c.font='900 24px Nunito,sans-serif';c.fillText('MORT',82,1)}else{const ln=wd.length>2?[wd[0]+' '+wd[1],wd[2]]:wd[0]==='NOTHING'?wd:[L[i]];c.font='900 '+(ln.length>1?14:15)+'px Nunito,sans-serif';ln.forEach((q,j)=>c.fillText(q,84,1+(j-(ln.length-1)/2)*15))}c.restore()}});
   const f1=new THREE.CircleGeometry(2.55,40),f2=f1.clone();f1.translate(0,0,1.36);f2.rotateY(Math.PI);f2.translate(0,0,-1.36);const dr=new THREE.CylinderGeometry(2.62,2.62,2.7,32,1,true);dr.rotateX(Math.PI/2);{const u=dr.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.01,.01)}
   const m=new THREE.Mesh(mergeGeometries([f1,f2,dr],false),new THREE.MeshStandardMaterial({map:t,roughness:.6}));m.castShadow=true;m.userData.fzNo=1;WHEEL.rim.add(m)}
  /* the line for the ride: gold posts and a red rope from the ticket stand to the platform, both sides of the way in */
  {const post=(x,z)=>{const y=terrainH(x,z)+.05;add(CYL(.05,.05,1,8),yel,world,[x,y+.5,z]);add(CYL(.18,.22,.07,12),yel,world,[x,y+.04,z]);add(SPH(.09,8,6),yel,world,[x,y+1.05,z]);return[x,y+.9,z]};
   for(const pts of[[[-2.9,8.5],[-3.75,6.7],[-3.7,4.8]]]){let p=null;for(const[a,t]of pts){const q=post(...hp(k,a,t));if(p){const m=[(p[0]+q[0])/2,(p[1]+q[1])/2-.16,(p[2]+q[2])/2];rod(world,p,m,.035,red,6);rod(world,m,q,.035,red,6)}p=q}}}
  for(const[a,t]of[[3.6,11.4],[2.9,-6.4]]){const[x,z]=hp(k,a,t);bench(x,z,Math.atan2(k.ux,k.uz))}}

 /* ---- LANTERN HILL ---- */
 function lanHill(){const k=KL;disc(LANTERN.x,LANTERN.z,4.3);
  const S=walk([[-23.4,.6],[-19,-2.4],[-13,-3.2],[-8,-1],[-4,.2]].map(([a,t])=>hp(k,a,t)),2.2);{const s=S[1];for(const sg of[-1,1])gatePost(s[0]+s[2]*1.65*sg+s[5]*.2,s[1]+s[3]*1.65*sg+s[6]*.2,cream)}
  /* a rail round the sea side */
  {const p=[];for(let i=0;i<=9;i++){const a=(-64+i*128/9)*Math.PI/180,[x,z]=hp(k,Math.cos(a)*5.6,Math.sin(a)*5.6);p.push([x,terrainH(x,z),z,free(x,z,.12)])}
   for(let i=0;i<p.length;i++){const q=p[i];if(!q[3])continue;add(CYL(.06,.07,1.15,8),iron,world,[q[0],q[1]+.52,q[2]]);add(SPH(.1,8,6),iron,world,[q[0],q[1]+1.13,q[2]]);const n=p[i+1];if(n&&n[3])for(const y of[.55,1])rod(world,[q[0],q[1]+y,q[2]],[n[0],n[1]+y,n[2]],.04,steel,6)}}
  for(const t of[-2.6,2.6]){const[x,z]=hp(k,3.1,t);bench(x,z,Math.atan2(k.ux,k.uz))}
  /* the Lantern's foot, and the data centre's cable run from the hatch in the hillside up to it */
  {const g=at(LANTERN.x,LANTERN.z,facing(LANTERN.x,LANTERN.z)),y=LANTERN.b-g.position.y;add(CYL(.55,.8,.5,8),iron,g,[0,y+.72,0]);add(CYL(.3,.5,.4,8),iron,g,[0,y+1.12,0]);add(CYL(.26,.26,.14,10),iron,g,[0,y+3.1,0]);for(let i=0;i<4;i++){const a=i*TAU/4+TAU/8;add(CYL(.1,.1,.09,6),steel,g,[Math.cos(a)*1.25,y+.52,Math.sin(a)*1.25])}
   const[hx,hz]=LANTERN.hatch,dx=LANTERN.x-hx,dz=LANTERN.z-hz,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;for(const[o,c]of[[-.2,'#58d8b0'],[.05,'#2b3a44'],[.28,'#7048b8']]){let p=null;for(let t=.9;t<=L-1.3+.01;t+=(L-2.2)/5){const x=hx+ux*t-uz*o,z=hz+uz*t+ux*o,q=[x,terrainH(x,z)+.1,z];if(p)rod(world,p,q,.09,M(c),7);p=q}}
   for(const f of[.35,.65]){const t=L*f,x=hx+ux*t,z=hz+uz*t;add(BX(.95,.16,.22),steel,world,[x,terrainH(x,z)+.17,z],[0,Math.atan2(ux,uz),0])}}}

 /* ---- building backs and sides: pilasters, a string course, upper windows, a clipped hedge along the foot ---- */
 const win=(g,x,y,z,ry,w,h)=>{const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry;g.add(q);FLAT.add(q);add(RB(w+.28,h+.28,.12,.05),cream,q);add(BX(w,h,.1),GLASS,q,[0,0,.04]);add(BX(.06,h,.06),cream,q,[0,0,.09]);add(BX(w,.06,.06),cream,q,[0,.08,.09]);add(BX(w+.44,.12,.3),cream,q,[0,-h/2-.14,.1])};
 const FLAT=new Set();
 function dress(B,o){const g=B.g,W=B.W,D=B.D,H=B.H,pc=M(o.pil),y0=.7,y1=H-.13,ph=y1-y0,face=(s,back)=>{const L=back?W:D,ry=back?Math.PI:s*Math.PI/2,off=back?D/2:W/2,f=new THREE.Group();f.rotation.y=ry;g.add(f);FLAT.add(f);/* in f: x along the wall, z out of it */
   const P0=back?o.bp:o.sp;for(const x of P0){add(BX(.52,ph,.2),pc,f,[x,y0+ph/2,off+.04]);add(BX(.68,.3,.3),pc,f,[x,y0+.12,off+.05]);add(BX(.68,.24,.3),pc,f,[x,y1-.12,off+.05])}
   add(BX(L-.1,.2,.14),pc,f,[0,o.band,off+.03]);for(const x of(back?o.bw:o.sw))win(f,x,o.up,off+.02,0,1.3,o.uh||1.15);for(const x of(back&&o.bl||[]))win(f,x,2.05,off+.02,0,1.42,1.27);
   for(const[a,b]of(back?o.bh:o.sh&&o.sh[s])||[]){const n=Math.max(1,Math.round((b-a)/1.7)),l=(b-a)/n,ys=[];for(let i=0;i<n;i++){const x=a+(i+.5)*l,[wx,,wz]=toWorld(g,...(back?[-x,0,-off-.62]:[s*(off+.62),0,-s*x]));ys.push(roadD(wx,wz)<5.15||TK.some(t=>Math.hypot(t[0]-wx,t[1]-wz)<t[2]+.3)?null:terrainH(wx,wz)-g.position.y)}
     /* one long clipped hedge, leaning with the ground; a piece on its own is left out */
     for(let i=0;i<n;i++){if(ys[i]===null||ys[i-1]==null&&ys[i+1]==null)continue;const yl=ys[i-1]??ys[i],yr=ys[i+1]??ys[i],sl=(yr-yl)/(l*((ys[i-1]!=null)+(ys[i+1]!=null)));add(RB(l*Math.hypot(1,sl)+.22,.95,.74,.2),hedge,f,[a+(i+.5)*l,ys[i]+.4,off+.62],[0,0,Math.atan(sl)]);cnt('hedge')}}
   return f};
  for(const s of o.s||[-1,1])face(s,false);return o.back===false?null:face(0,true)}
 function buildings(){const find=(x,z)=>BLDS.find(b=>Math.hypot(b.g.position.x-x,b.g.position.z-z)<.2),q=g=>BLDS.find(b=>b.g===g);
  const C=q(COURT.g),HA=q(HALL.g),CH=q(CHURCH.g);
  if(C){const f=dress(C,{pil:'#fbf8f0',sp:[-3.7,-.95,1.75,3.7],bp:[-4.7,-1.55,1.55,4.7],band:3.2,up:4.36,sw:[-2.3,.35],bw:[-3.1,3.1],bl:[-3.1,3.1],bh:[[-4.8,-1.7],[1.7,4.8]],sh:{'-1':[[-3.8,3.6]],'1':[[-3.6,3.8]]}});
   /* the scales, in relief, on the back wall */
   {const b=M('#c8a24a'),z=4.12;add(CYL(1.15,1.15,.12,28),M('#e6dcc6'),f,[0,3.9,z],[Math.PI/2,0,0]);add(new THREE.TorusGeometry(1.15,.09,6,28),pilM(),f,[0,3.9,z+.06]);add(BX(.09,1.3,.08),b,f,[0,3.85,z+.12]);add(BX(1.3,.09,.08),b,f,[0,4.35,z+.12]);add(BX(.6,.1,.1),b,f,[0,3.2,z+.12]);add(SPH(.1,8,6),b,f,[0,4.52,z+.12]);
    for(const s of[-1,1]){for(const e of[-.18,.18])rod(f,[s*.6,4.33,z+.12],[s*.6+e,3.72,z+.12],.018,b,4);add(CYL(.27,.13,.13,12),b,f,[s*.6,3.68,z+.14],[0,0,0],[1,1,.55])}}}
  if(C){const g=C.g;for(const s of[-1,1])rod(g,[s*5.05,5.72,5.78],[0,7.5,5.78],.13,cream,6);for(let x=-4.5;x<=4.51;x+=.5)add(BX(.24,.17,.16),cream,g,[x,5.18,5.62]);add(BX(9.2,.1,.2),stone,g,[0,5.31,5.62])}
  if(HA){dress(HA,{pil:'#fbf8f0',sp:[-4.7,-2.15,.45,3.05,4.7],bp:[-7.7,-2.4,2.4,7.7],band:3.45,up:5.15,uh:1.3,sw:[-3.4,-.8,1.8],bw:[-6.2,0,6.2]});
   /* the seven columns get their feet and heads, and the name goes on the beam in front, where the columns don't cut it */
   for(let x=-6;x<=6;x+=2.4){add(RB(1.05,.26,1.05,.05),cream,HA.g,[x,.13+.95,5.7]);add(RB(1.02,.24,1.02,.05),cream,HA.g,[x,6.28,5.7]);add(CYL(.47,.42,.16,16),cream,HA.g,[x,6.08,5.7])}}
  if(CH){const f=dress(CH,{pil:'#e8ddc8',sp:[-5.2,-2.6,0,2.6,5.2],bp:[-3.7,3.7],band:3.3,up:4.5,sw:[],bw:[],bh:[[-3.6,3.6]],sh:{'-1':[[-5,4.6]]}});
   /* tall coloured lights down both sides and a round one in the back wall */
   const col=['#e8504a','#f2b632','#3a7bd5','#3aa66a','#8a5ad0'],lite=(g,s,z,i)=>{const p=new THREE.Group();p.position.set(s*4.02,4.55,z);p.rotation.y=s*Math.PI/2;g.add(p);FLAT.add(p);add(RB(.98,1.5,.12,.05),cream,p,[0,-.05,0]);add(CYL(.49,.49,.12,16),cream,p,[0,.7,0],[Math.PI/2,0,0]);
     for(let r=0;r<3;r++)for(const c of[0,1])add(BX(.32,.4,.05),M(col[(i+r*2+c)%5]),p,[-.18+c*.36,-.5+r*.46,.07]);add(CYL(.3,.3,.05,14),M(col[(i+3)%5]),p,[0,.78,.07],[Math.PI/2,0,0])};
   let i=0;for(const s of[-1,1])for(const z of[-3.9,-1.3,1.3,3.9])lite(CH.g,s,z,i++);
   const z=5.55;add(CYL(1.3,1.3,.1,28),cream,f,[0,4.2,z],[Math.PI/2,0,0]);add(CYL(1.08,1.08,.12,24),M('#3a4a8a'),f,[0,4.2,z+.02],[Math.PI/2,0,0]);for(let j=0;j<8;j++){const a=j*TAU/8;add(CYL(.24,.24,.14,10),M(col[j%5]),f,[Math.cos(a)*.74,4.2+Math.sin(a)*.74,z+.03],[Math.PI/2,0,0])}add(CYL(.34,.34,.16,14),yel,f,[0,4.2,z+.03],[Math.PI/2,0,0])}
  /* Drain Daddies: the shop side the road sees, and the back */
  const DD=BLDS.filter(b=>b.sign==='DRAIN DADDIES').find(b=>Math.hypot(b.g.position.x-BL.x+5,b.g.position.z-BL.z+7)<1);
  if(DD){const g=DD.g,W=DD.W/2,D=DD.D/2,H=DD.H;for(const x of[-W,W])for(const z of[-D,D])add(RB(.3,H-.83,.3,.04),teal,g,[x*.99,(H-.83)/2+.7,z*.99]);
   for(const s of[-1,1])add(BX(.1,.18,DD.D),teal,g,[s*W,.98,0]);add(BX(DD.W,.18,.1),teal,g,[0,.98,-D]);
   const or=M('#f08a24'),pb=M('#2f6fdb'),x=-W-.13;/* pipework, a red wheel and a gauge */
   rod(g,[x,.1,1.55],[x,2.9,1.55],.1,or,10);rod(g,[x,2.9,1.55],[x,2.9,.95],.1,or,10);add(SPH(.14,10,8),or,g,[x,2.9,1.55]);rod(g,[x,3.35,1.95],[x,.1,1.95],.08,pb,10);for(const y of[.75,2.2])add(CYL(.17,.17,.12,12),iron,g,[x,y,1.55]);for(const y of[.6,1.8,3.1])add(BX(.24,.07,.3),iron,g,[-W-.07,y,1.95]);
   add(new THREE.TorusGeometry(.27,.045,6,18),red,g,[x-.16,1.5,1.55],[0,Math.PI/2,0]);add(BX(.05,.06,.5),red,g,[x-.16,1.5,1.55]);add(BX(.05,.5,.06),red,g,[x-.16,1.5,1.55]);
   add(CYL(.2,.2,.08,16),cream,g,[-W-.06,2.9,.82],[0,0,Math.PI/2]);add(BX(.03,.16,.03),red,g,[-W-.12,2.95,.84],[.6,0,0]);
   /* the back: a rack of spare pipe, one of each colour on the van and the yard */
   const pc=['#3db35a','#f08a24','#2f6fdb','#ef4b4b','#a35ad8','#ffc83d'],y=terrainH(...toWorld(g,-.2,0,-D-.75).filter((_,i)=>i!==1))-g.position.y;let j=0;for(const[n,h]of[[3,0],[2,1],[1,2]])for(let i=0;i<n;i++)add(CYL(.2,.2,3.4,12),M(pc[j++]),g,[-.2,y+.32+h*.35,-D-.72+(i-(n-1)/2)*.41],[0,0,Math.PI/2]);
   for(const s of[-1.3,.9]){add(BX(.14,.14,1.5),wood,g,[s,y+.07,-D-.72]);for(const e of[-.7,.7])add(BX(.12,.8,.1),wood,g,[s,y+.4,-D-.72+e])}const[a,,b]=toWorld(g,-.2,0,-D-.72);colBox(a,b,1.75,.75,g.position.y+y,g.position.y+y+1.1,g.rotation.y)}}
 const pilM=()=>M('#fbf8f0');
 /* the name on City Hall's beam and the guard's word on the hut: canon names, one small sheet */
 function letters(){const t=canvasTex(256,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#3e3270';const f=(q,y)=>{let s=60;do{c.font='900 '+s+'px "Lilita One",Nunito,sans-serif';s-=2}while(c.measureText(q).width>244);c.fillText(q,128,y)};f('CITY  HALL',34);c.fillStyle='#063a52';f('DOME GUARD',98)}),m=new THREE.MeshStandardMaterial({map:t,roughness:.7,alphaTest:.4}),pl=(g,v,w,x,y,z,ry)=>{const q=new THREE.PlaneGeometry(w,w/4),u=q.attributes.uv;for(let i=0;i<4;i++)u.setY(i,u.getY(i)*.5+v);const o=add(q,m,g,[x,y,z],[0,ry,0]);o.castShadow=false};
  pl(HALL.g,.5,2.9,0,6.69,6.43,0);
  /* Glenn's line was printed 6.4 m wide behind the columns, which cut it to "MAYO ENN · AGAI D AGAIN.": now it hangs in the middle bay, over the door */
  for(const o of HALL.g.children)if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&Math.abs(o.geometry.parameters.width-6.4)<.01&&o.position.z>5)o.visible=false;
  {const b=new THREE.MeshStandardMaterial({map:canvasTex(256,112,(c,w,h)=>{c.fillStyle='#3e3270';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';const f=(q,y,s,k)=>{c.fillStyle=k;do{c.font='900 '+s+'px "Lilita One",Nunito,sans-serif';s-=1}while(c.measureText(q).width>232);c.fillText(q,128,y)};f('MAYOR GLENN',38,46,'#ffc83d');f('AGAIN. AND AGAIN.',82,34,'#ffffff')}),roughness:.6}),o=add(new THREE.PlaneGeometry(1.7,.74),b,HALL.g,[0,5.3,5.6]);o.castShadow=false}
const g=at(GATE.x,GATE.z);g.position.y=terrainH(GATE.x,GATE.z);pl(g,0,1.9,-5.5,2.62,1.53,0);return g}

 /* ---- the climbing blocks by City Hall, the Church and June's were bare boxes: banded crates now, one on another. Same size, same top ---- */
 function crates(){const bb=new THREE.Box3(),todo=[];world.traverse(m=>{if(m.isMesh&&m.material===CRATE&&m.parent!==world&&!m.isInstancedMesh){const G=m.geometry;G.computeBoundingBox();const b=G.boundingBox,w=b.max.x-b.min.x,h=b.max.y-b.min.y,d=b.max.z-b.min.z;if(w<1.9||d<1.9||h<1.2)return;m.getWorldPosition(_v);if(Math.hypot(_v.x,_v.z)>120||_v.z<-110)return;todo.push([m,w,h,d])}});
  const band=M('#a86c3a');for(const[m,w,h,d]of todo){const g=new THREE.Group(),[x,yc,z]=[m.position.x,m.position.y,m.position.z],n=Math.max(1,Math.round(h/1.6)),l=h/n,y0=yc-h/2;m.parent.add(g);FLAT.add(g);cnt('crate');
   for(const sx of[-1,1])for(const sz of[-1,1])add(BX(.24,h-.02,.24),band,g,[x+sx*(w/2-.09),yc-.02,z+sz*(d/2-.09)]);
   for(let i=0;i<n;i++){const a=y0+i*l,b=a+l;for(const y of[a+.12,b-.14])for(const s of[-1,1]){add(BX(w-.2,.2,.1),band,g,[x,y,z+s*(d/2)]);add(BX(.1,.2,d-.2),band,g,[x+s*(w/2),y,z])}
    const L=Math.hypot(w-.5,l-.5),q=Math.atan2(l-.5,w-.5)*(i%2?-1:1);for(const s of[-1,1]){add(BX(L,.17,.07),band,g,[x,(a+b)/2,z+s*(d/2)],[0,0,q])}const L2=Math.hypot(d-.5,l-.5),q2=Math.atan2(l-.5,d-.5)*(i%2?-1:1);for(const s of[-1,1])add(BX(.07,.17,L2),band,g,[x+s*(w/2),(a+b)/2,z],[q2,0,0])}}}
 const _v=new V3();
 /* the dog park's three climbing blocks: an orange frame round every edge. June's counter: planks and a skirting */
 function frames(){const g=world.children.find(o=>o.isGroup&&Math.hypot(o.position.x-DOG.x,o.position.z-DOG.z)<.01&&o.children.length>4);if(g)for(const m of g.children.slice()){if(!m.isMesh)continue;m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,w=b.max.x-b.min.x,h=b.max.y-b.min.y;if(w<1.7||h<1.2)continue;const o=M('#f08a24'),[x,y,z]=[m.position.x,m.position.y,m.position.z],e=w/2-.06;cnt('block');
   for(const a of[-1,1]){for(const c of[-1,1]){add(BX(.2,h-.06,.2),o,g,[x+a*e,y-.02,z+c*e]);add(BX(w-.1,.2,.2),o,g,[x,y+c*(h/2-.12),z+a*e]);add(BX(.2,.2,w-.1),o,g,[x+a*e,y+c*(h/2-.12),z])}
    for(let q=0;q<1;q++){const f=w/2+.01;for(const[u,v,r]of[[0,-.1,.26],[-.27,.2,.1],[-.09,.33,.1],[.09,.33,.1],[.27,.2,.1]]){add(CYL(r,r,.04,8),cream,g,[x+u,y+v,z+a*f],[Math.PI/2,0,0]);add(CYL(r,r,.04,8),cream,g,[x+a*f,y+v,z+u],[0,0,Math.PI/2])}}}}
  {const g=JUNE.g;for(const x of[-2.4,-1.2,0,1.2,2.4])add(BX(.1,1,.08),M('#a86c3a'),g,[x,.52,1.02]);for(const y of[.14,.98])add(BX(6.06,.16,.1),M('#a86c3a'),g,[0,y,1.03]);add(BX(6.3,.1,2.3),M('#a86c3a'),g,[0,1.12,0]);for(const x of[-2.8,2.8])for(const z of[-.8,.8])rod(g,[x,2.55,z],[x-Math.sign(x)*.6,3.18,z],.05,cream,6)}}

 /* ---- Brickland: pipes that are pipes (flanges, bolts, a drain grate in each mouth), braces on the water tower, the van's back doors ---- */
 function brickland(){const cols=['#3db35a','#f08a24','#2f6fdb','#ef4b4b','#a35ad8','#13a3ad','#ffc83d','#3db35a'];
  TOWER.stones.forEach(([x,top,z],i)=>{const y=terrainH(x,z),c=M('#'+new THREE.Color(cols[i]).multiplyScalar(.72).getHexString()),h=top-y,n=Math.max(1,Math.round(h/3.4));
   add(CYL(1.24,1.3,.3,20),grey,world,[x,y+.1,z]);for(let b=0;b<8;b++){const a=b*TAU/8+.2;add(BX(.15,.12,.15),iron,world,[x+Math.cos(a)*1.12,y+.3,z+Math.sin(a)*1.12])}
   for(let j=1;j<n;j++){const q=y+h*j/n;add(CYL(1.07,1.07,.34,20),c,world,[x,q,z]);add(CYL(1.1,1.1,.05,20),iron,world,[x,q,z])}
   add(CYL(1.15,1.15,.1,20,true),c,world,[x,top-.36,z]);
   add(CYL(.86,.86,.02,20),dark,world,[x,top+.006,z]);for(const o of[-.52,-.26,0,.26,.52])add(BX(2*Math.sqrt(.74-o*o)+.06,.035,.1),steel,world,[x,top+.012,z+o]);cnt('pipe')});
  {const b=TOWER.base,lr=M('#b83c2c'),L=[0,1,2,3].map(i=>{const a=i/4*TAU+.4;return[TOWER.x+Math.cos(a)*2.28,TOWER.z+Math.sin(a)*2.28]});for(let i=0;i<4;i++){const p=L[i],q=L[(i+1)%4];for(const[a,c]of[[3.1,5.8],[6.2,9.4]]){rod(world,[p[0],b+a,p[1]],[q[0],b+c,q[1]],.06,lr,6);rod(world,[q[0],b+a,q[1]],[p[0],b+c,p[1]],.06,lr,6)}add(RB(.95,.36,.95,.08),stone,world,[p[0]*1.0,terrainH(p[0],p[1])+.1,p[1]])}}
  {const T=new THREE.Group(),X=-3.215,w=vinyl('#dfe5e6'),d=vinyl('#3a444c'),r=vinyl('#d8282f'),tl=vinyl('#13a3ad');for(const s of[-1,1]){add(RB(.05,1.72,1.1,.02),w,T,[X,2.02,s*.58]);add(BX(.05,.34,.07),d,T,[X-.05,1.85,s*.14]);for(const y of[1.35,2.65])add(BX(.07,.16,.1),d,T,[X-.02,y,s*1.1]);add(BX(.06,.34,.2),r,T,[X-.02,1.42,s*1.25]);add(BX(.04,.4,.62),d,T,[X-.03,2.45,s*.58])}add(BX(.05,1.72,.03),d,T,[X-.03,2.02,0]);add(BX(.05,.2,.7),tl,T,[X-.03,1.32,0]);add(RB(.3,.24,2.7,.08),d,T,[X-.05,.72,0]);
   for(const m of T.children)if(m.geometry.index)m.geometry=m.geometry.toNonIndexed();const q=mergeMeshes(T.children.slice(),true);if(q){q.gs.forEach(s=>s.dispose());q.M.castShadow=false;VAN.g.add(q.M)}}}

 /* ---- the Dome gate: the watch tower was a blank slab and the hut a blank cube ---- */
 function gate(g){const bl=M('#8f979f');add(RB(3,.7,3,.08),stoneD,g,[6,.2,-1]);for(const y of[3.1,6.1,9.1])add(BX(2.68,.09,2.68),bl,g,[6,y,-1]);for(const x of[-1,1])for(const z of[-1,1])add(BX(.22,11.3,.22),bl,g,[6+x*1.24,5.95,-1+z*1.24]);
  for(let i=0;i<4;i++){add(BX(2.72,.2,2.72),i%2?cream:red,g,[6,10.9+i*.2,-1])}
  for(const[x,y,z,ry]of[[7.31,8,-1,1],[6,2.2,.31,0],[6,5.9,.31,0],[4.69,3.6,-1,1],[4.69,9.2,-1,1],[6,4.6,-2.31,0]]){const w=ry?[.05,1.1,.62]:[.62,1.1,.05],f=ry?[.05,1.32,.84]:[.84,1.32,.05];add(BX(...f),bl,g,[x,y,z]);add(BX(...w),dark,g,[x+(ry?Math.sign(x-6)*.02:0),y,z+(ry?0:Math.sign(z+1)*.02)])}
  /* the hut: a plinth, a hatch with a counter on the road side, windows, a door at the back */
  add(RB(3.2,.4,3.2,.08),stoneD,g,[-5.5,.1,0]);add(BX(3.04,.16,3.04),red,g,[-5.5,.95,0]);for(const[x,z,ry]of[[-3.99,0,1],[-5.5,1.51,0]]){add(BX(...(ry?[.08,1.1,1.9]:[1.9,1.1,.08])),cream,g,[x,1.75,z]);add(BX(...(ry?[.1,.86,1.66]:[1.66,.86,.1])),GLASS,g,[x,1.75,z]);add(BX(...(ry?[.12,.86,.06]:[.06,.86,.12])),cream,g,[x,1.75,z])}
  add(RB(.5,.1,2.1,.03),cream,g,[-3.8,1.14,0]);add(BX(1.15,2.2,.08),M('#5a6a78'),g,[-5.5,1.35,-1.51]);add(SPH(.06,6,5),yel,g,[-5.1,1.35,-1.58])}

 /* ---- the jetties: bollards, tyres down the side, a ladder, a ring buoy on a post and a lamp at the end ---- */
 function jetties(){for(const[deg,len]of[[0,13],[90,10],[180,12]]){const[x0,z0]=pol(deg,97.3),top=Math.max(.62,terrainH(...pol(deg,96.5))+.1),g=new THREE.Group();g.position.set(x0,top,z0);g.rotation.y=Math.atan2(x0,z0);world.add(g);const tyre=M('#2a2c30');
   for(let z=len*.4;z<len-1.5;z+=3.1)for(const s of[-1,1]){add(CYL(.13,.16,.42,8),iron,g,[s*1.28,.2,z]);add(CYL(.2,.2,.08,10),iron,g,[s*1.28,.42,z])}
   for(const s of[-1,1])for(const z of[len*.55,len-1.4])add(new THREE.TorusGeometry(.33,.14,5,11),tyre,g,[s*1.6,-.28,z],[0,Math.PI/2,0]);
   for(const s of[-1,1]){rod(g,[s*.32,-1.8,len+.1],[s*.32,.75,len+.1],.045,steel,6);rod(g,[s*.32,.75,len+.1],[s*.32,.75,len-.35],.045,steel,6);rod(g,[s*.32,.75,len-.35],[s*.32,0,len-.35],.045,steel,6)}for(let y=-1.5;y<0;y+=.35)add(BX(.64,.05,.07),steel,g,[0,y,len+.1]);
   {const x=-1.28,z=1.2;add(CYL(.08,.09,1.5,8),cream,g,[x,.75,z]);add(new THREE.TorusGeometry(.34,.1,6,16),cream,g,[x,1.2,z+.12]);for(let i=0;i<4;i++)add(BX(.2,.24,.23),red,g,[x+Math.cos(i*TAU/4+TAU/8)*.34,1.2+Math.sin(i*TAU/4+TAU/8)*.34,z+.12],[0,0,i*TAU/4+TAU/8])}
   {const x=1.4,z=len-.4;add(CYL(.055,.07,2.3,8),iron,g,[x,2,z]);add(CYL(.15,.1,.12,8),iron,g,[x,3.16,z]);add(SPH(.21,10,8),LAKEEV.lampM||cream,g,[x,3.38,z]);add(CYL(.05,.16,.1,8),iron,g,[x,3.58,z])}
   for(const[s,z]of[[1,len*.4],[-1,len*.4+3.1]])if(z<len-1.5)for(const y of[.06,.13])add(new THREE.TorusGeometry(.24-y*.5,.045,5,14),M('#d8c8a0'),g,[s*.82,y,z+.3],[Math.PI/2,0,0]);cnt('jetty')}}

 /* ---- the beach: a towel by the loungers, sandcastles, beached river tubes, driftwood, starfish ---- */
 function beach(){const sand=M('#eccf96'),sh=d=>HL3.shoreR(d,97.6),put=(d,r,rad)=>{const[x,z]=pol(d,r);return free(x,z,rad)&&!onPave(x,z,rad)&&terrainH(x,z)>.28?[x,z]:null};
  for(const[d,ci]of[[36,0],[21.5,1],[347,2],[79.5,3],[113,4],[134,5],[176,0],[191,1],[249,2],[297,4]]){const q=put(d,sh(d)-1.6,.9);if(!q){I6.log.push('towel '+d);continue}const[x,z]=q,c=AWN[ci%6],g=new THREE.Group();g.position.set(x,terrainH(x,z)+.04,z);const n=new V3(terrainH(x-.5,z)-terrainH(x+.5,z),1,terrainH(x,z-.5)-terrainH(x,z+.5)).normalize();g.quaternion.setFromUnitVectors(UP,n);g.rotateY(Math.atan2(x,z)+rr(-.3,.3));world.add(g);
   add(BX(1.15,.05,2.1),cream,g);for(const k of[-.75,-.25,.25,.75])add(BX(1.16,.055,.27),M(c),g,[0,.003,k]);add(RB(.7,.16,.34,.07),M(c),g,[0,.09,-.85]);cnt('towel')}
  for(const[d,s]of[[41,1],[106,1.1],[196,1],[250.5,.95],[322,1.1]]){const q=put(d,sh(d)-.9,1.1);if(!q){I6.log.push('castle '+d);continue}const g=at(q[0],q[1],d,-.03);g.scale.setScalar(s);add(CYL(.95,1.15,.22,14),sand,g,[0,.1,0]);add(RB(.85,.5,.85,.06),sand,g,[0,.42,0]);add(CYL(.24,.28,.95,10),sand,g,[0,.85,0]);add(new THREE.ConeGeometry(.3,.34,10),sand,g,[0,1.48,0]);
   for(const a of[-1,1])for(const b of[-1,1]){add(CYL(.18,.21,.75,8),sand,g,[a*.48,.55,b*.48]);add(new THREE.ConeGeometry(.22,.26,8),sand,g,[a*.48,1.05,b*.48])}add(BX(.02,.36,.02),wood,g,[0,1.78,0]);add(BX(.24,.15,.02),red,g,[.13,1.88,0]);
   add(CYL(.17,.12,.3,10),M('#2f6fdb'),g,[1.05,.2,.5],[0,0,1.3]);add(BX(.07,.02,.5),yel,g,[.9,.16,-.75],[0,.6,.1]);cnt('castle')}
  for(const[d,c]of[[29,'#ff5fa2'],[88.5,'#ffd23d'],[163,'#3fd0c0'],[216,'#ff8a3d'],[304,'#8a6dff']]){const q=put(d,sh(d)-.4,1.3);if(!q){I6.log.push('tube '+d);continue}const g=at(q[0],q[1],d);add(new THREE.TorusGeometry(.95,.42,8,18),M(c),g,[0,.34,0],[Math.PI/2+.12,0,0]);cnt('tube')}
  for(const d of[55,122,154,208,226,271,331]){const q=put(d,sh(d)-.3,.9);if(!q)continue;const g=at(q[0],q[1],d*3),dw=M('#c8b294');rod(g,[-1.3,.12,0],[.2,.2,.12],.16,dw,8,.2);rod(g,[.2,.2,.12],[1.4,.12,-.25],.2,dw,8,.11);rod(g,[.35,.2,.1],[.9,.62,.35],.09,dw,6,.05);cnt('drift')}
  for(let i=0;i<16;i++){const d=rr(0,360),q=put(d,sh(d)+rr(-1.4,.2),.5);if(!q)continue;const g=at(q[0],q[1],d,.05),c=M(i%2?'#ff8a5a':'#e8607a');for(let k=0;k<5;k++)rod(g,[0,0,0],[Math.cos(k*TAU/5)*.26,-.01,Math.sin(k*TAU/5)*.26],.07,c,4,.02);cnt('star')}}

 /* ---- June's rows get leaves and zucchini; Mort's gold flowers get their clock faces (canon: "the flowers are clocks") ---- */
 function gardens(){const J=[],G=[];world.traverse(m=>{if(!m.isMesh||m.geometry.type!=='SphereGeometry'||m.parent!==world)return;const r=m.geometry.parameters.radius,p=m.position;if(Math.abs(r-.35)<.001&&Math.hypot(p.x-JUNE.x,p.z-JUNE.z)<26)J.push(m);else if(Math.abs(r-.26)<.001&&m.material===goldM&&Math.hypot(p.x-MGARD.x,p.z-MGARD.z)<9)G.push(m)});
  const zu=M('#3e9a3a'),zl=M('#6cc24a'),soil=M('#7a5236');J.forEach((m,i)=>{const p=m.position,y=terrainH(p.x,p.z);add(CYL(.62,.72,.14,7),soil,world,[p.x,y+.03,p.z]);for(let k=0;k<4;k++){const a=k*TAU/4+i;add(new THREE.ConeGeometry(.2,.62,4),k%2?zl:leaf,world,[p.x+Math.cos(a)*.34,y+.42,p.z+Math.sin(a)*.34],[Math.sin(a)*.7,0,-Math.cos(a)*.7],[1,1,.45])}
   if(i%2)add(new THREE.CapsuleGeometry(.09,.42,2,6),zu,world,[p.x+.5,y+.18,p.z+.12],[Math.PI/2,0,i]);else if(i%3===0){add(SPH(.12,6,5),yel,world,[p.x,y+.5,p.z])}});
  const iv=M('#fbf3d8'),hd=M('#3a2a18');G.forEach((m,i)=>{const p=m.position,g=new THREE.Group();g.position.copy(p);g.rotation.y=facing(p.x,p.z);world.add(g);add(CYL(.21,.21,.05,14),iv,g,[0,.02,.25],[Math.PI/2,0,0]);const a=i*1.3,b=i*2.9;add(BX(.03,.13,.02),hd,g,[Math.sin(a)*.05,.02+Math.cos(a)*.05,.285],[0,0,-a]);add(BX(.02,.17,.02),hd,g,[Math.sin(b)*.07,.02+Math.cos(b)*.07,.285],[0,0,-b])});I6.n.june=J.length;I6.n.clocks=G.length}

 /* ---- meadow and dune grass: instanced tufts and flower heads ---- */
 function meadow(){const tri=[],nm=[];for(let b=0;b<7;b++){const a=b*2.4,r=.05+.12*(b%3)/2,l=.34+.16*((b*5)%4)/3,x=Math.cos(a)*r,z=Math.sin(a)*r,px=-Math.sin(a)*.045,pz=Math.cos(a)*.045;tri.push(x-px,0,z-pz,x+px,0,z+pz,x+Math.cos(a)*l*.45,l,z+Math.sin(a)*l*.45);for(let k=0;k<3;k++)nm.push(0,1,0)}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(tri,3));tg.setAttribute('normal',new THREE.Float32BufferAttribute(nm,3));
  const hg=mergeGeometries([[.16,.42,.05],[-.14,.36,.12],[.02,.5,-.15]].map(([x,y,z])=>{const s=new THREE.OctahedronGeometry(.085);s.deleteAttribute('uv');s.scale(1,.7,1);s.translate(x,y,z);return s}),false);
  const tm=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8,side:THREE.DoubleSide}),hm=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.7}),mt=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new V3(),C=new THREE.Color();
  tm.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};tm.customProgramCacheKey=()=>'tuft6';
  const sets=[];const hill=(k,n,fc,lo)=>{const T=[],H=[];for(let i=0;i<n*8&&T.length<n;i++){const a=rr(-1,1),t=rr(-1,1),e=Math.hypot(a,t);if(e>.93||e<lo)continue;const[cx,cz]=hp(k,a*(a<0?k.Rin:k.Rout),t*k.Rt);if(vN(cx,cz)<.45)continue;for(let j=0;j<3&&T.length<n;j++){const x=cx+rr(-.8,.8),z=cz+rr(-.8,.8);if(onPave(x,z,.45)||!free(x,z,.25)||terrainH(x,z)<.7)continue;T.push([x,z,rr(.9,1.6),'#4aa836']);if(R()<.62)H.push([x,z,T[T.length-1][2],fc[Math.floor(R()*fc.length)]])}}sets.push([T,H])};
  const vN=(x,z)=>.5+.25*Math.sin(x*.55+z*.2)+.25*Math.sin(z*.6-x*.3);
  hill(KM,150*SX,['#ffc83d','#ffe27a','#ffffff'],.24);hill(KL,150*SX,['#ffffff','#b46cff','#8fd8ff','#ff9ac4'],.27);
  /* dune grass where the lawn turns to sand, thick by the points, none by the road ends or the loungers */
  for(let q=0,d0=-150,d1=-105;q<8;q++,d0+=45,d1+=45){const T=[];for(let i=0;i<350*SX&&T.length<65*SX;i++){const d=rr(d0,d1),c=vN(d*2.1,d);if(c<.52)continue;const r=HL3.shoreR(d,93.8)+rr(-1.1,1.1),[x,z]=pol(d,r);if(Math.abs(x)<8||Math.abs(z)<8||!free(x,z,.3)||onPave(x,z,.4)||terrainH(x,z)<.35)continue;T.push([x,z,rr(1.2,2.1),R()<.5?'#5f9a2c':'#8f9a34'])}sets.push([T,[]])}
  for(const[T,H]of sets)for(const[L,g,m]of[[T,tg,tm],[H,hg,hm]]){if(!L.length)continue;const im=new THREE.InstancedMesh(g,m,L.length);L.forEach(([x,z,s,c],i)=>{Q.setFromEuler(E.set(0,x*7+z*3,0));mt.compose(_v.set(x,terrainH(x,z)-.03,z),Q,S.set(s,s,s));im.setMatrixAt(i,mt);im.setColorAt(i,C.set(c))});im.receiveShadow=true;im.castShadow=false;im.computeBoundingSphere();world.add(im);{const c=im.boundingSphere;NEAR.push({m:im,x:c.center.x,z:c.center.z,d:38+c.radius})}cnt('inst');I6.n[g===tg?'tufts':'heads']=(I6.n[g===tg?'tufts':'heads']||0)+L.length}}

 function flushPave(){kerbs();const S2=window.__S2O;let mat=null;for(const m of world.children)if(m.isMesh&&m.material.map&&m.material.polygonOffsetFactor===-2&&S2&&S2.pave&&m.geometry.attributes.position.count===S2.pave*3)mat=m.material;if(!mat)mat=new THREE.MeshStandardMaterial({color:'#e9e2d2',roughness:.85,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
  for(const k of[0,1]){/* one mesh a hill */const P=[],U=[];for(let i=0;i<PV.length;i+=9){if((PV[i]<0)===(k===0)){P.push(...PV.slice(i,i+9));U.push(...PU.slice(i/3*2,i/3*2+6))}}if(!P.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)if(N.getY(i)<0)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i));const m=new THREE.Mesh(g,mat);m.receiveShadow=true;world.add(m)}
  for(const k of[0,1]){const P=[];for(let i=0;i<KP.length;i+=9)if((KP[i]<0)===(k===0))P.push(...KP.slice(i,i+9));if(!P.length)continue;const kg=new THREE.BufferGeometry();kg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));kg.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));kg.computeVertexNormals();const m=new THREE.Mesh(kg,stoneD);m.castShadow=m.receiveShadow=true;world.add(m)}}

 const NEAR=[],n6=q=>q.userData.i6;
 const build=()=>{const t0=performance.now();const was=new Set();world.traverse(m=>{if(m.isMesh)was.add(m)});taken();world.updateMatrixWorld(true);/* small pieces, and what is flat on a wall, become one mesh a site: no shadow, and not drawn at all from further than `far` */
  const near=(n,far,big)=>{/* big: from how far the larger pieces, which do throw a shadow, are drawn; without it they join the town's own meshes */ const by=new Map();world.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||was.has(m))return;was.add(m);const G=m.geometry,q=m.material;if(!(q.color&&RM[n6(q)]===q))return;if(!G.boundingSphere)G.computeBoundingSphere();m.getWorldScale(_v);m.updateWorldMatrix(true,false);
     let hv=0;if(!FLAT.has(m.parent)&&G.boundingSphere.radius*Math.max(_v.x,_v.y,_v.z)>=.45)hv=1;if(hv&&!big)return;m.getWorldPosition(_v);const k=hv+','+Math.floor(_v.x/52+.5)+','+Math.floor(_v.z/52+.5);if(!by.has(k))by.set(k,[]);by.get(k).push(m)});
    for(const[k,ms]of by){const hv=k[0]==='1';if(ms.length<4)continue;for(const m of ms)if(m.geometry.index)m.geometry=m.geometry.toNonIndexed();const r=mergeMeshes(ms,false);if(!r)continue;r.gs.forEach(g=>g.dispose());for(const m of ms){m.parent.remove(m);m.geometry.dispose()}
     const c=r.M.geometry.boundingSphere;r.M.userData.bk=0;r.M.castShadow=hv;r.M.receiveShadow=true;world.add(r.M);was.add(r.M);NEAR.push({m:r.M,x:c.center.x,z:c.center.z,d:(hv?big:far)+c.radius});cnt('near')}};
  const run=(n,f,far,big)=>{try{const q=f();if(far)near(n,far,big);return q}catch(e){I6.log.push('ERR '+n+' '+(e.stack||e).toString().slice(0,200));return null}};
  run('mort',mortHill,70);run('lan',lanHill,70);run('pave',flushPave);run('bld',buildings);const g=run('let',letters);if(g)run('gate',()=>gate(g));run('crates',crates);run('frames',frames,62);run('brick',brickland,60,90);run('jet',jetties);run('beach',beach,45,75);run('gard',gardens,45);run('meadow',meadow);I6.near=()=>NEAR.map(k=>[Math.abs(k.x-camera.position.x)<k.d&&Math.abs(k.z-camera.position.z)<k.d,k.m.visible]);I6.tris=NEAR.map(k=>Math.round((k.m.geometry.index?k.m.geometry.index.count:k.m.geometry.attributes.position.count)/3*(k.m.count||1)));I6.ms=Math.round(performance.now()-t0);
  was.clear();TK=[];NC=[];PV.length=PU.length=KP.length=0/* build notes only: kept, they held every mesh from before the merge (90 MB) */};
 {const _s=simplifyWorld;simplifyWorld=function(){build();return _s()};
  const _g=gfxCull;let lx=1e9,lz=1e9,lo=null;gfxCull=function(dt){_g(dt);const x=camera.position.x,z=camera.position.z,o=!!window.__opn;if(o===lo&&Math.abs(x-lx)+Math.abs(z-lz)<2)return;lx=x;lz=z;lo=o;/* looked at again whenever the camera has moved 2 m */for(const k of NEAR){const v=!!window.__opn||Math.abs(k.x-x)<k.d&&Math.abs(k.z-z)<k.d;if(k.m.visible!==v)k.m.visible=v}}}}
