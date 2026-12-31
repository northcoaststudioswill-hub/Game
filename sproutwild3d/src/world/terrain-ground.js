/* The land itself: 100 m chunks at three levels of detail, plus one far backdrop that carries the hills and the outer mountains to the horizon. */
import {THREE,toon} from '../core/kit.js';import {heightAt,REGIONS,roadDist,riverAt,LAKES,PADS,noise,fbm,sm} from '../core/height.js';import {patch,U} from './terrain-paint.js';import {trodAt,bedAt} from './flora-plan.js';
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
/* a, b: the two grass tones; c: a rarer accent; r: rock; r2: second rock band */
const P={BASE:['#84c94f','#5fae45','#b4d65a','#a59c8e','#8f8678'],MEADOW:['#8fd14e','#58b246','#d3dc5c','#a89c88','#8c8272'],TOWN:['#94c95a','#6cae4e','#acd45e','#a99a84','#8f826e'],SQUIRE:['#5aa650','#3b8350','#a3a84c','#949aa6','#767e8e'],
 HOLLOW:['#5a9c56','#37735a','#8fae4a','#8a8268','#6c6a54'],WASTES:['#d6a076','#c07a52','#e6c08c','#b4553a','#dc9a6c'],SHORE:['#a4d268','#7cba5c','#e0d684','#cdb48a','#b0966e'],GLOOM:['#6c5796','#4a3e78','#9a68b4','#6a5c98','#4e4478'],PEAK:['#8db678','#6b9a78','#b4c886','#94a4bc','#7486a4']};
const PAL=REGIONS.map(r=>P[r.id].map(lin)),SAND=lin('#f3dfa4'),WET=lin('#c9ab74'),BED=lin('#5e8a86'),PEB=lin('#b9ae94'),SNOW=[.93,.96,1];
const ROADC={GLOOM:lin('#c0a4c8'),WASTES:lin('#f0d8b4'),PEAK:lin('#c4b8a8')},ROADD=lin('#d9c096');
const O={h:0,c:[0,0,0],r:[0,0,0],road:0,rock:0,snow:0,strata:0};
/* everything the painter knows about a point. ny: how level the ground is (1 flat) */
export function paintAt(x,z,h,ny){const wx=x+fbm(x*.02,z*.02,3)*44,wz=z+fbm(x*.02+9,z*.02-7,3)*44;
 const n1=noise(x*.03+4,z*.03),n2=noise(x*.11,z*.11+8),n3=noise(x*.017-3,z*.017+5);let W=0;O.strata=0;const c=O.c,k=O.r;c[0]=c[1]=c[2]=k[0]=k[1]=k[2]=0;let rr=0,rg=0,rb=0,peak=0;
 const ab=sm(.3,.7,n1*.65+n2*.35),ac=sm(.66,.84,n3*.7+n2*.3)*.75,st=sm(.35,.65,.5+.5*Math.sin(h*.95+n1*3));
 for(let i=0;i<9;i++){const R=REGIONS[i],dx=(wx-R.x)/R.r,dz=(wz-R.z)/R.r,q=dx*dx+dz*dz,w=1/(.004+q*q*q*q*q);if(w<.0004&&i)continue;W+=w;const p=PAL[i];
  for(let j=0;j<3;j++){const g=p[0][j]*(1-ab)+p[1][j]*ab;c[j]+=(g*(1-ac)+p[2][j]*ac)*w;k[j]+=(p[3][j]*(1-st)+p[4][j]*st)*w}
  const rc=ROADC[R.id]||ROADD;rr+=rc[0]*w;rg+=rc[1]*w;rb+=rc[2]*w;if(R.id==='WASTES')O.strata=w;if(R.id==='PEAK')peak=w}
 for(let j=0;j<3;j++){c[j]/=W;k[j]/=W}O.strata/=W;peak/=W;rr/=W;rg/=W;rb/=W;
 /* the Wastes are layered all over, not just on their cliffs */
 if(O.strata>.05){const s=O.strata*.38*st;for(let j=0;j<3;j++)c[j]=c[j]*(1-s)+k[j]*s}
 O.rock=1-sm(.68,.79,ny+(n2-.5)*.06);let wetR=1;
 const coast=sm(-262,-300,x+(n1-.5)*30);if(coast>0){const s=coast*(1-sm(1.7,4.2,h+(n1-.5)*2.4));mix(c,SAND,s);O.rock*=1-s*.7;const w=coast*(1-sm(.15,.8,h));mix(c,WET,w*.8);if(h<0)mix(c,BED,coast*sm(0,-3,h)*.85)}
 const R=riverAt(x,z);if(R.d<22){const b=(1-sm(R.y+.1,R.y+1.1,h+(n2-.5)*.7))*(1-sm(15,21,R.d));mix(c,PEB,b*.85);O.rock*=1-b*.6;wetR*=1-b;mix(c,BED,b*sm(R.y-.3,R.y-2,h)*.8)}
 for(const[lx,lz,lr,ly]of LAKES){const d=Math.hypot(x-lx,z-lz);if(d<lr*1.6){const b=(1-sm(ly+.1,ly+.9,h+(n2-.5)*.6))*(1-sm(lr*1.35,lr*1.6,d));mix(c,PEB,b*.8);O.rock*=1-b*.6;wetR*=1-b;mix(c,BED,b*sm(ly-.3,ly-2,h)*.8)}}
 const rd=roadDist(x,z);O.road=(1-Math.max(0,Math.min(1,(rd-.6)/4.3)))*wetR; /* a straight slope, .5 at the road's edge: the ruts are read off it, and between two corners only a straight line stays true */
 /* a trodden path: a road's dirt, but never far enough in to have ruts. And the bed the Meadow pond has left */
 if(x>-11&&x<11&&z<-74&&z>-169){const f=1-Math.max(0,trodAt(x,z)-.55-n2*.5)/4.2;if(f>0){const q=f*.585;if(q>O.road)O.road=q;const e=Math.min(1,f*1.5);k[0]+=(rr*.93-k[0])*e;k[1]+=(rg*.9-k[1])*e;k[2]+=(rb*.86-k[2])*e;O.rock=0}}
 else if(x>44&&x<72&&z>112&&z<160&&rd>3){const e=bedAt(x,z),b=1-sm(1.7,3.3,e);if(b>0){mix(c,PEB,b*.9);mix(c,WET,(1-sm(0,1.7,e))*.45)}}
 if(rd<16){const e=(1-sm(3,14,rd))*.22;c[0]+=(rr-c[0])*e;c[1]+=(rg-c[1])*e;c[2]+=(rb-c[2])*e} /* worn verge */
 if(O.road>0){O.rock*=1-O.road;/* the road's own colour travels in the rock slot where it is flat */ k[0]+=(rr-k[0])*O.road;k[1]+=(rg-k[1])*O.road;k[2]+=(rb-k[2])*O.road}
 O.snow=peak>.2?sm(71,84,h+(n1-.5)*16)*sm(.5,.74,ny):0;
 return O}
function mix(c,t,k){if(k<=0)return;c[0]+=(t[0]-c[0])*k;c[1]+=(t[1]-c[1])*k;c[2]+=(t[2]-c[2])*k}
const GROUND=patch(toon(),{key:'ground',far:.25,vHead:'attribute vec3 aRock;attribute vec4 aM;varying vec3 vRock;varying vec4 vM;',
 vBody:`vRock=aRock;vM=aM;{float d=length(vWP.xz-cameraPosition.xz);transformed.y-=smoothstep(uView*.97,uView*1.06,d)*70.0;}`,
 fHead:'varying vec3 vRock;varying vec4 vM;',
 fColor:`{vec3 a=texture2D(uN,vWP.xz*.021).rgb,b=texture2D(uN,vWP.zx*.093+.3).rgb;float g=b.g*.6+a.g*.4;
 vec3 col=diffuseColor.rgb;col*=.9+.2*a.r;col=mix(col,col*vec3(1.13,1.1,.86),smoothstep(.56,.62,b.r)*.55);col=mix(col,col*vec3(.82,.9,.95),smoothstep(.6,.66,a.b)*.5);
 float road=smoothstep(.43,.53,vM.x+(g-.5)*.32);float rock=smoothstep(.4,.6,vM.y+(b.r-.5)*.5)*(1.0-road);
 vec2 tg=normalize(vec2(-vWN.z,vWN.x)+1e-4);vec2 rp=vec2(dot(vWP.xz,abs(tg.x)>.7?vec2(1.0,.25):vec2(.25,1.0)),vWP.y);vec3 r1=texture2D(uN,rp*vec2(.028,.045)).rgb,r2=texture2D(uN,rp*vec2(.075,.12)+.4).rgb;float ly=.5+.5*sin(vWP.y*1.7+r1.r*7.0);vec3 rk=vRock*(.74+.3*smoothstep(.38,.56,r1.r)+.2*smoothstep(.45,.6,r2.g));rk*=mix(1.0,.78+.4*smoothstep(.35,.6,ly),clamp(vM.w*1.2+.25,0.0,1.0));
 vec3 rd=vRock*(.9+.16*b.g);rd=mix(rd,rd*.84,smoothstep(.62,.68,b.r)*.7);
 /* two wheel ruts, and pebbles trodden into the dirt: pale ones, each with a dark edge below it */
 {float q=vM.x+(b.g-.5)*.05,ru=smoothstep(.665,.695,q)*(1.0-smoothstep(.755,.79,q)),lip=smoothstep(.61,.645,q)*(1.0-smoothstep(.66,.685,q));rd*=1.0-.24*ru*(.7+.6*a.g);rd*=1.0+.09*lip;
 float p1=texture2D(uN,vWP.xz*.62+.17).g,p2=texture2D(uN,(vWP.xz+vec2(.03,.045))*.62+.17).g,m=smoothstep(.45,.62,b.g)*(1.0-ru*.7)*smoothstep(26.0,10.0,length(vWP-cameraPosition));rd=mix(rd,rd*.72,smoothstep(.70,.74,p2)*m*.8);rd=mix(rd,rd*1.16+.05,smoothstep(.70,.74,p1)*m);}
 float rim=smoothstep(.40,.46,vM.x+(g-.5)*.32)*(1.0-road);
 col=mix(col,col*.86,rim*.8);col=mix(col,rk,rock);col=mix(col,rd,road);col=mix(col,vec3(.9,.95,1.0)*(.93+.1*b.r),smoothstep(.42,.56,vM.z+(b.r-.5)*.45)*(1.0-road*.45));diffuseColor.rgb=col;}`});
const BACK=patch(toon(),{key:'back',far:.3,vBody:`{float d=length(vWP.xz-cameraPosition.xz);transformed.y-=(1.0-smoothstep(uView*.94,uView*1.03,d))*90.0+1.0;}`,fColor:'{vec3 a=texture2D(uN,vWP.xz*.006).rgb;diffuseColor.rgb*=.88+.24*a.r;}'});
const SIZE=100,DIV=[64,32,16],IDX=[null,null,null];
function indexOf(l){if(IDX[l])return IDX[l];const n=DIV[l],m=n+1,a=[],v=(i,j)=>j*m+i,s=m*m;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const p=v(i,j),q=v(i+1,j),r=v(i,j+1),t=v(i+1,j+1);if((i+j)&1)a.push(p,r,q,q,r,t);else a.push(p,r,t,p,t,q)}
 for(let i=0;i<n;i++){const e=[[v(i+1,0),v(i,0),s+i+1,s+i],[v(i,n),v(i+1,n),s+m+i,s+m+i+1],[v(0,i),v(0,i+1),s+2*m+i,s+2*m+i+1],[v(n,i+1),v(n,i),s+3*m+i+1,s+3*m+i]];for(const[p,q,r,t]of e)a.push(p,r,q,q,r,t)}
 return IDX[l]=new THREE.BufferAttribute(new Uint16Array(a),1)}
/* a generator, so a chunk can be spread over several frames */
function*make(cx,cz,l){const n=DIV[l],m=n+1,st=SIZE/n,x0=cx*SIZE-500,z0=cz*SIZE-500,w=m+2,H=new Float32Array(w*w);
 for(let j=0;j<w;j++){for(let i=0;i<w;i++)H[j*w+i]=heightAt(x0+(i-1)*st,z0+(j-1)*st);yield}
 /* the finest edge follows the next level's longer steps, so the two meet exactly; skirts only have to cover the far seam */
 if(l===0)for(let e=1;e<=m;e+=m-1)for(let i=2;i<m;i+=2){H[e*w+i]=(H[e*w+i-1]+H[e*w+i+1])/2;H[i*w+e]=(H[(i-1)*w+e]+H[(i+1)*w+e])/2}
 const cnt=m*m+4*m,p=new Float32Array(cnt*3),nn=new Float32Array(cnt*3),c=new Float32Array(cnt*3),r=new Float32Array(cnt*3),M=new Float32Array(cnt*4);let lo=1e9,hi=-1e9;
 for(let j=0;j<m;j++){for(let i=0;i<m;i++){const o=j*m+i,k=(j+1)*w+i+1,h=H[k],nx=H[k-1]-H[k+1],nz=H[k-w]-H[k+w],q=1/Math.hypot(nx,nz,2*st),x=x0+i*st,z=z0+j*st;if(h<lo)lo=h;if(h>hi)hi=h;
  p[o*3]=x;p[o*3+1]=h;p[o*3+2]=z;nn[o*3]=nx*q;nn[o*3+1]=2*st*q;nn[o*3+2]=nz*q;const a=paintAt(x,z,h,2*st*q);c.set(a.c,o*3);r.set(a.r,o*3);M[o*4]=a.road;M[o*4+1]=a.rock;M[o*4+2]=a.snow;M[o*4+3]=a.strata}yield}
 const drop=1+st*.7,s=m*m,skirt=(o,k)=>{for(let q=0;q<3;q++){p[k*3+q]=p[o*3+q];nn[k*3+q]=nn[o*3+q];c[k*3+q]=c[o*3+q];r[k*3+q]=r[o*3+q]}for(let q=0;q<4;q++)M[k*4+q]=M[o*4+q];p[k*3+1]-=drop+st*Math.min(3,Math.sqrt(1/(nn[o*3+1]*nn[o*3+1])-1))};
 for(let i=0;i<m;i++){skirt(i,s+i);skirt(n*m+i,s+m+i);skirt(i*m,s+2*m+i);skirt(i*m+n,s+3*m+i)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('aRock',new THREE.BufferAttribute(r,3));g.setAttribute('aM',new THREE.BufferAttribute(M,4));g.setIndex(indexOf(l));
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x0+50,(lo+hi)/2,z0+50),Math.hypot(71,(hi-lo)/2+drop+st*3));return g}
const run=it=>{let r;do r=it.next();while(!r.done);return r.value};
function backdrop(){const ax=[];for(const v of[-1000,-860,-740,-640,-560])ax.push(v);for(let v=-500;v<=500;v+=20)ax.push(v);for(const v of[540,600,680,780,900])ax.push(v);const n=ax.length,p=new Float32Array(n*n*3),c=new Float32Array(n*n*3),idx=[];
 const y=(x,z)=>{const e=Math.max(Math.abs(x),Math.abs(z));let h=heightAt(Math.max(-560,Math.min(500,x)),Math.max(-500,Math.min(500,z)));const west=sm(-330,-440,x);if(e>500&&west<1)h+=(1-west)*sm(500,640,e)*(8+noise(x*.011+3,z*.011)*62);return Math.max(-4,h)};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=(j*n+i)*3,x=ax[i],z=ax[j],h=y(x,z),e=20,ny=2*e/Math.hypot(y(x-e,z)-y(x+e,z),2*e,y(x,z-e)-y(x,z+e)),a=paintAt(x,z,h,ny);p[o]=x;p[o+1]=h;p[o+2]=z;const out=sm(470,560,Math.max(x,Math.abs(z))),rk=Math.min(1,sm(.35,.65,a.rock)*(1-a.snow)),sn=Math.max(sm(.4,.6,a.snow),out*sm(95,125,h));
  for(let q=0;q<3;q++){let v=a.c[q]*(1-rk)+a.r[q]*rk;v=v*(1-out*.55)+[.3,.42,.5][q]*out*.55;c[o+q]=v*(1-sn)+SNOW[q]*sn}}
 for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;idx.push(a,a+n,a+1,a+1,a+n,a+n+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,BACK);m.frustumCulled=false;return m}
export function createGround(G){const root=new THREE.Group();root.name='land';G.scene.add(root);const C=[],D=[0,0];
 for(let j=0;j<10;j++)for(let i=0;i<10;i++){const m=new THREE.Mesh(run(make(i,j,2)),GROUND);m.receiveShadow=true;m.matrixAutoUpdate=false;root.add(m);C.push({i,j,m,g:[null,null,m.geometry],d:0})}
 const back=backdrop();root.add(back);let job=null;
 const box=(c,x,z)=>Math.hypot(Math.max(c.i*SIZE-500-x,0,x-c.i*SIZE+400),Math.max(c.j*SIZE-500-z,0,z-c.j*SIZE+400));
 const near=G.phone?22:34,mid=G.phone?100:150,now=()=>performance.now();
 return{chunks:C,back,update(){const cam=G.camera.position,p=G.player&&G.player.pos||cam,V=G.q.view;U.uView.value=V;let want=null,wl=0,bd=1e9;
  for(const c of C){const d=c.d=Math.min(box(c,cam.x,cam.z),box(c,p.x,p.z)),l=d<near?0:d<mid?1:2;c.m.visible=box(c,cam.x,cam.z)<V*1.06;
   if(!c.g[l]&&!(job&&job.c===c&&job.l===l)){if(l===0&&box(c,p.x,p.z)<3&&G.mode!=='title'&&!(job&&job.c===c)){c.g[0]=run(make(c.i,c.j,0))}else if(d<bd){bd=d;want=c;wl=l}}
   const g=c.g[l]||c.g[1]||c.g[2];if(c.m.geometry!==g)c.m.geometry=g}
  if(!job&&want)job={c:want,l:wl,it:make(want.i,want.j,wl)};
  if(job){const t=now();let r;do r=job.it.next();while(!r.done&&now()-t<2.5);if(r.done){job.c.g[job.l]=r.value;job=null}}}}}
