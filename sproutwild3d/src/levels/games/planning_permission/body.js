/* PLANNING PERMISSION, the giant: any buddy at eight metres, standing, flying belly first, flat on the ground like a dropped pudding, rolled in tape.
   createBody(G,scene,species,keep) -> {update(dt,S,o),stick(tile),papers,...}. The body lies round the point S.x,S.z, its middle, not its feet. */
import {THREE,clamp,lerp,damp,angDiff} from '../../../core/kit.js';import {sp} from '../../../core/data.js';import {minMat} from './houses.js';
const V3=THREE.Vector3,PI=Math.PI,QUAD=/^(BOULDERHOUND|BLOOMBOAR|PEBBLIT|TOADHOLE)$/;
export function createBody(G,scene,species,keep,art){const spec=sp(species),SIZE=8.8,c=G.creatures.make(species,{scale:SIZE/spec.h,parent:scene}),R=c.root;R.rotation.order='YXZ';const B={};for(const b of c.mesh.skeleton.bones)B[b.name]=b;
 const four=!!(B.legFL||B.legBL||B.leg1L)||QUAD.test(species),bb=c.mesh.geometry.boundingBox,wide=Math.max(c.radius,.8*Math.max(bb.max.x,-bb.min.x)*SIZE),k=Math.min(1,3.6/wide),size=SIZE*k;R.scale.setScalar(k);const HUG=.46*size,THICK=four?.40*size:Math.min(.24*size,wide*k*.8);
 /* the pen line round it, and one hard shadow on the mat */
 const oM=keep(new THREE.MeshBasicMaterial({color:'#1c1a22',side:THREE.BackSide,toneMapped:false}));oM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.0125;')};
 const ol=new THREE.SkinnedMesh(c.mesh.geometry,oM);ol.bind(c.mesh.skeleton,c.mesh.bindMatrix);ol.frustumCulled=false;R.add(ol);
 /* and a white edge round the black one, as if somebody had cut it out: a beige giant on brown card is lost without it */
 const wM=keep(new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.BackSide,toneMapped:false}));wM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.036;')};const wl=new THREE.SkinnedMesh(c.mesh.geometry,wM);wl.bind(c.mesh.skeleton,c.mesh.bindMatrix);wl.frustumCulled=false;R.add(wl);
 const shM=minMat('',keep);shM.vertexShader=`#include <common>\n#include <skinning_pars_vertex>\nvoid main(){\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\nvec4 w=modelMatrix*vec4(transformed,1.);w=vec4(w.x+w.y*.52,.02,w.z+w.y*.30,1.);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const sh=new THREE.SkinnedMesh(c.mesh.geometry,shM);sh.bind(c.mesh.skeleton,c.mesh.bindMatrix);sh.frustumCulled=false;sh.renderOrder=2;R.add(sh);
 const q=new THREE.Quaternion(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),e=new THREE.Euler(),off=new V3(),v=new V3(),UP=new V3(0,1,0),FW=new V3(0,0,1);let yaw=PI,sq=0,sv=0,pit=0,t=0,wag=0;
 const add=(b,x,y,z)=>{if(b)b.quaternion.multiply(q.setFromEuler(e.set(x,y,z)))};
 const out={c,R,B,four,size,THICK,wide:wide*k,papers:[],ol,sh,flat:0,
  hit(f){sv-=f},puff(f){sv+=f},
  /* a form sticks to the skin and goes wherever the skin goes */
  stick(tile,geo,mat){if(out.papers.length>=34)return null;const g=c.mesh.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,nn=g.attributes.normal;R.updateMatrixWorld(true);
   let best=-1,bs=-9;for(let i=0;i<26;i++){const j=Math.random()*p.count|0;c.mesh.getVertexPosition(j,v);v.applyMatrix4(c.mesh.matrixWorld);const s=v.y*.10+v.z*.06+Math.random()*1.4-(out.papers.some(o=>o.w.distanceToSquared(v)<.7)?1.2:0);if(s>bs){bs=s;best=j}}
   const bone=c.mesh.skeleton.bones[si.getX(best)],m=new THREE.Mesh(geo,mat);c.mesh.getVertexPosition(best,v);v.applyMatrix4(c.mesh.matrixWorld);
   const n=new V3(nn.getX(best),nn.getY(best),nn.getZ(best)).transformDirection(c.mesh.matrixWorld);v.addScaledVector(n,.10);scene.add(m);m.position.copy(v);m.quaternion.setFromUnitVectors(FW,n);m.rotateZ((Math.random()-.5)*1.2);const s=.95+Math.random()*.4;m.scale.setScalar(s);m.updateMatrixWorld(true);bone.attach(m);const o={m,w:v.clone(),t:0,s0:m.scale.clone()};out.papers.push(o);return o},
  update(dt,S,a,o={}){t+=dt;const md=S.mode,x=lerp(S.px,S.x,a),y=lerp(S.py,S.y,a),z=lerp(S.pz,S.z,a),sp2=Math.hypot(S.vx,S.vz);out.x=x;out.y=y;out.z=z;
   sv+=(-300*sq-11*sv)*dt;sq=clamp(sq+sv*dt,-.55,.45);
   const lying=md==='flat'||md==='slide'||md==='drop'||o.lie||md==='roll'||md==='wrap'&&S.mt>.75?1:md==='air'?(S.big?clamp((S.mt/S.T-.25)*4,0,1):clamp(S.mt/S.T*2.1,0,1)):0;
   pit=md==='air'||md==='drop'?damp(pit,lying,30,dt):damp(pit,lying,lying?40:13,dt);out.flat=pit;
   if(md!=='roll'&&md!=='wrap'){const yw=o.yaw!==undefined?o.yaw:Math.atan2(S.hx,S.hz);yaw+=angDiff(yaw,yw)*(1-Math.exp(-(md==='walk'?13:20)*dt))}
   const s=1+sq,w=1/Math.sqrt(s),kk=k*(o.scale||1);
   /* thin is towards the belly: up and down for four legs, front and back for two */
   const T=pit,sy=four?s:lerp(s,w,T),sz=four?w:lerp(w,s,T),stretch=md==='air'?1+.10*Math.sin(Math.min(1,S.mt/S.T)*PI):1;R.scale.set(kk*w,kk*sy*(four?1:stretch),kk*sz*(four?stretch:1)*(o.thin||1));if(four&&o.thin)R.scale.set(kk*w,kk*sy*o.thin,kk*sz);
   if(md==='roll'||md==='wrap'){/* a sausage: the long way lies along the axis, and it turns round it */const ax=md==='roll'?v.set(S.ax,0,S.az):v.set(1,0,0);const up=md==='wrap'?1-pit:0;
     q1.setFromUnitVectors(four?FW:UP,ax);q2.setFromAxisAngle(ax,md==='roll'?S.roll*(S.ax*-S.hz+S.az*S.hx>0?-1:1)+o.r0:0);q1.premultiply(q2);
     if(md==='wrap'){q2.setFromAxisAngle(UP,yaw+S.mt*S.mt*14);if(four)q1.slerp(q2,up);else q1.slerp(q2,up)}R.quaternion.copy(q1);off.set(0,(four?.36:.46)*size*(R.scale.y/k),0).applyQuaternion(q1);R.position.set(x-off.x,y+lerp(HUG,THICK+.55,pit)-off.y,z-off.z)}
   else{const flip=md==='air'&&S.big?-PI*2*clamp((S.mt/S.T)*1.5,0,1):0,p=four?T*(md==='air'?.28:.05):T*PI/2;e.set(p+flip,yaw,Math.sin(t*3)*.02*T,'YXZ');q1.setFromEuler(e);R.quaternion.copy(q1);const hug=(four?.36:.46)*size;off.set(0,hug*(R.scale.y/k),0).applyQuaternion(q1);
     const lieY=four?hug*.62*sy:THICK*Math.max(.3,s)*(o.thin?o.thin:1),yy=lerp(hug*sy,lieY,T);R.position.set(x-off.x,y+yy-off.y+(o.dy||0),z-off.z)}
   c.setMove(md==='walk'?sp2:md==='up'?2:0,md==='air'?{air:1}:undefined);c.update(dt);
   /* arms and legs out like a starfish; on the ground they drum a little */
   const L=pit*(md==='roll'||md==='wrap'?0:1);wag=md==='air'?Math.sin(t*30)*.22:Math.sin(t*5)*.05;if(L>.02){for(const n of['L','R']){const g=n==='L'?1:-1;if(B['arm'+n]){add(B['arm'+n],-.5*L,0,g*(1.25+wag)*L)}for(const l of['leg','legF','legB']){const b=B[l+n];if(b)add(b,four?(l==='legF'?-.9:.9)*L:.15*L,0,g*(four?1.15:.42)*L+wag*L)}for(const l of['shin','shinF','shinB'])add(B[l+n],four?0:wag*.6*L,0,0)}add(B.head,-.35*L*(four?.4:1),0,0)}
   if(md==='roll'||md==='wrap'){const f=pit;for(const n of['L','R']){const b=B['leg'+n];if(b)b.rotation.x+=Math.sin(t*26+(n==='L'?0:PI))*.35*f}}
   for(const p of out.papers)if(p.t<1){p.t=Math.min(1,p.t+dt*7);const u=p.t;p.m.scale.copy(p.s0).multiplyScalar(1+(1-u)*.9)}},
  get squash(){return sq},dispose(){for(const p of out.papers)p.m.parent&&p.m.parent.remove(p.m);R.remove(ol,wl,sh);c.dispose()}};
 return out}
