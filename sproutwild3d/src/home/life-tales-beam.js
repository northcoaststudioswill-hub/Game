/* E4 of LIVING.md: King Bibi has an idea, and it lands in Will's head (sw-v10.js of the 2D game, its own clock: 1, 5 and 7.2 seconds).
   prepare(G) sculpts the King and his court ahead of time. createBeam(G,{to}) -> {t, done, world, update(dt), skip(), end()}
   Two of the three parts are a small stage of their own, drawn on the game's canvas instead of the valley (as ui-grow.js does):
   the slanted yellow stripe with his whole name on it, then his court, where he draws the keeper on his marker chart. The third is the real
   world again: a pale blue beam comes down out of the sky, from wherever he is, into Will's head. Nobody ever explains it. */
import {THREE,MAT,GLOWMAT,part,merge,ball,box,cyl,tor,clamp,lerp,damp} from '../core/kit.js';import {kit} from './town-models.js';
export const CLOCK=[1,5,7.2];
/* ours: his two men stand beside the chart. When it is done the clock of the 2D scene stops for a second and a half and the three of them celebrate, as in See One, Send One (the super of King Bibi).
   Ben Gvir jumps, the King's Servant bounces and holds his thumb out. One bubble each, their own lines from there */
export const HOLD=1.5,CHEER=[['GVIR',"WE ARE IN CHARGE HERE.",4.15],['GUARD',"BEAUTIFUL. WE'LL BUILD A RESORT.",5]];
export const WORDS=['The little keeper is asking why.','Give him an answer. Make it feel like his own.','hasbara','keep it','their light','your idea'];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ease=k=>k*k*(3-2*k),back=k=>1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2),out=k=>1-Math.pow(1-k,3);
/* ---- what he draws: one line after another, as a man with a fat marker does it. Units: the board is 380 wide and 250 high, five millimetres each ---- */
const K='#2a2438',R='#e02838',B='#2f6fd0',arc=(x,y,rx,ry,a,b,n=18)=>Array.from({length:n+1},(_,i)=>{const q=a+(b-a)*i/n;return[x+Math.cos(q)*rx,y+Math.sin(q)*ry]});
const X0=168,Y0=124,at=(p,k=.92)=>p.map(([x,y])=>[X0+(x-112)*k,Y0+(y-108)*k]);
const INK=[
 [K,at(arc(112,112,38,40,-.5,5.9,26))],/* the head, not quite closed */
 ['#d08030',at([[70,96],[78,70],[100,60],[128,62],[148,78],[152,96],[70,97]])],['#d08030',at([[148,92],[176,94],[178,100],[150,99]])],['#d08030',at([[80,82],[144,84]])],['#d08030',at([[84,74],[138,74]])],/* cap */
 [K,at(arc(98,112,3,5,0,6.6,8))],[K,at(arc(127,112,3,5,0,6.6,8))],[K,at([[94,130],[104,139],[120,139],[131,129]])],/* a very pleased little face */
 ['#2a9a92',at([[94,152],[78,164],[70,206]])],['#2a9a92',at([[130,152],[148,164],[156,206]])],['#2a9a92',at([[82,190],[144,192]])],
 [R,at(arc(112,108,60,58,-1.2,11.6,54))],[R,at([[112,34],[112,58]])],[R,at([[112,158],[112,182]])],[R,at([[38,108],[60,108]])],[R,at([[164,108],[190,108]])],/* the ring, twice round, he likes the ring */
 [B,[[366,14],[322,40],[336,52],[286,70],[300,82],[226,104]]],[B,[[248,84],[224,105],[254,112]]]];/* and in it goes */
const LEN=INK.map(([,p])=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l+16}),ALL=LEN.reduce((a,b)=>a+b,0);
const BW=1.9,BH=1.25,BX=2.55,BY=1.45,BZ=-.24,TILT=-.08;
let set=null;
/* the court: his own throne and chart out of the valley, on a stage of its own */
function build(G){if(set)return set;const S=set={},scene=S.scene=new THREE.Scene();S.cam=new THREE.PerspectiveCamera(30,1,.1,60);
 S.hemi=new THREE.HemisphereLight('#e8e4ff','#6a5a8a',1.9);S.sun=new THREE.DirectionalLight('#fff0d8',2.5);S.rim=new THREE.DirectionalLight('#7fb0ff',1.2);S.sun.position.set(3,5,6);S.rim.position.set(-5,3,-3);scene.add(S.hemi,S.sun,S.rim);
 /* behind it all: first the yellow stripe on the night, then the inside of the Iron Dome */
 S.bg=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:0},asp:{value:1},m:{value:0},e:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 v;uniform float t,asp,m,e;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 p=(v-.5)*vec2(asp,1.)/max(1.,1./asp*.62);vec3 c;
 if(m<.5){float a=.32;vec2 q=vec2(cos(a)*p.x+sin(a)*p.y,-sin(a)*p.x+cos(a)*p.y);float y=abs(q.y+.01),W=.25*e;c=vec3(.031,.024,.055);
  /* two navy bands running the other way, then the yellow one with ink along its edges */
  float s=step(.29*e,y)*step(y,.39*e);c=mix(c,vec3(.118,.173,.353),s);
  if(y<W){c=mix(vec3(.973,.80,.18),vec3(1.,.93,.35),smoothstep(-W,W,q.y));vec2 g=vec2(q.x*3.4+t*5.,floor(q.y*34.));float d=step(.80,h(vec2(floor(g.x+h(vec2(g.y,3.))*9.),g.y)));c=mix(c,vec3(1.,1.,.82),d*.75);
   float dot2=length(fract(vec2(q.x,q.y)*26.)-.5);c=mix(c,vec3(.86,.60,.10),step(dot2,.34*smoothstep(.0,1.,-q.y/W)));if(y>W-.016)c=vec3(.08,.063,.118);}
  c+=vec3(1.)*smoothstep(.06,0.,t);}
 else{vec2 q=vec2(p.x,p.y+.62);float r=length(q),a=atan(q.x,q.y);c=mix(vec3(.30,.24,.46),vec3(.10,.08,.20),smoothstep(.1,1.35,r));
  /* ribs and rivets */
  float rib=abs(fract(a*4.4+.5)-.5)/4.4*r,ring=abs(fract(r*3.2)-.5)/3.2;float l=min(rib,ring);c=mix(c,c*.52,smoothstep(.012,.006,l));c=mix(c,c*1.5,smoothstep(.018,.012,l)*step(.012,l)*.5);
  c+=vec3(.42,.30,.16)*exp(-pow(length(p-vec2(.12,-.05))*1.9,2.))*.7;}
 gl_FragColor=vec4(c,1.);}`});
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),S.bg);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
 const court=S.court=new THREE.Group(),b=kit('BIBI').bag,P=b.m.concat(b.d);
 P.push(part(cyl(9,9,.2,28),'#4a4062',{p:[0,-.12,0]}));/* and a crate to stand on, because the chart is taller than he is */
 P.push(part(box(1.5,.24,.8),'#a8743c',{p:[1.75,.12,.16]}));for(const y of[.05,.19])P.push(part(box(1.54,.03,.84),'#7a5028',{p:[1.75,y,.16]}));
 court.add(new THREE.Mesh(merge(P),MAT));
 const c=S.cv=document.createElement('canvas');c.width=760;c.height=500;S.x=c.getContext('2d');S.tex=new THREE.CanvasTexture(c);S.tex.colorSpace=THREE.SRGBColorSpace;S.tex.anisotropy=4;
 const board=new THREE.Mesh(new THREE.PlaneGeometry(BW,BH),new THREE.MeshBasicMaterial({map:S.tex,toneMapped:false}));board.position.set(BX,BY,BZ);board.rotation.x=TILT;court.add(board);
 const fr=[];for(const s of[-1,1]){fr.push(part(box(BW+.1,.08,.08),'#a8743c',{p:[BX,BY+s*BH/2*.996,BZ+.02-s*BH/2*.08],r:[TILT,0,0]}));fr.push(part(box(.08,BH+.1,.08),'#a8743c',{p:[BX+s*BW/2,BY,BZ+.02],r:[TILT,0,0]}))}court.add(new THREE.Mesh(merge(fr),MAT));scene.add(court);
 const m=S.m=G.chars.make('BIBI');m.root.parent&&m.root.parent.remove(m.root);scene.add(m.root);m.mesh.frustumCulled=false;const bones=m.mesh.skeleton.bones;const ch=bones.find(q=>q.name==='chart');if(ch)ch.scale.setScalar(.001);/* the little chart in his other hand would be one too many */for(const n of['armR','foreR','handR','chest','head'])S[n]=bones.find(q=>q.name===n);S.l1=S.foreR.position.length();S.l2=S.handR.position.length();
 S.men=['GVIR','GUARD'].map(id=>{const q=G.chars.make(id);q.root.parent&&q.root.parent.remove(q.root);scene.add(q.root);q.mesh.frustumCulled=false;q.root.visible=false;return q});
 return S}
export function prepare(G){try{build(G)}catch(e){console.error('beam',e);set=null}}
const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),a1=V(),a2=V(),a3=V(),a4=V(),mt=new THREE.Matrix4(),DOWN=V(0,-1,0),cc=new THREE.Color();
/* put his marker on the paper: shoulder, elbow, wrist */
function reach(S,tip,k){S.armR.parent.updateWorldMatrix(true,false);const sc=S.m.root.scale.x*1.05,sh=a1.setFromMatrixPosition(S.armR.matrixWorld.multiplyMatrices(S.armR.parent.matrixWorld,mt.makeTranslation(S.armR.position.x,S.armR.position.y,S.armR.position.z)));
 const hand=a2.copy(tip);hand.z+=.137*sc;hand.y-=.01;const L1=S.l1*sc,L2=(S.l2+.08)*sc,d=a3.subVectors(hand,sh),D=Math.min(d.length(),L1+L2-.004);d.normalize();
 const ca=clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1),bend=Math.acos(ca),down=a4.set(0,-1,.25).addScaledVector(d,-(-d.y+.25*d.z)).normalize();
 const up=V().copy(d).multiplyScalar(Math.cos(bend)).addScaledVector(down,Math.sin(bend)),el=V().copy(sh).addScaledVector(up,L1),fo=V().subVectors(hand,el).normalize();
 S.armR.parent.getWorldQuaternion(q1);q2.setFromUnitVectors(DOWN,up);const was=S.armR.quaternion.clone(),wf=S.foreR.quaternion.clone(),wh=S.handR.quaternion.clone();
 S.armR.quaternion.copy(q1).invert().multiply(q2);const wa=q2.clone();
 /* the forearm turns so the marker in his fist points at the paper */
 const y=fo.clone().negate(),z=V(0,0,-1);z.addScaledVector(y,-z.dot(y)).normalize();const x=V().crossVectors(y,z);mt.makeBasis(x,y,z);q2.setFromRotationMatrix(mt);S.foreR.quaternion.copy(wa).invert().multiply(q2);S.handR.quaternion.identity();
 if(k<1){S.armR.quaternion.slerpQuaternions(was,S.armR.quaternion.clone(),k);S.foreR.quaternion.slerpQuaternions(wf,S.foreR.quaternion.clone(),k);S.handR.quaternion.slerpQuaternions(wh,S.handR.quaternion.clone(),k)}}
/* the drawing so far; gives back where the marker is, in board units */
const pen=[0,0];function draw(S,k){const x=S.x,s=2;x.setTransform(s,0,0,s,0,0);x.fillStyle='#fffaf0';x.fillRect(0,0,380,250);x.strokeStyle='rgba(120,140,190,.22)';x.lineWidth=1;x.beginPath();for(let i=1;i<11;i++){x.moveTo(0,i*24);x.lineTo(380,i*24)}x.stroke();x.lineCap=x.lineJoin='round';let left=ALL*k;
 for(let j=0;j<INK.length&&left>0;j++){const[c,p]=INK[j];x.strokeStyle=c;x.lineWidth=c===R?5.4:c===B?4.4:4;x.beginPath();x.moveTo(p[0][0],p[0][1]);pen[0]=p[0][0];pen[1]=p[0][1];let l=left;for(let i=1;i<p.length;i++){const d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(l<=0)break;const f=Math.min(1,l/d);pen[0]=lerp(p[i-1][0],p[i][0],f);pen[1]=lerp(p[i-1][1],p[i][1],f);x.lineTo(pen[0],pen[1]);l-=d}x.stroke();left-=LEN[j]}
 S.tex.needsUpdate=true;return pen}
/* ---- the words on top ---- */
const CSS=`.hsb{position:absolute;inset:0;z-index:9;pointer-events:none;overflow:hidden;font-weight:900;color:#fff}.hsb .w{position:absolute;left:0;right:0;top:63%;background:#14101e;text-align:center;font-size:min(15.6vmin,92px);letter-spacing:.1em;line-height:1.12;transform:translateX(110%);transition:transform .16s cubic-bezier(.1,1.2,.4,1);text-shadow:0 .05em 0 #e02838}.hsb.on .w{transform:none}
.hsb .s{position:absolute;left:0;right:0;top:calc(63% + min(18vmin,106px));text-align:center;font-size:min(5.4vmin,24px);letter-spacing:.24em;color:#f8e060;text-shadow:0 2px 0 #14101e,0 0 6px #14101e;opacity:0}.hsb.on .s{opacity:1}
.hsb .c{position:absolute;left:0;right:0;bottom:0;background:rgba(7,10,16,.92);border-top:3px solid #f8e040;color:#f8e060;text-align:center;font-size:clamp(17px,5vmin,23px);line-height:1.25;padding:12px 16px calc(var(--sb) + 8px);text-wrap:balance;opacity:0}.hsb .c b{color:#fff}.hsb .c.on{opacity:1}
.hsb .q{position:absolute;left:0;top:0;width:max-content;max-width:min(46vw,250px);background:#f8f4e0;color:#201828;border:3px solid #14101e;border-radius:14px;padding:8px 12px;font-size:clamp(14px,4vmin,21px);line-height:1.15;text-align:center;text-wrap:balance;box-shadow:0 4px 0 rgba(20,16,30,.5);opacity:0}.hsb .q:after{content:"";position:absolute;left:var(--tl,50%);bottom:-13px;margin-left:-8px;border:8px solid transparent;border-top:13px solid #14101e;border-bottom:0}.hsb .q.on{opacity:1;animation:hsbq .22s cubic-bezier(.2,1.6,.5,1)}@keyframes hsbq{from{scale:.7}}
#ui.hsbon>*:not(.hsb):not(style){visibility:hidden!important}.hsb .f{position:absolute;inset:0;background:#fff;opacity:0}`;
let styled=false;
function overlay(){const root=document.getElementById('ui');if(!styled){styled=true;root.append(Object.assign(document.createElement('style'),{textContent:CSS}))}const e=document.createElement('div');e.className='hsb';e.innerHTML='<div class="w">HASBARA</div><div class="s">KING BIBI</div><div class="c"></div><div class="f"></div>';root.append(e);root.classList.add('hsbon');return{el:e,cap:e.querySelector('.c'),say(i,t){const q=document.createElement('div');q.className='q on';q.textContent=t;q.dataset.i=i;e.append(q);return q},flash:e.querySelector('.f'),remove(){e.remove();root.classList.remove('hsbon')}}}
/* ---- the beam itself ---- */
const beamMat=(c1='#2a6cff',c2='#90d4ff')=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide,uniforms:{a:{value:V()},b:{value:V()},w:{value:.6},t:{value:0},k:{value:1},z:{value:0},c1:{value:new THREE.Color(c1).convertLinearToSRGB()},c2:{value:new THREE.Color(c2).convertLinearToSRGB()}},
 vertexShader:'uniform vec3 a,b;uniform float w,t,z;varying vec2 v;void main(){vec3 p=mix(a,b,position.y);vec4 m=viewMatrix*vec4(p,1.);vec3 d=(viewMatrix*vec4(b-a,0.)).xyz,s=normalize(cross(d,-m.xyz));float q=mix(1.9,1.,position.y);m.xyz+=s*position.x*w*q*(1.+.06*sin(t*30.+position.y*9.));m.z-=z;v=vec2(position.x,position.y*distance(a,b));gl_Position=projectionMatrix*m;}',
 fragmentShader:`uniform float t,k;uniform vec3 c1,c2;varying vec2 v;void main(){float x=abs(v.x),c=smoothstep(.20,.05,x),g=pow(max(0.,1.-x),2.2),s=.82+.18*sin(v.y*2.6-t*34.);float m=smoothstep(.62,.2,x);vec3 o=mix(mix(c1,c2,m),vec3(1.),c);gl_FragColor=vec4(o*1.15,k*clamp(g*.62*s+m*.45+c,0.,1.));}`});
/* a shaft of light from uniforms.a to uniforms.b, always turned to whoever looks. The caller adds it to the scene, and disposes of it */
export function shaft(c1,c2){const q=[],n=10,g=new THREE.BufferGeometry();for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;q.push(-1,a,0,1,a,0,1,b,0,-1,a,0,1,b,0,-1,b,0)}g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));const m=new THREE.Mesh(g,beamMat(c1,c2));m.frustumCulled=false;m.renderOrder=20;return m}
const sprite=txt=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='900 40px system-ui,-apple-system,"Segoe UI",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=10;x.strokeStyle='#16204a';x.strokeText(txt,128,34);x.fillStyle='#d8efff';x.fillText(txt,128,34);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));s.scale.set(.96,.24,1);s.renderOrder=30;return s};
export function bulbGeo(){return[merge([part(ball(.15,2),'#ffe45a',{s:[1,1.06,1]}),part(cyl(.085,.07,.08,12),'#ffd23f',{p:[0,-.15,0]}),part(ball(.05,1),'#ffffff',{p:[-.055,.06,.1]})]),merge([part(cyl(.075,.075,.03,12),'#c8ccd4',{p:[0,-.205,0]}),part(cyl(.07,.07,.03,12),'#8a90a0',{p:[0,-.235,0]}),part(cyl(.06,.035,.05,12),'#c8ccd4',{p:[0,-.27,0]})])]}
/* nothing solid, no hill and no leaves between an eye and somebody H tall at p */
const sv=V();export function clearView(G,x,y,z,p,H){const v=sv;for(const h of[.35,.95])for(let i=0;i<14;i++){const k=i/14;v.set(lerp(x,p.x,k),lerp(y,p.y+H*h,k),lerp(z,p.z,k));if(v.y<G.world.heightAt(v.x,v.z)+.15)return false;if(k<.85){const a=v.x,c=v.z;v.y-=.2;G.world.collide(v,.3);if(Math.abs(v.x-a)+Math.abs(v.z-c)>.02)return false}}for(const n of G.flora.nodes||[]){if(n.alive===false||!n.pos)continue;const dx=n.pos.x-p.x,dz=n.pos.z-p.z;if(dx*dx+dz*dz>90)continue;for(let i=0;i<8;i++){const k=i/8,r=(n.kind==='tree'?1.5:.95)*(n.s||1);if(Math.hypot(lerp(x,p.x,k)-n.pos.x,lerp(z,p.z,k)-n.pos.z)<r)return false}}return true}
export function createBeam(G,{to=[195,-285],toY=70}={}){
 const S=build(G),R_=G.renderer,old=G.draw,P=G.player,W=P.model,ui=overlay(),snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}},tall=()=>innerWidth<innerHeight,I={t:0,done:false,world:false};let stage=-1,poke=0,drawn=-1,held=0;const said=[null,null];
 S.m.play(null);S.m.setExpression('neutral');S.court.visible=false;S.m.root.visible=true;for(const q of S.men){q.play(null);q.setExpression('neutral');q.root.visible=false}draw(S,0);
 const g=[];let bm=null,rings=[],bulb=null,wd=[],halo=null;const head=V(),src=V(),end=V(),hv=V();
 function stagePart(){const n=I.t<CLOCK[0]?0:I.t<CLOCK[1]?1:2;if(n===stage)return;stage=n;
  if(n===0){snd('stamp');S.m.play('talk')}
  if(n===1){ui.el.classList.remove('on');S.court.visible=true;for(const q of S.men)q.root.visible=true;S.m.play(null);snd('ui_open')}
  if(n===2){ui.cap.classList.remove('on');for(const q of said)q&&q.remove();G.draw===paint&&(G.draw=old);I.world=true;world();snd('laser',{vol:.5})}}
 /* the shot of Will: somewhere clear, from the front if there is a front, and he turns to it */
 function world(){const p=P.pos,H=W.height||1.6;head.set(p.x,p.y+H*.98,p.z);const dx=to[0]-p.x,dz=to[1]-p.z,d=Math.hypot(dx,dz)||1,bx=dx/d,bz=dz/d;
  /* it comes out of the sky from over there; a little steeper than the truth, so it is in the picture */
  src.set(p.x+bx*30,p.y+44,p.z+bz*30);
  /* we look at him with that sky behind him: the camera on the far side */
  let best=null,most=-1e9;const up=tall(),D=up?5.2:4.3;for(let i=0;i<16;i++){const a=Math.atan2(-bx,-bz)+(i+1>>1)*(i&1?1:-1)*.39,r=D*(i>9?.8:1),x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r,y=Math.max(p.y+.75,G.world.heightAt(x,z)+.45),wt=G.world.waterAt(x,z);if(wt!==null&&y<wt+.4||!clearView(G,x,y,z,p,H))continue;
   /* open sky behind his head beats everything; then the side it really comes from */
   let q=-i*.22;const ux=(p.x-x)/r,uz=(p.z-z)/r;for(const n of G.flora.nodes||[]){if(n.kind!=='tree'||n.alive===false)continue;const dx=n.pos.x-x,dz=n.pos.z-z,f=dx*ux+dz*uz,s=Math.abs(dx*uz-dz*ux);if(f>r-4&&f<34&&s<f*.22+2)q-=2.4*(1-f/38)*(1-s/(f*.22+2))}for(const f of[12,24,40]){const h=G.world.heightAt(x+ux*f,z+uz*f)-y;if(h>f*.2)q-=2}if(q>most){most=q;best=[x,y,z]}}
  if(!best){const v=P.view&&P.view({pos:p,height:H},{d:D,up:1});best=v?[v.pos.x,v.pos.y,v.pos.z]:[p.x-bx*D,p.y+2.4,p.z-bz*D]}
  P.shot({pos:V(...best),look:V(p.x,p.y+(up?1.95:1.75),p.z),fov:up?50:44,t:0});P.yaw=Math.atan2(best[0]-p.x,best[2]-p.z)+.12;W.root.rotation.y=P.yaw;W.play(null);
  bm=shaft();G.scene.add(bm);g.push(bm);
  for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(1,.035,6,36),new THREE.MeshBasicMaterial({color:'#4aa8ff',transparent:true,depthWrite:false,fog:false,toneMapped:false}));r.visible=false;r.renderOrder=21;G.scene.add(r);rings.push(r);g.push(r)}
  wd=WORDS.slice(2).map(w=>{const s=sprite(w);s.visible=false;G.scene.add(s);g.push(s);return s});
  const[bg,bk]=bulbGeo();bulb=new THREE.Group();bulb.add(new THREE.Mesh(bg,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false})),new THREE.Mesh(bk,MAT));bulb.visible=false;G.scene.add(bulb);g.push(bulb)}
 const tip=V();
 /* beside the chart: a square one on the left, a round one on the right. tt: seconds since the court came up */
 function men(tt,dt){const up=tall(),[a,b]=S.men,party=tt>3.05;up?a.root.position.set(.97,0,.92):a.root.position.set(.78,.25,.1);a.root.rotation.y=party?.3:.95;b.root.position.set(up?3.92:4.12,0,up?.3:.0);b.root.rotation.y=party?-.42:-1.0;
  a.lookAt(party?S.cam.position:tip);b.lookAt(party?S.cam.position:tip);if(party){if(!a.playing)a.play('cheer');if(b.playing!=='thumb')b.play('thumb')}else if(!a.playing&&Math.floor(tt/1.3)%2===0)a.play('talk');for(const q of S.men){q.setMove(0,{});q.update(dt)}
  CHEER.forEach(([,t,at],i)=>{if(!said[i]&&I.t+held>=at){said[i]=ui.say(i,t);snd(i?'talk_GUARD':'talk_GVIR',{vol:.8})}});said.forEach((e,i)=>{if(!e)return;const q=S.men[i],w=innerWidth,h=innerHeight;hv.set(q.root.position.x,q.height+(i?.12:.34),q.root.position.z).project(S.cam);const bw=e.offsetWidth,x=(hv.x+1)/2*w,l=clamp(x-bw/2,8,w-bw-8);e.style.setProperty('--tl',clamp(x-l,20,bw-20)+'px');e.style.transform=`translate(${l.toFixed(1)}px,${Math.max(8,(1-hv.y)/2*h-e.offsetHeight-10).toFixed(1)}px)`})}
 I.update=dt=>{if(I.done)return;dt=Math.min(dt,.05);/* the pause before the beam */if(I.t+dt>=CLOCK[1]&&held<HOLD){held+=dt;ui.cap.classList.remove('on');I.t=CLOCK[1]-dt-1e-4}
  const t0=I.t,t=I.t+=dt,cross=a=>t0<a&&t>=a;stagePart();
  if(stage<2){const m=S.m;S.bg.uniforms.t.value=t;S.bg.uniforms.m.value=stage;
   if(stage===0){const e=Math.min(1,t/.2);S.bg.uniforms.e.value=out(e);if(cross(.2)){ui.el.classList.add('on');snd('strong',{vol:.8});poke=.16}poke=Math.max(0,poke-dt);m.setMove(0,{});m.lookAt(null);m.root.position.set(lerp(2.4,0,back(e))+(poke>0?Math.sin(t*90)*.03:0),0,0);m.root.rotation.y=lerp(.9,-.16,out(e));m.update(dt);m.root.updateMatrixWorld(true)}
   else{const tt=t+held-CLOCK[0],c2=CLOCK[0]+(CLOCK[1]-CLOCK[0])*.45,first=t<c2;/* the words of his own 2D scene, and when they changed there */
    if(cross(CLOCK[0]+.02)||cross(c2)){ui.cap.innerHTML='KING BIBI: <b></b>';ui.cap.lastChild.textContent=WORDS[first?0:1];ui.cap.classList.add('on');snd('talk_BIBI',{vol:.7})}
    const w=clamp((tt-.12)/3.1,0,1);if(w!==drawn&&w>0){drawn=w;draw(S,w)}if(Math.floor(tt*7)!==Math.floor((tt-dt)*7)&&w<1&&w>0)snd('slip',{vol:.35,rate:1.4});if(cross(CLOCK[0]+3.4)){snd('ui_ok');snd('twinkle')}
    /* he works sideways to the board; once it is done he turns round to us, very pleased, marker still on the ring */
    const look=ease(clamp((tt-2.15)/.4,0,1)),px=w<1?pen[0]:X0+Math.cos(tt*9)*54,py=w<1?pen[1]:Y0+Math.sin(tt*9)*52;tip.set(BX+px*.005-BW/2,BY+BH/2-py*.005,BZ+.02);tip.z-=(tip.y-BY)*.08;
    const x0=m.root.position.x,wx=lerp(clamp(tip.x-.42,1.62,2.02),1.66,look);m.root.position.set(tt<=dt*1.5?wx:damp(x0,wx,7,dt),.24,.16);m.setMove(Math.min(1.2,Math.abs(m.root.position.x-x0)/dt),{});m.root.rotation.y=lerp(1.72,1.02,look);m.lookAt(look>.4?S.cam.position:null);if(look>.5)m.setExpression('happy');m.update(dt);
    m.root.updateMatrixWorld(true);reach(S,tip,ease(clamp(tt/.2,0,1)));m.root.updateMatrixWorld(true);men(tt,dt)}
   G.draw=paint;return}
  /* ---- in the valley again ---- */
  const tt=t-CLOCK[1],r=out(clamp(tt/.45,0,1)),H=W.height||1.6,T=CLOCK[2]-CLOCK[1],gone=clamp((tt-(T-.5))/.3,0,1);head.set(P.pos.x,P.pos.y+H*.95,P.pos.z);end.lerpVectors(src,head,r);bm.material.uniforms.a.value.copy(src);bm.material.uniforms.b.value.copy(end);bm.material.uniforms.t.value=t;bm.material.uniforms.w.value=.42*(1-gone)+.001;bm.visible=gone<1;
  if(cross(CLOCK[1]+.4)){W.play('notice');W.setExpression('surprised');snd('zap',{vol:.5});G.fx.shake&&G.fx.shake(.35);G.fx.burst('light',head,{n:16,color:'#a8d8ff'})}if(cross(CLOCK[1]+1.1)){snd('perfect');W.setExpression('happy');G.fx.burst('star',hv.copy(head).setY(head.y+.75),{n:12,color:'#fff0a0',size:.6})}
  rings.forEach((o,i)=>{const f=(tt*1.5+i/3)%1;o.visible=tt>.45&&gone<1;o.position.copy(head);o.position.y+=.1;o.quaternion.copy(G.camera.quaternion);o.scale.setScalar(.22+f*.85);o.material.opacity=(1-f)*.95*(1-gone)});
  /* the four words go round him, and then they go in */
  const suck=ease(clamp((tt-.92)/.26,0,1));wd.forEach((s,i)=>{const a=tt*2.3+i*1.57,k=back(clamp((tt-.42-i*.06)/.22,0,1))*(1-.8*suck);s.visible=tt>.42+i*.06&&suck<1;s.position.set(head.x,head.y+lerp(.6+Math.sin(a)*.34,.1,suck),head.z);hv.set(1,0,0).applyQuaternion(G.camera.quaternion);s.position.addScaledVector(hv,Math.cos(a)*(tall()?.62:1.4)*(1-suck));s.scale.set((tall()?1.15:1.5)*k,(tall()?.2875:.375)*k,1);s.material.opacity=.85+.15*Math.sin(a+1)});
  if(tt>1.1){const k=back(clamp((tt-1.1)/.3,0,1));bulb.visible=true;bulb.position.set(head.x,head.y+.78+Math.sin(tt*5)*.03,head.z);bulb.scale.setScalar(k*1.45);bulb.quaternion.copy(G.camera.quaternion);bulb.rotateZ(Math.sin(tt*7)*.1)}
  if(tt>T-.15)ui.flash.style.opacity=String(clamp((tt-(T-.15))/.12,0,1));if(t>=CLOCK[2])I.end()};
 function paint(){if(I.done||stage>1)return old();const w=innerWidth,h=innerHeight,c=S.cam,up=w<h;c.aspect=w/h;c.clearViewOffset();S.bg.uniforms.asp.value=w/h;
  if(stage===0){c.fov=26;const d=(up?5.2:3.5)-.25*clamp(I.t,0,1);c.position.set(0,.8,d);c.lookAt(0,up?.86:1.0,0);S.rim.intensity=1.6}
  else{c.fov=30;const tt=I.t-CLOCK[0],q=ease(clamp(tt/4,0,1)),wide=up?4.15:5.5,d=Math.max(wide/2/Math.tan(15*Math.PI/180)/c.aspect,up?4.5:5.4)*lerp(1.05,.93,q),x=up?2.46:2.42;c.position.set(x-.55+q*.4,1.5,d-.4);c.lookAt(x,up?1.34:1.12,-.2);S.rim.intensity=1.2}
  c.updateProjectionMatrix();c.updateMatrixWorld();const tm=R_.toneMapping,sh=R_.shadowMap.autoUpdate,ac=R_.autoClear,al=R_.getClearAlpha();R_.getClearColor(cc);R_.toneMapping=THREE.NoToneMapping;R_.shadowMap.autoUpdate=false;R_.autoClear=true;R_.setRenderTarget(null);R_.setClearColor(0x08060e,1);R_.render(S.scene,c);R_.toneMapping=tm;R_.shadowMap.autoUpdate=sh;R_.autoClear=ac;R_.setClearColor(cc,al)}
 /* any button, after the first second */
 I.skip=()=>{if(I.t>1&&!I.done){I.end();return true}return false};
 I.end=()=>{if(I.done)return;I.done=true;if(G.draw===paint)G.draw=old;ui.remove();for(const o of g){G.scene.remove(o);o.traverse(q=>{if(q.geometry&&!q.isSprite)q.geometry.dispose();if(q.material&&q.material!==MAT){q.material.map&&q.material.map.dispose();q.material.dispose()}})}if(I.world)P.shot(null,.7);W.setExpression('neutral');W.lookAt(null)};
 I.stats=()=>({calls:R_.info.render.calls,tris:R_.info.render.triangles});
 return I}
