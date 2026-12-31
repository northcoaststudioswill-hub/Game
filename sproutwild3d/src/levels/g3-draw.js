/* TWO HILLS, the picture: scene, sky, the one you are, the camera nobody has to think about. createDraw(G,S,species) -> {on(name,a,b,c),update(dt,k),draw(),dispose()} */
import {THREE,part,rng,clamp,lerp,damp,angDiff} from '../core/kit.js';import {sp,TYPES} from '../core/data.js';import {airPose} from './level-pose.js';
import {createIsland,SUN} from './g3-island.js';import {createThings} from './g3-things.js';import {ground,F,HILL,PLUG,TOES,STEP} from './g3-rules.js';
const V3=THREE.Vector3,PI=Math.PI,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export function createDraw(G,S,species){const scene=new THREE.Scene(),isl=createIsland(),U=isl.U,spec=sp(species),rnd=rng(9),kin=TYPES[spec.t[0]].l,trash=[],keep=x=>{trash.push(x);return x};
 const things=createThings(isl);scene.add(isl.group,isl.sea,things.group);
 const sky=new THREE.Mesh(keep(new THREE.PlaneGeometry(2,2)),keep(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{h:{value:.5}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`varying vec2 v;uniform float h;void main(){float y=v.y-h;vec3 c=mix(vec3(1.,.941,.824),vec3(.70,.90,.96),smoothstep(.0,.16,y));c=mix(c,vec3(.36,.72,.94),smoothstep(.10,.5,y));gl_FragColor=vec4(c,1.);
 }`})));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
 const hemi=new THREE.HemisphereLight('#fff6ea','#d79a86',2.0),sun=new THREE.DirectionalLight('#fff3da',2.5);sun.position.copy(SUN).multiplyScalar(20);scene.add(hemi,sun);
 /* ---- the one you are ---- */
 const big=spec.h>1.5,want=Math.min(2.5,spec.h*(spec.h<1?1.38:1.06)),heavy=big?1.3:.92,c=G.creatures.make(species,{scale:want/spec.h,parent:scene}),R=c.root;R.rotation.order='YXZ';const pose=airPose(c),motes=G.creatures.motes,home=motes.mesh.parent;scene.add(motes.mesh);
 /* a thin light line round it, wider the higher you are: from up there it would be lost against the sea */
 const oW={value:.0},pale=(()=>{const a=c.mesh.geometry.attributes.color;if(!a)return big;let s=0,n=0;for(let i=0;i<a.count;i+=7){s+=a.getX(i)*.35+a.getY(i)*.5+a.getZ(i)*.15;n++}return s/n>.34})(),oM=keep(new THREE.MeshBasicMaterial({color:pale?'#5a2036':'#ffffff',side:THREE.BackSide,toneMapped:false}));oM.onBeforeCompile=s=>{s.uniforms.oW=oW;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float oW;').replace('#include <begin_vertex>','vec3 transformed=position+normal*oW;')};const ol=new THREE.SkinnedMesh(c.mesh.geometry,oM);ol.bind(c.mesh.skeleton,c.mesh.bindMatrix);ol.frustumCulled=false;ol.castShadow=false;R.add(ol);
 const cam=new THREE.PerspectiveCamera(50,1,.5,400);
 /* the warm wind out of the crack */
 const wind=new THREE.Mesh(keep(new THREE.CylinderGeometry(3.4,1.0,9,24,1,true)),keep(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:0},t:U.uT},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k,t;void main(){float s=.55+.45*sin(v.x*50.+sin(v.y*7.-t*5.)*1.4);gl_FragColor=vec4(vec3(1.,.62,.22)*k*s*pow(1.-v.y,1.6)*.55,1.);}'})));wind.position.set(0,5.2,0);wind.scale.set(.7,1,1.25);wind.visible=false;scene.add(wind);
 const D={scene,cam,creature:c,isl,things,k:0,yaw:0,sq:0,shake:0,x:S.x,y:S.y,z:S.z,gone:0,roll:0,sfx:null,look:new V3(),dist:0,pitch:0,cx:0,cy:0,cz:0,rev:0,beat:0,dented:0,sw:0};let sv=0,pit=0,rol=0,flip=0,flips=0,fT=1,ft=0,t=0,ringK=0,first=true,ck=0,cp=0,dentX=0,dentZ=0,dent=0,dv=0,streak=0,yb=4,shC=new THREE.Color();
 const emit=(x,y,z,vx,vy,vz,l,s0,s1,col,add=.15,kind=0)=>motes.emit(x,y,z,vx,vy,vz,l,s0,s1,.02,kind,col,add);
 const ringOf=(n,x,y,z,v,up,s,cols,l=.5)=>{for(let i=0;i<n;i++){const a=i/n*6.28+rnd()*.3,q=v*(.75+rnd()*.5);emit(x+Math.cos(a)*.5,y+.1,z+Math.sin(a)*.5,Math.cos(a)*q,up*(.6+rnd()*.7),Math.sin(a)*q,l*(.7+rnd()*.6),s,s*.25,cols[i%cols.length],.25,i%3?0:1)}};
 const say=(n,a)=>D.sfx&&D.sfx(n,a);
 D.on=(n,a,b,q)=>{const x=S.x,y=S.y,z=S.z;
  if(n==='drum'){const hit=b,k=hit===2?1.1:hit?.85:.48;sv-=hit?11:6;dentX=x;dentZ=z;dv+=(hit?11:6)*Math.min(1.2,heavy);if(a)isl.hit(x,z,hit?30:14,heavy*(hit===2?1.15:1));else{isl.wave(x,z,.30);if(z>20)isl.toe(TOES.findIndex(o=>Math.hypot(o.x-x,o.z-z)<=o.r+.05),4.5)}D.shake=Math.max(D.shake,hit?.20+.08*S.c:0);ringOf(hit?16:7,x,y,z,hit?7:3.4,hit?4.4:2,big?.34:.26,U.uRev.value>.5?['#ffffff','#ff9aa8','#7fe0d6']:['#ff5a72','#ffffff','#8fd860'],.55);flip=0}
  else if(n==='late'){sv-=5;dv+=5;D.shake=Math.max(D.shake,.25);ringOf(12,x,y,z,6,4,.28,['#ffffff','#ff9aa8'],.5)}
  else if(n==='toss'){sv=Math.max(sv,0)+8.5;ft=0;fT=a/F.up*1.55;flips=b>=3?2:b>=1?1:0;flip=0;c.play('');if(b>=3)streak=.5;
   if(b>=2&&!things.seen){things.seen=true;things.scatter(x,z);say('moo')}}
  else if(n==='slam'){sv+=4;flips=0;flip=0}
  else if(n==='jump'){sv+=6;ringOf(6,x,y,z,1.6,.8,.2,['#ffe9c8'],.4)}
  else if(n==='thud'){sv-=3+Math.min(6,a*.3);ringOf(b?12:6,x,y,z,b?4:2,1,.24,['#ffe9c8','#ffd9b0'],.45);if(b)D.shake=Math.max(D.shake,.2)}
  else if(n==='splash'){ringOf(22,x,.1,z,2.6,7.5,.30,['#ffffff','#bff4f6','#7fd8e8'],.8);R.visible=true}
  else if(n==='burp')ringOf(12,x,y+.5,z,3.4,1,.18,['#dffcff'],.4);
  else if(n==='spot'){things.popped(a);const p=S.spots;ringOf(9,x*.5+dentX*.5,y+.4,z,3,5,.2,['#ff6b78','#fff2c8'],.5)}
  else if(n==='semi'){things.take(a);ringOf(12,S.x,S.y+1,S.z,4,3,.24,['#ffd24a','#ffffff'],.6)}
  else if(n==='flick'){sv+=9;flips=2;flip=0;ft=0;fT=1.1;ringOf(14,x,y,z,5,2,.3,['#ffffff','#ffd9cf'],.5);D.shake=.3}
  else if(n==='scratch')isl.shove(1,0,a%2?-5:5);
  else if(n==='swim'){D.shake=Math.max(D.shake,.45);isl.shove(0,0,7);isl.shove(1,0,7);ringOf(20,0,.2,21,5,8,.42,['#ffffff','#bff4f6','#7fd8e8'],.9)}
  else if(n==='kick'){isl.kick(a,b);for(let i=0;i<9;i++)emit(a*(3+rnd()*6),.4,22+rnd()*3,a*(rnd()-.3)*4,5+rnd()*8*(.6+b),1+rnd()*5,.7+rnd()*.4,.55+rnd()*.35,.2,rnd()<.6?'#ffffff':'#bff4f6',.2)}
  else if(n==='tired'){isl.shove(0,0,-6);isl.shove(1,0,-6)}
  else if(n==='swum'){/* his own wave has caught up with him */isl.hit(-3,9,26,1.1);isl.hit(3,9,26,1.1);D.shake=Math.max(D.shake,.35);ringOf(26,0,.2,17,7,8,.4,['#ffffff','#bff4f6','#7fd8e8'],.9)}
  else if(n==='open'){D.shake=Math.max(D.shake,.3);isl.shove(0,-2.4,0);isl.shove(1,2.4,0)}
  else if(n==='in'){sv+=5;flips=0;D.later=.25}
  else if(n==='shut'){R.visible=false;isl.hit(-2,0,18,1);isl.hit(2,0,18,1);D.shake=.35;ringOf(10,0,2.6,0,2,3,.24,['#ffe9c8'],.5)}
  else if(n==='blow'){R.visible=true;sv+=10;D.shake=1;U.uBoom.value.set(0,1);isl.hit(-3,0,40,1.3);isl.hit(3,0,40,1.3);isl.shove(0,-9,0);isl.shove(1,9,0);things.scatter(0,0,true);say('moo2');for(let i=0;i<46;i++){const u=rnd()*6.28,v=2+rnd()*6;emit(Math.cos(u)*.6,2.6+rnd(),Math.sin(u)*.9,Math.cos(u)*v,5+rnd()*13,Math.sin(u)*v,1.2+rnd()*1.2,.7+rnd()*.6,2.6,['#d9e07a','#eef0a8','#b9c95a'][i%3],.0,0)}}
  else if(n==='done'){D.gone=.0001}};
 /* the ring: where a slam would land you if you pressed now. Yellow: that one counts */
 const P={x:0,z:0},Q={x:0,z:0};
 const tv=new V3(),off=new V3(),eu=new THREE.Euler(0,0,0,'YXZ');
 D.update=(dt,a,beat)=>{t+=dt;const x=D.x=lerp(S.px,S.x,a),y=D.y=lerp(S.py,S.y,a),z=D.z=lerp(S.pz,S.z,a),air=S.mode==='air'||S.mode==='up',W=innerWidth,H=innerHeight,tall=W<H,lvl=S.level(),h2=clamp(1-(beat%1),0,1);D.beat=beat;
  /* how high the picture is: mostly where this throw will take you, so it does not run up and down with every bounce */
  const ka=clamp((S.apex-8.0)/8,0,1),kn=clamp((y-7.5)/9,0,1);let kT=S.mode==='walk'?0:S.mode==='bubble'?.12:.62*ka+.38*kn;if(first)kT=.02;if(S.mode==='in')kT=.42;if(S.mode==='up'||S.mode==='done')kT=1;if(first&&S.mode!=='air')first=false;if(G.shell&&G.shell.still)kT*=.55;ck=damp(ck,kT,kT>ck?4.2:2.6,dt);const k=D.k=D.k===0?kT:damp(D.k,ck,7,dt);
  D.rev=Math.max(D.rev,ss(.36,.62,k));U.uRev.value=D.rev;U.uK.value=k;
  /* ---- body ---- */
  sv+=(-400*D.sq-(big?14:16)*sv)*dt;D.sq=clamp(D.sq+sv*dt,-.44,.40);if(S.mode==='touch')D.sq=Math.min(D.sq,-.12);
  const sp2=Math.hypot(S.vx,S.vz),yw=sp2>1.2?Math.atan2(S.vx,S.vz):D.yaw*.92;D.yaw+=angDiff(D.yaw,S.mode==='done'||S.mode==='up'?0:yw)*(1-Math.exp(-(air?9:16)*dt));
  if(flips&&air&&!S.slam){ft+=dt;const u=clamp((ft-.10)/fT,0,1);flip=PI*2*flips*u*u*(3-2*u);if(u>=1){flips=0;flip=0}}
  const slam=S.slam>0,wp=slam?(S.slam<F.stand?-.5:-1.05):S.mode==='touch'?(S.hit?-.95:-.2):S.mode==='in'?.0:air?clamp(-S.vy*.022,-.35,.30)+Math.min(.3,sp2*.02):sp2*.02;pit=damp(pit,wp,slam?34:14,dt);
  let sy=1+D.sq+(slam&&S.slam>F.stand?.14:air?clamp(Math.abs(S.vy)*.004,0,.10):0),bs=1+(big?.20:.95)*k;const hh=want*bs*.5;
  eu.set(pit+flip,D.yaw,Math.sin(t*7)*(S.mode==='bubble'?.5:0));R.rotation.copy(eu);R.scale.set(bs/Math.sqrt(sy),bs*sy,bs/Math.sqrt(sy));off.set(0,hh*sy,0).applyEuler(eu);
  /* it stands in the dent, not over it */
  let gy=0;if(S.mode==='touch'||S.mode==='walk'||y-lvl<1.4){isl.lift(x,lvl,z,tv);gy=(tv.y-lvl)*clamp(1-(y-lvl)/1.4,0,1)-U.uDent.value.z*clamp(1-(y-lvl)/1.2,0,1)*(S.what_==='firm'?.2:.9)}
  R.position.set(x-off.x,y+gy+hh*sy-off.y,z-off.z);
  if(S.mode==='bubble'){R.position.y+=.2}
  oW.value=(.012+.030*k)/Math.sqrt(spec.h)*(R.visible?1:0);ol.visible=k>.12;
  c.setMove(D.gone&&D.gone<1.2?9:S.mode==='walk'?sp2:0,air||S.mode==='bubble'?{air:1}:undefined);c.update(dt);pose.update(dt,air&&!slam&&!flips,S.vy,false,slam);
  if(slam&&S.slam>F.stand||streak>0){streak-=dt;for(let i=0;i<2;i++)emit(x+(rnd()-.5)*.6*want,y+rnd()*want,z+(rnd()-.5)*.6*want,0,slam?6:-1,0,.26,.16*want**.4,.03,i?kin:'#ffffff',1,2)}
  /* ---- the dent under you: down fast, back with a wobble ---- */
  dv+=(-330*dent-13*dv)*dt;dent=clamp(dent+dv*dt,-.35,1.0);const on=S.mode==='touch'||Math.abs(dent)>.02;U.uDent.value.set(dentX,dentZ,on?dent:0,big?2.1:1.6);
  isl.update(dt,t);U.uOpen.value=damp(U.uOpen.value,S.open,22,dt);if(S.open===0&&U.uOpen.value<.02)U.uOpen.value=0;
  U.uTrem.value=S.mode==='in'&&S.mt>1.0?ss(1.0,1.6,S.mt)*1.6:damp(U.uTrem.value,0,7,dt);U.uWarm.value=damp(U.uWarm.value,clamp(S.good/12,0,1),2,dt);if(U.uBoom.value.y>0){U.uBoom.value.x+=dt*46;U.uBoom.value.y=Math.max(0,U.uBoom.value.y-dt*.75)}
  /* the hill it wants next: its hearts beat */
  const call=S.opened?[0,0]:S.last==='L'?[0,1]:S.last==='R'?[1,0]:[.5,.5];U.uTL.value=damp(U.uTL.value,call[0],8,dt);U.uTR.value=damp(U.uTR.value,call[1],8,dt);U.uBeat.value=h2*h2;
  wind.visible=S.open>.02&&S.mode!=='in'&&S.mode!=='up';wind.material.uniforms.k.value=S.open;if(wind.visible&&rnd()<dt*26)emit((rnd()-.5)*1.4,1.5,(rnd()-.5)*4,(rnd()-.5)*1.5,7+rnd()*6,(rnd()-.5)*1.5,1.1,.12,.32,['#ffd98a','#ffb45a'][rnd()*2|0],.8);
  /* ---- the ring where you will land, and the shadow under you ---- */
  const fly=air&&S.mode!=='up'&&!D.gone;ringK=damp(ringK,fly&&S.y-lvl>1?1:0,fly?12:24,dt);if(fly){S.lead(Q);const f=ringK<.1?1:1-Math.exp(-26*dt);P.x+=(Q.x-P.x)*f;P.z+=(Q.z-P.z)*f}U.uRing.value.set(P.x,P.z,(big?1.15:.85)*(1+.10*Math.sin(t*9))+.5*k,ringK);
  const pl=P.x<0?'L':'R',onH=Math.hypot(Math.abs(P.x)-HILL.x,P.z)<5.9;shC.set(S.open>.7&&Math.abs(P.x)<2.5&&Math.abs(P.z+1.1)<3.4?'#ff9a2e':onH&&pl!==S.last?'#fff04a':'#ffffff');U.uRingC.value.lerp(shC,1-Math.exp(-16*dt));
  U.uShade.value.set(x,z,(big?1.15:.62)*bs*(1+.03*Math.min(12,y-lvl)),R.visible&&!D.gone?clamp(.55-.022*(y-lvl),.22,.55):0);
  if(S.hand>=0&&S.H.k>0)U.uBig.value.set(S.H.x-.6,S.H.z,2.7,.42*ss(.2,.9,S.H.k));else U.uBig.value.w=S.good>=4&&!S.handDone&&S.hand<0?0:0;
  if(S.hand>=0&&S.H.k>.3&&rnd()<dt*30)emit(S.H.x+11.5+(rnd()-.5)*1.6,.1,S.H.z+(rnd()-.5)*2.6,(rnd()-.5)*3,2+rnd()*2,(rnd()-.5)*3,.6,.4,.15,'#ffffff',.2);
  things.update(dt,t,k,S,(n,px,pz,q)=>{if(n==='tow'){say('moo2');return}ringOf(14,px,.1,pz,2,6,.28,['#ffffff','#bff4f6'],.7);say('plop',q.cow)});
  if(S.opened)things.plug.position.y=damp(things.plug.position.y,PLUG.y,2.5,dt);
  if(D.later>0&&S.mode==='in'&&S.mt>.42){D.later=0;isl.finish();things.finish()}if(D.gone)end(dt);
  /* ---- the camera. It never turns. It goes up with you and looks down ---- */
  D.shake=Math.max(0,D.shake-dt*2.6);if(!first)yb=damp(yb,S.mode==='walk'?y:lvl+.35*(y-lvl),5,dt);const back=z<-5?ss(-5,-7,z):0,legs=z>7?ss(6.5,9,z):0;const p0=lerp(tall?14:17,50,back),pi=lerp(p0,63,Math.sin(k*PI/2))*PI/180;{const u=S.mode==='up'?ss(.05,.7,S.mt)*.999:D.gone?1-ss(.95,1.75,D.gone):0,q=lerp(lerp(pi,(tall?31:25)*PI/180,D.sw),9*PI/180,u);cp=cp===0?q:damp(cp,q,u>0?8:5,dt)}
  let dist=tall?19+33*k:12.5+17*k,tx=x*(1-.86*k)*(tall?.8:.7),ty=lerp((tall?4.6:4.0)+.35*(yb-4),yb*.35+1,k),tz=z*(1-.62*k)-1.6*(1-k)+(tall?2.6:1.0)*k;
  /* he swims: down behind him, so that you see where you are going */
  D.sw=damp(D.sw,S.swim>=0&&!S.far0?1:0,S.swim>=0&&!S.far0?2.6:1.9,dt);if(D.sw>.002){const u=D.sw*D.sw*(3-2*D.sw);dist=lerp(dist,tall?60:43,u);tx=lerp(tx,x*.10,u);ty=lerp(ty,tall?2:2.4,u);tz=lerp(tz,tall?1:6.5,u);U.uGo.value=S.go;U.uSwim.value=damp(U.uSwim.value,Math.min(1,S.sp/18),4,dt);
   if(S.sp>4)for(let i=0;i<2;i++)if(rnd()<dt*34){const s=rnd()<.5?-1:1;emit(s*(7+rnd()*2),.3,-21+rnd()*5,s*(2+rnd()*4),2+rnd()*5,S.sp*.45,.8,.4,.14,'#ffffff',.2)}}else U.uSwim.value=0;
  /* the way up: with it, close, so that you see it get stuck. Then back out for the rest */
  if(S.mode==='up'||D.gone){const u=S.mode==='up'?ss(.05,.7,S.mt):1,e=ss(.95,1.75,D.gone);tx=0;ty=lerp(lerp(ty,PLUG.y-.5,u),1,e);tz=lerp(lerp(tz,0,u),tall?.6:-1.5,e);dist=lerp(lerp(dist,tall?12:8,u),tall?52:33,e);if(!D.gone)D.look.y+=(ty-D.look.y)*Math.min(1,dt*6)}
  if(D.dist===0){D.look.set(tx,ty,tz);D.dist=dist}const f=1-Math.exp(-5.5*dt);D.look.x+=(tx-D.look.x)*f;D.look.y+=(ty-D.look.y)*f;D.look.z+=(tz-D.look.z)*f;D.dist=damp(D.dist,dist,8,dt);
  /* it never leaves the picture, whatever the rest wants: up and down, and to the sides */
  if(!D.gone&&!first){const T=Math.tan(25*PI/180),sp=Math.sin(cp),cs=Math.cos(cp);for(let i=0;i<2;i++){const dx=x-D.look.x,dy=y+want*bs*1.05-D.look.y,dz=z-D.look.z,w=D.dist-dy*sp-dz*cs,up=(dy*cs-dz*sp)/(w*T),rt=dx/(w*T*W/H);if(up>.93)D.look.y+=(up-.93)*w*T/Math.max(.35,cs);if(Math.abs(rt)>.80)D.look.x+=(rt-Math.sign(rt)*.80)*w*T*W/H}}};
 /* ---- the end: head first into the plug. It is tight. And below he turns over ---- */
 function end(dt){const g=D.gone+=dt,pl=things.plug.position,u=ss(0,.16,g),w=g<1.15&&g>.2?Math.sin(g*44)*.12:0,o=ss(1.15,1.27,g);R.rotation.set(w*.6,w*2.2,w);R.position.set(w*.3,lerp(PLUG.y-want*.9,pl.y-(big?.55:.34)-want*(big?1:1.45)*.62,u)+o*1.6,0);R.scale.setScalar((1+(big?0:.45))*(1-.25*o));if(o>=1&&R.visible){R.visible=false;say('out');ringOf(16,0,pl.y-.2,0,4,-1,.26,['#ffd24a','#ffffff'],.6);things.lump.visible=true}else if(g>.2&&g<1.1&&Math.floor(g*7)!==Math.floor((g-dt)*7))say('squeak');
  if(things.lump.visible){const y=pl.y+2.2+(g-1.27)*17;things.lump.position.set(0,y,0);things.lump.scale.set(.75,.95+.08*Math.sin(g*50),.75);if(y>PLUG.y+40)things.lump.visible=false}
  /* over he goes */
  const r=clamp((g-1.35)/1.55,0,1);if(g>=1.35&&g-dt<1.35)say('roll');const e=r<.12?-.05*Math.sin(r/.12*PI):r>=1?0:0,q=r<.12?0:1-Math.pow(1-(r-.12)/.88,2.2)*Math.cos((r-.12)/.88*PI*.5);D.roll=PI*(q+e);isl.group.rotation.z=-D.roll;isl.turned(r);isl.group.position.y=-1.2*Math.sin(clamp(q,0,1)*PI);isl.seaU.uOn.value=damp(isl.seaU.uOn.value,r>.03&&r<.8?0:1,9,dt);
  if(r>.05&&r<.9)for(let i=0;i<3;i++){const s=rnd()<.5?-1:1;emit(s*(10+rnd()*3),.2,-18+rnd()*36,s*(1+rnd()*3),4+rnd()*6,(rnd()-.5)*3,.8+rnd()*.5,.45,.15,rnd()<.5?'#ffffff':'#bff4f6',.2)}
  if(r>.78&&!D.flat){D.flat=true;U.uBoom.value.set(9,.9);D.shake=.5;say('plop',false)}if(D.flat)things.sign(D.signT=(D.signT||0)+dt);if(r>=1&&!D.ta){D.ta=true;say('ta')}
  for(const m of things.semis)m.visible=false}
 const cc=new THREE.Color();
 D.draw=()=>{const Rr=G.renderer,W=innerWidth,H=innerHeight;cam.aspect=W/H;const sh=D.shake*D.shake*(G.shell&&G.shell.still?.25:1),p=cp+sh*.03*Math.sin(t*67),ya=sh*.03*Math.sin(t*59+1),d=D.dist;cam.position.set(D.look.x+Math.sin(ya)*d,D.look.y+Math.sin(p)*d,D.look.z+Math.cos(p)*d);cam.rotation.set(-p,0,sh*.02*Math.sin(t*51));cam.near=1;cam.far=420;cam.updateProjectionMatrix();cam.updateMatrixWorld();sky.material.uniforms.h.value=.5+Math.tan(p)/Math.tan(25*PI/180)*.5;
  const tm=Rr.toneMapping,ac=Rr.autoClear,al=Rr.getClearAlpha(),au=Rr.shadowMap.autoUpdate;Rr.getClearColor(cc);Rr.toneMapping=THREE.NoToneMapping;Rr.shadowMap.autoUpdate=false;Rr.autoClear=true;Rr.setRenderTarget(null);Rr.setClearColor(0x2585c8,1);Rr.render(scene,cam);Rr.toneMapping=tm;Rr.shadowMap.autoUpdate=au;Rr.autoClear=ac;Rr.setClearColor(cc,al)};
 D.dispose=()=>{home&&home.add(motes.mesh);ol.skeleton=null;R.remove(ol);c.dispose();for(const q of trash)q.dispose();things.dispose();isl.dispose()};
 return D}
