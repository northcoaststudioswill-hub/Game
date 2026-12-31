/* What BOTTIE does back (docs/COMPUTER.md F). On a morning after a prank hit him: six times in ten, surely after three, never two days running, one at a time. A drone drops it at dawn; he himself never comes into Sunkeep.
   Nothing of it takes, breaks, blocks or slows anything: no collider, no goal, no message. One thrown sprout, one USE, or the next dawn, and it is gone.
     sign   always the first: over the cottage door. Knocked down: 2 wood
     gnome  by the well. Whenever nobody looks it is a step nearer the cottage; by evening it is at his desk. Broken: confetti, 1 ore
   Saved in save.d.pranks.back: {id,day,k} k: how far the gnome has come, 0..STEPS, STEPS+1 at the desk */
import {THREE,clamp,damp,angDiff,dist2} from '../core/kit.js';import * as M from './pranks-models.js';
const SIGN=[0,2.78,3.22],ROPE=[-1.12,3.4],WELL=[-7.4,-26.2],STEPS=9,EVENING=18,PI=Math.PI;
const hash=n=>{let t=Math.imul(n^n>>>15,1|n)+0x6D2B79F5|0;t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};
export function createBack(G,{D,snd}){const P=()=>G.player,W=()=>G.world,v=new THREE.Vector3(),w=new THREE.Vector3(),fx=(n,...a)=>{try{G.fx[n](...a)}catch(e){}};let it=null,sg=null,gn=null,cour=null,bits=null,tick=0;
 const cottage=()=>G.home&&G.home.list?G.home.list.find(r=>r.b.k==='cottage'&&!r.con):null,out=(r,x,z)=>{const a=r.b.yaw||0,s=Math.sin(a),c=Math.cos(a);return[r.b.x+x*c+z*s,r.b.z-x*s+z*c]};
 const gone=()=>{if(!it)return;for(const f of it.off)f();const r=it.m.root;if(r.parent)r.parent.remove(r);it=null};
 function clear(){gone();if(cour){if(cour.m.parent)cour.m.parent.remove(cour.m);cour=null}if(bits){if(bits.root.parent)bits.root.parent.remove(bits.root);bits=null}}
 /* it is over: why 'sprout', 'use' or 'dawn' */
 function end(why){const d=D(),b=d.back;if(!b)return;d.back=null;d.backDay=G.sky.day;const hit=why!=='dawn';if(b.id==='sign'||hit)d.aft=b.id;
  if(it&&b.id==='sign'){const m=it.m;gone();if(hit){/* down it comes, on his own nail */G.scene.add(m.root);bits={root:m.root,rope:m.rope,t:0,vy:.8,y0:W().heightAt(m.root.position.x,m.root.position.z)+.5,hop:0,yaw:m.root.rotation.y};snd('break',{pos:m.root.position,vol:.8});G.save.give('wood',2)}}
  else if(it){const p=it.m.root.position;if(hit){v.copy(p);v.y+=.35;for(const c of['#ff5a8c','#ffd23f','#58d8ff','#7ee787'])fx('burst','petal',v,{n:7,color:c,size:.8});fx('burst','star',v,{n:8,color:'#ffffff',size:.7});fx('burst','spark',v,{n:12,color:'#c8dcf4'});fx('number',{x:p.x,y:p.y+1.1,z:p.z},'bzzt.','#8fd8ff');snd('confetti',{pos:p});snd('bottie_clank',{pos:p,vol:.5});G.save.give('ore',1)}gone()}else if(hit)G.save.give(b.id==='sign'?'wood':'ore',b.id==='sign'?2:1);
  G.emit('answer',{id:b.id,on:false})}
 /* ---- the sign ---- */
 function putSign(r){if(!sg)sg=M.board();const m=sg,[x,z]=out(r,SIGN[0]+1.02,SIGN[2]),y=r.y+SIGN[1]+.18;m.root.position.set(x,y,z);m.root.rotation.set(0,r.b.yaw||0,0);m.root.scale.setScalar(1);m.rope.visible=true;G.scene.add(m.root);const [rx,rz]=out(r,ROPE[0],ROPE[1]),[mx,mz]=out(r,.04,SIGN[2]+.1),mid=new THREE.Vector3(mx,y-.62,mz);
  it={id:'sign',m,r,sw:0,vs:0,t:0,off:[G.sprouts.mark({pos:mid,r:.95,hit:()=>{end('sprout');return'back'}}),G.interact.add({pos:new THREE.Vector3(rx,r.y,rz),r:1.05,pri:.7,label:'Pull the sign down',when:()=>!!it&&it.t>.4,fn:()=>{P().model.play&&P().model.play('pluck');end('use')}})]}}
 const LEAN=.12;function signTick(dt){const o=it.m.root;it.t+=dt;/* hangs by the right hand nail, moves in the wind and never settles straight */it.vs+=(-it.sw*22-it.vs*1.6+Math.sin(G.time*1.4)*.28)*dt;it.sw+=it.vs*dt;o.rotation.z=LEAN+it.sw}
 function fall(dt){const b=bits,o=b.root;b.t+=dt;b.vy-=16*dt;o.position.y+=b.vy*dt;o.rotation.z+=(b.hop?0:2.2)*dt;o.rotation.x=damp(o.rotation.x,b.hop?-1.35:-.35,b.hop?9:3,dt);o.position.x+=Math.sin(b.yaw)*(b.hop?.5:1.1)*dt;o.position.z+=Math.cos(b.yaw)*(b.hop?.5:1.1)*dt;const g=b.y0-(b.hop?.38:.1);if(o.position.y<g){o.position.y=g;if(b.hop<2){b.vy=b.hop?1.2:2.6;b.hop++;snd('plank',{pos:o.position});snd('land',{pos:o.position,vol:.5});v.copy(o.position);fx('burst','dust',v,{n:16,size:1.2})}else b.vy=0}
  if(b.t>1.5){const k=clamp(1-(b.t-1.5)*3,0,1);o.scale.setScalar(Math.max(.01,k));if(k<=0){v.copy(o.position);fx('burst','dust',v,{n:14,color:'#c89a5a'});o.parent.remove(o);bits=null}}}
 /* ---- the gnome ---- the way is a straight line, and he is only ever set down where there is room: nobody sees him cross a wall */
 function way(r){const e=out(r,1.75,3.9),L=[];for(let i=0;i<=STEPS;i++){const k=i/STEPS;let x=WELL[0]+(e[0]-WELL[0])*k,z=WELL[1]+(e[1]-WELL[1])*k;if(!W().free(x,z,.35)){const dx=e[0]-WELL[0],dz=e[1]-WELL[1],l=Math.hypot(dx,dz)||1;let ok=0;for(let j=1;j<26&&!ok;j++){const a=(j%2?1:-1)*Math.ceil(j/2)*.45,X=x-dz/l*a,Z=z+dx/l*a;if(W().free(X,Z,.35)){x=X;z=Z;ok=1}}}L.push([x,z])}return L}
 const HOP=1.05;
 function putGnome(r){if(!gn)gn=M.gnome();const m=gn,b=D().back;G.scene.add(m.root);m.root.scale.setScalar(1.45);const pos=()=>m.root.position;it={id:'gnome',m,r,L:way(r),un:0,seen:1,in:false,t:0,off:[G.sprouts.mark({pos,r:.45,h:.85,when:()=>!!it&&m.root.visible,hit:()=>{end('sprout');return'back'}}),G.interact.add({pos,r:1.3,pri:1.2,label:'Boot the gnome',when:()=>!!it&&m.root.visible&&it.t>.3,fn:()=>{P().model.play&&P().model.play('dodge');end('use')}})]};b.k=clamp(b.k||0,0,STEPS+1);stand()}
 /* set him where he has got to */
 function stand(){const b=D().back,m=it.m,o=m.root,k=b.k;if(k>STEPS){const c=G.cottage,s=c&&c.spot&&c.spot('desk'),rm=c&&c.room;it.in=true;if(s){const a=s.yaw,l=-s.w/2-.02;o.position.set(s.x+Math.cos(a)*l+Math.sin(a)*.72,s.y,s.z-Math.sin(a)*l+Math.cos(a)*.72);o.rotation.y=a+PI-.35}else if(rm){o.position.set(rm.x+.9,rm.y,rm.z+1.9);o.rotation.y=PI}else{o.position.set(1200.9,14,-38.1);o.rotation.y=PI}return}
  it.in=false;const[x,z]=it.L[k],n=it.L[Math.min(STEPS,k+1)];o.position.set(x,W().groundAt?W().groundAt(x,z,W().heightAt(x,z)+.6):W().heightAt(x,z),z);o.rotation.y=k<STEPS?Math.atan2(n[0]-x,n[1]-z):Math.atan2(it.r.b.x-x,it.r.b.z-z)}
 /* would anybody have caught him at it */
 function seen(){const o=it.m.root.position,i=G.inside&&G.inside.in==='cottage';if(!!i!==it.in)return false;v.copy(o);v.y+=.35;const d=v.distanceTo(G.camera.position);if(d>70)return false;v.project(G.camera);return v.z<1&&Math.abs(v.x)<1.06&&Math.abs(v.y)<1.08}
 function gnomeTick(dt){const b=D().back,m=it.m,s=seen();it.t+=dt;m.root.visible=!it.in||!!(G.inside&&G.inside.in==='cottage');
  if(s){it.un=0;it.seen=1}else{it.un+=dt;const late=G.sky.hour>=EVENING&&b.day===G.sky.day||G.sky.day>b.day,far=dist2(m.root.position,P().pos)<2.2;/* one step a look, or one every twenty seconds. Never while you stand on him */
   if(!far&&b.k<=STEPS){if(late&&it.un>.8&&G.cottage&&!(G.inside&&G.inside.in==='cottage')){b.k=STEPS+1;stand()}else if(b.k<STEPS&&(it.seen&&it.un>.7||it.un>20)){it.seen=0;it.un=0;b.k++;stand();if(dist2(m.root.position,P().pos)<14)snd('tick',{pos:m.root.position,vol:.7,rate:.6})}}}
  /* the head follows you, slowly, further than a neck should */const o=m.root.position,a=angDiff(m.root.rotation.y,Math.atan2(P().pos.x-o.x,P().pos.z-o.z));m.head.rotation.y=damp(m.head.rotation.y,a,2.4,dt)}
 /* ---- how it gets here: a drone brings it at dawn, if anybody is up to see it ---- */
 function carry(id,r){const m=cour?cour.m:M.courier();cour={m,t:0,id,r,done:0};const to=id==='sign'?out(r,0,SIGN[2]+.9):WELL,y=id==='sign'?r.y+4.4:15.6,a=Math.atan2(-300-to[1],-52-to[0]);/* from the Peak, north, where his tower is */cour.a=[to[0]+Math.cos(a)*34,y+13,to[1]+Math.sin(a)*34];cour.b=[to[0],y,to[1]];cour.next=G.time;G.scene.add(m);snd('zap',{pos:{x:to[0],y,z:to[1]},vol:.25,rate:.7})}
 function carryTick(dt){const c=cour,m=c.m;c.t+=dt;const T=2.1,k=c.t<T?1-Math.pow(1-c.t/T,2):c.t<T+.7?1:1-Math.pow(clamp((c.t-T-.7)/2,0,1),2);m.position.set(c.a[0]+(c.b[0]-c.a[0])*k,c.a[1]+(c.b[1]-c.a[1])*k+Math.sin(G.time*5)*.12,c.a[2]+(c.b[2]-c.a[2])*k);m.rotation.y+=dt*2;m.rotation.z=Math.sin(G.time*7)*.12;
  if(!c.done&&c.t>T+.35){c.done=1;show(1)}if(c.t>T+2.7){m.parent&&m.parent.remove(m);cour=null}}
 function show(fresh){const b=D().back,r=cottage();if(!b||!r||it||b.id!=='sign'&&b.id!=='gnome')return;if(b.id==='sign')putSign(r);else putGnome(r);if(fresh&&it){const p=it.m.root.position;if(b.id==='sign'){it.sw=-.5;it.vs=5}snd('plank',{pos:p});snd('talk_bot',{who:'BOTTIE',pitch:1.5,pos:p,vol:.5});fx('burst','dust',{x:p.x,y:p.y-(b.id==='sign'?.6:0),z:p.z},{n:14})}}
 function bring(id){const d=D();d.back={id,day:G.sky.day,k:0};d.owe=0;d.n++;G.emit('answer',{id,on:true});const r=cottage(),up=G.mode==='play'&&!(G.inside&&G.inside.in)&&r&&Math.hypot(P().pos.x-r.b.x,P().pos.z-r.b.z)<55;if(up)carry(id,r);else show()}
 /* one look a day, at dawn */
 function dawn(){const d=D(),day=G.sky.day;if(G.sky.hour<6)return;if(d.back&&day>d.back.day){end('dawn');return}
  if(d.back||!d.owe||day<=d.hit||day<=d.backDay+1||!cottage()||d.roll>=day)return;/* the dice fall once for every day he was hit */if(d.owe<3&&d.roll>d.hit)return;d.roll=day;if(d.owe<3&&hash(day*131+d.said.length*7+29)>=.6)return;bring(d.n%2?'gnome':'sign')}
 return{clear,end,seen:()=>!!it&&seen(),get it(){return it},get courier(){return!!cour},reset(){clear();tick=0},
  force(id,o={}){if(!['sign','gnome'].includes(id)||!cottage())return false;clear();const d=D();d.back={id,day:o.day||G.sky.day,k:o.k||0};d.n++;if(o.drone)carry(id,cottage());else show();return true},
  update(dt){if(bits)fall(dt);if(cour)carryTick(dt);if(it){const r=cottage();if(!D().back)gone();else if(!r||r!==it.r){/* the cottage was moved or taken down: it waits for the next one */gone()}else if(it.id==='sign')signTick(dt);else gnomeTick(dt)}
   if((tick-=dt)>0)return;tick=.5;if(G.mode!=='play'&&G.mode!=='menu')return;dawn();if(D().back&&!it&&!cour)show()}}}
