/* =====================================================================
   MORE TO BUY, FIGHT NIGHT AT MARCUS'S, AND THE WEEKLY MOW.
   House: a painting, a wall clock, a neon sign, a photo frame, a fishbowl,
   a desk plant, an armchair, floor cushions, Louie's toy basket, a big rug.
   The hangout: an umbrella table, a hammock, a foosball table, a cooler,
   tiki torches, a ping pong table, a sandbox for Ruby, a dog ramp.
   Fight night: bet on a fight with Marcus at his place. You never see the
   TV. You see Marcus. You know who he's picking before you pick, and you
   work out who won from his face.
   Ranger: you mow the lawn once a week. It grows that fast now.
   ===================================================================== */
/* ---------- house things ---------- */
Object.assign(DECOR,{painting:{n:'PAINTING',p:22,c:'#c8a060',wall:1,use:'LOOK'},wallclock:{n:'WALL CLOCK',p:12,c:'#f4f4f8',wall:1,use:'LOOK'},neon:{n:'NEON SIGN',p:35,c:'#f070c0',wall:1,use:'LOOK'},
 photo:{n:'PHOTO FRAME',p:8,c:'#c89050',sz:[.3,.2],top:1,use:'LOOK'},fishbowl:{n:'FISHBOWL',p:15,c:'#88c8f0',sz:[.35,.35],top:1,use:'LOOK'},deskplant:{n:'DESK PLANT',p:6,c:'#58a848',sz:[.3,.3],top:1,use:'WATER IT'},
 armchair:{n:'ARMCHAIR',p:32,c:'#a04838',sz:[.9,.9],use:'SIT'},cushions:{n:'FLOOR CUSHIONS',p:14,c:'#f8a0c8',sz:[1,1],use:'SIT'},toybasket:{n:"LOUIE'S TOY BASKET",p:10,c:'#c89050',sz:[.6,.5],use:'GIVE LOUIE A TOY'},bigrug:{n:'BIG RUG',p:20,c:'#6878c8',sz:[0,0],use:'LOOK'}});
const HOUSE_NEW=['painting','wallclock','neon','photo','fishbowl','deskplant','armchair','cushions','toybasket','bigrug'];
for(const k of HOUSE_NEW)ITEMS[k]={n:DECOR[k].n,c:DECOR[k].c,decor:1,desc:DECOR[k].top?'Small. Goes on a table, a desk or a shelf.':DECOR[k].wall?'Goes on the wall. Use it at home.':'Furniture. Use it at home to place it.'};
for(const k of HOUSE_NEW){const it={n:DECOR[k].n,p:DECOR[k].p,give:[k,1]};SHOPS.find(s=>s.id==='goodhomes').items.push(it);}
/* ---------- hangout things ---------- */
const LOT2=[['umbrella','UMBRELLA TABLE',22,[1.4,1.4],'SIT',()=>true,''],['lothammock','HAMMOCK',20,[3,.7],'NAP',()=>true,''],['cooler','COOLER',10,[.7,.5],'GRAB A SODA',()=>true,''],['tiki','TIKI TORCHES',14,[.4,.4],'LOOK',()=>true,''],
 ['foosball','FOOSBALL TABLE',35,[1.4,.8],'PLAY FOOSBALL',()=>S.day>=4||lotCount()>=3,'BUILD 3 THINGS (OR DAY 4)'],['pingpong','PING PONG TABLE',40,[2.4,1.4],'PLAY PING PONG',()=>S.day>=5||lotCount()>=4,'BUILD 4 THINGS (OR DAY 5)'],
 ['sandbox','SANDBOX',18,[1.6,1.6],'PLAY',()=>!!(S.met||{}).RUBY,'MEET RUBY'],['dogramp','DOG RAMP',25,[2,.8],'CALL THE DOGS',()=>(S.stats.dogpark||0)>=1||S.day>=8,'DOG PARK DAY (OR DAY 8)']];
for(const e of LOT2){const [k,n,p,sz,use]=e;LOT_ITEMS.push(e);DECOR[k]={n,p,c:'#c89050',sz,yard:1,lot:1,use};ITEMS[k]={n,c:'#c89050',decor:1,desc:'For the hangout lot across the street. Place it inside the fence.'};}
const dm5=decorMesh2;decorMesh2=function(k){switch(k){
 case 'painting':c3Box(-.6,1.3,0,.6,2.2,.04,'#8a5a34','#c89050');c3Box(-.52,1.38,.03,.52,2.12,.06,'#68a8d8','#a8d8f8');c3Box(-.52,1.38,.06,.52,1.6,.07,'#58a848','#88d878');c3Push();c3T(.2,1.9,.07);c3Ball(.1,.1,.02,'#f8e060','#fff8a0',5,2);c3Pop();return;
 case 'wallclock':c3Push();c3T(0,2,.02);c3RX(1.5708);c3Cyl(12,.28,.28,0,.05,'#383048','#f4f4f8');c3Pop();c3Push();c3T(0,2,.08);c3RZ(-time*.2);c3Box(-.01,0,-.01,.01,.2,.01,'#181020');c3Pop();c3Push();c3T(0,2,.08);c3RZ(-time*.02);c3Box(-.015,0,-.01,.015,.14,.01,'#181020');c3Pop();return;
 case 'neon':c3Box(-.9,1.7,0,.9,2.3,.03,'#181020');c3Box(-.8,2.05,.03,.8,2.15,.06,'#f070c0','#ffb0e0',1);c3Box(-.7,1.82,.03,.7,1.92,.06,'#60d8f8','#c0f8ff',1);c3Glow(0,2,.1,1.2,'#f070c0',.4);return;
 case 'photo':c3Push();c3RX(-.25);c3Box(-.15,0,-.02,.15,.22,.02,'#c89050','#e8b070');c3Box(-.12,.03,.02,.12,.19,.03,'#e89040','#f8c080');c3Pop();return;
 case 'fishbowl':c3Ball(.16,.15,.16,'#88c8f0','#d0f0ff',7,4,.3,0,1,2,.5);c3Push();c3T(Math.sin(time)*.06,.12,0);c3Box(-.04,-.02,-.015,.04,.02,.015,'#f8a030','#f8a030',.9);c3Pop();return;
 case 'deskplant':c3Cyl(6,.08,.1,0,.12,'#e8e0d0','#ffffff');c3T(0,.12,0);c3Ball(.12,.12,.12,'#2c7030','#58a848',6,3);return;
 case 'armchair':c3Box(-.42,.25,-.4,.42,.45,.4,'#a04838','#d07060');c3Box(-.42,.45,-.42,.42,.95,-.28,'#a04838','#d07060');for(const s of[-1,1])c3Box(s*.42-.08,.25,-.4,s*.42+.08,.62,.4,'#a04838','#d07060');for(const sx of[-.35,.35])for(const sz of[-.35,.35])c3Box(sx-.03,0,sz-.03,sx+.03,.25,sz+.03,'#4a2c18');return;
 case 'cushions':for(let i=0;i<3;i++){c3Push();c3T(-.3+i*.3,0,(i%2)*.2-.1);c3Ball(.24,.1,.24,['#f8a0c8','#a8c8ff','#f8e060'][i],'#ffffff',6,2);c3Pop()}return;
 case 'toybasket':c3Cyl(8,.28,.24,0,.3,'#c89050','#e8b070');for(let i=0;i<3;i++){c3Push();c3T(-.1+i*.1,.32,0);c3Ball(.07,.07,.07,['#e23b5e','#58c048','#f8e060'][i],'#ffffff',5,2);c3Pop()}return;
 case 'bigrug':c3Disc(0,.025,0,1.6,[104,120,200],1,2,1.1);c3Disc(0,.03,0,1.2,[160,176,232],1,2,.8);return;
 case 'umbrella':c3Cyl(8,.6,.6,.72,.78,'#f4f4f8','#ffffff');c3Box(-.03,0,-.03,.03,.72,.03,'#383848');c3T(0,.78,0);c3Cyl(6,.04,.04,0,1.5,'#c8c0b0');c3T(0,1.5,0);c3Cyl(8,1.1,.05,0,.35,'#e23b5e','#f87090',0,1);for(const a of[0,2.1,4.2]){c3Push();c3T(Math.cos(a)*1,-.78-1.5+.45,Math.sin(a)*1);c3Box(-.2,0,-.2,.2,.05,.2,'#3878c0','#5898e0');c3Pop()}return;
 case 'lothammock':for(const s of[-1,1])c3Box(s*1.4-.07,0,-.07,s*1.4+.07,1.4,.07,'#583018','#8a5a3a');c3Push();c3T(0,.75,0);c3Ball(1.35,.22,.42,'#3aa858','#f8e060',7,3,0,0,.55);c3Pop();return;
 case 'cooler':c3Box(-.32,0,-.22,.32,.42,.22,'#2f7fd0','#5fa8f0');c3Box(-.33,.42,-.23,.33,.48,.23,'#f4f4f8');c3Box(-.12,.48,-.03,.12,.52,.03,'#383848');return;
 case 'tiki':for(const s of[-1,1]){c3Push();c3T(s*.15,0,0);c3Cyl(5,.04,.05,0,1.5,'#8a5a34','#c89050');const f=.8+.2*Math.sin(time*11+s);if(hour()>=17||hour()<5){c3Cyl(5,.06,0,1.5,1.5+.25*f,'#f08030','#f8e060',1,1);c3Glow(0,1.6,0,.6,'#ffb050',.45)}c3Pop()}return;
 case 'foosball':c3Box(-.7,.7,-.4,.7,.9,.4,'#3c8840','#78c870');for(const sx of[-.6,.6])for(const sz of[-.32,.32])c3Box(sx-.04,0,sz-.04,sx+.04,.7,sz+.04,'#383048');for(let i=0;i<4;i++)c3Box(-.5+i*.33,.88,-.5,-.48+i*.33,.9,.5,'#c8c8d8');return;
 case 'pingpong':c3Box(-1.2,.72,-.7,1.2,.78,.7,'#2858b0','#5890e8');c3Box(-1.2,.78,-.01,1.2,.79,.01,'#ffffff');c3Box(-.02,.78,-.72,.02,.92,.72,'#f4f4f8');for(const sx of[-1,1])for(const sz of[-.55,.55])c3Box(sx-.04,0,sz-.04,sx+.04,.72,sz+.04,'#383048');return;
 case 'sandbox':c3Box(-.8,0,-.8,.8,.25,.8,'#c89050','#e8b070');c3Box(-.72,.2,-.72,.72,.24,.72,'#f0dca0','#f8ecc0');c3Push();c3T(.3,.24,.2);c3Cyl(6,.12,.18,0,.2,'#e03040','#f06070');c3Pop();return;
 case 'dogramp':c3Push();c3RX(0);c3Box(-1,0,-.35,0,.5,.35,'#c89050','#e8b070');c3Box(0,.5,-.35,.4,.55,.35,'#c89050','#e8b070');c3Pop();c3Box(.4,0,-.35,1,.3,.35,'#e88020','#f8c060');return;}dm5(k);};
const decorUse3=decorUse;decorUse=function(o){const d=S.decor[o.di];if(!d||!(HOUSE_NEW.includes(d.k)||LOT2.some(e=>e[0]===d.k)))return decorUse3(o);const D=DECOR[d.k],k=d.k;
 const act={painting:()=>say(null,'A painting of a lake. Erin says it\'s calming. Marcus says it\'s a pool with no business model.'),wallclock:()=>say(null,"It's "+clockStr()+". The clock agrees. The clock always agrees."),neon:()=>say(null,'A neon sign: SEE ONE, SEND ONE. Marcus bought one too. His is bigger. His says FLOW PROS.'),
  photo:()=>say(null,pick(['A photo of the whole crew at the Lantern. Louie is the only one looking at the camera.','A photo of Will and Erin. Louie photobombed. Louie always photobombs.'])),fishbowl:()=>say(null,'One goldfish. Louie named it. You do not know its name. Louie will not say.'),
  deskplant:()=>{SFX.water();say(null,'You water the little plant. It does not look different. It feels different.')},armchair:()=>{P.sit={x:d.x,z:d.z,y:.06,k:'bench'};P.sitY=.06;P.x=d.x;P.z=d.z;P.ang=(d.a||0)},cushions:()=>{P.sit={x:d.x,z:d.z,y:-.18,k:'bench'};P.sitY=-.18;P.x=d.x;P.z=d.z},
  toybasket:()=>{const L=dogs[0];if(L.scene===P.scene){L.say={s:'!!',t:1.6};bumpDog(L,S.talked.toy?0:1);S.talked.toy=1;say(null,pick(["You give Louie the squeaky duck. He squeaks it once, looks at you, and puts it back.","Louie takes the rope toy to his bed. It's his now. It was always his."]))}else say(null,"Louie's toys. He isn't here. The toys wait.")},
  bigrug:()=>say(null,'A big blue rug. Louie has already claimed the middle of it.'),
  umbrella:()=>{P.sit={x:d.x+.9,z:d.z,y:.06,k:'bench'};P.sitY=.06;P.x=d.x+.9;P.z=d.z;P.ang=-1.57},lothammock:()=>{if(hour()>=12&&hour()<20){S.min+=60;say(null,'You nap in the hangout hammock for an hour. Somebody puts a hat on your face.')}else say(null,'A hammock. Best in the afternoon.')},
  cooler:()=>{if(S.talked.cooler){say(null,'Empty. Marcus got here first.');return}S.talked.cooler=1;give('soda');toast('+1 SODA FROM THE COOLER. IT RESTOCKS DAILY. NOBODY KNOWS WHO DOES IT.')},tiki:()=>say(null,hour()>=17?'The tiki torches flicker. The hangout looks like a vacation now.':'Tiki torches. They get lit at sundown.'),
  foosball:()=>{const me=RI(3,10),them=10-me+RI(-2,2);const who=lotCrew().find(id=>id!=='ERIN')||(coop?'ERIN':null);say(who||null,who?(me>them?pick(["You spin. I saw you spin. That's illegal, bro. That's a J spin.","Rematch. RIGHT NOW."]):pick(["Foosball is a business. I'm a businessman.","Too easy. Get better."])):'You play both sides. You win. You also lose.');S.stats.foos=(S.stats.foos||0)+1},
  pingpong:()=>{const n=RI(2,14);say(null,['A rally of '+n+'. '+(n>10?'The whole hangout stops to watch.':n>5?'Respectable.':'Louie chases the ball. The ball is gone.')]);S.stats.ping=(S.stats.ping||0)+1},
  sandbox:()=>{const rb=people('out').find(n=>n.id==='RUBY');if(rb){addHeart('RUBY',1);say('RUBY',pick(["I'M BUILDING A HOUSE. IT'S FOR LOUIE. HE CAN'T COME IN.","THIS IS MY OFFICE.","Sand is my favorite food."]))}else say(null,'The sandbox. Ruby\'s office, when she visits. There is a tiny castle. Somebody made it. It was not Ruby.')},
  dogramp:()=>{const near2=dogs.filter(q=>q.scene==='out'&&Math.hypot(q.x-d.x,q.z-d.z)<12);near2.forEach(q=>{q.x=d.x+R(-1,1);q.z=d.z+R(-.6,.6);q.say={s:'!',t:1.2}});say(null,near2.length>1?'The dogs run the ramp one by one. Diesel walks up it. Very slowly. He gets a round of applause.':'Louie looks at the ramp. Louie walks around the ramp.')}};
 choose(D.n,[{l:D.use,f:act[k]},{l:'MOVE IT',f:()=>lift({t:'decor',i:o.di})},{l:'TURN IT',f:()=>turnIt({t:'decor',i:o.di})},{l:'PICK IT UP',f:()=>{S.decor.splice(o.di,1);S.decorV=(S.decorV||0)+1;give(d.k);toast(D.n+' IS IN YOUR POCKET')}},{l:'LEAVE IT',f:()=>{}}]);};
/* walkable rug, and wall things get a place on the back wall */
const placeOk1=placeOk;placeOk=function(){const pl=P.place;if(pl&&pl.k==='bigrug'){const p=placeSpot();return p.x>1.5&&p.x<9.5&&p.z>1.2&&p.z<5.8}return placeOk1()};

/* ---------- fight night at Marcus's ---------- */
const tvMenu2=tvMenu;tvMenu=function(){tvMenu2();if(P.scene==='in:marcus'&&people('in:marcus').some(n=>n.id==='MARCUS'&&!asleep('MARCUS',hour()))&&menu&&menu.k==='choice')menu.opts.unshift({l:'BET ON THE FIGHT WITH MARCUS',off:S.talked.mfight?'ONE FIGHT A NIGHT. HE NEEDS TO RECOVER.':0,f:fightNight})};
function fightNight(){const CH=koGet()._.CH,a=RI(0,CH.length-1);let b=RI(0,CH.length-2);if(b>=a)b++;const A=CH[a].n,B=CH[b].n,mp=Math.random()<.5?A:B;
 say('MARCUS',["Bro. BRO. Main event. "+A+" versus "+B+".","I got "+mp+". I've ALWAYS had "+mp+". Since birth. Who you got?"]);
 talk.then=()=>choose(A+' VS '+B,[[A,10],[A,25],[B,10],[B,25]].map(([p,amt])=>({l:'₪'+amt+' ON '+p,r:p===mp?'WITH MARCUS':'AGAINST MARCUS',off:S.shek<amt?'NOT ENOUGH SHEKELS':0,f:()=>runFight(A,B,mp,p,amt)})).concat([{l:'JUST WATCH',f:()=>runFight(A,B,mp,null,0)}]));}
function runFight(A,B,mp,pick2,amt){S.talked.mfight=1;S.shek-=amt;S.min+=45;S.stats.mfights=(S.stats.mfights||0)+1;const win=Math.random()<.5?A:B,mWon=win===mp,other=mp===A?B:A;
 const emo=(t,lvl)=>({arms:lvl>1?1.2+Math.sin(t*12)*.4:lvl?.6+Math.sin(t*6)*.3:.1,up:lvl<0?-.22:lvl>1?.18:.06,y:.22,sit:lvl>1?.4:1});
 const st=lvl=>t=>{const tv=.6+.4*Math.sin(t*9)*Math.sin(t*3.3);c3Lamp(.7,1,3.2,'#6890ff',3.6,.9*tv);c3Person(3.25,2.75,-1.5708,Object.assign({},C3MARC,emo(t,lvl)));c3Person(3.25,3.6,-1.5708,Object.assign({},WILL_LOOK,{y:.22,sit:1,up:.1}));
  DOGS.slice(1,4).forEach((d,i)=>c3Dog([2.5,2.5,4.6][i],[1.4,5.4,5.3][i],-1.5,{y:0,col:d.col,col2:d.col2,band:d.band,s:d.s,sit:1,up:lvl>1?.5:.2}))};
 const cam=t=>[1.15,1.3,3.15,3.25,1.2,3.1,44],close=t=>[1.05,1.3,2.5,3.25,1.2,2.8,44],sh=(s,lvl,c)=>({cap:['MARCUS',s],sc:'in:marcus',night:hour()>=19,cam:c||cam,tv:1,stage:st(lvl)});
 const mid=mWon?pick(["NO. NO. Get up. GET UP. ...He's up. HE'S UP, BRO.","He's getting cooked. He's getting— oh he's REVERSING it. He's reversing it!"]):pick(["Why is he just standing there. Why is he STANDING there, bro.","Block. BLOCK. ...That's not blocking. That's standing near the block."]);
 const fin=mWon?pick(["YESSSSS. BRO. BRO! I TOLD YOU. "+mp+"! I have NEVER been wrong in my LIFE.","LET'S GOOOO. That's my fighter. That's my GUY. I'm getting a tattoo. Of "+mp+". Tomorrow."]):pick(["...No. Nah. That's rigged. That's a rigged game. Who made this game. ...Will. Will, did you make this game.","...I need a minute. I need a minute. Don't talk to me. "+other+". Of all people. "+other+"."]);
 let after;if(!pick2)after=mWon?"See? You should've bet. You never bet. J behavior.":"Good thing you didn't bet. You'd be broke. Like me. Emotionally.";
 else if(pick2===mp)after=mWon?"We're RICH, bro. Split it? No. Yours. You earned it. With me. Next to me.":"We both lost. Together. That's brotherhood. That's a J brotherhood.";
 else after=mWon?"HA. You bet AGAINST me. Against MARCUS. Pay up, J. Pay UP.":"...You picked against me. And you WON. J. Get out. ...Sit down. Rematch next week.";
 cut=mkCut([{cap:['',"The fight starts. You can't see the TV from here. You can see Marcus."],sc:'in:marcus',night:hour()>=19,cam,tv:1,stage:st(0)},sh(pick(["OKAY OKAY OKAY. He's moving. He's MOVING.","Here we go. Here we go. Don't look at me. Look at the TV. Don't look at the TV, I can't watch."]),1),
  sh(mid,mWon?2:-1,close),sh("Meter's full. Meter's FULL, bro. Don't waste it. DON'T WASTE IT—",2,close),sh(fin,mWon?2:-1,close),sh(after,mWon?1:-1)],()=>{const won=pick2===win;if(pick2&&won)S.shek+=amt*2;if(!mWon)addHeart('MARCUS',1);if(pick2&&!won&&pick2!==mp)jCall('bet against him and lost');if(pick2&&won&&pick2!==mp)jCall('bet against him and won')});}
ACH.push(['FIGHT NIGHT','Watch a fight with Marcus',()=>(S.stats.mfights||0)>=1,10]);

/* ---------- the lawn: once a week ---------- */
growLawn=function(){choreState();if(S.day%3===0)S.lawn=S.lawn.map(l=>Math.min(3,l+1));if(S.day%2===0)S.edge=S.edge.map(l=>Math.min(2,l+1));S.mowed=0;S.edged=0;};
on('tick',()=>{const m=S.stats.mows||0;if(m!==S._mowSeen){if(S._mowSeen!==undefined)S.lastMowDay=S.day;S._mowSeen=m}});
on('load',()=>{S._mowSeen=S.stats.mows||0;if(S.lastMowDay===undefined)S.lastMowDay=S.day});
RADV.unshift(['mow',()=>(S.stats.mows||0)<1,["Grass grows. Once a week, you mow it. That's the deal with grass.","Mower's out back by your gate. Push it over every patch. Erin notices. Erin always notices."]]);
addWant('RANGER','Mow your lawn once a week',()=>(S.stats.mows||0)>0&&S.day-(S.lastMowDay||0)<7,"THE MOWER'S OUT BACK, BY THE GATE");
const talkTo7=talkTo;talkTo=function(id){if(id==='RANGER'&&(S.met||{}).RANGER&&!asleep(id,hour())&&S.day-(S.lastMowDay||0)>=7&&!S.talked.mowNag){S.talked.mowNag=1;hook('talk',id);say('RANGER',pick(["Lawn's getting long, Will. Once a week. That's the rule. Not my rule. The lawn's rule.","Scout got lost in your grass this morning. Found him. Mow it. Once a week."]));return}talkTo7(id)};
