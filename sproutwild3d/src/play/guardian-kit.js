/* THE GUARDIAN KIT. guardian.js makes one kit K for each Guardian and hands it to its module: create(K,e) in guardian-<name>.js.
   e = {i, sp, g:{x,z,r,c,region,lv,...}, lit, away, mod}. Everything K makes is taken away again by guardian.js when the event stops, however it stops
   (newgame, loaded, faint, travel, quit, talk, a fight, an error), so a module only has to forget its own numbers in stop().

   WHAT A MODULE RETURNS (every part is optional)
     sign:   {ready()->bool, start(), update(dt)->true when over, stop(why)}        ready: is now a good moment? (default: 12 m outside the arena ring to 110 m from it)
     arrive(b)  a generator for the boss task runner, 2 to 3.5 s. `yield 0` = next frame and gives dt, `yield 1.2` = wait. b.w = the arena body: b.w.pos, b.w.yaw, b.w.speed, b.w.model,
                b.y0 the floor, b.g the arena. b.play('roar'). K.C.T.prop('boulder',s) = flying things (battle-tele.js). K.shot({pos,look,t}) = camera. Any button skips it. Guardian ends at b.g.x,b.g.z: core puts it there.
     day:    {place()->{x,z,yaw?}, label, news, hint, start(), update(dt)->true when over, result()->0..1, stop(why), idle(dt), after(dt)->true when over, need, far}
                place must answer the same all day: use K.day(k) and never K.rnd in it. K.body already stands there when start() is called.
                result: >= need (.7 unless you say) is "managed": done for today, note, gold star, keepsake. 1 pays in full, less pays a little less, .25 to need pays a little and may be tried again.
                idle: every frame while it waits there (default: looks at Will, now and then a happy hop). after: goes on once the event is over (a light until night). far: metres from K.body that count as walking away (60).
     keepsake(on, fresh)   the small lasting thing at the arena. on: Will is near and it was managed once. fresh: managed this second. Make it with K.pool(...,{life:'keep'}) and end() it when on is false.
     dispose()

   TIME AND CHANCE
     K.t                      seconds since this event began
     K.after(1.5,()=>...)     later in this event; forgotten if it stops
     K.rnd(a,b) K.int(n) K.pick(list) K.chance(p)      random of its own (tests and other systems never disturb it). K.seed(n) starts it over
     K.day('hill')            0..1, the same all day and after a load. For place()

   THE BODY  (one large model, dark before it is lit, light after; the arena body is hidden meanwhile)
     K.show(x,z,yaw,{y,sink,steps,sigil,solid,dark})   e.g. K.show(30,280,Math.PI,{steps:1})   y: stand at that height (a wall) and not on the ground. steps 0..1: how heavy its feet sound (.6)
     K.hide()                 out of sight at once.   K.vanish('star')  the same with a burst.   K.body.on is true while it is seen
     K.body                   {pos:Vector3 (feet), yaw, speed, h height, r radius, on, lift, sink, model, solid}. lift and sink (metres) move only the picture: set them for hops and for going under the ground
     K.walk([[x,z],[x,z,y]],3.2,{loop,ease,look})      from where it stands, along a smooth line, feet and turning done. A third number is a height (walls). Returns metres
     K.walking  K.gone  K.left   metres done, metres to go.   K.pace(6) new speed, eased.   K.halt()
     K.at(s)                  {x,z,y,yaw} of the point s metres along the line it walks now (one shared object: read it at once)
     K.path(pts,{loop})       lays the line without walking: then K.at and K.len work (a ridge with no body)
     K.route(x,z)             points from the body to there, round water, cliffs and walls, and through a gate of the Iron Dome: K.walk(K.route(x,z),4)
     K.play('roar')           clips: attack strong windup hurt notice eat sleep happy faint roar look tilt stretch shakeoff sniff dig hopspin puff bow raise dim paw thump curl hush peek lean b_dash b_smash b_dig ...
     K.look(true|{x,y,z}|null)  its eyes: at Will, at a point, free.   K.face(x,z,rate)  K.face('will')  K.face(null)  it turns there while standing.   K.facing(x,z) radians off
     K.dark(k)  K.pop(k)      how dark 0..1; the size of the picture 0..1 (growing out of stars)
     K.voice('idle',vol)      moods idle ask angry join happy sleep.   K.roar(k)  clip, sound, ring and shake.   K.greetWill()  the bow, voice and one heart to look at (pays nothing)

   WILL
     K.will (his Vector3)  K.near(x,z) metres from him.  K.far() metres from him to the body.  K.still / K.speed  he stands still / m a second.  K.moved(1)  his buddy used a move in the last second. K.moves(true) shows the move buttons
     K.tumble(x,z,{hp:5,push:7})   bowls him over away from x,z. Never more than hp, never down to nothing, never off a ledge or into water, nothing while he dodges. true if it did
     K.warn(shape,1.2,'#ffd23f')   the shape on the ground that fills up. K.test(shape) -> 'hit' | 'dodge' | 'out' the moment it goes off (harmless; you decide). {cancel()} comes back
        shapes: {kind:'circle',x,z,r} {kind:'cone',x,z,yaw,r,w whole angle} {kind:'line',x,z,yaw,r length,w whole width}   low:true = a jump clears it too
     K.hint('Dodge its swing!',sec)  the one line on the screen, 8 words or fewer.   K.count(3,7)  marks filled on the screen
     K.gift('fiber',1)        a small find on the way. At most 12 a game day, then it says false

   SOUND, LIGHT, DUST
     K.snd('thud',{x,z}|null,{vol,rate,far})   far: heard from any distance, from its side.   Names: thud boom stone dig rustle twinkle puff dodge charge hiss vine rock_break trail trail_end secret pick heart shake...
     K.burst(kind,x,y,z,n,color,size)          kinds light dark dust leaf spark water fire rock heart petal puff star.  K.ring(x,z,r,color,t)  opens on the ground.  K.beacon(x,z,{h,color,r,t}) a shaft of light
     K.cloud(x,z,dt,{kind,rate,h,r,size,color})  call each frame: a standing column of dust or petals, seen from far
     K.knocks(3,{x,z,gap,k,each(i)})           slow heavy knocks from there, with shake and dust
     K.shake(k,x,z) weaker with distance.  K.nudge(k).  K.glance(x,z,sec,y)  the camera drifts to it (y: tilts too, for something high up), and lets go the moment Will looks for himself or aims.  K.birds(x,z,n)  a flock goes up

   THINGS (each is ONE draw call)
     const p=K.pool('mound',[part(...)],60,{life,glow,cast})    p.put(i,x,y,z,size,ry,rx,rz,sy)  p.hide(i)  p.tint(i,'#fff')  p.clear()  p.end(true=sink away)
        life: 'event' (default, gone when it stops), 90 (seconds, also after the event), 'day' (until the next morning), 'keep' (until you end() it: keepsakes). Asking again for a name that lives gives you the same pool
     const f=K.blooms('flower',[part(...)],30,{r:1.4,life:6,color,onTouch(i,x,z)})   f.add(x,z,{s,y,life,tint})  things Will touches by running through them: they grow, sway, burst when touched and fold when late. f.got f.live f.left
     const d=K.dial({x,z,r:8,n:7,color:'#ffd23f'})   a ring on the ground with n marks.  d.light(i)  d.off(i)  d.lit  d.end()

   GROUND
     K.y(x,z)  K.slope(x,z)  K.wet(x,z)  K.free(x,z,r)
     K.open(x,z,{r:1.6,max:20,min:0,slope:.45,road:0,rnd})  -> [x,z] the nearest open level spot in its own land, or null
     K.rise(x,z,40)  -> [x,z] the best small hill top near there, or null.   K.ahead(20,-6) -> [x,z] in front of the camera.   K.sees(x,y,z) nothing in the way.  K.onScreen(x,y,z)
   Costs: at most 6 more draw calls and 1.5 ms a frame while an event runs. K.pool, K.blooms, K.dial, K.birds, the Sigil and the body are one each. */
import {THREE,part,merge,MAT,GLOWMAT,clamp,damp,angDiff,rng} from '../core/kit.js';import {BT} from './battle-boss.js';
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,V=()=>new THREE.Vector3(),NEVER=new THREE.Matrix4().makeScale(0,0,0);
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),SC=V(),PO=V(),TMP=V(),COL=new THREE.Color();
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
export function within(s,x,z,pad=.25){const dx=x-s.x,dz=z-s.z;if(s.kind==='line'){const f=dx*sin(s.yaw)+dz*cos(s.yaw),l=dx*cos(s.yaw)-dz*sin(s.yaw);return f>-pad&&f<s.r+pad&&Math.abs(l)<s.w/2+pad}const d=Math.hypot(dx,dz);if(d>s.r+pad)return false;if(s.kind==='cone')return d<.6||Math.abs(angDiff(s.yaw,Math.atan2(dx,dz)))<s.w/2+Math.asin(Math.min(1,pad/d));return true}
const DV=`attribute vec2 q;varying vec2 v;void main(){v=q;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;vec4 n=projectionMatrix*vec4(m.xyz*(1.-min(.3,.7/length(m.xyz))),1.);gl_Position.z=n.z/n.w*gl_Position.w;}`;
const DF=`uniform vec3 c;uniform float a,n,W,R,t;uniform float lit[12];varying vec2 v;void main(){float u=v.x*n,i=floor(u),k=0.;for(int j=0;j<12;j++)if(float(j)==i)k=lit[j];float x=(fract(u)-.5)*6.28318*R/n,y=(v.y-.5)*W,d=length(vec2(x,y))/(W*.46),L=abs(y)/W;
 float line=smoothstep(.13,.09,L)*step(1.12,d),rim=smoothstep(1.04,.98,d)*smoothstep(.74,.8,d),in1=smoothstep(.8,.74,d);float g=k*(.85+.15*sin(t*3.+i));
 vec3 col=mix(vec3(.10,.09,.16),c*1.25,g);col=mix(col,vec3(1.5,1.45,1.15),in1*g*smoothstep(.55,.0,d));col=mix(col,mix(vec3(.86,.84,.78),vec3(1.4),g),rim);float al=max(max(in1*(.5+.45*g),rim*.95),line*.55);if(line>.01&&d>1.1)col=mix(vec3(.9,.88,.8),c*1.2,.35);
 al=max(al,smoothstep(2.,1.,d)*g*.35*step(1.04,d));if(d>1.04&&line<.01)col=c*1.3;al*=a;if(al<.01)discard;gl_FragColor=vec4(col,al);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const wing=(()=>{let g=null;return()=>{if(g)return g;const p=[];for(const s of[-1,1]){const a=[0,0,.32],b=[0,0,-.3],c=[s*.95,.5,-.18];p.push(...a,...b,...c,...a,...c,...b)}g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g=part(g,'#3a4454')}})();
export function createKit(G,S,e){
 const g=e.g,P=G.player,W=G.world,boss=()=>G.battle.C.boss;let R=rng(hash(e.sp)),timers=[],pools=[],dials=[],flock=null,glance=null,shove=null;
 const fx=(n,...a)=>{const f=G.fx&&G.fx[n];return f?f.apply(G.fx,a):null},eye=V(),bo={n:0,color:undefined,size:1},ro={color:'#fff',r:1,t:.5},so={pos:V(),vol:1,rate:1};
 const D={t:-9,x:0,z:0,was:false};let moveT=-9;
 const K={G,THREE,e,g,sp:e.sp,P,t:0,will:P.pos,get C(){return G.battle.C},
  seed(n){R=rng(n>>>0)},rnd:(a=1,b)=>b===undefined?R()*a:a+R()*(b-a),int:n=>R()*n|0,pick:l=>l[R()*l.length|0],chance:p=>R()<p,day:(k='')=>rng(hash(e.sp+k+S.day()))(),
  after(t,f){timers.push([K.t+t,f])},
  y:(x,z)=>W.heightAt(x,z),slope:(x,z)=>W.slopeAt?W.slopeAt(x,z):0,wet:(x,z)=>W.waterAt(x,z)!==null,free:(x,z,r=1)=>!W.free||W.free(x,z,r),
  near:(x,z)=>Math.hypot(P.pos.x-x,P.pos.z-z),far:()=>Math.hypot(P.pos.x-B.pos.x,P.pos.z-B.pos.z),get speed(){return Math.hypot(P.vel.x,P.vel.z)},get still(){return K.speed<.35&&!P.dodging&&P.grounded}};
 /* ---- the body ---- */
 const B=K.body={pos:V(),yaw:0,speed:0,h:3,r:1.3,on:false,lift:0,sink:0,model:null,solid:true,steps:.6,high:null,stride:0,want:null,rate:3,go:null,sig:null,sigil:true};
 const L={n:0,len:0,x:new Float32Array(1400),y:new Float32Array(1400),z:new Float32Array(1400),s:new Float32Array(1400),i:0,loop:false,o:{x:0,z:0,y:0,yaw:0}};let v0=0,v1=0,ease=true,gone=0,walking=false;
 const scale=()=>BT.scale[e.i]*(e.lit?.8:1);
 K.show=(x,z,yaw=B.yaw,o={})=>{if(!B.model||B.lit!==e.lit){K.drop();B.lit=e.lit;const m=B.model=G.creatures.make(e.sp,{dark:o.dark!==undefined?o.dark:e.lit?0:e.i===3?.78:1,scale:scale()});B.h=m.height;B.r=Math.min(2.4,m.radius||1.6)}else if(o.dark!==undefined)B.model.setDark(o.dark,{now:true});
  B.high=o.y===undefined?null:o.y;B.pos.set(x,B.high===null?W.groundAt(x,z,K.y(x,z)+.5):B.high,z);B.yaw=yaw;B.lift=0;B.sink=o.sink||0;B.speed=v0=0;B.steps=o.steps===undefined?.6:o.steps;B.solid=o.solid===undefined?true:o.solid;B.sigil=o.sigil===undefined?e.lit:o.sigil;B.want=null;walking=false;B.on=true;K.pop(1);B.model.root.visible=true;pose(0);return B};
 K.hide=()=>{B.on=false;walking=false;B.speed=0;if(B.model)B.model.root.visible=false;if(B.sig)B.sig.visible=false};
 K.vanish=(kind='star')=>{if(B.on)K.burst(kind,B.pos.x,B.pos.y+B.h*.5,B.pos.z,46,null,2);K.hide()};
 K.drop=()=>{K.hide();if(B.model){B.model.dispose();B.model=null}if(B.sig){B.sig.removeFromParent();B.sig.geometry.dispose();B.sig=null}B.want=null;eyes=null};
 K.play=n=>B.model&&B.model.play?B.model.play(n):0;K.dark=(k,o)=>B.model&&B.model.setDark(k,o);K.pop=k=>B.model&&B.model.pop&&B.model.pop(k);
 let eyes=null;K.look=v=>{eyes=v;if(B.model)B.model.lookAt(v===true?eye:v||null)};
 K.face=(x,z,rate=3)=>{if(x==='will'){B.want='will';B.rate=z||3}else if(x===null||x===undefined)B.want=null;else{B.want=B.wx||(B.wx={x:0,z:0});B.want.x=x;B.want.z=z;B.rate=rate}};
 K.facing=(x,z)=>Math.abs(angDiff(B.yaw,Math.atan2(x-B.pos.x,z-B.pos.z)));
 /* ---- its line over the ground ---- */
 function lay(pts,loop){const n=pts.length;let c=0,len=0;L.loop=!!loop;L.i=0;const at=i=>loop?pts[(i+n)%n]:pts[clamp(i,0,n-1)],hy=p=>p[2]===undefined?NaN:p[2];
  for(let i=0;i<(loop?n:n-1);i++){const a=at(i-1),b=at(i),d=at(i+1),f=at(i+2),l=Math.hypot(d[0]-b[0],d[1]-b[1]),m=Math.max(1,Math.ceil(l/.8));for(let k=0;k<m&&c<1398;k++){const t=k/m,t2=t*t,t3=t2*t,q=j=>.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-f[j])*t2+(3*b[j]-a[j]-3*d[j]+f[j])*t3);put(q(0),q(1),b,d,t)}}
  if(!loop){const p=pts[n-1];put(p[0],p[1],p,p,0)}else put(pts[0][0],pts[0][1],pts[0],pts[0],0);
  function put(x,z,b,d,t){if(c>1399)return;if(c)len+=Math.hypot(x-L.x[c-1],z-L.z[c-1]);let y=NaN;if(b[2]!==undefined||d[2]!==undefined){const y0=hy(b)===hy(b)?b[2]:K.y(b[0],b[1]),y1=hy(d)===hy(d)?d[2]:K.y(d[0],d[1]);y=y0+(y1-y0)*t}L.x[c]=x;L.z[c]=z;L.y[c]=y;L.s[c]=len;c++}
  L.n=c;L.len=len;return len}
 K.path=(pts,o={})=>{walking=false;gone=0;return lay(pts,o.loop)};
 K.at=s=>{const o=L.o,n=L.n;if(n<2)return o;if(L.loop)s=((s%L.len)+L.len)%L.len;else s=clamp(s,0,L.len);let i=L.i;if(i>=n-1||L.s[i]>s)i=0;while(i<n-2&&L.s[i+1]<s)i++;L.i=i;const d=L.s[i+1]-L.s[i]||1,k=(s-L.s[i])/d;o.x=L.x[i]+(L.x[i+1]-L.x[i])*k;o.z=L.z[i]+(L.z[i+1]-L.z[i])*k;o.y=L.y[i]+(L.y[i+1]-L.y[i])*k;if(!(o.y===o.y))o.y=NaN;o.yaw=Math.atan2(L.x[i+1]-L.x[i],L.z[i+1]-L.z[i]);return o};
 K.walk=(pts,speed=3,o={})=>{const a=pts[0];if(!o.loop&&Math.hypot(a[0]-B.pos.x,a[1]-B.pos.z)>.4)pts=[B.high===null?[B.pos.x,B.pos.z]:[B.pos.x,B.pos.z,B.pos.y],...pts];else if(pts.length<2)return 0;lay(pts,o.loop);v1=speed;ease=o.ease!==false;gone=0;walking=true;B.want=null;return L.len};
 K.pace=v=>{v1=v};K.halt=()=>{walking=false};
 Object.defineProperties(K,{walking:{get:()=>walking},gone:{get:()=>gone},left:{get:()=>L.len-gone},len:{get:()=>L.len}});
 /* step by step toward a place: the clearest of a few headings each time */
 const TRY=[0,.5,1,1.6,-.5,-1,-1.6];
 K.route=(x,z,o={})=>{/* the standing Iron Dome between here and there: through the gate that is least out of the way */const D=W.dome,x0=o.x===undefined?B.pos.x:o.x,z0=o.z===undefined?B.pos.z:o.z;if(!o.on&&D&&D.standing&&D.inside(x,z)!==D.inside(x0,z0)){const s=D.inside(x,z)?1:-1,q=D.gates.reduce((a,b)=>{const l=b=>Math.hypot(b.x-x0,b.z-z0)+Math.hypot(b.x-x,b.z-z);return!a||l(b)<l(a)?b:a},null);if(q){const a=[q.x+q.nx*7*s,q.z+q.nz*7*s],b=[q.x-q.nx*7*s,q.z-q.nz*7*s];return K.route(a[0],a[1],{...o,on:1}).concat([b],K.route(x,z,{...o,x:b[0],z:b[1],on:1}))}}
  const r=o.r||B.r*.8,out=[];let px=o.x===undefined?B.pos.x:o.x,pz=o.z===undefined?B.pos.z:o.z,side=1,best=1e9,dull=0;for(let n=0;n<90;n++){const d=Math.hypot(x-px,z-pz);if(d<4)break;if(d<best-.5){best=d;dull=0}else if(++dull>12)break;/* no way round: straight on */const a0=Math.atan2(x-px,z-pz),st=Math.min(3.2,d);let ok=false;
   for(const t of TRY){const a=a0+t*side,nx=px+sin(a)*st,nz=pz+cos(a)*st;if(!K.free(nx,nz,r)||!K.free((px+nx)/2,(pz+nz)/2,r)||K.wet(nx,nz)||D&&D.standing&&D.inside(nx,nz)!==D.inside(px,pz)||Math.abs(K.y(nx,nz)-K.y(px,pz))>st*.75)continue;px=nx;pz=nz;ok=true;if(t<0)side=-side;break}if(!ok){px+=sin(a0)*st;pz+=cos(a0)*st}out.push([px,pz])}out.push([x,z]);return out};
 function pose(dt){const m=B.model;if(!m)return;const r=m.root;r.position.set(B.pos.x,B.pos.y+B.lift-B.sink,B.pos.z);r.rotation.y=B.yaw;/* never in front of the lens: unseen while the camera is inside it, its Sigil sign while it is close */const c=G.camera.position,cd=Math.hypot(c.x-B.pos.x,c.z-B.pos.z);r.visible=B.on&&!(cd<B.r*.95+.7&&c.y<r.position.y+B.h+.6);if(B.sig){B.sig.visible=B.on&&B.sigil&&B.sink<B.h*.5&&cd>5.5;if(B.sig.visible){B.sig.position.set(B.pos.x,r.position.y+B.h+1.25+sin(G.time*1.6)*.12,B.pos.z);B.sig.rotation.y+=dt*.8}}else if(B.on&&B.sigil&&boss().sigilOf){B.sig=boss().sigilOf(e.i);G.scene.add(B.sig)}}
 function move(dt){const p=B.pos;if(walking){let want=v1;if(ease&&!L.loop)want=Math.min(want,Math.sqrt(2*5*Math.max(0,L.len-gone))+.35);v0+=clamp(want-v0,-14*dt,(4+v1)*dt);const d=v0*dt;gone+=d;if(!L.loop&&gone>=L.len){gone=L.len;walking=false;if(ease)v0=0}
    const q=K.at(gone);p.x=q.x;p.z=q.z;const y=q.y,a=L.loop||gone<L.len-.3?K.at(gone+Math.min(1.6,.4+v0*.12)):null;const lx=a?a.x:0,lz=a?a.z:0;if(a&&Math.hypot(lx-p.x,lz-p.z)>.05)B.yaw+=angDiff(B.yaw,Math.atan2(lx-p.x,lz-p.z))*(1-Math.exp(-(5+v0*.8)*dt));B.speed=v0;
    if(y===y){B.high=y;p.y=y}else{B.high=null;ground(dt)}}
   else{if(v0>0)v0=Math.max(0,v0-16*dt);B.speed=v0;if(B.want){const x=B.want==='will'?P.pos.x:B.want.x,z=B.want==='will'?P.pos.z:B.want.z;B.yaw+=clamp(angDiff(B.yaw,Math.atan2(x-p.x,z-p.z)),-B.rate*dt,B.rate*dt)}if(B.high===null)ground(dt)}
  const m=B.model;if(m&&B.on){m.setMove(B.speed,MV);m.update(dt);
   /* heavy feet */
   if(B.steps>0&&B.speed>.4&&B.lift<.1&&!B.sink){B.stride+=B.speed*dt;const st=B.h*(.34+B.speed*.035);if(B.stride>st){B.stride=0;const d=K.far();if(d<70){K.snd('thud',p,{vol:.5*B.steps,rate:.85});K.burst('dust',p.x,p.y+.15,p.z,5,null,1.1);if(d<26)K.shake(.16*B.steps,p.x,p.z)}}}
   if(K.far()<40&&G.flora.bend&&!B.sink)G.flora.bend(p,B.r*1.3);
   const s=B.solid&&(B.speed<.8||B.solid==='always')&&B.sink<1;if(s){const x=P.pos.x-p.x,z=P.pos.z-p.z,q=Math.hypot(x,z),w=B.r*.62+.4;if(q<w&&q>.01&&Math.abs(P.pos.y-p.y)<B.h){P.pos.x=p.x+x/q*w;P.pos.z=p.z+z/q*w}}}
  pose(dt)}
 const MV={};function ground(dt){const p=B.pos,y=W.groundAt(p.x,p.z,p.y+1);p.y=Math.abs(y-p.y)>3?y:damp(p.y,y,16,dt)}
 /* ---- sound and light ---- */
 const far=V();
 K.snd=(n,at,o)=>{so.vol=o&&o.vol!==undefined?o.vol:1;so.rate=o&&o.rate||1;const p=at&&at.pos||at;if(!p){so.pos.copy(P.pos)}else{so.pos.set(p.x,p.y===undefined?P.pos.y:p.y,p.z);if(o&&o.far){const dx=p.x-P.pos.x,dz=p.z-P.pos.z,d=Math.hypot(dx,dz);if(d>9)so.pos.set(P.pos.x+dx/d*9,P.pos.y,P.pos.z+dz/d*9)}}try{G.audio.play(n,so)}catch(x){}};
 K.voice=(mood='idle',vol=1)=>{try{G.audio.voice(e.sp,mood,{pos:B.on?B.pos:P.pos,vol,dark:e.lit?0:1})}catch(x){}};
 K.burst=(kind,x,y,z,n,color,size)=>{bo.n=n||12;bo.color=color||undefined;bo.size=size||1;fx('burst',kind,PO.set(x,y,z),bo)};
 K.ring=(x,z,r=4,color='#fff2b0',t=.7)=>{ro.r=r;ro.color=color;ro.t=t;fx('ring',PO.set(x,K.y(x,z)+.1,z),ro)};
 K.beacon=(x,z,o={})=>fx('column',PO.set(x,K.y(x,z),z),Object.assign({h:14,t:1.2,r:1.2,color:g.c},o));
 K.cloud=(x,z,dt,o)=>{const c=o||NO;K._cl=(K._cl||0)+dt*(c.rate||14);while(K._cl>1){K._cl--;const a=R()*TAU,r=Math.sqrt(R())*(c.r||1.6),y=R()*(c.h||9);K.burst(c.kind||'dust',x+sin(a)*r,K.y(x,z)+y,z+cos(a)*r,2,c.color,(c.size||3)*(.7+y/(c.h||9)*.6))}};const NO={};
 K.shake=(k=.3,x,z)=>fx('shake',x===undefined?k:k*clamp(1.15-K.near(x,z)/55,0,1));K.nudge=k=>P.nudge&&P.nudge(k);K.flash=(c,t=.3,a=.35)=>fx('flash',c,t,a);
 K.glance=(x,z,t=1.6,y)=>{glance={x,z,t,y}};
 K.knocks=(n=3,o={})=>{const x=o.x===undefined?g.x:o.x,z=o.z===undefined?g.z:o.z;for(let i=0;i<n;i++)K.after(i*(o.gap||1.1),()=>{K.snd('boom',{x,z},{vol:.8,rate:.7,far:1});K.snd('stone',{x,z},{vol:.7,rate:.6,far:1});fx('shake',(o.k||.35)*clamp(1.3-K.near(x,z)/130,.4,1));K.burst('dust',x,K.y(x,z)+1,z,22,null,2.4);o.each&&o.each(i)})};
 K.roar=(k=1)=>{K.play('roar');K.snd('roar',B.pos,{vol:k});K.ring(B.pos.x,B.pos.z,8*k,e.lit?g.c:'#c8d070',.8);K.shake(.6*k,B.pos.x,B.pos.z)};
 K.greetWill=()=>{K.halt();K.look(true);K.face('will',4);K.after(.35,()=>{K.play('bow');K.voice('happy')});K.after(1.2,()=>K.burst('heart',B.pos.x,B.pos.y+B.h*1.05,B.pos.z,7,null,1.4))};
 K.birds=(x,z,n=14)=>{if(flock)flock.p.end();const p=K.pool('_birds',[wing().clone()],n,{life:'event'});flock={p,n,t:0,x,z,a:Float32Array.from({length:n*5},()=>R())}};
 function birds(dt){const f=flock;f.t+=dt;if(f.t>6.5||f.p.dead){f.p.end();flock=null;return}const y=K.y(f.x,f.z);for(let i=0;i<f.n;i++){const a=f.a,w=Math.max(0,f.t-a[i*5+3]*.7),h=a[i*5]*TAU,d=1+a[i*5+1]*5+w*(5+a[i*5+2]*4);if(w<=0){f.p.hide(i);continue}f.p.put(i,f.x+sin(h)*d,y+4+a[i*5+4]*5+w*(4.2+a[i*5+1]*2),f.z+cos(h)*d,(.75+a[i*5+2]*.5)*Math.min(1,(6.5-f.t)*1.4),h,0,0,.25+1.5*sin(w*17+i*2))}}
 /* ---- things ---- */
 function Pool(name,src,n,o){const im=new THREE.InstancedMesh(Array.isArray(src)?merge(src):src,o.glow?GLOWMAT:MAT,n);im.frustumCulled=false;im.castShadow=!!o.cast;im.receiveShadow=!o.glow;im.name='guardian '+name;for(let i=0;i<n;i++)im.setMatrixAt(i,NEVER);im.count=0;im.visible=false;G.scene.add(im);
  const p={name,im,n,life:o.life===undefined?'event':o.life,t:0,dead:false,out:0,x:NaN,z:0,hi:0,
   put(i,x,y,z,s=1,ry=0,rx=0,rz=0,sy=1){if(p.dead||i>=n)return p;im.setMatrixAt(i,M4.compose(PO.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),SC.set(s,s*sy,s)));im.instanceMatrix.needsUpdate=true;p.x=x;p.z=z;if(i>=p.hi){p.hi=i+1;im.count=p.hi}im.visible=true;return p},
   hide(i){if(!p.dead&&i<n){im.setMatrixAt(i,NEVER);im.instanceMatrix.needsUpdate=true}return p},tint(i,c){if(!p.dead){im.setColorAt(i,COL.set(c));im.instanceColor.needsUpdate=true}return p},
   clear(){for(let i=0;i<n;i++)im.setMatrixAt(i,NEVER);im.instanceMatrix.needsUpdate=true;p.hi=im.count=0;im.visible=false;return p},
   end(soft){if(p.dead)return;if(soft){p.out=p.out||.001;return}p.dead=true;im.removeFromParent();im.geometry.dispose();im.dispose();const i=pools.indexOf(p);if(i>=0)pools.splice(i,1)}};pools.push(p);return p}
 K.pool=(name,src,n,o={})=>{const was=pools.find(p=>p.name===name&&!p.out);return was||Pool(name,typeof src==='function'?src():src,n,o)};
 function lives(dt){for(let i=pools.length-1;i>=0;i--){const p=pools[i];if(!p)continue;p.t+=dt;if(typeof p.life==='number'&&p.t>p.life)p.end(true);if(p.out){p.out+=dt;p.im.position.y-=dt*(.4+p.out*2.4);if(p.out>1.1){p.end();continue}}
   if(p.hi)p.im.visible=!(p.x===p.x&&K.near(p.x,p.z)>190)}
  for(let i=dials.length-1;i>=0;i--){const d=dials[i];d.u.t.value+=dt;d.a=d.out?Math.max(0,d.a-dt*2.2):Math.min(1,d.a+dt*2.5);d.u.a.value=d.a;for(let j=0;j<12;j++)d.u.lit.value[j]=damp(d.u.lit.value[j],d.to[j],9,dt);if(d.out&&d.a<=0){d.kill();dials.splice(i,1)}}}
 K.blooms=(name,src,n,o={})=>{const X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n),SZ=new Float32Array(n),YW=new Float32Array(n),T=new Float32Array(n),LF=new Float32Array(n),st=new Uint8Array(n),p=K.pool(name,src,n,o),r=o.r||1.3;p.clear();
  const f={pool:p,got:0,live:0,late:0,x:X,z:Z,state:st,get left(){return f.live},
   add(x,z,q={}){let i=-1;for(let k=0;k<n;k++)if(!st[k]){i=k;break}if(i<0)return-1;X[i]=x;Z[i]=z;Y[i]=q.y===undefined?W.groundAt(x,z,K.y(x,z)+1):q.y;SZ[i]=q.s||1;YW[i]=R()*TAU;T[i]=-(q.wait||0);LF[i]=q.life||o.for||6;st[i]=1;f.live++;if(q.tint)p.tint(i,q.tint);return i},
   take(i){if(st[i]!==1)return;st[i]=2;T[i]=0;f.live--;f.got++;K.burst(o.burst||'petal',X[i],Y[i]+.7*SZ[i],Z[i],14,o.color,1.1);K.snd(o.sound||'pick',null,{vol:.7,rate:.9+.05*Math.min(8,f.got)});o.onTouch&&o.onTouch(i,X[i],Z[i])},
   fold(){for(let i=0;i<n;i++)if(st[i]===1){st[i]=3;T[i]=0;f.live--}},
   step(dt){for(let i=0;i<n;i++){const s=st[i];if(!s)continue;const t=T[i]+=dt;let k=0,up=0,spin=0;if(s===1){if(t<0){p.hide(i);continue}k=t<.4?1.12*sin(t/.4*1.75):1;if(t>LF[i]){st[i]=3;T[i]=0;f.live--;f.late++}else if(t>.15&&Math.abs(P.pos.y-Y[i])<2.4&&K.near(X[i],Z[i])<r)f.take(i);if(LF[i]-t<1.5)k*=.88+.12*sin(t*13)}
     else if(s===2){k=1+t*1.4;up=t*3;spin=t*12;if(t>.28){st[i]=0;p.hide(i);continue}k*=1-t/.28*.8}else{k=1-t/.5;if(t>.5){st[i]=0;p.hide(i);continue}}
     p.put(i,X[i],Y[i]+up,Z[i],SZ[i]*Math.max(.01,k),YW[i]+spin,s===3?t*1.2:sin(G.time*1.9+i)*.07,cos(G.time*1.6+i*2)*.07,s===3?Math.max(.05,1-t*1.6):1)}}};p.step=f.step;return f};
 K.dial=(o={})=>{const x=o.x===undefined?g.x:o.x,z=o.z===undefined?g.z:o.z,r=o.r||8,n=Math.min(12,o.n||7),w=o.w||1.5,NA=120,p=[],q=[],ix=[];for(let i=0;i<=NA;i++){const a=i/NA*TAU;for(let j=0;j<2;j++){const d=r+(j-.5)*w,X=x+sin(a)*d,Z=z+cos(a)*d;p.push(X,W.groundAt(X,Z,K.y(X,Z)+.8)+.07,Z);q.push(i/NA,j)}if(i<NA){const b=i*2;ix.push(b,b+2,b+1,b+2,b+3,b+1)}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('q',new THREE.Float32BufferAttribute(q,2));geo.setIndex(ix);const u={c:{value:new THREE.Color(o.color||'#ffd23f')},a:{value:0},n:{value:n},W:{value:w},R:{value:r},t:{value:0},lit:{value:new Array(12).fill(0)}},m=new THREE.Mesh(geo,new THREE.ShaderMaterial({vertexShader:DV,fragmentShader:DF,transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:u}));m.frustumCulled=false;m.renderOrder=4;G.scene.add(m);
  const d={u,a:0,out:false,to:new Float32Array(12),n,x,z,r,lit:0,spot:i=>{const a=(i+.5)/n*TAU;return[x+sin(a)*r,z+cos(a)*r]},light(i){if(!d.to[i]){d.to[i]=1;d.lit++;const s=d.spot(i);K.burst('light',s[0],K.y(s[0],s[1])+.4,s[1],16,o.color,1.1)}},off(i){if(d.to[i]){d.to[i]=0;d.lit--}},end(){d.out=true},kill(){m.removeFromParent();geo.dispose();m.material.dispose()}};dials.push(d);return d};
 /* ---- Will ---- */
 K.warn=(s,t=1,color='#ffb03f')=>fx('telegraph',{kind:s.kind,pos:{x:s.x,y:K.y(s.x,s.z),z:s.z},yaw:s.yaw||0,r:s.r,w:s.w,t,color})||{cancel(){}};
 K.test=s=>{const a=within(s,P.pos.x,P.pos.z),q=G.time-D.t;if(a&&s.low&&P.pos.y-K.y(P.pos.x,P.pos.z)>.6)return'dodge';if(a)return q<.62?'dodge':'hit';return q<.95&&within(s,D.x,D.z)?'dodge':'out'};
 K.moved=(t=1)=>G.time-moveT<t;K.moves=on=>{if(S.event)S.event.moves=!!on};G.on('move',()=>{moveT=G.time});
 K.tumble=(x,z,o={})=>{if(P.dodging||P.invuln>0||P.frozen||P.dead||!G.playing||P.swimming)return false;const b=P.bonded,hp=b?b.hp:P.hp,n=Math.min(o.hp===undefined?5:Math.min(5,o.hp),Math.floor(hp)-1),dx=P.pos.x-x,dz=P.pos.z-z,d=Math.hypot(dx,dz)||1;TMP.set(x,P.pos.y,z);if(n>0)P.hurt(n,TMP);else P.invuln=.7;
  shove={x:dx/d,z:dz/d,t:.34,v:o.push===undefined?7:o.push};if(!b&&P.model.play)P.model.play('dodge');K.shake(.45);K.burst('dust',P.pos.x,P.pos.y+.2,P.pos.z,14,null,1.3);K.snd('thud',P.pos);return true};
 function push(dt){const s=shove;s.t-=dt;const x=P.pos.x+s.x*1.1,z=P.pos.z+s.z*1.1;if(s.t<=0||P.dodging||K.wet(x,z)||P.pos.y-W.groundAt(x,z,P.pos.y+.6)>1.1){shove=null;P.vel.x*=.3;P.vel.z*=.3;return}P.vel.x=s.x*s.v;P.vel.z=s.z*s.v}
 K.hint=(s,t=0)=>{const v=S.event;if(!v)return;if(t){v.say=s;v.sayT=t}else{v.hint=s;v.sayT=0}};
 K.count=(n,max)=>{const v=S.event;if(v){v.score=n;if(max!==undefined)v.max=max}};K.gift=(k,n=1)=>S.gift(k,n);K.shot=o=>{if(S.event&&S.event.kind==='arrive')P.shot(o)};
 /* ---- ground ---- */
 const fine=(x,z,o)=>{const r=o.r||1.6;if(Math.abs(x)>455||Math.abs(z)>455||!K.free(x,z,r)||K.wet(x,z)||K.slope(x,z)>(o.slope||.45)||W.dome&&W.dome.bars&&W.dome.bars(x,z))return false;if(o.region!==false&&W.regionAt(x,z).id!==(o.region||g.region))return false;if(o.road&&G.HEIGHT.roadDist(x,z)<o.road)return false;for(let a=0;a<TAU;a+=1.57)if(K.wet(x+sin(a)*r,z+cos(a)*r)||Math.abs(K.y(x+sin(a)*r,z+cos(a)*r)-K.y(x,z))>r*.75)return false;return true};
 K.open=(x,z,o={})=>{const a0=(o.rnd===undefined?0:o.rnd)*TAU;for(let d=o.min||0;d<=(o.max||20);d+=1.8){const n=Math.max(1,Math.round(d*1.6));for(let i=0;i<n;i++){const a=a0+i/n*TAU,X=x+sin(a)*d,Z=z+cos(a)*d;if(fine(X,Z,o))return[X,Z]}}return null};
 K.rise=(x,z,R0=40,o={})=>{let b=null,bs=-1e9;for(let d=0;d<=R0;d+=4){const n=Math.max(1,Math.round(d*.8));for(let i=0;i<n;i++){const a=i/n*TAU+d,X=x+sin(a)*d,Z=z+cos(a)*d;if(!fine(X,Z,o))continue;const y=K.y(X,Z);let m=0;for(let q=0;q<6;q++)m+=y-K.y(X+sin(q)*11,Z+cos(q)*11);const s=m/6-d*.04;if(s>bs){bs=s;b=[X,Z]}}}return b};
 K.ahead=(d,side=0)=>{const a=P.camYaw+Math.PI;return[P.pos.x+sin(a)*d-cos(a)*side,P.pos.z+cos(a)*d+sin(a)*side]};
 K.sees=(x,y,z)=>{const c=G.camera.position,n=Math.ceil(Math.hypot(x-c.x,y-c.y,z-c.z)/2);for(let i=1;i<n-1;i++){const k=i/n,X=c.x+(x-c.x)*k,Y=c.y+(y-c.y)*k,Z=c.z+(z-c.z)*k;if(Y<K.y(X,Z)+.1)return false;TMP.set(X,Y,Z);W.collide(TMP,.1);if(Math.abs(TMP.x-X)+Math.abs(TMP.z-Z)>.02)return false}return true};
 K.onScreen=(x,y,z,m=1)=>{TMP.set(x,y,z).project(G.camera);return TMP.z<1&&Math.abs(TMP.x)<m&&Math.abs(TMP.y)<m};
 /* ---- run by guardian.js ---- */
 K.tick=dt=>{K.t+=dt;eye.set(P.pos.x,P.pos.y+1.35,P.pos.z);if(P.dodging&&!D.was){D.t=G.time;D.x=P.pos.x;D.z=P.pos.z}D.was=P.dodging;
  for(let i=0;i<timers.length;i++)if(K.t>=timers[i][0]){const f=timers.splice(i--,1)[0][1];f()}
  if(shove)push(dt);if(glance){const o=glance,I=G.input;o.t-=dt;if(o.t<=0||I.look.x||I.look.y||P.aim.active||P.frozen)glance=null;else{const d=angDiff(P.camYaw,Math.atan2(P.pos.x-o.x,P.pos.z-o.z)),m=(K.speed>1?.55:1.5);P.camYaw=angDiff(0,P.camYaw+clamp(d*2.4,-m,m)*dt);if(o.y!==undefined&&Math.abs(d)<.9){const c=G.camera.position,w=clamp(.24-Math.atan2(o.y-c.y,Math.hypot(o.x-c.x,o.z-c.z)),.03,.6)-P.camPitch;P.camPitch+=clamp(w*2.4,-.8,.8)*dt}}}
  if(B.model||walking)move(dt)};
 K.live=dt=>{for(const p of pools.slice())p.step&&!p.dead&&!p.out&&p.step(dt);if(flock)birds(dt);if(pools.length||dials.length)lives(dt)};
 Object.defineProperty(K,'busy',{get:()=>pools.length+dials.length>0});
 K.begin=()=>{K.t=0;timers.length=0;shove=glance=null;eyes=null;L.n=0;L.len=gone=0;walking=false};
 /* soft: it ended by itself, so what is left may sink away. The body is guardian.js's own business */
 K.clean=soft=>{timers.length=0;shove=glance=null;flock=null;for(const p of pools.slice())if(p.life==='event')p.step=null,p.end(soft);for(const d of dials)d.out=true;if(!soft){for(const d of dials)d.kill();dials.length=0}walking=false;v0=0};
 K.morning=()=>{for(const p of pools.slice())if(p.life==='day')p.end(true)};
 K.wipe=()=>{K.clean(false);for(const p of pools.slice())p.end();K.drop()};
 return K}
/* the simplest whole module, for a Guardian that has nothing of its own yet: it walks past, and on its day it walks once round you */
export function plain(K,e,o={}){const g=e.g;let done=0,a0=0;
 return{sign:{start(){const a=Math.atan2(g.x-K.will.x,g.z-K.will.z),s=[K.will.x+sin(a)*24-cos(a)*14,K.will.z+cos(a)*24+sin(a)*14];K.knocks(2);K.show(s[0],s[1],a+1.57);K.look(true);K.walk(K.route(s[0]+cos(a)*30+sin(a)*6,s[1]-sin(a)*30+cos(a)*6),3.4);K.glance(s[0],s[1])},update:()=>!K.walking&&K.t>2,stop(){}},
  day:{label:o.label||'Go with '+e.sp,hint:o.hint||'Stand by it.',place(){const a=K.day('a')*TAU,p=K.open(g.x+sin(a)*(g.r+16),g.z+cos(a)*(g.r+16),{r:3,max:40})||[g.x,g.z];return{x:p[0],z:p[1]}},
   start(){done=0;const w=K.will;a0=Math.atan2(K.body.pos.x-w.x,K.body.pos.z-w.z);const p=[];for(let i=1;i<=8;i++){const a=a0+i/8*TAU;p.push([w.x+sin(a)*5,w.z+cos(a)*5])}K.walk(p,3.4)},
   update(){K.count(Math.min(4,1+K.gone/Math.max(1,K.len)*4|0),4);if(K.walking)return false;done=1;return true},result:()=>done,stop(){}}}}
