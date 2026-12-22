/* 36.6 (country): the mainland north of the back road, and the creek. Nothing here is a new place, person or line.
   1. ground: one painted mask gives the country worn footpaths, meadow, shaded wood floor and sand instead of mowing stripes.
   2. scatter: long grass, flowers, reeds and four kinds of tree, one instanced draw each. Only what is near the camera is packed
      into the draw (the way the trees' round crowns already work), and the small things shrink into the ground before they drop out.
   3. the woods trees that were sprinkled evenly are gathered into groves; the ground between them is left open.
   4. approaches: cemetery (canon: a mausoleum, crosses, flowers at the graves, crows on the fence), the farm (canon: fence line,
      tractor lane, hay bales, windmill hill, Z + J carved in the fence, June's hay bale in her sun hat), the Standpipe, the Sprinkler
      Garden, the Floatie Run, Lost and found, the glitch blocks, the foot of the Dome (canon: the rim, the ribs).
   5. the creek goes under both roads through a culvert, and is crossed on planks in the fields (canon: the creek on planks). */
const CTRY={sets:[],cells:[],t:0,x:1e9,z:1e9,a:9,near:LITE?54:64,rotor:null};
try{(()=>{
 let sd=366013;const R=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646},rr=(a,b)=>a+R()*(b-a),H=terrainH,PI=Math.PI,V3=THREE.Vector3;
 /* ---- static builder: everything solid goes into vertex-coloured meshes: big shapes (SM=0) one per 128 m of map and seen from
    anywhere, small ones (SM=1) one per 64 m and drawn only from nearby ---- */
 let SM=0;const BIN=new Map(),bin=(x,z)=>{const q=SM?64:128,k=SM+','+Math.floor(x/q)+','+Math.floor(z/q);let b=BIN.get(k);if(!b)BIN.set(k,b={p:[],n:[],c:[],i:[],sm:SM});return b},COLC=new Map(),Mt=new THREE.Matrix4(),Fr=new THREE.Matrix4(),Qt=new THREE.Quaternion(),Et=new THREE.Euler(),Pv=new V3(),Sv=new V3(),Nm=new THREE.Matrix3(),vt=new V3();
 const col=c=>{let q=COLC.get(c);if(!q)COLC.set(c,q=new THREE.Color(c));return q};
 const fr=(x,y,z,ry=0)=>Fr.compose(Pv.set(x,y,z),Qt.setFromEuler(Et.set(0,ry,0)),Sv.set(1,1,1)),fr0=()=>Fr.identity();
 const put=(g,c,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{Mt.compose(Pv.set(x,y,z),Qt.setFromEuler(Et.set(rx,ry,rz)),Sv.set(sx,sy,sz)).premultiply(Fr);Nm.getNormalMatrix(Mt);
  const e=Mt.elements,b=bin(e[12],e[14]),P=g.attributes.position,N=g.attributes.normal,o=b.p.length/3,q=col(c);
  for(let i=0;i<P.count;i++){vt.fromBufferAttribute(P,i).applyMatrix4(Mt);b.p.push(vt.x,vt.y,vt.z);vt.fromBufferAttribute(N,i).applyMatrix3(Nm).normalize();b.n.push(vt.x,vt.y,vt.z);b.c.push(q.r,q.g,q.b)}
  if(g.index)for(let i=0;i<g.index.count;i++)b.i.push(o+g.index.getX(i));else for(let i=0;i<P.count;i++)b.i.push(o+i)};
 const BX=new THREE.BoxGeometry(1,1,1),C6=new THREE.CylinderGeometry(1,1,1,6),C10=new THREE.CylinderGeometry(1,1,1,LQ(12)),CR=new THREE.CylinderGeometry(1,1,1,6,1,true),PK4=new THREE.CylinderGeometry(.8,.8,1,3,1,true),CO=new THREE.ConeGeometry(1,1,6,1,true),C4=new THREE.CylinderGeometry(.55,1,1,4),SP=new THREE.SphereGeometry(1,7,5),S5=new THREE.SphereGeometry(1,6,4),HC=new THREE.CylinderGeometry(1,1,1,8,1,false,PI/2,PI),CT=new THREE.ConeGeometry(1,1,3,1,true),CD=new THREE.CircleGeometry(1,12).rotateY(PI/2),CB=new THREE.CylinderGeometry(1,1,1,12,1,true),IC=new THREE.IcosahedronGeometry(1,1),I0=new THREE.IcosahedronGeometry(1,0),TO=new THREE.TorusGeometry(1,.2,5,12);
 const box=(c,x,y,z,w,h,d,rx,ry,rz)=>put(BX,c,x,y,z,rx,ry,rz,w,h,d),cyl=(c,x,y,z,r,h,rx,ry,rz)=>put(C6,c,x,y,z,rx,ry,rz,r,h,r),ball=(c,x,y,z,r,sy=1)=>put(r<.2?S5:SP,c,x,y,z,0,0,0,r,r*sy,r);
 const rbox=(c,x,y,z,w,h,d,r=.08,rx,ry,rz)=>{const g=new RoundedBoxGeometry(w,h,d,1,r);put(g,c,x,y,z,rx,ry,rz);g.dispose()};
 /* a box from a to b (world points), for rails and beams */
 const beam=(c,ax,ay,az,bx,by,bz,w,h=w)=>{const L=Math.hypot(bx-ax,by-ay,bz-az),ry=Math.atan2(-(bz-az),bx-ax),rz=Math.asin((by-ay)/L);Et.order='YZX';put(BX,c,(ax+bx)/2,(ay+by)/2,(az+bz)/2,0,ry,rz,L+w*.4,h,w);Et.order='XYZ'};
 const wl=(x,z,ry,lx,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),z-lx*Math.sin(ry)+lz*Math.cos(ry)];

 /* ---- the ground mask: R worn path, G meadow, B wood floor, A sand ---- */
 const MW=512,MH=300,MX=-280,MZ=-506,MS=560/MW,mask=new Uint8Array(MW*MH*4);
 const dab=(x0,z0,x1,z1,ch,f)=>{for(let j=Math.max(0,Math.floor((z0-MZ)/MS));j<=Math.min(MH-1,Math.ceil((z1-MZ)/MS));j++)for(let i=Math.max(0,Math.floor((x0-MX)/MS));i<=Math.min(MW-1,Math.ceil((x1-MX)/MS));i++){const v=clamp(f(MX+(i+.5)*MS,MZ+(j+.5)*MS),0,1)*255,k=(j*MW+i)*4+ch;if(v>mask[k])mask[k]=v}};
 const at=(x,z,ch)=>{const i=Math.floor((x-MX)/MS),j=Math.floor((z-MZ)/MS);return i<0||j<0||i>=MW||j>=MH?0:mask[(j*MW+i)*4+ch]/255};
 const path=(pts,w=1,ch=0)=>{const c=new THREE.CatmullRomCurve3(pts.map(([x,z])=>new V3(x,0,z))),q=c.getSpacedPoints(Math.ceil(c.getLength()/2.5));
  for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],m=w+2;dab(Math.min(a.x,b.x)-m,Math.min(a.z,b.z)-m,Math.max(a.x,b.x)+m,Math.max(a.z,b.z)+m,ch,(x,z)=>1-(segDist(x,z,a.x,a.z,b.x,b.z)-w+.9)/1.8)}return q};
 const blob=(x,z,rx,rz,ch,k=1)=>{const p=R()*9;dab(x-rx*1.4,z-rz*1.4,x+rx*1.4,z+rz*1.4,ch,(X,Z)=>{const a=Math.atan2((Z-z)/rz,(X-x)/rx),e=Math.hypot((X-x)/rx,(Z-z)/rz)+.12*Math.sin(a*3+p)+.07*Math.sin(a*5-p);return k*(1-(e-.72)/.4)})};
 path([[-4,-351],[-15,-355],[-28,-366],[-42,-374],[-50,-376]],1);                                   /* road to the cemetery gate */
 path([[-50.4,-306],[-47.6,-317],[-48.2,-329],[-50.2,-342],[-50.2,-376]],1.1);                       /* and from the back road, up the cypress walk */
 const LANE=path([[-4,-424],[-20,-424],[-34,-418],[-47,-416],[-66,-415],[-79,-419],[-82,-432],[-80,-444],[-73,-448]],1.7);   /* the tractor lane, round to the maze's way in */
 path([[-47.5,-416],[-47.8,-425],[-47.6,-434]],1.5);
 path([[-8,-450.5],[-17,-450.5],[-28,-449],[-41,-443.5],[-52,-447],[-64,-448],[-73,-448]],.9);path([[-5,-456],[-12,-456],[-21,-458.5],[-26,-461]],.9);
 path([[6,-458],[12,-463],[18,-472],[21,-479],[27,-487],[34,-490]],1);
 path([[4,-373],[18,-373],[34,-377],[50,-384],[64,-390],[72,-394]],1);path([[84,-390],[100,-394],[118,-402],[131,-409]],.8);  /* road to the garden, garden to the pipe */
 path([[120,-306],[125.4,-331],[131,-360],[135,-385],[138,-403]],1.1);path([[176,-306],[179,-318],[182,-334]],1.1);
 path([[-117,-306],[-117,-325],[-121,-345],[-127,-366],[-131,-386],[-134,-396]],1.1);path([[-128,-388],[-108,-384],[-88,-378],[-68,-374],[-53,-376]],.8);
 path([[-122,-347],[-136,-347],[-149,-348],[-162,-346],[-176,-341],[-186,-331],[-188,-319],[-183,-306]],.8);
 blob(-137,-407,15,15,3);blob(140,-415,9,9,3,.8);blob(182,-338,4.2,4.2,3);blob(-34,-462,10,10,2,.6);
 const FIELD=[-103,-437,-84,-421];dab(-106,-440,-81,-418,0,(x,z)=>1-(Math.max(FIELD[0]-x,x-FIELD[2],FIELD[1]-z,z-FIELD[3])+.6)/1.2);
 /* meadows: x, z, rx, rz, flower colours, flower drifts. The rest stays open lawn. */
 const PK='#ff86bb',YL='#ffd23d',WT='#fffaf0',VI='#a58bff',OR='#ff7d4d';
 const MEAD=[[-72,-343,20,15,[PK,WT],6],[-27,-341,13,11,[YL,WT],3],[36,-347,22,14,[YL,OR],6],[75,-394,25,21,[PK,YL,VI],9],[104,-352,14,18,[VI,WT],5],[150,-352,13,17,[VI,PK],4],[152,-433,18,12,[YL,WT],4],[214,-360,20,15,[OR,YL],5],[-116,-446,18,12,[WT,VI],4],
  [-205,-368,18,15,[YL,WT],4],[-31,-404,11,9,[PK,WT],3],[55,-452,20,13,[VI,YL],5],[-140,-335,8,12,[PK,YL],3],[-98,-398,16,9,[OR,YL],3],[212,-405,16,13,[WT,PK],3],[-8.5,-327,2.2,9,[YL,WT],1],[9.5,-341,2.2,10,[PK,WT],1],[-9.5,-398,2.4,8,[OR,YL],1],[10,-404,2.4,9,[YL,WT],1],[-21,-437,8,9,[YL],0]];
 for(const m of MEAD)blob(m[0],m[1],m[2],m[3],1);

 /* ---- the groves. x, z, r, how many ---- */
 const GROVE=[[-92,-362,9,9],[-131,-452,9,10],[-206,-336,12,12],[-172,-388,10,10],[27,-329,7,6],[44,-428,10,10],[101,-333,7,6],[108,-440,12,13],[172,-392,10,10],[226,-337,10,9],[62,-352,8,8],[-152,-446,12,12],[200,-372,8,7],[18,-396,5,4],[-233,-402,9,8],[142,-466,12,9]];
 for(const g of GROVE)blob(g[0],g[1],g[2]*1.25,g[2]*1.15,2);
 const keep=(x,z,r)=>{for(const c of CASH)if(Math.abs(c.ox-x)<r&&Math.abs(c.oz-z)<r)return false;for(const j of JT.list)if(Math.abs(j.x-x)<r&&Math.abs(j.z-z)<r)return false;for(const k of[...XT.crates,...XT.fly])if(Math.abs(k.x-x)<r&&Math.abs(k.z-z)<r)return false;return true};
 const okT=(x,z)=>roadD(x,z)>7.5&&H(x,z)>.8&&!(z>-376&&Math.abs(x-CREEK(z))<7)&&at(x,z,0)<.05&&keep(x,z,2.6)&&spotFree(x,z),free=(x,z)=>okT(x,z)&&Math.hypot(x,z-DOME_Z)<DOME_R-6;
 {const slots=[],used=[];const most=Math.max(...GROVE.map(g=>g[3]));
  for(let k=0;k<most;k++)for(const g of GROVE){if(k>=g[3])continue;for(let q=0;q<30;q++){const a=R()*TAU,d=Math.sqrt(R())*g[2],x=g[0]+Math.cos(a)*d*1.2,z=g[1]+Math.sin(a)*d;if(!free(x,z)||at(x,z,3)>.2||used.some(u=>Math.hypot(u[0]-x,u[1]-z)<3.3))continue;used.push([x,z]);slots.push([x,z]);break}}
  const M=new THREE.Matrix4();let i=0;
  for(const t of WOODT){if(t.gone||Math.hypot(t.x+51.291,t.z+323.524)<.1||i>=slots.length)continue;const[x,z]=slots[i++],dy=H(x,z)-H(t.x,t.z);
   for(const[im,j]of[[t.tk,t.i],[t.cr,t.j],[t.cr,t.j+1]]){im.getMatrixAt(j,M);M.elements[12]+=x-t.x;M.elements[13]+=dy;M.elements[14]+=z-t.z;im.setMatrixAt(j,M);im.instanceMatrix.needsUpdate=true;im.boundingSphere=null}
   t.x=t.c.x=x;t.z=t.c.z=z;t.c.y0+=dy;t.c.y1+=dy}
  for(const t of WOODT)if(!t.gone&&(at(t.x,t.z,0)>.2||at(t.x,t.z,3)>.3))woodsDrop(t);CG.n=-1;CTRY.moved=i}

 /* ---- scatter sets ---- */
 const vc=(g,c,m)=>{if(m)g.applyMatrix4(m);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){const q=typeof c==='function'?c(g.attributes.position.getY(i),i):col(c);a[i*3]=q.r;a[i*3+1]=q.g;a[i*3+2]=q.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g.index?g.toNonIndexed():g};
 const mv=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz));
 const grey=k=>{const c=new THREE.Color();c.setRGB(k,k,k);return c},join=gs=>{const g=mergeGeometries(gs,false);gs.forEach(q=>q.dispose());return g};
 const tri=(ps,cs)=>{const g=new THREE.BufferGeometry(),n=ps.length/3,nn=new Float32Array(ps.length),cc=new Float32Array(ps.length);for(let i=0;i<n;i++){nn[i*3+1]=1;const q=cs[i];cc[i*3]=q.r;cc[i*3+1]=q.g;cc[i*3+2]=q.b}g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('color',new THREE.BufferAttribute(cc,3));return g};
 /* grey vertices take the instance's colour, coloured ones keep their own; past rad the piece shrinks away; sway bends the tips */
 const setMat=(rad,sway,flat)=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,envMapIntensity:flat?.2:.6,side:flat?THREE.DoubleSide:THREE.FrontSide});m.customProgramCacheKey=()=>'ctry'+rad+sway+flat;
  m.onBeforeCompile=sh=>{sh.uniforms.cT=waterU.t;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float cT;')
   .replace('#include <color_vertex>','vColor=color*mix(vec3(1.),instanceColor,step(abs(color.r-color.g)+abs(color.g-color.b),.01));')
   .replace('#include <begin_vertex>','vec3 transformed=position;vec3 cO=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;'+(rad?`transformed*=1.-smoothstep(${F(rad*.7)},${F(rad*.97)},distance(cO.xz,cameraPosition.xz));`:'')+(sway?`transformed.xz+=vec2(sin(cT*1.7+cO.x*.31+cO.z*.17),cos(cT*1.3+cO.z*.27))*${F(sway)}*position.y*position.y;`:''));
   if(flat)sh.fragmentShader=sh.fragmentShader.replace('normal *= faceDirection;','').replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))};return m};
 const mkSet=(geo,L,rad,sway,flat,shadow)=>{if(!L.length)return;const n=L.length,im=new THREE.InstancedMesh(geo,setMat(flat?rad:0,sway,flat),n),mats=new Float32Array(n*16),cols=new Float32Array(n*3),xz=new Float32Array(n*2),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new V3(),P=new V3();
  L.forEach(([x,z,s,ry,c,sy=1,y],i)=>{M.compose(P.set(x,y===undefined?H(x,z)-.04:y,z),Q.setFromEuler(E.set(0,ry,0)),S.set(s,s*sy,s)).toArray(mats,i*16);const q=col(c);cols[i*3]=q.r;cols[i*3+1]=q.g;cols[i*3+2]=q.b;xz[i*2]=x;xz[i*2+1]=z});
  im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);im.count=0;im.visible=false;im.frustumCulled=false;im.castShadow=!!shadow;im.receiveShadow=true;im.matrixAutoUpdate=false;scene.add(im);CTRY.sets.push({im,n,mats,cols,xz,rad})};
 const K=LITE?.55:1,RG=LITE?25:36;
 /* long grass: five bent blades. flowers: three daisies. reeds: stalks, leaves, brown heads */
 const gGrass=(()=>{const p=[],c=[],a=grey(.5),b=grey(.82),d=grey(1.08);for(let k=0;k<5;k++){const t=k*2.51,r=.1+.05*(k%3),x=Math.cos(t)*r,z=Math.sin(t)*r,w=.075,px=-Math.sin(t)*w,pz=Math.cos(t)*w,h=.5+.14*((k*7)%4),lx=Math.cos(t)*h*.42,lz=Math.sin(t)*h*.42,mx=x+lx*.3,mz=z+lz*.3;
  p.push(x-px,0,z-pz,x+px,0,z+pz,mx+px*.8,h*.6,mz+pz*.8, x-px,0,z-pz,mx+px*.8,h*.6,mz+pz*.8,mx-px*.8,h*.6,mz-pz*.8, mx-px*.8,h*.6,mz-pz*.8,mx+px*.8,h*.6,mz+pz*.8,x+lx,h,z+lz);c.push(a,a,b,a,b,b,b,b,d)}return tri(p,c)})();
 const gFlower=(()=>{const p=[],c=[],s0=col('#3c8a2a'),s1=col('#57a838'),y=col('#ffb21f'),w=grey(1);for(let k=0;k<3;k++){const t=k*2.1+.4,x=Math.cos(t)*.24,z=Math.sin(t)*.24,h=.42+.13*k,q=.17+.02*(k%2),tx=.5*Math.cos(t),tz=.5*Math.sin(t);
  p.push(x*.4-.025,0,z*.4,x*.4+.025,0,z*.4,x,h,z, x*.5,.08,z*.5,x*.5+.2*Math.cos(t+1),.2,z*.5+.2*Math.sin(t+1),x*.7,.16,z*.7);c.push(s0,s0,s1,s0,s1,s1);
  for(let i=0;i<6;i++){const a=i/6*TAU,b=(i+1)/6*TAU,ax=Math.cos(a)*q,az=Math.sin(a)*q,bx=Math.cos(b)*q,bz=Math.sin(b)*q;p.push(x,h+.05,z,x+bx,h-.0-(bx*tx+bz*tz),z+bz,x+ax,h-(ax*tx+az*tz),z+az);c.push(y,w,w)}}return tri(p,c)})();
 const gReed=(()=>{const gs=[],st='#6b9a3c';for(let k=0;k<5;k++){const t=k*2.4,r=.12+.09*k,x=Math.cos(t)*r,z=Math.sin(t)*r,h=1.1+.28*((k*3)%4);gs.push(vc(new THREE.CylinderGeometry(.022,.035,h,3,1,true),st,mv(x,h/2,z)));if(k%5!==4)gs.push(vc(new THREE.CylinderGeometry(.065,.065,.3,5),'#6e4526',mv(x,h+.05,z)));}
  for(let k=0;k<4;k++){const t=k*1.6+.5;gs.push(vc(new THREE.ConeGeometry(.06,1.15,3,1,true),'#86b544',mv(Math.cos(t)*.24,.52,Math.sin(t)*.24,Math.sin(t)*.32,0,-Math.cos(t)*.32)))}return join(gs)})();
 const bark='#7a5230',gPine=join([vc(new THREE.CylinderGeometry(.2,.3,1.6,6,1,true),bark,mv(0,.7,0)),...[[1.9,2.5,2.3,.66],[1.5,2.2,3.7,.8],[1.02,2,5,.97]].map(([r,h,y,k])=>vc(new THREE.ConeGeometry(r,h,8),(Y)=>grey(k*(Y<y?.72:1.05)),mv(0,y,0)))]);
 const gCol=join([vc(new THREE.CylinderGeometry(.16,.22,1,6,1,true),bark,mv(0,.4,0)),vc(new THREE.LatheGeometry([[0,.6],[.66,.95],[.92,2.1],[.76,3.8],[.36,5.3],[0,6]].map(q=>new THREE.Vector2(...q)),7),Y=>grey(.62+Y*.075))]);
 const gBirch=join([vc(new THREE.CylinderGeometry(.13,.2,3.4,6,1,true),'#f3efe2',mv(0,1.6,0)),...[.8,1.7].map((y,i)=>vc(new THREE.CylinderGeometry(.19-i*.015,.192-i*.015,.1,6,1,true),'#4a4038',mv(.02,y,0))),...[[-.15,3.95,0,1.35],[.8,3.3,.3,1]].map(([x,y,z,r])=>vc(new THREE.SphereGeometry(r,7,5),Y=>grey(clamp(.66+(Y-2.6)*.17,.6,1.06)),mv(x,y,z)))]);
 /* trees go in with the solid things: grey vertices take the tree's colour */
 const solid=(g,c,x,y,z,s,sy)=>{const b=bin(x,z),P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,q=col(c),o=b.p.length/3;Mt.compose(Pv.set(x,y,z),Qt.setFromEuler(Et.set(0,R()*TAU,0)),Sv.set(s,s*sy,s));Nm.getNormalMatrix(Mt);
  for(let i=0;i<P.count;i++){vt.fromBufferAttribute(P,i).applyMatrix4(Mt);b.p.push(vt.x,vt.y,vt.z);vt.fromBufferAttribute(N,i).applyMatrix3(Nm).normalize();b.n.push(vt.x,vt.y,vt.z);const r=C.getX(i),g=C.getY(i),l=C.getZ(i),k=Math.abs(r-g)+Math.abs(g-l)<.01;b.c.push(k?r*q.r:r,k?g*q.g:g,k?l*q.b:l);b.i.push(o+i)}};
 const TP=[],TC=[],TB=[],GR=[],FL=[],RD=[];
 const tree=(L,x,z,s,c,sy=1,r=.32)=>{if(!spotFree(x,z)||roadD(x,z)<6.2||H(x,z)<.6)return false;const y=H(x,z)-.12;L.push([x,z]);solid(L===TP?gPine:L===TC?gCol:gBirch,c,x,y,z,s,sy);colCyl(x,z,r*s,y,y+3*s,{woods:1});return true};
 const pines=['#2f7d46','#37894a','#2a7050'],cyp=['#2f7f3c','#38883f'],pop=['#5fae3a','#6cba42'],bir=['#86c940','#9ad24e'],blos=['#ffb3d3','#ffa3c8'];
 /* pinewoods on the two far hills: a dark skyline to walk toward */
 for(const[cx,cz,rx,rz,n]of[[-196,-428,25,17,26],[194,-430,24,16,22],[-66,-478,20,6,8]]){blob(cx,cz,rx*1.1,rz*1.1,2);for(let k=0,q=0;k<n&&q<300;q++){const a=R()*TAU,d=Math.sqrt(R()),x=cx+Math.cos(a)*d*rx,z=cz+Math.sin(a)*d*rz;if(!okT(x,z)||Math.abs(Math.hypot(x,z-DOME_Z)-DOME_R)<3||TP.some(t=>Math.hypot(t[0]-x,t[1]-z)<3.9))continue;if(tree(TP,x,z,rr(.95,1.6),pines[k%3],rr(.95,1.2)))k++}}
 /* cypresses in pairs up the cemetery's walk, and two at each end of its back wall */
 for(let i=0;i<6;i++)for(const s of[-1,1])tree(TC,-50.18+s*4.3,-330-i*8.6,1.02+.02*i,cyp[(i+(s>0))%2]);
 for(const x of[-65.3,-61.6,-38.8,-35.1])tree(TC,x,-410.6,1.12,cyp[0]);
 /* a poplar windbreak behind the maze */
 for(let i=0;i<9;i++)if(i!==4)tree(TC,-98+i*5.2,-456.5-Math.sin(i*.7)*.8,rr(1.35,1.6),pop[i%2]);
 for(const[x,z]of[[128.5,-403],[151,-404],[155,-411]])tree(TC,x,z,1.25,pop[0]);
 /* birches along the creek and the lane, blossom at the garden and where paths meet */
 for(const[x,z,b]of[[-139,-354,0],[-136.5,-359,0],[-141.5,-362.5,1],[-164,-353,0],[-167.5,-357.5,0],[-161,-361,0],[-159,-371,0],[-155,-377,0],[-146,-379.5,1],[-171,-332,0],[-175,-326.5,0],[-28,-411,0],[-41,-409.5,0],[-15.5,-344.5,1],[-19.5,-348.5,1],[52,-377.5,1],[56.5,-381,1],[49,-391,1],[57,-399.5,1],[88,-411.5,1],[95,-404,1],[-112,-331,1],[-110,-337,1],[112,-326,0],[115.5,-331,0],[190.5,-327,1],[187.5,-322,1],[15,-462,0],[172,-340,0]])tree(TB,x,z,rr(.95,1.3),b?blos[TB.length%2]:bir[TB.length%2]);

 /* ---- grass and flowers in the meadows ---- */
 const gcol=['#6fbf3a','#8ccc46','#a5d24e','#7cc440'],okG=(x,z)=>roadD(x,z)>5.3&&H(x,z)>.72&&at(x,z,0)<.25&&!(z>-375&&Math.abs(x-CREEK(z))<4.2)&&spotFree(x,z);
 const tuft=(x,z,s)=>GR.push([x,z,s,R()*TAU,gcol[R()*4|0]]),clump=(x,z,n,r,s=1)=>{for(let i=0;i<n*K;i++){const a=R()*TAU,d=Math.sqrt(R())*r,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(okG(X,Z))tuft(X,Z,s*rr(.9,1.5))}};
 const posy=(x,z,n,r,c)=>{for(let i=0;i<n*K;i++){const a=R()*TAU,d=Math.sqrt(R())*r,X=x+Math.cos(a)*d*1.35,Z=z+Math.sin(a)*d;if(okG(X,Z))FL.push([X,Z,rr(.95,1.5),R()*TAU,c])}};
 for(const[x,z,rx,rz,cs,nd]of MEAD){const n=rx*rz*PI*.3*K;for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R())*1.02,X=x+Math.cos(a)*d*rx,Z=z+Math.sin(a)*d*rz;if(vns(X*.16,Z*.16)<.34||!okG(X,Z))continue;tuft(X,Z,rr(.9,1.7))}
  for(let k=0;k<nd;k++){const a=(k+R()*.7)/Math.max(1,nd)*TAU,d=rr(.25,.85);posy(x+Math.cos(a)*d*rx,z+Math.sin(a)*d*rz,rr(20,34),rr(2,3.4),cs[k%cs.length])}}
 function vns(x,z){const h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),w=g*g*(3-2*g);return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),w)}
 for(const g of GROVE){clump(g[0],g[1],16,g[2]*1.15,.9);posy(g[0]+g[2],g[1]+g[2]*.6,9,1.6,WT)}
 for(const t of[...TB,...TC])clump(t[0],t[1],4,1.1,.8);

 SM=1;
 /* rocks, in twos and threes */
 const RK=['#a09c92','#8f9196','#b0aa9c'],rock=(x,z,r,c=RK[R()*3|0],moss)=>{const y=H(x,z);put(r>1.05?SP:S5,c,x,y+r*.18,z,rr(-.3,.3),R()*TAU,rr(-.3,.3),r,r*rr(.6,.8),r*rr(.75,1));if(moss)put(S5,'#7fae48',x-.05*r,y+r*.55,z,0,R()*TAU,0,r*.7,r*.28,r*.62);if(r>.85&&spotFree(x,z)&&keep(x,z,1.2+r))colCyl(x,z,r*.72,y-.5,y+r*.72)};
 const rocks=(x,z,r=1)=>{rock(x,z,r,undefined,1);rock(x+r*1.25,z+r*.5,r*.6);if(R()<.7)rock(x-r*.7,z+r*1.15,r*.42);clump(x,z,7,r*1.9)};
 for(const[x,z,r]of[[-22,-352,.9],[-86,-374,1.1],[-172,-412,1.4],[33,-364,1.1],[60,-374,.9],[112,-406,1.1],[158,-372,1.2],[196,-420,1.5],[-196,-420,1.5],[-140,-440,1],[80,-440,1.2],[190,-352,.8],[-222,-366,1.2],[12,-470,.8],[-20,-470,.9],[60,-478,1.3],[-88,-478,1.2]])rocks(x,z,r);

 /* ---- post and rail fence along a line, standing on the real ground ---- */
 const fence=(pts,c='#9a7248',solid=1)=>{for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/2.7));
  for(let k=0;k<=n;k++){const x=lerp(ax,bx,k/n),z=lerp(az,bz,k/n);if(k<n||i===pts.length-2)box(shade(c,.86),x,H(x,z)+.5,z,.2,1.35,.2,0,Math.atan2(bx-ax,bz-az)+rr(-.1,.1),0)}
  for(let k=0;k<n;k++){const x=lerp(ax,bx,k/n),z=lerp(az,bz,k/n),X=lerp(ax,bx,(k+1)/n),Z=lerp(az,bz,(k+1)/n);for(const h of[.48,.94])beam(c,x,H(x,z)+h+rr(-.03,.03),z,X,H(X,Z)+h+rr(-.03,.03),Z,.09,.15);
   if(solid)colBox((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z)/2,.1,H((x+X)/2,(z+Z)/2)-.4,Math.max(H(x,z),H(X,Z))+1.08,-Math.atan2(Z-z,X-x))}}};

 /* ================= the cemetery ================= */
 {const g=OUT.cem;if(g){const gx=g.position.x,gy=g.position.y,gz=g.position.z,iron='#2c2c33',hexOf=m=>m.material&&m.material.color?m.material.color.getHexString():'';
  /* the identical cubes, the fence (level, so its west end floated 60 cm up and its rail barred the gate) and the buried open grave go */
  for(const m of g.children.slice()){const h=hexOf(m);if(!m.isMesh)continue;const thin=h==='2a2a30'&&!(Math.abs(m.position.z+8.7)<.2);if(h==='9a9a9e'||thin||(m.position.z>8&&m.position.x>5))g.remove(m)}
  for(const m of g.children)if(m.isGroup&&m.position.x===-9)m.position.y=H(gx-9,gz+9)-gy-.15;
  const ST=['#a7a59d','#8f9399','#bcb6a8','#7f878c'],stones=COLS.filter(c=>c.k==='box'&&c.hx===.45&&c.hz===.14&&Math.abs(c.x-gx)<13&&Math.abs(c.z-gz)<16);
  stones.forEach((c,i)=>{const y=H(c.x,c.z),h=c.y1-y,k=[0,1,2,0,3,2,0,4,1,2,3][(i*7+(i/6|0))%11],s=ST[(i*5+(i>>2))%4],lt=shade(s,1.13),dk=shade(s,.82);fr(c.x,y,c.z,rr(-.05,.05));const tz=i%4===1?rr(.05,.1)*(i%8<4?1:-1):0,tx=i%5===2?-.07:0;
   box(dk,0,.03,0,1.02,.26,.44);
   if(k===0){box(s,0,(h-.42)/2,0,.86,h-.4,.24,tx,0,tz);put(HC,s,-tz*(h-.43),h-.43,tx*(h-.43),PI/2+tx,0,tz,.43,.24,.43);box(lt,0,h*.46,.125,.58,h*.42,.02,tx,0,tz)}
   else if(k===1){box(s,0,.24,0,.72,.3,.34);box(s,0,h/2,0,.2,h,.18,tx,0,tz);box(s,-tz*h*.7,h*.7,0,.74,.2,.18,tx,0,tz)}
   else if(k===2){box(s,0,(h-.15)/2,0,.82,h-.15,.24,tx,0,tz);box(lt,-tz*h,h-.08,0,.96,.16,.36,tx,0,tz);box(lt,0,h*.48,.125,.54,h*.4,.02,tx,0,tz)}
   else if(k===3)for(const q of[-.24,.24]){const hh=q<0?h:h-.14;box(s,q,(hh-.21)/2,0,.42,hh-.21,.22);put(HC,s,q,hh-.21,0,PI/2,0,0,.21,.22,.21)}
   else{box(s,0,.26,0,.66,.34,.4);put(C4,s,0,.42+(h-.6)/2,0,0,PI/4,0,.27,h-.6,.27);put(CO,lt,0,h-.09,0,0,0,0,.17,.2,.17)}
   if(i%3===0)put(S5,'#7ba447',(i%2?.22:-.24),h-.05,0,0,0,0,.24,.09,.17);if(i%4===0)put(S5,'#7ba447',.34,.2,.14,0,0,0,.2,.14,.12);
   if(i%5===0||i%7===3){const cc=[PK,WT,YL,VI][i%4];for(let q=0;q<2;q++)FL.push([c.x+(q-.5)*.5,c.z+.5,rr(.7,.95),R()*TAU,cc])}
   if(i%3!==1){GR.push([c.x+(i%2?.5:-.5),c.z+.1,.75,R()*TAU,gcol[i%4]])}});
  /* the fence, on the ground, with a real gate */
  fr0();const E2=[[-12,-15],[-12,15],[-2.6,15]],E3=[[12,-15],[12,15],[2.6,15]],E1=[[-12,-15],[12,-15]];
  for(const ln of[E1,E2,E3])for(let i=0;i<ln.length-1;i++){const[a,b]=ln[i],[c,d]=ln[i+1],L=Math.hypot(c-a,d-b),n=Math.round(L/2.4),X=t=>gx+lerp(a,c,t),Z=t=>gz+lerp(b,d,t);
   for(let k=0;k<n;k++){const x0=X(k/n),z0=Z(k/n),x1=X((k+1)/n),z1=Z((k+1)/n),y0=H(x0,z0),y1=H(x1,z1);for(const h of[.24,.98])beam(iron,x0,y0+h,z0,x1,y1+h,z1,.06);
    for(let q=0;q<4;q++){const x=lerp(x0,x1,q/4),z=lerp(z0,z1,q/4),y=lerp(y0,y1,q/4);put(PK4,iron,x,y+(q?.6:.62),z,0,0,0,q?.05:.12,q?1.2:1.4,q?.05:.12);put(CT,q?iron:'#c8a038',x,y+(q?1.28:1.4),z,0,0,0,q?.07:.1,.2,q?.07:.1)}
    colBox((x0+x1)/2,(z0+z1)/2,L/n/2,.08,Math.min(y0,y1)-.4,Math.max(y0,y1)+1.2,Math.abs(c-a)<.1?PI/2:0)}}
  SM=0;for(const s of[-1,1]){const x=gx+s*2.6,z=gz+15,y=H(x,z);rbox('#b9b3a6',x,y+1,z,.8,2.5,.8,.08);box('#d2ccbe',x,y+2.3,z,1,.22,1);ball('#d2ccbe',x,y+2.72,z,.36);colBox(x,z,.4,.4,y-.4,y+2.4);clump(x,z+.6,4,.9,.8);
   /* the gate stands open */
   const gz1=z-1.1;for(let q=0;q<5;q++)box(iron,x-s*.45,y+.75+.12*Math.sin(q/4*PI),gz1+.9-q*.42,.05,1.3+.24*Math.sin(q/4*PI),.05);for(const h of[.3,1.2])box(iron,x-s*.45,y+h,gz1+.06,.06,.06,1.8)}
  /* the mausoleum: steps, corner piers, a cornice, two doors with rings, urns, ivy */
  SM=0;{fr(gx,gy,gz);const m1='#d8d3c8',m2='#e9e5da',m3='#b8b2a5';for(const x of[-2.85,2.85])for(const z of[-8.95,-13.05])box(m2,x,1.4,z,.62,3.7,.62);
   box(m2,0,3.28,-8.72,6.5,.3,.34);box(m2,0,3.28,-13.28,6.5,.3,.34);for(const x of[-3.05,3.05])box(m2,x,3.28,-11,.34,.3,4.4);box(m3,0,.1,-8.72,6.3,.5,.3);
   box(m3,0,-.06,-7.9,4.4,.36,1.7);box(m1,0,.06,-8.25,3.6,.42,1);{const c=colBox(gx,gz-7.95,2.2,.85,gy-.6,gy+.12)}
   box(iron,0,1.35,-8.62,.07,2.6,.05);for(const s of[-1,1]){for(const y of[.75,1.95])box('#44444e',s*.5,y,-8.63,.72,.95,.04);put(TO,'#c8a038',s*.2,1.36,-8.58,0,0,0,.1);
    put(C10,m2,s*3.75,.42,-8.1,0,0,0,.3,.12,.3);put(C4,m2,s*3.75,.66,-8.1,PI,0,0,.42,.6,.42);for(let q=0;q<5;q++)put(I0,[PK,WT,VI][q%3],s*3.75+Math.cos(q*1.26)*.2,1.04,-8.1+Math.sin(q*1.26)*.2,q,q,0,.15);put(S5,'#4f9a3a',s*3.75,.95,-8.1,0,0,0,.26)}
   for(let q=0;q<12;q++)put(I0,['#4f9a3a','#5dab42','#3f8534'][q%3],-3.12+rr(-.03,.1),.2+q*.24,-9.6-(q%3)*.75-rr(0,.4),0,R()*6,0,.16,.32,.42);fr0()}
  SM=1;/* the open grave: earth heaped on two sides, a dark hole, a spade */
  {const x=gx+6.2,z=gz+10,y=Math.max(H(x-.6,z-1.1),H(x+.6,z+1.1),H(x+.6,z-1.1));const ry=0;box('#241812',x,y+.03,z,1.2,.06,2.2);box('#6d4c2e',x-.68,y+.02,z,.2,.16,2.5);box('#6d4c2e',x+.68,y+.02,z,.2,.16,2.5);for(const s of[-1,1])box('#6d4c2e',x,y+.02,z+s*1.18,1.5,.16,.2);
   for(let q=0;q<6;q++)put(S5,q%2?'#7a5636':'#6a4a2c',x+1.55+rr(-.2,.25),y+.08,z-1.1+q*.42,0,R()*6,0,rr(.45,.6),rr(.32,.5),.45);beam('#8a6a48',x+1.5,y+.3,z+.2,x+1.85,y+1.7,z+.3,.06);box('#8f9399',x+1.47,y+.36,z+.19,.28,.4,.05,0,.2,.2);box('#8a6a48',x+1.87,y+1.7,z+.3,.3,.06,.06)}
  /* crows on the fence */
  for(const[lx,lz,ry]of[[-12,6.2,.6],[-12,3.9,-.4],[12,-3.1,2.4],[6.3,15,3],[-6.9,-15,.3],[-9.1,9.3,1.2]]){const x=gx+lx,z=gz+lz,t=lx===-9.1;fr(x,H(x,z)+(t?4.1:1.4),z,ry);const b='#20222c';put(S5,b,0,.16,0,.3,0,0,.14,.15,.26);ball(b,0,.34,.17,.11);put(CO,'#d8a030',0,.33,.32,PI/2,0,0,.035,.14,.035);box(b,0,.12,-.32,.11,.03,.26,.2);for(const s of[-1,1])box('#f4f1e6',s*.075,.37,.24,.03,.03,.03);fr0()}
  blob(gx,gz,15,18,2,.42);path([[gx,gz+15],[gx,gz+3],[gx,gz-2]],1);path([[gx,gz-1],[gx-1.6,gz-4.6],[gx-1.3,gz-8]],.7);path([[gx,gz-1],[gx+1.6,gz-4.4],[gx+1.3,gz-8]],.7)}}

 /* ================= June's farm: the Back Forty ================= */
 {const wood='#9a7248',wh='#f4efe4';
  /* the barn's road side: it was a blank red wall */SM=0;
  {const x=-41.3,z=-434,y=H(x,z);fr(x,y,z,-PI/2);const f=-3.56;box(wh,0,1.75,f,3.9,3.7,.12);box('#a32a24',0,1.7,f-.05,3.5,3.4,.1);box(wh,0,1.7,f-.12,.16,3.4,.06);for(const s of[-1,1]){box(wh,s*.9,1.7,f-.12,.14,3.75,.05,0,0,s*.46);box(wh,s*.9,1.7,f-.12,.14,3.75,.05,0,0,-s*.46)}
   for(const q of[f-.24,3.86]){const o=q<0?-1:1;box(wh,0,5.35,q+(q<0?0:0),1.7,1.6,.1);box('#3a2420',0,5.35,q+o*.05,1.35,1.25,.08);put(IC,'#e6c55e',0,4.95,q+o*.08,0,0,0,.6,.35,.2)}
   for(const a of[-4.5,4.5])for(const b of[-3.5,3.5])box(wh,a,2,b,.22,4.4,.22);box(wh,0,4.15,-3.55,9.1,.2,.14);
   box(wh,0,7.75,0,1.1,1,1.1);put(C4,'#4a4a52',0,8.6,0,0,PI/4,0,1,.8,1);cyl('#4a4a52',0,9.4,0,.04,1);box('#c8a038',.1,9.6,0,1,.08,.06);put(CO,'#c8a038',.7,9.6,0,0,0,-PI/2,.14,.3,.05);fr0()}SM=1;
  /* hay: June's bale has her sun hat on */
  const bale=(x,z,ry,hat)=>{const y=Math.min(H(x-.5,z),H(x+.5,z),H(x,z));fr(x,y,z,ry);put(CB,'#e0bd55',0,.86,0,0,0,PI/2,.95,1.5,.95);for(const s of[-1,1])put(CD,'#e0bd55',s*.75,.86,0,0,s<0?PI:0,0,1,.95,.95);for(const s of[-1,1]){for(const[c,q,o]of[['#f0d88e',.84,.76],['#c9a03e',.6,.768],['#f0d88e',.5,.776],['#c9a03e',.26,.784],['#f0d88e',.16,.792]])put(CD,c,s*o,.86,0,0,s<0?PI:0,0,1,q,q)}for(const s of[-.42,.42])put(CB,'#b98f35',s,.86,0,0,0,PI/2,.965,.07,.965);
   if(hat){put(C10,'#f0d890',.05,1.86,0,.06,0,-.08,1.05,.07,1.05);put(SP,'#f0d890',.05,1.9,0,0,0,-.08,.55,.5,.55);put(C10,'#e86a5a',.05,1.98,0,0,0,-.08,.565,.16,.565)}fr0();colBox(x,z,.75,.8,y-.3,y+1.72,ry);clump(x,z,5,1.3,.7)};
  bale(-22.5,-430.5,.4,1);bale(-27,-437.5,1.2);bale(-33.5,-429.5,-.3);bale(-19.5,-441,.9);bale(-30.5,-443,.2);bale(-36,-422.2,1.5);
  /* the fence line down both sides of the lane, open at the road */
  fence([[-17.5,-420.7],[-30,-415.6],[-37,-412.9]]);fence([[-17.5,-427.6],[-17.6,-443.5]]);fence([[-17.5,-427.6],[-25,-426.4],[-33.5,-422.6]]);fence([[-50.5,-411.8],[-66,-411.2],[-79,-414.2],[-86,-418.6]]);fence([[-82.6,-447.5],[-86,-440],[-86,-430]]);
  /* a farm gate over the lane with the maze's own sign on it */
  {const x=-17.5,a=-420.7,b=-427.6,y=Math.max(H(x,a),H(x,b));for(const z of[a,b]){box('#7d5a38',x,H(x,z)+2.1,z,.34,4.6,.34);colBox(x,z,.17,.17,y-.6,y+4.2)}box('#7d5a38',x,y+4.2,(a+b)/2,.3,.34,8);
   let sm=null;world.traverse(m=>{if(!sm&&m.isMesh&&m.material.map&&m.geometry.type==='PlaneGeometry'&&m.parent&&Math.hypot(m.parent.position.x+70,m.parent.position.z+445.9)<3)sm=m.material});
   box('#7d5a38',x,y+3.35,(a+b)/2,.1,1.24,3.8);if(sm)for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.125),sm);m.position.set(x+s*.07,y+3.35,(a+b)/2);m.rotation.y=s*PI/2;world.add(m)}
   for(const s of[-1.4,1.4])box('#3a3a40',x,y+4,(a+b)/2+s,.04,.3,.04);
   /* Z + J, carved into the fence */
   const t=canvasTex(128,64,(c,w,h)=>{c.fillStyle='#a87e50';c.fillRect(0,0,w,h);c.strokeStyle='rgba(90,58,30,.35)';for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,8+i*13);c.lineTo(w,5+i*14);c.stroke()}c.fillStyle='#4a2e18';c.font='900 40px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('Z + J',w/2,h/2+2)});
   const zj=add(new THREE.BoxGeometry(.06,.5,1),new THREE.MeshStandardMaterial({map:t,roughness:.85}),world,[-17.36,H(-17.5,-432)+.74,-432.3]);zj.castShadow=false}
  /* the crop: ridges with June's zucchini */
  for(let r=0;r<5;r++){const z=-435.2+r*3.2;for(let k=0;k<6;k++){const x0=-101.6+k*2.9,x1=x0+2.9;beam('#8a6239',x0,H(x0,z)+.02,z,x1,H(x1,z)+.02,z,.9,.34)}
   for(let k=0;k<9;k++){const x=-100.9+k*1.98+(r%2)*.7,y=H(x,z)+.2;if(R()<.12)continue;put(I0,['#4f9f38','#3f8a34','#62b044'][(r+k)%3],x,y+.16,z,0,R()*6,.2,.52,.3,.52);if((r*3+k)%3===0)put(S5,'#2f6e35',x+.45,y+.12,z+.3,0,R()*6,PI/2,.13,.38,.13)}}
  /* windmill hill */SM=0;
  {const x=-104,z=-462.5,y=H(x,z)-.2,h=11,T='#b8bfc6';for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){beam('#8d959d',x+a*1.5,y,z+b*1.5,x+a*.35,y+h,z+b*.35,.16);const[c,d]=[-b,a];for(let q=0;q<4;q++){const t0=q/4,t1=(q+1)/4,w0=lerp(1.5,.35,t0),w1=lerp(1.5,.35,t1);beam('#a5adb5',x+a*w1,y+h*t1,z+b*w1,x+c*w1,y+h*t1,z+d*w1,.08);if(q<3)beam('#a5adb5',x+a*w0,y+h*t0,z+b*w0,x+c*w1,y+h*t1,z+d*w1,.06)}}
   colBox(x,z,1.3,1.3,y-.5,y+7);put(C10,'#7d5a38',x,y+h+.05,z,0,0,0,.75,.14,.75);const ry=.9;fr(x,y+h+.55,z,ry);cyl('#5a626a',0,0,0,.2,1.8,PI/2);box('#ef4b4b',0,.1,-1.9,.08,1.1,1.3);box('#5a626a',0,0,-1,.08,.08,1);fr0();
   const gs=[];for(let q=0;q<10;q++)gs.push(vc(new THREE.BoxGeometry(.62,1.55,.07),q%2?'#f6f2e8':'#e9e3d4',mv(0,0,0,0,0,q/10*TAU).multiply(mv(0,1.45,0,0,.42,0))));gs.push(vc(new THREE.CylinderGeometry(.3,.3,.3,10),'#ef4b4b',mv(0,0,.05,PI/2)));gs.push(vc(new THREE.TorusGeometry(1.5,.05,4,20),T));
   const m=new THREE.Mesh(join(gs),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}));m.castShadow=true;const[rx,rz]=wl(x,z,ry,0,1.05);m.position.set(rx,y+h+.55,rz);m.rotation.set(0,ry,0,'YXZ');scene.add(m);CTRY.rotor=m;SM=1;rocks(x+3,z+2,.8)}}

 /* ================= the road north ================= */
 SM=0;{const L=[[-13,-412],[13,-424],[-13,-436],[13,-448]];
  for(const[x,z]of L){const g=world.children.find(o=>o.isGroup&&Math.abs(o.position.x-x)<.1&&Math.abs(o.position.z-z)<.1&&Math.abs(Math.abs(o.rotation.y)-PI/2)<.01);if(!g)continue;const y=g.position.y;
   /* the back of a billboard is a billboard too: same poster on both sides, and a frame, struts and footings */
   let pm=null;g.traverse(m=>{if(m.isMesh&&m.material.map)pm=m});const s=x<0?-1:1;
   if(pm){const m=new THREE.Mesh(pm.geometry,pm.material);m.position.set(x+s*.475,y+6.85,z);m.rotation.y=s*PI/2;world.add(m)}
   fr(x,y,z,g.rotation.y);for(const q of[5.14,8.56])box('#3c4048',0,q,-.3,8.7,.16,.42);for(const q of[-4.28,4.28])box('#3c4048',q,6.85,-.3,.16,3.5,.42);for(const q of[-2.8,2.8]){beam('#5a5a62',q,4.6,-.3,q,H(...wl(x,z,g.rotation.y,q,-2.6))-y-.1,-2.6,.16);put(C10,'#a9a59b',q,.05,-.3,0,0,0,.55,.5,.55)}
   beam('#6a6a72',-2.8,1,-.3,2.8,4.6,-.3,.1);beam('#6a6a72',2.8,1,-.3,-2.8,4.6,-.3,.1);for(const q of[-2.6,0,2.6]){beam('#3c4048',q,8.6,-.2,q,9.1,.9,.07);put(C4,'#e8e2d2',q,9.02,1,0,PI/4,0,.26,.24,.26)}fr0();clump(x-s*.2,z,14,3.2,.95);posy(x-s*1.4,z+(x<0?2.4:-2.4),14,1.2,x<0?YL:PK)}}

 /* ================= the Standpipe: the pipe that feeds it, coming up the hill beside the path ================= */
 SM=0;{const T='#2f8f8a',W='#f2efe8',P=[];for(let i=0;i<=17;i++){const t=i/17,x=lerp(138.2,143.6,t)+Math.sin(t*5)*.9,z=lerp(-362,-409.5,t);P.push([x,z,H(x,z)+.12])}
  for(let i=0;i<17;i++){const[a,b,h]=P[i],[c,d,k]=P[i+1],L=Math.hypot(c-a,d-b,k-h),ry=Math.atan2(c-a,d-b),tilt=Math.asin((k-h)/L);Et.order='YXZ';put(CB,T,(a+c)/2,(h+k)/2,(b+d)/2,PI/2-tilt,ry,0,.62,L+.12,.62);if(i%3===0)put(CB,W,a,h,b,PI/2-tilt,ry,0,.76,.34,.76);Et.order='XYZ';
   colBox((a+c)/2,(b+d)/2,.5,L/2,Math.min(h,k)-1,(h+k)/2+.55,ry);if(i%3===1)clump(a,b,6,1.3,.8)}
  const[a,b,h]=P[0];rbox('#b9b3a6',a,h+.1,b+.4,3.2,2,1.1,.1);box('#d2ccbe',a,h+1.15,b+.4,3.5,.2,1.35);colBox(a,b+.4,1.6,.55,h-1,h+1.25);
  cyl('#8a9199',a,h+1.5,b+.4,.1,.7);put(TO,'#ef4b4b',a,h+1.95,b+.4,PI/2-.35,0,0,.62,.62,.5);for(let q=0;q<3;q++)box('#ef4b4b',a,h+1.95,b+.4,1.2,.08,.1,-.35,q/3*PI,0);put(C10,'#ef4b4b',P[17][0],P[17][2],P[17][1],PI/2,0,0,.8,.3,.8);rocks(a+2.6,b+1.4,.7);posy(a-1.8,b+1.8,16,1.3,VI)}

 /* ================= the Sprinkler Garden: a giant tap by the road and its hose, all the way to the sprinkler ================= */
 {const x=11.5,z=-377.5,y=H(x,z)-.1,br='#d8a93a',bd='#b98a28';fr(x,y,z,.5);cyl('#8d959d',0,1.7,0,.3,3.8);put(C10,'#b9b3a6',0,.1,0,0,0,0,.8,.5,.8);put(C10,br,0,3.6,.25,PI/2,0,0,.48,1.7,.48);put(C10,bd,0,3.6,-.55,PI/2,0,0,.62,.24,.62);put(C10,br,0,3.15,1.05,0,0,0,.36,1.1,.36);put(C10,bd,0,2.62,1.05,0,0,0,.44,.2,.44);
  put(C10,br,0,4.2,.3,0,0,0,.2,.6,.2);box('#ef4b4b',0,4.6,.3,1.9,.26,.42);for(const s of[-1,1])put(C10,'#ef4b4b',s*.95,4.6,.3,0,0,0,.3,.28,.3);fr0();colCyl(x,z,.34,y,y+3.1);{const[a,b]=wl(x,z,.5,0,.25);colBox(a,b,.48,.95,y+3.1,y+4.08,.5)}
  const[hx,hz]=wl(x,z,.5,0,1.05),pts=[new V3(hx,y+2.55,hz),new V3(hx+.05,y+1.3,hz+.1)];for(const[a,b]of[[hx+.8,hz+.9],[16.5,-379.5],[23,-383],[30,-381.5],[37,-386],[45,-386.5],[50,-394.5],[58,-394],[62,-388.7],[66,-389]])pts.push(new V3(a,H(a,b)+.1,b));
  const cv=new THREE.CatmullRomCurve3(pts),N=LITE?50:84,tg=new THREE.TubeGeometry(cv,N,.2,6);{const p=tg.attributes.position,q=new V3();for(let i=0;i<=N;i++){cv.getPointAt(i/N,q);const lift=i/N<.09?0:H(q.x,q.z)+.1-q.y;for(let j=0;j<7;j++)p.setY(i*7+j,p.getY(i*7+j)+lift)}}
  /* cut the hose into the map's cells so each piece is culled with its ground */SM=0;
  {const ix=tg.index.array,p=tg.attributes.position,n=tg.attributes.normal,q=col('#46b04a'),q2=col('#e9f2d8');for(let i=0;i<ix.length;i+=3){const v=ix[i],b=bin(p.getX(v),p.getZ(v));for(let j=0;j<3;j++){const w=ix[i+j],c=w%7===1||w%7===2?q2:q;b.i.push(b.p.length/3);b.p.push(p.getX(w),p.getY(w),p.getZ(w));b.n.push(n.getX(w),n.getY(w),n.getZ(w));b.c.push(c.r,c.g,c.b)}}tg.dispose()}
  posy(x-1.8,z+1.6,14,1.2,PK);clump(x,z,8,1.6,.8)}

 SM=1;
 /* ================= lane ropes up to Lost and found and the Floatie Run ================= */
 const rope=(pts,every=1.1)=>{for(let i=0;i<pts.length;i++){const[x,z]=pts[i],y=H(x,z);cyl('#f4f1ea',x,y+.55,z,.09,1.3);ball('#ffc83d',x,y+1.24,z,.14);if(i===pts.length-1)break;const[X,Z]=pts[i+1],Y=H(X,Z),n=Math.round(Math.hypot(X-x,Z-z)/every);for(let k=1;k<n;k++){const t=k/n,h=lerp(y,Y,t)+1.05-Math.sin(t*PI)*.32;put(CR,k%2?'#ef4b4b':'#fbf8f0',lerp(x,X,t),h,lerp(z,Z,t),0,0,PI/2,.15,.44,.15)}beam('#2a78d8',x,y+1.05,z,(x+X)/2,(y+Y)/2+.73,(z+Z)/2,.04);beam('#2a78d8',(x+X)/2,(y+Y)/2+.73,(z+Z)/2,X,Y+1.05,Z,.04)}};
 rope([[-129.8,-374],[-131.6,-380],[-133.4,-386],[-135.8,-391.5]]);rope([[-124.6,-374.5],[-126.4,-380.5],[-128,-386.5],[-129.2,-392]]);rope([[173.8,-315],[176,-321],[178,-327],[179,-333]]);rope([[180.6,-313],[182.8,-319],[184.8,-325],[186,-331.5]]);
 /* odd pool toys at the edge of the sand: rings, a stack of kickboards, goggles (the same red, white, yellow, blue as the big ones) */
 const swim=(x,z,r,c,rx,ry)=>{const y=H(x,z)+(rx?r*.95:.16);put(TO,c,x,y,z,PI/2+rx,0,ry,r,r,r*1.25)};
 swim(-124,-398.5,.85,'#ffc83d',0,0);swim(-122.6,-399.6,.6,'#ff8fb8',0,0);swim(-150.5,-396,.9,'#2a78d8',0,0);swim(188.2,-336.6,.9,'#ff8fb8',0,0);swim(188.2,-336.6,.86,'#ff8fb8',0,0);swim(176.2,-340.5,.75,'#5fc44a',0,0);
 for(let k=0;k<4;k++)box(['#2a78d8','#ffc83d','#ef4b4b','#5fc44a'][k],-123,H(-123,-404)+.12+k*.2,-404,1.5,.19,.95,0,.2+k*.35,0);
 {const x=-147,z=-388,y=H(x,z);fr(x,y,z,.5);for(const s of[-1,1]){put(TO,'#2a78d8',s*.62,.6,0,0,0,0,.52,.42,.8);put(C10,'#8fd8ea',s*.62,.6,0,PI/2,0,0,.46,.1,.36)}box('#2a78d8',0,.68,0,.3,.16,.16);put(TO,'#202028',0,.35,-.9,PI/2,0,0,1,.9,.3);fr0()}

 /* ================= the glitch blocks: the grass near the void has gone to squares ================= */
 {const q=['#ff2bd6','#1a1028','#2bfff0','#1a1028','#7a2bff'];for(let i=0;i<46;i++){const a=R()*TAU,d=8.6+R()*R()*11,x=Math.round((-34+Math.cos(a)*d)*2)/2,z=Math.round((-462+Math.sin(a)*d)*2)/2;if(at(x,z,0)>.3||roadD(x,z)<6||!keep(x,z,.8)||!spotFree(x,z))continue;const s=[.5,.5,1][i%3];box(q[i%5],x,H(x,z)+(i%6===0?.22:.03),z,s,i%6===0?.5:.12,s)}
  /* two trees that loaded wrong */
  for(const[x,z,s]of[[-45,-455,1],[-24.5,-470.5,1.25],[-47.5,-467,.8]]){if(!spotFree(x,z))continue;const y=H(x,z);fr(x,y,z);const B=(c,a,b,d,w,h=w)=>box(c,a*s,b*s,d*s,w*s,h*s,w*s);B('#7a5230',0,1.2,0,.6,2.6);B('#3f9a3a',0,3.4,0,2.4,1.6);B('#4fb144',.2,4.7,-.2,1.6,1.2);B('#ff2bd6',1.35,3.7,.6,.6);B('#1a1028',-1.3,3.1,.8,.6);B('#2bfff0',-.7,5.4,.5,.5);B('#358a35',.9,2.7,-.9,1);B('#1a1028',.1,2.1,.1,.7,.24);fr0();colBox(x,z,.35*s,.35*s,y-.3,y+2.6*s)}}

 /* ================= the foot of the Dome: the rim, the ribs, and a stand for the planks ================= */
 {SM=0;const RR0=DOME_R-.7,w='#e4e8ea',dk='#8f9aa3',hz=['#ffc83d','#202028'],n=LITE?64:80,A=.79;
  const on=a=>{const x=Math.sin(a)*RR0,z=DOME_Z-Math.cos(a)*RR0;return[x,z,Math.max(H(x,z),-.4)]};
  for(let i=0;i<n;i++){const a=lerp(-A,A,i/n),b=lerp(-A,A,(i+1)/n),[x,z,y]=on(a),[X,Z,Y]=on(b),mx=(x+X)/2;if(Math.abs(mx)>268)continue;const low=mx>-23&&mx<-9;
   if(!low){beam(w,x,y+.35,z,X,Y+.35,Z,1.1,1.1);beam(dk,x,y+.98,z,X,Y+.98,Z,.7,.18);if(Math.abs(mx)<14)for(let q=0;q<4;q++){const t=(q+.5)/4;box(hz[q%2],lerp(x,X,t),lerp(y,Y,t)+.62,lerp(z,Z,t)+.57,Math.abs(X-x)/4,.3,.04)}}
   if(i%4===2&&!(mx>-24&&mx<-6)&&!(mx>15&&mx<47)){/* a rib: it follows the glass up and is gone in the haze */
    let px=x,py=y,pz=z;const e0=Math.asin(clamp((y+12)/DOME_R,0,1));for(let k=1;k<=5;k++){const e=e0+k*.0125,r=Math.cos(e)*DOME_R-.6,yy=Math.sin(e)*DOME_R-12,nx=Math.sin(a)*r,nz=DOME_Z-Math.cos(a)*r;beam(k%2?w:'#d3d9dd',px,py,pz,nx,yy,nz,.62-k*.07,.62-k*.07);px=nx;py=yy;pz=nz}box(dk,x,y+.6,z,1.7,1.7,1.7)}}
  /* the ground outside stopped in mid air: give it a rock face down to the water */
  {let p=[];for(let x=-262;x<=262;x+=6)p.push([x,H(x,-503.9)]);for(let i=0;i<p.length-1;i++){const[a,h]=p[i],[b,k]=p[i+1],lo=Math.max(h,k);if(lo<.2)continue;put(BX,i%2?'#b39a72':'#a68e68',(a+b)/2,(Math.min(h,k)-3)/2,-504.4+(i%3)*.25,0,0,0,6.2,Math.min(h,k)+3,1.4)}}
  SM=1;/* the TEMPORARY planks at the end of the road leaned on nothing */
  {const x=-8.4,z=-475.6,y=H(x,z);fr(x,y,z);for(const s of[-1.35,1.35]){beam('#8a8f96',s,0,.1,s,3.1,-.35,.14);beam('#8a8f96',s,0,-1.3,s,3.1,-.35,.14)}box('#8a8f96',0,2.95,-.3,3.1,.16,.16);box('#8a8f96',0,.9,-1,2.8,.1,.1);fr0()}
  /* scaffolding: base plates and cross-braces, a stack of poles and boards, a drum of cable */
  {const g=world.children.find(o=>o.isGroup&&Math.abs(o.position.x-26)<.01&&o.position.z<-485&&o.children.length>20);if(g){const x0=g.position.x,y0=g.position.y,z0=g.position.z,st='#9aa3ab';
   for(const lx of[7.5,4.5,3.5,.5,-.5,-3.5,-4.5,-7.5])for(const lz of[2.25,.15,-.35,-2.45]){const x=x0+lx,z=z0+lz;box('#6b7278',x,H(x,z)+.05,z,.42,.14,.42)}
   for(const[a,b,top]of[[7.5,4.5,1.4],[3.5,.5,3],[-.5,-3.5,4.6],[-4.5,-7.5,6.2]]){const y1=H(x0+a,z0+2.25)+.3,y2=H(x0+b,z0+2.25)+.3;if(y0+top-Math.max(y1,y2)>1){beam(st,x0+a,y1,z0+2.25,x0+b,y0+top,z0+2.25,.07);beam(st,x0+b,y2,z0+2.25,x0+a,y0+top,z0+2.25,.07)}}
   for(const[a,b,lo,top]of[[-7.5,-4.5,6.4,7.7],[-3.5,-.5,3.2,9.3],[.5,3.5,3.2,10.9],[4.5,7.5,1.7,12.5]]){for(let q=0,m=Math.max(1,Math.round((top-lo)/3));q<m;q++){const u=lerp(lo,top,q/m),v=lerp(lo,top,(q+1)/m);beam(st,x0+(q%2?a:b),y0+u,z0-2.45,x0+(q%2?b:a),y0+v,z0-2.45,.07)}}}
   const x=12.5,z=-481,y=H(x,z);fr(x,y,z,.35);for(let k=0;k<7;k++)cyl('#9aa3ab',0,.14+(k>3?.2:0),(k>3?k-4+.5:k)*.22,.1,5,0,0,PI/2);for(let k=0;k<4;k++)box(k%2?'#c98a52':'#b87c46',.2,.12+k*.13,-1.2+rr(-.06,.06),4.2,.11,.9,0,rr(-.05,.05),0);
   for(const s of[-.45,.45])put(C10,'#b07a48',4.2,.9,s-.3,PI/2,0,0,.9,.12,.9);put(C10,'#2a2a30',4.2,.9,-.3,PI/2,0,0,.55,.8,.55);fr0();colBox(x,z,2.4,.9,y-.3,y+.7,.35);{const[a,b]=wl(x,z,.35,4.2,-.3);colBox(a,b,.85,.55,y-.3,y+1.75,.35)}
   for(const[a,b]of[[8.5,-481.5],[17.6,-483.5]]){const Y=H(a,b);put(CO,'#ff7a2a',a,Y+.42,b,0,0,0,.28,.8,.28);put(C10,'#fbf8f0',a,Y+.45,b,0,0,0,.175,.14,.175);box('#2a2a30',a,Y+.03,b,.62,.07,.62)}}}

 /* ================= the creek: a culvert under each road, planks across it in the fields, a spring at its head ================= */
 {const S1='#a7a193',S2='#c9c3b4',cul=(ox,oz,ry)=>{for(const s of[-1,1]){let lx=0;for(let k=0;k<6;k++){const[x,z]=wl(ox,oz,ry,lx,s*7.3);lx+=(CREEK(z)-x)/Math.cos(ry)}
   const[cx,cz]=wl(ox,oz,ry,lx,s*6.5);fr(cx,0,cz,ry+(s<0?PI:0));
   box(S1,0,-.35,0,11,3,1.7);box(S2,0,1.26,0,11.4,.26,2);for(const q of[-1,1]){put(BX,S1,q*6.2,-.3,.95,0,-q*.7,0,2.6,2.7,.7);put(BX,S2,q*6.2,1.1,.95,0,-q*.7,0,2.75,.2,.9)}
   /* two pipe mouths, half under water */
   for(const q of[-1.45,1.45]){put(C10,'#15242b',q,.02,.84,PI/2,0,0,1.02,.08,1.02);put(TO,'#8d959d',q,.02,.9,0,0,0,1.06,1.06,.8)}
   for(let i=0;i<9;i++)box(i%2?shade(S1,.9):shade(S1,1.08),-4.9+i*1.22,(i%3)*.32+.25,.86,.9,.34,.05);
   /* a rail, so the crossing shows from the road */
   for(let q=-2;q<=2;q++){cyl('#f4f1ea',q*2.6,1.85,.1,.09,1.1);ball('#13a3ad',q*2.6,2.43,.1,.13)}for(const h of[1.8,2.22])box('#f4f1ea',0,h,.1,10.6,.1,.1);fr0();
   colBox(cx,cz,5.6,.9,-3,1.39,ry);colBox(...wl(cx,cz,ry,0,s*.1),5.3,.12,1.3,2.4,ry)}};
  cul(CREEK(-300),-300,0);
  {const a=[-180,zbv(-180)],b=[-120,zbv(-120)],ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);let x=-145,z=0;for(let k=0;k<8;k++){z=lerp(a[1],b[1],(x+180)/60);x=CREEK(z)}cul(x,z,ry)}
  /* planks */
  {const z=-348,x=CREEK(z),yA=H(x-6.6,z),yB=H(x+6.6,z);for(let k=0;k<11;k++){const t=k/10,X=x-6.4+k*1.28,y=lerp(yA,yB,t)+.12+Math.sin(t*PI)*.45;box(k%2?'#b07a48':'#a06c3e',X,y,z+rr(-.12,.12),1.14,.14,2.1,0,rr(-.05,.05),rr(-.03,.03));colBox(X,z,.64,1,y-.4,y+.07,0,{floorOnly:true})}for(const s of[-.8,.8])for(let k=1;k<10;k+=2){const X=x-6.4+k*1.28;cyl('#7d5a38',X,lerp(yA,yB,k/10)-.55,z+s,.1,1.8)}}
  /* the footbridge had posts and no rail */
  {const bx=CREEK(-244);for(const s of[-1.3,1.3])for(let i=-6;i<6;i+=3){const f=i=>1.25+.5*Math.cos(i/6*PI/2)+1.02;beam('#c08a54',bx+i*1.05,f(i),-244+s,bx+(i+1.5)*1.05,f(i+1.5),-244+s,.1,.12);beam('#c08a54',bx+(i+1.5)*1.05,f(i+1.5),-244+s,bx+(i+3)*1.05,f(i+3),-244+s,.1,.12)}}
  /* the spring: rocks round the head of the creek */
  for(const[a,r]of[[0,1.5],[.55,1],[-.55,1.15],[1.05,.8],[-1.15,.9],[1.6,.6],[-1.7,.7]]){const x=CREEK(-370)+Math.sin(a)*5.2,z=-369-Math.cos(a)*5.4;rock(x,z,r,undefined,r>.9)}clump(CREEK(-372),-377,16,4);
  /* reeds and stones in beds, with open bank between them */
  for(const[z,s,n]of[[-366,-1,7],[-362,1,5],[-356,-1,8],[-341,1,8],[-337,-1,5],[-322,-1,7],[-317,1,4],[-311,-1,5],[-311,1,4],[-290,1,5],[-286,-1,7],[-275,-1,8],[-272,1,5],[-262,-1,5],[-253,1,8],[-250,-1,4],[-236,-1,7],[-233,1,5],[-208,1,5],[-206,-1,4]]){for(let k=0;k<n*(LITE?.6:1);k++){const Z=z+rr(-2.4,2.4),x=CREEK(Z)+s*rr(3.3,4.7),y=H(x,Z);if(roadD(x,Z)<8.6||y>.8||y<-.75||!spotFree(x,Z))continue;RD.push([x,Z,rr(.85,1.3),R()*TAU,'#ffffff',1,y-.08])}
   rock(CREEK(z+2.6)+s*4.7,z+2.6,rr(.45,.8),undefined,R()<.5);clump(CREEK(z)+s*6.6,z,6,2.4,.9);if(n>6)posy(CREEK(z-1)+s*7.2,z-1,9,1.3,[YL,PK,WT][n%3])}}

 /* ================= the coast ================= */
 for(const s of[-1,1])for(const[z,r]of[[-330,1.2],[-352,.9],[-378,1.5],[-404,1.1],[-430,1.6],[-452,1.2]]){const x=s*(z<-390?259:253.5);rocks(x,z,r);for(let k=0;k<5;k++)clump(x-s*rr(2,7),z+rr(-9,9),6,1.6,1.1);if(r<1.15){const a=x-s*.6,b=z+5,y=H(a,b)+.2;beam('#b59b7a',a-1.9,y,b-.6,a+1.7,y+.1,b+.7,.42);beam('#b59b7a',a+.4,y,b+.2,a+.9,y+.8,b-.3,.18)}}

 /* ---- hand it all to the renderer ---- */
 mkSet(gGrass,GR,RG,.12,true);mkSet(gFlower,FL,RG,.1,true);mkSet(gReed,RD,LITE?40:60,.02,false);
 {const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,envMapIntensity:.65});let tris=0;
  for(const b of BIN.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setIndex(b.i);g.computeBoundingSphere();const M=new THREE.Mesh(g,m);M.castShadow=M.receiveShadow=true;M.userData.sm=b.sm;CTRY.cells.push(M);scene.add(M);tris+=b.i.length/3}
  CTRY.info={cells:BIN.size,tris,moved:CTRY.moved,sets:CTRY.sets.map(s=>s.n)};BIN.clear()}
 {const tx=new THREE.DataTexture(mask,MW,MH,THREE.RGBAFormat);tx.magFilter=tx.minFilter=THREE.LinearFilter;tx.needsUpdate=true;
  /* (after the rest of the page has run: the Bayfront's ground material is rebuilt further down) */
  Promise.resolve().then(()=>{const done=new Set();for(const t of GROUNDT){if(!t.userData.tc||t.userData.tc.z>-150||done.has(t.material)||!String(t.material.customProgramCacheKey()).startsWith('paint|groundCol'))continue;const m=t.material;done.add(m);
   const ob=m.onBeforeCompile,ok=m.customProgramCacheKey;m.customProgramCacheKey=()=>ok()+'|country';
   m.onBeforeCompile=(sh,r)=>{sh.uniforms.ctM={value:tx};ob(sh,r);sh.fragmentShader=sh.fragmentShader.replace('varying vec3 vWp;','varying vec3 vWp;\nuniform sampler2D ctM;').replace('float sandM=0.;',`float sandM=0.,crk=0.;
 if(p.y<-184.){crk=smoothstep(12.,8.,abs(p.x+150.-12.*sin(p.y*.045)))*smoothstep(-186.,-196.,p.y);
  if(p.y<-306.){vec4 cm=texture2D(ctM,vec2((p.x+280.)/560.,(p.y+506.)/${F(MH*MS)}));float wl=smoothstep(-311.,-324.,p.y),n1=vnoise(p*.05),n2=vnoise(p*.85),n3=vnoise(p*3.1),fn=1.+(n3-.5)*.22*(1.-far);
   vec3 wc=mix(${GL('#45b432')},${GL('#66c63e')},smoothstep(.2,.8,n1));wc=mix(wc,${GL('#93cc4a')},.5*smoothstep(.5,.85,vnoise(p*.021+7.)));wc*=(.92+.14*n2)*fn;c=mix(c,wc,wl);
   c=mix(c,mix(${GL('#7fbb3a')},${GL('#a9c94a')},n2)*fn,.8*smoothstep(.3,.62,cm.g+(n2-.5)*.35)*wl);
   c=mix(c,mix(${GL('#3a8f2e')},${GL('#4c9a34')},n2)*fn,.75*smoothstep(.25,.7,cm.b+(n2-.5)*.4)*wl);
   c=mix(c,mix(${GL('#ecd9a4')},${GL('#dcc188')},n2)*fn,smoothstep(.42,.56,cm.a+(n2-.5)*.3));
   float pw=cm.r+(n2-.5)*.24+(n3-.5)*.08;c=mix(c,${GL('#5f9a35')}*fn,.5*smoothstep(.2,.4,pw));c=mix(c,mix(${GL('#c49d66')},${GL('#a9824f')},vnoise(p*1.4))*fn,smoothstep(.44-px*.3,.56+px*.3,pw)*(1.-.3*smoothstep(.55,.8,n3)*(1.-far)));}}`)
    .replace('c=mix(c,sc,sw);}',`sc=mix(sc,mix(${GL('#9a7a4c')},${GL('#6f6a3c')},smoothstep(.55,-.35,w.y))*(.9+.2*vnoise(p*2.1)),crk);c=mix(c,sc,sw);}`)};m.needsUpdate=true}})}
 CTRY.ok=true})()}catch(e){console.error('country: '+(e&&e.stack||e))}
/* pack what is near the camera to the front of each set, a few times a second at most, and only when the camera has moved */
function ctryUpd(dt){if(!CTRY.ok)return;const cx=camera.position.x,cz=camera.position.z,e=camera.matrixWorld.elements,far=GFX.D||1e9;if(CTRY.rotor){const v=Math.hypot(cx+104,cz+462)<far;CTRY.rotor.visible=v;if(v)CTRY.rotor.rotation.z+=dt*.7}
 /* the way the camera looks along the ground; from high up looking down, everything round it counts */
 const L=Math.hypot(e[8],e[10]),fx=-e[8]/(L||1),fz=-e[10]/(L||1),a=Math.atan2(fx,fz),da=Math.abs(Math.atan2(Math.sin(a-CTRY.a),Math.cos(a-CTRY.a)));
 if(Math.abs(cx-CTRY.x)<2&&Math.abs(cz-CTRY.z)<2&&da<.14)return;CTRY.x=cx;CTRY.z=cz;CTRY.a=a;const wide=L<.75,hf=Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect)+.26,cs=Math.cos(Math.min(hf,1.5));
 /* the town trees' crowns: the streamer measured each crown set while only the trees by the start were in it, and took the whole set out
    of the scene once Brick was far from there (bare trunks all over the country). They are packed by distance already: leave them in. */
 if(!CTRY.crowns&&STRM.items&&TLOD.ok){const S=new Set(TLOD.sets.map(s=>s.im));for(const t of STRM.items)if(S.has(t.o)&&!t.o.parent)t.home.add(t.o);STRM.items=STRM.items.filter(t=>!S.has(t.o));CTRY.crowns=1}
 const big=far>1e8||state!=='play'||cine||window.__opn?320:far*.72;for(const M of CTRY.cells){const s=M.geometry.boundingSphere;M.visible=Math.hypot(s.center.x-cx,s.center.z-cz)-s.radius<(M.userData.sm?CTRY.near:big)}
 for(const s of CTRY.sets){const r=Math.min(s.rad,far),r2=r*r,A=s.im.instanceMatrix.array,C=s.im.instanceColor.array,m=s.mats,c=s.cols,xz=s.xz;let n=0;
  for(let i=0;i<s.n;i++){const dx=xz[i*2]-cx,dz=xz[i*2+1]-cz,d2=dx*dx+dz*dz;if(d2>r2||(!wide&&d2>36&&dx*fx+dz*fz<cs*Math.sqrt(d2)))continue;const a=n*16,b=i*16;for(let k=0;k<16;k++)A[a+k]=m[b+k];C[n*3]=c[i*3];C[n*3+1]=c[i*3+1];C[n*3+2]=c[i*3+2];n++}
  s.im.count=n;s.im.visible=n>0;if(n){const u=s.im.instanceMatrix,v=s.im.instanceColor;u.clearUpdateRanges();u.addUpdateRange(0,n*16);u.needsUpdate=true;v.clearUpdateRanges();v.addUpdateRange(0,n*3);v.needsUpdate=true}}}
{const _u=updTLOD;updTLOD=function(dt,f){_u(dt,f);ctryUpd(dt)}}
window.__bww&&(window.__bww.CTRY=CTRY);
