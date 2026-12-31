/* OLD THORNBACK. Very old, very warm, very asleep: a hill of a tortoise with a red dome, gold on its back, moss, small flowers and a nest.
   From Sprouts (a great red dome, a coral head, a cream mouth, gold bumps). Not a buddy, not a Guardian: no hp, no light, no name in any list, so
   nothing can fight, throw at or catch him.
     const T=createThornback(G);T.place(x,z,yaw);off=T.solid();   then T.update(dt) every frame
     T.wake(k)  0 asleep, .5 one eye open, 1 both eyes and head up. T.wake(null) = by himself, from how near G.player is (the default)
     T.look(pos|null)  what he watches; null = the player, while he is awake
     T.yawn()  now (else rarely, by himself). T.breathe 0..1 (read), T.clip 'sleep'|'awake'|'yawn' (read)
     T.colliders()  [{x,z,r,top}] in the world, about 20 cm apart. The way up is over his head: three jumps. T.solid() adds them all and returns one remove()
     warmThornback()  sculpts him ahead of time, in two halves
     createThornback(G,{on(name){}})  name: wake, sleep, yawn, puff, for whoever does sound
   One skinned mesh, one draw call (plus the shadow pass), the buddies' own shader, so no new shader to compile. Near and far bodies share one skeleton. */
import {THREE,clamp,damp,rng} from '../core/kit.js';import {sculptor} from './creatures-build.js';import {buddyMat} from './creatures-mat.js';import {tube,blade,orb,mix,col} from './creatures-geo.js';
const {sin,cos,PI,abs,max,min,hypot,pow,floor,atan2,exp}=Math,TAU=PI*2,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},V=(...a)=>new THREE.Vector3(...a);
export const TALL=4.2;                    /* metres to the top of the shell; everything below is in shares of it, +z the way he faces */
const FAR=70,CZ=-.12,RX=.655,RZ=.735,SPLIT=.87;
/* ---- the dome: a place on it from r (0 top .. 1 rim) and a (0 = over the head) ---- */
const rim=a=>{const c=cos(a),s=abs(sin(a));return .10+.23*pow(max(0,c),5)+.07*pow(max(0,-c),6)+.05*exp(-pow((s-.72)/.16,2))};
const dome=(r,a,h=0)=>{const t=r*1.54,f=pow(sin(min(t,PI/2)),.90)*(1+.085*sm(.86,1,r)),y0=rim(a);return[sin(a)*RX*f*(1+h),y0+(1-y0)*pow(max(0,cos(t)),.94)*(1+h),CZ+cos(a)*RZ*f*(1+h)]};
const normal=(r,a)=>{const e=.02,r0=max(.03,r),p=dome(r0,a),u=dome(min(1,r0+e),a),v=dome(r0,a+e),A=V(u[0]-p[0],u[1]-p[1],u[2]-p[2]),B=V(v[0]-p[0],v[1]-p[1],v[2]-p[2]);return A.cross(B).normalize().multiplyScalar(-1)};
const flip=normal(.4,.7).y<0?-1:1,norm=(r,a)=>normal(r,a).multiplyScalar(flip);
const at=(r,a,h)=>{const p=dome(r,a),n=norm(r,a);return[p[0]+n.x*h,p[1]+n.y*h,p[2]+n.z*h]};
/* where the moss lies: a big blanket over his left hip, a smaller one on the right shoulder. >0 = moss */
const PATCH=[[.42,2.35,.40],[.70,2.0,.26],[.66,2.75,.24],[.60,-.95,.17],[.86,-1.25,.13],[.50,-2.6,.12]].map(([r,a,s])=>[sin(a)*r,cos(a)*r,s]);
const mossy=(u,v)=>{let m=-1;for(const[x,z,s]of PATCH)m=max(m,1-hypot(u-x,v-z)/s);return m+.13*sin(u*17+1)*sin(v*14-u*6)};
const C={groove:'#451622',edge:'#8a2c3a',mid:'#a83c46',light:'#c85a5a',pale:'#dc8078',gold:'#dca436',goldD:'#8f5a1c',goldL:'#ffe08a',skin:'#d67468',skinD:'#a04a52',skinL:'#ea9f8c',cream:'#f3e8c8',maw:'#5a1a2c',moss:'#7f9c40',mossD:'#4c7034',mossL:'#aec060'};
/* ---- the plates: a row of five down the back, four each side, and a ring of small ones round the rim ---- */
const SEEDS=[[0,.68],[0,.35],[0,0],[0,-.35],[0,-.68]];for(const[x,z]of[[.50,.52],[.50,.175],[.50,-.175],[.48,-.52]])SEEDS.push([x,z],[-x,z]);
const RIM=22;
function cells(){const out=[],ring=[];for(let i=0;i<RIM*2;i++){const a=i/(RIM*2)*TAU;ring.push([sin(a)*SPLIT,cos(a)*SPLIT])}
 for(const s of SEEDS){let P=ring.slice();for(const o of SEEDS){if(o===s)continue;const mx=(s[0]+o[0])/2,mz=(s[1]+o[1])/2,nx=o[0]-s[0],nz=o[1]-s[1],f=p=>(p[0]-mx)*nx+(p[1]-mz)*nz,Q=[];
   for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],fa=f(a),fb=f(b);if(fa<=0)Q.push(a);if((fa<0)!==(fb<0)&&abs(fa-fb)>1e-9){const t=fa/(fa-fb);Q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}P=Q}out.push({s,P,big:1})}
 for(let i=0;i<RIM;i++){const a0=i/RIM*TAU,a1=(i+1)/RIM*TAU,am=(a0+a1)/2,p=(a,r)=>[sin(a)*r,cos(a)*r];out.push({s:p(am,(1+SPLIT)/2),P:[p(a0,SPLIT),p(am,SPLIT),p(a1,SPLIT),p(a1,1),p(am,1),p(a0,1)]})}
 return out}
const plateCol=(k,x,y,z,seed,big)=>{const v=.82+.34*sm(.15,1,y),j=1+.10*sin(seed*7.7);let c=mix(k<.5?mix(C.groove,C.edge,k*2):mix(C.edge,C.light,(k-.5)*2),C.pale,big&&k>.9?.35:0);return[c[0]*v*j,c[1]*v*(2-j),c[2]*v]};
/* one plate: groove, bevel, two growth rings, a soft crown. Mossy corners sit a little higher and turn green */
function plate(c,seed){const R=c.big?[[1,0,0],[.945,.020,.5],[.86,.034,.95],[.60,.042,.60],[.54,.048,.92]]:[[1,0,0],[.90,.018,.5],[.74,.032,.98]],P=[];
 for(let i=0;i<c.P.length;i++){const a=c.P[i],b=c.P[(i+1)%c.P.length],n=c.big?max(1,Math.round(hypot(a[0]-b[0],a[1]-b[1])/.17)):1;for(let q=0;q<n;q++)P.push([a[0]+(b[0]-a[0])*q/n,a[1]+(b[1]-a[1])*q/n])}
 const n=P.length,pos=[],cols=[],idx=[];let mx=0,mz=0;for(const p of P){mx+=p[0]/n;mz+=p[1]/n}
 const put=(u,v,h,k,s=1)=>{const r=min(1,hypot(u,v)),a=atan2(u,v),my=mossy(u,v),m=!c.big&&k>0?0:k<=.5&&s!==0?sm(-.10,.02,my-.16*k):sm(.30,.36,my),p=at(r,a,(c.big?h:h*(1+.35*sm(.8,1,r)))+m*.012*(k>0?1:1.6));pos.push(...p);let q=plateCol(k,p[0],p[1],p[2],seed,c.big);if(m>0)q=mix(q,mix(mix(C.mossD,C.moss,.35+.65*k),C.mossL,.35*sm(.55,1,p[1])*k),m);cols.push(q)};
 for(const[s,h,k]of R)for(const p of P)put(mx+(p[0]-mx)*s,mz+(p[1]-mz)*s,h,k);put(mx,mz,R[R.length-1][1]+.003,.8);
 for(let q=0;q<R.length-1;q++)for(let i=0;i<n;i++){const a=q*n+i,b=q*n+(i+1)%n;idx.push(a,a+n,b,b,a+n,b+n)}const l=(R.length-1)*n;for(let i=0;i<n;i++)idx.push(l+i,R.length*n,l+(i+1)%n);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
 /* face outward whatever way the polygon runs */
 const t=i=>V(pos[i*3],pos[i*3+1],pos[i*3+2]),N=V();N.crossVectors(t(idx[1]).sub(t(idx[0])),t(idx[2]).sub(t(idx[0])));const o=norm(min(.95,hypot(mx,mz)),atan2(mx,mz));if(N.dot(o)<0)for(let i=0;i<idx.length;i+=3){const s=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=s}g.setIndex(idx);
 g.computeVertexNormals();const M=new Map();for(let i=0;i<cols.length;i++)M.set(key(pos[i*3],pos[i*3+1],pos[i*3+2]),cols[i]);return{g,c:(x,y,z)=>M.get(key(x,y,z))||col(C.mid)}}
const key=(x,y,z)=>Math.round(x*2e4)+','+Math.round(y*2e4)+','+Math.round(z*2e4);
/* a blunt gold thorn, worn round by a thousand years */
function thorn(r,n=9){const p=[[.0,1],[.40,.86],[.76,.44],[1,0]],P=[],I=[];for(const[x,y]of p)for(let i=0;i<n;i++){const a=i/n*TAU;P.push(sin(a)*x*r,y*r*1.12,cos(a)*x*r)}for(let q=0;q<3;q++)for(let i=0;i<n;i++){const a=q*n+i,b=q*n+(i+1)%n;if(q)I.push(a,a+n,b);I.push(b,a+n,b+n)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
/* a tiny five-petalled flower facing +y, twenty-odd triangles */
function flower(r,n=5){const P=[],q=(...v)=>P.push(...v);for(let i=0;i<n;i++){const a=i/n*TAU,w=.50,f=(b,d,y)=>[sin(a+b)*d*r,y*r,cos(a+b)*d*r],o=f(0,.12,.10),l=f(-w,.72,.22),t=f(0,1,.30),k=f(w,.72,.22);q(...o,...l,...t,...o,...t,...k)}
 for(let i=0;i<5;i++){const a=i/5*TAU,b=(i+1)/5*TAU,d=.34*r;q(0,.42*r,0,sin(a)*d,.20*r,cos(a)*d,sin(b)*d,.20*r,cos(b)*d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g}
const basis=(r,a,h,spin=0,s=1)=>{const n=norm(r,a),p=at(r,a,h),z=V(sin(a+PI/2),0,cos(a+PI/2)),x=V().crossVectors(n,z).normalize();z.crossVectors(x,n);const m=new THREE.Matrix4().makeBasis(x,n,z);if(spin)m.multiply(new THREE.Matrix4().makeRotationY(spin));m.scale(V(...(Array.isArray(s)?s:[s,s,s])));m.setPosition(...p);return m};
const eul=(r,a)=>{const e=new THREE.Euler().setFromRotationMatrix(basis(r,a,0));return[e.x,e.y,e.z]};
const NEST=[.27,.80],EYE=[.150,.345,.955];
function model(far){const S=sculptor(),R=rng(41);S.opt.top=1;S.opt.iris='#e09a20';
 S.bone('base',null,[0,0,0]).bone('shell','base',[0,.06,CZ]).bone('neck','base',[0,.22,.36]).bone('head','neck',[0,.22,.62]).bone('jaw','head',[0,.125,.66]).bone('eyeL','head',[EYE[0],EYE[1],.90]).bone('shutL','head',[EYE[0],EYE[1],.90]).bone('browL','head',[.15,.42,.90])
  .bone('legFL','base',[.42,.2,.34]).bone('legBL','base',[.44,.2,-.58]).bone('tail1','base',[0,.14,-.78]).bone('tail2','tail1',[.05,.08,-.96]);
 const np=at(NEST[0],NEST[1],.03);S.bone('nest','shell',np).bone('bird','nest',[np[0],np[1]+.05,np[2]]).bone('birdH','bird',[np[0],np[1]+.095,np[2]+.02]);
 /* head and neck. Folds down the neck, a paler, older muzzle, a cream lip */
 const sk=(x,y,z)=>{let c=mix(C.skinD,C.skin,sm(.02,.26,y));c=mix(c,C.skinL,.75*sm(.90,1.06,z)*sm(.1,.2,y)+.35*sm(.34,.46,y));const f=z<.70?sm(.2,1,sin(z*62+y*5))*.42*sm(.72,.60,z):0;return mix(c,C.skinD,f)};
 const lip=(x,z)=>.118+1.15*x*x+.02*sm(.8,.6,z);
 S.skin({tris:far?210:1600,cols:.02,shade:.24},[S.E('head',sk,[0,.245,.80],[.262,.215,.255]),S.C('neck',sk,[0,.235,.34],[0,.24,.70],.20,.19,{k:.06}),S.E('head',sk,[0,.185,.965],[.215,.125,.150],{k:.08}),S.E('head',sk,[.150,.345,.905],[.100,.092,.088],{sym:1,k:.07}),S.E('head',sk,[.17,.16,.86],[.10,.09,.14],{sym:1,k:.05})],
  far?[]:[S.cut((x,y,z)=>max(y-lip(x,z),hypot(x/.222,(z-.86)/.222)-1),C.maw),S.mark([.215,.235,.93],[.06,.045,.09],'#c8404c',{sym:1,soft:.05,a:.40,over:0})]);
 /* the cream lip: a worn ridge, all the way round to the corners of a small smile */
 {const L=[];for(let i=0;i<=16;i++){const f=(i/8-1)*1.95;let h=null,y=.13;for(let q=0;q<3;q++){h=S.on([sin(f)*.3,y,.86+cos(f)*.3],[-sin(f),0,-cos(f)]);if(!h)break;y=lip(h.p[0],h.p[2])+.010+.030*pow(abs(i/8-1),6)}if(h)L.push([h.p[0]+h.n[0]*.002,h.p[1],h.p[2]+h.n[2]*.002])}
  S.add('head',tube(L,[.006,.015,.018,.019,.018,.015,.006],far?3:5,far?7:24),C.cream)}
 S.skin({tris:far?90:360,cols:.02,shade:.2},[S.E('jaw',sk,[0,.082,.860],[.236,.080,.225]),S.E('jaw',sk,[0,.080,.985],[.165,.066,.105],{k:.04})],far?[]:[S.cut((x,y,z)=>lip(x,z)-.012-y,C.maw)]);
 if(!far)S.add('jaw',orb(1,1),(x,y,z)=>mix('#c8505c','#ee8088',sm(-.2,.9,z)),{p:[0,.146,.935],s:[.098,.030,.125]});
 /* belly, feet, tail */
 const foot=(x,y,z)=>mix(C.skinD,C.skin,sm(.0,.2,y)*.85);
 S.skin({tris:far?60:150,cols:.02,shade:.35},[S.E('shell','#702032',[0,.15,CZ],[.57,.24,.63])]);
 S.skin({tris:far?170:760,cols:.02,shade:.3},[S.C('legFL',foot,[.43,.22,.34],[.515,.055,.52],.16,.128,{k:.04}),S.E('legFL',foot,[.52,.03,.60],[.138,.085,.14],{k:.05}),S.C('legBL',foot,[.45,.22,-.54],[.55,.05,-.66],.16,.125,{k:.04}),S.E('legBL',foot,[.56,.03,-.66],[.132,.08,.15],{k:.05})]);
 S.skin({tris:far?40:260,cols:.02,shade:.25},[S.C('tail1',foot,[0,.17,-.74],[.05,.085,-.95],.13,.088,{k:.05}),S.C('tail2',foot,[.05,.085,-.95],[.17,.055,-1.05],.088,.045,{k:.04})]);
 if(!far)for(const[b,x,z]of[['legFL',.52,.60],['legBL',.56,-.65]])for(const q of[-1,0,1]){const a=q*.62+(z<0?.75:.12),d=z<0?.118:.125;S.add(b,thorn(1,8),(X,Y)=>mix('#b89a6a',C.cream,sm(.0,.6,Y)),{p:[x+sin(a)*(d-.012),.030,z+cos(a)*(d-.012)],s:[.032,.052,.036],r:[PI/2-.12,0,-a],})}
 /* the shell */
 const cs=cells();
 if(far){const P=[],I=[],J=[0,.2,.42,.64,.82,.875,1],nr=6,ns=RIM;for(let j=0;j<=nr;j++)for(let i=0;i<ns;i++)P.push(...at(J[j],i/ns*TAU,j===5?.005:.03));for(let j=0;j<nr;j++)for(let i=0;i<ns;i++){const a=j*ns+i,b=j*ns+(i+1)%ns;if(j)I.push(a,a+ns,b);I.push(b,a+ns,b+ns)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const M=new Map();for(let j=0;j<=nr;j++)for(let i=0;i<ns;i++){const u=sin(i/ns*TAU)*J[j],v=cos(i/ns*TAU)*J[j],o=(j*ns+i)*3;let d1=9,d2=9;if(j<5)for(const s of SEEDS){const d=hypot(u-s[0],v-s[1]);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}const y=P[o+1],m=j>4?0:sm(.0,.12,mossy(u,v));M.set(key(P[o],y,P[o+2]),mix(plateCol(j===5?.1:j<5?.42+.5*sm(0,.14,d2-d1):i%2?.95:.66,0,y,0,1,0),C.moss,m))}
  S.add('shell',g,(x,y,z)=>M.get(key(x,y,z))||col(C.mid))}
 else cs.forEach((c,i)=>{const p=plate(c,i);S.add('shell',p.g,p.c)});
 /* gold on his back: one blunt thorn to a plate, bigger along the spine, swallowed where the moss is deep */
 SEEDS.forEach((s,i)=>{const r=hypot(...s),a=atan2(...s);if(mossy(...s)>.45||hypot(s[0]-sin(NEST[1])*NEST[0],s[1]-cos(NEST[1])*NEST[0])<.12)return;const q=(i<5?.078:.062)*(1+.12*sin(i*5));S.add('shell',thorn(q,far?5:9),(x,y,z)=>mix(mix(C.goldD,C.gold,sm(-.1,.5,y/q)),C.goldL,sm(.6,1,y/q)),{m:basis(r,a,.034,i)})});
 /* cushions of moss, so the outline is soft on that side */
 const pads=[[.36,2.3,.21],[.50,1.92,.18],[.54,2.62,.19],[.68,2.25,.19],[.74,1.86,.15],[.73,2.72,.15],[.20,2.6,.15],[.86,2.12,.12],[.42,3.0,.13],[.60,-.95,.15],[.76,-1.12,.11],[.47,-.80,.10],[.52,-2.6,.12],[.30,1.75,.12]];
 S.skin({tris:far?170:880,cols:.018,shade:.55,soft:.05},pads.map(([r,a,s],i)=>S.E('shell',(x,y,z)=>mix(mix(C.mossD,i%3?C.moss:'#6d9440',sm(.15,.60,y+.05*sin(x*31)*sin(z*27))),C.mossL,(i%2?.75:.35)*sm(.55,.9,y+.09*sin(x*19+z*23))),at(r,a,.020),[s,.040+.18*s,s*(1+.12*sin(i*3))],{rot:eul(r,a),k:.030})).concat(far?[]:[[2.0,.88,.13],[2.22,.90,.20],[2.46,.88,.11],[-1.12,.88,.12]].map(([a,r,l],i)=>{const p=at(r,a,.03),e=at(1,a,.035);return S.C('shell',C.mossD,p,[e[0],e[1]-l+.05,e[2]],.05,.022,{k:.05})})));
 if(far){for(const[r,a,c]of[[.4,2.3,'#fff'],[.6,2.0,'#ffd84a'],[.6,2.7,'#fff'],[.62,-.95,'#fff']])S.add('shell',new THREE.OctahedronGeometry(.03,0),c,{m:basis(r,a,.07)});S.add('nest',new THREE.CylinderGeometry(.10,.075,.06,7),'#8a6238',{p:np});return S.finish()}
 /* tufts */
 for(let i=0;i<10;i++){const[r0,a0,s]=pads[floor(R()*9.99)],r=r0+(R()-.5)*s,a=a0+(R()-.5)*s*1.6,l=.07+R()*.05,n=norm(r,a);S.stick('shell',blade(l,.030,{n:2,curl:.7,tip:.9,th:.2}),(x,y)=>mix('#6f9a3c','#c8dc6a',y/l),{from:at(r,a,.06),dir:[-n.x,-n.y,-n.z],near:.12,grow:[R()-.5,1,R()-.5],out:.5,sink:.012,wave:(x,y)=>-y*.05})}
 /* small flowers, in families */
 const fam=[[.40,2.15,.17,'#ffffff','#ffc83a',8],[.62,2.50,.15,'#ffe066','#f08a20',6],[.64,1.98,.12,'#c8d4ff','#ffe27a',4],[.60,-.98,.11,'#ffffff','#ffc83a',4],[.24,2.55,.08,'#ffe066','#f08a20',2],[.51,-2.6,.05,'#c8d4ff','#ffe27a',2]];
 for(const[r0,a0,s,c,m,N]of fam)for(let i=0;i<N;i++){const b=i*2.4+R(),d=s*pow((i+.4)/N,.5),u=sin(a0)*r0+sin(b)*d,v=cos(a0)*r0+cos(b)*d,r=hypot(u,v),a=atan2(u,v),q=.034+R()*.016,n=norm(r,a);S.stick('shell',flower(q),(x,y,z)=>hypot(x,z)<q*.36&&y>q*.15?m:mix(m,c,sm(.1,.45,hypot(x,z)/q)),{from:at(r,a,.06),dir:[-n.x,-n.y,-n.z],near:.12,grow:[n.x,n.y+.7,n.z],out:0,spin:R()*6,sink:-.004,wave:-.004})}
 /* the nest: a bowl of twigs, three eggs, and the bird who lives there */
 {const Q=[0,0,0];const nm=(o)=>{const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.10,0,-.12));m.setPosition(...np);return o?m.multiply(o):m},tw=(x,y,z)=>mix('#6a4424','#c89a58',.5+.5*sin(x*90+z*70+y*160));
  S.add('nest',new THREE.LatheGeometry([[.0,.012],[.052,.012],[.086,.052],[.104,.058],[.118,.038],[.112,-.01],[.085,-.05]].reverse().map(p=>new THREE.Vector2(...p)),11),(x,y,z)=>hypot(x,z)<.07?'#4a2e18':mix('#7a5230','#b58648',.5+.5*sin(atan2(x,z)*9+y*90)),{m:nm()});
  for(let i=0;i<9;i++){const a=i*2.4,r=.100+.008*sin(i*5),t=[cos(a)*.075,.020*sin(i*7),-sin(a)*.075],c=[sin(a)*r,.030+.020*sin(i*3),cos(a)*r];S.add('nest',tube([[c[0]-t[0],c[1]-t[1],c[2]-t[2]],[c[0]*1.16,c[1]+.004,c[2]*1.16],[c[0]+t[0],c[1]+t[1],c[2]+t[2]]],[.006,.008,.005],3,3),tw,{m:nm()})}
  for(const[x,z]of[[-.045,-.02],[-.02,-.052],[-.052,-.055]])S.add('nest',thorn(.024,7),'#a8dce0',{m:nm(new THREE.Matrix4().makeTranslation(x,.020,z).scale(V(1,1.5,1)))});
  const b=[np[0]+.012,np[1]+.062,np[2]+.018],bl='#3f8fd8',at2=(x,y,z)=>[b[0]+x,b[1]+y,b[2]+z];
  S.add('bird',orb(.046,1),(x,y,z)=>z>.012&&y<.02?'#ffd9a0':mix('#2f6fb8',bl,sm(-.04,.03,y)),{p:b,s:[1,.95,1.2]});S.add('bird',blade(.075,.045,{n:2,curl:0,tip:.2,th:.2}),'#2a5f9f',{p:at2(0,.008,-.04),r:[-1.25,0,0]});
  for(const s of[-1,1])S.add('bird',blade(.075,.05,{n:2,curl:.3,tip:.6,th:.25}),'#2f6fb8',{p:at2(s*.043,.012,.025),r:[-1.75,s*.1,0]});
  S.add('birdH',orb(.036,1),(x,y,z)=>z>.022&&y<.0?'#ffd9a0':bl,{p:at2(0,.052,.030)});S.add('birdH',new THREE.ConeGeometry(.012,.032,5),'#f0a030',{p:at2(0,.048,.074),r:[PI/2,0,0]});
  for(const s of[-1,1])S.add('birdH',orb(.0075,0),'#1c1020',{p:at2(s*.020,.060,.060)})}
 /* his face: two sleepy eyes, nostrils, bags, and eyebrows of pale old moss */
 S.eyes({b:'eyeL',p:EYE,dir:[-.34,.03,-1],rx:.070,ry:.066,bulge:.30,tilt:-.16});
 for(const s of[-1,1])S.add('head',orb(.017,1),'#5a1a2a',{p:[s*.062,.240,1.093],s:[1.1,.8,.6],r:[-.5,s*.35,0]});
 const bc=(x,y,z)=>mix('#8f9f64','#dfe2ba',sm(.40,.47,y+.012*sin(x*90+z*70)));
 S.skin({tris:300,cols:.02,shade:.3},[S.E('browL',bc,[.105,.420,.945],[.050,.026,.034],{rot:[0,0,.25],k:.02}),S.E('browL',bc,[.160,.432,.925],[.052,.030,.036],{k:.02}),S.E('browL',bc,[.215,.410,.890],[.052,.026,.034],{rot:[0,.3,-.55],k:.02}),S.E('browL',bc,[.250,.375,.865],[.026,.034,.024],{rot:[0,0,-.3],k:.02})]);
 return S.finish()}
/* the lids he sleeps under: a second pair of discs that draw one curved line with the buddies' mouth shader (his own mouth is real, so it is free) */
function lids(D){const g=D.geo,A=g.attributes,n0=A.position.count,F=A.aFace.array,ix=Array.from(g.index.array),take=[],map=new Map(),bi=D.bi;
 for(let i=0;i<n0;i++){const k=F[i*3+2];if(k>.5&&k<2.5){map.set(i,n0+take.length);take.push(i)}}
 const add=[];for(let i=0;i<ix.length;i+=3)if(map.has(ix[i]))add.push(map.get(ix[i]),map.get(ix[i+1]),map.get(ix[i+2]));
 for(const k of Object.keys(A)){const a=A[k],s=a.itemSize,o=new a.array.constructor((n0+take.length)*s);o.set(a.array);take.forEach((i,j)=>{for(let q=0;q<s;q++)o[(n0+j)*s+q]=a.array[i*s+q];if(k==='aFace'){o[(n0+j)*s+1]+=.40;o[(n0+j)*s+2]=3}if(k==='skinIndex')o[(n0+j)*s]=bi[A.aFace.array[i*3+2]<1.5?'shutL':'shutR'];if(k==='color'){const d=A.aFace.array[i*3+1]>-.3?.93:1;for(let q=0;q<3;q++)o[(n0+j)*s+q]*=d}});g.setAttribute(k,new THREE.BufferAttribute(o,s))}
 g.setIndex(ix.concat(add));D.tris=g.index.count/3;D.verts=g.attributes.position.count;return D}
/* sculpted once. warmThornback() does one half a call and says true when both are done: call it on the title, or in a quiet moment before he can be seen */
const DEF={near:null,far:null};export const warmThornback=()=>{if(!DEF.far)DEF.far=model(true);else if(!DEF.near)DEF.near=lids(model(false));return!!DEF.near},thornbackDef=()=>{while(!warmThornback());return DEF};
/* circles to stand on, in metres round his middle: the dome in steps of a hand and a half, head, feet, tail */
const SOLID=(()=>{const out=[],n=17;for(let i=0;i<n;i++){const top=.235+(1.045-.235)*i/(n-1);/* where the dome is that high */let lo=0,hi=1;for(let q=0;q<18;q++){const m=(lo+hi)/2;if((dome(m,1.0)[1]+dome(m,2.2)[1])/2+.034>top)lo=m;else hi=m}const p=dome(lo,PI/2)[0],b=dome(lo,0)[2]-CZ;out.push([0,CZ,max(.10,(p+b)/2),top])}
 out.push([0,1.0,.115,.27],[0,.95,.14,.35],[0,.82,.19,.44],[0,.64,.20,.43],[0,.45,.22,.43]);for(const s of[-1,1])out.push([s*.52,.58,.14,.125],[s*.56,-.64,.14,.12]);out.push([.05,-.96,.09,.125]);return out})();
/* the same circles in the world, for a place on the land, before he has been sculpted */
const lie=(H,x,z,yw)=>{const s=sin(yw),c=cos(yw),L=2.7,h0=H(x,z),f=H(x+s*L*1.25,z+c*L*1.25),b=H(x-s*L,z-c*L),l=H(x+c*L*.8,z-s*L*.8),r=H(x-c*L*.8,z+s*L*.8);return{rx:clamp(-atan2(f-b,L*2.25),-.16,.16),rz:clamp(atan2(l-r,L*1.6),-.16,.16),y:min((f+b)/2,(l+r)/2,h0)*.65+h0*.35}};
const circles=(px,py,pz,rx,yw,rz,q)=>SOLID.map(([x,z,r,top])=>{const s=sin(yw),c=cos(yw);return{x:px+(x*c+z*s)*q,z:pz+(-x*s+z*c)*q,r:r*q,top:py+top*q-z*q*sin(rx)+x*q*sin(rz)}});
export const thornSolid=(W,x,z,yw)=>{const o=lie((a,b)=>W.heightAt(a,b),x,z,yw);return circles(x,o.y,z,o.rx,yw,o.rz,TALL)};
export function createThornback(G,o={}){
 const D=thornbackDef(),N=D.near,on=o.on||(()=>{}),root=new THREE.Group(),mat=buddyMat({iris:'#e8a024',lash:'#2a0f1c',kin:'#f2c03a',mouthW:.94}),U=mat.U;mat.shadowSide=THREE.FrontSide;/* so his shadow starts at his feet, with no bright gap */const mesh=new THREE.SkinnedMesh(N.geo,mat),B={},bones=N.bones.map(b=>{const k=new THREE.Bone();k.name=b.n;B[b.n]=k;return k});
 N.bones.forEach((b,i)=>{bones[i].position.copy(b.p);if(b.parent<0)mesh.add(bones[i]);else bones[b.parent].add(bones[i])});const rest={};for(const n in B)rest[n]=B[n].position.clone();
 mesh.bind(new THREE.Skeleton(bones,N.inv),new THREE.Matrix4());mesh.boundingSphere=new THREE.Sphere(V(0,.45,0),1.35);mesh.boundingBox=N.geo.boundingBox;mesh.castShadow=true;mesh.receiveShadow=!!o.receive;mesh.scale.setScalar(TALL);mesh.name='Old Thornback';root.name='OLD THORNBACK';root.add(mesh);(o.parent||G.scene).add(root);
 U.uMouth.value.set(0,.55,0,.94);
 const v=V(),w=V(),rnd=Math.random;let t=rnd()*20,k=0,tgt=null,auto=0,look=null,side=1,br=0,bp=rnd(),yT=-1,yN=25+rnd()*40,bl=0,bT=3,lid=1,yaw=0,pit=0,gx=0,gy=0,both=0,nearT=0,napT=0,awayT=9,puff=0,out=false,was=false,hop=0,hopT=6,hy=0,hyT=0,isFar=false,ease=1,twitch=0,twT=8;
 const YAWN=5.6,sigh=(n,q)=>{const M=G.creatures&&G.creatures.motes;if(!M||isFar)return;for(const s of[-1,1])for(let i=0;i<n;i++){v.set(s*.07,.03,.50);B.head.localToWorld(v);const a=root.rotation.y;M.emit(v.x,v.y,v.z,sin(a)*(.5+.5*rnd())*q+cos(a)*s*.35*q,.22+.25*rnd(),cos(a)*(.5+.5*rnd())*q-sin(a)*s*.35*q,1.5+rnd()*.6,.05,.30+.14*rnd(),.06,0,'#cfc0b0',.55)}};
 const T={root,mesh,height:TALL,radius:RZ*TALL,tris:{near:N.tris,far:D.far.tris},bones:N.bones.length,
  get breathe(){return br},get awake(){return k},get clip(){return yT>=0?'yawn':k>.12?'awake':'sleep'},get far(){return isFar},
  wake(n){tgt=n===null||n===undefined?null:clamp(n,0,1)},look(p){look=p||null},yawn(){if(yT<0){yT=0;out=false;on('yawn')}},
  /* set him down on the land: leaning a little with it, never floating */
  place(x,z,yw=0){const q=lie((a,b)=>G.world&&G.world.heightAt?G.world.heightAt(a,b):0,x,z,yw);root.rotation.order='YXZ';root.rotation.set(q.rx,yw,q.rz);root.position.set(x,q.y,z);root.updateMatrixWorld(true);return T},
  colliders(){const p=root.position,r=root.rotation;return circles(p.x,p.y,p.z,r.x,r.y,r.z,TALL*root.scale.x)},
  solid(){const off=T.colliders().map(q=>G.world.addCollider(q));return()=>{for(const f of off)f();off.length=0}},
  update(dt){if(!(dt>0))return;dt=min(dt,.05);const P=G.player&&G.player.pos,cam=G.camera&&G.camera.position,cd=cam?cam.distanceTo(root.position):0,fr=isFar?cd>FAR-4:cd>FAR;
   if(fr!==isFar){isFar=fr;mesh.geometry=fr?D.far.geo:N.geo}
   if(cd>320)return;t+=dt;U.uT.value=t%600;
   /* the breath: in over two fifths, out slowly, then a rest */
   bp+=dt/(5.6-1.2*k);if(bp>=1){bp-=1;out=false}const b0=bp<.40?sm(0,.40,bp):1-sm(.44,.92,bp);let y=0,yo=0,yh=0,ys=0;
   if(yT>=0){yT+=dt;const u=yT/YAWN;yh=sm(0,.24,u)*(1-sm(.70,.95,u));yo=sm(.10,.32,u)*(1-sm(.58,.70,u))+.16*max(0,sin((u-.76)*52))*(u>.76&&u<.94?1:0);ys=sm(.02,.2,u)*(1-sm(.74,.96,u));y=sm(.08,.55,u)*(1-sm(.60,.86,u));if(u>.60&&!out){out=true;sigh(4,1.4);on('puff')}if(u>=1){yT=-1;yN=45+rnd()*60;bp=.93}}
   br=yT>=0?max(b0*(1-ys),y*1.35):b0;
   /* with somebody up there he breathes small, so nobody's feet sink */const rid=P&&hypot(P.x-root.position.x,P.z-root.position.z)<3&&P.y>root.position.y+1;ease=damp(ease,rid?.4:1,1.2,dt);const s=B.shell;const a=br*ease;s.scale.set(1+.046*a,1+.078*a,1+.030*a);s.rotation.set(-.010*a,0,.006*sin(t*.5));B.neck.position.set(rest.neck.x,rest.neck.y+.010*br,rest.neck.z+.004*br);
   if(isFar){B.neck.rotation.set(0,0,0);B.head.rotation.set(0,0,0);B.jaw.rotation.x=0;return}
   /* how awake. Left alone he judges it by how close you stand, and drops off again while you are there */
   let pd=99;if(P){v.set(0,.25,.85).multiplyScalar(TALL).applyEuler(root.rotation).add(root.position);pd=v.distanceTo(P)}
   if(pd<9)nearT+=dt;else if(pd>13)nearT=max(0,nearT-dt*.5);if(pd>20)awayT+=dt;else if(pd<13)awayT=0;if(awayT>6)napT=0;
   if(pd<11)napT+=dt;const tired=napT>26&&napT<46;if(napT>=46)napT=8;auto=tired?0:pd<4.6&&nearT>3?1:pd<11||nearT>.5&&pd<14?.5:0;
   const goal=tgt===null?auto:tgt;k=goal>k?damp(k,goal,k<.12?.8:1.7,dt):damp(k,goal,.9,dt);if(abs(goal-k)<.004)k=goal;
   if(!was&&k>.2){was=true;on('wake');twitch=1}else if(was&&k<.08){was=false;on('sleep')}
   /* what he looks at, and which eye he spends on it */
   const q=look?(look.position||look):P;let ty=0,tp=0;if(q){w.copy(q);if(q===P)w.y+=1.2;root.worldToLocal(w).multiplyScalar(1/TALL);if(k<.10)side=w.x>=0?1:-1;const a=atan2(w.x,w.z-.55);ty=clamp(a,-1.9,1.9);if(abs(a)>2.5)ty*=.4;tp=clamp(atan2(w.y-.34,hypot(w.x,w.z-.8)),-.5,.7)}
   const up=sm(.55,1,k),nod=k>.1&&yT<0?.018*sin(t*.9)*up:0,fol=(.10*sm(.3,.55,k)+.46*up)*(1-ys*.8);yaw=damp(yaw,clamp(ty*.8,-.85,.85)*fol/.56,1.5,dt);pit=damp(pit,(clamp(tp,-.3,.5)*.45*up)*(1-ys),1.5,dt);
   const n=B.neck.rotation,h=B.head.rotation,lift=.36*up+.34*yh;n.x=-lift-pit*.3+nod;n.y=yaw*.42;n.z=0;h.x=lift*.80-pit*.7-.50*yh*sm(.1,.5,yo+y*.4)-.012*br*(1-up);h.y=yaw*.58;h.z=-.05*(1-up)*side*sm(.1,.5,k)+.05*up*sin(t*.31);
   B.jaw.rotation.x=.0+.70*yo+.018*br*(1-k);B.jaw.position.set(rest.jaw.x,rest.jaw.y-.012*yo,rest.jaw.z-.01*yo);
   /* eyes. The open pair shares the shader's lids; an eye that stays shut is swapped for its sleeping lid while both are closed */
   bT-=dt;if(bT<0){bT=3.5+rnd()*5.5;bl=.0001}if(bl>0){bl+=dt/1.05;if(bl>=1)bl=0}const wink=bl>0?pow(sin(bl*PI),.7):0,open=sm(.10,.48,k)*.50+sm(.6,1,k)*.20;let L=max(1-open,wink,sm(.05,.22,ys));
   const want=k>.72?1:k<.6?0:both;if(want!==both){if(L>.97)both=want;else if(bl===0){bl=.0001;bT=4+rnd()*5}}lid=damp(lid,L,16,dt);if(k<.02)both=0;
   U.uFace.value.set(lid,0,0,0);const e=clamp((ty-yaw)*.8,-1,1)*.24;gx=damp(gx,e,5,dt);gy=damp(gy,clamp((tp+lift*.1)*.6,-.18,.22),5,dt);U.uGaze.value.set(gx,gy,.92);
   for(const z of[1,-1]){const c=z>0?'L':'R',op=(both||z===side)&&k>.02,i=op?1:.001,j=op?.001:1;B['eye'+c].scale.setScalar(i);B['shut'+c].scale.setScalar(j);const r=rest['brow'+c],x=op?1-lid:0;B['brow'+c].position.set(r.x,r.y+.028*x-.012*ys+.006*yh,r.z);B['brow'+c].rotation.z=z*(.10*(1-x)-.12*x)}
   /* paws push out in a yawn; the tail stirs when he notices you */
   twitch=max(0,twitch-dt*.45);twT-=dt;if(twT<0){twT=7+rnd()*12;twitch=max(twitch,.5)}const tw=sin(twitch*PI)*sin(t*3.2);B.tail1.rotation.y=.10*sin(t*.42)+.30*tw;B.tail2.rotation.y=.16*sin(t*.42-.8)+.45*tw;B.tail2.rotation.x=-.25*sin(twitch*PI);
   for(const c of'LR'){const r=rest['legF'+c];B['legF'+c].position.set(r.x,r.y,r.z+.055*ys);B['legF'+c].rotation.x=-.10*ys}
   /* a warm sigh at the end of a breath */
   if(yT<0&&bp>.50&&!out){out=true;if(rnd()<.6){sigh(1,.8);on('puff')}}
   if(yT<0){yN-=dt;if(yN<0){if(pd<45)T.yawn();else yN=20}}
   /* the bird: looks about, hops, and rides out every yawn */
   hyT-=dt;if(hyT<0){hyT=.5+rnd()*2.2;hy=(rnd()-.5)*2}B.birdH.rotation.y=damp(B.birdH.rotation.y,hy,14,dt);B.birdH.rotation.x=.12*sin(t*1.3);hopT-=dt;if(hopT<0||yo>.5&&hop<=0&&yT<YAWN*.4){hopT=5+rnd()*9;hop=1}hop=max(0,hop-dt*2.2);const hp=sin(hop*PI);B.bird.position.y=rest.bird.y+.055*hp;B.bird.rotation.y=damp(B.bird.rotation.y,hy*.35+(hop>0?1.2:0),4,dt);B.bird.rotation.z=.25*hp*sin(t*40);
  },
  dispose(){root.removeFromParent();mesh.skeleton.dispose();mat.dispose()}};
 T.update(1/60);return T}
