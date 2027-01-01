/* THE TUB. Get in at the top, lean, hop, spin, and try to hit your own back gate. Miss it and the wall goes BONG and you go over it without the tub.
   mode: idle · perch (it teeters on the edge) · run · crash (he is in the air, the tub rolls round on its rim) · haul (Louie pulls it back up).
   The tub is moved here, by hand: a speed v along a heading dir, a height with its own fall, and a spin that is only for show. The kit's seat (K.sit) carries Will, so a blow, a fight or a journey gets him out.
   Two tubs are drawn: the one that rides (or waits at the top) and the one that was left where it stopped. That one is in the save: mem.tub [x,z,yaw]. */
import {THREE,MAT,clamp,damp,lerp,angDiff,dist2} from '../core/kit.js';import {tub,TUB} from './place-hill-geo.js';
const {sin,cos,abs,max,min,atan2,hypot,PI,sqrt}=Math,RND=Math.random,Y=new THREE.Vector3(0,1,0);
export const GATE=[0,-83.5],HOME=[0,-40],RING=43.5;const GR=17,RAD=.64;
export function createRide(G,W,K,hill){
 const V=()=>new THREE.Vector3(),H=(x,z)=>W.heightAt(x,z),[LX,LZ]=hill.launch,LY=()=>W.groundAt(LX,LZ,1e3),im=new THREE.InstancedMesh(tub(),K.thin(MAT),2);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.name='tub';G.scene.add(im);
 const R={mode:'idle',x:LX,y:0,z:LZ,v:0,vy:0,dir:0,spin:0,w:0,yaw:0,air:false,t:0,st:0,sq:0,sv:0,up:V().copy(Y),lean:0,still:0,bumpT:1,twirl:0,slow:0,through:0,cut:0,coy:0,hits:0,twT:0},q=new THREE.Quaternion(),q2=new THREE.Quaternion(),M=new THREE.Matrix4(),c=V(),v=V(),v2=V(),n=V(),one=V().set(1,1,1),ZERO=new THREE.Matrix4().makeScale(0,0,0),E=new THREE.Euler();
 let left=null,unsolid=null,seat=null,pend='',crew=[],loose=[],race=[],fly=null,path=null,sndT=0,topped=1,lineT=0,said=0,rope=null,louT=0,louOn=0,dc=0,cy=0;
 const P=()=>G.player,snd=(a,b,o)=>K.snd(a,b||[R.x,R.z,R.y+.4],o),fx=(...a)=>K.fx(...a),at=(dx,dy,dz)=>v2.set(R.x+dx,R.y+dy,R.z+dz),home=(x,z)=>hypot(x-HOME[0],z-HOME[1]);

 /* ---- where he may stand when he gets out ---- */
 const dry=(x,z)=>{const w=W.waterAt(x,z);return w===null||w<H(x,z)-.05};
 function spot(x,z,r0=1.3,side=null){const inn=side===null?null:side;for(let r=r0;r<9;r+=.5)for(let i=0;i<12;i++){const a=R.dir+.9+i*2.62,X=x+sin(a)*r,Z=z+cos(a)*r;if(W.free(X,Z,.42)&&dry(X,Z)&&abs(H(X,Z)-H(x,z))<1.6&&(inn===null||home(X,Z)<RING-1===inn))return[X,Z,H(X,Z)]}return[x,z,H(x,z)]}

 /* ---- the tub that was left behind ---- */
 function put(t){if(unsolid){unsolid();unsolid=null}left=t;const m=K.mem();if(t){t.y=W.heightAt(t.x,t.z);unsolid=K.solid({x:t.x,z:t.z,r:.74,top:t.y+TUB.h});t.way=!!wayUp(t);m.tub=[+t.x.toFixed(2),+t.z.toFixed(2),+t.yaw.toFixed(2)]}else delete m.tub}
 /* the way back up: through the gate if it is in the yard, round the boards, and on from behind. null when somebody has built in the way */
 function wayUp(t){const L=[[t.x,t.z]];if(home(t.x,t.z)<RING)L.push([0,-77.5],[0,-88]);else if(t.z>-90)L.push([t.x*.8,t.z-4]);if(t.z>-112)L.push([1.2,-112]);if(t.z>-136)L.push([-.6,-134]);if(t.z>-155)L.push([1.6,-153]);L.push([3.9,-164.5],[3.5,-170.2],[LX+.2,-171.6],[LX,LZ]);
  const cv=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'),l=cv.getLength();for(let i=1;i<l-9;i+=.8){cv.getPointAt(i/l,v);if(hypot(v.x-t.x,v.z-t.z)>1.7&&!W.free(v.x,v.z,.5)&&W.groundAt(v.x,v.z,1e3)-H(v.x,v.z)<.02)return null}return{cv,l,s:0,v:0}}

 /* ---- the seat ---- */
 seat=K.sit({at:()=>[R.x,R.z,R.y+.1,R.yaw],h:.34,use:()=>[LX,LZ,LY()],label:'GET IN',pri:.9,r:3,cam:null,stay:1,when:()=>R.mode==='idle',out:()=>spot(R.x,R.z),
  keys:{jump:hop,dodge(){twirl()},act(){},throw(){},bond(){},whistle(){snd('whistle')},sneak(){}},on(){pend==='haul'?0:begin();pend=''},off(why){if(why==='crash'||why==='done')return;stop(why)}});
 K.use({pos:()=>left?[left.x,left.z,left.y]:null,r:2.3,label:'AGAIN',pri:.6,when:()=>R.mode==='idle'&&!!left&&!!left.way,fn(){const p=wayUp(left);p?haul(p):left.way=false}});
 const face=n=>{const m=P().model;m.setExpression&&m.setExpression(n)};

 function begin(){R.mode='perch';R.t=0;R.x=LX;R.z=LZ;R.y=LY();R.v=R.vy=0;R.dir=R.yaw=R.spin=R.w=R.st=R.lean=0;R.air=false;R.up.copy(Y);R.through=R.cut=R.hits=R.hopped=0;R.bumpT=.8;R.still=0;topped=1;put(null);hill.set();view(1);face('surprised');board();runners();snd('hit_metal',null,{vol:.35,rate:.8})}
 /* six want in, three fit */
 const SLOT=[[.4,.5,.3],[-.42,.5,.22],[.02,.5,-.52]];
 function board(){const L=K.lend(6);L.forEach((h,i)=>{h.own=1;h.k=0;h.w=.12+i*.13;h.i=i;h.x0=h.pos.x;h.y0=h.pos.y;h.z0=h.pos.z;h.st=i<3?'in':'no';h.cheer=.4+RND();h.b=0;h.bv=0;crew.push(h)})}
 function haul(p){const t=left;R.x=t.x;R.z=t.z;R.y=t.y;R.yaw=R.dir=t.yaw;R.spin=R.w=R.v=0;R.up.copy(Y);R.air=false;pend='haul';put(null);if(!seat.sit()){pend='';put(t);return}
  R.mode='haul';R.t=0;path=p;topped=0;hill.set();view(1);face('happy');board();for(const h of crew)if(h.st==='no')h.st='push';runners();const D=lou();if(D&&dist2(D.pos,R)<70){louOn=1;louT=0;K.snd('whistle')}}

 /* ---- Louie ---- */
 const lou=()=>{const l=G.town&&G.town.louie;return l&&l.model&&l.go?l:null};
 function louie(dt){const l=lou();if(!l)return;const d=dist2(l.pos,R);if(R.mode==='haul'){if(!louOn)return;const s=min(1,(path.s+3.5)/path.l);path.cv.getPointAt(s,v);l.go(v.x,v.z,{run:clamp(d*3+R.v*1.05,6,19),t:1});}
  else if(R.mode==='run'){if(d>38)return;louOn=1;const s=R.x>1?-1:1,f=.35+R.v*.09;l.go(R.x+s*2.35+sin(R.dir)*(f*2.2),R.z+cos(R.dir)*(f*2.2),{run:clamp(R.v*1.06+(d>4?3:.6),4,18),t:1,act:'sit'});if((louT-=dt)<=0){louT=.7+RND()*.9;K.snd('woof',l.pos,{vol:.7,rate:1.05+RND()*.2})}}}

 /* ---- the two nuts: shut, and off they go. They win ---- */
 function runners(){race=[];const g=hill.nuts;if(!g)return;for(const w of g.live)if(w&&!w.gone&&w.state==='roam'&&dist2(w.pos,{x:LX,z:LZ})<16||R.mode==='haul'&&w&&!w.gone&&w.state==='roam'&&dist2(w.pos,R)<30)race.push({w,s:race.length?1:-1,a:0,h:0,x:w.pos.x,z:w.pos.z,v:0,on:0,wait:.25+race.length*.2,top:w.gi})}
 function nuts(dt){for(let i=race.length-1;i>=0;i--){const r=race[i],w=r.w;if(w.gone||w.state!=='roam'){free(r);race.splice(i,1);continue}w.awareness=0;w.sign=null;w.post=null;w.act='post';w.t=9;w.speed=0;w.free=true;w.vh=0;
   if((r.wait-=dt)>0)continue;if(!r.on){r.on=1;w.model.play('curl');K.snd('clack',w.pos,{vol:.8});w.shutT=1}w.shutT=.5;
   let tx,tz,done;if(R.mode==='haul'||topped===0){const p=hill.posts[r.top];if(path&&path.s<path.l-14){tx=R.x+r.s*2.7;tz=R.z+3}else{tx=p[0];tz=p[1]}done=hypot(p[0]-r.x,p[1]-r.z)<.35}else{const k=clamp((r.z+118)/26,0,1),L=R.mode==='run'?-1.2+min(1,R.t/4.5)*7.5:9;tz=min(-86.9,max(r.z+.6,R.z+L));tx=lerp(clamp(R.x,-7,7)+r.s*2.1,r.s*2.75,R.mode==='run'?k:1);done=r.z>-87.4&&abs(r.x-r.s*2.75)<.5}
   const dx=tx-r.x,dz=tz-r.z,d=hypot(dx,dz)||1,want=min(R.mode==='perch'?2:19,d*2.6);r.v=damp(r.v,want,3.4,dt);const m=min(d,r.v*dt),ox=r.x,oz=r.z;r.x+=dx/d*m;r.z+=dz/d*m;v.set(r.x,H(r.x,r.z),r.z);W.collide(v,.34);r.x=v.x;r.z=v.z;const step=hypot(r.x-ox,r.z-oz);
   r.a+=step/(w.height*.42);r.h+=dt*(5+r.v*.5);w.pos.set(r.x,H(r.x,r.z)+abs(sin(r.h))*min(.5,r.v*.035),r.z);if(step>.01)w.yaw=atan2(r.x-ox,r.z-oz);if(r.v>5&&RND()<dt*5)fx('burst','dust',w.pos,{n:2,size:.5});
   /* the whole nut turns over its own middle (wild.js has already put it down upright this frame) */
   const b=w.model.root,h=w.height*.42,f=-h*sin(r.a);b.rotation.order='YXZ';b.position.set(w.pos.x+sin(w.yaw)*f,w.pos.y+h-h*cos(r.a),w.pos.z+cos(w.yaw)*f);b.rotation.set(r.a,w.yaw,0);
   if(done){w.model.play('hopspin');K.snd('plink',w.pos);fx('burst','star',v.set(r.x,w.pos.y+1,r.z),{n:5,size:.6});const up=topped===0;free(r,up?null:[r.s*2.75,-86.9,PI-r.s*.35]);race.splice(i,1)}}}
 function free(r,p){const w=r.w;if(w.gone)return;const b=w.model.root;b.rotation.x=0;w.free=false;w.shutT=0;w.pos.y=H(w.pos.x,w.pos.z);if(w.state==='roam'){const t=p||hill.posts[r.top];w.post={x:t[0],z:t[1],yaw:t[2],act:'habit'};w.act='post';w.t=2;w.yawTo=t[2]}}
 /* nobody looks: they are at the top again */
 function reset(){const g=hill.nuts;if(!g||race.length||R.mode!=='idle')return;for(const w of g.live){const t=hill.posts[w.gi];if(!w.post||w.post.x===t[0]||w.state!=='roam'||w.d<26)continue;v.copy(w.pos).project(G.camera);if(v.z<1&&abs(v.x)<1.1&&abs(v.y)<1.1&&w.d<70)continue;if(dist2(P().pos,{x:t[0],z:t[1]})<30)continue;w.pos.set(t[0],H(t[0],t[1]),t[1]);w.post={x:t[0],z:t[1],yaw:t[2],act:'habit'};w.yaw=t[2];w.act='post';w.t=1}}

 /* ---- steering ---- */
 function hop(){if(R.mode!=='run')return;/* a lump that has just thrown him up a hand's breadth does not count as flying */if(!R.hopped&&(!R.air||R.coy>0||R.y-W.groundAt(R.x,R.z,R.y)<.5)){R.hopped=1;R.vy=max(R.vy,-R.v*.32)+5.5;R.air=true;R.coy=0;R.twirl=1;R.sq=-.16;snd('jump');snd('bounce',null,{vol:.5,rate:.8});for(const h of crew)h.bv=2.4;P().model.play('cheer')}else twirl()}
 function twirl(){if(R.mode!=='run'&&R.mode!=='perch'||R.twT>0)return;R.twT=.5;R.twirl=0;R.w+=(R.st>.1?-1:R.st<-.1?1:RND()<.5?1:-1)*13;snd('whoosh',null,{vol:.7});for(const h of crew)h.model.play('cheer')}

 function sim(dt){
  const I=G.input,sx=seat.on?clamp(I.move.x+I.look.x*2,-1,1):0;R.st=damp(R.st,sx,11,dt);R.coy-=dt;
  let s=sin(R.dir),k=cos(R.dir);const y1=W.groundAt(R.x+s*.5,R.z+k*.5,R.y+.15),y0=W.groundAt(R.x-s*.5,R.z-k*.5,R.y+.15),slope=clamp(y1-y0,-1.2,1.2),yard=home(R.x,R.z)<RING-.6;
  /* the hill pushes in the air as well: what it falls it gets back when it comes down */const down=R.air?clamp(H(R.x+s*.7,R.z+k*.7)-H(R.x-s*.7,R.z-k*.7),-1.2,1.2)/1.4:slope;if(R.air)R.v=max(0,R.v+(-down*8-.009*R.v*R.v)*dt);
  if(!R.air){const mu=yard?5.4:hypot(R.x,R.z+120)>92?7:.45;R.v=max(0,R.v+(-slope*10.6-mu-.0105*R.v*R.v-abs(R.st)*1)*dt);
   /* the hill pulls sideways as well, and turns it downhill when it is slow */
   const side=clamp(W.groundAt(R.x-k*.5,R.z+s*.5,R.y+.15)-W.groundAt(R.x+k*.5,R.z-s*.5,R.y+.15),-.8,.8);if(!yard)R.dir+=side*4.2/max(4,R.v)*dt*(R.v<2?2.5:1);
   if(R.v<1&&!yard){const gx=H(R.x+.6,R.z)-H(R.x-.6,R.z),gz=H(R.x,R.z+.6)-H(R.x,R.z-.6);if(hypot(gx,gz)>.16){R.dir+=angDiff(R.dir,atan2(-gx,-gz))*min(1,dt*5);R.v=max(R.v,.5)}}}
  R.dir-=R.st*(R.air?.75:1.5)*dt*clamp(R.v/5,.25,1);R.dir+=-R.dir*.12*dt;if(!yard)R.dir=clamp(R.dir,-1.7,1.7);
  /* the last stretch: whoever nearly has it gets a hand */
  if(R.z>-106&&R.z<-84.5&&abs(R.dir)<1){const px=R.x+Math.tan(R.dir)*(GATE[1]-R.z);if(abs(px)<2.5)R.dir+=angDiff(R.dir,atan2(-R.x,GATE[1]-R.z))*min(1,dt*(abs(R.st)>.4?.9:2.3))}
  s=sin(R.dir);k=cos(R.dir);const ox=R.x,oz=R.z;R.x+=s*R.v*dt;R.z+=k*R.v*dt;
  c.set(R.x,R.y,R.z);W.collide(c,RAD);let nx=c.x-R.x,nz=c.z-R.z;const l=hypot(nx,nz);if(l>.002){nx/=l;nz/=l;R.x=c.x;R.z=c.z;const vn=-(s*nx+k*nz)*R.v;if(vn>.4)knock(vn,nx,nz);if(R.mode!=='run')return}
  if(!dry(R.x,R.z)){R.x=ox;R.z=oz;R.dir+=PI;R.v*=.4;snd('splash')}
  /* up and down */
  const g=W.groundAt(R.x,R.z,R.y),gv=slope*R.v;if(!R.air){const ny=R.y+R.vy*dt-GR*.5*dt*dt;if(ny>g+.05&&R.v>3){R.air=true;R.y=ny;R.vy-=GR*dt;R.coy=.13;R.twirl=1;/* off the end of the boards: they are springy */if(ny-H(R.x,R.z)>.6){R.vy+=2.2;snd('bounce',null,{vol:.7});snd('whoosh');P().model.play('cheer');for(const h of crew){h.bv=2.2;h.model.play('cheer')}}}else{R.vy=clamp(damp(R.vy,(g-R.y)/dt,30,dt),-13,8);R.y=g}}
  else{R.vy-=GR*dt;R.y+=R.vy*dt;R.at=(R.at||0)+dt;if(R.y<=g&&R.vy<=gv+1){const hit=gv-R.vy;R.y=g;R.vy=gv;R.air=false;R.hopped=0;if(hit>1.2)thump(hit);R.at=0}}
  /* lumps in the grass */
  if(!R.air&&!yard&&R.v>6.5&&(R.bumpT-=dt)<=0){const calm=R.z>-101;R.bumpT=(calm?.7:.4)+RND()*.7;R.vy=max(R.vy,-R.v*.4)+(calm?1.3:1.7+RND()*1.5);R.air=true;R.w+=(RND()-.5)*(calm?1.5:5);snd('clack',null,{vol:.3,rate:.7+RND()*.4})}
  /* the spin */
  if(abs(R.w)<3.2&&(!R.air||abs(R.w)<1)){R.w+=(-angDiff(0,R.spin)*(R.mode==='run'&&R.v>2?16:0)-R.w*3.2)*dt}else R.w*=Math.exp(-(yard?.55:.75)*dt);R.spin+=R.w*dt;
  if(!R.through&&home(R.x,R.z)<RING){R.through=abs(R.x)<1.8?1:2;R.slow=.34;won(R.through)}
  hill.meet(R,c);
  R.still=R.v<.75&&!R.air?R.still+dt:0;if(R.still>.4||R.t>19)done()}

 function thump(h){R.sq=min(.34,h*.045);R.w+=(RND()-.5)*min(9,h*1.1);const k=min(1,h/9);snd('thud',null,{vol:.3+.5*k});snd('hit_metal',null,{vol:.15+.35*k,rate:.55+RND()*.15});fx('burst','dust',at(0,.1,0),{n:4+h|0});if(home(R.x,R.z)>RING)fx('burst','leaf',at(0,.2,0),{n:3+h*.5|0,size:.7});if(h>4)fx('shake',.1+.22*k);for(const q of crew)q.bv=max(q.bv,1.2+h*.32);if(R.at>.55)G.input.rumble(.5,.12)}
 /* it hits something hard */
 function knock(vn,nx,nz){const wall=abs(home(R.x,R.z)-RING)<2.1,gate=wall&&R.z<-81&&abs(R.x)<2.25;
  if(gate&&vn>1){/* caught the post: sparks, and in it goes, turning */R.x=clamp(R.x,-.62,.62);R.z=max(R.z,GATE[1]-.7);if(R.cut<=0){R.cut=1;R.w=(nx>0?1:-1)*15;R.v*=.82;R.dir=angDiff(0,R.dir)*.2;snd('clang');snd('hit_metal',null,{vol:.8,rate:.7});fx('burst','spark',at(-nx*.6,.5,0),{n:22,size:1.1});fx('shake',.4);G.input.rumble(.8,.2)}return}
  const h=hill.house,hut=h&&hypot(R.x-h.x,R.z-h.z)<2.6;if(hut)h.hit(vn,R.x<h.x?1:-1);
  if(wall&&!R.through&&vn>4)return crash(nx,nz,vn);
  if(vn<1.3){const s=sin(R.dir),k=cos(R.dir),d=s*nx+k*nz;R.dir=atan2(s-nx*d,k-nz*d);return}
  /* anything else: off it like a ball in a machine */
  const s=sin(R.dir)*R.v,k=cos(R.dir)*R.v,d=s*nx+k*nz,a=s-1.45*d*nx,b=k-1.45*d*nz;R.dir=atan2(a,b);R.v=hypot(a,b)*.86;R.w+=(nx*cos(R.dir)-nz*sin(R.dir)>0?1:-1)*(5+vn*.8);R.vy=max(R.vy,0)+1.6+vn*.12;R.air=true;R.hits++;const e=min(1,vn/10);snd('clang',null,{vol:.4+.6*e,rate:.8+RND()*.25});fx('burst','spark',at(-nx*.6,.45,-nz*.6),{n:6+e*12|0});fx('burst','star',at(-nx*.6,.8,-nz*.6),{n:3+e*4|0,size:.8});fx('shake',.12+.3*e);if(!hut&&home(R.x,R.z)>RING+2)fx('burst','leaf',at(-nx*1.3,2.8,-nz*1.3),{n:14,size:1.2});G.input.rumble(.3+.5*e,.15);face('pain');R.ouch=.7;for(const q of crew)q.bv=3}
 function won(k){snd('whoosh');snd('sprout_happy');for(const s of[-1,1])fx('burst','petal',at(s*2,1.9,.6),{n:16,size:1.2});if(k===1&&!R.cut)fx('burst','star',at(0,1.6,.8),{n:18});for(const h of crew)h.model.play('cheer');P().model.play('cheer');face('joy');G.input.rumble(.3,.25)}

 /* ---- BONG ---- */
 function crash(nx,nz,vn){const p=P(),inn=home(R.x-nx*3,R.z-nz*3)<RING;R.mode='crash';R.ct=0;R.cx=nx;R.cz=nz;R.slow=.22;snd('sigil',null,{vol:.5,rate:.42});snd('hit_metal',null,{vol:1,rate:.38});snd('clang',null,{vol:1,rate:.6});snd('thud');fx('shake',.7);fx('ring',at(-nx*.7,.5,-nz*.7),{color:'#ffffff',r:3.4,t:.5});fx('burst','rock',at(-nx*.7,.5,-nz*.7),{n:14});fx('burst','star',at(0,1.2,0),{n:16,size:1.2});G.input.rumble(1,.35);
  R.v=0;R.vy=3.2;R.air=true;R.w=RND()<.5?14:-14;R.x+=nx*.5;R.z+=nz*.5;
  if(seat.on){/* over the wall. Right behind it nothing may ever be built, so there is always a place to land */const a=atan2(R.x-HOME[0]-nx*0,R.z-HOME[1]);let L=null;if(inn)for(const rr of[39,41.5])for(let i=0;i<14&&!L;i++){const b=a+(i+1>>1)*(i&1?1:-1)*.03,X=HOME[0]+sin(b)*rr,Z=HOME[1]+cos(b)*rr;if(W.free(X,Z,rr<40?1.6:.4)&&dry(X,Z))L=[X,Z,H(X,Z)]}if(!L)L=spot(R.x+nx*3,R.z+nz*3,.1,false);
   seat.stand('crash');p.frozen=true;fly={x:R.x,y:R.y+.2,z:R.z,L,t:0,d:.98,h:2.5,a:0,yaw:atan2(L[0]-R.x,L[1]-R.z),st:'up',lie:0};p.yaw=fly.yaw;p.model.play(null);face('surprised');snd('whoosh')}
  for(const h of crew){h.st='fly';h.vx=-nx*(3+RND()*4)+(RND()-.5)*5;h.vz=-nz*(3+RND()*4)+(RND()-.5)*5;h.vy=6+RND()*3.5;h.model.play('cheer')}loose=crew;crew=[]}
 function air(dt){const p=P(),f=fly;if(!p||p.dead||G.mode==='title'){fly=null;return}const m=p.model.root;p.vel.set(0,0,0);p.invuln=max(p.invuln,.5);
  if(f.st==='up'){f.t+=dt;const k=min(1,f.t/f.d);p.pos.set(lerp(f.x,f.L[0],k),lerp(f.y,f.L[2],k)+4*f.h*k*(1-k),lerp(f.z,f.L[1],k));f.a=k*PI*2*1.24;if(k>=1){f.st='down';f.t=0;f.a=PI*.5;p.pos.y=f.L[2];p.teleport(f.L[0],f.L[1],f.yaw);snd('thud',f.L.slice(0,2));snd('bounce',f.L.slice(0,2),{rate:.7});fx('burst','dust',p.pos,{n:14});fx('burst','petal',p.pos,{n:14});fx('shake',.3);face('pain');G.input.rumble(.6,.2);const l=lou();if(l&&dist2(l.pos,p.pos)<30)l.go(f.L[0]+.9,f.L[1]-.3,{run:8,t:3,act:'sit',face:p.pos})}}
  else{f.t+=dt;p.pos.set(f.L[0],f.L[2],f.L[1]);/* flat on his face for a moment. Then the seat goes up first */f.a=f.t<.95?PI*.5-.06*sin(min(1,f.t/.2)*PI):PI*.5*(1-min(1,(f.t-.95)/.45));if(f.t>=1.4){fly=null;m.rotation.set(0,p.yaw,0);p.frozen=false;p.model.play('hurt');face(null);view(0);after();return}}
  m.position.copy(p.pos);const h=f.st==='up'?.85*min(1,f.t*6):.85,fw=-h*sin(f.a);if(f.st==='up')m.position.y+=h-h*cos(f.a),m.position.x+=sin(f.yaw)*fw,m.position.z+=cos(f.yaw)*fw;else m.position.y+=.16*sin(f.a);m.rotation.order='YXZ';m.rotation.set(f.a,f.yaw,0)}
 function roll(dt){/* like a coin on a bar: round on its rim, faster and flatter, and then it is quiet */R.ct+=dt;const t=R.ct,g=H(R.x,R.z);if(R.air){R.vy-=GR*dt;R.y+=R.vy*dt;const X=R.x+R.cx*2.1*dt,Z=R.z+R.cz*2.1*dt;c.set(X,R.y,Z);W.collide(c,RAD);R.x=c.x;R.z=c.z;if(R.y<=g){R.y=g;R.air=false;snd('clang',null,{vol:.8,rate:.8})}}else R.y=damp(R.y,g,20,dt);
  const k=max(0,1-t/2.7),tl=.62*k*k+.02*k;R.ph=(R.ph||0)+dt*(7+16*(1-k));v.set(sin(R.ph)*tl,1,cos(R.ph)*tl).normalize();W.normalAt(R.x,R.z,n);R.up.copy(v).add(n).sub(Y).normalize();R.w*=Math.exp(-1.2*dt);R.spin+=R.w*dt;if((sndT-=dt)<=0&&k>.05&&!R.air){sndT=.24*k+.05;snd('hit_metal',null,{vol:.12+.4*k,rate:.9+.5*(1-k)})}
  if(t>2.8&&!fly){rest()}}

 /* ---- it is over ---- */
 function rest(){R.mode='idle';R.up.copy(Y);put({x:R.x,z:R.z,yaw:angDiff(0,R.yaw)});topped=1;R.y=LY()}
 function done(){const w=R.through;R.mode='idle';const t={x:R.x,z:R.z,yaw:angDiff(0,R.dir+R.spin)};put(t);snd('hit_metal',[t.x,t.z],{vol:.3,rate:.9});for(const h of crew.slice())land(h);crew=[];view(0);face(null);if(seat.on)seat.stand('you');topped=1;if(w){P().model.play('cheer');after()}const l=lou();if(l&&louOn&&home(R.x,R.z)<RING&&l.zoom)l.zoom();louOn=0;R.y=LY()}
 function after(){const m=K.mem();if(m.l||home(R.x,R.z)>RING+4)return;lineT=1.1}
 function land(h){if(h.gone)return;const a=RND()*6.28;for(let i=0;i<8;i++){const x=h.pos.x+sin(a+i)*.7,z=h.pos.z+cos(a+i)*.7;if(W.free(x,z,.15)){h.pos.set(x,H(x,z),z);break}}K.home(h)}
 /* cut short: a blow, a fight, a journey */
 function stop(why){const was=R.mode;R.why=why;if(was==='idle')return;for(const h of crew.concat(loose))K.home(h);crew=[];loose=[];for(const r of race)free(r);race=[];const y=home(R.x,R.z);if(why==='reset'){R.mode='idle';return}R.mode='idle';if(was!=='perch'&&abs(y-RING)>1.4&&W.free(R.x,R.z,.6)&&dry(R.x,R.z))put({x:R.x,z:R.z,yaw:angDiff(0,R.yaw)});louOn=0;topped=1;face(null);view(0);if(fly){fly=null;P().frozen=false}}
 /* nothing else is offered to a man in a tub */
 K.ready(()=>{G.interact.add({pos:()=>P().pos,r:99,pri:99,label:()=>R.mode==='haul'?'HOP OUT':R.mode==='crash'?'OW':'SPIN',when:()=>R.mode!=='idle'&&(R.mode!=='crash'||!!fly),fn(){if(R.mode==='haul'){if(R.t>.7)seat.stand('you')}else twirl()}});for(const e of['travel','slept','faint','battleStart'])G.on(e,()=>{if(fly||R.mode==='crash')stop(e)})});
 K.fresh(()=>{fly=null;crew=[];loose=[];race=[];R.mode='idle';topped=1;vw.on=0;vw.e=1;const t=K.mem().tub;if(unsolid){unsolid();unsolid=null}left=null;if(Array.isArray(t)&&t.every(isFinite)&&t.length===3)put({x:t[0],z:t[1],yaw:t[2]});lineT=0});

 /* ---- every frame ---- */
 function update(dt,d){const p=P();if(R.slow>0){R.slow-=dt;dt*=.3}R.t+=dt;R.twT-=dt;
  if(d<200||R.mode!=='idle'){if(R.mode==='perch'){/* it teeters. Everybody looks down */const k=min(1,R.t/1.15),a=.05+.2*k*k+.09*sin(R.t*8.5)*(1-k*.6);R.up.set(0,cos(a),sin(a));R.y=LY();R.z=LZ+k*.34;if(R.t>1.15){R.mode='run';R.t=0;R.v=4.6;R.vy=.8;R.air=true;R.at=0;snd('whoosh');snd('sprout_happy');p.model.play('cheer');face('joy')}else if((sndT-=dt)<=0){sndT=.28;snd('step_wood',null,{vol:.7,rate:.6+R.t*.3})}}
   else if(R.mode==='run'){for(let i=0,m=dt>1/45?2:1;i<m&&R.mode==='run';i++)sim(dt/m);tilt(dt);noise(dt);if((R.ouch=(R.ouch||0)-dt)<0&&R.ouch>-dt*1.5)face('joy')}
   else if(R.mode==='haul')tow(dt);else if(R.mode==='crash')roll(dt)}
  if(R.mode==='run'||R.mode==='perch')R.yaw=R.dir+R.spin;else if(R.mode==='crash')R.yaw=R.spin;
  R.sv+=(-R.sq*190-R.sv*15)*dt;R.sq+=R.sv*dt;
  if(R.mode!=='idle'){if(seat.on)p.invuln=max(p.invuln,.3);louie(dt);riders(dt)}if(loose.length)tossed(dt);if(race.length)nuts(dt);else if((R.look=(R.look||0)-dt)<0){R.look=1;reset();if(left&&d<130&&R.mode==='idle'&&unsolid){unsolid();const ok=W.free(left.x,left.z,.35);unsolid=null;put(ok?left:null)}}
  draw(p);if(fly)air(dt);ropeOn();camera(dt);
  if(lineT>0&&(lineT-=dt)<=0){/* once in a life */const m=K.mem();if(G.town&&G.town.npcs.MARCUS&&K.say('MARCUS','Bro. I WASH in that.',{far:26}))m.l=1}}
 function tilt(dt){const e=.45,y=R.y+.2,dx=clamp(W.groundAt(R.x+e,R.z,y)-W.groundAt(R.x-e,R.z,y),-.9,.9)/(2*e),dz=clamp(W.groundAt(R.x,R.z+e,y)-W.groundAt(R.x,R.z-e,y),-.9,.9)/(2*e);if(R.air)n.set(-sin(R.dir)*clamp(R.vy*.035,-.35,.3),1,-cos(R.dir)*clamp(R.vy*.035,-.35,.3)).normalize();else n.set(-dx,1,-dz).normalize();
  /* it leans into the turn and rattles */const s=-R.st*.3*min(1,R.v/8),j=R.air?0:min(1,R.v/14)*.05;n.x+=-cos(R.dir)*-s+(RND()-.5)*j*2;n.z+=sin(R.dir)*-s+(RND()-.5)*j*2;n.normalize();R.up.lerp(n,1-Math.exp(-(R.air?5:13)*dt)).normalize()}
 function noise(dt){G.flora.bend&&G.flora.bend(v.set(R.x,R.y,R.z),1.4);if(R.air||R.v<1.5)return;if((sndT-=dt)<=0){const k=min(1,R.v/14),y=home(R.x,R.z)<RING;sndT=.17-.07*k;snd(y?'hit_metal':'rustle',null,{vol:y?.14+.2*k:.3+.5*k,rate:y?.5+.4*k:.8+.7*k});fx('burst',y?'spark':'leaf',at(-sin(R.dir)*.6,.12,-cos(R.dir)*.6),{n:y?3:2+k*3|0,size:y?.6:.75});if(k>.5)fx('burst','dust',at(-sin(R.dir)*.7,.1,-cos(R.dir)*.7),{n:2,size:.7})}}
 function tow(dt){const a=path,l=lou(),wait=louOn&&l&&R.t<2.6&&dist2(l.pos,R)>3.6&&a.s<.1;if(!wait)a.v=damp(a.v,17*clamp((a.l-a.s)/10,.16,1),a.s<4?1.1:2.2,dt);a.s=min(a.l,a.s+a.v*dt);a.cv.getPointAt(a.s/a.l,v);const X=v.x,Z=v.z,g=W.groundAt(X,Z,max(R.y,H(X,Z))+.6);R.x=X;R.z=Z;R.y=damp(R.y,g,22,dt);if(R.y<g-.25)R.y=g;R.v=a.v;R.yaw+=angDiff(R.yaw,0)*min(1,dt*3.2);R.dir=0;W.normalAt(X,Z,n);if(g>H(X,Z)+.1)n.copy(Y);n.x+=sin(R.t*9)*.04*min(1,a.v/6);n.normalize();R.up.lerp(n,min(1,dt*9)).normalize();
  if((sndT-=dt)<=0&&a.v>1){sndT=.2;snd('rustle',null,{vol:.4,rate:.8});fx('burst','dust',at(0,.1,.6),{n:2,size:.6})}if(a.s>=a.l-.05){for(const h of crew)if(h.st==='push'){land(h)}crew=crew.filter(h=>!h.gone);R.mode='perch';R.t=.1;R.x=LX;R.z=LZ;R.y=LY();R.dir=R.yaw=R.spin=R.w=0;R.v=R.vy=0;R.through=R.cut=R.hits=R.still=0;R.bumpT=.8;R.hopped=0;louOn=0;topped=1;for(const r of race){const p=hill.posts[r.top];r.x=p[0];r.z=p[1];r.w.pos.set(p[0],H(p[0],p[1]),p[1])}race=[];runners();const l=lou();if(l)l.stop();face('surprised')}}

 /* ---- the sprouts ---- */
 function seatAt(i,out){const s=SLOT[i];return out.set(s[0],s[1],s[2]).applyQuaternion(q).add(v.set(R.x,R.y,R.z))}
 function riders(dt){turn();for(let i=crew.length-1;i>=0;i--){const h=crew[i],r=h.model.root;if(h.gone){crew.splice(i,1);continue}h.t=(h.t||0)+dt;
   if(h.st==='push'){const s=(h.i-4)*.55,x=R.x+s,z=R.z+1.15;h.pos.x=damp(h.pos.x,x,8,dt);h.pos.z=damp(h.pos.z,z,8,dt);h.pos.y=H(h.pos.x,h.pos.z)+abs(sin(h.t*13+h.i))*.12;r.position.copy(h.pos);r.rotation.set(.25,PI,0);move(h,4,dt);continue}
   if(h.w>0){h.w-=dt;r.position.copy(h.pos);move(h,0,dt);continue}
   if(h.k<1){const o=h.k;h.k=min(1,h.k+dt/(h.st==='no'?.42:.5));const k=h.k;if(h.st==='no')v2.set(LX+(h.i-4)*.5,LY()+.62,R.z-.75);else seatAt(h.i,v2);r.position.set(lerp(h.x0,v2.x,k),lerp(h.y0,v2.y,k)+sin(k*PI)*1.1,lerp(h.z0,v2.z,k));h.pos.copy(r.position);r.rotation.set(0,atan2(v2.x-h.x0,v2.z-h.z0),0);move(h,0,dt,1);if(k>=1){snd(h.st==='no'?'bounce':'land',null,{vol:.4,rate:1.3});if(h.st==='no'){/* full */h.st='fly';h.vx=(h.i-4)*1.6+(RND()-.5);h.vz=-2.6-RND();h.vy=3.6;crew.splice(i,1);loose.push(h)}else{R.sq=.1;h.model.play('cheer')}}continue}
   h.bv-=14*dt;h.b+=h.bv*dt;if(h.b<0){h.b=0;h.bv=h.bv<-1.4?-h.bv*.35:0}seatAt(h.i,v2);r.position.copy(v2);r.position.y+=h.b;h.pos.copy(r.position);r.quaternion.copy(q);if((h.cheer-=dt)<=0){h.cheer=.7+RND()*1.2;if(R.mode!=='haul'||RND()<.4)h.model.play('cheer')}move(h,0,dt,R.air||h.b>.05)}}
 function tossed(dt){for(let i=loose.length-1;i>=0;i--){const h=loose[i],r=h.model.root;if(h.gone){loose.splice(i,1);continue}h.lt=(h.lt||0)+dt;if(h.st==='fly'){h.vy-=14*dt;v.set(h.pos.x+h.vx*dt,h.pos.y+h.vy*dt,h.pos.z+h.vz*dt);W.collide(v,.16);h.pos.copy(v);h.ra=(h.ra||0)-dt*8;const g=W.groundAt(h.pos.x,h.pos.z,h.pos.y);if(h.pos.y<=g&&h.vy<0){h.pos.y=g;h.st='flat';h.ft=.55+RND()*.5;snd('bounce',[h.pos.x,h.pos.z],{vol:.4,rate:1.4});fx('burst','puff',h.pos,{n:3,size:.35})}else if(h.lt>6){K.home(h);loose.splice(i,1);continue}r.rotation.set(h.ra,h.yaw,0)}
   else{h.ft-=dt;r.rotation.set(-1.45*min(1,h.ft*5+.0),h.yaw,0);if(h.ft<=0){r.rotation.set(0,h.yaw,0);land(h);loose.splice(i,1);continue}}r.position.copy(h.pos);if(h.st==='flat')r.position.y+=.09;move(h,0,dt,h.st==='fly')}}
 const AI={air:false,swim:false};const move=(h,s,dt,a)=>{AI.air=!!a;h.model.setMove(s,AI);h.model.update(dt)};

 /* ---- drawing ---- */
 function turn(){q.setFromUnitVectors(Y,R.up);q2.setFromAxisAngle(Y,R.yaw);q.multiply(q2)}
 function draw(p){const on=R.mode!=='idle';if(on){turn();const k=clamp(R.sq,-.3,.4);v2.set(1+k*.5,1-k,1+k*.5)}else{q.setFromAxisAngle(Y,.35);v2.copy(one)}
  /* while it rides, the one at the top is this one */v.set(on?R.x:LX,on?R.y:LY(),on?R.z:LZ);im.setMatrixAt(0,M.compose(v,q,v2));if(on&&seat.on){/* player.js measures a fall from the highest point since he last stood: tell it every frame that this is no fall */p.teleport(R.x,R.z);p.pos.y=R.y+.1;turn();v.set(R.x,R.y,R.z);const m=p.model.root;m.rotation.order='XYZ';m.quaternion.copy(q);m.position.copy(v2.set(0,.1,-.12).applyQuaternion(q)).add(v)}
  if(left){W.normalAt(left.x,left.z,n);q.setFromUnitVectors(Y,n);q2.setFromAxisAngle(Y,left.yaw);q.multiply(q2);im.setMatrixAt(1,M.compose(v.set(left.x,left.y,left.z),q,one))}else im.setMatrixAt(1,ZERO);im.instanceMatrix.needsUpdate=true}
 function ropeOn(){const l=lou(),on=R.mode==='haul'&&louOn&&l&&dist2(l.pos,R)<5.5;if(!on){if(rope)rope.visible=false;return}if(!rope){rope=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1,5),new THREE.MeshToonMaterial({color:'#d8b070'}));rope.name='rope';G.scene.add(rope)}rope.visible=true;v.set(l.pos.x,l.pos.y+.42,l.pos.z);v2.set(R.x,R.y+.45,R.z);n.copy(v).sub(v2);const s=n.length();n.divideScalar(s||1);v2.addScaledVector(n,.8);rope.position.copy(v).add(v2).multiplyScalar(.5);rope.scale.set(1,max(.1,s-.8),1);rope.quaternion.setFromUnitVectors(Y,n)}

 /* ---- the picture: low behind him, wider the faster he goes. It takes over from the ordinary camera and gives it back ---- */
 const vw={on:0,e:1,d:.8,fp:V(),fq:new THREE.Quaternion(),ff:56,p:V(),q:new THREE.Quaternion(),f:56,look:V(),sh:0};
 /* ROLL ONE: up on tiptoe, to see where it goes and what it hits. Any move ends it */
 function watch(p){if(R.mode!=='idle'||!p||vw.on===2)return;const o=P().pos;vw.w={p,n:p.n,t:0,o:o.clone(),at:V().set(p.x,p.y,p.z),l:V().set(p.x,p.y-1,p.z+6),f:G.camera.fov};view(2);vw.d=.55}
 function view(on){vw.on=on;vw.e=0;vw.d=on?.75:.9;vw.fp.copy(vw.p);vw.fq.copy(vw.q);vw.ff=vw.f;if(on){dc=0;cy=R.y;if(R.mode==='perch')vw.d=.9}}
 function camera(dt){const cam=G.camera;if(!vw.on&&vw.e>=1){vw.p.copy(cam.position);vw.q.copy(cam.quaternion);vw.f=cam.fov;return}
  let f=cam.fov;if(vw.on===2){const w=vw.w,p=w.p,q=P();w.t+=dt;const gone=p.st!==1||p.n!==w.n;if(!gone)w.at.set(p.x,p.y+.5,p.z);else if(w.end===undefined){w.end=hill.watchFor();const h=hill.house;if(hypot(w.at.x-h.x,w.at.z-h.z)<3)w.at.set(h.x,w.at.y+.7,h.z)}
   if(gone&&(w.end-=dt)<=0){const n=hill.next();if(n){w.p=n;w.n=n.n;w.end=undefined}else view(0)}if(abs(G.input.move.x)+abs(G.input.move.y)>.25||abs(G.input.look.x)+abs(G.input.look.y)>.004||q.frozen||q.aim.active||!q.grounded||w.t>40)view(0);if(G.mode!=='play'||dist2(q.pos,w.o)>5||K.busy()){vw.on=0;vw.e=1;return}
   w.l.lerp(w.at,1-Math.exp(-6*dt));v.set(w.o.x+1.1,w.o.y+4.3,w.o.z-2.6);M.lookAt(v,w.l,Y);cam.position.copy(v);cam.quaternion.setFromRotationMatrix(M);const d=v.distanceTo(w.l);w.f=damp(w.f,clamp(atan2(cam.aspect<1?6.4:3.7,d)*114.6,cam.aspect<1?14:10,cam.aspect<1?66:54),3,dt);f=w.f}
  else if(vw.on){const tall=cam.aspect<1,sp=clamp(R.v/15,0,1.1),run=R.mode==='run'||R.mode==='perch';dc+=angDiff(dc,run?R.dir*.92:R.mode==='haul'?0:dc)*(1-Math.exp(-4.2*dt));cy=damp(cy,R.y,R.air?6:10,dt);if(abs(cy-R.y)>2.2)cy=R.y+Math.sign(cy-R.y)*2.2;
   const s=sin(dc),k=cos(dc),B=(tall?6.2:4.9)+(R.mode==='haul'?1.2:0)+(R.mode==='perch'?.9:0)-sp*.5,hh=tall?3.1:2.35;if(R.mode!=='crash'){v.set(R.x-s*B,cy+hh,R.z-k*B);v.y=max(v.y,H(v.x,v.z)+1.25,W.groundAt(v.x,v.z,1e3)+(R.mode==='perch'?1.7:1.5));vw.look.set(R.x+s*6.5,cy+(R.mode==='perch'?-1:.1)+(tall?.4:.2),R.z+k*6.5);vw.cp=(vw.cp||V()).copy(v)}else{v.copy(vw.cp);v.y+=2.1*clamp((R.ct-.25)/.8,0,1);const t=fly?P().pos:R;vw.look.lerp(v2.set(t.x,t.y+.8,t.z),1-Math.exp(-7*dt));v.y=max(v.y,H(v.x,v.z)+2.2)}
   const j=R.mode==='run'&&!R.air?sp*.02:0;v.x+=(RND()-.5)*j;v.y+=(RND()-.5)*j;M.lookAt(v,vw.look,Y);cam.position.copy(v);cam.quaternion.setFromRotationMatrix(M);if(run){q2.setFromAxisAngle(v2.set(0,0,1),R.st*.055*sp);cam.quaternion.multiply(q2)}f=(tall?70:58)+15*sp*sp;P().camYaw=dc+PI}
  if(vw.e<1){vw.e=min(1,vw.e+dt/vw.d);const e=vw.e*vw.e*(3-2*vw.e);v.copy(cam.position);cam.position.lerpVectors(vw.fp,v,e);q2.copy(cam.quaternion);cam.quaternion.slerpQuaternions(vw.fq,q2,e);f=lerp(vw.ff,f,e);const g=H(cam.position.x,cam.position.z)+.4;if(cam.position.y<g)cam.position.y=g}
  if(abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}cam.updateMatrixWorld();vw.p.copy(cam.position);vw.q.copy(cam.quaternion);vw.f=f}

 return{R,mesh:im,update,seat,watch,get watching(){return vw.on===2},haul:()=>{const p=left&&wayUp(left);if(p)haul(p);return!!p},wayUp,put,get left(){return left},get flying(){return fly},get race(){return race},get crew(){return crew},get busy(){return R.mode!=='idle'}}}
