/* Turns a species sculpture (creatures-species.js) into one skinned geometry plus a bone list. Built once per species, then shared. */
import {THREE} from '../core/kit.js';
import {ell,capsule,rbox,lathe,sculpt,field,cast,gradient,weigh,place,col,mix} from './creatures-geo.js';
const flipName=n=>n.replace(/L$/,'R'),flipP=p=>[-p[0],p[1],p[2]],flipR=r=>r&&[r[0],-r[1],-r[2]];
export function sculptor(){
 const bones=[],bi={},skins=[],parts=[],faces=[];
 const S={bones,opt:{},
  bone(n,parent,p){if(/L$/.test(n)&&p[0]!==0){S._b(n,parent,p);S._b(flipName(n),flipName(parent),flipP(p))}else S._b(n,parent,p);return S},
  _b(n,parent,p){bi[n]=bones.length;bones.push({n,parent:parent?bi[parent]:-1,p})},
  /* shapes: each returns one or two prims (mirrored when the bone name ends in L or sym is set) */
  _p(b,c,mk,o={}){const C=typeof c==='function'?c:col(c),k=o.k??.05,one=(bn,P)=>Object.assign(P,{b:bi[bn],c:C,k,soft:o.soft});if(bi[b]===undefined)throw Error('no bone '+b);const r=[one(b,mk(false))];if(o.sym||/L$/.test(b))r.push(one(flipName(b),mk(true)));return r},
  E:(b,c,p,r,o={})=>S._p(b,c,m=>ell(m?flipP(p):p,r,m?flipR(o.rot):o.rot),o),
  C:(b,c,a,e,ra,rb,o)=>S._p(b,c,m=>capsule(m?flipP(a):a,m?flipP(e):e,ra,rb),o),
  B:(b,c,p,h,r,o={})=>S._p(b,c,m=>rbox(m?flipP(p):p,h,r,m?flipR(o.rot):o.rot),o),
  L:(b,c,p,prof,o={})=>S._p(b,c,m=>lathe(m?flipP(p):p,prof,m?flipR(o.rot):o.rot),o),
  /* markings */
  mark:(p,r,c,o={})=>{const e=ell(p,r,o.rot),k=Math.min(...r),e2=o.sym&&ell(flipP(p),r,flipR(o.rot));return{f:(x,y,z)=>e2?Math.min(e.d(x,y,z),e2.d(x,y,z)):e.d(x,y,z),c:typeof c==='function'?c:col(c),glow:o.glow,soft:o.soft,a:o.a,over:o.over}},
  cut:(f,c,o={})=>({f,c:typeof c==='function'?c:col(c),...o}),
  skin(o,prims,paints=[]){const P=prims.flat();P.forEach((q,i)=>{if(!i)q.k=Math.max(q.k,.001)});skins.push(Object.assign({paints},o,{prims:P,F:field(P)}));return S},
  /* solid pieces. col: '#hex' or f(x,y,z) in the piece's own space; glow/wave: number or f(x,y,z) */
  add(b,g,c,o={}){const go=(bn,m)=>{const e=g.index?g.toNonIndexed():g.clone(),p=e.attributes.position,n=p.count,cc=new Float32Array(n*3),fx=new Float32Array(n*2),fn=typeof c==='function',k=fn?null:col(c);
    for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=fn?c(x,y,z):k,q=typeof v==='string'?col(v):v;cc.set(q,i*3);fx[i*2]=typeof o.glow==='function'?o.glow(x,y,z):o.glow||0;fx[i*2+1]=typeof o.wave==='function'?o.wave(x,y,z):o.wave||0}
    e.deleteAttribute('uv');e.setAttribute('color',new THREE.BufferAttribute(cc,3));e.setAttribute('aFx',new THREE.BufferAttribute(fx,2));const t=o.m?e.applyMatrix4(o.m):place(e,o);
    if(m){const P=t.attributes.position,N=t.attributes.normal;for(let i=0;i<n;i++){P.setX(i,-P.getX(i));N.setX(i,-N.getX(i))}for(const k2 of['position','normal','color','aFx']){const a=t.attributes[k2],z=a.itemSize;for(let i=0;i<n;i+=3)for(let j=0;j<z;j++){const u=a.array[(i+1)*z+j];a.array[(i+1)*z+j]=a.array[(i+2)*z+j];a.array[(i+2)*z+j]=u}}}
    parts.push({g:t,b:o.chain?null:bi[bn],chain:o.chain&&o.chain.map(q=>bi[m?flipName(q):q]),w:o.weights});if(!o.chain&&bi[bn]===undefined)throw Error('no bone '+bn)};
   go(b,false);if(o.sym||/L$/.test(b))go(flipName(b),true);return S},
  /* find the skin from outside: from = a point the ray passes through, dir = its direction */
  on(p,dir){const l=Math.hypot(...dir),d=dir.map(v=>v/l),F=(x,y,z)=>{let e=1e9;for(const s of skins)e=Math.min(e,s.F(x,y,z));return e},h=cast(F,[p[0]-d[0]*1.5,p[1]-d[1]*1.5,p[2]-d[2]*1.5],d,4);if(!h)return null;const g=[0,0,0,1];gradient(F,h[0],h[1],h[2],g);return{p:h,n:g.slice(0,3)}},
  /* plant a piece on the skin. grow: direction it grows in, blended with the surface normal by out */
  stick(b,g,c,o){const h=S.on(o.from,o.dir);if(!h||(o.near&&Math.hypot(...h.p.map((v,i)=>v-o.from[i]))>o.near))return S;const n=new THREE.Vector3(...h.n),y=o.grow?new THREE.Vector3(...o.grow).normalize().lerp(n,o.out??.25).normalize():n.clone(),z=o.grow?n.clone():new THREE.Vector3(...(o.face||[0,1,.001]));z.addScaledVector(y,-z.dot(y));if(z.lengthSq()<1e-5)z.set(0,0,1).addScaledVector(y,-y.z);z.normalize();const x=new THREE.Vector3().crossVectors(y,z);
   const m=new THREE.Matrix4().makeBasis(x,y,z);if(o.spin)m.multiply(new THREE.Matrix4().makeRotationY(o.spin));const s=o.s||1;m.scale(new THREE.Vector3(...(Array.isArray(s)?s:[s,s,s])));m.setPosition(h.p[0]-n.x*(o.sink??.01),h.p[1]-n.y*(o.sink??.01),h.p[2]-n.z*(o.sink??.01));return S.add(b,g,c,Object.assign({},o,{m}))},
  /* a line drawn on the skin: pts [x,y] seen from dir (default the front), tapering at the ends */
  ribbon(b,pts,w,c,o={}){const C=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]||0)),false,'catmullrom',.25),n=o.n||pts.length*4,P=[],N=[],dir=o.dir||[0,0,-1],dv=new THREE.Vector3(...dir).normalize(),t=new THREE.Vector3(),q=new THREE.Vector3(),R=[];for(let i=0;i<=n;i++){const u=i/n;C.getPoint(u,q);C.getTangent(u,t);const s=new THREE.Vector3().crossVectors(t,dv).normalize(),W=w*(o.even?1:Math.pow(Math.sin(Math.PI*(.08+u*.84)),.6))*(1+.25*Math.sin(i*2.3));const e=[];for(const k of[-1,0,1]){const h=S.on([q.x+s.x*W*k,q.y+s.y*W*k,q.z+s.z*W*k],dir);if(!h)return S;e.push(h)}R.push(e)}
   for(let i=0;i<n;i++)for(let j=0;j<2;j++){const f=[R[i][j],R[i][j+1],R[i+1][j+1],R[i+1][j]];for(const k of[0,1,2,0,2,3]){const h=f[k],l=j+([1,2].includes(k)?1:0)===1?.007:.002;P.push(h.p[0]+h.n[0]*l,h.p[1]+h.n[1]*l,h.p[2]+h.n[2]*l);N.push(...h.n)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));/* face outward */const a=P,x=(a[3]-a[0]),y=a[4]-a[1],z=a[5]-a[2],X=a[6]-a[0],Y=a[7]-a[1],Z=a[8]-a[2];if((y*Z-z*Y)*N[0]+(z*X-x*Z)*N[1]+(x*Y-y*X)*N[2]<0)for(let i=0;i<P.length;i+=9)for(let j=0;j<3;j++){const u=P[i+3+j];P[i+3+j]=P[i+6+j];P[i+6+j]=u}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));return S.add(b,g,c,o)},
  leg(n,parent,h,f,k){S.bone(n,parent,h);if(k)S.bone(n.replace('leg','shin'),n,k);const add=(m)=>{const q=m?flipP:p=>p;S.opt.legs=S.opt.legs||[];S.opt.legs.push({u:m?flipName(n):n,l:k?(m?flipName(n):n).replace('leg','shin'):null,h:q(h),f:q(f),k:k?q(k):null,parent:m?flipName(parent):parent})};add(false);if(/L$/.test(n))add(true);return S},
  eyes(o){faces.push(Object.assign({kind:1,rx:.07,ry:.085,bulge:.18,b:'head'},o));return S},
  mouth(o){faces.push(Object.assign({kind:3,w:.07,h:.05,b:'head'},o));return S},
  sigil(o){S.sig=o;return S}};
 S.finish=()=>{
  const O={pos:[],nor:[],col:[],fx:[],face:[],si:[],sw:[],idx:[]},push=(p,n,c,f,u,sk)=>{O.pos.push(...p);O.nor.push(...n);O.col.push(...c);O.fx.push(...f);O.face.push(...u);const a=[0,0,0,0],w=[0,0,0,0];sk.forEach(([b,k],i)=>{a[i]=b;w[i]=k});O.si.push(...a);O.sw.push(...w)};
  for(const s of skins){const m=sculpt(s),b=O.pos.length/3;for(let i=0;i<m.glow.length;i++)push(m.pos.slice(i*3,i*3+3),m.nor.slice(i*3,i*3+3),m.col.slice(i*3,i*3+3),[m.glow[i],0],[0,0,0],m.skin[i]);for(const i of m.idx)O.idx.push(i+b)}
  const bodyN=O.pos.length/3,all=skins.flatMap(s=>s.prims),F=(x,y,z)=>{let d=1e9;for(const s of skins)d=Math.min(d,s.F(x,y,z));return d};
  for(const q of parts){const g=q.g,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,fx=g.attributes.aFx,key=new Map();for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],N=[n.getX(i),n.getY(i),n.getZ(i)],C=[c.getX(i),c.getY(i),c.getZ(i)],id=[...v,...N,...C].map(t=>Math.round(t*4000)).join();let j=key.get(id);
    if(j===undefined){j=O.pos.length/3;key.set(id,j);let sk=[[q.b,1]];/* weights(x,y,z) -> [[bone name, share],...]: a piece stretched between bones (bellows) */if(q.w)sk=q.w(...v).map(([n,k])=>[bi[n],k]);else if(q.chain){const d=q.chain.map(b=>{const P=bones[b].p;return[b,1/(1e-5+Math.pow((P[0]-v[0])**2+(P[1]-v[1])**2+(P[2]-v[2])**2,1.5))]}).sort((a,b)=>b[1]-a[1]).slice(0,2),s=d.reduce((a,b)=>a+b[1],0);sk=d.map(([b,w])=>[b,w/s])}push(v,N,C,[fx.getX(i),fx.getY(i)],[0,0,0],sk)}O.idx.push(j)}}
  /* what colour is the skin here? */
  const tint=(x,y,z)=>{let S0=skins[0],b=1e9;for(const s of skins){const d=s.F(x,y,z);if(d<b){b=d;S0=s}}let c=null,mn=1e9;for(const P of S0.prims)mn=Math.min(mn,P.d(x,y,z));let s=0;c=[0,0,0];for(const P of S0.prims){const w=Math.exp(-(P.d(x,y,z)-mn)/(S0.cols||.012));s+=w;const q=typeof P.c==='function'?P.c(x,y,z):P.c;for(let a=0;a<3;a++)c[a]+=q[a]*w}for(let a=0;a<3;a++)c[a]/=s;
   for(const P of S0.paints)if(!P.soft&&P.f(x,y,z)<0)c=typeof P.c==='function'?P.c(x,y,z):P.c;for(const P of S0.paints)if(P.soft){const w=Math.max(0,Math.min(1,.5-P.f(x,y,z)/P.soft));c=mix(c,P.c,w*(P.a||1))}
   const g=[0,0,0,1];gradient(S0.F,x,y,z,g);let o=0;for(const q of[.05,.12])o+=Math.max(0,1-S0.F(x+g[0]*q,y+g[1]*q,z+g[2]*q)/q);const h=1-(S0.shade??.42)*Math.min(1,o*.62)-.1*Math.max(0,-g[1]);return[c[0]*(h*.96+.04),c[1]*(h*1.02-.02),c[2]*(h*.8+.2)]};
  const V3=(...a)=>new THREE.Vector3(...a),frame=(p,dir)=>{const d=V3(...(dir||[0,0,-1])).normalize(),h=cast(F,[p[0]-d.x*1.5,p[1]-d.y*1.5,(p[2]||0)-d.z*1.5],[d.x,d.y,d.z],4);if(!h)return null;const g=[0,0,0,1];let n=V3(0,0,0);for(const[a,b]of[[0,0],[.02,0],[-.02,0],[0,.02],[0,-.02]]){gradient(F,h[0]+a,h[1]+b,h[2],g);n.add(V3(g[0],g[1],g[2]))}n.normalize();const up=V3(0,1,0).addScaledVector(n,-n.y).normalize(),rt=V3().crossVectors(up,n);return{h:V3(...h),n,up,rt}};
  const lift=(f,u,v,off)=>{const q=V3().copy(f.h).addScaledVector(f.rt,u).addScaledVector(f.up,v),s=q.clone().addScaledVector(f.n,.12),c=cast(F,[s.x,s.y,s.z],[-f.n.x,-f.n.y,-f.n.z],.3);let k=c?V3(...c).sub(q).dot(f.n):-.06;return{q,k}};
  const eyeP=[];
  for(const E of faces){if(E.kind===1)for(const m of E.one?[false]:[false,true]){const f=frame(E.p,E.dir);if(!f)throw Error('eye misses the body');if(E.lean){f.n.addScaledVector(V3(...E.lean),1).normalize();f.up.set(0,1,0).addScaledVector(f.n,-f.n.y).normalize();f.rt.crossVectors(f.up,f.n)}if(E.tilt){f.rt.applyAxisAngle(f.n,E.tilt);f.up.applyAxisAngle(f.n,E.tilt)}
    const sk=tint(f.h.x,f.h.y,f.h.z),b0=O.pos.length/3,sg=18,rings=[0,.4,.75,1],kind=m?2:1;eyeP.push(f.h.clone());
    rings.forEach((r,ri)=>{for(let j=0;j<(ri?sg:1);j++){const a=j/sg*Math.PI*2,u=Math.cos(a)*r,v=Math.sin(a)*r,{q,k}=lift(f,u*E.rx,v*E.ry),e=k+.004+(E.out||0)+E.bulge*E.rx*(1-r*r);q.addScaledVector(f.n,e);const N=f.n.clone().addScaledVector(f.rt,u*.45).addScaledVector(f.up,v*.45).normalize();if(m){q.x*=-1;N.x*=-1}
      push([q.x,q.y,q.z],[N.x,N.y,N.z],E.lid?col(E.lid):sk,[0,0],[u,v,kind],[[bi[m?flipName(E.b):E.b],1]])}});
    const T=(a,b,c)=>m?O.idx.push(b0+a,b0+c,b0+b):O.idx.push(b0+a,b0+b,b0+c),R=(ri,j)=>ri?1+(ri-1)*sg+j%sg:0;for(let j=0;j<sg;j++){T(0,R(1,j),R(1,j+1));for(let r=1;r<rings.length-1;r++){T(R(r,j),R(r+1,j),R(r+1,j+1));T(R(r,j),R(r+1,j+1),R(r,j+1))}}}
   else{const f=frame(E.p,E.dir);if(!f)throw Error('mouth misses the body');/* no wider than the mouth can open: a bigger patch smears the colours around it */const b0=O.pos.length/3,A=12,B=7,g=[0,0,0,1],Um=Math.min(1,(S.opt.mouthW||.62)*1.36),M=[],put=(V,c)=>push([V[0],V[1],V[2]],[V[3],V[4],V[5]],c,[0,0],[V[9],V[10],3],[[bi[E.b],1]]);for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const u=(i/A*2-1)*Um,v=j/B*1.9-1.15,{q,k}=lift(f,u*E.w*1.12,v*E.h*1.35-E.h*.22);q.addScaledVector(f.n,k);gradient(F,q.x,q.y,q.z,g);const c=tint(q.x,q.y,q.z);const e=Math.max(Math.abs(u)/Um,Math.abs(j/B*2-1)),o=.002+.0095*(1-e*e*e*e);/* its edge hugs the skin, its middle stands clear of it: no chin through the lip */const V=[q.x+g[0]*o,q.y+g[1]*o,q.z+g[2]*o,g[0],g[1],g[2],q.x,q.y,q.z,u,v];M.push(V);put(V,c)}
    /* where the edge of a marking runs through the patch (a face in the fur, a stripe) it is cut along that edge, as the skin under it is: no smeared box round the mouth */
    let hard=[],near=1e9;for(const s of skins){const d=s.F(f.h.x,f.h.y,f.h.z);if(d<near){near=d;hard=s.paints.filter(P=>!P.soft)}}/* where no mouth ever gets to, however wide it opens or grins, the skin itself shows */const wm=(S.opt.mouthW||.62)*1.3,out=V=>{const x=Math.abs(V[9])/wm;return x>1.06||V[10]<-.05-.605*Math.abs(x*x-.5)-1.05*Math.sqrt(Math.max(0,1-x*x))};
    const mid=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
    const tri=(a,b,c)=>{let L=[[M[a],M[b],M[c]]];if(L[0].every(out))return;for(const P of hard)L=L.flatMap(t=>{const q=t.map(v=>P.f(v[6],v[7],v[8])),n=q.map(v=>v<0),k=n[0]===n[1]?n[1]===n[2]?-1:2:n[0]===n[2]?1:0;if(k<0)return[t];const x=(k+1)%3,y=(k+2)%3,X=mid(t[k],t[x],q[k]/(q[k]-q[x])),Y=mid(t[k],t[y],q[k]/(q[k]-q[y]));return[[t[k],X,Y],[X,t[x],t[y]],[X,t[y],Y]]});
     if(L.length<2){O.idx.push(b0+a,b0+b,b0+c);return}for(const t of L){if(t.every(out))continue;const m=[6,7,8].map(i=>(t[0][i]+t[1][i]+t[2][i])/3),n=O.pos.length/3;for(const V of t)put(V,tint(V[6]+(m[0]-V[6])*.05,V[7]+(m[1]-V[7])*.05,V[8]+(m[2]-V[8])*.05));O.idx.push(n,n+1,n+2)}};
    for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i;tri(a,a+1,a+A+2);tri(a,a+A+2,a+A+1)}}}
  /* scale so the whole creature stands exactly 1 tall */
  let top=0,back=0,wide=0,low=1e9;for(let i=0;i<O.pos.length;i+=3){top=Math.max(top,O.pos[i+1]);low=Math.min(low,O.pos[i+1]);wide=Math.max(wide,Math.abs(O.pos[i]),Math.abs(O.pos[i+2]))}
  const k=1/(S.opt.top||top),geo=new THREE.BufferGeometry(),f=(a,n)=>new THREE.Float32BufferAttribute(a,n);for(let i=0;i<O.pos.length;i++)O.pos[i]*=k;
  geo.setAttribute('position',f(O.pos,3));geo.setAttribute('normal',f(O.nor,3));geo.setAttribute('color',f(O.col,3));geo.setAttribute('aFx',f(O.fx,2));geo.setAttribute('aFace',f(O.face,3));geo.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(O.si,4));geo.setAttribute('skinWeight',f(O.sw,4));geo.setIndex(O.idx);
  geo.boundingBox=new THREE.Box3(V3(-wide*k,0,-wide*k),V3(wide*k,1,wide*k));geo.boundingSphere=new THREE.Sphere(V3(0,.5,0),Math.max(.9,wide*k*1.5));
  let sig=null;if(S.sig){const s=S.sig,fr=frame(s.p,s.dir);if(fr){const P=[],N=[],U=[],I=[],n=8;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n*2-1,v=j/n*2-1,{q,k:kk}=lift(fr,u*s.r,v*s.r);q.addScaledVector(fr.n,Math.max(kk,-.05)+.008+(s.out||0));P.push(q.x*k,q.y*k,q.z*k);N.push(fr.n.x,fr.n.y,fr.n.z);U.push(u*.5+.5,v*.5+.5)}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+2,a,a+n+2,a+n+1)}
    const g=new THREE.BufferGeometry();const b=bones[bi[s.b]].p;for(let i=0;i<P.length;i+=3){P[i]-=b[0]*k;P[i+1]-=b[1]*k;P[i+2]-=b[2]*k}g.setAttribute('position',f(P,3));g.setAttribute('normal',f(N,3));g.setAttribute('uv',f(U,2));g.setIndex(I);sig={g,b:s.b}}}
  const B=bones.map(b=>({n:b.n,parent:b.parent,w:V3(...b.p).multiplyScalar(k)}));for(const b of B)b.p=b.parent<0?b.w.clone():b.w.clone().sub(B[b.parent].w);
  const inv=B.map(b=>new THREE.Matrix4().makeTranslation(-b.w.x,-b.w.y,-b.w.z));
  return{geo,bones:B,bi,inv,sig,k,wide:wide*k,tris:O.idx.length/3,verts:O.pos.length/3,opt:S.opt,mean:eyeP.length?eyeP[0].multiplyScalar(k):V3(0,.7,.2)}};
 return S}
