/* The ten businesses that were still missing (docs/phone.md 10b): what is said. Beats and options as in phone-words.js; b:{} is the call's own button (phone-call.js). Every one has failed by the next call.
   Third in a row: where a line comes from. IDEAS_M = his own ideas in See One, Send One, phone.js. NEW = ours, Will may strike it. */
const N='NEW',M='MARCUS',W='WILL',D='DEREK',G_='GASGUY';
const biz=(o)=>({name:M,tags:[M],who:[M],...o});
export const BIZ={
 /* nineteen dogs, one chair. You: two words the dogs may obey */
 DAYCARE:biz({sets:['daycare'],beats:[
  [M,'Bro. The daycare. I DID it.','IDEAS_M, NEW'],
  [M,'Day one. Nineteen dogs. One chair.',N,{face:'joy'}],
  [W,'You have six dogs.',N],
  [M,"The rest are clients. That one's a fox.",N],
  [W,'Who is watching them?',N],
  [M,"They're watching ME, bro. That's the whole problem.",N,{face:'surprised'}],
  ['','Nobody blinks.',N,{run:'stare'}],
  [M,'They only listen to strangers. Say something.',N,{do:'pick',opts:['SIT','COME'],
   fork:[[[M,'Nothing. Thank you. Huge help.',N,{face:'angry'}]],[['','They sit. On him.',N,{run:'sitOn'}],[M,'(through a dog) Good boys.',N]],[['','They come.',N,{run:'come'}],[M,'NOT ALL OF YOU.',N,{face:'surprised'}]]]}],
  [M,"Something is licking my wallet.",N]],
  end:[['','At five everybody gets picked up.',N],['','He gets picked up too.',N,{run:'carry'}],[M,'Put me DOWN. I am MANAGEMENT.',N,{face:'surprised'}],['','A client looks in, and hangs up.',N,{run:'nut',pause:.8}]]}),
 /* the front of a truck. You: the bell */
 FOOD:biz({sets:['food'],tags:['MARCUS + DEREK'],who:[M,D],beats:[
  [M,'The van is a food truck now, bro.','IDEAS_M, NEW'],
  [D,"...That's a box.",N],
  [M,"It's a FRONT, Derek. Every business has a front.",N],
  [W,"What's on the menu?",N],
  [M,'Food.',N],
  [W,'What kind?',N],
  [M,"It's called FOOD, bro. Do you want it or not? Ring the bell.",N,{face:'angry',b:{t:'RING',how:'mash',n:7,wait:3,on:C=>C.st[0].cue('ding',C.n)}}],
  {if:C=>!C.n,b:[M,'He has no appetite. Look at him.',N]},{if:C=>C.n&&C.n<4,b:[M,'ONE minute.',N]},{if:C=>C.n>3,b:[M,'I HAVE ONE HAND, BRO. The other one is also stirring.',N,{face:'angry'}]},
  ['','The truck falls over.',N,{run:'drop'}],
  [W,'Is Derek eating the truck?',N],
  [D,"...It's the only thing on the menu.",N],
  [M,"Is it any GOOD?",N],
  [D,'...Needs salt.',N]],
  end:[[M,'We are sold out.',N,{face:'joy'}],[D,'...I left you a wheel.',N]]}),
 /* two tins and a string. You: the like button */
 PODCAST:biz({failAt:3,sets:['podcast'],tags:['MARCUS + DEREK'],who:[M,D],beats:[
  [M,'Welcome BACK to Pipe Talk.','IDEAS_M, NEW',{face:'joy'}],
  [W,'Back?',N],
  [M,'Episode one, bro. You always say welcome back.',N],
  [M,'Say something about pipes, Derek.','phone.md 10b, NEW'],
  [D,'...Pipe.','phone.md 10b, NEW'],
  [M,'THAT is why people listen.',N],
  [W,'How many people?',N],
  [M,'Smash the like button and we find out.',N,{b:{t:'LIKE',how:'mash',n:12,wait:3,on:C=>C.st[0].cue('like',C.n)}}],
  {if:C=>!C.n,b:[M,"Zero. Say it to Derek's face.",N,{face:'angry'}]},{if:C=>!C.n,b:[D,'...I felt that one.',N]},
  {if:C=>C.n,b:[M,'We are HUGE. Who ARE these people?',N,{face:'joy'}]},{if:C=>C.n,b:[W,"That's all me.",N]},
  [D,'...My can is talking.',N],
  [M,"That's ME in the can, Derek.",N]],
  end:[['','The string breaks.',N,{run:'snap'}],[M,'That was our only listener.',N],[D,'...Hello? Marcus?',N],[M,'I am RIGHT HERE.',N,{face:'angry'}],[D,'...He hung up.',N]]}),
 /* cold, and a queue of one. You: steam, the honest way */
 TUB:biz({sets:['tub'],tags:['HOT TUB LTD'],who:[M,G_],beats:[
  [M,'HOT TUB. By the hour, bro.','IDEAS_M, NEW'],
  [W,"There's no steam.",N],
  [M,"It's not cold, it's PREMIUM.",'phone.md 10b, NEW',{face:'angry'}],
  [G_,'I have been in this queue since nine.',N],
  [M,'You ARE the queue.',N],
  [G_,'It is badly run. Two stars.',N],
  [M,'He wants steam? SEE ONE.',N,{do:'see',big:22}],
  [G_,'Oh. Atmosphere.',N,{run:C=>C.st[0].cue('steam',3)}],
  [M,'I need more. ...send one.','NEW, end SO phone.js',{do:'send'}]],
  after:[[[G_,'No steam from his side. Noted.',N]],[[G_,'I have seen a hotter soup.',N]],[[M,"That's what I'm talking about.",'SO phone.js answerCall',{face:'joy',run:C=>C.st[0].cue('steam',5)}],[G_,'I can no longer see him. Three stars.',N]],[[M,"BRO. We're a SAUNA now.",N,{face:'joy',run:C=>C.st[0].cue('steam',7)}]]],
  end:[[G_,'I am getting in.',N,{run:'getIn'}],[M,'Your foot is on my leg.',N],[G_,'That is not my foot.',N,{pause:.4}],['','A duck.',N,{run:'duck'}],[M,"...She hasn't paid either.",N]]}),
 /* a slide made of doors. You: one push */
 WATERWORKS:biz({sets:['slide'],beats:[
  [M,'MARCUS WATERWORKS, bro. Grand opening.','IDEAS_M, NEW'],
  [W,"That's a lot of doors.",N],
  [M,"It's a SLIDE. It's how doors relax.",N],
  [W,'Where is the water?',N],
  [M,'Phase two is water.','phone.md 10b, NEW'],
  [W,"What's phase one?",N],
  [M,'...Me.',N,{face:'surprised'}],
  [M,'Give me a push.',N,{b:{t:'PUSH',wait:3.4}}],
  {if:C=>!C.n,b:[M,'Fine. I can fall by MYSELF.',N,{face:'angry'}]},
  [M,'WE ARE A WATERPARK, BROOO',N,{run:'slide'}],
  ['','Somebody lives behind door three.',N,{pause:.9}]],
  end:[['','He has arrived.',N],[W,'You lost your trousers.',N],[M,'(from the hedge) They work here now.',N],[M,'(from the hedge) How was my FORM?',N]]}),
 /* a sheet with a cap on it. You: scream */
 HAUNTED:biz({failAt:5,sets:['haunt'],beats:[
  [M,'BOO.',N,{run:'boo'}],
  [W,'Hi, Marcus.',N],
  [M,'...How did you know.',N],
  [W,'The cap.',N],
  [M,"There's no cap. There's a GHOST.",N],
  [M,"It's scary because there's no EXIT.",'phone.md 10b, NEW'],
  [M,'Go on. Scream. You paid for it.',N,{b:{t:'SCREAM',how:'hold',max:3.2,wait:3.4,steps:[.5,1.7],on:(C,k,G,dt)=>{const w=G.player.model;w.setExpression&&w.setExpression(k?'yawn':'neutral');C.shake=k?Math.max(C.shake,.3):C.shake;C.st[0].cue('scared',Math.min(1,C.n/2.4));if(k&&(C.sc=(C.sc||0)-dt)<=0){C.sc=.4;G.audio.play('spotted',{vol:.35,rate:.7+C.n*.2})}}},
   fork:[[[M,'Nothing? The small one ironed that sheet.',N]],[[M,'That was a sneeze.',N]],[[M,"THERE it is.",N],['','The small ghost falls over.',N,{run:'faint'}]],[['','The small ghost falls over.',N,{run:'faint'}],[M,"STOP. What is it. What's BEHIND me.",N]]]}],
  ['','The light goes out.',N,{run:'dark'}],
  [M,'Where is the door.',N],
  [W,'You said there is no door.',N],
  [M,'That was MARKETING.',N]],
  end:[['','Something small takes his hand.',N,{run:'hand'}],[M,"...Okay. I'm calling for help.",N],[W,"You're on the phone.",N],[M,'THIS IS THAT CALL, BRO.',N]]}),
 /* twelve chairs, one of them on him. You: pull */
 CHAIRS:biz({failAt:2,sets:['chairs'],beats:[
  [M,'Everybody makes big chairs, bro. EVERYBODY.','phone.md 10b, NEW'],
  [M,'Sprout chairs. Handmade. By my HANDS.',N,{face:'joy'}],
  [W,'Do sprouts have knees?',N],
  [M,'...Nobody TOLD me that.',N,{face:'surprised'}],
  [M,"I tested one. It's very loyal.",N,{run:'turn'}],
  ['','It is glued to his ass.',N],
  [M,'Pull.',N],[W,"I'm on the phone.",N],
  [M,'PULL, BRO.',N,{face:'angry',b:{t:'PULL',how:'mash',n:9,wait:3,on:C=>C.st[0].cue('pull',C.n)}}],
  {if:C=>C.grade>1,b:['','It comes off. So do the jeans, at the back.',N,{run:'off'}]},{if:C=>C.grade>1,b:[M,"Don't look. ...Is it good, though?",N,{run:'front',pause:.7}]},
  {if:C=>C.grade<2,b:['','It stays. It lives there now.',N]},{if:C=>C.grade<2,b:[M,"I'm selling it WITH me on it.",N,{run:'front'}]}],
  end:[['','The customers have seen enough.',N,{run:'crew'}],[M,'WAIT. There is a WARRANTY.',N,{pause:.6}]]}),
 /* nine pipes on velvet. You: a button you were told to leave alone */
 MUSEUM:biz({sets:['museum'],beats:[
  [M,'Bro. Whisper. This is a MUSEUM.',N],
  [M,'Nine pipes. On VELVET.',N],
  [W,'Which one is the good one?',N],
  [M,"Number four. It's from TUESDAY.",N],
  [M,"That's Diesel. Security. He bit two visitors and a plumber.",N],
  [W,"You're the plumber.",N],
  [M,'Do NOT touch number four.','phone.md 10b, NEW',{face:'angry',b:{t:'TOUCH IT',sub:"don't",wait:3}}],
  {if:C=>C.n,b:[M,'I SAW that.',N,{face:'angry',run:'roll'}]},{if:C=>!C.n,b:['','You do not touch it. It rolls off anyway.',N,{run:'roll'}]},
  [M,"Relax. It's not load-bearing.",N]],
  end:[['','It was load-bearing.','phone.md 10b, NEW',{run:'crash'}],[M,'DIESEL. GUARD SOMETHING.',N],['','Diesel is having number seven.',N,{run:'lunch'}],[M,'The gift shop is open.',N,{face:'neutral'}]]}),
 /* a coat, back to front, and a plunger. You: where does it hurt */
 MEDICAL:biz({sets:['medical'],tags:['DR. MARCUS'],beats:[
  [M,'MARCUS MEDICAL. Next.',N],
  [W,'Your coat is on backwards.',N],
  [M,"It's so I can't see what I'm doing. That's called BLIND testing.",N],
  [M,'Where does it hurt?','phone.md 10b, NEW',{do:'pick',opts:['HERE','LOWER'],fork:[[[M,"Can't speak. Classic. That's the ass.",N]],[[M,"No it doesn't.",N]],[[M,"That's PLUMBING. I know plumbing.",'phone.md 10b, NEW',{face:'joy'}]]]}],
  [M,'Hold still.',N,{run:'plunge'}],
  ['','Thock.',N],
  [M,'And... OUT.',N,{run:'pop'}],
  [W,'What did you DO?',N],
  [M,'Eleven petals.',N]],
  end:[['ELDER','I feel WONDERFUL.','phone.md 10b, NEW',{run:'elder',face:'joy'}],[M,"...What did I do to HIM?",N,{face:'surprised'}],['ELDER','I can hear my KNEES.',N,{face:'joy'}],[M,"We're closed.",N]]}),
 /* six mattresses, one whistle. You: lie down */
 LIEGYM:biz({failAt:3,sets:['liegym'],tags:['MARCUS + DEREK'],who:[M,D],beats:[
  [M,'And REST. And REST.','phone.md 10b, NEW',{run:'blow'}],
  [W,'Is that a gym?',N],
  [M,"It's a gym where you lie DOWN, bro. Full on day one.",N],
  [W,'What are they training?',N],
  [M,'Ass. Mostly ass.',N],
  [D,'...I did nine.',N],[W,'Nine what?',N],[D,'...Hours.',N,{run:'snore'}],
  [M,'You look tense. Lie down.',N,{b:{t:'REST',how:'hold',max:4,wait:3.4,steps:[.8,2.2],on:(C,k,G)=>{const w=G.player.model;C.rollTo=k?1.35:0;w.setExpression&&w.setExpression(k?'snore':'neutral')}}}]],
  after:[[[M,'Standing. In MY gym. Disgusting.',N,{face:'angry'}]],[[M,'That was a warm-up.',N]],[[M,"FORM, bro. Look at that form. He's DROOLING.",N,{face:'joy'}]],[[M,'New record. Somebody poke him.',N,{face:'joy'}]]],dry:1,
  end:[[M,'I just have to... check this mattress.',N,{run:'down'}],['','He checks the mattress.',N,{pause:.7}],[D,'...Best member we have.',N],['','Nobody ever left.','phone.md 10b, NEW']]})};
/* gone: nowhere until the next morning. All of them once, and never two businesses in a row (kind) */
const w=(biz,o)=>({kind:'biz',ids:['MARCUS'],gone:1,once:1,biz,...o});
export const BIZ_WHERE={DAYCARE:w('THE DAYCARE',{when:(G,d)=>!!d.seen.DOGS}),FOOD:w('THE FOOD TRUCK',{ids:['MARCUS','DEREK']}),PODCAST:w('THE PODCAST',{ids:['MARCUS','DEREK']}),TUB:w('THE HOT TUB',{ids:['MARCUS','GASGUY'],when:(G,d)=>!!(G.save.d.life&&G.save.d.life.met&&G.save.d.life.met.GASGUY)}),WATERWORKS:w('MARCUS WATERWORKS'),HAUNTED:w('THE HAUNTED HOUSE'),CHAIRS:w('SPROUT FURNITURE'),MUSEUM:w('THE MUSEUM OF PIPES'),MEDICAL:w('MARCUS MEDICAL'),LIEGYM:w('THE GYM',{ids:['MARCUS','DEREK']})};
