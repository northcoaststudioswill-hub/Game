> NEWER THAN THIS PAGE (Will, Dec 31, evening; LORE.md 'Will's phone'): TRANSFER BUDDIES BY PHONE is a must: its own app BUDDIES, two taps, anywhere outside a fight.
> It belongs to the phone job and comes before KNOCKOUT, LANTERN BAY and the camera. The van also drives now (G.van from `home/life-van.js`, built elsewhere): calls may come from it moving.

# WILL'S PHONE

Design plus a working prototype in `/home/user/Game-phone/sproutwild3d` (section 13 says what is real). Obeys LORE.md "Will's phone" in its NEW form: **the phone is a thing of its own next to the pause menu.** The pause menu stays exactly as it is.
Where lines come from: **SO** = See One, Send One (file), **RB** = roster bible, **3D** = already in this game, **2D** = Will's 2D game. Everything else is **ours** and Will may strike it. Corbin only asks for a kiss. **King Bibi is a parody of himself and has new lines** (Will, Dec 31): he has always already won, everything is temporary, every question is the next question. Short, certain, never aware of it. None of Mayor Glenn's lines or bits.
**ERIN IS WITH WILL.** Babe, honey, love: from her only to Will. Marcus is their friend; she teases him and writes him up, by name. The See One line where she says otherwise is not used. Checked in all of this and in the prototype.
**Not on the phone:** data scraps and what is on them (those go into the COMPUTER), the weird pictures, anybody or anything of Mistake Bay. Nobody writes or calls about them either.

## 0. In twelve lines
1. An old phone, cracked, held together with tape. Erin gives it back in the opening.
2. Its own button: **N** on keys (M is the map, P is pause, both stay), **D-pad up** on a pad, a small taped phone under your face on glass.
3. Will turns to you and takes it out. It turns over in the air, back first, and lands in your hand. 0.4 s.
4. **Held upright, his eyes look at you over the top edge.** Held sideways, his phone lies sideways too and he stands beside it. On a TV it stands up for the home page and lies down for the map and for calls.
5. Home page: clock, day, weather, reminders, big round icons, a bar of tabs.
6. Seven apps: MAP, PEOPLE, TODAY, KNOCKOUT, LANTERN BAY, CHAT, CAMERA. Nothing from the pause menu is in there except the map, and that is the same page, not a copy.
7. Without a signal: MAP, PEOPLE and TODAY work. The computer brings the rest.
8. **FaceTime:** two live pictures, him where he is, you where you stand. SEE ONE, SEND ONE: you hold a button, nobody tells you how long is good.
9. A ring is a small shaking phone at the edge. Nothing stops. Answer, let it ring, or **DODGE it: with the dodge roll.**
10. Chat is about what you really did. No message ever pops up; a small number on the button.
11. A call fills half the pixels of walking about, for some 17 more draw calls (section 13).
12. Never a chore: no battery, no bills, no replies you owe anybody.

---

## 1. How it comes up

| | what happens | time |
|---|---|---|
| 1 | Will turns to where YOU are (the camera hardly moves, so nobody gets seasick), hand goes to his pocket | 0 |
| 2 | it leaves his hand with its **back** to you: tape, a FLOW PROS sticker, the camera eye | .05 to .2 s |
| 3 | it turns over, grows, tilts past straight and settles. Click | .4 s |
| 4 | away: the same backwards | .23 s |
- **Upright (390 x 844):** the glass is 354 wide, his cap and eyes above it. He looks at the phone, then at you.
- **Sideways (844 x 390):** 648 x 358 of glass on the right, Will at the left, looking down at it.
- **TV (1280 x 720):** standing, 335 x 670, on the right; Will waist up on the left, thumbs moving. MAP and calls: it lies down (0.24 s, it really rolls over), 896 x 555 for the map, nearly the whole screen for a call.
- Four fingertips come round one edge, a thumb round the other, the tape sits on the frame, the cracks run over everything and move with nothing. They are drawn once.
- **Where the camera stands:** 14 directions are tried, starting from where it is, until nothing solid stands between. If all fail it stays where it is and he turns his back; the phone still works.
- **Sound:** a rubbery pick, a click when it settles. Ring: two notes and a pad rumble. No music of its own.
- The world goes on (scene mode: clock, wild ones and fights rest, people walk about behind him, Louie does what Louie does).
- **Not to be had** in a fight, BOND, water, air, a scene, a talk, a Guardian's event, a favor that holds you. The button is simply not there.

**Buttons.** Tap or A/Enter opens. LB and RB, or the tab bar: next app. B/Esc: back to the home page, once more: away. N or START: away from anywhere.
D-pad up is also "move one" in a fight and while bonded, and outside a fight when your buddy has something to do nearby. Then the moves win and the phone waits; the prototype checks it.
**The map keeps its own key.** M, SELECT and the pause menu open it full size in one press, as today. In the phone it is two (phone, map) and smaller: 320 pixels instead of 356 upright, 272 instead of 306 sideways, about 350 instead of 570 on a TV. The phone's map is there because a phone has a map, not to replace anything.

## 2. The home page
Top to bottom: signal and battery (the battery is a drawing), **the clock of the valley**, "Day 12 · Rain, under a dome", one silly line a day ("Feels like: feelings"), **REMINDERS** (at most three, most pressing first), the icons, the tabs.
Reminders are only real things: the goal, a call you missed, the favor you said yes to, what is being built and its timer, which Guardian is out today, supper, a store that is full. A tap opens TODAY.

## 3. The apps

| app | what is in it | what is NOT |
|---|---|---|
| **MAP** | the pause menu's own page inside the glass (`menu.host`). No travel from here: that needs a lit post | a second map |
| **PEOPLE** | everybody you have met, nearest first: face, how far, **where they really are and what their hands are doing** ("Being walked by six dogs, Verdant Meadow"), a green button to call. Read from `G.life.where` | hearts, levels, presents |
| **TODAY** | Sunkeep first: what goes up, timer, how many hands; stores and who works; what came in since you last looked. Then the goal, today's Guardian or big one, supper, your favor, missed calls | goals and tallies, they stay in the pause menu |
| **KNOCKOUT** | section 4 | |
| **LANTERN BAY** | section 5 | |
| **CHAT** | section 6. One thread. On top, pinned: the last patch note | |
| **CAMERA** | section 7 | |

**Who picks up.** Everybody can be called. Marcus, Derek, Erin, Mama, Sav, Gas Guy have real calls. The others answer with one line and it is over: Elder "has it upside down. You hear his knee." · Louie "watched it ring. Then he pissed on it." · Ranger "has no phone. He left you a note. You are standing on it." · Baker "If this is about the raisin, no." · Gym goer "Ninety-eight." "Ninety-nine." "Four." · King Bibi, a recording: "You have reached the King. He already agrees with himself. Next caller." · Bottie "YOU do not call HIM."
**Erin's file** stays where it is (the work board). What the phone shows of it: when somebody new comes home TODAY has one line from her: "ERIN, for the file: MAGMOSS. Warm. Sits on things."

## 4. KNOCKOUT: the real one, uncut, with the finishers
Will: "in the knockout games you bet on, the finishers being there would be sick." So it IS the original cartridge from See One, Send One (`hearthside/src/knockout.js`, 189 KB), pixels and all, two computers playing. Not the version in the other game, which has none of the big scenes. Not our 3D people. Nothing in it is softened.

**A fight** is one round, best watched, **27 to 41 seconds, half of them under 33** (measured, below): 1.5 s "ROUND 1", the fight, FINISH 'EM!, the finisher, the win pose with the winner's line. Tap: skip to the result. Put the phone away: it is fought to the end without you.
**On the page:** three fights a day, on from 20:00, bets open all day. Two heads, two odds, 5 / 10 / 25 petals. After the fight the row keeps one line: "MAMA by RUBY TEMPER TANTRUM. You: +14."

**Who:** the eight of the roster: WILL, ERIN, LOUIE, LIL BOTTIE, KING BIBI, CORBIN, MARCUS, MAMA. All live in our valley. Nobody of the townspeople has moves there.
**What you came for.** Two kinds, and both should come:

| | what | who has it |
|---|---|---|
| the big scene (full meter, a film of 4 to 6 s) | HASBARA · Erin's with Louie · NUKE THE DATA CENTER · WAR CRIMINAL with everything in it, the cyborg and the city too · THE FINAL BET · RUBY TEMPER TANTRUM | Will, Erin, Bottie, King Bibi, Marcus, Mama. Louie's and Corbin's supers are moves, not films |
| the finisher (after FINISH 'EM!) | SELFIE-ALITY, FLUSH-ALITY, NAPTIME-ALITY, FILIBUSTER-ALITY and the rest | all eight |

**How they are made likely.** Three small rules on top of the game's own computer player at its best setting, nothing in the fight is faked:
1. both start with 70 health and 40 meter, one round;
2. the first time somebody drops under 46 health and no film has run yet, BOTH meters fill. Whoever finds the opening first gets to fire;
3. at FINISH 'EM! the winner's computer already presses the button by itself.

**Measured** with the original file without a screen in node, 840 fights, 30 a pair: a big scene in **95 %**, two or more in 49 %, a finisher in **91 %**, neither in 1 %, never a draw. (As it comes, best of three: 105 s a fight.)

**The odds** are 0.92 over the measured share of wins, never under 1.10 or over 6. With these rules, wins on average: ERIN 73 %, MARCUS 58, KING BIBI 54, MAMA 53, CORBIN 48, BOTTIE 46, WILL 44, LOUIE 24. The best dog in the valley is the worst bet. 30 fights a pair is good to about 9 points either way; for the real table run 200 a pair once (`desk/phone/ko.mjs`, about four minutes) and keep it as 28 numbers. The old table does not fit: that was another version of the file and best of three.
In the long run you lose 8 petals of 100. One bet a fight, 25 at most: 75 a day can go in.

**Around it:** Marcus writes after a lost bet: "should have asked me. J" (SO extras.js). You may bet on yourself, and against yourself. If you win that one, everybody knows.

**How the code gets in**
- Its own file `phone-ko-cart.js`: the original, packed (74 KB zipped, about 98 KB as text in our one HTML file), unpacked and started only when the app is opened for the first time, thrown away when the phone goes back in the pocket. Nobody who never opens it pays more than those 98 KB.
- It already asks for everything from outside: a canvas, `snd`, `noise`, `keys`, `pressed`. We give it a canvas of 240 pixels width and as high as the glass allows, drawn large with hard pixels, 30 pictures a second; no keys at all, so nobody can pause or pick; `snd` and `noise` go through the game's own sound at a third, off with one button on the page, off anyway when the phone is on silent.
- **Cut or never reached:** title, menus, tower, trials, survival, training, two players, opening film, music (`musTick`), its own save (`ncko-v1`: `localStorage` is replaced by an object that forgets), the cartridge label at the end of the file. The app only calls `startMatch`, sets both to computers and calls `update` and `draw`.
- **One bug in the original, found while measuring:** about 1 fight in 280 throws an error when a fighter counts as attacking without a move (in `ai` and in `case'atk'`). Two guards of one line each. Without them the picture would simply stop.
- **The man with the blond hair in WAR CRIMINAL has no name, and must have none in the code either.** On screen he never had one. In the file a variable, a sprite id, an outline entry and three comments carry one: at the copy they become `SERVANT`, `servant` and "the King's Servant". The build must fail if the old name turns up as a word anywhere in our files; one line in `tools/build.mjs`. His line stays: "BEAUTIFUL. WE'LL BUILD A RESORT." (SO) Ben Gvir stays as he is there.

**BUILT** (`phone-knockout.js` the card and the bets, `phone-knockout-cart.js` the fights, `tests/r7-knockout.mjs`). Where it differs from the plan above:
- Three fights a day out of the eight, nobody twice in an evening, the closest pair last. Bets all day, fights from 20:00 to half past five. WATCH or RESULT. LAST NIGHT's main event can be watched again at any hour, so there is always something to see.
- A fight is its seed. It is fought once without a picture, booked and paid BEFORE the first punch is shown; watching it is the same fight again. So a phone put away, a save or a flat battery changes nothing, and nothing fights behind the phone.
- Bets of an evening he slept through wait in the app ("WHILE YOU SLEPT"). A tap on a head: 5, 10, 25, off. You always keep ten petals. The house is Marcus.
- Not packed: 150 KB of source, about 130 KB in the one file. It costs no time until the app is opened, about 15 ms then.
- Measured again, 42,000 fights, 1500 a pair: 33 s in the middle (26 to 41, the longest 61), a big scene in 99.98 %, two or more in 87 %, a finisher in 92 %, a draw in 1 of 8000. Wins: ERIN 76 %, MARCUS 57, MAMA 51, KING BIBI 50, CORBIN 48, BOTTIE 47, WILL 45, LOUIE 26. ERIN against LOUIE (89 %) is never on the card. The best bet there is pays back less than you put in.
- Three things mended in the original, not two: the attack without a move (twice), and one fight in a hundred that never ended, because a throw cut short by a big scene left the other one hanging in the air.
- A long line in a balloon takes two rows, a stage line under the VS picture no longer lies on the second balloon. Everything else is as it was.

## 5. LANTERN BAY, "you want it? somebody died with it"
The shop for Sunkeep. What it sells, what it costs and when you learn it: `desk/decor.md`. This page only says how it is sold.
- A listing: name, seller, one honest sentence, price in petals, ONE review, ORDER. Twelve things at a time: what you know, plus one odd thing a day (decor.md's "Pip's counter").
- **Before the signal** Pip's stall keeps the first nine and sells them face to face.
- Sellers: PIP (everything is "pre-loved"), SAV ("Great bones."), THE LAMPLIGHTER (too personal), MARCUS ("used once. by six dogs"), CORBIN (one listing, for ever: "Can I get a kiss?"). Reviews: Gas Guy always two stars, Erin always one word too honest, Derek always five.
- **The delivery you see:** (a) small things: two sprouts under a parcel, 12 s, one of them inside it; (b) big things: **Derek on foot, because the van is dead.** He comes in at the east gate with a bathtub on his back. "...Sign here." You sign. It is his hand. (c) After dark: it lies there. Louie has signed.
- Clothes: the head of the page has room for a second tab. Not built, not hinted at.

| listing | seller says | review |
|---|---|---|
| PLASTIC FLAMINGO, 6 | "Pre-loved. Do not ask by who." | GAS GUY ★★ "It is pink. I ordered pink. Two stars." |
| TOILET WITH FLOWERS, 6 | "One owner. Great bones. Sits four seasons." | MARCUS ★★★★★ "did not know about the flowers. five stars" |
| GNOME, TROUSERS DOWN, 10 | "He faces you. He always faces you." | ERIN ★ "He was in the bath." |
| THE BLOB LAMP, 12 | "I made this so somebody would sit with me." | DEREK ★★★★★ "...yeah." |
| KISSING BOOTH, 30 | "Can I get a kiss?" | GAS GUY ★★ "Queue of one. Wet." |
| NO PISSING sign, 1 | "Barely used. Never obeyed." | LOUIE ★★★★★ (a paw) |
| WILL, HEROIC, 60 | "I made the jaw myself bro" | ERIN ★★★ "Who is that?" |
| THE GREAT STAMP, 90 | "Belonged to somebody bigger." | THORNBACK ★★★★ "...I wondered where that went." |

## 6. CHAT
**Rules.** Four to eight messages a game day (14 minutes), at least 40 s apart, never while you fight, talk, or are in a scene. Every one has a cause; the table names it. The cause must be younger than two minutes, else it is dropped: no old news. A line is said once, then rests for ten game days. If nothing happened there is one line of small talk a day. Forty are kept.
**How you notice.** The number on the button goes up and the small phone gives one shake. That is all. No banner, no card, no sound but one tick. If you never look, nothing is lost.
**Answering:** you cannot. Will answers by himself now and then, always a bit too late.

| # | who | text | cause |
|---|---|---|---|
| 1 | MARCUS | bro / bro / BRO (SO phone.js) | missed call |
| 2 | MARCUS | dodging me?? J behavior (SO phone.js) | dodge roll while it rings |
| 3 | MARCUS | why did ur dog answer / he looked at me like i owe him money (SO phone.js) | dodged, Louie near |
| 4 | MARCUS | saw u get folded by a mushroom. from HERE. thats how big it was | faint, beaten by a mushroom kind |
| 5 | GASGUY | You fell over in the Meadow. Good height. Two stars. | any faint |
| 6 | ERIN | Are you alive. Yes or no. Do not send a picture. | faint, second in a day |
| 7 | MAMA | who gave ruby a whistle. i will find out | Mama seen today |
| 8 | MARCUS | i would have won that. i was busy | battleEnd lost |
| 9 | DEREK | ... | anything, once a day |
| 10 | DEREK | that was a lot of dots. sorry. thumb | one day after three of number 9 |
| 11 | KISS | Can I get a kiss? (RB) | whenever. To everybody |
| 12 | KISS | Can I get a kiss? (RB) | again. To Marcus only. Wrong thread |
| 13 | SAV | Hydrate. (SO sav.js) | 60 s in the Wastes |
| 14 | SAV | Just saw you talk to a bush for a minute. You good? For real? | sneaking in one bush 30 s |
| 15 | ERIN | There is a new one on my doorstep. It has no name and it has eaten the doorstep. | joined, sent home |
| 16 | ERIN | I filed it under "loud". | joined, an Air or Spark kind |
| 17 | MARCUS | why is there a WARM ROCK in my chair. ... never mind. nobody move it | MAGMOSS home |
| 18 | PIP | you owe me one petal for looking | left the stall without buying |
| 19 | PIP | the elder says i cant text ass until im taller. ass | small talk |
| 20 | ELDER | HOW DO I MAKE THE LETTERS SMALL | small talk, first |
| 21 | ELDER | HELLO | an hour later |
| 22 | ELDER | THEY WERE NEVER SMALL | a day later |
| 23 | BAKER | One pie is missing. I know the dog. I know the TEETH. | ask "pies" on |
| 24 | LAMPER | Eight lamps on. Zero thank yous. | dusk, you in town |
| 25 | LAMPER | Somebody thanked me. I had to sit down. | you talked to him tonight |
| 26 | HATS | who wants a hat that was a sock | first Sigil, small talk |
| 27 | GYM | leg day. every day. i only have the two | morning |
| 28 | GYM | A sprout just lapped me. It was CARRYING something. | near the shore road |
| 29 | GASGUY | Group chat. Two stars. | first day of signal |
| 30 | GASGUY | It got worse. | ten messages later |
| 31 | SCOUT | PAGE NINE UPDATE. do not eat lunch | new field note |
| 32 | SCOUT | it winked at me. from BOTH ends | a big one seen |
| 33 | MARCUS | u rode a FISH? without ME? | first SWIM bond |
| 34 | MARCUS | saw u inside the dog again. is it nice in there | bond, near him |
| 35 | ERIN | Wipe your feet when you come out of an animal. | unbond at Sunkeep |
| 36 | WILL | That was a feature, not a bug. (3D) | after 34 or 35 |
| 37 | MARCUS | nice sawmill. who did the pipes | built sawmill |
| 38 | DEREK | it has no pipes | after 37 |
| 39 | MARCUS | exactly bro. SUSPICIOUS | after 38 |
| 40 | ERIN | Cottage is up! We have a door! Marcus found the door. With his face. | built cottage |
| 41 | MARCUS | we should NAME the crop plot. i vote marcus | built plot |
| 42 | ERIN | Water the beds before noon pls (SO phone.js) | morning, she is at the beds |
| 43 | ERIN | Somebody watered the parsley. The parsley is DEAD. | noon, day after |
| 44 | MARCUS | what parsley | after 43 |
| 45 | MARCUS | STONE GUY IS LIT. dabs at mine. mine is a chair | Stonesquire lit |
| 46 | MARCUS | bro the snake said hi to me. i said hi back. longest hi of my life | Pythorn lit |
| 47 | ERIN | He just walked past the window. The WHOLE window. For a while. | Pythorn's day out |
| 48 | MAMA | the pig with flowers let ruby ride him. she bit him. he said thank you | Bloomboar's day out |
| 49 | RANGER | (a photo of his boot) | small talk |
| 50 | RANGER | Wrong button. Woods are fine. | after 49 |
| 51 | SAV | Dome is down. Natural light! Prices are UP. | domeDown |
| 52 | GASGUY | Sky is back. Bit much. Two stars. | domeDown |
| 53 | BOTTIE | hi this is erin. send your password gang | first hack |
| 54 | ERIN | That is not me. I would not say gang. | after 53 |
| 55 | BOTTIE | hi this is ALSO erin | after 54 |
| 56 | BOTTIE | nobody liked my post. it was about you. so that tracks | Bottie ignored in the field |
| 57 | RUBY | jjjjjjjjjjjjjjjjjjjjj | Mama's phone, no cause |
| 58 | MARCUS | see. even RUBY says ur a j | after 57 |
| 59 | THORN | ...I sat on something flat. It is ringing. Is it yours? | climbed him today |
| 60 | ERIN | Supper. Bring a clean shirt. Any shirt. A shirt. | supper day, 17:30 |
| 61 | BIBI | I have joined this chat. The chat is now safe. | two days after the signal |
| 62 | MARCUS | bro who added him | after 61 |
| 63 | BIBI | Next question. | after 62 |
| 64 | BIBI | The results are in. I won. Voting starts tomorrow. | small talk |
| 65 | BIBI | Supper is late. I have dissolved supper. New suppers in ninety days. | supper day, 19:10, you not there |
| 66 | BIBI | Today I lit a Guardian. The keeper was also present. | any Sigil after the first |
| 67 | BIBI | This message is temporary. | small talk. It never goes away: it stays at the top of the thread for good |

When somebody dies (`lostBuddy`): **nobody writes a joke.** One line, ERIN: "I saw. Come home." Then the thread rests until morning.

## 7. CAMERA and the pictures on the cottage wall
Cheap, because it is what the game does anyway: the picture is one drawn frame, kept small.
- Rear: what Will looks at. Front (one button): the selfie arm of a call. Everybody within 12 m turns to it and does something with their face (yard view does the same). Buddies push in.
- CLICK, white, a small print slides out of the phone. Kept: 12, 320 x 320, JPEG at .72, about 22 KB each. Full: the oldest one NOT hanging falls out. "Share" gives the full-size picture to the phone's own share sheet.
- Pictures from data scraps come out of the computer and hang in the same frames; they never pass through the phone.
- **In the cottage** (`house.md`) three frames can be bought. USE a frame: the twelve lie there, pick one. It hangs crooked; Louie looks at it for a while. If Bottie is in the picture he has signed it.
- Notes on the back, by Will, from what is in it: "Me and Marcus. He is holding in a fart. He is not holding it well."
- First thing to drop after Knockout's fights.

---

## 8. It grows with the story

| when | what the phone is |
|---|---|
| opening | Erin gives it back: "You dropped this the night we were called. So did everything else." Cracked right across. Bars: a red cross, SOS |
| until the computer | MAP, PEOPLE and TODAY work. KNOCKOUT, LANTERN BAY and CHAT are grey: "NO SIGNAL. Somebody nuked the Data Center." No calls. The button is there from the first minute, so it is known long before it is needed |
| **first fight** | **PA1R?** below |
| on the desk | Will lays it on the desk, cable in, bars climb one, two, three. It rattles with four days of messages from Marcus: they run past too fast to read, one stays: "bro r u ok". The long cracks are gone, the corner stays broken for ever: "I can fix code." |
| next calm minute | first call: Marcus and Derek in the van (call 1) |
| patches | pinned on top of CHAT, dark, his handwriting: "BOND v1.0. Fixed: keeper falls out of animal." The slip at the edge of the screen (decor.md 6.1) is the same text, once |
| dome down | everybody at once (call 25) |

**PA1R?, in the first fight.** When it gets tight (you under half, or 12 s in) the phone buzzes in his pocket: the picture jumps once. The button that will one day be BOND shakes; its label is wrong letters that keep changing: **P4?R, #A1R, ?!** The word BOND is nowhere yet: it is read for the first time on the patch. Beside it, torn like bad reception, white on black, no box: "NEW DEVICE F0UND: CUYAPUP. PA1R?" and the button for what you hold. The message stays 5 s, comes back in the next fight, never blocks anything.
Press it: his phone hand goes up, light, you are the pup for ten seconds, much too strong. At 8 s the edges of the picture come apart in strips; at 10 "C0NNECTION L0ST", you land on your backside, the phone smokes (the smoke of the van's bonnet, smaller). Will and the pup look at each other for one second too long. Will: "That was a feature, not a bug." (3D) He looks at the phone. "...I can fix that." Marcus: "Bro. You were INSIDE the dog."
All that is `ui-glitch.js`, one shader-free trick: the label's letters are swapped on a timer, the strips are the finished picture drawn again in six moved slices.

## 9. FACETIME

**When it may ring.** From the signal on. Quiet for 60 s, on foot, not at home in a menu, no fight, scene, Guardian's event, big one awake, favor that holds you, storm of pop-ups. At most one a game day (14 min), and never on two days running from the same person. After a missed one: two days of peace. After big things the next call is about them.
**The caller must really be there.** `G.life.where` picks the stage: van, sill, tub, chair, beds, Yukon, stall. If he stands closer than 25 m to you he calls anyway, that is call 3. While he is on the phone his body in the valley stands with a phone at his ear.
**It rings:** the taped phone at the edge of the screen, shaking, his face on it. Nothing stops, you go on walking. 9 s.
- **Answer:** the phone button (N, D-pad up, or tap it). It comes out the usual way, "Connecting...", there he is in under a second.
- **Ignore:** it stops. TODAY says he called. Once in four times Marcus writes "bro".
- **Dodge:** do a **dodge roll** while it rings. Will throws himself away from his own phone. "bro. BRO. dodging me?? J behavior". One in four: Louie answers, stares at Marcus, hangs up (SO phone.js). Three dodges: Marcus stands behind you. "...Bro." He was calling from there.
- Nothing is ever lost by not answering. Never a reward either.

**You call them** from PEOPLE. "Calling..." 1.9 s. They pick up in the middle of something. A call you made can be had once a day each; after that they are "busy": Marcus "bro im on the other line. with you. from before".

**The picture.** Upright: he on top (54 %), you below; the words in between, big, one bubble. Sideways and TV: he left (56 %), you right; the words along the bottom. Your half is the real place: rain, night, Louie pissing behind you, your buddy's face too close to the lens. The stick, or a thumb on your picture, **turns you round so you can show them where you are**; if there is something to see (a big one, Thornback, the dome) they say so.
The words go on by themselves at reading speed. A tap hurries. The red button, B or Esc hangs up at any time and nobody is hurt.

**SEE ONE, SEND ONE.** He torches, takes his, the cloud fills his picture and stays in it. Then "...send one.": Will leans the phone against something, both hands free, rig, torch. A big round button: **SEND ONE, hold.** The longer, the bigger. Nobody says how long.

| held | they say |
|---|---|
| not at all, 6 s | "...He froze." "He's not frozen. That's his FACE." |
| under .5 s | "That was a small one. I have seen Louie take a bigger one." |
| to about 2 s | "That's what I'm talking about." (SO phone.js) "Hoo. Okay. That's the one." (SO sesh.js) |
| longer | he folds in half, coughs twice, the picture is white. "BRO. He's gone. HE'S GONE. Derek, get the bucket." "Don't use the bucket." (3D) |
No meter, no score, no gain. Grown-ups only: never with Mama, Ruby, Pip, Scout, Bottie or the King; Sav lifts his water.

**J.** When he calls you one a stamp slams on to YOUR picture and stays three seconds.

**The callers' side** (each a small stage of its own, one drawn piece plus the people)

| who | where | what is alive in it |
|---|---|---|
| MARCUS + DEREK | the van from the dashboard | wheel, coloured bulbs, bucket, windows with the real hour outside, PEANUT's head between the seats, coming and going, hating. Smoke that stays |
| MARCUS | his chair, under six dogs | which dog has the phone |
| MARCUS + DEREK | the tub | steam or none, the water line cuts the lens |
| DEREK alone | van, 1 AM, one bulb | he breathes on the lens |
| ERIN | garden beds, held by a sprout | upside down for the first five seconds, a daisy going past |
| ERIN as HR | a table, a folder, a pencil | Marcus in the back trying to read it |
| MAMA | the Yukon, driver's seat | a shoe goes past. Then the other |
| RUBY | forehead, teeth, sand | the horizon turns all the way round |
| SAV | in front of the house nobody buys | the door behind him opens by itself. He shuts it with his foot |
| CORBIN | lips | lips |
| GAS GUY | folding chair, a view | he pans away from himself to rate you |
| BOTTIE | the tower, a ring light in each eye | your own picture gets dog ears |
| ELDER | the inside of an ear | hair |
| KING BIBI | a podium with a cloth over it. Under the cloth: an apple crate | a guard holds the lens and breathes. A second guard claps, one hand on the spear |

## 10. Twenty-eight calls
D = there is a dab in it. Quoted lines have their source, the rest is ours. Each 30 to 60 s, two or three small variations.

1. **THE VAN** (MARCUS, DEREK, D). *Built.* Lazy river round the whole valley. "The van does not drive." "It's a RIVER, Derek. The river drives US." You ask where the water comes from. "...Bro. You asked a follow-up question. You're a J for that." (SO) He cannot hang up. The phone slides off the dashboard. "The red one." "They're ALL red, bro."
2. **SIX DOGS** (MARCUS, D). "BRO. Look. LOOK. All six." (SO phone2.js) He is under them; you see one eye. Pitch: dog daycare, "Six dogs is basically staff already." (SO) DIESEL sits down. The picture goes black. Breathing. "That's Diesel. That's his whole ass, bro." He takes his through Diesel. DIESEL hangs up.
3. **EIGHT METRES** (MARCUS). He is standing right there, behind you, in your own picture. "Bro. Guess where I am." You can see him wave in both halves, a moment late in one. "...This app is INSANE."
4. **THE PARSLEY** (MARCUS). He holds the phone very high and his eyes are at peace. A sound. "I'm watering, bro." From far off, ERIN: "MARCUS." The rest of the call is sky, boot, sky, boot, and the pitch, out of breath.
5. **MARCOIN** (MARCUS, DEREK, D). "A coin. Like your coin. But mine. MARCOIN." (SO phone.js) He has carved one. Out of wood. It is sold out. Derek bought it. Derek wants to sell. The market collapses, live, on a dashboard.
6. **1 AM** (DEREK, D). "...Hey." (SO) Nine seconds of nothing. "...Can't sleep. The engine's humming. It's a good hum." (SO night.js) Eleven more. "There is no engine in it." You each take one. "...Good talk."
7. **HIS ASS CALLED YOU** (DEREK, MARCUS). Black. Cloth. Marcus, muffled: "...and he's a J. But he's OUR J." Pause. "Derek, your ass is glowing." You may hold the button: Will says "...hi." Marcus screams for as long as you hold.
8. **THE COLD TUB** (MARCUS, DEREK, D). No steam. Derek is blue. "It's medical, bro." "...I can't feel the van." The phone goes in. Legs. Bubbles in the shape of a business idea. Then a duck looks into the lens and hangs up.
9. **SUPPER** (ERIN, D). Upside down: a LEAF sprout is holding it. "Supper's at seven. It's seven." You: "Five minutes." "Babe. I can SEE you. You're in a field." Then she takes one, bigger than Marcus ever did, no cough, looks at you. "What."
10. **HUMAN RESOURCES** (ERIN). "HR is me." (RB) A folder. "There's a complaint about you. You wrote it. You meant Marcus. You signed the wrong line." You may take it back. It is in the file. (RB) So is taking it back.
11. **BEHIND YOU** (ERIN). She talks about the beds, so proud. Behind her LOUIE pisses along all three, slowly, looking into the lens. Button: **SAY IT / SAY NOTHING.** Say it: "LOUIE." He finishes first. Say nothing: "Why are you smiling." "...You look great." "I KNOW."
12. **UP SINCE FOUR** (MAMA). "I have been up since 4." It is five past. She only needs you to nod: USE nods. Nod in the wrong place: "WHY are you nodding." At the end she feels better. You feel tired. (SO phone.js)
13. **MINE** (RUBY). Forehead. A nostril. "NO." She presses everything and gets Marcus as a third picture. "Who's this." "NO." "...Bro, she's good. Is she free Thursday." It flies. Sea. A crab looks in, thinks, hangs up.
14. **WHOSE TOOTH** (RUBY). She shows you what she has, one thing at a time, too close. Shell. Crab. Shoe. Tooth. Will: "Whose tooth is that?" "MINE." She smiles. She has all of hers. The Elder writes in the chat: "HATH ANYBODY THEEN"
15. **OPEN HOUSE** (SAV). He is filming a listing and you are in the background of it. "Three bed, two bath, one curse." (3D) The door behind him opens. "Draught." It closes. It opens. A chair looks out. "...It comes furnished. You good? For real?" (SO)
16. **ONE QUESTION** (CORBIN). Lips. "Can I get a kiss?" (RB) Any button: no. He nods, comes closer, kisses the lens. Hangs up. **The print stays on your glass until tomorrow.** Over the map as well.
17. **STILL ONE QUESTION** (CORBIN, days later). The rose. He holds it up to the lens for a long time. A petal falls off. He looks at it. He looks at you. "...Can I get a kiss?" (RB)
18. **HE IS RATING IT** (GASGUY). "Lighting: sad. Host: breathes. Background: a dog doing THAT." He pans to his own view for comparison. "Two stars." The connection drops. A message: "One star now."
19. **THE HACK** (BOTTIE, breaks into a Marcus call). The picture tears. "bzzt. CLANK." (3D) You have dog ears. "Say something stupid for the feed." (3D) You can hold your thumb over his mouth: the sound goes dull, he goes on. Marcus, still there, very small in a corner: "Bro who's the toaster."
20. **HELLO MOTHER** (BOTTIE, wrong number). "Mom? It's me. No, I DID eat. Yes. I nuked it. ...They were LAUGHING, mom." A long look. "How long have you been on." "It's Will." "...bzzt. This is a bakery."
21. **CUSTOMER SERVICE** (BOTTIE). "Your dome has expired. Press the button to renew your dome." Press: "Louder." Press: "With FEELING." Do not press: "Thank you. Your dome has been renewed." After the ending: "It's so quiet up at the tower." (3D)
22. **IS IT THE LIGHT?** (ELDER). An ear. Only the ear, all call long. "Who ith it?" "It's Will." "Will who?" "WILL." "Speak up." (RB) He tells the phone a good story with the end missing, and falls asleep. Snoring, in an ear. PIP's hand turns it round. "He thinks you're a shell."
23. **FOUR PETALS A MINUTE** (PIP). A meter runs in the picture. "That's four." "You called ME." "That's five." You hang up, she calls back: "That's a fee." (Nothing is ever taken. At the end she owes you two.)
24. **IT IS BERRY** (BAKER). One pie, from very near. "Does that look like spit to you." You look. Everybody looks. "Don't ZOOM IN." It moves. "...That is not a raisin. Buy it anyway." (3D)
25. **EVERYBODY** (all who are grown up, evening of the dome, D). Nine pictures. All talk. Someone's mute is someone else. "SEE ONE." The cloud goes in at Marcus, comes out at Derek, crosses the glass picture by picture and arrives at yours: "SEND ONE!" Thornback is one eye. King Bibi: "I called this meeting." He did not. He is on mute for the rest and does not know. Nobody can hang up. They all wave. For a long time. *Fade on the waving.*

26. **SNAP ELECTION** (KING BIBI). The podium, very close, a bugle that gives up. "My fellow keepers." "It's just me." "A full house." Supper was nine minutes late, so he has called an election. "Who's running?" "Me. Against my record." You get two buttons: **BIBI** and **ALSO BIBI.** Press either: "It's a landslide. I am humbled. I was not expecting this," and he unrolls a banner that says AGAIN, printed long ago. Press nothing: "He abstains. That is a yes in my language. Next question." "There was no fir—" "NEXT question."
27. **TEMPORARILY** (KING BIBI, while the dome stands). Behind him somebody chisels the word TEMPORARY into marble, letters as tall as a man. "The dome is temporary, keeper." "Until when?" "Until it isn't." "That's not an answer." "It's temporary. A better one is coming. That one is also temporary." The mason runs out of wall: TEMPORAR. King Bibi looks at it for a while. "...Build more wall." *After the dome is down he calls once more, same podium, same chisel, now they are taking letters off:* "I brought it down. Alone. You may have seen me doing it from very far away."
28. **THE RIBBON** (KING BIBI, the day after a big building stands). He is in front of YOUR sawmill, in your yard, scissors as long as his leg. "Today, I built this." "I built that." "We built this. You, with your hands. I, with my face near it." He cuts. It is the washing line. Something of Marcus's comes down over the crown. He does not take it off. "A new era." From off screen, Marcus: "Bro. Those are my GOOD ones." The next cut goes through the picture. Call ended.

Also when a call fails: "He walked into a lake. He is still talking." · "Reconnecting. Marcus is not." · "Call ended by a goose."

---

## 10b. MARCUS CALLS FROM ALL OVER
Will: "he should call you from various places, not just with Derek or doing work... he's a business guy, so maybe he's off starting a business, and it doesn't really have to show in the world."

**Six kinds of place, never the same twice running.** The very first call is the van (call 1). After that one is drawn from the five that were not last:

| place | how often | is he really there? |
|---|---|---|
| THE VAN, with Derek (calls 1, 5, 7) | 1 in 5, and DIP can only be on the line here | yes |
| SUNKEEP: his chair and the dogs, the parsley, behind your back (2, 3, 4) | 1 in 5 | yes. If you are at home you see him in your own picture |
| OUT IN THE VALLEY: up a tree, in the lake (8), asleep on a Guardian's day out, in somebody's garden | 1 in 6 | yes, `G.life` puts him there before it rings |
| THE CAVE. *Built.* | once, then it is over | yes. Climb the big red hill that day and he is what it burps up |
| BUILDING SOMETHING: half a shed, holding a plan upside down, one wall falls | 1 in 8 | yes, at the site you placed last |
| **A NEW BUSINESS** | 1 in 4 | **no. He is nowhere in the valley** until the next morning, PEOPLE says "Away. On business." |

**The cave** (`{at:'cave'}`, D). "Bro. I found a CAVE. Warm. Quiet. Soft floor. I might never leave." You ask where. "You know the big red hill that snores? In the front." The walls breathe. He loves a draught. See one, send one, the smoke stays in. A voice, very deep: "...It smells like warm leaves. I like it." (SO sesh.js) "Bro. Do caves have a tongue." "No, Marcus." Teeth come down in front of the lens. "It's a nice cave. It's a NICE CA"

**The businesses.** Rules: each is one picture and one minute; you see it on the call and nowhere else; the next time he calls it has failed: "We don't talk about that." (LORE) One is enough a week. Nothing to buy, nothing to back, nothing to collect. FLOW PROS is the only one that ever worked, and nobody points that out.
*His* = from See One, Send One (`IDEAS_M`); the rest is ours.

| | business | the picture | the pitch | how it went |
|---|---|---|---|---|
| 1 | **MARCUS AIR** *Built.* `{at:'air'}` | a bath with him in it, under a flowered sheet, far over the valley | "One seat. It's first class. It's ALL first class." It runs on dabs | pffffff. "MARCUS AIR is now a BOAT company." |
| 2 | BOTTLED POND WATER *(his)* | a shelf, forty jars, something looks out of one | "Artisanal. Twelve petals. That one's got a BONUS." | the bonus grew legs and took the shelf |
| 3 | DOG DAYCARE *(his)* | one chair, him on it, nineteen dogs | "Six dogs is basically staff already." | everybody was picked up. He was picked up too |
| 4 | THE FOOD TRUCK, BUT IT'S THE VAN *(his)* | a hatch sawn into cardboard, a menu with one thing on it | "It's called FOOD." | it was the cardboard |
| 5 | A PLUMBING PODCAST *(his)* | two tin cans on a string, Derek holding the other one | "Say something about pipes, Derek." "...Pipe." | one listener. It was the string |
| 6 | HOT TUB BY THE HOUR *(his)* | the cold tub, a queue of one: Gas Guy with a towel | "It's not cold, it's PREMIUM." | two stars |
| 7 | MARCUS WATERWORKS *(his: the waterslide off the Lantern)* | a slide made of doors, going into a hedge | "Phase two is water." | he was phase one |
| 8 | HAUNTED HOUSE | a sheet with a cap on it, a sprout with a smaller sheet | "It's scary because there's no EXIT." | he could not find the exit. He called for help. That was the call |
| 9 | FURNITURE FOR SPROUTS | twelve tiny chairs, he sits on one, all of it is stuck to him | "Everybody makes big chairs, bro. EVERYBODY." | sprouts have no knees. No, he had not checked |
| 10 | A MUSEUM OF PIPES | nine pipes on velvet, a rope, a guard: Diesel | "Do not touch number four." Behind him number four rolls off | number four was load-bearing |
| 11 | MARCUS MEDICAL | a white coat, back to front, a plunger round the neck | "Where does it hurt. No. Lower. That's plumbing." | the Elder feels WONDERFUL. That is what worries people |
| 12 | A GYM WHERE YOU LIE DOWN | six mattresses, him, a whistle | "And REST. And REST." | full on day one. Nobody ever left |

## 10c. DIP
Brand new, from Will (Dec 31), and there is no other source: "there's a guy named Dip on the phone, and he has long blonde hair and a mustache, and always lights his torch too long... Dip's just a cool guy who works on supercars."
- **Only here.** The third picture on some of Marcus's calls from the van: about one in four of those, never the first call, never twice running. Not in the valley, not in PEOPLE, cannot be called, no chat, no photograph, nobody mentions him. No surname, no past, no word on how they met: ask Will.
- **How he is:** cool. Says little. Never in a hurry, never offended. There is always wind in his hair, indoors. The car is ours: low, wide, a wedge that swallowed a wedge, no make, no badge. It is a "she" and it is always on the lift.
- **The joke is time.** The torch goes on, the picture slowly turns orange, then white, and Marcus runs out of himself. Will's line, word for word, once and at the best moment: **"Dip, you really are a J, just like Will. I don't even know why I call you."** Then the stamp comes down on Dip. And then on you.

| | the call | what goes on | how the torch ends |
|---|---|---|---|
| 1 | **HEAT HER UP** *Built.* `{dip:1}` | A hitch, so that the supercar can pull the van. "She doesn't pull, man. She glides." | "Little more." The wall glows. *Eleven minutes.* Marcus asleep, Derek has a sandwich, Dip exactly as before. "...And now we let her cool." Will's line. "Right on." SEND ONE, all three at once. Then something burns. "Yeah, that's the bench. That's been on." |
| 2 | **THE NOISE** | Dip wants everybody to hear something. He holds the phone to the car for a very long time. Nothing. "You hear that?" "No." "Exactly." | he lit it before he called. The goggles on his forehead have melted into his hair. He has not noticed: "Feels good, actually" |
| 3 | **THE RACE** | Marcus has bet Derek's van against the supercar. "Three, two," Dip goes to fetch the key. The picture is an empty stool, wind and a torch, burning. All wait. The van rolls forward one metre by itself | "...Did we start?" The van won. The torch is still on |
| 4 | **LIGHTS OUT** | the bulb in the van dies. "Nobody move." Then the van is lit again, brightly, from inside the phone: it is Dip's torch, coming out of the glass. Derek reads a paper by it | Marcus, moved, says something nice for once: "...That's actually useful." Dip turns it off. "Oh. Sorry, man." Black |

## 11. For the builders

**Files** (all new unless said; largest today 22 KB)

| file | does |
|---|---|
| `ui/phone.js` | the object: open, close, turn, home page, tabs, ring, dial, button. `G.phoneUI` |
| `ui/phone-hold.js` | poses `phone` and `selfie`, the 3D phone, where the camera stands |
| `ui/phone-call.js` | two pictures, beats, the hold, hang up |
| `ui/phone-set.js` | `makeStage(G,{who,light,cam,props,glow,live})`: a whole backdrop from a handful of props, one draw call for all of them, smoke, falling over, throwing away |
| `ui/phone-places.js` | the cheap ones, one entry each: `cave`, `air`. A new business is 15 to 25 lines |
| `ui/phone-van.js`, `ui/phone-dip.js` | the van; Dip's body, his garage, the car. `phone-dip.js` is loaded by nobody but the call |
| `ui/phone-art.js`, `phone-css.js`, `phone-words.js` | drawings, styles, every word with its source |
| later `phone-people.js`, `phone-today.js`, `phone-ko.js`, `phone-bay.js`, `phone-chat.js`, `phone-cam.js` | one app each, taken out of `phone.js` |
| `core/phone-line.js` | who may ring, when; the causes of chat. No pictures |
| `ui/ui-glitch.js` | PA1R? |

**Changed by hand in four old files** (see `git diff` in Game-phone, about 20 lines): `ui.js` makes the phone and passes it keys N, LB, RB, and lets keys through in scene mode while it is out · `ui-menu.js` gets `host {el,w,h,close}`, so a page can be drawn inside something else · `sky-post.js` render honours `post.size`. In the real thing also `input.js` (a name for N instead of the raw key) and `ui-hud.js` (the button in the layout, BUILD beside it).

**How two pictures cost less than one.** The glass has two holes and the game's own canvas draws into them: nothing is copied. Yours is the world with its own bloom, but only as large as the hole. Theirs is a closed room drawn straight on to the glass. Behind the phone stands one small still picture taken when you answered. The stage is built and its shaders are made while it rings; it is thrown away 1.5 s after.

**Saved** in `d.phone`: `sig` 0..3, `lip` day of the kiss, `seen{call:day}`, `last` day of the last call, `dodged`, `chat[[who,line id,day,hour]]` at most 40, `ko{day,bets[[fight,side,petals]],res}`, `bay{odd,orders[[k,day,hour]]}`, `pics` in a key of its own (`sproutwild3d-pics`) so that a full store never harms the save. Under 3 KB without pictures. **Old saves:** past the first Guardian the phone is mended and has a signal; nothing else is assumed.

**Budget:** a caller's stage at most 15 draw calls and 20,000 triangles; no garbage per frame; one stage at a time; code and words under 60 KB small for all of it (prototype: 73 KB source, unpacked).

**Jobs** (no file in two)

| job | files | size |
|---|---|---|
| A. The object | `phone.js`, `phone-hold.js`, `phone-art.js`, `phone-css.js`, and the lines in `ui.js`, `ui-menu.js`, `ui-hud.js`, `input.js` | M, mostly there |
| B. FaceTime | `phone-call.js`, `phone-van.js`, `phone-set.js`, `phone-dip.js`, `phone-places.js` (chair, tub, beds, Yukon, tower, podium, building site, ten more businesses), one line in `sky-post.js` | L |
| C. Words and who rings | `phone-words.js`, `core/phone-line.js`, `phone-chat.js` | M |
| D. PEOPLE, TODAY | `phone-people.js`, `phone-today.js` | S |
| E. LANTERN BAY | `phone-bay.js`, `home/bay-delivery.js` (after decor.md's catalogue exists) | M |
| F. KNOCKOUT | `phone-ko.js`, `phone-ko-cart.js` (the packed original), the check in `tools/build.mjs`, the table from `ko.mjs` | M |
| G. PA1R? | `ui-glitch.js`, and the owner of BOND calls it | S |
| H. CAMERA, frames | `phone-cam.js`, one furniture row for house.md | S |
| I. Sounds | ring, click, tear, vibrate, hang up in `audio-sfx.js` | S |
Order: A, then B and C and D together, then G with the BOND job, E with decor.md, F, H.

**Tests:** opens in under .5 s at 390x844, 320x568, 844x390, 1280x720 · turn the device while it is out, while it rings, in a call · N, D-pad up and tap open and answer; D-pad up in a fight does move one · M still opens the map in one press · every way out leaves mode `play`, camera, viewport and `G.draw` as they were · hang up at every beat of every call · dodge roll while it rings · a fight starts while it rings · call with Marcus standing next to you · save and load with a missed call · nobody of the crew chat speaks after `lostBuddy` · no caller from the "never" list next to a rig · Corbin: every line looked up in a list · King Bibi: nothing of Mayor Glenn's · Erin's pet names only in lines to Will · the word BOND nowhere on the phone before the patch · 50 calls in a row, geometries and textures the same as before.

**What to drop, first to last:** 1 half of the failed businesses · 2 the camera · 3 calls 14, 17, 18, 21, 23, 24, 28 · 4 the tub and chair stages (Marcus calls from the van always) · 5 KNOCKOUT · 6 deliveries by Derek (sprouts only) · 7 Bottie's calls. Never: the object, PEOPLE, TODAY, call 1, 9, 12, 25, 26, the dodge roll, PA1R?.

**Two traps found on the way.** (1) D-pad up is eaten by `battle.js` even outside a fight, so the prototype reads the pad raw; for real, `input.js` should offer it to the phone first. (2) Marcus sat at the fire behind Will while he was calling from the van. The prototype leaves his body out of your picture during the call; the real rule is in section 9 (the caller must really be there).

## 12. For Will
1. Erin's line when she gives it back, is it yours to write?
2. (Answered: the real cartridge, with the finishers.)
3. Should your lip print from Corbin really stay on the map all day? (I think yes.)

## 13. The prototype: what is real, what it costs

`G.phoneUI.open()` · `.open({cracked:true})` · `.call('MARCUS')` rings · `.call('MARCUS',{now:1})` · `.call('MARCUS',{dip:1})` · `{at:'cave'}` · `{at:'air'}` · `.dial('ELDER')` · `.button()` puts the button on the screen and arms N and D-pad up · `.app('people')`. Without any of these the game is as before.

| real | drawn only |
|---|---|
| the object, all three shapes, turning over, turning on its side, tabs, cracked and mended | LANTERN BAY: looks and words, the buttons say "Drawn, not built yet." |
| home page: clock, day, weather, reminders from the running game | CHAT: a fixed page of eleven messages |
| MAP (the pause menu's page), PEOPLE (real places and doings), TODAY (sites with timers, stores, supper) | CAMERA |
| call 1 whole: ring, answer, dodge by rolling, both live pictures, J stamp, dab with four endings, the fall, hang up | the other 27 calls, Dip 2 to 4, the other eleven businesses, the real sounds, PA1R?, everything saved |

**Run in a real browser (Chromium, drawn by the processor):** touch answers and holds, N answers, D-pad up answers and opens, B hangs up and goes back, LB and RB change apps, SELECT and START still open map and pause, dodge roll dodges, turning the device during a call, hanging up at six different moments, six calls in a row with no growth in memory, always back to play with the camera as it was.
**Second round, run the same way:** the three-way call to its end at 390 x 844, the cave and MARCUS AIR, pictures at 844 x 390 and 1280 x 720 (the cave only upright), the ordinary Marcus call to its end again, King Bibi's recording, DIP can neither be dialled nor found in PEOPLE.
**Not tried:** a real phone, a real pad, a real TV, sound, frame rate, 320 wide, a fight starting while it rings, Safari.

**Cost, measured at Sunkeep, 390 x 844** (the machine was very busy; compare the columns, not the milliseconds)

| | draw calls | triangles | time a picture, processor drawing |
|---|---|---|---|
| walking | 71 | 119,000 | 853 ms |
| phone out, home page | 65 | 129,000 | 731 ms |
| in a call, your half | 79 | 170,000 | |
| in a call, his half | 9 | 14,000 | |
| **in a call, together** | **88** | **184,000** | **428 ms** |
The triangles go up because the lens looks another way over Sunkeep, not because of the van. Building the van stage took 135 ms, once, while it rings. That is a hitch while walking on a slow phone: job B should build it in three slices.

**Three pictures at once** (same place, later, 390 x 844): walking 70 draw calls, 916 ms · Marcus alone 86 + 9, 602 ms · with Dip **102 + 20 draw calls, 201,000 + 26,000 triangles, 723 ms.** Your own third is still the expensive one; the van and the garage together are a tenth of the triangles. So no drawing in turns: all three run every frame. The stages are built one after the other while it rings.
