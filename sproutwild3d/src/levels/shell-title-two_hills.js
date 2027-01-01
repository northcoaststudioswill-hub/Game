/* TWO HILLS, the title: a sunny postcard. Two green hills by the sea that breathe. Nobody says anything about them. PLAY is a deck chair, WHO GOES IN a towel, BEST RUN is written in the sand. */
import {THREE,part,merge,box,ball,cyl,cone,tor,rng,clamp,lerp,damp,MAT,GLOWMAT} from '../core/kit.js';import {titleBase,sec} from './shell-title.js';import {word,label} from './shell-letters.js';
const V3=THREE.Vector3,RED='#ff5d5a',CR='#fff4d6';
export function makeTitle(G,game,snd){const T=titleBase(G,{colors:game.colors}),{scene,cam,keep}=T,R=rng(5);
 /* sky and sea in one sheet behind everything */
 const skyM=keep(new THREE.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{h:{value:.6},t:{value:0},a:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`uniform float h,t,a;varying vec2 v;
  float cl(vec2 p,vec2 c,float s){p=(p-c)/s;float d=1e3;d=min(d,length(p)-.5);d=min(d,length(p-vec2(.62,-.12))-.38);d=min(d,length(p+vec2(.6,.14))-.34);d=min(d,length(p-vec2(1.05,-.24))-.22);d=max(d,-.42-p.y);return 1.-smoothstep(-.02,.02,d);}
  void main(){vec3 c;if(v.y>h){float k=(v.y-h)/(1.-h);c=mix(vec3(1.,.93,.74),vec3(.33,.76,.93),smoothstep(0.,.55,k));c=mix(c,vec3(.13,.55,.84),smoothstep(.4,1.,k));vec2 p=vec2((v.x-.5)*a,v.y);c+=vec3(1.,.8,.4)*.5*exp(-length(p-vec2(a*.34,.93))*5.);
   float m=0.;m=max(m,cl(p,vec2(-.42*a+mod(t*.006,.3),h+.10+.0*a),.12));m=max(m,cl(p,vec2(.30*a+t*.004,h+.19),.09));m=max(m,cl(p,vec2(-.05*a-t*.003,h+.045),.06));c=mix(c,vec3(1.,.99,.95),m*.95);}
   else{float k=(h-v.y)/h;c=mix(vec3(.10,.56,.75),vec3(.16,.75,.78),smoothstep(0.,.34,k));float w=sin(v.x*a*90.+sin(v.y*260.+t)*2.)*sin(v.y*420./(1.+k*9.)-t*1.6);c+=vec3(.5,.6,.5)*smoothstep(.72,1.,w)*(1.-smoothstep(.0,.4,k))*.7;}
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`})),sky=new THREE.Mesh(keep(new THREE.PlaneGeometry(2,2)),skyM);sky.frustumCulled=false;sky.renderOrder=-9;scene.add(sky);
 const hemi=new THREE.HemisphereLight('#ffffff','#e8b888',2.0),sun=new THREE.DirectionalLight('#fff0cc',2.5);sun.position.set(5,9,7);scene.add(hemi,sun);
 /* the hills. Each hangs on a slow spring of its own */
 const HX=2.75,HR=3.0,HH=3.1,dome=r=>HH*Math.pow(Math.max(0,1-r*r/(HR*HR)),.62),hillG=(()=>{const g=new THREE.CircleGeometry(HR,56,0,Math.PI*2),rings=[];const p=[],ix=[],N=40,M=16;p.push(0,HH,0);for(let j=1;j<=M;j++)for(let i=0;i<N;i++){const r=HR*Math.pow(j/M,.8),a=i/N*6.2832;p.push(Math.cos(a)*r,dome(r),Math.sin(a)*r)}for(let i=0;i<N;i++)ix.push(0,1+(i+1)%N,1+i);for(let j=0;j<M-1;j++)for(let i=0;i<N;i++){const a=1+j*N+i,b=1+j*N+(i+1)%N;ix.push(a,b,a+N,b,b+N,a+N)}g.dispose();const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();return q})();
 const bloom=(px,pz,s,c)=>{const y=dome(Math.hypot(px,pz));return[...[0,1,2,3,4].map(i=>part(ball(.085*s,1),c,{p:[px+Math.cos(i*1.257)*.10*s,y+.03,pz+Math.sin(i*1.257)*.10*s],s:[1,.55,1]})),part(ball(.07*s,1),'#ffd23c',{p:[px,y+.06,pz],s:[1,.7,1]})]};
 const hills=[-1,1].map((s,n)=>{const ps=[part(hillG.clone(),(x,y,z,nx,ny,nz)=>new THREE.Color('#1f9f8a').lerp(new THREE.Color('#7fe07a'),clamp(y/HH*.85+ny*.15,0,1)))];for(let i=0;i<26;i++){const a=R()*6.283,r=HR*Math.sqrt(R())*.93;ps.push(...bloom(Math.cos(a)*r,Math.sin(a)*r,.8+R()*.6,R()<.42?RED:'#ffffff'))}for(let i=0;i<30;i++){const a=R()*6.283,r=HR*Math.sqrt(R())*.95,x=Math.cos(a)*r,z=Math.sin(a)*r;ps.push(part(cone(.05,.22,4),'#1c8f7c',{p:[x,dome(r)+.08,z],r:[0,R()*3,(R()-.5)*.5]}))}
  if(n===0){/* a cow. It has seen worse */const y=dome(.9)-.02,c=(x,y2,z)=>Math.sin(x*9+1)*Math.cos(z*8+y2*7)>.15?'#4a3a40':'#fffaf0';ps.push(part(new THREE.CapsuleGeometry(.19,.34,4,10),c,{p:[.1,y+.42,.75],r:[0,0,Math.PI/2]}),part(ball(.15,2),'#fffaf0',{p:[-.32,y+.54,.80]}),part(ball(.09,1),'#ffb0a8',{p:[-.42,y+.50,.84]}),...[[-.08,.65],[-.08,.85],[.28,.65],[.28,.85]].map(q=>part(cyl(.035,.035,.3,5),'#4a3a40',{p:[q[0],y+.14,q[1]]})))}
  else{const y=dome(1.2);ps.push(part(cyl(.035,.035,.9,5),'#8a5a3a',{p:[-.1,y+.35,1.1]}),part(box(.78,.30,.05),'#d8a868',{p:[-.1,y+.72,1.14],r:[0,0,-.06]}),part(box(.5,.05,.02),'#7a4a2a',{p:[-.12,y+.76,1.17],r:[0,0,-.06]}),part(box(.36,.05,.02),'#7a4a2a',{p:[-.14,y+.67,1.17],r:[0,0,-.06]}))}
  const m=new THREE.Mesh(keep(merge(ps)),MAT);m.position.set(s*HX,0,0);scene.add(m);return{m,q:0,v:0,s}});hillG.dispose();
 /* the beach: sand with a wet edge, shells, a path into the valley between */
 const bg=new THREE.PlaneGeometry(26,17,40,26);bg.rotateX(-Math.PI/2);{const p=bg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)+5.6;p.setXYZ(i,x,.05*Math.sin(x*1.3+z)*Math.sin(z*.9)-(Math.abs(x)>6?(Math.abs(x)-6)*.12:0),z)}bg.computeVertexNormals()}
 T.add(merge([part(bg,(x,y,z)=>{const k=Math.abs(x)<.55+.2*Math.sin(z*.9)&&z<4?.8:0;return new THREE.Color('#f6c88c').lerp(new THREE.Color('#ffe3b0'),clamp(.45+.45*Math.sin(x*1.7+z*1.1)*Math.sin(z*1.4),0,1)).lerp(new THREE.Color('#fff0cc'),k)})]));
 /* a cable over everything, naturally: bunting between two poles */
 /* ---- PLAY: a deck chair ---- */
 const chair=new THREE.Group(),wd='#c98a4e';{const ps=[];for(const s of[-1,1])ps.push(part(box(.11,2.35,.11),wd,{p:[s*1.12,.98,-.12],r:[-.42,0,0]}),part(box(.11,1.75,.11),wd,{p:[s*1.0,.62,.02],r:[.62,0,0]}));ps.push(part(cyl(.07,.07,2.42,8),wd,{p:[0,2.02,-.58],r:[0,0,Math.PI/2]}),part(cyl(.07,.07,2.42,8),wd,{p:[0,.36,.52],r:[0,0,Math.PI/2]}));
  const c=new THREE.PlaneGeometry(1.98,1.92,18,12),p=c.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/1.92+.5,sag=Math.sin(y*Math.PI);p.setXYZ(i,p.getX(i),lerp(.38,2.02,y)-.03*sag,lerp(.56,-.54,y)-sag*.20)}c.computeVertexNormals();ps.push(part(c.toNonIndexed(),(x)=>Math.abs(x)>.80?RED:Math.abs(x)>.66?'#ffffff':'#fff0c4'));
  chair.add(new THREE.Mesh(keep(merge(ps)),(()=>{const m=MAT.clone();m.side=THREE.DoubleSide;return keep(m)})()));
  const w=word('PLAY',{r:.17,style:'round',gap:.14});for(const q of w){const m=new THREE.Mesh(keep(part(q.geo,RED)),MAT);m.scale.set(.38,.42,.38);m.position.set(q.x*.38,1.22,.02);m.rotation.x=-.5;chair.add(m)}}scene.add(chair);
 /* ---- WHO GOES IN: a towel ---- */
 const towel=new THREE.Group();{const g=new THREE.PlaneGeometry(1.9,2.3,10,14),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.05+.02*Math.sin(p.getX(i)*5)+.02*Math.sin(p.getY(i)*6+1));g.rotateX(-Math.PI/2);g.computeVertexNormals();towel.add(new THREE.Mesh(keep(part(g,(x,y,z)=>{const k=Math.abs(z)>1.0?0:Math.floor((z+3)/.38)%2;return Math.abs(z)>1.0?'#ffffff':k?'#3cc6bc':'#fff4d6'})),MAT))}scene.add(towel);
 const nW=keep(label('WHO GOES IN',{color:'#7a3a2a',size:60,h:.40})),nN=keep(label('PECKLET',{color:'#ffffff',bg:'#1f8f86',size:60,h:.48}));towel.add(nW,nN);
 /* ---- BEST RUN: drawn in the sand with a stick ---- */
 const sand=new THREE.Group(),sB=keep(label('BEST RUN',{color:'#a8683a',size:66,h:.42})),sT=keep(label('...',{color:'#a8683a',size:80,h:.62})),sN=keep(label('nobody yet',{color:'#a8683a',size:56,h:.36}));for(const[m,y,z]of[[sB,.80,-.1],[sT,.30,.2],[sN,.10,.62]]){m.rotation.x=-.45;m.position.set(0,y,z);sand.add(m)}
 {const h=[];for(let i=0;i<40;i++){const a=i/40*6.283;h.push([Math.cos(a)*1.25,Math.sin(a)*1.05+.45])}const ps=h.map(([x,z],i)=>part(ball(.05,0),'#e0a868',{p:[x*(1+.03*Math.sin(i*2.3)),.04,z],s:[1.7,.5,1]}));ps.push(part(cyl(.035,.03,1.1,6),'#a87a4a',{p:[1.28,.32,.55],r:[.5,0,-.5]}));sand.add(new THREE.Mesh(keep(merge(ps)),MAT))}scene.add(sand);
 /* logo */
 const opt={r:.205,style:'round',gap:.10,colour:i=>i%2?'#ff7a5a':RED,edge:{w:.07,c:'#ffffff',back:.16}},A=T.line('TWO',opt,1),B=T.line('HILLS',opt,1);
 const ringG=keep(new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2)),ring=new THREE.Mesh(ringG,keep(new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.0,depthWrite:false})));ring.position.y=.12;scene.add(ring);
 const blob=new THREE.Mesh(keep(new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2)),keep(new THREE.MeshBasicMaterial({color:'#5a3020',transparent:true,opacity:.28,depthWrite:false})));scene.add(blob);
 const GOALS=['12 in a row','pop all 10','find all 3 ;'];T.spot=new V3();let goal=0,goalT=0,cs=1,cv=0,go=-1,by=0,bv=0,bsq=0,bsv=0,air=0,play1=0,k0=1;const bh=()=>k0*1.55;
 T.layout=a=>{const tall=a<1,K=tall?1:Math.min(1,a/1.7);if(tall){cam.fov=40;const w=Math.max(8,17.2*a),z=w/(2*Math.tan(Math.PI/9)*a);cam.position.set(0,6.4,z);cam.lookAt(0,3.6,0);skyM.uniforms.h.value=.50;k0=1;
   chair.position.set(0,0,5.0);chair.scale.setScalar(.98);towel.position.set(-1.28,0,8.7);sand.position.set(1.34,.05,8.5);sand.scale.setScalar(.92);towel.scale.setScalar(.95);nW.rotation.x=nN.rotation.x=-.9;nW.position.set(0,.46,1.30);nN.position.set(0,.22,1.95);
   const s1=5.9/A.width,s2=7.1/B.width,y1=9.0,y2=6.55;put(A,s1,0,y1,1);put(B,s2,0,y2,1)}
  else{cam.fov=28;const h=9.2,z=h/(2*Math.tan(14*Math.PI/180));const zz=Math.max(z,16.5/(2*Math.tan(14*Math.PI/180)*a));cam.position.set(0,4.1,zz);cam.lookAt(0,2.35,0);skyM.uniforms.h.value=.60;k0=.95;
   chair.position.set(0,0,5.0);chair.scale.setScalar(.92);towel.position.set(-3.7,0,6);sand.position.set(4.9,.05,5.6);sand.scale.setScalar(1);towel.scale.setScalar(1);nW.rotation.x=nN.rotation.x=-.6;nN.position.set(1.62,.55,.3);nW.position.set(1.62,1.18,.3);
   const s=1.5,g=.9,W=A.width*s+B.width*s+g,x=-W/2;put(A,s,x+A.width*s/2,5.0,1);put(B,s,x+A.width*s+g+B.width*s/2,5.0,1)}
  T.spot.copy(towel.position).add(new V3(0,.06,-.15));skyM.uniforms.a.value=a;
  T.items=[{id:'play',hit:{p:chair.position.clone().add(new V3(0,1.1*chair.scale.x,0)),w:2.6,h:2.5}},{id:'who',hit:{p:towel.position.clone().add(new V3(tall?0:.6,.6,.6)),w:tall?2.4:3.6,h:2.6}},{id:'best',hit:{p:sand.position.clone().add(new V3(0,.2,.1)),w:2.5,h:tall?2.0:1.6}}]};
 const put=(l,s,x,y,z)=>{for(const q of l){q.s=s;q.p.set(x+q.x*s,y+Math.sin(q.i*1.9)*.10*s,z);q.rz=Math.sin(q.i*2.7)*.06}};
 T.names=()=>{const b=T.best;nN.set(T.B?T.B.species:'?');if(nN.scale.x>2.05)nN.scale.multiplyScalar(2.05/nN.scale.x);sT.set(b&&b.time?sec(b.time):'- -');/* the three hearts, then by turns what each empty one is for */
  const M=b&&b.time&&b.marks,todo=M?GOALS.filter((g,i)=>!M[i]):[],n=goal%(todo.length+1);sN.set(b&&b.time?(M?(n?'\u2661 '+todo[n-1]:M.map(m=>m?'\u2665':'\u2661').join(' ')):b.note||'by you'):'nobody yet');if(sN.scale.x>2.35)sN.scale.multiplyScalar(2.35/sN.scale.x)};
 T.onLand=(l,v)=>{const h=hills[l.p.x<0?0:1];h.v-=Math.min(5,v*.16);snd.play('bounce',{vol:.75,rate:l.p.x<0?.75:1.02})};
 T.enter=()=>{if(!T.hushed)T.drop();by=4.4;bv=-11;air=1;snd.play('gull',{vol:.4})};
 T.poof=()=>{const p=T.spot;for(let i=0;i<14;i++){const a=i/14*6.28;G.creatures.motes.emit(p.x+Math.cos(a)*.4,p.y+.5,p.z+Math.sin(a)*.4,Math.cos(a)*1.4,.8,Math.sin(a)*1.4,.45,.22,.5,.05,0,'#fff4d6',.1)}by=1.4;bv=2;air=1;snd.play('pop',{vol:.9})};
 T.press=i=>{if(i===0){cv=-9;go=0;snd.play('bounce',{vol:1,rate:.8});snd.play('ui_ok')}else if(i===1){snd.play('ui_move')}else{snd.play('ui_move');sand.userData.k=1;goal++;goalT=-.8;T.names()}};
 T.leave=B=>{T.here=false};T.tune='ttl_hills';T.music=()=>snd.music('ttl_hills');
 T.going=()=>go>.62;T.reset=()=>{go=-1;T.eye=null;T.rest()};
 T.update=dt=>{if(!T.asp)T.size();T.t+=dt;if(T.best&&T.here&&(goalT+=dt)>2.2){goalT=0;goal++;T.names()}const t=T.t;skyM.uniforms.t.value=t;T.spring(dt);
  for(const h of hills){h.v+=(-95*h.q-2.6*h.v)*dt;h.q=clamp(h.q+h.v*dt,-.3,.3);const b=.018*Math.sin(t*1.9+(h.s>0?.5:0)),s=1+h.q+b;h.m.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));h.m.rotation.z=h.q*.18*h.s;h.m.position.x=h.s*HX}
  for(const l of T.letters){const s=1+l.sq+.018*Math.sin(t*2.1+l.i*.8),k=l.s,w=1/Math.sqrt(s);l.m.position.set(l.p.x,l.p.y+l.y+(s-1)*.5*k+.07*Math.sin(t*1.5+l.i*.7),l.p.z);l.m.scale.set(k*w,k*s,k*w);l.m.rotation.set(0,.10*Math.sin(t*.9+l.i),l.rz+.02*Math.sin(t*1.7+l.i))}
  cv+=(-260*(cs-1)-11*cv)*dt;cs=clamp(cs+cv*dt,.6,1.4);const q0=T.layoutScale||chair.scale.x;chair.scale.y=q0*cs*(1+(T.sel===0?.02*Math.sin(t*4):0));
  const it=T.items[T.sel];ring.material.opacity=damp(ring.material.opacity,T.here&&T.pad&&it?.75:0,10,dt);if(it){ring.position.set(it.hit.p.x,.13,it.hit.p.z);ring.scale.setScalar(1.45+.06*Math.sin(t*5))}
  /* the one who lives here */
  const B=T.B;if(B&&T.here){const p=V.copy(T.spot);if(go>=0){go+=dt;/* a run, a jump, and up out of the picture onto the hill */const k=clamp(go/.62,0,1);p.lerp(V2.set(hills[0].m.position.x+.4,2.6,1.5),ein(k));p.y+=Math.sin(k*Math.PI)*3.2;T.eye=(T.eye||new V3()).copy(p);B.stand(p,Math.PI*(1+k*2),bh()*(1-.25*k),.15);B.kick=.6;B.update(dt,0,{air:1});if(go<.6&&go>.55)hills[0].v=-3}
   else{if(air){bv-=26*dt;by+=bv*dt;if(by<=0){by=0;air=0;bsv=-5.5;snd.play('land',{vol:.8});B.c.play('happy');cv-=1.2}}bsv+=(-300*bsq-13*bsv)*dt;bsq=clamp(bsq+bsv*dt,-.35,.3);p.y+=by;B.kick=0;B.stand(p,.22+.18*Math.sin(t*.4),bh(),bsq);B.update(dt,0,air?{air:1}:undefined);play1-=dt;if(play1<0){play1=5+R()*4;if(!air)B.c.play(['happy','eat','notice'][R()*3|0])}}
   blob.visible=go<0;blob.position.set(T.spot.x,.125,T.spot.z);const r=B.wide*bh()*.95*(1-.1*by);blob.scale.set(Math.max(.1,r),1,Math.max(.1,r*.8))}else blob.visible=false};
 const V=new V3(),V2=new V3(),ein=x=>x*x;T.size();T.names();return T}
