/* Marcus's lazy river, the thing itself (ask-lazy.js tells how it came about). A ring of water on the bank of the Rocky River, a little higher than the river, round a pink tree that was already there.
   Nothing here changes the height of the ground: it is a low wall of mud and stones round a lawn. You can walk over the wall anywhere, wade through and out again: every step is lower than a ledge.
   C the middle   LEN metres once round   at(u,o=0) -> {x,z,tx,tz,ox,oz} u 0..1 from the plank with the flow, o metres outwards from the middle of the water   LEVEL(W) the water
   site(K) -> S, one for the whole game, handed on from step to step (K is whoever ticks it)
     S.dug[0..3] S.full S.gut S.flow S.warm 0..1, set them and it follows   S.solid(on)   S.rings [3 of {u,o,on,land}]   S.level   S.bed   S.show({marks,gutter,sign,tape:[a,b,c]})   S.v how fast it runs now, metres a second */
import {THREE,MAT,part,merge,box,cyl,cone,ball,rng,damp,clamp} from '../core/kit.js';import {blob,mix,lit} from './home-kit.js';import {letters} from './life-things-models.js';import {noise} from '../core/height.js';import {FOG,fogU} from '../world/terrain-paint.js';
const {sin,cos,PI,max,min,hypot}=Math,TAU=PI*2;
export const C=[-68.4,-50.6],HALF=1.05,V0=.95;const raw=a=>[C[0]+4.4*cos(a)+.6*cos(2*a),C[1]+5.3*sin(a)];
/* once round, by the metre */
const T=[];let len=0;{const n=360;let p=raw(0);for(let i=0;i<=n;i++){const q=raw(i/n*TAU);len+=hypot(q[0]-p[0],q[1]-p[1]);T.push(len);p=q}}export const LEN=len;
const angle=u=>{const s=(u-Math.floor(u))*LEN;let a=0,b=T.length-1;while(b-a>1){const m=a+b>>1;if(T[m]<=s)a=m;else b=m}return(a+(s-T[a])/(T[b]-T[a]||1))/(T.length-1)*TAU};
export function at(u,o=0){const a=angle(u),p=raw(a),q=raw(a+.01),l=hypot(q[0]-p[0],q[1]-p[1]),tx=(q[0]-p[0])/l,tz=(q[1]-p[1])/l;return{x:p[0]+tz*o,z:p[1]-tx*o,tx,tz,ox:tz,oz:-tx,yaw:Math.atan2(tx,tz)}}
let lev=null;export const LEVEL=W=>{if(lev===null){lev=0;for(let i=0;i<72;i++){const p=at(i/72,1.35);lev=max(lev,W.heightAt(p.x,p.z))}lev+=.05}return lev};
/* the gutter: from the river up to the wall. k 0 the river .. 1 over the wall */
export const FOOT=[-82.6,-50.1];const MOUTH=()=>at(.5,.75);
const gut=(W,k)=>{const m=MOUTH(),x=FOOT[0]+(m.x-FOOT[0])*k,z=FOOT[1]+(m.z-FOOT[1])*k,w=LEVEL(W),s=W.waterAt(FOOT[0],FOOT[1])??11;const y=max(s-.02,W.heightAt(x,z)+.2),e=max(0,(k-.7)/.3);return[x,y+(w+.3-y)*e*e*(3-2*e),z]};
/* ---- mud and stones, a quarter at a time ---- */
const grid=(f,n,m,col)=>{const P=[];for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=f(i,j),b=f(i+1,j),c=f(i,j+1),d=f(i+1,j+1);P.push(...a,...c,...b,...b,...c,...d)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return part(g,col)};
function quarter(W,q){const w=LEVEL(W),n=18,H=(x,z)=>W.heightAt(x,z),R=rng(91+q),L=[],mud=(x,y,z,nx,ny)=>{const v=noise(x*1.9,z*1.9+y);const d=y-H(x,z);if(ny>.35&&d<.24)return mix('#6cc23a','#58a832',v);return mix(d<.35?'#8a6038':'#7a5230','#a87c4c',v*.8+max(0,ny)*.25)};
 const prof=(i,j)=>{const u=(q+i/n)/4,p0=at(u,1.45),h=max(0,w-H(p0.x,p0.z)),o=[1.62+h*.95+.25*noise(i*1.7+q*31,3),1.46,1.2,1,.84][j],p=at(u,o),y=[H(p.x,p.z)-.12,w+.07,w+.12,w-.1,w-.62][j];return[p.x,y+(j===1||j===2?(noise(p.x*2.3,p.z*2.3)-.5)*.09:0),p.z]};
 L.push(grid(prof,n,4,mud));
 L.push(grid((i,j)=>{const p=at((q+i/n)/4,.84-1.68*j/2);return[p.x,min(w-.09,max(w-.62-(j===1?.06:0),H(p.x,p.z)+.05)),p.z]},n,2,(x,y,z)=>mix('#b89a62','#8a8a72',noise(x*2.1,z*2.1))));
 const c0=[C[0]+.4,C[1]+.7];L.push(grid((i,j)=>{const u=(q+i/n)/4,o=[-.84,-1,-1.22,-1.5,-2.3,0][j];if(j===5)return[c0[0],w+.36,c0[1]];const p=at(u,o),y=[w-.62,w-.1,w+.1,w+.12,w+.25][j];return[p.x,y,p.z]},n,5,(x,y,z)=>y>w+.105?mix('#6cc23a','#7ed04a',noise(x*1.3,z*1.3)):'#8a6038'));
 /* stones, one against the next, on both edges */
 const st=['#8c93a0','#a9a49c','#b7bac0','#7c808e','#c4b59a'];for(const[o,m,s0]of[[1.31,13,.3],[-1.16,9,.25]])for(let i=0;i<m;i++){const u=(q+(i+.5+(R()-.5)*.3)/m)/4;if(o>0&&Math.abs(u-.5)<.012)continue;const p=at(u,o+(R()-.5)*.1),s=s0*(.8+R()*.45),c=st[R()*5|0];L.push(part(blob(1),(x,y,z,nx,ny)=>ny>.4?lit(c,.28):y<-.3?mix(c,'#4d5a6b',.5):c,{p:[p.x,w+.06,p.z],r:[(R()-.5)*.5,R()*6,(R()-.5)*.5],s:[s*1.25,s*.72,s]}))}
 /* what a sprout threw behind it */
 for(let i=0;i<4;i++){const p=at((q+R())/4,2.7+R()*.8),s=.1+R()*.16;L.push(part(blob(1),i%2?'#8a6038':'#9a6e42',{p:[p.x,H(p.x,p.z)+s*.3,p.z],r:[R(),R()*6,0],s:[s*1.4,s*.8,s]}))}
 return merge(L)}
/* ---- half a pipe, five pieces, five colours of tape. Whatever fell off the van ---- */
function gutter(W){const L=[],n=5,col=['#e9e4d8','#d9713a','#e9e4d8','#c9ced6','#d9713a'],half=(r0,r1,l,flip)=>{const g=new THREE.CylinderGeometry(r0,r1,l,9,1,true,-PI/2,PI).toNonIndexed();if(flip){const a=g.attributes.position.array;for(let i=0;i<a.length;i+=9)for(let k=0;k<3;k++){const t=a[i+3+k];a[i+3+k]=a[i+6+k];a[i+6+k]=t}g.computeVertexNormals()}g.rotateX(PI/2);return g};
 for(let i=0;i<n;i++){const a=gut(W,i/n),b=gut(W,(i+1)/n),l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),p=[(a[0]+b[0])/2,(a[1]+b[1])/2+.2,(a[2]+b[2])/2],yaw=Math.atan2(b[0]-a[0],b[2]-a[2]),up=-Math.asin((b[1]-a[1])/l),r=.3+(i%2)*.035;for(const f of[0,1]){const g=half(r-f*.045,r-f*.045,l+.16,f);g.rotateX(up);g.rotateY(yaw);L.push(part(g,f?lit(col[i],-.16):col[i],{p}))}
  if(i){const g=half(r+.05,r+.05,.2,0);g.rotateX(up);g.rotateY(yaw);L.push(part(g,['#ffd83c','#3a3f4c','#ffd83c','#e8302c'][i-1],{p:[a[0],a[1]+.2,a[2]]}))}
  /* two sticks under every joint, one of them a spoon */const h=W.heightAt(b[0],b[2]);if(b[1]-h>.3)for(const s of[-1,1])L.push(part(cyl(.035,.045,b[1]-h+.45,5),s>0?'#8a5a34':'#6a4426',{p:[b[0]-.1,h+(b[1]-h)/2+.05,b[2]+s*.3],r:[s*.16,0,0]}))}
 return merge(L)}
/* the plank you get in from, and the rules */
function dock(W){const w=LEVEL(W),L=[],p=at(0,1.55),q=at(.965,2.75),wood=(a,b)=>(x,y,z)=>mix(a,b,noise(x*9+3,z*2));for(let i=0;i<4;i++){const o=.72+i*.42,a=at(0,o);L.push(part(box(.38,.07,1.5+(i%2)*.16),wood(i%2?'#c89450':'#d9a860','#a8743c'),{p:[a.x,w+.21+(i===2?.02:0),a.z],r:[0,.04*(i-1.5),(i===1?.03:-.02)]}))}for(const s of[-1,1])L.push(part(cyl(.06,.07,.7,6),'#6a4426',{p:[p.x+.5,w-.05,p.z+s*.6]}));
 const y=W.heightAt(q.x,q.z),A=[],yaw=PI/2+.5;for(const s of[-1,1])A.push(part(cyl(.045,.05,1.7,6),'#d9713a',{p:[s*.5,.75,-.06],r:[0,0,s*.03]}));A.push(part(box(1.5,.92,.07),wood('#f4ead0','#e4d4ac'),{p:[0,1.28,0],r:[0,0,.035]}));const ink='#3a2c3c';
 for(const[t,s,yy,f,c]of[['LAZY RIVER',.27,1.55,1.3,'#2c7fb8'],['NO RUNNING',.13,1.31,.9,ink],['NO DIVING',.13,1.14,.8,ink],['NO DEREK',.13,.97,.75,'#d8304a']])A.push(part(letters(t,s,{seed:t.length,fit:f,w:.2}),c,{p:[.0,yy,.045],r:[0,0,.035]}));
 const M=new THREE.Matrix4().makeRotationY(yaw).setPosition(q.x,y,q.z);for(const g of A){g.applyMatrix4(M);L.push(g)}
 /* a cooler on the island, and a cone nobody needed */
 {const e=at(.13,-2.75),Y=w+.27;L.push(part(box(.52,.3,.36),'#e8443c',{p:[e.x,Y+.17,e.z],r:[0,.7,0]}),part(box(.56,.08,.4),'#fff6ea',{p:[e.x,Y+.33,e.z],r:[0,.7,.03]}));const k=at(.62,-1.75);L.push(part(cone(.17,.5,8),(x,yy)=>yy>-.06&&yy<.08?'#ffffff':'#ff7a2a',{p:[k.x,w+.36,k.z],r:[.05,0,.12]}),part(box(.4,.04,.4),'#e8601c',{p:[k.x,w+.15,k.z],r:[0,.4,0]}))}
 return merge(L)}
/* where it leaked. Two strips of yellow tape do most things */
export const LEAKS=[.27,.355,.575,.435];
const tape=(W,i)=>{const w=LEVEL(W),p=at(LEAKS[i],1.62),L=[];for(const s of[-1,1])L.push(part(box(.09,.05,.72),s>0?'#ffd83c':'#ffe768',{r:[0,0,0]}));L[0].rotateY(.7);L[1].rotateY(-.7);const g=merge(L);g.rotateX(1.1);g.rotateY(Math.atan2(p.ox,p.oz));g.translate(p.x,w-.1,p.z);return g};
/* pegs and tape on the grass: the plan, life size */
function marks(W){const L=[],n=16;for(let i=0;i<n;i++)for(const o of[1.05,-1.05]){const a=at(i/n,o),b=at((i+1)/n,o),ha=W.heightAt(a.x,a.z),hb=W.heightAt(b.x,b.z),l=hypot(b.x-a.x,b.z-a.z);if(i%2===0)L.push(part(cyl(.03,.045,.55,5),'#e8d0a0',{p:[a.x,ha+.2,a.z]}),part(ball(.06,0),'#ff8a2a',{p:[a.x,ha+.5,a.z]}));if(i%8===7&&o>0)continue;const g=box(.02,.07,l);g.rotateX(-Math.atan2(hb-ha,l));g.rotateY(Math.atan2(b.x-a.x,b.z-a.z));L.push(part(g,i%2?'#ffe04a':'#f4c81e',{p:[(a.x+b.x)/2,(ha+hb)/2+.38-(i%2)*.05,(a.z+b.z)/2]}))}return merge(L)}
/* the ring he brought. It has a duck's neck. Three of them now: where he gets them is his own business */
function ring(){const L=[];for(let i=0;i<12;i++){const a=i/12*TAU,g=new THREE.TorusGeometry(.56,.2,7,2,TAU/12);L.push(part(g,i%2?'#fff4e8':'#ff7fae',{p:[0,.17,0],r:[-PI/2,0,a]}))}L.push(part(cyl(.09,.13,.46,8),'#ffd23e',{p:[0,.5,.55],r:[-.14,0,0]}),part(ball(.17,2),'#ffd23e',{p:[0,.8,.55]}),part(cone(.075,.2,6),'#ff8a2a',{p:[0,.79,.76],r:[PI/2,0,0]}));for(const s of[-1,1])L.push(part(ball(.026,1),'#1c1418',{p:[s*.1,.86,.67]}));return merge(L)}
/* ---- the water: one mesh, one call. The ring, and the strip in the gutter that runs the wrong way ---- */
function water(G,W){const w=LEVEL(W),P=[],A=[],I=[],strip=(n,m,f)=>{const b=A.length/3;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const[p,a]=f(i,j);P.push(...p);A.push(...a)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=b+i*(m+1)+j,c=a+m+1;I.push(a,c,a+1,a+1,c,c+1)}};
 strip(96,4,(i,j)=>{const v=j/2-1,p=at(i/96,v*1.14);return[[p.x,w,p.z],[i/96,v,0]]});strip(20,2,(i,j)=>{const k=i/20,p=gut(W,k),m=MOUTH(),a=Math.atan2(m.x-FOOT[0],m.z-FOOT[1]),v=j-1;return[[p[0]+cos(a)*v*.25,p[1]+.09,p[2]-sin(a)*v*.25],[k,v,1]]});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aA',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);const f=W.water.fresh.material.uniforms,uni=Object.assign(fogU(),{uN:f.uN,uT:f.uT,uHaze:f.uHaze,uLight:f.uLight,uSky:f.uSky,uSun:f.uSun,uPh:{value:0},uGp:{value:0},uFull:{value:0},uGut:{value:0},uFlow:{value:0},uWarm:{value:0}});
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:uni,vertexShader:`attribute vec3 aA;uniform float uT;uniform float uFull;varying vec3 vA;varying vec3 vWP;
 #include <fog_pars_vertex>
 void main(){vA=aA;vec3 q=position;if(aA.z<.5)q.y+=-.6*(1.-uFull)+sin(uT*1.5+aA.x*37.7)*.018;vWP=q;vec4 mvPosition=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`,fragmentShader:`uniform sampler2D uN;uniform float uHaze,uT,uPh,uGp,uFull,uGut,uFlow,uWarm;uniform vec3 uLight,uSky,uSun;varying vec3 vA;varying vec3 vWP;
 #include <fog_pars_fragment>
 void main(){vec3 V=normalize(cameraPosition-vWP),foamC=vec3(.93,.99,1.),col;float al,e=1.-abs(vA.y);
  if(vA.z>.5){if(vA.x>uGut)discard;vec3 a=texture2D(uN,vec2(vA.x*.7-uGp,vA.y*.12)).rgb;col=mix(vec3(.2,.62,.82),vec3(.6,.88,.97),a.r);float s=smoothstep(.5,.62,a.g);float tip=smoothstep(.07,.0,uGut-vA.x)*step(uGut,.99);col=mix(col,foamC,max(s*.75,tip));al=.93*smoothstep(0.,.25,e);}
  else{vec3 a=texture2D(uN,vec2(vA.x*2.-uPh,vA.y*.17+uT*.004)).rgb,b=texture2D(uN,vec2(vA.x*3.-uPh*1.3+.3,vA.y*.23+.5-uT*.006)).rgb;
   col=mix(vec3(.17,.67,.70),vec3(.05,.37,.62),smoothstep(.15,.85,e+(a.r-.5)*.5));float line=smoothstep(.03,.008,abs((a.r+b.b)*.5-.5+.03*sin(uT*.5)));col+=vec3(.14,.22,.22)*line*.7;
   float str=smoothstep(.60,.68,a.g)*uFlow*.85,ed=1.-smoothstep(.10,.2,e+(b.g-.5)*.22);float fm=max(ed*.95,str);col=mix(col,vec3(.80,.74,.16),uWarm*.74);col=mix(col,mix(foamC,vec3(.98,.95,.62),uWarm),fm);
   float fr=pow(1.-max(V.y,0.),3.);col=mix(col,uSky,fr*.45);vec3 H=normalize(V+uSun);col+=smoothstep(.36,.42,a.g*b.b)*pow(max(H.y,0.),22.)*1.1;al=max(.8,max(fm,fr*.9))*smoothstep(.02,.14,uFull);}
  gl_FragColor=vec4(col*uLight,al);
  ${FOG()}
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`}));m.renderOrder=2;m.name='lazy water';return m}
/* ================= it stands ================= */
let S=null;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P3=new THREE.Vector3(),S3=new THREE.Vector3(1,1,1);
export function site(K){if(!S||S.G!==K.G)S=build(K.G);S.adopt(K);return S}
function build(G){const W=G.world,w=LEVEL(W),root=new THREE.Group(),things={},off=[];root.name='lazy loop';let K=null,solids=null,flora=null,all=null,sig='';
 const thing=(n,f)=>things[n]||(things[n]=(()=>{const m=new THREE.Mesh(f(),MAT);m.castShadow=m.receiveShadow=true;m.name='lazy '+n;m.visible=false;root.add(m);return m})());
 const wat=water(G,W),U=wat.material.uniforms;root.add(wat);const tube=new THREE.InstancedMesh(ring(),MAT,3);tube.name='lazy rings';tube.castShadow=true;tube.frustumCulled=false;for(const[i,c]of[[0,'#ffffff'],[1,'#a8dcff'],[2,'#ffe48a']])tube.setColorAt(i,new THREE.Color(c));root.add(tube);
 const geo=[],tris=()=>root.children.reduce((s,m)=>s+(m.visible?(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3*(m.count||1):0),0);
 const S={G,root,level:w,bed:w-.34,dug:[0,0,0,0],full:0,gut:0,flow:0,warm:0,v:0,rings:[0,1,2].map(i=>({i,u:i/3,o:0,on:false,land:null,rx:0,ph:i*2})),shown:{},get tris(){return tris()},get K(){return K},
  adopt(k){K=k;if(!root.parent)G.scene.add(root);if(!flora){const c=[G.flora.clearArea&&G.flora.clearArea(-73,-52.1,.4)];for(let i=0;i<14;i++){const p=at(i/14);c.push(G.flora.clearArea(p.x,p.z,1.9))}flora=()=>c.forEach(f=>f&&f())}k.every(tick)},
  show(o){Object.assign(S.shown,o);sig=''},
  solid(on){if(!!on===!!solids)return;if(!on){solids.forEach(f=>f());solids=null}else{const c=[],n=44,add=(x,z,r,top)=>c.push(W.addCollider({x,z,r,top}));for(let i=0;i<n;i++){const u=i/n,a=at(u,1.36),b=at(u),d=at(u,-1.2);add(a.x,a.z,.42,w+.14);add(b.x,b.z,1.1,S.bed);for(const o of[-.72,.66]){const e=at(u,o);add(e.x,e.z,.6,S.bed)}if(i%2)add(d.x,d.z,.55,w+.12);/* the lawn, right up to its stones: no hole to sink into */for(const o of[-1.8,-2.55]){const e=at(u,o);add(e.x,e.z,.75,w+.18)}/* the bank outside it, in two steps */for(const[o,k]of[[1.8,.28],[2.25,.62]]){const e=at(u,o);if(W.heightAt(e.x,e.z)<w-k-.06)add(e.x,e.z,.6,w-k)}}add(C[0]+.1,C[1]-1,2.3,w+.2);add(C[0]+.1,C[1]+1.1,2.3,w+.2);const q=at(0,1.4);c.push(W.addBox({x:q.x,z:q.z,w:1.8,d:1.6,yaw:0,y0:w-1,y1:w+.26}));
   /* over the gutter in one step */for(let i=1;i<9;i++){const p=gut(W,i/10);add(p[0],p[2],.5,min(p[1]+.4,W.heightAt(p[0],p[2])+.5))}const g=at(.965,2.75);c.push(W.addCollider({x:g.x,z:g.z,r:.5}));solids=c;/* whoever stands in it stands on it */const p=G.player.pos;if(hypot(p.x-C[0],p.z-C[1])<8)p.y=max(p.y,W.groundAt(p.x,p.z,w+.4))}try{G.life._.R.clear()}catch(e){}},
  remove(){S.solid(false);if(flora){flora();flora=null}root.removeFromParent();K=null;for(const r of S.rings){r.on=false;r.land=null}S.dug=[0,0,0,0];S.full=S.gut=S.flow=S.warm=S.v=0;S.shown={}}};
 function tick(dt){const c=G.camera.position,d=hypot(c.x-C[0],c.z-C[1]),far=d>(G.phone?95:130);root.visible=!far;if(far)return;const o=S.shown,done=S.dug.every(k=>k>=1),s=[done,o.gutter,o.sign,o.marks,o.tape].join();
  if(s!==sig){sig=s;if(done){/* all of it in one piece */const n='all'+(o.gutter?1:0)+(o.sign?1:0)+(o.tape||[]).map(x=>x?1:0).join('');if(all!==n){if(things.all){things.all.geometry.dispose();things.all.removeFromParent();delete things.all}all=n;const L=[0,1,2,3].map(q=>geo[q]||(geo[q]=quarter(W,q)));if(o.gutter)L.push(gutter(W));if(o.sign)L.push(dock(W));(o.tape||[]).forEach((x,i)=>x&&L.push(tape(W,i)));thing('all',()=>merge(L))}}for(const n in things)things[n].visible=n==='all'?done:n==='marks'&&!!o.marks;if(o.marks)thing('marks',()=>marks(W)).visible=true}
  if(!done)for(let q=0;q<4;q++)if(S.dug[q]>0){const m=thing('q'+q,()=>geo[q]||(geo[q]=quarter(W,q)));m.visible=true;const k=S.dug[q];m.position.y=-1.5*(1-k)*(1-k)}
  S.v=damp(S.v,S.flow*V0,1.4,dt);U.uFull.value=S.full;U.uGut.value=S.gut;U.uWarm.value=S.warm;U.uFlow.value=clamp(S.v/V0,0,1.6);U.uPh.value=(U.uPh.value+S.v*dt/LEN*2)%60;U.uGp.value=(U.uGp.value+dt*.55)%60;wat.visible=S.full>.02||S.gut>.01;
  let n=0;for(const r of S.rings){const t=G.time+r.ph;if(!r.on){S3.setScalar(0);M.makeScale(0,0,0)}else{S3.setScalar(1);if(r.land){P3.set(...r.land.p);E.set(r.land.r||0,r.land.yaw||0,0,'YXZ')}else{const p=at(r.u,r.o);r.x=p.x;r.z=p.z;r.y=w-.6*(1-S.full)-.1+sin(t*1.7)*.022;r.yaw=p.yaw+sin(t*.43)*.22+(r.turn||0);P3.set(r.x,r.y+(r.dy||0),r.z);E.set(sin(t*1.3)*.03,r.yaw,sin(t*1.1)*.035,'YXZ')}M.compose(P3,Q.setFromEuler(E),S3);n++}tube.setMatrixAt(r.i,M)}tube.visible=n>0;if(n)tube.instanceMatrix.needsUpdate=true}
 /* a new game or a load while nobody has it: it goes. Whoever keeps it was asked first */
 const clear=()=>{if(S.K&&S.K.dead)S.remove()};G.on('newgame',clear);G.on('loaded',clear);return S}
