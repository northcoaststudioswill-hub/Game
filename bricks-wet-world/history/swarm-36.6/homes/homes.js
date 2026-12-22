/* 36.6 (homes): every cast member's house says who lives there. Until now all 32 were the same box in six colour schemes. The walls,
   trim and door take the owner's own colours, the generic pots, umbrella, awning, bushes or window boxes go where they don't fit, and each house gets one
   or two big details from that person's canon lines. The houses, doors, windows, bills and home spots do not move. Built here, after
   the seed; bakeWorld merges all of it into the town's own vinyl and stucco patches. Which sign or line it comes from: homes/REPORT.md. */
try{
const GD=vinyl('#ffc63a');
const NET=new THREE.MeshStandardMaterial({color:'#ffffff',wireframe:true,roughness:.993});
const HI=['oldhead','tess','todd','countess','reggie','coach','jawson','tony','goose','mort','hustle','grunk','sav','sum','pappy','hank','champ','cal','vern','volt','hex','trish','ted','chyron','page','glenn','perc','jan','guy','merv','piper','creek'];
const F=2.8,PI=Math.PI,MC={},V=(c,o)=>MC[c+(o||'')]||(MC[c+(o||'')]=o==='g'?new THREE.MeshBasicMaterial({color:c}):o==='f'?vinyl(c,{metalness:.3,roughness:.3,envMapIntensity:1.3}):vinyl(c));
const SF=stucco('#ffffff').onBeforeCompile,WC={},WM=c=>{if(!WC[c]){const m=WC[c]=new THREE.MeshStandardMaterial({color:c,roughness:.88,envMapIntensity:.5});m.onBeforeCompile=SF}return WC[c]};
const BX=(w,h,d)=>new THREE.BoxGeometry(w,h,d),CO=(r,h,n=10)=>new THREE.ConeGeometry(r,h,n),CY=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),SP=(r,a=10,b=7)=>new THREE.SphereGeometry(r,a,b),TO=(r,t,a=6,b=18,arc=TAU)=>new THREE.TorusGeometry(r,t,a,b,arc),ICO=(r,d=0)=>new THREE.IcosahedronGeometry(r,d),RB=(w,h,d)=>RBOX(w,h,d,.05);
const EX=(pts,d,b=0)=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1})};
/* the lettering: three small sheets, eight lines each (island, mainland west, mainland east). [text, plate, letters] */
const TXT=[[['THE BENCH RESPECTS ME.','#484058','#fff'],['THE BUDGET','#fbf8f0','#c84828'],['NOBODY GOES UP.','#fbf8f0','#c83030'],['MIND THE ROPE.','#202028','#ffd98a'],['0 AND 11','#16241c','#ffd23d'],['SOY DOGS. FIFTEEN BUCKS.','#f0d848','#282828'],['ON STRIKE','#fbf8f0','#202028'],['DUE BACK AT SIX','#fff3a8','#202028']],
 [['GRUNK BASED.','#707068','#2c2c28'],['SHOWING AT THREE','#22344e','#fff'],['YOU WILL BE INVOICED.','#fbf8f0','#3a3f46'],['BREAKING:','#d02828','#fff'],['SOMETHING IS HAPPENING HERE','#fbf8f0','#1c2a5a'],["DON'T TALK NEAR THE WINDOWS.",'#fff3a8','#202028'],['CERTAINLY!','#f8d838','#4a3070'],['TEMPORARY','#f07a24','#fff']],
 [['NINETEEN FIFTY-TWO','#5a4632','#f0e4c8'],['MIND THE BOULDER.','#3f6a34','#fff'],['SEVEN YEARS UNDEFEATED.','#18181c','#ffd23d'],['AIR IS FREE.','#c83030','#fff'],['ELEVEN VIEWERS. ELEVEN.','#181820','#28e0e0'],['VIP','#18181c','#ffd23d'],['TRUST THE PLAN.','#fbf8f0','#c8501c'],["SOMETHING'S WATCHING.",'#3a5a2a','#fff']]];
const SGN={};TXT.forEach(L=>{const asp=[],m=new THREE.MeshBasicMaterial({map:canvasTex(256,256,c=>{c.textBaseline='middle';c.textAlign='center';L.forEach(([t,bg,fg],i)=>{c.font='25px "Lilita One",sans-serif';const w=c.measureText(t).width+22,k=Math.min(1,254/w);asp.push([w*k/256,w/32]);
  c.fillStyle=bg;c.fillRect(0,i*32,w*k+2,32);c.save();c.translate(w*k/2,i*32+17);c.scale(k,1);c.fillStyle=fg;c.fillText(t,0,0);c.restore()})}),toneMapped:false});
 L.forEach(([t],i)=>SGN[t]={m,i,u:asp[i][0],a:asp[i][1]})});
/* ---- a house to work on: local frame, front +z, wall face at F ---- */
const near=(x,z)=>{let b=-1,bd=8;HOUSES.forEach((h,i)=>{const d=Math.hypot(h.x-x,h.z-z);if(d<bd){bd=d;b=i}});return b};
const K=HOUSES.map((h,i)=>{const g=h.g,b=BLDS.find(b=>b.g===g),W=b.W,H=b.H,ry=g.rotation.y,cs=Math.cos(ry),sn=Math.sin(ry),gy=g.position.y;
 const k={id:HI[i],g,W,H,T:H+.31,P:H+.59,drop:new Set(),old:new Set(g.children),
  w:(x,z)=>[h.x+x*cs+z*sn,h.z-x*sn+z*cs],G:(x,z)=>{const[a,b]=k.w(x,z);return terrainH(a,b)-gy},
  p(geo,mat,x,y,z,rx=0,ry=0,rz=0,s){const m=add(geo.index?geo.toNonIndexed():geo,typeof mat==='string'?V(mat):mat,g,[x,y,z],[rx,ry,rz],s);return m},
  c(x,y,z,w,h2,d,r=0){const[a,b]=k.w(x,z);return colBox(a,b,w/2,d/2,gy+y,gy+y+h2,ry+r)},cc(x,z,r,y0,y1){const[a,b]=k.w(x,z);return colCyl(a,b,r,gy+y0,gy+y1)},
  s(t,x,y,z,w,r=0,o={}){const S=SGN[t],a=w/S.a,p=new THREE.PlaneGeometry(w,a),u=p.attributes.uv;for(let j=0;j<4;j++)u.setXY(j,u.getX(j)*S.u,1-(S.i+1-u.getY(j))/8);
   if(!o.bare)k.p(BX(w+.1,a+.1,.06),o.back||'#2a2a30',x-Math.sin(r)*.035,y,z-Math.cos(r)*.035,0,r,0);const m=k.p(p,S.m,x,y,z,0,r,0);m.castShadow=false;return a},
  stake(t,x,z,w,r=0,h2=1.15,c='#6a5a4a'){const y=k.G(x,z);k.p(BX(.1,h2+.3,.08),c,x-Math.sin(r)*.08,y+h2/2-.1,z-Math.cos(r)*.08,0,r,0);k.s(t,x,y+h2,z,w,r)},
  paint({wall,trim,door,plinth,shut,frame,deck}){for(const o of g.children){if(!o.isMesh){if(frame)o.traverse(m=>{if(m.isMesh&&m.material.color&&m.material.color.getHexString()==='fbf8f0')m.material=V(frame)});continue}
    const q=o.userData.hq;if(!q)continue;if(q==='wall')o.material=WM(wall);else if(q==='plinth')o.material=WM(plinth||shade(wall,.72));else if(q==='trim')o.material=V(trim);else if(q==='par'&&frame)o.material=V(frame);
    else if(q==='door'||q==='mail'||q==='shut')o.material=V(q==='shut'&&shut||door||trim);else if((q==='frame')&&frame)o.material=V(frame);else if(q==='deck'&&(deck||frame))o.material=V(deck||frame)}},
  rm(...a){a.forEach(q=>k.drop.add(q))}};
 /* name the parts building() and house() made, by their size */
 const Z=new THREE.Vector3(),n=(a,b)=>Math.abs(a-b)<.03;for(const o of g.children){if(!o.isMesh)continue;const gm=o.geometry;if(!gm.boundingBox)gm.computeBoundingBox();gm.boundingBox.getSize(Z);const is=(x,y,z)=>n(Z.x,x)&&n(Z.y,y)&&n(Z.z,z);
  o.userData.hq=is(W,H,5.6)?'wall':is(W+.5,.38,6.1)?'trim':n(Z.x,W+.22)&&n(Z.z,5.82)?'plinth':n(Z.y,.34)&&o.position.y>H?'par':is(1.9,3.1,.2)?'door':is(2.3,3.3,.2)?'frame':is(.42,1.4,.08)?'shut':is(1.5,.3,.4)?'box':is(.35,.3,.5)?'mail':is(1.3,.8,1)?'ac':is(W-1.2,.2,1.3)?'deck':is(W-1.2,.06,.06)?'rail':n(Z.y,2)&&o.position.y>H&&!o.position.x?'umb':gm.type==='CylinderGeometry'&&o.material.map?'awn':gm.type==='ConeGeometry'&&o.material.map?'umb':''}
 return k});
/* ---- shared shapes ---- */
/* a gable roof over a house with no bill on top: ridge along the front (or 'z': gable to the road), with steps to stand on */
function gable(k,R,col,wall,z,ov=.45){const L=(z?6.1:k.W+.5)+ov*2,A=(z?k.W+.5:6.1)/2+ov*.6,y=k.H+.24,a=Math.atan2(R,A),S=Math.hypot(A,R)+.12,r=z?PI/2:0,n=5;
 const gg=k.p(EX([[-A+.35,0],[A-.35,0],[0,R-.1]],L-ov*2),WM(wall),z?0:-(L/2-ov),y,z?-(L/2-ov):0,0,z?0:PI/2,0);
 for(const s of[-1,1])k.p(RB(z?S:L,.2,z?L:S),col,z?s*A/2:0,y+R/2+.04,z?0:s*A/2,z?0:s*a,0,z?-s*a:0);
 k.p(BX(z?.3:L+.06,.16,z?L+.06:.3),col,0,y+R+.1,0);
 for(let i=0;i<n;i++){const h=A*(1-(i+.35)/n);k.c(0,y,0,z?h*2:L,R*(i+1)/n+.05,z?L:h*2)}return y+R}
const post=(k,x,z,r,h,m,n=8)=>{const y=k.G(x,z);k.p(CY(r,r,h+.3,n),m,x,y+h/2-.15,z);return y+h};
const cap=(r,l,a=2,b=7)=>new THREE.CapsuleGeometry(r,l,a,b);
/* flat on the lawn: a strip that follows the ground */
const ribbon=(k,pts,w,m)=>{const v=[];for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,d]=pts[i+1],l=Math.hypot(c-a,d-b),px=-(d-b)/l*w/2,pz=(c-a)/l*w/2,q=(x,z)=>[x,k.G(x,z)+.06,z];v.push(...q(a-px,b-pz),...q(a+px,b+pz),...q(c+px,d+pz),...q(a-px,b-pz),...q(c+px,d+pz),...q(c-px,d-pz))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){const p=g.attributes.position;for(let i=0;i<p.count;i+=3){const t=[p.getX(i),p.getY(i),p.getZ(i)];p.setXYZ(i,p.getX(i+1),p.getY(i+1),p.getZ(i+1));p.setXYZ(i+1,...t)}g.computeVertexNormals()}k.p(g,WM(m),0,0,0)};
const by={};K.forEach(k=>by[k.id]=k);
/* ================= the island ================= */
/* Old Timer: "I'm going back to the bench. The bench respects me." A hoop on the roof line, and the bench. */
{const k=by.oldhead;k.paint({wall:'#a89cc0',trim:'#484058',door:'#e07a28',shut:'#484058'});k.rm('pot','umb','awn');
 k.p(RB(2.5,1.7,.14),'#fbf8f0',2.9,k.P+.75,F+.3);for(const[x,y,w,h]of[[0,.8,2.5,.09],[0,-.8,2.5,.09],[-1.2,0,.09,1.7],[1.2,0,.09,1.7],[0,-.02,.95,.07],[0,-.62,.95,.07],[-.44,-.32,.07,.65],[.44,-.32,.07,.65]])k.p(BX(w,h,.05),'#d83a2a',2.9+x,k.P+.75+y,F+.38);
 for(const s of[-.6,.6])k.p(BX(.12,1.1,.12),'#484058',2.9+s,k.P+.1,F+.15);
 k.p(TO(.5,.05,6,18),'#f07a24',2.9,k.P+.12,F+.94,PI/2);k.p(BX(.2,.08,.2),'#f07a24',2.9,k.P+.12,F+.42);k.p(new THREE.CylinderGeometry(.48,.3,.65,10,2,true),NET,2.9,k.P-.2,F+.94);
 const x=-3.9,z=4.3,y=k.G(x,z);for(let i=0;i<3;i++){k.p(BX(2.4,.08,.2),'#c98a52',x,y+.55,z-.22+i*.23);if(i<2)k.p(BX(2.4,.24,.07),'#c98a52',x,y+.88+i*.29,z-.42,-.12)}for(const s of[-.95,.95]){k.p(BX(.12,.75,.62),'#484058',x+s,y+.22,z);k.p(BX(.12,.8,.1),'#484058',x+s,y+.9,z-.46,-.12)}
 k.s('THE BENCH RESPECTS ME.',x,y+1.02,z-.33,2.2,0,{bare:1});k.p(SP(.3,12,9),'#e07a28',x+1.65,y+.28,z+.3);k.p(TO(.302,.014,3,16),'#202028',x+1.65,y+.28,z+.3,.5,.6);k.c(x,y,z,2.4,.62,.7)}
/* Tess, the sideline reporter: her microphone, and "The budget was a jar." */
{const k=by.tess;k.paint({wall:'#4ab4ac',trim:'#c84828',door:'#c84828'});k.rm('pot','awn');
 const x=-2.3,z=1.5;k.p(CY(.62,.72,.3,14),'#202830',x,k.T+.15,z);k.p(CY(.36,.24,2.3,12),'#202830',x,k.T+1.4,z);k.p(CY(.62,.4,.35,14),'#c84828',x,k.T+2.7,z);k.p(SP(.82,14,10),'#b8c0c8',x,k.T+3.4,z);k.p(TO(.83,.07,6,20),'#e8ecf0',x,k.T+3.4,z,PI/2);k.p(RB(.9,.62,.9),'#289890',x,k.T+2.05,z);
 k.cc(x,z,.7,k.T,k.T+4.2);
 const jx=2.75,jz=3.75,y=k.G(jx,jz);k.p(CY(.72,.72,1.5,14),'#d4f0f4',jx,y+.7,jz);k.p(CY(.735,.735,.62,14),GD,jx,y+.34,jz);k.p(CY(.6,.66,.14,14),'#c84828',jx,y+1.5,jz);k.p(SP(.5,10,5),GD,jx,y+1.5,jz,0,0,0,[1,.55,1]);
 for(const[a,b,r]of[[-.95,.35,.3],[.85,.6,1.2],[.2,.95,.1]])k.p(CY(.17,.17,.06,10),GD,jx+a,k.G(jx+a,jz+b)+.05,jz+b,.15*r);k.s('THE BUDGET',jx,y+1.0,jz+.76,1.15,0);k.cc(jx,jz,.72,y,y+1.7)}
/* Officer Todd: "I have to go guard a thing." "Nobody goes up. That is the whole job." */
{const k=by.todd;k.paint({wall:'#7c9a54',trim:'#3a4a2a',door:'#3a4a2a',shut:'#3a4a2a'});k.rm('umb','awn','flw','box','pot');
 const x=3.15,z=3.75,y=k.G(x,z)-.15;for(const[a,b,w,d]of[[-.62,0,.12,1.3],[.62,0,.12,1.3],[0,-.6,1.3,.12]])k.p(BX(w,2.75,d),'#fbf8f0',x+a,y+1.38,z+b);for(let i=0;i<4;i++)for(const s of[-1,1])k.p(BX(.14,.34,1.32),'#c83030',x+s*.62,y+.42+i*.68,z);
 k.p(BX(1.12,2.6,.05),'#1c241c',x,y+1.3,z-.5);k.p(BX(1.5,.12,1.5),'#3a4a2a',x,y+2.8,z);k.p(CO(1.12,.75,4),'#3a4a2a',x,y+3.22,z,0,PI/4);k.p(SP(.13,8,6),V('#ff5a3a','g'),x,y+3.68,z);k.p(BX(1.3,.1,.5),'#3a4a2a',x,y+1.05,z+.35);k.c(x,y,z,1.4,2.9,1.4);
 k.p(BX(.22,1.3,.22),'#3a4a2a',4.35,k.G(4.35,z)+.5,z+.3);for(let i=0;i<6;i++)k.p(BX(.52,.18,.1),i%2?'#fbf8f0':'#c83030',4.5+i*.52*.97,k.G(4.35,z)+1.1+i*.02,z+.3,0,0,.04);
 k.s('NOBODY GOES UP.',0,k.P+.52,F+.22,5.2,0,{back:'#c83030'});for(const s of[-2,2])k.p(BX(.12,.7,.1),'#3a4a2a',s,k.P+.2,F+.12)}
/* The Countess: "I only work nights." "Red or black, darlings." Turrets, every curtain drawn, the wheel for a rose window. */
{const k=by.countess;k.paint({wall:'#74527e',trim:'#a01428',door:'#a01428',shut:'#241824',frame:'#d8c8d8',deck:'#1c141c'});k.rm('pot','umb','bush','flw','box');
 for(const s of[-1,1]){const x=s*4.45,z=2.55;k.p(CY(1.05,1.05,3.7,12),WM('#74527e'),x,k.H+.35,z);k.p(CO(1.05,1.3,12),WM('#5a3e64'),x,k.H-2.13,z,PI);k.p(CY(1.2,1.2,.22,12),'#a01428',x,k.H+2.15,z);k.p(CO(1.38,2.9,12),'#c01830',x,k.H+3.7,z);k.p(SP(.16,8,6),GD,x,k.H+5.2,z);
  k.p(BX(.42,1.15,.1),'#c8b8c8',x,k.H+.9,z+1.02);k.p(BX(.28,1,.1),'#c01830',x,k.H+.9,z+1.05);k.cc(x,z,1.05,k.H-1.4,k.H+2.3);k.cc(x,z,.6,k.H+2.3,k.H+3.7)}
 const dr=(x,y)=>{for(const s of[-1,1]){k.p(BX(.62,1.22,.05),'#c01830',x+s*.32,y,F+.12);for(const q of[-.18,.06])k.p(BX(.06,1.22,.04),'#8a1020',x+s*.32+q,y,F+.15)}};for(const x of[-2.9,2.3])dr(x,2.05);for(const x of[-2.9,-.3,2.3])dr(x,4.6);
 k.p(EX([[-1.5,0],[1.5,0],[1.5,1.5],[0,3.3],[-1.5,1.5]],.35),WM('#74527e'),0,k.H+.3,F-.1);for(const s of[-1,1])k.p(BX(2.42,.2,.6),'#a01428',s*.78,k.H+2.78,F+.08,0,0,-s*.876);
 for(let i=0;i<12;i++)k.p(new THREE.CylinderGeometry(1.02,1.02,.12,2,1,false,i*TAU/12,TAU/12),i%2?'#c81830':'#181018',0,k.H+1.6,F+.3,PI/2);k.p(TO(1.05,.09,6,24),GD,0,k.H+1.6,F+.33);k.p(CO(.3,.3,10),GD,0,k.H+1.6,F+.45,PI/2);k.c(0,k.H+.3,F+.08,3,1.7,.35)}
/* Sir Reginald III: "My grandfather dealt on a riverboat." Stacks, paddle wheel, his dice, and "Mind the rope." */
{const k=by.reggie;k.paint({wall:'#fbf4ea',trim:'#9a2838',door:'#202028'});k.rm('pot','umb','awn','bush');
 for(const s of[-1,1]){const x=s*2.3,z=1.3;k.p(CY(.36,.4,3.3,12),'#202028',x,k.T+1.6,z);k.p(CY(.62,.36,.5,12),GD,x,k.T+3.35,z);k.p(CY(.42,.42,.25,12),'#9a2838',x,k.T+1.1,z);k.cc(x,z,.4,k.T,k.T+3.5)}k.p(BX(4.6,.1,.1),GD,0,k.T+2.3,1.3);
 const px=k.W/2+.75,py=1.75;for(const s of[-.45,.45]){k.p(TO(1.55,.09,5,20),'#9a2838',px+s,py,.6,0,PI/2);for(let i=0;i<4;i++)k.p(BX(.07,3.1,.12),'#fbf4ea',px+s,py,.6,i*PI/4)}for(let i=0;i<8;i++){const a=i*TAU/8;k.p(BX(1,.5,.08),'#c83848',px,py+Math.cos(a)*1.4,.6+Math.sin(a)*1.4,a)}k.p(CY(.2,.2,1.3,10),GD,px,py,.6,0,0,PI/2);k.c(px,k.G(px,.6),.6,1.1,3.4-k.G(px,.6),3.1);
 const die=(x,z,r,s,f)=>{const y=k.G(x,z)-.06+s/2,q=(a,b,c,rx,ryy)=>{const cs=Math.cos(r),sn=Math.sin(r);const m=k.p(new THREE.CircleGeometry(s*.1,8),'#202028',x+a*cs+c*sn,y+b,z-a*sn+c*cs,rx,r+ryy,0);if(rx)m.rotation.set(-PI/2,0,r)};k.p(RBOX(s,s,s,.14),'#fbf8f0',x,y,z,0,r);const h=s/2+.012,o=s*.27;
  for(const[a,b]of f===5?[[-o,-o],[o,o],[-o,o],[o,-o],[0,0]]:[[-o,-o],[o,o],[0,0]])q(a,b,h,0,0);for(const[a,b]of[[-o,-o],[o,o],[-o,o],[o,-o],[-o,0],[o,0]]){q(h,b,a,0,PI/2);q(-h,b,a,0,-PI/2)}q(0,h,0,1,0);k.c(x,y-s/2,z,s,s,s,r)};
 die(-3,4,.35,1.3,5);die(3.25,3.85,-.3,1.3,3);
 for(const s of[-1,1]){for(const z of[3.55,5.2]){post(k,s*1.55,z,.05,.95,GD);k.p(SP(.11,8,6),GD,s*1.55,k.G(s*1.55,z)+.98,z)}k.p(TO(.9,.05,5,12,PI*.62),'#9a2838',s*1.55,k.G(s*1.55,4.4)+1.55,4.375,0,PI/2,PI*1.19)}
 k.s('MIND THE ROPE.',0,3.52,F+.34,2.7)}
/* Coach Lightning: a bolt on the roof, bowling pins, and the Minnows' record. "0 and 11. They fired me by group text." */
{const k=by.coach;k.paint({wall:'#5a90e8',trim:'#ef4b4b',door:'#ef4b4b',shut:'#e8c020'});k.rm('pot','umb','awn','flw','box');
 k.p(EX([[.35,3.6],[-1.05,1.5],[-.15,1.5],[-.6,0],[1.1,2.25],[.2,2.25],[1.05,3.6]],.35,.06),'#ffd21a',-2.2,k.T-.05,1.6);k.c(-2.2,k.T,1.75,1.2,3.3,.6);
 k.p(RB(2.5,1.35,.16),'#16241c',2.65,2.35,F+.08);for(const[x,y,w,h]of[[0,.68,2.6,.12],[0,-.68,2.6,.12],[-1.27,0,.12,1.45],[1.27,0,.12,1.45]])k.p(BX(w,h,.24),'#e8c020',2.65+x,2.35+y,F+.1);k.s('0 AND 11',2.65,2.35,F+.175,2.1,0,{bare:1});
 const pin=[[0,0],[.22,0],[.36,.45],[.33,.85],[.17,1.3],[.15,1.5],[.24,1.78],[.17,2.02],[0,2.1]].map(p=>new THREE.Vector2(...p));
 for(const[x,z]of[[2.75,4.15],[3.75,3.85],[4.75,4.2]]){const y=k.G(x,z)-.05;k.p(new THREE.LatheGeometry(pin,9),'#fbf8f0',x,y,z);k.p(CY(.185,.2,.1,9),'#ef4b4b',x,y+1.27,z);k.p(CY(.165,.17,.08,9),'#ef4b4b',x,y+1.42,z);k.cc(x,z,.3,y,y+2)}}
/* Jawson: "(Jawson enters jaw first.)" So does the house. */
{const k=by.jawson;k.paint({wall:'#e8e8ea',trim:'#303848',door:'#303848',shut:'#303848'});k.rm('pot','umb','awn','flw','box','bush');
 const x=-2.75,y=k.P-.1,sk='#d8b898',dk='#b88f6c';k.p(RB(3.1,.3,2.4),'#303848',x,k.T+.12,1.75);
 k.p(EX([[-1.3,2.5],[-1.42,1.2],[-1.25,.72],[-.62,0],[.62,0],[1.25,.72],[1.42,1.2],[1.3,2.5]],2.1,.1),sk,x,y+.1,1.55);
 for(const s of[-1,1]){k.p(EX([[0,0],[.42,.75],[.5,1.45],[.1,.9]],.08),dk,x+s*.72,y+.62,3.76,0,s<0?PI:0);k.p(BX(.12,.72,1.5),dk,x+s*1.5,y+1.5,2.6,0,0,s*.1)}
 k.p(BX(.07,.5,.06),dk,x,y+.4,3.79);k.p(RB(1.2,.17,.3),'#c0705c',x,y+1.12,3.75);k.p(RB(1.0,.15,.3),'#a85848',x,y+1.31,3.74);k.p(EX([[-.32,0],[.32,0],[.16,.95],[-.16,.95]],.42),sk,x,y+1.72,3.62);k.p(BX(2.7,.1,2.2),'#fbf8f0',x,y+2.67,2.6);
 k.c(x,k.T,2.6,2.9,y+2.75-k.T,2.2)}
/* Tofu Tony: "Somebody's eating nine dogs." Nine of them on the roof line, and the cart. */
{const k=by.tony;k.paint({wall:'#fff3c0',trim:'#d83a2a',door:'#484848',frame:'#fbf8f0'});k.rm('pot','awn','bush');
 for(let i=0;i<9;i++){const x=-3.2+i*.8,y=k.P+.2,z=F+.1;k.p(cap(.29,.62),'#e0a860',x,y,z,PI/2,0,0,[1,1,.75]);k.p(cap(.17,1.05),'#b84a30',x,y+.18,z+.05,PI/2);k.p(BX(.07,.05,1),'#ffd21a',x,y+.36,z+.05)}
 const x=3.5,z=4.25,y=k.G(x,z);k.p(RB(1.9,.95,1),'#fbf8f0',x,y+.85,z);k.p(BX(1.94,.2,1.04),'#d83a2a',x,y+1.25,z);k.p(BX(1.6,.12,.7),'#c0c8d0',x,y+1.38,z);for(const s of[-.6,.6]){k.p(CY(.32,.32,.12,12),'#282828',x+s,y+.3,z+.5,PI/2);k.p(CY(.12,.12,.14,8),'#f0d848',x+s,y+.3,z+.5,PI/2)}
 k.p(CY(.04,.04,1.7,6),'#c0c8d0',x,y+2.1,z);for(let i=0;i<8;i++)k.p(new THREE.ConeGeometry(1.45,.6,2,1,true,i*TAU/8,TAU/8),i%2?'#f0d848':'#d83a2a',x,y+3,z);k.s('SOY DOGS. FIFTEEN BUCKS.',x,y+.88,z+.515,1.8,0,{bare:1});for(const s of[-.45,0,.45])k.p(cap(.1,.42),'#b84a30',x+s,y+1.48,z,PI/2,0,.3);k.c(x,y,z,1.9,1.45,1)}
/* The Liberty Goose: seven feet tall, on strike, and a statue of himself. */
{const k=by.goose;k.paint({wall:'#fbf8f0',trim:'#f0a020',door:'#f0a020',shut:'#f0a020'});k.rm('pot','umb','awn','flw','box');
 const x=5.9,z=3.1,y=k.G(x,z)-.1,c='#6fb8a0',d='#4f9480';k.p(BX(1.9,.35,1.9),'#d8d2c4',x,y+.18,z);k.p(BX(1.45,1.25,1.45),'#c8c0b0',x,y+.95,z);k.p(BX(1.65,.18,1.65),'#d8d2c4',x,y+1.65,z);const b=y+1.75;
 for(const s of[-.28,.28])k.p(CY(.09,.13,.7,6),d,x+s,b+.3,z);k.p(SP(.82,12,9),c,x,b+1.3,z-.1,-.35,0,0,[.9,1.1,1]);k.p(CO(.4,.9,8),d,x,b+.95,z-1,-1.9);k.p(CY(.2,.34,1.3,9),c,x,b+2.5,z+.18,.08);k.p(SP(.36,10,8),c,x,b+3.25,z+.25);k.p(CO(.2,.62,8),'#f0a020',x,b+3.2,z+.8,PI/2);
 for(const s of[-1,1])k.p(SP(.06,6,5),'#202028',x+s*.27,b+3.35,z+.5);for(let i=0;i<7;i++){const a=(i-3)*.42;k.p(CO(.08,.62,5),c,x+Math.sin(a)*.55,b+3.42+Math.cos(a)*.5,z+.12,0,0,-a)}k.p(TO(.36,.07,5,14),d,x,b+3.42,z+.2,PI/2-.2);
 k.p(SP(.55,8,6),d,x-.72,b+2.05,z,0,0,.35,[.3,1.6,.75]);k.p(CY(.09,.06,.6,7),d,x-1,b+3.05,z);k.p(CY(.24,.12,.22,8),d,x-1,b+3.4,z);k.p(CO(.2,.55,7),GD,x-1,b+3.75,z);k.p(SP(.55,8,6),d,x+.78,b+1.3,z,0,0,-.1,[.3,1.35,.8]);
 k.c(x,y,z,1.7,1.75,1.7);k.cc(x,z,.75,b,b+3.5);
 for(const[x,z,r,h]of[[-2.75,4.2,.15,1.7],[-4.6,3.8,-.12,2.1],[-6.3,4.3,.1,1.75]])k.stake('ON STRIKE',x,z,1.7,r,h,'#c98a52')}
/* Mort: "I have never once been late. You're welcome." A clock tower in his own hood, and his hourglass. The sand goes up. */
{const k=by.mort;k.paint({wall:'#7a68b8',trim:'#4a3a78',door:'#4a3a78',shut:'#f0d898'});k.rm('pot','awn','flw','box');
 const x=-3,z=1.3,y=k.T;k.p(BX(2.3,3.1,2.3),WM('#6a58a8'),x,y+1.55,z);k.p(BX(2.6,.24,2.6),'#4a3a78',x,y+3.15,z);k.p(CO(2.05,3,4),'#4a3a78',x,y+4.7,z,0,PI/4);k.p(CO(.42,1.1,6),'#4a3a78',x+.28,y+6.2,z,0,0,-.75);
 const face=(px,pz,r)=>{const s=Math.sin(r),c=Math.cos(r),q=(g,m,a,b,o,rz=0)=>k.p(g,m,px+a*c+o*s,y+1.75+b,pz-a*s+o*c,0,r,rz);q(new THREE.CircleGeometry(.92,20),'#fbf4e0',0,0,.03);k.p(TO(.95,.1,6,24),GD,px+.03*s,y+1.75,pz+.03*c,0,r);for(let i=0;i<12;i++){const a=i*TAU/12;q(BX(.07,i%3?.12:.24,.03),'#2a1c3a',Math.sin(a)*.74,Math.cos(a)*.74,.05,-a)}q(BX(.09,.7,.04),'#2a1c3a',0,.32,.07);q(BX(.12,.48,.04),'#2a1c3a',0,.2,.08,0);q(CY(.1,.1,.06,8),'#2a1c3a',0,0,.08)};face(x,z+1.15,0);face(x-1.15,z,-PI/2);face(x+1.15,z,PI/2);
 k.c(x,y,z,2.3,3.3,2.3);k.c(x,y+3.3,z,1.3,1.5,1.3);
 const hx=5.9,hz=3.2,b=k.G(hx,hz)-.08;for(const h of[.12,3.3])k.p(CY(.95,1.05,.24,12),'#4a3a78',hx,b+h,hz);for(let i=0;i<3;i++){const a=i*TAU/3+.5;k.p(CY(.07,.07,3.1,6),GD,hx+Math.sin(a)*.85,b+1.7,hz+Math.cos(a)*.85)}
 k.p(CY(.72,.1,1.45,12),'#f0d898',hx,b+2.45,hz);k.p(CY(.1,.72,1.45,12),'#d8ecf4',hx,b+.97,hz);k.p(CY(.1,.74,.3,12),'#d8ecf4',hx,b+.35,hz);k.p(CY(.05,.05,1.4,6),'#f0d898',hx,b+1,hz);k.cc(hx,hz,1,b,b+3.42)}
/* Baron Hustle: "The Lambo's due back at six." So is the gold front. Plywood round the sides. */
{const k=by.hustle;k.paint({wall:'#d0ac78',trim:'#a88858',door:'#181818',frame:'#e8d8b8'});k.rm('pot','awn','umb');
 const t=k.H+2.3,gm=V('#ffbf20');for(const s of[-1,1])k.p(BX(2.95,t-.05,.22),gm,s*2.75,t/2-.02,F+.27);k.p(BX(2.6,t-3.5,.22),gm,0,(t+3.5)/2-.02,F+.27);k.p(BX(9,.34,.62),'#181818',0,t+.12,F+.3);k.p(EX([[-2.6,0],[2.6,0],[0,1.35]],.3),gm,0,t+.28,F+.15);k.p(BX(8.8,.3,.5),'#181818',0,k.H-.15,F+.36);
 for(const x of[-3.95,-1.5,1.5,3.95]){k.p(CY(.23,.27,3.55,10),'#181818',x,1.85,F+.62);k.p(BX(.72,.24,.72),gm,x,3.68,F+.62);k.p(BX(.72,.34,.72),gm,x,.1,F+.62)}
 k.p(CY(.62,.62,.12,16),GD,0,t+.82,F+.5,PI/2);k.p(EX([[-.3,-.22],[.3,-.22],[.4,.25],[.17,.02],[0,.32],[-.17,.02],[-.4,.25]],.06),'#181818',0,t+.82,F+.56);
 for(const x of[-2.7,2.7]){k.p(BX(.16,2.9,.16),'#a87848',x,k.H+1.1,F-.95,-.75);k.p(BX(.16,.16,1.9),'#a87848',x,k.T+.05,F-.9)}
 k.s('DUE BACK AT SIX',2.75,2.35,F+.47,1.75,0,{back:'#d83a2a'});k.c(0,k.H-.2,F+.27,8.7,t-k.H+.3,.4);for(const s of[-1,1])k.c(s*2.95,-.3,F+.22,2.5,4,.34)}
/* ================= the back road, north side ================= */
const stones=(k,L,c=['#8a8a82','#7a7a72','#9a9a90'])=>L.forEach(([x,y,z,r,sx=1,sy=1,sz=1],i)=>k.p(ICO(r),c[i%3],x,y,z,i*1.3,i*2.1,i*.7,[sx,sy,sz]));
/* Grunk is a stone head. "GRUNK BASED." */
{const k=by.grunk;k.paint({wall:'#a8a89e',trim:'#707068',door:'#4a4640',shut:'#707068',frame:'#8a8a82',deck:'#8a8a82'});k.rm('pot','umb','flw','box','rail','brail','bush');
 for(const s of[-1,1])k.p(RBOX(.95,3.3,1,.14),'#8a8a82',s*1.72,1.45,F+.45,0,s*.12,s*-.05);
 stones(k,[[-4.6,.5,2.9,1.1,1,1.3],[-4.7,1.9,2.8,.85],[-4.6,3.1,2.8,.75],[4.65,.4,2.9,1.2,1,1.2],[4.6,1.9,2.8,.85],[4.7,3.1,2.8,.7],[-4.5,4.4,2.7,.7],[4.5,4.5,2.7,.75],[4.4,5.7,2.7,.65],[-5.3,.2,4.1,.6],[5.4,.1,4.2,.7],[-4.5,5.7,2.7,.6]]);
 stones(k,[[.6,k.P+.1,2.9,.55,1.6],[1.9,k.P+.15,2.9,.6,1.4],[3.3,k.P+.2,2.8,.7,1.3],[-4.3,k.P+.1,2.8,.6]]);
 const x=-2,y=k.T,z=1.5;k.p(RBOX(2.3,3,2,.14),'#909088',x,y+1.45,z);k.p(RBOX(2.6,.62,.8,.14),'#7a7a72',x,y+2.25,z+.85);k.p(RBOX(.55,1.1,.6,.14),'#9a9a90',x,y+1.55,z+1.15);k.p(RBOX(2.4,.7,.7,.14),'#7a7a72',x,y+.42,z+.85);k.p(BX(1.3,.14,.1),'#3a3a36',x,y+.95,z+1.02);for(const s of[-1,1])k.p(BX(.5,.26,.1),'#202020',x+s*.68,y+1.82,z+1.0);k.c(x,y,z+.15,2.4,3,2.2);
 k.s('GRUNK BASED.',0,3.55,F+1.36,3.2,0,{back:'#5a5a54'})}
/* Sav: "the only normal person" in town, so the only normal house. He sells them, and he makes tapes. */
{const k=by.sav;k.paint({wall:'#f0e8d8',trim:'#22344e',door:'#22344e'});k.rm('pot','umb','awn');gable(k,2.3,'#22344e','#f0e8d8',true);
 k.p(CY(.5,.5,.12,16),'#fbf8f0',0,k.H+1.35,3.2,PI/2);k.p(CY(.38,.38,.14,16),GLASS,0,k.H+1.35,3.22,PI/2);
 k.p(BX(.9,2.6,.9),'#a85a40',2.2,k.H+1.6,-1.2);k.p(BX(1.1,.2,1.1),'#fbf8f0',2.2,k.H+2.95,-1.2);k.c(2.2,k.H,-1.2,.9,3.05,.9);
 for(const s of[-1,1]){const n=s<0?5:4;for(let i=0;i<n;i++){const x=s*(1.75+i*.52)+(s>0?.5:0),z=5.1,y=k.G(x,z);k.p(BX(.3,1,.08),'#fbf8f0',x,y+.42,z);k.p(CO(.21,.22,4),'#fbf8f0',x,y+1.02,z,0,PI/4,0,[1,1,.3])}const c=s*(1.75+(n-1)*.26)+(s>0?.5:0);for(const h of[.3,.72])k.p(BX((n-1)*.52+.3,.1,.06),'#fbf8f0',c,k.G(c,5.1)+h,5.05)}
 const tx=2.45,ty=2.05;k.p(RB(1.95,1.25,.16),'#22344e',tx,ty,F+.08);k.p(BX(1.65,.72,.05),'#f0d8a0',tx,ty+.13,F+.18);for(const s of[-.42,.42]){k.p(CY(.22,.22,.06,12),'#fbf8f0',tx+s,ty+.1,F+.21,PI/2);k.p(CY(.09,.09,.08,6),'#22344e',tx+s,ty+.1,F+.22,PI/2)}k.p(BX(.34,.2,.06),'#6a4030',tx,ty+.1,F+.2);k.p(EX([[-.6,0],[.6,0],[.48,.2],[-.48,.2]],.06),'#3a5070',tx,ty-.6,F+.14);
 k.p(RB(.85,1.5,.6),'#202028',-2.6,.85,F+.4);k.p(CY(.3,.3,.06,12),'#5a6270',-2.6,.6,F+.72,PI/2);k.p(CY(.16,.16,.06,10),'#5a6270',-2.6,1.2,F+.72,PI/2);
 k.stake('SHOWING AT THREE',4.9,4.4,2.6,0,1.5,'#fbf8f0')}
/* Madame Sum, H.O.A. President and the Lucky Dome's cashier: regulation hedges, a cashier's window, an abacus. */
{const k=by.sum;k.paint({wall:'#b8bec6',trim:'#5d636b',door:'#5d636b',shut:'#5d636b'});k.rm('pot','umb','awn','flw','box','bush');
 for(const s of[-1,1])for(let i=0;i<3;i++){const x=s*(2.15+i*1.12)+(s>0?.35:0),z=3.55,y=k.G(x,z);k.p(BX(.95,1.05,.8),'#2f9c24',x,y+.42,z)}
 for(const s of[-1,1]){const x=s*5.35,z=3.55,y=k.G(x,z);k.p(BX(.3,2,.08),'#ffd23d',x,y+.9,z);for(let i=0;i<9;i++)k.p(BX(i%2?.12:.2,.035,.02),'#202028',x-.03-(i%2?.05:0),y+.12+i*.2,z+.05)}
 for(const x of[-2.9,2.3]){for(let i=-2;i<=2;i++)k.p(CY(.035,.035,1.4,6),GD,x+i*.29,2.05,F+.24);for(const y of[1.35,2.75])k.p(BX(1.6,.09,.09),GD,x,y,F+.24)}
 const y=k.P-.05,z=F+.1;for(const s of[-1,1])k.p(BX(.24,2.1,.3),'#8a5a32',s*2.45,y+1,z);for(const h of[.08,2.05])k.p(BX(5.1,.2,.3),'#8a5a32',0,y+h,z);
 [[2,5],[4,3],[1,6]].forEach(([a,b],r)=>{const h=y+.5+r*.56;k.p(CY(.035,.035,4.8,6),GD,0,h,z,0,0,PI/2);for(let i=0;i<a+b;i++){const x=i<a?-2.15+i*.34:2.15-(a+b-1-i)*.34;k.p(CY(.23,.23,.27,9),['#c83030','#202028','#c89a3a'][r],x,h,z,0,0,PI/2)}});k.c(0,y,z,5.1,2.2,.3);
 k.s('YOU WILL BE INVOICED.',0,3.52,F+.34,3.4)}
/* Pappy: "When I was your size this town was three tents and a dream." "Nineteen fifty-two. It ended with a goat." */
{const k=by.pappy;k.paint({wall:'#b8a488',trim:'#6a5a48',door:'#5a6a78',frame:'#e8dcc4',deck:'#8a745a'});k.rm('pot','umb','bush');const r=gable(k,2,'#7a6652','#a89478');
 for(let i=0;i<9;i++){if(i>0&&i<6){for(const s of[-1,1])k.p(BX(2.3,.05,.05),'#8a765c',s*2.3,.55+i*.62,F+.01)}else k.p(BX(k.W,.05,.05),'#8a765c',0,.55+i*.62,F+.01)}
 k.p(CY(.05,.05,1.7,6),'#202024',0,r+.8,0);k.p(BX(2.1,.07,.07),'#202024',0,r+.75,0);k.p(CO(.17,.4,4),'#202024',1.2,r+.75,0,0,0,-PI/2);
 k.p(EX([[-.85,0],[-.68,0],[-.62,.5],[.32,.5],[.38,0],[.55,0],[.6,.72],[.92,.86],[1.12,.72],[1.2,.86],[1.02,1.15],[.86,1.2],[.62,1.6],[.42,1.66],[.62,1.28],[.55,1.08],[.3,.98],[-.68,.98],[-.95,1.15],[-.85,.8]],.1),'#202024',0,r+1.1,-.05);k.p(CO(.09,.32,4),'#202024',1,r+1.72,0,PI,0,.2);
 for(const[x,z,s]of[[6.2,2.6,1.15],[8.6,1.2,1],[6.6,-.9,1]]){const y=k.G(x,z)-.12;k.p(EX([[-1.05,0],[1.05,0],[0,1.75]],2),'#f0e4c4',x,y,z-1,0,.25,0,s);k.p(EX([[-.34,0],[.34,0],[0,1.15]],.06),'#4a4034',x+.25*s,y,z-1+2*s*.97,0,.25,0,s);k.p(CY(.045,.045,.35,5),'#6a5a48',x+.24*s,y+1.8*s,z-1+1.94*s);k.c(x+.25,y,z,1.3*s,1.2*s,1.9*s,.25)}
 k.s('NINETEEN FIFTY-TWO',0,k.H-.05,F+.32,4.2);
 {const x=-2.5,z=3.9,y=k.G(x,z);k.p(BX(.8,.09,.75),'#8a5a32',x,y+.62,z);k.p(BX(.8,1,.09),'#8a5a32',x,y+1.15,z-.4,-.18);for(const s of[-.38,.38]){k.p(TO(.95,.05,4,10,1.3),'#6a4426',x+s,y+1,z,0,PI/2,-PI/2-.65);k.p(BX(.07,.07,.8),'#8a5a32',x+s,y+.95,z);for(const q of[-.3,.3])k.p(BX(.07,.85,.07),'#6a4426',x+s,y+.5,z+q)}}}
/* Hank, the ranger of the roads: "Evening. Mind the boulder." A log cabin, and the boulder. */
{const k=by.hank;k.paint({wall:'#9a6638',trim:'#4f7a3a',door:'#5a7040',plinth:'#7a7a74',shut:'#5a7040'});k.rm('pot','umb','awn');gable(k,2.1,'#4f7a3a','#9a6638',true);
 const lg=(x0,x1,y)=>k.p(CY(.24,.24,x1-x0,7),y%2?'#a8703e':'#8a5a30',(x0+x1)/2,.75+y*.47,F+.02,0,0,PI/2);for(let i=0;i<7;i++){const y=.75+i*.47,win=y>.95&&y<2.95;if(!win)lg(-4.4,y>3.4?4.4:-1.2,i);else lg(-4.4,-3.65,i);if(y<3.4)lg(1.2,4.4,i);for(const s of[-1,1])k.p(CY(.24,.24,.9,7),i%2?'#8a5a30':'#a8703e',s*4.0,y-.22,F+.1,PI/2)}
 const x=6.3,z=2.4,y=k.G(x,z);k.p(ICO(2.1,1),'#8f8f88',x,y+1.35,z,.4,.6,.2,[1.1,.95,1]);k.p(ICO(.6),'#7c7c76',x-2.1,y+.2,z+1.3,1,.3);k.p(ICO(.5),'#a0a098',x+1.6,y+.2,z+1.9,.4,1);k.p(ICO(.9,1),'#6f9a4a',x-.3,y+2.95,z-.2,0,0,0,[1.5,.35,1.3]);k.cc(x,z,1.95,y,y+2.5);k.cc(x,z,1.2,y+2.5,y+3.25);
 k.stake('MIND THE BOULDER.',4.3,4.9,2.2,-.1,1.5,'#6a4426')}
/* The Champ: "Seven years undefeated. Now I check wristbands." The roof is the ring; seven stars and the belt. */
{const k=by.champ;k.paint({wall:'#4a4a52',trim:'#c83838',door:'#c83838',shut:'#c83838',frame:'#e8e8ec'});k.rm('pot','umb','awn','flw','box');
 const X=k.W/2+.05,Z=2.85;[[-X,Z],[X,Z],[X,-Z],[-X,-Z]].forEach(([x,z],i)=>{k.p(CY(.2,.2,2.1,10),i%2?'#2f6fdb':'#c83838',x,k.P+.95,z);k.p(RB(.5,1.35,.5),i%2?'#2f6fdb':'#c83838',x-Math.sign(x)*.3,k.P+1.0,z-Math.sign(z)*.3);k.cc(x,z,.25,k.P-.3,k.P+2)});
 [.6,1.15,1.7].forEach((h,i)=>{const c=['#c83838','#fbf8f0','#2f6fdb'][i];for(const s of[-1,1]){k.p(CY(.055,.055,X*2,6),c,0,k.P+h,s*Z,0,0,PI/2);k.p(CY(.055,.055,Z*2,6),c,s*X,k.P+h,0,PI/2)}});
 k.p(BX(3.6,.5,.12),'#18181c',0,3.62,F+.18);k.p(CY(.72,.72,.16,8),GD,0,3.62,F+.27,PI/2,PI/8);k.p(CY(.42,.42,.2,16),'#c83838',0,3.62,F+.29,PI/2);k.p(CY(.24,.24,.24,5),GD,0,3.62,F+.3,PI/2);for(const s of[-1,1])k.p(BX(.55,.62,.16),GD,s*1.18,3.62,F+.25);
 const st=[];for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?.13:.32;st.push([Math.sin(a)*r,Math.cos(a)*r])}for(let i=0;i<7;i++){const x=(i-3)*1.3;k.p(EX(st,.08),GD,x,k.H+.08,F+.27)}
 k.stake('SEVEN YEARS UNDEFEATED.',-4,4.7,2.5,.12,1.3)}
/* Cal: died at 11:47, "just very, very cold. Hand me that candle." */
{const k=by.cal;k.paint({wall:'#cfe6ee',trim:'#8fb8c8',door:'#6a94a4',shut:'#8fb8c8',frame:'#f4fbff'});k.rm('pot','umb','awn','bush','flw','box');gable(k,2.6,'#8fb8c8','#cfe6ee',true);
 for(let i=0;i<13;i++){const x=-3.7+i*.62,h=.45+((i*37)%7)*.11;k.p(CO(.15,h,5),'#f0fcff',x,k.H+.28-h/2-.38,F+.42,PI)}
 k.p(CY(.98,.98,.16,20),'#f4fbff',0,k.H+1.15,3.2,PI/2);k.p(TO(1,.11,6,22),'#5a7a88',0,k.H+1.15,3.26);const h=(l,w,a)=>k.p(BX(w,l,.05),'#2a3c46',Math.sin(a)*l*.45,k.H+1.15+Math.cos(a)*l*.45,3.32,0,0,-a);h(.78,.08,47/60*TAU);h(.5,.12,(11+47/60)/12*TAU);for(let i=0;i<12;i++){const a=i*TAU/12;k.p(BX(.06,.14,.03),'#2a3c46',Math.sin(a)*.8,k.H+1.15+Math.cos(a)*.8,3.3,0,0,-a)}
 for(const[x,z,l]of[[-2.75,3.75,1.7],[-3.35,3.45,1.1],[-2.2,3.4,.8],[2.75,3.6,1.5],[3.35,3.9,.9],[2.35,4.05,.65]]){const y=k.G(x,z)-.05;k.p(CY(.24,.27,l,9),'#fbf4e0',x,y+l/2,z);k.p(CY(.3,.36,.12,9),'#fbf4e0',x,y+.08,z);k.p(CO(.13,.4,7),V('#ffc040','g'),x,y+l+.24,z)}}
/* Vern: two stars, everything. "Air is free." */
{const k=by.vern;k.paint({wall:'#a8b6c4',trim:'#c83030',door:'#c83030',shut:'#c83030'});k.rm('pot','awn','rail','brail','flw','box');
 k.p(RB(6.9,1.35,.18),'#22303c',0,4.2,F+1.3);k.p(BX(7.05,.12,.26),'#c83030',0,4.9,F+1.3);k.p(BX(7.05,.12,.26),'#c83030',0,3.5,F+1.3);const st=[];for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?.24:.55;st.push([Math.sin(a)*r,Math.cos(a)*r])}for(let i=0;i<5;i++)k.p(EX(st,.1,.03),i<2?V('#ffd21a','g'):'#4a5a68',(i-2)*1.32,4.17,F+1.4);
 const x=5.3,z=3.6,y=k.G(x,z)-.1;k.p(RB(.95,1.6,.8),'#c83030',x,y+.8,z);k.p(CY(.36,.36,.12,14),'#fbf8f0',x,y+1.2,z+.4,PI/2);k.p(BX(.05,.28,.04),'#202028',x+.06,y+1.27,z+.48,0,0,-.5);k.p(TO(.3,.055,5,14),'#202028',x+.6,y+.75,z+.1,0,PI/2);k.p(TO(.42,.05,5,12,PI),'#202028',x+.75,y+.5,z+.35,0,.3,PI);k.c(x,y,z,1,1.65,.85);
 k.p(BX(.1,1.4,.1),'#8a9298',x,y+2.2,z);k.s('AIR IS FREE.',x,y+2.75,z+.09,2.1);
 const cx=2.7,cz=1.5;k.p(CY(.68,.48,1.6,14),'#f4f8ff',cx,k.T+.8,cz);k.p(CY(.63,.56,.7,14),'#2f8fff',cx,k.T+.8,cz,0,0,0,[1.03,1,1.03]);k.p(SP(.68,12,8),'#2f8fff',cx,k.T+1.6,cz,0,0,0,[1,.85,1]);k.p(CY(.07,.07,1.5,6),'#c83030',cx+.2,k.T+2.3,cz,0,0,-.2);k.cc(cx,cz,.7,k.T,k.T+2.1)}
/* Volt: the ring light, and "Eleven viewers. ELEVEN." */
{const k=by.volt;k.paint({wall:'#f47a38',trim:'#181820',door:'#181820',shut:'#28e0e0',frame:'#fbf8f0'});k.rm('pot','umb','awn','flw','box');
 for(let i=0;i<9;i++){const u=(i-4)/4,h=2.1-Math.abs(u)*1.1;k.p(CO(.5,h,6),i%2?'#28e0e0':'#1cc4c8',u*4.1,k.P+h/2-.12,F-.1,.12,0,-u*.38)}
 const x=-6.2,z=4.4,y=k.G(x,z);for(let i=0;i<3;i++){const a=i*TAU/3;k.p(CY(.05,.05,1.35,5),'#181820',x+Math.sin(a)*.4,y+.5,z+Math.cos(a)*.4,-Math.cos(a)*.65,0,Math.sin(a)*.65)}k.p(CY(.07,.07,1.6,6),'#181820',x,y+1.6,z);k.p(TO(1.15,.2,8,26),V('#fff6e0','g'),x,y+3.4,z,0,.3);k.p(TO(1.15,.17,6,24),'#181820',x-.04,y+3.4,z-.12,0,.3);k.p(RB(.6,1.1,.1),'#181820',x,y+3.4,z,0,.3);k.p(BX(.48,.9,.03),V('#28e0e0','g'),x+.02,y+3.4,z+.06,0,.3);k.cc(x,z,.4,y,y+4.4);
 k.s('ELEVEN VIEWERS. ELEVEN.',0,3.52,F+.34,3.6,0,{back:'#28e0e0'})}
/* ================= the back road, south side ================= */
/* Aunt Hex: "My cauldron's on. Somebody's in it." "Mind the toads. Some of them are cousins." */
{const k=by.hex;k.paint({wall:'#8468a8',trim:'#302838',door:'#302838',shut:'#58c848',frame:'#d8c8e0',deck:'#302838'});k.rm('pot','umb','bush','flw','box');
 const x=-3,z=1.3,y=k.T;k.p(CY(1.25,1.35,1.7,10),WM('#684888'),x,y+.8,z);k.p(BX(.6,.8,.1),V('#c8ff70','g'),x,y+.9,z+1.28);k.p(CY(2.3,2.4,.2,14),'#302838',x,y+1.72,z,.06,0,.1);k.p(CY(1.33,1.38,.42,12),'#58c848',x-.02,y+2,z,.06,0,.1);k.p(CY(.72,1.36,1.7,10),'#302838',x+.02,y+2.95,z,0,0,.08);k.p(CY(.3,.74,1.4,9),'#302838',x+.22,y+4.3,z,0,0,-.38);k.p(CO(.31,1.2,8),'#302838',x+.95,y+5.1,z,0,0,-1.15);k.cc(x,z,1.35,y,y+1.7);k.cc(x,z,2.2,y+1.6,y+1.85);k.cc(x,z,1.1,y+1.85,y+4);
 const cx=6.4,cz=4,b=k.G(cx,cz);for(let i=0;i<6;i++){const a=i*TAU/6;k.p(CY(.13,.13,1.5,6),'#6a4426',cx+Math.sin(a)*.6,b+.1,cz+Math.cos(a)*.6,PI/2,0,a,1);k.p(CO(.22,.6,5),V(i%2?'#ff8a20':'#ffc040','g'),cx+Math.sin(a+.5)*.85,b+.3,cz+Math.cos(a+.5)*.85)}
 k.p(new THREE.SphereGeometry(1.35,14,8,0,TAU,PI*.28,PI*.72),'#24242a',cx,b+1.5,cz);k.p(TO(1.1,.15,6,18),'#34343c',cx,b+2.35,cz,PI/2);k.p(CY(1.05,1.05,.1,14),V('#7ae848','g'),cx,b+2.3,cz);for(const[a,c,r]of[[-.5,.4,.24],[.55,.55,.17],[-.1,.75,.13]])k.p(SP(r,8,6),V('#a8ff70','g'),cx+a,b+2.38,cz+c);
 for(const s of[-1,1]){k.p(CY(.15,.17,1.1,7),s<0?'#fbf8f0':'#c83848',cx+.1+s*.3,b+2.85,cz-.2,.12,0,s*-.28);k.p(RB(.34,.32,.72),'#6a4426',cx+.1+s*.47,b+3.45,cz-.08,.25)}k.cc(cx,cz,1.3,b,b+2.4);
 for(const[x,z,s,r]of[[2.7,4,1,.4],[3.8,4.7,.7,-.3],[-3.4,4.2,.85,.2]]){const y=k.G(x,z);k.p(SP(.42,9,6),'#58a838',x,y+.24*s,z,0,r,0,[s*1.1,s*.75,s]);for(const e of[-1,1]){k.p(SP(.13,7,5),'#8ad858',x+e*.2*s,y+.56*s,z+.16*s,0,0,0,s);k.p(SP(.06,5,4),'#181818',x+e*.2*s,y+.59*s,z+.27*s,0,0,0,s)}}}
/* Trish: up since four. "This tumbler is coffee. The other tumbler is also coffee." "The backup camera said it was fine." */
{const k=by.trish;k.paint({wall:'#fbd8e2',trim:'#d84878',door:'#d84878'});k.rm('pot','umb','awn','mail','mpost');
 for(const[x,c,r]of[[-2.1,'#d84878',.3],[2.1,'#48b8c0',-.3]]){const z=1.2,y=k.T;k.p(CY(.98,.68,2.9,16),c,x,y+1.45,z);k.p(CY(.86,.8,.55,16),'#fbf8f0',x,y+1.5,z,0,0,0,[1.04,1,1.04]);k.p(CY(1.04,1.04,.22,16),'#fbf8f0',x,y+2.98,z);k.p(CY(.1,.1,1.7,7),'#fbf8f0',x+.3,y+3.6,z,0,0,-.18);k.p(TO(.62,.13,6,12,PI),c,x+(x<0?-.8:.8),y+1.7,z,0,0,x<0?PI/2:-PI/2);k.cc(x,z,.95,y,y+3.1)}
 const x=2.6,z=5.1,y=k.G(x,z);k.p(CY(.06,.06,1.1,6),'#5a4a3a',x+.1,y+.35,z-.2,-1.0,0,.35);k.p(RBOX(.46,.38,.62,.05),'#d84878',x-.05,y+.62,z-.62,-.6,.4,.5);k.p(BX(.3,.03,.3),'#fbf8f0',x-.5,y+.1,z-.7,.2,.5);k.p(BX(.3,.03,.22),'#fbf8f0',x+.4,y+.09,z-.9,0,1);
 for(const s of[-.75,.75])ribbon(k,[[3.6+s,7.4],[3.35+s,6.3],[3+s,5.2],[2.85+s,4.3]],.42,'#6a5236');}
/* Tinfoil Ted: he wrapped it. "The windows listen." */
{const k=by.ted;k.paint({wall:'#d0d8de',trim:'#aab4bc',door:'#687848',plinth:'#8a949c',frame:'#c8d0d6'});k.rm('pot','umb','awn','flw','box','bush','shut');
 let q=7;const R=()=>(q=(q*16807)%2147483647)/2147483647,foil=V('#f2f6fa','f'),sheet=(w,h,nx,ny,x,y,z,r)=>{const g=new THREE.PlaneGeometry(w,h,nx,ny),p=g.attributes.position;for(let i=0;i<p.count;i++){const e=Math.abs(Math.abs(p.getX(i))-w/2)<.01||Math.abs(Math.abs(p.getY(i))-h/2)<.01;p.setXYZ(i,p.getX(i)+(e?0:(R()-.5)*.35),p.getY(i)+(e?0:(R()-.5)*.35),e?0:.05+R()*.2)}const n=g.toNonIndexed();n.computeVertexNormals();k.p(n,foil,x,y,z,0,r,0)};
 const h=k.H-.75;sheet(2.75,h,5,6,2.6,.72+h/2,F+.02,0);sheet(2.75,h,5,6,-2.6,.72+h/2,F+.18,0);sheet(2.4,h-2.75,4,1,0,3.4+(h-2.65)/2,F+.02,0);for(const s of[-1,1])sheet(5.5,h,8,6,s*(k.W/2+.14),.72+h/2,0,s*PI/2);
 for(const s of[-1,1])k.p(BX(2,.16,.05),'#c8a860',-2.4,2.05,F+.44,0,0,s*.65);
 {const g=new THREE.CylinderGeometry(.16,2.7,3.7,11,4,true),p=g.attributes.position,n=12;for(let j=0;j<5;j++)for(let i=0;i<n;i++){const v=j*n+i,f=i===n-1?j*n:v;if(i<n-1){const m=1+(R()-.5)*(j?.3:.2);p.setXYZ(v,p.getX(v)*m,p.getY(v)+(j>0&&j<4?(R()-.5)*.35:0),p.getZ(v)*m)}else p.setXYZ(v,p.getX(f),p.getY(f),p.getZ(f))}const u=g.toNonIndexed();u.computeVertexNormals();k.p(u,foil,0,k.T+1.75,0,0,0,.05);const b=CY(3.0,3.15,.14,11);k.p(b,foil,0,k.T+.12,0);
  for(let i=0;i<5;i++)k.cc(0,0,2.6-i*.5,k.T,k.T+.75*(i+1)-.25)}
 for(const s of[-1,1]){k.p(CY(.07,.07,1.6,6),'#5a6068',s*3.4,k.P+.7,2.3);k.p(CO(.85,.4,14),'#c8d2da',s*3.4,k.P+1.55,2.5,-PI/2-.35,0,0);k.p(CY(.04,.04,.7,5),'#5a6068',s*3.4,k.P+1.7,2.95,PI/2-.35);k.p(SP(.13,7,5),'#c83030',s*3.4,k.P+1.83,3.28)}
 k.stake("DON'T TALK NEAR THE WINDOWS.",-3.4,4.7,2.6,.1,1.15)}
/* Chuck Chyron: "FOR CHANNEL SIX": the front is the set, with him in front of it. */
{const k=by.chyron;k.paint({wall:'#6f8cec',trim:'#283868',door:'#c83030',shut:'#283868'});k.rm('pot','umb','awn','flw','box','bush');
 const c='#6a4030',L=k.W/2;for(const s of[-1,1])k.p(RBOX(.75,k.H+1.3,.75,.14),c,s*(L+.25),(k.H+1.3)/2+.05,F+.25);k.p(RBOX(k.W+1.25,.8,.75,.14),c,0,k.H+.75,F+.25);
 k.p(CY(.33,.33,.3,12),GD,L+.25,2.6,F+.7,PI/2);k.p(CY(.33,.33,.3,12),GD,L+.25,1.6,F+.7,PI/2);k.p(BX(.1,.45,.1),c,L+.25,2.6,F+.88,0,0,.5);k.p(BX(.1,.45,.1),c,L+.25,1.6,F+.88,0,0,-.7);
 k.p(SP(.85,12,6),'#283040',0,k.H+1.0,F-.05,0,0,0,[1,.7,1]);for(const s of[-1,1]){k.p(CY(.05,.08,4.4,7),'#d8e0e8',s*1.35,k.H+3,F-.05,0,0,-s*.55);k.p(SP(.2,9,7),'#c83030',s*2.5,k.H+4.87,F-.05)}
 k.p(BX(k.W-.1,.92,.16),'#1c2a5a',0,3.55,F+.32);k.s('BREAKING:',-3.1,3.55,F+.42,2.1,0,{bare:1});k.s('SOMETHING IS HAPPENING HERE',1.3,3.55,F+.42,5.9,0,{bare:1});for(const s of[-1,1])k.c(s*(L+.25),0,F+.25,.75,k.H+1.1,.75)}
/* Page: an open book for a roof, and "Certainly!" on a tapestry. */
{const k=by.page;k.paint({wall:'#f4eefc',trim:'#8858c8',door:'#8858c8',frame:'#c8b0e8',deck:'#8858c8'});k.rm('pot','umb','awn');
 const R=1.9,A=3.55,y=k.H+.3,L=k.W+1.3,a=Math.atan2(R,A),S=Math.hypot(A,R)+.5;for(const s of[-1,1]){for(let i=0;i<4;i++)k.p(BX(L-.35-i*.06,.13,S-.35-i*.1),i%2?'#fbf8f0':'#e8e0d0',0,y+R/2+.02+i*.135,s*(A/2-.02),s*a);k.p(RB(L,.18,S),'#8858c8',0,y+R/2+.62,s*(A/2+.08),s*a);k.p(BX(1.1,.05,.8),'#f8d838',-1.9,y+R/2+.74,s*(A/2+.1),s*a)}
 k.p(CY(.42,.42,L,10),'#6a3ca8',0,y+R+.42,0,0,0,PI/2);k.p(EX([[-3.1,0],[3.1,0],[0,1.7]],k.W),WM('#f4eefc'),-k.W/2,y-.05,0,0,PI/2);
 k.p(BX(.55,.05,S),'#d83a5a',2.2,y+R/2+.74,A/2+.1,a);k.p(BX(.55,1,.05),'#d83a5a',2.2,y-.02,A+.32);k.p(CO(.39,.3,4),'#d83a5a',2.2,y-.62,A+.32,PI,PI/4,0,[1,1,.09]);for(let i=0;i<5;i++){const h=3.3*(1-(i+.3)/5);k.c(0,y,0,L,(R+.75)*(i+1)/5,h*2+.7)}
 const z=F+1.42;k.p(BX(3.4,.12,.12),'#f8d838',0,4.32,z);k.p(BX(3.1,1.35,.05),'#8858c8',0,3.68,z-.01);k.p(BX(2.9,.12,.06),'#f8d838',0,3.12,z);k.s('CERTAINLY!',0,3.72,z+.05,2.6,0,{bare:1});for(let i=0;i<8;i++)k.p(CO(.11,.3,4),'#f8d838',-1.35+i*.385,2.9,z,PI);
 k.p(RB(1.7,2.1,.14),'#fbf8f0',2.35,1.85,F+.08,0,0,.04);for(let i=0;i<6;i++)k.p(BX(i===5?.7:1.25,.08,.03),i?'#a890c8':'#4a3070',2.35-(i===5?.27:0),2.6-i*.29,F+.17,0,0,.04)}
/* Mayor Glenn: "The Dome is temporary." His own, with the scaffolding still up, his sash, and the coalition of folding chairs.
   Digger Dan rents the side yard: "Got a hole to dig. Again. Same hole." */
{const k=by.glenn;k.paint({wall:'#cfc2f0',trim:'#e8b830',door:'#c83030',shut:'#8a78d8'});k.rm('pot','umb','awn','flw','box');
 const y=k.T;k.p(CY(2.35,2.45,.5,20),'#fbf8f0',0,y+.2,0);k.p(new THREE.SphereGeometry(2.3,20,8,0,TAU,0,PI/2),'#9adcf0',0,y+.42,0);for(let i=0;i<4;i++)k.p(TO(2.32,.05,4,14,PI),'#fbf8f0',0,y+.42,0,0,i*PI/4);k.p(TO(1.68,.05,4,20),'#fbf8f0',0,y+2,0,PI/2);k.p(SP(.2,8,6),GD,0,y+2.85,0);for(let i=0;i<5;i++)k.cc(0,0,2.4*Math.cos(i/5*PI/2),y,y+.45+2.3*Math.sin((i+.6)/5*PI/2));
 for(const x of[2.4,3.7])for(const z of[1.2,2.7])k.p(CY(.05,.05,3.1,6),'#f07a24',x,y+1.4,z);for(const h of[1.1,2.4]){k.p(BX(1.6,.1,1.8),'#c98a52',3.05,y+h,1.95);k.p(BX(1.5,.06,.06),'#f07a24',3.05,y+h+.5,2.7)}k.c(3.05,y+1,1.95,1.6,.15,1.8);k.c(3.05,y+2.3,1.95,1.6,.15,1.8);k.s('TEMPORARY',3.05,y+1.9,2.78,1.9);
 for(const e of[-1,1])k.p(EX([[-.3,0],[.3,0],[.3,-1.9],[0,-1.6],[-.3,-1.9]],.05),e<0?'#c83030':'#f0c030',2.75+e*.28,2.55,F+.08,0,0,e*.2);k.p(CY(.86,.86,.12,12),'#c83030',2.75,2.65,F+.2,PI/2);k.p(CY(.62,.62,.16,12),'#f0c030',2.75,2.65,F+.22,PI/2);k.p(CY(.3,.3,.2,10),'#fbf8f0',2.75,2.65,F+.23,PI/2);
 const ch=(x,z,r,f)=>{const b=k.G(x,z),c=Math.cos(r),s=Math.sin(r),q=(w,h,d,a,u,v,rx=0)=>k.p(BX(w,h,d),'#8a94a0',x+a*c+v*s,b+u,z-a*s+v*c,rx,r,0);if(f){k.p(BX(.7,.08,1.3),'#8a94a0',x,b+.1,z,0,r,.04);return}q(.7,.07,.65,0,.55,0);q(.7,.42,.06,0,1.15,-.33,-.12);for(const e of[-.32,.32]){q(.05,1.35,.05,e,.62,-.14,-.33);q(.05,.75,.05,e,.26,.1,.6)}};
 ch(4.6,4.2,.2);ch(5.7,4.5,-.3);ch(6.7,3.6,1.1);ch(5.5,3,2.6);ch(7.7,4.9,.7,1);
 const x=-6.6,z=1.2,b=k.G(x,z);k.p(CY(1.15,1.15,.06,14),'#241a12',x,b+.05,z);k.p(TO(1.2,.17,5,16),'#7a5a3a',x,b+.05,z,PI/2);k.p(CO(1.35,1.15,9),'#8a6844',x-.5,b+.45,z-2.1);k.p(ICO(.5),'#7a5a3a',x+.6,b+.25,z-1.7);k.p(CY(.06,.06,1.7,6),'#c98a52',x-.4,b+1.65,z-1.95,-.12,0,.12);k.p(BX(.5,.1,.1),'#c98a52',x-.5,b+2.5,z-2.05);k.cc(x-.5,z-2.1,.8,b,b+.8)}
/* Perc: "VIP's back here." 937 quintillion aura, and "Don't look at the bag." */
{const k=by.perc;k.paint({wall:'#fbf8f0',trim:'#e8b830',door:'#18181c',frame:'#e8c048'});k.rm('pot','umb','awn','bush');
 const y=k.T+1.75,z=1.2;k.p(TO(1.7,.2,8,28),GD,0,y,z);k.p(CY(1.35,1.35,.1,24),V('#ffe27a','g'),0,y,z-.02,PI/2);for(let i=0;i<13;i++){const a=(i-6)*TAU/16;k.p(CO(.3,i%2?1:1.7,4),GD,Math.sin(a)*(2.1+(i%2?.4:.75)),y+Math.cos(a)*(2.1+(i%2?.4:.75)),z,0,0,-a,[1,1,.4])}for(const s of[-1,1])k.p(BX(.2,.95,.2),'#18181c',s*1.25,k.T+.4,z);
 {const st=[];for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?.42:.95;st.push([Math.sin(a)*r,Math.cos(a)*r])}k.p(EX(st,.14),'#18181c',0,y,z+.06)}k.c(0,k.T,z,3.4,3.4,.5);
 k.s('VIP',0,3.6,F+.36,1.5,0,{back:'#e8b830'});for(const s of[-1,1]){k.p(BX(1.5,2.9,.08),'#18181c',s*2.4,2.1,F+.06);k.p(BX(1.24,2.64,.1),'#a81c30',s*2.4,2.1,F+.07);for(let i=0;i<3;i++)for(let j=0;j<5;j++)k.p(CO(.07,.08,4),GD,s*2.4-.4+i*.4,1.1+j*.5,F+.15,PI/2)}
 const bx=-2.5,bz=4,b=k.G(bx,bz);k.p(cap(.42,.95,3,9),'#28303c',bx,b+.4,bz,0,.2,PI/2);for(const s of[-.35,.35]){k.p(TO(.43,.05,4,14),'#e8b830',bx+s,b+.4,bz-s*.2,0,PI/2+.2);k.p(TO(.24,.04,4,8,PI),'#e8b830',bx,b+.76,bz+s*.35,0,.2)}
 ribbon(k,[[0,3.95],[0,4.6],[0,5.3],[0,6]],1.7,'#c81830')}
/* Jan (from the group): "Trust the plan." The board, the string, and a megaphone ("We're all typing in caps"). */
{const k=by.jan;k.paint({wall:'#f4b880',trim:'#4a4a5a',door:'#4a4a5a',shut:'#4a4a5a'});k.rm('pot','umb','awn','flw','box');
 const mx=-1.9,my=k.T+1.7,mz=1.6;k.p(BX(.24,1.5,.24),'#4a4a5a',mx,k.T+.7,mz-.4);k.p(new THREE.CylinderGeometry(1.15,.32,2.5,14,1,true),V('#f07a24').clone(),mx,my,mz+.5,PI/2+.12).material.side=THREE.DoubleSide;k.p(TO(1.15,.1,6,18),'#fbf8f0',mx,my-.15,mz+1.74,.12);k.p(CY(.36,.36,.9,10),'#fbf8f0',mx,my+.18,mz-1.1,PI/2+.12);k.p(BX(.16,.7,.24),'#4a4a5a',mx,my-.5,mz-.9);k.c(mx,k.T,mz+.2,1.4,2.8,3);
 k.p(RB(2.5,2.05,.12),'#8a5a32',2.65,2.05,F+.06);k.p(BX(2.26,1.82,.06),'#d8a868',2.65,2.05,F+.11);const P=[[-.8,.55],[.1,.68],[.85,.4],[-.5,-.15],[.45,-.1],[-.85,-.62],[.05,-.6],[.8,-.6]];P.forEach(([x,y],i)=>k.p(BX(.42,.34,.03),['#fbf8f0','#fff3a8','#c8e0f0'][i%3],2.65+x,2.05+y,F+.15,0,0,(i%3-1)*.12));
 for(const[a,b]of[[0,3],[0,1],[1,4],[2,4],[3,4],[3,5],[4,6],[4,7],[1,2]]){const[x,y]=P[a],[u,v]=P[b],l=Math.hypot(u-x,v-y);k.p(BX(l,.035,.02),'#d02828',2.65+(x+u)/2,2.05+(y+v)/2,F+.18,0,0,Math.atan2(v-y,u-x))}for(const[x,y]of P)k.p(CY(.05,.05,.05,6),'#d02828',2.65+x,2.05+y,F+.19,PI/2);
 for(const[x,z,w,r,h]of[[5.4,4.3,2.6,-.12,1.9],[-5.3,4.3,2.6,.14,1.7]])k.stake('TRUST THE PLAN.',x,z,w,r,h)}
/* Guy: "(Guy renders in. He has between nine and fourteen fingers.)" "(Guy buffers.)" So does the house. */
{const k=by.guy;k.paint({wall:'#c4c4c4',trim:'#a4a4a4',door:'#a4a4a4',frame:'#dcdcdc',plinth:'#a4a4a4'});k.rm('pot','umb','awn','flw','box');
 const n=.62;for(let i=0;i<4;i++)for(let j=0;j<6;j++){if((i===0&&(j===1||j===4||j===5))||(i===1&&j===5))continue;k.p(BX(n,n,.1),(i+j)%2?'#181818':'#ff30e0',k.W/2-.02-n*(3.5-i),.62+n*j,F+.06)}for(let i=0;i<5;i++)for(let j=0;j<6;j++){if((i===4&&j%2)||(i===3&&j===5))continue;k.p(BX(.1,n,n),(i+j)%2?'#ff30e0':'#181818',k.W/2+.06,.62+n*j,F-.31-n*i)}
 for(let i=0;i<10;i++){const a=i*TAU/10,c=Math.round(70+i*18).toString(16).padStart(2,'0');k.p(SP(.3-.012*(9-i),10,7),V('#'+c+c+c,'g'),-1.6+Math.sin(a)*1.3,k.P+1.95+Math.cos(a)*1.3,F-.35)}k.p(TO(1.3,.07,5,24),'#a4a4a4',-1.6,k.P+1.95,F-.35);k.p(BX(.16,.9,.16),'#a4a4a4',-1.6,k.P+.25,F-.35);
 const x=-4.7,z=4,y=k.G(x,z),sk='#f0c4a8';k.p(CY(.44,.5,.75,12),'#8a8a8a',x,y+.3,z);k.p(CY(.4,.42,.4,12),sk,x,y+.8,z);k.p(RBOX(1.7,1.15,.55,.14),sk,x,y+1.45,z);for(let i=0;i<11;i++){const u=i-5,a=u*.13,l=1+.35*Math.cos(u*.32)+(i%3)*.08;k.p(cap(.115,l,3,8),sk,x+u*.155+Math.sin(a)*l*.55,y+1.95+Math.cos(a)*l*.55,z,0,0,-a)}k.p(cap(.15,.6,3,8),sk,x-1.05,y+1.5,z,0,0,.9);k.c(x,y,z,1.2,2.2,.6)}
/* Big Merv: everything is too big for him to notice. "I will go curl up by something warm." */
{const k=by.merv;k.paint({wall:'#dc6a58',trim:'#8a3028',door:'#6a3028',shut:'#8a3028'});k.rm('pot','umb','awn','flw','box');
 for(let i=0;i<7;i++){const u=(i-3)/3,h=1.75-Math.abs(u)*.55;k.p(CO(.52,h,6),'#8a3028',u*3.6,k.P+h/2-.15,0,0,.5,-u*.3);if(i%2)k.p(CO(.4,h*.7,6),'#a84038',u*3.6,k.P+h*.35-.1,2.2,.25,.2,-u*.3)}
 const x=k.W/2+1.25,z=-.4,b=k.G(x,z)-.4,c='#a86050',t=k.H+3.4;k.p(BX(2.4,3.2-b,2.6),c,x,(3.2+b)/2,z);k.p(BX(1.75,t-3,1.9),c,x-.2,(t+3)/2,z);k.p(BX(2.1,.35,2.25),'#fbf8f0',x-.2,t+.1,z);k.p(BX(1.2,.2,1.35),V('#ff8a30','g'),x-.2,t+.26,z);
 let q=3;const R=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<22;i++){const y=.3+R()*(t-.8),lo=y<3;k.p(BX(.5,.22,.06),R()<.5?'#8a4638':'#c47a68',x-(lo?0:.2)+(R()-.5)*(lo?1.7:1.1),y,z+(lo?1.3:.95))}k.p(EX([[-.62,0],[.62,0],[.62,.95],[.32,1.35],[-.32,1.35],[-.62,.95]],.06),'#241410',x,k.G(x,z+1.3)-.05,z+1.3);for(const[a,h,r]of[[-.25,.6,.25],[.1,.85,.3],[.33,.5,.2]])k.p(CO(r,h,6),V(a>0?'#ffb030':'#ff7a20','g'),x+a,k.G(x,z+1.4)+h/2,z+1.42);
 k.c(x,b,z,2.4,3.2-b,2.6);k.c(x-.2,3.2,z,1.75,t-3,1.9);
 for(const[bx,bz,r]of[[2.35,3.8,.18],[3.5,4.0,-.12]]){const y=k.G(bx,bz)-.04;k.p(RBOX(.82,1.5,.86,.14),'#6a3a22',bx,y+.75,bz,0,r);k.p(RBOX(.86,.56,1.5,.14),'#6a3a22',bx+Math.sin(r)*.4,y+.34,bz+.4,0,r);k.p(BX(.94,.14,1.6),'#2a1a14',bx+Math.sin(r)*.4,y+.07,bz+.38,0,r);k.p(BX(.9,.16,.92),'#fbf0e0',bx,y+1.45,bz,0,r);k.c(bx,y,bz+.3,.85,1.5,1.5,r)}}
/* Piper: "Shh. Something's watching. Oh, it's you." "Writing that down." */
{const k=by.piper;k.paint({wall:'#8cc870',trim:'#3a7a30',door:'#6a5a3a',shut:'#3a7a30',frame:'#fbf4dc',deck:'#8a6a42'});k.rm('pot','umb');
 const x=-2.9,z=1.2,y=k.T;for(let i=0;i<3;i++){const a=i*TAU/3+.5;k.p(CY(.07,.07,1.9,6),'#6a5a3a',x+Math.sin(a)*.5,y+.85,z+Math.cos(a)*.5,-Math.cos(a)*.5,0,Math.sin(a)*.5)}k.p(BX(.6,.25,.6),'#6a5a3a',x,y+1.8,z);
 for(const s of[-1,1]){k.p(CY(.62,.42,1.5,14),'#2f3a34',x+s*.62,y+2.35,z+.55,PI/2);k.p(CY(.36,.4,1.1,12),'#2f3a34',x+s*.62,y+2.35,z-.7,PI/2);k.p(CY(.54,.54,.06,14),'#8ad8f0',x+s*.62,y+2.35,z+1.3,PI/2);k.p(TO(.6,.07,5,16),'#58a848',x+s*.62,y+2.35,z+1.3)}k.p(BX(.8,.3,.6),'#2f3a34',x,y+2.4,z-.1);k.c(x,y,z+.2,2,3,2.4);
 const lx=3.15,ly=5.05,lz=F+.12;k.p(new THREE.SphereGeometry(.85,14,6,0,TAU,0,PI/2),'#e03828',lx,ly,lz,PI/2,0,0,[1,.7,1.15]);k.p(SP(.42,10,7),'#202020',lx,ly+1,lz+.12);k.p(BX(.07,1.9,.08),'#202020',lx,ly,lz+.57);for(const[a,b]of[[-.42,.4],[.42,.4],[-.45,-.25],[.45,-.25]])k.p(SP(.15,7,5),'#202020',lx+a,ly+b,lz+.42);for(const s of[-1,1]){for(const h of[-.45,.05,.5])k.p(BX(.45,.07,.07),'#202020',lx+s*.95,ly+h,lz+.08,0,0,s*h*.7);k.p(BX(.05,.5,.05),'#202020',lx+s*.22,ly+1.5,lz+.15,0,0,-s*.4)}
 k.p(CY(.05,.05,3,6),'#c98a52',4.95,k.G(4.95,3.5)+1.5,3.5,0,0,-.18);{const y=k.G(4.95,3.5)+3.1;k.p(TO(.55,.06,5,16),'#c0c8d0',5.32,y+.4,3.5);k.p(new THREE.ConeGeometry(.52,1.2,9,2,true),NET,5.32,y+.4,2.95,-PI/2)}
 k.stake("SOMETHING'S WATCHING.",-5.4,4.4,2.5,.12,1.2,'#6a4426')}
/* The house in the creek (a landmark, nobody's home): it has a waterline, and what the water left on it. */
{const k=by.creek;k.paint({wall:'#a8d0cc',trim:'#3f7f7a',door:'#e8c058',shut:'#3f7f7a',frame:'#f0ead8'});k.rm('pot','umb','awn','flw','box');gable(k,2,'#4f8a5a','#a8d0cc');
 k.p(BX(k.W+.06,1.5,5.66),WM('#6f9c86'),0,1.05,0);for(let i=0;i<16;i++){const x=-4.3+i*.57;if(Math.abs(x)<1.25)continue;k.p(SP(.3,7,5),'#4f8a5a',x,1.75+(i%3)*.07,F+.04,0,0,0,[1.15,.55+(i%2)*.3,.25])}
 for(const[x,z,s]of[[-2.6,1.7,.75],[1.4,1.2,.95],[3.1,2.1,.6]]){const a=Math.atan2(2,3.32),y=k.H+.24+2*(1-z/3.32)+.2;k.p(CY(s,s,.07,12),'#4caf50',x,y,z,a);if(s>.7){k.p(SP(.26,8,6),'#ffb3d1',x,y+.16,z,a);k.p(CO(.36,.22,7),'#ff8ab8',x,y+.12,z,PI+a)}}
 const x=3.5,z=3.6,y=k.G(x,z);for(let i=0;i<3;i++)k.p(CY(.02,.05,3.6,6),['#8a5a32','#3a2a1a','#c98a52'][i],x-.25+i*.3,y+1.6,z-.3,-.18,0,-.1+i*.12);k.p(CY(.3,.24,.5,10),'#2f6fdb',x+.75,y+.22,z+.1)}
/* ---- take out the generic pieces the houses above dropped, then what is left bakes as before ---- */
{const kind=(k,x,y,z,s)=>{const W=k.W,H=k.H;if(y>H+.3){if(Math.abs(Math.abs(x)-(W/2-.8))<.12&&Math.abs(z-2)<.12)return'pot';if(Math.abs(x)<.15&&Math.abs(z)<.15&&s<3)return'umb';return''}
  if(z<2.7)return'';if(Math.abs(x)<.2&&y>3.4&&y<4.4&&Math.abs(z-3)<.6&&s>2.2)return'awn';if(y<.9&&Math.abs(Math.abs(x)-(W/2-.4))<.1&&Math.abs(z-3.7)<.1)return'bush';if(Math.abs(y-1.28)<.05&&Math.abs(z-3.08)<.05)return'flw';
  if(H>5&&Math.abs(z-4.05)<.05&&y>3.5&&y<4.4)return'brail';if(Math.abs(x-1.9)<.05&&Math.abs(z-4.8)<.05&&y<.8)return'mpost';return''};
 for(const k of K)for(const o of k.g.children.slice())if(o.isMesh&&o.userData.hq&&k.drop.has(o.userData.hq))k.g.remove(o);
 const c=new THREE.Vector3(),z=new THREE.Vector3(),done=(cx,cy,cz,s)=>{const i=near(cx,cz);if(i<0)return false;const k=K[i],h=HOUSES[i],r=h.g.rotation.y,dx=cx-h.x,dz=cz-h.z,q=kind(k,dx*Math.cos(r)-dz*Math.sin(r),cy-h.g.position.y,dx*Math.sin(r)+dz*Math.cos(r),s);return!!q&&k.drop.has(q)};
 for(const k of K)for(const o of k.g.children.slice()){if(!o.isMesh||o.userData.hq!==''||o.geometry.type!=='SphereGeometry'&&o.geometry.type!=='CylinderGeometry')continue;if(!k.old.has(o))continue;o.getWorldPosition(c);o.geometry.boundingBox.getSize(z);if(done(c.x,c.y,c.z,Math.max(z.x,z.y,z.z)))k.g.remove(o)}
 for(const M of world.children){const ch=M.userData&&M.userData.bk&&M.userData.chunks;if(!ch||!M.geometry.index)continue;const keep=ch.filter(q=>{q.box.getCenter(c);q.box.getSize(z);return!done(c.x,c.y,c.z,Math.max(z.x,z.y,z.z))});if(keep.length===ch.length)continue;
  const ix=M.geometry.index.array,out=new ix.constructor(keep.reduce((a,q)=>a+q.n,0));let o=0;for(const q of keep){out.set(ix.subarray(q.s,q.s+q.n),o);q.s=o;o+=q.n}M.geometry.setIndex(new THREE.BufferAttribute(out,1));M.userData.chunks=keep;if(!keep.length)M.visible=false}}
}catch(e){console.error('homes: '+(e&&e.stack||e))}
