/* 8. THE STACK (docs/WORLD.md C.8). A chimney on the ridge with a crack in it, and a row of things to sit on.
   Anything thrown at it, a kick, a buddy that can SMASH or a light bomb in the oven: it leans a little more, and more, and down it comes, away from the road. The end of it breaks off and rolls to the one who has been
   holding up its hand to an empty road for ninety years. Up the wreck and off the high end with the glider. Next morning it stands again, same crack, a little more crooked, one more band of paint. It is not there while he
   looks. It is there when he looks again. From the armchair the beaver does it for him, a brick at a time.
   What it is made of: place-stack-geo.js. Saved in K.mem(): h how far it is (3 is over) · m the morning it fell, until it is up again · l the last such morning · b bands of paint, 0 to 5 · s 1 he has said it, 2 he has seen it stand again
   Own frame, metres from the foot: a along the fall, y up, b to the side. The road and the chairs are on the side of -b. */
import {THREE,MAT,damp,clamp,rng} from '../core/kit.js';import {puppet,material,build,brick,board,seat,BASE,J,N,LEN,STUMP,CROWN,TOP,BANDS,LOOKS,OVEN,TIP,rad} from './place-stack-geo.js';
const X=231,Z=-74,FX=-.5,FZ=-.866,SX=.866,SZ=-.5,{sin,cos,PI,abs,max,min,hypot,atan2}=Math,YF=atan2(FX,FZ),R0=rad(STUMP),UP=new THREE.Vector3(0,1,0),NB=54;
export const createStack=(G,W,K)=>{const V=K.V,wx=(a,b)=>X+FX*a+SX*b,wz=(a,b)=>Z+FZ*a+SZ*b,la=(x,z)=>(x-X)*FX+(z-Z)*FZ,lb=(x,z)=>(x-X)*SX+(z-Z)*SZ,R=Math.random;
 let G0=-1e9;for(let i=0;i<12;i++)G0=max(G0,K.H(X+cos(i)*2.4,Z+sin(i)*2.4));G0-=.1;const gy=(a,b)=>K.H(wx(a,b),wz(a,b))-G0,at=(a,y,b,o=V())=>o.set(wx(a,b),G0+y,wz(a,b)),yawOf=(da,db)=>atan2(FX*da+SX*db,FZ*da+SZ*db);
 /* ---- how it will lie: the upper part turns over the edge of the stump until the end of it touches the ground ---- */
 const LU=CROWN-STUMP,baseOf=(th,o)=>o.set(R0-R0*cos(th),STUMP+R0*sin(th),0);let TF=1.6;for(;TF<2.3;TF+=.004){const a=R0-R0*cos(TF)+sin(TF)*LU,y=STUMP+R0*sin(TF)+cos(TF)*LU;if(y-rad(CROWN)*sin(TF)<gy(a,0)+.05)break}
 const p0=baseOf(TF,V()),tipA=p0.x+sin(TF)*(LU+.35),topAt=u=>{const r=rad(STUMP+u);return[p0.x+sin(TF)*u-cos(TF)*r,p0.y+cos(TF)*u+sin(TF)*r]},buttTop=topAt(0),endTop=topAt(LU+.3);TIP.a=tipA;TIP.h=endTop[1]-gy(tipA,0);
 /* ---- the chairs ---- */
 const HOLD=[11.6,-10.2],row=[4.4,-24.2],look=atan2(6-row[0],-row[1]),rd=[cos(look),-sin(look)],chairAt=(u,f=0)=>[row[0]+rd[0]*u+sin(look)*f,row[1]+rd[1]*u+cos(look)*f],CH=[['bench',-3.1,-.05],['armchair',-.75,.05],['toilet',.95,-.1],['bucket',2.35,.12]].map(([k,u,t])=>{const[a,b]=chairAt(u);return{k,a,b,yaw:look+t}});
 const P=puppet(K.thin(material()));build(P,gy);for(const c of CH)seat(P,c.k,c.a,gy(c.a,c.b),c.b,c.yaw);const BD=chairAt(-6.1,-.4);board(P,BD[0],gy(...BD),BD[1],-2.35);
 const root=new THREE.Group();root.name='stack';root.matrixAutoUpdate=false;root.matrix.makeBasis(V(FX,0,FZ),UP,V(SX,0,SZ)).setPosition(X,G0,Z);G.scene.add(root);const body=P.done();root.add(body);
 const bricks=new THREE.InstancedMesh(brick(),K.thin(MAT),NB);bricks.castShadow=bricks.receiveShadow=true;bricks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);bricks.boundingSphere=new THREE.Sphere(V(12,3,0),20);root.add(bricks);
 const cl=[[14.6,-9.6],[218,-93],[218,-87],[212,-81],[209,-89],[207,-95],[224,-97],[215,-76],[221,-74],[213,-65],[224,-67],[213,-100],[233,-68.2]].slice(1).map(([x,z])=>[x,z,1.6]);for(const c of CH)cl.push([wx(c.a,c.b),wz(c.a,c.b),1.5]);for(const k of[.25,.5,.75,1])cl.push([wx(row[0]+(HOLD[0]-row[0])*k,row[1]+(HOLD[1]-row[1])*k),wz(row[0]+(HOLD[0]-row[0])*k,row[1]+(HOLD[1]-row[1])*k),2.4],[wx(row[0]*(1-k),row[1]*(1-k)),wz(row[0]*(1-k),row[1]*(1-k)),1.6]);cl.push([wx(...BD),wz(...BD),1.6],[X,Z,4.4],[wx(tipA+1.5,0),wz(tipA+1.5,0),3.4],[wx(tipA+5.5,0),wz(tipA+5.5,0),3.2]);for(let a=4;a<tipA;a+=3)cl.push([wx(a,0),wz(a,0),2.6]);K.clear(cl);K.quiet(X,Z,17);
 for(const c of CH)K.solid({x:wx(c.a,c.b),z:wz(c.a,c.b),r:c.k==='bench'?.5:.42,top:K.H(wx(c.a,c.b),wz(c.a,c.b))+.6});K.solid({x:wx(...BD),z:wz(...BD),r:.3});K.solid({x:wx(-3.6,2.9),z:wz(-3.6,2.9),w:.7,d:3.8,yaw:YF,y0:G0-3,y1:G0+3});
 /* ---- its state ---- */
 const M=Array.from({length:J.n},()=>new THREE.Matrix4()),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),e=new THREE.Euler(),v=V(),u=V(),ONE=V(1,1,1),m4=new THREE.Matrix4(),h1=i=>{const s=sin(i*127.1+3)*43758.5;return s-Math.floor(s)};
 const S={mode:'stand',h:0,b:0,th:0,om:0,t:0,wob:0,ph:0,dirty:1,lock:0,ring:null,digit:9,solids:[]},lean=()=>.035+.042*S.h;
 const morn=()=>K.day-(G.sky&&G.sky.hour<5.5?1:0);
 const shown=t=>{if(!t)return true;const c=t.charCodeAt(0),n=+t[t.length-1];if(c===98)return n<S.b;/* band */if(c===112)return n>=S.b;/* plain */if(c===99)return S.mode==='down'||S.mode==='fall'?n<3:S.h>=n*.95;if(t==='down')return S.mode==='down';return n===S.digit};
 /* one drum: its foot at p, tipped by ta towards the fall and tb to the side */
 const joint=(i,p,ta,tb,tw=0)=>{q.setFromEuler(e.set(tb,0,-ta,'ZXY'));if(tw)q.multiply(q2.setFromAxisAngle(UP,tw));M[i].compose(p,q,ONE);return u.set(0,1,0).applyQuaternion(q)};
 function pose(){const L=lean(),k=.012+.015*S.b,w=j=>S.wob*sin(S.ph-j*.75)*(.25+j*.11),p=v;M[J.ground].identity();
  p.set(0,BASE[0][0],0);for(const i of J.stump){joint(i,p,(L-.03)*.18+S.wob*.05*sin(S.ph+1),0);p.addScaledVector(u,BASE[i][1])}
  const st=S.mode==='stand'||S.mode==='hold',settle=S.mode==='down'?Math.exp(-S.t*5)*(S.t<2?1:0):0;if(st)p.set(p.x,STUMP,0);else baseOf(S.th,p);
  for(let j=0;j<N;j++){const i=J.up+j,ca=(h1(j+2)-.5)*k*2,cb=(h1(j+19)-.5)*k*2.4;let ta=st?L+ca+w(j):S.th+ca*.4-S.om*.2*Math.pow((j+1)/N,1.6),tb=st?cb:cb*.4,len=LEN;
   if(S.mode==='down'){ta=TF+(h1(j+40)-.5)*.05+settle*sin(S.t*22+j)*.10;tb=(h1(j+60)-.5)*.06;len+=.05;const y=p.y;p.y+=settle*abs(sin(S.t*11+j*.5))*.5*(j/N);joint(i,p,ta,tb,(h1(j+80)-.5)*.5);p.y=y;p.addScaledVector(u,len);continue}
   joint(i,p,ta,tb);p.addScaledVector(u,len)}
  if(!S.ring)joint(J.crown,p,st?L+w(N):S.th-S.om*.2,0);else M[J.crown].compose(S.ring.p,S.ring.q,ONE);
  P.pose(M,shown)}
 /* ---- loose bricks: where each one lies is settled before it flies ---- */
 const L=[],rr=rng(77);for(let i=0;i<NB;i++){const near=i<12;let a,b;if(near){const f=LOOKS+(rr()-.5)*1.1,r=3.1+rr()*2.2;a=cos(f)*r;b=sin(f)*r}else{a=3.5+rr()*(tipA+1);b=(rr()<.5?-1:1)*(1.5+rr()*rr()*4.4)}L.push({to:V(a,gy(a,b)+.12,b),from:V(),t:-1,T:1,q:new THREE.Quaternion().setFromEuler(new THREE.Euler((rr()-.5)*.5,rr()*6,(rr()-.5)*.5)),sx:rr()*9,s:.85+rr()*.35,on:false})}
 const fly=(b,x,y,z,wait=0)=>{b.on=true;b.from.set(x,y,z);b.t=-wait;b.T=.55+.05*hypot(b.to.x-x,b.to.z-z)+R()*.25;b.up=1.2+R()*2.4};let flying=0;
 function rubble(dt){let n=0,live=0;for(const b of L){if(!b.on)continue;let k=1;if(b.t<b.T){b.t+=dt;live++;k=clamp(b.t/b.T,0,1);if(b.t<=0)continue;if(k>=1&&R()<.35)K.snd('clack',at(b.to.x,b.to.y,b.to.z,v),{vol:.35,rate:.7+R()*.3})}v.lerpVectors(b.from,b.to,k);v.y+=sin(k*PI)*b.up;q.copy(b.q);if(k<1)q.multiply(q2.setFromEuler(e.set((1-k)*b.sx,(1-k)*5,0)));bricks.setMatrixAt(n++,m4.compose(v,q,u.setScalar(b.s)))}bricks.count=n;bricks.instanceMatrix.needsUpdate=true;flying=live}
 /* ---- what is solid ---- */
 function solid(){for(const f of S.solids)f();S.solids.length=0;const s=o=>S.solids.push(K.solid(o));
  if(S.mode!=='down'){s({x:X,z:Z,r:2.6});return}
  s({x:X,z:Z,r:2.6,top:G0+1.6});s({x:X,z:Z,r:2.0,top:G0+STUMP+.3});const a0=buttTop[0],a1=endTop[0],am=(a0+a1)/2;s({x:wx(am,0),z:wz(am,0),w:2.6,d:a1-a0,yaw:YF,ys:[G0+buttTop[1],G0+endTop[1]],y1:G0+buttTop[1]});
  /* the low end is a wall, the high end one walks under */for(let j=0;j<N;j++){const c=topAt((j+.5)*LEN),c1=topAt((j+1)*LEN),r=rad(STUMP+j*LEN);if(c[1]-2*r<gy(c[0],0)+1.7)s({x:wx(c[0]+.6,0),z:wz(c[0]+.6,0),w:r*1.8,d:LEN,yaw:YF,y0:G0-2,y1:G0+c1[1]-.15})}
  const b0=a1-.2,b1=a1+3.2,g=gy(b1,0);s({x:wx((b0+b1)/2,0),z:wz((b0+b1)/2,0),w:4.2,d:b1-b0,yaw:YF,ys:[G0+endTop[1],G0+g+(endTop[1]-g)*.62,G0+g-.05],y1:G0+endTop[1]});
  if(S.ring&&S.ring.done)s({x:wx(S.ring.p.x,S.ring.p.z),z:wz(S.ring.p.x,S.ring.p.z),r:1.62,top:G0+S.ring.p.y+TOP-CROWN})}
 /* ---- the crown, which goes for a roll ---- */
 const B0=V(tipA+2.6,0,-4),B1=V(tipA+2.2,0,-13.4),dh=hypot(B1.x-HOLD[0],B1.z-HOLD[1]),B2=V(HOLD[0]+(B1.x-HOLD[0])/dh*2.7,0,HOLD[1]+(B1.z-HOLD[1])/dh*2.7),RW=1.74,WID=(TOP-CROWN)/2,bez=(k,o)=>{const i=1-k;o.set(B0.x*i*i+2*B1.x*i*k+B2.x*k*k,0,B0.z*i*i+2*B1.z*i*k+B2.z*k*k);o.y=gy(o.x,o.z);return o};let BL=0;{const a=V(),b=bez(0,V());for(let i=1;i<=20;i++){bez(i/20,a);BL+=a.distanceTo(b);b.copy(a)}}
 const ringDown=()=>({p:V(B2.x,gy(B2.x,B2.z)+.02,B2.z),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(.03,.7,-.04)),done:1,t:0});
 function ring(dt){const r=S.ring;if(!r||r.done)return;r.t+=dt;const c=u;
  if(r.st===0){const k=min(1,r.t/.85);bez(0,c);c.y+=RW;v.copy(r.a).lerp(c,k);v.y+=sin(k*PI)*3;r.q.copy(r.q0).slerp(wheel(0,0),k);center(r,v);if(k>=1){r.st=1;r.t=0;r.s=0;r.w=0;K.snd('thud',at(c.x,0,c.z));K.fx('shake',.25);K.fx('burst','dust',at(c.x,gy(c.x,c.z),c.z),{n:14,size:1.4})}}
  else if(r.st===1){/* over the ground, a little hop now and then, slower and slower: it has seen the hand */const f=r.s/BL,sp=f<.6?8.6:max(.9,8.6*(1-(f-.6)/.42));r.s+=sp*dt;const k=min(1,r.s/BL);bez(k,c);r.hop=max(0,(r.hop||0)+(r.hv=(r.hv||0)-16*dt)*dt);if(r.hop<=0){r.hv=sp>5&&R()<dt*7?2.6:0;if(r.hv)K.snd('thud',at(c.x,0,c.z),{vol:.5,rate:.8})}c.y+=RW+r.hop;r.q.copy(wheel(k,r.s/RW+.0));center(r,c);if((r.d=(r.d||0)-dt)<0){r.d=.11;K.fx('burst','dust',at(c.x,c.y-RW,c.z),{n:3});K.snd('stone',at(c.x,0,c.z),{vol:.22,rate:.6})}
   if(r.s>BL*.55&&!r.said){r.said=1;const w=hold.live[0];if(able(w)){w.model.play('raise');K.say(w,'STOP',{far:60,name:'?',t:1.6})}}if(k>=1){r.st=2;r.t=0;r.qe=r.q.clone()}}
  else{/* and lies down like a coin */const T=1.7,k=min(1,r.t/T),n=1-k;bez(1,c);const til=PI/2*(1-Math.pow(k,.55))+.0,spin=r.t*(5+16*k*k),ax=v.set(sin(til)*cos(spin*.35+r.ya),cos(til),sin(til)*sin(spin*.35+r.ya));r.q.setFromUnitVectors(UP,ax);r.q.multiply(q2.setFromAxisAngle(UP,r.s/RW*n));/* the axis stands up while its foot goes round */bez(1,c);c.y+=RW*sin(til)+WID*abs(cos(til));center(r,c);
   if((r.d-=dt)<0){r.d=max(.045,.2*n);K.snd('clack',at(c.x,0,c.z),{vol:.25+.5*n,rate:.5+.2*k})}if(k>=1){const f2=ringDown();S.ring=f2;solid();K.snd('land',at(c.x,0,c.z));K.fx('burst','dust',at(c.x,gy(c.x,c.z),c.z),{n:18,size:1.3});stopped()}}}
 /* its middle is half way up its own axis */const cc=V(),center=(r,c)=>{r.p.copy(cc.set(0,-WID,0).applyQuaternion(r.q)).add(c)},qq=new THREE.Quaternion(),xa=V(),za=V(),wb=new THREE.Matrix4(),wheel=(k,roll)=>{bez(min(1,k+.02),xa);bez(max(0,min(.98,k)),za);xa.sub(za).setY(0).normalize();za.set(-xa.z,0,xa.x);/* axle sideways */if(S.ring)S.ring.ya=atan2(za.z,za.x);wb.makeBasis(xa,za,xa.clone().cross(za));return qq.setFromRotationMatrix(wb).multiply(q2.setFromAxisAngle(UP,-roll))};
 /* ---- hitting it ---- */
 const crackP=(y=1.9,o=V())=>at(cos(LOOKS)*2.3,y,sin(LOOKS)*2.3,o);let fresh=0;
 function hit(n,o={}){if(S.mode!=='stand'||S.lock>0||K.busy()&&!o.force)return false;S.lock=.4;S.h=min(3,S.h+n);K.mem().h=+S.h.toFixed(2);S.wob=min(.5,S.wob+.09+.1*n);S.dirty=1;const p=crackP(o.y||2);K.snd('thud',p,{vol:.9,rate:.75});K.snd('rock_break',p,{vol:.35+.3*min(1,n),rate:.75});K.fx('burst','rock',p,{n:6+n*8,color:'#d8b8a0'});K.fx('burst','dust',p,{n:8+n*8,size:1.2});K.fx('shake',.1+.14*n);G.input.rumble&&G.input.rumble(.3,.1);
  let k=0;for(const b of L.slice(0,12))if(!b.on&&k<1+n*3){fly(b,cos(LOOKS)*2.2,1.6+R()*2,sin(LOOKS)*2.2,k*.05);k++}
  /* something falls down inside it as well */if(S.h>1.5)later(.5,()=>{K.snd('clack',at(0,1,0),{rate:.5});K.fx('burst','dust',at(cos(OVEN.f)*3.2,.6,sin(OVEN.f)*3.2),{n:7})});
  if(S.h>=2.98)hold_();else cheer(.5);return true}
 const timers=[];const later=(t,f)=>timers.push([t,f]);
 function hold_(){S.mode='hold';S.t=0;K.snd('tree_fall',at(0,10,0),{vol:.6,rate:.5});cine()}
 function drop(){S.mode='fall';S.t=0;S.th=lean();S.om=.05;S.dirty=1;const m=K.mem();m.m=m.l=morn();m.h=0;count();K.snd('tree_fall',at(0,8,0),{vol:1,rate:.62});const D=beaver.live[0];if(able(D)){D.post.x=wx(...chairAt(-1.8,-2.6));D.post.z=wz(...chairAt(-1.8,-2.6));D.act='walk';dg.st='hid'}}
 function crash(){S.mode='down';S.t=0;S.th=TF;S.om=0;S.dirty=1;const end=M[J.crown],r=S.ring={p:V(),q:new THREE.Quaternion(),q0:new THREE.Quaternion(),a:V(),t:0,st:0};end.decompose(r.p,r.q0,u);r.q.copy(r.q0);r.a.copy(cc.set(0,WID,0).applyQuaternion(r.q0)).add(r.p);solid();
  K.snd('boom',at(12,1,0),{vol:1});K.snd('rock_break',at(18,1,0),{vol:1,rate:.6});K.snd('rock_break',at(6,1,0),{vol:.8,rate:.8});later(.18,()=>K.snd('boom',at(20,1,0),{vol:.7,rate:.7}));K.fx('shake',K.d<60?1:.3);K.fx('hitstop',.05);G.input.rumble&&G.input.rumble(.9,.4);
  for(let i=0;i<8;i++){const a=3+i*(tipA-2)/7;K.fx('burst','dust',at(a,gy(a,0)+.6,(R()-.5)*2),{n:16,size:2.3});if(i%2)K.fx('burst','rock',at(a,gy(a,0)+1,0),{n:9,color:'#d8b8a0',size:1.3})}K.fx('ring',at(tipA-3,gy(tipA-3,0)+.2,0),{color:'#f0d8b0',r:15,t:.9});
  /* the dust goes on to the road, and over whoever sits there */for(let w=1;w<6;w++)later(w*.32,()=>{for(let i=0;i<5;i++){const a=2+i*4.5+R()*2,b=-w*5+R()*2;K.fx('burst','dust',at(a,gy(a,b)+.7,b),{n:max(3,13-w*2),size:2.6-w*.2})}if(w===4&&K.near([wx(...row),wz(...row)],7))G.player.model.play&&G.player.model.play('hurt')});
  L.forEach((b,i)=>{if(i<12&&b.on)return;const a=i<12?1:clamp(b.to.x*.8+2,3,tipA);fly(b,a,i<12?4:gy(a,0)+1.5+R()*2,0,R()*.12)});
  /* nobody is hurt by a chimney. He is moved */const Q=G.player,a=la(Q.pos.x,Q.pos.z),b=lb(Q.pos.x,Q.pos.z);if(a>1&&a<tipA+3&&abs(b)<2.6&&Q.pos.y<G0+topAt(clamp((a-p0.x)/sin(TF),0,LU))[1]-.5&&!Q.frozen&&!Q.dead){const s=b<0?-1:1;Q.pos.x+=SX*s*(2.8-abs(b));Q.pos.z+=SZ*s*(2.8-abs(b));Q.vel.set(SX*s*7,0,SZ*s*7);Q.model.play&&Q.model.play('hurt');K.fx('flash','#f0dcb8',.35)}
  cheer(1);if(!K.mem().s)later(5.6,()=>{if(K.say('WILL','It was like that when I got here.',{t:2.8,far:99}))K.mem().s=1})}
 /* the one with the hand. Ninety years, and now this */
 function stopped(){const w=hold.live[0];if(!able(w))return;w.model.play('happy');K.snd('honk',w.pos,{vol:.9});K.fx('burst','heart',V(w.pos.x,w.pos.y+w.height,w.pos.z),{n:9});later(1.3,()=>{if(able(w)){K.say(w,'...HONK.',{far:60,name:'?',t:2});K.snd('honk',w.pos,{vol:.5,rate:1.2})}})}
 function count(){const l=K.mem().l;const d=l===undefined?9:clamp(morn()-l,0,9);if(d!==S.digit){S.digit=d;S.dirty=1}}
 const cheer=p=>{for(const h of crew)if(!h.fly&&R()<p)h.model.play('cheer')};
 /* ---- the picture of it. Any button, the stick held, or turning the view gives it back ---- */
 let cam=null;const cp=V(),cl_=V(),sp=V(),sl=V(),gp=V(),gl=V(),shot={pos:cp,look:cl_,t:0,fov:60};
 function cine(){const Q=G.player;if(chair.on||Q.frozen||Q.gliding||Q.picture||K.d>46||K.busy())return;const s=lb(Q.pos.x,Q.pos.z)<4?-1:1;Q.aim.cancel&&Q.aim.cancel();sp.copy(G.camera.position);G.camera.getWorldDirection(sl).multiplyScalar(14).add(sp);cam={t:0,st:0,k:0,m:0,s,f0:G.camera.fov};film(0)}
 /* from the side, all of it in the picture; when it lies the picture comes down to where the end of it goes */
 function film(dt){const tall=innerWidth<innerHeight,D=tall?28:27,c=cam;c.k=min(1,c.k+dt/.8);c.m=damp(c.m,S.mode==='down'?1:0,1.5,dt);const e=c.k*c.k*(3-2*c.k),b=c.s*(D-c.m*(tall?1:5)),a=2+c.m*(tall?10:5);at(a,max(gy(a,b)+2.3+c.m*2.6,-3),b,gp);at(8+c.m*(c.s<0?tall?8.5:6:3),(tall?14:12.5)*(1-c.m)+2.4*c.m,c.s*-2+c.m*c.s*3,gl);cp.lerpVectors(sp,gp,e);cl_.lerpVectors(sl,gl,e);shot.fov=c.f0+((tall?78:68)-c.m*(tall?8:14)-c.f0)*e;G.player.shot(shot)}
 function watch(dt){if(!cam)return;const Q=G.player,I=G.input;cam.t+=dt;cam.st=abs(I.move.x)+abs(I.move.y)>.5?cam.st+dt:0;let go=!Q.picture||Q.frozen||cam.st>1.1||S.ring&&S.ring.done&&S.t>2&&(cam.e=(cam.e||0)+dt)>1.6||cam.t>18;if(cam.t>.5)for(const k of['throw','jump','dodge','act','bond','whistle','menu','map'])if(I.pressed(k))go=true;if(cam.t>.8&&abs(I.look.x)+abs(I.look.y)>.02)go=true;if(go){if(Q.picture)Q.shot(null,.7);cam=null}else film(dt)}
 /* ---- the armchair. Whoever is with him takes the rest ---- */
 const crew=[],CS=[[CH[2],.63,0],[CH[3],.68,0],[CH[0],.62,-.55],[CH[0],.62,.55],[CH[1],1.28,-.62],[CH[1],1.28,.62]].map(([c,y,s])=>[c.a+cos(c.yaw)*s,gy(c.a,c.b)+y,c.b-sin(c.yaw)*s]),AC=CH[1],chairYaw=yawOf(sin(AC.yaw),cos(AC.yaw));let fillT=0;
 const chairCam=tall=>{const f=tall?-7.4:-7.6,[a,b]=chairAt(tall?.4:2.6,f);return{pos:at(a,max(gy(a,b)+1.4,gy(AC.a,AC.b)+(tall?3.4:2.9)),b),look:at(AC.a*.4+5*.6,tall?3.2:4.4,AC.b*.35),fov:tall?76:70,t:1.3}};
 const chair=K.sit({at:[wx(AC.a+sin(AC.yaw)*.34,AC.b+cos(AC.yaw)*.34),wz(AC.a+sin(AC.yaw)*.34,AC.b+cos(AC.yaw)*.34)],yaw:chairYaw,h:.66,r:2.3,use:[wx(AC.a+sin(AC.yaw)*.8,AC.b+cos(AC.yaw)*.8),wz(AC.a+sin(AC.yaw)*.8,AC.b+cos(AC.yaw)*.8)],keys:{throw:shoot},
  cam:chairCam,on(){fillT=.3;dg.t=3;near=0;K.snd('puff')},off(why){for(const h of crew.slice())if(!h.fly&&!h.gone)K.home(h);crew.length=0}});
 /* from the chair: when it lies, the picture leans forward to see where the end of it goes, and then back */
 let near=0;function lean_(){if(!chair.on)return;const want=S.mode==='down'&&S.t>.7&&S.ring&&!(S.ring.done&&(S.ring.t+=1/30)>3)&&S.t<14?1:0;if(want===near)return;near=want;const tall=innerWidth<innerHeight,[a,b]=chairAt(tall?.4:1.4,-2.6);if(want)G.player.shot({pos:at(a,gy(AC.a,AC.b)+(tall?3.2:2.7),b),look:at(tall?15:13.5,.9,tall?-6:-5),fov:tall?66:46,t:1.2});else{const c=chairCam(tall);G.player.shot(Object.assign(c,{t:1.4}))}}
 function shoot(){if(S.mode!=='stand')return;let h=crew.find(c=>c.in>=1&&!c.fly);if(!h){h=K.lend(1,{lost:gone})[0];if(!h){K.snd('ui_no');return}crew.push(h);h.own=1}h.fly=1;h.t=0;h.from=h.pos.clone();h.model.play('throw');h.model.setTuck(true);K.snd('throw',h.pos)}
 const gone=h=>{const i=crew.indexOf(h);if(i>=0)crew.splice(i,1)};
 function sitters(dt){if(chair.on&&(fillT-=dt)<0){fillT=1.2;const free=CS.map((_,i)=>i).filter(i=>!crew.some(h=>h.si===i));for(const h of K.lend(min(free.length,6),{lost:gone})){h.own=1;h.si=free.shift();h.in=0;h.from=h.pos.clone();crew.push(h)}}
  for(const h of crew.slice()){if(h.gone){gone(h);continue}const r=h.model.root;if(h.fly){h.t+=dt/.8;const k=min(1,h.t);crackP(1.9,u);h.pos.lerpVectors(h.from,u,k);h.pos.y+=sin(k*PI)*3.2;r.rotation.x+=dt*14;if(k>=1){h.model.setTuck(false);r.rotation.x=0;gone(h);thrown(h.type);K.home(h);h.model.play('cheer');continue}}
   else{const c=CS[h.si];if(c){h.in=min(1,h.in+dt*1.7);at(c[0],c[1],c[2],u);h.pos.lerpVectors(h.from,u,h.in);h.pos.y+=sin(h.in*PI)*1.1+(S.mode==='down'&&S.t<3?abs(sin(G.time*9+h.si))*.12:0);h.yaw=chairYaw}}
   r.position.copy(h.pos);r.rotation.y=h.yaw;h.model.setMove(0,{});h.model.update(dt)}}
 const thrown=t=>hit(t===1?1:t===0?.6:.45);
 /* ---- ways to do it ---- */
 const kickAt=[wx(cos(LOOKS)*3.1,sin(LOOKS)*3.1),wz(cos(LOOKS)*3.1,sin(LOOKS)*3.1)],ovenAt=[wx(cos(OVEN.f)*3.9,sin(OVEN.f)*3.9),wz(cos(OVEN.f)*3.9,sin(OVEN.f)*3.9)];
 K.use({pos:kickAt,r:2.1,label:'KICK IT',when:()=>S.mode==='stand',fn(){const Q=G.player;Q.yaw=yawOf(-cos(LOOKS),-sin(LOOKS));Q.model.play&&Q.model.play('throw',.4);hit(.34,{y:1.2})}});
 K.use({pos:ovenAt,r:2,label:()=>'BOMB IN THE OVEN',when:()=>S.mode==='stand'&&G.save.d.items.bomb>0,fn(){const d=G.save.d;d.items.bomb--;G.emit('spend',{bomb:1});G.player.model.play&&G.player.model.play('throw');K.snd('throw',ovenAt);const o=at(cos(OVEN.f)*2.6,.8,sin(OVEN.f)*2.6);later(.7,()=>{K.snd('bomb',o);K.fx('flash','#fff3b0',.25);K.fx('burst','light',o,{n:34,size:1.6});K.fx('beam',at(0,6,0),at(sin(lean())*30,46,0),{color:'#ffe27a',t:.9});K.fx('burst','light',at(1.2,31,0),{n:40,size:2.4});K.fx('burst','puff',at(1.2,31,0),{n:16,size:2.4,color:'#3a3038'});S.lock=0;hit(3)})}});
 K.ready(()=>{const p=V();G.sprouts.mark({pos:()=>at(0,0,0,p),r:2.75,h:9,range:30,pri:1.6,when:()=>S.mode==='stand',quiet:()=>G.battle.active||K.busy(),hit(s){if(s.item)return'back';thrown(s.type);return'back'}})});
 function ram(){const Q=G.player;if(S.mode!=='stand'||S.lock>0||!Q.bonded||Q.bondKind!=='SMASH'||hypot(Q.vel.x,Q.vel.z)<9||hypot(Q.pos.x-X,Q.pos.z-Z)>4.4)return;/* towards it */if(Q.vel.x*(X-Q.pos.x)+Q.vel.z*(Z-Q.pos.z)>0){K.fx('hitstop',.08);hit(1.5);S.lock=1.2}}
 /* ---- who is here ---- */
 const able=w=>!!w&&!w.gone&&(w.state==='roam'||w.state==='sleep')&&hypot(w.pos.x-w.post.x,w.pos.z-w.post.z)<16;const holdYaw=yawOf(HOLD[0]*-.4-2,-12),dg={st:'idle',t:3,k:0},home=[wx(3.4,-6.2),wz(3.4,-6.2)],bite=[wx(cos(LOOKS)*2.95,sin(LOOKS)*2.95),wz(cos(LOOKS)*2.95,sin(LOOKS)*2.95)];
 const hold=K.guest({id:'hand',sp:'HONKOLITH',lv:[11,13],at:[wx(...HOLD),wz(...HOLD)],yaw:holdYaw,stays:1,act:(w,dt)=>{w.post.yaw=S.ring&&!S.ring.done||S.mode==='hold'||S.mode==='fall'?yawOf(B1.x-HOLD[0],B1.z-HOLD[1]):S.mode==='down'&&S.ring&&K.d>20?yawOf(B2.x-HOLD[0],B2.z-HOLD[1]):holdYaw;if((w.rt=(w.rt===undefined?1:w.rt)-dt)<0){w.rt=5+R()*4;if(S.mode!=='down'||S.ring&&S.ring.done){w.model.play('raise');if(w.d<15&&!w.told&&S.mode==='stand'){w.told=1;K.say(w,'STOP',{name:'?'})}}}}});
 const beaver=K.guest({id:'beaver',sp:'DANGIT',lv:[10,12],at:home,yaw:yawOf(-3,-20),stays:1,born(w){const b=new THREE.Mesh(brick(),bricks.material);b.scale.setScalar(.9);b.position.set(.1,w.height*.42,-w.height*.52);b.rotation.set(.2,.35,.1);w.model.root.add(b);w.brick=b},act:()=>{}});
 /* a brick at a time, while somebody is watching and nobody is looking */
 function gnaw(dt){K.mind(hold.live[0],2);const w=beaver.live[0];if(!w)return;if(w.brick&&!able(w)&&w.state!=='alert'){w.brick.removeFromParent();w.brick=null}if(!able(w)){dg.st='idle';dg.t=5;return}K.mind(w,1.4);dg.t-=dt;const go=p=>{w.post.x=p[0];w.post.z=p[1];w.act='walk';w.goal&&w.goal.set(p[0],0,p[1]);w.t=8},there=()=>hypot(w.pos.x-w.post.x,w.pos.z-w.post.z)<.9;
  if(dg.st==='idle'){if(dg.t<0){if(chair.on&&S.mode==='stand'){dg.st='go';dg.t=7;go(bite)}else{dg.t=4+R()*5;if(K.d<18&&S.mode==='stand'){K.snd('bird1',w.pos,{vol:.7,rate:.6});K.fx('number',V(w.pos.x,w.pos.y+w.height+.3,w.pos.z),R()<.5?'\u266a':'\u266b','#fff3c0');w.yawTo=w.post.yaw}}}}
  else if(dg.st==='go'){if(there()){dg.st='bite';dg.t=.55;w.model.play('attack');w.yaw=w.yawTo=atan2(X-w.pos.x,Z-w.pos.z)}else if(dg.t<0){dg.st='back';dg.t=4;go(home)}}
  else if(dg.st==='bite'){if(dg.t<0){hit(1,{y:1});dg.st='back';dg.t=5;if(S.mode==='stand')go(home)}}
  else if(dg.st==='back'){if(there()||dg.t<0){dg.st='idle';dg.t=1.3;w.post.yaw=yawOf(-3,-20);K.snd('bird1',w.pos,{vol:.7,rate:.6});K.fx('number',V(w.pos.x,w.pos.y+w.height+.3,w.pos.z),'\u266a','#fff3c0')}}
  else if(S.mode==='stand'||S.mode==='down'&&S.t>9){dg.st='back';dg.t=9;go(home)}}
 /* ---- the morning after. Not while anybody looks ---- */
 const lookv=V(),seen=()=>{const c=G.camera;c.getWorldDirection(lookv);for(const[a,y]of[[0,4],[12,5],[tipA,2],[2,24]]){at(a,y,0,v).sub(c.position);const d=v.length();if(d<3||v.dot(lookv)/d>.35)return true}return false};
 function rise(dt){const m=K.mem();if(S.mode!=='down'||m.m===undefined||S.t<12||morn()<=m.m)return;const Q=G.player.pos,a=la(Q.x,Q.z),b=lb(Q.x,Q.z);if(a>-4&&a<tipA+6&&abs(b)<4.5||K.d<150&&seen())return;stand();if(K.d<45){K.snd('clack',at(0,1,0),{vol:.8});K.snd('land',at(0,1,0),{vol:.4});fresh=1}}
 function stand(){const m=K.mem();delete m.m;m.h=0;m.b=S.b=min(5,(m.b|0)+1);S.mode='stand';S.h=0;S.th=S.om=0;S.ring=null;S.wob=0;for(const b of L)b.on=false;solid();count();S.dirty=1;rubble(0);fresh=1}
 function reset(){const m=K.mem();S.b=clamp(m.b|0,0,5);S.h=clamp(+m.h||0,0,2.9);S.wob=0;S.om=0;S.lock=0;timers.length=0;cam=null;crew.length=0;fresh=0;for(const b of L){b.on=false;b.t=b.T=1}if(typeof m.m==='number'){S.mode='down';S.t=99;S.th=TF;S.ring=ringDown();for(const b of L)b.on=true}else{S.mode='stand';S.ring=null;S.th=0;L.slice(0,12).forEach((b,i)=>{b.on=i<S.h*4})}S.digit=-1;count();solid();S.dirty=1;rubble(0);pose()}
 for(let i=0;i<5;i++)P.tag('band'+i,c=>c.set(BANDS[i]));reset0();
 function reset0(){S.mode='stand';solid();pose();rubble(0)}
 K.fresh(reset);const far=K.far(null,{see:225,cast:75,sink:4,also:[root]});
 return{x:X,z:Z,r:16,S,P,far,hit,chair,crew,hold,beaver,bricks,L,stand,wx,wz,at,la,lb,tipA,buttTop,endTop,TF,crash,update(dt,d){dt=min(dt,.05);S.lock-=dt;
  for(let i=timers.length-1;i>=0;i--)if((timers[i][0]-=dt)<=0){const f=timers[i][1];timers.splice(i,1);f()}
  if(d>150&&S.mode==='stand'&&!S.dirty){return}
  S.t+=dt;if((S.ct=(S.ct||0)-dt)<0){S.ct=1;count();rise(dt)}
  if(d<70){ram();gnaw(dt);sitters(dt);watch(dt);lean_()}
  if(S.mode==='stand'){if(S.wob>.0015){S.ph+=dt*(7.5-S.h);S.wob*=Math.exp(-dt*(.9-.15*S.h));S.dirty=1}else if(d<45&&(S.ck=(S.ck||4)-dt)<0){S.ck=5+R()*7;S.wob=.012+.012*S.h;K.snd('tree_fall',at(0,8,0),{vol:.12+.06*S.h,rate:.45})}
   /* he looks round, and there it is */if(fresh&&d<60&&G.sky.hour>5&&seen()&&!K.busy()){fresh=0;const m=K.mem();if(m.s===1&&K.say('WILL','...Who keeps DOING that?',{t:2.6,far:99}))m.s=2}}
  else if(S.mode==='hold'){/* it thinks about it. One brick */S.dirty=1;S.wob=damp(S.wob,.02,1.5,dt);S.ph+=dt*3;if(!S.one&&S.t>1.5){S.one=1;const b=L[3];fly(b,1.5,STUMP+.5,-1.6);b.up=.5;b.t=-.01;K.snd('clack',at(1,STUMP,0),{rate:.8})}if(S.t>2.35){S.one=0;drop()}}
  else if(S.mode==='fall'){S.om+=1.02*sin(S.th)*dt;S.th+=S.om*dt;S.dirty=1;if(R()<dt*26){const k=R()*2.5;K.fx('burst','dust',at(k,STUMP+R(),(R()-.5)*3),{n:3,size:1.5})}if(S.th>.55&&!S.cr){S.cr=1;K.snd('rock_break',at(0,STUMP,0),{vol:.8,rate:.55})}if(S.th>=TF){S.cr=0;crash()}}
  else if(S.t<2.2||S.ring&&!S.ring.done)S.dirty=1;
  ring(dt);if(S.dirty){S.dirty=0;pose()}rubble(flying||S.mode!=='down'||S.t<4?dt:0)}}};
