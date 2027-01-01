/* THE DISHES, the china: a handful of shapes turned on a wheel, glazed, with hard white lights on them. Every piece of the pile can move by itself (it leans, it rattles, and one day it comes down).
   createChina(scene,keep) -> {P (pieces), rim(l,a) how far a rim sticks out there, bend(y,out), update(dt,S), collapse()} */
import {THREE,part,merge,rng,clamp,lerp} from '../../../core/kit.js';import {LEDGES,TOP,POT} from './pile.js';
const V2=THREE.Vector2,V3=THREE.Vector3,PI=Math.PI;export const RED='#c8341f',COB='#1f49b8',WHITE='#fdfcf6';
/* glaze: soft in the light, blue in the shade, one lamp and one window reflected with hard edges. The light goes round with the camera */
export const glazeU={L:{value:new V3(-.5,.8,.6)},C:{value:new V3()},W:{value:0}};
export function glaze(keep,o={}){return keep(new THREE.ShaderMaterial({uniforms:glazeU,side:o.side??THREE.FrontSide,vertexShader:`varying vec3 vN,vP,vC;void main(){mat4 M=modelMatrix;
 #ifdef USE_INSTANCING
 M=M*instanceMatrix;
 #endif
 vec4 w=M*vec4(position,1.);vN=normalize(mat3(M)*(normal/vec3(dot(M[0].xyz,M[0].xyz),dot(M[1].xyz,M[1].xyz),dot(M[2].xyz,M[2].xyz))));vP=w.xyz;vC=color;
 #ifdef USE_INSTANCING_COLOR
 vC*=instanceColor;
 #endif
 gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform vec3 L,C;varying vec3 vN,vP,vC;void main(){${o.far?'if(dot(vP.xz,C.xz)>0.)discard;/* what hangs on the wall behind the camera */':''}vec3 n=normalize(vN),v=normalize(C-vP),l=normalize(L);float d=dot(n,l);vec3 c=vC*mix(vec3(.42,.46,.66),vec3(1.),smoothstep(-.25,.45,d));c*=mix(.72,1.,smoothstep(-.9,.2,n.y));vec3 h=normalize(l+v);float s=pow(max(dot(n,h),0.),${o.dull?'14.':'70.'});c+=${o.dull?'.10':'1.'}*smoothstep(.42,.52,s);
  vec3 r=reflect(-v,n);vec3 w=normalize(cross(vec3(0.,1.,0.),v));float a=dot(r,w),b=r.y;/* a window */float q=step(.50,a)*step(a,.72)*step(.06,b)*step(b,.40)*(1.-step(.60,a)*step(a,.62))*(1.-step(.22,b)*step(b,.24));c+=${o.dull?'0.':'.55'}*q;c+=vec3(.55,.70,1.)*pow(1.-max(dot(n,v),0.),4.)*.45;gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,vertexColors:true,transparent:false}))}
const lathe=(pts,n=40)=>new THREE.LatheGeometry(pts.map(p=>new V2(p[0],p[1])),n);
/* everything is one wide and as high as it is; y 0 is where it stands */
const plate=(pat)=>part(lathe([[0,.03],[.40,.03],[.42,0],[.52,0],[.55,.035],[.80,.10],[.985,.175],[1,.19],[.985,.205],[.93,.20],[.78,.135],[.60,.075],[0,.07]],pat===2?56:44),(x,y,z,nx,ny)=>{const r=Math.hypot(x,z),a=Math.atan2(z,x);if(ny<-.2)return'#d7dbe6';if(pat===0)return r>.965?COB:r>.88&&r<.915?COB:WHITE;if(pat===1)return r>.86?(Math.floor((a+PI)*28/PI+.5)%2?COB:WHITE):r>.80&&r<.835?COB:WHITE;if(pat===2)return r>.96||r>.74&&r<.80?RED:WHITE;return WHITE});
const bowl=part(lathe([[0,.04],[.36,.04],[.38,0],[.46,0],[.50,.07],[.76,.24],[.94,.46],[1,.66],[.965,.665],[.90,.47],[.70,.27],[.4,.14],[0,.12]]),(x,y,z,nx,ny)=>{const r=Math.hypot(x,z);return y>.62?WHITE:nx*x+0>0&&r>.45&&y>.10&&y<.56?(Math.sin(Math.atan2(z,x)*10)>.55||y>.50?WHITE:COB):WHITE});
const cup=()=>merge([part(lathe([[0,.06],[.52,.06],[.55,0],[.66,0],[.70,.10],[.84,.5],[.92,1.02],[.86,1.03],[.78,.5],[.6,.16],[0,.13]],32),(x,y)=>y>.90?COB:WHITE),part(new THREE.TorusGeometry(.34,.085,10,22),WHITE,{p:[1.10,.55,0]}),part(new THREE.SphereGeometry(.10,8,6),'#f3efe2',{p:[.4,.98,.76],s:[2.2,.6,.6],r:[0,-.5,0]})]);
const pot=merge([part(lathe([[0,0],[.88,0],[.97,.04],[1,.14],[1,.20],[1,.21],[1,.56],[1,.57],[1,.63],[1,.64],[1,.98],[1.05,1.0],[1.05,1.07],[.95,1.07],[.93,.2],[.6,.10],[0,.10]],48),(x,y,z)=>{const r=Math.hypot(x,z);return r>.96&&y<.205||r>.96&&y>.565&&y<.635||y>.99&&r>1.0?COB:WHITE}),part(new THREE.TorusGeometry(.2,.07,8,18),COB,{p:[1.16,.72,0],r:[PI/2,0,0]}),part(new THREE.TorusGeometry(.2,.07,8,18),COB,{p:[-1.16,.72,0],r:[PI/2,0,0]})]);
const lid=merge([part(lathe([[1.04,0],[1.04,.05],[.8,.13],[.4,.20],[.12,.23],[.10,.30],[.20,.36],[.18,.44],[0,.46]],44),(x,y)=>y>.27?WHITE:Math.hypot(x,0)>9?WHITE:COB)]);
const wok=part(lathe([[0,0],[.5,.04],[.8,.18],[1,.42],[.98,.44],[.76,.22],[.45,.09],[0,.06]]),'#34364a');
const glass=part(lathe([[0,.05],[.5,.05],[.54,0],[.62,0],[.66,.08],[.78,1.7],[.72,1.7],[.58,.16],[0,.12]],26),(x,y)=>y>.9&&y<1.0?'#ffffff':y<.55?'#e9a23c':'#cfe6f2');
const board=part(new THREE.BoxGeometry(1.9,.16,1.9),'#c98a4c',{p:[0,.08,0]});
const pizza=merge([part(new THREE.BoxGeometry(2,.22,2),'#e6cda0',{p:[0,.11,0]}),part(new THREE.CylinderGeometry(.62,.62,.02,26),RED,{p:[0,.23,0]}),part(new THREE.CylinderGeometry(.5,.5,.02,26),'#f6e3bd',{p:[0,.24,0]})]);
const fork=(()=>{const g=[],m='#c9d0de';g.push(part(new THREE.BoxGeometry(.24,.10,2.6),m,{p:[0,0,.1]}),part(new THREE.CylinderGeometry(.34,.22,.10,18),m,{p:[0,0,-1.1]}),part(new THREE.BoxGeometry(.86,.10,.5),m,{p:[0,0,1.6]}));for(let i=0;i<4;i++)g.push(part(new THREE.BoxGeometry(.12,.10,1.15),m,{p:[-.36+i*.24,0,2.35]}));return merge(g)})();
/* the plates that turn: petals on both sides, so that you see it turn from above and from below */
const spinP=red=>part(lathe([[0,.03],[.40,.03],[.42,0],[.52,0],[.55,.035],[.80,.10],[.985,.175],[1,.19],[.985,.205],[.93,.20],[.78,.135],[.60,.075],[0,.07]],64),(x,y,z,nx,ny)=>{const r=Math.hypot(x,z),a=Math.atan2(z,x),o=Math.floor((a+PI)*8/PI+r*1.2)%2,k=red?RED:COB;if(r>.955)return red?'#ffd45a':k;if(ny<-.2)return r<.5?'#e9ecf4':o?k:'#eef0f6';return r<.52?(r>.44?k:WHITE):o?k:WHITE});
/* and what they turn on. It should not be in a kitchen at all */
const plunger=part(lathe([[0,.05],[.70,.0],[.98,.02],[1,.10],[.94,.30],[.80,.62],[.50,.92],[.28,1.02],[.24,1.12],[.24,1.45],[.16,1.5],[0,1.5]],40),(x,y)=>y<.10?'#8e1f14':y>1.10?'#a8231a':'#d8402a'),rod=part(new THREE.CylinderGeometry(1,1,1,14),'#d9a05c',{p:[0,.5,0]});
const blob=part(new THREE.SphereGeometry(1,14,9),'#ffffff');
export const GEO={p0:[plate(0),.19],p1:[plate(1),.19],p2:[plate(2),.19],p3:[plate(3),.19],bowl:[bowl,.66],cup:[cup(),1.03],pot:[pot,1.07],lid:[lid,.46],wok:[wok,.44],glass:[glass,1.7],board:[board,.16],pizza:[pizza,.24],fork:[fork,.1],sp0:[spinP(0),.19],sp1:[spinP(1),.19],plunger:[plunger,1.5],rod:[rod,1],blob:[blob,1]};
export function createChina(scene,keep){const R=rng(1204),P=[],by={};
 const put=(k,x,y,z,s,o={})=>{const p={k,x,y,z,s,sy:o.sy??s,ry:o.ry??R()*6.3,tx:o.tx??(R()-.5)*.07,tz:o.tz??(R()-.5)*.07,c:o.c||null,l:o.l??-1,j:0,v:0,dy:0,dv:0,ph:R()*9,lift:o.lift||0};P.push(p);(by[k]=by[k]||[]).push(p);return p};
 const foods=['#e8892b','#a5421f','#6f8f2a','#e9c23f','#8a4b2a'],rims=[];
 LEDGES.forEach((l,i)=>{const full=l.w>3,sx=Math.sin(l.a),cz=Math.cos(l.a);
  if(l.kind==='fork'){const p=put('fork',sx*1.75,l.y-.12,cz*1.75,1,{ry:l.a,tx:-.10,tz:0,l:i});rims[i]={off:0,r:l.r,fork:p}}
  else if(l.kind==='pot'){const s=l.r/1.05;put('pot',0,l.y-1.07*2.3,0,s,{sy:2.3,ry:l.a+PI/2,tx:0,tz:0,l:i});rims[i]={off:0,r:l.r}}
  else{const off=full?0:.62+.55*(1-l.w/1.9),r=l.r-off;const k=l.kind==='bowl'?'bowl':l.kind==='spin'?'sp'+i%2:l.kind==='clean'?'p3':l.kind==='grease'?'p2':['p0','p1','p0','p3','p1'][i%5],top=l.kind==='bowl'?.66:.19;const sy=l.kind==='bowl'?1.5:r*.95;put(k,sx*off,l.y-top*sy,cz*off,r,{sy,tx:0,tz:0,l:i}).spin=l.kind==='spin'?{v:9+R()*5,p:R()*6.3,a:.075,k:0}:null;rims[i]={off,r};
   if(l.kind==='grease'){for(let j=0;j<15;j++){const a=l.a+(R()-.5)*l.w*1.9,q=reach(rims[i],l.a,a);put('blob',Math.sin(a)*(q-.10),l.y-.02-R()*.12,Math.cos(a)*(q-.10),.16+R()*.26,{sy:.10+R()*.34,c:R()<.6?'#ffb21e':'#ff8a12',l:i,tx:0,tz:0})}}
   else if(l.kind!=='clean'&&l.kind!=='spin')for(let j=0;j<4;j++){const a=l.a+(R()-.5)*l.w*1.7,q=reach(rims[i],l.a,a),c=foods[R()*5|0];put('blob',Math.sin(a)*(q-.5),l.y+.01,Math.cos(a)*(q-.5),.15+R()*.2,{sy:.06+R()*.08,c,l:i,tx:0,tz:0});if(R()<.5)put('blob',Math.sin(a)*(q+.02),l.y-.14,Math.cos(a)*(q+.02),.07+R()*.05,{sy:.14+R()*.20,c,l:i,tx:0,tz:0})}}
  /* what lies between this one and the next */
  const n=LEDGES[i+1];if(!n)return;let y=l.y+(l.kind==='bowl'?-.45:l.kind==='pot'?.0:-.05);const thick=n.kind==='pot'?2.46:n.kind==='bowl'?1.0:n.kind==='fork'?.25:.40,end=n.y-thick;let g=0;if(l.kind==='pot'){const q=put('lid',0,l.y-.03,0,l.r/1.05,{sy:2.2,tx:0,tz:0,ry:0});q.lid=1;y=l.y+.45}
  /* here the pile is only a stick */if(n.kind==='spin'||l.kind==='spin'){if(l.kind!=='spin'){put('plunger',0,l.y-.06,0,1.15,{sy:1.0,tx:0,tz:0});y=l.y+1.35}else y=l.y-.06;const to=n.y-(n.kind==='spin'?.06:.95),m=Math.ceil((to-y)/.75);for(let j=0;j<m;j++)put('rod',0,y+(to-y)*j/m,0,.17,{sy:(to-y)/m+.03,tx:0,tz:0});return}
  while(end-y>.10&&g++<40){const left=end-y,q=R();let k,s,h;const long=l.kind==='pot';if(left<.35){k=['p0','p1','p3'][R()*3|0];s=1.5+R()*.4;h=Math.min(left,.30)}else if(q<.34){k=['p0','p1','p2','p3'][R()*4|0];s=1.45+R()*.55;h=.27}else if(q<.52&&left>.8){k='bowl';s=1.25+R()*.4;h=Math.min(left,.85)}else if(q<.68&&left>1.1){k='cup';s=.95+R()*.15;h=Math.min(left,1.12)}else if(q<.76&&left>.6){k='wok';s=1.9;h=.6}else if(q<.84){k='board';s=1.15;h=.18}else if(q<.90&&left>.4){k='pizza';s=1.25;h=.28}else if(long&&left>1.8){k='glass';s=1.05;h=1.75}else{k='p3';s=1.6+R()*.3;h=.27}
   if(k==='cup'||k==='glass')for(const m of[0,2.1,4.2])put(k,Math.sin(m+l.a)*.95,y,Math.cos(m+l.a)*.95,s*.86,{sy:h/GEO[k][1],ry:m+R()});else put(k,(R()-.5)*.5,y,(R()-.5)*.5,s,{sy:h/GEO[k][1]});y+=h}});
 const mat=glaze(keep),M={};for(const k in by){const m=new THREE.InstancedMesh(keep(GEO[k][0].clone()),mat,by[k].length);m.frustumCulled=false;const c=new THREE.Color();by[k].forEach((p,i)=>{p.i=i;m.setColorAt(i,c.set(p.c||'#ffffff'))});scene.add(m);M[k]=m}
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),e=new THREE.Euler(),v=new V3(),s=new V3(),ax=new V3();
 const C={P,by,M,rims,lx:0,lz:0,amp:.17,fall:null,lid:0,up:0,
  rim:(i,a)=>reach(rims[i],LEDGES[i].a,a),
  /* the whole pile is a rod that bends */
  bend(y,o){const k=clamp(y/TOP,0,1.3),d=C.amp*TOP*Math.pow(k,1.7);o.x=C.lx*d;o.z=C.lz*d;const g=C.amp*1.7*Math.pow(k,.7);o.tx=C.lz*g;o.tz=-C.lx*g;return o},
  /* a slap: the rim dips, the neighbours hear it */
  hit(i,a,f){for(const p of P){if(p.l===i){p.v+=f;p.ja=a}else{const d=Math.abs(p.y-LEDGES[i].y);if(d<3.5){p.dv+=f*.5*(1-d/3.5);p.v+=(R()-.5)*f*.5}}}},rattle(f,y,r=9){for(const p of P)if(Math.abs(p.y-y)<r){p.v+=(R()-.5)*f;p.dv+=R()*f*.6}},
  collapse(){C.fall={t:0}},
  /* one plate stops turning: it leans, thinks about it, and goes down past everybody */
  lose(i,dx,dz){const p=P.find(p=>p.l===i&&p.spin);if(p&&!p.f&&!p.lost)p.lost={t:0,dx,dz}},
  update(dt,S,t){const b={x:0,z:0,tx:0,tz:0};const F=C.fall;if(F)F.t+=dt;for(const p of P){const l=p.l>=0?LEDGES[p.l]:null;p.v+=(-190*p.j-9*p.v)*dt;p.j+=p.v*dt;p.dv+=(-260*p.dy-14*p.dv)*dt;p.dy+=p.dv*dt;
    if(p.lost&&!p.f&&(p.lost.t+=dt)>.55){C.bend(p.y,b);const L=p.lost;p.f={x:b.x+L.dx*.8,y:p.y+p.oy,z:b.z+L.dz*.8,vx:L.dx*7,vy:1.5,vz:L.dz*7,r:p.ry,wr:3,a:p.lean,wa:7,rest:false,solo:true};C.onLose&&C.onLose(p)}
    if(F&&F.t>p.d0||p.f){if(!p.f){C.bend(p.y,b);const a=R()*6.3,w=2+R()*5;p.f={x:p.x+b.x,y:p.y,z:p.z+b.z,vx:Math.sin(a)*w+C.lx*6,vy:R()*3,vz:Math.cos(a)*w+C.lz*6,r:R()*6,wr:(R()-.5)*9,a:0,wa:(R()-.5)*8,rest:false}}const f=p.f;if(!f.rest){f.vy-=34*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.r+=f.wr*dt;f.a+=f.wa*dt;const d=Math.hypot(f.x,f.z),gy=C.heap(d)*(.55+.45*Math.sin(p.ph*7));if(f.y<gy&&f.vy<0){C.onCrash&&C.onCrash(p,f);if(f.n||p.k==='blob'){f.rest=true;f.y=gy;f.a=(p.ph%1-.5)*2.6}else{f.n=1;f.y=gy;f.vy*=-.18;f.vx*=.4;f.vz*=.4;f.wa*=.4}}}
     e.set(f.a,f.r,f.a*.7);q.setFromEuler(e);m4.compose(v.set(f.x,f.y,f.z),q,s.set(p.s,p.sy,p.s));M[p.k].setMatrixAt(p.i,m4);continue}
    let ry=p.ry,x=p.x,z=p.z,sy_=0;if(l&&l.kind==='bowl')ry+=(l.turn||0);C.bend(p.y,b);ax.set(b.tx+p.tx+Math.sin(t*30+p.ph)*p.j*.02,0,b.tz+p.tz);
    if(p.spin){/* it turns, it wobbles; with somebody on it the whole plate goes down on that side and up again */const q=p.spin,me=S.at===p.l&&S.mode==='sit';q.v+=((p.lost?1.5:me?4.5:11+p.ph%3)-q.v)*Math.min(1,dt*(p.lost?5:1.6));p.ry=(p.ry+q.v*dt)%6.2832;q.p+=dt*(p.lost?9:5.2);q.a+=((p.lost?.42:me?.015:.10)-q.a)*Math.min(1,dt*(p.lost?4:3));const w=me?-S.dy/p.s:0;q.k=me?w:q.k*Math.max(0,1-dt*3)+0;if(me)q.d=S.a;else if(q.k)q.k*=1;const on=me?w:q.k*Math.cos((S.mt)*9);/* a plate on a stick does not lean with the pile */ax.x+=Math.cos(q.d||0)*on+Math.cos(q.p)*q.a-b.tx;ax.z-=Math.sin(q.d||0)*on+Math.sin(q.p)*q.a+b.tz;p.lean=.5;p.oy=0;if(p.lost){const u=p.lost.t/.55;p.oy=-1.2*u*u;ax.x+=p.lost.dz*u*u*.9;ax.z-=p.lost.dx*u*u*.9}sy_=p.oy}
    if(l&&p.ja!==undefined){/* down where it was hit */ax.x+=Math.cos(p.ja)*p.j*.10;ax.z-=Math.sin(p.ja)*p.j*.10}else ax.x+=p.j*.05;
    e.set(ax.x,0,ax.z);q.setFromEuler(e);if(rims[p.l]&&rims[p.l].fork===p){q2.setFromAxisAngle(v.set(0,1,0),ry);q.multiply(q2);q2.setFromAxisAngle(v.set(1,0,0),-.10+p.j*.55);q.multiply(q2)}else{q2.setFromAxisAngle(v.set(0,1,0),ry);q.multiply(q2)}
    let y=p.y+p.dy+sy_;if(p.y>LEDGES[POT].y-.05){y+=C.up;if(p.lid)y+=C.lid}m4.compose(v.set(x+b.x,y,z+b.z),q,s.set(p.s,p.sy,p.s));M[p.k].setMatrixAt(p.i,m4)}
   for(const k in M)M[k].instanceMatrix.needsUpdate=true},heap:d=>Math.max(.05,3.4-d*.42)};
 for(const p of P)p.d0=.0+Math.pow(p.y/TOP,1)*.55+((p.ph*13)%1)*.16;return C}
export const reach=(r,la,a)=>{const d=a-la;if(!r.off)return r.r;const s=r.off*Math.sin(d);return r.off*Math.cos(d)+Math.sqrt(Math.max(.01,r.r*r.r-s*s))};
