/* =====================================================================
   THE CREW 3.0
   Mama and Ruby: park day at the meadow, Mama's coffee order (it changes
   every visit; she expects you to remember), Ruby's drawings on the fridge
   with unhinged captions, and the roommate saga: Mama's roommate is
   neurotic, complains, yaps, never leaves the house, and her pitbull is the
   most annoying dog ever. We never see either of them. Mama rants on visits
   and in rant FaceTimes.
   Sav: an open house every 10 days; fake buyers; Marcus pitches them.
   Marcus: J reasons from what you actually did, his evening dog walk,
   plumbing emergencies (water on the floor, the van, a dramatic entrance),
   FLOW PROS merch.
   Erin: couch talks (what-ifs and her day), her playlist, more recipes,
   and Louie stealing food.
   ===================================================================== */
/* ---------- the roommate saga ---------- */
const ROOMMATE=["My roommate. Will. My ROOMMATE. She has not left the house in nine days. Nine. She orders groceries to the door and then complains about the door.",
 "Her pitbull. Her PITBULL, Will. She barks at the fridge. At the FRIDGE. Every time I open it. It's my fridge too.",
 "She labels her almond milk. With a sticky note that says 'please.' PLEASE. Passive. Aggressive.",
 "She yaps. On the phone. All night. To who? She doesn't go anywhere. She doesn't KNOW anyone.",
 "The dog sleeps in the hallway. Across the hallway. Like a speed bump that hates me.",
 "She said the house 'has a vibe' today. The vibe is HER. She is the vibe.",
 "She complained that I complain too much. To me. For forty minutes.",
 "The pitbull ate my left shoe. Just the left. She said he 'has a type.'",
 "She asked me to whisper in my own kitchen. While her dog was barking at a spoon.",
 "I came home and she was on the couch. Same spot. Same blanket. I think she's part of the couch now. I think the couch is part of her."];
const roomRant=()=>{S.room=(S.room||0)+1;return ROOMMATE[(S.room-1)%ROOMMATE.length];};
LINES.MAMA.d.push("Don't get me started on my roommate. ...Okay you got me started.","My roommate's dog looked at me today. Just looked. I need a new apartment.");
const talkTo1=talkTo;talkTo=function(id){if(id==='MAMA'&&!asleep(id,hour())){const h=hour();
  if(!S.talked.mamaOrder&&visitDay(S.day)){S.talked.mamaOrder=1;hook('talk',id);say('MAMA',["Coffee. I need coffee. I'll have a "+mamaOrder().toLowerCase()+". Remember that.","...And don't let me talk about my roommate. I'm going to talk about my roommate."]);if(!S.talked[id]){S.talked[id]=1;addHeart(id,1)}return}
  if(Math.random()<.45){hook('talk',id);say('MAMA',roomRant());return}}talkTo1(id)};
/* rant FaceTimes */
on('tick',()=>{const h=hour();if(visitDay(S.day)||ring||ft||cut||modalOn()||h<19||h>=22.5||S.talked.mamaRing||S.day%3!==0)return;if(Math.random()<.002){S.talked.mamaRing=1;ring={t:12,beep:0,from:'MAMA'}}});
const answerCall1=answerCall;answerCall=function(fr){if(fr!=='MAMA')return answerCall1();
 ft={lines:[['MAMA',"Will. WILL. Are you sitting down. Sit down."],['MAMA',roomRant()],['',pick(["Somewhere behind her, a dog is barking at something. Possibly nothing.","You hear a door slam off-screen. Mama stares at it for a long time."])],['MAMA',roomRant()],
  ['MAMA',"...Anyway. How are you. How's Erin. Is Louie okay. Louie would never bark at a spoon."],['WILL',pick(["Louie would never.","He'd judge the spoon. He wouldn't bark at it."])],['MAMA',"Thank you. THANK you. Okay. I feel better. Love you. Bye. Don't tell Ruby I said spoon."]],i:0,t:0,tt:0,mama:1,fr:0};if(!S.talked.mamaFT){S.talked.mamaFT=1;addHeart('MAMA',1)}SFX.ok();};
const dodgeCall1=dodgeCall;dodgeCall=function(fr){if(fr!=='MAMA')return dodgeCall1();chatPost('MAMA','you are dodging me');chatPost('MAMA','i can see you. not literally. but i know');later(()=>chatPost('MAMA','the dog barked at the toaster today. call me back'),900)};
function ftMama(f){render3D({sc:'set',night:1,lamps:()=>c3Lamp(0,2.6,-1,'#ffe8c0',6,1.3),cam:[.3,1.55,2.4,0,1.3,-1.4,46],stage:t=>{c3Box(-4,-.1,-4,4,0,3,'#a89078','#c8b098');c3Box(-4,0,-3,4,3,-2.8,'#d8c0a0','#f0dcc0');
 c3Box(1.6,0,-2.82,2.6,2.1,-2.75,'#6a4428','#a87048');c3Box(2.4,.95,-2.76,2.5,1.05,-2.7,'#d8c050');c3Box(1.75,1.5,-2.74,2.45,1.75,-2.7,'#f8f0a0','#ffffff');/* her door, with a sticky note */
 c3Box(-2.8,0,-2.7,-1.4,.9,-2.1,'#d8d8e0','#f4f4f8');c3Box(-2.8,.9,-2.7,-1.4,.95,-2.1,'#888898');c3Push();c3T(-1.9,.95,-2.4);c3Cyl(6,.08,.07,0,.18,'#ffffff','#ffffff');c3Pop();
 c3Person(0,-1.3,0,Object.assign({},LOOK.MAMA,{arm:Math.abs(Math.sin(time*5))*1.1,up:.2}));if(Math.sin(time*2.3)>.6)c3Box(1.5,.1,-2.7,2.7,.12,-2.6,'#ffffff','#ffffff',.6)}});
 /* the bark, as text, under the door */if(Math.sin(time*2.3)>.6){}}
on('overlay',()=>{});
/* Mama's coffee order */
const ORDERS=['OAT LATTE, EXTRA HOT','BLACK. NOTHING. BLACK.','ICED COFFEE, IN WINTER','HALF CAF, HALF NOT','CAPPUCCINO, NO FOAM','COFFEE WITH TOO MUCH SUGAR','AMERICANO IN THE BIG MUG'];
const mamaOrder=()=>ORDERS[(S.day*7+3)%ORDERS.length];
ITEMS.coffee={n:'COFFEE',c:'#6a4428',gift:2,love:['MAMA','RANGER','SAV'],desc:'A coffee. Hopefully the right one.'};PRICE.coffee=2;
on('give',(id,item)=>{if(id!=='MAMA'||item!=='coffee')return false;take('coffee');const right=S.coffeeKind===mamaOrder();S.stats.coffees=(S.stats.coffees||0)+1;
 if(right){addHeart('MAMA',2);say('MAMA',pick(["...Okay. Okay. That's right. Nobody gets it right. You got it right. I'm going to cry a little.","Oh. Oh, that's perfect. You listened. My roommate has never listened. Not once."]));emote('MAMA','heart',2.4)}
 else say('MAMA',pick(["This is a "+(S.coffeeKind||'coffee').toLowerCase()+". I asked for a "+mamaOrder().toLowerCase()+". I'll drink it. I'll drink it with disappointment.","Two out of ten. It's hot. That's the two.","...Did my roommate teach you to make this."]));return true});
/* ---------- Ruby's drawings ---------- */
const DRAWINGS=[["LOUIE","This is Louie. He is a horse now."],["WILL","This is you, Will. You don't have arms because you don't need them."],["MAMA'S ROOMMATE'S DOG","This is Mama's roommate's dog. He is in jail."],["THE BIG RED GUY","Big red guy. He is my husband."],
 ["MARCUS","This is Marcus. He is a toilet. He said that's okay."],["ERIN","This is Erin. She is a flower. She is the best flower."],["MAMA","This is Mama. She is asleep. That's a joke. She's never asleep."],["THE SUN","This is the sun. It's angry because Louie won't play with it."],["A CAR","This is my car. You found it. Now you have to keep it forever. NO. Give it back."],["ME","This is me. I am the boss of this house."]];
function newDrawing(){const L=S.drawings||(S.drawings=[]);const d=DRAWINGS[L.length%DRAWINGS.length];L.push(L.length%DRAWINGS.length);S.decorV=(S.decorV||0)+1;toast('RUBY GAVE YOU A DRAWING: '+d[0]+'. IT IS ON THE FRIDGE.');}
on('tick',()=>{if(visitDay(S.day)&&hour()>=16.8&&!S.talked.drawing&&people('in:home').concat(people('out')).some(n=>n.id==='RUBY')&&(P.scene==='in:home'||Math.hypot(P.x-2,P.z+8)<14||Math.hypot(P.x-31,P.z+11)<12)){S.talked.drawing=1;newDrawing();const rb=npc.RUBY;if(rb)rb.say={s:'FOR YOU. FRIDGE.',t:2.2}}});
on('room',(h,coll,night)=>{if(!h.home||!S||!S.drawings)return;S.drawings.slice(-6).forEach((di,i)=>{const c=['#f8f0e0','#fff8d0','#e8f4ff','#f8e8f0'][i%4],x=.68+(i%2)*.34,y=.6+((i/2)|0)*.38;c3Box(x-.15,y,.85,x+.15,y+.32,.87,c,c);c3Box(x-.08,y+.08,.865,x+.08,y+.2,.875,['#e89040','#e23b5e','#58c048','#3878d0'][di%4]);c3Box(x-.03,y+.28,.865,x+.03,y+.32,.88,'#e03040')})});
on('use',o=>{if(o.k!=='fridge'||!o.h||!o.h.home||!(S.drawings&&S.drawings.length)||o.noArt)return false;choose('THE FRIDGE',[{l:'OPEN THE FRIDGE',f:()=>interact2({o:Object.assign({},o,{noArt:1})})},{l:"RUBY'S DRAWINGS ("+S.drawings.length+')',f:()=>say('RUBY',S.drawings.slice(-5).map(i=>'"'+DRAWINGS[i][1]+'"'))}]);return true});
/* ---------- park day ---------- */
const parkDay=d=>visitDay(d)&&visitKind(d)==='plaza'&&d%16===6;
const PICNIC=[32.4,-12.8];
const SR1=SCHED.RUBY,SM2=SCHED.MAMA,SE1=SCHED.ERIN;
SCHED.MAMA=(h,d)=>parkDay(d)&&h>=13&&h<17?['out',PICNIC[0]-.6,PICNIC[1]+.2]:SM2(h,d);
SCHED.RUBY=(h,d)=>parkDay(d)&&h>=13&&h<17?['out',PICNIC[0]+1.8,PICNIC[1]+1.2]:SR1(h,d);
SCHED.ERIN=(h,d)=>parkDay(d)&&h>=13&&h<17?['out',PICNIC[0]+.7,PICNIC[1]-.3]:SE1(h,d);
on('tick',()=>{if(!parkDay(S.day))return;const h=hour();if(h>=11&&!S.talked.parkChat){S.talked.parkChat=1;chatPost('MAMA','PARK DAY. meadow at 1. bring snacks');chatPost('MAMA','ruby is going to chase every sprout. let her')}
 if(h>=13.4&&h<17&&!S.talked.parkCut&&!cut&&!modalOn()&&P.scene==='out'&&Math.hypot(P.x-PICNIC[0],P.z-PICNIC[1])<9){S.talked.parkCut=1;parkCut()}});
function picnicMesh(t){c3Box(PICNIC[0]-1.1,0,PICNIC[1]-.8,PICNIC[0]+1.1,.02,PICNIC[1]+.8,'#e03040','#f06070');for(let i=0;i<4;i++)c3Box(PICNIC[0]-1.1+i*.55,.021,PICNIC[1]-.8,PICNIC[0]-.85+i*.55,.025,PICNIC[1]+.8,'#ffffff','#ffffff');
 c3Push();c3T(PICNIC[0]+.5,0,PICNIC[1]-.3);c3Box(-.25,0,-.18,.25,.3,.18,'#a87848','#c89868');c3Pop();}
on('drawOut',near=>{if(parkDay(S.day)&&hour()>=13&&hour()<17&&near(PICNIC[0],PICNIC[1]))picnicMesh(time)});
function parkCut(){const st=t=>{picnicMesh(t);c3Person(PICNIC[0]-.6,PICNIC[1]+.2,.4,Object.assign({},LOOK.MAMA,{sit:1,y:.02,arm:.8}));c3Person(PICNIC[0]+.7,PICNIC[1]-.3,-.6,Object.assign({},C3ERIN,{sit:1,y:.02}));
 const rx=PICNIC[0]+1.6+Math.sin(t*1.4)*2.2,rz=PICNIC[1]+1.6+Math.cos(t*1.1)*1.2;c3Person(rx,rz,Math.atan2(Math.cos(t*1.4),-Math.sin(t*1.1)),Object.assign({},LOOK.RUBY,{walk:t*1.6,arm:1.2}));
 for(let k=0;k<4;k++){const a=t*1.4+k*1.6;c3Sprout(rx+Math.cos(a)*1.2+.8,rz+Math.sin(a)*.9,k+1,{ang:a,hop:Math.abs(Math.sin(t*9+k))*.2})}c3Person(PICNIC[0]-.2,PICNIC[1]+1.4,3,Object.assign({},WILL_LOOK,{sit:1,y:.02}));c3Dog(PICNIC[0]+.4,PICNIC[1]+1.6,3.4,{sit:1,up:-.2,eyes:'side',band:DOGS[0].band})};
 const cam=t=>[PICNIC[0]-3.6+t*.2,1.8,PICNIC[1]+4.4,PICNIC[0]+.4,.6,PICNIC[1]+.4,48],sh=(w,s)=>({cap:[w,s],env:'day',cam,stage:st});
 cut=mkCut([sh('',"Park day at the meadow. A blanket, a cooler, and Ruby, who has seen the sprouts."),sh('RUBY',"SPROUTS! COME BACK! I LOVE YOU! COME BACK!"),sh('MAMA',"Let her run. Let her run it out. Please, God, let her run it out."),
  sh('MAMA',roomRant()),sh('ERIN',"...Mama, you could move in with us. Kidding. Mostly. Louie says no."),sh('',"Louie stays on the blanket the whole time. He does not chase sprouts. He is not a child.")],()=>{addHeart('MAMA',1);addHeart('RUBY',1);S.stats.parks=(S.stats.parks||0)+1;S.min+=60});}

/* ---------- Sav's open house ---------- */
const openHouseDay=d=>d>=5&&d%10===7;
const BUYERS=[{cap:'#5a3a28',capL:'#7a5a40',coat:'#c8a040',coatL:'#e8c868',legs:'#384868',skin:'#e8c098',kind:'will'},{cap:'#202028',capL:'#383848',coat:'#68a0b8',coatL:'#98c8d8',legs:'#e8e0d0',skin:'#c08860',kind:'erin'}];
const SM3=SCHED.MARCUS,SS1=SCHED.SAV;SCHED.MARCUS=(h,d)=>openHouseDay(d)&&h>=13.5&&h<15.5?['out',-31.6,-2.8]:SM3(h,d);SCHED.SAV=(h,d)=>openHouseDay(d)&&h>=13&&h<16?['out',-33,-3.6]:SS1(h,d);
on('tick',()=>{if(!openHouseDay(S.day))return;const h=hour();if(h>=10&&!S.talked.ohChat){S.talked.ohChat=1;chatPost('SAV','open house today 1 to 4. 3 bed 2 bath. no portals');later(()=>chatPost('MARCUS','im coming. i have pitches'),900);later(()=>chatPost('SAV','marcus no'),1800)}
 if(h>=13.6&&h<16&&!S.talked.ohCut&&!cut&&!modalOn()&&P.scene==='out'&&Math.hypot(P.x+33,P.z+4)<11){S.talked.ohCut=1;openHouseCut()}});
on('drawOut',near=>{if(!openHouseDay(S.day)||hour()<13||hour()>=16||!near(-33,-4))return;BUYERS.forEach((b,i)=>{const a=time*.3+i*3;c3Person(-34+Math.cos(a)*1.6,-3.8+Math.sin(a)*.6,a+1.57,Object.assign({},b,{walk:time}))});
 c3Push();c3T(-30.2,0,-2.2);c3Box(-.05,0,-.05,.05,1.2,.05,'#f4f4f8');c3Box(-.5,.9,-.03,.5,1.25,.03,'#22344e','#3a5478');c3Box(-.4,1.0,.03,.4,1.15,.05,'#f8e060');c3Pop();});
function openHouseCut(){const st=t=>{BUYERS.forEach((b,i)=>c3Person(-34.6+i*1.2,-3.2,0,Object.assign({},b,{up:.1})));c3Person(-33,-2.2,Math.PI,Object.assign({},LOOK.SAV,{arm:.5}));c3Person(-31.6,-2.6,-2.2,Object.assign({},C3MARC,{arm:.6+Math.abs(Math.sin(t*6))*.7}))};
 const cam=t=>[-31.2,1.8,1.6,-33.4,1.1,-3,46],sh=(w,s)=>({cap:[w,s],env:'day',cam,stage:st});
 cut=mkCut([sh('',"OPEN HOUSE at Sav's. Two buyers. Real ones. They're looking at the crown molding like it owes them money."),sh('SAV',"Three bed, two bath, nice yard. No portals. You good? For real?"),
  sh('MARCUS',"Excuse me. Folks. Before you buy. Have you considered: a lazy river. Around the WHOLE street."),sh('',"The buyers look at each other. The buyers look at Marcus. The buyers look at the exit."),
  sh('SAV',"Marcus. Bro. Hydrate. Somewhere else."),sh('',pick(["The buyers leave. They say they'll 'think about it.' Sav says that means no. Marcus says that means yes.","One buyer takes a FLOW PROS flyer. Marcus calls it a win. Sav calls it a lawsuit."]))],()=>{addHeart('SAV',1);S.stats.openHouses=(S.stats.openHouses||0)+1;S.min+=40});}

/* ---------- Marcus: J reasons from what you actually did ---------- */
const J_BASE=J_REASONS.slice();
on('tick',()=>{if(((time*2)|0)%10)return;const C=[];const add=(s,n)=>{for(let i=0;i<(n||3);i++)C.push(s)};
 if(S.talked.pateMiss)add("forgot Louie's breakfast");if(!S.talked.walked&&hour()>16)add("didn't walk Louie yet");if(typeof shaggy==='function'&&shaggy())add('let your lawn get shaggy');if(S.stats.dodged&&S.talked.dodgedT)add('dodged my FaceTime');
 if(S.cap)add('wore that hat',2);if(chill>0)add('took a baby dab',2);if(S.talked.madeGame)add('made a game without me');if(rainNow())add('stayed inside because of a little rain');if((S.hearts.ERIN||0)>=9)add('are too nice to Erin. it makes me look bad',2);
 if(S.talked.race)add('bet on a sprout');if((S.decor||[]).length>3)add('decorated without my input');if(S.talked.date)add('went on a date and didnt invite me');
 J_REASONS.length=0;J_REASONS.push(...J_BASE,...C);});
const dodgeCall2=dodgeCall;dodgeCall=function(fr){if(fr!=='MAMA')S.talked.dodgedT=1;dodgeCall2(fr)};
/* FLOW PROS merch */
SHOPS.find(s=>s.id==='thrift').items.push({n:'FLOW PROS CAP',p:15,cap:['#284878','#e88020']},{n:'FLOW PROS TEE',p:18,coat:['#e88020','#f8c060']});
const buy2=buy;buy=function(it){buy2(it);if(it.n&&it.n.startsWith('FLOW PROS'))later(()=>{chatPost('MARCUS','BRO. MERCH. you are on the team now');chatPost('MARCUS','i get 0% of that. the thrift store got it. i dont know how')},800)};
/* the evening dog walk */
const walkDay=d=>!bakeDay(d)&&!gameNightDay(d)&&!openHouseDay(d);
const WALKPTS=[[18.4,'out',13,-2.3],[18.75,'out',-4,-2.3],[19.1,'out',14.6,-2.5],[19.4,null]];
const SM4=SCHED.MARCUS;SCHED.MARCUS=(h,d)=>{if(walkDay(d)&&h>=18.4&&h<19.4){for(let i=WALKPTS.length-2;i>=0;i--)if(h>=WALKPTS[i][0])return['out',WALKPTS[i][2],WALKPTS[i][3]]}return SM4(h,d)};
const dogWalkNow=()=>walkDay(S.day)&&hour()>=18.4&&hour()<19.5&&npc.MARCUS&&npc.MARCUS.sc==='out';
on('tick',dt=>{if(!dogWalkNow()){for(const d of dogs)if(d.mwalk){d.mwalk=0;d.x=R(12,23);d.z=R(-19,-11)}return}const M=npc.MARCUS;if(!S.talked.dogWalkChat){S.talked.dogWalkChat=1;chatPost('MARCUS','dog walk. now. all six. come thru')}
 DOGS.slice(1).forEach((dd,i)=>{const d=dogs.find(q=>q.id===dd.id);if(!d||d.lost||d.leash)return;d.mwalk=1;d.scene='out';const lag=dd.id==='diesel'?4.2:.9+i*.45,side=(i%2?.7:-.7),a=M.ang;
  const tx=M.x-Math.sin(a)*lag+Math.cos(a)*side,tz=M.z-Math.cos(a)*lag-Math.sin(a)*side,dx=tx-d.x,dz=tz-d.z,l=Math.hypot(dx,dz);if(l>12){d.x=tx;d.z=tz}else if(l>.2){const s=Math.min(l,(dd.id==='diesel'?1.6:3.4)*dt);d.x+=dx/l*s;d.z+=dz/l*s;d.ang=Math.atan2(dx,dz);d.mv=1;d.walk+=dt}else d.mv=0});
 if(P.scene==='out'&&Math.hypot(P.x-M.x,P.z-M.z)<4&&!M.say&&Math.random()<dt*.15)M.say={s:pick(['DIESEL. Bro. Keep up.','Dog walking is a business, bro.','PRINCE. Heel. ...He never heels.','Walk faster, J.','Cheech, we do not lie down on walks.']),t:2.4};});
/* plumbing emergencies */
on('day',()=>{S.pipe=S.day%7===5?{at:R(10,18),done:0}:null});
on('tick',dt=>{const pp=S.pipe;if(!pp||pp.done)return;const h=hour();
 if(!pp.burst&&h>=pp.at&&P.scene==='in:home'&&!cut&&!modalOn()){pp.burst=time;pp.r=.3;toast('A PIPE BURST! WATER IS EVERYWHERE!');SFX.water();dogs[0].say={s:'!!!',t:2.5};later(()=>{ring={t:14,beep:0,from:'MARCUS',urgent:1};S.callAt=S.min+999},1500)}
 if(pp.burst){pp.r=Math.min(3,pp.r+dt*.08);if(!ring&&!ft&&!cut&&!modalOn()&&time-pp.burst>16&&!pp.called){pp.called=1;emergencyCut()}}});
const answerCall2=answerCall;answerCall=function(fr){const pp=S.pipe;if(pp&&pp.burst&&!pp.done&&fr!=='MAMA'){pp.called=1;emergencyCut();return}answerCall2(fr)};
on('drawActors',sc=>{const pp=S.pipe;if(sc==='in:home'&&pp&&pp.burst&&!pp.done){c3Disc(2.6,.02,1.4,pp.r,[80,150,230],.55,2,pp.r*.7);c3Disc(2.6,.025,1.4,pp.r*.6,[140,200,250],.45,2,pp.r*.45);
 for(let i=0;i<4;i++){const q=((time*2+i/4)%1);c3Box(2.62,1.4-q*1.3,.12,2.66,1.44-q*1.3,.16,'#60b8f8','#a8d8ff',.6)}}});
function emergencyCut(){const pp=S.pipe,x0=VAN[0],x1=HB.home.x+3.2,van=t=>c3Van(1,0,time,{pos:[lerp(x0,x1,smooth(0,4,t)),VAN[1]+1.4,0]});
 cut=mkCut([{cap:['',"EMERGENCY. The van peels out of Derek's lot at the van's top speed, which is eleven."],env:hour()<18?'day':'gold',noVan:1,cam:t=>{const x=lerp(x0,x1,smooth(0,4,t));return[x+1,2,4.6,x,1,-3,46]},stage:van},
  {cap:['MARCUS',"*siren noises* WEEEOOO. WEEEOOO. Flow Pros. Stand back. Stand BACK."],env:hour()<18?'day':'gold',noVan:1,cam:t=>[x1+2,1.2,1.2,x1,1.3,-2,40],stage:t=>{c3Van(1,0,time,{pos:[x1,VAN[1]+1.4,0]});c3Person(x1+.8,-2.8+t*.12,0,Object.assign({},C3MARC,{walk:t*.4,arm:.3}))}},
  {cap:['',"Marcus walks into your house in slow motion. Derek stays in the van. Derek is the getaway driver."],sc:'in:home',cam:t=>[4.6,1.8,4.4,2.6,.6,1.2,46],stage:t=>{c3Disc(2.6,.02,1.4,2.4,[80,150,230],.55,2,1.6);c3Person(3.2,2.6,Math.PI,Object.assign({},C3MARC,{arm:.9+Math.sin(t*9)*.3}));c3Person(5,3.4,-2.4,Object.assign({},WILL_LOOK,{up:.1}));c3Dog(5.8,4,-2.4,{sit:1,up:.4,eyes:'side',band:DOGS[0].band})}},
  {cap:['MARCUS',pick(["Who did this to you. Who DID this to you, bro. ...It was the pipe. The pipe did it.","This is a crime scene. I've seen worse. I've never seen worse."])],sc:'in:home',cam:t=>[4.6,1.7,4,2.7,.9,1.2,44],stage:t=>{c3Disc(2.6,.02,1.4,1.2,[80,150,230],.55,2,.8);c3Person(2.8,1.3,Math.PI,Object.assign({},C3MARC,{sit:1,y:0,arms:.9+Math.sin(t*14)*.1}))}},
  {cap:['MARCUS',"Fixed. Flow Pros. See one, send one. Now. About my fee."],sc:'in:home',cam:t=>[4.6,1.8,4.4,2.6,.6,1.2,46],stage:t=>{c3Person(3.2,2.6,Math.PI,Object.assign({},C3MARC,{arm:.6}));c3Person(5,3.4,-2.4,Object.assign({},WILL_LOOK,{up:.1}))}}],
  ()=>{pp.done=1;S.stats.pipes=(S.stats.pipes||0)+1;choose("MARCUS'S FEE",[{l:'PAY HIM',r:'₪25',off:S.shek<25?'NOT ENOUGH SHEKELS':0,f:()=>{S.shek-=25;addHeart('MARCUS',1);say('MARCUS',"Pleasure doing business. Tell your friends. You don't have friends. Tell Erin.")}},
   {l:'"DO IT FOR FREE?"',f:()=>{say('MARCUS',"Free. FREE. ...Fine. For you. Because you're a J. A broke J.");jCall('asked for free plumbing')}}])});}

/* ---------- Erin: couch talks ---------- */
const WHATIFS=[["If Louie could talk, what would he say first?",[["\"Where's my pate.\"",2],["\"I love you guys.\"",0],["\"You're doing it wrong.\"",1]]],["If we won a million shekels, what's the first thing we buy?",[["A bigger couch.",1],["Marcus's lazy river. As a joke.",2],["Nothing. We keep it in a sock.",0]]],
 ["If the sprouts could pick one of us to live with, who'd they pick?",[["You. Obviously.",2],["Ranger.",1],["Marcus, so they could unionize.",1]]],["If you could only eat one thing forever?",[["Your good pasta.",2],["Gas station nachos.",0],["Whatever Louie is eating.",1]]],
 ["If Thornback had a job, what would it be?",[["Night security.",2],["Plumber. Marcus's partner.",1],["Professional nap guy.",1]]]];
const ERINDAY=[["My boss called me 'kiddo' in a meeting. In front of everyone.",['ugh']],["I finished the whole project early. Like, way early. Nobody noticed.",['wow']],["I forgot to eat lunch. I had a granola bar at four.",['eat']],["A dog at the park picked me. Out of everybody. He came straight to me.",['wow']],["My mom called. Twice. About the same thing. It's fine.",['ugh']],["I tried a new recipe at lunch. It was bad. I ate all of it.",['eat','wow']]];
function couchTalk(){S.talked.couchTalk=1;choose('ON THE COUCH WITH ERIN',[{l:'"WHAT IF..."',f:whatIf},{l:'"HOW WAS YOUR DAY?"',f:herDay},{l:'JUST SIT',f:()=>say('ERIN',pick(["This is nice.","...Louie's snoring. Don't move."]))}]);}
function whatIf(){const [q,ans]=pick(WHATIFS);say('ERIN',q);talk.then=()=>choose('YOU SAY:',ans.map(([a,v])=>({l:a.toUpperCase().slice(0,26),f:()=>{if(v>=2){addHeart('ERIN',1);say('ERIN',pick(["HA. Yes. That's exactly it.","Okay that's the right answer. You win.","I'm laughing so hard Louie left the room."]));emote('ERIN','heart',2)}else if(v===1)say('ERIN',pick(["Hm. Okay. I'd accept that.","That's fair. Weird, but fair."]));else say('ERIN',pick(["Babe.","...Wrong. But I love you."]))}})));}
function herDay(){const [s,good]=pick(ERINDAY);say('ERIN',s);talk.then=()=>choose('YOU SAY:',[['ugh',"THAT SUCKS, BABE"],['wow',"THAT'S AMAZING"],['eat',"DID YOU EAT?"]].map(([k,l])=>({l,f:()=>{if(good.includes(k)){addHeart('ERIN',1);say('ERIN',pick(["Right?! Thank you. Okay. I feel better.","See, this is why I tell you things.","Exactly. EXACTLY."]));emote('ERIN','heart',2)}else say('ERIN',pick(["...Okay. Not quite the vibe, but okay.","Ha. Sure. That too."]))}})));}
on('tick',dt=>{if(S.talked.couchTalk||!P.sit||P.sit.k!=='couch'||P.scene!=='in:home'||hour()<19||coop)return;const e=npc.ERIN;if(!e||e.sc!=='in:home'||!onCouch(e))return;P.couchT=(P.couchT||0)+dt;if(P.couchT>1.2&&!modalOn()){P.couchT=0;couchTalk()}});
/* Erin's playlist */
TRACKS.push({n:"ERIN'S PLAYLIST",ch:[[53,57,60,65],[50,53,57,62],[46,50,53,58],[48,52,55,60]],bpm:96,lead:'triangle',rec:1,ok:()=>!!S.erinList,why:'ERIN PUTS IT ON SOME MORNINGS'});
on('day',()=>{if(Math.random()<.35){S.erinList=S.day;later(()=>{toast("ERIN PUT ON HER PLAYLIST.");if(dogs[0])dogs[0].say={s:'♪',t:2}},2500)}});
const curTrack1=curTrack;curTrack=function(){if(state==='play'&&S&&S.erinList===S.day&&P&&P.scene==='in:home'&&erinHome()&&!cut&&!musicOverride&&(S.track||0)===0)return TR("ERIN'S PLAYLIST");return curTrack1()};
/* cooking 2.0: more recipes, and Louie steals food */
Object.assign(ITEMS,{tacos:{n:'TACOS',c:'#e8b040',gift:3,love:['MARCUS','DEREK','SAV'],desc:'Taco night. Three each. Marcus will claim four.'},burrito:{n:'BREAKFAST BURRITO',c:'#e8d090',gift:3,love:['RANGER','MAMA'],desc:'Eggs, tomato, too much cheese. Morning food.'},cookies:{n:'COOKIES',c:'#c88850',gift:3,love:['RUBY','ERIN','THORNBACK'],desc:'Berry cookies. Still warm. Hide them from Louie.'}});
Object.assign(PRICE,{tacos:6,burrito:5,cookies:5});
const cookExtra0=cookExtra;cookExtra=function(){return cookExtra0().concat([
 {l:'TACOS',r:'SNACK + PEPPER',off:!(S.inv.snack&&S.inv.pepper)?'NEED A SNACK AND A PEPPER':0,f:()=>cook('tacos',{snack:1,pepper:1},3,"Taco night. Erin does the salsa. Will does the shells. Louie does the floor.")},
 {l:'BREAKFAST BURRITO',r:'TOMATO, MORNING',off:hour()>=12?'MORNINGS ONLY':!S.inv.tomato?'NEED A TOMATO':0,f:()=>cook('burrito',{tomato:1},2,"Breakfast burritos. Wrapped tight. Erin's are perfect. Will's are a burrito-adjacent pile.")},
 {l:'COOKIES',r:'2 BERRIES',off:(S.inv.berry||0)<2?'NEED 2 BERRIES':0,f:()=>cook('cookies',{berry:2},4,"Berry cookies. The kitchen smells like a bakery. Louie is VERY interested.")},
 {l:"MAMA'S COFFEE",r:'WHAT DID SHE ORDER?',f:()=>choose('MAKE WHICH COFFEE?',[mamaOrder(),...ORDERS.filter(o=>o!==mamaOrder()).sort(()=>Math.random()-.5).slice(0,2)].sort(()=>Math.random()-.5).map(o=>({l:o,f:()=>{give('coffee');S.coffeeKind=o;S.min+=10;SFX.ok();toast('MADE: '+o+'. GIVE IT TO MAMA.')}})))}]);};
const cook0=cook;cook=function(item,cost,n,line){cook0(item,cost,n,line);if(item!=='treat'&&Math.random()<.3){const done=cut&&cut.done;cut.done=()=>{if(done)done();later(()=>{const L=dogs[0];if(L.scene===P.scene&&S.inv[item]){take(item);L.say={s:'nom.',t:2};S.stats.stolen=(S.stats.stolen||0)+1;(S.grudgeFood||(S.grudgeFood=[])).unshift(ITEMS[item].n);toast('LOUIE STOLE ONE '+ITEMS[item].n+'. HE SHOWS NO REMORSE.')}},2500)}}};
ACH.push(['RIGHT ORDER',"Make Mama's coffee right",()=>(S.hearts.MAMA||0)>=8&&(S.stats.coffees||0)>=1,15],['FRIDGE GALLERY',"Get 5 drawings from Ruby",()=>(S.drawings||[]).length>=5,15],['FLOW PROS EMERGENCY','Survive a pipe burst',()=>(S.stats.pipes||0)>=1,10],['OPEN HOUSE','Go to Sav\'s open house',()=>(S.stats.openHouses||0)>=1,10],['THIEF','Get your food stolen by Louie',()=>(S.stats.stolen||0)>=1,5]);
