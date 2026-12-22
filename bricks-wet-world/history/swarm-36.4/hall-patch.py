# City Hall basement level ("THE RECOUNT") for BLV build 36.4. Usage: python3 patch.py in.html out.html
# Inserts one BLV.def('hall',...) block just before the levels-end marker. Touches nothing else.
import sys
CODE=r'''/* ---------- BLV level: CITY HALL BASEMENT, "THE RECOUNT" (Mayor Glenn). Design: LEVELS.md section 1. Build 36.4 "We Go Deep".
   Episode 4's polling place, pushed under City Hall. The signature is THE 35-SECOND ELECTION ("0.47.3: Elections now run every
   thirty-five seconds."): two administrations, RED (A) and BLUE (B). Every 35 s the Recount-O-Matic shouts GLENN and the whole
   basement flips: which TEMPORARY boxes are solid, which velvet ropes hold the line, where the folding-chair coalitions stand, which
   springs are in office in the Chamber, and a landslide of sludge and ballots rolls down the grand ramp. You cannot buy time. You wait.
   Areas: A1 THE LINE, A2 THE POLLING FLOOR, A3 THE LANDSLIDE RAMP (+ the Clerk's secret office), A4 THE RECORDS CATWALK, the drop
   chute, A5 THE CHAMBER (boss: the Grand Organ, at its podium). All placement, sizes, timings and behaviours are mine; the lines and
   the named things are canon unless REPORT.md lists them as mine. ---------- */
BLV.def('hall',function(L){
 const PI=Math.PI,LT=LITE,ELEC=35;
 /* ---------- look: civic navy walls, walnut wainscot, gold rail, cream-and-charcoal marble, red-white-blue bunting ---------- */
 L.theme({floor:'#d9ceb4',wall:'#2f4a7a',ceil:'#3a3140',trim:'#d8b04a',pipe:'#8a6a3a'});
 L.ambient('#ffe8cc','#3a2a48',.66);L.fog('#1d1828');
 const marbleTex=canvasTex(256,256,(c,w,h)=>{const r=L.rng;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const d=(i+j)%2;c.fillStyle=d?'#3a3640':'#efe6d2';c.fillRect(i*64,j*64,64,64);
   c.strokeStyle=d?'rgba(140,130,150,.35)':'rgba(170,150,120,.35)';c.lineWidth=1.5;for(let k=0;k<3;k++){c.beginPath();let x=i*64+r()*64,y=j*64;c.moveTo(x,y);for(let s=0;s<6;s++){x+=(r()-.5)*22;y+=11;c.lineTo(x,y)}c.stroke()}}
  c.strokeStyle='rgba(40,30,30,.4)';c.lineWidth=2;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,256);c.stroke();c.beginPath();c.moveTo(0,i*64);c.lineTo(256,i*64);c.stroke()}});
 marbleTex.wrapS=marbleTex.wrapT=THREE.RepeatWrapping;
 const FLOOR=new THREE.MeshStandardMaterial({map:marbleTex,roughness:.32,metalness:.05});FLOOR.userData.wuv=1;
 const cabTex=canvasTex(128,256,(c,w,h)=>{c.fillStyle='#6f7a52';c.fillRect(0,0,w,h);for(let k=0;k<4;k++){const y=k*64;c.fillStyle='#7d8a5e';c.fillRect(6,y+6,w-12,52);c.fillStyle='#d8d0b0';c.fillRect(44,y+14,40,12);c.fillStyle='#b8a878';c.fillRect(50,y+36,28,6);c.strokeStyle='#4a5236';c.lineWidth=3;c.strokeRect(6,y+6,w-12,52)}});
 cabTex.wrapS=cabTex.wrapT=THREE.RepeatWrapping;
 const CAB=new THREE.MeshStandardMaterial({map:cabTex,roughness:.6});CAB.userData.wuv=1;
 const M={wall:L.grime('#2f4a7a'),wain:L.mat('#6a3e22',{shiny:true,roughness:.5}),gold:L.mat('#d8b04a',{shiny:true,metalness:.7,roughness:.3}),ceil:L.grime('#3a3140'),
  red:L.mat('#c8303a'),white:L.mat('#f4f0e6'),blue:L.mat('#2f4fa8'),card:L.mat('#c9a878',{roughness:.85}),carpet:L.grime('#9a2a32'),cream:L.grime('#e6dac0'),
  wood:L.mat('#7a4a28',{shiny:true,roughness:.55}),curtain:L.mat('#7a1a2a',{roughness:.9}),booth:L.mat('#2a3f78',{roughness:.8}),steel:L.mat('#8a929c',{metalness:.6,roughness:.35}),
  olive:L.mat('#6f7a52',{roughness:.6}),paper:L.mat('#f2eedc',{roughness:.9}),dark:L.mat('#22202a'),lamp:L.glow('#9cf0a0',1.1),bulb:L.glow('#ffe6a0',1.4),
  pinkG:L.glow('#ff7ad8',1.0),navy:L.mat('#1e2a52',{shiny:true})};
 const posterTex=(top,mid,bot,bg,fg)=>canvasTex(128,192,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=6;c.strokeRect(5,5,w-10,h-10);c.fillStyle=fg;c.textAlign='center';
   c.font='900 26px Nunito, sans-serif';c.fillText(top,w/2,46);c.font='900 40px Nunito, sans-serif';c.fillText(mid,w/2,104);c.font='800 18px Nunito, sans-serif';c.fillText(bot,w/2,150)});
 const VOTEP=new THREE.MeshBasicMaterial({map:posterTex('VOTE','GLENN','AGAIN.','#f4f0e6','#c8303a')});
 const VOTEP2=new THREE.MeshBasicMaterial({map:posterTex('RE-ELECT','GLENN','TEMPORARILY.','#2f4fa8','#f4f0e6')});
 const PORT=new THREE.MeshBasicMaterial({map:canvasTex(128,160,(c,w,h)=>{c.fillStyle='#b8a8e8';c.fillRect(0,0,w,h);c.fillStyle='#8a78d8';c.beginPath();c.ellipse(64,150,52,42,0,PI,TAU);c.fill();
   c.fillStyle='#f4d0b8';c.beginPath();c.ellipse(64,70,26,32,0,0,TAU);c.fill();c.fillStyle='#c8c8d0';c.beginPath();c.ellipse(64,44,28,12,0,PI,TAU);c.fill();c.fillStyle='#c83030';c.fillRect(60,104,8,30);
   c.fillStyle='#d8b04a';c.fillRect(0,138,w,22);c.fillStyle='#3a2a10';c.font='900 16px Nunito, sans-serif';c.textAlign='center';c.fillText('GLENN',64,155)})});
 const deco=(n)=>LT?Math.ceil(n/2):n;
 /* bunting, wainscot and posters along a room's inner walls, skipping its doors (same door specs as L.room) */
 const BUNT=[M.red,M.white,M.blue],tri=new THREE.CircleGeometry(.32,3);
 function dress(x,z,w,d,h,doors=[],o={}){const t=.6;
  const sides=[['n',w,x,z-d/2,true,0],['s',w,x,z+d/2,true,PI],['w',d,x-w/2,z,false,PI/2],['e',d,x+w/2,z,false,-PI/2]];
  for(const[s,len,cx,cz,ax,ry]of sides){const ops=doors.filter(q=>q[0]===s).map(q=>[q[1]-q[2]/2-.3,q[1]+q[2]/2+.3,(q[4]||0),(q[4]||0)+(q[3]||4.5)]);const inn=ax?(s==='n'?.06:-.06):(s==='w'?.06:-.06);
   const free=(a,b,y)=>{let segs=[[a,b]];for(const[o0,o1,yb,yt]of ops){if(y!==undefined&&(yb>y+1||yt<y-.5))continue;const n=[];for(const[p,q]of segs){if(o1<=p||o0>=q){n.push([p,q]);continue}if(o0>p)n.push([p,o0]);if(o1<q)n.push([o1,q])}segs=n}return segs};
   const put=(u,y,geo,mat,rz=0)=>{const px=ax?cx+u:cx+inn,pz=ax?cz+inn:cz+u;L.add(geo,mat,[px,y,pz],[0,ry,rz])};
   if(!o.noWain)for(const[a,b]of free(-len/2,len/2,0)){const L2=b-a;if(L2<.2)continue;const m=(a+b)/2;
    const pw=ax?cx+m:cx+inn*1.5,pz=ax?cz+inn*1.5:cz+m;L.box(pw,0,pz,ax?L2:.1,1.2,ax?.1:L2,M.wain,{noCol:true});L.box(pw,1.2,pz,ax?L2:.14,.08,ax?.14:L2,M.gold,{noCol:true})}
   if(!o.noBunt){const by=o.buntY??h-1.1,sp=LT?1.6:.8;for(const[a,b]of free(-len/2+.4,len/2-.4,by)){for(let u=a+.3,i=0;u<b-.2;u+=sp,i++)put(u,by,tri,BUNT[i%3],-PI/2);
     const m=(a+b)/2,L2=b-a;L.box(ax?cx+m:cx+inn,by+.2,ax?cz+inn:cz+m,ax?L2:.03,.03,ax?.03:L2,M.gold,{noCol:true})}}
   if(o.posters){const segs=free(-len/2+1,len/2-1,1.5);let k=0;for(const[a,b]of segs){for(let u=a+2;u<b-1;u+=o.posters){if(LT&&k%2){k++;continue}put(u,2.6,new THREE.PlaneGeometry(1.1,1.65),k%3===2?VOTEP2:VOTEP);k++}}}}}
 /* ---------- small helpers ---------- */
 const part=(g,geo,col,x,y,z,rx=0,ry=0,rz=0,s)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);if(s)m.scale.set(...s);g.add(m);return m};
 const VC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.12});
 function bake(g){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),M4=new THREE.Matrix4(),gs=[];
  g.traverse(m=>{if(!m.isMesh)return;const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();M4.multiplyMatrices(inv,m.matrixWorld);geo.applyMatrix4(M4);
   const c=m.material.color,n=geo.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}
   const o=new THREE.BufferGeometry();o.setAttribute('position',geo.attributes.position);o.setAttribute('normal',geo.attributes.normal);o.setAttribute('color',new THREE.BufferAttribute(a,3));gs.push(o);m.material.dispose()});
  const mg=mergeGeometries(gs,false);mg.computeBoundingSphere();return mg}
 const baked=(fn,x,y,z,mat=VC)=>{const g=new THREE.Group();fn(g);const m=new THREE.Mesh(bake(g),mat);m.position.set(x,y,z);return m};
 const BOX=new THREE.BoxGeometry(1,1,1);
 /* lines: one at a time, so nothing talks over anything (keys play once a session) */
 /* triggers reach half a metre below their floor: the engine tests py>y0, and Brick's feet sit exactly on it */
 const trig=(x,y,z,w,h,d,fn,o)=>L.trigger(x,y-.5,z,w,h+.5,d,fn,o);
 const TQ=[];let tqT=0;const talk=(text,who,key)=>{if(key){if(once.has('hall:'+key))return;once.add('hall:'+key)}TQ.push([text,who])};
 const pair=(a,b,key)=>{if(key){if(once.has('hall:'+key))return;once.add('hall:'+key)}TQ.push([a,'HAL · THE BOOTH'],[b,'NIGEL · THE BOOTH'])};
 const GLENN='MAYOR GLENN';
 /* level-local hurt (the Organ's notes): Gary's cans first, then ten bucks and a shove, the canon boss booth pair */
 let bossBooth=-99;
 function hurt(dx,dz){if((P.blvHurt||0)>T||BLV.cel.on||P.busy)return;P.blvHurt=T+1.2;const k=Math.max(Math.hypot(dx,dz),.01);
  if(MK.cans>0){MK.cans--;dirty=.5;burst(P.x,P.y+1.2,P.z,12,'#c8a070',3,3,.4,.8);banner("GARY'S CAN",'It takes the hit. '+MK.cans+' left.');P.vx=dx/k*5;P.vz=dz/k*5;P.vy=5;P.ground=false;return}
  P.vx=dx/k*7;P.vz=dz/k*7;P.vy=6;P.ground=false;shake=.25;tone(300,120,.2,'square',.1);if(money>0){money-=Math.min(10,money);$('cash').textContent='$'+money;dirty=.5}
  if(T-bossBooth>14){bossBooth=T;const pr=pick([['Flattened.',"That's the boss, Hal. That's what they're for."],['The big one wins again.',"It's a very big one, Hal. Very big."]]);TQ.unshift([pr[0],'HAL · THE BOOTH'],[pr[1],'NIGEL · THE BOOTH']);tqT=0}}

 /* ======================= THE ELECTION: two administrations, RED (A) and BLUE (B) ======================= */
 const EL={t:ELEC,adm:'A',n:0,stomps:0,s4:false,lastSec:-1,blink:false,nigel:0};
 const FL={A:{boxes:[],ropes:[],springs:[]},B:{boxes:[],ropes:[],springs:[]}};
 const stampTex=s=>canvasTex(256,256,(c,w,h)=>{const col=s==='A'?'#d8382f':'#2f5fd0';c.fillStyle='#c9a878';c.fillRect(0,0,w,h);c.fillStyle=s==='A'?'#e8b0a0':'#a8c0f0';c.fillRect(0,108,w,40);
   c.strokeStyle='#8a6a3a';c.lineWidth=8;c.strokeRect(4,4,w-8,h-8);c.save();c.translate(w/2,h/2);c.rotate(-.12);c.strokeStyle=col;c.lineWidth=7;c.strokeRect(-112,-30,224,60);c.fillStyle=col;c.font='900 33px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('TEMPORARY',0,2);c.restore();
   c.fillStyle=col;c.beginPath();c.arc(w/2,52,30,0,TAU);c.fill();c.fillStyle='#fff';c.font='900 38px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s==='A'?'R':'B',w/2,54);
   c.fillStyle=col;c.font='800 22px Nunito, sans-serif';c.fillText(s==='A'?'RED ADMINISTRATION':'BLUE ADMINISTRATION',w/2,212)});
 for(const s of['A','B']){const F=FL[s],tx=stampTex(s);F.mS=new THREE.MeshStandardMaterial({map:tx,roughness:.75,emissive:s==='A'?'#3a0806':'#06103a',emissiveIntensity:.5});
  F.mG=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.2,depthWrite:false,color:s==='A'?'#ff9a90':'#9ab8ff'})}
 const flipBox=(s,x,y,z,w=2,h=2,d=2)=>{const c=L.colBox(x,z,w/2,d/2,y,y+h);c.flip=s;const q={s,x,y,z,w,h,d,c,y0:c.y0,y1:c.y1};FL[s].boxes.push(q);return q};
 const ropeMat={A:L.mat('#c8202a',{shiny:true,roughness:.4}),B:L.mat('#2a4ad0',{shiny:true,roughness:.4})};
 const rope=(s,x0,x1,z)=>{const c=L.colBox((x0+x1)/2,z,Math.abs(x1-x0)/2,.12,0,1.05);c.flip=s;FL[s].ropes.push({x0,x1,z,c,y0:c.y0,y1:c.y1})};
 const inOffice=s=>EL.adm===s;
 function apply(){for(const s of['A','B']){const on=inOffice(s),F=FL[s];
   for(const b of[...F.boxes,...F.ropes]){b.c.y0=on?b.y0:-10000;b.c.y1=on?b.y1:-9999}
   if(F.im){F.im.material=on?F.mS:F.mG;F.im.visible=true}if(F.rm)F.rm.visible=on;
   for(const sp of F.springs){sp.c.bounce=on?sp.k:0;sp.pad.material=on?sp.mOn:sp.mOff;sp.pad.position.y=on?.95:.5}}}
 /* the board: a lit election clock, one canvas shared by every board in the basement */
 const elC=document.createElement('canvas');elC.width=256;elC.height=128;const elTex=new THREE.CanvasTexture(elC);elTex.colorSpace=THREE.SRGBColorSpace;
 const elMat=new THREE.MeshBasicMaterial({map:elTex,toneMapped:false});
 function drawBoard(){const c=elC.getContext('2d'),w=256,h=128,sec=Math.ceil(EL.t),red=EL.adm==='A',col=red?'#ff4a3a':'#4a8aff';
  c.fillStyle='#120c10';c.fillRect(0,0,w,h);c.strokeStyle='#d8b04a';c.lineWidth=6;c.strokeRect(3,3,w-6,h-6);c.fillStyle='#ffd23d';c.font='900 18px Nunito, sans-serif';c.textAlign='center';c.fillText('NEXT ELECTION',w/2,26);
  c.fillStyle=EL.blink&&Math.floor(T*6)%2?'#ffffff':'#ffd23d';c.font='900 54px monospace';c.fillText('0:'+String(sec).padStart(2,'0'),w/2,78);
  c.fillStyle=col;c.fillRect(14,92,w-28,26);c.fillStyle='#fff';c.font='900 17px Nunito, sans-serif';c.fillText((red?'RED':'BLUE')+' IN OFFICE',w/2,111);elTex.needsUpdate=true}
 const board=(x,y,z,ry,s=1)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(3*s,1.5*s),elMat);m.position.set(x,y,z);m.rotation.y=ry;L.dyn(m);
  L.add(new THREE.BoxGeometry(3*s+.3,1.5*s+.3,.12),M.gold,[x-Math.sin(ry)*.07,y,z-Math.cos(ry)*.07],[0,ry,0])};
 /* the HUD chip under the level counts */
 const chip=document.createElement('div');chip.id='hallChip';chip.style.cssText='position:absolute;left:50%;top:104px;transform:translateX(-50%);z-index:6;pointer-events:none;display:none;font-family:Nunito,sans-serif;font-weight:900;font-size:.82rem;padding:3px 14px;border-radius:999px;color:#fff;border:3px solid #fff;box-shadow:0 3px 0 rgba(6,58,82,.35);letter-spacing:.04em';document.body.append(chip);
 setInterval(()=>{if(BLV.cur!==L||BLV.cel.on)chip.style.display='none'},300);
 let chipTxt='';function drawChip(){const red=EL.adm==='A',sec=Math.ceil(EL.t);const t=`ELECTION IN ${sec} · ${red?'RED':'BLUE'} IN OFFICE`+(EL.stomps>0&&!EL.s4got?` · PICCOLO STOMPS THIS TERM ${EL.stomps}/4`:'');
  chip.style.display='block';if(t!==chipTxt){chipTxt=t;chip.textContent=t}chip.style.background=red?'#d8382f':'#2f5fd0';chip.style.opacity=EL.blink&&Math.floor(T*6)%2?'.55':'1'}

 /* ======================= A1 THE LINE (24 x 16): run, jump, stomp; the velvet ropes take turns ======================= */
 const A1D=[['s',0,4,4.5]];
 L.room(12,8,24,16,{h:6,doors:A1D,floorMat:FLOOR,wallMat:M.wall,ceilMat:M.ceil});dress(12,8,24,16,6,A1D,{posters:5});
 L.start(2.6,0,2.4,PI/2,{ladder:[2.4,.9,0],h:6});L.light(12,5,8,'#ffe2b0',30,22);
 L.sign(12,5.25,15.65,'CITY HALL · BASEMENT',{sub:'THE RECOUNT · POLLING PLACE',w:5.2,h:1.1,ry:PI,bg:'#1e2a52',edge:'#d8b04a'});
 L.sign(23.65,2.6,6,'STOMP THE PINK PIPE-MOUTHS',{sub:'ON TOP.',w:3.4,h:1.1,ry:-PI/2,bg:'#c8303a',edge:'#ffd23d'});
 L.sign(.35,2.7,12.5,'0.47.3',{sub:'Elections now run every thirty-five seconds.',w:2.6,h:1.1,ry:PI/2,bg:'#f4f0e6',fg:'#1e2a52',edge:'#c8303a'});
 board(17.5,4.3,15.65,PI,.8);
 /* stanchions: brass posts, a red rope line and a blue one; the ends swap every election (mine) */
 const stx=[.5,4,8,12,16,20,23.5];
 for(const z of[5.4,10.8]){for(const x of stx){L.cyl(x,0,z,.07,1.0,M.gold,{noCol:true});L.add(SPH(.12,10,8),M.gold,[x,1.05,z]);L.add(CYL(.22,.26,.06,14),M.gold,[x,.03,z])}
  L.colBox(12,z,8,.12,0,1.05);L.add(new THREE.BoxGeometry(16,.07,.07),L.mat('#6a1a22'),[12,.92,z])}
 rope('A',.5,4,5.4);rope('B',20,23.5,5.4);rope('A',20,23.5,10.8);rope('B',.5,4,10.8);
 {const tx=canvasTex(512,96,(c,w,h)=>{c.fillStyle='#ffd23d';c.fillRect(0,0,w,h);c.fillStyle='#1e2a52';c.font='900 40px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('PLEASE STAND BEHIND THE LINE',w/2,h/2+2)});
  L.add(new THREE.PlaneGeometry(4.6,.85),new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.9}),[6.5,.02,4.4],[-PI/2,0,0])}
 /* A1 threshold to A2 */
 L.box(12,-1,17,4.6,1,2.2,FLOOR);
 L.sheckels(7,1.1,2.7,19,1.1,2.7,3);L.sheckels(22,1.1,6.5,22,1.1,6.5,1);L.sheckels(17,1.1,8.1,9,1.1,8.1,2);L.sheckels(2.2,1.1,10.6,2.2,1.1,10.6,1);L.sheckels(7,1.1,13.4,7,1.1,13.4,1);
 L.enemy('piccolo',8,0,8.1,{patrol:[[6,8.1],[18,8.1]]});L.enemy('piccolo',17,0,13.4,{patrol:[[14,13.4],[21,13.4]]});
 L.enemy('spawn',14,0,2.8,{mult:false,patrol:[[10,2.8],[18,2.8]]});L.enemy('spawn',4,0,13.6,{mult:false,aggro:6});

 /* ======================= A2 THE POLLING FLOOR (40 x 24): the A/B flip, bouncing ballot boxes, the Recount-O-Matic ======================= */
 const A2D=[['n',-8,4,4.5],['e',-9,4,4.5]];
 L.room(20,30,40,24,{h:14,doors:A2D,floorMat:FLOOR,wallMat:M.wall,ceilMat:M.ceil});dress(20,30,40,24,14,A2D,{posters:6,buntY:11.6});
 L.light(20,12,29,'#fff0d0',34,34);L.checkpoint(12,0,20.2);
 board(20,11.2,41.65,PI);L.sign(8,9.8,41.65,'THE POLLING FLOOR',{sub:'ELECTION DAY. FOURTH ONE THIS WEEK.',w:5,h:1.3,ry:PI,bg:'#1e2a52',edge:'#d8b04a'});
 L.sign(.35,4.2,22.5,'0.47.3',{sub:'Ballot boxes now bounce. Votes do not.',w:2.6,h:1.1,ry:PI/2,bg:'#f4f0e6',fg:'#1e2a52',edge:'#c8303a'});
 /* the Recount-O-Matic: 3 x 3 x 9, a ballot intake shelf at 3.5, an LED face that only says one name */
 const ROM={x:20,z:31};
 const romTop=L.box(20,0,31,3,9,3,L.mat('#8a8e98',{shiny:true,metalness:.5,roughness:.35})).c;
 L.box(20,9,31,3.2,.25,3.2,M.gold,{noCol:true});L.box(20,3,28.75,3,.5,1.5,M.gold);L.box(20,1.0,29.45,1.6,.25,.12,M.dark,{noCol:true});
 for(const sx of[-1,1])L.box(20+sx*1.62,0,31,.18,9,3.2,M.gold,{noCol:true});
 const romFace=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.3),new THREE.MeshStandardMaterial({map:canvasTex(256,128,(c,w,h)=>{c.fillStyle='#160808';c.fillRect(0,0,w,h);c.fillStyle='#ff3a2a';c.font='900 70px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('GLENN',w/2,h/2+4);
   c.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,2)}),emissive:'#ffffff',emissiveIntensity:.6,toneMapped:false}));
 romFace.material.emissiveMap=romFace.material.map;romFace.position.set(20,6.6,29.46);romFace.rotation.y=PI;L.dyn(romFace);
 L.sign(20,4.75,29.45,'RECOUNT-O-MATIC',{w:2.6,h:.55,ry:PI,bg:'#1e2a52',edge:'#d8b04a'});
 /* the A/B stair up the machine: red box, the shelf, then two blue boxes, then the top */
 flipBox('A',15.5,0,28.75);flipBox('B',23.3,3.5,28.6);flipBox('B',23.3,5.5,31.6);
 L.sheckels(15.5,3.1,28.75,15.5,3.1,28.75,1);L.sheckels(17.6,4.4,28.8,20,4.6,28.75,2);L.sheckels(23.3,6.6,28.6,23.3,8.6,31.6,2);L.sheckels(22,10.2,31,22,10.2,31,1);
 const J1=L.jt(20,10.4,31);/* on top of the Recount-O-Matic */
 /* voting booths: navy curtains, plywood, a VOTE plaque. Roofs are platforms */
 const booths=[[3,23],[3,27],[3,31],[3,35],[31.5,38.5],[27.5,38.5],[37,21],[37,25.5]];
 for(const[bx,bz]of booths){const fx=bx<10?1:bx>36?-1:0,fz=fx?0:-1,ry=Math.atan2(fx,fz);
  L.box(bx,0,bz,2,2.6,2,M.wood);L.box(bx,2.6,bz,2.2,.12,2.2,M.gold,{noCol:true});L.add(new THREE.BoxGeometry(1.6,2.0,.06),M.booth,[bx+fx*1.03,1.2,bz+fz*1.03],[0,ry,0])}
 /* the absentee stack: a tower of ballot crates, top 7.6. A blue box off the booth roof is the only easy way up (s1) */
 L.box(37.6,0,38.6,2.4,7.6,2.4,M.card);for(let k=0;k<4;k++)L.box(37.6,k*1.9+.85,38.6,2.5,.2,2.5,L.mat('#8a6a3a'),{noCol:true});
 flipBox('B',34.5,3.0,38.5);
 /* ballot boxes that bounce (canon). White boxes, navy lids, a slot. A bounce is about 7 m */
 const BBk=1.54;const ballot=(x,z)=>{const m=baked(g=>{part(g,BOX,'#f4f0e6',0,.5,0,0,0,0,[1.2,1,1.2]);part(g,BOX,'#1e2a52',0,1.08,0,0,0,0,[1.3,.18,1.3]);part(g,BOX,'#0a0a10',0,1.18,0,0,0,0,[.7,.04,.12]);
   part(g,BOX,'#c8303a',0,.55,.61,0,0,0,[1,.18,.02]);part(g,BOX,'#2f4fa8',0,.35,.61,0,0,0,[1,.12,.02])},x,0,z);L.dyn(m);const c=L.colBox(x,z,.65,.65,0,1.2,0,{bounce:BBk});c.ballot=1;return c};
 const BB=[[7,20.8],[33,21],[9.5,36.5]].map(([x,z])=>({x,z,c:ballot(x,z)}));
 for(let i=0;i<6;i++){const x=7+i*1.2,y=7.6-.45*(x-9.5)*(x-9.5);L.sheckel(x,Math.max(2,y),20.8)}
 /* folding-chair coalitions: they caucus to their other spot at every election (chairs may now caucus) */
 const chairG=g=>{part(g,BOX,'#a84a3a',0,.04,0,0,0,0,[2.2,.08,2.2]);for(let i=0;i<4;i++){const a=i*PI/2,cx=Math.sin(a)*.6,cz=Math.cos(a)*.6,cg=new THREE.Group();cg.position.set(cx,0,cz);cg.rotation.y=a+PI;g.add(cg);
   part(cg,BOX,'#8a929c',0,.5,0,0,0,0,[.5,.06,.5]);part(cg,BOX,'#8a929c',0,.85,-.24,0,0,0,[.5,.5,.05]);for(const sx of[-.22,.22])for(const sz of[-.22,.22])part(cg,BOX,'#5a626c',sx,.25,sz,0,0,0,[.04,.5,.04])}};
 const CH=[];const coalition=(ax,az,bx,bz)=>{const m=baked(chairG,ax,0,az);L.dyn(m);const c=L.colBox(ax,az,1.1,1.1,0,.55,0,{floorOnly:true});c.dx=0;c.dz=0;c.dy=0;c.chair=1;
  const q={m,c,a:[ax,az],b:[bx,bz],x:ax,z:az,fx:ax,fz:az,tx:ax,tz:az,t:1};CH.push(q);return q};
 coalition(9,24.5,13,34);const C2=coalition(27,25,31,33.5);coalition(26,36,9.5,29.5);
 /* specials: I VOTED (AGAIN) stickers (canon sticker; a level collectible is mine) */
 const stTex=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#f4f0e6';c.beginPath();c.arc(128,128,124,0,TAU);c.fill();c.strokeStyle='#c8303a';c.lineWidth=16;c.beginPath();c.arc(128,128,112,0,TAU);c.stroke();
   c.strokeStyle='#2f4fa8';c.lineWidth=8;c.beginPath();c.arc(128,128,96,0,TAU);c.stroke();c.fillStyle='#2f4fa8';c.textAlign='center';c.textBaseline='middle';c.font='900 46px Nunito, sans-serif';c.fillText('I VOTED',128,104);
   c.fillStyle='#c8303a';c.font='900 38px Nunito, sans-serif';c.fillText('(AGAIN)',128,150);for(let i=0;i<5;i++){c.fillStyle='#c8303a';c.save();c.translate(68+i*30,190);c.beginPath();for(let k=0;k<10;k++){const r=k%2?5:11,a=k*PI/5-PI/2;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.restore()}});
 const stMat=new THREE.MeshBasicMaterial({map:stTex,toneMapped:false}),stGeo=new THREE.CylinderGeometry(.5,.5,.05,LT?18:30);stGeo.rotateX(PI/2);
 const sticker={name:'I Voted (Again) sticker',make:g=>{g.add(new THREE.Mesh(stGeo,stMat));const h=new THREE.Mesh(new THREE.TorusGeometry(.56,.05,6,LT?18:28),L.glow('#ffd23d',1.2));g.add(h)}};
 L.specialLine="I've got a guy. The guy is me.";
 const S1=L.special(37.6,8.75,38.6,sticker);
 const S2=L.special(C2.x,2.4,C2.z,sticker);
 /* A2 Reedkin: 5 piccolos, 2 striders that march between the booths, 2 spawns. They rise when he walks in (wave 2) */
 L.enemy('piccolo',10,0,27,{wave:2});L.enemy('piccolo',17,0,23.5,{wave:2});L.enemy('piccolo',29,0,29,{wave:2});L.enemy('piccolo',22,0,38.5,{wave:2,patrol:[[18,38.5],[24,38.5]]});L.enemy('piccolo',34,0,32,{wave:2});
 L.enemy('strider',28,0,22,{wave:2,patrol:[[28,22],[28,36.2],[12,36.2],[12,22]]});L.enemy('strider',6.5,0,38,{wave:2,patrol:[[6.5,22.5],[6.5,39.5]]});
 L.enemy('spawn',30,0,23,{wave:2});L.enemy('spawn',15,0,39.5,{wave:2});
 /* A2 to A3: a short corridor east */
 L.corridor(40.6,21,43.4,21,{w:4,h:4.5,floorMat:FLOOR,wallMat:M.wall,ceilMat:M.ceil});L.box(40.3,-1,21,.6,1,4,FLOOR);L.box(43.7,-1,21,.6,1,4,FLOOR);

 /* ======================= A3 THE LANDSLIDE RAMP: the grand staircase, red carpet, 6 ledges, a landslide every election ======================= */
 const RZ0=22,SEC=7.4,SL=5,RISE=3,NS=6,RTOP=RISE*NS,RZ1=RZ0+SEC*NS,A3Z=(10+RZ1+4)/2,A3D=RZ1+4-10;
 const rampY=z=>{if(z<=RZ0)return 0;if(z>=RZ1)return RTOP;const k=Math.floor((z-RZ0)/SEC),u=z-RZ0-k*SEC;return RISE*k+(u<SL?u/SL*RISE:RISE)};
 const OFZ=RZ1-1.9;/* the Clerk's office door, high in the east wall */
 const A3Dr=[['w',21-A3Z,4,4.5],['w',(RZ1+2)-A3Z,4,5,RTOP],['e',OFZ-A3Z,3,3.2,24]];
 L.room(51,A3Z,14,A3D,{h:28,doors:A3Dr,floorMat:FLOOR,wallMat:L.grime('#e2d6bc'),ceilMat:M.ceil});dress(51,A3Z,14,A3D,28,A3Dr,{buntY:26});
 L.light(51,25,40,'#ffe6c0',32,40);
 for(let k=0;k<NS;k++){const z0=RZ0+k*SEC;L.ramp(51,RISE*k,z0,13.6,SL,RISE,0,M.carpet);if(k>0)L.box(51,0,z0+SL/2,14,RISE*k-.25,SL,M.cream,{noCol:true});
  L.box(51,0,z0+SL+(SEC-SL)/2,14,RISE*(k+1),SEC-SL,M.cream);L.box(51,RISE*(k+1)-.02,z0+SL+.06,14,.06,.12,M.gold,{noCol:true});
  for(const sx of[-1,1])L.add(new THREE.BoxGeometry(.2,.2,Math.hypot(SL,RISE)),M.gold,[51+sx*5.6,RISE*k+RISE/2+.1,z0+SL/2],[-Math.atan2(RISE,SL),0,0])}
 L.box(51,0,RZ1+2,14,RTOP,4,M.cream);
 /* shelter boxes on every ledge: one red, one blue. Stand behind the one in office when the landslide comes */
 const SH=[];for(let k=0;k<NS;k++){const zc=RZ0+k*SEC+SL+(SEC-SL)/2,y=RISE*(k+1),left=k%2===0;SH.push(flipBox('A',left?46.6:55.4,y,zc,2.4,2,2));SH.push(flipBox('B',left?55.4:46.6,y,zc,2.4,2,2))}
 for(let k=0;k<NS;k++)L.sheckel(51,RISE*(k+1)+1.2,RZ0+k*SEC+SL+(SEC-SL)/2);
 /* the foot: a shallow apron the landslide drains into, toward a grate. It carries him (sludge now has momentum) */
 L.sludge(51,.3,15.5,13.4,10,{deep:false,wade:.28,flow:[0,-2.4],color:'#5a4630'});L.box(51,.02,10.6,8,.04,1,M.dark,{noCol:true});
 L.checkpoint(46,0,21);
 L.sign(57.65,3,15,'0.47.3',{sub:'Landslide victories are now literal.',w:2.6,h:1.1,ry:-PI/2,bg:'#f4f0e6',fg:'#1e2a52',edge:'#c8303a'});
 board(51,23.5,RZ1+3.95,PI);
 for(let k=0;k<deco(8);k++){const z=RZ0+4+k*(LT?10:5),y=rampY(z)+3.4;for(const[x,ry]of[[44.06,PI/2],[57.94,-PI/2]]){L.add(new THREE.PlaneGeometry(1.2,1.5),PORT,[x,y,z],[0,ry,0]);L.add(new THREE.BoxGeometry(.08,1.7,1.4),M.gold,[x+(ry>0?-.05:.05),y,z],[0,0,0])}}
 /* the landslide: a slab of sludge and ballots that rolls down the ramp at every election (canon: Glenn's landslide, ballot boxes) */
 const slTex=canvasTex(128,128,(c,w,h)=>{const r=L.rng;c.fillStyle='#5a4630';c.fillRect(0,0,w,h);for(let i=0;i<60;i++){const v=r();c.fillStyle=v<.5?'rgba(120,96,60,.7)':'rgba(70,90,40,.6)';c.beginPath();c.ellipse(r()*w,r()*h,4+r()*12,3+r()*7,r()*3,0,TAU);c.fill()}
   for(let i=0;i<26;i++){c.save();c.translate(r()*w,r()*h);c.rotate(r()*3);c.fillStyle='#f4f0e6';c.fillRect(-6,-4,12,8);c.fillStyle='#c8303a';c.fillRect(-4,-1,8,2);c.restore()}});
 slTex.wrapS=slTex.wrapT=THREE.RepeatWrapping;slTex.repeat.set(3,1);
 const WV={on:false,z:0,hit:false,m:new THREE.Mesh(RBOX(13.6,1.3,3.2,.5),new THREE.MeshStandardMaterial({map:slTex,roughness:.2,metalness:.1,emissive:'#3a2a18',emissiveIntensity:.25}))};
 WV.m.visible=false;L.dyn(WV.m);
 /* ballot-box sleds: they wait at the top, ride the landslide down, and fly off the lip. Ride one to reach J2 (sledding is mine) */
 const SLD=[48,54].map(x=>{const m=baked(g=>{part(g,BOX,'#f4f0e6',0,.6,0,0,0,0,[1.6,1.2,1.6]);part(g,BOX,'#1e2a52',0,1.25,0,0,0,0,[1.7,.16,1.7]);part(g,BOX,'#c8303a',0,.7,.81,0,0,0,[1.3,.22,.02]);part(g,BOX,'#0a0a10',0,1.34,0,0,0,0,[.9,.04,.14])},x,RTOP,RZ1+1.2);
  L.dyn(m);const c=L.colBox(x,RZ1+1.2,.85,.85,RTOP,RTOP+1.33,0,{floorOnly:true});c.dx=c.dz=c.dy=0;c.sled=1;return{x,m,c,st:'top',z:RZ1+1.2,y:RTOP,vy:0,vz:0,t:0,rider:null}});
 const SPS=SLD.map(s=>{const e=L.enemy('spawn',s.x,RTOP+1.33,s.z,{mult:false,aggro:.01});e.sled=s;return e});
 const J2=L.jt(48,10.4,17);
 /* the Clerk's secret office: through the blue box at the top, up into the east wall */
 flipBox('B',56.6,RTOP+1.6,OFZ,2,2,2);
 L.room(62.2,OFZ,6,4,{y:24,h:3.4,doors:[['w',0,3,3.2]],floorMat:L.grime('#6a5a48'),wallMat:L.grime('#c9a040'),ceilMat:M.ceil});L.box(58.6,23,OFZ,1.2,1,3,L.grime('#6a5a48'));
 L.box(63.6,24,OFZ,1.4,.9,2.2,M.wood);L.box(63.6,24.9,OFZ,1.6,.1,2.4,M.wood,{noCol:true});L.add(new THREE.BoxGeometry(.5,.08,.4),M.paper,[63.4,25.05,OFZ-.5],[0,.3,0]);
 {const cg=baked(g=>{part(g,BOX,'#8a929c',0,.5,0,0,0,0,[.5,.06,.5]);part(g,BOX,'#8a929c',.24,.85,0,0,0,0,[.05,.5,.5]);for(const sx of[-.22,.22])for(const sz of[-.22,.22])part(g,BOX,'#5a626c',sx,.25,sz,0,0,0,[.04,.5,.04])},62.4,24,OFZ+.4);L.dyn(cg)}
 L.sign(65.15,25.9,OFZ,'OFFICE: 1',{sub:'COUNTED. E.S.',w:1.6,h:.9,ry:-PI/2,bg:'#f4f0e6',fg:'#202028',edge:'#c9a040'});
 L.sign(57.66,22.6,OFZ,'EDRIC SORREL',{sub:'CLERK',w:1.7,h:.6,ry:-PI/2,bg:'#c9a040',fg:'#202028',edge:'#5a4020'});
 L.add(SPH(.16,10,8),M.bulb,[62.2,27.1,OFZ]);
 const J3=L.jt(63.4,25.4,OFZ);L.sheckels(60.4,25.2,OFZ-1,60.4,25.2,OFZ+1,2);

 /* ======================= A4 THE RECORDS CATWALK: y 18 over the records pit. Red boxes bridge the first two gaps, blue the last two ======================= */
 const A4X=9.4,A4Z=RZ1+2,A4W=66.8,CY=RTOP;
 const A4Dr=[['e',0,4,5,CY],['s',-18-A4X,4,5.5,CY-4.5]];
 L.room(A4X,A4Z,A4W,12,{h:26,floor:false,doors:A4Dr,wallMat:L.grime('#3a4030'),ceilMat:M.ceil});
 L.box(43.4,CY-.5,A4Z,1.4,.5,4,M.cream);
 L.sludge(A4X,8,A4Z,A4W,12,{color:'#4a5a2a'});
 /* filing-cabinet walls, floor to ceiling, on every wall of the archive */
 L.add(new THREE.BoxGeometry(A4W,18,.1),CAB,[A4X,17,A4Z-5.94]);L.add(new THREE.BoxGeometry(3.8,18,.1),CAB,[-22.1,17,A4Z+5.94]);L.add(new THREE.BoxGeometry(58.6,18,.1),CAB,[13.5,17,A4Z+5.94]);L.add(new THREE.BoxGeometry(4.4,4,.1),CAB,[-18,24,A4Z+5.94]);L.add(new THREE.BoxGeometry(.1,18,11.8),CAB,[-23.94,17,A4Z]);
 for(let k=0;k<deco(10);k++){const x=-20+k*(LT?12:6)+L.r(-1,1),z=A4Z+(k%2?4.6:-4.6),h=L.r(4,9);L.box(x,8-2,z,1.2,h,1.4,CAB,{noCol:true})}
 const cw=(x0,x1,d=4,rails=[-1,1])=>{L.plat((x0+x1)/2,CY,A4Z,x1-x0,d,{mat:L.grime('#6a6050')});for(const sz of rails){L.box((x0+x1)/2,CY,A4Z+sz*(d/2-.08),x1-x0,1.0,.12,M.gold,{col:{}});}
  for(let x=x0+.2;x<x1;x+=LT?3:1.5)for(const sz of rails)L.add(new THREE.BoxGeometry(.06,1,.06),M.gold,[x,CY+.5,A4Z+sz*(d/2-.08)])};
 cw(36,42.8);cw(24,28);cw(6,16,8);cw(-6,-2);cw(-22,-14,4,[-1]);
 for(const[x,s]of[[32,'A'],[20,'A'],[2,'B'],[-10,'B']])flipBox(s,x,CY-2,A4Z,2.4,2,3);
 for(const x of[8,11,14])L.box(x,CY,A4Z+(x===11?2:-2),1,1.4,.8,M.olive);
 L.checkpoint(40.6,CY,A4Z);board(-23.6,CY+4.5,A4Z,PI/2);L.light(9,CY+6,A4Z,'#e8ffd8',30,36);
 L.sign(-23.6,CY+2.1,A4Z,'THE RECORDS',{sub:'CATWALK · MIND THE GAPS',w:3.4,h:1,ry:PI/2,bg:'#3a4030',edge:'#d8b04a'});
 for(const x of[32,20,11,2,-10,-18])L.sheckel(x,CY+1.5,A4Z);
 /* green banker's lamps hanging over the walk; s3 hangs under the last one, over the last gap */
 for(const x of[39,26,11,-4,-10,-18]){const ly=x===-10?CY+7.3:CY+6.5;L.add(CYL(.02,.02,26-ly,4),M.dark,[x,(26+ly)/2,A4Z]);L.add(new THREE.SphereGeometry(.45,12,8,0,TAU,0,PI/2),M.lamp,[x,ly-.2,A4Z])}
 const S3=L.special(-10,CY+6.2,A4Z,sticker);
 L.enemy('piccolo',8,CY,A4Z-2.5,{wave:4});L.enemy('piccolo',10,CY,A4Z+2.6,{wave:4});L.enemy('piccolo',12.5,CY,A4Z-1,{wave:4});L.enemy('piccolo',14.5,CY,A4Z+1.8,{wave:4});L.enemy('piccolo',15.2,CY,A4Z-2.8,{wave:4});
 /* the drop chute: a storm-drain slide down to the Chamber's big doors */
 const CHZ0=A4Z+6+.6+.6,CHZ1=CHZ0+26.4,CHC=(CHZ0+CHZ1)/2;
 L.room(-18,CHC,6,CHZ1-CHZ0,{h:20,doors:[['n',0,4,5.5,CY-4.5],['s',0,5,6]],floorMat:FLOOR,wallMat:M.wall,ceilMat:M.ceil});
 L.box(-18,CY-.5,A4Z+2.6,4,.5,1.4,L.grime('#6a6050'));
 L.slide(-18,CY,A4Z+2.0,-18,.6,CHZ1-5.6,{w:3,mat:L.mat('#c8b890',{shiny:true})});
 L.sign(-18,CY+3.4,A4Z+5.7,'THE DROP CHUTE',{sub:'TO THE CHAMBER. ONE WAY. TEMPORARILY.',w:3.6,h:1,ry:PI,bg:'#1e2a52',edge:'#d8b04a'});

 /* ======================= A5 THE CHAMBER (36 x 26): the Grand Organ, at its podium ======================= */
 const A5Z=CHZ1+.6+.6+13,A5X=-4,A5Dr=[['n',-18-A5X,5,6]];
 L.room(A5X,A5Z,36,26,{h:18,doors:A5Dr,floorMat:FLOOR,wallMat:L.grime('#5a2a2e'),ceilMat:M.ceil});dress(A5X,A5Z,36,26,18,A5Dr,{buntY:15.5,posters:7});
 L.box(-18,-1,CHZ1+.6,5.6,1,1.2,FLOOR);
 const Z0=A5Z-13;/* the Chamber's south edge */
 L.checkpoint(-18,0,Z0+2.4);L.light(-4,14,Z0+9,'#ffe6c8',34,34);L.light(-4,7,Z0+22,'#ff8ae0',26,22);
 board(13.65,8,Z0+10,-PI/2);
 for(let k=0;k<deco(9);k++){const x=-21+k*(LT?8:4.2);L.add(new THREE.BoxGeometry(LT?7.6:3.8,15,.3),M.curtain,[x,8.5,A5Z+12.8],[0,0,0],[1,1,1])}
 const OZ={pod:Z0+11,con:Z0+17.5,pip:Z0+22};/* podium front face, console centre, pipes centre */
 /* the Organ (all mine in its scale: 12 m wide, about 16 m tall). One baked mesh that can slide (phase 3) */
 const OG=new THREE.Group();L.dyn(OG);
 const organ=baked(g=>{for(let i=0;i<13;i++){const x=-6+i,h=7+Math.sin(i/12*PI)*9+(i%2)*1.2,r=.36+(i%3)*.05;part(g,CYL(r,r,h,12),'#ff7ad8',x,9+h/2-2,OZ.pip-OZ.con+.8+(i%2)*1.2);
   part(g,CYL(r*1.25,r*1.25,.25,12),'#d8b04a',x,9+h-2,OZ.pip-OZ.con+.8+(i%2)*1.2);part(g,BOX,'#3a0828',x,10+h*.25,OZ.pip-OZ.con+.8+(i%2)*1.2+r*.9,0,0,0,[r*1.2,r*.55,.08])}
  part(g,BOX,'#5a2a1e',0,4.5,0,0,0,0,[12,9,3]);part(g,BOX,'#d8b04a',0,8.95,0,0,0,0,[12.3,.12,3.3]);part(g,BOX,'#3a1a12',0,7.6,-1.52,0,0,0,[11.4,1.8,.06]);
  for(let i=0;i<36;i++)part(g,BOX,i%7===2||i%7===5?'#14141a':'#f4f0e6',-5.6+i*.32,8.2,-1.55,0,0,0,[.28,.18,.12]);
  part(g,BOX,'#2a1410',0,4,OZ.pip-OZ.con+2.2,0,0,0,[12.6,8,4]);
  part(g,BOX,'#6a3e22',0,1.5,OZ.pod-OZ.con+1.5,0,0,0,[6,3,3]);part(g,BOX,'#d8b04a',0,3.02,OZ.pod-OZ.con+1.5,0,0,0,[6.3,.12,3.3]);part(g,BOX,'#2f4fa8',0,2.25,OZ.pod-OZ.con-.03,0,0,0,[3,.9,.05]);
  for(const sx of[-2.2,2.2])part(g,CYL(.3,.3,.05,16),'#d8b04a',sx,1.2,OZ.pod-OZ.con-.04,PI/2,0,0)},0,0,0);
 organ.position.z=OZ.con;OG.add(organ);OG.position.x=A5X;
 const plate=L.sign(0,2.1,0,'THE GRAND ORGAN',{sub:'REGISTERED VOTER',w:2.6,h:.8,bg:'#1e2a52',edge:'#d8b04a'});L.root.remove(plate);plate.position.set(0,2.25,OZ.pod-.07);plate.rotation.y=PI;OG.add(plate);
 const mouthGeo=bake((()=>{const g=new THREE.Group();part(g,CYL(.75,.75,1,16),'#ff7ad8',0,.5,0);part(g,CYL(.85,.8,.16,16),'#b0307a',0,1,0);part(g,new THREE.CircleGeometry(.66,16),'#3a0828',0,1.09,0,-PI/2);return g})());
 const MO=[-4,0,4].map(dx=>{const m=new THREE.Mesh(mouthGeo,VC);m.position.set(dx,8,OZ.con);OG.add(m);const c=L.colCyl(A5X+dx,OZ.con,.85,9,10);c.mouth=1;return{dx,m,c,up:0}});
 const ORG={con:L.colBox(A5X,OZ.con,6,1.5,0,9),pod:L.colBox(A5X,OZ.pod+1.5,3,1.5,0,3),pip:L.colBox(A5X,OZ.pip+.2,6.4,3.2,0,16)};
 for(const k in ORG){const c=ORG[k];c.dx=c.dz=c.dy=0;c.y0b=c.y0;c.y1b=c.y1}
 for(const q of MO){q.c.dx=q.c.dz=q.c.dy=0;q.c.y0b=q.c.y0;q.c.y1b=q.c.y1}
 const sensor=L.enemy('piccolo',A5X,-6,OZ.con,{hp:999,boss:true});sensor.sensor=1;sensor.frz=1;
 /* springs: 4 in the corners of the fight, 2 in office per administration (A: s1 s4, B: s2 s3) */
 const springG=g=>{part(g,CYL(.9,1,.2,18),'#3a3e46',0,.1,0);for(let i=0;i<5;i++)part(g,new THREE.TorusGeometry(.55,.07,6,18),'#c8d0d8',0,.28+i*.13,0,PI/2)};
 for(const[x,z,s]of[[-13,Z0+10,'A'],[5,Z0+10,'B'],[-17,Z0+15,'B'],[9,Z0+15,'A']]){L.dyn(baked(springG,x,0,z));const pad=new THREE.Mesh(CYL(.85,.85,.22,18),L.mat(s==='A'?'#e8402f':'#3a6ae8',{shiny:true}));pad.position.set(x,.95,z);L.dyn(pad);
  const c=L.colCyl(x,z,.9,0,1.05,{bounce:1.95});FL[s].springs.push({c,pad,k:1.95,mOn:pad.material,mOff:L.mat('#5a5a62'),x,z})}
 L.enemy('piccolo',A5X-6,0,Z0+11,{wave:5});L.enemy('piccolo',A5X+6,0,Z0+11,{wave:5});
 const S5=L.special(A5X,10.9,OZ.con,sticker);
 const S4=L.special(20,1.5,28.2,sticker);/* Glenn's prize: it pops out of the Recount-O-Matic's slot */
 L.ring(A5X,1.2,Z0+5,2.4,4);
 /* the drain, in front of the podium */
 L.drain(A5X,0,Z0+6,{notYet:'The Organ is still in office. Vote it out first.'});

 /* ======================= the collapse: the Organ falls apart into stacks of TEMPORARY boxes ======================= */
 const NB=14,boxIM=new THREE.InstancedMesh(BOX,FL.A.mS,NB);boxIM.frustumCulled=false;boxIM.visible=false;L.dyn(boxIM);const DB=[];
 for(let i=0;i<NB;i++)DB.push({x:0,y:0,z:0,vy:0,vx:0,vz:0,r:0,vr:0,s:L.r(.9,1.6)});
 /* ======================= the flip boxes, drawn: one instanced mesh per administration ======================= */
 const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_s=new THREE.Vector3(),_p=new THREE.Vector3();
 for(const s of['A','B']){const F=FL[s];const im=new THREE.InstancedMesh(BOX,F.mS,F.boxes.length);im.frustumCulled=false;
  F.boxes.forEach((b,i)=>{_p.set(b.x,b.y+b.h/2,b.z);_s.set(b.w,b.h,b.d);_m.compose(_p,_q,_s);im.setMatrixAt(i,_m)});L.dyn(im);F.im=im;
  const gs=F.ropes.map(r=>{const g=CYL(.06,.06,Math.abs(r.x1-r.x0),8);g.rotateZ(PI/2);g.translate((r.x0+r.x1)/2,.9,r.z);return g});if(gs.length){F.rm=new THREE.Mesh(mergeGeometries(gs,false),ropeMat[s]);L.dyn(F.rm)}}

 /* ======================= the Grand Organ fight ======================= */
 const BO={st:'off',t:0,ph:1,hits:0,X:A5X,tx:A5X,fx:A5X,mt:1,note:0,nt:0,fork:0,A:null,collT:0,deadT:0};
 const RG=[];const ringMat=new THREE.MeshBasicMaterial({color:'#ff7ad8',transparent:true,opacity:.75,side:THREE.DoubleSide,toneMapped:false,depthWrite:false});
 for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.9,LT?32:56,1,true),ringMat);m.visible=false;L.dyn(m);RG.push({m,on:false,r:0,x:0,z:0})}
 const ringGo=()=>{const q=RG.find(r=>!r.on);if(!q)return;q.on=true;q.r=3.4;q.x=BO.X;q.z=OZ.pod+1.5;q.m.visible=true;q.m.position.set(q.x,.45,q.z);
  tone(330+BO.note*110,330+BO.note*110,.35,'square',.05);tone(165+BO.note*55,165+BO.note*55,.5,'sawtooth',.04);burst(L.ox+BO.X+L.r(-5,5),L.oy+16,L.oz+OZ.pip,10,'#ff7ad8',3,4,.6,1)};
 const placeOrgan=(x,dt)=>{const d=x-BO.X;BO.X=x;OG.position.x=x;for(const k in ORG){const c=ORG[k];c.x+=d;c.dx=dt?d:0}for(const q of MO){q.c.x+=d;q.c.dx=dt?d:0}sensor.x=x;sensor.hx=x};
 const onDeck=()=>{const px=P.x-L.ox,py=P.y-L.oy,pz=P.z-L.oz;return py>8.4&&Math.abs(px-BO.X)<6.4&&pz>OZ.con-2&&pz<OZ.con+2};
 const fling=(k=1)=>{if(!onDeck())return;P.vz=-13*k;P.vx=0;P.vy=9;P.ground=false;P.dj=false;noise(.5,700,1,.2,'lowpass',200);burst(P.x,P.y+1,P.z,16,'#ffe2f4',5,3,.5,1)};
 const mouths=up=>{for(const q of MO){q.up=up;q.c.y0=up?q.c.y0b:-10000;q.c.y1=up?q.c.y1b:-9999}if(up){tone(220,660,.4,'triangle',.06);noise(.4,1600,2,.08,'bandpass')}};
 function bossReset(){BO.st='off';BO.ph=1;BO.hits=0;BO.note=0;BO.fork=0;placeOrgan(A5X,0);BO.tx=A5X;BO.mt=1;OG.visible=true;OG.position.y=0;OG.scale.set(1,1,1);mouths(0);for(const q of MO)q.m.position.y=8;
  for(const k in ORG){const c=ORG[k];c.y0=c.y0b;c.y1=c.y1b}for(const r of RG){r.on=false;r.m.visible=false}boxIM.visible=false;sensor.hp=sensor.hp0}
 function bossDie(){BO.st='dead';BO.deadT=0;mouths(0);for(const r of RG){r.on=false;r.m.visible=false}SFX.win();shake=.6;L.flag('boss',1);sensor.alive=false;sensor.g.visible=false;
  TQ.length=0;tqT=0;talk('The count is in. Glenn: all of it. The Grand Organ: one. The Organ voted for itself.','EDRIC SORREL · CLERK');talk('As planned. Temporarily.',GLENN);
  breaking('0.48: Organs may now hold office.');banner('THE COUNT IS IN','Glenn: all of it. The Grand Organ: one.');
  DB.forEach((b,i)=>{b.x=BO.X+L.r(-6,6);b.y=L.r(6,16);b.z=OZ.con+L.r(-1.5,3);b.vx=L.r(-3,3);b.vz=L.r(-4,1);b.vy=L.r(0,4);b.r=L.r(0,3);b.vr=L.r(-3,3)});boxIM.visible=true;if(!S5.got){S5.y=1.6}}
 function bossUpd(dt,A){const py=P.y-L.oy;
  if(BO.st==='dead'){BO.deadT+=dt;const u=Math.min(1,BO.deadT/3);OG.position.y=-u*u*12;OG.rotation.z=Math.sin(BO.deadT*20)*.01*(1-u);if(BO.deadT<3&&L.rng()<dt*20)burst(L.ox+BO.X+L.r(-6,6),L.oy+L.r(2,12),L.oz+OZ.con,4,'#ff7ad8',4,4,.5,1);
   if(u>=1&&OG.visible){OG.visible=false;for(const k in ORG){const c=ORG[k];c.y0=-10000;c.y1=-9999}}
   if(BO.deadT>3.2&&!A.cleared){A.clear();setTimeout(()=>{if(BLV.cur===L)breaking('0.47.9: The drain has been elected. It is now a drain for life.')},1500)}return}
  /* the fork: the hidden sensor in the console takes the ring; every pipe-mouth opens for 4 s */
  if(sensor.hp<sensor.hp0){sensor.hp=sensor.hp0;BO.st='breath';BO.t=4;BO.fork=1;mouths(1);banner('THE TUNING FORK','The Organ hates the hum. Every pipe-mouth is open. Stomp one.')}
  /* phase 3: at each election it votes for itself and the podium slides (mine) */
  if(BO.mt<1){BO.mt=Math.min(1,BO.mt+dt/2);const e=BO.mt*BO.mt*(3-2*BO.mt);placeOrgan(lerp(BO.fx,BO.tx,e),dt)}else{for(const k in ORG)ORG[k].dx=0;for(const q of MO)q.c.dx=0}
  for(const q of MO){const ty=q.up?9:8;q.m.position.y=lerp(q.m.position.y,ty,Math.min(1,dt*10));if(q.up)q.m.scale.setScalar(1+Math.sin(T*10+q.dx)*.04);else q.m.scale.setScalar(1)}
  BO.t-=dt;
  if(BO.st==='intro'){if(BO.t<=0){BO.st='bar';BO.note=0;BO.nt=.2}}
  else if(BO.st==='bar'){BO.nt-=dt;if(BO.nt<=0&&BO.note<4){ringGo();if(BO.ph>=2)setTimeout(()=>{if(BLV.cur===L&&BO.st!=='dead'&&BO.st!=='off')ringGo()},430);BO.note++;BO.nt=BO.ph===3?.95:1.1}
   if(BO.note>=4&&BO.nt<=-.9){BO.st='breath';BO.t=4.2;BO.fork=0;mouths(1);if(!once.has('hall:breath')){once.add('hall:breath');banner('THE PIPE-MOUTHS','Three of them, up on the keyboard. Stomp one. Use the springs to get up there.')}}}
  else if(BO.st==='breath'){
   if(P.ground&&P.gcol&&P.gcol.mouth&&BO.t<4.15){BO.hits++;BO.st='abstain';BO.t=1.6;mouths(0);P.vy=13;P.ground=false;P.dj=false;SFX.dj();tone(523,262,.5,'sawtooth',.08);tone(392,196,.6,'square',.06,.1);shake=.3;
    burst(P.x,P.y,P.z,26,'#ff7ad8',5,5,.6,1.1);const left=9-BO.hits;banner('ABSTAINED',left?'The Grand Organ abstains. '+left+(left===1?' stomp':' stomps')+' to go.':'That is the count.')}
   else if(BO.t<=0){BO.st='blast';BO.t=.7;mouths(0);if(onDeck()){fling(1);tone(110,55,.6,'sawtooth',.08)}}}
  else if(BO.st==='abstain'){if(BO.t<=0){fling(.8);if(BO.hits>=9){bossDie();return}
   if(BO.hits%3===0&&BO.hits/3+1>BO.ph){BO.ph=BO.hits/3+1;shake=.4;noise(1,300,1,.3,'lowpass',60);
    if(BO.ph===2){banner('SECOND TERM','The notes come in pairs now. And it has friends in the pipes.');L.waveStart(5);for(const e of L.enemies)if(e.wave===5){e.rise=0;e.y=9;e.g.position.y=9}}
    else banner('THIRD TERM','Now it votes for itself. Every election, the podium moves. Pick the spring that is in office.');}
   BO.st='bar';BO.note=0;BO.nt=.8}}
  else if(BO.st==='blast'){if(BO.t<=0){BO.st='bar';BO.note=0;BO.nt=.4}}
  /* the notes: pink rings across the floor. Jump them */
  const px=P.x-L.ox,pz=P.z-L.oz;
  for(const q of RG){if(!q.on)continue;q.r+=dt*(BO.ph===3?7.6:6.8);q.m.scale.set(q.r,1,q.r);q.m.material.opacity=.75;if(q.r>30){q.on=false;q.m.visible=false;continue}
   const d=Math.hypot(px-q.x,pz-q.z);if(Math.abs(d-q.r)<.5&&py<.85)hurt(px-q.x,pz-q.z)}}
 L.arena(A5X,0,Z0+7,9.5,{title:'THE CHAMBER',doneTitle:'RECOUNT COMPLETE',doneText:'The Organ is out of office. The drain is open. Plunge it.',
  onStart(A){banner('THE CHAMBER','The Grand Organ, at a podium. It plays notes at you. Use the springs to get up to it.');breaking('0.47.3: Podiums now count as votes. Empty ones count double.');
   pair('The podium.','Somebody has given the organ a podium, Hal.','arena')},
  boss:{start(A){BO.A=A;BO.st='intro';BO.t=2.6;noise(1.4,200,1,.3,'lowpass',60);for(let i=0;i<5;i++)tone(131*(i%2?1.5:1),131,.9,'sawtooth',.05,i*.25)},upd(dt,A){bossUpd(dt,A)}}});

 /* ======================= triggers: the booth, Glenn on the PA, the patch notes ======================= */
 trig(12,0,15,6,4,3,()=>{if(EL.n===0&&EL.t>5){EL.t=5;banner('THE POLLS ARE OPEN','Every thirty-five seconds: an election. Red boxes or blue boxes. Only the party in office is solid. Watch.')}});
 trig(20,0,24,38,6,10,()=>{L.waveStart(2);pair('Election day at the polling place.','Fourth one this week. Turnout is the Mayor.','a2')});
 trig(20,0,25.5,4,12,4,()=>pair('The Recount-O-Matic.','It only says one name, Hal. It says it very loudly.','rom'),{once:true});
 trig(51,0,16,14,6,10,()=>{breaking('0.47.3: Landslide victories are now literal.');banner('THE LANDSLIDE RAMP','Every election, a landslide comes down. Get behind the box that is in office. Or jump it.')});
 trig(51,6,40,14,8,6,()=>pair('The picture is tearing.',"That's 0.47. Stop messing with the game.",'a3'));
 trig(62.2,24,OFZ,6,3,4,()=>{breaking('0.47.3: The clerk now has a secret office. He counted it.');banner("THE CLERK'S OFFICE",'A desk. One chair. Not in the coalition. He counted it.')});
 trig(39.4,CY,A4Z,7,4,5,()=>{L.waveStart(4);banner('THE RECORDS','Red boxes bridge the first two gaps. Blue boxes the last two. Wait on the island if you have to.')});

 /* ======================= what happens at an election ======================= */
 function flip(){EL.adm=EL.adm==='A'?'B':'A';EL.n++;EL.stomps=0;EL.blink=false;apply();
  {const n=Math.min(EL.n,11),NW=['','once','twice','three times','four times','five times','six times','seven times','eight times','nine times','ten times','eleven times'],NN=['','one','two','three','four','five','six','seven','eight','nine','ten'];
   L.endCfg.wu.line=n<=1?'Brick voted once. Per my last email, that is one too many.':'Brick voted '+NW[n]+'. Per my last email, that is '+NN[n-1]+' too many and also one too many.'}
  say('GLENN!','RECOUNT-O-MATIC');tqT=Math.max(tqT,2.2);romFlash=1;tone(196,196,.25,'square',.09);tone(262,262,.25,'square',.09,.22);tone(392,392,.5,'square',.1,.44);noise(.6,800,1,.15,'bandpass');shake=Math.max(shake,.12);
  if(BLV.cur===L){const px=P.x-L.ox,pz=P.z-L.oz;burst(L.ox+ROM.x,L.oy+9.5,L.oz+ROM.z,20,EL.adm==='A'?'#ff4a3a':'#4a8aff',4,6,.8,1.1)}
  for(const ch of CH){ch.fx=ch.x;ch.fz=ch.z;const t=EL.adm==='A'?ch.a:ch.b;ch.tx=t[0];ch.tz=t[1];ch.t=0}
  WV.on=true;WV.z=RZ1-.2;WV.hit=false;WV.m.visible=true;for(const s of SLD)if(s.st==='top')s.st='ride';else if(s.st==='gone'){s.st='top';s.z=RZ1+1.2;s.y=RTOP;s.m.visible=true;s.m.position.set(s.x,RTOP,s.z);s.c.z=L.oz+s.z;s.c.y0=L.oy+RTOP;s.c.y1=L.oy+RTOP+1.33}
  for(const e of L.enemies)if(e.kind==='piccolo'&&e.alive&&!e.dormant&&!e.sensor&&e.rise<=0){e.stun=2.3;e.vx=e.vz=0;e.voteT=2.3;burst(L.ox+e.x,L.oy+e.y+1.6,L.oz+e.z,6,'#f4f0e6',2,3,.4,.8)}
  if(BO.ph===3&&BO.st!=='off'&&BO.st!=='dead'){BO.fx=BO.X;BO.tx=BO.X<=A5X+.1&&BO.X>=A5X-.1?A5X-6:BO.X<A5X?A5X+6:A5X-6;BO.mt=0;tone(98,98,1.2,'sawtooth',.06);talk('The Organ voted for itself.','EDRIC SORREL · CLERK','selfvote')}
  if(EL.n===1){breaking('0.47.3: Elections now run every thirty-five seconds.');breaking('0.47.3: Folding chairs may now caucus.');talk('Vote Glenn. Again. And again. I always come back.',GLENN,'vote1');talk("Bro, I voted twice. That's called a coalition, bro.",undefined,'coal');
   setTimeout(()=>{if(BLV.cur===L)banner('THE PICCOLOS VOTE','At every election the piccolos stop to vote. Two seconds. Stomp them while they do. Four stomps in one term and Glenn pays out.')},300)}}
 let romFlash=0;

 /* ======================= every frame ======================= */
 let lastFall=false,coinN=-1,coinTs=[],lastXN=-1,wasFlip=null,romT=0;
 L.tick((dt)=>{const cel=BLV.cel.on,px=P.x-L.ox,py=P.y-L.oy,pz=P.z-L.oz;
  /* lines */
  tqT-=dt;if(tqT<=0&&TQ.length&&!P.busy){const[a,b]=TQ.shift();say(a,b);tqT=2.7+a.length*.05}
  if(cel){/* payday: Glenn's exit line after his canon end line */if(BLV.cel.ph==='pay'&&BLV.cel.t>2.6&&!EL.excl){EL.excl=1;say('EXCELLENT QUESTION. NEXT QUESTION.',GLENN)}if(BLV.cel.ph==='pay'){const d=document.getElementById('blvPay'),t=d&&d.querySelector('.tile');if(t&&!t.querySelector('.hallSub')){const q=document.createElement('p');q.className='hallSub';q.style.cssText='margin:4px 0 0;font-weight:900;letter-spacing:.16em;font-size:.8rem;color:#d8382f;text-align:center';q.textContent='PAID IN CASH. TEMPORARILY.';t.appendChild(q)}}chip.style.display='none';return}
  /* the clock */
  EL.t-=dt;EL.blink=EL.t<3;if(EL.t<=0){EL.t+=ELEC;flip()}
  if(EL.n>=1&&Math.ceil(EL.t)===5&&EL.lastSec!==5&&(EL.n===1||(EL.n-1)%3===0))say('The polls close in thirty-five seconds, Hal. Again.','NIGEL · THE BOOTH');
  const sec=Math.ceil(EL.t);if(sec!==EL.lastSec||EL.blink){EL.lastSec=sec;drawBoard()}drawChip();
  if(EL.blink){const off=EL.adm,on=off==='A'?'B':'A',vis=Math.floor(T*8)%2===0;FL[off].im.visible=vis;if(FL[off].rm)FL[off].rm.visible=vis;FL[on].mG.opacity=.2+.25*(Math.sin(T*16)*.5+.5);if(Math.floor(T*2)!==Math.floor((T-dt)*2))tone(880,880,.06,'square',.04)}
  else{FL.A.im.visible=FL.B.im.visible=true;FL.A.mG.opacity=FL.B.mG.opacity=.2}
  romFlash=Math.max(0,romFlash-dt*1.5);romFace.material.emissiveIntensity=.6+romFlash*2.4+(P.gcol===romTop?Math.sin(T*12)*.4+.4:0);
  /* standing on the Recount-O-Matic: it shouts the one name it knows (mine) */
  if(P.ground&&P.gcol===romTop){romT-=dt;if(romT<=0){romT=2.2;romFlash=1;say('GLENN!','RECOUNT-O-MATIC');tone(392,392,.3,'square',.08)}}else romT=.3;
  /* coalitions caucus: 3 s walk to the other spot; anyone sitting on them goes along */
  for(const ch of CH){if(ch.t<1){ch.t=Math.min(1,ch.t+dt/3);const e=ch.t*ch.t*(3-2*ch.t),nx=lerp(ch.fx,ch.tx,e),nz=lerp(ch.fz,ch.tz,e);ch.c.dx=nx-ch.x;ch.c.dz=nz-ch.z;ch.x=nx;ch.z=nz;ch.c.x=L.ox+nx;ch.c.z=L.oz+nz;ch.m.position.set(nx,Math.abs(Math.sin(ch.t*PI*6))*.12,nz);ch.m.rotation.y=Math.sin(ch.t*PI*6)*.06}
   else{ch.c.dx=ch.c.dz=0}}
  if(!S2.got){S2.x=C2.x;S2.z=C2.z;S2.g.position.x=C2.x;S2.g.position.z=C2.z}
  if(P.ground&&P.gcol&&P.gcol.chair)talk('They cannot hide the chairs, Hal. The chairs are a coalition.','NIGEL · THE BOOTH','chairs');
  if(P.ground&&P.gcol&&P.gcol.flip)talk('Bro, this whole floor is temporary. I respect it.',undefined,'temp');
  /* ballot boxes bounce */
  if(P.vy>15&&!P.ground)for(const b of BB)if(Math.hypot(px-b.x,pz-b.z)<1.4&&py<4){if(!once.has('hall:bounce')){once.add('hall:bounce');breaking('0.47.3: Ballot boxes now bounce. Votes do not.');banner('BALLOT BOXES BOUNCE','Votes do not.')}}
  /* the landslide and its sleds */
  if(WV.on){WV.z-=dt*8;const wy=rampY(WV.z);let k=1;if(WV.z<RZ0){k=Math.max(0,1-(RZ0-WV.z)/8)}WV.m.position.set(51,wy+.55*k,WV.z);WV.m.scale.set(1,Math.max(.05,k),1);slTex.offset.y+=dt*1.6;
   if(L.rng()<dt*14&&k>.2)burst(L.ox+51+L.r(-6,6),L.oy+wy+1,L.oz+WV.z,3,'#5a4630',3,3,.5,1);
   if(k<=0){WV.on=false;WV.m.visible=false}
   const onSled=P.gcol&&P.gcol.sled&&P.ground;
   if(!WV.hit&&k>.5&&Math.abs(px-51)<7&&Math.abs(pz-WV.z)<1.8&&py<wy+1.25&&py>wy-1.6&&!onSled&&!BLV.cur.falling){
    const safe=SH.some(b=>inOffice(b.s)&&Math.abs(px-b.x)<b.w/2+.35&&pz<b.z+.2&&pz>b.z-b.d/2-3.2&&py<b.y+b.h);
    if(!safe){WV.hit=true;P.vz=-11;P.vx*=.3;P.vy=7;P.ground=false;P.slv={x:0,z:-7.5};shake=.3;noise(.7,500,1,.25,'lowpass',120);burst(P.x,P.y+.8,P.z,24,'#5a4630',5,5,.6,1.1);
     if(!once.has('hall:wv')){once.add('hall:wv');banner('LANDSLIDE','Glenn wins by a landslide. Again. Get behind the box in office, or jump it.')}}}}
  for(const s of SLD){const c=s.c,ox=s.x,oz=s.z,oy=s.y;
   if(s.st==='ride'){s.z=WV.on?WV.z+1.1:s.z-dt*8;s.y=rampY(s.z)+(WV.on?.55:0);
    if(s.z<=RZ0+.4){/* the lip: it flies, and so does whoever is on it */const on=P.ground&&P.gcol===c;s.st='fly';s.vy=9;s.vz=-6;c.y0=-10000;c.y1=-9999;
     if(on){P.vy=24;P.vz=-7.5;P.vx=0;P.ground=false;P.dj=false;P.slv={x:0,z:-9};/* air control eats vz at this speed; slv carries him off the lip */SFX.dj();tone(300,1200,.35,'triangle',.1);burst(P.x,P.y,P.z,20,'#f4f0e6',5,5,.6,1);if(!once.has('hall:sled')){once.add('hall:sled');banner('BALLOT BOX SLED','It rides the landslide. So do you.')}}
     for(const e of SPS)if(e.sled===s&&e.alive){e.aggro=9;e.sled=null}}}
   else if(s.st==='fly'){s.vy-=24*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.m.rotation.x+=dt*5;if(s.y<-2){s.st='gone';s.m.visible=false;s.m.rotation.x=0}}
   if(s.st==='ride'||s.st==='top'){c.dx=0;c.dz=(s.z-oz);c.dy=(s.y-oy);c.z=L.oz+s.z;c.y0=L.oy+s.y;c.y1=L.oy+s.y+1.33}else{c.dx=c.dz=c.dy=0}
   s.m.position.set(s.x,s.y,s.z)}
  for(const e of SPS)if(e.sled&&e.alive&&!e.dormant){const s=e.sled;if(s.st==='top'||s.st==='ride'){e.x=s.x;e.z=s.z;e.hx=s.x;e.hz=s.z}}
  /* the piccolo challenge: four stomps while they vote, in one administration (Glenn's prize, s4) */
  if(S4.got)EL.s4got=1;
  /* stickers: all five, and Glenn says so */
  const xn=L.specials.filter(s=>s.got).length;if(lastXN>=0&&xn>lastXN){say("I've got a guy. The guy is me.");if(xn===5)talk('Your mayor is here. Temporarily.',GLENN,'all5')}lastXN=xn;
  /* a sheckel streak */
  const cn=L.coins.filter(c=>c.got).length;if(coinN>=0&&cn>coinN){for(let i=coinN;i<cn;i++)coinTs.push(T);coinTs=coinTs.filter(t=>T-t<5);if(coinTs.length>=6&&!EL.allgas){EL.allgas=1;talk('All gas, bro.')}}coinN=cn;
  /* a fall: the booth has its pair, then Brick */
  const f=!!BLV.cur.falling;if(f&&!lastFall&&!EL.flushed){EL.flushed=1;setTimeout(()=>{if(BLV.cur===L)talk('Bro, who flushed. BRO. WHO FLUSHED.')},4800)}lastFall=f;
  /* the collapse boxes */
  if(boxIM.visible){DB.forEach((b,i)=>{if(b.y>b.s/2||b.vy>0){b.vy-=20*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.r+=b.vr*dt;if(b.y<b.s/2){b.y=b.s/2;b.vy=Math.abs(b.vy)>3?-b.vy*.3:0;b.vx*=.4;b.vz*=.4;b.vr*=.3}}
    _p.set(b.x,b.y,b.z);_q.setFromEuler(new THREE.Euler(b.r*.3,b.r,b.r*.2));_s.setScalar(b.s);_m.compose(_p,_q,_s);boxIM.setMatrixAt(i,_m)});boxIM.instanceMatrix.needsUpdate=true;_q.identity()}
  /* the fork sensor never shows */
  sensor.g.visible=false});
 /* piccolo stomps while they vote count toward Glenn's prize */
 let stompSeen=0;
 for(const e of L.enemies)if(e.kind==='piccolo'&&!e.sensor){const od=e.spec.o.onDie;e.onDie=(q,LL)=>{if(RK.stomped>stompSeen){EL.stomps++;if(EL.stomps>=4&&!EL.s4&&!S4.got){EL.s4=1;S4.y=1.5;S4.g.visible=true;romFlash=1;
     burst(L.ox+20,L.oy+1.5,L.oz+28.2,30,'#ffd23d',5,6,.8,1.1);banner("GLENN'S PRIZE",'Four votes in one term. A sticker pops out of the Recount-O-Matic.');talk('So decreed. Temporarily.',GLENN)}}
   stompSeen=RK.stomped;if(od)od(q,LL)}}
 L.tick(()=>{stompSeen=Math.max(stompSeen,RK.stomped);if(!S5.got&&BO.st!=='dead'){S5.x=BO.X;S5.g.position.x=BO.X}});

 /* ======================= each visit starts over ======================= */
 L.onReset(()=>{EL.t=ELEC;EL.adm='A';EL.n=0;EL.stomps=0;EL.s4=0;EL.blink=false;EL.lastSec=-1;EL.excl=0;EL.allgas=0;EL.flushed=0;lastFall=false;coinN=-1;lastXN=-1;coinTs=[];TQ.length=0;tqT=3.8;
  apply();drawBoard();
  for(const ch of CH){ch.x=ch.a[0];ch.z=ch.a[1];ch.t=1;ch.c.x=L.ox+ch.x;ch.c.z=L.oz+ch.z;ch.c.dx=ch.c.dz=0;ch.m.position.set(ch.x,0,ch.z)}
  WV.on=false;WV.m.visible=false;for(const s of SLD){s.st='top';s.z=RZ1+1.2;s.y=RTOP;s.m.visible=true;s.m.rotation.x=0;s.m.position.set(s.x,RTOP,s.z);s.c.z=L.oz+s.z;s.c.y0=L.oy+RTOP;s.c.y1=L.oy+RTOP+1.33;s.c.dx=s.c.dz=s.c.dy=0}
  for(const e of SPS){e.sled=SLD[SPS.indexOf(e)];e.aggro=.01}
  bossReset();
  if(!S4.got){S4.y=-60;S4.g.visible=false}
  if(!S2.got){S2.x=C2.x;S2.z=C2.z;S2.g.position.set(C2.x,S2.y,C2.z)}
  if(!S5.got){S5.y=10.9;S5.x=A5X;S5.g.position.x=A5X}
  L.endCfg.wu.line='Brick voted once. Per my last email, that is one too many.'});
 L.onEnter(()=>{if(!L.J.done){talk("Drain Daddies. We go deep. It's on the van, bro.",undefined);talk('Recount in progress. Please stand behind the line. The line is also being recounted.',GLENN)}});

 /* ======================= payday ======================= */
 L.dbg={EL,BO,FL,SLD,WV,CH,SH,S:[S1,S2,S3,S4,S5],J:[J1,J2,J3],flip,sensor,MO,ORG,BB,romTop,rampY,OZ,A5X,Z0,A4Z,OFZ,RZ0,RZ1,TQ};/* test hooks */
 L.end({pay:450,place:'City Hall',line:'Approved. Pending me.',scene:3,seshMax:20,
  wu:{subject:'The basement. All of it. Especially the Organ.',line:'Brick voted once. Per my last email, that is one too many.'}});
});
'''
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
M='/* ---------- BLV levels end ---------- */'
assert s.count(M)==1,'levels-end marker must occur exactly once'
assert "BLV.def('hall'" not in s,'hall level already present'
s=s.replace(M,CODE.rstrip('\n')+'\n'+M)
open(dst,'w',encoding='utf-8').write(s)
print('hall level inserted:',len(CODE),'chars')
