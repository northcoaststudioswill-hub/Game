# After the Review: Notes for the Developer

*Ambrose Vellacott-Nakamura, Bonus Stage Gazette. I promised you the useful version. Here it is, ordered by how much each item would move my score.*

**How I tested:** build 36.3 (`game29.html`, the copy with test hooks). Headless Chromium on a software renderer at 1–3 fps, 1280×720. I used real keyboard and mouse input throughout: held WASD, Space, C, X, E, R, M, V, F, G, Esc, and mouse look with pointer lock. Hooks: `window.__fast` (2–4 sim steps per frame) on long walks and rides only, never on jumps; `startFinale()` once, on a copy of my save, to see the ending. Nothing here judges frame rate or input latency; this machine can't. No page errors were thrown in any of my four sessions. Raw log: `PLAYLOG.md`.

Tags: **[bug]** broken · **[feel]** game feel · **[design]** structure or level design · **[content]** new stuff · **[polish]** presentation

---

## 1. Top five, by impact

1. **[design] The van plays the game for you.** Gary drives. The van vacuums every roadside bill (on my first causeway ride, $40 became $265 with no input from me). Supply runs come down to carrying a box ten metres and holding Space. This is the core loop, and it currently has the fewest decisions in the build. Fixes are in section 3.
2. **[feel] Camera occlusion is the most frequent thing that went wrong.** In about fifteen minutes of play the camera hid Brick behind Gary's van, behind the Lantern Hill sign, against the back of Brick's head on Mort's Wheel, against a basement stair wall, behind a lamp post in the park, and behind a bush in a finale shot. Repros are in section 2.
3. **[bug] The tutorial's "Talk to Gary" step can't be done as written.** Details in section 2. It's the first thing a new player tries to do with a character, and it fails.
4. **[design] Basements are one-room chores.** The City Hall job was seven gunk blobs and a drain: about two in-game minutes for $200. They're the "levels" of this game and they need to be built like levels.
5. **[feel] Off-screen speakers in the set pieces.** In the Big Glug, Zeke, June and Gary all react from nowhere. Either bring them to the pier, or cut to them.

---

## 2. Bugs (with repro)

**[bug] Tutorial step 6, "Talk to the crew: walk up to Gary and press E," boards the van instead.**
Repro: New game → tutorial step 6 → walk to Gary at the Brickland van → the prompt reads "E · Get in the van" → E opens "Where to?". The step stays at 6/10. In code, the boarding radius is 4.4 m from the passenger seat, and the seat is 1.24 m from Gary, so no talk prompt is ever reachable while the van waits. Talking to Zeke completed the step instead, because any talk counts. Fix: let E on Gary's side talk (give him a stage-direction reply), or reword the step to "talk to anyone" and point the pin at Zeke.

**[bug/design] Tutorial step 8 sends you to river bills that are under the gardens.**
Repro: step 8 says "Rooftops, ledges, the river." Walk to (43.8, 38) / (41, 41) / (38, 43.8). The bills sit at y −0.6 under the flower beds (Brick walks at y 0.8). They're `visible = true` but unreachable until the section is dug. Your notes say this is intended ("River bills sit 0.6 m down"); the tutorial text just hasn't caught up. Drop "the river" from the hint, or hide those bills until the dig.

**[bug, observed once] Brick walking on the sea floor.**
What I saw: I was steering down the Bayfront boardwalk (x≈40, z −186→−151) with `__fast=4` and drifted off the deck. Brick ended up at y −4.5 in mode `walk` (P.wl 0, swimLock −78), with the camera underwater and Brick invisible (`shots/13_bug_walking_on_seabed.jpg`). Holding S walked him about 15 m along the bottom. Space put him into `swim` and he surfaced. Retest at `__fast=2`, walking off the far end on purpose: he swam correctly. So the trigger may be a high sim step, or a particular side-edge entry. Worth a fuzz test of every water edge at several step sizes.

**[bug] Camera occlusion catalogue.**
- Gary's van, Brickland: walk to Gary's door. The camera sits behind the rear bumper and Brick is fully hidden (`raw/11_gary_prompt.jpg`).
- Lantern Hill summit (78, −61): the LANTERN HILL sign covers Brick completely (`shots/14_lantern_hill_sign_hides_brick.jpg`).
- Mort's Wheel: stand on a gondola near (−74, −80). The camera jams against the back of Brick's head (`raw/80_mortwheel_top.jpg`).
- City Hall basement entry: the camera starts pressed to the stair wall (`raw/45_basement_in.jpg`).
- Park, inner ring: a lamp post fills a third of the frame (`raw/35_park_walk1.jpg`).
- Finale: one shot is mostly bush (`raw/90_fin_13.jpg`).
Your bot-pass notes list trees and poles as known. Signs, vans and gondolas need the same collider stand-ins.

**[bug] The opening's Lil Cache shot is framed off-subject.** Lil Cache is cut off at the left edge while the frame centres on an ATM (`raw/sheet_open.jpg`, row 2, left).

**[polish] The ticker lags the game.** "BRICK: $X EARNED" stayed at $10 while the HUD said $40, and at $40 while the HUD said $265. "ACT ONE · SOMETHING IS OFF AT THE LAKE" kept scrolling for a full loop after the Big Glug. Rebuild the crawl's dynamic items when their value changes, not when the loop wraps.

**[polish] The bill totals disagree.** The pause board says "Bills: $X of $4660"; the end card says "$395 of $4920" (492 bills × $10). The 26-bill gap is probably the river-bed bills. Pick one definition.

**[polish] The title screen's keyboard Controls list omits the plunger (X / left-click), drain snake (G), phone (M), van (V) and rig (B).** Key bindings and the controller map both have them, so a keyboard player reading the title screen never learns the plunger key.

**[polish] Door prompts win over everything.** Standing near City Hall's cellar door, pressing E to reach the van put me back into the finished basement. Once a job is done, its door shouldn't sit at the top of the E priority list.

**[polish] Basement lighting.** The City Hall cellar walls and floor carry a dappled, leafy shadow pattern, which reads as sunlight through trees in a room lit by one bulb.

**[design] Skip tutorial leaves you without the hydro jet and doesn't say so.** After Pause → Skip tutorial, F did nothing (Zeke had shipped 0 of 6 updates). Either grant the jet on skip or show a toast: "Zeke has your first update."

---

## 3. Game feel

- **[feel] Let Brick drive the runs.** The engine already lets Brick drive (Sell dabs: W/S gas, A/D steer). Use that for supply runs: Brick drives out, Gary drives back with the cargo, or the reverse. Let par times reward lines you choose, not a held Space.
- **[feel] Stop the van auto-collecting bills,** or make it the Cash magnet upgrade from Zeke's patch list. Road bills should be a reason to get out and run. They currently pay for nothing.
- **[feel] Step-up height out of water.** Climbing from sand onto the Bayfront promenade (a 1.13 m kerb) needs a jump; walking into it just stalls. Two swim-jumps at the boardwalk's end (1.4 m deck) didn't get me up. Mario 64 lets you spring out of the water onto a ledge; Brick already has a ledge grab on land, so allow it from swim too.
- **[feel] The lake bed.** Before the Glug, stepping off the pier drops Brick onto the lake bottom, fully submerged and walking (y −3), with no swim state. If it's meant to be a wade, make it shallower than Brick is tall. If it's meant to be a swim, swim.
- **[feel] Input buffer for the plunger combo.** At my frame rate the third hit only came out when I mashed. That may be the test rig; but if the queue window is a fixed sim-time slice, check it with a human at 30 and 60 fps.
- **[polish] Night lighting.** At 1–2 a.m. on Main Street the sky is purple but the street is lit like late afternoon, and the lamps don't read as on. Drop the ambient light, make the lamps visibly lit, and let the shop signs glow. The ticker is already doing the night ("NIGHT FALLS ON MISTAKE BAY. LOCK YOUR STUFF."); the lighting should too.

---

## 4. Level design and the map

- **[design] Basements as levels.** Keep the one-room job as the "first visit," then open a second room for a return visit: Banjo-style, with a reason to come back with a new Zeke update. Every basement already has a client with a voice; let the room be built around their joke (see section 5).
- **[design] The hills, regraded.** Lantern Hill (6.0 m) and Mort's Wheel (6.7 m) now look right from the shore and play like lawns. That's fine, *as long as* the climb lives on the props. The Mort's Wheel part at y 27.3 is the right instinct. Give every hill one readable vertical route from the bottom, with a bill trail up it, so the player sees the line before running it (the Mario 64 "coin trail as tutorial" trick).
- **[design] The centre park works.** The paving, benches, pier and lake square read cleanly after 36.3. After the Glug, though, the cracked bed is an empty arena. Put something in it: the plug, spawns, a Vern receipt, puddles.
- **[design] Main Street is your Delfino.** It's dense and readable. Its gap is rooftops: give the Gutter/High Tide roof walkway a route up, and put the Gas-N-Go J token (on its roof) on that same route.
- **[design] The causeway is the best view in the game,** and right now you only see it from a passenger seat. Put a reason to walk it (a J token on a lamp, a Glenn sign on the rail).
- **[polish] HUD clutter during the tutorial's mission list.** The 11-item checklist covered the area name card ("DOG PARK" half under it). Collapse the list to the tracked mission after the first view.

---

## 5. Ideas: new mechanics and content (cast already in the game only)

*Anything that adds lore is marked as a suggestion, not canon.*

- **[content] Booth commentary on platforming.** Hal and Nigel already call basements. Let them call a long jump chain, a wall-kick run, or a ground pound from a height, the way a sports booth calls a highlight. You'd be using the voices you have to reward play you author. *(Suggestion, not canon: what they say about moves.)*
- **[content] H.O.A. quiet hours as a night mechanic.** The ticker says "NO AUDIBLE JOY AFTER 9 P.M." After 9, ground pounds and plunger pops near houses could log noise complaints; past a threshold the swear jar takes $250. That turns night into a stealth-ish mode with stakes and a joke. *(Suggestion, not canon.)*
- **[content] Themed basements from lines you already have.** Vern's Gas-N-Go basement: blue slushie gunk that rises if you're slow (you already have blue gunk and his "Fine. Two stars."). Mayor Glenn's City Hall basement: the TEMPORARY boxes become a stacking or climbing puzzle. Mort's cellar: the canon jars as a careful-don't-break room. *(Suggestion: the mechanics; the props are from your notes.)*
- **[content] Gary's stage directions as gameplay feedback.** "(Gary winces for you.)" already exists. Use his stage directions as a live grade on your driving once Brick drives: a clean line gets "(Gary nods once.)", a kerb gets a wince. No new speech, so the one-sentence rule holds. *(Suggestion.)*
- **[content] Zeke's patch notes as temporary modifiers.** You already have "0.47: Spawns now multiply. (Known issue.)" Daily "known issue" patches could change one rule for a day: low gravity, a slippery plunger, double bills on rooftops. That's a cheap way to vary the loop. *(Suggestion, not canon.)*
- **[content] Volt's ring light as a photo mode.** Volt films at the pier and "doesn't walk anywhere." A Volt-run photo mode with challenges (shoot Brick mid-dive over the drained lake) fits him and gives the beauty spots a use. *(Suggestion, not canon.)*
- **[content] The drained lake as a Glug-day hub.** Once it's empty, put the first dig, a spawn nest and a Vern receipt in the bed, so the place you broke becomes where you start fixing it. *(Suggestion.)*

---

## 6. Protect these. Do not touch.

- **The Channel Six framing:** the LIVE bug, the ticker, the booth, the "DID BRICK BUILD A LAZY RIVER? YES." end card.
- **Gary in parentheses.** The stage directions are the best running gag in the build, and saving his one sentence for the end works.
- **The Big Glug** as the inciting incident: DO NOT PULL, the plug, the whirlpool, "That's how you know it's the good chain."
- **The phone as an object in Brick's hands,** and the People tab's live whereabouts and moods.
- **The pause Today board:** every goal named, every count visible.
- **The options and accessibility suite:** full key rebinding, text size up to Largest, shake scaling, reduce flashing, notifications filter.
- **Zeke shipping Brick's moves** as diegetic patch notes ("Works on my machine." / "Is that a bug or is that just you?").
- **Calling somebody a J as a buff.** A running insult turned into a power-up is a genuinely good idea. Keep it.
- **Continue on the title** with day, cash, parts and time played. Small, and classy.

---

## 7. The next three builds

**Build 37: "Clear View" (camera and onboarding)**
- Collider stand-ins for signs, vans and props so the camera pulls in front of them; a check of every van stop and summit.
- Fix tutorial steps 6 and 8; make Skip tutorial grant the hydro jet.
- Cut to the speakers in the Glug (or bring Zeke, June and Gary to the pier).
- Sync the ticker values; one bill total; add the missing keys to the title Controls list.
- Investigate the sea-floor walk at several `__fast` values and every water edge.

**Build 38: "A Van Is a Room That Leaves" (make driving play)**
- Brick drives supply runs, with par times; Gary's stage directions grade the line.
- The van stops auto-collecting bills unless Zeke ships Cash magnet.
- Make the supply-run pickup a small challenge: carry the crate across a rooftop or a busy forecourt with one jump.

**Build 39: "We Go Deep" (basements and night)**
- One basement rebuilt as a real two-room level (Vern's, with the rising blue slushie) as a template for the other five.
- Night lighting pass: ambient down, lamps and signs on; H.O.A. quiet hours as the first night rule.
- Play one full river section from start to finish (dig → tile → part → fill) by hand, and time it. That number decides how long the game is.

*All gas, bro. Mind the brakes.*
