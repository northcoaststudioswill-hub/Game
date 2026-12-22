#!/usr/bin/env python3
"""Spin City level (key 'spin', job 'spin'): python3 patch.py in.html out.html
Inserts the BLV.def('spin',...) block just before the line '/* ---------- BLV levels end ---------- */'.
Insert only: it touches nothing else, so it applies on top of the other levels in any order. No engine changes."""
import sys
M='/* ---------- BLV levels end ---------- */'
BLK=r"""
/* ---------- BLV level: SPIN CITY · "THE SPIN CYCLE" (Tinfoil Ted). Builder: spin. Design: LEVELS.md section 4.
   Under the laundromat floor, through three giant washer drums that turn around you (WASH, RINSE, SPIN), a dark fold room where the
   windows listen, a shaft of Ted's red string, and Dryer Six, which is a listening device. Every placement, rule and look here is mine
   unless a line says canon; the lines are canon except where REPORT.md flags them. Level-local code only: no engine changes. ---------- */
BLV.def('spin',function(L){
const PI=Math.PI,DG=PI/180,TED='TINFOIL TED',HAL='HAL · THE BOOTH',NIG='NIGEL · THE BOOTH';
const LINT='#b9b3cf';
L.theme({floor:'#7e8290',wall:'#5c6676',ceil:'#343a46',trim:'#d8dde2',pipe:'#a0a8b0'});
L.ambient('#d4e4f6','#3c3650',.66);L.fog('#131722');L.spawnCap=8;L.killY=-24;
L.specialLine="TED: That's part of it. That's all part of it.";
const LX=x=>L.ox+x,LY=y=>L.oy+y,LZ=z=>L.oz+z;
/* ---------- materials and textures (mine) ---------- */
const M={conc:L.grime('#8c8e96'),concD:L.grime('#676a76'),tile:L.grime('#6f9a96'),wallS:L.grime('#5c6676'),
 enamel:L.mat('#eef2f4',{shiny:true}),chrome:L.mat('#d9e0e6',{shiny:true,metalness:.85,roughness:.22}),steel:L.mat('#9aa4ae',{shiny:true,metalness:.6,roughness:.35}),
 dark:L.mat('#1c2028'),red:L.mat('#d8282e',{shiny:true}),wood:L.mat('#9a7048'),cot:L.mat('#5a6a48'),foil:L.mat('#e8ecf0',{shiny:true,metalness:.45,roughness:.22}),
 tan:L.mat('#c8b48a',{shiny:true}),pinkG:L.glow('#ff7ad8',.9),teal:L.glow('#58f0e0',1.1),amber:L.glow('#ffb040',1.2)};
const panelM=new THREE.MeshStandardMaterial({color:'#eef2f4',roughness:.35,metalness:.05,side:THREE.DoubleSide});
const holeT=canvasTex(128,128,(c,w,h)=>{c.fillStyle='#b4bec8';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(255,255,255,.12)');c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=16+i*32+(j%2)*16,y=16+j*32;c.fillStyle='#2a3038';c.beginPath();c.arc(x%w,y,6,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(x%w-1,y-2,3,0,TAU);c.fill()}});
holeT.wrapS=holeT.wrapT=THREE.RepeatWrapping;
const shellM=new THREE.MeshStandardMaterial({map:holeT,metalness:.5,roughness:.4,color:'#ffffff'});
const lintT=canvasTex(128,128,(c,w,h)=>{const r=rngOf(5);c.fillStyle='#c8c2dc';c.fillRect(0,0,w,h);for(let i=0;i<240;i++){const v=165+r()*80|0;c.strokeStyle=`rgba(${v},${v-10},${Math.min(255,v+16)},.6)`;c.lineWidth=1+r()*2.5;const x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+r()*18-9,y+r()*18-9,x+r()*22-11,y+r()*22-11);c.stroke()}});
lintT.wrapS=lintT.wrapT=THREE.RepeatWrapping;
const lintM=new THREE.MeshStandardMaterial({map:lintT,color:'#ffffff',roughness:.95,emissive:'#4a4460',emissiveIntensity:.35});
const lintM2=lintM.clone();lintM2.emissive=new THREE.Color('#9a4a8a');
/* Ted's cork board (mine text, after canon Ted): the clippings repeat every 4 m, so the whole shaft is covered */
const corkT=canvasTex(512,512,(c,w,h)=>{const r=rngOf(9);c.fillStyle='#b0824e';c.fillRect(0,0,w,h);for(let i=0;i<1600;i++){c.fillStyle=`rgba(${70+r()*60|0},${40+r()*40|0},20,.35)`;c.fillRect(r()*w,r()*h,2,2)}
 const notes=[['WHO OWNS THE DOME?','#f4f0e0'],['BIRDS','#fff59a'],['FOLLOW THE QUARTERS','#f4f0e0'],['DRYER 6 = ???','#ffd0e0'],['THEY RECORD','#d8f0ff'],['1500 SOCKS','#fff59a'],['NOT A DRYER','#f4f0e0'],['THE WINDOWS','#d8f0ff']];
 notes.forEach(([t,col],i)=>{const x=20+(i%3)*165+r()*20,y=24+Math.floor(i/3)*165+r()*30;c.save();c.translate(x+70,y+50);c.rotate((r()-.5)*.25);c.fillStyle=col;c.fillRect(-72,-50,144,100);c.fillStyle='#202020';c.font='900 19px Nunito, sans-serif';c.textAlign='center';
  const ws=t.split(' '),ln=[];let cur='';for(const wd of ws){if((cur+' '+wd).trim().length>10){ln.push(cur.trim());cur=wd}else cur+=' '+wd}ln.push(cur.trim());ln.forEach((s,k)=>c.fillText(s,0,-14+k*22-(ln.length-1)*8));c.restore();
  c.fillStyle='#e0302a';c.beginPath();c.arc(x+70,y+6,6,0,TAU);c.fill()});
 c.strokeStyle='#d8282e';c.lineWidth=3;c.beginPath();c.moveTo(90,30);c.lineTo(255,195);c.lineTo(420,40);c.lineTo(255,360);c.lineTo(90,200);c.stroke()});
corkT.wrapS=corkT.wrapT=THREE.RepeatWrapping;
const corkM=new THREE.MeshStandardMaterial({map:corkT,color:'#ffffff',roughness:.9});corkM.userData.wuv=1;
const TOW=['#f4f0ea','#7ac0e8','#ff9ac0','#ffd23d','#8ad890','#c8a0f0'].map(c=>L.mat(c));
/* ---------- little helpers ---------- */
const el2=(id,css)=>{let d=$(id);if(!d){d=document.createElement('div');d.id=id;document.body.append(d)}if(css!==undefined)d.style.cssText=css;return d};
const tedSay=t=>say(t,TED);
const killE=e=>{if(!e.alive)return;e.alive=false;e.sink=.001;burst(LX(e.x),LY(e.y)+.5,LZ(e.z),18,'#58f0ff',4,4,.5,1);tone(1200,300,.15,'square',.06);if(e.onDie)e.onDie(e,L)};
const wallX=(xc,t,z0,z1,y0,y1,holes)=>{/* collider-only wall in the plane x=xc, minus rectangular holes [za,zb,ya,yb] */
 const zs=[z0,z1];for(const h of holes)zs.push(h[0],h[1]);const zz=[...new Set(zs)].filter(v=>v>=z0&&v<=z1).sort((a,b)=>a-b);
 for(let i=0;i<zz.length-1;i++){const a=zz[i],b=zz[i+1],m=(a+b)/2;if(b-a<.01)continue;let ys=[[y0,y1]];
  for(const h of holes)if(m>h[0]&&m<h[1])ys=ys.flatMap(([p,q])=>{const o=[];if(h[2]>p)o.push([p,Math.min(q,h[2])]);if(h[3]<q)o.push([Math.max(p,h[3]),q]);return o});
  for(const[p,q]of ys)if(q-p>.01)L.colBox(xc,m,t/2,(b-a)/2,p,q)}};
/* a curved strip on the inside of a drum (axis along x), facing in */
function strip(r,len,a0,a1,seg,ru,rv){const pos=[],nor=[],uv=[],idx=[];for(let i=0;i<=seg;i++){const f=a0+(a1-a0)*i/seg,y=-r*Math.cos(f),z=r*Math.sin(f);
  for(const s of[0,1]){pos.push((s-.5)*len,y,z);nor.push(0,Math.cos(f),-Math.sin(f));uv.push(i/seg*ru,s*rv)}}
 for(let i=0;i<seg;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();return g}
const vcol=(g,c)=>{const col=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=col.r;a[i*3+1]=col.g;a[i*3+2]=col.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const flat=g=>{const o=g.index?g.toNonIndexed():g;o.deleteAttribute('uv');return o};
const vcMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.15});
/* ---------- THE DRUMS (mine): a washer drum 16 m across, turning on a horizontal axis along x. Gravity stays down. The shell is a
   bowl of colliders that never moves (it is round); the baffles move, and carry Brick up and round. WASH 8 s at 25°/s, RINSE 3 s
   stopped, SPIN 4 s at 90°/s. In SPIN the lint climbs the walls and takes Brick round with it (the surf). ---------- */
const PHS=[['WASH',8,25*DG],['RINSE',3,0],['SPIN',4,90*DG]],CYC=15,DRUMS=[];
const dialTex=PHS.map((_,k)=>canvasTex(384,96,(c,w,h)=>{c.fillStyle='#1a2230';rrect(c,0,0,w,h,20);c.fill();PHS.forEach(([n],i)=>{const x=10+i*124;c.fillStyle=i===k?(i===2?'#ff7ad8':i===1?'#58c8ff':'#7ae0a0'):'#33404e';rrect(c,x,14,116,68,14);c.fill();
 c.fillStyle=i===k?'#0b1420':'#8a96a4';c.font='900 30px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,x+58,49)})}));
function drum(o){const d=Object.assign({ang:0,w:0,tw:0,ph:0,pt:0,t0:0,left:8,dir:1,nb:3,b0:0,cyc:true,bafs:[],sl:[],la:0,doors:[]},o);DRUMS.push(d);
 const R=d.R,len=d.len,x0=d.cx-len/2,x1=d.cx+len/2,rm=R-.9;Object.assign(d,{x0,x1,rm});
 const piv=new THREE.Group();piv.position.set(d.cx,d.cy,d.cz);L.dyn(piv);d.piv=piv;
 piv.add(new THREE.Mesh(strip(R,len,0,TAU,LITE?30:48,Math.round(R*3),Math.round(len/2)),shellM));
 const[bx0,bx1]=d.bx||[x0+.15,x1-.15],bl=bx1-bx0,bc=(bx0+bx1)/2-d.cx;d.bxc=(bx0+bx1)/2;const gs=[];
 for(let i=0;i<d.nb;i++){const a=d.b0+i*TAU/d.nb;d.bafs.push({a,hx:bl/2,c:L.colBox(d.bxc,d.cz,bl/2,.5,-10000,-9999,0,{floorOnly:true,baf:true}),on:false,u:0,wz:0,wy:-99});
  const p=vcol(flat(new THREE.BoxGeometry(bl,1.8,.36)),'#eef3f6');p.translate(bc,-R+.9,0);p.rotateX(-d.dir*a);gs.push(p);
  const t=vcol(flat(new THREE.BoxGeometry(bl+.04,.26,.5)),'#ff7ad8');t.translate(bc,-R+1.8,0);t.rotateX(-d.dir*a);gs.push(t);
  for(let k=0;k<Math.floor(bl/2.4);k++){const q=vcol(flat(new THREE.BoxGeometry(.18,1.5,.44)),'#9aa8b4');q.translate(bc-bl/2+1.2+k*2.4,-R+.85,0);q.rotateX(-d.dir*a);gs.push(q)}}
 piv.add(new THREE.Mesh(mergeGeometries(gs,false),vcMat));
 /* the lint: a band on the inside that sloshes against the spin in WASH and climbs the walls in SPIN */
 const lp=new THREE.Group();lp.position.set(d.cx,d.cy,d.cz);L.dyn(lp);d.lp=lp;d.lm=new THREE.Mesh(strip(R-.06,len-.3,-.72,.72,14,3,Math.round(len/4)),d.lintMat||lintM);lp.add(d.lm);
 /* the bowl: 0.8 m slices along z, each topped where the circle is; the sides and ends are invisible walls up past the rim */
 const N=Math.round(2*R/.8),sw=2*R/N;for(let k=0;k<N;k++){const zc=d.cz-R+(k+.5)*sw,dz=zc-d.cz,top=d.cy-Math.sqrt(Math.max(0,R*R-dz*dz));d.sl.push(L.colBox(d.cx,zc,len/2,sw/2,d.cy-R-1.5,top,0,{dfl:d}))}
 for(const s of[-1,1])L.colBox(d.cx,d.cz+s*(R+.3),len/2,.3,d.cy-R-1.5,d.cy+R+6);
 /* the two ends: a washer's front panel (square, enamel, with the big chrome door ring on the outside) */
 for(const E of d.ends){const wt=E.wt||.6,xw=E.side>0?x1+wt/2:x0-wt/2,top=d.cy+R+6,S=R+.8,sh=new THREE.Shape();sh.moveTo(-S,-S);sh.lineTo(S,-S);sh.lineTo(S,S);sh.lineTo(-S,S);sh.closePath();const cols=[];
  for(const h of E.holes){const p=new THREE.Path(),u=h.u,v0=h.y0-d.cy,v1=h.y1-d.cy,hw=h.w/2;
   if(h.shape==='arch'){p.moveTo(u-hw,v0+.02);p.lineTo(u+hw,v0+.02);p.lineTo(u+hw,v1-hw);p.absarc(u,v1-hw,hw,0,PI,false);p.lineTo(u-hw,v0+.02);cols.push([d.cz+u-hw,d.cz+u+hw,h.y0-2,h.y1-.25])}
   else{p.absarc(u,(v0+v1)/2,hw,0,TAU,false);cols.push([d.cz+u-hw,d.cz+u+hw,h.y0,top+1]);L.add(new THREE.TorusGeometry(hw+.12,.16,8,LITE?18:28),M.chrome,[xw+E.side*.32,(h.y0+h.y1)/2,d.cz+u],[0,PI/2,0])}
   sh.holes.push(p);
   if(h.door){/* a porthole door: glass in a chrome rim, hinged on one side. Shut except in RINSE (washers lock the door while they turn) */
    const g=new THREE.Group();g.position.set(xw+E.side*.45,(h.y0+h.y1)/2,d.cz+u+hw);L.dyn(g);const gl=new THREE.Mesh(new THREE.CircleGeometry(hw,24),new THREE.MeshStandardMaterial({color:'#9ad8ff',transparent:true,opacity:.42,roughness:.05,metalness:.2,side:THREE.DoubleSide,depthWrite:false}));
    gl.position.z=-hw;gl.rotation.y=PI/2;g.add(gl);const rim=new THREE.Mesh(new THREE.TorusGeometry(hw,.14,8,24),M.chrome);rim.position.z=-hw;rim.rotation.y=PI/2;g.add(rim);
    const dc=L.colBox(xw,d.cz+u,wt/2+.1,hw,h.y0,top+1);d.doors.push({g,c:dc,y0:LY(h.y0),y1:LY(top+1),k:0,open:false,sd:E.side,xw,zc:d.cz+u,hx:wt/2+.1,hw})}}
  L.add(new THREE.ShapeGeometry(sh,LITE?12:20),panelM,[xw,d.cy,d.cz],[0,-PI/2,0],null,{occ:true});
  wallX(xw,wt,d.cz-R-1,d.cz+R+1,d.cy-R-1.5,top,cols);
  if(E.deco){const ox=xw+E.side*.45;L.add(new THREE.TorusGeometry(R-.5,.42,10,LITE?28:56),M.chrome,[ox,d.cy,d.cz],[0,PI/2,0]);
   L.box(xw+E.side*.2,d.cy+R+.8,d.cz,1.0,2.2,2*R+1.6,M.enamel,{noCol:true});
   for(const k of[-1,1])L.add(CYL(.55,.55,.3,LITE?10:18),M.chrome,[xw+E.side*.85,d.cy+R+1.9,d.cz+k*(R-1.2)],[0,0,PI/2]);
   if(E.dial){const m=new THREE.Mesh(new THREE.PlaneGeometry(4.6,1.15),new THREE.MeshBasicMaterial({map:dialTex[0],toneMapped:false}));m.position.set(xw+E.side*.72,d.cy+R+1.9,d.cz);m.rotation.y=E.side*PI/2;L.dyn(m);d.dial=m}}}
 L.zone(x0,x1,d.cy-R-.2,d.cy+R+2.5,d.cz-R,d.cz+R);return d}
function drumUpd(d,dt){if(d.cyc){d.pt+=dt;let t=((d.pt+d.t0)%CYC+CYC)%CYC,i=0;while(i<2&&t>=PHS[i][1]){t-=PHS[i][1];i++}if(i!==d.ph&&d.dial)d.dial.material.map=dialTex[i];d.ph=i;d.left=PHS[i][1]-t;d.tw=PHS[i][2]}
 d.w=lerp(d.w,d.tw,Math.min(1,dt*(d.tw>d.w?2.4:3.6)));if(Math.abs(d.w)<.004&&d.tw===0)d.w=0;d.ang+=d.w*dt;d.piv.rotation.x=-d.dir*d.ang;
 /* the lint: rests against the spin; in SPIN (or TUMBLE) it rides the wall round */
 const spin=d.cyc?d.ph===2:d.tumble;if(spin)d.la+=d.w*dt;else d.la=angLerp(d.la,-.3+Math.sin(T*1.3)*.05,Math.min(1,dt*1.8));d.lp.rotation.x=-d.dir*d.la;
 for(const b of d.bafs){const u=((b.a+d.ang)%TAU+TAU)%TAU,c=b.c,on=u>10*DG&&u<140*DG;b.u=u;
  if(on){const z=d.cz+d.dir*d.rm*Math.sin(u),y=d.cy-d.rm*Math.cos(u)+.2,wz=LZ(z),wy=LY(y);if(b.on){c.dx=0;c.dz=wz-c.z;c.dy=wy-c.y1}else{c.dx=c.dz=c.dy=0}
   c.x=LX(d.bxc);c.z=wz;c.y1=wy;c.y0=wy-.45;c.hz=Math.max(.55,.9*Math.abs(Math.sin(u)))+.08;b.on=true;b.wz=z;b.wy=y}
  else if(b.on){b.on=false;c.dx=c.dz=c.dy=0;c.y1=-9999;c.y0=-10000}}
 for(const q of d.doors){const want=d.cyc&&d.ph===1&&d.left<2.85?1:0;q.k=clamp(q.k+(want?1:-1)*dt*3,0,1);q.g.rotation.y=-q.sd*q.k*1.45;
  if(q.k>.6&&!q.open){q.open=true;q.c.y0=-10000;q.c.y1=-9999;tone(700,900,.08,'triangle',.04)}else if(q.k<.4&&q.open&&!(Math.abs(P.x-L.ox-q.xw)<q.hx+.6&&Math.abs(P.z-L.oz-q.zc)<q.hw+.6&&P.y<q.y1&&P.y+2.4>q.y0)){q.open=false;q.c.y0=q.y0;q.c.y1=q.y1;tone(300,200,.1,'square',.04)}}}
const inDrum=(d,px,py,pz)=>px>d.x0&&px<d.x1&&Math.abs(pz-d.cz)<d.R+.2&&py>d.cy-d.R-.5&&py<d.cy+d.R+1;

/* =================== S1 · UNDER THE MACHINES (x 22..56, z 0..14) =================== */
L.room(39,7,34,14,{h:6.5,floor:false,floorMat:M.conc,wallMat:M.wallS,doors:[['w',0,4,4.5]]});
for(const[x0,x1]of[[22,30],[33.5,40],[43,56]])L.box((x0+x1)/2,-1,7,x1-x0,1,14,M.conc);
L.sludge(31.75,-.3,7,3.5,14,{color:LINT});L.sludge(41.5,-.3,7,3,14,{color:LINT});
L.box(31.75,-6,7,1.5,7,1.5,M.concD);/* a stepping stone in the lint */
L.start(46,0,9,-PI/2,{ladder:[47.6,9,-PI/2]});
L.light(46,5.6,9,'#ffe2b8',30,22);L.light(28,5.6,7,'#c0d8ff',28,22);
L.sign(44,4.3,.05,'SPIN CITY · UNDERNEATH',{sub:'OPEN 24 HOURS. THE WINDOWS LISTEN.',w:5.2,h:1.4,bg:'#12324a',edge:'#7ae0d0'});
/* machine bases: the concrete feet of the washers upstairs, with their pipes going up through the ceiling */
for(const[x,z]of[[25,2.2],[28,2.2],[36,2.2],[38.5,11.8],[47,2.2],[50,11.8],[35.6,11.8]]){L.box(x,0,z,2.2,1.2,2.2,M.concD);L.pipe(x,1.2,z+(z<7?-.6:.6),x,6.5,z+(z<7?-.6:.6),.3,M.steel,{flanges:false});
 L.add(new THREE.CircleGeometry(1.15,LITE?12:22),M.dark,[x,6.47,z+(z<7?1.6:-1.6)],[PI/2,0,0])}
L.pipe(22.4,5.7,1,55.6,5.7,1,.26,null,{noCol:true});L.pipe(22.4,5.3,13,55.6,5.3,13,.18,M.chrome,{noCol:true});
/* the quarter chute along the ceiling: quarters drip from it all the way to the change machine. Follow the quarters. */
{const g=new THREE.Group();g.position.set(39,5.25,7);g.rotation.z=Math.atan2(.9,33);g.add(PM2(new THREE.BoxGeometry(33,.12,1),M.chrome,0,0,0));for(const s of[-1,1])g.add(PM2(new THREE.BoxGeometry(33,.4,.08),M.chrome,0,.2,s*.5));L.deco(g)}
function PM2(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);return m}
/* the change machine. It reports to someone (canon). Stomp the coin slot on top to jam it. */
L.box(25,0,11.6,1.9,2.6,1.5,M.tan);L.box(25,2.6,11.6,1.6,.1,1.2,M.dark,{noCol:true});L.add(new THREE.BoxGeometry(.06,.9,.9),M.amber,[26,1.5,11.6]);
L.sign(26.02,2.1,11.6,'CHANGE',{sub:'REPORTS TO SOMEONE',w:1.4,h:.8,ry:PI/2,bg:'#3a2a10',edge:'#ffb040'});
const CM={jam:false,t:2,n:0};
const slot=L.switch(25,2.6,11.6,{how:'step',on:()=>{CM.jam=true;burst(LX(25),LY(3),LZ(11.6),30,'#d8dde2',5,6,.7,1);noise(.4,800,2,.12,'bandpass',300);banner('JAMMED','The change machine stops reporting. For now.');
 const s=SOX[0];if(!s.got){s.x=25;s.y=1.2;s.z=9.4;burst(LX(25),LY(1.2),LZ(9.4),20,'#58f0ff',3,4,.6,1)}}});
/* Ted's Corner (secret, canon "Ted lives in the corner"): behind a stack of washers that only slides aside for a quiet approach */
L.box(53.65,0,4.8,4.7,6.5,.4,M.wallS);L.box(51.1,0,.3,.4,6.5,.6,M.wallS);L.box(51.1,3.2,2.55,.4,3.3,4.9,M.wallS);
const STK={g:new THREE.Group(),c:L.colBox(51.05,2.5,.5,1.9,0,3.2),k:0,open:false,ok:false,inn:false,hint:false};
{const g=STK.g;g.position.set(51.05,0,2.5);for(const[y,z]of[[0,-.95],[0,.95],[1.6,-.95],[1.6,.95]]){g.add(PM2(RBOX(.95,1.55,1.85,.1),M.enamel,0,y+.78,z));const r=new THREE.Mesh(new THREE.TorusGeometry(.5,.07,6,16),M.chrome);r.position.set(-.5,y+.85,z);r.rotation.y=PI/2;g.add(r);
  const gl=new THREE.Mesh(new THREE.CircleGeometry(.45,16),M.dark);gl.position.set(-.49,y+.85,z);gl.rotation.y=-PI/2;g.add(gl)}L.dyn(g)}
L.box(54.4,0,2.4,1,.5,2.2,M.cot);L.box(54.4,.5,1.6,.9,.16,.5,L.mat('#e8e0d0'));L.box(52.4,0,.7,.7,.9,.7,M.wood);
{const g=new THREE.Group();g.position.set(52.4,.9,.7);g.add(PM2(new THREE.BoxGeometry(.55,.35,.3),M.foil,0,.18,0));g.add(PM2(CYL(.02,.02,.7,5),M.foil,.18,.6,0));L.deco(g)}
{const t=canvasTex(256,180,(c,w,h)=>{c.fillStyle='#e8dcc0';c.fillRect(0,0,w,h);c.fillStyle='#7ac0e8';c.beginPath();c.ellipse(80,100,70,50,0,0,TAU);c.fill();c.fillStyle='#9ac890';c.fillRect(150,20,90,140);
  c.fillStyle='#303030';c.font='900 18px Nunito, sans-serif';c.fillText('BAYFRONT',150,170);c.strokeStyle='#d8282e';c.lineWidth=3;const pts=[[40,40],[190,60],[110,150],[220,130],[60,120],[190,60]];c.beginPath();c.moveTo(...pts[0]);for(const p of pts)c.lineTo(...p);c.stroke();
  for(const p of pts){c.fillStyle='#e0302a';c.beginPath();c.arc(p[0],p[1],5,0,TAU);c.fill()}});
 L.add(new THREE.PlaneGeometry(2.2,1.55),new THREE.MeshBasicMaterial({map:t,toneMapped:false}),[54.1,2.6,.04])}
L.light(54,4.5,2.4,'#fff0c0',16,9);
const ENT=L.checkpoint(24,0,3);
/* corridor west to Drum One */
L.corridor(16,7,22,7,{w:4,h:4.5,wallMat:M.wallS,floorMat:M.conc});

/* =================== S2 · DRUM ONE (axis x, centre (10,8,7), R 8) =================== */
const D1=drum({name:'DRUM ONE',cx:10,cy:8,cz:7,R:8,len:12,dir:1,b0:20*DG,t0:0,ends:[{side:1,deco:true,dial:true,holes:[{u:0,y0:0,y1:4,w:4,shape:'arch'},{u:0,y0:13.6,y1:16.4,w:2.8,shape:'round'}]},{side:-1,holes:[]}]});
L.light(10,12.5,7,'#d8ecff',30,26);
L.plat(14.7,13.6,7,2.6,3,{t:.4,mat:M.chrome});           /* the lip inside the top porthole */
L.plat(17.8,13.6,7.55,3.6,4.1,{t:.4,mat:M.chrome});       /* outside: the top of the lint chute */
L.slide(17.8,13.6,9.6,17.8,.6,25.6,{w:3,max:11,acc:20,mat:L.mat('#c8c2dc',{shiny:true})});
L.sign(17.8,16.2,9.3,'LINT CHUTE',{sub:'FIVE BUCKS',w:2.8,h:.9,ry:PI,bg:'#ffd23d',fg:'#063a52',edge:'#ef4b4b'});
L.zone(16,20.5,0,17.5,5,25.5);
L.sludge(18.5,-.3,15.5,5,12.5,{color:LINT});                 /* off the side of the chute is a lint pit, not the void */
L.colBox(19.75,7.55,.15,2.05,13.6,16.6);L.colBox(17.8,5.4,1.8,.15,13.6,16.6);   /* rails round the porthole landing */

/* =================== S3 · THE FOLD ROOM (x 0..30, z 22..40, dark) =================== */
L.room(15,31,30,18,{h:9,floor:false,wallMat:L.grime('#4a4458'),ceilMat:L.grime('#2a2634'),doors:[['n',2.8,3.8,6.6,1.4],['e',2,4,4.5]]});
L.box(17,-1,26,10,1,8,M.concD);L.box(27,-1,35,6,1,10,M.concD);
L.sludge(6,-.3,31,12,18,{color:LINT});L.sludge(18,-.3,35,12,10,{color:LINT});L.sludge(26,-.3,26,8,8,{color:LINT});
L.box(21,0,30.4,18,6,.8,M.wood);  /* the shelving between the landing and the door: the way round is through the dark */
for(let i=0;i<(LITE?3:6);i++)L.box(13+i*3,1.2+((i*7)%3)*1.5,29.72,2.4,.9,.6,TOW[i%TOW.length],{noCol:true});
L.plat(.7,5.5,37,1.4,6,{t:.3,mat:M.wood});                /* Ted's high shelf (j2) */
const TABLES=[[9,26],[5.5,28.5],[3.5,35.5],[7.5,37.5],[14.5,37.5],[21.5,37]];
for(const[x,z]of TABLES){for(const s of[-1,1])L.box(x+s*1.2,-2,z,.12,2.85,1.3,M.steel,{noCol:true,occ:false});L.box(x,.85,z,3,.15,1.8,L.mat('#d8d4cc',{shiny:true}),{noCol:true});L.colBox(x,z,1.5,.9,-6,1.0)}
const STACKS=[[3,32,2.2],[2.6,38.4,3.6],[11,35,2.8],[18,34.5,4.2]];
for(const[x,z,h]of STACKS){const n=Math.round(h/.3);for(let k=0;k<n;k++)L.box(x+((k*13)%5-2)*.03,-.3+k*(h+.3)/n,z,1.5,(h+.3)/n-.02,1.5,TOW[(k+x|0)%TOW.length],{noCol:true});L.colBox(x,z,.8,.8,-6,h,0,{soft:true})}
L.sign(15,7.4,39.95,'FOLD ROOM',{sub:"I FOLD IN THE DARK. IT'S SAFER.",w:4.4,h:1.2,ry:PI,bg:'#1a1626',edge:'#c8a0f0'});
/* the windows (canon: "The windows listen."): three high windows; a NOISE near one brings a spawn */
const WIN=[[.06,6.3,27,PI/2,[5.5,28.5]],[8,6.3,39.94,PI,[7.5,37.5]],[20,6.3,39.94,PI,[21.5,37]]].map(([x,y,z,ry,sp])=>{const mt=new THREE.MeshBasicMaterial({map:canvasTex(128,96,(c,w,h)=>{c.fillStyle='#0e1a3a';c.fillRect(0,0,w,h);
  c.fillStyle='#2a4a8a';c.fillRect(8,8,52,36);c.fillRect(68,8,52,36);c.fillRect(8,52,52,36);c.fillRect(68,52,52,36);c.fillStyle='#fff8c0';c.beginPath();c.arc(96,24,7,0,TAU);c.fill()}),toneMapped:false});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.8),mt);m.position.set(x,y,z);m.rotation.y=ry;L.dyn(m);return{x,z,m,mt,sp,used:false,flash:0}});
L.box(15,8.75,31,3,.3,3,M.dark,{noCol:true});
const FCP=L.checkpoint(20,0,27.5);

/* =================== S4 · THE RED STRING (shaft x 32..42, z 28..38, 28 m tall) =================== */
L.corridor(30,33,32,33,{w:4,h:4.5,wallMat:L.grime('#4a4458'),floorMat:M.concD});
L.room(37,33,10,10,{h:28,wallMat:corkM,floorMat:L.grime(LINT),doors:[['w',0,4,4.5],['s',0,4,4.5,24]]});
L.light(37,6,33,'#ffb0a0',26,22);L.light(37,21,33,'#ffb0a0',26,22);
const SCP=L.checkpoint(35,0,30.2);
L.plat(37,24,36.5,10,3,{t:.5,mat:M.wood});
const CN=[[33.2,28.8],[40.8,28.8],[40.8,37.2],[33.2,37.2]],STR=[];
const strM=L.mat('#d8282e',{shiny:true});
for(let k=0;k<10;k++){const a=CN[k%4],b=CN[(k+1)%4].slice(),y=2+2.2*k;if(k===9)b[1]=34.4;const cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,len=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(b[0]-a[0],b[1]-a[1]);
 const m=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,len),strM);m.position.set(cx,y-.04,cz);m.rotation.y=ry;L.dyn(m);
 const c=L.colBox(cx,cz,.55,len/2,y-.3,y,ry,{floorOnly:true});const snap=k%3===2;STR.push({k,m,c,y,snap,st:0,t:0,cx,cz,ry,len});
 for(const p of[a,b])L.cyl(p[0],y-.25,p[1],.09,.35,M.red,{noCol:true})}
L.trigger(35,-.5,33,6,4,8,()=>{tedSay('Follow the red string. The string is also in on it.')});

/* =================== S5 · DRUMS TWO AND THREE (y 24) =================== */
L.room(39.5,44,11,10,{y:24,h:6,wallMat:M.wallS,floorMat:M.tile,doors:[['n',-2.5,4,4.5],['e',0,4,4.5]]});
L.box(37,23,38.5,4,1,2.2,M.tile);L.box(45.5,23,44,2,1,4.2,M.tile);
L.light(39.5,28.5,44,'#ffe2b8',26,20);
const LCP=L.checkpoint(38,24,41.6);
const D2=drum({name:'DRUM TWO',cx:52,cy:32,cz:44,R:8,len:12,dir:1,b0:20*DG,t0:0,ends:[{side:-1,deco:true,dial:true,holes:[{u:0,y0:24,y1:28,w:4,shape:'arch'}]},{side:1,wt:.3,holes:[{u:0,y0:37.6,y1:40.4,w:2.8,shape:'round',door:true}]}]});
const D3=drum({name:'DRUM THREE',cx:66,cy:32,cz:44,R:8,len:12,dir:-1,b0:40*DG,t0:0,lintMat:lintM2,ends:[{side:-1,wt:.3,holes:[{u:0,y0:37.6,y1:40.4,w:2.8,shape:'round',door:true}]},{side:1,deco:true,holes:[{u:0,y0:24,y1:28,w:4,shape:'arch'}]}]});
L.light(52,36,44,'#d8ecff',28,24);L.light(66,36,44,'#ffd8f0',28,24);
L.plat(56.6,37.6,44,2.8,3,{t:.4,mat:M.chrome});L.plat(61.4,37.6,44,2.8,3,{t:.4,mat:M.chrome});
L.zone(55,63,24,44,41,47);
L.trigger(59,10,44,8,12,10,()=>{if(L.R&&L.R.blv)L.R.blv.fall('fall')},{once:false});
L.sludge(59,20,44,1.4,16,{color:LINT});   /* the gap between the drums: miss the RINSE jump and it's the lint */

/* =================== S6 · DRYER SIX (centre (84,31,44), R 7) and the drain =================== */
L.corridor(72,44,78,44,{y:24,w:4,h:4.5,wallMat:M.wallS,floorMat:M.tile});
const DCP=L.checkpoint(73.8,24,45.3);
const gIn=L.gate(76.8,24,44,4,4.5,{ry:PI/2,open:true,color:'#ff7ad8'});
const DS=drum({name:'DRYER SIX',cx:84,cy:31,cz:44,R:7,len:12,dir:1,nb:4,b0:45*DG,cyc:false,bx:[78.3,86.9],ends:[{side:-1,deco:true,holes:[{u:0,y0:24,y1:28,w:4,shape:'arch'}]},{side:1,holes:[{u:0,y0:24,y1:28,w:4,shape:'arch'}]}]});
L.sign(76.9,39.9,44,'DRYER SIX',{sub:"I'M NOT DRYING ANYTHING IN DRYER SIX.",w:6,h:1.5,ry:-PI/2,bg:'#3a0a28',edge:'#ff7ad8'});
L.light(84,35,44,'#ff9ad8',30,22);
/* the lint trap (mine): a pink pipe-mouth on the hub at the back. It opens only when the dryer cools down */
L.add(CYL(1.35,1.35,3.2,LITE?14:24),M.steel,[88.4,31,44],[0,0,PI/2]);
for(const s of[-1,1])L.box(88.9,28.0,44+s*4,2.2,.6,2.2,M.steel);
for(const s of[-1,1])L.box(88.6,30.0,44+s*1.9,1.4,.5,1.0,M.chrome);   /* filter-housing steps: bracket -> step -> lint trap, one jump each */   /* the brackets: safe in a TUMBLE, and a double jump from the lint trap */
const TRAP={g:new THREE.Group(),c:L.colCyl(88.6,44,1.0,29.7,32.4),open:false,k:0};
{const g=TRAP.g;g.position.set(88.6,31,44);g.add(PM2(CYL(1,1,1.4,LITE?14:22),L.mat('#ff7ad8',{shiny:true}),0,.7,0));g.add(PM2(CYL(1.12,1.02,.2,LITE?14:22,true),L.mat('#b0307a'),0,1.4,0));
 const mo=new THREE.Mesh(new THREE.CircleGeometry(.95,LITE?14:22),new THREE.MeshBasicMaterial({color:'#3a0828'}));mo.position.y=1.41;mo.rotation.x=-PI/2;g.add(mo);
 const lid=new THREE.Mesh(CYL(1.08,1.08,.16,LITE?14:22),M.steel);lid.position.y=1.5;g.add(lid);TRAP.lid=lid;TRAP.mo=mo;L.dyn(g)}
const gOut=L.gate(91.3,24,44,4,4.5,{ry:PI/2,color:'#ff7ad8'});
L.room(96,44,10,10,{y:24,h:6,wallMat:M.wallS,floorMat:M.tile,doors:[['w',0,4,4.5]]});L.box(90.5,23,44,2,1,4.2,M.tile);
L.light(96,28.5,44,'#c0ffe8',28,20);
L.drain(97,24,44,{notYet:'Dryer Six is still listening. Shut it up first.'});
L.sign(96,28,39.05,'THE DRAIN',{sub:'FOLLOW THE QUARTERS.',w:4,h:1.2,bg:'#12324a',edge:'#7ae0d0'});

/* =================== ENEMIES =================== */
for(let i=0;i<6;i++)L.enemy('spawn',24.6+(i%2)*1.6,0,9.6,{wave:11+(i>>1),mult:false});   /* the change machine's: 2 every 15 s while he's near */
L.enemy('piccolo',37,0,7,{patrol:[[35,4.5],[38.5,4.5],[38.5,9.5],[35,9.5]]});
L.enemy('spawn',8,.1,5,{mult:true});L.enemy('spawn',12,.1,9,{mult:true});
WIN.forEach((w,i)=>L.enemy('spawn',w.sp[0],1,w.sp[1],{wave:21+i,mult:false}));L.enemy('spawn',27,0,36,{wave:24,mult:false});
for(const[k,z0,z1]of[[1,30.5,35.5],[3,35.5,30.5],[7,35,30.5]]){const s=STR[k];L.enemy('piccolo',s.cx,s.y,(z0+z1)/2,{patrol:[[s.cx,z0],[s.cx,z1]],aggro:7})}
{const s=STR[6];L.enemy('piccolo',37,s.y,s.cz,{patrol:[[34.6,s.cz],[39.4,s.cz]],aggro:7})}
L.enemy('spawn',50,24.1,43,{mult:false});L.enemy('spawn',54,24.1,45.5,{mult:false});
L.enemy('spring',64,24.1,42.6,{aggro:8});L.enemy('spring',68,24.1,45.4,{aggro:8});
const BEL=[L.enemy('bellows',88.9,28.6,40,{wave:30}),L.enemy('bellows',88.9,28.6,48,{wave:30})];
for(let i=0;i<6;i++)L.enemy('piccolo',85.4,24.1,42.4+(i%2)*3.2,{wave:31+(i>>1),aggro:12,leash:30});

/* =================== COLLECTIBLES (creation order is the save order: never reorder) =================== */
/* b01–b08 follow the quarters: east to west under the chute, arcing over the lint */
for(const[x,y]of[[52,1],[48.6,1],[45.2,1.2],[41.5,2.6],[38,1],[35.4,1],[31.75,2],[27.6,1]])L.sheckel(x,y,7);
/* b09–b14 Drum One: the surf arc (SPIN) and the baffle ride (WASH) */
for(const a of[60,80,100,120,140,160])L.sheckel(10,8-6.7*Math.cos(a*DG),7+6.7*Math.sin(a*DG));
/* b15–b20 the fold room, table to table along the light's path */
for(const[x,y,z]of[[9,1.9,26],[5.5,1.9,28.5],[3,3.1,32],[3.5,1.9,35.5],[7.5,1.9,37.5],[11,3.7,35]])L.sheckel(x,y,z);
/* b21–b28 up the red string */
for(let k=0;k<8;k++){const s=STR[k];const u=k===5?.22:.5;L.sheckel(lerp(CN[k%4][0],CN[(k+1)%4][0],u),s.y+.95,lerp(CN[k%4][1],CN[(k+1)%4][1],u))}
/* b29–b35 the RINSE jump, porthole to porthole */
for(const x of[56,57.2,58.3,59,59.7,60.8,62])L.sheckel(x,x>57.5&&x<60.5?39.4:38.6,44);
const J1=L.jt(10,8+6.7,7);                     /* top of Drum One: only by surfing the SPIN all the way round */
const J2=L.jt(.9,6.9,37.4);                    /* Ted's high shelf in the fold room: you only see it in Gary's light */
const J3=L.jt(54.3,1.9,2.6);                   /* Ted's Corner */
const SOCKC=['#ef4b4b','#2f6fdb','#3db35a','#ffd23d','#c86af0'];
const sock=(i)=>(g)=>{const m=L.mat(SOCKC[i]);const leg=new THREE.Mesh(CYL(.2,.2,.62,12),m);leg.position.y=.3;g.add(leg);const ft=new THREE.Mesh(CYL(.19,.19,.5,12),m);ft.rotation.x=PI/2;ft.position.set(0,-.02,.18);g.add(ft);
 const toe=new THREE.Mesh(SPH(.19,10,8),m);toe.position.set(0,-.02,.43);g.add(toe);const cuff=new THREE.Mesh(CYL(.22,.22,.14,12),L.mat('#ffffff'));cuff.position.y=.62;g.add(cuff);
 const foil=new THREE.Mesh(CYL(.235,.235,.2,12),M.foil);foil.position.y=.18;g.add(foil);g.scale.setScalar(1.25)};
const SOX=[L.special(25,-500,9.4,{name:"Ted's Lost Sock",make:sock(0)}),L.special(6.5,1.1,7,{make:sock(1)}),L.special(40.8,14.1,33,{make:sock(2)}),L.special(18,5.3,34.5,{make:sock(3)}),L.special(27,-500,37.5,{make:sock(4)})];
const X2=[6.5,1.1,7];

/* =================== THE END =================== */
L.end({pay:750,place:'Spin City',scene:6,seshMax:22,wu:{subject:'Dryer Six.',line:'Ted was right. That is its own incident.'}});

/* =================== RUNTIME STATE =================== */
const V={};let SURF=null;const BS={};
const NZ={was:true,maxY:0,birdT:-99,popT:0,stepT:0};
const FL={t:0,x:14,z:24,hold:0,held:false,said:false,flk:0};
const FR={in:false,loud:false,done:false};
{/* Gary's light (canon: Gary holds the light): a cone from the grate, a pool on the floor, and a warm point light that follows it */
 const cone=new THREE.Mesh(new THREE.ConeGeometry(1,1,LITE?12:22,1,true),new THREE.MeshBasicMaterial({color:'#fff0c0',transparent:true,opacity:.075,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));L.dyn(cone);FL.cone=cone;
 const pt=canvasTex(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,240,190,.95)');g.addColorStop(.6,'rgba(255,220,150,.45)');g.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
 const pool=new THREE.Mesh(new THREE.CircleGeometry(1,LITE?16:28),new THREE.MeshBasicMaterial({map:pt,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));pool.rotation.x=-PI/2;L.dyn(pool);FL.pool=pool;
 FL.light=L.light(14,4.5,24,'#ffe6b0',40,12)}
const sockN=()=>SOX.filter(s=>s.got).length;
/* the drum HUD and the noise pop (mine) */
const hudCyc=el2('spinCyc','position:absolute;left:50%;top:104px;transform:translateX(-50%);z-index:6;pointer-events:none;display:none;font:900 .85rem Nunito,sans-serif;color:#fff;text-shadow:0 2px 0 #063a52');
const hudNz=el2('spinNz','position:absolute;left:50%;top:132px;transform:translateX(-50%);z-index:6;pointer-events:none;display:none;font:900 1.1rem Nunito,sans-serif;color:#ff7ad8;letter-spacing:.2em;text-shadow:0 2px 0 #3a0828');
hudNz.textContent='))) NOISE (((';
const hudVU=el2('spinVU','position:absolute;left:50%;bottom:92px;transform:translateX(-50%);z-index:6;pointer-events:none;display:none');
setInterval(()=>{if(BLV.cur!==L){for(const d of[hudCyc,hudNz,hudVU])d.style.display='none'}},300);

L.onReset(()=>{SURF=null;Object.assign(CM,{jam:false,t:2,n:0});Object.assign(STK,{k:0,open:false,ok:false,inn:false});STK.g.position.z=2.5;STK.c.z=LZ(2.5);
 Object.assign(FL,{t:0,x:14,z:24,hold:0,held:false,said:false,flk:0});Object.assign(FR,{in:false,loud:false,done:false});Object.assign(NZ,{was:true,maxY:P.y,popT:0});
 for(const d of DRUMS){d.ang=0;d.w=0;d.pt=0;d.la=0;d.tumble=false;for(const q of d.doors){q.k=0;q.open=false;q.c.y0=q.y0;q.c.y1=q.y1}}DS.tw=0;
 for(const s of STR){s.st=0;s.t=0;s.m.visible=true;s.c.y1=LY(s.y);s.c.y0=LY(s.y-.3)}for(const w of WIN){w.used=false;w.flash=0;w.mt.color.set('#ffffff')}
 const s0=SOX[0],s4=SOX[4];if(!s0.got){s0.y=-500}if(!s4.got){s4.y=-500}
 Object.assign(BS,{on:false,hp:3,st:'idle',t:0,vu:0,deaf:false,fk:RK.fork,A:null,hurtT:0,said:{}});TRAP.open=false;TRAP.k=0;
 V.sx=sockN();V.fell=false;V.retr=0;V.w4=0;V.vuT=0;V.jSaid=false;V.payLine=false;V.d1said=false;V.cyc=-1;
 hudVU.style.display='none'});
L.onEnter(()=>{L.after(4.2,()=>tedSay("Don't talk near the windows. Talk near the dryers. ...Not dryer six."))});

/* lines on the way (canon, placed by me) */
L.trigger(36,-.5,7,2,5,14,()=>tedSay('Who owns the Dome? Follow the quarters.'));
L.trigger(28.5,-.5,7,4,5,14,()=>{tedSay('The windows listen. The washers record. The change machine reports to someone.');if(!once.has('blvmult')){once.add('blvmult');breaking('Spawns now multiply. (Known issue.)')}});
L.trigger(19,-.5,7,5,5,4,()=>{say("I've seen every toilet in this town. I know what you people are. I KNOW.");breaking('0.47.2: Car wash now washes cars. Sometimes. Also you.')});
L.trigger(17,-.5,26,10,4,8,()=>{FR.in=true;FR.loud=false;tedSay("I fold in the dark. It's safer.")});
L.trigger(39.5,23.5,44,10,5,9,()=>{L.booth('back',HAL,"We're back, and nothing has improved.");L.after(3.2,()=>tedSay('This hat blocks forty percent of thoughts.'))});
L.trigger(27,-.5,33,6,4,6,()=>{if(FR.in&&!FR.loud&&!FR.done&&!SOX[4].got){FR.done=true;const s=SOX[4];s.x=27;s.y=1.2;s.z=37.5;burst(LX(27),LY(8),LZ(37.5),30,'#fff0c0',3,-2,1,1);
  say('(Gary flicks the light twice.)','GARY');FL.flk=1.2;banner("TED'S CHALLENGE",'Not one window heard you. A sock drops from the grate.')}});

/* ---------- NOISE (mine): hard landings, ground pounds, and running past a window. Walking (Shift) is quiet. ---------- */
function noiseAt(kind){const px=P.x-L.ox,pz=P.z-L.oz,py=P.y-L.oy;NZ.popT=1;
 STK.ok=false;
 if(px>0&&px<30&&pz>22&&pz<40&&py<9){FR.loud=true;let hit=false;
  for(let i=0;i<WIN.length;i++){const w=WIN[i],d=Math.hypot(px-(w.x<1?3:w.x),pz-(w.z>39?37:w.z));if(d<(kind==='step'?4.6:10)){hit=true;w.flash=.8;if(!w.used){w.used=true;L.waveStart(21+i);tone(200,90,.3,'sawtooth',.05)}else if(!V.w4){V.w4=1;L.waveStart(24)}}}
  if(hit&&!V.winSaid){V.winSaid=1;banner('THE WINDOWS LISTEN','They heard that. Walk (Shift), land soft on the towels.')}}
 if(BS.on&&BS.st!=='dead'&&inDrum(DS,px,py,pz))BS.vu+=({land:.24,pound:.38,jump:.1,step:.04}[kind]||.1)*(BS.deaf?.5:1);
 if(T-NZ.birdT>40&&kind!=='jump'){NZ.birdT=T;tedSay('Brick is a bird.')}}
/* spawns train on Brick (mine, after canon "It is not stealing. It is training."): one second after he jumps, every spawn that can see him jumps too */
function mimic(){for(const e of L.enemies){if(e.kind!=='spawn'||!e.alive||e.dormant||e.rise>0||e.mim)continue;const d=Math.hypot(LX(e.x)-P.x,LZ(e.z)-P.z);if(d<12&&Math.abs(LY(e.y)-P.y)<4)e.mim=T+1}}

/* ---------- the surf (SPIN) and the tumble (Dryer Six) ---------- */
function surfStart(d,mode){const pz=P.z-L.oz,py=P.y-L.oy+1.2;SURF={d,mode,u:Math.atan2(d.dir*(pz-d.cz),-(py-d.cy)),t:0,tr:0};P.mode='zip';P.vx=P.vy=P.vz=0;P.ground=false;P.gcol=null;P.slv=null;
 if(mode==='spin'&&!V.surfSaid){V.surfSaid=1;say("Bro. I'm on spin. I've always been on spin.");L.booth('rinse',HAL,'The rinse cycle.');}
 if(mode==='tumble'){banner('TUMBLE','Off the floor. Get on the brackets or ride it out.')}}
function surfUpd(dt){const S=SURF,d=S.d,w=Math.max(Math.abs(d.w),1.35),rc=d.R-1.3;S.u+=w*dt;S.tr+=w*dt;S.t+=dt;
 const wx=-Math.sin(CAM.yaw)*IN.mz+Math.cos(CAM.yaw)*IN.mx,lx=clamp(P.x-L.ox+wx*4.5*dt,d.x0+.8,d.x1-.8);
 P.x=LX(lx);P.z=LZ(d.cz+d.dir*rc*Math.sin(S.u));P.y=LY(d.cy-rc*Math.cos(S.u)-1.2);P.vx=P.vy=P.vz=0;P.ground=false;P.face=d.dir*Math.cos(S.u)>=0?0:PI;
 if(anim.flipT===0){anim.flipT=.0001;anim.flipD=.5;anim.flipS=1}if(L.rng()<dt*20)burst(P.x,P.y+.6,P.z,2,LINT,2,1,.5,.9);
 const rel=k=>{const vz=d.dir*rc*Math.cos(S.u)*w,vy=rc*Math.sin(S.u)*w;P.mode='walk';SURF=null;V.surfCool=T+.7;P.vz=vz*k;P.vy=vy*k;P.ground=false};
 if(IN.jumpP&&S.t>.2){rel(.7);P.vy=Math.max(0,P.vy)+9;P.dj=false;P.cut=true;SFX.jump();NZ.maxY=P.y}
 else if(S.mode==='spin'&&d.ph!==2){rel(.45)}
 else if(S.mode==='tumble'&&(S.tr>TAU-.3||!d.tumble)){rel(0);tumbleHurt()}}
function tumbleHurt(){if(money>0){const l=Math.min(10,money);money-=l;$('cash').textContent='$'+money;dirty=.5}P.vy=7;P.vz=(L.rng()-.5)*6;P.ground=false;shake=.3;tone(300,120,.2,'square',.1);burst(P.x,P.y+1.2,P.z,18,'#ffd23d',4,4,.6,1);BS.hurtT=T+1.4;
 if(!BS.said.tum){BS.said.tum=1;say('The spin cycle, Nigel.',HAL);L.after(2.2,()=>say('Somebody ring my nan.',NIG))}}

/* ---------- Dryer Six (mine behaviour; canon object): it listens. The VU meter fills with Brick's noise; full, it TUMBLES. Quiet, it
   COOLS DOWN, and the lint trap opens: stomp it. Three stomps. The bellows on its back wall are its microphones. ---------- */
const arena=L.arena(84,24,44,5.6,{gates:[gIn,gOut],title:'DRYER SIX',doneTitle:'DRYER SIX IS A DRYER',doneText:'The drain door is open. Get paid.',
 onStart:()=>{L.booth('lock',HAL,"Lock the doors, Hal. Nobody leaves till it's over.");breaking('0.47.2: Pipes now play music. (Won\'t fix.)')},
 boss:{start(A){Object.assign(BS,{on:true,A,hp:3,st:'listen',t:0,vu:0,deaf:false,fk:RK.fork});L.waveStart(30);tedSay("Dryer six is a listening device. I'm not drying anything in dryer six.");
   banner('DRYER SIX','It listens. Keep quiet and it cools down. When the lint trap opens, stomp it.')},upd(dt){bossUpd(dt)}}});
function bossSet(st){BS.st=st;BS.t=0;DS.tumble=st==='tumble';DS.tw=st==='listen'?25*DG:st==='tumble'?120*DG:0;if(st==='tumble'){noise(1.2,300,1,.2,'lowpass',80);for(let i=0;i<4;i++)tone(120,90,.3,'sawtooth',.05,i*.25)}}
function bossUpd(dt){if(!BS.on||BS.st==='dead'||BLV.cel.on)return;BS.t+=dt;const px=P.x-L.ox,py=P.y-L.oy,pz=P.z-L.oz;
 if(RK.fork<BS.fk){BS.vu=0;banner('THE TUNING FORK','The meter drops to zero. Dryer Six hates the hum.')}BS.fk=RK.fork;
 if(!BS.deaf&&BEL.every(e=>!e.alive)){BS.deaf=true;banner('HALF-DEAF','Its microphones are down. It hears you half as well.')}
 const sp=Math.hypot(P.vx,P.vz);
 if(BS.st==='listen'){if(P.ground&&sp>6.5&&inDrum(DS,px,py,pz))BS.vu+=.1*dt*(BS.deaf?.5:1);BS.vu=Math.max(0,BS.vu-(IN.walk||sp<.5?.09:.035)*dt);
  if(BS.vu>=1){BS.vu=1;bossSet('tumble');banner('IT HEARD YOU','TUMBLE. Off the floor.')}else if(BS.t>9)bossSet('cool')}
 else if(BS.st==='tumble'){BS.vu=Math.max(0,BS.vu-dt*.14);if(BS.t>6)bossSet('cool')}
 else if(BS.st==='cool'){BS.vu=Math.max(0,BS.vu-dt*.3);if(BS.t>5){bossSet('listen')}}
 else if(BS.st==='hit'){if(BS.t>.9)bossSet('tumble')}
 TRAP.open=BS.st==='cool'&&BS.t>.5&&BS.t<4.9;
 if(T<V.vuT)return;V.vuT=T+.1;const hp='●'.repeat(BS.hp)+'○'.repeat(3-BS.hp),lab=BS.st==='listen'?'LISTENING':BS.st==='tumble'?'TUMBLE':BS.st==='cool'?'COOL DOWN · STOMP THE LINT TRAP':BS.st==='hit'?'IT HEARD THAT':'';
 hudVU.style.display='block';hudVU.innerHTML=`<div class="rope" style="padding:4px;border-radius:14px"><div class="tile" style="padding:6px 14px;border-radius:12px;font-weight:900;color:var(--deep);font-size:.85rem;display:grid;gap:4px;min-width:280px">
 <div style="display:flex;justify-content:space-between"><span>DRYER SIX${BS.deaf?' · HALF-DEAF':''}</span><span style="color:#d8287a">${hp}</span></div>
 <div style="height:12px;border-radius:6px;background:#2a3040;overflow:hidden"><div style="height:100%;width:${(BS.vu*100).toFixed(0)}%;background:linear-gradient(90deg,#3db35a,#ffd23d 60%,#ef4b4b)"></div></div><div style="font-size:.75rem">${lab}</div></div></div>`}
function bossHit(){BS.hp--;P.vy=13;P.ground=false;P.dj=false;SFX.dj();burst(LX(88.6),LY(32.6),LZ(44),36,'#ff7ad8',6,6,.7,1.2);tone(660,1320,.12,'square',.09);tone(990,330,.25,'triangle',.09,.08);shake=.35;
 L.waveStart(31+(2-BS.hp));burst(LX(88.6),LY(32.6),LZ(44),24,LINT,4,7,.9,1.2);
 if(BS.hp<=0){BS.st='dead';DS.tumble=false;DS.tw=0;hudVU.style.display='none';for(let i=0;i<5;i++)L.after(.3+i*.35,()=>burst(LX(88.6),LY(33),LZ(44),26,SOCKC[i],5,7,1,1.2));
  L.flag('boss',1);L.after(.6,()=>{tedSay("I KNEW IT. I didn't know what, but I knew it, and this is it.");breaking('0.47.9: Dryer six is now a dryer. (Dryer six is not a dryer.)')});BS.A.clear()}
 else{bossSet('hit');BS.vu=0;banner('STOMP '+(3-BS.hp)+' OF 3','It spits Reedkin. It heard that. TUMBLE.')}}

/* =================== THE TICK =================== */
L.tick((dt)=>{const px=P.x-L.ox,py=P.y-L.oy,pz=P.z-L.oz,sp=Math.hypot(P.vx,P.vz),live=!BLV.cel.on&&!L.falling&&!P.busy;
 for(const d of DRUMS)drumUpd(d,dt);
 /* the drum Brick is in: HUD, WASH slosh, scoop, SPIN surf */
 let ind=null;for(const d of[D1,D2,D3])if(inDrum(d,px,py,pz))ind=d;
 if(ind){const ph=PHS[ind.ph][0];const k=ind.ph*10+Math.ceil(ind.left);if(k!==V.cyc){V.cyc=k;hudCyc.style.display='block';
   hudCyc.innerHTML=PHS.map(([n],i)=>`<span style="padding:2px 10px;border-radius:99px;margin:0 3px;background:${i===ind.ph?(i===2?'#ff7ad8':i===1?'#58c8ff':'#3db35a'):'rgba(6,58,82,.55)'}">${n}${i===ind.ph?' '+Math.ceil(ind.left):''}</span>`).join('')+`<div style="text-align:center;margin-top:4px;font-size:.72rem">${ind.name}</div>`}
  if(ind===D1&&!V.d1said&&live){V.d1said=true;L.after(2.5,()=>say("Every problem is a clog, bro. You don't ask WHY it's a clog. You go in elbow deep and you don't look at what comes out."))}
  if(ind.ph===1&&!V.rinse&&live){V.rinse=1;L.booth('rinse',HAL,'The rinse cycle.');L.after(2.3,()=>say("That's a lot of foam for a man in a hoodie, Hal.",NIG))}}
 else if(V.cyc!==-1){V.cyc=-1;hudCyc.style.display='none'}
 if(P.ground&&P.gcol&&P.gcol.baf)P.slv=null;
 if(SURF){if(live)surfUpd(dt);else{SURF=null;if(P.mode==='zip')P.mode='walk'}}
 else if(live&&P.ground&&P.gcol&&P.gcol.dfl){const d=P.gcol.dfl,dz=pz-d.cz;
  if(d.cyc&&d.ph===2&&d.w>1&&Math.abs(dz)<4.8&&!(V.surfCool>T))surfStart(d,'spin');
  else if(d===DS&&DS.tumble&&BS.t>.6&&!(BS.hurtT>T)&&!(V.surfCool>T))surfStart(d,'tumble');
  else{if(d.cyc&&d.ph===0){P.slv=P.slv||{x:0,z:0};P.slv.z=lerp(P.slv.z,-d.dir*1.6,Math.min(1,dt*2))}
   for(const b of d.bafs)if(b.on&&b.u<48*DG&&Math.abs(px-d.bxc)<b.hx&&Math.abs(pz-b.wz)<.85&&py<b.wy&&b.wy-py<1.9){P.y=LY(b.wy);P.vy=0;P.slv=null;if(!V.scoop){V.scoop=1;banner('THE BAFFLES','They carry you up and round. Jump off at the top.')}break}}}
 /* s2 sits in the lint at the bottom of Drum One, and the lint only lets go of it in RINSE */
 {const s=SOX[1];if(!s.got){if(D1.ph===1&&D1.left<2.8){s.y=X2[1]}else{s.y=-500}}}
 /* NOISE and jumps */
 if(live&&P.mode!=='zip'){const gnd=P.ground;if(!gnd)NZ.maxY=Math.max(NZ.maxY,P.y);
  if(gnd&&!NZ.was){const drop=NZ.maxY-P.y,soft=P.gcol&&P.gcol.soft;if(P.poundT>.2)noiseAt('pound');else if(drop>4&&!soft)noiseAt('land');else if(drop>2&&!soft&&BS.on&&inDrum(DS,px,py,pz))BS.vu+=.12*(BS.deaf?.5:1)}
  if(NZ.was&&!gnd&&P.vy>8){mimic();if(BS.on)noiseAt('jump')}
  if(gnd)NZ.maxY=P.y;NZ.was=gnd;
  if(gnd&&sp>6.5&&!IN.walk&&px>0&&px<30&&pz>22&&pz<40&&T-NZ.stepT>.8){for(const w of WIN){if(Math.hypot(px-(w.x<1?3:w.x),pz-(w.z>39?37:w.z))<4.6){NZ.stepT=T;noiseAt('step');break}}}}
 else NZ.was=P.ground;
 NZ.popT-=dt;hudNz.style.display=NZ.popT>0&&live?'block':'none';
 for(const w of WIN){if(w.flash>0){w.flash-=dt;w.mt.color.set(Math.sin(T*30)>0?'#ff6060':'#ffffff')}else w.mt.color.set('#ffffff')}
 /* spawns: mimic hops, and drowning in the lint */
 for(const e of L.enemies){if(e.kind!=='spawn'||!e.alive||e.dormant)continue;if(e.mim&&T>=e.mim){e.mim=0;if(e.hop<=0){e.hop=.001;e.vy=8.2;tone(1400,2200,.06,'square',.03)}}
  if(e.hop>0&&e.rise<=0){const dx=px-e.x,dz=pz-e.z,dd=Math.hypot(dx,dz)||1;e.x+=dx/dd*2.2*dt;e.z+=dz/dd*2.2*dt}
  if(e.y<-1.2){killE(e);if(!V.drown){V.drown=1;banner('IT COPIED YOU','Spawns train on Brick. "It is not stealing. It is training." It jumped when you jumped.')}}}
 /* S1: the quarters drip; the change machine coughs up spawns until it's jammed */
 if(px>22&&px<56&&pz<14&&py<6){V.qt=(V.qt||0)-dt;if(V.qt<=0){V.qt=LITE?.5:.25;burst(LX(23+L.rng()*32),LY(5.1),LZ(7+(L.rng()-.5)*.6),1,'#dfe4ea',.2,-.2,1.1,.9,16)}}
 if(!CM.jam&&live&&Math.hypot(px-25,pz-11.6)<15&&py<4){CM.t-=dt;if(CM.t<=0&&CM.n<3){L.waveStart(11+CM.n);CM.n++;CM.t=15;noise(.3,500,1,.1,'bandpass',1500);for(let i=0;i<5;i++)tone(900+i*120,700,.05,'square',.04,i*.06);burst(LX(25),LY(1.6),LZ(10.7),16,'#dfe4ea',3,3,.5,.8)}}
 /* Ted's Corner: the washers slide aside for a quiet approach */
 {const d=Math.hypot(px-51,pz-2.5);if(!STK.open&&live){if(d<8.5&&!STK.inn){STK.inn=true;STK.ok=true}else if(d>9.5){STK.inn=false}
   if(STK.inn&&P.ground&&sp>6&&!IN.walk){STK.ok=false;if(d<6&&!STK.hint){STK.hint=true;banner('SHHH','Something behind the washers goes quiet. Walk (Shift).')}}
   if(STK.inn&&STK.ok&&d<2.9){STK.open=true;tone(200,140,.5,'triangle',.05);noise(.8,400,1,.1,'lowpass');L.after(.8,()=>tedSay('Psst. Over here. Not by the window. The windows LISTEN.'))}}
  if(STK.open&&STK.k<1){STK.k=Math.min(1,STK.k+dt*.9);const z=2.5+4.4*STK.k*STK.k*(3-2*STK.k);STK.g.position.z=z;STK.c.z=LZ(z)}}
 /* S3: Gary's light. A slow figure-eight; stand still for two seconds and it holds on you */
 {const inF=px>-1&&px<31&&pz>21&&pz<41&&py<9.5;HEMI.intensity=lerp(HEMI.intensity,inF?.1:L.hemi[2],Math.min(1,dt*2.5));
  FL.t+=dt;const a=FL.t*TAU/20;let tx=14+12.5*Math.sin(a),tz=31-7*Math.cos(2*a);
  if(inF&&sp<.4&&P.ground&&live)FL.hold+=dt;else FL.hold=0;if(FL.hold>2){tx=px;tz=pz;if(!FL.said){FL.said=true;say('(Gary holds the light. Gary holds on.)','GARY')}}
  FL.x=lerp(FL.x,tx,Math.min(1,dt*(FL.hold>2?2.5:1.2)));FL.z=lerp(FL.z,tz,Math.min(1,dt*(FL.hold>2?2.5:1.2)));
  const gx=15,gy=8.7,gz=31,dx=FL.x-gx,dz=FL.z-gz,dy=-gy,len=Math.hypot(dx,dy,dz);FL.cone.position.set((gx+FL.x)/2,gy/2,(gz+FL.z)/2);FL.cone.scale.set(2.6,len,2.6);
  FL.cone.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-dx/len,-dy/len,-dz/len));FL.pool.position.set(FL.x,.05,FL.z);FL.pool.scale.setScalar(3);
  FL.light.l.position.set(FL.x,4.2,FL.z);if(FL.flk>0){FL.flk-=dt;FL.light.int=Math.floor(FL.flk*5)%2?4:40}else FL.light.int=40;FL.cone.visible=FL.pool.visible=inF||(px<33&&pz>14&&py<14);
  if(!J2.got)J2.m.visible=Math.hypot(FL.x-J2.x,FL.z-J2.z)<4.2}
 /* S4: the strings sag, and every third one is in on it */
 for(const s of STR){const on=P.ground&&P.gcol===s.c;if(s.st===0){s.m.position.y=lerp(s.m.position.y,s.y-.04-(on?.16:0),Math.min(1,dt*10));if(on&&s.snap){s.st=1;s.t=1.2;tone(500,450,.1,'square',.04)}}
  else if(s.st===1){s.t-=dt;s.m.position.x=s.cx+Math.sin(T*70)*.04;if(s.t<=0){s.st=2;s.t=4.5;s.m.visible=false;s.c.y1=-9999;s.c.y0=-10000;s.c.dy=0;tone(1600,200,.25,'sawtooth',.06);burst(LX(s.cx),LY(s.y),LZ(s.cz),24,'#d8282e',5,3,.6,.9);
    if(!V.snapSaid){V.snapSaid=1;banner('IN ON IT','Every third string is in on it.')}}}
  else if(s.st===2){s.t-=dt;if(s.t<=0){s.st=0;s.m.visible=true;s.m.position.x=s.cx;s.c.y1=LY(s.y);s.c.y0=LY(s.y-.3)}}}
 /* Dryer Six: the trap lid, the stomp, the hot lid, leaving mid-fight */
 {TRAP.k=lerp(TRAP.k,TRAP.open?1:0,Math.min(1,dt*6));TRAP.lid.position.y=1.5+TRAP.k*1.1;TRAP.lid.rotation.z=TRAP.k*.9;TRAP.mo.material.color.set(TRAP.open?(Math.sin(T*10)>0?'#ff2a9a':'#7a0848'):'#3a0828');
  const onT=P.ground&&P.gcol===TRAP.c;
  if(onT&&live&&BS.on&&BS.st!=='dead'){if(TRAP.open&&!NZ.wasT)bossHit();else if(!TRAP.open){P.vy=10;const k=pz<44?-1:1;P.vz=k*6;P.vx=-3;P.ground=false;tone(200,600,.15,'sawtooth',.05);if(!BS.said.lid){BS.said.lid=1;banner('THE LID IS SHUT','It only opens when Dryer Six cools down.')}}}
  NZ.wasT=onT;
  if(BS.on&&BS.st!=='dead'&&arena.cleared){BS.on=false;BS.st='idle';DS.tumble=false;DS.tw=0}   /* cleared some other way (a warp): stand it down */
  if(BLV.cel.on||!BS.on||BS.st==='dead')hudVU.style.display='none';
  if(BS.on&&BS.st!=='dead'&&live&&px<77.5){BS.on=false;BS.st='idle';DS.tumble=false;DS.tw=0;hudVU.style.display='none';arena.started=false;arena.bossOn=false;arena.cleared=false;gIn.opn();for(const n of[30,31,32,33]){const w=L.wave(n);w.started=false;w.done=false;for(const e of w.ens){Object.assign(e,{x:e.spec.x,y:e.spec.y,z:e.spec.z,hp:e.hp0,alive:true,dormant:true,sink:0,rise:0,stun:0});e.g.visible=false;e.g.scale.setScalar(1)}}}}
 /* socks: Ted counts them */
 {const n=sockN();if(n>V.sx){V.sx=n;if(n===1&&!once.has('spinsock')){once.add('spinsock');breaking('0.47.9: Socks now come back. Fewer than left.')}L.after(.4,()=>tedSay("That's part of it. That's all part of it."));
   if(n===5)L.after(3.4,()=>tedSay('Lost sock count: fourteen ninety-five. Five came back. Nobody comes back. That\'s worse.'))}}
 /* retrievals: Ted blames the birds; in the fold room Gary keeps the light on you */
 if(L.falling&&!V.fell){V.fell=true;V.retr++;const fold=px>0&&px<30&&pz>22&&pz<40;L.after(3.6,()=>{if(fold)say('(Gary keeps the light on you anyway.)','GARY');else if(V.retr===1)tedSay('If I go missing, it was the birds.')})}else if(!L.falling)V.fell=false;
 /* the celebration: Spin City's fixed burn, and the payday's small print */
 const C=BLV.cel;if(C.on&&C.L===L){if(C.ph==='pay'&&!V.payLine){const d=$('blvPay'),t=d&&d.querySelector('.tile');if(t){V.payLine=true;const p=document.createElement('p');p.style.cssText='margin:0;font-weight:900;font-size:.8rem;letter-spacing:.12em;color:#d8382f';p.textContent='PAID IN QUARTERS. FOLLOW THEM.';t.append(p)}}
  if(C.ph==='j'&&!V.jSaid){V.jSaid=true;const z=C.z;say("I've seen better people in a clogged drain, "+((z&&z.label)||'Zeke')+'.');setTimeout(()=>{if(BLV.cel.on)say("I'm not a J. I'm a developer.",(z&&z.name)||'ZEKE')},2100)}}
});
window.__spin={L,D1,D2,D3,DS,STR,WIN,FL,FR,BS,TRAP,BEL,STK,CM,SOX,J1,J2,J3,NZ,V,arena,gIn,gOut,surf:()=>SURF};
});
"""
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
assert s.count(M)==1,'marker must occur once'
assert s.count("BLV.def('spin'")==0,'spin level already present'
i=s.index(M)
s=s[:i]+BLK.lstrip('\n').rstrip('\n')+'\n'+s[i:]
open(dst,'w').write(s)
print('spin: inserted',len(BLK),'bytes')
