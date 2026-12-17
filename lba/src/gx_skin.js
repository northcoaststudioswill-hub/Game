/* gx_skin.js: graphics swarm (fortieth pass). Ours. */
/* =====================================================================
   THE SKIN PASS: how the 42 are drawn (not how they move). Everything in this file is ours; roster.js and the fighter's look data are not touched.
   The bodies were sound but read as grey-box primitives: flat colour, box feet, a triangle for a cap bill, ring fingers. This file finishes them like toys:
   1. one toy material for every character (a soft two-tone ramp instead of plain Lambert, and the rim light they had), kept apart from the rooms' materials;
   2. cloth drawn on a canvas and wrapped round the trunk (weave, pinstripe, gingham, fleece, fur, scales; collars, plackets, stitching), one texture per character, cached;
   3. softer shapes where the corners showed: bevelled boxes, a shaped shoe with a sole, a curved cap bill, a mitten hand with a real thumb, covered knees;
   4. a painted sheen on hair, baked into the vertex colours (no cost per frame);
   5. buildChar is wrapped: the body comes out already folded into one mesh per joint, so the game, the portraits and the test gallery all draw the same thing.
   Cost: no lights, no extra passes, nothing per frame. Draws per character are the same or lower than before (measured in the README).
   ===================================================================== */
const GXS={on:true,cloth:true};
if(typeof location!=='undefined'&&/[?&]gxs=0/.test(location.search))GXS.on=false; /* ?gxs=0 on the page or the test gallery: the bodies as they were, for a before and after */

/* ---- 1. the toy material ---- */
/* A soft ramp: the lit side comes up to full quickly and holds, the turn into shade is a short soft band. Lambert's own slope is kept at a fifth so round things still read round.
   Nothing wraps past the terminator, so a shadow map (the lights lane) has nothing new to fight with. */
function gxsToon(m){if(m.userData.gxs)return m;m.userData.gxs=1;const ph=!!m.isMeshPhongMaterial,chunk=ph?'lights_phong_pars_fragment':'lights_lambert_pars_fragment';
 m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <'+chunk+'>',T3.ShaderChunk[chunk].replace('float dotNL = saturate( dot( geometry.normal, directLight.direction ) );','float gxD=dot(geometry.normal,directLight.direction);float dotNL=mix(saturate(gxD),smoothstep(0.0,0.46,gxD)*0.9,0.8);'))
  .replace('#include <output_fragment>','float gxV=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),rimK=gxV*gxV*gxV;outgoingLight+=rimK*(vec3(.24,.23,.2)+diffuseColor.rgb*.42)*(.3+.7*smoothstep(-.3,.5,normal.y));outgoingLight*=1.0-.4*smoothstep(.66,.9,gxV);\n#include <output_fragment>')};
 m.customProgramCacheKey=()=>ph?'gxsP':'gxsL';return m}
const GXS_M=new WeakMap();
function gxsMat(m){if(m.userData.gxs||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial))return m;let t=GXS_M.get(m);if(!t){t=gxsToon(m.clone());GXS_M.set(m,t)}return t}
const GXS_VCM=gxsToon(new T3.MeshLambertMaterial({vertexColors:true})),GXS_VCD=gxsToon(new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide}));

/* ---- shapes ---- */
/* limbs were ten-sided and it showed at the knee, where a ball meets the tube: fourteen now. Paid for below by drawing beads and buttons with far fewer triangles than a head. */
gLimb=function(r0,r1,len,b,flat){const k='L'+[r0,r1,len,b||0].map(v=>v.toFixed(3)).join('_')+(flat?'f':'');if(GEO[k])return GEO[k];const pts=[new T3.Vector2(.001,-len-r1*.7),new T3.Vector2(r1*.8,-len-r1*.4)];
 for(let i=10;i>=0;i--){const t=i/10;pts.push(new T3.Vector2(lerp(r0,r1,t)+(b||0)*Math.sin(Math.pow(t,.8)*Math.PI)*r0,-t*len))}if(flat)pts.push(new T3.Vector2(r0*.86,r0*.16),new T3.Vector2(.001,r0*.3));else pts.push(new T3.Vector2(r0*.8,r0*.45),new T3.Vector2(.001,r0*.7));return GEO[k]=new T3.LatheGeometry(pts,14)};
function gxsBead(){return GEO.gxbead||(GEO.gxbead=new T3.SphereGeometry(1,9,6))}
function gxsMid(){return GEO.gxmid||(GEO.gxmid=new T3.SphereGeometry(1,12,8))}
/* one normal per place, so a bent box shades as one soft thing instead of six flat ones */
function gxsSmooth(g){g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,acc={};
 for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*1e4)+'_'+Math.round(p.getY(i)*1e4)+'_'+Math.round(p.getZ(i)*1e4),a=acc[k]||(acc[k]=[0,0,0]);a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i)}
 for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*1e4)+'_'+Math.round(p.getY(i)*1e4)+'_'+Math.round(p.getZ(i)*1e4),a=acc[k],l=Math.hypot(a[0],a[1],a[2])||1;n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}return g}
/* a box with its edges taken off: 44 triangles, where the old corner was 12 and looked it */
function gxsBevel(){if(GEO.gxb)return GEO.gxb;const g=new T3.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,e=.36,q=v=>Math.abs(v)>.4?Math.sign(v)*.5:Math.sign(v)*e;
 for(let i=0;i<p.count;i++){let x=q(p.getX(i)),y=q(p.getY(i)),z=q(p.getZ(i));const ax=Math.abs(x)>.4,ay=Math.abs(y)>.4,az=Math.abs(z)>.4,nf=ax+ay+az;
  /* a point on two or three faces at once is on an edge or a corner: pull it in */if(nf>=2){const k=nf===3?.9:.94;if(ax)x*=k;if(ay)y*=k;if(az)z*=k}p.setXYZ(i,x,y,z)}
 return GEO.gxb=gxsSmooth(g)}
/* a shoe: round at the heel, wider at the ball, the toe lower than the laces, flat underneath. Sits in the same box the old foot did. */
function gxsShoe(){if(GEO.gxshoe)return GEO.gxshoe;const g=new T3.BoxGeometry(1,1,1,4,3,8),p=g.attributes.position,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 for(let i=0;i<p.count;i++){let x=p.getX(i)*2,y=p.getY(i),z=p.getZ(i)*2;const t=z*.5+.5,m=Math.max(Math.abs(x),Math.abs(z)),l=Math.hypot(x,z)||1,k=.72;
  /* the plan: a square pushed most of the way to a circle */x+=(x/l*m-x)*k;z+=(z/l*m-z)*k;x*=.8+.2*ss(0,.62,t);
  /* the top: full height over the ankle, falling to the toe; and rounded across */const h=1-.46*ss(.5,1,t),yl=y+.5;if(yl>.05){y=-.5+yl*h;if(yl>.9)x*=.74,z=z*.93+.02;else if(yl>.6)x*=.96}else{x*=.94;z*=.97}
  p.setXYZ(i,x*.5,y,z*.5)}
 return GEO.gxshoe=gxsSmooth(g)}
/* the back of a hand: a pebble, not a block */
function gxsPalm(){return GEO.gxpalm||(GEO.gxpalm=gxsSmooth(roundBox(1,1,1,.5)))}
/* a cap bill: a rounded tongue, bowed down at the sides. Tip to +z. (It was a triangle, turned thirty degrees off.) */
function gxsBill(){if(GEO.gxbill)return GEO.gxbill;const g=new T3.CylinderGeometry(1,1,1,14,1,false,-Math.PI/2,Math.PI),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setXYZ(i,x,p.getY(i)-1.5*x*x-.5*z*z,z*1.45-.5)}g.computeVertexNormals();return GEO.gxbill=g}

/* ---- 4. hair sheen: which pieces on a head are hair ---- */
const GXS_HAIRC={will:['#9a5a2c','#c88848'],erin:['#b84828','#e87848'],marcus:['#704828']};
function gxsHairSet(c){const L=(typeof lookOf==='function'?lookOf(c):c.look),s={},add=h=>{if(h)s[new T3.Color(h).getHex()]=1};
 if(L.hc&&L.hair!=='bald'){add(L.hc);add(shade(L.hc,.9));add(shade(L.hc,.85));add(shade(L.hc,.7))}else if(L.hc){add(L.hc);add(shade(L.hc,.9));add(shade(L.hc,.85))}add(L.beardc);(GXS_HAIRC[c.id]||[]).forEach(add);return s}

/* ---- 2. cloth ---- */
/* GXS_CLOTH: what the shirt is made of. p: heather (a tee), twill (work cloth), pin (a suit), poplin (a dress shirt), fleece (a hoodie), track (a tracksuit), gingham, check, pique (a polo),
   weave (a robe), dots, grid, fur, scale. Ours, chosen from who they are in the roster bible:
   the kings and the mayor wear a pinstripe; Ratchet's sport coat is as loud as he is; June's shirt is a kitchen gingham; the road men and the dome guard wear a pressed uniform shirt;
   the two content men and Byron wear fleece; Corbin and Desmond are in tracksuits with piping; the Feed is a spreadsheet, so its robe has cells; the oracles' robes carry a few stars. */
const GXS_CLOTH={will:{p:'heather'},erin:{p:'weave',vine:1},marcus:{p:'twill',placket:1},bibi:{p:'pin'},mama:{p:'heather'},corbin:{p:'track',pipe:'#f8f8f8'},derek:{p:'twill'},gasguy:{p:'twill',placket:1},
 nexx:{p:'fleece'},ranger:{p:'twill',placket:1,flaps:1},gvir:{p:'poplin',placket:1},elder:{p:'weave'},oracle:{p:'weave',stars:'#9ffcff'},kael:{p:'twill',yoke:1},bobbys:{p:'heather'},byron:{p:'fleece'},ruby:{p:'fleece'},
 algo:{p:'weave'},zeke:{p:'heather'},june:{p:'gingham'},brick:{p:'twill',placket:1},gary:{p:'twill'},glenn:{p:'pin'},trish:{p:'heather'},vern:{p:'twill',placket:1},desmond:{p:'track',pipe:'#ffffff'},volt:{p:'fleece'},
 hank:{p:'twill',placket:1,flaps:1},todd:{p:'twill',placket:1,flaps:1},pappy:{p:'pin',placket:1},mort:{p:'weave',stars:'#d8b040'},edric:{p:'poplin',placket:1},ratchet:{p:'check'},kyron:{p:'pique',placket:2},saphhy:{p:'dots'},feed:{p:'grid'},
 louie:{p:'fur'},beef:{p:'fur'},thorn:{p:'scale'},merv:{p:'scale'}};
function gxsRnd(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
/* the trunk unrolled: 512 across is once round (the middle is the chest, the two ends meet down the spine), 256 up is waist to neck */
function gxsClothTex(c,kind,top,top2){const D=GXS_CLOTH[c.id]||{p:kind==='dog'?'fur':kind==='shell'?'scale':'heather'},p=D.p;
 const cv=document.createElement('canvas');cv.width=512;cv.height=256;const g=cv.getContext('2d'),R=gxsRnd(c.ix*7919+17),hx=parseInt(top.slice(1),16),lum=((hx>>16&255)*.3+(hx>>8&255)*.6+(hx&255)*.1)/255,
  dk=(a)=>'rgba(0,0,0,'+a+')',lt=(a)=>'rgba(255,255,255,'+a+')',ink=lum>.3?dk:lt,Y=v=>256*(1-v);
 g.fillStyle=top;g.fillRect(0,0,512,256);
 const speck=(n,a,w,h)=>{for(let i=0;i<n;i++){g.fillStyle=R()<.5?dk(a):lt(a*(lum>.6||lum<.2?.6:1.2));g.fillRect(R()*512,R()*256,w,h)}};
 if(p==='heather')speck(2600,.07,2,1);
 else if(p==='twill'){g.strokeStyle=ink(.055);g.lineWidth=1;for(let x=-256;x<512;x+=5){g.beginPath();g.moveTo(x,256);g.lineTo(x+256,0);g.stroke()}speck(500,.04,2,2)}
 else if(p==='pin'){g.fillStyle=lum>.5?dk(.16):lt(.26);for(let x=6;x<512;x+=16)g.fillRect(x,0,1.6,256);speck(400,.03,2,2)}
 else if(p==='poplin'){g.fillStyle=dk(.05);for(let x=3;x<512;x+=8)g.fillRect(x,0,1,256)}
 else if(p==='fleece'){speck(1800,.06,3,3);/* the ribbed band at the waist */g.fillStyle=dk(.14);g.fillRect(0,Y(.09),512,256);g.fillStyle=dk(.14);for(let x=0;x<512;x+=6)g.fillRect(x,Y(.09),2,256)}
 else if(p==='track'){speck(300,.03,2,2);const pc=D.pipe||'#ffffff';/* piping: down each side and across the shoulders */g.fillStyle=pc;[128,384].forEach(x=>{g.fillRect(x-9,0,5,256);g.fillRect(x+4,0,5,256)});g.fillStyle=dk(.12);g.fillRect(0,Y(.08),512,256)}
 else if(p==='gingham'){g.fillStyle=lt(.5);for(let x=0;x<512;x+=32)g.fillRect(x,0,16,256);for(let y=0;y<256;y+=32)g.fillRect(0,y,512,16)}
 else if(p==='check'){g.fillStyle=dk(.13);for(let x=0;x<512;x+=32)g.fillRect(x,0,14,256);for(let y=0;y<256;y+=32)g.fillRect(0,y,512,14);g.fillStyle=lt(.35);for(let x=22;x<512;x+=32)g.fillRect(x,0,1.6,256);for(let y=22;y<256;y+=32)g.fillRect(0,y,512,1.6)}
 else if(p==='pique'){g.fillStyle=dk(.06);for(let y=0;y<256;y+=4)for(let x=(y/4%2)*2;x<512;x+=4)g.fillRect(x,y,2,2)}
 else if(p==='weave'||p==='grid'){g.fillStyle=ink(.05);for(let y=0;y<256;y+=3)g.fillRect(0,y,512,1);/* folds: a robe hangs in soft pleats */for(let i=0;i<16;i++){const x=i*32+R()*10,gr=g.createLinearGradient(x-9,0,x+9,0);gr.addColorStop(0,dk(0));gr.addColorStop(.5,dk(.13));gr.addColorStop(1,dk(0));g.fillStyle=gr;g.fillRect(x-9,Y(.8),18,256)}
  if(p==='grid'){/* the Feed: cells */g.strokeStyle=(top2||'#ffffff');g.globalAlpha=.6;g.lineWidth=1.5;for(let x=0;x<=512;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,256);g.stroke()}for(let y=10;y<256;y+=20){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke()}g.globalAlpha=1;g.fillStyle=lt(.2);for(let i=0;i<22;i++)g.fillRect(Math.floor(R()*16)*32+4,10+Math.floor(R()*12)*20+7,8+R()*14,5)}
  if(D.stars){g.fillStyle=D.stars;for(let i=0;i<26;i++){const x=R()*512,y=Y(.1+R()*.7),r=1.2+R()*1.6;g.globalAlpha=.5+R()*.4;g.beginPath();g.moveTo(x,y-r*2);g.lineTo(x+r*.6,y-r*.6);g.lineTo(x+r*2,y);g.lineTo(x+r*.6,y+r*.6);g.lineTo(x,y+r*2);g.lineTo(x-r*.6,y+r*.6);g.lineTo(x-r*2,y);g.lineTo(x-r*.6,y-r*.6);g.fill()}g.globalAlpha=1}
  if(D.vine){/* Erin: a vine stitched round the yoke */g.strokeStyle=top2||'#c0a8f0';g.lineWidth=2;g.beginPath();for(let x=0;x<=512;x+=4){const y=Y(.83)+Math.sin(x/512*Math.PI*16)*4;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.fillStyle=top2||'#c0a8f0';for(let x=8;x<512;x+=32){g.beginPath();g.ellipse(x,Y(.83)-7,5,2.6,-.7,0,6.3);g.fill();g.beginPath();g.ellipse(x+16,Y(.83)+7,5,2.6,.7,0,6.3);g.fill()}}}
 else if(p==='dots'){g.fillStyle=top2||lt(.6);for(let y=10;y<256;y+=26)for(let x=(Math.round(y/26)%2)*16+6;x<512;x+=32){g.beginPath();g.arc(x,y,4.5,0,6.3);g.fill()}}
 else if(p==='fur'){/* short strokes lying downward, lighter and darker than the coat */g.lineCap='round';for(let i=0;i<1500;i++){const x=R()*512,y=R()*256,l=5+R()*8;g.strokeStyle=R()<.5?dk(.07):lt(.16);g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*3,y+l);g.stroke()}
  if(D.spot){/* Beef: a brown saddle patch on the back, the colour of his ears */g.fillStyle=c.look.c2;[[0,90,70,54],[512,90,70,54],[440,170,30,22]].forEach(q=>{g.beginPath();g.ellipse(q[0],q[1],q[2],q[3],.2,0,6.3);g.fill()})}}
 else if(p==='scale'){g.strokeStyle=dk(.16);g.lineWidth=2;for(let r=0;r<11;r++)for(let x=(r%2)*16;x<=512;x+=32){g.beginPath();g.arc(x,r*24-4,16,.15,Math.PI-.15);g.stroke()}g.fillStyle=lt(.07);for(let r=0;r<11;r++)for(let x=(r%2)*16;x<=512;x+=32){g.beginPath();g.ellipse(x,r*24+2,8,4,0,0,6.3);g.fill()}}
 const cloth=kind==='human'||kind==='eye';
 if(cloth){const st=lum>.3?dk(.3):lt(.34),dash=(x0,y0,x1,y1)=>{g.strokeStyle=st;g.lineWidth=1.6;g.setLineDash([5,4]);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.setLineDash([])};
  /* side seams, and a stitched hem */if(p!=='track'&&p!=='weave'&&p!=='grid'){dash(128,Y(.86),128,256);dash(384,Y(.86),384,256)}if(p!=='fleece'&&p!=='track')dash(0,Y(.055),512,Y(.055));
  /* the collar: a ribbed band where the cloth turns in to the neck */if(p!=='weave'&&p!=='grid'){g.fillStyle=p==='heather'||p==='dots'||p==='track'?(top2||shade(top,lum>.3?.78:1.3)):shade(top,lum>.3?.8:1.28);g.fillRect(0,0,512,Y(.945));g.fillStyle=dk(.14);for(let x=0;x<512;x+=5)g.fillRect(x,0,1.5,Y(.945));g.fillStyle=dk(.2);g.fillRect(0,Y(.945),512,1.5)}
  else{g.fillStyle=top2||shade(top,1.3);g.fillRect(0,Y(.925),512,4);g.fillRect(0,0,512,Y(.965))}
  if(D.yoke){g.strokeStyle=st;g.lineWidth=1.6;g.setLineDash([5,4]);g.beginPath();g.moveTo(0,Y(.8));g.quadraticCurveTo(128,Y(.86),256,Y(.78));g.quadraticCurveTo(384,Y(.86),512,Y(.8));g.stroke();g.setLineDash([])}
  if(D.placket){/* a button band down the front, stitched both sides, with buttons */const y1=D.placket===2?Y(.62):256;g.fillStyle=lt(lum>.6?.0:.07);g.fillRect(247,Y(.945),18,y1-Y(.945));g.fillStyle=dk(.07);g.fillRect(247,Y(.945),18,y1-Y(.945));dash(248,Y(.945),248,y1);dash(264,Y(.945),264,y1);
   const bc=lum>.6?'#8a8a94':'#f4f0e4';for(let v=D.placket===2?.66:.14;v<.92;v+=D.placket===2?.12:.155){g.fillStyle=dk(.3);g.beginPath();g.arc(256.6,Y(v)+1,4.2,0,6.3);g.fill();g.fillStyle=bc;g.beginPath();g.arc(256,Y(v),3.8,0,6.3);g.fill();g.fillStyle=dk(.45);g.fillRect(254.5,Y(v)-.6,1.2,1.2);g.fillRect(256.6,Y(v)-.6,1.2,1.2)}}
  if(D.flaps)[-1,1].forEach(q=>{/* two stitched pocket flaps, a uniform shirt */const x=256+q*52,y=Y(.7);g.fillStyle=dk(.08);g.beginPath();g.moveTo(x-20,y);g.lineTo(x+20,y);g.lineTo(x+20,y+10);g.lineTo(x,y+17);g.lineTo(x-20,y+10);g.fill();g.strokeStyle=st;g.lineWidth=1.4;g.setLineDash([4,3]);g.beginPath();g.moveTo(x-20,y);g.lineTo(x+20,y);g.lineTo(x+20,y+10);g.lineTo(x,y+17);g.lineTo(x-20,y+10);g.closePath();g.stroke();g.setLineDash([]);g.fillStyle=lum>.6?'#8a8a94':'#f4f0e4';g.beginPath();g.arc(x,y+10,2.6,0,6.3);g.fill()})}
 /* painted shade: under the arms and in at the waist, a little light on the chest and the shoulder blades. Cheap, and it is most of why a toy looks finished. */
 [128,384].forEach(x=>{const r=g.createRadialGradient(x,Y(.62),4,x,Y(.62),86);r.addColorStop(0,dk(.2));r.addColorStop(1,dk(0));g.fillStyle=r;g.fillRect(x-90,0,180,256)});
 {const w=g.createLinearGradient(0,Y(.3),0,256);w.addColorStop(0,dk(0));w.addColorStop(1,dk(.16));g.fillStyle=w;g.fillRect(0,Y(.3),512,256);[256,0,512].forEach(x=>{const r=g.createRadialGradient(x,Y(.68),4,x,Y(.68),80);r.addColorStop(0,lt(lum>.6?.1:.09));r.addColorStop(1,lt(0));g.fillStyle=r;g.fillRect(x-90,0,180,256)})}
 const t=new T3.CanvasTexture(cv);t.encoding=T3.sRGBEncoding;t.anisotropy=4;t.wrapS=T3.RepeatWrapping;return t}

/* ---- 3 and 5. finishing a body ---- */
function gxsFinish(ch){const J=ch.J,c=ch.c,kind=ch.kind,R=ch.root,box=gBox(),sph=gSph(),metal=kind==='robot';
 /* the trunk gets its cloth. Its v runs with height (the lathe's own ran with the count of rings, which bunches on the bellied). */
 if(GXS.cloth&&J.spine&&kind!=='robot'){const t=J.spine.children[0];if(t&&t.isMesh&&t.geometry.type==='LatheGeometry'&&!t.material.map){const p=t.geometry.attributes.position,uv=t.geometry.attributes.uv;let y0=1e9,y1=-1e9;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<y0)y0=y;if(y>y1)y1=y}
   for(let i=0;i<p.count;i++)uv.setY(i,(p.getY(i)-y0)/(y1-y0));uv.needsUpdate=true;const top='#'+t.material.color.getHexString(),L=typeof lookOf==='function'?lookOf(c):c.look;
   const m=gxsToon(new T3.MeshLambertMaterial({map:gxsClothTex(c,kind,top,kind==='human'||kind==='eye'?(L.top2||''):'')}));m.side=t.material.side;t.material=m;ch.cloth=t}}
 /* the neck is a post on the shoulders, not a joint of its own: one draw fewer, which pays for the cloth */
 if(J.neck&&J.neck.children[0]&&J.neck.children[0].isMesh&&J.neck.children[0].geometry.type==='CylinderGeometry'){const n=J.neck.children[0];n.position.add(J.neck.position);J.spine.add(n)}
 /* the name and number on the back: the strip they are printed on was one size for everybody, so it stood off a slim back like a sandwich board and a belly came through the bottom of it.
    Now it is cut to the back it is on: just proud of the shirt, or of the vest or overalls where there are any. */
 if(ch.cloth)for(const d of J.spine.children){if(!(d.isMesh&&d.material.map&&d.material.transparent&&d.geometry.type==='CylinderGeometry'))continue;const P=d.geometry.parameters,profs=[];/* a hood hangs over the name: the print sits lower on a hoodie */if((typeof lookOf==='function'?lookOf(c):c.look).hood)d.position.y-=.05;
  for(const l of J.spine.children){if(!(l.isMesh&&l.geometry.type==='LatheGeometry'&&Math.abs(l.position.y)<1e-6))continue;const tp=l.geometry.attributes.position,pr=[];for(let i=0;i<tp.count;i++)if(Math.abs(tp.getX(i))<1e-4&&tp.getZ(i)<0)pr.push([tp.getY(i),-tp.getZ(i)]);pr.sort((a,b)=>a[0]-b[0]);if(pr.length>1)profs.push(pr)}
  if(!profs.length)continue;const r1=(pr,y)=>{if(y<pr[0][0]-.004||y>pr[pr.length-1][0]+.004)return 0;for(let i=1;i<pr.length;i++)if(y<=pr[i][0]){const a=pr[i-1],b=pr[i];return a[1]+(b[1]-a[1])*Math.max(0,y-a[0])/((b[0]-a[0])||1)}return pr[pr.length-1][1]},rAt=y=>{let m=0;for(const pr of profs)m=Math.max(m,r1(pr,y));return m};
  const NR=8,NC=10,v=[],uv=[],ix=[];for(let r=0;r<=NR;r++){const t=r/NR,y=P.height/2-P.height*t,rad=rAt(y+d.position.y)+.005;for(let k=0;k<=NC;k++){const th=P.thetaStart+P.thetaLength*k/NC;v.push(Math.sin(th)*rad,y,Math.cos(th)*rad);uv.push(k/NC,1-t)}}
  for(let r=0;r<NR;r++)for(let k=0;k<NC;k++){const a=r*(NC+1)+k,b=a+NC+1;ix.push(a,b,a+1,b,b+1,a+1)}const ge=new T3.BufferGeometry();ge.setAttribute('position',new T3.Float32BufferAttribute(v,3));ge.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));ge.setIndex(ix);ge.computeVertexNormals();ge.userData.gxs=1;d.geometry.dispose();d.geometry=ge}
 const hs=gxsHairSet(c);
 R.traverse(o=>{if(!o.isMesh)return;const par=o.parent,g=o.geometry,s=o.scale;
  /* feet */
  if((par===J.kL||par===J.kR)&&!metal){if(g===GEO.ft)o.geometry=gxsShoe();else if(g===box&&s.y<=.031&&s.z>=.25){/* the sole: the shoe's own outline, a touch proud of it */o.geometry=gxsShoe();s.x*=1.1;s.z*=1.05;o.position.y-=.004}}
  else if(par===J.kL||par===J.kR){if(g===GEO.ft)o.geometry=gxsShoe()}
  /* toe caps were a block stuck on the front of the foot: a rounded cap now */
  if((par===J.kL||par===J.kR)&&o.geometry===box&&o.position.z>.15&&s.y>.05){o.geometry=gxsMid();s.set(s.x*.56,s.y*.6,s.z*.8);o.position.y-=.006;o.position.z-=.012}
  /* cap bills */
  if(g===GEO['c1_1_3']&&par===J.head){o.geometry=gxsBill();o.rotation.y=o.position.z<0?Math.PI:0;s.y=Math.max(s.y,.02)}
  /* beads, buttons, studs: small round things do not need a head's worth of triangles */
  if(g===sph){const mx=Math.max(s.x,s.y,s.z);if(mx<.027)o.geometry=gxsBead();else if(mx<.05||par===J.eL||par===J.eR)o.geometry=gxsMid()}
  /* every other box big enough to see loses its corners */
  if(o.geometry===box){const mn=Math.min(s.x,s.y,s.z),mx=Math.max(s.x,s.y,s.z);if(mn>=.011&&mx>=.03)o.geometry=gxsBevel()}
  /* hair takes a sheen when it is baked */
  if(hs[o.material.color.getHex()]&&gxsUnder(o,J.head)&&!o.material.map)o.userData.sheen=1;
  o.material=gxsMat(o.material)});
 if(ch.fm&&ch.fm.isMeshLambertMaterial)ch.fm=gxsMat(ch.fm);
 /* hands: a mitten. The four fingers are one wide curl, the thumb is a proper thumb. */
 ['L','R'].forEach(sd=>{const F=J['f'+sd],P=J['p'+sd];if(!F||!P)return;const hc=P.children[0]&&P.children[0].material;if(hc)F.children.filter(o=>o.isMesh&&o.geometry.type==='TorusGeometry').forEach((o,i)=>{if(i)F.remove(o);else{o.material=hc;o.position.x=0;o.scale.z*=3.5}});/* four rings read as a coil of rope round a handle: one wide curl instead */
  /* the hole through the curl is filled with the heel of the hand, in shade: an empty hand is a fist, not a hook, and a held handle sits in flesh */if(hc)mk(gxsBead(),gxsMat(mat(shade('#'+hc.color.getHexString(),.8))),F,0,0,0,.043,.0175,.0175);
  if(P.children[0]&&P.children[0].geometry===GEO.ft){P.children[0].geometry=gxsPalm();P.children[0].scale.multiplyScalar(1.06)}
  const th=P.children[1];if(th&&th.isMesh){th.scale.set(1.25,1.45,1.5)}});
 /* knees: the ball was the same size as the two tube ends it joins and came through between their flats in scallops. A shade smaller, it only shows when the leg bends, which is its job. */
 ['kL','kR'].forEach(k=>{const o=J[k]&&J[k].children[0];if(o&&o.isMesh&&o.geometry===gSph()&&!metal){o.scale.multiplyScalar(.955);o.geometry=gxsMid()}});
 R.updateMatrixWorld(true);bake(R);R.userData.baked=1;return ch}
function gxsUnder(o,top){for(let p=o.parent;p;p=p.parent)if(p===top)return true;return false}

/* the fold, ours: the same as the one in models.js (one mesh per joint for the plain pieces), plus: it keeps colours a piece already carries (so folding twice is safe),
   and it paints the sheen into hair: a light band where the head turns over toward the top, darker underneath. Painted once, costs nothing after. */
bake=function(root){root.traverse(g=>{if(g.isMesh||g.isSprite||g.isLine)return;
 const ms=g.children.filter(o=>o.isMesh&&o.material.isMeshLambertMaterial&&!o.material.map&&!o.material.transparent&&o.material.emissive.getHex()===0&&!o.children.length);
 for(const side of[T3.FrontSide,T3.DoubleSide]){const list=ms.filter(o=>o.material.side===side);if(list.length<2&&!(list.length&&list[0].userData.sheen))continue;let n=0;
  const parts=list.map(o=>{o.updateMatrix();let ge=o.geometry.clone().applyMatrix4(o.matrix);if(ge.index){const t=ge.toNonIndexed();ge.dispose();ge=t}n+=ge.attributes.position.count;return{ge,c:o.material.color,sh:o.userData.sheen}});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let k=0;
  for(const p of parts){const cnt=p.ge.attributes.position.count,vc=p.ge.attributes.color,na=p.ge.attributes.normal.array;pos.set(p.ge.attributes.position.array,k*3);nor.set(na,k*3);
   for(let i=0;i<cnt;i++){let r=p.c.r,gg=p.c.g,b=p.c.b;if(vc){r*=vc.getX(i);gg*=vc.getY(i);b*=vc.getZ(i)}
    if(p.sh){const ny=na[i*3+1],d=(ny-.52)/.2,band=Math.exp(-d*d),f=(ny<0?1+ny*.28:1)*(1+band*.42),a=band*.085;r=r*f+a;gg=gg*f+a;b=b*f+a*.9}
    col[(k+i)*3]=r;col[(k+i)*3+1]=gg;col[(k+i)*3+2]=b}k+=cnt;p.ge.dispose()}
  const G=new T3.BufferGeometry();G.setAttribute('position',new T3.BufferAttribute(pos,3));G.setAttribute('normal',new T3.BufferAttribute(nor,3));G.setAttribute('color',new T3.BufferAttribute(col,3));G.userData.gxs=1;
  list.forEach(o=>g.remove(o));g.add(new T3.Mesh(G,side===T3.DoubleSide?GXS_VCD:GXS_VCM))}})};

/* every body that is built comes out finished */
const _gxsBuild0=buildChar;
buildChar=function(c,o){const ch=_gxsBuild0(c,o);GXS.last=ch;return GXS.on?gxsFinish(ch):ch};
/* a portrait builds a body, takes its picture and throws it away: the folded meshes are that body's own, so they go with it (the view only knew to free the lathes) */
if(typeof View!=='undefined'&&View.prototype.portraitOf){const p0=View.prototype.portraitOf;View.prototype.portraitOf=function(c,size){GXS.last=null;const r=p0.call(this,c,size),m=GXS.last;if(m)m.root.traverse(o=>{if(o.geometry&&o.geometry.userData.gxs)o.geometry.dispose()});GXS.last=null;return r}}
