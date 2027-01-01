/* EVERYTHING THAT IS CARRIED AT SUNKEEP. Only the picture: what it is worth is counted elsewhere (home-jobs.js, works.js) and never waits for anybody here.
   G.sprouts.carry(o) -> {off(),left}   the one way to see something carried
     o.k     berry wood stone ingot fiber ore petal parcel pipe can seed
     o.from  [x,z]     o.to [x,z] or a function that gives {x,z}, for somebody who may walk off
     o.w     how many hands one of them needs (left out: berry 1, log 2, ingot 2, rock 3, pipe 3, anything else 1). PEB counts double
     o.n     how many of them, one after the other (1)
     o.over  held up high in both hands, proudly, not on the head
     o.each(i) one of them has arrived    o.done() the last one has. Both always come, also when nobody was there to see it: then in the next frame. So put your thing down in there, but never count in there
     o.at(x,y,z) where it is put down is yours: nothing is thrown on a heap      o.fast how much quicker they run (1)
   Hands: one who lives here and has nothing to do, one of a team who is idle and near, else one more who runs in from where you are not looking. Never more bodies at home than LIMIT.
   Too few hands: they strain under it, a small number stands over it, and somebody comes. If nobody does they drag it, slowly.
   For sprouts-work.js: load(o) with its own hands, way(a,b) -> [[x,z],...] round everything solid (and through the gates), put(prop,matrix) and PROP */
import {THREE,part,merge,box,ball,cyl,cone,tor,MAT,damp,clamp,angDiff,dist2} from '../core/kit.js';
import {walker,go,stand,face,show,onHead,SIZE} from './sprouts-walk.js';
export const BIG=1.62,WEIGHT={berry:1,wood:2,ingot:2,stone:3,pipe:3};
const R=Math.random,HAY=[-15,-16.4],SOIL=[-24.6,-43.2,-7.4,-32.6],STRONG=[1,2,1,1,1,1];
/* how the hands stand under it. A log: in a line. A rock: all round */
const LONG={wood:1,pipe:1,ingot:1,fiber:1,biglog:1},THICK={wood:.14,stone:.22,ingot:.12,berry:.11,fiber:.13,pipe:.1,parcel:.15,ore:.18,petal:.05,seed:.1,can:.1,biglog:.25,block:.34,lump:.26};
export function createCarry(G,S,T){const LIMIT=G.phone?14:18,loads=[],porters=[],queue=[],later=[],v=new THREE.Vector3(),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),SC=new THREE.Vector3();
 const fx=(k,...a)=>G.fx[k]&&G.fx[k](...a),snd=(n,p,vol=.3)=>G.audio.play&&G.audio.play(n,{pos:p,vol}),Y=(x,z)=>G.world.groundAt(x,z,G.world.heightAt(x,z)+.6);
 const seen=(x,z)=>dist2(G.player.pos,v.set(x,0,z))<60&&(!G.life||!G.life.seen||G.life.seen(x,z,.6));
 /* ---- the way: a grid of metres, 66 m round the middle, the solid ones marked, a few rows a frame ---- */
 const N=133,X0=-66,Z0=-106,solid=new Uint8Array(N*N),next=new Uint8Array(N*N);let row=-1,ready=false,sig='',sigT=0;
 const wayCache=new Map(),cost=new Float32Array(N*N),from=new Int32Array(N*N),stamp=new Uint32Array(N*N);let gen=0;
 function survey(dt){if((sigT-=dt)<=0){sigT=1.5;let s=G.home?G.home.list.map(r=>r.b.x+','+r.b.z+(r.con?'!':'')).join():'';s+='|'+(G.yard&&G.yard.weight||0)+(G.save.d.yard&&G.save.d.yard.t?G.save.d.yard.t.length:0);if(s!==sig&&row<0){sig=s;row=0}}
  if(row<0)return;const W=G.world;for(let q=ready?5:40;q--&&row<N;row++)for(let i=0;i<N;i++){const x=X0+i,z=Z0+row,l=Math.hypot(x,z+52);let b=0;if(!W.free(x,z,.42)||l<7.6||x>SOIL[0]&&x<SOIL[2]&&z>SOIL[1]&&z<SOIL[3])b=1;else{const w=W.waterAt(x,z);if(w!==null&&w-W.heightAt(x,z)>.35)b=1}next[row*N+i]=b}
  if(row>=N){row=-1;ready=true;solid.set(next);wayCache.clear()}}
 const cell=(x,z)=>{const i=Math.round(x-X0),j=Math.round(z-Z0);return i<0||j<0||i>=N||j>=N?-1:j*N+i};
 /* the nearest open cell to one that is not */
 const open=c=>{if(c<0||!solid[c])return c;const i=c%N,j=c/N|0;for(let r=1;r<9;r++)for(let a=0;a<r*8;a++){const t=a/(r*8)*6.283,x=Math.round(i+Math.sin(t)*r),y=Math.round(j+Math.cos(t)*r);if(x>=0&&y>=0&&x<N&&y<N&&!solid[y*N+x])return y*N+x}return-1};
 const heap=[],push=(c,f)=>{let i=heap.length;heap.push([f,c]);while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=heap[i][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c}}return t[1]};
 const clear=(a,b)=>{const ai=a%N,aj=a/N|0,bi=b%N,bj=b/N|0,n=Math.ceil(Math.hypot(bi-ai,bj-aj)*2);for(let k=1;k<n;k++){const x=ai+(bi-ai)*k/n,y=aj+(bj-aj)*k/n;if(solid[Math.round(y)*N+Math.round(x)]||!G.world.free(X0+x,Z0+y,.16))return false}return true};
 function way(ax,az,bx,bz){const end=[bx,bz],A=cell(ax,az),B=cell(bx,bz);if(!ready||A<0||B<0)return[end];const key=A*N*N+B;let W=wayCache.get(key);if(!W){W=[];const a=open(A),b=open(B);if(a>=0&&b>=0){if(!clear(a,b)){gen++;heap.length=0;const bi=b%N,bj=b/N|0;cost[a]=0;stamp[a]=gen;from[a]=-1;push(a,0);let n=0,ok=false;while(heap.length&&n++<9000){const c=pop();if(c===b){ok=true;break}const i=c%N,j=c/N|0;for(let q=0;q<8;q++){const dx=[1,-1,0,0,1,1,-1,-1][q],dz=[0,0,1,-1,1,-1,1,-1][q],x=i+dx,y=j+dz;if(x<0||y<0||x>=N||y>=N)continue;const o=y*N+x;if(solid[o]||q>3&&(solid[j*N+x]||solid[y*N+i]))continue;const k=cost[c]+(q>3?1.414:1);if(stamp[o]===gen&&cost[o]<=k)continue;stamp[o]=gen;cost[o]=k;from[o]=c;push(o,k+Math.hypot(bi-x,bj-y))}}
     if(ok){const P=[];for(let c=b;c>=0;c=from[c])P.push(c);P.reverse();let i=0;while(i<P.length-1){let j=P.length-1;while(j>i+1&&!clear(P[i],P[j]))j--;if(j<P.length-1)W.push([X0+P[j]%N,Z0+(P[j]/N|0)]);i=j}}}
    if(solid[B]&&clear(a,b))W.push([X0+b%N,Z0+(b/N|0)])}
   if(wayCache.size>120)wayCache.clear();wayCache.set(key,W)}return W.concat([end])}

 /* ---- things: one mesh for all of them, written anew every frame, so one draw ---- */
 const PROP={wood:()=>[part(new THREE.CylinderGeometry(.15,.15,1.2,7,1,true),'#8a6040',{r:[Math.PI/2,0,0]}),part(cyl(.12,.12,1.22,7),'#e8c890',{r:[Math.PI/2,0,0]}),part(cyl(.03,.035,.2,4),'#8a6040',{p:[.12,.12,.2],r:[0,0,-.8]})],
  stone:()=>[part(new THREE.DodecahedronGeometry(.27,0),'#a4aebc'),part(new THREE.TetrahedronGeometry(.1,0),'#c4ccd8',{p:[.12,.2,.05]})],ingot:()=>[part(new THREE.CylinderGeometry(.12,.18,.55,4),'#ffc84a',{r:[Math.PI/2,Math.PI/4,0]})],
  berry:()=>[part(ball(.125,1),'#e8385a',{p:[.09,.0,0]}),part(ball(.125,1),'#ff5a78',{p:[-.09,.02,.03]}),part(cone(.05,.12,5),'#58c048',{p:[0,.13,0]})],
  fiber:()=>[part(cyl(.1,.14,.75,6),'#c8d870',{r:[Math.PI/2,0,0]}),part(cyl(.15,.15,.08,6),'#8a6a30',{r:[Math.PI/2,0,0]})],ore:()=>[part(new THREE.DodecahedronGeometry(.2,0),'#6c7488'),part(ball(.08,0),'#ffb040',{p:[.12,.1,.08]}),part(ball(.07,0),'#ffd060',{p:[-.1,.12,.1]})],
  petal:()=>[part(ball(.13,1),'#ff9ed0',{s:[1.3,.4,1]})],parcel:()=>[part(box(.42,.3,.42),'#d8a868'),part(box(.44,.31,.07),'#e8485a'),part(box(.07,.32,.44),'#e8485a'),part(ball(.07,0),'#ff7088',{p:[.06,.19,0]}),part(ball(.07,0),'#ff7088',{p:[-.06,.19,0]})],
  pipe:()=>[part(new THREE.CylinderGeometry(.11,.11,1.7,8,1),'#c8743c',{r:[Math.PI/2,0,0]}),part(cyl(.15,.15,.16,8),'#8a4a28',{p:[0,0,.8],r:[Math.PI/2,0,0]}),part(cyl(.08,.08,1.72,8),'#3a2a28',{r:[Math.PI/2,0,0]})],
  can:()=>[part(cyl(.12,.14,.2,8),'#5aa0d8'),part(cyl(.018,.03,.24,5),'#5aa0d8',{p:[0,.06,.18],r:[1,0,0]}),part(tor(.07,.014,8),'#3a78a8',{p:[0,.12,-.02],r:[0,Math.PI/2,0]})],seed:()=>[part(ball(.09,0),'#8a5a34',{s:[1,1.4,1]}),part(cone(.03,.1,4),'#78c858',{p:[0,.15,0]})],
  hole:()=>[part(new THREE.CircleGeometry(.55,9).rotateX(-Math.PI/2),'#3a2a20',{p:[0,.05,0]}),...[0,1,2,3,4,5,6].map(i=>part(ball(.17-.02*(i%3),0),i%2?'#7a5636':'#96704a',{p:[Math.sin(i*.9)*.66,.06,Math.cos(i*.9)*.66],s:[1.2,.7,1.2]}))],
  boulder:()=>[part(new THREE.DodecahedronGeometry(.62,0),'#98a2b2',{p:[0,.45,0]}),part(new THREE.DodecahedronGeometry(.3,0),'#b4bcc8',{p:[.5,.2,.2]})],trunk:()=>[part(cyl(.3,.34,2.1,9),'#7a5236',{p:[0,.32,0],r:[0,0,Math.PI/2]}),part(cyl(.25,.28,2.13,9),'#e2be86',{p:[0,.32,0],r:[0,0,Math.PI/2]}),part(cyl(.07,.09,.4,5),'#7a5236',{p:[.3,.62,.1],r:[.4,0,-.4]})]};
 const CAP=18000,B={p:new Float32Array(CAP*3),n:new Float32Array(CAP*3),c:new Float32Array(CAP*3)},made={},ONE=new THREE.Vector3(1,1,1);let hand=null,vn=0;
 function put(k,m){let g=made[k];if(!g){const q=merge((PROP[k]||PROP.petal)()),t=q.index?q.toNonIndexed():q;g=made[k]={p:t.attributes.position.array,n:t.attributes.normal.array,c:t.attributes.color.array,s:t.attributes.color.itemSize}}const n=g.p.length/3,e=m.elements;if(vn+n>CAP)return;for(let i=0,j=vn*3;i<n;i++,j+=3){const x=g.p[i*3],y=g.p[i*3+1],z=g.p[i*3+2],a=g.n[i*3],b=g.n[i*3+1],c=g.n[i*3+2];B.p[j]=e[0]*x+e[4]*y+e[8]*z+e[12];B.p[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];B.p[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];B.n[j]=e[0]*a+e[4]*b+e[8]*c;B.n[j+1]=e[1]*a+e[5]*b+e[9]*c;B.n[j+2]=e[2]*a+e[6]*b+e[10]*c;const q=i*g.s;B.c[j]=g.c[q];B.c[j+1]=g.c[q+1];B.c[j+2]=g.c[q+2]}vn+=n}
 const thing=(k,x,y,z,yaw=0,tilt=0,roll=0,s=1)=>{E.set(tilt,yaw,roll,'YXZ');put(k,M.compose(V.set(x,y,z),Q.setFromEuler(E),SC.setScalar(s)))};
 function flush(){if(!vn){if(hand)hand.visible=false;return}if(!hand){const g=new THREE.BufferGeometry();for(const[k,a]of[['position',B.p],['normal',B.n],['color',B.c]]){const t=new THREE.BufferAttribute(a,3);t.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,t)}hand=new THREE.Mesh(g,MAT);hand.frustumCulled=false;hand.castShadow=false;hand.receiveShadow=false;hand.name='sprout tools';G.scene.add(hand)}
  const g=hand.geometry;for(const k of['position','normal','color']){const a=g.attributes[k];a.clearUpdateRanges&&a.clearUpdateRanges();a.addUpdateRange&&a.addUpdateRange(0,vn*3);a.needsUpdate=true}g.setDrawRange(0,vn);hand.visible=true;vn=0}
 /* bits that fly in an arc and are gone when they land: what a blow knocks off, what is thrown on the heap */
 const flying=[];const fly=(k,a,b,o={})=>{if(flying.length>14)flying.shift();flying.push({k,ax:a.x,ay:a.y,az:a.z,bx:b.x,by:b.y,bz:b.z,h:o.h??.8,T:o.T??.55,t:-(o.wait||0),s:o.s||1,sp:(R()-.5)*14,done:o.done})};
 function flights(dt){for(let i=flying.length-1;i>=0;i--){const f=flying[i];f.t+=dt;if(f.t<0)continue;const k=Math.min(1,f.t/f.T);thing(f.k,f.ax+(f.bx-f.ax)*k,f.ay+(f.by-f.ay)*k+Math.sin(k*Math.PI)*f.h,f.az+(f.bz-f.az)*k,f.sp*k,f.sp*k,0,f.s);if(k>=1){flying.splice(i,1);if(f.done)f.done()}}}

 /* ---- one thing and those under it. hands: [{w:walker,type,free()}] ---- */
 const strong=L=>{let n=0;for(const h of L.hands)n+=STRONG[h.type]||1;return n};
 function load(o){const f=o.from,L={k:o.k,w:o.w??WEIGHT[o.k]??1,hands:o.hands||[],from:f,to:typeof o.to==='function'?o.to:()=>o.to,over:!!o.over,done:o.done,at:o.at,fast:o.fast||1,st:'gather',t:0,x:f[0],z:f[1],y:o.y,up:0,yaw:o.yaw??R()*6.28,v:0,path:null,pi:0,tug:0,drop:9+R()*22,down:0,lift:0,say:0};loads.push(L);return L}
 const slot=(L,i,n,o)=>{const s=Math.sin(L.yaw),c=Math.cos(L.yaw);if(LONG[L.k]&&n>1){const gap=L.k==='pipe'?.62:L.k==='wood'?n>2?.46:.6:.44,a=((n-1)/2-i)*gap;o.x=L.x+s*a;o.z=L.z+c*a}else if(n>1){const a=L.yaw+i/n*6.283+.5,r=n>3?.42:.31;o.x=L.x+Math.sin(a)*r;o.z=L.z+Math.cos(a)*r}else{o.x=L.x;o.z=L.z}return o};
 const goal=L=>{const q=L.to();return Array.isArray(q)?q:[q.x,q.z]};
 function end(L,ok=true){const i=loads.indexOf(L);if(i>=0)loads.splice(i,1);for(const h of L.hands){h.w.m.play(null);h.w.tilt=0;h.w.m.root.rotation.x=0;if(ok&&R()<.7)h.w.m.play('cheer');h.free&&h.free(L)}L.hands.length=0;const d=L.done;L.done=null;if(d)d()}
 function leave(w){for(const L of loads){const i=L.hands.findIndex(h=>h.w===w);if(i>=0){L.hands.splice(i,1);if(!L.hands.length)end(L);return}}}
 function join(L,h){L.hands.push(h);h.w.m.play(null);h.w.asleep=false}
 const o3=new THREE.Vector3();
 function drive(L,dt){L.t+=dt;const n=L.hands.length,P=G.player.pos;if(!n){end(L);return}
  /* bed time, and still a long way to go: it can lie here until they are up again */if(L.st!=='up'&&L.st!=='off'&&!L.over&&!L.job&&T.nap&&T.nap()&&T.tired&&T.tired(L)){if(L.asked){L.asked.free();L.asked=null}end(L,false);return}
  if(L.st==='gather'){let there=0;L.hands.forEach((h,i)=>{slot(L,i,n,o3);const d=go(G,h.w,o3.x,o3.z,(h.type===3?4.6:3.4)*L.fast*(h.hurry||1),dt);if(d<.4){there++;stand(h.w,dt);face(h.w,L.x,L.z,dt)}show(G,h.w,dt)});const y=L.y??Y(L.x,L.z);thing(L.k,L.x,y+(L.k==='wood'?.15:L.k==='stone'?.2:.13),L.z,L.yaw);
   if(n&&there===n||L.t>9&&there){const s=strong(L);if(s>=L.w||L.over){L.st='up';L.t=0;for(const h of L.hands){h.w.m.play('carry');h.w.hop=.001}snd('place',L.hands[0].w.pos,.2)}else{L.st='short';L.t=0;L.say=0;for(const h of L.hands)h.w.m.play('carry')}}return}
  if(L.st==='short'){/* it does not come off the ground */const wob=Math.sin(G.time*13);L.hands.forEach((h,i)=>{slot(L,i,Math.max(n,2),o3);h.w.pos.x=damp(h.w.pos.x,o3.x,8,dt);h.w.pos.z=damp(h.w.pos.z,o3.z,8,dt);h.w.v=.9;face(h.w,L.x+Math.sin(L.yaw)*2,L.z+Math.cos(L.yaw)*2,dt);h.w.tilt=wob*.14;show(G,h.w,dt)});thing(L.k,L.x,(L.y??Y(L.x,L.z))+.24+.1*Math.max(0,wob),L.z,L.yaw+wob*.04,-.22-.06*wob);
   if((L.say-=dt)<=0){L.say=2.6;if(dist2(G.player.pos,v.set(L.x,0,L.z))<11)fx('number',v.setY(Y(L.x,L.z)+1.1),strong(L)+' of '+L.w,'#fff0b0');if(!L.asked){const h=hire(L.x,L.z,L);if(h){L.asked=h;h.mates=L}}}
   if(L.asked){const h=L.asked;if(h.gone){L.asked=null}else if(go(G,h.w,L.x,L.z,5.4,dt)<1.1){show(G,h.w,dt);h.w.m.play('cheer');join(L,h);L.asked=null;L.st='gather';L.t=0}else show(G,h.w,dt)}
   if(L.t>8){if(L.asked){L.asked.free();L.asked=null}L.st='up';L.t=0;L.drag=1}return}
  const sn=Math.sin(L.yaw),cs=Math.cos(L.yaw);
  if(L.st==='up'){L.lift=Math.min(1,L.t/.32);if(L.lift>=1){const g=goal(L);L.path=way(L.x,L.z,g[0],g[1]);L.pi=0;L.st='go';/* two of them, two opinions */if(n>1&&LONG[L.k]&&R()<.3)L.tug=1.7}}

  let sp=0;if(L.st==='go'){if(L.down>0){L.down-=dt;if(L.down<=0){for(const h of L.hands){h.w.m.play('carry');h.w.hop=.001}L.drop=16+R()*20}}
   else if(L.tug>0){L.tug-=dt;if(L.tug<=0)for(const h of L.hands)h.w.hop=.001}
   else{const last=L.pi>=L.path.length-1;let q=L.path[L.pi];if(last){q=goal(L)}const dx=q[0]-L.x,dz=q[1]-L.z,d=Math.hypot(dx,dz),near=L.over?.95:.3;
    if(d<(last?near:.55)){if(!last)L.pi++;else{L.st='off';L.t=0;return}}
    else{let z=0;for(const h of L.hands)if(h.type===3)z++;sp=(L.drag?.62:L.over?2.5:L.k==='berry'?1.9:L.k==='stone'?1.25:1.5)*(z===n?1.5:1)*L.fast*(T.nap&&T.nap()?1.7:1);L.v=damp(L.v,Math.min(sp,d*3+.5),5,dt);let ta=Math.atan2(dx,dz);
     /* round Will, on the side it is already on */const px=P.x-L.x,pz=P.z-L.z,pd=Math.hypot(px,pz);if(pd<1.9&&(px*dx+pz*dz)/((pd||1)*(d||1))>.2)ta+=(px*dz-pz*dx>0?-1:1)*.95;
     L.yaw+=angDiff(L.yaw,ta)*(1-Math.exp(-(LONG[L.k]&&n>1?3.2:7)*dt));const st=Math.min(d,L.v*dt),a=Math.abs(angDiff(L.yaw,ta))>1.2?ta:L.yaw;L.x+=Math.sin(a)*st;L.z+=Math.cos(a)*st;if(pd<.75&&pd>.01){L.x-=px/pd*(.75-pd);L.z-=pz/pd*(.75-pd)}
     if((L.drop-=dt)<0&&!L.over&&d>3){L.down=2.3;L.sigh=0;for(const h of L.hands){h.w.m.play(null);h.w.m.play('hurt')}fx('burst','dust',v.set(L.x,Y(L.x,L.z)+.1,L.z),{n:7,size:.65});snd('thud',v,.35)}
     if(L.t>70){L.st='off';L.t=0;return}}}}
  if(L.down>0||L.tug>0)L.v=0;const gy=Y(L.x,L.z),h0=L.down>0?clamp(Math.min((2.3-L.down)*5,L.down*5),0,1):0;let top=0,far=0;
  L.hands.forEach((h,i)=>{const w=h.w;slot(L,i,n,o3);if(L.tug>0){/* one end each way */const e=i<n/2?1:-1,k=Math.sin(L.tug*9)*.1;o3.x+=sn*k;o3.z+=cs*k;w.yaw+=angDiff(w.yaw,L.yaw+(e>0?0:Math.PI))*(1-Math.exp(-12*dt));w.v=1.6;w.tilt=Math.sin(G.time*17+i)*.08}
   else if(L.down>0){o3.x+=(w.pos.x-L.x)*.55*h0;o3.z+=(w.pos.z-L.z)*.55*h0;w.v=0;if(L.down<1.1&&!L.sigh){L.sigh=1;const o=L.hands[(i+1)%n];face(w,o.w.pos.x,o.w.pos.z,1,30);w.m.play('cheer')}else face(w,L.x,L.z,dt,12);w.tilt=0}
   else{w.yaw+=angDiff(w.yaw,L.yaw)*(1-Math.exp(-10*dt));w.v=L.st==='go'?Math.max(L.v,.7):0;w.tilt=L.drag?Math.sin(G.time*9+i)*.16:Math.sin(G.time*6+i*1.4)*.05}
   const e=Math.hypot(o3.x-w.pos.x,o3.z-w.pos.z);far=Math.max(far,e);const k=1-Math.exp(-13*dt);w.pos.x+=(o3.x-w.pos.x)*k;w.pos.z+=(o3.z-w.pos.z)*k;if(L.st==='go'&&!(L.down>0)&&w.hop<=0&&(w.hopT-=dt)<=0){w.hop=.001;w.hopT=.5+R()*.5}show(G,w,dt);top+=w.m.root.position.y});
  if(!n){end(L);return}top/=n;const sz=L.hands[0].w.m.root.scale.x,hi=.26*sz+(THICK[L.k]||.14)+(L.over?.34+Math.sin(G.time*8)*.03:0),y=(gy+.14)+(top+hi-gy-.14)*L.lift*(1-h0),wob=(L.drag?.12:.05)*Math.sin(G.time*7+L.x);
  thing(L.k,L.x,y,L.z,L.yaw+(L.tug>0?Math.sin(L.tug*9)*.35:h0*.4),L.drag?-.16+wob:wob*.4,wob*(n>1?.6:1.4));
  if(L.st==='off'){arrive(L,y)}}
 function arrive(L,y){const lucky=L.hands.some(h=>h.type===5)&&R()<.4,g=goal(L),p=G.home&&G.home.pile;v.set(L.x,y,L.z);for(const h of L.hands)h.w.hop=.001;
  if(L.at)L.at(L.x,y,L.z);else if(p&&Math.hypot(g[0]-p.spot[0],g[1]-p.spot[1])<1.2){const b={x:p.mid[0]+({wood:-1.1,stone:-.1,ingot:.7,berry:1.25}[L.k]??0),y:Y(p.mid[0],p.mid[1])+.5,z:p.mid[1]};const f=()=>{fx('burst','dust',{x:b.x,y:b.y-.3,z:b.z+.4},{n:4,size:.4});snd('place',b,.28)};fly(L.k,v,b,{h:.7,T:.42,done:f});/* one more than it left with. Nobody asks */if(lucky)fly(L.k,v,b,{h:1.3,T:.6,wait:.25,done:f})}
  else if(!L.over)fly(L.k,v,{x:g[0],y:Y(g[0],g[1])+.15,z:g[1]},{h:.4,T:.3});end(L)}

 /* ---- who does it ---- */
 const inUse=()=>porters.length+(T.others?T.others():0);
 function hire(x,z,L){let b=null,bd=1e9;for(const h of porters)if(h.st==='idle'){const d=Math.hypot(h.w.pos.x-x,h.w.pos.z-z);if(d<bd){bd=d;b=h}}const t=(!b||bd>14)&&T.lend&&T.lend(x,z,bd<14?bd:15);if(t)return t;if(b){b.st='busy';return b}
  if(inUse()>=LIMIT)return null;const at=arrival(x,z);if(!at)return null;const type=[1,4,2,0,3,5,4,2][(R()*8)|0],m=G.creatures.makeSprout(type);m.setStage(1+((R()*2)|0));const w=walker(m,at[0],Y(at[0],at[1]),at[1],Math.atan2(x-at[0],z-at[1]));m.root.scale.setScalar(BIG);w.hop=.001;const h={w,type,st:'busy',t:0,hurry:1.5};h.free=()=>{h.st='idle';h.t=0;h.mates=null};porters.push(h);return h}
 /* out of a corner nobody is looking at, else out of the hay */
 function arrival(x,z){for(let i=0;i<16;i++){const a=R()*6.283,r=3+i*.55,q=[x+Math.sin(a)*r,z+Math.cos(a)*r],c=cell(q[0],q[1]);if(c>=0&&!(ready&&solid[c])&&G.world.free(q[0],q[1],.25)&&!seen(q[0],q[1])&&(!ready||clear(c,open(cell(x,z))<0?c:open(cell(x,z)))))return q}
  return Math.hypot(x-HAY[0],z-HAY[1])<48?[HAY[0]+1.2-R()*2.4,HAY[1]+1.7]:null}
 function idle(h,dt){h.t+=dt;const w=h.w;if(h.st==='idle'){stand(w,dt);if(h.t>3.5||queue.length===0&&h.t>1.2&&T.nap&&T.nap()){h.st='leave';h.t=0;h.path=way(w.pos.x,w.pos.z,HAY[0]+1.4,HAY[1]+1.4);h.pi=0}}
  else if(h.st==='leave'){const q=h.path[h.pi];if(go(G,w,q[0],q[1],3.3,dt)<(h.pi<h.path.length-1?.7:.5))h.pi++;if(h.pi>=h.path.length||h.t>30||h.t>.6&&!seen(w.pos.x,w.pos.z)){h.gone=1;w.m.dispose();porters.splice(porters.indexOf(h),1);return}}show(G,w,dt)}
 /* ---- errands ---- */
 function carry(o){const n=Math.max(1,Math.min(12,o.n||1)),J={o,n,out:0,in:0,t:0,off(){J.dead=1;const i=queue.indexOf(J);if(i>=0)queue.splice(i,1);for(const L of loads.slice())if(L.job===J){L.done=null;end(L,false)}},get left(){return n-J.in}};if(T.near&&T.near()&&G.mode!=='title')queue.push(J);else later.push(J);return J}
 const one=(J,i)=>{if(J.dead)return;J.in++;if(J.o.each)J.o.each(i);if(J.in>=J.n&&!J.over){J.over=1;if(J.o.done)J.o.done()}};
 let stag=0;function errands(dt){while(later.length){const J=later.shift();if(!J.dead)for(let i=J.in;i<J.n;i++)one(J,i)}stag-=dt;
  for(let q=0;q<queue.length;q++){const J=queue[q],o=J.o;J.t+=dt;if(J.out>=J.n){queue.splice(q--,1);continue}
   /* what waits for hands lies there. Not on the pile: that has its own */if(!o.over&&!(G.home&&G.home.pile&&G.home.pile.near(o.from[0],o.from[1],2))){if(J.y===undefined){J.y=Y(o.from[0],o.from[1]);J.yaw=o.yaw??R()*6.28}for(let i=0;i<Math.min(3,J.n-J.out);i++)thing(o.k,o.from[0]+(i%2)*.32,J.y+(o.k==='wood'?.15:o.k==='stone'?.2:.13)+(i>>1)*.26,o.from[1]+(i%2)*.1,J.yaw+i*.2)}
   if(stag>0)continue;
   const w=o.w??WEIGHT[o.k]??1,H=[];let s=0;while(s<w&&H.length<5){const h=hire(o.from[0],o.from[1]);if(!h)break;H.push(h);s+=STRONG[h.type]||1}
   if(!H.length||s<w&&J.t<3){for(const h of H)h.free();if(J.t>14){/* nobody to spare: it is simply there */queue.splice(q--,1);for(let i=J.out;i<J.n;i++)one(J,i)}continue}
   const i=J.out++;J.t=0;stag=.42;const L=load({...o,hands:H,done:()=>one(J,i),yaw:J.yaw??R()*6.28});L.job=J;if(s<w)L.drag=1}}
 function update(dt,near){if(!near){/* L.field: out in the valley, play/gather.js sees to those */for(const L of loads.slice())if(!L.field)end(L,false);while(porters.length)porters.pop().w.m.dispose();for(const J of queue.splice(0))later.push(J);flying.length=0}survey(dt);errands(dt);for(const L of loads.slice())drive(L,dt);for(const h of porters.slice())if(h.st!=='busy')idle(h,dt);else if(!loads.some(L=>L.hands.includes(h)||L.asked===h))h.free();flights(dt)}
 const reset=()=>{for(const L of loads.splice(0))L.hands.length=0;for(const h of porters.splice(0))h.w.m.dispose();queue.length=0;later.length=0;flying.length=0;ready=false;sig='';row=-1;sigT=0;wayCache.clear();if(hand)hand.visible=false;vn=0};
 return{carry,load,leave,way,put,thing,fly,flush,update,reset,loads,porters,queue,get ready(){return ready},PROP}}
