/* What is said on Will's phone. Third in a row: where a line comes from. SO = See One, Send One (file:line of the pack), RB = roster bible, 3D = already in this game, WILL = his own words, NEW = ours, he may strike it.
   A call is a list of beats: [who, words, source, {do, face, pause, j, run}]  who '' = something you see.   do: 'see' the caller's hit, 'send' yours, 'fall' the phone falls over. j: 1 a stamp on you, 2 on Dip and then on you. {pick:[...]} one of several, {if:(C,G)=>bool, b:beat}
   run:'cue' or ['cue',x] a cue of the stage (phone-set-kit.js) · b:{t,how:'tap'|'mash'|'hold',...} a button of this call's own (phone-call.js), afterwards C.n and C.grade · do:'turn' turn yourself round · fork:[[beats],[beats]...] what follows at once, by C.grade
   from:'(OFF)' behind the name · me:'joy' your own face · words may be (C,G)=>string · of the call: init(C,G), tick(C,G,dt), pip and slots (a small second picture, and which stages show at first), dry (no dab in it), failAt (where he is asked about his last business)
   The other businesses: phone-words-biz.js. Out in the valley, Dip two and three, the moving van, Sav, Gas Guy, Bottie, Ruby: phone-words-out.js
   nod:1 she waits for your nod, trap:1 she does not want one, do:'nod' / 'nonod' that button comes and goes · do:'pick',opts:[a,b] two buttons in your picture · after[n]: by how long you held it, or by whether you pressed one */
import {BIZ,BIZ_WHERE} from './phone-words-biz.js';import {OUT,OUT_WHERE} from './phone-words-out.js';
const see=(who,t,src)=>[who,t,src,{do:'see'}],send=(t='...send one.',src='SO phone.js answerCall')=>['MARCUS',t,src,{do:'send'}];
/* sets: whose pictures, from top to bottom (yours is always the last): van, garage, or a place of phone-places.js. who: these are not in the valley while it lasts.
   run:C=>{} something happens on a stage; C.st[0], C.st[1]. do:'heat' the torch goes on and stays on · 'later' eleven minutes · 'cool' · 'all' everybody goes when you go */
export const CALLS={
 VAN:{name:'MARCUS',sets:['van'],tags:['MARCUS + DEREK'],who:['MARCUS','DEREK'],beats:[
  {pick:[['MARCUS','Bro. BRO. You up?','SO phone.js answerCall'],['MARCUS','Yo. You busy? Doesn\'t matter.','SO phone.js answerCall']]},
  ['DEREK','...Hey.','SO feel.js:57'],
  ['MARCUS',"You're on the dashboard, bro. Don't move.",'NEW'],
  {if:C=>!C.st[0].drives,b:['MARCUS',"We're on the road, bro. Can't stop.",'NEW']},{if:C=>!C.st[0].drives,b:['DEREK',"...We're parked on it.",'NEW']},
  {if:C=>C.st[0].drives,b:['MARCUS',"We're DRIVING, bro. Look. That was a TREE.",'NEW',{face:'joy'}]},{if:C=>C.st[0].drives,b:['DEREK','...Who is holding the wheel.','NEW']},
  ['MARCUS','Business idea. A lazy river. Around the WHOLE valley.','SO phone.js IDEAS_M (street, now valley)'],
  ['DEREK',"The van can't swim.",'NEW'],
  ['MARCUS',"It's a RIVER, Derek. The river drives US.",'NEW'],
  ['WILL','Where does the water come from?','NEW'],
  ['MARCUS',"...Bro. You asked a follow-up question. You're a J for that.",'SO phone.js J_REASONS',{face:'angry',j:1}],
  ['DEREK','...Huge J.','NEW'],
  see('MARCUS','Alright. SEE ONE.','SO phone.js answerCall'),send()],
  /* by how long you held it: nothing, small, proper, far too much */
  after:[[['DEREK','...He froze.','NEW'],['MARCUS',"He's not frozen. That's his FACE.",'NEW']],
   [['MARCUS','That was a small one. I have seen Louie take a bigger one.','NEW'],['DEREK','Louie had a cough after.','NEW']],
   [['MARCUS',"That's what I'm talking about.",'SO phone.js answerCall',{face:'joy'}],['DEREK','Hoo. Okay. That\'s the one.','SO sesh.js SV.DEREK']],
   [['MARCUS',"BRO. He's gone. HE'S GONE. Derek, get the bucket.",'NEW',{face:'joy'}],['DEREK',"Don't use the bucket.",'3D life-lines.js']]],
  end:[['MARCUS',"Tell Erin I said hi. Don't tell her about the idea.",'SO phone.js answerCall'],['MARCUS','How do you hang this up.','NEW',{do:'fall'}],['DEREK','The red one.','NEW'],['MARCUS',"They're ALL red, bro.",'NEW']]},
 /* DIP. His only place in the game. Marcus's long line in here is Will's, word for word */
 DIP:{name:'MARCUS',sets:['van','garage'],tags:['MARCUS + DEREK','DIP'],who:['MARCUS','DEREK'],beats:[
  ['MARCUS','Bro. Three-way. Dip, say hi.','NEW'],
  ['DIP','Hey, man.','NEW'],
  ['MARCUS','Business idea. We put a hitch on that thing and it pulls the van.','NEW'],
  ['DIP',"She doesn't pull, man. She glides.",'NEW'],
  ['DEREK','...The van glided once. Into a lake.','NEW'],
  ['MARCUS','Alright. SEE ONE. Dip, you go first.','NEW'],
  ['DIP','Just gotta heat her up.','NEW',{do:'heat'}],
  ['MARCUS',"That's hot, Dip.",'NEW',{pause:1.6}],
  ['DIP','Little more.','NEW'],
  ['DEREK','...I can feel it from here.','NEW',{pause:1}],
  ['MARCUS',"Dip. DIP. It's GLOWING. The WALL is glowing.",'NEW',{face:'angry'}],
  ['','Eleven minutes.','NEW',{do:'later'}],
  ['DIP','...And now we let her cool.','NEW',{do:'cool'}],
  ['MARCUS',"Dip, you really are a J, just like Will. I don't even know why I call you.","WILL, Dec 31, word for word",{face:'angry',j:2}],
  ['DIP','Right on.','NEW'],
  ['MARCUS','Everybody. NOW. Before he lights it again. SEND ONE.','NEW',{do:'send',all:1,face:'angry'}]],
  after:[[['DIP',"He's letting it cool. Respect.",'NEW'],['MARCUS',"DON'T teach him that.",'NEW',{face:'angry'}]],
   [['DIP','Nice and easy.','NEW'],['MARCUS',"Don't ENCOURAGE him.",'NEW',{face:'angry'}]],
   [['DIP','Smooth idle.','NEW'],['DEREK','...Yep.','RB']],
   [['DIP','He flooded it.','NEW'],['DEREK','...Bucket.','NEW'],['MARCUS','NO.','NEW',{face:'angry'}]]],
  end:[['DEREK','...Something is burning.','NEW',{run:C=>C.st[1].fire(.55)}],['DIP',"Yeah, that's the bench. That's been on.",'NEW',{run:C=>C.st[1].fire(1)}],['MARCUS',"I'm hanging up on BOTH of you.",'NEW',{face:'angry'}],['DIP','Later, man.','NEW']]},
 /* at home, under all six. Names only out of his mouth */
 DOGS:{name:'MARCUS',sets:['dogs'],tags:['MARCUS'],who:[],beats:[
  ['MARCUS','BRO. Look. LOOK. All six.','SO phone2.js'],
  ['WILL','Which one is you?','NEW'],
  ['MARCUS',"That's my eye, bro. Under Prince. That's the good one.",'NEW'],
  ['MARCUS','Business idea. Dog daycare. Six dogs is basically staff already.','SO phone.js IDEAS_M'],
  ['WILL','Who is in charge?','NEW'],
  ['MARCUS','Prince. ...He never heels. That is MANAGEMENT, bro.','NEW, the middle SO crew3.js'],
  see('MARCUS','I can still reach it. SEE ONE.','NEW'),
  ['MARCUS','Diesel. Bro. No. Diesel, that is a PHONE.','NEW',{face:'surprised',run:C=>C.st[0].sit()}],
  ['','It goes dark. Something breathes.','NEW',{pause:1.1}],
  ['MARCUS',"That's Diesel. That's his whole ass, bro.",'phone.md 10.2, NEW'],
  send('...send one. He likes it warm.','NEW')],
  after:[[['MARCUS',"Did you freeze or is that still Diesel.",'NEW']],[['MARCUS','That was a puppy one, bro.','NEW']],[['MARCUS',"That's what I'm talking about. I can't see it. But I FEEL it.",'SO phone.js, end NEW']],[['MARCUS','BRO. You woke up BEATRICE.','NEW'],['WILL','(coughing)','NEW']]],
  end:[['','Diesel stands up. On the phone.','NEW',{run:C=>C.st[0].up()}],['MARCUS','Diesel. Not the red one. Not the RE','NEW',{face:'surprised'}]]},
 /* his idea (See One, Send One). It has failed by the next time he calls */
 POND:{name:'MARCUS',sets:['pond'],tags:['MARCUS'],who:['MARCUS'],beats:[
  ['MARCUS','Bro. Two words. Pond. Water.','NEW'],
  ['MARCUS','BOTTLED POND WATER. Artisanal. Twelve petals.','SO phone.js IDEAS_M, price NEW'],
  ['WILL','Something in there is looking at me.','NEW'],
  ['MARCUS',"That one's got a BONUS.",'NEW',{face:'joy'}],
  ['WILL','It blinked.','NEW',{run:C=>C.st[0].blink()}],
  ['MARCUS',"It's a LIVE product. You're a J for asking.",'NEW',{face:'angry',j:1}],
  see('MARCUS','Quality control. SEE ONE.','NEW'),
  ['MARCUS','...Notes of frog.','NEW'],send()],
  after:[[['MARCUS',"He froze. I'm putting you down for two.",'NEW']],[['MARCUS','That was a sip. This is a DRINK company, bro.','NEW']],[['MARCUS',"That's what I'm talking about.",'SO phone.js answerCall',{face:'joy'}]],[['MARCUS',"Don't cough on the STOCK.",'NEW',{face:'angry'}]]],
  end:[['','The bonus has grown legs.','NEW',{run:C=>C.st[0].legs()}],['WILL','Marcus. The shelf.','NEW'],['MARCUS','What about the shelf.','NEW'],['','The shelf leaves.','NEW',{run:C=>C.st[0].go()}],['MARCUS',"BRO. That's INVENTORY.",'NEW',{face:'surprised'}],['MARCUS',"...Don't tell the fish.",'NEW']]},
 /* she is Will's. Babe, honey, love: only here */
 SUPPER:{name:'ERIN',sets:['beds'],tags:['ERIN'],who:[],beats:[
  ['ERIN','Is it on? Why are you on the ceiling.','NEW'],
  ['WILL',"You're upside down.",'NEW'],
  ['ERIN',"I'm not upside down. The sprout is holding it.",'NEW'],
  ['','The sprout thinks about it.','NEW',{run:C=>C.st[0].flip()}],
  ['ERIN',"Supper's at seven. It's seven.",'phone.md 10.9, NEW',{face:'angry'}],
  ['WILL','Five minutes.','NEW'],
  ['ERIN',"Babe. I can SEE you. You're in a field.",'NEW',{face:'angry'}],
  ['WILL',"It's a small field.",'NEW'],
  ['ERIN','Marcus ate yours. He says you said that was fine.','NEW'],
  ['WILL',"I didn't say anything.",'NEW'],
  ['ERIN',"I know. It's in the file. Hold on.",'NEW, "in the file" RB'],
  ['','She does not say see one. She just does it.','NEW',{do:'see',id:'ERIN',big:26}],
  ['ERIN','What.','NEW',{pause:1.7}],
  ['ERIN','Well? Send one. Your soup is getting cold.','NEW',{do:'send'}]],
  after:[[['ERIN',"You're staring.",'NEW',{face:'happy'}]],[['ERIN','That was adorable.','NEW',{face:'happy'}]],[['ERIN','THERE he is.','NEW',{face:'joy'}]],[['ERIN','Breathe, honey. Through the nose. The OTHER nose.','NEW',{face:'joy'}]]],
  end:[['ERIN','Bring a clean shirt. Any shirt. A shirt.','NEW'],['ERIN','Love you. Bring bread.','NEW',{face:'happy',run:C=>C.st[0].drop()}],['','A daisy goes past.','NEW',{pause:.5}]]},
 /* she only needs you to nod. trap: nod here and you are in trouble */
 SINCE4:{name:'MAMA',sets:['yukon'],tags:['MAMA'],who:['MAMA','RUBY'],nod:1,beats:[
  ['MAMA','I have been up since 4.','RB'],
  {if:(C,G)=>G.sky.hour<4.6||G.sky.hour>27,b:['','It is five past.','NEW']},
  ['','She does not need help. She needs you to nod.','NEW',{do:'nod'}],
  ['MAMA','Somebody gave Ruby a WHISTLE. Who gives a baby a whistle.','NEW',{face:'angry',nod:1}],
  ['','A shoe goes past.','NEW',{run:C=>C.st[0].toss()}],
  ['MAMA',"The car keys are in a crab. I don't know which crab.",'NEW',{nod:1}],
  ['','The other shoe.','NEW',{run:C=>C.st[0].toss()}],
  ['MAMA','I slept nine minutes. Then she licked my EYE.','NEW',{nod:1}],
  ['MAMA',"Do you think I'm overreacting?",'NEW',{face:'angry',trap:1}],
  {if:C=>C.trapped,b:['MAMA','WHY are you nodding.','phone.md 10.12, NEW',{face:'angry',do:'nonod'}]},{if:C=>C.trapped,b:['WILL','(stops nodding)','NEW']},
  {if:C=>!C.trapped,b:['MAMA','Good. Good answer.','NEW',{do:'nonod'}]},
  ['MAMA','...Okay. I feel better. You look terrible.','NEW'],['WILL',"I'm just tired.",'NEW'],['MAMA','From WHAT.','NEW',{face:'angry'}]],
  end:[['RUBY','MINE.','3D',{do:'fall'}],['','You hear chewing.','NEW']]},
 /* King Bibi, a parody of himself: he has always already won. Two buttons, one answer */
 VOTE:{name:'BIBI',sets:['podium'],tags:['THE KING'],who:['BIBI'],beats:[
  ['','A bugle. It gives up.','NEW',{run:(C,G)=>G.audio.play('bugle')}],
  ['BIBI','My fellow keepers.','NEW'],['WILL',"It's just me.",'NEW'],['BIBI','A full house.','NEW',{face:'happy'}],
  ['BIBI','Supper was nine minutes late. So I have called an election.','NEW'],
  ['WILL',"Who's running?",'NEW'],['BIBI','Me. Against my record.','NEW'],
  ['BIBI','Vote with your heart. The buttons are also provided.','NEW',{do:'pick',opts:['BIBI','ALSO BIBI']}]],
  after:[[['BIBI','He abstains. That is a yes in my language. Next question.','NEW'],['WILL','There was no fir','NEW'],['BIBI','NEXT question.','NEW',{face:'angry'}]],
   [['BIBI',"It's a landslide. I am humbled. I was not expecting this.",'NEW',{face:'joy',run:C=>C.st[0].banner()}],['WILL','That was already printed.','NEW'],['BIBI','It was printed with CONFIDENCE.','NEW']]],
  end:[['','The cloth slips. It is an apple crate.','NEW',{run:C=>C.st[0].slip()}],['BIBI','That is a temporary podium.','NEW'],['BIBI','The crisis is over. A new one is on its way. Vote Bibi.','NEW',{face:'happy'}]]},
 CAVE:{name:'MARCUS',sets:['cave'],tags:['MARCUS'],who:['MARCUS'],beats:[
  ['MARCUS','Bro. I found a CAVE.','NEW'],
  ['MARCUS','Warm. Quiet. Soft floor. I might never leave.','NEW'],
  ['WILL','Where is it?','NEW'],
  ['MARCUS','You know the big red hill that snores? In the front.','NEW'],
  ['','The cave breathes out.','NEW',{run:C=>{for(let i=0;i<9;i++)C.st[0].smoke.puff({x:(i-4)*.3,y:.7+.1*(i%3),z:-.8},1,{fw:.7,big:3.4,quiet:1})}}],
  ['MARCUS','...Little draught. I love a draught.','NEW'],
  see('MARCUS','Alright. SEE ONE.','SO phone.js answerCall'),send()],
  after:[[['MARCUS',"You froze. My CAVE has better signal than you.",'NEW']],[['MARCUS','That was a starter one, bro.','NEW']],[['MARCUS',"That's what I'm talking about.",'SO phone.js answerCall',{face:'joy'}]],[['MARCUS','BRO. I felt that in the CAVE.','NEW',{face:'joy'}]]],
  end:[['THORN','...It smells like warm leaves. I like it.','SO sesh.js'],['MARCUS','Who said that.','NEW',{face:'surprised'}],['MARCUS',"Bro. Do caves have a tongue.",'NEW',{face:'surprised'}],['WILL','No, Marcus.','NEW'],['THORN','...Something is in my mouth. Is it you, small one?','NEW',{run:C=>C.st[0].shut()}],['MARCUS',"It's a nice cave. It's a NICE CA",'NEW',{face:'surprised'}]]},
 AIR:{name:'MARCUS',sets:['air'],tags:['MARCUS'],who:['MARCUS'],beats:[
  ['MARCUS','Bro. Look down. No. MY down.','NEW'],
  ['MARCUS',"MARCUS AIR. One seat. It's first class. It's ALL first class.",'NEW'],
  ['WILL','Is that a bath?','NEW'],
  ['MARCUS',"It's a CABIN.",'NEW',{face:'angry'}],
  see('MARCUS','Runs on dabs. Watch. SEE ONE.','NEW'),
  ['MARCUS','ALTITUDE, bro. Did you see that? ALTITUDE.','NEW',{face:'joy'}],
  send('...send one. It helps.','NEW')],
  after:[[['MARCUS',"Bro. I'm losing HEIGHT here.",'NEW']],[['MARCUS',"That's one metre. I need nine.",'NEW']],[['MARCUS',"That's what I'm talking about. ...It does not help.",'SO phone.js, end NEW']],[['MARCUS','Cough DOWN, bro. Cough DOWN.','NEW']]],
  end:[['','Something goes pffffff.','NEW',{run:C=>C.st[0].sink()}],['MARCUS',"What's that noise.",'NEW',{face:'surprised'}],['WILL',"What's under you?",'NEW'],['MARCUS',"The valley, bro. It's getting BIGGER.",'NEW',{face:'surprised'}],['MARCUS','MARCUS AIR is now a BOAT company.','NEW',{face:'surprised'}]]}};
Object.assign(CALLS,BIZ,OUT);
/* what call('MARCUS',{...}) may ask for */
export const pickCall=(id,o={})=>o.key&&CALLS[o.key]?o.key:id==='ERIN'?'SUPPER':id==='MAMA'?'SINCE4':id==='BIBI'?'VOTE':id==='SAV'?'BEAM':id==='GASGUY'?'RATE':o.dip?'DIP':o.at&&CALLS[String(o.at).toUpperCase()]?String(o.at).toUpperCase():'VAN';
/* where each call comes from, and when it may. core/phone-line.js reads this.
   ids: taken out of the valley's day while it rings and lasts, and never seen vanishing · put: he really stands there, phone in hand · at, near: not if you are closer than that, you would see through it
   gone: afterwards he is nowhere until the next morning · biz: a business, and it has failed by his next call · once, rest (game days), hour, q (quest step) */
export const WHERE={
 VAN:{kind:'van',van:1,at:[266.6,61.2],near:70,ids:['MARCUS','DEREK'],rest:14},DIP:{kind:'van',van:1,at:[266.6,61.2],near:70,ids:['MARCUS','DEREK'],rest:16},
 DOGS:{kind:'home',at:[16.6,-50.36],near:62,ids:['MARCUS'],put:'chair',rest:16},
 CAVE:{kind:'cave',ids:['MARCUS'],gone:1,once:1},AIR:{kind:'biz',ids:['MARCUS'],gone:1,once:1,biz:'MARCUS AIR'},POND:{kind:'biz',ids:['MARCUS'],gone:1,once:1,biz:'BOTTLED POND WATER'},
 SUPPER:{kind:'home',at:[16.5,-37.4],near:70,ids:['ERIN'],put:'bed1',hour:[18.7,20.3],rest:7},SINCE4:{kind:'shore',at:[-337.5,-22.5],near:70,ids:['MAMA','RUBY'],hour:[8,19.5],rest:9},VOTE:{kind:'court',at:[178,-262],near:80,hour:[9,21],rest:15}};
Object.assign(WHERE,BIZ_WHERE,OUT_WHERE);
/* everything one person can ring about, in the order it is written down. core/phone-line.js picks out of these */
export const CALLSOF=id=>Object.keys(WHERE).filter(k=>CALLS[k].name===id);
/* what he says about the last one */
export const FAILED=n=>[['WILL','How is '+n+'?','NEW'],['MARCUS',"We don't talk about that.",'LORE',{face:'angry'}]];
/* you had them on the line today already */
export const BUSY={MARCUS:'"bro im on the other line. with you. from before"',ERIN:'"I have dirt on both hands. Is anybody dead? Then no."',MAMA:'RUBY picked up. "NO." She hung up.',BIBI:'"You have reached the King. He already agrees with himself. Next caller."',SAV:'"Hydrate." He hung up.',GASGUY:'You have been rated. One star.'};
/* who picks up, and what you get if they do not. King Bibi is a parody of himself (ours) */
export const LINE={ERIN:"Erin's phone is in a flowerpot. It is ringing in there.",ELDER:'The Elder has it upside down. You hear his knee.',PIP:'Pip: "This number costs four petals a minute."',RANGER:'The Ranger has no phone. He left you a note. You are standing on it.',KISS:'"Can I get a kiss?"',MAMA:'RUBY picked up. "NO." She hung up.',RUBY:'She has Mama\'s phone. You hear chewing.',SAV:'"Hydrate." He hung up.',LOUIE:'He watched it ring. Then he pissed on it.',SCOUT:'Scout is whispering. "Not NOW. It is laying one."',BAKER:'"If this is about the raisin, no."',LAMPER:'He is up the pole. The phone is down the pole.',HATS:'She knitted a cover for it. It cannot hear now.',GYM:'"Ninety-eight." "Ninety-nine." "Four."',GASGUY:'You have been rated. One star.',BIBI:'"You have reached the King. He already agrees with himself. Next caller."',BOTTIE:'YOU do not call HIM.',THORN:'He is a hill.',GUARD:'No phones on duty.',GUARD2:'No phones on duty.',GVIR:'"I AM IN CHARGE OF THIS PHONE." It rang in his other hand.',MARCUS:'It rings. It is under a dog.',DEREK:'"...Hey." Then he forgot he was on the phone.'};
/* how somebody is busy, by where life.js has them */
export const DOING=[[/uptree/,'up a tree. Do not ask'],[/bushes/,'in the bushes. Do not go there'],[/inlake/,'in the lake, up to the beard'],[/behind/,'closer than you think'],[/pee/,'watering the parsley'],[/doze|sleep|^in:|bed/,'asleep, or pretending'],[/engine|bonnet/,'inside the engine'],[/under/,'under the van. Alive'],[/vanside/,'explaining the van to Derek'],[/sill|^van/,'on the van step'],[/grill/,'cooking something round'],[/tub/,'in the tub'],[/dogs|leash/,'being walked by six dogs'],[/pipes/,'hitting a pipe'],[/chair/,'in his chair'],[/fish|lake/,'fishing with a pipe'],[/bed\d|avenue|tend|water/,'bossing flowers about'],[/mugs|stand/,'two coffees, both hers'],[/moon/,'watching flowers open'],[/fire/,'by the fire'],[/table/,'at supper'],[/lie |write |notes/,'lying in the grass, taking notes'],[/\bcount\b/,'counting. Badly'],[/rock/,'rocking'],[/bench/,'on a bench'],[/stall|serve/,'selling'],[/story|chalk/,'drawing you with six legs'],[/shoreRun|homeRun|evenRun/,'running past somebody slower'],[/pushup|gym/,'on push-up four'],[/counter|oven|front|knead/,'baking, angrily'],[/lamp/,'up a pole'],[/hat|knit/,'knitting for a sprout'],[/post|shoreOut|toCamp|toTea|toLodge/,'doing his rounds'],[/chop/,'chopping'],[/camp/,'camping'],[/sale|door$/,'straightening a sign'],[/woods|stump|signpost/,'waiting, with a rose'],[/shells|surf|mama|shade/,'awake'],[/yukon/,'loading the Yukon'],[/play|toycar/,'throwing a car'],[/throne|speech/,'with a chart'],[/view/,'reviewing the view']];
export const SKY={clear:'Clear',breeze:'Windy',rain:'Rain',mist:'Fog',snow:'Snow',embers:'Embers'};
export const TIDE=['No refunds on weather','Feels like: feelings','UV: ask Louie','Pollen: rude'];
