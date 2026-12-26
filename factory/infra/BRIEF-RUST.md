# Production brief: a Rust-like (from the boss; replaces every earlier brief for you)

The owner on all our ideas so far: "I don't really see how any of these are like rust." They were right. **The loop below IS the game.** A Rust player must recognise it inside a minute. Don't replace it, don't be clever instead of it.

## The loop, in this order, all of it
1. **Wake on a shore with almost nothing.** First person. A rock in your hand.
2. **Hit things to get things.** Trees, stone and ore nodes, barrels by the road, animals. Good hits feel great: chips, sound, the sweet spot that gives more.
3. **Craft.** Hatchet, pickaxe, bow, sleeping bag, then a workbench and better.
4. **Build a base from pieces that snap.** Foundation, wall, doorway, door, roof, upgraded twig -> wood -> stone -> metal. A lock on the door. A claim box that stops others building and eats upkeep. Storage. Decay without upkeep.
5. **Stay alive.** Hunger, cold, night, wounds.
6. **Go where the good loot is.** Two or three dangerous landmarks with armed guards or worse, and loot you can't get elsewhere.
7. **Guns.** Bow, then a crude shotgun or pipe gun, then something real. Shooting must feel good.
8. **Raid and be raided.** Break in through doors and walls with tools and explosives, take what's inside. Everything you carry drops when you die. Your sleeping body and your base stay in the world while you're offline, and you're told what happened.
9. **Something everybody runs for:** a timed event visible from everywhere.
10. **Other people.** Armed, visible, untrustworthy. With nobody online, rival survivors run by the game live on the same map with bases of their own that can be raided and that raid you. They're marked as the game's own, never passed off as real players.

## Everything else
Playable in 5 seconds, first tree hit within 20. Shared database for bases, storage, bodies and the event; live players through the room. Works alone and offline. Desktop (mouse look, with drag-look if pointer lock is refused) and phone (stick, drag to look, big thumb buttons). 60 fps on a mid-range phone: count triangles from the first hour, under 200,000 on screen. No console errors. No names, places or art from any existing game.

How I grade (100): is it Rust, the loop above, 30; gathering, building and shooting in the hands 25; world and look 15; persistence, raids and other people 15; first minute and clarity 10; stable on desktop and phone 5.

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

## Style limits from the owner
- **Not science fiction.** No spacesuits, planets, robots, lasers, spaceships, reactors.
- **Not medieval.** No knights, cloaks, castles, swords, lanterns-and-parchment, fantasy serif lettering, skeleton warriors.
- The world is scavenged and real: rust, plywood, corrugated iron, tarps, tyres, road signs, weather, daylight that matters. People are people, with hands.
- Pick a look nobody expects and that suits what you can draw in code.
