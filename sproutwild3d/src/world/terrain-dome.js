/* King Bibi's Iron Dome: riveted iron hexagons over the Gloom, held down by iron feet. It is SOLID until he drops it, and has two gates, where the roads
   meet it. The gates stay shut until you have three Sigils. When the dome falls, the plates let go from the top down; the feet and the open gates stay.
   G.world.dome (all of it works at any time, and says "nothing in the way" once the dome is down):
   standing    the dome is up · closed: up, and both gates shut · gatesOpen: up, and you may walk in through a gate
   inside(x,z) is this spot of ground under the dome (never, once it is down) · inner(pos) the same for a body at pos.y · side(pos) for one that has just been set down
   bars(x,z)   the spot is under the shut dome and the player is not: send nobody there
   gate(pos)   the nearest gate {x,y,z,nx,nz}: n points out of the dome, along the road · way(pos,to) that gate if the wall is between pos and to, else null
   keepOut(pos,vel,r,was) pushes a body out of the wall and back to its own side. was: is it an inside body? Left out, it is on the player's side. true if it touched
   hold(pos,r,height,was,vel) what keepOut is made of: gives back the side it is on now, and fills hit{on,v,x,y,z}
   wall(x,z,y,r) is there wall within r of here (feet and posts too) · cuts(x,y,z) this point of something in flight is in the wall · ring(x,y,z,k) the plates ring and glow round a point, k 0..1
   event gates{near}: they have just opened. Saved in save.d.world: dome, gates (counted open for an older save), told, gs (gates you have seen unfold), iron. */
import {THREE,box,part,heightAt,noise,blend,open as clear,Mark} from './terrain-parts.js';import {merge} from '../core/kit.js';import {ROADS} from '../core/height.js';import {ROCK,U,FOG,fogU,patch} from './terrain-paint.js';
export const DOME={x:195,z:-285,r:104,y:6,sq:.82};
const X=DOME.x,Z=DOME.z,Y=DOME.y,R0=DOME.r,HY=R0*DOME.sq,TAU=Math.PI*2,hyp=Math.hypot,abs=Math.abs;
const sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
/* how far out the shell is at height y */
const Rat=y=>{if(y<=Y)return R0;const k=(y-Y)/HY;return k>=1?0:R0*Math.sqrt(1-k*k)};
const under=(x,z,m=0)=>{const dx=x-X,dz=z-Z,q=dx*dx+dz*dz;if(q>=R0*R0)return false;if(q<6400)return true;const r=Rat(heightAt(x,z))-m;return q<r*r};
/* a gate is a six-sided hole: RC to a corner, AP to a side, its middle MID above the road. HALF: half the way through at foot height, HIGH: head room */
const RC=5.6,AP=RC*.866,MID=4.1,HALF=3.3,HIGH=8,POST=7.5;
const GATES=[];for(const L of ROADS)for(let i=1;i<L.length;i++){const[a,b]=L[i-1],[c,d]=L[i];if(under(a,b)===under(c,d))continue;let lo=0,hi=1;const s=under(a,b);for(let k=0;k<24;k++){const m=(lo+hi)/2;if(under(a+(c-a)*m,b+(d-b)*m)===s)lo=m;else hi=m}
 const x=a+(c-a)*lo,z=b+(d-b)*lo,l=hyp(x-X,z-Z);GATES.push({i:GATES.length,x,y:heightAt(x,z),z,nx:(x-X)/l,nz:(z-Z)/l,k:0,want:0,flash:0})}
export function createDome(G,W){const g=new THREE.IcosahedronGeometry(1,8),p=g.attributes.position,keep=[],bary=[],cen=[];
 for(let i=0;i<p.count;i+=3){if(Math.max(p.getY(i),p.getY(i+1),p.getY(i+2))<-.08)continue;for(let k=0;k<3;k++){keep.push(p.getX(i+k),p.getY(i+k),p.getZ(i+k));bary.push(k===0?1:0,k===1?1:0,k===2?1:0);cen.push(p.getY(i),p.getY(i+1),p.getY(i+2))}}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(keep,3));q.setAttribute('aB',new THREE.Float32BufferAttribute(bary,3));q.setAttribute('aC',new THREE.Float32BufferAttribute(cen,3));
 /* the frame of each gate: sideways T, up along the shell B, outward N, all from its middle C */
 for(const o of GATES){const y=o.y+MID,r=Rat(y);o.C=new THREE.Vector3(X+o.nx*r,y,Z+o.nz*r);o.N=new THREE.Vector3(o.nx*r/(R0*R0),(y-Y)/(HY*HY),o.nz*r/(R0*R0)).normalize();o.B=new THREE.Vector3(0,1,0).addScaledVector(o.N,-o.N.y).normalize();o.T=new THREE.Vector3().crossVectors(o.B,o.N)}
 const V4=()=>new THREE.Vector4(0,0,0,9),uHit={value:[V4(),V4(),V4(),V4()]},uK={value:[0,0,0,0]};
 const uOpen={value:0},uLit={value:1},uSee={value:0},uP={value:new THREE.Vector3()},uPd={value:9},m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:Object.assign(fogU(),{uT:U.uT,uHaze:U.uHaze,uOpen,uLit,uN:U.uN,uHit,uK,uSee,uPd,uP,uGC:{value:GATES.map(o=>o.C)},uGT:{value:GATES.map(o=>o.T)},uGB:{value:GATES.map(o=>o.B)}}),
  vertexShader:`attribute vec3 aB;attribute vec3 aC;varying vec3 vB;varying vec3 vC;varying vec3 vN;varying vec3 vWP;
  #include <fog_pars_vertex>
  void main(){vB=aB;vC=aC;vN=normalize(position);vec4 w=modelMatrix*vec4(position,1.0);vWP=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,fragmentShader:`uniform float uT;uniform float uHaze;uniform float uOpen;uniform float uLit;uniform float uSee;uniform float uPd;uniform vec3 uP;uniform sampler2D uN;uniform vec4 uHit[4];uniform float uK[4];uniform vec3 uGC[2];uniform vec3 uGT[2];uniform vec3 uGB[2];varying vec3 vB;varying vec3 vC;varying vec3 vN;varying vec3 vWP;
  #include <fog_pars_fragment>
  void main(){float a=max(vB.x,max(vB.y,vB.z)),lo=min(vB.x,min(vB.y,vB.z)),md=1.0-a-lo,e=a-md; /* e: 0 on a seam between plates */
   for(int i=0;i<2;i++){vec3 q=vWP-uGC[i];if(dot(q,q)<49.0){float s=abs(dot(q,uGT[i])),h=abs(dot(q,uGB[i]));if(max(h,h*.5+s*.866)<${(AP+.1).toFixed(2)})discard;}} /* the holes the gates sit in */
   float cy=vB.x>=a?vC.x:(vB.y>=a?vC.y:vC.z); /* height of this plate's middle */
   float go=clamp(uOpen*2.6-(1.0-max(cy,0.0))*1.5,0.0,1.0);if(e<go*1.02&&go>0.0||go>=1.0)discard;
   float cd=length(cameraPosition-vWP);vec3 V=(cameraPosition-vWP)/cd;float fr=1.0-abs(dot(vN,V));float rib=1.0-smoothstep(.075,.1,e),ed=smoothstep(.1,.115,e)*(1.0-smoothstep(.13,.17,e));
   float c=length(vB-vec3(1.0/3.0));float riv=1.0-smoothstep(.085,.1,c);float sm=length(vec2(e-.05,fract(lo*18.0)-.5)*vec2(9.0,1.0));float bolt=(1.0-smoothstep(.2,.3,sm))*rib;
   float up=.55+.45*vN.y;vec3 iron=mix(vec3(.13,.10,.19),vec3(.36,.31,.46),up);iron=mix(iron,vec3(.62,.52,.66),max(riv,bolt*.8));
   float n=texture2D(uN,vWP.xy*.013+uT*.006).r;vec3 pane=mix(vec3(.15,.08,.30),vec3(.45,.24,.72),pow(fr,1.6)*.8+n*.25);float pulse=.5+.5*sin(uT*.7-vN.y*9.0);
   vec3 col=mix(pane,iron,max(rib,riv));col=mix(col,vec3(.72,.38,1.0),ed*(.25+.45*pulse));col*=uLit;float out1=gl_FrontFacing?1.0:.62;
   float al=mix((.2+.42*fr)*out1,.93*mix(1.0,.8,1.0-out1),max(rib,riv));al=max(al,ed*.6);
   /* where something touched it: a glow under the hand, a ring running out through the iron, and a fine web of small plates lit by both */
   float hot=0.0,web=0.0;for(int i=0;i<4;i++){float t=uHit[i].w;if(t>1.3)continue;float d=length(vWP-uHit[i].xyz);if(d>22.0)continue;float f=1.0-t/1.3,w=(d-t*15.0)/(.35+t*1.3);hot+=uK[i]*f*(exp(-w*w)+.9*exp(-d*d*.55));web+=uK[i]*f*exp(-d*.22);}
   web+=.34*(1.0-smoothstep(2.0,11.0,length(vWP-uP))); /* it shows itself a little as you come up to it */
   if(web>.01){vec2 h=vec2(atan(vWP.x-${X}.0,vWP.z+${-Z}.0)*98.0,vWP.y)/1.15;if(vN.y>.62)h=vWP.xz/1.4;vec2 s=vec2(1.0,1.732),A=mod(h,s)-s*.5,B=mod(h-s*.5,s)-s*.5;vec2 g=dot(A,A)<dot(B,B)?A:B;g=abs(g);float x=max(dot(g,s*.5),g.x);web*=smoothstep(.40,.47,x);}
   float glow=min(1.4,hot*.8+web*1.1);col+=vec3(.72,.46,1.0)*glow;al=min(1.0,al+glow*.6);
   al*=1.0-uSee*.8*smoothstep(-1.0,1.5,uPd-cd);gl_FragColor=vec4(col,al); /* when the camera is on the other side you see yourself through it */
  ${FOG()}
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
 const D=new THREE.Mesh(q,m);D.position.set(X,Y,Z);D.scale.set(R0,HY,R0);D.renderOrder=4;D.name='dome';G.scene.add(D);

 /* ---- the iron feet that hold it down. They stand on the shell's own line, and none stands in a gate ---- */
 const iron=(px,py,pz,nx,ny,nz)=>blend('#352e4a','#776b92',ny*.4+.3+abs(nz)*.2+py/20+noise(px,py)*.2),M=Mark(G,W,'domefeet'),feet=[],solids=[];
 for(let i=0;i<22;i++){const a=i/22*6.28319,sa=Math.sin(a),ca=Math.cos(a);let r=R0;for(let k=0;k<4;k++)r=Rat(heightAt(X+sa*r,Z+ca*r)+3);const x=X+sa*r,z=Z+ca*r,h=heightAt(x,z);if(!clear(x,z,3)||x>400||GATES.some(o=>hyp(o.x-x,o.z-z)<14))continue;feet.push(a);
  M.rock(box(4.6,11,3.2).toNonIndexed(),iron,{p:[x,h+2,z],r:[0,a,0]});M.rock(box(5.6,1.2,4.2),'#8a7a9c',{p:[x,h+6.8,z],r:[0,a,0]});for(const s of[-1,1])for(const y of[1,4.4])M.rock(new THREE.OctahedronGeometry(.45),'#b8a4c4',{p:[x+sa*1.6+ca*s*1.5,h+y,z+ca*1.6-sa*s*1.5]});M.glow(box(3,.35,.2),'#a060ff',{p:[x+sa*1.65,h+2.8,z+ca*1.65],r:[0,a,0]});/* lighter edges and cross straps, so it reads as a pillar up close and at night */for(const s of[-1,1])for(const f of[-1,1])M.rock(box(.55,10.8,.55),'#857798',{p:[x+ca*s*2.15+sa*f*1.5,h+2,z-sa*s*2.15+ca*f*1.5],r:[0,a,0]});M.rock(box(4.9,.7,3.5),'#75678c',{p:[x,h+.35,z],r:[0,a,0]});M.glow(box(3,.35,.2),'#a060ff',{p:[x-sa*1.65,h+2.8,z-ca*1.65],r:[0,a,0]});solids.push({x,z,r:2.6})}M.done();

 /* ---- the gates: two bigger feet, a six-sided iron frame between them, and six plates that meet in the middle. Open, they fold out like a flower ---- */
 const SHUT=new THREE.Color(.62,.3,1),OPEN=new THREE.Color(1,.82,.42),HOT=new THREE.Color(1.5,1.3,1.8),gm=new THREE.Matrix4(),qx=new THREE.Quaternion(),qz=new THREE.Quaternion(),eu=new THREE.Vector3(),one=new THREE.Vector3(1,1,1),AX=new THREE.Vector3(1,0,0),AZ=new THREE.Vector3(0,0,1);
 const tri=(w,h,t,b)=>{/* one plate: hinge along x, point at +y, a low peak in the middle of its outer face */const v=[[-w,0,0],[w,0,0],[0,h,0]],o=[],c=[0,h*.36,t+b],f=v.map(a=>[a[0]*.93,a[1]*.93+h*.024,t]);for(let i=0;i<3;i++){const j=(i+1)%3;o.push(...v[i],...v[j],...f[j],...v[i],...f[j],...f[i]);o.push(...f[i],...f[j],...c);o.push(...v[j],...v[i],0,h*.36,-t*.6)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o,3));g.computeVertexNormals();return g};
 const plate=merge([part(tri(RC*.5,AP,.34,.42),(px,py,pz,nx,ny,nz)=>blend('#332a4a','#7d6f98',.22+nz*.4+ny*.22+py*.03)),part(new THREE.OctahedronGeometry(.42),'#b8a4c4',{p:[0,AP*.36,.78]}),part(new THREE.OctahedronGeometry(.24),'#b8a4c4',{p:[-1.7,.5,.36]}),part(new THREE.OctahedronGeometry(.24),'#b8a4c4',{p:[1.7,.5,.36]})]);
 const el=hyp(RC*.5,AP),ea=Math.atan2(RC*.5,AP),seam=merge([-1,1].map(s=>part(box(.2,el*.8,.16),'#ffffff',{p:[s*RC*.25*.88,AP*.5*1.02,.38],r:[0,0,s*ea]})).concat(part(box(RC*.5,.14,.14),'#ffffff',{p:[0,.62,.42]})));
 for(const o of GATES){const grp=o.group=new THREE.Group(),R=[],L=[];gm.makeBasis(o.T,o.B,o.N).setPosition(o.C);grp.matrix.copy(gm);grp.matrixAutoUpdate=false;grp.name='domegate';
  for(let i=0;i<6;i++){const a=i*TAU/6,sx=Math.sin(a),cy=Math.cos(a);/* every second bar a hair thinner: where two meet their faces do not fight. The lowest one lies deeper, or it stands out of the steep road at the north gate */R.push(part(box(RC+.75,1.15,i%2?1.7:1.64).toNonIndexed(),iron,{p:[sx*(AP+.5),cy*(AP+(i===3?.85:.5)),0],r:[0,0,-a]}));if(i!==3)L.push(part(box(RC*.62,.2,.16),'#ffffff',{p:[sx*(AP+.52),cy*(AP+.52),.9],r:[0,0,-a]}));const b=a+TAU/12;if(i!==2&&i!==3)R.push(part(new THREE.OctahedronGeometry(.85),'#8a7a9c',{p:[Math.sin(b)*(RC+.6),Math.cos(b)*(RC+.6),.35]}))}
  for(const s of[-1,1]){R.push(part(box(3.4,17,3.9).toNonIndexed(),iron,{p:[s*POST,-1.4,0]}),part(box(4.5,1.5,5),'#8a7a9c',{p:[s*POST,7.4,0]}),part(box(3,1.3,3.4),'#6a5c80',{p:[s*POST,8.7,0]}),part(box(3.9,.8,4.4),'#75678c',{p:[s*POST,-1.7,0]}));for(const t of[-1,1])for(const f of[-1,1])R.push(part(box(.6,16.8,.6),'#857798',{p:[s*POST+t*1.6,-1.4,f*1.85]}));for(const y of[-.4,5.6])for(const t of[-1,1])R.push(part(new THREE.OctahedronGeometry(.42),'#b8a4c4',{p:[s*POST+t*1.15,y,2]}));
   for(const f of[1,-1])L.push(part(box(.7,4.6,.2),'#ffffff',{p:[s*POST,2.6,f*1.98]}));L.push(part(box(2.6,.42,3.0),'#ffffff',{p:[s*POST,9.45,0]}))}
  /* iron cheeks fill the corners between the frame and the feet */
  {const f=[],t=(...v)=>f.push(...v[0],...v[1],...v[2],...v[2],...v[1],...v[0]);for(const s of[-1,1])for(const u of[-1,1])for(const z of[.45,-.45])t([s*5.7,0,z],[s*6.3,u*6.1,z],[s*2.6,u*6.1,z]),t([s*5.7,0,z],[s*6.3,0,z],[s*6.3,u*6.1,z]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(f,3));g.computeVertexNormals();R.push(part(g,(px,py,pz,nx,ny,nz)=>blend('#2a2340','#584e74',.3+py*.05)))}
  const fr=new THREE.Mesh(merge(R),ROCK);o.fr=fr;fr.receiveShadow=true;o.mat=patch(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),{key:'lamp',far:.75});o.mat.color.copy(SHUT);const li=new THREE.Mesh(merge(L),o.mat);
  o.pl=new THREE.InstancedMesh(plate,ROCK,6);o.se=new THREE.InstancedMesh(seam,o.mat,6);o.pl.receiveShadow=true;o.pl.frustumCulled=o.se.frustumCulled=false;o.sph=new THREE.Sphere(o.C,15);grp.add(fr,li,o.pl,o.se);G.scene.add(grp);
  for(const s of[-1,1]){solids.push({x:o.x+o.T.x*s*POST,z:o.z+o.T.z*s*POST,r:2.1},{x:o.x+o.T.x*s*4.9,z:o.z+o.T.z*s*4.9,r:1})}grp.updateMatrixWorld(true);pose(o)}
 function pose(o){for(let i=0;i<6;i++){const a=i*TAU/6,k=Math.max(0,Math.min(1,o.k*1.7-((i+1)%6)*.14)),f=k<=0?0:k>=1?1:1-Math.pow(1-k,3)*Math.cos(k*5);qz.setFromAxisAngle(AZ,Math.PI-a);qx.setFromAxisAngle(AX,f*(i===0?1.75:i===3?2.05:1.62));eu.set(Math.sin(a)*AP,Math.cos(a)*AP,0);gm.compose(eu,qz.multiply(qx),one);o.pl.setMatrixAt(i,gm);o.se.setMatrixAt(i,gm)}o.pl.instanceMatrix.needsUpdate=o.se.instanceMatrix.needsUpdate=true}

 /* ---- how solid it is ---- */
 let to=0,k=0,had=null,first=true,calm=0,slot=0;const wsave=()=>G.save.d.world=G.save.d.world||{},hit={on:false,v:0,x:0,y:0,z:0};
 const opened=()=>{const d=G.save&&G.save.d;return!!d&&(d.sigils.length>=3||!!(d.world&&d.world.gates))};
 /* feet and gate posts stand out from the shell. A smooth swelling, so that you slide round them */
 const bump=(x,z,l,shut)=>{let b=0;const a=Math.atan2(x-X,z-Z);for(let i=0;i<feet.length;i++){let s=abs(a-feet[i]);if(s>Math.PI)s=TAU-s;if((s*=l)<7)b=Math.max(b,1.9*(1-sm(2,7,s)))}
  for(const o of GATES){const u=abs((x-o.x)*o.T.x+(z-o.z)*o.T.z);if(u<16&&(x-o.x)*o.nx+(z-o.z)*o.nz>-12)b=Math.max(b,(shut?.9:0)*(1-sm(3.6,5.4,u))+2.3*sm(3.8,5.6,u)*(1-sm(9.2,15.5,u)))}return b};
 const inner=(p,m=0)=>{if(to)return false;const dx=p.x-X,dz=p.z-Z,r=Rat(p.y)-m;return r>0&&dx*dx+dz*dz<r*r};
 function hold(p,r,h,was,v){hit.on=hit.top=false;if(to)return false;const dx=p.x-X,dz=p.z-Z,l2=dx*dx+dz*dz;if(l2>12100||p.y>Y+HY+r)return false;const l=Math.sqrt(l2)||.001,here=l-Rat(p.y),op=opened();
  if(was){if(l-Rat(p.y+h)<-6)return true;if(!op||here>5)return here<0}else{if(here>6)return false;if(op&&here<-6&&p.y<Y+45)return true}
  const top=p.y>Y+HY*.6,b=top?0:bump(p.x,p.z,l,!op);let need=was?l-Rat(p.y+h)+r+b*.75:b+r-here;if(need<=0)return was;
  if(op)for(const o of GATES){const gx=p.x-o.x,gz=p.z-o.z,u=gx*o.T.x+gz*o.T.z,y=p.y-o.y;if(abs(u)>9||gx*o.nx+gz*o.nz<-12||gx*gx+gz*gz>200||y>HIGH+1.5)continue;
   const side=abs(u)-(HALF-r+Math.max(0,abs(here)-1)*.9);if(side>=need)break; /* nearer the wall than the way through */
   if(side>0){const s=u<0?1:-1;p.x+=o.T.x*s*side;p.z+=o.T.z*s*side;if(v){const n=(v.x*o.T.x+v.z*o.T.z)*s;if(n<0){v.x-=o.T.x*s*n;v.z-=o.T.z*s*n}}}if(y+h>HIGH){p.y=o.y+HIGH-h;if(v&&v.y>0)v.y=0}return here<0}
  hit.on=true;hit.v=0;let nx=dx/l,nz=dz/l;
  if(top&&!was){hit.top=true;/* from above: up out of it, then down the outside */const c=1/Math.sqrt((l/(R0+r))**2+((p.y-Y)/(HY+r))**2);p.x=X+dx*c;p.z=Z+dz*c;p.y=Y+(p.y-Y)*c;const ny=(p.y-Y)/(HY*HY),nh=l/(R0*R0),q=hyp(ny,nh),a=nh/q,e=ny/q;if(v){const n=v.x*nx*a+v.z*nz*a+v.y*e;if(n<0){hit.v=-n;v.x-=nx*a*n;v.z-=nz*a*n;v.y-=e*n}const o=v.x*nx+v.z*nz,w=5*e;if(o<w){v.x+=nx*(w-o);v.z+=nz*(w-o)}}}
  else{const s=was?-1:1;p.x+=nx*s*need;p.z+=nz*s*need;if(v){const n=(v.x*nx+v.z*nz)*s;if(n<0){hit.v=-n;v.x-=nx*s*n;v.z-=nz*s*n}}}
  hit.x=p.x-nx*(was?-r:r);hit.z=p.z-nz*(was?-r:r);hit.y=p.y+h*.6;return was}
 const ring=(x,y,z,s=.6)=>{const o=uHit.value[slot];const l=hyp(x-X,z-Z)||1,r=Rat(y);o.set(X+(x-X)/l*r,y,Z+(z-Z)/l*r,0);uK.value[slot]=s;slot=(slot+1)%4;for(const o of GATES)if(hyp(o.x-x,o.z-z)<7.5)o.flash=Math.max(o.flash,s)};

 const set=(v,now)=>{to=v?1:0;if(now)k=to},pp=()=>G.player.pos,snd=(n,o)=>G.audio&&G.audio.play&&G.audio.play(n,o),P0=new THREE.Vector3(),fs=new THREE.Frustum(),fm=new THREE.Matrix4();
 const dome={DOME,gates:GATES,hit,hold,ring,inner:p=>inner(p),side:p=>inner(p,opened()?0:4),get isOpen(){return to===1},get mesh(){return D},get standing(){return!to},get closed(){return!to&&!opened()},get gatesOpen(){return!to&&opened()},
  inside:(x,z)=>!to&&under(x,z),bars:(x,z)=>!to&&!opened()&&under(x,z)&&!(G.player&&inner(pp())),
  gate(p){let b=GATES[0],m=1e9;for(const o of GATES){const d=hyp(o.x-p.x,o.z-p.z);if(d<m){m=d;b=o}}return b},
  way(p,t){return!to&&under(t.x,t.z)&&!inner(p)?dome.gate(p):null},
  wall(x,z,y,r=0){if(to)return false;const l=hyp(x-X,z-Z),d=abs(l-Rat(y));if(d>r+2.4)return false;if(opened())for(const o of GATES)if(abs((x-o.x)*o.T.x+(z-o.z)*o.T.z)<HALF-r&&hyp(x-o.x,z-o.z)<12)return false;return d<r+bump(x,z,l,true)},
  cuts(x,y,z){if(to||abs(hyp(x-X,z-Z)-Rat(y))>.25||y>Y+HY)return false;if(opened())for(const o of GATES)if(abs((x-o.x)*o.T.x+(z-o.z)*o.T.z)<HALF&&y<o.y+HIGH&&hyp(x-o.x,z-o.z)<9)return false;return true},
  keepOut(p,v,r=.35,was){hold(p,r,1.2,was===undefined?!!(G.player&&inner(pp())):was,v);return hit.on},
  open(now){if(to&&!now)return;set(1,now);wsave().dome=1},close(){set(0,true)},
  update(dt){if(k<to){k=Math.min(1,k+dt/6)}uOpen.value=k;D.visible=k<1;if(G.sky&&G.sky.isNight!==undefined)uLit.value+=((G.sky.isNight?.45:1)-uLit.value)*Math.min(1,dt*.5);
   for(const h of uHit.value)if(h.w<2)h.w+=dt;
   /* the feet are real posts once there is no wall round them */
   if(had!==to){had=to;for(const s of solids){if(s.off){s.off();s.off=null}if(to)s.off=W.addCollider(s)}}
   if(!G.player||!G.save)return;const c=G.camera.position,P=pp(),pi=inner(P);uP.value.copy(P);uP.value.y+=1;uPd.value=hyp(c.x-P.x,c.y-P.y-1,c.z-P.z);{const see=!to&&uPd.value<18&&inner(c)!==pi?1:0;uSee.value+=(see-uSee.value)*Math.min(1,dt*9)}
   const op=to||opened(),w=wsave();fm.multiplyMatrices(G.camera.projectionMatrix,G.camera.matrixWorldInverse);fs.setFromProjectionMatrix(fm);
   /* they unfold in front of you, the first time you are near enough to see it. A gate you cannot see is simply open */
   for(const o of GATES){const d=hyp(o.x-P.x,o.z-P.z),far=hyp(o.x-c.x,o.z-c.z);if(!op){o.want=0;o.k=0}else if(!o.want&&(to||(w.gs|0)&1<<o.i||d<75&&G.playing)){o.want=1;if(to||(w.gs|0)&1<<o.i)o.k=1;else w.gs=(w.gs|0)|1<<o.i}
    o.group.visible=far<330&&fs.intersectsSphere(o.sph);o.fr.castShadow=far<80;o.pl.castShadow=far<45;if(o.k<o.want){const a=o.k;o.k=Math.min(1,o.k+dt/2.6);for(let i=0;i<6;i++)if(a*1.7<=i*.14&&o.k*1.7>i*.14&&d<110){snd('hit_metal',{pos:o.C,vol:.8,rate:.5+i*.05});if(d<30&&G.fx.shake)G.fx.shake(.12)}if(a<.62&&o.k>=.62&&d<110){snd('thud',{pos:o.C});P0.copy(o.C);P0.y-=MID-.4;G.fx.burst&&G.fx.burst('dust',P0,{n:26,size:1.8});P0.addScaledVector(o.N,1);P0.y+=MID;G.fx.burst&&G.fx.burst('light',P0,{color:'#ffd98a',n:40,size:1.4})}}
    if(o.k!==o.shown){o.shown=o.k;pose(o)}const pu=.82+.18*Math.sin(U.uT.value*(o.k>.5?1.1:2.1));o.mat.color.copy(SHUT).lerp(OPEN,sm(.15,.7,o.k)).multiplyScalar(pu);if(o.flash>.01){o.flash*=Math.max(0,1-dt*2.4);o.mat.color.lerp(HOT,Math.min(1,o.flash))}}
   /* once: word that a gate is open, unless you are close enough to watch it */
   if(op&&!to&&!w.told&&G.playing){const B=G.battle;calm=B&&(B.active||B.guardian)||G.player.frozen||G.story&&G.story.busy||G.ui&&G.ui.meeting?0:calm+dt;if(calm>1.2){calm=0;w.told=1;const o=dome.gate(P),near=hyp(o.x-P.x,o.z-P.z)<75;G.emit('gates',{near});if(!near&&G.ui&&G.ui.toast)G.ui.toast('A gate in the IRON DOME is open.')}}}};
 /* older saves had an open dome. Whoever has been in, or stands in it, or came out at the Peak, finds the gates open */
 G.on('domeDown',()=>dome.open());G.on('newgame',()=>{set(0,true);wsave().iron=1;calm=0;for(const o of GATES){o.k=o.want=0}});
 G.on('loaded',()=>{const d=G.save.d,w=wsave(),q=d.pos;set(!!(w.dome||d.flags&&(d.flags.domeDown||d.flags.dome)),true);calm=0;if(d.posts.GLOOM||d.sigils.includes('GOLD SIGIL')||!w.iron&&d.posts.PEAK||q&&isFinite(q[0])&&under(q[0],q[1],4))w.gates=1;w.iron=1;for(const o of GATES){o.k=o.want=0}});
 G.on('ready',()=>{const s=G.sky,f=s&&s.domeDown;if(f)s.domeDown=function(){dome.open();return f.apply(s,arguments)};
  /* nothing grows right against the iron, so there is nothing to catch on as you go along it */
  if(G.flora&&G.flora.clearArea)for(let a=0;a<TAU;a+=.034){const r=Rat(heightAt(X+Math.sin(a)*100,Z+Math.cos(a)*100))+1.5;G.flora.clearArea(X+Math.sin(a)*r,Z+Math.cos(a)*r,2.7)}
  for(const o of GATES)G.flora&&G.flora.clearArea&&(G.flora.clearArea(o.x,o.z,10),G.flora.clearArea(o.x+o.nx*7,o.z+o.nz*7,8));for(const s of solids)G.flora&&G.flora.clearArea&&G.flora.clearArea(s.x,s.z,s.r+.4);
  /* what is written on it */
  const at=new THREE.Vector3();G.interact.add({r:2.7,pri:-1.2,long:1,label:'Read the plate',pos(){if(to)return null;const p=pp(),l=hyp(p.x-X,p.z-Z);if(l>112||l<80||p.y>Y+HY*.6)return null;const pi=inner(p),r=Rat(p.y),d=abs(l-r);if(d>5||!dome.wall(p.x,p.z,p.y,2))return null;at.set(p.x+(p.x-X)/l*(pi?.8:-.8),p.y,p.z+(p.z-Z)/l*(pi?.8:-.8));return at},
   fn(){const p=pp();ring(p.x,p.y+1.2,p.z,.7);snd('hit_metal',{pos:p,vol:.4,rate:.6});G.ui.say('',["IRON DOME, by order of KING BIBI. 'Temporary.'"])}})});
 return dome}
