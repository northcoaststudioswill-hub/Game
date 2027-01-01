/* What each of the big ones does (who, where and when: wild-big.js; the eight from Northeast Ohio: wild-big-moods-ohio.js). One entry a kind:
   self(w,dt,d) while it does not know you · up(w) the moment it does · wake(w,dt,t,d) its own three seconds: answers 'fight', 'back' or 'self' when they are over, or false for the
   usual ones · far(w,dt,d) what is seen from a long way off, whatever it is doing · begin, end · busy: it does not stop to turn its head.
   w.bg.m is a mood's own notes. X: what wild-big.js lends (lie, puff, mote, loud, cry, shake, roar, bomb, at, away, stand). */
import {THREE,part,mesh,merge,ball,cyl,clamp,damp,angDiff,dist2} from '../core/kit.js';import {roadDist} from '../core/height.js';import {ohioMoods} from './wild-big-moods-ohio.js';
const sin=Math.sin,cos=Math.cos,R=Math.random,TAU=6.283;
/* a melon the size of a van: long, ribbed, two greens, a pale belly spot where it lay, a dry stem */
function melonGeo(){const g=ball(1,9).toNonIndexed(),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(y,x),r=1+.022*cos(a*10);P.setXYZ(i,x*r*1.42,(y*r+(y<0?.06*y*y:0))*1.36,z*2.18)}g.computeVertexNormals();
 return merge([part(g,(x,y,z)=>{const a=Math.atan2(y/1.36,x/1.42),q=Math.abs(((a/TAU*10+.09*sin(z*5.1)+.06*sin(z*11+a*3))%1+1)%1-.5);return y<-1.02?'#d8d48a':q<.17+.05*sin(z*7+a*5)?'#1f5a2a':q<.24?'#3a8a38':'#7cc850'},{p:[0,1.3,0]}),
  part(cyl(.07,.14,.7,7),'#8a7a3a',{p:[0,1.62,-2.3],r:[-1.1,0,.2]}),part(cyl(.05,.07,.5,6),'#7a6a34',{p:[.1,1.95,-2.62],r:[-.3,0,-.7]}),...[-1,1].map(s=>part(ball(.42,1),'#4f9a34',{p:[s*.5,1.75,-2.35],r:[.3,s*.6,s*.4],s:[1.35,.16,1]}))])}
/* a water lily that has not opened: pointed petals wrapped round each other, pink at the tips, green at the foot, on one big pad */
function lilyGeo(){const petal=()=>{const g=ball(1,2).toNonIndexed(),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),t=(y+1)/2,n=.25+1.5*t*(1-t)*(2-t);P.setXYZ(i,x*n*.86,t*3.1,z*n*.24+sin(t*2.6)*.52)}g.computeVertexNormals();return g},O=[];
 for(let i=0;i<5;i++)O.push(part(petal(),(x,y)=>y>2.5?'#e84a90':y>1.5?'#ff86b8':y>.7?'#ffc0d8':'#ffe6ee',{p:[0,.1,0],r:[0,i/5*TAU,0],s:[1.05,1,1]}));for(let i=0;i<5;i++)O.push(part(petal(),(x,y)=>y>2.2?'#f05a9c':y>1.2?'#ff9cc6':'#ffd4e4',{p:[0,.08,0],r:[.10,(i+.5)/5*TAU,0],s:[1.12,.86,1.16]}));for(let i=0;i<5;i++)O.push(part(petal(),(x,y)=>y>.8?'#6cc04c':'#3f8a3a',{p:[0,.02,0],r:[.16,i/5*TAU+.3,0],s:[.8,.44,1.3]}));
 return merge(O)}
export function createMoods(X){const {G,K}=X,v=new THREE.Vector3(),u=new THREE.Vector3(),fx=K.fx,P=X.P,GEO={},SH={};
 const every=(m,k,dt,t)=>{m[k]=(m[k]===undefined?t*R():m[k])-dt;if(m[k]>0)return false;m[k]=t;return true},once=(w,n)=>{const b=w.bg;if(b.step>=n)return false;b.step=n;return true};
 const play=(w,a)=>{const t=w.model.play(a);w.animT=t||1;return t},still=()=>{const p=P();return Math.hypot(p.vel.x,p.vel.z)<.5&&p.grounded};
 /* a spot near its place, off the road */
 const spot=(w,r)=>{const h=w.bg.home;for(let i=0;i<8;i++){const a=R()*TAU,d=3+R()*(r-3),x=h.x+sin(a)*d,z=h.z+cos(a)*d;if(roadDist(x,z)>Math.max(14.5,w.bg.D.road)&&!K.blocked(w,x,z)&&(!G.world.free||G.world.free(x,z,1.2))&&(!w.bg.D.wet||G.world.waterAt(x,z)!==null)){w.goal.set(x,0,z);return true}}return false};
 /* walk a bit, stop a bit. does: what it does when it stops */
 function amble(w,dt,r,speed,does){const m=w.bg.m;m.t=(m.t||0)-dt;if(m.walk){if(K.go(w,w.goal.x,w.goal.z,speed,dt)||m.t<=0||w.stuck>9){m.walk=0;m.t=2.5+R()*3;w.stuck=0;w.turn=0}return}K.stop(w,dt);if(m.t>0){if(w.animT<=0)does(w,m);return}if(spot(w,r)){m.walk=1;m.t=14}else m.t=2}
 /* something it hides in: one mesh, only while it is needed */
 const shell=(w,k,make)=>{let s=SH[k];if(!s){s=SH[k]=mesh(GEO[k]=make());G.scene.add(s)}s.visible=true;w.shell={k:'big',hit:0,m:s};return s},drop=(w,k)=>{const s=SH[k];if(s){G.scene.remove(s);s.geometry.dispose();delete SH[k]}w.shell=null};
 const seaRing=(w,x,z,r)=>{for(let i=0;i<14;i++){const a=i/14*TAU;v.set(x+sin(a)*r*.7,w.pos.y+.3,z+cos(a)*r*.7);fx('burst','puff',v,{n:3,size:1.1,color:'#d4f0ff'})}v.set(x,w.pos.y+.4,z);fx('burst','water',v,{n:60,size:2});v.y-=.25;fx('ring',v,{color:'#bfe8ff',r:r,t:.6});fx('ring',v,{color:'#ffffff',r:r*.6,t:.45});X.loud('splash',w,1.4,.7);X.loud('boom',w,.6,.7);X.shake(w,.35)};
 /* a wave that runs out from it. Jump, or be further off */
 const wave=(w,r,t,dmg)=>X.bomb(w,w.pos.x,w.pos.z,r,t,{dmg,low:1,color:'#48a8ff',f:q=>seaRing(w,q.x,q.z,r)});
 /* lightning: a warned circle, then it is there */
 const bolt=(w,x,z,t=1.4,dmg=9)=>X.bomb(w,x,z,2.3,t,{dmg,color:'#ffd020',f:q=>{/* five crooked pieces from the sky down */let ax=q.x+(R()-.5)*8,ay=q.y+25,az=q.z+(R()-.5)*8;for(let i=1;i<6;i++){const k=i/5,e=i<5?3.4*(1-k*.5):0;u.set(ax,ay,az);ax=ax+(q.x-ax)*k+(R()-.5)*e;ay=q.y+25*(1-k);az=az+(q.z-az)*k+(R()-.5)*e;v.set(ax,ay+.05,az);fx('beam',u,v,{color:'#ffe95a',t:.34,w:.3+.05*i});if(i===3){const f=v.clone();f.x+=(R()-.5)*7;f.y-=5;f.z+=(R()-.5)*7;fx('beam',v,f,{color:'#fff6b8',t:.22,w:.16})}}fx('burst','spark',v,{n:26,size:1.7});fx('burst','rock',v,{n:7,color:'#8a7a50'});fx('ring',v,{color:'#fff27a',r:3.4,t:.4});X.loud('zap',w,1,.6);X.loud('boom',w,.8,.9);if(w.d<34)fx('flash','#fff8c8',.18,.22);X.shake(w,.3)}});

 const M={
 /* ---- the hill that breathes ---- */
 FERNHOWL:{begin(w){const h=G.sky.hour;if(h>=6&&h<20){w.bg.lie=1;w.bg.k=1;w.model.play('sleep');w.state='sleep';w.sign='sleep'}},
  self(w,dt,d){const b=w.bg,m=b.m,h=G.sky.hour;
   if(h<6||h>=20)return M.FERNHOWL.night(w,dt,h,m);
   if(!b.lie){K.stop(w,dt);const q=angDiff(w.yaw,b.yaw0);w.yaw+=q*(1-Math.exp(-2.2*dt));if(!once(w,1)&&w.animT>0)return;if(b.step===1&&Math.abs(q)>.12){m.wait=(m.wait||0)+dt;if(m.wait<3)return}m.wait=0;b.step=2;X.lie(w,true);w.animT=0;X.puff(w,'dust',0,.05,14,null,2);X.loud('thud',w,.7,.7);X.shake(w,.14,14)}
   K.stop(w,dt);X.lie(w,true);if(!b.eye&&w.state!=='sleep'&&b.k>.9){w.state='sleep';w.sign='sleep'}if(b.eye)return;
   /* out goes the breath: seeds and a leaf or two roll away from its nose */
   const u=b.br;if(m.u!==undefined&&m.u<.4&&u>=.4&&d<110){X.at(w,2.5,.12);for(let i=0;i<4;i++)X.mote(v.x=w.pos.x+sin(w.yaw)*2.5+(R()-.5)*.6,w.pos.y+.5+R()*.3,w.pos.z+cos(w.yaw)*2.5+(R()-.5)*.6,sin(w.yaw)*(1+R()),.35+R()*.3,cos(w.yaw)*(1+R()),2.2,.08,.05,.25,1,R()<.5?'#f4f0b0':'#c8f08a',.5);if(d<30){X.puff(w,'leaf',2.5,.1,3,'#a8d86a',.7);X.cry(w,'sleep',1.5,.62)}}m.u=u;
   /* it dreams of running. Some of it comes out at the other end */
   if(every(m,'tw',dt,13))b.tw=1.5;if(d<34&&every(m,'fart',dt,38)){const x=w.pos.x-sin(w.yaw)*2,z=w.pos.z-cos(w.yaw)*2;for(let i=0;i<9;i++)X.mote(x+(R()-.5)*.4,w.pos.y+.7,z+(R()-.5)*.4,-sin(w.yaw)*(1.2+R())+(R()-.5)*.7,.3+R()*.5,-cos(w.yaw)*(1.2+R())+(R()-.5)*.7,1.6+R()*.8,.25,1.1,.12,0,R()<.5?'#a8c84a':'#7ea83a',.1);v.set(x,w.pos.y+.6,z);fx('burst','petal',v,{n:5,color:'#b8d85a',size:1.2});X.loud('bounce',w,1,.38);b.tw=.5}},
  night(w,dt,h,m){const b=w.bg;X.lie(w,false);if(w.state==='sleep'){w.state='roam';w.sign=null}
   /* at eight in the evening it howls, once a day, and everything of its kind near by joins in */
   const D=G.sky.day;if(h>=20&&h<20.9&&m.howl!==D){m.howl=D;m.hw=5.4;m.hs=0;m.walk=0}
   if(m.hw>0){m.hw-=dt;K.stop(w,dt);const go=n=>{if(m.hs>=n)return;m.hs=n;play(w,'howl');X.cry(w,'ask',2.2,.5);X.loud('guardian_roar',w,.35,1.5);v.copy(w.pos);v.y+=3.2;fx('ring',v,{color:'#c8f0a0',r:14,t:1.3});X.puff(w,'leaf',.6,1,10);for(const o of K.list)if(o!==w&&o.fam===w.fam&&o.state==='roam'&&dist2(o.pos,w.pos)<70){o.model.play('howl');o.animT=2.3}};if(m.hw<4.9)go(1);if(m.hw<2.4)go(2);return}
   amble(w,dt,13,1.7,q=>play(q,R()<.5?'sniff':R()<.6?'look':'shakeoff'))},
  up(w){X.puff(w,'leaf',0,.5,10)}},

 /* ---- the king of the hill, who would rather be looked at than caught ---- */
 CLOVERKING:{busy:1,gentle:1,begin(w){w.bg.m.poses=0},
  shower(w,n=16){v.set(w.pos.x,w.pos.y+4.3,w.pos.z);fx('burst','petal',v,{n,size:1.6});if(w.d<150)for(let i=0;i<5;i++)X.mote(w.pos.x+(R()-.5)*2,w.pos.y+3.5+R(),w.pos.z+(R()-.5)*2,(R()-.5)*1.6,1.6+R()*1.6,(R()-.5)*1.6,2.4,.22,.12,.5,1,R()<.5?'#ff8cc4':'#ffd0e6',.2)},
  self(w,dt,d){const m=w.bg.m;amble(w,dt,11,1.9,(q,m)=>{m.n=(m.n||0)+1;const k=m.n%3;if(k===0){play(q,'scratch');X.puff(q,'dust',.9,.05,8,'#a8855c',1.4);X.puff(q,'leaf',.9,.1,8,'#7cc84a',1.2)}else if(k===1){play(q,'hopspin');M.CLOVERKING.shower(q)}else{play(q,'crownfix')}})},
  wake(w,dt,t,d){const b=w.bg,m=b.m,p=P().pos;if(m.poses>=3)return false;
   if(once(w,1)){play(w,'notice');K.talk(w,'ask','notice');let best=-9;for(let i=0;i<16;i++){const a=i/16*TAU,x=w.pos.x+sin(a)*23,z=w.pos.z+cos(a)*23,s=Math.hypot(x-p.x,z-p.z)-Math.max(0,X.away(w,b.home.x,b.home.z)>0?Math.hypot(x-b.home.x,z-b.home.z)-30:0)*1.5-(K.blocked(w,x,z)?60:0)-(roadDist(x,z)<8?14:0)-(G.world.free&&!G.world.free(x,z,1.3)?12:0);if(s>best){best=s;w.goal.set(x,0,z)}}}
   if(t<.55){K.stop(w,dt);K.face(w,p,dt,9);return}if(b.step<2){if(t<5.5&&!K.go(w,w.goal.x,w.goal.z,9.6,dt)&&w.stuck<9){if(every(m,'pt',dt,.13))X.puff(w,'petal',-.5,.15,3,null,1);return}b.step=2;w.stuck=0;w.turn=0;m.at=t;m.k=m.poses++}
   /* there. And now, a pose: the crown, the twirl, and the back of it */
   const q=t-m.at,k=m.k;K.stop(w,dt);if(k<2)K.face(w,p,dt,8);else{u.set(2*w.pos.x-p.x,0,2*w.pos.z-p.z);K.face(w,u,dt,8)}if(q>.5&&once(w,3)){play(w,k===0?'crownfix':k===1?'hopspin':'happy');X.cry(w,'happy',1,.85);M.CLOVERKING.shower(w,k===2?30:20)}if(k===2&&q>1&&once(w,4)){X.puff(w,'petal',-1.2,.3,16,'#ff7ab8',1.5);X.loud('bounce',w,.9,.45)}
   if(q>2.6){w.awareness=.15;w.cool=1.4;w.state='roam';w.sign=null;b.eye=0;b.fast=0;m.walk=0;m.t=1.5;return'self'}}},

 /* ---- the light in the woods ---- */
 BEACONWISP:{busy:1,gentle:1,begin(w){const m=w.bg.m;m.i=0;m.lamp=new THREE.Vector3().copy(w.pos);m.pest=0;m.g=.1;m.glow=G.sky.addGlow?G.sky.addGlow(m.lamp,{color:'#ffd070',r:15,k:1.5,flicker:.05}):null},end(w){const g=w.bg.m.glow;g&&g();w.bg.m.glow=null},
  far(w,dt,d){const m=w.bg.m,l=w.bg.bones.lamp2;if(l&&d<200){l.getWorldPosition(m.lamp);if(m.lamp.lengthSq()<1)m.lamp.copy(w.pos)}m.g=damp(m.g,m.dim?.35:1.5,3,dt);m.glow&&m.glow.set({k:m.g});if(every(m,'mo',dt,.22)&&d<170)X.mote(m.lamp.x+(R()-.5)*.5,m.lamp.y+(R()-.5)*.4,m.lamp.z+(R()-.5)*.5,(R()-.5)*.3,.5+R()*.4,(R()-.5)*.3,2.6,.13,.03,.3,1,'#ffdf80',1)},
  self(w,dt){const b=w.bg,m=b.m,S=m.S||(m.S=b.force?[b.home]:G.wild.big.siteOf('BEACONWISP')||[b.home]),s=S[m.i%S.length];m.dim=0;w.hopTo=.3;if(m.rest>0){m.rest-=dt;K.stop(w,dt);if(w.animT<=0)play(w,'raise');if(m.rest<=0){m.i++;b.home=S[m.i%S.length]}return}if(K.go(w,s.x,s.z,1.9,dt)||w.stuck>12){m.rest=5+R()*3;w.animT=0;w.stuck=0;w.turn=0}},
  /* curious. Come softly and it comes to you; run about, or keep throwing things at it, and it has had enough */
  wake(w,dt,t,d){const b=w.bg,m=b.m,p=P();if(m.pest>=5){if(b.step<8){b.step=0;m.pest=99}return false}w.hopTo=.35;if(once(w,1)){play(w,'notice');K.talk(w,'ask','notice')}
   if(p.noise>.7&&d<9&&t>.8&&!m.flee){m.flee=2.2;m.dim=1;play(w,'dim');X.puff(w,'light',0,.8,10,'#ffe9a0')}
   if(m.flee>0){m.flee-=dt;const a=Math.atan2(w.pos.x-p.pos.x,w.pos.z-p.pos.z);K.go(w,w.pos.x+sin(a)*6,w.pos.z+cos(a)*6,5.5,dt);if(m.flee<=0){m.flee=0;return'back'}return}
   if(t<.7){K.stop(w,dt);K.face(w,p.pos,dt,5);return}if(d>24||t>34)return'back';w.sign=null;if(d>w.radius+2.6)K.go(w,p.pos.x,p.pos.z,p.sneaking||still()?d>9?3:1.7:1,dt);else{K.stop(w,dt);K.face(w,p.pos,dt,4);if(w.animT<=0){play(w,'raise');X.puff(w,'heart',.4,1,2);X.cry(w,'happy',.7,.8);fx('ring',w.pos,{color:'#ffe9a8',r:5,t:.9})}}},
  /* light landed on it and it saw you do it */
  plain(w){if(w.state==='alert')w.bg.m.pest++}},

 /* ---- it is a melon ---- */
 MELONARCH:{busy:1,gentle:1,begin(w){const b=w.bg;b.m.s=shell(w,'melon',melonGeo);b.m.open=0;b.m.peeks=0;b.m.bob=0;b.wide=.9;b.lie=1;b.k=1;w.radius=2;w.model.play('curl')},end(w){drop(w,'melon')},
  far(w,dt,d){const b=w.bg,m=b.m,s=m.s;if(!s)return;const out=w.state==='fight'||w.state==='calm'||b.kin||m.burst;if(out&&s.visible){s.visible=false;b.hide=0;b.sz=1;b.fwd=0;w.shutT=0;w.shell=null;w.radius=w.model.radius;b.wide=.58;m.out=1;X.lie(w,false);X.puff(w,'leaf',0,.4,26,'#7cc850',2);X.puff(w,'petal',0,.5,18,'#ff5a68',1.8);X.loud('rock_break',w,.9,.7)}
   if(!out&&m.out){m.out=0;s.visible=true;w.shell={k:'big',hit:0,m:s};w.radius=2;b.wide=.9;X.lie(w,true);b.k=1;m.o=0;X.puff(w,'leaf',0,.5,16,'#7cc850',1.6)}if(!s.visible)return;
   m.o=damp(m.o||0,m.open,m.open?5:14,dt);b.hide=m.o<.04;b.sz=.62;b.fwd=1.35*m.o;b.lie=1;w.height=2.7;if(w.shell)w.shell.hit=Math.max(0,w.shell.hit-dt*4);const j=(w.shell?w.shell.hit:0)*sin(G.time*50)*.05,br=1+.012*sin(G.time*1.8);
   s.position.copy(w.pos);s.position.y+=m.o*.95-.12;s.rotation.order='YXZ';s.rotation.set(-.55*m.o+(m.roll||0),w.yaw,j+(m.tilt||0));s.scale.set(br,br,br)},
  self(w,dt,d){const m=w.bg.m;K.stop(w,dt);m.open=0;w.state='roam';w.sign=null;m.burst=0;/* very nearly nothing: now and then it gets comfortable */if(every(m,'wob',dt,9)&&w.shell)w.shell.hit=.8},
  up(w){w.bg.m.still=0;w.bg.m.pk=0},
  wake(w,dt,t,d){const b=w.bg,m=b.m,p=P().pos;if(m.roll2!==undefined)return M.MELONARCH.roll(w,dt,d);K.stop(w,dt);if(once(w,1)){X.loud('shield',w,.8,.6);w.shell&&(w.shell.hit=1)}if(d>24&&t>1.5)return'back';
   if(m.pk>0){m.pk-=dt;m.open=1;w.shutT=0;K.face(w,p,dt,2.5);if(m.pk<=0||!still()&&m.pk<2){m.pk=0;m.open=0;m.still=0;m.peeks++;X.loud('thud',w,.7,.8);if(m.peeks>=3){m.roll2=0}}return}
   /* tight shut. Stand still for four seconds and it has a look */
   m.open=0;w.shutT=.4;m.still=still()?m.still+dt:0;if(m.still>4){m.pk=4;w.caught=3;w.model.play('look');X.cry(w,'ask',.7,.8);fx('number',X.at(w,0,1.25),'?','#d8ffb0',1.4)}},
  /* enough. It rolls */
  roll(w,dt,d){const b=w.bg,m=b.m,p=P().pos,t=m.roll2+=dt;w.shutT=.4;m.open=0;if(t<1.3){K.face(w,p,dt,t<.7?6:0);if(!m.line&&t>.35){m.line=1;m.yaw=Math.atan2(p.x-w.pos.x,p.z-w.pos.z);w.yaw=m.yaw;G.fx.telegraph&&G.fx.telegraph({kind:'line',pos:w.pos.clone(),yaw:m.yaw,r:15,w:3.4,t:.95,color:'#ff5630'});X.loud('charge',w,.8,.7)}m.roll=-.12*sin(t*20);m.hit=0;return}
   if(t<2.5){const s=13*dt,x=w.pos.x+sin(m.yaw)*s,z=w.pos.z+cos(m.yaw)*s;m.roll=(m.roll||0)-dt*7;if(!K.blocked(w,x,z)){w.pos.x=x;w.pos.z=z}if(every(m,'du',dt,.09))X.puff(w,'dust',0,.05,5,null,1.8);if(!m.hit&&Math.hypot(p.x-w.pos.x,p.z-w.pos.z)<2.4&&Math.abs(p.y-w.pos.y)<2.2){m.hit=1;P().hurt(12,w.pos);X.shake(w,.5)}return}
   m.roll=0;m.line=0;m.roll2=undefined;m.peeks=0;m.burst=1;return X.stand(w)?'fight':'back'}},

 /* ---- one pink bud on grey water ---- */
 LILYTIDE:{busy:1,begin(w){const m=w.bg.m;m.s=shell(w,'lily',lilyGeo);m.o=0;m.cy=0},end(w){drop(w,'lily')},
  far(w,dt){const b=w.bg,m=b.m,s=m.s;if(!s)return;const out=w.state==='fight'||w.state==='calm'||b.kin;if(out)m.open=1;m.o=damp(m.o,m.open?1:0,m.open?3.4:9,dt);const o=m.o,h=w.shell?w.shell.hit:0;if(w.shell)w.shell.hit=Math.max(0,h-dt*4);b.hide=o<.10;b.lie=o<.5&&!out?1:0;
   s.visible=o<.97;const k=1.12+.02*sin(G.time*1.6);s.position.set(w.pos.x,w.pos.y-.1-o*.9,w.pos.z);s.rotation.set(0,w.yaw+(1-o)*.6,h*sin(G.time*50)*.06);s.scale.set(k*(1+o*.95),k*(1-o*.78),k*(1+o*.95))},
  self(w,dt,d){const m=w.bg.m;K.stop(w,dt);w.state='roam';m.cy=(m.cy+dt)%9;const open=m.cy>6;if(open&&!m.open){w.model.play('bloomout');X.puff(w,'petal',0,.7,16,'#ff9cc8',1.6);X.puff(w,'light',0,.7,10,'#ffe0f0',1.4);X.loud('pluck',w,.8,.6)}if(!open&&m.open)X.loud('splash',w,.4,1.2);m.open=open?1:0;w.shutT=open?0:.3},
  up(w){w.bg.m.open=0},
  wake(w,dt,t,d){const m=w.bg.m;K.stop(w,dt);w.shutT=t<2.8?.3:0;m.open=t<2.8?0:1;if(once(w,1))X.loud('shield',w,.8,.7);if(t>.9&&once(w,2))wave(w,9,1.6,8);if(t>2.8&&once(w,3)){X.roar(w);X.puff(w,'petal',0,.7,20,'#ff9cc8',1.8)}if(t>3.6)return d<17?'fight':'back'}},

 /* ---- antlers against the low sun ---- */
 TIDESTAG:{begin(w){const m=w.bg.m;for(let i=0;i<2;i++){const a=w.bg.yaw0+(i?2.4:-2.4),x=w.pos.x+sin(a)*4,z=w.pos.z+cos(a)*4;if(!K.blocked(w,x,z)){const o=K.spawn('DRIZZLET',9,x,z,{leader:w});if(o)o.home=w.home}}w.bg.yaw0=-Math.PI/2+.5;w.yaw=w.bg.yaw0},
  self(w,dt){const b=w.bg,m=b.m;K.stop(w,dt);w.yaw+=angDiff(w.yaw,b.yaw0)*(1-Math.exp(-1.6*dt));m.cy=((m.cy||0)+dt)%15;if(m.cy<7){if(w.animT<=0){play(w,'eat');fx('ring',X.at(w,1.8,.02),{color:'#cfeeff',r:1.6,t:.9})}}else if(m.cy<13&&w.animT<=0)play(w,m.cy<9?'stretch':'look');if(every(m,'dr',dt,.5)&&w.d<120)X.mote(w.pos.x+sin(w.yaw)+(R()-.5),w.pos.y+2.6+R()*.6,w.pos.z+cos(w.yaw)+(R()-.5),0,-.6,0,1.6,.09,.05,.1,3,'#a8dcff',.4)},
  wake(w,dt,t,d){K.stop(w,dt);K.face(w,P().pos,dt,3);if(once(w,1)){play(w,'notice');K.talk(w,'angry','growl')}if(t>.8&&once(w,2)){play(w,'windup');wave(w,9,1.5,8)}if(t>2.3&&once(w,3))play(w,'strong');if(d>25&&t>1.6)return'back';if(t>3.1)return X.stand(w)?'fight':'back'}},

 /* ---- the chimney of the Wastes ---- */
 MOSSCANO:{begin(w){w.bg.lie=1;w.bg.k=1;w.bg.m.er=14+R()*20;w.model.play('sleep')},
  far(w,dt,d){const m=w.bg.m;if(d<210&&every(m,'sm',dt,.17)){const hot=m.hot>0;X.mote(w.pos.x+(R()-.5)*.5,w.pos.y+w.height*.98,w.pos.z+(R()-.5)*.5,.5+R()*.4,4.2+R()*1.6,(R()-.5)*.6,9,1.2,9+R()*3,.4,0,R()<.5?'#54444a':'#7c6a6c',0);if(hot)X.mote(w.pos.x,w.pos.y+w.height,w.pos.z,(R()-.5)*2,5+R()*4,(R()-.5)*2,1.4,.22,.05,.2,1,'#ffb030',1)}if(m.hot>0)m.hot-=dt},
  self(w,dt){const b=w.bg,m=b.m;K.stop(w,dt);X.lie(w,true);w.state='roam';if((m.er-=dt)<=0){m.er=40;M.MOSSCANO.erupt(w)}},
  /* two seconds of warning. Whatever is said in the six after it, it does not hear */
  erupt(w,o={}){const m=w.bg.m;w.model.play('windup');w.animT=2;X.loud('charge',w,1,.45);X.shake(w,.25,40);X.puff(w,'spark',0,1,14,'#ffb030');m.hot=5;X.bomb(w,w.pos.x,w.pos.z,7,2,{dmg:12,color:'#ffe23a',f:q=>{if(w.bg.lie)w.model.play('puff');v.set(w.pos.x,w.pos.y+w.height,w.pos.z);fx('burst','fire',v,{n:60,size:2.2});fx('burst','rock',v,{n:26,size:1.6});fx('burst','leaf',v,{n:16,size:1.5});fx('column',w.pos,{color:'#ff8a30',h:26,t:1.1,r:1.7});fx('ring',w.pos,{color:'#ffb060',r:9,t:.6});X.loud('boom',w,1.6,.6);X.loud('rock_break',w,.8,.7);X.shake(w,.9,60);for(let i=0;i<5;i++){const a=R()*TAU,r=8+R()*7;v.set(w.pos.x,w.pos.y+w.height,w.pos.z);u.set(w.pos.x+sin(a)*r,0,w.pos.z+cos(a)*r);u.y=G.world.heightAt(u.x,u.z);fx('projectile',{from:v.clone(),to:u.clone(),speed:9,kind:'ember',size:1.2,arc:7})}if(!o.awake){w.hold=6;w.awareness=0;w.bg.eye=0;w.sign=null;m.deaf=6}}})},
  up(w){X.lie(w,false)},
  wake(w,dt,t,d){K.stop(w,dt);if(t>.7)K.face(w,P().pos,dt,2);if(once(w,1)){play(w,'notice');X.cry(w,'angry',1.3,.7);w.sign='warn'}if(t>.8&&once(w,2))M.MOSSCANO.erupt(w,{awake:1});if(d>26&&t>1.5)return'back';if(t>3.3)return X.stand(w)?'fight':'back'}},

 /* ---- a red glow on the west hill, and the plain brawler under it ---- */
 EMBERCAP:{begin(w){const m=w.bg.m;m.at=new THREE.Vector3().copy(w.pos);m.glow=G.sky.addGlow?G.sky.addGlow(m.at,{color:'#ff5a20',r:15,k:1.3,flicker:.18}):null},end(w){const g=w.bg.m.glow;g&&g();w.bg.m.glow=null},
  far(w,dt,d){const m=w.bg.m;m.at.set(w.pos.x,w.pos.y+w.height*.92,w.pos.z);if(d<190&&every(m,'em',dt,.16))X.mote(m.at.x+(R()-.5)*1.4,m.at.y,m.at.z+(R()-.5)*1.4,(R()-.5)*1.2,1.6+R()*1.8,(R()-.5)*1.2,2.4,.16,.04,.35,1,R()<.5?'#ff8a20':'#ffc040',1)},
  self(w,dt,d){if(d<14&&w.cool<=0&&!P().hidden&&!P().sneaking)w.awareness=Math.min(1,w.awareness+dt*.45);amble(w,dt,9,1.7,(q,m)=>{m.n=(m.n||0)+1;if(m.n%3===2){play(q,'puff');X.puff(q,'puff',0,1,8,'#e8c0a0',1.6)}else{play(q,'hopspin');v.set(q.pos.x,q.pos.y+3,q.pos.z);fx('burst','spark',v,{n:20,color:'#ffb040',size:1.4});if(q.d<40)X.loud('puff',q,.6,.7)}})}},

 /* ---- a yellow streak, and the thunder a while after it ---- */
 STORMHARE:{busy:1,begin(w){const m=w.bg.m;m.i=0;m.rest=3},end(w){M.STORMHARE.off(w)},off(w){const m=w.bg.m;m.tr&&m.tr.stop();m.tr=null},
  far(w,dt,d){const m=w.bg.m;if(m.th>0&&(m.th-=dt)<=0){X.loud('boom',w,1.1,.75)}if(m.tr&&(w.state==='fight'||w.state==='calm'))M.STORMHARE.off(w)},
  dash(w,x,z,s,dt){const m=w.bg.m,q=Math.hypot(x-w.pos.x,z-w.pos.z);if(!m.tr&&G.fx.trail)m.tr=G.fx.trail({position:u0(w)},{color:'#ffe23a',w:.85,t:.6});m.sp=damp(m.sp||0,Math.min(s,q*3+1),4,dt);const a=Math.atan2(x-w.pos.x,z-w.pos.z);w.yaw+=angDiff(w.yaw,a)*(1-Math.exp(-9*dt));w.speed=m.sp;w.pos.x+=sin(w.yaw)*m.sp*dt;w.pos.z+=cos(w.yaw)*m.sp*dt;
   /* round the arena, not through it */for(const g of G.DATA.GUARDIANS){const dx=w.pos.x-g.x,dz=w.pos.z-g.z,r=Math.hypot(dx,dz),n=g.r+3;if(r<n&&r>.1){w.pos.x=g.x+dx/r*n;w.pos.z=g.z+dz/r*n}}
   u0(w);if(every(m,'sp2',dt,.06))X.puff(w,'spark',-.8,.2,3,'#ffe850',1.3);if(m.big!==1){m.big=1;m.th=.6+w.d/55;X.loud('zap',w,.8,.7)}return q<2.2},
  halt(w){const m=w.bg.m;M.STORMHARE.off(w);m.sp=0;m.big=0;X.puff(w,'dust',.8,.05,16,null,1.8)},
  self(w,dt){const b=w.bg,m=b.m,S=m.S||(m.S=b.force?[b.home]:G.wild.big.siteOf('STORMHARE')||[b.home]);w.state='roam';if(m.rest>0){m.rest-=dt;K.stop(w,dt);if(w.animT<=0)play(w,R()<.5?'thump':'look');if(m.rest<=0){m.i++;b.home=S[m.i%S.length];m.run=0}return}if(S.length<2){m.rest=5;return}m.run+=dt;const s=S[m.i%S.length];if(M.STORMHARE.dash(w,s.x,s.z,16,dt)||m.run>18){m.rest=5;M.STORMHARE.halt(w)}},
  /* once round you, so fast that it is hardly there. Then it means it */
  wake(w,dt,t,d){const b=w.bg,m=b.m,p=P().pos;if(once(w,1)){play(w,'notice');K.talk(w,'ask','notice');m.a=Math.atan2(w.pos.x-p.x,w.pos.z-p.z);m.z=R()<.5?1:-1}if(t<.6){K.stop(w,dt);K.face(w,p,dt,8);return}if(d>34){M.STORMHARE.halt(w);return'back'}if(t<2.7){m.a+=m.z*dt*2.6;M.STORMHARE.dash(w,p.x+sin(m.a+m.z*.5)*9.5,p.z+cos(m.a+m.z*.5)*9.5,19,dt);return}K.stop(w,dt);K.face(w,p,dt,9);if(once(w,3)){M.STORMHARE.halt(w);X.roar(w);X.puff(w,'spark',0,.7,24,'#ffe850',1.7)}if(t>4)return X.stand(w)?'fight':'back'}},

 /* ---- on the crest, with the weather in its horns ---- */
 STATICSTAG:{self(w,dt,d){const m=w.bg.m,p=P().pos;K.stop(w,dt);w.yaw+=angDiff(w.yaw,w.bg.yaw0+.5*sin(G.time*.13))*(1-Math.exp(-1.2*dt));m.b=(m.b===undefined?3:m.b)-dt;if(m.b<.9&&!m.hum){m.hum=1;play(w,'hum')}if(m.b<=0){m.b=5;m.hum=0;let x=0,z=0;for(let i=0;i<6;i++){const a=R()*TAU,r=4.5+R()*7.5;x=w.pos.x+sin(a)*r;z=w.pos.z+cos(a)*r;if(d<14&&i<2){x=p.x+(R()-.5)*3;z=p.z+(R()-.5)*3}if(Math.hypot(x-w.pos.x,z-w.pos.z)>3.6)break}if(d<170)bolt(w,x,z)}},
  far(w,dt,d){const m=w.bg.m;if(d<180&&every(m,'zz',dt,.3)){X.at(w,1.2,.86);X.mote(v.x=w.pos.x+sin(w.yaw)*1.1+(R()-.5)*1.4,w.pos.y+w.height*(.72+R()*.3),w.pos.z+cos(w.yaw)*1.1+(R()-.5)*1.4,0,0,0,.24,.55,.15,.01,2,'#fff27a',1)}},
  wake(w,dt,t,d){const p=P().pos,m=w.bg.m;K.stop(w,dt);K.face(w,p,dt,5);if(once(w,1)){X.roar(w)}for(let i=0;i<3;i++)if(t>.7+i*.6&&once(w,i+2))bolt(w,p.x+P().vel.x*.4,p.z+P().vel.z*.4,1.2);if(d>26&&t>1.4)return'back';if(t>3.2)return X.stand(w)?'fight':'back'}}};
 Object.assign(M,ohioMoods(X,{v,every,once,play,amble,wave}));
 function u0(w){const m=w.bg.m,q=m.tp||(m.tp=new THREE.Vector3());return q.set(w.pos.x,w.pos.y+1.5,w.pos.z)}
 return M}
