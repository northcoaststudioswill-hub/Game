/* G.flora: everything that grows, and the things you gather. Shapes are in flora-geo.js, places in flora-plan.js, grass in flora-grass.js.
   nodes[{kind:'tree'|'rock'|'bush'|'reed'|'ore', pos, r, h, hp, alive}] ; hitNode(node,dmg=1,who) -> {k,n}|null ; nearestNode(pos,kinds,r)
   inTallGrass(x,z) ; clearArea(x,z,r) -> undo() ; bend(pos,r) every frame for anything that walks ; patches = the tall grass [{x,z,r,region}]
   what is planted at home (home/garden.js): addNode({kind,shape,x,z,s,yaw,r?,h?,give:[k,n],hp?,list,home,onfell(o,who)}) -> node, takeNode(node), setNode(node,'up'|'young'|'stump',k). list 0: the crew never fells it, only Will. It has no
     collider of its own, a clearing does not hide it, and garden.js says when it grows back
   for the small animals: flowersNear(x,z,r,out) fills out with flowers that are drawn there ; crest(plant,v) puts v on its highest point ; barkAt(tree,h,yaw,v) puts v on its trunk, h up, on the side yaw points to */
import {THREE,toon,rng,damp} from '../core/kit.js';import {buildShape,SHAPES} from './flora-geo.js';import {planNodes,planPatches,planUnder,CELL,HALF} from './flora-plan.js';import {createGrass,GU,BENDS} from './flora-grass.js';import {paintAt} from './terrain-ground.js';
const HP={tree:3,rock:3,bush:1,reed:1,ore:4},GIVE={tree:['wood',2,3],rock:['stone',2,2],bush:['berry',2,3],reed:['fiber',2,2],ore:['ore',1,2]},AFTER={tree:'stump',rock:'rubble',bush:'bushbare',reed:'reedcut',ore:'rubble'},CHIP={tree:['leaf','#9adf5a'],rock:['rock','#c4c8d0'],bush:['leaf','#8fd45e'],reed:['leaf','#b4d470'],ore:['spark','#ffd860']},REGROW=90;
const SHAKES=4,LODS=['near','far','dist'];
export function createFlora(G){
 const patches=planPatches(),nodes=planNodes(patches),clears=[],cells=[],phone=G.phone,NEAR=phone?34:40,SM=phone?14:20,HILL=phone?100:150,rand=rng(77),cellOf=(x,z)=>(Math.floor(z/CELL)+HALF)*40+Math.floor(x/CELL)+HALF;
 for(let i=0;i<1600;i++)cells.push({i,x:((i%40)-HALF+.5)*CELL,z:(((i/40)|0)-HALF+.5)*CELL,y:0,nodes:[],under:null});
 const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),_f=new THREE.Frustum(),_pm=new THREE.Matrix4(),_sp=new THREE.Sphere(),_d=new THREE.Vector3();
 const mat=(o,s,k=1)=>{_q.setFromAxisAngle(UP,o.yaw);_m.compose(_p.set(o.x,o.y,o.z),_q,_s.set(s*k,s*k,s*k));return _m.elements};
 /* ---- drawing: one shared toon material, one instanced mesh per shape and level of detail ---- */
 const FU={uT:GU.uT,uWind:GU.uWind,uView:{value:G.q.view},uGlow:{value:.6},uAll:{value:0},uEye:{value:[new THREE.Vector3(0,0,-1e4),new THREE.Vector3(0,0,-1e4)]},uShake:{value:Array.from({length:SHAKES},()=>new THREE.Vector4(0,0,0,0))}};
 const material=near=>{const m=toon({side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,FU);
   s.vertexShader=`attribute vec3 fx;uniform float uT,uWind,uView;uniform vec4 uShake[${SHAKES}];varying float vGl;varying vec2 vTh;varying vec4 vFt;\n`+s.vertexShader.replace('#include <color_vertex>',`#ifdef USE_INSTANCING_COLOR
 /* whole part: the plant's own tint (in 256ths). Rest: the colour of the ground it stands on, which creeps up its foot.
    On top of the red one, in steps of 1024: how far a tree has made way for the picture, 0 to 15, and above that how much of its trunk stays, 0 to 3 */
 vec3 iC=instanceColor;{float th=floor(iC.r/1024.0);iC.r-=th*1024.0;float tk=floor(th/16.0);vTh=vec2((th-tk*16.0)/15.0,(th-tk*16.0)/15.0*(1.0-tk/3.0*(1.0-step(10000.0,fx.z))));}
 vColor=color*floor(iC)*.00390625;{vec3 gd=fract(iC);vFt=vec4(gd,gd.x+gd.y+gd.z>.004?position.y*length(instanceMatrix[1].xyz):9.);}
 #else
 vColor=color;vTh=vec2(0.0);vFt=vec4(0.,0.,0.,9.);
 #endif`).replace('#include <begin_vertex>',`vec3 transformed=position;vGl=fx.y;
 #ifdef USE_INSTANCING
 {vec3 o=instanceMatrix[3].xyz;float d=distance(o,cameraPosition),R=min(mod(fx.z,10000.0),uView);float gu=.55+.45*sin(dot(o.xz,vec2(.16,.11))-uT*1.55);
 float a=uT*1.3+o.x*.7+o.z*.4,b=uT*2.9+position.x*1.9+position.z*2.3+position.y*1.1;transformed.xz+=vec2(sin(a)*.6+gu*.9+sin(b)*.35,cos(a*.83)*.5+cos(b*1.07)*.35)*fx.x*uWind;transformed.y+=sin(b*.9)*fx.x*.3*uWind;
 for(int i=0;i<${SHAKES};i++){vec4 k=uShake[i];float hit=k.z*(1.0-step(.3,distance(k.xy,o.xz)));transformed.x+=sin(k.w*42.0)*hit*(.05+position.y*.035);transformed.z+=cos(k.w*37.0)*hit*(.03+position.y*.02);}
 transformed*=1.0-smoothstep(R*.86,R*.99,d);}
 #endif`);
   s.fragmentShader='varying float vGl;varying vec2 vTh;varying vec4 vFt;uniform float uGlow,uT,uAll;uniform vec3 uEye[2];\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vColor;diffuseColor.rgb=mix(vFt.rgb,diffuseColor.rgb,.42+.58*smoothstep(-.05,.6,vFt.w));').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor*vGl*uGlow;')
    .replace('#include <clipping_planes_fragment>',near?`{vec3 q=-vViewPosition;float k=max(mix(vTh.y,vTh.x,uAll),1.0-smoothstep(1.4,2.2,-q.z));
 /* nothing of a plant stays between the camera and you, or the camera and what you are after */
 for(int i=0;i<2;i++){vec3 e=uEye[i];float t=clamp(dot(q,e)/dot(e,e),0.0,1.0);k=max(k,(1.0-smoothstep(.75+uAll*.35,1.1+uAll*.4,length(q-e*t)))*(1.0-smoothstep(.76+uAll*.22,.9+uAll*.12,t)));}
 if(k>.02&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<k)discard;}`:'')};
  m.customProgramCacheKey=()=>'sw-flora'+near;return m};
 const mNear=material(true),mFar=material(false),root=new THREE.Group();root.name='flora';G.scene.add(root);
 const SOLID={rockA:1,rockB:1,ore:1,bush:1,stump:1,log:1},shapes={};
 const layer=(geo,m,cast)=>{const L={geo,m,cast,mesh:null,cap:0,n:0,mx:null,col:null};return L};
 const grow=(L,cap)=>{if(L.mesh){root.remove(L.mesh);L.mesh.dispose()}const M=new THREE.InstancedMesh(L.geo,L.m,cap);M.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const c=new Float32Array(cap*3);M.instanceColor=new THREE.InstancedBufferAttribute(c,3);M.instanceColor.setUsage(THREE.DynamicDrawUsage);M.frustumCulled=false;M.castShadow=L.cast;M.receiveShadow=true;M.matrixAutoUpdate=false;const g=L.geo;if(g.simple){M.onBeforeShadow=()=>g.setDrawRange(g.full,g.simple);M.onAfterShadow=()=>g.setDrawRange(0,g.full)}const a=M.instanceMatrix.array;if(L.mx){a.set(L.mx);c.set(L.col)}L.mesh=M;L.cap=cap;L.mx=a;L.col=c;root.add(M)};
 const shapeOf=n=>{let s=shapes[n];if(!s){const b=buildShape(n),small=SHAPES[n][0]>0&&!SOLID[n]&&n!=='cactus'&&n!=='sapling'&&n!=='firlet';s=shapes[n]={near:layer(b.near,mNear,!small),far:layer(b.far,mFar,false),dist:b.dist?layer(b.dist,mFar,false):null,cull:b.cull,top:b.top,lod:n==='reed'||n==='bush'?SM+4:small?SM:n.startsWith('rock')||n==='ore'?34:NEAR}}return s};
 const put=(L,mx,tint,th=0)=>{if(L.n>=L.cap)grow(L,Math.max(24,L.cap*2));L.mx.set(mx,L.n*16);const o=L.n*3;L.col[o]=tint[0]+th;L.col[o+1]=tint[1];L.col[o+2]=tint[2];L.n++};
 const q8=(t,g)=>Math.floor(Math.max(0,t)*256)+Math.max(0,Math.min(.98,g)),pack=(t,g)=>g?[q8(t[0],g[0]),q8(t[1],g[1]),q8(t[2],g[2])]:[q8(t[0],0),q8(t[1],0),q8(t[2],0)],WHITE=pack([1,1,1]);
 /* the ground under a tree, rock or bush, worked out the first time it is drawn */
 const foot=o=>{const h=o.y,nx=G.HEIGHT.heightAt(o.x+1,o.z)-h,nz=G.HEIGHT.heightAt(o.x,o.z+1)-h,a=paintAt(o.x,o.z,h,1/Math.hypot(nx,nz,1)),k=a.rock>.5?a.rock:0,s=a.snow;return[0,1,2].map(i=>(a.c[i]*(1-k)+a.r[i]*k)*(1-s)*.9+s*.85)},tintOf=o=>o.pt||(o.pt=pack(o.tint,foot(o)));
 /* ---- nodes ---- */
 const F={nodes:[],patches,mats:[mNear,mFar],stats:()=>({cells:cells.filter(c=>c.under).length,tiles:grass.tiles.size})};
 for(const o of nodes){o.mx=new Float32Array(mat(o,o.s));o.pos=new THREE.Vector3(o.x,o.y,o.z);o.maxHp=o.hp=HP[o.kind]||0;o.alive=true;o.hidden=0;o.t=0;o.k=1;const S=SHAPES[o.shape];o.r=S[1]*o.s||.6;o.h=o.kind==='tree'?2.2:o.kind==='bush'?.6*o.s:o.kind==='reed'?1:.7*o.s;o.solid=S[1]>0;o.off=null;const c=cells[cellOf(o.x,o.z)];o.cell=c;c.nodes.push(o);if(HP[o.kind])F.nodes.push(o)}
 for(const c of cells)if(c.nodes.length)c.y=c.nodes.reduce((a,o)=>a+o.y,0)/c.nodes.length;else c.y=G.HEIGHT.heightAt(c.x,c.z);
 const collide=(o,on)=>{if(!o.solid)return;if(on&&!o.off)o.off=G.world.addCollider({x:o.x,z:o.z,r:o.r,top:o.kind==='rock'||o.kind==='ore'?o.y+(o.shape==='rockB'?1.5:1)*o.s:undefined});else if(!on&&o.off){if(typeof o.off==='function')o.off();o.off=null}};
 /* nothing inside a landmark's walls: ask before our own trunks go in */
 if(G.world.free){for(const o of nodes)if(!G.world.free(o.x,o.z,o.solid?o.r+.4:.3))o.hidden=1}for(const o of nodes)collide(o,!o.hidden);
 let dirty=true;const growing=[],shakes=[],F0={tree:1},grass=createGrass(G,{patches,clears}),dead=new Set();
 const shake=(o,p)=>{let s=shakes.find(q=>q.o===o);if(!s){s={o,t:0,p:0};if(shakes.length>=SHAKES)shakes.shift();shakes.push(s)}s.t=0;s.p=p};
 const burst=(k,pos,o)=>{if(G.fx&&G.fx.burst)G.fx.burst(k,pos,o)},snd=(n,pos)=>{if(G.audio&&G.audio.play)G.audio.play(n,{pos})};
 /* who.crew: the crew at home does it. It answers what fell and gives nothing to Will; 0 is only a blow that shakes it */F.hitNode=(o,dmg=1,who)=>{if(!o||!o.alive||o.hidden)return null;if(!(who&&who.crew&&!dmg))o.hp-=Math.max(.5,dmg>=9?9:Math.min(dmg||1,Math.max(1,o.maxHp*.67)));shake(o,1);const c=CHIP[o.kind];_d.set(o.x,o.y+o.h,o.z);burst(c[0],_d,{color:c[1],n:8,size:.7});if(o.kind==='tree')burst('dust',_d.set(o.x,o.y+1,o.z),{color:'#b08858',n:4,size:.6});snd(o.kind==='tree'?'chop':o.kind==='rock'||o.kind==='ore'?'mine':'pick',o.pos);
  if(o.hp>0)return null;const g=o.give||GIVE[o.kind],n=o.give?g[1]:g[1]+((rand()*(g[2]-g[1]+1))|0);o.alive=false;o.hp=0;o.t=REGROW;if(o.home)o.k=1;else dead.add(o);collide(o,false);dirty=true;if(o.kind==='tree')fell(o,who);else burst(c[0],_d.set(o.x,o.y+o.h,o.z),{color:c[1],n:14,size:1});if(o.onfell)o.onfell(o,who);if(who&&who.crew)return{k:g[0],n};G.save.give(g[0],n);G.emit('harvest',{k:g[0],n,node:o,pos:o.pos,who});return{k:g[0],n}};
 F.nearestNode=(pos,kinds,r=8)=>{let b=null,bd=r;const a=Math.floor((pos.x-r)/CELL)+HALF,e=Math.floor((pos.x+r)/CELL)+HALF,c=Math.floor((pos.z-r)/CELL)+HALF,d=Math.floor((pos.z+r)/CELL)+HALF;for(let j=Math.max(0,c);j<=Math.min(39,d);j++)for(let i=Math.max(0,a);i<=Math.min(39,e);i++){const L=cells[j*40+i].nodes;for(let k=0;k<L.length;k++){const o=L[k];if(!o.alive||o.hidden||!o.maxHp)continue;if(kinds&&(typeof kinds==='string'?kinds!==o.kind:!kinds.includes(o.kind)))continue;const q=Math.hypot(o.x-pos.x,o.z-pos.z);if(q<bd){bd=q;b=o}}}return b};
 F.addNode=q=>{const y=G.HEIGHT.heightAt(q.x,q.z),o=Object.assign({s:1,yaw:0,tint:[1,1,1],list:1,hp:0},q,{y,home:q.home||1,mx:null,pos:new THREE.Vector3(q.x,y,q.z),alive:true,hidden:0,t:0,k:1,solid:false,off:null});o.maxHp=o.hp;o.mx=new Float32Array(mat(o,o.s));o.r=q.r||.35;o.h=q.h||(o.kind==='tree'?2.2:o.kind==='bush'?.6*o.s:1);o.lod=phone?13:22;
  const c=cells[cellOf(o.x,o.z)];o.cell=c;c.nodes.push(o);if(o.list)F.nodes.push(o);dirty=true;return o};
 F.takeNode=o=>{const c=o.cell,i=c?c.nodes.indexOf(o):-1,j=F.nodes.indexOf(o);if(i>=0)c.nodes.splice(i,1);if(j>=0)F.nodes.splice(j,1);o.alive=false;o.hidden=1;dirty=true};
 /* up: grown · young: k of its size, nothing to be had from it yet · stump: what is left of it */F.setNode=(o,st,k=1)=>{const a=st==='up',t=st==='stump'?1:0,q=a||t?1:Math.min(.98,k);if(o.alive===a&&o.t===t&&o.k===q)return;o.alive=a;o.hp=a?o.maxHp:0;o.t=t;o.k=q;dirty=true};
 F.inTallGrass=(x,z)=>grass.tallAt(x,z)>.06;
 F.clearArea=(x,z,r)=>{const c={x,z,r};clears.push(c);const turn=k=>{for(const q of cells)if(Math.hypot(q.x-x,q.z-z)<r+CELL)for(const o of q.nodes)if(!o.home&&Math.hypot(o.x-x,o.z-z)<r+(o.kind==='tree'?Math.min(o.r+1,2):.3)){o.hidden+=k;collide(o,!o.hidden&&o.alive)}grass.dirty(x,z,r);dirty=true};turn(1);return()=>{const i=clears.indexOf(c);if(i<0)return;clears.splice(i,1);turn(-1)}};
 F.flowersNear=(x,z,r,out)=>{out.length=0;const dn=phone?.62:1,a=Math.floor((x-r)/CELL)+HALF,e=Math.floor((x+r)/CELL)+HALF,c=Math.floor((z-r)/CELL)+HALF,d=Math.floor((z+r)/CELL)+HALF;for(let j=Math.max(0,c);j<=Math.min(39,d);j++)for(let i=Math.max(0,a);i<=Math.min(39,e);i++){const U=cells[j*40+i].under;if(U)for(let k=0;k<U.length;k++){const o=U[k];if(o.flower&&!o.hid&&o.u<=dn&&Math.hypot(o.x-x,o.z-z)<r)out.push(o)}}return out};
 F.crest=(o,v)=>{const s=shapeOf(o.shape);if(!s.crest){const p=s.near.geo.attributes.position.array,n=(s.near.geo.full||p.length/3)*3;let b=1;for(let i=1;i<n;i+=3)if(p[i]>p[b])b=i;s.crest=[p[b-1],p[b],p[b+1]]}const q=s.crest,c=Math.cos(o.yaw),n=Math.sin(o.yaw);return v.set(o.x+(q[0]*c+q[2]*n)*o.s,o.y+q[1]*o.s,o.z+(q[2]*c-q[0]*n)*o.s)};
 F.barkAt=(o,h,yaw,v)=>{const s=shapeOf(o.shape),L=s.bark||(s.bark={}),k=Math.round(h/o.s*3);let b=L[k];if(!b){const g=s.near.geo,p=g.attributes.position.array,f=g.attributes.fx.array,n=g.full||p.length/3;let x=0,z=0,w=0,R=0;for(let q=0;q<2;q++){for(let i=0;i<n;i++){const d=Math.abs(p[i*3+1]-k/3);if(f[i*3+2]>=1e4||d>.8)continue;const m=1-d;if(q)R+=Math.hypot(p[i*3]-x,p[i*3+2]-z)*m;else{x+=p[i*3]*m;z+=p[i*3+2]*m;w+=m}}if(!q){x/=w||1;z/=w||1}}b=L[k]=[x,z,R/(w||1)]}
  const c=Math.cos(o.yaw),n=Math.sin(o.yaw),e=b[2]*o.s;return v.set(o.x+(b[0]*c+b[1]*n)*o.s+Math.sin(yaw)*e,o.y+h,o.z+(b[1]*c-b[0]*n)*o.s+Math.cos(yaw)*e)};
 /* ---- parting grass: callers add walkers each frame, the nearest eight count ---- */
 const bends=Array.from({length:40},()=>({x:0,y:0,z:0,r:1,d:0}));let nb=0;F.bend=(p,r=1)=>{if(nb<40){const b=bends[nb++];b.x=p.x;b.y=p.y||0;b.z=p.z;b.r=r}};
 const old=Array.from({length:BENDS},()=>({x:0,y:-999,z:0,r:.01}));
 function putBends(dt){const pl=G.player;if(pl&&pl.pos){let has=false;for(let i=0;i<nb;i++)if(Math.abs(bends[i].x-pl.pos.x)+Math.abs(bends[i].z-pl.pos.z)<.2)has=true;if(!has)F.bend(pl.pos,pl.bonded?1.5:1.15)}const c=G.camera.position;for(let i=0;i<nb;i++){const b=bends[i];b.d=Math.hypot(b.x-c.x,b.z-c.z)}
  for(let i=0;i<BENDS;i++){const u=GU.uBend.value[i];let k=-1,bd=1e9;for(let q=0;q<nb;q++)if(bends[q].d<bd){bd=bends[q].d;k=q}if(k<0){u.y=-999;continue}const b=bends[k];b.d=1e9;u.set(b.x,b.y,b.z,b.r)}nb=0}
 /* ---- a felled tree tips over, then is gone ---- */
 const falls=[];function fell(o,who){let f=falls.find(q=>!q.on);if(!f&&falls.length<3){const m=new THREE.Mesh(shapeOf(o.shape).far.geo,mNear);m.frustumCulled=false;m.castShadow=true;root.add(m);falls.push(f={m,on:false,t:0,ax:new THREE.Vector3(),o:null})}if(!f)return;f.m.geometry=shapeOf(o.shape).near.geo;f.on=true;f.t=0;f.o=o;f.m.visible=true;const p=who&&who.pos||G.player&&G.player.pos||o.pos;_d.set(o.x-p.x,0,o.z-p.z);if(_d.lengthSq()<.01)_d.set(1,0,0);_d.normalize();f.dx=_d.x;f.dz=_d.z;f.ax.set(_d.z,0,-_d.x);f.m.position.copy(o.pos)}
 const _q2=new THREE.Quaternion();
 function moveFalls(dt){for(const f of falls){if(!f.on)continue;f.t+=dt;const k=Math.min(1,f.t/.85),a=k*k*1.45,s=f.o.s*(1-Math.max(0,Math.min(1,(f.t-.95)/.35)));_q.setFromAxisAngle(UP,f.o.yaw);_q2.setFromAxisAngle(f.ax,a);f.m.quaternion.copy(_q2).multiply(_q);f.m.scale.setScalar(Math.max(.001,s));if(k>=1&&!f.hit){f.hit=true;for(let i=1;i<4;i++)burst(i<2?'dust':'leaf',_d.set(f.o.x+f.dx*i*2,f.o.y+.4,f.o.z+f.dz*i*2),{color:i<2?'#c8a878':'#9adf5a',n:10,size:1.2});if(G.fx&&G.fx.shake)G.fx.shake(.12)}if(f.t>1.32){f.on=f.hit=false;f.m.visible=false}}}
 /* ---- choose what is drawn ---- */
 /* ---- tree tops make way. A top that hides you, the buddy you are after, the foe, the one joining you or the next light goes completely,
    and so does one the camera is in, or that fills the picture in front of you. Trunk and all: a trunk on its own looks sawn off. Only the shadow stays, and
    the trunk of a tree you are right beside, because you can still bump into it ---- */
 const thin1024=o=>(Math.min(15,Math.round(o.th*15))+Math.round((o.tk||0)*3)*16)*1024,aims=Array.from({length:12},()=>new THREE.Vector3()),thins=[],eye2=new THREE.Vector3(),vp=new THREE.Vector3();let na=0,thinT=0,stamp=0;
 const aim=(x,y,z)=>{if(na<aims.length)aims[na++].set(x,y,z)};
 function lookAts(cam){na=0;const P=G.player,B=G.battle,W=G.wild,p=P&&P.pos;if(!p)return 9;const s=P.sight;if(s)aim(s.x,s.y,s.z);else{aim(p.x,p.y+1,p.z);aim(p.x,p.y+1.7,p.z)}let main=null;
  const see=(w,far=30)=>{if(!w||!w.pos||w.gone)return false;const d=Math.hypot(w.pos.x-p.x,w.pos.z-p.z);if(d>far)return false;aim(w.pos.x,w.pos.y+(w.height||1)*.6,w.pos.z);if(!main)main=aims[na-1];return true};
  const J=G.joins&&G.joins.live;if(J)for(let i=0;i<J.length&&i<2;i++)if(see(J[i],45)){const q=J[i].pos;aim(q.x,q.y+4,q.z);aim(q.x,q.y+8,q.z)}
  see(P.locked,45);see(P.aim&&P.aim.active&&P.aim.target,45);if(B&&B.guardian)see(B.guardian.pos?B.guardian:B.guardian.w,70);const f=B&&B.active&&B.foes;if(f)for(let i=0;i<f.length&&i<3;i++)see(f[i]);
  const L=G.finds&&G.finds.next;if(L){aim(L.x,L.y,L.z);if(!main)main=aims[na-1]}if(W&&W.first)see(W.first);
  /* bushes, reeds and trunks: a clear line to you and to the one thing that matters most */
  eye2.copy(main||aims[0]);return cam.position.distanceTo(aims[0])}
 let dWill=9;
 /* does this tree stand in the picture? X,Y,Z the middle of its crown, w and h its half width and height, ox,oz,r the trunk, was: it is making way already,
    past: how much of the picture it may fill when it stands beyond you, or nothing for the usual */
 function blocks(cam,X,Y,Z,w,h,x0,z0,r,was,past){const c=cam.position,e=was?1.18:1,px=c.x-X,py=c.y-Y,pz=c.z-Z;if(Math.hypot(px/(w+1),py/(h+1),pz/(w+1))<1)return true;
  /* a trunk that stands between the camera and you: the whole tree, not a bite out of it */
  if(na){const A=aims[0],dx=A.x-c.x,dz=A.z-c.z,l=dx*dx+dz*dz,ox=x0-c.x,oz=z0-c.z,t=l>1?(ox*dx+oz*dz)/l:0;if(t>.04&&t<1&&Math.hypot(ox-dx*t,oz-dz*t)<r+(was?.5:.3)&&Math.hypot(x0-A.x,z0-A.z)-r>1.2)return true}
  for(let q=0;q<na;q++){const A=aims[q],ux=px/w,uy=py/h,uz=pz/w,dx=(A.x-c.x)/w,dy=(A.y-c.y)/h,dz=(A.z-c.z)/w,l=dx*dx+dy*dy+dz*dz,t=Math.max(0,Math.min(1,-(ux*dx+uy*dy+uz*dz)/(l||1)));if(Math.hypot(ux+dx*t,uy+dy*t,uz+dz*t)<1)return true}
  vp.set(X,Y,Z).applyMatrix4(cam.matrixWorldInverse);const d=-vp.z;if(d>.4&&d<dWill+(past?14:w*.6)){const tY=Math.tan(cam.fov*Math.PI/360),tX=tY*cam.aspect,rx=w/d/tX,ry=h/d/tY,x=vp.x/d/tX,y=vp.y/d/tY,ox=Math.min(1,x+rx)-Math.max(-1,x-rx),oy=Math.min(1,y+ry)-Math.max(-1,y-ry);if(ox>0&&oy>0&&ox*oy*.2>(d<dWill-.5?cam.aspect<1?.05:past||.08:past||(cam.aspect<1?.2:.35))/e)return true}
  return false}
 /* the same for a tree that belongs to somebody else (the town's own): t is {x,z,r, X,Y,Z,w,h of the crown, want} */
 F.inWay=t=>{const e=t.want?1.18:1;return blocks(G.camera,t.X,t.Y,t.Z,t.w*e+.25,t.h*e+.25,t.x,t.z,t.r,t.want,.055)};
 function crowns(cam,dt){if((thinT-=dt)>0)return;thinT=.05;dWill=lookAts(cam);const c=cam.position,a=Math.floor(c.x/CELL)+HALF,b=Math.floor(c.z/CELL)+HALF;
  for(let j=Math.max(0,b-2);j<=Math.min(39,b+2);j++)for(let i=Math.max(0,a-2);i<=Math.min(39,a+2);i++){const N=cells[j*40+i].nodes;for(let k=0;k<N.length;k++){const o=N[k];if(o.kind!=='tree')continue;const T=shapeOf(o.shape).top;if(!T)continue;let want=0;
   if(o.alive&&!o.hidden){const s=o.s*o.k,cs=Math.cos(o.yaw),sn=Math.sin(o.yaw),X=o.x+(T.x*cs+T.z*sn)*s,Z=o.z+(T.z*cs-T.x*sn)*s,Y=o.y+T.y*s,e=o.want?1.18:1,w=T.w*s*e+.25,h=T.h*s*e+.25,px=c.x-X,py=c.y-Y,pz=c.z-Z;
    if(px*px+pz*pz<NEAR*NEAR){if(blocks(cam,X,Y,Z,w,h,o.x,o.z,o.r,o.want))want=1}}
   if(want)o.hold=.4;else if(o.hold>0){o.hold-=.05;want=1}if(want&&!o.want||!want&&o.want){o.want=want;if(!thins.includes(o))thins.push(o)}}}}
 function thinning(dt){for(let i=thins.length-1;i>=0;i--){const o=thins[i],was=o.th||0,cp=G.camera.position,far=Math.hypot(o.x-cp.x,o.z-cp.z)>NEAR+3;if(far)o.want=o.hold=0;const th=o.want?Math.min(1,was+dt/.2):far?0:Math.max(0,was-dt/.5),me=G.player&&G.player.pos,by=me?Math.hypot(o.x-me.x,o.z-me.z)-o.r:9,wk=o.tk||0,tk=o.tk=by<(wk?1.5:1.2)?(was?Math.min(1,wk+dt/.25):1):Math.max(0,wk-dt/.35);if(!th&&!o.want)thins.splice(i,1);if(th===was&&tk===wk)continue;o.th=th;
   if(o.ls===stamp){const M=shapeOf(o.shape).near.mesh;M.instanceColor.array[o.li*3]=tintOf(o)[0]+thin1024(o);M.instanceColor.addUpdateRange(o.li*3,1);M.instanceColor.needsUpdate=true}}}
 const lastP=new THREE.Vector3(1e9,0,0),lastD=new THREE.Vector3(),dir=new THREE.Vector3();let hold=0,lastFov=0,turn=0;
 function refill(cam,all,go){stamp++;const V=FU.uView.value,under=(phone?56:72),more=[];for(const n in shapes){shapes[n].near.n=0;shapes[n].far.n=0;if(shapes[n].dist)shapes[n].dist.n=0}
  for(let i=0;i<1600;i++){const c=cells[i],h=Math.hypot(c.x-cam.x,c.z-cam.z);if(h>V+18)continue;const close=h<34;_sp.center.set(c.x,c.y+4,c.z);_sp.radius=25+h*.09;if(!close&&!_f.intersectsSphere(_sp))continue;
   const L=c.nodes;for(let k=0;k<L.length;k++){const o=L[k];if(o.hidden)continue;const d=Math.hypot(o.x-cam.x,o.y-cam.y,o.z-cam.z);if(d>V)continue;if(o.alive||o.k<1&&o.t<=0){const s=shapeOf(o.shape);if(s.cull&&d>s.cull)continue;const Y=d<(o.home?Math.min(o.lod,s.lod):s.lod)?s.near:d>HILL&&s.dist||s.far;if(Y===s.near&&s.top){o.li=Y.n;o.ls=stamp;put(Y,o.k<1?mat(o,o.s,o.k):o.mx,tintOf(o),o.th?thin1024(o):0)}else put(Y,o.k<1?mat(o,o.s,o.k):o.mx,tintOf(o))}
    else if(d<80){const s=shapeOf(AFTER[o.kind]);put(d<s.lod?s.near:s.far,mat(o,o.s*(o.shape==='oak'?2:o.shape==='sapling'||o.shape==='firlet'?.6:1)),o.kind==='tree'?WHITE:tintOf(o))}}
   if(h<under+16){if(!c.under){more.push(c);c._h=h;continue}const U=c.under;const dn=phone?.62:1;for(let k=0;k<U.length;k++){const o=U[k];if(o.hid||o.u>dn)continue;const d=Math.hypot(o.x-cam.x,o.z-cam.z);if(d>under)continue;const s=shapeOf(o.shape);if(d>s.cull)continue;put(d<s.lod?s.near:s.far,o.mx,o.pt)}}}
  for(const n in shapes)for(const k of LODS){const L=shapes[n][k];if(!L||!L.mesh)continue;const M=L.mesh;M.count=L.n;M.visible=L.n>0;if(L.n){M.instanceMatrix.clearUpdateRanges();M.instanceMatrix.addUpdateRange(0,L.n*16);M.instanceMatrix.needsUpdate=true;M.instanceColor.clearUpdateRanges();M.instanceColor.addUpdateRange(0,L.n*3);M.instanceColor.needsUpdate=true}}
  if(more.length&&(all||go)){more.sort((a,b)=>a._h-b._h);const t=performance.now();let n=0;for(const c of more){if(n&&!all)break;n++;seed(c)}return 1}return more.length?2:0}
 function seed(c){const i=c.i%40,j=(c.i/40)|0,near=(x,z)=>{if(grass.tallAt(x,z)>0||G.world.free&&!G.world.free(x,z,.2))return true;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=cells[c.i+a+b*40];if(q)for(const o of q.nodes)if(Math.hypot(o.x-x,o.z-z)<o.r+.5)return true}return false};c.under=planUnder(i,j,near);let k=0;for(const o of c.under){o.u=(k++*.618)%1;o.mx=new Float32Array(mat(o,o.s));o.pt=pack(o.tint);o.hid=clears.some(q=>Math.hypot(q.x-o.x,q.z-o.z)<q.r+.2)}}
 const reclear=()=>{for(const c of cells)if(c.under)for(const o of c.under)o.hid=clears.some(q=>Math.hypot(q.x-o.x,q.z-o.z)<q.r+.2)};const ca=F.clearArea;F.clearArea=(x,z,r)=>{const u=ca(x,z,r);reclear();return()=>{u();reclear()}};
 function reset(){for(const o of dead){o.alive=true;o.hp=o.maxHp;o.k=1;o.t=0;collide(o,!o.hidden)}dead.clear();dirty=true}G.on('newgame',reset);G.on('loaded',reset);
 /* ---- picking by hand ---- */
 let pick=null,wired=false;function wire(){wired=true;if(!G.interact)return;G.interact.add({pos:()=>pick&&pick.pos,r:2.3,anyY:true,label:()=>pick&&pick.kind==='reed'?'CUT REEDS':'PICK BERRIES',when:()=>!!pick&&pick.alive&&!pick.hidden,fn(){const o=pick;if(!o)return;if(G.player&&G.player.model&&G.player.model.play)G.player.model.play('pluck');F.hitNode(o,9,G.player)}})}
 const HAND=['bush','reed'];let tick=0,reach=1;
 /* when a Guardian is lit, flowers puff petals as the wave goes by: the ones near you, in the order it reaches them */
 const puffs=[];let pi=0,pw=0;const wp=new THREE.Vector3(),PETALS={n:5,size:.8},PC=['#ffb8d4','#fff0b8','#ffffff'];
 G.on('guardianLit',o=>{const g=o&&o.g,p=G.player&&G.player.pos;if(!g||!p||g.sp==='BOTTIE'||!(g.x!==undefined))return;puffs.length=pi=0;for(const c of cells)if(c.under&&Math.hypot(c.x-p.x,c.z-p.z)<62)for(const f of c.under)if(!f.hid&&(f.flower||f.u<.12)){f.wd=Math.hypot(f.x-g.x,f.z-g.z);puffs.push(f)}puffs.sort((a,b)=>a.wd-b.wd);const step=Math.max(1,Math.ceil(puffs.length/46));let n=0;for(let i=0;i<puffs.length;i+=step)puffs[n++]=puffs[i];puffs.length=n});
 const petals=dt=>{const w=G.sky&&G.sky.lit;if(!w||!w.wave||w.front===undefined){pw+=dt;if(pw>2)puffs.length=pi=0;return}pw=0;for(let k=0;k<2&&pi<puffs.length&&puffs[pi].wd<w.front;k++){const f=puffs[pi++];wp.set(f.x,f.y+.5,f.z);PETALS.color=PC[pi%3];burst('petal',wp,PETALS)}};
 F.update=dt=>{if(!wired)wire();GU.uT.value+=dt;const sky=G.sky,cam=G.camera;const wx=sky&&sky.weather;GU.uWind.value=damp(GU.uWind.value,wx==='storm'||wx==='wind'?2:wx==='rain'?1.5:1,.6,dt);FU.uGlow.value=damp(FU.uGlow.value,sky&&sky.isNight?1.5:.6,1.5,dt);FU.uView.value=G.q.view;
  const pl=G.player;if(pl&&pl.pos){tick-=dt;if(tick<=0){tick=.12;pick=G.playing?F.nearestNode(pl.pos,HAND,2.4):null}}
  for(const o of dead){if(o.t>0){o.t-=dt;if(o.t<=0){if(pl&&pl.pos&&Math.hypot(pl.pos.x-o.x,pl.pos.z-o.z)<o.r+1.4){o.t=2;continue}o.k=.05;dirty=true}}else{o.k=Math.min(1,o.k+dt/.9);dirty=true;if(o.k>=1){o.alive=true;o.hp=o.maxHp;collide(o,!o.hidden);dead.delete(o)}}}
  for(let i=shakes.length-1;i>=0;i--){const s=shakes[i];s.t+=dt;s.p=Math.max(0,1-s.t/.45);if(s.p<=0||!s.o.alive)shakes.splice(i,1)}for(let i=0;i<SHAKES;i++){const s=shakes[i],u=FU.uShake.value[i];if(s)u.set(s.o.x,s.o.z,s.p,s.t);else u.z=0}
  moveFalls(dt);putBends(dt);if(puffs.length)petals(dt);const rk=G.q.reach||1;if(rk!==reach){reach=Math.abs(rk-reach)<.01?rk:reach+(rk-reach)*Math.min(1,dt*1.5);grass.reach(reach);dirty=true}
  /* scenery is only re-sorted when the camera has really moved or turned */
  cam.updateMatrixWorld();cam.getWorldDirection(dir);/* a posed picture (a talk, a stroke, a look): trunks and flowers in the way go too */FU.uAll.value=Math.max(0,Math.min(1,FU.uAll.value+(G.player&&G.player.sight?dt:-dt)*4));crowns(cam,dt);if(thins.length)thinning(dt);if(na){const E=FU.uEye.value;E[0].copy(aims[0]).applyMatrix4(cam.matrixWorldInverse);E[1].copy(eye2).applyMatrix4(cam.matrixWorldInverse)}
  hold-=dt;const mv=lastP.distanceToSquared(cam.position),jump=mv>1600;if(!(dirty||hold<=0||mv>4||dir.dot(lastD)<.9976||cam.fov!==lastFov))return;
  _pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_f.setFromProjectionMatrix(_pm);lastP.copy(cam.position);lastD.copy(dir);lastFov=cam.fov;dirty=false;hold=1;
  turn^=1;const a=refill(cam.position,jump,turn),b=grass.fill(cam.position,_f,jump?9999:a===1&&turn?0:1);if(a||b||jump)dirty=true};
 return Object.assign(F,{reset,material:mNear})}
