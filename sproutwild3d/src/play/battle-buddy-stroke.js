/* STROKE: stand still beside your buddy for three seconds and USE offers to stroke it, quietly: never while the goal asks for another button,
   while another camera has the picture, beside a person or a Guardian, or right after a fight. The camera eases in low, dragging (G.input.look) moves a small hand over it, and one of
   four spots is that kind's favourite. The purr rises as you get nearer to it. Find it and it spins for joy; save.d.fav[species] remembers the spot.
   No meter and nothing to earn. Pushing the stick, any other button, a fight, a scene or being hurt ends it at once, and Will is always let go.
   createStroke(G,C,A) -> {on, update(dt) call it every frame, move(dt)->speed while on, end(back), begin()}  A is the buddy actor. */
import {THREE,clamp,damp,angDiff} from '../core/kit.js';import {EVO,SPECIES,sp} from '../core/data.js';
export const ZONES=['head','chin','back','tail'];
/* first passes, for Will to change. Grown forms like the same spot as the small one */
export const FAV={CINDERCAP:'head',MAGMOSS:'back',PEBBLIT:'chin',DRIZZLET:'head',TIDEBUD:'chin',ZIPWIG:'back',VOLTHARE:'chin',FERNFANG:'tail',BLOOMBOAR:'back',CLOVERIMP:'tail',AURICORN:'chin',MELONKIN:'head',PYTHORN:'chin',LANTERNWISP:'back',STONESQUIRE:'head',CUYAPUP:'tail',BESSLING:'chin',GRASSKIN:'back',
 PECKLET:'head',LUCKNUT:'head',HONKOLITH:'back',CODPIECE:'chin',NEIGHSAYER:'head',TOADHOLE:'back',RIVETROUT:'back',DANGIT:'tail',FLAMINGONE:'tail',HAGWASH:'head',NICKELKID:'head',SOURPUFF:'chin',OHFER:'back',BLIMPLE:'back',RETCHLING:'head',OOMPAPAW:'back'};
for(const k in EVO)if(FAV[k]&&!FAV[EVO[k]])FAV[EVO[k]]=FAV[k];for(const s of SPECIES)if(s.base&&FAV[s.base]&&!FAV[s.id])FAV[s.id]=FAV[s.base];
const SAY={head:'right on top of the head',chin:'under the chin',back:'along the back',tail:'by the tail'};
/* where the four spots are on each body, measured once from its own shape at rest (height 1, facing +z) and kept as four points of its skin, so they move with it */
const cache={};
function measure(m){if(cache[m.id])return cache[m.id];const p=m.mesh.geometry.attributes.position,n=p.count,S=m.mesh.skeleton,hi=S.bones.indexOf(m.head),hb=new THREE.Vector3(0,.7,0);if(hi>=0)hb.setFromMatrixPosition(S.boneInverses[hi].clone().invert());
 let top=0,z0=0,z1=0;for(let i=0;i<n;i++){const y=p.getY(i),z=p.getZ(i);if(Math.abs(p.getX(i))<.2){top=Math.max(top,y);z0=Math.min(z0,z);z1=Math.max(z1,z)}}
 const best=(ok,val)=>{let b=null,bv=-1e9;for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(!ok(x,y,z))continue;const v=val(x,y,z);if(v>bv){bv=v;b=[x,y,z]}}return b};
 const head=best((x,y,z)=>Math.abs(x)<.14&&Math.abs(z-hb.z)<.16,(x,y)=>y)||[0,top,hb.z],hy=head[1],chin=best((x,y)=>Math.abs(x)<.12&&y>hb.y-.2&&y<hb.y+.06,(x,y,z)=>z)||[0,hb.y,z1],tail=best((x,y)=>Math.abs(x)<.2&&y>.12&&y<hy*.8,(x,y,z)=>-z)||[0,hy*.35,z0];
 const zm=(hb.z+tail[2])/2,back=best((x,y,z)=>Math.abs(x)<.14&&Math.abs(z-zm)<.08&&y<hy*.97,(x,y)=>y)||[0,hy*.6,zm];
 chin[0]=tail[0]=back[0]=0;head[0]=0;head[1]-=.04;chin[1]=Math.min(chin[1],hy-.2);
 /* upright bodies: keep the back clear of the head and the tail low */
 if(hy-back[1]<.2&&Math.abs(back[2]-head[2])<.3){back[1]=hy*.62;const q=best((x,y)=>Math.abs(x)<.14&&Math.abs(y-back[1])<.06,(x,y,z)=>-z);if(q)back[2]=q[2]*.9}
 if(Math.abs(tail[1]-back[1])<.16&&Math.abs(tail[2]-back[2])<.2)tail[1]=Math.max(.13,back[1]-.27);
 const skin=q=>{let b=0,bv=1e9;for(let i=0;i<n;i++){const x=p.getX(i)-q[0],y=p.getY(i)-q[1],z=p.getZ(i)-q[2],d=x*x+y*y+z*z;if(d<bv){bv=d;b=i}}return b};
 const coil=S.bones.some(b=>b.name==='seg1');return cache[m.id]={head:skin(head),chin:skin(chin),back:skin(back),tail:skin(tail),long:coil?.95:z1-z0,top}}
export function createStroke(G,C,A){const P=G.player,V=()=>new THREE.Vector3(),mid=V(),spot=V(),eye=V(),cam=V(),look=V(),q=V(),z4={head:V(),chin:V(),back:V(),tail:V()},scr={head:[0,0],chin:[0,0],back:[0,0],tail:[0,0]};
 const S={on:false,zone:null,warm:0,x:0,y:0,/* USE would stroke it now, if nothing else were asked */get offered(){return offer&&!S.on&&ready()}};let t=0,still=0,calm=0,hush=0,offer=false,again=0,vw=0,vh=0,yaw0=0,pitch0=0,by=0,purr=0,moved=0,joyT=0,joyN=0,size=80,lean=0,gave=0,found=false,el=null,ring=null,tip=null,vis=0,warmV=0,wT=0,dist=3,idleT=0,name='';
 const ui=()=>document.getElementById('ui'),nick=b=>b.nick||b.sp,cost=()=>{try{return G.home&&G.home.heartCost&&G.home.giveHearts?G.home.heartCost(A.data):0}catch(e){return 0}},can=()=>{const c=cost();return c>0&&G.save.can({heart:c})?c:0};
 const snd=(rate,vol)=>{const n=G.audio&&G.audio.names,own=n&&(Array.isArray(n)?n.includes('purr'):n.has?n.has('purr'):n.purr);try{G.audio.play(own?'purr':'pet',{pos:A.pos,vol:own?vol:vol*.6,rate})}catch(e){}};
 /* the prompt loses to everything else you could use. While stroking it is ours: hearts, or done */
 const o={pos:()=>S.on?P.pos:A.pos,r:2.6,pri:-99,long:1,label:()=>{if(!S.on)return'Stroke';const c=t>.7&&gave<=0?can():0;return c?'Give '+c+' hearts':'Done'},when:()=>S.on||offer&&ready(),fn:()=>{if(!S.on)return S.begin();if(t<.35)return;const c=t>.7&&gave<=0?can():0;if(c){gave=2.2;G.home.giveHearts(A.data)}else if(gave<=0)S.end()}};G.interact.add(o);
 const ready=()=>{o.r=2.1+A.radius+(offer?.6:0);return A.out&&A.data&&A.data.hp>0&&A.model&&A.model.root.visible&&!P.bonded&&!C.active&&!(G.battle&&G.battle.guardian)&&!P.frozen&&!P.sneaking&&P.grounded&&!P.swimming&&!P.aim.active&&!P.dead&&!C.busy(A)&&!(G.story&&G.story.busy)&&A.lift<.1&&Math.abs(A.pos.y-P.pos.y)<1.2&&C.water(A.pos.x,A.pos.z)===null};
 /* is this a moment to offer it at all? */
 const people=()=>{const L=G.town&&G.town.npcs;for(const k in L){const n=L[k];if(k!=='LOUIE'&&!n.hidden&&n.pos&&Math.hypot(n.pos.x-P.pos.x,n.pos.z-P.pos.z)<4.5)return true}for(const w of G.wild.list||[])if(w.guardian&&w.pos&&Math.hypot(w.pos.x-P.pos.x,w.pos.z-P.pos.z)<16)return true;return false};
 const rest=()=>G.playing&&hush<=0&&!(G.guardians&&G.guardians.event)&&Math.hypot(P.vel.x,P.vel.z)<.25&&P.grounded&&!P.bonded&&!P.picture&&!P.aim.ready&&!P.locked&&C.calmFor>8&&!ASKS[G.save.d.quest]&&!(G.ui&&(G.ui.meeting||G.ui.talking))&&!(G.joins&&G.joins.busy);
 function dom(){if(el)return;el=document.createElement('div');el.style.cssText='position:absolute;left:0;top:0;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;z-index:4;pointer-events:none;opacity:0;will-change:transform';
  ring=document.createElement('div');ring.style.cssText='position:absolute;inset:0;border-radius:50%;border:3px solid #14101e;background:#cfd6e2;display:grid;place-items:center;transition:background .18s linear';ring.innerHTML=G.ui&&G.ui.icon?G.ui.icon('hand'):'';const s=ring.querySelector('svg');if(s)s.style.cssText='width:64%;height:64%';el.append(ring);
  tip=document.createElement('div');tip.style.cssText='position:absolute;left:50%;transform:translateX(-50%);z-index:4;pointer-events:none;opacity:0;transition:opacity .3s;background:rgba(16,24,32,.78);color:#fff;font-weight:800;font-size:15px;line-height:1.25;padding:8px 14px;border-radius:16px;white-space:nowrap';ui().append(el,tip)}
 /* nothing solid, no hill and no water between a and the buddy. The bodies themselves do not count */
 function clear(x,y,z,wide){const W=G.world,n=9;for(let i=0;i<n;i++){const k=1-i/n,px=mid.x+(x-mid.x)*k,py=mid.y+(y-mid.y)*k,pz=mid.z+(z-mid.z)*k;if(Math.hypot(px-mid.x,pz-mid.z)<A.radius+.35)break;if(py<W.heightAt(px,pz)+.22)return false;if(W.free&&!W.free(px,pz,wide&&i<6?1:.18))return false;if(i===0){const w=W.waterAt(px,pz);if(w!==null&&py<w+.2)return false}}return true}
 function frame(){const M=measure(A.model),h=A.height,tall=innerWidth<innerHeight,asp=innerWidth/Math.max(1,innerHeight),fov=tall?46:36,tan=Math.tan(fov*Math.PI/360);{let dx=A.pos.x-P.pos.x,dz=A.pos.z-P.pos.z,d=Math.hypot(dx,dz)||1;const n=A.radius+.72;spot.set(P.pos.x+dx/d*n,0,P.pos.z+dz/d*n);if(G.world.free&&!G.world.free(spot.x,spot.z,A.radius*.6)||Math.abs(C.h(spot.x,spot.z)-P.pos.y)>.7)spot.copy(A.pos);spot.y=C.ground(spot.x,spot.z,P.pos.y+.8)}mid.set(spot.x,spot.y+M.top*h*.5,spot.z);
  dist=clamp(Math.max(M.top*h/(2*tan*(tall?.31:.52)),Math.max(M.long*.95,.75)*h/(2*tan*asp*(tall?.56:.42))),1.9,9);const up=.16*dist+.12*h,ux=spot.x-P.pos.x,uz=spot.z-P.pos.z,a0=Math.atan2(-uz,ux);let a=null,flip=1;
  /* beside the two of you, Will on the left of the picture and a little behind, away from where the thumbs are */
  for(let k=0;k<28&&a===null;k++){const i=k%14,m=i>=8?1:0,j=m?i-8:i,off=(tall?.85:.4)+(j+1>>1)*.3*(j%2?1:-1),b=a0+(m?Math.PI-off:off);if(clear(mid.x+Math.sin(b)*dist,mid.y+up,mid.z+Math.cos(b)*dist,k<14)){a=b;flip=m?-1:1}}
  if(a===null){let v=null;try{v=P.view&&P.view(mid,{d:dist,up})}catch(e){}if(v&&v.pos)a=Math.atan2(v.pos.x-mid.x,v.pos.z-mid.z)}
  if(a===null)a=Math.atan2(G.camera.position.x-mid.x,G.camera.position.z-mid.z);
  cam.set(mid.x+Math.sin(a)*dist,mid.y+up,mid.z+Math.cos(a)*dist);by=a-.85*flip;eye.set(mid.x+Math.sin(a-.45*flip)*3,mid.y+.5,mid.z+Math.cos(a-.45*flip)*3);
  /* it sits a little right of the middle and, held upright, in the top half: clear of the stick and the buttons */
  const nx=tall?.16:.12,ny=tall?.22:.06;look.set(mid.x-Math.cos(a)*nx*tan*asp*dist,mid.y-ny*tan*dist,mid.z+Math.sin(a)*nx*tan*asp*dist);P.shot({pos:cam,look,t:.75,fov})}
 const hint=()=>{const tall=innerWidth<innerHeight;vw=innerWidth;vh=innerHeight;tip.style.bottom=tall?'38.5%':'calc(var(--sb,0px) + 20px)';tip.style.left=tall?'37%':'46.5%';tip.style.top='auto'};
 S.begin=()=>{if(S.on||!ready())return false;S.on=true;offer=o.quiet=false;o.pri=99;o.r=99;t=0;purr=0;moved=0;joyT=0;joyN=0;gave=0;found=false;lean=.2;S.warm=warmV=0;S.zone=null;wT=0;idleT=0;yaw0=P.camYaw;pitch0=P.camPitch;P.frozen=true;P.vel.x=P.vel.z=0;name=A.data.sp;dom();frame();hint();again=.75;S.x=innerWidth*.5;S.y=innerHeight*.5;vis=0;tip.textContent='Drag to stroke. Walk to stop.';if(P.model.play)P.model.play('sit');snd(.8,.5);return true};
 S.end=back=>{if(!S.on)return;S.on=false;o.pri=-99;o.quiet=true;still=0;P.frozen=false;P.camYaw=yaw0;P.camPitch=pitch0;if(P.model.play)P.model.play(null);if(back!==false)P.shot(null,.55);if(el){el.style.opacity=0;tip.style.opacity=0}A.model&&A.model.lookAt&&A.model.lookAt(null);if(found&&G.save.write)G.save.write()};
 function joy(){G.emit('stroke',{buddy:A.data});joyT=4.5;joyN++;const b=A.data,F=G.save.d.fav=G.save.d.fav||{},m=A.model,first=F[b.sp]!==S.zone;F[b.sp]=S.zone;A.play('happy');q.copy(z4[S.zone]);C.fx('burst','heart',q,{n:first?12:6,size:.5});C.fx('burst','star',q,{color:'#ffe9a0',n:7,size:.4});snd(1.55,.9);if(G.audio.voice)try{G.audio.voice(b.sp,'happy',{pos:A.pos})}catch(e){}
  if(first){found=true;C.fx('ring',C.v(A.pos.x,A.pos.y+.1,A.pos.z),{color:'#ffb0d0',r:.9+m.height*.7,t:.7});tip.textContent=nick(b)+' loves it '+SAY[S.zone]+'.'}}
 /* called while on, in place of following */
 S.move=dt=>{const dx=spot.x-A.pos.x,dz=spot.z-A.pos.z,d=Math.hypot(dx,dz);P.yaw+=angDiff(P.yaw,Math.atan2(spot.x-P.pos.x,spot.z-P.pos.z))*(1-Math.exp(-9*dt));
  if(d>.04){const m=Math.min(d,Math.max(1.2,d*4)*dt);A.pos.x+=dx/d*m;A.pos.z+=dz/d*m}A.yaw+=angDiff(A.yaw,by)*(1-Math.exp(-(t<1.1?7:4)*dt));return d>.04?1.4:0};
 S.update=dt=>{const I=G.input;hush-=dt;if(!S.on){if(!rest()){still=calm=0;offer=false;return}still+=dt;calm=A.speed<.4&&A.notice.t<0?calm+dt:0;if(still<WAIT)return;if(!offer)offer=calm>.6&&ready()&&!people();else if(!ready())offer=false;return}
  /* the phone was turned: camera, hint and hand find their places again */
  if(innerWidth!==vw||innerHeight!==vh){const turned=innerWidth!==vw;hint();frame();if(turned)again=.75}
  const b=G.party.lead;if(!G.playing||C.active||P.dead||P.bonded||!A.out||!A.model||A.data!==b||b.sp!==name||b.hp<=0||C.busy(A)||G.battle&&G.battle.guardian){S.end();return}
  if(Math.hypot(I.move.x,I.move.y)>.3){S.end();return}
  if(I.pressed('bond')){S.end();P.bond();I.eat('bond');return}for(const k of BTN)if(I.pressed(k)){S.end();return}
  t+=dt;gave-=dt;joyT-=dt;P.vel.x=P.vel.z=0;
  /* the drag moves the hand, not the camera */
  const set=G.save.d.set||{},g=(I.device==='touch'?162:260)/(I.sens*(set.sens||1)),lx=I.look.x*g,ly=I.look.y*g*(I.device==='touch'?1.18:1)*(set.invert?-1:1);P.camYaw=yaw0;P.camPitch=pitch0;
  const M=measure(A.model),spin=joyT>3,W=innerWidth,H=innerHeight;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  if(!spin)A.model.root.updateMatrixWorld(true);for(const k of ZONES){const w=z4[k],s=scr[k];if(!spin){A.model.mesh.getVertexPosition(M[k],w);w.applyMatrix4(A.model.mesh.matrixWorld);q.copy(w).project(G.camera);s[0]=(q.x+1)/2*W;s[1]=(1-q.y)/2*H}x0=Math.min(x0,s[0]);x1=Math.max(x1,s[0]);y0=Math.min(y0,s[1]);y1=Math.max(y1,s[1])}
  q.set(A.pos.x,A.pos.y,A.pos.z).project(G.camera);y1=Math.max(y1,(1-q.y)/2*H-12);size=Math.max(60,Math.hypot(x1-x0,y1-y0));
  if((again-=dt)>0){S.x=(x0+x1)/2;S.y=(y0*.45+y1*.55)}S.x=clamp(S.x+lx,x0-34,x1+34);S.y=clamp(S.y+ly,y0-30,y1+20);const mv=Math.hypot(lx,ly);S.zones=scr;
  /* which spot, and how near the good one */
  let z=null,bd=1e9;for(const k of ZONES){const d=Math.hypot(scr[k][0]-S.x,scr[k][1]-S.y);if(d<bd){bd=d;z=k}}S.zone=z;const f=FAV[b.sp]||'head',fd=Math.hypot(scr[f][0]-S.x,scr[f][1]-S.y);S.warm=z===f?clamp(1.15-fd/size*.6,.8,1):clamp(1-fd/(size*.95),0,.7);S.fav=f;
  if(mv>1.2){idleT=0;moved+=dt;purr-=dt;if(purr<=0){purr=.36;snd(.72+.72*S.warm,.45+.35*S.warm)}
   if(z===f&&joyT<=0){wT+=dt;if(wT>.55){wT=0;joy()}}else wT=Math.max(0,wT-dt);
   if(joyT<3.2&&(lean-=dt)<=0){const n=A.play('lean')||A.play('cuddle')||A.play('happy');lean=Math.min(1.7,n||1.5);if(S.warm>.55)C.fx('burst','heart',z4[z],{n:1,size:.45})}}else idleT+=dt;
  A.model.lookAt&&A.model.lookAt(eye);
  warmV=damp(warmV,S.warm,7,dt);vis=Math.min(1,vis+dt*(t>.45?4:0));const wob=1+(mv>1.2?.08*Math.sin(t*22):0);el.style.transform='translate('+S.x.toFixed(1)+'px,'+S.y.toFixed(1)+'px) scale('+(wob*(.92+.16*warmV)).toFixed(3)+')';
  if(el._v!==vis){el._v=vis;el.style.opacity=vis}const w5=Math.round(warmV*5);if(el._w!==w5){el._w=w5;ring.style.background=WARM[w5]}
  const show=t>.6&&(joyN&&found?joyT>1.6:t<3.2||idleT>4);if(tip._s!==show){tip._s=show;tip.style.opacity=show?1:0}};
 const off=()=>{if(S.on)S.end();still=0};o.quiet=true;G.on('guardianLit',()=>{hush=20});G.on('newgame',()=>{hush=0});G.on('loaded',()=>{hush=0});G.on('hurt',off);G.on('faint',off);G.on('battleStart',off);G.on('guardianStart',off);G.on('mode',({to})=>{if(to!=='play'&&S.on)S.end()});G.on('newgame',off);G.on('loaded',off);
 G.on('grown',b=>{const F=G.save.d.fav;if(F)for(const k in EVO)if(EVO[k]===b.sp&&F[k]&&!F[b.sp])F[b.sp]=F[k]});
 return S}
const WAIT=3,ASKS={first:1,bond:1};/* steps of the story whose goal names another button */
const BTN=['throw','jump','dodge','sneak','m1','m2','m3','m4','swap','whistle','trick','menu','map'],WARM=['#cfd6e2','#dcd6cf','#ecd3a4','#ffcf6a','#ffb24a','#ff8fb4'];
