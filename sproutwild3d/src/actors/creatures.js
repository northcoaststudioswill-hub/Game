/* G.creatures: the 25 buddies and the six kinds of sprout.
   creatures-species.js sculpts them, creatures-build.js melts each into one skinned mesh (cached), creatures-anim.js moves it,
   creatures-mat.js is the shader (living faces, the dark form, the light that sweeps up the body), creatures-sprout.js the sprouts. */
import {THREE,clamp} from '../core/kit.js';import {sp,TYPES,EVO} from '../core/data.js';
import {sculptor} from './creatures-build.js';import {ART as FIRST} from './creatures-species.js';import {GROWN_ART} from './creatures-grown.js';import {buddyMat,sigilMat,createMotes} from './creatures-mat.js';import {animator} from './creatures-anim.js';import {createSproutKind} from './creatures-sprout.js';
import {OHIO_B} from './creatures-ohio-b.js';import {OHIO_ART_A} from './creatures-ohio-a.js';import {OHIO_C_ART} from './creatures-ohio-c.js';const ART=Object.assign({},FIRST,GROWN_ART,OHIO_ART_A,OHIO_B,OHIO_C_ART);
import {OHIO_ART_D} from './creatures-ohio-d.js';Object.assign(ART,OHIO_ART_D);
import {OHIO_ART_E} from './creatures-ohio-e.js';Object.assign(ART,OHIO_ART_E);
import {OHIO_ART_F} from './creatures-ohio-f.js';Object.assign(ART,OHIO_ART_F);
import {OHIO_ART_G} from './creatures-ohio-g.js';Object.assign(ART,OHIO_ART_G);
import {OHIO_ART_H} from './creatures-ohio-h.js';Object.assign(ART,OHIO_ART_H);
import {OHIO_ART_I} from './creatures-ohio-i.js';Object.assign(ART,OHIO_ART_I);
export function createCreatures(G){
 const cache={},motes=createMotes(G),ids=Object.keys(ART),_v=new THREE.Vector3(),_c=new THREE.Color(),rnd=Math.random;G.scene.add(motes.mesh);
 let lastT=-1;const clock=()=>{const t=G.time||0;if(t!==lastT){motes.U.uT.value=t;lastT=t}return motes.U.uT.value};
 function def(id){if(cache[id])return cache[id];const S=sculptor();(ART[id]||ART.CINDERCAP)(S);const D=S.finish();
  /* where a rider sits, and where the smoke comes out */
  const long=D.opt.rig==='quad'||D.opt.rig==='flipper'||D.opt.rig==='beetle';const q=S.on([0,.5,long?-.08:0],[0,-1,0]),mb=long?'body':D.opt.rig==='serpent'?'neck':'head';const p=new THREE.Vector3(...(q?q.p:[0,.8,0])).multiplyScalar(D.k);D.mount={b:mb,p:p.sub(D.bones[D.bi[mb]].w)};D.lay=D.opt.lay||(long?.13:.2);/* beaten: how high its side is, a thin one lies lower */
  return cache[id]=D}
 function make(id,o={}){
  const s=sp(id)||sp('CINDERCAP');id=s.id;const D=def(id),h=s.h*(o.scale||1),root=new THREE.Group(),mat=buddyMat({iris:D.opt.iris,lash:D.opt.lash,fang:D.opt.fang,mouthW:D.opt.mouthW,lamps:D.opt.lamps,cross:D.opt.cross,oneEye:D.opt.oneEye,kin:TYPES[s.t[0]].c,fold:(o.scale||1)>1.5?8.5:6}),U=mat.U,mesh=new THREE.SkinnedMesh(D.geo,mat),B=D.bones.map(b=>{const k=new THREE.Bone();k.name=b.n;return k});
  D.bones.forEach((b,i)=>{B[i].position.copy(b.p);if(b.parent<0)mesh.add(B[i]);else B[b.parent].add(B[i])});
  mesh.bind(new THREE.Skeleton(B,D.inv),new THREE.Matrix4());mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.5,0),D.opt.rig==='serpent'?2.3:1.5);mesh.boundingBox=D.geo.boundingBox;mesh.castShadow=true;/* no self shadow: hats and brows must not hide the face */mesh.receiveShadow=false;mesh.scale.setScalar(h);root.add(mesh);root.name='buddy '+id;(o.parent||G.scene).add(root);
  const mount=new THREE.Object3D();mount.position.copy(D.mount.p);B[D.bi[D.mount.b]].add(mount);let sig=null;
  if((o.guardian||o.sigil)&&D.sig){sig=new THREE.Mesh(D.sig.g,sigilMat(typeof o.sigil==='string'?o.sigil:(TYPES[s.t[0]]||{}).l));sig.renderOrder=3;B[D.bi[D.sig.b]].add(sig)}
  const c={id,root,mesh,height:h,radius:h*clamp(D.wide*.72,.26,.55),head:B[D.bi.head],mount,seed:rnd()*9,tris:D.tris},A=animator(c,B,D,h);U.uSeed.value=c.seed;
  let dk=clamp(o.dark||0,0,1),tgt=dk,mov=0,fk=0,em=rnd(),em2=rnd()*2,gone=false,growT=-1;const ground={sx:0,sz:0,k:0,i:0,s:[0,0,0,0],seg:null,si:0};const kc=TYPES[s.t[0]].c,cr=TYPES[s.t[0]].l;U.uDark.value=dk;A.setDark(dk);
  const top=D.bi[D.opt.smoke||D.opt.embers||'head'],at=(b,x,y,z)=>{_v.set(x,y,z).multiplyScalar(1);B[b].localToWorld(_v);return _v};
  /* the lie of the land under it, one height read a frame, taken in turn: front, back, left, right (and along a snake's body) */
  const feel=dt=>{const w=root.position,W=G.world;let k=0;if(W&&W.heightAt&&root.parent===G.scene&&dt>0){const j=ground.i=(ground.i+1)%4,g0=W.heightAt(w.x,w.z);if(Math.abs(w.y-g0)<.12+h*.08){k=1;const r=h*.24,a=root.rotation.y+(j===0?0:j===1?Math.PI:j===2?Math.PI/2:-Math.PI/2);ground.s[j]=clamp(W.heightAt(w.x+Math.sin(a)*r,w.z+Math.cos(a)*r)-g0,-r,r)/r;
     if(ground.seg){const n=ground.seg.length/3,q=ground.si=(ground.si+1)%n,cs=Math.cos(root.rotation.y),sn=Math.sin(root.rotation.y),x=ground.seg[q*3]*h,z=ground.seg[q*3+1]*h;ground.seg[q*3+2]=clamp((W.heightAt(w.x+x*cs+z*sn,w.z-x*sn+z*cs)-g0)/h,-1,1)}}}
   const f=1-Math.exp(-9*dt);ground.k+=(k-ground.k)*f;ground.sz+=((ground.s[0]-ground.s[1])*.5-ground.sz)*f;ground.sx+=((ground.s[2]-ground.s[3])*.5-ground.sx)*f};
  Object.assign(c,{
   setMove:(v,q)=>A.setMove(v,q),lookAt:v=>A.lookAt(v),
   /* 'grow' gathers light and ends at full white (swap the model then); 0 for a buddy with nothing to grow into */
   play(n){if(n==='grow'){if(!EVO[id])return 0;growT=0}if(n==='strong'||n==='roar')em2=0;return A.play(n)},
   /* the dark drains away smoothly: call it as often as you like. {now:true} skips the sweep */
   setDark(k,q){tgt=clamp(k,0,1);if(q&&q.now)dk=tgt},
   flash(col,k=1){U.uFlash.value.set(col||'#ffffff');fk=k},
   /* 0..1.1: the whole body small or a little too big, apart from root.scale, for BOND and stepping out of light */
   pop(k){mesh.scale.setScalar(h*Math.max(.001,k))},
   setSigil(k){if(sig)sig.material.uniforms.uK.value=k},
   update(dt){if(gone)return;dt=Math.min(dt||0,.05);const T=clock();U.uT.value=A.t%600;
    if(dk!==tgt){const d=tgt-dk,v=Math.max(.35,Math.min(1,Math.abs(d)*1.6+.25))*(d<0?.95:1.6)*dt;dk=Math.abs(d)<=v?tgt:dk+Math.sign(d)*v;mov=Math.min(1,mov+dt*7);
     /* sparks of light ride the rim as it climbs */
     if(d<0&&dt>0)for(let i=0;i<2;i++){const a=rnd()*6.28,r=c.radius*(.7+rnd()*.5),y=((1-dk)*1.36-.18)*h;if(y>0&&y<h*1.1)motes.emit(root.position.x+Math.sin(a)*r,root.position.y+y,root.position.z+Math.cos(a)*r,Math.sin(a)*.25*h,(.5+rnd()*.8)*h,Math.cos(a)*.25*h,.6+rnd()*.5,.05*h,.015*h,.02*h,rnd()<.5?2:1,rnd()<.6?'#ffd060':cr,1)}}
    else mov=Math.max(0,mov-dt*2.2);
    U.uDark.value=dk;U.uSweep.value=(dk>.004&&dk<.996?.32:0)+mov*1.25;fk=Math.max(0,fk-dt*5.5);U.uFlashK.value=fk*fk*.85;
    if(growT>=0){if(A.clip!=='grow')growT=-1;else{growT+=dt;const g=clamp(growT/1.6,0,1),e=growT>1.72?clamp((growT-1.72)/.38,0,1):0;U.uFlash.value.set('#fff0b8');U.uFlashK.value=g*g*g*.96*(1-e);U.uSweep.value+=g*.9*(1-e);if(dt>0&&g<.95&&root.visible)for(let i=0;i<2;i++){const a=rnd()*6.28,r=h*(.75+rnd()*.35),l=.45+rnd()*.25,y=h*rnd();motes.emit(root.position.x+Math.sin(a)*r,root.position.y+y,root.position.z+Math.cos(a)*r,-Math.sin(a)*r/l,(h*.5-y)/l,-Math.cos(a)*r/l,l,.045*h,.02*h,.01*h,rnd()<.6?2:1,rnd()<.6?'#ffd060':cr,1)}}}A.setDark(dk);
    feel(dt);const P=A.update(dt,U,ground);if(sig)sig.material.uniforms.uT.value=A.t;
    if(!root.visible||dt<=0)return;
    /* what drifts off it: dark haze, or smoke, embers, drops, sparks */
    em-=dt;if(em<0){const w=root.position,a=rnd()*6.28,r=c.radius*(.5+rnd()*.6);
     if(dk>.12){em=.10+.12*rnd();const y=(1-dk)*h*.8+rnd()*h*.75*dk;/* dry flakes of the husk come loose and sift down, and now and then a speck of its own light slips out and goes up */if(rnd()<.8)motes.emit(w.x+Math.sin(a)*r,w.y+y,w.z+Math.cos(a)*r,0,-.20*h,0,1.2+rnd()*.7,.030*h,.022*h,.07*h,1,rnd()<.5?'#3a3626':'#5a5034',0);else motes.emit(w.x+Math.sin(a)*r,w.y+y,w.z+Math.cos(a)*r,0,.22*h,0,1.4,.020*h,.006*h,.03*h,1,cr,1)}
     else{em=.3;if(D.opt.smoke){em=A.clip==='puff'&&P.cap>.3?.03:.34+rnd()*.3;const q=at(top,0,D.opt.embers?.40:.34,0);motes.emit(q.x,q.y,q.z,(rnd()-.5)*.05,.32*h,(rnd()-.5)*.05,1.5,.035*h,.12*h,.02*h,0,D.opt.embers?'#8a7c86':'#d8ccd0',.05)}}}
    em2-=dt;if(em2<0&&dk<.5){const w=root.position,a=rnd()*6.28;em2=.7+rnd();
     if(D.opt.storm&&rnd()<.7){const g=P.glow>.4;em2=g?.04:.18+rnd()*.5;const q=at(D.bi[D.opt.storm],0,0,0);motes.emit(q.x+(rnd()-.5)*.3*h,q.y+(rnd()-.3)*.28*h,q.z+(rnd()-.5)*.3*h,0,0,0,.2,.10*h,.03*h,.01,2,rnd()<.5?'#fff27a':'#bfe0ff',1);if(id==='STORMHARE')motes.emit(q.x+(rnd()-.5)*.3*h,q.y-.05*h,q.z+(rnd()-.5)*.3*h,0,-.85*h,0,.5,.016*h,.012*h,0,1,'#8cc4f0',.2)}
     else if(D.opt.embers){const q=at(D.bi[D.opt.embers],0,.12,0),g=P.glow>.5;em2=g?.05:.25+rnd()*.4;motes.emit(q.x+(rnd()-.5)*.08*h,q.y+(rnd())*.12*h,q.z+(rnd()-.5)*.08*h,(rnd()-.5)*.25*h,(.4+rnd()*.4)*h,(rnd()-.5)*.25*h,.8+rnd()*.5,.022*h,.006*h,.03*h,1,rnd()<.5?'#ffb030':'#ff7a20',1)}
     else if(D.opt.sparks){const g=P.glow>.4||P.wing>.4;em2=g?.05:.9+rnd()*1.6;const q=w,r=c.radius*.9;motes.emit(q.x+Math.sin(a)*r,q.y+h*(.35+rnd()*.6),q.z+Math.cos(a)*r,0,0,0,.22,.09*h,.03*h,.01,2,'#fff27a',1)}
     else if(D.opt.shimmer){em2=.35+rnd()*.4;motes.emit(w.x+Math.sin(a)*c.radius,w.y+h*(.3+rnd()*.7),w.z+Math.cos(a)*c.radius,0,.08*h,0,1.1,.05*h,.02*h,.01*h,2,'#ffe27a',1)}
     else if(D.opt.lamp){em2=.5+rnd()*.5;const q=at(D.bi.lamp2,0,-.13,0);motes.emit(q.x,q.y,q.z,0,.05,0,1.2,.24*h,.30*h,0,0,'#c87820',1);if(rnd()<.5)motes.emit(q.x+(rnd()-.5)*.1,q.y,q.z+(rnd()-.5)*.1,(rnd()-.5)*.1,.22,(rnd()-.5)*.1,1.4,.02,.006,.03,1,'#ffe08a',1)}
     else if(D.opt.drip){em2=.9+rnd()*1.4;motes.emit(w.x+Math.sin(a)*c.radius*.9,w.y+h*(.3+rnd()*.6),w.z+Math.cos(a)*c.radius*.9,0,.16*h,0,1.5,.03*h,.045*h,.02*h,3,'#bfe8ff',.4)}
     else if(D.opt.rig==='serpent'||s.t.includes(4)){em2=2+rnd()*3;motes.emit(w.x+Math.sin(a)*c.radius,w.y+h*(.5+rnd()*.5),w.z+Math.cos(a)*c.radius,0,-.12*h,0,2,.025*h,.02*h,.06*h,1,s.id==='BLOOMBOAR'?'#ffa8d8':'#a8e070',.1)}
     else em2=3}},
   dispose(){if(gone)return;gone=true;root.removeFromParent();mesh.skeleton.dispose();mat.dispose();if(sig)sig.material.dispose()}});
  Object.defineProperty(c,'dark',{get:()=>dk});Object.defineProperty(c,'clip',{get:()=>A.clip});c.update(0);return c}
 const sprouts=createSproutKind(G,clock);
 const S={make,makeSprout:sprouts.make,ids,motes,sprouts,
  /* build ahead of time so nothing hitches when a new kind walks in */
  warm(list=ids){for(const id of list)def(id)},info:id=>{const d=def(id);return{tris:d.tris,verts:d.verts,bones:d.bones.length,wide:d.wide}},update(){}};
 /* sculpt the rest quietly, one at a time, once the game is up */
 let wi=0;const next=()=>{if(wi>=ids.length)return;def(ids[wi++]);setTimeout(next,G.mode==='title'?30:160)};if(!G.dev)setTimeout(next,1200);
 return S}
