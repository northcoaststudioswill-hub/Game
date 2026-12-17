/* gx_fx.js: graphics swarm (fortieth pass). Ours.
   ONE POOL FOR EVERY EFFECT. Before this, view.js kept 90 glow sprites, 48 cut-out sprites and 10 trail sprites, each its own draw call.
   Now everything that pops, puffs, falls or scuffs is one instanced mesh: one draw call, one 512px picture sheet drawn here on a canvas, flat arrays, nothing made per frame.
   View.burst() and View.bit() keep their names and arguments and feed the pool, so every effect the game already had still fires from where it did.
   On top of that this file adds what was missing: a bunt that looks like its kind, a trail per pitch, seams on the ball, scuffs and marks that stay a while, comic marks over heads, a calm home run per room, real paper confetti.
   Nothing here flashes: no full-screen light, nothing that blinks. All pictures and all effects in this file are ours (no canon text is drawn). */
const FXN=640,FXC={dot:0,puff:1,star:2,spark:3,ring:4,streak:5,paper:6,sweat:7,anger:8,steam:9,bang:10,quest:11,gloom:12,spiral:13,scuff:14,crack:15,smudge:16,cross:17,chev:18,heart:19,note:20,leaf:21,fluff:22,curl:23,diamond:24,pop:25,shine:26},FXS0=28;
const FX={ev:'',paper:false,cur:0,n:0,shp:{},K:{},tl:0,tx:0,ty:0,tz:0,td:0,tph:0,sa:0,acc:0,
 px:new Float32Array(FXN),py:new Float32Array(FXN),pz:new Float32Array(FXN),vx:new Float32Array(FXN),vy:new Float32Array(FXN),vz:new Float32Array(FXN),lf:new Float32Array(FXN),mx:new Float32Array(FXN),gr:new Float32Array(FXN),dg:new Float32Array(FXN),
 s0:new Float32Array(FXN),s1:new Float32Array(FXN),as:new Float32Array(FXN),rt:new Float32Array(FXN),sn:new Float32Array(FXN),cl:new Uint8Array(FXN),md:new Uint8Array(FXN),ad:new Float32Array(FXN),cr:new Float32Array(FXN),cg:new Float32Array(FXN),cb:new Float32Array(FXN),
 al:new Float32Array(FXN),fo:new Float32Array(FXN),fl:new Uint8Array(FXN),ph:new Float32Array(FXN)};
/* the picture sheet: 8 x 8 cells of 64. White cells are tinted by the particle's colour; a dark outline stays dark under any tint, which is what makes them read as drawn */
const FXD={
 dot:g=>{const r=g.createRadialGradient(32,32,0,32,32,30);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)},
 puff:g=>{const C=[[22,36,14],[36,26,15],[44,40,12],[30,42,13]];g.fillStyle='rgba(70,58,46,.32)';C.forEach(c=>{g.beginPath();g.arc(c[0],c[1],c[2]+2,0,6.3);g.fill()});g.fillStyle='#fff';C.forEach(c=>{g.beginPath();g.arc(c[0],c[1],c[2],0,6.3);g.fill()});g.fillStyle='rgba(0,0,0,.1)';g.beginPath();g.arc(33,45,11,0,3.15);g.fill()},
 star:g=>{g.beginPath();for(let i=0;i<10;i++){const a=i*.6283-1.5708,r=i%2?11:26;g.lineTo(32+Math.cos(a)*r,33+Math.sin(a)*r)}g.closePath();g.lineJoin='round';g.lineWidth=6;g.strokeStyle='#3a2408';g.stroke();g.fillStyle='#fff';g.fill();g.fillStyle='rgba(255,255,255,.9)'},
 spark:g=>{g.fillStyle='#fff';g.beginPath();g.moveTo(32,3);g.quadraticCurveTo(34,30,61,32);g.quadraticCurveTo(34,34,32,61);g.quadraticCurveTo(30,34,3,32);g.quadraticCurveTo(30,30,32,3);g.fill()},
 ring:g=>{g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(32,32,25,0,6.3);g.stroke()},
 streak:g=>{const r=g.createLinearGradient(4,0,60,0);r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(.7,'rgba(255,255,255,.95)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.beginPath();g.ellipse(32,32,28,9,0,0,6.3);g.fill()},
 paper:g=>{g.fillStyle='#fff';g.fillRect(10,18,44,28);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(10,36,44,10)},
 sweat:g=>{g.beginPath();g.moveTo(32,5);g.quadraticCurveTo(52,34,46,46);g.arc(32,44,14,0,3.1416);g.quadraticCurveTo(12,34,32,5);g.closePath();g.lineWidth=5;g.strokeStyle='#1f5a8a';g.stroke();g.fillStyle='#9fdcff';g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(26,40,3.5,6,.4,0,6.3);g.fill()},
 anger:g=>{g.lineCap='round';[[7,'#4a0a08'],[4,'#ff3a2a']].forEach(w=>{g.lineWidth=w[0];g.strokeStyle=w[1];for(let i=0;i<4;i++){g.save();g.translate(32,32);g.rotate(i*1.5708);g.beginPath();g.moveTo(6,24);g.quadraticCurveTo(7,8,24,6);g.stroke();g.restore()}})},
 steam:g=>{g.lineCap='round';[[9,'rgba(70,70,80,.6)'],[6,'#fff']].forEach(w=>{g.lineWidth=w[0];g.strokeStyle=w[1];[20,34,48].forEach((x,i)=>{g.beginPath();g.moveTo(x,54-i%2*6);g.bezierCurveTo(x-9,42,x+9,30,x,12+i%2*6);g.stroke()})})},
 bang:g=>{g.lineJoin='round';g.lineWidth=6;g.strokeStyle='#3a2408';g.fillStyle='#ffd23a';g.beginPath();g.moveTo(24,5);g.lineTo(40,5);g.lineTo(36,40);g.lineTo(28,40);g.closePath();g.stroke();g.fill();g.beginPath();g.arc(32,52,6,0,6.3);g.stroke();g.fill()},
 quest:g=>{g.font='900 58px "Arial Black",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#1c2a4a';g.strokeText('?',32,35);g.fillStyle='#bfe0ff';g.fillText('?',32,35)},
 gloom:g=>{g.lineCap='round';[[7,'#1a1c3a'],[4,'#8a90d8']].forEach(w=>{g.lineWidth=w[0];g.strokeStyle=w[1];[[14,10,40],[26,6,52],[38,10,46],[50,8,34]].forEach(l=>{g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[0],l[2]);g.stroke()})})},
 spiral:g=>{g.lineCap='round';[[8,'#3a2408'],[4.5,'#ffe07a']].forEach(w=>{g.lineWidth=w[0];g.strokeStyle=w[1];g.beginPath();for(let a=0;a<15;a+=.2){const r=2+a*1.6;g.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}g.stroke()})},
 scuff:g=>{g.lineCap='round';g.strokeStyle='#fff';[[6,24,58,25,5,.9],[10,32,54,33,7,.7],[4,40,50,41,4,.8],[18,17,46,18,3,.5],[14,47,40,48,3,.5]].forEach(l=>{g.globalAlpha=l[5];g.lineWidth=l[4];g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke()});g.globalAlpha=1},
 crack:g=>{g.strokeStyle='#fff';g.lineCap='round';g.lineJoin='round';for(let i=0;i<7;i++){const a=i*.9+.3,r=17+(i*7)%11;g.lineWidth=3.2-i%3*.6;g.beginPath();g.moveTo(32+Math.cos(a)*5,32+Math.sin(a)*5);g.lineTo(32+Math.cos(a+.25)*r*.55,32+Math.sin(a+.25)*r*.55);g.lineTo(32+Math.cos(a-.08)*r,32+Math.sin(a-.08)*r);g.stroke()}g.fillStyle='#fff';g.beginPath();g.arc(32,32,7,0,6.3);g.fill()},
 smudge:g=>{const r=g.createRadialGradient(32,32,4,32,32,28);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.6,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)},
 cross:g=>{g.lineCap='round';[[15,'#3a0a08'],[9,'#fff']].forEach(w=>{g.lineWidth=w[0];g.strokeStyle=w[1];g.beginPath();g.moveTo(14,14);g.lineTo(50,50);g.moveTo(50,14);g.lineTo(14,50);g.stroke()})},
 chev:g=>{g.lineCap='round';g.lineJoin='round';g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.moveTo(12,40);g.lineTo(32,18);g.lineTo(52,40);g.stroke()},
 heart:g=>{g.beginPath();g.moveTo(32,54);g.bezierCurveTo(2,32,14,6,32,22);g.bezierCurveTo(50,6,62,32,32,54);g.lineWidth=5;g.strokeStyle='#5a1030';g.stroke();g.fillStyle='#fff';g.fill()},
 note:g=>{g.lineWidth=5;g.strokeStyle='#22183a';g.fillStyle='#fff';g.beginPath();g.ellipse(22,46,10,7.5,-.3,0,6.3);g.stroke();g.fill();g.beginPath();g.moveTo(31,44);g.lineTo(31,9);g.lineTo(50,16);g.lineTo(50,27);g.lineTo(36,22);g.lineTo(36,44);g.closePath();g.stroke();g.fill()},
 leaf:g=>{g.beginPath();g.moveTo(8,50);g.quadraticCurveTo(12,12,54,10);g.quadraticCurveTo(52,50,8,50);g.lineWidth=4;g.strokeStyle='#2a3a14';g.stroke();g.fillStyle='#fff';g.fill();g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=2.5;g.beginPath();g.moveTo(12,48);g.lineTo(46,18);g.stroke()},
 fluff:g=>{g.strokeStyle='rgba(255,255,255,.9)';g.lineCap='round';g.lineWidth=2.2;for(let i=0;i<12;i++){const a=i*.5236;g.beginPath();g.moveTo(32,32);g.lineTo(32+Math.cos(a)*24,32+Math.sin(a)*24);g.stroke()}g.fillStyle='#fff';g.beginPath();g.arc(32,32,7,0,6.3);g.fill()},
 curl:g=>{g.fillStyle='#fff';g.beginPath();g.arc(32,32,26,.4,4.3);g.arc(38,34,20,4.2,.6,true);g.closePath();g.fill()},
 diamond:g=>{g.fillStyle='#fff';g.beginPath();g.moveTo(32,4);g.lineTo(50,32);g.lineTo(32,60);g.lineTo(14,32);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.14)';g.beginPath();g.moveTo(32,32);g.lineTo(50,32);g.lineTo(32,60);g.closePath();g.fill()},
 pop:g=>{const C=[[24,28,13],[40,26,12],[32,42,13],[22,42,9],[43,40,9]];g.fillStyle='#5a4420';C.forEach(c=>{g.beginPath();g.arc(c[0],c[1],c[2]+2.5,0,6.3);g.fill()});g.fillStyle='#fff6d8';C.forEach(c=>{g.beginPath();g.arc(c[0],c[1],c[2],0,6.3);g.fill()});g.fillStyle='#e8b850';g.beginPath();g.arc(32,34,6,0,6.3);g.fill()},
 shine:g=>{g.fillStyle='#fff';g.beginPath();g.moveTo(32,2);g.lineTo(37,27);g.lineTo(62,32);g.lineTo(37,37);g.lineTo(32,62);g.lineTo(27,37);g.lineTo(2,32);g.lineTo(27,27);g.closePath();g.fill()}};
const FXVS='attribute vec3 iP;attribute vec4 iA;attribute vec4 iB;attribute vec2 iC;varying vec2 vUv;varying vec4 vC;varying float vAd;void main(){float c=cos(iA.z),s=sin(iA.z);vec2 q=position.xy*iA.xy;q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);float cy=floor(iA.w/8.),cx=iA.w-cy*8.;vUv=(vec2(cx,7.-cy)+uv*.94+.03)/8.;vC=iB;vAd=iC.y;vec4 mv;if(iC.x<.5){mv=modelViewMatrix*vec4(iP,1.);mv.xy+=q;}else{vec3 w=iP+(iC.x<1.5?vec3(q.x,0.,-q.y):iC.x<2.5?vec3(q.x,q.y,0.):vec3(0.,q.y,q.x));mv=modelViewMatrix*vec4(w,1.);}gl_Position=projectionMatrix*mv;}';
/* one blend for both kinds: colour times alpha goes in, and a glowing particle simply does not cover what is behind it */
const FXFS='uniform sampler2D map;varying vec2 vUv;varying vec4 vC;varying float vAd;void main(){vec4 t=texture2D(map,vUv);float a=t.a*vC.a;if(a<.004)discard;gl_FragColor=vec4(t.rgb*vC.rgb,1.);\n#include <encodings_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-vAd));}';
function fxInit(V){if(V._fx)return;V._fx=true;
 const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d'),cell=(i,fn)=>{g.save();g.translate((i%8)*64,Math.floor(i/8)*64);g.beginPath();g.rect(0,0,64,64);g.clip();fn(g);g.restore()};
 for(const k in FXC)cell(FXC[k],FXD[k]);/* the cut-out pictures view.js already had (stars, leaves, whose super throws what) go on the same sheet */Object.keys(SHPD).forEach((k,i)=>{if(FXS0+i>63)return;FX.shp[k]=FXS0+i;cell(FXS0+i,SHPD[k])});
 const tx=new T3.CanvasTexture(cv);tx.encoding=T3.sRGBEncoding;tx.anisotropy=2;FX.tex=tx;
 const pg=new T3.PlaneGeometry(1,1),ge=new T3.InstancedBufferGeometry();ge.index=pg.index;ge.setAttribute('position',pg.attributes.position);ge.setAttribute('uv',pg.attributes.uv);
 const at=(n,k)=>{const a=new T3.InstancedBufferAttribute(new Float32Array(FXN*k),k);a.setUsage(T3.DynamicDrawUsage);ge.setAttribute(n,a);return a};FX.aP=at('iP',3);FX.aA=at('iA',4);FX.aB=at('iB',4);FX.aC=at('iC',2);ge.instanceCount=0;FX.geo=ge;
 const m=new T3.ShaderMaterial({uniforms:{map:{value:tx}},vertexShader:FXVS,fragmentShader:FXFS,transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,toneMapped:false});
 FX.mesh=new T3.Mesh(ge,m);FX.mesh.frustumCulled=false;FX.mesh.renderOrder=1;FX.mesh.visible=false;FX.mesh.userData.keep=1;V.scene.add(FX.mesh);
 /* the old sprite pools are not drawn any more: take them out of the scene (their loops in view.js then walk empty lists) */
 for(const p of V.parts)V.dyn.remove(p.s);V.parts.length=0;for(const b of V.bits)V.dyn.remove(b.s);V.bits.length=0;V.trail.forEach(s=>s.visible=false);
 /* what must stay on top of any effect: the pitch colour's disc, the ball's glow, the pitcher's target */V.ballGlow.renderOrder=2;V.ballRing.renderOrder=3;V.ret.renderOrder=4;
 /* SEAMS. The ball was a plain cream ball with two hoops. Now it is a stitched ball: white hide, one red seam that goes round it twice, with its stitches, drawn once. The paint stays white so the hitter's-eye colour still tints the whole ball true. */
 {const c2=document.createElement('canvas');c2.width=128;c2.height=64;const s=c2.getContext('2d');s.fillStyle='#fff';s.fillRect(0,0,128,64);const yy=(x,o)=>32+Math.sin(x/128*12.566+o)*17;[0].forEach(o=>{s.strokeStyle='#c8262a';s.lineWidth=3.2;s.beginPath();for(let x=-2;x<=130;x+=2)s.lineTo(x,yy(x,o));s.stroke();s.lineWidth=1.6;for(let x=0;x<128;x+=5){const y=yy(x,o),d=Math.cos(x/128*12.566+o)*1.6;s.beginPath();s.moveTo(x-d*2-1,y-5);s.lineTo(x+d*2+1,y+5);s.stroke()}});
  const st=new T3.CanvasTexture(c2);st.encoding=T3.sRGBEncoding;st.wrapS=T3.RepeatWrapping;const bm=V.ball.material=V.ball.material.clone();bm.map=st;bm.emissiveMap=st;bm.needsUpdate=true;V.ball.children.forEach(o=>{if(o.isMesh)o.visible=false})}}
const _fxc=new T3.Color();
function fxK(c){if(typeof c!=='string')c=c[Math.floor(Math.random()*c.length)];let k=FX.K[c];if(!k){_fxc.set(c);k=FX.K[c]=[_fxc.r,_fxc.g,_fxc.b]}return k}
/* one particle out of the pool, with plain defaults; the caller then sets what it needs on the arrays. When the pool is full the oldest slot in turn is taken over. */
function fxP(cell,x,y,z,life,size,col){let i=FX.cur,n=0;while(FX.lf[i]>0&&n<FXN){i=i+1===FXN?0:i+1;n++}FX.cur=i+1===FXN?0:i+1;const k=fxK(col);
 FX.cl[i]=cell;FX.px[i]=x;FX.py[i]=y;FX.pz[i]=z;FX.vx[i]=FX.vy[i]=FX.vz[i]=0;FX.lf[i]=FX.mx[i]=life;FX.gr[i]=0;FX.dg[i]=0;FX.s0[i]=FX.s1[i]=size;FX.as[i]=1;FX.rt[i]=0;FX.sn[i]=0;FX.md[i]=0;FX.ad[i]=0;FX.cr[i]=k[0];FX.cg[i]=k[1];FX.cb[i]=k[2];FX.al[i]=1;FX.fo[i]=1.6;FX.fl[i]=0;FX.ph[i]=Math.random()*6.28;return i}
const fxR=()=>Math.random()-.5;
/* fl bits: 1 bounces on the floor, 2 flutters like paper, 4 pops in, 8 sways as it falls */
function fxStep(V,dt){const F=FX,T=V.t;let k=0;const P=F.aP.array,A=F.aA.array,Bc=F.aB.array,C=F.aC.array;
 for(let pass=0;pass<2;pass++)for(let i=0;i<FXN;i++){if(F.lf[i]<=0)continue;const dec=F.md[i]>0;if(dec!==(pass===0))continue;
  if(pass===0||!dec){F.lf[i]-=dt;if(F.lf[i]<=0)continue;if(!dec){F.vy[i]-=F.gr[i]*dt;if(F.dg[i]){const f=Math.max(0,1-F.dg[i]*dt);F.vx[i]*=f;F.vy[i]*=f;F.vz[i]*=f}F.px[i]+=F.vx[i]*dt;F.py[i]+=F.vy[i]*dt;F.pz[i]+=F.vz[i]*dt;if((F.fl[i]&1)&&F.py[i]<.04&&F.vy[i]<0){F.py[i]=.04;F.vy[i]*=-.4;F.vx[i]*=.6;F.vz[i]*=.6;F.sn[i]*=.6}F.rt[i]+=F.sn[i]*dt}}
  const a=F.lf[i]/F.mx[i],u=1-a,fl=F.fl[i];let s=F.s0[i]+(F.s1[i]-F.s0[i])*u,sx=s;if(fl&4){const e=(F.mx[i]-F.lf[i])/.16;s*=e<.6?e/.6*1.25:e<1?1.25-(e-.6)/.4*.25:1;sx=s}if(fl&2)sx=s*Math.cos(F.ph[i]+T*9);
  const j=k*3,q=k*4;P[j]=F.px[i]+((fl&8)?Math.sin(F.ph[i]+T*2.4)*.12:0);P[j+1]=F.py[i];P[j+2]=F.pz[i];A[q]=sx;A[q+1]=s*F.as[i];A[q+2]=F.rt[i];A[q+3]=F.cl[i];Bc[q]=F.cr[i];Bc[q+1]=F.cg[i];Bc[q+2]=F.cb[i];Bc[q+3]=F.al[i]*Math.min(1,a*F.fo[i]);C[k*2]=F.md[i];C[k*2+1]=F.ad[i];k++}
 F.n=k;F.geo.instanceCount=k;F.mesh.visible=k>0;if(k){F.aP.updateRange.count=k*3;F.aA.updateRange.count=k*4;F.aB.updateRange.count=k*4;F.aC.updateRange.count=k*2;F.aP.needsUpdate=F.aA.needsUpdate=F.aB.needsUpdate=F.aC.needsUpdate=true}}
/* ---- the two old doors into the particles, same arguments, new pool ---- */
View.prototype.burst=function(x,y,z,n,col,sp,life,size,grav){fxInit(this);const ev=FX.ev;
 /* these three moments are drawn new below (fxEvent); the old dots for them are not also thrown */if((ev==='bunt'&&y>.1)||ev==='catch'||ev==='pickup'||ev==='flyout')return;
 const g=grav===undefined?4:grav,paper=FX.paper||(ev==='hr'&&Array.isArray(col)&&col.length>3),puff=!paper&&g===0&&(y<.2||size>=.3);
 for(let k=0;k<n;k++){const l=life*(.6+Math.random()*.6),s=size*(.6+Math.random()*.8),i=fxP(paper?6:puff?1:0,x,y,z,l,paper?s*.42:puff?s*.6:s,col);FX.vx[i]=fxR()*sp;FX.vy[i]=Math.random()*sp*.9;FX.vz[i]=fxR()*sp;FX.gr[i]=g;FX.fl[i]=1;
  if(paper){/* paper, not light: it tumbles and comes down slowly */FX.fl[i]=3;FX.as[i]=.6;FX.gr[i]=Math.min(g,2.6);FX.dg[i]=1.3;FX.rt[i]=Math.random()*6.28;FX.sn[i]=fxR()*7;FX.mx[i]=FX.lf[i]=l*1.5}
  else if(puff){FX.s1[i]=s*1.5;FX.al[i]=.8;FX.dg[i]=1.6;FX.rt[i]=Math.random()*6.28;FX.sn[i]=fxR()*2}
  else if(g===0){FX.s1[i]=s*2.2;FX.al[i]=.9}else FX.ad[i]=1}};
View.prototype.bit=function(x,y,z,n,k,sp,life,size,grav){fxInit(this);const arr=Array.isArray(k);for(let j=0;j<n;j++){const c=FX.shp[arr?k[Math.floor(Math.random()*k.length)]:k];if(c===undefined)continue;const i=fxP(c,x,y,z,life*(.7+Math.random()*.5),size*(.7+Math.random()*.6),'#ffffff');FX.vx[i]=fxR()*sp;FX.vy[i]=(.3+Math.random()*.9)*sp;FX.vz[i]=fxR()*sp;FX.gr[i]=grav===undefined?6:grav;FX.sn[i]=fxR()*12;FX.rt[i]=Math.random()*6.28;FX.fl[i]=5;FX.fo[i]=3}};
/* ---- small makers ---- */
const fxFloor=V=>V.ar&&V.ar.id==='sidelot'?['#b89868','#8a7050']:V.ar&&V.ar.id==='living'?['#e8dcc8','#d0c0a8']:['#d8d8d8','#b8b8b8'];
function fxDust(V,x,z,n,sp,size){const c=fxFloor(V);for(let k=0;k<n;k++){const i=fxP(1,x+fxR()*.2,.06+Math.random()*.05,z+fxR()*.2,.35+Math.random()*.3,size*.5,c);FX.vx[i]=fxR()*sp;FX.vy[i]=Math.random()*sp*.45;FX.vz[i]=fxR()*sp;FX.dg[i]=3;FX.s1[i]=size*1.5;FX.al[i]=.75;FX.rt[i]=Math.random()*6.28;FX.sn[i]=fxR()*2}}
/* a ring that opens: in the air facing the camera (mode 0) or flat on the floor (mode 1) */
function fxRing(x,y,z,a,b,life,col,mode,al){const i=fxP(4,x,y,z,life,a,col);FX.s1[i]=b;FX.md[i]=mode||0;FX.al[i]=al||.8;FX.fo[i]=1.2;return i}
function fxSparks(x,y,z,n,col,sp,size,life,add){for(let k=0;k<n;k++){const a=k/n*6.283+Math.random()*.4,i=fxP(3,x+Math.cos(a)*.04,y+Math.sin(a)*.04,z,life*(.8+Math.random()*.4),size,col);FX.vx[i]=Math.cos(a)*sp;FX.vy[i]=Math.sin(a)*sp;FX.vz[i]=fxR()*sp*.3;FX.dg[i]=5;FX.s1[i]=size*.3;FX.ad[i]=add?1:0;FX.rt[i]=a}}
function fxStars(x,y,z,n,col,sp,size,life,grav){for(let k=0;k<n;k++){const i=fxP(2,x,y,z,life*(.8+Math.random()*.4),size*(.8+Math.random()*.4),col);FX.vx[i]=fxR()*sp;FX.vy[i]=(.4+Math.random()*.7)*sp;FX.vz[i]=fxR()*sp;FX.gr[i]=grav===undefined?5:grav;FX.sn[i]=fxR()*9;FX.rt[i]=Math.random()*6.28;FX.fl[i]=5;FX.fo[i]=3}}
/* a mark that stays on the floor a while and fades: a slide's scuff, where a ball came down */
function fxDecal(cell,x,z,sx,sy,rot,col,al,life){const i=fxP(cell,x,.024+Math.random()*.006,z,life,sx,col);FX.md[i]=1;FX.as[i]=sy/sx;FX.rt[i]=rot;FX.al[i]=al;FX.fo[i]=4;return i}
/* a mark on the wall or ceiling the ball hit: a crack and a pale ball print, gone in a few seconds. Returns false if it hit nothing flat. */
function fxImpact(V,B,big){const A=V.G.arena,r=A.hr==='fence'?.22:.1;let m=0,x=B.x,y=B.y,z=B.z;if(y>A.ceil-.25){m=1;y=A.ceil-r}else if(z<-A.depth+.3){if(A.hr==='fence'&&y>A.fenceH)return false;m=2;z=-A.depth+r}else if(Math.abs(x)>A.hw-.3){m=3;x=(x>0?1:-1)*(A.hw-r)}else if(z>A.back-.3){m=2;z=A.back-r}else return false;
 const s=big?.75:.42,rt=Math.random()*6.28;let i=fxP(16,x,y,z,big?11:6,s*.7,'#fff4d8');FX.md[i]=m;FX.al[i]=.4;FX.fo[i]=4;i=fxP(15,x,y,z,big?11:6,s,'#2a2420');FX.md[i]=m;FX.al[i]=.6;FX.fo[i]=4;FX.rt[i]=rt;FX.fl[i]=4;return true}
/* ---- comic marks over heads ---- */
const FXH={x:0,y:0,z:0,s:1};
function fxModel(V,ch){if(!ch||!ch.id)return null;const a=V.models['0:'+ch.id],b=V.models['1:'+ch.id];return a&&a.root.visible?a:b&&b.root.visible?b:null}
function fxHead(V,ch){const m=fxModel(V,ch);if(!m||!m.J||!m.J.head)return null;const e=m.J.head.matrixWorld.elements;if(!(e[13]>.05))return null;FXH.x=e[12];FXH.y=e[13];FXH.z=e[14];FXH.s=m.s||1;return FXH}
/* how: 'pop' sits beside the head and floats up, 'fly' is thrown off it (sweat), 'rise' goes up and thins (steam), 'hang' stays over it (gloom) */
function fxMark(V,ch,cell,n,how,col){const h=fxHead(V,ch);if(!h)return;const s=Math.min(1.25,Math.max(.8,h.s));for(let k=0;k<n;k++){const sd=k%2?-1:1,i=fxP(cell,h.x+sd*(.2+k*.05)*s,h.y+(.3+k*.06)*s,h.z,how==='fly'?.55:1.1+k*.12,(how==='fly'?.12:.2)*s,col||'#ffffff');FX.fl[i]=4;FX.fo[i]=3;
  if(how==='fly'){FX.vx[i]=sd*(.7+Math.random()*.5);FX.vy[i]=1.1+Math.random()*.6;FX.gr[i]=5;FX.rt[i]=-sd*.6}else if(how==='rise'){FX.px[i]=h.x+(k-(n-1)/2)*.16*s;FX.vy[i]=.45;FX.s1[i]=.3*s;FX.fl[i]=12;FX.al[i]=.85}else if(how==='hang'){FX.px[i]=h.x+(k-(n-1)/2)*.2*s;FX.py[i]=h.y+.42*s;FX.vy[i]=-.08}else{FX.vy[i]=.22;FX.rt[i]=sd*-.2}}}
/* ---- what each thing that happens looks like ---- */
function fxEvent(V,e){const G=V.G,B=G.ball,k=e.e;
 if(k==='bunt'){const bp=V.batPos||BOX;
  if(e.whiff){/* nothing but air: two curls where the bat went */for(let j=0;j<2;j++){const i=fxP(23,bp.x-.25+j*.2,.85+j*.14,bp.z-.3,.32,.16,'#e8f0ff');FX.s1[i]=.3;FX.sn[i]=11;FX.al[i]=.6;FX.vx[i]=-.6}return}
  const q=e.q||0,x=B.x,y=B.y,z=B.z,hot=e.sup?['#ff7a2a','#ffd23a']:null,c=hot||(e.perfect?'#ffffff':q>.65?'#fff0c0':q>.4?'#ffd890':'#d8b890');
  if(e.type==='soft'){/* SOFT: a pat. A little cotton puff and one small ring, and it is over */for(let j=0;j<5;j++){const a=j*1.257+Math.random(),i=fxP(1,x,y,z,.34+Math.random()*.14,.09,hot||'#ffffff');FX.vx[i]=Math.cos(a)*1.1;FX.vy[i]=Math.sin(a)*.9+.2;FX.vz[i]=-Math.random()*.4;FX.dg[i]=4;FX.s1[i]=.24;FX.al[i]=.9;FX.rt[i]=Math.random()*6.28}fxRing(x,y,z,.07,.26+q*.1,.22,c,0,.7)}
  else if(e.type==='power'){/* POWER: a crack. Spikes fly out from where they met, stars after them, one hard ring */fxSparks(x,y,z,8+Math.round(q*6),c,3+q*3.5,.13+q*.05,.2,!!hot);fxStars(x,y,z,e.perfect?6:1+Math.round(q*3),hot||'#ffd23a',2.4,.11,.75);fxRing(x,y,z,.1,.5+q*.25,.2,'#ffffff',0,.85)}
  else{/* DRAG: pulled along. Dashes on the floor the way it went, and a low puff */const vx=B.vx||0,vz=B.vz||-1,d=Math.hypot(vx,vz)||1,ux=vx/d,uz=vz/d,rt=Math.atan2(-uz,ux);for(let j=0;j<3;j++){const i=fxP(5,x+ux*(.2+j*.42)+fxR()*.1,.04,z+uz*(.2+j*.42),.4+j*.07,.4,hot||'#ffffff');FX.md[i]=1;FX.as[i]=.5;FX.rt[i]=rt;FX.s1[i]=.75;FX.al[i]=.95}
   for(let j=0;j<3;j++){const i=fxP(1,x,y,z,.34,.08,hot||'#fff6e0');FX.vx[i]=ux*1.5+fxR()*.8;FX.vy[i]=fxR()*.5;FX.vz[i]=uz*1.5;FX.dg[i]=4;FX.s1[i]=.2;FX.al[i]=.9}fxRing(x,y,z,.07,.3,.2,c,0,.7)}
  if(e.perfect){/* dead on: six little glints round it */for(let j=0;j<6;j++){const a=j*1.047+.3,i=fxP(26,x+Math.cos(a)*.16,y+Math.sin(a)*.16,z,.42,.1,'#ffffff');FX.vx[i]=Math.cos(a)*1.1;FX.vy[i]=Math.sin(a)*1.1;FX.dg[i]=4;FX.s1[i]=.02;FX.sn[i]=3}}}
 else if(k==='catch'||k==='pickup'||k==='flyout'){/* GLOVE POP: a ring that snaps open and five ticks round it; a ball picked off the floor only lifts a little dust */
  if(k==='pickup'){if(B.y<.3)fxDust(V,B.x,B.z,2,.8,.16);return}fxRing(B.x,B.y,B.z,.06,k==='flyout'?.42:.3,.17,'#fff6d0',0,.9);fxSparks(B.x,B.y,B.z,5,'#fff6d0',2.2,.1,.15,false);if(k==='flyout'){fxStars(B.x,B.y,B.z,3,'#ffd23a',1.6,.1,.6);fxMark(V,e.ch,12,1,'hang')}}
 else if(k==='tagman'){/* TAG: a spark between glove and runner, and the runner knows */const h=fxHead(V,e.ch),x=h?h.x:B.x,y=h?h.y-.4*h.s:B.y,z=h?h.z:B.z;fxSparks(x,y,z,7,'#ffe23a',2.6,.12,.2,true);fxStars(x,y,z,2,'#ffd23a',1.8,.1,.6);fxMark(V,e.ch,10,1,'pop')}
 else if(k==='tagbase'||k==='safe'){/* chalk off the bag (tape dust in the basement, carpet fluff in the living room) */if(e.b>0&&e.b<5){const p=bpos(e.b);fxDust(V,p.x,p.z,k==='safe'?2:3,1,.2);if(k==='tagbase')fxRing(p.x,.035,p.z,.3,.85,.3,'#ffffff',1,.6)}}
 else if(k==='close'){fxMark(V,e.ch,e.safe?26:12,e.safe?2:1,e.safe?'pop':'hang')}
 else if(k==='land'){/* where it came down: a mark on the floor that stays a few seconds */const sl=V.ar.id==='sidelot';fxDecal(16,B.x,B.z,.26,.26,0,sl?'#5a4630':'#201c18',sl?.4:.22,5)}
 else if(k==='foul'){/* FOUL: an X on the floor where it went foul, held for two seconds */const A=G.arena,x=Math.max(-A.hw+.4,Math.min(A.hw-.4,B.x)),z=Math.max(-A.depth+.4,Math.min(A.back-.4,B.z));let i=fxDecal(17,x,z,.55,.55,0,'#ff5a4a',.9,2.1);FX.fl[i]=4;FX.py[i]=.04;fxRing(x,.036,z,.3,.8,.5,'#ff8a7a',1,.6)}
 else if(k==='clank'||k==='ceiling'){if(fxImpact(V,B,false))fxSparks(B.x,B.y,B.z,5,'#ffffff',1.8,.09,.18,false)}
 else if(k==='grd'){fxImpact(V,B,false);fxStars(B.x,B.y,B.z,3,'#ffd23a',2,.12,.7)}
 else if(k==='hr'){/* HOME RUN: the wall keeps the mark, and the room answers in its own way for a few seconds (fxFrame). No lights. */fxImpact(V,B,true);V.fxHr={t:V.t,x:B.x,y:Math.max(.6,B.y),z:B.z,col:e.ch.col};fxMark(V,G.pitcher(),12,3,'hang');fxMark(V,e.ch,20,2,'pop',e.ch.col)}
 else if(k==='score'){fxStars(0,.25,0,4,'#ffd23a',1.5,.12,.8,2);fxRing(0,.035,0,.2,1,.45,'#ffd23a',1,.6)}
 else if(k==='super'){/* SUPER ARMED: arrows climb round the hitter in their colour and a ring opens on the floor. It rises; it does not flash. */const bp=V.batPos||BOX,c=e.ch.col;for(let j=0;j<12;j++){const a=j*.5236,i=fxP(18,bp.x+Math.cos(a)*.42,.1+(j%3)*.22,bp.z+Math.sin(a)*.42,.8+(j%3)*.1,.15,j%3===1?'#ffffff':c);FX.vy[i]=1.5+(j%2)*.5;FX.dg[i]=1.2;FX.s1[i]=.07;FX.al[i]=.85;FX.fo[i]=2.5}fxRing(bp.x,.036,bp.z,.35,2.3,.6,c,1,.8);fxRing(bp.x,.037,bp.z,.2,1.5,.75,'#ffd23a',1,.7)}
 else if(k==='hbp'){fxMark(V,e.ch,13,1,'pop');fxMark(V,e.ch,2,3,'fly','#ffd23a')}
 else if(k==='k'){/* struck out: the vein and the steam */fxMark(V,e.ch,8,1,'pop');fxMark(V,e.ch,9,2,'rise');fxMark(V,e.p,26,1,'pop','#ffe890')}
 else if(k==='strike'){if(e.how!=='foul'&&e.strikes<2)fxMark(V,G.batter,7,1,'fly')}
 else if(k==='ball'){fxMark(V,G.pitcher(),7,e.balls>1?2:1,'fly')}
 else if(k==='walk'){fxMark(V,G.pitcher(),9,2,'rise');fxMark(V,e.ch,20,1,'pop',e.ch.col)}
 else if(k==='muff'||k==='bobble'){fxMark(V,e.f,7,3,'fly');fxMark(V,e.f,10,1,'pop')}
 else if(k==='deflect'){fxMark(V,e.f,10,1,'pop')}
 else if(k==='out'){if(e.how!=='k'&&e.how!=='fly')fxMark(V,e.ch,7,2,'fly')}
 else if(k==='tired'){fxMark(V,e.ch,7,3,'fly');fxMark(V,e.ch,9,1,'rise')}
 else if(k==='fireout'){fxMark(V,e.ch,9,2,'rise')}
 else if(k==='hold'){fxMark(V,e.ch,10,1,'pop')}
 else if(k==='wild'){fxMark(V,G.pitcher(),10,1,'pop');fxMark(V,G.pitcher(),7,2,'fly')}
 else if(k==='recount'||k==='coach'){fxMark(V,e.ch||G.batter,11,1,'pop')}
 else if(k==='pchange'){for(let j=0;j<6;j++){const i=fxP(26,MOUND.x+fxR()*.9,.3+Math.random()*1.2,MOUND.z+fxR()*.6,.7+Math.random()*.4,.12,j%2?'#ffffff':e.ch.col);FX.vy[i]=.4;FX.s1[i]=.02;FX.sn[i]=2;FX.fl[i]=4}}
 else if(k==='newpa'){/* WALK-UP: a few glints in their colour come along behind them for a second and a half (fxFrame) */V.fxWalk={ch:e.ch,t:V.t,n:0}}}
const _fxOn=View.prototype.on;View.prototype.on=function(e){fxInit(this);FX.ev=e.e;try{_fxOn.call(this,e)}finally{FX.ev=''}fxEvent(this,e)};
/* THE TRAIL, one per pitch. heat: a tight comet that throws sparks. float: bubbles that hang and open. hook: curls that turn. sink: dashes that fall away. screw: a corkscrew. change: a dotted line that lingers. signature: diamonds and glints.
   It is drawn in the hitter's-eye colour, and it only shows its kind where the colour is allowed to show: while the eye is open, or when nobody human is hitting. After the eye closes on a human hitter every pitch leaves the same plain cream trail, so the trail gives away nothing the eye did not.
   Every piece is laid where the ball WAS, smaller than the ball's own disc, and drawn under the disc: it cannot cover the ball. */
const FXTS={heat:.15,float:.42,hook:.2,sink:.2,screw:.11,change:.3,sig:.19};
function fxTrailOne(V,ty,x,y,z,col,hr){let i;
 if(ty==='heat'){i=fxP(0,x,y,z,.22,.15,col);FX.s1[i]=.02;FX.al[i]=.95;if(Math.random()<.3){i=fxP(3,x,y,z,.22,.07,col);FX.vx[i]=fxR()*1.6;FX.vy[i]=fxR()*1.6;FX.s1[i]=.01;FX.ad[i]=1}}
 else if(ty==='float'){i=fxP(4,x,y,z,.6,.05,col);FX.s1[i]=.2;FX.vy[i]=.22;FX.al[i]=.65;FX.fo[i]=1.2}
 else if(ty==='hook'){i=fxP(23,x,y,z,.34,.12,col);FX.s1[i]=.05;FX.sn[i]=12;FX.rt[i]=FX.tph;FX.al[i]=.8}
 else if(ty==='sink'){i=fxP(5,x,y,z,.32,.2,col);FX.as[i]=.5;FX.rt[i]=1.5708;FX.gr[i]=4;FX.s1[i]=.06;FX.al[i]=.8}
 else if(ty==='screw'){FX.tph+=.85;i=fxP(0,x+Math.cos(FX.tph)*.07,y+Math.sin(FX.tph)*.07,z,.34,.085,col);FX.s1[i]=.02;FX.al[i]=.9}
 else if(ty==='change'){i=fxP(0,x,y,z,.55,.1,col);FX.s1[i]=.04;FX.al[i]=1;FX.fo[i]=1.1}
 else if(ty==='sig'){FX.tph+=1;i=fxP((FX.tph|0)%2?24:26,x+fxR()*.05,y+fxR()*.05,z,.38,.1,col);FX.s1[i]=.02;FX.sn[i]=5;FX.al[i]=.85}
 else{i=fxP(0,x,y,z,hr?.3:.15,hr?.16:.11,col);FX.s1[i]=.02;FX.al[i]=hr?.7:.55;if(hr&&Math.random()<.22){/* a ball on its way out leaves gold stars */i=fxP(2,x,y,z,.7,.13,'#ffd23a');FX.vx[i]=fxR()*.6;FX.vy[i]=.4;FX.gr[i]=1.5;FX.sn[i]=fxR()*6;FX.fl[i]=4;FX.fo[i]=3}}}
/* how the seams turn, by pitch: [spin about x, tilt of the seams, spin about y]. Slow enough to see which way it is turning (the old spin was ten turns a second: a smear). */
const FXSP={heat:[15,0,0],float:[1.2,0,0],hook:[-12,.7,0],sink:[-9,0,0],screw:[-12,-.7,0],change:[7,0,0],sig:[0,.3,13]};
function fxFrame(V,dt,G){const t=V.t;FX.paper=!!(G&&G.phase==='final');if(!G){FX.tl=0;return}
 const bp=V.ball.position,ph=G.phase,B=G.ball,live=ph==='live',A=G.arena;
 /* seams */if(ph==='flight'&&V.sq<=.01&&V.ball.visible){const k=FXSP[G.ptype]||FXSP.heat;FX.sa+=dt;V.ball.rotation.set(k[0]*FX.sa,k[2]*FX.sa,k[1]+(G.ptype==='float'?Math.sin(t*5)*.3:0))}
 /* trail */{const fast=V.ball.visible&&(ph==='flight'||(live&&(B.st==='loose'||B.st==='thrown')));if(!fast||dt<=0){if(dt>0)FX.tl=0}else{if(!FX.tl){FX.tl=1;FX.td=0;FX.tx=bp.x;FX.ty=bp.y;FX.tz=bp.z}
   const dx=bp.x-FX.tx,dy=bp.y-FX.ty,dz=bp.z-FX.tz,d=Math.hypot(dx,dy,dz);if(d>2.5||(live&&d/dt<2.5)){FX.td=0}else if(d>0){const typed=ph==='flight'&&(!G.off.human||!!V.eyeOn),ty=typed?G.ptype:'',fl=V.flame||(ph==='flight'&&!!G.fire[G.pitcher().id]),hr=V.mode==='hrball',col=typed?(EYECOL[ty]||'#ffffff'):fl?'#ff6a2a':'#ffd890',sp=FXTS[ty]||(hr?.3:.17);
    let n=0;const d0=FX.td;FX.td+=d;while(FX.td>=sp&&n<6){FX.td-=sp;n++;const f=Math.max(0,Math.min(.92,(n*sp-d0)/d));fxTrailOne(V,ty,FX.tx+dx*f,FX.ty+dy*f,FX.tz+dz*f,col,hr)}if(n===6)FX.td=0}FX.tx=bp.x;FX.ty=bp.y;FX.tz=bp.z}}
 /* slides and dives: a scuff that stays on the floor, and dust dragged along while it lasts */
 {const sl=A.id==='sidelot',lv=A.id==='living',sc=sl?'#e8dcc0':lv?'#3a2c22':'#f4f0e4',sa=sl?.5:lv?.2:.42;
  for(const key in V.models){const m=V.models[key];if(!m.root.visible){m._fxX=undefined;continue}const x=m.root.position.x,z=m.root.position.z,dx=m._fxX===undefined?0:x-m._fxX,dz=m._fxX===undefined?0:z-m._fxZ,d=Math.hypot(dx,dz);m._fxX=x;m._fxZ=z;
   if(m.slT!==undefined&&m.slT!==m._fxS){const start=m._fxS===undefined||m.slT-m._fxS>.7;m._fxS=m.slT;if(d>.004&&d<.5){if(start)fxDecal(14,x+dx/d*.55,z+dz/d*.55,1.25,.36,Math.atan2(-dz,dx),sc,sa,7);if(dt>0&&Math.random()<.5)fxDust(V,x+dx/d*.3,z+dz/d*.3,1,.7,.24)}}}
  if(live&&G.fld)for(const f of G.fld){const m=V.models[(1-G.half)+':'+f.ch.id];if(!m)continue;const dv=f.anim==='dive'&&f.at<.6;if(dv&&!m._fxD){fxDust(V,f.x,f.z,4,1.6,.26)}else if(dv&&m._fxD===1&&f.at>.28){m._fxD=2;/* and lands */fxDust(V,m.root.position.x,m.root.position.z,6,2,.3);fxDecal(14,m.root.position.x,m.root.position.z,.9,.34,m.face?-m.face+1.5708:0,sc,sa*.8,6);continue}if(!dv)m._fxD=0;else if(!m._fxD)m._fxD=1}}
 /* HOME RUN, per room, calm. basement: paper streamers come down off the pipes. side lot: leaves and dandelion fluff go by on the wind. living room: popcorn off the couch and a feather or two. */
 if(V.fxHr){const H=V.fxHr,a=t-H.t;if(a>2.8||a<0)V.fxHr=null;else if(dt>0){FX.acc+=dt*(26-a*7);while(FX.acc>=1){FX.acc-=1;const id=A.id,top=Math.min(A.ceil-.15,H.y+1.6);let i;
    if(id==='sidelot'){const lf=Math.random()<.65;i=fxP(lf?21:22,H.x-2.4+fxR()*2,H.y+.2+Math.random()*1.6,H.z+.4+Math.random()*2,2.4,lf?.16:.12,lf?['#7aa050','#c8a040','#d87830','#9ab848']:'#ffffff');FX.vx[i]=1.6+Math.random();FX.vy[i]=fxR()*.5;FX.gr[i]=lf?.7:.1;FX.sn[i]=lf?fxR()*5:.8;FX.fl[i]=lf?10:8;FX.fo[i]=3}
    else if(id==='living'){const pc=Math.random()<.6;i=fxP(pc?25:22,H.x+fxR()*2.6,top-.2,H.z+.5+Math.random()*1.6,pc?1.8:2.6,pc?.11:.13,'#ffffff');FX.vx[i]=fxR()*.8;if(pc){FX.vy[i]=1.2+Math.random();FX.gr[i]=6;FX.sn[i]=fxR()*8;FX.fl[i]=1}else{FX.gr[i]=.35;FX.dg[i]=1;FX.sn[i]=1;FX.fl[i]=8}FX.fo[i]=3}
    else{i=fxP(6,H.x+fxR()*3.2,top,H.z+.4+Math.random()*1.8,2.6,.17,[H.col,'#ffd23a','#ffffff','#ff8a7a']);FX.as[i]=2.6;FX.vx[i]=fxR()*.4;FX.gr[i]=1.1;FX.dg[i]=1.6;FX.rt[i]=fxR()*.5;FX.sn[i]=fxR()*1.5;FX.fl[i]=10;FX.fo[i]=3}}}}
 /* walk-up */if(V.fxWalk){const W=V.fxWalk,a=t-W.t;if(a>1.6||a<0||ph==='live')V.fxWalk=null;else if(a>W.n*.11){W.n++;const m=fxModel(V,W.ch);if(m){const s=m.s||1,i=fxP(W.n%3?26:24,m.root.position.x+fxR()*.5*s,(.15+Math.random()*.7)*s,m.root.position.z+fxR()*.5*s,.6,.085,W.n%2?W.ch.col:'#ffffff');FX.vy[i]=.5;FX.s1[i]=.01;FX.sn[i]=3;FX.fl[i]=4}}}
 /* THE FINAL: paper comes down over the mound for as long as the picture holds, in the winner's colour */
 if(ph==='final'&&dt>0&&FX.n<260){FX.acc+=dt*15;const w=G.winner,wc=w>=0&&G.t[w]?G.t[w].col:'#ffffff';while(FX.acc>=1){FX.acc-=1;const i=fxP(6,fxR()*6.5,Math.min(A.ceil-.1,3.3),MOUND.z+1+fxR()*5,3.6,.11+Math.random()*.05,[wc,wc,'#ffd23a','#ffffff','#ff7ad8','#3ad8ff']);FX.as[i]=.6;FX.vx[i]=fxR()*.5;FX.vy[i]=-.4;FX.gr[i]=.9;FX.dg[i]=1.8;FX.rt[i]=Math.random()*6.28;FX.sn[i]=fxR()*6;FX.fl[i]=11;FX.fo[i]=4}}}
/* stepped once a frame just before the picture is drawn: camera() is the last thing update() does before render */
const _fxCam=View.prototype.camera;View.prototype.camera=function(dt,G){fxInit(this);fxFrame(this,dt,G);fxStep(this,dt);return _fxCam.call(this,dt,G)};
