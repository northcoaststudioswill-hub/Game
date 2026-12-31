/* G.finds: things to look for over the next hill. Light trails (finds-trails.js), the old promise stones and what they point at (here),
   and the gatherings (finds-gather.js). Every light, sign, beam and stone glow is drawn by ONE instanced mesh, moved by its shader.
   marks: what you have been shown and not found yet · tally(region) · near(pos,r) · firstTrail() · gathering · events trail, stone, gathering
   Saved in G.save.d.finds {tr, shown, beam, got, hint, gather, day, g1}. Found stones stay where they always were, in G.save.d.world.stones. */
import {THREE} from '../core/kit.js';import {TYPES} from '../core/data.js';import {createTrails,BONDS,TINT} from './finds-trails.js';import {createGather} from './finds-gather.js';
const SIGN=72,ORB=81,STONE=97,BEAM=113,MOTE=125,COL=133,MAX=134,GOLD='#ffc832',WHITE='#ffffff',NEARBY=170;
/* the turning signs, painted once on a small canvas: one round token for each bond ability */
function signs(){const c=document.createElement('canvas');c.width=1024;c.height=128;const g=c.getContext('2d');g.lineJoin=g.lineCap='round';
 const draw={DASH(){for(let i=0;i<3;i++){g.moveTo(-26+i*18,-20);g.lineTo(-8+i*18,0);g.lineTo(-26+i*18,20)}},
  SWIM(){for(const y of[-12,14]){g.moveTo(-32,y);g.quadraticCurveTo(-21,y-15,-10,y);g.quadraticCurveTo(0,y+15,11,y);g.quadraticCurveTo(21,y-15,32,y)}},
  CLIMB(){g.moveTo(-34,24);g.lineTo(-10,-14);g.lineTo(2,4);g.lineTo(14,-22);g.lineTo(34,24)},
  GLIDE(){g.moveTo(-34,-14);g.quadraticCurveTo(-14,-24,0,6);g.quadraticCurveTo(14,-24,34,-14);g.moveTo(-22,6);g.quadraticCurveTo(-9,2,0,20);g.quadraticCurveTo(9,2,22,6)},
  SMASH(){for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?24:33;g.moveTo(Math.cos(a)*13,Math.sin(a)*13);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}},
  DIG(){g.moveTo(-32,-12);g.lineTo(-12,-12);g.moveTo(12,-12);g.lineTo(32,-12);g.moveTo(0,-28);g.lineTo(0,24);g.moveTo(-15,10);g.lineTo(0,26);g.lineTo(15,10)},
  GLOW(){g.moveTo(0,-32);g.quadraticCurveTo(4,-4,32,0);g.quadraticCurveTo(4,4,0,32);g.quadraticCurveTo(-4,4,-32,0);g.quadraticCurveTo(-4,-4,0,-32)}};
 BONDS.forEach((k,i)=>{g.setTransform(1,0,0,1,64+i*128,64);const disc=(r,f)=>{g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=f;g.fill()};disc(56,'#3a3050');disc(52,'#fff6dc');disc(44,TINT[k]);g.save();g.beginPath();g.arc(0,0,44,0,7);g.clip();g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.ellipse(-8,-26,40,22,-.3,0,7);g.fill();g.restore();
  for(const[w,s]of[[17,'rgba(58,40,72,.85)'],[9,'#ffffff']]){g.beginPath();draw[k]();g.lineWidth=w;g.strokeStyle=s;g.stroke()}});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2;return t}
/* aA: size, brightness, phase, look. Looks: 0 light, 1 pool of light on the soil, 2 stone at night, 3 light that bobs through the soil, 4 beam, 5 to 11 signs, 12 mote, 13 column */
const VERT=`attribute vec3 aP;attribute vec3 aC;attribute vec4 aA;uniform float uT;uniform vec3 uA,uB;uniform float uArc,uNight;varying vec2 v;varying vec3 vC;varying vec4 vS;
void main(){v=position.xy;vC=aC;float k=aA.w,s=aA.x;vec3 p=aP;float fade=1.,pull=.55;vS=vec4(aA.y,k,1.,aA.z);
 if(k>11.5&&k<12.5){float f=fract(aA.z+uT*.55);p=mix(uA,uB,f);p.y+=sin(f*3.1416)*(.25+uArc);p.x+=sin(uT*3.+aA.z*20.)*.18;fade=sin(f*3.1416);}
 else if(k<.5)p.y+=sin(uT*1.7+aA.z)*.13;else if(k>2.5&&k<3.5){p.y+=.12+sin(uT*2.1+aA.z)*.5;pull=0.;}else if(k>4.5&&k<11.5)p.y+=sin(uT*1.3+aA.z)*.1;
 float d=distance(p,cameraPosition);
 if(s<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec4 mv;
 if(k>3.5&&k<4.5||k>12.5){vec3 to=cameraPosition-p;vec3 r=normalize(vec3(to.z,0.,-to.x)+vec3(1e-4,0.,0.));float w=max(s,d*(k<5.?.0052:.006));float h=k<5.?78.:s*9.;vec3 q=p+r*position.x*w+vec3(0.,(position.y*.5+.5)*h-1.5,0.);mv=viewMatrix*vec4(q,1.);v.y=position.y*.5+.5;pull=0.;vS.z=k<5.?smoothstep(4.,14.,d):1.;}
 else if(k>.5&&k<1.5){mv=viewMatrix*vec4(p+vec3(position.x*s,.06,position.y*s),1.);pull=.8;vS.z=1.-smoothstep(120.,165.,d);}
 else{mv=viewMatrix*vec4(p,1.);vec2 c=position.xy*s;
  if(k>4.5&&k<11.5){float t=cos(uT*1.15+aA.z);v.x*=t<0.?-1.:1.;c.x*=max(.13,abs(t));}
  if(k>1.5&&k<2.5){c*=(1.+.05*sin(uT*1.4+aA.z))*(1.+d*.011);c.y=(position.y+.72)*s*2.6*(1.+d*.007);fade=uNight;vS.z=1.-smoothstep(135.,185.,d);pull=1.2;}
  else vS.z=(1.-smoothstep(125.,170.,d))*smoothstep(s*.9,s*2.6,d);
  mv.xy+=c;}
 vS.z*=fade;float l=length(mv.xyz);mv.xyz*=1.-min(pull/max(l,.01),.3);gl_Position=projectionMatrix*mv;}`;
const FRAG=`varying vec2 v;varying vec3 vC;varying vec4 vS;uniform float uT;uniform sampler2D uS;
void main(){float k=vS.y,b=vS.x,r=length(v),a=0.;vec3 c=vC;
 if(k>3.5&&k<4.5||k>12.5){float x=abs(v.x),core=1.-smoothstep(.16,.4,x),side=1.-smoothstep(.3,1.,x);float up=1.-smoothstep(.35,1.,v.y);float run=.82+.18*sin(v.y*46.-uT*4.+vS.w);float hot=1.-smoothstep(.0,.2,x);c=mix(vC*1.06,vec3(1.),hot*.6);a=(core*.75+side*.5)*up*run*(.25+.75*b);if(k>12.5)a*=1.4;}
 else if(k>4.5&&k<11.5){vec4 t=texture2D(uS,vec2((k-5.+v.x*.5+.5)/8.,v.y*.5+.5));c=mix(mix(t.rgb,vec3(.93,.95,1.),.42),t.rgb*1.08,step(.8,b));a=t.a*(b<.8?b*1.6:1.);}
 else if(k>11.5){float g=exp(-r*r*5.);c=mix(vC,vec3(1.),g*.8);a=g*(1.-smoothstep(.7,1.,r));}
 else if(k>1.5&&k<2.5){vec2 q=vec2(v.x,(v.y+.72)*2.6);r=length(q);float g=exp(-r*r*7.)*(1.-smoothstep(.7,1.,abs(v.x))),g2=exp(-r*r*60.);float up=1.-smoothstep(0.,1.,(v.y+.72)/1.7);float s=exp(-v.x*v.x*(260.-150.*up))*up*step(-.72,v.y)*.9+max(0.,1.-abs(q.y)*24.)*(1.-smoothstep(.1,.7,abs(v.x)))*.6;c=mix(vC,vec3(1.,.98,.9),clamp(g2+s*.5,0.,1.));a=clamp(g*.5+g2*.8+s*.6,0.,1.)*b;}
 else{float on=min(b,1.),nx=step(1.5,b),core=1.-smoothstep(.2,.29,r),rim=smoothstep(.27,.31,r)*(1.-smoothstep(.37,.42,r));float halo=exp(-r*r*5.2)*(1.-smoothstep(.72,1.,r));
  float star=max(0.,1.-abs(v.x*v.y)*85.)*(1.-smoothstep(.3,.85,r))*(.65+.35*sin(uT*3.+vS.w));
  if(k>.5&&k<1.5){core*=.0;rim=smoothstep(.40,.46,r)*(1.-smoothstep(.52,.6,r));star=0.;halo*=1.25;}
  c=mix(mix(vC,vec3(1.),.62),vC*1.12,on);c=mix(c,vec3(1.,1.,.96),clamp(core*(.9-.15*on)+star*on*.6,0.,1.));
  a=max(max(core*mix(.8,1.,on),rim*mix(.6,1.,on)),max(halo*mix(.34,.72,on),star*on*.85));
  if(nx>.5){float f=fract(uT*.85),q=.4+.55*f;float w=smoothstep(q-.07,q-.02,r)*(1.-smoothstep(q,q+.05,r));a=max(a,w*(1.-f));c=mix(c,vec3(1.),w*.5);}}
 a*=vS.z;if(a<.006)discard;gl_FragColor=vec4(c,min(a,1.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function createFinds(G,W){
 const q=new THREE.PlaneGeometry(2,2),geo=new THREE.InstancedBufferGeometry();geo.index=q.index;geo.setAttribute('position',q.attributes.position);
 const at=(n)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(MAX*n),n);a.setUsage(THREE.DynamicDrawUsage);return a},aP=at(3),aC=at(3),aA=at(4);geo.setAttribute('aP',aP);geo.setAttribute('aC',aC);geo.setAttribute('aA',aA);geo.instanceCount=MAX;
 const U={uT:{value:0},uA:{value:new THREE.Vector3()},uB:{value:new THREE.Vector3()},uArc:{value:0},uNight:{value:0},uS:{value:signs()}},mat=new THREE.ShaderMaterial({uniforms:U,vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false});
 const mesh=new THREE.Mesh(geo,mat);mesh.name='finds';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=5;G.scene.add(mesh);
 const col=new THREE.Color(),items=[],marks=[],byKey={},v=new THREE.Vector3(),v2=new THREE.Vector3();let built=false,stale=true,slowT=0,on=-1,colT=0,moteOn=false,fresh=true,bigKey='';
 /* your own save, made whole. Old saves have none of this */
 const own=()=>{const d=G.save.d;let f=d.finds;if(!f||typeof f!=='object')f=d.finds={};if(!f.tr){f.tr={}}if(!f.shown)f.shown={};if(!f.beam)f.beam={};if(!f.got)f.got={};if(!f.hint)f.hint={};return f};
 const names=()=>G.audio&&G.audio.names||[],INSTEAD={trail:'shine',trail_end:'join',stone:'secret',gather:'secret'};
 const F={SIGN,ORB,own,
  snd(n,o){if(G.audio&&G.audio.play)G.audio.play(names().includes(n)?n:INSTEAD[n]||n,o)},
  put(i,x,y,z,c,size,b,phase,look){aP.setXYZ(i,x,y,z);col.set(c);aC.setXYZ(i,col.r,col.g,col.b);aA.setXYZW(i,size,b,phase,look)},
  move(i,x,y,z){aP.setXYZ(i,x,y,z)},flush(){aP.needsUpdate=aC.needsUpdate=aA.needsUpdate=true},
  motes(a,b,c,arc=0){if(!a){if(moteOn){moteOn=false;for(let i=MOTE;i<COL;i++)aA.setX(i,0);aA.needsUpdate=true}return}moteOn=true;U.uA.value.copy(a);U.uB.value.copy(b);U.uArc.value=arc;for(let i=MOTE;i<COL;i++)F.put(i,a.x,a.y,a.z,c,.3,1,(i-MOTE)/8,12);F.flush()},
  column(p,c){F.put(COL,p.x,p.y-1,p.z,c,1.1,1,0,13);colT=1.1;F.flush()},dirty(){stale=true}};
 const T=createTrails(G,W,F),M=createGather(G,W,F);

 /* ---- the hidden things: stones, Louie's caches, wild sprout patches ---- */
 const stones=()=>{const w=G.save.d.world=G.save.d.world||{};return w.stones=w.stones||{}};
 const louie=()=>G.town&&G.town.louie,dug=i=>!!(G.save.d.town&&G.save.d.town.tre&&G.save.d.town.tre[i]);
 const found=o=>o.kind==='stone'?o.ref.found:o.kind==='cache'?dug(o.n):!!own().got[o.key];
 function build(){items.length=0;for(const k in byKey)delete byKey[k];const add=(key,kind,x,y,z,color,ref,n)=>{const o={key,kind,x,y,z,color,ref,n,region:W.regionAt(x,z).id};items.push(o);byKey[key]=o;return o};
  W.secrets.forEach((s,i)=>add('s'+i,'stone',s.pos.x,s.pos.y,s.pos.z,WHITE,s,i));const L=louie();for(const c of L&&L.caches||[])add('c'+c.i,'cache',c.x,c.y,c.z,GOLD,c,c.i);
  for(const p of G.sprouts&&G.sprouts.gates||[])add('p'+p.id,'patch',p.pos.x,p.pos.y,p.pos.z,TYPES[p.type].c,p,p.id);built=!!(L&&L.caches&&L.caches.length)}
 /* what lies behind the shut Iron Dome is not pointed at from outside */
 const barred=i=>{const D=W.dome;return!!D&&D.closed&&D.bars(i.x,i.z)};F.barred=barred;
 /* reaching a patch, or having picked from it or opened it before, counts as finding it */
 function sweep(){const p=G.player.pos,o=own();let ch=false;for(const i of items){if(i.kind==='patch'&&!o.got[i.key]&&(i.ref.taken>0||i.ref.gate&&!i.ref.gate.alive||Math.abs(i.x-p.x)<6&&Math.abs(i.z-p.z)<6&&Math.abs(i.y-p.y)<6&&G.playing)){o.got[i.key]=1;ch=true}
   if(o.beam[i.key]&&(found(i)||Math.abs(i.x-p.x)<8&&Math.abs(i.z-p.z)<8)){delete o.beam[i.key];ch=true}else if(o.shown[i.key]&&!i.off&&found(i))ch=true}if(ch)stale=true}
 function remark(){stale=false;const o=own();marks.length=0;for(const i of items){i.off=found(i);if(o.shown[i.key]&&!i.off&&!barred(i))marks.push(i)}
  for(const t of T.list)if(o.shown['t'+t.id]&&!T.done(t)&&t.pos&&!barred(t.pos))marks.push(t.mark||(t.mark={x:t.pos.x,y:t.pos.y,z:t.pos.z,kind:'trail',color:TINT[t.bond],bond:t.bond}));
  const g=M.cur();if(g&&g.seen)marks.push({x:g.x,y:W.heightAt(g.x,g.z),z:g.z,kind:'gather',sp:g.sp,color:TYPES[G.DATA.sp(g.sp).t[0]].c});
  /* a big one you have seen, while it is out and about (wild-big.js) */
  const B=G.wild&&G.wild.big;if(B)for(const m of B.marks)marks.push(m);
  let n=BEAM;for(const k in o.beam){const i=byKey[k];if(!i||n>=MOTE||barred(i))continue;const shut=i.kind==='patch'&&i.ref.gate&&i.ref.gate.alive;F.put(n++,i.x,i.y-(i.kind==='stone'?.6:0),i.z,i.color,.24,shut?.5:1,n*1.7,4)}for(;n<MOTE;n++)aA.setX(n,0);
  for(let i=0;i<MOTE-BEAM+4&&STONE+i<BEAM;i++){const s=W.secrets[i];if(s&&!s.found)F.put(STONE+i,s.pos.x,s.pos.y-.4,s.pos.z,'#ffd873',3.4,1,i*1.3,2);else aA.setX(STONE+i,0)}F.flush()}
 /* up to three things not found yet: the nearest of each sort first, then whatever else is close, then anything at all */
 function pick(s){const L=items.filter(i=>i.ref!==s&&!found(i)&&!barred(i));for(const i of L)i.d=Math.hypot(i.x-s.pos.x,i.z-s.pos.z);L.sort((a,b)=>a.d-b.d);const C=L.filter(i=>i.d<NEARBY);if(!C.length)return L.slice(0,1);const O=[];for(const k of['cache','patch','stone']){const f=C.find(i=>i.kind===k);if(f)O.push(f)}for(const i of C)if(O.length<3&&!O.includes(i))O.push(i);return O.sort((a,b)=>a.d-b.d)}
 /* a Guardian's event, or its last word: the stones wait. Whoever still stands there afterwards gets what the stone has to say then */
 const hush=()=>{const A=G.guardians;return!!A&&!!(A.event||A.after)};
 function step(s,i){const first=!s.found;if(first){s.found=true;stones()[s.id]=1;G.save.give('petal',10);G.emit('stone',{id:s.id})}
  if(!built)build();const o=own(),P=pick(s),N=P.filter(i=>!o.beam[i.key]);if(!first&&!N.length)return;
  if(G.fx){G.fx.burst&&G.fx.burst('light',s.pos,{color:'#ffe9a0',n:18,size:.35});G.fx.ring&&G.fx.ring(s.pos,{color:'#ffe9a0',r:5,t:.9})}F.snd('stone',{pos:s.pos});
  for(const i of P){o.shown[i.key]=1;o.beam[i.key]=1}stale=true;const say=G.ui&&G.ui.toast,n=P.length,what=n>1?n+' things':'one thing';
  /* one message for the stone and what it shows */
  if(say&&first)say(n?'An old promise stone shows '+what+' to find. +10 petals':'An old promise stone, still warm. +10 petals',{icon:'petal'});else if(say&&n)say('It shows you '+what+' not found yet.');if(n)gaze(P,s)}

 /* ---- the camera looks where the stone points; any move of yours takes it back. If you walk or run onto the stone it waits until you let go of the
    stick or are at the middle; there Will stops for it, and the push you were already making does not count as wanting it back ---- */
 let look=null,held=false,still=false;const LK={pos:v,look:v2,t:.7},push=()=>Math.hypot(G.input.move.x,G.input.move.y)>.25,stand=on=>{if(still!==on){still=on;G.player.frozen=on}};
 /* where the camera stands for it: behind Will, on the side where none of the ring's own stones is in the way */
 const spot=(p,x,z,tall)=>{let best=99;const B=tall?6.5:5,free=(X,Z)=>!W.free||W.free(X,Z,.5);let bx=0,bz=0;for(const[b,s]of[[B,1.3],[B,-1.3],[B,2.6],[B,-2.6],[3.2,1.3],[3.2,-1.3],[8,1.6],[8,-1.6]]){let n=Math.abs(b-B)*.1;for(let i=0;i<=6;i++){const k=1-i/6*.85;if(!free(p.x-x*b*k+z*s*k,p.z-z*b*k-x*s*k))n+=2-k}
   for(let q=2;q<9;q++)if(!free(p.x+x*q,p.z+z*q)&&Math.abs(s)<2)n+=.15;if(n<best-.01){best=n;bx=-x*b+z*s;bz=-z*b-x*s}}v.set(p.x+bx,Math.max(p.y,G.world.heightAt(p.x+bx,p.z+bz))+(tall?3.6:3),p.z+bz)};
 function gaze(P,s){const p=G.player;if(!p.shot||!G.playing||G.battle&&G.battle.active||p.aim&&p.aim.active||p.locked||p.gliding||G.story&&G.story.busy)return;const n=P.length;look={P,i:-1,t:.35,each:n===1?2:n===2?1.4:.95,s,d:99}}
 function gazing(dt){const I=G.input,p=G.player,at=look.i>=0;if(at&&held&&!push())held=false;
  if(at&&(!held&&push()||Math.abs(I.look.x)+Math.abs(I.look.y)>.004||I.pressed('throw')||I.pressed('jump')||I.pressed('dodge')||I.pressed('bond')||I.pressed('sneak'))||G.mode!=='play'||G.battle&&G.battle.active){look=null;stand(false);if(at&&p.sight&&p.sight.distanceToSquared(v2)<.01)p.shot(null,.35);return}
  if(!at){const d=Math.hypot(p.pos.x-look.s.pos.x,p.pos.z-look.s.pos.z),nearer=d<look.d-.001;look.d=Math.min(look.d,d);if(d>9){look=null;return}/* still on the way in */if(push()&&d>1.9&&nearer){look.t-=dt;return}if(look.t<=dt){held=push();if(p.grounded)stand(true)}}
  if((look.t-=dt)>0)return;look.i++;if(look.i>=look.P.length){look=null;stand(false);p.shot(null,.7);return}look.t=look.each;const o=look.P[look.i],dx=o.x-p.pos.x,dz=o.z-p.pos.z,d=Math.hypot(dx,dz)||1,tall=innerWidth<innerHeight;spot(p.pos,dx/d,dz/d,tall);v2.set(o.x,Math.max(o.y+5,p.pos.y+1.5+d*.05),o.z);p.shot(LK)}

 function read(){const f=stones();for(const s of W.secrets)s.found=!!f[s.id];own();fresh=true;built=false;look=null;still=false;colT=0;aA.setX(COL,0);stale=true;slowT=0}
 /* and one that was already pointing lets go of him */
 G.on('guardianEvent',o=>{if(o.on&&look){const at=look.i>=0,p=G.player;look=null;stand(false);if(at&&p.sight&&p.sight.distanceToSquared(v2)<.01)p.shot(null,.35)}});
 G.on('newgame',read);G.on('loaded',read);G.on('ready',()=>T.place());for(const e of['treasure','gate','pluck'])G.on(e,()=>{slowT=0});
 G.on('gates',()=>{stale=true});G.on('domeDown',()=>{stale=true});G.on('slept',()=>{own().beam={};stale=true});
 function update(dt){U.uT.value=(U.uT.value+dt)%3600;const p=G.player&&G.player.pos;if(!p)return;const n=G.sky?G.sky.night||0:0;U.uNight.value=n;
  if(colT>0){colT-=dt;aA.setY(COL,Math.max(0,colT/1.1));if(colT<=0)aA.setX(COL,0);aA.needsUpdate=true}
  if(!G.save.d||G.mode==='title')return;
  if(fresh){if(!G.playing)return;fresh=false;build();T.reset();M.reset();on=-1;W.secrets.forEach((s,i)=>{if(Math.hypot(p.x-s.pos.x,p.z-s.pos.z)<7)on=i})}
  if(G.playing){let i=0;for(const s of W.secrets){const dx=Math.abs(p.x-s.pos.x),dz=Math.abs(p.z-s.pos.z);if(on===i){if(dx>8||dz>8)on=-1}else if(dx<4&&dz<4&&(on<0||!s.found)&&!hush()){on=i;step(s,i)}i++}T.update(dt)}
  if(look)gazing(dt);if(G.playing)M.update(dt);
  if((slowT-=dt)<=0){slowT=.45;if(!built)build();sweep();T.slow();if(G.playing)M.morning();const B=G.wild&&G.wild.big;if(B&&B.key!==bigKey){bigKey=B.key;stale=true}}
  if(stale)remark()}
 return{marks,update,trails:T.list,own,read,
  tally(id){const r={stones:[0,0],caches:[0,0],patches:[0,0],trails:[0,0]};if(!items.length)build();for(const i of items)if(i.region===id){const a=r[i.kind==='stone'?'stones':i.kind==='cache'?'caches':'patches'];a[1]++;if(found(i))a[0]++}for(const t of T.list)if(t.region===id){r.trails[1]++;if(T.done(t))r.trails[0]++}return r},
  near(pos,r=20){let b=null,m=r;for(const i of items){const dx=Math.abs(i.x-pos.x);if(dx>m)continue;const d=Math.hypot(dx,i.z-pos.z);if(d<m&&!found(i)&&!barred(i)){m=d;b=i}}return b},
  firstTrail:()=>T.first(),get next(){return T.next},get gathering(){return M.info},
  /* for tests and for anyone who wants one on purpose: gather({region,sp}) starts one, gather(null) ends it */
  gather(o){if(o===null){M.end(true);return false}return M.begin(o||{})},get gathered(){return M.mine},items,sites:M.SITES}}
