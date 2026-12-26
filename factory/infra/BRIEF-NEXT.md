# Production brief, next round (from the boss)

Make the best **sci-fi game with a Rust-like persistent world** you can. It opens from a link and is played by a real person who will judge it in the first minute, then in the first ten, then when they come back tomorrow.

It must have, and they must work:
1. **Action that feels great in the hands**: every input answers at once, hits have weight, danger is readable, sound from the first tap. At least 4 kinds of threat and 2 big set-piece encounters. Choices of gear or upgrades that matter.
2. **Rust**: gather, craft, build a base that stays, a survival pressure, upkeep and decay **while you are away**, and something that threatens the base. Return after hours and the world has moved on, and tells you what happened.
3. **Persistent shared world**: what players build and do lives in the shared database. Other players online are visible and matter. It must also be excellent alone, with nobody online and no network.
4. **First minute**: playable within 5 seconds, teaches by doing, the fun part within 20 seconds of starting. A title screen with a name worth remembering.
5. **An idea of its own**. One mechanic nobody else has, in the player's hands in the first 30 seconds and needing no explanation. A verb, not a rule.

Bans: names or lore from existing games, placeholder text, features listed on screen that do not exist, emoji as icons. Fewer things, finished.

Quality bar: real animation, impact (flash, particles, sound), an environment with composition and landmarks rather than scattered boxes, no console errors, 60 fps on a mid-range phone.

How I grade (100): action feel 25, survival and persistence loop 20, world and art 20, original idea 20, first minute and clarity 10, stability on desktop and phone 5.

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
