/* A scripted new player for tests/r8-road.mjs. He does what the goal line says and nothing else he could know, with the stick and the buttons, and reads every box.
   o: read seconds a box stays up · thr seconds between throws · walk 1: never runs · look seconds he stands still at every new goal · sneak 1: always · wander 1: walks off for a while every two minutes
      bond 0: never presses the buzzing button · flee 1: runs home from the first group · die [seconds,...]: faints then · fight one of tests/bot.js · max seconds
   ROAD(o) -> {step(), log, out()} */
window.ROAD=(o={})=>{const G=window.G,P=G.player,I=G.input,D=()=>G.save.d,say=[],goals=[],seen=new Set(),ev=[],asks=[],two=[],S=I.sim={x:0,y:0};let t=0,key=0,press=0,rest=0,thr=0,wp=null,wpT=0,wpK='',stuck=0,lx=0,lz=0,side=1,sideT=0,goal=null,goalT=0,chain=[],chainT=-99,wander=null,fight=null,relay=null,deaths=(o.die||[]).slice(),buildT=0,tries=0,acts=0,done=0,bonded=0,hung=0,best=1e9,bestK='',bestT=0;
 const now=()=>+t.toFixed(1),note=(k,x)=>ev.push([now(),k,x===undefined?'':x]);
 for(const e of['quest','joined','calmed','lostBuddy','faint','bondBuzz','bondTaste','bondTorn','bondPatch','box','relayDone','relayHome','desk','built','battleStart','call','learned2','patched','guardianDay','day','night'])G.on(e,a=>note(e,a&&(a.id||a.k||a.buddy&&a.buddy.sp||a.wild&&a.wild.sp||a.how)||''));
 /* what is said to him in boxes. A row: boxes with less than three seconds of play between them */
 let gap=99;const row=(who,L)=>{if(gap>3||/wake|starter/.test(D().quest))chain=[];gap=0;chain.push(...L.map(x=>who+': '+x));if(chain.length>4){row.all=row.all||[];const q=row.all.find(q=>q.c===chain);if(q)q.n=chain.length;else row.all.push({c:chain,t:now()})}say.push([now(),who,L.length,chain.length,D().quest]);/* the opening, up to the three buddies, is one scene in his own words */if(!/wake|starter/.test(D().quest)&&chain.length>(row.max||0)){row.max=chain.length;row.L=chain.slice();row.t=now()}};
 for(const k of['say']){const f=G.ui[k];G.ui[k]=(w,L,...r)=>{row(w,Array.isArray(L)?L:[L]);return f.call(G.ui,w,L,...r)}}{const f=G.ui.choice;G.ui.choice=(q,...r)=>{row('?',[q]);return f.call(G.ui,q,...r)}}
 const dist=(x,z)=>Math.hypot(x-P.pos.x,z-P.pos.z),label=()=>{const n=G.interact.now;return n?String(typeof n.label==='function'?n.label():n.label):''};
 const push=(wx,wz,k=1)=>{const c=Math.cos(P.camYaw),s=Math.sin(P.camYaw),l=Math.hypot(wx,wz)||1;wx/=l;wz/=l;S.x=(wx*c-wz*s)*k;S.y=(-wx*s-wz*c)*k;S.run=!o.walk&&!o.sneak};
 /* to a place, round what is in the way as people walk; true when there */
 const go=(x,z,near=1.2)=>{const d=dist(x,z);if(d<near){S.x=S.y=0;return true}const k=Math.round(x)+','+Math.round(z);if((wpT-=1/30)<=0||wpK!==k){wpT=3;wpK=k;wp=null;/* the people's paths lead him in circles? Then straight at it, as anybody would */if(d<best-2||k!==bestK){best=d;bestK=k;bestT=t}const lost=t-bestT>20&&t-bestT<34;if(t-bestT>=34)bestT=t;try{if(!lost&&!(G.inside&&G.inside.in))wp=G.life.way(P.pos.x,P.pos.z,x,z)}catch(e){}if(wp)wp=wp.slice(1)}while(wp&&wp.length>1&&dist(wp[0][0],wp[0][1])<1.3)wp.shift();const q=wp&&wp[0]||[x,z];let dx=q[0]-P.pos.x,dz=q[1]-P.pos.z;
  /* he runs into something: a hop and a step to the side */stuck=Math.hypot(P.pos.x-lx,P.pos.z-lz)<(S.run?.05:.02)?stuck+1/30:Math.max(0,stuck-1/15);lx=P.pos.x;lz=P.pos.z;if(stuck>.5){stuck=0;sideT=.9;side=-side;S.jump=true}if(sideT>0){sideT-=1/30;const a=side*1.1,X=dx*Math.cos(a)+dz*Math.sin(a);dz=dz*Math.cos(a)-dx*Math.sin(a);dx=X}push(dx,dz);return false};
 const act=()=>{if(press<=0&&rest<=0){press=3;rest=.6;acts++}};
 const toss=w=>{if(thr>0||!G.sprouts.count())return;thr=o.thr||.9;P.yaw=Math.atan2(w.pos.x-P.pos.x,w.pos.z-P.pos.z);G.sprouts.throwAt(w)};
 const use=(re,x,z,near)=>{const l=label();if(re.test(l)){S.x=S.y=0;act();return true}go(x,z,near);return false};
 const bush=()=>{const n=G.flora.nearestNode(P.pos,['bush'],160);return n&&n.pos};
 const wood=()=>{const n=G.flora.nearestNode(P.pos,['tree'],170);if(!n)return;/* a tree behind the wall is near enough to throw at */if(dist(n.pos.x,n.pos.z)>11)go(n.pos.x,n.pos.z,10);else{S.x=S.y=0;toss(n)}};
 function place(k){if(G.mode==='build'){buildT+=1/30;if(D().builds.some(b=>b.k===k)){S.sneak=true;return}if(buildT>1.2){buildT=0;tries++;act();const a=tries*1.3;P.camYaw+=a*.3}else push(Math.sin(tries*1.3),Math.cos(tries*1.3),.7);return}const p=goal&&goal.pos;if(p&&!go(p.x,p.z,3))return;if(rest<=0){rest=1.5;tries=0;buildT=0;/* it has to be on the list he opens */if(G.learn&&!G.learn.knows(k)&&!seen.has(k)){seen.add(k);note('NOT IN THE LIST',k)}G.home.startPlacing(k)}}
 const cot=()=>{const r=G.home.list.find(r=>r.b.k==='cottage');return r&&!r.con?r:null};
 function play(){const q=D().quest,g=goal;
  if(G.inside&&G.inside.in==='relay'){if(!relay)relay=window.RBOT({late:o.read>1.5?.3:0,person:o.walk?1:0,thr:o.thr});I.sim=relay.sim;relay.step(1/30);return}relay=null;
  if(G.inside&&G.inside.in){const R=G.inside.room;if(G.inside.in==='cottage'){if(!D().house&&0)return;const S0=G.cottage.S(),b=G.cottage.things.find(e=>e.k==='box');if(!S0.box&&b){const x=R.x+b.x,z=R.z+b.z;if(/box/i.test(label())&&dist(x,z)<1.7){S.x=S.y=0;act()}else go(x,z,.5);return}if(G.desk&&G.desk.on&&!G.desk.ready||G.bond.busy){S.x=S.y=0;return}}
   /* nothing to do in here: out by the door */go(R.x+(R.exit?R.exit[0]:0),R.z+(R.exit?R.exit[1]:3)+1,.2);return}
  if(!g||!/\w/.test(g.text)){S.x=S.y=0;/* no goal: he looks about */if(q==='bond'&&!G.bond.live)push(Math.sin(t*.2),Math.cos(t*.2),.4);return}
  const p=g.pos;
  if(q==='wake'){const s=(G.sprouts.soil||[]).find(e=>e.stage>=0&&!e.fly),z=s&&(s.pos||s);return use(/pluck/i,...(z&&z.x!==undefined?[z.x,z.z]:[p.x,p.z]),.8)}
  if(q==='berries'){return p&&use(/berr|bush|offer|lantern|pick/i,p.x,p.z,.6)}
  if(q==='starter')return use(/^Greet/,0+3.3*((o.pick||1)-1),-41.4,.8);
  if(q==='meadow'){const m=G.DATA.POSTS.find(p=>p.id==='MEADOW');return use(/light/i,m.x,m.z,1.2)}
  const hunt=()=>{const w=G.wild.first||G.wild.nearest(P.pos,90,w=>!w.guardian&&!w.big&&w.state!=='calm');if(!w){if(p)go(p.x,p.z,4);return}const d=dist(w.pos.x,w.pos.z);if(d<24)S.sneak=true;if(d>9)go(w.pos.x,w.pos.z,8.5);else{S.x=S.y=0;toss(w)}};
  if(q==='first')return hunt();
  if(q==='home'){const c=cot();if(!D().builds.some(b=>b.k==='cottage')){if((G.DATA.BUILDS.find(b=>b.k==='cottage').cost.wood||8)>D().res.wood)return wood();return place('cottage')}
   if(/Climb|hole/i.test(g.text)&&p)return use(/Climb|lid/,p.x,p.z,2.2);
   if(/Look inside|computer/i.test(g.text)&&c)return use(/^Go in/,c.front.x,c.front.z,.7);
   if(p)return void go(p.x,p.z,1.5);S.x=S.y=0;return}
  if(q==='plot'){const k=/CROP/.test(g.text)?'plot':/KILN/.test(g.text)?'kiln':'';return k?place(k):hunt()}
  if(q==='town'){const n=G.town.npcs.ELDER;return use(/Elder/,n&&!n.hidden?n.pos.x:p.x,n&&!n.hidden?n.pos.z:p.z,1.6)}
  if(p)go(p.x,p.z,3)}
 function step(){const dt=1/30;t+=dt;rest-=dt;thr-=dt;for(const k of['act','jump','sneak','bond','throw','dodge','m1','m2'])S[k]=false;if(I.sim!==S)I.sim=S;
  const ob=G.story.objective&&G.story.objective(),tx=ob&&/\w/.test(ob.text||'')?ob.text:G.tales&&G.tales.now?'(a tale is told: '+G.tales.now+')':'';goal=ob;if(!goals.length||goals[goals.length-1][1]!==tx){goals.push([now(),tx,D().quest]);goalT=0}goalT+=dt;
  const a=G.asks&&G.asks.now;if(a&&!asks.includes(a.id))asks.push(a.id);if(tx&&a&&!two.some(q=>q[1]===tx&&q[2]===a.id))two.push([now(),tx,a.id,a.text]);
  const m=G.mode;if(m==='play'){gap+=dt}
  if(m!=='play'&&m!=='build'){S.x=S.y=0;fight=null;key+=dt;if(key>(o.read||.5)){key=0;for(const e of['keydown','keyup'])dispatchEvent(new KeyboardEvent(e,{code:'Enter',bubbles:true}))}return G.step(dt)}
  key=Math.min(key,(o.read||.5)*.5);if(deaths.length&&t>deaths[0]&&m==='play'&&!P.dead){deaths.shift();P.invuln=0;note('dies');P.hurt(900)}
  let put=0;if(m==='build'&&G.inside&&G.inside.in){/* ERIN has put a picture frame in his hand: against the wall with it, and if it will not hang there he gives up */buildT+=dt;push(0,-1,.6);if(buildT>1.2){buildT=0;if(++hung<7)act();else{put=1;hung=0}}}
  else if(m==='build'){place(/CROP/.test(tx)?'plot':/KILN/.test(tx)?'kiln':'cottage')}
  else if(P.bonded){const w=G.battle.foes.find(w=>!(w.down>0));if(w){push(w.pos.x-P.pos.x,w.pos.z-P.pos.z);S.m1=(t*30|0)%14<4}else if(!P.tasting&&bonded>4)S.bond=(t*30|0)%30<3;bonded+=dt}
  else if(o.flee&&D().quest==='bond'&&!P.dead&&!P.frozen){go(0,-18,3)}
  else if(G.battle.active&&!P.dead){if(!fight){fight=window.BOT(o.fight||window.FAIR);}if(G.bond.live&&o.bond!==0){S.x=S.y=0;S.bond=(t*30|0)%30<3}else{const F=I.sim;fight.step(dt);if(G.battle.foes.every(f=>f.guardian!==true)&&!G.battle.main){const f=G.battle.foes[0];if(f&&dist(f.pos.x,f.pos.z)>9)push(f.pos.x-P.pos.x,f.pos.z-P.pos.z)}}}
  else if(P.dead||P.frozen){S.x=S.y=0}
  else{fight=null;if(o.wander&&!wander&&t>(o.next||60)&&!(G.inside&&G.inside.in)){const a=Math.random()*6.28,r=35+Math.random()*45;wander={x:P.pos.x+Math.sin(a)*r,z:P.pos.z+Math.cos(a)*r,t:20};o.next=t+110;note('wanders')}
   if(wander&&!(G.inside&&G.inside.in)){wander.t-=dt;if(wander.t<0||go(wander.x,wander.z,3))wander=null}
   else if(goalT<(o.look||0))S.x=S.y=0;else play();
   /* the first time the button works he tries it */if(G.bond.on&&!done&&!G.bond.busy&&!G.inside.in&&P.grounded&&!G.battle.active&&o.bond!==0){S.bond=(t*30|0)%60<3;if(P.bonded)done=t}}
  if(P.bonded&&G.bond.on&&!done){done=t;note('bonds for real')}
  if(o.sneak&&!P.bonded)S.sneak=!put;else if(put)S.sneak=true;if(press>0){press--;S.act=true}G.step(dt)}
 return{step,ev,say,goals,get t(){return t},get done(){return done},
  out(){I.sim=null;const L=goals.map((g,i)=>[g[0],+((i+1<goals.length?goals[i+1][0]:t)-g[0]).toFixed(0),g[2],g[1]]);return{t:now(),goals:L,ev,row:[row.max,row.t,row.L],rows:(row.all||[]).map(q=>[q.t,q.c.length,q.c.map(x=>x.slice(0,34))]),two,asks,shown:D().shown,quest:D().quest,clock:+(G.bond.clock||0).toFixed(0),patch:G.bond.on,done:+done.toFixed(0),lost:D().lost,mode:G.mode,pos:[+P.pos.x.toFixed(0),+P.pos.z.toFixed(0)],label:label(),inn:G.inside.in,frozen:P.frozen}}}};
