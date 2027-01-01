/* BLOOMBOAR, the runner. Everything it does is one heavy rush with a hard stop at the end of it: it cannot walk past you, it has to thunder past you, and then it looks back to see if you saw.
   SIGN: a column of dust on the ridge, then it comes down at you, bursts the rocks in its way, passes a few steps beside you and runs home. Its torn petals show the way.
   ARRIVAL: it wakes, bolts to the far side of the ring, wheels round and skids to a stop in front of you.
   DAY: the flower run. It runs a loop of the Wastes, the bare ground blooms behind it, and the big blooms are yours if you are quick. The small flowers stay until morning.
   KEEPSAKE: a ribbon of the same flowers round its arena.
   The design is in docs/GUARDIANS.md, what K can do at the top of guardian-kit.js. */
import {THREE,part,ball,cone,cyl,toon,clamp,angDiff} from '../core/kit.js';
const TAU=Math.PI*2,min=Math.min,sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=Math.hypot,PLUM='#7a1c54',DUST='#d08a60';
/* ---- shapes ---- */
/* one petal: a pointed, cupped blade along +z, both sides drawn */
function blade(l,w,cup,c0,c1,o,N=4){const p=[],at=(i,s)=>{const u=i/N,q=sin(Math.PI*Math.pow(u,.8))*w*.5+.004;return[s*q,cup*(u*u*.9)+abs(s)*cup*.35*sin(u*3.14),u*l]};for(let i=0;i<N;i++)for(const s of[-1,1]){const a=at(i,0),b=at(i,s),c=at(i+1,0),d=at(i+1,s);p.push(...a,...b,...c,...b,...d,...c,...c,...b,...a,...c,...d,...b)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();const a=new THREE.Color(c0),b=new THREE.Color(c1),m=new THREE.Color();return part(g,(x,y,z)=>m.copy(a).lerp(b,clamp(z/l,0,1)),o)}
const torn=()=>[blade(1,.62,.22,PLUM,'#e0569c',{p:[0,.06,-.5]}),blade(.55,.4,.16,'#4e1238','#a83472',{p:[.34,.05,-.1],r:[0,.9,.2]})];
const bigBloom=()=>{const L=[part(cyl(.05,.09,1.05,6),'#4c9a3c',{p:[0,.5,0]})];for(let i=0;i<3;i++)L.push(blade(.75,.34,.3,'#3c8c34','#8cd860',{p:[0,.12,0],r:[-.45,i*2.1+.4,0]}));for(let i=0;i<7;i++)L.push(blade(.86,.56,.34,'#ff3f9c','#ffd2ea',{p:[0,1.04,0],r:[-.34,i/7*TAU,0]}));for(let i=0;i<5;i++)L.push(blade(.5,.36,.3,'#ff66b0','#fff0f8',{p:[0,1.1,0],r:[-.85,i/5*TAU+.3,0]}));L.push(part(ball(.2,1),(x,y)=>y>.06?'#fff0a0':'#ffc02c',{p:[0,1.22,0],s:[1,.8,1]}));return L};
/* a step of the ribbon: small round leaves close to the ground, and flowers in them you can tell apart: daisies, pinks, violets, buttercups. The leaves are painted by the shader, each one whole
   or not there at all, so the edge is made of leaves and no two edges are alike. aL: how far out on the mat, 1 = its rim; below zero = not mat */
const head=(n,l,w,c0,c1,cup=.25)=>{const p=[],q=(a,r,s,y)=>[sin(a)*r+cos(a)*s,y,cos(a)*r-sin(a)*s];for(let i=0;i<n;i++){const a=i/n*TAU,o=q(a,l*.12,0,0),L1=q(a,l*.62,-w,l*cup*.5),R1=q(a,l*.62,w,l*cup*.5),L2=q(a,l*.95,-w*.55,l*cup*.7),R2=q(a,l*.95,w*.55,l*cup*.7);p.push(...o,...L1,...R1,...L1,...L2,...R1,...L2,...R2,...R1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.map((v,i)=>v),3));/* all of it looks up, so that it is lit as one flower */g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((v,i)=>i%3===1?1:0),3));const A=new THREE.Color(c0),B=new THREE.Color(c1),M=new THREE.Color();return{g,c:(x,y,z)=>M.copy(A).lerp(B,clamp((hyp(x,z)/l-.15)*1.7,0,1))}};
const flat=()=>{const g=new THREE.BufferGeometry(),p=[],R=1.62,n=8;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;p.push(0,0,0,sin(a)*R,0,cos(a)*R,sin(b)*R,0,cos(b)*R)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((v,i)=>i%3===1?1:0),3));return g};
const KIND=[[7,.17,.044,'#ffe9b0','#ffffff','#ffc21c'],[5,.17,.07,'#ff4f9e','#ffa6d2','#fff0a0'],[5,.15,.062,'#7d4be0','#c3a2ff','#ffe060'],[5,.15,.066,'#ffb800','#ffe650','#ff9410'],[7,.15,.04,'#ffe9b0','#ffffff','#ffc21c'],[5,.19,.078,'#ff6db2','#ffd0e8','#ffd040']];
const mat=()=>{const L=[],add=(g,l)=>{const n=g.attributes.position.count,a=new Float32Array(n).fill(-1);if(l)for(let i=0;i<n;i++)a[i]=1;g.setAttribute('aL',new THREE.BufferAttribute(a,1));L.push(g)};add(part(flat(),'#ffffff',{p:[0,.045,0]}),true);
 /* a few blades that stand up out of it */
 for(let i=0;i<4;i++){const a=i*2.4+.9,r=.3+.2*i;add(blade(.34+.08*(i%3),.085,.1,'#3f9a34','#a6e264',{p:[sin(a)*r,.05,cos(a)*r],r:[-1.05+.25*(i%2),a*1.7,0]},1))}
 for(let i=0;i<8;i++){const a=i*2.399+.6,r=.16+.14*i,k=KIND[(i*5+(i>5?1:0))%6],s=.92+.34*((i*7)%5)/4,h=.13+.075*(i%3),o={p:[sin(a)*r,h,cos(a)*r],r:[.32*sin(i*2.1),i*1.3,.32*cos(i*1.7)],s},f=head(k[0],k[1],k[2],k[3],k[4]);add(part(f.g,f.c,o));add(part(new THREE.ConeGeometry(.047,.04,6,1,true),k[5],{...o,p:[o.p[0],h+.045*s,o.p[2]]}))}return L};
/* the leaves: cells of a shaken grid, each a round leaf with a light side and a dark foot. Toward the rim more and more of them are missing, and what is left is dry */
let leafy=null;const leafMat=()=>{if(leafy)return leafy;const m=leafy=toon();m.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aL;varying float vL;varying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=aL;vQ=vec3(position.xz,fract(instanceMatrix[3].x*.371+instanceMatrix[3].z*.713));');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vL;varying vec3 vQ;
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}`).replace('#include <color_fragment>',`#include <color_fragment>
if(vL>.5){float K=8.5;vec2 p=vQ.xy*K+vQ.z*61.,b=floor(p);float top=-1.,dry=0.,lit=0.;
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 c=b+vec2(float(i),float(j)),r=h2(c+40.),o=c+.5+(r-.5)*.8,q=p-o;vec2 at=(o-vQ.z*61.)/K;float R=length(at)/(1.12+.16*sin(at.x*2.6+vQ.z*40.)+.13*sin(at.y*3.4-vQ.z*70.));
  if(R+(r.x-.5)*.5>1.)continue;float d=length(q)/(.50+.26*r.y);if(d<1.&&r.y+.1*r.x>top){top=r.y+.1*r.x;dry=smoothstep(.55,1.15,R+(r.x-.5)*.3);lit=(1.-d)*.55+dot(q,vec2(.45,.6))*.5+r.x*.5;}}
 float in0=length(vQ.xy)/1.62;if(top<0.&&in0+.08*sin(vQ.x*5.+vQ.z*50.)+.06*sin(vQ.y*6.-vQ.z*30.)>.50)discard;
 vec3 g=top<0.?vec3(.045,.15,.03):mix(vec3(.07,.25,.045),vec3(.26,.56,.10),smoothstep(.12,.85,lit));g=mix(g,vec3(.33,.30,.09)*(.6+.7*lit),dry*.62);diffuseColor.rgb=g;}`)};m.customProgramCacheKey=()=>'boar leaves';return m};
const leafed=p=>{p.im.material=leafMat();return p};
const clod=()=>[part(new THREE.DodecahedronGeometry(.34,0),(x,y,z,nx,ny)=>ny>.4?'#c07a50':'#8c4a34',{s:[1.2,.7,1]}),part(new THREE.DodecahedronGeometry(.18,0),'#a05a3c',{p:[.36,-.04,.1]})];
const chunk=()=>[part(new THREE.DodecahedronGeometry(.42,0),(x,y,z,nx,ny)=>ny>.2?'#ffffff':'#b8a8a0',{s:[1,.75,1.2]})];
const cloud=()=>{const c=(x,y,z,nx,ny)=>ny>.3?'#fff0d2':ny>-.35?'#f8d6ac':'#e0a47a';return[part(ball(.72,1),c),part(ball(.5,1),c,{p:[.55,.1,.2]}),part(ball(.46,1),c,{p:[-.5,.16,-.12]})]};
/* ---- where it runs on its day out: loops of the Wastes, checked against every rock and cliff. The second one goes under the stone arch ---- */
const LOOPS=[[[328,-69],[318,-66],[308,-66],[298,-66],[288,-66],[278,-66],[268,-64],[258,-65],[248,-72],[242,-82],[242,-92],[243,-104],[242,-114],[244,-124],[250,-134],[257,-142],[268,-145],[278,-150],[287,-158],[297,-160],[304,-153],[307,-142],[311,-132],[315,-122],[320,-112],[325,-102],[326,-92],[326,-81]],
 [[323,-69],[321,-58],[316,-48],[312,-38],[306,-28],[301,-18],[296,-8],[290,0],[281,6],[270,8],[260,7],[250,3],[240,-4],[232,-12],[229,-22],[234,-31],[242,-38],[249,-46],[254,-56],[262,-63],[272,-64],[282,-64],[292,-65],[302,-67],[313,-68]]];
const HOME=[[0,6,12,20],[0,8,14,20]];

export function create(K,e){const {G,P}=K,g=e.g,B=K.body,W=G.world,up={rx:0,rz:0};
 /* lay something flat on a slope, whatever way it is turned */
 const lie=(x,z,ry)=>{const q=.7,nx=(K.y(x-q,z)-K.y(x+q,z))/(2*q),nz=(K.y(x,z-q)-K.y(x,z+q))/(2*q),c=cos(ry),s=sin(ry);up.rx=Math.atan(nx*s+nz*c);up.rz=-Math.atan(nx*c-nz*s);return up};
 const spray=(n,k=1,col)=>K.burst('petal',B.pos.x,B.pos.y+B.h*.75,B.pos.z,n,col||(e.lit?undefined:PLUM),k);
 /* ---- the glowing cracks: read once, so that nothing grows on them and it runs round them ---- */
 let hot=null;const cell=(x,z)=>(z+260>>1)*400+(x>>1);
 const ember=(x,z)=>{if(!hot){hot=new Set();const m=G.scene.getObjectByName('lava');if(m){const p=m.geometry.attributes.position,a=m.geometry.attributes.aE;for(let i=0;i<p.count;i++)if(a.getX(i)>.2)hot.add(cell(p.getX(i),p.getZ(i)))}}return hot.has(cell(x,z))};
 const clear=(x,z,r)=>W.free(x,z,r,true);
 /* ---- what stands in its way bursts, and stands there again when nobody is looking ---- */
 const broken=[];let mender=null,plants=null;
 /* flora's own clearArea sorts all the undergrowth of the valley again, a hitch in the middle of a charge. So one plant is only marked hidden, let through, and taken out of today's picture by hand */
 function pull(o){o.hidden++;if(o.off){o.off();o.off=null}if(!plants)plants=G.scene.getObjectByName('flora');if(plants)for(const m of plants.children)if(m.isInstancedMesh&&m.visible){const a=m.instanceMatrix.array;for(let i=0,n=m.count*16;i<n;i+=16)if(abs(a[i+12]-o.pos.x)<.01&&abs(a[i+14]-o.pos.z)<.01){for(let k=0;k<11;k++)a[i+k]=0;m.instanceMatrix.needsUpdate=true}}}
 const plantBack=o=>{o.hidden--;if(!o.hidden&&o.alive&&o.solid&&!o.off)o.off=W.addCollider({x:o.x,z:o.z,r:o.r,top:o.kind==='rock'||o.kind==='ore'?o.y+(o.shape==='rockB'?1.5:1)*o.s:undefined})};
 const mendAll=()=>{for(const o of broken)plantBack(o);broken.length=0};
 function mend(){for(let i=broken.length-1;i>=0;i--){const q=broken[i];if(K.near(q.x,q.z)>45&&!K.onScreen(q.x,q.y+1,q.z,1.2)){plantBack(q);broken.splice(i,1)}}if(!broken.length&&mender){mender.end();mender=null}}
 /* big pieces that fly ahead of it, bounce once and lie still */
 const NC=30,cp=new Float32Array(NC*6),ct=new Float32Array(NC).fill(9),cs=new Float32Array(NC);let bits=null,ci=0;
 const shatter=(p,col,h)=>{if(!bits||bits.dead){bits=K.pool('bits',chunk,NC);bits.step=fly;ct.fill(9)}for(let q=0;q<8;q++){const i=ci=(ci+1)%NC,a=B.yaw+K.rnd(-1.1,1.1),v=B.speed*K.rnd(.35,1.05),j=i*6;cp[j]=p.x;cp[j+1]=p.y+K.rnd(.3,h);cp[j+2]=p.z;cp[j+3]=sin(a)*v;cp[j+4]=K.rnd(4,8.5);cp[j+5]=cos(a)*v;ct[i]=0;cs[i]=K.rnd(.5,1.25);bits.tint(i,col)}};
 function fly(dt){for(let i=0;i<NC;i++){if(ct[i]>2.4)continue;const j=i*6,t=ct[i]+=dt;if(t>2.4){bits.hide(i);continue}cp[j+4]-=19*dt;for(let k=0;k<3;k++)cp[j+k]+=cp[j+3+k]*dt;const y=K.y(cp[j],cp[j+2])+.18*cs[i];if(cp[j+1]<y){cp[j+1]=y;const b=abs(cp[j+4])>3;cp[j+4]*=b?-.35:0;cp[j+3]*=b?.5:.6;cp[j+5]*=b?.5:.6}const w=min(t,1.1)*7;bits.put(i,cp[j],cp[j+1],cp[j+2],cs[i]*(t>1.9?(2.4-t)*2:1),i+w*.6,w,i)}}
 let mendT=0;const WHAT=['rock','ore','bush','tree'];
 function smash(){if(B.speed<4)return;const o=G.flora.nearestNode(B.pos,WHAT,B.r*.75+1.3);if(!o||broken.length>30)return;const p=o.pos,ax=(p.x-B.pos.x)*sin(B.yaw)+(p.z-B.pos.z)*cos(B.yaw);if(ax<-1.2)return;
  const wood=o.kind==='tree',soft=o.kind==='bush';broken.push(o);pull(o);
  if(!soft)shatter(p,wood?'#4a3230':'#d07a4c',wood?2.6:1);K.burst(soft?'leaf':'rock',p.x,p.y+(wood?1.4:.7),p.z,soft?18:30,soft?'#c06a48':wood?'#5a3a34':'#c8704a',wood?1.6:1.5);K.burst('dust',p.x,p.y+.6,p.z,12,DUST,2);K.snd(soft?'rustle':'rock_break',p,{vol:1});K.shake(.5,p.x,p.z);
  if(!mender){mender=K.pool('mend',[part(ball(.01,0),'#fff')],1,{life:'keep'});mender.step=dt=>{if((mendT-=dt)<0){mendT=1;mend()}}}}
 G.on('newgame',mendAll);G.on('loaded',mendAll);
 /* dust you can see from the next hill: round clouds that swell, climb and thin out */
 const ND=44,dx=new Float32Array(ND),dy=new Float32Array(ND),dz=new Float32Array(ND),dv=new Float32Array(ND),ds=new Float32Array(ND),dl=new Float32Array(ND),dt0=new Float32Array(ND).fill(9);let dust=null,di=0;
 const billow=(x,y,z,s,v,l)=>{if(!dust||dust.dead){dust=K.pool('dust',cloud,ND);dust.step=roll;dt0.fill(9)}di=(di+1)%ND;dx[di]=x;dy[di]=y;dz[di]=z;ds[di]=s;dv[di]=v;dl[di]=l;dt0[di]=0};
 function roll(dt){for(let i=0;i<ND;i++){if(dt0[i]>=1)continue;const t=dt0[i]+=dt/dl[i];if(t>=1){dust.hide(i);continue}dy[i]+=dv[i]*dt*(1.1-t);dx[i]+=dt*.5;dust.put(i,dx[i],dy[i],dz[i],ds[i]*Math.min(1,.35+t*4)*(1+t*.7)*(t>.5?1-(t-.5)*(t-.5)*4:1)+.001,i*2.1+t,sin(i)*t,0)}}
 /* its feet: a wake of dust, and the ground jumps when it is near */
 let wake=0,puffs=0;function gallop(dt,rate=20,k=1){B.pos.y=W.groundAt(B.pos.x,B.pos.z,B.pos.y+1);/* at this pace the kit's soft footing lags behind the hill */smash();if((puffs+=dt*B.speed*(k<1?.28:.55))>1&&B.speed>3){puffs%=1;const a=B.yaw,s=K.rnd(-1,1);billow(B.pos.x-sin(a)*B.r*1.1+cos(a)*s,B.pos.y+.5,B.pos.z-cos(a)*B.r*1.1-sin(a)*s,(.5+B.speed*.045+K.rnd(.35))*k,1.3,.75+B.speed*.03)}const v=B.speed;if(v<3)return;wake+=dt*rate*Math.min(1,v/9);while(wake>1){wake--;const a=B.yaw,s=K.rnd(-1.1,1.1),k=B.r*.8;K.burst('dust',B.pos.x-sin(a)*k+cos(a)*s,B.pos.y+.3,B.pos.z-cos(a)*k-sin(a)*s,2,DUST,1.5+v*.09)}}

 /* ================= the torn petals ================= */
 const NP=130;let fall=null;const fx=new Float32Array(NP),fy=new Float32Array(NP),fz=new Float32Array(NP),fr=new Float32Array(NP),ft=new Float32Array(NP),fh=new Float32Array(NP);let fn=0;
 function drift(dt){const p=fall;for(let i=0;i<fn;i++){if(ft[i]>9)continue;const t=ft[i]+=dt,k=Math.min(1,t/1.5),h=fh[i]*(1-k)*(1-k*.4),w=1-k,y=W.groundAt(fx[i],fz[i],fy[i]+1);lie(fx[i],fz[i],fr[i]);if(k>=1)ft[i]=10;p.put(i,fx[i]+sin(t*5+i)*.5*w,y+.05+h,fz[i]+cos(t*4+i)*.5*w,.62+.38*((i*7)%5)/4,fr[i]+w*t*3,up.rx+sin(t*6+i)*w,up.rz+cos(t*5+i)*w)}}
 function petals(){fall=K.pool('torn petals',torn,NP,{life:170});fall.im.name='torn petals';fall.clear();fall.step=drift;fn=0}
 function shed(n,wide){for(let q=0;q<n&&fn<NP;q++){const a=B.yaw,s=K.rnd(-wide,wide),b=K.rnd(0,1.6),x=B.pos.x-sin(a)*b+cos(a)*s,z=B.pos.z-cos(a)*b-sin(a)*s;if(!clear(x,z,.4))continue;fx[fn]=x;fz[fn]=z;fy[fn]=B.pos.y;fr[fn]=a+K.rnd(-.6,.6);ft[fn]=0;fh[fn]=B.h*K.rnd(.55,.95);fn++}}

 /* ================= THE SIGN: the way home from anywhere in the Wastes ================= */
 const GX=212,GZ=-200,GS=4,GW=60,GH=66,cost=new Float32Array(GW*GH),way=new Float64Array(GW*GH),nxt=new Int16Array(GW*GH);let rows=0,laid=false;
 const idx=(x,z)=>{const i=Math.round((x-GX)/GS),j=Math.round((z-GZ)/GS);return i<0||j<0||i>=GW||j>=GH?-1:j*GW+i},shut=(x,z)=>{const i=idx(x,z);return i<0||cost[i]>1e5};
 function row(j){for(let i=0;i<GW;i++){const x=GX+i*GS,z=GZ+j*GS,s=K.slope(x,z);let c=1+s*2.5;if(s>.62||!clear(x,z,2.3)||K.wet(x,z)||W.dome&&W.dome.standing&&W.dome.inside(x,z))c=1e6;else{if(ember(x,z))c+=8;if(W.regionAt(x,z).id!==g.region)c+=3;for(let k=0;k<5;k++){const a=k/5*TAU+.5;if(hyp(x-g.x-sin(a)*12.5,z-g.z-cos(a)*12.5)<4)c+=40}}cost[j*GW+i]=c}}
 function lay(all){if(laid)return true;for(let k=0;k<(all?GH:9)&&rows<GH;k++)row(rows++);if(rows<GH)return false;for(const n of G.flora.nodes)if(n.kind==='tree'){const i=idx(n.pos.x,n.pos.z);if(i>=0)cost[i]+=7}
  way.fill(1e9);nxt.fill(-1);const H=[],s=idx(g.x,g.z);way[s]=0;const add=v=>{let i=H.length;H.push(v);while(i){const p=i-1>>1;if(way[H[p]]<=way[v])break;H[i]=H[p];i=p}H[i]=v};
  const pop=()=>{const r=H[0],v=H.pop();if(H.length){let i=0;for(;;){let c=i*2+1;if(c>=H.length)break;if(c+1<H.length&&way[H[c+1]]<way[H[c]])c++;if(way[H[c]]>=way[v])break;H[i]=H[c];i=c}H[i]=v}return r};
  add(s);while(H.length){const u=pop(),a=u%GW,b=u/GW|0;for(let q=0;q<9;q++){const i=a+q%3-1,j=b+(q/3|0)-1;if(q===4||i<0||j<0||i>=GW||j>=GH)continue;const v=j*GW+i;if(cost[v]>1e5)continue;const d=way[u]+(cost[v]+cost[u])*.5*(q%2?1:1.414);if(d<way[v]-1e-6){way[v]=d;nxt[v]=u;add(v)}}}return laid=true}
 /* the heading home, a few steps ahead so that it does not zigzag. null: no way */
 const homeward=(x,z)=>{let i=idx(x,z);if(i<0||nxt[i]<0&&i!==idx(g.x,g.z))return null;let n=0;while(n++<4&&nxt[i]>=0)i=nxt[i];const tx=GX+(i%GW)*GS,tz=GZ+(i/GW|0)*GS;return hyp(g.x-x,g.z-z)<14?Math.atan2(g.x-x,g.z-z):Math.atan2(tx-x,tz-z)};
 const straight=(x0,z0,x1,z1)=>{const d=hyp(x1-x0,z1-z0),n=Math.ceil(d/2);let y=K.y(x0,z0);for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n,h=K.y(x,z);if(!clear(x,z,2)||abs(h-y)>1.5||K.wet(x,z))return false;y=h}return true};
 /* the ridge it comes from: high, in the picture, a clear run down to Will, and not behind his back */
 function ridge(){const w=K.will,ca=P.camYaw+Math.PI,ho=homeward(w.x,w.z);if(ho===null)return null;let b=null,bs=-1e9;for(const d of[58,50,42,34])for(let i=0;i<20;i++){const a=i/20*TAU,x=w.x+sin(a)*d,z=w.z+cos(a)*d;if(shut(x,z)||hyp(x-g.x,z-g.z)<g.r+6)continue;const f=cos(angDiff(ca,a)),h=clamp(K.y(x,z)-w.y,-6,9),s=f*15+h*1.1+(1-cos(angDiff(a+Math.PI,ho)))*-3+d*.12;if(s<bs||!straight(x,z,w.x,w.z))continue;const v=K.onScreen(x,K.y(x,z)+3,z)&&K.sees(x,K.y(x,z)+3,z)?8:0;if(s+v>bs){bs=s+v;b={x,z,d,a}}}return b}
 /* past Will and home: it turns like something heavy, and never through a cliff */
 function runHome(x,z,yaw,side){const pts=[];let a=yaw;for(let n=0;n<110;n++){const d=hyp(g.x-x,g.z-z);if(d<4)break;const h=homeward(x,z);let t=h===null?Math.atan2(g.x-x,g.z-z):h,q=angDiff(a,t);if(abs(q)>2.2&&n<9)q=-side*abs(q);const m=.34;let na=a+clamp(q,-m,m),ok=false;for(const o of[0,.35,-.35,.8,-.8,1.4,-1.4]){const X=x+sin(na+o)*3,Z=z+cos(na+o)*3;if(clear(X,Z,2.2)&&K.slope(X,Z)<.8&&(n<4||K.near(X,Z)>5)){na+=o;ok=true;break}}if(!ok)na=t;a=na;x+=sin(a)*3;z+=cos(a)*3;pts.push([x,z])}pts.push([g.x,g.z]);return pts}
 /* wide at the foot, thin at the top, and still hanging there after it has gone */
 let pl=0;function plume(f,dt,rate,k){pl+=dt*rate;while(pl>1){pl--;const a=K.rnd(TAU),r=K.rnd(1)*(1.4+k*.5);billow(f.x+sin(a)*r,K.y(f.x,f.z)+K.rnd(1.4),f.z+cos(a)*r,2.3-r*.35+K.rnd(.7),(5.6-r*1.5)*K.rnd(.35,1.1),1.7+K.rnd(1.2))}}
 /* room behind Will for the camera if it looks that way */
 const roomy=(x,z)=>{const w=K.will,a=Math.atan2(w.x-x,w.z-z);for(let d=1.5;d<8;d+=1.2)if(!clear(w.x+sin(a)*d,w.z+cos(a)*d,.7))return false;return true};
 let from=null,stage=0,side=1,hit=false,lastShed=0,aimed=0,gap=3.2,close=false,rumble=0;
 /* a rock near its line, for it to go straight through. The nearer to Will the better, as long as it is not on top of him */
 const NONE={};let prey=null;function quarry(x,z){const ux=x-B.pos.x,uz=z-B.pos.z,L=hyp(ux,uz)||1;let b=null,bs=99;for(const o of G.flora.nodes){if(!o.alive||o.hidden||o.kind!=='rock'&&o.kind!=='ore')continue;const a=o.pos.x-B.pos.x,c=o.pos.z-B.pos.z,f=(a*ux+c*uz)/L,l=abs(a*uz-c*ux)/L;if(f<12||f>L-9||l>f*.32||l>(L-f)*.42)continue;const s=(L-f)*.3+l;if(s<bs&&straight(B.pos.x,B.pos.z,o.pos.x,o.pos.z)&&straight(o.pos.x,o.pos.z,x,z)){bs=s;b=o}}return b}
 function aimAt(){const w=K.will,dx=w.x+P.vel.x*.35-B.pos.x,dz=w.z+P.vel.z*.35-B.pos.z,d=hyp(dx,dz)||1,a=Math.atan2(dx,dz);
  /* the side with more room. 3.2 m: you feel it, and standing still is safe */
  const lane=(sd,r)=>{const q=[w.x+cos(a)*r*sd,w.z-sin(a)*r*sd],x=q[0]+sin(a)*11,z=q[1]+cos(a)*11,p=[];if(prey&&d>K.near(prey.pos.x,prey.pos.z)+5)p.push([prey.pos.x,prey.pos.z]);else if(d>16)p.push([B.pos.x+(q[0]-B.pos.x)*.55,B.pos.z+(q[1]-B.pos.z)*.55]);p.push(q);if(clear(x,z,1.9))p.push([x,z]);const l=p[p.length-1];return p.concat(runHome(l[0],l[1],a,-sd))};
  /* the side with more room, and of the few ways past the one that touches the fewest stones */
  if(!aimed)side=K.chance(.5)?1:-1;let best=null,bn=1e9;for(const[sd,r]of aimed?[[side,gap]]:[[side,3.4],[-side,3.4],[side,2.9],[-side,2.9]]){const p=lane(sd,r);K.path([[B.pos.x,B.pos.z]].concat(p));let n=0;for(let s=0;s<K.len;s+=1.5){const q=K.at(s);if(!clear(q.x,q.z,1.5))n+=s<d+8?3:1}if(n<bn){bn=n;best=p;gap=r;B.pass=sd;if(!n)break}}side=B.pass;K.walk(best,16.5,{ease:false});aimed++}
 const sign={from:[307,-31],
  ready(){if(!lay(false))return false;from=ridge();return!!from},
  start(){lay(true);prey=null;from=ridge();stage=0;hit=close=false;aimed=lastShed=0;rumble=0;if(!from){/* boxed in between the cliffs: only the dust, far off, over its arena */const w=K.will,a=Math.atan2(g.x-w.x,g.z-w.z),d=Math.min(60,K.near(g.x,g.z));from={x:w.x+sin(a)*d,z:w.z+cos(a)*d,far:true}}if(roomy(from.x,from.z))K.glance(from.x,from.z,3.2,K.y(from.x,from.z)+5)},
  update(dt){const f=from,t=K.t;
   if(stage<2){/* something is running up there, and it is getting nearer */plume(f,dt,5+t*3.5,t);rumble-=dt;if(rumble<0){rumble=.42-Math.min(.2,t*.05);K.snd('thud',f,{vol:.35+t*.16,rate:.7,far:1});K.shake(.06+t*.045)}
    if(f.far)return t>8;if(stage===0&&t>2.3){stage=1;petals();K.show(f.x,f.z,Math.atan2(K.will.x-f.x,K.will.z-f.z),{steps:1.2});K.look(true);K.roar(.9);K.snd('roar',f,{far:1,vol:.7});spray(26,2)}
    if(stage===1&&t>2.9&&!prey)prey=quarry(K.will.x,K.will.z)||NONE;if(stage===1&&t>3.35){if(prey===NONE)prey=null;stage=2;aimAt()}return false}
   if(t<5)plume(f,dt,(5-t)*9,5.4-t);gallop(dt,26);const d=K.far();
   if(stage===2){/* it corrects twice on the way down, then it cannot any more */if(aimed===1&&d<34||aimed===2&&d<19)aimAt();const ah=(K.will.x-B.pos.x)*sin(B.yaw)+(K.will.z-B.pos.z)*cos(B.yaw);if(d<11&&!close){close=true;K.snd('dash',B.pos);K.shake(.8);K.nudge(-1);spray(34,1.8)}
    if(ah<-1){stage=3;K.pace(14);K.voice('angry',.8);K.hint('Follow the torn petals.',6);K.look(null);const x=B.pos.x+sin(B.yaw)*16,z=B.pos.z+cos(B.yaw)*16;if(roomy(x,z))K.glance(x,z,1.1)}}
   if(!hit&&d<B.r*.55+.75&&B.speed>5&&abs(P.pos.y-B.pos.y)<B.h*.8&&K.tumble(B.pos.x,B.pos.z,{hp:5,push:8}))hit=true;
   if(K.gone-lastShed>(stage===2?4:2.7)||K.gone<lastShed){lastShed=K.gone;shed(stage===2?1:K.chance(.45)?2:1,stage===2?1.2:1);if(K.chance(.4))spray(4,1.2)}
   if(stage===3&&hyp(B.pos.x-g.x,B.pos.z-g.z)<17)K.pace(6);
   if(!K.walking){if(hyp(B.pos.x-g.x,B.pos.z-g.z)<3){/* it lies down where it sleeps */K.hide();K.burst('dust',g.x,B.pos.y+.4,g.z,24,DUST,2.4)}return true}return false},
  stop(){from=null;stage=0}};

 /* ================= THE ARRIVAL ================= */
 function*arrive(b){const w=b.w,p=w.pos,wx=P.pos.x,wz=P.pos.z,y=b.y0;let a=Math.atan2(g.x-wx,g.z-wz);if(hyp(g.x-wx,g.z-wz)<1)a=P.yaw;
  /* the lane across the ring that misses its rocks */
  let sn=0,cs=0,dc=0,far=0;const stopAt=5.6,at=(f,l)=>[wx+sn*f+cs*l,wz+cs*f-sn*l],lane=q=>{sn=sin(q);cs=cos(q);dc=Math.max(0,(g.x-wx)*sn+(g.z-wz)*cs);far=dc+15.5;return K.path([[p.x,p.z],at(dc+7,1.2),at(far-2.5,3.2),at(far,.6),at(far-2.5,-2.2),at(dc+5,-.7),at(stopAt+4,0),at(stopAt,0)])};
  let best=1e9,la=a;for(let i=0;i<19;i++){const o=(i+1>>1)*(i&1?.08:-.08),L=lane(a+o);let c=abs(o)*4;for(let d=0;d<L;d+=.8){const q=K.at(d);for(const r of b.rocks){const m=hyp(r.x-q.x,r.z-q.z)-r.r-1.9;if(m<0)c-=m*3}}if(c<best){best=c;la=a+o}}lane(la);const L=K.len;
  const cam=(f,l,h,lf,lh,t)=>{const q=at(f,l),k=at(lf,0);K.shot({pos:{x:q[0],y:Math.max(y+h,K.y(q[0],q[1])+.8),z:q[1]},look:{x:k[0],y:y+lh,z:k[1]},t})},tall=innerWidth<innerHeight;
  w.yaw=Math.atan2(wx-p.x,wz-p.z);b.play('notice');K.snd('notice',p);K.burst('dark',p.x,y+w.height*.6,p.z,30,PLUM,1.6);cam(-4.6,tall?1.5:2.6,2.7,8,1.7,.35);yield .34;
  /* off, all the way across */
  let gone=0,v=9,n=0,said=false,skid=0;
  const clods=K.pool('clods',clod,26,{});let cn=0;const tex=[];
  while(gone<L-.05){const dt=yield 0,left=L-gone,brake=left<8.5;if(brake){v=Math.max(2,Math.sqrt(2*27*left));skid=clamp(1-left/8.5,0,1)}else{const turn=gone>dc*.2+far*.5&&left>L*.47;v+=clamp((turn?17:26)-v,-60*dt,55*dt)}
   gone=Math.min(L,gone+v*dt);const q=K.at(gone);p.x=q.x;p.z=q.z;p.y=y;
   /* the brake: its back end swings round, its feet plough the ground */
   const want=q.yaw+(brake?1.15*sin(Math.min(1,skid*1.15)*Math.PI*.5):0);w.yaw+=angDiff(w.yaw,want)*(1-Math.exp(-(brake?11:15)*dt));w.speed=brake?2.2:Math.min(11,v);
   if(!said&&left<L*.45){said=true;K.snd('roar',p);b.play('strong');cam(-4.2,tall?1.7:3.2,1.9,7,1.8,.5)}
   if((n+=dt*(brake?75:36))>1){n%=1;if(K.chance(brake?.5:.3)){const l=K.rnd(-1.6,1.6);billow(p.x-sin(q.yaw)*2.2+cos(q.yaw)*l,y+.5,p.z-cos(q.yaw)*2.2-sin(q.yaw)*l,brake?1.1+K.rnd(.7):.9+K.rnd(.4),brake?2:1.2,brake?1.5:1)}K.burst('dust',p.x-sin(q.yaw)*1.5,y+.3,p.z-cos(q.yaw)*1.5,brake?7:3,DUST,brake?2.6:1.9);if(K.chance(.5))K.burst('petal',p.x,y+w.height*.8,p.z,3,PLUM,1.6);if(!brake)K.shake(.28)}
   if(brake&&cn<26&&gone-(tex.g||0)>.5){tex.g=gone;for(const l of[-1.15,1.15]){const x=p.x+cos(q.yaw)*l,z=p.z-sin(q.yaw)*l;clods.put(cn++,x,K.y(x,z)+.08,z,.6+K.rnd(.7),K.rnd(TAU))}}
   if(brake&&!tex.s){tex.s=1;b.play('windup');K.snd('stone',p,{rate:.7});K.snd('dig',p)}}
  w.speed=0;K.shake(.9);K.snd('boom',p);const q=at(stopAt-2,0);K.burst('dust',q[0],y+.4,q[1],40,DUST,3);K.ring(p.x,p.z,6,DUST,.5);
  /* and now it looks at you */
  let k=0;while(k<.32){const dt=yield 0;k+=dt;w.yaw+=angDiff(w.yaw,Math.atan2(wx-p.x,wz-p.z))*(1-Math.exp(-13*dt))}
  b.play('roar');K.snd('roar',p,{rate:.9});K.shake(.8);K.ring(p.x,p.z,9,'#e8187c',.7);K.burst('petal',p.x,y+w.height*.9,p.z,50,PLUM,2.2);k=0;while(k<.62){k+=yield 0;w.yaw=Math.atan2(wx-p.x,wz-p.z)}}

 /* ================= THE FLOWER RUN ================= */
 const NR=190;let rib=null,rn=0,rlast=0;const rx=new Float32Array(NR),rz=new Float32Array(NR),ry=new Float32Array(NR),rt=new Float32Array(NR),rs=new Float32Array(NR);
 /* the ribbon grows a step at a time, and lies still once it is grown */
 function sprout(dt){for(let i=0;i<rn;i++){if(rt[i]>1)continue;const t=rt[i]=Math.min(1.01,rt[i]+dt*2.2),k=t>=1?1:1.15*sin(t*1.9);step(rib,i,rx[i],rz[i],ry[i],rs[i]*Math.max(.02,k),k)}}
 function step(p,i,x,z,r,s,k){lie(x,z,r);p.put(i,x,K.y(x,z)+.02,z,s,r,up.rx,up.rz,.6+.4*k)}
 let run=null,big=null,total=0,ends=0,wait=0,slow=0,rest=null,lagT=0,over=0,idleT=0,hey=false;
 const plan=()=>{const l=K.day('loop')<.5?0:1,s=HOME[l][K.day('home')*HOME[l].length|0],back=K.day('way')<.5,A=LOOPS[l],n=A.length,p=[];for(let i=0;i<n;i++)p.push(A[(s+(back?n-i:i))%n]);return p};
 /* where the big blooms will open: left and right of its track, wider and wider apart, on ground that takes them */
 function plant(){const L=[],n=K.len,seed=K.day('s'),R=[.27,.52,.77].map(q=>q*n);let s=12,k=0;while(s<n-6){let near=false;for(const q of R)if(abs(q-s)<9)near=true;if(!near){const sd=k%2?1:-1,w=2.2+1.7*abs(sin(k*1.7+seed*6))+Math.min(1.3,k*.09);for(const o of[sd*w,sd*w*.6,-sd*w*.6,0]){const q=K.at(s),x=q.x+cos(q.yaw)*o,z=q.z-sin(q.yaw)*o;if(good(x,z)){L.push({s,x,z,t:0});break}}k++}s+=11.5}
  /* where it stops to shake itself, three at once */
  const rests=[];for(const s of R){const q=K.at(s),x0=q.x,z0=q.z,a0=q.yaw,l=[];for(const a of[2.2,-2.2,.95,-.95,3.1,1.6,-1.6]){if(l.length===3)break;const x=x0+sin(a0+a)*4.4,z=z0+cos(a0+a)*4.4;if(good(x,z))l.push([x,z])}rests.push({s,l,on:0})}
  let m=L.length;for(const r of rests)m+=r.l.length;return{L,rests,m,i:0,r:0}}
 /* it stops the way it runs: all at once, with its feet in the ground */
 const plough=()=>{K.snd('stone',B.pos,{vol:.7,rate:.7});K.shake(.4,B.pos.x,B.pos.z);for(const l of[-1.2,-.4,.4,1.2])billow(B.pos.x+sin(B.yaw)*1.5+cos(B.yaw)*l,B.pos.y+.3,B.pos.z+cos(B.yaw)*1.5-sin(B.yaw)*l,.5+K.rnd(.3),1,.7)};
 const good=(x,z)=>K.free(x,z,1)&&K.slope(x,z)<.7&&!ember(x,z)&&!K.wet(x,z);
 const day={label:'Run with BLOOMBOAR',hint:'Touch the big flowers!',far:62,
  place(){const p=plan(),a=p[0],b=p[1];return{x:a[0],z:a[1],yaw:Math.atan2(a[0]-b[0],a[1]-b[1])}},
  /* it waits with its back to the road it will take, so whoever walks up to its face is behind it when it goes */
  /* it cannot stand still for long: it paws, it shakes its flowers, and it hops when you come near */
  idle(dt){const d=K.far(),s=e.spot;if(d<20)K.look(true);else K.look(null);if(d<13){K.face('will',2.2);if(!hey&&d<10){hey=true;K.play('notice');K.voice('ask');spray(10)}}else{if(d>22)hey=false;if(s)K.face(B.pos.x+sin(s.yaw),B.pos.z+cos(s.yaw),1.6)}
   if((idleT-=dt)<0){idleT=2.6+K.rnd(3);const c=K.pick(['dig','dig','shakeoff','sniff']);K.play(c);if(d<45){if(c==='dig')for(let i=0;i<4;i++)K.after(.3+i*.28,()=>K.burst('dust',B.pos.x-sin(B.yaw)*1.2,B.pos.y+.2,B.pos.z-cos(B.yaw)*1.2,5,DUST,1.4));if(c==='shakeoff')spray(16,1.2)}}},
  start(){const p=plan();p.push(p[0]);rib=leafed(K.pool('ribbon',mat,NR,{life:'day'}));rib.im.name='flower ribbon';rib.clear();rib.step=sprout;rn=0;rlast=-2;big=K.blooms('flower',bigBloom,14,{r:1.55,color:'#ff70b4',cast:true});B.solid='always';K.walk(p,.01);run=plant();total=run.m;ends=0;wait=1.5;slow=lagT=over=0;rest=null;K.count(0,total);K.pace(0);K.look(true);K.play('strong');K.voice('join');K.after(.55,()=>{spray(30,1.6);K.shake(.5,B.pos.x,B.pos.z)})},
  update(dt){const d=K.far(),s=K.gone;
   if(ends){/* home again. It waits for you to take the last ones */over+=dt;K.look(true);K.face('will',4);K.count(big.got);return over>1.1&&!big.live||over>5.5}
   gallop(dt,9,.5);
   /* the ground blooms under its heels */
   if(B.speed>1)while(s-rlast>1.75&&rn<NR){rlast=rlast<0?0:rlast+1.75;const q=K.at(rlast),o=sin(rlast*.33)*.75;rx[rn]=q.x+cos(q.yaw)*o;rz[rn]=q.z-sin(q.yaw)*o;ry[rn]=q.yaw+(rn%2)*2.4+sin(rn);rs[rn]=.85+.3*abs(sin(rn*2.3));if(!ember(rx[rn],rz[rn])){rt[rn]=0;rn++}K.at(s)}
   while(run.i<run.L.length&&s>run.L[run.i].s+.4){const q=run.L[run.i++];big.add(q.x,q.z,{life:4.8,s:1.25});K.burst('leaf',q.x,K.y(q.x,q.z)+.4,q.z,8,'#7cd058');K.snd('puff',q,{vol:.5,rate:1.2})}
   K.count(big.got);
   if(rest){/* a good shake, with flowers for everybody */const t=rest.t+=dt;K.look(true);if(t>.35&&!rest.on){rest.on=1;K.play('shakeoff');K.voice('happy',.8);spray(34,1.5);K.after(.35,()=>{for(const q of rest?rest.l:[]){big.add(q[0],q[1],{life:5.6,s:1.3});K.burst('petal',q[0],K.y(q[0],q[1])+.6,q[1],10)}K.snd('twinkle',B.pos)})}if(t>2.7){rest=null;K.look(null);K.play('');K.snd('dash',B.pos,{vol:.7});K.burst('dust',B.pos.x,B.pos.y+.3,B.pos.z,16,DUST,2)}else{K.pace(0);return false}}
   if(run.r<run.rests.length&&s>run.rests[run.r].s-1.4){rest=run.rests[run.r++];rest.t=0;rest.on=0;plough();return false}
   if(wait>0){wait-=dt;if(wait<=0){K.look(null);K.snd('dash',B.pos);K.burst('dust',B.pos.x,B.pos.y+.3,B.pos.z,20,DUST,2.2)}return false}
   /* its pace bends to yours: about ten metres ahead of you, never out of sight, never waiting for ever */
   let v=clamp(6.9+(10.5-d)*.3,4.6,8.6);if(d>34){lagT+=dt;if(lagT<9){v=0;if(slow<=0){slow=3.4;K.look(true);K.voice('ask');K.hint('Catch up with it!',2.4)}}else v=3.4}else if(d<24){lagT=0;K.look(null)}slow-=dt;K.pace(v);
   if(!K.walking||K.left<.4){K.halt();plough();ends=1;K.play('happy');K.voice('happy');spray(40,1.7);K.hint(big.live?'Get the last ones!':'',2)}return false},
  result(){return total?big.got/total:0},
  stop(){rest=null;run=null;B.solid=true;/* nothing left to see in these: gone at once */if(big&&!big.live)big.pool.clear();if(dust&&!dust.dead&&dt0.every(t=>t>=1))dust.clear();if(bits&&!bits.dead&&ct.every(t=>t>2.4))bits.clear();big=null}};

 /* ================= THE KEEPSAKE ================= */
 let kept=null,kt=0;const KN=66;
 function ring(k){for(let i=0;i<KN;i++){const a=i/KN*TAU,r=18.4+1.5*sin(a*4),q=clamp(k*1.6-i/KN,0,.6)/.6;if(q<=0){kept.hide(i);continue}step(kept,i,g.x+sin(a)*r,g.z+cos(a)*r,a+(i%3)*1.9,(.9+.25*abs(sin(i*1.7)))*(q>=1?1:1.1*sin(q*1.9)),1)}}
 const keepsake=(on,fresh)=>{if(!on){if(kept)kept.end();kept=null;return}if(kept&&!kept.dead)return;kept=leafed(K.pool('keepsake',mat,KN,{life:'keep'}));kept.im.name='arena ribbon';kt=fresh?0:1;ring(kt);if(fresh)kept.step=dt=>{if(kt<1){kt=Math.min(1,kt+dt/3);ring(kt)}}};
 return{sign,arrive,day,keepsake,dispose:mendAll}}
