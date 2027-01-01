/* THE BIG ONES. In every wild place there is a grown buddy twice as tall as Will, another one another day, with habits of its own (wild-big-moods.js). It never ambushes: first one eye,
   then it gets up, then it roars, and only then it comes, and it gives up when you walk away. Shown the light, it shrinks to its ordinary size and joins.
   G.wild.big (docs/ROUND5.md E1): now -> its w or null · today -> {sp,x,z,land}|null · lit(sp) · force(sp,{at:[x,z]}) for tests · marks: what you have seen and could go back to.
   One alive at most. On its w: big 1, needK (more light needed), firm (keeps its balance longer, battle.js reads it), bg: its own notes, height and radius follow how it lies.
   Saved in save.d.big {lit{sp:day},lost{sp:day},seen{sp:1},day}. A save without it works. A day here turns at half past five in the morning. Event big{on,sp}. */
import {THREE,clamp,damp,angDiff,dist2} from '../core/kit.js';import {sp as spOf,GUARDIANS,POSTS,SPOTS,TYPES} from '../core/data.js';import {roadDist,ROADS} from '../core/height.js';import {GROW_AT} from '../core/species-grown.js';
import {inArena,nearHome,steep} from './wild-sense.js';import {createMoods} from './wild-big-moods.js';
/* out: from, to (hours). at: first choice, second. way: the round it walks. All of them found by script in the finished land (open ground, seen from the road). road: how far from a road it keeps. show: look this far round for where the road sees it best. A new kind is one line here and one mood */
export const BIGS={
 FERNHOWL:{land:'MEADOW',lv:14,at:[[-55.6,104],[-61,73.4]],road:12.5,show:26},
 CLOVERKING:{land:'SQUIRE',lv:13,out:[8,18],at:[[-39,275]],road:12},
 BEACONWISP:{land:'SQUIRE',lv:13,out:[20,5],at:[[-17,254]],way:[[-17,254],[-10,289],[-36,262]],road:12},
 MELONARCH:{land:'HOLLOW',lv:14,out:[7,19],at:[[154,79],[254,187]],road:14},
 LILYTIDE:{land:'SHORE',lv:16,out:[6,11],at:[[-425,-22]],road:12,wet:1},
 TIDESTAG:{land:'SHORE',lv:16,out:[17,21],at:[[-390,-40]],road:12},
 MOSSCANO:{land:'WASTES',lv:17,out:[9,17],at:[[356.6,-55.2]],road:14},
 EMBERCAP:{land:'WASTES',lv:17,out:[18,24],at:[[255,-122]],road:18},
 STORMHARE:{land:'GLOOM',lv:19,at:[[177,-354]],way:[[177,-354],[260,-263],[166,-243]],road:12},
 STATICSTAG:{land:'PEAK',lv:22,out:[12,20],at:[[-38.4,-308.5]],road:14},
 /* Northeast Ohio. tall: not as high as the others, because it is so much wider */
 DUNKLUMP:{land:'RIVER',lv:15,out:[9,18],at:[[-102,-75]],road:12,wet:1,deep:1.7,steep:.46},
 DAMNIT:{land:'RIVER',lv:15,out:[18,6],at:[[-112,-64]],road:12},
 PECKERHEAD:{land:'MEADOW',lv:14,out:[6,19],at:[[83,104]],road:12},
 NUTSACKER:{land:'SQUIRE',lv:13,out:[8,18],at:[[60,300]],road:12},
 ABYSMAL:{land:'WASTES',lv:17,at:[[282,-10]],road:7,tall:2.6},
 HICCENTAUR:{land:'PEAK',lv:22,at:[[-100,-310]],road:12},
 RETCHARD:{land:'PEAK',lv:21,out:[5.5,13],at:[[-30,-285]],road:12},
 ZEPPELOAF:{land:'PEAK',lv:21,out:[9,17],at:[[-120,-320]],road:12}};
export const TALL=3.4,NEED=1.8,FIRM=1.6,DRAW=150,AWAY=190,LEASH=45,LOSES=30,BACK=3;
const LANDS=['MEADOW','SQUIRE','HOLLOW','WASTES','SHORE','GLOOM','PEAK','RIVER'],EARLY=['wake','berries','starter','meadow'],DAWN=5.5,OWN=['spark','rock','water','spark','leaf','petal'],IDS=Object.keys(BIGS);
export const inHours=(sp,h)=>{const o=BIGS[sp].out;return!o||(o[0]<o[1]?h>=o[0]&&h<o[1]:h>=o[0]||h<o[1])};
/* K: what wild.js lends: list, spawn, remove, bolt, go, stop, face, anim, fight, spotted, talk, fx, snd, blocked, isKin, trot, kinLead, inView, setLight, note, quiet, lesson */
export function createBig(G,K){
 const v=new THREE.Vector3(),zone={x:0,z:0,r:40,big:1},sin=Math.sin,cos=Math.cos,R=Math.random;let now=null,slow=0,keep=null,warmed='',spots={},plan=null,fresh=0,forced=null,key='',wait=0;const marks=[],bombs=[];
 const own=()=>{const d=G.save.d;let o=d.big;if(!o||typeof o!=='object'||Array.isArray(o))o=d.big={};for(const k of['lit','lost','seen'])if(!o[k]||typeof o[k]!=='object')o[k]={};return o};
 const day=()=>{const s=G.sky;return(s.hour<DAWN?-1:0)+(s.day||1)},P=()=>G.player;

 /* ---- where: the place in the table, or the nearest open, level ground to it ---- */
 function good(x,z,D,room){const W=G.world,g=W.heightAt(x,z),L=W.waterAt(x,z);if(D.wet?L===null||L-g>(D.deep||1.3)||L-g<.35:L!==null)return false;if(steep(G,x,z)>(D.steep||.3)||nearHome(x,z)||inArena(x,z,8)||roadDist(x,z)<D.road||!W.free(x,z,room))return false;
  for(const p of POSTS)if(Math.hypot(x-p.x,z-p.z)<20)return false;for(const k in SPOTS)if(Math.hypot(x-SPOTS[k][0],z-SPOTS[k][1])<14)return false;
  /* not on a light trail, and well away from the first lesson */
  for(const t of G.finds&&G.finds.trails||[])for(const p of t.P||[])if(Math.abs(p.x-x)<6&&Math.abs(p.z-z)<6)return false;if(D.land==='MEADOW'){const l=K.lesson();if(l&&Math.hypot(l.x-x,l.z-z)<46)return false}
  for(let a=0;a<6.28;a+=.785)if(Math.abs(W.heightAt(x+sin(a)*room,z+cos(a)*room)-g)>room*(D.steep?.62:.42)||!D.wet&&W.waterAt(x+sin(a)*room,z+cos(a)*room)!==null)return false;return true}
 /* how well it can be seen from the road there: lines that no trunk, crown, tall grass or hill is in the way of */
 function shown(x,z,E,T,Q){let n=0;const H=G.world.heightAt,y=H(x,z)+1.5;for(const[ex,ez]of E){const dx=x-ex,dz=z-ez,l=Math.hypot(dx,dz);if(l>46)continue;const ey=H(ex,ez)+2.6;let ok=1;for(const t of T){const k=((t.pos.x-ex)*dx+(t.pos.z-ez)*dz)/(l*l);if(k<=.05||k>=.97)continue;const q=Math.hypot(ex+dx*k-t.pos.x,ez+dz*k-t.pos.z);if(q<.7||q<(t.kind==='tree'?2:1.4)*(t.s||1)){ok=q<.7?0:.4;if(!ok)break}}
   if(ok)for(const p of Q){const k=((p.x-ex)*dx+(p.z-ez)*dz)/(l*l);if(k>.1&&k<.97&&Math.hypot(ex+dx*k-p.x,ez+dz*k-p.z)<p.r)ok*=.5}if(ok)for(let i=1;i<4;i++){const k=i/4;if(H(ex+dx*k,ez+dz*k)>ey+(y-ey)*k-.2){ok=0;break}}n+=ok*(1.5-l/36)}return n}
 /* the table first. Only when something has grown or been built there does it look round for the next best */
 function open(x,z,D){if(good(x,z,D,3.2))return{x,z};const near=(o,r)=>Math.hypot((o.pos||o).x-x,(o.pos||o).z-z)<r,E=[],T=(G.flora.nodes||[]).filter(o=>(o.kind==='tree'||o.kind==='rock'||o.kind==='bush')&&o.alive!==false&&near(o,64)),Q=(G.flora.patches||[]).filter(o=>near(o,64));if(D.show)for(const L of ROADS)for(let i=1;i<L.length;i++){const[ax,az]=L[i-1],[bx,bz]=L[i],n=Math.ceil(Math.hypot(bx-ax,bz-az)/10);for(let k=0;k<n;k++){const p={x:ax+(bx-ax)*k/n,z:az+(bz-az)*k/n};if(near(p,60))E.push([p.x,p.z])}}
  for(const room of[3.6,2.6,1.8]){let best=null,bs=-1;for(let r=0;r<(D.show||17);r+=2.2)for(let i=0,n=r?Math.ceil(r*2):1;i<n;i++){const a=i/n*6.283,X=x+sin(a)*r,Z=z+cos(a)*r;if(!good(X,Z,D,room))continue;/* the others like it open: as few trees round it as there may be, and not far off */const s=D.show?shown(X,Z,E,T,Q):9-r*.09-T.reduce((n,t)=>{const q=Math.hypot(t.pos.x-X,t.pos.z-Z);return n+(q<11?(t.kind==='tree'?1:.3)*(1-q/11):0)},0);if(s>bs){bs=s;best={x:X,z:Z,s}}}if(best)return best}return null}
 const siteOf=sp=>{if(spots[sp]!==undefined)return spots[sp];const D=BIGS[sp];let L=(D.way||D.at).map(p=>open(p[0],p[1],D)).filter(Boolean);return spots[sp]=L.length?L:null};
 /* its yaw when it lies: long side and belly to the nearest road, so that is what you see from there */
 function broad(x,z){let m=1e9,X=0,Z=0;for(const L of ROADS)for(let i=1;i<L.length;i++){const[ax,az]=L[i-1],[bx,bz]=L[i],dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<m){m=d;X=ax+dx*t;Z=az+dz*t}}return Math.atan2(X-x,Z-z)-1.75}

 /* ---- who is out today ---- */
 const of=land=>IDS.filter(s=>BIGS[s].land===land),gone=(o,s,d)=>o.lost[s]!==undefined&&d<o.lost[s]+BACK;
 /* the kinds of a land that have not seen the light. When none are left, one land a day gets a visit, by day number */
 function pick(land,h=G.sky.hour,d=day()){const o=own(),all=of(land);let L=all.filter(s=>o.lit[s]===undefined);if(!L.length&&LANDS[((d%LANDS.length)+LANDS.length)%LANDS.length]===land)L=all.filter(s=>o.lit[s]!==d);const turn=all.some(s=>o.lit[s]===undefined)?d:Math.floor(d/LANDS.length);L=L.filter(s=>!gone(o,s,d)&&inHours(s,h));return L.length?L[((turn%L.length)+L.length)%L.length]:null}
 const quietAt=(x,z)=>{const g=G.finds&&G.finds.gathering;for(const q of K.quiet)if(!q.big&&(x-q.x)**2+(z-q.z)**2<q.r*q.r)return false;return!(g&&Math.hypot(g.x-x,g.z-z)<45)&&!(G.world.dome&&G.world.dome.bars(x,z))};
 function placeFor(sp){const D=BIGS[sp],S=siteOf(sp),A=G.guardians;if(!S)return null;if(D.land==='MEADOW'&&EARLY.includes(G.save.d.quest))return null;if(A){if(A.event)return null;const t=A.today;if(t&&GUARDIANS.some(g=>g.sp===t&&g.region===D.land))return null}
  if(D.way)return S.every(s=>quietAt(s.x,s.z))?S[0]:null;for(const s of S)if(quietAt(s.x,s.z))return s;return null}
 /* every half second: what could be out, the nearest first. Also what the map may show */
 function look(){plan=null;let bd=1e9;const p=P().pos,o=own();marks.length=0;let k='';if(EARLY.slice(0,3).includes(G.save.d.quest)){key=k;return}for(const land of LANDS){const sp=pick(land),s=sp&&placeFor(sp);if(!s)continue;const d=Math.hypot(s.x-p.x,s.z-p.z);if(d<bd){bd=d;plan={sp,x:s.x,z:s.z,land,d}}
   if(o.seen[sp]&&!o.lit[sp]){const w=now&&now.sp===sp?now:null;marks.push({kind:'big',sp,x:w?w.bg.home.x:s.x,z:w?w.bg.home.z:s.z,color:TYPES[spOf(sp).t[0]].c});k+=sp}}key=k}

 /* ---- the body ---- */
 const LIES={/* z: rolled onto its side. up: metres. b: extra turns of the bones. h: how high it is then */
  FERNHOWL:{clip:'sleep',z:.16,up:-.08,h:.62,b:{neck:[1.02,.5,0],head:[-.62,.5,.1],tail1:[.8,-1,0],tail2:[.38,-.9,0],tail3:[.26,-.6,0]}},MOSSCANO:{clip:'sleep',z:0,up:0,h:.86,b:{}},MELONARCH:{clip:'curl',z:0,up:0,h:.72,b:{}},LILYTIDE:{clip:'curl',z:0,up:0,h:.8,b:{}},DUNKLUMP:{clip:'sleep',z:0,up:0,h:.72,b:{}},ABYSMAL:{clip:'sleep',z:0,up:0,h:.5,b:{}},HICCENTAUR:{clip:'sleep',z:0,up:0,h:.62,b:{}},'':{clip:'sleep',z:0,up:0,h:.8,b:{}}};
 function dress(w){const m=w.model,b=w.bg,mat=m.mesh.material,B={};for(const q of m.mesh.skeleton.bones)B[q.name]=q;b.bones=B;b.L=LIES[w.sp]||LIES[''];b.wink=new THREE.Vector3(1,1,0);
  /* one eye at a time: the same shader with a lid for each side */
  const was=mat.onBeforeCompile;mat.onBeforeCompile=(s,r)=>{was.call(mat,s,r);const A='uniform float uFlashK',C='lid=clamp(uFace.x,0.,1.);',f=s.fragmentShader;if(!f.includes(A)||!f.includes(C))return;s.uniforms.uWink={value:b.wink};s.fragmentShader=f.replace(A,'uniform vec3 uWink;'+A).replace(C,'lid=clamp(mix(uFace.x,side>0.?uWink.x:uWink.y,uWink.z),0.,1.);')};mat.customProgramCacheKey=()=>'buddy3wink';
  const up=m.update;m.update=dt=>{up(dt);shape(w,dt)};
  /* the shader is made ready before anybody sees it, so nothing stutters */
  const r=m.root,g=G.renderer,old=g.getRenderTarget();r.visible=false;b.shy=1.2;try{if(G.sky.post)g.setRenderTarget(G.sky.post.main);g.compile(r,G.camera,G.scene);b.prog=g.properties.get(mat).currentProgram}catch(e){}g.setRenderTarget(old)}
 function shape(w,dt){const b=w.bg,r=w.model.root,L=b.L;if(w.gone)return;if(b.shy>0&&((b.shy-=dt)<=0||!b.prog||!b.prog.isReady||b.prog.isReady())){b.shy=0;b.prog=null}r.visible=!(b.shy>0)&&!b.hide;const calm=w.state==='calm',lie=b.lie&&!calm&&w.state!=='fight'?1:0;b.k=damp(b.k,lie,lie?2.6:4.5,dt);if(b.k<.002)b.k=0;const k=b.k*b.k*(3-2*b.k);
  r.rotation.order='YXZ';r.rotation.z=L.z*k;r.rotation.x=0;if(b.fwd){r.position.x+=sin(w.yaw)*b.fwd;r.position.z+=cos(w.yaw)*b.fwd}if(k){r.position.y+=L.up*k;for(const n in L.b){const q=b.bones[n],a=L.b[n];if(q){q.rotation.x+=a[0]*k;q.rotation.y+=a[1]*k;q.rotation.z+=a[2]*k}}
   /* legs that run in its sleep */if(b.tw>0){b.tw-=dt;const q=Math.min(1,b.tw*3)*k;for(const[n,i]of[['legFL',0],['legFR',2.2],['legBL',3.6],['legBR',1.1],['shinFL',.8],['shinFR',3]]){const e=b.bones[n];if(e)e.rotation.x+=sin(b.tw*17+i)*.42*q}}}
  if(calm){r.rotation.z=0;b.wink.z=0;return}
  /* breathing you can see from the road: in quickly, out slowly */
  b.br=(b.br+dt/(b.fast?1.6:4.4))%1;const u=b.br<.38?b.br/.38:1-(b.br-.38)/.62,q=u*u*(3-2*u)*k*(L.breath||.12);const s=b.sz;r.scale.set(s*(1+q*.35),s*(1+q-k*.03),s*(1+q*.2));
  w.height=w.H*(1-(1-L.h)*k);
  /* the eye */
  b.lid=damp(b.lid,b.eye?.10:1,b.eye?7:4,dt);b.wink.z=k>.5?1:Math.max(0,b.wink.z-dt*4);b.wink.y=1;b.wink.x=b.lid;const U=w.model.mesh.material.U;if(b.eye&&k>.5){const p=P().pos,a=clamp(angDiff(w.yaw,Math.atan2(p.x-w.pos.x,p.z-w.pos.z)),-1,1);b.gz=damp(b.gz,b.eyeT>1.5?sin(b.t*5)*.4:a*.42,8,dt);U.uGaze.value.set(b.gz,.1,b.eyeT>1.7?.55:.9)}}

 /* ---- in and out of the world ---- */
 function put(sp,x,z,o={}){const D=BIGS[sp],s=spOf(sp),w=K.spawn(sp,D.lv,x,z,{dark:1,big:1,scale:(D.tall||TALL)/s.h}),d=day();if(!w)return null;w.big=1;w.needK=NEED;w.firm=FIRM;w.hp=w.maxHp=w.stats.hp=w.stats.hp*2;w.temper='fierce';w.H=D.tall||TALL;w.gather=null;
  w.bg={D,sp,home:{x,z},yaw0:broad(x,z),mode:'self',lie:0,k:0,br:R(),fast:0,tw:0,lid:1,eye:0,eyeT:0,gz:0,sz:1,fwd:0,t:0,step:0,backT:0,awake:0,kin:0,tired:0,m:{},force:!!o.force,wp:0};w.act='big';w.t=99;w.yaw=w.bg.yaw0;w.model.root.rotation.y=w.yaw;dress(w);
  if(keep&&keep.sp===sp&&keep.day===d&&!o.force){w.hp=Math.max(1,w.maxHp*keep.hp);if(keep.light>0)K.setLight(w,keep.light)}now=w;const M=moods[sp];M.begin&&M.begin(w);
  zone.x=x;zone.z=z;if(!K.quiet.includes(zone))K.quiet.push(zone);G.emit('big',{on:true,sp});return w}
 function leave(){const i=K.quiet.indexOf(zone);if(i>=0)K.quiet.splice(i,1);for(const q of bombs)q.mark&&q.mark.cancel&&q.mark.cancel();bombs.length=0;const w=now;now=null;forced=null;if(w){moods[w.sp].end&&moods[w.sp].end(w);G.emit('big',{on:false,sp:w.sp})}}
 function away(){const w=now;if(!w)return;keep={sp:w.sp,day:day(),light:w.light,hp:w.hp/w.maxHp};leave();if(!w.gone)K.remove(w)}
 function tick(dt){look();const p=P().pos,w=now;if(w){if(w.gone){leave();return}if(w.state==='calm'||w.state==='fight'||w.bg.force)return;const d=dist2(w.pos,p),seen=K.inView(w.pos.x,w.pos.z);
    if(d>AWAY)return away();const ok=pick(w.bg.D.land)===w.sp&&!!placeFor(w.sp);if(!ok&&w.state!=='alert'&&(d>120||d>32&&!seen))away();return}
  if(!plan||plan.d>DRAW||G.battle&&G.battle.guardian){wait=0;return}
  /* never out of thin air in front of you */
  const seen=K.inView(plan.x,plan.z);wait+=dt;if(!(plan.d>95||!seen&&plan.d>16||fresh>0&&plan.d>9||wait>20&&plan.d>45))return;
  if(warmed!==plan.sp){warmed=plan.sp;G.creatures.warm([plan.sp]);return}put(plan.sp,plan.x,plan.z)}

 /* ---- what it does ---- */
 const X={G,K,P,day,own,
  lie(w,on){const b=w.bg;if(on){if(!b.lie){b.lie=1;w.animT=0}if(w.speed<.25&&w.model.clip!==b.L.clip)w.model.play(b.L.clip)}else if(b.lie){b.lie=0;b.eye=0;w.model.play('')}},
  away:(w,x=w.bg.home.x,z=w.bg.home.z)=>Math.hypot(w.pos.x-x,w.pos.z-z),
  /* a point on it: f metres ahead, u of its height up */
  at:(w,f=0,u=.5)=>v.set(w.pos.x+sin(w.yaw)*f,w.pos.y+w.height*u,w.pos.z+cos(w.yaw)*f),
  puff(w,kind,f,u,n,color,size=1.6){if(w.d<90)K.fx('burst',kind,X.at(w,f,u),{n,color,size})},
  mote(x,y,z,vx,vy,vz,life,s0,s1,wob,kind,color,add){G.creatures.motes.emit(x,y,z,vx,vy,vz,life,s0,s1,wob,kind,color,add)},
  /* loud things are heard further than small ones: it sounds from the same side, only nearer */
  loud(name,w,vol=1,rate=1){const p=P().pos,d=w.d||0,k=d>26?26/d:1;if(d<130)G.audio.play&&G.audio.play(name,{pos:{x:p.x+(w.pos.x-p.x)*k,y:p.y,z:p.z+(w.pos.z-p.z)*k},vol,rate})},
  cry(w,mood,vol=1.2,rate=.8){const p=P().pos,d=w.d||0,k=d>26?26/d:1;if(d<130&&G.audio.voice)G.audio.voice(w.sp,mood,{pos:{x:p.x+(w.pos.x-p.x)*k,y:p.y,z:p.z+(w.pos.z-p.z)*k},vol,rate,dark:(1-w.light)*.6})},
  shake(w,k,r=26){if(w.d<r)K.fx('shake',k*(1-w.d/r*.7))},
  /* when it roars, everybody small has somewhere else to be */
  scatter(w,r=30){for(const o of K.list)if(o!==w&&!o.guardian&&!o.minion&&!o.staged&&!o.big&&o.state!=='calm'&&o.state!=='flee'&&dist2(o.pos,w.pos)<r)K.bolt(o,4.5)},
  roar(w){X.scatter(w);w.model.play('roar');w.animT=1.4;w.sign='warn';X.cry(w,'angry',1.6,.7);X.loud('growl',w,1.2,.6);X.shake(w,.55);K.fx('ring',w.pos,{color:'#fff0c0',r:9,t:.7});X.puff(w,OWN[w.types[0]],1.2,.5,22);X.puff(w,'dust',0,.05,16,null,2)},
  /* a place that is about to be a bad one: a shape on the ground, then f, then it hurts who still stands there. Out of a fight only */
  bomb(w,x,z,r,t,o={}){const y=G.world.groundAt(x,z,G.world.heightAt(x,z)+1);const q={w,x,y,z,r,t,o,mark:G.fx.telegraph?G.fx.telegraph({kind:'circle',pos:new THREE.Vector3(x,y,z),r,t,color:o.color||'#ff5630'}):null};bombs.push(q);return q},
  back(w,cool=4){settle(w,cool)},
  stand(w){return w.d<19&&!P().dead}};
 const moods=createMoods(X);
 function boom(dt){for(let i=bombs.length-1;i>=0;i--){const q=bombs[i];if(q.w.gone||q.w.state==='calm'||q.w.state==='fight'&&!q.o.fight){q.mark&&q.mark.cancel();bombs.splice(i,1);continue}if((q.t-=dt)>0)continue;bombs.splice(i,1);q.o.f&&q.o.f(q);const p=P().pos;if(q.o.dmg&&Math.hypot(p.x-q.x,p.z-q.z)<q.r+.25&&Math.abs(p.y-q.y)<2.4&&!(q.o.low&&p.y-G.world.heightAt(p.x,p.z)>.7))P().hurt(q.o.dmg,{x:q.x,z:q.z})}}
 function settle(w,cool){const b=w.bg;w.state='roam';w.act='big';w.t=99;w.sign=null;w.awareness=Math.min(w.awareness,.2);w.cool=Math.max(w.cool,cool);w.familiar=0;w.turn=0;w.stuck=0;w.caught=0;w.hopTo=0;w.flying=false;w.shutT=0;b.eye=0;b.awake=0;b.fast=0;b.mode='back';b.backT=0;b.step=0}
 /* it has felt or heard something: the eye */
 function peep(w,t=2){const b=w.bg,first=!b.eye;b.eye=1;b.eyeT=Math.max(b.eyeT,t);if(w.state==='sleep')w.state='roam';w.act='big';w.sign='notice';if(first){if(b.lie){X.cry(w,'ask',.6,.7);X.loud('notice',w,.5,.7);const e=b.bones.head;if(e){e.getWorldPosition(v);X.mote(v.x,v.y+.25,v.z,0,0,0,.5,.9,.1,.0,2,'#fff2b0',1)}}else{w.model.play('notice');w.animT=.9;K.talk(w,'ask','notice')}G.emit('notice',{wild:w})}}
 /* ten times a second, once its awareness is known */
 function felt(w){const b=w.bg,a=w.awareness;if(w.state!=='roam'&&w.state!=='sleep'||b.mode==='back'&&w.cool>0)return;if(a>=1){if(w.cool<=0)K.spotted(w)}else if(a>=.4)peep(w,b.eye?0:2);else if(a<.25&&b.eye&&b.eyeT<=0){b.eye=0;w.sign=null}}
 /* it knows. Everything takes three seconds from here, and all of it can be walked away from */
 function wake(w){const b=w.bg;b.usual=0;w.state='alert';w.act='bigwake';w.sign='spotted';w.awareness=1;w.hopTo=0;b.step=0;b.wakeT=0;b.eye=1;b.fast=1;moods[w.sp].up&&moods[w.sp].up(w)}
 function waking(w,dt,d){const b=w.bg,t=b.wakeT+=dt,M=moods[w.sp];if(M.wake){const r=M.wake(w,dt,t,d);if(r==='fight')return start(w);if(r==='back')return settle(w,5);if(r==='self')w.act='big';if(r!==false)return;if(!b.usual){b.usual=1;b.wakeT=0;b.step=0}}
  K.stop(w,dt);const t2=b.wakeT,once=n=>{if(b.step>=n)return false;b.step=n;return true};if(once(1)){w.model.play('notice');w.animT=.8;X.lie(w,false);X.puff(w,OWN[w.types[0]],0,.4,14);X.puff(w,'dust',0,.1,10)}
  if(t2>.35)K.face(w,P().pos,dt,4);if(t2>1&&once(2))X.roar(w);if(t2>2.45&&once(3)){w.model.play('windup');X.puff(w,'dust',-1,.05,10)}if(t2>1.2&&d>24)return settle(w,4);if(t2>=3)return X.stand(w)?start(w):settle(w,5)}
 function start(w){w.bg.mode='self';X.lie(w,false);w.bg.fast=0;X.scatter(w);K.fight(w);/* on a phone the camera keeps hold of the big one */const p=P();if(G.input.device==='touch'&&(!p.locked||p.autoLocked)&&!p.aim.active){p.locked=w;p.autoLocked=true}}
 function run(w,dt,d){const b=w.bg,M=moods[w.sp];b.t+=dt;if(b.eyeT>0)b.eyeT-=dt;if(b.tired>0)b.tired-=dt;
  if(w.state==='alert'){if(w.act!=='bigwake')wake(w);return waking(w,dt,d)}if(w.state!=='sleep')w.state='roam';
  /* you are one of the family: it gets up and trots along, twice your size, thinking nothing of it */
  if(K.isKin(w)&&!(b.tired>0)&&(d<11||K.kinLead()===w)){if(!b.kin){b.kin=1;w.state='roam';w.sign=null;M.up&&M.up(w);X.lie(w,false);w.model.play('happy');w.animT=1.35;X.cry(w,'happy',1,.8)}w.shutT=0;if(X.away(w)>70){b.tired=20;return settle(w,2)}if(K.kinLead()===w)return K.trot(w,dt);K.stop(w,dt);K.face(w,P().pos,dt,3);return}
  if(b.kin){b.kin=0;settle(w,3)}
  if(b.mode==='back'){w.state='roam';X.lie(w,false);b.backT+=dt;const q=X.away(w);if(q<1.5||b.backT>26&&!K.inView(w.pos.x,w.pos.z)){if(q>4){w.pos.x=b.home.x;w.pos.z=b.home.z;w.pos.y=G.world.heightAt(w.pos.x,w.pos.z)}b.mode='self';b.step=0;w.stuck=0;w.turn=0}else{if(w.stuck>9){w.stuck=0;w.turn=0}K.go(w,b.home.x,b.home.z,q>16?5:2.6,dt);return}}
  /* awake, it stops and turns its head */
  if(b.eye&&!b.lie&&!M.busy){K.stop(w,dt);if(b.eyeT<1.2)K.face(w,P().pos,dt,1.4);return}
  M.self(w,dt,d)}
 /* it is big: you walk round it, not through it */
 function solid(w,dt){const p=P(),q=p.pos,dy=q.y-w.pos.y;if(p.dead||w.hop>1.1||dy>w.height*.8||dy<-2||w.state==='calm'||w.bg.shy>0)return;const b=w.bg,r=w.radius*(w.bg.wide||.58)+p.radius;let hit=false;for(const f of b.lie&&b.L.z?[-1.25,.1,1.35]:[0]){const x=w.pos.x+sin(w.yaw)*f,z=w.pos.z+cos(w.yaw)*f,dx=q.x-x,dz=q.z-z,m=Math.hypot(dx,dz);if(m<r&&m>.01){const k=(r-m)/m*Math.min(1,dt*14);q.x+=dx*k;q.z+=dz*k;hit=true}}if(hit)G.world.collide(q,p.radius)}
 function update(dt){if(fresh>0)fresh-=dt;if((slow-=dt)<=0){slow=.5;tick(.5)}boom(dt);const w=now;if(!w)return;if(w.gone)return leave();const b=w.bg,d=w.d;if(w.state==='calm'){moods[w.sp].far&&moods[w.sp].far(w,dt,d);return}
  const o=own();if(!o.seen[w.sp]&&d<60&&K.inView(w.pos.x,w.pos.z)&&!(b.shy>0)){o.seen[w.sp]=1;o.day=day()}
  if(d<90&&d>36&&G.flora.bend)G.flora.bend(w.pos,w.radius*1.5+.5);
  zone.x=w.pos.x;zone.z=w.pos.z;if(w.state!=='eat')solid(w,dt);if(moods[w.sp].far)moods[w.sp].far(w,dt,d);
  /* it goes no further than this for anybody */
  if(w.state==='fight'&&(X.away(w)>LEASH||d>LOSES)){w.fought=0;settle(w,6)}}
 /* ---- lit, lost ---- */
 const best=()=>{let m=1;for(const b of G.save.d.party.concat(G.save.d.box))m=Math.max(m,b.lv||1);return m};
 function won(w){const o=own();o.lit[w.sp]=o.day=day();delete o.lost[w.sp];keep=null}
 G.on('lostBuddy',({wild:w})=>{if(!w||!w.big||!w.bg)return;const o=own();o.lost[w.sp]=o.day=day();keep=null;if(now===w)leave()});
 const reset=()=>{for(const q of bombs)q.mark&&q.mark.cancel&&q.mark.cancel();bombs.length=0;if(now)leave();keep=null;plan=null;spots={};slow=0;fresh=1.5;marks.length=0;key=''};
 return{BIGS,MOODS:moods,marks,bombs,get key(){return key},get now(){return now&&!now.gone?now:null},get today(){const w=now;if(w&&!w.gone&&w.state!=='calm')return{sp:w.sp,x:w.pos.x,z:w.pos.z,land:w.bg.D.land};return plan?{sp:plan.sp,x:plan.x,z:plan.z,land:plan.land}:null},
  lit:sp=>own().lit[sp]!==undefined,pick,siteOf,placeFor,update,run,felt,wake,peep,settle,won,reset,jumped(){fresh=1;slow=0},
  /* what level it is when it is yours: its own, but never more than three above your best */
  joinLevel:w=>Math.min(w.lv,Math.max(GROW_AT,best()+3)),
  /* up and angry it takes only half your light: soften it first. The shy and the curious ones stay as easy as they were */
  thick:w=>w.state==='alert'&&w.act==='bigwake'&&!(moods[w.sp].gentle&&!w.bg.usual)?.5:1,
  plain:w=>{const M=moods[w.sp];M.plain&&M.plain(w)},
  force(sp,o={}){if(!BIGS[sp])return null;if(now)away();const s=o.at?{x:o.at[0],z:o.at[1]}:(siteOf(sp)||[{x:BIGS[sp].at[0][0],z:BIGS[sp].at[0][1]}])[0];keep=null;return put(sp,s.x,s.z,{force:o.keep!==false})}}}
