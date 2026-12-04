/* =====================================================================
   THE SEEP, COMING. Small wrong things spread over the 100 days, so Day
   101 doesn't come out of nowhere. Each one happens once. (The last
   five, days 95 to 99, are in finale.js.)
   - day 20: a purple sprout in Erin's garden that hums. Gone the next day.
   - day 33: Louie growls at an empty patch of sidewalk. Where the clock will be.
   - day 45: a man in a black hat at the east end of the street, at dusk.
   - day 58: a classified in Bibi's paper: LOST: ONE (1) HOUR. REWARD. -D.
   - day 66: every clock in the house says 7:01.
   - day 72: Thornback awake at midnight, watching the sidewalk.
   - day 80: Ranger finds a purple puddle on the trail. It leaves.
   - day 88: the man in the hat on the Lantern bench. A note: NOT YET. -D.
   - day 93: Louie won't go near the front flower bed.
   ===================================================================== */
const oI=()=>S.omen||(S.omen={});
const SLOPSPROUT=[-2.7,-12.9],HATEND=[39,-.6],BENCH=[LANTERN[0]-2.4,LANTERN[1]+1.2];
const om=(d,k)=>S&&S.day===d&&!oI()[k];
/* chat-only ones */
on('day',()=>{if(!S)return;const O=oI();
 if(S.day===46&&O.hat1)later(()=>chatPost('RANGER',"Anybody else see a guy in a big black hat at the east end last night? Didn't look like a neighbor. Didn't look like a tourist."),5000);
 if(S.day===58&&!O.paper){O.paper=1;later(()=>{chatPost('BIBI',"Who put this in my paper. Classifieds: 'LOST: ONE (1) HOUR. REWARD. -D.' We don't HAVE a D.");chatPost('MARCUS',"bro i lose hours all the time. nobody pays ME");S.unread=(S.unread||0)+2},4200)}
 if(S.day===66&&!O.clocks){O.clocks=1;later(()=>{toast('EVERY CLOCK IN THE HOUSE SAYS 7:01. IT IS EIGHT.');later(()=>chatPost(PARTNER(),"did the microwave say 7:01 to you too. and the oven. and my phone for one second"),3000)},2200)}
 if(S.day===80&&!O.puddle){O.puddle=1;later(()=>{chatPost('RANGER',"Found a puddle on the trail. Purple. No rain last night. River growled at it. It left. I mean it slid off. On its own.");S.unread=(S.unread||0)+1},5000)}
 if(S.day===93&&!O.bed){O.bed=1;later(()=>toast("LOUIE WON'T GO NEAR THE FRONT FLOWER BED TODAY. HE WALKS ALL THE WAY AROUND IT."),2600)}});
/* the purple sprout, day 20 */
on('drawOut',near=>{if(!S)return;const t=time;
 if(S.day===20&&!oI().sproutGone&&near(SLOPSPROUT[0],SLOPSPROUT[1])){const [x,z]=SLOPSPROUT,b=Math.sin(t*4)*.04;c3Box(x-.03,0,z-.03,x+.03,.35,z+.03,'#4a2a6a');c3Push();c3T(x,.45+b,z);c3Ball(.24,.21,.24,'#7a2ab8','#c890ff',7,4);c3Box(-.09,.05,.2,-.03,.11,.24,'#f8f8a0');c3Box(.03,.05,.2,.09,.11,.24,'#f8f8a0');c3Pop();c3Glow(x,.55,z,.45,'#a060f0',.6+Math.sin(t*6)*.25)}
 if(hatOn()&&near(HATEND[0],HATEND[1],60))davidAt(HATEND[0],HATEND[1],-1.5708,{});
 if(benchOn()&&near(BENCH[0],BENCH[1]))davidAt(BENCH[0],BENCH[1],0,{sit:1,y:0});
 if(S.day===88&&oI().bench&&!oI().note&&near(BENCH[0],BENCH[1]))c3Box(BENCH[0]-.12,.5,BENCH[1]-.1,BENCH[0]+.12,.52,BENCH[1]+.1,'#f0e8d0')});
on('objsOut',out=>{if(!S)return;if(S.day===20&&!oI().sproutGone)out.push({k:'slopsprout',x:SLOPSPROUT[0],z:SLOPSPROUT[1]+.6,r:.8,label:'A PURPLE SPROUT'});
 if(S.day===88&&oI().bench&&!oI().note)out.push({k:'dnote',x:BENCH[0],z:BENCH[1]+.6,r:.8,label:'A NOTE ON THE BENCH'})});
on('use',o=>{if(o.k==='slopsprout'){const O=oI();if(O.sprout){say(null,"It's humming. A little lower than before. Like it's listening back.");return true}O.sprout=1;
  say(heroErin()?'ERIN':'WILL',heroErin()?["I didn't plant this. I know every single thing I planted. I didn't plant this.","It's humming. Why is it humming. Plants don't hum.","...I'm going to leave it alone. Louie's leaving it alone. Louie's smart."]:["Erin? Did you plant a purple one? ...She says no. She says she knows every single thing she planted.","It's humming. Like a fridge. Like a very small fridge.","Louie won't come in the garden. Okay. Okay, buddy. Neither will I."]);return true}
 if(o.k==='dnote'){oI().note=1;say(null,["A folded note, on the bench, still warm.","It says: NOT YET. -D.","When you look up, the street is completely normal. That's somehow worse."]);return true}return false});
on('day',()=>{if(S&&S.day===21&&oI().sprout===undefined)oI().sproutGone=1;if(S&&S.day>20)oI().sproutGone=1});
/* the hat, day 45 at dusk; the bench, day 88 at night */
const hatOn=()=>S&&S.day===45&&hour()>=18.4&&hour()<20.2&&!oI().hat1Gone;
const benchOn=()=>S&&S.day===88&&hour()>=20&&hour()<23.5&&!oI().benchGone;
/* split screen: run a check as each player in turn (toasts go to that player's half) */
const eachPl=f=>{if(!PLAYERS){f();return}const a0=act;for(let i=0;i<PLAYERS.length;i++){swapTo(i);if(f())break}swapTo(a0)};
on('tick',()=>eachPl(()=>{if(!S||!P||state!=='play'||P.scene!=='out')return;const O=oI();
 if(hatOn()){const d=Math.hypot(P.x-HATEND[0],P.z-HATEND[1]);if(!O.hat1&&d<34){O.hat1=1;toast('SOMEONE IN A BLACK HAT, AT THE EAST END OF THE STREET.')}if(d<11){O.hat1Gone=1;toast('...NOBODY THERE.')}}
 if(benchOn()){const d=Math.hypot(P.x-BENCH[0],P.z-BENCH[1]);if(!O.bench&&d<16){O.bench=1;toast('THE MAN IN THE BLACK HAT IS SITTING ON THE LANTERN BENCH.')}if(O.bench&&d<4){O.benchGone=1;toast('HE IS GONE. THERE IS A NOTE.')}}
 if(cut||modalOn())return;
 /* day 33: Louie and the sidewalk (morning, first time you're out) */
 if(om(33,'bark')&&hour()>=8&&hour()<12){O.bark=1;omenBark()}
 /* day 72: Thornback at midnight */
 if(om(72,'thorn')&&hour()>=23&&hour()<25.5&&Math.hypot(P.x-LANTERN[0],P.z-LANTERN[1])<16){O.thorn=1;omenThorn()}}));
function omenBark(){const [x,z]=CLK,cam=t=>[x+3.4,1.9,z+5.2-Math.min(t,10)*.05,x+.4,.5,z,46];
 const st=t=>{c3Dog(x+.5,z+.8,-2.6,{band:DOGS[0].band,up:.2});c3Person(x+1.7,z+1.2,-2.2,Object.assign({},myLook()))};
 cut=mkCut([{cap:['',"Louie stops dead on the sidewalk and stares at an empty patch of concrete in front of the house."],sc:'out',cam,stage:st},{cap:['',"He growls. Low. Louie doesn't growl. Louie has never growled."],sc:'out',cam,stage:st},
  {cap:[heroErin()?'ERIN':'WILL',"Buddy. There's nothing there. ...Okay. Okay, we'll go the other way."],sc:'out',cam,stage:st}])}
function omenThorn(){const L=LANTERN,cam=t=>[THORN[0]+4,2.2,THORN[1]+4.5,THORN[0]-2,1.2,THORN[1]-6,48];
 const st=t=>{c3Thorn(THORN[0],THORN[1],-2.4,{t,up:1})};
 cut=mkCut([{cap:['',"Midnight. Thornback is awake. He's never awake."],sc:'out',night:1,cam,stage:st},{cap:['',"He is looking across the street. Not at the houses. At the sidewalk in front of them."],sc:'out',night:1,cam,stage:st},
  {cap:['',"He doesn't blink for a long time. Then he puts his head back down, slowly, like he's decided to let it be somebody else's problem. For now."],sc:'out',night:1,cam,stage:st}])}
