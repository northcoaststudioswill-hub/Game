/* gx_light.js: graphics swarm (fortieth pass). Ours. LIGHTING AND RENDERING.
   What is here: the renderer's settings (a tone curve and a colour grade per room, done inside every material's own shader, so there is no extra pass),
   how sharp to draw for a phone or a TV (and a governor that turns it down if frames run slow), a light rig per room laid over the room's own lights,
   depth haze, soft contact shadows under every character and the ball, the lantern's pool of light on the floor, and a vignette that is one CSS layer.
   Nothing here flashes: every value is a smooth function of how late the game is, or is set once per room.
   It hooks in by wrapping View methods (resize, setArena) and the renderer's render(); view.js is not edited. */

/* THE GRADE. three.js leaves one tone mapping slot for your own curve (CustomToneMapping) and gives it one number, the exposure.
   We put two things in that number: the room (whole part, in fours) and the exposure (what is left). The curve then knows which room it is in and
   can lean the shadows one way and the lights another (split toning), lift the colour a little, and roll bright things off softly instead of clipping. */
T3.ShaderChunk.tonemapping_pars_fragment=T3.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
`vec3 CustomToneMapping( vec3 color ) {
 float rm=floor(toneMappingExposure*.25+.001);float ex=toneMappingExposure-rm*4.;
 vec3 sT=rm<.5?vec3(.90,.98,1.10):rm<1.5?vec3(.92,.95,1.12):rm<2.5?vec3(1.0,.92,1.06):vec3(1.);
 vec3 hT=rm<.5?vec3(1.05,1.0,.92):rm<1.5?vec3(1.08,1.01,.90):rm<2.5?vec3(1.06,1.0,.92):vec3(1.);
 vec3 c=max(color*ex,0.);float l=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(l),c,1.1)*mix(sT,hT,smoothstep(.02,.5,l));c=max(c,0.);
 vec3 o=max(c-.62,0.);c=min(c,.62)+o/(1.+o/.38);
 return clamp(mix(c,c*c*(3.-2.*c),.16),0.,1.);
}`);

const GXL={
 /* q: 0 low (small or slow device: no added lights), 1 mid, 2 high. ps: the governor's share of the pixel ratio. auto: let the governor work. */
 q:2,ps:1,auto:true,V:null,k:0,room:null,_t:0,_n:0,_sum:0,_hold:0,_chg:0,_fast:0,
 /* each room: exposure, the grade's room number, haze (colour early, colour late, near, far), shadow colour, shadow shape (how long, which way), vignette colour */
 ROOM:{
  basement:{rm:0,ex:1.04,fog:['#2a1c16','#120c0c',11,46],sh:'#120804',sop:.8,len:1,vg:'18,8,4',pool:.2},
  sidelot:{rm:1,ex:1.02,fog:['#f2b88a','#39406e',16,130],sh:'#081428',sop:.78,len:1.7,vg:'30,14,40',pool:.06},
  living:{rm:2,ex:1.1,fog:['#2c1d18','#140e12',11,44],sh:'#12060a',sop:.82,len:1,vg:'22,8,10',pool:.14}},
 init(V){if(this.V)return;this.V=V;const r=V.r,sm=Math.min(screen.width||9999,screen.height||9999);
  /* a phone starts in the middle; a very small or old one at the bottom */
  this.q=sm<=360?0:sm<=540||(window.matchMedia&&matchMedia('(pointer:coarse)').matches&&sm<=820)?1:2;
  r.toneMapping=T3.CustomToneMapping;r.toneMappingExposure=12+1;
  /* things in the room that are really signs for the player keep their exact colours: the zone, the target, the arrow, the landing ring, the pitch-colour disc, the comic words */
  [V.zone,V.ret,V.arrow,V.landR,V.ballRing].forEach(o=>{if(o&&o.material){o.material.toneMapped=false;o.material.fog=false}});V.words.forEach(o=>{o.s.material.toneMapped=false;o.s.material.fog=false});
  V.ball.material.fog=false;V.ball.children.forEach(c=>{if(c.material)c.material.fog=false});V.trail.forEach(s=>s.material.fog=false);V.parts.forEach(p=>p.s.material.fog=false);V.bits.forEach(p=>p.s.material.fog=false);
  V.scene.fog=new T3.Fog(0x201814,11,46);
  /* the shadow picture: dark and tight where the feet are, a wide soft skirt round it. White with alpha, so the material's colour tints it per room. */
  this.shT=ctex(128,128,g=>{const d=g.createRadialGradient(64,64,0,64,64,64);d.addColorStop(0,'rgba(255,255,255,1)');d.addColorStop(.26,'rgba(255,255,255,.9)');d.addColorStop(.5,'rgba(255,255,255,.5)');d.addColorStop(.76,'rgba(255,255,255,.15)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,128,128)});
  this.shG=new T3.PlaneGeometry(1,1);this.shC=new T3.Color('#170c06');
  /* the ball is a lantern: it throws a small warm pool on the floor under it */
  this.pool=new T3.Mesh(this.shG,new T3.MeshBasicMaterial({map:GLOWT(),color:'#ffb45a',transparent:true,opacity:0,depthWrite:false,blending:T3.AdditiveBlending,fog:false}));this.pool.rotation.x=-Math.PI/2;this.pool.position.y=.024;this.pool.visible=false;this.pool.renderOrder=1;V.dyn.add(this.pool);
  this.up(V.bshadow,1);
  /* the rim light and the fill: two lights of ours that stay in the scene and are re-aimed per room, so the light count never changes mid-game (a change recompiles every shader) */
  if(this.q>0){this.rim=new T3.DirectionalLight(0xffffff,0);this.rim.userData.gx=1;V.scene.add(this.rim)}
  /* the vignette: one still CSS layer over the canvas and under the HUD */
  const gl=r.domElement,v=this.vg=document.createElement('div');v.id='gxv';v.style.cssText='position:fixed;inset:0;pointer-events:none';if(gl.parentNode)gl.insertAdjacentElement('afterend',v);
  /* everything of ours that must be right at the moment of drawing happens just before the game's own render call */
  const rr=r.render.bind(r),me=this;r.render=function(sc,cam){if(sc===V.scene)me.pre();rr(sc,cam)};
  if(V.ar)this.rig(V.ar)},
 /* a blob shadow the view made becomes the holder of ours: its own picture is switched off, ours hangs under it and can be shaped, slid and faded freely */
 up(sh,ball){sh.material.visible=false;const c=new T3.Mesh(this.shG,new T3.MeshBasicMaterial({map:this.shT,color:this.shC,transparent:true,depthWrite:false}));c.material.color=this.shC;c.renderOrder=ball?2:0;sh.add(c);sh.userData.gx=c;c.userData.ball=!!ball;return c},
 /* the room's lights, as we want them. b = the room's own lights (hemisphere, key, and two more), k = how late it is (0 first pitch, 1 last out) */
 rig(a){const R=this.ROOM[a.id];this.room=R;if(!R)return;const V=this.V,A=a.A,L=a.lights,rim=this.rim;
  this.fogA=new T3.Color(R.fog[0]);this.fogB=new T3.Color(R.fog[1]);V.scene.fog.near=R.fog[2];V.scene.fog.far=R.fog[3];this.fn0=R.fog[2];this.ff0=R.fog[3];this.shC.set(R.sh);
  /* glows and other additive things must not be hazed: haze on an additive picture shows up as a grey square */
  a.g.traverse(o=>{const m=o.material;if(m&&!Array.isArray(m)&&(m.blending===T3.AdditiveBlending||o.isSprite)&&m.fog!==false){m.fog=false;m.needsUpdate=true}});
  if(a.id==='basement'){L[0].color.set(0xffeedc);L[0].groundColor.set(0x4a3a34);L[1].color.set(0xffe6c8);L[1].position.set(-3.5,6,4.5);L[2].color.set(0xffc478);L[3].color.set(0xffc478);
   if(rim){rim.color.set(0x9cc0ff);rim.position.set(3.5,4.2,-A.depth-2);rim.target.position.set(0,.8,-3);}}
  else if(a.id==='sidelot'){L[0].color.set(0xb4ccff);L[0].groundColor.set(0x5c7c34);
   /* the sun is already behind the far fence and to the right: it is the rim. Our light is the bounce off the near house, low and warm, from the left. */
   if(rim){rim.color.set(0xffc890);rim.position.set(-7,2.2,-2);rim.target.position.set(0,.9,-4)}}
  else{L[0].color.set(0xffe8cc);L[0].groundColor.set(0x5a3c30);L[1].color.set(0xffe2b4);L[1].position.set(-3.5,6,4.5);L[2].color.set(0xffb868);L[3].color.set(0xffe0b0);
   /* the window is on the far wall, to the right: daylight comes in over everyone's shoulder */
   if(rim){rim.color.set(0xbcd6ff);rim.position.set(RMX(A,3)+1.5,3.2,-A.depth-2);rim.target.position.set(-1,.8,-3)}}
  if(rim){if(rim.target.parent!==V.scene)V.scene.add(rim.target);rim.target.updateMatrixWorld()}
  /* which way shadows lie: away from the sun on the lot, straight down indoors */
  if(a.id==='sidelot'){const p=L[1].position,h=Math.hypot(p.x,p.z);this.sdx=-p.x/h;this.sdz=-p.z/h}else{this.sdx=0;this.sdz=0}
  this.vg.style.background='radial-gradient(ellipse 78% 74% at 50% 47%,rgba('+R.vg+',0) 58%,rgba('+R.vg+',.2) 82%,rgba('+R.vg+',.46) 100%)';
  /* the room tells its lights how late it is; we set ours right after it, every time */
  if(!a._gxm){a._gxm=1;const m0=a.mood;a.mood=k=>{if(m0)m0.call(a,k);GXL.mood(k)}}
  this.mood(this.k||0)},
 mood(k){this.k=k;const V=this.V,a=V&&V.ar,R=this.room;if(!a||!R)return;const L=a.lights,rim=this.rim,e=k*k,lo=this.q<1,dk=V._dk||1;/* dk: the view's own dimmer for a dark-room game */this._dk=dk;
  V.scene.fog.color.copy(this.fogA).lerp(this.fogB,a.id==='sidelot'?e:k);
  if(a.id==='basement'){L[0].intensity=(.5-.14*k+(lo?.1:0))*dk;L[1].intensity=(.62-.3*k)*dk;/* the two bulbs are the room's own (it sets them every tick) */if(rim)rim.intensity=(.42+.1*k)*dk}
  else if(a.id==='sidelot'){L[0].intensity=(.62-.2*e+(lo?.08:0))*dk;L[1].intensity=(1.18-.82*e)*dk;L[2].intensity=(.34-.06*e)*dk;if(rim)rim.intensity=(.3-.2*e)*dk}
  else{L[0].intensity=(.5-.14*k+(lo?.1:0))*dk;L[1].intensity=(.58-.28*k)*dk;L[2].intensity=(1.15+.55*k)*dk;L[3].intensity=.62*dk;if(rim)rim.intensity=(.5*(1-k)*(1-k)+.06)*dk}
  V.r.toneMappingExposure=R.rm*4+R.ex*(1-(a.id==='sidelot'?.1*e:.04*k))},
 /* HOW SHARP. A phone: the screen's own ratio, never more than 2. A big screen: never more pixels than a budget (a 4K TV would otherwise draw 8 million a frame).
    Then the governor's share on top. */
 ratio(w,h,dpr){const cap=Math.min(dpr||1,2),bud=this.q>1?4.2e6:this.q>0?2.6e6:1.5e6;return Math.max(.5,Math.min(cap,Math.sqrt(bud/Math.max(1,w*h)))*this.ps)},
 /* the governor: if real frames have been slow for a second and a half, draw a little less sharp; if they have been quick for a long while, give some back. A few steps, far apart, then it stops. */
 gov(){const n=performance.now(),d=n-this._t;this._t=n;if(!this.auto||d<4||d>120){return}if(this._hold>0){this._hold--;return}this._sum+=d;if(++this._n<90)return;const avg=this._sum/this._n;this._n=0;this._sum=0;const V=this.V;
  if(avg>23&&this.ps>.56&&this._chg<8){this.ps=Math.max(.55,this.ps*.86);this._chg++;this._hold=60;this._fast=0;V.resize(V.w,V.h,this._dpr)}
  else if(avg<17.6&&this.ps<1&&this._chg<8){if(++this._fast>=8){this.ps=Math.min(1,this.ps/.86);this._chg++;this._hold=60;this._fast=0;V.resize(V.w,V.h,this._dpr)}}else this._fast=0},
 /* just before each frame is drawn: shadows and the lantern's pool follow what the view has just placed */
 pre(){/* BUG FIX (forty-first pass, ours): the haze was measured from the lens, so the high camera, which stands a long way off, greyed the whole floor. It starts further out when the camera does. */{if(this.ff0){const cp=this.V.cam.position,dd=Math.max(0,Math.hypot(cp.x,cp.y,cp.z-5)-11);this.V.scene.fog.near=this.fn0+dd;this.V.scene.fog.far=this.ff0+dd}}const V=this.V,R=this.room;this.gov();if(!R)return;if((V._dk||1)!==this._dk)this.mood(this.k);const late=1-.3*this.k,len=R.len,dx=this.sdx,dz=this.sdz,ang=Math.atan2(-dx,-dz);
  for(const key in V.models){const m=V.models[key],sh=m.sh;if(!sh||!m.root.visible)continue;const c=sh.userData.gx||this.up(sh,0),y=Math.max(0,m.root.position.y),f=1+y*.4;
   c.material.opacity=R.sop*late*(1-Math.min(.7,y*.45));
   if(len>1){const o=(len-1)*.5+y*.5;c.rotation.z=ang;c.scale.set(.92*f,(.92+len-1)*f,1);c.position.set(dx*o,-dz*o,0)}else{if(c.rotation.z)c.rotation.z=0;c.scale.set(1.04*f,.94*f,1);c.position.set(0,0,0)}}
  const b=V.bshadow,c=b.userData.gx,by=V.ball.position.y,on=V.ball.visible&&b.visible;if(c){c.material.opacity=b.material.opacity*.85;c.scale.setScalar(1.25)}
  const p=this.pool;p.visible=on&&by<3;if(p.visible){p.position.x=V.ball.position.x;p.position.z=V.ball.position.z;p.scale.setScalar(1+by*.7);p.material.opacity=(R.pool+.16*this.k)*(1-by/3)}}
};
window.GXL=GXL;
/* the hooks: three View methods wrapped, nothing in view.js changed */
{const P=View.prototype,rs=P.resize,sa=P.setArena,sg=P.setGame;
 /* a new game threw the old models away but left their shadows on the floor (they live in dyn, and were being taken out of scene): a stray blob sat in the batter's box all game. Take them out properly. */
 P.setGame=function(G){for(const k in this.models){const h=this.models[k].sh;if(h&&h.parent)h.parent.remove(h)}return sg.call(this,G)};
 P.resize=function(w,h,dpr){GXL.init(this);GXL._dpr=dpr||1;return rs.call(this,w,h,GXL.ratio(w,h,dpr))};
 P.setArena=function(id){const was=this.ar;const r=sa.call(this,id);GXL.init(this);if(this.ar!==was)GXL.rig(this.ar);return r}}
