/* ================================================================
   MISTAKE BAY - things they physically do.
   A script line "!do who kind [target]" plays an action on stage:
   props in hands, arm poses, smoke, water, things thrown. stage.js
   draws them; this file says when they happen.
     kinds: torch dab cough send pass plunge wrench snake hydro mop
            spray gag photo slap throw drink point
   Stage directions that already describe an action ("rips it",
   "slaps", "throws a drink", "chugs") are matched by WORDS below and
   get the animation automatically, in any scene.
   ================================================================ */
(function(){
const LE=globalThis.LE;
/* [pattern, kind, prop] : the first cast name in the sentence does it, the second receives it */
LE.ACT_WORDS=[[/\bpunch|headbutt|\bfights? |goes through (four|them)|takes a swing/i,'punch'],[/\bwaves?\b/i,'wave'],[/\bclaps?\b|applaud/i,'clap'],[/\bjumps?\b|\bleaps?\b|\bhops?\b/i,'jump'],[/\bspins?\b|\bturns?,? slowly|turns round/i,'spin'],[/\bcries\b|\bsobs?\b|\bweeps?\b|starts crying|tears? up|is crying/i,'cry'],[/\bsigns\b|\binitials?\b|\bstamps?\b|writes? (it|that|'|")/i,'sign'],[/\bdigs?\b|on (his|her|their) knees in the dirt|\bburies\b/i,'dig'],[/\bbows?\b|\bkneels?\b/i,'bow'],[/heats? (the|it)|clicks? the torch|lights? (the|it|a )/i,'torch'],[/\bpicks? (one|it|up)|\bhands? [^.]{0,24}(over|to)\b|\bpays\b|\btakes? the (can|cash|money)/i,'pass','cash'],[/sippy cup|throws? (a|the|it|his|her)/i,'throw','cup'],[/\bfilm|\brecord|holds? (up )?(his|her|the|a) phone|goes live/i,'photo'],[/\bplunger\b/i,'plunge'],[/\bwrench\b|shutoff|cuts into the wall/i,'wrench'],[/\bbursts?\b|sprays?\b|gushes?/i,'spray'],[/\brips?\b|\bhits it\b|takes a hit|sends it\b/i,'dab'],[/throws a drink|throws holy water/i,'throw','cup'],[/throws a chair/i,'throw','chair'],[/\bslaps?\b/i,'slap'],[/\bchugs\b|\bdrinks\b|\bsips\b/i,'drink'],[/takes a photo|is filming|films\b|phone comes out/i,'photo'],[/hands over|hands [^.]{0,30}(cash|bag|baby|drink|pamphlets)|\bbuys\b|takes the five/i,'pass','cash'],[/\bplunges?\b/i,'plunge'],[/\bmops\b/i,'mop'],[/\bcoughs?\b/i,'cough'],[/\bburps\b|lifts the lid/i,'gag'],[/\bpoints\b/i,'point'],[/hydro jet/i,'hydro'],[/wrench on/i,'wrench'],[/drain snake|feeds the snake/i,'snake']];

/* the sesh: who lights, who it gets sent to, what they say after. {a} {b} are the people; A B their names in caps */
LE.RITUAL={
 light:[["!do {a} torch","*{A} heats the nail until it glows. Everybody watches it like a campfire."],["!do {a} torch","*{A} clicks the torch. Blue flame. The room gets quiet and respectful."],["!do {a} torch","*{A} lights the torch on the third try and acts like it was the first."]],
 hit:[["!do {a} dab","*{A} rips it. Holds it. Regrets holding it.","!do {a} cough"],["!do {a} dab","*{A} rips it. The rig bubbles like a small, angry aquarium.","!do {a} cough"],["!do {a} dab","*{A} takes a hit the size of a weather system. ^"],["!do {a} dab","*{A} rips it, and for a second nobody is sure {A} is coming back."]],
 send:[["!do {a} send {b}","{a}: See one, send one."],["!do {a} send {b}","*{A} passes the rig to {B}, with the care of somebody handing over a baby."],["!do {a} send {b}","{a}: Yours. Don't look at it. Just send it."]],
 after:{brick:["Bro. BRO. I can see sideways, bro.","That one had a personality, bro.","Bro, my teeth are humming, bro.","See one, send one. That's the whole constitution, bro."],
  zeke:["I can hear my teeth.","Is the van breathing?","I just forgot my own PIN. Out loud.","Okay. I'm fine. I'm a cloud. I'm fine."],
  june:["As H.R., I didn't see that. As June: again.","That's going in the file. Under 'medicine'.","Oh, that's a write-up. For my lungs.","I'm documenting how good that was."],
  gary:["Yep.","...Huh.","Good one."],mort:["I foresaw that. It was better in the vision.","Four thousand years, and that still gets me."],linda:["Darling, I've had Vikings hit softer.","Oh, that's lovely. Somebody top off my pool."],volt:["Bro, film that. No, don't. Yes. Film it."],trish:["I felt nothing. Give it back.","That's the first quiet I've had since March."],vern:["Two stars. One for each lung."],glenn:["I did not inhale. Next question.","That was a temporary lapse."],cache:["bzzt. Simulating being high. Simulation is very good."]}};
/* on the job: work that goes wrong, dropped between the written lines */
LE.JOBBEATS=[
 ["!do brick plunge","*BRICK goes in with the plunger. The house makes a sound like a whale apologizing. ^","brick: Bro, it's fighting me, bro."],
 ["!do gary wrench","*GARY puts a wrench on the pipe. The pipe comes off in his hand. So does some of the wall.","gary: Huh."],
 ["!do brick snake","*BRICK feeds the drain snake in. Forty feet. Fifty. Something on the other end tugs twice. ^^","brick: Bro, it's got a GRIP, bro."],
 ["!do gary spray","*A pipe bursts. GARY takes it full in the face and does not blink. ^","gary: Seen worse."],
 ["!do brick photo","*BRICK takes a photo. Then a selfie with it. Then a video for the group chat.","brick: Bro, say hi to the bathroom, bro."],
 ["!do brick gag","*BRICK lifts the lid, looks in, and puts the lid back down with real tenderness. ^^","brick: Bro. We're going to need the big van, bro."],
 ["!do gary mop","*GARY mops. The mop dissolves.","gary: That's new."],
 ["!do brick hydro","*BRICK fires up the hydro jet. For a moment the bathroom is weather. ^^","brick: Bro, THAT'S the good stuff, bro."],
 ["!do brick plunge","*BRICK plunges. Something plunges back.","!do brick spray","brick: Bro, it's got PRESSURE, bro. It's got OPINIONS."],
 ["!do gary snake","*GARY pulls the snake out. There's a hat on the end. Then a second hat. ^","gary: Whose hats."],
 ["!do gary wrench","*GARY tightens one bolt. Every tap in the house turns on.","brick: Bro, undo that, bro.","*GARY loosens it. The lights go off. ^^"],
 ["!do brick gag","*BRICK opens a cabinet under the sink. Closes it. Opens it again, to be sure.","brick: Bro, something in there has a little bed, bro."]];
/* what people are holding while they talk, by place. Picked when a scene starts. */
LE.HOLDS={gutter:['beer','beer','cup'],diner:['cup','food','cup'],gas:['slushie','slushie','food'],lot:['slushie','phone'],kitchen:['cup','food'],living:['cup','phone'],basement:['phone','cup'],dispensary:['rig','cup'],stand:['food'],cage:['cup'],laundry:['phone'],van:['rig','cup'],hall:['clip'],hoa:['clip','cup'],church:[],cemetery:[],pier:['beer'],lantern:['beer','rig'],data:['phone'],restroom:['phone'],house:['wrench']};
LE.HOLD_OWN={june:['clip','clip','cup'],volt:['phone','phone'],trish:['cup','cup'],brick:['wrench','beer','rig'],vern:['slushie'],zeke:['phone','cup'],glenn:['clip'],cache:['phone']};
})();
