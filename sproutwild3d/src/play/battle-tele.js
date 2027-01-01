/* What a fight looks like on the ground: danger shapes (telegraphs) that drape over the land, instanced things that fly
   (embers, rocks, petals...), and the ring of light round an arena. What is drawn here is exactly what hits: battle.js tests
   the same shape objects with inside(). */
import {THREE,part,merge,ball,cone,box,cyl,tor,MAT,GLOWMAT} from '../core/kit.js';import {PROPS_OHIO} from './battle-tele-ohio.js';
const NA=28,NR=6; /* grid of every shape */
/* shape: {kind:'circle',x,z,r,r0} ring when r0>0 | {kind:'cone',x,z,yaw,r,a} a = half angle | {kind:'line',x,z,yaw,len,w} from x,z forward, w = full width */
export function inside(s,x,z,pad=0){const dx=x-s.x,dz=z-s.z;if(s.kind==='line'){const sn=Math.sin(s.yaw),cs=Math.cos(s.yaw),f=dx*sn+dz*cs,l=dx*cs-dz*sn;return f>-pad&&f<s.len+pad&&Math.abs(l)<s.w/2+pad}
 const d=Math.hypot(dx,dz);if(d>s.r+pad)return false;if(s.r0&&d<s.r0-pad)return false;if(s.kind==='cone'){if(d<pad+.4)return true;let a=(Math.atan2(dx,dz)-s.yaw)%(Math.PI*2);if(a>Math.PI)a-=Math.PI*2;if(a<-Math.PI)a+=Math.PI*2;return Math.abs(a)<s.a+Math.asin(Math.min(1,pad/Math.max(d,.01)))}return true}
const VS=`attribute vec2 g;varying vec2 v;void main(){v=g;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;vec4 n=projectionMatrix*vec4(m.xyz*(1.-min(.45,.75/length(m.xyz))),1.);gl_Position.z=n.z/n.w*gl_Position.w;}`;
/* color 'hot': for red places. A dark plate with a dark rim that fills up white-hot. */
/* v.x runs the way the shape fills (0..1), v.y the other way. sx, sy: size in metres; cx, cy: 1 when the near end / the sides have an edge; po: polar. */
const FS=`uniform vec3 col;uniform float k,al,sx,sy,cx,cy,po,wh;varying vec2 v;void main(){
 float ex=min((1.-v.x)*sx,v.x*sx+(1.-cx)*99.),ey=min(v.y,1.-v.y)*sy*mix(1.,v.x,po)+(1.-cy)*99.,e=min(ex,ey);
 float edge=smoothstep(.27,.17,e),glow=smoothstep(1.1,0.,e)*.28,fill=step(v.x,k),front=smoothstep(.22,0.,abs(v.x-k)*sx)*step(.02,k)*step(k,.985),hot=smoothstep(.8,1.,k);
 float a=max(max(edge*.95,.24+fill*.38+glow),front*.85);vec3 c=mix(col,vec3(1.,.97,.8),clamp(edge*(.4+hot*.6)+front*.5+hot*.12,0.,1.));float rim=smoothstep(.1,.03,e);c=mix(c,vec3(.22,.02,.08),rim*.85);a=min(1.,(a+hot*fill*.16)*al);
 if(wh>.5){float r2=smoothstep(.42,.3,e);c=mix(vec3(.20,.0,.14),vec3(1.,.97,.86),max(fill*(1.-r2),(1.-smoothstep(.0,.12,abs(e-.36)))*.9));a=max(r2*.92,.42+fill*.38)*al;}
 gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
}`;
export function createTele(G){
 const pool=[],live=[],group=new THREE.Group();group.name='battle';G.scene.add(group);
 function make(){const g=new THREE.BufferGeometry(),n=(NA+1)*(NR+1);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('g',new THREE.BufferAttribute(new Float32Array(n*2),2));const ix=[];for(let i=0;i<NA;i++)for(let j=0;j<NR;j++){const a=i*(NR+1)+j,b=a+NR+1;ix.push(a,b,a+1,b,b+1,a+1)}g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{col:{value:new THREE.Color()},k:{value:0},al:{value:1},sx:{value:1},sy:{value:1},cx:{value:0},cy:{value:0},po:{value:0},wh:{value:0}}}));m.frustumCulled=false;m.renderOrder=4;m.visible=false;group.add(m);return m}
 function drape(m,s){const p=m.geometry.attributes.position,g=m.geometry.attributes.g,H=G.world.heightAt,u=m.material.uniforms;m.position.set(s.x,0,s.z);let o=0;const sn=Math.sin(s.yaw||0),cs=Math.cos(s.yaw||0);
  for(let i=0;i<=NA;i++)for(let j=0;j<=NR;j++){let x,z,gx,gy;if(s.kind==='line'){gx=i/NA;gy=j/NR;const f=gx*s.len,l=(gy-.5)*s.w;x=sn*f+cs*l;z=cs*f-sn*l}
   else{const a=s.kind==='cone'?s.yaw-s.a+2*s.a*i/NA:i/NA*Math.PI*2,r0=s.r0||0,r=r0+(s.r-r0)*j/NR;gx=j/NR;gy=i/NA;x=Math.sin(a)*r;z=Math.cos(a)*r}
   p.array[o*3]=x;p.array[o*3+1]=(s.flat!==undefined?s.flat:H(s.x+x,s.z+z))+.07;p.array[o*3+2]=z;g.array[o*2]=gx;g.array[o*2+1]=gy;o++}
  p.needsUpdate=g.needsUpdate=true;
  const L=s.kind==='line',C=s.kind==='cone';u.sx.value=L?s.len:s.r-(s.r0||0);u.sy.value=L?s.w:C?2*s.a*s.r:1;u.cx.value=L||s.r0?1:0;u.cy.value=L||C?1:0;u.po.value=C?1:0}
 const T={live,group,
  /* show(shape,seconds,{color}) returns the shape with t counting down from T; it stays in live until it runs out or cancel() */
  show(s,t,o={}){const m=pool.pop()||make();s.t=s.T=t;s.m=m;s.al=1;s.color=o.color||'#ff5a30';s.done=false;s.safe=!!o.safe;if(s.color!=='hot')m.material.uniforms.col.value.set(s.color);m.material.uniforms.wh.value=s.color==='hot'?1:0;m.material.uniforms.k.value=0;m.visible=true;drape(m,s);live.push(s);return s},
  redrape(s){if(s.m)drape(s.m,s)},
  cancel(s){if(!s||s.done)return;s.done=true;s.t=Math.min(s.t,0);s.fade=.18},
  clear(){for(const s of live){s.m.visible=false;pool.push(s.m);s.m=null;s.done=true}live.length=0},
  update(dt,slow){for(let i=live.length-1;i>=0;i--){const s=live[i],u=s.m.material.uniforms;if(!s.done){s.t-=dt*slow;if(s.t<=0){s.done=true;s.fade=.16}u.k.value=s.hold?.5:1-Math.max(0,s.t)/s.T;u.al.value=s.hold?.6:Math.min(1,.6+u.k.value*.5)}
   else{s.fade-=dt;u.al.value=Math.max(0,s.fade/.18);if(s.fade<=0){s.m.visible=false;pool.push(s.m);s.m=null;live.splice(i,1)}}}}};
 /* ---- things that fly: one instanced mesh for each kind ---- */
 const star=(r,h)=>{const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2,q=i%2?r*.45:r;i?sh.lineTo(Math.sin(a)*q,Math.cos(a)*q):sh.moveTo(Math.sin(a)*q,Math.cos(a)*q)}return new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false}).translate(0,0,-h/2)};
 const cutShard=()=>{const s=new THREE.Shape();s.moveTo(-.1,-.34);s.lineTo(.2,-.16);s.lineTo(.12,.38);s.lineTo(-.2,.12);return new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}).translate(0,0,-.025)};
 const spike=(h,r,c1,c2)=>part(cone(r,h,5),(x,y)=>y>h*.1?c2:c1,{p:[0,h/2,0]});
 const K={
  ember:{n:24,glow:1,g:()=>[part(ball(.26,1),'#ffd24a'),part(ball(.2,1),'#ff7a20',{p:[0,.02,-.28]}),part(ball(.12,1),'#e84818',{p:[0,.05,-.52]})]},
  fire:{n:10,glow:1,g:()=>[part(ball(.62,1),(x,y,z)=>y>.1?'#ffd048':'#ff7a20'),part(cone(.3,.7,6),'#ff5a18',{p:[0,.7,0]}),part(cone(.22,.5,6),'#ff9a30',{p:[.4,.5,.1],r:[0,0,-.5]}),part(cone(.22,.5,6),'#ff9a30',{p:[-.4,.5,-.1],r:[0,0,.5]})]},
  rock:{n:40,g:()=>[part(new THREE.DodecahedronGeometry(.42,0),(x,y,z,nx,ny)=>ny>.3?'#c8d0dc':'#8a94a6'),part(new THREE.DodecahedronGeometry(.2,0),'#6e7889',{p:[.28,.16,.1]})]},
  bubble:{n:16,glow:1,g:()=>[part(ball(.34,2),(x,y,z,nx,ny)=>ny>.5?'#e8f8ff':nx>.4?'#90d0ff':'#58b0f8'),part(ball(.09,1),'#ffffff',{p:[.13,.2,.18]})]},
  spark:{n:24,glow:1,g:()=>[part(new THREE.OctahedronGeometry(.3,0),'#fff48a',{s:[.45,1.3,.45]}),part(new THREE.OctahedronGeometry(.3,0),'#ffe030',{s:[1.3,.45,.45]})]},
  leaf:{n:70,g:()=>[part(cone(.18,.62,4),(x,y)=>y>0?'#a0e888':'#58c048',{s:[1,1,.3]})]},
  petal:{n:96,glow:1,g:()=>[part(ball(.24,1),(x,y,z)=>z>0?'#ffc0e8':'#ff70c0',{s:[.9,.35,1.5]})]},
  star:{n:24,glow:1,g:()=>[part(star(.45,.16),'#ffe45a')]},
  thorn:{n:90,g:()=>[spike(1.5,.24,'#3a7d2e','#b8e070'),part(cone(.13,.8,5),'#58a040',{p:[.24,.32,.05],r:[0,0,-.45]}),part(cone(.13,.7,5),'#58a040',{p:[-.2,.28,-.1],r:[.2,0,.5]})]},
  pillar:{n:48,g:()=>[part(box(1.5,3,1.5),(x,y,z,nx,ny)=>ny>.5?'#dde2ec':y>.6?'#b4bccb':'#8c94a6',{p:[0,1.5,0]}),part(box(1.85,.5,1.85),'#c8ced9',{p:[0,3,0]}),part(box(.5,.5,.5),'#c8ced9',{p:[.65,3.4,.65]}),part(box(.5,.5,.5),'#c8ced9',{p:[-.65,3.4,.65]}),part(box(.5,.5,.5),'#c8ced9',{p:[.65,3.4,-.65]}),part(box(.5,.5,.5),'#c8ced9',{p:[-.65,3.4,-.65]})]},
  spire:{n:40,g:()=>[part(cone(.55,2,5),(x,y)=>y>.2?'#c8d0dc':'#7c8698',{p:[0,1,0]}),part(cone(.35,1.2,5),'#98a0b0',{p:[.45,.5,.1],r:[0,0,-.3]}),part(cone(.3,1,5),'#98a0b0',{p:[-.4,.45,-.15],r:[0,0,.35]})]},
  water:{n:60,g:()=>[part(ball(.62,1),(x,y,z,nx,ny)=>y>.42?'#f4fcff':y>.12?'#7cc8f8':'#2f86e0',{s:[1,1.2,.62],r:[.25,0,0]}),part(ball(.34,1),(x,y,z,nx,ny)=>ny>.1?'#ffffff':'#a8dcfa',{p:[0,.72,.34],s:[1.25,.7,1]}),part(ball(.2,1),'#ffffff',{p:[.42,.1,.42]}),part(ball(.17,1),'#e4f6ff',{p:[-.4,.02,.46]})]},
  flame:{n:60,glow:1,g:()=>[part(cone(.42,1.35,6),(x,y)=>y>.2?'#ffe060':'#ff7a20',{p:[0,.6,0]}),part(cone(.24,.8,6),'#ff4a18',{p:[.28,.35,0],r:[0,0,-.25]})]},
  puff:{n:60,g:()=>[part(ball(.7,1),(x,y,z,nx,ny)=>ny>.2?'#c8e08a':'#88a850'),part(ball(.45,1),'#a8c868',{p:[.5,.1,.2]}),part(ball(.4,1),'#b8d47a',{p:[-.45,.05,-.2]})]},
  missile:{n:20,g:()=>[part(cyl(.16,.16,.8,8),'#e8ecf2',{r:[Math.PI/2,0,0]}),part(cone(.16,.35,8),'#f04838',{p:[0,0,.55],r:[Math.PI/2,0,0]}),part(box(.55,.05,.2),'#4a5468',{p:[0,0,-.32]}),part(box(.05,.55,.2),'#4a5468',{p:[0,0,-.32]}),part(ball(.15,1),'#ffb040',{p:[0,0,-.5]})]},
  boulder:{n:14,g:()=>[part(new THREE.DodecahedronGeometry(1.15,1),(x,y,z)=>((Math.sin(x*4)+Math.sin(y*5)+Math.sin(z*4))>0?'#a8b0c0':'#868fa2'))]},
  lance:{n:20,glow:1,g:()=>[part(cone(.2,3.2,4),'#fff6b8',{p:[0,-1.4,0],r:[Math.PI,0,0]}),part(tor(.36,.07,12),'#ffd94d',{r:[Math.PI/2,0,0]}),part(cyl(.08,.08,1.2,6),'#ffe98a',{p:[0,.6,0]})]},
  root:{n:80,g:()=>[part(cyl(.12,.38,1.5,6),'#8a5c34',{p:[0,.6,0],r:[.25,0,0]}),part(cone(.13,.9,6),'#b07a48',{p:[0,1.5,.38],r:[.8,0,0]}),part(cone(.12,.4,5),'#8ccf50',{p:[.24,.9,.1],r:[0,0,-1]})]},
  drone:{n:8,glow:0,g:()=>[part(ball(.42,1),'#59647a',{s:[1,.7,1]}),part(tor(.55,.07,14),'#d8dee8',{r:[Math.PI/2,0,0]}),part(box(.1,.3,.1),'#d8dee8',{p:[0,.35,0]})]},
  /* the signature moves of the Ohio buddies: a piece of mirror, a buckeye, a toy truck, half a jaw, a burning horse's head, a hole in the road */
  shard:{n:24,glow:1,g:()=>[part(cutShard(),(x,y)=>x+y*.6>.12?'#f4fdff':'#a8d8ee')]},
  nut:{n:8,g:()=>[part(ball(.34,2),(x,y,z)=>z>.2&&y>-.1&&y<.24?'#f0dcae':y>.2?'#5a2410':'#a8541f'),part(ball(.1,1),'#1c1218',{p:[0,.07,.3],s:[1,1,.5]}),...[0,1,2,3,4,5].map(i=>part(cone(.07,.24,5),'#a8cc58',{p:[Math.sin(i*1.047)*.24,.26,Math.cos(i*1.047)*.24],r:[Math.cos(i*1.047)*.8,0,-Math.sin(i*1.047)*.8]})),part(ball(.27,1),'#7fae3e',{p:[0,.17,-.02],s:[1,.75,1]})]},
  truck:{n:4,g:()=>{const w=(x,z)=>[part(cyl(.2,.2,.16,12),'#2a2628',{p:[x,.2,z],r:[0,0,Math.PI/2]}),part(cyl(.1,.1,.18,8),'#f4e8c8',{p:[x,.2,z],r:[0,0,Math.PI/2]})];return[part(box(.8,.14,1.7),'#4a4038',{p:[0,.32,0]}),part(box(.76,.36,.56),(x,y)=>y>.1?'#7ab894':'#4f8a6a',{p:[0,.55,.55]}),part(box(.86,.56,.5),(x,y)=>y>.15?'#6aa886':'#4f8a6a',{p:[0,.68,.08]}),part(box(.9,.13,.6),'#f4e8c8',{p:[0,1.0,.06]}),part(box(.68,.24,.06),'#26404c',{p:[0,.78,.33]}),part(box(.88,.1,.72),'#8a6238',{p:[0,.44,-.5]}),part(box(.08,.32,.72),'#b07e48',{p:[.42,.6,-.5]}),part(box(.08,.32,.72),'#b07e48',{p:[-.42,.6,-.5]}),part(box(.88,.32,.08),'#b07e48',{p:[0,.6,-.86]}),part(box(.84,.13,.12),'#f4e8c8',{p:[0,.36,.88]}),part(ball(.12,1),'#fff6b0',{p:[.25,.58,.83],s:[1,1,.6]}),part(ball(.12,1),'#fff6b0',{p:[-.25,.58,.83],s:[1,1,.6]}),...w(.42,.5),...w(-.42,.5),...w(.42,-.5),...w(-.42,-.5)]}},
  /* half a jaw, radius 1, points up: the other half is the same one upside down */
  bite:{n:8,g:()=>[part(tor(1,.17,20),(x,y,z,nx,ny)=>ny>.3?'#86a4ae':'#4b6474',{r:[Math.PI/2,0,0],s:[1,1,.8]}),...Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2,b=i%3===0;return part(cone(b?.24:.17,b?.95:.5,4),(x,y)=>y>-.1?'#fff6dc':'#d9c294',{p:[Math.sin(a)*.96,b?.5:.3,Math.cos(a)*.96],r:[-Math.cos(a)*.16,a,Math.sin(a)*.16],s:[1,1,.55]})})]},
  horse:{n:6,g:()=>[part(ball(.36,2),'#6c5872',{s:[.72,.86,1],p:[0,.1,-.1]}),part(ball(.27,2),'#a88a92',{s:[.82,.78,1.25],p:[0,-.06,.36]}),part(box(.3,.09,.12),'#fff2c0',{p:[0,-.12,.62]}),part(cone(.09,.3,5),'#5a4860',{p:[.18,.42,-.2],r:[-.2,0,-.25]}),part(cone(.09,.3,5),'#5a4860',{p:[-.18,.42,-.2],r:[-.2,0,.25]}),...[1,-1].flatMap(s=>[part(ball(.105,1),'#fff8ea',{p:[s*.2,.2,.12]}),part(ball(.05,1),'#1c1218',{p:[s*.235,.2,.2]}),part(box(.2,.05,.07),'#2a1c28',{p:[s*.2,.33,.14],r:[0,0,s*.35]})]),part(cone(.3,1.1,7),'#ff7a20',{p:[0,.12,-.8],r:[-Math.PI/2,0,0]}),part(cone(.19,.8,6),'#ffd048',{p:[0,.2,-.68],r:[-Math.PI/2+.25,0,0]}),part(cone(.13,.5,5),'#ffb030',{p:[0,.5,0],r:[-.7,0,0]})]},
  /* radius 1, flat on the road */
  hole:{n:6,g:()=>[part(cyl(.8,.8,.03,18),'#0b0a10',{p:[0,.07,0]}),...Array.from({length:13},(_,i)=>{const a=i/13*Math.PI*2,q=.8+.35*((i*5%7)/7);return part(box(.44*q,.15*q,.34),i%2?'#575a66':'#6c6f7c',{p:[Math.sin(a)*.95,.09+.04*(i%3),Math.cos(a)*.95],r:[-.35*Math.cos(a),a,.35*Math.sin(a)]})}),part(box(.16,.1,.44),'#f6c52c',{p:[.06,.2,.98],r:[-.3,.05,0]}),part(box(.16,.1,.44),'#f6c52c',{p:[-.06,.2,-.98],r:[.3,.05,0]})]},
  orb:{n:40,glow:1,g:()=>[part(ball(.22,2),'#fff0a0')]}};Object.assign(K,PROPS_OHIO);
 const kinds={},M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),S=new THREE.Vector3(),P=new THREE.Vector3(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
 function kind(k){if(kinds[k])return kinds[k];const d=K[k]||K.orb,im=new THREE.InstancedMesh(merge(d.g()),d.glow?GLOWMAT:MAT,d.n);im.frustumCulled=false;im.castShadow=!d.glow;im.receiveShadow=false;const free=[];for(let i=d.n-1;i>=0;i--){free.push(i);im.setMatrixAt(i,ZERO)}im.count=d.n;im.visible=false;group.add(im);return kinds[k]={im,free,used:0,n:d.n}}
 T.warm=k=>kind(k);
 /* prop(kind) -> {x,y,z,rx,ry,rz,s,sx,sy,sz,put(),end()}; null-safe: when the pool is empty it still works, unseen */
 T.prop=(k,s=1)=>{const o=kind(k),i=o.free.length?o.free.pop():-1;if(i>=0){o.used++;o.im.visible=true}const p={x:0,y:0,z:0,rx:0,ry:0,rz:0,s,sx:1,sy:1,sz:1,dead:false,
  put(){if(i<0||p.dead)return p;if(p.sy<.04||p.sx<.04){o.im.setMatrixAt(i,ZERO);o.im.instanceMatrix.needsUpdate=true;return p}M4.compose(P.set(p.x,p.y,p.z),Q.setFromEuler(E.set(p.rx,p.ry,p.rz)),S.set(p.s*p.sx,p.s*p.sy,p.s*p.sz));o.im.setMatrixAt(i,M4);o.im.instanceMatrix.needsUpdate=true;return p},
  end(){if(p.dead)return;p.dead=true;props.delete(p);if(i<0)return;o.im.setMatrixAt(i,ZERO);o.im.instanceMatrix.needsUpdate=true;o.free.push(i);if(!--o.used)o.im.visible=false}};props.add(p);return p};
 const props=new Set();T.clearProps=()=>{for(const p of [...props])p.end()};T.propCount=()=>props.size;
 /* ---- the ring of light round an arena ---- */
 let ring=null,ringK=0,ringTo=0;const RV=`varying vec2 u;varying vec3 w;void main(){u=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,RF=`uniform vec3 col;uniform float t,al;varying vec2 u;varying vec3 w;void main(){float a=pow(1.-u.y,2.2);float s=.55+.45*sin(u.x*180.+t*1.4+sin(u.y*9.-t*2.)*1.2);float base=smoothstep(.10,.0,u.y);gl_FragColor=vec4(mix(col,vec3(1.,1.,.9),base*.6),(a*(.12+.32*s)+base*.6)*al);
 #include <colorspace_fragment>
}`;
 T.arena=(x,z,r,color)=>{if(ring){group.remove(ring);ring.geometry.dispose()}const n=72,p=[],uv=[],ix=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,y=G.world.heightAt(X,Z)-.1;p.push(X,y,Z,X,y+3.4,Z);uv.push(i/n,0,i/n,1);if(i<n){const b=i*2;ix.push(b,b+2,b+1,b+2,b+3,b+1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
  ring=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:RV,fragmentShader:RF,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{col:{value:new THREE.Color(color)},t:{value:0},al:{value:0}}}));ring.renderOrder=6;group.add(ring);ringK=0;ringTo=1};
 T.arenaOff=()=>{ringTo=0};
 T.arenaUpdate=dt=>{if(!ring)return;ringK+=(ringTo-ringK)*Math.min(1,dt*3);ring.material.uniforms.t.value+=dt;ring.material.uniforms.al.value=ringK;if(!ringTo&&ringK<.02){group.remove(ring);ring.geometry.dispose();ring.material.dispose();ring=null}};
 T.drawn=()=>live.length+Object.values(kinds).filter(k=>k.im.visible).length+(ring?1:0);
 return T}
