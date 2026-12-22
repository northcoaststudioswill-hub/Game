/* 36.6 (main): the mainland's businesses and waterfront, dressed. Built last, just before the static merge (every collider, puddle and
   tree the town lays out by looking at the others is already down, so nothing seeded or searched for moves). Each place is one or two
   vertex-coloured meshes plus one picture atlas shared by all of them. Words are canon or already in the game; looks are mine. */
function dressMain(){
 /* one material for everything solid. A vertex colour with 2 added to it is a lit thing (neon, bulbs, tubes): it shines by itself */
 const PM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,envMapIntensity:.75});
 PM.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>','bool lit36=vColor.r>1.5;diffuseColor.rgb*=lit36?vec3(0.):vColor.rgb;').replace('#include <emissivemap_fragment>','if(lit36)totalEmissiveRadiance+=(vColor.rgb-2.)*1.25;')};PM.customProgramCacheKey=()=>'m36';
 /* ---- the atlas: 64 px window insides on top, labels under them ---- */
 const LB={},AT=canvasTex(512,512,(c,W,H)=>{c.fillStyle='#fbf8f0';c.fillRect(0,0,W,H);
  const cell=(i,f)=>{c.save();c.translate((i%8)*64,(i>>3)*64);c.beginPath();c.rect(0,0,64,64);c.clip();f();c.restore()},R=(k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
  const dark=()=>R('#1b3a4c',0,0,64,64),cur=(a,b,g)=>{R('#ffd98a',0,0,64,64);for(let x=0;x<64;x+=8)if(x<32-g||x>=32+g){R(a,x,0,8,64);R(b,x+5,0,3,64)}R(b,0,0,64,6)};
  cell(0,()=>{dark();for(let y=0;y<60;y+=6){R('#e8e2d2',0,y,64,4);R('#b8b09c',0,y+4,64,1)}});
  cell(1,()=>{dark();R('#c89a5a',0,44,64,20);R('#e8c888',38,34,12,10);R('#5a3a28',8,28,16,18);for(let y=0;y<26;y+=6){R('#e8e2d2',0,y,64,4);R('#b8b09c',0,y+4,64,1)}});
  cell(2,()=>cur('#b8282f','#7a1420',8));cell(3,()=>cur('#3fb8b0','#1f7a78',10));
  cell(4,()=>{dark();for(let r=0;r<3;r++){R('#8a6a4a',2,18+r*20,60,3);for(let i=0;i<6;i++)R(['#ef4b4b','#ffd23d','#2f6fdb','#3db35a','#ff5fa2'][(i+r*2)%5],4+i*10,6+r*20+(i%2)*3,8,12-(i%2)*3)}});
  cell(5,()=>{dark();R('#c8643c',22,46,20,18);c.fillStyle='#3f9a3a';for(let i=0;i<7;i++){c.beginPath();c.ellipse(32+Math.cos(i*.9)*13,30+Math.sin(i*.9)*11,10,7,i,0,TAU);c.fill()}});
  cell(6,()=>{R('#5a6066',0,0,64,64);for(const x of[18,46]){c.fillStyle='#9aa0a6';c.beginPath();c.arc(x,22,8,0,TAU);c.fill();R('#9aa0a6',x-10,32,20,32)}c.strokeStyle='#cfd4d8';c.lineWidth=1;for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,i*9);c.lineTo(30-i*6,0);c.stroke()}});
  cell(7,()=>{R('#2a1410',0,0,64,64);R('#6a3a20',0,30,64,3);R('#6a3a20',0,58,64,6);for(let i=0;i<9;i++){R(['#3fd0c0','#ff4f8b','#ffd23d','#7ad860'][i%4],3+i*7,14+(i%3)*2,4,16);R(['#7ad860','#ffb238','#ff4f8b'][i%3],3+i*7,42+(i%2)*3,4,16)}});
  cell(8,()=>{R('#dfe8f2',0,0,64,64);for(const x of[16,48]){R('#f8f8fa',x-14,10,28,54);c.fillStyle='#8a98a8';c.beginPath();c.arc(x,38,11,0,TAU);c.fill();c.fillStyle='#3a90e0';c.beginPath();c.arc(x,40,8,0,TAU);c.fill();R('#2f6fdb',x-11,14,22,4)}});
  cell(9,()=>{dark();R('#8a9098',6,22,16,42);for(let i=0;i<3;i++)R('#c8ccd0',8,25+i*12,12,2);R('#d8cdb8',28,44,34,20);R('#fbf8f0',34,38,12,7);R('#22262c',48,30,11,14)});
  cell(10,()=>{R('#e8963a',0,0,64,64);for(let x=0;x<64;x+=8)R('#c06a24',x+5,0,3,64)});cell(11,()=>cur('#e8963a','#c06a24',7));
  cell(12,()=>{R('#ffe2a0',0,0,64,64);R('#7a5030',24,48,18,16);R('#fff6d8',26,30,14,14);R('#c06a24',32,44,2,5);for(const x of[0,8,48,56]){R('#e8963a',x,0,8,64);R('#c06a24',x+5,0,3,64)}});
  const slot=(bg,g)=>{R(bg,0,0,64,64);for(let i=0;i<3;i++){R('#fffbe8',5+i*19,14,16,34);c.fillStyle=g[i][1];c.font='900 22px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(g[i][0],13+i*19,32)}R('#d8282f',2,30,60,2)};
  cell(13,()=>slot('#ffd23d',[['7','#d8282f'],['7','#d8282f'],['?','#2f6fdb']]));cell(14,()=>slot('#3fd0c0',[['$','#2c8a43'],['7','#d8282f'],['$','#2c8a43']]));
  cell(15,()=>{c.fillStyle='#fbf8f0';c.fillRect(0,0,64,64);c.fillStyle='#1c2a33';c.beginPath();c.arc(32,32,31,0,TAU);c.fill();c.fillStyle='#fbf8f0';c.beginPath();c.arc(32,32,27,0,TAU);c.fill();c.strokeStyle='#d8282f';c.lineWidth=4;c.beginPath();c.moveTo(32,34);c.lineTo(48,16);c.stroke();c.fillStyle='#1c2a33';c.font='900 14px Nunito,sans-serif';c.textAlign='center';c.fillText('VIBES',32,50)});
  /* labels: [key, x, y, w, h, bg, fg, lines...] */
  const T=(k,x,y,w,h,bg,fg,...L)=>{LB[k]=[x,y,w,h];c.fillStyle=bg;c.fillRect(x,y,w,h);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';L.forEach((t,i)=>{let f=Math.min(30,h/L.length*.8);do{c.font=f+'px "Lilita One",sans-serif';f--}while(c.measureText(t).width>w-14&&f>8);c.fillText(t,x+w/2,y+h*(i+.54)/L.length)})};
  T('pretzel',0,128,256,32,'#2f6fdb','#ffffff','PRETZELS');T('shoes',256,128,256,32,'#2f6fdb','#ffffff','SHOES');T('fount',0,160,256,32,'#2f6fdb','#ffffff','THE FOUNTAIN');
  T('lane4',256,160,256,32,'#ffd23d','#202020','LANE FOUR: OUT OF ORDER');T('compl',0,192,256,32,'#8a2a2a','#ffffff','COMPLAINTS');T('dogs',256,192,256,32,'#ffd23d','#c8282a','ROLLER DOGS');
  T('trivia',0,224,256,32,'#1c2a24','#fbf8f0','TRIVIA NIGHT');T('air',256,224,256,32,'#fbf8f0','#c8282a','AIR IS FREE');T('gng',0,256,256,32,'#ef4b4b','#ffffff','GAS-N-GO');T('ooo',256,256,256,32,'#ffd23d','#202020','OUT OF ORDER');
  T('win',0,288,256,32,'#7a1f2b','#ffd23d','BIG WINNERS');T('minnow',256,288,256,32,'#2f6fdb','#ffffff','MINNOWS');
  T('r41',0,320,256,64,'#fbf8f0','#5d636b','RULE 41: LAWNS','MAY NOT LOOK HAPPY.');T('slush',256,320,256,64,'#fdfdf6','#2a3038','SLUSHIE MACHINE:','WOULD NOT RECOMMEND');
  T('sock',0,384,256,64,'#ef4b4b','#ffffff','SHOES ARE MANDATORY.','SOCKS ARE A MYSTERY.');T('vote',256,384,256,64,'#3a5a98','#ffffff','VOTE GLENN','(AGAIN)');
  T('499',0,448,128,64,'#101418','#ff9a2a','4.99');for(let i=0;i<8;i++)T('n'+(i+1),128+(i%4)*32,448+(i>>2)*32,32,32,'#fbf8f0','#c8282a',String(i+1));
  T('house',256,448,256,64,'#7a1f2b','#ffd23d','THE HOUSE','ALWAYS WINS.')});
 const AM=new THREE.MeshStandardMaterial({map:AT,roughness:.55,envMapIntensity:.6});
 /* ---- the kit: everything lands in the current place's buckets: a casts a shadow, b does not, g glows, t is the atlas ---- */
 let K=null,F=new THREE.Matrix4(),FG=null;const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E3=new THREE.Euler(),PV=new THREE.Vector3(),SV=new THREE.Vector3(),CC=new THREE.Color();
 const put=(bk,g,c,x,y,z,rx=0,ry=0,rz=0,s)=>{if(g.index){const q=g.toNonIndexed();g.dispose();g=q}M4.compose(PV.set(x,y,z),Q.setFromEuler(E3.set(rx,ry,rz,'YXZ')),s?SV.set(...s):SV.set(1,1,1));g.applyMatrix4(M4);g.applyMatrix4(F);
  if(bk!=='t'){g.deleteAttribute('uv');CC.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3),q=bk==='g'?2:0;for(let i=0;i<n;i++){a[i*3]=CC.r+q;a[i*3+1]=CC.g+q;a[i*3+2]=CC.b+q}g.setAttribute('color',new THREE.BufferAttribute(a,3));if(q)bk='b'}K[bk].push(g)};
 const B=(x,y,z,w,h,d,c,o={})=>put(o.k||'a',o.r?RBOX(w,h,d,Math.min(o.r,w/2-.01,h/2-.01,d/2-.01)):new THREE.BoxGeometry(w,h,d),c,x,y+h/2,z,o.rx,o.ry,o.rz),b=(x,y,z,w,h,d,c,o={})=>B(x,y,z,w,h,d,c,{k:'b',...o});
 const C=(x,y,z,r0,r1,h,c,o={})=>put(o.k||'a',new THREE.CylinderGeometry(r1,r0,h,LQ(o.s||12),1,!!o.open),c,x,y+h/2,z,o.rx,o.ry,o.rz);
 const S=(x,y,z,r,c,o={})=>put(o.k||'b',new THREE.SphereGeometry(r,LQ(o.s||10),LQ(o.t||8)),c,x,y,z,o.rx,o.ry,o.rz,o.sc);
 const TO=(x,y,z,R,r,c,o={})=>put(o.k||'b',new THREE.TorusGeometry(R,r,5,LQ(o.s||14),o.arc||TAU),c,x,y,z,o.rx,o.ry,o.rz,o.sc);
 const D=(k,x,y,z,w,h,ry=0,rx=0)=>{const q=typeof k==='number'?[(k%8)*64+1,(k>>3)*64+1,62,62]:LB[k],g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(q[0]+u.getX(i)*q[2])/512,1-(q[1]+(1-u.getY(i))*q[3])/512);put('t',g,0,x,y,z,rx,ry,0)};
 const on=g=>{g.updateWorldMatrix(true,false);F.copy(g.matrixWorld);FG=g},at=(x,y,z,ry=0)=>{F.makeRotationY(ry).setPosition(x,y,z);FG={position:{x,y,z},rotation:{y:ry}}};
 const gy=(x,z)=>{const[a,,c]=toWorld(FG,x,0,z);return terrainH(a,c)-FG.position.y};
 const col=(x,z,w,d,y0,y1)=>{const[a,,c]=toWorld(FG,x,0,z);const q=colBox(a,c,w/2,d/2,FG.position.y+y0,FG.position.y+y1,FG.rotation.y);COLS[COLS.length-1].m36=1;return q};
 /* the far-away test measures from a mesh's own spot, so each one stands at its own middle */
 const seat=o=>{const m=o.geometry;m.computeBoundingSphere();const c=m.boundingSphere.center.clone();m.translate(-c.x,-c.y,-c.z);m.computeBoundingSphere();o.position.copy(c)};
 const flush=k0=>{for(const k in k0){if(!k0[k].length)continue;const m=mergeGeometries(k0[k],false);k0[k].forEach(q=>q.dispose());if(!m)continue;
   if(k==='t')m.setAttribute('m36',new THREE.BufferAttribute(new Uint8Array(m.attributes.position.count),1)); /* keeps the bake from joining two places' pictures, so they come and go with their own building */
   const o=new THREE.Mesh(m,k==='t'?AM:PM);seat(o);o.castShadow=k==='a';o.receiveShadow=true;o.userData.m36=1;world.add(o);
   /* n: paint and asphalt. Small things and window pictures stop being drawn well before the walls they hang on do */
   if(k==='b'||k==='t'){const c=(m.boundingSphere.radius+(k==='t'?95:62))**2;Object.defineProperty(o.userData,'_cut2',{get:()=>c,set(){}})}}};
 const place=(f,shared)=>{K=shared||{a:[],b:[],t:[],n:[]};try{f()}catch(e){console.error('36.6 main',e)}if(!shared)flush(K)},MS={a:[],b:[],t:[]};
 const W='#fbf8f0',DK='#2a3038',ST='#9aa3ab',WD='#9a6a3e',CU='#cfc9bc',LEAF='#3f8a3a',LF2='#57a844',GOLD='#e8b63a';
 /* ---- pieces used more than once ---- */
 const awning=(x,y,z,w,c1,c2,o={})=>{const n=o.n||8,d=o.d||1.05,dr=o.dr||.5,L=Math.hypot(d,dr),a=Math.atan2(dr,d),s=w/n;B(x,y-.06,z+.05,w+.1,.14,.12,c1);
  for(let i=0;i<n;i++){if(o.miss&&o.miss.includes(i))continue;const X=x-w/2+(i+.5)*s,c=i%2?c2:c1;B(X,y-dr/2-.025,z+d/2,s,.05,L,c,{rx:a});B(X,y-dr-(i%2?.2:.25),z+d+.01,s,i%2?.2:.25,.04,c,{k:'b'})}};
 const bay=(x,w,y0,y1,z,dp,fr,back,o={})=>{/* a display window: a shallow lit room stuck on the wall. Whatever was on the wall behind it is covered */
  const g0=Math.min(gy(x-w/2,z+dp),gy(x+w/2,z+dp),0)-.1;B(x,g0,z+dp/2,w+.3,y0-g0,dp,o.base||fr);B(x,y1,z+dp/2,w+.3,.22,dp+.12,fr);B(x,y0,z+.32,w,y1-y0,.06,back);B(x,y0,z+dp/2+.1,w,.05,dp-.2,o.floor||'#d8c8a8');
  for(const s of[-1,1])B(x+s*(w/2+.07),y0,z+dp/2,.16,y1-y0,dp,fr);if(o.mul)for(let i=1;i<o.mul;i++)B(x-w/2+i*w/o.mul,y0,z+dp-.05,.07,y1-y0,.07,fr);
  b(x,y1-.07,z+dp-.25,w-.2,.06,.16,'#fff3c8',{k:'g'});B(x,y0-.1,z+dp+.02,w+.4,.12,.2,fr);if(!o.nc)col(x,z+dp/2,w+.3,dp,g0,y1+.2)};
 const bed=(x0,x1,z0,z1,o={})=>{/* a kerbed bed on whatever slope is there, with a clipped hedge or round bushes and flowers */
  let lo=9,hi=-9;for(const x of[x0,(x0+x1)/2,x1])for(const z of[z0,z1]){const q=gy(x,z);lo=Math.min(lo,q);hi=Math.max(hi,q)}const w=x1-x0,d=z1-z0,X=(x0+x1)/2,Z=(z0+z1)/2,t=hi+.2;
  B(X,lo-.15,Z,w,t-lo+.15,d,o.c||CU);b(X,t-.02,Z,w-.24,.05,d-.24,'#5a4430');
  if(o.box)B(X,t,Z,w-.36,o.box,d-.36,o.leaf||LEAF,{r:.06});else for(let i=0,n=Math.max(1,Math.round(w/1.05));i<n;i++){const x=x0+(i+.5)*w/n;S(x,t+.2,Z,Math.min(.42,d*.42),i%2?LEAF:LF2,{k:'a',s:9,t:7});for(const s of[-1,1])S(x+s*.38,t+.12,Z+d*.26,.09,(o.fl||['#ff5fa2','#ffd23d','#ffffff'])[(i+(s>0?1:0))%3],{s:6,t:4})}
  return t};
 const tub=(x,z,y,c,o={})=>{C(x,y,z,.26,.36,.5,c,{s:12});if(o.dead){for(let i=0;i<4;i++)C(x,y+.45,z,.02,.012,.55,'#8a6a42',{s:4,rx:Math.sin(i*1.7)*.5,rz:Math.cos(i*1.7)*.5,k:'b'})}else if(o.cone)C(x,y+.48,z,.4,.03,1.25,LEAF,{s:10});else{S(x,y+.82,z,.44,LEAF,{k:'a'});S(x+.16,y+1.08,z-.05,.27,LF2)}};
 const sides=(W0,D0,H,o={})=>{/* a side wall is where the working parts are: a meter and its conduit, a vent hood, a band at the sign's height */
  for(const s of[-1,1]){const x=s*(W0/2+.02);b(x+s*.04,o.y||3.35,0,.1,.18,D0,o.c||W);b(x+s*.12,.95,-D0/2+.75,.22,.62,.42,ST);b(x+s*.08,1.5,-D0/2+.75,.07,H-1.6,.07,ST);
   B(x+s*.2,2.95,D0/2-.75,.36,.3,.62,'#c8ccd0');b(x+s*.38,2.98,D0/2-.75,.03,.24,.52,DK)}
  for(const s of[-1,1])B(s*(W0/2-.1),.7,D0/2+.05,.3,H-.75,.14,o.t||W);b(0,o.y||3.35,D0/2+.05,W0-.4,.13,.1,o.c||W)};
 const roof=(H,x,z)=>{C(x,H+.3,z,.16,.16,.55,ST,{s:10});C(x,H+.8,z,.3,.12,.2,ST,{s:10});B(x-1.3,H+.3,z,.9,.28,.9,'#c8ccd0',{r:.05});b(x-1.3,H+.58,z,.7,.05,.7,DK)};
 const pretz=(x,y,z,s,c)=>{const p=[[-.28,-.38,.1],[-.02,.02,.1],[.3,.3,.02],[.62,.32,0],[.72,0,0],[.5,-.38,0],[0,-.55,0],[-.5,-.38,0],[-.72,0,0],[-.62,.32,0],[-.3,.3,.02],[.02,.02,-.08],[.28,-.38,.1]].map(q=>new THREE.Vector3(...q));
  put('a',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),LQ(26),.12,5),c,x,y,z,0,0,0,[s,s,s]);for(let i=0;i<8;i+=2){const q=p[2+i];b(x+q.x*s,y+q.y*s-.03,z+(q.z+.11)*s,.07*s,.07*s,.05*s,W,{rz:i})}};
 const shoe=(x,y,z,s,c,ry=0)=>{B(x,y,z,.62*s,.09*s,.24*s,W,{ry});B(x-.1*s*Math.cos(ry),y+.09*s,z+.1*s*Math.sin(ry),.36*s,.26*s,.21*s,c,{ry});B(x+.17*s*Math.cos(ry),y+.09*s,z-.17*s*Math.sin(ry),.24*s,.13*s,.21*s,c,{ry})};
 const pin=(x,y,z,s,k)=>{put(k||'b',new THREE.LatheGeometry([[0,0],[.13,0],[.21,.22],[.19,.42],[.09,.66],[.08,.74],[.13,.9],[.1,1.03],[0,1.08]].map(p=>new THREE.Vector2(...p)),8),W,x,y,z,0,0,0,[s,s,s]);C(x,y+.66*s,z,.095*s,.09*s,.07*s,'#ef4b4b',{s:10,k:'b'})};
 /* window insides: what each building's own windows show in the day (the evening glow still lights over them) */
 const wins=(g,kinds,skip)=>{let i=0;for(const w of WINREC)if(w.g===g){i++;if(skip&&skip(w))continue;D(kinds[(i*5+(w.rot>0?2:0))%kinds.length],w.x+Math.sin(w.rot)*.104,w.y,w.z+Math.cos(w.rot)*.104,1.4,1.25,w.rot)}};

 /* ======== MAIN STREET, west side ======== */
 place(()=>{
  /* Tony's stays shut (canon: "Tony's, closed", boarded). What a shut diner looks like: an awning missing strips, papers on the step, a dead tub */
  {const B0=TONY,g=B0.g;on(g);const z=3.75,H=B0.H,f=gy(0,z+1.2)+.14;sides(11,7.5,H,{t:'#ff9ac8',c:'#ff9ac8'});for(const s of[-1,1])awning(s*3.25,3.3,z+.02,4.2,'#e88ab4','#e8dccc',{miss:s<0?[2,3]:[6]});
   for(let i=0;i<4;i++)b(.95+i*.05,f+.05+i*.07,z+.95-(i%2)*.08,.5,.07,.36,i%2?'#e8e0cc':'#d8d0ba',{ry:i*.35});
   tub(-1.75,z+.6,f,'#ff9ac8',{dead:1});tub(5.2,z+.6,f,'#ff9ac8',{dead:1});wins(g,[0,0,1]);roof(H,1.2,-2.4);
   for(const[x,l]of[[-4.9,.9],[2.2,.6],[4.4,1.1]])b(x,f+.005,z+1.5,l,.012,.05,'#8f8a7e',{ry:x});for(let i=0;i<6;i++)C(-5.9+i*2.3,f-.12,z+2.38,.06,.01,.3+.1*(i%2),LF2,{s:5,k:'b',rz:.2*(i%3-1)})}
  /* Spin City: open 24 hours, so everything is lit and bubbling */
  {const g=SPIN.g;on(g);const z=3.5,H=SPIN.H,f=gy(0,z+1.2)+.14;sides(10,7,H,{t:'#2f6fdb',c:'#2f6fdb'});for(const s of[-1,1])awning(s*2.98,3.3,z+.02,3.75,'#2f6fdb','#ffffff');wins(g,[8,8,4]);roof(H,1.2,-2.2);
   for(let i=0;i<9;i++){const s=i%2?1:-1,x=s*(3.75+(i*37%9)*.11);S(x,3.95+i*.2,z+.1,.1+(i%3)*.05,['#bfeaff','#ffffff','#8fd0ff'][i%3],{s:9,t:6,sc:[1,1,.4]})}
   for(let i=0;i<3;i++){B(-5.36,1.05,-1.6+i*1.1,.36,.42,.5,'#c8ccd0',{r:.05});b(-5.56,1.09,-1.6+i*1.1,.05,.34,.42,DK)}
   /* a lost basket on the bench end: the sock older than Dot */
   B(4.2,f+.5,z+1.3,.62,.34,.42,W,{r:.05});for(let i=0;i<3;i++)S(4.05+i*.15,f+.88,z+1.3,.13,['#ef4b4b','#ffd23d','#2f6fdb'][i],{s:7,t:5});b(4.42,f+.62,z+1.54,.1,.26,.04,'#7ad860')}
  /* the H.O.A.: no awning, no colour, and the straightest hedges in town */
  {const g=HOA.g;on(g);const z=3.5,H=HOA.H,f=gy(0,z+1.2)+.14;sides(10,7,H,{t:'#d8dadc',c:ST});wins(g,[9,0,0,9]);roof(H,1.2,-2.2);
   for(const s of[-1,1]){B(s*3.3,f,z+.62,2.9,.26,.62,'#c8ccd0');B(s*3.3,f+.26,z+.62,2.7,.62,.42,LEAF,{r:.04});for(const e of[-1.25,1.25])B(s*3.3+e,f+.26,z+.62,.46,.95,.46,'#357a32',{r:.04})}
   /* the complaints box by the door, and Rule 41 over a sample of approved lawn */
   B(1.62,f,z+.45,.12,1,.12,DK);B(1.62,f+1,z+.45,.62,.5,.36,'#8a2a2a',{r:.05});b(1.62,f+1.36,z+.635,.4,.05,.02,'#141418');D('compl',1.62,f+1.15,z+.637,.56,.14);
   const q=gy(5.75,z+.2);for(const e of[-.62,.62])B(5.75+e,q,z+.2,.07,1.5,.07,DK);B(5.75,q+.82,z+.2,1.5,.62,.06,W);D('r41',5.75,q+1.13,z+.235,1.4,.52);B(5.75,q-.1,z+.95,1.5,.22,.8,'#c8ccd0');b(5.75,q+.1,z+.95,1.34,.09,.64,'#4f9a44')}
 },MS);
 /* ======== MAIN STREET, east side, and the polling place ======== */
 place(()=>{
  /* The Gutter: brick to the waist, neon over the windows, kegs and a trivia board */
  {const g=GUT.g;on(g);const z=3.5,H=GUT.H,f=gy(0,z+1.2)+.14;sides(10,7,H,{t:'#6a3a28',c:'#6a3a28'});wins(g,[7,7,2]);roof(H,1.2,-2.2);
   for(const s of[-1,1]){const x=s*2.98;B(x,2.62,z+.18,3.7,.16,.34,'#6a3a28');for(let i=0;i<8;i++)b(x-1.65+i*.47,2.45,z+.33,.24,.18,.06,'#ff4f8b',{k:'g'});b(x,3.02,z+.1,3.3,.05,.05,'#3fd0c0',{k:'g'});b(x,3.14,z+.1,3.3,.05,.05,'#ff4f8b',{k:'g'});
    /* the glass that fills itself, in neon, either side of the sign */
    const nx=s*4.15;for(const e of[-.2,.2])b(nx+e,4.35,z+.12,.05,.75,.05,'#ffd23d',{k:'g'});b(nx,4.33,z+.12,.45,.05,.05,'#ffd23d',{k:'g'});b(nx+.31,4.55,z+.12,.05,.35,.05,'#ffd23d',{k:'g'});b(nx+.25,4.52,z+.12,.14,.05,.05,'#ffd23d',{k:'g'});b(nx+.25,4.86,z+.12,.14,.05,.05,'#ffd23d',{k:'g'});for(let i=0;i<3;i++)S(nx-.17+i*.17,5.13,z+.12,.12,W,{k:'g',s:8,t:6})}
   const keg=(x,y,w)=>{C(x,y,w,.3,.3,.62,'#c8ccd0',{s:12});for(const h of[.1,.44])C(x,y+h,w,.33,.33,.07,'#9aa3ab',{s:12,k:'b'});C(x,y+.62,w,.2,.2,.04,DK,{s:10,k:'b'})};keg(-4.3,f,z+.62);keg(-3.6,f,z+.62);keg(-3.95,f+.66,z+.62);
   for(const e of[-1,1])B(3.75,f,z+.75+e*.2,.95,1.15,.05,'#5a3a28',{rx:e*-.2});D('trivia',3.75,f+.7,z+1.0,.86,.24,0,-.2);C(1.75,f,z+.5,.16,.16,.8,DK,{s:10});C(1.75,f+.8,z+.5,.2,.2,.05,'#c8ccd0',{s:10,k:'b'})}
  /* High Tide: green awnings, a string of lamps, and the two beanbags from inside dragged out front */
  {const g=TIDE.g;on(g);const z=3.25,H=TIDE.H,f=gy(0,z+1.2)+.14;sides(9,6.5,H,{t:'#3db35a',c:'#3db35a'});wins(g,[5,4,5]);roof(H,1.1,-2);for(const s of[-1,1])awning(s*2.72,3.3,z+.02,3.25,'#2c8a43','#e6f6ea');
   for(let i=0;i<13;i++){const x=-4.2+i*.7;if(Math.abs(x)>1.2)S(x,2.42+.08*Math.cos(i*Math.PI/2),z+1.12,.07,['#ffe28a','#5ad88a','#b46cff'][i%3],{k:'g',s:7,t:5})}
   S(1.85,f+.28,z+.8,.44,'#7a62d8',{k:'a',sc:[1,.68,1]});S(-1.75,f+.28,z+.8,.44,'#3fd0c0',{k:'a',sc:[1,.68,1]})}
  /* the polling place: bunting, a tally of the last one, his poster on every wall that would hold it */
  {const Bp=OUT.poll,g=Bp.g;on(g);const z=4,H=Bp.H;sides(12,8,H,{t:'#c83838',c:'#3a5a98',y:3.42});wins(g,[0,1,9]);roof(H,1.4,-2.8);const T3=['#c83838','#ffffff','#3a5a98'];
   for(let i=0;i<5;i++){const x=-4.8+i*2.4;if(Math.abs(x)<3.3)continue;for(let r=0;r<3;r++)put('a',new THREE.CylinderGeometry(1.1-r*.3,1.1-r*.3,.06+r*.03,LQ(16),1,false,-Math.PI/2,Math.PI),T3[r],x,5.75,z+.1,Math.PI/2,0,0)}
   for(const s of[-1,1])for(const u of[-1.3,1.6])D('vote',s*6.075,2.2,u+.95,.95,.7,s*Math.PI/2);D('vote',-3.75,3.05,z+.12,1.3,.42)}
 },MS);
 /* ======== THE GAS-N-GO AND THE WASH ======== */
 place(()=>{const g=GAS.g;on(g);const z=3.5,H=GAS.H,f=gy(0,z+1.2)+.14;sides(10,7,H,{t:'#ef4b4b',c:'#ef4b4b'});wins(g,[4,0,4]);roof(H,1.2,-2.2);awning(3.1,3.3,z+.02,3.5,'#ef4b4b','#ffffff');awning(-3.1,3.3,z+.02,3.5,'#ef4b4b','#ffffff');
  D('dogs',-4.0,4.35,z+.09,1.5,.42);b(-4,4.1,z+.04,1.62,.5,.06,'#c8282a');D('slush',1.28,2.75,z+.16,.62,.2);
  /* the forecourt: raised islands with yellow posts, the four pumps numbered, a bag over pump two (canon: "Pump two's broken. Pump one's worse.") */
  for(const s of[-1,1]){const x=s*2.2,q=gy(x,11);B(x,q-.2,11,1.7,.34,2.5,CU,{r:.1});for(const e of[-1.05,1.05]){C(x,q+.1,11+e,.09,.09,.85,'#ffd23d',{s:10});b(x,q+.55,11+e,.19,.12,.19,DK)}
   D(s<0?'n1':'n2',x-.36,1.2,11.38,.26,.26);D(s<0?'n3':'n4',x+.36,1.2,10.62,.26,.26,Math.PI);b(x,.55,11.36,.5,.05,.05,DK);B(x+.62,.3,10.9,.12,1.1,.12,DK)}
  D('ooo',2.2,1.62,11.42,.86,.2);C(-3.35,gy(-3.35,11),11,.24,.27,.8,'#2f6fdb',{s:10});C(-3.35,gy(-3.35,11)+.8,11,.29,.24,.12,DK,{s:10,k:'b'});
  /* the canopy: a white band, the name on it, lamps underneath, red socks on the posts */
  for(const e of[6.72,13.08])b(0,5.42,e,12.56,.22,.06,W);for(const e of[-6.28,6.28])b(e,5.42,9.9,.06,.22,6.36,W);D('gng',0,5.6,13.13,3.4,.42);for(const x of[-3,0,3])for(const w of[8.6,11.4])b(x,5.24,w,1.3,.06,.5,'#fff3c8',{k:'g'});
  for(const x of[-5,5])for(const w of[8,11.8])C(x,gy(x,w)-.1,w,.32,.32,1.1,'#ef4b4b',{s:12});
  /* the price board on the corner of the lot, between the two drives */
  {const cs=[[-29.6,-211],[-30.5,-212.5],[-17,-211.5],[-31.5,-214]].find(([x,w])=>roadD(x,w)>RW/2+2&&spotFree(x,w)&&spotFree(x+1.2,w)&&spotFree(x-1.2,w));if(cs){at(cs[0],terrainH(...cs),cs[1]);B(0,-.2,0,2.7,.75,.7,'#b85e48');b(0,.55,0,2.8,.08,.8,CU);B(0,.6,0,2.4,2.2,.34,'#ef4b4b',{r:.08});
   for(const s of[1,-1]){const r=s>0?0:Math.PI;D('gng',0,2.45,s*.18,2.1,.34,r);D('499',0,1.72,s*.18,1.5,.75,r);D('air',0,1.0,s*.18,2.1,.32,r)}col(0,0,2.6,.7,-.2,2.8)}}
  /* the wash: bubbles and a blue wave down both bare walls, striped posts at the mouth */
  {const w=GAS.wash;at(w.x,terrainH(w.x,w.z),w.z,w.ry);for(const s of[-1,1]){const x=s*2.36;b(x,.35,0,.04,.5,6.2,'#2f6fdb');for(let i=0;i<9;i++)S(x,.86,-2.8+i*.7,.36,'#2f6fdb',{s:10,t:5,sc:[.06,.7,1]});for(let i=0;i<11;i++)S(x,1.5+(i*53%17)*.105,-2.75+i*.55,.1+(i*31%5)*.045,i%3?'#bfe4ff':'#7cc0f4',{s:9,t:6,sc:[.12,1,1]});
     for(const e of[-3.22,3.22])for(let k=0;k<7;k++)b(s*2.15,.1+k*.48,e,.42,.24,.03,k%2?DK:'#ffd23d')}}
 },MS);
 flush(MS);
 /* ======== THE LUCKY DOME ======== */
 place(()=>{const g=BAYB.casino;on(g);const z=7.5,H=7.35;
  /* the row of bulbs ran across the sign's own lettering: it goes out to the canopy's edge, and gets its gold rail */
  for(const m of g.children)if(m.isMesh&&Math.abs(m.position.y-6.55)<.01&&Math.abs(m.position.z-7.62)<.01){m.position.z=9.66;m.position.y=7.1;m.position.x*=.85}
  b(0,6.86,9.62,20.06,.1,.08,GOLD);b(0,7.24,9.62,20.06,.1,.08,GOLD);for(const x of[-9,9]){C(x,gy(x,8.4)-.1,8.4,.78,.7,.5,GOLD,{s:16});C(x,.42,8.4,.62,.62,.16,GOLD,{s:16});C(x,6.1,8.4,.5,.8,.8,GOLD,{s:16})}
  /* slot machines in the windows, three a side */
  for(const s of[-1,1]){const x=s*6.35;bay(x,3.9,.75,4.0,z,.95,GOLD,'#5a1420',{base:'#7a1f2b',floor:'#b8282f'});for(let i=-1;i<2;i++){const X=x+i*1.28;B(X,.8,z+.6,1,2.3,.42,'#b8282f',{r:.08});B(X,1.35,z+.76,1.06,.14,.3,GOLD);D(i%2?13:14,X,2.2,z+.815,.8,.8);b(X,3.1,z+.6,.55,.28,.3,i?'#ffd23d':'#3fd0c0',{k:'g'});C(X+.6,1.7,z+.7,.03,.03,.6,'#e8ecef',{s:6,k:'b'});S(X+.6,2.34,z+.7,.09,'#ff4040',{s:8,t:6})}
   D(s<0?'win':'house',x,5.12,z+.16,3.4,s<0?.42:.85);b(x,s<0?4.86:4.64,z+.09,3.6,s<0?.52:.96,.08,GOLD);
   /* card suits over them, brass, and a lamp each side of the door */
   const su=[s*3.75,5.75];C(su[0],su[1]-.0,z+.12,.42,.42,.1,GOLD,{s:20,rx:Math.PI/2,k:'b'});if(s<0){b(su[0],su[1]-.2,z+.24,.34,.34,.05,'#c8282f',{rz:Math.PI/4})}else{for(const e of[-.1,.1])S(su[0]+e,su[1]+.13,z+.22,.14,'#c8282f',{sc:[1,1,.3]});b(su[0],su[1]-.12,z+.2,.26,.26,.07,'#c8282f',{rz:Math.PI/4})}
   B(s*1.5,2.55,z+.14,.2,.5,.2,GOLD);S(s*1.5,3.16,z+.2,.17,'#fff0b8',{k:'g'});B(s*1.2,.15,z+.08,.16,3.5,.18,GOLD);
   for(const x2 of[s*10.45])tub(x2,z+.75,gy(x2,z+.75)-.03,GOLD,{cone:1})}
  B(0,3.55,z+.1,2.56,.2,.24,GOLD);wins(g,[2,2,2,1],w=>w.rot===0&&Math.abs(w.x)>4&&Math.abs(w.x)<9);
  /* the long sides: a gold rail, maroon panels between the windows */
  for(const s of[-1,1]){const x=s*12.03;b(x,3.55,0,.1,.16,14.8,GOLD);b(x,.98,0,.08,.12,14.8,GOLD);for(let i=0;i<4;i++){const w=-4.6+i*2.6;b(x,4.15,w,.08,1.9,1.5,'#7a1f2b');b(x+s*.05,4.78,w-.32,.06,.64,.64,GOLD,{rx:Math.PI/4})}}
  /* the rope line: three brass posts a side, out from the sandbags */
  for(const s of[-1,1]){const X=s*1.75;let p=null;for(let i=0;i<3;i++){const w=z+2.0+i*1.25,q=gy(X,w);C(X,q,w,.2,.2,.05,GOLD,{s:12,k:'b'});C(X,q,w,.035,.035,.95,GOLD,{s:8,k:'b'});S(X,q+.98,w,.07,GOLD,{s:8,t:6});if(p!==null)TO(X,(q+p)/2+1.12,w-.625,.72,.035,'#b8282f',{arc:2.1,rz:-Math.PI/2-1.05,ry:Math.PI/2,s:8});p=q}}
 });
 /* ======== THE FIELD ======== */
 place(()=>{const g=OUT.field;on(g);
  /* the board the score is on was half behind the press box glass. It stands on the roof now, on its own posts */
  for(const m of g.children)if(m.isMesh&&m.geometry.type==='PlaneGeometry'&&Math.abs(m.position.y-5.35)<.01){m.position.set(9.9,6.95,0);m.scale.set(1.25,1.25,1)}
  B(10,6.15,0,.14,1.65,5.2,'#101820');b(9.93,7.72,0,.05,.09,5.2,'#ffd23d',{k:'g'});for(const e of[-2,2])B(10.15,5.8,e,.16,.6,.16,ST);col(10,0,.16,5.2,5.85,7.8);
  /* the stands: timber seats with every third one Minnow blue, rails up the ends, trim and a flag on the press box */
  for(let r=0;r<5;r++){const x=7.42+r*.95,y=.5+r*.55;for(const s of[-1,1]){if(r>2)B(x-.1,y-.06,s*7,.46,.17,5.7,r%2?'#d9a066':'#2f6fdb');else if(s>0)B(x-.1,y-.06,0,.46,.17,19.7,r%2?'#d9a066':'#2f6fdb')}}
  for(const s of[-1,1]){for(let r=0;r<6;r++)C(7.6+r*.95,.5+r*.55,s*9.9,.035,.035,1,'#ffd23d',{s:6,k:'b'});B(9.97,1.5+1.37-.03,s*9.9,Math.hypot(4.75,2.75),.07,.07,'#ffd23d',{rz:Math.atan2(2.75,4.75)})}
  B(11.4,5.85,0,3.3,.14,8.3,W);b(9.86,4.02,0,.12,.1,6.3,W);b(9.86,5.12,0,.12,.1,6.3,W);for(const e of[-3.1,-1,1,3.1])b(9.86,4.1,e,.1,1.02,.1,W);
  /* the turf: end zones with the name on them (canon: "I coached the Mistake Bay Minnows. 0 and 11."), sidelines, hashes, orange posts */
  for(const s of[-1,1]){b(-3,.235,s*17.55,15.7,.012,4.4,'#2f6fdb',{k:'n'});D('minnow',-3,.262,s*17.55,11,2.6,s>0?Math.PI:0,-Math.PI/2);for(const x of[-10.9,4.9])B(x,.24,s*15.2,.2,.55,.2,'#ff7a1a')}
  for(const x of[-10.9,4.9])b(x,.238,0,.14,.014,39.6,W);for(let w=-14;w<=14;w++)if(w%5)for(const x of[-5,-1])b(x,.238,w,.55,.013,.09,W);
  /* the Minnows' side: a bench, a cooler, a bag of balls, a dummy that has taken 11 games of it */
  B(-12.2,gy(-12.2,3)+.38,3,.5,.09,4,WD);for(const e of[-1.6,1.6])B(-12.2,gy(-12.2,3)-.1,3+e,.4,.5,.1,ST);const q=gy(-12.2,-.2);B(-12.2,q-.1,-.2,.75,.55,.6,ST);C(-12.2,q+.45,-.2,.24,.24,.6,'#ff7a1a',{s:12});C(-12.2,q+1.05,-.2,.26,.26,.08,W,{s:12,k:'b'});
  for(let i=0;i<4;i++)S(-12.4+(i%2)*.36,gy(-12.2,6)+.13+(i>2?.2:0),6+(i>>1)*.3,.15,'#8a4a24',{s:8,t:6,sc:[1.5,1,1]});C(-12.2,gy(-12.2,-4)-.05,-4,.42,.42,.12,DK,{s:12});C(-12.2,gy(-12.2,-4),-4,.3,.26,1.45,'#2f6fdb',{s:12});b(-12.2,gy(-12.2,-4)+.7,-4,.64,.14,.64,W)
 });
 /* ======== THE MALL: half open. You can tell which half from the road ======== */
 place(()=>{const g=BAYB.mall;on(g);const z=9.5;
  /* the front had two rows of windows printed through each other; every bay now has one thing in it. West: boards and grey. East: lit */
  for(const m of g.children)if(m.isMesh&&m.geometry.type==='PlaneGeometry'&&Math.abs(m.position.z-9.71)<.01)m.position.z=9.93;
  for(const x of[-14,-10]){b(x,.42,z+.2,3.62,3.56,.42,'#c8a070');for(let i=0;i<3;i++)b(x-.9+i*.9,.42,z+.413,.03,3.56,.01,'#8a6a42');for(const a of[.75,3.2])B(x,a,z+.44,3.8,.24,.07,x<-12?'#a87a48':'#b88a58',{rz:x<-12?.02:-.025})}
  const E=['#2f6fdb','#ffffff'],GR='#8a9298',col1=x=>x<-4?GR:'#2f6fdb';
  for(const x of[-16.7,-12,-8,8,12,16.7]){B(x,-.1,z+.16,.5,8,.36,x<0?'#c8ccd0':W);B(x,7.3,z+.18,.66,.32,.44,col1(x));B(x,-.15,z+.18,.66,.75,.44,col1(x))}
  bay(-6,3.3,.6,3.9,z,.95,GR,'#4a5056',{floor:'#6a7076'});for(let i=-1;i<2;i++){const X=-6+i*.95,c='#a8aeb4';C(X,.65,z+.62,.24,.24,.05,DK,{s:12,k:'b'});C(X,.68,z+.62,.05,.05,.7,DK,{s:6,k:'b'});C(X,1.3,z+.62,.15,.24,.75,c,{s:12,k:'b'});C(X,2.02,z+.62,.24,.08,.12,c,{s:12,k:'b'});S(X,2.36,z+.62,.2,c,{sc:[.85,1.1,.95]});for(const s of[-1,1])C(X+s*.28,1.38,z+.62,.05,.06,.68,c,{s:7,k:'b',rz:s*(i?.12:.5)})}
  const T3=[[6,'pretzel'],[10,'shoes'],[14,'fount']];
  for(const[x,k]of T3){bay(x,3.3,.6,3.55,z,.95,W,k==='shoes'?'#ffe0ec':k==='fount'?'#bfe6f4':'#ffe9b8',{base:'#2f6fdb'});awning(x,4.78,z+.3,3.6,...E,{d:.95,dr:.5});D(k,x,3.68,z+1.02,2.6,.32)}
  B(6,.65,z+.62,3,.7,.5,'#c8783a');pretz(6,2.25,z+.55,.95,'#b8682a');for(let i=0;i<4;i++)TO(4.75+i*.32+(i>1?1.6:0),1.42,z+.62,.13,.05,'#a85a22',{rx:-Math.PI/2,s:9});
  for(let r=0;r<3;r++){b(10,1.22+r*.78,z+.55,3.2,.06,.42,'#ff9ac8');for(let i=0;i<4;i++)shoe(8.8+i*.8,(r?.5:.05)+.78*r+(r?0:.6),z+.6,.82,['#ef4b4b','#2f6fdb','#3db35a','#ffd23d','#7a62d8'][(i+r*2)%5],r===1?Math.PI:0)}
  C(14,.62,z+.62,1.15,1.2,.45,'#c8ccd4',{s:20});C(14,1.05,z+.62,1.05,1.05,.04,'#4aa8e8',{s:20,k:'b'});C(14,1,z+.62,.15,.12,1.1,'#c8ccd4',{s:10});C(14,2.05,z+.62,.2,.5,.14,'#c8ccd4',{s:14});S(14,2.42,z+.62,.26,'#6ac0f4');for(let i=0;i<6;i++){const a=i/6*TAU;TO(14+Math.cos(a)*.34,2.1,z+.62+Math.sin(a)*.2,.28,.025,'#dff4ff',{arc:Math.PI,ry:-a,s:7})}
  /* over each open bay, what it sells; over the shut ones, the plates the signs came off */
  for(const x of[-14,-10,-6,6,10,14]){const Y=6.35;C(x,Y-.05,z+.1,.95,.95,.14,x<0?'#b0b6ba':'#ffd23d',{s:24,rx:Math.PI/2});C(x,Y-.03,z+.16,.8,.8,.1,x<0?'#c4c9cc':W,{s:24,rx:Math.PI/2,k:'b'})}
  pretz(6,6.4,z+.3,.8,'#b8682a');shoe(10.05,6.15,z+.34,1.55,'#ff5fa2');S(14,6.2,z+.28,.36,'#3a9ae8',{sc:[1,1,.45]});C(14,6.35,z+.28,.32,.01,.62,'#3a9ae8',{s:14,k:'b'});
  for(const x of[-4,-1.3,1.3,4])b(x,4.33,11,1.3,.06,.5,'#fff3c8',{k:'g'});for(const s of[-1,1]){tub(s*4.0,z+.75,gy(s*4,z+.75)-.03,'#2f6fdb');B(s*5.6,gy(s*5.6,12.5)-.1,12.5,.5,.9,.5,'#2f6fdb',{r:.06})}
  wins(g,[6,4,0,4,5,1],w=>w.rot===0&&Math.abs(w.x)>3);for(const s of[-1,1]){const x=s*17.03;b(x,4.35,0,.1,.3,18.8,col1(s*9));b(x,4.75,0,.08,.12,18.8,col1(s*9));for(const w of[-9.2,-3.1,3.1,9.2])B(x+s*.06,-.2,w,.26,8,.5,s<0?'#c8ccd0':W);B(x+s*.3,5.4,0,.6,1,1.8,'#c8ccd0',{r:.06});b(x+s*.62,5.5,0,.03,.8,1.6,DK)}
 });
 /* ======== GUTTER LANES: four lanes in the window, one of them roped off ======== */
 place(()=>{const g=BAYB.lanes;on(g);const z=7;
  b(0,4.35,z+.07,19.9,.34,.1,'#ef4b4b');b(0,3.95,z+.07,19.9,.2,.1,'#2f3a8a');for(const s of[-1,1]){b(s*10.07,4.35,0,.1,.34,14,'#ef4b4b');b(s*10.07,3.95,0,.1,.2,14,'#2f3a8a');for(const e of[-1,1])B(s*9.9,-.1,e*6.9,.36,6.3,.36,'#ef4b4b')}
  bay(-5.95,6.4,.7,3.5,z,1.05,'#ef4b4b','#2f3a8a',{floor:'#e8c088'});for(let i=0;i<4;i++){const X=-8.35+i*1.6;for(const e of[-.72,.72])b(X+e,.75,z+.68,.14,.05,.72,'#4a4a50');b(X,.755,z+.5,1.2,.01,.03,'#8a5a32');b(X,2.55,z+.4,1.3,.5,.04,['#ff5fa2','#ffd23d','#3fd0c0','#5a6066'][i]);for(let r=0;r<3;r++)for(let k=0;k<=r;k++)pin(X-r*.21+k*.42,.76,z+.9-r*.19,.92)}
  D('lane4',-3.55,1.45,z+1.03,1.5,.26);for(const a of[.45,-.45])b(-3.55,1.42,z+1.0,1.62,.09,.02,'#ffd23d',{rz:a});
  bay(5.75,5.7,.7,3.5,z,1.05,'#ef4b4b','#ffe0ec',{floor:'#e8c088'});for(let r=0;r<2;r++){b(4.35,1.35+r*.72,z+.62,2.5,.07,.5,'#c8ccd4');for(let i=0;i<4;i++)S(3.42+i*.62,1.65+r*.72,z+.62,.26,['#2f3a8a','#ef4b4b','#3db35a','#3a3a40','#ff5fa2','#13a3ad'][(i+r*3)%6],{s:12,t:9})}
  for(let i=0;i<4;i++)S(3.42+i*.62,1.02,z+.62,.26,['#ffd23d','#7a62d8','#2f3a8a','#ef4b4b'][i],{s:12,t:9});for(let r=0;r<3;r++){b(7.2,.98+r*.72,z+.6,2.1,.06,.45,'#c8ccd4');for(let i=0;i<3;i++)shoe(6.55+i*.68,1.04+r*.72,z+.64,.8,(i+r)%2?'#ef4b4b':'#2f6fdb')}
  D('sock',5.75,4.12+.95,z+.1,3.0,.75);b(5.75,4.62,z+.04,3.16,.9,.05,'#2f3a8a');pin(-7.4,4.85,z+.2,1.1,'a');pin(-4.6,4.85,z+.2,1.1,'a');S(-6,5.32,z+.18,.5,'#2f3a8a',{s:16,t:10,sc:[1,1,.55],k:'a'});for(const[e,f]of[[-.14,.12],[.1,.18],[0,-.06]])S(-6+e,5.36+f,z+.44,.055,'#0c0c10',{s:6,t:5});
  for(const s of[-1,1])pin(s*1.95,gy(s*1.95,z+1.3)-.03,z+1.3,1.15,'a');
  wins(g,[1,4,0],w=>w.rot===0&&Math.abs(w.x)>2.6);
 });
 /* ======== THE COURT ======== */
 place(()=>{const g=OUT.court;on(g);const y=.122;
  for(const s of[-1,1]){b(0,y,s*10.2,4.9,.012,5.6,'#13a3ad',{k:'n'});b(0,y,s*7.4,5,.022,.12,W);for(const x of[-2.45,2.45])b(x,y,s*10.2,.12,.022,5.6,W);b(0,y,s*12.92,14.7,.022,.12,W);b(s*7.35,y,0,.12,.022,25.9,W);
   TO(0,y+.012,s*9,5.6,.05,W,{rx:-Math.PI/2,rz:s>0?0:Math.PI,arc:Math.PI,s:26,sc:[1,1,.3]});for(const x of[-5.6,5.6])b(x,y,s*10.96,.1,.022,3.92,W);
   /* the hoops: an arm to the pole, a square to aim at, a net, a pad so nobody meets the pole twice */
   const pz=s*12.6;B(0,3.42,pz-s*.18,.16,.3,.4,DK);B(0,-.1,pz,.46,1.9,.46,'#2f6fdb',{r:.08});for(const[a,c,w,h]of[[0,3.52,.72,.05],[0,4.0,.72,.05],[-.36,3.52,.05,.53],[.36,3.52,.05,.53]])b(a,c,pz-s*.43,w,h,.02,'#e85820');b(0,3.2,pz-s*.43,1.94,.06,.02,'#e85820');b(0,4.3,pz-s*.43,1.94,.06,.02,'#e85820');
   put('b',new THREE.CylinderGeometry(.29,.17,.42,10,3,true),'#f4f4f0',0,3.13,pz-s*.75);put('b',new THREE.CylinderGeometry(.27,.15,.42,10,3,true).scale(-1,1,1),'#d0d0cc',0,3.13,pz-s*.75);B(0,3.32,pz-s*.44,.14,.06,.1,'#e85820')}
  TO(0,y+.012,0,1.8,.05,W,{rx:-Math.PI/2,s:28,sc:[1,1,.3]});put('n',new THREE.CircleGeometry(1.72,LQ(28)),'#13a3ad',0,y+.01,0,-Math.PI/2);b(0,y+.004,0,14.7,.022,.12,W);
  /* somebody left in the middle of a game */
  S(6.3,.31,2.6,.19,'#e8701a',{k:'a',s:14,t:10});C(-8.6,.45,1.7,.09,.09,.3,'#3fa7ff',{s:8});C(-8.6,.75,1.7,.05,.05,.08,W,{s:8,k:'b'});B(-8.6,.45,-1.4,.62,.07,.36,W,{ry:.4});B(-8.6,.45,-.6,.34,.3,.5,'#ef4b4b',{r:.08})
 });
 /* ======== MISTAKE MOTEL, the street side only ======== */
 place(()=>{on(MOTEL.g);const Y=MOTEL.y,z=-263.86;let i=0;
  for(let x=192;x<=237;x+=4.5){if(Math.abs(x-215)<3)continue;const k=[10,11,10,12,11,10,12,10,11][i++%9];D(k,x,Y+5.2,z-.01,2.16,1.36);b(x,Y+4.42,z+.05,2.5,.1,.24,'#f2efe8');if(i%3!==1){B(x+.45,Y+4.52,z+.16,.95,.5,.44,'#c8ccd0',{r:.05});for(let q=0;q<3;q++)b(x+.45,Y+4.6+q*.13,z+.39,.8,.05,.02,DK)}}
  /* a window beside each room's door, a lamp and a number over it, and a box of flowers under the glass */
  [[193,196.9],[201,204.9],[229,225.1],[236,232.7]].forEach(([d,x],n)=>{B(x,Y+1.12,z,2.5,1.75,.1,'#f2efe8');D([12,10,11,10][n],x,Y+1.995,z+.056,2.26,1.5);b(x,Y+1.25,z+.07,.07,1.5,.05,'#f2efe8');B(x,Y+.78,z+.2,2.3,.34,.36,'#3fb8b0',{r:.04});for(let q=0;q<6;q++){S(x-.95+q*.38,Y+1.18,z+.2,.15,q%2?LEAF:LF2,{s:7,t:5});S(x-.95+q*.38,Y+1.33,z+.26,.07,['#ff5fa2','#ffd23d','#ffffff'][q%3],{s:6,t:4})}
   D('n'+(n+1),d,Y+2.5,z+.012,.34,.34);S(d+(d<x?-1.2:1.2),Y+2.75,z+.12,.14,'#fff0b8',{k:'g',s:8,t:6});B(d,Y+.03,z+.5,1.5,.03,.75,'#7a2e2e')});
  /* the walk along the doors, a red kerb line, stops at the head of each bay and the bay numbers */
  for(const[a,c]of[[190.2,213.4],[216.6,238]]){b((a+c)/2,Y+.03,-263.2,c-a,.02,1.4,'#b8a8a4');b((a+c)/2,Y+.03,-262.45,c-a,.035,.12,'#c8282f')}
  for(let k=0;k<8;k++){const x=195.5+k*5;if(k!==4){B(x,Y+.03,-261.75,1.9,.15,.24,CU);D('n'+(k+1),x,Y+.065,-257.6,.7,.7,0,-Math.PI/2)}}
  for(const[x,w,r]of[[199,-251,.9],[209,-256.6,.6],[222.5,-250,1.1],[230,-256.5,.7]])put('b',new THREE.CircleGeometry(r,10),'#201d22',x,Y+.036,w,-Math.PI/2,0,0,[1.3,1,1]);
  for(const s of[-1,1]){B(215+s*1.62,Y,z+.02,.24,3.75,.3,'#3fb8b0');tub(215+s*2.2,z+.45,Y+.02,'#3fb8b0',{cone:1})}
  b(215,Y+3.84,z+.35,4.2,.14,1,'#3fb8b0')
 });
 /* ======== PUMP HOUSE No. 2 ======== */
 place(()=>{const hx=-230,hz=-282,y=terrainH(hx,hz);at(hx,y,hz);const h=3.5;
  /* the pistons' rods were shorter than their travel and hung in the air at the top of it: they reach the base now */
  for(const p of PARK.pist||[]){const m=p.g.children[2];if(!m||m.geometry.type!=='CylinderGeometry')continue;const L=p.hi-.5-p.c.y0+.15,L0=m.geometry.parameters.height;if(L>L0){m.scale.y=L/L0;m.position.y=-.5-L/2}}
  /* its sign hung half behind the second-floor window: smaller, and down in the gap under it */
  for(const g of world.children)if(g.isGroup&&Math.abs(g.position.x-hx)<.01&&Math.abs(g.position.z-hz-3.54)<.02){const q=new THREE.Box3().setFromObject(g),c=(q.min.y+q.max.y)/2-g.position.y;g.scale.setScalar(.78);g.position.y=y+4.82-c*.78}

  /* brick courses on the bare walls, corner stones, a door nobody has the key to, arched heads over the windows */
  for(let r=0;r<24;r++){const Y=.35+r*.5;if(Math.abs(Y-4)<.3||Math.abs(Y-8)<.3)continue;for(let s=0;s<4;s++)for(let i=0;i<3;i++){const u=-2.6+i*2.1+((r*37+i*19+s*11)%9)*.12;if(Math.abs(u)<1.0&&(r>2))continue;b(s<2?u:(s-2.5)*2*(h+.01),Y,s<2?(s-.5)*2*(h+.01):u,s<2?.72:.05,.2,s<2?.05:.72,(r+i+s)%3?'#b85440':'#8e3a2a')}}
  for(const a of[-1,1])for(const c of[-1,1])for(let r=0;r<12;r++)b(a*(h-.16),r*1.0,c*(h-.16),r%2?.44:.62,.5,r%2?.62:.44,'#cfc4b0');
  for(let s=0;s<4;s++)for(const Y of[2.4,6.4,10.2]){const f=(u,Y2,w,hh,d,c)=>b(s<2?u:(s-2.5)*2*(h+.08),Y2,s<2?(s-.5)*2*(h+.08):u,s<2?w:d,hh,s<2?d:w,c);if(s===3&&Y<3)continue;f(0,Y+.8,1.8,.24,.16,'#cfc4b0');f(0,Y-.95,1.8,.16,.24,'#cfc4b0');f(0,Y-.8,.07,1.6,.1,'#cfc4b0');f(0,Y-.04,1.4,.07,.1,'#cfc4b0')}
  B(h+.08,gy(h+.5,0)-.1,0,.16,3.2,2.3,'#cfc4b0');B(h+.16,gy(h+.5,0),0,.12,2.9,1.8,'#2f6fdb');for(let i=0;i<5;i++)b(h+.23,.4+i*.55,0,.03,.07,1.6,'#1f4a98');S(h+.26,1.4,.65,.09,GOLD);B(h+.7,gy(h+.7,0)-.2,0,1.3,.32,2.6,CU);
  /* the main, along the south wall: flanges, a gauge that reads what it reads in the pipes (canon: VIBES) */
  {const q=gy(0,h+.6),r='#9aa3ab';C(0,q-2.45,h+.62,.3,.3,6.4,r,{s:14,rz:-Math.PI/2});for(const x of[-2.7,-1,1,2.7]){C(x,q+.75-.09+.09-.0,h+.62,.42,.42,.16,'#c8282f',{s:14,rz:Math.PI/2})}for(const x of[-1.9,1.9])B(x,q-.2,h+.62,.3,.75,.5,CU);C(0,q+1,h+.62,.12,.12,.7,r,{s:10});C(0,q+1.85,h+.62,.36,.36,.14,'#c8282f',{s:18,rx:Math.PI/2});D(15,0,q+1.92,h+.70,.62,.62);col(0,h+.62,6.4,.7,q-.2,q+1.1)}
 });
 /* ======== THE THREE BIG LOTS: one surface that follows the ground, instead of flat tiles that stepped over their own lines ======== */
 {const old=[];for(const m of world.children){if(!m.isMesh||m.geometry.type!=='BoxGeometry')continue;const q=m.geometry.parameters;if(q.height===.08&&q.depth===2.82||q.width===5&&q.height===.02&&q.depth===.12)old.push(m)}
  const stops=world.children.filter(m=>m.isMesh&&m.geometry.type==='BoxGeometry'&&m.position.z<-200);
  for(const[cx,z1]of[[-60,-244],[62,-244],[152,-252]])place(()=>{at(0,0,0);const z0=zbv(cx)-RW/2-1.5;
   for(const s of[-1,1]){const ts=old.filter(m=>m.geometry.parameters.depth===2.82&&(m.position.x-cx)*s>0&&Math.abs(m.position.x-cx)<20);if(!ts.length)continue;
    let zb=1e9,full=0;for(const t of ts){zb=Math.min(zb,t.position.z-1.4);full=Math.max(full,t.geometry.parameters.width)}
    const NX=9,NZ=16,xo=2.8+full,X=i=>cx+s*(2.8+full*i/NX),top=[];for(let i=0;i<=NX;i++){let z=z0+5;while(z>z0-8&&roadD(X(i),z)<RW/2+1.62)z-=.1;top.push(z)}
    const at2=(i,j)=>{const x=X(i),z=zb+(top[i]-zb)*j/NZ;return[x,terrainH(x,z)+.07,z]},pos=[],colr=[],c1=new THREE.Color('#3a3c42'),c2=new THREE.Color('#3f4148'),c3=new THREE.Color('#36383e');
    for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const q=[at2(i,j),at2(i+1,j),at2(i+1,j+1),at2(i,j+1)],t=s>0?[0,3,2,0,2,1]:[0,1,2,0,2,3],h=((i*7+j*13)%11),c=h===3?c2:h===8?c3:c1;for(const k of t){pos.push(...q[k]);colr.push(c.r,c.g,c.b)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();g.setAttribute('color',new THREE.Float32BufferAttribute(colr,3));K.n.push(g);
    /* paint that lies on it: bay lines, arrows down the aisle */
    const quad=(p,c,e=.012)=>{const P2=[],n=p.length;for(let k=1;k<n-1;k++)for(const v of[p[0],p[k],p[k+1]])P2.push(v[0],terrainH(v[0],v[1])+.07+e,v[1]);const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));q.computeVertexNormals();if(q.attributes.normal.getY(0)<0)for(let k=0;k<P2.length;k+=9){for(let u=0;u<3;u++){const a=P2[k+3+u];P2[k+3+u]=P2[k+6+u];P2[k+6+u]=a}}q.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));q.computeVertexNormals();CC.set(c);const a=[];for(let k=0;k<P2.length/3;k++)a.push(CC.r,CC.g,CC.b);q.setAttribute('color',new THREE.Float32BufferAttribute(a,3));K.n.push(q)};
    const topAt=x=>{const u=Math.min(NX-.001,Math.max(0,(Math.abs(x-cx)-2.8)/full*NX)),i=Math.floor(u);return top[i]+(top[i+1]-top[i])*(u-i)};
    for(const m of old){const q=m.geometry.parameters;if(q.depth!==.12||(m.position.x-cx)*s<0||Math.abs(m.position.x-cx)>20)continue;const x=m.position.x,z=m.position.z;if(z>topAt(x)-.1||z<zb)continue;for(let k=0;k<4;k++){const a=x-2.4+k*1.2;quad([[a,z-.06],[a+1.2,z-.06],[a+1.2,z+.06],[a,z+.06]],W)}}
    if(full>10)for(const f of[.32,.62]){const x=cx+s*10.6-1.7,z=zb+(topAt(x)-zb)*f,d=s;quad([[x-.12,z-1.1],[x+.12,z-1.1],[x+.12,z+.4],[x-.12,z+.4]],W);quad([[x-.45,z+.4*d-(d<0?.7:0)],[x+.45,z+.4*d-(d<0?.7:0)],[x,z+(d>0?1.2:-1.9)]],W)}
    /* a kerb round the outside, so asphalt meets grass at an edge */
    const line=(xa,za,xb,zb2)=>{const L=Math.hypot(xb-xa,zb2-za),n=Math.max(1,Math.round(L/2.6));for(let k=0;k<n;k++){const u0=k/n,u1=(k+1)/n,ax=xa+(xb-xa)*u0,az=za+(zb2-za)*u0,bx=xa+(xb-xa)*u1,bz=za+(zb2-za)*u1,ya=terrainH(ax,az),yb=terrainH(bx,bz),l=Math.hypot(bx-ax,bz-az);b((ax+bx)/2,(ya+yb)/2-.08,(az+bz)/2,l+.04,.26,.24,CU,{k:'n',ry:-Math.atan2(bz-az,bx-ax),rz:Math.atan2(yb-ya,l)})}};
    const ex=cx+s*(xo+.1);line(ex,zb,ex,topAt(ex));line(cx+s*2.8,zb-.1,ex,zb-.1);for(let i=0;i<NX;i++)line(X(i),top[i]+.08,X(i+1),top[i+1]+.08)}
   /* wheel stops stood at the mouth of each bay, so nothing could pull in: they go to its head, on the ground that is there */
   for(const m of world.children){if(!m.isMesh||Math.abs(m.position.x-cx)>19||m.position.z>z0+1||m.position.z<z1-3)continue;const o=Math.abs(m.position.x-cx);if(!(Math.abs(o-7.1)<.01||Math.abs(o-14.1)<.01))continue;m.geometry.computeBoundingBox();const q=m.geometry.boundingBox;if(Math.abs(q.max.z-.65)>.02||Math.abs(q.max.x-.11)>.02)continue;
    m.position.x=cx+Math.sign(m.position.x-cx)*(o<10?3.5:17.9);m.position.y=terrainH(m.position.x,m.position.z)+.13}
  });for(const m of old)world.remove(m)}
 /* ======== THE BOARDWALK AND THE PIER: boards, not one brown slab ======== */
 {const tx=canvasTex(128,256,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=['#cf935a','#c98a52','#d49a62','#c4854e'][(i*5)%4];c.fillRect(0,i*32,w,32);c.fillStyle='rgba(90,52,24,.16)';for(let k=0;k<4;k++)c.fillRect((i*37+k*41)%128,i*32+5+k*6,38,1);c.fillStyle='#7a4c28';c.fillRect(0,i*32,w,2);c.fillStyle='#8a8a86';for(const x of[7,120])c.fillRect(x,i*32+15,3,3)}});tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  const P2=[],U=[],q=(a,b1,c,d,u0,u1,v0,v1)=>{P2.push(...a,...b1,...c,...a,...c,...d);U.push(u0,v0,u0,v1,u1,v1,u0,v0,u1,v1,u1,v0)},zs=BAY.zs;
  for(let x=-228;x<228;x+=8){let a=x,e=x+8;if(a>=-4.9&&e<=4.9)continue;const za=zs(x)-7,zb=zs(x+8)-7,zl=t=>za+(zb-za)*(t-x)/8,L=Math.hypot(8,zb-za),nx=-(zb-za)/L*2.8,nz=8/L*2.8;if(e>-4.9&&a<0)e=-4.9;if(a<4.9&&e>0)a=4.9;if(e-a<.1)continue;
   const y=1.422,v=t=>t/2.4;q([a-nx,y,zl(a)-nz],[a+nx,y,zl(a)+nz],[e+nx,y,zl(e)+nz],[e-nx,y,zl(e)-nz],v(a),v(e),0,2)}
  const px=40,p0=zs(px)-4.3,p1=p0+32.3,V=[];
  /* boards run across the walk: u is along it, so the picture is turned a quarter by swapping the two */
  for(let i=0;i<U.length;i+=2)V.push(U[i+1]*.5*2,U[i]);q([px-2.2,1.412,p0],[px-2.2,1.412,p1],[px+2.2,1.412,p1],[px+2.2,1.412,p0],0,1,0,32.3/2.4);for(let i=V.length;i<U.length;i+=2)V.push(U[i],U[i+1]);
  const mt=new THREE.MeshStandardMaterial({map:tx,roughness:.75,envMapIntensity:.5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),nq=P2.length/18;
  for(let q0=0;q0<nq;q0+=14){const q1=Math.min(nq,q0+14),g=new THREE.BufferGeometry(),p=P2.slice(q0*18,q1*18);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(V.slice(q0*12,q1*12),2));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));
   const m=new THREE.Mesh(g,mt);seat(m);m.receiveShadow=true;m.userData.m36=1;world.add(m)}
  place(()=>{at(px,1.41,p0);/* the pier: kerb timbers, mooring posts with rope on them, a ring, and what somebody fishes with */
   for(const s of[-1,1]){B(s*2.02,0,16.2,.2,.16,32,'#a8703e');for(const w of[7,16,25]){C(s*1.72,0,w,.15,.17,.62,'#2b3a44',{s:10});C(s*1.72,.6,w,.22,.18,.1,'#2b3a44',{s:10,k:'b'});for(let i=0;i<3;i++)TO(s*1.72,.12+i*.1,w,.19,.05,'#e8d8b0',{rx:Math.PI/2,s:10})}}
   B(-1.95,.0,2.4,.12,1.9,.12,WD);TO(-1.84,1.4,2.4,.32,.09,'#ffffff',{ry:Math.PI/2,s:16});for(let i=0;i<4;i++)TO(-1.84,1.4,2.4,.32,.1,'#ef4b4b',{ry:Math.PI/2,arc:.7,rz:i*Math.PI/2,s:4});
   C(-1.15,0,30.3,.2,.25,.42,'#2f6fdb',{s:12});C(-1.15,.36,30.3,.22,.22,.03,'#4aa8e8',{s:12,k:'b'});B(1.3,0,29.8,.62,.3,.34,'#c8282a',{r:.05});b(1.3,.3,29.8,.3,.06,.05,DK);C(-1.75,-.27,30.9,.03,.015,2.7,'#3a2a1a',{s:6,rx:.7,k:'b'})})}
}
{const _sw36=simplifyWorld;simplifyWorld=function(){try{dressMain()}catch(e){console.error('36.6 main',e)}return _sw36.apply(this,arguments)}}
