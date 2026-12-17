/* gx_room.js: graphics swarm (fortieth pass). Ours.
   THE LOOK OF THE THREE ROOMS. Nothing here is read by the rules: the sizes, the walls and what the ball hits are ARENAS in core.js, untouched.
   This file wraps the builders in arenas.js (ARENA_BUILD.*, floorTex, wall, chalkLines, backArt) and, after each room is built,
   repaints its big surfaces (concrete, block, grass, siding, floorboards, wallpaper) and adds trim and clutter against the walls.
   What it adds is static and merged: one mesh with vertex colours per room (gxMB), so a room costs a handful of draw calls more, not hundreds.
   No lights are added here. Words on anything new are ours unless the comment says CANON. */
const GXR={floor:{},dress:{}};
/* the same "random" every time, so a room looks the same on every visit and in every screenshot */
function gxRnd(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let _gxIco,_gxIco0;function gxIco(){return _gxIco||(_gxIco=new T3.IcosahedronGeometry(1,1))}function gxIco0(){return _gxIco0||(_gxIco0=new T3.IcosahedronGeometry(1,0))}
let _gxPr;function gxPrism(){if(!_gxPr){_gxPr=new T3.CylinderGeometry(1,1,1,3).toNonIndexed();_gxPr.computeVertexNormals()}return _gxPr}
/* MERGE BUILDER: boxes, cylinders and lumps poured into one geometry with a colour per vertex */
function gxMB(){const P=[],N=[],C=[],I=[],m4=new T3.Matrix4(),n3=new T3.Matrix3(),v=new T3.Vector3(),q=new T3.Quaternion(),e=new T3.Euler(),col=new T3.Color(),S=new T3.Vector3(),T=new T3.Vector3();
 const add=(geo,x,y,z,sx,sy,sz,c,rx,ry,rz)=>{e.set(rx||0,ry||0,rz||0);q.setFromEuler(e);m4.compose(T.set(x,y,z),q,S.set(sx,sy,sz));n3.getNormalMatrix(m4);col.set(c);const p=geo.attributes.position,n=geo.attributes.normal,b=P.length/3;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m4);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(n3).normalize();N.push(v.x,v.y,v.z);C.push(col.r,col.g,col.b)}
  const ix=geo.index;if(ix)for(let i=0;i<ix.count;i++)I.push(b+ix.getX(i));else for(let i=0;i<p.count;i++)I.push(b+i)};
 return{add,
  box(x0,x1,y0,y1,z0,z1,c,rx,ry,rz){add(gBox(),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0),c,rx,ry,rz)},
  cyl(x,y,z,r,h,c,rx,rz,n,rt){add(gCyl(rt===undefined?1:rt,1,n||8),x,y,z,r,h,r,c,rx||0,0,rz||0)},
  sph(x,y,z,sx,sy,sz,c){add(gxIco(),x,y,z,sx,sy,sz,c)},
  /* a lump too small or too far away to need rounding */
  nub(x,y,z,sx,sy,sz,c){add(gxIco0(),x,y,z,sx,sy,sz,c)},
  /* a gable roof: ridge along x (or along z with turn), eave at y, rise h, half depth hd */
  gable(x,y,z,len,hd,h,c,turn){add(gxPrism(),x,y+h/3,z,hd/.866,len,h/1.5,c,-Math.PI/2,0,turn?0:Math.PI/2)},
  mesh(p,name){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setIndex(I);
   const m=new T3.Mesh(g,rim(new T3.MeshLambertMaterial({vertexColors:true})));m.name=name||'gxClutter';m.userData.keep=1;m.userData.gx=1;p.add(m);return m}}}
/* ---- canvas brushes ---- */
function gxBlot(c,R,n,x0,y0,w,h,r0,r1,cols){for(let i=0;i<n;i++){const x=x0+R()*w,y=y0+R()*h,r=r0+R()*(r1-r0),g=c.createRadialGradient(x,y,0,x,y,r),k=cols[i%cols.length];g.addColorStop(0,k);g.addColorStop(1,k.replace(/[\d.]+\)$/,'0)'));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}}
function gxSpeck(c,R,n,x0,y0,w,h,cols,s){for(let i=0;i<n;i++){c.fillStyle=cols[i%cols.length];const q=.6+R()*(s||2);c.fillRect(x0+R()*w,y0+R()*h,q,q)}}
/* a stain that dried from the edge in: darker rim, pale middle */
function gxStain(c,R,x,y,r,rgb,a){c.save();c.translate(x,y);c.rotate(R()*3);c.scale(1,.6+R()*.4);const g=c.createRadialGradient(0,0,r*.2,0,0,r);g.addColorStop(0,'rgba('+rgb+','+a*.35+')');g.addColorStop(.78,'rgba('+rgb+','+a*.6+')');g.addColorStop(.92,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,6.3);c.fill();c.restore()}
function gxCrack(c,R,x,y,a,len,lw,col){c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.moveTo(x,y);const n=Math.round(len/14);for(let i=0;i<n;i++){a+=(R()-.5)*.9;x+=Math.cos(a)*14;y+=Math.sin(a)*14;c.lineTo(x,y);if(lw>1.2&&R()<.16){c.stroke();gxCrack(c,R,x,y,a+(R()<.5?1:-1)*(.5+R()*.6),len*.35,lw*.6,col);c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(x,y)}}c.stroke()}
/* grime that gathers where a wall meets the floor: a soft dark band along every edge of the floor canvas */
function gxEdge(c,W,H,d,a,rgb,skipBottom){rgb=rgb||'0,0,0';const q=(x0,y0,x1,y1,rx,ry,rw,rh)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(rx,ry,rw,rh)};
 q(0,0,d,0,0,0,d,H);q(W,0,W-d,0,W-d,0,d,H);q(0,0,0,d,0,0,W,d);if(!skipBottom)q(0,H,0,H-d,0,H-d,W,d)}

/* ===================== the wraps ===================== */
/* floors: the room's own painter runs first (the lore marks stay), then ours goes over it, then the lines as before */
{const _ft=floorTex;floorTex=function(A,S,base,marks){const f=GXR.floor[A.id];return _ft(A,S,f?(c,W,H,X,Z,S2)=>{base(c,W,H,X,Z,S2);f(c,W,H,X,Z,S,A)}:base,marks)}}
/* walls get a name, so the dressing can find them */
{const _w=wall;wall=function(p,side,A,h,m,y0){const o=_w(p,side,A,h,m,y0);o.name='w'+side+(m&&m.transparent?'o':'');return o}}
/* the lines. Chalk leaves dust either side of itself; flour on grass spreads; tape on a rug has an edge. */
{const _cl=chalkLines;chalkLines=function(g,X,Z,S,col,lw,A,rough){const id=A&&A.id;
  if(id==='basement'){_cl(g,X,Z,S,'rgba(244,244,236,.10)',lw*3.4,A,rough*2.5);_cl(g,X,Z,S,'rgba(244,244,236,.16)',lw*1.9,A,rough*1.6)}
  else if(id==='sidelot'){_cl(g,X,Z,S,'rgba(250,250,240,.13)',lw*2.6,A,rough*2)}
  else if(id==='living'){g.save();g.translate(1.5,2.5);_cl(g,X,Z,S,'rgba(10,16,34,.30)',lw+1,A,0);g.restore()}
  _cl(g,X,Z,S,col,lw,A,rough);
  if(id==='living'){/* masking tape: a paler stripe down the middle, where it is pressed flat */_cl(g,X,Z,S,'rgba(255,255,250,.5)',lw*.35,A,0)}}}
/* the big paintings behind the plate were drawn 1024 wide for walls 13 m across: twice the dots for the wide ones.
   In the living room their flat green ground is cut out, so the wallpaper and the panelling run behind the fireplace and the coats. */
{backArt=function(g,w,h,x,y,z,fn){const k=w>4?2:1,W=1024,H=Math.round(1024*h/w),key=GXR.cur==='living';
  const t=ctex(W*k,H*k,(c)=>{c.save();c.scale(k,k);fn(c,W,H);c.restore();if(key){const d=c.getImageData(0,0,W*k,H*k),p=d.data;for(let i=0;i<p.length;i+=4)if(Math.abs(p[i]-143)<4&&Math.abs(p[i+1]-174)<4&&Math.abs(p[i+2]-154)<4)p[i+3]=0;c.putImageData(d,0,0)}});
  const mt=tmat(t);if(key)mt.alphaTest=.5;const m=new T3.Mesh(new T3.PlaneGeometry(w,h),mt);m.position.set(x,y,z);m.rotation.y=Math.PI;m.name='backArt';g.add(m);return m}}
['basement','sidelot','living'].forEach(id=>{const b=ARENA_BUILD[id];ARENA_BUILD[id]=function(A){GXR.cur=id;const R=b.call(this,A);GXR.cur='';GXR.dress[id](A,R);return R}});
function gxFind(g,name){const o=[];g.children.forEach(m=>{if(m.name===name)o.push(m)});return o}
function gxCard(p,w,h,x,y,z,ry,t,o){o=o||{};const m=new T3.Mesh(new T3.PlaneGeometry(w,h),o.basic?new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:o.op||1,fog:false}):new T3.MeshLambertMaterial({map:t,alphaTest:o.at||.5}));if(o.ds)m.material.side=T3.DoubleSide;m.position.set(x,y,z);m.rotation.y=ry||0;m.userData.keep=1;p.add(m);return m}

/* ===================== THE BASEMENT ===================== */
/* poured concrete: cooled down from beige, mottled, with saw cuts, cracks, an old coat of floor paint worn through where people run, and the stains a basement has */
GXR.floor.basement=function(c,W,H,X,Z,S,A){const R=gxRnd(1107);
 c.fillStyle='rgba(112,124,138,.26)';c.fillRect(0,0,W,H);
 /* the old floor paint: a blue-grey court somebody rolled on years ago, gone where the feet go */
 {const p=cvs(W>>1,H>>1,(q,w,h)=>{const x=u=>X(u)/2,z=u=>Z(u)/2;q.fillStyle='rgb(86,112,128)';q.fillRect(x(-5.6),z(-11.2),x(5.6)-x(-5.6),z(1.75)-z(-11.2));q.globalCompositeOperation='destination-out';
   const wear=(u,v,r,a)=>{const g=q.createRadialGradient(x(u),z(v),0,x(u),z(v),r);g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(x(u)-r,z(v)-r,r*2,r*2)};
   for(let i=0;i<4;i++){const a=bpos(i),b=bpos(i+1);for(let k=0;k<=10;k++)wear(lerp(a.x,b.x,k/10)+(R()-.5)*.3,lerp(a.z,b.z,k/10)+(R()-.5)*.3,22+R()*14,.55);wear(a.x,a.z,40,.8)}
   wear(0,MOUND.z,36,.8);wear(0,.2,46,.9);for(let i=0;i<260;i++)wear(-5.6+R()*11.2,-11.2+R()*12.95,3+R()*10,.5+R()*.5);
   for(let i=0;i<90;i++){const e=R()<.5,u=e?(R()<.5?-5.6:5.6):-5.6+R()*11.2,v=e?-11.2+R()*12.95:(R()<.5?-11.2:1.75);wear(u,v,6+R()*12,.9)}});
  c.globalAlpha=.34;c.drawImage(p,0,0,W,H);c.globalAlpha=1}
 gxBlot(c,R,70,0,0,W,H,50,210,['rgba(255,255,255,.05)','rgba(0,0,0,.06)','rgba(60,50,40,.05)']);
 gxSpeck(c,R,16000,0,0,W,H,['rgba(40,40,44,.16)','rgba(235,232,224,.14)','rgba(90,84,76,.14)'],1.6);
 /* saw cuts in the slab */
 const cut=(x0,y0,x1,y1)=>{c.strokeStyle='rgba(26,26,30,.6)';c.lineWidth=3;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=1;c.beginPath();c.moveTo(x0+2,y0+2);c.lineTo(x1+2,y1+2);c.stroke()};
 cut(0,H/3,W,H/3);cut(0,H*2/3,W,H*2/3);cut(X(-3.5),0,X(-3.5),H);cut(X(3.5),0,X(3.5),H);
 [[X(-2.32),Z(-8.2),2.2,260],[X(6.9),Z(-11),3.0,300],[X(-6.9),Z(-1.5),.3,240],[X(2),Z(2.3),-1.9,200],[X(-1),Z(-13.9),1.2,220]].forEach(q=>gxCrack(c,R,q[0],q[1],q[2],q[3],2.2,'rgba(24,24,28,.55)'));
 /* the water heater has wept; the drip Marcus says is fine has a puddle; the drain is where it all goes */
 const hx=X(RMX(A,-4.85)),hz=Z(RMZ(A,-10.4));gxStain(c,R,hx+40,hz+34,86,'120,62,24',.34);gxStain(c,R,hx+70,hz+90,50,'120,62,24',.26);
 c.strokeStyle='rgba(120,62,24,.16)';c.lineWidth=12;c.lineCap='round';c.beginPath();c.moveTo(hx+60,hz+70);c.bezierCurveTo(X(-2),Z(-11),X(2),Z(-9),W*.78,H*.48);c.stroke();
 gxStain(c,R,W*.78,H*.48,74,'30,34,40',.34);gxStain(c,R,X(3.02),Z(-4.4),26,'30,36,46',.42);gxBlot(c,R,5,X(3.02)-50,Z(-4.4)-50,100,100,20,44,['rgba(226,226,216,.10)']);
 [[5.9,-5.5,'200,56,44'],[6.1,-4.6,'236,236,228'],[5.6,-4.9,'58,106,208'],[6.2,-5.9,'232,184,48'],[5.75,-5.25,'74,154,90']].forEach(q=>{for(let i=0;i<7;i++){const r=i?2+R()*5:13;c.fillStyle='rgba('+q[2]+',.8)';c.beginPath();c.arc(X(q[0])+(i?(R()-.5)*60:0),Z(q[1])+(i?(R()-.5)*60:0),r,0,6.3);c.fill()}});
 gxStain(c,R,X(6.1),Z(-8.2),60,'236,236,230',.16);gxSpeck(c,R,900,X(-6.5),Z(-6.8),70,250,['rgba(214,180,120,.5)','rgba(190,150,96,.4)'],2.2);
 [[-5.9,-4.6],[-6.1,-5.9],[-5.7,-6.3]].forEach(q=>gxStain(c,R,X(q[0]),Z(q[1]),10+R()*8,'24,20,18',.5));
 /* a doormat at the foot of the stairs */
 {const x0=X(2.95),z0=Z(1.55),w=1.3*S,h=.62*S;c.fillStyle='#5a4632';c.fillRect(x0,z0,w,h);gxSpeck(c,R,900,x0,z0,w,h,['rgba(30,20,10,.4)','rgba(150,120,80,.35)'],2);c.strokeStyle='rgba(20,14,8,.7)';c.lineWidth=3;c.strokeRect(x0+3,z0+3,w-6,h-6);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x0+3,z0+h,w,4)}
 gxEdge(c,W,H,.6*S,.3,'18,16,16')};
/* painted block: every block a shade off its neighbour, a groove with a lit lip, pits, and chips where the paint has let go */
function gxBlock(paint,rx,ry){return ctex(512,512,(c)=>{const R=gxRnd(77),bw=128,bh=64;c.fillStyle=paint;c.fillRect(0,0,512,512);
 for(let r=0;r<8;r++)for(let k=-1;k<4;k++){const x=k*bw+(r%2?bw/2:0),y=r*bh,v=R();c.fillStyle=v<.5?'rgba(0,0,0,'+(.02+v*.09)+')':'rgba(255,255,255,'+((v-.5)*.12)+')';c.fillRect(x,y,bw,bh);
   c.fillStyle='rgba(255,255,255,.10)';c.fillRect(x+3,y+3,bw-6,2);c.fillStyle='rgba(0,0,0,.08)';c.fillRect(x+3,y+bh-6,bw-6,3);
   if(R()<.3){c.fillStyle='rgba(126,124,118,.75)';c.beginPath();const cx=x+12+R()*(bw-24),cy=y+10+R()*(bh-20);for(let i=0;i<7;i++){const a=i/7*6.3,rr=3+R()*7;c.lineTo(cx+Math.cos(a)*rr*1.5,cy+Math.sin(a)*rr)}c.fill()}}
 gxSpeck(c,R,5200,0,0,512,512,['rgba(0,0,0,.07)','rgba(255,255,255,.07)','rgba(70,60,40,.06)'],2.4);
 for(let i=0;i<26;i++){c.fillStyle='rgba(255,255,255,.025)';c.fillRect(R()*512,0,10+R()*30,512)}
 for(let r=0;r<8;r++){const y=r*bh;c.fillStyle='rgba(44,42,40,.62)';c.fillRect(0,y,512,3);c.fillStyle='rgba(255,255,255,.16)';c.fillRect(0,y+3,512,1);for(let k=0;k<5;k++){const x=k*bw+(r%2?bw/2:0);c.fillStyle='rgba(44,42,40,.62)';c.fillRect(x-1,y,3,bh);c.fillStyle='rgba(255,255,255,.13)';c.fillRect(x+2,y+3,1,bh-3)}}},rx,ry)}
/* what a basement wall collects: dark where it meets the floor and the joists, damp rising, something that ran down it once */
function gxGrime(dado){return ctex(512,128,(c)=>{const R=gxRnd(31);c.clearRect(0,0,512,128);if(dado){/* below the band the block got a coat of grey-green gloss, scuffed since */c.fillStyle='rgba(74,98,96,.46)';c.fillRect(0,90,512,38);gxSpeck(c,R,260,0,92,512,36,['rgba(226,218,196,.5)','rgba(40,50,48,.3)'],3)}let g=c.createLinearGradient(0,128,0,86);g.addColorStop(0,'rgba(22,18,16,.5)');g.addColorStop(1,'rgba(22,18,16,0)');c.fillStyle=g;c.fillRect(0,86,512,42);
 g=c.createLinearGradient(0,0,0,26);g.addColorStop(0,'rgba(16,12,10,.42)');g.addColorStop(1,'rgba(16,12,10,0)');c.fillStyle=g;c.fillRect(0,0,512,26);
 for(let i=0;i<16;i++){const x=R()*512,r=10+R()*26;g=c.createRadialGradient(x,128,2,x,128,r*1.4);g.addColorStop(0,'rgba(40,44,40,.34)');g.addColorStop(.8,'rgba(40,44,40,.16)');g.addColorStop(.92,'rgba(240,240,232,.16)');g.addColorStop(1,'rgba(240,240,232,0)');c.fillStyle=g;c.fillRect(x-r*1.5,128-r*1.5,r*3,r*1.5)}
 for(let i=0;i<22;i++){const x=R()*512,y0=R()*50,l=20+R()*70;g=c.createLinearGradient(0,y0,0,y0+l);const k=R()<.25?'120,66,30':'30,26,24';g.addColorStop(0,'rgba('+k+',.22)');g.addColorStop(1,'rgba('+k+',0)');c.fillStyle=g;c.fillRect(x,y0,1.5+R()*2,l)}})}
GXR.dress.basement=function(A,R){const g=R.g,ceil=R.ceil,hw=A.hw,D=A.depth,B=A.back,H=A.ceil+.25,len=D+B,d=keepG(g),dc=keepG(ceil);
 /* the three plain walls: better block. The home run wall keeps its paint. */
 const blk=gxBlock('#d2c8ae',len/3.2,H/1.6);['wL','wR','wF'].forEach(n=>gxFind(g,n).forEach(m=>{const t=n==='wF'?blk.clone():blk;if(n==='wF'){t.repeat.set(hw*2/3.2,H/1.6);t.needsUpdate=true}m.material.map=t}));
 /* the strip of shadow at the foot of each wall becomes the whole wall's grime */
 const gr=gxGrime(1),gr2=gxGrime(0);['wLo','wRo','wBo'].forEach(n=>gxFind(g,n).forEach(m=>{m.geometry=new T3.PlaneGeometry(n==='wBo'?hw*2:len,H);m.position.y=H/2;m.material.map=n==='wBo'?gr2:gr}));
 /* the underside of the floor above: boards, not a flat brown */
 ceil.children.forEach(m=>{if(m.isMesh&&m.geometry.type==='PlaneGeometry'&&m.geometry.parameters.width>10)m.material=tmat(ctex(128,128,(c)=>{const Q=gxRnd(5);c.fillStyle='#4c3d30';c.fillRect(0,0,128,128);for(let i=0;i<8;i++){c.fillStyle='rgba('+(Q()<.5?'0,0,0':'170,124,78')+','+(.08+Q()*.2)+')';c.fillRect(i*16,0,16,128);c.fillStyle='rgba(12,8,6,.75)';c.fillRect(i*16,0,2.5,128);c.fillStyle='#1c1410';c.fillRect(i*16+4+Q()*8,Q()*128,2,2)}
   for(let i=0;i<160;i++){c.fillStyle='rgba(20,12,8,.12)';c.fillRect(Q()*128,Q()*128,1,6+Q()*26)}},hw*2/1.3,len/1.3))});
 const M=gxMB(),W='#e9e6dc';
 /* a kid's bike against the first base wall, by the cartridge poster */
 {const x=hw-.13,z0=-1.95,z1=-.92,T='#1f9c94';[z0,z1].forEach(z=>{M.add(gTor(.07),x,.34,z,.31,.31,.31,'#1c1c20',0,Math.PI/2,0);M.cyl(x,.34,z,.035,.1,'#b8bcc4',0,Math.PI/2)});
  const tube=(za,ya,zb,yb,c,t)=>{const l=Math.hypot(zb-za,yb-ya);M.add(gBox(),x,(ya+yb)/2,(za+zb)/2,t||.035,t||.035,l,c,-Math.atan2(yb-ya,zb-za),0,0)};
  tube(z0,.34,z0+.42,.36,T);tube(z0+.42,.36,z0+.3,.82,T);tube(z0+.42,.36,z1-.12,.8,T,.045);tube(z0+.3,.8,z1-.12,.84,T);tube(z0,.34,z0+.3,.8,T,.028);tube(z1,.34,z1-.14,.95,T);
  M.box(x-.05,x+.05,.84,.9,z0+.16,z0+.42,'#26262c');M.box(x-.24,x+.24,.94,.975,z1-.17,z1-.13,'#26262c');M.box(x-.04,x+.04,.28,.31,z0+.36,z0+.52,'#b8bcc4');M.box(x+.02,x+.1,.2,.26,z0+.44,z0+.58,'#26262c');
  M.box(x-.02,x+.02,.5,.56,z1-.06,z1+.3,'#d83a5a',.25)}
 /* hung on the third base wall past the posters: the sled, the snow shovel, a coil of orange cord */
 {const x=-hw+.05;for(let i=0;i<5;i++)M.box(x,x+.03,1.05,2.05,-9.42+i*.1,-9.34+i*.1,i%2?'#c8402e':'#d85a3a');[1.22,1.86].forEach(y=>M.box(x+.03,x+.05,y,y+.05,-9.46,-8.9,'#8a2a22'));[-9.46,-8.94].forEach(z=>M.box(x,x+.07,.98,2.1,z,z+.025,'#b8bcc4'));
  M.box(x,x+.03,1.0,1.42,-8.72,-8.4,'#c8ccd4');M.box(x+.01,x+.04,1.42,2.2,-8.58,-8.54,'#a07848');M.box(x,x+.05,2.2,2.24,-8.64,-8.48,'#d83a5a');
  M.add(gTor(.16),x+.04,1.55,-10.95,.17,.19,.17,'#f07a1a',0,Math.PI/2,0);M.box(x+.02,x+.05,1.05,1.4,-10.93,-10.9,'#f07a1a');M.box(x,x+.06,1.74,1.78,-10.97,-10.93,'#3a3a40');}
 /* the drain stack in the corner by the heater, and the pipe that feeds it */
 M.cyl(-hw+.14,H/2,-D+.14,.07,H,'#3a3c40',0,0,10);M.cyl(-hw+.14,.5,-D+.14,.085,.1,'#2a2c30',0,0,10);M.cyl(-hw+.14,1.9,-D+.14,.085,.1,'#2a2c30',0,0,10);M.cyl(-hw+.14,.34,-D+.24,.05,.16,'#52565c',Math.PI/2,0,8);
 /* a shelf of soap over the machines, and the dryer's silver hose up to the wall */
 {const x=hw;M.box(x-.24,x,1.44,1.47,-9.15,-7.92,'#8a6a44');[-9.05,-8.5,-7.97].forEach(z=>M.box(x-.2,x,1.3,1.44,z-.015,z+.015,'#6a5030'));
  [['#f07a1a',-8.95,.2,.1],['#2f6ad0',-8.78,.24,.09],['#f4f4f0',-8.58,.17,.11],['#30a898',-8.38,.14,.07],['#e8b830',-8.12,.12,.08]].forEach(q=>{M.box(x-.19,x-.05,1.47,1.47+q[2],q[1]-q[3]/2,q[1]+q[3]/2,q[0]);M.box(x-.15,x-.09,1.47+q[2],1.5+q[2],q[1]-.025,q[1]+.025,'#f4f4f0')});
  for(let i=0;i<9;i++)M.cyl(x-.14,.5+i*.12,-7.72+Math.sin(i*1.1)*.03,.075-(i%2)*.008,.12,i%2?'#c4c8cc':'#a8acb2',0,0,10);M.cyl(x-.07,1.56,-7.72,.085,.14,'#9a9ea4',0,Math.PI/2,10)}
 /* boxes nobody has opened since the move, in the corners behind the plate */
 {const cb='#b89468',cb2='#a98558',tp='#d8c8a0',bxs=(x,y,z,w,h,dp,ry,c)=>{M.add(gBox(),x,y+h/2,z,w,h,dp,c||cb,0,ry||0,0);M.add(gBox(),x,y+h+.002,z,w*.16,.004,dp*1.002,tp,0,ry||0,0)};
  bxs(-hw+.45,0,B-.42,.7,.5,.6,.08);bxs(-hw+.5,.5,B-.44,.56,.4,.5,-.16,cb2);bxs(-hw+1.2,0,B-.4,.6,.42,.56,-.1,cb2);bxs(-hw+.46,.9,B-.42,.4,.26,.36,.3);bxs(-hw+1.85,0,B-.36,.46,.34,.44,.2);
  M.cyl(-hw+.14,.78,B-.9,.1,1.56,'#8a3a4a',.05,-.07,10);M.cyl(-hw+.14,1.57,B-.94,.085,.03,'#d8c8a0',.05,-.07,10);
  /* first base side: a milk crate, the old TV on it, the board games, a folded card table */
  const x=hw-.5,z=B-.46;M.box(x-.24,x+.24,0,.3,z-.24,z+.24,'#2f5ad0');M.box(x-.2,x+.2,.06,.24,z-.245,z-.2,'#1f3a90');M.box(x-.29,x+.29,.3,.78,z-.27,z+.25,'#8c8a84');M.box(x-.23,x+.23,.36,.72,z-.285,z-.26,'#1a2228');M.box(x-.2,x+.2,.39,.69,z-.29,z-.28,'#2c3c44');
  [.0,.06,.115,.17].forEach((y,i)=>M.add(gBox(),x-.02+i*.01,.81+y,z,.44-i*.03,.05,.3,['#c83838','#2a8a4a','#e8b830','#3a6ad0'][i],0,i*.13-.2,0));
  M.box(hw-1.5,hw-.9,0,.92,B-.12,B-.07,'#6a6e74',-.08);M.box(hw-1.5,hw-.9,.9,.94,B-.16,B-.03,'#3a3c40',-.08);M.box(hw-.06,hw-.03,0,1.5,1.2,1.5,'#b8bcc4');M.box(hw-.1,hw-.03,.0,.04,1.15,1.55,'#3a3c40')}
 /* an outlet with the cord for the fan, low on the third base wall */
 M.box(-hw,-hw+.02,1.3,1.42,-3.62,-3.54,W);M.box(-hw,-hw+.02,.3,.42,1.9,1.98,W);M.box(hw-.02,hw,1.3,1.42,-.3,-.22,W);
 M.mesh(d,'gxBasement');
 /* up in the joists: a second duct branching off, seams on the trunk, conduit from the panel, a shop light that is off */
 const C=gxMB();[-12,-8.5,-5,-1.5,1.6].forEach(z=>C.box(1.585,2.315,A.ceil-.295,A.ceil+.005,z-.03,z+.03,'#8e969e'));
 C.cyl(-.4,A.ceil-.19,-11.9,.1,4,'#a8b0b8',0,Math.PI/2,10);C.cyl(-2.4,A.ceil-.19,-11.9,.11,.05,'#8e969e',0,Math.PI/2,10);C.box(-2.62,-2.38,A.ceil-.3,A.ceil-.02,-12.05,-11.75,'#98a0a8');
 C.box(hw-.03,hw,1.86,A.ceil,-10.37,-10.33,'#8a8e94');C.box(.6,hw,A.ceil-.03,A.ceil,-10.37,-10.33,'#8a8e94');C.box(.58,.62,A.ceil-.03,A.ceil,-10.37,-9.4,'#8a8e94');C.box(.54,.66,A.ceil-.06,A.ceil,-9.46,-9.34,'#6a6e74');
 C.box(-4.6,-3.4,A.ceil-.09,A.ceil-.03,-7.2,-7.0,'#d8d8d2');C.box(-4.55,-3.45,A.ceil-.11,A.ceil-.09,-7.16,-7.04,'#f0efe6');[-4.5,-3.5].forEach(x=>C.box(x-.004,x+.004,A.ceil-.03,A.ceil,-7.11,-7.09,'#2a2a2e'));
 [-5.2,3.6].forEach(x=>{C.box(x,x+.014,A.ceil-.014,A.ceil,-D+.1,B-.1,'#e8e4d4');for(let z=-D+.6;z<B;z+=1.24)C.box(x-.012,x+.026,A.ceil-.018,A.ceil,z-.012,z+.012,'#8a8e94')});
 C.mesh(dc,'gxBasementCeil');
 /* cobwebs in the top corners */
 const web=ctex(128,128,(c)=>{c.clearRect(0,0,128,128);c.strokeStyle='rgba(235,235,225,.85)';c.lineWidth=1;for(let i=0;i<7;i++){const a=i/6*1.5708;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*126,Math.sin(a)*126);c.stroke()}for(let r=20;r<126;r+=17){c.beginPath();for(let i=0;i<=6;i++){const a=i/6*1.5708,rr=r*(i%2?.9:1);i?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(rr,0)}c.stroke()}});
 [[-hw+.02,-D+.3,Math.PI/2,-1],[hw-.02,-D+.3,-Math.PI/2,1],[-hw+.3,-D+.02,0,1],[hw-.3,-D+.02,0,-1]].forEach(q=>{const m=gxCard(dc,.6,.6,q[0],A.ceil-.3,q[1],q[2],web,{basic:1,op:.5,ds:1});m.scale.x=q[3]});
 /* labels on two of the boxes (ours) */
 plate(d,.42,.2,-hw+.48,.27,B-.735,Math.PI,(c,W2,H2)=>{c.clearRect(0,0,W2,H2);tx(c,'XMAS',W2/2,H2*.36,54,'#2a2a30',W2-10,HAND);tx(c,'(not the lights)',W2/2,H2*.78,26,'#2a2a30',W2-10,HAND)}).rotation.y=Math.PI+.08;
 plate(d,.4,.18,-hw+1.21,.24,B-.69,Math.PI,(c,W2,H2)=>{c.clearRect(0,0,W2,H2);tx(c,'CABLES.',W2/2,H2*.34,50,'#2a2a30',W2-10,HAND);tx(c,'PROBABLY.',W2/2,H2*.78,34,'#8a2a22',W2-10,HAND)}).rotation.y=Math.PI-.1};

/* ===================== THE SIDE LOT ===================== */
/* a lawn that gets used: blades, lush and dry patches, clover, the paths worn to dirt with stones in, damp round the pool, beds along the houses, and the garage's concrete apron behind the plate */
GXR.floor.sidelot=function(c,W,H,X,Z,S,A){const R=gxRnd(2203),hw=A.hw;
 gxBlot(c,R,46,0,0,W,H,60,200,['rgba(30,70,20,.10)','rgba(190,200,90,.08)','rgba(20,60,30,.09)','rgba(214,196,110,.07)']);
 /* blades: thousands of short strokes, darker at the root */
 c.lineCap='round';const bl=['rgba(52,104,34,.55)','rgba(104,168,66,.5)','rgba(38,84,28,.5)','rgba(126,180,78,.4)','rgba(74,130,44,.5)'];for(let i=0;i<26000;i++){const x=R()*W,y=R()*H,l=3+R()*5;c.strokeStyle=bl[i%5];c.lineWidth=.8+R()*.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*3,y-l);c.stroke()}
 /* the mower's stripes, put back over the blades */
 for(let i=0;i<14;i++){c.fillStyle=i%2?'rgba(255,255,220,.05)':'rgba(0,30,0,.07)';c.fillRect(0,i*H/14,W,H/14)}
 /* clover, and where the dog goes */
 for(let i=0;i<14;i++){const x=R()*W,y=R()*(H-200),r=16+R()*30;gxBlot(c,R,5,x-r,y-r,r*2,r*2,r*.5,r,['rgba(30,96,62,.30)']);gxSpeck(c,R,16,x-r,y-r,r*2,r*2,['rgba(250,250,244,.85)'],1.8)}
 [[-3.2,-11.5],[4.6,-13.2],[-5.2,-2.6]].forEach(q=>gxBlot(c,R,6,X(q[0])-30,Z(q[1])-22,60,44,14,34,['rgba(196,176,84,.22)']));
 /* the dirt, again, with edges that are not circles and stones in it */
 const dirt=(x,z,r,a)=>{const px=X(x)+(R()-.5)*8,pz=Z(z)+(R()-.5)*8,g=c.createRadialGradient(px,pz,2,px,pz,r);g.addColorStop(0,'rgba(152,114,72,'+a+')');g.addColorStop(.55,'rgba(138,102,62,'+a*.75+')');g.addColorStop(1,'rgba(128,96,58,0)');c.fillStyle=g;c.fillRect(px-r,pz-r,r*2,r*2);
  gxSpeck(c,R,r*.5|0,px-r*.6,pz-r*.6,r*1.2,r*1.2,['rgba(92,66,38,.5)','rgba(196,168,128,.55)','rgba(110,84,52,.45)'],2.2)};
 for(let i=0;i<4;i++){const a=bpos(i),b=bpos(i+1);for(let k=0;k<=16;k++)dirt(lerp(a.x,b.x,k/16),lerp(a.z,b.z,k/16),18+R()*14,.5);for(let k=0;k<5;k++)dirt(a.x+(R()-.5)*.5,a.z+(R()-.5)*.5,30+R()*22,.6)}
 for(let k=0;k<6;k++)dirt((R()-.5)*.5,MOUND.z+(R()-.5)*.5,26+R()*20,.6);for(let k=1;k<8;k++)dirt((R()-.5)*.1,-k*.5,14+R()*8,.3);
 [-.62,.62].forEach(x=>{for(let k=0;k<5;k++)dirt(x+(R()-.5)*.2,(R()-.5)*.7,20+R()*10,.55)});
 /* damp round the pool, dead grass by the AC, bare by the bins, mulch along the tomato bed */
 gxStain(c,R,X(RMX(A,-4.3)),Z(-6.0),64,'20,56,24',.5);gxStain(c,R,X(RMX(A,-4.6))+26,Z(-8.85),50,'186,170,92',.5);gxStain(c,R,X(RMX(A,4.45))-30,Z(RMZ(A,-11.25)),52,'132,100,60',.6);
 {const x0=X(RMX(A,4.3))-16,z0=Z(-9.7),h=Z(-6.5)-z0;c.fillStyle='rgba(70,46,28,.6)';c.fillRect(x0,z0,18,h);gxSpeck(c,R,300,x0-4,z0,24,h,['rgba(40,26,14,.7)','rgba(120,84,50,.6)'],3)}
 /* beds along the two houses: bare earth, a line of stones */
 [-1,1].forEach(s=>{const x0=s<0?0:W-.26*S,w=.26*S,z1=Z(1.5);const g=c.createLinearGradient(s<0?0:W,0,s<0?w*1.5:W-w*1.5,0);g.addColorStop(0,'rgba(74,52,32,.85)');g.addColorStop(.7,'rgba(84,60,36,.6)');g.addColorStop(1,'rgba(84,60,36,0)');c.fillStyle=g;c.fillRect(s<0?0:W-w*1.5,0,w*1.5,z1);
  gxSpeck(c,R,700,x0,0,w,z1,['rgba(40,28,16,.6)','rgba(150,130,100,.6)','rgba(110,90,66,.5)'],3)});
 /* the hose, left out, from the tap to the pool */
 {const p=[[-6.42,-1.6],[-6.0,-2.4],[-6.3,-3.4],[-5.7,-4.3],[-5.95,-5.3]],dr=(col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.beginPath();c.moveTo(X(p[0][0]),Z(p[0][1]));for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];c.quadraticCurveTo(X(a[0]+(i%2?.45:-.4)),Z((a[1]+b[1])/2),X(b[0]),Z(b[1]))}c.stroke()};c.save();c.translate(2,3);dr('rgba(10,30,10,.4)',6);c.restore();dr('#2e7a34',5);dr('rgba(150,220,140,.6)',1.4)}
 /* the apron: the garage's concrete, with a joint every couple of metres, an oil spot, and the lawn creeping onto it */
 {const z0=Z(1.52);c.fillStyle='#b6b1a6';c.fillRect(0,z0,W,H-z0);gxBlot(c,R,26,0,z0,W,H-z0,20,70,['rgba(255,255,255,.07)','rgba(0,0,0,.07)']);gxSpeck(c,R,2600,0,z0,W,H-z0,['rgba(60,60,60,.2)','rgba(240,236,226,.25)'],1.8);
  c.strokeStyle='rgba(50,48,44,.55)';c.lineWidth=3;for(let x=-4.4;x<hw;x+=2.2){c.beginPath();c.moveTo(X(x),z0);c.lineTo(X(x),H);c.stroke()}c.fillStyle='rgba(40,38,34,.5)';c.fillRect(0,z0,W,3);
  gxStain(c,R,X(1.2),Z(2.15),30,'30,28,30',.55);gxStain(c,R,X(-2.6),Z(2.2),18,'30,28,30',.4);gxCrack(c,R,X(-.6),z0,1.3,90,1.8,'rgba(40,38,34,.6)');
  for(let i=0;i<900;i++){const x=R()*W,l=4+R()*9;c.strokeStyle=bl[i%5].replace(/[\d.]+\)$/,'.9)');c.lineWidth=1.2;c.beginPath();c.moveTo(x,z0-2);c.lineTo(x+(R()-.5)*5,z0+l);c.stroke()}
  const g=c.createLinearGradient(0,H,0,H-.4*S);g.addColorStop(0,'rgba(20,18,16,.4)');g.addColorStop(1,'rgba(20,18,16,0)');c.fillStyle=g;c.fillRect(0,H-.4*S,W,.4*S)}
 gxEdge(c,W,H,.5*S,.22,'14,30,10',true)};
/* lap siding: each course lit along its top and dark where the next laps it, butt joints, nails, weather */
function gxSiding(col,rx,ry){return ctex(256,256,(c)=>{const R=gxRnd(col.charCodeAt(2)*7);c.fillStyle=col;c.fillRect(0,0,256,256);
 for(let i=0;i<8;i++){const y=i*32,v=R();c.fillStyle=v<.5?'rgba(0,0,0,'+v*.07+')':'rgba(255,255,255,'+(v-.5)*.08+')';c.fillRect(0,y,256,32);const g=c.createLinearGradient(0,y,0,y+32);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(.18,'rgba(255,255,255,.03)');g.addColorStop(.8,'rgba(0,0,0,.05)');g.addColorStop(.93,'rgba(0,0,0,.20)');g.addColorStop(1,'rgba(0,0,0,.42)');c.fillStyle=g;c.fillRect(0,y,256,32);
  for(let k=0;k<5;k++){c.fillStyle='rgba(0,0,0,.035)';c.fillRect(0,y+5+R()*20,256,1)}const jx=R()*256;c.fillStyle='rgba(0,0,0,.28)';c.fillRect(jx,y+1,1.5,29);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(jx+1.5,y+1,1,29);c.fillStyle='rgba(0,0,0,.3)';[jx-9,jx+11,jx+128].forEach(x=>c.fillRect((x+256)%256,y+25,1.6,1.6))}
 for(let i=0;i<9;i++){const x=R()*256,g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(40,40,30,.07)');g.addColorStop(1,'rgba(40,40,30,0)');c.fillStyle=g;c.fillRect(x,0,3+R()*8,256)}},rx,ry)}
function gxBrick(rx){return ctex(128,96,(c)=>{const R=gxRnd(9);c.fillStyle='#b8b0a2';c.fillRect(0,0,128,96);for(let r=0;r<3;r++)for(let k=-1;k<2;k++){const x=k*64+(r%2?32:0),v=R();c.fillStyle='rgb('+(140+v*40|0)+','+(70+v*22|0)+','+(52+v*16|0)+')';c.fillRect(x+2,r*32+2,60,28);c.fillStyle='rgba(255,255,255,.10)';c.fillRect(x+2,r*32+2,60,2);c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x+2,r*32+27,60,3)}gxSpeck(c,R,500,0,0,128,96,['rgba(0,0,0,.12)','rgba(255,255,255,.10)'],2);const g=c.createLinearGradient(0,60,0,96);g.addColorStop(0,'rgba(30,40,20,0)');g.addColorStop(1,'rgba(30,40,20,.4)');c.fillStyle=g;c.fillRect(0,60,128,36)},rx,1)}
/* grass standing against a wall, so the lawn does not meet the house in a ruled line */
function gxTuft(){return ctex(256,64,(c)=>{const R=gxRnd(41);c.clearRect(0,0,256,64);c.lineCap='round';for(let i=0;i<340;i++){const x=R()*256,h=14+R()*R()*46,k=R();c.strokeStyle=k<.33?'#3e7a2a':k<.66?'#5a9a3c':'#4a8a30';c.lineWidth=1.6+R()*1.6;c.beginPath();c.moveTo(x,66);c.quadraticCurveTo(x+(R()-.5)*6,64-h*.6,x+(R()-.5)*16,64-h);c.stroke()}for(let i=0;i<8;i++){c.fillStyle=i%2?'#f4f0a0':'#ffffff';c.fillRect(R()*256,30+R()*20,3,3)}})}
/* what is past everything: hills going blue, a tree line, roofs with a window lit, a water tower. No names on any of it. */
function gxSkyline(){return ctex(1024,256,(c)=>{const R=gxRnd(808),W=1024,H=256;c.clearRect(0,0,W,H);
 const ridge=(y0,amp,col,f)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=8){const a=x/W*6.2832;c.lineTo(x,y0-amp*(Math.sin(a*f)+.5*Math.sin(a*f*2+1.3)+.3*Math.sin(a*f*5+.4)))}c.lineTo(W,H);c.fill()};
 ridge(150,22,'rgba(150,128,168,.75)',2);ridge(170,14,'rgba(120,112,150,.85)',3);ridge(186,9,'rgba(86,100,110,.95)',5);
 /* the tree line */
 c.fillStyle='#3c5a40';for(let x=0;x<W;x+=7){const r=7+R()*10;c.beginPath();c.arc(x,204-R()*8,r,0,6.3);c.fill()}c.fillRect(0,204,W,52);
 /* roofs */
 for(let i=0;i<22;i++){const x=20+i*46+R()*16,w=22+R()*16,h=12+R()*8,y=214-R()*8,k=R();c.fillStyle=k<.5?'#6a6274':'#7a6a66';c.fillRect(x,y,w,h+10);c.fillStyle=k<.5?'#3c3848':'#4a3a38';c.beginPath();c.moveTo(x-3,y);c.lineTo(x+w/2,y-h*.7);c.lineTo(x+w+3,y);c.fill();if(R()<.6){c.fillStyle='#ffd27a';c.fillRect(x+4+R()*(w-10),y+4,4,4)}}
 /* a water tower and three pylons */
 {const x=700;c.fillStyle='#8a8494';c.fillRect(x-2,150,4,60);c.fillRect(x-16,150,3,60);c.fillRect(x+13,150,3,60);c.beginPath();c.ellipse(x,140,24,16,0,0,6.3);c.fill();c.fillStyle='#a49eac';c.beginPath();c.ellipse(x-5,136,14,9,0,0,6.3);c.fill()}
 c.strokeStyle='rgba(70,66,84,.9)';c.lineWidth=1.5;[180,330,480].forEach(x=>{c.beginPath();c.moveTo(x-9,206);c.lineTo(x,150);c.lineTo(x+9,206);c.moveTo(x-12,164);c.lineTo(x+12,164);c.moveTo(x-9,176);c.lineTo(x+9,176);c.stroke()});c.strokeStyle='rgba(70,66,84,.5)';c.lineWidth=1;c.beginPath();c.moveTo(168,164);c.quadraticCurveTo(255,176,318,164);c.moveTo(342,164);c.quadraticCurveTo(405,176,468,164);c.stroke();
 c.fillStyle='#34503a';for(let x=0;x<W;x+=9){const r=8+R()*9;c.beginPath();c.arc(x+R()*5,232-R()*6,r,0,6.3);c.fill()}c.fillRect(0,232,W,24);
 const g=c.createLinearGradient(0,120,0,256);g.addColorStop(0,'rgba(255,190,120,0)');g.addColorStop(1,'rgba(255,190,120,.34)');c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(0,0,W,H)})}
GXR.dress.sidelot=function(A,R){const g=R.g,ceil=R.ceil,hw=A.hw,D=A.depth,B=A.back,HH=5.4,len=D+B,d=keepG(g);
 const sides=[['wL','#6a88a8'],['wR','#e8d8a8']];sides.forEach(q=>gxFind(g,q[0]).forEach(m=>{m.material.map=gxSiding(q[1],len/2,HH/1.6)}));
 /* the footings under the siding are brick */
 const brick=gxBrick(len/.8);g.children.forEach(m=>{if(m.isMesh&&Math.abs(m.scale.y-.45)<1e-3&&m.scale.z>10)m.material=tmat(brick)});
 /* grass up the walls and the fence */
 const tf=gxTuft();[-1,1].forEach(s=>{const t=tf.clone();t.wrapS=T3.RepeatWrapping;t.repeat.set((D+1.5)/1.3,1);t.needsUpdate=true;gxCard(d,D+1.5,.3,s*(hw-.03),.15,(1.5-D)/2,-s*Math.PI/2,t)});
 {const t=tf.clone();t.wrapS=T3.RepeatWrapping;t.repeat.set(hw*2/1.3,1);t.offset.x=.37;t.needsUpdate=true;gxCard(d,hw*2,.3,0,.15,-D+.03,0,t)}
 const M=gxMB(),W='#f1efe8';
 /* shutters on every window, boxes of flowers under the top ones, corner boards, a second downspout each */
 [[-1,-3.4,1.25],[-1,-7.6,1.25],[-1,-5.5,3.6],[1,-2.2,1.3],[1,-6.2,1.3],[1,-9.6,3.6]].forEach(q=>{const s=q[0],x=s*hw,c=s<0?'#2c4462':'#7e3428';[-1,1].forEach(e=>{const z=q[1]+e*.93;M.box(x-s*.045,x,q[2]-.04,q[2]+1.34,z-.17,z+.17,c);for(let i=0;i<7;i++)M.box(x-s*.055,x-s*.045,q[2]+.08+i*.17,q[2]+.14+i*.17,z-.13,z+.13,shade(c,.8))});
  if(q[2]>3){M.box(x-s*.2,x,q[2]-.3,q[2]-.08,q[1]-.72,q[1]+.72,s<0?'#f1efe8':'#6a4a2c');M.box(x-s*.18,x-s*.02,q[2]-.1,q[2]-.06,q[1]-.7,q[1]+.7,'#3a2a1a');for(let i=0;i<9;i++){const z=q[1]-.62+i*.155;M.nub(x-s*.1,q[2]-.02+(i%2)*.03,z,.08,.07,.08,i%2?'#3a8a3a':'#2f7a34');M.nub(x-s*(.1+(i%3)*.03),q[2]+.05+(i%3)*.03,z+.03,.04,.04,.04,['#e84a6a','#f4d030','#f4f4f0','#e8703a'][i%4])}}});
 [-1,1].forEach(s=>{const x=s*hw;M.box(x-s*.045,x+s*.2,.45,HH,-D-.02,-D+.16,W);M.box(x-s*.045,x+s*.2,.45,HH,B-.16,B+.02,W);
  const dz=s<0?1.95:-14.4;M.box(x-s*.1,x-s*.02,.34,HH-.1,dz-.04,dz+.04,W);M.box(x-s*.3,x-s*.02,.2,.28,dz-.04,dz+.04,W,0,0,s*.5);[1.2,2.9,4.4].forEach(y=>M.box(x-s*.11,x,y,y+.04,dz-.055,dz+.055,'#c8c6be'))});
 /* a dryer vent, the gas meter, the gnome by the tomatoes (ours) */
 M.box(hw-.09,hw,.58,.76,-8.6,-8.4,W);M.box(hw-.13,hw-.07,.72,.78,-8.62,-8.38,'#d8d6ce');M.box(hw-.2,hw-.03,.5,.86,1.0,1.28,'#7a7e84');M.cyl(hw-.12,.3,1.14,.025,.5,'#5a5e64',0,0,6);M.cyl(hw-.12,.9,1.14,.07,.04,'#c8ccd0',Math.PI/2,0,8);
 {const x=hw-.3,z=-5.92;M.cyl(x,.1,z,.07,.2,'#3a6ad0',0,0,8,.8);M.sph(x,.24,z,.06,.06,.06,'#f0c8a0');M.sph(x,.2,z+.045,.04,.05,.03,'#f4f4f0');M.cyl(x,.36,z,.062,.2,'#d83030',0,0,8,0)}
 /* the fence gets a cap rail and a kick board, and the gap under it is shut */
 M.box(-hw,hw,A.fenceH-.05,A.fenceH+.012,-D-.07,-D+.05,'#7a5630');M.box(-hw,hw,0,.14,-D-.012,-D+.02,'#6a4a2a');
 /* PAST THE FENCE. The alley the van is parked in: gravel, two ruts, a verge. Then the backs of the houses on the next street. */
 M.box(-70,70,-.04,.006,-19.7,-17.1,'#958e80');[-18.95,-17.85].forEach(z=>M.box(-70,70,-.03,.022,z-.22,z+.22,'#7c7568'));M.box(-70,70,-.03,.05,-19.86,-19.7,'#b4b0a4');
 for(let i=0;i<36;i++){const x=-34+i*1.9+Math.sin(i*5)*.5;M.nub(x,.04,-17.0+Math.sin(i*3)*.08,.2,.16,.14,i%2?'#3e7a2a':'#4f8a34')}
 const fenceRow=(x0,x1,z,c)=>{M.box(x0,x1,0,1.5,z-.03,z+.03,c);for(let x=x0;x<=x1;x+=2.4)M.box(x-.06,x+.06,0,1.62,z-.06,z+.06,shade(c,.8))};
 fenceRow(-40,-13.2,-20.45,'#b89a6c');fenceRow(9.2,40,-20.45,'#d8d4c8');
 const house=(x,z,w,dp,h,wallc,roofc,rise,turn)=>{M.box(x-w/2,x+w/2,0,h,z-dp/2,z+dp/2,wallc);if(turn)M.gable(x,h,z,dp+.6,w/2+.35,rise,roofc,true);else M.gable(x,h,z,w+.6,dp/2+.35,rise,roofc);
  const zf=z+dp/2,n=Math.max(2,Math.round(w/2.4));for(let i=0;i<n;i++){const wx=x-w/2+w*(i+.5)/n,lit=(i*7+Math.abs(Math.round(x)))%3===0;[1.3,h>4.5?4.0:-1].forEach((y,k)=>{if(y<0)return;M.box(wx-.5,wx+.5,y,y+1.1,zf,zf+.05,lit&&!k?'#ffdf9a':'#51647c');M.box(wx-.58,wx+.58,y-.08,y,zf,zf+.09,'#f1efe8');M.box(wx-.04,wx+.04,y,y+1.1,zf+.04,zf+.07,'#f1efe8')})}
  M.box(x+w/2-1.3,x+w/2-.9,h+rise*.2,h+rise+.5,z-.3,z+.1,'#8a4a3a')};
 house(-20.2,-27,8,6.5,5.6,'#d4c29a','#5a4038',2.6);house(17.5,-27.5,7.5,6,5.4,'#9fb2ba','#3c3c48',2.4,true);house(-9.5,-46,9,6,5.8,'#e0c8b0','#6a3a2e',2.8);house(-31,-34,8,6,5.2,'#b8c4a0','#4a4038',2.4,true);house(29,-36,7,6,5.5,'#d8b8a8','#4a4450',2.5);
 /* a garage on the alley, its door down */
 M.box(3.6,8.2,0,2.7,-24.4,-20.4,'#c8c0b0');M.box(3.4,8.4,2.7,2.86,-24.6,-20.2,'#5a4a40');M.box(4.3,7.5,0,2.2,-20.4,-20.34,'#eeeae0');for(let i=1;i<5;i++)M.box(4.3,7.5,i*.44-.012,i*.44+.012,-20.34,-20.32,'#bcb6a8');
 /* a second pole down the alley, and the bin somebody left out */
 M.cyl(-22,4.2,-20.6,.1,8.4,'#5a4630',0,0,6);M.box(-22.9,-21.1,7.7,7.8,-20.65,-20.55,'#5a4630');M.box(-11.9,-11.3,0,.95,-17.0,-16.45,'#3a3e46');M.box(-11.94,-11.26,.95,1.01,-17.04,-16.41,'#2a2e36');
 /* the trees were two balls each: more of them */
 [[-9.6,-21,2.6],[-2.5,-23,3.2],[7.6,-25,3.6],[12.6,-20,2.8],[-14.6,-27,3.8],[1.5,-30,3.0]].forEach((t,i)=>{const h=t[2],c=['#2f6a2a','#3a7a30','#2a5a24','#3f8234'];[[-.7,.5,.3,.42],[.2,1.3,-.3,.4],[-.2,-.1,-.7,.36],[.75,.9,-.4,.33],[-.5,1.5,.1,.3]].forEach((q,k)=>M.sph(t[0]+q[0]*h*.5,h+.9+q[1]*h*.3,t[1]+q[2]*h*.5,h*q[3],h*q[3]*.9,h*q[3],c[(i+k)%4]));M.cyl(t[0]+.3,h*.75,t[1],.07,h*.5,'#5a3e26',0,-.6,5)});
 const mm=M.mesh(d,'gxSidelot');
 /* the far distance, on a curved card behind the hill and the Dome */
 const sk=gxSkyline();sk.wrapS=T3.RepeatWrapping;sk.repeat.set(2,1);const band=new T3.Mesh(new T3.CylinderGeometry(76,76,40,40,1,true,Math.PI*.4,Math.PI*1.2),new T3.MeshBasicMaterial({map:sk,transparent:true,depthWrite:false,side:T3.BackSide,fog:false}));band.position.set(0,16.2,-6);band.userData.keep=1;band.renderOrder=-1;band.name='gxSkyline';d.add(band);
 /* it goes to dusk with the sky */
 const m0=R.mood;R.mood=function(k){m0(k);const e=k*k;band.material.color.setRGB(1-.62*e,1-.6*e,1-.38*e)}};

/* ===================== THE LIVING ROOM ===================== */
/* boards with grain and knots and a shine by the window; the rug with a pile, wear down the base paths, and a shadow under its edge; a mat at the front door */
GXR.floor.living=function(c,W,H,X,Z,S,A){const R=gxRnd(3301),x0=X(-4.2),x1=X(4.2),z0=Z(-8.1),z1=Z(.95);
 c.save();c.beginPath();c.rect(0,0,W,H);c.rect(x0,z0-9,x1-x0,z1-z0+18);c.clip('evenodd');
 for(let y=0;y<H;y+=14){for(let k=0;k<7;k++){c.fillStyle=R()<.5?'rgba(70,36,12,.10)':'rgba(255,226,180,.07)';const x=R()*W;c.fillRect(x,y+1+R()*11,40+R()*160,1)}if(R()<.2){const x=R()*W,w=90+R()*60;c.fillStyle='rgba(60,30,10,.12)';c.fillRect(x,y,w,13)}if(R()<.16){const x=R()*W,yy=y+6;c.fillStyle='rgba(50,24,8,.5)';c.beginPath();c.ellipse(x,yy,5,3,0,0,6.3);c.fill();c.strokeStyle='rgba(50,24,8,.25)';c.lineWidth=1;c.beginPath();c.ellipse(x,yy,10,5.5,0,0,6.3);c.stroke()}}
 gxBlot(c,R,30,0,0,W,H,80,220,['rgba(255,236,200,.05)','rgba(40,20,6,.06)']);
 /* light off the window lies along the boards at the far end */
 {const g=c.createLinearGradient(0,0,0,Z(-9));g.addColorStop(0,'rgba(255,240,214,.16)');g.addColorStop(1,'rgba(255,240,214,0)');c.fillStyle=g;c.fillRect(X(A.gw+1.2),0,3.6*S,Z(-9))}
 /* the rug's shadow on the boards */
 [[x0-7,z0-16,x1-x0+14,7,0,1],[x0-7,z1+9,x1-x0+14,8,0,-1],[x0-8,z0-9,8,z1-z0+18,1,0],[x1,z0-9,9,z1-z0+18,-1,0]].forEach(q=>{c.fillStyle='rgba(30,14,4,.22)';c.fillRect(q[0],q[1],q[2],q[3])});
 /* the mat at the front door. CANON words: SHOES OFF. (the room's own line) */
 {const mx=X(A.hw-1.02),mz=Z(-1.68),w=.84*S,h=.86*S;c.fillStyle='#6e5638';c.fillRect(mx,mz,w,h);gxSpeck(c,R,1100,mx,mz,w,h,['rgba(40,26,12,.4)','rgba(170,140,96,.4)'],2);c.strokeStyle='#3a2a18';c.lineWidth=4;c.strokeRect(mx+4,mz+4,w-8,h-8);c.save();c.translate(mx+w/2,mz+h/2);c.rotate(-Math.PI/2);tx(c,'SHOES',0,-9,24,'#2a1c10',h-16);tx(c,'OFF.',0,15,24,'#2a1c10',h-16);c.restore();c.fillStyle='rgba(30,14,4,.2)';c.fillRect(mx+2,mz+h,w,4)}
 gxEdge(c,W,H,.45*S,.26,'30,14,4');c.restore();
 /* the rug */
 c.save();c.beginPath();c.rect(x0,z0,x1-x0,z1-z0);c.clip();
 for(let i=0;i<30000;i++){c.fillStyle=i%3?'rgba(0,0,0,.07)':'rgba(255,255,255,.06)';c.fillRect(x0+R()*(x1-x0),z0+R()*(z1-z0),1.2,2.4)}
 const wear=(u,v,r)=>{const g=c.createRadialGradient(X(u),Z(v),0,X(u),Z(v),r);g.addColorStop(0,'rgba(214,204,180,.13)');g.addColorStop(1,'rgba(214,204,180,0)');c.fillStyle=g;c.fillRect(X(u)-r,Z(v)-r,r*2,r*2)};
 for(let i=0;i<4;i++){const a=bpos(i),b=bpos(i+1);for(let k=0;k<=10;k++)wear(lerp(a.x,b.x,k/10),lerp(a.z,b.z,k/10),26+R()*12)}wear(0,MOUND.z,44);wear(0,.1,54);
 c.strokeStyle='rgba(20,10,10,.35)';c.lineWidth=2;c.strokeRect(x0+13,z0+13,x1-x0-26,z1-z0-26);c.strokeStyle='rgba(255,240,200,.25)';c.strokeRect(x0+25,z0+25,x1-x0-50,z1-z0-50);
 {const g=c.createLinearGradient(x0,0,x0+10,0);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x0,z0,10,z1-z0)}c.restore()};
/* the walls: paper above a rail, boards below it, a skirting and a cornice. One strip, repeated along every wall. */
function gxPaper(rx){return ctex(256,512,(c)=>{const R=gxRnd(61),W=256,top=16,rail=349,skirt=486;c.fillStyle='#8fae9a';c.fillRect(0,0,W,512);
 for(let i=0;i<8;i++){c.fillStyle=i%2?'rgba(255,255,255,.055)':'rgba(20,50,40,.045)';c.fillRect(i*32,top,32,rail-top);c.fillStyle='rgba(240,236,214,.16)';c.fillRect(i*32,top,1,rail-top)}
 /* a small lantern, over and over (ours) */
 for(let r=0;r<9;r++)for(let k=0;k<4;k++){const x=k*64+(r%2?48:16),y=top+22+r*37;c.fillStyle='rgba(244,236,206,.26)';c.beginPath();c.moveTo(x,y-9);c.lineTo(x+6,y);c.lineTo(x,y+9);c.lineTo(x-6,y);c.fill();c.fillStyle='rgba(255,214,120,.5)';c.fillRect(x-1.5,y-2,3,4);c.fillStyle='rgba(40,70,56,.3)';c.fillRect(x-.5,y-14,1,5)}
 gxSpeck(c,R,1600,0,top,W,rail-top,['rgba(0,0,0,.03)','rgba(255,255,255,.035)'],2.4);
 let g=c.createLinearGradient(0,top,0,top+50);g.addColorStop(0,'rgba(20,30,24,.28)');g.addColorStop(1,'rgba(20,30,24,0)');c.fillStyle=g;c.fillRect(0,top,W,50);
 /* cornice */
 c.fillStyle='#f4efe4';c.fillRect(0,0,W,top);c.fillStyle='rgba(0,0,0,.10)';c.fillRect(0,5,W,1.5);c.fillRect(0,11,W,1.5);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,top,W,2);
 /* boards */
 c.fillStyle='#ece6d8';c.fillRect(0,rail,W,512-rail);for(let x=0;x<W;x+=16){c.fillStyle='rgba(90,80,60,.34)';c.fillRect(x,rail+12,1.5,skirt-rail-12);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x+1.5,rail+12,1,skirt-rail-12)}
 gxSpeck(c,R,500,0,rail,W,512-rail,['rgba(0,0,0,.03)','rgba(255,255,255,.05)'],2);
 /* the rail */
 c.fillStyle='rgba(20,30,24,.3)';c.fillRect(0,rail-3,W,3);c.fillStyle='#f6f2e8';c.fillRect(0,rail,W,12);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(0,rail,W,2);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(0,rail+12,W,3);
 /* the skirting */
 c.fillStyle='rgba(0,0,0,.16)';c.fillRect(0,skirt-3,W,3);c.fillStyle='#f6f2e8';c.fillRect(0,skirt,W,26);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(0,skirt,W,2);g=c.createLinearGradient(0,470,0,512);g.addColorStop(0,'rgba(40,24,10,0)');g.addColorStop(1,'rgba(40,24,10,.34)');c.fillStyle=g;c.fillRect(0,470,W,42)},rx,1)}
GXR.dress.living=function(A,R){const g=R.g,ceil=R.ceil,hw=A.hw,D=A.depth,B=A.back,H=A.ceil,len=D+B,d=keepG(g),dc=keepG(ceil);
 const pp=gxPaper(len/1.35);['wL','wR','wF'].forEach(n=>gxFind(g,n).forEach(m=>{const t=n==='wF'?pp.clone():pp;if(n==='wF'){t.repeat.set(Math.round(hw*2/1.35),1);t.needsUpdate=true}m.material.map=t}));
 /* the ceiling: plaster, darker into the corners, a rose round the fan */
 ceil.children.forEach(m=>{if(m.isMesh&&m.geometry.type==='PlaneGeometry'&&m.geometry.parameters.width>10)m.material=rim(tmat(ctex(256,256,(c)=>{const Q=gxRnd(8);c.fillStyle='#fdfbf6';c.fillRect(0,0,256,256);gxSpeck(c,Q,2400,0,0,256,256,['rgba(0,0,0,.02)','rgba(255,255,255,.05)'],1.6);gxEdge(c,256,256,30,.1,'70,50,30');
   const fx=128,fz=(B+4.2)/len*256;c.strokeStyle='rgba(120,100,76,.34)';c.lineWidth=1.5;[9,13].forEach(r=>{c.beginPath();c.ellipse(fx,fz,r,r*hw*2/len,0,0,6.3);c.stroke()});for(let i=0;i<12;i++){const a=i/12*6.3;c.beginPath();c.moveTo(fx+Math.cos(a)*5,fz+Math.sin(a)*5*hw*2/len);c.lineTo(fx+Math.cos(a)*9,fz+Math.sin(a)*9*hw*2/len);c.stroke()}})))});
 const M=gxMB(),W='#f6f2e8',WS='#dcd6c8';
 /* skirting and rail that stand off the wall, on the two side walls and the far one (the wall behind the plate is looked through, so it stays flat) */
 [-1,1].forEach(s=>{M.box(s*(hw-.028),s*hw,0,.135,-D,B,W);M.box(s*(hw-.034),s*hw,.135,.15,-D,B,WS);M.box(s*(hw-.032),s*hw,.8,.865,-D,B,W)});M.box(-hw,hw,0,.135,-D,-D+.028,W);
 /* THE KITCHEN DOOR, third base side: an opening with a casing, and the kitchen through it (the painting is ours) */
 {const z=-.1,x=-hw;M.box(x,x+.06,0,2.14,z-.6,z-.49,W);M.box(x,x+.06,0,2.14,z+.49,z+.6,W);M.box(x,x+.075,2.06,2.2,z-.64,z+.64,W);M.box(x,x+.05,0,.02,z-.49,z+.49,'#8a6a44')}
 plate(d,.98,2.06,-hw+.04,1.03,-.1,Math.PI/2,(c,W2,H2)=>{const g2=c.createLinearGradient(0,0,0,H2);g2.addColorStop(0,'#f2d79a');g2.addColorStop(1,'#e8c888');c.fillStyle=g2;c.fillRect(0,0,W2,H2);
  /* tiles going away */
  const fy=H2*.72;c.fillStyle='#efe6d2';c.fillRect(0,fy,W2,H2-fy);for(let r=0;r<7;r++){const y0=fy+(H2-fy)*Math.pow(r/7,1.6),y1=fy+(H2-fy)*Math.pow((r+1)/7,1.6);for(let k=-6;k<7;k++){if((r+k)&1)continue;const p=(y,kk)=>W2/2+kk*(18+(y-fy)*.55);c.fillStyle='#4a8a8e';c.beginPath();c.moveTo(p(y0,k),y0);c.lineTo(p(y0,k+1),y0);c.lineTo(p(y1,k+1),y1);c.lineTo(p(y1,k),y1);c.fill()}}
  /* the counter, the cupboards, the window over the sink */
  c.fillStyle='#f6f2e8';c.fillRect(0,H2*.5,W2*.62,H2*.22);c.fillStyle='#8a6a44';c.fillRect(0,H2*.49,W2*.64,H2*.018);c.strokeStyle='rgba(90,80,60,.5)';c.lineWidth=2;[.02,.22,.42].forEach(u=>c.strokeRect(W2*u+3,H2*.52,W2*.18,H2*.18));
  c.fillStyle='#f6f2e8';c.fillRect(0,H2*.1,W2*.3,H2*.2);c.strokeRect(4,H2*.11,W2*.13,H2*.18);c.strokeRect(W2*.15,H2*.11,W2*.13,H2*.18);
  c.fillStyle='#fff';c.fillRect(W2*.34,H2*.17,W2*.26,H2*.2);const g3=c.createLinearGradient(0,H2*.18,0,H2*.36);g3.addColorStop(0,'#3a4a8a');g3.addColorStop(1,'#f4a868');c.fillStyle=g3;c.fillRect(W2*.355,H2*.18,W2*.23,H2*.18);c.fillStyle='#fff';c.fillRect(W2*.465,H2*.18,3,H2*.18);
  /* the fridge, with what is stuck to it */
  c.fillStyle='#dfe3e6';c.fillRect(W2*.66,H2*.2,W2*.34,H2*.56);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(W2*.66,H2*.4,W2*.34,2);c.fillStyle='#9aa0a6';c.fillRect(W2*.69,H2*.28,3,H2*.09);c.fillRect(W2*.69,H2*.44,3,H2*.14);
  [['#f07830',.76,.26],['#48a0f0',.86,.3],['#f0d020',.8,.34],['#58c048',.9,.24]].forEach(q=>{c.fillStyle=q[0];c.fillRect(W2*q[1],H2*q[2],9,9)});c.fillStyle='#fbfbf4';c.fillRect(W2*.76,H2*.45,W2*.17,H2*.1);c.strokeStyle='#c83838';c.lineWidth=2;c.beginPath();c.arc(W2*.845,H2*.5,8,0,6.3);c.stroke();
  /* a lamp, and the shade of the doorway on everything */
  c.fillStyle='#2a2a2e';c.fillRect(W2*.5-1,0,2,H2*.07);c.fillStyle='#ffe9a8';c.beginPath();c.moveTo(W2*.44,H2*.1);c.lineTo(W2*.56,H2*.1);c.lineTo(W2*.53,H2*.06);c.lineTo(W2*.47,H2*.06);c.fill();
  [[0,24,1],[W2,W2-24,1]].forEach(q=>{const s=c.createLinearGradient(q[0],0,q[1],0);s.addColorStop(0,'rgba(30,20,10,.5)');s.addColorStop(1,'rgba(30,20,10,0)');c.fillStyle=s;c.fillRect(Math.min(q[0],q[1]),0,24,H2)});const s=c.createLinearGradient(0,0,0,30);s.addColorStop(0,'rgba(30,20,10,.5)');s.addColorStop(1,'rgba(30,20,10,0)');c.fillStyle=s;c.fillRect(0,0,W2,30)},{e:'#ffffff',ei:.3});
 /* THE FRONT DOOR, first base side, shut, with the shoes that came off */
 {const z=-1.25,x=hw,dc2='#2f5c5a';M.box(x-.06,x,0,2.14,z-.6,z-.49,W);M.box(x-.06,x,0,2.14,z+.49,z+.6,W);M.box(x-.075,x,2.06,2.2,z-.64,z+.64,W);M.box(x-.045,x,0,2.06,z-.49,z+.49,dc2);
  [[.2,.95,-.38,-.04],[.2,.95,.04,.38],[1.1,1.9,-.38,-.04],[1.1,1.9,.04,.38]].forEach(q=>{M.box(x-.055,x-.045,q[0],q[1],z+q[2],z+q[3],shade(dc2,1.14));M.box(x-.06,x-.055,q[0]+.06,q[1]-.06,z+q[2]+.06,z+q[3]-.06,shade(dc2,.9))});
  M.sph(x-.09,1.02,z+.4,.035,.035,.035,'#d8b040');M.box(x-.05,x-.045,.98,1.12,z+.37,z+.43,'#b8943a');M.box(x-.052,x-.045,1.38,1.42,z-.12,z+.12,'#b8943a');
  [['#c83838',-.52],['#f4f4f0',-.3],['#3a6ad0',-.05],['#3a2a1a',.2],['#e8b830',.42]].forEach((q,i)=>{[0,.11].forEach(e=>{const zz=q[1]+e+.02;M.box(x-.3-(i%2)*.03,x-.06,0,.07,zz-.04,zz+.04,q[0]);M.box(x-.16,x-.06,.07,.11,zz-.04,zz+.04,shade(q[0],.85))})})}
 /* the radiator under the window */
 {const x0=A.gw+1.9,zz=-D+.05;for(let i=0;i<16;i++)M.box(x0+i*.15,x0+i*.15+.1,.14,.74,zz,zz+.13,i%2?'#e9e4d8':'#f2eee4');M.box(x0-.02,x0+2.37,.7,.76,zz,zz+.15,'#f2eee4');M.cyl(x0-.08,.3,zz+.07,.02,.5,'#b8b0a0',0,0,6);M.cyl(x0-.08,.56,zz+.07,.035,.05,'#3a3a40',0,0,6)}
 /* sockets, and the lamp's cord along the skirting to one */
 M.box(hw-.04,hw,.26,.38,-5.14,-5.06,W);M.box(-hw,-hw+.04,.26,.38,-6.44,-6.36,W);M.box(hw-.42,hw-.04,.004,.02,-5.52,-5.5,'#2a2a2e');M.box(hw-.055,hw-.04,.004,.02,-5.52,-5.1,'#2a2a2e');M.box(hw-.05,hw-.036,.02,.28,-5.11,-5.09,'#2a2a2e');
 /* the dog's things by his bed, blocks by the table, the papers under it */
 {const bx0=RMX(A,-4.25);M.sph(bx0+.75,.036,-1.95,.036,.036,.036,'#c8e040');M.cyl(bx0+.15,.03,-.55,.022,.2,'#f4f0e0',Math.PI/2,.5,6);[[-.1,.0],[.1,.0]].forEach(q=>M.sph(bx0+.15+q[0]*.9,.035,-.55+q[0]*.45,.034,.034,.034,'#f4f0e0'));M.cyl(bx0-.6,.03,-2.1,.11,.06,'#3a6ad0',0,0,12);M.cyl(bx0-.6,.055,-2.1,.09,.02,'#8a5a3a',0,0,12)}
 {const x=-hw+.5,z=-5.85;[['#c83838',0,0,0,.1],['#e8b830',.11,0,.03,-.2],['#3a6ad0',.05,.1,.02,.4],['#3a9a5a',.3,0,.16,.7],['#f4f0e0',.27,0,-.13,.2]].forEach(q=>M.add(gBox(),x+q[1],.05+q[2],z+q[3],.1,.1,.1,q[0],0,q[4],0));
  M.box(x+.45,x+.62,.03,.1,z+.3,z+.56,'#d83a3a',0,.4);M.box(x+.47,x+.56,.1,.16,z+.33,z+.44,'#f4f0e0',0,.4);[[.46,.32],[.6,.38],[.5,.52],[.63,.56]].forEach(q=>M.cyl(x+q[0],.03,z+q[1],.03,.025,'#1c1c20',0,Math.PI/2,8));
  const tz=-4.2,tx0=RMX(A,-4.5);[.0,.022,.044].forEach((y,i)=>M.add(gBox(),tx0+.05,.012+y,tz+.2,.3,.02,.22,['#e8e0d0','#c8d8e8','#f0d8c0'][i],0,i*.2-.1,0))}
 /* the bookshelf had its books shut inside it: spines you can see, a gap, one fallen over */
 {const Q=gxRnd(19),bz=RMZ(A,-10.08),bc=['#8a2a22','#2a4a6a','#e8b830','#3a7a4a','#e8e0d0','#5a3a6a','#c86a40','#30a898','#1a1a22'];for(let r=0;r<2;r++){let x=-.9;while(x<.86){const w=.035+Q()*.05,h=.24+Q()*.14;if(Q()<.1){x+=.12;continue}if(Q()<.06){M.box(x,x+h,.1+r*.5,.1+r*.5+w,bz+.12,bz+.335,bc[(Q()*9)|0]);x+=h+.02;continue}M.box(x,x+w,.1+r*.5,.1+r*.5+h,bz+.14,bz+.33+Q()*.012,bc[(Q()*9)|0]);x+=w+.004}}}
 M.mesh(d,'gxLiving');
 /* a cornice that stands off the ceiling on three sides */
 const C=gxMB();[-1,1].forEach(s=>{C.box(s*(hw-.07),s*hw,H-.05,H,-D,B,W);C.box(s*(hw-.04),s*hw,H-.11,H-.05,-D,B,WS)});C.box(-hw,hw,H-.05,H,-D,-D+.07,W);C.box(-hw,hw,H-.11,H-.05,-D,-D+.04,WS);C.mesh(dc,'gxLivingCeil')};
