/* G.van: Derek's Flow Pros van. It has good days and bad days (docs/LORE.md). The way it goes: life-van-road.js. How it looks while it is out: life-van-model.js; at home life-things-models.js draws it.
   FOR OTHERS
   state     'home' it stands at its old place | 'drive' | 'stop' it runs and stands somewhere, they have got out | 'broken' it stands dead, bonnet up (also at its old place on a bad day)
   day       'good' it runs today | 'bad'        pos {x,y,z}   yaw   v metres a second
   on(who)   does DEREK or MARCUS sit in it now; on() the list of who does
   to(place) call it for a job: [x,z], {x,z}, or 'sunkeep' 'town' 'meadow' 'lake' 'home'. It comes as near as a road goes and they get out -> Promise<bool>: true it is here, false it does not come
             (a bad day: they walk; also at night, before the step 'stone', while a Guardian or a fight is about). Then it waits: done() sends it home, else it goes by itself after a minute and a half
   where()   a word for where it is: 'home' 'road' 'bridge' 'sunkeep' 'town' 'meadow' 'lake' 'job' (the phone asks where they call from)
   event     'van' {state,day} at every change
   snap()    be where the hour says, at once (life.js, when time jumps)   want(n,block) what Derek and Marcus do about it (life.js)   push(end) as if USE was pressed; end 'go' or 'die' for tests
   Saved: save.d.life.van {day,ok}: pushed until it ran, that day. A save without it works.
   A day here turns at half past five. From the step 'stone' on every even day is good; on every third of those it only gets so far. Never during the King, Bottie or the end. */
import {THREE,clamp,damp,angDiff} from '../core/kit.js';import {QUESTS} from './life-days.js';import {createVanRoads,HOME} from './life-van-road.js';import {createVanBody,FRONT,BACK,TRACK,NOSE,TAIL,HALF} from './life-van-model.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,ND=270/9.5,DD=570/14.5,secs=h=>h<5.5?h*ND:h<20?5.5*ND+(h-5.5)*DD:5.5*ND+14.5*DD+(h-20)*ND,LEAVE=7.7,EVEN=18.3;
const SPOT={gate:[59,-53.7],layby:[104,130.5],town:[-128,80.7],lake:[238,88.6]},CALL={sunkeep:null,town:SPOT.town,meadow:SPOT.layby,lake:SPOT.lake,home:null};
/* where it gives up, now and then: in sight of its own porch; at the gate of Sunkeep; on the road into the Hollow; before the arch of the town */
const DEAD=[[273,30],[66,-50.4],[168,140],[-122,80.2]];
/* ours. Few and short: the old ones are in life-lines.js and town-talk.js */
const SAY={block:[['MARCUS',"Bro. Move. She can't stop, she can only give up."],['DEREK','Beep. ...I said beep.']],die:[['DEREK','...There she goes.'],['MARCUS',"That's not smoke, bro. That's her soul."]],push:['DEREK','From the ass end, Will. She likes it.'],goes:['DEREK','SHE LIVES. Nobody touch anything.'],dies:['DEREK','She finished early. Happens.'],
 back:['DEREK',"And she's going home. Good girl."],gate:['MARCUS','You late, bro? You look late.'],town:['MARCUS','Free estimate, bro. Four hundred.'],layby:['MARCUS','Safety meeting, bro. We have a lot of those.'],lake:['MARCUS','Dewmist was full, bro. This is the staff toilet.'],wave:['DEREK','What. I got one gear and I was using it.']};
const TALK=[['Yo! She started. Nobody breathe on her.','If the heater smells like ass, that is not the heater.'],'I would give you a lift. The bucket has your seat.'];
export function createVan(G,T,L){
 const W=G.world,N=T.npcs,R=createVanRoads(),V=createVanBody(),v=new THREE.Vector3(),u=new THREE.Vector3(),rnd=Math.random,P=()=>G.player.pos,H=(x,z)=>W.heightAt(x,z),kitP=()=>(G._places||[]).find(p=>p.name==='DEREK'),hyp=Math.hypot;
 const S={mode:'home',out:false,s:0,vel:0,trip:null,clocked:false,ei:0,left:0,plan:null,day:0,doneDay:0,bon:0,hold:0,honkT:0,putT:0,smT:0,bangT:9,flag:0,box:null,seenBad:null,job:null,no:0,script:null,wait:0,lineT:0,home:0,stopk:'',fails:0,wet:0},pos=new THREE.Vector3(HOME[0],H(HOME[0],HOME[1]),HOME[1]);let yaw=HOME[2],gear=1,pitch=0,roll=0,snapY=true,tick=0,blk={},bn=0,last='';
 V.root.visible=false;G.scene.add(V.root);/* one tree stood in his way out */if(G.flora&&G.flora.clearArea)G.flora.clearArea(268.2,49.5,1.6);
 const say=(id,t)=>{const n=N[id];return!!(G.voice&&n&&!n.hidden&&G.voice.over(id,t,{now:1,far:17}))},snd=(n,o={})=>G.audio.play(n,{pos,...o}),puff=(at,o)=>G.fx.burst&&G.fx.burst('puff',at,o);
 const w2=(x,z)=>{const s=sin(yaw),c=cos(yaw);return[pos.x+x*c+z*s,pos.z-x*s+z*c]},rel=(x,z,f=0,o={},k='vanstop')=>{const[X,Z]=w2(x,z);const q={...o};if(o.near)q.near=w2(...o.near);return[X,Z,yaw+f,q,k]};
 const dist=()=>hyp(P().x-pos.x,P().z-pos.z),seenAt=(x,z)=>L.seen(x,z,4,G.phone?110:130),seen=()=>seenAt(pos.x,pos.z)||dist()<7;
 /* ---- what kind of day ---- */
 const vday=()=>G.sky.day-(G.sky.hour<5.5?1:0),q=()=>QUESTS.indexOf(G.save.d.quest),mem=()=>L.D.van||{},crew=()=>{const d=vday();return q()>=9&&d%2===0};
 function plan(){const d=vday(),Q=q(),run=Q>=9&&Q!==11&&Q!==12&&Q!==13,ok=mem().day===d&&mem().ok,as=G.save.d.asks||{},tub=!!(as.done&&as.done.tub)||/tub/.test(G.asks&&G.asks.now&&G.asks.now.id||'');let k='bad',i=0;if(run&&ok)k='ran';else if(run&&d%2===0&&!tubNow()){i=d/2;k=i%3===2?tub?'lake':'dead':i%2?'gate':'town'}return{d,k,i,key:d+k}}
 /* the cold tub is asked for in the evening, at the van: that day it stays */const tubNow=()=>/tub/.test(G.asks&&G.asks.now&&G.asks.now.id||'');
 const trips={};function tripOf(p){if(trips[p.k+p.i%8])return trips[p.k+p.i%8];const l=p.k==='gate'?[{exit:1},{to:SPOT.gate},{stop:'gate',t:30},{to:SPOT.lake,off:2},{stop:'lake',t:28},{to:R.JOIN},{enter:1}]:p.k==='town'?[{exit:1},{to:SPOT.layby,off:2.6},{stop:'layby',t:28},{to:SPOT.town},{stop:'town',t:30},{to:SPOT.lake,off:2},{stop:'lake',t:24},{to:R.JOIN},{enter:1}]:p.k==='lake'?[{exit:1},{to:SPOT.lake,off:2},{stop:'lake',t:60},{to:R.JOIN},{enter:1}]:null;
  if(l)return trips[p.k+p.i%8]=R.drive({x:HOME[0],z:HOME[1],yaw:HOME[2]},l);/* it dies fourteen metres before the end of its line, so that there is something to push it along */
  const D=DEAD[(p.i-2)/3%4|0],t=R.drive({x:HOME[0],z:HOME[1],yaw:HOME[2]},[{exit:1},{to:D,off:2.4}]);const e=t.L-14,o={};t.stops.push({name:'dead',s:e,t:1e6});const tt=t.time(e);Object.assign(t.stops[t.stops.length-1],{t0:tt,t1:1e7,i:-1});t.dead=e;t.at0=t.at;t.at=(w,o)=>w>=tt?(o.s=e,o.stop=t.stops[t.stops.length-1],o):t.at0(w,o);return trips[p.k+p.i%8]=t}
 const homeTrip=(o={})=>{const c={x:pos.x,z:pos.z,yaw},l=[],r=R.route(pos.x,pos.z,R.H0.x,R.H0.z),a=r[r.length-2]||[pos.x,pos.z],ne=a[1]<R.H0.z&&hyp(a[0]-R.H0.x,a[1]-R.H0.z)>3;if(o.lake)l.push({to:SPOT.lake,off:2},{stop:'lake',t:24});else if(ne)l.push({to:[247,75]});l.push({to:R.JOIN},{enter:1});return R.drive(c,l)};
 /* seconds since it left */const clock=()=>{const h=G.sky.hour;return secs(h)-secs(LEAVE)+(h<5.5?secs(23.999):0)};
 const free=()=>{const g=G.guardians;return!(g&&g.event)&&!(G.battle&&G.battle.guardian)};
 const held=()=>{const B=G.battle,u=G.ui;return G.mode!=='play'&&G.mode!=='build'||!free()||B&&B.active&&dist()<60||G.tales&&G.tales.now&&dist()<60||G.story&&G.story.busy&&dist()<60||G.joins&&G.joins.busy&&dist()<40||u&&u.meeting};
 /* ---- who sits in it ---- */
 const sits=id=>{const n=N[id];return!!(n&&!n.hidden&&!n.by&&n.L&&n.L.st==='at'&&n.L.key==='vanride')},inBack=id=>{const n=N[id];return!!(n&&n.hidden&&n.L.key==='in:van')};
 const SEAT={DEREK:[.5,.42],MARCUS:[-.5,.36]},ride=id=>blk['r'+id]||(blk['r'+id]=[-1-(id==='MARCUS'),()=>{const[x,z]=w2(...SEAT[id]);return[x,z,yaw,{h:.5,near:w2(2.7,-1.38)},'vanride']},id==='DEREK'?'drive':'',{put:1,v:3,cyc:id==='DEREK'?[[0,'drive',60]]:[[0,'',7],[0,'laugh',2.4],[0,'doze',11],[0,'',4],[0,'dab',3.1],[0,'',9]]}]);
 function carry(dt){for(const id in SEAT){const n=N[id];if(!n)continue;const m=n._m;if(sits(id)&&(S.out||S.mode!=='home')){v.set(SEAT[id][0],.76+V.y,SEAT[id][1]).applyMatrix4(V.root.matrix);n.pos.copy(v);n.yaw=n.face=yaw;const l=n.L.place;if(l){l.x=v.x;l.z=v.z;l.yaw=yaw}n.sit=.5;n.far=120;n.riding=1;if(m){m.root.rotation.order='YXZ';m.root.rotation.x=pitch+V.nod;m.root.rotation.z=roll+V.sway}}
   else if(n.riding){n.riding=0;n.far=undefined;if(m){m.root.rotation.order='XYZ';m.root.rotation.x=m.root.rotation.z=0}}}}
 /* somebody has him (a tale, a favour): he is let out where it stands */
 function let_(id){const n=N[id];if(!n||!sits(id)&&!n.riding)return;const[x,z]=w2(2.7,-1.38);n.sit=null;n.pos.set(x,W.groundAt(x,z,pos.y+1),z)}
 function seat(id){const n=N[id];if(!n||n.by||sits(id))return;const b=ride(id);n.L.w=null;blk.now=id;L.quick(n,b);blk.now=''}
 /* ---- what they do out there. A block is as in life-days.js; every place is told from where the van stands ---- */
 const block=(k,f,act,o)=>blk[k]||(blk[k]=[-10-(++bn)*.01,f,act,{put:1,v:2.2,...o}]);
 const shore=()=>{const[x0,z0]=[pos.x,pos.z];for(let r=5;r<34;r+=.7)for(const a of[0,.3,-.3,.6,-.6]){const y=Math.atan2(205-x0,105-z0)+a,x=x0+sin(y)*r,z=z0+cos(y)*r;if(W.waterAt(x,z)!==null&&H(x,z)<W.waterAt(x,z)-.15){const X=x-sin(y)*1.5,Z=z-cos(y)*1.5;if(W.waterAt(X,Z)===null&&W.free(X,Z,.5))return[X,Z,y,{},'vanlake']}}return rel(3,2)};
 const SC={
  gate:{DEREK:()=>block('gD',()=>rel(2.5,1.6,-PI/2+.2),'',{cyc:[[0,'dap',1.6],[0,'laugh',2.4],[0,'kickit',1],[0,'',2],[0,'wipe',1.7],[0,'kickit',1],[0,'shrug',1.4]]}),MARCUS:()=>block('gM',()=>rel(3.75,1.75,PI/2+.1),'',{cyc:[[0,'dap',1.6],[0,'laugh',2.4],[0,'point',2.6],[0,'laugh',2.4],[0,'',3]]})},
  layby:{DEREK:()=>block('yD',()=>rel(1.17,-1.12,PI/2,{h:.55,near:[3.1,-.6]},'vansill'),'sip',{item:'sandwich',cyc:[[0,'sip',8,'sandwich'],[0,'dab',3.2],[0,'cough',1.8],[0,'laugh',2.4]]}),MARCUS:()=>block('yM',()=>rel(1.17,-2.02,PI/2,{h:.55,near:[3.4,-2.1]},'vansill'),'dab',{cyc:[[0,'dab',3.2],[0,'',3],[0,'laugh',2.4],[0,'talk',3],[0,'dab',3.2]]})},
  town:{DEREK:()=>block('tD',()=>rel(2.6,2.4,-2.2),'chop',{item:'pipe',cyc:[[0,'chop',6,'pipe'],[0,'wipe',1.7],[0,'',2],[0,'chop',6,'pipe'],[0,'shrug',1.4]]}),MARCUS:()=>block('tM',()=>rel(3.6,.2,PI/2-.6),'point',{cyc:[[0,'point',2.6],[0,'lean',7],[0,'point',2.6],[0,'thumbdown',2],[0,'laugh',2.4]]})},
  lake:{DEREK:()=>block('lD',shore,'fish',{item:'pipe'}),MARCUS:()=>block('lM',()=>{const s=shore();return[s[0]-cos(s[2])*2.3,s[1]+sin(s[2])*2.3,s[2]-.12,{},'vanlake']},'pee',{cyc:[[0,'pee',12],[0,'laugh',2.4],[0,'stretch',2.6],[0,'lean',9]]})},
  job:{DEREK:()=>block('jD',()=>rel(2.5,1.9,PI/2),'',{item:'pipe',cyc:[[0,'',6,'pipe'],[0,'kickit',1,'pipe'],[0,'wipe',1.7,'pipe']]}),MARCUS:()=>block('jM',()=>rel(2.7,-.6,PI/2),'lean',{cyc:[[0,'lean',8],[0,'point',2.6]]})}};
 /* it stands dead somewhere: the day goes on as it would at its place, only here */
 const THERE={sill0:[1.17,-1.12,PI/2,{h:.55,near:[3.1,-.6]},'vansill'],sill1:[1.17,-2.02,PI/2,{h:.55,near:[3.4,-2.1]},'vansill'],bonnet:[0,3.45,PI,{},'vanbonnet'],under:[.62,.2,PI/2,{set:1,near:[2.6,.2]},'vanunder'],vanside:[2.7,1.3,-PI/2-.5,{},'vanside'],stand:[2.8,2.3,-2.3,{},'vanside']};
 function there(id,b,k){const a=k==='van'?'under':k==='grill'?'stand':THERE[k]?k:id==='DEREK'?G.sky.hour<12?'bonnet':'under':'vanside',o=b[3]||{};return blk['d'+id+b[0]+k]||(blk['d'+id+b[0]+k]=[b[0]-.001*(++bn),()=>rel(...THERE[a]),a==='under'?'under':a==='stand'?'':a==='bonnet'?'engine':a===k?b[2]:'',{put:1,v:2,item:a==='under'?'pipe':a===k?o.item:null,cyc:a==='bonnet'?[[0,'engine',11,'pipe'],[0,'wipe',1.7],[0,'engine',9,'pipe'],[0,'kickit',1],[0,'',3]]:a==='stand'?[[0,'',6],[0,'kickit',1],[0,'shrug',1.4]]:a===k?o.cyc:id==='MARCUS'?[[0,'',8],[0,'point',2.6],[0,'lean',9],[0,'laugh',2.4]]:null}])}
 const FIX=[-7,'van','',{put:1,cyc:[[0,'',8],[0,'wipe',2],[0,'kickit',1],[0,'',9],[0,'laugh',2.4]]}],WAITG=[-8,'eastgate','',{put:1,cyc:[[0,'',7],[0,'stretch',2.6],[0,'lean',9],[0,'point',2.6]]}];
 function want(n,b){const l=n.L,id=l.id;if(id!=='DEREK'&&id!=='MARCUS')return null;if(id==='MARCUS'&&!crew())return null;const k=typeof b[1]==='string'?b[1]:'',m=S.mode,p=S.plan;if(/^(table|tub)/.test(k))return null;
  if(m==='home'){if(S.board&&(id==='DEREK'||p.k!=='gate'))return ride(id);return id==='DEREK'&&p&&p.k!=='bad'&&p.k!=='dead'&&/^(bonnet|under)$/.test(k)?FIX:null}
  if(k==='in:van'&&m==='dead')return null;const sc=S.script&&S.script[id];if(sc)return l.flee||sc;
  if(m==='dead')return l.flee?null:there(id,b,k);
  if(m==='stop'){if(l.flee&&!n.riding)return null;if(S.wet||S.phase==='in'||G.battle&&G.battle.active&&dist()<40)return ride(id);return SC[S.stopk]?SC[S.stopk][id]():ride(id)}
  /* he stands at the gate until it is there */if(id==='MARCUS'&&p.k==='gate'&&S.clocked&&S.ei===0)return G.sky.hour>=9.35?WAITG:null;return ride(id)}
 /* ---- standing, solid ---- */
 function box(on){const b=G._vanBox;if(b){const at=on&&!S.out;if(at&&!b.off)b.off=W.addBox(b.o);else if(!at&&b.off){b.off();b.off=null}}
  const w=on&&S.out;if(w&&!S.box){const[x,z]=w2(0,-.32);S.box=W.addBox({x,z,w:2.3,d:6,yaw,y0:pos.y-2,y1:pos.y+2.75});L._.R.clear()}else if(!w&&S.box){S.box();S.box=null;L._.R.clear()}}
 /* the picture at home, or this one. Never both */
 function show(out){S.out=out;const k=kitP(),n=G.save.d.sigils.length,bad=!out&&S.look!=='good';if(k){k.show('body',out?0:1);k.show('bad',bad?1:0);k.show('good',!out&&!bad?1:0);k.show('gone',out&&hyp(pos.x-HOME[0],pos.z-HOME[1])>7?1+n:0);if(k.cul)k.cq=null}V.root.visible=out&&hyp(G.camera.position.x-pos.x,G.camera.position.z-pos.z)<(G.phone?150:210)}
 const runs=()=>S.plan&&S.plan.k!=='bad'&&!(S.plan.k==='dead'&&S.mode==='dead');
 const place=()=>{pos.set(HOME[0],H(HOME[0],HOME[1]),HOME[1]);yaw=HOME[2];gear=1;S.vel=0;snapY=true};
 function goHome(){S.mode='home';S.trip=null;S.clocked=false;S.script=null;S.ei=0;S.job=endJob(false);place();S.bon=0}
 const endJob=r=>{if(S.job){const j=S.job;S.job=null;j(r)}return null};
 function read(s){S.trip.pose(s,o1);const dx=o1.x-pos.x,dz=o1.z-pos.z;pos.x=o1.x;pos.z=o1.z;yaw=o1.yaw;gear=o1.g;if(dx*dx+dz*dz>9){snapY=true;pos.y=L._.R.top(pos.x,pos.z)}}
 const o1={},o2={};
 function begin(trip,clocked){S.trip=trip;S.clocked=clocked;S.s=0;S.vel=0;S.ei=0;S.stopk='';S.mode='drive';S.board=false;bn++}
 const next=()=>S.trip.stops[S.ei];
 function toStop(e,left){S.vel=0;if(e.name==='gear'){S.mode='drive';S.wait=.55;S.ei++;return}if(e.name==='dead'){die();return}for(const k in blk)if(/^[gytlj][DM]$/.test(k))delete blk[k];S.mode='stop';S.stopk=e.name;S.left=left;S.phase='out';S.said=0;S.held=0}
 function die(quiet){S.mode='dead';S.vel=0;S.bon=1;V.bonnet=1;for(const k in blk)if(k[0]==='d')delete blk[k];if(quiet){V.settle();return}V.kick(1.8,-.9,.6);snd('van_die');snd('van_bang',{vol:.8});V.noseAt(v);puff(v,{n:9,size:1,color:'#5a4634'});S.lineT=1.6;S.line=SAY.die[crew()&&rnd()<.6?1:0]}
 /* be where the hour says */
 function snap(){S.plan=plan();S.day=S.plan.d;S.look=S.plan.k==='bad'?'bad':'good';S.script=null;S.job=endJob(false);S.doneDay=0;S.board=false;S.flag=0;S.fails=0;S.run=null;S.pushing=0;S.grip=null;S.nudge=0;S.line=null;S.wait=0;blk={};if(G.player.frozen&&S.froze){G.player.frozen=false}S.froze=false;loose();box(false);goHome();S.hold=0;
  if(S.plan.k!=='bad'&&S.plan.k!=='ran'&&free())toClock();else if(S.plan.k==='ran')S.doneDay=S.day;V.bonnet=S.mode==='dead'?1:0;V.settle();show(S.mode!=='home');if(S.out)stand(0);if(S.mode!=='drive')box(true);tell()}
 /* true: it is out by the clock, and now it is there */
 function toClock(){const w=clock(),h=G.sky.hour;if(w<0){S.board=h>LEAVE-.35&&h<LEAVE;return false}const t=tripOf(S.plan);if(w>=t.T&&S.plan.k!=='dead'){S.doneDay=S.day;return false}begin(t,true);t.at(w,o2);S.s=o2.s;S.ei=t.stops.findIndex(e=>o2.stop?e===o2.stop:e.s>o2.s-.01);if(S.ei<0)S.ei=t.stops.length;read(S.s);snapY=true;if(o2.stop)if(o2.stop.name==='dead')die(true);else if(o2.stop.name!=='gear'){toStop(o2.stop,o2.stop.t1-w);if(S.left<7)S.phase='in'}else S.ei++;S.vel=S.mode==='drive'?Math.max(.3,o1.v):0;return true}
 function tell(){const k=V_.state+V_.day;if(k!==last){last=k;G.emit('van',{state:V_.state,day:V_.day})}}
 /* ---- on the ground, on four wheels ---- */
 const hs=[0,0,0,0],WH=[[-TRACK,FRONT],[TRACK,FRONT],[-TRACK,BACK],[TRACK,BACK]];
 function stand(dt){const y0=snapY?L._.R.top(pos.x,pos.z):pos.y;for(let i=0;i<4;i++){const[x,z]=w2(...WH[i]);hs[i]=W.groundAt(x,z,y0+.6)}const f=(hs[0]+hs[1])/2,b=(hs[2]+hs[3])/2,k=snapY||!dt?1:1-Math.exp(-14*dt),mid=(f*-BACK+b*FRONT)/(FRONT-BACK);snapY=false;pos.y+=(Math.max(mid,Math.max(...hs)-.35)-pos.y)*k;pitch+=(-Math.atan2(f-b,FRONT-BACK)-pitch)*k;roll+=(Math.atan2((hs[1]+hs[3]-hs[0]-hs[2])/2,TRACK*2)-roll)*k;const r=V.root;r.position.copy(pos);r.rotation.set(pitch,yaw,roll);r.updateMatrix();r.updateMatrixWorld()}
 /* ---- whoever is in the way. Little ones and friends step aside; for Will, and for anybody who will not go, it waits. Returns the metres it still has ---- */
 let who=null;function ahead(dt){const s=sin(yaw),c=cos(yaw),p=P(),edge=gear>0?NOSE:-TAIL;let room=99;who=null;S.who=null;
  const look=(q,r,kind,o)=>{const dx=q.x-pos.x,dz=q.z-pos.z;if(dx*dx+dz*dz>196||Math.abs((q.y||pos.y)-pos.y)>4)return;const lx=dx*c-dz*s,lz=(dx*s+dz*c)*gear,al=Math.abs(lx),d=lz-edge-r;if(al>HALF+r+.55)return;
   if(kind>0&&kind<4&&(S.vel>.15||d<1.5)&&d<7.5&&lz>-edge&&al<HALF+r+.45){/* out of the way, to the side it is on */const g=(lx||.1)<0?-1:1,k=Math.min(dt*(d<2?4.4:3),HALF+r+.5-al);const X=q.x+c*g*k,Z=q.z-s*g*k;if(Math.abs(H(X,Z)-q.y)<1.6){q.x=X;q.z=Z}if(kind===2)o.L&&(o.L.side=Math.max(o.L.side||0,Math.min(2,(o.L.side||0)+dt*4)));if(kind===3&&o.sign!==undefined&&!o.vanT){o.vanT=G.time;if(o.model.play)o.model.play('notice')}}
   if(kind!==1&&d>-.6&&al<HALF+r+.12&&d<room){room=Math.max(0,d);who=kind===0?'WILL':o;S.who=who}
   /* against its side: they are never inside it */if(d<=0&&lz>-(gear>0?-TAIL:NOSE)-r&&al<HALF+r){const g=lx<0?-1:1,k=HALF+r-al;q.x+=c*g*k;q.z-=s*g*k}};
  look(p,G.player.bonded?Math.max(.5,G.player.radius||.5):.4,0);const b=G.battle&&G.battle.buddy;if(b&&b.pos&&!G.player.bonded)look(b.pos,.5,1,b);for(const e of G.sprouts.list)if(e.state==='follow'||e.state==='idle'||e.state==='back'||e.state==='play')look(e.pos,.2,1,e);for(const w of G.wild.list)if(!w.gone)look(w.pos,Math.min(1.2,w.radius||.5),w.state==='fight'||w.big?4:3,w);
  for(const n of T.list)if(!n.hidden&&!n.riding&&!(S.mode==='push'))look(n.pos,.35,2,n);if(T.louie)look(T.louie.pos,.3,1,T.louie);for(const e of G.guardians&&G.guardians.list||[])if(e.out&&e.K&&e.K.body&&e.K.body.on)look(e.K.body.pos,2.6,4,e);return room}
 function honk(){if(S.honkT>0)return;S.honkT=3.4+rnd()*2.4;snd('van_horn');V.kick(.5,.1);if(who==='WILL'){S.no++;if(S.no%2===0){const l=SAY.block[S.no%4?0:1];say(sits(l[0])?l[0]:'DEREK',sits(l[0])?l[1]:SAY.block[1][1])}}}
 /* ---- Push ---- */
 const near=()=>{const n=N.DEREK;return n&&!n.by&&(inBack('DEREK')||!n.hidden&&hyp(n.pos.x-pos.x,n.pos.z-pos.z)<45)};
 let gang=[];const mark={mark:1,solo:1,pos:new THREE.Vector3(),r:1,on:true,gone:false,at(s,o){const i=gang.indexOf(s),[x,z]=w2((i%2?-1:1)*[.62,.62,1.02,1.02,.34,.34,.85,.85][i%8],TAIL-(i<4?.3:.72));o.set(x,0,z)},swing(s){V.kick(.12,.05);if(rnd()<.4)snd('thud',{vol:.2})}};
 function loose(){mark.gone=true;gang=[]}
 function gather(){const L0=G.sprouts.list.filter(s=>s.state==='follow'||s.state==='idle').slice(0,8);gang=L0;mark.gone=false;mark.pos.copy(pos);for(const s of L0){if(s.tr&&s.tr.stop)s.tr.stop();s.tr=null;s.state='work';s.target=mark;s.t=.2;s.swing=0;s.waste=0;s.wa=yaw+PI}}
 function*pushing(end){const p=G.player,from=S.mode,bad=from==='home';S.pushing=1;
  if(bad){S.trip=R.drive({x:HOME[0],z:HOME[1],yaw:HOME[2]},[{exit:1}]);S.s=0;S.clocked=false;S.look='bad'}const s0=S.s;V.bonnet=1;V.settle();box(false);show(true);S.mode='push';S.script=null;stand(0);box(true);
  /* Will at the back of it, both hands on */p.frozen=true;S.froze=true;p.vel.set(0,0,0);const at=()=>{const[X,Z]=w2(0,TAIL-.42);p.pos.x=X;p.pos.z=Z;p.pos.y=W.groundAt(X,Z,p.pos.y);p.yaw=yaw};S.grip=at;p.model.play('shove');gather();say('DEREK',SAY.push[1]);
  if(crew())S.script={MARCUS:block('jPM',()=>rel(3.4,-3.4,-PI/2-.5,{},'vanside'),'point',{cyc:[[0,'point',2.6],[0,'lean',30]]})};
  let t=0;while(!sits('DEREK')&&t<6.5)t+=yield 0;if(!sits('DEREK'))seat('DEREK');if(!sits('DEREK'))return stopPush(from,s0);
  V.bonnet=0;yield .35;snd('clang',{vol:.6});V.kick(-.6,.6);yield .5;
  for(let i=0;i<3;i++){snd('van_crank',{rate:1+i*.08});V.kick(.5+i*.25,-.5,rnd()-.5);S.nudge=.32+i*.12;V.smokeAt(v);puff(v,{n:2+i*2,size:.5+.1*i,color:'#6b5138'});yield 1.05}
  /* it catches, in their faces */snd('van_bang');V.smokeAt(v);puff(v,{n:16,size:1.15,color:'#5e452e'});V.kick(2,-1);G.fx.shake&&G.fx.shake(.15);S.grip=null;p.vel.x=-sin(yaw)*9;p.vel.z=-cos(yaw)*9;p.frozen=false;S.froze=false;loose();for(const s of G.sprouts.list)if(hyp(s.pos.x-pos.x,s.pos.z-pos.z)<6&&s.model.play)s.model.play('cheer');p.model.play('cough');box(false);
  S.mode='roll';S.roll=s0+10;S.rev=1;t=0;while(S.s<S.roll-.06&&t<14)t+=yield 0;S.vel=0;const go=end?end==='go':S.fails>1||rnd()<.5;
  if(!go){S.fails++;die();S.mode='push';box(true);yield .9;S.line=null;say(...SAY.dies);const c=()=>{const q=P();return Math.atan2(q.x-pos.x,q.z-pos.z)-yaw};S.script={DEREK:block('jPD',()=>rel(2.9,-3.6,c()),'dab',{v:3.4,cyc:[[0,'dab',3.2],[0,'laugh',2.4],[0,'shrug',1.4],[0,'',20]]}),MARCUS:S.script&&S.script.MARCUS};t=0;while(!(N.DEREK.L.st==='at'&&N.DEREK.L.act==='dab')&&t<5)t+=yield 0;yield 4.6;
   /* and back it rolls, all by itself */snd('van_crank',{rate:.5,vol:.6});snd('thud',{vol:.5});say(...SAY.back);box(false);S.mode='back';S.rev=0;S.roll=s0;t=0;while(S.s>S.roll+.05&&t<40)t+=yield 0;S.vel=0;V.kick(.9,.7);snd('thud');return stopPush(from,s0)}
  /* it runs */S.fails=0;const D=L.D;D.van={day:vday(),ok:1};S.plan=plan();S.doneDay=S.day;S.look='good';S.mode='push';box(true);say(...SAY.goes);yield .3;L.act('DEREK','dab');snd('van_horn',{rate:1.1});yield 1.4;V.ventAt(v);v.y-=1;puff(v,{n:8,size:.9,color:'#eef2ea'});yield 1.9;L.act('DEREK','drive');snd('van_horn',{rate:.95});S.honkT=2;
  if(crew()){S.script=null;S.phase='in';t=0;while(!sits('MARCUS')&&N.MARCUS&&!N.MARCUS.by&&t<9)t+=yield 0}
  box(false);S.pushing=0;S.script=null;begin(homeTrip({lake:G.sky.hour<15}),false)}
 function stopPush(from,s0){S.pushing=0;S.script=null;S.grip=null;loose();if(S.froze){G.player.frozen=false;S.froze=false;G.player.model.play(null)}S.vel=0;if(from==='home'){goHome();V.bonnet=1;S.look='bad'}else{S.s=s0;read(s0);die(true)}box(true)}
 const canPush=()=>V_.state==='broken'&&!S.pushing&&!S.job&&near()&&!held()&&!G.player.bonded&&G.sky.hour>5.8&&G.sky.hour<18.4&&G.save.d.quest!=='end';
 G.interact.add({pos:()=>{const[x,z]=w2(-.1,TAIL-.5);return u.set(x,W.groundAt(x,z,pos.y+.6),z)},r:1.7,label:'Push',when:canPush,fn:()=>V_.push()});
 G.interact.add({pos:()=>pos,r:7.5,pri:-3,label:'Wave it down',when:()=>S.mode==='drive'&&S.flag<=0&&S.vel>1&&!held(),fn:()=>{S.flag=8;G.player.model.play('wave');S.honkT=0;honk();say(...SAY.wave)}});
 /* ---- every frame ---- */
 function drive(dt){const t=S.trip,late=S.clocked?clock()-t.time(S.s):0,sn=seen();
  /* nobody looks here, nobody looks there: be where the clock is */if(S.clocked&&Math.abs(late)>1.5&&!sn&&S.mode!=='roll'){t.at(clock(),o2);t.pose(o2.s,o1);if(!seenAt(o1.x,o1.z)&&hyp(o1.x-P().x,o1.z-P().z)>8){if(clock()>=t.T){arrive();return}toClock();if(S.mode==='drive')stand(0);else{stand(0);box(true)}tell();return}}
  if(S.wait>0){S.wait-=dt;S.vel=0;return}
  /* no driver, no driving */if(!sits('DEREK')){S.vel=damp(S.vel,0,4,dt);S.nod=(S.nod||0)+dt;if(!sn){if(N.DEREK.by)return lost();seat('DEREK')}else if(S.nod>14){S.nod=0;if(!N.DEREK.by)seat('DEREK')}return}S.nod=0;
  t.pose(S.s,o1);let to=o1.v*(late>4?1.3:1)*(!sn&&!S.clocked&&dist()>110?3:1);if(S.flag>0){S.flag-=dt;to=0}if(T.with==='DEREK'||T.with==='MARCUS')to=0;const near_=dist()<80;if(near_&&dt){const room=ahead(dt);if(room<5.5){to=Math.min(to,Math.max(0,(room-.9))*1.5);if(room<2.1){S.block=(S.block||0)+dt;if(S.block>.5)honk()}else S.block=0;aside(dt,room,16);}else S.block=0}
  S.vel+=clamp(to-S.vel,-7*dt,1.7*dt);if(S.vel<0)S.vel=0;const e=next();let s=S.s+S.vel*dt;if(e&&s>=e.s-.06){S.s=e.s;read(S.s);const w=clock();toStop(e,S.clocked?clamp(e.t1-w,12,e.t):e.t||24);return}
  if(s>=t.L-.05){S.s=t.L;read(S.s);arrive();return}S.s=s;read(s)}
 function lost(){goHome();S.doneDay=S.day;show(false);box(true)}
 function arrive(){goHome();S.doneDay=S.day;S.look='good';V.kick(.8,.4);if(seen()){snd('thud');snd('van_die',{vol:.5});stand(0)}else show(false);S.out=S.out&&seen();show(S.out);box(true)}
 function stopped(dt){const sn=seen();S.left-=dt;const w=S.clocked?clock():0,e=S.trip?next():null;if(!sn&&S.clocked&&e&&w>e.t1){S.ei++;S.mode='drive';box(false);seat('DEREK');if(crew())seat('MARCUS');return}if(S.phase==='out'){if(!S.said&&S.left<(e?e.t:24)-3&&dist()<17){S.said=1;const l=SAY[S.stopk];if(l)say(...l)}if(S.left<7)S.phase='in';if(S.wet)S.phase='in'}
  else{S.held+=dt;const M=N.MARCUS,m=!crew()||!M||M.by||sits('MARCUS');if(S.left<=0&&sits('DEREK')&&(m||S.held>22)){box(false);S.mode='drive';S.ei++;snd('van_crank');V.kick(.9,-.4);if(!e||S.stopk==='job')begin(homeTrip(),false)}else if(S.held>9&&!sits('DEREK')){const n=N.DEREK;if(n.by){if(!sn)lost()}else if(!sn||S.held>26)seat('DEREK')}else if(S.held>9&&!m&&!sn)seat('MARCUS')}}
 /* he stands there and does not budge, and it has honked long enough: he takes a few steps to the side by himself */
 function aside(dt,room,t){if(who!=='WILL'||room>2.1||G.player.frozen){S.lean=S.vel>1?0:Math.max(0,(S.lean||0)-dt*.4);return}if((S.lean=(S.lean||0)+dt)<t)return;const p=P(),lx=(p.x-pos.x)*cos(yaw)-(p.z-pos.z)*sin(yaw),k=(lx<0?-1:1)*dt*1.9;p.x+=cos(yaw)*k;p.z-=sin(yaw)*k}
 function roll_(dt){const dir=S.mode==='back'?-1:1;const g=gear;gear=dir;const room=ahead(dt);gear=g;let to=dir>0?Math.min(3.6,Math.sqrt(Math.max(.02,(S.roll-S.s)*3.4))):Math.min(1.7,Math.sqrt(Math.max(.02,(S.s-S.roll)*1.6)));if(room<4){to=Math.min(to,Math.max(0,room-.7)*1.4);if(room<1.6&&dir>0)honk();aside(dt,room,3)}S.vel+=clamp(to-S.vel,-8*dt,(dir>0?3.4:.9)*dt);S.s+=S.vel*dt*dir;read(S.s)}
 function noise(dt,on){S.honkT-=dt;if(!on||dist()>75)return;if((S.putT-=dt)<=0){S.putT=.36-.12*Math.min(1,S.vel/5);snd('van_put',{vol:.55+.1*Math.min(4,S.vel),rate:.84+.07*S.vel})}if((S.smT-=dt)<=0){S.smT=(S.vel>.5?.17:.42)+rnd()*.16;V.smokeAt(v);puff(v,{n:2,size:.5+.35*rnd(),color:rnd()<.5?'#6e553c':'#8a6c4c'})}if((S.bangT-=dt)<=0){S.bangT=9+rnd()*9;snd('van_bang',{vol:.7});V.smokeAt(v);puff(v,{n:7,size:.8,color:'#5e452e'});V.kick(1.3,-.5,rnd()-.5)}if(S.vel>1&&rnd()<dt*.5)snd('clack',{vol:.3,rate:1.3})}
 S.tripOf=tripOf;const V_={get state(){const m=S.mode;return m==='home'?S.look==='bad'?'broken':'home':m==='dead'?'broken':m==='stop'?'stop':m==='push'?'broken':'drive'},get day(){return S.plan&&S.plan.k!=='bad'&&S.mode!=='dead'?'good':'bad'},pos,get yaw(){return yaw},get v(){return S.vel*gear},get out(){return S.out},get home(){return S.mode==='home'},
  on:w=>w?sits(w)&&(S.mode!=='home'||S.out)||false:['DEREK','MARCUS'].filter(id=>V_.on(id)),
  where(){if(S.mode==='home')return'home';if(S.mode==='stop'&&S.stopk==='job')return'job';const x=pos.x,z=pos.z;if(L._.R.deck(x,z)>=0)return'bridge';if(hyp(x-HOME[0],z-HOME[1])<14)return'home';if(hyp(x,z+40)<75)return'sunkeep';if(x<-112)return'town';if(hyp(x-SPOT.lake[0],z-SPOT.lake[1])<26)return'lake';if(S.stopk==='layby'&&S.mode==='stop')return'meadow';return'road'},
  to(p){if(typeof p==='string')p=p==='sunkeep'?hyp(pos.x-60,pos.z+54)<hyp(pos.x,pos.z-22)+40?[60,-53]:[0,20]:p==='home'?[HOME[0],HOME[1]]:CALL[p];if(p&&p.x!==undefined)p=[p.x,p.z];const h=G.sky.hour,m=S.mode;if(!p||V_.day!=='good'||m==='dead'||S.pushing||h<5.8||h>18||!free()||N.DEREK.by)return Promise.resolve(false);endJob(false);const c=R.near(...p),l=[];let from={x:pos.x,z:pos.z,yaw};box(false);
   /* a long way off and nobody looks: it was already coming */if(!seen()&&R.route(pos.x,pos.z,c.x,c.z).length&&dist()>90){const r=R.route(pos.x,pos.z,c.x,c.z);let s=0,q=r[r.length-1];for(let i=r.length-1;i>0&&s<75;i--){const a=r[i],b=r[i-1],d=hyp(a[0]-b[0],a[1]-b[1]),k=Math.min(1,(75-s)/d),x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k;s+=d*k;q=[x,z,Math.atan2(a[0]-b[0],a[1]-b[1])]}if(q.length>2&&s>=60&&!seenAt(q[0],q[1])){from={x:q[0],z:q[1],yaw:q[2]};pos.x=q[0];pos.z=q[1];yaw=q[2];snapY=true;S.doneDay=S.day}}
   if(hyp(from.x-HOME[0],from.z-HOME[1])<1.5)l.push({exit:1});l.push({to:[c.x,c.z],off:1.6},{stop:'job',t:90});S.doneDay=S.day;show(true);begin(R.drive(from,l),false);if(!seen()){seat('DEREK');if(crew())seat('MARCUS')}stand(0);tell();return new Promise(ok=>{S.job=ok;S.arr=0})},
  done(){if(S.mode==='stop'){S.left=Math.min(S.left,2);S.phase='in'}endJob(false)},
  talk:id=>id==='DEREK'&&runs()&&S.mode!=='dead'&&S.mode!=='push'?TALK:null,folk:id=>id==='DEREK'&&runs()&&S.mode!=='dead'?'Lives in a van. Today it drives. Do not say it out loud.':null,
  door(){return S.mode==='home'?null:[...rel(2.9,-.9,-PI/2).slice(0,3),w2(2.0,-1.1)]},
  want,snap,let:let_,push(end){if(!canPush())return false;S.run=pushing(end);S.yt=0;return true},_:S,body:V,roads:R,
  update(dt){if(!S.plan)return;const live=G.mode==='play'||G.mode==='build',h=G.sky.hour;S.wet=S.wet?(G.sky.wet||0)>.15:(G.sky.wet||0)>.35;
   if((tick-=dt)<=0){tick=.25;const p=plan();if(p.key!==S.plan.key&&!S.pushing){/* a new day, or the story went on */const was=S.plan;if(S.mode==='home'||!seen()){const m=S.mode;S.plan=p;S.day=p.d;S.board=false;if(m!=='home'){if(!(p.k==='gate'||p.k==='town'||p.k==='lake'||p.k==='dead')||clock()<0||!free()){goHome();show(false);box(true)}}S.doneDay=p.k==='ran'?p.d:0;S.trip=S.mode==='home'?null:S.trip}else if(S.mode==='dead'){/* a night out was enough: it starts, and home it goes */S.plan=p;S.day=S.doneDay=p.d;V.bonnet=0;S.bon=0;box(false);begin(homeTrip(),false);snd('van_bang')}else if(was.d!==p.d||p.k==='bad'){S.plan=p;S.day=S.doneDay=p.d;if(S.clocked){box(false);begin(homeTrip(),false)}}}
    const good=S.plan.k!=='bad';if(S.mode==='home'){const at=seenAt(HOME[0],HOME[1])||dist()<9,want_=good?'good':'bad';if(S.look!==want_&&(!at||h>=9&&h<18)){S.look=want_;if(at){snd('clang');u.set(pos.x+sin(yaw)*2,pos.y+1.2,pos.z+cos(yaw)*2);puff(u,{n:7,size:.7,color:'#6b5138'})}if(S.out&&!good)S.out=false;V.bonnet=good?0:1;show(S.out)}
     if(S.out&&!S.board&&(!at||h>=EVEN||h<5)){show(false);box(false);box(true)}
     /* off it goes */if(good&&S.plan.k!=='ran'&&S.doneDay!==S.plan.d&&free()&&!S.pushing){const w=clock(),t=tripOf(S.plan);S.board=h>=LEAVE-.35&&(S.plan.k==='dead'||w<t.T-60)&&h<17;if(S.board&&w>=0){const D0=N.DEREK;if(!at&&!held()){t.at(w,o2);t.pose(o2.s,o1);if(!seenAt(o1.x,o1.z)){box(false);if(toClock()){show(true);stand(0);seat('DEREK');if(crew()&&(S.plan.k!=='gate'||S.ei>0||S.mode==='stop'))seat('MARCUS');if(S.mode!=='drive')box(true)}}}else if(D0&&sits('DEREK')&&!held()&&(S.plan.k==='gate'||!crew()||sits('MARCUS')||w>16)){box(false);begin(t,true);show(true);stand(0);snd('van_crank');snd('van_bang',{vol:.7});V.kick(1.6,-.6);V.smokeAt(v);puff(v,{n:12,size:1,color:'#5e452e'})}}}else S.board=false}
    else show(true);tell()}
   if(S.line&&(S.lineT-=dt)<=0){const l=S.line;S.line=null;if(!say(...l)&&l[0]!=='DEREK')say(...SAY.die[0])}
   if(!S.out&&!S.run){if(S.board)carry(dt);return}
   /* a scene, a fight, a Guardian: it stands still. If nobody sees it, it is simply at home */
   const stopIt=held();if(stopIt){if(!free()&&!seen()&&S.mode!=='home'){if(S.run){S.run=null;stopPush('home',0)}goHome();show(false);box(true);tell();return}if(S.run&&(G.battle&&G.battle.active||!free()||G.player.dead)){S.run=null;const back=S.look==='bad'?'home':'dead';stopPush(back,S.trip&&S.trip.dead||S.s)}}
   if(live&&!stopIt){if(S.run){S.yt-=dt;if(S.yt<=0){const r=S.run.next(dt);if(r.done)S.run=null;else S.yt=r.value||0}if(S.grip)S.grip();if(S.nudge>0){const k=Math.min(S.nudge,dt*.9);S.nudge-=k;S.s=Math.min(S.s+k,S.trip.L);read(S.s)}}
    if(S.mode==='drive')drive(dt);else if(S.mode==='stop'){if(S.job&&S.stopk==='job'){const j=S.job;S.job=null;S.phase='out';j(true)}stopped(dt)}else if(S.mode==='roll'||S.mode==='back')roll_(dt);if((S.mode==='stop'||S.mode==='dead')&&!S.box)box(true);else if(S.mode==='drive'&&S.box)box(false)}else if(S.mode==='drive')S.vel=damp(S.vel,0,6,dt);
   if(!S.out)return;const eng=S.mode==='drive'||S.mode==='roll'||S.mode==='stop'&&S.phase==='in'||S.mode==='push'&&!V.bonnet&&S.look==='good',vis=hyp(G.camera.position.x-pos.x,G.camera.position.z-pos.z)<(G.phone?150:210);V.root.visible=vis;stand(dt);if(vis&&G.flora.bend){for(const z of[2.2,-.4,-2.8]){const[x,q]=w2(0,z);G.flora.bend(u.set(x,pos.y,q),1.7)}}if(vis)V.update(dt,{v:S.vel*(S.mode==='back'?-1:gear),k:S.vel>.05?(o1.k||0)*gear:0,rev:eng&&live?1:S.mode==='push'&&S.nudge>0?.7:0});if(live)noise(dt,eng);
   /* dead: it smokes */if(live&&S.mode==='dead'&&dist()<70&&(S.smT-=dt)<=0){S.smT=.5+rnd()*.5;if(h>=19||h<2){V.ventAt(v);puff(v,{n:1,size:.6,color:'#e8ece4'})}else{V.noseAt(v);puff(v,{n:1,size:.45,color:'#cfd0cc'})}}
   carry(dt)}};
 S.look='bad';return V_}
