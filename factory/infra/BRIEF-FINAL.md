# Production brief: RUST LOOP, SCI-FI SOULSLIKE FOUNDATION (replaces every earlier brief)

The owner, on the Rust-like pitches: "Okay now you have the right idea. Can we integrate sci-fi souls like foundation over that, as the core loop the rust loop. I will build multiplayer later so the first versions can have bots."

So: **what you DO is Rust. How it FEELS is a soulslike. How it LOOKS is hard sci-fi.** A Rust player recognises the loop inside a minute. A souls player recognises the fight inside the first swing.

## Core loop (Rust), in this order, all of it
1. Wake on a shore with almost nothing: a rock in your hand.
2. Hit things to get things: growths/trunks for fibre and timber-equivalent, ore nodes, wreck barrels, animals. Good hits feel great, with a sweet spot that gives more.
3. Craft: hatchet, pick, bandage, spear, sleeping bag, workbench, then better.
4. Build a base from pieces that snap: foundation, wall, doorway, locked door, roof; upgrade scrap -> alloy -> armour. A claim box that keeps others from building and eats upkeep. Storage crate. Decay without upkeep.
5. Survive: food or air, cold nights, wounds.
6. Dangerous landmarks with armed guards and loot you can't get elsewhere; a real boss in at least one.
7. Guns: a crude bolt or pipe gun, then something real. Aim over the shoulder. Ammo is scarce and precious.
8. Raid and be raided: through doors and walls with tools and explosives; take what's inside. Time passes while you're away and you're told what happened.
9. A timed event seen from everywhere that everybody runs for.
10. **Bots are the other players.** Six to eight rival survivors on the same map living the same loop: they gather, build and lock bases, carry loot, fight you and each other, run for the event, raid you, and can be raided. Marked as bots in the title or menu, never passed off as real people.

## Foundation (soulslike)
Weighty melee: stamina, dodge with i-frames, light and heavy, readable wind-ups, hit-stop, stagger, lock-on. Third person. Your bed is your rest point: rest heals you and time moves. Dying drops EVERYTHING you carry in one pack where you fell; get back to it before somebody else does. Bots fight by the same rules as you.

## Built for multiplayer later
No online services now: no `claude.use`, save to localStorage only. But keep one clean world state: players and bots are the same kind of actor with the same inventory, base and actions, every world change goes through one function per action (`gather`, `craft`, `place`, `damagePiece`, `loot`, `die`), state is plain JSON. A `MULTIPLAYER.md` of half a page says where to plug the network in.

## Numbers that must hold
Playable in 5 seconds; first thing hit within 20. **Under 200,000 triangles and 150 draw calls on screen, checked before art is added, not after.** 60 fps on a mid-range phone. Bright enough to read on a phone in daylight, night included. Desktop: mouse look, with drag-look when pointer lock is refused. Phone: stick, drag to look, big thumb keys with drawn icons. No console errors. No names, places or art from any existing game.

How I grade (100): is it Rust 30; do gathering, fighting, building and shooting feel good in the hands 30; world and look 15; bots, bases and raids 10; first minute and clarity 10; stable on desktop and phone 5.

## House rules
- Your room is `/home/user/Game/factory/teams/<your team>/`. Work only there. **Never read, list or search another team's folder, `hiring/`, or anything else in the repository** (your own room and `infra/` only). Other teams exist; you know nothing about them. Transcripts are audited.
- Talk in your team chat: `echo "message" | node /home/user/Game/factory/infra/say.mjs <team> <yourname>`. Read it at `chat.md`. Speak like yourself, briefly and honestly; disagree when you disagree. You can also reach a teammate directly with SendMessage by surname (lowercase). Do not message anyone outside your team except the boss (`main`).
- Do not start other agents. Do not use git. Do not publish anything.
- Read `/home/user/Game/factory/infra/PLATFORM.md` before designing.
- Reply to the boss in under 120 words, with facts: what works, what doesn't, what you did not test.

## Build rules (round 2 onwards)
- The lead writes `DESIGN.md` in your room: one page of design, then the file list with ONE owner per file, the shared state shape, and each module's exports. Contracts first; then everyone builds at once. Edit only files you own; ask the owner for changes.
- The game runs at every moment. The lead first commits a skeleton that boots with stubs, so nobody is ever blocked.
- Order of work: one enemy that is a joy to fight, then the core loop, then content, then polish. Not the reverse.
- Characters are built in code: jointed bodies with a real silhouette, posed procedurally (idle breath, run cycle, wind-up, strike, recover, stagger, death). No capsules, no plain boxes as heroes.
- Look at your own screenshots with the Read tool, often, and be harsh. If a stranger would say "programmer art", it is not done.

## Rejected look (the owner's words were "fired")
The owner has already turned down one style, on sight: flat vector mannequins with a stick for a sword, a big disc of a moon over layered paper hills, empty ground, and a stock HUD of three flat bars, a row of rounded icon boxes and grey circles with words in them. If your screenshot could be described that way, redo it. Figures need weight, costume and pose; ground needs texture, debris and light; the HUD must look like it belongs to your world and nobody else's.

## STYLE ORDER FROM THE OWNER (overrides everything else on looks)
**No medieval look.** No cloaks, capes, hoods, robes, plate armour, knightly helms, pauldrons, swords, shields, lanterns, torches, crowns, antlers, skeletons, skull faces, gothic arches, candle-and-parchment panels, fantasy serif lettering.
**This is hard science fiction.** Pressure suits, visors, hoses, harnesses, exo-frames, hazard paint, stencilled numbers, thrusters, sensor clusters, servo limbs, composite panels, solar foil, antennae, LEDs, screens. People are workers, pilots, divers, salvagers. Weapons are powered tools: plasma cutters, breaching hammers, arc lances, rotary saws, rail drivers, mag-bars. Enemies are machines, drones, malfunctioning suits, alien biology. Light comes from headlamps, status strips, floodlights, reactors, stars.
Words too: anything on screen that sounds medieval changes ("hearth" -> reactor or heat core, "blade" -> cutter, "locker" is fine). Code names may stay.
Test: show a screenshot to a stranger with no text. If they could say "knight", "monk" or "undead", it fails.
