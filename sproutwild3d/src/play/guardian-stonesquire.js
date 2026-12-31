/* STONESQUIRE: the walk on the castle walls, the arrival stone by stone, and the friendly duel. The design is in docs/GUARDIANS.md, everything K can do at the top of guardian-kit.js.
   It is a gatehouse that stood up: slow, exact, never in a hurry, and when it stops it stops all at once and looks. */
import {THREE,part,box,ball,cyl,tor,clamp,angDiff} from '../core/kit.js';
const TAU=Math.PI*2,PI=Math.PI,sin=Math.sin,cos=Math.cos,X0=25,Z0=330;
/* the castle in terrain-marks.js: eight towers in a ring, the gatehouse between the 4th and the 5th. These are its whole walls, the two broken ones left out */
const TW=i=>{const a=PI/8+(i%8)*PI/4;return[X0+sin(a)*34.5,Z0+cos(a)*34.5]},WALLS=[0,2,4,5,7];
/* tree tops as in player-camera.js: middle, half height, half width */
const TOP={round:[5.2,2.1,2.9],tall:[6.2,3,1.7],blossom:[4.1,1.4,2.9],fruit:[3.3,1.2,2],oak:[7,2.6,4.7],pine:[6.4,3.6,2.3],twist:[6,1.6,3.8]};
/* the seven swings: what it does, how long it winds up (seconds), how near it stands */
const SWINGS=[['chop',1.9,4.4],['chop',1.65,4.4],['sweep',1.65,3.8],['chop',1.3,4.6],['sweep',1.25,3.8],['chop',1.02,4.6],['leap',1.4,7]];
/* in front of the gate, on the road: where it comes down */
const FZ=290.5;
const BELL=[.75,.84,.94,1.12,1.26,1.5,1.68],GOLD='#ffd23f';
export function create(K,e){const g=e.g,G=K.G,P=K.P,W=G.world,V=new THREE.Vector3(),M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),A=new THREE.Vector3(),SC=new THREE.Vector3();
 const smooth=k=>k*k*(3-2*k);
 /* ================= the sign: it walks on the wall ================= */
 let stages=null,S=null;
 /* a stage: up from behind, along the top, a stop, and down on the inside. All heights are the real tops of the walls */
 function make(){const top=(x,z)=>W.groundAt(x,z,99),L=[],gy=top(X0,298.1),B=(o,pts)=>{o.up=pts[0].slice(0,2);let m=0;for(let i=1;i<3;i++)m+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);o.climb=m;o.pts=pts;L.push(o)};
  B({end:4,gate:true,x:X0,z:298,y:gy,nx:0,nz:-1,face:[-7,-4,0,4,7].map(d=>[X0+d,295.9,gy-1.5])},[[16.6,303.4,gy-6.2],[18.2,302,gy-.4],[20.9,298.8,gy],[23.6,298.5,gy],[27.4,298.5,gy]]);
  for(const i of WALLS){const f=i<4,a=TW(f?i:i+1),b=TW(f?i+1:i),dx=b[0]-a[0],dz=b[1]-a[1],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,l=Math.hypot(mx-X0,mz-Z0),nx=(mx-X0)/l,nz=(mz-Z0)/l,at=(u,q=0)=>[a[0]+dx*u-nx*q,a[1]+dz*u-nz*q],pts=[];
   const s=at(.2,4.4),r=at(.23,2.6);pts.push([s[0],s[1],K.y(s[0],s[1])-.3],[r[0],r[1],K.y(r[0],r[1])+3.4]);for(let k=2;k<6;k++){const p=at((k+.5)/7-(k===2?.03:0));pts.push([p[0],p[1],top(p[0],p[1])])}
   B({x:mx,z:mz,y:top(mx,mz),nx,nz,face:[.2,.35,.5,.65,.8].map(u=>{const p=at(u,-1.3);return[p[0],p[1],top(...at(u))-.6]}),end:6},pts)}return L}
 /* nothing in the way, leaves counted too */
 const near=[];
 function clear(x,y,z){const c=G.camera.position;if(!K.sees(x,y,z))return false;for(const o of near){const T=TOP[o.shape]||[5,2,2.4],s=o.s||1,w=T[2]*s,h=T[1]*s,ox=o.pos.x,oy=o.pos.y+T[0]*s,oz=o.pos.z;/* the ray in the space where the tree top is a ball */const ax=(c.x-ox)/w,ay=(c.y-oy)/h,az=(c.z-oz)/w,bx=(x-c.x)/w,by=(y-c.y)/h,bz=(z-c.z)/w,t=clamp(-(ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz),0,1),px=ax+bx*t,py=ay+by*t,pz=az+bz*t;if(px*px+py*py+pz*pz<.85)return false}return true}
 function best(){if(!stages)stages=make();let b=null,bs=0;near.length=0;const N=G.flora&&G.flora.nodes||[],p=P.pos;let got=false;
  for(const s of stages){const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz);if(d<17||d>58||(dx*s.nx+dz*s.nz)/d<.35)continue;if(!got){got=true;for(const o of N)if(o.kind==='tree'&&o.alive!==false&&!o.hidden&&Math.hypot(o.pos.x-p.x,o.pos.z-p.z)<56)near.push(o)}
   let n=0;const q=s.pts,m=q.length;let e=0;for(let i=2;i<m;i++)if(clear(q[i][0],q[i][2]+3.5,q[i][1])){n++;e=i}let k=n/(m-2);/* the road up to the gate can be seen even where trees hide the wall: it will jump down there */const road=s.gate&&clear(X0,K.y(X0,FZ)+2.4,FZ);if(road){k=Math.max(k,.6);if(e<3)e=4}/* it stops where you can see it */if(k<.6||e<3)continue;s.end=e;const v=k+(s.gate?.6:0)+(1-d/60)*.4;if(v>bs){bs=v;b=s}}return b}
 /* two burning eyes, a little larger the farther away you are */
 let eyes=null,flare=0;
 function burn(dt,m=K.body.model){if(!eyes||!m)return;flare=Math.max(0,flare-dt*.9);const h=m.head,c=G.camera.position;if(!m.root.visible){eyes.hide(0);eyes.hide(1);return}h.updateWorldMatrix(true,false);const u=unit(m)/m.height;for(let i=0;i<2;i++){V.set((i?-1:1)*.095*u,.168*u,.205*u).applyMatrix4(h.matrixWorld);const d=V.distanceTo(c),s=Math.min(1.75,.62+clamp(d/38,0,1.1)+flare*(.2+d/90))*(.93+.07*sin(G.time*17+i));eyes.put(i,V.x,V.y,V.z,s,m.root.rotation.y)}}
 /* metres in one unit of the sculpture */
 const unit=m=>{const s=m.mesh.skeleton,i=s.bones.findIndex(b=>b.name==='head');return m.height*-s.boneInverses[i].elements[13]/.58};
 const eyePool=()=>{eyes=K.pool('eyes',()=>[part(ball(.17,1),(x,y,z)=>z>.15?'#ffd870':'#ff9a18',{s:[1.25,.8,.6]})],2,{glow:1})};
 /* the camera lifts to it, sideways screens a good deal more, until Will looks for himself */
 let tilt=0;const raiseEyes=(x,y,z,t)=>{tilt=t;K.glance(x,z,Math.min(3,t));S.lx=x;S.ly=y;S.lz=z};
 function lift(dt){if(tilt<=0)return;tilt-=dt;const I=G.input.look;if(I.x||I.y||P.aim.active){tilt=0;return}if(Math.abs(angDiff(P.camYaw,Math.atan2(P.pos.x-S.lx,P.pos.z-S.lz)))>.9)return;const c=G.camera.position,f=innerWidth<innerHeight?.24:.13,w=clamp(f-Math.atan2(S.ly-c.y,Math.hypot(S.lx-c.x,S.lz-c.z)),-.2,.6)-P.camPitch;P.camPitch+=clamp(w*2.6,-.7,.7)*dt}
 const crumble=(n,k=1)=>{for(const q of S.s.face){if(K.rnd()>k)continue;for(let i=0;i<n;i+=2)K.burst('dust',q[0]+K.rnd(-1.6,1.6),q[2]-K.rnd(2.4),q[1],3,'#b4b0a4',.8);K.burst('rock',q[0]+K.rnd(-1,1),q[2]+.4,q[1],3,null,.8)}};
 const sign={from:[20,262],ready:()=>!!best(),
  start(){const s=best()||(stages||(stages=make()))[0];S={s,q:0,t:0,n:0,x:0,z:0,y0:0,x0:0,z0:0};flare=0;const o=s.pts[0];raiseEyes(s.x,s.y+3.2,s.z,14);
   K.knocks(3,{x:o[0],z:o[1],gap:1.05,k:.42,each:i=>{crumble(7,.8);if(!i){const w=P.pos,d=Math.hypot(w.x-s.x,w.z-s.z),k=Math.min(.45,14/d);K.birds(s.x+(w.x-s.x)*k-s.nz*11,s.z+(w.z-s.z)*k+s.nx*11,18)}}});/* somebody who comes running is nearly there: it does not take its time */K.after(s.gate&&K.near(X0,FZ)<32&&K.speed>3?.55:1.25,()=>{if(S&&!S.q){S.q=1;S.t=0;K.show(o[0],o[1],Math.atan2(s.pts[2][0]-o[0],s.pts[2][1]-o[1]),{y:o[2],steps:1,sigil:false,solid:false});eyePool();K.walk(s.pts.slice(0,s.end+1),2.3)}})},
  update(dt){const v=S,s=v.s,b=K.body;v.t+=dt;burn(dt);lift(dt);if(!v.q)return false;
   /* whoever just runs on up the road never lifts his eyes to the wall: so it comes down to him */
   if(s.gate&&(v.q===1||v.q===2&&v.t<3)&&K.speed>3&&K.near(X0,FZ)<29){if(K.gone<s.climb)b.pos.set(X0,s.y,298.5);K.halt();v.q=3;v.t=.5;v.y0=0;v.front=true;v.x=X0;v.z=FZ;b.yaw=PI;K.look(true);K.face(v.x,v.z,6);tilt=0}
   if(v.q===1){const on=K.gone>s.climb;if(on){v.lx=b.pos.x;v.lz=b.pos.z;v.ly=b.pos.y+3}K.pace(on?1.55:2.5);/* the wall complains under it */if(K.gone>v.n){v.n=K.gone+1.7;if(on){crumble(4,.35);K.snd('stone',b.pos,{vol:.5,rate:.55,far:1});K.shake(.12)}}
    if(!K.walking||on&&K.near(b.pos.x,b.pos.z)<(innerWidth<innerHeight?24:31)){v.q=2;v.t=0;v.n=0;K.halt();K.look(true);K.face('will',2.6);raiseEyes(b.pos.x,b.pos.y+3,b.pos.z,2.4)}}
   else if(v.q===2){/* stands, and looks at you */if(!v.n&&v.t>1){v.n=1;flare=1;K.voice('angry',.9);K.snd('growl',b.pos,{vol:.8,rate:.6,far:1});K.play('roar');K.burst('spark',V.x,V.y,V.z,10,'#ffb020',1.2)}if(v.t>(s.gate?2.8:3.4)){v.q=3;v.t=0;/* on the road before the gate, unless he stands just there */if(v.front=s.gate&&K.near(X0,FZ)>6){v.x=X0;v.z=FZ}else{v.x=b.pos.x-s.nx*5.7;v.z=b.pos.z-s.nz*5.7;K.look(null)}K.face(v.x,v.z,3.4)}}
   else if(v.q===3){if(v.t>.8&&!v.y0){K.play('windup')}if(v.t>.75){v.q=4;v.t=0;v.x0=b.pos.x;v.z0=b.pos.z;v.y0=b.pos.y;v.y1=K.y(v.x,v.z);K.snd('jump',b.pos,{rate:.5,far:1})}}
   else if(v.q===4){/* down behind the wall, or before the gate, all of it at once */const k=Math.min(1,v.t/1.05);b.pos.x=v.x0+(v.x-v.x0)*Math.min(1,k*1.25);b.pos.z=v.z0+(v.z-v.z0)*Math.min(1,k*1.25);b.pos.y=v.y0+(v.y1-v.y0)*k*k+sin(k*PI)*1.1;b.high=b.pos.y;
    if(k>=1){v.q=5;v.t=0;b.high=null;K.play('puff');K.snd('boom',b.pos,{vol:1,rate:.6,far:1});K.snd('stone',b.pos,{vol:.8,rate:.5,far:1});K.shake(1,b.pos.x,b.pos.z);K.ring(v.x,v.z,8,'#c9c6bd',.8);K.burst('dust',v.x,v.y1+.4,v.z,40,'#c9c6bd',2.6);K.burst('rock',v.x,v.y1+.4,v.z,16,null,1.4);crumble(9);if(v.front){v.q=6;tilt=0;K.look(true);K.face('will',5);K.glance(v.x,v.z,2,v.y1+2.6)}else K.after(.9,()=>K.walk(K.route(g.x,g.z),3.1))}}
   /* before the gate: once more it looks straight at him, and then it goes in, ahead of him */
   else if(v.q===6){const d=K.near(b.pos.x,b.pos.z);if(v.y0&&v.t>.4){v.y0=0;flare=1;K.play('roar');K.voice('angry',.9);K.snd('growl',b.pos,{vol:.9,rate:.6});K.shake(.3)}if(v.t>2.1||d<7.5&&v.t>.45){v.q=5;v.t=0;K.look(null);K.walk([[X0,297],[X0,304],[X0,312],[g.x,g.z]],d<16?7:4.8)}}
   else if(v.t>1.2&&!K.walking){K.hide();return true}else if(v.t>3&&!K.onScreen(b.pos.x,b.pos.y+2,b.pos.z)&&K.near(b.pos.x,b.pos.z)>24){K.hide();return true}
   return false},
  stop(){S=null;eyes=null;tilt=0;near.length=0}};
 /* ================= the arrival: stone by stone ================= */
 /* where each stone belongs, in units of the sculpture: x y z, then its size */
 const BODY=(()=>{const L=[],a=(x,y,z,w,h,d)=>L.push([x,y,z,w,h,d]);a(-.16,.05,.025,.21,.1,.25);a(.16,.05,.025,.21,.1,.25);a(-.15,.14,0,.17,.12,.18);a(.15,.14,0,.17,.12,.18);a(0,.215,0,.57,.06,.43);
  for(let r=0;r<4;r++){const n=r%2?2:3;for(let i=0;i<n;i++)for(const z of[-.108,.108])a((i-(n-1)/2)*.58/n,.272+r*.093,z,.575/n,.092,.212)}a(0,.615,0,.63,.045,.47);
  for(const s of[1,-1]){a(s*.335,.545,0,.17,.15,.17);a(s*.37,.42,.01,.12,.13,.13);a(s*.375,.28,.03,.14,.2,.16)}a(-.388,.33,.155,.27,.37,.06);
  for(let r=0;r<3;r++){const n=r%2?3:2;for(let i=0;i<n;i++)a((i-(n-1)/2)*.48/n,.66+r*.083,0,.475/n,.082,.39)}for(const[x,z]of[[-.19,.15],[0,.15],[.19,.15],[-.19,-.15],[0,-.15],[.19,-.15]])a(x,.925,z,.115,.1,.09);return L})();
 function*arrive(b){const w=b.w,m=w.model,p=w.pos,y0=b.y0,N=BODY.length,u=unit(m),sn=sin(w.yaw),cs=cos(w.yaw);m.root.visible=false;m.play('');
  const st=K.pool('stones',()=>[part(box(1,1,1),(x,y,z,nx,ny)=>ny>.5?'#d4d8e0':ny<-.5?'#6a7080':nx>.5||nx<-.5?'#9aa0ae':'#b4b9c4')],N,{cast:1}),h=new Float32Array(N*7);
  /* when each comes: two feet, slowly, then quicker and quicker */
  for(let i=0;i<N;i++){const a=w.yaw+.42+PI+((i*2.4)%TAU-PI)*.74,r=4.6+(i*7%5)*1.1,o=i*7;h[o]=p.x+sin(a)*r;h[o+1]=p.z+cos(a)*r;h[o+2]=.7+(i*5%7)*.42;h[o+3]=i<2?.5+i*.42:1.14+1.22*Math.pow((i-2)/(N-3),.8);h[o+4]=i*1.7;h[o+5]=i*2.3;h[o+6]=0;st.tint(i,'#ffffff')}
  K.snd('stone',p,{vol:1,rate:.55});K.shake(.5);const a0=w.yaw+.42;K.shot({pos:A.set(p.x+sin(a0)*8.2,y0+1.5,p.z+cos(a0)*8.2).clone(),look:V.set(p.x,y0+w.height*.5,p.z).clone(),t:.9});
  let t=0;while(t<2.5){const dt=yield 0;t+=dt;for(let i=0;i<N;i++){const o=i*7,T=BODY[i],q=T[0]*u,z=T[2]*u,X=p.x+q*cs+z*sn,Z=p.z-q*sn+z*cs,Y=y0+T[1]*u,k=clamp((t-h[o+3]+.42)/.42,0,1),up=clamp((t-.04-(i%9)*.035)/.38,0,1);
     /* out of the ground, a breath in the air, then home */
     const x1=h[o],z1=h[o+1],y1=y0-.8+(h[o+2]+.8)*(1-(1-up)*(1-up))+sin(t*5+i)*.08*up,f=k*k*(1.6-.6*k),s=(k>=1?1+.16*Math.max(0,1-(t-h[o+3])/.14):.55+.45*k)*Math.min(1,up*3),turn=(1-f)*(1-f);
     E.set(h[o+4]*turn+turn*t*1.4,w.yaw+h[o+5]*turn,turn*t);PO(A,x1+(X-x1)*f,y1+(Y-y1)*f+sin(f*PI)*1.3,z1+(Z-z1)*f);M4.compose(A,Q.setFromEuler(E),SC.set(T[3]*u*s*.975,T[4]*u*s*.965,T[5]*u*s*.975));st.put(i,A.x,A.y,A.z,1);st.im.setMatrixAt(i,M4);
     if(k>=1&&!h[o+6]){h[o+6]=1;st.tint(i,i%3?i%3>1?'#666a7a':'#787d8e':'#575b6a');if(i<2){K.snd('boom',p,{vol:.8,rate:.75});K.shake(.8);K.burst('dust',X,y0+.2,Z,16,'#a8a498',1.5);K.ring(X,Z,3.2,'#c9c6bd',.4)}else{if(i%2)K.snd('step_stone',p,{vol:.9,rate:.7+i/N*.7});if(i%3===0){K.burst('dust',X,Y,Z,3,'#a8a498',.7);K.shake(.16)}}}}
    }
  /* whole. Its eyes open, it lifts itself and plants its feet */
  st.end();m.root.visible=true;eyePool();flare=1.2;b.play('windup');K.snd('growl',p,{vol:.9,rate:.55});K.burst('dust',p.x,y0+w.height*.45,p.z,9,'#8a8780',1.1);K.shot({pos:A.set(p.x+sin(a0)*9.4,y0+1.15,p.z+cos(a0)*9.4).clone(),look:V.set(p.x,y0+w.height*.55,p.z).clone(),t:.5});
  t=0;while(t<.52){const dt=yield 0;t+=dt;const k=clamp((t-.2)/.32,0,1);p.y=y0+sin(k*PI)*1.25;burn(dt,m)}p.y=y0;
  b.play('roar');K.snd('boom',p,{vol:1,rate:.6});K.snd('roar',p);K.shake(1.3);K.nudge(1);K.ring(p.x,p.z,11,'#c8d070',.8);K.burst('dust',p.x,y0+.3,p.z,26,'#b4b0a4',1.7);K.burst('rock',p.x,y0+.4,p.z,24,null,1.5);t=0;while(t<.45){const dt=yield 0;t+=dt;burn(dt,m)}eyes&&eyes.end();eyes=null}
 const PO=(v,x,y,z)=>v.set(x,y,z);
 /* ================= the seven stones: the ring of the duel, and what stays of it ================= */
 const R=10.3,sx=i=>X0+sin(i/7*TAU)*R,sz=i=>Z0+cos(i/7*TAU)*R;let st=null,kept=false;
 /* out.t: how long ago each was rung. rise: 0 in the ground, 1 standing */
 function raise(up){if(st&&!st.p.dead&&!st.p.out)return st;drop(false);const wall=(x,y,z,nx,ny)=>ny>.6?'#d4d8e0':y<-.55?'#6f9a52':y<-.2?'#8f96a4':'#b0b5c0';
  const s=new THREE.CylinderGeometry(.36,.56,2,6,3);{const p=s.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setXYZ(i,p.getX(i)*(1+.1*sin(y*3+1)),y+(y>.9?p.getX(i)*.5:0),p.getZ(i)*.72)}}
  st={p:K.pool('rung',[part(s.toNonIndexed(),wall,{p:[0,.9,0]}),part(tor(.27,.06,12),'#7a8190',{p:[0,1.22,.33]}),part(box(.5,.14,.3),'#9aa1ae',{p:[0,.3,.36]})],7,{life:'keep',cast:1}),l:K.pool('runes',[part(tor(.2,.075,12),'#ffffff'),part(ball(.1,1),'#ffffff'),part(box(.07,.2,.07),'#ffffff',{p:[0,-.36,0]})],7,{life:'keep',glow:1}),t:new Float32Array(7).fill(9),lit:new Uint8Array(7),rise:new Float32Array(7).fill(up),low:new Float32Array(7),off:[]};
  for(let i=0;i<7;i++){st.off.push(W.addCollider({x:sx(i),z:sz(i),r:.62}));tint(i)}draw();return st}
 const names=k=>{st.p.im.name=k+' rung';st.l.im.name=k+' runes'};
 const tint=i=>st.l.tint(i,st.lit[i]?st.t[i]<.5?'#fffbe0':'#ffc93c':'#4c5160');
 function draw(){for(let i=0;i<7;i++){const x=sx(i),z=sz(i),k=st.rise[i],q=st.t[i],y=K.y(x,z)-2.8*(1-k)-1.9*st.low[i],a=Math.atan2(X0-x,Z0-z),w=q<2.4?sin(q*34)*.13*Math.exp(-2.6*q):0,s=1.28+(q<.5?.13*sin(q/.5*PI):0),co=cos(w),si=sin(w);st.p.put(i,x,y,z,s,a,0,w);
   /* the mark sits on the face that looks at the middle, and sways with it */const lx=-1.22*si*s,ly=1.22*co*s,lz=.38*s;st.l.put(i,x+lx*cos(a)+lz*sin(a),y+ly,z-lx*sin(a)+lz*cos(a),s*(q<.6?1+.7*(1-q/.6):1),a,0,w)}}
 function tick(dt){let on=false;for(let i=0;i<7;i++){const q=st.t[i];if(q<2.6){st.t[i]=q+dt;on=true;if(q<.5&&q+dt>=.5)tint(i)}}if(on)draw();return on}
 /* a stone that comes between the camera and Will goes down out of the way, and stands up again behind */
 function duck(dt){const c=G.camera.position,dx=P.pos.x-c.x,dz=P.pos.z-c.z,l=dx*dx+dz*dz||1;let on=false;for(let i=0;i<7;i++){const x=sx(i)-c.x,z=sz(i)-c.z,k=clamp((x*dx+z*dz)/l,0,1),q=k<.92&&Math.hypot(x-dx*k,z-dz*k)<1.7?1:0,w=st.low[i];if(w!==q){st.low[i]=q>w?Math.min(1,w+dt*5):Math.max(0,w-dt*3);on=true}}if(on)draw()}
 function drop(soft){if(!st)return;if(soft)names('sinking');for(const f of st.off)f&&f();st.p.end(soft);st.l.end(soft);st=null}
 function ring(i,quiet){st.lit[i]=1;st.t[i]=0;tint(i);const x=sx(i),z=sz(i),y=K.y(x,z);K.snd('mine',{x,z},{vol:.8,rate:BELL[i]*.62});K.snd('shield',{x,z},{vol:.9,rate:BELL[i]});if(!quiet){K.ring(x,z,3.4,GOLD,.7);K.burst('light',x,y+1.4,z,18,GOLD,1.2);K.burst('spark',x,y+1.4,z,9,'#fff0a0')}}
 /* ================= the friendly duel ================= */
 let D=null;
 const T=()=>K.C.T,mid=(x,z)=>Math.hypot(x-X0,z-Z0);
 const phase=(n)=>{D.ph=n;D.t=0};
 /* keeps it in the picture as a fight does, and leaves the camera to Will the moment he turns it */
 function watch(dt){const I=G.input.look,b=K.body.pos;if(I.x||I.y||P.aim.active)D.hand=0;else D.hand+=dt;if(D.hand<.8)return;const dx=b.x-P.pos.x,dz=b.z-P.pos.z;if(Math.hypot(dx,dz)<1.4)return;const tall=innerWidth<innerHeight,to=Math.atan2(-dx,-dz),o=angDiff(P.camYaw,to),keep=tall?.14:.32,k=o-clamp(o,-keep,keep);P.camYaw=angDiff(0,P.camYaw+k*(1-Math.exp(-4*dt)));/* for the great leap it looks up after it, held sideways a good deal more */const up=D.n===6&&D.ph==='wind';P.camPitch+=((tall?up?.24:.4:up?.0:.27)-P.camPitch)*(1-Math.exp(-(up?4.5:2.4)*dt))}
 function shape(kind){const b=K.body.pos;return kind==='chop'?{kind,sh:{kind:'line',x:b.x,z:b.z,yaw:D.aim,len:9.6,r:9.6,w:3.3}}:kind==='sweep'?{kind,sh:{kind:'cone',x:b.x,z:b.z,yaw:D.aim,r:6.6,a:1.35,w:2.7}}:{kind,sh:{kind:'circle',x:P.pos.x,z:P.pos.z,r:4,yaw:0}}}
 function toPlace(){const s=SWINGS[D.n],b=K.body.pos,d=s[2],a=Math.atan2(b.x-P.pos.x,b.z-P.pos.z)+(D.n%2?1:-1)*(D.n===6?.3:1.05);let x=P.pos.x+sin(a)*d,z=P.pos.z+cos(a)*d;const q=mid(x,z);if(q>7.6){x=X0+(x-X0)/q*7.6;z=Z0+(z-Z0)/q*7.6}K.look(true);if(Math.hypot(x-b.x,z-b.z)>1.2){V.set(b.x,0,b.z);/* round Will, never through him */const h=a-angDiff(Math.atan2(b.x-P.pos.x,b.z-P.pos.z),a)*.5,m=Math.max(d,Math.hypot(b.x-P.pos.x,b.z-P.pos.z)*.8);let mx=P.pos.x+sin(h)*m,mz=P.pos.z+cos(h)*m;const mq=mid(mx,mz);if(mq>8){mx=X0+(mx-X0)/mq*8;mz=Z0+(mz-Z0)/mq*8}K.walk([[mx,mz],[x,z]],2.5+D.n*.16)}else K.face('will',4)}
 function wind(){const s=SWINGS[D.n],b=K.body;K.halt();K.face(null);D.aim=Math.atan2(P.pos.x-b.pos.x,P.pos.z-b.pos.z);D.len=s[1];D.locked=false;D.moved=false;D.nd=0;D.sh=shape(s[0]);T().show(D.sh.sh,s[1],{color:GOLD});D.wt=.02;phase('wind');K.snd('charge',b.pos,{vol:.8,rate:.8+D.n*.05});if(D.n===6)K.hint('One last big one!',2.2)}
 /* the shield arm is posed here, after the model has moved: right up over its head, or far out to the side, and then all its weight behind it */
 let B0=null,bones={};const bone=(m,n)=>{if(B0!==m){B0=m;bones={};for(const b of m.mesh.skeleton.bones)bones[b.name]=b}return bones[n]};
 const to=(b,k,x,y,z)=>{const r=b.rotation;r.x+=(x-r.x)*k;r.y+=(y-r.y)*k;r.z+=(z-r.z)*k};
 function arm(kind,up,hit){const m=K.body.model,a=m&&bone(m,'armR');if(!a)return;const c=bone(m,'chest');if(kind==='sweep'){to(a,up,-.35-.55*hit,0,-1.35+.25*hit);c.rotation.y+=(.7*hit-.35)*up}else{to(a,up,-2.85+2.1*hit,0,-.12);c.rotation.x+=(-.2+.42*hit)*up;if(kind==='leap')to(bone(m,'armL'),up,-2.6+1.8*hit,0,.12)}}
 function swing(dt){const b=K.body,s=D.sh.sh,kind=D.sh.kind,left=D.len-D.t,LOCK=kind==='leap'?.62:.44;if(D.wt>0&&(D.wt-=dt)<=0)K.play('windup');if(K.moved(Math.max(.05,D.t)))D.moved=true;
  if(!D.locked){/* it follows you until it commits: walking off does not help, a dodge does */const to=Math.atan2(P.pos.x-b.pos.x,P.pos.z-b.pos.z);D.aim+=clamp(angDiff(D.aim,to),-5*dt,5*dt);if(kind==='leap'){const q=mid(P.pos.x,P.pos.z),k=q>9?9/q:1,x=X0+(P.pos.x-X0)*k,z=Z0+(P.pos.z-Z0)*k,m=1-Math.exp(-14*dt);s.x+=(x-s.x)*m;s.z+=(z-s.z)*m}else s.yaw=D.aim;T().redrape(s);
   if(left<LOCK){D.locked=true;D.x0=b.pos.x;D.z0=b.pos.z;K.play(kind==='sweep'?'attack':'strong');K.snd('dash',b.pos,{vol:.9,rate:.6});const h=b.model.head;h.getWorldPosition(V);K.burst('spark',V.x+sin(D.aim)*.9,V.y+.6,V.z+cos(D.aim)*.9,8,'#fff0a0',1.2)}}
  /* the body follows the arm */
  const c=clamp(D.t/(D.len-LOCK),0,1),f=clamp(1-left/LOCK,0,1);if(kind==='sweep')b.yaw=D.aim-(D.locked?.95-2.1*smooth(clamp((f-.45)/.55,0,1)):.95*smooth(c));else b.yaw+=angDiff(b.yaw,D.aim)*(1-Math.exp(-14*dt));
  if(kind==='leap'&&D.locked){const d=Math.hypot(s.x-D.x0,s.z-D.z0)||1,k=Math.max(0,d-2.2)/d*smooth(f);b.pos.x=D.x0+(s.x-D.x0)*k;b.pos.z=D.z0+(s.z-D.z0)*k;b.lift=sin(f*PI)*(innerWidth<innerHeight?3.6:2.5)}
  arm(kind,smooth(clamp(c*1.5,0,1)),kind==='sweep'?smooth(clamp((f-.5)/.5,0,1)):clamp((f-.68)/.32,0,1)**2);if(left<=0)land()}
 function land(){const b=K.body,p=b.pos,s=D.sh.sh,kind=D.sh.kind,big=kind==='leap';b.lift=0;let r=K.test(s);/* kinder with every miss */if(r!=='dodge'&&D.in&&G.time-D.dt<Math.min(1,.68+D.miss*.1))r='dodge';/* rolling about all the time is not dodging well: the last roll has to be the right one */if(r==='dodge'&&D.nd>1&&G.time-D.dt>.4)r='hit';if(r!=='dodge'&&D.moved&&!D.blocked){D.blocked=true;r='block'}D.res=r;
  const f=kind==='leap'?0:kind==='chop'?4.6:3.6,x=s.x+sin(D.aim)*f,z=s.z+cos(D.aim)*f,y=K.y(x,z);K.snd('boom',{x,z},{vol:big?1:.8,rate:big?.6:.85});K.shake(big?1.2:.6);K.nudge(big?1:.6);K.ring(x,z,big?9:4.6,'#e8e4d8',.5);K.burst('rock',x,y+.3,z,big?26:12,null,big?1.4:1);
  if(kind==='chop')for(let i=1;i<5;i++)K.burst('dust',s.x+sin(s.yaw)*i*2.1,y+.2,s.z+cos(s.yaw)*i*2.1,7,'#d8d2c0',1.2);else if(kind==='sweep')for(let i=-2;i<3;i++)K.burst('dust',s.x+sin(s.yaw+i*.5)*4.8,y+.2,s.z+cos(s.yaw+i*.5)*4.8,6,'#d8d2c0',1.2);else K.burst('dust',x,y+.3,z,40,'#d8d2c0',2.2);
  phase('rest');if(r==='hit')D.due=.1;else judge()}
 /* a thumb that comes a tenth of a second late still counts */
 function judge(){const r=D.res,p=K.body.pos;D.due=0;if(r==='dodge'||r==='block'){win(r);return}D.miss++;if(r==='hit'){K.tumble(p.x,p.z,{hp:0,push:7.5});K.hint('Dodge just before it lands!',2.6)}else K.hint('Stay near. Then dodge!',2.6)}
 /* the light of a clean dodge runs to the next stone */
 function win(r){const i=D.score++,b=G.battle.C.buddy,at=r==='block'&&b&&b.out&&!P.bonded?b.pos:P.pos;K.count(D.score,7);if(r==='block'){K.hint('Your buddy stood its ground!',2.6);K.snd('shield',at,{vol:1,rate:.7});K.ring(at.x,at.z,3.6,g.c,.5);K.burst('light',at.x,at.y+1,at.z,26,'#ffffff',1.4);K.after(.12,()=>K.play('hurt'));K.moves(false)}
  D.fly.push({i,t:0,x:at.x,y:at.y+1.1,z:at.z})}
 function fly(dt){for(let n=D.fly.length-1;n>=0;n--){const o=D.fly[n],x=sx(o.i),z=sz(o.i),y=K.y(x,z)+1.3;o.t+=dt/.42;const k=Math.min(1,o.t),m=k*k*(3-2*k);K.burst('light',o.x+(x-o.x)*m,o.y+(y-o.y)*m+sin(k*PI)*1.6,o.z+(z-o.z)*m,3,GOLD,.9);if(k>=1){D.fly.splice(n,1);ring(o.i);if(D.dial){D.dial.to[o.i]=1}}}}
 const day={label:'Duel with STONESQUIRE',hint:'Dodge just as it swings!',far:26,place:()=>({x:g.x,z:g.z,yaw:PI}),
  start(){D={ph:'open',t:0,n:0,score:0,miss:0,hand:9,aim:0,len:1,locked:false,moved:false,blocked:false,sh:null,wt:0,res:'',x0:0,z0:0,fly:[],due:0,dt:-9,in:false,was:false,wait:0,nd:0,dial:null,up:kept?7:0,out:0,sing:0,bow:false};K.count(0,7);const s=raise(kept?1:0);if(kept){for(let i=0;i<7;i++){s.lit[i]=0;tint(i)}draw()}
   /* its marks turned half a step, so each lies at the foot of its stone and the road in from the gate stays open. The courtyard is level */
   D.dial=K.dial({x:X0,z:Z0,r:8.7,n:7,color:GOLD,w:1.3});{const m=G.scene.children[G.scene.children.length-1],a=-PI/7;if(m&&m.isMesh&&m.material.uniforms===D.dial.u){m.rotation.y=a;m.position.set(X0-(X0*cos(a)+Z0*sin(a)),0,Z0-(-X0*sin(a)+Z0*cos(a)))}}
   K.look(true);K.face('will',4);K.after(.25,()=>{K.play('bow');K.voice('happy')})},
  update(dt){const b=K.body;D.t+=dt;watch(dt);fly(dt);if(P.dodging&&!D.was){D.dt=G.time;D.in=D.ph==='wind'&&K.far()<9.5;D.nd++}D.was=P.dodging;
   if(D.up<7&&D.ph==='open'&&D.t>.5+D.up*.2){const x=sx(D.up),z=sz(D.up);K.snd('thud',{x,z},{vol:.9,rate:.7+D.up*.05});K.burst('dust',x,K.y(x,z)+.2,z,9,null,1.3);K.shake(.14);D.up++}
   if(!kept){let m=false;for(let i=0;i<D.up;i++)if(st.rise[i]<1){st.rise[i]=Math.min(1,st.rise[i]+dt/.28);m=true}if(m)draw()}tick(dt);duck(dt);
   if(D.ph==='open'){if(D.t>2.7){phase('go');toPlace()}}
   else if(D.ph==='go'){if(!K.walking)K.face('will',5);if(D.t>2.6)K.halt();if((!K.walking||D.t>2.6)&&D.t>.7){const far=mid(P.pos.x,P.pos.z)>R+1.4||K.far()>8.6;if(far){/* it waits a good while for you, not for ever */if((D.wait+=dt)>14)return true;if((D.out+=dt)>.8){D.out=0;K.hint('Step into the ring!',1.4)}if(D.t>5&&K.far()>8.6&&mid(P.pos.x,P.pos.z)<=R+1.4){phase('go');toPlace()}}else if(K.facing(P.pos.x,P.pos.z)<.5&&P.grounded)wind()}}
   else if(D.ph==='wind')swing(dt);
   else if(D.ph==='rest'){/* the shield stays where it struck, and comes up slowly */if(D.t<.6)arm(D.sh.kind,1-smooth(clamp((D.t-.25)/.35,0,1)),1);if(D.due>0){if(P.dodging&&G.time-D.dt<.11){D.res='dodge';judge()}else if((D.due-=dt)<=0)judge()}const w=1.35-D.n*.07;if(D.t>.55&&D.wt!==9){D.wt=9;K.look(true);K.face('will',3);if(D.res==='hit'||D.res==='out')K.play('tilt');else if(D.n===2||D.n===4)K.play('happy')}if(D.t>w){D.wt=0;if(++D.n<7){phase('go');toPlace();if(D.n===3){const h=!!G.party.lead&&!D.blocked;K.moves(h);K.hint(h?'Quicker now! A buddy can block one.':'Quicker now!',2.6)}}else{phase('end');K.halt();K.moves(false);K.hint('It salutes you.',4)}}}
   else{/* the stones sing once more, and it salutes */K.face('will',3);while(D.sing<D.score&&D.t>.4+D.sing*.17)ring(D.sing++,true);if(!D.bow&&D.t>.6+D.score*.1){D.bow=true;K.play('bow');K.voice('happy')}if(D.t>3.2)return true}
   return false},
  result:()=>D?D.score/7:0,
  /* the bells swing out after it is over */
  after(dt){return!st||!tick(dt)},
  stop(){if(st){st.low.fill(0);if(kept){for(let i=0;i<7;i++){st.lit[i]=1;st.t[i]=Math.max(st.t[i],2.7);tint(i)}draw()}else drop(true)}if(D){for(const o of[D.sh&&D.sh.sh])if(o&&!o.done&&o.m)T().cancel(o)}D=null},
  /* while it waits it keeps in practice: one slow blow at nobody */
  idle(dt){const b=K.body,q=K.far();I.t-=dt;if(I.b>0&&(I.b-=dt)<=0){const x=b.pos.x+sin(b.yaw)*3,z=b.pos.z+cos(b.yaw)*3;K.snd('thud',{x,z},{vol:1,rate:.6});K.burst('dust',x,K.y(x,z)+.2,z,14,null,1.5);if(q<30)K.shake(.3,x,z)}
   if(q<11){K.look(true);K.face('will',1.8);if(I.t<=0){I.t=5+K.rnd(3);K.play('look')}}else{K.look(null);if(I.t<=0){I.t=4+K.rnd(3);K.face(b.pos.x+sin(PI+K.rnd(-.9,.9)),b.pos.z-4,1.2);K.play('strong');I.b=.42}}}};
 const I={t:2,b:0};
 return{sign,arrive,day,keepsake(on,fresh){if(on){kept=true;const s=raise(1);names('seven');for(let i=0;i<7;i++){s.lit[i]=1;s.t[i]=fresh?0:9;tint(i)}draw()}else{kept=false;drop(false)}},dispose(){drop(false)}}}
