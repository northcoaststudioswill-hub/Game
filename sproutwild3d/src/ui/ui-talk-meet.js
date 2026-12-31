/* The first time a kind joins you: no picture on stripes, but the buddy itself, where it stood, with the real valley behind it.
   The camera glides down to it, it hops for joy, does the thing its kind does, and looks up at you. A tap goes on; nothing is cut.
   createMeets(G,U,views) -> {open(b,at) -> scene or null when there is no clear view, update(dt)} ; scene {el, t, update(dt), close()} */
import {THREE,clamp,angDiff,mergeGeometries} from '../core/kit.js';import {TYPES,sp} from '../core/data.js';
/* what each kind does when it is being itself */
const HABIT={CINDERCAP:'puff',MAGMOSS:'dim',PEBBLIT:'dig',BOULDERHOUND:'shakeoff',DRIZZLET:'hopspin',TIDEBUD:'stretch',ZIPWIG:'buzz',VOLTHARE:'thump',FERNFANG:'sniff',BLOOMBOAR:'shakeoff',CLOVERIMP:'scratch',AURICORN:'paw',MELONKIN:'peek',PYTHORN:'tilt',LANTERNWISP:'raise',STONESQUIRE:'dim',CUYAPUP:'scratch',BESSLING:'honk',GRASSKIN:'stretch',EMBERCAP:'puff',TIDESTAG:'paw',FERNHOWL:'howl',CUYAFLARE:'stretch',BESSIE:'honk',MOSSMAN:'bow',PECKLET:'hopspin',LUCKNUT:'hopspin',HONKOLITH:'raise',CODPIECE:'shakeoff',NEIGHSAYER:'paw',TOADHOLE:'puff',
 PECKERHEAD:'crownfix',NUTSACKER:'bow',DUNKLUMP:'stretch',ABYSMAL:'puff',RIVETROUT:'thump',DANGIT:'scratch',DAMNIT:'hum',FLAMINGONE:'tilt',HAGWASH:'scratch',SOURPUFF:'paw',NICKELKID:'shakeoff',HICCENTAUR:'stretch',OHFER:'bow',OOMPAPAW:'stretch',BLIMPLE:'puff',ZEPPELOAF:'stretch',RETCHLING:'bow',RETCHARD:'bow'};
export const MEET_CSS=`#ui.says .toasts{top:calc(var(--st) + 2px)}
.meet{position:absolute;inset:0;pointer-events:none}.meet .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,14,30,.34),transparent 22%,transparent 52%,rgba(12,14,30,.62) 82%,rgba(12,14,30,.84));animation:meetf .7s both}
.meet .lo{position:absolute;left:var(--sl);right:var(--sr);bottom:calc(var(--sb) + 10px);max-width:620px;margin:0 auto;animation:meetu .5s .75s both cubic-bezier(.2,.9,.3,1)}
.meet .nf{display:inline-block;background:var(--gold);color:var(--ink);border:3px solid var(--ink);border-radius:9px;font-size:13px;font-weight:900;letter-spacing:.09em;padding:2px 10px;margin-bottom:5px}
.meet .nl{display:flex;align-items:center;gap:9px;margin-top:3px}.meet h2{font-size:clamp(34px,10vw,54px);font-weight:900;letter-spacing:.035em;line-height:1.02;color:var(--cream);-webkit-text-stroke:7px var(--ink);paint-order:stroke fill}.meet .lv{font-weight:900;color:var(--gold);font-size:19px;text-shadow:0 2px 0 var(--ink),0 0 5px var(--ink)}
.meet .bnd{background:rgba(16,24,32,.88);border:2px solid var(--ink);margin-top:9px}.meet .tap{font-size:13px;font-weight:900;letter-spacing:.1em;color:var(--cream);text-align:center;margin-top:12px;text-shadow:0 1px 3px var(--ink);animation:low 1s infinite alternate}
@keyframes meetf{from{opacity:0}}@keyframes meetu{from{transform:translateY(46px);opacity:0}}
@media (orientation:landscape) and (max-height:559px){.meet .lo{max-width:none;display:grid;grid-template-columns:auto minmax(230px,350px);justify-content:space-between;align-items:end;gap:0 22px;bottom:var(--sb)}.meet .nf{margin-bottom:3px}.meet h2{font-size:40px}.meet .bnd{margin-top:0}.meet .nl{margin-top:0}.meet .tap{grid-column:1/-1;margin-top:6px}.meet .sh{background:linear-gradient(180deg,rgba(12,14,30,.3),transparent 20%,transparent 46%,rgba(12,14,30,.6) 80%,rgba(12,14,30,.84))}}
@media (orientation:landscape) and (max-height:350px){.meet h2{font-size:32px}}`;
/* how far back the valley is held: soft dark shells round the camera, just behind the buddy. One draw */
const N=7;let veil=null;
function getVeil(){if(veil)return veil;const L=[];for(let i=0;i<N;i++){const g=new THREE.SphereGeometry(1,40,24);g.deleteAttribute('normal');g.deleteAttribute('uv');const a=new Float32Array(g.attributes.position.count).fill(i/(N-1));g.setAttribute('i',new THREE.BufferAttribute(a,1));L.push(g)}
 const m=new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,uniforms:{r:{value:4},k:{value:0},c:{value:new THREE.Color('#141a3c')}},vertexShader:'attribute float i;uniform float r;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(r+i*i*7.+i*1.2),1.);}',fragmentShader:'uniform float k;uniform vec3 c;void main(){gl_FragColor=vec4(c,k);}'});
 veil=new THREE.Mesh(mergeGeometries(L,false),m);veil.frustumCulled=false;veil.renderOrder=26;veil.visible=false;return veil}
export function createMeets(G,U,views){const {h}=U,going=[],will=new THREE.Vector3(),v=new THREE.Vector3(),bp=new THREE.Vector3();let cur=null;
 const snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}},fx=(n,a,b)=>{try{G.fx[n]&&G.fx[n](a,b)}catch(e){}},call=(s,m,p)=>{try{G.audio.voice&&G.audio.voice(s,m,{pos:p})}catch(e){}};
 function open(b,at,bond){const s=sp(b.sp),P=G.player;if(!s||!at||!at.pos||!P.shot||!G.creatures.make)return null;const W=G.world,p=new THREE.Vector3(at.pos.x,0,at.pos.z),far=Math.hypot(p.x-P.pos.x,p.z-P.pos.z);if(!(far<42))return null;
  const gy=W.groundAt?W.groundAt(p.x,p.z,(at.pos.y||0)+.8):W.heightAt(p.x,p.z),wl=W.waterAt(p.x,p.z),swim=wl!==null&&wl-gy>s.h*.35;p.y=swim?Math.max(gy,wl-s.h*.3):gy;let m=null,shot=null;
  /* the measured view first; the camera's own search after that */
  const inf=G.creatures.info?G.creatures.info(b.sp):null,size={h:s.h,r:clamp(s.h*.45,.3,1),w:inf?inf.wide*s.h:s.h*.6};shot=views.low(p,size);if(!shot){const q=P.view&&P.view({pos:p,height:s.h},{d:4+s.h*2,up:.7});if(q&&views.clear(q.pos,v.set(p.x,p.y+s.h*.6,p.z),size.r+.3)){const dx=q.pos.x-p.x,dz=q.pos.z-p.z;shot={pos:q.pos,look:q.look,fov:0,yaw:Math.atan2(dx,dz),to:Math.atan2(P.pos.x-p.x,P.pos.z-p.z),d:Math.hypot(dx,dz)}}}
  if(!shot)return null;try{m=G.creatures.make(b.sp,{dark:0})}catch(e){return null}
  const T=TYPES[s.t[0]],B=bond||['',''],side=clamp(angDiff(shot.yaw,shot.to),-1,1),yaw=shot.yaw+side*.3;m.root.position.copy(p);m.root.rotation.y=yaw;m.root.visible=false;m.setMove(0,{swim});
  /* Will stands beside the camera: it looks up his way, and we still see its face */
  will.set(p.x+Math.sin(shot.yaw+side*.24)*3,p.y+s.h*.8+1.05,p.z+Math.cos(shot.yaw+side*.24)*3);
  const el=h('div.meet',{},[h('div.sh'),h('div.lo',{},[h('div',{},[h('div.nf',{text:'A NEW FRIEND!'}),h('h2',{text:b.sp}),h('div.nl',{},[h('span.lv',{text:'Lv '+b.lv}),...s.t.map(U.chip)])]),h('div.bnd',{html:U.icon(s.bond)+`<span><b>${U.can()}: ${B[0]}</b><br>${B[1]}</span>`}),h('div.tap',{text:U.touch()?'TAP TO GO ON':'PRESS TO GO ON'})])]);
  const ve=getVeil();if(ve.parent!==G.scene)G.scene.add(ve);ve.visible=true;P.shot({pos:shot.pos,look:shot.look,fov:shot.fov,t:1.35});snd('reveal',{vol:.75});let step=0,next=0;
  /* no tall flower right in front of the lens. They stand up again afterwards */
  const undo=[];if(G.flora.clearArea)for(const k of[.4,.66,.93]){bp.lerpVectors(p,shot.pos,k);const u=G.flora.clearArea(bp.x,bp.z,.5);if(typeof u==='function')undo.push(u)}
  const S={el,undo,t:0,model:m,shot,at:p,k:0,closed:false,
   update(dt){const t=S.t+=dt;/* grass lies down round it, and on the way to it */if(G.flora.bend){G.flora.bend(p,size.r*1.7+.7);G.flora.bend(bp.lerpVectors(p,shot.pos,.42),1.1);G.flora.bend(bp.lerpVectors(p,shot.pos,.74),1.1);G.flora.bend(bp.copy(shot.pos).setY(p.y),1.2)}
    if(step<1&&t>.42){step=1;m.root.visible=true;m.pop&&m.pop(.05);v.set(p.x,p.y+s.h*.5,p.z);fx('burst','light',v,{color:T.l,n:18});fx('ring',p,{color:'#fff2b0',r:size.r*3+.6,t:.6})}
    if(step>=1&&m.pop&&t<1.2){const k=clamp((t-.42)/.34,0,1);m.pop(k<1?.05+.95*(1+2.4*Math.pow(k-1,3)+1.4*Math.pow(k-1,2)):1)}
    if(step<2&&t>.95){step=2;m.play('happy');call(b.sp,'happy',p);v.set(p.x,p.y+s.h*1.05,p.z);fx('burst','heart',v,{n:4,size:.7})}
    if(step<3&&t>1.5){step=3;/* a slow drift in, so the picture never quite stands still */bp.lerpVectors(shot.look,shot.pos,.93);bp.x+=Math.cos(shot.yaw)*shot.d*.07;bp.z-=Math.sin(shot.yaw)*shot.d*.07;bp.y=Math.max(bp.y,G.world.heightAt(bp.x,bp.z)+.6);P.shot({pos:bp.clone(),look:shot.look,fov:shot.fov,t:11})}
    if(step<4&&t>2.5){step=4;m.play(HABIT[b.sp]||'tilt')||m.play('look');next=t+4.6}
    if(step>=4&&t>next){next=t+5.4;step++;m.play(step%2?'happy':HABIT[b.sp]||'tilt')}
    /* and up at you */m.lookAt&&m.lookAt(t>1.9?will:G.camera.position);m.update(dt);S.k=Math.min(1,S.k+dt*1.1);shells(S,1)},
   close(){if(S.closed)return;S.closed=true;if(cur===S)cur=null;P.shot(null,1.15);if(step<1){m.root.visible=true;step=1}going.push({S,m,t:0,done:false})},
   /* gone at once, with no goodbye: the game it belonged to is over */
   drop(){if(S.closed)return;S.closed=true;if(cur===S)cur=null;m.dispose();for(const u of undo)u();if(veil)veil.visible=false}};
  cur=S;return S}
 function shells(S,k){if(!veil)return;veil.position.copy(G.camera.position);const u=veil.material.uniforms,d=G.camera.position.distanceTo(S.at);u.r.value=d+.55+S.model.radius;u.k.value=.12*S.k*k;veil.visible=S.k*k>.01}
 /* afterwards it goes on ahead, as light, while the camera drifts back to you */
 function update(dt){for(let i=going.length-1;i>=0;i--){const o=going[i],m=o.m;o.t+=dt;const k=clamp(o.t/.5,0,1);if(m.pop&&!o.done)m.pop(Math.max(.02,1-k*k));m.flash&&!o.done&&m.flash('#fff2c4',.4+.6*k);if(!o.done)m.update(dt);if(!cur)shells(o.S,1-k);if(k>=1&&!o.done){o.done=true;v.copy(o.S.at);v.y+=m.height*.4;fx('burst','light',v,{color:'#ffe9a0',n:16});m.dispose()}if(o.done&&o.t>1){for(const u of o.S.undo)u();going.splice(i,1);if(!cur&&veil)veil.visible=false}}}
 const reset=()=>{if(cur)cur.drop();for(const o of going.splice(0)){if(!o.done)o.m.dispose();for(const u of o.S.undo)u()}if(veil)veil.visible=false};
 return{open,update,reset,get on(){return!!cur}}}
