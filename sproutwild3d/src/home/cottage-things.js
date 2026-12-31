/* What can stand in the cottage, and every word that is said in there. Every line below is OURS unless it says otherwise: strike what you do not like.
   k name · n on the list · t under it · cost · w,d metres (width, depth) · h how high it is solid (under .5: Will walks up on it, unless stiff) · wall: hangs · flat: lies under everything, stops nobody
   max how many · learn(c): may it be on the list (c: save.d.cottage) · kinds: TURN goes through them first · use: the word on USE */
export const WALLH=[1.35,1.95];
export const THINGS=[
 {k:'frame',n:'PICTURE FRAME',t:'A face you know, as it looked that day.',cost:{wood:1,petal:3},w:.5,d:.08,h:0,wall:1,max:12,use:'Picture'},
 {k:'bed',n:'THE BIG BED',t:'For two. And a dog. And whoever.',cost:{wood:12,fiber:8},w:1.9,d:2.1,h:.42,max:1,use:'Sleep'},
 {k:'table',n:'TABLE, TWO CHAIRS',t:'Three legs and an IOU.',cost:{wood:8},w:1.25,d:2,h:.76,max:1,use:'Sit and eat'},
 {k:'lamp',n:'MUSHROOM LAMP',t:'Warm under the hat. Do not lick it.',cost:{wood:2,fiber:2},w:.5,d:.5,h:.62,max:4,use:'Lamp'},
 {k:'rug',n:'RUG',t:'Four patterns. One dog. You will see.',cost:{fiber:6},w:2.5,d:1.75,h:0,flat:1,kinds:4,max:2,use:''},
 {k:'couch',n:'THE COUCH',t:'Orange. Sags in the middle, like everybody.',cost:{wood:10,fiber:8},w:2.25,d:1,h:.44,stiff:1,max:1,use:'Sit',learn:c=>!!c.marcus},
 {k:'basket',n:"LOUIE'S BASKET",t:'He picked it. He will not sleep in it.',cost:{wood:3,fiber:5},w:1,d:.75,h:.2,max:1,use:'Louie',learn:c=>!!c.dog},
 {k:'throne',n:'THE THINKING CHAIR',t:'A toilet. In the living room. Flow Pros on the tank.',cost:{stone:8,ingot:1},w:.75,d:1,h:.46,stiff:1,max:1,use:'Think',learn:(c,d)=>d.res.ingot>0||!!c.iron},
 /* not on the list: they are there from the first minute */
 {k:'mattress',n:'MATTRESS',cost:{},w:1.75,d:2,h:.2,max:1,use:'Sleep',free:1},
 {k:'crate',n:'CRATE',cost:{},w:.75,d:.75,h:.5,max:1,use:'Crate',free:1},
 {k:'box',n:'THE BOX',cost:{},w:.75,d:.75,h:.6,max:1,use:'The box',free:1,still:1}];
export const T={};for(const t of THINGS)T[t.k]=t;
/* how it is on the first day. quarter metres from the middle of the room, quarter turns (0: front to the south) */
export const START=[['mattress',-11,0,0],['crate',12,7,0],['box',9,-9,0]];
export const SAY={
 first:[['ERIN',"It's bigger inside."],['WILL','Works on my machine.'],['ERIN',"It's a barn with a pillow."]],
 frame:'Erin gives you an empty frame. ',
 duck:[['WILL','...I packed the duck.'],['ERIN','You packed the DUCK.']],duckAlone:[['WILL','...I packed the duck.'],['WILL','JUST the duck.']],
 boxAgain:['The rest of it is under the valley somewhere.','It still smells like the office.','The duck says nothing. The duck knows.'],
 door:'The door has to open',here:'Something is already here',desk:'That is where the computer goes',nobody:n=>'Then nobody gets to the '+n,full:"That's a lot of furniture, bro",wall:'No room on that wall',
 slat:'That was a feature, not a bug.'/* his line */,slatFixed:'Somebody fixed the bed. Badly.',
 couch:'It was the couch.',couchNot:'...That was not the couch.',
 crate:['A mug. Yesterday is still in it.','There is a sprout under it. It asks for privacy.','A crate. It is what we have for a kitchen.'],
 throne:['...','Deployed.','I do my best work here.','Merge conflict.'],
 berry:'You eat a berry sitting down, like a king.',noBerry:'You sit at the table. There is nothing on it you should eat.',
 louieBed:'He is in your bed. The basket is decoration.',
 /* ERIN: one line for each new thing, once */
 new:{bed:'Finally. My back has filed a complaint.',table:'Why is it on a NOTE?',lamp:'Does it smell like feet to you?',rug:'Lovely. The dog has seen it.',couch:'Three buddies on it and I get the floor.',basket:"He's going to sleep on my face anyway.",throne:'You put it HERE.',frame:'Hang one of me. With clothes on.'},
 newWill:{throne:'Open plan.'},
 erin:['I counted the beams. One of them is lying.','Who ate the pillow?','HR has a file on this floor.','It is raining and I live indoors. Look at us.'],
 marcusFirst:[['MARCUS',"Bro. Where's the couch?"],['WILL','There is no couch.'],['MARCUS','A house with no couch is a shed, bro. Build a couch.']],
 marcusCouch:[["Bro. Nice couch. I've had worse."],['I left a dent in it for you, bro.'],['Is it supposed to be warm, bro?']],
 marcus:[['You sleep in the same bed? Before the WEDDING?'],['Smells like dog and commitment in here.'],['I touched something wet. Do not look for it.'],["Bro, what's in the box? Is it money?"]],
 marcusThrone:[['Flow Pros put that in. Do not flush twice.']]};
