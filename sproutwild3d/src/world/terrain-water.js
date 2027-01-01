/* Sea, the Rocky River, the lakes and the Peak's waterfall. One shader, two draw calls (sea; everything else) plus the mist. */
import {THREE,rng} from '../core/kit.js';import {heightAt,waterAt,RIVER,riverAt,LAKES,sm} from '../core/height.js';import {U,FOG,fogU,noiseTex} from './terrain-paint.js';import {foam} from './terrain-rocky.js';
export const FALL={x:-60,z0:-262,z1:-226,w:7}; /* where the river comes off the Peak */
const uLight={value:new THREE.Color(1,1,1)},uSky={value:new THREE.Color('#bfe6fa')},uSun={value:new THREE.Vector3(.4,.8,.3)};
let mat=null;const makeMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:Object.assign(fogU(),{uN:U.uN,uT:U.uT,uHaze:U.uHaze,uLight,uSky,uSun}),
 vertexShader:`attribute float aD;attribute vec2 aF;attribute vec3 aK;uniform float uT;varying float vD;varying vec2 vF;varying vec3 vK;varying vec3 vWP;
 #include <fog_pars_vertex>
 void main(){vD=aD;vF=aF;vK=aK;vec3 q=position;float bob=(1.0-aK.x);q.y+=bob*(sin(uT*.8+position.x*.05)*.05+sin(uT*1.1+position.z*.07)*.04)*smoothstep(.3,2.0,aD);vWP=q;vec4 mvPosition=modelViewMatrix*vec4(q,1.0);gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`,
 fragmentShader:`uniform sampler2D uN;uniform float uT;uniform float uHaze;uniform vec3 uLight;uniform vec3 uSky;uniform vec3 uSun;varying float vD;varying vec2 vF;varying vec3 vK;varying vec3 vWP;
 #include <fog_pars_fragment>
 void main(){float dist=length(vWP-cameraPosition);vec3 V=normalize(cameraPosition-vWP);
  vec3 shallow=vec3(.16,.66,.68),deep=vec3(.025,.25,.52),foamC=vec3(.93,.99,1.0);vec3 col;float al;
  if(vK.x>.5){ /* falling water: vK.y = metres down, vK.z = -1..1 across */
   vec3 a=texture2D(uN,vec2(vK.z*.42,vK.y*.021-uT*.42)).rgb,b=texture2D(uN,vec2(vK.z*.9+.4,vK.y*.05-uT*.8)).rgb;
   float st=smoothstep(.44,.6,a.g*.55+b.r*.45),edge=smoothstep(.62,.95,abs(vK.z)+(b.g-.5)*.5);col=mix(vec3(.2,.62,.82),vec3(.62,.88,.97),a.r);col=mix(col,foamC,max(st*.9,edge*.8));al=.95*(1.0-smoothstep(.9,1.0,abs(vK.z)+(a.g-.5)*.25));al*=smoothstep(0.0,2.0,vK.y);
  }else{
   vec2 w=vWP.xz-vF*uT;vec3 a=texture2D(uN,w*.032+vec2(uT*.006,uT*.004)).rgb,b=texture2D(uN,w*.021-vec2(uT*.005,-uT*.006)+a.rg*.05).rgb;float n=(a.r+b.b)*.5,near=smoothstep(170.0,30.0,dist);
   float d=vD+(a.g-.5)*.9;float k=smoothstep(.9,1.35,d)*.45+smoothstep(2.6,3.3,d+n)*.55;col=mix(shallow,deep,k);
   float line=smoothstep(.028,.006,abs(n-.5+.04*sin(uT*.4)))*near*smoothstep(.8,2.0,vD);col+=vec3(.12,.2,.2)*line*(.55+.45*b.g); /* drawn ripples */
   float fr=pow(1.0-max(V.y,0.0),3.0);col=mix(col,uSky,fr*.55);
   float e=vD+(b.g-.5)*.42,sh=1.0-smoothstep(.16,.26,e);float wv=fract(vD*.62+uT*.16+(a.r-.5)*.8);float mv=smoothstep(.80,.88,wv)*smoothstep(1.0,.95,wv)*(1.0-smoothstep(.9,1.9,vD))*smoothstep(.4,.52,b.r);
   float fl=length(vF);float rap=smoothstep(.6,.68,texture2D(uN,w*vec2(.06)+.2).g)*smoothstep(1.3,3.2,fl)*.8;
   float foam=max(max(sh,mv*.85),rap);col=mix(col,foamC,foam);
   vec2 sw=w*.19;float s1=texture2D(uN,sw+vec2(uT*.02,0.0)).g*texture2D(uN,sw*1.31-vec2(0.0,uT*.024)).b;vec3 H=normalize(V+uSun);float sp=smoothstep(.40,.46,s1)*pow(max(H.y,0.0),24.0)*smoothstep(120.0,20.0,dist);col+=sp*1.3;
   al=mix(.6,.94,smoothstep(.2,2.8,vD));al=max(al,foam*.95);al=max(al,fr*.9);al*=smoothstep(-.12,.0,vD)*vK.y;
  }
  gl_FragColor=vec4(col*uLight,al);
  ${FOG()}
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
function build(){const P=[],D=[],F=[],K=[],I=[];return{P,D,F,K,I,v(x,y,z,d,fx=0,fz=0,k=0,a=1,b=0){P.push(x,y,z);D.push(d);F.push(fx,fz);K.push(k,a,b);return D.length-1},
 grid(rows,cols,f){const b=D.length;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)f(j,i);for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){const a=b+j*cols+i;if(Math.max(D[a],D[a+1],D[a+cols],D[a+cols+1])<-.4&&K[a*3]===0)continue;I.push(a,a+cols,a+1,a+1,a+cols,a+cols+1)}},
 mesh(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aD',new THREE.Float32BufferAttribute(D,1));g.setAttribute('aF',new THREE.Float32BufferAttribute(F,2));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);const m=new THREE.Mesh(g,mat);inView(m,I);return m}}}
/* the water runs through the whole valley in one mesh, but only the pieces in view are in the list that is drawn: one draw call, and nothing for the water
   behind you. look(camera) sorts them out again; the list goes to the phone only when it has changed */
const PIECE=96*3,FR=new THREE.Frustum(),PM=new THREE.Matrix4();
function inView(m,I){const B=[],v=new THREE.Vector3(),n=I.length,p=m.geometry.attributes.position.array,all=Uint32Array.from(I),x=m.geometry.index;x.array=Uint32Array.from(I);x.setUsage(THREE.DynamicDrawUsage);let was='';
 for(let a=0;a<n;a+=PIECE){const b=new THREE.Box3();for(let i=a;i<Math.min(n,a+PIECE);i++)b.expandByPoint(v.fromArray(p,I[i]*3));B.push(b.expandByScalar(9))}const on=new Uint8Array(B.length);
 m.frustumCulled=false;m.look=c=>{c.updateMatrixWorld();FR.setFromProjectionMatrix(PM.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));let ch=was==='';was='1';for(let i=0;i<B.length;i++){const k=FR.intersectsBox(B[i])?1:0;if(k!==on[i]){on[i]=k;ch=true}}if(!ch)return;let k=0;for(let i=0;i<B.length;i++)if(on[i]){const a=i*PIECE,z=Math.min(n,a+PIECE);x.array.set(all.subarray(a,z),k);k+=z-a}m.geometry.setDrawRange(0,k);m.visible=k>0;x.clearUpdateRanges();x.addUpdateRange(0,k);x.needsUpdate=true}}
/* the river's middle line, with the corners rounded a little so the ribbon never folds */
export function riverLine(step=4){const L=[],pts=[];for(let i=1;i<RIVER.length;i++){const a=RIVER[i-1],b=RIVER[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/step);for(let k=0;k<n;k++)pts.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}pts.push(RIVER[RIVER.length-1].slice(0,2));
 for(let i=0;i<pts.length;i++){let x=0,z=0;for(let k=-3;k<3;k++){const a=pts[Math.min(pts.length-1,Math.max(0,i+k))],b=pts[Math.min(pts.length-1,Math.max(0,i+k+1))];x+=b[0]-a[0];z+=b[1]-a[1]}const l=Math.hypot(x,z)||1;L.push({x:pts[i][0],z:pts[i][1],dx:x/l,dz:z/l})}return L}
export function createWater(G){U.uN.value=noiseTex();mat=makeMat();
 /* sea: fine cells near the beach, one sheet beyond */
 const S=build(),x1=-500,st=5;{const nx=50,nz=200,id=new Int32Array((nx+1)*(nz+1)).fill(-1),dep=new Float32Array((nx+1)*(nz+1));for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)dep[j*(nx+1)+i]=-heightAt(x1+i*st,-500+j*st);
  const vi=(i,j)=>{const k=j*(nx+1)+i;return id[k]<0?id[k]=S.v(x1+i*st,0,-500+j*st,dep[k],-.25,.1):id[k]};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;if(Math.max(dep[k],dep[k+1],dep[k+nx+1],dep[k+nx+2])<-.3)continue;const a=vi(i,j),b=vi(i+1,j),c=vi(i,j+1),d=vi(i+1,j+1);S.I.push(a,c,b,b,c,d)}
  /* the open sea, in cells: the haze is worked out at the corners, so one big sheet would be all haze and end in a slanted line */
  const zs=[];for(let z=-1400;z<=-500;z+=150)zs.push(z);for(let z=-450;z<=500;z+=50)zs.push(z);for(let z=650;z<=1400;z+=150)zs.push(z);
  const open=(xs,Z)=>{const n=xs.length,b=S.D.length;for(const z of Z)for(const x of xs)S.v(x,0,z,9);for(let j=0;j<Z.length-1;j++)for(let i=0;i<n-1;i++){const a=b+j*n+i;S.I.push(a,a+n,a+1,a+1,a+n,a+n+1)}};
  open([-1600,-1200,-950,-800,-690,-610,-560,-525,-500],zs);open([-500,-430],zs.filter(z=>z<=-500));open([-500,-430],zs.filter(z=>z>=500))}
 const sea=S.mesh();sea.renderOrder=1;sea.name='sea';G.scene.add(sea);
 /* fresh water */
 const W=build(),L=riverLine(4),up=L[0];for(let k=1;k<=3;k++)L.unshift({x:up.x-up.dx*4*k,z:up.z-up.dz*4*k,dx:up.dx,dz:up.dz});
 const cols=17;W.grid(L.length,cols,(j,i)=>{const p=L[j],s=(i/(cols-1)*2-1)*15.9,x=p.x-p.dz*s,z=p.z+p.dx*s,R=riverAt(x,z),a=Math.max(0,j-1),b=Math.min(L.length-1,j+1),slope=(riverAt(L[a].x,L[a].z).y-riverAt(L[b].x,L[b].z).y)/8,sp=.9+Math.min(2.6,slope*22);
  const mouth=1-sm(-385,-415,x);W.v(x,R.y+.02,z,R.y-heightAt(x,z),p.dx*sp,p.dz*sp,0,mouth)});
 for(const[lx,lz,lr,ly]of LAKES){const n=40;W.grid(13,n+1,(j,i)=>{const r=lr*1.5*j/12,a=i/n*6.28319,x=lx+Math.cos(a)*r,z=lz+Math.sin(a)*r;W.v(x,ly,z,ly-heightAt(x,z),.12,.08)})}
 /* white water in the rocky stretch: round every stone, and over the three lips */
 foam(W,(x,z)=>{let j=0,m=1e9;for(let i=0;i<L.length;i++){const d=(L[i].x-x)**2+(L[i].z-z)**2;if(d<m){m=d;j=i}}const p=L[j],a=L[Math.max(0,j-1)],b=L[Math.min(L.length-1,j+1)],sp=.9+Math.min(2.6,(riverAt(a.x,a.z).y-riverAt(b.x,b.z).y)/8*22);return[p.dx*sp,p.dz*sp]});
 /* the fall hugs the cliff: never below the ground, and never climbing back up */
 {const N=30,f=FALL,ys=[];let y=1e9;for(let j=0;j<=N;j++){const z=f.z0+(f.z1-f.z0)*j/N;let h=-1e9;for(let k=-2;k<=2;k++)h=Math.max(h,heightAt(f.x+k*f.w*.4,z));y=Math.min(y,h+.7);ys.push(y)}for(let j=N-1;j>=0;j--)ys[j]=Math.max(ys[j],ys[j+1]);for(let j=0;j<=N;j++){const z=f.z0+(f.z1-f.z0)*j/N;let h=-1e9;for(let k=-2;k<=2;k++)h=Math.max(h,heightAt(f.x+k*f.w*.4,z));ys[j]=Math.max(26,h+.7)}
  let run=0;W.grid(N+1,9,(j,i)=>{if(i===0&&j)run+=Math.hypot((f.z1-f.z0)/N,ys[j]-ys[j-1]);const s=i/4-1,z=f.z0+(f.z1-f.z0)*j/N,x=f.x+s*f.w*(1+.25*j/N);W.v(x,Math.max(ys[j]-Math.abs(s)*.35,heightAt(x,z)+.25),z,3,0,0,1,run,s)})}
 const fresh=W.mesh();fresh.renderOrder=2;fresh.name='fresh';G.scene.add(fresh);
 /* mist where it lands */
 const R=rng(5),mg=new THREE.IcosahedronGeometry(1,1),mm=new THREE.MeshBasicMaterial({color:'#eefaff',transparent:true,opacity:.3,depthWrite:false}),mist=new THREE.InstancedMesh(mg,mm,14),ms=[];for(let i=0;i<14;i++)ms.push([FALL.x+(R()-.5)*18,FALL.z1-4+R()*7,R(),1.2+R()*2]);mist.frustumCulled=false;mist.renderOrder=3;G.scene.add(mist);const M=new THREE.Matrix4(),dark=new THREE.Color('#33457c'),w1=new THREE.Color();let night=0;
 return{sea,fresh,update(dt){sea.look(G.camera);fresh.look(G.camera);U.uT.value=(U.uT.value+dt)%3600;const t=U.uT.value,s=G.sky&&G.sky.sun,cam=G.camera.position;
  if(s){const n=G.sky.isNight?1:0;night+=(n-night)*Math.min(1,dt*.6);const k=Math.min(1,Math.max(0,s.intensity/2.2))*(1-night);uLight.value.copy(dark).lerp(w1.copy(s.color).lerp(uWhite,.55),k);uSun.value.copy(s.position).sub(s.target.position).normalize()}
  if(G.scene.fog)uSky.value.copy(G.scene.fog.color).lerp(zen,.55*Math.min(1,uLight.value.b));
  mist.visible=Math.hypot(cam.x-FALL.x,cam.z-FALL.z1)<130;if(mist.visible){for(let i=0;i<14;i++){const m=ms[i],k=(t*.22+m[2])%1,q=m[3]*(.5+k)*Math.sin(k*3.14);M.makeScale(q,q*.75,q);M.setPosition(m[0],26+k*5,m[1]+k*3);mist.setMatrixAt(i,M)}mist.instanceMatrix.needsUpdate=true}}}}
const zen=new THREE.Color('#5cb4ee'),uWhite=new THREE.Color(1,1,1);
