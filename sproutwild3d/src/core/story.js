/* The story of the 2D Sproutwild, as a list of steps. Each step: id, text and pos for the goal line, done() -> true moves on,
   enter() plays when it starts, talk{ID} takes over a conversation. The current step's id is save.d.quest. */
import {THREE} from './kit.js';import {SPOTS,POSTS,GUARDIANS,BOTTIE,sp} from './data.js';
export const NEED=20; /* wild buddies calmed before the King will listen */
export function createStory(G){
 const V=(a,h=1.2)=>new THREE.Vector3(a[0],G.world.heightAt(a[0],a[1])+h,a[1]),D=()=>G.save.d,F=()=>G.save.d.flags;
 const ui=()=>G.ui,say=(w,l)=>G.ui.say(w,l),near=(a,r)=>Math.hypot(G.player.pos.x-a[0],G.player.pos.z-a[1])<r;
 let busy=false,skip=false,starters=[],tick=0,obj=null,cur=null;
 const scene=async fn=>{if(busy)return;busy=true;const quiet=skip;try{if(!quiet)G.setMode('scene');await fn()}catch(e){console.error('scene',e)}finally{G.player.shot&&G.player.shot(null);if(G.mode==='scene'||G.mode==='talk')G.setMode('play');busy=false}};
 const look=(px,py,pz,lx,ly,lz,t=1.6)=>G.player.shot&&G.player.shot({pos:new THREE.Vector3(px,py,pz),look:new THREE.Vector3(lx,ly,lz),t});
 const wait=s=>new Promise(ok=>{const e=G.time+(skip?0:s);waits.push([e,ok])});const waits=[];
 const L=SPOTS.lantern,ly=()=>G.world.heightAt(L[0],L[1]);
 const weak=()=>{const b=G.party.lead;return b?sp(b.sp):null};
 /* where to go for what a building still needs, or a free patch of ground at home to put it on */
 const gather=(need,k)=>{for(const[r,kinds]of[['wood',['tree']],['stone',['rock']]])if((need[r]||0)>D().res[r]){const n=G.flora.nearestNode&&G.flora.nearestNode(G.player.pos,kinds,170);if(n)return n.pos}const s=G.home.spotFor&&G.home.spotFor(k);return V(s||[0,-34])};
 const cost=k=>G.DATA.BUILDS[k]&&G.DATA.BUILDS[k].cost||(Array.isArray(G.DATA.BUILDS)?(G.DATA.BUILDS.find(b=>b.id===k||b.k===k)||{}).cost:null)||{};
 const has=k=>D().builds.some(b=>b.k===k),short=need=>['wood','stone'].filter(r=>(need[r]||0)>D().res[r]).map(r=>D().res[r]+' of '+need[r]+' '+r).join(', ');
 let bondT=0,trailT=0;const trail=()=>G.finds&&G.finds.firstTrail&&G.finds.firstTrail()||null;
 const nextG=()=>GUARDIANS.find(g=>!D().sigils.includes(g.sigil));
 const STEPS=[
 {id:'wake',text:'Pluck the three sprouts in the Lantern\'s soil',pos:()=>V(SPOTS.soil),done:()=>D().sprouts.reduce((a,b)=>a+b,0)>=3||G.sprouts.count()>=3||F().plucked>=3,
  enter:()=>scene(async()=>{const y=ly();await ui().fade(1,0);look(16,y+13,-22,0,y+5,-52,0);await ui().fade(0,1.2);
   await say('',['Three thousand years ago, this valley was promised to sprouts and buddies, under the Great Lantern.']);
   look(SPOTS.erin[0]-3,y+1.9,SPOTS.erin[1]+4,SPOTS.erin[0],y+1.3,SPOTS.erin[1],2);await say('ERIN',["You're up! Look: the roots under the Great Lantern are glowing.",'Those are sprouts. Go to the soil and pluck them. They will follow you anywhere.'])}),
  talk:{ERIN:()=>say('ERIN',['Walk up to a sprout in the soil and pluck it. Three of them are ready.'])}},
 {id:'berries',text:()=>D().res.berry>=3?'Offer 3 berries to the Great Lantern':'Pick berries for the Lantern ('+D().res.berry+' of 3)',pos:()=>{if(D().res.berry>=3)return V(L,4);const gb=G.sprouts.bush;if(gb&&gb.alive)return gb.pos;const n=G.flora.nearestNode&&G.flora.nearestNode(G.player.pos,['bush'],160);return n?n.pos:V(L,4)},done:()=>!!F().lit,
  enter:()=>say('ERIN',['They follow you! Now the Lantern is hungry.','It wants berries. Pick some from a bush, or throw a sprout at one, and bring three back.'])},
 {id:'starter',text:'Greet one of the three buddies by the Lantern',pos:()=>V([0,-42]),done:()=>D().party.length>0,
  enter:()=>{putStarters();return scene(async()=>{const y=ly();look(-9,y+3,-34,0,y+6,-52,0);await say('',['Buddies did the heavy work. Sprouts carried the light. Nobody fought, mostly.','Then BOTTIE nuked the Data Center. The Great Lantern cracked and went dark.','But the light fell as seeds, and the seeds grew legs.']);G.audio.play('lantern');G.fx.flash('#fff0b0',.8);G.fx.burst('light',V(L,6),{n:60,color:'#ffe070'});innerWidth<innerHeight?look(2.6,y+4.4,-29,0,y+.9,-43,2):look(3,y+2.6,-34,0,y+1.4,-45,2);await wait(1.2);
   await say('MARCUS',['Light reached the wilds too, bro. Three buddies incoming. Pick one. I would pick the blue one. Hydro.']);await say('ERIN',['Only one walks with you at first. Go and say hello. Take your time.'])})}},
 {id:'meadow',text:()=>near([-6,62],26)?'Light the LANTERN POST by the road':'Take the south road to the Verdant Meadow',pos:()=>V([-6,62]),done:()=>!!D().posts.MEADOW||D().shown>0,enter:()=>say('ERIN',['South through the gate is the Meadow. Light the lantern post there first. Light every post you pass: you wake up at the last one, and you can travel between them.','The buddies out there are still in the dark.'])},
 {id:'first',text:'Sneak up on a wild buddy and throw sprouts at it',pos:()=>{/* stay on the one being lit */const w=G.wild.first||G.joins&&G.joins.live&&G.joins.live[0]||G.wild.nearest&&G.wild.nearest(G.player.pos,90,w=>!w.guardian&&w.state!=='calm');return w?w.pos:V([0,105])},done:()=>D().shown>=1,enter:()=>say('',['KING BIBI raised his IRON DOME. Temporarily. And in the dark the buddies forgot the promise, and went wild.']),
  /* said when it matters: just before you are close enough to be seen */
  each(){const w=G.wild.first||G.wild.nearest&&G.wild.nearest(G.player.pos,26,w=>!w.guardian&&w.state!=='calm');if(F().low||D().shown||!w||G.battle.active||G.player.aim.active||Math.hypot(w.pos.x-G.player.pos.x,w.pos.z-G.player.pos.z)>25)return;F().low=1;return say('ERIN',['Stay low in the tall grass and they will not see you. A sprout they never saw coming shines much brighter.'])}},
 {id:'bond',text:()=>{if(F().trail)return'';const b=G.player.bonded;return b?'You are '+b.sp+'! Run, jump, and try '+sp(b.sp).bond:trail()?'BOND and follow the light':'Press BOND to step into your buddy'},pos:()=>{const t=trail();return t?t.pos:null},done:()=>{/* a moment to enjoy the last light before anyone speaks */if(F().trail){if(!trailT)trailT=G.time;return G.time-trailT>2.8}if(!F().bonded)return false;if(!G.player.bonded)return !trail()||G.time-bondT>14;if(!bondT)bondT=G.time;return G.time-bondT>(trail()?40:14)},enter:async()=>{await say('ERIN',['Did you see that? The dark broke right off it.','Bring one enough light and the dark breaks. That is the whole job, keeper.']);await say('MARCUS',['AYYY! Your first one! Never doubted you once. Dap me up.','Old keepers could walk as their buddies, bro. Hold out your hand and BOND. Each kind can do something you cannot.'])}},
 {id:'home',text:()=>{const s=short(cost('cottage'));return s?'Gather wood for a COTTAGE: '+s:'Open BUILD at Sunkeep and put up a COTTAGE'},pos:()=>gather(cost('cottage'),'cottage'),done:()=>D().builds.some(b=>b.k==='cottage'),enter:()=>say('ERIN',['Give your buddies a roof and they will get to work at home.','You need 8 wood. Throw sprouts at a tree, or send your buddy at it. Then open BUILD at Sunkeep.','And look in the soil by the Lantern when you are home. New sprouts grow there, and eight can follow you.'])},
 {id:'plot',text:()=>{const k=!has('plot')?'plot':!has('kiln')?'kiln':'';if(!k)return'Calm more wild buddies: '+Math.min(4,D().shown)+' of 4';const s=short(cost(k)),n=k==='plot'?'CROP PLOT':'KILN';return s?'Gather for a '+n+': '+s:'Open BUILD at Sunkeep: '+n},pos:()=>{const k=!has('plot')?'plot':!has('kiln')?'kiln':'';if(k)return gather(cost(k),k);const w=G.wild.nearest&&G.wild.nearest(G.player.pos,90,w=>!w.guardian&&w.state!=='calm');return w?w.pos:V([0,105])},done:()=>D().builds.some(b=>b.k==='plot')&&D().builds.some(b=>b.k==='kiln')&&D().shown>=4,enter:()=>say('MARCUS',['Dab. Cottage going up. I supervised.','Now a crop plot for berries and a kiln for ingots. And bring a few more buddies home. See one, light one.'])},
 {id:'town',text:'Visit the Elder in Lantern Town',pos:()=>V(SPOTS.elder),enter:()=>say('ERIN',['Sunkeep is a home again. Go and see the Elder in Lantern Town, west along the road from the Meadow.']),done:()=>!!F().elder,talk:{ELDER:async()=>{await say('ELDER',['Welcome to Lantern Town, keeper. We were the brightest street in the valley once.','When the light went out, the King raised his IRON DOME and shut the roads. The buddies went wild.','Every place out there has a GUARDIAN OF THE LIGHT. They went dim when the Lantern did. Bring one the light and it gives up a Sigil.',"Four Sigils and the King will believe it is safe again. The valley was promised to you, keeper. Take it back."]);F().elder=1}}},
 {id:'stone',text:()=>'Light the GUARDIAN in the castle, Squire\'s Woods (level '+GUARDIANS[0].lv+')',pos:()=>V([GUARDIANS[0].x,GUARDIANS[0].z]),done:()=>D().sigils.length>=1,enter:()=>say('MARCUS',["Ours moved into the old castle in Squire's Woods, bro. South, past the Meadow.",'It is made of stone. Water and leaves wear stone down. Light bombs crack the dark on it faster.'])},
 {id:'sigils',text:()=>{const g=nextG();return g?'Light the next GUARDIAN: '+G.HEIGHT.regionById(g.region).n+' (level '+g.lv+')':''},pos:()=>{const g=nextG();if(!g)return null;const c=GUARDIANS[0];if(D().sigils.length===1&&near([c.x,c.z],33)&&G.player.pos.z>c.z-31)return V([c.x,c.z-36]);return V([g.x,g.z])},done:()=>D().sigils.length>=4,
  enter:()=>scene(async()=>{const b=G.chars.make('BOTTIE'),p=G.player.pos,c=GUARDIANS[0];let x=0,z=0,best=-1e9;
   /* the most open spot near you, away from the middle of the courtyard */
   for(let i=0;i<16;i++){const a=i/16*6.283,X=p.x+Math.sin(a)*7,Z=p.z+Math.cos(a)*7,s=(G.world.free&&!G.world.free(X,Z,1)?-20:0)-Math.abs(G.world.heightAt(X,Z)-p.y)*3+Math.min(12,Math.hypot(X-c.x,Z-c.z))*.5;if(s>best){best=s;x=X;z=Z}}b.root.position.set(x,G.world.heightAt(x,z),z);b.root.rotation.y=Math.atan2(p.x-x,p.z-z);const y=b.root.position.y;live.push(b);{const dx=(p.x-x)/7,dz=(p.z-z)/7;look(x+dx*4.6-dz*1.6,y+2,z+dz*4.6+dx*1.6,x,y+(innerWidth<innerHeight?.7:1.2),z,1)}G.audio.play('bottie_clank');G.fx.shake(.6);
   await say('BOTTIE',['bzzt. CLANK. Look at this little light show, gang.','Cute. Keep going. I will take it when you are done.']);G.fx.burst('puff',b.root.position,{n:20});live.splice(live.indexOf(b),1);b.dispose();G.player.shot&&G.player.shot(null,.8);await say('ERIN',["That was Bottie. He is the one who nuked the Data Center. Now he wants the light for his feed.",'We bring it back first. Three more Guardians.'])})},
 {id:'king',text:()=>D().shown<NEED?'Calm '+NEED+' wild buddies ('+D().shown+' of '+NEED+'), then see King Bibi':'Show King Bibi the four Sigils, at the Gloom',pos:()=>V(SPOTS.bibi),done:()=>!!F().dome,talk:{BIBI:async()=>{
   if(D().shown<NEED)return say('BIBI',['Four Sigils! Splendid. Splendid. But I looked out the window.','The buddies out there are still wild, keeper. '+D().shown+' calmed. I need '+NEED+' before I drop a single bolt.']);
   await say('BIBI',['Four Sigils. Four Guardians, lit. ...The buddies are calm again?','Fine. FINE. The dome comes down. Order is restored. I was always going to do this.']);
   await scene(async()=>{look(120,72,-178,195,38,-285,2.5);await wait(1.5);F().dome=1;G.sky.domeDown&&G.sky.domeDown();G.emit('domeDown');G.fx.shake(1);await wait(4.5);G.ui.banner&&G.ui.banner('THE DOME IS DOWN','The light is back over the Gloom')});await say('BIBI',['Bottie is up the Peak road. Go unplug that robot, keeper. And knock first.'])}}},
 {id:'bottie',text:'Face Bottie at his tower on Zephyr Peak',pos:()=>V([BOTTIE.x,BOTTIE.z]),done:()=>!!F().bottie},
 {id:'end',text:'Go home to the Great Lantern',pos:()=>V(L,4),done:()=>!!F().ended,talk:{}},
 {id:'free',text:'The valley is yours. Calm the rest, fill the guide',pos:()=>null,done:()=>false}];
 const live=[];
 function putStarters(){if(starters.length||D().party.length)return;[['CUYAPUP',-3.3,-43],['BESSLING',0,-41.5],['GRASSKIN',3.3,-43]].forEach(([id,x,z])=>{const m=G.creatures.make(id,{dark:0});m.root.position.set(x,G.world.heightAt(x,z),z);m.root.rotation.y=0;live.push(m);
   const off=G.interact.add({pos:()=>m.root.position,r:2.6,pri:3,label:'Greet '+id,when:()=>!busy&&!D().party.length,fn:async()=>{if(busy)return;const s=sp(id);const k=await G.ui.choice(id+' ('+G.DATA.TYPES[s.t[0]].n+' buddy, can '+s.bond+'): '+s.d,['Come with me','Not yet']);if(k!==0||D().party.length)return;m.play('happy');const b=G.party.make(id,5);G.party.add(b);G.audio.play('join');if(G.ui.reveal)await G.ui.reveal(b);
     for(const o of starters){if(o.m!==m)G.fx.burst('light',o.m.root.position,{n:24});o.off();const i=live.indexOf(o.m);if(i>=0)live.splice(i,1);o.m.dispose()}starters=[]}});starters.push({m,off})})}
 /* tell you, once a day, that new sprouts are ready at home */
 let calmT=0,ripeDay=-1;const ripe=()=>{if(ripeDay===D().day||!D().party.length||G.sprouts.count()>=8||!near(L,48))return;const n=G.sprouts.soil.filter?G.sprouts.soil.filter(e=>e.stage>=0&&!e.fly).length:0;if(n){ripeDay=D().day;G.ui.toast(n+(n===1?' new sprout is':' new sprouts are')+' ready in the Lantern\'s soil',{icon:'sprout'})}};
 const step=()=>STEPS.find(s=>s.id===D().quest)||STEPS[0];
 function advance(){const i=STEPS.indexOf(step());if(i<STEPS.length-1){D().quest=STEPS[i+1].id;enter(true)}}
 function enter(fresh){cur=step();G.emit('quest',{id:cur.id});if(cur.id==='starter')putStarters();if(!fresh||skip||!cur.enter)return;const was=busy;const p=cur.enter();if(p&&p.then&&!was){lock=true;p.catch(e=>console.error(e)).then(()=>{lock=false})}}
 let lock=false;
 async function ending(){await scene(async()=>{const y=ly();look(14,y+7,-28,0,y+6,-52,3);G.audio.play('lantern');G.fx.burst('light',V(L,7),{n:120,color:'#ffe070'});
   await say('ERIN',['It is whole. Look at it, keeper. The whole valley can see it.']);await say('MARCUS',['I supervised all of that, bro. Dap me up.']);await say('BOTTIE',['...beep. Fine. The feed bows. The light is yours, keeper.']);await say('LOUIE',['Woof.']);
   F().ended=1;await G.ui.card({title:'SPROUTWILD',sub:'The promise is kept.\n'+D().shown+' buddies shown the light. Day '+D().day+'.\nA North Coast Studios game.'})});G.save.write()}
 G.on('newgame',o=>{skip=!!o.skipIntro;waits.length=0;for(const m of live.splice(0))m.dispose();for(const s of starters)s.off();starters=[];busy=lock=false;cur=null;bondT=trailT=0;D().quest='wake';skip?enter(false):setTimeout(()=>enter(true),50)});
 G.on('loaded',()=>{skip=false;waits.length=0;busy=lock=false;bondT=trailT=0;enter(false)});G.on('bond',()=>{F().bonded=1});G.on('pluck',()=>{F().plucked=(F().plucked||0)+1});
 G.on('region',({id})=>{D().regions[id]=1});let place='',placeT=0;
 /* tell everyone when you walk into a new place */
 const places=dt=>{if((placeT-=dt)>0||busy||lock||G.player.frozen)return;placeT=.5;const p=G.player.pos,id=G.world.regionAt(p.x,p.z).id;if(id===place)return;place=id;G.emit('region',{id,first:!D().regions[id]})};
 G.on('newgame',()=>{place='BASE'});G.on('loaded',()=>{place=''});G.on('guardianLit',()=>{for(const b of G.party.list)b.hp=Math.max(b.hp,Math.ceil(G.party.stats(b).hp*.4))});
 return{STEPS,NEED,get busy(){return busy||lock},advance,
  jump(id){D().quest=id;enter(false)},
  objective(){return obj},
  onTalk(id){if(busy)return true;const t=cur&&cur.talk&&cur.talk[id];if(!t)return false;const p=t();if(p&&p.then){lock=true;p.catch(e=>console.error(e)).then(()=>{lock=false})}return true},
  update(dt){for(const m of live)m.update&&m.update(dt);for(let i=waits.length-1;i>=0;i--)if(G.time>=waits[i][0])waits.splice(i,1)[0][1]();if(G.mode==='title')return;places(dt);if(!cur)cur=step();
   if((tick-=dt)>0)return;tick=.4;const t=cur.text,fin=cur.done(),words=fin?'':typeof t==='function'?t():t;obj=words?{id:cur.id,text:words,pos:cur.pos()}:null;
   if(!G.playing||busy||lock)return;
   /* a buddy is joining, or you are being introduced: they come first */
   if(G.joins&&G.joins.busy||G.ui.meeting){calmT=Math.max(calmT,G.time+.6);return}
   /* let a Guardian's win play out before anyone speaks */
   if(G.battle.guardian||G.player.frozen){calmT=G.time+2.6;return}if(G.time<calmT)return;ripe();if(cur.id==='end'&&near(L,14)&&!F().ended){ending();return}if(fin)advance();else if(cur.each&&!skip){const p=cur.each();if(p&&p.then){lock=true;p.catch(e=>console.error(e)).then(()=>{lock=false})}}}}}
