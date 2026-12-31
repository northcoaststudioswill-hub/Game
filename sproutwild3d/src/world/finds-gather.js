/* A GATHERING: some mornings one ordinary kind meets at an open spot. Four at a time, eight in all, under a slow wheel of petals.
   It stays until you sleep or two days pass, and missing it costs nothing. Guardian kinds never gather. */
import {THREE,part,merge} from '../core/kit.js';import {sp as spOf,TYPES,WILDS,GUARDIANS} from '../core/data.js';import {LAMP} from './terrain-paint.js';import {isOut} from '../play/wild-sense.js';
export const RING=6.2,HIGH=15,MOST=16;
/* open, level ground, well away from roads, homes, posts and arenas; found by script, checked again before use */
export const SITES={MEADOW:[[-53,163],[-47,66],[20,191]],SQUIRE:[[78,260],[-13,227],[-65,273]],HOLLOW:[[165,197],[290,159],[149,74],[242,218]],WASTES:[[396,-150],[334,-172],[336,-15]],SHORE:[[-347,-34],[-309,-103],[-347,-144],[-359,60]],GLOOM:[[221,-357],[173,-223],[283,-258]],PEAK:[[-24,-275],[-121,-281]]};
const NEVER=new Set(GUARDIANS.map(g=>g.sp).concat('LANTERNWISP','NEIGHSAYER','HAGWASH','SOURPUFF','HONKOLITH','CODPIECE','RIVETROUT')); /* the wisp, the horse and the hag only walk at night, and these are mornings; a cat does not do things in groups; nobody can put eight HONKOLITHs in a ring; the last two want a river */
export const kindsOf=id=>(WILDS[id]?WILDS[id].t:[]).map(t=>t[0]).filter(s=>!NEVER.has(s));
/* one cupped petal: round shoulders, a notch at the tip, folded along the middle. Drawn on both sides */
function leaf(){const E=[[0,-.9],[.3,-.45],[.55,.1],[.52,.6],[.24,.95],[0,.78],[-.24,.95],[-.52,.6],[-.55,.1],[-.3,-.45]],p=[],up=(x,z)=>x*x*.55+z*z*.18-.1;for(let i=0;i<E.length;i++){const a=E[i],b=E[(i+1)%E.length],m=[0,-.12,.15],A=[a[0],up(a[0],a[1]),a[1]],B=[b[0],up(b[0],b[1]),b[1]];p.push(...m,...A,...B,...m,...B,...A)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
export function createGather(G,W,F){
 const mine=[],v=new THREE.Vector3(),R=Math.random,zone={x:0,z:0,r:42};let wheel=null,fall=0,tick=0,hopT=0,shownSp='';
 const cur=()=>F.own().gather||null,view={sp:'',x:0,z:0,left:0};
 const day=()=>G.sky&&G.sky.day||1;
 const wildAt=(x,z)=>{for(const w of G.wild.list)if(w.gone===false&&Math.hypot(w.pos.x-x,w.pos.z-z)<1.6)return true;return false};
 /* petals: two rings of long soft petals round an open middle, a little tilted, all one mesh */
 function dress(sp){if(shownSp===sp&&wheel)return;shownSp=sp;const t=TYPES[spOf(sp).t[0]],P=[];if(wheel)wheel.geometry.dispose();
  /* its own colour, with blossom among it so that even a grey kind gets petals and not pebbles */
  const petal=(r,a,s,c,tilt,h)=>{P.push(part(leaf(),(x,y,z)=>z>.7?'#fffaf0':z<-.6?'#ffd36a':c,{p:[Math.sin(a)*r,h+Math.sin(a*3)*.6,Math.cos(a)*r],r:[tilt,a,.35],s:1.75*s}))},pink=['#ff9ccb','#ffc4dd'];
  for(let i=0;i<16;i++)petal(9.2,i/16*6.283,1.5,i%4===3?pink[0]:i%2?t.c:t.l,-.3,0);for(let i=0;i<11;i++)petal(5.8,i/11*6.283+.2,1.25,i%3===2?pink[1]:i%3?t.l:t.c,.35,1.1);for(let i=0;i<6;i++)petal(2.7,i/6*6.283+.5,.95,i%2?t.c:pink[1],.7,2);
  const g=merge(P);if(!wheel){wheel=new THREE.Mesh(g,LAMP);wheel.name='petals';wheel.visible=false;G.scene.add(wheel)}else wheel.geometry=g}
 const quiet=on=>{const q=G.wild.quiet;if(!q||!q.push)return;const i=q.indexOf(zone);if(on&&i<0)q.push(zone);if(!on&&i>=0)q.splice(i,1)};
 /* a place in one region that is still open today (nothing built or grown there) */
 function siteIn(id){const L=SITES[id]||[],k=Math.floor(R()*L.length);for(let i=0;i<L.length;i++){const[x,z]=L[(i+k)%L.length];let ok=W.waterAt(x,z)===null&&!(W.dome&&W.dome.bars(x,z));for(let a=0;ok&&a<6.28;a+=.52)if(W.free&&!W.free(x+Math.sin(a)*RING,z+Math.cos(a)*RING,.9))ok=false;if(ok)return[x,z]}return null}
 function begin(o={}){end(true);const d=G.save.d;let ids=o.region?[o.region]:Object.keys(SITES).filter(id=>d.regions[id]&&kindsOf(id).length);while(ids.length){const id=ids.splice(Math.floor(R()*ids.length),1)[0],s=siteIn(id);if(!s)continue;const K=kindsOf(id),sp=o.sp&&!NEVER.has(o.sp)?o.sp:K[Math.floor(R()*K.length)],lv=WILDS[id].lv;
   F.own().gather={sp,x:s[0],z:s[1],region:id,lv:Math.round((lv[0]+lv[1])/2),left:8,big:1,day:day(),seen:0};start();G.emit('gathering',{on:true,sp,x:s[0],z:s[1]});return true}return false}
 function start(){const g=cur();if(!g)return;zone.x=g.x;zone.z=g.z;quiet(true);dress(g.sp);fall=0;hopT=0;const y=W.heightAt(g.x,g.z);wheel.position.set(g.x,y+HIGH,g.z);wheel.scale.setScalar(1);wheel.rotation.set(.13,0,.09)}
 function clear(){for(const w of mine)if(!w.gone&&w.state!=='calm')G.wild.remove(w);mine.length=0}
 /* they wander off by themselves: nothing vanishes while you look */
 function end(now){const g=cur();quiet(false);if(!g){if(now){mine.length=0;fall=0;if(wheel)wheel.visible=false}return}F.own().gather=null;for(const w of mine)if(!w.gone){w.gather=null;if(w.act==='ring'){w.act='look';w.t=1+R()*2}if(w.home)w.home.copy(w.pos)}mine.length=0;if(now&&wheel)wheel.visible=false;else fall=3.2;G.emit('gathering',{on:false,sp:g.sp,x:g.x,z:g.z});F.dirty()}
 function finish(g){const y=W.heightAt(g.x,g.z);F.snd('trail_end',{pos:v.set(g.x,y+2,g.z)});for(let i=0;i<5;i++){v.set(g.x+(R()-.5)*9,y+7+i*1.4,g.z+(R()-.5)*9);G.fx.burst&&G.fx.burst('petal',v,{n:16,color:TYPES[spOf(g.sp).t[0]].l,size:1.3})}
  G.ui&&G.ui.toast&&G.ui.toast('The whole gathering has seen the light.',{sp:g.sp});const b=G.battle&&G.battle.buddy;b&&b.model&&b.model.play&&b.model.play('happy');for(const s of G.sprouts.list||[])if(s.state==='follow'&&s.model.play)s.model.play('cheer');end(false)}
 /* ringed: one that was already won when the game was left, see wild.js */
 const one=w=>{const i=mine.indexOf(w),g=cur();if(i<0&&!(w.ringed&&g&&g.sp===w.sp))return;if(i>=0)mine.splice(i,1);if(!g)return;g.left--;view.left=g.left;if(w.tall)g.big=0;if(g.left<=0)finish(g)};
 G.on('calmed',o=>o&&one(o.wild));G.on('lostBuddy',o=>o&&one(o.wild));
 G.on('slept',()=>{if(cur())end(true)});
 /* when the list is full, send home the farthest plain wanderer that nobody is looking at */
 function room(){const L=G.wild.list,most=MOST+(L.some(w=>w.big)?1:0);/* the big one is not one of the sixteen */if(L.length<most)return true;const p=G.player.pos,c=G.camera,m=c.matrixWorld.elements;let b=null,bd=48;for(const w of L){if(w.guardian||w.big||mine.includes(w)||w===G.wild.first||w.state==='fight'||w.state==='calm'||w.light>0)continue;const dx=w.pos.x-p.x,dz=w.pos.z-p.z,d=Math.hypot(dx,dz);if(d>bd&&-(dx*m[8]+dz*m[10])<d*.5){bd=d;b=w}}if(b)G.wild.remove(b);return L.length<most}
 function add(g,near){const n=mine.length;let x=0,z=0,ok=false;const p=G.player.pos;for(let t=0;t<10&&!ok;t++){let a,r;if(near){a=Math.atan2(g.x-p.x,g.z-p.z)+(R()-.5)*(1.6+t*.4);r=RING+13+R()*4}else{a=(n/4+t*.02)*6.283+.4;r=RING}x=g.x+Math.sin(a)*r;z=g.z+Math.cos(a)*r;ok=W.waterAt(x,z)===null&&(!W.free||W.free(x,z,.8))&&(!W.slopeAt||W.slopeAt(x,z)<.8)&&!wildAt(x,z)}
  if(!ok||!room())return;const big=g.big&&!mine.some(w=>w.tall),w=G.wild.spawn(g.sp,g.lv+(big?2:0),x,z,{gather:{x:g.x,z:g.z,r:RING}});if(!w)return;w.tall=big?1:0;w.home&&w.home.set(g.x,0,g.z);if(!near)w.yaw=Math.atan2(x-g.x,z-g.z)+Math.PI/2;mine.push(w);if(near)G.fx.burst&&G.fx.burst('leaf',w.pos,{n:5})}
 /* the wild file walks them round when it knows how (w.gather). Until then, steer them from here */
 function steer(g,dt){hopT-=dt;const hop=hopT<=0;if(hop)hopT=4.4;for(const w of mine){if(w.gather||w.gone||w.state!=='roam'||w.sign==='notice'||w.cool>0||G.sky.isNight)continue;const a=Math.atan2(w.pos.x-g.x,w.pos.z-g.z)+.45;w.act='walk';w.t=3;w.goal.set(g.x+Math.sin(a)*RING,0,g.z+Math.cos(a)*RING);if(hop&&w.near)w.model.play('happy')}}
 return{begin,end,mine,SITES,cur,
  get info(){const g=cur();if(!g)return null;view.sp=g.sp;view.x=g.x;view.z=g.z;view.left=g.left;return view},
  reset(){clear();fall=0;if(wheel)wheel.visible=false;quiet(false);if(cur()){if(!spOf(cur().sp)||NEVER.has(cur().sp)||!(cur().left>0)||W.dome&&W.dome.bars(cur().x,cur().z))F.own().gather=null;else start()}},
  /* once each morning: always the day after the first Guardian, otherwise about one in two */
  morning(){const o=F.own(),D=day(),h=G.sky?G.sky.hour:8,d=G.save.d;const g=cur();if(g&&D-g.day>=2&&!mine.some(w=>!w.gone&&w.state==='fight'))end(false);if(o.day===undefined)o.day=D;if(D<=o.day||h<5.5||h>12)return;o.day=D;if(cur()||!(d.shown>0)||G.battle&&G.battle.active)return;const must=d.sigils.length>0&&!o.g1;if(must||R()<.5){if(begin()&&must)o.g1=1}},
  update(dt){if(fall>0&&wheel){fall-=dt;const k=1-Math.max(0,fall)/3.2;wheel.visible=fall>0;wheel.position.y-=dt*HIGH*.32;wheel.scale.set(1+k*.5,1,1+k*.5);wheel.rotation.y+=dt*(.5+k);if(fall<=0)wheel.visible=false}
   const g=cur();if(!g)return;/* RETCHLINGs leave at one, sharp */if(!isOut(g.sp,G.sky.hour)&&!mine.some(w=>w.state==='fight'||w.state==='calm'))return end(false);const p=G.player.pos,d=Math.hypot(p.x-g.x,p.z-g.z);wheel.visible=d<330;/* from far off it hangs a little larger and higher, so it shows over the trees */if(wheel.visible){const k=1+Math.max(0,d-40)*.0055;wheel.rotation.y+=dt*.16;wheel.scale.setScalar(k);wheel.position.y=W.heightAt(g.x,g.z)+HIGH+Math.max(0,d-40)*.045}if(d<130)steer(g,dt);
   if((tick-=dt)>0)return;tick=.4;
   for(let i=mine.length-1;i>=0;i--)if(mine[i].gone)mine.splice(i,1);
   if(d>150){if(mine.length)clear();return}
   if(!g.seen&&d<95){g.seen=1;F.snd('gather',{pos:v.set(g.x,p.y,g.z)});G.ui&&G.ui.toast&&G.ui.toast('A gathering of '+g.sp+'!',{sp:g.sp});F.dirty()}
   if(d<118&&G.playing){const want=Math.min(4,g.left);let live=0;for(const w of mine)if(w.state!=='calm')live++;let n=0;for(const w of mine)n+=w.state==='calm'?1:0;if(live<Math.min(4,want-n)){add(g,d<46)}}}}}
