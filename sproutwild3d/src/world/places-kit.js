/* K: what every place (places.js) is handed, one of its own each. Nothing here changes the height of the ground, and nothing here pays.

   WHILE IT IS MADE (the land only; G.player, G.wild, G.sky ... are not there yet)
   K.mark(name)                    the Mark of terrain-parts.js: rock, brick, glow, boulder, stack, tube, solid, done(). World coordinates. After done(): M.meshes
   K.far(mark,{see,cast,sink,also})  drawn only within `see` 190 m of its box (half as far again off a phone), throws a shadow only within `cast` 60, and comes up out of the ground from `sink` 6 m below it.
                                   also: [your own meshes or groups] that go with it: shown, hidden and shaded together (so do not set .visible on them yourself; hide what is inside). mark may be null.
                                   answers {on, k 0..1}
   K.thin(material)                a copy of it that makes way, like the leaves of a tree do, where it stands between the camera and Will. Not while he sits or something else has the camera
   K.solid({x,z,r,top?}) round · ({x,z,w,d,yaw,y0,y1}) box, y1 is a top you can stand on · ({x,z,w,d,yaw,ys:[..],y1}) deck whose height follows ys along its own z       -> remover
   K.clear([[x,z,r],...])          plants and trees there are hidden, from the first frame on
   K.quiet(x,z,r)                  no ordinary wild buddy turns up in this circle. Guests do
   K.ready(f)                      everything exists. Lamps (G.sky.addGlow), marks to throw at (G.sprouts.mark) go here
   K.fresh(f)                      a new game has begun or a save has been loaded: read K.mem() and make everything look like it
   WHILE IT RUNS
   K.busy()                        something bigger is going on: a fight, a Guardian's event or day, a scene, a talk, a join, an ask at work. Then a place does nothing
   K.use({pos,r,label,when,fn,long,pri})  the ACT button, by the rules: not while busy, frozen or swimming, not for a bonded buddy (its ACT is its own power). pos [x,z], [x,z,y], a vector or ()=> one.
                                   label may be ()=>'...'. long:1 when it opens a view or holds him still                                                                  -> remover
   K.sit({at,yaw,h,cam,...})       a seat with its own SIT button -> {on, sit(), stand(why), off()}. Any move gets him up; so do a blow, a fight, a journey.
        at [x,z], [x,z,y] or, for a seat that moves, ()=>[x,z,y,yaw?]: where his FEET are. h .5: the seat above them. yaw: where he looks
        cam undefined: from behind his shoulder, looking where he looks · {tall:{pos,look,fov},wide:{...}} upright and sideways · (tall)=>{pos,look,fov,t} · null: the ordinary camera, he may look round
        label 'SIT', r 2.2, use (where the button is, default at), when, out [x,z] where he gets up (default: a step ahead), beside [x,z,y] where his buddy climbs up, keys {jump(){...}} instead of getting up, on(), off(why)
   K.guest({sp,lv,at,yaw,...})     ordinary wild buddies who like it here -> {live:[w], left, spec}. n of them a day: whoever is lit or lost is not replaced before tomorrow.
        at [x,z] or [x,z,y] (y: up on something, it hops there), or a list of n of those, or i=>one. yaw a number or i=>. sp a name, a list, or i=>. lv 5 or [3,4]
        hour [21,5]  when ()=>bool  act: a pose played now and then ('sit','raise', any the model knows) | 'habit' its own | (w,dt,i)=>{} every frame while it stands at its post (set w.yawTo to turn it)
        stays:1 does not nod off at night. born(w,i) once. They come only where nobody sees it, and only inside the limit of 16. w.post is {x,z,yaw,act}: change it and it walks there
   K.mind(w,d=1)                   it minds its own business: a guest whom nobody has thrown at or hit does not notice Will before he is d metres from it. Call it every frame, not in act
   K.lend(n | s | [s,...],{lost})  the n nearest sprouts (or these) are yours -> [h] h {type,stage,model,pos,yaw,speed,gone}. Move h.pos, h.yaw, h.speed: the kit draws them (h.own=1: you do). Never fewer than 0, maybe fewer than n.
   K.go(h,x,z,dt,speed)            hops one along, true when there      K.home(h?) one or all are back in the squad where they stand. It happens by itself when he is 70 m off, travels, sleeps, faints, fights: h.gone, lost(h)
   K.say(at,text,{t,far,name,face})  one line over somebody. at '' a caption · 'DEREK' a person · a wild buddy or anything with pos and height · [x,z,y] or a vector: a spot, nobody's name. Replaces this place's last line. false: not now
   K.mem()                         this place's own corner of the save ({} the first time). Plain numbers, short. Ask for it each time, never keep it
   K.days() how many different days he has come within 60 m, today counted      K.day today's number      K.d metres to him      K.near(at,r) is he
   K.snd(name,at,{vol,rate}) · K.fx(name,...)  the same as G.audio.play and G.fx[name], safe
   K.P G.player   K.H(x,z) height   K.V(x,y,z) a new vector   K.spot(at) -> vector

   A WHOLE TINY PLACE: a stump that burps, and somebody who listens to it.
     import {cyl} from './terrain-parts.js';
     export const createStump=(G,W,K)=>{const X=-8,Z=142,g=K.H(X,Z),M=K.mark('stump');
      M.rock(cyl(.6,.75,.8,9),(x,y)=>y>.35?'#e8c890':'#8a5a34',{p:[X,g+.35,Z]});M.done();K.solid({x:X,z:Z,r:.65,top:g+.75});K.clear([[X,Z,3]]);K.far(M,{see:150,sink:2});
      let t=0;K.use({pos:[X,Z],label:'KICK IT',fn(){t=.4;K.snd('burp',[X,Z]);K.fx('burst','leaf',K.V(X,g+1,Z),{n:6});const m=K.mem();m.n=(m.n|0)+1;if(m.n===3)K.say([X,Z,g+1.2],'...Lower.')}});
      K.guest({sp:'PECKLET',lv:[3,4],at:[X+2,Z+1],yaw:-2,act:'habit'});
      return{x:X,z:Z,r:4,update(dt,d){if(d>70)return;t=Math.max(0,t-dt)}}}; */
import {THREE,damp,angDiff,dist2} from '../core/kit.js';import {Mark,FAR} from './terrain-parts.js';
const CAP=16,SEE=84,NEAR=40,LEASH=70,arr=Array.isArray,{sin,cos,hypot,max,min,abs,PI}=Math;
export function createKit(G,W){
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),H=(x,z)=>W.heightAt(x,z),kits=[],far=[],freshL=[],fwd=V(),tmp=V(),last=V(1e9,0,0);let started=false,arrive=0,px=1e9,pz=1e9,tx=0,tz=0,hx=0,hz=0,seat=null,sayer=null;
 const spot=(a,out)=>{if(typeof a==='function')a=a();if(!a)return null;if(a.pos)a=a.pos;out=out||V();return arr(a)?out.set(a[0],a[2]===undefined?H(a[0],a[1]):a[2],a[1]):out.set(a.x,a.y===undefined?H(a.x,a.z):a.y,a.z)};
 const busy=()=>{const P=G.player,b=G.battle,g=G.guardians,u=G.ui,a=G.asks,s=G.story,t=G.town;return!P||P.dead||G.mode!=='play'||!!(b&&(b.active||b.guardian))||!!(g&&g.event)||!!(u&&(u.talking||u.meeting))||!!(G.joins&&G.joins.busy)||!!(a&&(a.busy||a.scene))||!!(s&&s.busy)||!!(t&&(t.moving||t.waiting))};
 const store=id=>{const d=G.save.d,p=d.places&&typeof d.places==='object'&&!arr(d.places)?d.places:d.places={};return p[id]&&typeof p[id]==='object'?p[id]:p[id]={}},peek=id=>{const p=G.save&&G.save.d&&G.save.d.places;return p&&p[id]||null},today=()=>G.sky&&G.sky.day||G.save.d.day||1;
 const seen=(x,z)=>{G.camera.getWorldDirection(fwd);const dx=x-G.camera.position.x,dz=z-G.camera.position.z,d=hypot(dx,dz)||1,f=hypot(fwd.x,fwd.z)||1;return(dx*fwd.x+dz*fwd.z)/(d*f)>.5};
 const within=(h,[a,b])=>a<=b?h>=a&&h<b:h>=a||h<b;
 /* ---- far away: under the ground, without a shadow, without its small pieces ---- */
 const off=(b,c)=>hypot(max(b.min.x-c.x,0,c.x-b.max.x),max(b.min.z-c.z,0,c.z-b.max.z)),more=G.phone?1:1.5;
 function watch(M,{see=190,cast=60,sink=6,also=[]}={}){const b=new THREE.Box3(),L=M&&M.meshes||[];for(const m of L){m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox)}for(const o of also){o.updateMatrixWorld(true);const q=new THREE.Box3().setFromObject(o);if(!q.isEmpty())b.union(q)}
  const f={M,L,also,b,see:see*more,cast,sink,k:1,on:true,sh:L.map(m=>m.castShadow),as:null};far.push(f);return f}
 function draw(dt){const c=G.camera.position,jump=last.distanceToSquared(c)>900;last.copy(c);for(const f of far){const d=off(f.b,c);if(f.on?d>f.see+8:d<f.see)f.on=!f.on;const was=f.k,k=f.k=jump?+f.on:max(0,min(1,was+(f.on?dt:-dt)*.9)),s=d<f.cast;
   for(let i=0;i<f.L.length;i++){const m=f.L[i];if(f.sh[i])m.castShadow=s;m.visible=k>0;const big=m.userData.big&&d>FAR?m.userData.big:Infinity;if(big!==m.geometry.drawRange.count)m.geometry.setDrawRange(0,big);if(k!==was){m.position.y=-(1-k)*(1-k)*f.sink;m.updateMatrix()}}
   if(f.also.length){for(const o of f.also)o.visible=k>.45;if(f.as!==s){f.as=s;for(const o of f.also)o.traverse(m=>{if(m.isMesh){if(m.userData.cast0===undefined)m.userData.cast0=m.castShadow;m.castShadow=s&&m.userData.cast0}})}}}}
 /* ---- nothing big stays between the camera and Will: the same rule, and the same dots, as in flora.js ---- */
 const TU={uThin:{value:0},uSee:{value:[V(0,0,-1e4),V(0,0,-1e4)]}},thins=new Map();
 const thin=m=>{if(m.isMeshBasicMaterial)return m;let n=thins.get(m);if(n)return n;n=m.clone();n.onBeforeCompile=(s,r)=>{m.onBeforeCompile(s,r);Object.assign(s.uniforms,TU);s.fragmentShader='uniform float uThin;uniform vec3 uSee[2];\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`if(uThin>.01){vec3 q=-vViewPosition;float k=1.0-smoothstep(.8,1.6,-q.z);for(int i=0;i<2;i++){vec3 e=uSee[i];float t=clamp(dot(q,e)/dot(e,e),0.0,1.0);k=max(k,(1.0-smoothstep(.75,1.15,length(q-e*t)))*(1.0-smoothstep(.74,.88,t)));}
  k*=uThin;if(k>.02&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<k)discard;}`)};n.customProgramCacheKey=()=>'thin-'+m.customProgramCacheKey();thins.set(m,n);return n};
 function clear(dt){const p=G.player;if(!p||!thins.size)return;const on=!seat&&!p.frozen&&!p.picture&&G.mode==='play';TU.uThin.value=max(0,min(1,TU.uThin.value+(on?dt:-dt)*4));G.camera.updateMatrixWorld();const S=TU.uSee.value;S[0].copy(p.pos).setY(p.pos.y+.8).applyMatrix4(G.camera.matrixWorldInverse);S[1].copy(p.pos).setY(p.pos.y+1.6).applyMatrix4(G.camera.matrixWorldInverse)}
 /* ---- once a frame: did he just arrive from far away, and which way is he going ---- */
 function begin(dt){const p=G.player.pos;if(hypot(p.x-px,p.z-pz)>40){arrive=1.5;tx=p.x;tz=p.z;if(started)for(const k of kits)k.stop('travel')}else arrive=max(0,arrive-dt);px=p.x;pz=p.z;const q=min(1,dt/1.2);tx+=(p.x-tx)*q;tz+=(p.z-tz)*q;const l=hypot(p.x-tx,p.z-tz);hx=l>1.2?(p.x-tx)/l:0;hz=l>1.2?(p.z-tz)/l:0;started=true;if(seat)seat.run(dt)}
 /* ---- one seat at a time ---- */
 function getUp(why){const s=seat;if(!s)return;seat=null;const P=G.player,m=P.model,o=s.o;m.seat&&m.seat(null);m.play&&m.play(null);if(why!=='reset')P.frozen=false;if(why==='you'||why==='hurt'||why==='battle'){const q=s.where(),y=q[3]??s.yaw,a=o.out?(typeof o.out==='function'?o.out():o.out):[q[0]+sin(y)*.75,q[1]+cos(y)*.75];P.vel.set(0,0,0);P.teleport(a[0],a[1],P.yaw);if(a[2]!==undefined)P.pos.y=a[2]}if(s.shot)P.shot(null,why==='you'?.8:0);if(o.off)o.off(why)}
 const stopAll=why=>{getUp(why);for(const k of kits)k.stop(why)};
 G.on('ready',()=>{for(const e of['travel','slept','waited','faint'])G.on(e,()=>stopAll(e));G.on('battleStart',()=>{getUp('battle');for(const k of kits)k.home()});G.on('hurt',()=>getUp('hurt'));G.on('guardianEvent',e=>{if(e&&e.on&&e.kind!=='sign')stopAll('guardian')});
  const re=()=>{getUp('reset');for(const k of kits)k.reset();for(const f of freshL)try{f()}catch(e){console.error('place',e)}};G.on('newgame',re);G.on('loaded',re)});

 function of(id){const guests=[],lent=[];let gT=Math.random()*.5,dT=0;const P=()=>G.player;
  const K={id,G,W,V,H,spot,busy,d:1e9,mem:(o=id)=>store(o),get P(){return G.player},get day(){return today()},near:(at,r)=>{const p=spot(at,tmp);return!!p&&!!G.player&&hypot(p.x-G.player.pos.x,p.z-G.player.pos.z)<r},days:()=>(peek(id)||0).days|0,
   mark:n=>Mark(G,W,n||id),far:watch,thin,solid:c=>c.ys?W.addDeck(c):c.w?W.addBox(c):W.addCollider(c),
   ready(f){if(G.ready)f();else G.on('ready',f)},fresh(f){freshL.push(f)},
   clear(L){if(!arr(L[0]))L=[L];K.ready(()=>{const F=G.flora;if(F&&F.clearArea)for(const c of L)F.clearArea(c[0],c[1],c[2])})},
   quiet(x,z,r){const q={x,z,r,place:id};K.ready(()=>G.wild.quiet.push(q));return q},
   snd(n,at,o){try{G.audio.play(n,Object.assign({pos:at?spot(at):undefined},o))}catch(e){}},fx(n,...a){try{return G.fx[n]&&G.fx[n](...a)}catch(e){}},
   use(o){let gone=false,un=null;const fixed=typeof o.pos==='function'?null:spot(o.pos);K.ready(()=>{if(!gone)un=G.interact.add(Object.assign({r:2.4,pri:.4},o,{pos:fixed||(()=>spot(o.pos,tmp)),when:()=>K.d<LEASH+60&&!P().frozen&&!P().swimming&&!P().aim.active&&!busy()&&(!o.when||!!o.when()),fn:q=>o.fn(q)}))});return()=>{gone=true;un&&un()}},
   say(at,text,{t,far=16,name='?',face}={}){const v=G.voice;if(!v||busy())return false;let who='';if(typeof at==='string')who=at;else if(at){who=name;const w=at.pos?at:null;v.anchor(who,w?()=>w.gone?null:tmp.copy(w.pos).setY(w.pos.y+(w.height||1)*1.05+.15):()=>spot(at,tmp))}
    if(sayer!==null&&v.now===sayer&&!(v._&&v._.job))v.stop();const ok=who?v.over(who,text,{t,far,face,now:1}):v.caption(text,{t});if(ok)sayer=who;return!!ok},
   /* ---- sprouts that were lent ---- */
   lend(n,o={}){if(busy()||!G.sprouts)return[];const S=G.sprouts,p=P().pos,L=typeof n==='number'?S.list.filter(s=>s.state==='follow'||s.state==='back'||s.state==='play'||s.state==='idle').sort((a,b)=>dist2(a.pos,p)-dist2(b.pos,p)).slice(0,n):arr(n)?n:[n],R=[];
    for(const s of L){if(!s||!S.list.includes(s))continue;const pos=s.pos.clone(),yaw=s.yaw||0,hat=s.hat||0,model=S.leave(s,{lend:1});if(!model)continue;const h={type:s.type,stage:s.stage,hat,model,pos,yaw,speed:0,gone:false,own:0,air:false,hop:Math.random()*3,lost:o.lost};lent.push(h);R.push(h)}return R},
   home(h,why){if(!h){for(const q of lent.slice())K.home(q,why);return}const i=lent.indexOf(h);if(i<0)return;lent.splice(i,1);h.gone=true;if(why!=='reset'){const r=h.model.root;r.visible=true;r.rotation.x=r.rotation.z=0;const s=G.sprouts.back(h.model,h.pos.clone());if(s&&h.hat)G.sprouts.hat(s,h.hat)}if(why&&h.lost)try{h.lost(h,why)}catch(e){console.error('place '+id,e)}},
   get lent(){return lent},
   go(h,x,z,dt,speed=3.2){const dx=x-h.pos.x,dz=z-h.pos.z,d=hypot(dx,dz);if(d<.12){h.speed=0;h.pos.y=W.groundAt(h.pos.x,h.pos.z,h.pos.y+.4);return true}h.speed=speed;h.yaw+=angDiff(h.yaw,Math.atan2(dx,dz))*min(1,dt*10);const q=min(d,speed*dt);h.pos.x+=dx/d*q;h.pos.z+=dz/d*q;h.hop+=dt*7;h.pos.y=W.groundAt(h.pos.x,h.pos.z,h.pos.y+.4)+abs(sin(h.hop))*.2;return d-q<.12},
   /* ---- seats ---- */
   sit(o){const h=o.h??.5,where=()=>{const a=typeof o.at==='function'?o.at():o.at;return[a[0],a[1],a[2]??H(a[0],a[1]),a[3]??o.yaw??0]};
    const s={o,where,yaw:o.yaw||0,shot:false,get on(){return seat===s},stand:(why='you')=>{if(seat===s)getUp(why)},
     sit(){const p=P();if(seat||!p||p.bonded||p.frozen||p.swimming||busy())return false;const q=where(),y=s.yaw=q[3];seat=s;s.t=0;p.sneaking=false;p.frozen=true;p.vel.set(0,0,0);p.teleport(q[0],q[1],y);p.pos.y=q[2];if(p.model.seat)p.model.seat(h);else p.model.play('sit');K.snd('land',[q[0],q[1],q[2]],{vol:.3});
      if(o.beside){const b=G.battle&&G.battle.buddy;if(b&&b.out&&b.data&&b.height<1.7&&dist2(b.pos,p.pos)<9){const a=spot(o.beside,tmp);b.pos.copy(a);b.yaw=y}}
      const tall=innerWidth<innerHeight;let c=o.cam;if(typeof c==='function')c=c(tall);else if(c)c=c[tall?'tall':'wide']||c;else if(c===undefined){const a=sin(y),b=cos(y),B=tall?4.6:3.9,S=tall?1:1.9;c={pos:V(q[0]-a*B+b*S,q[2]+h+(tall?2.3:1.55),q[1]-b*B-a*S),look:V(q[0]+a*7,q[2]+h+.2,q[1]+b*7),fov:tall?66:52}}
      s.shot=!!c;if(c)p.shot(Object.assign({t:1.2},c,{pos:spot(c.pos),look:spot(c.look)}));else p.camYaw=y+PI;if(o.on)o.on();return true},
     run(dt){const p=P();if(G.mode==='title')return getUp('reset');const q=where();if(typeof o.at==='function'){p.pos.set(q[0],q[2],q[1]);p.yaw=q[3];p.vel.set(0,0,0)}else if(hypot(p.pos.x-q[0],p.pos.z-q[1])>1)return getUp('moved');else{p.pos.y=q[2];p.vel.set(0,0,0);if(p.model.root)p.model.root.position.y=q[2]/* not on top of what is solid about the seat */}
      s.t+=dt;if(G.mode!=='play'||s.t<.5)return;const I=G.input;for(const k of['act','jump','throw','dodge','bond','whistle','sneak'])if(I.pressed(k)){I.eat(k);const f=o.keys&&o.keys[k];if(f){if(f()!==true)return}else return getUp('you')}if(!o.stay&&abs(I.move.x)+abs(I.move.y)>.3)getUp('you')}};
    s.off=K.use({pos:o.use||(()=>{const q=where();return[q[0],q[1],q[2]]}),r:o.r||2.2,long:1,pri:o.pri,label:o.label||'SIT',when:()=>!seat&&(!o.when||!!o.when()),fn:()=>s.sit()});return s},
   /* ---- guests ---- */
   guest(o){const at=i=>{const a=typeof o.at==='function'?o.at(i):arr(o.at[0])?o.at[i%o.at.length]:o.at;return a},pick=(v,i)=>typeof v==='function'?v(i):arr(v)?v[i%v.length]:v,g={spec:o,n:o.n||(arr(o.at)&&arr(o.at[0])?o.at.length:1),live:[],key:o.id||'g'+guests.length,get left(){return max(0,g.n-used(g))}};
    g.make=i=>{const a=at(i);if(!a)return null;const lv=arr(o.lv)?o.lv[0]+Math.floor(Math.random()*(o.lv[1]-o.lv[0]+1)):o.lv||5,yaw=pick(o.yaw,i)||0,w=G.wild.spawn(pick(o.sp,i),lv,a[0],a[1],o.scale?{scale:o.scale}:{});w.guest=id;w.gi=i;w.yaw=yaw;w.post={x:a[0],z:a[1],y:a[2],yaw,act:o.act,stays:o.stays};if(a[2]!==undefined)w.pos.y=a[2];w.act='post';w.t=.1;w.model.root.position.copy(w.pos);w.model.root.rotation.y=yaw;if(w.model.setMove)w.model.setMove(0,{});g.live.push(w);if(o.born)o.born(w,i);return w};
    g.at=at;guests.push(g);return g},
   mind(w,d=1){if(w&&!w.gone&&(w.state==='roam'||w.state==='sleep')&&w.light<=w.base+.02&&w.hp>=w.maxHp&&w.d>d){w.hold=max(w.hold||0,.2);w.awareness=min(w.awareness,.2)}},
   get guests(){return guests},
   stop(why){K.home(null,why||'stop')},reset(){K.home(null,'reset');for(const g of guests)g.live.length=0;arrive=1.5;dT=0},
   tick(dt,d){K.d=d;if((dT-=dt)<=0){dT=1;if(d<60){const m=store(id),t=today();if(m.day!==t){m.day=t;m.days=(m.days|0)+1}if(d<(K.place&&K.place.r||10)+12&&!m.been)m.been=1}}
    if(lent.length){if(d>LEASH)K.home(null,'far');else for(const h of lent){if(h.own)continue;const r=h.model.root;r.position.copy(h.pos);r.rotation.y=h.yaw;AIR.air=h.air;h.model.setMove(h.speed,AIR);h.model.update(dt)}}
    for(const g of guests)if(g.live.length)attend(g,dt);if((gT-=dt)<=0){gT=arrive>0?.12:.5;if(d<190)invite(d)}}};
  const AIR={swim:false,air:false},used=g=>{const m=peek(id),q=m&&m.lit&&m.lit[g.key];return q&&q[0]===today()?q[1]:0};
  const spend=g=>{const m=store(id),L=m.lit||(m.lit={}),n=used(g)+1;L[g.key]=[today(),n]};
  function attend(g,dt){const o=g.spec;for(let i=g.live.length-1;i>=0;i--){const w=g.live[i];if(w.state==='calm'||w.state==='lost'){spend(g);if(w.perched){w.perched=0;if(w.state==='lost')w.free=false}g.live.splice(i,1);continue}if(w.gone){g.live.splice(i,1);continue}
    const q=w.post;if(!q)continue;if(q.stays&&w.state==='sleep'){w.state='roam';w.sign=null;w.act='post';w.t=2;w.animT=0}const calm=w.state==='roam'||w.state==='sleep',D=hypot(w.pos.x-q.x,w.pos.z-q.z);
    /* up on something: it hops there from close by, and is off again when it has you to think about */
    if(q.y!==undefined){const up=calm&&D<2.8&&(w.act==='post'||w.act==='walk'||w.state==='sleep'||w.perched);if(up!==!!w.perched){w.perched=up?1:0;w.free=up;if(up&&D>.4)w.vh=5}if(up){w.pos.x=damp(w.pos.x,q.x,7,dt);w.pos.z=damp(w.pos.z,q.z,7,dt);w.pos.y=damp(w.pos.y,q.y,8,dt);w.speed=0;if(w.act==='walk'){w.act='post';w.t=1}}}
    if(w.state==='roam'&&w.act==='post'){if(q.y===undefined&&D<1.5){w.pos.x=damp(w.pos.x,q.x,2,dt);w.pos.z=damp(w.pos.z,q.z,2,dt)}w.yawTo=q.yaw;if(typeof q.act==='function')q.act(w,dt,w.gi)}}}
  const rough=w=>!w.guardian&&!w.staged&&!w.big&&!w.guest&&!w.gather&&!w.minion&&!w.post&&!w.leader&&w.state==='roam'&&w.d>60&&!seen(w.pos.x,w.pos.z);
  function invite(){const P0=P().pos,L=G.wild.list;if(busy()||G.wild.off&&!K.force)return;for(const g of guests){const o=g.spec,open=(!o.hour||within(G.sky.hour,o.hour))&&(!o.when||!!o.when());
    if(!open){for(const w of g.live.slice())if((w.state==='roam'||w.state==='sleep')&&w.d>25&&!seen(w.pos.x,w.pos.z))G.wild.remove(w);continue}
    if(g.live.length>=g.n-used(g))continue;let i=0;while(g.live.some(w=>w.gi===i))i++;const a=g.at(i);if(!a)continue;const x=a[0],z=a[1],D=hypot(x-P0.x,z-P0.z),dome=W.dome,ax=x-P0.x,az=z-P0.z;
    if(D>126||dome&&dome.standing&&dome.bars(x,z)||G.wild.first&&hypot(G.wild.first.pos.x-x,G.wild.first.pos.z-z)<40)continue;
    /* only where nobody sees it: from far off, behind his back, or in the moment he arrives from somewhere else. Not if he is walking away: it would be sent off again */
    if(arrive>0?D<12:D<NEAR||D<SEE&&seen(x,z)||D>50&&ax*hx+az*hz<-.35*D)continue;
    if(L.length>=CAP+(G.wild.big&&G.wild.big.now?1:0)){const r=L.filter(rough).sort((p,q)=>q.d-p.d)[0];if(!r)continue;G.wild.remove(r)}g.make(i)}}
  kits.push(K);return K}
 return{of,draw(dt){draw(dt);clear(dt)},begin,busy,been:id=>!!(peek(id)||0).been,stop:stopAll,get seat(){return seat},far,watch}}
