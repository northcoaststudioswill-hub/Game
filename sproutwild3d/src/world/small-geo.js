/* The bodies of the small animals: one mesh for all of them, one draw call. Every corner knows whose it is (aId) and which part it belongs to
   (aP: part, and the point it turns about). Where each animal is and how it holds itself comes from a small texture, four numbers to a cell:
     row 0  x y z yaw       row 1  size, pitch, roll, wing lift       row 2  leg swing, wing fold, head pitch, head turn       row 3  tail, glow, squash, wriggle
   parts: 0 body · 1 left wing · 2 right wing · 3, 4 legs, taking turns · 5 head · 6 tail · 7 a light · 8 wriggles along its length
   Animals face +z with their feet at y 0. Only those that are out are in the index, so nobody pays for the rest. */
import {THREE,toon,part,merge,cone} from '../core/kit.js';
const T=6.28319,ell=(x,y,z,a=7,b=5)=>{const g=new THREE.SphereGeometry(1,a,b);g.scale(x,y,z);return g},flat=pts=>{/* a fan of thin triangles */const p=[];for(let i=2;i<pts.length;i++)p.push(...pts[0],...pts[i-1],...pts[i]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
const rod=(a,b,w)=>{/* a leg: two crossed slivers from a to b */const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],p=[];for(const s of[[w,0,0],[0,0,w]])p.push(a[0]-s[0],a[1],a[2]-s[2],a[0]+s[0],a[1],a[2]+s[2],b[0],b[1],b[2]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
/* a list of [part, hinge, piece] */
class Body{constructor(){this.L=[]}add(g,c,o,p=0,h=[0,0,0]){const q=part(g,c,o),n=q.attributes.position.count,a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([p,...h],i*4);q.setAttribute('aP',new THREE.BufferAttribute(a,4));this.L.push(q);return this}
 pair(f){f(1,1);f(-1,2);return this}geo(){return merge(this.L)}}
const shadeUp=(a,b,y0,y1)=>{const A=new THREE.Color(a),B=new THREE.Color(b),C=new THREE.Color();return(x,y)=>C.copy(A).lerp(B,Math.max(0,Math.min(1,(y-y0)/(y1-y0))))};
/* ---- birds: 34 cm from beak to tail ---- */
function bird(top,belly,wing,o={}){const b=new Body(),beak=o.beak||'#f0a030',cap=o.cap||top;
 b.add(ell(.085,.082,.125,8,6),(x,y,z)=>y<-.012+z*.12?belly:top,{p:[0,.135,0],r:[-.28,0,0]});
 const H=[0,.19,.085];b.add(ell(.068,.066,.066,8,6),(x,y,z)=>z>.032&&y<.012?(o.face||belly):cap,{p:[0,.225,.11]},5,H);b.add(cone(.02,.065,4),beak,{p:[0,.218,.19],r:[Math.PI/2,0,0]},5,H);
 for(const s of[-1,1]){b.add(ell(.014,.017,.012,4,3),'#1a1622',{p:[s*.05,.238,.142]},5,H);b.add(rod([s*.032,.075,-.005],[s*.034,0,.012],.009),beak,{},s>0?3:4,[0,.08,0])}
 if(o.crest)b.add(cone(.03,.09,4),o.crest,{p:[0,.3,.075],r:[-.5,0,0]},5,H);
 b.add(flat([[-.028,.14,-.09],[.028,.14,-.09],[.05,.125,-.24],[0,.13,-.25],[-.05,.125,-.24]]),wing,{},6,[0,.14,-.09]);
 return b.pair((s,p)=>{const x=s*.066;b.add(flat([[x,.175,.055],[x+s*.13,.18,.06],[x+s*.25,.18,-.03],[x+s*.17,.175,-.1],[x,.165,-.1]]),(X,y,z)=>Math.abs(X)>.2||z<-.07?(o.tip||'#2c2a3c'):wing,{},p,[x,.17,0])}).geo()}
/* ---- the squirrel of the south gate ---- */
function squirrel(){const b=new Body(),R='#c8642c',L='#f4dcb4',H=[0,.2,.1];b.add(ell(.085,.1,.12,8,6),(x,y,z)=>z>.045&&y<.05?L:R,{p:[0,.12,0],r:[-.45,0,0]});b.add(ell(.066,.062,.078,8,6),(x,y,z)=>y<-.018&&z>0?L:R,{p:[0,.245,.115]},5,H);
 for(const s of[-1,1]){b.add(cone(.024,.07,4),'#8c3e1c',{p:[s*.04,.315,.085]},5,H);b.add(ell(.013,.016,.012,4,3),'#1a1622',{p:[s*.05,.262,.155]},5,H);b.add(ell(.034,.05,.055,5,4),R,{p:[s*.07,.05,-.04]},s>0?3:4,[0,.08,-.04]);b.add(rod([s*.045,.14,.09],[s*.03,.085,.15],.02),'#a84e20',{},s>0?4:3,[0,.13,.08])}
 b.add(ell(.018,.022,.018,5,4),'#8a5a2c',{p:[0,.08,.155]});b.add(ell(.012,.012,.012,4,3),'#3a2018',{p:[0,.24,.195]},5,H);
 for(const[y,z,r]of[[.06,-.125,.05],[.115,-.175,.068],[.185,-.205,.08],[.26,-.205,.085],[.33,-.175,.078],[.375,-.12,.055]])b.add(ell(r*.85,r,r,6,5),shadeUp('#b85824','#f0a460',-.05,.08),{p:[0,y,z]},6,[0,.06,-.1]);return b.geo()}
function frog(){const b=new Body(),g=shadeUp('#d4e88c','#4ca43c',-.05,-.015);b.add(ell(.085,.058,.11,8,6),g,{p:[0,.07,0],r:[-.35,0,0]});for(const s of[-1,1]){b.add(ell(.03,.03,.03,5,4),'#58b444',{p:[s*.048,.128,.052]});b.add(ell(.016,.017,.012,4,3),'#1c1a14',{p:[s*.054,.135,.076]});b.add(ell(.032,.032,.07,5,4),'#3e9034',{p:[s*.085,.034,-.035],r:[0,s*.5,0]},3,[0,.05,-.05]);b.add(rod([s*.06,.05,.05],[s*.085,0,.09],.018),'#58b444',{},4,[0,.05,.05])}b.add(ell(.05,.028,.03,6,4),'#e8f0b0',{p:[0,.062,.082]},7,[0,.062,.07]);return b.geo()}
function crab(){const b=new Body(),c='#f0603c',d='#c83c28';b.add(ell(.115,.055,.085,9,6),shadeUp('#ffd0a0',c,-.045,-.005),{p:[0,.075,0]});for(const s of[-1,1]){b.add(rod([s*.04,.1,.06],[s*.045,.16,.07],.01),d,{});b.add(ell(.017,.019,.017,5,4),'#1c1624',{p:[s*.045,.165,.072]});for(let i=0;i<3;i++){const z=.035-i*.045,x=s*.095;b.add(rod([x,.075,z],[s*.165,.1,z*1.4],.012),d,{},3+(i+(s>0?1:0))%2,[x,.08,z]);b.add(rod([s*.165,.1,z*1.4],[s*.2,0,z*1.7],.012),d,{},3+(i+(s>0?1:0))%2,[x,.08,z])}
  b.add(rod([s*.09,.08,.06],[s*.13,.1,.12],.018),d,{},5,[0,.08,.05]);b.add(ell(.042,.034,.05,6,4),c,{p:[s*.13,.105,.145],r:[0,-s*.4,0]},5,[0,.08,.05])}return b.geo()}
/* ---- on wings ---- */
function flutter(o){const b=new Body(),q=o.s||1;b.add(ell(.012*q,.012*q,.055*q,4,4),o.body,{p:[0,.03,0]});b.add(rod([.004,.035,.05*q],[.03*q,.075*q,.09*q],.004),o.body);b.add(rod([-.004,.035,.05*q],[-.03*q,.075*q,.09*q],.004),o.body);
 return b.pair((s,p)=>{const x=s*.008,W=(L,c,y)=>b.add(flat(L.map(([a,z])=>[x+s*a*q,.03+y,z*q])),c,{},p,[x,.03,0]);
  W([[0,.03],[.05,.115],[.14,.13],[.165,.075],[.12,.01],[0,-.005]],o.edge,0);W([[.015,.03],[.055,.092],[.125,.1],[.135,.066],[.1,.02],[.01,.005]],o.c,.002);W([[.015,.03],[.055,.092],[.125,.1],[.135,.066],[.1,.02],[.01,.005]],o.c,-.002);
  if(o.tail){W([[0,.01],[.11,-.01],[.12,-.07],[.075,-.12],[.085,-.26],[.05,-.25],[.035,-.13],[0,-.06]],o.c2,0)}else{W([[0,.005],[.1,-.01],[.115,-.06],[.06,-.1],[0,-.05]],o.edge,0);W([[.01,0],[.085,-.02],[.09,-.056],[.055,-.08],[.01,-.045]],o.c2,.002);W([[.01,0],[.085,-.02],[.09,-.056],[.055,-.08],[.01,-.045]],o.c2,-.002)}
  if(o.spot)for(const y of[.004,-.004])W([[.085,.07],[.105,.085],[.118,.066],[.1,.05]],o.spot,y)}).geo()}
/* ---- the eight bugs of Will's 2D game, in its own colours (original-2d/sw-bugs.js) ---- */
function ladybug(){const b=new Body(),R='#e04838',K='#14101e';b.add(new THREE.SphereGeometry(.062,9,4,0,T,0,Math.PI/2),(x,y,z)=>Math.abs(x)<.007?K:R,{s:[1,.95,1.15],p:[0,.012,-.008]});b.add(ell(.034,.026,.026,6,4),K,{p:[0,.026,.066]});for(const s of[-1,1]){b.add(ell(.008,.009,.006,4,3),'#ffffff',{p:[s*.02,.038,.086]});for(const[x,y,z]of[[.03,.05,.022],[.042,.036,-.03],[.018,.06,-.034]])b.add(ell(.012,.009,.012,5,3),K,{p:[s*x,y+.006,z]});for(let i=0;i<3;i++)b.add(rod([s*.045,.018,.03-i*.032],[s*.08,0,.04-i*.04],.006),K,{},3+i%2,[0,.02,0])}
 return b.pair((s,p)=>b.add(flat([[s*.01,.055,.03],[s*.15,.06,-.02],[s*.12,.06,-.08],[s*.03,.055,-.06]]),'#f4ece0',{s:[1,1,1]},p,[s*.01,.055,0])).geo()}
function woolly(){const b=new Body();for(let i=0;i<7;i++){const z=.105-i*.035,c=i<2||i>4?'#3a2414':'#d8902c';b.add(ell(.034,.036,.026,7,4),c,{p:[0,.034,z]},8);for(let k=0;k<5;k++){const a=(k/4-.5)*2.4;b.add(cone(.006,.022,3),c,{p:[Math.sin(a)*.036,.034+Math.cos(a)*.038,z],r:[0,0,-a]},8)}}return b.geo()}
function mantis(){const b=new Body(),G1='#7ec850',G2='#3a7d2e',H=[0,.245,.085];b.add(ell(.024,.022,.095,6,5),shadeUp(G2,G1,-.02,.012),{p:[0,.1,-.07],r:[.18,0,0]});b.add(rod([0,.11,0],[0,.25,.085],.016),G1,{});b.add(rod([0,.25,.085],[0,.11,0],.016),G1,{});b.add(ell(.034,.022,.02,6,4),G1,{p:[0,.262,.095]},5,H);
 for(const s of[-1,1]){b.add(ell(.015,.017,.014,5,4),'#e8f4a0',{p:[s*.03,.272,.1]},5,H);b.add(rod([s*.01,.28,.1],[s*.035,.345,.15],.004),G2,{},5,H);const f=[s*.012,.22,.07];b.add(rod(f,[s*.03,.17,.13],.012),G1,{},7,[0,.22,.07]);b.add(rod([s*.03,.17,.13],[s*.022,.235,.155],.012),G2,{},7,[0,.22,.07]);for(let i=0;i<2;i++){const z=-.01-i*.06;b.add(rod([s*.015,.1,z],[s*.075,.12,z-.01+i*-.02],.007),G1,{});b.add(rod([s*.075,.12,z-.01+i*-.02],[s*.1,0,z+.02-i*.05],.007),G2,{})}}return b.geo()}
function mayfly(){const b=new Body(),C1='#b8a868',C2='#f0e8c8';b.add(ell(.012,.012,.05,4,4),C1,{p:[0,.03,0],r:[-.3,0,0]});for(let i=-1;i<2;i++)b.add(rod([0,.02,-.045],[i*.035,.045,-.15],.003),C1,{});return b.pair((s,p)=>b.add(flat([[s*.005,.035,.02],[s*.09,.05,.045],[s*.115,.05,-.01],[s*.05,.04,-.03]]),C2,{},p,[s*.005,.035,0])).geo()}
function hell(){const b=new Body(),D='#3a2c22',L='#8a6a48';for(let i=0;i<6;i++){const z=.05-i*.032;b.add(ell(.03-i*.002,.018,.02,6,4),i%2?L:D,{p:[0,.026,z]},8);if(i<5)for(const s of[-1,1])b.add(rod([s*.025,.024,z],[s*(.066-i*.004),.004,z-.012],.006),L,{},3+(i+(s>0?1:0))%2,[0,.02,z])}b.add(ell(.036,.022,.03,6,4),D,{p:[0,.028,.092]});for(const s of[-1,1])b.add(flat([[s*.012,.03,.11],[s*.036,.03,.13],[s*.006,.03,.165]]),'#d8b078',{});return b.geo()}
function cicada(){const b=new Body(),G1='#4a6a3a';b.add(ell(.036,.03,.07,7,5),shadeUp('#26361e',G1,-.02,.015),{p:[0,.032,-.01]});b.add(ell(.042,.028,.026,6,4),G1,{p:[0,.034,.062]});for(const s of[-1,1])b.add(ell(.012,.012,.012,4,3),'#c83828',{p:[s*.042,.042,.074]});return b.pair((s,p)=>b.add(flat([[s*.012,.058,.045],[s*.05,.052,.02],[s*.062,.036,-.09],[s*.035,.045,-.135],[s*.008,.058,-.06]]),'#d8e8f0',{},p,[s*.012,.055,.03])).geo()}
function firefly(){const b=new Body();b.add(ell(.016,.014,.036,5,4),'#3a3a28',{p:[0,.03,.012]});b.add(ell(.019,.018,.026,6,4),'#fff3b0',{p:[0,.028,-.03]},7,[0,.03,0]);return b.pair((s,p)=>b.add(flat([[s*.008,.042,.02],[s*.06,.05,.03],[s*.07,.05,-.01],[s*.02,.042,-.02]]),'#6a6a50',{},p,[s*.008,.042,0])).geo()}
/* name: its bodies, taken in turn */
const K={
 bird:[bird('#5a86d8','#f4e4cc','#3c62b0',{face:'#f08848'}),bird('#8a6a4c','#f2dcb8','#6c4e36',{cap:'#a8462c'}),bird('#e85a48','#f8d8b8','#b83a34',{crest:'#e85a48',face:'#2c2430'}),bird('#f0c83c','#fff0b0','#50483c',{})],
 gull:[bird('#e4e8f0','#ffffff','#a8b4c8',{beak:'#f8b830',cap:'#ffffff'})],squirrel:[squirrel()],frog:[frog()],crab:[crab()],
 fly:[flutter({body:'#2c2430',edge:'#2c2430',c:'#ff9a2c',c2:'#ffc04c',spot:'#fff0c0'}),flutter({body:'#28304c',edge:'#2c4a9c',c:'#6cb4ff',c2:'#9cd4ff'}),flutter({body:'#4c4030',edge:'#e8d8a0',c:'#fffbe8',c2:'#fff0b8',spot:'#f0a040'}),flutter({body:'#3c2438',edge:'#8c3470',c:'#f47cb8',c2:'#ffb0d4'})],
 moth:[flutter({body:'#6a5844',edge:'#8a7458',c:'#d8c49c',c2:'#b89c74',spot:'#6a5844',s:.8})],luna:[flutter({body:'#f4fff4',edge:'#7cc894',c:'#a8e8b8',c2:'#a8e8b8',spot:'#e8fff0',tail:1,s:1.35})],
 ladybug:[ladybug()],woolly:[woolly()],mantis:[mantis()],mayfly:[mayfly()],hell:[hell()],cicada:[cicada()],firefly:[firefly()]};
/* herd: [[kind,how many],...] -> {mesh, tex, list:[{k,id,tris}], show(on)} */
export function makeHerd(herd){const G=[],list=[],at=[];let n=0;for(const[k,c]of herd)for(let i=0;i<c;i++){const g=K[k][i%K[k].length].clone(),m=g.attributes.position.count,a=new Float32Array(m).fill(list.length);g.setAttribute('aId',new THREE.BufferAttribute(a,1));G.push(g);at.push([n,m]);n+=m;list.push({k,id:list.length,tris:m/3})}
 const g=merge(G),N=list.length,S=new Float32Array(N*16),tex=new THREE.DataTexture(S,N,4,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;for(const q of G)q.dispose();
 const idx=new Uint16Array(Math.min(65535,n));g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(n):idx,1));g.index.setUsage(THREE.DynamicDrawUsage);g.setDrawRange(0,0);const uG={value:1},m=toon({side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uS={value:tex};s.vertexShader=`attribute float aId;attribute vec4 aP;uniform sampler2D uS;varying float vGl;
 vec2 rt(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}\n`+s.vertexShader.replace('#include <beginnormal_vertex>',`int id=int(aId+.5);vec4 s0=texelFetch(uS,ivec2(id,0),0),s1=texelFetch(uS,ivec2(id,1),0),s2=texelFetch(uS,ivec2(id,2),0),s3=texelFetch(uS,ivec2(id,3),0);
 vec3 q=position-aP.yzw,e=normal;float k=aP.x;vGl=0.0;
 if(k>.5&&k<2.5){float w=k<1.5?s1.w:-s1.w;q.x*=mix(1.0,.42,s2.y);q.z-=abs(q.x)*s2.y*.9;q.xy=rt(q.xy,w);e=vec3(rt(vec2(0.0,1.0),w),.0);}
 else if(k>2.5&&k<4.5){float w=k<3.5?s2.x:-s2.x;q.yz=rt(q.yz,w);}
 else if(k>4.5&&k<5.5){q.yz=rt(q.yz,s2.z);e.yz=rt(e.yz,s2.z);q.xz=rt(q.xz,-s2.w);e.xz=rt(e.xz,-s2.w);}
 else if(k>5.5&&k<6.5){q.yz=rt(q.yz,s3.x);q.x+=s3.w*q.y;}
 else if(k>6.5&&k<7.5){vGl=s3.y;q*=1.0+s3.w;}
 else if(k>7.5){q.y+=max(0.0,sin(position.z*34.0+s3.w))*s3.x*.03;}
 q+=aP.yzw;q.y*=1.0-s3.z;q.xz*=1.0+s3.z*.5;q*=s1.x;q.xy=rt(q.xy,s1.z);e.xy=rt(e.xy,s1.z);q.yz=rt(q.yz,s1.y);e.yz=rt(e.yz,s1.y);q.xz=rt(q.xz,-s0.w);e.xz=rt(e.xz,-s0.w);
 vec3 objectNormal=e;`).replace('#include <begin_vertex>','vec3 transformed=q+s0.xyz;');
  s.fragmentShader='varying float vGl;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor*vGl;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};m.customProgramCacheKey=()=>'sw-small';
 const mesh=new THREE.Mesh(g,m);mesh.name='small animals';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.visible=false;
 return{mesh,tex,S,N,list,tris:0,show(on){const I=g.index.array;let c=0;for(let i=0;i<N;i++)if(on(i)){const[a,m]=at[i];for(let j=0;j<m;j++)I[c++]=a+j}g.setDrawRange(0,c);this.tris=c/3;g.index.clearUpdateRanges();g.index.addUpdateRange(0,c);g.index.needsUpdate=true;mesh.visible=c>0}}}
/* ---- soft shadows under them, the glow of the ones that shine, and the rings rain makes on the ground: flat cards, one more draw call ---- */
export function makeCards(N){const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2);g.index=q.index;g.setAttribute('position',q.attributes.position);const a=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),b=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);a.setUsage(THREE.DynamicDrawUsage);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('a',a);g.setAttribute('b',b);g.instanceCount=0;
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uL:{value:new THREE.Color(1,1,1)}},
  vertexShader:`attribute vec4 a;attribute vec2 b;varying vec2 v;varying vec2 w;void main(){v=position.xy;w=b;vec3 p=a.xyz;if(b.x>1.5){vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);p+=(R*position.x+U*position.y)*a.w;}else p+=vec3(position.x,0.,-position.y)*a.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform vec3 uL;varying vec2 v;varying vec2 w;void main(){float r=length(v);if(r>1.)discard;vec4 c;if(w.x<.5){float a=(1.-r*r)*w.y;c=vec4(vec3(.02,.05,.06)*a,a);}else if(w.x<1.5){float d=abs(r-(.25+.62*w.y)),a=smoothstep(.13,.03,d)*(1.-w.y)*.75;c=vec4(uL*a,a*.6);}else{float a=pow(1.-r,2.2)*w.y;c=vec4(vec3(.95,1.,.45)*a,0.);}
  gl_FragColor=c;
  #include <colorspace_fragment>
  }`});
 const M=new THREE.Mesh(g,m);M.name='small shadows';M.frustumCulled=false;M.matrixAutoUpdate=false;M.renderOrder=5;M.visible=false;let n=0;
 return{mesh:M,light:m.uniforms.uL.value,begin(){n=0},put(x,y,z,r,mode,k){if(n>=N)return;a.array[n*4]=x;a.array[n*4+1]=y;a.array[n*4+2]=z;a.array[n*4+3]=r;b.array[n*2]=mode;b.array[n*2+1]=k;n++},end(){g.instanceCount=n;M.visible=n>0;if(n){a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true;b.clearUpdateRanges();b.addUpdateRange(0,n*2);b.needsUpdate=true}}}}
