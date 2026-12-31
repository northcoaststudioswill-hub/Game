# Guardian events and the Iron Dome

Will, Dec 31 2026: "yes they are guardians so we need special guardian events". And yes, the Iron Dome should really keep you out of the Gloom.

**Rules that do not bend**
- The four Guardians are ONE OF A KIND. There is never a second one in the valley, they never roam as wild buddies, never evolve, never join the party or the box, never gather in herds.
  (An old save that already holds a BLOOMBOAR or AURICORN keeps it. Nothing is taken from a player.)
- No new characters, places or lore. New spoken lines: none for people. On-screen hints: plain, 8 words or fewer. Sigil colours and names as they are. No new lantern objects.
- One Guardian, one place at a time: while its sign or event is running, its arena body is not somewhere else.
- The boss fights, their numbers and their story steps stay as they are.

## Part one: SIGNS, before you light it
The land feels its Guardian before you meet it. A sign is short (8 to 25 s), happens while you keep full control, never hurts more than a stumble, can be missed without loss, and
points the way to the arena. It plays the first time you come into that Guardian's land while it is unlit and its story turn has come (or you are simply there), then at most once per game day.
- **STONESQUIRE, the walk on the walls.** Three slow stone knocks roll over the woods, birds go up, dust falls from the castle. High on the wall its great dark shape walks from one
  tower to the next, eyes burning, stops, looks straight at you, and comes down onto the road before the gate and strides in.
- **PYTHORN, the moving hill.** A long ridge of earth runs under the leaves toward you, circles you once with the ground trembling and roots cracking up, then runs off toward its arena, leaving a
  furrow of turned soil that glows faintly for a while. Follow it.
- **BLOOMBOAR, the dust on the road.** A column of dust on the ridge, then the great boar itself thunders past close by, bursting rocks and scattering dark petals. Stand in its way and it bowls
  you over (a tumble, 5 health at most). The torn petals lie in a trail to its arena.
- **AURICORN, the foal at dusk.** Something golden and dim stands on a rise in the Gloom and looks at you. Come within 18 m and it is gone in a breath of stars, and stands farther on. Three
  sightings lead to its arena. (The Gloom is always dim, so this does not wait for the clock.)

## Part two: THE ARRIVAL
When the fight begins each Guardian gets its own entrance of 2 to 3.5 s in place of the shared one (first try only; later tries use today's short one): STONESQUIRE assembles itself stone
by stone and plants its feet; PYTHORN bursts up through the arena floor and coils; BLOOMBOAR charges in across the ring and skids to a stop in front of you; AURICORN's stars draw a foal that opens its eyes.
Any button skips. The name banner stays.

## Part three: GUARDIAN DAYS, after you light it
A lit Guardian is awake for good, and lives in its land. In its arena you can **Greet** it once a day: it bows, its own voice, one heart.
Each game day at most ONE lit Guardian has a day out. From the day after the first is lit, chance rises until it happens, never two days running the same one unless only one is lit. You learn of it
by one quiet message in the morning ("BLOOMBOAR is out running today.") and its Sigil sign on the compass and map. Nothing is lost if you ignore it. You start it by walking up to it and pressing USE
("Run with BLOOMBOAR"). You can stop by walking away. It can be tried again the same day until you manage it; it pays once that day, and a little less when you only partly manage it.
Every event works for every party: no bond ability needed, though a fitting one makes it easier or prettier. About 40 to 70 s.
- **STONESQUIRE: THE FRIENDLY DUEL.** In the courtyard, one round, no health lost. It swings slowly and clearly; dodge well. Seven swings, getting quicker. Each clean dodge rings a stone like a bell and
  lights one of seven marks on the ring. It salutes at the end. A buddy can also block one by standing its ground (its move).
- **PYTHORN: THE ROOT RUN.** It dives and runs under the Hollow. Stay near the moving ridge; where it turns, flowers and buried things pop up out of the furrow for you to grab as you run. Fall far behind
  and it circles back once. It surfaces at the end in a wide coil with you in the middle.
- **BLOOMBOAR: THE FLOWER RUN.** It runs a loop of the Wastes and the bare ground blooms behind it, for a few seconds only. Run in its wake and touch the big blooms before they fold. The run leaves a
  ribbon of flowers that stays for the day.
- **AURICORN: THE STILL GAME.** It stands with its back to you on a hilltop. Walk up while it grazes, stand still when its ears go up and it looks. Move while it looks and it skips away to the next rise. Reach it, and it walks
  round you once, scattering stars, and the light stays round you until night.
Rewards use what is in the game (hearts, petals, a few materials, a full-bloom sprout, XP for the party). First time each: its guide page gets the note and a gold star. The first of each also leaves something small and
lasting to see at its arena (seven rung stones, a ring of roots in flower, the ribbon of flowers, a patch of star-grass).

## Part four: THE IRON DOME
Will's own 2D rule: "two Sigils open the Shore, three Gloom Hollow", and King Bibi drops the dome at four. The third part is kept here because AURICORN, the fourth Guardian, lives inside.
- Until you have three Sigils the dome is SOLID: on foot, jumping, gliding, swimming, bonded in any form (dash, climb, dig, smash, every grown form), dodging, being knocked back, by travel and by waking up. You see plates ring where you touch it.
- Where the two roads meet it (about 270,-213 and 93,-304) stand gates in the dome: shut plates. A DOME GUARD (the second guard who already exists) stands at the east gate and says the guard's own existing lines.
  USE on the wall or a shut gate reads: "IRON DOME, by order of KING BIBI. 'Temporary.'" (Will's words from the 2D game.)
- With three Sigils both gates open (a short, good-looking moment if you are near; otherwise one message: "A gate in the IRON DOME is open."). The rest of the dome stays solid until King Bibi drops it.
- Old saves: if the player is inside, has lit the GLOOM post, or has the PEAK post, and has fewer than three Sigils, the gates count as open. Nobody is ever shut in: you can always walk out from inside.
- Wild buddies, spawns, gatherings, trails, promise stones' looks and Guardian signs must not send you into the Gloom, or the Peak beyond it if it can only be reached that way, while it is shut. Flying over from the Peak or climbing round the back must not get you in.
- The goal words and the compass for the fourth Guardian lead to the nearest gate first.

## Shared shape
`G.guardians` (src/play/guardian.js, made by package "core"), created after G.battle and updated every frame in play:
- `list`: 4 entries `{i,sp,g,lit,away,mod}`; `get(sp)`; `today`: the sp having a day out or null; `event`: `{sp,kind:'sign'|'arrive'|'day',t,score,max}` or null; `greet(sp)`; `startDay(sp)`; `stop(why)`; `force(sp,kind)` for tests.
- Saved in `save.d.guard={signs:{sp:day},today:{sp,day,done},won:{sp:n},greeted:{sp:day},arrived:{sp:1}}`; old saves without it work.
- Emits `guardianSign{sp}`, `guardianDay{sp}` (morning), `guardianEvent{sp,kind,on,score,max,won}`.
- One module per Guardian, `src/play/guardian-<name>.js`, exporting `create(K,e)` and returning any of:
  `sign:{start(),update(dt)->true when over,stop()}`, `arrive(b)` a generator for the boss task runner, `day:{place()->{x,z}, label, hint, start(), update(dt)->true when over, stop(), result()->0..1}`, `keepsake(on)`, `dispose()`.
- `K` gives them: a body (one shared large model per Guardian, dark or lit, with `show/hide/pose/walkTo(path,speed)`), ground helpers, a ring and marks drawn with few draw calls, `hint(text)`, `count(n,max)` on screen, sounds and voice, safe camera nudge, pay().
- At most 6 extra draw calls and 1.5 ms a frame while an event runs, none when idle.
