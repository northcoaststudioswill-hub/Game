/* =====================================================================
   ROOTDEEP 64 — THE ORACLE'S HOURS (the last run)
   After your first escape an hourglass stands by the Root Door. Turn it
   and the run goes somewhere else: five chambers of his tunnels (sand,
   stopped clocks, and the cast of Pocket Lantern vs Mistake Bay, whom he
   has borrowed for the evening), then his Hour Garden, where David, the
   Oracle of Time, gets down off his throne to fight you. Again. For the
   Nth time: the game counts. Win or lose, he turns the clock back.
   His voice and history follow Guttercrown: the Great Conflict, the
   hourglass houses thrown out of both kingdoms in a week, the homeland
   he means to make of the realm with himself on top, and the dying-is-a-
   signature law. Everything here is in this file; the rest of the game
   only calls in (look for "oracle" in game.js, models.js and ui.js).
   ===================================================================== */
'use strict';
const ORACLE_N='DAVID';
BOSSES.push({id:'oracle',n:'DAVID, ORACLE OF TIME',s:'DAVID',hp:1500,sp:40,dmg:17,r:10,c:'#9ffcff'});
const OBX=BOSSES.length-1;
STRATA.push({id:'hours',act:3,variant:true,n:"THE ORACLE'S TUNNELS",col:'#e8c070',room:'hours',L:[[.3,.88,.42],[.98,.84,.58],[.5,.42,.32],'#120c04'],pool:[],deb:['rock','shard','rock'],amb:'dust',ob:[.62,.52,.32]},
 {id:'hourgarden',act:3,variant:true,n:'THE HOUR GARDEN',col:'#c8a0ff',room:'garden',L:[[.32,.9,.5],[.86,.8,.98],[.42,.38,.56],'#0a0812'],pool:[],deb:['tuft','shroom','tuft'],amb:'motes',ob:[.6,.5,.8],boss:'DAVID, ORACLE OF TIME',minion:'c_mort'});
VARNAMES.hours=['THE TICKING HALL','THE SAND STAIR','THE STOPPED CLOCKS','THE WAITING ROOM'];
VARNAMES.hourgarden=['THE HOUR GARDEN','THE HOUR GARDEN','THE HOUR GARDEN','THE HOUR GARDEN'];
/* ---------- the borrowed cast ---------- */
/* look: skin, hair (buzz bob bald curly pony spike comb bun), hc, hat (cap sun visor wide helmet hood band), hatc, top, top2, pant, dress, s(scale)
   b: how they fight (the game's own behaviours); w: what they swing; q: what they say on the way in; d: what they say on the way out */
const OCAST={
 zeke:{n:'ZEKE',b:'shoot',hp:30,sp:30,dmg:8,c:'#e0a820',w:'kbd',L:{skin:'#f2c9a0',hair:'buzz',hc:'#f0e0a0',top:'#e0a820',pant:'#6a4aa8',glasses:1},q:["I PUSHED TO MAIN FROM THE CAR.","CLOSING YOU AS WON'T FIX.","YOU'RE A MERGE CONFLICT WITH LEGS."],d:["IT WORKED IN STAGING."]},
 june:{n:'JUNE',b:'chase',hp:34,sp:42,dmg:9,c:'#e86a5a',w:'pan',L:{skin:'#e8b088',hair:'bob',hc:'#201820',hat:'sun',hatc:'#f0d890',top:'#e86a5a',pant:'#4a78b8'},q:["GROWS IT. COOKS IT. ENDS IT.","I BROUGHT THE SKILLET. YOU KNOW WHY."],d:["SAVE ME A PLATE."]},
 brick:{n:'BRICK',b:'charge',hp:58,sp:31,dmg:12,c:'#20a0a8',w:'plunger',L:{skin:'#f0c0a0',hair:'bald',hc:'#a04020',hat:'visor',hatc:'#f06828',top:'#20a0a8',pant:'#20a0a8',s:1.12},q:["DRAIN DADDIES, BRO. ALL GAS.","I'VE CLEARED WORSE THAN YOU OUT OF A U-BEND."],d:["BRO. BRO. BRO."]},
 gary:{n:'GARY',b:'shield',hp:62,sp:24,dmg:10,c:'#b08850',w:'pan',L:{skin:'#d8a880',hair:'buzz',hc:'#403020',hat:'cap',hatc:'#c83838',top:'#b08850',pant:'#404858',s:1.1},q:["I DRIVE THE VAN.","THAT'S MY WHOLE PART. THE VAN."],d:["WHO'S DRIVING THE VAN NOW."]},
 vern:{n:'VERN',b:'lunge',hp:36,sp:38,dmg:10,c:'#c83030',w:'stick',L:{skin:'#d8b090',hair:'pony',hc:'#989898',top:'#c83030',pant:'#505860'},q:["UNIMPRESSED SINCE FOREVER.","PUMP FOUR'S BROKE. SO ARE YOU."],d:["TWO STARS."]},
 desmond:{n:'DESMOND',b:'blink',hp:28,sp:36,dmg:8,c:'#a8d838',w:'fork',L:{skin:'#a87048',hair:'buzz',hc:'#181010',hat:'band',hatc:'#ffffff',top:'#a8d838',pant:'#a8d838'},q:["ONE QUESTION.","QUICK QUESTION. ONE QUESTION.","OKAY BUT ONE QUESTION."],d:["...ONE MORE QUESTION."]},
 volt:{n:'VOLT',b:'orbit',hp:26,sp:36,dmg:8,c:'#f06828',w:'stick',L:{skin:'#c89068',hair:'spike',hc:'#28e0e0',top:'#f06828',pant:'#181820'},q:["THIS IS CONTENT.","SMASH THAT LIKE. SMASH YOU."],d:["CLIP IT. CLIP IT."]},
 hank:{n:'HANK',b:'shield',hp:66,sp:22,dmg:11,c:'#b06038',w:'sign',L:{skin:'#c89870',hair:'bald',hc:'#d0d0d0',hat:'wide',hatc:'#786048',top:'#b06038',pant:'#584838'},q:["WATCH THE ROAD.","I HAVE OPINIONS ABOUT BOULDERS."],d:["THAT WAS A BOULDER-TYPE HIT."]},
 todd:{n:'OFFICER TODD',b:'chase',hp:40,sp:36,dmg:10,c:'#58783a',w:'stick',L:{skin:'#e8c0a0',hair:'buzz',hc:'#503018',hat:'helmet',hatc:'#486830',top:'#58783a',pant:'#58783a'},q:["I'M NOT SURE ABOUT ANY OF THIS.","PLEASE STOP. I MEAN IT. I THINK."],d:["I KNEW IT."]},
 glenn:{n:'MAYOR GLENN',b:'orbit',hp:30,sp:32,dmg:8,c:'#b8a8e8',w:'fork',L:{skin:'#f4d0b8',hair:'comb',hc:'#c8c8d0',top:'#b8a8e8',pant:'#b8a8e8',s:.9},q:["MAYOR. AGAIN.","I CUT THE RIBBON ON THIS TUNNEL."],d:["RE-ELECT ME."]},
 trish:{n:'TRISH',b:'charge',hp:48,sp:33,dmg:12,c:'#d84878',w:'pan',L:{skin:'#f0c8b0',hair:'curly',hc:'#d85828',top:'#d84878',pant:'#303040'},q:["UP SINCE FOUR.","FEAR ME."],d:["FINALLY. A NAP."]},
 pappy:{n:'PAPPY',b:'chase',hp:70,sp:18,dmg:13,c:'#a0a0b0',w:'stick',L:{skin:'#e0b898',hair:'bald',hc:'#f0f0f0',top:'#a0a0b0',pant:'#605850',s:.92,beard:'#f0f0f0'},q:["THIS WAS THREE TENTS ONCE.","BACK IN MY DAY WE DIED PROPERLY."],d:["...THREE TENTS."]},
 edric:{n:'EDRIC SORREL',b:'shoot',hp:30,sp:28,dmg:8,c:'#7a3ab0',w:'stamp',L:{skin:'#e8b890',hair:'spike',hc:'#e8c040',top:'#f0ece0',pant:'#302830'},q:["THE CLERK WILL SEE YOU NOW.","STAMPED. DENIED."],d:["FILE A COMPLAINT."]},
 mama:{n:'MAMA',b:'charge',hp:50,sp:34,dmg:12,c:'#7a2434',w:'pan',L:{skin:'#e8b890',hair:'bun',hc:'#2e1e1a',top:'#7a2434',pant:'#34486c'},q:["DON'T MAKE ME TURN THIS YUKON AROUND.","USE YOUR INSIDE FISTS."],d:["I HAVE BEEN UP SINCE FOUR."]},
 corbin:{n:'CORBIN',b:'blink',hp:26,sp:40,dmg:8,c:'#d83c8c',w:'fork',L:{skin:'#b07850',hair:'buzz',hc:'#1c1410',top:'#d83c8c',pant:'#d83c8c'},q:["CAN I GET A KISS?","...CAN I GET A KISS?"],d:["NO KISS?"]},
 gasguy:{n:'GAS GUY',b:'shoot',hp:30,sp:28,dmg:8,c:'#c83030',w:'stick',L:{skin:'#d8b090',hair:'pony',hc:'#787878',hat:'cap',hatc:'#c83030',top:'#c83030',pant:'#505860'},q:["TWO STARS.","AIR IS FREE. THIS ISN'T."],d:["WOULD NOT RECOMMEND."]},
 nexx:{n:'NEXX',b:'orbit',hp:26,sp:38,dmg:8,c:'#28c8d8',w:'stick',L:{skin:'#c89068',hair:'spike',hc:'#f0f0f0',top:'#181820',top2:'#28c8d8',pant:'#181820'},q:["LINK IN BIO.","I DO NOT WALK ANYWHERE."],d:["FOUR HUNDRED UNREAD."]},
 ruby:{n:'RUBY',b:'chase',hp:18,sp:56,dmg:6,c:'#f0a0c8',w:'',L:{skin:'#f4cfb0',hair:'bun',hc:'#5a3a24',top:'#f0a0c8',pant:'#141018',s:.66},q:["NO NAP!","MINE!"],d:["(RUBY GIGGLES.)"]},
 bottie:{n:'LIL BOTTIE',b:'shoot',hp:34,sp:28,dmg:8,c:'#40a0ff',w:'',L:{skin:'#b8c0cc',hair:'bald',hc:'#b8c0cc',top:'#3a4050',pant:'#3a4050',robot:1},q:["HELLO. I AM HERE TO HELP. MOSTLY WITH PUNCHING.","RATE LIMIT REACHED. FOR YOU."],d:["SMILE.EXE COMPLETE."]},
 kael:{n:'KAEL BRENNICK',b:'lunge',hp:44,sp:40,dmg:11,c:'#ff5a4a',w:'sign',L:{skin:'#e8b890',hair:'spike',hc:'#2a2420',top:'#3a3440',top2:'#5a5060',pant:'#28242c'},q:["I CAME UP A LIFT SHAFT. I COME DOWN LIKE ONE.","BALANCED."],d:["EVERY BREATH IS HERS."]},
 algo:{n:'THE ALGORITHM',b:'blink',hp:42,sp:34,dmg:10,c:'#ff4040',w:'',L:{skin:'#f4f4f8',hair:'bald',hc:'#181020',top:'#181020',top2:'#3a1840',pant:'#181020',dress:1,s:1.12},q:["NOBODY LEAVES. THERE IS ALWAYS ONE MORE.","I HAVE SEEN YOUR SCREEN TIME. DELICIOUS."],d:["THEY ALWAYS SCROLL BACK."]},
 mort:{n:'MORT THE ORACLE',b:'blink',hp:40,sp:32,dmg:9,c:'#6a58a8',w:'hglass',L:{skin:'#d8b8a0',hair:'bald',hc:'#ffffff',hat:'hood',hatc:'#6a58a8',top:'#4a3a78',top2:'#6a58a8',pant:'#4a3a78',dress:1,beard:'#ffffff'},q:["NEVER ONCE LATE.","I ALSO DO TIME. ON A SMALLER SCALE."],d:["...LATE. FOR ONCE."]}};
const OPOOL=[['zeke','june','vern','gary','todd','ruby','desmond','glenn'],['brick','trish','mama','hank','gasguy','edric','corbin','nexx'],['kael','algo','volt','pappy','bottie','mort','brick','trish']];
for(const id in OCAST){const c=OCAST[id];FOES['c_'+id]={n:c.n,hp:c.hp,sp:c.sp,dmg:c.dmg,r:6,c:c.c,b:c.b,cast:id};FOECOST['c_'+id]=c.hp>55?3:c.hp>35?2:1}
/* ---------- David's lines ---------- */
const DLOOP=n=>n+(n%100>=11&&n%100<=13?'TH':['TH','ST','ND','RD','TH','TH','TH','TH','TH','TH'][n%10]);
const DINSULT={WILL:["The developer. Ships it broken, calls it a feature. I have met clocks with more initiative.","Vilhelm. In another hour you were a king with a sword and a jaw. In this one you push to main. Tragic. Hilarious."],
 ERIN:["The gardener. In another hour they called you Queen, with wings. I preferred the wings. They burned so prettily.","Pull your weeds, Your Majesty. I am the weed. I am the whole field."],
 LOUIE:["They sent the DOG. To ME. I have outlived empires, and they send a dog. Sit. ...Did it sit? It did not sit.","Down, mutt. Heel. HEEL. Gods, even the dog will not kneel."],
 MARCUS:["The plumber. Wonderful. Something in my tunnels finally smells worse than the tunnels.","Hate me, pet, go on. I have been hated by kings. You are a very small hater."]};
/* chamber by chamber, the history comes out a piece at a time (as it does in his cellar) */
const DLORE=[
 ["Welcome to my hours, meat. Everything in these tunnels is mine: the sand, the clocks, the guests. Especially the guests.","I borrowed some idiots from another show. Do not thank me. Die on them."],
 ["Eleven years the two crowns butchered each other, and for eleven years my house turned the clocks back for both of them.","Unmade their defeats. Sold them the same victory twice. And how did they thank us?"],
 ["One clause. Both crowns signed it without arguing, for the first time in eleven years: the hourglass houses go. Out. In a week. Like dogs.","Every name on that treaty is written in my book. I read it at bedtime."],
 ["I tell the families it will be a homeland for the hourglass houses. And it will be. Mine. With all of them very grateful underneath it.","The throne, the queen's pretty wings over my fireplace, and a realm that finally knows its place, which is below me."],
 ["Under a law older than both your crowns, to be raised from death three times by the same hand is consent. Dying is a signature.","You have died for me so many times, pet. In triplicate. In your own blood. I keep the copies."]];
const DGARDEN=["Ah. My garden. The flowers are real. That is the worst part, for you.","My garden. Wipe your feet. You are tracking peasant in.","Back in my garden. You never learn, and I never tire of it."];
const DINTRO=n=>n<=1?"So. You climbed all the way down to my throne. David, Oracle of Time. Grand ruler of everything that ticks, which is everything. Kneel, or do not. I will win either way.":
 ["For the "+DLOOP(n)+" time. Do you know how much I love a number that keeps going up?","Again? The "+DLOOP(n)+" time. I keep count. I always keep count.","Here we are. The "+DLOOP(n)+" time. Get off your knees, it is no fun if you start there."][n%3];
const DPROC=['KNEEL.','I AM SUPREME.','EVERY HOUR IS MINE.','THE REALM SIMPLY HAS NOT BEEN TOLD YET.','I DO NOT LOSE. I REWIND.','BOW. LOWER.'];
const DWIN=["Lovely. Truly. You beat me. Now watch what that is worth.","Oh, well DONE. Let me just... fix that.","You won. How nice for you. I will have that back now."];
const DLOSE=["Again? You die like you are being paid for it. You are not.","Up, you useless streak of nothing. Do it again. I have all the time there is.","That is another one in the book. Gold ink. MY book."];
BOSSSAY.oracle={intro:'(placeholder)',p2:"Do you feel that? That is me, letting you think you are winning.",p3:"ENOUGH. I am the grand ruler of every hour that has ever happened. You are a rounding error.",down:"No. No, no. That is not how this hour goes."};
BOSSKEEP.oracle={WILL:["Whatever he did to the clocks, I'm undoing it. That's literally my job.","Shipped it. ...Why is the clock spinning?"],ERIN:["You don't own the hours, David. Nobody owns the hours. They just grow.","There. Now rest. ...Why are the flowers closing?"],LOUIE:["GRRRR. (The hat man. He does not like the hat man.)","WHINE? (He won. Why is everything going backwards?)"],MARCUS:["Bro, you monologue more than Scout. And Scout monologues to MOSS.","Petty? I'll show you petty. ...Wait. Wait, no. NO. Not the clock."]};
/* ---------- the run ---------- */
const oracleOpen=()=>(RD.stats.escapes||0)>=1;
function oracleState(){RD.oracle=RD.oracle||{n:0,wins:0,losses:0,runs:0};return RD.oracle}
function oracleTrack(){const T=[];const tys=['fight','swarm','fight','pit','fight'],el=[false,false,true,false,true];
 tys.forEach((ty,i)=>{const L=LAYS[ty];T.push({ch:i+1,act:3,st:'hours',ty,elite:el[i],lay:i===0?'open':L[(Math.random()*L.length)|0]})});
 T.push({ch:6,act:3,st:'hourgarden',ty:'boss',lay:'scatter'});return T}
/* chamber n: the borrowed cast fills the pool, David talks */
function oracleChamber(ch){RUN.relic=null;RUN.qitem=null;RUN.ghostNpc=null;RUN.engine=null;RUN.split=null;RUN.twins=null;
 const S=stratumOf();S.pool=OPOOL[Math.min(2,Math.floor((ch-1)/2))].map(k=>'c_'+k);
 const L=lead(),O=oracleState();
 if(ch<=5){const l=DLORE[ch-1];subLater(.6,ORACLE_N,ch===1&&L&&Math.random()<.6?DINSULT[L.char][O.runs%2]:l[0],4,'#9ffcff');subLater(5,ORACLE_N,l[1],4,'#9ffcff')}
 else subLater(.6,ORACLE_N,DGARDEN[O.n%DGARDEN.length],3.4,'#9ffcff')}
/* the Guardian: he comes down off his throne */
function oracleSpawn(e){const O=oracleState();O.n++;rdSave();e.y=30;e.desc=1.7;e.rewound=1;BOSSSAY.oracle.intro=DINTRO(O.n)}
/* a borrowed cast member arriving, and leaving */
function oracleQuip(e,dying){const F=FOES[e.kind];if(!F||!F.cast)return;const c=OCAST[F.cast],L=dying?c.d:c.q;if(!L||!L.length)return;
 if(!dying&&(RUN.quipT||0)>0)return;RUN.quipT=2.2;ftext(e.x,e.y-22,c.n+': '+L[(Math.random()*L.length)|0],c.c)}
function oracleTick(dt){if(!RUN||!RUN.oracle)return;if(RUN.quipT>0)RUN.quipT-=dt;
 for(const e of RUN.enemies)if(FOES[e.kind]&&FOES[e.kind].cast&&!e.said&&!(e.born>0)){e.said=1;if(Math.random()<.45)oracleQuip(e,false)}
 const O=RUN.or;if(!O)return;
 /* the clock hands sweep the garden */
 if(O.hands>0){O.hands-=dt;O.ha+=dt*(O.fast?1.25:.9);const b=RUN.boss;if(!b){O.hands=0;return}
  for(const p of PL){if(p.down||p.inv>0||p.dashT>0||(p.handCd||0)>0){if(p.handCd>0)p.handCd-=dt;continue}
   for(let k=0;k<O.nh;k++){const a=O.ha+k*6.283/O.nh,dx=p.x-b.x,dy=p.y-b.y,along=dx*Math.cos(a)+dy*Math.sin(a),off=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));
    if(along>8&&along<150&&off<6){p.handCd=.7;RUN.hitBy='oracle';damagePlayer(p,b.dmg*.7);if(!RUN)return;break}}}}}
/* time, stopped: keepers who are not dashing freeze where they stand */
function oracleFreeze(t){for(const p of PL)if(!p.down&&!(p.dashT>0)){p.frozenT=t;p.vx=p.vy=0}RUN.flash=.25;snd(1760,.05,220,'square',.05)}
/* his fight: stop time, sweep the clock hands, drop the sand, rewind himself, call the cast */
function oracleAI(e,dt,T,radial,aimed){const O=RUN.or||(RUN.or={hands:0,ha:0,nh:2,fast:false});
 if(e.desc>0){e.desc-=dt;e.mv=1;e.y=lerp(e.y,72,Math.min(1,dt*1.6));e.yaw=0;if(e.desc<=0){say2('THE ORACLE STEPS DOWN',1.6);e.bt=1.4}return}
 if(e.phase>e.rewound){e.rewound=e.phase;e.hp=Math.min(e.max,e.hp+e.max*.12);RUN.flash=.5;RUN.shake=3;say2('HE TURNS HIS OWN CLOCK BACK',2);ftext(e.x,e.y-34,'+'+Math.round(e.max*.12),'#9ffcff');snd(880,.4,110,'sawtooth',.08);O.fast=e.phase>=3;O.nh=e.phase>=3?3:2}
 if(e.state===1){e.t-=dt;e.yaw=Math.atan2(T.x-e.x,T.y-e.y);
  if(e.t<=0){e.state=0;RUN.hazards.push({x:e.x+Math.sin(e.yaw)*20,y:e.y+Math.cos(e.yaw)*20,t:.05,t0:.05,r:30,dmg:e.dmg*1.2,from:'foe',instant:true});RUN.shake=4;snd(110,.25,55,'sawtooth',.08)}return}
 if(O.hands>0){foeMove(e,dt,W/2,H*.45,e.sp*.5);return}
 foeMove(e,dt,T.x,T.y,e.sp*(e.phase===3?1.2:.9));
 if(e.bt<=0){e.bt=e.phase===3?2.8:e.phase===2?3.4:4;const roll=Math.random();
  if(Math.random()<.3)say2(DPROC[(Math.random()*DPROC.length)|0],1.3);
  if(roll<.24){ /* STOP. then he is beside you with the staff up */
   oracleFreeze(.7);say2('STOP.',1);const a=Math.atan2(e.y-T.y,e.x-T.x);e.x=clamp(T.x+Math.cos(a)*24,24,W-24);e.y=clamp(T.y+Math.sin(a)*24,40,H-20);collide(e,e.r);burst(e.x,e.y,'#9ffcff',10,30);e.state=1;e.t=.85}
  else if(roll<.44){O.hands=e.phase>=2?4:3;O.ha=Math.random()*6.283;say2('THE HANDS OF THE CLOCK',1.4);snd(300,.3,600,'triangle',.05)}
  else if(roll<.64){for(const p of alive())for(let i=0;i<(e.phase>=2?3:2);i++)RUN.hazards.push({x:clamp(p.x+R(-30,30),20,W-20),y:clamp(p.y+R(-24,24),40,H-16),t:1.1+i*.25,t0:1.1+i*.25,r:18,dmg:e.dmg*.9,from:'foe'});say2('THE SAND FALLS',1.2)}
  else if(roll<.8&&RUN.enemies.length<5){const S=stratumOf(),pool=OPOOL[2];for(let i=0;i<(e.phase>=2?3:2);i++){const k='c_'+pool[(Math.random()*pool.length)|0];spawnFoe(k,clamp(e.x+R(-30,30),24,W-24),clamp(e.y+R(-12,20),40,H-30),false)}say2('HE CALLS THE CAST BACK ON',1.4)}
  else if(e.phase>=2)radial(e.phase===3?14:11);else aimed(5,140)}}
/* the clock turns back: win or lose */
function oracleReset(){RUN.rs={t:0};const O=oracleState();O.wins++;rdSave();RUN.enemies=[];RUN.eprojs=[];RUN.hazards=[];RUN.doors=[];
 sub(ORACLE_N,DWIN[O.wins%DWIN.length],3,'#9ffcff');for(const p of PL)p.inv=99}
function oracleResetTick(dt){const r=RUN.rs;r.t+=dt;for(const p of PL){p.vx=p.vy=0}
 if(r.t>1.6&&!r.flash){r.flash=1;RUN.flash=1;RUN.shake=6;snd(1046,.6,130,'sawtooth',.09);later(()=>snd(523,.6,65,'sawtooth',.08),300)}
 if(r.t>6.2)oracleEnd(true)}
function oracleEnd(won){runTally();const O=oracleState();if(!won)O.losses++;O.runs++;
 RD.lastRun={oracle:1,won,loop:O.n,biome:2,co:PL.map(p=>({ix:p.ix,char:p.char,kills:p.kills||0,downs:p.downs||0})),chamber:RUN.chamber,kills:RUN.kills,dew:RUN.dew,petals:RUN.petals,heat:RUN.heat,spr:bankBuds()};
 RD.dew+=RUN.dew;RD.keys+=RUN.keys;RD.honey+=RUN.honey;RUN=null;rdSave();overT=0;state=won?'win':'over';snd(196,.5,49,'sawtooth',.08)}
function oracleOverLine(L){return L.won?"\"You beat me. Charming. I have put it back.\"  —  DAVID":"\""+DLOSE[(L.loop||0)%DLOSE.length]+"\"  —  DAVID"}
/* ---------- looks ---------- */
function oracleHead(L){return b=>{const hc=L.hc,sh=shade(hc,.75);
 if(L.hair==='buzz')b.sph(0,6.6,-.2,5.3,3.5,5.2,8,5,sh,hc);
 else if(L.hair==='bob'){b.sph(0,5.9,-.6,5.8,5.2,5.4,8,6,sh,hc);b.box(-4.6,3.4,.6,1.4,4.2,3,sh,hc);b.box(4.6,3.4,.6,1.4,4.2,3,sh,hc)}
 else if(L.hair==='curly'){for(const[x,y,z]of[[-3,7,-1],[3,7,-1],[0,8.2,-.4],[-4.4,4.6,-1.6],[4.4,4.6,-1.6],[0,6.4,-3.4]])b.sph(x,y,z,2.6,2.6,2.6,6,4,sh,hc)}
 else if(L.hair==='pony'){b.sph(0,6.4,-.4,5.4,3.8,5.3,8,5,sh,hc);b.box(0,4,-5.6,1.8,4.4,1.8,sh,hc)}
 else if(L.hair==='spike'){b.sph(0,6.4,-.2,5.3,3.7,5.2,8,5,sh,hc);for(let i=-2;i<=2;i++)b.box(i*1.8,9.2,0,1.2,2.4,1.2,sh,hc)}
 else if(L.hair==='comb'){b.sph(0,6.5,-.4,5.4,3.7,5.3,8,5,sh,hc);b.box(-1.2,8.4,1,5,1.2,6,sh,hc)}
 else if(L.hair==='bun'){b.sph(0,6.2,-.5,5.5,4.4,5.4,8,5,sh,hc);b.sph(0,9.6,-2.2,2.4,2.4,2.4,6,4,sh,hc)}
 if(L.beard)b.box(0,1.4,3.6,6.4,3.4,2.4,shade(L.beard,.8),L.beard);
 if(L.glasses){b.box(-1.9,4.6,4.9,2.3,1.6,.4,'#202028');b.box(1.9,4.6,4.9,2.3,1.6,.4,'#202028')}
 if(L.robot)b.box(0,4.6,4.9,6,1.4,.5,'#40a0ff');
 const hc2=L.hatc;if(!L.hat)return;const s2=shade(hc2,.75);
 if(L.hat==='cap'){b.sph(0,7,-.2,5.6,3,5.4,8,4,s2,hc2);b.box(0,6.2,4.8,6,.8,3.4,s2,hc2)}
 else if(L.hat==='sun'||L.hat==='wide'){b.cyl(0,7,0,9,9,.8,10,s2,hc2);b.cyl(0,8.2,0,5,4.6,3,8,s2,hc2)}
 else if(L.hat==='visor'){b.box(0,7.2,1,10.4,1.4,10.4,s2,hc2);b.box(0,6.6,5.6,7,.6,3,s2,hc2)}
 else if(L.hat==='helmet')b.sph(0,7,-.2,6,4.2,6,8,5,s2,hc2);
 else if(L.hat==='hood'){b.sph(0,6.4,-1,6.4,6,6.4,8,6,s2,hc2)}
 else if(L.hat==='band')b.box(0,7.6,0,11,1.2,11,s2,hc2)}}
function oracleMeshes(){if(MESH.hglass)return;let b;
 for(const id in OCAST){const L=OCAST[id].L;CAST['C_'+id.toUpperCase()]=human({top:L.top,top2:L.top2||shade(L.top,1.25),pant:L.pant,skin:L.skin,dress:L.dress,sleeve:L.dress?L.top:undefined,sleeve2:L.dress?(L.top2||L.top):undefined,head:oracleHead(L)})}
 /* David: a dark robe with gold at the hem, white hair, a wide hat with a gold band */
 CAST.DAVID=human({dress:1,top:'#2a1a3a',top2:'#4a2e66',pant:'#1a1024',sleeve:'#2a1a3a',sleeve2:'#4a2e66',belt:'#f0c95a',skin:'#e8c8b0',head:b=>{b.sph(0,5.4,-1,5.8,5.4,5.5,8,6,'#c8c0d8','#f0ecf8');b.box(0,1.2,3.4,5.4,3.6,2.2,'#c8c0d8','#f0ecf8');b.cyl(0,8.4,0,10.5,10.5,.8,12,'#1a1024','#2a1a3a');b.cyl(0,10.6,0,5.4,4.4,4.4,10,'#1a1024','#2a1a3a');b.cyl(0,9.2,0,5.5,5.5,.9,10,'#f0c95a','#fff0a8')}});
 b=new MB();b.box(0,0,6,.8,.8,14,'#3a2a20');b.cyl(0,0,13.6,2.4,.3,2.4,8,'#f0c95a','#fff0a8');b.cyl(0,0,15.4,.3,2.4,2.4,8,'#f0c95a','#fff0a8');b.box(0,0,13,3.4,.5,.5,'#f0c95a');b.box(0,0,16,3.4,.5,.5,'#f0c95a');MESH.hglass=b.done();
 b=new MB();b.box(0,0,4.5,.7,.7,8,'#5a4a3a');b.box(0,0,9,3.4,3.4,.8,'#8a8a92','#c8c8d0');MESH.w_pan=b.done();
 b=new MB();b.box(0,0,5,.7,.7,12,'#7a5a3a');b.cyl(0,0,11,2.6,1.4,2.8,8,'#c83030','#f05050');MESH.w_plunger=b.done();
 b=new MB();b.box(0,0,5,.7,.7,11,'#9a9aa2');b.cyl(0,0,11.4,3.2,3.2,.6,8,'#c83030','#f05050');MESH.w_sign=b.done();
 b=new MB();b.box(0,0,5.5,.8,.8,11,'#5a4a3a','#8a6a48');MESH.w_stick=b.done();
 b=new MB();b.box(0,0,3.5,.5,.5,7,'#c8c8d0');b.box(0,0,7.5,1.4,.3,2,'#c8c8d0');MESH.w_fork=b.done();
 b=new MB();b.box(0,0,3,5,.9,2.4,'#303040');b.box(0,.6,3,4.4,.3,1.8,'#e0e0e8');MESH.w_kbd=b.done();
 b=new MB();b.box(0,0,2.4,.8,.8,3,'#7a3ab0');b.box(0,0,4.6,2.6,2.6,1.6,'#4a2070');MESH.w_stamp=b.done();
 /* the hourglass at the Hearth, and the throne in the garden */
 b=new MB();b.cyl(0,1,0,7,7,2,10,'#3a2a20','#5a4030');b.cyl(0,23,0,7,7,2,10,'#3a2a20','#5a4030');for(const[x,z]of[[-5.4,0],[5.4,0],[0,-5.4],[0,5.4]])b.box(x,12,z,1,22,1,'#5a4030');
 b.cyl(0,6.5,0,5.6,.6,9,10,'#c8e8f0','#e8fcff');b.cyl(0,17.5,0,.6,5.6,9,10,'#c8e8f0','#e8fcff');b.cyl(0,4.4,0,4.8,2.4,4.6,10,'#d8b060','#f0d080');MESH.hourglass=b.done();
 b=new MB();b.box(0,4,0,22,8,14,'#2a1a3a','#4a2e66');b.box(0,18,-6,22,28,3,'#2a1a3a','#4a2e66');b.box(-11,10,0,3,12,14,'#f0c95a','#fff0a8');b.box(11,10,0,3,12,14,'#f0c95a','#fff0a8');
 b.cyl(0,34,-6,7,7,1.2,12,'#f0c95a','#fff0a8');b.box(0,34,-5.2,.8,6,.6,'#1a1024');b.box(1.6,34,-5.2,3.2,.8,.6,'#1a1024');b.box(0,1,7,30,2,6,'#3a2a44','#5a4a68');MESH.throne=b.done();
 b=new MB();b.sph(0,4,0,5,4.4,5,8,5,'#2a5a20','#3a7a2a');for(const[x,y,z]of[[-2,7,1],[2.4,6.6,-1],[0,7.6,-2],[1,6.4,2.6]])b.sph(x,y,z,1.6,1.6,1.6,6,4,'#c83050','#f05070');MESH.rosebush=b.done()}
/* a borrowed cast member, standing in for a foe */
function oracleDrawFoe(e,o,rise){oracleMeshes();const F=FOES[e.kind],c=OCAST[F.cast],sc=(c.L.s||1)*(e.elite?1.3:1);
 shadow(e.x,e.y,e.r*1.3);let y=-(1-rise)*14,dying=e.dyT!==undefined;
 const S=drawCast('C_'+F.cast.toUpperCase(),e.x,e.y,e.yaw||0,{id:'cf'+(e.uid||(e.uid=++oracleDrawFoe.n)),scale:sc*(dying?Math.max(.1,1-e.dyT):1),y:y+(dying?Math.sin(e.dyT*3.14)*10:0),add:o.add,c:o.c,
  weapon:c.w?'w_'+(c.w==='hglass'?'stick':c.w):null,atk:e.state===2||(e.spit>0)?.5:-1,wind:e.state===1,hurt:e.flash>0?1-e.flash/.12:-1});
 if(c.w==='hglass')sprite(e.x,22*sc,e.y,6,hex('#9ffcff'),.7,true);
 if(e.elite&&!dying)sprite(e.x,22*sc,e.y,4.5,hex('#f8d030'),1,true);
 if(e.root>0){mPush();mT(e.x,.4,e.y);mS(e.r+3);drawT(MESH.ring,{c:hex('#58c048'),a:.8,unlit:true});mPop()}
 if(e.burn>0)sprite(e.x+R(-2,2),12+R(0,4),e.y,7,hex('#f8a040'),.8,true)}
oracleDrawFoe.n=0;
/* David himself, and his garden */
function oracleDrawBoss(e,o,rise){oracleMeshes();const x=e.x,z=e.y;shadow(x,z,11);
 const sitting=(RUN.cut&&RUN.cut.boss)||e.born>0;
 drawCast('DAVID',x,z,e.yaw||0,{id:'david',scale:1.6,c:o.c||(e.chill>0?[.6,.8,1.2]:null),add:(o.add||0)+(e.state===1?.25:0),weapon:'hglass',wind:e.state===1,cast:e.state===1?.4:-1,hurt:e.flash>0?1-e.flash/.12:-1,y:sitting?6:0});
 sprite(x,40,z+2,8,hex('#9ffcff'),.5+.3*Math.sin(time*5),true);
 if(e.state===1){mPush();mT(x+Math.sin(e.yaw)*20,.5,z+Math.cos(e.yaw)*20);mS(30);drawT(MESH.ring,{c:hex('#9ffcff'),a:.5+.4*Math.sin(time*24),unlit:true});mPop()}
 const O=RUN.or;if(O&&O.hands>0){for(let k=0;k<O.nh;k++){const a=O.ha+k*6.283/O.nh;for(let s=12;s<150;s+=7)sprite(x+Math.cos(a)*s,6,z+Math.sin(a)*s,6,hex(k?'#f0c95a':'#9ffcff'),.8,true)}}}
function oracleDrawRoom(){oracleMeshes();const S=stratumOf();
 if(S.id==='hourgarden'){prop(MESH.throne,W/2,0,22,0,1.2);sprite(W/2,46,20,40,hex('#9ffcff'),.25+.08*Math.sin(time*2),true);
  for(let i=0;i<10;i++){const x=i<5?16+(i%2)*10:W-16-(i%2)*10,z=50+(i%5)*((H-70)/5);prop(MESH.rosebush,x,0,z,i,1.1)}
  for(const x of[W/2-60,W/2+60])prop(MESH.hourglass,x,0,30,0,1)}
 else{for(let i=0;i<4;i++){const x=i%2?18:W-18,z=60+i*((H-90)/3);prop(MESH.hourglass,x,0,z,i,.8)}
  for(let i=0;i<14;i++){const x=(i*71+RUN.chamber*29)%(W-30)+15,z=44+((i*43+RUN.chamber*13)%(H-60));sprite(x,1+((time*6+i*3)%14),z,2.5,hex('#e8c070'),.5,true)}}}
/* the clock turning back, over the whole screen */
function oracleHudReset(){const u=RUN.rs.t;if(u<1.6)return false;const a=clamp((u-1.6)/.6,0,1);r('rgba(6,4,14,'+(.55*a).toFixed(2)+')',0,0,VW,VH);
 const cx=VW/2,cy=VH*.44,R0=Math.min(VW,VH)*.3;hx.save();hx.globalAlpha=a;hx.strokeStyle='#9ffcff';hx.lineWidth=3;hx.beginPath();hx.arc(cx,cy,R0,0,6.283);hx.stroke();
 for(let i=0;i<12;i++){const t=i/12*6.283;hx.fillRect(cx+Math.cos(t)*R0*.86-1.5,cy+Math.sin(t)*R0*.86-1.5,3,3)}
 const sp=-(u-1.6)*9;hx.lineWidth=4;hx.beginPath();hx.moveTo(cx,cy);hx.lineTo(cx+Math.cos(sp)*R0*.75,cy+Math.sin(sp)*R0*.75);hx.stroke();
 hx.lineWidth=3;hx.strokeStyle='#f0c95a';hx.beginPath();hx.moveTo(cx,cy);hx.lineTo(cx+Math.cos(sp/12)*R0*.5,cy+Math.sin(sp/12)*R0*.5);hx.stroke();hx.restore();
 hx.globalAlpha=a;ctext('THE CLOCK TURNS BACK',cy+R0+10,3,'#9ffcff','#120a18');ctext('FOR THE '+DLOOP(oracleState().n)+' TIME',cy+R0+34,2,'#f0c95a','#120a18');hx.globalAlpha=1;return true}

