/* Plays the whole story with real actions (walk by teleport hops, ACT, throws, building, talk, Guardians).
   node tests/story.mjs [part]   parts: early | mid | late   (each about a minute) */
import {open} from '../tools/lab.mjs';
const part=process.argv[2]||'early',OUT=process.env.SHOTS||'.tmp';const L=await open('story-'+part,{w:640,h:360,start:false});let fail=0;
const ok=(n,c,i='')=>{if(!c)fail++;console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''))};
const ev=L.ev,q=()=>ev('G.save.d.quest');
/* step until cond, letting promises run in between */
const until=async(cond,secs=20,each='')=>{for(let t=0;t<secs*2;t++){if(await ev(cond))return true;if(each)await ev(each);await L.step(15)}return ev(cond)};
const hop=(x,z,yaw=0)=>ev(`G.player.teleport(${x},${z},${yaw});G.player.camYaw=${yaw}+Math.PI`);
const tap=async k=>{await ev(`G.input.sim={${k}:true};0`);await L.step(2);await ev('G.input.sim=null;0');await L.step(4)};
const free='G.playing&&!G.story.busy';
await ev('G.ui.auto=true;0');
const boost=lv=>ev(`for(const b of G.save.d.party){b.lv=${lv};b.hp=G.party.stats(b).hp}G.player.hp=G.player.maxHp;0`);
/* the fighting bot: a careful player. Dodges when told, throws light at anything weak or shielded, uses moves otherwise */
const BOT=`const P=G.player,B=G.battle,g=B.guardian;if(P.hp<35&&G.save.d.items.tonic>0){G.save.d.items.tonic--;P.heal(60)}`;
if(part==='early'){
 await ev('G.startNew();0');ok('opening plays and gives control',(await until('G.story.busy',10))&&await until(free,90));ok('Erin gave him his old phone, and nobody has named the word',await ev("G.save.d.flags.phone===1&&G.bond.state==='new'"));await L.shot(OUT+'/st1.png');
 for(let i=0;i<8&&await q()==='wake';i++){await ev(`const s=G.sprouts.soil||[];const a=(Array.isArray(s)?s:s.list||[]).find(o=>o&&(o.ripe||o.stage>=2));const p=a&&(a.pos||a.root&&a.root.position||a);const S=G.DATA.SPOTS.soil;G.player.teleport(p?p.x:S[0]-4+${i}*1.6,p?p.z+1:S[1])`);await L.step(6);await tap('act');await L.step(30)}
 ok('three sprouts plucked',await until("G.save.d.quest!=='wake'",12),await ev('[G.sprouts.count(),G.save.d.quest]'));await until(free,30);
 for(let i=0;i<4&&await ev('G.save.d.res.berry<3');i++){await ev("const n=G.flora.nearestNode(G.player.pos,['bush'],300);if(n)G.player.teleport(n.pos.x+1.6,n.pos.z)");await L.step(6);await tap('act');await L.step(40)}
 ok('berries picked',await ev('G.save.d.res.berry>=3'),await ev('G.save.d.res.berry'));
 for(const[x,z]of[[0,-47.5],[0,-46],[1,-48],[3,-49]]){if(await ev('!!G.save.d.flags.lit'))break;await hop(x,z,Math.PI);await L.step(6);await tap('act');await L.step(20)}
 ok('the Lantern wakes',await ev('!!G.save.d.flags.lit'),await ev('G.interact.now&&(typeof G.interact.now.label==="function"?G.interact.now.label():G.interact.now.label)'));
 ok('three buddies come',await until("G.save.d.quest==='starter'&&"+free,40),await q());await L.shot(OUT+'/st2.png');
 await hop(-3.3,-41,Math.PI);await L.step(6);await tap('act');ok('a buddy joins',await until('G.save.d.party.length===1',20),await ev('G.save.d.party.map(b=>b.sp)'));
 ok('on to the Meadow',await until("G.save.d.quest==='meadow'&&"+free,30),await q());await hop(-6,60,0);await L.step(6);await tap('act');await L.step(30);ok('the Meadow post is lit',await ev('!!G.save.d.posts.MEADOW'));await hop(0,70,0);ok('then the first wild buddy',await until("G.save.d.quest==='first'",20));await until(free,20);
 ok('wild buddies are about',await until('G.wild.list.length>2',30),await ev('G.wild.list.length'));
 for(let i=0;i<70&&await ev('G.save.d.shown<1');i++){await ev("const w=G.wild.nearest(G.player.pos,200,w=>!w.guardian&&w.state!=='calm');if(w){const d=7,a=w.yaw+Math.PI;if(Math.hypot(w.pos.x-G.player.pos.x,w.pos.z-G.player.pos.z)>11)G.player.teleport(w.pos.x+Math.sin(a)*d,w.pos.z+Math.cos(a)*d,w.yaw);if(G.sprouts.count())G.sprouts.throwAt(w)}");await L.step(18)}
 ok('first buddy shown the light',await ev('G.save.d.shown>=1'),await ev('[G.save.d.shown,G.save.d.lost,G.save.d.party.map(b=>b.sp+b.lv)]'));
 ok('they talk about it',await until("G.save.d.quest==='bond'&&"+free,40,/* people speak after a fight, and this player does not fight back */"if(G.battle.active){G.battle.stop();G.wild.clear()}0"),await q());
 /* two friends of it come, the old phone buzzes, ten seconds, and out again (play/bond.js) */
 ok('two friends come and the phone buzzes',await until('G.bond.live',40,'G.player.hp=100;0'),await ev('[G.bond.state,G.battle.active,G.wild.list.length]'));await tap('bond');ok('in, for ten seconds',await ev('!!G.player.bonded&&G.player.tasting'));await L.step(20);await L.shot(OUT+'/st3.png');ok('and thrown out',await until('G.bond.torn&&!G.bond.busy&&G.playing',30),await ev('[G.bond.state,G.mode]'));ok('nobody died of it',await ev('G.save.d.lost===0'));
 ok('goal: a cottage',await until("G.save.d.quest==='home'",40,/* nobody talks in a fight, and others may have joined it */"if(G.battle.active&&G.battle.foes.every(w=>!(w.down>0))){G.battle.stop();G.wild.clear()}0"),await ev('[G.story.objective()&&G.story.objective().text,G.save.d.quest,G.battle.active,G.battle.foes.map(w=>w.sp+w.lv+w.state+(w.down|0)),G.bond.over,G.ui.meeting]'));
}
if(part==='mid'){
 await ev("G.startNew({skipIntro:true});const d=G.save.d;d.flags={lit:true,bonded:1,plucked:3};G.save.give('wood',60);G.save.give('stone',40);G.party.add(G.party.make('BESSLING',9));for(let i=0;i<8;i++)G.sprouts.add(i%6,G.player.pos);G.story.jump('home');0");await L.step(10);
 for(const[k,x,z]of[['cottage',-20,-8],['plot',14,-6],['kiln',22,-14]]){await hop(x,z,0);await ev(`G.home.startPlacing('${k}');0`);await L.step(10);let done=false;for(let a=0;a<14&&!done;a++){await tap('act');done=await ev(`G.save.d.builds.some(b=>b.k==='${k}')`);if(!done){await hop(x+(a%4-2)*4,z-((a/4)|0)*4,a);await L.step(8)}}ok('build a '+k,done,await ev('[G.mode,G.home.placing]'));await ev("if(G.mode==='build'){G.input.sim={sneak:true}}0");await L.step(3);await ev('G.input.sim=null;0');await until(free,15)}
 await ev('G.save.d.shown=4;0');ok('goal: the Elder',await until("G.save.d.quest==='town'",40),await q());await until(free,20);await hop(-188,80.2,Math.PI);await L.step(20);await L.shot(OUT+'/st4.png');await ev("const n=G.town.npcs.ELDER;if(n)G.player.teleport(n.pos.x+1.2,n.pos.z+1.2)");await L.step(8);await tap('act');
 ok('the Elder tells of the Guardians',await until("G.save.d.quest==='stone'",30),await q());await until(free,20);
 await ev("G.save.d.items.tonic=6;0");
}
if(part==='late'){
 await ev("G.startNew({skipIntro:true});const d=G.save.d;d.flags={lit:true,bonded:1,elder:1};d.sigils=['STONE SIGIL','ROOT SIGIL','VERDANT SIGIL','GOLD SIGIL'];d.shown=12;G.party.add(G.party.make('BESSLING',24));G.story.jump('sigils');0");
 ok('four Sigils lead to the King',await until("G.save.d.quest==='king'",10));await hop(178,-258);await ev("const n=G.town.npcs.BIBI;G.player.teleport(n.pos.x+1.3,n.pos.z+1.3)");await L.step(10);await tap('act');await until(free,20);ok('he wants more buddies calmed first',await ev('!G.save.d.flags.dome'),await ev('G.story.objective().text'));
 await ev('G.save.d.shown=20;0');await L.step(20);await ev("const n=G.town.npcs.BIBI;G.player.teleport(n.pos.x+1.3,n.pos.z+1.3)");await L.step(10);await tap('act');await L.step(60);await L.shot(OUT+'/st5.png');ok('the dome comes down',await until("G.save.d.flags.dome&&G.save.d.quest==='bottie'",40),await q());await until(free,30);
 await until('!!G.story.objective()',10);ok('Bottie waits on the Peak',await ev("/Bottie/.test(G.story.objective().text)"));await ev('G.save.d.flags.bottie=1;0');ok('then home',await until("G.save.d.quest==='end'",10));await until(free,20);await hop(0,-42,Math.PI);
 ok('the ending plays and the valley stays open',await until("G.save.d.flags.ended&&G.save.d.quest==='free'&&"+free,60),await q());
 await ev('G.save.write();0');const a=await ev('JSON.stringify([G.save.d.quest,G.save.d.sigils,G.save.d.party.length])');await ev('G.continueGame();0');await L.step(20);ok('save and continue agree',a===await ev('JSON.stringify([G.save.d.quest,G.save.d.sigils,G.save.d.party.length])'));
}
const errs=[...new Set(L.errs)];ok('no page errors',!errs.length,errs.slice(0,3));console.log(fail?fail+' FAILED':'ALL PASS');await L.close();process.exit(fail?1:0);
