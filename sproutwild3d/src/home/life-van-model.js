/* The Flow Pros van while it is out: hollow, so you can see who is in it, and in one piece. One draw call and one shadow: the bits that move hang on bones.
   createVanBody() -> {root, bones, tris, update(dt,{v: signed, k: how the way bends, rev: engine on}), kick(k), bonnet (0 shut .. 1 up, eased), wheel (the steering), smokeAt(out), cabAt(out)}
   Nose to +z, the open side to +x (Derek sits there, he drives), the ground at y 0. The same measures as van() in life-things-models.js, which draws it at home. */
import {THREE,toon,merge,box,cyl,cone,ball,tor,damp,clamp} from '../core/kit.js';import {Bag,lit,rough,blob,taper} from './home-kit.js';import {letters,slice} from './life-things-models.js';
const PI=Math.PI,W='#eef0f0',BL='#3a88d0',OR='#f0852c',IR='#3c3648',Y0=.5;
export const FRONT=1.57,BACK=-2.74,TRACK=1.02,NOSE=2.86,TAIL=-3.6,HALF=1.16;
/* bones: name, parent, where it turns */
const BONES=[['body',null,[0,0,0]],['lid','body',[0,1.0,1.42]],['door','body',[-1.02,1.5,-3.36]],['pipe','body',[-.2,3.08,-2.5]],['board','body',[.72,2.78,-1.35]],['w0',null,[-TRACK,.44,FRONT]],['w1',null,[TRACK,.38,FRONT]],['w2',null,[-TRACK,.43,BACK]],['w3',null,[TRACK,.43,BACK]],['steer','body',[.5,1.6,.95]],['bulb','body',[.45,2.62,-1.5]]];
let geo=null;const HUB=new THREE.Vector3(0,-Math.sin(.95),Math.cos(.95));/* the steering wheel turns about its own axle */
function build(){const b=new Bag(77),arch=z=>[z,Y0,.52],part={},all=[];
 const on=(name,fn)=>{const n=[b.m.length,b.d.length];fn();const i=BONES.findIndex(q=>q[0]===name);for(const g of b.m.slice(n[0]).concat(b.d.slice(n[1]))){g.userData.bone=i;all.push(g)}};
 const side=[[-3.3,Y0],[-3.3,2.45],[-3.12,2.74],[.45,2.74],[.72,2.6],[1.38,1.62],[1.46,1.02],[2.55,.98],[2.66,.86],[2.66,Y0],[2.09,Y0],arch(FRONT),[1.05,Y0],[-2.28,Y0],[BACK,Y0,.46],[-3.2,Y0]],door=[[-2.26,.56],[-.5,.56],[-.5,2.3],[-2.26,2.3]],glass=[[.06,1.62],[1.04,1.62],[.62,2.36],[.06,2.36]];
 const shade=(x,y,z,nx,ny)=>lit(W,ny>.6?.1:ny<-.5?-.4:y<.7?-.16:.02),inn='#94693f';
 on('body',()=>{
  for(const s of[-1,1])b.add(slice(side,s*1.0,s*1.1,s>0?[door,glass]:[glass],.03),(x,y,z,nx,ny)=>nx*s<-.7?(z<.02?(y<1.2?'#7a5636':inn):'#c8ccd0'):shade(x,y,z,nx,ny));
  b.add(rough(2.1,.1,3.62,.01,2),(x,y,z,nx,ny)=>ny<-.5?'#d8d4c8':lit(W,.08),{p:[0,2.69,-1.33]});b.add(box(2.06,.1,.42),lit(W,.06),{p:[0,2.64,.58],r:[.5,0,0]});
  b.add(box(2.1,.09,4.72),(x,y,z,nx,ny)=>ny>.5?'#6a4a30':'#3a3440',{p:[0,.57,-.94]});b.add(box(2.06,.5,.07),'#c8ccd0',{p:[0,.82,1.44]});
  /* the dash, the seats, and who knows what under them */
  b.add(rough(2.0,.24,.34,.02,3),IR,{p:[0,1.44,1.22]});b.det(box(.3,.14,.04),'#58b8f0',{p:[-.1,1.5,1.03]});b.det(cyl(.05,.05,.16,6),'#e04838',{p:[-.62,1.63,1.2]});
  b.add(box(2.0,.56,.62),'#8a4a2c',{p:[0,.9,.3]});b.add(rough(.92,.86,.16,.03,4),'#a85a34',{p:[.5,1.5,-.08],r:[-.12,0,0]});b.add(rough(.92,.86,.16,.03,5),'#a85a34',{p:[-.5,1.5,-.08],r:[-.12,0,0]});b.det(box(.3,.2,.02),'#c8ccd4',{p:[-.56,1.64,.02],r:[-.12,0,.5]});
  for(const s of[-1,1]){b.beam([s*1.03,1.6,1.4],[s*1.03,2.62,.7],.09,lit(W,-.02),.09);b.add(rough(.12,.34,.22,.02,3),IR,{p:[s*1.3,1.72,1.12]});b.det(box(.2,.05,.05),IR,{p:[s*1.2,1.72,1.14]});b.det(box(.05,.05,.95),'#b8bcc4',{p:[s*1.13,1.5,.55]});b.det(box(.06,.07,.2),IR,{p:[s*1.14,1.42,.2]})}
  b.add(box(2.06,.08,.1),lit(W,-.02),{p:[0,1.6,1.42]});
  /* inside: his mattress, the blanket, the bucket */
  b.add(rough(.95,.2,1.7,.04,3),'#e8dcc0',{p:[-.42,.72,-1.6]});b.add(rough(1.0,.12,1.0,.04,4),OR,{p:[-.41,.84,-1.95]});b.add(rough(.66,.16,.4,.05,5),'#f8f4ea',{p:[-.42,.9,-.95]});b.add(cyl(.17,.13,.3,9),'#aab4c0',{p:[.62,.77,-2.6]});b.det(tor(.16,.02,9),'#6a7484',{p:[.62,.92,-2.6],r:[1.1,0,0]});b.det(rough(.02,.5,.38,.005,2),'#ffe8b0',{p:[-.97,1.85,-1.3],r:[.06,0,0]});
  /* the back: one half is shut for good */b.add(box(1.0,1.95,.07),shade,{p:[.52,1.53,-3.3]});b.add(box(2.1,.2,.09),lit(W,-.05),{p:[0,2.55,-3.24],r:[.45,0,0]});b.det(box(.72,.62,.03),'#8fc8e8',{p:[.5,2.08,-3.345]});b.det(box(.2,.3,.07),'#e04838',{p:[.95,1.05,-3.36]});
  /* nose, bumpers, lights: one works */
  b.add(box(2.12,.44,.1),shade,{p:[0,.76,2.6]});b.add(box(2.24,.24,.24),'#aab0ba',{p:[0,.6,2.7]});b.add(box(2.24,.24,.2),'#aab0ba',{p:[0,.6,-3.44],r:[0,0,.05]});b.add(box(1.1,.24,.08),'#4a5060',{p:[0,.84,2.7]});for(const s of[-1,1]){b.add(cyl(.17,.17,.08,10),s>0?'#fff6c8':'#7a7888',{p:[s*.84,.86,2.7],r:[PI/2,0,0]});b.det(tor(.18,.03,10),'#8a8e98',{p:[s*.84,.86,2.72]})}
  b.add(box(1.6,.42,.8),'#4a4458',{p:[0,.72,1.96]});b.add(box(.72,.2,.5),'#6a7080',{p:[-.12,.9,1.96]});b.det(box(.8,.06,.2),'#d83828',{p:[-.12,1.0,1.96]});
  /* exhaust: wired on */b.add(cyl(.07,.08,.9,7),'#6a4a3a',{p:[-.72,.36,-3.2],r:[PI/2-.12,0,0]});b.det(tor(.1,.02,7),'#c8ccd4',{p:[-.72,.38,-3.1]});
  /* blue below, the drop, the name, rust nobody treats */
  b.det(box(.03,.32,4.52),BL,{p:[-1.125,1.2,-1.03]});b.det(box(.03,.32,.96),BL,{p:[1.125,1.2,-2.8]});b.det(box(.03,.32,1.62),BL,{p:[1.125,1.2,.37]});b.det(box(.03,.07,4.52),OR,{p:[-1.13,1.41,-1.03]});b.det(box(.03,.07,1.62),OR,{p:[1.13,1.41,.37]});b.det(box(.03,.07,.96),OR,{p:[1.13,1.41,-2.8]});b.det(box(.05,.09,1.9),'#c8ccd0',{p:[1.13,2.34,-1.38]});
  {const q=new Bag(4);q.det(ball(.36,1),'#58b8f0',{s:[1,1.05,.12]});q.det(cone(.29,.5,8),'#58b8f0',{p:[0,.42,0],s:[1,1,.16]});b.put(q,-1.12,1.84,-2.75,-PI/2,0);const t=new Bag(5);t.det(letters('FLOW PROS',.36,{seed:3,fit:2.2}),BL,{});b.put(t,-1.135,1.9,-1.2,-PI/2,0)}
  for(const[x,y,z,s]of[[1.13,.66,-.3,.2],[-1.13,.68,.9,.24],[1.13,.72,.95,.16],[-1.13,.72,-2.1,.2]])b.det(blob(s),'#b06a3a',{p:[x,y,z],s:[.12,.6,1.2]});
  for(const z of[-2.4,-.3])b.add(box(1.5,.07,.09),IR,{p:[-.3,2.86,z]});for(let i=0;i<3;i++)b.add(cyl(.11,.11,3.3,7),i%2?'#7fb8d8':'#a8c8d8',{p:[-.95+i*.24,3,-1.3+i*.06],r:[PI/2,0,0]});b.add(cyl(.17,.2,.22,8),'#8a8e98',{p:[.28,2.84,-2.35]});b.add(cone(.3,.16,8),'#aab0ba',{p:[.28,3.02,-2.35]})});
 on('lid',()=>{b.add(rough(1.95,.07,1.18,.03,5),lit(W,-.03),{p:[0,1.03,2.0]});b.det(box(.5,.02,.3),'#b06a3a',{p:[.5,1.075,2.2]})});
 /* the other back door: shut with a rope and a prayer */
 on('door',()=>{b.add(rough(1.02,1.95,.07,.015,6),(x,y,z)=>y<1?'#d8a070':'#f0c088',{p:[-.52,1.53,-3.36]});b.det(box(.72,.62,.03),'#8fc8e8',{p:[-.5,2.08,-3.405]});b.det(box(.2,.3,.07),'#e04838',{p:[-.95,1.05,-3.41]});b.det(box(.2,.05,.05),IR,{p:[-.12,1.42,-3.42]});
  b.add(taper([[-.16,1.42,-3.44],[.0,1.36,-3.54],[.2,1.4,-3.46],[.02,1.5,-3.52],[-.16,1.44,-3.46]],.035,.035,12,5),'#d8b060');for(const s of[-1,1])b.add(taper([[.02,1.44,-3.5],[.02+s*.16,1.52,-3.54],[.02+s*.2,1.38,-3.54],[.03,1.43,-3.5]],.03,.03,8,5),'#e8c878');b.add(taper([[.02,1.42,-3.5],[.06,1.2,-3.52],[0,.95,-3.5]],.03,.02,6,5),'#d8b060')});
 on('pipe',()=>{b.add(cyl(.12,.12,4.2,8),'#e8a860',{p:[-.2,3.08,-1.0],r:[PI/2,0,0]});b.add(cyl(.15,.15,.22,8),'#c8803c',{p:[-.2,3.08,1.05],r:[PI/2,0,0]});b.add(rough(.26,.34,.03,.02,3),'#e04838',{p:[-.2,2.9,-3.12],r:[.2,0,0]})});
 on('board',()=>{const q=new Bag(6);q.add(rough(2.5,.62,.09,.02,3),BL,{});for(const f of[1,-1])q.det(letters('FLOW PROS',.31,{seed:3}),'#fffdf4',{p:[0,0,f*.075],r:[0,f>0?0:PI,0]});for(const s of[-1,1])q.add(box(.07,.5,.07),IR,{p:[s*.95,-.4,0]});b.put(q,.72,3.3,-1.35,PI/2,0)});
 const wheel=(x,y,z,r,c,t='#2c2a38')=>{b.add(cyl(r,r,.3,14),t,{p:[x,y,z],r:[0,0,PI/2]});b.add(cyl(r*.56,r*.56,.33,10),c,{p:[x,y,z],r:[0,0,PI/2]});const n=x>0?1:-1;b.det(box(.03,r*1.0,.09),'#7a7e8c',{p:[x+n*.17,y,z]});b.det(box(.03,.09,r*1.0),'#7a7e8c',{p:[x+n*.17,y,z]});/* a patch, so you see it turn */b.det(box(.31,.06,.16),'#e8d8b0',{p:[x,y+r-.01,z]})};
 on('w0',()=>wheel(-TRACK,.44,FRONT,.44,'#c8ccd4'));/* the fourth one: it was on a wheelbarrow */on('w1',()=>wheel(TRACK,.38,FRONT,.38,'#f0c040','#5a3a34'));on('w2',()=>wheel(-TRACK,.43,BACK,.42,'#c8ccd4'));on('w3',()=>wheel(TRACK,.43,BACK,.42,'#8a8e98'));
 on('steer',()=>{b.add(tor(.23,.032,14),'#2c2a38',{p:[.5,1.6,.95],r:[.95,0,0]});b.det(box(.42,.04,.04),'#2c2a38',{p:[.5,1.6,.95],r:[.95,0,0]});b.add(cyl(.035,.045,.34,6),'#3c3648',{p:[.5,1.49,1.03],r:[-.62,0,0]})});
 on('bulb',()=>{b.det(cyl(.012,.012,.26,4),IR,{p:[.45,2.5,-1.5]});b.det(blob(.07,1),'#ffe9a8',{p:[.45,2.34,-1.5]})});
 for(const g of all){const n=g.attributes.position.count,i=new Uint8Array(n*4),w=new Uint8Array(n*4);for(let k=0;k<n;k++){i[k*4]=g.userData.bone;w[k*4]=255}for(const k of Object.keys(g.attributes))if(!/^(position|normal|color)$/.test(k))g.deleteAttribute(k);g.setAttribute('skinIndex',new THREE.BufferAttribute(i,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4,true));g.morphAttributes={};}
 return merge(all)}
export function createVanBody(){geo=geo||build();const root=new THREE.Group(),J={},list=[],inv=[];root.name='van out';root.rotation.order='YXZ';const at=Object.fromEntries(BONES.map(([n,,p])=>[n,p]));
 for(const[n,par,p]of BONES){const b=new THREE.Bone(),q=par?at[par]:[0,0,0];b.name=n;b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(par)J[par].add(b);J[n]=b;list.push(b);inv.push(new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2]))}
 const m=new THREE.SkinnedMesh(geo,toon());m.name='van';for(const[n,par]of BONES)if(!par)m.add(J[n]);m.bind(new THREE.Skeleton(list,inv),new THREE.Matrix4());m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.6,-.3),4.6);m.castShadow=m.receiveShadow=true;root.add(m);
 const S={t:0,roll:0,y:0,vy:0,p:0,vp:0,r:0,vr:0,lv:0,lid:0,lv2:0,door:0,vd:0,pipe:0,pz:0,hop:0,st:0,lt:0},rest={};for(const n in J)rest[n]=J[n].position.clone();const R=Math.random;
 const V={root,mesh:m,bones:J,tris:geo.attributes.position.count/3,bonnet:0,limp:0,
  /* a bang, a bump, somebody shoving it: up, and which way it nods */
  kick(k=1,nod=0,sway=0){S.vy+=k;S.vp+=nod;S.vr+=sway;S.vd+=Math.abs(k)*3},settle(){S.lid=V.bonnet;S.y=S.p=S.r=S.vy=S.vp=S.vr=0;S.lv=0},get y(){return S.y},get nod(){return S.p},get sway(){return S.r},
  update(dt,{v=0,k=0,rev=0}={}){dt=Math.min(dt,.05);S.t+=dt;const t=S.t,a=dt>0?(v-S.lv)/dt:0;S.lv=v;S.roll+=v*dt;const av=Math.abs(v);
   /* the small wheel comes round and the whole thing hops */const h=S.roll/2.75;if(Math.floor(h)!==Math.floor(S.hop)&&av>.8){S.vy+=.7+.24*Math.min(av,5)*(.6+R()*.8);S.vr+=.7+R()*.7;S.vp-=.25+R()*.5;S.vd+=2+R()*2}S.hop=h;
   S.lt=damp(S.lt,clamp(a,-6,6),9,dt);const tp=S.lt*-.016,tr=clamp(k*v*v*.03,-.07,.07);
   const n=2,q=dt/n;for(let i=0;i<n;i++){S.vy+=(-S.y*170-S.vy*9)*q;S.y+=S.vy*q;S.vp+=((tp-S.p)*120-S.vp*7)*q;S.p+=S.vp*q;S.vr+=((tr-S.r)*110-S.vr*6)*q;S.r+=S.vr*q;S.lv2+=((V.bonnet-S.lid)*150-S.lv2*11)*q;S.lid+=S.lv2*q;const rest_=.1+.05*Math.min(1,av);S.vd+=((rest_-S.door)*90-S.vd*3.5)*q;S.door+=S.vd*q;if(S.door<.02){S.door=.02;S.vd=Math.abs(S.vd)*.45}if(S.door>.42){S.door=.42;S.vd*=-.3}}
   S.y=clamp(S.y,-.1,.34);S.p=clamp(S.p,-.12,.12);S.r=clamp(S.r,-.12,.12);const sh=rev>.02?rev*.016*(1+.6*Math.sin(t*3.1)):0,x=Math.sin(t*61)*sh;
   J.body.position.y=S.y+Math.abs(Math.sin(t*37))*sh*1.4;J.body.rotation.set(S.p+Math.sin(t*43)*sh*.35,0,S.r+x*.7+(V.limp?.045:-.018),'YXZ');
   J.lid.rotation.x=-1.12*S.lid-(av>.5&&S.lid<.3?Math.max(0,S.vy)*.07+Math.abs(Math.sin(t*23))*.02:0);J.door.rotation.y=-S.door;/* its hinge is on the far side */
   S.pipe=damp(S.pipe,-S.p*1.5+S.y*.8,14,dt);S.pz=damp(S.pz,clamp(-a*.06,-.35,.35)+Math.sin(t*1.7)*.03*av,3,dt);J.pipe.rotation.set(-.012-Math.max(0,S.pipe)*.5-Math.abs(Math.sin(t*19))*sh*1.2,Math.sin(t*2.3+S.roll)*.018*Math.min(1,av)+S.r*.5,0);J.pipe.position.set(rest.pipe.x+Math.sin(t*27)*sh*.9,rest.pipe.y+Math.max(0,S.vy)*.03,rest.pipe.z+S.pz);J.board.rotation.z=.07+S.r*.8+x*2;
   J.bulb.rotation.set(-S.p*4+Math.sin(t*3)*.06,0,-S.r*5+Math.cos(t*2.6)*.06);S.st=damp(S.st,clamp(k*4,-.55,.55),7,dt);J.steer.quaternion.setFromAxisAngle(HUB,S.st*2.4+Math.sin(t*9)*.05*Math.min(1,av));
   for(let i=0;i<4;i++){const w=J['w'+i],r=i===1?.38:i?.42:.44;w.rotation.set(S.roll/r,i<2?S.st:0,i===1?Math.sin(S.roll/r)*.07:0,'YXZ');}
   V.steer=S.st},
  smokeAt:o=>o.set(-.72,.4,-3.75).applyMatrix4(m.matrixWorld),noseAt:o=>o.set(0,1.25,2).applyMatrix4(m.matrixWorld),ventAt:o=>o.set(.28,3.2,-2.35).applyMatrix4(m.matrixWorld)};
 V.steer=0;return V}
