/* The growing moment, live: its own little scene drawn on the game's canvas instead of the valley.
   Stand, gather light (motes spiral in), swell into a bright shape, flash, and there is the grown one.
   createGrow(G,{from,to,colors}) -> {update(dt), t, swap, end(), stage} ; onSwap runs at the flash, when the buddy's data should change. */
import {THREE,clamp,damp,rng} from '../core/kit.js';import {TYPES,sp} from '../core/data.js';
export const TIMES={gather:.7,swell:2.5,flash:3.7,show:3.95,name:4.5,panel:5.2};
const ease=k=>k*k*(3-2*k),back=k=>1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2);
export function createGrow(G,{from,to,onSwap}){
 const R=G.renderer,old=G.draw,ty=TYPES[sp(to).t[0]],scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.1,200),rnd=rng(from.length*97+to.length*13+7);
 const S={t:0,swapped:false,alive:true,shiftX:0,shiftY:0};let a=null,b=null;
 const sun=new THREE.DirectionalLight('#fff4dc',2.6),rim=new THREE.DirectionalLight('#8fc0ff',.9);sun.position.set(3,5,6);rim.position.set(-4,2,-3);scene.add(new THREE.HemisphereLight('#f4faff','#8a9a78',1.9),sun,rim);
 try{a=G.creatures.make(from,{dark:0,parent:scene});b=G.creatures.make(to,{dark:0,parent:scene})}catch(e){for(const m of[a,b])try{m&&m.dispose()}catch(x){}throw e}
 for(const m of[a,b]){if(m.root.parent!==scene)scene.add(m.root);m.root.position.set(0,0,0);m.root.rotation.y=.42;m.setMove&&m.setMove(0,{})}b.root.visible=false;
 /* how much room each needs */
 const room=m=>{m.root.visible=true;m.root.updateMatrixWorld(true);const B=new THREE.Box3().setFromObject(m.mesh||m.root,false),s=B.getSize(new THREE.Vector3());return{h:Math.max(m.height||1,s.y||0,.4),w:Math.max(.5,Math.min(Math.hypot(s.x,s.z)*.86,Math.max((m.height||1)*1.7,/* a hole in the road is all width: never past the edges */s.x*.84)))}},A=room(a),Bz=room(b);b.root.visible=false;const ratio=Bz.h/A.h;
 /* the sky behind: rays in its own colour, brighter as the light gathers */
 const C=h=>{const v=parseInt(h.slice(1),16);return new THREE.Vector3((v>>16)/255,(v>>8&255)/255,(v&255)/255)};
 const bg=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{c:{value:C(ty.c)},l:{value:C(ty.l)},d:{value:C(ty.d)},o:{value:new THREE.Vector2(.5,.5)},asp:{value:1},spin:{value:0},lit:{value:0},glow:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 v;uniform vec3 c,l,d;uniform vec2 o;uniform float asp,spin,lit,glow;void main(){vec2 p=(v-o)*vec2(asp,1.);float r=length(p)/max(1.,asp*.7),a=atan(p.y,p.x)+spin;float w=max(fwidth(a)*step(fwidth(a),1.),.002)*6.;float s=smoothstep(-w,w,sin(a*10.));vec3 dark=mix(d*.42,d*.16,smoothstep(.0,.9,r)),ray=mix(dark*1.35,mix(c,l,s),lit);vec3 k=mix(mix(dark,dark*1.5,s*.5),ray,lit);k=mix(k,vec3(1.,.96,.74),glow*exp(-r*r*mix(26.,7.,glow)));gl_FragColor=vec4(k,1.);}`});
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),bg);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
 const shade=new THREE.Mesh(new THREE.CircleGeometry(1,36).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:.5}},vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k;void main(){gl_FragColor=vec4(.04,.03,.08,k*smoothstep(1.,.2,length(v)));}'}));shade.position.y=.005;scene.add(shade);
 /* motes: in while it gathers, out when it bursts */
 const N=150,geo=new THREE.BufferGeometry(),pos=new Float32Array(N*3),siz=new Float32Array(N),col=new Float32Array(N*3),seed=[];for(let i=0;i<N;i++){seed.push([rnd()*6.28,rnd(),rnd(),rnd()]);const q=C(['#fff3b0','#ffd23f',ty.l,'#ffffff'][i%4]);col.set([q.x,q.y,q.z],i*3)}
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('s',new THREE.BufferAttribute(siz,1));geo.setAttribute('q',new THREE.BufferAttribute(col,3));
 const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{px:{value:1}},vertexShader:'attribute float s;attribute vec3 q;varying vec3 c;uniform float px;void main(){c=q;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=s*px/-m.z;}',fragmentShader:'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,r);gl_FragColor=vec4(c*a*a*1.3+a*a*a*a*.6,a);}'}),pts=new THREE.Points(geo,pm);pts.frustumCulled=false;pts.renderOrder=6;scene.add(pts);
 const snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}};const H0=A.h*.5+Bz.h*.5,W0=A.w*.5+Bz.w*.5;let zoomH=H0,zoomW=W0,played=0,cue=0;
 const white=(m,k,dt)=>{if(m.flash&&k>.01)m.flash('#fff6cc',Math.sqrt(k/.85)+dt*5.5)};
 S.update=dt=>{if(!S.alive)return;dt=Math.min(dt,.05);const T=TIMES,t=S.t+=dt,g=clamp((t-T.gather)/(T.swell-T.gather),0,1),w=clamp((t-T.swell)/(T.flash-T.swell),0,1),o=clamp((t-T.show)/.9,0,1);
  if(cue<1&&t>.3){cue=1;a.play&&a.play('notice')}if(cue<2&&t>T.gather){cue=2;snd('charge',{vol:.5})}
  /* its own 'grow' move crouches, gathers and is all light 1.6 s later: right at the flash */
  if(!played&&t>T.flash-1.66){played=1;const n=a.play&&a.play('grow');if(!n&&a.play)a.play('happy')}if(cue<3&&t>T.flash-1.1){cue=3;snd('grow')}
  /* the small one: brightens from inside, then swells with the light, in three breaths, to the size it is about to be */
  if(!S.swapped){white(a,g*g*.45+w*1.1,dt);const br=1+Math.sin(t*(7+w*16))*.035*(g+w),k=1+(ratio*.96-1)*ease(w);a.root.scale.set(k/Math.sqrt(br),k*br,k/Math.sqrt(br));a.root.position.y=ease(g)*.05*A.h+w*.06*Bz.h;a.update(dt)}
  if(!S.swapped&&t>=T.flash){S.swapped=true;a.root.visible=false;b.root.visible=true;snd('join');G.input.rumble&&G.input.rumble(.8,.3);onSwap&&onSwap()}
  if(S.swapped){const k=clamp((t-T.flash)/.42,0,1),wh=1-clamp((t-T.show)/.55,0,1);if(wh>0)white(b,wh,dt);const q=.82+.18*back(k);b.root.scale.set(q*(1+(1-k)*.12),q,q*(1+(1-k)*.12));b.root.position.y=(1-ease(clamp((t-T.show)/.3,0,1)))*.06*Bz.h;
   if(played===1&&t>=T.show+.15){played=2;const n=sp(to).temper==='fierce'?'roar':'happy';b.play&&b.play(n);if(n==='roar')snd('growl')}
   if(played===2&&t>T.panel+2.2){played=3;b.play&&b.play('happy')}b.root.rotation.y=.42+Math.sin(Math.max(0,t-T.panel)*.55)*.3;b.update(dt)}
  bg.uniforms.lit.value=ease(o);bg.uniforms.glow.value=clamp(g*.35+w*.65,0,1)*(1-o*.45);bg.uniforms.spin.value+=dt*(.05+g*.25+w*2.2)*(1-o*.93);
  const cy=(S.swapped?Bz.h:A.h+(Bz.h-A.h)*ease(w))*.5,rad=Bz.h*1.5;for(let i=0;i<N;i++){const[an,u,v,q]=seed[i];let r,y,s,ang;if(!S.swapped){const p=(t*.62+u)%1,on=clamp((t-T.gather*.4-u*.8)/.5,0,1)*clamp((T.flash-t)/.25,0,1);r=rad*(1-p)*(1-p)+.02;ang=an+p*3.4+t*.5;y=cy+(v-.42)*rad*1.6*(1-p);s=(.05+.09*q)*on*Math.sin(p*3.14)*(1+w)}
    else{const e=t-T.flash,p=clamp(e/(1.1+u),0,1);r=(.2+rad*1.7*(1-Math.pow(1-p,3))*(.4+.6*q));ang=an+p*.5;y=cy+(v-.3)*rad*1.9*(1-Math.pow(1-p,2))-p*p*.5*rad*.8;s=(.07+.12*q)*(1-p)}
    pos[i*3]=Math.cos(ang)*r;pos[i*3+1]=y;pos[i*3+2]=Math.sin(ang)*r;siz[i]=s*Bz.h}
  geo.attributes.position.needsUpdate=geo.attributes.s.needsUpdate=true;
  shade.scale.setScalar((S.swapped?Bz.w:A.w*(1+(ratio-1)*ease(w)))*.52);shade.material.uniforms.k.value=.5*(1-w*.6*(S.swapped?0:1));
  zoomH=damp(zoomH,(w>0&&!S.swapped?Math.max(H0,Bz.h*(1+.42*ease(clamp((w-.25)/.55,0,1)))):S.swapped?Bz.h*1.06:H0),t>T.show?5:9,dt);zoomW=damp(zoomW,w>0?Bz.w*1.06:W0,6,dt)};
 /* free: the part of the screen nothing covers, in CSS pixels [left, top, width, height]; the buddy glides to its middle */
 let fr=null;S.free=(l,t,w,h,dt)=>{if(!fr)fr=[l,t,w,h];else{const n=[l,t,w,h];for(let i=0;i<4;i++)fr[i]=damp(fr[i],n[i],6,dt)}};
 const cc=new THREE.Color();
 function draw(){if(!S.alive)return old();const W=innerWidth,H=innerHeight,f=fr||[0,0,W,H],ppm=Math.min(f[3]*.8/zoomH,f[2]*.8/zoomW),d=H/(2*Math.tan(12*Math.PI/180)*ppm);cam.aspect=W/H;cam.position.set(0,zoomH*.5+d*.13,d*.9915);cam.lookAt(0,zoomH*.5,0);cam.setViewOffset(W,H,Math.round(W/2-(f[0]+f[2]/2)),Math.round(H/2-(f[1]+f[3]/2)),W,H);cam.updateMatrixWorld();
  bg.uniforms.asp.value=W/H;bg.uniforms.o.value.set((f[0]+f[2]/2)/W,1-(f[1]+f[3]/2)/H);pm.uniforms.px.value=ppm*R.getPixelRatio()*d;
  const tm=R.toneMapping,sh=R.shadowMap.autoUpdate,ac=R.autoClear,al=R.getClearAlpha();R.getClearColor(cc);R.toneMapping=THREE.NoToneMapping;R.shadowMap.autoUpdate=false;R.autoClear=true;R.setRenderTarget(null);R.setClearColor(0x101820,1);R.render(scene,cam);R.toneMapping=tm;R.shadowMap.autoUpdate=sh;R.autoClear=ac;R.setClearColor(cc,al)}
 G.draw=draw;
 S.end=()=>{if(!S.alive)return;S.alive=false;if(G.draw===draw)G.draw=old;for(const m of[a,b])try{m.dispose()}catch(e){}geo.dispose();pm.dispose();bg.dispose();sky.geometry.dispose();shade.geometry.dispose();shade.material.dispose()};
 return S}
