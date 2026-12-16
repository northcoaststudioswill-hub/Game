'use strict';
/* =====================================================================
   LBA arenas: THE BASEMENT, THE SIDE LOT, THE LIVING ROOM.
   All three are built here from boxes and painted canvases, new for this
   game. Sizes come from ARENAS in core.js so what you see is what the
   ball hits. The dressing (what is on the shelves, what is past the
   fence) is ours; the names on it are from the two games.
   ===================================================================== */
function cvs(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
function ctex(w,h,fn,rx,ry){const t=tex(cvs(w,h,fn));if(rx){t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(rx,ry||rx)}return t}
function tmat(t,o){o=o||{};const m=o.basic?new T3.MeshBasicMaterial({map:t}):new T3.MeshLambertMaterial({map:t});if(o.tr){m.transparent=true;m.depthWrite=false}if(o.ds)m.side=T3.DoubleSide;if(o.e){m.emissive=new T3.Color(o.e);m.emissiveMap=t;m.emissiveIntensity=o.ei||1}return m}
function speck(g,w,h,n,cols,r){for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];const s=(r||2)*Math.random()+.5;g.fillRect(Math.random()*w,Math.random()*h,s,s)}}
/* a box from corner to corner */
function bx(p,x0,x1,y0,y1,z0,z1,m){return mk(gBox(),m,p,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0))}
/* a wall panel facing into the room. side: 'L' (x=-hw, faces +x) 'R' 'B' (back, faces +z) 'F' */
function wall(p,side,A,h,m,y0){const g=new T3.PlaneGeometry(side==='B'||side==='F'?A.hw*2:A.depth+A.back,h);const o=new T3.Mesh(g,m);y0=y0||0;
 if(side==='L'){o.position.set(-A.hw,y0+h/2,(A.back-A.depth)/2);o.rotation.y=Math.PI/2}else if(side==='R'){o.position.set(A.hw,y0+h/2,(A.back-A.depth)/2);o.rotation.y=-Math.PI/2}
 else if(side==='B'){o.position.set(0,y0+h/2,-A.depth)}else{o.position.set(0,y0+h/2,A.back);o.rotation.y=Math.PI}
 p.add(o);return o}
function glow(p,x,y,z,s,col,op){const sp=new T3.Sprite(new T3.SpriteMaterial({map:GLOWT(),color:col,transparent:true,opacity:op||.8,depthWrite:false,blending:T3.AdditiveBlending}));sp.position.set(x,y,z);sp.scale.setScalar(s);p.add(sp);return sp}
let _glow;function GLOWT(){return _glow||(_glow=ctex(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}))}
let _blob;function BLOBT(){return _blob||(_blob=ctex(64,64,(g)=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(0,0,0,.78)');r.addColorStop(.55,'rgba(0,0,0,.5)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}))}

/* the floor: one painted canvas for the whole room, so the lines are where the bases are */
function floorTex(A,S,base,marks){const W=Math.round(A.hw*2*S),H=Math.round((A.depth+A.back)*S);
 return tex(cvs(W,H,(g)=>{const X=x=>(x+A.hw)*S,Z=z=>(z+A.depth)*S;base(g,W,H,X,Z,S);marks(g,X,Z,S)}))}
function chalkLines(g,X,Z,S,col,lw,A,rough){
 g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';const ln=(x0,z0,x1,z1)=>{const n=rough?26:1;g.beginPath();g.moveTo(X(x0),Z(z0));for(let i=1;i<=n;i++){const t=i/n;g.lineTo(X(lerp(x0,x1,t))+(rough?(Math.random()-.5)*rough:0),Z(lerp(z0,z1,t))+(rough?(Math.random()-.5)*rough:0))}g.stroke()};
 ln(0,0,A.hw,-A.hw);ln(0,0,-A.hw,-A.hw);ln(BD,-BD,0,-2*BD);ln(0,-2*BD,-BD,-BD);
 /* the boxes at the plate, and the mark the pitcher stands on */
 [[-.95,-.3],[.3,.95]].forEach(b=>{ln(b[0],-.55,b[1],-.55);ln(b[1],-.55,b[1],.55);ln(b[1],.55,b[0],.55);ln(b[0],.55,b[0],-.55)});
 ln(-.3,MOUND.z,.3,MOUND.z)}

/* the scoreboard everybody can see: chalkboard, whiteboard or the TV */
function makeBoard(style){const c=document.createElement('canvas');c.width=512;c.height=256;const t=tex(c);
 return{c,t,style,draw(G){const g=c.getContext('2d'),st=style;g.fillStyle=st==='chalk'?'#22382e':st==='tv'?'#0c1430':'#f4f4ee';g.fillRect(0,0,512,256);
  if(st==='chalk'){g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<40;i++)g.fillRect(Math.random()*512,Math.random()*256,60,3)}
  if(st==='tv'){const gr=g.createLinearGradient(0,0,512,256);gr.addColorStop(0,'#1a2a6a');gr.addColorStop(1,'#0a1030');g.fillStyle=gr;g.fillRect(0,0,512,256);g.fillStyle='#ffd23a';g.fillRect(0,0,512,44)}
  const ink=st==='chalk'?'#f4f4e8':st==='tv'?'#ffffff':'#1a2a8a',f=(s,b)=>g.font=(b?'bold ':'')+s+'px '+(st==='tv'?'Arial':'"Comic Sans MS","Marker Felt",cursive');
  g.textBaseline='middle';g.fillStyle=st==='tv'?'#0c1430':ink;f(28,1);g.textAlign='left';g.fillText(st==='tv'?'LBA ON SIX':'L.B.A.',16,24);g.textAlign='right';
  if(G)g.fillText((G.half?'BOT ':'TOP ')+G.inning+'   OUTS '+Math.min(G.outs,3),496,24);
  g.fillStyle=ink;if(G){G.t.forEach((t,i)=>{const y=96+i*82;f(50,1);g.textAlign='left';g.fillStyle=st==='whiteboard'?(i?'#b8281e':'#1a2a8a'):ink;g.fillText(t.short.slice(0,10),20,y);g.textAlign='right';f(70,1);g.fillText(''+t.runs,492,y);
   if(G.half===i){g.beginPath();g.arc(8,y,5,0,6.3);g.fill()}});g.strokeStyle=ink;g.lineWidth=3;g.beginPath();g.moveTo(14,138);g.lineTo(498,138);g.stroke()}
  t.needsUpdate=true}}}

/* ---------- household bases ---------- */
function baseProp(p,i,kind){const b=bpos(i),g=grp(p,b.x,0,b.z);g.rotation.y=Math.PI/4;
 if(kind==='carpet'){const c=['#f4f0e0','#b03030','#3050a0','#3a8a4a'][i];if(i===0){mk(gBox(),'#c8a878',g,0,.008,0,.5,.016,.5);mk(gBox(),'#e8d8b8',g,0,.012,0,.4,.016,.4)}else{mk(gBox(),c,g,0,.012,0,.46,.024,.46);mk(gBox(),shade(c,.7),g,0,.006,0,.5,.012,.5)}}
 else if(kind==='yard'){if(i===0){mk(gBox(),'#6a4a30',g,0,.012,0,.62,.024,.42,0,Math.PI/4);mk(gBox(),'#8a6a48',g,0,.016,0,.5,.024,.3,0,Math.PI/4)}
  else if(i===1){mk(gCyl(1,1.15,20),'#f07020',g,0,.02,0,.2,.03,.2);mk(gCyl(1,1,20),'#ffb060',g,0,.036,0,.12,.006,.12)}
  else if(i===2){mk(gCyl(1,1.05,20),mat('#9aa0a8',{sh:50}),g,0,.03,0,.27,.05,.27);mk(gTor(.2,Math.PI),'#6a7078',g,0,.055,0,.07,.06,.07)}
  else{mk(gBox(),'#b89868',g,0,.012,0,.5,.022,.42);mk(gBox(),'#a08050',g,.1,.014,0,.012,.024,.42)}}
 else{const c=['','#c83838','#e8b830','#3878c8'][i];if(i===0){mk(gBox(),'#d8c8a8',g,0,.02,0,.46,.04,.46,0,0);mk(gCyl(1,1,20),'#c83020',g,0,.042,0,.15,.004,.15)}
  else{const m=mk(gBox(),c,g,0,.07,0,.44,.13,.44);m.geometry=GEO.pil||(GEO.pil=roundBox(1,1,1,.45));mk(gSph(),shade(c,.75),g,0,.13,0,.03,.012,.03)}}
 return g}

/* a string of lantern bulbs from a to b, sagging in the middle */
function lanternString(p,a,b,n,sag,bulbs){const pts=[];for(let i=0;i<=n;i++){const t=i/n;pts.push(new T3.Vector3(lerp(a[0],b[0],t),lerp(a[1],b[1],t)-Math.sin(t*Math.PI)*sag,lerp(a[2],b[2],t)))}
 p.add(new T3.Line(new T3.BufferGeometry().setFromPoints(pts),new T3.LineBasicMaterial({color:0x1a1a1a})));
 const cols=['#ffd27a','#ff9a4a','#ffe9a8','#ffb86a'];for(let i=1;i<n;i++){const v=pts[i],c=cols[i%4];mk(gSph(),mat(c,{e:c,ei:1}),p,v.x,v.y-.06,v.z,.045,.06,.045);mk(gCyl(1,1,6),'#2a2a2a',p,v.x,v.y-.01,v.z,.02,.03,.02);if(bulbs&&i%2)glow(p,v.x,v.y-.06,v.z,.5,c,.5)}}

/* the six sprouts, in their own order and colours (EMBER, PEB, DEW, ZIP, LEAF, LUCKY, from src/sprouts.js). They are the crowd. */
const SPROUTC=[['#f07830','#983818'],['#98a0b0','#4c5466'],['#48a0f0','#2050a8'],['#f0d020','#806008'],['#58c048','#286028'],['#f078c0','#902868']];
function sprouts(g,at,ry){return SPROUTC.map((q,i)=>{const p=at(i),sp=grp(g,p[0],p[1],p[2]);sp.userData={y:p[1],r:ry+(i%2?.25:-.2)};sp.rotation.y=sp.userData.r;
 /* thirty-seventh pass: the view bounces the group; the body inside it is the room's to move (crowdCtl), a third bigger, with arms and a card to hold up (ours) */
 const b=grp(sp);b.rotation.order='YXZ';b.scale.setScalar(1.3);
 mk(gSph(),q[0],b,0,.17,0,.13,.15,.12);mk(gSph(),q[1],b,0,.05,0,.09,.05,.09);[-1,1].forEach(e=>{mk(gSph(),'#fff',b,e*.045,.2,.105,.026);mk(gSph(),'#141018',b,e*.045,.2,.125,.013)});mk(gSph(),'#3a1418',b,0,.135,.118,.026,.014,.01);
 mk(gCyl(1,1,6),'#3a8a30',b,0,.33,0,.012,.08,.012);mk(gSph(),'#58c048',b,.035,.37,0,.05,.014,.03,0,0,.5);mk(gSph(),'#58c048',b,-.035,.37,0,.05,.014,.03,0,0,-.5);
 const arm=[-1,1].map(s=>{const a=grp(b,s*.11,.16,0);mk(gSph(),shade(q[0],.9),a,s*.06,0,0,.065,.024,.034);return a});
 const cv=cvs(64,80,()=>{}),card=new T3.Mesh(new T3.PlaneGeometry(.2,.25),new T3.MeshLambertMaterial({map:tex(cv),side:T3.DoubleSide}));card.position.set(0,.6,.02);card.visible=false;card.userData.cv=cv;b.add(card);
 Object.assign(sp.userData,{b,arm,card,st:[0,0,-.35,-.35,0]});return sp})}
/* ---- the wall behind the plate (ours, twentieth pass) ----
   Every walk-up is shot looking back this way, so each room gets something of its own there. They are flat and face into the room only:
   the camera behind the plate looks straight through them, so nothing here can get between you and the pitch. */
const PLACES=[['SUNKEEP','#ffbe3b'],['LANTERN TOWN','#35d8ae'],['CROOKED HOLLOW','#7ae86a'],['GUTTER LANES','#ff8a5c'],['THE PIER','#6aa8ff'],['GAS-N-GO','#ff6a5c']];
function backArt(g,w,h,x,y,z,fn){const m=new T3.Mesh(new T3.PlaneGeometry(w,h),tmat(ctex(1024,Math.round(1024*h/w),fn)));m.position.set(x,y,z);m.rotation.y=Math.PI;g.add(m);return m}
function pennants(c,x0,y0,w,h){PLACES.forEach((q,i)=>{const pw=w/PLACES.length,x=x0+i*pw;c.fillStyle=q[1];c.beginPath();c.moveTo(x+6,y0);c.lineTo(x+pw-6,y0);c.lineTo(x+pw/2,y0+h);c.closePath();c.fill();c.fillStyle='#14100e';c.font='900 '+Math.round(pw*.13)+'px Impact,Arial Black,sans-serif';c.textAlign='center';c.textBaseline='middle';q[0].split(' ').forEach((wd,k,a)=>c.fillText(wd,x+pw/2,y0+h*(.2+k*.16)-(a.length>1?0:-h*.06)))});c.strokeStyle='#e8e0d0';c.lineWidth=5;c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+w,y0);c.stroke()}
function words(c,t,x,y,px,col,font){c.fillStyle=col;c.font=(font||'900')+' '+px+'px Impact,Arial Black,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)}
const ARENA_BUILD={
/* ================= THE BASEMENT ================= */
basement(A){
 const g=new T3.Group(),ceil=new T3.Group();g.add(ceil);
 const floor=floorTex(A,80,(c,W,H,X,Z)=>{c.fillStyle='#958f88';c.fillRect(0,0,W,H);speck(c,W,H,9000,['#87817a','#a19b94','#8f8983','#aba59e'],3);
   /* thirty-seventh pass: a four square court and a hopscotch, painted in the far corners a long time ago (ours) */
   {const fs=(x,z,s,cols)=>{cols.forEach((k,i)=>{c.fillStyle=k;c.fillRect(X(x+(i%2)*s/2),Z(z+((i/2)|0)*s/2),s/2*80,s/2*80)});c.strokeStyle='rgba(250,246,230,.7)';c.lineWidth=6;c.strokeRect(X(x),Z(z),s*80,s*80);c.beginPath();c.moveTo(X(x+s/2),Z(z));c.lineTo(X(x+s/2),Z(z+s));c.moveTo(X(x),Z(z+s/2));c.lineTo(X(x+s),Z(z+s/2));c.stroke()};
    fs(-A.hw+1.25,-A.depth+.6,2.6,['rgba(200,64,46,.45)','rgba(240,176,32,.45)','rgba(58,106,208,.45)','rgba(74,154,90,.45)']);
    c.strokeStyle='rgba(250,246,230,.6)';c.lineWidth=5;c.font='bold 40px "Comic Sans MS","Marker Felt",cursive';c.fillStyle='rgba(250,246,230,.6)';c.textAlign='center';c.textBaseline='middle';
    [[0,1],[0,1],[2,0],[0,1],[2,0],[0,1],[0,1]].reduce((n,q,i)=>{const zz=-A.depth+.6+i*.55,xs=q[0]===2?[A.hw-2.3,A.hw-1.75]:[A.hw-2.025];xs.forEach(x=>{c.strokeRect(X(x-.275),Z(zz),.55*80,.55*80);c.fillText(''+(++n),X(x),Z(zz+.275))});return n},0)}
   for(let i=0;i<9;i++){c.fillStyle='rgba(40,40,46,'+(.05+Math.random()*.1)+')';c.beginPath();c.ellipse(Math.random()*W,Math.random()*H,40+Math.random()*90,30+Math.random()*60,Math.random()*3,0,6.3);c.fill()}
   c.strokeStyle='rgba(30,30,34,.5)';c.lineWidth=1.5;for(let i=0;i<5;i++){let x=Math.random()*W,y=Math.random()*H;c.beginPath();c.moveTo(x,y);for(let k=0;k<14;k++){x+=(Math.random()-.5)*60;y+=Math.random()*46;c.lineTo(x,y)}c.stroke()}
   c.strokeStyle='rgba(50,50,56,.35)';c.lineWidth=3;for(let i=1;i<3;i++){c.beginPath();c.moveTo(0,H*i/3);c.lineTo(W,H*i/3);c.stroke()}
   /* the floor drain: Marcus says it is fine */
   c.fillStyle='#3a3a40';c.beginPath();c.arc(W*.78,H*.48,13,0,6.3);c.fill();c.strokeStyle='#5a5a60';c.lineWidth=2;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(W*.78-10,H*.48+i*4);c.lineTo(W*.78+10,H*.48+i*4);c.stroke()}},
  (c,X,Z,S)=>{chalkLines(c,X,Z,S,'rgba(244,244,236,.82)',5,A,2.4);c.fillStyle='rgba(244,244,236,.8)';c.font='bold 30px "Comic Sans MS","Marker Felt",cursive';c.textAlign='center';c.fillText('NO LEADING OFF',X(0),Z(1.5));
   c.save();c.translate(X(-3.6),Z(-7.4));c.rotate(-.5);c.fillText('FOUL = STRIKE',0,0);c.restore()});
 const fl=new T3.Mesh(new T3.PlaneGeometry(A.hw*2,A.depth+A.back),tmat(floor));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,(A.back-A.depth)/2);g.add(fl);
 const out=new T3.Mesh(new T3.PlaneGeometry(80,80),mat('#1c1a1a'));out.rotation.x=-Math.PI/2;out.position.y=-.03;g.add(out);
 /* cinder block walls */
 const blk=(rx,ry,paint)=>ctex(256,256,(c)=>{c.fillStyle=paint;c.fillRect(0,0,256,256);speck(c,256,256,1400,['rgba(0,0,0,.05)','rgba(255,255,255,.06)'],3);c.strokeStyle='rgba(60,60,60,.55)';c.lineWidth=3;
   for(let r=0;r<4;r++){c.beginPath();c.moveTo(0,r*64);c.lineTo(256,r*64);c.stroke();for(let k=0;k<2;k++){const x=k*128+(r%2?64:0);c.beginPath();c.moveTo(x,r*64);c.lineTo(x,r*64+64);c.stroke()}}},rx,ry);
 const H=A.ceil+.25,len=A.depth+A.back;
 /* thirty-seventh pass: the blocks painted a warm cream, not grey (ours) */wall(g,'L',A,H,tmat(blk(len/1.6,H/.8,'#d2c8ae')));wall(g,'R',A,H,tmat(blk(len/1.6,H/.8,'#d2c8ae')));wall(g,'F',A,H,tmat(blk(A.hw*2/1.6,H/.8,'#d2c8ae')));
 /* the home run wall: spray paint over the blocks */
 const hrw=tex(cvs(1024,256,(c)=>{c.fillStyle='#c4c8c0';c.fillRect(0,0,1024,256);speck(c,1024,256,3000,['rgba(0,0,0,.05)','rgba(255,255,255,.06)'],3);c.strokeStyle='rgba(60,60,60,.5)';c.lineWidth=2;
   for(let r=0;r<7;r++){c.beginPath();c.moveTo(0,r*38);c.lineTo(1024,r*38);c.stroke();for(let k=0;k<28;k++){const x=k*38+(r%2?19:0);c.beginPath();c.moveTo(x,r*38);c.lineTo(x,r*38+38);c.stroke()}}
   c.fillStyle='rgba(216,60,40,.16)';c.fillRect(0,0,1024,256);c.textAlign='center';c.textBaseline='middle';c.font='900 150px Impact,"Arial Black",sans-serif';c.lineWidth=14;c.strokeStyle='#1a1a22';c.strokeText('HOME RUN',512,120);c.fillStyle='#f4c020';c.fillText('HOME RUN',512,120);
   c.font='bold 30px "Comic Sans MS","Marker Felt",cursive';c.fillStyle='#1a1a22';c.fillText('ON THE FLY.   NO EXCEPTIONS.   L.B.A.',512,218);
   c.strokeStyle='#f4f4ec';c.lineWidth=5;for(let i=0;i<9;i++){c.beginPath();c.moveTo(60+i*13,196);c.lineTo(64+i*13,236);c.stroke()}}));
 wall(g,'B',A,H,tmat(hrw));
 /* dark grime where wall meets floor */
 const ao=ctex(8,64,(c)=>{const gr=c.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.42)');c.fillStyle=gr;c.fillRect(0,0,8,64)});
 ['L','R','B'].forEach(s=>{const w=wall(g,s,A,.8,tmat(ao,{tr:1}));w.position.add(new T3.Vector3(s==='L'?.01:s==='R'?-.01:0,0,s==='B'?.01:0))});
 /* the ceiling: joists, a duct, pipes, bare bulbs */
 const cp=new T3.Mesh(new T3.PlaneGeometry(A.hw*2,len),mat('#3a3028'));cp.rotation.x=Math.PI/2;cp.position.set(0,H,(A.back-A.depth)/2);ceil.add(cp);
 for(let z=A.back-.4;z>-A.depth;z-=.62)bx(ceil,-A.hw,A.hw,A.ceil,H,z-.03,z+.03,'#6a5238');
 bx(ceil,1.6,2.3,A.ceil-.28,A.ceil,-A.depth,A.back,mat('#a8b0b8',{sh:40}));
 mk(gCyl(1,1),mat('#b87840',{sh:60}),ceil,-1.3,A.ceil-.06,(A.back-A.depth)/2,.022,len,.022,1.5708);mk(gCyl(1,1),'#e8e8e4',ceil,-3.4,A.ceil-.09,(A.back-A.depth)/2,.05,len,.05,1.5708);
 mk(gCyl(1,1),mat('#b87840',{sh:60}),ceil,-2.9,A.ceil-.06,-9.9,.022,5,.022,0,0,1.5708);
 const bulbs=[[0,-1.2],[-.4,-5.6],[.6,-9.4]];bulbs.forEach((b,i)=>{mk(gCyl(1,1),'#1a1a1a',ceil,b[0],A.ceil-.12,b[1],.006,.26,.006);mk(gSph(),mat('#fff2c8',{e:'#ffe9a8',ei:1}),ceil,b[0],A.ceil-.3,b[1],.05,.065,.05);glow(ceil,b[0],A.ceil-.3,b[1],1.5,'#ffd890',.7)});
 /* hopper windows with daylight coming in */
 [-3.2,-7.6].forEach(z=>{bx(g,A.hw-.04,A.hw,1.75,2.25,z-.55,z+.55,mat('#cfe8ff',{e:'#bfe0ff',ei:1}));bx(g,A.hw-.06,A.hw-.03,1.72,2.28,z-.02,z+.02,'#e8e8e0');
  const sh=new T3.Mesh(new T3.PlaneGeometry(3.4,1.1),new T3.MeshBasicMaterial({color:0xbfdcff,transparent:true,opacity:.09,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending}));sh.position.set(A.hw-1.5,1.2,z);sh.rotation.set(Math.PI/2-.9,0,0);sh.rotation.order='YXZ';sh.rotation.set(0,0,.55);sh.rotation.x=Math.PI/2;g.add(sh)});
 /* water heater, with the sticker */
 const wh=grp(g,-4.85,0,-10.4);mk(gCyl(1,1,18),mat('#e4e4de',{sh:30}),wh,0,.78,0,.42,1.4,.42);mk(gCyl(1,1,18),'#9a9a96',wh,0,1.5,0,.43,.05,.43);mk(gCyl(1,1),mat('#b87840',{sh:60}),wh,.15,2.05,0,.025,1.1,.025);mk(gCyl(1,1),mat('#b87840',{sh:60}),wh,-.15,2.05,0,.025,1.1,.025);
 const stk=new T3.Mesh(new T3.PlaneGeometry(.5,.26),tmat(ctex(256,128,(c)=>{c.fillStyle='#e88020';c.fillRect(0,0,256,128);c.fillStyle='#fff';c.font='900 52px Impact,sans-serif';c.textAlign='center';c.fillText('ALL GAS,',128,56);c.fillText('BRO.',128,110)})));stk.position.set(.25,1.0,.36);stk.rotation.y=.6;wh.add(stk);
 bx(g,-5.4,-4.5,0,.12,-11.2,-9.6,'#6a6a6e');
 /* washer and dryer, a basket, the line */
 [-8.7,-7.72].forEach((z,i)=>{const w=grp(g,4.65,0,z);const m=mk(gBox(),mat('#f0f0ee',{sh:40}),w,0,.47,0,.74,.94,.92);mk(gCyl(1,1,18),mat(i?'#2a2a30':'#9ad0f0',{sh:80}),w,-.375,.5,0,.24,.02,.24,0,0,1.5708);mk(gTor(.1),'#c8c8cc',w,-.38,.5,0,.25,.25,.25,0,1.5708,0);bx(w,-.36,.37,.94,1.06,-.46,.46,'#d8d8d6')});
 mk(gBox(),'#e84a8a',g,4.6,1.14,-8.2,.18,.22,.1);mk(gCyl(.8,1,10),'#4a8ad0',g,3.5,.2,-9.6,.3,.4,.3);mk(gSph(),'#f4f0e8',g,3.5,.4,-9.6,.26,.12,.26);
 const line=[[RMX(A,5.3),2.0,-6.4],[2.6,2.05,RMZ(A,-10.9)]];g.add(new T3.Line(new T3.BufferGeometry().setFromPoints(line.map(p=>new T3.Vector3(...p))),new T3.LineBasicMaterial({color:0xe8e8e8})));
 ['#e88020','#30a898','#f4f4f4','#9070d0'].forEach((c,i)=>{const t=(i+1)/5,x=lerp(RMX(A,5.3),2.6,t),z=lerp(-6.4,RMZ(A,-10.9),t);const s=mk(gBox(),mat(c,{ds:1}),g,x,1.72,z,.5,.56,.02,0,.54);s.userData.keep=1;if(i!==2)mk(gBox(),mat(c,{ds:1}),g,x,1.86,z,.82,.2,.02,0,.54).userData.keep=1});
 /* the lally column */
 mk(gCyl(1,1,10),'#8a2a22',g,-2.32,H/2,-8.2,.075,H,.075);mk(gBox(),'#3a3a3a',g,-2.32,.02,-8.2,.24,.04,.24);
 /* workbench, pegboard, shelves, totes on the third base side */
 bx(g,-5.4,-4.75,.84,.9,-6.6,-3.8,'#a07848');[-6.5,-3.9].forEach(z=>{bx(g,-5.35,-5.27,0,.84,z-.04,z+.04,'#7a5a38');bx(g,-4.88,-4.8,0,.84,z-.04,z+.04,'#7a5a38')});
 const peg=tex(cvs(256,128,(c)=>{c.fillStyle='#c8a878';c.fillRect(0,0,256,128);c.fillStyle='rgba(60,40,20,.5)';for(let y=6;y<128;y+=10)for(let x=6;x<256;x+=10)c.fillRect(x,y,2,2);
   const tool=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};tool(20,20,10,70,'#c82828');tool(14,14,22,14,'#c8ccd4');tool(60,24,8,80,'#8a5a30');tool(52,18,24,10,'#6a6a70');tool(100,20,50,8,'#c8ccd4');tool(100,20,8,60,'#e8a020');tool(170,26,6,70,'#2a2a30');tool(196,22,40,40,'#30a898');tool(206,32,20,20,'#c8a878')}));
 const pg=new T3.Mesh(new T3.PlaneGeometry(2.6,1.1),tmat(peg));pg.position.set(-5.38,1.65,-5.2);pg.rotation.y=Math.PI/2;g.add(pg);
 mk(gBox(),'#c82828',g,-5.05,.98,-4.3,.3,.16,.5);mk(gCyl(1,1),'#e8e8e4',g,-5.0,.99,-5.6,.07,.18,.07);mk(gCyl(1,1),'#3a6ad0',g,-5.1,.98,-5.9,.07,.16,.07);
 for(let i=0;i<3;i++){bx(g,-5.4,-4.9,.5+i*.62,.54+i*.62,-3.2,-.8,'#8a6a44')}[-3.15,-.85].forEach(z=>bx(g,-5.4,-4.9,0,1.8,z-.03,z+.03,'#6a5030'));
 [['#3a6ad0',-2.8,.54],['#c8c0a8',-2.1,.54],['#d84040',-1.3,.54],['#c8c0a8',-2.6,1.16],['#e8b830',-1.6,1.16],['#4a9a5a',-2.3,0]].forEach(b=>mk(gBox(),b[0],g,-5.14,b[2]+.2,b[1],.42,.36,.56));
 [[-4.7,-1.7,'#3a8a9a'],[-4.7,-2.4,'#7a5ac8']].forEach(b=>{mk(gBox(),b[2],g,b[0],.2,b[1],.5,.4,.62);mk(gBox(),shade(b[2],.8),g,b[0],.42,b[1],.54,.05,.66)});
 /* things from the two games: the Recount-O-Matic in a tote, a podcast poster, a Drain Daddies magnet on the dryer */
 const lbl=(w,h,x,y,z,ry,fn)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),tmat(ctex(256,Math.round(256*h/w),fn)));m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m};
 lbl(.56,.26,-4.44,.2,-2.4,Math.PI/2,(c,W,H)=>{c.fillStyle='#f4f0e0';c.fillRect(0,0,W,H);c.fillStyle='#2a2a30';c.textAlign='center';c.font='900 34px Impact,sans-serif';c.fillText('RECOUNT-O-MATIC',W/2,46);c.fillStyle='#c82020';c.font='bold 26px "Comic Sans MS","Marker Felt",cursive';c.fillText('out of order. again.',W/2,92)});
 lbl(.9,1.2,-5.38,1.5,-7.7,Math.PI/2,(c,W,H)=>{c.fillStyle='#16161c';c.fillRect(0,0,W,H);c.fillStyle='#ff2e88';c.fillRect(0,0,W,16);c.fillRect(0,H-16,W,16);c.textAlign='center';c.fillStyle='#fff';c.font='900 40px Impact,sans-serif';c.fillText('THE',W/2,70);c.fillStyle='#ff2e88';c.font='900 44px Impact,sans-serif';c.fillText('SCREWDRIVER',W/2,120);c.fillStyle='#fff';c.font='900 40px Impact,sans-serif';c.fillText('PODCAST',W/2,168);c.font='bold 24px Arial';c.fillText('HOW SCREWED',W/2,240);c.fillText('ARE YOU?',W/2,272)});
 lbl(.44,.2,4.27,.62,-7.72,-Math.PI/2,(c,W,H)=>{c.fillStyle='#20a0a8';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.textAlign='center';c.font='900 44px Impact,sans-serif';c.fillText('DRAIN DADDIES',W/2,58);c.font='bold 24px Arial';c.fillText('ALL GAS, BRO.',W/2,96)});
 /* the scoreboard: a chalkboard on the first base wall */
 const board=makeBoard('chalk');const bm=new T3.Mesh(new T3.PlaneGeometry(2.3,1.15),tmat(board.t));bm.position.set(A.hw-.03,1.5,-5.4);bm.rotation.y=-Math.PI/2;g.add(bm);bx(g,A.hw-.04,A.hw,.88,2.12,-6.6,-4.2,'#7a5a38');
/* behind the plate: the league's banner on a bedsheet, the six places' pennants, and the door at the top of the stairs with the Hearth's light round it */
 backArt(g,5.2,1.5,-1.9,1.45,A.back-.02,(c,W,H)=>{c.fillStyle='#ece4d0';c.fillRect(0,0,W,H);c.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<9;i++)c.fillRect(i*W/9,0,3,H);c.strokeStyle='#8a2a22';c.lineWidth=14;c.strokeRect(16,16,W-32,H-32);
  words(c,'LANTERN BUNTING ASSOCIATION',W/2,H*.2,62,'#14100e');words(c,'THE BASEMENT',W/2,H*.5,150,'#8a2a22');words(c,'UNDER THE HEARTH. MARCUS SAYS THE PIPES ARE FINE.',W/2,H*.82,40,'#14100e')});
 backArt(g,4.2,.62,-1.9,.42,A.back-.02,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#b8bcb6';c.fillRect(0,0,W,H);pennants(c,10,14,W-20,H-24)});
 backArt(g,1.5,2.4,3.6,1.2,A.back-.02,(c,W,H)=>{c.fillStyle='#b8bcb6';c.fillRect(0,0,W,H);for(let i=0;i<6;i++){c.fillStyle=i%2?'#6a4e34':'#7a5a3c';c.fillRect(W*.04*i,H-(i+1)*H*.09,W-W*.04*i,H*.09)}
  c.fillStyle='#ffe2a0';c.fillRect(W*.3,H*.06,W*.56,H*.42);c.fillStyle='#5a3a22';c.fillRect(W*.34,H*.08,W*.44,H*.38);c.fillStyle='#ffd070';c.fillRect(W*.78,H*.08,W*.06,H*.38);words(c,'THE HEARTH',W*.56,H*.2,44,'#ffe2a0');words(c,'↑',W*.56,H*.33,90,'#ffe2a0')});
 /* the league's lanterns */
 lanternString(g,[-A.hw+.1,2.3,-A.depth+.06],[A.hw-.1,2.3,-A.depth+.06],14,.2,false);
 for(let i=0;i<4;i++)baseProp(g,i,'carpet');mk(gBox(),'#2a2a2e',g,MOUND.x,.012,MOUND.z-.1,.62,.024,.34);
 /* warmer and a touch brighter (thirty-seventh pass) */const lights=[new T3.HemisphereLight(0xfff0dc,0x6a5440,.7),new T3.DirectionalLight(0xfff0d8,.5)];lights[1].position.set(2,6,5);
 const p1=new T3.PointLight(0xffd9a0,.9,13,1.6);p1.position.set(0,2.2,-1.2);const p2=new T3.PointLight(0xffd9a0,.9,13,1.6);p2.position.set(0,2.2,-7.4);lights.push(p1,p2);
 const crowd=sprouts(g,i=>[-5.02,.9,-6.25+i*.4],Math.PI/2),D=dressBasement(A,g,ceil,crowd);
 /* twenty-first pass. Things that move: the box fan on the bench, a bulb on a cord that somebody knocked, the drip Marcus says is fine.
    One more thing to hit: the paint cans. And the light goes as the game goes on: the windows darken, the bulbs do the work, and late on they flicker. */
 const fanb=grp(g,-5.02,1.14,-4.95);mk(gBox(),'#3a6ad0',fanb,0,0,0,.14,.46,.46);const blades=grp(fanb,.085,0,0);for(let i=0;i<3;i++)mk(gBox(),'#e8e8e4',blades,0,Math.cos(i*2.094)*.1,Math.sin(i*2.094)*.1,.012,.2,.07,i*2.094);
 const swb=grp(g,-1.6,H-.05,-2.6);mk(gCyl(1,1),'#1a1a1a',swb,0,-.3,0,.008,.6,.008);mk(gSph(),mat('#fff2c8',{e:'#ffe9a8',ei:1}),swb,0,-.64,0,.06,.08,.06);glow(swb,0,-.64,0,1.3,'#ffe2a0',.5);
 const dripG=grp(g,3.02,H,-4.4);mk(gSph(),mat('#9fd0ff',{e:'#6aa8e0',ei:.5}),dripG,0,0,0,.025,.04,.025);
 const cans=grp(g,4.95,0,-5.1);[[0,0,'#d84040',0],[0,.36,'#e8e8e4',0],[-.34,0,'#3a6ad0',0],[0,-.36,'#e8b830',0],[-.17,.18,'#4a9a5a',.31]].forEach(q=>{mk(gCyl(1,1,14),q[2],cans,q[0],q[3]+.155,q[1],.16,.31,.16);mk(gCyl(1,1,14),'#c8c8cc',cans,q[0],q[3]+.315,q[1],.165,.012,.165)});
 const dark=[-3.2,-7.6].map(z=>{const m=new T3.Mesh(new T3.PlaneGeometry(1.14,.54),new T3.MeshBasicMaterial({color:0x080c18,transparent:true,opacity:0}));m.position.set(A.hw-.07,2.0,z);m.rotation.y=-Math.PI/2;g.add(m);return m});let mk0=0;
 return{g,ceil,lights,board,crowd,bg:'#14100e',fog:null,base:'carpet',
  react:D.react,tick(t){D.tick(t);blades.rotation.x=t*13;swb.rotation.z=Math.sin(t*1.3)*.13;const u=(t*.6)%1;dripG.position.y=H-.25-(H-.3)*u*u;dripG.visible=u<.97;/* no flicker: Will did not like the lights flashing late in the game */p1.intensity=.9+.3*mk0;p2.intensity=.9+.3*mk0},
  mood(k){mk0=k;dark.forEach(m=>m.material.opacity=k*.92);lights[0].intensity=.7-.2*k;lights[1].intensity=.5-.3*k;D.mood(k)}}},

/* ================= THE SIDE LOT ================= */
sidelot(A){
 const g=new T3.Group(),ceil=new T3.Group();g.add(ceil);
 const floor=floorTex(A,72,(c,W,H,X,Z)=>{c.fillStyle='#4f8a34';c.fillRect(0,0,W,H);
   for(let i=0;i<14;i++){c.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.04)';c.fillRect(0,i*H/14,W,H/14)}
   speck(c,W,H,22000,['#447a2c','#5a9a3c','#3e7026','#68a848','#527f30'],3);
   const dirt=(x,z,r,a)=>{const gr=c.createRadialGradient(X(x),Z(z),2,X(x),Z(z),r);gr.addColorStop(0,'rgba(150,112,70,'+a+')');gr.addColorStop(.6,'rgba(140,104,62,'+a*.7+')');gr.addColorStop(1,'rgba(140,104,62,0)');c.fillStyle=gr;c.fillRect(X(x)-r,Z(z)-r,r*2,r*2)};
   for(let i=0;i<4;i++){const a=bpos(i),b=bpos(i+1);for(let k=0;k<=12;k++)dirt(lerp(a.x,b.x,k/12),lerp(a.z,b.z,k/12),30,.5);dirt(a.x,a.z,62,.95)}
   dirt(0,MOUND.z,54,.9);for(let k=1;k<8;k++)dirt(0,-k*.5,22,.35);
   speck(c,W,H,400,['#f4f0a0','#ffffff','#e8d040'],2.5)},
  (c,X,Z,S)=>{c.setLineDash([16,14]);chalkLines(c,X,Z,S,'rgba(250,250,240,.7)',6,A,3);c.setLineDash([])});
 const fl=new T3.Mesh(new T3.PlaneGeometry(A.hw*2,A.depth+A.back),tmat(floor));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,(A.back-A.depth)/2);g.add(fl);
 const far=new T3.Mesh(new T3.PlaneGeometry(120,120),mat('#3f7a2c'));far.rotation.x=-Math.PI/2;far.position.y=-.02;g.add(far);
 /* sky */
 const sky=new T3.Mesh(new T3.SphereGeometry(90,24,14),new T3.MeshBasicMaterial({side:T3.BackSide,fog:false,map:tex(cvs(64,512,(c)=>{const gr=c.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#1a2a6a');gr.addColorStop(.3,'#3a62b0');gr.addColorStop(.42,'#8a8ac8');gr.addColorStop(.49,'#ff9a5a');gr.addColorStop(.515,'#ffd27a');gr.addColorStop(.54,'#f4b070');gr.addColorStop(1,'#f4b070');c.fillStyle=gr;c.fillRect(0,0,64,512)}))}));g.add(sky);
 glow(g,26,7,-70,34,'#ffe2a0',.9);glow(g,26,7,-70,12,'#ffffff',.9);
 const cl=ctex(256,96,(c)=>{for(let i=0;i<9;i++){const x=40+Math.random()*176,y=40+Math.random()*26,r=18+Math.random()*26;const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,236,220,.9)');gr.addColorStop(1,'rgba(255,220,200,0)');c.fillStyle=gr;c.fillRect(0,0,256,96)}});
 const clouds=[];[[-30,22,-70,26],[14,28,-78,34],[44,19,-60,22],[-55,16,-50,24]].forEach(p=>{const s=new T3.Sprite(new T3.SpriteMaterial({map:cl,transparent:true,opacity:.85,depthWrite:false,fog:false}));s.position.set(p[0],p[1],p[2]);s.scale.set(p[3],p[3]*.36,1);g.add(s);clouds.push(s)});
 /* the Dome, a long way off */
 const dome=new T3.Mesh(new T3.SphereGeometry(30,18,10,0,6.3,0,1.5708),new T3.MeshBasicMaterial({color:0xbfe8ff,wireframe:true,transparent:true,opacity:.2,fog:false}));dome.position.set(-34,-2,-74);g.add(dome);
 const dome2=new T3.Mesh(new T3.SphereGeometry(29.8,18,10,0,6.3,0,1.5708),new T3.MeshBasicMaterial({color:0xcfe8ff,transparent:true,opacity:.1,fog:false,depthWrite:false}));dome2.position.copy(dome.position);g.add(dome2);
 /* the house (third base side) and the neighbour's (first base side) */
 const sid=(col,rx,ry)=>ctex(128,128,(c)=>{c.fillStyle=col;c.fillRect(0,0,128,128);for(let i=0;i<8;i++){const gr=c.createLinearGradient(0,i*16,0,i*16+16);gr.addColorStop(0,'rgba(255,255,255,.1)');gr.addColorStop(.8,'rgba(0,0,0,.02)');gr.addColorStop(1,'rgba(0,0,0,.3)');c.fillStyle=gr;c.fillRect(0,i*16,128,16)}},rx,ry);
 const len=A.depth+A.back,HH=5.4;
 wall(g,'L',A,HH,tmat(sid('#6a88a8',len/2,HH/1.6)));wall(g,'R',A,HH,tmat(sid('#e8d8a8',len/2,HH/1.6)));
 [-1,1].forEach(s=>{bx(g,s*A.hw,s*(A.hw+.02),0,.45,-A.depth,A.back,'#8a8a88').position.x=s*(A.hw-.012);bx(ceil,s*(A.hw-.5),s*(A.hw+3),HH,HH+.18,-A.depth-.4,A.back+.4,s<0?'#3a3a44':'#6a3a2a');bx(ceil,s*(A.hw-.56),s*(A.hw-.44),HH-.12,HH,-A.depth-.4,A.back+.4,'#e8e8e8')});
 const win=(s,z,y,lit)=>{const x=s*(A.hw-.03);bx(g,x-.03,x+.03,y,y+1.3,z-.6,z+.6,mat(lit?'#ffe2a0':'#5a7898',lit?{e:'#ffcf70',ei:.9}:{sh:80}));bx(g,x-.05,x+.05,y-.06,y,z-.7,z+.7,'#f4f4f0');bx(g,x-.05,x+.05,y+1.3,y+1.36,z-.7,z+.7,'#f4f4f0');bx(g,x-.045,x+.045,y,y+1.3,z-.02,z+.02,'#f4f4f0');bx(g,x-.045,x+.045,y+.63,y+.67,z-.6,z+.6,'#f4f4f0');
  [-1,1].forEach(q=>bx(g,x-.04,x+.04,y-.04,y+1.34,z+q*.66-.04,z+q*.66+.04,'#f4f4f0'));if(lit)glow(g,x-s*.3,y+.6,z,2.6,'#ffcf70',.22)};
 win(-1,-3.4,1.25,true);win(-1,-7.6,1.25,false);win(-1,-5.5,3.6,false);win(1,-2.2,1.3,false);win(1,-6.2,1.3,true);win(1,-9.6,3.6,true);
 /* Will, twenty-ninth pass: "The house is in play in the alley level write it on the walls." Painted on the siding of both, in house paint, by somebody who was not asked. */
 {const paint=(side,z,y,w,h,l1,l2,col,edge)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),tmat(ctex(1024,Math.round(1024*h/w),(c,W,H)=>{c.clearRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    let px=Math.round(H*.5);c.font='900 '+px+'px Impact,"Arial Black",sans-serif';const tw=c.measureText(l1).width;if(tw>W*.94){px=Math.floor(px*W*.94/tw);c.font='900 '+px+'px Impact,"Arial Black",sans-serif'}
    c.lineWidth=px*.12;c.strokeStyle=edge;c.fillStyle=col;c.strokeText(l1,W/2,H*.36);c.fillText(l1,W/2,H*.36);
    /* drips */for(let i=0;i<9;i++){const x=W*(.08+i*.105)+Math.sin(i*7)*18;c.fillRect(x,H*.36+px*.3,4,H*(.05+((i*37)%9)*.012))}
    c.font='bold '+Math.round(H*.17)+'px "Comic Sans MS","Marker Felt",cursive';c.fillText(l2,W/2,H*.82)}),{tr:1}));
   m.position.set(side*(A.hw-.035),y,z);m.rotation.y=-side*Math.PI/2;g.add(m)};
  paint(-1,-5.6,.72,4.6,1.05,'THE HOUSE IS IN PLAY','off the siding = live ball.  L.B.A.','rgba(250,248,236,.96)','rgba(20,26,40,.6)');paint(1,-4.3,.74,4.2,1.0,'SO IS THIS ONE','ask the neighbour. (do not ask the neighbour.)','rgba(138,42,34,.95)','rgba(250,244,220,.7)')}
 /* the AC unit, the hose, the meter */
 const ac=grp(g,-4.6,0,-8.85);mk(gBox(),mat('#b8bcb8',{sh:20}),ac,0,.4,0,.78,.8,1.08);mk(gCyl(1,1,16),'#3a3a40',ac,0,.805,0,.32,.012,.32);for(let i=0;i<7;i++)mk(gBox(),'#8a8e8a',ac,.392,.14+i*.09,0,.01,.03,1.0);
 mk(gTor(.16),'#3a8a3a',g,-4.9,.5,-1.6,.26,.26,.26,0,1.5708,0);mk(gBox(),'#8a8a88',g,-4.95,.9,-1.6,.08,.12,.08);mk(gBox(),'#7a7a7e',g,-4.92,.8,-11.2,.14,.36,.3);
 mk(gCyl(1,1),'#e8e8e8',g,-4.94,HH/2,-12.2,.05,HH,.05);
 /* the bins, the tomato bed with its sign */
 [[4.45,-11.6,'#2a6a3a'],[4.45,-10.9,'#2a4a8a']].forEach(b=>{mk(gBox(),b[2],g,b[0],.5,b[1],.6,1.0,.58);mk(gBox(),shade(b[2],.75),g,b[0],1.03,b[1],.66,.06,.64);mk(gCyl(1,1),'#1a1a1a',g,b[0]-.2,.1,b[1]+.3,.1,.05,.1,1.5708)});
 bx(g,4.3,4.98,0,.22,-9.6,-6.6,'#6a4a2c');bx(g,4.36,4.94,.2,.24,-9.54,-6.66,'#3a2a1a');
 for(let i=0;i<5;i++){const z=-9.3+i*.62;mk(gCyl(.3,1,6),mat('#3a8a3a'),g,4.64,.62,z,.2,.8,.2);for(let k=0;k<3;k++)mk(gSph(),'#d82828',g,4.5+Math.random()*.25,.4+k*.2,z+(Math.random()-.5)*.24,.05)}
 const sign=new T3.Mesh(new T3.PlaneGeometry(.62,.42),tmat(ctex(256,170,(c)=>{c.fillStyle='#2a2a2a';c.fillRect(0,0,256,170);c.fillStyle='#f4f4e8';c.textAlign='center';c.font='bold 40px "Comic Sans MS","Marker Felt",cursive';c.fillText('TOMATOES',128,56);c.fillText('2 FOR $5',128,116);c.font='bold 22px "Comic Sans MS",cursive';c.fillText('nobody touch my seeds',128,152)})));sign.position.set(4.25,.5,-6.3);sign.rotation.y=-1.0;g.add(sign);mk(gBox(),'#7a5a38',g,4.3,.2,-6.26,.04,.4,.04);
 /* the fence: this is the home run wall */
 /* thirty-seventh pass: the fence redrawn for the wider lot. HOME RUN across the top half, and boards along the bottom like a real ballpark's.
    CANON words on the boards: GAS-N-GO / AIR IS FREE (the Gas-N-Go; Gas Guy's super), DRAIN DADDIES / ALL GAS, BRO. / FREE ESTIMATE (Brick's tag and move),
    THE SCREWDRIVER PODCAST / HOW SCREWED ARE YOU? (Bobby's tag), JUNE'S FARM STAND / TOMATOES 2 FOR $5 (the stand). The boards and their layout are ours. */
 const fen=tex(cvs(2048,256,(c)=>{const W=2048,Hh=256,X=m=>(m+A.hw)/(2*A.hw)*W,Y=m=>Hh*(1-m/A.fenceH);for(let i=0;i<48;i++){const v=150+((i*37)%30),pw=W/48;c.fillStyle='rgb('+(v+16)+','+(v-18)+','+(v-62)+')';c.fillRect(i*pw,0,pw-1,Hh);c.fillStyle='rgba(60,36,16,.5)';c.fillRect(i*pw+pw-1,0,1,Hh);c.fillStyle='rgba(60,36,16,.12)';for(let k=0;k<5;k++)c.fillRect(i*pw+((i*13+k*7)%38),(k*53+i*11)%220,2,40)}
   c.fillStyle='rgba(80,50,26,.55)';c.fillRect(0,Y(1.62),W,10);c.fillRect(0,Y(.2),W,10);
   c.textAlign='center';c.textBaseline='middle';c.font='900 112px Impact,"Arial Black",sans-serif';c.lineWidth=10;c.lineJoin='round';c.strokeStyle='#f4f4ec';c.strokeText('HOME RUN',X(.3),Y(1.3));c.fillStyle='#c82820';c.fillText('HOME RUN',X(.3),Y(1.3));
   tx(c,'L.B.A.',X(-3.4),Y(1.3),40,'#f4f4ec',0,HAND);tx(c,'OFF IT OR OVER IT',X(4.6),Y(1.3),34,'#f4f4ec',X(6.4)-X(2.9),HAND);
   const ad=(m0,m1,bg,ink,l1,l2,acc)=>{const x0=X(m0),x1=X(m1),y0=Y(.86),y1=Y(.26),w=x1-x0,h=y1-y0;c.fillStyle='#f4f4ec';c.fillRect(x0-4,y0-4,w+8,h+8);c.fillStyle=bg;c.fillRect(x0,y0,w,h);if(acc){c.fillStyle=acc;c.fillRect(x0,y1-h*.18,w,h*.18)}tx(c,l1,x0+w/2,y0+h*.36,Math.round(h*.44),ink,w-16);tx(c,l2,x0+w/2,y0+h*.7,Math.round(h*.24),ink,w-16)};
   ad(-3.95,-1.5,'#c82020','#ffffff','GAS-N-GO','AIR IS FREE','#ffffff');ad(-1.35,1.1,'#20a0a8','#ffffff','DRAIN DADDIES','ALL GAS, BRO.  FREE ESTIMATE','#f0b020');ad(1.25,3.75,'#16161c','#ff2e88','THE SCREWDRIVER PODCAST','HOW SCREWED ARE YOU?');ad(3.9,6.45,'#3a8a3a','#fff8d8',"JUNE'S FARM STAND",'TOMATOES 2 FOR $5','#f07830')}));
 const fm=new T3.Mesh(new T3.PlaneGeometry(A.hw*2,A.fenceH),tmat(fen,{ds:1}));fm.position.set(0,A.fenceH/2,-A.depth);g.add(fm);for(let x=-A.hw;x<=A.hw+.01;x+=2.5)bx(g,x-.06,x+.06,0,A.fenceH+.12,-A.depth-.1,-A.depth-.02,'#8a6238');
 /* past the fence: trees, the van, the Gas-N-Go sign, the pole */
 [[-8,-18,2.6],[-2.5,-20,3.2],[6,-22,3.6],[11,-17,2.8],[-13,-24,3.8],[1.5,-27,3.0]].map(t=>[t[0]+(Math.abs(t[0])>5?Math.sign(t[0])*A.gw:0),t[1]-A.gd,t[2]]).forEach((t,i)=>{mk(gCyl(.7,1,7),'#5a3e26',g,t[0],t[2]*.5,t[1],.24,t[2],.24);mk(gSph(),mat(i%2?'#2f6a2a':'#3a7a30'),g,t[0],t[2]+.9,t[1],t[2]*.62,t[2]*.6,t[2]*.62);mk(gSph(),mat(i%2?'#3a7a30':'#2a5a24'),g,t[0]+.8,t[2]+.2,t[1]+.4,t[2]*.4)});
 const van=grp(g,2.6,0,-15.4-A.gd);mk(gBox(),mat('#f0f0ec',{sh:40}),van,0,1.12,0,4.6,1.7,1.9);mk(gBox(),mat('#f0f0ec',{sh:40}),van,2.7,.8,0,.9,1.0,1.86);mk(gBox(),mat('#2a3a4a',{sh:90}),van,2.38,1.5,0,.5,.7,1.7,0,0,-.3);mk(gBox(),'#e88020',van,-.2,1.1,.96,3.2,.3,.01);
 [-1.4,1.6].forEach(x=>mk(gCyl(1,1,14),'#1a1a1a',van,x,.36,.9,.36,.24,.36,1.5708));[-1.6,0,1.6].forEach(x=>mk(gBox(),'#3a3a3a',van,x,2.06,0,.06,.16,1.9));mk(gBox(),'#c8a040',van,0,2.16,.3,3.8,.06,.3);
 const gs=grp(g,-9-A.gw,0,-19-A.gd);mk(gCyl(1,1),'#c8c8c8',gs,0,3.6,0,.1,7.2,.1);const gsn=new T3.Mesh(new T3.PlaneGeometry(3.2,1.5),tmat(ctex(256,120,(c)=>{c.fillStyle='#c82020';c.fillRect(0,0,256,120);c.fillStyle='#fff';c.fillRect(8,8,240,104);c.fillStyle='#c82020';c.font='900 56px Impact,sans-serif';c.textAlign='center';c.fillText('GAS-N-GO',128,62);c.font='bold 22px Arial';c.fillText('AIR IS FREE',128,98)}),{basic:1}));gsn.position.set(0,6.9,.1);gs.add(gsn);
 mk(gCyl(1,1),'#5a4630',g,9.5+A.gw,4.5,-14.5-A.gd,.11,9,.11);mk(gBox(),'#5a4630',g,9.5+A.gw,8.3,-14.5-A.gd,1.8,.1,.1);
 g.add(new T3.Line(new T3.BufferGeometry().setFromPoints([new T3.Vector3(8.7+A.gw,8.3,-14.5-A.gd),new T3.Vector3(-2,7.4,-30-A.gd),new T3.Vector3(-14,8.2,-44-A.gd)]),new T3.LineBasicMaterial({color:0x222222})));
 /* the six sprouts along the fence, in their own order and colours (EMBER, PEB, DEW, ZIP, LEAF, LUCKY), and what they are here for */
 const crowd=sprouts(g,i=>[.5+i*.42,0,-A.depth+.42],0),D=dressSidelot(A,g,ceil,crowd);
 const ssg=new T3.Mesh(new T3.PlaneGeometry(.7,.3),tmat(ctex(256,110,(c)=>{c.fillStyle='#e8d8b0';c.fillRect(0,0,256,110);c.strokeStyle='#5a3a20';c.lineWidth=6;c.strokeRect(3,3,250,104);c.fillStyle='#3a2a1a';c.textAlign='center';c.font='900 34px Impact,sans-serif';c.fillText('SPROUTS WORK.',128,46);c.fillText('BUDDIES FIGHT.',128,88)})));ssg.position.set(3.25,.5,-A.depth+.36);ssg.rotation.y=-.25;g.add(ssg);mk(gBox(),'#7a5a38',g,3.25,.18,-A.depth+.34,.04,.36,.04);
/* behind the plate: the garage. A strike zone chalked on the door by whoever was here before the league, the pennants, and the sign about the van. */
 backArt(g,A.hw*2,3.2,0,1.6,A.back-.02,(c,W,H)=>{c.fillStyle='#d8d0c0';c.fillRect(0,0,W,H);c.fillStyle='rgba(0,0,0,.06)';for(let y=0;y<H;y+=H/16)c.fillRect(0,y,W,3);
  const gx=W*.3,gw=W*.4,gy=H*.28;c.fillStyle='#f0ece2';c.fillRect(gx,gy,gw,H-gy);c.strokeStyle='#b8b0a0';c.lineWidth=6;for(let i=0;i<4;i++)c.strokeRect(gx+8,gy+8+i*(H-gy)/4,gw-16,(H-gy)/4-8);
  c.strokeStyle='#3a6ad0';c.lineWidth=9;c.setLineDash([22,10]);c.strokeRect(W*.5-W*.035,H*.52,W*.07,H*.24);c.setLineDash([]);words(c,'STRIKE',W*.5,H*.48,26,'#3a6ad0');
  c.fillStyle='#f4f4f4';c.fillRect(W*.5-60,H*.06,120,H*.13);c.strokeStyle='#e85a20';c.lineWidth=7;c.strokeRect(W*.5-22,H*.12,44,H*.05);c.beginPath();c.ellipse(W*.5,H*.2,34,9,0,0,7);c.stroke();
  pennants(c,W*.03,H*.3,W*.24,H*.2);c.fillStyle='#7a5a38';c.fillRect(W*.76,H*.4,W*.19,H*.2);words(c,'MIND',W*.855,H*.46,54,'#f4f0e0');words(c,'THE VAN',W*.855,H*.54,46,'#f4f0e0');
  c.fillStyle='#2a3a8a';c.fillRect(W*.8,H*.72,W*.035,H*.28);c.fillStyle='#3a4aa8';c.fillRect(W*.78,H*.66,W*.075,H*.08)});
 /* lanterns strung house to house */
 lanternString(g,[-A.hw+.05,3.2,-2.0],[A.hw-.05,3.2,-2.0],13,.5,true);lanternString(g,[-A.hw+.05,3.3,-7.4],[A.hw-.05,3.3,-7.4],13,.55,true);
 /* the scoreboard: a whiteboard leaned on the fence */
 const board=makeBoard('whiteboard');const bm=new T3.Mesh(new T3.PlaneGeometry(2.1,1.05),tmat(board.t));bm.position.set(-A.hw+1.5,.92,-A.depth+.2);bm.rotation.x=-.16;g.add(bm);mk(gBox(),'#c8c8cc',g,-A.hw+1.5,.92,-A.depth+.18,2.2,1.15,.03,-.16);
 for(let i=0;i<4;i++)baseProp(g,i,'yard');mk(gBox(),'#e8e8e0',g,MOUND.x,.016,MOUND.z-.1,.6,.03,.14);
 const lights=[new T3.HemisphereLight(0xbcd0ff,0x4a6a30,.72),new T3.DirectionalLight(0xffd9a8,1.0)];lights[1].position.set(8,6,-9);const fill=new T3.DirectionalLight(0x90a8e0,.3);fill.position.set(-4,5,8);lights.push(fill);
 /* twenty-first pass. A plane goes over. The paddling pool is in play, with the duck going round it. And the afternoon runs out:
    by the last inning it is dusk, the lanterns are doing the work and the Dome shows up against the dark. */
 const plane=grp(g,-70,27,-84);mk(gBox(),'#f4f4f4',plane,0,0,0,2.6,.32,.32);mk(gBox(),'#f4f4f4',plane,.1,0,0,.55,.06,2.8);mk(gBox(),'#d84040',plane,-1.15,.32,0,.32,.55,.06);mk(gBox(),'#f4f4f4',plane,-1.1,0,0,.3,.05,1.0);
 const pool=grp(g,-4.3,0,-6.0);mk(gCyl(1,1,22),'#3aa0e0',pool,0,.14,0,.62,.28,.62);mk(gCyl(1,1,22),mat('#9fe8ff',{e:'#5ac8e8',ei:.3}),pool,0,.26,0,.56,.02,.56);
 const duck=grp(pool,.2,.3,0);mk(gSph(),'#ffd23a',duck,0,0,0,.09,.07,.12);mk(gSph(),'#ffd23a',duck,0,.09,.08,.055,.055,.055);mk(gBox(),'#ff8a1a',duck,0,.08,.14,.03,.015,.04);
 /* THE NEIGHBOUR (thirty-first pass). It says on their house to ask them, and not to. When a ball comes off their siding the dark window lights and somebody stands in it with their arms folded for a while. Ours. */
 const nb=new T3.Mesh(new T3.PlaneGeometry(1.16,1.26),new T3.MeshBasicMaterial({map:ctex(128,140,(c,W,H)=>{c.fillStyle='#ffe2a0';c.fillRect(0,0,W,H);c.fillStyle='#f4c870';c.fillRect(0,H*.7,W,H*.3);c.fillStyle='#241c2c';c.beginPath();c.arc(W*.5,H*.4,W*.15,0,6.3);c.fill();c.beginPath();c.moveTo(W*.24,H);c.lineTo(W*.28,H*.62);c.quadraticCurveTo(W*.5,H*.5,W*.72,H*.62);c.lineTo(W*.76,H);c.fill();c.strokeStyle='#ffe2a0';c.lineWidth=3;c.beginPath();c.moveTo(W*.3,H*.8);c.lineTo(W*.7,H*.78);c.stroke();c.fillStyle='#f4f4f0';c.fillRect(W*.485,0,W*.03,H);c.fillRect(0,H*.485,W,H*.03)}),transparent:true,opacity:0}));nb.position.set(A.hw-.068,1.95,-2.2);nb.rotation.y=-Math.PI/2;g.add(nb);let nbU=-99,nbNow=0;
 const lg2=[];[-2.0,-7.4].forEach(z=>[-3.2,0,3.2].forEach(x=>lg2.push(glow(g,x,2.85,z,2.6,'#ffd890',0))));
 const sun0=lights[1].color.clone(),dusk=new T3.Color('#7088d8'),skyN=new T3.Color('#4a4a78');
 return{g,ceil,lights,board,crowd,bg:'#f4b070',base:'yard',
  poke(n){if(/neighbour/.test(n||''))nbU=nbNow+5.5},react:D.react,
  tick(t){D.tick(t);nbNow=t;nb.material.opacity=clamp(Math.min((t-(nbU-5.5))*5,(nbU-t)*1.5),0,.96);clouds.forEach((c,i)=>c.position.x+=.004*(i+1)*.2);plane.position.x=((t*2.4)%170)-85;duck.position.set(Math.cos(t*.5)*.26,.3+Math.sin(t*3)*.008,Math.sin(t*.5)*.26);duck.rotation.y=-t*.5},
  mood(k){const e=k*k;sky.material.color.set('#ffffff').lerp(skyN,e);lights[1].intensity=1.0-.72*e;lights[1].color.copy(sun0).lerp(dusk,e);lights[0].intensity=.72-.26*e;fill.intensity=.3-.08*e;lg2.forEach(s=>s.material.opacity=e*.75);dome.material.opacity=.2+.35*e;clouds.forEach(c=>c.material.opacity=.85-.5*e);D.mood(k)}}},

/* ================= THE LIVING ROOM ================= */
living(A){
 const g=new T3.Group(),ceil=new T3.Group();g.add(ceil);
 const floor=floorTex(A,80,(c,W,H,X,Z)=>{for(let y=0;y<H;y+=14){let x=-(y*37%90);while(x<W){const w=90+((x*7+y*13)%60),v=((x*31+y*17)%40);c.fillStyle='rgb('+(150+v)+','+(100+v*.7)+','+(58+v*.4)+')';c.fillRect(x,y,w-1,13);x+=w}c.fillStyle='rgba(50,28,10,.55)';c.fillRect(0,y+13,W,1)}
   speck(c,W,H,3000,['rgba(60,30,10,.12)','rgba(255,230,190,.08)'],6);
   /* the rug */
   const x0=X(-4.2),x1=X(4.2),z0=Z(-8.1),z1=Z(.95);c.fillStyle='#7a2a30';c.fillRect(x0,z0,x1-x0,z1-z0);c.fillStyle='#e8d8b0';c.fillRect(x0+14,z0+14,x1-x0-28,z1-z0-28);c.fillStyle='#2a4a6a';c.fillRect(x0+26,z0+26,x1-x0-52,z1-z0-52);
   c.fillStyle='#34587a';for(let y=z0+40;y<z1-40;y+=46)for(let x=x0+40;x<x1-40;x+=46){c.save();c.translate(x+10,y+10);c.rotate(.785);c.fillRect(-9,-9,18,18);c.restore()}
   c.fillStyle='#b8862e';for(let y=z0+63;y<z1-50;y+=46)for(let x=x0+63;x<x1-50;x+=46)c.fillRect(x+7,y+7,6,6);
   speck(c,W,H,5000,['rgba(0,0,0,.05)','rgba(255,255,255,.04)'],2);
   c.fillStyle='#e8d8b0';for(let x=x0;x<x1;x+=7){c.fillRect(x,z0-9,2,9);c.fillRect(x,z1,2,9)}},
  (c,X,Z,S)=>{chalkLines(c,X,Z,S,'rgba(250,250,240,.9)',7,A,0);c.strokeStyle='rgba(60,120,200,.9)';});
 const fl=new T3.Mesh(new T3.PlaneGeometry(A.hw*2,A.depth+A.back),tmat(floor));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,(A.back-A.depth)/2);g.add(fl);
 const out=new T3.Mesh(new T3.PlaneGeometry(80,80),mat('#241a14'));out.rotation.x=-Math.PI/2;out.position.y=-.03;g.add(out);
 const len=A.depth+A.back,H=A.ceil;
 const paint=(col)=>ctex(64,256,(c)=>{c.fillStyle=col;c.fillRect(0,0,64,256);speck(c,64,256,300,['rgba(0,0,0,.03)','rgba(255,255,255,.04)'],3);const gr=c.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(0,0,0,.1)');gr.addColorStop(.2,'rgba(0,0,0,0)');gr.addColorStop(.8,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.16)');c.fillStyle=gr;c.fillRect(0,0,64,256);
   c.fillStyle='#f4efe4';c.fillRect(0,236,64,20);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(0,234,64,2);c.fillStyle='#f4efe4';c.fillRect(0,0,64,10)},8,1);
 wall(g,'L',A,H,tmat(paint('#8fae9a')));wall(g,'R',A,H,tmat(paint('#8fae9a')));wall(g,'F',A,H,tmat(paint('#8fae9a')));
 /* the back wall, with the window and the house rule */
 /* thirty-seventh pass: the back wall redrawn for the wider room, so the house rule is not under the curtain. CANON: Louie's tag says EST 2018. The plaque is ours. */
 const BW=Math.round(A.hw*2*128),XB=m=>(m+A.hw)*128,bw=tex(cvs(BW,266,(c)=>{c.fillStyle='#e0cfa8';c.fillRect(0,0,BW,266);speck(c,BW,266,1900,['rgba(0,0,0,.03)','rgba(255,255,255,.05)'],3);c.fillStyle='#f4efe4';c.fillRect(0,246,BW,20);c.fillRect(0,0,BW,10);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,244,BW,2);
   /* framed pictures: the garden, a shiba, a lantern */
   const fr=(x,y,w,h,fn)=>{c.fillStyle='#3a2a1a';c.fillRect(x-6,y-6,w+12,h+12);c.fillStyle='#f4efe4';c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x+6,y+6,w-12,h-12);c.clip();fn(x+6,y+6,w-12,h-12);c.restore()};
   fr(XB(-6.2),60,110,84,(x,y,w,h)=>{c.fillStyle='#a8d8f0';c.fillRect(x,y,w,h);c.fillStyle='#5a9a3c';c.fillRect(x,y+h*.6,w,h);['#f05030','#9a9aa8','#40a0f0','#f0d030','#50b040','#f090c0'].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.arc(x+12+i*15,y+h*.6,6,0,6.3);c.fill();c.fillStyle='#3a8a30';c.fillRect(x+11+i*15,y+h*.6-13,2,8)})});
   const sx=XB(-5.0);fr(sx,40,84,104,(x,y,w,h)=>{c.fillStyle='#f0e0c0';c.fillRect(x,y,w,h);c.fillStyle='#e89040';c.beginPath();c.arc(x+w/2,y+h*.5,26,0,6.3);c.fill();c.beginPath();c.moveTo(x+w/2-24,y+h*.4);c.lineTo(x+w/2-18,y+h*.12);c.lineTo(x+w/2-6,y+h*.3);c.moveTo(x+w/2+24,y+h*.4);c.lineTo(x+w/2+18,y+h*.12);c.lineTo(x+w/2+6,y+h*.3);c.fill();c.fillStyle='#fff0d8';c.beginPath();c.arc(x+w/2,y+h*.6,14,0,6.3);c.fill();c.fillStyle='#1a1210';c.beginPath();c.arc(x+w/2,y+h*.56,4,0,6.3);c.arc(x+w/2-10,y+h*.44,3,0,6.3);c.arc(x+w/2+10,y+h*.44,3,0,6.3);c.fill()});
   c.fillStyle='#c8962a';c.fillRect(sx-4,160,92,26);tx(c,'LOUIE · EST 2018',sx+42,173,15,'#3a2a1a',86);
   fr(XB(1.75),50,120,90,(x,y,w,h)=>{c.fillStyle='#1a2040';c.fillRect(x,y,w,h);const gr=c.createRadialGradient(x+w/2,y+h/2,2,x+w/2,y+h/2,50);gr.addColorStop(0,'#fff0b0');gr.addColorStop(.3,'#ffb040');gr.addColorStop(1,'rgba(255,160,40,0)');c.fillStyle=gr;c.fillRect(x,y,w,h)});
   c.textAlign='center';c.font='900 46px Impact,"Arial Black",sans-serif';c.fillStyle='rgba(180,60,40,.9)';c.fillText('OFF ANY WALL = HOME RUN',XB(-1.55),84);c.font='bold 22px "Comic Sans MS","Marker Felt",cursive';c.fillStyle='rgba(60,40,30,.8)';c.fillText('on the fly. house rules. L.B.A.',XB(-1.55),120)}));
 wall(g,'B',A,H,tmat(bw));
 /* the window, evening outside */
 const wz=-A.depth+.02,wx=A.gw;/* the window goes along the wall with the corner it was near */bx(g,1.5+wx,4.5+wx,.9,2.25,wz-.02,wz+.02,tmat(ctex(256,128,(c)=>{const gr=c.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#2a3a7a');gr.addColorStop(.7,'#c87a6a');gr.addColorStop(1,'#f4b070');c.fillStyle=gr;c.fillRect(0,0,256,128);/* thirty-seventh pass: the Dome over the town and the Lantern on its hill, out of the window (ours) */c.strokeStyle='rgba(210,240,255,.45)';c.lineWidth=2;c.beginPath();c.arc(110,112,72,Math.PI,0);c.stroke();c.fillStyle='#2a3048';c.beginPath();c.arc(228,110,26,Math.PI,0);c.fill();c.fillRect(225,64,6,22);c.fillStyle='#ffc860';c.fillRect(222,56,12,10);
 c.fillStyle='#1a2030';c.fillRect(0,96,256,32);c.fillRect(30,70,50,30);c.fillRect(150,60,70,40);c.fillStyle='#ffd27a';c.fillRect(44,80,8,8);c.fillRect(170,72,8,8);c.fillRect(196,72,8,8)}),{basic:1}));
 bx(g,1.42+wx,4.58+wx,.82,.9,wz,wz+.1,'#f4efe4');bx(g,1.42+wx,4.58+wx,2.25,2.32,wz,wz+.06,'#f4efe4');bx(g,2.97+wx,3.03+wx,.9,2.25,wz,wz+.05,'#f4efe4');
 [1.3+wx,4.7+wx].forEach((x,i)=>{const cu=mk(gBox(),'#b8482e',g,x,1.5,wz+.1,.5,1.8,.08);for(let k=0;k<4;k++)mk(gCyl(1,1,8),'#a03e26',g,x-.18+k*.12,1.5,wz+.14,.035,1.8,.035)});mk(gCyl(1,1),'#3a2a1a',g,3+wx,2.42,wz+.12,.018,3.9,.018,0,0,1.5708);
 /* bookshelf */
 const bs=grp(g,0,0,-10.08);mk(gBox(),'#6a4426',bs,0,.55,0,2.0,1.1,.62);for(let r=0;r<2;r++){bx(bs,-.94,.94,.1+r*.5,.52+r*.5,-.24,.32,'#2a1a10');let x=-.9;while(x<.84){const w=.05+Math.random()*.07,h=.26+Math.random()*.13;mk(gBox(),['#c83838','#3878c8','#e8b830','#3a8a4a','#7a4ac8','#e8e0d0','#e87030'][Math.floor(Math.random()*7)],bs,x+w/2,.1+r*.5+h/2,.16,w,h,.26);x+=w+.006}}
 mk(gSph(),mat('#3a8a9a',{sh:60}),bs,-.6,1.24,0,.13,.15,.13);mk(gBox(),'#e8e0d0',bs,.5,1.13,0,.3,.06,.22);mk(gBox(),'#c83838',bs,.5,1.19,0,.26,.05,.2);
 /* the couch */
 const co=grp(g,4.45,0,-7.75);const cc='#5a7a9a';[[0,.26,0,1.5,.3,3.1],[.52,.6,0,.44,.74,3.1],[-.05,.5,-1.42,1.4,.5,.3],[-.05,.5,1.42,1.4,.5,.3]].forEach(b=>{const m=mk(gBox(),cc,co,b[0],b[1],b[2],b[3],b[4],b[5]);m.geometry=GEO.rb||(GEO.rb=roundBox(1,1,1,.12))});
 [-.86,0,.86].forEach((z,i)=>{const m=mk(gBox(),shade(cc,1.12),co,-.1,.5,z,1.05,.2,.84);m.geometry=GEO.pil||(GEO.pil=roundBox(1,1,1,.45));const b=mk(gBox(),shade(cc,1.08),co,.3,.82,z,.24,.5,.84);b.geometry=GEO.pil});
 const pl=mk(gBox(),'#e8b830',co,.12,.72,1.02,.34,.34,.14,0,.4,.3);pl.geometry=GEO.pil;mk(gBox(),'#c85a3a',co,-.3,.63,-.9,.7,.05,.8,0,.2);
 /* TV stand and the TV: the game is on */
 const tv=grp(g,-4.85,0,-7.8);mk(gBox(),'#3a2a1c',tv,0,.3,0,.6,.6,2.3);mk(gBox(),'#2a1c12',tv,.31,.3,-.55,.01,.44,1.0);mk(gBox(),'#2a1c12',tv,.31,.3,.55,.01,.44,1.0);mk(gBox(),'#1a1a1e',tv,-.1,.66,0,.2,.1,.6);
 const board=makeBoard('tv');mk(gBox(),'#101014',tv,-.14,1.32,0,.07,1.12,1.94);const sm=new T3.Mesh(new T3.PlaneGeometry(1.84,1.02),tmat(board.t,{basic:1}));sm.position.set(-.1,1.32,0);sm.rotation.y=Math.PI/2;tv.add(sm);const tvg=glow(tv,.5,1.3,0,3.4,'#6a8aff',.16);
 mk(gBox(),'#30a898',tv,.1,.63,.7,.12,.04,.22,0,.3);mk(gBox(),mat('#9fe8ff',{e:'#5ac8e8',ei:.8}),tv,.1,.652,.7,.07,.005,.1,0,.3); /* the Pocket Lantern, left on the stand */
 /* a plant, a floor lamp, Louie's bed, the coffee table shoved against the wall */
 const pt=grp(g,-4.6,0,-9.7);mk(gCyl(1,.75,12),'#c86a40',pt,0,.25,0,.26,.5,.26);for(let i=0;i<9;i++){const a=i/9*6.28;mk(gSph(),mat(i%2?'#2f7a3a':'#3a8a44'),pt,Math.cos(a)*.26,.8+(i%3)*.22,Math.sin(a)*.26,.2,.07,.34,(i%3)*.4-.4,a,0)}
 const lp=grp(g,4.6,0,-5.5);mk(gCyl(1,1,12),'#2a2a2e',lp,0,.02,0,.2,.04,.2);mk(gCyl(1,1),'#2a2a2e',lp,0,.85,0,.02,1.7,.02);mk(gCyl(.6,1,14),mat('#f4e2b8',{e:'#ffd890',ei:.7,ds:1}),lp,0,1.74,0,.28,.36,.28);const lg=glow(lp,0,1.7,0,3.0,'#ffd890',.42);
 const bed=grp(g,-4.25,0,-1.35);mk(gCyl(1,1.1,18),'#8a5a3a',bed,0,.09,0,.56,.18,.46);mk(gCyl(1,1,18),'#e8d8b8',bed,0,.16,0,.42,.07,.33);mk(gCap(.03,.16),'#f4f0e0',bed,.1,.22,.05,1,1,1,0,.5,1.5708);
 const nm=new T3.Mesh(new T3.PlaneGeometry(.5,.14),tmat(ctex(128,36,(c)=>{c.fillStyle='#8a5a3a';c.fillRect(0,0,128,36);c.fillStyle='#fff0d8';c.font='900 28px Impact,sans-serif';c.textAlign='center';c.fillText('LOUIE',64,28)})));nm.position.set(.3,.1,.44);nm.rotation.y=.5;bed.add(nm);
 const ct=grp(g,-4.5,0,-4.2);mk(gBox(),'#7a5232',ct,0,.4,0,.9,.06,1.6);[[-.38,-.72],[.38,-.72],[-.38,.72],[.38,.72]].forEach(p=>mk(gBox(),'#5a3a22',ct,p[0],.19,p[1],.06,.38,.06));mk(gBox(),'#d8c8a8',ct,0,.45,.3,.46,.045,.46,0,.3);mk(gCyl(1,1),'#f4f4f4',ct,-.1,.48,-.4,.045,.1,.045);mk(gBox(),'#1a1a1e',ct,.2,.44,-.3,.06,.02,.2,0,-.4);
 /* Gary's three hundred game, on the shelf, and a notice from the H.O.A. Tribunal */
 mk(gCyl(1,.6,10),mat('#f0c030',{sh:90,spec:0xffeeaa}),bs,0,1.27,.02,.07,.13,.07);mk(gCyl(1,1,10),mat('#f0c030',{sh:90}),bs,0,1.17,.02,.025,.08,.025);mk(gBox(),'#3a2a1a',bs,0,1.13,.02,.16,.05,.12);
 const tp=new T3.Mesh(new T3.PlaneGeometry(.15,.04),tmat(ctex(128,34,(c)=>{c.fillStyle='#f0c030';c.fillRect(0,0,128,34);c.fillStyle='#3a2a1a';c.font='900 22px Impact,sans-serif';c.textAlign='center';c.fillText('300 · GUTTER LANES',64,25)})));tp.position.set(0,1.13,.081);bs.add(tp);
 const hoa=new T3.Mesh(new T3.PlaneGeometry(.5,.66),tmat(ctex(200,264,(c)=>{c.fillStyle='#fbfbf4';c.fillRect(0,0,200,264);c.fillStyle='#b02020';c.fillRect(0,0,200,44);c.fillStyle='#fff';c.textAlign='center';c.font='900 26px Impact,sans-serif';c.fillText('H.O.A. TRIBUNAL',100,32);c.fillStyle='#1a1a22';c.font='900 34px Impact,sans-serif';c.fillText('NOTICE',100,92);c.font='bold 19px Arial';['NO BUNTING','INDOORS.','THIS IS THE','THIRD NOTICE.'].forEach((l,i)=>c.fillText(l,100,134+i*28))})));hoa.position.set(A.hw-.02,1.5,-3.2);hoa.rotation.y=-Math.PI/2;g.add(hoa);
 /* the ceiling, with the fan and the lantern */
 const cp=new T3.Mesh(new T3.PlaneGeometry(A.hw*2,len),mat('#f0ece2'));cp.rotation.x=Math.PI/2;cp.position.set(0,H,(A.back-A.depth)/2);ceil.add(cp);
 const fan=grp(ceil,0,H-.26,-4.2);mk(gCyl(1,1),'#3a2a1c',ceil,0,H-.12,-4.2,.03,.24,.03);mk(gCyl(1,1,12),'#3a2a1c',fan,0,0,0,.12,.1,.12);for(let i=0;i<4;i++){const b=mk(gBox(),'#6a4a2e',fan,Math.cos(i*1.5708)*.6,0,Math.sin(i*1.5708)*.6,.9,.02,.17,0,-i*1.5708,.12)}
 mk(gSph(),mat('#fff2c8',{e:'#ffe9a8',ei:1}),ceil,0,H-.4,-4.2,.1,.08,.1);glow(ceil,0,H-.4,-4.2,1.6,'#ffe2a0',.6);
/* behind the plate: the fireplace with the lantern on the mantel, the house rule in a frame, and the coats on their hooks in the six places' colours */
 backArt(g,3.0,2.3,-.6,1.15,A.back-.02,(c,W,H)=>{c.fillStyle='#8fae9a';c.fillRect(0,0,W,H);c.fillStyle='#8a4a3a';c.fillRect(W*.1,H*.42,W*.8,H*.58);c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=3;for(let y=H*.42;y<H;y+=H*.06)for(let x=W*.1+((y/(H*.06)|0)%2?0:W*.05);x<W*.9;x+=W*.1)c.strokeRect(x,y,W*.1,H*.06);
  c.fillStyle='#14100e';c.fillRect(W*.3,H*.62,W*.4,H*.38);const gr=c.createRadialGradient(W*.5,H*.93,4,W*.5,H*.9,W*.2);gr.addColorStop(0,'#fff0a0');gr.addColorStop(.4,'#ff9a2a');gr.addColorStop(1,'rgba(255,90,20,0)');c.fillStyle=gr;c.fillRect(W*.3,H*.62,W*.4,H*.38);
  c.fillStyle='#5a3a22';c.fillRect(W*.05,H*.38,W*.9,H*.05);c.fillStyle='#3a2a1c';c.fillRect(W*.465,H*.2,W*.07,H*.18);c.fillStyle='#ffe9a8';c.fillRect(W*.475,H*.23,W*.05,H*.12);c.fillStyle='#e8b830';[[.2,.3],[.28,.33],[.72,.31],[.8,.34]].forEach(q=>{c.fillRect(W*q[0],H*q[1],W*.035,H*(.38-q[1]))});
  words(c,'THE LANTERN STAYS ON THE MANTEL',W*.5,H*.1,36,'#14100e')});
 backArt(g,1.3,.8,2.3,1.6,A.back-.02,(c,W,H)=>{c.fillStyle='#5a3a22';c.fillRect(0,0,W,H);c.fillStyle='#f4f0e0';c.fillRect(W*.05,H*.08,W*.9,H*.84);words(c,'HOUSE RULE',W/2,H*.24,70,'#8a2a22');words(c,'SHOES OFF.',W/2,H*.5,110,'#14100e');words(c,"LOUIE'S BED IS NOT A BASE.",W/2,H*.76,60,'#14100e')});
 backArt(g,1.9,1.5,3.9,.95,A.back-.02,(c,W,H)=>{c.fillStyle='#8fae9a';c.fillRect(0,0,W,H);c.fillStyle='#5a3a22';c.fillRect(W*.04,H*.08,W*.92,H*.05);PLACES.forEach((q,i)=>{const x=W*(.1+i*.155);c.fillStyle='#3a2a1c';c.fillRect(x+W*.045,H*.1,W*.012,H*.06);c.fillStyle=q[1];c.beginPath();c.moveTo(x,H*.2);c.lineTo(x+W*.1,H*.2);c.lineTo(x+W*.12,H*.78);c.lineTo(x-W*.02,H*.78);c.closePath();c.fill();c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x+W*.046,H*.2,W*.008,H*.58)});
  c.fillStyle='#2a2a30';for(let i=0;i<7;i++)c.fillRect(W*(.06+i*.13),H*(.9+(i%2)*.03),W*.09,H*.05)});
 lanternString(g,[-A.hw+.05,2.45,-A.depth+.05],[1.2,2.45,-A.depth+.05],9,.14,false);
 for(let i=0;i<4;i++)baseProp(g,i,'pillow');mk(gBox(),'#3a6ad0',g,MOUND.x,.01,MOUND.z-.1,.6,.02,.06);
 const lights=[new T3.HemisphereLight(0xfff0dc,0x6a5038,.7),new T3.DirectionalLight(0xfff4e0,.55)];lights[1].position.set(-3,6,4);
 const p1=new T3.PointLight(0xffd090,.9,12,1.5);p1.position.set(4.3,1.8,-5.5);const p2=new T3.PointLight(0xffe6c0,.7,14,1.5);p2.position.set(0,2.2,-4);lights.push(p1,p2);
 const crowd=sprouts(g,i=>[4.92,.97,-8.85+i*.44],-Math.PI/2),D=dressLiving(A,g,ceil,crowd);
 /* twenty-first pass. The robot hoover does its rounds down the first-base side. The clock on the wall keeps time. The coffee table is in play.
    And evening turns to night in the window, so the lamp and the TV light the room by the end. */
 const hoov=grp(g,4.5,0,-1.2);mk(gCyl(1,1,20),'#2a2a30',hoov,0,.045,0,.19,.09,.19);mk(gCyl(1,1,20),'#4a4a52',hoov,0,.092,0,.15,.01,.15);mk(gCyl(1,1,12),mat('#7ae86a',{e:'#3ad84a',ei:1}),hoov,0,.1,.1,.03,.01,.03);
 const ck=grp(g,-A.hw+.08,1.78,-2.6);mk(gBox(),'#5a3a22',ck,0,0,0,.1,.52,.34);mk(gCyl(1,1,16),'#f4f0e0',ck,.056,.09,0,.11,.012,.11,0,0,1.5708);mk(gBox(),'#1a1a1e',ck,.064,.12,0,.006,.08,.012);
 const pend=grp(ck,.03,-.26,0);mk(gBox(),'#c8962a',pend,0,-.16,0,.012,.32,.02);mk(gCyl(1,1,12),'#e8b830',pend,0,-.33,0,.05,.014,.05,0,0,1.5708);
 const night=new T3.Mesh(new T3.PlaneGeometry(3.0,1.35),new T3.MeshBasicMaterial({color:0x080c22,transparent:true,opacity:0}));night.position.set(3+wx,1.575,wz+.035);g.add(night);
 return{g,ceil,lights,board,crowd,bg:'#1a1410',base:'pillow',
  react:D.react,tick(t){D.tick(t);fan.rotation.y=t*2.2;tvg.material.opacity=.14+Math.sin(t*7)*.02+Math.sin(t*1.3)*.03;const u=(t*.11)%2,f=u<1?u:2-u;hoov.position.set(RMX(A,4.5)+Math.sin(t*.9)*.12,0,-1.2-3.5*f);hoov.rotation.y=t*.8;pend.rotation.x=Math.sin(t*3.1)*.36},
  mood(k){night.material.opacity=k*.8;lights[0].intensity=.7-.24*k;lights[1].intensity=.55-.3*k;p1.intensity=.9+.5*k;lg.material.opacity=.42+.3*k;D.mood(k)}}}
};

/* =====================================================================
   THE ROOMS, LIVED IN (thirty-seventh pass, swarm). Set dressing and life for the space the widening left. The ball goes through none of
   it: what the ball hits is ARENAS.obs in core.js, untouched. Everything new sits in one group per room marked keep, placed against the
   walls where they are now, so view.js does not carry it out a second time. Words on signs: CANON where the comment says so, copied as
   written from the source named; everything else (the layout, the props, the jokes marked ours) is ours.
   ===================================================================== */
const IMP='Impact,"Arial Black",sans-serif',HAND='"Comic Sans MS","Marker Felt",cursive';
function keepG(p){const d=grp(p);d.userData.keep=1;return d}
/* text that shrinks to the width it is given */
function tx(c,t,x,y,px,col,mw,f,al){f=f||IMP;const w0=f===HAND?'bold ':'900 ';c.font=w0+px+'px '+f;if(mw){const w=c.measureText(t).width;if(w>mw)c.font=w0+Math.floor(px*mw/w)+'px '+f}c.fillStyle=col;c.textAlign=al||'center';c.textBaseline='middle';c.fillText(t,x,y)}
/* a flat thing with a painted face, cut out by alpha so it needs no sorting */
function plate(p,w,h,x,y,z,ry,fn,o){o=o||{};const px=o.px||256,t=ctex(px,Math.max(8,Math.round(px*h/w)),fn),m=new T3.Mesh(new T3.PlaneGeometry(w,h),o.basic?new T3.MeshBasicMaterial({map:t,alphaTest:.35}):new T3.MeshLambertMaterial({map:t,alphaTest:.35}));
 if(o.e){m.material.emissive=new T3.Color(o.e);m.material.emissiveMap=t;m.material.emissiveIntensity=o.ei||1}if(o.ds)m.material.side=T3.DoubleSide;m.position.set(x,y,z);m.rotation.y=ry||0;m.rotation.z=o.rz||0;p.add(m);return m}
/* on a wall where it is now: s is L R B or F; u runs along the wall (z on the sides, x on the ends) */
function onWall(p,A,s,u,y,w,h,fn,o){const e=.035+((o&&o.off)||0);return s==='L'?plate(p,w,h,-A.hw+e,y,u,Math.PI/2,fn,o):s==='R'?plate(p,w,h,A.hw-e,y,u,-Math.PI/2,fn,o):s==='B'?plate(p,w,h,u,y,-A.depth+e,0,fn,o):plate(p,w,h,u,y,A.back-e,Math.PI,fn,o)}
function tapes(c,W){c.fillStyle='rgba(244,236,200,.9)';[[16,.5],[W-16,-.5]].forEach(q=>{c.save();c.translate(q[0],9);c.rotate(-q[1]);c.fillRect(-15,-6,30,12);c.restore()})}
/* bunting in the sprouts' colours and order (EMBER PEB DEW ZIP LEAF LUCKY). The league is named for it. (ours) */
let _flagG;function flagGeo(){if(_flagG)return _flagG;const q=new T3.BufferGeometry();q.setAttribute('position',new T3.Float32BufferAttribute([-.5,0,0,.5,0,0,0,-1,0],3));q.computeVertexNormals();return _flagG=q}
function bunting(p,a,b,n,sag,fw,fh){const pts=[];for(let i=0;i<=n;i++){const t=i/n;pts.push(new T3.Vector3(lerp(a[0],b[0],t),lerp(a[1],b[1],t)-Math.sin(t*Math.PI)*sag,lerp(a[2],b[2],t)))}
 p.add(new T3.Line(new T3.BufferGeometry().setFromPoints(pts),new T3.LineBasicMaterial({color:0xf4f0e0})));const ry=-Math.atan2(b[2]-a[2],b[0]-a[0]);
 for(let i=1;i<n;i++){const v=pts[i];mk(flagGeo(),mat(SPROUTC[(i-1)%6][0],{ds:1}),p,v.x,v.y,v.z,fw||.24,fh||.3,1,0,ry)}}
/* a cat (ours). Sits, swishes, watches the ball, and takes a foul personally */
function cat(p,x,y,z,ry,col,col2){const c=grp(p,x,y,z);c.rotation.y=ry;const bd=grp(c);mk(gSph(),col,bd,0,.12,-.03,.11,.12,.15);mk(gSph(),col2||shade(col,1.3),bd,0,.12,.07,.07,.09,.06);[-1,1].forEach(s=>mk(gSph(),col,bd,s*.055,.03,.08,.035,.03,.055));
 const hd=grp(c,0,.27,.06);mk(gSph(),col,hd,0,0,0,.09,.078,.082);[-1,1].forEach(s=>{mk(gCyl(0,1,4),col,hd,s*.048,.078,-.01,.032,.065,.026,0,.785,s*-.2);mk(gSph(),'#c8e040',hd,s*.034,.012,.07,.019,.02,.012);mk(gSph(),'#101010',hd,s*.034,.012,.079,.006,.016,.005)});mk(gSph(),'#e88a9a',hd,0,-.016,.082,.011,.008,.006);
 const tl=grp(c,0,.06,-.16);mk(gCap(.022,.22),col,tl,0,.13,0);tl.rotation.x=-.5;return{g:c,hd,tl}}
/* a small bird (ours): sits on a line, pecks, and leaves when the ball comes */
function bird(p,col){const b=grp(p);mk(gSph(),col,b,0,.06,0,.06,.055,.085);mk(gSph(),col,b,0,.11,.05,.042);mk(gCyl(0,1,5),'#e8a020',b,0,.11,.1,.012,.04,.012,1.5708);mk(gBox(),shade(col,.7),b,0,.07,-.1,.05,.012,.08,.3);mk(gSph(),'#101010',b,.03,.12,.07,.008);mk(gSph(),'#101010',b,-.03,.12,.07,.008);
 const w=[-1,1].map(s=>{const q=grp(b,s*.05,.08,0);mk(gBox(),shade(col,.8),q,s*.07,0,0,.14,.01,.07);q.visible=false;return q});return{g:b,w}}
/* moths, bugs, butterflies: one draw call for the lot */
function swarm(p,n,col,sz){const pos=new Float32Array(n*3),ge=new T3.BufferGeometry();ge.setAttribute('position',new T3.BufferAttribute(pos,3));const pt=new T3.Points(ge,new T3.PointsMaterial({color:col,size:sz||.035,sizeAttenuation:true}));pt.frustumCulled=false;p.add(pt);return{pt,pos,ge}}
/* puffs of steam from a point: a handful of soft sprites going round a loop */
let _puff;function PUFFT(){return _puff||(_puff=ctex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.5,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}))}
function steam(p,x,y,z,n,dir){const s=[];for(let i=0;i<n;i++){const sp=new T3.Sprite(new T3.SpriteMaterial({map:PUFFT(),transparent:true,opacity:0,depthWrite:false}));sp.position.set(x,y,z);p.add(sp);s.push(sp)}
 return(t,amt)=>{for(let i=0;i<n;i++){const u=(t*.55+i/n)%1,sp=s[i];sp.position.set(x+dir[0]*u+Math.sin(t*2+i)*.03*u,y+dir[1]*u,z+dir[2]*u);sp.scale.setScalar(.06+u*.32);sp.material.opacity=(1-u)*u*2.2*amt}}}
const wrapA=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};

/* THE CROWD, ALIVE (ours). The view bounces each sprout's group with the cheer; inside it is a body the room moves. They watch the ball,
   lean in on the windup, take turns waving between pitches, duck when it comes their way, put their hands on their heads at a strikeout,
   and hold up cards: HOMER! on a home run, a K, RUN when one scores, GG at the end. */
const CRP=[1.25,.7,1,1.6,.9,1.1];/* how quick each one is: EMBER runs hot, PEB is a stone, ZIP is the fast one */
function crowdCtl(cr){const S={V:null,t:0,lt:0,gr:-9,dk:-9,cu:-9},wp=cr.map(()=>new T3.Vector3()),dk=cr.map(()=>-9),hy=cr.map(()=>0);let ready=false,ord=cr.map((c,i)=>i);
 /* a word is spelled left to right as it is seen from the plate, whichever wall they are on */
 const show=(w,d)=>{ord.forEach((i,k)=>{const sp=cr[i],c=sp.userData.card,l=w[k]||'';if(!c)return;c.visible=!!l;if(l){const g=c.userData.cv.getContext('2d');g.clearRect(0,0,64,80);g.fillStyle='#fbf8ee';g.fillRect(2,2,60,76);g.strokeStyle=SPROUTC[i][1];g.lineWidth=6;g.strokeRect(5,5,54,70);tx(g,l,32,43,l.length>1?32:58,l==='K'?'#c82020':'#14100e',52);c.material.map.needsUpdate=true}});S.cu=S.t+d};
 return{V:()=>S.V,react(e,V){S.V=V;const t=S.t,k=e.e;
   if(k==='hr')show(['H','O','M','E','R','!'],3.4);else if(k==='super')show(['S','U','P','E','R','!'],2.4);else if(k==='score'&&S.cu<t)show(['','R','U','N','!',''],1.8);
   else if(k==='k'){show(['','','','K','',''],2.6);S.gr=t+1.8}else if(k==='final')show(['','G','G','','',''],8);
   else if(k==='strike'&&e.how==='whiff')S.gr=t+1.2;else if(k==='hbp')S.gr=t+1.5;else if(k==='foul'||k==='wild'||k==='clank'||k==='ceiling')S.dk=t+.8},
  tick(t){const dt=clamp(t-S.lt,0,.1);S.lt=t;S.t=t;const V=S.V,G=V&&V.G,ch=V?Math.min(1.6,V.cheer||0):0,ph=G?G.phase:'',B=G&&G.ball;
   if(!ready){cr.forEach((sp,i)=>{sp.getWorldPosition(wp[i]);hy[i]=Math.atan2(-wp[i].x,2-wp[i].z)});ord=cr.map((c,i)=>i).sort((a,b)=>Math.atan2(wp[a].x,-wp[a].z)-Math.atan2(wp[b].x,-wp[b].z));ready=t>.5}
   if(S.cu>-9&&S.cu<t){cr.forEach(sp=>{if(sp.userData.card)sp.userData.card.visible=false});S.cu=-9}
   const live=ph==='live',hush=ph==='windup'||ph==='delivery'||ph==='flight',gro=S.gr>t,card=S.cu>t,idle=ph==='select'||ph==='dead'||ph==='call'||ph==='switch',wv=Math.floor(t/2.4)%6,ease=1-Math.exp(-dt*9);
   for(let i=0;i<cr.length;i++){const sp=cr[i],u=sp.userData,b=u.b;if(!b)continue;const q=CRP[i],st=u.st;
    let aim=Math.sin(t*.4*q+i*2)*.5,lean=0,sq=0,aL=-.35,aR=-.35,rz=Math.sin(t*(.9+q*.4)+i*1.3)*.07;
    if(B&&(live||hush)){const dx=(hush?0:B.x)-wp[i].x,dz=(hush?0:B.z)-wp[i].z;aim=clamp(wrapA(Math.atan2(dx,dz)-sp.rotation.y),-1.3,1.3);if(live&&B.y>.12&&dx*dx+dz*dz<2.4)dk[i]=t+.7}
    if(hush){lean=.28;aL=aR=.1}
    if(idle&&wv===i&&!gro){aR=2.4+Math.sin(t*10)*.5;aim=-sp.rotation.y*.6}
    if(ch>.25){const a=2.5+Math.sin(t*(7+q*3)+i)*.5;aL=aR=lerp(-.35,a,Math.min(1,ch*1.4));lean=-.12;rz*=2}
    if(gro){aL=aR=2.8;lean=-.3;rz=Math.sin(t*2.4+i)*.16}
    const held=card&&u.card&&u.card.visible;if(held){aL=aR=2.95;lean=0}else if(ch>1.1)aim=0;
    if(dk[i]>t){sq=1;aL=aR=2.2}else if(S.dk>t)sq=.35;
    st[0]+=(lean-st[0])*ease;st[1]+=(sq-st[1])*Math.min(1,ease*2);st[2]+=(aL-st[2])*ease;st[3]+=(aR-st[3])*ease;st[4]+=(aim-st[4])*ease*.6;
    b.rotation.set(st[0],held?wrapA(hy[i]-sp.rotation.y):st[4],rz);/* a card is held still, face out to the plate, even while the rest spin */b.position.y=-st[1]*.06;const s=1.3;b.scale.set(s*(1+st[1]*.18),s*(1-st[1]*.4),s*(1+st[1]*.18));u.arm[0].rotation.z=-st[2];u.arm[1].rotation.z=st[3]}}}}

/* ================= THE BASEMENT, lived in ================= */
function dressBasement(A,g,ceil,crowd,lights){const d=keepG(g),dc=keepG(ceil),H=A.ceil+.25;
 /* a red and yellow band round the blocks at waist height, the way a basement is painted when somebody means it (ours) */
 [-1,1].forEach(s=>{bx(d,s*(A.hw-.004),s*(A.hw-.018),.74,.86,-A.depth,A.back,'#c8402e');bx(d,s*(A.hw-.004),s*(A.hw-.018),.86,.9,-A.depth,A.back,'#f0b020')});
 /* DRAIN DADDIES, the rival, on Marcus's wall. CANON: Brick's tag "DRAIN DADDIES. ALL GAS, BRO." and his moves FREE ESTIMATE, SEE ONE, SEND ONE (moves.js). The J in marker is ours (Marcus's word). */
 onWall(d,A,'L',-10.1,1.5,1.1,1.36,(c,W,H)=>{c.fillStyle='#1c8a94';c.fillRect(0,0,W,H);c.fillStyle='#f4f0e0';c.fillRect(9,9,W-18,H-18);c.fillStyle='#20a0a8';c.fillRect(16,16,W-32,H*.33);
  tx(c,'DRAIN',W/2,H*.11,52,'#fff',W-44);tx(c,'DADDIES',W/2,H*.255,60,'#fff',W-44);
  c.fillStyle='#e8b830';c.fillRect(W/2-6,H*.4,12,H*.17);c.fillStyle='#c83030';c.beginPath();c.ellipse(W/2,H*.6,48,30,0,Math.PI,0);c.fill();c.fillRect(W/2-48,H*.6-2,96,8);
  tx(c,'ALL GAS, BRO.',W/2,H*.71,36,'#14100e',W-44);tx(c,'FREE ESTIMATE',W/2,H*.8,30,'#c83030',W-44);tx(c,'SEE ONE, SEND ONE',W/2,H*.88,24,'#14100e',W-44);tapes(c,W);
  c.save();c.translate(W*.76,H*.5);c.rotate(-.25);tx(c,'J',0,0,130,'rgba(24,18,16,.82)',0,HAND);c.restore()});
 /* Marcus's sheet off the podcast, taped up. CANON: Bobby's special READ ME YOUR TRANSACTIONS. and Marcus's sheet in pod.js (POD.marcus), copied line for line. The note at the bottom is Marcus's canon line. */
 const sheet=(typeof POD!=='undefined'&&POD.marcus&&POD.marcus[0])||'COIN FLIP (RENT)=-1,850;VAN, 29% APR=-640/MO;HOT TUB "WATER FEATURE"=-4,000;"I GOT A GUY"=-???';
 onWall(d,A,'L',-11.75,1.42,.74,.96,(c,W,H)=>{c.fillStyle='#fbfbf4';c.fillRect(0,0,W,H);c.fillStyle='#ff2e88';c.fillRect(0,0,W,46);tx(c,'READ ME YOUR TRANSACTIONS.',W/2,24,26,'#fff',W-16);c.strokeStyle='rgba(60,90,200,.3)';c.lineWidth=2;for(let y=60;y<H;y+=26){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  sheet.split(';').forEach((l,i)=>{const q=l.split('=');tx(c,q[0],10,76+i*44,19,'#1a1a22',W*.62,'Arial','left');tx(c,q[1]||'',W-10,76+i*44,21,'#c82020',W*.3,IMP,'right')});
  tx(c,"IT'S A WATER FEATURE.",W/2,H-34,24,'#1a2a8a',W-20,HAND);tapes(c,W)},{rz:.03});
 /* THE JAR, on a shelf of its own. CANON: "Rule one: do not touch the jar." (Marcus's garage, The Seep / Outdoor Cat). The jar of betting money is from the same place. */
 bx(d,A.hw-.3,A.hw,1.2,1.24,-12.8,-11.7,'#8a6a44');[-12.7,-11.8].forEach(z=>bx(d,A.hw-.06,A.hw,1.04,1.2,z-.02,z+.02,'#6a5030'));
 const jar=grp(d,A.hw-.16,1.24,-12.25);mk(gCyl(1,1,14),'#4a9a4a',jar,0,.1,0,.085,.16,.085);mk(gCyl(1,1,14),mat('#d8f0e8',{op:.38}),jar,0,.13,0,.1,.26,.1);mk(gCyl(1,1,14),'#d8a020',jar,0,.27,0,.105,.03,.105);mk(gBox(),'#3a8a3a',jar,.03,.2,.02,.05,.03,.012,0,.4,.6);
 onWall(d,A,'R',-12.25,1.72,1.0,.36,(c,W,H)=>{c.fillStyle='#f4f0e0';c.fillRect(0,0,W,H);c.strokeStyle='#c82020';c.lineWidth=8;c.strokeRect(5,5,W-10,H-10);tx(c,'RULE ONE:',W/2,H*.3,30,'#c82020',W-30);tx(c,'DO NOT TOUCH THE JAR.',W/2,H*.68,34,'#14100e',W-30)});
 /* the breaker panel. The labels are ours. */
 bx(d,A.hw-.09,A.hw,1.08,1.86,-10.62,-10.08,'#8a8e94');onWall(d,A,'R',-10.35,1.47,.5,.74,(c,W,H)=>{c.fillStyle='#9a9ea4';c.fillRect(0,0,W,H);c.fillStyle='#f4f0e0';c.fillRect(14,14,W-28,H-28);
  ['WASHER','DRYER','WATER FEATURE','BULBS (ALL)','THE FAN','?','DO NOT','ALSO ?','LANTERN','THE JAR'].forEach((l,i)=>{const y=40+i*31;c.fillStyle='#2a2a30';c.fillRect(24,y-9,26,18);c.fillStyle=i===6?'#c82020':'#e8e8e4';c.fillRect(i%3?28:40,y-6,8,12);tx(c,l,W-24,y,18,'#1a2a8a',W-86,HAND,'right')})},{off:.055});
 /* the dartboard by the stairs, and the darts, which are all in the wall (ours) */
 onWall(d,A,'L',1.05,1.58,.56,.56,(c,W)=>{const r=W/2;[['#14100e',1],['#e8dcb8',.86],['#14100e',.74],['#c83030',.6],['#e8dcb8',.46],['#2a8a4a',.3],['#c83030',.12]].forEach(q=>{c.fillStyle=q[0];c.beginPath();c.arc(r,r,r*q[1]-2,0,6.3);c.fill()});tx(c,'J',r,r+2,30,'#f4f0e0',0,HAND)});
 [[.62,1.9],[1.5,1.22],[1.7,1.85]].forEach(q=>{mk(gCyl(1,1,6),'#e8b830',d,-A.hw+.08,q[1],q[0],.012,.13,.012,0,0,1.5708);mk(gBox(),'#c83030',d,-A.hw+.16,q[1],q[0],.035,.05,.005)});
 /* the cartridge poster. CANON: the six sprouts in their order and colours (Sprouts) and Erin's line "Show them the light." */
 onWall(d,A,'R',.55,1.48,.9,1.2,(c,W,H)=>{c.fillStyle='#14304a';c.fillRect(0,0,W,H);c.fillStyle='#ffd23a';c.fillRect(0,0,W,58);tx(c,'POCKET LANTERN',W/2,30,40,'#14100e',W-20);
  const gr=c.createRadialGradient(W/2,H*.42,4,W/2,H*.42,W*.42);gr.addColorStop(0,'rgba(255,233,168,.95)');gr.addColorStop(1,'rgba(255,180,60,0)');c.fillStyle=gr;c.fillRect(0,58,W,H*.6);
  ['EMBER','PEB','DEW','ZIP','LEAF','LUCKY'].forEach((n,i)=>{const x=W*(.13+i*.148),y=H*.66;c.fillStyle=SPROUTC[i][0];c.beginPath();c.arc(x,y,17,0,6.3);c.fill();c.fillStyle='#fff';c.fillRect(x-7,y-5,5,6);c.fillRect(x+2,y-5,5,6);c.fillStyle='#58c048';c.fillRect(x-1,y-30,3,12);tx(c,n,x,y+30,15,'#f4f0e0',W*.14)});
  tx(c,'SHOW THEM THE LIGHT.',W/2,H*.88,30,'#ffd23a',W-24);tapes(c,W)});
 /* bunting along the joists */
 bunting(dc,[-A.hw+.1,A.ceil-.01,-2.6],[A.hw-.1,A.ceil-.01,-2.6],19,.16);bunting(dc,[-A.hw+.1,A.ceil-.01,-10.6],[A.hw-.1,A.ceil-.01,-10.6],19,.16);
 /* LIFE. The pipe Marcus says is fine has a valve, and the valve has opinions: it puffs. */
 mk(gTor(.18),'#c83030',dc,-1.3,A.ceil-.06,-11.4,.07,.07,.07,0,0,0);mk(gCyl(1,1,8),'#8a8a8e',dc,-1.3,A.ceil-.13,-11.4,.025,.12,.025);const puff=steam(dc,-1.22,A.ceil-.1,-11.4,5,[.5,-.25,.1]);
 /* moths at the bulbs */
 const mo=swarm(dc,7,'#f4ead0',.04),moC=[[0,A.ceil-.3,-1.2],[-.4,A.ceil-.3,-5.6],[.6,A.ceil-.3,-9.4]];
 /* a spider on a thread from the joists, who goes back up when the ball comes near */
 const spx=2.4,spz=-11.8,sth=new T3.Line(new T3.BufferGeometry().setFromPoints([new T3.Vector3(0,0,0),new T3.Vector3(0,-1,0)]),new T3.LineBasicMaterial({color:0xd8d8d8}));sth.position.set(spx,A.ceil,spz);dc.add(sth);
 const spi=grp(dc,spx,A.ceil-.5,spz);mk(gSph(),'#1a1414',spi,0,0,0,.035,.03,.04);for(let i=0;i<4;i++)[-1,1].forEach(s=>mk(gBox(),'#1a1414',spi,s*.04,0,-.03+i*.02,.06,.006,.006,0,0,s*.5));let spy=.5,spUp=-9;
 /* the cat on the washer (ours) */
 const kt=cat(d,A.hw-.75,1.065,-8.7,-Math.PI/2,'#e8903a','#fff0d8');let ktK=-9;
 const C=crowdCtl(crowd);let T=0;
 return{C,react(e,V){C.react(e,V);if(e.e==='foul'||e.e==='clank'||e.e==='hr')ktK=T+1.5;if(e.e==='hr'||e.e==='ceiling')spUp=T+4},
  tick(t){T=t;C.tick(t);puff(t,.8);
   for(let i=0;i<7;i++){const c=moC[i%3],a=t*(2.2+i*.37)+i*2.1;mo.pos[i*3]=c[0]+Math.cos(a)*(.16+.05*Math.sin(t*3+i));mo.pos[i*3+1]=c[1]+Math.sin(a*1.7)*.07;mo.pos[i*3+2]=c[2]+Math.sin(a)*(.16+.05*Math.cos(t*2.6+i))}mo.ge.attributes.position.needsUpdate=true;
   const V=C.V(),G=V&&V.G,B=G&&G.ball;if(B&&G.phase==='live'&&Math.abs(B.x-spx)<1.4&&Math.abs(B.z-spz)<1.4)spUp=t+3;const want=spUp>t?.06:.45+Math.sin(t*.35)*.35;spy+=(want-spy)*(spUp>t?.2:.025);spi.position.y=A.ceil-spy;sth.scale.y=spy;spi.rotation.y=Math.sin(t*.7)*.6;
   kt.tl.rotation.z=Math.sin(t*(ktK>t?7:1.6))*(ktK>t?.7:.35);let hy=Math.sin(t*.3)*.5;if(B&&G.phase==='live'){hy=clamp(wrapA(Math.atan2(B.x-(A.hw-.75),B.z+8.7)+Math.PI/2),-1.2,1.2)}kt.hd.rotation.y+=(hy-kt.hd.rotation.y)*.12;kt.hd.rotation.z=ktK>t?Math.sin(t*20)*.05:0},
  mood(k){mo.pt.material.size=.04+.025*k}}}

/* ================= THE SIDE LOT, lived in ================= */
function dressSidelot(A,g,ceil,crowd){const d=keepG(g);
 /* THE GREAT LANTERN on its hill past the trees. CANON: the Great Lantern cracked and went dark when lil Bottie nuked the Data Center (Sproutwild).
    How it looks is ours. Light leaks out of the crack, more of it as the day goes. */
 mk(gSph(),'#4a8636',d,9,-10,-66,20,16.5,11);const gl=grp(d,9,6.2,-63);mk(gBox(),'#8a8078',gl,0,2.2,0,.9,4.4,.9);mk(gBox(),'#6a625c',gl,0,.2,0,1.8,.5,1.8);mk(gBox(),'#3a2a1a',gl,0,4.5,0,2.5,.3,2.5);mk(gBox(),'#3a2a1a',gl,0,7.8,0,2.7,.3,2.7);mk(gCyl(0,1,4),'#3a2a1a',gl,0,8.7,0,2.0,1.6,2.0,0,.785,0);mk(gTor(.16),'#3a2a1a',gl,0,9.75,0,.4,.4,.4);
 const crk=ctex(128,192,(c,W,H)=>{c.fillStyle='#4a3a2a';c.fillRect(0,0,W,H);c.strokeStyle='#ffe090';c.lineWidth=6;c.lineJoin='round';c.beginPath();let x=W*.56,y=0;c.moveTo(x,y);const r=[.3,-.4,.5,-.2,.35,-.45,.2,-.3];for(let i=0;y<H;i++){x+=r[i%8]*40;y+=22;c.lineTo(x,y)}c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(W*.6,H*.35);c.lineTo(W*.25,H*.5);c.lineTo(W*.15,H*.62);c.stroke()});
 const gm=new T3.MeshLambertMaterial({map:crk,emissive:new T3.Color('#ffc860'),emissiveMap:crk,emissiveIntensity:.45});const gls=new T3.Mesh(new T3.BoxGeometry(2.1,3.0,2.1),gm);gls.position.y=6.15;gl.add(gls);const glw=glow(gl,0,6.2,1.4,7,'#ffd890',0);
 /* GAS-N-GO, the canopy over the pumps, down the road. CANON: GAS-N-GO and AIR IS FREE (Gas Guy's super), GAS STATION SUSHI: IN STOCK (Vern's sheet, pod.js). */
 const gn=grp(d,-5.2,0,-31);[-2.4,2.4].forEach(x=>mk(gCyl(1,1,8),'#d8d8d8',gn,x,1.9,0,.14,3.8,.14));mk(gBox(),'#f4f4f0',gn,0,3.95,0,6.6,.45,3.6);
 plate(gn,6.6,.5,0,3.95,1.81,0,(c,W,H)=>{c.fillStyle='#c82020';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.fillRect(0,H*.82,W,H*.18);tx(c,'GAS-N-GO   ·   AIR IS FREE',W/2,H*.42,Math.round(H*.62),'#fff',W-30)},{px:512,basic:1});
 const gun=new T3.MeshBasicMaterial({color:0x605848});const gu=new T3.Mesh(new T3.PlaneGeometry(6.4,3.4),gun);gu.rotation.x=Math.PI/2;gu.position.y=3.72;gn.add(gu);
 [-1.2,1.2].forEach(x=>{mk(gBox(),'#e8e8e0',gn,x,.7,0,.5,1.4,.4);mk(gBox(),'#c82020',gn,x,1.3,.21,.5,.2,.01)});
 plate(gn,1.0,.62,3.6,2.6,1.2,-.2,(c,W,H)=>{c.fillStyle='#fbf8ee';c.fillRect(0,0,W,H);c.strokeStyle='#c82020';c.lineWidth=6;c.strokeRect(3,3,W-6,H-6);tx(c,'GAS STATION SUSHI',W/2,H*.32,30,'#14100e',W-20);tx(c,'IN STOCK',W/2,H*.7,52,'#c82020',W-20)},{basic:1});mk(gCyl(1,1,6),'#8a8a8a',gn,3.6,1.15,1.15,.04,2.3,.04);
 /* flyers stapled to the siding at the back: ours, apart from MAYOR GLENN's tag, MAYOR. AGAIN. AND AGAIN. (CANON) */
 onWall(d,A,'L',-12.95,1.42,.62,.8,(c,W,H)=>{c.fillStyle='#fbf8ee';c.fillRect(0,0,W,H);tx(c,'LOST',W/2,H*.13,56,'#c82020',W-20);tx(c,'ONE BALL',W/2,H*.3,40,'#14100e',W-20);c.strokeStyle='#14100e';c.lineWidth=4;c.beginPath();c.arc(W/2,H*.52,34,0,6.3);c.stroke();c.beginPath();c.arc(W/2-58,H*.52,40,-.6,.6);c.stroke();c.beginPath();c.arc(W/2+58,H*.52,40,2.54,3.74);c.stroke();
  tx(c,'LAST SEEN GOING',W/2,H*.75,26,'#14100e',W-20,HAND);tx(c,'OVER THIS FENCE',W/2,H*.85,26,'#14100e',W-20,HAND);c.fillStyle='#14100e';for(let i=0;i<6;i++)c.fillRect(8+i*(W-16)/6,H*.93,2,H*.07)},{rz:-.05});
 onWall(d,A,'L',-11.75,1.62,.8,.56,(c,W,H)=>{c.fillStyle='#1a3a8a';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.fillRect(8,8,W-16,H-16);c.fillStyle='#c82020';c.fillRect(8,H*.62,W-16,H*.3);tx(c,'MAYOR GLENN',W/2,H*.32,48,'#1a3a8a',W-30);tx(c,'MAYOR. AGAIN. AND AGAIN.',W/2,H*.77,28,'#fff',W-30)},{rz:.04});
 /* a notice from the H.O.A. on the neighbour's siding. CANON: THE H.O.A. TRIBUNAL; "The people versus the Mayor. Postponed." The rest is ours (the living room has the third notice). */
 onWall(d,A,'R',-11.4,1.36,.56,.74,(c,W,H)=>{c.fillStyle='#fbfbf4';c.fillRect(0,0,W,H);c.fillStyle='#b02020';c.fillRect(0,0,W,48);tx(c,'THE H.O.A. TRIBUNAL',W/2,25,28,'#fff',W-16);tx(c,'NOTICE',W/2,84,46,'#1a1a22',W-20);
  [['THE PEOPLE VERSUS THE MAYOR.','#1a1a22'],['POSTPONED.','#b02020'],['',''],['RE: THE BUNTING.','#1a1a22'],['FOURTH NOTICE.','#1a1a22']].forEach((l,i)=>tx(c,l[0],W/2,130+i*30,22,l[1],W-24,'Arial'));c.fillStyle='#9a9aa0';c.fillRect(W/2-14,4,28,5)});
 /* a kite somebody lost, in the tree past the fence (ours) */
 plate(d,.9,1.1,6.7,5.5,-23.7,.25,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#f0d020';c.beginPath();c.moveTo(W/2,0);c.lineTo(W,H*.4);c.lineTo(W/2,H);c.lineTo(0,H*.4);c.closePath();c.fill();c.fillStyle='#e84a8a';c.beginPath();c.moveTo(W/2,0);c.lineTo(W,H*.4);c.lineTo(W/2,H*.4);c.closePath();c.fill();c.beginPath();c.moveTo(0,H*.4);c.lineTo(W/2,H*.4);c.lineTo(W/2,H);c.closePath();c.fill()},{ds:1,rz:.4});
 const ktl=grp(d,6.55,5.0,-23.6);ktl.add(new T3.Line(new T3.BufferGeometry().setFromPoints([0,1,2,3,4].map(i=>new T3.Vector3(Math.sin(i)*.12,-i*.4,0))),new T3.LineBasicMaterial({color:0x303030})));[1,2,3].forEach(i=>mk(gBox(),SPROUTC[i*2-1][0],ktl,Math.sin(i)*.12,-i*.4,0,.12,.06,.02));
 /* LIFE. Birds on the lantern string, who leave when the ball comes and come back when it has gone. */
 const yAt=x=>3.3-Math.sin((x+A.hw-.05)/(2*A.hw-.1)*Math.PI)*.55,BRD=[-3.7,-2.95,1.9,4.3].map((x,i)=>{const b=bird(d,['#6a5a8a','#4a6aa0','#8a5a3a','#5a5a62'][i]);const h=[x,yAt(x)+.01,-7.4];b.g.position.set(h[0],h[1],h[2]);b.g.rotation.y=i%2?.3:-.3;return Object.assign(b,{h,f:-9,dir:i<2?-1:1})});
 /* a squirrel on the top of the fence, with somewhere to be */
 const sq=grp(d,0,A.fenceH,-A.depth-.02);mk(gSph(),'#9a6a40',sq,0,.07,0,.06,.06,.11);mk(gSph(),'#9a6a40',sq,0,.11,.1,.045);mk(gSph(),'#101010',sq,.025,.125,.135,.008);mk(gSph(),'#101010',sq,-.025,.125,.135,.008);const sqt=grp(sq,0,.07,-.1);mk(gSph(),'#b8885a',sqt,0,.1,-.04,.055,.12,.05);
 /* butterflies over the tomatoes */
 const BF=[0,1].map(i=>{const b=grp(d,0,0,0);mk(gBox(),i?'#f0d020':'#ffffff',b,0,0,0,.14,.004,.06);return{b}}),tomX=RMX(A,4.64),tomZ=-8.1;
 /* the cat on the AC unit (ours) */
 const kt=cat(d,RMX(A,-4.6)+.05,.81,-8.85,Math.PI/2,'#3a3a42','#e8e8e0');let ktK=-9;
 const C=crowdCtl(crowd);let T=0;
 return{C,react(e,V){C.react(e,V);const k=e.e;if(k==='hr'||k==='clank'||k==='foul'||k==='grd'){BRD.forEach((b,i)=>{if(b.f<T)b.f=T+.05*i});ktK=T+1.5}},
  tick(t){T=t;C.tick(t);const V=C.V(),G=V&&V.G,B=G&&G.ball,live=G&&G.phase==='live';
   BRD.forEach((b,i)=>{if(live&&B&&B.y>1.6&&Math.abs(B.z-b.h[2])<1.6&&Math.abs(B.x-b.h[0])<2.2&&b.f<t)b.f=t;const u=(t-b.f)/6;
    if(u>=0&&u<1){const e=Math.sin(u*Math.PI);b.g.position.set(b.h[0]+b.dir*e*(5+i),b.h[1]+e*(3.5+i*.4),b.h[2]-e*(6+i*2));b.g.rotation.y=u<.5?Math.PI+b.dir*.6:b.dir*.6;b.g.rotation.x=-.3;b.w.forEach((w,s)=>{w.visible=true;w.rotation.z=(s?1:-1)*Math.sin(t*28+i)*.8})}
    else{b.g.position.set(b.h[0],b.h[1],b.h[2]);b.g.rotation.x=Math.max(0,Math.sin(t*1.3+i*2.1))>.93?.5:0;b.g.rotation.y=(i%2?.3:-.3)+Math.sin(t*.4+i)*.4;b.w.forEach(w=>w.visible=false)}});
   const p=(t*.05)%2,tri=p<1?p:2-p,e=.5-.5*Math.cos(Math.PI*tri);sq.position.x=lerp(-3.8,A.hw-.4,e);sq.rotation.y=p<1?Math.PI/2:-Math.PI/2;sq.position.y=A.fenceH+Math.abs(Math.sin(t*14))*.03*(e>.03&&e<.97?1:0);sqt.rotation.x=Math.sin(t*3)*.25;
   BF.forEach((f,i)=>{const a=t*(.6+i*.25)+i*3;f.b.position.set(tomX-.2+Math.sin(a)*.5,.9+Math.sin(a*2.3)*.2,tomZ+Math.cos(a*.8)*1.1);f.b.rotation.y=a;f.b.scale.x=.25+.75*Math.abs(Math.sin(t*16+i))});
   kt.tl.rotation.z=Math.sin(t*(ktK>t?7:1.4))*(ktK>t?.7:.3);let hy=Math.sin(t*.25)*.6;if(B&&live)hy=clamp(wrapA(Math.atan2(B.x-kt.g.position.x,B.z+8.85)-Math.PI/2),-1.2,1.2);kt.hd.rotation.y+=(hy-kt.hd.rotation.y)*.12},
  mood(k){const e=k*k;gm.emissiveIntensity=.45+1.6*e;glw.material.opacity=.15+.75*e;gun.color.setRGB(.38+.6*e,.35+.58*e,.28+.4*e)}}}

/* ================= THE LIVING ROOM, lived in ================= */
function dressLiving(A,g,ceil,crowd){const d=keepG(g),dc=keepG(ceil);
 /* MISTAKE BAY, the show, framed. CANON: MISTAKE BAY; CITY HALL, UNDER THE DOME; "Temporarily." The poster is ours. */
 onWall(d,A,'L',-10.15,1.6,.92,1.26,(c,W,H)=>{c.fillStyle='#3a2a1a';c.fillRect(0,0,W,H);const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2a3a8a');gr.addColorStop(.6,'#e8785a');gr.addColorStop(1,'#ffd27a');c.fillStyle=gr;c.fillRect(12,12,W-24,H-24);
  c.fillStyle='#1a1a2a';[[.1,.62,.14,.2],[.26,.56,.1,.26],[.38,.6,.18,.22],[.58,.5,.12,.32],[.72,.6,.16,.22]].forEach(q=>c.fillRect(W*q[0],H*q[1],W*q[2],H*(1-q[1])-12));c.strokeStyle='rgba(200,240,255,.8)';c.lineWidth=4;c.beginPath();c.arc(W/2,H*.82,W*.42,Math.PI,0);c.stroke();
  tx(c,'MISTAKE',W/2,H*.12,64,'#ffd23a',W-40);tx(c,'BAY',W/2,H*.26,80,'#ffd23a',W-40);tx(c,'CITY HALL, UNDER THE DOME.',W/2,H*.4,22,'#fff',W-40);tx(c,'TEMPORARILY.',W/2,H*.93,28,'#14100e',W-40)});
 /* Erin's line, in cross-stitch. CANON: "A slow day is still a good day." */
 onWall(d,A,'L',-11.75,1.85,.64,.48,(c,W,H)=>{c.fillStyle='#6a4426';c.fillRect(0,0,W,H);c.fillStyle='#f4ecd8';c.fillRect(10,10,W-20,H-20);c.fillStyle='rgba(120,100,70,.18)';for(let y=14;y<H-10;y+=6)for(let x=14;x<W-10;x+=6)c.fillRect(x,y,2,2);
  SPROUTC.forEach((q,i)=>{c.fillStyle=q[0];c.fillRect(22+i*((W-44)/6),20,(W-44)/6-4,8);c.fillRect(22+i*((W-44)/6),H-28,(W-44)/6-4,8)});['A SLOW DAY','IS STILL A','GOOD DAY.'].forEach((l,i)=>tx(c,l,W/2,H*.34+i*H*.19,40,'#8a2a3a',W-50,HAND))});
 /* the calendar by the door. CANON words: GAME NIGHT (a mode in the fighter), PICKUP AT THREE (Trish), THREE HOURS. NO EDITS. (Kyron), POSTPONED (the H.O.A.). The calendar is ours. */
 onWall(d,A,'L',1.0,1.5,.62,.84,(c,W,H)=>{c.fillStyle='#fbfbf4';c.fillRect(0,0,W,H);c.fillStyle='#3a8a9a';c.fillRect(0,0,W,H*.32);tx(c,'DECEMBER',W/2,H*.09,40,'#fff',W-20);c.fillStyle='#ffd23a';c.beginPath();c.arc(W/2,H*.22,26,0,6.3);c.fill();c.fillStyle='#f07830';c.fillRect(W/2-3,H*.13,6,16);
  c.strokeStyle='#b8b8c0';c.lineWidth=1.5;const cw=W/7,y0=H*.34,ch=(H-y0)/5;for(let r=0;r<5;r++)for(let k=0;k<7;k++)c.strokeRect(k*cw,y0+r*ch,cw,ch);
  c.strokeStyle='#c82020';c.lineWidth=3;for(let i=0;i<16;i++){const k=i%7,r=(i/7)|0,x=k*cw,y=y0+r*ch;c.beginPath();c.moveTo(x+4,y+4);c.lineTo(x+cw-4,y+ch-4);c.stroke()}
  [['GAME NIGHT',2,2],['PICKUP AT 3',4,2],['3 HRS. NO EDITS.',5,3],['H.O.A.: POSTPONED',1,3],['BUNTING!!',3,4]].forEach(q=>tx(c,q[0],q[1]*cw+cw/2,y0+q[2]*ch+ch/2,13,'#1a2a8a',cw*1.9,HAND))});
 /* the shelf over by the far corner: the fish, and a review. CANON: GAS-N-GO CUSTOMER REVIEWS (the finisher's card), TWO STARS. (Gas Guy), WOULD NOT RECOMMEND. (Vern). */
 bx(d,A.hw-.3,A.hw,1.38,1.43,-11.8,-10.2,'#7a5232');const fb=grp(d,A.hw-.16,1.43,-10.65);mk(gSph(),mat('#bfe8ff',{op:.32}),fb,0,.13,0,.14,.13,.14);mk(gCyl(1,1,14),mat('#7ac8f0',{op:.45}),fb,0,.19,0,.12,.01,.12);mk(gCyl(1,1,10),'#e8d8b0',fb,0,.02,0,.08,.03,.08);
 const fish=grp(fb,0,.12,0),fi=grp(fish,.06,0,0);mk(gSph(),'#ff8a1a',fi,0,0,0,.022,.018,.035);mk(gBox(),'#ff6a10',fi,0,0,-.04,.004,.03,.025);
 onWall(d,A,'R',-11.35,1.62,.42,.34,(c,W,H)=>{c.fillStyle='#3a2a1a';c.fillRect(0,0,W,H);c.fillStyle='#fbf8ee';c.fillRect(10,10,W-20,H-20);c.fillStyle='#c82020';c.fillRect(10,10,W-20,40);tx(c,'GAS-N-GO  CUSTOMER REVIEWS',W/2,30,22,'#fff',W-34);
  for(let i=0;i<5;i++){c.fillStyle=i<2?'#f0b020':'#d8d0c0';c.beginPath();const x=W/2-80+i*40,y=H*.45;for(let k=0;k<10;k++){const r=k%2?7:17,a=k*Math.PI/5-Math.PI/2;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()}tx(c,'TWO STARS.',W/2,H*.66,30,'#14100e',W-40);tx(c,'WOULD NOT RECOMMEND.',W/2,H*.82,22,'#c82020',W-40)},{off:.02});
 /* the league's felt pennant over the couch (ours) */
 onWall(d,A,'R',-7.75,1.98,1.7,.56,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#8a2a22';c.beginPath();c.moveTo(0,0);c.lineTo(W,H/2);c.lineTo(0,H);c.closePath();c.fill();c.fillStyle='#f4f0e0';c.fillRect(0,0,26,H);SPROUTC.forEach((q,i)=>{c.fillStyle=q[0];c.fillRect(4,6+i*(H-12)/6,18,(H-12)/6-3)});
  tx(c,'L.B.A.',W*.34,H*.42,92,'#f4f0e0',W*.42);tx(c,'LANTERN BUNTING ASSOCIATION',W*.33,H*.76,24,'#ffd23a',W*.5)});
 /* GUTTER LANES over the coffee table. CANON: "Four lanes. Three work. The gutters work fine." (the stage). The poster is ours. */
 onWall(d,A,'L',-4.3,1.62,1.0,.72,(c,W,H)=>{c.fillStyle='#2a1a3a';c.fillRect(0,0,W,H);c.fillStyle='#ff8a5c';c.fillRect(8,8,W-16,H-16);c.fillStyle='#2a1a3a';c.fillRect(16,16,W-32,H-32);
  for(let i=0;i<4;i++){const x=W*(.18+i*.21);c.fillStyle='#f4f0e0';c.beginPath();c.ellipse(x,H*.42,12,26,0,0,6.3);c.fill();c.beginPath();c.arc(x,H*.26,8,0,6.3);c.fill();c.fillStyle='#c82020';c.fillRect(x-10,H*.33,20,4)}
  c.fillStyle='#1a1a1e';c.beginPath();c.arc(W*.85,H*.5,20,0,6.3);c.fill();tx(c,'GUTTER LANES',W/2,H*.13,40,'#ff8a5c',W-40);tx(c,'FOUR LANES. THREE WORK.',W/2,H*.73,30,'#f4f0e0',W-40);tx(c,'THE GUTTERS WORK FINE.',W/2,H*.86,22,'#ffd23a',W-40)});
 /* a map of the valley by the door. CANON: the places (Sunkeep with the Great Lantern, Lantern Town on the north road, Crooked Hollow east of the Meadow, Squire's Woods to the south, Zephyr Peak with the Data Center's ruins). The drawing is ours. */
 onWall(d,A,'R',.5,1.55,1.15,.82,(c,W,H)=>{c.fillStyle='#5a3a22';c.fillRect(0,0,W,H);c.fillStyle='#efe2bc';c.fillRect(10,10,W-20,H-20);c.fillStyle='rgba(120,90,40,.15)';for(let i=0;i<30;i++)c.fillRect((i*53)%W,(i*37)%H,40,2);
  c.strokeStyle='rgba(110,80,40,.7)';c.lineWidth=3;c.setLineDash([8,6]);c.beginPath();c.moveTo(W*.5,H*.2);c.lineTo(W*.5,H*.55);c.lineTo(W*.78,H*.5);c.moveTo(W*.5,H*.55);c.lineTo(W*.45,H*.85);c.moveTo(W*.5,H*.55);c.lineTo(W*.2,H*.3);c.stroke();c.setLineDash([]);
  const pl=(x,y,n,col)=>{c.fillStyle=col;c.beginPath();c.arc(W*x,H*y,7,0,6.3);c.fill();tx(c,n,W*x,H*y+16,15,'#3a2a1a',W*.36,HAND)};
  c.fillStyle='rgba(255,210,90,.5)';c.beginPath();c.arc(W*.5,H*.55,22,0,6.3);c.fill();pl(.5,.55,'SUNKEEP','#ffbe3b');pl(.5,.2,'LANTERN TOWN','#35d8ae');pl(.78,.5,'CROOKED HOLLOW','#7ae86a');pl(.45,.84,"SQUIRE'S WOODS",'#3a8a3a');
  c.fillStyle='#8a8a98';c.beginPath();c.moveTo(W*.12,H*.36);c.lineTo(W*.2,H*.16);c.lineTo(W*.28,H*.36);c.fill();tx(c,'ZEPHYR PEAK',W*.2,H*.44,15,'#3a2a1a',W*.3,HAND);tx(c,'THE VALLEY',W/2,H*.07+6,22,'#8a2a22',W*.5)});
 /* the first two notices, under the third. Ours. */
 [[-2.84,.13,'FIRST NOTICE.'],[-3.58,-.1,'SECOND NOTICE.']].forEach(q=>onWall(d,A,'R',q[0],1.52,.5,.66,(c,W,H)=>{c.fillStyle='#f0eedc';c.fillRect(0,0,W,H);c.fillStyle='#b02020';c.fillRect(0,0,W,44);tx(c,'H.O.A. TRIBUNAL',W/2,24,26,'#fff',W-14);tx(c,'NOTICE',W/2,90,34,'#1a1a22');tx(c,'NO BUNTING',W/2,140,20,'#1a1a22',W-20,'Arial');tx(c,'INDOORS.',W/2,168,20,'#1a1a22',W-20,'Arial');tx(c,q[2],W/2,210,20,'#1a1a22',W-20,'Arial')},{off:-.026,rz:q[1]}));
 /* bunting across the ceiling */
 bunting(dc,[-A.hw+.1,A.ceil-.02,-6.4],[A.hw-.1,A.ceil-.02,-6.4],19,.2);bunting(dc,[-A.hw+.1,A.ceil-.02,-10.6],[A.hw-.1,A.ceil-.02,-10.6],19,.2);
 /* LIFE. Balloons tied to the couch arm, in sprout colours (ours) */
 const tie=[RMX(A,4.45)-.05,.78,-9.17],BAL=[[0,1.2,-.1,0],[.18,1.35,.22,2],[-.15,1.42,-.3,5]].map((q,i)=>{const b=grp(d,tie[0],tie[1],tie[2]);b.add(new T3.Line(new T3.BufferGeometry().setFromPoints([new T3.Vector3(0,0,0),new T3.Vector3(q[0],q[1]-.17,q[2])]),new T3.LineBasicMaterial({color:0xe8e8e8})));mk(gSph(),mat(SPROUTC[q[3]][0],{sh:60}),b,q[0],q[1],q[2],.15,.18,.15);mk(gCyl(0,1,6),SPROUTC[q[3]][1],b,q[0],q[1]-.18,q[2],.03,.04,.03);return b});
 /* the phone on the coffee table. CANON: YOU HAVE 400 UNREAD (Volt's finisher). It goes off now and then. */
 const ph=grp(d,RMX(A,-4.5)+.18,.445,-3.62);ph.rotation.y=.5;mk(gBox(),'#1a1a1e',ph,0,0,0,.08,.012,.15);const scr=new T3.MeshBasicMaterial({map:ctex(64,120,(c,W,H)=>{c.fillStyle='#1a2a4a';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.fillRect(6,30,W-12,46);tx(c,'YOU HAVE',W/2,44,13,'#14100e',W-16,'Arial');tx(c,'400 UNREAD',W/2,62,14,'#c82020',W-16)}),color:0x202020});
 const sm=new T3.Mesh(new T3.PlaneGeometry(.07,.135),scr);sm.rotation.x=-Math.PI/2;sm.position.y=.007;ph.add(sm);const phg=glow(ph,0,.06,0,.5,'#9ac8ff',0);
 /* the mug on the coffee table is still hot */
 const puff=steam(d,RMX(A,-4.5)-.1,.56,-4.6,3,[.02,.4,0]);
 /* the cat on the windowsill (ours) */
 const kt=cat(d,1.6+A.gw+.4,.9,-A.depth+.16,0,'#f4f0e8','#f4c8a0');let ktK=-9;
 const C=crowdCtl(crowd);let T=0;
 return{C,react(e,V){C.react(e,V);if(e.e==='foul'||e.e==='clank'||e.e==='hr'||e.e==='grd')ktK=T+1.5},
  tick(t){T=t;C.tick(t);const V=C.V(),G=V&&V.G,B=G&&G.ball,live=G&&G.phase==='live';
   BAL.forEach((b,i)=>{b.rotation.z=Math.sin(t*.7+i*2)*.08;b.rotation.x=Math.sin(t*.53+i)*.06});
   const bz=(t%11)<1.6,on=(t%11)<4;scr.color.setScalar(on?1:.13);phg.material.opacity=on?.35:0;ph.rotation.y=.5+(bz?Math.sin(t*60)*.05:0);puff(t,.7);
   fish.rotation.y=t*.9;fi.rotation.y=Math.PI/2;fi.position.y=Math.sin(t*1.7)*.02;
   kt.tl.rotation.z=Math.sin(t*(ktK>t?7:1.2))*(ktK>t?.7:.3);let hy=Math.sin(t*.3)*.7;if(B&&live)hy=clamp(wrapA(Math.atan2(B.x-kt.g.position.x,B.z-kt.g.position.z)),-1.2,1.2);kt.hd.rotation.y+=(hy-kt.hd.rotation.y)*.12},
  mood(k){}}}
