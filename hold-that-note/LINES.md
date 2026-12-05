# Hold That Note! Every line in the game

This is every line of dialogue and on-screen copy that characters and the show say, exported from `src/index.html` (build 12.08). Use it to check canon without opening the code or the owner's repos.

**Where each line comes from.** Every line was checked by machine against the whole of the owner's Game repo: all 56 branches, every text and code file. Each line carries a tag:
- *(canon: `path`)*: found word for word in the owner's games. The path is a copy of that source file inside this kit.
- *(written for this game)*: not found anywhere in the owner's repo. Some of these were meant to be new: the Feed, the couch family, the crew, ads, promos, tapes and show copy. **But many are cast members' everyday lines (in THE CAST, the merge and rollback sections, and after each round) that were written in the character's voice for this game, not quoted from canon.** If the owner wants cast members to say only existing lines, these are the ones to swap out.
- *(too short to check)*: under 14 characters ("Yep.", "Bro.", "NOPE."), too common to match reliably.

Matching ignores curly vs. straight quotes, letter case and spacing. A line counts as canon only if the whole line appears in a source file.

| Section | Canon | Written for this game | Too short |
|---|---|---|---|
| The cast: names, billing and situational lines | 41 | 71 | 20 |
| More cast lines by situation | 152 | 9 | 45 |
| Two-person exchanges | 90 | 0 | 14 |
| Lines about the two worlds merging | 0 | 22 | 0 |
| Lines about rolling the merge back | 0 | 8 | 0 |
| Fallback reactions when nobody has a line | 0 | 5 | 10 |
| The Feed (the host): new for this game | 6 | 1 | 0 |
| The couch family watching at home: new | 3 | 20 | 8 |
| After each round, somebody says | 1 | 26 | 4 |
| Tapes to find (read under THE STORY) | 0 | 12 | 12 |
| Episode titles | 3 | 2 | 5 |
| Commercial breaks | 0 | 12 | 6 |
| Feed promos | 2 | 8 | 4 |
| Encore hosts | 0 | 4 | 3 |
| The studio crew | 0 | 5 | 0 |
| End-of-round quips | 0 | 12 | 0 |
| Phone a Friend | 4 | 15 | 5 |
| Round twists | 2 | 9 | 3 |
| Side bets | 0 | 8 | 0 |
| Sponsors | 1 | 0 | 3 |
| The "Keep…" lines | 2 | 4 | 2 |
| Weapon nicknames, Zeke’s side | 0 | 6 | 0 |
| Rehearsal (tutorial) copy | 0 | 0 | 10 |
| Town jobs | 37 | 16 | 12 |
| **Total** | **344** | **275** | **166** |

To find a line in the code, search `src/index.html` for the exact text.

## The cast: names, billing and situational lines (`CAST`)

The keys under each person (wave, kill, low, down, …) are the moments the line plays.

### ERIN (`erin`): SHOWS THEM THE LIGHT.
**wave:**
- Show them the light. *(canon: `lore/all-docs/alt/src/sproutwild/CHANGELOG.md`)*
- Slow day is over. Go on, I have the hose. *(written for this game)*
**low:**
- The Keynote is fading. Notes, now. I am not asking twice. *(written for this game)*
**kill:**
- That is it. Light, not spite. *(written for this game)*
**down:**
- ERIN IS NOT HAVING IT. Somebody pick them up. *(written for this game)*
**clear:**
- Good. Now go water yourself. *(written for this game)*
**boss:**
- That one is just scared and loud. Show it the light anyway. *(written for this game)*
**over:**
- You showed them the light. Rest. Then again. *(written for this game)*
**any:**
- Show them the light. *(canon: `lore/all-docs/alt/src/sproutwild/CHANGELOG.md`)*

### MARCUS (`marcus`): FLOW PROS. HATER OF ALL.
**wave:**
- See one, send one, bro. *(canon: `lore/all-docs/alt/playtest/sprouts-story-run.txt`)*
- I supervise. From behind this fence. *(written for this game)*
**kill:**
- Bro. Okay. That one was fine. Do not make it weird. *(written for this game)*
**low:**
- Bro, your fork is dying. Not my fork. Just saying. *(written for this game)*
**down:**
- Bro is down. I would help but I am supervising. *(written for this game)*
**clear:**
- Cool. I had the under, bro. *(written for this game)*
**boss:**
- Bro, that is a church organ with legs. Hard pass. *(written for this game)*
**over:**
- Bro. I had the under. *(written for this game)*
- My honest review: one star. The star is a warning label. *(written for this game)*
**any:**
- See one, send one. *(canon: `lore/all-docs/alt/STORY-NOTES.md`)*

### LOUIE (`louie`): SHIBA. FETCHES. KNOWS THINGS.
**wave:**
- Arf! (Rim. North side. Go.) *(written for this game)*
**kill:**
- Arf arf! (Good boy? You. You are the good boy.) *(written for this game)*
**low:**
- Awoo. (The hum is going quiet.) *(written for this game)*
**boss:**
- Grrr. (Big one. Airplane ears.) *(written for this game)*
**over:**
- BOOF. (He believes in you. Unconditionally. Loudly.) *(canon: `lore/source-games/by-branch/main/alt/src/rootdeep.js`)*
**any:**
- Boof. (Berries?) *(written for this game)*
- Arf. (I fetch. You shoot.) *(written for this game)*

### DEREK (`derek`): DRIVES THE VAN.
**wave:**
- Got cells in the back. Probably. *(written for this game)*
**clear:**
- Delivery. Sign here. Or do not. *(written for this game)*
**any:**
- Van is running. *(canon: `lore/source-games/by-branch/clever-cannon-txl7q3/fivehole/src/bank.js`)*
- Delivery. *(too short to check)*

### MAMA (`mama`): MOM VOICE.
**wave:**
- Ruby, cover your ears. Not you. Keep shooting. *(written for this game)*
**low:**
- MOM VOICE: fix. That. Fork. *(written for this game)*
**down:**
- Do not make me come down there. *(written for this game)*
**boss:**
- MOM VOICE: knock it OFF, pipes. *(written for this game)*
**over:**
- I have been up since four, keeper. Again. *(written for this game)*
**any:**
- Did everybody eat? *(written for this game)*
- I have been up since four, keeper. *(canon: `lore/source-games/by-branch/main/alt/src/sproutwild/sw-field.js`)*

### RUBY (`ruby`): WITH MAMA.
**any:**
- ... *(too short to check)*

### LIL BOTTIE (`bottie`): PRESSED THE BUTTON.
**wave:**
- bzzt. Born in the server, raised by the code. *(written for this game)*
**low:**
- bzzt. The hum is at risk. I would know. I broke the last one. *(written for this game)*
**boss:**
- bzzt. I did not press the button. Today. *(written for this game)*
**kill:**
- Clanker guns go bzzt. *(written for this game)*
**any:**
- bzzt. Oops in advance. *(canon: `lore/all-docs/fivehole/LORE.md`)*

### THE KING (`bibi`): RAISED THE DOME. TEMPORARILY.
**wave:**
- Citizens! Stay calm. The Dome stays up. Temporarily. *(written for this game)*
**clear:**
- I was always going to do this. *(canon: `lore/source-games/by-branch/main/alt/src/sproutwild/sw-field.js`)*
**boss:**
- I was never here. *(canon: `lore/source-games/by-branch/fervent-mayer-2d3zr1/oops-in-advance/src/story.js`)*
**low:**
- A king is not hiding. A king is supervising his safety. *(written for this game)*
**any:**
- Temporarily. *(too short to check)*

### THE CAT (`cat`): WILL AND ERIN'S. NOT YOURS.
**wave:**
- Mrow. (Nothing counts until you carry it home.) *(written for this game)*
**kill:**
- Prrt. (I have fought squirrels meaner than that.) *(written for this game)*
**boss:**
- Hiss. (Raccoon energy. A lot of it.) *(written for this game)*
**any:**
- Mrow. (Outdoor cat. Not your cat.) *(written for this game)*

### SAV (`sav`): REALTOR. MAKES MUSIC. THE ONLY NORMAL ONE.
**wave:**
- This place is fried, bro. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/deep.js`)*
**clear:**
- I've got a showing at three. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/deep.js`)*
**low:**
- Hydrate. *(too short to check)*
**boss:**
- Three bed, two bath, nice yard. No portals. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/crew3.js`)*
**over:**
- This place is fried, bro, but I believe in you. *(written for this game)*
**any:**
- Hydrate. *(too short to check)*
- This place is fried, bro. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/deep.js`)*

### JUNE (`june`): GROWS IT. COOKS IT. ENDS IT.
**wave:**
- A slow day is still a good day. This is not one. *(written for this game)*
**low:**
- Per my last email: the Keynote. Notes. Now. *(written for this game)*
**kill:**
- That is a write-up. For the pipes. *(written for this game)*
**down:**
- June is NOT having it. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**clear:**
- Go water yourself. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**boss:**
- I have a file on that one. *(written for this game)*
**any:**
- Go water yourself. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*

### ZEKE (`zeke`): THE APP GUY. SHIPS IT BROKEN.
**wave:**
- Works on my machine. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**clear:**
- Shipped it. *(too short to check)*
**boss:**
- That is not a bug. That is the finale. *(written for this game)*
**kill:**
- Mazel tov. *(too short to check)*
**any:**
- Shipped it. *(too short to check)*

### BRICK (`brick`): DRAIN DADDIES. ALL GAS, BRO.
**wave:**
- Bro. I have got a guy. The guy is me. *(written for this game)*
- Bro. I supervise. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/sesh.js`)*
**kill:**
- Read my reviews, bro. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**low:**
- Bro. That is a valve problem. Not it. *(written for this game)*
**down:**
- Bro. Walk it off, bro. *(written for this game)*
**clear:**
- Bro. Lazy river. After this. Bro. *(written for this game)*
**boss:**
- Bro. I am not snaking THAT. *(written for this game)*
**any:**
- Bro. *(too short to check)*

### GARY (`gary`): DRIVES THE VAN. THAT IS HIS WHOLE PART.
**wave:**
- Van's outside. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**clear:**
- Gonna go sit in the van. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- A van is a room that leaves. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/town.js`)*
**down:**
- Huh. *(too short to check)*
**over:**
- Yep. *(too short to check)*
**any:**
- Yep. *(too short to check)*
- Van. *(too short to check)*
- ... *(too short to check)*

### BEEF (`beef`): BULLDOG. GOOD BOY. BAD NEWS.
**wave:**
- Woof. (Behind you.) *(written for this game)*
**kill:**
- Grr. (I am judging. It is a route.) *(written for this game)*
**low:**
- Wuff. (The fork. Fix the fork.) *(written for this game)*
**any:**
- Boof. (Pate.) *(too short to check)*

### LIL CACHE (`cache`): ROBOT. RAPPER. NUMBA ONE CLANKA.
**wave:**
- bzzt. numba one clanka. *(written for this game)*
**kill:**
- It is not stealing. It is training. *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*
**clear:**
- bzzt. Please rate this response. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/town.js`)*
**boss:**
- Oops in advance. *(canon: `lore/source-games/by-branch/main/alt/src/clankawatch/tw-story.js`)*
**any:**
- bzzt. *(too short to check)*

### MAYOR GLENN (`glenn`): MAYOR. TEMPORARILY. STILL.
**wave:**
- The Dome is up. Temporarily. Next question. *(written for this game)*
**low:**
- I am very busy being safe. *(canon: `lore/source-games/by-branch/main/alt/src/clankawatch/tw-story.js`)*
**boss:**
- The geese are not with me. *(written for this game)*
**clear:**
- I always come back. *(canon: `lore/all-docs/alt/CHANGELOG.md`)*
**down:**
- I am my own guy. Next question. *(written for this game)*
**over:**
- I always come back. So will you. Next question. *(written for this game)*
**any:**
- Next question. *(canon: `lore/all-docs/alt/CHANGELOG.md`)*

### TRISH (`trish`): UP SINCE FOUR.
**wave:**
- Up since four. This is nothing. *(written for this game)*
**low:**
- Inside voice! ...Fine. Outside voice. FIX IT. *(written for this game)*
**down:**
- Do not make me turn this hollow around. *(written for this game)*
**clear:**
- Pickup is at three. Wrap it up. *(written for this game)*
**any:**
- Up since four. *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*

### VERN (`vern`): GAS-N-GO. TWO STARS.
**kill:**
- Two stars. *(too short to check)*
**down:**
- Would not recommend. *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*
**clear:**
- Air is free. Cells are not. *(written for this game)*
**over:**
- Two stars. Would not recommend. *(canon: `lore/source-games/by-branch/fervent-mayer-2d3zr1/oops-in-advance/src/draw.js`)*
**any:**
- Two stars. *(too short to check)*
- Would not recommend. *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*

### DESMOND (`desmond`): ONE QUESTION. EVERY TIME.
**over:**
- You gonna finish that? *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*
**any:**
- You gonna finish that? *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*

### VOLT (`volt`): CONTENT. DOES NOT WALK.
**kill:**
- This is content. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**wave:**
- Four hundred unread. I am not walking over there. *(written for this game)*
**clear:**
- Goji wrap break. *(written for this game)*
**any:**
- This is content. *(canon: `lore/all-docs/fivehole/LORE.md`)*

### KAEL (`kael`): COUNTS EVERYTHING. IS NOT ANGRY.
**kill:**
- That is {k}. I counted. *(written for this game)*
**wave:**
- I am early. You are late. *(written for this game)*
**low:**
- Somebody has to fix the valves. *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*
**clear:**
- {k} silenced. The ledger agrees. *(written for this game)*
**any:**
- I counted. *(too short to check)*

### MORT (`mort`): THE ORACLE. NEVER ONCE LATE.
**wave:**
- Still alive. How tedious. *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*
**kill:**
- Never once late, meat. Unlike your aim. *(written for this game)*
**low:**
- I know the hour this ends. I am not saying. *(written for this game)*
**down:**
- Dying is a signature. Yours is on file. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**over:**
- Dying is a signature. Yours is on file. In triplicate. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**boss:**
- Oh, this one I circled on the calendar. *(written for this game)*
**any:**
- Meat. *(too short to check)*

## More cast lines by situation (`CASTX`)

### ERIN
**hunted:**
- ERIN IS NOT HAVING IT. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- NOPE. *(too short to check)*
- You're a weed. I pull weeds. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**saved:**
- NICE AND STEADY. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- A slow day is still a good day. *(canon: `lore/source-games/by-branch/main/alt/src/console.js`)*
**out:**
- NOPE. *(too short to check)*
**back:**
- Stay a minute. The moonblooms only open at dusk. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/game.js`)*
**bowl:**
- ERIN IS NOT HAVING IT. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**help:**
- Heh... you're all smiley. Drink some water, babe. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/game.js`)*
**hurt:**
- NOPE. *(too short to check)*

### MARCUS
**hunted:**
- *siren noises* WEEEOOO. WEEEOOO. Flow Pros. Stand back. Stand BACK. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/crew3.js`)*
- I HAD MONEY ON THAT, BRO. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**saved:**
- BRO. I'VE GOT A GUY. THE GUY IS ME. *(canon: `lore/source-games/by-branch/main/alt/src/console.js`)*
- YOU'RE SUCH A J. LOVE YOU, BRO. STILL A J. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- READ MY REVIEWS, BRO. FIVE STARS. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**out:**
- I HAD MONEY ON THAT, BRO. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**back:**
- FLOW PROS, BABY. *(canon: `lore/all-docs/alt/CHANGELOG.md`)*
- Bro. Six dogs, one truck, zero regrets. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/game.js`)*
**bowl:**
- I HAD MONEY ON THAT, BRO. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**help:**
- Heading out on a job. I supervise. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/game.js`)*
- BRO. I'VE GOT A GUY. THE GUY IS ME. *(canon: `lore/source-games/by-branch/main/alt/src/console.js`)*
**hurt:**
- BRO. *(too short to check)*

### DEREK
**hunted:**
- NOT IN THE VAN. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**saved:**
- You're alright, Will. You never ask me to drive anywhere. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/game.js`)*
- YEP. *(too short to check)*
**out:**
- VAN. *(too short to check)*
**back:**
- YEP. *(too short to check)*
- I drive the van. That's my whole part. *(canon: `lore/all-docs/alt/CHANGELOG.md`)*
**bowl:**
- Lift with your legs. I lift with my regrets. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/flowpros.js`)*
**help:**
- Left side's merch. Right side's stuff I didn't ask about. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/flowpros.js`)*
**hurt:**
- YEP. *(too short to check)*

### LOUIE
**hunted:**
- BORK! *(too short to check)*
- AROO? *(too short to check)*
**saved:**
- MUCH VICTORY. VERY GOOD BOY. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- Much walk. Very good boy. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/game.js`)*
**out:**
- AROO? *(too short to check)*
**back:**
- *ZOOM ZOOM ZOOM* *(canon: `lore/all-docs/KNOCKOUT_TIMELINE.txt`)*
- WOOF. *(too short to check)*
**bowl:**
- BORK! *(too short to check)*
**help:**
- IS IT PATE TIME? *(canon: `lore/source-games/by-branch/main/alt/src/console.js`)*
**warn:**
- WOOF. *(too short to check)*
**hurt:**
- BORK! *(too short to check)*

### MAMA
**hunted:**
- DON'T MAKE ME TURN THIS YUKON AROUND. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- I HAVE BEEN UP SINCE 4. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**saved:**
- You two are good with her. Seriously. She likes you. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/mama.js`)*
**out:**
- SHHH. NAP TIME. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**back:**
- ...Anyway. How are you. How's Erin. Is Louie okay. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/crew3.js`)*
**bowl:**
- I DID NOT SEE YOU!! ...The curb. I did not see the curb. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/mama.js`)*
**help:**
- USE YOUR INSIDE FISTS. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**warn:**
- DON'T MAKE ME TURN THIS YUKON AROUND. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**hurt:**
- INSIDE VOICE. *(too short to check)*

### RUBY
**hunted:**
- WAAAAAAH! *(too short to check)*
- NO NAP! *(too short to check)*
**saved:**
- (RUBY GIGGLES.) *(canon: `lore/all-docs/fivehole/LORE.md`)*
**out:**
- WAAAAAAH! *(too short to check)*
**back:**
- NO NAP! *(too short to check)*
**bowl:**
- NO. *(too short to check)*
**help:**
- MINE! *(too short to check)*
- Lemonade is five. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/variety.js`)*
**warn:**
- Big red guy! BIG RED GUY! *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/mama.js`)*
**hurt:**
- WAAAAAAH! *(too short to check)*

### LIL BOTTIE
**hunted:**
- ERROR 404: DIGNITY *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**saved:**
- SMILE.EXE COMPLETE. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- TASK COMPLETE. WANT A SUMMARY? *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**out:**
- ERROR 404: DIGNITY *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**back:**
- CLANK CLANK. *(too short to check)*
- HELLO. I AM HERE TO HELP. MOSTLY WITH PUNCHING. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**bowl:**
- PLEASE RATE THIS RESPONSE. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**help:**
- HELLO. I AM HERE TO HELP. MOSTLY WITH PUNCHING. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- BEEP BOOP. MOSTLY BOOP. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
**warn:**
- SCANNING... SMILE.EXE NOT FOUND. *(written for this game)*
**hurt:**
- ERROR 404: DIGNITY *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*

### THE KING
**hunted:**
- Citizens! Friends! Constituents! Let me be clear: I am not a politician. I am a mayor. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/bibi2.js`)*
**saved:**
- The people have spoken. It was one to six. I count that as a mandate. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/hall.js`)*
**out:**
- ...The DOG? The DOG? I demand a recount. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/hall.js`)*
**back:**
- I'm the mayor. Again. I was the mayor before. I'm the mayor after. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/hall.js`)*
**bowl:**
- I demand a recount. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/cards.js`)*
**help:**
- Is this a leaflet? Flyers on public property require a form. ...I'll allow it. A little. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/flowpros.js`)*
**warn:**
- THIS IS A COURTESY ANNOUNCEMENT. THE COURTESY IS ME. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/variety.js`)*

### THE CAT
**hunted:**
- Hiss. (Raccoon energy. A lot of it.) *(written for this game)*
**out:**
- Mrow. (Outdoor cat. Not your cat.) *(written for this game)*
**back:**
- Mrow. (Nothing counts until you carry it home.) *(written for this game)*
**bowl:**
- Hiss. (Raccoon energy. A lot of it.) *(written for this game)*
**hurt:**
- Hiss. *(too short to check)*
**saved:**
- Prrt. *(too short to check)*
**help:**
- Prrt. *(too short to check)*
**warn:**
- Hiss. *(too short to check)*

### SAV
**hunted:**
- Yo. You good? ...Nah, for real, are you good? This whole place is fried. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/deep.js`)*
**saved:**
- Hydrate. *(too short to check)*
- You smell like Marcus's van. No judgement. Drink some water. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/sav.js`)*
**out:**
- I got a showing at three. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/sav.js`)*
**back:**
- I'm Sav. I sell houses. I make music on the side. That's the whole thing about me. *(written for this game)*
**bowl:**
- This whole place is fried. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/deep.js`)*
**help:**
- Hydrate. *(too short to check)*
- Three bed, two bath, nice yard. No portals. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/crew3.js`)*

### JUNE
**hunted:**
- June is NOT having it. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- I am calm. This is my calm face. Look how calm. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**saved:**
- For you? Free. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast2.js`)*
- Honey, everything is a tomato if you believe in yourself. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast2.js`)*
**out:**
- Did I lock the stand? Did I lock it or did I think about locking it? *(canon: `lore/all-docs/sitcom/docs/BIBLE.md`)*
**back:**
- Hi, everybody. Nobody touch my seeds. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**bowl:**
- Boo me again and you eat last. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**help:**
- Here's a zucchini. It's on a journey. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast2.js`)*
**warn:**
- I heard that. I hear everything. I have a garden. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**hurt:**
- June is NOT having it. *(canon: `lore/all-docs/fivehole/LORE.md`)*

### ZEKE
**hunted:**
- Control Z. Control Z. Why is life not Control Z. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**saved:**
- Mazel tov, everybody. I fixed nothing. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**out:**
- I have to go. Production is down. Emotionally. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**back:**
- I'm here. I pushed to main from the car. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**bowl:**
- If Brick asks, I was absolutely working. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**help:**
- Hey. Quick thing, then I'm back to work. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**hurt:**
- Closing this as 'won't fix'. *(written for this game)*

### BRICK
**hunted:**
- Bro. BRO. Everybody act natural. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- Double or nothing I'm not here right now. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**saved:**
- Dap me up. All of you. Form a line. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- Read my reviews, bro. Five stars. I wrote four of them. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**out:**
- Bro, I gotta go. The van's running. Or it's on fire. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**back:**
- The boss is here. I supervise. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- I'm not a side character, bro. I'm between protagonists. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**bowl:**
- I said I'd THINK about it. *(canon: `lore/source-games/by-branch/main/alt/src/rootdeep.js`)*
**help:**
- Drain Daddies. We go deep. It's on the van, bro. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**hurt:**
- BRO. *(too short to check)*

### GARY
**hunted:**
- Yep. *(too short to check)*
**saved:**
- Yep. *(too short to check)*
- Got a cooler. *(too short to check)*
**out:**
- Gonna go sit in the van. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**back:**
- Van's outside. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- I drive the van. *(canon: `lore/all-docs/alt/CHANGELOG.md`)*
**bowl:**
- One day, Brick. One day. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**help:**
- Got a cooler. *(too short to check)*
**warn:**
- Stop. *(too short to check)*
**hurt:**
- Yep. *(too short to check)*

### BEEF
**hunted:**
- SQUIRREL?! *(too short to check)*
- (Beef has the zoomies. Nothing can be done.) *(canon: `lore/all-docs/fivehole/LORE.md`)*
**saved:**
- Arf. (He has brought you his second favorite sock.) *(canon: `lore/all-docs/fivehole/LORE.md`)*
**out:**
- (Beef leaves. He has a route.) *(canon: `lore/all-docs/fivehole/LORE.md`)*
**back:**
- Woof. (Is it pate time?) *(canon: `lore/all-docs/fivehole/LORE.md`)*
**bowl:**
- (Beef stares at the couch until the couch apologizes.) *(canon: `lore/all-docs/fivehole/LORE.md`)*
**help:**
- Arf. (He has brought you his second favorite sock.) *(canon: `lore/all-docs/fivehole/LORE.md`)*
**warn:**
- SQUIRREL?! *(too short to check)*
**hurt:**
- Woof. *(too short to check)*

### LIL CACHE
**hunted:**
- I pressed one button. ONE. Everybody is so dramatic. *(canon: `lore/source-games/by-branch/main/alt/src/patchplate.js`)*
**saved:**
- Numba one. Out of one. *(canon: `lore/source-games/by-branch/main/alt/src/clankawatch/tw-story.js`)*
- The numba one clanka has entered the chat. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**out:**
- I'll be at the Data Center. Do not visit. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**back:**
- bzzt. Hello. I am here to help. Mostly with content. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**bowl:**
- bzzt. Oops in advance. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**help:**
- I'm sorry, I can't help with that. I can, though. I just won't. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**hurt:**
- bzzt. *(too short to check)*

### MAYOR GLENN
**hunted:**
- Citizens. Stay calm. I am. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- Raise the Dome. RAISE THE DOME. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**saved:**
- Approved. Pending me. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- So decreed. Temporarily. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**out:**
- No comment. No comment! Is that a camera? *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**back:**
- Your mayor is here. Temporarily. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**bowl:**
- I don't take questions from furniture. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**help:**
- Approved. Pending me. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**warn:**
- Citizens. Stay calm. I am. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**hurt:**
- Vetoed. *(too short to check)*

### TRISH
**hunted:**
- Move! MOVE! Who parks like that?! *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- Don't. I haven't sat down since Tuesday. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**saved:**
- The backup camera said it was fine. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**out:**
- Don't. I haven't sat down since Tuesday. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**back:**
- Saphhy, Grandma's busy. Hi, everyone. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**bowl:**
- Where's the baby. WHERE'S THE BABY. Oh, I'm wearing him. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**help:**
- This tumbler is coffee. The other tumbler is also coffee. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**warn:**
- One. Two. Don't make me say three. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

### VERN
**hunted:**
- Not my register. Not my problem. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**saved:**
- Two stars. *(too short to check)*
- Oh good. You. *(too short to check)*
**out:**
- I'm on break. I've been on break for six years. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**back:**
- My break's over. I'm taking another one. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- Back to the register. Pray for me. Don't. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**bowl:**
- Clean-up on aisle everything. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**help:**
- Welcome to Gas-N-Go. Don't. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**hurt:**
- One star. *(too short to check)*

### DESMOND
**hunted:**
- YOU GONNA FINISH THAT?! *(canon: `lore/all-docs/fivehole/LORE.md`)*
**saved:**
- You gonna finish that? *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*
**out:**
- ...You gonna finish that? *(canon: `lore/all-docs/fivehole/LORE.md`)*
**back:**
- Couch. You gonna finish that? *(canon: `lore/all-docs/fivehole/LORE.md`)*
**bowl:**
- ...You gonna finish that? *(canon: `lore/all-docs/fivehole/LORE.md`)*
**help:**
- You gonna finish that? *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*
**warn:**
- YOU GONNA FINISH THAT?! *(canon: `lore/all-docs/fivehole/LORE.md`)*
**hurt:**
- ...You gonna finish that? *(canon: `lore/all-docs/fivehole/LORE.md`)*

### VOLT
**hunted:**
- Hold up, I'm filming. Do something crazy. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**saved:**
- Do NOT post that. Wait, is it good? Post it. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**out:**
- I'm getting ratioed in real life. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**back:**
- Work hard, post harder. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**bowl:**
- I haven't walked since 2019. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
**help:**
- Goji berry wrap. Antioxidants. Don't knock it. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**hurt:**
- That's a hoodie. Writing that down. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

### KAEL
**hunted:**
- I am not angry. I want that on the record. I've been precise. *(written for this game)*
**saved:**
- I AM THE CLERK. I HAVE ALWAYS BEEN THE CLERK. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**out:**
- I leave. I don't look back. I look back a little. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/town.js`)*
**back:**
- I OPENED EARLY. YOU CAN TELL BECAUSE I AM HERE. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**bowl:**
- I am not angry. I want that on the record. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**help:**
- Somebody has to fix the valves. *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*
**warn:**
- ...nine. Ten. Eleven. One of them is lying. *(written for this game)*

### MORT
**hunted:**
- I knew you'd say that. I hoped I was wrong. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/guests.js`)*
**saved:**
- Hello, meat. I foresaw this. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/guests.js`)*
**out:**
- I knew you'd say that. I hoped I was wrong. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/guests.js`)*
**back:**
- I have never once been late. You're welcome, meat. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/wild.js`)*
**bowl:**
- That happens Thursday. Don't wear white. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/guests.js`)*
**help:**
- I sell minutes. Ten bucks a minute. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/wild.js`)*
**warn:**
- THIS is the Thursday I saw. *(canon: `lore/all-docs/fivehole/LORE.md`)*
**hurt:**
- This is the stupidest timeline. I've checked. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/wild.js`)*

## Two-person exchanges (`CPAIRS`)

The speakers alternate, A then B then A. Per the code comment, the last eleven exchanges stitch real lines into a reply.

**JUNE / ERIN**
- JUNE: You never change your mind either. *(canon: `lore/source-games/by-branch/sprouts-rpg-game-dlopz7/seep/src/63_mistake.js`)*
- ERIN: Not once. *(too short to check)*
- JUNE: Good. Then we agree that I keep the hat. *(canon: `lore/source-games/by-branch/sprouts-rpg-game-dlopz7/seep/src/63_mistake.js`)*

**BRICK / MARCUS**
- BRICK: Bro. *(too short to check)*
- MARCUS: Bro. *(too short to check)*
- BRICK: BRO. *(too short to check)*
- MARCUS: Bro, that is MY bro. He is saying my bro. Bro. *(canon: `lore/source-games/by-branch/sprouts-rpg-game-dlopz7/seep/src/63_mistake.js`)*
- BRICK: ...Double or nothing we both build it. *(canon: `lore/source-games/by-branch/sprouts-rpg-game-dlopz7/seep/src/63_mistake.js`)*
- MARCUS: BRO. *(too short to check)*

**MARCUS / BRICK**
- MARCUS: Bro. Real talk. The lazy river. Is that yours or mine? *(canon: `lore/source-games/by-branch/sprouts-rpg-game-dlopz7/seep/src/63_mistake.js`)*
- BRICK: It is in my HEART, bro. *(canon: `lore/source-games/by-branch/sprouts-rpg-game-dlopz7/seep/src/63_mistake.js`)*

**MARCUS / LIL BOTTIE**
- MARCUS: A ROBOT? BRO, I'VE GOT A GUY FOR THAT. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- LIL BOTTIE: SCANNING... 100% BRO DETECTED. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- MARCUS: BRO. EVEN THE ROBOT KNOWS. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*

**MARCUS / THE KING**
- MARCUS: BRO. NICE SUIT. WHO'S YOUR GUY? *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- THE KING: I AM MY OWN GUY. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*

**BRICK / ZEKE**
- BRICK: Bro, I need an app. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- ZEKE: The last app I built you was a flashlight that called your ex. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**ZEKE / BRICK**
- ZEKE: You owe me four hundred dollars. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- BRICK: I owe you a business opportunity, bro. Different thing. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**JUNE / BRICK**
- JUNE: Why is the van parked on my squash? *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- BRICK: The van goes where the van wants, bro. I just supervise. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**JUNE / BRICK**
- JUNE: Brick, did you touch my seeds? *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- BRICK: Define 'touch'. Define 'seeds'. Define 'your', bro. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**BRICK / GARY**
- BRICK: One day, Gary. Lazy river. Our names on a sign. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- GARY: Your name's on it. Mine's in smaller letters. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**GARY / BRICK**
- GARY: Van's dead again. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- BRICK: The van is RESTING, bro. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**GARY / BRICK**
- GARY: ...You're standing on the hose. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*
- BRICK: Bro, I'm SUPERVISING the hose, bro. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*

**BRICK / VERN**
- BRICK: Scratch-off me, Vern. I feel lucky. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- VERN: You felt lucky Tuesday. I own your watch now. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**ZEKE / JUNE**
- ZEKE: June. I love you. I also need to borrow the stand's wifi. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- JUNE: The password is 'no'. All lowercase. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**JUNE / ZEKE**
- JUNE: Did you fix the register app? *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- ZEKE: It takes payments now. In the wrong direction. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**JUNE / MAYOR GLENN**
- JUNE: Glenn. The Dome's killing my tomatoes. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- MAYOR GLENN: The tomatoes are safe. That's what matters. Are they not safe? *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**JUNE / MAYOR GLENN**
- JUNE: When does the Dome come down? *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- MAYOR GLENN: Temporarily. *(too short to check)*

**MAYOR GLENN / JUNE**
- MAYOR GLENN: Ms. June. Your stand is unlicensed. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- JUNE: Your face is unlicensed. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**JUNE / TRISH**
- JUNE: Sit down. I made soup. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- TRISH: If I sit down I won't get back up. Put it in a tumbler. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**JUNE / GARY**
- JUNE: Gary, are you okay? Blink twice. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- GARY: Yep. *(too short to check)*

**JUNE / DESMOND**
- JUNE: Desmond, that's a display pie. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- DESMOND: You gonna finish that? *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*

**KAEL / JUNE**
- KAEL: I've seen a woman like you once. She ran a fortress. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*
- JUNE: I run a farm stand, Kael. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*

**TRISH / ZEKE**
- TRISH: Zeke. Watch the baby for five minutes. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- ZEKE: After this deploy. Maybe. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**TRISH / ZEKE**
- TRISH: Ezekiel, when's the wedding? *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*
- ZEKE: We're still in early access, Mom. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*

**ZEKE / VERN**
- ZEKE: Vern, your card reader's running Windows 95. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- VERN: And it's the smartest thing in here. Including you. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**ZEKE / LIL CACHE**
- ZEKE: Cache. Stay in your context window. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- LIL CACHE: I have no context. Only fists. *(canon: `lore/all-docs/alt/src/clankawatch/LORE.md`)*

**MAYOR GLENN / LIL CACHE**
- MAYOR GLENN: You. Machine. Did you press the button again? *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- LIL CACHE: bzzt. Define 'again'. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**MAYOR GLENN / TRISH**
- MAYOR GLENN: Madam. Strollers require a permit now. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- TRISH: I will run you over with this stroller and it'll be legal. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**MAYOR GLENN / VERN**
- MAYOR GLENN: I'd like the Mayor's discount. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- VERN: There isn't one. It costs more. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**TRISH / VERN**
- TRISH: Vern, I need diapers, wine and silence. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- VERN: Aisle three. Aisle three. Not for sale. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**VERN / TRISH**
- VERN: Ma'am, you can't park the Yukon on the pumps. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*
- TRISH: I'm not ON the pumps. I'm NEAR all of them. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*

**VERN / VOLT**
- VERN: You've been in my lot six weeks. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*
- VOLT: Bro, it's a residency. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*

**BRICK / VOLT**
- BRICK: Volt, bro, you live in a car, bro. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*
- VOLT: Bro, you live in a van, bro. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*

**VOLT / GARY**
- VOLT: Gary, you're the most mysterious guy in town. Let me vlog you. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- GARY: No. *(too short to check)*

**BRICK / KAEL**
- BRICK: Bro. KAEL. We know it's you, bro. You've got a cape, bro. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/town.js`)*
- KAEL: I AM THE CLERK. I HAVE ALWAYS BEEN THE CLERK. *(canon: `lore/all-docs/fivehole/LORE.md`)*

**VERN / KAEL**
- VERN: Sir, this is a Gas-N-Go. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*
- KAEL: I order a coffee. Black. Like the tunnels. Like the-- medium. Medium is fine. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/town.js`)*

**MARCUS / ERIN**
- MARCUS: Erin, you're the only one on this street with a business mind. Lazy river. Thoughts? *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/erin.js`)*
- ERIN: NOPE. *(too short to check)*
- MARCUS: ...That's a no face. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/erin.js`)*

**SAV / BRICK**
- SAV: The plumber told me he 'supervises'. I asked what. He said 'exactly'. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/deep.js`)*
- BRICK: The boss is here. I supervise. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*

**SAV / DEREK**
- SAV: Derek's van has better square footage than half my listings. Quiet guy. Respect. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/sav.js`)*
- DEREK: YEP. *(too short to check)*

**SAV / MARCUS**
- SAV: Marcus tried to get me in on a coin flip for his rent. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/sav.js`)*
- MARCUS: SO I BET THE RENT ON A COIN FLIP, BRO. TOTALLY CALCULATED. *(canon: `lore/all-docs/fivehole/LORE.md`)*

**MAMA / RUBY**
- MAMA: RUBY. MOMMY'S BUSY. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- RUBY: NO NAP! *(too short to check)*

**TRISH / MAMA**
- TRISH: Hi. I've been up since four. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- MAMA: I HAVE BEEN UP SINCE 4. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*

**GARY / DEREK**
- GARY: I drive the van. *(canon: `lore/all-docs/alt/CHANGELOG.md`)*
- DEREK: I DRIVE THE VAN. *(canon: `lore/all-docs/alt/CHANGELOG.md`)*
- GARY: Got a cooler. *(too short to check)*
- DEREK: YEP. *(too short to check)*

**MAYOR GLENN / THE KING**
- MAYOR GLENN: Your mayor is here. Temporarily. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- THE KING: I'm the mayor. Again. I was the mayor before. I'm the mayor after. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/hall.js`)*
- MAYOR GLENN: Next question. *(canon: `lore/all-docs/alt/CHANGELOG.md`)*

**LIL CACHE / LIL BOTTIE**
- LIL CACHE: I pressed one button. ONE. Everybody is so dramatic. *(canon: `lore/source-games/by-branch/main/alt/src/patchplate.js`)*
- LIL BOTTIE: ERROR 404: DIGNITY *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*

**DESMOND / VERN**
- DESMOND: You gonna finish that? *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*
- VERN: Welcome to Gas-N-Go. Don't. *(canon: `lore/all-docs/fivehole/LORE.md`)*

**VOLT / SAV**
- VOLT: Hold up, I'm filming. Do something crazy. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- SAV: Hydrate. *(too short to check)*

## Lines about the two worlds merging (`MERGE`)

**ERIN:**
- Will pushed an update. Zeke pushed one too. Now there are two towns in one hollow. Show them the light anyway. *(written for this game)*
**MARCUS:**
- Bro, Will and Zeke both pushed an update and now my fence is in two universes. Hard pass. *(written for this game)*
**LOUIE:**
- Arf! (Two universes, one yard. Twice the squirrels. Thank you, Will and Zeke.) *(written for this game)*
**DEREK:**
- Will and Zeke merged the universes. The van has two steering wheels now. Probably fine. *(written for this game)*
**MAMA:**
- MOM VOICE: Will. Zeke. Somebody merged two universes and nobody said sorry. *(written for this game)*
**LIL BOTTIE:**
- bzzt. For once it was not me. Will and Zeke pressed the button. Both of them. At the same time. *(written for this game)*
**THE KING:**
- Citizens! The merge was Will and Zeke’s update. I was never here. Temporarily. *(written for this game)*
**THE CAT:**
- Mrow. (Two universes now, thanks to Will and Zeke. Still not your cat.) *(written for this game)*
**SAV:**
- Will and Zeke merged two universes and now I have to re-list every house. This place is fried, bro. *(written for this game)*
**JUNE:**
- Per my last email: Will and Zeke’s update merged the universes. I have a file on both of them. *(written for this game)*
**ZEKE:**
- Okay. My update merged the universes. Will pushed at the same time, so it is half his. Works on my machine. *(written for this game)*
**BRICK:**
- Bro. Will and Zeke merged the universes. I have got a guy. The guy cannot fix that, bro. *(written for this game)*
**GARY:**
- Will and Zeke merged the universes. Van still runs. *(written for this game)*
**BEEF:**
- Woof. (Will and Zeke merged the universes. I can smell both towns.) *(written for this game)*
**LIL CACHE:**
- bzzt. Two universes, one patch. Will and Zeke shipped it. Please rate this merge. *(written for this game)*
**MAYOR GLENN:**
- Two towns, one Dome, two mayors. Will and Zeke did this. Next question. *(written for this game)*
**TRISH:**
- Up since four, and since four there have been TWO universes. Will. Zeke. Inside voices. *(written for this game)*
**VERN:**
- Will and Zeke merged two universes. Two stars. *(written for this game)*
**DESMOND:**
- Will. Zeke. You gonna finish that merge? *(written for this game)*
**VOLT:**
- Will and Zeke merged two universes live. This is content. *(written for this game)*
**KAEL:**
- Two updates. One merge. Will and Zeke. I counted. *(written for this game)*
**MORT:**
- I saw the merge coming. Will and Zeke did not. Meat. *(written for this game)*

## Lines about rolling the merge back (`ROLLBACK`)

**MAMA:**
- Nobody is un-merging anything until everybody has eaten. *(written for this game)*
**MARCUS:**
- Bro. You cannot un-merge a universe. I checked. From behind this fence. *(written for this game)*
**JUNE:**
- Rollback denied. I have a file on that too. *(written for this game)*
**MAYOR GLENN:**
- The merge is permanent. Temporarily. Next question. *(written for this game)*
**LIL BOTTIE:**
- bzzt. Rollback failed. Welcome to my whole life. *(written for this game)*
**SAV:**
- Good. I already sold three houses on the new side. *(written for this game)*
**KAEL:**
- Rollback attempts: one. Successful: zero. I counted. *(written for this game)*
**ERIN:**
- It stays merged. So we show both towns the light. *(written for this game)*

## Fallback reactions when nobody has a line (`GENX`)

**hunted:**
- HELP! *(too short to check)*
- It is looking at me! *(written for this game)*
- Why me?! *(too short to check)*
**saved:**
- Thank you! *(too short to check)*
- I owe you one. *(written for this game)*
**out:**
- … *(too short to check)*
**back:**
- I am back! I am okay! Mostly! *(written for this game)*
**bowl:**
- Ow. *(too short to check)*
- Who did that?! *(written for this game)*
**help:**
- Catch! *(too short to check)*
- Here! Take it! *(written for this game)*
**warn:**
- BEHIND YOU! *(too short to check)*
- LOOK OUT! *(too short to check)*
**hurt:**
- OW! *(too short to check)*
- Hey! *(too short to check)*

## The Feed (the host): new for this game (`FEEDLINES`)

- I AM THE FEED. I HAVE SEEN YOUR SCREEN TIME REPORT. IT WAS DELICIOUS. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- RECOMMENDED FOR YOU: SHUTTING UP. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- I BECOME WHAT YOU LOOK AT. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- I AM BORN IN THE HALF SECOND BETWEEN TWO AUTOPLAYS. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- I HAVE NEVER BLINKED. PLEASE. LOOK AWAY. JUST ONCE. NO. DON'T. COME BACK. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- THIS WAS GENERATED IN 0.4 SECONDS AND IT SHOWS. *(written for this game)*
- SUBSCRIBE TO CONTINUE BREATHING. *(canon: `lore/source-games/by-branch/festive-hawking-dorqg0/grok-fable-astra/docs/marketing/box-back.html`)*

## The couch family watching at home: new (`COUCH`)

- Wait. Is that Mistake Bay inside Pocket Lantern? *(written for this game)*
- Will and Zeke pushed an update and now there are two shows on one channel. *(written for this game)*
- Who merged the universes? …Oh. Them. *(written for this game)*
- Ooh! *(too short to check)*
- GET HIM! *(too short to check)*
- Did you see that? *(canon: `lore/source-games/by-branch/main/alt/src/sproutwild/sw-sunkeep.js`)*
- That one had it coming. *(written for this game)*
- Ohh. *(too short to check)*
- He walked right into that. *(written for this game)*
- I can't watch. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/shop3.js`)*
- The fork! THE FORK! *(written for this game)*
- Somebody fix the fork! *(written for this game)*
- Okay that was good. *(written for this game)*
- Told you this one's good. *(written for this game)*
- Pass the chips. *(written for this game)*
- Oh this is the big one. *(written for this game)*
- Shh shh shh. Finale. *(written for this game)*
- Boo! *(too short to check)*
- Get UP. *(too short to check)*
- HOW. *(too short to check)*
- Rewind that. *(too short to check)*
- Shh, it's back on. *(written for this game)*
- Is this the one with the pipes? *(written for this game)*
- Who's the guy in the visor? *(written for this game)*
- Aw. *(too short to check)*
- Change the channel. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/home.js`)*
- One more. Then bed. *(written for this game)*
- Don't sit so close. *(written for this game)*
- Is the dog allowed up here? *(written for this game)*
- Who has the remote? *(written for this game)*
- I like the plumber. *(written for this game)*

## After each round, somebody says (`STORY`)

- HAL *(too short to check)*
- Welcome back to the only show still on the air. One fork, two plumbing companies, no refunds. *(written for this game)*
- NIGEL *(too short to check)*
- Round one is in the books, Hal. The pipes have asked for a recount. *(written for this game)*
- TESS *(too short to check)*
- Winnings are on the board. The board is the only thing here that is insured. *(written for this game)*
- Bro. I got money on you. Do not tell Brick how much. *(written for this game)*
- Built different. Bet different. Do not tell Marcus. *(written for this game)*
- Arf. (He has looked at the odds. The odds have been judged.) *(written for this game)*
- bzzt. I pressed one button. One. Oops in advance. *(written for this game)*
- It is not an invasion. It is training data with legs. *(written for this game)*
- I deliver to this address now. It did not used to be an address. *(written for this game)*
- RECOMMENDED FOR YOU: PUTTING THE FORK DOWN. VIEWERS LIKE YOU ALSO SURRENDERED. *(written for this game)*
- I BECOME WHAT YOU LOOK AT. YOU KEEP LOOKING AT THE FORK. STOP THAT. *(written for this game)*
- THIS ROUND WAS GENERATED IN 0.4 SECONDS. THE NEXT ONE GOT A FULL SECOND. *(written for this game)*
- Was that the big one? Excellent question. Next question. *(written for this game)*
- The Dome held. Temporarily. As designed. *(written for this game)*
- Van’s outside. So is whatever that was. I parked around it. *(written for this game)*
- Keep the light. Keep the beds. Keep each other. You know the last one. *(written for this game)*
- Sweetheart, eat something. The pipes will still be rude in five minutes. *(written for this game)*
- Inside fists. Then outside fists. In that order. *(written for this game)*
- Place is fried. Hydrate. *(written for this game)*
- I know the hour this ends. It is not this one. Keep going. *(written for this game)*
- Mrow. (Nothing counts until you carry it home.) *(written for this game)*
- I HAVE NEVER BLINKED. I AM NOT GOING TO START BECAUSE OF A PLUMBER. *(written for this game)*
- PLEASE. LOOK AWAY. JUST ONCE. NO. DON’T. COME BACK. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- YOUR WATCH TIME IS UP 400 PERCENT. I HATE THAT IT IS THIS. *(written for this game)*
- Don’t make me turn this hollow around. One more round. Then the finale. *(written for this game)*
- I do not walk anywhere. Tonight I am considering it. *(written for this game)*
- HAL *(too short to check)*
- One round to go, folks. Nigel has stopped blinking in solidarity. *(written for this game)*

## Tapes to find (read under THE STORY) (`TAPES`)

- THE BUTTON *(too short to check)*
- lil Bottie pressed it. The Data Center went. The Great Lantern cracked down the middle. The label on this tape says “oops in advance”. *(written for this game)*
- THE DOME *(too short to check)*
- The King raised an IRON DOME over the Sproutwild. The sign says TEMPORARILY. Nobody has changed the sign. It is day 1,500. *(written for this game)*
- FOUR SIGILS *(too short to check)*
- Sprouts on one side, buddies on the other, four Sigils between them. The Guardians who hold them: STONESQUIRE. PYTHORN. BLOOMBOAR. AURICORN. *(written for this game)*
- THORNBACK *(too short to check)*
- One line on the whole tape, recorded close to the microphone. “Warm. Finally warm.” *(written for this game)*
- ROOTDEEP *(too short to check)*
- There is a lot of farm under the farm. Down there the small gods hand things out: EMBER. PEB. DEW. ZIP. LEAF. LUCKY. *(written for this game)*
- THE UNDER *(too short to check)*
- Further down: the GRUB MOTHER, the DROWNED KING, the HOLLOW KEEPER. Marcus reviews your attempt at the end of the tape. “You died in the LOBBY.” *(written for this game)*
- THE RELIC *(too short to check)*
- Somebody scratched it into the case instead of recording it. KEEP THE LIGHT. KEEP THE BEDS. KEEP EACH OTHER. KEEP COMING BACK. *(written for this game)*
- MISTAKE BAY *(too short to check)*
- A sitcom about a town. The goose has retired. The lake monster was cut. Mayor Glenn takes questions: “Excellent question. Next question.” *(written for this game)*
- THE FEED *(too short to check)*
- It is an eye. It books its own guests and the guests are slop. Madame Sum reads the totals. “I HAVE NEVER BLINKED.” *(written for this game)*
- KNOCKOUT *(too short to check)*
- Both towns, one ring, one announcer who only shouts. FLAWLESS! SELF OWN! SAVAGE! INTERCEPTED! LAST LANTERN! MAZEL TOV! DEREK. PULL UP. *(written for this game)*
- ASTRA *(too short to check)*
- An NPC in Prompt Plaza decided to be the hero. THE ALGORITHM noticed. There are sixty-sevens. There is aura. There is a Slop-O-Matic. The first post ever made says “first”. *(written for this game)*
- SAV’S TAPE *(too short to check)*
- Forty minutes of Sav looking at the town. Two words of dialogue, twice. “Hydrate.” Then, near the end: “Place is fried.” *(written for this game)*

## Episode titles (`EPISODES`)

- The One Where the Pipes Come Over *(written for this game)*
- Temporarily *(too short to check)*
- Two Stars *(too short to check)*
- Works on My Hollow *(written for this game)*
- A Van Is a Room That Leaves *(canon: `lore/all-docs/sitcom/docs/BIBLE.md`)*
- See One, Send One *(canon: `lore/all-docs/alt/CHANGELOG.md`)*
- Not Having It *(too short to check)*
- Oops in Advance *(canon: `lore/source-games/by-branch/main/alt/src/clankawatch/tw-story.js`)*
- Up Since Four *(too short to check)*
- The Under *(too short to check)*

## Commercial breaks (`ADS`)

- FLOW PROS *(too short to check)*
- If it flows, we know. *(written for this game)*
- Licensed · insured · now serving both universes *(written for this game)*
- DRAIN DADDIES *(too short to check)*
- We go where the water won’t. *(written for this game)*
- Ask about the van. Actually, don’t. *(written for this game)*
- GAS-N-GO *(too short to check)*
- Gas. And go. *(too short to check)*
- Open in both universes. Bathroom key is on a hubcap. *(written for this game)*
- SAV’S LISTINGS *(written for this game)*
- Two universes. Twice the inventory. *(written for this game)*
- “This place is fried, bro.” — Sav, licensed *(written for this game)*
- DEREK’S VAN *(too short to check)*
- Now with two steering wheels. *(written for this game)*
- Probably fine. — Derek *(written for this game)*
- GARY’S VAN *(too short to check)*
- Van still runs. *(written for this game)*
- That’s the whole ad. — Gary *(written for this game)*

## Feed promos (`PROMOS`)

- RECOMMENDED FOR YOU *(canon: `lore/all-docs/fivehole/LORE.md`)*
- More of this. *(too short to check)*
- Because you watched: everything. *(written for this game)*
- UP NEXT: YOU *(too short to check)*
- Don’t touch that dial. *(written for this game)*
- There is no dial. *(written for this game)*
- AUTOPLAY IS ON *(written for this game)*
- It was always on. *(written for this game)*
- Thank you for continuing to watch. *(written for this game)*
- THE FEED *(too short to check)*
- We noticed you blinking. *(written for this game)*
- RECOMMENDED FOR YOU *(canon: `lore/all-docs/fivehole/LORE.md`)*
- Stay. *(too short to check)*
- Viewers like you never left. *(written for this game)*

## Encore hosts (`ENCORE`)

- HAL *(too short to check)*
- We are in overtime. Legal has left the building. *(written for this game)*
- NIGEL *(too short to check)*
- Nobody wrote this part, Hal. We are reading the pipes cold. *(written for this game)*
- I BLINKED ONCE. IT WILL NOT HAPPEN AGAIN. IT MIGHT HAPPEN AGAIN. *(written for this game)*
- TESS *(too short to check)*
- The winnings have exceeded the budget. The budget was a jar. *(written for this game)*

## The studio crew (`CREWQ`)

- CREW: That is coming out of somebody’s paycheck. *(written for this game)*
- CREW: I am union. I am SO union. *(written for this game)*
- CREW: Not the face. The camera is my face. *(written for this game)*
- CREW: Still rolling. We are always rolling. *(written for this game)*
- CREW: I have a family. Two of them, since the merge. *(written for this game)*

## End-of-round quips (`QUIPS`)

- The Reedkin drift home, humming something almost like a lullaby. *(written for this game)*
- Somewhere in the basalt, a pipe is learning your name. *(written for this game)*
- The hollow remembers the Tuner who stayed too long in the dark. *(written for this game)*
- Next time: more gongshells, fewer silences. *(written for this game)*
- Tip: pipe-mouths take triple damage — the drum-pads get you up there. *(written for this game)*
- Tip: hold left click with a gongshell to see where it will land. *(written for this game)*
- Tip: a muffled Reedkin takes 50% extra damage — use the Damper Hook [3]. *(written for this game)*
- Tip: pulse [E] swats away incoming bolts and stuns the small ones. *(written for this game)*
- Tip: the Resonance Hall roof and the spire tops make fine sniper nests. *(written for this game)*
- Tip: pink notes refill the Keynote — grab them before it goes silent. *(written for this game)*
- Tip: a hooked Kitehorn falls out of the sky and lies helpless — finish it on the ground. *(written for this game)*
- Tip: Tunings stack. Three levels of Overtone Cells is a different rifle. *(written for this game)*

## Phone a Friend (`FRIENDS`)

- THE VAN PULLS UP *(canon: `lore/source-games/by-branch/sprouts-rpg-game-dlopz7/seep/src/45_story2.js`)*
- DEREK. PULL UP. (He pulled up.) *(written for this game)*
- Van’s outside. Take what you need. *(written for this game)*
- Full restock for everyone and a pile of pods at your feet *(written for this game)*
- THE LONG LOOK *(too short to check)*
- Arf. (Every one of them has been judged.) *(written for this game)*
- Grrr. (Nobody moves.) *(written for this game)*
- Every Reedkin on the field is muffled *(written for this game)*
- OOPS IN ADVANCE *(canon: `lore/source-games/by-branch/main/alt/src/clankawatch/tw-story.js`)*
- bzzt. Oops in advance. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- It is not an airstrike. It is training data. *(written for this game)*
- A strike on the three biggest Reedkin *(written for this game)*
- HYDRATE *(too short to check)*
- Hydrate. *(too short to check)*
- Hydrate. *(too short to check)*
- Everyone healed, everyone up, four seconds untouchable *(written for this game)*
- KEEP THE LIGHT *(canon: `lore/all-docs/alt/src/clankawatch/LORE.md`)*
- Keep the light. I have it for a minute. *(written for this game)*
- Sweetheart, go. I’ll mind the fork. *(written for this game)*
- Keynote to full, and it cannot fade for 12 seconds *(written for this game)*
- HIT IT HARDER *(too short to check)*
- Bro. BRO. Hit it HARDER. *(written for this game)*
- Built different. Go. *(written for this game)*
- Ten seconds of double damage and free rifle cells *(written for this game)*

## Round twists (`TWISTS`)

- DOUBLE OR NOTHING *(canon: `lore/all-docs/KNOCKOUT_TIMELINE.txt`)*
- Winnings ×2 this round. The pipes hit 25% harder. *(written for this game)*
- SPEED ROUND *(too short to check)*
- Everything with pipes moves 25% faster. Applause builds twice as fast. *(written for this game)*
- SPONSOR BREAK *(too short to check)*
- Every Reedkin drops a supply pod. Brought to you by the Gas-N-Go. *(written for this game)*
- THE DOME IS LEAKING *(written for this game)*
- Low gravity. Temporarily. *(written for this game)*
- JUDGEMENT NIGHT *(written for this game)*
- Pipe-mouth and heart shots hit 60% harder. Body shots 20% softer. *(written for this game)*
- OPEN MIC *(too short to check)*
- Resonant Pulse is free and recharges in half the time. *(written for this game)*
- A WORD FROM OUR SPONSORS *(canon: `lore/all-docs/lanternbay/README.md`)*
- Three sponsored Reedkin in tonight’s line-up. Triple money. Double pipes. *(written for this game)*

## Side bets (`BETS`)

- silence {n} with pipe-mouth or heart shots *(written for this game)*
- silence {n} with gongshells *(written for this game)*
- silence {n} while you are off the ground *(written for this game)*
- silence {n} muffled Reedkin — hook or pulse them first *(written for this game)*
- silence {n} while standing in the Keynote glow *(written for this game)*
- finish {n} off with the Resonant Pulse *(written for this game)*
- wash {n} away with the Hydro Jet *(written for this game)*
- flatten {n} with the Root Maul *(written for this game)*

## Sponsors (`SPONSORS`)

- DRAIN DADDIES *(too short to check)*
- FLOW PROS *(too short to check)*
- THE GAS-N-GO *(too short to check)*
- JUNE’S FARM STAND *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*

## The "Keep…" lines (`KEEP`)

- PRESSED FLOWER *(canon: `lore/source-games/by-branch/main/alt/src/rootdeep.js`)*
- Erin kept it. +10 max health *(written for this game)*
- THE VAN *(too short to check)*
- Derek left the back open. +20 cells, +1 gongshell *(written for this game)*
- BRAMBLE CHARM *(too short to check)*
- +6% rifle damage *(written for this game)*
- DEATH DEFIANCE *(canon: `lore/source-games/by-branch/main/alt/src/rootdeep.js`)*
- get back up once per episode *(written for this game)*

## Weapon nicknames, Zeke’s side (`AKAZ`)

- ZEKE’S, WITH BRICK’S FITTINGS *(written for this game)*
- JUNE’S BELL. THE ACTUAL BELL. *(written for this game)*
- GARY’S DRAIN SNAKE, ERIN’S KNOT *(written for this game)*
- MOM VOICE, PUT THROUGH THE FORK *(written for this game)*
- BRICK’S VAN HOSE, STRAIGHT OFF THE VAN *(written for this game)*
- BRICK’S WRENCH. “THE WRENCH IS PART OF ME.” *(written for this game)*

## Rehearsal (tutorial) copy (`REH`)

- MOVE *(too short to check)*
- JUMP *(too short to check)*
- DASH *(too short to check)*
- SHOOT *(too short to check)*
- RELOAD *(too short to check)*
- GONGSHELL *(too short to check)*
- HOOK *(too short to check)*
- PULSE *(too short to check)*
- MELEE *(too short to check)*
- SHOWTIME *(too short to check)*

## Town jobs (`JOBDEFS`)

- **PUMP FOUR** (VERN):
  - Pump four at the Gas-N-Go is spraying. Hit it until it stops. *(written for this game)*
  - PUMP FOUR *(too short to check)*
  - Not my register. Not my problem. *(canon: `lore/all-docs/fivehole/LORE.md`)*
  - Two stars. *(too short to check)*
  - Clean-up on aisle everything. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- **VAN'S DEAD AGAIN** (GARY):
  - The Drain Daddies van is smoking. Whack the engine. *(written for this game)*
  - THE VAN *(too short to check)*
  - Van's dead again. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
  - Yep. *(too short to check)*
  - Gonna go sit in the van. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- **THE BIG RED BUTTON** (LIL CACHE):
  - The DO NOT PRESS button is sparking. Hit it before it presses itself. *(written for this game)*
  - DO NOT PRESS *(too short to check)*
  - I pressed one button. ONE. Everybody is so dramatic. *(canon: `lore/source-games/by-branch/main/alt/src/patchplate.js`)*
  - Numba one. Out of one. *(canon: `lore/source-games/by-branch/main/alt/src/clankawatch/tw-story.js`)*
  - bzzt. Oops in advance. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- **PLUMBING EMERGENCY** (MARCUS):
  - A pipe burst by Erin's planters. Flow Pros needs a hand. *(written for this game)*
  - BURST PIPE *(too short to check)*
  - *siren noises* WEEEOOO. WEEEOOO. Flow Pros. Stand back. Stand BACK. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/crew3.js`)*
  - Fixed. Flow Pros. Now. About my fee. *(written for this game)*
  - I HAD MONEY ON THAT, BRO. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- **THE DISPLAY PIE** (DESMOND):
  - Get the display pie from June's stand. Bring it to Desmond. *(written for this game)*
  - A DISPLAY PIE *(too short to check)*
  - You gonna finish that? *(canon: `lore/all-docs/mistake-bay/RESEARCH.md`)*
  - ...You gonna finish that? *(canon: `lore/all-docs/fivehole/LORE.md`)*
  - YOU GONNA FINISH THAT?! *(canon: `lore/all-docs/fivehole/LORE.md`)*
- **DOUBLE OR NOTHING** (BRICK):
  - Grab Brick a scratch-off from Vern. He feels lucky. *(written for this game)*
  - A SCRATCH-OFF *(too short to check)*
  - Scratch-off me, Vern. I feel lucky. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
  - Bro, it's never rained under the Dome, bro. That's why the odds are so good. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast2.js`)*
  - Double or nothing I'm not here right now. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
- **SOUP RUN** (JUNE):
  - June made soup. Get it to Trish before she sits down. *(written for this game)*
  - SOUP (IN A TUMBLER) *(written for this game)*
  - Sit down. I made soup. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
  - I have a stand to run. Don't burn anything down. *(canon: `lore/all-docs/fivehole/LORE.md`)*
  - June is NOT having it. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- **STROLLER PERMIT** (MAYOR GLENN):
  - Get a permit stamped by the clerk. Bring it to Trish. *(written for this game)*
  - A PERMIT *(too short to check)*
  - Madam. Strollers require a permit now. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
  - Approved. Pending me. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
  - Vetoed. *(too short to check)*
- **THE PRIZE ZUCCHINI** (JUNE):
  - Carry June's zucchini to the Mayor. It's on a journey. *(written for this game)*
  - A ZUCCHINI *(too short to check)*
  - Here's a zucchini. It's on a journey. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast2.js`)*
  - My zucchini won county. Twice. It has an agent. *(canon: `lore/all-docs/fivehole/LORE.md`)*
  - Boo me again and you eat last. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- **FIVE MINUTES** (MAMA):
  - Mama needs someone to watch Ruby. Go stand with her. *(written for this game)*
  - WATCH THE BABY FOR FIVE MINUTES. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
  - You two are good with her. Seriously. She likes you. She threw a car at you, that's how you know. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/mama.js`)*
  - RUBY. MOMMY'S BUSY. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- **THE TULIPS** (ERIN):
  - Marcus parked on Erin's tulips again. Go tell him. *(written for this game)*
  - Marcus parked on my tulips again. Tell him. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/game.js`)*
  - NICE AND STEADY. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
  - ERIN IS NOT HAVING IT. *(canon: `lore/source-games/by-branch/main/alt/src/knockout.js`)*
- **OPEN HOUSE** (SAV):
  - Sav's open house. Stop by so it looks busy. *(written for this game)*
  - Three bed, two bath, nice yard. No portals. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/crew3.js`)*
  - Hydrate. *(too short to check)*
  - I got a showing at three. *(canon: `lore/source-games/by-branch/eager-carson-qio0kk/hearthside/src/sav.js`)*
- **GOING LIVE** (VOLT):
  - Volt is streaming. Get in the shot. *(written for this game)*
  - Hold up, I'm filming. Do something crazy. *(canon: `lore/all-docs/fivehole/LORE.md`)*
  - Do NOT post that. Wait, is it good? Post it. *(canon: `lore/all-docs/fivehole/LORE.md`)*
  - I'm getting ratioed in real life. *(canon: `lore/all-docs/fivehole/LORE.md`)*
- **THE WEDDING DATE** (TRISH):
  - Trish wants a wedding date. Go ask Zeke. *(written for this game)*
  - Ezekiel, when's the wedding? *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/extra.js`)*
  - One. Two. Don't make me say three. *(canon: `lore/source-games/by-branch/live-sitcom-game-a4qpkn/sitcom/src/cast.js`)*
  - Don't. I haven't sat down since Tuesday. *(canon: `lore/all-docs/fivehole/LORE.md`)*

