/* G.fx: everything that flies, glows, shakes or pops. Pools are in fx-parts.js, ground marks in fx-ground.js. */
import {THREE,clamp,damp} from '../core/kit.js';import {T,makeParticles,makeLive,makeRibbons,makeWords,makeColumns} from './fx-parts.js';import {makeGround} from './fx-ground.js';
/* n how many, sh shapes, c colours, gl glows, v speed, up extra lift, cone 1 = all round, s size start and end, l life, g gravity, d drag, st stretch, sp spin, fl bounces on the ground, spread start radius */
const B={
 light:{n:22,sh:['star','dot','dot'],c:['#ffe070','#fff4c0','#ffc040'],gl:1,v:4.1,up:1.6,s:[0.48,0.07],l:[.5,1.1],g:-1.2,d:3,sp:2,core:['orb',1.5,'#ffe890']},
 /* the dark coming off: dry husk leaves, and a breath of dust */
 dark:{n:22,sh:['leaf','leaf','dot'],c:['#3c3a26','#22241a','#6a5e38'],gl:0,v:3.4,up:1.9,s:[0.34,0.20],l:[.7,1.3],g:3.2,d:2.4,sp:5,fl:1},
 dust:{n:12,sh:['puff'],c:['#d8c49c','#e8d8b4','#c4ac80'],gl:0,v:2.3,up:.5,flat:1,s:[0.31,0.87],l:[.35,.75],g:-.25,d:4,sp:.7},
 leaf:{n:18,sh:['leaf'],c:['#6cc04c','#98dc5c','#48983c','#c8e070'],gl:0,v:4.1,up:2.3,s:[0.34,0.24],l:[.8,1.5],g:4,d:2.4,sp:5,fl:1},
 spark:{n:19,sh:['streak','streak','dot'],c:['#fff0a0','#ffd040','#ffffff'],gl:1,v:9.0,up:1.4,s:[0.21,0.08],l:[.22,.5],g:9,d:2.6,st:.32,core:['star',1.3,'#fff4b0']},
 water:{n:24,sh:['drop','drop','dot'],c:['#58b8f8','#a8e4ff','#3890e8'],gl:.12,v:4.8,up:3.2,s:[0.27,0.14],l:[.5,.95],g:11,d:.9,st:.05,fl:1,core:['ring',1.4,'#c0ecff']},
 fire:{n:24,sh:['flame','flame','dot'],c:['#ff9430','#ffc850','#ff5820'],gl:.85,v:3.6,up:2.2,s:[0.64,0.11],l:[.35,.85],g:-3.2,d:2.8,sp:.8,core:['orb',1.7,'#ff8a28']},
 rock:{n:18,sh:['shard'],c:['#9aa0ac','#c0c4cc','#70768a'],gl:0,v:5.3,up:3.2,s:[0.38,0.24],l:[.6,1.15],g:13,d:.6,sp:7,fl:1,also:['dust',4]},
 heart:{n:9,sh:['heart'],c:['#ff6c9c','#ff98bc','#ff4878'],gl:.12,v:1.6,up:1.8,s:[0.36,0.50],l:[.9,1.5],g:-1,d:2.2},
 petal:{n:19,sh:['petal'],c:['#ffb8d4','#ffe0ec','#ff90bc','#fff0b8'],gl:0,v:3.1,up:2.2,s:[0.29,0.22],l:[1,1.9],g:1.9,d:2.6,sp:3.4,fl:1},
 puff:{n:15,sh:['puff'],c:['#ffffff','#e8f0fc','#d4e0f0'],gl:0,v:3.2,up:.9,s:[0.42,1.19],l:[.4,.85],g:-.5,d:4,sp:.7},
 star:{n:16,sh:['star'],c:['#ffe060','#fff8d0','#80e0ff','#ff9cd0'],gl:1,v:5.0,up:2.6,s:[0.59,0.14],l:[.6,1.15],g:4.5,d:2,sp:3,core:['star',2,'#fff8c0']},
 note:{n:5,sh:['note'],c:['#ffe070','#a0f0c0','#ffb0d0'],gl:.2,v:1.2,up:1.9,s:[0.34,0.42],l:[.9,1.4],g:-.6,d:2},
 heal:{n:16,sh:['cross','dot'],c:['#90f0a0','#d8ffd0','#58d880'],gl:.4,v:1.7,up:2.2,s:[0.36,0.17],l:[.7,1.3],g:-1.6,d:2.4}};
/* what a thrown or shot thing looks like and leaves behind. Types 0-5 by number too */
const PK={ember:['#ff9030','fire','flame'],peb:['#b8c0d0','rock','shard'],dew:['#60b8ff','water','drop'],zip:['#ffe850','spark','star'],leaf:['#80e060','leaf','leaf'],lucky:['#ff8cd0','star','star'],light:['#ffe890','light','orb'],dark:['#a8b060','dark','leaf'],metal:['#d0dcf0','spark','shard']},ORD=['ember','peb','dew','zip','leaf','lucky'];
export const BURSTS=Object.keys(B);
export function createFx(G){const {scene,camera}=G,par=makeParticles(G.phone?520:900),live=makeLive(48,par.map),rib=makeRibbons(26),words=makeWords(140),cols=makeColumns(6),ground=makeGround(G,scene);scene.add(par.mesh,live.mesh,rib.mesh,cols.mesh,words.mesh);
 const R=Math.random,c=new THREE.Color(),c2=new THREE.Color(),hsl={h:0,s:0,l:0},v=new THREE.Vector3(),LC={},pre=s=>LC[s]||(LC[s]=new THREE.Color(s));let t=0,stop=0,amp=0,st=0;
 /* a full-screen tint for flashes */
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const fu={c:{value:new THREE.Color()},a:{value:0}};
 const fm=new THREE.Mesh(fg,new THREE.ShaderMaterial({uniforms:fu,transparent:true,depthTest:false,depthWrite:false,fog:false,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform vec3 c;uniform float a;varying vec2 v;void main(){gl_FragColor=vec4(c,a*(.72+.28*min(dot(v,v),1.)));\n#include <colorspace_fragment>\n}'}));fm.frustumCulled=false;fm.renderOrder=999;fm.visible=false;scene.add(fm);let fT=1,ft=9,fA=1;
 const tr=[],be=[],pr=[],sw=[],P=p=>typeof p==='function'?p():p&&p.pos?p.pos:p&&p.position?p.position:p;
 const floorAt=p=>G.world&&G.world.groundAt?G.world.groundAt(p.x,p.z,p.y+.6)+.04:-1e3;
 function burst(kind,pos,o={}){const b=B[kind]||B.light,p=P(pos);if(!p||!isFinite(p.x+p.y+p.z))return;const far=camera.position.distanceToSquared(p);if(far>19600)return;let n=o.n||b.n;if(G.phone)n=Math.ceil(n*.8);n=Math.min(n,130);if(far>2500)n=Math.ceil(n*.5);const k=o.size||1,fl=b.fl?floorAt(p):-1e3,big=Math.sqrt(Math.max(1,n/b.n)),own=o.color?c2.set(o.color):null;
  if(own)own.getHSL(hsl);
  for(let i=0;i<n;i++){const a=R()*6.283,u=b.flat?.12:R()*2-1,h=Math.sqrt(1-u*u),sp=b.v*(.35+R()*.8)*(.7+.3*k)*(.75+.25*big),q=.12*k*R();if(own)c.setHSL((hsl.h+(R()-.5)*.05+1)%1,hsl.s,clamp(hsl.l+(R()-.4)*.26,.05,.95));else c.copy(pre(b.c[R()*b.c.length|0]));
   const s=k*(.7+R()*.6),dx=Math.cos(a)*h,dz=Math.sin(a)*h;par.put(t,p.x+dx*q,p.y+u*q+.02,p.z+dz*q,dx*sp,u*sp*.8+b.up*(.5+R()*.8)*(.7+.3*k),dz*sp,b.l[0]+R()*(b.l[1]-b.l[0]),c.r,c.g,c.b,b.gl,b.s[0]*s,b.s[1]*s,T[b.sh[R()*b.sh.length|0]],(b.sp||0)*(R()*2-1),b.g,b.d,b.st||0,fl)}
  if(b.core){const[s,z,cc]=b.core;c.copy(own||pre(cc));par.put(t,p.x,p.y,p.z,0,0,0,.2+.05*k,c.r,c.g,c.b,1,z*k*.35,z*k*1.25,T[s],0,0,1,0,-1e3)}
  if(b.also&&!o.only)burst(b.also[0],p,{n:b.also[1],size:k})}
 function ring(pos,{color='#ffe890',r=3,t:T0=.55}={}){const p=P(pos);if(p)ground.ring(p,r,T0,color)}
 function beam(a,b,{color='#ffe890',t:T0=.35,w=.16}={}){const i=rib.take();if(i<0)return;be.push({i,a,b,c:new THREE.Color(color),T:T0,t:0,w,pts:new Float32Array(rib.SEG*3),s:R()*9})}
 function trail(obj,{color='#ffe890',w=.13,t:T0=.3}={}){const i=rib.take();if(i<0||!obj)return{stop(){}};const o={i,obj,c:new THREE.Color(color),w,T:T0,k:1,on:true,pts:new Float32Array(rib.SEG*3),n:false,acc:0};tr.push(o);return{stop(){o.on=false},get on(){return o.on}}}
 /* a shaft of light that stands up from a point: seen from right across a meadow */
 function column(pos,{color='#ffe08a',h=12,t:T0=.7,r=.85,k=1}={}){const p=P(pos);if(p&&isFinite(p.x+p.y+p.z)&&camera.position.distanceToSquared(p)<48400)cols.put(t,p,h,r,Math.max(.1,T0),c.set(color),k)}
 /* a ribbon that winds upwards round something, and goes with it */
 function swirl(obj,{color='#ffe890',r=.6,h=1.6,t:T0=.6,w=.1}={}){const i=obj?rib.take():-1;if(i<0)return{stop(){}};const o={i,obj,c:new THREE.Color(color),r,h,T:Math.max(.1,T0),t:0,w,k:1,on:true,s:R()*6.28,pts:new Float32Array(rib.SEG*3)};sw.push(o);return{stop(){o.on=false},get on(){return o.on}}}
 const wp=(o,out)=>{if(o.getWorldPosition){out.setFromMatrixPosition(o.matrixWorld);if(o.parent===scene)out.copy(o.position)}else{const p=P(o);p&&out.copy(p)}return out};
 function projectile({from,to,target,speed=16,color,kind='light',onHit,size=1,arc=0,wobble=0,obj,quiet}={}){const f=P(from);if(!f)return{cancel(){}};const k=typeof kind==='number'?ORD[kind]:PK[kind]?kind:'light',d=PK[k],pos=new THREE.Vector3().copy(f),o={pos,p0:pos.clone(),to:to||target,live:!!target,end:new THREE.Vector3(),speed,c:new THREE.Color(color||d[0]),k,sh:T[d[2]],bk:d[1],quiet,col:color,onHit,size,arc,wobble,obj,t:0,L:1,on:true,s:R()*9,acc:0};
  const e=P(o.to);if(e)o.end.copy(e);if(target&&target.pos)o.end.y+=target.height?target.height*.5:.6;o.L=Math.max(.05,pos.distanceTo(o.end)/speed);o.tr=trail(o,{color:color||d[0],w:.15*size,t:.26});pr.push(o);return{pos,get done(){return!o.on},cancel(){o.on=false}}}
 const F={burst,ring,beam,trail,projectile,column,swirl,telegraph:o=>{const p=P(o.pos);return ground.telegraph(Object.assign({},o,{pos:p}))},
  number(pos,text,color='#ffffff',size){const p=P(pos);if(!p)return;const s=String(text),big=/!/.test(s)?1.25:1;words.put(t,p,s,c.set(color),(size||1)*big)},
  shake(k=.3){const S=G.save&&G.save.d&&G.save.d.set;if(S&&(S.shake===0||S.shake===false))return;amp=Math.min(1.6,Math.max(amp,k)+amp*.2)},
  flash(color='#ffffff',T0=.3,a=.6){fu.c.value.set(color);fT=Math.max(.05,T0);ft=0;fA=a;fm.visible=true},
  hitstop(T0=.06){stop=Math.max(stop,Math.min(.25,T0))},
  get frozen(){return stop>0},get calls(){let n=0;for(const m of[par.mesh,live.mesh,rib.mesh,cols.mesh,words.mesh,fm])if(m.visible)n++;for(const o of ground.pool)if(o.m.visible)n++;return n},
  /* called by the sky just before and after the picture is drawn, so nobody else ever sees the shaken camera */
  _p:new THREE.Vector3(),_q:new THREE.Quaternion(),preRender(){F._on=amp>.004;if(!F._on)return;const c=camera;F._p.copy(c.position);F._q.copy(c.quaternion);const a=amp*amp*.55+amp*.12,n=(s,f)=>Math.sin(st*f+s)*.6+Math.sin(st*f*1.73+s*2.1)*.4;v.set(n(1,41),n(5,47),0).multiplyScalar(a*.32).applyQuaternion(c.quaternion);c.position.add(v);c.rotateZ(n(9,37)*a*.028);c.rotateX(n(3,43)*a*.012);c.updateMatrixWorld()},
  postRender(){if(!F._on)return;camera.position.copy(F._p);camera.quaternion.copy(F._q);camera.updateMatrixWorld()},
  update(dt){t+=dt;st+=Math.max(dt,F._raw||0);
   if(t>600&&!par.alive(t)&&!words.mesh.visible&&!cols.mesh.visible){t=0;par.rebase();words.rebase();cols.rebase()} /* keeps the clock small, so motion stays smooth after hours */
   amp=damp(amp,0,5.2,Math.max(dt,F._raw||0));
   if(fm.visible){ft+=dt;const k=ft/fT;fu.a.value=Math.max(0,1-k)*(1-k*.3)*fA;if(k>=1)fm.visible=false}
   live.begin();
   for(let i=pr.length-1;i>=0;i--){const o=pr[i];if(!o.on){o.tr.stop();if(o.obj)o.obj.visible=false;pr.splice(i,1);continue}if(o.live){const e=P(o.to);if(e){o.end.copy(e);if(o.to.pos)o.end.y+=o.to.height?o.to.height*.5:.6}}o.t+=dt;const k=Math.min(1,o.t/o.L);o.pos.lerpVectors(o.p0,o.end,k);o.pos.y+=Math.sin(k*Math.PI)*o.arc;if(o.wobble){o.pos.x+=Math.sin(o.t*16+o.s)*o.wobble*(1-k);o.pos.y+=Math.cos(o.t*13+o.s)*o.wobble*(1-k)}
    if(o.obj)o.obj.position.copy(o.pos);live.put(o.pos,.95*o.size,o.c,T.dot,0,1);live.put(o.pos,.5*o.size,o.c,o.sh===T.orb?T.orb:o.sh,o.t*9+o.s,o.k==='peb'||o.k==='leaf'?0:1);
    o.acc+=dt*(G.phone?26:40);while(o.acc>1){o.acc--;par.put(t,o.pos.x+(R()-.5)*.2,o.pos.y+(R()-.5)*.2,o.pos.z+(R()-.5)*.2,(R()-.5)*.8,(R()-.3)*.8,(R()-.5)*.8,.25+R()*.3,o.c.r,o.c.g,o.c.b,1,.16*o.size,.03,T.dot,0,o.k==='ember'?-2:1.5,2,0,-1e3)}
    if(k>=1){o.on=false;if(!o.quiet)burst(o.bk,o.pos,{color:o.col,size:.8+.3*o.size});if(o.onHit)try{o.onHit(o.pos)}catch(e){console.error('onHit',e)}}}
   for(let i=be.length-1;i>=0;i--){const o=be[i];o.t+=dt;const k=o.t/o.T,a=P(o.a),b=P(o.b);if(k>=1||!a||!b){rib.free(o.i);be.splice(i,1);continue}const n=rib.SEG;for(let j=0;j<n;j++){const u=j/(n-1),e=Math.sin(u*Math.PI)*.14*(1-k*.5);o.pts[j*3]=a.x+(b.x-a.x)*u+Math.sin(u*19+t*31+o.s)*e;o.pts[j*3+1]=a.y+(b.y-a.y)*u+Math.sin(u*23-t*37+o.s)*e;o.pts[j*3+2]=a.z+(b.z-a.z)*u+Math.cos(u*17+t*29+o.s)*e}const w=o.w*(k<.15?k/.15:1-(k-.15)/.85*.8);rib.set(o.i,o.pts,w,w,o.c,1-k*k,1-k*k);live.put(b,w*7,o.c,T.dot,0,1);live.put(a,w*4,o.c,T.dot,0,1)}
   for(let i=tr.length-1;i>=0;i--){const o=tr[i],q=o.pts,n=rib.SEG;if(o.on&&!o.obj)o.on=false;if(o.on)wp(o.obj,v);else o.k-=dt/Math.max(.08,o.T*.8);if(o.k<=0){rib.free(o.i);tr.splice(i,1);continue}
    if(!o.n){o.n=true;for(let j=0;j<n;j++){q[j*3]=v.x;q[j*3+1]=v.y;q[j*3+2]=v.z}}
    const step=o.T/(n-1);o.acc+=dt;let g=0;while(o.acc>=step&&g++<n){o.acc-=step;for(let j=n*3-1;j>=3;j--)q[j]=q[j-3]}if(g>1&&o.on)for(let j=1;j<g&&j<n;j++){const u=j/g;for(let a=0;a<3;a++)q[j*3+a]=(a===0?v.x:a===1?v.y:v.z)*(1-u)+q[Math.min(n-1,g)*3+a]*u}
    if(o.on){q[0]=v.x;q[1]=v.y;q[2]=v.z}rib.set(o.i,q,o.w*o.k,o.w*.08*o.k,o.c,.85*o.k,0)}
   for(let i=sw.length-1;i>=0;i--){const o=sw[i],n=rib.SEG;o.t+=dt;if(!o.on||o.t>o.T)o.k-=dt/.18;if(o.k<=0){rib.free(o.i);sw.splice(i,1);continue}wp(o.obj,v);const u=Math.min(1.05,o.t/o.T*1.15);
    for(let j=0;j<n;j++){const q=Math.max(0,u-j/(n-1)*.62),a=o.s+q*9.4,e=o.r*(1-.3*q);o.pts[j*3]=v.x+Math.sin(a)*e;o.pts[j*3+1]=v.y+q*o.h+.05;o.pts[j*3+2]=v.z+Math.cos(a)*e}rib.set(o.i,o.pts,o.w*o.k,o.w*.15*o.k,o.c,.95*o.k,0)}
   live.end();rib.end();cols.update(t);ground.update(dt,t);words.update(t);par.update(t);
   if(G.sky&&G.sky.palette){const p=G.sky.palette,l=par.U.light.value;l.copy(p.sun).multiplyScalar(p.si*.2).add(c.copy(p.top).multiplyScalar(p.hi*.42));l.r=Math.min(1.1,l.r*.7+.3);l.g=Math.min(1.1,l.g*.7+.3);l.b=Math.min(1.1,l.b*.7+.3)}}};
 /* hitstop: the whole game slows to a crawl for a blink. main.js calls G.step, so it is wrapped here once */
 G.on('ready',()=>{const step=G.step;G.step=dt=>{F._raw=dt;if(stop>0){stop-=dt;dt*=.04}step(dt)}});
 return F}
