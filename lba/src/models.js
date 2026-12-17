'use strict';
/* =====================================================================
   LBA models: every body is built here, new for this game.
   What a character wears (colours, hair, hat, gear) is read from their own
   look data in the roster, so each one is who they are in the fighter,
   but nothing is drawn the way the fighter draws it: these are fuller,
   PS2-ballgame bodies with painted faces, on one shared skeleton.
   BODY below (builds: belly, shoulders, hunch) is ours.
   ===================================================================== */
const T3=THREE;
const MATS={};
/* every body material gets a soft light round its edges, so limbs and folds read against each other instead of going flat. Ours. */
function rim(m){m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <output_fragment>','float rimK=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.0);outgoingLight+=rimK*(vec3(.24,.23,.2)+diffuseColor.rgb*.42);\n#include <output_fragment>')};m.customProgramCacheKey=()=>'rim';return m}
function mat(col,o){o=o||{};const k=col+'|'+(o.e||'')+(o.sh||'')+(o.op||'')+(o.ds?'d':'');if(MATS[k])return MATS[k];
 const m=rim(o.sh?new T3.MeshPhongMaterial({color:col,shininess:o.sh,specular:o.spec||0x888888}):new T3.MeshLambertMaterial({color:col}));
 if(o.e){m.emissive=new T3.Color(o.e);m.emissiveIntensity=o.ei||1}
 if(o.op){m.transparent=true;m.opacity=o.op}
 if(o.ds)m.side=T3.DoubleSide;
 return MATS[k]=m}
const GEO={};
function gSph(){return GEO.s||(GEO.s=new T3.SphereGeometry(1,18,14))}
function gBox(){return GEO.b||(GEO.b=new T3.BoxGeometry(1,1,1))}
function gCyl(rt,rb,n){const k='c'+rt+'_'+rb+'_'+(n||14);return GEO[k]||(GEO[k]=new T3.CylinderGeometry(rt,rb,1,n||14))}
function gCap(r,l){const k='k'+r.toFixed(3)+'_'+l.toFixed(3);return GEO[k]||(GEO[k]=new T3.CapsuleGeometry(r,l,4,10))}
/* a limb with some shape to it: wider where the muscle is, narrow at the joint */
function gLimb(r0,r1,len,b,flat){const k='L'+[r0,r1,len,b||0].map(v=>v.toFixed(3)).join('_')+(flat?'f':'');if(GEO[k])return GEO[k];const pts=[new T3.Vector2(.001,-len-r1*.7),new T3.Vector2(r1*.8,-len-r1*.4)];
 for(let i=10;i>=0;i--){const t=i/10;pts.push(new T3.Vector2(lerp(r0,r1,t)+(b||0)*Math.sin(Math.pow(t,.8)*Math.PI)*r0,-t*len))}if(flat)pts.push(new T3.Vector2(r0*.86,r0*.16),new T3.Vector2(.001,r0*.3));else pts.push(new T3.Vector2(r0*.8,r0*.45),new T3.Vector2(.001,r0*.7));return GEO[k]=new T3.LatheGeometry(pts,10)}
let _sw=null;function sway(parent,kind,x,y,z){const g=grp(parent,x,y,z);g.userData.sw=kind;if(_sw)_sw.push(g);return g}
function gCone(n){const k='o'+(n||10);return GEO[k]||(GEO[k]=new T3.ConeGeometry(1,1,n||10))}
function gTor(t,arc){const k='t'+t+'_'+(arc||0);return GEO[k]||(GEO[k]=new T3.TorusGeometry(1,t,8,20,arc||Math.PI*2))}
function gCapS(th){const k='h'+th;return GEO[k]||(GEO[k]=new T3.SphereGeometry(1,18,10,0,Math.PI*2,0,th))}
/* mesh helper: geometry, material, parent, position, scale, rotation */
function mk(g,m,p,x,y,z,sx,sy,sz,rx,ry,rz){const o=new T3.Mesh(g,typeof m==='string'?mat(m):m);o.position.set(x||0,y||0,z||0);
 if(sx!==undefined)o.scale.set(sx,sy===undefined?sx:sy,sz===undefined?sx:sz);if(rx||ry||rz)o.rotation.set(rx||0,ry||0,rz||0);if(p)p.add(o);return o}
function grp(p,x,y,z){const g=new T3.Group();g.position.set(x||0,y||0,z||0);if(p)p.add(g);return g}
function shade(hex,f){const c=new T3.Color(hex);if(f<1)c.multiplyScalar(f);else c.lerp(new T3.Color(0xffffff),f-1);return '#'+c.getHexString()}

/* builds, by character. belly 0..1, sh shoulders (1 = average), hunch radians, lean = slimmer limbs. Ours. */
/* who is old enough for lines round the eyes, and the eye colours that get shared out (the roster gives a few their own) */
const TOYH=1.28,EYEK=1.24;
const OLD={elder:1,pappy:1,oracle:1,mort:1,bibi:1,glenn:1,vern:1,hank:1},EYEC=['#4a2e16','#3a2414','#2f5f8e','#3f6e3c','#5c4322','#28506e','#6b4a22'];
const FEM={erin:1,mama:1,june:1,trish:1,ruby:1,saphhy:1};
const BODY={will:{sh:.98,lean:.9},erin:{sh:.86,lean:.84},marcus:{belly:.25,sh:1.12,arm:1.15},bibi:{belly:.6,sh:1.06},mama:{sh:.9,belly:.1},corbin:{sh:1.12,lean:.92,arm:1.12},
 derek:{belly:.35,sh:1.1},gasguy:{sh:.94,lean:.82,hunch:.12},nexx:{sh:.94,lean:.84},ranger:{sh:1.14,arm:1.1},gvir:{belly:.7,sh:1.1},elder:{sh:.84,lean:.8,hunch:.34},
 oracle:{sh:.96,lean:.86},kael:{sh:1.1,lean:.94,arm:1.14},bobbys:{belly:.3,sh:1.14,arm:1.12},byron:{sh:1.08,lean:.92,tall:1.13},ruby:{belly:.45,sh:.8,lean:1.18,leg:.8},
 zeke:{sh:.88,lean:.78,hunch:.1},june:{sh:.96,belly:.15,arm:1.08},brick:{sh:.98,lean:.86,w:1},gary:{sh:.96,lean:.84,w:1},glenn:{belly:.8,sh:.96},trish:{sh:.98,belly:.2,arm:1.08,hd:.88},
 vern:{belly:.6,sh:1.0,hunch:.1},desmond:{sh:1.0,lean:.8},volt:{sh:.96,lean:.86},hank:{belly:.5,sh:1.2,arm:1.18},todd:{sh:1.0,lean:.92,hunch:.08},pappy:{sh:.86,lean:.8,hunch:.4,belly:.2},
 mort:{sh:.9,lean:.84,hunch:.16},edric:{sh:.94,lean:.84},ratchet:{sh:1.0,lean:.86},kyron:{belly:.3,sh:1.22,arm:1.22},saphhy:{belly:.5,sh:.8,lean:1.18,leg:.8}};

/* ---- painted faces ---- */
/* ---- WHO THEY ARE WHEN THEY ARE JUST STANDING THERE (ours, twenty-fifth pass) ----
   Will: "keep giving more personality to all the characters. Keep improving their models."
   Every one of them stood the same way, wore the same resting face, the same black shoes and two fists. Four tables, all ours, none of them touching the fighter's look data.

   POSTURE: laid over every pose they are ever in, as long as they are upright. sp lean (+ forward, - chest out), hd chin (+ up), bx weight on one hip, arm elbows out,
   elb how bent the arms hang, wide feet apart, fid how much they fidget and ff how fast. */
const POSTURE0={};
const POSTURE={
 will:{sp:.1,hd:-.12,arm:.03,fid:.3,ff:2},erin:{sp:-.03,hd:.05,arm:.04,fid:.15,ff:1.2},marcus:{sp:-.06,hd:.08,arm:.22,wide:.1,fid:.5,ff:2.2},louie:{hd:.1,fid:.8,ff:5},bottie:{arm:.05,fid:0},
 bibi:{sp:-.1,hd:.15,arm:.1,wide:.06,fid:.1,ff:1},mama:{sp:.06,hd:-.05,bx:.05,arm:.12,elb:-.3,fid:.3,ff:2},corbin:{sp:.12,hd:.1,fid:.5,ff:3},derek:{sp:.12,hd:-.1,fid:.1,ff:.8},
 gasguy:{sp:.05,hd:-.05,arm:.22,elb:-.8,fid:.2,ff:1.5},nexx:{sp:-.04,bx:.06,hd:.12,fid:.5,ff:3},ranger:{sp:-.05,wide:.08,arm:.08,fid:.08,ff:.8},thorn:{sp:.14,hd:-.1,arm:.1,fid:.15,ff:.7},
 gvir:{sp:-.08,hd:.1,arm:.18,wide:.1,fid:.1,ff:1},elder:{hd:.1,fid:.12,ff:9},oracle:{sp:-.1,hd:.18,fid:.05,ff:.6},kael:{sp:.06,hd:-.08,arm:.15,wide:.1,fid:.1,ff:1},
 bobbys:{sp:-.02,hd:.05,arm:.2,elb:-.5,fid:.4,ff:2.5},byron:{sp:-.12,arm:.2,elb:-1.1,wide:.08,fid:.08,ff:.8},ruby:{hd:.15,arm:.25,fid:1,ff:6},
 zeke:{sp:.14,hd:-.15,fid:.4,ff:3},june:{sp:-.06,arm:.2,elb:-.8,wide:.06,fid:.15,ff:1.2},brick:{sp:-.05,arm:.22,wide:.1,bx:.04,fid:.6,ff:2.6},gary:{sp:.1,hd:-.05,fid:.03,ff:.5},
 beef:{wide:.1,hd:-.05,fid:.2,ff:1.5},cache:{bx:.05,arm:.1,fid:.5,ff:4},glenn:{sp:-.1,hd:.12,arm:.12,elb:-.3,fid:.35,ff:2},trish:{sp:.04,arm:.15,elb:-.5,fid:.22,ff:8},
 vern:{sp:.12,hd:-.08,bx:.06,fid:.05,ff:.6},desmond:{sp:.1,hd:.12,fid:.3,ff:2},volt:{sp:-.05,bx:.07,hd:.1,fid:.6,ff:3},hank:{sp:.02,wide:.1,arm:.12,fid:.08,ff:.7},
 merv:{sp:.12,hd:-.05,fid:.1,ff:.5},todd:{sp:-.08,arm:.02,fid:.16,ff:7},pappy:{fid:.12,ff:9},mort:{sp:-.08,hd:.14,arm:.05,fid:.06,ff:.7},edric:{sp:-.04,hd:.1,arm:.06,elb:-.4,fid:.1,ff:1},
 ratchet:{sp:-.02,hd:.06,arm:.18,elb:-.5,fid:.4,ff:2.4},kyron:{sp:-.1,hd:.1,arm:.24,wide:.1,fid:.3,ff:2},saphhy:{hd:.1,arm:.2,fid:.8,ff:5}};
/* FACEP: the face at rest. brow: mad, sad, up, skew (one up). lid: how far the lids hang (0 to 1). mouth: smirk, pout, o, and the ones there already (smile, grin, frown, flat).
   bags under the eyes, freckles, stubble. Only where the fighter's look does not already say. */
const FACEP={
 will:{brow:'skew',mouth:'smirk',bags:1},erin:{freckles:1},marcus:{brow:'up'},bottie:{},bibi:{brow:'mad',lid:.25,mouth:'pout'},mama:{lid:.35,bags:1,mouth:'flat'},corbin:{brow:'up',mouth:'smile'},
 derek:{lid:.45,mouth:'flat',stubble:1},gasguy:{brow:'mad',mouth:'frown',stubble:1},nexx:{brow:'skew',mouth:'smirk'},ranger:{lid:.2,mouth:'flat',stubble:1},gvir:{brow:'mad',mouth:'frown'},
 elder:{lid:.3,mouth:'smile'},oracle:{brow:'skew',lid:.4,mouth:'smirk'},kael:{brow:'mad',mouth:'flat',stubble:1},bobbys:{brow:'skew',mouth:'smirk'},byron:{brow:'mad',lid:.35,mouth:'frown'},
 ruby:{brow:'up',mouth:'o',freckles:1},zeke:{brow:'sad',bags:1,mouth:'flat'},june:{brow:'mad',mouth:'smile',freckles:1},brick:{brow:'up',mouth:'grin'},gary:{lid:.5,mouth:'flat',stubble:1},
 glenn:{brow:'up',mouth:'grin'},trish:{brow:'mad',bags:1,lid:.15,mouth:'flat'},vern:{lid:.5,mouth:'frown',bags:1},desmond:{brow:'up',mouth:'o'},volt:{brow:'skew',mouth:'grin'},
 hank:{lid:.25,mouth:'flat'},todd:{brow:'sad',mouth:'o'},pappy:{lid:.35,mouth:'smile'},mort:{brow:'skew',lid:.3,mouth:'smirk'},edric:{brow:'skew',lid:.3,mouth:'pout'},
 ratchet:{brow:'mad',mouth:'smirk'},kyron:{brow:'mad',mouth:'pout',stubble:1},saphhy:{brow:'mad',mouth:'pout',freckles:1}};
/* FXP: the face each of them pulls when it goes well (h), badly (s) or when they bear down (g), where the everybody-face (a grin, sad brows, gritted teeth) is wrong for them.
   Ours, thirty-seventh pass, read off their tags and lines: Gas Guy is still mad when he wins, Gary's whole celebration is a slightly heavier eyelid, Glenn keeps the smile on in defeat,
   Zeke's "this is fine" is a grimace, Corbin puckers, the kings and the podcast men look pleased with themselves, the Bean screams either way. */
const FXP={
 will:{h:{brow:'skew',mouth:'smirk'},s:{brow:'sad',mouth:'o'}},zeke:{h:{brow:'skew',mouth:'grin'},s:{brow:'sad',mouth:'grit'}},
 bibi:{h:{brow:'mad',mouth:'smirk',lid:.3},s:{brow:'mad',mouth:'pout'}},glenn:{s:{brow:'sad',mouth:'grin'}},
 gary:{h:{mouth:'smile',lid:.55},s:{mouth:'flat',lid:.55},g:{brow:'mad',mouth:'flat',lid:.45}},vern:{h:{mouth:'smirk',lid:.5},s:{mouth:'flat',lid:.6}},derek:{h:{mouth:'smirk',lid:.4}},
 mama:{h:{mouth:'smile',lid:.38},s:{brow:'sad',mouth:'flat',lid:.5}},trish:{h:{brow:'mad',mouth:'grin'},s:{brow:'mad',mouth:'grit'}},
 ruby:{h:{brow:'up',mouth:'open'},s:{brow:'sad',mouth:'open'}},saphhy:{h:{brow:'mad',mouth:'smirk'},s:{brow:'mad',mouth:'open'}},
 byron:{h:{brow:'skew',mouth:'smirk',lid:.35},s:{brow:'mad',mouth:'pout'}},kyron:{h:{brow:'mad',mouth:'smirk',lid:.3},s:{brow:'mad',mouth:'pout'}},
 corbin:{h:{brow:'up',mouth:'kiss'},s:{brow:'sad',mouth:'kiss'}},desmond:{s:{brow:'up',mouth:'o'}},
 edric:{h:{brow:'sad',mouth:'smirk',lid:.3},s:{brow:'sad',mouth:'flat',lid:.45}},kael:{h:{brow:'mad',mouth:'smirk'}},todd:{h:{brow:'sad',mouth:'smile'},s:{brow:'sad',mouth:'o'}},
 gvir:{h:{brow:'mad',mouth:'open'}},elder:{h:{mouth:'smile',lid:.3}},pappy:{h:{mouth:'smile',lid:.3}},oracle:{h:{brow:'skew',mouth:'smirk',lid:.35}},mort:{h:{brow:'skew',mouth:'smirk',lid:.35}},
 brick:{h:{brow:'skew',mouth:'grin'}},nexx:{s:{brow:'sad',mouth:'pout'}},volt:{s:{brow:'sad',mouth:'pout'}},ranger:{h:{mouth:'smile',lid:.2}},hank:{s:{brow:'mad',mouth:'frown'}},
 june:{h:{brow:'mad',mouth:'grin'},s:{brow:'mad',mouth:'grit'}},bobbys:{h:{brow:'up',mouth:'smirk'}},ratchet:{h:{brow:'mad',mouth:'grin'}},gasguy:{h:{brow:'mad',mouth:'grit'},s:{brow:'mad',mouth:'frown'}}};
/* SHOE: [kind, colour, sole]. sneaker (a toe cap and laces), boot (comes up the ankle), dress (shined), clog, slipper. */
const SHOE={
 will:['sneaker','#f4f4f4','#30a898'],erin:['clog','#4a9a5a','#3a7a48'],marcus:['boot','#a87840','#3a2a1c'],bibi:['dress','#141418','#0a0a0c'],mama:['sneaker','#b8b8c4','#f4f4f4'],corbin:['sneaker','#e83a5a','#f4f4f4'],
 derek:['boot','#6a5a40','#2a2a2a'],gasguy:['boot','#2a2a30','#1a1a1c'],nexx:['sneaker','#ff4aa0','#fff36a'],ranger:['boot','#5a3a22','#2a1a10'],gvir:['dress','#1a1a1e','#0a0a0c'],elder:['slipper','#8a7ab8','#5a4a88'],
 oracle:['boot','#16323c','#0a1a20'],kael:['boot','#3a3a40','#1a1a1c'],bobbys:['sneaker','#f4f4f4','#c8c8cc'],byron:['dress','#3a2418','#1a100a'],ruby:['sneaker','#ff8ac0','#ffffff'],
 zeke:['sneaker','#8a8a96','#e0a820'],june:['boot','#7a5232','#3a2a1c'],brick:['boot','#a87840','#3a2a1c'],gary:['boot','#5a5a5e','#2a2a2a'],glenn:['dress','#141418','#0a0a0c'],trish:['sneaker','#f4f4f4','#ff4a8a'],
 vern:['dress','#2a2a2e','#1a1a1a'],desmond:['sneaker','#f4f4f4','#9ae820'],volt:['sneaker','#9ae820','#141418'],hank:['boot','#6a4a2e','#2a1a10'],todd:['boot','#1a1a1e','#0a0a0c'],pappy:['slipper','#9a6a4a','#6a4a30'],
 mort:['dress','#2a1a48','#d8b040'],edric:['dress','#5a3a22','#2a1a10'],ratchet:['sneaker','#f4f4f4','#ff5a2a'],kyron:['dress','#141418','#0a0a0c'],saphhy:['sneaker','#8ad0ff','#ffffff']};
/* how open the hands hang when they are holding nothing: 0 a fist, 1 open */
const RELAX={marcus:.25,brick:.25,kael:.1,trish:.15,gasguy:.2,byron:.2,kyron:.2,bibi:.3,gvir:.2,thorn:.9,merv:.9,elder:.8,pappy:.8,ruby:.9,saphhy:.9,erin:.7,corbin:.9,desmond:.8};
function faceTex(c,kind,xp){
 const L=c.look,cv=document.createElement('canvas');
 if(kind==='robot'){/* THE VISOR (twenty-seventh pass): the robots' screens were one fixed picture. Now they blink, grin, sulk, grit and talk like everybody else's faces.
   Bottie: round eyes under a hard lid and a row of level meters for a mouth. Cache: two slots and a bar. */
  cv.width=128;cv.height=64;const g=cv.getContext('2d'),G=L.glow;g.fillStyle='#0a0c14';g.fillRect(0,0,128,64);g.fillStyle=G;g.strokeStyle=G;g.lineCap='round';
  if(c.id==='cache'){const eh=xp==='b'?3:xp==='h'?6:xp==='g'?5:10,ey=xp==='s'?26:22;g.fillRect(22,ey+(10-eh)/2,26,eh);g.fillRect(80,ey+(10-eh)/2,26,eh);if(xp==='g'){g.fillStyle='#0a0c14';g.beginPath();g.moveTo(20,18);g.lineTo(50,26);g.lineTo(50,18);g.fill();g.beginPath();g.moveTo(108,18);g.lineTo(78,26);g.lineTo(78,18);g.fill();g.fillStyle=G}
   if(xp==='h'){g.lineWidth=6;g.beginPath();g.moveTo(40,42);g.quadraticCurveTo(64,56,88,42);g.stroke()}else if(xp==='s'){g.lineWidth=6;g.beginPath();g.moveTo(46,52);g.quadraticCurveTo(64,42,82,52);g.stroke()}else if(xp==='t')g.fillRect(50,40,28,14);else g.fillRect(40,44,48,6)}
  else{if(xp==='b'){g.fillRect(23,26,26,4);g.fillRect(79,26,26,4)}else if(xp==='h'){g.lineWidth=7;[36,92].forEach(x=>{g.beginPath();g.arc(x,34,12,Math.PI*1.15,Math.PI*1.85);g.stroke()})}
   else{g.beginPath();g.arc(36,28,13,0,6.3);g.arc(92,28,13,0,6.3);g.fill();g.fillStyle='#0a0c14';if(xp==='s'){g.fillRect(20,30,90,14)}else if(xp==='g'){g.beginPath();g.moveTo(20,10);g.lineTo(52,26);g.lineTo(52,10);g.fill();g.beginPath();g.moveTo(108,10);g.lineTo(76,26);g.lineTo(76,10);g.fill()}else g.fillRect(20,12,90,12);g.fillStyle=G}
   for(let i=0;i<7;i++){const hh=xp==='t'?4+((i*5+3)%4)*5:xp==='h'?[6,9,12,14,12,9,6][i]:xp==='s'?3:6+(i%2)*5;g.fillRect(34+i*9,xp==='h'?60-hh:46,5,hh)}}
  return tex(cv)}
 cv.width=512;cv.height=256;const g=cv.getContext('2d');
 const skin=kind==='dog'?L.c:kind==='shell'?L.c:kind==='eye'?L.skin:(L.skin||'#e8b890');
 g.fillStyle=skin;g.fillRect(0,0,512,256);
 const cx=128,H=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.3);g.fill()};
 const acc=L.acc||[],has=a=>acc.indexOf(a)>=0;
 if(kind==='eye'){ /* one enormous eye */
  /* twenty-seventh pass: the two eyes are no longer the same eye. The Algorithm's is a lens: a steady pupil with a ring in the iris. The Feed's is a spreadsheet with anxiety: a pinprick. And both now have lids, so they can blink, narrow, droop and smile. */
  const feed=c.id==='feed',pu=xp==='t'?(feed?.16:.26):feed?.1:.2;
  const gr=g.createRadialGradient(cx,128,6,cx,128,74);gr.addColorStop(0,'#000');gr.addColorStop(pu,'#000');gr.addColorStop(pu+.02,L.eye);if(!feed){gr.addColorStop(.4,shade(L.eye,.8));gr.addColorStop(.42,shade(L.eye,1.5));gr.addColorStop(.46,shade(L.eye,.75))}gr.addColorStop(.6,shade(L.eye,.6));gr.addColorStop(.64,'#201018');gr.addColorStop(.68,skin);gr.addColorStop(1,skin);
  g.fillStyle=gr;g.fillRect(cx-90,30,180,200);H(cx-18,104,9,7,'rgba(255,255,255,.85)');
  g.strokeStyle='rgba(200,40,60,.35)';g.lineWidth=1.5;for(let i=0;i<14;i++){const a=i/14*6.28;g.beginPath();g.moveTo(cx+Math.cos(a)*60,128+Math.sin(a)*60);g.quadraticCurveTo(cx+Math.cos(a+.2)*80,128+Math.sin(a+.2)*80,cx+Math.cos(a+.1)*104,128+Math.sin(a+.1)*100);g.stroke()}
  {const lid=shade(skin,.86),edge=shade(skin,.5),up=xp==='b'?122:xp==='s'?104:xp==='g'?108:xp==='h'?0:feed?0:74,lo=xp==='b'?134:xp==='g'?150:xp==='h'?140:0,tilt=xp==='g'?14:xp==='s'?-12:feed&&!xp?-9:0;
   g.fillStyle=lid;g.strokeStyle=edge;g.lineWidth=4;
   if(up){g.beginPath();g.moveTo(cx-100,20);g.lineTo(cx+100,20);g.lineTo(cx+100,up-tilt);g.quadraticCurveTo(cx,up+(xp==='b'?10:tilt?4:-6),cx-100,up-tilt);g.fill();g.beginPath();g.moveTo(cx+100,up-tilt);g.quadraticCurveTo(cx,up+(xp==='b'?10:tilt?4:-6),cx-100,up-tilt);g.stroke()}
   else if(feed&&!xp){/* the Feed's lid is only a worried crease, high and tipped */g.beginPath();g.moveTo(cx-70,58);g.quadraticCurveTo(cx,40,cx+70,50);g.stroke()}
   if(lo){g.beginPath();g.moveTo(cx-100,240);g.lineTo(cx+100,240);g.lineTo(cx+100,lo);g.quadraticCurveTo(cx,lo-(xp==='h'?34:xp==='b'?-6:8),cx-100,lo);g.fill();g.beginPath();g.moveTo(cx+100,lo);g.quadraticCurveTo(cx,lo-(xp==='h'?34:xp==='b'?-6:8),cx-100,lo);g.stroke()}}
  return tex(cv)}
 /* soft shading under the brow and jaw */
 const sh=g.createLinearGradient(0,60,0,220);sh.addColorStop(0,'rgba(255,255,255,.06)');sh.addColorStop(.55,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.2)');g.fillStyle=sh;g.fillRect(0,0,512,256);
 const dark=shade(skin,.55),ey=kind==='dog'?112:118,ex=kind==='dog'?30:kind==='shell'?34:25;
 if(kind==='human'){ /* a rounder face: light on the forehead and the cheeks, warmth in the cheeks and the nose, a little shadow in the eye sockets */
  let r=g.createRadialGradient(cx,104,6,cx,112,96);r.addColorStop(0,'rgba(255,255,255,.13)');r.addColorStop(.6,'rgba(255,255,255,0)');r.addColorStop(1,'rgba(40,10,0,.12)');g.fillStyle=r;g.fillRect(0,0,256,256);
  [-1,1].forEach(q=>{r=g.createRadialGradient(cx+q*41,146,2,cx+q*41,146,24);r.addColorStop(0,'rgba(235,90,80,.2)');r.addColorStop(1,'rgba(235,90,80,0)');g.fillStyle=r;g.fillRect(cx+q*41-26,120,52,52);
   r=g.createRadialGradient(cx+q*ex,ey-2,4,cx+q*ex,ey-2,22);r.addColorStop(0,'rgba(60,20,10,.13)');r.addColorStop(1,'rgba(60,20,10,0)');g.fillStyle=r;g.fillRect(cx+q*ex-24,ey-26,48,48)});
  r=g.createRadialGradient(cx,142,2,cx,142,16);r.addColorStop(0,'rgba(225,95,80,.16)');r.addColorStop(1,'rgba(225,95,80,0)');g.fillStyle=r;g.fillRect(cx-18,124,36,36);
  if(OLD[c.id]){g.strokeStyle='rgba(90,50,30,.34)';g.lineWidth=1.8;g.lineCap='round';[-1,1].forEach(q=>{for(let i=0;i<3;i++){g.beginPath();g.moveTo(cx+q*(ex+16),ey-3+i*4);g.lineTo(cx+q*(ex+25),ey-7+i*7);g.stroke()}g.beginPath();g.arc(cx+q*ex,ey+7,14,.5,2.64);g.stroke();g.beginPath();g.moveTo(cx+q*15,150);g.quadraticCurveTo(cx+q*25,160,cx+q*23,174);g.stroke()});
   for(let i=0;i<3;i++){g.beginPath();g.moveTo(cx-30+i*3,ey-36-i*8);g.quadraticCurveTo(cx,ey-40-i*8,cx+30-i*3,ey-36-i*8);g.stroke()}}}
 if(kind==='dog'){if(L.ear==='up'){H(cx,162,60,48,L.c2);[-1,1].forEach(q=>{H(cx+q*48,152,30,32,L.c2);H(cx+q*27,ey-21,8.5,5.5,L.c2)})}else H(cx,150,44,40,L.c2);H(cx-ex,ey,13,12,'rgba(60,30,10,.25)');H(cx+ex,ey,13,12,'rgba(60,30,10,.25)')}
 if(has('blush')){H(cx-40,146,13,8,'rgba(240,90,110,.38)');H(cx+40,146,13,8,'rgba(240,90,110,.38)')}
 if(has('smudge')){g.fillStyle='rgba(20,16,16,.5)';g.beginPath();g.ellipse(cx+38,150,16,7,-.5,0,6.3);g.fill()}
 const FP=kind==='human'&&FACEP[c.id]||{},FX=kind==='human'&&xp&&FXP[c.id]&&FXP[c.id][xp]||null,lidV=xp?(FX&&FX.lid||0):FP.lid;
 if(FP.freckles){g.fillStyle='rgba(150,80,50,.45)';[[-46,138],[-38,144],[-31,137],[-42,150],[31,137],[38,144],[46,138],[42,150],[-6,132],[6,133]].forEach(q=>{g.beginPath();g.arc(cx+q[0],q[1],1.9,0,6.3);g.fill()})}
 if(FP.stubble){g.fillStyle='rgba(40,30,30,.22)';let sd=c.ix*97+13;for(let i=0;i<150;i++){sd=(sd*1103515245+12345)>>>0;const u=(sd>>>8)/16777216;sd=(sd*1103515245+12345)>>>0;const v=(sd>>>8)/16777216,x=cx-52+u*104,y=150+v*52;if(Math.hypot((x-cx)/52,(y-150)/60)>1||Math.hypot(x-cx,y-168)<13)continue;g.fillRect(x,y,1.6,1.6)}}
 if(has('bags')||FP.bags){g.strokeStyle='rgba(90,50,80,.5)';g.lineWidth=3;[-1,1].forEach(s=>{g.beginPath();g.arc(cx+s*ex,ey+6,13,.3,2.84);g.stroke()})}
 /* eyes */
 const ec=L.eyec||(kind==='dog'?'#2a1a10':kind==='shell'?'#f0d040':EYEC[(c.ix*5+2)%EYEC.length]);
 const eye1=s=>{const x=cx+s*ex;
  if(xp==='b'){g.strokeStyle=kind==='dog'?'#1a100a':dark;g.lineWidth=3.6;g.lineCap='round';g.beginPath();g.arc(x,ey-3,10,.3,Math.PI-.3);g.stroke();return}
  if(kind==='dog'){H(x,ey,10,10.6,'#3a2010');H(x,ey,8,9,'#120a06');H(x-2.8,ey-3.2,3,3,'#fff');H(x+2.4,ey+3.4,1.3,1.3,'rgba(255,255,255,.75)')}
  else if(kind==='shell'){H(x,ey,12.5,7,'#fbfbf6');H(x+s*-.5,ey+.5,6.6,6.4,ec);H(x+s*-.5,ey+.5,3.2,3.4,'#0a0808');H(x-2.6,ey-2.8,2,2,'#fff');g.strokeStyle=dark;g.lineWidth=2.4;g.beginPath();g.ellipse(x,ey,12.5,7,0,Math.PI*1.05,Math.PI*1.95);g.stroke()}
  else{ /* bigger eyes: a white with a soft shadow under the lid, an iris that is lighter at the bottom, two catch-lights, a firm upper lid and a faint lower one */
   H(x,ey,14.5,10.6,'#fdfdf8');const sg2=g.createLinearGradient(0,ey-11,0,ey+2);sg2.addColorStop(0,'rgba(40,30,50,.32)');sg2.addColorStop(1,'rgba(40,30,50,0)');g.save();g.beginPath();g.ellipse(x,ey,14.5,10.6,0,0,6.3);g.clip();g.fillStyle=sg2;g.fillRect(x-15,ey-11,30,14);
   const ig=g.createRadialGradient(x-s*.5,ey+4,1,x-s*.5,ey+1,8.4);ig.addColorStop(0,shade(ec,1.9));ig.addColorStop(.75,ec);ig.addColorStop(1,shade(ec,.5));g.fillStyle=ig;g.beginPath();g.ellipse(x-s*.5,ey+1,7.8,8.2,0,0,6.3);g.fill();H(x-s*.5,ey+1,3.7,3.9,'#0a0808');g.restore();
   H(x-3,ey-2.6,2.5,2.5,'#fff');H(x+2.6,ey+3.6,1.2,1.2,'rgba(255,255,255,.8)');
   g.strokeStyle=shade(dark,.75);g.lineWidth=3.2;g.lineCap='round';g.beginPath();g.ellipse(x,ey,14.5,10.6,0,Math.PI*1.04,Math.PI*1.96);g.stroke();g.strokeStyle='rgba(90,50,40,.3)';g.lineWidth=1.6;g.beginPath();g.ellipse(x,ey,14.5,10.6,0,Math.PI*.2,Math.PI*.8);g.stroke();
   g.strokeStyle='rgba(70,35,25,.28)';g.lineWidth=2;g.beginPath();g.ellipse(x,ey-3,15.5,11,0,Math.PI*1.12,Math.PI*1.88);g.stroke()}
  /* a lid that hangs: tired, bored, or sure of themselves */if(lidV&&xp!=='b'){const ly=ey-10.6+21.2*lidV*.62;g.save();g.beginPath();g.ellipse(x,ey,15.2,11.2,0,0,6.3);g.clip();g.fillStyle=shade(skin,.93);g.fillRect(x-16,ey-12,32,ly-(ey-12));g.restore();g.strokeStyle=shade(dark,.75);g.lineWidth=3;g.beginPath();g.moveTo(x-13.5,ly+1.5);g.quadraticCurveTo(x,ly-1.5,x+13.5,ly+1.5);g.stroke()}
  if(has('lash')){g.strokeStyle='#1a1010';g.lineWidth=3;g.beginPath();g.ellipse(x,ey,14.8,10.9,0,Math.PI*1.02,Math.PI*1.98);g.stroke();g.lineWidth=2.2;for(let i=0;i<3;i++){g.beginPath();g.moveTo(x+s*(10+i*2.4),ey-7+i*2.2);g.lineTo(x+s*(17+i*2.6),ey-13+i*3);g.stroke()}}
 };
 /* toy eyes (ours, fortieth pass): a human's eyes are drawn a size up about their own middles, so they read from the far end of a phone */
 [-1,1].forEach(s=>{const k=kind==='human'?EYEK:1,x=cx+s*ex;g.save();g.translate(x,ey);g.scale(k,k*1.06);g.translate(-x,-ey);eye1(s);g.restore()});
 const my0=kind==='dog'?176:168;
 /* brows */
 const bc=L.browc||(L.hc&&L.hair!=='bald'?shade(L.hc,.7):shade(skin,.42)),br=FX&&FX.brow?FX.brow:xp==='s'?'sad':xp==='g'?'mad':xp==='h'?'up':(L.brow||(kind==='human'&&FACEP[c.id]&&FACEP[c.id].brow)||'');
 if(kind!=='dog'&&kind!=='shell'){g.strokeStyle=bc;g.lineWidth=kind==='human'?7.2:5.5;g.lineCap='round';g.save();if(kind==='human')g.translate(0,-2.5);[-1,1].forEach(s=>{const x=cx+s*ex;let y1=ey-17,y2=ey-19;
  if(br==='mad'){y1=ey-12;y2=ey-22}else if(br==='sad'){y1=ey-22;y2=ey-14}else if(br==='up'||(br==='skew'&&s>0)){y1=ey-24;y2=ey-25}else if(br==='skew'){y1=ey-14;y2=ey-18}
  g.beginPath();g.moveTo(x-s*11,y1);g.quadraticCurveTo(x,Math.min(y1,y2)-3,x+s*12,y2);g.stroke()});g.restore()}
 else if(kind==='shell'){g.strokeStyle=shade(skin,.5);g.lineWidth=5;const soft=c.id==='thorn'&&!xp,slp=c.id==='merv'&&!xp;[-1,1].forEach(s=>{g.beginPath();/* Thorn's brows tip up in the middle: he is sorry in advance. Merv's lie flat over half-shut eyes. */if(soft){g.moveTo(cx+s*(ex-14),ey-16);g.lineTo(cx+s*(ex+13),ey-11)}else if(slp){g.moveTo(cx+s*(ex-14),ey-9);g.lineTo(cx+s*(ex+13),ey-9)}else{g.moveTo(cx+s*(ex-14),ey-10);g.lineTo(cx+s*(ex+13),ey-15)}g.stroke();
   if(slp){g.fillStyle=shade(skin,.9);g.beginPath();g.ellipse(cx+s*ex,ey-3,13.5,6,0,Math.PI,Math.PI*2);g.fill();g.beginPath();g.moveTo(cx+s*ex-13,ey-1);g.lineTo(cx+s*ex+13,ey-1);g.stroke()}})
  if(soft){g.lineWidth=3.5;g.beginPath();g.arc(cx,my0-12,16,.5,Math.PI-.5);g.stroke()}}
 /* mouth */
 const m=FX&&FX.mouth?FX.mouth:xp==='h'?'grin':xp==='s'?'frown':xp==='g'?'grit':xp==='t'?'open':(L.mouth||(kind==='human'&&FACEP[c.id]&&FACEP[c.id].mouth)||'flat'),my=kind==='dog'?176:168;g.lineCap='round';g.strokeStyle=shade(skin,.38);g.lineWidth=kind==='human'?4.4:3.6;
 if(kind==='dog'&&c.id==='beef'){/* Beef: a heavy brow, jowls and two bottom teeth. He is not pleased to see you. */g.strokeStyle='#2a1a12';g.lineWidth=5;[-1,1].forEach(s=>{g.beginPath();g.moveTo(cx+s*(ex-14),ey-17);g.lineTo(cx+s*(ex+12),ey-10);g.stroke()});g.lineWidth=3;g.beginPath();g.moveTo(cx,160);g.lineTo(cx,168);g.moveTo(cx-24,170);g.quadraticCurveTo(cx-14,186,cx,170);g.quadraticCurveTo(cx+14,186,cx+24,170);g.stroke();g.fillStyle='#fbfbf0';g.fillRect(cx-11,170,5,7);g.fillRect(cx+6,170,5,7)}
 else if(kind==='dog'&&c.id==='louie'&&xp!=='s'&&xp!=='g'){/* Louie: the smile, and the tongue just showing */g.strokeStyle='#2a1a12';g.lineWidth=3;g.beginPath();g.moveTo(cx,160);g.lineTo(cx,170);g.moveTo(cx-17,172);g.quadraticCurveTo(cx-8,184,cx,171);g.quadraticCurveTo(cx+8,184,cx+17,172);g.stroke();g.fillStyle='#f07a8a';g.beginPath();g.ellipse(cx,181,5.5,xp==='h'||xp==='t'?8:4.5,0,0,6.3);g.fill()}
 else if(kind==='dog'){g.strokeStyle='#2a1a12';g.lineWidth=3;g.beginPath();g.moveTo(cx,160);g.lineTo(cx,170);g.moveTo(cx-16,174);g.quadraticCurveTo(cx-8,182,cx,171);g.quadraticCurveTo(cx+8,182,cx+16,174);g.stroke()}
 else if(m==='smile'){g.beginPath();g.arc(cx,my-10,19,.35,Math.PI-.35);g.stroke()}
 else if(m==='smirk'){g.beginPath();g.moveTo(cx-15,my+3);g.quadraticCurveTo(cx+2,my+7,cx+17,my-5);g.stroke();g.lineWidth=2.4;g.beginPath();g.moveTo(cx+17,my-9);g.lineTo(cx+20,my-2);g.stroke()}
 else if(m==='pout'){g.beginPath();g.arc(cx,my+13,13,Math.PI+.5,-.5);g.stroke();g.strokeStyle='rgba(120,50,40,.35)';g.lineWidth=3;g.beginPath();g.moveTo(cx-7,my+8);g.lineTo(cx+7,my+8);g.stroke()}
 else if(m==='o'){g.fillStyle='#4a1818';g.beginPath();g.ellipse(cx,my+3,6.5,7.5,0,0,6.3);g.fill();g.beginPath();g.ellipse(cx,my+3,6.5,7.5,0,0,6.3);g.stroke()}
 else if(m==='grin'){g.fillStyle='#4a1818';g.beginPath();g.moveTo(cx-21,my-2);g.quadraticCurveTo(cx,my+19,cx+21,my-2);g.closePath();g.fill();g.fillStyle='#fbfbf4';g.beginPath();g.moveTo(cx-18,my-1.5);g.quadraticCurveTo(cx,my+8,cx+18,my-1.5);g.closePath();g.fill();g.beginPath();g.moveTo(cx-21,my-2);g.lineTo(cx+21,my-2);g.stroke()}
 else if(m==='frown'){g.beginPath();g.arc(cx,my+18,19,Math.PI+.4,-.4);g.stroke()}
 else if(m==='smirk'){g.beginPath();g.moveTo(cx-15,my+3);g.quadraticCurveTo(cx+4,my+7,cx+19,my-6);g.stroke()}
 else if(m==='open'){H(cx,my+3,13,11,'#3a1010');H(cx,my-3,10,3.4,'#fbfbf4')}
 else if(m==='kiss'){/* a pucker, for Corbin (ours) */g.fillStyle='#c8405a';g.beginPath();g.ellipse(cx+3,my+3,6.5,5.5,0,0,6.3);g.fill();g.lineWidth=2.4;g.stroke();g.strokeStyle='rgba(90,20,30,.7)';g.beginPath();g.moveTo(cx-2,my+3);g.lineTo(cx+8,my+3);g.stroke()}
 else if(m==='grit'){g.fillStyle='#fbfbf4';g.fillRect(cx-15,my-4,30,11);g.lineWidth=2.4;g.strokeRect(cx-15,my-4,30,11);for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(cx+i*7.5,my-4);g.lineTo(cx+i*7.5,my+7);g.stroke()}}
 else{g.beginPath();g.moveTo(cx-14,my+2);g.lineTo(cx+14,my+2);g.stroke()}
 if(kind==='human'&&(m==='smile'||m==='flat'||m==='smirk'||m==='frown')){g.strokeStyle='rgba(120,50,40,.26)';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(cx-7,my+(m==='smile'?17:m==='frown'?8:11));g.quadraticCurveTo(cx,my+(m==='smile'?20:m==='frown'?9:13),cx+7,my+(m==='smile'?17:m==='frown'?8:11));g.stroke();
  if(FEM[c.id]&&c.sc>.8&&m!=='frown'){g.fillStyle='rgba(205,70,80,.42)';g.beginPath();g.ellipse(cx,my+(m==='smile'?10.5:3),9,3.2,0,0,6.3);g.fill()}}
 if(kind==='dog'&&(xp==='h'||xp==='t')){H(cx,180,10,xp==='t'?9:5,'#3a1010');H(cx,187,7,10,'#f07090')}
 if(kind==='shell'&&xp==='t')H(cx,172,16,8,'#3a1010');
 if(has('scar')){g.strokeStyle='rgba(160,60,60,.7)';g.lineWidth=2.5;g.beginPath();g.moveTo(cx+30,ey-22);g.lineTo(cx+40,ey+18);g.stroke()}
 return tex(cv)}
/* the back of the shirt: name over number, like any ballplayer. The numbers are ours, taken from each one's own lines where there is one
   (Louie est. 2018, Byron forty feet tall, Mayor Glenn's election every thirty-five seconds, Gary's three hundred game). */
const NUM={will:0,erin:6,marcus:5,louie:18,bottie:404,bibi:1,mama:4,corbin:7,derek:1,gasguy:2,nexx:400,ranger:12,gvir:3,elder:1,oracle:60,kael:11,bobbys:2,byron:40,ruby:0,
 zeke:9,june:2,brick:1,gary:300,cache:1,glenn:35,trish:4,vern:2,desmond:2,volt:400,hank:66,todd:10,pappy:3,mort:8,edric:11,ratchet:2,kyron:3,saphhy:2};
function backTex(c,top){const cv=document.createElement('canvas');cv.width=256;cv.height=224;const g=cv.getContext('2d'),tc=new T3.Color(top),lum=tc.r*.3+tc.g*.6+tc.b*.1,ink=lum>.32?'#14182c':'#fff6dc',edge=lum>.32?'rgba(255,255,255,.55)':'rgba(10,14,34,.7)';
 const nm=c.n.replace(/^(THE|LIL|KING|MAYOR|OLD|BIG|OFFICER) /,'').split(' ').pop(),num=NUM[c.id]!==undefined?NUM[c.id]:c.ix+10;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 let fs=58;g.font='900 '+fs+'px Impact,"Arial Black",sans-serif';while(g.measureText(nm).width>232&&fs>18){fs-=2;g.font='900 '+fs+'px Impact,"Arial Black",sans-serif'}
 g.lineWidth=6;g.strokeStyle=edge;g.strokeText(nm,128,36);g.fillStyle=ink;g.fillText(nm,128,36);
 const ns=String(num);g.font='900 '+(ns.length>2?120:150)+'px Impact,"Arial Black",sans-serif';g.lineWidth=9;g.strokeText(ns,128,146);g.fillText(ns,128,146);return tex(cv)}
function setFace(ch,k){if(!ch.fm||ch.fx===k)return;ch.fx=k;let t=ch.faces[k];if(!t)t=ch.faces[k]=faceTex(ch.c,ch.kind,k==='n'?undefined:k);ch.fm.map=t}
function tex(cv){const t=new T3.CanvasTexture(cv);t.encoding=T3.sRGBEncoding;t.anisotropy=4;return t}

/* ---- the bunting bats: everybody bunts with their own weapon from the fighter ----
   Built lying along X, gripped around the middle. Returns null for teeth, claws and flippers. */
const SIZEUP={toycar:2.1,visor:1.9,mic:1.5,baton:1.3,stamp:1.25,rose:1.3,fork:1.3,club:1.2,watch:1.15,bell:1.15};
const ONE=['mic','rose','fork','baton','toycar','sock','visor','watch','stamp','thumb','ringlight','bell','club','nozzle'],WIDE=['keyboard','cooler','bag','carseat','table','walker'],TAPED=['rake','scepter','tireiron','axe','boom','plunger','squeegee','stopsign','tripod'];
function buildWeapon(wk){
 const g=new T3.Group(),B=gBox(),S=gSph(),C=gCyl(1,1),steel=mat('#c8ccd4',{sh:60}),dark='#26262c',wood='#8a5a30',gold=mat('#f0c030',{sh:80,spec:0xffeeaa});
 const pole=(len,r,col,x)=>mk(C,col,g,x||0,0,0,r,len,r,0,0,Math.PI/2);
 switch(wk){
  case 'stick':pole(.95,.012,steel);mk(B,dark,g,.5,0,0,.02,.16,.085);mk(B,mat('#9fe8ff',{e:'#3aa0c0',ei:.6}),g,.5,0,.012,.012,.14,.07);mk(C,'#30a898',g,-.42,0,0,.02,.14,.02,0,0,1.5708);break;
  case 'rake':pole(1.05,.016,wood);mk(B,'#3a8a3a',g,.54,0,0,.03,.34,.03);for(let i=0;i<7;i++)mk(B,'#3a8a3a',g,.58,-.15+i*.05,0,.09,.012,.012);break;
  case 'wrench':mk(B,'#c82828',g,-.05,0,0,.6,.06,.035);mk(C,'#7a1414',g,-.21,0,0,.033,.32,.033,0,0,1.5708);for(let i=0;i<5;i++)mk(C,'#5a0e0e',g,-.33+i*.06,0,0,.035,.008,.035,0,0,1.5708);mk(B,steel,g,.3,.03,0,.14,.14,.04);mk(B,steel,g,.38,-.06,0,.1,.05,.04);mk(C,steel,g,.2,.06,0,.035,.05,.035);break;
  case 'mic':pole(.3,.022,gold);mk(S,gold,g,.19,0,0,.055);mk(B,dark,g,.12,0,0,.02,.05,.05);break;
  case 'micstand':/* the stand with a real mic in the clip: a black handle, a mesh head, Cache's colours on the clip (ours, look pass) */pole(1.05,.013,steel);mk(C,dark,g,-.53,0,0,.14,.03,.14,0,0,1.5708);mk(C,'#7048b8',g,.53,0,0,.026,.04,.026,0,0,1.5708);mk(C,dark,g,.6,0,0,.022,.12,.03,0,0,1.5708);mk(S,'#c8ccd4',g,.68,0,0,.042);mk(C,'#58d8b0',g,.655,0,0,.043,.012,.043,0,0,1.5708);break;
  case 'scepter':pole(.8,.02,gold);mk(S,mat('#4a7af0',{sh:90,e:'#1a2a80',ei:.5}),g,.45,0,0,.075);mk(T3?gCone(6):0,gold,g,.54,0,0,.05,.09,.05,0,0,-1.5708);mk(C,gold,g,.37,0,0,.045,.03,.045,0,0,1.5708);break;
  case 'pate':{ /* Louie's bat: a big bag of pate (Will's call). A fat foil sack, crimped both ends, label on both faces. */
   const foil=mat('#c8a030',{sh:70,spec:0xfff0b0}),red='#a82828';
   mk(gCap(.5,.6),foil,g,0,0,0,.36,.46,.2,0,0,1.5708);mk(B,foil,g,-.415,0,0,.05,.38,.025);mk(B,foil,g,.415,0,0,.05,.38,.025);
   for(let i=0;i<5;i++){mk(B,shade('#c8a030',.75),g,-.44,-.14+i*.07,0,.012,.02,.03);mk(B,shade('#c8a030',.75),g,.44,-.14+i*.07,0,.012,.02,.03)}
   const cv=document.createElement('canvas');cv.width=256;cv.height=160;const x=cv.getContext('2d');x.fillStyle=red;x.fillRect(0,0,256,160);x.fillStyle='#fff4d8';x.fillRect(8,8,240,144);x.fillStyle=red;x.font='900 74px Arial Black,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('PATE',128,62);
   x.font='900 16px Arial,sans-serif';x.fillStyle='#5a3a20';x.fillText('BIG BAG \u00b7 GOOD BOY SIZE',128,112);x.fillStyle='#e89040';[[28,136],[228,136]].forEach(q=>{x.beginPath();x.arc(q[0],q[1],9,0,7);x.fill();[-10,0,10].forEach(d=>{x.beginPath();x.arc(q[0]+d,q[1]-13,4.5,0,7);x.fill()})});
   const tx=new T3.CanvasTexture(cv);tx.encoding=T3.sRGBEncoding;const lm=new T3.MeshLambertMaterial({map:tx});[1,-1].forEach(q=>{const pl=new T3.Mesh(new T3.PlaneGeometry(.5,.3),lm);pl.position.set(0,0,q*.101);if(q<0)pl.rotation.y=Math.PI;g.add(pl)});
   mk(B,foil,g,0,0,0,.5,.3,.196);break}
  case 'bag':mk(B,'#8ad0c8',g,0,-.05,0,.5,.3,.2);mk(B,'#f4f0e0',g,0,.05,.105,.3,.1,.01);mk(gTor(.08,Math.PI),'#5a9a98',g,0,.1,0,.17,.17,.17);mk(C,'#f8f8ff',g,.2,.14,0,.03,.12,.03);mk(S,'#f0a0c8',g,.2,.21,0,.025);break;
  case 'rose':pole(.5,.008,'#2a7a30');mk(S,'#d82040',g,.27,0,0,.05,.05,.05);mk(S,'#a81030',g,.3,0,0,.035);mk(B,'#2a7a30',g,.05,.02,0,.08,.005,.035,0,0,.4);break;
  case 'tireiron':/* the four-way lug wrench, a cross with a socket on each arm, so it reads as a tire iron and not a bent rod (ours, look pass) */pole(.62,.016,dark);mk(C,dark,g,.08,0,0,.016,.4,.016);[[.08,.2],[.08,-.2],[.33,0]].forEach((q,i)=>mk(C,steel,g,q[0],q[1],0,.03,.06,.03,0,0,i<2?0:Math.PI/2));mk(S,steel,g,.08,0,0,.03);break;
  case 'nozzle':/* a pump nozzle: black grip and trigger under a red body, the steel spout bent down at the end, and the hose (ours, look pass) */mk(B,'#c83030',g,.02,.03,0,.24,.09,.075).geometry=GEO.rb||(GEO.rb=roundBox(1,1,1,.12));mk(C,dark,g,-.16,-.005,0,.032,.22,.032,0,0,1.5708);mk(gTor(.16,Math.PI),dark,g,-.08,-.04,0,.07,.07,.07,0,0,Math.PI);mk(B,dark,g,-.08,-.04,0,.02,.05,.02);mk(C,steel,g,.24,.045,0,.017,.24,.017,0,0,1.5708);mk(C,steel,g,.38,.0,0,.017,.11,.017,0,0,.5);mk(S,steel,g,.355,.04,0,.02);mk(C,'#2a2a30',g,-.34,-.03,0,.034,.16,.034,0,0,1.3);break;
  case 'tripod':for(let i=-1;i<=1;i++)mk(C,dark,g,-.05,i*.014,i?0:.014,.011,.9,.011,0,0,1.5708+i*.03);mk(B,'#3a3a44',g,.42,0,0,.07,.07,.07);mk(B,'#181820',g,.5,0,0,.02,.15,.08);break;
  case 'axe':pole(.78,.018,wood);mk(B,steel,g,.34,.07,0,.13,.2,.02);mk(B,'#8a2a20',g,.34,-.01,0,.08,.06,.045);break;
  case 'club':pole(.62,.022,'#1a1a1e');mk(C,'#1a1a1e',g,-.18,.05,0,.014,.1,.014);break;
  case 'baton':pole(.42,.03,'#1a1a1e');mk(C,'#2a2a30',g,.24,0,0,.045,.08,.045,0,0,1.5708);mk(C,mat('#fff4b0',{e:'#ffe070',ei:1}),g,.285,0,0,.038,.01,.038,0,0,1.5708);break;
  case 'cane':pole(.86,.016,'#5a3a20');mk(gTor(.22,Math.PI),'#5a3a20',g,-.43,.06,0,.06,.06,.06,0,0,1.5708);break;
  case 'walker':[-.17,.17].forEach(z=>{mk(C,steel,g,0,.0,z,.012,.8,.012,0,0,1.5708);mk(C,steel,g,-.38,-.2,z,.012,.42,.012);mk(C,steel,g,.38,-.2,z,.012,.42,.012);mk(S,'#d8d040',g,.38,-.42,z,.03)});mk(C,steel,g,.38,-.1,0,.012,.34,.012,1.5708);break;
  case 'hourglass':pole(1.0,.016,'#3a8a9a');mk(gCone(10),mat('#9ffcff',{op:.75,e:'#3a9aa0',ei:.4}),g,.5,0,0,.06,.1,.06,0,0,1.5708);mk(gCone(10),mat('#9ffcff',{op:.75,e:'#3a9aa0',ei:.4}),g,.6,0,0,.06,.1,.06,0,0,-1.5708);mk(C,gold,g,.44,0,0,.07,.014,.07,0,0,1.5708);mk(C,gold,g,.66,0,0,.07,.014,.07,0,0,1.5708);break;
  case 'ram':mk(C,'#4a4650',g,0,0,0,.065,.7,.065,0,0,1.5708);mk(C,'#8a3020',g,.36,0,0,.085,.08,.085,0,0,1.5708);mk(gTor(.14),'#c83020',g,-.3,0,0,.11,.11,.11,0,1.5708,0);[-.12,.12].forEach(x=>mk(gTor(.2,Math.PI),steel,g,x,.07,0,.06,.06,.06));break;
  case 'gram':mk(C,gold,g,0,0,0,.065,.7,.065,0,0,1.5708);break;
  case 'screwdriver':mk(C,'#ff2e88',g,-.28,0,0,.034,.3,.034,0,0,1.5708);mk(S,'#ff2e88',g,-.43,0,0,.034);for(let i=0;i<4;i++)mk(C,'#c81e68',g,-.37+i*.06,0,0,.036,.01,.036,0,0,1.5708);pole(.6,.014,steel,.16);mk(B,steel,g,.47,0,0,.05,.035,.008);break;
  case 'boom':pole(.95,.012,dark);mk(C,'#2a2a30',g,.5,-.06,0,.04,.16,.04);mk(S,'#3a3a44',g,.5,-.15,0,.045);mk(B,'#ffd400',g,.5,-.02,0,.05,.03,.09);break;
  case 'toycar':mk(B,'#e02828',g,0,0,0,.26,.07,.13);mk(B,'#f8c8c8',g,-.02,.06,0,.13,.06,.11);[-.08,.08].forEach(x=>[-.07,.07].forEach(z=>mk(C,dark,g,x,-.035,z,.03,.02,.03,1.5708)));break;
  case 'bell':mk(gCapS(1.7),gold,g,0,0,0,.2,.24,.2);mk(S,gold,g,0,-.2,0,.045);mk(S,mat('#ff3030',{e:'#ff2020',ei:.6}),g,.13,.14,.08,.07);mk(gTor(.3),gold,g,0,.24,0,.04,.04,.04);break;
  case 'keyboard':mk(B,'#2a2a32',g,0,0,0,.72,.03,.22);for(let r=0;r<4;r++)for(let i=0;i<11;i++)mk(B,(r+i)%5===0?'#e0a820':'#d8d8e0',g,-.31+i*.062,.02,-.075+r*.05,.05,.02,.04);break;
  case 'skillet':mk(C,'#1c1c20',g,.2,0,0,.19,.04,.19,1.5708);mk(C,'#2c2c32',g,.2,0,.012,.165,.03,.165,1.5708);mk(B,'#1c1c20',g,-.14,0,0,.34,.035,.025);break;
  case 'plunger':pole(.8,.016,wood);mk(gCapS(1.6),'#c83020',g,.44,0,0,.1,.12,.1,0,0,-1.5708);break;
  case 'cooler':mk(B,'#2878d0',g,0,-.04,0,.56,.3,.32);mk(B,'#f4f4f8',g,0,.14,0,.58,.07,.34);mk(gTor(.06,Math.PI),'#f4f4f8',g,0,.17,0,.2,.14,.2);break;
  case 'sock':mk(gCone(10),'#e8e4dc',g,-.32,0,0,.055,.12,.055,0,0,1.5708);mk(gCap(.058,.4),'#f4f0e8',g,0,0,0,1,1,1,0,0,1.5708);mk(gCap(.06,.13),'#f4f0e8',g,.27,-.075,0,1,1,1,0,0,.35);mk(S,'#d8d0c4',g,.3,-.15,0,.062,.05,.062);mk(S,'#d8d0c4',g,.215,-.005,0,.05,.062,.058);[-.2,-.15].forEach((x,i)=>mk(C,i?'#3050c0':'#d83030',g,x,0,0,.06,.028,.06,0,0,1.5708));mk(C,'#e8e4dc',g,-.255,0,0,.062,.03,.062,0,0,1.5708);break;
  case 'scissors':[-1,1].forEach(s=>{mk(B,steel,g,.2,0,s*.01,.62,.05,.008,0,0,s*.09);mk(gTor(.2),'#d8a820',g,-.2,s*.07,0,.06,.06,.06)});break;
  case 'carseat':mk(B,'#5a5a68',g,0,-.05,0,.4,.14,.36);mk(B,'#5a5a68',g,-.16,.14,0,.1,.36,.36,0,0,.2);mk(B,'#88c8f0',g,.0,.03,0,.3,.04,.26);mk(gTor(.08,Math.PI),'#3a3a44',g,0,.2,0,.2,.2,.2);break;
  case 'squeegee':pole(.9,.014,'#d8d040');mk(B,dark,g,.46,0,0,.03,.36,.03);mk(B,'#3a3a44',g,.48,0,0,.03,.36,.012);break;
  case 'fork':pole(.5,.012,steel);mk(B,steel,g,.27,0,0,.06,.07,.008);for(let i=0;i<4;i++)mk(B,steel,g,.34,-.03+i*.02,0,.1,.01,.008);break;
  case 'ringlight':pole(.5,.012,dark,-.2);mk(gTor(.12),mat('#fff8e0',{e:'#fff0c0',ei:1}),g,.24,0,0,.17,.17,.17);break;
  case 'stopsign':pole(.9,.018,steel,-.1);mk(C,'#d02020',g,.42,0,0,.2,.02,.2,1.5708,.39);mk(C,'#f4f4f4',g,.42,0,.004,.17,.02,.17,1.5708,.39);mk(C,'#d02020',g,.42,0,.008,.155,.02,.155,1.5708,.39);break;
  case 'watch':mk(C,gold,g,.1,0,0,.15,.04,.15,1.5708);mk(C,'#fbfbf0',g,.1,0,.012,.125,.03,.125,1.5708);mk(B,dark,g,.1,.04,.03,.008,.08,.006);mk(B,dark,g,.13,0,.03,.06,.008,.006);for(let i=0;i<6;i++)mk(gTor(.3),gold,g,-.1-i*.05,0,0,.025,.025,.025,i%2?1.5708:0);break;
  case 'stamp':mk(C,wood,g,-.1,0,0,.03,.3,.03,0,0,1.5708);mk(S,wood,g,-.27,0,0,.046);mk(B,'#2a2a30',g,.12,0,0,.1,.2,.2);mk(B,'#c82020',g,.18,0,0,.02,.2,.2);break;
  case 'ratchet':/* a socket ratchet with some weight to it: a long orange rubber grip, the round head with its little switch, and the socket on the bottom (ours, look pass) */mk(B,steel,g,.02,0,0,.62,.04,.026);mk(C,steel,g,.34,0,0,.07,.05,.07,1.5708);mk(C,dark,g,.34,0,0,.04,.07,.04,1.5708);mk(B,'#e85838',g,.34,.035,0,.03,.02,.022);mk(C,steel,g,.34,0,-.06,.04,.06,.04,1.5708);mk(C,'#e85838',g,-.17,0,0,.034,.34,.034,0,0,1.5708);for(let i=0;i<5;i++)mk(C,'#b8402a',g,-.31+i*.07,0,0,.036,.012,.036,0,0,1.5708);break;
  case 'table':mk(B,'#b08858',g,0,0,0,.72,.035,.46);mk(B,'#8a6840',g,0,-.02,0,.66,.02,.4);[-.29,.29].forEach(x=>[-.18,.18].forEach(z=>mk(C,dark,g,x,-.08,z,.014,.14,.014)));mk(S,mat('#3a3a44'),g,.1,.06,.05,.035);break;
  case 'visor':mk(gTor(.16,Math.PI),'#f06828',g,0,0,0,.11,.11,.11,1.5708,0,0);mk(gCyl(1,1,3),'#f06828',g,0,-.01,.13,.13,.012,.1,0,Math.PI/6);break;
  case 'thumb':/* the like button: a big white fist on a stick with the thumb up, a pink cuff, the knuckles drawn in (ours, look pass) */pole(.34,.016,'#e8e0e8',-.4);mk(S,'#e8e0e8',g,-.57,0,0,.024);mk(C,'#e838a8',g,-.2,0,0,.1,.08,.1,0,0,1.5708);mk(B,'#fbf4fb',g,.0,0,0,.22,.2,.18).geometry=GEO.rb||(GEO.rb=roundBox(1,1,1,.12));for(let k=0;k<4;k++)mk(gCap(.034,.11),k%2?'#f4ecf4':'#fbf4fb',g,.115,-.065+k*.045,.0,1,1,1,0,0,1.5708);mk(gCap(.045,.12),'#fbf4fb',g,-.02,.17,0,1,1,1,0,0,-.15);mk(B,'#e838a8',g,-.02,.25,0,.07,.02,.07);break;
  default:return null}
 /* where the hands go. two: knob in the bottom hand, top hand above it (it slides up to bunt). wide: a hand on each end. one: one hand. */
 /* Will: "Anyone who has a tiny bat, it should be a little bigger." How big it is has nothing to do with whether it hits; it only has to look good in the hand. */
 {const su=SIZEUP[wk];if(su)g.children.forEach(ch=>{ch.position.multiplyScalar(su);ch.scale.multiplyScalar(su)})}
 g.updateMatrixWorld(true);const bb=new T3.Box3().setFromObject(g),l=bb.min.x+.05,len=bb.max.x-bb.min.x;
 /* tape and a knob on the long ones, so a bat looks like a bat where it is held */
 if(TAPED.indexOf(wk)>=0){const a=l-.02,b=l+.21,r=({axe:.022,scepter:.024,tireiron:.019,stopsign:.022,hourglass:.02})[wk]||.02;mk(C,'#2c2a30',g,(a+b)/2,0,0,r,b-a,r,0,0,Math.PI/2);for(let i=0;i<5;i++)mk(C,'#4a4852',g,a+.02+i*.045,0,0,r+.002,.008,r+.002,0,0,Math.PI/2);mk(S,'#2c2a30',g,l-.045,0,0,r*1.55,r*1.2,r*1.55)}
 if(WIDE.indexOf(wk)>=0){const H=g.userData.hold={type:'wide',ax:wk==='pate'?'y':'z',l:bb.min.x+.04,rS:bb.max.x-.04,y:({cooler:.06,bag:.08,carseat:.2})[wk]||0,rad:.018};
  /* the bulky ones get something to hold: side handles, the rails, the legs */
  const bars=(col,len,y)=>{H.l=bb.min.x-.032;H.rS=bb.max.x+.032;H.y=y;[H.l,H.rS].forEach(x=>{mk(C,col,g,x,y,0,.015,len,.015,Math.PI/2);[-len*.46,len*.46].forEach(z=>mk(B,col,g,x+(x<0?.017:-.017),y,z,.036,.02,.016))})};
  if(wk==='cooler')bars('#f4f4f8',.15,.06);if(wk==='carseat')bars('#3a3a44',.2,.06);if(wk==='keyboard')bars('#8a8a96',.16,0);
  if(wk==='walker'){H.ax='x';H.l=H.rS=0;H.lz=.17;H.rz=-.17;H.rad=.021;[-.17,.17].forEach(z=>mk(C,'#3a3a44',g,0,0,z,.02,.16,.02,0,0,Math.PI/2))}
  if(wk==='table'){H.ax='y';H.l=-.29;H.rS=.29;H.y=-.085;H.lz=H.rz=.18;H.rad=.016}
  if(wk==='bag'){H.type='two';H.ax='x';H.l=-.07;H.rS=.07;H.y=.258;H.rad=.015;H.fixed=1}
  H.rB=H.rS}
 else if(ONE.indexOf(wk)>=0){const r=wk==='bell'||wk==='toycar'?0:wk==='sock'?bb.min.x+.03:l+(wk==='mic'||wk==='baton'||wk==='nozzle'?.1:.04);g.userData.hold={type:'one',ax:'x',l:null,rS:r,rB:r,y:0,rad:.02}}
 else g.userData.hold={type:'two',ax:'x',l,rS:l+.14,rB:l+Math.min(.46,len*.52),y:0,rad:TAPED.indexOf(wk)>=0?.024:.02};
 /* how thick the part in the hand is, and the few that are held somewhere particular */
 g.userData.ext=[bb.min.x,bb.max.x,Math.min(.16,Math.max(bb.max.y-bb.min.y,bb.max.z-bb.min.z)/2)];
 {const ov=({pate:{l:-.415,rS:-.415,rB:-.415,y:-.085,ly:.085,ax:'y',rad:.024,fixed:1},wrench:{rad:.035},screwdriver:{rad:.036},ram:{l:-.12,rS:.12,rB:.12,y:.13,rad:.013,fixed:1},scissors:{l:-.262,rS:-.262,rB:-.262,y:-.07,ly:.07,ax:'y',rad:.013,fixed:1},micstand:{l:-.42,rS:-.28,rad:.014},
  toycar:{y:-.08},bell:{y:.28,rad:.013},visor:{rS:.11,rB:.11,ax:'z',rad:.019},stamp:{rS:-.12,rB:-.12,rad:.031},thumb:{rad:.017},sock:{rad:.016},baton:{rad:.031},mic:{rad:.023},club:{rad:.023},nozzle:{rad:.026},ratchet:{rad:.026},skillet:{rad:.023},
  stick:{rad:.021},cane:{rad:.017},rose:{rad:.012},fork:{rad:.013},ringlight:{rad:.013},watch:{rad:.013},hourglass:{rad:.017},tripod:{rad:.024},gram:{rad:.066}})[wk]||{},su=SIZEUP[wk]||1,H2=g.userData.hold;for(const k in ov)H2[k]=typeof ov[k]==='number'&&k!=='fixed'?ov[k]*su:ov[k];if(su>1&&!ov.rad)H2.rad=Math.min(.034,H2.rad*su)}
 bake(g); /* fold the plain pieces of a bat into one mesh too: the keyboard was fifty-one draws (ours, look pass) */
 return g}

/* =====================================================================
   the body
   ===================================================================== */
const _gv=new T3.Vector3(),_gv2=new T3.Vector3(),_hv=new T3.Vector3();
const GQ0=new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0,1,0),-Math.PI/2); /* a resting fist: what it would hold points forward */
const SK={hipY:.86,thigh:.4,shin:.38,torso:.5,shW:.218,upper:.27,fore:.25,neck:.05,headR:.128};
function buildChar(c,o){
 o=o||{};let L=c.look;const kind=L.k||(L.eye?'eye':'human');
 /* Will, Dec 11: "Can dress people just wear pants that work with canon." The four people the fighter draws in a dress or a robe (Erin, the Elder, David, Mort)
    play ball in trousers: same top, same colours, the trousers a darker cut of the same cloth, the gold cord kept as a belt, and the hem's trim moved down to the cuffs.
    The fighter's look data is not touched; this is how they dress for the league. The Algorithm and The Feed have no legs and stay as they are. */
 if(L.dress&&kind==='human')L=Object.assign({},L,{dress:0,robe:1,bot:shade(L.top,.6),sleeve:L.sleeve||L.top});
 if(typeof lookPre==='function')L=lookPre(c,L,kind); /* ch_look.js: a few looks dressed for the league (ours) */
 const acc=L.acc||[],has=a=>acc.indexOf(a)>=0;
 /* TOY HEADS (ours, thirty-seventh pass): a bigger head on everybody, the way a toy or a Saturday-morning ballgame draws them, so a face reads from the far end of a phone. The babies get a baby's head and Byron is the tallest man in the league, being forty feet tall. */
 const bd=BODY[c.id]||{},fem=!!FEM[c.id],W=(bd.w||L.w||1),s=(c.sc||L.s||1)*(bd.tall||1),hs=(L.hs?L.hs*1.05*1.5:kind==='human'?1.2*TOYH:kind==='dog'?1.32*1.1:kind==='shell'?1.3*1.08:kind==='robot'?1.1:1)*(bd.hd||1);
 const belly=bd.belly||0,shw=(bd.sh||1)*W*(fem?.92:1),lean=bd.lean||1,armk=(bd.arm||1)*lean;
 const root=new T3.Group(),J={};const ch={root,J,c,kind,s,height:1.78*s,hunch:bd.hunch||0,sw:[]};_sw=ch.sw;
 const sc=grp(root);sc.scale.setScalar(s);J.rootS=sc;
 const skin=kind==='dog'?L.c:kind==='shell'?L.c:kind==='robot'?L.c:(L.skin||'#e8b890');
 const top=kind==='human'||kind==='eye'?L.top:skin,top2=L.top2||shade(top,1.25),bot=L.bot||top,over=L.over;
 const long=!!(L.hood||L.dress||L.sleeve||has('tie')||has('cardi')||has('zip')||kind!=='human'&&kind!=='eye'||kind==='eye');
 const shiba=kind==='dog'&&L.ear==='up',slv=L.sleeve||top,fore=long?(kind==='human'||kind==='eye'?slv:skin):skin,hand=L.glove||(kind==='eye'?L.skin:shiba?L.c2:skin);
 const legc=L.dress?(kind==='eye'?top:bot):(over||bot),boot=L.boot||(shiba?L.c2:kind==='dog'||kind==='shell'?shade(skin,.8):kind==='robot'?L.c2:'#2a2a32');
 const metal=kind==='robot';const M=(col)=>metal?mat(col,{sh:90,spec:0xffffff}):mat(col);
 const legS=(kind==='dog'?.8:kind==='shell'?.72:1)*(bd.leg||1),TH=SK.thigh*legS,SHN=SK.shin*legS,hipY=(TH+SHN+.08);
 /* body (hips) */
 const body=J.body=grp(sc,0,hipY,0);ch.hipY=hipY;
 const hipW=.098*W*(fem?1.06:1)*(kind==='shell'?1.5:1);
 /* the seat of the trousers: one piece as wide as both legs, flush with the front of the thighs, so a leg can swing without its top showing.
    Nothing here under a dress or a robe. */
 const tr0=.098*lean*(kind==='shell'?1.4:kind==='dog'?.9:1)*(metal?.7:1),hipX=hipW+tr0*1.12+.004,hipZ=tr0*(kind==='dog'?.8:.84)+belly*.02,hipH=kind==='dog'?.066:.08;
 const pelR=y=>hipX*Math.sqrt(Math.max(.02,1-((y+.02)/hipH)*((y+.02)/hipH))); /* how wide the seat is at a height above the hip joint */
 const tuck=!!(L.belt||has('toolbelt'));
 if(!(L.dress&&kind==='human')&&kind!=='eye'&&!metal)mk(gSph(),M(kind==='human'?legc:skin),body,0,-.02,0,hipX,hipH,hipZ);
 else if(metal)mk(gSph(),M(legc),body,0,-.05,0,.186*W,.1,.12);
 /* legs */
 ['L','R'].forEach((sd,i)=>{const sg=i?-1:1,tr=.098*lean*(kind==='shell'?1.4:kind==='dog'?.9:1)*(metal?.7:1),sr=.077*lean*(kind==='shell'?1.4:kind==='dog'?.85:1)*(metal?.7:1);
  const hip=J['l'+sd]=grp(body,sg*hipW,0,0);mk(metal?gCap(tr,TH-tr):gLimb(tr*1.12,tr*.8,TH,.05,1),M(legc),hip,0,metal?-TH/2:0,0);
  const knee=J['k'+sd]=grp(hip,0,-TH,0);if(metal)mk(gSph(),M(L.c2),knee,0,0,0,tr*1.1);else if(kind!=='eye')/* a knee (thirty-second pass): the thigh and the shin were two tubes that met at a seam, and a bent leg showed the gap. A round joint the colour of the leg closes it. */mk(gSph(),M(legc),knee,0,-.004,.002,tr*.795,tr*.82,tr*.8);
  mk(metal?gCap(sr,SHN-sr):gLimb(sr*1.02,sr*.7,SHN,.22),M(L.dress&&kind==='human'?bot:legc),knee,0,metal?-SHN/2:0,0);
  const sho=kind==='human'&&SHOE[c.id]||null,shc=sho?sho[1]:boot;
  const ft=mk(gBox(),sho&&sho[0]==='dress'?mat(shc,{sh:90}):M(shc),knee,0,-SHN-.03,.055,.125*(kind==='shell'?1.5:1),sho&&sho[0]==='slipper'?.075:.1,sho&&sho[0]==='clog'?.26:.29);ft.geometry=GEO.ft||(GEO.ft=roundBox(1,1,1,.3));if(kind==='human')mk(gBox(),sho?sho[2]:L.boot?shade(L.boot,.7):'#e8e8ec',knee,0,-SHN-.072,.055,.118,sho&&sho[0]==='boot'?.03:.02,.28);
  if(sho){const k0=sho[0];if(k0==='sneaker'){mk(gBox(),M(shade(shc,1.25)),knee,0,-SHN-.035,.175,.1,.07,.06);for(let q=0;q<3;q++)mk(gBox(),M('#fbfbf6'),knee,0,-SHN+.022,.03+q*.035,.07,.008,.014);mk(gBox(),M(sho[2]),knee,0,-SHN-.03,-.085,.1,.06,.03)}
   else if(k0==='boot'){mk(gCyl(1,1,10),M(shc),knee,0,-SHN+.06,-.01,sr*1.22,.13,sr*1.22);mk(gBox(),M(shade(shc,.7)),knee,0,-SHN-.03,.17,.12,.085,.07)}
   else if(k0==='clog'){mk(gSph(),M(shade(shc,1.15)),knee,0,-SHN-.01,.1,.07,.05,.1)}
   else if(k0==='slipper'){mk(gBox(),M(shade(shc,1.3)),knee,0,-SHN+.012,.05,.127,.02,.2);mk(gSph(),M(sho[2]),knee,0,-SHN+.02,.15,.03,.02,.03)}
   else if(k0==='dress'){mk(gBox(),M(shade(shc,.6)),knee,0,-SHN-.03,-.08,.11,.075,.05)}}
  if(kind==='human'&&!L.dress)mk(gCyl(1,1),M(L.robe?(L.trim||L.top2||shade(legc,.82)):shade(legc,.82)),knee,0,-SHN+.05,0,sr*1.12,.04,sr*1.12);
  if(has('cargo'))mk(gBox(),mat(shade(legc,.85)),hip,sg*.07,-.24,0,.05,.12,.1);
  if(has('stripe'))mk(gBox(),'#f8f8f8',hip,sg*(tr+.003),-TH/2,0,.012,TH*.9,.03),mk(gBox(),'#f8f8f8',knee,sg*(sr+.003),-SHN/2,0,.012,SHN*.9,.03)});
 /* spine + torso */
 const spine=J.spine=grp(body,0,.04,0);const TL=SK.torso*(kind==='dog'?.92:kind==='shell'?1.05:1),sx=shw*(kind==='shell'?1.5:1);
 const prof=fem?[[.15,0],[.16,.06],[.136,.2],[.168,.33],[.192,.4],[.168,.46],[.078,.5],[.052,.53]]:[[.168,0],[.176+belly*.07,.08],[.18+belly*.09,.18],[.2,.32],[.226,.42],[.192,.475],[.088,.51],[.058,.53]];
 let torso;const bust=fem&&s>.7?.146:0;
 /* the torso is a lathe; a gut is pushed into its front (no ball stuck on), and everything worn on the chest asks fz() where the cloth is */
 const TZ0=.64+belly*.28+(kind==='shell'?.25:0);let P=prof.map(p=>[p[0]*sx,p[1]*TL/.5]);
 if(belly>.2){const Q=[];P.forEach((p,i)=>{if(i&&i<5){const a=P[i-1],n=Math.max(1,Math.round((p[1]-a[1])/.03));for(let k=1;k<n;k++)Q.push([a[0]+(p[0]-a[0])*k/n,a[1]+(p[1]-a[1])*k/n])}Q.push(p)});P=Q}
 const rAt=y=>{if(y<=P[0][1])return P[0][0];for(let i=1;i<P.length;i++)if(y<=P[i][1]){const a=P[i-1],b=P[i];return a[0]+(b[0]-a[0])*(y-a[1])/((b[1]-a[1])||1)}return P[P.length-1][0]};
 const gut=y=>belly>.2?(belly-.1)*.105*Math.exp(-((y-.15)/.125)*((y-.15)/.125)):0;
 const fz=(y,x)=>{const r=rAt(y),xx=Math.min(Math.abs(x||0),r*.97),f=Math.sqrt(1-xx*xx/(r*r));return r*f*TZ0+gut(y)*f*f};
 const lie=(y0,y1,x)=>Math.atan2(fz(y1,x)-fz(y0,x),y1-y0); /* how far a strip between two heights leans to lie on the chest */
 const swell=(geo,np,seg)=>{if(belly>.2){const a=geo.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);if(z>0){const f=z/(Math.hypot(x,z)||1);a.setZ(i,z+gut(a.getY(i))*f*f/TZ0)}}
   geo.computeVertexNormals();const n=geo.attributes.normal;for(let j=0;j<np;j++){const k=seg*np+j,ax=(n.getX(j)+n.getX(k))/2,ay=(n.getY(j)+n.getY(k))/2,az=(n.getZ(j)+n.getZ(k))/2;n.setXYZ(j,ax,ay,az);n.setXYZ(k,ax,ay,az)}}return geo};
 const lathe=(pts,col,o,zs,onHips)=>mk(swell(new T3.LatheGeometry(pts.map(q=>new T3.Vector2(q[0],q[1])),18,Math.PI),pts.length,18),typeof col==='string'?mat(col,o):col,onHips?body:spine,0,onHips?.04:0,0,1,1,TZ0*(zs||1));
 const layer=(y0,y1,off,col,n)=>{const pts=[];n=Math.max(n||6,belly>.2?Math.ceil((y1-y0)/.03):1);for(let k=0;k<=n;k++){const y=y0+(y1-y0)*k/n;pts.push([rAt(y)+off,y])}return lathe(pts,col,{ds:1})}; /* a second skin over the shirt: vest, overalls, bands */
 /* a flat band that lies on the chest between two points (ties, straps, zips, sashes); back=1 lays it on the back instead */
 const bzf=(y,x)=>{const r=rAt(y),xx=Math.min(Math.abs(x||0),r*.97);return -r*Math.sqrt(1-xx*xx/(r*r))*TZ0};
 const ribbon=(x0,y0,x1,y1,w,col,e,n,back)=>{n=n||8;const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,px=-dy/l*w/2,py=dx/l*w/2,v=[],ix=[];
  for(let k=0;k<=n;k++){const cx=x0+dx*k/n,cy=y0+dy*k/n,zc=back?bzf(cy,cx)-(e||.005):Math.max(fz(cy,cx),bust&&Math.abs(cx)<.1&&cy>.27&&cy<.43?bust-.004:0)+(e||.005);v.push(cx+px,cy+py,zc,cx-px,cy-py,zc);if(k<n){const a=k*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return mk(g,mat(col,{ds:1}),spine)};
 /* a patch of another colour that lies on the front of the body and follows its shape: wf(t) is its half-width from bottom (0) to top (1) */
 const patch=(y0,y1,wf,col,e)=>{const NR=9,NC=8,v=[],ix=[];for(let r=0;r<=NR;r++){const t=r/NR,y=y0+(y1-y0)*t,hw=wf(t);for(let k=0;k<=NC;k++){const x=-hw+2*hw*k/NC;v.push(x,y,fz(y,x)+(e||.006)-Math.abs(x)*.03)}}
  for(let r=0;r<NR;r++)for(let k=0;k<NC;k++){const a=r*(NC+1)+k,b=a+NC+1;ix.push(a,a+1,b,a+1,b+1,b)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return mk(g,mat(col,{ds:1}),spine)};
 const strip=(x,y0,y1,w,col,e)=>ribbon(x,y0,x,y1,w,col,e,Math.ceil((y1-y0)/.03));
 if(metal){torso=mk(gBox(),M(L.c),spine,0,TL*.5,0,.4*W,TL*.92,.26);torso.geometry=GEO.rb||(GEO.rb=roundBox(1,1,1,.12));mk(gBox(),M(L.c2),spine,0,TL*.5,.132,.24,.2,.02);mk(gCyl(1,1),mat(L.glow,{e:L.glow,ei:1}),spine,0,TL*.56,.14,.045,.02,.045,1.5708);
  mk(gCyl(1,1),M(L.c2),spine,0,.02,0,.12,.08,.1)}
 else{torso=lathe(P,top);
  /* an untucked shirt hangs over the seat; a tucked one stops at the belt; overalls come up to the ribs in their own colour */
  /* the shirt stops at the waist, above where the legs turn, and the seat below it is all one colour with the legs: nothing to poke through.
     A darker hem (or the belt) covers the join; overalls carry their own colour up to the ribs. */
  if(kind==='human'&&!L.dress){if(over)layer(-.012,fem?.39:.3,.013,over,6);else if(!tuck){const hr=Math.max(rAt(0)+.004,pelR(.035)+.008);lathe([[hr+.004,-.03],[hr+.003,-.005],[rAt(.03)+.003,.03],[rAt(.06)+.002,.06]],shade(top,.9),{ds:1})}}
  if(fem&&s>.7)mk(gSph(),mat(over||top),spine,0,.35,.065,.135*sx,.075,.075)}
 ch.leg={w:hipW,th:TH,sh:SHN};ch.TL=TL;ch.dim={rx:.2*sx+belly*.03,rz:.2*sx*TZ0+(belly>.2?(belly-.1)*.08:0),TL}; /* the trunk as an egg, for keeping hands and bats out of it */
 if((kind==='human'||metal)&&!has('cape')&&s>.6){const bt=backTex(c,top),bm=new T3.MeshLambertMaterial({map:bt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});let pm;
  if(metal){pm=new T3.Mesh(new T3.PlaneGeometry(.32,.26),bm);pm.position.set(0,TL*.52,-.134);pm.rotation.y=Math.PI}
  else{pm=new T3.Mesh(new T3.CylinderGeometry(.238*sx,.212*sx+belly*.03,.34,10,1,true,Math.PI-.78,1.56),bm);pm.position.set(0,TL*.58,0);pm.scale.z=.64+belly*.28}
  spine.add(pm)}
 if(kind==='dog'){if(shiba)patch(.0,.435,t=>.045+.075*Math.sin(Math.min(1,t)*2.7),L.c2,.007);else patch(.03,.4,t=>.03+.075*Math.sin(t*3.0),L.c2,.007)}
 if(kind==='shell'){ /* the shell on the back, and a plated belly */
  mk(gCapS(1.75),mat(L.c2),spine,0,.26,-.1,.36*W,.36,.3,-1.45);mk(gSph(),mat(shade(L.c2,.7)),spine,0,.26,-.07,.385*W,.4,.14);mk(gSph(),mat(shade(L.c,1.35)),spine,0,.2,.12,.21,.26,.1);
  if(L.spike)for(let i=0;i<9;i++){const a=(i%3-1)*.2,b=Math.floor(i/3)*.19+.08;mk(gCone(6),mat('#e8dcc0'),spine,a*1.1,b,-.36+Math.abs(a)*.3-(b-.27)*(b-.27)*.9,.04,.13,.04,-1.5,0,-a*2)}
  else for(let i=0;i<6;i++){const a=(i%2-.5)*.26,b=Math.floor(i/2)*.17+.1;mk(gSph(),mat(shade(L.c2,1.2)),spine,a,b,-.33,.085,.07,.04)}}
 /* arms */
 const shY=TL*.86,shX=(SK.shW*sx)+(metal?.04:0);
 ['L','R'].forEach((sd,i)=>{const sg=i?-1:1,ur=.064*armk*(kind==='shell'?1.4:1)*(metal?.62:1),fr=.056*armk*(kind==='shell'?1.4:1)*(metal?.62:1);
  const sh=J['a'+sd]=grp(spine,sg*shX,shY,0);mk(gSph(),M(kind==='human'||kind==='eye'?slv:skin),sh,sg*-.012,-.01,0,ur*1.08);
  mk(metal?gCap(ur,SK.upper-ur):gLimb(ur*1.1,ur*.84,SK.upper,.1),M(kind==='human'||kind==='eye'?slv:skin),sh,0,metal?-SK.upper/2:0,0);
  if(kind==='human'&&!long)mk(gCyl(1,1),mat(L.top2||shade(top,.8)),sh,0,-SK.upper+.05,0,ur*1.1,.035,ur*1.1);
  const el=J['e'+sd]=grp(sh,0,-SK.upper,0);if(metal)mk(gSph(),M(L.c2),el,0,0,0,ur*1.15);else /* and an elbow */mk(gSph(),M(kind==='human'||kind==='eye'?(long?slv:skin):skin),el,0,-.002,-.003,ur*.87,ur*.9,ur*.87);
  mk(metal?gCap(fr,SK.fore-fr):gLimb(fr*1.1,fr*.72,SK.fore,.13),M(metal?L.c:fore),el,0,metal?-SK.fore/2:0,0);
  const hd=J['h'+sd]=grp(el,0,-SK.fore-.03,0);
  if(c.wk==='fins'&&kind==='shell')mk(gSph(),mat(shade(L.c,.85)),hd,0,-.06,0,.12,.17,.035);
  else if(kind==='shell')mk(gSph(),M(hand),hd,0,0,0,.064*1.4,.074*1.4,.054);
  else{ /* a fist: the back of the hand, four fingers curled round whatever goes through it, a thumb across the front. The whole thing turns to face what it holds (gripTo). */
   const G=J['g'+sd]=grp(hd),hc=M(metal?L.c2:hand),hk=M(shade(metal?L.c2:hand,.86));G.quaternion.copy(GQ0);G.scale.setScalar((armk>1.1?1.34:1.24)*(kind==='dog'?1.08:1)*1.1);/* toy mitts: a size up (ours, thirty-seventh pass) */
   const P=J['p'+sd]=grp(G);mk(gBox(),hc,P,0,.03,-.002,.084,.05,.062).geometry=GEO.ft||(GEO.ft=roundBox(1,1,1,.3));
   const F=J['f'+sd]=grp(G);for(let k=0;k<4;k++)mk(gTor(.4,Math.PI*1.25),k%2?hk:hc,F,-.0315+k*.021,0,0,.03,.03,.03,0,Math.PI/2,Math.PI*.9);
   mk(gCap(.0115,.034),hc,P,sg*.006,.014,.036,1,1,1,0,0,1.5708);mk(gSph(),hk,P,0,-.024,0,.034,.0165,.0165)}
  if(kind==='shell'&&c.wk==='claws')for(let k=-1;k<=1;k++)mk(gCone(5),'#f0e8d0',hd,k*.035,-.085,.02,.014,.07,.014,Math.PI);
  if((kind==='human'||kind==='eye')&&long&&!L.glove)mk(gCyl(1,1.04),M(shade(slv,.82)),el,0,-SK.fore+.012,0,fr*.86,.03,fr*.86);
  if(has('watch')&&i===0)mk(gCyl(1,1),'#e8e8f0',el,0,-SK.fore+.02,0,fr*1.25,.03,fr*1.25);
  if(has('wrist'))mk(gCyl(1,1),L.wrc||'#f8f8f8',el,0,-SK.fore+.03,0,fr*1.25,.05,fr*1.25);
  if(L.dress&&kind!=='human'||kind==='eye')mk(gCyl(.75,1.5),mat(slv),el,0,-SK.fore*.55,0,fr*1.3,SK.fore*.9,fr*1.3)});
 /* clothes on the torso */
 const TZ=TZ0,FZ=(y,x,e)=>Math.max(fz(y,x),Math.abs(x||0)<.1&&y>.28&&y<.42?bust-.006:0)+(e||0);
 if(kind==='human'){
  const sk=L.dress?(ch.skirt=grp(body,0,.06,0)):null;if(sk)ch.skLen=L.cord?.78:.62;
  if(!L.dress&&s>.7){ /* back pockets, and a fly */
   [-1,1].forEach(q=>mk(gBox(),shade(legc,.82),body,q*hipX*.4,-.062,-hipZ*.8,.07,.06,.014,.3));}
  if(L.belt||has('toolbelt')){const bx=Math.max((.168+belly*.07)*sx*1.03,pelR(.05)+.008);mk(gCyl(1,1,16),L.belt||'#5a3a20',spine,0,.025,0,bx,.05,Math.max(bx*TZ*1.03,hipZ*.8));mk(gBox(),mat('#d8c070',{sh:80}),spine,0,.025,Math.max(bx*TZ*1.03,hipZ*.8),.04,.036,.012);
   if(has('toolbelt')){[-1,1].forEach(q=>mk(gBox(),'#6a4a28',spine,q*.13*sx,-.02,.07,.07,.1,.05));mk(gBox(),'#c8ccd4',spine,.17*sx,-.03,.0,.02,.14,.03);mk(gBox(),'#c83030',spine,-.19*sx,-.04,0,.025,.1,.03)}}
  if(over){ /* overalls / coveralls: the bib pocket and the two straps (the bib itself is the layer above) */
   mk(gBox(),shade(over,.8),spine,0,.2,fz(.2)+.016,.1,.075,.012,lie(.16,.24));[-1,1].forEach(q=>{strip(q*.085*sx,fem?.38:.29,.475,.036,over,.016);mk(gBox(),over,spine,q*.085*sx,.45,-.01,.036,.03,rAt(.45)*TZ0*1.7);mk(gSph(),mat('#d8c070',{sh:80}),spine,q*.085*sx,fem?.385:.3,FZ(fem?.385:.3,q*.085*sx,.02),.014)})}
  if(L.hood){mk(gSph(),L.hood,spine,0,TL*.93,-.075,.13,.1,.1);mk(gBox(),shade(L.hood,.8),spine,0,.14,fz(.14)+.002,.17,.09,.03,lie(.09,.19));[-1,1].forEach(q=>mk(gCyl(1,1),'#e8e8e8',spine,q*.03,.36,FZ(.36,.03,.005),.005,.12,.005))}
  if(has('tie')){mk(gBox(),'#f4f4f4',spine,0,.4,FZ(.4,0,-.008),.07,.12,.03);strip(0,.17,.43,.04,L.pc||'#b82828',.008);mk(gBox(),L.pc||'#b82828',spine,0,.435,FZ(.435,0,.012),.05,.04,.02)}
  if(has('lapel'))[-1,1].forEach(q=>mk(gBox(),shade(top,.72),spine,q*.065*sx,.36,FZ(.36,.065*sx,.004),.05,.2,.02,lie(.27,.45,.065*sx),0,q*.35));
  if(has('pin'))mk(gSph(),mat(L.pinc||'#f8d030',{sh:80}),spine,.085*sx,.38,FZ(.38,.085*sx,.01),.014);
  if(has('badge'))mk(gCyl(1,1,5),mat('#f0c030',{sh:80}),spine,.08*sx,.36,FZ(.36,.08*sx,.006),.028,.01,.028,1.5708);
  if(has('patch'))mk(gBox(),L.pc?shade(L.pc,1.5):'#f4f4f4',spine,-.085*sx,.36,FZ(.36,.085*sx,.003+(over?.01:0)),.06,.03,.01,lie(.32,.4,.085*sx));
  if(has('pocket'))mk(gBox(),shade(top,.8),spine,.085*sx,.34,FZ(.34,.085*sx,.003),.055,.055,.01,lie(.3,.38,.085*sx));
  if(has('pencil'))mk(gCyl(1,1),'#f0c030',spine,.085*sx,.37,FZ(.37,.085*sx,.012),.005,.08,.005);
  if(has('zip'))strip(0,.04,.48,.012,'#e8e8e8',.004);
  if(has('buttons'))for(let i=0;i<4;i++)mk(gSph(),'#f4f4f4',spine,0,.12+i*.09,FZ(.12+i*.09,0,.004),.011);
  if(has('susp'))[-1,1].forEach(q=>strip(q*.08*sx,.06,.48,.022,'#8a3030',.006));
  if(has('hivis')){layer(.07,.465,.014,'#d8f020',7);layer(.185,.22,.018,'#c8c8d0',1);layer(.325,.36,.018,'#c8c8d0',1);[-1,1].forEach(q=>strip(q*.07*sx,.23,.46,.03,'#c8c8d0',.02))}
  if(has('apron')){/* the bib lies on the shirt (thirty-seventh pass: it was a flat board that stood off the chest whenever she leaned), and the skirt of it hangs close over the trousers instead of sticking out like a shelf */
   if(sk)mk(gBox(),L.apc||'#f4f0e0',spine,0,.27,Math.max(fz(.17),fz(.27),fz(.37),bust)+.008,.2*sx,.26,.012,fem?.04:lie(.16,.38));else patch(.12,.4,u=>(.075+.02*u)*sx,L.apc||'#f4f0e0',.012+(bust?.018:0));
   mk(gBox(),L.apc||'#f4f0e0',sk||body,0,sk?-.25:-.17,sk?.222:hipZ+.034,.3*sx,.38,.012,sk?-.2:-.07);mk(gBox(),shade(L.apc||"#f4f0e0",.85),sk||body,0,sk?-.23:-.14,sk?.232:hipZ+.042,.13,.09,.01,sk?-.2:-.07);mk(gCyl(1,1,16),L.apc||'#f4f0e0',spine,0,.06,0,rAt(.06)+.006,.03,(rAt(.06)+.006)*TZ0+gut(.06))}
  if(has('chain'))mk(gTor(.09),mat('#f0c030',{sh:90}),spine,0,TL*.82,.055,.085,.1,.085,1.15);
  if(has('pouch'))mk(gBox(),'#3a3a44',spine,.03,.07,fz(.07,.03)+.02,.15,.07,.05,0,0,-.2);
  if(has('sash')){const col=L.sashc||'#f0d040',a=.28*Math.sin(.62),b=.28*Math.cos(.62);ribbon(a,.26-b,-a,.26+b,.06,col,.011,12);ribbon(a,.26-b,-a,.26+b,.06,col,.006,12,1)}
  if(has('holster'))mk(gBox(),'#2a2420',body,-(hipX+.018),-.04,.02,.05,.14,.09);
  if(has('scarf')){mk(gTor(.3),L.sc||'#7a3ab0',spine,0,TL*.93,0,.085,.085,.07,1.5708);mk(gBox(),L.sc||'#7a3ab0',spine,.05,TL*.76,FZ(TL*.76,.05,.01),.05,.17,.02)}
  if(has('cape')){const cg=sway(spine,'cape',0,TL*.7,-Math.max(.135,rAt(TL*.7)*TZ0+.014));mk(gBox(),mat(L.sc||'#7a3ab0',{ds:1}),cg,0,-.31,-.012,.34*sx,.62,.015);mk(gBox(),mat(shade(L.sc||'#7a3ab0',.75),{ds:1}),cg,0,-.6,-.013,.34*sx,.04,.016)}
  if(has('cardi'))[-1,1].forEach(q=>strip(q*.115*sx,.02,.46,.1,'#c8b890',.012));
  if(has('baby')){ /* the carrier, with the little one in it */
   const cz=Math.max(fz(.14),fz(.24),fz(.34),bust)+.03;mk(gBox(),'#4a4a58',spine,0,.24,cz,.2,.24,.09).geometry=GEO.rb||(GEO.rb=roundBox(1,1,1,.12));mk(gSph(),L.skin,spine,0,.4,cz+.03,.065);mk(gCapS(1.3),L.babyc||'#f8d030',spine,0,.41,cz+.03,.07,.07,.07,-.3);
   [-1,1].forEach(q=>mk(gBox(),'#4a4a58',spine,q*.1,.38,.02,.03,.2,rAt(.38)*TZ0*2+.02))}
  if(has('timerings')){const rg=J.rings=grp(spine,0,.22,0);[0,1].forEach(i=>mk(gTor(.04),mat('#9ffcff',{e:'#5ad8e0',ei:.9}),rg,0,i*.2-.06,0,.36+i*.05,.36+i*.05,.3,1.5708+(i?.3:-.22)))}
  if(has('clock'))mk(gCyl(1,1),mat('#f0c030',{sh:80}),spine,0,.3,FZ(.3,0,.008),.05,.012,.05,1.5708),mk(gCyl(1,1),'#fbfbf0',spine,0,.3,FZ(.3,0,.015),.04,.006,.04,1.5708);
  if(L.dress){ /* robe or dress skirt */
   const len=L.cord?.78:.62,hipS=Math.max(.205,hipW+tr0+.02);/* the bell closes over at the top in one curve, so there is no open rim round the waist to stand out like a rolled-up band when she bends */
   {const hk=hipS/.205;mk(new T3.LatheGeometry([[.35,-len],[.3,-len*.56],[.255,-.23],[.225*hk,-.13],[.2*hk,-.055],[.172*hk,.005],[.135*hk,.05],[.085*hk,.078],[.001,.088]].map(q=>new T3.Vector2(q[0],q[1])),20),mat(top,{ds:1}),sk,0,0,0,1,1,TZ+.14)}if(L.trim||L.top2)mk(gCyl(.35,.36,16),mat(L.trim||top2,{ds:1}),sk,0,-len+.02,0,1,.05,TZ+.14);
   if(L.cord)mk(gTor(.1),L.cord,spine,0,.05,0,rAt(.05)+.004,(rAt(.05)+.004)*TZ,.1,1.5708)}
  if(L.robe&&L.cord)mk(gTor(.1),L.cord,spine,0,.05,0,rAt(.05)+.004,(rAt(.05)+.004)*TZ,.1,1.5708);
  if(L.top2&&!L.dress&&!L.hood)mk(gTor(.22),top2,spine,0,TL*.955,0,.07,.07,.06,1.5708);
 }
 if(kind==='eye'){mk(gCyl(.16,.38,18),mat(top,{ds:1}),body,0,-.36,0,1,1.0,.9);mk(gCyl(.38,.39,18),mat(top2,{ds:1}),body,0,-.84,0,1,.06,.9);mk(gCapS(1.9),mat(top2,{ds:1}),spine,0,TL+.1,-.03,.2,.22,.2,.25);mk(gTor(.1),'#d8b040',spine,0,.03,0,.165,.15,.1,1.5708);
  J.lL.visible=false;J.lR.visible=false}
 if(kind==='dog'){mk(gTor(.2),c.id==='louie'?'#c83030':'#3a5ad0',spine,0,TL*.93,.01,.085,.085,.07,1.5708);mk(gCyl(1,1),mat('#f0c030',{sh:80}),spine,0,TL*.86,.09,.022,.008,.022,1.5708);
  if(L.ear==='up'){const t=grp(spine,0,.02,0),zb=-(rAt(.02)*TZ0+.012);const TP=[[0,0,.05],[.05,-.055,.05],[.115,-.09,.048],[.178,-.085,.045],[.212,-.056,.041],[.198,-.042,.036],[.17,-.048,.03]];for(let k=0;k<TP.length-1;k++)for(let j=0;j<3;j++){const a=TP[k],b=TP[k+1],u=j/3,y=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,r=a[2]+(b[2]-a[2])*u;mk(gSph(),mat(k>3?L.c2:L.c),t,0,y,z,r);if(k<4)mk(gSph(),mat(L.c2),t,0,y-.012,z+.022,r*.78)}t.position.z=zb;t.scale.setScalar(1.3);J.tail=t}else{J.tail=grp(spine,0,.05,-.13);mk(gSph(),mat(L.c2),J.tail,0,.02,-.02,.045,.05,.06)}}
 if(J.tail){J.tail.userData.sw='tail';ch.sw.push(J.tail)}
 if(metal&&c.id==='bottie')mk(gTor(.1),mat('#f0c030',{sh:90}),spine,0,TL*.8,.09,.1,.12,.1,1.2);
 /* neck + head */
 const neck=J.neck=grp(spine,0,TL+ (kind==='shell'?-.02:.0),kind==='shell'?.06:0);
 mk(gCyl(1,1.1),M(kind==='human'?skin:kind==='eye'?top:skin),neck,0,.02,0,.06*(kind==='shell'?1.6:kind==='dog'?1.4:1),.1,.06*(kind==='shell'?1.6:kind==='dog'?1.4:1));
 const head=J.head=grp(neck,0,SK.neck+SK.headR*hs*(kind==='eye'?1.5:1),0);const HR=SK.headR;head.scale.setScalar(hs);ch.headY=hipY+.04+TL+SK.neck+SK.headR*hs;
 const ftx=kind==='robot'?null:faceTex(c,kind);
 const fm=ftx?rim(new T3.MeshLambertMaterial({map:ftx})):null;ch.fm=fm;ch.faces={n:ftx};ch.fx='n';
 if(kind==='human'){
  mk(gSph(),fm,head,0,0,0,HR,HR*1.12,HR*1.04);mk(gSph(),shade(skin,.94),head,0,-.014,HR*1.0,.024,.028,.032); /* nose */
  [-1,1].forEach(q=>mk(gSph(),skin,head,q*HR*.98,0,0,.02,.034,.026));
  hairHat(c,head,HR,has)}
 else if(kind==='dog'){const jow=L.ear==='flop';
  mk(gSph(),fm,head,0,0,0,HR*1.12,HR*1.08,HR*1.05);
  if(jow){ /* the bulldog: a wide muzzle, jowls, an underbite, ears that fold over */
   mk(gSph(),L.c2,head,0,-HR*.34,HR*.86,HR*.74,HR*.5,HR*.5);mk(gSph(),'#1a1210',head,0,-HR*.2,HR*1.3,.034,.026,.024);
   [-1,1].forEach(q=>{mk(gSph(),L.c2,head,q*HR*.52,-HR*.62,HR*.74,HR*.36,HR*.42,HR*.36);mk(gBox(),L.c2,head,q*HR*.98,HR*.5,-.01,.04,.1,.07,0,0,q*-.5);mk(gSph(),L.c2,head,q*HR*.9,-HR*.25,.02,.04,.07,.06)});
   mk(gCone(5),'#fbfbf0',head,-.03,-HR*.5,HR*1.16,.012,.03,.012,0);mk(gCone(5),'#fbfbf0',head,.03,-HR*.5,HR*1.16,.012,.03,.012,0)}
  else{ /* the shiba: a proper muzzle with the red running down the bridge of it, white cheeks that run into the muzzle, big pricked ears with pale insides */
   mk(gSph(),L.c2,head,0,-HR*.38,HR*.68,HR*.6,HR*.44,HR*.56);mk(gSph(),L.c2,head,0,-HR*.32,HR*1.14,HR*.36,HR*.29,HR*.42);
   mk(gSph(),L.c,head,0,-HR*.1,HR*1.02,HR*.27,HR*.2,HR*.46);mk(gSph(),'#1a1210',head,0,-HR*.2,HR*1.54,HR*.19,HR*.145,HR*.13);
   mk(gSph(),shade(L.c2,.9),head,0,-HR*.58,HR*.96,HR*.25,HR*.13,HR*.36);
   [-1,1].forEach(q=>{mk(gSph(),L.c2,head,q*HR*.64,-HR*.44,HR*.36,HR*.44,HR*.42,HR*.56);mk(gSph(),L.c2,head,q*HR*.92,-HR*.5,HR*.04,HR*.2,HR*.32,HR*.3,0,0,q*.4);
    mk(gCone(4),L.c,head,q*HR*.6,HR*1.12,-HR*.12,HR*.5,HR*1.0,HR*.3,-.1,q*.6,q*-.22);mk(gCone(4),L.c2,head,q*HR*.6,HR*1.07,-HR*.02,HR*.29,HR*.66,HR*.15,-.1,q*.6,q*-.22)})}}
 else if(kind==='shell'){
  mk(gSph(),fm,head,0,0,0,HR*1.2,HR*1.02,HR*1.12);mk(gSph(),shade(L.c,.85),head,0,-HR*.4,HR*.82,HR*.8,HR*.46,HR*.62);
  mk(gSph(),'#1a1210',head,-.022,-HR*.2,HR*1.36,.008);mk(gSph(),'#1a1210',head,.022,-HR*.2,HR*1.36,.008);
  if(L.spike)for(let i=0;i<3;i++)mk(gCone(5),'#e8dcc0',head,0,HR*(1-.02*i),-i*.05,.022,.07,.022,-.4-i*.5)}
 else if(kind==='eye'){mk(gSph(),fm,head,0,0,0,HR*1.6,HR*1.6,HR*1.6);mk(gSph(),mat(L.eye,{op:.16,e:L.eye,ei:1}),head,0,0,0,HR*1.9)}
 else if(kind==='robot'){
  const h=mk(gBox(),M(L.c),head,0,.01,0,HR*2.3,HR*1.9,HR*1.9);h.geometry=GEO.rb||(GEO.rb=roundBox(1,1,1,.12));
  {const vt=faceTex(c,'robot'),vm=new T3.MeshBasicMaterial({map:vt});mk(gBox(),vm,head,0,.01,HR*.96,HR*1.9,HR*1.0,.01);ch.fm=vm;ch.faces={n:vt};ch.fx='n'}
  [-1,1].forEach(q=>mk(gCyl(1,1),M(L.c2),head,q*HR*1.2,0,0,.04,.03,.04,0,0,1.5708));
  mk(gCyl(1,1),M(L.c2),head,.05,HR*1.2,0,.006,.14,.006);mk(gSph(),mat(L.glow,{e:L.glow,ei:1}),head,.05,HR*1.2+.08,0,.02);
  if(L.hat==='bucket'){mk(gCyl(.8,1.25,14),L.hatc,head,0,HR*1.1,0,HR*1.25,.09,HR*1.2);mk(gCyl(1.25,1.7,14),mat(L.hatc,{ds:1}),head,0,HR*.95,0,HR*1.2,.035,HR*1.15)}}
 /* ONE THING EACH THAT SAYS WHO THEY ARE (ours, thirty-seventh pass; nothing here is in the fighter's look data):
    Corbin keeps a rose behind his ear for whoever says yes; Desmond has his napkin tucked in, because you are not going to finish that; Big Merv has a scarf on, because he just wants to be warm. */
 if(c.id==='corbin'){mk(gCyl(1,1,6),'#3a8a3a',head,HR*1.0,HR*.18,HR*.15,.008,.13,.008,.5,0,-.35);mk(gSph(),'#d0203c',head,HR*.98,HR*.5,HR*.32,.032,.028,.03);[-1,1].forEach(q=>mk(gSph(),'#a8102c',head,HR*.98+q*.018,HR*.46,HR*.3,.018));mk(gCone(5),'#3a8a3a',head,HR*1.02,HR*.32,HR*.22,.016,.04,.006,.4,0,.9)}
 if(c.id==='desmond'){const y0=TL*.6,y1=TL*.97;mk(gCone(4),'#fbfbf6',spine,0,(y0+y1)/2,fz((y0+y1)/2)+.02,.15,y1-y0,.006,lie(y0,y1),0,Math.PI);mk(gBox(),'#fbfbf6',spine,0,y1-.01,fz(y1-.01)+.012,.16,.035,.014,lie(y1-.04,y1));[-1,1].forEach(q=>mk(gSph(),'#d84040',spine,q*.03,(y0+y1)/2+.01,fz((y0+y1)/2)+.02,.008))}
 if(c.id==='merv'){const nc='#3a9ad8',n2='#f4f0e0';mk(gTor(.42),nc,spine,0,TL*.98,.05,.17,.17,.14,1.5708);mk(gTor(.25),n2,spine,0,TL*.92,.05,.19,.19,.155,1.5708);mk(gBox(),nc,spine,.08,TL*.76,fz(TL*.76,.08)+.03,.075,.28,.03,.12,0,.1);mk(gBox(),n2,spine,.08,TL*.64,fz(TL*.64,.08)+.036,.077,.035,.032,.12,0,.1)}
 if(typeof lookAfter==='function')lookAfter(ch,c,kind,L,{fz,FZ,rAt,lie,strip,patch,ribbon,layer,HR,hs,sx,TZ0,hipX,hipZ,hipW,bust,belly,skin,top,bot,legc,slv,hand,fem}); /* ch_look.js: what each one wears that says who they are (ours) */
 _sw=null;return ch}
function roundBox(w,h,d,r){const g=new T3.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,v=new T3.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize().multiplyScalar(.5*1.2);v.lerp(n,r);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}

function hairHat(c,head,HR,has){
 const L=c.look,hc=L.hc||'#3a2a1a',H=L.head,S=gSph(),B=gBox();
 const cap=(col,th,rx,sc)=>mk(gCapS(th),col,head,0,HR*.1,-HR*.02,HR*1.06*(sc||1),HR*1.2*(sc||1),HR*1.12*(sc||1),rx||0);
 let hair=L.hair||'',hat=L.hat||'';
 if(H==='will'){cap('#9a5a2c',1.25,-.25);mk(B,'#9a5a2c',head,0,HR*.78,HR*.78,HR*1.5,.03,.07,-.3);mk(S,'#c88848',head,.02,HR*1.2,.02,.03,.025,.04)}
 else if(H==='erin'){cap('#b84828',1.3,-.3);{const lg=sway(head,'hair',0,HR*.6,-HR*.62);mk(S,'#b84828',lg,0,-HR*.8,0,HR*1.05,HR*1.5,HR*.62)}[-1,1].forEach(q=>mk(S,'#b84828',head,q*HR*.95,-HR*.4,HR*.1,.035,HR*1.15,.05));mk(B,'#e87848',head,0,HR*.84,HR*.76,HR*1.3,.03,.05,-.4)}
 else if(H==='marcus'){cap('#284878',1.32,-.18);mk(gCyl(1,1,3),'#284878',head,0,HR*.62,HR*1.22,HR*.95,.016,HR*.7,.12,Math.PI/6);beard(head,HR,'#704828',1)}
 else if(H==='ranger'){mk(gCyl(1,1,18),'#c8a060',head,0,HR*.72,0,HR*1.9,.014,HR*1.9);mk(gCyl(.72,.98,14),'#c8a060',head,0,HR*1.04,0,HR*1.02,HR*.66,HR*1.06);mk(gCyl(1,1,14),'#c03030',head,0,HR*.8,0,HR*1.04,.035,HR*1.08)}
 else{
  if(hat==='hood'){mk(gCapS(1.75),L.hatc,head,0,HR*.02,-HR*.1,HR*1.2,HR*1.3,HR*1.22,-.95);hair=''}
  if(hair==='buzz')cap(hc,1.22,-.24,.985);
  else if(hair==='comb'){cap(hc,1.24,-.26);mk(S,hc,head,0,HR*.96,HR*.42,HR*.86,HR*.3,HR*.62)}
  else if(hair==='bun'){cap(hc,1.3,-.3);mk(S,hc,head,0,HR*1.08,-HR*.62,HR*.46)}
  else if(hair==='pony'){cap(hc,1.28,-.3);const pg=sway(head,'hair',0,HR*.35,-HR*.98);mk(gCap(.032,.2),hc,pg,0,-.13,-.03,1,1,1,.25);mk(gSph(),shade(hc,.7),pg,0,0,0,.035)}
  else if(hair==='spike'){cap(hc,1.2,-.22);for(let i=0;i<9;i++){const a=i/9*6.28;mk(gCone(5),hc,head,Math.cos(a)*HR*.5,HR*1.18,Math.sin(a)*HR*.5-.01,.034,.1,.034,Math.sin(a)*.5,0,-Math.cos(a)*.5)}mk(gCone(5),hc,head,0,HR*1.27,0,.04,.11,.04)}
  else if(hair==='bob'){cap(hc,1.26,-.26,1.02);mk(S,hc,head,0,-HR*.12,-HR*.3,HR*1.14,HR*1.0,HR*.92);[-1,1].forEach(q=>mk(S,hc,head,q*HR*.96,-HR*.3,HR*.12,.036,HR*.86,.06))}
  else if(hair==='curly'){cap(hc,1.3,-.3);for(let i=0;i<14;i++){const a=i/14*6.28,r=i%2?.9:.62;mk(S,hc,head,Math.cos(a)*HR*r,HR*(i%2?.72:1.08),Math.sin(a)*HR*r-.01,HR*.4)}}
  else if(hair==='long'){cap(hc,1.3,-.3);const lg=sway(head,'hair',0,HR*.55,-HR*.6);mk(S,hc,lg,0,-HR*1.05,0,HR*1.02,HR*1.8,HR*.56)}
  if(hat==='crown'){const gd=mat(L.hatc,{sh:90,spec:0xffeeaa});mk(gCyl(1.06,.94,14),gd,head,0,HR*1.04,0,HR*.84,.07,HR*.88);for(let i=0;i<7;i++){const a=i/7*6.28;mk(gCone(4),gd,head,Math.cos(a)*HR*.86,HR*1.04+.065,Math.sin(a)*HR*.9,.022,.06,.022);mk(S,mat(i%2?'#d02040':'#3060e0',{sh:90}),head,Math.cos(a)*HR*.9,HR*1.04,Math.sin(a)*HR*.94,.012)}}
  else if(hat==='cap'){mk(gCapS(1.5),L.hatc,head,0,HR*.32,-.004,HR*1.1,HR*1.02,HR*1.14,-.1);mk(gCyl(1,1,3),shade(L.hatc,.8),head,0,HR*.58,HR*1.2,HR*.9,.016,HR*.68,.14,Math.PI/6);mk(S,shade(L.hatc,.8),head,0,HR*1.32,0,.014)}
  else if(hat==='sun'){mk(gCyl(1,1,18),L.hatc,head,0,HR*.7,0,HR*2.1,.014,HR*2.1);mk(gCapS(1.5708),L.hatc,head,0,HR*.7,0,HR*1.04,HR*.7,HR*1.06);mk(gCyl(1,1,14),'#e86a5a',head,0,HR*.78,0,HR*1.06,.03,HR*1.08)}
  else if(hat==='visor'){mk(gCyl(1,1,14),L.hatc,head,0,HR*.62,0,HR*1.04,.035,HR*1.1);mk(gCyl(1,1,3),L.hatc,head,0,HR*.6,HR*1.22,HR*.95,.016,HR*.74,.16,Math.PI/6)}
  else if(hat==='bucket'){mk(gCyl(.8,1.1,14),L.hatc,head,0,HR*.98,0,HR*1.02,.1,HR*1.06);mk(gCyl(1.1,1.5,14),mat(L.hatc,{ds:1}),head,0,HR*.74,0,HR*1.05,.04,HR*1.1)}
  else if(hat==='band')mk(gCyl(1,1,14),L.hatc,head,0,HR*.56,0,HR*1.02,.035,HR*1.08);
  else if(hat==='wide'){mk(gCyl(1,1,18),L.hatc,head,0,HR*.72,0,HR*1.95,.014,HR*1.95);mk(gCyl(.74,1,14),L.hatc,head,0,HR*1.0,0,HR*1.02,HR*.56,HR*1.06);mk(gCyl(1,1,14),shade(L.hatc,.6),head,0,HR*.8,0,HR*1.04,.03,HR*1.08)}
  else if(hat==='helmet'){mk(gCapS(1.62),L.hatc,head,0,HR*.2,0,HR*1.16,HR*1.16,HR*1.2,-.08);mk(gCyl(1,1,14),shade(L.hatc,.7),head,0,HR*.3,0,HR*1.2,.02,HR*1.24)}
  if(has('beard'))beard(head,HR,L.beardc||(L.hair==='bald'?hc:shade(hc,.9)),1);
  if(has('longbeard')){const bc=L.beardc||hc;beard(head,HR,bc,1);const bg=sway(head,'beard',0,-HR*.9,HR*.5);mk(gCone(8),bc,bg,0,-HR*1.0,0,HR*.62,HR*2.0,HR*.4,Math.PI)}
 }
 if(has('stache'))mk(B,L.hair==='bald'?hc:shade(hc,.85),head,0,-HR*.3,HR*1.0,.07,.02,.025);
 if(has('glasses'))[-1,1].forEach(q=>{mk(gTor(.1),'#1c1c22',head,q*HR*.4,HR*.1,HR*1.0,.03,.026,.03);mk(B,'#1c1c22',head,q*HR*.86,HR*.1,HR*.5,.008,.008,HR*.9)}),mk(B,'#1c1c22',head,0,HR*.12,HR*1.03,.03,.008,.008);
 if(has('shades')){mk(B,'#101014',head,0,HR*.1,HR*1.0,HR*1.5,.035,.02);[-1,1].forEach(q=>mk(B,'#101014',head,q*HR*.88,HR*.1,HR*.5,.008,.012,HR*.9))}
 if(has('goggles')){mk(gCyl(1,1,14),'#3a3028',head,0,HR*.62,0,HR*1.08,.03,HR*1.14);[-1,1].forEach(q=>mk(gCyl(1,1),mat('#f0a030',{sh:90,e:'#804000',ei:.4}),head,q*HR*.38,HR*.66,HR*1.02,.034,.02,.034,1.25))}
 if(has('phones')){mk(gTor(.07,Math.PI),'#1c1c22',head,0,HR*.1,0,HR*1.2,HR*1.3,HR*1.2);[-1,1].forEach(q=>mk(gCyl(1,1),L.pc||'#ff2e88',head,q*HR*1.14,0,0,.04,.03,.04,0,0,1.5708))}
 if(has('bow')){const bc=L.bowc||'#f04080';[-1,1].forEach(q=>mk(gCone(4),bc,head,q*.035,HR*1.16,HR*.3,.03,.06,.016,0,0,q*1.5708));mk(S,bc,head,0,HR*1.16,HR*.3,.016)}
 if(has('flower')){mk(S,'#f8d030',head,HR*.8,HR*.6,HR*.5,.016);for(let i=0;i<5;i++){const a=i/5*6.28;mk(S,'#f8f8ff',head,HR*.8+Math.cos(a)*.022,HR*.6+Math.sin(a)*.022,HR*.5,.014)}}
 if(has('kippah'))mk(gCapS(.62),'#f4f4f4',head,0,HR*.14,-HR*.1,HR*1.08,HR*1.2,HR*1.1,-.3);
 if(has('cig')){mk(gCyl(1,1),'#f4f4f4',head,.035,-HR*.42,HR*1.1,.005,.05,.005,1.4);mk(S,mat('#ff6020',{e:'#ff4010',ei:1}),head,.035,-HR*.41,HR*1.1+.027,.006)}
}
function beard(head,HR,col,k){mk(gSph(),col,head,0,-HR*.62,HR*.26,HR*.84,HR*.62,HR*.86);[-1,1].forEach(q=>mk(gSph(),col,head,q*HR*.8,-HR*.2,HR*.2,.024,HR*.5,.05))}

/* =====================================================================
   poses. Each returns numbers for the joints; the character eases toward them.
   keys: by (hip height offset) bz (lean forward) br (body pitch) bt (body twist) bx (body side lean)
         sp (spine pitch) st (spine twist) hd (head pitch) hy (head yaw)
         aL aR (shoulder pitch, minus is forward/up) zL zR (shoulder out) eL eR (elbow) lL lR (hip) kL kR (knee)
   ===================================================================== */
const PK=['by','bz','br','bt','bx','sp','st','hd','hy','aL','aR','zL','zR','yL','yR','eL','eR','lL','lR','kL','kR','oL','oR'];
function zero(){const p={};PK.forEach(k=>p[k]=0);return p}
const POSE={
 idle(t,p){p.zL=.12;p.zR=-.12;p.aL=Math.sin(t*1.7)*.07;p.aR=-Math.sin(t*1.7)*.07;p.eL=p.eR=-.18;p.sp=.03+Math.sin(t*2.1)*.025;p.by=Math.sin(t*2.1)*.011;p.bx=Math.sin(t*1.05)*.015},
 ready(t,p){const b=Math.sin(t*3)*.03;p.by=-.13+b*.3;p.lL=p.lR=-.62;p.kL=p.kR=1.05;p.sp=.52;p.hd=.5;p.aL=p.aR=-.5+b;p.eL=p.eR=-.95;p.zL=.3;p.zR=-.3;p.oL=.16;p.oR=-.16},
 run(t,p,sp){const s=Math.sin(t),c=Math.cos(t);p.lL=-.2-s*1.0;p.lR=-.2+s*1.0;p.kL=.75+c*.75;p.kR=.75-c*.75;p.aL=s*1.05;p.aR=-s*1.05;p.eL=p.eR=-1.35;p.sp=.34;p.hd=.3;p.by=-.03+Math.abs(c)*.05;p.st=s*.2;p.zL=.1;p.zR=-.1},
 squat(t,p){p.by=-.46;p.lL=p.lR=-1.75;p.kL=p.kR=2.3;p.oL=.42;p.oR=-.42;p.sp=.42;p.hd=.4;p.aL=-1.15;p.eL=-.5;p.aR=-.5;p.eR=-1.5;p.zL=.1;p.zR=-.3},
 /* squared around to bunt. a = aim -1..1, k = push (0 set, 1 through the ball), soft pulls back */
 bunt(t,p,a,k){const b=Math.sin(t*2.6)*.02;p.by=-.1+b;p.lL=p.lR=-.5;p.kL=p.kR=.86;p.oL=.2;p.oR=-.2;p.sp=.36;p.hd=.3;p.st=-.5+a*.2-k*.2;p.hy=.42;
  p.aL=-1.18-k*.3;p.aR=-.98-k*.3;p.eL=-.56+k*.4;p.eR=-.9+k*.5;p.zL=-.34;p.zR=-.2},
 /* the windup: m 0..1 as the meter climbs. Three styles so pitchers do not all look alike */
 windup(t,p,m,style){const e=m*m*(3-2*m),w=Math.sin(t*9)*.04*m;
  if(style===1){ /* windmill: the arm goes round and round */
   p.aR=-e*12.56-.4;p.zR=-.25;p.eR=-.15;p.aL=-1.0*e;p.eL=-.8;p.lL=-1.25*e;p.kL=1.5*e;p.sp=-.3*e+w;p.by=-.04*e;p.br=-.16*e;p.hd=.14*e}
  else if(style===2){ /* the corkscrew: turns his back on you */
   p.bt=2.6*e;p.lL=-1.6*e;p.kL=1.9*e;p.aL=-1.5*e;p.aR=-1.5*e;p.eL=p.eR=-1.9*e;p.sp=.2*e+w;p.by=-.08*e;p.hy=-1.0*e}
  else if(style===3){ /* the double pump: hands over the head, twice, rocking */
   const pm=Math.abs(Math.sin(m*Math.PI*2.5));p.aL=p.aR=-1.0-1.9*pm;p.eL=p.eR=-.7;p.zL=.2;p.zR=-.2;p.br=Math.sin(m*Math.PI*2.5)*.22;p.sp=-.2*e+w;p.lL=-1.5*e*e;p.kL=1.5*e*e;p.hd=.2}
  else if(style===4){ /* the submarine: folds in half and comes from the floor */
   p.sp=1.05*e+w;p.by=-.22*e;p.lL=-1.3*e;p.kL=1.9*e;p.lR=-.3*e;p.kR=.6*e;p.aR=1.3*e;p.eR=-.3;p.zR=-.3;p.aL=-.8*e;p.eL=-1.2*e;p.hd=.7*e}
  else if(style===5){ /* the hesitation: gets the leg up, stops, has a look around */
   const h=m<.45?m/.45:1,eh=h*h*(3-2*h);p.lL=-2.1*eh;p.kL=1.3*eh;p.aL=p.aR=-1.3*eh;p.eL=p.eR=-1.8*eh;p.sp=-.25*eh+(m>.45?Math.sin(t*14)*.015:0);p.hy=m>.45?Math.sin((m-.45)*9)*.55:0;p.by=.02*eh;p.hd=.2}
  else if(style===6){ /* the quick hop: bouncing on the toes, ball tucked in */
   const hp=Math.abs(Math.sin(m*Math.PI*4));p.by=hp*.09;p.aL=p.aR=-1.2;p.eL=p.eR=-1.9;p.lL=-.9*e;p.kL=1.2*e;p.sp=-.1*e;p.st=-.4*e;p.hd=.2}
  else if(style===7){ /* the spin: all the way round */
   const b=Math.sin(m*Math.PI),c3=e*e*e;p.bt=e*6.2832;p.zL=1.2*b;p.zR=-1.2*b;p.aL=p.aR=-.3-1.6*c3;p.eL=p.eR=-.3-.9*c3;p.lL=-.6*e-1.2*c3;p.kL=.8*e+.7*c3;p.by=b*.08+.03*c3;p.sp=-.3*c3;p.hd=.2}
  else if(style===8){ /* the float: no feet on the floor at all */
   p.by=.28*e+Math.sin(t*3)*.03*e;p.aL=p.aR=-.5*e;p.zL=1.25*e;p.zR=-1.25*e;p.eL=p.eR=-.3;p.sp=-.25*e;p.hd=.4*e;p.lL=p.lR=.15*e;p.kL=p.kR=.3*e}
  else if(style===9){ /* the granny: two hands, between the knees */
   p.sp=.85*e+w;p.by=-.16*e;p.lL=p.lR=-.7*e;p.kL=p.kR=1.1*e;p.oL=.35*e;p.oR=-.35*e;p.aL=p.aR=.55*e+Math.sin(m*Math.PI*3)*.25;p.eL=p.eR=-.1;p.zL=-.2;p.zR=.2;p.hd=.6*e}
  else if(style===10){ /* the piston: the arm goes round in clicks */
   const st=Math.floor(m*8)/8;p.aR=-st*6.2832-.3;p.eR=-1.57;p.zR=-.1;p.aL=-1.57;p.eL=-1.57;p.hy=(Math.floor(m*6)%2?.5:-.5)*e;p.lL=-.5*e;p.kL=.5*e}
  else if(style===11){ /* the royal wave: one hand for the crowd, one for the ball */
   p.aL=-2.6;p.zL=.5;p.eL=-.4+Math.sin(t*9)*.35;p.aR=-2.9*e;p.eR=-.15;p.zR=-.2;p.sp=-.2*e;p.hd=.35;p.lL=-1.2*e*e;p.kL=1.3*e*e;p.by=.03*e}
  else if(style===12){ /* the slingshot: front hand points at you, the other one goes all the way back */
   p.st=-1.15*e;p.aR=1.45*e;p.eR=-.15;p.zR=-.2;p.aL=-1.5*e;p.eL=0;p.zL=.1;p.lR=-.55*e;p.kR=1.0*e;p.lL=-.25*e;p.kL=.2*e;p.by=-.15*e;p.sp=-.22*e+w;p.hy=.9*e;p.hd=.15}
  else if(style===13){ /* the tornado: twice round, arms out, and the leg comes round last */
   const b=Math.sin(m*Math.PI),c3=e*e*e;p.bt=e*12.566;p.zL=1.3*b;p.zR=-1.3*b;p.aL=p.aR=-.2-1.3*c3;p.eL=p.eR=-.2-1.7*c3;p.lL=-1.1*b-1.7*c3;p.kL=.5*b+1.7*c3;p.by=b*.12+.04*c3;p.sp=-.1*e-.25*c3;p.hd=.2}
  else if(style===14){ /* the flamingo: one leg, wings out, and a wobble */
   p.lL=-1.95*e;p.kL=2.25*e;p.zL=1.3*e;p.zR=-1.3*e;p.aL=p.aR=-.2*e;p.eL=p.eR=-.25;p.bx=Math.sin(t*6)*.11*e;p.by=.05*e;p.sp=-.1*e+w;p.hd=.3*e;p.hy=Math.sin(t*3)*.2*e}
  else if(style===15){ /* the hammer: both hands back over the head, up on the toes, and bring it down */
   p.aL=p.aR=-3.35*e;p.eL=p.eR=-1.45*e;p.zL=.12;p.zR=-.12;p.sp=-.78*e+w;p.by=.08*e;p.lL=-.95*e;p.kL=1.15*e;p.hd=.55*e;p.br=-.12*e}
  else{ /* the big kick: knee to the chin, hands to the sky, leaning way back */
   p.lL=-2.25*e;p.kL=1.25*e;p.aL=-2.9*e;p.aR=-2.9*e;p.eL=p.eR=-.5*e;p.zL=.18;p.zR=-.18;p.sp=-.62*e+w;p.br=-.3*e;p.by=.04*e;p.hd=.3*e}
  /* everyone: rocks back off the rubber as it winds, comes up on the toes, and shakes when it is wound all the way */
  if(style!==8){p.bz=(p.bz||0)-.16*e;p.by=(p.by||0)+.035*e}if(m>.88){const q=(m-.88)*8;p.bx=(p.bx||0)+Math.sin(t*41)*.014*q;p.hy=(p.hy||0)+Math.sin(t*37)*.03*q}},
 deliver(t,p,d,style){const e=Math.min(1,d);p.bz=.42*e;p.by=-.2*e;p.lL=-1.25+e*.25;p.kL=.35+e*.5;p.lR=.85*e;p.kR=.5*e+.2;p.sp=-.5+e*1.45;p.st=-.6+e*1.2;p.aR=-3.5+e*3.9;p.eR=-.9*(1-e);p.zR=-.2;p.aL=-.5+e*1.0;p.eL=-1.2;p.hd=.5*e;p.br=.1*e;
  if(style===4){p.sp=.95+e*.2;p.aR=1.2-e*3.0;p.eR=-.2;p.by=-.26;p.st=-.4+e*.8}
  else if(style===8){p.aL=p.aR=-.6-e*.95;p.zL=.9*(1-e);p.zR=-.9*(1-e);p.eL=p.eR=-.3*(1-e);p.by=.2*(1-e)+.05;p.sp=.1+e*.3;p.st=0;p.lL=p.lR=.1;p.kL=p.kR=.2;p.bz=.15*e}
  else if(style===9){p.sp=.85-e*.9;p.aL=p.aR=.55-e*2.9;p.eL=p.eR=-.1;p.zL=-.15;p.zR=.15;p.by=-.16+e*.2;p.lL=p.lR=-.7+e*.5;p.kL=p.kR=1.1-e*.8;p.st=0;p.bz=.2*e;p.hd=.4}
  else if(style===10){p.aR=-3.14+e*1.6;p.eR=0;p.sp=.1+e*.4;p.st=0;p.aL=-1.57;p.eL=-1.57}
  else if(style===15){p.aL=p.aR=-3.35+e*3.7;p.eL=p.eR=-1.45*(1-e);p.zL=.12;p.zR=-.12;p.sp=-.7+e*1.75;p.st=0}
  else if(style===12){p.st=-1.15+e*2.1;p.aL=-1.5+e*1.9;p.eL=-.6*e}
  else if(style===14){p.zL=1.3*(1-e);p.zR=-1.3*(1-e)}},
 /* what they do on the mound between pitches */
 dab(t,p){const k=(Math.sin(t*1.6)+1)/2;p.aR=-1.5*k-.2;p.eR=-2.2*k;p.zR=.3*k;p.hd=.2-k*.3;p.sp=.05;p.aL=.1;p.eL=-.3;p.zL=.15},
 dust(t,p){const s=Math.sin(t*9);p.sp=.7;p.by=-.12;p.lL=-.5+Math.max(0,s)*.9;p.lR=-.5+Math.max(0,-s)*.9;p.kL=.8;p.kR=.8;p.aL=p.aR=-.9;p.eL=p.eR=-.3;p.hd=.6},
 kiss(t,p){const k=(Math.sin(t*2)+1)/2;p.aR=-1.6;p.eR=-2.2*(1-k)-.2*k;p.zR=.25*(1-k);p.hd=.2;p.aL=.2;p.zL=.6;p.eL=-1.5;p.sp=-.05},
 wave(t,p){p.aR=-2.7;p.zR=-.4;p.eR=-.4+Math.sin(t*8)*.4;p.aL=.1;p.eL=-.3;p.zL=.2;p.hd=.3;p.hy=Math.sin(t*1.2)*.5;p.sp=-.08},
 scanp(t,p){p.hy=Math.round(Math.sin(t*1.6))*.9;p.aL=p.aR=-1.2;p.eL=p.eR=-1.57;p.kL=p.kR=.1;p.bx=Math.sin(t*23)>.97?.06:0},
 floatp(t,p){p.by=.12+Math.sin(t*1.6)*.05;p.aL=p.aR=-.3;p.zL=.8;p.zR=-.8;p.eL=p.eR=-.3;p.hd=.2;p.hy=Math.sin(t*.7)*.4},
 stretchp(t,p){const k=(Math.sin(t*1.3)+1)/2;p.sp=-.3*k;p.aL=.4;p.aR=.4;p.eL=p.eR=-1.2;p.zL=.5;p.zR=-.5;p.hd=.5*k;p.by=-.02},
 throwing(t,p,d){const e=Math.min(1,d);p.sp=-.2+e*.7;p.st=-.5+e*1.0;p.aR=-3.2+e*3.3;p.eR=-1.0*(1-e);p.aL=-.6;p.eL=-1.1;p.lL=-.5;p.kL=.4;p.lR=.3;p.kR=.3;p.by=-.06},
 scoop(t,p){p.by=-.3;p.lL=-1.25;p.lR=-.9;p.kL=1.7;p.kR=1.5;p.sp=1.15;p.hd=-.5;p.aL=p.aR=-.25;p.eL=p.eR=-.25;p.zL=-.1;p.zR=.1},
 catching(t,p){p.aL=-1.5;p.aR=-1.3;p.eL=-.7;p.eR=-.8;p.zL=-.2;p.zR=.2;p.sp=.1;p.lL=-.3;p.lR=-.3;p.kL=.5;p.kR=.5;p.by=-.04},
 cheer(t,p){const s=Math.sin(t*9);p.by=Math.max(0,s)*.16;p.aL=-2.9+s*.25;p.aR=-2.9-s*.25;p.zL=.4;p.zR=-.4;p.eL=p.eR=-.3;p.sp=-.12;p.hd=.25;p.lL=p.lR=-.1-Math.max(0,s)*.3;p.kL=p.kR=Math.max(0,s)*.7},
 pump(t,p){const s=Math.sin(t*10);p.aR=-2.5+s*.5;p.eR=-1.4;p.zR=-.3;p.aL=.1;p.eL=-.4;p.zL=.15;p.sp=.05;p.st=.2;p.by=Math.max(0,s)*.05},
 sad(t,p){p.hd=-.62;p.sp=.3;p.aL=p.aR=.06;p.eL=p.eR=-.08;p.zL=.06;p.zR=-.06;p.by=-.03},
 point(t,p){p.aR=-1.5;p.eR=0;p.zR=-.1;p.aL=.1;p.eL=-.3;p.zL=.16;p.st=.15},
 /* a runner taking a lead: low, side on, shuffling */
 lead(t,p){const s=Math.sin(t*3);p.by=-.1+Math.abs(s)*.015;p.lL=p.lR=-.52;p.kL=p.kR=.85;p.oL=.32;p.oR=-.32;p.sp=.42;p.aL=p.aR=-.45;p.eL=p.eR=-.7;p.zL=.25;p.zR=-.25;p.hd=.45;p.bx=s*.07},
 lean(t,p){p.sp=.12;p.aL=-.9;p.aR=-.9;p.eL=p.eR=-1.9;p.zL=-.3;p.zR=.3;p.by=Math.sin(t*2)*.008},
 /* at the plate before squaring around: side on, bat up, a little waggle */
 stance(t,p){const w=Math.sin(t*4.2)*.05;p.by=-.09+w*.2;p.lL=p.lR=-.42;p.kL=p.kR=.8;p.oL=.24;p.oR=-.24;p.sp=.2;p.st=.2;p.hy=.95;p.hd=.1;p.aL=-1.45+w;p.aR=-1.2+w;p.eL=-1.75;p.eR=-1.95;p.zL=-.5;p.zR=.12},
 walk(t,p){const s=Math.sin(t),c=Math.cos(t);p.lL=-s*.5;p.lR=s*.5;p.kL=.25+c*.3;p.kR=.25-c*.3;p.aL=s*.42;p.aR=-s*.42;p.eL=p.eR=-.3;p.sp=.06;p.by=Math.abs(c)*.02;p.zL=.1;p.zR=-.1;p.st=s*.1},
 dive(t,p){p.by=-.52;p.br=1.25;p.sp=.3;p.aL=p.aR=-2.75;p.eL=p.eR=-.1;p.lL=.3;p.lR=.55;p.kL=.3;p.kR=.7;p.hd=.6},
 leap(t,p){p.aL=-3.0;p.aR=-2.6;p.eL=-.1;p.eR=-.35;p.sp=-.15;p.lL=-.35;p.lR=.25;p.kL=.7;p.kR=1.0;p.hd=.5},
 slide(t,p){p.by=-1;p.br=-.9;p.sp=.42;p.lL=-.62;p.kL=.08;p.lR=-1.4;p.kR=1.9;p.oR=-.12;p.aL=-1.3;p.zL=.5;p.eL=-.5;p.aR=.75;p.zR=-.45;p.eR=-.15;p.hd=.1},
 /* a foot on the bag and the ball held up where everybody can see it */
 stomp(t,p){p.by=-.1;p.sp=.2;p.lR=-.95;p.kR=.2;p.lL=.3;p.kL=.45;p.aR=-2.5;p.eR=-.35;p.zR=-.15;p.aL=-.3;p.eL=-.6;p.zL=.25;p.hd=-.15},
 tagp(t,p){p.sp=.75;p.st=.5;p.aR=-1.3;p.eR=-.15;p.zR=.2;p.aL=-.4;p.eL=-1.0;p.lL=-.75;p.kL=.95;p.lR=.2;p.kR=.4;p.by=-.14;p.hd=.2},
 sign(t,p){p.by=-.06+Math.sin(t*2)*.006;p.sp=.85;p.hd=.75;p.lL=p.lR=-.42;p.kL=p.kR=.52;p.oL=.22;p.oR=-.22;p.aL=-.95;p.eL=-.15;p.zL=.12;p.aR=.75;p.eR=-1.45;p.zR=-.2},
 rub(t,p){const w=Math.sin(t*7)*.08;p.aL=-.9+w;p.aR=-.9-w;p.eL=p.eR=-1.5;p.zL=-.36;p.zR=.36;p.hd=-.3;p.sp=.08},
 /* how they celebrate */
 flex(t,p){const s=Math.sin(t*6)*.1;p.aL=-1.57;p.aR=-1.57;p.zL=1.45+s;p.zR=-1.45-s;p.eL=p.eR=-2.1;p.sp=-.12;p.hd=.2;p.by=Math.abs(s)*.1},
 dance(t,p){const s=Math.sin(t*7),c=Math.cos(t*7);p.bx=s*.18;p.by=Math.abs(c)*.06;p.aL=-1.2+s*.9;p.aR=-1.2-s*.9;p.eL=p.eR=-1.4;p.lL=-.2-Math.max(0,s)*.5;p.lR=-.2-Math.max(0,-s)*.5;p.kL=Math.max(0,s)*.9;p.kR=Math.max(0,-s)*.9;p.st=s*.3},
 bow(t,p){const k=(Math.sin(t*2.6)+1)/2;p.sp=.15+k*1.0;p.aR=-.5;p.eR=-1.7;p.zR=.5;p.aL=.5;p.zL=.5;p.hd=-.2*k},
 robo(t,p){const s=Math.sin(t*5)>0?1:-1;p.aL=-1.57;p.eL=s>0?-1.57:0;p.aR=-1.57;p.eR=s>0?0:-1.57;p.zL=.3;p.zR=-.3;p.hy=s*.5;p.bx=s*.08;p.by=Math.abs(Math.sin(t*10))*.03},
 stomp(t,p){const s=Math.sin(t*14);p.aL=-2.6+s*.6;p.aR=-2.6-s*.6;p.eL=p.eR=-.4;p.lL=-Math.max(0,s)*.8;p.lR=-Math.max(0,-s)*.8;p.kL=Math.max(0,s)*1.1;p.kR=Math.max(0,-s)*1.1;p.hd=.5;p.by=Math.abs(s)*.03},
 sky(t,p){p.aR=-2.95;p.eR=0;p.zR=-.15;p.aL=.15;p.eL=-.3;p.zL=.2;p.hd=.6;p.sp=-.1;p.by=Math.abs(Math.sin(t*5))*.04},
 shrug(t,p){const s=Math.sin(t*3)*.06;p.aL=-.5;p.aR=-.5;p.zL=.75+s;p.zR=-.75-s;p.eL=p.eR=-1.5;p.hd=.1;p.hy=.3;p.by=s*.2},
 hop(t,p){const s=Math.abs(Math.sin(t*8));p.by=s*.22;p.lL=p.lR=-.3-s*.4;p.kL=p.kR=.9*s;p.aL=-1.0-s;p.aR=-1.0-s;p.eL=p.eR=-1.2;p.hd=.4},
 /* how they take it badly */
 kick(t,p){const k=(Math.sin(t*3.2)+1)/2;p.lR=-k*.95;p.kR=.25;p.hd=-.5;p.sp=.16;p.aL=.2;p.aR=.2;p.eL=p.eR=-.2},
 palm(t,p){p.aR=-1.9;p.eR=-2.25;p.zR=.45;p.hd=-.45;p.sp=.2;p.aL=.1;p.eL=-.2},
 hips(t,p){const s=Math.sin(t*4)*.3;p.aL=.3;p.aR=.3;p.zL=.78;p.zR=-.78;p.eL=p.eR=-1.6;p.hy=s;p.hd=-.25},
 /* how they stand around */
 look(t,p){POSE.idle(t,p);p.hy=Math.sin(t*.8)*.75},
 /* standing-around business for the bench, the wall and the field. Ours. */
 clap(t,p){const s=Math.sin(t*15);p.aL=p.aR=-1.2;p.eL=p.eR=-1.35;p.zL=-.3-s*.13;p.zR=.3+s*.13;p.hd=.2;p.by=Math.abs(s)*.012;p.sp=.04},
 chat(t,p){POSE.idle(t,p);p.hy=.85;p.aR=-.85+Math.sin(t*5)*.22;p.eR=-1.45+Math.sin(t*3.3)*.2;p.zR=-.3;p.hd=.12+Math.sin(t*7)*.07},
 chat2(t,p){POSE.idle(t,p);p.hy=-.85;p.aL=-.85+Math.sin(t*4.6)*.22;p.eL=-1.45+Math.sin(t*3.1)*.2;p.zL=.3;p.hd=.12+Math.sin(t*6.4)*.07},
 neck(t,p){POSE.idle(t,p);p.hy=Math.sin(t*2.4)*.6;p.hd=Math.cos(t*2.4)*.3;p.aL=.25;p.aR=.25;p.zL=.25;p.zR=-.25;p.sp=-.06},
 toes(t,p){const k=(Math.sin(t*5)+1)/2;POSE.idle(t,p);p.by=k*.05;p.aL=p.aR=.35;p.eL=p.eR=-.9;p.zL=.2;p.zR=-.2;p.sp=-.04},
 wipe(t,p){POSE.idle(t,p);p.aR=-2.3;p.eR=-1.9;p.zR=.25;p.hd=-.15;p.hy=Math.sin(t*5)*.22;p.sp=.05},
 kickd(t,p){POSE.idle(t,p);const k=Math.max(0,Math.sin(t*6));p.lR=-.55*k;p.kR=.9*(1-k)+.1;p.hd=-.5;p.aL=.2;p.aR=.2;p.eL=p.eR=-.3},
 huff(t,p){POSE.idle(t,p);p.aL=.25;p.aR=.25;p.zL=.75;p.zR=-.75;p.eL=p.eR=-1.75;p.hd=.4;p.sp=-.12;p.by=Math.sin(t*3)*.012},
 fistp(t,p){POSE.idle(t,p);const k=Math.max(0,Math.sin(t*9));p.aR=-.9-k*.5;p.eR=-1.9;p.zR=-.1;p.sp=.15;p.hd=.1;p.kL=p.kR=.3;p.lL=p.lR=-.15;p.by=-.03},
 toss(t,p){const k=Math.max(0,Math.sin(t*4));POSE.idle(t,p);p.aR=-.7-k*.35;p.eR=-1.5+k*.5;p.zR=-.15;p.hd=.1+k*.25},
 lunge(t,p){const k=(Math.sin(t*1.5)+1)/2;p.by=-.14*k;p.lL=-.75*k;p.kL=.95*k;p.lR=.5*k;p.kR=.25*k;p.aL=p.aR=.2;p.eL=p.eR=-1.1;p.zL=.45;p.zR=-.45;p.sp=.05},
 /* the hitter when the super goes on, and a fielder who has just seen one come off the bat */
 stun(t,p){const q=Math.sin(t*36)*.03;p.sp=-.38;p.by=-.05;p.aL=-1.9;p.aR=-1.9;p.eL=p.eR=-1.9;p.zL=.45;p.zR=-.45;p.hd=.3;p.bx=q;p.lL=-.25;p.kL=.5;p.lR=.3;p.kR=.4},
 yawn(t,p){const k=Math.max(0,Math.sin(t*.9));p.aR=-1.9*k;p.eR=-2.1*k;p.zR=.4*k;p.hd=.4*k;p.sp=-.1*k;p.aL=.05;p.eL=-.15;p.zL=.1},
 phone(t,p){p.aR=-1.75;p.eR=-.9;p.zR=.1;p.hd=.15;p.aL=.05;p.eL=-.2;p.zL=.1;p.hy=Math.sin(t*.7)*.2},
 arms(t,p){p.aL=-.75;p.aR=-.75;p.eL=p.eR=-1.75;p.zL=-.55;p.zR=.55;p.sp=-.04;p.by=Math.sin(t*2)*.006},
 type(t,p){const w=Math.sin(t*16)*.06;p.aL=-.7+w;p.aR=-.7-w;p.eL=p.eR=-1.3;p.zL=-.25;p.zR=.25;p.hd=-.4;p.sp=.12}
};
/* who does what. Ours: picked to suit them. */
const WSTYLE={marcus:1,brick:1,derek:1,corbin:2,nexx:2,volt:2,bobbys:3,ratchet:3,byron:3,kyron:3,gvir:3,todd:3,elder:4,thorn:4,merv:4,gary:4,gasguy:5,vern:5,mama:5,trish:5,oracle:5,mort:5,
 erin:6,desmond:6,zeke:6,louie:7,beef:7,algo:8,feed:8,ruby:9,saphhy:9,pappy:9,bottie:10,cache:10,bibi:11,glenn:11,edric:12,kael:13,ranger:14,hank:15,june:15};
const windStyle=c=>WSTYLE[c.id]||0;
const WNAME=['THE BIG KICK','THE WINDMILL','THE CORKSCREW','THE DOUBLE PUMP','THE SUBMARINE','THE HESITATION','THE QUICK HOP','THE SPIN','THE FLOAT','THE GRANNY','THE PISTON','THE ROYAL WAVE','THE SLINGSHOT','THE TORNADO','THE FLAMINGO','THE HAMMER'];
const MHAB={marcus:'dab',brick:'dab',louie:'dust',beef:'dust',corbin:'kiss',desmond:'kiss',bibi:'wave',glenn:'wave',byron:'arms',kyron:'arms',gasguy:'arms',vern:'arms',bottie:'scanp',cache:'scanp',will:'type',zeke:'type',
 mama:'yawn',trish:'yawn',nexx:'phone',volt:'phone',algo:'floatp',feed:'floatp',elder:'stretchp',pappy:'stretchp',oracle:'stretchp',mort:'stretchp',gary:'shrug',derek:'shrug',ruby:'stomp',saphhy:'stomp',todd:'look',ranger:'look',hank:'look'};
/* names for the card */
const SNAME={classic:'THE CLASSIC',crouch:'THE CROUCH',waggle:'THE WAGGLE',tall:'STANDS TALL',shot:'CALLS THE SHOT',lazy:'BARELY INTERESTED',wiggle:'THE WIGGLE',hoist:'THE HOIST',guitar:'AIR GUITAR',selfie:'THE SELFIE',film:'FILMING IT',offer:'THE OFFER',cane:'LEANS ON IT',push:'BEHIND THE WALKER',dangle:'THE DANGLE',baby:'OVER THE HEAD',robot:'STANDING BY',dogbow:'PLAY BOW',tug:'TUG OF WAR',loom:'LOOMS',skillet:'PALM TAP',scan:'HOVERS'};
const GNAME={strut:'STRUTS',shuffle:'SHUFFLES',skip:'SKIPS',stomp:'STOMPS',robo:'MARCHES',zoom:'ZOOMS',toddle:'TODDLES',glide:'GLIDES',tired:'DRAGS IN',typew:'TYPES ON THE WAY'};
const CNAME={type:'KEEPS TYPING',bow:'TAKES A BOW',flex:'FLEXES',dance:'DANCES',hop:'HOPS',robo:'THE ROBOT',sky:'POINTS AT THE SKY',pump:'FIST PUMP',shrug:'SHRUGS',arms:'FOLDS THE ARMS',phone:'FILMS IT',stomp:'TANTRUM',cheer:'BOTH ARMS UP'};
const formOf=c=>({wind:WNAME[windStyle(c)],stance:SNAME[STN[c.id]]||SNAME.classic,walk:GNAME[GAITN[c.id]]||'WALKS',celeb:CELN[c.id]||CNAME[CELEB[c.id]]||CNAME.cheer,grip:gripName(c),carry:c.wk==='claws'||c.wk==='fins'?'NOTHING TO CARRY':CARRYN[CARRY[c.id]||'point'],tell:WTELLN[c.id]||''});
const CELEB={will:'type',zeke:'type',erin:'bow',june:'flex',marcus:'dance',brick:'dance',louie:'hop',beef:'hop',bottie:'robo',cache:'robo',bibi:'sky',glenn:'bow',mama:'pump',trish:'flex',corbin:'flex',desmond:'dance',derek:'shrug',gary:'shrug',gasguy:'arms',vern:'shrug',nexx:'phone',volt:'phone',ranger:'sky',hank:'flex',gvir:'sky',todd:'shrug',elder:'bow',pappy:'dance',oracle:'arms',mort:'sky',kael:'pump',edric:'bow',bobbys:'sky',ratchet:'flex',byron:'arms',kyron:'flex',ruby:'stomp',saphhy:'stomp'};
const MOPE={ruby:'stomp',saphhy:'stomp',marcus:'hips',brick:'hips',bibi:'hips',glenn:'palm',zeke:'palm',will:'palm',gasguy:'kick',vern:'kick',kael:'kick',byron:'hips',kyron:'hips',mama:'palm',trish:'hips',june:'hips',derek:'kick',corbin:'palm'};
const IDLEP={mama:'yawn',trish:'yawn',nexx:'phone',volt:'phone',zeke:'type',will:'type',gasguy:'arms',vern:'arms',byron:'arms',kyron:'arms',gvir:'arms',todd:'look',ranger:'look',hank:'look',oracle:'arms',derek:'lean',gary:'lean',bobbys:'arms',ratchet:'arms',kael:'arms',edric:'look',june:'arms'};
/* =====================================================================
   One of each, per person. Ours, built from who they are in the roster:
   CEL  what they do after a good one        (CELN is its name on the card)
   SIG  what they do standing around          (the bench, the wall, the mound between pitches)
   MOP  what they do when it goes wrong
   Nobody shares one. The shared poses above are only the fallback.
   ===================================================================== */
const _S=Math.sin,_C=Math.cos,_A=Math.abs,_M=Math.max,_sit=(p,d)=>{p.by=-.3-(d||0);p.lL=p.lR=-1.5;p.kL=p.kR=1.7;p.sp=.3},_kneel=p=>{p.by=-.38;p.lL=-1.5;p.kL=1.6;p.lR=.2;p.kR=1.6},
 _fold=p=>{p.aL=-.75;p.aR=-.75;p.eL=p.eR=-1.75;p.zL=-.55;p.zR=.55},_hipL=p=>{p.aL=.3;p.zL=.78;p.eL=-1.6},_hipR=p=>{p.aR=.3;p.zR=-.78;p.eR=-1.6};
const CEL={
 will(t,p){if(_S(t*1.4)>0){const w=_S(t*18)*.07;p.aL=-.75+w;p.aR=-.75-w;p.eL=p.eR=-1.3;p.zL=-.25;p.zR=.25;p.hd=-.4;p.sp=.14}else{p.aL=p.aR=-2.9;p.zL=.35;p.zR=-.35;p.eL=p.eR=-.2;p.hd=.4;p.sp=-.15;p.by=_A(_S(t*9))*.07}},
 erin(t,p){p.bt=t*2.4;p.aL=p.aR=-.25;p.zL=1.05+_S(t*3)*.1;p.zR=-1.05-_S(t*3)*.1;p.eL=p.eR=-.25;p.by=_A(_S(t*4.8))*.05;p.hd=.3;p.sp=-.06},
 marcus(t,p){const k=_S(t*11);p.aL=-1.25;p.eL=-.7;p.zL=-.2;p.aR=-1.3+_M(0,k)*.25;p.eR=-.9-_M(0,k)*.5;p.zR=.25-_M(0,k)*.5;p.sp=-.22;p.hd=.3;p.by=_A(k)*.02;p.bx=_S(t*2.7)*.07},
 louie(t,p){runPose({id:'louie'},t*15,p);p.by+=_A(_S(t*7.5))*.1;p.bx=_S(t*7.5)*.12},
 bottie(t,p){const q=_S(t*8)>0?1:0;p.hy=t*7;p.aL=p.aR=-1.57;p.eL=-1.57*q;p.eR=-1.57*(1-q);p.zL=.2;p.zR=-.2;p.by=_A(_S(t*8))*.03},
 bibi(t,p){p.aL=p.aR=-2.4;p.zL=.6;p.zR=-.6;p.eL=-.5+_S(t*7)*.3;p.eR=-.5-_S(t*7)*.3;p.hd=.6;p.st=_S(t*1.2)*.5;p.sp=-.12},
 mama(t,p){if(_S(t*1.1)>-.2){const k=_S(t*10);p.aR=-2.6+k*.4;p.eR=-1.4;p.zR=-.3;_hipL(p);p.st=.2;p.by=_M(0,k)*.05}else{p.sp=.8;p.aL=p.aR=-.8;p.eL=p.eR=-.2;p.zL=.15;p.zR=-.15;p.hd=-.3;p.kL=p.kR=.3;p.lL=p.lR=-.2;p.by=-.04+_S(t*3)*.01}},
 corbin(t,p){const k=(_S(t*3)+1)/2;p.aR=-1.6;p.eR=-2.2*(1-k)-.2*k;p.zR=.25*(1-k)-.4*k;p.aL=-1.6;p.eL=-2.2*k-.2*(1-k);p.zL=-.25*k+.4*(1-k);p.hd=.3;p.sp=-.1;p.bx=_S(t*3)*.08},
 derek(t,p){p.aR=-1.2;p.eR=-1.0;p.zR=-.5;p.aL=.2;p.eL=-.5;p.zL=.25;p.hd=_S(t*3)*.25;p.sp=.02},
 gasguy(t,p){p.aR=-2.7;p.eR=-.1;p.zR=-.2;_hipL(p);p.bx=_S(t*14)*.03;p.hd=.2;p.sp=-.05},
 nexx(t,p){p.aR=-2.2;p.eR=-.5;p.zR=-.5;p.aL=-1.4;p.eL=-2.0;p.zL=.5;p.hd=.3;p.hy=-.3;p.bx=_S(t*2)*.08;p.by=_A(_S(t*6))*.04},
 ranger(t,p){p.aR=-1.9;p.eR=-2.2;p.zR=.45;p.aL=.15;p.eL=-.15;p.zL=.1;p.hy=_S(t*.9)*.7;p.sp=-.08;p.hd=.1},
 thorn(t,p){const k=_S(t*3);p.aL=p.aR=-2.6;p.zL=.3-_M(0,k)*.3;p.zR=-.3+_M(0,k)*.3;p.eL=p.eR=-.5;p.by=-_A(k)*.06;p.sp=.1;p.lL=-_M(0,k)*.4;p.kL=_M(0,k)*.5;p.hd=.3},
 gvir(t,p){const k=_M(0,_S(t*8));p.aR=-.9-k*.25;p.eR=-.05;p.zR=-.15;_hipL(p);p.sp=-.12;p.hd=-.15;p.hy=_S(t*1.1)*.5},
 elder(t,p){const k=(_S(t*1.1)+1)/2;p.aR=-2.9*k+_S(t*23)*.03;p.eR=-.2;p.zR=-.1;p.aL=-.5;p.eL=-.6;p.sp=.3-.3*k;p.hd=.5*k},
 oracle(t,p){if(_S(t*1.2)>0){p.aL=-1.3;p.eL=-1.9;p.zL=-.4;p.hd=-.35;p.aR=.1;p.eR=-.2}else{p.aR=-1.2;p.eR=-.6+_S(t*9)*.4;p.zR=-.6;p.hy=.5;p.hd=.2;p.aL=.1;p.eL=-.2}},
 kael(t,p){const k=(_S(t*4)+1)/2;p.aR=-.9-1.9*k;p.eR=-2.3+2.0*k;p.zR=.5-.6*k;p.aL=.2;p.eL=-.5;p.zL=.3;p.oL=.2;p.oR=-.2;p.sp=-.1;p.hd=.2+.2*k},
 bobbys(t,p){const k=_M(0,_S(t*6));p.aR=-2.2;p.eR=-2.4+k*.5;p.zR=-.6;p.aL=-.75;p.eL=-1.75;p.zL=-.55;p.hd=.1;p.hy=-.4;p.sp=-.05},
 byron(t,p){const k=_M(0,_S(t*3));p.aL=p.aR=-1.1;p.eL=p.eR=-1.2;p.zL=-.12-k*.25;p.zR=.12+k*.25;p.hd=-.35;p.sp=-.1},
 ruby(t,p){const j=_A(_S(t*9));p.by=j*.14;p.aL=p.aR=-2.8;p.zL=.5-j*.5;p.zR=-.5+j*.5;p.eL=p.eR=-.3;p.kL=p.kR=(1-j)*.6;p.lL=p.lR=-(1-j)*.3;p.hd=.5},
 algo(t,p){p.by=.15+_S(t*3)*.08;p.bt=t*3;p.aL=_S(t*4)*.3;p.aR=_S(t*4+1.5)*.3;p.zL=1.3;p.zR=-1.3;p.eL=p.eR=-.2;p.hd=.3},
 zeke(t,p){const k=(t*1.3)%1;if(k<.5){p.aR=-1.45;p.eR=-.25-_M(0,_S(k*25))*.3;p.zR=-.05;p.aL=.1;p.eL=-.3;p.hd=-.2;p.sp=.1}else{p.aL=p.aR=-1.6;p.zL=1.2;p.zR=-1.2;p.eL=p.eR=-.3;p.sp=-.35;p.hd=.4;p.by=.04}},
 june(t,p){p.aR=-1.57;p.zR=-1.45;p.eR=-2.2;_hipL(p);p.hy=-.7-_M(0,_S(t*2.5))*.35;p.hd=-.1;p.sp=-.05;p.by=_A(_S(t*5))*.02},
 brick(t,p){p.sp=-.5;p.aL=p.aR=-2.6;p.eL=p.eR=-2.3;p.zL=.6;p.zR=-.6;p.lL=-.3-_M(0,_S(t*2))*.4;p.kL=.2;p.bx=_S(t*2)*.1;p.hd=.3;p.by=-.02},
 gary(t,p){p.aL=.25;p.zL=.3;p.eL=-.5;p.aR=-.55;p.eR=-1.6+_S(t*9)*.08;p.zR=-.15;p.hd=_S(t*2.5)*.2},
 beef(t,p){p.br=1.2;p.by=-.12;p.bx=_S(t*12)*.2;p.aL=p.aR=-1.3;p.eL=p.eR=-.1;p.lL=p.lR=-1.25;p.kL=p.kR=.4;p.hd=1.0;p.hy=_S(t*12)*.2},
 cache(t,p){const q=Math.round(_S(t*4));p.aR=-1.7;p.eR=-2.2;p.zR=.3;p.aL=-2.6+_S(t*8)*.4;p.eL=-.3;p.zL=.2;p.bx=q*.1;p.by=_A(_S(t*8))*.04;p.hy=q*.3},
 glenn(t,p){if(_S(t*1.3)>0){const k=_S(t*10);p.aL=p.aR=-1.4;p.eL=p.eR=-.5;p.zL=-.2+k*.15;p.zR=.2-k*.15;p.hd=-.15;p.sp=.1}else{p.sp=.45;p.aR=-2.5;p.eR=-.5+_S(t*8)*.3;p.zR=-.5;p.aL=-.5;p.eL=-1.7;p.zL=-.5;p.hd=.4}},
 trish(t,p){const k=_S(t*16)*.1;p.aL=-2.4+k;p.aR=-2.4-k;p.eL=p.eR=-1.5;p.zL=.5;p.zR=-.5;p.hy=_S(t*2)*.4;p.hd=.2;p.by=_A(_S(t*4))*.03},
 vern(t,p){const k=_S(t*3)>.8?1:0;p.aL=p.aR=-.9;p.eL=p.eR=-1.4;p.zL=.15-k*.4;p.zR=-.15+k*.4;p.sp=.15;p.hy=.5;p.hd=.3},
 desmond(t,p){p.aR=-.7+_S(t*5)*.15;p.eR=-1.7;p.zR=.5+_C(t*5)*.15;p.aL=-2.4;p.eL=-.4;p.zL=.2;p.bx=_S(t*2.5)*.1;p.hd=.2;p.sp=-.08},
 volt(t,p){p.bt=t*1.5;p.aR=-2.3;p.eR=-.6;p.zR=-.2;p.aL=-1.2;p.eL=-2.1;p.zL=.4;p.by=_A(_S(t*6))*.04;p.hd=.25},
 hank(t,p){const k=_M(0,_S(t*4));p.aL=p.aR=-1.57;p.zL=1.0-k*.9;p.zR=-1.0+k*.9;p.eL=p.eR=-.9+k*.9;p.oL=.25;p.oR=-.25;p.by=-.03;p.hd=.1},
 merv(t,p){p.aL=p.aR=-2.5+_S(t*1.5)*.2;p.zL=.5;p.zR=-.5;p.eL=p.eR=-.3;p.hd=.7;p.bx=_S(t*1.5)*.1;p.by=-.03},
 todd(t,p){p.aR=-1.3;p.eR=-1.2;p.zR=-.3;p.aL=-2.4;p.eL=-2.3;p.zL=.3;p.hy=_S(t*2.5)*.8;p.by=_M(0,_S(t*2.5))*.02},
 pappy(t,p){const k=_S(t*7);p.lL=-_M(0,k)*.6;p.lR=-_M(0,-k)*.6;p.kL=_M(0,k)*.6;p.kR=_M(0,-k)*.6;p.aL=p.aR=-.6;p.eL=p.eR=-1.7;p.zL=.6;p.zR=-.6;p.sp=.25;p.by=_A(k)*.03;p.hd=.5;p.bx=k*.06},
 mort(t,p){if(_S(t*1.2)>0){p.aL=-1.3;p.eL=-1.9;p.zL=-.4;p.aR=-1.2;p.eR=-1.6;p.zR=.5+_S(t*10)*.05;p.hd=-.3}else{p.aL=p.aR=-.6;p.eL=p.eR=-1.2;p.zL=.9;p.zR=-.9;p.hd=.3;p.sp=-.08}},
 edric(t,p){const k=_M(0,_S(t*6));p.aR=-2.2+k*1.0;p.eR=-1.2;p.zR=.25;p.aL=-1.0;p.eL=-1.3;p.zL=-.3;p.hd=-.3;p.sp=.08;p.by=-k*.015},
 ratchet(t,p){p.aR=-1.2;p.eR=-1.2+_S(t*10)*.5;p.zR=-.2;p.aL=-1.9;p.eL=-.9;p.zL=.2;p.hy=.4;p.hd=.1},
 kyron(t,p){p.bt=_S(t*.8)*1.2;p.aL=p.aR=-1.0;p.zL=1.2;p.zR=-1.2;p.eL=p.eR=-.4;p.hd=.5;p.sp=-.12},
 saphhy(t,p){if(_S(t*1.2)>0){p.aR=-2.3;p.eR=-.6+_S(t*10)*.3;p.zR=-.3;p.bx=.15;p.aL=.4;p.eL=-.5;p.hd=.2}else{const k=_S(t*16);p.aL=p.aR=.3;p.zL=.4;p.zR=-.4;p.eL=p.eR=-.3;p.lL=-_M(0,k)*.8;p.lR=-_M(0,-k)*.8;p.kL=_M(0,k)*1.1;p.kR=_M(0,-k)*1.1;p.hd=-.3;p.bx=_S(t*30)*.03}},
 feed(t,p){p.aR=-1.6;p.eR=0;p.zR=-.1;p.aL=-.3;p.zL=1.0;p.eL=-.2;p.by=.1+_A(_S(t*6))*.1;p.hy=_S(t*2)*.4;p.hd=.2}
};
const CELN={will:'SHIPS IT',erin:'TWIRLS',marcus:'COUNTS THE MONEY',louie:'ZOOMIES',bottie:'SPINS THE HEAD',bibi:'THE ROYAL WAVE',mama:'ONE FIST, THEN A REST',corbin:'BLOWS KISSES',derek:'A THUMB AND A NOD',gasguy:'TWO FINGERS UP',nexx:'TAKES THE SELFIE',ranger:'SALUTES',thorn:'CLAPS OVERHEAD',gvir:'POINTS AT THE FLOOR',elder:'LIFTS A HAND TO THE LIGHT',oracle:'CHECKS THE TIME',kael:'FIST TO THE CHEST',bobbys:'THUMBS YOU OUT',byron:'CLAPS SLOWLY',ruby:'JUMPS AND CLAPS',algo:'SPINS',
 zeke:'PRESSES THE BUTTON',june:'KISSES THE BICEP',brick:'LEANS BACK IN THE TUBE',gary:'YEP',beef:'WIGGLES',cache:'HAND IN THE AIR',glenn:'CUTS A RIBBON',trish:'BOTH FISTS UP',vern:'ONE SLOW CLAP',desmond:'RUBS THE BELLY',volt:'FILMS HIMSELF',hank:'ROAD CLOSED',merv:'ARMS TO THE SUN',todd:'A THUMB, HE THINKS',pappy:'DOES A JIG',mort:'KNEW IT',edric:'STAMPS IT',ratchet:'CRANKS IT',kyron:'TURNS HIS BACK',saphhy:'WAVES. THEN DOES NOT.',feed:'ONE BIG THUMB'};
const SIG={
 will(t,p){const w=_S(t*16)*.06,up=_S(t*.9)>.7;p.aL=-.7+w;p.aR=-.7-w;p.eL=p.eR=-1.3;p.zL=-.25;p.zR=.25;p.hd=up?.15:-.4;p.hy=up?.5:0;p.sp=.12},
 erin(t,p){p.aL=p.aR=-.35;p.eL=p.eR=-.9;p.zL=-.35;p.zR=.35;p.bx=_S(t*1.2)*.06;p.hy=_S(t*.6)*.3;p.hd=.05;p.by=_S(t*2.4)*.006},
 marcus(t,p){p.aR=-1.3;p.eR=-1.7;p.zR=.3;p.hd=-.35;p.aL=.2;p.zL=.2;p.eL=-.4+_S(t*9)*.1;p.sp=.06;p.by=_M(0,_S(t*1.7)-.8)*.2},
 louie(t,p){_sit(p);p.aL=-.6;p.eL=-.2;p.aR=-2.3;p.eR=-2.2+_S(t*20)*.2;p.zR=-.2;p.bx=.12;p.hd=.5},
 bottie(t,p){p.hy=t*1.2;p.aL=p.aR=0;p.eL=p.eR=-1.57;p.bx=_S(t*23)>.97?.06:0;p.by=_S(t*2)*.004},
 bibi(t,p){p.aR=-2.5;p.eR=-2.2+_S(t*2)*.1;p.zR=.2;p.aL=-.6;p.eL=-1.9;p.zL=-.4;p.hd=.35;p.sp=-.08;p.hy=_S(t*.7)*.3},
 mama(t,p){p.aL=p.aR=-.8;p.eL=p.eR=-1.6;p.zL=-.4;p.zR=.4;p.bx=_S(t*2)*.12;p.st=_S(t*2)*.15;p.hd=-.3-_M(0,_S(t*.7))*.3;p.sp=.05},
 /* thirty-seventh pass (ours): Corbin stands about holding a hand out to whoever is nearest, leaning in now and then, in case. Brick works an invisible plunger. */
 corbin(t,p){const k=_M(0,_S(t*.9)-.3)*1.4;p.aR=-1.4-k*.15;p.eR=-.15;p.zR=.08;p.yR=-.4;_hipL(p);p.sp=.08+k*.18;p.hd=.15+k*.15;p.hy=-.25+_S(t*.6)*.2;p.bx=.06;p.lR=-.15;p.kR=.3;p.bz=k*.03},
 derek(t,p){p.aR=-.5;p.eR=-1.5+_S(t*12)*.15;p.zR=-.2;p.aL=.25;p.eL=-.5;p.zL=.25;p.bx=-.1;p.lL=-.2;p.kL=.5;p.oL=-.15;p.hd=-.05},
 gasguy(t,p){_fold(p);p.lR=-.12-_M(0,_S(t*8))*.15;p.kR=.1;p.hy=_S(t*2.2)*.35;p.hd=-.1;p.sp=-.04},
 nexx(t,p){const up=_S(t*.8)>.75;p.aR=-1.5;p.eR=-1.5+_S(t*13)*.03;p.zR=.2;p.hd=up?.2:-.4;p.aL=up?-2.3:.1;p.eL=up?-2.0:-.2;p.zL=up?.3:.1},
 ranger(t,p){const k=_S(t*.45)>0;p.aR=k?-1.9:.15;p.eR=k?-2.2:-.15;p.zR=k?.45:-.1;p.aL=k?.15:-1.9;p.eL=k?-.15:-2.2;p.zL=k?.1:-.45;p.hy=_S(t*.9)*.7;p.bx=_S(t*.45)*.05;p.sp=-.05},
 thorn(t,p){p.aR=-.6;p.eR=-1.6;p.zR=.5+_S(t*3)*.1;p.aL=.1;p.eL=-.2;p.zL=.2;p.by=_S(t)*.02;p.hy=_S(t*.5)*.5;p.sp=.08},
 gvir(t,p){_hipL(p);_hipR(p);p.by=_M(0,_S(t*2))*.03;p.sp=-.1;p.hy=_S(t*.8)*.5;p.hd=-.1},
 elder(t,p){p.aL=p.aR=-.75+_S(t*21)*.01;p.eL=p.eR=-.6;p.zL=-.3;p.zR=.3;p.sp=.35;p.hd=.4+_S(t*1.3)*.12;p.by=-.02},
 oracle(t,p){const k=(_S(t*.9)+1)/2;p.aL=-1.3;p.eL=-1.9;p.zL=-.4;p.hd=-.35+k*.7;p.by=-k*.03;p.sp=-.08*k;p.aR=.1;p.eR=-.2;p.zR=-.1},
 kael(t,p){const k=_S(t*2);p.aL=p.aR=-.9;p.eL=p.eR=-1.6;p.zL=-.5;p.zR=.5;p.st=k*.2;p.hy=-k*.2;p.sp=-.04;p.by=_A(k)*.01},
 bobbys(t,p){p.aL=-2.5;p.eL=-2.3;p.zL=.5;p.aR=-1.2;p.eR=-.9+_M(0,_S(t*5))*.3;p.zR=-.2;p.hy=_S(t*.8)*.3;p.hd=.05},
 byron(t,p){_fold(p);p.hd=-.3;p.hy=_S(t*1.5)*.4;p.sp=-.12},
 ruby(t,p){p.by=_A(_S(t*6))*.05;p.aL=_S(t*6)*.8;p.aR=-_S(t*6)*.8;p.eL=p.eR=-.2;p.hy=_S(t*1.5)*.6;p.hd=.3},
 algo(t,p){p.by=.1+_S(t*1.6)*.05;p.aL=p.aR=-.3;p.zL=.9+_S(t*2)*.3;p.zR=-.9-_S(t*2+1.5)*.3;p.eL=p.eR=-.3;p.hy=_S(t*.5)*.8;p.hd=.1},
 zeke(t,p){const k=_M(0,_S(t*.8)-.6)*2.5;p.aR=-1.4;p.eR=-1.6+_S(t*15)*.03;p.zR=.2;p.aL=-1.9*k;p.eL=-2.2*k-.2;p.zL=.1;p.hd=-.35+k*.6;p.sp=.08},
 june(t,p){if(_S(t*.7)>0){p.aL=p.aR=-.4;p.eL=p.eR=-1.2;p.zL=-.3+_S(t*6)*.1;p.zR=.3-_S(t*6)*.1;p.hd=-.2}else{_hipL(p);_hipR(p);p.hy=_S(t*.9)*.6;p.sp=-.06}},
 brick(t,p){const k=_M(0,_S(t*4.5));p.aL=p.aR=-.75+k*.12;p.eL=p.eR=-1.0+k*.55;p.zL=-.38;p.zR=.38;p.sp=.22+k*.12;p.by=-.02-k*.05;p.kL=p.kR=.15+k*.35;p.lL=p.lR=-.08-k*.2;p.hd=.1-k*.15;p.bx=_S(t*2.25)*.05},
 gary(t,p){const k=_M(0,_S(t*.55)-.85)*6.6;p.aL=.2;p.eL=-.5;p.zL=.25;p.aR=.2-2.1*k;p.eR=-.5-1.6*k;p.zR=-.25;p.by=_S(t*1.2)*.004;p.hd=.3*k},
 beef(t,p){_sit(p);p.aL=p.aR=-.6;p.eL=p.eR=-.2;p.hd=.6+_S(t*10)*.04;p.hy=_S(t*.7)*.5;p.by+=_S(t*10)*.006},
 cache(t,p){const a=t*4;p.aL=-1.57+_S(a)*.4;p.eL=-.8-_S(a+1)*.8;p.aR=-1.57+_S(a+3.14)*.4;p.eR=-.8-_S(a+4.14)*.8;p.zL=.3;p.zR=-.3;p.hy=Math.round(_S(t*2))*.5;p.by=_A(_S(t*4))*.02},
 glenn(t,p){p.aR=-1.3+_S(t*9)*.12;p.eR=-.35;p.zR=-.1;p.aL=-.7;p.eL=-1.8;p.zL=-.4;p.hy=_S(t*.9)*.6;p.hd=.15;p.sp=.05},
 trish(t,p){const k=_M(0,_S(t*.7)-.6)*2.5;p.aL=-.6;p.eL=-1.5;p.zL=.6;p.bx=_S(t*3)*.08+.06;p.aR=-1.9*k;p.eR=-2.1*k-.2;p.zR=-.1;p.hd=.2*k;p.oL=.1},
 vern(t,p){const k=_S(t*.8)>0;p.aR=k?-1.8:-.3;p.eR=k?-2.3:-.5+_M(0,_S(t*14))*.2;p.zR=k?.2:-.3;p.aL=.15;p.eL=-.2;p.zL=.15;p.sp=.15;p.hd=-.1;p.bx=-.06},
 desmond(t,p){p.aL=p.aR=-1.0;p.eL=p.eR=-1.5;p.zL=-.45+_S(t*8)*.08;p.zR=.45-_S(t*8)*.08;p.hy=_S(t*1.3)*.8;p.hd=.05;p.sp=.08},
 volt(t,p){p.aR=-1.9;p.eR=-1.3;p.zR=-.1;p.aL=-2.6;p.eL=-2.1+_S(t*4)*.12;p.zL=.25;p.bx=_S(t*.9)*.08;p.hy=-.2;p.hd=.15},
 hank(t,p){p.aL=p.aR=-.2;p.eL=p.eR=-1.3;p.zL=.35;p.zR=-.35;p.by=_M(0,_S(t*1.6))*.03;p.hy=_S(t*.5)*.6;p.hd=.1;p.sp=-.05},
 merv(t,p){p.hd=.6;p.bx=_S(t*.9)*.08;p.aL=.1;p.aR=.1;p.eL=p.eR=-.15;p.zL=.25;p.zR=-.25;p.by=_S(t*1.1)*.02},
 todd(t,p){const k=_M(0,_S(t*.9));p.aR=-1.0*k;p.eR=-1.2*k-.15;p.zR=-.1;p.aL=.1;p.eL=-.2;p.zL=.1;p.hy=_S(t*1.7)*.7;p.lL=-_M(0,_S(t*1.1))*.1;p.bx=_S(t*1.1)*.04},
 pappy(t,p){p.aL=-.75;p.eL=-.6;p.zL=-.2;p.aR=-1.1+_S(t*3)*.3;p.eR=-1.2;p.zR=-.3;p.sp=.4;p.hd=.5+_S(t*4)*.05;p.by=-.03},
 mort(t,p){p.aL=-1.5;p.eL=-2.0;p.zL=-.2;p.hy=-.4;p.hd=.05;p.aR=-1.3;p.eR=-1.8;p.zR=.4+_S(t*12)*.04;p.sp=.05},
 edric(t,p){const k=_M(0,_S(t*.8)-.7)*3.3;p.aL=-.7;p.eL=-1.5;p.zL=-.2;p.aR=-.7-1.5*k;p.eR=-1.5-.9*k;p.zR=.2;p.by=-_M(0,_S(t*7))*.008;p.hd=-.25+k*.2;p.sp=.06},
 ratchet(t,p){p.aL=-1.3;p.eL=-1.3;p.zL=-.1;p.aR=-1.4;p.eR=-1.1-_M(0,_S(t*5))*.4;p.zR=.25;p.hd=-.35;p.hy=_S(t*2.5)>.9?.3:0;p.sp=.06},
 kyron(t,p){const k=_S(t*5)*.25;p.aL=-1.1+k;p.aR=-1.1-k;p.eL=p.eR=-1.2;p.zL=.25;p.zR=-.25;p.hd=.1;p.hy=_S(t*.8)*.3;p.sp=-.1},
 saphhy(t,p){p.bx=_S(t*.8)*.12;p.aL=p.aR=.5;p.eL=p.eR=-.6;p.zL=-.2;p.zR=.2;p.hd=.15;p.by=_M(0,_S(t*.4)-.9)*.5},
 feed(t,p){const k=(t*.7)%1;p.aR=-2.6+k*1.6;p.eR=-.2;p.zR=-.1;p.aL=-.3;p.zL=.7;p.eL=-.3;p.by=.08+_S(t*1.8)*.04;p.hy=_S(t*.6)*.5}
};
const MOP={
 will(t,p){p.aL=p.aR=-1.9;p.eL=p.eR=-2.3;p.zL=-.3;p.zR=.3;p.hd=-.5;p.sp=.25},
 erin(t,p){p.aL=p.aR=-1.6;p.eL=p.eR=-2.4;p.zL=-.1;p.zR=.1;p.hd=-.2;p.by=-.03+_S(t*1.5)*.01},
 marcus(t,p){const k=(_S(t*5)+1)/2;p.aL=p.aR=-1.2;p.eL=p.eR=-1.2;p.zL=-.3+k*.6;p.zR=.3-k*.6;p.hd=-.4;p.sp=.15},
 louie(t,p){_sit(p,.05);p.sp=.55;p.hd=-.7;p.aL=p.aR=-.6;p.eL=p.eR=-.2},
 bottie(t,p){p.sp=.9;p.aL=p.aR=0;p.eL=p.eR=-.05;p.hd=-.6;p.bx=_S(t*19)>.95?.05:0;p.kL=p.kR=.1},
 bibi(t,p){p.aR=-1.5;p.eR=0;p.zR=-.9;p.hy=-.7;_hipL(p);p.lL=-_M(0,_S(t*7))*.5;p.kL=_M(0,_S(t*7))*.7;p.hd=.1},
 mama(t,p){p.aR=-1.9;p.eR=-2.3;p.zR=.4;p.hd=-.3;_hipL(p);p.by=_S(t*1.3)*.015;p.sp=.1},
 corbin(t,p){_kneel(p);p.aR=-.9;p.eR=-2.2;p.zR=.5;p.aL=.2;p.eL=-.3;p.hd=-.4;p.sp=.15},
 derek(t,p){const k=(_S(t*3.2)+1)/2;p.lR=-k*.8;p.kR=.25;p.hd=-.4;p.sp=.12;p.aL=p.aR=-.2;p.zL=.6;p.zR=-.6;p.eL=p.eR=-1.2},
 gasguy(t,p){if(_S(t*1.3)>0){p.aL=p.aR=-2.6;p.zL=.7;p.zR=-.7;p.eL=p.eR=-.4;p.hd=.4}else{p.bt=2.4;_fold(p);p.hd=-.2}},
 nexx(t,p){p.aR=-1.5;p.eR=-1.5;p.zR=.2;p.aL=-1.4;p.eL=-1.5+_M(0,_S(t*9))*.3;p.zL=-.3;p.hd=-.45;p.hy=_S(t*4)*.2},
 ranger(t,p){p.aR=-2.6;p.eR=-2.4;p.zR=-.2;p.hd=-.45;p.aL=.1;p.eL=-.2;p.sp=.12},
 thorn(t,p){p.sp=.9;p.hd=-.9;p.by=-.2;p.aL=p.aR=-.5;p.eL=p.eR=-2;p.kL=p.kR=.9;p.lL=p.lR=-.5},
 gvir(t,p){const k=_S(t*14);p.aR=-2.7;p.eR=-.8+k*.3;p.zR=-.2;_hipL(p);p.lL=-_M(0,_S(t*7))*.5;p.kL=_M(0,_S(t*7))*.7;p.hd=.4},
 elder(t,p){p.sp=.5;p.hy=_S(t*1.5)*.35;p.hd=.1;p.aL=p.aR=-.75;p.eL=p.eR=-.6;p.zL=-.3;p.zR=.3;p.by=-.03},
 oracle(t,p){p.aL=-1.3;p.eL=-1.9;p.zL=-.4;p.hy=.9;p.hd=.4;p.aR=.1;p.eR=-.2;p.sp=-.05},
 kael(t,p){_kneel(p);p.sp=.6;p.aR=-.3;p.eR=-.1;p.zR=-.1;p.aL=-.5;p.eL=-1.2;p.zL=-.3;p.hd=-.5},
 bobbys(t,p){p.aR=-1.9;p.eR=-2.25;p.zR=.45;p.hd=-.45;p.hy=_S(t*3)*.3;p.sp=.2;p.aL=-.75;p.eL=-1.75;p.zL=-.55},
 byron(t,p){p.aR=-1.3;p.eR=-.8+_S(t*8)*.4;p.zR=-.7;p.hy=.9;p.hd=.3;p.aL=.1;p.eL=-.2;p.sp=-.1},
 ruby(t,p){const k=_S(t*12);p.by=-.72;p.lL=-1.5+k*.4;p.lR=-1.5-k*.4;p.kL=p.kR=.2;p.sp=-.2;p.aL=p.aR=.6;p.eL=p.eR=-.2;p.hd=.6},
 algo(t,p){p.by=-.05+_S(t*1.2)*.02;p.sp=.5;p.hd=-.5;p.aL=p.aR=.05;p.eL=p.eR=-.1;p.zL=.15;p.zR=-.15},
 zeke(t,p){const k=_S(t*1.5)>0;p.aL=-.5;p.zL=.75;p.eL=-1.5;p.aR=k?-.5:-2.2;p.zR=k?-.75:.2;p.eR=k?-1.5:-2.4;p.hd=k?.1:-.2;p.hy=k?.3:0},
 june(t,p){const k=(t*.8)%1;if(k<.35){p.aR=-2.5+k*8;p.eR=-.3;p.zR=-.2;p.sp=.2*k*3}else{_hipL(p);_hipR(p);p.hd=-.2;p.hy=_S(t*2)*.2}},
 brick(t,p){p.aL=p.aR=-2.3;p.eL=p.eR=-2.2;p.zL=.25;p.zR=-.25;p.hd=-.5;p.sp=.2},
 gary(t,p){p.hy=_S(t*2.5)*.4;p.aL=.1;p.aR=.1;p.eL=p.eR=-.15;p.zL=.15;p.zR=-.15},
 beef(t,p){p.br=1.45;p.by=-.52;p.aL=p.aR=-3.0;p.eL=p.eR=-.1;p.zL=.3;p.zR=-.3;p.lL=p.lR=.05;p.kL=p.kR=.1;p.oL=.25;p.oR=-.25;p.hd=1.1},
 cache(t,p){p.hy=1.3;p.bx=.12;p.aR=-.8+(_S(t*21)>.6?.5:0);p.eR=-1.57;p.aL=0;p.eL=-.05;p.hd=-.2},
 glenn(t,p){const k=_S(t*.9)>0;p.aR=k?-2.2:-2.2;p.eR=k?-.6+_S(t*8)*.2:-2.3;p.zR=k?-.4:.3;p.sp=.2;p.hd=k?.1:-.3;p.aL=.1;p.eL=-.2},
 trish(t,p){p.aL=p.aR=-2.0;p.eL=p.eR=-2.4;p.zL=.4;p.zR=-.4;p.hd=-.2;p.by=_S(t*1.2)*.02},
 vern(t,p){const k=_S(t*.9)>0;p.aL=k?-.5:.1;p.zL=k?.75:.1;p.eL=k?-1.5:-.2;p.aR=k?-.5:-1.8;p.zR=k?-.75:.2;p.eR=k?-1.5:-2.3;p.sp=.15;p.hd=-.1},
 desmond(t,p){p.aL=p.aR=-1.1;p.eL=p.eR=-1.3;p.zL=-.2;p.zR=.2;p.hd=-.5;p.sp=.15;p.by=_M(0,_S(t*3)-.8)*.1},
 volt(t,p){p.aR=-1.57;p.eR=0;p.zR=.1;p.hy=-.8;p.aL=.1;p.eL=-.2;p.sp=-.05},
 hank(t,p){const k=(_S(t*2.6)+1)/2;p.lR=-k*.9;p.kR=.3;p.aL=p.aR=-.2;p.eL=p.eR=-1.3;p.zL=.35;p.zR=-.35;p.hd=-.4;p.sp=.1},
 merv(t,p){p.by=-.15;p.sp=.4;p.hd=-.6;p.aL=p.aR=.05;p.eL=p.eR=-.1;p.kL=p.kR=.5;p.lL=p.lR=-.3},
 todd(t,p){p.aL=p.aR=-.9;p.eL=p.eR=-1.5;p.zL=.7;p.zR=-.7;p.hy=_S(t*4)*.9;p.hd=.05;p.by=.01},
 pappy(t,p){p.aR=-1.4;p.eR=-.9+_S(t*6)*.5;p.zR=-.5;p.hd=.3;p.sp=.45;p.aL=-.75;p.eL=-.6},
 mort(t,p){_fold(p);p.hd=_S(t*2)*.2-.1;p.sp=-.04},
 edric(t,p){p.aR=-2.0;p.eR=-2.4;p.zR=.35;p.aL=-1.0;p.eL=-.8;p.zL=.2;p.hd=-.3;p.sp=.1},
 ratchet(t,p){const k=(t*.9)%1;if(k<.7){p.aL=p.aR=-1.1;p.eL=p.eR=-1.5;p.zL=-.35;p.zR=.35;p.st=_S(t*8)*.15;p.hd=-.35}else{p.aR=-2.8;p.eR=-.6;p.zR=-.2;p.aL=.1;p.eL=-.2;p.hd=.1}},
 kyron(t,p){const k=_S(t*6);p.bt=3.14;p.aR=-2.4;p.eR=-.6+_S(t*7)*.25;p.zR=-.3;p.aL=.1;p.eL=-.2;p.lL=-k*.35;p.lR=k*.35;p.kL=_M(0,-k)*.5;p.kR=_M(0,k)*.5;p.hd=.3},
 saphhy(t,p){const k=_S(t*16);p.aL=p.aR=.4;p.zL=.5;p.zR=-.5;p.eL=p.eR=-.2;p.hd=.7;p.bx=_S(t*30)*.03;p.lL=-_M(0,k)*.8;p.lR=-_M(0,-k)*.8;p.kL=_M(0,k)*1.1;p.kR=_M(0,-k)*1.1},
 feed(t,p){p.bx=_S(t*40)*.05;p.by=-.03;p.aL=_S(t*33)>.5?-.6:0;p.aR=_S(t*29)>.5?-.6:0;p.zL=.3;p.zR=-.3;p.eL=p.eR=-.2;p.hy=Math.round(_S(t*5))*.6;p.sp=.2}
};
/* the three whose super drops a very large one of them on the infield, and how it sits when it lands */
const GIANT={louie(t,p){_sit(p);p.aL=p.aR=-.6;p.eL=p.eR=-.2;p.hd=-.35;p.hy=_S(t*3)*.15},merv:CEL.merv,byron:SIG.byron};
const poseBy=(tbl,c,def)=>(tbl===CELEB?CEL[c.id]:tbl===MOPE?MOP[c.id]:tbl===IDLEP?SIG[c.id]:null)||POSE[tbl[c.id]]||POSE[def];
/* =====================================================================
   at the plate. Everybody has their own stance and holds it until the ball is on its way; then they square around.
   p(t,p) is the body; d(t) is where the item points, in the hitter's own terms: x toward the pitcher (their left), y up, z toward the plate.
   one: the item is in one hand until they square. turn: how far they already face the pitcher. Ours: picked to suit each of them.
   ===================================================================== */
const STANCE={
 classic:{p(t,p){POSE.stance(t,p)},d:t=>[-.45+Math.sin(t*4.2)*.08,.85,-.15]},
 crouch:{p(t,p){POSE.stance(t,p);p.by=-.2+Math.sin(t*6)*.015;p.kL=p.kR=1.25;p.lL=p.lR=-.72;p.sp=.5;p.hd=.5},d:t=>[-.7,.5,-.3+Math.sin(t*6)*.06]},
 waggle:{p(t,p){POSE.stance(t,p);const k=Math.max(0,Math.sin(t*3.1));p.lL=-.42-k*.5;p.kL=.8+k*.6;p.sp=.12},d:t=>[-.3+Math.cos(t*6)*.3,.8,-.2+Math.sin(t*6)*.3]},
 tall:{p(t,p){POSE.stance(t,p);p.by=-.02+Math.sin(t*1.6)*.006;p.kL=p.kR=.2;p.lL=p.lR=-.1;p.sp=.02;p.oL=.1;p.oR=-.1;p.aR=-1.1;p.eR=-1.6;p.hy=.95+Math.sin(t*.6)*.1},d:t=>[0,1,0]},
 shot:{one:1,fx:'g',p(t,p){POSE.stance(t,p);const k=Math.sin(t*1.3)>-.2?1:0;p.aL=0;p.yL=0;p.zL=1.5*k+.2;p.eL=k?0:-.4;p.hy=1.15;p.sp=.05;p.kL=p.kR=.5;p.by=-.04;p.aR=-1.25;p.eR=-2.0;p.zR=.1},d:t=>[-.35,.5,-.8]},
 lazy:{one:1,p(t,p){POSE.stance(t,p);p.by=-.03;p.kL=.3;p.kR=.62;p.lL=-.15;p.lR=-.3;p.bx=-.08;p.sp=.05;p.st=.1;p.aL=.3;p.zL=.78;p.eL=-1.6;p.hy=.8+Math.sin(t*.7)*.25;p.aR=-1.3;p.eR=-2.0;p.zR=.1},d:t=>[-.3,.45,-.85]},
 wiggle:{p(t,p){POSE.stance(t,p);const s=Math.sin(t*7);p.bx=s*.14;p.st=.2+s*.16;p.by=-.09+Math.abs(s)*.03},d:t=>[-.35+Math.sin(t*7)*.2,.9,-.1]},
 hoist:{fx:'g',p(t,p){POSE.stance(t,p);p.aR=-2.45;p.eR=-1.0;p.zR=-.15;p.sp=.1;p.by=-.13+Math.sin(t*2.5)*.012;p.kL=p.kR=.95;p.lL=p.lR=-.5},d:t=>[-1,.12+Math.sin(t*2.5)*.05,0]},
 guitar:{fx:'h',p(t,p){POSE.stance(t,p);const s=Math.sin(t*8);p.aR=-.75;p.eR=-.9;p.zR=-.1;p.bx=s*.07;p.hd=.2+Math.abs(s)*.25;p.by=-.08+Math.abs(s)*.02;p.sp=.1},d:t=>[-1,.3,.15]},
 selfie:{one:1,fx:'h',p(t,p){POSE.stance(t,p);p.aR=-2.0;p.eR=-.25;p.zR=-.1;p.aL=-2.5;p.eL=-.6;p.zL=.5;p.hy=.25;p.hd=.5;p.sp=-.05;p.kL=p.kR=.4;p.by=-.03+Math.sin(t*3)*.01;p.st=.05},d:t=>[.05,.6,.8]},
 film:{one:1,p(t,p){POSE.stance(t,p);p.aR=-1.95;p.eR=-.6;p.zR=-.2;p.aL=-2.3;p.eL=-2.2;p.zL=.3;p.hy=.5+Math.sin(t*.9)*.3;p.hd=.3;p.kL=p.kR=.4;p.by=-.03;p.bx=Math.sin(t*2)*.05},d:t=>[.3,.75,.6]},
 offer:{one:1,turn:.85,fx:'h',p(t,p){POSE.stance(t,p);p.sp=.32+Math.sin(t*1.5)*.06;p.hy=0;p.hd=.4;p.aR=-1.35;p.eR=-.25;p.zR=-.1;p.aL=-.6;p.eL=-2.0;p.zL=-.5;p.lR=.25;p.kR=.9;p.lL=-.7;p.kL=1.0;p.by=-.18},d:t=>[0,.25,.97]},
 cane:{one:1,p(t,p){POSE.stance(t,p);const w=Math.sin(t*11)*.012;p.sp=.38;p.by=-.05;p.kL=p.kR=.45;p.lL=p.lR=-.25;p.aR=-.62+w;p.eR=-.55;p.zR=-.1;p.aL=.5;p.eL=-.95;p.zL=-.3;p.hy=.9;p.hd=.5},d:t=>[.05,-1,.12]},
 push:{p(t,p){POSE.stance(t,p);const w=Math.sin(t*10)*.012;p.sp=.5;p.by=-.06;p.kL=p.kR=.45;p.lL=p.lR=-.25;p.aR=-.75+w;p.eR=-.5;p.zR=-.25;p.hy=.9;p.hd=.6},d:t=>[-1,0,0]},
 dangle:{one:1,p(t,p){POSE.stance(t,p);p.by=-.02;p.kL=p.kR=.2;p.lL=p.lR=-.1;p.sp=.02;p.aR=-1.6;p.eR=-.3;p.zR=-.1;p.aL=.4;p.eL=-.9;p.zL=-.3;p.hy=.95},d:t=>[Math.sin(t*2.2)*.45,-1,Math.cos(t*2.2)*.12]},
 baby:{one:1,fx:'h',p(t,p){POSE.stance(t,p);const s=Math.abs(Math.sin(t*6));p.by=s*.12;p.kL=p.kR=.5*s+.2;p.lL=p.lR=-.3*s;p.aR=-2.8+Math.sin(t*9)*.4;p.eR=-.3;p.aL=-.4;p.zL=1.0;p.eL=-.3;p.sp=0;p.hd=.3},d:t=>[Math.sin(t*9)*.5,1,.2]},
 robot:{p(t,p){POSE.stance(t,p);const st=Math.round(Math.sin(t*1.5))*.9,g=Math.sin(t*23)>.97?.2:0;p.by=-.02;p.kL=p.kR=.15;p.lL=p.lR=-.08;p.oL=.12;p.oR=-.12;p.sp=0;p.st=0;p.hy=st;p.hd=g;p.aR=-1.2;p.eR=-1.57;p.zR=0;p.bx=g*.2},d:t=>[0,1,0]},
 pate:{fx:'h',p(t,p){POSE.stance(t,p);const s=Math.sin(t*5),sn=Math.min(1,Math.max(0,Math.sin(t*1.1)-.55)*3);p.sp=.16+sn*.1;p.by=-.1+Math.abs(s)*.025;p.kL=p.kR=.7;p.lL=p.lR=-.4;p.aR=-.95;p.eR=-1.5;p.zR=-.1;p.hd=.25+sn*.3;p.hy=.55-sn*1.0;p.bx=s*.05},d:t=>{const sn=Math.min(1,Math.max(0,Math.sin(t*1.1)-.55)*3);return[-.3-sn*.2,.95,-.12+Math.sin(t*5)*.05]}}, /* the bag stood up on end like a bat, the label out where everyone can read it; every so often he turns his nose up to it */
 dogbow:{fx:'h',p(t,p){POSE.stance(t,p);const s=Math.sin(t*5);p.sp=.95;p.by=-.26+Math.abs(s)*.03;p.lL=p.lR=-1.1;p.kL=p.kR=1.5;p.aL=p.aR=-1.9;p.eL=p.eR=-.3;p.zL=.25;p.zR=-.25;p.hd=.9;p.hy=.6;p.bx=s*.06},d:null},
 tug:{one:1,fx:'g',p(t,p){POSE.stance(t,p);const s=Math.sin(t*12);p.sp=.7;p.by=-.2;p.lL=p.lR=-.9;p.kL=p.kR=1.3;p.aR=-1.5;p.eR=-.5;p.aL=-1.2;p.eL=-.8;p.hy=.6+s*.2;p.hd=.6;p.st=s*.2},/* Will: "Beef's bat goes over the strike zone a little too much." The sock stuck straight out across the plate. He shakes it up by his shoulder now, clear of the zone. */d:t=>[-.5+Math.sin(t*12)*.3,.72,-.25+Math.cos(t*12)*.1]},
 loom:{p(t,p){POSE.stance(t,p);const s=Math.sin(t*1.2);p.bx=s*.1;p.by=-.06;p.kL=p.kR=.6;p.lL=p.lR=-.3;p.sp=.3;p.aL=-.3;p.aR=-.3;p.zL=.55;p.zR=-.55;p.eL=p.eR=-.7+s*.15;p.hy=.8;p.hd=.3},d:null},
 skillet:{one:1,fx:'g',p(t,p){POSE.stance(t,p);const k=Math.max(0,Math.sin(t*4));p.aR=-1.5+k*.35;p.eR=-1.5;p.zR=.1;p.aL=-.95;p.eL=-1.25;p.zL=-.35;p.hy=1.0;p.sp=.08;p.kL=p.kR=.5;p.by=-.05},d:t=>{const k=Math.max(0,Math.sin(t*4));return[.45,.75-k*.5,.45]}},
 scan:{one:1,p(t,p){POSE.stance(t,p);p.by=.03+Math.sin(t*1.4)*.03;p.kL=p.kR=0;p.lL=p.lR=0;p.sp=0;p.st=0;p.aR=-2.9;p.eR=-.1;p.zR=-.2;p.aL=-.2;p.zL=.7;p.eL=-.2;p.hy=.9+Math.sin(t*.8)*.5;p.hd=0},d:t=>[0,1,0]}
};
const STN={will:'selfie',erin:'classic',marcus:'wiggle',louie:'pate',bottie:'robot',bibi:'shot',mama:'lazy',corbin:'offer',derek:'lazy',gasguy:'lazy',nexx:'film',ranger:'tall',thorn:'loom',gvir:'shot',elder:'cane',oracle:'cane',kael:'crouch',bobbys:'shot',byron:'shot',ruby:'baby',algo:'scan',
 zeke:'guitar',june:'skillet',brick:'wiggle',gary:'hoist',beef:'tug',cache:'robot',glenn:'waggle',trish:'hoist',vern:'lazy',desmond:'waggle',volt:'film',hank:'classic',merv:'loom',todd:'tall',pappy:'push',mort:'dangle',edric:'tall',ratchet:'shot',kyron:'hoist',saphhy:'baby',feed:'scan'};
const stanceOf=c=>STANCE[STN[c.id]]||STANCE.classic;
/* everyone who is standing around does something every few seconds: their own mound habit, plus a few from the general pile. Ours. */
const LOAF=['clap','look','neck','kick','chat','shrug','toes','hips','chat2','toss','lunge','yawn','stretchp'],_loaf={};
function loafOf(c){if(_loaf[c.id])return _loaf[c.id];const k=c.look.k||(c.look.eye?'eye':'human'),L=[];const add=n=>{if(POSE[n]&&L.indexOf(n)<0&&!(k!=='human'&&(n==='lunge'||n==='kick'||n==='toes')))L.push(n)};
 add('clap');add(LOAF[c.ix%LOAF.length]);add(LOAF[(c.ix*5+3)%LOAF.length]);add(LOAF[(c.ix*7+6)%LOAF.length]);add(c.ix%2?'chat':'chat2');return _loaf[c.id]=L}
/* what people do while they watch: lean in for the pitch, chatter, point at the ball, hands on the head for a fly, wave the runner round, call it safe, ring him up. Ours. */
const WATCH={
 lean(t,p){p.sp=.55;p.by=-.08;p.aL=p.aR=-.85;p.eL=p.eR=-.25;p.zL=.12;p.zR=-.12;p.kL=p.kR=.5;p.lL=p.lR=-.3;p.hd=.5;p.bx=Math.sin(t*1.3)*.03},
 tense(t,p){p.aL=p.aR=-1.3;p.eL=p.eR=-2.3;p.zL=-.25;p.zR=.25;p.hd=.1;p.sp=.12;p.by=Math.sin(t*9)*.006;p.kL=p.kR=.15},
 clap(t,p){const s=Math.sin(t*9);p.aL=p.aR=-1.15;p.eL=p.eR=-1.3;p.zL=-.28-Math.max(0,s)*.18;p.zR=.28+Math.max(0,s)*.18;p.sp=.25;p.hd=.3;p.by=Math.abs(s)*.012},
 cup(t,p){p.aL=p.aR=-1.75;p.eL=p.eR=-2.25;p.zL=.3;p.zR=-.3;p.hd=.35;p.sp=-.05;p.by=Math.max(0,Math.sin(t*5))*.02},
 point(t,p){p.aR=-1.5;p.eR=-.05;p.zR=-.15;p.aL=.2;p.eL=-.4;p.zL=.2;p.sp=.1;p.by=Math.abs(Math.sin(t*6))*.015},
 shade(t,p){p.aR=-1.9;p.eR=-2.2;p.zR=.45;p.aL=.15;p.eL=-.15;p.hd=.45;p.sp=-.1},
 head(t,p){p.aL=p.aR=-2.5;p.eL=p.eR=-2.2;p.zL=.5;p.zR=-.5;p.hd=.5;p.sp=-.12},
 wave(t,p){p.aR=-t*9;p.eR=-.1;p.zR=-.25;p.aL=-1.5;p.eL=-.1;p.zL=.2;p.sp=.12;p.by=Math.abs(Math.sin(t*9))*.03},
 jump(t,p){const j=Math.abs(Math.sin(t*8));p.by=j*.13;p.aL=p.aR=-2.6+j*.3;p.eL=p.eR=-.9;p.zL=.4;p.zR=-.4;p.kL=p.kR=(1-j)*.5;p.lL=p.lR=-(1-j)*.25;p.hd=.3},
 safe(t,p){const k=(Math.sin(t*5)+1)/2;p.aL=p.aR=-1.5;p.zL=1.3*k-.2;p.zR=-1.3*k+.2;p.eL=p.eR=-.05;p.sp=.3;p.by=-.06;p.kL=p.kR=.4;p.lL=p.lR=-.2},
 out(t,p){const k=Math.max(0,Math.sin(t*6));p.aR=-1.9-k*.5;p.eR=-1.9+k*.4;p.zR=-.2;p.aL=.2;p.eL=-.5;p.zL=.25;p.st=.3;p.sp=.08},
 peek(t,p){p.aL=p.aR=-1.75;p.eL=p.eR=-2.35;p.zL=-.12;p.zR=.12;p.hd=-.1+Math.max(0,Math.sin(t*2))*.25;p.sp=.15}};
/* w: {side:'off'|'def', ph, live, fly, run, n}. Returns the name of what they are doing ('' when they are only standing around). Not everyone does the same thing, and it changes with the pitch count. */
function watchPose(c,i,w,t,p){const n=(c.ix*3+i*5+(w.n||0))%6,P=k=>{WATCH[k](t+i,p);return k};
 if(w.live){if(w.fly)return P(['shade','head','point','shade','peek','head'][n]);if(w.side==='off')return P(w.run?['wave','jump','cup','wave','point','jump'][n]:['cup','point','tense','lean','point','cup'][n]);return P(['point','tense','cup','lean','shade','point'][n])}
 if(w.ph==='windup'||w.ph==='delivery'||w.ph==='flight'){if(n%3===2){castIdle(c,t,i,p);return ''}return P(w.side==='off'?['lean','tense','clap','lean','tense','clap'][n]:['clap','cup','lean','clap','cup','lean'][n])}
 castIdle(c,t,i,p);return ''}
function castIdle(c,t,i,p){const T=6.8,tt=t+c.ix*1.73+i*.9,cy=Math.floor(tt/T),u=tt-cy*T;if(u<2.5&&(cy+c.ix)%4!==0){const L=loafOf(c),n=L[(cy*5+c.ix*3)%L.length];POSE[n](t,p);return n}poseBy(IDLEP,c,i%2?'lean':'idle')(t+i*2.1,p);return ''}
/* how they run. The dogs go down on all fours, the eyes glide, the robots pump, the toddlers flail, the old ones hobble, the big ones lumber. Ours. */
const RUNK={louie:'gallop',beef:'gallop',algo:'glide',feed:'glide',bottie:'robo',cache:'robo',ruby:'toddle',saphhy:'toddle',elder:'hobble',pappy:'hobble',mort:'hobble',oracle:'hobble',thorn:'lumber',merv:'lumber',gary:'lumber',hank:'lumber',brick:'lumber',kyron:'lumber'};
function runPose(c,ph,p){const k=RUNK[c.id],s=Math.sin(ph),cs=Math.cos(ph);
 if(k==='gallop'){const g=Math.sin(ph*1.4),h=Math.sin(ph*1.4-1.1);p.br=1.42;p.by=-.5;p.sp=-.1+g*.12;p.hd=1.25;p.aL=-1.5-g*.7;p.aR=-1.5-g*.55;p.eL=p.eR=-.08-Math.max(0,g)*.5;p.lL=-2.25+h*.55;p.lR=-2.25+h*.42;p.kL=1.8-h*.6;p.kR=1.8-h*.5;p.zL=.12;p.zR=-.12}
 else if(k==='glide'){p.by=.07+Math.sin(ph*.5)*.04;p.sp=.34;p.aL=p.aR=.55;p.zL=.5;p.zR=-.5;p.eL=p.eR=-.2;p.hd=.3}
 else if(k==='robo'){p.lL=-s*.7;p.lR=s*.7;p.kL=.6+cs*.4;p.kR=.6-cs*.4;p.aL=s*.8;p.aR=-s*.8;p.eL=p.eR=-1.57;p.sp=.1;p.by=0;p.hd=.1}
 else if(k==='toddle'){POSE.run(ph,p);p.aL=-.5;p.aR=-.5;p.zL=1.05+s*.2;p.zR=-1.05+s*.2;p.eL=p.eR=-.2;p.bx=s*.16;p.sp=.2;p.lL*=.7;p.lR*=.7;p.hd=.4}
 else if(k==='hobble'){POSE.run(ph,p);p.lL*=.45;p.lR*=.45;p.kL*=.5;p.kR*=.5;p.sp=.48;p.aR=.5;p.eR=-1.35;p.zR=.25;p.aL=s*.5;p.eL=-.9;p.by=-.04+Math.abs(cs)*.02;p.hd=.55;p.bx=s*.07}
 else if(k==='lumber'){POSE.run(ph,p);p.lL*=.7;p.lR*=.7;p.bx=s*.17;p.aL=s*.6;p.aR=-s*.6;p.eL=p.eR=-.7;p.zL=.4;p.zR=-.4;p.sp=.28;p.by=-.06+Math.abs(cs)*.035}
 else POSE.run(ph,p);
 return k}
/* how they walk to the plate. Ours. */
const GAITN={marcus:'strut',brick:'strut',corbin:'strut',bibi:'strut',byron:'strut',kyron:'strut',nexx:'strut',volt:'strut',bobbys:'strut',ratchet:'strut',gvir:'strut',
 elder:'shuffle',pappy:'shuffle',oracle:'shuffle',mort:'shuffle',erin:'skip',glenn:'skip',desmond:'skip',june:'skip',gary:'stomp',hank:'stomp',thorn:'stomp',merv:'stomp',kael:'stomp',
 bottie:'robo',cache:'robo',louie:'zoom',beef:'zoom',ruby:'toddle',saphhy:'toddle',algo:'glide',feed:'glide',mama:'tired',trish:'tired',gasguy:'tired',vern:'tired',derek:'tired',will:'typew',zeke:'typew'};
function gait(c,ph,p){POSE.walk(ph,p);const s=Math.sin(ph),k=GAITN[c.id];
 if(k==='strut'){p.sp=-.14;p.bx=s*.12;p.aL*=1.7;p.zL=.35;p.hd=.3;p.st=s*.25}
 else if(k==='shuffle'){p.lL*=.4;p.lR*=.4;p.kL=.3;p.kR=.3;p.sp=.4;p.hd=.5;p.aL=.1;p.eL=-.5}
 else if(k==='skip'){p.by=Math.abs(s)*.11;p.aL=s*.9;p.kL+=.4*Math.max(0,s);p.kR+=.4*Math.max(0,-s);p.hd=.2}
 else if(k==='stomp'){p.by=-.05-Math.abs(Math.cos(ph))*.03;p.bx=s*.16;p.lL*=.8;p.lR*=.8;p.sp=.18;p.aL=s*.25+.1;p.zL=.5}
 else if(k==='robo'){p.aL=-1.2;p.eL=s>0?-1.57:0;p.zL=.1;p.lL=s>0?-.5:0;p.lR=s>0?0:-.5;p.kL=s>0?.5:0;p.kR=s>0?0:.5;p.by=0;p.st=0}
 else if(k==='zoom'){runPose(c,ph*1.5,p)}
 else if(k==='toddle'){p.aL=-.6;p.zL=1.0;p.eL=-.2;p.bx=s*.2;p.lL*=.7;p.lR*=.7;p.by=Math.abs(s)*.03}
 else if(k==='glide'){p.lL=p.lR=0;p.kL=p.kR=0;p.by=.04+Math.sin(ph*.5)*.04;p.aL=-.3;p.zL=.6;p.eL=-.2;p.sp=0;p.st=0}
 else if(k==='tired'){p.sp=.3;p.hd=-.5;p.aL=.05;p.eL=-.1;p.lL*=.7;p.lR*=.7;p.by=-.03}
 else if(k==='typew'){p.aL=-.75+Math.sin(ph*4)*.05;p.eL=-1.3;p.zL=-.25;p.hd=-.35;p.sp=.12}
 return k}
/* the hitter's body: their stance, blended into the bunt as sq goes 0 to 1 */
const _bq=zero();
/* idle business in the box: every few seconds they do something, the way hitters do. Ours.
   d: where the item goes for it (same terms as a stance), one: it takes a free hand, sq: a practice square */
const BITS={
 tapplate:{d:[.12,-.95,.5],p(p,e){p.sp+=.45*e;p.by-=.08*e;p.aR+=(-.85-p.aR)*e;p.eR+=(-.3-p.eR)*e;p.hd-=.3*e}},
 dig:{p(p,e,u){const s=Math.sin(u*40);p.lL-=Math.max(0,s)*.5*e;p.kL+=Math.max(0,s)*.5*e;p.lR-=Math.max(0,-s)*.5*e;p.kR+=Math.max(0,-s)*.5*e;p.by-=.03*e;p.hd-=.35*e}},
 roll:{p(p,e,u){p.st+=Math.sin(u*18)*.35*e;p.bx+=Math.cos(u*18)*.06*e},dd(u){return[Math.cos(u*18)*.4,0,Math.sin(u*18)*.4]}},
 point:{one:1,d:[.95,.15,.25],p(p,e){p.st+=1.05*e;p.aR+=(-1.5-p.aR)*e;p.eR+=(-.1-p.eR)*e;p.zR+=(0-p.zR)*e;p.hy+=.1*e;p.aL+=(.3-p.aL)*e;p.zL+=(.75-p.zL)*e;p.eL+=(-1.6-p.eL)*e}},
 adjust:{one:1,d:[-.3,.5,-.8],p(p,e,u){p.aL+=(-2.55-p.aL)*e;p.eL+=(-2.0+Math.sin(u*30)*.15-p.eL)*e;p.zL+=(.35-p.zL)*e;p.hd-=.15*e}},
 practice:{sq:.9,p(){}},
 look:{p(p,e){p.hy+=(-.7-p.hy)*e;p.st-=.2*e}},
 twirl:{one:1,p(p,e){p.aR+=(-1.3-p.aR)*e;p.eR+=(-1.0-p.eR)*e},dd(u){return[Math.cos(u*24)*.9,.3,Math.sin(u*24)*.9]},abs:1},
 stretch:{d:[-1,0,0],p(p,e){p.aR+=(-2.9-p.aR)*e;p.eR+=(-.2-p.eR)*e;p.sp-=.28*e;p.hd+=.3*e;p.by+=.02*e}},
 hop:{p(p,e,u){const h=Math.abs(Math.sin(u*14));p.by+=h*.1*e;p.kL+=h*.3*e;p.kR+=h*.3*e}},
 shake:{p(p,e,u){p.st+=Math.sin(u*44)*.3*e;p.bx+=Math.sin(u*44)*.05*e;p.hy+=Math.sin(u*44)*.3*e}},
 /* what the hands do on the handle: let go and take it again, slide up and back, wring it, roll it in the fingers */
 /* between pitches (ours, eighteenth pass): what they do with the second after a call */
 stepout:{sqf:u=>u>.36&&u<.7?.9:0,p(p,e,u){const s=Math.sin(u*34)*(u<.3||u>.74?1:0);p.lL-=Math.max(0,s)*.4*e;p.kL+=Math.max(0,s)*.5*e;p.lR-=Math.max(0,-s)*.4*e;p.kR+=Math.max(0,-s)*.5*e;p.hd+=.1*e}},
 glare:{p(p,e){p.hy+=(1.25-p.hy)*e;p.hd+=(.12-p.hd)*e;p.sp-=.1*e;p.by+=.02*e}},
 noway:{one:1,p(p,e,u){p.hy+=(-.95-p.hy)*e;p.st-=.3*e;p.aL+=(-.5-p.aL)*e;p.zL+=(.9-p.zL)*e;p.eL+=(-.7+Math.sin(u*16)*.15-p.eL)*e;p.hd+=.1*e}},
 nod:{p(p,e,u){p.hd+=Math.sin(u*22)*.22*e;p.hy+=(1.05-p.hy)*e*.6;p.by+=Math.abs(Math.sin(u*11))*.012*e}},
 skyward:{p(p,e){p.hd+=(.95-p.hd)*e;p.sp-=.2*e;p.aL+=(.15-p.aL)*e*.5}},
 knock:{d:[.25,-.9,.2],p(p,e,u){const k=Math.max(0,Math.sin(u*18));p.lL+=(-.75-p.lL)*e;p.kL+=(1.35-p.kL)*e;p.oL+=.1*e;p.sp+=.3*e;p.hd-=.45*e;p.aR+=(-.5-k*.2-p.aR)*e;p.eR+=(-.35-p.eR)*e;p.bx-=.05*e}},
 breathe:{p(p,e,u){const k=Math.sin(u*6.283);p.sp-=(.12+k*.08)*e;p.by+=k*.025*e;p.hd+=.2*e;p.zL+=.08*e;p.zR-=.08*e}},
 hike:{one:1,p(p,e,u){const s=Math.sin(u*26);p.aL+=(.2-p.aL)*e;p.eL+=(-1.5-p.eL)*e;p.zL+=(.35-p.zL)*e;p.bx+=s*.06*e;p.by+=Math.abs(s)*.015*e;p.hd-=.2*e}},
 inspect:{d:[.05,.95,.3],abs:1,p(p,e){p.aR+=(-1.25-p.aR)*e;p.eR+=(-1.2-p.eR)*e;p.hd+=(-.1-p.hd)*e;p.hy+=(.2-p.hy)*e;p.sp-=.05*e}},
 regrip:{p(p,e){p.hd-=.2*e}},choke:{p(p,e){p.hd-=.15*e}},wring:{p(p,e,u){p.st+=Math.sin(u*22)*.06*e}},spinit:{p(p,e){p.hd-=.1*e}}};
const BITL={two:['tapplate','regrip','dig','choke','roll','wring','point','stretch','spinit','look','shake'],one:['tapplate','regrip','dig','twirl','point','spinit','look','adjust'],wide:['dig','regrip','look','shake','stretch'],none:['dig','look','hop','shake'],calm:['look','dig']};
const CALMST={cane:1,push:1,dangle:1,scan:1,robot:1,offer:1};
/* What each of them does with themselves in the box while they wait (ours, twenty-fifth pass). The business used to be dealt out by what they were holding, so everyone with a two-handed bat did the same eleven things.
   Now each has three of their own. The ones with a wide load, nothing in their hands, or a stance that does not fidget keep the old lists. */
const MYBITS={will:['inspect','adjust','nod'],erin:['dig','breathe','tapplate'],marcus:['roll','point','hop'],louie:['shake','hop','look'],bibi:['glare','point','stretch'],mama:['hike','noway','breathe'],corbin:['point','nod','twirl'],derek:['look','dig','regrip'],
 gasguy:['glare','knock','noway'],nexx:['inspect','nod','point'],ranger:['glare','dig','stretch'],gvir:['point','glare','tapplate'],kael:['shake','dig','stretch'],bobbys:['point','inspect','spinit'],byron:['noway','glare','roll'],ruby:['hop','shake','nod'],
 june:['knock','glare','wring'],brick:['hop','roll','point'],beef:['shake','hop','dig'],cache:['spinit','nod','point'],glenn:['point','nod','stretch'],vern:['look','breathe','regrip'],desmond:['point','look','twirl'],volt:['inspect','nod','twirl'],
 hank:['skyward','dig','roll'],todd:['look','noway','twirl'],edric:['inspect','adjust','tapplate'],ratchet:['point','spinit','glare'],saphhy:['hop','shake','look']};
const BIT={k:'',e:0,u:0,sq:0};
/* how far a hitter has moved their stance to keep the item off the pitcher's face (the view sets it), and where the item goes when they have */
const BAV={k:0,alt:[-.92,.26,-.3]};
/* the view sets this before it asks for the hitter's pose: which between-pitch bit, how far through it, and how much of it */
const BTW={k:'',u:0,e:1},BTWL={look:['noway','glare','stepout','breathe'],whiff:['inspect','stepout','breathe','glare'],foul:['skyward','knock','stepout','breathe'],ball:['nod','breathe','hike','knock','glare']},
 BTWN={stepout:'STEPS OUT',glare:'STARES IN',noway:'ASKS THE WALL',nod:'NODS',skyward:'LOOKS AT THE CEILING',knock:'KNOCKS THE SHOES',breathe:'BREATHES',hike:'HITCHES UP',inspect:'CHECKS THE BAT'};
function btwPick(c,how,n,hold){let L=BTWL[how]||BTWL.ball;if(CALMST[STN[c.id]]||hold==='wide'||hold==='none')L=L.filter(k=>k!=='knock'&&k!=='inspect'&&k!=='hike'&&(k!=='stepout'||!CALMST[STN[c.id]]));else if(hold==='one')L=L.filter(k=>k!=='hike');return L[(n*3+c.ix)%L.length]}
function batterPose(c,t,p,sq,aim,push,hold,quiet){const S=stanceOf(c);S.p(t,p);BIT.k='';BIT.e=0;BIT.sq=sq;
 if(BTW.k&&sq<.05&&BITS[BTW.k]){const b=BITS[BTW.k],u=clamp(BTW.u,0,1),e=Math.min(1,Math.sin(u*Math.PI)*2.4)*BTW.e;BIT.k=BTW.k;BIT.e=e;BIT.u=u;b.p(p,e,u);if(b.sqf)BIT.sq=b.sqf(u)*e}
 else if(!quiet&&sq<.05){const per=4.3,dur=1.35,tt=t+c.ix*1.37,cy=Math.floor(tt/per),u=(tt-cy*per)/dur;
  if(u<1&&cy%1===0){const my=MYBITS[c.id],L=CALMST[STN[c.id]]?BITL.calm:my&&(hold==='two'||hold==='one')?my.filter(x=>hold==='one'||x!=='twirl'):BITL[hold||'none'],k=L[(cy*5+c.ix*3)%L.length],e=Math.sin(u*Math.PI);BIT.k=k;BIT.e=e*e*(3-2*e);BIT.u=u;const b=BITS[k];b.p(p,BIT.e,u);if(b.sq)BIT.sq=b.sq*BIT.e}}
 const q=BIT.sq;if(q>.01){for(const k of PK)_bq[k]=0;POSE.bunt(t,_bq,aim,push);for(const k of PK)p[k]+=(_bq[k]-p[k])*q}return S}
/* ---- hands on the item ---- */
const _v1=new T3.Vector3(),_v2=new T3.Vector3(),_v3=new T3.Vector3(),_v4=new T3.Vector3(),_v5=new T3.Vector3(),_q1=new T3.Quaternion(),_q2=new T3.Quaternion(),_m4=new T3.Matrix4();
/* bend an arm so the hand lands on a point in the world */
function ikArm(ch,sd,T){const sh=ch.J['a'+sd],el=ch.J['e'+sd],par=sh.parent,a=SK.upper,b=SK.fore+.03;par.updateWorldMatrix(true,false);
 const tg=par.worldToLocal(_v1.copy(T)).sub(sh.position),d=clamp(tg.length(),Math.abs(a-b)+.03,a+b-.004),th=Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1));
 el.rotation.set(-th,0,0);const H=_v2.set(0,-a-b*Math.cos(th),b*Math.sin(th)).normalize(),dir=tg.normalize();_q1.setFromUnitVectors(H,dir);
 /* turn the elbow down and out */
 const E=_v3.set(0,-1,0).applyQuaternion(_q1),P=_v4.set(sd==='L'?.55:-.55,-1,-.35);E.addScaledVector(dir,-E.dot(dir)).normalize();P.addScaledVector(dir,-P.dot(dir)).normalize();
 let ang=Math.acos(clamp(E.dot(P),-1,1));if(_v5.crossVectors(E,P).dot(dir)<0)ang=-ang;sh.quaternion.copy(_q2.setFromAxisAngle(dir,ang).multiply(_q1))}
/* turn a fist so its fingers wrap the item: ax is which way the part it holds runs (x for a handle, z or y for an end) */
function gripTo(ch,sd,w,ax,twist,rad){const G=ch.J['g'+sd];if(!G)return;{const F0=ch.J['f'+sd];F0.rotation.x=0;F0.position.y=0}{const gs=G.scale.x,k=Math.min(1.7,Math.max(1,(rad||.02)/(.018*gs)));ch['gk'+sd]=k;ch.J['f'+sd].scale.set(1,k,k);ch.J['p'+sd].position.y=Math.max(0,((rad||.02)*.8-.006*gs)/gs)+.02*(k-1)}const hand=ch.J['h'+sd];hand.getWorldQuaternion(_q2);w.getWorldQuaternion(_q1);_q2.invert().multiply(_q1);
 const X=_v1.set(ax==='x'?1:0,ax==='y'?1:0,ax==='z'?1:0).applyQuaternion(_q2),Y=_v2.set(0,1,0);Y.addScaledVector(X,-Y.dot(X));if(Y.lengthSq()<.03){Y.set(0,0,1);Y.addScaledVector(X,-Y.dot(X))}Y.normalize();
 _m4.makeBasis(X,Y,_v3.crossVectors(X,Y));G.quaternion.setFromRotationMatrix(_m4);if(twist)G.rotateX(twist)}
/* loosen the fingers of one hand (0 shut, 1 open) */
function loosen(ch,sd,o){const F=ch.J['f'+sd];if(!F)return;F.position.y=-o*.014;{const k=(ch['gk'+sd]||1)*(1+o*.32);F.scale.set(1,k,k)}F.rotation.x=o*.45}
/* how each of them holds a two-handed one. Ours. up: choked up the handle, gap: hands further apart (or closer), cross: wrong hand on top. */
const GRIP={erin:{gap:.05,n:'HANDS APART, THE WAY YOU RAKE'},marcus:{up:.08,n:'CHOKED UP'},ranger:{gap:.17,n:'SPLIT, THE WAY YOU CHOP'},kael:{n:'BY BOTH HANDLES'},brick:{cross:1,n:'CROSS-HANDED'},cache:{up:.1,gap:-.03,n:'CHOKED UP, HANDS TOUCHING'},glenn:{n:'A LOOP IN EACH HAND'},hank:{up:.04,gap:.1,n:'LIKE HE IS STOPPING TRAFFIC'},
 oracle:{up:.3,gap:.12,n:'LIKE A STAFF'},will:{up:.02,n:'ARM OUT, LIKE A SELFIE'},bibi:{up:.05,n:'LIKE A SCEPTER'},derek:{n:'LOOSE'},nexx:{up:.12,n:'BY THE LEGS'},byron:{up:.06,gap:.06,n:'LIKE A BOOM OPERATOR'},vern:{n:'ONE HAND UNTIL HE HAS TO'},elder:{n:'LEANING ON IT'},bobbys:{up:.02,n:'BY THE HANDLE, POINT FIRST'},ratchet:{n:'BY THE HANDLE'},june:{n:'ONE HAND, PAN UP'}};
const gripName=c=>{const g=GRIP[c.id];if(g)return g.n;const k=WIDE.indexOf(c.wk)>=0?'wide':ONE.indexOf(c.wk)>=0?'one':'two';return c.wk==='claws'||c.wk==='fins'||!c.wk?'NO NEED':k==='wide'?'A HAND ON EACH END':k==='one'?'ONE HAND':'BOTH HANDS, AT THE KNOB'};
/* put the item in the right hand pointing along D (world), right hand at rx along it, left hand (if lx is a number) reaching to lx */
const _a1=new T3.Vector3(),_a2=new T3.Vector3(),_a3=new T3.Vector3(),_a4=new T3.Vector3(),_ac=new T3.Vector3(),_qw=new T3.Quaternion();
function holdItem(ch,w,D,rx,lx,roll,twist){const hand=ch.J.hR,h=w.userData.hold,two=lx!==null&&lx!==undefined,ly=h.ly!==undefined?h.ly:h.y;if(w.parent!==hand)hand.add(w);
 const X=_v1.copy(D).normalize(),up=Math.abs(X.y)>.86?_v2.set(Math.sin(ch.root.rotation.y),0,Math.cos(ch.root.rotation.y)):_v2.set(0,1,0),Z=_v3.crossVectors(X,up).normalize(),Y=_v4.crossVectors(Z,X);
 _m4.makeBasis(X,Y,Z);_qw.setFromRotationMatrix(_m4);if(roll)_qw.multiply(_q2.setFromAxisAngle(_v2.set(1,0,0),roll));
 const place=()=>{hand.getWorldQuaternion(_q2);w.quaternion.copy(_q2.invert().multiply(_qw));w.position.set(rx,h.y,h.rz||0).applyQuaternion(w.quaternion).negate();w.updateWorldMatrix(true,false)};place();
 /* Settle it. The pose puts the right hand somewhere; if that leaves the item inside the trunk or the head, or out of the other hand's reach, the right hand is moved (and the item with it) until it is not. */
 const ext=w.userData.ext,d=ch.dim,th=ext?Math.min(.07,ext[2]):0,out=C=>{/* a push only helps across the item, never along it */const Xi=_a4.set(1,0,0).applyQuaternion(_qw);C.addScaledVector(Xi,-C.dot(Xi));if(C.lengthSq()<1e-5){C.set(Math.sin(ch.root.rotation.y),0,Math.cos(ch.root.rotation.y));C.addScaledVector(Xi,-C.dot(Xi))}return C.normalize()};
 /* rails and legs: each hand takes the one on its own side */
 if(two&&h.rz&&h.lz===-h.rz){const miss=()=>{ikArm(ch,'L',w.localToWorld(_a1.set(lx,ly,h.lz)));w.localToWorld(_a1.set(lx,ly,h.lz));return _a1.distanceTo(ch.J.hL.getWorldPosition(_a2))},e1=miss();h.rz=-h.rz;h.lz=-h.lz;place();if(miss()>e1){h.rz=-h.rz;h.lz=-h.lz;place()}}
 /* a wide thing held in both hands sits centred across the chest, not hung off the right hand */
 if(two&&h.type==='wide'){const Xi=_a4.set(1,0,0).applyQuaternion(_qw),rt=_a3.set(Math.cos(ch.root.rotation.y),0,-Math.sin(ch.root.rotation.y)),lat=Math.abs(Xi.dot(rt));
  if(lat>.5){w.localToWorld(_a1.set((rx+lx)/2,(h.y+ly)/2,((h.rz||0)+(h.lz||0))/2));ch.J.spine.localToWorld(_a2.set(0,d?d.TL*.5:.2,0));const off=_a1.sub(_a2).dot(Xi);hand.getWorldPosition(_a1).addScaledVector(Xi,-off*lat);ikArm(ch,'R',_a1);place()}}
 for(let it=0;it<5&&ext&&d;it++){const C=_ac.set(0,0,0);let deep=0;const hc=ch.J.head.getWorldPosition(_a3),hr=.128*ch.J.head.scale.x*ch.s+.03;
  for(let i=0;i<=8;i++){const x=ext[0]+(ext[1]-ext[0])*i/8;const P=w.localToWorld(_a1.set(x,0,0)),q=ch.J.spine.worldToLocal(_a2.copy(P)),k=Math.sqrt((q.x/d.rx)*(q.x/d.rx)+((q.y-d.TL*.5)/(d.TL*.62))*((q.y-d.TL*.5)/(d.TL*.62))+(q.z/d.rz)*(q.z/d.rz))-th*.6/d.rx;
   if(k<1){const dep=(1-k)*d.rx*ch.s+.015;if(dep>deep){deep=dep;ch.J.spine.localToWorld(_a2.set(0,q.y,0));C.copy(P).sub(_a2);C.y=0;out(C).multiplyScalar(dep)}}
   const hd=hc.distanceTo(P)-th*.5;if(hd<hr&&hr-hd>deep){deep=hr-hd;C.copy(P).sub(hc);out(C).multiplyScalar(deep+.01)}}
  if(two){ikArm(ch,'L',w.localToWorld(_a1.set(lx,ly,h.lz||0)));w.localToWorld(_a1.set(lx,ly,h.lz||0));ch.J.hL.getWorldPosition(_a2);const e=_a1.distanceTo(_a2);if(e>.012)C.addScaledVector(_a2.sub(_a1),.65)}
  if(C.lengthSq()<3e-5)break;hand.getWorldPosition(_a1).add(C);ikArm(ch,'R',_a1);place()}
 if(two){ikArm(ch,'L',w.localToWorld(_a1.set(lx,ly,h.lz||0)));
  if(h.type==='two'&&!h.fixed&&ext){w.localToWorld(_a1.set(lx,ly,0));if(_a1.distanceTo(ch.J.hL.getWorldPosition(_a2))>.012){const x=w.worldToLocal(_a2).x,nx=lx<rx?Math.max(ext[0]+.03,Math.min(rx-.085,x)):Math.min(ext[1]-.03,Math.max(rx+.085,x));ikArm(ch,'L',w.localToWorld(_a1.set(nx,ly,0)))}}}
 gripTo(ch,'R',w,h.ax||'x',twist||0,h.rad);if(two)gripTo(ch,'L',w,h.ax||'x',-(twist||0),h.rad)}
/* ---- IN THE FIELD, EACH THEIR OWN WAY (ours, twenty-seventh pass) ----
   Everybody threw the same overhand throw and waited in the same crouch. Eight throws and six ways of waiting, dealt out by who they are.
   A throw is (t, p, e): e runs 0 to 1 from the wind to the let-go. */
const THROWS={
 over(t,p,e){POSE.throwing(t,p,e)},
 side(t,p,e){p.sp=.12;p.st=-.7+e*1.4;p.bx=-.12+e*.2;p.aR=-1.25;p.zR=-1.5+e*1.7;p.eR=-1.3*(1-e);p.aL=-.7;p.eL=-1.2;p.lL=-.45;p.kL=.45;p.lR=.25;p.kR=.3;p.by=-.08},
 sub(t,p,e){p.sp=.75-e*.25;p.st=-.3+e*.6;p.aR=.9-e*2.0;p.eR=-.25;p.zR=-.15;p.aL=-.5;p.eL=-1.0;p.lL=-.7;p.kL=.9;p.lR=.2;p.kR=.5;p.by=-.2+e*.06},
 put(t,p,e){p.sp=-.12+e*.38;p.st=-.45+e*.9;p.aR=-1.75;p.eR=-2.3*(1-e);p.zR=-.25;p.aL=-.9+e*.5;p.eL=-.6;p.zL=.4;p.lL=-.3;p.kL=.5;p.lR=.2;p.kR=.4;p.by=-.1+e*.07},
 lob(t,p,e){p.sp=.35-e*.35;p.aL=p.aR=.35-e*1.7;p.eL=p.eR=-.2;p.zL=-.1;p.zR=.1;p.lL=p.lR=-.35+e*.25;p.kL=p.kR=.7-e*.5;p.by=-.12+e*.14;p.hd=.2*e},
 robo(t,p,e){const q=e<.5?0:1;p.aR=-1.57;p.eR=-1.57*(1-q);p.zR=0;p.aL=0;p.eL=0;p.sp=0;p.st=0;p.by=0},
 flick(t,p,e){p.sp=.06;p.st=-.15+e*.3;p.aR=-1.35;p.eR=-1.7+e*1.55;p.zR=-.12;p.aL=.15;p.eL=-.3;p.zL=.15;p.hd=.1},
 sling(t,p,e){p.sp=-.35+e*1.0;p.st=-.8+e*1.6;p.aR=-3.4+e*4.4;p.eR=-.4*(1-e);p.zR=-.2;p.aL=-1.2+e*.9;p.eL=-.8;p.lL=-.9*(1-e);p.kL=.9*(1-e);p.lR=.3;p.kR=.3;p.by=-.05-e*.05}};
const THROWK={marcus:'side',brick:'side',nexx:'side',volt:'side',corbin:'side',desmond:'side',gvir:'side',glenn:'side',louie:'sub',beef:'sub',derek:'sub',gary:'sub',thorn:'put',merv:'put',byron:'put',kyron:'put',bibi:'put',
 ruby:'lob',saphhy:'lob',elder:'lob',pappy:'lob',oracle:'lob',mort:'lob',bottie:'robo',cache:'robo',edric:'flick',algo:'flick',feed:'flick',mama:'flick',trish:'sling',kael:'sling',gasguy:'sling'};
const THROWN={over:'OVER THE TOP',side:'SIDEARM',sub:'FROM DOWN UNDER',put:'PUTS IT LIKE A SHOT',lob:'BOTH HANDS, UNDERHAND',robo:'ONE HINGE AT A TIME',flick:'A FLICK OF THE WRIST',sling:'THE WHOLE BODY GOES WITH IT'};
const throwOf=c=>THROWS[THROWK[c.id]||'over'];
/* how they wait for it */
const READYS={
 set(t,p){POSE.ready(t,p)},
 knees(t,p){p.by=-.1;p.lL=p.lR=-.5;p.kL=p.kR=.85;p.sp=.72;p.hd=.6;p.aL=p.aR=-.42;p.eL=p.eR=-.25;p.zL=.12;p.zR=-.12;p.oL=.2;p.oR=-.2},
 tall(t,p){p.by=-.01;p.sp=-.04;p.aL=-.3;p.aR=-.24;p.eL=p.eR=-1.2;p.zL=-.8;p.zR=.8;p.hd=.05;p.oL=.08;p.oR=-.08;p.bx=Math.sin(t*.7)*.03},
 bounce(t,p){const b=Math.abs(Math.sin(t*6));POSE.ready(t,p);p.by=-.08+b*.05;p.kL=p.kR=.8-b*.25;p.aL=-.7+b*.1;p.aR=-.7-b*.1},
 low(t,p){p.by=-.26;p.lL=p.lR=-1.0;p.kL=p.kR=1.5;p.sp=.8;p.hd=.7;p.aL=p.aR=-.35;p.eL=p.eR=-.3;p.zL=.25;p.zR=-.25;p.oL=.3;p.oR=-.3},
 still(t,p){p.aL=p.aR=-.2;p.eL=p.eR=-1.2;p.zL=.1;p.zR=-.1}};
const READYK={marcus:'knees',brick:'knees',derek:'knees',gary:'knees',vern:'knees',hank:'knees',pappy:'knees',elder:'knees',merv:'knees',thorn:'knees',byron:'tall',kyron:'tall',oracle:'tall',mort:'tall',gasguy:'tall',bibi:'tall',gvir:'tall',edric:'tall',
 ruby:'bounce',saphhy:'bounce',louie:'bounce',beef:'bounce',nexx:'bounce',volt:'bounce',corbin:'bounce',trish:'bounce',desmond:'bounce',todd:'bounce',erin:'low',june:'low',kael:'low',ranger:'low',bottie:'still',cache:'still',algo:'still',feed:'still'};
const readyOf=c=>READYS[READYK[c.id]||'set'];
/* THE TROT (ours, twenty-first pass). A home run used to end with everyone standing at the plate. Now whoever hit it goes round the bases, and each of the 42 does it their own way.
   Laid over their own run: this is the arms, the head and the body. */
const TROT={
 will(t,p){p.aR=-2.2;p.eR=-.4;p.zR=-.3;p.hy=-.4;p.hd=.3;p.aL=-1.5;p.eL=-.2;p.zL=.9},
 erin(t,p){const s=_S(t*6);p.aL=-1.2+s*.6;p.zL=.9;p.aR=-1.2-s*.6;p.zR=-.9;p.eL=p.eR=-.2;p.by+=_A(s)*.05},
 marcus(t,p){p.aL=-1.3;p.eL=-1.6;p.zL=-.2;p.aR=-1.4;p.eR=-1.5+_S(t*14)*.3;p.zR=.2;p.hd=-.3},
 louie(t,p){p.hd=.5;p.hy=_S(t*8)*.5;p.by+=_A(_S(t*12))*.06},
 bottie(t,p){const s=Math.round(_S(t*6));p.aL=-1.57;p.eL=s>0?-1.57:0;p.aR=-1.57;p.eR=s>0?0:-1.57;p.zL=0;p.zR=0;p.hy=s*.6},
 bibi(t,p){p.aL=-2.8;p.aR=-2.8;p.zL=.5;p.zR=-.5;p.eL=p.eR=-.2+_S(t*5)*.15;p.hd=.4;p.sp=-.12},
 mama(t,p){p.aR=-1.6;p.eR=-1.2+_S(t*10)*.4;p.zR=-.2;p.aL=.2;p.zL=.7;p.eL=-1.6;p.hy=-.5},
 corbin(t,p){const s=_S(t*4);p.aL=-1.5;p.eL=-1.9+_M(0,s)*1.4;p.zL=.6;p.aR=-1.5;p.eR=-1.9+_M(0,-s)*1.4;p.zR=-.6;p.hy=s*.5},
 derek(t,p){p.aL=.25;p.aR=.25;p.eL=p.eR=-.6;p.zL=.15;p.zR=-.15;p.hd=-.1;p.sp=.05},
 gasguy(t,p){p.aL=-1.57;p.aR=-1.57;p.zL=1.4;p.zR=-1.4;p.eL=p.eR=0;p.bx=_S(t*3)*.15},
 nexx(t,p){p.aL=-2.3;p.eL=-.4;p.zL=.2;p.hy=.3;p.hd=.4;p.aR=-2.6;p.zR=-.5;p.eR=-.2},
 ranger(t,p){p.aR=-2.1;p.eR=-2.1;p.zR=-.6;p.sp=-.08;p.hd=.1;p.aL=.1;p.zL=.1},
 thorn(t,p){p.aL=-1.4;p.aR=-1.4;p.zL=1.1;p.zR=-1.1;p.eL=p.eR=-1.9;p.sp=.1;p.by-=.04},
 gvir(t,p){p.aR=-.9;p.eR=-.1;p.zR=-.2;p.hd=-.3;p.aL=-.9;p.eL=-.1;p.zL=.2;p.sp=.12},
 elder(t,p){p.aL=-2.4;p.eL=-.3+_S(t*4)*.2;p.zL=.4;p.hd=.3},
 oracle(t,p){p.aL=-1.57;p.aR=-1.57;p.zL=1.2;p.zR=-1.2;p.eL=p.eR=-.2;p.hd=.5;p.by+=.04+_S(t*2)*.03},
 kael(t,p){p.sp=.5;p.hd=.4;p.aL=.6;p.aR=.6;p.eL=p.eR=-.3},
 bobbys(t,p){const s=_S(t*10),a=_M(0,s),b=_M(0,-s);p.aL=-1.3-a*.6;p.eL=-1.8+a*1.5;p.aR=-1.3-b*.6;p.eR=-1.8+b*1.5;p.zL=.2;p.zR=-.2},
 byron(t,p){p.aL=-1.0;p.aR=-1.0;p.eL=p.eR=-1.9;p.zL=-.5;p.zR=.5;p.hd=-.35;p.sp=-.1},
 ruby(t,p){const s=_S(t*14);p.aL=-2.6+s*.4;p.aR=-2.6-s*.4;p.zL=.6;p.zR=-.6;p.hd=.4},
 algo(t,p){p.hy=(t*3)%6.28-3.14;p.aL=-1.2;p.aR=-1.2;p.zL=.8;p.zR=-.8},
 zeke(t,p){const s=_S(t*18);p.aL=-1.2;p.aR=-1.2;p.eL=-1.3+s*.2;p.eR=-1.3-s*.2;p.zL=-.1;p.zR=.1;p.hd=-.4},
 june(t,p){p.aL=-1.57;p.aR=-1.57;p.zL=1.2;p.zR=-1.2;p.eL=p.eR=-2.1+_S(t*5)*.15;p.sp=-.08},
 brick(t,p){const s=_M(0,_S(t*9));p.aR=-1.3-s*.9;p.eR=-1.6+s*.9;p.zR=-.15;p.aL=-.6;p.eL=-1.4;p.hd=.2},
 gary(t,p){p.aL=-.4;p.aR=-.4;p.zL=.5;p.zR=-.5;p.eL=p.eR=-1.9;p.hd=.1;p.by+=_M(0,_S(t*3))*.02},
 beef(t,p){p.bx=_S(t*12)*.14;p.st=_S(t*12)*.25;p.hd=.4},
 cache(t,p){const s=_S(t*5);p.aL=-1.57+s*.6;p.eL=-.6-s*.5;p.zL=1.0;p.aR=-1.57-s*.6;p.eR=-.6+s*.5;p.zR=-1.0;p.hy=s*.4},
 glenn(t,p){const s=_S(t*5);p.aL=-2.4;p.eL=-.3+s*.3;p.zL=.6;p.aR=-2.4;p.eR=-.3-s*.3;p.zR=-.6;p.hy=s*.4},
 trish(t,p){p.aL=-2.9;p.aR=-2.9;p.zL=.3;p.zR=-.3;p.eL=p.eR=-.5+_S(t*12)*.2;p.hd=.5},
 vern(t,p){const s=_M(0,_S(t*2.5));p.aL=-1.1;p.aR=-1.1;p.eL=p.eR=-1.3;p.zL=-.3-s*.15;p.zR=.3+s*.15;p.hd=-.1;p.sp=.1},
 desmond(t,p){p.aR=-.7;p.eR=-1.5;p.zR=.3+_S(t*6)*.15;p.aL=-2.2;p.eL=-.5;p.zL=.4;p.hd=.3},
 volt(t,p){p.aL=-2.3;p.eL=-.4;p.zL=.2;p.hy=.3;p.hd=.4;p.aR=-1.2;p.eR=-2.0;p.zR=-.6;p.bx=_S(t*6)*.06},
 hank(t,p){const s=_S(t*4);p.aL=-1.57;p.zL=1.3;p.eL=0;p.aR=-1.4;p.eR=-.4+s*.5;p.zR=-.3},
 merv(t,p){p.aL=-2.9;p.aR=-2.9;p.zL=.6;p.zR=-.6;p.eL=p.eR=-.1;p.hd=.6;p.sp=-.15},
 todd(t,p){p.aR=-1.57;p.eR=0;p.zR=-.1;p.aL=.1;p.zL=.1;p.sp=-.05;p.hy=_S(t*2)*.7},
 pappy(t,p){p.aR=-2.2;p.eR=-1.2+_S(t*9)*.3;p.zR=-.3;p.hd=.3},
 mort(t,p){p.aL=-1.3;p.eL=-1.9;p.zL=-.2;p.hd=-.5;p.aR=-1.5;p.eR=-1.7+_S(t*8)*.15;p.zR=.3},
 edric(t,p){const s=_M(0,_S(t*6));p.aR=-1.4+s*.5;p.eR=-.6-s*.6;p.zR=-.1;p.aL=-1.2;p.eL=-1.4;p.zL=-.2;p.hd=-.3},
 ratchet(t,p){const s=_S(t*9);p.aR=-1.3;p.eR=-1.2+s*.5;p.zR=-.2+s*.2;p.aL=-1.3;p.eL=-1.2;p.zL=.1},
 kyron(t,p){p.hy=-.7;p.aL=-1.6;p.eL=-1.0+_S(t*8)*.3;p.zL=.4;p.aR=-1.5;p.eR=-.2;p.zR=-.9},
 saphhy(t,p){const s=_S(t*10);p.aL=-2.8;p.aR=-2.8;p.zL=.5+s*.2;p.zR=-.5+s*.2;p.by+=_A(s)*.06},
 feed(t,p){p.aR=-1.5;p.eR=-.6;p.zR=-.2+((t*3)%1)*.6;p.hy=_S(t*12)*.2}};
const TROTN={will:'FILMS IT AND POINTS AT THE CAMERA',erin:'SKIPS, SOWING BOTH SIDES OF THE LINE',marcus:'COUNTS THE MONEY',louie:'ZOOMIES',bottie:'RIGHT ANGLES ONLY',bibi:'BOTH ARMS TO THE CROWD',mama:'WAGS THE FINGER ALL THE WAY ROUND',corbin:'A KISS FOR EACH SIDE',derek:'HANDS IN THE POCKETS',gasguy:'DOES THE AEROPLANE',
 nexx:'FILMS IT, OTHER ARM UP',ranger:'SALUTES',thorn:'FLEXES. THE FLOOR SHAKES.',gvir:'POINTS AT THE FLOOR',elder:'ONE HAND UP TO THE LIGHT',oracle:'ARMS WIDE, A LITTLE OFF THE GROUND',kael:'HEAD DOWN, STILL CHARGING',bobbys:'SHADOW BOXES',byron:'ARMS FOLDED, LOOKING DOWN ON IT',ruby:'BOTH ARMS FLAPPING',
 algo:'ITS HEAD GOES ALL THE WAY ROUND',zeke:'TYPES IT UP ON THE WAY',june:'DOUBLE BICEPS',brick:'FIST PUMPS. ALL GAS.',gary:'SHRUGS THE WHOLE WAY',beef:'WIGGLES',cache:'DOES THE WAVE BY HIMSELF',glenn:'WAVES TO BOTH SIDES OF THE AISLE',trish:'BOTH FISTS UP, SHAKING',vern:'A SLOW CLAP FOR HIMSELF',
 desmond:'RUBS THE BELLY',volt:'FILMS IT, PEACE SIGN',hank:'DIRECTS HIS OWN TRAFFIC',merv:'ARMS TO THE SUN',todd:'MARCHES IT, LOOKING BOTH WAYS',pappy:'SHAKES A FIST AT THE CEILING',mort:'TAPS THE WATCH. ON TIME.',edric:'STAMPS IT APPROVED',ratchet:'RATCHETS THE AIR',kyron:'TELLS THE CHAT',saphhy:'SKIPS, ARMS UP',feed:'SCROLLS PAST'};
/* How some of them come to the plate (ours; what they say on the way is their own). Laid over their walk and their carry: the bat hand is busy, so it is the other arm, the head and the body. */
const WALKF={
 will(t,p){p.aL=-2.2;p.eL=-.5;p.zL=.4;p.hy=.5;p.hd=.3},erin(t,p){p.aL=-1.0;p.eL=-.3+Math.sin(t*7)*.25;p.zL=.9;p.hy=-.5},marcus(t,p){p.hd=.7;p.hy=Math.sin(t*1.5)*.6},
 louie(t,p){p.by+=Math.abs(Math.sin(t*10))*.06;p.hd=.3},bottie(t,p){p.hy=Math.round(Math.sin(t*4))*.7;p.aL=-1.57;p.eL=-1.57;p.zL=0},
 bibi(t,p){p.aL=-2.4;p.eL=-.5+Math.sin(t*6)*.3;p.zL=.5;p.hd=.3;p.sp=-.1},mama(t,p){p.hy=-.7;p.aL=-.9;p.eL=-1.0+Math.sin(t*9)*.3;p.zL=.6},
 corbin(t,p){p.aL=-1.6+Math.sin(t*3)*.4;p.eL=-.9;p.zL=.9;p.hy=-.5},thorn(t,p){p.by-=.05;p.sp=.16;p.aL=-.2;p.zL=.8;p.eL=-.9},merv(t,p){p.by-=.05;p.sp=.12;p.aL=-2.7;p.zL=.5;p.eL=-.2;p.hd=.5},
 gvir(t,p){p.hy=Math.sin(t*3)*.85;p.sp=.1},oracle(t,p){p.aL=-1.2;p.eL=-.3;p.zL=.5;p.hd=.2},mort(t,p){p.aL=-1.3;p.eL=-1.9;p.zL=-.2;p.hd=-.5;p.hy=.2},zeke(t,p){p.hd=-.55;p.sp=.2},
 glenn(t,p){const s=Math.sin(t*5);p.aL=-2.3;p.eL=-.3+s*.3;p.zL=.6;p.hy=-.5+s*.2},nexx(t,p){p.aL=-2.3;p.eL=-.4;p.zL=.2;p.hy=.3;p.hd=.4},volt(t,p){p.aL=-2.3;p.eL=-.4;p.zL=.2;p.hy=.3;p.hd=.4;p.bx=Math.sin(t*6)*.05},
 ruby(t,p){p.aL=-2.6+Math.sin(t*14)*.4;p.zL=.6;p.hd=.3},gary(t,p){p.hd=-.2;p.sp=.14},june(t,p){p.aL=-1.4;p.eL=-2.2;p.zL=.5;p.hy=-.6},kyron(t,p){p.hy=-.7;p.aL=-1.6;p.eL=-.6+Math.sin(t*8)*.2;p.zL=.6},
 hank(t,p){p.aL=-1.57;p.eL=0;p.zL=1.3},beef(t,p){p.hy=Math.sin(t*9)*.5},byron(t,p){p.aL=-2.6;p.eL=-.2;p.zL=.3;p.hd=.4},derek(t,p){p.hy=-.85;p.hd=-.1},algo(t,p){p.hy=Math.sin(t*.9)*1.2},feed(t,p){p.hy=Math.sin(t*12)*.25;p.bx=Math.sin(t*20)*.02},
 /* the other fifteen (ours, thirty-seventh pass), off their tags */
 gasguy(t,p){p.aL=-1.35;p.eL=-1.95+Math.sin(t*13)*.22;p.zL=.35;p.hd=-.15;p.hy=-.3},ranger(t,p){p.aL=-2.25;p.eL=-2.05;p.zL=-.15;p.hy=Math.sin(t*1.2)*.75;p.hd=.12},
 elder(t,p){p.sp+=.14;p.aL=-1.05;p.eL=-.7;p.zL=.35;p.hd=.45;p.by-=.02},kael(t,p){p.aL=-2.45;p.eL=-2.15;p.zL=.12+Math.sin(t*9)*.12;p.hd=.08},
 bobbys(t,p){p.aL=-2.5;p.eL=-2.3;p.zL=.55;p.hy=.25+Math.sin(t*4)*.1;p.hd=Math.abs(Math.sin(t*4))*.15},brick(t,p){p.aL=-1.5;p.eL=-.15;p.zL=.55+Math.sin(t*4)*.35;p.hy=-.45;p.sp-=.08},
 cache(t,p){const b=Math.abs(Math.sin(t*6));p.hd=.15+b*.3;p.aL=-1.5;p.eL=-1.2+Math.sin(t*6)*.35;p.zL=.35;p.by+=b*.015},trish(t,p){p.aL=-1.6+Math.max(0,Math.sin(t*6))*.3;p.eL=-.1;p.zL=.45;p.hy=-.55;p.hd=-.1},
 vern(t,p){const k=(t*.45)%1<.3;p.aL=k?-2.25:.1;p.eL=k?-2.35:-.3;p.zL=k?.25:.15;p.hd=k?.25:-.1},desmond(t,p){p.aL=-2.95;p.eL=-.1;p.zL=.15+Math.sin(t*5)*.06;p.hy=-.3},
 todd(t,p){p.hy=Math.sin(t*2.2)*1.0;p.aL=-.55;p.eL=-1.4;p.zL=.3;p.sp-=.04},pappy(t,p){p.aL=.55;p.eL=-1.8;p.zL=.55;p.sp+=.2;p.hd=.3;p.bx=Math.sin(t*3.5)*.04},
 edric(t,p){const k=Math.max(0,Math.sin(t*8));p.aL=-1.2-k*.45;p.eL=-1.6+k*.3;p.zL=-.1;p.hd=-.2},ratchet(t,p){p.aL=-1.4;p.eL=-1.75;p.zL=-.3;p.hd=-.38;p.hy=.15+Math.sin(t*2)*.08},
 saphhy(t,p){if(Math.sin(t*1.3)>0){p.aL=-2.6;p.eL=-.3+Math.sin(t*10)*.4;p.zL=.5;p.hd=.3}else{p.aL=.35;p.zL=.35;p.eL=-.3;p.hd=-.3;p.by+=Math.abs(Math.sin(t*14))*.03}}};
const WALKFN={will:'FILMS HIS OWN WALK-UP',erin:'WAVES TO THE SPROUTS',marcus:'CHECKS THE PIPES ON THE WAY',louie:'PRANCES',bottie:'SCANS LEFT. SCANS RIGHT.',bibi:'THE ROYAL WAVE',mama:'STILL TELLING SOMEBODY OFF',corbin:'BLOWS KISSES',thorn:'THE FLOOR KNOWS HE IS COMING',merv:'ONE ARM TO THE SUN',
 gvir:'CHECKS BOTH SHOULDERS',oracle:'FEELS FOR THE TIME',mort:'CHECKS THE WATCH. ON TIME.',zeke:'HEAD DOWN IN THE BUILD',glenn:'WORKS THE ROOM',nexx:'FILMS IT',volt:'FILMS IT, GOOD SIDE OUT',ruby:'RUNS',gary:'COULD NOT BE LESS BOTHERED',june:'FLEXES AT THE BENCH',kyron:'TALKS TO THE CHAT',hank:'ROAD CLOSED',beef:'SHAKES THE SOCK',byron:'ARM UP. ALREADY WON.',derek:'LOOKS BACK AT THE BENCH',algo:'WATCHES YOU WATCH',feed:'BUFFERS',
 gasguy:'SHAKES A FIST AT NOBODY',ranger:'WATCHES THE ROAD',elder:'SLOWLY. TOWARD THE LIGHT.',kael:'WIPES THE SOOT OFF',bobbys:'ONE HAND ON THE CANS',brick:'FINGER GUNS, BRO',cache:'NODS TO THE BEAT',
 trish:'POINTS. YOU KNOW WHO.',vern:'ONE LAST DRAG',desmond:'HAND UP. ONE QUESTION.',todd:'NOT SURE ABOUT ANY OF IT',pappy:'HAND ON THE BAD HIP',edric:'STAMPS THE AIR. REGRETS IT.',ratchet:'READS A STATEMENT. YOURS.',saphhy:'TWO MOODS ON THE WAY'};
const WALKFX={thorn:'stomp',merv:'stomp',bibi:'gold',glenn:'gold',oracle:'time',mort:'time',algo:'glitch',feed:'glitch',corbin:'petal',erin:'petal',louie:'dust',beef:'dust',bottie:'spark',volt:'spark',nexx:'spark',/* ours, thirty-seventh pass */cache:'spark',kael:'dust'};
/* how each of them carries theirs to the plate. Ours. a: the carrying arm, d: where the item points (their own frame: +z is the way they face), two: both hands */
const CARRYS={
 point:{a(p){p.aR=-.75;p.eR=-.7;p.zR=-.1},d:()=>[0,.3,.95]},
 shoulder:{a(p){p.aR=-.55;p.eR=-2.25;p.zR=-.2},d:t=>[-.12,.55+Math.sin(t*8)*.03,-.82]},
 drag:{a(p){p.aR=.4;p.eR=-.12;p.zR=-.12},d:()=>[0,-.5,-.86]},
 under:{a(p){p.aR=-.15;p.eR=-1.5;p.zR=.12},d:()=>[0,.04,1]},
 upright:{a(p){p.aR=-1.15;p.eR=-1.2;p.zR=-.15},d:t=>[Math.sin(t*8)*.05,1,.1]},
 high:{a(p){p.aR=-2.7;p.eR=-.35;p.zR=-.2},d:t=>[Math.sin(t*8)*.1,.25,.95]},
 tray:{two:1,a(p){p.aR=-.7;p.eR=-.6},d:()=>[-1,0,0]},
 over:{two:1,a(p){p.aR=-2.5;p.eR=-.9;p.zR=-.15},d:()=>[-1,.1,0]},
 hug:{two:1,a(p){p.aR=-.45;p.eR=-1.75;p.zR=-.05;p.hd=.12},d:t=>[-1,.22+Math.sin(t*8)*.02,0]},
 side:{a(p){p.aR=.05;p.eR=-.25;p.zR=-.12},d:t=>[0,Math.sin(t*8)*.06,1]},
 cane:{a(p){p.aR=-.62;p.eR=-.55;p.zR=-.1},d:()=>[.05,-1,.12]},
 dangle:{a(p){p.aR=-1.4;p.eR=-.4;p.zR=-.1},d:t=>[Math.sin(t*4)*.4,-1,.1]},
 twirl:{a(p){p.aR=-1.3;p.eR=-1.0;p.zR=-.2},d:t=>[Math.cos(t*10)*.9,.35,Math.sin(t*10)*.9]}};
const CARRY={will:'high',erin:'upright',marcus:'shoulder',louie:'shoulder',bottie:'upright',bibi:'upright',mama:'side',corbin:'point',derek:'drag',gasguy:'side',nexx:'high',ranger:'shoulder',gvir:'twirl',elder:'cane',oracle:'upright',kael:'shoulder',bobbys:'twirl',byron:'high',ruby:'high',algo:'high',
 zeke:'hug',june:'shoulder',brick:'shoulder',gary:'tray',beef:'drag',cache:'upright',glenn:'upright',trish:'over',vern:'drag',desmond:'upright',volt:'high',hank:'shoulder',todd:'point',pappy:'tray',mort:'dangle',edric:'under',ratchet:'twirl',kyron:'over',saphhy:'high',feed:'upright'};
const CARRYN={point:'OUT IN FRONT',shoulder:'ON THE SHOULDER',drag:'DRAGS IT',under:'UNDER THE ARM',upright:'STRAIGHT UP',high:'OVER THE HEAD',tray:'IN BOTH HANDS',over:'OVER THE HEAD, BOTH HANDS',hug:'HUGGED TO THE CHEST',side:'AT THE SIDE',cane:'WALKS ON IT',dangle:'DANGLES IT',twirl:'TWIRLS IT'};
const carryOf=c=>CARRYS[CARRY[c.id]]||CARRYS.point;
/* a tell of their own in the windup, on top of whichever form they throw with. Ours. m is how far it is wound. */
const WTELL={
 will(t,p,m){p.hy+=Math.sin(t*3)*.3*m},erin(t,p,m){p.by+=Math.sin(t*4)*.02*m;p.hd+=.15*m},marcus(t,p,m){p.bx+=Math.sin(t*10)*.05*m},louie(t,p,m){p.hd+=Math.sin(t*16)*.12*m},bottie(t,p,m){p.hy=Math.round(Math.sin(t*5))*.6*m},
 bibi(t,p,m){p.hd+=.35*m},mama(t,p,m){p.hd-=.3*m*Math.max(0,Math.sin(t*1.5))},corbin(t,p,m){p.hy+=.5*m;p.bx+=.06*m},derek(t,p,m){p.hd+=Math.sin(t*2.5)*.12*m},gasguy(t,p,m){p.hy+=Math.sin(t*9)*.18*m},nexx(t,p,m){p.hy-=.4*m;p.hd+=.2*m},
 ranger(t,p,m){p.hy+=Math.sin(t*1.2)*.5*m},thorn(t,p,m){p.by-=.05*m;p.sp+=.1*m},gvir(t,p,m){p.st+=Math.sin(t*12)*.05*m;p.hd-=.15*m},elder(t,p,m){p.bx+=Math.sin(t*20)*.012*m},oracle(t,p,m){p.hy+=.4*m;p.hd+=Math.sin(t*.8)*.2*m},
 kael(t,p,m){p.by-=.04*m;p.st-=.15*m},bobbys(t,p,m){p.hy-=.35*m;p.hd+=.1*m},byron(t,p,m){p.hd-=.3*m},ruby(t,p,m){p.by+=Math.abs(Math.sin(t*10))*.04*m},algo(t,p,m){p.hy+=Math.sin(t*2)*.8*m},
 zeke(t,p,m){p.hy+=Math.sin(t*14)*.1*m;p.hd-=.2*m},june(t,p,m){p.st+=.2*m;p.hd+=.1*m},brick(t,p,m){p.bx+=Math.sin(t*5)*.09*m},gary(){},beef(t,p,m){p.bx+=Math.sin(t*14)*.07*m},
 cache(t,p,m){p.by+=Math.abs(Math.sin(t*8))*.03*m;p.hy=Math.round(Math.sin(t*4))*.4*m},glenn(t,p,m){p.hy+=Math.sin(t*2)*.6*m;p.hd+=.2*m},trish(t,p,m){p.st+=Math.sin(t*18)*.03*m;p.hd+=.1*m},vern(t,p,m){p.sp+=.1*m;p.hd-=.1*m},
 desmond(t,p,m){p.hy+=Math.sin(t*3)*.3*m},volt(t,p,m){p.hy-=.45*m;p.hd+=.25*m},hank(t,p,m){p.hd-=.1*m;p.st-=.1*m},merv(t,p,m){p.by+=Math.sin(t*1.5)*.02*m},todd(t,p,m){p.hy+=Math.sin(t*6)*.35*m},
 pappy(t,p,m){p.bx+=Math.sin(t*22)*.012*m;p.hd+=.2*m},mort(t,p,m){p.hd+=Math.sin(t*2)*.1*m-.05*m},edric(t,p,m){p.hd-=.2*m;p.hy+=.15*m},ratchet(t,p,m){p.hy+=.35*m;p.hd+=.1*m},kyron(t,p,m){p.hd+=.35*m;p.hy+=Math.sin(t)*.3*m},
 saphhy(t,p,m){p.hd+=.2*m;p.bx+=Math.sin(t*.8)*.1*m},feed(t,p,m){p.by+=Math.sin(t*9)*.02*m;p.hy+=Math.sin(t*7)*.2*m}};
const WTELLN={will:'LOOKS BOTH WAYS FOR BUGS',erin:'CHIN UP, SWAYING',marcus:'SHIMMIES',louie:'WAGS HIS HEAD',bottie:'HEAD SNAPS LEFT AND RIGHT',bibi:'CHIN ALL THE WAY UP',mama:'NODS OFF HALFWAY',corbin:'LOOKS BACK OVER THE SHOULDER',derek:'ONE SLOW NOD',gasguy:'SHAKES HIS HEAD NO',nexx:'FINDS THE CAMERA',
 ranger:'SCANS THE ROAD',thorn:'HUNKERS',gvir:'GLOWERS',elder:'TREMBLES',oracle:'LOOKS AWAY, BORED',kael:'COILS LOWER',bobbys:'SIDE-EYE',byron:'LOOKS DOWN AT YOU',ruby:'BOUNCES',algo:'THE EYE SWEEPS',zeke:'TWITCHES',june:'SQUARES UP',brick:'SWAYS',gary:'NOTHING',beef:'WIGGLES',
 cache:'BOPS TO IT',glenn:'PLAYS TO THE ROOM',trish:'JITTERS',vern:'SLOUCHES',desmond:'EYES YOUR FOOD',volt:'POSES',hank:'SQUINTS',merv:'HEAVES',todd:'LOOKS BOTH WAYS, UNSURE',pappy:'SHAKES, CHIN UP',mort:'NODS, HE KNEW',edric:'PEERS OVER THE GLASSES',ratchet:'SIDE-EYE',kyron:'TALKS TO THE CHAT',saphhy:'TILTS HER HEAD',feed:'JITTERS'};
/* the windup for one of them: the form, then the tell */
function windupOf(c,t,p,m){POSE.windup(t,p,m,windStyle(c));const f=WTELL[c.id];if(f)f(t,p,m)}
/* the hitter's grip for this moment. Call after the pose is on and the body is placed. carry: walking up with it. */
function batterGrip(ch,w,S,t,sq0,aim,carry,tap){if(!w)return;const sq=carry?0:Math.max(sq0,BIT.sq||0),bit=!carry&&BIT.e>0?BITS[BIT.k]:null;const h=w.userData.hold,th=ch.root.rotation.y,c=Math.cos(th),sn=Math.sin(th);ch.root.updateMatrixWorld(true);
 const cst=carry?carryOf(ch.c):null;let d=carry?cst.d(t):(S.d?S.d(t):[-.45,.85,-.15]);if(!carry&&BAV.k>0){const a=BAV.alt,k=BAV.k;d=[d[0]+(a[0]-d[0])*k,d[1]+(a[1]-d[1])*k,d[2]+(a[2]-d[2])*k]}const bx=-1,by=.06,bz=-aim*.28;d=[d[0]+(bx-d[0])*sq,d[1]+(by-d[1])*sq,d[2]+(bz-d[2])*sq];if(tap)d=[d[0]+(.12-d[0])*tap,d[1]+(-.95-d[1])*tap,d[2]+(.5-d[2])*tap];
 if(bit){const e=BIT.e;if(bit.dd){const a=bit.dd(BIT.u);d=bit.abs?[d[0]+(a[0]-d[0])*e,d[1]+(a[1]-d[1])*e,d[2]+(a[2]-d[2])*e]:[d[0]+a[0]*e,d[1]+a[1]*e,d[2]+a[2]*e]}else if(bit.d)d=[d[0]+(bit.d[0]-d[0])*e,d[1]+(bit.d[1]-d[1])*e,d[2]+(bit.d[2]-d[2])*e]}
 const D=_v5.set(d[0]*c+d[2]*sn,d[1],-d[0]*sn+d[2]*c).clone(),two=h.type==='wide'||(carry&&cst.two&&h.type!=='one')||(h.type==='two'&&!carry&&(!S.one||sq>.5)&&!(bit&&bit.one&&BIT.e>.25));
 /* their own grip, until they square: then the top hand slides up the barrel like anybody's */
 const gs=h.type==='two'&&!h.fixed?(GRIP[ch.c.id]||{}):{},up=(gs.up||0)*(1-sq),lo=h.l+up,hi=h.rS+up+(gs.gap||0)*(1-sq),cr=gs.cross?1-sq:0,e=bit?BIT.e:0,k=bit?BIT.k:'',u=BIT.u;
 let rx=lerp(lerp(hi,lo,cr),h.rB,sq),lx=two?(h.type==='wide'?h.l:lerp(lo,hi,cr)):null,roll=0,twist=0;
 if(k==='choke')rx+=Math.sin(u*Math.PI*2)*.07*e;else if(k==='spinit')roll=u*18.85*e;else if(k==='wring')twist=Math.sin(u*22)*.55*e;
 holdItem(ch,w,D,rx,lx,roll,twist);
 /* fingers: a regrip when the bit calls for one, and otherwise a quick squeeze every couple of seconds, one hand then the other */
 if(k==='regrip'){const o=Math.max(0,Math.sin(u*12.6))*e;loosen(ch,'R',o);if(two)loosen(ch,'L',Math.max(0,Math.sin(u*12.6-1.6))*e)}
 else if(!carry&&sq<.3){const ph=t*2.1+ch.c.ix*1.7,o=Math.max(0,Math.sin(ph)*9-8);loosen(ch,Math.floor(ph/6.2832)%2&&two?'L':'R',o)}}
/* the little things: hair and capes swing, tails wag, the Oracle's rings turn, everybody blinks */
function animExtras(ch,t,dt,speed,excite){
 for(const g of ch.sw){const k=g.userData.sw;if(k==='tail'){g.rotation.y=Math.sin(t*(excite?17:5)+ch.c.ix)*(excite?.55:.16)}
  else{const tgt=(k==='cape'?.75:k==='beard'?-.35:.5)*Math.min(1,speed/3.2)+Math.sin(t*(k==='cape'?5:3.2)+ch.c.ix)*(speed>.5?.12:.035);g.rotation.x+=(tgt-g.rotation.x)*Math.min(1,dt*7)}}
 /* rings: they turn faster when the Oracle is pleased. Ours, thirty-seventh pass */if(ch.J.rings){ch.rgA=(ch.rgA||0)+dt*(excite?6:1.5);ch.J.rings.rotation.y=ch.rgA;ch.J.rings.rotation.z=Math.sin(t*.9)*.12+(excite?Math.sin(t*7)*.18:0)}
 jelly(ch,dt,excite,t);
 if(ch.fm){ch.bl=(ch.bl===undefined?1+((ch.c.ix*7)%5)*.6:ch.bl)-dt;let want=ch.expr||'n';/* a happy one, wound up, lets out a whoop now and then (ours) */if(excite&&want==='h'&&ch.kind!=='eye'&&Math.sin(t*2.6+ch.c.ix*1.9)>.55)want='t';if(want==='n'&&ch.bl<0){setFace(ch,'b');if(ch.bl<-.11)ch.bl=1.6+((t*37+ch.c.ix*13)%3.4)}else setFace(ch,want)}}

/* SQUASH AND STRETCH (ours, thirty-seventh pass). Will wanted it to feel like a kids' game: everybody is now a little bit rubber. The body stretches as it goes up or down fast and
   squashes when it stops (a landing, the bottom of a hop), on a loose spring so it overshoots and wobbles back. The big head lags the body the same way, like a bobblehead.
   Pivots at the feet, so nobody leaves the floor. The robots are tin and barely give; the eyes are jelly and give the most. Nothing new is drawn; it is two springs per body. */
const JELLY={robot:.3,eye:1.5,shell:.8,dog:1.15};
function jelly(ch,dt,exc,t){const J=ch.J,R=J.rootS;if(!R||!(dt>0))return;dt=Math.min(dt,.05);
 /* a good thing starts with a boing: the moment they light up they squash and spring. A bad one lets the air out of them. */const ex=ch.expr==='s'?-1:exc?1:0,pop=ex===1&&ch._jx!==1;ch._jx=ex;
 const y=J.body.position.y*ch.s+ch.root.position.y;let vy=ch._jy===undefined?0:(y-ch._jy)/dt;ch._jy=y;if(vy>7||vy<-7)vy=ch._jv||0;/* a cut, not a move */
 const dv=clamp(vy-(ch._jv||0),-4,4);ch._jv=vy;const g=JELLY[ch.kind]||1;
 /* the body: a spring that wants to be stretched by speed and is kicked flat by a sudden stop */
 let q=ch._jq||0,qv=ch._jqv||0;if(pop)qv-=1.6*g;qv+=(-170*(q-clamp(Math.abs(vy)*.045,0,.09)*g-(ex<0?-.045:ex*.02))-8*qv)*dt-dv*.32*g;q+=qv*dt;q=clamp(q,-.16,.14);ch._jq=q;ch._jqv=qv;
 const s=ch.s,w=1-q*.5;R.scale.set(s*w,s*(1+q),s*w);
 /* the head: lags a bounce and a turn, then catches up */
 const ry=ch.root.rotation.y,dr=ch._jr===undefined?0:Math.atan2(Math.sin(ry-ch._jr),Math.cos(ry-ch._jr))/dt;ch._jr=ry;
 let h=ch._jh||0,hv=ch._jhv||0,r=ch._jk||0,rv=ch._jkv||0;hv+=(-120*h-7*hv)*dt+dv*.3*g+(pop?1.4:0);h+=hv*dt;h=clamp(h,-.22,.22);rv+=(-110*(r+clamp(dr,-10,10)*.016*g)-7*rv)*dt;r+=rv*dt;r=clamp(r,-.2,.2);ch._jh=h;ch._jhv=hv;ch._jk=r;ch._jkv=rv;
 /* the robots glitch: every few seconds the head skips a few frames to one side and snaps back (ours) */let gy=0;if(ch.kind==='robot'){const u=(t*.37+ch.c.ix*.13)%1;if(u<.05)gy=(Math.floor(u*160)%2?.22:-.16)*(exc?1.6:1)}
 const H=J.head.rotation;/* added on top of the pose; take back last frame's if the pose has not been laid on again since */if(ch._jhx!==undefined&&H.x===ch._jhx&&H.y===ch._jhy&&H.z===ch._jhz){H.x-=ch._jha;H.y-=ch._jga;H.z-=ch._jka}H.x+=h;H.y+=gy;H.z+=r*.6;ch._jha=h;ch._jga=gy;ch._jka=r*.6;ch._jhx=H.x;ch._jhy=H.y;ch._jhz=H.z;
 /* the two eyes look about; the Feed's scrolls down, and down, and snaps back to the top (ours) */if(ch.kind==='eye'&&ch.fm&&ch.fm.map){const m=ch.fm.map,f=ch.c.id==='feed';m.offset.set(Math.sin(t*(f?1.9:.6)+ch.c.ix)*.018,f?-.05+((t*.8)%1)*.1:Math.sin(t*.45)*.025)}}
/* put a pose on the body. k = how fast to ease (1 = now) */
function applyPose(ch,p,k){
 /* WEIGHT (thirty-second pass). Nobody leaned: a man went from standing to flat out with his back straight, and stopped the same way. Now the body goes with the change of speed: forward into a start, back on the heels pulling up. sv is the speed he has settled into; the lean is how far the speed he is asked for is ahead of or behind it. */
 {const sp=ch.spd||0;ch.sv=ch.sv===undefined?sp:ch.sv+(sp-ch.sv)*Math.min(1,k*.5);const ln=clamp((sp-ch.sv)*.11,-.2,.3);if(ln>.004||ln<-.004){p.sp+=ln;p.hd-=ln*.5;if(ln<0)p.by-=ln*.12}}
 const c=ch.cur||(ch.cur=zero());c.bt-=Math.round((c.bt-p.bt)/6.2832)*6.2832;c.aR-=Math.round((c.aR-p.aR)/6.2832)*6.2832;for(const n of PK)c[n]+=(p[n]-c[n])*k;const J=ch.J,S=ch.s;
 /* their own way of standing, on top of whatever the pose is, fading out as they go over (a dive, a slide) */
 const PO=POSTURE[ch.c.id]||POSTURE0,pu=clamp(1-Math.abs(c.br)/.6,0,1),ft0=performance.now()*.001*(PO.ff||1)+ch.c.ix*1.7,fa=(PO.fid||0)*pu,fx=Math.sin(ft0)*fa,fz=Math.sin(ft0*.63+1)*fa,/* and they breathe */bre=Math.sin(performance.now()*.0016+ch.c.ix)*.012*pu;
 const cone=J.lL.visible===false;J.body.position.y=ch.hipY+(cone?Math.max(-.1,c.by)+Math.sin(Math.min(.4,Math.abs(c.br)))*.34:c.by)+Math.abs(fx)*.004;J.body.position.z=c.bz;J.body.rotation.set(cone?clamp(c.br,-.4,.4):c.br,c.bt,c.bx+((PO.bx||0)+fx*.02)*pu);
 {const hd=c.hd+(PO.hd||0)*pu;J.spine.rotation.set(c.sp+(ch.hunch||0)+(PO.sp||0)*pu-bre,c.st+fz*.03,0);J.head.rotation.set(-hd*.6-(ch.hunch||0)*.8,c.hy+fz*.04,0);J.neck.rotation.x=-hd*.4}
 {/* the arms only take the posture while they are hanging; once they are doing something it is theirs */const aL=pu*clamp(1-Math.abs(c.aL)/.7,0,1),aR=pu*clamp(1-Math.abs(c.aR)/.7,0,1),pa=PO.arm||0,pe=PO.elb||0;
  J.aL.rotation.set(c.aL,c.yL,c.zL+pa*aL);J.aR.rotation.set(c.aR,c.yR,c.zR-pa*aR);J.eL.rotation.x=c.eL+pe*aL;J.eR.rotation.x=c.eR+pe*aR}
 const lk=ch.skirt?.72:1,br0=J.body.rotation.x,/* under a dress a knee never comes up past the lap */lg=x=>ch.skirt?clamp(x*lk,-1.0-br0,1.0-br0):x;J.lL.rotation.set(lg(c.lL),0,c.oL+(PO.wide||0)*pu);J.lR.rotation.set(lg(c.lR),0,c.oR-(PO.wide||0)*pu);
 J.kL.rotation.x=c.kL;J.kR.rotation.x=c.kR;
 /* nobody goes through the floor: a pose is written for a grown human's legs, so the short ones, the scaled ones and the deep crouches are lifted until the lower foot is on the ground */
 if(ch.leg&&J.lL.visible!==false){const g=ch.leg;let low=1e9;for(let i=0;i<4;i++){const hip=i&1?J.lR:J.lL,kn=i&1?J.kR:J.kL;/* the ankle, then the toe */_gv.set(0,-g.sh-(i>1?.045:.03),i>1?.13:0).applyEuler(kn.rotation).add(_gv2.set(0,-g.th,0)).applyEuler(hip.rotation);_gv.x+=i&1?-g.w:g.w;_gv.applyEuler(J.body.rotation);if(_gv.y+(i>1?.035:0)<low)low=_gv.y+(i>1?.035:0)}
  const y=J.body.position.y+low;if(y<.05)J.body.position.y+=.05-y;if(J.body.position.y<.1)J.body.position.y=.1}
 /* laid out flat (a dive, a slide, a dog at a gallop): the head stays above the floor too, and a hand that would go through it is planted on it instead */
 if(Math.abs(c.br)>.6&&!cone){const R0=ch.root;R0.updateMatrixWorld(true);const hy=R0.worldToLocal(J.head.getWorldPosition(_gv)).y-.128*J.head.scale.y-.01;if(hy<0){J.body.position.y-=hy;R0.updateMatrixWorld(true)}
  for(const sd of['L','R']){R0.worldToLocal(J['h'+sd].getWorldPosition(_gv));if(_gv.y<.04){_gv.y=.04;ikArm(ch,sd,R0.localToWorld(_gv))}}}
 /* A dress hangs. It used to turn with the thighs and shorten in a crouch, which rolled it up the legs. Now it stays plumb whatever the body does,
    keeps its length until the hem meets the floor, and when the thighs come forward (a crouch, a squat) it spreads over the lap instead of lifting. */
 if(ch.skirt){const sk=ch.skirt,a=(c.lL+c.lR)/2*lk,d=Math.abs(c.lL-c.lR)*lk,br=J.body.rotation.x,fwd=clamp(-Math.sin(clamp(a+br,-1.5,1.5))*ch.leg.th,-.16,.36),
   /* plumb while they are more or less upright; laid out flat it lies along the legs */hang=-br*.85*clamp((1.25-Math.abs(br))/.55,0,1),
   sy=clamp((J.body.position.y+.03)/(ch.skLen*Math.max(.3,Math.cos(Math.min(1.5,Math.abs(br+hang))))),.24,1),pool=1+(1-sy)*.45;
  sk.rotation.x=hang;sk.position.z=fwd*.42;sk.scale.set((1+Math.abs(c.oL)*.5)*pool,sy,(1+d*.42+Math.abs(fwd)*1.7)*pool)}
 /* toy heads are bigger than the poses were written for: a hand that would go into one (a yawn, a salute, a facepalm) stops on the face instead of in it. Ours, thirty-seventh pass. Only checked while an arm is up. */
 if(!cone&&(c.aR<-.9||c.aL<-.9)&&Math.abs(c.br)<.6){const R0=ch.root;R0.updateMatrixWorld(true);const hc=J.head.getWorldPosition(_hv),hr=(.128*J.head.scale.x*ch.s+.034*ch.s)*R0.scale.x;
  for(const sd of['L','R']){if(c['a'+sd]>=-.9)continue;J['h'+sd].getWorldPosition(_gv);const dd=_gv.distanceTo(hc);if(dd<hr){_gv.sub(hc);if(dd<1e-4)_gv.set(0,0,1);_gv.setLength(hr).add(hc);ikArm(ch,sd,_gv);R0.updateMatrixWorld(true)}}}
 if(J.gR){J.gR.quaternion.copy(GQ0);J.gL.quaternion.copy(GQ0);J.fR.position.y=J.fL.position.y=0;J.fR.scale.set(1,1,1);J.fL.scale.set(1,1,1);J.pR.position.y=J.pL.position.y=0;ch.gkR=ch.gkL=1;/* empty hands hang a little open, each to their own; a grip closes them again */const rl=RELAX[ch.c.id]===undefined?.55:RELAX[ch.c.id];loosen(ch,'R',rl);loosen(ch,'L',rl);J.fR.rotation.x=J.fL.rotation.x=rl*.9}
}
/* fold all the plain coloured pieces under each joint into one mesh, so a body is a couple of dozen draws instead of a hundred */
const VCM=rim(new T3.MeshLambertMaterial({vertexColors:true})),VCD=rim(new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide}));
function bake(root){root.traverse(g=>{if(g.isMesh||g.isSprite||g.isLine)return;
 const ms=g.children.filter(o=>o.isMesh&&o.material.isMeshLambertMaterial&&!o.material.map&&!o.material.transparent&&o.material.emissive.getHex()===0&&!o.children.length);
 for(const side of[T3.FrontSide,T3.DoubleSide]){const list=ms.filter(o=>o.material.side===side);if(list.length<2)continue;let n=0;
  const parts=list.map(o=>{o.updateMatrix();let ge=o.geometry.clone().applyMatrix4(o.matrix);if(ge.index){const t=ge.toNonIndexed();ge.dispose();ge=t}n+=ge.attributes.position.count;return{ge,c:o.material.color}});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let k=0;
  for(const p of parts){const cnt=p.ge.attributes.position.count;pos.set(p.ge.attributes.position.array,k*3);nor.set(p.ge.attributes.normal.array,k*3);for(let i=0;i<cnt;i++){col[(k+i)*3]=p.c.r;col[(k+i)*3+1]=p.c.g;col[(k+i)*3+2]=p.c.b}k+=cnt;p.ge.dispose()}
  const G=new T3.BufferGeometry();G.setAttribute('position',new T3.BufferAttribute(pos,3));G.setAttribute('normal',new T3.BufferAttribute(nor,3));G.setAttribute('color',new T3.BufferAttribute(col,3));
  list.forEach(o=>g.remove(o));g.add(new T3.Mesh(G,side===T3.DoubleSide?VCD:VCM))}})}
function setGhost(ch,on){if(ch.isGhost===on)return;ch.isGhost=on;
 ch.root.traverse(o=>{if(!o.isMesh)return;if(on){o.userData.m=o.material;o.material=GHOSTM}else if(o.userData.m)o.material=o.userData.m})}
const GHOSTM=new T3.MeshBasicMaterial({color:0xffe9a8,transparent:true,opacity:.42,depthWrite:false,blending:T3.AdditiveBlending});
