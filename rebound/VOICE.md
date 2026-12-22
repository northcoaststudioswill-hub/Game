# Kip & Moxie: Concrete Kingdom · voice script

Acts 1 and 2 have 64 spoken lines, about 630 words. Act 3 and the ending add 55 more, about 588 words. Every other line in the game stays as
on-screen text with the little babble sound.

## How it works

- Each line has an **id**. Save the recording as `voice/<id>.mp3`, next to `index.html` / `rebound.html`
  (for example `voice/op_kip_1.mp3`).
  Then run `python3 build.py`: the game only asks for files it knows exist, so with none it makes no
  requests at all.
- Any line without a file falls back to the babble and its subtitle, so you can record a few lines at a time
  and the game always works.
- A recorded line sets how long the shot holds: the line's length plus a short beat. Lines don't need to fit
  a set time. Read them naturally.
- The music ducks under a voice line automatically, and the subtitles always show.
- Moxie never talks. Its chirps, boings and growls are sound effects, so they aren't in this list.

**Recording tips**

- Mono, 44.1 or 48 kHz. MP3 at 128 kbps or better.
- Trim the silence at both ends; the game adds its own pause.
- Peak around −1 dB, and keep every line at about the same loudness.
- One line per file. Do two or three takes and keep the best one.
- Speak close to the mic, in a dry room (a wardrobe full of clothes works).

## The voices

**The Narrator.** A warm, worn storyteller: someone who has lived in Scrap City a long time, telling it to a
kid at bedtime. Low and unhurried, a little wry, never booming. Think late-night radio host, not movie
trailer.

**Kip.** About 12. A scrappy alley kid: quick, cocky on the surface, lonely underneath. He talks fast when
he's excited and goes small and quiet when something matters. He's not cool; he's trying. Natural, not a
cartoon squeak.

**Nana Rivet.** The plaza's grandmother. She has sat on the same bench for longer than anyone can remember,
knitting a scarf out of copper wire. Kind, a little dry, completely unimpressed by danger. She's showing the
new kid round her city and she's proud of every broken bit of it. Unhurried, with a smile in it.

**Mister Aurelius Gilt.** A stoat in a white suit. Silky, delighted with himself, very polite. He never
raises his voice and never sounds like a villain; he sounds like a man who already owns the room. He
savours his consonants. The menace is in how *friendly* he is.

---

## Scene 1 · The opening (new game)

A fly-over of Scrap City at dusk, ending on Kip asleep behind a soda billboard. Something falls out of the
sky.

| id | who | line | direction |
|---|---|---|---|
| `op_narr_1` | Narrator | Everything the world throws away rolls downhill... and ends up here. | Slow, settling in. A small smile on "ends up here". |
| `op_narr_2` | Narrator | Scrap City. Nobody runs it. Everybody fixes it. | Proud of the place. Three beats. |
| `op_narr_3` | Narrator | Once a year, one skater wins the Concrete Crown. | A little legend in the voice. |
| `op_narr_4` | Narrator | But lately... the lights keep going out. | Drops, quieter. A worry. |
| `op_narr_5` | Narrator | And somebody likes it that way. | Low, almost to himself. (We see a gold limo in the dark.) |
| `op_narr_6` | Narrator | Up on a roof, behind a soda sign, lives Kip. Nobody's kid. | Warm again; fond. A soft landing on "Nobody's kid". |
| `op_narr_8` | Narrator | He's got half a board, somebody else's hoodie, and a list. | Fond, counting them off. (We're looking at the list.) Comes just before `op_narr_7`. |
| `op_narr_7` | Narrator | Tonight, something fell out of the sky. | Hushed, a storyteller's lean-in. |
| `op_kip_1` | Kip | Huh?! Who's bouncing on my roof? | Woken up mid-dream, groggy, then indignant. |
| `op_kip_2` | Kip | You fell out of the sky. Stuff from the sky belongs to somebody. | Curious, a bit wary, talking to a ball. |
| `op_kip_3` | Kip | Yeah. Me neither. | After Moxie's sad chirp. Quiet, honest, a half-laugh. The heart of the game. |
| `op_kip_4` | Kip | "Moxie Cola. It bounces back." ...Moxie. That's you now. | Reads the billboard flatly, then decides. Warm. |
| `op_kip_5` | Kip | Okay. That's weird. ...Let's go skate. | Moxie just turned into a skateboard. Stunned, then a grin you can hear. |

## Scene 1b · The First Day (straight after the Opening Line)

Nana Rivet waves Kip over to her bench on the plaza. As she names each place, the camera goes there. She
ends by giving Kip his first small job.

| id | who | line | direction |
|---|---|---|---|
| `fd_nana_1` | Nana | New in town? Everybody is, once. I'm Nana Rivet. I saw you on that quarter pipe. People round here notice that. | Warm hello, then a little impressed. Not a question she needs answered. |
| `fd_nana_2` | Nana | That's the Galleria. Best mall in the world, till the lights went out. | Fond, then a small drop on the last part. |
| `fd_nana_4` | Nana | The junkyard. The Clank gang lives there. Don't let them see that ball. | A grandmother's warning: lower, a finger raised. |
| `fd_nana_6` | Nana | Every lamp that goes dark, this city forgets a little more of itself. | Quiet. The one sad line. Let it sit. |
| `fd_nana_8` | Nana | Go on, then. Show me what that ball does. Grind the fountain rim for me. | Bright, a little challenge in it. |

## Scene 2 · The work order (Act 1, after beating the Bulwark)

Kip grabs the Golden Doorbell from the junkyard. There's a gold card taped to it.

| id | who | line | direction |
|---|---|---|---|
| `a1_kip_1` | Kip | Got it! ...Huh. There's a card taped to it. | Victory, then curiosity. |
| `a1_kip_2` | Kip | "Gilt Holdings. Find the thing that fell from the sky. Big reward." | Reading aloud, slower, the penny dropping as he goes. |
| `a1_kip_3` | Kip | ...They mean you. Nobody's taking you anywhere. | To Moxie. Protective, quiet, firm. |

## Scene 3 · Meet Mister Gilt (Act 2, after beating Grimlamp)

Grimlamp's wreck has a Gilt Holdings plate on it. A gold limo pulls up and Gilt rises out of the sunroof.

| id | who | line | direction |
|---|---|---|---|
| `a2_kip_1` | Kip | Gilt Holdings. Same name as the work order. | Reading the plate, suspicious. |
| `a2_gilt_1` | Gilt | Bravo! I do love a city with a little... spark. | Applauding softly. "Spark" is a private joke: he's looking at Moxie. |
| `a2_kip_2` | Kip | Who are you? | Guarded. Short. |
| `a2_gilt_2` | Gilt | Aurelius Gilt. A friend of the lights. | Smooth as cream. A little bow in the voice. |
| `a2_gilt_3` | Gilt | Keep the plate, my boy. I'll be seeing a great deal of you. | Generous, fatherly, completely untrustworthy. |
| `a2_gilt_4` | Gilt | Both of you. | Lower, slower, still smiling. The only time the mask slips. |
| `a2_kip_3` | Kip | ...I don't like him. | After the limo has gone. Flat, certain, a bit shaken. |

---

**Adding the files to the shared link:** send me the mp3s, or drop them in `rebound/voice/`, and I'll
publish them with the game.

## Acts 1 and 2: the scenes added on Dec 22

33 lines, about 333 words. Words in brackets or between asterisks are captions or sounds, not speech.

### Meeting Moe

| id | who | line |
|---|---|---|
| `a1_meet_1` | Moe Grubbins | HEY! You! The kid with the bouncy thing! C'mere. ...Please. |
| `a1_meet_2` | Kip | Huh. Nobody ever says please to me. |
| `a1_meet_3` | Moe Grubbins | Name's Moe. I collect doorbells. Two thousand, one hundred and nine of 'em. Rang every one myself. |
| `a1_meet_4` | Moe Grubbins | Last night the Clank gang rolled outta the junkyard and swiped the crown jewel. My GOLDEN DOORBELL. |
| `a1_meet_5` | Moe Grubbins | You and your pal look like trouble. So go be trouble at THEM. |
| `a1_meet_7` | Kip | She says we'd love to. |

### Through the junkyard gate

| id | who | line |
|---|---|---|
| `a1_yard_1` | Scrapper | *bzzt* Skater. *bzzt* Skater with a BALL. |
| `a1_yard_3` | The Bulwark | BALL. BOSS-MAN WANT BALL. |
| `a1_yard_4` | Kip | Moe said "junkyard". Moe did NOT say "tank". |

### The doorbell's home (Rubber)

| id | who | line |
|---|---|---|
| `a1_spring_1` | Moe Grubbins | *ding-dong* ...Oh, that's the stuff. That's the stuff right there. |
| `a1_spring_2` | Moe Grubbins | A deal's a deal. One SPRING CORE. Pulled it outta a pogo stick the size of a bus. |
| `a1_spring_5` | Kip | That is the best thing that has EVER happened. |
| `a1_spring_6` | Moe Grubbins | And kid? Something up on that construction tower's been humming all week. HEAVY-sounding hum. |

### Top of the tower (Heavy)

| id | who | line |
|---|---|---|
| `a1_heavy_3` | Kip | Whoa. Moxie? You're... IRON. |
| `a1_heavy_4` | Kip | Hang on. The Galleria's got a pressure plate out front. Nobody's ever been heavy enough to open it. |

### The Galleria basement (Sticky)

| id | who | line |
|---|---|---|
| `a1_sticky_1` | Kip | The Gutterglow Half-Pipe! Still glowing! |
| `a1_sticky_4` | Kip | Gross. Amazing. GROSS-amazing. |
| `a1_sticky_5` | Kip | Hey. That sign gantry over the canal's got hooks on it... |

### The Playground

| id | who | line |
|---|---|---|
| `a1_lot_2` | Kip | "Night Shift Social Club. Ironworks Number Nine. Families welcome." |
| `a1_lot_3` | Kip | Somebody used to have a really good time here. Lots of somebodies. |
| `a1_lot_5` | Kip | Yeah. Let's build something ridiculous. |

### Flicker (Crystal)

| id | who | line |
|---|---|---|
| `a2_crystal_1` | Flicker | Eep! ...Sorry. I startle. It's a moth thing. Also the dark. Mostly the dark. |
| `a2_crystal_2` | Flicker | We made every neon sign in Scrap City, right in there. Then the power died, and the shutter locked itself. |
| `a2_crystal_3` | Flicker | One old searchlight still burns. Bend its beam into three photocells and the doors will open. |
| `a2_crystal_4` | Kip | Bend light. With what? |
| `a2_crystal_5` | Flicker | With THIS. The prism from the lighthouse lamp. The last one in the world. It's terribly, terribly fraj-- |
| `a2_crystal_7` | Flicker | ...Your ball ate it. |
| `a2_crystal_9` | Flicker | Well. Ride it into the beam, then. And PLEASE don't drop it. |

### Grimlamp wakes

| id | who | line |
|---|---|---|
| `a2_grim_2` | Kip | That pile of lamp posts is... breathing. |
| `a2_grim_5` | Kip | It's been drinking the whole city's power. Okay. Big feet, little caps. Moxie? Get HEAVY. |

### The lights come back

| id | who | line |
|---|---|---|
| `a2_lights_1` | Kip | ...and STAY unplugged. |
| `a2_lights_4` | Flicker | (crackling over a radio) Kip? KIP! Every light in the city just came back at once! Was that YOU? |
| `a2_lights_5` | Kip | Mostly Moxie. |

## Meeting the rivals, and the Concrete Crown

55 lines, about 769 words. Marquee's winning line (`crown_win_1`) has your winning margin in it, so it stays unrecorded.
Where a line names a button, say "the button"; the caption shows the right one for the player's controls.

### Dot, at the skatepark

| id | who | line |
|---|---|---|
| `rv_dot_2` | Dot | Oh hey! New kid! Is that ball... riding YOU? Or are you riding IT? Don't answer. Mystery is cool. |
| `rv_dot_3` | Kip | Honestly? Depends on the day. |
| `rv_dot_4` | Dot | I hid the letters S-C-R-A-P all over my park. On the bars, over the ramps, up on the decks. |
| `rv_dot_5` | Dot | 75 seconds to grab all five. Ollie into them, air into them, grind into them. |

### Vex, on the roofs

| id | who | line |
|---|---|---|
| `rv_vex_2` | Vex | Caw. A ground-walker with a rolling egg. Curious. |
| `rv_vex_4` | Kip | ...Egg? |
| `rv_vex_5` | Vex | I collect gaps. The spaces between things. The rooftops, the canal, the park... every gap has a name. |
| `rv_vex_6` | Vex | Land THREE different named gaps in 120 seconds. Any in the city. The alleys up here are a good start. Caw. |

### Penny, in the Galleria

| id | who | line |
|---|---|---|
| `rv_penny_2` | Penny | BEEP. HALT. Skateboarding in the Galleria is STRICTLY... oh, who am I kidding. The mall closed nine years ago. |
| `rv_penny_3` | Kip | You've been guarding this for nine YEARS? |
| `rv_penny_4` | Penny | I'm retired. Now I run the One-Combo Clinic. ONE combo. No banking little ones. Keep it alive. |
| `rv_penny_5` | Penny | Bank a single 6,000-point combo inside 60 seconds. Manuals link it, railings and escalators feed it. Whistle's ready. |

### Gully, at the docks

| id | who | line |
|---|---|---|
| `rv_gully_2` | Gully | MINE? No. Not mine. Sorry. Habit. Gully, yard foreman. You're standing in my loading zone. |
| `rv_gully_3` | Kip | We can go around. |
| `rv_gully_4` | Gully | Shift's over, so the crew races the container line. Seven gates, west to east, in order. Up the ramp, over both gaps, down the far side. |
| `rv_gully_5` | Gully | 20 seconds. Miss a gate and you go back for it. Clock starts when I squawk. |

### Bramble, at the Big Half

| id | who | line |
|---|---|---|
| `rv_bramble_2` | Bramble | Maaa-hey. Up there the air is thin and the coping is thick. Welcome to The Big Half. |
| `rv_bramble_3` | Kip | How long have you been up there? |
| `rv_bramble_4` | Bramble | Goats stand on edges. It's what we do. So: Lip Service. Stall on the coping, four DIFFERENT ways. |
| `rv_bramble_5` | Bramble | Ride up a wall and hit (the manual button) right at the top. The stick picks the stall, (the jump button) drops you back in. 50 seconds. Go. |

### Gus, on the pier

| id | who | line |
|---|---|---|
| `rv_gus_2` | Gus | GLUMP. Oh. Sorry. Thought you were a fish. You're a ball. On a board. Even better. |
| `rv_gus_3` | Kip | Is something in your mouth... waving? |
| `rv_gus_4` | Gus | Out here we skate the tide line: boardwalk rails, the sea wall, the bowl, the broken pier. One line, start to finish. |
| `rv_gus_5` | Gus | Bank ONE combo worth 9,000 inside 75 seconds. Manuals stitch it together. Don't fall in. Pelicans only scoop fish. |

### Myrtle, at Coyote Dam

| id | who | line |
|---|---|---|
| `rv_shelly_3` | Myrtle | Well, hello. Don't rush. Nobody rushes out here. Except when the stopwatch is running. |
| `rv_shelly_4` | Kip | No, no. Take your time. |
| `rv_shelly_5` | Myrtle | This dam is full of gaps. Off the dam deck, between the canopy and the shop, from the motel balconies into the pool... |
| `rv_shelly_6` | Myrtle | Land THREE different Coyote Dam gaps in 150 seconds. Slow and steady loses this one, dear. |

### Bea, at the top of Mission Hill

| id | who | line |
|---|---|---|
| `rv_bea_2` | Bea | HMMMM. You came up the tunnel. Good. Now go DOWN the hill. Fast. |
| `rv_bea_3` | Kip | Are you OKAY? |
| `rv_bea_4` | Bea | Bomb Run: letters D-O-W-N, down Bomb Hill, round the hairpin, down the Switchback, out into the plaza. |
| `rv_bea_5` | Bea | Four letters, 34 seconds. Don't brake. Llamas never brake. Best so far: none yet. |

### Ozzie, at Junction Yard

| id | who | line |
|---|---|---|
| `rv_rivet_2` | Ozzie | Tickets, please! ...You don't have one. Nobody has one. The last train left before you were born. |
| `rv_rivet_3` | Kip | I've got a ball. Does a ball count? |
| `rv_rivet_4` | Ozzie | So I run tours now. Rail tours. Every rail in this yard has a name: the platform edges, the footbridge, the hump, the tanker... |
| `rv_rivet_5` | Ozzie | Grind FOUR different ones in 90 seconds. Same rail twice doesn't count. All aboard! |

### Fig, at the skatepark

| id | who | line |
|---|---|---|
| `rv_fig_2` | Fig | Psst. Flatground. The purest form. No ramps, no rails, just you and the board. |
| `rv_fig_3` | Kip | What did ramps ever do to you? |
| `rv_fig_4` | Fig | Game of S.K.A.T.E.? I land a trick, you match it or you take a letter. You set, I match. Spell SKATE and you're out. |
| `rv_fig_5` | Fig | Whatever you land in one air counts: flips, grabs, spins. I'll set flatground stuff first. Later I might use the funbox. |

### Coo-Coo Cal, at the canal

| id | who | line |
|---|---|---|
| `rv_cal_2` | Coo-Coo Cal | Yo yo YO! The canal is LIVE! I am Coo-Coo Cal, and THIS is the Canal Session, baby! |
| `rv_cal_4` | Kip | Is it always this LOUD? |
| `rv_cal_5` | Coo-Coo Cal | Grinds, flips, manuals, bounces, smashing stuff: it ALL counts. Mix it up, though. Repeats get stale. |
| `rv_cal_6` | Coo-Coo Cal | Sixty seconds. Fifteen thousand points. Make this ditch SHAKE. |

### The Crown: the roll-call

| id | who | line |
|---|---|---|
| `crown_line_1` | Marquee | Ladies, gentlemen and assorted vermin... the CONCRETE CROWN! |
| `crown_line_2` | Marquee | From the skatepark: DOT! From the rooftops, as ever: VEX! Retired, allegedly: PENNY! |
| `crown_line_3` | Marquee | From the docks, GULLY! Off a very tall ramp, BRAMBLE! Off no ramp at all, FIG! And on the boombox... COO-COO CAL! |
| `crown_line_4` | Marquee | And from behind a soda sign on a roof... some kid. With a ball. |
| `crown_line_5` | Kip | ...That's us. |
| `crown_line_6` | Marquee | Three heats of 45 seconds: the Plaza Skatepark, the Dry Canal, The Big Half. Everything you bank counts, and it all adds up. |

### The Crown: the coronation

| id | who | line |
|---|---|---|
| `crown_win_3` | Kip | It's a bit big. |
| `crown_win_5` | Dot | You found lines in my park I didn't know were there. Respect. |
| `crown_win_6` | Bramble | Those airs on the Big Half! Kid's got mountain legs. |
| `crown_win_7` | Gully | Seven hoops, three heats, one bird beaten. I'll allow it. SQUAWK. |
| `crown_win_8` | Fig | Not bad, for someone who needs ramps. |

## The Galleria reopens

24 lines, about 277 words.

### Penny turns the power on

| id | who | line |
|---|---|---|
| `mall_meet_1` | Penny | Beep. YOU. You broke my floor. |
| `mall_meet_2` | Penny | ...And when you did, something in the basement went CLUNK. And the lights came on. |
| `mall_meet_3` | Penny | Nine years I've walked round this place with a torch. Look. |
| `mall_meet_5` | Penny | He never left either. We've been passing pretzels under the shutter. |
| `mall_meet_6` | Kip | You could open ALL of it. |
| `mall_meet_7` | Penny | With what? It's eighty bolts just to get the hat people to pick up the phone. |
| `mall_meet_9` | Penny | Beep. I've put the prices on easels. No pressure. ...Some pressure. |

### Hat Trick

| id | who | line |
|---|---|---|
| `mall_hats_2` | Brim | A head without a hat is just a neck with ideas. |
| `mall_hats_3` | Brim | Try anything. Please don't try everything. |

### Round Things

| id | who | line |
|---|---|---|
| `mall_round_2` | Orla | We paint balls. That is the whole shop. I have waited NINE YEARS for a ball. |
| `mall_round_3` | Orla | Oh, look at her. Oh, she's PERFECT. Does she hold still? She doesn't, does she. |

### Sole Mates

| id | who | line |
|---|---|---|
| `mall_shoes_2` | Lacey | I can hear what those shoes have been through. They're telling me everything. |
| `mall_shoes_3` | Lacey | Sit. No, don't sit. You're not a sitter. Stand and point. |

### VHS Vault

| id | who | line |
|---|---|---|
| `mall_tapes_2` | Reel | Welcome back. You have one tape overdue. It has been nine years. The fee is... let's not. |
| `mall_tapes_3` | Reel | Put one of these in and the whole WORLD goes funny. In a good way. |

### Afterglow

| id | who | line |
|---|---|---|
| `mall_glow_2` | Ember | Everybody leaves something behind. Might as well be gorgeous. |
| `mall_glow_3` | Ember | Fast is good. Fast and PURPLE is better. |

### Arcadia

| id | who | line |
|---|---|---|
| `mall_arcade_2` | Token | They told me games were a phase. I kept every one of these plugged in. My electric bill is a phase. |
| `mall_arcade_3` | Token | Boing Hotel. Nobody's ever beaten the Night Manager. Fifteen hundred. Go on. |

### Attention, shoppers

| id | who | line |
|---|---|---|
| `mall_all_1` | Penny | Seven shops. I counted. Then I went round and counted again. |
| `mall_all_2` | Kip | Go on, then. Say it. |
| `mall_all_4` | Penny | Attention, shoppers. The Gutterglow Galleria is now... The Galleria is OPEN. |
| `mall_all_5` | Penny | Nine years I've been practising that. My beep's gone all wobbly. |
| `mall_all_6` | Penny | Here. It's my spare. You'd make a TERRIBLE guard. |

## First sight of a district, and beating a rival

Each plays once (`js/film.js`). A rival's first line has the score or time in it, so it isn't recorded.

| id | who | line |
|---|---|---|
| `see_pier_3` | Kip | Is that... the actual SEA? |
| `see_pier_5` | Kip | No. You can't bounce on it. ...Probably. |
| `see_canyon_3` | Kip | A desert. We skated through a hole in a wall to a DESERT. |
| `see_canyon_5` | Kip | I know it's hot. You're a metal ball. That's what happens. |
| `see_hill_3` | Kip | So it's just... down. The whole place is DOWN. |
| `see_hill_5` | Kip | That wasn't a complaint. |
| `see_yard_3` | Kip | No trains. Just everywhere the trains used to go. |
| `see_yard_5` | Kip | They're not coming back. So I guess it's ours. |
| `see_flats_3` | Kip | Somebody built half a road, looked at it, and went home. |
| `see_flats_5` | Kip | ...Yeah. I like it here too. |

| id | who | line |
|---|---|---|
| `win_dot_3` | Dot | Take my spare WALLRIDE WALL for that junk lot down south-west. Ride it sideways, it's rude not to. |
| `win_dot_5` | Kip | I can't actually spell. She did it. |
| `win_vex_3` | Vex | A SPRING PAD, for your lot. Found it in a nest. Do not ask whose nest. |
| `win_vex_5` | Kip | I'm going to ask whose nest. |
| `win_penny_3` | Penny | Confiscated property, unclaimed for nine years: a QUARTER PIPE. It's yours. Please sign nothing. |
| `win_penny_5` | Kip | What was it confiscated FOR? |
| `win_gully_3` | Gully | Here: a CONTAINER KICKER for your lot. Fell off a ship. Fell off it very carefully, on purpose. |
| `win_gully_5` | Kip | How do you fall off a ship CAREFULLY? |
| `win_bramble_3` | Bramble | Here: a SPINE RAMP for your lot. Two walls back to back. Air over the middle and land on the other side. |
| `win_bramble_5` | Kip | I don't have hooves. ...Moxie, do I have hooves? |
| `win_gus_3` | Gus | Washed up last winter: a FUNBOX. Salt-cured. Take it home to your lot. |
| `win_gus_5` | Kip | Why is it still damp? |
| `win_shelly_3` | Myrtle | Here: a MOXIE MONUMENT. It sat in the motel lobby for forty years. It wants to see the city. |
| `win_shelly_5` | Kip | Look, Moxie. It's got your eyes. |
| `win_bea_3` | Bea | A SPRING PAD, for jumping up hills the lazy way. Don't tell the alpacas. |
| `win_bea_5` | Kip | What have the alpacas got to do with it? |
| `win_rivet_3` | Ozzie | Here, from the lost property office: a FLAT RAIL. Somebody lost a whole rail. I don't ask. |
| `win_rivet_5` | Kip | Does anyone ever come back for the rail? |
| `win_fig_3` | Fig | And your friend's been watching my wheels all game. Watch HER. |
| `win_fig_5` | Kip | You're FLOATING. She's FLOATING! |
| `win_cal_3` | Coo-Coo Cal | Take this — a MEGA RAIL and a SPRING PAD for that playground of yours. Coo coo! |
| `win_cal_5` | Kip | Can you turn it down? ...No, wait. Turn it UP. |

## The Ironworks: two arrivals and the Night Shift

The arrivals are in `js/film.js`; Sal's two scenes are in `js/shift.js`.

| id | who | line |
|---|---|---|
| `see_works_3` | Kip | It's just a factory. It's only a factory. It's a factory full of LAVA. |
| `see_works_4` | Kip | Okay, Moxie. Make a noise. Any noise. |
| `see_works2_3` | Kip | They fixed the SIGN. |
| `see_works2_5` | Kip | Somebody's blowing a whistle at us. I think we're late. |

| id | who | line |
|---|---|---|
| `shift_sal_1` | Sal | Who's that on my floor? ...Oh. OH. It's the box. |
| `shift_sal_2` | Kip | The what? |
| `shift_sal_3` | Sal | Eleven fifty-two at night. I go to lock that gate, and there's a box. And the box SNEEZES. |
| `shift_sal_4` | Kip | That was ME? |
| `shift_sal_5` | Sal | We passed you round the whole shift. You were sick on four hundred people. |
| `shift_sal_7` | Sal | She's lit again, that furnace. But she burns on NOISE. Always did. That's why we sang. |
| `shift_sal_8` | Sal | Ride the bellows, make a racket, keep her singing till the whistle. You in? |
| `shift_card_1` | Sal | Four hundred and six. Everybody who ever worked a night here. He told me to burn them. |
| `shift_card_2` | Sal | I don't take orders from a hat. |
| `shift_card_3` | Sal | Bottom corner. The little one. |
| `shift_card_5` | Kip | ...It never got stamped out. |
| `shift_card_6` | Sal | Course not. Your shift never ended, kid. |
| `shift_card_9` | Kip | She wants one too. |

## Rep: the four rank-up scenes

Played once each, when Kip becomes a Local, a Regular, a Somebody and a Legend (`js/rep.js`).

| id | who | line |
|---|---|---|
| `rep_1_2` | Kip | Somebody just said my name. And I don't even owe them money. |
| `rep_2_2` | Kip | "Our kid." |
| `rep_2_3` | Kip | ...Whose kid? |
| `rep_3_2` | Pip | IT'S HIM. IT'S ACTUALLY HIM. Be cool. Everybody be COOL. |
| `rep_3_3` | Kip | Are those... my ears? |
| `rep_3_4` | Pip | We made them from a sofa! |
| `rep_4_2` | Kip | That's you. That's you, but BIG. |
| `rep_4_4` | Kip | A city that never noticed us. Look at it. |

## Act 3 and the ending

Lines in brackets are captions, not speech, so they aren't listed. Pauses ("...") stay silent.

### The Gilding: gold comes in

| id | who | line |
|---|---|---|
| `a3_gild_2` | Mister Gilt | Good morning, Scrap City! Do you notice anything... shinier? |
| `a3_gild_3` | Mister Gilt | No skating. No spraying. No scuffing. Gilt Holdings has bought the plaza, the park, the canal and the docks. |
| `a3_gild_4` | Mister Gilt | Everything shines when it's mine. |
| `a3_gild_5` | Kip | He painted the whole plaza. He painted the PIGEONS. |
| `a3_gild_7` | Kip | Yeah. Let's go scuff it. |

### The contract, in the limo

| id | who | line |
|---|---|---|
| `a3_offer_2` | Mister Gilt | There he is! Two of my districts, back to that dreadful COLOUR. I'm not even cross. I'm impressed. |
| `a3_offer_3` | Mister Gilt | Skate for me. Your face on every billboard. A board of solid gold. And the guards go home. |
| `a3_offer_4` | Kip | What do you want for it? |
| `a3_offer_5` | Mister Gilt | Your signature. And the ball. |

### The contract: he walks away

| id | who | line |
|---|---|---|
| `a3_walk_1` | Kip | I've got a board. And she isn't a ball. She's Moxie. |
| `a3_walk_2` | Mister Gilt | Hm. Everybody signs eventually, my boy. |

### The contract: he signed (after the fake ending)

| id | who | line |
|---|---|---|
| `a3_sign_1` | Mister Gilt | You CHEWED it?! That was VELLUM! |
| `a3_sign_3` | Kip | She says no thanks. |

### The Crown ceremony

| id | who | line |
|---|---|---|
| `a3_cere_1` | Mister Gilt | Citizens! Gilt Holdings is proud to present the Concrete Crown to our champion: Kip! |
| `a3_cere_3` | Mister Gilt | And a gift to you all. I am reopening... the IRONWORKS. |
| `a3_cere_4` | Mister Gilt | Jobs! Lights! A city run properly at last. All she needs is a spark. |
| `a3_cere_5` | Mister Gilt | And look. Somebody's brought me one. |
| `a3_cere_7` | Kip | MOXIE! |
| `a3_cere_8` | Mister Gilt | Thank you for looking after her. I'll take it from here. |

### End of the chase

| id | who | line |
|---|---|---|
| `a3_gone_2` | Kip | MOXIE!! |

### Nana's story

| id | who | line |
|---|---|---|
| `a3_nana_1` | Kip | He took her, Nana. He said she was a spark. |
| `a3_nana_2` | Nana Rivet | ...Sit down, dear. |
| `a3_nana_3` | Nana Rivet | I kept the great furnace at the Ironworks. Thirty-one years. People think a furnace is a hole you put coal in. |
| `a3_nana_4` | Nana Rivet | Ours was alive. It hummed when the night shift sang. It liked Clanky best. |
| `a3_nana_5` | Nana Rivet | Then Aurelius Gilt bought the place, and he was going to cut the fire out and sell it to a richer city. |
| `a3_nana_6` | Nana Rivet | So the last night, I opened the flue. I let the spark go up the chimney. I told it: find somebody worth coming down for. |
| `a3_nana_7` | Kip | Moxie. |
| `a3_nana_8` | Nana Rivet | Nine years up in the clouds. And the week this city was nearly dark, down she came. On YOU. |
| `a3_nana_9` | Kip | Why me? I'm nobody's kid. |
| `a3_nana_10` | Nana Rivet | Whose hoodie is that, do you think? |
| `a3_nana_11` | Nana Rivet | I knitted one for everyone on my shift. Four hundred and six. There was a box left at the gate that last night, with a baby in it, and it was cold. So we gave you one too. |
| `a3_nana_12` | Nana Rivet | We all took turns. The whole shift. Till he scattered us. You were never nobody's kid, Kip. You were EVERYBODY'S. |
| `a3_nana_14` | Kip | I'm going to get her back. |
| `a3_nana_15` | Nana Rivet | Not on your feet, you're not. Chip mended this. It was in the box too. Only half of it, but he's good with halves. |

### Everybody at the gate

| id | who | line |
|---|---|---|
| `a3_gate_1` | Kip | You all came. |
| `a3_gate_2` | Moe Grubbins | Every bell in the city went off, kid. What were we gonna do, NOT answer? |
| `a3_gate_3` | Coo-Coo Cal | Pigeons are GO. Guards are covered in, uh. Well. They're covered. |
| `a3_gate_4` | Nana Rivet | That was our gate. We painted it every spring. ...Knock. |
| `a3_gate_6` | Kip | Hold on, Moxie. |

### Clanky Reborn: walking in

| id | who | line |
|---|---|---|
| `a3_clank_2` | Kip | Clanky? ...You're the one from the PLAZA. |
| `a3_clank_3` | Mister Gilt | Isn't he GORGEOUS? Forty feet of the city's favourite memory. With a real beating heart. |
| `a3_clank_5` | Kip | Hang on, Mox. I'm coming up. |

### Moxie's out

| id | who | line |
|---|---|---|
| `a3_free_2` | Kip | MOXIE! You okay? You look okay. Are you okay? |
| `a3_free_4` | Kip | Yeah. All of them. Let's use ALL of them. |

### The furnace

| id | who | line |
|---|---|---|
| `a3_end_2` | Mister Gilt | You've RUINED it. Do you know what a furnace like this is WORTH? |
| `a3_end_3` | Kip | Yeah. I met some of the people it belongs to. |
| `a3_end_4` | Mister Gilt | Everybody signs event-- put me down. PUT ME DOWN! |
| `a3_end_6` | Kip | It's going out. The fire. ...It needs a spark, doesn't it. |
| `a3_end_8` | Kip | No. No, wait. I only just got you BACK. |
| `a3_end_11` | Kip | ...You could've done that the WHOLE TIME? |

### The morning after

| id | who | line |
|---|---|---|
| `a3_morn_2` | Nana Rivet | First shift went in at six. Four hundred of us. Well. Three hundred and ninety. We sang. |
| `a3_morn_3` | Nana Rivet | I made you something. You've grown out of the old one. |
| `a3_morn_4` | Kip | It's got my NAME on it. |
| `a3_morn_5` | Nana Rivet | So you know whose it is. |
| `a3_morn_7` | Kip | Come on, Mox. Let's go skate EVERYTHING. |
