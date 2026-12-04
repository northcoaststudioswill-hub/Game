# Hold That Note! roadmap

## Next pass: two-player split screen (in progress)
- Proper two-player split-screen integration.
- Screen clutter tuned way back, but keep the game's character.
- Layout: side by side (user's choice).
- Wider view per half (VIEW (2P): Normal / Wide / Wider, default Wide), so the fun HUD bits can stay.
- TV frame in 2P: Full / Thin / Off. User wants to pick from dev screenshots.
- Lore pass and split-screen pass ship together (user's choice).

## After every gameplay system is finished: two-player tutorial
- Before the show starts.
- In depth: really explains what's going on.
- Don't start it until gameplay systems are done (user request).

## Playtest prep (build 12.04): desktop + Xbox first
- Prompts follow the last device used (pad / keyboard and mouse / touch), including weapon slots, tips, toasts, door pick, title and pause hints.
- Touch-screen laptops stay in desktop mode; using a mouse, keyboard or pad switches out of the phone layout.
- VIEW (1P) for desktop: NORMAL default (unchanged), WIDE / WIDER opt-in. Decide the default after the playtest.
- Gongshell drawn at 70% in the pulled-in views (split-screen, phone, 1P wide).
- Verified: two Xbox pads in split-screen drive two players independently; pause and resume from either pad.
- PLAYTEST.md is the tester sheet.
- Playtest flags: View on the pad, F8 on the keyboard; listed on the end screen, saved in localStorage 'ph_flags' (last 100). View no longer pauses (Menu does).
- Warning for controllers that the browser reads in non-standard mode (title screen, CONTROLLER tab, in-game toast).
- Fixed: a show started from the pad couldn't capture the mouse afterwards; a click now always retries.
- Perf: draw calls and triangles unchanged versus the pre-lore build.

## Phones held upright (build 12.05)
- Upright is a real layout now: no rotate banner, no landscape lock. Wider camera so the side view stays about 70°, a smaller held weapon, compact top panels, a full-width row of weapon slots, buttons above them, stacked door cards, and menus that wrap.
- Touch buttons hide while you pick a door, in both orientations.
- Still to check on real phones: very tall and very small screens.

## Cold open (intro movie)
- A 90-second in-engine cold open hosted by the Feed plays before the first show: the button, the merged towns, the Dome, the Reedkin, the Keynote, the neighbors, Will on the fork, and the goal (ten rounds, keep the Keynote humming, pick a door). Skippable, plays once, replay from THE STORY.
- Canon characters only say lines from the source games; the Feed's lines are new and listed in HANDOFF §6b.
- Next: the in-depth 2P tutorial, after the gameplay systems are finished.

## World props audit (build 12.08, published)
- Done: seven props drawn from lines the townsfolk already say (Desmond's couch, Mama's Yukon, Gary's cooler, Mort's minutes stand, Sav's sign, Kael's counter, Marcus's truck), plus crew kit (camera cables and road cases).
- Done: Volt no longer buried in the Choir Dais; the Yukon moved off the path; Sav's sign moved out from behind a boulder.
- Next idea: one prop for each remaining townsperson whose line names an object.

## Toward complete (after playtest prep)
- Seasons now keep their promise: each season won makes the next meaner (+12% health, +8% damage, +6% numbers, faster fire, more stars per season, capped at Season 5), on top of the existing +25% pay per season. Banner and title say so.
- COMFORT settings: screen shake slider, REDUCE FLASHING (softer light bursts, calmer red vignette, steady Feed eye, no blinking UI).
- Keyboard rebinding for player 1 (CONTROLS tab). Swaps on conflict; player 2 keys, Esc, M and ` stay reserved. Prompts and slot labels follow the bindings.
- RECORDS tab lists saved playtest flags with COPY ALL / CLEAR.
- Still open: in-depth 2P tutorial (after gameplay systems), defaults for the 2P TV frame and 1P view (after playtest).
