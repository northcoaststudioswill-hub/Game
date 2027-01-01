/* 2. THE DRIVE-IN (docs/WORLD.md C.2). A white wall in a field, a car with one good headlight. Walk into the light: that is you up there, nine metres tall.
   u runs from the lamp to the wall, v to the left as you look at the wall. The wall looks at the road: the lamp stands at u -11, the wall at u 12.5.
   ACT in the light: a pose, the next one each time. The first two are nice. ACT on the crate by the lamp: hands in front of it. KICK IT: light off, light on.
   place-show-shadow.js has the second picture and the wall. mem: pose, the last thing that was on the wall (216 letters). */
import {THREE,damp,angDiff,mergeGeometries} from '../core/kit.js';import {part,box,cyl,cone,heightAt} from './terrain-parts.js';import {createShadow,wallMat} from './place-show-shadow.js';
const X=123,Z=-257,YW=2.5+Math.PI,S=Math.sin(YW),C=Math.cos(YW),LU=-11,SU=12.5,D=SU-LU,WW=17.4,WH=9.8,FEET=.45,{sin,cos,abs,min,max,hypot,PI}=Math;
export const at=(u,v)=>[X+S*u+C*v,Z+C*u-S*v],uv=(x,z)=>{x-=X;z-=Z;return[x*S+z*C,x*C-z*S]},half=u=>WW/2*(u-LU)/D;
const ball=(r,d=1)=>new THREE.IcosahedronGeometry(r,d),tint=new THREE.Color();
/* a flat shape seen from the side, [z,y] points, pulled out w to both sides with a soft edge */
const slab=(pts,w,b=.09)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b*.8,bevelSegments:1,curveSegments:1});g.translate(0,0,b-w/2);g.rotateY(-PI/2);return g};
export const createShow=(G,W,K)=>{const H=heightAt,M=K.mark('show'),m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e4=new THREE.Euler(0,0,0,'YXZ'),one=new THREE.Vector3(1,1,1);
 const wallY=H(...at(SU,0))+1.05,lampG=H(...at(LU,0)),lampY=lampG+.74;
 /* ---- everything that stands still ---- */
 const put=(x,y,z,yaw,pitch=0,roll=0)=>{const T=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q4.setFromEuler(e4.set(pitch,yaw,roll)).clone(),one),add=k=>(g,c,o)=>{const p=part(g,c,o).applyMatrix4(T),a=p.attributes.color.array;let i=0;M[k](p,()=>tint.setRGB(a[i++],a[i++],a[i++]));return f};const f=add('rock');f.glow=add('glow');f.T=T;return f};
 const two=(a,b)=>(x,y,z,nx,ny)=>ny>.5?a:b;
 /* a car that has not gone anywhere for years. o: open (no roof), sunk front, flat back, moss */
 function car(u,v,turn,c,dk,o={}){const[x,z]=at(u,v),yaw=YW+turn,fz=1.5,g=(a,b)=>H(x+sin(yaw)*a+cos(yaw)*b,z+cos(yaw)*a-sin(yaw)*b),y=(g(1.4,.7)+g(-1.4,.7)+g(1.4,-.7)+g(-1.4,-.7))/4-.08,pitch=-Math.atan2(g(fz,0)-g(-fz,0),2*fz)+(o.nose||0),roll=Math.atan2(g(0,.8)-g(0,-.8),1.6)*.9+(o.roll||0),P=put(x,y+(o.up||0),z,yaw,pitch,roll),cr='#d8d2c8',gl='#2a2440';
  P(slab([[-2.2,.34],[-2.42,.74],[-2.46,1.2],[-2.2,1.17],[-1.45,1.0],[.95,.98],[1.95,.9],[2.2,.74],[2.2,.4],[2.0,.3]],1.86,.13),(X_,Y,Z_,nx,ny)=>ny>.55?c:Y<.5?dk:Y>.62&&Y<.72?cr:c);
  if(o.open){P(box(1.4,.10,1.9),dk,{p:[0,1.0,-.42]});for(const[a,h]of[[-.02,.62],[-1.18,.56]])P(slab([[-.12,.0],[-.2,h],[-.04,h+.05],[.14,.1]],1.36,.07),'#e8d8b8',{p:[0,.88,a]});P(box(1.5,.44,.06),'#8fb0c0',{p:[0,1.2,.78],r:[-.45,0,0]});P(box(1.62,.07,.08),cr,{p:[0,1.41,.68]})}
  else{P(slab([[-1.35,.95],[-1.0,1.5],[.3,1.5],[.86,.95]],1.5,.08),gl);P(slab([[-1.12,1.46],[-.98,1.60],[.24,1.60],[.42,1.46]],1.62,.07),c);for(const s of[1,-1]){P(box(.07,.62,.1),c,{p:[s*.77,1.22,-.34]});P(box(.07,.66,.09),c,{p:[s*.76,1.22,.6],r:[-.8,0,0]})}}
  for(const s of[1,-1]){for(const w of[1.35,-1.4]){P(cyl(.37,.37,.24,9),'#2c2634',{p:[s*.86,(o.nose&&w>0?.42:.3),w],r:[0,0,PI/2]});P(cyl(.18,.18,.27,7),cr,{p:[s*.87,(o.nose&&w>0?.42:.3),w],r:[0,0,PI/2]})}
   P(slab([[-2.5,1.08],[-2.62,1.38],[-1.7,1.03]],.12,.03),dk,{p:[s*.84,0,0]});P(cyl(.10,.12,.2,6),'#e0483c',{p:[s*.72,.98,-2.46],r:[PI/2,0,0]});
   if(!(o.lamp&&s>0))P(cyl(.21,.23,.2,9),o.lamp?'#1c1826':two('#e8e4d0','#cfcabc'),{p:[s*.62,.78,2.2],r:[PI/2,0,0]})}
  P(box(1.96,.17,.2),cr,{p:[0,.42,2.3]});P(box(1.96,.17,.2),cr,{p:[0,.44,-2.5],r:[0,0,o.bent||0]});P(box(.8,.2,.08),dk,{p:[0,.68,2.24]});
  for(const[a,b,h]of o.moss||[]){P(ball(.34,1),'#7a5ab0',{p:[a,h-.10,b],s:[1.3,.5,1.2]});P(cyl(.05,.07,.3,5),'#efe2ff',{p:[a+.06,h+.12,b]});P.glow(cone(.2,.18,8),'#7ff0e0',{p:[a+.06,h+.32,b]});P.glow(cone(.12,.12,7),'#b8a0ff',{p:[a-.2,h+.12,b+.14]})}
  const cs=cos(yaw),sn=sin(yaw),lo=y-1;K.solid({x,z,w:1.95,d:4.7,yaw,y0:lo,y1:y+1.02+(o.up||0)});if(!o.open)K.solid({x:x-sn*.36,z:z-cs*.36,w:1.6,d:1.7,yaw,y0:lo,y1:y+1.6+(o.up||0)});
  return{x,z,y,yaw,at:(a,b,h)=>new THREE.Vector3(b,h,a).applyMatrix4(P.T)}}
 const pink='#e08a94',teal='#58a8a0',must='#e0b048',cream='#e8dcc0',plum='#8a5a90',blue='#6a8cc0';
 const L=car(LU-2.32,-.62,0,'#d8683c','#8a3a2c',{lamp:1,nose:.03,up:-.09,moss:[[-.5,-1.9,1.05]]});
 /* the lamp that still works has a housing too, right behind the round light */{const[x,z]=at(LU-.08,0);put(x,lampY,z,YW)(cyl(.27,.2,.34,12),two('#e8e4d0','#cfcabc'),{r:[PI/2,0,0]})}
 const cars=[car(-6.4,4.1,-.10,teal,'#2f6a6c',{bent:.1}),car(-6.0,-4.4,.12,pink,'#94485c',{open:1}),car(1.0,5.6,-.14,must,'#94682c',{open:1,roll:.03}),car(.4,-5.8,.15,cream,'#94806a',{moss:[[.35,1.5,.98]]}),car(6.7,8.2,-.26,plum,'#4c2c5c',{nose:.05}),car(6.2,-7.9,.22,blue,'#38507c',{open:1,bent:-.12})];
 /* the speakers on their little posts, one lying down */
 for(const[u,v,r]of[[-6.2,2.5,.05],[-6.4,-2.9,-.08],[-1.9,6.9,0],[-2.4,-7.0,.1],[3.4,-8.9,-.05]]){const[x,z]=at(u,v),P=put(x,H(x,z),z,YW,0,r);P(cyl(.05,.07,1.3,5),'#6a5668',{p:[0,.6,0]});P(box(.3,.36,.2),two('#c8c4d0','#9a96aa'),{p:[0,1.3,0]});P(box(.2,.22,.04),'#3a3448',{p:[0,1.3,-.11]});K.solid({x,z,r:.12})}
 /* the wall's frame: it leans on what was left over */
 {const[x,z]=at(SU+.32,0),P=put(x,wallY,z,YW),wd='#7a5a48',w2='#94705a';P(box(WW+.7,.4,.5),w2,{p:[0,WH+.1,0],r:[0,0,.006]});P(box(WW+.5,.34,.46),wd,{p:[0,-.12,0]});for(const s of[1,-1]){P(box(.42,WH+.5,.5),two(w2,wd),{p:[s*(WW/2+.14),WH/2,0]});P(cone(.34,.5,6),'#b8885c',{p:[s*(WW/2+.14),WH+.55,0]})}P(box(WW,WH,.2),'#4a3a50',{p:[0,WH/2,.12]});
  for(const a of[-7.4,-2.6,2.6,7.4]){const[px,pz]=at(SU+.62,a),g=H(px,pz)-wallY-.5;P(cyl(.2,.27,WH-g+.2,6),wd,{p:[a,(WH+g)/2,.42]});const[bx,bz]=at(SU+4.2,a),h=H(bx,bz)-wallY-.3,l=hypot(WH*.74-h,3.6);P(cyl(.15,.18,l,5),w2,{p:[a,(WH*.74+h)/2,2.4],r:[-Math.atan2(3.6,WH*.74-h),0,0]});K.solid({x:bx,z:bz,r:.3})}
  for(const y of[2.4,5.4])P(box(WW,.24,.16),w2,{p:[0,y,.58]});
  /* ivy with ideas of its own */
  for(let i=0;i<13;i++){const s=i<8?-1:1,k=i<8?i:i-8;P(ball(.5-.03*k,1),two('#7c5ac0','#50388c'),{p:[s*(WW/2+.12-(k%3)*.2),.1+k*.62,-.26],s:[1,.8,.5],r:[0,0,i]})}
  K.solid({x,z,w:WW+.7,d:.8,yaw:YW,y0:wallY-3,y1:wallY+WH})}
 /* the board by the road: read it from both sides */
 {const bx=125.1,bz=-292.6,g=H(bx,bz),ya=1.396+PI,P=put(bx,g,bz,ya,0,.03),pl='#7a3a5c';for(const s of[1,-1])P(cyl(.09,.12,3.4,6),'#6a4a3c',{p:[s*1.25,1.3,0]});P(box(3.7,1.86,.34),pl,{p:[0,2.72,0]});P.glow(box(3.36,1.52,.4),'#ffe9b0',{p:[0,2.72,0]});
  /* an arrow on top, down the hill */
  P(box(2.3,.26,.3),'#e8a03c',{p:[-.1,3.98,0],r:[0,0,-.12]});P(new THREE.ConeGeometry(.42,.7,3),'#e8a03c',{p:[1.34,3.80,0],r:[0,0,-PI/2-.12],s:[1,1,.5]});for(let i=0;i<5;i++)for(const s of[1,-1])P.glow(ball(.09,0),i%2?'#ffd060':'#fff4c8',{p:[-1+i*.46,4.09-i*.055,s*.18]});
  const F={T:[[0,1,1,1],[.5,0,.5,1]],O:[[0,0,0,1],[1,0,1,1],[0,0,1,0],[0,1,1,1]],N:[[0,0,0,1],[1,0,1,1],[0,1,1,0]],I:[[.5,0,.5,1]],G:[[0,0,0,1],[0,0,1,0],[0,1,1,1],[1,0,1,.5],[.5,.5,1,.5]],H:[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]],Y:[[0,1,.5,.5],[1,1,.5,.5],[.5,0,.5,.55]],U:[[0,0,0,1],[1,0,1,1],[0,0,1,0]],':':[[.5,.18,.5,.26],[.5,.70,.5,.78]]};
  const word=(s,y,h,w,gap,c,t)=>{for(const f of[1,-1]){let x=-(s.length*(w+gap)-gap)/2;for(const ch of s){for(const[a,b,p,q]of F[ch]||[]){const dx=(p-a)*w,dy=(q-b)*h,l=hypot(dx,dy)+t;P(box(t,l,.05),c,{p:[f*(x+(a+p)/2*w),y+(b+q)/2*h,f*.22],r:[0,0,-Math.atan2(f*dx,dy)]})}x+=w+gap}}};
  word('TONIGHT:',3.05,.3,.24,.12,pl,.065);word('YOU',2.12,.68,.58,.26,'#d8402c',.15);for(const s of[1,-1])K.solid({x:bx+cos(ya)*1.25*s,z:bz-sin(ya)*1.25*s,r:.22})}
 /* somewhere to sit by the lamp, and what people leave behind */
 const crate=at(LU+.55,1.12),cy=H(crate[0],crate[1]);{const P=put(crate[0],cy,crate[1],YW-.2);for(const y of[.09,.27,.43])P(box(.66,.13,.62),y>.2&&y<.3?'#c88a48':'#b07838',{p:[0,y,0]});for(const s of[1,-1])for(const t of[1,-1])P(box(.08,.52,.08),'#7a5030',{p:[s*.32,.26,t*.3]});P(box(.7,.05,.66),'#d8a058',{p:[0,.51,0]})}
 {const r=(i,k)=>{const q=sin(i*12.98+k*78.2)*4375.5;return q-Math.floor(q)};for(let i=0;i<34;i++){const u=-8+r(i,1)*16,v=(half(u)+.4+r(i,2)*3)*(i%2?1:-1),[x,z]=at(u,v),y=H(x,z);if(i<27)M.rock(ball(.055+.03*r(i,3),0),i%5?'#fff0c8':'#ffd878',{p:[x,y+.04,z],r:[i,i,0]});else M.rock(cyl(.16,.11,.34,7),i%2?'#e85a4c':'#fff0e0',{p:[x,y+.1,z],r:[1.45,i*2,0]})}}
 M.done();
 /* ---- the wall, the light ---- */
 const shadow=createShadow(G,{D,W:WW,H:WH,feet:FEET}),U=shadow.U,wall=new THREE.Mesh(new THREE.PlaneGeometry(WW,WH),wallMat(U));{const[x,z]=at(SU,0);wall.position.set(x,wallY+WH/2,z);wall.rotation.y=YW+PI;wall.updateMatrix();wall.matrixAutoUpdate=false;G.scene.add(wall)}
 const BU={uOn:U.uOn,uT:U.uT,uN:{value:0},uS:{value:[0,1,2,3].map(()=>new THREE.Vector3(0,99,0))}},[lx,lz]=at(LU+.06,0);
 const beam=(()=>{const pos=[],k=[],idx=[],n=22,rows=8,P=(u,v,y,a,b,c,d)=>{const[x,z]=at(u,v);pos.push(x,y,z);k.push(a,b,c,d)};
  /* kind 0 the shaft (how far, side normal v y) · 1 the pool on the grass (metres out, slope) · 2 the lamp's glass */
  for(let i=0;i<=rows;i++){const t=i/rows,w=.2+(WW/2-.4)*t,cyy=lampY+(wallY+WH*.5-lampY)*t,h=.2+(WH/2-.4)*t;for(let j=0;j<=n;j++){const a=j/n*2*PI,c=cos(a),s=sin(a),e=.62,q=x=>Math.sign(x)*Math.pow(abs(x),e);P(LU+.06+(D-.5)*t,q(c)*w,cyy+q(s)*h,0,t,c,s)}}
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;idx.push(a,b,a+1,a+1,b,b+1)}
  const o=pos.length/3,A=26,B=18;for(let i=0;i<=A;i++){const d=.35+(D-.6)*Math.pow(i/A,1.25);for(let j=0;j<=B;j++){const s=(j/B*2-1)*.46,[x,z]=at(LU+d,s*d);P(LU+d,s*d,H(x,z)+.07+.004*d,1,d,s,0)}}for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=o+i*(B+1)+j,b=a+B+1;idx.push(a,b,a+1,a+1,b,b+1)}
  const l=pos.length/3;P(LU+.1,0,lampY,2,0,0,0);for(let j=0;j<=14;j++){const a=j/14*2*PI;P(LU+.1,cos(a)*.25,lampY+sin(a)*.25,2,1,0,0);if(j)idx.push(l,l+j,l+j+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('k',new THREE.Float32BufferAttribute(k,4));g.setIndex(idx);
  const m=new THREE.ShaderMaterial({uniforms:BU,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
   vertexShader:`attribute vec4 k;varying vec4 q;varying vec3 w;void main(){q=k;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec4 q;varying vec3 w;uniform float uOn,uT,uN;uniform vec3 uS[4];void main(){vec3 e=cameraPosition-w;float d=length(e),a=0.;e/=d;vec3 c=vec3(1.,.70,.26);
    if(q.x<.5){vec3 n=normalize(vec3(${C.toFixed(4)}*q.z,q.w,${(-S).toFixed(4)}*q.z));float f=abs(dot(n,e));a=f*f*(1.-q.y)*(1.-q.y*.6)*.20*(.45+.55*uN);a*=.86+.14*sin(q.y*30.-uT*.8+q.z*5.)*sin(q.w*7.+uT*.5);a*=smoothstep(1.,6.,d);}
    else if(q.x<1.5){float s=abs(q.z)/${(WW/2/D).toFixed(4)};a=(1.-smoothstep(.62,1.16,s))*smoothstep(.35,1.4,q.y)*(1.-smoothstep(14.,22.6,q.y))*(1.25/(1.+q.y*.13))*(.32+.42*uN);for(int i=0;i<4;i++){vec3 o=uS[i];if(q.y>o.y)a*=1.-.90*(1.-smoothstep(o.z*.75,o.z*1.15,abs(q.z-o.x)));}}
    else{a=3.2-1.6*q.y;c=vec3(1.,.90,.66);}
    a*=uOn*(1.-smoothstep(110.,190.,d));gl_FragColor=vec4(c*a,1.);
    #include <colorspace_fragment>
    }`});const b=new THREE.Mesh(g,m);b.frustumCulled=true;b.matrixAutoUpdate=false;b.renderOrder=12;G.scene.add(b);return b})();
 /* a moth: nobody has to explain the light to you once it has flown past the lamp */
 const small=(ps,cast)=>{const m=new THREE.Mesh(mergeGeometries(ps,false),new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide}));m.castShadow=!!cast;G.scene.add(m);return m};
 const wing=(s,a,b,c)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.01,s*a,b,0,s*a*.8,b-c,0,0,0,-.01,s*a*.8,b-c,0,0,-c*.7,0],3));g.computeVertexNormals();return part(g,'#f0dcb8')};
 const moth=small([wing(1,.10,.075,.08),wing(-1,.10,.075,.08),wing(1,.07,-.01,.07),wing(-1,.07,-.01,.07),part(cyl(.012,.008,.13,5),'#6a4c38'),part(cyl(.002,.003,.06,3),'#6a4c38',{p:[.02,.085,0],r:[0,0,-.5]}),part(cyl(.002,.003,.06,3),'#6a4c38',{p:[-.02,.085,0],r:[0,0,.5]})]);moth.rotation.order='YXZ';
 const cup=small([part(cyl(.13,.09,.27,9),(x,y,z)=>abs(Math.atan2(x,z))%.8<.4?'#f05a48':'#fff4e4'),part(cyl(.135,.135,.03,9),'#fff4e4',{p:[0,.14,0]}),part(cyl(.012,.012,.2,4),'#58b8e8',{p:[.03,.22,0],r:[0,0,-.25]})],1);
 const near=new THREE.Group();near.add(moth,cup);G.scene.add(near);K.far(M,{see:200,sink:3,also:[wall,beam]});
 K.clear([[0,0,9.5],[-9,0,9],[9,0,9.5],[0,8,8],[0,-8,8],[11,7,6],[11,-7,6],[-14,0,5],[18,9,7],[18,-4,6],[23,12,6]].map(([u,v,r])=>[...at(u,v),r]).concat([[125,-292,3.4]]));K.quiet(X,Z,24);
 return play({G,W,K,H,shadow,U,BU,L,cars,moth,cup,near,crate:[crate[0],crate[1],cy],lampY,lampG,own:[...M.meshes,wall,beam,moth,cup],lamp:new THREE.Vector3(lx,lampY,lz),wallY,wall})};
/* a finger: two circles and what is between them, in the wall's metres */
const finger=(x1,y1,a,x2,y2,b)=>{const P=[],n=9,t=Math.atan2(y2-y1,x2-x1),q=[];for(let i=0;i<=n;i++){const w=t+PI/2+i/n*PI;q.push([x1+cos(w)*a,y1+sin(w)*a])}for(let i=0;i<=n;i++){const w=t-PI/2+i/n*PI;q.push([x2+cos(w)*b,y2+sin(w)*b])}for(let i=1;i<q.length-1;i++)P.push(...q[0],0,...q[i],0,...q[i+1],0);return P};
const hand=(L,x=0,y=0)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L.flat(),3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial());m.position.set(x,y,0);m.frustumCulled=false;return m};
function hands(extra){const G=()=>{const g=new THREE.Group();extra.add(g);return g},dog=G(),bird=G(),bun=G(),jaw=hand([finger(.2,0,.66,-2.9,-.35,.40)],.7,3.25);
 dog.add(hand([finger(4.6,-1.6,1.05,2.3,3.1,.95),finger(2.0,3.9,1.35,.8,4.3,1.2),finger(.6,4.35,.64,-3.2,4.05,.42),finger(.7,5.0,.62,-2.6,4.85,.44),finger(1.5,4.9,.5,2.5,7.0,.30),finger(.9,5.0,.45,1.0,6.7,.28)]),jaw);
 const wings=[1,-1].map(s=>{const w=hand([finger(0,0,.72,s*1.9,.35,.78),...[0,1,2,3].map(i=>finger(s*(1.9-.1*i),.75-.42*i,.40,s*(4.7-.35*i),2.1-1.0*i,.22))],0,4.7);bird.add(w);return w});bird.add(hand([finger(1.5,-3.5,.85,.35,4.5,.6),finger(-1.5,-3.5,.85,-.35,4.5,.6),finger(.2,4.8,.42,-.45,6.3,.32),finger(-.2,4.8,.42,.4,6.1,.30)]));
 const ears=[hand([finger(0,0,.50,0,3.0,.36)],.62,4.6),hand([finger(0,0,.50,0,3.2,.37)],-.38,4.7)];bun.add(hand([finger(1.6,-1.6,1.15,.5,2.9,1.0),finger(.35,3.7,1.3,-.35,3.8,1.25),finger(-.6,4.3,.62,-1.35,3.9,.55),finger(-.8,3.1,.55,-1.75,2.9,.42),finger(.9,4.5,.5,1.2,4.2,.5)]),...ears);
 const all=[dog,bird,bun];bun.scale.setScalar(.86);bird.scale.set(1.12,.92,1);dog.scale.setScalar(1.08);let k=0,t=0,sw=0;return{get k(){return k},set(n){k=n;t=0},update(dt){t+=dt;for(let i=0;i<3;i++)all[i].visible=i===min(k,2);const pop=1-Math.pow(1-min(1,t/.28),3);if(k<3){all[k].position.y=(pop-1)*7;all[k].position.x=sin(t*1.3)*.35}
   if(k===0){const b=t%1.5;jaw.rotation.z=.05+(b>.35&&b<.55||b>.72&&b<.95?.42:0)}
   if(k===1){const f=sin(t*7.5);bird.position.y+=-1.1+.40*f+min(.9,t*.4);wings[0].rotation.z=.12+.42*f;wings[1].rotation.z=-.12-.42*f}
   if(k===2){ears[0].rotation.z=-.20+.10*sin(t*3.1)+(t%2.3<.2?.25:0);ears[1].rotation.z=.16+.08*sin(t*3.1+1);ears[0].scale.y=ears[1].scale.y=1;ears[1].position.x=-.38}
   if(k===3){/* one ear goes home */const a=max(0,min(1,(t-.35)/.35)),e=a*a*(3-2*a);ears[0].scale.y=1-.92*e;ears[1].rotation.z=.16*(1-e);ears[1].scale.y=1+.22*e;ears[1].position.x=-.38+.48*e;bun.position.y=max(0,sin(max(0,t-.7)*9))*.35*(t<1.8?1:0)}}}}
/* the poses: name, seen from the side, rude. The rest is what the wall needs besides him */
const POSE=[['stretch',0,0],['guitar',0,0],['dog',1,1],['engine',1,2],['pee',1,3],['dab',1,0]];
function play(o){const{G,W,K,H,shadow,U,BU,cars,moth,cup,near,crate,lampG,lamp,lampY,wallY}=o,V=()=>new THREE.Vector3(),v0=V(),v1=V(),roots=[],tails=[],puffs=[],world=new THREE.Group(),fan=hands(shadow.extra),[fx0,fz0]=at(LU,0);
 let on=true,flick=0,acc=0,t=0,inT=0,outT=9,still=0,snapT=0,pose=null,poseN=0,cheerT=0,duck=0,horn=0,horns=[],bk=1,big=0,eye=lampG,lg=null,wg=null,sprouts=null,seat=null,lx=0,lz=0,dog=null,cat=null,cu={s:0,t:4},hz=null,looked=0,wasAir=false;
 for(let i=0;i<3;i++){const g=cone(.24,2.2,9);g.rotateX(-PI/2);g.translate(0,0,-1.05);const m=new THREE.Mesh(g);m.visible=false;m.rotation.order='YXZ';world.add(m);tails.push({m,id:-1,p:V()})}for(let i=0;i<6;i++){const m=new THREE.Mesh(ball(.13,1));m.visible=false;world.add(m);puffs.push({m,t:9})}
 const P=()=>G.player,body=()=>P().bonded&&P().bondModel?P().bondModel:P().model,tall=()=>P().bonded?P().bodyHeight||1.2:1.72;
 const inside=(p,m=0)=>{const[u,v]=uv(p.x,p.z);return u>LU+.55&&u<SU-1.2&&abs(v)<half(u)*.98+m};
 const lit=()=>on&&flick<=0,snd=(n,a,q)=>K.snd(n,a,q);
 const light=k=>{U.uOn.value=k;if(lg)lg.set({k:1.1*k});if(wg)wg.set({k:.75*k})};
 function toggle(){on=!on;flick=on?.7:0;snd(on?'tick':'zap',lamp,{vol:.5});if(!on){light(0);stopPose();K.fx('burst','spark',lamp,{n:9,size:.7});setTimeout0(.5,()=>{for(const w of hares.live)w.model.play('tilt');snd('mumble',cars[2],{vol:.5})})}else setTimeout0(.9,()=>cheer(1))}
 /* things that happen a little later, on game time */
 const later=[];function setTimeout0(s,f){later.push([s,f])}
 function kick(){const p=P();p.yaw=Math.atan2(cars0.x-p.pos.x,cars0.z-p.pos.z);p.model.play('kickit');setTimeout0(.40,()=>{snd('clang',[cars0.x,cars0.z],{vol:.7});K.fx('burst','dust',V().copy(p.pos).setY(p.pos.y+.6),{n:7});toggle()})}
 const cars0=o.L;K.use({pos:()=>v0.copy(cars0.at(-.6,-1.35,0)),r:2.1,label:'KICK IT',fn:kick});
 /* ---- those who watch ---- */
 const seats=[2,5,1].map(i=>{const c=cars[i],q=c.at(i===1?-.34:-.36,i===1?.05:0,.84);return[q.x,q.z,q.y]});
 const hares=K.guest({id:'hares',sp:'VOLTHARE',lv:[14,16],at:seats,yaw:i=>{const[x,z]=seats[i],[a,b]=at(SU,0);return Math.atan2(a-x,b-z)},stays:1,act:(w,dt,i)=>{w.post.y=seats[i][2]-(duck>0?1.16:0)}});
 const roof=cars[3].at(-.42,.22,1.60),cat1=K.guest({id:'cat',sp:'SOURPUFF',lv:[14,15],at:[[roof.x,roof.z,roof.y]],yaw:YW-.5,stays:1});
 const cupAt=cars[3].at(.10,.34,1.74);
 const WAIT=at(-3.0,9.4),STAGE=at(-3.0,.5),SIDE=YW-PI/2,horse=K.guest({id:'horse',sp:'NEIGHSAYER',lv:[14,18],at:[WAIT],yaw:SIDE,hour:[21,5],stays:1,born(w){let q=null;w.show={s:0,t:0,stay:null};Object.defineProperty(w.model,'stay',{configurable:true,get:()=>w.show.stay||q,set:a=>{q=a}})}});
 const calm=w=>!w.gone&&(w.state==='roam'||w.state==='sleep');
 function cheer(k=1){if(cheerT>0&&k<2)return;cheerT=2.2;for(const w of hares.live)if(calm(w)&&duck<=0)setTimeout0(Math.random()*.35,()=>{if(!w.gone)w.model.play('happy')});snd('giggle',cars[2],{vol:.55,rate:1.5});if(k>1)snd('sprout_happy',cars[5],{vol:.5});K.fx('burst','star',V().copy(cars[2].at(0,0,2.1)),{n:4*k,size:.7})}
 function honk(n){horns=[];for(let i=0;i<n;i++)horns.push([i*.24+Math.random()*.1,cars[[2,5,3,0,4,1][i%6]],.78+(i*.37%1)*.55])}
 function hide(s){if(duck<=0){for(const w of hares.live)if(calm(w))w.model.play('notice');snd('notice',cars[2],{vol:.6});for(const i of[2,5,1])K.fx('burst','leaf',cars[i].at(-.3,0,1.3),{n:5,color:'#fff0c8',size:.6})}duck=max(duck,s)}
 function push(){if(cu.s===0&&cat1.live.length&&calm(cat1.live[0])){cu.s=1;cu.t=0;const w=cat1.live[0];w.model.lookAt&&w.model.lookAt(P().pos);w.model.play('paw')}}
 /* ---- poses ---- */
 function stopPose(){if(!pose)return;pose=null;const m=P().model;m.play(null);if(dog)dog.visible=false}
 function strike(){const p=P(),q=POSE[poseN++%POSE.length],[,v]=uv(p.pos.x,p.pos.z);p.model.play(null);p.vel.set(0,0,0);p.sneaking=false;pose={q,t:0,x:p.pos.x,z:p.pos.z,done:0,s:v>0?-1:1};p.yaw=q[1]?YW+pose.s*PI/2:YW+PI;if(q[0]==='dog'&&!dog){dog=new THREE.Mesh(mergeGeometries([part(new THREE.CapsuleGeometry(.075,.62,4,9),'#d8583c',{r:[PI/2,0,0],p:[0,.012,.05]}),part(new THREE.CapsuleGeometry(.10,.40,3,9),'#f0b860',{r:[PI/2,0,0],p:[0,-.045,.02],s:[1.05,.72,1]}),...[0,1,2,3,4].map(i=>part(ball(.026,0),'#ffd838',{p:[i%2?.022:-.022,.085,-.16+i*.10],s:[1.2,.6,1.5]}))],false),new THREE.MeshToonMaterial({vertexColors:true}));dog.castShadow=true}
  if(dog)dog.visible=false;if(q[0]==='dog'){p.model.root.add(dog);dog.position.set(0,.66,.42);dog.rotation.set(-.38,0,0);p.model.play('soak');dog.visible=true}else p.model.play(q[0]);snd('ui_ok',null,{vol:.25})}
 function posing(dt){const p=P(),I=G.input,q=pose.q;pose.t+=dt;if(p.frozen||p.bonded||p.dead||p.dodging||!p.grounded||p.aim.active||hypot(p.pos.x-pose.x,p.pos.z-pose.z)>.35||abs(I.move.x)+abs(I.move.y)>.25||!lit()){const m=p.model;if(p.dodging||!p.grounded||p.dead){pose=null;if(dog)dog.visible=false}else stopPose();return}
  p.yaw=q[1]?YW+pose.s*PI/2:YW+PI;if(q[0]==='dog'){dog.rotation.x=-.38-.10*max(0,sin(pose.t*7))*(pose.t>.7?1:0)}
  if(!pose.done&&pose.t>.75){pose.done=1;still=.6;if(q[2])honk(1+q[2]);else cheer(2);if(q[2]>1)push();if(q[0]==='engine')toot()}
  if(q[0]==='engine'&&pose.t>3.4&&pose.done<2){pose.done=2;toot()}
  if((q[0]==='stretch'&&pose.t>2.7)||(q[0]==='dab'&&pose.t>3.1))stopPose()}
 function toot(){const p=P();snd('burp',p.pos,{vol:.9,rate:.62});for(const w of hares.live)if(calm(w))setTimeout0(.5,()=>!w.gone&&w.model.play('hurt'));for(let i=0;i<6;i++)puffs[i].t=-i*.13;v1.set(p.pos.x-sin(p.yaw)*.45,p.pos.y+.75,p.pos.z-cos(p.yaw)*.45);K.fx('burst','puff',v1,{n:9,color:'#b8d878',size:.9});puffs.o=v1.clone();puffs.y=p.yaw+PI}
 K.use({pos:()=>P().pos,r:2,pri:-1.1,label:'POSE',when:()=>lit()&&!P().bonded&&inside(P().pos,.2)&&P().grounded&&K.d<26,fn:strike});
 /* ---- hands ---- */
 const camHands=t=>{const a=at(LU-(t?5.2:4.4),t?1.2:2.3),b=at(SU,0),f=t?.40:.30,g=H(a[0],a[1]);return{pos:new THREE.Vector3(a[0],max(g+3.4,lampG+(t?4.3:3.3)),a[1]),look:new THREE.Vector3(a[0]+(b[0]-a[0])*f,lampG+(t?2.9:2.6),a[1]+(b[1]-a[1])*f),fov:t?72:50}};
 const nextHand=n=>{fan.set(n);still=0;snd('dodge',lamp,{vol:.25});if(n===0)setTimeout0(.38,()=>{snd('bark',lamp,{vol:.7});hide(1.6)});if(n===1)setTimeout0(.3,()=>{snd('flap',lamp,{vol:.6});cheer(1)});if(n===2)setTimeout0(.4,()=>{cheer(2);for(const w of hares.live)K.fx('burst','heart',V().copy(w.pos).setY(w.pos.y+1.5),{n:4})});if(n===3)setTimeout0(.75,()=>{honk(6);push()})};
 seat=K.sit({at:[crate[0],crate[1],crate[2]],yaw:YW-PI/2,h:.53,label:'HANDS',r:1.9,cam:camHands,when:()=>lit()&&K.d<30,out:()=>at(LU+1.4,1.9),on(){stopPose();shadow.extra.visible=true;nextHand(0);P().model.play('knead')},off(){shadow.extra.visible=false}});
 K.ready(()=>{lg=G.sky.addGlow(lamp.clone(),{color:'#ffdc98',r:5.5,k:1.1,flicker:.03});const w=at(SU+1.3,0);/* behind the wall, so its halo does not wash the shadow out */wg=G.sky.addGlow(new THREE.Vector3(w[0],wallY+2.6,w[1]),{color:'#ffe9c0',r:12,k:.75,flicker:.03,halo:0});G.sprouts.mark({pos:lamp.clone(),r:.5,quiet:()=>true,when:()=>K.d<40&&!K.busy(),hit(){toggle();return'back'}});
  G.interact.add({pos:()=>P().pos,r:2,label:()=>fan.k===2?'AGAIN':'ANOTHER',when:()=>seat.on&&seat.t>.6&&!K.busy(),fn:()=>nextHand((fan.k+1)%4)});G.on('throw',()=>{if(lit()&&K.d<24&&inside(P().pos))cheer(1)})});
 K.fresh(()=>{shadow.drop();bk=shadow.show(K.mem().pose||'')?1:0;U.uBk.value=bk;pose=null;on=true;flick=0;light(1);duck=0;horns=[];later.length=0;inT=0;outT=9;poseN=0;if(dog)dog.visible=false;shadow.extra.visible=false;cu.s=0;cu.t=0});
 /* ---- the horse: every night, two seconds ---- */
 function stage(dt){for(const w of horse.live){const s=w.show;if(!calm(w)){s.s=0;s.t=0;s.stay=null;continue}s.t+=dt;const go=(q,n)=>{w.post.x=q[0];w.post.z=q[1];w.act='post';w.t=0;s.s=n;s.t=0},D0=hypot(w.pos.x-w.post.x,w.pos.z-w.post.z);
   if(s.s===0){if(s.t>4&&K.d<27&&lit()&&!pose&&!(seat&&seat.on)&&!K.busy()&&!inside(P().pos))go(STAGE,1)}
   else if(s.s===1){w.post.yaw=SIDE;/* the light is taken: it does not push in */if(!lit()||inT>0){go(WAIT,4);continue}if(D0<.95){s.s=2;s.t=0}else if(s.t>14)go(WAIT,0)}
   else if(s.s===2){if(inT>.4){s.stay=null;s.told=0;go(WAIT,4);continue}w.act='post';w.t=1;w.yawTo=SIDE;w.yaw+=angDiff(w.yaw,SIDE)*min(1,dt*7);w.speed*=.8;const f=HEAD;/* from the lamp, and only from there, its head is on */const a=w.pos.x+sin(SIDE)*f[0],b=w.pos.z+cos(SIDE)*f[0],k=f[1];s.stay={x:a+(fx0-a)*k,z:b+(fz0-b)*k,yaw:SIDE};if(s.t>1.2&&!s.told){s.told=1;still=.6;cheer(2)}if(s.t>3.3){s.s=3;s.t=0;s.told=0;w.model.play('hurt');snd('cough',w.pos,{vol:.9,rate:1.25});v1.set(s.stay.x,w.pos.y+w.height*.9,s.stay.z);K.fx('burst','fire',v1,{n:14,size:.9});s.stay={x:s.stay.x+sin(SIDE)*2.6,z:s.stay.z+cos(SIDE)*2.6,yaw:SIDE+2.4};setTimeout0(.35,()=>{honk(2);cheer(2)})}}
   else if(s.s===3){w.act='post';w.t=1;w.yawTo=SIDE;if(s.t>1.6)s.stay=null;if(s.t>2.6)go(WAIT,4)}
   else if(s.s===4){if(D0<1.2||s.t>14){w.post.yaw=SIDE;if(s.t>26){s.s=0;s.t=0}}}}}
 /* ---- the cat and the cup ---- */
 function cups(dt){cu.t+=dt;if(cu.s===0){cup.visible=true;cup.position.copy(cupAt);cup.rotation.set(0,0,0);if(cu.t>17&&K.d<22)push()}else if(cu.s===1){const k=max(0,cu.t-.45);cup.position.copy(cupAt);const e=cars[3].at(.10,.34+min(.62,k*1.5),1.74-max(0,k-.33)*.3);cup.position.copy(e);if(k>.42){cu.s=2;cu.t=0;cu.vy=0;snd('slip',cup.position,{vol:.4})}}
  else if(cu.s===2){cu.vy-=12*dt;cup.position.y+=cu.vy*dt;const e=cars[3].at(.10,.98+min(.4,cu.t*.8),0);cup.position.x=e.x;cup.position.z=e.z;cup.rotation.z-=dt*8;cup.rotation.x+=dt*5;const g=H(e.x,e.z)+.10;if(cup.position.y<g){cup.position.y=g;cup.rotation.set(1.5,.6,0);cu.s=3;cu.t=0;snd('plink',cup.position,{vol:.9});K.fx('burst','water',cup.position,{n:7,color:'#ff9a70',size:.6});const w=cat1.live[0];if(w&&w.model.lookAt)w.model.lookAt(null)}}
  else if(cu.t>9){cu.s=0;cu.t=0;K.fx('burst','puff',cupAt,{n:4,size:.5})}}
 /* ---- the picture ---- */
 function snapshot(dt,p,h){const moved=hypot(p.x-lx,p.z-lz)/max(dt,1e-3);lx=p.x;lz=p.z;const[u]=uv(p.x,p.z),s=h*D/(u-LU);if(s<2.2||s>11)return;if(moved<.4||pose)still+=dt;else still=min(still,.2);if(still>.6&&(snapT-=dt)<=0){snapT=.45;shadow.snap()}}
 /* the rude ones he does alone: nobody else is in that picture */
 function gather(p,dt){roots.length=0;const b=body(),solo=pose&&pose.q[2];if(b&&b.root)roots.push(b.root);roots.push(world);if(moth.visible)roots.push(moth);for(const q of tails)q.m.visible=false;if(solo)return;const u=G.battle&&G.battle.buddy;if(u&&u.out!==false&&u.model&&u.pos&&!P().bonded&&inside(u.pos,1.2))roots.push(u.model.root);let n=0;for(const w of G.wild.list)if(n<3&&!w.gone&&w.d<40&&inside(w.pos,w.radius+.4)){n++;roots.push(w.model.root)}
  if(!sprouts||t>sprouts.t){sprouts={t:t+3,L:G.scene.children.filter(m=>m.name==='sprouts'&&m.isInstancedMesh)}}for(const m of sprouts.L){const a=m.instanceMatrix.array;for(let i=0;i<m.count;i++){v0.set(a[i*16+12],0,a[i*16+14]);if(inside(v0,.3)){roots.push(m);break}}}
  /* a sprout in the air is a comet */
  let k=0;for(const s of G.sprouts.list){if(s.state!=='fly'||k>2||!inside(s.pos,.6))continue;const q=tails[k++];if(q.id===s.id&&q.p.distanceToSquared(s.pos)>1e-4){v0.subVectors(s.pos,q.p).normalize();q.m.position.copy(s.pos);q.m.position.y+=.15;q.m.rotation.set(-Math.asin(max(-1,min(1,v0.y))),Math.atan2(v0.x,v0.z),0);const c=min(1,hypot(s.pos.x-fx0,s.pos.z-fz0)/7);q.m.scale.set(c,c,c);q.m.visible=true}q.id=s.id;q.p.copy(s.pos)}
  }
 /* his shadow on the grass ties his feet to the wall */
 function ground(){let i=0;const S0=BU.uS.value,add=(p,r)=>{if(i>3||!inside(p,.3))return;const[u,v]=uv(p.x,p.z),d=u-LU;S0[i++].set(v/d,d,r/d)};add(P().pos,.30);const b=G.battle&&G.battle.buddy;if(b&&b.pos&&b.model&&!P().bonded)add(b.pos,.35);for(const w of horse.live)add(w.pos,.6);for(const s of G.sprouts.list)add(s.pos,.13);while(i<4)S0[i++].y=99}
 return{x:X,z:Z,r:16,o,get inBeam(){return inT>0},get on(){return on},set on(v){on=v},shadow,seat,hares,horse,cat:cat1,toggle,strike,nextHand,cheer,honk,hide,push,get pose(){return pose&&pose.q[0]},get duck(){return duck},cup:cu,fan,lamp,
  update(dt,d){if(d>75){if(near.visible)near.visible=false;if(!on||pose||inT){on=true;flick=0;pose=null;inT=0;light(1)}U.uPic.value=0;return}near.visible=true;t+=dt;const p=P(),pos=p.pos,n=G.sky.night||0,dm=G.sky.dome?1:0;U.uT.value=(U.uT.value+dt)%600;BU.uN.value=max(n,dm*.45);
   const a=.36-.29*n-.10*dm*(1-n);U.uAmb.value.setRGB(a*.98,a*.94,a*1.25+.02);
   for(let i=later.length-1;i>=0;i--)if((later[i][0]-=dt)<=0){const f=later.splice(i,1)[0][1];f()}
   for(let i=horns.length-1;i>=0;i--)if((horns[i][0]-=dt)<=0){const[,c,r]=horns.splice(i,1)[0];if(!K.busy()){snd('honk',[c.x,c.z],{vol:.6,rate:r});v1.set(c.x,c.y+2.3,c.z);K.fx('number',v1,'HONK','#ffe0a0',.9)}}
   if(flick>0){flick-=dt;light(flick<=0?1:sin(flick*flick*90)>.2?.75:.05)}cheerT-=dt;duck-=dt;
   const busy=K.busy(),bt=G.battle,fight=!!(bt&&(bt.active||bt.guardian)),show=lit()&&(inside(pos,.1)||seat.on)&&!p.dead,h=tall();
   /* nobody in the seats is afraid of a shadow, only of what stands beside them */
   for(const g of[hares,cat1,horse])for(const w of g.live)if(calm(w)&&w.d>(g===horse?0:g===cat1?2:3.2)&&w.light<=w.base+.02&&!fight)w.hold=max(w.hold||0,.4);/* the horse goes off right past whoever takes its light: it is hurt, but it does not make a scene */
   if(show){if(inT<=0&&outT>1){shadow.drop();still=0}inT+=dt;outT=0;bk=max(0,bk-dt*2)}else{outT+=dt;if(inT>0&&outT>1){inT=0;if(shadow.kept){const s=shadow.burn();if(s){K.mem().pose=s;bk=0;snd('burn',[...at(SU-1,0)],{vol:.35})}}}if(inT<=0)bk=min(1,bk+dt*.8)}U.uBk.value=bk;
   if(pose)posing(dt);if(seat.on){fan.update(dt);still+=dt;if(still>.9){still=0;shadow.snap()}}
   if(show&&!seat.on){const[u,v]=uv(pos.x,pos.z),k=D/(u-LU);if(h*k>7&&abs(v*k)<7.5&&!pose&&!busy){big+=dt;if(big>.25){if(duck<=0&&big<.6)push();hide(.5)}}else big=0;snapshot(dt,pos,h);if(!busy){if(!p.grounded&&!wasAir||p.dodging)cheer(1)}}else big=0;wasAir=!p.grounded;
   /* held sideways the wall would be cut off at the head: with nobody at the stick of the camera, and the wall in front, the view tips up a little, by itself, for whoever plays and whoever watches */
   {const I=G.input,l=I.look;looked=l&&(l.x||l.y)?0:looked+dt;if(d<27&&uv(pos.x,pos.z)[0]<4&&!seat.on&&looked>(show?.6:1.2)&&!p.frozen&&!p.picture&&!p.locked&&!p.aim.active&&!fight&&abs(angDiff(p.camYaw+PI,YW))<.9){const c=G.camera,w=o.wall.position;c.getWorldDirection(v0);const top=Math.atan2(wallY+WH+.5-c.position.y,hypot(w.x-c.position.x,w.z-c.position.z)),edge=Math.asin(v0.y)+c.fov*PI/360;if(edge<top&&p.camPitch>-.02)p.camPitch-=min(.45,.05+(top-edge)*2)*dt}}
   if(!busy){stage(dt)}cups(dt);
   /* the moth: round the lamp, and out of the way when there is something better on */
   {const w=show||horse.live.some(q=>q.show.s===2||q.show.s===3)?1:0;moth.k=damp(moth.k||0,w,2,dt);const q=t*1.05,m=moth.k,[x,z]=at(LU+1.15+.45*sin(q*1.7),(.22*sin(q*1.13)+.10*sin(q*3.7))*(1-m)+m*1.5);v0.copy(moth.position);moth.position.set(x,eye+.27+.15*sin(q*2.3)+.05*sin(q*7)+m*2.2,z);moth.rotation.set(-1.15+.3*sin(q*4),YW+PI+sin(q*1.3)*.5,.5*sin(q*2.9));const f=abs(sin(t*21));moth.scale.set(.5+.8*f,1.25,1.25);moth.visible=on}
   for(let i=0;i<6;i++){const q=puffs[i];q.t+=dt;const k=q.t/1.4;q.m.visible=q.t>0&&k<1;if(q.m.visible&&puffs.o){const l=.05+k*1.15;q.m.position.set(puffs.o.x+sin(puffs.y)*l,puffs.o.y+k*.42*(i%3-.6)+(i%2)*.06,puffs.o.z+cos(puffs.y)*l);q.m.scale.setScalar(.35+(.9+.25*(i%3))*sin(min(1,k*1.1)*PI))}}
   ground();
   /* fifteen times a second, only near, only if the wall is in the picture */
   const want=d<35&&U.uOn.value>.02?1:0;if(!want)U.uPic.value=max(0,U.uPic.value-dt*3);acc+=dt;const cm=G.camera;cm.getWorldDirection(v0);const wl=o.wall.position,vx=wl.x-cm.position.x,vz=wl.z-cm.position.z,seen=v0.x*vx+v0.z*vz>-6;
   if(want&&(seen||shadow.wish)&&acc>(shadow.low?.1:.0655)){acc=0;const fl=inside(pos,2)&&p.grounded?H(pos.x,pos.z):H(...at(-4,0));eye=abs(eye-fl)>3?fl:damp(eye,fl,4,.066);shadow.place(fx0,eye,fz0,YW);gather(pos,dt);shadow.draw(roots);U.uPic.value=min(1,U.uPic.value+.25)}}}}
const HEAD=[.74,.14];
