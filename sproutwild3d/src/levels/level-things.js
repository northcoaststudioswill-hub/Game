/* What moves in `untitled_1`: live cables, the line you fly and what becomes of it, keys as big as beds, red walls, windows that ask, the wind against wings.
   createThings({G,W,S,scene,keep,texM,rnd}) -> {on(name,v),update(dt,x,y,butt,pulse),tail} . Looks only: what is true is in level-sim.js. */
import {THREE,part,merge,box,cyl,tor,ball,clamp,lerp,damp,MAT,GLOWMAT} from '../core/kit.js';import {flat} from './level-draw.js';
const V3=THREE.Vector3,Y=new V3(0,1,0);
/* a cable with current in it: light runs along it, and it can twang */
const cableMat=(a,b,l,U)=>new THREE.ShaderMaterial({uniforms:{t:U.t,k:U.k,fogc:U.fogc,A:{value:new THREE.Color(a)},B:{value:new THREE.Color(b)},len:{value:l},tw:{value:0},on:{value:1}},
 vertexShader:`uniform float len,tw,t;varying vec3 n;varying float u,w;void main(){u=uv.x*len;w=uv.y;n=normalize(normal);vec3 p=position;p.y+=tw*sin(uv.x*3.1416)*sin(u*1.1+t*4.)*cos(t*46.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform vec3 A,B,fogc;uniform float t,k,on;varying vec3 n;varying float u,w;void main(){float l=clamp(n.y*.55+n.z*.25+.45,0.,1.);vec3 c=mix(A*.45,A*1.15,smoothstep(.15,.75,l));c+=vec3(.25)*smoothstep(.86,.97,l);
  float d=fract(u*.22-t*2.6),g=smoothstep(.0,.55,d)*step(d,.92);c=mix(c,B*(1.+.25*k),on*g*smoothstep(.30,.62,l));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`});
export function createThings({G,W,S,scene,keep,texM,rnd}){
 const U={t:{value:0},k:{value:0},fogc:{value:new THREE.Color()}},M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new V3(),P2=new V3(),SC=new V3(),motes=G.creatures.motes;let t=0;
 const cable=(pts,r,a,b)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(p[0],p[1]-r,p[2]||0)),false,'catmullrom',.35),l=c.getLength(),m=new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(8,Math.min(120,Math.round(l*2))),r,9),cableMat(a,b,l,U));m.frustumCulled=false;scene.add(m);return m};
 /* the roads that were always live: mint. Yours is orange */
 for(const s of S.solids)if(s.live&&s.thin&&!s.own){const m=cable([[s.a-.7,s.t+(s.a<0?.0:.25),-.1],[s.a,s.t],[s.a+(s.z-s.a)*.33,lerp(s.t,s.u,.33)],[s.a+(s.z-s.a)*.66,lerp(s.t,s.u,.66)],[s.z,s.u],[s.z+.7,s.u-.02,-.1]],.34,'#2c8f9c','#a8ffe0');keep(m.geometry);keep(m.material)}
 for(const s of S.solids)if(s.live&&!s.thin){const m=cable([[s.a+.3,s.t+.12,.5],[s.z-.3,s.t+.12,.5]],.13,'#2c8f9c','#a8ffe0'),n=cable([[s.a+.3,s.t+.12,-1.3],[s.z-.3,s.t+.12,-1.3]],.13,'#2c8f9c','#a8ffe0');for(const q of[m,n]){keep(q.geometry);keep(q.material)}}
 /* ---- keys as big as beds ---- */
 const keysM=(W.keys||[]).map((k,i)=>{const w=k[1]-k[0]-.16,g=new THREE.CylinderGeometry(w/2*.985,w/2*1.06,1.5,4,1);g.rotateY(Math.PI/4);g.scale(1.414*.985,1,2.9/w*1.40);const last=k[0]>=W.last,m=new THREE.Group(),a=keep(merge([part(g,(x,y,z,nx,ny)=>ny>.5?'#fff6e0':ny<-.5?'#5a5470':'#d8cdb4',{p:[0,-.75,-.45]}),part(box(w*.80,.05,1.9),last?'#ff9a3c':'#ffd257',{p:[0,.02,-.45]})])),f=keep(flat(last?14:4,Math.min(2.5,w*.8),Math.min(2.5,w*.8)/8/.5,{crop:.5,p:[0,-.72,1.16],r:[-.07,0,0]}));f.deleteAttribute('normal');m.add(new THREE.Mesh(a,MAT),new THREE.Mesh(f,texM));m.position.set((k[0]+k[1])/2,k[2],0);scene.add(m);return{m,y:k[2],d:0,v:0}});
 /* ---- red walls: an error, three metres high ---- */
 const redG=(h)=>{const ps=[];const n=Math.max(2,Math.round(h/.8));for(let i=0;i<n;i++)ps.push(part(box(.66+.1*(i%2),h/n-.07,1.9),i%2?'#ff5a4a':'#e63d4a',{p:[(rnd()-.5)*.10,h*(i+.5)/n,-.45],r:[0,(rnd()-.5)*.12,(rnd()-.5)*.05]}));
  ps.push(part(box(.10,h*.36,.06),'#fff3d0',{p:[-.02,h*.62,.56]}),part(box(.13,.16,.06),'#fff3d0',{p:[-.02,h*.33,.56]}));return merge(ps)};
 const redM=keep(new THREE.MeshToonMaterial({vertexColors:true,emissive:'#a01020',emissiveIntensity:.5})),reds=S.reds.map((s,i)=>{const m=new THREE.Mesh(keep(redG(s.t-s.b)),redM);m.position.set(s.a+.35,s.b,0);scene.add(m);return{m,s,sh:0}});
 /* the splinters: one pool */
 const NS=54,shG=keep(new THREE.BoxGeometry(.42,.34,.42)),shards=new THREE.InstancedMesh(shG,keep(new THREE.MeshBasicMaterial({toneMapped:false})),NS),sd=[];for(let i=0;i<NS;i++){sd.push({t:9,x:0,y:0,z:0,a:0,b:0,vx:0,vy:0,vz:0,s:1});shards.setColorAt(i,new THREE.Color(['#ff5a4a','#e63d4a','#ffd257','#ff8a6a'][i%4]))}shards.frustumCulled=false;shards.visible=false;scene.add(shards);let si=0;
 const burst=(x,y0,y1,vx,n=18)=>{shards.visible=true;for(let i=0;i<n;i++){const q=sd[si++%NS];q.t=0;q.x=x;q.y=lerp(y0,y1,(i+.5)/n);q.z=-.45+(rnd()-.5)*1.6;q.vx=vx*(.55+rnd()*.8);q.vy=2+rnd()*8;q.vz=(rnd()-.35)*7;q.a=rnd()*6;q.b=(rnd()-.5)*18;q.s=.6+rnd()*.9}};
 /* ---- windows that hang in the way and ask ---- */
 const wins=S.solids.filter(s=>s.hang).map(s=>{const w=s.z-s.a,m=new THREE.Group(),ps=[],gl=[],tx=[];for(let i=0;i<6;i++){const h=2.5,y=s.b+.05+i*2.62,ox=(i%2?-.10:.10)*(i?1:0);ps.push(part(box(w-.12,h,1.7),i%2?'#ded3ba':'#f4ecd8',{p:[ox,y+h/2-s.b,-.35-i*.05]}),part(box(w-.10,.52,1.74),i?'#6a5cc0':'#e8604c',{p:[ox,y+h-.26-s.b,-.35-i*.05]}));gl.push(part(box(.24,.24,.05),'#fff3d0',{p:[ox+w/2-.32,y+h-.26-s.b,.55-i*.05]}));
   const f=flat(i?9:8,w*.86,w*.86/8/.74,{crop:.74,p:[ox,y+1.42-s.b,.53-i*.05]}),g=flat(13,.92,.46,{crop:.25,p:[ox,y+.55-s.b,.53-i*.05]});for(const q of[f,g]){q.deleteAttribute('normal');tx.push(q)}}
  ps.push(part(cyl(.06,.06,30,6),'#8a80d8',{p:[-w*.3,30,-.4]}),part(cyl(.06,.06,30,6),'#8a80d8',{p:[w*.3,30,-.4]}));for(let i=0;i<4;i++)gl.push(part(box(w/4*.52,.13,.05),i%2?'#ffd257':'#1a1638',{p:[-w/2+w/4*(i+.5),.10,.56]}));
  m.add(new THREE.Mesh(keep(merge(ps)),MAT),new THREE.Mesh(keep(merge(gl)),GLOWMAT),new THREE.Mesh(keep(merge(tx)),texM));m.position.set((s.a+s.z)/2,s.b,0);scene.add(m);return{m,s,sw:0,sv:0,fall:-1,y:s.b}});
 /* ---- the wind that only wants wings: a fan on a stand, blowing at you ---- */
 const winds=(W.winds||[]).map(f=>{const g=new THREE.Group(),y=(f[2]+f[3])/2+.3,R=(f[3]-f[2])*.42,ring=new THREE.Mesh(keep(merge([part(tor(R,.15,30),'#8a80d8',{r:[0,Math.PI/2,0]}),part(tor(R*.6,.05,24),'#8a80d8',{r:[0,Math.PI/2,0]}),part(cyl(.14,.2,y-R-9.4,8),'#5b4fb8',{p:[0,-(R+(y-R-9.4)/2),0]}),part(cyl(.8,.9,.2,14),'#5b4fb8',{p:[0,-(y-9.8),0]})])),MAT),bl=new THREE.Mesh(keep(merge([part(cyl(.3,.3,.4,10),'#2a2360',{r:[0,0,Math.PI/2]}),...[0,1,2,3].map(i=>part(box(.08,R*.82,.62),i%2?'#ffa35a':'#ff8a3c',{p:[0,Math.cos(i*1.571)*R*.48,Math.sin(i*1.571)*R*.48],r:[i*1.571,.5,0]}))])),MAT);g.add(ring,bl);g.position.set(f[1]+2.1,y,-2.0);g.rotation.y=.30;scene.add(g);return{bl,f}});
 const NG=16*winds.length,gust=NG?new THREE.InstancedMesh(keep(new THREE.BoxGeometry(1,.05,.05)),keep(new THREE.MeshBasicMaterial({color:'#a8fff0',transparent:true,opacity:.5,depthWrite:false,toneMapped:false})),NG):null,gd=[];for(let i=0;i<NG;i++)gd.push([rnd(),rnd(),rnd()]);if(gust){gust.frustumCulled=false;scene.add(gust)}
 /* ---- the reel, the loose end, the socket ---- */
 const jackG=keep(merge([part(cyl(.17,.17,.42,10),'#ff9a3c',{r:[0,0,Math.PI/2]}),part(cyl(.07,.07,.3,8),'#fff3d0',{p:[-.34,0,0],r:[0,0,Math.PI/2]}),part(ball(.09,1),'#fff3d0',{p:[-.5,0,0]})]));
 const cabs=S.cabs.map(c=>{const g=new THREE.Group();g.add(new THREE.Mesh(keep(merge([part(cyl(1.55,1.55,.22,22),'#c99a5e',{r:[Math.PI/2,0,0],p:[0,0,.62]}),part(cyl(1.55,1.55,.22,22),'#a87a44',{r:[Math.PI/2,0,0],p:[0,0,-.62]}),part(cyl(1.15,1.15,1.1,20),(x,y)=>(Math.floor(Math.atan2(y,x)*5)%2)?'#ff9a3c':'#e07a28',{r:[Math.PI/2,0,0]}),part(cyl(.3,.3,.3,10),'#5a5470',{r:[Math.PI/2,0,0],p:[0,0,.72]}),part(box(.2,1.9,.06),'#a87a44',{p:[0,0,.75]}),part(box(1.9,.2,.06),'#a87a44',{p:[0,0,.75]})])),MAT));g.position.set(c.x-3.9,c.y+1.55,-1.5);scene.add(g);
  const jack=new THREE.Mesh(jackG,MAT);scene.add(jack);
  const so=new THREE.Group(),lamp=new THREE.Mesh(keep(part(ball(.26,2),'#ffffff')),keep(new THREE.MeshBasicMaterial({color:'#ff4a4a',toneMapped:false})));so.add(new THREE.Mesh(keep(merge([part(box(.5,2.1,.8),'#5b4fb8',{p:[.1,1.05,-1.3]}),part(tor(.42,.13,18),'#ff9a3c',{p:[-.2,.75,-1.3],r:[0,Math.PI/2,0]}),part(cyl(.34,.34,.1,14),'#120c2a',{p:[-.17,.75,-1.3],r:[0,0,Math.PI/2]})])),MAT),lamp);lamp.position.set(.1,2.4,-1.3);so.position.set(c.to+.5,c.ty,0);scene.add(so);
  /* what you have flown: hard, and orange */
  return{c,g,jack,lamp,road:null,tw:0,n:0,spin:0,hop:0}});
 const NT=150,trail=new THREE.InstancedMesh(keep(new THREE.CylinderGeometry(.085,.085,1,6)),keep(new THREE.MeshBasicMaterial({color:'#ffb35a',toneMapped:false})),NT);trail.frustumCulled=false;trail.visible=false;scene.add(trail);
 const seg=(i,x0,y0,z0,x1,y1,z1,w=1)=>{P.set(x0,y0,z0);P2.set(x1-x0,y1-y0,z1-z0);const l=P2.length()||.001;Q.setFromUnitVectors(Y,P2.multiplyScalar(1/l));P2.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);SC.set(w,l,w);M.compose(P2,Q,SC);trail.setMatrixAt(i,M)};
 const road=q=>{if(q.road){scene.remove(q.road);q.road.geometry.dispose();q.road.material.dispose()}const p=q.c.pts.slice(0,q.c.n);if(p.length<2){q.road=null;return}q.road=cable([[q.c.x-.5,q.c.y,-.2],...p],.27,'#d8641c','#ffe07a');q.tw=.42;q.n=q.c.n};
 const spark=(n,x,y,col,v=3)=>{for(let i=0;i<n;i++){const a=rnd()*6.28;motes.emit(x,y,.3,Math.cos(a)*v*(.5+rnd()*.6),Math.sin(a)*v*(.5+rnd()*.6),.4,.3+rnd()*.25,.15,.02,.01,2,col,1)}};
 let run=-1,runC=null;
 const T={
  on(n,v){if(n==='key'){const k=keysM[v];k.v=-16;for(let i=0;i<10;i++)motes.emit(k.m.position.x+(rnd()-.5)*3,k.y+.1,.3,(rnd()-.5)*6,1+rnd()*2,.3,.4,.18,.4,.02,0,'#ffeccc',.12)}
   else if(n==='smash'){const r=reds[v];r.m.visible=false;burst(r.m.position.x,r.s.b,r.s.t,S.face*Math.max(6,Math.abs(S.vx)));spark(8,r.m.position.x,(r.s.b+r.s.t)/2,'#ffd257',6)}
   else if(n==='bonk'){for(const q of wins)if(Math.abs(S.x-q.s.a)<1.2||Math.abs(S.x-q.s.z)<1.2)q.sv+=S.face*3.2;for(const r of reds)if(Math.abs(S.x-r.m.position.x)<1.1)r.sh=.4}
   else if(n==='close'){const s=S.solids[v],q=wins.find(z=>z.s===s);if(q)q.fall=0}
   else if(n==='hook'){cabs[v].hop=1}
   else if(n==='tight'||n==='plug'){road(cabs[v]);if(n==='plug'){run=0;runC=cabs[v];spark(16,runC.c.to+.4,runC.c.ty+1,'#ffe07a',5)}}},
  /* bx, by: where the backside is */
  update(dt,x,y,bx,by,pulse,fogc){t+=dt;U.t.value=t;U.k.value=pulse;U.fogc.value.copy(fogc);
   for(const k of keysM){k.v+=(-260*k.d-17*k.v)*dt;k.d=clamp(k.d+k.v*dt,-.85,.35);k.m.position.y=k.y-.02+k.d+.0*pulse}
   for(const r of reds)if(r.sh>0||S.K.charge&&!r.s.off&&Math.abs(x-r.m.position.x)<9){r.sh=Math.max(0,r.sh-dt);r.m.position.x=r.s.a+.35+Math.sin(t*70)*(.02+.12*r.sh)}
   if(shards.visible){let any=false;for(let i=0;i<NS;i++){const q=sd[i];if(q.t<1.1){any=true;q.t+=dt;q.vy-=26*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.a+=q.b*dt}E.set(q.a,q.a*.7,0);SC.setScalar(q.t<1.1?q.s*Math.min(1,(1.1-q.t)*3):0);M.compose(P.set(q.x,q.y,q.z),Q.setFromEuler(E),SC);shards.setMatrixAt(i,M)}shards.instanceMatrix.needsUpdate=true;if(!any)shards.visible=false}
   for(const q of wins){if(q.fall>=0){q.fall+=dt;const f=q.fall;q.m.position.y=q.y+(f<.15?f*3:.45-28*(f-.15)*(f-.15));q.m.rotation.z=-f*f*.5;if(f>2)q.m.visible=false;continue}q.sv+=(-60*q.sw-3.2*q.sv)*dt;q.sw+=q.sv*dt;q.m.position.x=(q.s.a+q.s.z)/2+q.sw*.30+Math.sin(t*.9+q.s.a)*.03;q.m.rotation.z=q.sw*.03}
   for(const w of winds)w.bl.rotation.x+=dt*(S.wind?34:20);
   for(let i=0;i<NG;i++){const f=winds[i%winds.length].f,[a,b,c]=gd[i],k=(t*(.8+.5*b)+a)%1,l=1.1+1.5*c;P.set(lerp(f[1]+2.0,f[0]-1.6,k),f[2]+.5+((b*7.7+c*3.1)%1)*(f[3]-f[2]-.9),-1.3+c*2.0);SC.set(l*Math.sin(k*Math.PI),1.2,1);M.compose(P,Q.identity(),SC);gust.setMatrixAt(i,M)}if(gust)gust.instanceMatrix.needsUpdate=true;
   /* the line */
   let n=0;for(const q of cabs){const c=q.c,on=S.cab===c;q.tw*=Math.exp(-5*dt);if(q.road)q.road.material.uniforms.tw.value=q.tw;q.lamp.material.color.set(c.done?'#6fe08a':'#ff4a4a');q.lamp.scale.setScalar(c.done?1.15:1+.18*Math.sin(t*6));
    if(on||c.done){q.jack.visible=on;if(on){q.jack.position.set(bx,by,.12);q.jack.rotation.set(0,0,S.mode==='yank'?t*9:Math.sin(t*8)*.2);q.g.rotation.z-=dt*(S.mode==='yank'?-26:S.on?0:6)}}
    else{const j=Math.max(0,Math.sin(t*3.2))*.35;q.jack.visible=true;q.jack.position.set(c.x-1.5,c.y+.55+j,.1);q.jack.rotation.set(0,0,.5+Math.sin(t*5)*.3);if(Math.abs(x-c.x)<30&&n<NT-8){for(let i=0;i<6;i++){const a=i/6,b=(i+1)/6,f=k=>[lerp(c.x-3.9,c.x-1.3,k),lerp(c.y+.42,c.y+.5+j,k)-Math.sin(k*3.14)*.25,lerp(-1.5,.1,k)];seg(n++,...f(a),...f(b))}}}
    if(on){const e=c.n-1,p=c.pts,yk=S.mode==='yank';let px=q.road?p[e][0]:c.x-.3,py=q.road?p[e][1]-.2:c.y,pz=0;
     if(!q.road&&n<NT-1){seg(n++,c.x-3.9,c.y+.42,-1.5,c.x-.3,c.y+.05,-.1)}
     if(yk){/* the rope is straight and sings; what you flew stays where it is */const nx=(by-c.y),wob=Math.sin(t*60)*.12;let qx=c.x-.3,qy=c.y;for(let i=1;i<=8&&n<NT;i++){const k=i/8,ax=lerp(c.x-.3,bx,k),ay=lerp(c.y,by,k)+Math.sin(k*3.14)*wob;seg(n++,qx,qy,.05,ax,ay,.05,1.3);qx=ax;qy=ay}}
     if(!S.on||yk){for(let i=e+1;i<p.length&&n<NT-1;i++){const w=S.mode==='yank'?0:Math.sin(t*9+i*.7)*.07*Math.min(1,(p.length-i)*.3);seg(n++,px,py,pz,p[i][0],p[i][1]+.25+w,0);px=p[i][0];py=p[i][1]+.25+w}if(!yk&&n<NT)seg(n++,px,py,pz,bx,by,.1)}
     else if(n<NT){const s=S.on;if(s&&!s.own&&n<NT-1)seg(n++,c.x-3.9,c.y+.42,-1.5,bx,by,.1)}}}
   trail.visible=n>0;trail.count=n;if(n)trail.instanceMatrix.needsUpdate=true;
   /* the light runs down the line and wakes the fan */
   if(run>=0){run+=dt;const c=runC.c,k=run/.35;if(k<1){const x0=lerp(c.to,c.to+8,k);motes.emit(x0,c.ty+.15,.8,0,1.5,0,.35,.3,.05,0,2,'#ffe07a',1)}else run=-1}},
  dispose(){for(const q of cabs)if(q.road){q.road.geometry.dispose();q.road.material.dispose()}trail.dispose();shards.dispose();gust&&gust.dispose()}};
 return T}
