/* ---------- 36.6: the detail pass (all of this is mine). dressRooms trims every L.room and L.corridor just before the statics merge: corner
   and wall posts in the wall's own colour, caps, a skirting board, a cornice, ceiling beams. It keeps clear of doors, ladders and anything
   flat on the wall. Nothing here has a collider, and it all shares one material, so a level pays one draw call per 40 m cell for it. ---------- */
/* the inner face of a room's wall. Where two rooms share a plane (the Dome's), the neighbour's own .6 m wall stands in front of it */
const wallAt=(L,r,s)=>{const ax=s==='n'||s==='s',sg=s==='n'||s==='w'?1:-1,pc=ax?r.z-sg*r.d/2:r.x-sg*r.w/2;for(const q of L.rms){if(q===r||q.y>r.y+.1||q.y+q.h<r.y+r.h-.1)continue;const p2=ax?q.z+sg*q.d/2:q.x+sg*q.w/2;if(Math.abs(p2-pc)<.05&&(ax?Math.abs(q.x-r.x)<=(q.w-r.w)/2+.1:Math.abs(q.z-r.z)<=(q.d-r.d)/2+.1))return pc+sg*.6}return pc};
function dressRooms(L){const S=L.T.trimS;if(!S||!L.rms)return;const flats=L.flats=[],v=new THREE.Vector3(),tint=(c,k)=>'#'+c.clone().multiplyScalar(k).getHexString(),GR=new THREE.Color('#888888');
 L.root.updateMatrixWorld(true);L.root.traverse(m=>{if(!m.isMesh||m.isInstancedMesh)return;const t=m.geometry.type,p=m.geometry.parameters,ci=t==='CircleGeometry';if(!ci&&t!=='PlaneGeometry')return;const a=ci?p.radius:p.width/2,b=ci?p.radius:p.height/2;if(a<.4||a>9)return;
  v.setFromMatrixPosition(m.matrixWorld);flats.push([v.x-L.ox,v.y-L.oy,v.z-L.oz,a*m.scale.x,b*m.scale.y])});
 for(const q of L.ladders.concat(L.exitLadder||[]))flats.push([q.x,0,q.z,.7,99]);
 for(const r of L.rms){const{x,z,w,d,y,h,doors,o}=r;if(o.trim===false)continue;const wc=(o.wallMat&&o.wallMat.color)||GR,pil=tint(wc,S.k||1.3),bx=(X,Y,Z,W,H,D,c)=>{if(W>.03&&H>.03&&D>.03)L.box(X,Y,Z,W,H,D,L.grime(c),{noCol:true,occ:false})};
  for(const s of(r.only||'nswe')){const ax=s==='n'||s==='s',len=ax?w:d,sg=s==='n'||s==='w'?1:-1,pc=wallAt(L,r,s),ops=doors.filter(q=>q[0]===s).map(q=>[q[1]-q[2]/2-.1,q[1]+q[2]/2+.1,q[4]||0,(q[4]||0)+(q[3]||4.5)]);
   const put=(u,Y,W,H,D,c)=>ax?bx(x+u,y+Y,pc+sg*D/2,W,H,D,c):bx(pc+sg*D/2,y+Y,z+u,D,H,W,c);
   const strip=(Y,H,D,c)=>{let a=-len/2;for(const q of ops.filter(q=>q[2]<Y+H&&q[3]>Y).sort((p,q)=>p[0]-q[0])){put((a+q[0])/2,Y,q[0]-a,H,D,c);a=q[1]}put((a+len/2)/2,Y,len/2-a,H,D,c)};
   if(S.skirt)strip(0,.32,.12,S.skirt);if(S.corn)strip(h-.36,.36,.24,S.corn);
   const pw=S.pw||.5,n=Math.max(1,Math.round(len/((S.every||5)*(LITE?1.6:1)))),hit=u=>ops.some(q=>u>q[0]-pw/2&&u<q[1]+pw/2)||flats.some(f=>{const fu=ax?f[0]-x:f[2]-z,fd=Math.abs((ax?f[2]:f[0])-pc);return fd<.5&&f[1]+f[4]>y&&f[1]-f[4]<y+h&&Math.abs(fu-u)<f[3]+pw/2+.12});
   for(let k=0;k<=n;k++){const u0=clamp(-len/2+len*k/n,-len/2+pw/2,len/2-pw/2);let u=null;for(const j of k&&k<n?[0,.5,-.5,1,-1,1.6,-1.6]:[0])if(!hit(u0+j)){u=u0+j;break}if(u===null)continue;
    put(u,0,pw,h-.36,.17,pil);put(u,0,pw+.18,.5,.24,S.cap||pil);put(u,h-.76,pw+.18,.4,.27,S.cap||pil)}
   if(S.rib&&ax===(w>=d)&&s!=='s'&&s!=='e'&&o.ceil!==false&&h<16)for(let k=1;k<n;k++){const u=-len/2+len*k/n;if(ax)bx(x+u,y+h-.34,z,.42,.34,d,S.rib);else bx(x,y+h-.34,z+u,w,.34,.42,S.rib)}}}}
/* wall props. kit.wall(room, sides, step, [w,d,h], make, o) walks along a wall and puts a prop wherever one fits: on real floor, off every
   collider, door, ladder, lift path, enemy round, pickup, prompt and sign. make gets a pen g(w,h,d,colour,x,y,z) in the prop's own frame,
   back to the wall, facing the room. Its random numbers are its own, so the level's seed and its pickups do not move */
function dressKit(L){let sd=11;const R=()=>((sd=sd*16807%2147483647)-1)/2147483646,pick=a=>a[Math.floor(R()*a.length)],PIH=Math.PI/2,mt=c=>typeof c==='string'?L.mat(c):c,
 pts=[L.startAt,L.exitLadder,L.drainO,...L.coins,...L.js,...L.specials,...L.cps,...L.switches,...L.prompts,...L.valves,...(L.JB?L.JB.goals||[]:[]).flatMap(g=>g.items||[])].filter(Boolean).map(q=>[q.x,q.y??0,q.z,1]);
 for(const e of L.enemies){pts.push([e.x,e.y0??e.y,e.z,1.1]);const p=e.patrol||[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5)||1;for(let k=0;k<n;k++)pts.push([a[0]+(b[0]-a[0])*k/n,e.y0??e.y,a[1]+(b[1]-a[1])*k/n,.9])})}
 const drs=[];for(const r of L.rms||[])for(const q of r.doors){const ax=q[0]==='n'||q[0]==='s',y=r.y+(q[4]||0);drs.push(ax?[r.x+q[1],y,r.z+(q[0]==='n'?-1:1)*r.d/2,q[2]/2+.3,1.9]:[r.x+(q[0]==='w'?-1:1)*r.w/2,y,r.z+q[1],1.9,q[2]/2+.3])}
 const lo=c=>[c.x-L.ox,c.z-L.oz,c.y0-L.oy,c.y1-L.oy],inC=(c,x,z)=>{const[cx,cz]=lo(c),a=x-cx,b=z-cz;if(c.k==='cyl')return Math.hypot(a,b)<c.r;return Math.abs(a*c.cs-b*c.sn)<c.hx&&Math.abs(a*c.sn+b*c.cs)<c.hz};
 const free=(x,y,z,hx,hz,h)=>{for(const p of pts)if((p[1]<-100||Math.abs(p[1]-y)<h+1.8)&&Math.abs(p[0]-x)<hx+p[3]&&Math.abs(p[2]-z)<hz+p[3])return false;
  for(const q of L.ladders)if(q.y0<y+h&&q.y1>y-1&&Math.abs(q.x-x)<hx+1.1&&Math.abs(q.z-z)<hz+1.1)return false;
  for(const q of drs)if(Math.abs(q[1]-y)<2.5&&Math.abs(q[0]-x)<hx+q[3]&&Math.abs(q[2]-z)<hz+q[4])return false;
  for(const m of L.movers)for(const p of m.path||[[m.x,m.y,m.z]])if(p[1]>y-2&&p[1]<y+h+2&&Math.abs(p[0]-x)<hx+(m.c?m.c.hx:1.5)+.5&&Math.abs(p[2]-z)<hz+(m.c?m.c.hz:1.5)+.5)return false;
  const cs=[[0,0],[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[x+a*(hx-.04),z+b*(hz-.04)]),sup=[0,0,0,0,0];
  for(const c of L.cols){const[cx,cz,a,b]=lo(c);if(b<y-.08||a>y+h)continue;const rr=c.k==='cyl'?c.r:Math.hypot(c.hx,c.hz);if(Math.abs(cx-x)>hx+rr||Math.abs(cz-z)>hz+rr)continue;
   if(Math.abs(b-y)<.08){if(c.slide||c.sl)return false;cs.forEach((p,i)=>{if(inC(c,p[0],p[1]))sup[i]=1});continue}
   if(b<=y+.08)continue;if(c.k==='box'&&Math.abs(c.sn)<.01?(Math.abs(cx-x)<hx+c.hx-.02&&Math.abs(cz-z)<hz+c.hz-.02):true)return false}
  for(const s of L.sludges)if(Math.abs(s.y-y)<1&&Math.abs(s.x-x)<hx+s.w/2&&Math.abs(s.z-z)<hz+s.d/2)return false;return sup.every(Boolean)};
 let n=0;const pen=(x,y,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),at=(geo,m,lx,ly,lz,rx=0,r2=0,rz=0,sc)=>{const q=L.add(geo,mt(m),[x+lx*c+lz*s,y+ly,z-lx*s+lz*c],[0,0,0],sc);q.rotation.set(rx,ry+r2,rz,'YXZ');return q};
  const g=(w,h,d,m,lx,ly,lz,r2=0,rx=0,rz=0)=>at(new THREE.BoxGeometry(w,h,d),m,lx,ly+h/2,lz,rx,r2,rz);
  g.at=at;g.cyl=(r,h,m,lx,ly,lz,r1,sg=10)=>at(CYL(r1??r,r,h,sg),m,lx,ly+h/2,lz);g.disc=(r,t,m,lx,ly,lz,sg=10)=>t<.06?at(new THREE.CircleGeometry(r,sg),m,lx,ly,lz+t/2):at(CYL(r,r,t,sg),m,lx,ly,lz,PIH);g.ball=(r,m,lx,ly,lz,sy=1)=>at(SPH(r,7,5),m,lx,ly,lz,0,0,0,[1,sy,1]);
  g.ring=(r,t,m,lx,ly,lz,flat)=>at(new THREE.TorusGeometry(r,t,5,12),m,lx,ly,lz,flat?PIH:0);return g};
 const put=(x,y,z,ry,[w,d,h],make,o={})=>{const sw=Math.abs(Math.sin(ry))>.7,hx=(sw?d:w)/2,hz=(sw?w:d)/2;const cx=x+Math.sin(ry)*d/2,cz=z+Math.cos(ry)*d/2;if(!free(cx,y,cz,hx,hz,h))return false;make(pen(x,y,z,ry),n++);
  if(o.solid!==false){const c=L.colBox(cx,cz,hx,hz,y,y+h,0);if(o.floorOnly)c.floorOnly=true}else L.dressFlat=(L.dressFlat||0)+1;pts.push([cx,y,cz,Math.min(w,d)/2]);return true};
 const wall=(ri,sides,step,sz,make,o={})=>{const r=L.rms[ri],y=o.y??r.y;let k=0;for(const s of sides){const ax=s==='n'||s==='s',len=ax?r.w:r.d,ry={n:0,s:Math.PI,w:PIH,e:-PIH}[s],sg=s==='n'||s==='w'?1:-1,pc=wallAt(L,r,s);
   for(let u=-len/2+sz[0]/2+.35+(o.off||0);u<len/2-sz[0]/2-.3;u+=.5){if(k>=(o.max||99))return;const x=ax?r.x+u:pc+sg*.03,z=ax?pc+sg*.03:r.z+u;
    if(L.flats.some(f=>Math.abs((ax?f[2]-pc:f[0]-pc))<.5&&f[4]<90&&Math.abs((ax?f[0]-x:f[2]-z))<f[3]+sz[0]/2&&f[1]-f[4]<y+sz[2]&&f[1]+f[4]>y))continue;
    if(put(x,y,z,ry,sz,make,o)){k++;u+=(LITE?1.6:1)*step*(.85+R()*.3)-.5}}}};
 /* hung on the wall, above head height: no collider, only signs and doors to miss */
 const hang=(ri,sides,step,[w,h],Y,make,o={})=>{const r=L.rms[ri];let k=0;for(const s of sides){const ax=s==='n'||s==='s',len=ax?r.w:r.d,ry={n:0,s:Math.PI,w:PIH,e:-PIH}[s],sg=s==='n'||s==='w'?1:-1,pc=wallAt(L,r,s);
   for(let u=-len/2+w/2+.6+(o.off||0);u<len/2-w/2-.5;u+=.5){if(k>=(o.max||99))return;const x=ax?r.x+u:pc,z=ax?pc:r.z+u,y=r.y+Y;
    if(L.flats.some(f=>Math.abs((ax?f[2]-pc:f[0]-pc))<.5&&Math.abs((ax?f[0]-x:f[2]-z))<f[3]+w/2+.1&&f[1]-f[4]<y+h/2&&f[1]+f[4]>y-h/2))continue;
    if(r.doors.some(q=>q[0]===s&&Math.abs(q[1]-u)<q[2]/2+w/2+.2&&(q[4]||0)<Y+h/2&&(q[4]||0)+(q[3]||4.5)>Y-h/2))continue;
    if(L.cols.some(c=>{const[cx,cz,a,b]=lo(c);if(a>y+h/2||b<y-h/2||c.k==='cyl')return false;const px=ax?x:pc+sg*.5,pz=ax?pc+sg*.5:z;return Math.abs(cx-px)<c.hx+(ax?w/2:.2)&&Math.abs(cz-pz)<c.hz+(ax?.2:w/2)}))continue;
    make(pen(x,y,z,ry),k++);L.flats.push([x,y,z,w/2,h/2]);u+=(LITE?1.6:1)*step-.5}}};
 return{R,pick,put,wall,hang,pen,free}}
