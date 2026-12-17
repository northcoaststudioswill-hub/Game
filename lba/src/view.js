'use strict';
/* =====================================================================
   LBA view: puts the game on screen. Reads the Game (core.js) every
   frame and poses the bodies, moves the cameras, throws the confetti.
   ===================================================================== */
const BOX={x:-.66,z:.08}; /* where the hitter stands */
/* SUPERS THAT LOOK LIKE WHO THEY ARE (ours, thirty-seventh pass). Little cut-out shapes thrown about by a super, drawn once on a canvas each.
   Which shapes a person gets comes from their bible entry (Erin's sprouts, Gary's van, Vern's one star, Volt's unread badge); the shapes and the pairing are ours. */
const SHPD={
 sprout:g=>{g.strokeStyle='#3a8a2a';g.lineWidth=5;g.beginPath();g.moveTo(32,60);g.lineTo(32,30);g.stroke();g.fillStyle='#7ad84a';g.beginPath();g.ellipse(20,26,14,8,-.5,0,6.3);g.fill();g.beginPath();g.ellipse(44,22,14,8,.5,0,6.3);g.fill()},
 tree:g=>{g.fillStyle='#7a5030';g.fillRect(27,40,10,22);g.fillStyle='#3aa04a';g.beginPath();g.arc(32,26,22,0,6.3);g.fill();g.fillStyle='#5ac85a';g.beginPath();g.arc(25,20,9,0,6.3);g.fill()},
 zuke:g=>{g.fillStyle='#2f7a2a';g.beginPath();g.ellipse(32,32,28,10,-.6,0,6.3);g.fill();g.fillStyle='#5aa83a';g.beginPath();g.ellipse(28,30,20,4,-.6,0,6.3);g.fill();g.fillStyle='#e8c050';g.beginPath();g.arc(54,16,5,0,6.3);g.fill()},
 chip:g=>{g.fillStyle='#d83030';g.beginPath();g.arc(32,32,26,0,6.3);g.fill();g.strokeStyle='#fff';g.lineWidth=6;g.setLineDash([8,8]);g.beginPath();g.arc(32,32,21,0,6.3);g.stroke();g.setLineDash([]);g.fillStyle='#fff';g.beginPath();g.arc(32,32,10,0,6.3);g.fill()},
 paw:g=>{g.fillStyle='#e89040';g.beginPath();g.ellipse(32,42,14,12,0,0,6.3);g.fill();[[14,24],[25,15],[39,15],[50,24]].forEach(q=>{g.beginPath();g.arc(q[0],q[1],7,0,6.3);g.fill()})},
 heart:g=>{g.fillStyle='#ff4a8a';g.beginPath();g.moveTo(32,56);g.bezierCurveTo(-6,30,14,0,32,18);g.bezierCurveTo(50,0,70,30,32,56);g.fill()},
 tear:g=>{g.fillStyle='#6ac8ff';g.beginPath();g.moveTo(32,4);g.bezierCurveTo(50,30,52,58,32,58);g.bezierCurveTo(12,58,14,30,32,4);g.fill();g.fillStyle='#e0f6ff';g.beginPath();g.arc(26,42,5,0,6.3);g.fill()},
 wheel:g=>{g.fillStyle='#202024';g.beginPath();g.arc(32,32,28,0,6.3);g.fill();g.fillStyle='#b8b8c0';g.beginPath();g.arc(32,32,13,0,6.3);g.fill();g.fillStyle='#202024';g.beginPath();g.arc(32,32,4,0,6.3);g.fill()},
 swirl:g=>{g.strokeStyle='#e8f4ff';g.lineWidth=5;g.beginPath();for(let a=0;a<12;a+=.2){const r=2+a*2.3;g.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}g.stroke()},
 stone:g=>{g.fillStyle='#8a8a90';g.beginPath();g.moveTo(10,44);g.lineTo(16,18);g.lineTo(38,8);g.lineTo(56,24);g.lineTo(54,50);g.lineTo(28,58);g.closePath();g.fill();g.fillStyle='#b0b0b8';g.beginPath();g.moveTo(18,22);g.lineTo(37,12);g.lineTo(34,28);g.closePath();g.fill()},
 leaf:g=>{g.fillStyle='#5aa83a';g.beginPath();g.ellipse(32,32,26,12,-.8,0,6.3);g.fill();g.strokeStyle='#2f6a20';g.lineWidth=3;g.beginPath();g.moveTo(14,50);g.lineTo(50,14);g.stroke()},
 sun:g=>{g.fillStyle='#fff0a0';g.beginPath();g.arc(32,32,13,0,6.3);g.fill();g.strokeStyle='#ffd040';g.lineWidth=5;for(let i=0;i<8;i++){const a=i*.785;g.beginPath();g.moveTo(32+Math.cos(a)*18,32+Math.sin(a)*18);g.lineTo(32+Math.cos(a)*29,32+Math.sin(a)*29);g.stroke()}},
 clock:g=>{g.fillStyle='#fff8e8';g.beginPath();g.arc(32,32,26,0,6.3);g.fill();g.strokeStyle='#1f4a5a';g.lineWidth=5;g.stroke();g.beginPath();g.moveTo(32,32);g.lineTo(32,14);g.moveTo(32,32);g.lineTo(46,38);g.stroke()},
 gold:g=>{g.fillStyle='#f0c840';g.beginPath();g.moveTo(32,4);g.lineTo(40,26);g.lineTo(60,32);g.lineTo(40,38);g.lineTo(32,60);g.lineTo(24,38);g.lineTo(4,32);g.lineTo(24,26);g.closePath();g.fill()},
 gear:g=>{g.fillStyle='#9a8a70';for(let i=0;i<8;i++){g.save();g.translate(32,32);g.rotate(i*.785);g.fillRect(-5,-29,10,12);g.restore()}g.beginPath();g.arc(32,32,19,0,6.3);g.fill();g.fillStyle='#3a3440';g.beginPath();g.arc(32,32,7,0,6.3);g.fill()},
 mic:g=>{g.fillStyle='#303038';g.fillRect(28,34,8,24);g.fillStyle='#b8b8c8';g.beginPath();g.ellipse(32,22,12,16,0,0,6.3);g.fill();g.strokeStyle='#ff2e88';g.lineWidth=3;g.beginPath();g.moveTo(20,22);g.lineTo(44,22);g.stroke()},
 play:g=>{g.fillStyle='#ff3030';g.fillRect(4,12,56,40);g.fillStyle='#fff';g.beginPath();g.moveTo(26,22);g.lineTo(42,32);g.lineTo(26,42);g.closePath();g.fill()},
 glitch:g=>{['#3ad8ff','#ff3ad8','#e0a820','#ffffff'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(6+i*9,8+((i*23)%34),30,11)})},
 tube:g=>{g.lineWidth=12;g.strokeStyle='#ff7a3a';g.beginPath();g.arc(32,32,19,0,6.3);g.stroke();g.strokeStyle='#fff';g.setLineDash([10,14]);g.beginPath();g.arc(32,32,19,0,6.3);g.stroke();g.setLineDash([])},
 can:g=>{g.fillStyle='#c8c8d0';g.fillRect(14,16,36,34);g.fillStyle='#b87848';g.fillRect(14,24,36,18);g.fillStyle='#e8e8f0';g.beginPath();g.ellipse(32,16,18,6,0,0,6.3);g.fill()},
 button:g=>{g.fillStyle='#404048';g.fillRect(8,36,48,16);g.fillStyle='#ff2020';g.beginPath();g.ellipse(32,34,20,12,0,0,6.3);g.fill();g.fillStyle='#ff8080';g.beginPath();g.ellipse(27,30,7,4,0,0,6.3);g.fill()},
 feather:g=>{g.fillStyle='#f4f4f4';g.beginPath();g.ellipse(32,30,10,26,.5,0,6.3);g.fill();g.strokeStyle='#a0a0a8';g.lineWidth=2;g.beginPath();g.moveTo(46,58);g.lineTo(20,8);g.stroke()},
 star:g=>{g.fillStyle='#ffd23a';g.beginPath();for(let i=0;i<10;i++){const r=i%2?11:27,a=i*.628-1.571;g.lineTo(32+Math.cos(a)*r,34+Math.sin(a)*r)}g.closePath();g.fill();g.strokeStyle='#a07010';g.lineWidth=3;g.stroke()},
 food:g=>{g.fillStyle='#f4f4f4';g.beginPath();g.ellipse(32,40,28,12,0,0,6.3);g.fill();g.fillStyle='#c8782a';g.beginPath();g.ellipse(30,32,16,11,0,0,6.3);g.fill();g.fillStyle='#a8d838';g.beginPath();g.arc(44,30,6,0,6.3);g.fill()},
 badge:g=>{g.fillStyle='#ff3030';g.beginPath();g.arc(32,32,26,0,6.3);g.fill();g.fillStyle='#fff';g.font='bold 22px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('400',32,33)},
 ticket:g=>{g.fillStyle='#f8f4d8';g.fillRect(10,6,44,52);g.fillStyle='#486830';g.fillRect(10,6,44,10);g.fillStyle='#808070';for(let i=0;i<4;i++)g.fillRect(16,24+i*8,32-i*5,3)},
 tent:g=>{g.fillStyle='#d8c8a0';g.beginPath();g.moveTo(32,8);g.lineTo(60,56);g.lineTo(4,56);g.closePath();g.fill();g.fillStyle='#6a5a40';g.beginPath();g.moveTo(32,26);g.lineTo(42,56);g.lineTo(22,56);g.closePath();g.fill()},
 receipt:g=>{g.fillStyle='#ffffff';g.beginPath();g.moveTo(14,4);g.lineTo(50,4);g.lineTo(50,60);for(let i=0;i<6;i++)g.lineTo(47-i*6,i%2?60:54);g.lineTo(14,60);g.closePath();g.fill();g.fillStyle='#e85838';for(let i=0;i<5;i++)g.fillRect(19,12+i*8,i===4?26:18,3)},
 cookie:g=>{g.fillStyle='#c8904a';g.beginPath();g.arc(32,32,26,0,6.3);g.fill();g.fillStyle='#4a2a14';[[22,22],[40,20],[34,38],[20,40],[44,42]].forEach(q=>{g.beginPath();g.arc(q[0],q[1],4,0,6.3);g.fill()})},
 flame:g=>{g.fillStyle='#ff4a1a';g.beginPath();g.moveTo(32,2);g.bezierCurveTo(56,28,54,60,32,60);g.bezierCurveTo(10,60,8,28,32,2);g.fill();g.fillStyle='#ffd23a';g.beginPath();g.moveTo(32,26);g.bezierCurveTo(44,40,42,58,32,58);g.bezierCurveTo(22,58,20,40,32,26);g.fill()},
 ad:g=>{g.fillStyle='#ffd23a';g.fillRect(4,14,56,36);g.fillStyle='#28102a';g.font='bold 24px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('AD',32,33)},
 stamp:g=>{g.strokeStyle='#d02030';g.lineWidth=6;g.beginPath();g.arc(32,32,25,0,6.3);g.stroke();g.beginPath();g.arc(32,32,14,0,6.3);g.stroke()},
 hum:g=>{g.strokeStyle='#9ab8ff';g.lineWidth=5;g.beginPath();for(let x=4;x<=60;x+=2)g.lineTo(x,32+Math.sin(x*.3)*12);g.stroke()},
 server:g=>{g.fillStyle='#3a4050';g.fillRect(12,6,40,52);for(let i=0;i<4;i++){g.fillStyle=i%2?'#7aff5a':'#40a0ff';g.fillRect(18,12+i*12,6,5);g.fillStyle='#565c6c';g.fillRect(28,12+i*12,18,5)}},
 bolt:g=>{g.fillStyle='#ffe23a';g.beginPath();g.moveTo(36,2);g.lineTo(12,36);g.lineTo(30,36);g.lineTo(24,62);g.lineTo(52,24);g.lineTo(34,24);g.closePath();g.fill()}};
/* camera shots that cut in and out instead of gliding (ours) */
const CUTS={walkup:1,stare:1,stareB:1,stare2:1,super:1,kcam:1,kpit:1,bag:1,hrwall:1};
const SHPT={};function shapeTex(k){if(!SHPT[k]){const c=document.createElement('canvas');c.width=c.height=64;SHPD[k](c.getContext('2d'));const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;SHPT[k]=t}return SHPT[k]}
/* whose super throws what (ours: picked to match each bible entry) */
const SUPX={will:['tree'],erin:['sprout'],marcus:['chip'],louie:['paw','star'],bottie:['server','bolt'],bibi:[],mama:['tear'],corbin:['heart'],derek:['wheel'],gasguy:['swirl'],nexx:['heart'],ranger:['stone'],thorn:['leaf'],gvir:[],elder:['sun'],oracle:['clock'],kael:['gold','gear'],bobbys:['mic'],byron:['cookie'],ruby:['tear'],algo:['play'],zeke:['glitch'],june:['zuke'],brick:['tube'],gary:['wheel'],beef:['can'],cache:['button','bolt'],glenn:['feather'],trish:['wheel'],vern:['star'],desmond:['food'],volt:['badge'],hank:['stone','hum'],merv:['leaf'],todd:['ticket'],pappy:['tent'],mort:['clock'],edric:['stamp'],ratchet:['receipt'],kyron:['mic','cookie'],saphhy:['flame'],feed:['ad','play']};
/* and the words that come off it: the fighter's own super callouts and pops (canon, from finishers.js), nothing new */
const SUPW={zeke:['FIXED: NOTHING','KNOWN ISSUE',"WON'T FIX",'WORKS FOR ME','CLOSED AS DUPLICATE','SHIPPED.'],vern:['HM.'],mort:['ALREADY HAPPENED.'],desmond:['NOM','NOM','NOM'],ratchet:['CLICK','CLICK'],todd:['HALT.'],glenn:['NEXT QUESTION.'],gasguy:['AIR IS FREE.'],nexx:['THIS IS CONTENT.'],brick:["TUBIN', BRO."],volt:['FOUR HUNDRED UNREAD.'],elder:['THE LIGHT REMEMBERS.'],algo:['THERE IS ALWAYS ONE MORE.'],feed:['THIS SCENE IS LOSING VIEWERS.'],mama:["RUBY. MOMMY'S BUSY."],saphhy:['(RAGE MODE.)']};
const WRDT={};function wordTex(w,col){const k=w+'|'+col;if(!WRDT[k]){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');let f=84;g.font='900 '+f+'px "Arial Black",Impact,sans-serif';while(g.measureText(w).width>480&&f>30){f-=4;g.font='900 '+f+'px "Arial Black",Impact,sans-serif'}g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=f*.22;g.strokeStyle='#14121a';g.strokeText(w,256,66);g.fillStyle=col;g.fillText(w,256,66);const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;WRDT[k]=t}return WRDT[k]}
class View{
 constructor(canvas){
  T3.ColorManagement.legacyMode=false;
  this.r=new T3.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});this.r.outputEncoding=T3.sRGBEncoding;
  this.scene=new T3.Scene();this.cam=new T3.PerspectiveCamera(50,1,.08,400);this.cp=new T3.Vector3(0,3,8);this.cl=new T3.Vector3(0,1,-4);
  this.models={};this.wpn={};this.t=0;this.mode='menu';this.w=1;this.h=1;this.portrait=false;this.shift=0;
  this.dyn=new T3.Group();this.scene.add(this.dyn);
  /* the ball: it is a little lantern, so it glows */
  this.ball=mk(gSph(),mat('#fff0c0',{e:'#ffc860',ei:.9}),this.dyn,0,1,0,.062);this.ballGlow=glow(this.ball,0,0,0,7,'#ffc050',.55);/* stitches, so you can see it turn */mk(gTor(.05),'#c83030',this.ball,0,0,0,.97,.97,.97,.6,0,0);mk(gTor(.05),'#c83030',this.ball,0,0,0,.97,.97,.97,-.6,0,1.5708);
  /* THE HITTER'S EYE YOU CAN READ (twenty-eighth pass). Will: "It's a little hard to read the colors off the pitches. They all just kind of glow." The colour was all additive light on a cream ball, so everything washed out toward white.
     Now, while the eye is open, the ball itself is painted the pitch's colour and wears a flat disc of that colour with a dark rim: paint, not glow. */
  {const cv=document.createElement('canvas');cv.width=cv.height=96;const c2=cv.getContext('2d');c2.fillStyle='#fff';c2.beginPath();c2.arc(48,48,40,0,6.3);c2.fill();c2.lineWidth=9;c2.strokeStyle='#0a0c10';c2.stroke();
   this.ballRing=new T3.Sprite(new T3.SpriteMaterial({map:new T3.CanvasTexture(cv),color:'#fff',transparent:true,depthWrite:false}));this.ballRing.scale.setScalar(4.6);this.ballRing.visible=false;this.ball.add(this.ballRing);this.ballM0={c:this.ball.material.color.clone(),e:this.ball.material.emissive.clone(),ei:this.ball.material.emissiveIntensity}}
  this.bshadow=this.blob(.2);this.trail=[];for(let i=0;i<10;i++){const s=glow(this.dyn,0,-9,0,.3,'#ffb040',.0);this.trail.push(s)}this.tp=[];
  /* the strike zone, the pitcher's target, the hitter's arrow */
  const zp=[[-ZONE.x,ZONE.y0],[ZONE.x,ZONE.y0],[ZONE.x,ZONE.y1],[-ZONE.x,ZONE.y1]].map(p=>new T3.Vector3(p[0],p[1],0));
  this.zone=new T3.LineLoop(new T3.BufferGeometry().setFromPoints(zp),new T3.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.55}));this.dyn.add(this.zone);
  this.ret=new T3.Sprite(new T3.SpriteMaterial({map:ctex(64,64,(g)=>{g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(32,32,22,0,6.3);g.stroke();g.beginPath();g.moveTo(32,2);g.lineTo(32,18);g.moveTo(32,46);g.lineTo(32,62);g.moveTo(2,32);g.lineTo(18,32);g.moveTo(46,32);g.lineTo(62,32);g.stroke()}),color:0xffd23a,transparent:true,depthTest:false}));this.ret.scale.setScalar(.26);this.dyn.add(this.ret);
  this.arrow=new T3.Mesh(new T3.PlaneGeometry(.5,2.2),new T3.MeshBasicMaterial({map:ctex(64,256,(g)=>{const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(255,210,58,.95)');gr.addColorStop(1,'rgba(255,210,58,0)');g.fillStyle=gr;g.beginPath();g.moveTo(32,0);g.lineTo(64,64);g.lineTo(44,64);g.lineTo(44,256);g.lineTo(20,256);g.lineTo(20,64);g.lineTo(0,64);g.closePath();g.fill()}),transparent:true,depthWrite:false}));
  this.arrow.rotation.x=-Math.PI/2;this.arrowG=grp(this.dyn,0,.03,-.2);this.arrowG.add(this.arrow);this.arrow.position.z=-1.5;
  /* particles */
  this.parts=[];for(let i=0;i<90;i++){const s=new T3.Sprite(new T3.SpriteMaterial({map:GLOWT(),transparent:true,depthWrite:false}));s.visible=false;this.dyn.add(s);this.parts.push({s,life:0,v:new T3.Vector3()})}
  this.dropped=grp(this.dyn);
  /* GAME FEEL (ours, thirty-seventh pass): hs is a hit-stop the view asks ui.js for, punch a quick kick of the lens, wob a cartoon wobble of the camera, sq the ball's squash */
  this.hs=0;this.punch=0;this.wob=0;this.sq=0;this._pvy=0;
  this.bits=[];for(let i=0;i<48;i++){const s=new T3.Sprite(new T3.SpriteMaterial({map:shapeTex('star'),transparent:true,depthWrite:false}));s.visible=false;this.dyn.add(s);this.bits.push({s,life:0,max:1,v:new T3.Vector3(),spin:0,size:.2})}
  this.words=[];for(let i=0;i<5;i++){const s=new T3.Sprite(new T3.SpriteMaterial({map:wordTex('!','#fff'),transparent:true,depthWrite:false,depthTest:false}));s.visible=false;s.renderOrder=6;this.dyn.add(s);this.words.push({s,life:0,max:1,v:new T3.Vector3(),size:1})}
  /* where a fly ball is coming down: a ring on the floor, so a ball in the air can be read on a phone */
  this.landR=new T3.Mesh(new T3.RingGeometry(.2,.27,28),new T3.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));this.landR.rotation.x=-Math.PI/2;this.landR.visible=false;this.dyn.add(this.landR);
 }
 /* cut-out shapes: like burst(), but each one a little picture that tumbles and bounces */
 bit(x,y,z,n,k,sp,life,size,grav){let j=0;const arr=Array.isArray(k);for(const b of this.bits){if(b.life>0)continue;b.life=b.max=life*(.7+Math.random()*.5);b.s.visible=true;b.s.position.set(x,y,z);b.v.set((Math.random()-.5)*sp,(.3+Math.random()*.9)*sp,(Math.random()-.5)*sp);b.g=grav===undefined?6:grav;b.spin=(Math.random()-.5)*12;b.size=size*(.7+Math.random()*.6);b.s.material.map=shapeTex(arr?k[Math.floor(Math.random()*k.length)]:k);b.s.material.rotation=Math.random()*6.28;if(++j>=n)break}}
 /* a word in the room, big comic letters that pop up and float */
 word(w,x,y,z,col,size,life,vy){let o=null;for(const q of this.words)if(q.life<=0){o=q;break}if(!o){o=this.words[0];for(const q of this.words)if(q.life<o.life)o=q}o.life=o.max=life||1.3;o.s.visible=true;o.s.position.set(x,y,z);o.v.set(0,vy===undefined?.5:vy,0);o.size=size||1;o.s.material.map=wordTex(w,col||'#ffd23a');o.s.material.opacity=1}
 /* optional hook into the room (arenas.js may offer react(kind, how much)) */
 arReact(k,v){/* merge: the room hears every game event itself through on(e) (ar.react(e,view)); calling it again here with a word and a number would hand the crowd a bad event */return}
 blob(r){const m=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:BLOBT(),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.scale.setScalar(r*2);m.position.y=.02;this.dyn.add(m);return m}
 resize(w,h,dpr){this.w=w;this.h=h;this.portrait=h>w*1.05;this.r.setPixelRatio(Math.min(dpr||1,2));this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
 setArena(id){
  if(this.ar&&this.ar.id===id)return;if(this.ar){this.scene.remove(this.ar.g);this.ar.lights.forEach(l=>this.scene.remove(l))}
  const A=ARX[id],a=ARENA_BUILD[id](A);/* the rooms were furnished by hand against the old walls: carry whatever stood by a wall out to where that wall is now (RMX, RMZ in core.js) */[a.g,a.ceil].forEach(q=>q&&q.children.forEach(o=>{if(o===a.ceil||o.userData.keep)return;const z0=o.position.z;/* what hangs flat on the wall behind the plate or on the far wall stays where it was across the wall */if(z0<A.back-.3&&z0>-A.depth+.35)o.position.x=RMX(A,o.position.x);o.position.z=RMZ(A,z0)}));(a.lights||[]).forEach(l=>{if(l.isPointLight){l.position.x=RMX(A,l.position.x)}});bake(a.g);a.id=id;a.A=A;this.ar=a;this.scene.add(a.g);a.lights.forEach(l=>this.scene.add(l));this.scene.background=new T3.Color(a.bg);a.board.draw(null)}
 setGame(G){this.G=G;this.stage=null;for(const k in this.models){this.scene.remove(this.models[k].root);this.scene.remove(this.models[k].sh)}this.models={};this.setArena(G.arena.id);this.ar.board.draw(G);this.lastScore=-1;this.mode='plate';this.snap=true;this.wo=null;this.bag=null;this.hrc=null;this.hrW=null;this.kpB=0;this.fd=undefined;
  while(this.dropped.children.length)this.dropped.remove(this.dropped.children[0])}
 model(key,c,ghost){let m=this.models[key];if(!m){m=buildChar(c);bake(m.root);m.sh=this.blob(.44*m.s*(c.look.w||1));m.ph=Math.random()*6;m.face=0;this.scene.add(m.root);this.models[key]=m;m.pose=zero();if(ghost)setGhost(m,true)}m.used=true;if(m.lf!==this.fn){m.pf=m.lf;m.lf=this.fn}return m}
 weapon(c){if(!(c.id in this.wpn))this.wpn[c.id]=buildWeapon(c.wk);return this.wpn[c.id]}
 put(m,x,z,face,k){m.root.visible=true;m.sh.visible=true;m.root.position.x=x;m.root.position.z=z;m.sh.position.x=x;m.sh.position.z=z;
  if(face!==undefined){let d=face-m.face;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;m.face+=d*(k||.25);m.root.rotation.y=m.face}}
 burst(x,y,z,n,col,sp,life,size,grav){let k=0;for(const p of this.parts){if(p.life>0)continue;p.life=p.max=life*(.6+Math.random()*.6);p.s.visible=true;p.s.position.set(x,y,z);p.v.set((Math.random()-.5)*sp,Math.random()*sp*.9,(Math.random()-.5)*sp);p.g=grav===undefined?4:grav;
   p.s.material.color.set(Array.isArray(col)?col[Math.floor(Math.random()*col.length)]:col);p.size=size*(.6+Math.random()*.8);p.s.material.blending=grav===0?T3.NormalBlending:T3.AdditiveBlending;if(++k>=n)break}}
 /* SUPER BUNT: a ring under the hitter while it is armed, and what comes off the bat depends on whose super it is (the kind is theirs, from the fighter) */
 superFx(dt,G){const t=this.t,B=G.ball,ph=G.phase;
  if(!this.aura){const mk2=(g,c)=>{const m=new T3.Mesh(g,new T3.MeshBasicMaterial({color:c,transparent:true,opacity:0,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide}));m.visible=false;this.scene.add(m);return m};
   this.aura=mk2(new T3.RingGeometry(.34,.5,28),'#ffd23a');this.aura.rotation.x=-Math.PI/2;this.ring=mk2(new T3.RingGeometry(.82,1,40),'#ffffff');this.ring.rotation.x=-Math.PI/2;this.beam=mk2(new T3.BoxGeometry(1,1,1),'#ffffff');this.pil=mk2(new T3.CylinderGeometry(.3,.5,7,18,1,true),'#ffd23a')}
  const on=G.superOn&&this.mode!=='break'&&(ph==='select'||ph==='intro'||ph==='windup'||ph==='delivery'||ph==='flight'),bp=this.batPos||{x:BOX.x,z:BOX.z,s:1},c=G.batter.col;
  this.aura.visible=on;if(on){this.aura.material.color.set(c);this.aura.material.opacity=.55+Math.sin(t*9)*.25;const s=1+Math.sin(t*5)*.12;this.aura.scale.set(s,s,1);this.aura.position.set(bp.x,.03,bp.z);this.aura.rotation.z=t*2;
   if(Math.random()<.5){const a=Math.random()*6.28;this.burst(bp.x+Math.cos(a)*.42,.05,bp.z+Math.sin(a)*.42,1,Math.random()<.3?'#ffffff':c,.2,.7,.16,-4)}}
  const S=this.sfx;let ro=0,bo=0,co=0;
  if(S){const a=t-S.t0,mv=ph==='live';if(a>2.4||(!mv&&a>.9))this.sfx=null;else{
   ro=Math.max(0,1-a/.7);if(ro>0){const s=.4+a*(S.k==='nuke'?10:5.5);this.ring.scale.set(s,s,1);this.ring.position.set(0,.04,.1);this.ring.material.color.set(S.k==='nuke'?'#ffffff':S.col)}
   if(S.k==='pillar'){co=Math.max(0,1-a/.9);this.pil.position.set(0,3.5,.1);this.pil.material.color.set(S.col);this.pil.scale.set(1+a*.7,1,1+a*.7);if(mv&&Math.random()<.6)this.burst(B.x,B.y,B.z,1,[S.col,'#ffffff'],.5,.5,.2,-2)}
   else if(S.k==='beam'){bo=Math.max(0,1-a/.6);const dx=B.x,dz=B.z-.1,l=Math.hypot(dx,dz)||.01;this.beam.position.set(dx/2,Math.max(.2,B.y*.5+.3),.1+dz/2);this.beam.scale.set(.07+bo*.12,.07+bo*.12,l);this.beam.rotation.set(0,Math.atan2(dx,dz),0);this.beam.material.color.set(S.col);if(mv&&Math.random()<.5)this.burst(B.x,B.y,B.z,1,[S.col,'#ffffff'],.4,.3,.2,0)}
   else if(mv){
    if(S.k==='stampede'){if(B.y<.3||Math.random()<.4)this.burst(B.x,.08,B.z,2,['#b89868','#d8c8a8','#8a7050'],1.6,.7,.42,0)}
    else if(S.k==='geyser')this.burst(B.x,.05,B.z,2,['#5ac8ff','#c8f0ff','#ffffff'],1.2,.7,.22,-5);
    else if(S.k==='rushx')this.burst(B.x,B.y,B.z,2,['#ffffff',S.col],.25,.35,.3,0);
    else if(S.k==='nuke'){if(Math.random()<.7)this.burst(B.x,B.y,B.z,2,['#ff5a2a','#ffd23a','#4a4a4a'],1.4,.8,.34,-1.5)}
    else this.burst(B.x,B.y,B.z,1,['#ff5a2a','#ffd23a',S.col],1,.5,.24,2)}}}
  /* THEIR OWN (ours): each super throws that person's shapes off the ball as it goes, and their own words (canon callouts only) come up off it */
  if(this.sfx&&ph==='live'){const S3=this.sfx,a=t-S3.t0,X=SUPX[S3.id],W=SUPW[S3.id];if(X&&X.length&&Math.random()<(this.mode==='hrball'?.12:S3.k==='stampede'?.5:.3))this.bit(B.x,S3.k==='stampede'?.12:B.y,B.z,1,X,S3.k==='stampede'?1.6:1.1,1.1,this.mode==='hrball'?.14:.22,S3.k==='stampede'?9:4);
   if(W){S3.wn=S3.wn||0;if(S3.wn<Math.min(3,W.length)&&a>.35+S3.wn*.5){const w=W[(S3.wn+(S3.w0===undefined?(S3.w0=Math.floor(Math.random()*W.length)):S3.w0))%W.length];this.word(w,B.x+(Math.random()-.5)*.6,Math.min(B.y+.7,2.2),B.z,'#ffffff',1.25,1.2,.5);S3.wn++}}}
  /* the looks that belong to one person: a very large Louie, Merv or Byron lands on the infield; Brick's lazy river floods the floor */
  const gp=this.sfx&&GIANT[this.sfx.id];if(gp){const S2=this.sfx,a=t-S2.t0;if(a>.12&&a<2.1){const m=this.model('giant:'+S2.id,S2.ch),p=this._gp||(this._gp=zero());for(const k of PK)p[k]=0;gp(t,p);m.expr='g';m.noLook=true;applyPose(m,p,1);const y=Math.max(0,1-(a-.12)/.3);this.put(m,0,-3.4,0,1);m.root.scale.setScalar(3.4);m.sh.scale.setScalar(3.4);m.root.position.y=y*y*9;
    if(!S2.landed&&y===0){S2.landed=true;this.shake=.6;this.burst(0,.1,-3.4,30,['#d8d0c0','#b8a888','#ffffff'],5,.9,.5,0)}}}
  if(!this.water){this.water=new T3.Mesh(new T3.PlaneGeometry(16,18),new T3.MeshBasicMaterial({color:'#3aa0e8',transparent:true,opacity:0,depthWrite:false}));this.water.rotation.x=-Math.PI/2;this.water.position.set(0,.05,-5);this.water.visible=false;this.scene.add(this.water)}
  {const S2=this.sfx,w=S2&&S2.id==='brick'?t-S2.t0:-1;this.water.visible=w>=0&&w<2.3;if(this.water.visible){this.water.position.y=.03+Math.min(.16,w*.5)+Math.sin(t*3)*.01;this.water.material.opacity=.5*Math.min(1,w*4)*Math.min(1,(2.3-w)*2);if(Math.random()<.3)this.burst((Math.random()-.5)*8,.2,-1-Math.random()*8,1,['#c8f0ff','#ffffff'],.6,.5,.2,-1)}}
  this.ring.visible=ro>0;this.ring.material.opacity=ro*.8;this.beam.visible=bo>0;this.beam.material.opacity=bo*.85;this.pil.visible=co>0;this.pil.material.opacity=co*.6}
 /* things the game tells us happened */
 on(e){const G=this.G,B=G.ball;
  if(this.ar&&this.ar.react)this.ar.react(e,this);/* the room's crowd and critters react (arenas.js, thirty-seventh pass) */
  if(e.e==='close'){const bp3=bpos(e.b);for(let i=0;i<12;i++){const a=i*.524;this.burst(bp3.x+Math.cos(a)*.25,.06,bp3.z+Math.sin(a)*.25,1,e.safe?'#7ae86a':'#ff6a5a',1.6,.45,.14,0)}}
  if(e.e==='close'&&e.safe)this.safeS={id:e.ch.id,t:this.t};
  /* the close one is decided: hold on the bag a moment longer, then back out (ours) */if(e.e==='close'){this.punch=Math.max(this.punch,.6);this.cheer=Math.max(this.cheer||0,.9);this.arReact('close',e.safe?1:.6);if(this.bag&&!this.bag.end)this.bag.end=this.t+.85}
  if((e.e==='tagbase'||e.e==='safe'||e.e==='tagman'||(e.e==='out'&&e.how!=='k'))&&this.bag&&!this.bag.end)this.bag.end=this.t+.6;
  if(e.e==='k'){/* after the strike cam, a look at the pitcher (ours) */this.kpA=this.t+.95;this.kpB=this.t+1.85;this.cheer=Math.max(this.cheer||0,.7);this.arReact('k',1)}
  if(e.e==='final'){this.arReact(e.walkoff?'walkoff':'final',1);if(e.walkoff){/* WALK-OFF (ours): the game holds on it, then everybody piles on the mound under a confetti cannon */this.wo={t:this.t};this.hs=Math.max(this.hs,.3);this.wob=Math.max(this.wob,1.2);this.cheer=2.2}}if(e.e==='flyout')this.showB={id:e.f.id,t:this.t};if(e.e==='clank'&&e.house&&this.ar&&this.ar.poke)this.ar.poke(e.n);
  if(e.e==='bunt'&&!e.whiff){/* a ring off the bat, bigger and whiter the squarer it was hit, and a knock to the camera on the hard ones */{const q=e.q||0,col=e.perfect?'#ffffff':q>.65?'#ffe9a8':q>.4?'#ffc860':'#c8a070';for(let i=0;i<10+Math.round(q*14);i++){const a=i*.62;this.burst(B.x+Math.cos(a)*.05,B.y+Math.sin(a)*.05,B.z,1,col,2.2+q*3,.22,.1+q*.1,0)}if(e.type!=='soft')this.shake=Math.max(this.shake,.08+q*.2*(e.type==='power'?1.4:.7))}this.cheer=Math.max(this.cheer||0,e.perfect?.8:.35);this.burst(B.x,B.y,B.z,e.perfect?16:7,e.sup?['#ff5a2a','#ffd23a']:'#fff2c0',e.perfect?5:3,.35,.22);if(e.perfect&&e.type==='power')this.wantFlip=true;this.flame=e.sup||(e.perfect&&e.type==='power');if(e.sup)this.sfx={k:G.batter.suk||'spark',col:G.batter.col,t0:this.t,id:G.batter.id,ch:G.batter};/* the bat is let go a moment after the bunt, not at the instant of it: there is a bunt to see first */this.buntT=this.t;this.buntTy=e.type;this.dropAt=this.t+.24;/* where the ball was drawn when it met the bat: a late bunt meets it past the plate, and the rules put it back in front (ours) */this._bc=this._bc||{};this._bc.x=this.ball.position.x;this._bc.y=this.ball.position.y;this._bc.z=this.ball.position.z;
   /* THE HIT ITSELF (ours, thirty-seventh pass): the game holds for a blink as long as the hit was good (ui.js reads hs), the lens kicks, the ball goes flat on the bat, a flash where they met, dust off the hitter's feet */
   {const q=e.q||0,pw=e.type==='power';this.hs=Math.max(this.hs,e.perfect?.12:pw?.04+q*.06:e.type==='aim'?.035:.025);this.punch=Math.max(this.punch,e.perfect?1:.25+q*(pw?.5:.25));this.sq=1;this.whip=this.t;this.burst(B.x,B.y,B.z,1,'#ffffff',0,.1,e.perfect?1.7:.9,0);if(pw&&q>.6)this.wob=Math.max(this.wob,e.perfect?1:.5);{const bp=this.batPos||BOX;this.burst(bp.x,.05,bp.z,3+Math.round(q*5),this.ar&&this.ar.A.id==='sidelot'?'#b89868':'#d0d0d0',1.4,.4,.26,0)}
    /* will it go out? the rules already know where it is going (traj): if it reaches the far wall in the air, the camera rides with it */
    const A=G.arena;this.hrc=null;this.bag=null;this.hrW=null;if(G.traj)for(const s2 of G.traj){if(s2.y<.09||s2.y>A.ceil-.12)break;if(s2.z<-A.depth+.3||(A.hr==='walls'&&Math.abs(s2.x)>A.hw-.3&&s2.z<-A.hw+.3)){this.hrc={t0:this.t};break}}
    if(e.sup){const c=G.batter,X=SUPX[c.id];this.word(c.su,BOX.x+.35,1.85*(c.sc||1),BOX.z-.3,'#ffd23a',1.9,1.7,.3);if(X&&X.length)this.bit(B.x,B.y,B.z,12,X,2.6,1.5,.28,6);this.arReact('super',1)}else this.arReact('hit',q)}}
  else if(e.e==='deflect'){this.burst(B.x,B.y,B.z,12,'#ffffff',3,.3,.2);this.shake=Math.max(this.shake,.2)}
  else if(e.e==='land')this.burst(B.x,.05,B.z,5,this.ar.id==='sidelot'?'#b89868':'#c8c8c8',1.6,.5,.3,0);
  else if(e.e==='clank'||e.e==='ceiling')this.burst(B.x,B.y,B.z,6,'#ffffff',2.5,.3,.18);
  else if(e.e==='hr'){/* it hits the wall (ours): the game holds, the camera wobbles like it got hit too, and the camera looks at where it hit first */this.hs=Math.max(this.hs,.16);this.wob=Math.max(this.wob,1.3);this.punch=Math.max(this.punch,.8);this.hrW={x:B.x,y:Math.max(.5,B.y),z:B.z,t:this.t};this.hrc=null;this.arReact('hr',1);for(let i=0;i<16;i++){const a=i*.393;this.burst(B.x+Math.cos(a)*.1,B.y+Math.sin(a)*.1,B.z+.1,1,'#ffffff',4,.3,.24,0)}this.bit(B.x,B.y,B.z+.2,10,['star'],3,1.6,.24,5);
   this.cheer=1.6;this.burst(B.x,B.y,B.z,40,['#ff3a3a','#ffd23a','#3ad8ff','#7aff5a','#ff7ad8'],9,2.2,.34,5);this.hrT=this.t;this.shake=.5}
  else if(e.e==='grd'){this.cheer=Math.max(this.cheer||0,.9);this.burst(B.x,B.y,B.z,10,'#ffd23a',3,.5,.25)}
  else if(e.e==='score'){this.cheer=Math.max(this.cheer||0,1);this.burst(0,.3,0,14,['#ffd23a','#ffffff'],3.5,.9,.24,2)}
  else if(e.e==='out'&&e.how!=='k'){this.cheer=Math.max(this.cheer||0,.5);this.shake=.12}
  else if(e.e==='catch'||e.e==='pickup'||e.e==='flyout'){this.burst(B.x,B.y,B.z,4,'#ffffff',1.6,.25,.16);/* into the glove at the bag: a pop you can feel (ours) */if(e.e==='catch'){this.hs=Math.max(this.hs,.035);this.punch=Math.max(this.punch,.25);for(let i=0;i<8;i++){const a=i*.785;this.burst(B.x+Math.cos(a)*.06,B.y+Math.sin(a)*.06,B.z,1,'#fff6d0',2,.16,.14,0)}}if(e.e==='flyout'){this.hrc=null;this.hs=Math.max(this.hs,.06);this.punch=Math.max(this.punch,.4);this.arReact('catch',1)}}
  else if(e.e==='release'){/* the colour goes off like a flashbulb at the hand, for whoever is hitting */if(G.off.human&&EYECOL[e.type]&&!(G.cond&&G.cond.dark)){const p0=G.S||{x:.22,y:1.5,z:MOUND.z+.75};for(let i=0;i<14;i++){const a=i*.45;this.burst(p0.x+Math.cos(a)*.06,p0.y+Math.sin(a)*.06,p0.z,1,EYECOL[e.type],2.6,.3,.2,0)}}const hot=G.meter||0;this.burst(0,.08,MOUND.z+.45,5+Math.round(hot*11),this.ar&&this.ar.A.id==='sidelot'?'#c8a878':'#d8d8d8',2+hot*1.5,.5,.3,0);if(hot>.9)this.shake=Math.max(this.shake||0,.12)}
  else if(e.e==='super'){this.supT=this.t+1.15;this.burst(BOX.x,.1,BOX.z,26,[e.ch.col,'#ffffff','#ffd23a'],3,1,.3,-3);this.shake=Math.max(this.shake||0,.2)}
  else if(e.e==='hbp'){this.burst(BOX.x,1,BOX.z,10,'#ffffff',3,.4,.2);this.shake=.25}
  else if(e.e==='fire'){this.burst(0,1,e.pitcher?MOUND.z:0,26,['#ff5a2a','#ffd23a','#ff8a1a'],4,1,.4,-1);this.shake=.3}
  else if(e.e==='newpa'||e.e==='resume'){this.flame=false;this.hrc=null;this.bag=null;this.hrW=null;this.kpB=0;while(this.dropped.children.length)this.dropped.remove(this.dropped.children[0]);this.batDropped=false;this.dropAt=0;this.buntT=0}
  else if(e.e==='strike'&&e.how!=='foul'){this.burst(0,.9,1.0,5,'#ffffff',1.5,.25,.16)}
 }
 /* Will: "make sure the bats don't cover pitchers' faces" and, of a see-through bat, "I think that's stupid. If their bat covers the pitcher, just make their batting stance change."
    So this only answers the question: from where the camera is, is the item across the pitcher's head? The hitter does the rest (see av below). */
 faceHit(w,pm){const e=w.userData.ext;if(!pm||!pm.used||!e)return false;const hp=pm.J.head.getWorldPosition(this._fv||(this._fv=new T3.Vector3())).project(this.cam),q=this._fw||(this._fw=new T3.Vector3()),asp=this.cam.aspect,r=.085+e[2]*.3;
  for(let i=0;i<=8;i++){q.set(e[0]+(e[1]-e[0])*i/8,0,0);w.localToWorld(q).project(this.cam);const dx=(q.x-hp.x)*asp,dy=q.y-hp.y;if(q.z<hp.z&&dx*dx+dy*dy<r*r)return true}return false}
 dropBat(){if(this.batDropped)return;this.batDropped=true;const w=this.weapon(this.G.batter);if(w&&this.wantFlip){this.flipW=w;this.flipT=this.t}this.wantFlip=false;if(w){this.dropped.add(w);w.position.set(BOX.x+.25,.06,BOX.z-.25);w.rotation.set(0,.7,0)}}

 update(dt,G){
  this.t+=dt;const t=this.t;if(this.ar){this.ar.tick(t);/* the room's light follows the game: early, then late */if(this.ar.mood){const mk2=G&&G.innings?clamp(((G.inning-1)*2+G.half)/Math.max(1,G.innings*2-1),0,1):0,q=this.ar.id+Math.round(mk2*40);if(q!==this._mq){this._mq=q;this.ar.mood(mk2)}}}
  /* the sprouts watch. They hop when something happens. */
  this.cheer=Math.max(0,(this.cheer||0)-dt*.55);if(this.ar&&this.ar.crowd)this.ar.crowd.forEach((c,i)=>{const h=Math.abs(Math.sin(t*(7+i*.6)+i*1.7));const wd=G&&G.phase==='windup'?G.meter||0:0,big=this.cheer>1.1,wv=this.cheer>.3?Math.max(0,Math.sin(t*5-i*.9)):0;c.position.y=c.userData.y+h*(.012+this.cheer*.16)*(1-wd)+wv*.07;c.rotation.y=big?t*9+i:c.userData.r+Math.sin(t*.9+i)*.25+(G&&G.phase==='live'?Math.sin(t*3+i)*.3:0);c.scale.y=(1-h*this.cheer*.12)*(1-wd*.22);c.scale.x=c.scale.z=1+wd*.1});
  for(const k in this.models)this.models[k].used=false;
  if(G){this.syncGame(dt,G);this.superFx(dt,G)}else if(this.stage){this.syncStage(dt);this.mode='stage'}else{if(this.mode==='stage')this.mode='menu';this.syncAmbient(dt)}
  for(const k in this.models){const m=this.models[k];if(!m.used){m.root.visible=false;m.sh.visible=false}}
  /* particles */
  for(const p of this.parts){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.s.visible=false;continue}p.v.y-=p.g*dt;p.s.position.addScaledVector(p.v,dt);if(p.s.position.y<.03){p.s.position.y=.03;p.v.y*=-.3;p.v.x*=.6;p.v.z*=.6}const a=p.life/p.max;p.s.material.opacity=Math.min(1,a*1.6);p.s.scale.setScalar(p.size*(p.g===0?1+(1-a)*2:1))}
  for(const b of this.bits){if(b.life<=0)continue;b.life-=dt;if(b.life<=0){b.s.visible=false;continue}b.v.y-=b.g*dt;b.s.position.addScaledVector(b.v,dt);if(b.s.position.y<.06){b.s.position.y=.06;b.v.y=Math.abs(b.v.y)*.45;b.v.x*=.7;b.v.z*=.7;b.spin*=.6}b.s.material.rotation+=b.spin*dt;const a=b.life/b.max,pop=Math.min(1,(1-a)*10);b.s.material.opacity=Math.min(1,a*3);b.s.scale.setScalar(b.size*(.4+.6*pop)*(1+Math.sin((1-a)*20)*.06))}
  for(const o of this.words){if(o.life<=0)continue;o.life-=dt;if(o.life<=0){o.s.visible=false;continue}o.s.position.addScaledVector(o.v,dt);o.v.y*=Math.max(0,1-dt*2);const a=o.life/o.max,u=1-a,pop=u<.12?u/.12*1.25:u<.2?1.25-(u-.12)/.08*.25:1;o.s.material.opacity=Math.min(1,a*4);o.s.scale.set(o.size*pop,o.size*pop*.25,1)}
  this.camera(dt,G);
  this.r.render(this.scene,this.cam);
 }
 /* GETTING THERE ON FOOT (thirtieth pass). Will: "Add missing animations." A script played games and wrote down every time somebody moved further in one frame than anybody can run.
    Most were the same thing: the rules put a man somewhere (back on the mound, back on his base after a foul, on second after a ground rule double, up to bat) and he was simply there.
    goto() is the fix for all of them: if he was drawn somewhere else last frame, he takes a step toward where he belongs instead of being put there. It gives back the step, or null when he has arrived. */
 goto(m,tx,tz,dt,far,vf,vn){if(m.pf!==this.fn-1||this.swJ||!m.root.visible)return null;const ex=tx-m.root.position.x,ez=tz-m.root.position.z,ed=Math.hypot(ex,ez);if(ed<=.14)return null;const v=ed>(far||2.5)?(vf||4.4):(vn||2.4),st=Math.min(ed,v*dt);return{x:m.root.position.x+ex/ed*st,z:m.root.position.z+ez/ed*st,face:Math.atan2(ex,ez),v,d:ed}}
 syncGame(dt,G){this.fn=(this.fn||0)+1;/* after the break between halves they are not simply in their places either: the side in the field goes out to it and the others go to the wall, from where they stood during the break */this.swJ=this._lph===undefined;this.hiP=this.hi||[];this.hi=[];this._lph=G.phase;if(this.dropAt&&this.t>=this.dropAt){this.dropAt=0;this.dropBat()}
  const t=this.t,ph=G.phase,B=G.ball,live=ph==='live',pre=ph==='intro'||ph==='select'||ph==='windup'||ph==='delivery',pitchy=pre||ph==='flight'||ph==='call';
  const di=1-G.half,oi=G.half,p=this._p||(this._p=zero()),q=this._q||(this._q=zero()),A=G.arena,res=ph==='dead'&&G.result?G.result.k:'';
  const zr=o=>{for(const k of PK)o[k]=0;return o},ease=Math.min(1,dt*14),quick=Math.min(1,dt*24);
  const defHappy=(res==='k'||res==='out'||res==='fly')&&G.pt>.25,defSad=res==='hr'||res==='grd',offHappy=res==='hr'||res==='grd'||res==='safe'||res==='walk',offSad=res==='k'||res==='out'||res==='fly';
  /* every stride kicks something up: dust off the concrete, bits of grass off the lot. The living room floor is clean. */
  const step=(m,x,z)=>{const s0=mvStep(m.c,m.ph);if(s0>0&&(m._fs||0)<=0&&A.id!=='living')this.burst(x,.04,z,1,A.id==='sidelot'?['#7aa050','#b89868']:'#c8c8c8',.8,.32,.13,.6);m._fs=s0};
  const flame=(c,x,z,m)=>{if(G.fire[c.id]&&Math.random()<.5)this.burst(x+(Math.random()-.5)*.3,(.5+Math.random()*.9)*m.s,z+(Math.random()-.5)*.3,1,['#ff5a2a','#ffd23a','#ff8a1a'],.5,.55,.3,-2.4)};
  /* --- between innings: two of them out front having words, everybody else along the walls --- */
  if(ph==='switch'&&G.brk&&G.brk.a){const K=G.brk,front=[[K.a,K.at,-.55,1],[K.b,K.bt,.6,0]];
   front.forEach(f=>{const c=f[0];if(!c)return;const m=this.model(f[1]+':'+c.id,c);zr(p);m.spd=0;m.root.position.y=0;
    /* having words, with the hands (ch_soul.js) */const fc=SOUL.brk(this,m,c,f,K,t,p,G);
    applyPose(m,p,ease);this.put(m,f[2],-1.5,fc,1);flame(c,f[2],-1.5,m)});
   [0,1].forEach(ti=>{let k=0;for(const c of G.t[ti].roster){if((c===K.a&&ti===K.at)||(c===K.b&&ti===K.bt))continue;const m=this.model(ti+':'+c.id,c);zr(p);m.expr='n';m.spd=0;m.exc=false;m.root.position.y=0;
     castIdle(c,t,k+ti*5,p);applyPose(m,p,ease);const sd=ti===G.half?1:-1;this.put(m,sd*(A.hw-(sd>0?.62:1.7)),sd>0?-.7-k*.95:.3-k*.8,-sd*(Math.PI/2+.35),1);k++}});
   for(const k in this.models){const m=this.models[k];if(!m.used)continue;if(this.talkId===m.c.id&&t<this.talkT)m.expr=Math.sin(t*21)>0?(m.kind==='dog'?'h':'t'):(m.expr==='s'?'s':'n');animExtras(m,t,dt,0,m.exc)}
   this.ball.visible=false;this.bshadow.visible=false;this.trail.forEach(s2=>s2.material.opacity=0);this.zone.visible=false;this.ret.visible=false;this.arrowG.visible=false;
   const sc2=G.t[0].runs*1000+G.t[1].runs*10+G.outs+G.inning*100000+G.half*50000;if(sc2!==this.lastScore){this.lastScore=sc2;this.ar.board.draw(G)}
   if(this.mode!=='break')this.snap=true;this.mode='break';return}
  /* --- THE LAST OUT (thirty-third pass). The game ended and everybody stood where they were while the camera went round. Now the side that won runs to the mound and jumps about on it, hands up on the way, and the side that lost goes and stands along its wall with its head down. A tie: nobody does anything, which is right. --- */
  if(ph==='final'){const w=G.winner;[0,1].forEach(ti=>{const win=w===ti,tie=w<0;let k=0;for(const c of G.t[ti].roster){const m=this.model(ti+':'+c.id,c);zr(p);m.expr='n';m.spd=0;m.exc=false;m.root.position.y=0;
     let tx,tz,tf;if(win){const a=k/4*6.283+ti*.7;tx=k?Math.sin(a)*1.3:0;tz=MOUND.z+1.0+(k?Math.cos(a)*1.3:0);tf=k?Math.atan2(-Math.sin(a),-Math.cos(a)):0}else{const sd=ti===G.half?1:-1;tx=sd*(A.hw-(sd>0?.62:1.7));tz=sd>0?-.7-k*.95:.3-k*.8;tf=-sd*(Math.PI/2+.35)}
     const g2=tie?null:this.goto(m,tx,tz,dt,2.2,win?4.6:2.2,win?3.2:1.9);
     if(tie){POSE.idle(t+k,p);applyPose(m,p,ease);this.put(m,m.root.position.x,m.root.position.z,undefined,.2)}
     else if(g2){m.ph+=dt*g2.v*3;if(g2.v>3)runPose(c,m.ph,p);else gait(c,m.ph,p);if(win){p.aL=p.aR=-2.5;p.eL=p.eR=-.25;m.expr='h';m.exc=true}else{p.hd=.42;p.sp+=.08;m.expr='s'}m.spd=g2.v;applyPose(m,p,ease);this.put(m,g2.x,g2.z,g2.face,.3)}
     else{/* the pile and the wall (ch_soul.js) */tf=SOUL.end(this,m,c,k,win,t,p,G,tf);applyPose(m,p,ease);this.put(m,tx,tz,tf,.2)}
     k++}});
   /* walk-off: a confetti cannon each side of the mound for a few seconds (ours) */if(w>=0&&this.wo&&t-this.wo.t<3.5&&Math.random()<.8){const sd=Math.random()<.5?-1:1;this.burst(sd*2.4,.3,MOUND.z+1.6,2,[G.t[w].col,'#ffd23a','#ffffff','#ff7ad8'],3.2,1.8,.2,3);if(Math.random()<.3)this.bit(sd*2.4,.4,MOUND.z+1.6,1,'star',3.4,1.8,.2,4)}
   if(w>=0&&Math.random()<.35)this.burst((Math.random()-.5)*2.6,2.3+Math.random()*.6,MOUND.z+1+(Math.random()-.5)*2.6,1,[G.t[w].col,'#ffd23a','#ffffff'],1.2,1.6,.16,2.2);
   for(const k in this.models){const m=this.models[k];if(m.used)animExtras(m,t,dt,m.spd||0,m.exc)}
   this.ball.visible=false;this.bshadow.visible=false;this.trail.forEach(s2=>s2.material.opacity=0);this.zone.visible=false;this.ret.visible=false;this.arrowG.visible=false;this.mode='final';return}
  /* --- fielders --- */
  G.fld.forEach((f,i)=>{const m=this.model(di+':'+f.ch.id,f.ch),P=f.role==='P',C=f.role==='C',ws=windStyle(f.ch);zr(p);let face,k=ease,lift=0;m.expr='n';m.spd=0;m.exc=false;
   /* OFF THE MARK (twenty-eighth pass). Will: "it feels like everyone slows down and then they speed up." After contact a fielder stood dead still for his reaction time and then ran flat out from the first frame; the hitter did the same out of the box. The rules still time it that way, so nothing about who is safe changes.
      They are drawn building up to speed over twice that wait, which puts them exactly where the rules have them, at full speed, when it ends. fl is how far ahead of the rules a fielder is drawn while that happens. */
   let fl=0,flx=0,flz=0;if(live&&f.r0>0&&G.live.t<2*f.r0&&!f.has&&!(B.st==='pickup'&&G.holder===i)){const tt=G.live.t,dx=f.tx-f.x,dz=f.tz-f.z,d=Math.hypot(dx,dz);if(d>.05){fl=Math.min(Math.max(0,d-.05),f.spd*tt*tt/(4*f.r0)-f.spd*Math.max(0,tt-f.r0));if(fl>0){flx=dx/d*fl;flz=dz/d*fl}else fl=0}}
   if(P&&(ph==='windup'||ph==='delivery'||ph==='flight'))m.noLook=true;
   if(P&&ph==='windup'){windupOf(f.ch,t,p,G.meter,G);face=0;k=quick;m.expr='g';
    /* the windup charges: sparks come up off the floor round the pitcher, more of them and whiter as it winds */
    if(Math.random()<.2+G.meter*.7){const a=Math.random()*6.28,r=.22+Math.random()*.4;this.burst(f.x+Math.cos(a)*r,.05,f.z+Math.sin(a)*r,1,G.meter>.9?'#ffffff':f.ch.col,.25,.4+G.meter*.35,.1+G.meter*.16,-2.5-G.meter*3.5)}}
   else if(P&&ph==='delivery'){deliverOf(f.ch,t,p,G.pt/.3,G);face=0;k=1;m.expr='g'}
   else if(P&&ph==='flight'){followOf(f.ch,t,p,G.pt,G);face=0;k=1;m.expr=G.pt<.5?'g':'n'}
   else if(P&&pre&&this.tossB&&t>this.tossB.t+this.tossB.T*.35){catchOf(f.ch,t,p);face=Math.atan2(this.tossB.x-f.x,this.tossB.z-f.z);m.expr='n'}
   else if(P&&ph==='select'&&G.pcount>0&&G.pt<1.7){/* between pitches: pleased with a strike, put out by a ball */const L=G.lastStrike?['fistp','toss','rub']:['huff','kickd','wipe','neck'],kk=L[(G.pitches+f.ch.ix)%L.length];resetOf(f.ch,t,p,G,kk);face=0;m.expr=G.lastStrike?'h':'n';if(kk==='kickd'&&Math.random()<.15)this.burst(f.x+.2,.05,f.z+.3,1,A.id==='sidelot'?'#b89868':'#c8c8c8',1,.35,.25,0)}
   else if(P&&(ph==='intro'||ph==='select')){const mk2=MHAB[f.ch.id],mr=mk2==='dab'||mk2==='dust'?POSE[mk2]:(SIG[f.ch.id]||POSE[mk2]);if(mr&&(ph==='intro'||t%7<2.6)){mr(t,p);if(mk2==='dab'&&Math.sin(t*1.6)<-.75&&Math.random()<.35)this.burst(f.x,1.5*m.s,f.z+.25,1,'#d8ecd8',.5,1,.55,0);if(mk2==='dust'&&Math.random()<.3)this.burst(f.x,.05,f.z-.3,1,A.id==='sidelot'?'#b89868':'#c8c8c8',1.2,.4,.3,0)}else(ph==='intro'&&G.pt<1.2?POSE.rub:POSE.sign)(t,p);face=0}
   else if(P&&ph==='call'){if(G.pt>.7)catchOf(f.ch,t,p);else POSE.idle(t,p);face=0}
   /* a tired arm shows: he is blowing between pitches, hands going to his knees */
   if(P&&(ph==='select'||ph==='intro'||ph==='call')&&!live){const tr=G.arm(f.ch);if(tr>.35)tiredOf(f.ch,t,p,tr,G);
    /* and with somebody on, he has a look at them before he goes */
    if(ph==='select'&&G.pt>.5&&G.pt<1.5){const lr=G.runners.find(r=>!r.isBatter&&r.st==='on');if(lr){const bp2=bpos(lr.from);p.hy+=clamp(Math.atan2(bp2.x-f.x,bp2.z-f.z)*.6,-1.1,1.1)*Math.sin(clamp((G.pt-.5),0,1)*Math.PI)}}}
   /* (thirty-eighth pass) the pitcher's own beats above are not handed on to the fielders' chain below */else if(P&&pitchy);else if(C&&pitchy){if(ph==='call'&&G.pt>.32&&G.pt<.66)throwOf(f.ch)(t,p,clamp((G.pt-.32)/.22,0,1));else{POSE.squat(t,p);if(ph==='select'&&G.pt>.25&&G.pt<1.4){/* puts the sign down */p.aR=.1;p.eR=-.35+Math.sin(t*14)*.22;p.zR=.25;p.hd=.15}}face=Math.PI}
   else if(live||ph==='dead'){
    if(f.anim==='throw'&&f.at<.34)throwOf(f.ch)(t,p,f.at/.2);
    else if(f.anim==='dive'&&f.at<.6){MVF.dive(f.ch,f.at,t,p);k=quick;m.expr='g'}
    else if(f.anim==='scoop'&&f.at<.42){MVF.scoop(f.ch,f.at,t,p);k=quick}
    else if(f.anim==='leap'&&f.at<.55){MVF.leap(f.ch,f.at,t,p);k=quick;lift=Math.sin(Math.min(1,f.at/.5)*Math.PI)*.5;m.expr='g'}
    else if(f.anim==='catch'&&f.at<.45){MVF.catching(f.ch,f.at,t,p);k=quick}
    else if(f.anim==='tag'&&f.at<.5){MVF.tagp(f.ch,f.at,t,p);k=quick}
    else if(f.anim==='stomp'&&f.at<.9){MVF.stomp(f.ch,f.at,t,p);k=quick;m.expr='g'}
    else if(live&&(f.moving&&f.react<=0||fl>.02)){const vd=f.react>0?f.spd*clamp(G.live.t/(2*f.r0),0,1):f.spd;m.ph+=dt*Math.max(1.2,vd)*3.2;step(m,f.x,f.z);m.noLook=runPose(f.ch,m.ph,p)==='gallop';mvChase(f.ch,p,B.y,B.st==='loose'?1-Math.hypot(B.x-f.x,B.z-f.z)/3:0);m.spd=vd;m.expr='g';k=quick}
    else if(live&&this.sfx&&t-this.sfx.t0<.55&&!f.has){POSE.stun(t,p);m.expr='s';k=quick}
    else if(this.showB&&this.showB.id===f.ch.id&&t-this.showB.t>.4&&t-this.showB.t<1.7&&f.has){/* caught it: up it goes, where everybody can see it */POSE.idle(t,p);p.aR=-2.7;p.eR=-.2;p.zR=-.1;p.hd=-.12;p.sp=-.05;m.expr='h'}
    else if(defHappy){poseBy(CELEB,f.ch,i%2?'pump':'cheer')(t+i,p);m.expr='h';m.exc=true}
    else if(defSad){poseBy(MOPE,f.ch,'sad')(t+i,p);m.expr='s'}
    else if(f.has)POSE.idle(t,p);else readyOf(f.ch)(t+i,p);
    face=f.moving?f.face:fl>.02?Math.atan2(flx,flz):f.anim==='stomp'&&f.at<.9&&f.sb!==undefined?Math.atan2(bpos(f.sb).x-f.x,bpos(f.sb).z-f.z):(f.anim==='throw'&&f.at<.5?f.face:Math.atan2(B.x-f.x,B.z-f.z))}
   else{if(ph==='call'&&G.lastStrike&&G.pt<1.1){POSE.clap(t+i,p);m.expr='h'}else if(ph==='intro'||ph==='call')castIdle(f.ch,t,i,p);else readyOf(f.ch)(t+i*1.3,p);face=Math.atan2(-f.x,-f.z+.2)}
   /* the corners creep in as the pitcher winds */
   let cx=0,cz=0;if(!P&&!C&&f.cov!==2&&(ph==='windup'||ph==='delivery'||ph==='flight')){const kc=(ph==='windup'?G.meter:1)*.32,dd=Math.hypot(f.x,f.z)||1;cx=-f.x/dd*kc;cz=-f.z/dd*kc}cx+=flx;cz+=flz;
   /* FIELDING (twenty-second pass). Will: "making the fielding look good too, like the ball and how the players interact with it."
      Whoever is near a loose ball gets down to it or up to it, and their hand goes to where the ball is: on the floor for a grounder, over the head for a fly,
      out in front for a throw coming in. nb is how close it is, 0 to 1. */
   let nb=0,low=false;const bp0=this.ball.position;
   if(live&&!f.has){if(B.st==='loose'){const d3=Math.hypot(bp0.x-f.x,bp0.z-f.z);if(d3<1.5&&bp0.y<2.6*m.s){nb=clamp(1-(d3-.45)/1.0,0,1);low=bp0.y<.55}}
    else if(B.st==='thrown'&&G.thr&&G.thr.t>0&&G.coverOf(G.thr.b)===f){nb=clamp((G.thr.t/G.thr.T-.5)/.4,0,1)}
    else if(B.st==='pickup'&&G.holder===i){nb=clamp(1-f.at/.2,0,1);low=true}}
   if(nb>0&&low){p.sp+=(.95-p.sp)*nb;p.by-=.2*nb;p.kL+=(1.0-p.kL)*nb;p.kR+=(1.0-p.kR)*nb;p.lL+=(-.7-p.lL)*nb;p.lR+=(-.7-p.lR)*nb;p.hd-=.3*nb}
   /* he does not stop dead to pick it up: his weight carries him on a step over the ball and back as he comes up with it */if(live&&B.st==='pickup'&&G.holder===i&&f.face!==undefined){const u=clamp(f.at/.34,0,1),o=.3*Math.sin(u*Math.PI);cx+=Math.sin(f.face)*o;cz+=Math.cos(f.face)*o}
   {let fx2=f.x+cx,fz2=f.z+cz;/* three out: he does not wait for the cut, he starts for the wall */if(ph==='dead'&&G.outs>=3&&G.pt>.7){fx2=-(A.hw-1.7);fz2=.3-i*.8}const lj=live&&Math.hypot(fx2-m.root.position.x,fz2-m.root.position.z)>.45,g2=!live?this.goto(m,fx2,fz2,dt,3.5,5.2,2.6):lj?this.goto(m,fx2,fz2,dt,0,7,7):null;if(g2&&lj){/* stepping across to the bag for a throw: quick, but a step */fx2=g2.x;fz2=g2.z}else if(g2){/* back to the mound, or in from the wall to pitch, on foot */zr(p);m.ph+=dt*g2.v*3;if(g2.v>3)m.noLook=runPose(f.ch,m.ph,p)==='gallop';else gait(f.ch,m.ph,p);m.spd=g2.v;m.expr='n';fx2=g2.x;fz2=g2.z;face=g2.face;k=ease}
   applyPose(m,p,k);this.put(m,fx2,fz2,face,this.snap?1:.3)}m.root.position.y=lift;
   if(nb>.12){m.root.updateMatrixWorld(true);const H=m.J.hR.getWorldPosition(this._hv||(this._hv=new T3.Vector3())),T=this._tv||(this._tv=new T3.Vector3());T.set(bp0.x,Math.max(.07,bp0.y),bp0.z);H.lerp(T,nb);ikArm(m,'R',H);m.expr='g'}
   /* On a wide screen the camera behind the plate sits right behind the catcher, and his back took up the middle of the picture: the plate, the aim arrow and half the zone. From there you are looking through his eyes, so he is not drawn. Every other camera shows him. */
   if(C&&!this.portrait&&this.mode==='plate'&&pitchy){m.root.visible=false;m.sh.visible=false}
   flame(f.ch,f.x,f.z,m)});
  /* --- hitter and runners --- */
  const onb=new Set(),bench0={x:A.hw-1.5,z:-.3};
  for(const r of G.runners){const key=oi+':'+r.ch.id+(r.ch.ghost?':g':''),m=this.model(key,r.ch,r.ch.ghost);onb.add(r.ch.id);zr(p);m.expr='n';m.spd=0;m.exc=false;m.root.position.y=0;
   if(r.st==='box'){ /* in their own stance until the ball is on its way, then they square around */
    const w=this.weapon(r.ch),bt=G.bat&&G.time-G.bat.t<.4?G.bat:null,push=bt?(bt.type==='soft'?-.5:bt.type==='aim'?.6:1.2)*Math.sin(Math.min(1,(G.time-bt.t)/.16)*Math.PI*.75):0;
    const walkIn=ph==='intro'?clamp(G.pt/1.45,0,1):1,tap=ph==='intro'&&G.pt>1.45?Math.sin(clamp((G.pt-1.45)/.7,0,1)*Math.PI):0,want=(bt||(G.bunted&&(ph==='flight'||(ph==='call'&&G.pt<.35)))||(ph==='flight'&&G.plan&&!G.bunted&&G.u>=G.plan.u-BUNTM.lead/G.T))?1:0;
    m.sq=m.sq===undefined?0:m.sq+(want-m.sq)*Math.min(1,dt*(want?(bt?30:14):7));const sq=m.sq;
    /* nobody stands over the plate: the ones who lean (the dogs, the big ones) set up further back, by however far their head or belly would hang over it */
    const lean=()=>{m.root.updateMatrixWorld(true);return clamp(Math.max(m.J.head.getWorldPosition(this._bv||(this._bv=new T3.Vector3())).x-m.root.position.x-.3,(m.dim?m.dim.rz*m.s:0)-.42),0,.6)};
    if(m.bo===undefined){zr(q);const S0=batterPose(r.ch,t,q,0,0,0,'none',true);applyPose(m,q,1);m.root.rotation.y=Math.PI/2+(S0.turn||0)*Math.PI/2;m.bo=lean()}
    let x=BOX.x-m.bo-.2*(m.av||0),z=BOX.z,face,k=ease,S=stanceOf(r.ch),carry=false,held=true;
    /* between pitches */
    if(((ph==='call'&&G.pt>.3)||(ph==='select'&&G.pt<.3&&G.lastStrike==='foul'))&&m.btwK!==G.pitches){m.btwK=G.pitches;m.btwT=t;m.btw=btwPick(r.ch,G.lastStrike||'ball',G.pitches,w?w.userData.hold.type:'none')}
    {const u=m.btw?(t-m.btwT)/2.3:2;if(u<1&&(ph==='call'||ph==='select'||(ph==='windup'&&G.meter<.45))){BTW.k=m.btw;BTW.u=u;BTW.e=ph==='windup'?clamp(1-G.meter*2.3,0,1):1}else BTW.k=''}
    if(res==='k'||(res==='walk'&&G.result.hb)){const hu=res!=='k'&&plateHurt(r.ch,t,p);if(!hu)poseBy(MOPE,r.ch,'sad')(t,p);m.expr=hu||'s';face=Math.PI*.75;held=false}else if(res==='walk'){poseBy(CELEB,r.ch,'pump')(t,p);m.expr='h';face=Math.PI*.75;held=false}
    else if(walkIn<1){/* he comes up from where he was standing: the bench, or the base his ghost is now holding for him */const wk=G.pitches+':'+G.off.bat+':'+G.inning+':'+G.half;if(m.wiK!==wk){m.wiK=wk;const near=m.pf===this.fn-1&&!this.swJ&&m.root.visible;m.wix=near?m.root.position.x:bench0.x;m.wiz=near?m.root.position.z:bench0.z}
     const e=walkIn*walkIn*(3-2*walkIn),wd=Math.hypot(BOX.x-m.bo-m.wix,BOX.z-m.wiz);x=lerp(m.wix,BOX.x-m.bo,e);z=lerp(m.wiz,BOX.z,e);if(wd>6.5){m.ph+=dt*12;runPose(r.ch,m.ph,p)}else{m.ph+=dt*8;gait(r.ch,m.ph,p)}carryOf(r.ch).a(p);face=wd>.3?Math.atan2(BOX.x-m.bo-m.wix,BOX.z-m.wiz):Math.PI/2;m.spd=1.5;carry=true;
     /* their own way of coming up, and what the room does about it */
     if(WALKF[r.ch.id])WALKF[r.ch.id](t,p);{const fx=WALKFX[r.ch.id],st=Math.sin(m.ph)>.93;if(fx==='stomp'&&st){this.shake=Math.max(this.shake,.1);this.burst(x,.05,z,3,A.id==='sidelot'?'#b89868':'#c8c8c8',1.6,.5,.34,0)}else if(fx==='gold'&&Math.random()<.25)this.burst(x+(Math.random()-.5)*.6,1.9*m.s,z,1,['#ffd23a','#fff3d6'],.6,1.1,.12,-1.2);
      else if(fx==='time'&&Math.random()<.3)this.burst(x+(Math.random()-.5)*.5,(.4+Math.random()*1.2)*m.s,z,1,'#9ffcff',.2,.9,.1,.3);else if(fx==='glitch'&&Math.random()<.3)this.burst(x+(Math.random()-.5)*.7,(.3+Math.random()*1.5)*m.s,z,1,r.ch.col,.1,.25,.2,0);
      else if(fx==='petal'&&Math.random()<.2)this.burst(x+(Math.random()-.5)*.5,1.5*m.s,z,1,['#ff9ad8','#ffd0e8','#c0a8f0'],.5,1.4,.1,-.5);else if(fx==='dust'&&st)this.burst(x,.05,z,2,A.id==='sidelot'?'#b89868':'#c8c8c8',1,.4,.22,0);else if(fx==='spark'&&Math.random()<.2)this.burst(x,(1.2+Math.random()*.5)*m.s,z,1,'#ffffff',.8,.3,.1,0)}}
    else{batHook(G,'',-1);S=batterPose(r.ch,t,p,sq,G.batAim/2,push,w?w.userData.hold.type:'none',ph==='flight'||ph==='delivery'||tap>0||(ph==='windup'&&G.meter>.5));if(tap>0){if(w){p.sp+=.42*tap;p.by-=.07*tap;p.aR+=(-.85-p.aR)*tap;p.eR+=(-.3-p.eR)*tap;p.hd-=.3*tap}else{zr(q);poseBy(CELEB,r.ch,'cheer')(t,q);for(const n of PK)p[n]+=(q[n]-p[n])*tap;m.exc=true}}face=Math.PI/2+((S.turn||0)*(1-sq)+sq)*Math.PI/2;if(bt||want)k=quick;m.expr=sq>.5?'g':(S.fx||'n');if(m.av&&p.aR<-1.5)p.aR+=(-1.2-p.aR)*m.av*(1-sq);if(BIT.k==='stepout'){x-=.42*BIT.e;z+=.14*BIT.e}
     if(this.supT&&t<this.supT){p.by-=.09;p.sp-=.24;p.hd=(p.hd||0)+.35;p.bx=(p.bx||0)+Math.sin(t*40)*.022;m.expr='g'}}
    /* THE TAKE (thirty-second pass). A hitter who let one go did nothing at all. Now he does what the pitch asks: leans back off an inside one (and steps off a really inside one), ducks a high one, lifts the front foot over one in the dirt. */
    {const tk=walkIn>=1&&!res&&!G.bunted&&sq<.3?(ph==='flight'&&G.u>.7?clamp((G.u-.7)/.3,0,1):ph==='call'&&G.pt<.45?1-G.pt/.45:0):0;if(tk>0&&G.F){const F=G.F,Z=G.zone,e=tk*tk*(3-2*tk);
      if(F.x<-Z.x-.01){const d=clamp((-Z.x-F.x)/.25,0.25,1);p.sp-=.3*e*d;p.hd-=.12*e;p.by+=.02*e;x-=.16*e*d;m.expr='g'}
      if(F.y>Z.y1+.1){p.by-=.11*e;p.hd+=.4*e;p.sp+=.16*e;p.kL+=.3*e;p.kR+=.3*e}
      else if(F.y<Z.y0-.1){p.lL-=.5*e;p.kL+=.75*e;p.by+=.03*e}}}
    if(ph==='call'&&G.lastStrike==='look'&&G.pt<.9)p.hy+=Math.sin(t*15)*.45;BTW.k='';m.noLook=true;applyPose(m,p,k);this.put(m,x,z,face,walkIn<1?.3:.6);this.batPos={x,z,s:m.s};if(walkIn>=1&&sq<.1&&!BIT.k&&held&&!tap)m.bo+=(lean()-m.bo)*Math.min(1,dt*2.5);
    if(w&&!this.batDropped){if(held){BAV.k=carry?0:m.av||0;batterGrip(m,w,S,t,carry?0:sq,G.batAim/2,carry,tap);BAV.k=0;
      /* if it is across the pitcher's face from here, the stance changes for good: the item comes back and down, and they stand a little further off */
      if(walkIn>=1&&pitchy&&sq<.1&&!BIT.k&&!tap&&(m.av||0)<1&&this.mode==='plate'&&this.faceHit(w,this.models[di+':'+G.pitcher().id]))m.av=Math.min(1,(m.av||0)+dt*2.2)}else{if(w.parent!==m.J.hR)m.J.hR.add(w);w.position.set(0,-.05,0);w.quaternion.set(0,0,.7071,-.7071)}}}
   else if(r.st==='out'){/* Will: "a hitter or runner should walk back to the group not disappear." He takes it in for a moment where he stands, then he is one of the bench again, and the bench walks to its places. */
    if(m.outK!==G.pitches+':'+r.origin){m.outK=G.pitches+':'+r.origin;m.outT=t;m.ox=m.root.position.x;m.oz=m.root.position.z}
    if(t-m.outT>.45){onb.delete(r.ch.id);m.sadT=t;continue}
    mvOut(r.ch,t-m.outT,t,p);m.expr='s';applyPose(m,p,ease);this.put(m,m.ox,m.oz,undefined,.2)}
   else if(r.st==='back'){ /* fouled it off: stops, has a look, walks back to the box. The count stands. */
    if(m.bkK!==G.pitches){m.bkK=G.pitches;m.bkT=t;m.ox=m.root.position.x;m.oz=m.root.position.z}
    const u=clamp((t-m.bkT-.3)/Math.max(.3,G.deadT-.4),0,1),e=u*u*(3-2*u),tx=BOX.x-(m.bo||0),tz=BOX.z;
    if(res==='k'){poseBy(MOPE,r.ch,'sad')(t,p);m.expr='s';applyPose(m,p,ease);this.put(m,m.ox,m.oz,undefined,.2)}
    else{if(u<=0||u>=1){POSE.idle(t,p);p.hd=.35;p.hy=.3}else{m.ph+=dt*8;gait(r.ch,m.ph,p);m.spd=1.5}m.expr='n';applyPose(m,p,ease);this.put(m,lerp(m.ox,tx,e),lerp(m.oz,tz,e),u>0&&u<1?Math.atan2(tx-m.ox,tz-m.oz):undefined,.3)}}
   else if(r.st==='scored'){m.scT=t;const hx=1.0+r.origin*.55,hz=.9+((r.origin*7)%3)*.32;
    /* a home run: round the bases first, their own way, the ones ahead a step ahead */
    const tu=res==='hr'?clamp((G.pt-.2-(r.isBatter?.0:-.0))/(G.deadT-1.5),0,1):1;
    if(tu<1){if(m.trK!==G.pitches){m.trK=G.pitches;m.tr0=clamp((r.from||0)+(r.f||0),0,3.95)}const s0=m.tr0+(4-m.tr0)*tu,bi=Math.min(3,Math.floor(s0)),bf=s0-bi,a=bpos(bi),b2=bpos(bi+1),x=lerp(a.x,b2.x,bf),z=lerp(a.z,b2.z,bf);
     m.ph+=dt*8.5;runPose(r.ch,m.ph,p);if(TROT[r.ch.id])TROT[r.ch.id](t,p);m.noLook=true;m.expr='h';m.exc=true;m.spd=3;applyPose(m,p,ease);this.put(m,x,z,Math.atan2(b2.x-a.x,b2.z-a.z),.35);if(r.isBatter)this.trotPos={x,z,s:m.s};
     if(Math.random()<.2)this.burst(x,.05,z,1,r.ch.col,.8,.5,.16,0)}
    else{const g2=this.goto(m,hx,hz,dt,9,3.4,3.0);if(g2){m.ph+=dt*g2.v*3;gait(r.ch,m.ph,p);p.aL=-2.4;p.aR=-2.4;p.eL=p.eR=-.3;m.expr='h';m.exc=true;applyPose(m,p,ease);this.put(m,g2.x,g2.z,g2.face,.3)}else{poseBy(CELEB,r.ch,'cheer')(t+r.origin,p);m.expr='h';m.exc=true;applyPose(m,p,ease);this.put(m,hx,hz,Math.PI*.9,.3)}}}
   else{let rl=0,rv=1;/* the same for a runner's first steps: rl is how far ahead of the rules he is drawn (as a share of the base path), rv his drawn speed as a share of full */if(live&&r.st==='run'&&r.d0>0&&r.target>r.from&&G.live.t<2*r.d0&&(r.delay>0||r.f<.5)){const tt=G.live.t,v=G.rspd(r);rl=Math.max(0,v*tt*tt/(4*r.d0)-v*Math.max(0,tt-r.d0))/SEG;rv=clamp(tt/(2*r.d0),0,1)}
    const pq=G.rpos(r);let x=pq.x,z=pq.z;if(rl>0){const a0=bpos(r.from),b0=bpos(r.from+1);x=lerp(a0.x,b0.x,r.f+rl);z=lerp(a0.z,b0.z,r.f+rl)}const out0=r.isBatter&&r.from===0,bx0=BOX.x-(m.bo||0);let rnd2=null;/* Will: "runners slow down on the way to first." They were drawn cutting from the box onto the line over the first few steps, which covered more ground than the rest of the run, so they started quick and then looked to ease up. Now it is one straight line from the box to the bag at one speed. */if(out0){const b1=bpos(1);x=lerp(bx0,b1.x,r.f+rl);z=lerp(BOX.z,b1.z,r.f+rl)}
    /* THE BASE PATHS (twenty-ninth pass). A runner going through a bag does not turn a square corner on it any more: he rounds it, cutting the inside corner of the bag the way they do. The rules still run him down straight lines; this is where he is drawn, and it only bends within a couple of steps of a bag he is not stopping at. */
    if(r.st==='run'&&r.target>r.from){const PP=s=>{s=clamp(s,0,4);const i=Math.min(3,Math.floor(s)),u=s-i,a=i===0&&r.isBatter?{x:bx0,z:BOX.z}:bpos(i),b=bpos(i+1);return[lerp(a.x,b.x,u),lerp(a.z,b.z,u)]},s=r.from+r.f+rl,dl=.12,lo=Math.max(r.origin,s-dl),hi=Math.min(r.target,s+dl),A0=PP(lo),A1=PP(s),A2=PP(hi);
     x=(A0[0]+2*A1[0]+A2[0])/4;z=(A0[1]+2*A1[1]+A2[1])/4;if(hi-lo>.01)rnd2=Math.atan2(A2[0]-A0[0],A2[1]-A0[1])}
    /* THROUGH THE BAG AT FIRST. Nobody stops dead on first base: he runs through it, pulls up down the line and walks back. He is safe from the moment his foot hits it, which is when the rules say he got there. */
    {const run1=r.isBatter&&r.st==='run'&&r.target===1&&r.from===0;if(run1){m.r1=this.fn;m.r1v=G.rspd(r)}
     if(r.isBatter&&r.st==='on'&&r.from===1&&m.r1===this.fn-1&&Math.hypot(m.root.position.x-bpos(1).x,m.root.position.z-bpos(1).z)<.7){const b0=bpos(1);m.ov={t:t,v:m.r1v||3,dx:b0.x-bx0,dz:b0.z-BOX.z,g:Math.hypot(m.root.position.x-b0.x,m.root.position.z-b0.z)};const l=Math.hypot(m.ov.dx,m.ov.dz)||1;m.ov.dx/=l;m.ov.dz/=l}
     if(m.ov&&(r.st!=='on'||r.from!==1||!r.isBatter||(ph!=='live'&&ph!=='dead')))m.ov=null;
     if(m.ov){/* BUG FIX (forty-first pass, ours): a play that ended with them a step short of first put them on the bag at once and ran them through from there. They run that last step first. */const T=.5,t0=m.ov.g/m.ov.v,tt=t-m.ov.t-t0,dm=m.ov.v*T/2,d=tt<0?m.ov.v*tt:tt<T?m.ov.v*tt-m.ov.v/(2*T)*tt*tt:dm*(1-clamp((tt-T-.35)/1.1,0,1));m.rox=m.ov.dx*d;m.roz=m.ov.dz*d;m.ovk=tt<T?1:tt<T+.35?2:d>.04?3:0}
     else{m.ovk=0;const k2=Math.exp(-dt*7);m.rox=(m.rox||0)*k2;m.roz=(m.roz||0)*k2}
     x+=m.rox||0;z+=m.roz||0}
    const a=bpos(r.from),b2=bpos(r.from+1);let fc=rnd2!==null?rnd2:out0?Math.atan2(b2.x-bx0,b2.z-BOX.z):Math.atan2(b2.x-a.x,b2.z-a.z);
    const tb=bpos(r.target),near=r.st==='run'&&r.from===r.target-1&&r.f>.76&&r.dir>0&&!(r.isBatter&&r.target===1),hot=near&&(B.st==='thrown'&&G.thr&&(G.thr.b&3)===(r.target&3)||(B.st==='held'&&hyp(B.x-tb.x,B.z-tb.z)<3));
    if(hot){if(m.slT===undefined||t-m.slT>.7){SND.play('slide');/* in he goes: a cloud off the bag (ours) */this.burst(x,.06,z,9,A.id==='sidelot'?['#b89868','#8a7050']:['#d8d8d8','#b8b8b8'],2,.55,.36,0)}m.slT=t}
    /* THE BUNT (thirtieth pass). A person's bunt happened on the frame the button went down, and the hitter was already running on the next: there was never a bunt to see. For a quarter of a second he squares and pushes it, with the thing still in his hands, and then goes.
       The drag is on the run: he is turned up the line and striding as he does it. */
    const bu=r.isBatter&&r.from===0&&live&&this.buntT&&!this.batDropped?clamp((t-this.buntT)/.24,0,1):-1,g3=r.st==='on'&&!m.ovk&&bu<0?this.goto(m,x,z,dt,1.6,3.8,2.3):null;
    if(bu>=0&&bu<1){const w=this.weapon(r.ch),ty=this.buntTy,drag=ty==='aim',push=(ty==='soft'?-.5:drag?.6:1.2)*Math.sin(Math.min(1,bu*1.5)*Math.PI*.75),bh=batHook(G,ty,bu,this._bc),S2=batterPose(r.ch,t,p,1,G.batAim/2,push,w?w.userData.hold.type:'none',true);
     if(drag){p.sp+=.32;p.by-=.05;p.lL=-.9*bu;p.kL=.3+.3*bu;p.lR=.5*bu;p.kR=.9*bu;p.st=(p.st||0)+.3}else if(ty==='power'){/* punched: he steps into it and the shoulders come through */const s3=Math.sin(Math.min(1,bu*1.3)*Math.PI*.6);p.sp+=.22*s3;p.by-=.06*s3;p.st=(p.st||0)+.55*s3;p.lL=-.55*s3;p.kL=.25+.2*s3;p.lR=.3*s3;p.kR=.5*s3}else{p.by-=.07*Math.sin(bu*Math.PI);p.kL+=.25;p.kR+=.25}
     m.noLook=true;m.expr='g';applyPose(m,p,quick);const f0=Math.PI;this.put(m,x,z,f0+(fc-f0)*(drag?Math.min(1,bu*1.6):bu*bu*.6),.7);if(w)batterGrip(m,w,S2,t,1,G.batAim/2,false,0)}
    else if(g3){/* sent back to his base, or on to the next one, by a call: he goes there on foot */m.ph+=dt*g3.v*3;if(g3.v>3)m.noLook=runPose(r.ch,m.ph,p)==='gallop';else gait(r.ch,m.ph,p);m.spd=g3.v;m.expr='n';applyPose(m,p,ease);this.put(m,g3.x,g3.z,g3.face,.3);x=g3.x;z=g3.z}
    else if(m.slT!==undefined&&t-m.slT<.42&&(r.st==='run'||r.st==='on')){mvSlide(m,r.ch,t,p);m.noLook=true;m.expr='g';applyPose(m,p,quick);/* a slide reaches out ahead of the body; drawn from the hips it had the foot on the bag half a metre before the runner was there, which is how an out looked safe. The body is set back so what touches the bag is where the runner really is. */{/* BUG FIX (forty-first pass, ours): the moment the rules said ON the set-back went to nothing and the slider hopped half a metre onto the bag. Now the last of the slide carries them in. */const back=r.st==='on'?(m.slB=Math.max(0,(m.slB||0)-dt*1.7)):(m.slB=.5*m.s*clamp(r.f*4,0,1));this.put(m,x-Math.sin(fc)*back,z-Math.cos(fc)*back,fc,.5)}if(Math.random()<.5)this.burst(x,.05,z,1,A.id==='sidelot'?'#b89868':'#d8d8d8',1.2,.4,.3,0)}
    else if(r.st==='run'&&(r.delay<=0||rl>.004)){m.ph+=dt*Math.max(1.1,G.rspd(r)*rv)*3.3;step(m,x,z);m.noLook=runPose(r.ch,m.ph,p)==='gallop';if(r.dir<0)fc+=Math.PI;m.spd=G.rspd(r);m.expr='g';applyPose(m,p,quick);this.put(m,x,z,fc,.35)}
    else if(m.ovk){/* pulling up past first, then walking back to it */if(m.ovk===1){m.ph+=dt*m.ov.v*2.6;runPose(r.ch,m.ph,p);p.sp-=.12}else if(m.ovk===2)POSE.idle(t,p);else{m.ph+=dt*6;gait(r.ch,m.ph,p)}m.expr='g';if(this.safeS&&this.safeS.id===r.ch.id&&t-this.safeS.t<1.3&&m.ovk>1){p.aL=p.aR=-1.5;p.zL=1.0;p.zR=-1.0;p.eL=p.eR=-.05;m.expr='h'}applyPose(m,p,ease);this.put(m,x,z,m.ovk===3?Math.atan2(-m.ov.dx,-m.ov.dz):Math.atan2(m.ov.dx,m.ov.dz),.2)}
    else{const sf=this.safeS&&this.safeS.id===r.ch.id&&t-this.safeS.t>.12&&t-this.safeS.t<1.3;if(sf){/* a close one, and he is in: he says so himself, arms out */mvSafe(r.ch,t-this.safeS.t-.12,t,p);m.expr='h'}else if(offHappy&&G.pt>.2){poseBy(CELEB,r.ch,'pump')(t+r.origin,p);m.expr='h';m.exc=true}else if(live||ph==='dead')POSE.idle(t,p);else if(ph==='call'&&!G.lastStrike&&G.pt<1.1){POSE.clap(t+r.origin,p);m.expr='h'}else POSE.lead(t+r.origin,p);applyPose(m,p,ease);const nb=bpos(r.from+1);this.put(m,x,z,Math.atan2(nb.x-x,nb.z-z),.2)}
    if(r.ch.ghost)/* a lantern ghost does not stand on the bag, it hangs over it */m.root.position.y=.07+Math.sin(t*2.1+r.origin*1.7)*.04;
    flame(r.ch,x,z,m)}
  }
  /* THE CLOSE ONE (ours, thirty-seventh pass): a throw and a runner getting to the same bag within a breath of each other. The camera cuts down to the bag for it. */
  if(live&&B.st==='thrown'&&G.thr&&G.thr.t>0&&!this.bag&&!G.replay){const T2=G.thr,rem=T2.T-T2.t;if(rem<.5)for(const r of G.runners){if(r.st!=='run'||r.dir<0||(r.target&3)!==(T2.b&3)||r.target<=r.from)continue;if(Math.abs(G.rtime(r)-rem)<.3){this.bag={b:T2.b,from:r.target-1,t,end:0};break}}}
  if(this.bag&&(t-this.bag.t>2.4||(this.bag.end&&t>this.bag.end)||(!live&&ph!=='dead')))this.bag=null;
  /* --- the bench: everyone on the hitting side who is not up or on --- */
  let bi=0;for(const c of G.off.roster){if(onb.has(c.id))continue;const m=this.model(oi+':'+c.id,c);zr(p);m.expr='n';m.spd=0;m.exc=false;m.root.position.y=0;
   const bx=A.hw-.62,bz=-.7-bi*.95;let bf=-Math.PI/2-.35;
   /* nobody appears on the bench: whoever was somewhere else last frame (on a base, at the plate, tagged out in the middle of the floor) walks over, and the line shuffles along on foot when somebody leaves it */
   {if(m.bF!==this.fn-1){if(m.pf===this.fn-1&&!this.swJ&&ph!=='switch'){m.wx=m.root.position.x;m.wz=m.root.position.z}else{m.wx=bx;m.wz=bz}}m.bF=this.fn;
    const ddx=bx-m.wx,ddz=bz-m.wz,dd=Math.hypot(ddx,ddz);
    if(dd>.07){const sad=m.sadT&&t-m.sadT<12,v=(dd>4.5?3.1:2.3)*(sad?.85:1),st=Math.min(dd,v*dt);m.wx+=ddx/dd*st;m.wz+=ddz/dd*st;m.ph+=dt*v*3.0;gait(c,m.ph,p);if(sad){p.hd=.4;p.sp+=.08;m.expr='s'}else if(offHappy){m.expr='h'}if(m.scT&&t-m.scT<14){/* he has just scored: a hand up for everybody he passes */this.hi.push([m.wx,m.wz]);p.aR=-2.6;p.eR=-.2;p.zR=-.15;m.expr='h'}m.spd=v;applyPose(m,p,ease);this.put(m,m.wx,m.wz,Math.atan2(ddx,ddz),.25);bi++;continue}
    m.wx=bx;m.wz=bz}
   if(SOUL.rx(this,m,c,bi,t,p,G,0,res,offHappy||(live&&G.live.t<1.2&&G.live.res.q>.5),offSad,live)){if(SOUL.f===SOUL.f)bf=SOUL.f}
   else{const k=watchPose(c,bi,{side:'off',ph,live,fly:live&&B.y>1.5,run:G.runners.some(r=>r.st==='run'),n:G.pitches||0},t,p);if(k){m.expr=k==='tense'||k==='peek'||k==='head'?'g':k==='jump'||k==='wave'?'h':'n';m.exc=k==='jump'||k==='wave';bf=live?Math.atan2(B.x-bx,B.z-bz):Math.atan2(-bx,.3-bz)}}
   for(const h of this.hiP)if(Math.hypot(h[0]-bx,h[1]-bz)<1.5){p.aR=-2.7;p.eR=-.15;p.zR=-.2;p.sp=(p.sp||0)+.1;m.expr='h';bf=Math.atan2(h[0]-bx,h[1]-bz);break}
   applyPose(m,p,Math.min(1,dt*10));this.put(m,bx,bz,bf,this.snap?1:.12);bi++}
  /* JUST THE PITCHER: the rest of the side in the field watches from the other wall */
  if(G.solo&&G.wall)G.wall.forEach((c,i)=>{const m=this.model(di+':'+c.id,c);zr(p);m.expr='n';m.spd=0;m.exc=false;m.root.position.y=0;
   const wx=-(A.hw-1.7),wz=.3-i*.8;let wf=Math.PI/2+.35;
   if(SOUL.rx(this,m,c,i,t,p,G,1,res,defHappy,defSad,live)){if(SOUL.f===SOUL.f)wf=SOUL.f}
   else{const k=watchPose(c,i+2,{side:'def',ph,live,fly:live&&B.y>1.5,run:false,n:G.pitches||0},t,p);if(k){m.expr=k==='tense'||k==='peek'||k==='head'?'g':'n';wf=live?Math.atan2(B.x-wx,B.z-wz):Math.atan2(-wx,.3-wz)}}
   if(this.tossB&&this.tossB.id===c.id&&t<this.tossB.t+.25){zr(p);throwOf(c)(t,p,clamp((t-this.tossB.t+.25)/.3,0,1));wf=Math.atan2(MOUND.x-wx,MOUND.z-wz)}
   {const g2=this.goto(m,wx,wz,dt,3.5,3.6,2.4);if(g2){zr(p);m.ph+=dt*g2.v*3;gait(c,m.ph,p);m.spd=g2.v;applyPose(m,p,ease);this.put(m,g2.x,g2.z,g2.face,.3)}else{applyPose(m,p,Math.min(1,dt*10));this.put(m,wx,wz,wf,this.snap?1:.12)}}flame(c,-(A.hw-1.7),.3-i*.8,m)});
  const lookB=live||ph==='flight'||ph==='dead',lx0=lookB?B.x:0,lz0=lookB?B.z:(ph==='windup'||ph==='delivery'?MOUND.z:-1.2);
  for(const k in this.models){const m=this.models[k];if(!m.used)continue;
   let want=0;if(!m.noLook&&m.cur&&Math.abs(m.cur.br)<.4){const a=Math.atan2(lx0-m.root.position.x,lz0-m.root.position.z);let r=a-m.root.rotation.y-m.cur.hy-m.cur.st*.6-m.cur.bt;r-=Math.round(r/6.2832)*6.2832;want=clamp(r,-1.1,1.1)*.85}
   m.lk=(m.lk||0)+(want-(m.lk||0))*Math.min(1,dt*7);m.J.head.rotation.y+=m.lk;m.noLook=false;
   if(this.talkId===m.c.id&&t<this.talkT&&m.expr!=='g')m.expr=Math.sin(t*21)>0?(m.kind==='dog'?'h':'t'):'n';
   animExtras(m,t,dt,m.spd||0,m.exc)}
  /* --- the ball --- */
  let bx=B.x,by=B.y,bz=B.z,vis=B.vis!==false&&B.st!=='gone';const V=this._v||(this._v=new T3.Vector3());
  const hand=(f)=>{const m=this.models[di+':'+f.ch.id];if(!m)return;m.J.hR.getWorldPosition(V);bx=V.x;by=V.y;bz=V.z};
  if(pre||(ph==='flight'&&!G.u)){/* (thirty-eighth pass) and on the frame it is let go, before the rules have moved it, it is still in the hand */hand(G.fld[0]);
   /* A NEW BALL (thirty-fifth pass). The jump test was pointed at the ball as well: after every play that ended with it somewhere else, it was simply in the pitcher's hand again. Somebody along the wall lobs one in now, and he catches it. */
   if(this._bph==='dead'||this._bph==='live'){const lp=this.ball.position,far=Math.hypot(lp.x-bx,lp.y-by,lp.z-bz)/* BUG FIX (forty-first pass, ours): measured along the floor only, so a dead ball straight up above the mound was simply in the hand again */;if(far>1.2||!this.ball.visible){const wc=G.solo&&G.wall&&G.wall[0],wm=wc&&this.models[di+':'+wc.id],fr=wm&&wm.root.visible?{x:wm.root.position.x+.25,y:1.25*wm.s,z:wm.root.position.z}:{x:-(A.hw-1.7),y:1.2,z:.3},d0=Math.hypot(fr.x-bx,fr.z-bz);this.tossB={x:fr.x,y:fr.y,z:fr.z,t:t+.25,T:clamp(.38+d0*.05,.45,.85),id:wc?wc.id:''}}}
   if(this.tossB){const tb=this.tossB,u=(t-tb.t)/tb.T;if(u>=1)this.tossB=null;else if(u<0){bx=tb.x;by=tb.y;bz=tb.z}else{bx=lerp(tb.x,bx,u);bz=lerp(tb.z,bz,u);by=lerp(tb.y,by,u)+Math.sin(u*Math.PI)*(.45+tb.T*.7)}}}
  else if(ph==='call'){if(G.solo){/* past the hitter and onto the floor behind him, not from the plate to the floor in no time */const u0=clamp(G.pt/.26,0,1),tb2=Math.max(0,G.pt-.26);bx=clamp(G.F.x,-.8,.8);bz=lerp(0,1.5,u0);by=u0<1?lerp(G.F.y,.07,u0*u0):.07+Math.abs(Math.sin(tb2*10))*.1*Math.exp(-tb2*6)}else{/* into the catcher's glove from where it crossed, not straight there */const u1=clamp(G.pt/.1,0,1),fx0=G.F.x,fy0=G.F.y;hand(G.fld[1]);bx=lerp(fx0,bx,u1);by=lerp(fy0,by,u1);bz=lerp(0,bz,u1)}if(G.pt>.5){const cx=bx,cy=by,cz=bz;hand(G.fld[0]);const u=clamp((G.pt-.5)/.4,0,1);bx=lerp(cx,bx,u);bz=lerp(cz,bz,u);by=lerp(cy,by,u)+Math.sin(u*Math.PI)*.7}}
  else if((live||ph==='dead')&&B.st==='held'&&G.holder>=0)hand(G.fld[G.holder]);
  else if(live&&B.st==='pickup'&&G.holder>=0){/* off the floor and into the hand, not through the shins */const f=G.fld[G.holder],gx=bx,gz=bz;hand(f);const u=clamp(f.at/.2,0,1);bx=lerp(gx,bx,u);by=lerp(.07,by,u);bz=lerp(gz,bz,u)}
  else if(live&&B.st==='thrown'&&G.thr){/* it leaves from the hand that threw it */const T=G.thr,u=clamp(T.t/T.T,0,1);if(T.t<=0)hand(T.by);else if(u<.2){const ox=bx,oy=by,oz=bz;hand(T.by);const k2=u/.2;bx=lerp(bx,ox,k2);by=lerp(by,oy,k2);bz=lerp(bz,oz,k2)}}
  else if(ph==='switch'){vis=false}
  /* PATCH (thirty-ninth pass): sidearm, two-handed and the babies' releases are up to half a metre from where the rules start the pitch, so the ball hopped on its first frame. It leaves the hand and joins the flight over the first stretch instead. */
  if(ph==='flight'&&G.u>0&&this._rh&&G.u<.14){const u=G.u/.14,e=u*u*(3-2*u);bx=lerp(this._rh.x,bx,e);by=lerp(this._rh.y,by,e);bz=lerp(this._rh.z,bz,e)}
  if(ph==='flight'&&!G.u||pre)this._rh={x:bx,y:by,z:bz};else if(ph!=='flight')this._rh=null;
  if(live&&B.st==='loose'&&this._bc&&this.buntT&&t-this.buntT<.09){/* off the bat from where it was hit, not from where the rules put it */const u=(t-this.buntT)/.09;bx=lerp(this._bc.x,bx,u);by=lerp(this._bc.y,by,u);bz=lerp(this._bc.z,bz,u)}
  /* it turns as it goes, faster the harder it was hit */{const sp=live&&(B.st==='loose'||B.st==='thrown')?Math.hypot(bx-this.ball.position.x,bz-this.ball.position.z)/Math.max(dt,.001):ph==='flight'?9:0;this.ball.rotation.x-=sp*dt*7;this.ball.rotation.z+=sp*dt*2}
  this._bph=ph;this.ball.visible=vis;this.ball.position.set(bx,by,bz);this.bshadow.visible=vis;this.bshadow.position.set(bx,.02,bz);this.bshadow.scale.setScalar(.18+by*.1);this.bshadow.material.opacity=clamp(1-by/4,.15,.8);
  /* SQUASH AND STRETCH (ours): flat on the bat and on every bounce, round again in a blink */
  if(live&&B.st==='loose'){if(this._pvy<-1.2&&B.vy>=0&&B.y<.2){this.sq=Math.max(this.sq,Math.min(1,-this._pvy/5));if(this._pvy<-2.2)this.burst(bx,.05,bz,3,A.id==='sidelot'?'#b89868':'#d0d0d0',1.2,.35,.2,0)}this._pvy=B.vy}else this._pvy=0;
  this.sq=Math.max(0,this.sq-dt*7);{const s0=.062,k3=this.sq;if(k3>.01){this.ball.rotation.x=0;this.ball.rotation.z=0;this.ball.scale.set(s0*(1+.4*k3),s0*(1-.45*k3),s0*(1+.4*k3))}else if(this.ball.scale.y!==s0)this.ball.scale.setScalar(s0)}
  /* where a ball in the air comes down (ours): a ring on the floor that tightens as it drops */
  {let on=false;if(live&&B.st==='loose'&&!B.grounded&&by>.75&&G.traj&&G.live){for(const s2 of G.traj){if(s2.t<G.live.t)continue;if(s2.y<.1){this.landR.position.set(s2.x,.035,s2.z);on=true;break}}}this.landR.visible=on;if(on){const u=Math.sin(t*12)*.5+.5;this.landR.material.opacity=.3+.35*u;this.landR.scale.setScalar(.8+clamp(by/2.5,0,1.4))}}
  /* hitter's eye: for a moment out of the hand the ball shows what it is */
  const pfire=!!G.fire[G.pitcher().id],eye=ph==='flight'&&G.off.human&&!(G.cond&&G.cond.dark)&&G.u<EYEWIN[G.diff]+(QK(G.batter)==='fore'?.2:0)?EYECOL[G.ptype]:null;
  const fl=this.flame||(pfire&&ph==='flight');
  this.ballGlow.material.color.set(eye||(fl?'#ff5020':'#ffc050'));this.ballGlow.scale.setScalar(eye?9:fl?11:7);this.ballGlow.material.opacity=eye?.28:.55;
  {const bm=this.ball.material,on=!!eye;if(on!==this.eyeOn||eye!==this.eyeC){this.eyeOn=on;this.eyeC=eye;this.ballRing.visible=on;if(on){this.ballRing.material.color.set(eye);bm.color.set(eye);bm.emissive.set(eye);bm.emissiveIntensity=.75}else{bm.color.copy(this.ballM0.c);bm.emissive.copy(this.ballM0.e);bm.emissiveIntensity=this.ballM0.ei}}if(on)this.ballRing.scale.setScalar(4.6+Math.sin(t*30)*.5)}
  this.tp.unshift([bx,by,bz]);if(this.tp.length>10)this.tp.pop();const fast=vis&&(ph==='flight'||(live&&(B.st==='loose'||B.st==='thrown')));
  this.trail.forEach((s,i)=>{const pt=this.tp[i];if(!pt||!fast){s.material.opacity=0;return}s.position.set(pt[0],pt[1],pt[2]);s.material.opacity=(1-i/10)*(fl?.6:eye?.5:.3);s.scale.setScalar((fl?.5:this.mode==='hrball'?.42:.26)*(1-i/14));s.material.color.set(eye||(fl?'#ff4a1a':'#ffc050'))});
  if(fl&&fast&&Math.random()<.6)this.burst(bx,by,bz,1,['#ff5a2a','#ffd23a'],.8,.4,.2,-1);
  if(ph==='flight'&&G.sigk==='smoke'&&G.u<1&&QK(G.batter)!=='deaf')this.burst(bx,by,bz,2,'#d8d8e0',.5,.5,.42,0);
  /* Zeke's SHIP IT throws bits of itself about while it hangs; Corbin's leaves petals behind it */
  if(ph==='flight'&&G.sigk==='crash'&&G.u>.36&&G.u<.66){if(Math.random()<.8)this.burst(bx+(Math.random()-.5)*.5,by+(Math.random()-.5)*.4,bz,1,['#3ad8ff','#ff3ad8','#ffffff','#e0a820'],.3,.16,.09,0);this.ball.position.x+=(Math.random()-.5)*.05;this.ball.position.y+=(Math.random()-.5)*.05}
  if(ph==='flight'&&G.sigk==='kiss'&&G.u<1&&Math.random()<.7)this.burst(bx,by,bz,1,['#ff9ad8','#ffd0e8','#f078a8'],.35,1.0,.08,-.6);
  /* --- markers --- */
  {const Z=G.zone,sy=(Z.y1-Z.y0)/(ZONE.y1-ZONE.y0);this.zone.scale.set(Z.x/ZONE.x,sy,1);this.zone.position.y=Z.y0-ZONE.y0*sy}
  const dk=G.cond&&G.cond.dark?.45:1;if(this._dk!==dk||this._dkA!==this.ar){this._dk=dk;this._dkA=this.ar;this.ar.lights.forEach(l=>{if(l.userData.i0===undefined)l.userData.i0=l.intensity;l.intensity=l.userData.i0*dk})}
  if(this.flipW){const u=(t-this.flipT)/.95;if(u>=1){this.flipW.position.set(BOX.x-.6,.06,BOX.z+.3);this.flipW.rotation.set(0,.7,0);this.flipW=null}else{this.flipW.position.set(BOX.x+.25-u*.85,.06+Math.sin(u*Math.PI)*1.9,BOX.z-.25+u*.55);this.flipW.rotation.set(u*16,.7,u*9)}}
  this.zone.visible=pitchy&&ph!=='intro';this.ret.visible=G.def.human&&!G.blind&&(ph==='select'||ph==='windup');this.ret.position.set(G.aim.x,G.aim.y,0);
  this.arrowG.visible=G.off.human&&pitchy&&ph!=='intro'&&!G.bunted;this.arrowG.rotation.y=-G.batAim*AIMDEG*DEG;
  const sc=G.t[0].runs*1000+G.t[1].runs*10+G.outs+G.inning*100000+G.half*50000;if(sc!==this.lastScore){this.lastScore=sc;this.ar.board.draw(G)}
  /* which camera */
  if(this.hrc&&B.grounded)this.hrc=null;
  let mode;if(ph==='final')mode='final';else if(ph==='switch')mode='orbit';
  else if(live&&this.hrc&&B.st==='loose')mode='hrball';
  else if(this.bag&&(live||ph==='dead'))mode='bag';
  else if(live||(ph==='dead'&&G.result&&(G.result.k==='safe'||G.result.k==='out'||G.result.k==='fly'||G.result.k==='grd'||G.result.k==='foul')))mode='field';
  else if(ph==='dead'&&G.result&&G.result.k==='hr')mode=this.hrW&&t-this.hrW.t<1.15?'hrwall':G.pt<.5?'field':G.pt<G.deadT-1.3?'trot':'party';
  else if(ph==='dead'&&G.result&&G.result.k==='k'&&this.kpB&&t>=this.kpA&&t<this.kpB)mode='kpit';
  else if(ph==='intro'&&G.pt<1.75){const dk2=G.batter.id+'|'+G.pitcher().id;if(G.batter.opp===G.pitcher().id&&this.duel!==dk2&&G.pt<.05){this.duel=dk2;this.duelOn=true}if(G.pt>1.74)this.duelOn=false;mode=this.duelOn?(G.pt<.95?'stareB':G.pt<1.4?'stare':'stare2'):'walkup'}else{mode='plate';this.duelOn=false}
  /* the hit holds for a blink on the plate camera before it goes to the field (ours) */if((mode==='field'||mode==='hrball')&&live&&this.whip&&t-this.whip<.1)mode=this.mode==='super'?'super':'plate';
  if(this.supT&&t<this.supT&&(mode==='plate'||mode==='walkup'))mode='super';
  /* THE STRIKE CAM: on a strikeout the game holds and the camera comes round to the side, with the zone lit and the ball hung where it crossed */
  const kc=this.kT&&t<this.kT;if(kc)mode='kcam';if(!this.kball){this.kball=new T3.Mesh(new T3.SphereGeometry(.045,12,10),new T3.MeshBasicMaterial({color:'#ffffff'}));this.scene.add(this.kball)}
  this.kball.visible=!!kc;if(!this.zfill){/* the zone filled in red while the strike cam holds, so it reads on a phone (ours) */this.zfill=new T3.Mesh(new T3.PlaneGeometry(2*ZONE.x,ZONE.y1-ZONE.y0),new T3.MeshBasicMaterial({color:'#ff4a3a',transparent:true,opacity:.2,depthWrite:false,side:T3.DoubleSide}));this.zfill.position.y=(ZONE.y0+ZONE.y1)/2;this.zone.add(this.zfill)}this.zfill.visible=!!kc;if(kc){this.ball.visible=false;this.bshadow.visible=false;this.kball.position.set(this.kF.x,this.kF.y,0);this.kball.scale.setScalar(1+Math.sin(t*18)*.15);this.zone.visible=true;this.zone.material.color.set('#ff4a3a');this.zone.material.opacity=1}else if(this.zone.material.opacity===1){this.zone.material.color.set('#ffffff');this.zone.material.opacity=.55}
  if(G.replay)mode='replay';
  if(mode!==this.mode&&(CUTS[mode]||CUTS[this.mode]||(mode==='field'&&live&&(this.mode==='plate'||this.mode==='super'))||mode==='hrball'))this.snap=true;this.mode=mode;
  /* the opposites face each other: the air between them crackles in both their colours (ours) */
  if(mode==='stare2'){const bp=this.batPos||BOX,mx=bp.x*.5,mz=(bp.z+MOUND.z)*.5;if(Math.random()<.7)this.burst(mx+(Math.random()-.5)*.3,1.3+(Math.random()-.5)*.5,mz+(Math.random()-.5)*1.6,1,[G.batter.col,G.pitcher().col,'#ffffff'],1.4,.25,.16,0);if(Math.random()<.12)this.bit(mx,1.4,mz,1,'bolt',1,.35,.3,0)}
 }
 setStage(c){for(const k in this.models)if(k.indexOf('stage:')===0){const m=this.models[k];this.scene.remove(m.root);this.dyn.remove(m.sh);delete this.models[k]}this.stage=c||null;this.duet=false;this.stageT=this.t;if(c)this.snap=true}
 /* the draft stage: whoever is picked stands up and shows off */
 /* a character up close in the menus. Alone (the draft, the league) they run through everything that is theirs; on the title they share the floor with their opposite. */
 syncStage(dt){const c=this.stage,t=this.t,m=this.model('stage:'+c.id,c),p=this._p||(this._p=zero());for(const k of PK)p[k]=0;const duet=this.duet&&CHX[c.opp],ph=(t-this.stageT)%(duet?11:14.4);m.expr='n';m.exc=false;let face=.25+Math.sin(t*.5)*.2,S=null,sq=0;
  if(ph<1.5){poseBy(CELEB,c,'cheer')(t,p);m.expr='h';m.exc=true}else if(ph<3.2)poseBy(IDLEP,c,'idle')(t,p);
  else if(ph<8.6){sq=ph>7.4?clamp((ph-7.4)/.25,0,1)*(ph<8.3?1:clamp((8.6-ph)/.3,0,1)):0;S=batterPose(c,t,p,sq,0,0,this.weapon(c)?this.weapon(c).userData.hold.type:'none',sq>0);face=-1.15+((S.turn||0)*(1-sq)+sq)*1.3;m.expr=sq>.5?'g':(S.fx||'n')}
  else if(ph<11){windupOf(c,t,p,clamp((ph-8.6)/1.6,0,1));m.expr='g';face=.25}
  else if(ph<12.7){m.ph=(m.ph||0)+dt*7;gait(c,m.ph,p);face=.9}
  else{poseBy(MOPE,c,'sad')(t,p);m.expr='s'}
  const w=this.weapon(c);if(w&&!S&&w.parent)w.parent.remove(w);
  applyPose(m,p,Math.min(1,dt*12));this.put(m,duet?-.5:0,-2.4,duet&&!S?face+.35:face,.25);m.root.position.y=0;if(w&&S)batterGrip(m,w,S,t,sq,0,false);animExtras(m,t,dt,0,m.exc);
  if(duet){const o=CHX[c.opp],n=this.model('stage:'+o.id,o),q=this._p2||(this._p2=zero());for(const k of PK)q[k]=0;n.expr='n';n.exc=false;let nf=-.75;
   if(ph<1.5){poseBy(MOPE,o,'sad')(t,q);n.expr='s'}else if(ph<3.2){poseBy(IDLEP,o,'idle')(t+1.3,q);this.talkId=Math.floor(t*.9)%2?c.id:o.id;this.talkT=t+.3}
   else if(ph<5.2){watchPose(o,1,{side:'def',ph:'windup',n:Math.floor(this.stageT)},t,q)}
   else{windupOf(o,t,q,clamp((ph-5.2)/1.6,0,1));n.expr='g';nf=-1.0}
   applyPose(n,q,Math.min(1,dt*12));this.put(n,.62,-2.75,nf,.25);n.root.position.y=0;animExtras(n,t,dt,0,false)}}
 /* behind the other menus the room is not empty: a pitcher throwing to a hitter, the rest standing about. Who they are changes every so often. */
 syncAmbient(dt){if(!this.ar||!ROSTER[0].st)return;const t=this.t,A=this.ar.A,slot=Math.floor(t/26);if(this.ambSlot!==slot||!this.amb){this.ambSlot=slot;for(const k in this.models)if(k.indexOf('amb:')===0){const m=this.models[k];this.scene.remove(m.root);this.dyn.remove(m.sh);delete this.models[k]}
    const pool=ROSTER.slice().sort(()=>Math.random()-.5);this.amb=pool.slice(0,6)}
  const p=this._p||(this._p=zero());this.amb.forEach((c,i)=>{const m=this.model('amb:'+c.id,c);for(const k of PK)p[k]=0;m.expr='n';m.exc=false;m.root.position.y=0;const cy=(t+i)%7;
   if(i===0){if(cy<2.4){windupOf(c,t,p,clamp(cy/2,0,1));m.expr='g'}else if(cy<2.8)deliverOf(c,t,p,(cy-2.4)/.3);else(SIG[c.id]||POSE.idle)(t,p);applyPose(m,p,Math.min(1,dt*14));this.put(m,0,MOUND.z,0,1)}
   else if(i===1){const w=this.weapon(c),cz=(t)%7,sq=cz>2.5&&cz<3.3?clamp((cz-2.5)/.2,0,1)*clamp((3.3-cz)/.25,0,1):0,S=batterPose(c,t,p,sq,0,0,w?w.userData.hold.type:'none',sq>0);applyPose(m,p,Math.min(1,dt*12));this.put(m,BOX.x,BOX.z,Math.PI/2+((S.turn||0)*(1-sq)+sq)*Math.PI/2,1);if(w)batterGrip(m,w,S,t,sq,0,false);m.expr=sq>.5?'g':(S.fx||'n')}
   else{const k=watchPose(c,i,{side:i%2?'off':'def',ph:(t%7)<3.3?'windup':'select',n:slot},t,p);m.expr=k==='tense'?'g':'n';applyPose(m,p,Math.min(1,dt*10));const sd=i%2?1:-1,x=sd*(A.hw-(sd>0?.62:1.7)),z=sd>0?-.7-(i>>1)*.95:.3-(i>>1)*.8;this.put(m,x,z,k?Math.atan2(-x,.3-z):-sd*(Math.PI/2+.35),.15)}
   animExtras(m,t,dt,0,false)})}
 /* THE DIRECTOR (ours, thirty-seventh pass). The field camera used to hang over the whole floor, which on a phone made everybody a few pixels tall.
    Now it keeps in shot what matters this instant: the ball, where it is headed, whoever is chasing it, the bag a throw is going to, and everybody running, and gets as close as they all fit. */
 focus(G){const pts=this._fp||(this._fp=[]),B=G.ball,bp=this.ball.position,oi=G.half,di=1-G.half,live=G.phase==='live';let n=0;const add=(x,y,z)=>{let o=pts[n];if(!o)o=pts[n]={x:0,y:0,z:0};o.x=x;o.y=y;o.z=z;n++};
  if(this.ball.visible)add(bp.x,Math.min(bp.y,2.4),bp.z);
  if(live&&B.st==='loose'){add(bp.x+clamp(B.vx*.45,-3,3),Math.min(bp.y,2),bp.z+clamp(B.vz*.45,-3,3));const L=G.live;if(L&&L.chaser>=0&&G.fld[L.chaser]){const m=this.models[di+':'+G.fld[L.chaser].ch.id];if(m&&m.root.visible)add(m.root.position.x,1.2*m.s,m.root.position.z)}}
  if(live&&B.st==='thrown'&&G.thr){const b=bpos(G.thr.b);add(b.x,0,b.z)}
  for(const r of G.runners){if(r.st==='run'||(r.st==='on'&&(r.isBatter||!live))){const m=this.models[oi+':'+r.ch.id+(r.ch.ghost?':g':'')];if(m&&m.root.visible)add(m.root.position.x,1.3*m.s,m.root.position.z)}}
  if(!n)add(0,0,-BD);pts.n=n;return pts}
 camera(dt,G){
  const A=this.ar?this.ar.A:ARENAS[0],t=this.t,P=this.portrait;let px,py,pz,lx,ly,lz,fov,ceil=true;this.fit=false;
  if(this.mode==='plate'){fov=P?56:40;px=P?.02:.08;py=P?1.95:1.72;pz=P?4.3:3.5;lx=P?-.04:-.02;ly=P?.92:.98;lz=-3.4;/* it leans in as the windup builds, and more with two strikes */if(G&&G.phase==='windup')fov-=(G.meter||0)*(G.strikes>=G.smax()-1?3.4:2.2)}
  else if(this.mode==='field'){fov=P?60:46;const el=(P?56:46)*DEG,ce=Math.cos(el),se=Math.sin(el),tV=Math.tan(fov*DEG/2),tH=tV*this.cam.aspect,sh=this.shift||0,yh=1-2*((P?.21:.14)+sh),yl=1-2*((P?.73:.87)+sh),mx=.84,dmax=Math.max(P?12:13.6,(P?5.2:4.7)/tH);
   /* the box round everything that matters, then how far back the camera has to be for all of it to sit in the clear part of the screen (between the scorebug and the cards) */
   let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const F=G?this.focus(G):null;if(F)for(let i=0;i<F.n;i++){const q=F[i];if(q.x<x0)x0=q.x;if(q.x>x1)x1=q.x;if(q.z<z0)z0=q.z;if(q.z>z1)z1=q.z}else{x0=x1=0;z0=z1=-BD}
   const cx=clamp((x0+x1)/2,-A.hw+1,A.hw-1),cz=clamp((z0+z1)/2,-A.depth+1.5,1.2);let d=P?6.4:7.2;
   if(F)for(let i=0;i<F.n;i++){const q=F[i],dx=q.x-cx,dz=q.z-cz,b=dz*ce+q.y*se,up=-dz*se+q.y*ce;d=Math.max(d,Math.abs(dx)/(mx*tH)+b,up>0?up/(yh*tV)+b:up<0?up/(yl*tV)+b:0)}d=Math.min(d,dmax);
   /* it eases in slowly and backs out quickly, so nobody runs out of the picture */if(this.fd===undefined||this.snap||this.mode!==this._fm){this.fd=d;this.fcx=cx;this.fcz=cz}else{const kc=Math.min(1,dt*3.2),kd=Math.min(1,dt*(d>this.fd?5:1.6));this.fd+=(d-this.fd)*kd;this.fcx+=(cx-this.fcx)*kc;this.fcz+=(cz-this.fcz)*kc}
   lx=this.fcx;ly=0;lz=this.fcz;px=lx*.75;py=se*this.fd;pz=lz+ce*this.fd;ceil=false}
  else if(this.mode==='bag'){/* down at the bag for a close one, side on to the base path, from outside the diamond */const b=this.bag||{b:1,from:0},bp=bpos(b.b),pv=bpos(b.from),ul=Math.hypot(bp.x-pv.x,bp.z-pv.z)||1,ux=(bp.x-pv.x)/ul,uz=(bp.z-pv.z)/ul;let nx=uz,nz=-ux;if(nx*bp.x+nz*(bp.z+BD)<0){nx=-nx;nz=-nz}
   const D=P?5.0:4.2,u=clamp((t-(b.t||t))/1.2,0,1);fov=(P?50:38)-u*3;px=clamp(bp.x+nx*D-ux*.9,-A.hw+.3,A.hw-.3);py=P?1.7:1.1;pz=clamp(bp.z+nz*D-uz*.9,-A.depth+.3,A.back-.25);lx=bp.x-ux*.45;ly=P?.75:.6;lz=bp.z-uz*.45}
  else if(this.mode==='hrball'){/* it is going out: ride behind the ball all the way to the wall */const bp=this.ball.position;fov=P?60:44;px=bp.x*.4+(P?1.0:.8);py=Math.max(Math.min(4.3,A.ceil-.25),Math.min(bp.y+1.0,A.ceil-.25));pz=Math.min(bp.z+(P?6.2:4.6),A.back+1.5);lx=bp.x;ly=bp.y+(P?.55:.2);lz=bp.z-1.6;ceil=false}
  else if(this.mode==='hrwall'){/* where it hit: hold on the wall while the bits come down */const h=this.hrW||{x:0,y:1.5,z:-8,t:t},u=clamp((t-h.t)/1.15,0,1),wz=Math.max(h.z,-A.depth+.05),wy=Math.min(h.y,A.ceil-.3);fov=(P?56:40)-u*7;px=h.x*.5+(h.x>0?-1:1)*(P?1.1:.8);py=Math.min(1.4,A.ceil-.2);pz=wz+(P?7:4.6)-u*1.2;lx=h.x;ly=wy*.8;lz=wz;ceil=false}
  else if(this.mode==='kpit'){/* after a strikeout: the pitcher, pleased */const pm=G&&this.models[(1-G.half)+':'+G.pitcher().id],x0=pm?pm.root.position.x:MOUND.x,z0=pm?pm.root.position.z:MOUND.z,sc=pm?pm.s:1,u=clamp((t-this.kpA)/.9,0,1);fov=(P?46:30)-u*4;px=x0+(P?1.1:.8);py=1.3*sc;pz=z0+(P?4.8:2.6);lx=x0;ly=(P?1.15:1.0)*sc;lz=z0}
  else if(this.mode==='stareB'){/* the hitter coming up to it, the camera walking backwards in front */const bp=this.batPos||{x:BOX.x,z:BOX.z,s:1};let dx=BOX.x-bp.x,dz=BOX.z-bp.z;const dl=Math.hypot(dx,dz);if(dl<.6){dx=-1;dz=-.5}else{dx/=dl;dz/=dl}const D=P?3.5:2.4;fov=P?38:28;px=bp.x+dx*D-dz*.5;py=1.55*bp.s;pz=bp.z+dz*D+dx*.5;lx=bp.x;ly=(P?1.42:1.3)*bp.s;lz=bp.z}
  else if(this.mode==='stare2'){/* and both of them: over the hitter's shoulder at the pitcher, pushing in */const bp=this.batPos||{x:BOX.x,z:BOX.z,s:1},u=clamp((G?G.pt-1.4:0)/.35,0,1);fov=(P?44:30)-u*5;px=bp.x-(P?.85:.6);py=1.5*bp.s;pz=bp.z+(P?3.3:2.4);lx=bp.x*.2;ly=1.15;lz=MOUND.z*.75}
  else if(this.mode==='party'){fov=P?56:40;px=2.6+Math.sin(t*.7)*.6;py=1.5;pz=3.4;lx=1.3;ly=1.0;lz=.9}
  else if(this.mode==='stare'){/* the pitcher, close, wherever the walk back to the hill has got to */const pm=G&&this.models[(1-G.half)+':'+G.pitcher().id],x0=pm&&pm.root.visible?pm.root.position.x:MOUND.x,z0=pm&&pm.root.visible?pm.root.position.z:MOUND.z,pc=pm?pm.s:1;fov=P?36:26;px=x0+.75;py=1.62*pc;pz=z0+(P?3.3:2.5);lx=x0;ly=1.48*pc;lz=z0}
  else if(this.mode==='walkup'){const bp=this.batPos||{x:BOX.x,z:BOX.z,s:1};/* on a phone the walk-up card and the panels take the middle of the screen: stand further back, and look a little over their head so they come up in the clear part below the card */fov=P?56:36;px=bp.x*.6+(P?2.0:1.5);py=P?1.5:1.35;pz=bp.z-(P?4.3:2.9);lx=bp.x;ly=(P?1.5:.95)*bp.s;lz=bp.z;this.cl.x=lx;this.cl.z=lz;this.cp.x=px;this.cp.z=pz}
  else if(this.mode==='super'){const bp=this.batPos||{x:BOX.x,z:BOX.z,s:1},u=1-Math.max(0,(this.supT-t)/1.15);const d=P?1.55:1;fov=P?46:32;px=bp.x+(1.2-u*.3)*d;py=(P?.85:.62)*bp.s;pz=bp.z-(2.2-u*.45)*d;lx=bp.x;ly=(P?1.02:1.08)*bp.s;lz=bp.z}
  else if(this.mode==='kcam'){const u=1-Math.max(0,(this.kT-t)/.95);if(P){/* on a phone, from over the umpire's shoulder: the zone square on, where it crossed, and the hitter beside it (ours) */fov=50-u*3;px=.42;py=1.28;pz=2.75-u*.2;lx=-.22;ly=.84;lz=-.4}else{fov=30;px=1.75-u*.2;py=1.02;pz=-1.55+u*.15;lx=-.2;ly=.86;lz=.04}}
  else if(this.mode==='trot'){/* from inside the diamond, turning with whoever hit it */const q=this.trotPos||{x:0,z:0,s:1},cx=0,cz=-BD,dx=cx-q.x,dz=cz-q.z,dl=Math.hypot(dx,dz)||1,d=P?4.6:3.6;fov=P?56:40;px=q.x+dx/dl*d;py=1.45;pz=q.z+dz/dl*d;lx=q.x;ly=1.0*q.s;lz=q.z}
  else if(this.mode==='replay'){/* low, down the third-base side, turning with the ball */const B=G?G.ball:{x:0,y:1,z:-4};fov=P?54:38;px=-2.5;py=2.0;pz=P?2.1:1.7;lx=clamp(B.x,-A.hw+2,A.hw-1);ly=clamp(B.y*.55+.5,.6,2.2);lz=clamp(B.z,-A.depth+1,0);ceil=true}
  else if(this.mode==='stage'){const sc=this.stage.sc;fov=P?40:30;px=.6;py=1.1*sc;pz=3.3+sc*2.5;lx=0;ly=.92*sc;lz=-2.4;
   /* on a wide screen the menus leave a box for whoever is on the floor: fit them into it, head to foot, instead of standing them in the middle of the screen behind the words */
   const fe0=this.fitEl?this.fitEl():null,fe=fe0&&(!P||fe0.id==='tstage')?fe0:null;if(fe){const r=fe.getBoundingClientRect(),cr=this.r.domElement.getBoundingClientRect();if(r.height>40&&cr.height>0){const hh=clamp(r.height/cr.height,.15,1),need=(this.duet?2.3:2.55)*Math.max(.8,sc),d0=Math.hypot(px-lx,py-ly,pz-lz);
     ly=(this.duet?1.0:1.02)*sc;fov=clamp(2*Math.atan(Math.max(need*(P?.82:1)/(hh*2*d0),(this.duet?3.1:2.0)*Math.max(.8,sc)/(2*d0*this.cam.aspect*clamp(r.width/cr.width,.1,1))))/DEG,P?34:12,P?54:62);this.fit=true;this.fx=.5-(r.left+r.width/2-cr.left)/cr.width;this.fy=.5-(r.top+r.height/2-cr.top)/cr.height}}}
  else if(this.mode==='break'){fov=P?46:32;px=Math.sin(t*.4)*.35+(P?0:1.5);py=P?1.2:1.3;pz=P?3.7:2.4;lx=P?0:1.5;ly=P?.25:.9;lz=-1.5}
  else if(this.mode==='final'&&this.wo&&t-this.wo.t<3.4){/* a walk-off: low and in close on the pile, swinging round it */const u=(t-this.wo.t)/3.4,a=u*1.3-.65,R2=(P?6:4.6)-u*.8;fov=P?54:40;px=Math.sin(a)*R2;py=(P?2.5:1.4)-u*.4;pz=MOUND.z+1+Math.cos(a)*R2;lx=0;ly=P?.55:.9;lz=MOUND.z+1}
  else if(this.mode==='final'){fov=P?60:44;px=Math.sin(t*.3)*3;py=1.7;pz=2.2;lx=0;ly=1.1;lz=-3.9}
  else{fov=P?66:52;const a=t*.16;px=Math.sin(a)*3.4;py=1.9;pz=-4+Math.cos(a)*3.9;lx=-Math.sin(a)*2;ly=1.1;lz=-4.4-Math.cos(a)*2}
  /* gx_cam.js (graphics swarm): the shot goes past the broadcast director before it is eased */if(typeof gxShot==='function'){const o=gxShot(this,G,dt,px,py,pz,lx,ly,lz,fov,ceil);px=o.px;py=o.py;pz=o.pz;lx=o.lx;ly=o.ly;lz=o.lz;fov=o.fov;ceil=o.ceil}
  const k=this.snap?1:Math.min(1,dt*(this.mode==='field'?(this._fm!=='field'||(this.whip&&t-this.whip<.7)?7:12):this.mode==='hrball'?8:6));this.snap=false;this._fm=this.mode;
  this.cp.x+=(px-this.cp.x)*k;this.cp.y+=(py-this.cp.y)*k;this.cp.z+=(pz-this.cp.z)*k;this.cl.x+=(lx-this.cl.x)*k;this.cl.y+=(ly-this.cl.y)*k;this.cl.z+=(lz-this.cl.z)*k;
  /* the lens kicks in on a hit and settles back (ours) */this.fb=this.fb===undefined?fov:this.fb+(fov-this.fb)*k;this.punch=Math.max(0,this.punch-dt*4.5);{const f2=this.fb-this.punch*this.punch*5;if(Math.abs(this.cam.fov-f2)>.02){this.cam.fov=f2;this.cam.updateProjectionMatrix()}}
  let sx=0,sy=0;if(this.shake>0){this.shake-=dt;sx=(Math.random()-.5)*this.shake*.5;sy=(Math.random()-.5)*this.shake*.5}
  this.cam.position.set(this.cp.x+sx,this.cp.y+sy,this.cp.z);this.cam.lookAt(this.cl);
  /* a big hit knocks the picture about like a cartoon: a wobble that dies away (ours) */if(this.wob>0){this.wob=Math.max(0,this.wob-dt*1.5);this.cam.rotateZ(Math.sin(t*24)*this.wob*this.wob*.045)}
  if(this.ar)this.ar.ceil.visible=ceil&&this.cp.y<A.ceil+.3;this.dyn.visible=!!G;
  {const ox=this.fit?this.fx:0,oy=this.fit?this.fy:(this.mode==='break'?0:this.shift),ok=Math.round(ox*2000)+'|'+Math.round(oy*2000)+'|'+this.w+'|'+this.h;if(ok!==this._ok){this._ok=ok;if(ox||oy)this.cam.setViewOffset(this.w,this.h,this.w*ox,this.h*oy,this.w,this.h);else this.cam.clearViewOffset()}}
 }
 /* a head-and-shoulders picture of somebody, for the menus */
 /* a picture of an arena for the menu */
 thumbArena(id,w,h){const A=ARX[id],a=ARENA_BUILD[id](A),sc=new T3.Scene();sc.background=new T3.Color(a.bg);sc.add(a.g);a.lights.forEach(l=>sc.add(l));a.board.draw(null);
  const cam=new T3.PerspectiveCamera(60,w/h,.1,300);cam.position.set(1.2,1.9,3.6);cam.lookAt(-.2,1.0,-4);const rt=new T3.WebGLRenderTarget(w,h),buf=new Uint8Array(w*h*4);
  this.r.setRenderTarget(rt);this.r.render(sc,cam);this.r.readRenderTargetPixels(rt,0,0,w,h,buf);this.r.setRenderTarget(null);rt.dispose();a.g.traverse(o=>{if(o.material&&o.material.map)o.material.map.dispose()});
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d'),im=g.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(buf.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);g.putImageData(im,0,0);return cv.toDataURL('image/jpeg',.82)}
 portraitOf(c,size){
  size=size||160;if(!this.prt){this.prt=new T3.WebGLRenderTarget(size,size);this.pscene=new T3.Scene();this.pscene.add(new T3.HemisphereLight(0xffffff,0x776688,.95));const d=new T3.DirectionalLight(0xfff4e0,1.1);d.position.set(2,3,4);this.pscene.add(d);this.pcam=new T3.PerspectiveCamera(26,1,.1,20);this.pbuf=new Uint8Array(size*size*4)}
  const m=buildChar(c),p=zero();POSE.idle(1,p);p.hy=-.25;applyPose(m,p,1);m.root.rotation.y=.32;this.pscene.add(m.root);
  const hy=m.headY*m.s,big=c.look.k==='shell'||c.look.eye;this.pcam.position.set(.1,hy-.02*m.s,(big?2.25:1.75)*Math.max(.62,m.s));this.pcam.lookAt(0,hy-(big?.1:.06)*m.s,0);
  this.pscene.background=new T3.Color(c.col).multiplyScalar(.55);this.r.setRenderTarget(this.prt);this.r.render(this.pscene,this.pcam);this.r.readRenderTargetPixels(this.prt,0,0,size,size,this.pbuf);this.r.setRenderTarget(null);this.pscene.remove(m.root);m.root.traverse(o=>{if(o.isMesh&&o.material.map){o.material.map.dispose();o.material.dispose()}if(o.geometry&&o.geometry.type==='LatheGeometry')o.geometry.dispose()});
  const cv=document.createElement('canvas');cv.width=cv.height=size;const g=cv.getContext('2d'),im=g.createImageData(size,size);
  for(let y=0;y<size;y++)im.data.set(this.pbuf.subarray((size-1-y)*size*4,(size-y)*size*4),y*size*4);g.putImageData(im,0,0);return cv.toDataURL('image/png')}
}
