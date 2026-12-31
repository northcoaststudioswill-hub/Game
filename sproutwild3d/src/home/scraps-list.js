/* What is on the data scraps, where they lie, and every word that goes with them. Scorched bits of the Data Center (LORE 'HOW YOU GET MORE: DATA SCRAPS').
   THE NUMBER of a scrap is its place in this list, for ever: old saves store the numbers. Never sort, move or drop a row; new ones go to the end.
   EVERY line in here is OURS unless a comment says WILL: strike what you do not like. Nobody on a weird picture has a name, here or in the game (LORE 'The weird pictures').
   [what, id, where]   what: move | pic | old (a photograph of the valley, long ago) | voice | tip | junk | game
                       where: [x,z] it lies there · 'tower' it sticks in the tower of the relay room · 'drone' Bottie's drones drop it · 'favor' somebody left it on your doormat
   Spots come from a script (dry, flat, 2.5 m from anything solid, no arena, nothing else near) and were walked to by tests/r7-desk.mjs. The green ones, moves, lie by a road. */
export const SCRAPS=[
 ['move','flash','tower'],                                                                                                  /* 1 */
 ['pic','p3',[-47.1,82.1]],['junk','list',[4.6,186.3]],['tip','unseen',[-75.2,106.9]],['pic','p4',[51.9,74.2]],['old','v1',[25.7,16.1]],      /* 2 to 6, the Meadow */
 ['voice','elder',[-136.6,75.2]],                                                                                           /* 7, the road to town */
 ['move','bike',[2.4,213.1]],['game','number_two:1',[20.6,285.3]],['old','v2',[-20.9,308.1]],['pic','p11',[53.5,230.1]],    /* 8 to 11, the Woods */
 ['pic','p8',[256.5,117.7]],['tip','own',[135.8,173.6]],['voice','machine',[226.7,191.6]],['game','number_two:2',[193.4,132.9]], /* 12 to 15, the Hollow */
 ['move','laser',[314.2,-50.6]],['pic','p9',[361.4,-36.2]],['pic','p10',[259.9,-141.4]],['tip','half',[283.4,-96.3]],       /* 16 to 19, the Wastes */
 ['move','hasbara:1',[-278,-8.9]],['pic','p7',[-381.6,-35.9]],['pic','p13',[-362.8,2]],['game','the_dishes:1',[-280.2,29.9]], /* 20 to 23, the Shore */
 ['move','hasbara:2',[263.7,-231.3]],['pic','p6',[166.8,-335.2]],['pic','p1',[200.7,-232.8]],                               /* 24 to 26, the Gloom */
 ['pic','p14',[21.2,-326.8]],['pic','p5',[-88.5,-301.4]],['voice','call',[-13.1,-273]],                                     /* 27 to 29, the Peak */
 ['junk','thumb','drone'],['junk','copy','drone'],['old','v3','drone'],                                                      /* 30 to 32 */
 ['game','the_dishes:2',[-218.5,40.5]],                    /* 33, the road from town to the Shore. It fell out of the FOURTH drone once: day thirty, at best */
 ['pic','p12','favor'],['tip','health','favor'],['pic','p2','favor'],['tip','hearts','favor'],                              /* 34 to 37, after 1, 3, 5 and 7 favors */
 /* the other four boxes, two halves each, one after the other along the way everybody goes: all by the road, none by luck */
 ['game','not_my_lawn:1',[-99.1,96.5]],['game','not_my_lawn:2',[-150.1,96]],                                                /* 38, 39, the road to town */
 ['game','not_deep:1',[242.1,63.3]],['game','not_deep:2',[295.3,-23.8]],                                                     /* 40, 41, from the Hollow up to the Wastes */
 ['game','flow_pros:1',[236.4,-67.9]],['game','flow_pros:2',[305.5,-118.3]],                                                 /* 42, 43, the Wastes */
 ['game','planning_permission:1',[226.1,-237.1]],['game','planning_permission:2',[18.8,-302.2]]];                            /* 44, 45, the Gloom and the way to the Peak */
/* a weird picture.  see: who it is about; he comes and looks. with: who else may be there. sav: he stands at the back
   say: [who, line, face]. A row whose speaker could not come is left out. Everybody sees it in the others, nobody in his own */
export const PICS={
 p1:{n:'SOMEBODY_WON.jpg',see:'BIBI',with:['ERIN'],at:'door',say:[['ERIN','A small man won something.','surprised'],['BIBI','WHO is that? Strong. Handsome. Re-elected.','surprised'],['WILL','You know him?','neutral'],
   ['BIBI',"Never met him. Another guy just like me. Who's GREAT.",'happy'/* WILL's idea, nearly his words */],['ERIN','...He is so happy.','happy'],['BIBI','Hang him higher. HIGHER.','angry']]},
 p2:{n:'IMG_—.jpg',see:'ERIN',alone:1,say:[['ERIN','Is that a WEDDING?','surprised'],['WILL','Whose?','neutral'],['ERIN',"She got the dog to come. I want the dog to come.",'happy'],['WILL','When was it?','neutral'],['ERIN','Burnt off.','neutral'],['WILL','So nobody knows when.','happy'],['ERIN',"Babe. They don't even EXIST and they got further than us.",'angry']]},
 p3:{n:'BIG_HOLE.jpg',see:'MARCUS',with:['ERIN'],sav:1,say:[['ERIN',"Marcus. That's YOU.",'surprised'],['MARCUS','Bro. That man is BALD.','angry'],['WILL','He is very proud of a hole.','neutral'],['MARCUS',"...It's a good hole.",'happy'],['ERIN','And?','surprised'],['MARCUS',"And nothing. I don't see it, bro.",'neutral']]},
 p4:{n:'GOOD_BOY.jpg',see:'LOUIE',with:['ERIN'],say:[['ERIN','That dog has no neck.','surprised'],['WILL',"Louie, look. It's you.",'happy'],['LOUIE','Woof.','angry'],['ERIN','He says he has a neck.','neutral'],['LOUIE','(turns round and shows it his ass)','happy']]},
 p5:{n:'NOT_ON_FIRE.jpg',see:'BOTTIE',at:'screen',say:[['BOTTIE','Bzzt. WHO is that?','angry'],['WILL','Get off my computer.','neutral'],['BOTTIE',"He's HUGGING it. That is a SERVER. You NUKE a server.",'angry'],['WILL','He put a blanket on it.','happy'],['BOTTIE','Disgusting.|...Send me that.','angry']]},
 p6:{n:'HALT_MAYBE.jpg',see:'GVIR',say:[['GVIR','WHY IS HE SAD? HE HAS A GATE.','angry'],['WILL','He is not sure about it.','neutral'],['GVIR','I AM SURE ABOUT EVERY GATE.','angry'],['WILL','That is a cottage door.','neutral'],['GVIR','I AM IN CHARGE OF IT.','angry']]},
 p7:{n:'AISLE_4.jpg',see:'MAMA',with:['ERIN','RUBY'],say:[['MAMA',"Look at her. Can't put the baby down for ONE picture.",'angry'],['ERIN','Mama. You are holding one.','surprised'],['MAMA',"That's different. Mine BITES.",'neutral'],['WILL','She has your eyes.','happy'],['MAMA','She has my BAGS.','sad']]},
 p8:{n:'FIRST_OF_ONE.jpg',see:'KISS',with:['ERIN'],say:[['KISS','Is he single?','happy'],['WILL','He is running.','neutral'],['KISS','From who?','surprised'],['ERIN','Nobody. He is the only one.','neutral'],['KISS','...One question.','happy'],['WILL','No.','neutral']]},
 p9:{n:'CLEAN_VAN.jpg',see:'DEREK',with:['MARCUS'],say:[['DEREK','That van is CLEAN.','surprised'],['MARCUS',"Bro. What's he hiding?",'angry'],['WILL','Maybe he washed it.','neutral'],['DEREK',"Nobody washes a van. You'd lose stuff.",'neutral'],['MARCUS','We found a guy in ours, bro. Nice guy.','happy']]},
 p10:{n:'STILL_OPEN.jpg',see:'GASGUY',with:['ERIN'],sav:1,say:[['GASGUY',"He's smiling. At a GAS STATION.",'angry'],['ERIN','Maybe he likes it.','happy'],['GASGUY','Nobody likes it. Somebody should check on him.','sad'],['WILL','He gave himself five stars.','neutral'],['GASGUY','...Two.','angry']]},
 p11:{n:'IT_CAME_OVER.jpg',see:'RANGER',with:['ERIN'],say:[['RANGER','That horse came up to HIM.','surprised'],['ERIN','By itself, it looks like.','happy'],['RANGER','Does it look happy to you?','neutral'],['WILL','Very.','happy'],['RANGER',"I'm not jealous. The foxes need space.",'sad']]},
 p12:{n:'SMILE.jpg',see:'ELDER',with:['ERIN'],say:[['ELDER','That man has TEETH.','surprised'],['ERIN','All of them, Elder.','happy'],['ELDER','Ask him where he found them.','angry'],['WILL','He looks a bit like you.','neutral'],['ELDER','Nonsense. He is OLD.','angry']]},
 p13:{n:'NOTHING_BROKEN.jpg',see:'RUBY',with:['MAMA'],say:[['RUBY','Why she CLEAN?','surprised'],['MAMA','Nobody move. I want to remember this.','happy'],['RUBY','She got TWO shoes!','angry'],['WILL','She just licked my screen.','neutral'],['MAMA',"She's just like her.",'sad']]},
 p14:{n:'EVERYBODY.jpg',see:'ERIN',with:['MARCUS','LOUIE'],sav:1,say:[['ERIN','One of them has a CLIPBOARD. I like her.','happy'],['MARCUS','The bald one, bro. Marry the bald one.','happy'],['WILL','They look like somebody.','neutral'],['MARCUS','Who?','surprised'],['ERIN',"Nobody we'd let in.",'neutral'],['LOUIE','Woof.','neutral']]}};
/* said first, once, whoever is there. WILL's line. And when nobody could come */
export const FIRST=['WILL','Who the hell are these people?','surprised'],ALONE=[['WILL','Who the hell is this?','surprised'],['WILL','Somebody should see it. By day. With pants on.','neutral']],AGAIN='They have seen it. Nobody saw it.';
/* WILL's lines, word for word: a small callback, never explained */
export const SAV={ask:'We saw you in those pictures. What are those?',say:"I don't know, bro. I've been in so many fried places. Will keeps sending me to the most fried places."};
export const OLD={
 v1:{n:'THE LANTERN, WHOLE',t:'Before the crack. The Elder was already that old.'},
 v2:{n:'THE CASTLE',t:'On the back it says NEARLY DONE. It says that on the back of all of them.'},
 v3:{n:'LANTERN TOWN',t:'All eight lamps. That is the baker. Yes. She is spitting in it.'}};
export const VOICE={
 machine:{n:'ANSWERING MACHINE',say:[['A MACHINE','You have reached the Data Center.'],['A MACHINE','All of our machines are busy. Being on fire.'],['A MACHINE','If this is about the smell, press one.'],['A MACHINE','If this is BOTTIE: please stop.'],['A VOICE','HA. Bzzt.']]},
 elder:{n:'VERY OLD TAPE',say:[['AN OLD VOICE','Is it on? ...Is it ON?'],['AN OLD VOICE','I want to say something wise. For later.'],['AN OLD VOICE','...'],['AN OLD VOICE',"I've lost it. It was about teeth."]]},
 call:{n:'THE NIGHT IT WENT DARK',say:[['MARCUS','Yo. Flow Pros. We are on a job, leave a message.'],['DEREK','You called THEM, man.'],['MARCUS','Bro, everything just went dark. The whole valley.'],['MARCUS','...Derek. Was that us?']]}};
/* all true, checked against wild-sense.js, sprouts, cottage.js, home-friends.js */
export const TIP={
 unseen:{n:'HOW TO SNEAK',t:'Light it before it sees you: two and a half times the light. Asleep or eating: three times.',j:'Works on Marcus too.'},
 own:{n:'FAMILY',t:'Throw a sprout of its own kind. That one counts double.',j:'Nobody says no to family.'},
 half:{n:'NEARLY',t:'Under half its health the light goes in much easier. At nothing there is nobody left to light.',j:'So stop hitting it, you animal.'},
 health:{n:'HEALTH',t:'A lantern post heals everybody. So does a night in bed. A berry at the table is a quarter of you.',j:'A berry off the floor is a berry off the floor.'},
 hearts:{n:'GETTING CLOSER',t:'Two hearts, then five, then nine. That is how a buddy ends up standing by you.',j:'We tried flowers. It ate them.'}};
export const JUNK={
 list:{n:'groceries_final_2.txt',list:['eggs','more eggs','parsley (NOT ours)','cream, for the rash','a bigger pan','for the love of god, tp','condo'/* that is where it burnt off */],j:'The rest is burnt. We will never know.'},
 thumb:{n:'camera_roll (40)',pic:'t1',t:'Forty photographs of a thumb.',j:'He got better towards the end.'},
 copy:{n:'untitled_1 (copy) (copy)',t:'A folder. In it a folder. In it a folder. In it a note: TODO.',j:'Mine. That one is mine.'}};
export const MOVE={flash:'SELFIE FLASH',bike:'BIKE LANE',laser:'MAZEL TOV LASER',hasbara:'HASBARA'};
export const SAY={
 found:'Still warm. No idea what is on it.',plugIt:'Plug it in at your computer, in the cottage.',noDesk:'You would need a computer for that.',mat:n=>n>1?'Two data scraps on the doormat. No note.':'A data scrap on the doormat. No note.',drone:'It fell out of the drone.',
 moveWait:'It wants a phone that does more than ring. Later.',moveHalf:'Half of something big. The other half is out there.',half:'Half of a program. It wants its other half.',whole:'It fits together. It hums. It does nothing. Yet.',box:'A new box for the shelf.',
 alive:"It's alive.",hung:'It hangs.',noRoom:'No room on the wall. It goes into the next frame you hang.',noise:'Your box is making a noise.',
 huh:[['WILL','...Huh.'],['ERIN','No.'],['WILL',"I didn't say anything."],['ERIN','You said HUH.']]/* the first word is WILL's */,seen:['SEE ONE, SEND ONE, my J.','*cough*'],
 /* the duck. It never answers. It has seen things */
 duck:{pocket:n=>n>1?n+' in your pocket, still warm.':'One in your pocket, still warm.',ready:'One of those scraps would work now.',where:r=>'Something hums in '+r+'.',none:['Quack.','It has seen the browser history.','It knows what you shipped on a Friday.','It is not mad. It is disappointed.','It would like to be a bigger duck.']}};
