/* G.scraps: DATA SCRAPS, scorched bits of the Data Center (docs/COMPUTER.md D2). They lie in the valley, fall out of Bottie's drones, turn up on the doormat after a favor, one sticks in the tower.
   Nobody knows what is on one until it is plugged in at the desk. The list and every word: scraps-list.js. The pictures: scraps-pics.js. The screen: ui/ui-desk.js.
     have(n) · give(n,{quiet}) -> bool · plug(n) -> its row {n,what,id,new}, or null · list the ones he has: [{n,what,id,seen}] · total how many there are for him · waiting how many are not plugged in yet, ready moves with them
     state(n) of a move: 'wait' (the phone cannot do that yet) | 'half' | 'ready' | 'done' · install(n) -> Promise<bool>, his hands in the room · boxes ids of little games he has put together · where() a place name with one still in it, or '' · half one line about the box that is nearest to whole, or ''
     hang(id) -> 'wall' | 'later' | 'done' · hung(id) · pics (scraps-pics.js) · react(id) somebody has seen a picture of 'himself' · savDue · spots what lies there: [{n,pos}]
   Events: scrap{n,kind} he has it · plugged{n} for the first time · pictureSeen{id}
   Saved in d.scraps={v:1,got:{n:day},seen:{n:1},look:{p3:1},sav,dr: how many the drones have dropped, fav: how many came by the doormat, first}. */
import {THREE,part,merge,MAT,box} from '../core/kit.js';import {SCRAPS,PICS,SAY,MOVE} from './scraps-list.js';import {createPics} from './scraps-pics.js';
const N=SCRAPS.length,GREEN='#6dff9a',HOT='#ff9a3c',FAVORS=[1,3,5,7];
export function createScraps(G){
 const P=G.player,snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}},fx=(n,...a)=>{try{return G.fx[n]&&G.fx[n](...a)}catch(e){}},v=new THREE.Vector3(),pics=createPics(G);
 const D=()=>{const d=G.save.d;let o=d.scraps;if(!o||typeof o!=='object')o=d.scraps={v:1,got:{},seen:{},look:{},sav:0,dr:0,fav:0};for(const k of['got','seen','look'])if(!o[k]||typeof o[k]!=='object')o[k]={};return o};
 const row=n=>SCRAPS[n-1],exists=n=>{const r=row(n);/* the guard at the gate may not be in this tree */return!!r&&!(r[0]==='pic'&&PICS[r[1]].see==='GVIR'&&!(G.town&&G.town.npcs.GVIR))};
 const has=n=>!!D().got[n];let spots=[],body=null,hot=null,off=[],stale=true,near=null,crackT=0,mat=0,dropped=null;
 /* ---- the thing itself: a burnt board as big as a tray (nobody finds one as big as a hand in this grass), gold teeth, one edge still glowing ---- */
 function build(){const a=[part(box(.46,.05,.34),'#4a5668'),part(box(.42,.012,.3),'#3a9078',{p:[0,.03,0]}),part(box(.42,.012,.3),'#3a9078',{p:[0,-.03,0]})],g=[];for(let i=0;i<7;i++)a.push(part(box(.035,.02,.07),'#e8c050',{p:[-.18+i*.05,.026,.165]}));for(const[x,z,w,d,c]of[[-.1,-.04,.13,.11,'#2a2e3c'],[.09,-.07,.09,.09,'#30344a'],[.1,.05,.12,.05,'#8a96a8']])a.push(part(box(w,.04,d),c,{p:[x,.05,z]}));
  for(const[x,z,r]of[[.2,-.13,.6],[.23,-.02,-.4],[-.2,-.15,.3]])a.push(part(box(.13,.07,.09),'#2c2430',{p:[x,.01,z],r:[.2,r,.3]}));for(const[x,z,w,r]of[[.225,-.06,.2,1.45],[.12,-.165,.2,.12],[-.1,-.172,.17,-.06]])g.push(part(box(w,.028,.022),'#ffffff',{p:[x,.036,z],r:[0,r,0]}));g.push(part(new THREE.OctahedronGeometry(.04,0),'#ffffff',{p:[.09,.09,-.07],s:[1,.5,1]}));for(let i=0;i<3;i++)for(const y of[.04,-.04])g.push(part(box(.13,.008,.014),'#ffffff',{p:[-.07+i*.06,y,.1-i*.06]}));
  /* it stands on one corner in the ground it burnt, and a few pixels of it have not come down yet */const T=new THREE.Matrix4().compose(new THREE.Vector3(0,.3,0),new THREE.Quaternion().setFromEuler(new THREE.Euler(1.02,.15,.32)),new THREE.Vector3(1.6,1.6,1.6));for(const q of a.concat(g))q.applyMatrix4(T);
  /* the burnt ground is a very low mound, so its edge always goes into the grass: a flat disc lay half under a slope and flickered */const burnt=new THREE.SphereGeometry(.95,13,3,0,Math.PI*2,0,Math.PI/2),bp=burnt.attributes.position;for(let i=0;i<bp.count;i++){const k=.92+.08*Math.sin((i%14%13+1)*2.7);bp.setXYZ(i,bp.getX(i)*k,bp.getY(i)*.17,bp.getZ(i)*k)}burnt.computeVertexNormals();a.push(part(burnt,'#54402e',{p:[0,-.075,0]}));for(const[x,z,r]of[[.4,.25,.09],[-.38,.3,.07],[-.3,-.34,.1],[.45,-.22,.06]])a.push(part(new THREE.IcosahedronGeometry(r,0),'#1a1418',{p:[x,r*.6,z]}));
  for(const[x,y,z,k]of[[.12,.86,.05,.075],[-.1,1.06,.0,.055],[.2,1.24,-.08,.045],[.02,1.46,.06,.032]])g.push(part(box(k,k,k),'#ffffff',{p:[x,y,z],r:[0,y*3,0]}));
  const ga=merge(a),gb=merge(g);body=new THREE.InstancedMesh(ga,MAT,N);hot=new THREE.InstancedMesh(gb,new THREE.MeshBasicMaterial({toneMapped:false}),N);for(const m of[body,hot]){m.frustumCulled=false;m.count=0;m.visible=false;m.name='scraps';G.scene.add(m)}body.castShadow=true}
 const Q=new THREE.Quaternion(),E=new THREE.Euler(),S1=new THREE.Vector3(1,1,1),C=new THREE.Color();
 /* a new hour, one picked up, a save loaded: what lies where */
 const out=()=>{const q=G.bond?G.bond.state!=='new':true;return q};let shown=false;
 function lay(){stale=false;if(!body)build();for(const f of off)f();off=[];spots=[];shown=out();if(shown)for(let n=1;n<=N;n++){const r=row(n);if(!Array.isArray(r[2])||has(n)||!exists(n))continue;const[x,z]=r[2];put(n,x,G.world.groundAt(x,z,G.world.heightAt(x,z)+.4),z)}if(dropped&&!has(dropped.n))put(dropped.n,dropped.x,dropped.y,dropped.z);
  spots.forEach((s,i)=>{const e=.7,H=G.world.heightAt,nx=H(s.pos.x-e,s.pos.z)-H(s.pos.x+e,s.pos.z),nz=H(s.pos.x,s.pos.z-e)-H(s.pos.x,s.pos.z+e);v.set(nx,2*e,nz).normalize();Q.setFromUnitVectors(UP,v).multiply(Q2.setFromEuler(E.set(0,s.n*2.1,0)));s.m=new THREE.Matrix4().compose(v.copy(s.pos),Q,S1)});seenK='';see()}
 /* thirty-seven of them lie all over the valley. Only the ones close enough to be more than a dot are drawn */
 let seenK='',seeT=0;const FAR=G.phone?75:110,inSight=[];function see(){const c=G.camera.position;let k='';inSight.length=0;for(const s of spots){const x=s.pos.x-c.x,z=s.pos.z-c.z;if(x*x+z*z<FAR*FAR){inSight.push(s);k+=s.n+','}}if(k===seenK&&k)return;seenK=k;inSight.forEach((s,i)=>{body.setMatrixAt(i,s.m);hot.setMatrixAt(i,s.m);hot.setColorAt(i,C.set(row(s.n)[0]==='move'?GREEN:HOT))});body.count=hot.count=inSight.length;body.instanceMatrix.needsUpdate=hot.instanceMatrix.needsUpdate=true;if(hot.instanceColor)hot.instanceColor.needsUpdate=true}
 const UP=new THREE.Vector3(0,1,0),Q2=new THREE.Quaternion();
 function put(n,x,y,z){const s={n,pos:new THREE.Vector3(x,y,z)};spots.push(s);off.push(G.interact.add({pos:s.pos,r:2.1,pri:.4,label:'Data scrap',when:()=>!has(n),fn:()=>pick(s)}))}
 function pick(s){if(has(s.n))return;P.model.play&&P.model.play('pluck');snd('scrap',{pos:s.pos});fx('burst','spark',v.copy(s.pos).setY(s.pos.y+.3),{color:row(s.n)[0]==='move'?GREEN:HOT,n:16,size:.8});give(s.n)}
 function give(n,{quiet}={}){const d=D();if(!row(n)||d.got[n])return false;d.got[n]=G.sky.day||1;stale=true;if(dropped&&dropped.n===n)dropped=null;G.emit('scrap',{n,kind:row(n)[0]});if(!quiet){const on=G.desk&&G.desk.ready;tell('DATA SCRAP',d.first?on?SAY.plugIt:SAY.noDesk:SAY.found,d.first?'':on?SAY.plugIt:SAY.noDesk,!d.first);d.first=1}G.save.write();return true}
 const tell=(title,text,sub,keep)=>{if(G.ui.slip)G.ui.slip({kind:'news',icon:'diamond',title,text,sub:sub||'',keep:keep?1:0,t:keep?4.6:2.8});else G.ui.toast(title+'. '+text,{icon:'diamond'})};
 /* ---- Bottie's drones. One a visit, out of the one you hit last ---- */
 let live=[],fell=0;const nextOf=w=>{for(let n=1;n<=N;n++)if(row(n)[2]===w&&!has(n)&&exists(n)&&!(dropped&&dropped.n===n))return n;return 0};
 function drones(){const V=G.visits,on=!!(V&&V.now==='drones');if(!on){if(live.length||fell){live=[];fell=0}return}const L=G.wild.list.filter(w=>w.drone);for(const w of live)if(!L.includes(w)&&w.hits<=0&&!fell){fell=1;const n=nextOf('drone');if(n){const x=w.pos.x,z=w.pos.z;if(G.world.waterAt(x,z)===null){dropped={n,x,y:G.world.groundAt(x,z,G.world.heightAt(x,z)+.4),z};D().dr++;stale=true;snd('scrap',{pos:w.pos});fx('burst','spark',v.set(x,dropped.y+1,z),{color:HOT,n:22});tell('DATA SCRAP',SAY.drone)}else if(give(n,{quiet:1}))tell('DATA SCRAP',SAY.drone)}}live=L}
 /* one that was left lying when he went away is still on the list: the next drone has it */
 /* ---- thanks for a favor. Nobody ever says who ---- */
 function doormat(){const d=D(),h=G.asks?G.asks.helped:0;let n=0;while(d.fav<FAVORS.length&&h>=FAVORS[d.fav]&&n<2){const k=nextOf('favor');if(!k)break;give(k,{quiet:1});d.fav++;n++}if(n){snd('scrap',{});tell('THANKS',SAY.mat(n));return true}return false}
 G.on('inside',o=>{if(o.id==='cottage')mat=2.2});
 /* ---- plugging one in ---- */
 const parts=k=>{const L=[];for(let n=1;n<=N;n++)if(row(n)[1].split(':')[0]===k)L.push(n);return L},whole=k=>parts(k).every(n=>D().seen[n]);
 function state(n){const r=row(n),T=G.tricks;if(!r||r[0]!=='move')return'';const id=r[1].split(':')[0];if(T&&T.own&&T.own[id])return'done';if(!T||!(T.idea>=1||T.own&&T.own.flash))return'wait';return parts(id).every(k=>D().seen[k]||k===n)?'ready':'half'}
 function plug(n){const d=D(),r=row(n);if(!r||!d.got[n])return null;const fresh=!d.seen[n];if(fresh){d.seen[n]=1;G.emit('plugged',{n});G.save.write()}return{n,what:r[0],id:r[1].split(':')[0],part:+(r[1].split(':')[1]||0),of:parts(r[1].split(':')[0]).length,new:fresh}}
 async function install(n){if(state(n)!=='ready')return false;const id=row(n)[1].split(':')[0],T=G.tricks;if(id==='flash')return T.fix('flash');if(T.fixAny)return T.fixAny(id);snd('craft',{pos:P.pos});P.model.play&&P.model.play('build');return T.learn(id)}
 const wall=()=>G.cottage?G.cottage.S():{wall:[],loose:[]},hung=id=>{const c=wall(),is=q=>Array.isArray(q)&&q[0]==='pic'&&q[1]===id;return c.wall.some(w=>is(w[4]))?'wall':c.loose.some(is)?'later':''};
 function hang(id){if(!G.cottage||hung(id))return'done';const ok=G.cottage.give('frame',{pic:id});G.save.write();return ok?'wall':'later'}
 const S={D,row,exists,have:has,give,plug,state,install,hang,hung,pics,PICS,doormat,near:()=>near,
  get list(){const d=D(),L=[];for(let n=1;n<=N;n++)if(d.got[n]&&exists(n))L.push({n,what:row(n)[0],id:row(n)[1],seen:!!d.seen[n]});return L},
  get total(){let k=0;for(let n=1;n<=N;n++)if(exists(n))k++;return k},
  get waiting(){const d=D();let k=0;for(let n=1;n<=N;n++)if(d.got[n]&&(!d.seen[n]||state(n)==='ready'))k++;return k},
  get fresh(){const d=D();for(let n=1;n<=N;n++)if(d.got[n]&&!d.seen[n])return n;return 0},
  get boxes(){const L=[];for(const r of SCRAPS)if(r[0]==='game'){const id=r[1].split(':')[0];if(!L.includes(id)&&whole(id))L.push(id)}return L},
  get savDue(){const d=D(),L=Object.keys(d.look);return !d.sav&&L.length>=3&&L.some(k=>PICS[k]&&PICS[k].sav)},
  get spots(){return spots},react(id){const d=D();if(!d.look[id]){d.look[id]=1;G.emit('pictureSeen',{id});G.save.write()}},looked:id=>!!D().look[id],
  /* a land he has been to, with one still lying in it */
  where(){let b=null,bd=1e9;for(const s of spots){const r=G.world.regionAt(s.pos.x,s.pos.z);if(!G.save.d.regions[r.id]||G.world.dome&&G.world.dome.closed&&G.world.dome.bars(s.pos.x,s.pos.z))continue;const e=Math.hypot(s.pos.x,s.pos.z+40);if(e<bd){bd=e;b=r}}return b?b.n:''},
  /* the box that is nearest to whole, and where the rest of it lies. '' when there is nothing to say (ui-desk.js, GAMES) */
  get half(){const by={};for(let n=1;n<=N;n++){const r=row(n);if(r[0]!=='game'||!exists(n))continue;const id=r[1].split(':')[0],o=by[id]||(by[id]={n:0,left:[]});if(has(n))o.n++;else o.left.push(n)}let b=null;for(const id in by){const o=by[id];if(o.left.length&&(!b||o.n>b.n))b=o}if(!b)return'';
   const w=row(b.left[0])[2],q=Array.isArray(w)?G.world.regionAt(w[0],w[1]):null,far=q&&!G.save.d.regions[q.id];return(b.n?'You have half a program. The other half ':'There is a program out there. Half of it ')+(!q?'fell off Bottie.':far?'hums somewhere you have not been.':'hums in '+q.n+'.')},
  force(k,n){if(k==='all')for(let i=1;i<=N;i++)if(exists(i))give(i,{quiet:1});if(k==='stale')stale=true;if(k==='drop'){const q=nextOf('drone');if(q){dropped={n:q,x:P.pos.x+1.5,y:G.world.groundAt(P.pos.x+1.5,P.pos.z,P.pos.y+.4),z:P.pos.z};stale=true}return q}return true},
  update(dt){if(G.mode==='title')return;pics.tick(dt);if(!G.playing)return;if(out()!==shown)stale=true;if(stale)lay();drones();
   if(mat>0&&G.inside&&G.inside.in==='cottage'){mat-=dt;if(mat<=0&&G.desk&&!G.desk.busy)doormat()}
   const p=P.pos;let bd=1e9;near=null;for(const s of spots){const dx=s.pos.x-p.x,dz=s.pos.z-p.z,e=dx*dx+dz*dz;if(e<bd){bd=e;near=s}}if((seeT-=dt)<=0){seeT=.4;see()}const vis=body.count>0;if(body.visible!==vis)body.visible=hot.visible=vis;if(vis)hot.material.color.setScalar(.86+.2*Math.sin(G.time*3.1)+(Math.sin(G.time*23)>.93?-.35:0));
   /* it spits a little, so that you see it from the road, and hear it when you are close */if(near&&bd<2500&&(crackT-=dt)<=0){crackT=.7+Math.random()*.9;const c=row(near.n)[0]==='move'?GREEN:HOT;v.copy(near.pos);v.y+=.2;fx('burst','spark',v,{color:c,n:3,size:.6});v.y+=.7;fx('burst','light',v,{color:c,n:1,size:.4});if(bd<130&&Math.random()<.6)snd('crackle',{pos:near.pos,vol:.5})}}};
 /* nothing grows where one came down */G.on('ready',()=>{if(G.flora&&G.flora.clearArea)for(const r of SCRAPS)if(Array.isArray(r[2]))G.flora.clearArea(r[2][0],r[2][1],1.7)});
 const reset=()=>{dropped=null;live=[];fell=0;stale=true;mat=0;D()};G.on('newgame',reset);G.on('loaded',reset);
 return S}
