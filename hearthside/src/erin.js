/* =====================================================================
   ERIN'S ANGLE. Erin is playable in single player (pick her for a save,
   or switch from the pause menu) as well as player 2. When you play as
   Erin on your own, Will is a person on the street with his own day.
   - Her own first morning (Will asleep, Louie not), and Will's meet card.
   - The crew talks to her differently, and she roasts them back.
   - FaceTimes ring for whoever they're for: Marcus calls Erin sometimes
     (he needs "a real opinion"), and calls show up on her half.
   - Louie follows whoever fed him last (or called him).
   - Her own scenes: the HR meeting about the tulips, talking to her
     flowers, catching Louie at the full bowl, coffee with Mama, playtesting
     Will's game, and a book about a guy who doesn't know he's in one.
   ===================================================================== */
const heroErin=()=>!coop&&!!P&&P.who==='ERIN';
const erinPlayer=()=>{if(!P)return null;if(coop&&PLAYERS){return[P,...otherPlayers()].find(q=>q.who==='ERIN')||null}return P.who==='ERIN'?P:null;};
/* ---------- Will, as a neighbor (only when you play Erin by yourself) ---------- */
SCHED.WILL=(h,d)=>h<9?['in:home',6.4,1.7]:h<12?['out',3.2,-13.4]:h<15?['in:home',6.4,1.7]:h<18?['out',1.2,-2.4]:h<20?['in:home',2.6,1.5]:h<24?['in:home',3.25,2.75]:['in:home',9.4,1.3];
LINES.WILL={m:["Morning. I've been up since... I don't know. Since the commit.","Coffee's on. Louie had his. Louie says he didn't.","Morning, babe. Don't look at my screen. It's a surprise. It's a bug."],
 d:["GG. Pushing to main.","Marcus called me a J twice before lunch. New record.","I'm working on something. It's a feature. It's a bug that's a feature.","Louie sat on my keyboard and shipped a build. It's doing better than mine.","Want to playtest something? It's ninety percent done. It's forty percent done."],
 e:["Couch? Couch. Couch and a show and nothing else.","Game night later? I call the good controller. You can have the good controller.","Marcus wants us at the hangout. Marcus always wants us at the hangout."],
 n:["Come to bed. Or don't. I'm just going to look at you from here.","...One more round. Then bed. That's what I said last night."],
 c:["Babe. Babe. Your eyes are so red. ...Mine too? Mine too.","I just had the best idea for a game. It's gone. It's gone now."],g:["I'm really glad it's us. This street, this house. All of it. You."]};
GREET.WILL=["Hey, babe!","There she is.","Hi, you."];GREET_E.WILL=["Hey, babe!","There she is.","Hi, you."];
MEET.WILL={sub:'MAKES GAMES. PUSHES TO MAIN. A J, ACCORDING TO MARCUS.',mem:"The slopverse? Everything I ever made, melting at once. Honestly? It felt like a deadline.",want:["Normal, for me: ship a game. Play Knockout with you. A sesh on the couch.","And you. Mostly you. And Louie. Mostly Louie."],end:"GG. Love you."};
addWant('WILL','Play Knockout with him',()=>(S.stats.games||0)>=1,'THE TV, AT HOME');addWant('WILL','Go on a date night',()=>(S.stats.dates||0)>=1,"YOUR CAR, AFTER 6 PM");
addWant('WILL','Sesh on the couch together',()=>(S.stats.seshes||0)>=1,'THE RIG, ON THE COFFEE TABLE');addWant('WILL','Playtest one of his games',()=>!!(S.metaSeen||{}).eplaytest,'AFTER HE SHIPS ONE');
on('load',()=>{if(!coop&&P)P.who=S.hero||'WILL';if(S.hearts.WILL===undefined)S.hearts.WILL=7;if(heroErin())(S.met||(S.met={})).ERIN=1});
/* playing as Erin: the first morning is hers */
on('tick',()=>{if(!heroErin()||!S.seen.opening||(S.met||{}).WILL||cut||modalOn()||S.min<8*60+6||P.scene!=='in:home')return;(S.met||(S.met={})).WILL=1;S.met.ERIN=1;
 const st=t=>{c3Person(9.4,1.4,0,Object.assign({},WILL_LOOK,{y:.22,lie:1,eyes:'sleepy'}));c3Dog(1.3,5.6,.4,{sit:1,up:.45,band:DOGS[0].band});c3Person(2.4,1.4,.6,Object.assign({},C3ERIN,{arm:.5}))},
  sh=(w,s,cam,card)=>({cap:[w,s],sc:'in:home',cam,stage:st,nameCard:card?{n:card,sub:MEET[card].sub}:null}),wide=t=>[4.6,1.9,4.6,4,1,1.6,48],bed=t=>[8,1.6,3.4,9.4,.6,1.3,42],me=t=>[3.6,1.4,2.8,2.4,1.3,1.4,42];
 cut=mkCut([sh('',"A few weeks in. Erin's up first. She's always up first. Will is not. Louie is very much up.",wide),sh('ERIN',"Morning, house. Morning, Louie. ...Yes, I see you. Yes, it's breakfast. You ate an hour ago.",me,'ERIN'),
  sh('ERIN',MEET.ERIN.mem,me),sh('ERIN',"Normal, for me: the garden. Good Homes. A book. Louie's bowl, which is a daily war. And him.",me),sh('WILL',"...mmmf. Five more minutes. It's a feature.",bed,'WILL'),
  sh('ERIN',"That man made a fighting game where he has a laser. Love of my life. Total J. Don't tell Marcus I said J.",me),sh('',"The street's waking up. Everybody's still figuring out normal. Erin goes to see what they need. Will goes back to sleep.",wide)],()=>{addHeart('WILL',1);toast('YOU ARE ERIN. TALK TO EVERYONE. THEY WILL TELL YOU WHAT NORMAL MEANS TO THEM.')});});
/* the crew, talking to Erin */
const LINES_E={MARCUS:["Erin! I wasn't doing anything. I was supervising.","Erin. Real talk. Is Will a J? Blink twice.","Don't tell Will, but I parked on your tulips. A little. Like, one tire.","Erin, you're the only one on this street with a business mind. Lazy river. Thoughts? ...That's a no face."],
 SAV:["Erin. Your garden's the realest thing on this street. I'd list it.","You good? For real? ...You're always good. Respect.","My mom wants your pasta recipe. She's never met you. She's heard."],
 DEREK:["...Hi, Erin. Van's clean. I cleaned it. For no reason.","...Will said you'd roast me. Go ahead. I'm ready."],RANGER:["Erin. Saw a fox by your beds this morning. Scout chased it off. He'd like credit.","Your flowers out front are the first thing I see coming home. Nice."],
 MAMA:["Erin, sweetie. Is there coffee. Tell me there's coffee.","You're the only adult on this street. Besides me. And I'm barely one. Since four."],RUBY:["ERIN! Can I see the flowers. Can I EAT the flowers.","ERIN IS MY BEST FRIEND. Louie is second. Will is... a horse."],THORNBACK:["...The flower keeper. Hello. You smell like lavender and coffee. Good."]};
const ROASTS={MARCUS:[["ERIN","Marcus. Babe. That shirt is a cry for help. I hear it. I'm not helping."],["MARCUS","...It's a business shirt. ...It's a cry for help."]],SAV:[["ERIN","Sav, you said 'hydrate' nine times today. I counted. HR counted."],["SAV","...Hydrate. Ten."]],
 DEREK:[["ERIN","Derek. When's the last time you moved the van more than forty feet."],["DEREK","...I plead the van."]],RANGER:[["ERIN","Ranger, you've worn that hat every day since we landed. Is it a hat or a personality."],["RANGER","...Both. Scout likes it."]]};
const talkTo8=talkTo;talkTo=function(id){const E=P&&P.who==='ERIN';if(E&&(S.met||{})[id]&&!asleep(id,hour())&&S.talked[id]){if(ROASTS[id]&&Math.random()<.25){hook('talk',id);const L=ROASTS[id];say(L[0][0],L[0][1]);talk.then=()=>{say(L[1][0],L[1][1])};S.stats.roasts=(S.stats.roasts||0)+1;return}
  if(LINES_E[id]&&Math.random()<.5){hook('talk',id);say(id,bagPick(id+'E',LINES_E[id]));return}}
 if(id==='WILL'&&!(S.met||{}).WILL&&heroErin()){(S.met||(S.met={})).WILL=1}talkTo8(id)};
/* ---------- Louie follows whoever fed him (or called him) last ---------- */
const louieLeadWho=()=>coop?(S.louieLead||'WILL'):(P?P.who||'WILL':'WILL');
const feedDone0=feedDone;feedDone=function(){S.louieLead=P.who||'WILL';feedDone0()};
const callLouie2=callLouie;callLouie=function(){const was=S.louieLead;S.louieLead=P.who||'WILL';callLouie2();if(coop&&was!==S.louieLead)toast('LOUIE IS FOLLOWING '+S.louieLead+' NOW. HE HAS DECIDED.')};
/* ---------- FaceTimes for Erin ---------- */
const ringIdx=()=>ring&&ring.to==='ERIN'&&coop&&PLAYERS?1:0;
on('frame',()=>{if(ring&&!ring.to){ring.to=coop?(ring.from==='MAMA'||Math.random()<.4?'ERIN':'WILL'):(P?P.who||'WILL':'WILL')}});
const answerCall4=answerCall;answerCall=function(fr){const to=ring&&ring.to?ring.to:coop?(lastRingTo||'WILL'):(P.who||'WILL');answerCall4(fr);if(!ft)return;ft.qi=coop&&to==='ERIN'?1:0;
 if(to==='ERIN'&&!ft.mama){ft.erin=1;ft.lines=[['MARCUS',pick(["Erin. ERIN. Is Will there? Don't put him on.","Erin! Quick one. Is he listening? Good."])],['MARCUS',"I need a real opinion. From an adult. Business idea. "+pick(IDEAS_M)],['ERIN',pick(["Marcus. Babe. No.","That's a lawsuit, Marcus. That's just a lawsuit with a logo."])],
  ['MARCUS',"...You didn't even let me finish. ...Okay, that's fair. You're not a J. You're the opposite of a J. You're like a... K."],['MARCUS',"Alright. See one, send one."],['ERIN',"*kkhhh* ...Small one. We have plans."],['MARCUS',pick(["Tell Will he's a J. From me. Love you guys.","You're the only one who picks up on the first ring. Respect. Bye."])]]}};
let lastRingTo=null;on('frame',()=>{if(ring&&ring.to)lastRingTo=ring.to});
const drawFT0=drawFT;drawFT=function(){if(ft&&ft.qi===1&&coop&&PLAYERS){swapTo(1);try{drawFT0()}finally{swapTo(0)}}else drawFT0()};
/* ---------- her own scenes ---------- */
const ESCENES=[
 ['etulips',()=>S.day>=2&&people('out').some(n=>n.id==='MARCUS'&&erinPlayer()&&erinPlayer().scene==='out'&&Math.hypot(n.x-erinPlayer().x,n.z-erinPlayer().z)<4),()=>{const q=erinPlayer(),x=q.x,z=q.z,st=t=>{c3Person(x,z,1.57,Object.assign({},C3ERIN,{arm:.9}));c3Person(x+1.4,z,-1.57,Object.assign({},C3MARC,{up:-.25,arms:.3}));c3Push();c3T(x+.25,1,z+.1);c3Box(-.12,-.16,-.02,.12,.16,.02,'#a87848','#f4f4f8');c3Pop()},cam=t=>[x+.7,1.5,z+2.6,x+.7,1.2,z,44];
  return[['',"An emergency HR meeting. On the sidewalk. Erin has a clipboard. Nobody knows where she got a clipboard."],['ERIN',"Marcus. This is a formal write-up. Item one: you parked on my tulips. Item two: you parked on my tulips again."],['MARCUS',"Bro— Erin— I was supervising the tulips."],['ERIN',"Item three: you called my husband a J in front of Louie. Louie is impressionable."],['MARCUS',"...Louie called ME a J first. With his eyes."],['ERIN',"Sign here. ...That's a sticker of a toilet. You can't sign with a sticker. ...Fine. Dismissed."]].map(([w,s])=>({cap:[w,s],cam,stage:st}))}],
 ['eflowers',()=>(S.erinFl||0)>=2&&hour()<12&&erinPlayer()&&erinPlayer().scene==='out'&&Math.hypot(erinPlayer().x-2,erinPlayer().z+4.2)<4,()=>{const st=t=>{c3Person(2.6,-4.2,Math.PI,Object.assign({},C3ERIN,{sit:.5,y:0,arm:.4}));c3Dog(1.6,-3.6,2.4,{sit:1,up:.3,band:DOGS[0].band})},cam=t=>[3.6,1.2,-2.2,2.4,.6,-4.8,42];
  return[['',"Morning. Erin kneels by her flowers out front. She checks every one."],['ERIN',"Good morning. You look great. You look great. You... we'll talk later."],['ERIN',"Don't tell anybody I talk to you. Especially Marcus. He'll try to monetize it."],['',"Louie watches. Louie also talks to the flowers. Louie's flowers are the ones that look nervous."]].map(([w,s])=>({cap:[w,s],cam,stage:st}))}],
 ['ebowl',()=>(S.stats.bowl||0)>=1&&erinPlayer()&&erinPlayer().scene==='in:home'&&S.bowl&&S.bowl.level>.6,()=>{const [x,z]=dogbedPos(),st=t=>{c3Dog(x-.3,z+.2,Math.PI,{sit:1,up:.5,band:DOGS[0].band,eyes:t>2?'side':undefined});c3Person(x-1.4,z-.6,1.2,Object.assign({},C3ERIN,{arm:1.1}))},cam=t=>[x+1.6,1.3,z-1.6,x-.6,.5,z,44];
  return[['',"Erin catches him. Louie. At the full bowl. Staring at it like it's empty. Begging. At a FULL bowl."],['ERIN',"Louie. Buddy. It's full. I can see it. You can see it."],['',"Louie looks at the full bowl. Looks at Erin. Looks at the bowl. Sighs. A big sigh. The sigh of a dog who has never been fed."],['ERIN',"...Oscar-worthy. Truly. You're not getting more. ...Here's one treat. ONE."]].map(([w,s])=>({cap:[w,s],sc:'in:home',cam,stage:st}))}],
 ['emama',()=>visitDay(S.day)&&erinPlayer()&&people(erinPlayer().scene).some(n=>n.id==='MAMA'&&Math.hypot(n.x-erinPlayer().x,n.z-erinPlayer().z)<4),()=>{const q=erinPlayer(),x=q.x,z=q.z,sc=q.scene,st=t=>{c3Person(x,z,1.2,Object.assign({},C3ERIN,{arm:.6}));c3Person(x+1.3,z+.3,-1.8,Object.assign({},LOOK.MAMA,{arm:.9}));c3Push();c3T(x+.9,1.05,z+.1);c3Cyl(6,.05,.05,0,.12,'#f4f4f8');c3Pop()},cam=t=>[x+.6,1.5,z+2.8,x+.6,1.2,z,44],sh=(w,s)=>({cap:[w,s],sc,cam,stage:st});
  return[sh('MAMA',"Erin. Coffee. Then I'm going to tell you about the pitbull. Then more coffee."),sh('ERIN',"I already made it. Your order. I wrote it down. I have a file."),sh('MAMA',"...You have a FILE on my COFFEE. I love you. I'm moving in. I'm not. I want to."),sh('MAMA',roomRant()),sh('ERIN',"Okay. Here's what we do. We put a sticky note on HER almond milk. It says 'please.' Passive. Aggressive. Back at her."),sh('MAMA',"...You're a genius. You're an evil genius. Ruby, come say thank you to your evil aunt.")]}],
 ['eplaytest',()=>(S.stats.gamesShipped||0)>=1&&erinPlayer()&&erinPlayer().scene==='in:home'&&(heroErin()?people('in:home').some(n=>n.id==='WILL'):true),()=>{const st=t=>{c3Person(6.4,1.15,Math.PI,Object.assign({},C3ERIN,{y:.05,sit:1,arms:.8+Math.sin(t*14)*.1}));c3Person(7.4,1.7,-2.4,Object.assign({},WILL_LOOK,{up:.1}));c3Dog(5.2,1.6,1.2,{y:0,sit:1,up:.2,band:DOGS[0].band})},cam=t=>[8,1.7,2.9,6.4,1.1,.6,44],sh=(w,s)=>({cap:[w,s],sc:'in:home',cam,stage:st});
  const g=(S.games||[])[0]||{n:'THE GAME'};return[sh('WILL',"Okay. Playtest. Be honest. Be nice. Be honestly nice."),sh('',"Erin plays "+g.n+". She beats the first level in a minute. It took Will a week to make the first level."),sh('ERIN',"Feedback: the jump is floaty, the dog is perfect, and why is there a guy in a blue hat who calls me a J."),
   sh('WILL',"...That's an easter egg."),sh('ERIN',"It's Marcus, Will. You put Marcus in it. ...Leave him in. He'll cry. Good cry.")]}],
 ['ebook',()=>hour()>=21&&erinPlayer()&&erinPlayer().scene==='in:home'&&(S.stats.read||0)>=1,()=>{const st=t=>{c3Person(3.25,2.75,-1.5708,Object.assign({},C3ERIN,{y:.22,sit:1,up:-.3}));c3Push();c3T(2.85,.8,2.75);c3RZ(.3);c3Box(-.02,-.09,-.13,.02,.09,.13,'#3878d0','#78b0f0');c3Pop();c3Dog(3.2,4.2,-1.5708,{y:.48,sit:1,up:-.6,eyes:'sleepy',band:DOGS[0].band})},cam=t=>[1.3,1.4,3.6,3.25,1,2.9,42],sh=(w,s)=>({cap:[w,s],sc:'in:home',night:1,cam,stage:st});
  return[sh('',"Late. Erin's reading on the couch. Louie's asleep on her feet."),sh('ERIN',"This book's about a guy who makes games. And he lives on a street. And he doesn't know he's in one."),sh('ERIN',"...In a game, I mean. He doesn't know he's in a game. ...Ha. Ha ha. Weird book."),sh('',"Erin closes the book. Erin opens the book. Erin decides she's going to finish it tomorrow. In daylight.")]}]];
on('tick',()=>{if(cut||modalOn()||!erinPlayer())return;for(const [k,test,shots] of ESCENES){if((S.metaSeen||{})[k])continue;let ok=false;try{ok=test()}catch(e){}if(ok){(S.metaSeen||(S.metaSeen={}))[k]=1;S.stats.erinScenes=(S.stats.erinScenes||0)+1;cut=mkCut(shots().map(s=>s.cap?s:{cap:[s[0],s[1]]}));return}}});
ACH.push(['ERIN\'S ANGLE','See 4 of Erin\'s own scenes',()=>(S.stats.erinScenes||0)>=4,25],['HR IS ME','Roast 5 people as Erin',()=>(S.stats.roasts||0)>=5,15]);
/* switching who you play, in single player */
PAUSE.splice(PAUSE.indexOf('SAVE & QUIT'),0,'SWITCH CHARACTER');
on('drawMenu',m=>{if(state==='title'&&m.k==='choice')r('rgba(6,5,12,.86)',0,0,W,H);return false});
