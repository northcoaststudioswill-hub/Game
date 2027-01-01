/* The Great Lantern's living parts: flame, glass, rings, beam. It is dim until save.d.flags.lit, then grows with every Sigil and every ten buddies shown the light. */
import {THREE,part,merge,ball,cone,cyl,tor,GLOWMAT,damp,box} from '../core/kit.js';import {SPOTS} from '../core/data.js';import {Place,NIGHT} from './home-kit.js';import {lanternBag} from './home-models.js';
const SC=1.18;
export function createLantern(G){const[x,z]=SPOTS.lantern,y=G.world.heightAt(x,z),P=new Place(G,x,z,1200,110),root=new THREE.Group();root.position.set(x,y,z);root.scale.setScalar(SC);G.scene.add(root);
 P.set(shift(lanternBag(),x,y,z));
 function shift(b,x,y,z){const M=new THREE.Matrix4().makeScale(SC,SC,SC).setPosition(x,y,z);for(const k of['m','d','g'])for(const g of b[k])g.applyMatrix4(M);for(const h of b.halo){h[0]=h[0]*SC+x;h[1]=h[1]*SC+y;h[2]=h[2]*SC+z;h[3]*=SC;h[6]=(h[6]||0)*SC}return b}
 const core=new THREE.Mesh(merge([part(ball(.95,2),'#ffb840',{s:[1,1.1,1]}),part(cone(.86,1.9,10),'#ffb840',{p:[0,1.35,0]}),part(ball(.62,1),'#fff6d0',{p:[0,-.12,0],s:[1.2,1.2,1.2]}),part(cone(.4,1.1,8),'#ffe27a',{p:[.52,.75,.2],r:[0,0,-.25]}),part(cone(.36,1,8),'#ffe27a',{p:[-.5,.7,-.2],r:[0,0,.28]})]),GLOWMAT.clone());core.position.y=6.1;root.add(core);
 /* glass: a tapered body, brighter low down, one pane broken out where the crack runs */
 const gg=new THREE.CylinderGeometry(2.4,1.72,4.9,8,3,true,.39);gg.deleteAttribute('uv');{const p=gg.attributes.position,c=new Float32Array(p.count*3),C=new THREE.Color();for(let i=0;i<p.count;i++){const k=1-Math.abs(p.getY(i)+.7)/3.4;C.set('#ff9a30').lerp(new THREE.Color('#ffe490'),Math.max(0,k));const s=.72+.28*Math.max(0,k);c[i*3]=C.r*s;c[i*3+1]=C.g*s;c[i*3+2]=C.b*s}gg.setAttribute('color',new THREE.BufferAttribute(c,3))}
 const glass=new THREE.Mesh(gg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));glass.position.y=6.55;glass.renderOrder=4;root.add(glass);
 const ringG=part(tor(1,.022,56),'#ffe27a',{r:[Math.PI/2,0,0]}),rings=new THREE.InstancedMesh(ringG,GLOWMAT,6);rings.frustumCulled=false;rings.count=0;root.add(rings);
 /* the beam: a tall soft cone of light, only when the Lantern is strong */
 const bg=new THREE.CylinderGeometry(3.4,1.1,60,14,6,true);bg.translate(0,30,0);const beam=new THREE.Mesh(bg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying float h;varying float f;void main(){h=position.y/60.;vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*vec3(position.x,0.,position.z));f=abs(dot(n,normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float k;varying float h;varying float f;void main(){gl_FragColor=vec4(vec3(1.,.8,.42)*k*pow(1.-h,1.6)*smoothstep(0.,.09,h)*f*f*f,1.);}'}));beam.position.y=14.6;beam.renderOrder=7;beam.visible=false;root.add(beam);
 const head=new THREE.Vector3(x,y+7.6,z),glow=G.sky&&G.sky.addGlow?G.sky.addGlow(head,{color:'#ffc860',r:15,k:.12,flicker:.04,land:1}):null;
 const S={place:P,power:.1,pulse:0,head,get goal(){const d=G.save.d;if(!d.flags.lit&&!d.sigils.length)return .1;return Math.min(1,.42+d.sigils.length*.13+Math.min(5,Math.floor(d.shown/10))*.02)},ringsN:()=>Math.min(6,Math.floor(G.save.d.shown/10)),
  /* a celebration: rings of light run out over the ground */
  shine(big){S.pulse=big?1.6:1;const v=new THREE.Vector3(x,y+6,z),f=new THREE.Vector3(x,y+.4,z);G.fx.burst&&G.fx.burst('light',v,{color:'#ffe070',n:big?60:26,size:1.2});G.fx.ring&&G.fx.ring(f,{color:'#ffd94d',r:big?26:14,t:big?1.6:1.1});G.audio.play('lantern',{pos:v})}};
 const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3();let last='',gk=-1;
 S.snap=()=>{S.power=S.goal;S.pulse=0};
 S.update=dt=>{const t=G.time,d=G.save.d,on=!!(d.flags.lit||d.sigils.length);S.power=damp(S.power,S.goal,1.1,dt);S.pulse=Math.max(0,S.pulse-dt*.55);const k=Math.min(1.25,S.power+S.pulse*.5),fl=1+Math.sin(t*7.3)*.03+Math.sin(t*11.9)*.025;
  P.uL.value=on?d.sigils.length:-.5;P.near();
  const cs=.42+.62*k;core.scale.set(cs*fl,cs*(1+Math.sin(t*5.1)*.05)*(.8+.3*k),cs*fl);core.rotation.y=t*.7;core.material.color.setRGB(.34+.78*k,.24+.86*k,.32+.7*k);
  {const w=Math.min(1,k*1.25),g=(.2+.85*w)*fl;glass.material.color.setRGB(g*(.62+.42*w),g*(.55+.47*w),g*(1.5-.5*w));glass.material.opacity=.7+.1*w}
  const b=Math.max(0,k-.62)*1.5;beam.visible=b>.01;beam.material.uniforms.k.value=b*(.16+.5*NIGHT.uN.value);
  const n=S.ringsN();rings.count=n;rings.visible=n>0;if(n){for(let i=0;i<n;i++){const r=3.15+(i%3)*.32,yy=5.1+i*.72+Math.sin(t*.9+i)*.12;e.set(Math.sin(t*.5+i*1.9)*.17,t*.3*(i%2?1:-1),Math.cos(t*.43+i)*.17);q.setFromEuler(e);p.set(0,yy,0);s.set(r,1.6,r);M.compose(p,q,s);rings.setMatrixAt(i,M)}rings.instanceMatrix.needsUpdate=true}
  if(glow&&Math.abs(k-gk)>.02){gk=k;glow.set({k:.1+k*1.25,r:8+k*12})}
  /* loose motes rise off the roots once it is awake */
  if(on&&G.playing&&(S.mt=(S.mt||0)-dt)<0){S.mt=1.3-.8*S.power;if(Math.hypot(G.player.pos.x-x,G.player.pos.z-z)<46){const a=Math.random()*6.283,r=4+Math.random()*7;p.set(x+Math.sin(a)*r,y+.5,z+Math.cos(a)*r);G.fx.burst&&G.fx.burst('light',p,{color:'#ffe27a',n:2,size:.5})}}};
 G.on('offered',()=>S.shine(false));G.on('guardianLit',()=>S.shine(true));G.on('calmed',()=>{const d=G.save.d;if(d.shown&&d.shown%10===0)S.shine(true)});
 for(const ev of['newgame','loaded'])G.on(ev,()=>S.snap());
 return S}
