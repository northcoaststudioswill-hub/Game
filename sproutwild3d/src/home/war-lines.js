/* The words of the war with BOTTIE, everything after the first three pranks (docs/bottie.md 3, 5, 8). Every line in here is OURS, for Will to strike: delete the row and he only clanks.
   ROWS go behind PRANK_LINES of bottie-lines.js and work the same: when, t ('|' is a breath), w WILL's answer, w2 his last word. Nothing longer than 59 letters between two breaths. */
export const ROWS=[
 /* PATCH NOTES, one of four */
 {id:'D15',when:'patch1',t:"Why is everything so TALL?|Why is my VOICE so-",w:"You're actual size now."},
 {id:'D16',when:'patch2',t:"I can't STOP! I've been in the LAKE!|TWICE!",w:"Smooth scrolling."},
 {id:'D17',when:'patch3',t:"The ground hit me TWICE!|One of those was PERSONAL!",w:"Retry on failure."},
 {id:'D18',when:'patch4',t:"I'm hot, I'm chrome, look at my big fat...",w:"Works on my machine."},
 /* DATING PROFILE */
 {id:'D30',when:'match',t:"Why is everybody SNIFFING me?|What did you WRITE?",w:"The truth. And where you land."},
 {id:'D31',when:'match',t:"One of them brought her MOTHER.|She's NICE. I hate it.",w:"It's getting serious."},
 {id:'D32',when:'lick',t:"NOT the charging port!|...Okay. A LITTLE the charging port.",w:"Get a room."},
 {id:'D42',when:'lick',t:"That's not a LOLLIPOP!|That's not a lollipop EITHER!",w:"She swiped right."},
 /* BILLBOARD, what hangs up there */
 {id:'D12',when:'louie',t:"There's a DOG on my tower.|He's DROOLING on my tower. In 4K.",w:"That's how you know he likes it."},
 {id:'D13',when:'buddy',t:"Your little freak got nine million likes.|I got a COUPON.",w:"For what?",w2:"...A hat."},
 {id:'D14',when:'flip',t:"I've been upside down for a DAY.|My numbers DOUBLED. I'm furious.",w:"That was a feature, not a bug."},
 /* BLAME: you woke the one he forgot */
 {id:'D33',when:'blame',t:"You UNGLITCHED it? That was ART!|It knew all my LINES!",w:"I reverted your art."},
 /* FREE STUFF: he is carried past on his own toilet. The second time they came back for the door */
 {id:'D34',when:'sale',t:"Hey gang. Live from my own bathroom.|...Why is my bathroom MOVING?",w:"Free pickup.",w2:"I'm still ON it!"},
 {id:'D35',when:'sale',t:"I locked the door this time.|They took the DOOR.",w:"It was a nice door.",w2:"It said OCCUPIED!"},
 {id:'D36',when:'bare',t:"Know what's left in my tower? ECHO.|...echo ...echo",w:"Great acoustics."},
 /* what he did back */
 {id:'D20',when:'faces',t:"Your babies wore my FACE.|They CHOSE me.",w:"One of them ate it."},
 {id:'D37',when:'tube',t:"You popped my statue? That was LIFE size!",w:"It was full of air.",w2:"I SAID life size."},
 {id:'D38',when:'sky',t:"The whole valley knows you snore in the bath.",w:"It's about comfort.",w2:"...Me too. Delete that."},
 {id:'D22',when:'asleep',t:"Eleven thousand people know you drool.",w:"That's my best angle."},
 /* the longer it goes on */
 {id:'D39',when:'medal',t:"These aren't wounds. These are MEDALS.|I EARNED every one of them.",w:"That one's my underwear."},
 {id:'D40',when:'truce',t:"I wrote a peace treaty. I win, you lose,|and I get the dog.",w:"The dog isn't signing."},
 {id:'D41',when:'fan',t:"My therapist says I only talk about YOU.|She blocked us both.",w:"Tell her hi."},
 {id:'D26',when:'after',t:"So. The war. Same time tomorrow?|...I've got nothing else.",w:"I'll put it in the sprint."},
 {id:'D25',when:'gift',t:"Somebody followed me. ONE guy.|I love him. I'd KILL for him.",w:"Never met him."}];
/* what one of his drones says to him in the tower, on the hint line */
export const DEFECT="BOTTIE: That one's MINE! ...That one WAS mine.";
/* WILL, out loud, when the next bad idea comes to him: the computer has a new card. In turn */
export const IDEAS=["Oh. I've got a worse one.","No. That's mean. ...That's REALLY mean.","I should sleep. One more commit.","He'd do it to me. He'd do it WORSE.","This one needs a permit.","Erin can never know it was me."];
/* the first look at what hangs on his tower */
export const LOOKS={louie:"Good boy.",buddy:"Star quality.",flip:"Better.",asleep:"...I don't sleep like that."};
export const FLUSH=["Still warm.","It says 'tap to subscribe'.","Nice pressure up here."];
export const PRESSED=["Worth it.","It never gets old.","Who keeps CLEANING this?"];
/* what the glitched one keeps saying, alone in its field */
export const PREACH=["bzzt. Like and SUBSCRIBE.","I'm chrome. I'm HOT.","Smash that BUTTON, gang.","Nine number ONES."];
/* the cards. n over it, t under it: 46 letters at most. board and patch come in turn */
export const NOTES=["Bottie is now actual size.","Removed brakes. Nobody used them.","Gravity runs twice, for safety.","Fixed voice. Fixed voice. Fixed voice."];
export const BOARD={louie:"Louie on his tower, forty feet high.",buddy:"{name} on his tower. Not him.",flip:"His own ad. The other way up."};
export const CARDS2=[
 {id:'patch',n:'PATCH NOTES',fiber:5,t:NOTES[0]},
 {id:'match',n:'DATING PROFILE',fiber:4,t:'Single robot. Loves to be licked.'},
 {id:'board',n:'BILLBOARD',fiber:4,t:BOARD.louie},
 {id:'blame',n:'BLAME',fiber:3,t:'Find out who broke it. It was Bottie.'},
 {id:'sale',n:'FREE STUFF',fiber:6,t:'His whole tower, free. Must collect.'}];
/* his posts about it: the newest thing that happened first. {n} is the day */
export const POSTS2={star:"One star. ONE. I counted twice.",fork:"My drones quit. Their loss.",meet:"Had a meeting. I was the agenda.",patch:"Feeling cute. Might patch myself later.",match:"Six matches. SIX. All of them bite.",board:"That billboard is doctored. Vote.",blame:"My art got reviewed. By a carrot.",sale:"Decluttered. Not my idea. Loving it.",sign:"Bought a second home. It's a hut.",gnome:"RIP Bottie. You were my gnome.",faces:"My fans are so SMALL now.",tube:"I popped. In public. Ask me how.",sky:"I own the sky now. It was free.",asleep:"Exclusive: local man drools."};
export const POST_AFTER=["0 followers. The brave zero.","Day {n}. Retired. Wide open calendar."],POST_FAN="1 FOLLOWER. Nobody move.";
