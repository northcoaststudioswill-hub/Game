/* What a level looks like: Will's own code at three in the morning. createDraw(G,W,S,species) builds one scene and moves it from what the rules say.
   What moves apart from the ground (the live cables, the line you fly, keys, red walls, windows, the wind) is in level-things.js.
   Blocks are pages of code, cables are thick as trees, the sun is a bottom because he was going to do it later, and to the right the night ends
   and so does the paint: teal and cream squares, `1m`. */
import {THREE,part,merge,box,ball,cyl,cone,tor,rng,clamp,damp,lerp,MAT,GLOWMAT} from '../core/kit.js';import {sp,TYPES} from '../core/data.js';import {airPose} from './level-pose.js';import {createThings} from './level-things.js';
const V3=THREE.Vector3,CODE=['#ff7f9d','#ffd257','#63e0c6','#8ea6ff','#ffa35a','#cfc6ff'],TEAL='#3fc4b4',CREAM='#f7e8c4',INK='#1a1638',TOPC='#dcb77e';
const Z0=-2.1,Z1=1.15; /* the blocks go from here to here in depth; the buddy runs at 0 */
const C1=new THREE.Color(),C2=new THREE.Color(),mix=(a,b,k)=>C1.set(a).lerp(C2.set(b),clamp(k,0,1)).clone();
/* ---- words on cardboard, all in one small picture ---- */
const WORDS=['// TODO: art','// why does this work','// sorry','// hotfix','SPACE','DO NOT TURN OFF','1m','// 3:12 am','Are you sure?','Really sure?','(Not responding)','// will tidy later','// no floor yet','OK','F5','// fast = no walls'],NW=WORDS.length;
function signs(){const c=document.createElement('canvas');c.width=512;c.height=64*NW;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';
 WORDS.forEach((w,i)=>{const y=i*64,win=i>=8&&i<=10,key=i===4||i===14,ok=i===13;g.fillStyle=i===6?TEAL:win?'#f4ecd8':key?'#fff6e0':ok?'#8ea6ff':'#c99a5e';g.fillRect(0,y,512,64);if(!win&&!key){g.strokeStyle=i===6?'#2a9d90':ok?'#5a6fd0':'#a87a44';g.lineWidth=5;g.strokeRect(3,y+3,506,58)}g.fillStyle=i===6?CREAM:win||key||ok?'#1a1638':'#2a1a12';let f=44;do{g.font=`900 ${f}px ui-monospace,Menlo,Consolas,monospace`;f-=2}while(g.measureText(w).width>470);g.fillText(w,256,y+34)});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
export const flat=(i,w,h,o)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let k=0;k<4;k++){u.setY(k,1-(i+(1-u.getY(k)))/NW);if(o.crop)u.setX(k,.5+(u.getX(k)-.5)*o.crop)}const m=new THREE.Matrix4().compose(new V3(...o.p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r||[0,0,0]))),new V3(1,1,1));g.applyMatrix4(m);return g.toNonIndexed()};
const tube=(pts,r,col,n=24,m=7)=>part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),n,r,m),col);
/* a bottom, in four strokes: two cheeks, the line between, and the wink above it */
const bottom=(x,y,z,s,r,col)=>{const q=(...p)=>p.map(([a,b])=>[x+a*s,y+b*s,z]);return[
 tube(q([.02,.62],[-.42,.86],[-.95,.62],[-1.08,.0],[-.82,-.62],[-.35,-.82],[.0,-.55]),r,col,26),tube(q([-.02,.62],[.42,.86],[.95,.62],[1.08,0],[.82,-.62],[.35,-.82],[.0,-.55]),r,col,26),
 tube(q([0,.66],[.05,.2],[-.04,-.2],[0,-.55]),r*.9,col,12),tube(q([-.30,1.12],[0,1.0],[.30,1.12]),r*.8,col,8)]};
export function createDraw(G,W,S,species,o={}){
 const scene=new THREE.Scene(),rnd=rng(312),spec=sp(species),kinC=TYPES[spec.t[0]].l,trash=[],keep=x=>{trash.push(x);return x};
 const bgA=new THREE.Color('#1c1746'),bgB=new THREE.Color('#ff9f7a'),fog=scene.fog=new THREE.Fog('#241c52',60,160);
 const hemi=new THREE.HemisphereLight('#cfc8ff','#51408a',1.75),key=new THREE.DirectionalLight('#ffe2b8',2.5),rim=new THREE.DirectionalLight('#58e0d0',1.5);key.position.set(-4,7,9);rim.position.set(5,3,-6);scene.add(hemi,key,rim);
 /* ---- the sky: his screen. Night on the left of the course, morning on the right ---- */
 const skyM=keep(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{k:{value:0},b:{value:0},a:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 v;uniform float k,b,a;void main(){vec3 top=mix(vec3(.055,.045,.165),vec3(.36,.27,.60),k),low=mix(vec3(.25,.14,.42),vec3(1.,.62,.46),k);float y=smoothstep(.22,.95,v.y);vec3 c=mix(low,top,y)*mix(mix(.42,.8,k),1.,smoothstep(.0,.30,v.y));
   c+=vec3(.03,.17,.19)*exp(-pow(length((v-vec2(.5,.52))*vec2(a,1.))*1.7/max(1.,a*.8),2.))*(.65+.35*b)*(1.-k*.8);gl_FragColor=vec4(c,1.);}`}));const sky=new THREE.Mesh(keep(new THREE.PlaneGeometry(2,2)),skyM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
 /* ---- the ground ---- */
 const toonP=[],glowP=[],textP=[];
 const [p0,p1]=W.paint||[80,130],done=x=>x<p0?1:x<p1?.3:0; /* how much of it he got round to */
 const slab=(s,extra)=>{if(s.live&&s.thin||s.hang||s.red||s.key)return;const w=s.z-s.a,x=(s.a+s.z)/2,sl=s.u-s.t,dep=s.thin?.42:Math.min(24,s.t-s.b),short=dep<20,fin=done(x),un=!extra&&fin<rnd();
  const g=new THREE.BoxGeometry(w,dep,Z1-Z0,Math.max(1,Math.round(w/2)),s.thin?1:7,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=(p.getX(i)+w/2)/w,ty=lerp(s.t,s.u,k),v=p.getY(i)+dep/2;p.setXYZ(i,p.getX(i)+x,ty-dep+v-.16*(v/dep),p.getZ(i)+(Z0+Z1)/2)}g.computeVertexNormals();
  toonP.push(part(g,(px,py)=>{const k=clamp((lerp(s.t,s.u,(px-s.a)/w)-py)/13,0,1);return mix(un?'#2b5f70':'#3d3478','#1d174a',k)}));
  /* the lit edge you land on: a thick cream slab, a little wider than the rest */
  const cp=new THREE.BoxGeometry(w+.10,.30,Z1-Z0+.14,Math.max(1,Math.round(w/2)),1,1),q=cp.attributes.position;for(let i=0;i<q.count;i++){const k=clamp((q.getX(i)+w/2)/w,0,1);q.setXYZ(i,q.getX(i)+x,q.getY(i)-.15+lerp(s.t,s.u,k),q.getZ(i)+(Z0+Z1)/2)}cp.computeVertexNormals();
  toonP.push(part(cp,(px,py,pz,nx,ny)=>ny>.5?(un?'#d8ceb0':TOPC):un?'#33a597':'#d9964a'));
  if(s.thin){glowP.push(...[0,1,2].map(k=>part(box(w*.2,.10,.02),mix(CODE[k*2],'#241c52',.25),{p:[s.a+w*(.2+.3*k),s.t-.36,Z1+.012]})));return}
  if(un){/* not painted yet: one metre squares */
   for(let i=0;i<Math.floor(w);i++)for(let j=0;j<(short?Math.floor(dep-.5):9);j++)if((i+j)%2===0){const y=lerp(s.t,s.u,(i+.5)/w)-.9-j;glowP.push(part(box(.98,.98,.02),mix(CREAM,'#3a2f6e',.32+j*.075),{p:[s.a+(w-Math.floor(w))/2+i+.5,y,Z1+.012]}))}
   if(!short)textP.push(flat(6,.98,.61,{crop:.2,p:[s.a+(w-Math.floor(w))/2+(Math.floor(w)>>1)+.5,lerp(s.t,s.u,((Math.floor(w)>>1)+.5)/w)-1.9,Z1+.06]}));return}
  /* a page of code: line numbers, indents, and no letter anywhere */
  let ind=0;const y0=Math.min(s.t,s.u)-.72;const pages=Math.max(1,Math.floor(w/7.5)),pw=w/pages;for(let pg=0;pg<pages;pg++)for(let r=0;r<(short?Math.floor((dep-.9)/.46):22);r++){const a0=s.a+pg*pw,y=y0-r*.46,f=r/22;glowP.push(part(box(.16,.13,.02),mix('#6f64b4','#241c52',f),{p:[a0+.34,y,Z1+.012]}));if(rnd()<.13)continue;ind=clamp(ind+(rnd()<.36?1:rnd()<.45?-1:0),0,4);let px=a0+.72+ind*.42;
   for(let n=1+(rnd()*3|0);n>0;n--){const l=.35+rnd()*1.5;if(px+l>a0+pw-.25)break;glowP.push(part(box(l,.17,.02),mix(CODE[rnd()*6|0],'#241c52',.12+f*.84),{p:[px+l/2,y,Z1+.012]}));px+=l+.16}}};
 for(const s of S.solids)if(!s.fix)slab(s);
 /* screws as big as wells, at the corners he remembered */
 const screw=(x,y,z,r)=>{toonP.push(part(cyl(r,r*1.06,.16,14),'#9a93c8',{p:[x,y,z],r:[Math.PI/2,0,0]}),part(box(r*1.5,r*.26,.06),INK,{p:[x,y,z+.08],r:[0,0,rnd()*3]}))};
 for(const s of S.solids)if(!s.thin&&s.b<-20&&s.z-s.a>7&&done(s.a)>.5){screw(s.a+.62,s.t-7.4,Z1+.02,.42);screw(s.z-.62,s.u-7.4,Z1+.02,.42)}
 /* ---- behind: cables, windows he never closed, a mug ---- */
 const far=[],farGlow=[],sky2=[];
 for(let i=0;i<17;i++){const x=-34+i*21+rnd()*9,z=-9-rnd()*16,r=.55+rnd()*.95,y=15+rnd()*8,d=17+rnd()*15,c=['#4b3f94','#5b3a86','#36508f','#7a4a6c'][i%4];far.push(tube([[x-12,y+16,z-3],[x-6,y+3,z],[x+d*.35,y-13-rnd()*5,z+1],[x+d*.8,y-6,z],[x+d,y+18,z-4]],r,(px,py,pz,nx,ny)=>mix(c,ny>.3?'#a99cf0':'#2a2260',ny>.3?.35:.45),34,8))}
 const win=(x,y,z,w,h,ry)=>{const m=new THREE.Matrix4().makeRotationY(ry),put=(g,c,px,py,pz)=>{const v=new V3(px,py,pz).applyMatrix4(m);return part(g,c,{p:[x+v.x,y+v.y,z+v.z],r:[0,ry,0]})};far.push(put(box(w,h,.5),'#2a2360',0,0,0),put(box(w,h*.11+.3,.6),'#6a5cc0',0,h/2,0));for(let k=0;k<3;k++)farGlow.push(put(ball(.17+w*.008,1),['#ff7f6a','#ffd257','#6fe08a'][k],-w/2+.6+k*.62,h/2,.36));
  let ind=0;const n=Math.floor((h-1.4)/.62);for(let r=0;r<n;r++){if(rnd()<.15)continue;ind=clamp(ind+(rnd()<.4?1:-1),0,3);let px=-w/2+.8+ind*.8;for(let q=1+(rnd()*2|0);q>0;q--){const l=.8+rnd()*2.6;if(px+l>w/2-.5)break;farGlow.push(put(box(l,.27,.05),mix(CODE[rnd()*6|0],'#2a2360',.34),px+l/2,h/2-1.2-r*.62,.28));px+=l+.35}}};
 for(const[x,y,z,w,h,a]of[[-6,20,-17,12,8,.16],[4,2,-22,12,11,-.12],[45,15,-24,12,8,.2],[60,13,-20,12,9,.1],[86,18,-24,13,10,-.14],[108,14,-25,14,9,.12],[122,1,-21,10,9,-.1],[134,14,-22,9,8,.1],[27,-8,-16,9,8,.1],[96,-7,-18,12,9,.1],[14,27,-26,14,10,.1],[72,27,-25,13,11,.12],[116,29,-24,15,10,-.1],[158,24,-28,12,12,.1],[182,17,-24,11,8,.12],[200,20,-28,10,9,-.1]])win(x,y,z,w,h,a);
 /* the mug: big as a house, cold since midnight */
 const mug=(x,y,z,s)=>{const c='#e8604c';far.push(part(cyl(1,.92,2.1,22),(px,py,pz,nx,ny)=>ny>.5?'#3a2018':ny<.5&&py>.55?'#ffd9a8':c,{p:[x,y,z],s}),part(tor(.55,.14,16),c,{p:[x+1.18*s,y,z],s}),part(cyl(.86,.86,.06,20),'#3a2018',{p:[x,y+1.05*s,z],s}))};mug(154.5,14.4,-9,2.3);far.push(part(box(9,.5,6),'#4b3f94',{p:[155,11.7,-9]}));mug(-10,13.0,-5.5,1.5);far.push(part(box(6,.5,4),'#4b3f94',{p:[-10,11.2,-5.5]}));
 sky2.push(...bottom(24.5,9.5,-30,5.0,.44,'#ffa040')); /* the sun. TODO. The first big flight goes right across it */
 /* one that he did paint, in the last hour */
 sky2.push(...bottom(311,-8.5,-28,6.2,.46,'#fff6d8'));
 const add=(ps,mat,sh)=>{if(!ps.length)return null;const g=keep(merge(ps)),m=new THREE.Mesh(g,mat);m.matrixAutoUpdate=false;scene.add(m);return m};
 const glowMat=keep(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})),farMat=keep(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
 /* ---- signs ---- */
 const tex=keep(signs()),sgn=(i,x,y,w,rz=0,stick=true,z=-1.2,crop=1)=>{const h=w/8/crop;textP.push(flat(i,w,h,{crop,p:[x,y,z+.04],r:[0,0,rz]}));if(stick){toonP.push(part(box(.13,y+.1-(S.groundUnder(x,y)),.1),'#8a6238',{p:[x,(y+S.groundUnder(x,y))/2,z-.06]}),part(box(w+.1,h+.1,.06),'#a87a44',{p:[x,y,z-.02],r:[0,0,rz]}))}};
 sgn(7,28.4,6.8,3,-.05);sgn(1,63.6,7.7,4.4,-.04);sgn(15,74,11.6,3.9,.04);sgn(11,95.6,7.6,3.6,.05);sgn(5,136.4,8.0,3.9,-.05);sgn(0,150.6,12.9,3.4,.05);sgn(12,199.5,10.6,3.4,-.05);sgn(2,264.5,6.6,3.2,.06);
 const texM=keep(new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));if(textP.length){const g=keep(merge(textP.map(q=>{q.deleteAttribute('normal');return q})));scene.add(new THREE.Mesh(g,texM))}
 const ground=add(toonP,MAT),code=add(glowP,glowMat),back=add(far,MAT),backG=add(farGlow,farMat);add(sky2,keep(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false})));
 /* ---- fans: a case fan lying on its back, and the wind you can see ---- */
 const fanG=keep(merge([part(cyl(.34,.34,.34,12),'#2a2360'),...[0,1,2,3,4].map(i=>part(box(1.02,.06,.56),i%2?'#ffa35a':'#ff8a3c',{p:[Math.cos(i*1.2566)*.78,0,-Math.sin(i*1.2566)*.78],r:[.42,i*1.2566,0]}))])),ringG=keep(merge([part(tor(1.42,.13,26),'#8a80d8',{r:[Math.PI/2,0,0]}),...[0,1,2,3].map(i=>part(box(.24,.42,.24),'#8a80d8',{p:[Math.cos(i*1.57+.78)*1.45,-.1,Math.sin(i*1.57+.78)*1.45]}))]));
 const blades=W.fans.map(f=>{const x=(f[0]+f[1])/2,y=f[2],r=new THREE.Mesh(ringG,MAT),b=new THREE.Mesh(fanG,MAT);r.position.set(x,y,-.45);b.position.copy(r.position);scene.add(r,b);return b});
 const NF=11*W.fans.length,wind=new THREE.InstancedMesh(keep(new THREE.BoxGeometry(.055,1,.055)),keep(new THREE.MeshBasicMaterial({color:'#a8fff0',transparent:true,opacity:.42,depthWrite:false,toneMapped:false})),NF),wd=[];for(let i=0;i<NF;i++)wd.push([rnd(),rnd(),rnd(),W.fans[i%W.fans.length]]);wind.frustumCulled=false;scene.add(wind);
 /* ---- crumbs: a twist of fiber each ---- */
 const crG=keep(merge([-2,-1,0,1,2].map(i=>part(cone(.062,.62-Math.abs(i)*.08,5),(x,y)=>y>.12?'#e6ff9a':['#4fcf6a','#86e85c','#b4f56e','#86e85c','#4fcf6a'][i+2],{p:[i*.085,.04-Math.abs(i)*.03,(i%2)*.05],r:[0,0,-i*.30]})).concat(part(ball(.10,1),'#fff3d0',{p:[0,-.20,0],s:[1.25,.8,1.1]})))),crumbs=new THREE.InstancedMesh(crG,GLOWMAT,Math.max(1,S.crumbs.length)),pop=new Float32Array(S.crumbs.length);crumbs.frustumCulled=false;scene.add(crumbs);
 /* ---- floppies ---- */
 const flG=keep(merge([part(box(1.1,1.16,.14),'#ffffff'),part(box(.56,.38,.17),'#c8c8dc',{p:[.04,.36,0]}),part(box(.13,.26,.19),'#444060',{p:[.14,.36,0]}),part(box(.8,.5,.17),'#fff6e0',{p:[0,-.27,0]}),part(box(.6,.05,.19),'#8a84a8',{p:[0,-.18,0]}),part(box(.6,.05,.19),'#8a84a8',{p:[0,-.32,0]})])),flop=new THREE.InstancedMesh(flG,MAT,W.saves.length),spin=new Float32Array(W.saves.length);flop.frustumCulled=false;scene.add(flop);
 /* ---- the plug, and the cable behind it ---- */
 const pg=new THREE.Group(),py=W.plug[1];pg.add(new THREE.Mesh(keep(merge([part(tor(1.12,.27,30),'#ff9a3c',{r:[0,Math.PI/2,0]}),part(cyl(1.25,1.0,1.5,22),'#5b4fb8',{p:[.85,0,0],r:[0,0,-Math.PI/2]}),tube([[1.2,0,0],[4,.1,0],[8,1.2,-.5],[13,5.5,-2],[16,14,-4],[17,26,-6]],.74,(x,y,z,nx,ny)=>ny>.3?'#a06ac0':'#6a3f96',30,12)])),MAT));const hole=new THREE.Mesh(keep(part(new THREE.CircleGeometry(1.0,26),'#120c2a',{r:[0,-Math.PI/2,0],p:[.06,0,0]})),GLOWMAT);pg.add(hole);pg.position.set(W.plug[0]+.5,py+.05,-.2);scene.add(pg);
 const lump=new THREE.Mesh(keep(part(ball(1,2),(x,y)=>y>.3?'#b880d8':'#8a50b0')),MAT);lump.visible=false;scene.add(lump);
 /* ---- the hotfix: a board, and the arrow that brings it ---- */
 const boards=[],arrow=new THREE.Mesh(keep(part(new THREE.ExtrudeGeometry(new THREE.Shape([[0,0],[0,-2.3],[.55,-1.8],[.92,-2.65],[1.28,-2.48],[.92,-1.66],[1.62,-1.6]].map(p=>new THREE.Vector2(...p))),{depth:.18,bevelEnabled:true,bevelSize:.07,bevelThickness:.05,bevelSegments:1}),(x,y,z,nx,ny,nz)=>nz>.5?'#ffffff':'#14101e')),GLOWMAT);arrow.visible=false;scene.add(arrow);
 function hotfix(i){const f=W.fixes[i],w=Math.hypot(f[1]-f[0]+1.2,f[5]-f[2]),g=merge([part(box(w,.26,2.2),(x,y,z,nx,ny)=>ny>.5?'#e8bd78':'#a87440'),part(cyl(.1,.1,.08,8),'#5a5470',{p:[-w/2+.3,.16,.7]}),part(cyl(.1,.1,.08,8),'#5a5470',{p:[w/2-.3,.16,.7]})]),t=flat(3,Math.min(2.6,w*.7),.32,{p:[0,-.02,1.13],r:[0,0,.05]});t.deleteAttribute('normal');const m=new THREE.Group();m.add(new THREE.Mesh(g,MAT),new THREE.Mesh(t,texM));m.position.set((f[0]+f[1])/2,(f[2]+f[5])/2-.13,0);const a=Math.atan2(f[5]-f[2],f[1]-f[0]);scene.add(m);trash.push(g,t);boards.push({m,a,t:0,y:m.position.y,x:m.position.x})}
 /* ---- the one you are ---- */
 const T=createThings({G,W,S,scene,keep,texM,rnd,done});
 const want=innerWidth<innerHeight?1.72:1.5,c=G.creatures.make(species,{scale:Math.min(2.2,want/spec.h),parent:scene});c.root.rotation.order='YXZ';const pose=airPose(c);const motes=G.creatures.motes,home=motes.mesh.parent;scene.add(motes.mesh);
 const blob=new THREE.Mesh(keep(new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2)),keep(new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{k:{value:.5}},vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k;void main(){gl_FragColor=vec4(.08,.04,.16,k*smoothstep(1.,.55,length(v)));}'})));scene.add(blob);
 const D={scene,creature:c,sq:0,yaw:Math.PI/2-.49,cam:{x:0,y:0,w:0,lead:0,face:1,fx:0},x:S.x,y:S.y,beat:0,gone:0};let sv=0,pitch=0,air=0,st=0,streak=0,fanS=W.fans.map(()=>0),wasFall=false;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new V3(),SC=new V3(),COL=new THREE.Color(),tex2=['#ffffff',kinC,'#ffe9a8'];
 const puff=(n,x,y,vx,vy,s=.2)=>{for(let i=0;i<n;i++)motes.emit(x+(rnd()-.5)*.5,y+.06,.2+(rnd()-.4)*.7,vx+(rnd()-.5)*2.4,vy+rnd()*.9,(rnd()-.3)*.8,.28+rnd()*.24,s*.7,s*1.9,.02,0,'#ffeccc',.1)};
 const spark=(n,x,y,col,v=3)=>{for(let i=0;i<n;i++){const a=rnd()*6.28;motes.emit(x,y,.3,Math.cos(a)*v*(.5+rnd()*.6),Math.sin(a)*v*(.5+rnd()*.6),.4,.3+rnd()*.25,.13,.02,.01,2,col||tex2[i%3],1)}};
 /* your best run, once more: a white arrow */
 const gho=new THREE.Mesh(arrow.geometry,keep(new THREE.MeshBasicMaterial({color:'#d8f4ff',transparent:true,opacity:.42,depthWrite:false,toneMapped:false})));gho.visible=false;gho.scale.setScalar(.40);scene.add(gho);D.ghost=(x,y)=>{gho.visible=x!==null&&Math.abs(x-S.x)<30;if(gho.visible)gho.position.set(x-.25,y+1.05,-.35)};
 D.puff=puff;D.spark=spark;D.kick=v=>{sv+=v};
 D.on=(n,v,w)=>{const x=S.x,y=S.y;T.on(n,v);
  if(n==='jump'){sv+=5.6;puff(5,x,y,-S.vx*.12,.2);streak=0}
  else if(n==='land'){const k=clamp(v/15,0,1);sv-=2.2+6*k;puff(3+Math.round(8*k),x,y,S.vx*.18,.3,.16+.12*k)}
  else if(n==='flap'){sv+=5;pose.flap();puff(6,x,y,0,-2.4)}
  else if(n==='glide'){sv+=2.4;pose.flap()}
  else if(n==='swoop'){sv-=5;pose.flap();puff(8,x,y+.3,-S.vx*.4,.2,.26);spark(6,x,y+.5,'#ffffff',3);streak=1.1}
  else if(n==='key'){sv+=9;puff(4,x,y,0,1);streak=.5}
  else if(n==='yank'){sv+=7;c.play('hurt');spark(6,x,y+.4,'#ffb35a',3)}
  else if(n==='tight'){sv-=9;puff(9,x,y,1,.4,.24)}
  else if(n==='plug'){sv+=3}
  else if(n==='smash'){streak=.6;D.shake=.16}
  else if(n==='charge'){sv-=4;c.play('b_dash');puff(9,x,y,-v*5,.4,.26);streak=.7}
  else if(n==='crumb'){pop[v]=1;const q=S.crumbs[v];spark(5,q.x,q.y,'#d8ff8a',2.4)}
  else if(n==='save'){spin[v]=1;spark(10,W.saves[v][0],W.saves[v][1]+1,'#ffe08a',3.4)}
  else if(n==='bonk'){c.play('hurt');sv-=6;spark(7,x+.4*S.face,y+.7,'#ffffff')}
  else if(n==='back'){D.x=S.x;D.y=S.y;sv=5;c.root.visible=true;spark(12,S.x,S.y+.6,kinC,3);D.snapY=true}
  else if(n==='crash'){c.play('hurt')}
  else if(n==='hotfix')hotfix(v);
  else if(n==='done'){D.gone=.001;D.x0=S.x;D.y0=S.y;D.away=W.last?.62:.26}};
 const col=new THREE.Color();for(let i=0;i<W.saves.length;i++)flop.setColorAt(i,col.set('#5a7ae8'));
 /* t: seconds of the level, a: between two steps of the rules, b: the beat */
 D.update=(dt,a,b)=>{D.beat=b;const hit=1-(b%1),pulse=hit*hit*hit;const x=D.x=lerp(S.px,S.x,a),y=D.y=lerp(S.py,S.y,a),frozen=S.mode==='crash',yk=S.mode==='yank';st+=dt;let cx=x,cy=y;
  sv+=(-420*D.sq-17*sv)*dt;D.sq=clamp(D.sq+sv*dt,-.32,.34);
  /* the body: which way it goes, how it leans, how it is stretched */
  const glide=S.gliding||S.fan,ya=Math.PI/2-(glide?.86:.49);D.yaw=damp(D.yaw,S.face>0?ya:-ya,glide?9:22,dt);air=damp(air,S.on?0:1,14,dt);
  const pw=S.on?(S.on.t!==S.on.u?-Math.atan((S.on.u-S.on.t)/(S.on.z-S.on.a))*Math.sign(S.vx||1):0)+clamp(Math.abs(S.vx)*.012,0,.16):glide?.20+Math.sin(st*7)*.05:clamp(-S.vy*.046,-.50,.46);pitch=damp(pitch,pw,S.on?18:11,dt);
  const s=1+D.sq+(S.on?0:clamp(Math.abs(S.vy)*.008,0,.10)),R=c.root;R.rotation.set(pitch,D.yaw,glide?Math.sin(st*5.2)*.10:0);R.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));R.position.set(x,y,0);
  /* on the end of the rope: folded in half, backside first, all the way home */
  if(yk){const k=clamp((S.mt-.22)/.40,0,1);R.rotation.set(-1.05-.25*Math.sin(st*30)*(k?1:0),Math.PI/2-.25,0);const q=k?1+.35*Math.sin(k*Math.PI):1.25;R.scale.set(1/Math.sqrt(q),1/Math.sqrt(q),q)}
  if(D.gone){/* head first into the socket. It is a tight fit */if(D.gone>D.away)D.stuckIn=true;const q0=D.gone+=dt,q=q0<D.away?q0/D.away*.26:q0-D.away+.26,k=clamp(q/.26,0,1),w=q<.95?Math.sin(q*46)*.075*(q>.26?1:0):0,k2=clamp((q-.95)/.10,0,1),four=c.mesh.skeleton.bones.some(b=>b.name==='legFL');R.position.set(lerp(W.last?D.x0:W.plug[0]-.9,W.plug[0]+(four?-.12:-.55)*want/1.3+k2*1.6,k),lerp(y,py+(four?-.62:.05)*want/1.3,k)+Math.sin(k*Math.PI)*(W.last?2.0:.5),-.1);cx=lerp(D.x0,W.plug[0]-2,k*k*(3-2*k));cy=lerp(D.y0,py-1.2,k);D.x=cx;R.rotation.set((four?.10:1.45)*k+w*.6-(k<1&&W.last?(1-k)*6.28:0),Math.PI/2+w*2.2,w*2);R.scale.set(.92,1.04,.92);if(k2>=1&&R.visible){R.visible=false;lump.visible=true;spark(16,W.plug[0]+.3,py,'#ffd257',4);puff(8,W.plug[0]+.1,py-.3,-3,.5,.3);D.popped=true}
   if(lump.visible){const lx=W.plug[0]+1.6+(q-1.05)*11;lump.position.set(lx,py+.05,-.2);lump.scale.set(1.3,1+.05*Math.sin(q*40),1.02);if(lx>W.plug[0]+16)lump.visible=false}}
  c.setMove(D.gone?6:S.on?Math.abs(S.vx):0,S.on||D.gone||yk?undefined:{air:1});{const d2=frozen&&S.mt<.15?0:dt;c.update(d2);pose.update(d2,!S.on&&!D.gone&&!yk,S.vy,glide,S.charge>0&&!S.on)}
  if(!S.on&&S.fan&&rnd()<dt*30)puff(1,x,y-.1,0,4,.14);
  if((streak>0||Math.abs(S.vx)>10.5)&&!frozen){streak-=dt;if(rnd()<dt*70)motes.emit(x-S.face*.4,y+.15+rnd()*.8,.1+(rnd()-.5)*.5,-S.face*1.5,0,0,.26,.16,.03,0,2,kinC,1)}
  {const gy=S.groundUnder(x,y+.35),h=y-gy;blob.visible=gy>-50&&h<14&&!D.gone;blob.position.set(x,gy+.03,.1);const q=.62-.022*Math.min(12,h);blob.scale.set(q,1,q*.8);blob.material.uniforms.k.value=clamp(.62-h*.03,.24,.62)}
  /* the picture: the buddy a third of the way in, more to see in front, up and down only when it lands somewhere else */
  const A=D.aspect||1,tall=A<1,sv2=Math.abs(S.vx),fast=sv2>7||S.gliding||S.fan||S.cab&&!S.on||yk,K=D.cam,wantW=D.gone?(tall?9.5:14):tall?(sv2>11?13.2:fast?12:S.kind==='DASH'?11.3:10.2):Math.min(18.5,Math.max(14.5,8.4*A))+(sv2>11?1.5:0);if(!K.w){K.w=wantW;K.x=x;K.y=S.last;K.fx=x}K.w=damp(K.w,wantW,1.6,dt);
  if(S.face!==K.face){if((x-K.fx)*S.face>1.2){K.face=S.face;K.fx=x}}else if((x-K.fx)*K.face>0||Math.abs(x-K.fx)>4)K.fx=x;
  const ahead=(tall?.29:.18)*K.w;K.lead=damp(K.lead,D.gone?0:K.face*ahead,3,dt);K.x=cx+K.lead;
  let ty=S.last;if(!S.on){const up=tall?3.4:2.3;if(y>S.last+up)ty=y-up;else if(y<S.last-.3)ty=y}if(D.gone)ty=cy;D.shake=Math.max(0,(D.shake||0)-dt);const rate=D.gone?10:ty<K.y-3?11:!S.on&&ty>K.y?10:y<S.last-.3?8:5.5;if(D.snapY){D.snapY=false;if(Math.abs(ty-K.y)>9)K.y=ty}K.y=damp(K.y,ty,rate,dt);
  /* ---- everything else ---- */
  T.update(dt,x,y,x-S.face*(c.mesh.skeleton.bones.length?.42:.4)*want/1.4,y+(yk?.75:.52)*want/1.4,pulse,fog.color);
  const prog=clamp((x-120)/150,0,1);skyM.uniforms.k.value=damp(skyM.uniforms.k.value,prog*prog,2,dt);skyM.uniforms.b.value=pulse;const kk=skyM.uniforms.k.value;fog.color.setRGB(lerp(.060,.62,kk),lerp(.040,.30,kk),lerp(.17,.36,kk));hemi.intensity=1.75+.45*kk;key.intensity=2.5+.4*kk;
  code&&glowMat.color.setScalar(.88+.26*pulse);farMat.color.setScalar(.80+.20*pulse);
  for(let i=0;i<blades.length;i++){const f=W.fans[i],live=f[4]===undefined||S.cabs[f[4]].done;fanS[i]=damp(fanS[i],live?(S.fan===f?26:15):.25,live?3:9,dt);blades[i].rotation.y-=dt*fanS[i]}
  for(let i=0;i<NF;i++){const[u,v,z,f]=wd[i],H=f[3]-f[2],q=(st*(.55+.35*v)+u)%1,l=.7+1.1*v;P.set(f[0]+.25+(f[1]-f[0]-.5)*((v*7.3+u*3)%1),f[2]+.3+q*(H-.5),-1.4+z*2.2);SC.set(1,f[4]===undefined||S.cabs[f[4]].done?l*Math.sin(q*Math.PI):0,1);M.compose(P,Q.identity(),SC);wind.setMatrixAt(i,M)}wind.instanceMatrix.needsUpdate=true;
  for(let i=0;i<S.crumbs.length;i++){const q=S.crumbs[i];let k=1;if(q.got){pop[i]=Math.max(0,pop[i]-dt*6);k=pop[i]>0?1+(1-pop[i])*.9:0;if(pop[i]<=.02)k=0}P.set(q.x,q.y+.07*Math.sin(b*Math.PI+q.x),0);E.set(0,st*2.2+q.x*.5,.18);Q.setFromEuler(E);SC.setScalar(k*(1+.12*pulse));M.compose(P,Q,SC);crumbs.setMatrixAt(i,M)}crumbs.instanceMatrix.needsUpdate=true;
  for(let i=0;i<W.saves.length;i++){const f=W.saves[i],on=i<=S.cp;spin[i]=Math.max(0,spin[i]-dt*1.1);const e=spin[i];P.set(f[0]-.6,f[1]+.95+(on?.12*Math.sin(b*Math.PI):0)+e*(1-e)*2.4,-1.25);E.set(0,-.35+e*e*12.6,on?0:-.16);Q.setFromEuler(E);SC.setScalar(1);M.compose(P,Q,SC);flop.setMatrixAt(i,M);flop.setColorAt(i,COL.set(on?'#ffc24a':'#5a7ae8'))}flop.instanceMatrix.needsUpdate=true;if(flop.instanceColor)flop.instanceColor.needsUpdate=true;
  arrow.visible=false;for(const q of boards){if(q.t>=1.9)continue;q.t+=dt;const k=clamp(q.t/.42,0,1),e=1-(1-k)*(1-k),d=clamp((q.t-.42)/.16,0,1);q.m.position.set(q.x+(1-e)*9,q.y+(1-e)*5+(1-d)*.8,0);q.m.rotation.z=q.a+(1-d)*.35+(d>=1?Math.sin((q.t-.58)*38)*.05*Math.max(0,1-(q.t-.58)*3):0);if(q.t<1.6){arrow.visible=true;const u=clamp((q.t-.75)/.6,0,1);arrow.position.set(q.m.position.x+.6+u*u*9,q.m.position.y+.5+u*u*7,1.3);arrow.scale.setScalar(1.1)}}};
 D.tris=()=>{let n=0;scene.traverse(m=>{if(m.isMesh&&m.geometry){const g=m.geometry,q=(g.index?g.index.count:g.attributes.position.count)/3*(m.isInstancedMesh?m.count:g.isInstancedBufferGeometry?g.instanceCount:1);n+=q}});return Math.round(n)};
 D.dispose=()=>{T.dispose();home&&home.add(motes.mesh);c.dispose();for(const t of trash)t.dispose&&t.dispose();wind.dispose();crumbs.dispose();flop.dispose()};
 return D}
