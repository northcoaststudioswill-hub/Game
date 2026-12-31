/* The ride on the wheel (place-wheel.js): who sits in it, how it stops, how you leave it, and the seat that comes off. createRide(S), S the wheel's own state.
   ride.on he is in it · seat which one · stuck the branch has it · wild seconds since the branch let go · push -1..1 his weight, forward and back · crew: S.crew, the sprouts in the seats {in 0..1, seat, side} */
import {THREE,clamp,damp,angDiff} from '../core/kit.js';
const {sin,cos,PI,abs,max,min,hypot}=Math,FOOT=-1.70,LIE=[241.2,67.6],LYAW=1.24;
export function createRide(S){const{G,W,K,YT,R,N,AX}=S,v=new THREE.Vector3(),u=new THREE.Vector3(),q=new THREE.Quaternion(),qa=new THREE.Quaternion(),e=new THREE.Euler(),one=new THREE.Vector3(1,1,1),MI=S.MW.clone().invert(),QI=new THREE.Quaternion().setFromRotationMatrix(MI);
 const r={on:false,seat:0,stuck:0,wild:0,push:0,cracks:0};let t=0,air=null,drop=null,owe=0,bye=[],said=-99,yaw0=0,pit0=0,k=0,ck=0,mark=[],lyO=null,dere=0,hush=0;const cp=new THREE.Vector3(),cl=new THREE.Vector3(),sp=new THREE.Vector3(),sl=new THREE.Vector3(),shot={pos:cp,look:cl,t:0,fov:60};let sf=56;
 const full=i=>{let n=0;for(const h of S.crew)if(h.seat===i)n++;return n},room=i=>i!==S.gap&&full(i)<(r.on&&i===r.seat?0:2),hub=()=>S.w(0,AX,1.6,u);
 /* ---- Derek, from the van ---- */
 /* over his head if he is in the picture, else just his voice */
 function derek(){const n=G.town&&G.town.npcs&&G.town.npcs.DEREK;if(!n||hypot(n.pos.x-S.X,n.pos.z-S.Z)>70||G.time-said<70||K.busy()||G.voice&&G.voice.busy)return;let at=null;try{at=G.life.where('DEREK')}catch(e){}if(n.hidden&&!(at&&at.in))return;if(at&&/sleep|doze|lie/.test(at.act||''))return;if(K.say('DEREK','I can fix that.',{far:75,t:2.6})||K.say('','DEREK: I can fix that.',{t:2.6}))said=G.time}
 r.creaked=()=>{if((S.go||r.on)&&!r.stuck&&Math.random()<.25)derek()};
 /* ---- sprouts in the seats ---- */
 function board(s,i){if(!room(i))return false;const h=K.lend(s,{lost(h){const j=S.crew.indexOf(h);if(j>=0)S.crew.splice(j,1)}})[0];if(!h)return false;enter(h,i,0);return true}
 function enter(h,i,wait){let sd=1;for(const o of S.crew)if(o.seat===i)sd=-o.side;h.own=1;h.seat=i;h.side=sd;h.in=0;h.wait=wait;h.from=h.pos.clone();h.T=.32;h.up=.3;h.jig=Math.random()*6;S.crew.push(h);return h}
 function crew(dt){for(let i=S.crew.length-1;i>=0;i--){const h=S.crew[i];if(h.gone){S.crew.splice(i,1);continue}const m=h.model,o=m.root;
   if(h.wait>0){h.wait-=dt;h.model.setMove(0,{});if(h.wait<=0){S.at(h.seat,0,-1.2,0,v);const d=v.distanceTo(h.pos);h.T=.38+d*.045;h.up=1.2+d*.12;h.from.copy(h.pos);m.play('throw');m.setTuck(true);h.fly=1;K.snd('sprout_throw',h.pos,{vol:.5})}}
   else{if(h.in<1){h.in=min(1,h.in+dt/h.T);S.at(h.seat,-.05,-1.2,.33*h.side,v);h.pos.lerpVectors(h.from,v,h.in);h.pos.y+=sin(h.in*PI)*h.up;if(h.fly)o.rotation.x+=dt*13;if(h.in>=1){h.fly=0;m.setTuck(false);o.rotation.x=0;S.sv[h.seat]+=.5*(Math.random()<.5?-1:1);if(!r.on)S.vel-=.05;m.play('cheer');K.snd('bounce',h.pos,{vol:.6});K.fx('burst','puff',h.pos,{n:3,size:.6})}}
    else{h.jig+=dt*(S.go?9:3);S.at(h.seat,-.05+(S.go&&!r.wild?.1*sin(h.jig*.5):0),-1.2+(S.go?abs(sin(h.jig))*.07:0),.33*h.side,h.pos);if(r.wild>0?Math.random()<dt*1.2:Math.random()<dt*.12)m.play('cheer')}
    h.yaw=YT}
   o.position.copy(h.pos);o.rotation.y=h.yaw;o.rotation.z=S.sw[h.seat]*.4;m.setMove(0,h.fly?{air:true}:{});m.update(dt)}
  /* the ones that are getting out, one after the other */
  if(bye.length)for(let i=bye.length-1;i>=0;i--){const b=bye[i];if((b.t-=dt)<=0){bye.splice(i,1);if(!b.h.gone){b.h.model.setTuck(false);K.snd('sprout_happy',b.h.pos,{vol:.5});K.home(b.h)}}}
  /* one that was thrown and is on its way past a seat */
  if(K.d<48&&G.sprouts&&!K.busy()&&S.crew.length<22)for(const s of G.sprouts.list){if(s.state!=='fly'||s.t<.1)continue;for(let i=0;i<N;i++){if(!room(i))continue;S.at(i,0,-1.1,0,v);if(v.distanceToSquared(s.pos)<1.35){board(s,i);break}}if(s.gone)break}}
 const allOut=(gap=.12,wait=0)=>{let n=0;for(const h of S.crew)if(!h.bye){h.bye=1;bye.push({h,t:wait+gap*n++})}};
 K.ready(()=>{const lead=new THREE.Vector3();for(let i=0;i<N;i++){const pos=new THREE.Vector3();G.sprouts.mark({pos:()=>{S.at(i,0,-1.15,0,pos);const a=S.a(i),f=S.vel*R*.5;lead.set(cos(a)*f,sin(a)*f,0).transformDirection(S.MW).multiplyScalar(abs(f));return pos.add(lead)},r:.85,range:26,things:false,/* before the two who live here: a tap in front of the wheel is meant for the wheel */pri:2.2,when:()=>K.d<32&&!r.on&&room(i)&&(i%2===0||S.a(i)>-2.4)&&!K.busy(),quiet:()=>G.battle.active||S.a(i)>1.9||S.a(i)<-1.9,hit:s=>board(s,i)?'stay':'back'})}
  G.on('whistle',()=>{if(r.on){for(const h of S.crew)h.model.play('cheer')}else allOut(.09)})});
 /* ---- getting in ---- */
 const lowest=()=>{let b=-1,bd=9;for(let i=0;i<N;i+=2){if(i===S.gap||full(i))continue;const a=abs(S.a(i));if(a<bd){bd=a;b=i}}if(b<0||bd>.95)for(let i=0;i<N;i+=2)if(i!==S.gap){const a=abs(S.a(i));if(a<bd){bd=a;b=i}}return b};
 const foot=(o)=>S.at(r.seat,-.02,FOOT,0,o),step=S.w(0,0,3.6);
 const sit=K.sit({at:()=>{foot(v);return[v.x,v.z,v.y,YT]},yaw:YT,h:.5,cam:null,stay:1,use:[step.x,step.z],r:2.7,pri:.6,out:()=>[step.x,step.z],when:()=>!drop&&!owe&&(r.on||(r.seat=lowest())>=0),
  keys:{jump:leap,act:leap,dodge:leap,throw:()=>{},bond:()=>{},sneak:()=>{},whistle:()=>{}},
  on(){r.on=true;r.stuck=r.wild=r.cracks=0;t=0;k=0;const P=G.player;for(const h of S.crew.slice())if(h.seat===r.seat){h.bye=1;h.gone||K.home(h)}yaw0=P.camYaw=YT+PI;pit0=P.camPitch;sp.copy(G.camera.position);G.camera.getWorldDirection(sl).multiplyScalar(6).add(sp);sf=G.camera.fov;S.sv[r.seat]+=.9;S.vel+=.03;S.song.creak(P.pos,.8);
   /* they all want in: up into the seats next to his, the low ones first */
   const L=K.lend(max(0,6-S.crew.length)),I=[...Array(N).keys()].filter(i=>i!==r.seat&&i!==S.gap).sort((a,b)=>abs(S.a(a))-abs(S.a(b)));L.forEach((h,i)=>enter(h,I.find(j=>!full(j))??I[i%I.length],.35+i*.14))},
  off(why){r.on=false;r.stuck=0;r.wild=0;r.push=0;const P=G.player;if(P.picture)P.shot(null,why==='jump'?.85:why==='you'?.8:0);if(why!=='reset'){allOut(.13,why==='jump'?.25:.3);if(why==='jump'||why==='you')if(!K.mem().gap)owe=.75}}});
 r.sit=sit;
 /* ---- getting out: from low down a hop, from up there everything ---- */
 function leap(){if(t<.7)return;const P=G.player,h=P.pos.y-S.G0;if(h<2.6){sit.stand('you');return}P.stamina=max(P.stamina,85);sit.stand('jump');P.camYaw=YT+PI;P.grounded=false;P.pos.y+=.15;P.vel.set(sin(YT)*6.4,6.8,cos(YT)*6.4);air={top:P.pos.y,t:0,hold:0};S.sv[r.seat]-=2.2;S.wv+=.5;K.snd('jump',P.pos);K.snd('bounce',P.pos);P.model.play&&P.model.play('cheer');for(const h of S.crew)h.model.play('cheer');if(h>14){S.petals(10);S.shake=.7}}
 /* nobody is hurt by a wheel: whoever only tapped JUMP has the glider open before the ground is there */
 function flight(dt){const P=G.player;air.t+=dt;air.top=max(air.top,P.pos.y);const g=W.groundAt(P.pos.x,P.pos.z,P.pos.y);if(P.grounded&&air.t>.2||P.swimming||P.dead||P.frozen||G.mode!=='play'||air.t>25){if(air.hold)G.input.set('jump',false);air=null;return}
  if(!air.hold&&!P.gliding&&P.vel.y<0&&P.pos.y-g<9.5&&air.top-P.pos.y>5.5){air.hold=1;P.stamina=max(P.stamina,30);G.input.set('jump',true)}}
 /* ---- the ride ---- */
 function go(dt){t+=dt;const P=G.player,a=S.a(r.seat);r.push=clamp(G.input.move.y,-1,1);if(!sit.on){r.on=false;return}
  if(!r.stuck&&!r.wild&&a<-2.98&&a>-3.12&&S.vel<0){r.stuck=.001;r.cracks=0;hush=0;S.wv=-S.vel*2.4;S.vel=0;S.sv[r.seat]+=1.9;S.jolt(.8);S.shake=1;S.petals(16);const p=hub();K.snd('thud',p,{vol:1});K.snd('clack',P.pos,{vol:.9});K.snd('tree_fall',P.pos,{vol:.25,rate:1.5});K.fx('shake',.35);S.song.creak(P.pos,1);G.input.rumble&&G.input.rumble(.5,.2)}
  if(r.stuck){r.stuck+=dt;if(!hush&&r.stuck>2.1){hush=1;said=-99;derek()}
   /* he can rock it loose. It takes three good ones; or wait, it is only a branch */
   const s=S.sw[r.seat];if(ck>0)ck-=dt;if(r.stuck>1.4&&s>.36&&S.sv[r.seat]>0&&ck<=0){ck=.75;r.cracks++;S.shake=.8;S.petals(6);S.wv-=.35;K.snd('chop',P.pos,{vol:.8});S.song.creak(P.pos,.7);K.fx('shake',.12)}
   if(r.cracks>=3||r.stuck>16){r.stuck=0;r.wild=.001;S.vel=-.35;S.bend=.75;S.bv=0;S.held=0;S.shake=1.2;S.petals(26);S.sv[r.seat]-=1.6;K.snd('tree_fall',P.pos,{vol:.7,rate:1.3});K.fx('shake',.3);for(const h of S.crew)h.model.play('cheer');P.model.play&&P.model.play('cheer')}}
  else if(r.wild){r.wild+=dt;if(r.wild>1&&Math.random()<dt*2)S.song.creak(P.pos,.8);if(a<.05&&a>-.6&&r.wild>1){S.vel*=.2;S.jolt(.4);K.snd('land',P.pos);sit.stand('you')}}}
 /* his feet, and the picture: over his shoulder from the open side. Turning the view still turns it */
 function view(dt){const P=G.player;foot(P.pos);P.vel.set(0,0,0);P.model.root.position.copy(P.pos);k=min(1,k+dt/1.5);const tall=G.camera.aspect<1,h=clamp((P.pos.y-S.G0)/20,0,1),dy=angDiff(yaw0,P.camYaw),pit=clamp((tall?.10:.05)+(tall?.26:.2)*h*h+(P.camPitch-pit0),-.35,1.2),D=tall?6.6:5.4,az=YT+PI+(tall?.40:.52)-.12*h+dy;
  u.copy(P.pos);u.y+=1.25;const x=u.x+sin(az)*cos(pit)*D,y=max(u.y+sin(pit)*D+.35,W.heightAt(u.x+sin(az)*D,u.z+cos(az)*D)+.6),z=u.z+cos(az)*cos(pit)*D,e=k*k*(3-2*k);
  /* it looks past him, a little to the side he looks to, so the valley has the picture */
  const L=2.2,lx=u.x-sin(az)*L+cos(az)*(tall?.1:.9),ly=u.y+(tall?.35:.45),lz=u.z-cos(az)*L-sin(az)*(tall?.1:.9);cp.set(x,y,z);cl.set(lx,ly,lz);if(k<1){cp.lerpVectors(sp,cp,e);cl.lerpVectors(sl,cl,e)}shot.fov=sf+((tall?70:60)-sf)*e;P.shot(shot)}
 /* ---- the seat that comes off ---- */
 const lieG=()=>W.heightAt(LIE[0],LIE[1]),rest={p:new THREE.Vector3(),q:new THREE.Quaternion()};
 {const g=lieG(),n=W.normalAt(LIE[0],LIE[1]);rest.p.set(LIE[0],g+1.67,LIE[1]);rest.q.setFromEuler(new THREE.Euler(0,LYAW-PI/2,0)).premultiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(n.x,n.y,n.z).lerp(new THREE.Vector3(0,1,0),.3).normalize())).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.07,0,-.05)))}
 let box=null;const lie=on=>{if(on&&!box)box=K.solid({x:LIE[0],z:LIE[1],r:.62,top:lieG()+.45});else if(!on&&box){box();box=null}};
 r.fallen=m=>{if(drop){m.compose(v.copy(drop.p).applyMatrix4(MI),q.copy(drop.q).premultiply(QI),one)}else m.compose(v.copy(rest.p).applyMatrix4(MI),q.copy(rest.q).premultiply(QI),one)};
 function letGo(){/* the one he sat in, if it is high enough to be worth it, else the highest */let i=r.seat;if(S.a(i)>-2.2&&S.a(i)<2.2){i=-1;let b=-9;for(let j=0;j<N;j+=2){const y=-cos(S.a(j));if(y>b){b=y;i=j}}}S.gap=i;K.mem().gap=i+1;const p=S.pin(i,new THREE.Vector3()).applyMatrix4(S.MW);drop={t:0,s:0,a:p.clone(),p,q:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),YT-PI/2),q0:null,T:Math.sqrt(2*max(3,p.y-rest.p.y)/20),n:0};drop.q0=drop.q.clone();S.song.creak(p,1);K.snd('clang',p,{vol:.5})}
 function falling(dt){const d=drop;d.t+=dt;if(d.s===0){/* by one hook */const k=min(1,d.t/.55);d.p.copy(d.a);d.p.y-=.35*k;d.q.copy(d.q0).multiply(qa.setFromEuler(e.set(.75*k+.06*sin(d.t*30),0,.2*sin(d.t*9))));if(d.t>.75){d.s=1;d.t=0;d.b=d.p.clone();d.q0.copy(d.q)}}
  else if(d.s===1){const k=min(1,d.t/d.T);d.p.lerpVectors(d.b,rest.p,k);d.p.y=d.b.y+(rest.p.y-d.b.y)*k*k-.3*k;d.q.copy(d.q0).slerp(rest.q,k).multiply(qa.setFromEuler(e.set(k*(1-k)*9,0,(1-k)*k*14)));if(k>=1){d.s=2;d.t=0;v.copy(rest.p).setY(rest.p.y-1.6);K.snd('boom',v,{vol:.55});K.snd('clang',v,{vol:1});K.snd('thud',v);K.fx('shake',K.d<30?.45:.15);K.fx('burst','dust',v,{n:22,size:1.3});K.fx('burst','spark',v,{n:8});K.fx('ring',v,{color:'#e8d8b0',r:3.4,t:.5})}}
  else{/* once more, and then it stays */const k=min(1,d.t/.62),b=sin(k*PI)*(1-.35*k);d.p.copy(rest.p);d.p.y+=b*1.05;d.q.copy(rest.q).multiply(qa.setFromEuler(e.set(.28*b,0,-.38*b)));if(k>=1){drop=null;lie(1);v.copy(rest.p).setY(rest.p.y-1.6);K.snd('land',v);K.snd('clack',v);K.fx('burst','dust',v,{n:8});dere=1}}}
 /* it fell the right way up, looking at the road. The picture is from the road: him, and what it fell off */
 r.bench=K.sit({at:()=>[LIE[0]+sin(LYAW)*.02,LIE[1]+cos(LYAW)*.02,lieG()-.02],yaw:LYAW,h:.5,use:LIE,r:2.4,when:()=>S.gap>=0&&!drop,beside:[LIE[0]-cos(LYAW)*1.3,LIE[1]+sin(LYAW)*1.3],
  cam:tall=>{const g=lieG(),D=tall?6.4:6.2,a=LYAW+(tall?.12:.34);return{pos:new THREE.Vector3(LIE[0]+sin(a)*D,g+(tall?1.3:1.1),LIE[1]+cos(a)*D),look:new THREE.Vector3(LIE[0]-sin(LYAW)*2,g+(tall?5.6:3.5),LIE[1]-cos(LYAW)*2),fov:tall?80:66,t:1.4}}});
 r.reset=()=>{r.on=false;r.stuck=r.wild=r.push=0;if(air&&air.hold)G.input.set('jump',false);air=drop=null;owe=dere=0;bye.length=0;const g=K.mem().gap|0;S.gap=g>0&&g<=N&&g%2===1?g-1:-1;lie(S.gap>=0)};
 r.update=(dt,d)=>{if(r.on)go(dt);if(r.on)view(dt);if(air)flight(dt);if(owe>0&&!r.on&&(owe-=dt)<=0){owe=0;if(S.gap<0)letGo()}if(drop)falling(dt);if(dere>0&&(dere-=dt)<=0){dere=0;said=-99;derek()}crew(dt)};
 return r}
