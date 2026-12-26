# Production brief (from the boss)

Make the best **sci-fi soulslike with a Rust-like persistent world** you can. It opens from a link and is played by a real person who will judge it in the first minute, then in the first ten, then when they come back tomorrow.

It must have, and they must work:
1. **Souls**: weighty third-party-judgeable combat (stamina, dodge with i-frames, light and heavy attack, readable tells, hit-stop, lock-on or equivalent aim help), rest points that heal and respawn enemies, death that drops what you carry and lets you get it back, at least 4 enemy types and at least 2 real bosses, one with phases. Levelling or gear choices that matter.
2. **Rust**: gather, craft, build a base that stays, a survival pressure, upkeep and decay **while you are away**, and something that threatens the base. Return after hours and the world has moved on, and tells you what happened.
3. **Persistent shared world**: structures, deaths, bosses and gates live in the shared database. Other players online are visible and matter. It must also be excellent alone, with nobody online and no network.
4. **First minute**: playable within 5 seconds, teaches by doing, first hit within 20 seconds of starting. A title screen with a name worth remembering.
5. **An idea of its own**. One mechanic nobody else has, felt in the first ten minutes.

Bans: the giant kneeling knight and the sword-in-bonfire (every art candidate drew it), "You Died" copies, names or lore from existing games, placeholder text, features listed on screen that do not exist, emoji as icons. Fewer things, finished.

Quality bar: real animation (wind-up, strike, recovery you can see), impact (hit-stop, flash, particles, sound), sound from the first tap (synthesised), an environment with composition and landmarks rather than scattered boxes, no console errors, 60 fps on a mid-range phone.

How I grade (100): combat feel 25, survival and persistence loop 20, world and art 20, soulslike structure 10, original idea 10, first minute and clarity 10, stability on desktop and phone 5.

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

## STYLE ORDER FROM THE OWNER (06:25, overrides everything above on looks)
**No medieval look.** No cloaks, capes, hoods, robes, plate armour, knightly helms, pauldrons, swords, shields, lanterns, torches, crowns, antlers, skeletons, skull faces, gothic arches, candle-and-parchment panels, fantasy serif lettering. "Soulslike" is how it PLAYS, never how it looks.
**This is hard science fiction.** Pressure suits, visors, hoses, harnesses, exo-frames, hazard paint, stencilled numbers, thrusters, sensor clusters, servo limbs, composite panels, solar foil, antennae, LEDs, screens. People are workers, pilots, divers, salvagers. Weapons are powered tools: plasma cutters, breaching hammers, arc lances, rotary saws, rail drivers, mag-bars. Enemies are machines, drones, malfunctioning suits, alien biology. Light comes from headlamps, status strips, floodlights, reactors, stars.
Words too: anything on screen that sounds medieval changes ("hearth" -> reactor or heat core, "blade" -> cutter, "locker" is fine). Code names may stay.
Keep rigs, poses, timings and code; change what they wear, hold and are lit by. The old look is already archived for you.
Test: show a screenshot to a stranger with no text. If they could say "knight", "monk" or "undead", it fails.
