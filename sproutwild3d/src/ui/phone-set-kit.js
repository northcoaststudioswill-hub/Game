/* THE KIT for call stages: a whole new place somebody calls from is ten to twenty lines. Built on makeStage (phone-set.js).
   kit({ ...what makeStage takes (who light cam props glow back line seed haze smoke),
     who   {ID:{p,ry,seat, play:'doze' what he does whenever nobody makes him talk, keep:1 he goes on doing it while he talks, hold:'mug' (chars-props.js), look:0 does not look into the lens, off:1 not there yet}}
     drop  [['grass'],['trees',{z:-6}], ...] ready made backgrounds, DROP below
     parts {name:{draw(add,R) pieces like props, p,r,s where it is, off:1 hidden, glow:1 it shines, line:.01 an ink line, in:'other part', on:['MARCUS','head'] it hangs on that bone, hand:'MARCUS' in his right hand}}
     cues  {name(S,x){...}} what a call may set off: a beat says run:'name' or run:['name',x]
     live(S,dt,t) once a frame })
   In cues and live:  S.m.name the part   S.to('name'|object, {p,r,s}, seconds, {e:'io' in out pop drop, d: wait, f: then})   S.cam3({p,look},seconds) the lens moves   S.quake=.1 it shakes   S.talk who is talking
     S.pose(id,play,keep) from now on he does this   S.show(name,on)   S.gone(id,on)   S.puffAt(p,n,o)   S.snd(name,o)
   A call stage may hold 15 draw calls and 20,000 triangles (docs/phone.md 11). MORE[name]=[ids to warm up, ()=>kit({...})] is filled by phone-set-biz.js, -trade.js, -out.js, -odd.js. */
import {THREE,clamp,lerp,damp,box,cyl,cone,ball,tor,MAT,GLOWMAT} from '../core/kit.js';import {rough,mix,lit} from '../home/home-kit.js';import {sph,tube,rbox,xf} from '../actors/chars-geo.js';import {letters} from '../home/life-things-models.js';import {LOOP,H,elbow} from '../actors/chars-poses.js';import {ink,makeStage} from './phone-set.js';
import {BX,BY,BZ,BRX,BRZ,HX,HZ,SX,SZ,CX,CY,CZ,NX,NY,NZ,FL,FR,PL} from '../actors/chars-rig.js';
export {THREE,clamp,lerp,damp,box,cyl,cone,ball,tor,MAT,rough,mix,lit,sph,tube,rbox,letters};
const PI=Math.PI,{sin,cos,abs}=Math;export const INK='#1c1218';
const EASE={io:k=>k*k*(3-2*k),in:k=>k*k,out:k=>1-(1-k)*(1-k),pop:k=>1+2.7*(k-1)**3+1.7*(k-1)**2,lin:k=>k,/* falls and comes to rest with one bounce */drop:k=>k<.7?(k/.7)**2:1-.12*sin((k-.7)/.3*PI)};
/* ---- poses nobody needed before ---- */
/* both arms and one leg round a trunk that is not going anywhere */
LOOP.hug=(P,c,t)=>{const b=sin(t*2.1);P[SX]+=.06;P[NX]-=.05+.03*b;P[NZ]+=.1*sin(t*.8);H(c,0,0,.05,c.sy-.1*c.q,c.F+.36,0,-1.35,0);H(c,1,0,-.05,c.sy-.24*c.q,c.F+.36,0,1.35,0);elbow(c,0,1.4,-.2,.1);elbow(c,1,-1.4,-.5,.1);P[PL]=1;P[FL]=.12;P[FL+1]=.18;P[FL+2]=.26;P[FL+3]=-.3;P[FR]=.1;P[FR+1]=.02;P[FR+2]=.2;P[FR+3]=.1};
/* down on his heels, for a reason */
LOOP.squat=(P,c,t)=>{const k=c.k,p=.5+.5*sin(t*1.3);P[PL]=1;P[BX]=0;P[BZ]=-.12*k;P[BY]=-(c.hip-.3*k)-.012*p;P[FL]=.11;P[FL+1]=.03;P[FL+2]=.02*k;P[FL+3]=.15;P[FL+4]=.35;P[FR]=.11;P[FR+1]=.03;P[FR+2]=.02*k;P[FR+3]=.15;P[FR+4]=.35;P[HX]=.3;P[SX]=.2+.05*p;P[CX]=.12;P[NX]=-.36+.05*p;P[NZ]=.05*sin(t*.7);for(const i of[0,1]){const s=i?-1:1;H(c,i,2,s*.17,.42*k,.32*k,.4,-s*.5,0);elbow(c,i,s*1.2,-.2,-.3)}};
/* a can on a string, at one ear; the other hand explains */
LOOP.tincan=(P,c,t)=>{const s=c.s;H(c,c.m,1,s*.185,c.hc-.03,.05,.2,-s*1.1,0);elbow(c,c.m,s*1,-.8,-.1);P[NZ]+=s*.13+.03*sin(t*1.3);P[NX]+=.03;H(c,c.o,0,-s*.2,c.sy-.24*c.q+.05*sin(t*5),c.F+.16,-.3,s*.5,-s*.8);elbow(c,c.o,-s*.9,-.9,-.2)};
/* arms anywhere but down */
LOOP.flail=(P,c,t)=>{const a=t*11;P[CX]-=.1;P[NX]-=.1;P[CY]+=.18*sin(a*.5);P[HZ]+=.05*sin(a*.5);for(const i of[0,1]){const s=i?-1:1;H(c,i,0,s*(c.ax+.2+.05*cos(a+i*2)),c.sy+.16+.13*sin(a+i*2.2),.13+.09*cos(a+i),-1.2,s*.4,0);elbow(c,i,s*1,-.4,-.3)}};
/* hanging in a beam of light, one arm out, as if somebody had asked */
LOOP.beam=(P,c,t)=>{const b=sin(t*1.1);P[PL]=0;P[BY]=.03*b;P[BRZ]=.05*sin(t*.7);P[HX]=-.05;P[CX]-=.07;P[NX]+=.1;P[NZ]=.06*b;H(c,0,0,c.ax+.36,c.sy+.06+.03*b,.1,-.1,1.1,-.9);H(c,1,0,-(c.ax+.1),c.sy-.34*c.q,.16,.2,.4,.2);elbow(c,0,.4,-1,-.3);elbow(c,1,-1,-.6,-.4);P[FL]=.05;P[FL+1]=-.02;P[FL+2]=.05;P[FL+3]=.6;P[FR]=.03;P[FR+1]=.05;P[FR+2]=-.12;P[FR+3]=.9};
/* both hands to his backside, and pulling */
LOOP.unstick=(P,c,t)=>{const a=sin(t*13)*.02;P[HX]=.42;P[SX]=.14;P[CX]=.1;P[NX]=-.36;P[CY]=.12*sin(t*3);for(const i of[0,1]){const s=i?-1:1;H(c,i,2,s*.19,c.hip+.02+a,-.2,.4,PI-s*.5,0);elbow(c,i,s*1.2,-.1,-.8)}};
/* asleep, arms open, on whatever he fell on */
LOOP.starfish=(P,c,t)=>{const b=sin(t*1.2+c.seed)*.012;P[PL]=0;P[BRX]=-PI/2;P[BY]=.17+b;P[BZ]=0;P[NZ]=.28;P[NX]=-.05;for(const i of[0,1]){const s=i?-1:1;H(c,i,0,s*(c.ax+.4),c.sy+.12*(i?1:-1),-.02,-1.2,s*1.2,0);elbow(c,i,s*.4,-.3,-1)}c.shut=1};
/* ---- ready made backgrounds: a(geometry, colour, where), R random ---- */
export const DROP={
 grass(a,R,{c='#6ab04a',y=0,tuft=10,x=1.8,z0=.4,z1=-2.4}={}){a(cyl(11,11,.1,22),c,{p:[0,y-.06,-6]});for(let i=0;i<tuft;i++){const s=i%2?1:-1;a(cone(.045,.2,4),lit(c,i%3?-.14:.16),{p:[s*(.75+R()*x),y+.08,lerp(z1,z0,R())],r:[0,R()*3,s*.12]})}},
 trees(a,R,{z=-6.2,n=8,w=9.4,y=0,h=1.5,c=['#4c9a3c','#5fae48']}={}){for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n+(R()-.5)*.4,r=.75+R()*.6;if(i%2)a(cyl(.12,.18,h+1,6),'#7a5030',{p:[x,y+h/2,z+.2]});a(ball(r,1),c[i%c.length],{p:[x,y+h+R()*.5,z-R()*.8]})}},
 fence(a,R,{z=-3,n=9,h=1.6,w=.5,c=['#a8784a','#8a5c34']}={}){for(let i=0;i<n;i++)a(rough(w*.92,h+.22*R(),.1,.03,i+4),mix(c[0],c[1],R()),{p:[(i-(n-1)/2)*w,h/2,z]});a(rough(n*w,.11,.14,.02,9),lit(c[1],-.12),{p:[0,h*.78,z+.1]})},
 room(a,R,{c='#8a6a5a',w=5,h=2.9,z=-2.6,floor='#6a4e40',n=9}={}){a(box(w+2,.06,6),floor,{p:[0,-.03,z+2.4]});for(let i=0;i<n;i++)a(rough(w/n*.97,h,.08,.012,i+11),mix(c,lit(c,-.22),R()),{p:[(i-(n-1)/2)*w/n,h/2,z]});for(const s of[-1,1])a(box(.1,h,5),lit(c,-.12),{p:[s*w/2,h/2,z+2.4]});a(rough(w,.14,.12,.01,5),lit(c,-.35),{p:[0,.07,z+.08]})},
 hills(a,R,{z=-13,c='#8ec46a',y=-.4}={}){for(let i=0;i<5;i++)a(sph({p:[-10+i*5+R()*2,y-1.6,z-R()*4],s:[4.4,2.6+R()*1.7,3]},14,8),mix(c,'#a8d8c8',.25+R()*.3))},
 sea(a,R,{z=-5,c='#4aa8d8',y=0}={}){a(box(30,.04,9),c,{p:[0,y-.02,z-4]});for(let i=0;i<9;i++)a(box(1+R()*1.4,.03,.05),'#dff4ff',{p:[(R()-.5)*12,y+.01,z-R()*5]});a(box(30,.03,.18),'#ffffff',{p:[0,y+.01,z+.5]})},
 clouds(a,R,{y=3,z=-9,n=4}={}){for(let i=0;i<n;i++)for(let k=0;k<3;k++)a(ball(.5+.25*R(),1),'#ffffff',{p:[-6+i*4+(k-1)*.7,y+(i%2)*.8+.1*R(),z],s:[1.2,.6,.6]})},
 sign(a,R,{t='',p=[0,1.9,-.3],w=1.2,h=.3,c='#3a88d0',ink:k='#fffdf4',size=.17,tilt=.03,posts=1,seed=8}={}){if(posts)for(const s of[-1,1])a(cyl(.03,.034,p[1],7),'#8a6038',{p:[p[0]+s*w*.46,p[1]/2,p[2]-.06]});a(rough(w,h,.05,.012,seed),c,{p,r:[-.04,0,tilt]});a(letters(t,size,{seed,fit:w*.88}),k,{p:[p[0],p[1],p[2]+.045],r:[-.04,0,tilt]})}};
/* a thing made of many pieces, put down somewhere as a whole: f(a) draws it round its own middle */
export const grp=(a,{p=[0,0,0],r=[0,0,0],s=1},f)=>f((g,c,o)=>a(xf(g.index?g.toNonIndexed():g,o||{}),c,{p,r,s}));
/* a small sprout, drawn. The real ones are all one mesh that lives in the valley and cannot come to a stage */
export function sprout(a,c='#58c048',{up=1}={}){a(sph({p:[0,.17,0],s:[.115,.14,.1]},12,9),(x,y,z)=>y<.12&&z>0?lit(c,.35):c);for(const s of[-1,1]){a(sph({p:[s*.045,.2,.088],s:[.02,.028,.012]},7,5),INK);a(sph({p:[s*.04,.21,.099],s:.007},5,4),'#ffffff');a(sph({p:[s*.075,.155,.078],s:[.018,.011,.008]},6,4),'#ff9a90');a(sph({p:[s*.05,.02,.02],s:[.036,.026,.05]},7,5),lit(c,-.2));a(tube(up?[[s*.09,.2,0],[s*.13,.3,.01],[s*.12,.38,.02]]:[[s*.1,.18,0],[s*.15,.13,.03],[s*.15,.09,.06]],[.026,.024,.026],{n:6}),c)}
 a(tube([[0,.3,0],[.01,.38,0],[0,.44,0]],[.014,.012,.01],{n:5}),'#4a9a38');for(const s of[-1,1])a(sph({p:[s*.055,.455,0],s:[.065,.014,.034],r:[0,0,s*.4]},8,4),'#7acc50')}
/* a flat board with any outline and holes in it, h thick, standing on y 0 */
export function plate(pts,holes=[],d=.05){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));for(const h of holes)s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.deleteAttribute('uv');return g}
/* the open mouth that goes with each face */
const OPEN={neutral:'happy',happy:'joy',joy:'happy',angry:'push',surprised:'neutral',sad:'yawn',bliss:'happy',shut:'snore',snore:'shut'};
export function kit(D){const parts=D.parts||{},cues=D.cues||{},live0=D.live,who=D.who||{};let S=null,tw=[],cm=null,flap=0;const v=new THREE.Vector3();
 function first(s){S=s;S.m={};S.talk='';S.keeps={};S.base={};S.face={};S.quake=0;S.tilt=0;S.snd=(n,o)=>S.G.audio.play(n,o);
  S.to=(o,g,t=.5,{e='io',d=0,f=null}={})=>{const m=typeof o==='string'?S.m[o]:o;if(!m)return;tw=tw.filter(q=>q.m!==m||q.d>0);tw.push({m,g,t:0,T:Math.max(.001,t),e:EASE[e]||EASE.io,d,f,a:null})};
  S.cam3=(o,t=.6,e='io')=>{cm={a:S.at.clone(),b:S.look.clone(),p:o.p?new THREE.Vector3(...o.p):S.at.clone(),l:o.look?new THREE.Vector3(...o.look):S.look.clone(),t:0,T:t,e:EASE[e]}};
  S.show=(n,on=1)=>{S.m[n].visible=!!on};S.gone=(id,on=1)=>{S.people[id].root.visible=!on};S.puffAt=(p,n=6,o={})=>{const w=o.w===undefined?.45:o.w;for(let i=0;i<n;i++)S.smoke.puff({x:p[0]+(S.R()-.5)*w*2,y:p[1]+(S.R()-.5)*w*.7,z:p[2]+(S.R()-.5)*w},1,{quiet:1,fw:.12,...o})};
  S.pose=(id,p,keep)=>{S.base[id]=p||'';if(keep)S.keeps[id]=1;else delete S.keeps[id];S.people[id].play(p||null)};S.cue=(n,x)=>{if(cues[n])cues[n](S,x)};S.has=n=>!!cues[n];S.say=(on,id)=>{if(on)S.talk=id||'';else if(!id||S.talk===id)S.talk=''};
  for(const n in parts){const q=parts[n],g=new THREE.Group(),m=q.draw&&S.put(q.draw,q.glow?GLOWMAT:MAT);if(m){g.add(m);if(q.line)g.add(ink(m.geometry,S.own,q.line))}g.name=n;S.m[n]=g;if(q.p)g.position.set(...q.p);if(q.r)g.rotation.set(...q.r);if(q.s!==undefined)Array.isArray(q.s)?g.scale.set(...q.s):g.scale.setScalar(q.s);g.visible=!q.off;
   const bn=q.on&&S.people[q.on[0]].mesh.skeleton.bones.find(b=>b.name===q.on[1]);(q.hand?S.people[q.hand].hand:bn||(q.in?S.m[q.in]:S.scene)).add(g)}
  for(const id in who){const w=who[id],m=S.people[id];if(w.hold)m.hold&&m.hold(w.hold);S.base[id]=w.play||'';if(w.keep)S.keeps[id]=1;if(w.off)m.root.visible=false;if(w.look!==0)m.lookAt&&m.lookAt(S.cam);if(w.y)m.root.position.y=w.y}
  D.init&&D.init(S)}
 const tween=dt=>{for(let i=0;i<tw.length;i++){const q=tw[i];if((q.d-=dt)>0)continue;const m=q.m;if(!q.a){q.a={p:m.position.clone(),r:m.rotation.clone(),s:m.scale.clone()};m.visible=true}q.t=Math.min(q.T,q.t+dt);const k=q.e(q.t/q.T),g=q.g;if(g.p)m.position.set(lerp(q.a.p.x,g.p[0],k),lerp(q.a.p.y,g.p[1],k),lerp(q.a.p.z,g.p[2],k));if(g.r)m.rotation.set(lerp(q.a.r.x,g.r[0],k),lerp(q.a.r.y,g.r[1],k),lerp(q.a.r.z,g.r[2],k));
   if(g.s!==undefined){const z=Array.isArray(g.s)?g.s:[g.s,g.s,g.s];m.scale.set(lerp(q.a.s.x,z[0],k),lerp(q.a.s.y,z[1],k),lerp(q.a.s.z,z[2],k))}if(q.t>=q.T){tw.splice(i--,1);if(q.f)q.f()}}};
 /* backgrounds are part of the one big mesh */
 const props=(a,R)=>{for(const[n,o]of D.drop||[])DROP[n](a,R,o||{});D.props&&D.props(a,R)};
 return{...D,parts:undefined,cues:undefined,props,live(s,dt,t){if(!S)first(s);tween(dt);if(cm){cm.t=Math.min(cm.T,cm.t+dt);const k=cm.e(cm.t/cm.T);S.at.lerpVectors(cm.a,cm.p,k);S.look.lerpVectors(cm.b,cm.l,k);if(cm.t>=cm.T)cm=null}
   for(const id in S.base){const m=S.people[id],b=S.base[id];if(b&&!m.playing)m.play(b);/* he goes on doing what he does: only the mouth moves */if(S.keeps[id]){const f=S.face[id]||'neutral';if(S.talk===id){flap+=dt;m.setExpression(sin(flap*21)+sin(flap*13)>.1?OPEN[f]||'happy':f);S.flap=id}else if(S.flap===id){S.flap='';m.setExpression(f)}}}
   if(S.quake>0){const q=S.quake;S.quake=Math.max(0,q-dt*.25);S.cam.position.x+=sin(t*61)*q*.35;S.cam.position.y+=sin(t*47)*q*.45;S.cam.rotateZ(sin(t*38)*q*.35)}if(S.tilt)S.cam.rotateZ(S.tilt);live0&&live0(S,dt,t)}}}
export const MORE={};
export const createMore=(G,n)=>{const D=MORE[n][1](G),l=D.live;D.live=(S,dt,t)=>{S.G=G;l(S,dt,t)};const S=makeStage(G,D);S.size(1,1);S.update(1/60);return S};
