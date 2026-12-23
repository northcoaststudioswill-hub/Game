# Your own recordings

The game makes all of its own music and sound, and it is finished like that. You do not need anything in this folder.

If you ever want real recordings in their place, make MP3 files with any sound generator, or with a microphone, and put them here.
Each one takes the place of one made-up sound. You can do one, or twenty, or all of them, in any order: whatever is missing stays as it is now.

## How

1. Pick a sound below, and paste its prompt into the generator.
2. Save it as an MP3 with exactly the name given, in this folder. Where it says 1 to 6, make six different ones from the same prompt, so that they do not repeat. One is enough to begin with.
3. Run `node build.mjs`. It says how many recordings it found, and puts them in `dist/sound/`.
4. Put the whole `dist` folder online, `sound` and all. A page opened straight from your disk is not allowed to read the files next to it, so there you will hear the made-up sounds.

You do not have to trim silence, match the volume, or make loops join up. The game does that.

## What to listen for

- **Hits** must be loud from the very start. Throw away any that build up to it.
- **Music** should have no singing, no slow beginning and no fade at the end.
- **A quiet and a full version** of one tune should sound like the same tune. The speed and key are in both prompts. The game changes from one to the other as the fight heats up.
- **Voices** should have no real words in them.
- MP3 at 96 kbps is plenty for music and backgrounds, and 64 for everything else. All of the first two groups together come to about 27 MB.

The gold and red warnings always keep the made-up sound on top, and sword hits keep some of it underneath, so that they are never late.

## The first 20: these make the biggest difference

**1.** `cut_steel_mid-1.mp3` to `cut_steel_mid-6.mp3`  
Your cut lands, with The Drowned Blade. 0.6 seconds, 6 different ones.

> A one-handed steel sword cuts cleanly through wet reeds and lands. A hard sharp crack at the very start, a firm thump of weight inside it, a short steel ring. Close, dry, single sound, no music, no voices, no echo.

**2.** `hew_mid-1.mp3` to `hew_mid-5.mp3`  
Laid under a heavy blow. 0.8 seconds, 5 different ones.

> A full two-handed sword blow lands. A violent crack at the very start, a deep body-shaking thump, wet debris falling after it. Close, dry, single sound, no music, no voices, no echo.

**3.** `parry-1.mp3` to `parry-6.mp3`  
A parry. The game plays it a step higher each time in a row. 1.2 seconds, 6 different ones.

> Two swords meet edge to edge and one is turned aside perfectly. A hard bright clang at the very start, then one pure clear ringing note that fades. Close, dry, single sound, no music, no voices, no echo.

**4.** `tune_title.mp3`  
The title. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Early morning on an empty beach. The glasses play the tune alone, then the bass clarinet answers underneath as if it had just woken up. 80 beats per minute, A dorian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

**5.** `tune_reeds_full.mp3`  
Floor 1, the Reed Flats, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Wading birds on a bright marsh. Quick pecking glasses over a wide-striding bass. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 112 beats per minute, D mixolydian, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

**6.** `tune_reeds_quiet.mp3`  
Floor 1, the Reed Flats, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Wading birds on a bright marsh. Quick pecking glasses over a wide-striding bass. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 112 beats per minute, D mixolydian, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

**7.** `tune_shore.mp3`  
Home. 72 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Home. An unhurried afternoon among friends who used to fight each other. The ukulele leads, somebody knocks along on a boat, and nobody is in a hurry to finish. 78 beats per minute, G major, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

**8.** `body_reed-1.mp3` to `body_reed-5.mp3`  
Something is cut. The body: Reedlings, Stilts, Mother Reed. 0.6 seconds, 5 different ones.

> Something made of dry reeds and beak is struck. Snapping stalks, a light hollow rattle. Close, dry, single sound, no music, no voices, no echo.

**9.** `break-1.mp3` to `break-5.mp3`  
Somebody’s stance breaks. 1.4 seconds, 5 different ones.

> A fighter’s guard is smashed open. A huge splitting crack at the very start, a deep drop underneath, then pieces of armour and shell scattering on the floor. Close, dry, single sound, no music, no voices, no echo.

**10.** `last-1.mp3` to `last-4.mp3`  
The blow that ends a room. 2 seconds, 4 different ones.

> One perfect sword cut that ends a fight. A single clean sharp stroke at the very start, then a long shimmering ring of the blade over silence. Close, dry, single sound, no music, no voices, no echo.

**11.** `tune_first_full.mp3`  
The One Who Ate First, once it does. 72 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. The one at the top of the stair, which has eaten nine people and still has their voices in it. Every instrument crowds onto the tune at once, lonely and relentless. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 138 beats per minute, D harmonic minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

**12.** `hurt-1.mp3` to `hurt-5.mp3`  
You are hit. 0.8 seconds, 5 different ones.

> A large soft squid is hit hard. A deep blunt punch at the very start, a wet slosh, a tiny offended squeak. Close, dry, single sound, no music, no voices, no echo.

**13.** `bite-1.mp3` to `bite-5.mp3`  
The bite that finishes somebody. 0.9 seconds, 5 different ones.

> A big beak snaps shut on something. A hard clack at the very start, a crunch, a gulp. Close, dry, single sound, no music, no voices, no echo.

**14.** `kill-1.mp3` to `kill-5.mp3`  
Something small is finished. 0.9 seconds, 5 different ones.

> A small creature made of odds and ends falls apart. A wet crunch at the start, then three or four light bits dropping on sand. Close, dry, single sound, no music, no voices, no echo.

**15.** `swing_mid-1.mp3` to `swing_mid-6.mp3`  
Your swing. 0.5 seconds, 6 different ones.

> A one-handed sword swings through empty air. A quick clean whoosh with a hard front edge. Close, dry, single sound, no music, no voices, no echo.

**16.** `tune_reed_full.mp3`  
Mother Reed, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. An old heron who has stood on one leg for a hundred years. Poised, dry, three quick steps and then perfect stillness. The clarinet leads. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 138 beats per minute, E dorian, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

**17.** `eat-1.mp3` to `eat-6.mp3`  
Eating. 1 seconds, 6 different ones.

> A large happy creature eats something whole with no manners at all. Fast wet chewing, a crunch, one deep swallow. Close, dry, single sound, no music, no voices, no echo.

**18.** `voice_reed-1.mp3` to `voice_reed-3.mp3`  
reed says something. Cut off when the line is over. 5 seconds, 3 different ones.

> An elderly heron, female, precise and dry: clipped nasal beak sounds with long pauses. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

**19.** `air_surf.mp3`  
The shore, and most of the story. 20 seconds, looped.

> Small lazy waves coming in on a sheltered sandy beach on a warm evening, now and then a pebble rolling. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

**20.** `dash-1.mp3` to `dash-6.mp3`  
A dash. 0.6 seconds, 6 different ones.

> A slippery squid shoots itself across a wet floor. A quick squelch of push at the very start, then a slick rushing slide. Close, dry, single sound, no music, no voices, no echo.

## Next

### Music

`tune_abbey_quiet.mp3`  
Floor 2, the Shell Abbey, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A chapel built of seashells. The reed organ plays a wonky hymn and the hand drum walks down the aisle. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 92 beats per minute, A minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_abbey_full.mp3`  
Floor 2, the Shell Abbey, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A chapel built of seashells. The reed organ plays a wonky hymn and the hand drum walks down the aisle. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 92 beats per minute, A minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_weir_quiet.mp3`  
Floor 3, the Thread Weir, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A loom the size of a mill. Interlocking plucked patterns that cross over and under each other without a stop. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 128 beats per minute, B minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_weir_full.mp3`  
Floor 3, the Thread Weir, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A loom the size of a mill. Interlocking plucked patterns that cross over and under each other without a stop. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 128 beats per minute, B minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_deep_quiet.mp3`  
Floor 4, the Lantern Deep, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Dark warm water with small lights in it. Glasses drift out of step with each other above a slow bass. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 100 beats per minute, E lydian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_deep_full.mp3`  
Floor 4, the Lantern Deep, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Dark warm water with small lights in it. Glasses drift out of step with each other above a slow bass. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 100 beats per minute, E lydian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_stair_quiet.mp3`  
Floor 5, the top, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. The last flight of a very long stair, all red. A climbing figure that never quite arrives, with a limp in it. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 132 beats per minute, C phrygian dominant, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_stair_full.mp3`  
Floor 5, the top, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. The last flight of a very long stair, all red. A climbing figure that never quite arrives, with a limp in it. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 132 beats per minute, C phrygian dominant, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`sting_win.mp3`  
A fight is over. 3 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: three glasses going up, and one dry knock on wood, like a hat being put back on. It is over inside 3 seconds and rings out into silence.

`sting_death.mp3`  
You are sent home. 5 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: the bass clarinet walks down four steps and sits. Not tragic. A wave comes in behind it. It is over inside 5 seconds and rings out into silence.

`sting_eat.mp3`  
You have eaten a master. 3 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: a deep organ swallow, a small guilty pause, and then one satisfied low note. It is over inside 3 seconds and rings out into silence.

`sting_spare.mp3`  
You have let a master go. 4 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: the ukulele plays the rising fifth and this time lets it hang there, kindly. It is over inside 4 seconds and rings out into silence.

`sting_floor.mp3`  
The next floor. 3 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: a climbing figure on wood and bass, four steps up, and a door opening onto more air. It is over inside 3 seconds and rings out into silence.

### Sounds

`cut_steel_light-1.mp3` to `cut_steel_light-6.mp3`  
Your cut lands, with Left and Right. 0.6 seconds, 6 different ones.

> A short light steel blade nicks through something soft and fast. Tiny bright tick at the front, almost no weight. Close, dry, single sound, no music, no voices, no echo.

`cut_steel_heavy-1.mp3` to `cut_steel_heavy-6.mp3`  
Your cut lands, with heavier swords. 0.6 seconds, 6 different ones.

> A heavy steel sword chops deep and stops. A crack at the very start, a thick low thud, a short dark ring of the blade. Close, dry, single sound, no music, no voices, no echo.

`cut_thin-1.mp3` to `cut_thin-6.mp3`  
Your cut lands, with Heron's Needle. 0.6 seconds, 6 different ones.

> A long thin rapier punches a small exact hole. A needle-sharp click at the start, then a high thin singing of the blade. Close, dry, single sound, no music, no voices, no echo.

`cut_iron-1.mp3` to `cut_iron-6.mp3`  
Your cut lands, with Penance. 0.6 seconds, 6 different ones.

> A huge slab of rough iron falls on something and goes through it. An enormous blunt crack at the start, very deep thud, a low iron groan. Close, dry, single sound, no music, no voices, no echo.

`cut_fire-1.mp3` to `cut_fire-6.mp3`  
Your cut lands, with The Wick. 0.6 seconds, 6 different ones.

> A burning blade strikes. A sharp crack at the start, a spit of flame, a short sizzle in wet flesh. Close, dry, single sound, no music, no voices, no echo.

`cut_rough-1.mp3` to `cut_rough-6.mp3`  
Your cut lands, with The Unfinished Sword. 0.6 seconds, 6 different ones.

> A broken stub of a sword is jammed in by hand. A dull ragged crunch, very close, with a scrape of rust. Close, dry, single sound, no music, no voices, no echo.

`hew_light-1.mp3` to `hew_light-5.mp3`  
Laid under a heavy blow by a light sword. 0.7 seconds, 5 different ones.

> A fast finishing thrust drives home. A tight hard punch of impact with a leathery snap. Close, dry, single sound, no music, no voices, no echo.

`hew_heavy-1.mp3` to `hew_heavy-5.mp3`  
Laid under a heavy blow by a heavy sword. 1 seconds, 5 different ones.

> A colossal overhead blow lands and shakes the floorboards. A massive crack at the very start, huge low boom, splinters. Close, dry, single sound, no music, no voices, no echo.

`body_jelly-1.mp3` to `body_jelly-5.mp3`  
Something is cut. The body: Lamplings, Ribbons, Midwives. 0.6 seconds, 5 different ones.

> A big jellyfish is struck. A thick wet wobbling slap. Close, dry, single sound, no music, no voices, no echo.

`body_shell-1.mp3` to `body_shell-5.mp3`  
Something is cut. The body: Barnacles, Snappers, Burrs, the Abbot. 0.6 seconds, 5 different ones.

> A thick seashell is struck and cracks. Chalky clack with small chips flying. Close, dry, single sound, no music, no voices, no echo.

`body_bell-1.mp3` to `body_bell-5.mp3`  
Something is cut. The body: Tollers, Auntie Salt. 0.6 seconds, 5 different ones.

> A heavy iron pot is struck with a sword. A short dull clank, damped at once by hand. Close, dry, single sound, no music, no voices, no echo.

`body_wood-1.mp3` to `body_wood-5.mp3`  
Something is cut. The body: Little Marrow, Pell, the post. 0.6 seconds, 5 different ones.

> A hollow wooden puppet is struck. A dry round knock with a rattle of loose joints. Close, dry, single sound, no music, no voices, no echo.

`body_flesh-1.mp3` to `body_flesh-5.mp3`  
Something is cut. The body: Old Verdict, the One Who Ate First. 0.6 seconds, 5 different ones.

> A blade lands in something large, damp and rubbery. A deep fat smack. Close, dry, single sound, no music, no voices, no echo.

`swing_light-1.mp3` to `swing_light-5.mp3`  
Your swing, with a light sword. 0.5 seconds, 5 different ones.

> A thin blade whips through empty air. Very fast, high and dry. Close, dry, single sound, no music, no voices, no echo.

`swing_heavy-1.mp3` to `swing_heavy-5.mp3`  
Your heavy swing. 0.8 seconds, 5 different ones.

> A huge blade is hauled round through the air. A slow deep whoosh that gathers and passes close by. Close, dry, single sound, no music, no voices, no echo.

`ward-1.mp3` to `ward-5.mp3`  
A cut that did not go in. 0.5 seconds, 5 different ones.

> A blade glances off a hard shell and skids. A flat tink and a scrape, no weight. Close, dry, single sound, no music, no voices, no echo.

`block-1.mp3` to `block-5.mp3`  
A guard held up too early. 0.5 seconds, 5 different ones.

> A sword is blocked badly at the wrong moment. An ugly jarring clank and a rattle in the wrist. Close, dry, single sound, no music, no voices, no echo.

`near-1.mp3` to `near-3.mp3`  
That would have been the end of you. 1.2 seconds, 3 different ones.

> Everything goes quiet: a blade passes a hair’s breadth away, a sharp intake of air, one slow heartbeat. Close, dry, single sound, no music, no voices, no echo.

`flick-1.mp3` to `flick-4.mp3`  
The sword is shaken dry. 0.5 seconds, 4 different ones.

> A wet sword is flicked clean with one snap of the wrist. A swish and a few drops on boards. Close, dry, single sound, no music, no voices, no echo.

`clean-1.mp3` to `clean-3.mp3`  
A fight without a scratch. 1.2 seconds, 3 different ones.

> A sword slides slowly into a well-oiled scabbard and clicks home. Close, dry, single sound, no music, no voices, no echo.

`charge-1.mp3` to `charge-3.mp3`  
A technique is ready. 0.8 seconds, 3 different ones.

> A drop of water falls into a tuned glass. A small rising chime, expectant. Close, dry, single sound, no music, no voices, no echo.

`empty-1.mp3` to `empty-3.mp3`  
You reached for a technique you do not have yet. 0.5 seconds, 3 different ones.

> A dry sucker pops off a table. Two dull small clicks, disappointed. Close, dry, single sound, no music, no voices, no echo.

`heal-1.mp3` to `heal-3.mp3`  
You mend. 1 seconds, 3 different ones.

> A warm bubble rises through thick liquid and settles. A soft contented gulp with a faint glass chime. Close, dry, single sound, no music, no voices, no echo.

`shot-1.mp3` to `shot-4.mp3`  
Something is thrown or fired at you. 0.6 seconds, 4 different ones.

> A creature spits a glowing blob. A quick wet pop and a flying hum. Close, dry, single sound, no music, no voices, no echo.

`boom-1.mp3` to `boom-4.mp3`  
Something very heavy lands. 1.2 seconds, 4 different ones.

> Something enormous drops onto a wooden deck. A deep boom at the very start, boards jumping, dust settling. Close, dry, single sound, no music, no voices, no echo.

`slam-1.mp3` to `slam-4.mp3`  
A big one throws its weight down. 1 seconds, 4 different ones.

> A huge soft body slams flat onto wet boards. A deep smack at the very start and a shudder. Close, dry, single sound, no music, no voices, no echo.

`gong-1.mp3` to `gong-3.mp3`  
A master is announced; the gong at home. 4 seconds, 3 different ones.

> An old cracked bronze gong is struck once with a padded beater. A dark swelling bloom, rough and slightly sour. Close, dry, single sound, no music, no voices, no echo.

`burst-1.mp3` to `burst-4.mp3`  
Something pops. 0.8 seconds, 4 different ones.

> A big sack of water bursts all at once. A tight pop at the start, a splash. Close, dry, single sound, no music, no voices, no echo.

`reel-1.mp3` to `reel-3.mp3`  
You are caught and pulled. 0.8 seconds, 3 different ones.

> A fishing line snaps tight and a wooden reel winds fast. Close, dry, single sound, no music, no voices, no echo.

`poised-1.mp3` to `poised-3.mp3`  
Somebody takes a stance. 0.8 seconds, 3 different ones.

> A fighter goes still. A bare foot turns on sand, a blade is raised, one quiet ting. Close, dry, single sound, no music, no voices, no echo.

`step-1.mp3` to `step-8.mp3`  
Your own feet. Quiet, and always different. 0.5 seconds, 8 different ones.

> One soft wet tentacle foot is put down and peels off again. Small, close, a little sticky. Close, dry, single sound, no music, no voices, no echo.

`slip-1.mp3` to `slip-4.mp3`  
A blow goes through where you were. 0.7 seconds, 4 different ones.

> A blade passes through empty air just after somebody has slid away. A soft airy shimmer, relieved. Close, dry, single sound, no music, no voices, no echo.

`grow-1.mp3` to `grow-3.mp3`  
Something new on your body. 1.8 seconds, 3 different ones.

> Something new grows out of a squid all at once. Wet stretching, small bubbles, a surprised pop at the end. Close, dry, single sound, no music, no voices, no echo.

`tread-1.mp3` to `tread-5.mp3`  
The big ones walking. 1 seconds, 5 different ones.

> One footstep of something the size of a house, heard through a wooden floor. Very low, soft and close. Close, dry, single sound, no music, no voices, no echo.

`tech_reed-1.mp3` to `tech_reed-3.mp3`  
A technique: Mother Reed’s cut. 1.2 seconds, 3 different ones.

> Three impossibly fast thin cuts in a row, like reeds in a gust. Close, dry, single sound, no music, no voices, no echo.

`tech_any-1.mp3` to `tech_any-3.mp3`  
A technique: any other. 1.2 seconds, 3 different ones.

> Somebody borrows a sword technique that is too large for them. A growling rush of air that rises and breaks. Close, dry, single sound, no music, no voices, no echo.

`die_skit-1.mp3` to `die_skit-3.mp3`  
Reedling, finished. 0.9 seconds, 3 different ones.

> A tiny bad-tempered marsh creature with a sword is beaten. One short reedy squawk, indignant. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`die_spear-1.mp3` to `die_spear-3.mp3`  
Stilt, finished. 0.9 seconds, 3 different ones.

> A tall thin stilt-legged bird folds up. A long descending honk. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`die_jelly-1.mp3` to `die_jelly-3.mp3`  
Lampling, finished. 0.9 seconds, 3 different ones.

> A glowing jellyfish goes out. A soft falling bubble of a sigh. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`die_shell-1.mp3` to `die_shell-3.mp3`  
Barnacle, finished. 0.9 seconds, 3 different ones.

> A fat barnacle is prised off. A grumpy hollow grunt and a pop of suction. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`fin_reed-1.mp3` to `fin_reed-2.mp3`  
The end of a fight with Mother Reed. 2.5 seconds, 2 different ones.

> Hundreds of dry reeds fall over one after another in a wave. Close, dry, single sound, no music, no voices, no echo.

`fin_other-1.mp3` to `fin_other-2.mp3`  
The end of a fight with anybody else. 2.5 seconds, 2 different ones.

> A great weight is put down for good on old boards, with a long creak. Close, dry, single sound, no music, no voices, no echo.

`ui-1.mp3` to `ui-5.mp3`  
Moving about a panel, and any small press. 0.5 seconds, 5 different ones.

> One light fingertip tap on a small dry piece of driftwood. Close, dry, single sound, no music, no voices, no echo.

`ok-1.mp3` to `ok-3.mp3`  
A choice is made. 0.5 seconds, 3 different ones.

> A smooth pebble is set down firmly on wood, with one quiet warm glass note. Close, dry, single sound, no music, no voices, no echo.

`page-1.mp3` to `page-4.mp3`  
A page of the story. 0.7 seconds, 4 different ones.

> One thick page of an old damp book is turned slowly. Close, dry, single sound, no music, no voices, no echo.

`scratch-1.mp3` to `scratch-4.mp3`  
Writing in the sand. 1 seconds, 4 different ones.

> A stick writes one short word in wet sand. Three or four firm gritty strokes. Close, dry, single sound, no music, no voices, no echo.

`found-1.mp3` to `found-3.mp3`  
Something is found. 1.3 seconds, 3 different ones.

> A small treasure is dug out of wet sand and wiped clean, with one bright ping of glass. Close, dry, single sound, no music, no voices, no echo.

`win-1.mp3` to `win-3.mp3`  
A good thing has happened. 1.5 seconds, 3 different ones.

> Four tuned drinking glasses are struck in a quick rising run by somebody pleased. Close, dry, single sound, no music, no voices, no echo.

`knock-1.mp3` to `knock-5.mp3`  
Knocking. 0.5 seconds, 5 different ones.

> One slow knock on a thick wooden step from underneath. Close, dry, single sound, no music, no voices, no echo.

`guest-1.mp3` to `guest-3.mp3`  
Somebody you know walks into a fight. 1.6 seconds, 3 different ones.

> Two confident knocks on a door, and it swings open with a creak. Close, dry, single sound, no music, no voices, no echo.

### Voices

`voice_toad-1.mp3` to `voice_toad-3.mp3`  
toad says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A gigantic old toad, male, ponderous: very low rumbling croaks that think before they arrive. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_abbot-1.mp3` to `voice_abbot-3.mp3`  
abbot says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A gentle old hermit crab inside a stone chapel, male, hollow and soft, with an echo of its own. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_cook-1.mp3` to `voice_cook-3.mp3`  
cook says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A bossy warm crab grandmother, female, quick and bubbling, always in the middle of something. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_puppet-1.mp3` to `voice_puppet-3.mp3`  
puppet says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A small excitable boy puppet, very high, wooden, jerky and enormously proud. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_first-1.mp3` to `voice_first-3.mp3`  
first says something. Cut off when the line is over. 5 seconds, 3 different ones.

> Nine voices, men and women, murmuring the same thing not quite together, low and tired. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_pell-1.mp3` to `voice_pell-3.mp3`  
pell says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A talkative lacquered scabbard, male, wooden and tubular, hopping from thought to thought. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_skit-1.mp3` to `voice_skit-3.mp3`  
skit says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A tiny reed creature, very fast, squeaky, eager to please. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

### Backgrounds

`air_reeds.mp3`  
Floor 1. 20 seconds, looped.

> A wide reed marsh in a light breeze. Dry stalks rustling, faint insects, shallow water. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

`air_drips.mp3`  
Floor 2, and under the step. 20 seconds, looped.

> The inside of a damp chapel made of seashells. Slow drips, a hollow hum of air. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

`air_creaks.mp3`  
Floor 3. 20 seconds, looped.

> The inside of a huge old wooden loom at rest. Slow creaks of beam and rope, a faint draught. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

`air_bubbles.mp3`  
Floor 4. 20 seconds, looped.

> Deep warm water at night, heard from inside it. Low pressure, slow small bubbles. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

`air_heights.mp3`  
Floor 5. 20 seconds, looped.

> Very high up on an open wooden stair. Thin steady wind and a far-off loose chain. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

## After that

### Music

`tune_shore3.mp3`  
Home, near the end and after it. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Evening round a fire with everybody there. The same people as in the afternoon, warmer, playing a little too loud, with the reed organ holding them together. 86 beats per minute, F major, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_under.mp3`  
Under the bottom step. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Under the water beneath a stair. The bass clarinet very low, slow knocks from the other side of the wood, one glass a long way off. 84 beats per minute, B minor, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_kid.mp3`  
Your student. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A very small student who has just been shown a sword cut and is doing it wrong with enormous confidence. Skipping ukulele, a squeaky high clarinet, one wrong note played proudly. 126 beats per minute, G major, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_coast_full.mp3`  
The coast: the raft and the first stop, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Drifting along a coast on a raft made of doors. A rowing rhythm in the wood and bass, cheerful and slightly lost. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 92 beats per minute, C mixolydian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_toad_full.mp3`  
Old Verdict, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. An enormous toad who is also a judge. Extremely slow and heavy, bass clarinet at the bottom of its range, long pauses before each verdict. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 63 beats per minute, C dorian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_abbot_full.mp3`  
The Abbot of Shells, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A hermit crab abbot with a chapel on his back. A grave organ procession that begins, against its will, to roll downhill. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 80 beats per minute, G phrygian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_cook_full.mp3`  
Auntie Salt, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A crab who has cooked in the same pot for forty years. Bustling and bossy, bubbling glasses, spoons on wood, never still. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 148 beats per minute, C lydian dominant, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_thread_full.mp3`  
The Twice-Born, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Two sisters in one coat who finish each other. Two ukuleles in canon, half a beat apart, that meet only at the end of each line. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 122 beats per minute, F sharp minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_puppet_full.mp3`  
Little Marrow, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A small boy puppet, very proud, worked by a very large hand. A jerky toy march on top and something huge and gentle underneath. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 156 beats per minute, A harmonic minor, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_lamp_full.mp3`  
The Lantern Duelist, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A polite duel in the dark by lantern light. Glasses flicker in short bursts, the bass waits and lunges. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 116 beats per minute, C sharp dorian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_moth_full.mp3`  
The Understudy, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A moth who has waited her whole life to go on. A theatrical tango with great swoops, a little overacted and truly heartfelt. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 112 beats per minute, G harmonic minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_pell_full.mp3`  
Pell, a scabbard who hops, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. An empty scabbard that hops after the sword it lost. A loping lopsided hop on wood and bass, stubborn, polite, a little heartbroken. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 146 beats per minute, D minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_kidduel_full.mp3`  
The fight with your student, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A student, now grown, fights the one who taught it. The skipping tune of a child, played fast, clean and serious, with affection. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 140 beats per minute, F dorian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`sting_turn.mp3`  
A chapter opens. 4 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: a page turns: glasses ask a question and the clarinet does not answer it. It is over inside 4 seconds and rings out into silence.

`sting_shut.mp3`  
A chapter closes. 5 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: the same question on the glasses, and now the clarinet answers it, gently. It is over inside 5 seconds and rings out into silence.

`sting_sand.mp3`  
Something has been written in the sand. 3 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: two soft plucked notes and a stick drawn through wet sand. It is over inside 3 seconds and rings out into silence.

`sting_whistle.mp3`  
Somebody remembers the whistle. 3 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: four notes on a small wooden whistle, thin and brave, heard from another floor. It is over inside 3 seconds and rings out into silence.

`sting_through.mp3`  
Through the door. 9 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: the rising fifth, held by all seven players, and the walk home underneath it, finished for the first time. It is over inside 9 seconds and rings out into silence.

### Sounds

`body_string-1.mp3` to `body_string-5.mp3`  
Something is cut. The body: The Twice-Born. 0.6 seconds, 5 different ones.

> A sword goes into tightly wound thread. Fibres popping, a low plucked thrum. Close, dry, single sound, no music, no voices, no echo.

`body_glass-1.mp3` to `body_glass-5.mp3`  
Something is cut. The body: The Lantern Duelist. 0.6 seconds, 5 different ones.

> A glass lantern is struck and does not break. A clink, a slosh of oil inside. Close, dry, single sound, no music, no voices, no echo.

`body_paper-1.mp3` to `body_paper-5.mp3`  
Something is cut. The body: The Understudy, letters. 0.6 seconds, 5 different ones.

> A blade goes through layers of dusty wing and stage costume. A papery rip with a puff of dust. Close, dry, single sound, no music, no voices, no echo.

`body_puff-1.mp3` to `body_puff-5.mp3`  
Something is cut. The body: Huffs. 0.6 seconds, 5 different ones.

> A swollen pufferfish is struck. A taut rubbery bop with a squeak of escaping air. Close, dry, single sound, no music, no voices, no echo.

`swing_fire-1.mp3` to `swing_fire-4.mp3`  
A swing with something burning. 0.6 seconds, 4 different ones.

> A torch is swung fast through the air. A fluttering roar of flame passing close. Close, dry, single sound, no music, no voices, no echo.

`swing_reedy-1.mp3` to `swing_reedy-4.mp3`  
Something thin swings at you. 0.5 seconds, 4 different ones.

> A long thin beak or reed whips past. A light nasal swish. Close, dry, single sound, no music, no voices, no echo.

`swing_wet-1.mp3` to `swing_wet-4.mp3`  
Something soft swings at you. 0.6 seconds, 4 different ones.

> A wet tentacle is flung through the air. A slippery fluttering whoosh. Close, dry, single sound, no music, no voices, no echo.

`swing_big-1.mp3` to `swing_big-4.mp3`  
Something large swings at you. 0.8 seconds, 4 different ones.

> Something the size of a cart swings past. A slow heavy rush of air with a creak in it. Close, dry, single sound, no music, no voices, no echo.

`kboth-1.mp3` to `kboth-3.mp3`  
You and your student land the same blow together. 1.2 seconds, 3 different ones.

> Two swords, one large and one small, land at exactly the same moment. One big crack with a small bright echo of itself inside it. Close, dry, single sound, no music, no voices, no echo.

`feint-1.mp3` to `feint-3.mp3`  
All of the wind-up, and then nothing. 0.7 seconds, 3 different ones.

> A big whoosh winds up and is stopped dead halfway, then a tiny smug click. Close, dry, single sound, no music, no voices, no echo.

`stretch-1.mp3` to `stretch-4.mp3`  
Growing, wearing and squeezing. 0.8 seconds, 4 different ones.

> A thick slimy body stretches slowly and snaps back. Rubbery creak, wet ending. Close, dry, single sound, no music, no voices, no echo.

`tongue-1.mp3` to `tongue-3.mp3`  
A tongue is cut. 0.7 seconds, 3 different ones.

> A long sticky tongue is snipped. A rubbery snap and a wet recoil. Close, dry, single sound, no music, no voices, no echo.

`tech_abbot-1.mp3` to `tech_abbot-3.mp3`  
A technique: the Abbot’s ring. 1.2 seconds, 3 different ones.

> A cracked chapel bell under water is struck and pushes the sea outward. Close, dry, single sound, no music, no voices, no echo.

`tech_cook-1.mp3` to `tech_cook-3.mp3`  
A technique: Auntie Salt’s ladle. 1.2 seconds, 3 different ones.

> A ladle of boiling soup is flung in a wide arc. Bubbling and a long hiss. Close, dry, single sound, no music, no voices, no echo.

`tech_puppet-1.mp3` to `tech_puppet-3.mp3`  
A technique: Little Marrow’s hand. 1.2 seconds, 3 different ones.

> Wooden limbs are jerked up on strings, clattering, then a big soft drop. Close, dry, single sound, no music, no voices, no echo.

`tech_lamp-1.mp3` to `tech_lamp-3.mp3`  
A technique: the lanterns. 1.2 seconds, 3 different ones.

> Five small glass lights wink on one after another, each a little higher, fizzing. Close, dry, single sound, no music, no voices, no echo.

`tech_thread-1.mp3` to `tech_thread-3.mp3`  
A technique: the Twice-Born’s thread. 1.2 seconds, 3 different ones.

> A long taut thread is drawn through the air and sings between two notes. Close, dry, single sound, no music, no voices, no echo.

`die_eel-1.mp3` to `die_eel-3.mp3`  
Ribbon, finished. 0.9 seconds, 3 different ones.

> A ribbon eel is cut short. A quick hissing whip and a small gurgle. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`die_bell-1.mp3` to `die_bell-3.mp3`  
Toller, finished. 0.9 seconds, 3 different ones.

> A creature shaped like a bell topples over. A muffled clonk and a groan from inside. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`die_clam-1.mp3` to `die_clam-3.mp3`  
Snapper, finished. 0.9 seconds, 3 different ones.

> A clam that bites is defeated. A last peevish snap and a flat little raspberry. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`die_urchin-1.mp3` to `die_urchin-3.mp3`  
Burr, finished. 0.9 seconds, 3 different ones.

> A spiny sea urchin rolls to a stop. A rattle of spines and a squeak. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`die_nurse-1.mp3` to `die_nurse-3.mp3`  
Midwife, finished. 0.9 seconds, 3 different ones.

> A kindly octopus midwife gives up. A soft clucking tut and a sigh. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`die_huff-1.mp3` to `die_huff-3.mp3`  
Huff, finished. 0.9 seconds, 3 different ones.

> A pufferfish deflates completely. A long embarrassed farting squeal that dwindles away. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`die_angler-1.mp3` to `die_angler-3.mp3`  
Angler, finished. 0.9 seconds, 3 different ones.

> An anglerfish is landed. A deep surprised gulp, and a small light going out with a tink. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`fin_toad-1.mp3` to `fin_toad-2.mp3`  
The end of a fight with Old Verdict. 2.5 seconds, 2 different ones.

> A gigantic toad lets out one last enormous reluctant croak and sits down. Close, dry, single sound, no music, no voices, no echo.

`fin_abbot-1.mp3` to `fin_abbot-2.mp3`  
The end of a fight with the Abbot. 2.5 seconds, 2 different ones.

> A chapel made of shell cracks in three places, each with a dying bell note, and tiny voices gasp. Close, dry, single sound, no music, no voices, no echo.

`fin_thread-1.mp3` to `fin_thread-2.mp3`  
The end of a fight with the Twice-Born. 2.5 seconds, 2 different ones.

> Two threads wound together are pulled apart, both singing, and one stops. Close, dry, single sound, no music, no voices, no echo.

`fin_cook-1.mp3` to `fin_cook-2.mp3`  
The end of a fight with Auntie Salt. 2.5 seconds, 2 different ones.

> A great iron pot tips over and all of the soup runs out, glugging, with the lid spinning last. Close, dry, single sound, no music, no voices, no echo.

`fin_puppet-1.mp3` to `fin_puppet-2.mp3`  
The end of a fight with Little Marrow. 2.5 seconds, 2 different ones.

> All the strings of a puppet are cut. Wooden limbs fall in a heap, and far above somebody huge catches their breath. Close, dry, single sound, no music, no voices, no echo.

`fin_lamp-1.mp3` to `fin_lamp-2.mp3`  
The end of a fight with the Lantern Duelist. 2.5 seconds, 2 different ones.

> A lantern is blown out in the deep. A soft thump of flame, sinking bubbles, and dark. Close, dry, single sound, no music, no voices, no echo.

`fin_moth-1.mp3` to `fin_moth-2.mp3`  
The end of a fight with the Understudy. 2.5 seconds, 2 different ones.

> A big moth in a costume collapses beautifully on a stage. Wings, dust, curtain rope, one pair of hands clapping. Close, dry, single sound, no music, no voices, no echo.

`fin_first-1.mp3` to `fin_first-2.mp3`  
The end of a fight with the One Who Ate First. 2.5 seconds, 2 different ones.

> Nine creatures breathe out at once inside one body, and then it is only one. Close, dry, single sound, no music, no voices, no echo.

`fin_pell-1.mp3` to `fin_pell-2.mp3`  
The end of a fight with Pell. 2.5 seconds, 2 different ones.

> An empty lacquered scabbard snaps open, clatters, rolls, and is still. Close, dry, single sound, no music, no voices, no echo.

`leave-1.mp3` to `leave-3.mp3`  
Something is put down where you said you would leave it. 0.9 seconds, 3 different ones.

> A small parcel is put down carefully on stone and patted once. Close, dry, single sound, no music, no voices, no echo.

`turn-1.mp3` to `turn-3.mp3`  
Something is turned round. 0.7 seconds, 3 different ones.

> A heavy wooden wheel turns one notch and clunks into place. Close, dry, single sound, no music, no voices, no echo.

`lid-1.mp3` to `lid-4.mp3`  
A lid. 0.7 seconds, 4 different ones.

> A small clay pot lid is lifted and set down again. Close, dry, single sound, no music, no voices, no echo.

`glow-1.mp3` to `glow-3.mp3`  
A light comes on. 1.4 seconds, 3 different ones.

> A paper lantern is lit. A match, a small soft whump, a warm hum. Close, dry, single sound, no music, no voices, no echo.

`clap-1.mp3` to `clap-3.mp3`  
One person, clapping. 1.2 seconds, 3 different ones.

> One single person claps slowly in a large empty theatre, three claps. Close, dry, single sound, no music, no voices, no echo.

`blade-1.mp3` to `blade-3.mp3`  
A sword comes down out of the sky into the boards. 1.2 seconds, 3 different ones.

> A sword falls from a height and sticks upright in a wooden floor, quivering. Close, dry, single sound, no music, no voices, no echo.

`string-1.mp3` to `string-5.mp3`  
One string goes. 0.8 seconds, 5 different ones.

> One thick puppet string snaps and whips upward with a low twang. Close, dry, single sound, no music, no voices, no echo.

`left-1.mp3` to `left-3.mp3`  
And goes again. 0.8 seconds, 3 different ones.

> Somebody leaves in a hurry. A swish of cloth, light feet, gone. Close, dry, single sound, no music, no voices, no echo.

`hands-1.mp3` to `hands-2.mp3`  
Hands reach in from above. 1.4 seconds, 2 different ones.

> Four huge wooden hands unfold high overhead. Creaking joints, ropes running. Close, dry, single sound, no music, no voices, no echo.

`hand-1.mp3` to `hand-2.mp3`  
The big hand is coming. 1.8 seconds, 2 different ones.

> Something gigantic falls slowly from very high up. A long growing rush of air. Close, dry, single sound, no music, no voices, no echo.

`walkon-1.mp3` to `walkon-2.mp3`  
Somebody makes an entrance. 1.4 seconds, 2 different ones.

> A stage door bangs, and one pair of grand footsteps walks on over hollow boards. Close, dry, single sound, no music, no voices, no echo.

`ally-1.mp3` to `ally-3.mp3`  
A friend lands a blow. 0.7 seconds, 3 different ones.

> A friendly sword joins in from the side. A bright quick clash. Close, dry, single sound, no music, no voices, no echo.

`bow-1.mp3` to `bow-2.mp3`  
A bow. 1.2 seconds, 2 different ones.

> A performer in a stiff costume bows deeply. Rustling cloth, a creaking floor. Close, dry, single sound, no music, no voices, no echo.

`flowers-1.mp3` to `flowers-2.mp3`  
Flowers are thrown. 1.4 seconds, 2 different ones.

> A few bunches of flowers land on a wooden stage, one after another. Close, dry, single sound, no music, no voices, no echo.

`curtain-1.mp3` to `curtain-2.mp3`  
The curtain. 2 seconds, 2 different ones.

> A heavy velvet stage curtain is hauled across on old wooden rings. Close, dry, single sound, no music, no voices, no echo.

`kcut-1.mp3` to `kcut-5.mp3`  
Your student swings. 0.6 seconds, 5 different ones.

> A very small wooden sword is swung with great effort. A thin toy swish. Close, dry, single sound, no music, no voices, no echo.

`khit-1.mp3` to `khit-5.mp3`  
And hits something. 0.6 seconds, 5 different ones.

> A small wooden sword bonks something. A light quick tock. Close, dry, single sound, no music, no voices, no echo.

`kparry-1.mp3` to `kparry-4.mp3`  
And parries. 0.6 seconds, 4 different ones.

> A tiny sword turns a blade aside. A small high ping, surprised at itself. Close, dry, single sound, no music, no voices, no echo.

`khop-1.mp3` to `khop-4.mp3`  
And hops. 0.6 seconds, 4 different ones.

> A tiny wet creature hops. A small sproingy squelch. Close, dry, single sound, no music, no voices, no echo.

`kouch-1.mp3` to `kouch-4.mp3`  
And is hit. 0.6 seconds, 4 different ones.

> A tiny brave creature is knocked over and pretends it did not hurt. A short high squeak, not human. Close, dry, single sound, no music, no voices, no echo.

`kcall-1.mp3` to `kcall-4.mp3`  
And calls you. 0.6 seconds, 4 different ones.

> A tiny eager creature calls out twice, rising. A chirp, not human and not a word. Close, dry, single sound, no music, no voices, no echo.

### Voices

`voice_thread-1.mp3` to `voice_thread-3.mp3`  
thread says something. Cut off when the line is over. 5 seconds, 3 different ones.

> Two sisters who talk in turns and overlap, light, female, quick, plucky and slightly metallic. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_puppet2-1.mp3` to `voice_puppet2-3.mp3`  
puppet2 says something. Cut off when the line is over. 5 seconds, 3 different ones.

> An immense kindly mother, female, unbelievably low and slow, heard from high above. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_lamp-1.mp3` to `voice_lamp-3.mp3`  
lamp says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A polite shy creature that speaks in soft hollow glass tones, neither male nor female. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_moth-1.mp3` to `voice_moth-3.mp3`  
moth says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A theatrical moth, female, breathy, swooping from a whisper to a flourish. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

### Backgrounds

`air_boil.mp3`  
Auntie Salt’s kitchen. 20 seconds, looped.

> A very large iron pot of soup at a slow boil, close by. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

`air_gulls.mp3`  
The coast. 20 seconds, looped.

> Open sea lapping at a raft, with gulls a long way off. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

`air_rain.mp3`  
With Pell. 20 seconds, looped.

> Soft steady rain heard from inside a small wooden box. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

`air_snaps.mp3`  
By the fire. 20 seconds, looped.

> A small driftwood fire on a beach at night. Soft crackle, sea far behind. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

## If you are enjoying yourself

These would take the total well past what a phone wants to download, so choose.

### Music

`tune_her.mp3`  
She remembers. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Somebody who is not here any more. Glasses and a single bowed bass note, a great deal of space, the tune left unfinished each time. 62 beats per minute, D major, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_up1_quiet.mp3`  
Floor 6, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Above the top of the stair, where nobody has swept. Open, windy and too bright, with long gaps. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 108 beats per minute, E lydian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_up1_full.mp3`  
Floor 6, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Above the top of the stair, where nobody has swept. Open, windy and too bright, with long gaps. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 108 beats per minute, E lydian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_up2_quiet.mp3`  
Floor 7, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A house full of clocks that do not agree. Ticking wood, and a waltz that keeps correcting itself. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 96 beats per minute, A harmonic minor, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_up2_full.mp3`  
Floor 7, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A house full of clocks that do not agree. Ticking wood, and a waltz that keeps correcting itself. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 96 beats per minute, A harmonic minor, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_up3_quiet.mp3`  
Floor 8, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. The inside of something enormous and asleep. Very low drum, breath in the reed organ, the tune in the bass. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 144 beats per minute, B dorian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_up3_full.mp3`  
Floor 8, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. The inside of something enormous and asleep. Very low drum, breath in the reed organ, the tune in the bass. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 144 beats per minute, B dorian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_coast_quiet.mp3`  
The coast: the raft and the first stop, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Drifting along a coast on a raft made of doors. A rowing rhythm in the wood and bass, cheerful and slightly lost. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 92 beats per minute, C mixolydian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_spit_quiet.mp3`  
The coast: the windy spit, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A strip of sand in a high wind. The clarinet is blown sideways and catches up. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 138 beats per minute, D lydian, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_spit_full.mp3`  
The coast: the windy spit, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A strip of sand in a high wind. The clarinet is blown sideways and catches up. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 138 beats per minute, D lydian, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_ring_quiet.mp3`  
The ring on the shore, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A friendly bout on the sand with everybody watching. Call and answer between ukulele and clarinet, with claps on wood. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 108 beats per minute, F major, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_ring_full.mp3`  
The ring on the shore, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A friendly bout on the sand with everybody watching. Call and answer between ukulele and clarinet, with claps on wood. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 108 beats per minute, F major, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_reed_quiet.mp3`  
Mother Reed, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. An old heron who has stood on one leg for a hundred years. Poised, dry, three quick steps and then perfect stillness. The clarinet leads. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 138 beats per minute, E dorian, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_toad_quiet.mp3`  
Old Verdict, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. An enormous toad who is also a judge. Extremely slow and heavy, bass clarinet at the bottom of its range, long pauses before each verdict. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 63 beats per minute, C dorian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_abbot_quiet.mp3`  
The Abbot of Shells, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A hermit crab abbot with a chapel on his back. A grave organ procession that begins, against its will, to roll downhill. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 80 beats per minute, G phrygian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_cook_quiet.mp3`  
Auntie Salt, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A crab who has cooked in the same pot for forty years. Bustling and bossy, bubbling glasses, spoons on wood, never still. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 148 beats per minute, C lydian dominant, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_thread_quiet.mp3`  
The Twice-Born, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Two sisters in one coat who finish each other. Two ukuleles in canon, half a beat apart, that meet only at the end of each line. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 122 beats per minute, F sharp minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_puppet_quiet.mp3`  
Little Marrow, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A small boy puppet, very proud, worked by a very large hand. A jerky toy march on top and something huge and gentle underneath. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 156 beats per minute, A harmonic minor, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_lamp_quiet.mp3`  
The Lantern Duelist, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A polite duel in the dark by lantern light. Glasses flicker in short bursts, the bass waits and lunges. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 116 beats per minute, C sharp dorian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_moth_quiet.mp3`  
The Understudy, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A moth who has waited her whole life to go on. A theatrical tango with great swoops, a little overacted and truly heartfelt. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 112 beats per minute, G harmonic minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_first_quiet.mp3`  
The One Who Ate First, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. The one at the top of the stair, which has eaten nine people and still has their voices in it. Every instrument crowds onto the tune at once, lonely and relentless. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 138 beats per minute, D harmonic minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_pell_quiet.mp3`  
Pell, a scabbard who hops, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. An empty scabbard that hops after the sword it lost. A loping lopsided hop on wood and bass, stubborn, polite, a little heartbroken. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 146 beats per minute, D minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_kidduel_quiet.mp3`  
The fight with your student, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A student, now grown, fights the one who taught it. The skipping tune of a child, played fast, clean and serious, with affection. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 140 beats per minute, F dorian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_horse_quiet.mp3`  
The Cavalry, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A seahorse cavalry of one, always late. Galloping wood blocks and a breathless clarinet that enters a bar after everybody else. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 168 beats per minute, C major, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_horse_full.mp3`  
The Cavalry, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A seahorse cavalry of one, always late. Galloping wood blocks and a breathless clarinet that enters a bar after everybody else. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 168 beats per minute, C major, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_pen_quiet.mp3`  
The Correspondent, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A crab who fights by post. Precise plucked figures like a typewriter, returned each time with a flourish, like a game with a net. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 122 beats per minute, E flat lydian dominant, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_pen_full.mp3`  
The Correspondent, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A crab who fights by post. Precise plucked figures like a typewriter, returned each time with a flourish, like a game with a net. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 122 beats per minute, E flat lydian dominant, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_house_quiet.mp3`  
Mrs Vacancy, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A guest house on legs whose landlady is delighted to see you. A cosy parlour waltz with very heavy footsteps. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 126 beats per minute, B flat major, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_house_full.mp3`  
Mrs Vacancy, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A guest house on legs whose landlady is delighted to see you. A cosy parlour waltz with very heavy footsteps. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 126 beats per minute, B flat major, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_rest_quiet.mp3`  
The sea itself, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. The whole sea, which does not mean any harm. Broad slow waves of organ and bass, with the glasses like light on top. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 116 beats per minute, A dorian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_rest_full.mp3`  
The sea itself, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. The whole sea, which does not mean any harm. Broad slow waves of organ and bass, with the glasses like light on top. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 116 beats per minute, A dorian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_upm1_quiet.mp3`  
The first master above, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Somebody very old who has not been asked to fight in a long time, and is stiff, and is remembering. It starts creaking and ends dangerous. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 104 beats per minute, F phrygian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_upm1_full.mp3`  
The first master above, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Somebody very old who has not been asked to fight in a long time, and is stiff, and is remembering. It starts creaking and ends dangerous. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 104 beats per minute, F phrygian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_upm2_quiet.mp3`  
The second master above, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Somebody very fast who never lands. Dry, running, whispering figures passed between glasses and ukulele. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 164 beats per minute, A minor, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_upm2_full.mp3`  
The second master above, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Somebody very fast who never lands. Dry, running, whispering figures passed between glasses and ukulele. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 164 beats per minute, A minor, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_upm3_quiet.mp3`  
The third master above, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Somebody precise to the point of cruelty. A machine of clock ticks and plucked notes in which one tooth of one wheel is missing. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 126 beats per minute, E flat harmonic minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_upm3_full.mp3`  
The third master above, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Somebody precise to the point of cruelty. A machine of clock ticks and plucked notes in which one tooth of one wheel is missing. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 126 beats per minute, E flat harmonic minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_upm4_quiet.mp3`  
The fourth master above, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Somebody large and kind who does not want to be doing this. A lullaby with a heavy tread. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 112 beats per minute, D mixolydian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_upm4_full.mp3`  
The fourth master above, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Somebody large and kind who does not want to be doing this. A lullaby with a heavy tread. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 112 beats per minute, D mixolydian, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_upm5_quiet.mp3`  
The fifth master above, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Somebody hungry. A greedy bass figure that swallows the ends of the other players’ phrases. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 150 beats per minute, C phrygian dominant, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_upm5_full.mp3`  
The fifth master above, once it does. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. Somebody hungry. A greedy bass figure that swallows the ends of the other players’ phrases. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 150 beats per minute, C phrygian dominant, in three, lilting. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_uplast_quiet.mp3`  
The last fight of all, before it gets hot. 60 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. The last fight, in front of a door. Every tune that came before is in it, passed from hand to hand, and for the first time the leap of a fifth is not followed by a step down. Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight. 138 beats per minute, D harmonic minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`tune_uplast_full.mp3`  
The last fight of all, once it does. 72 seconds, looped.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. The last fight, in front of a door. Every tune that came before is in it, passed from hand to hand, and for the first time the leap of a fifth is not followed by a step down. Full version, all seven players and a sharp edge. Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells. Urgent and exact, with room left between the hits. 138 beats per minute, D harmonic minor, in four. Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.

`sting_eater.mp3`  
The ending where everybody was eaten. 8 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: every player on one low note, very full, and one glass on its own afterwards. It is over inside 8 seconds and rings out into silence.

`sting_school.mp3`  
The ending where nobody was. 8 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: the players come in one by one until all seven are there, a little out of tune, very pleased. It is over inside 8 seconds and rings out into silence.

`sting_supper.mp3`  
The ending with soup. 8 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: spoons, a pot lid, and the tune played by people with their mouths full. It is over inside 8 seconds and rings out into silence.

`sting_between.mp3`  
The ending in between. 8 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: the tune with half of its notes missing, played as if that were how it went. It is over inside 8 seconds and rings out into silence.

`sting_andback.mp3`  
Up, and back down. 8 seconds.

> Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental. Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps. A single short musical phrase, not a loop: the walk down the stair again, slower, with the reed organ breathing out at the bottom. It is over inside 8 seconds and rings out into silence.

### Sounds

`cut_bone-1.mp3` to `cut_bone-5.mp3`  
Your cut lands, with a sword of bone. 0.6 seconds, 5 different ones.

> A sword carved from bone strikes hard. A dry hollow clack, brittle, with no ring at all. Close, dry, single sound, no music, no voices, no echo.

`cut_wood-1.mp3` to `cut_wood-5.mp3`  
Your cut lands, with a sword of wood. 0.6 seconds, 5 different ones.

> A heavy wooden practice sword lands squarely. A hard clean wooden crack and a round knock. Close, dry, single sound, no music, no voices, no echo.

`cut_glass-1.mp3` to `cut_glass-5.mp3`  
Your cut lands, with a sword of glass. 0.6 seconds, 5 different ones.

> A thick glass blade strikes without breaking. A bright glassy clink, a cold clear ring. Close, dry, single sound, no music, no voices, no echo.

`cut_stone-1.mp3` to `cut_stone-5.mp3`  
Your cut lands, with a sword of stone. 0.6 seconds, 5 different ones.

> A flint blade strikes. A hard stony chop with a crumble of grit after it. Close, dry, single sound, no music, no voices, no echo.

`cut_shell-1.mp3` to `cut_shell-5.mp3`  
Your cut lands, with a sword of shell. 0.6 seconds, 5 different ones.

> A blade made of razor shell strikes. A crisp chalky snap with a small bright edge. Close, dry, single sound, no music, no voices, no echo.

`cut_water-1.mp3` to `cut_water-5.mp3`  
Your cut lands, with a sword of water. 0.6 seconds, 5 different ones.

> A blade made of rushing water slaps through something. A hard wet smack at the start, a short hiss of spray. Close, dry, single sound, no music, no voices, no echo.

`cut_string-1.mp3` to `cut_string-5.mp3`  
Your cut lands, with a sword of string. 0.6 seconds, 5 different ones.

> A taut wire used as a sword slices. A sharp zip and a plucked metallic twang. Close, dry, single sound, no music, no voices, no echo.

`cut_paper-1.mp3` to `cut_paper-5.mp3`  
Your cut lands, with a sword of paper. 0.6 seconds, 5 different ones.

> A blade of stiff folded paper slices. A fast crisp paper cut, very dry and surprisingly mean. Close, dry, single sound, no music, no voices, no echo.

`glint-1.mp3` to `glint-3.mp3`  
Laid very quietly under the gold warning. 0.5 seconds, 3 different ones.

> A tiny glint of light on a blade. Two clean high glass pings, rising. Close, dry, single sound, no music, no voices, no echo.

`red-1.mp3` to `red-3.mp3`  
Laid very quietly under the red warning. 0.5 seconds, 3 different ones.

> A low rasping snarl of warning, like a saw drawn once across wood. Close, dry, single sound, no music, no voices, no echo.

`die_coast-1.mp3` to `die_coast-3.mp3`  
anybody along the coast, finished. 0.9 seconds, 3 different ones.

> A creature made of flotsam, rope and umbrella falls to bits. A squawk, a clatter, a flap. A cartoon animal noise and not a human one. Close, dry, single sound, no music, no voices, no echo.

`posted-1.mp3` to `posted-4.mp3`  
Coast: a letter is sent at you. 0.6 seconds, 4 different ones.

> A stiff envelope is flung hard through the air, spinning. Close, dry, single sound, no music, no voices, no echo.

`delivered-1.mp3` to `delivered-3.mp3`  
Coast: and arrives. 1 seconds, 3 different ones.

> A whole sack of post hits somebody at once. A thump and a flurry of paper. Close, dry, single sound, no music, no voices, no echo.

`lettercut-1.mp3` to `lettercut-4.mp3`  
Coast: a letter is cut in two. 0.6 seconds, 4 different ones.

> A sword slits an envelope in mid-air. A crisp rip. Close, dry, single sound, no music, no voices, no echo.

`sank-1.mp3` to `sank-3.mp3`  
Coast: part of the floor goes. 1.4 seconds, 3 different ones.

> A section of wooden raft gives way and is swallowed by the sea. Crack, gulp, bubbles. Close, dry, single sound, no music, no voices, no echo.

`flow-1.mp3` to `flow-2.mp3`  
Coast: the tide comes in. 2 seconds, 2 different ones.

> A shallow sheet of water rushes in across flat sand. Close, dry, single sound, no music, no voices, no echo.

`groan-1.mp3` to `groan-3.mp3`  
Coast: the wreck leans. 1.6 seconds, 3 different ones.

> The timbers of a big old wreck groan as it leans over. Close, dry, single sound, no music, no voices, no echo.

`gale-1.mp3` to `gale-2.mp3`  
Coast: the wind gets up. 2.2 seconds, 2 different ones.

> One hard gust of sea wind arrives, whistles in rope, and holds. Close, dry, single sound, no music, no voices, no echo.

`puffed-1.mp3` to `puffed-3.mp3`  
Coast: you are blown back. 0.8 seconds, 3 different ones.

> A big leather bellows blasts out one hard puff of air. Close, dry, single sound, no music, no voices, no echo.

`splash-1.mp3` to `splash-4.mp3`  
Coast: somebody goes overboard. 1.2 seconds, 4 different ones.

> A person-sized creature falls into the sea. One big satisfying splash and drips. Close, dry, single sound, no music, no voices, no echo.

`chain-1.mp3` to `chain-3.mp3`  
Coast: a chain runs out. 0.9 seconds, 3 different ones.

> A short length of wet anchor chain rattles out and pulls tight. Close, dry, single sound, no music, no voices, no echo.

`snap-1.mp3` to `snap-3.mp3`  
Coast: a rope is cut. 0.7 seconds, 3 different ones.

> A thick rope under great strain is cut and whips away. Close, dry, single sound, no music, no voices, no echo.

`inside-1.mp3` to `inside-2.mp3`  
Coast: an umbrella goes inside out. 0.8 seconds, 2 different ones.

> A big umbrella is blown inside out with a whump and a twang of ribs. Close, dry, single sound, no music, no voices, no echo.

`gasp-1.mp3` to `gasp-3.mp3`  
Coast: a bellows has to breathe. 0.7 seconds, 3 different ones.

> A leather creature that has held its breath too long gasps in air. Not human. Close, dry, single sound, no music, no voices, no echo.

`shutup-1.mp3` to `shutup-3.mp3`  
Coast: a limpet shuts. 0.5 seconds, 3 different ones.

> A limpet clamps itself down on rock. A short hollow thunk of suction. Close, dry, single sound, no music, no voices, no echo.

`aped-1.mp3` to `aped-3.mp3`  
Coast: somebody copies you. 0.8 seconds, 3 different ones.

> A small bird mimics a sword swish and gets it nearly right, twice. Close, dry, single sound, no music, no voices, no echo.

`landfall-1.mp3` to `landfall-2.mp3`  
Coast: the land arrives. 2.2 seconds, 2 different ones.

> A raft the size of a house runs aground. A tremendous grinding crunch and everything on it falls over. Close, dry, single sound, no music, no voices, no echo.

`hooves-1.mp3` to `hooves-3.mp3`  
Coast: the Cavalry. 1.2 seconds, 3 different ones.

> One wet seahorse gallops past at full tilt on hard sand. Quick clopping, passing close. Close, dry, single sound, no music, no voices, no echo.

`whistling-1.mp3` to `whistling-2.mp3`  
Coast: she whistles for it. 0.8 seconds, 2 different ones.

> Somebody whistles sharply with two fingers for a horse, once, going up and then down. Close, dry, single sound, no music, no voices, no echo.

`bugle-1.mp3` to `bugle-2.mp3`  
Coast: she is late. 1.4 seconds, 2 different ones.

> A dented bugle plays four notes of a charge, breathless and cracking on the last. Close, dry, single sound, no music, no voices, no echo.

`door-1.mp3` to `door-3.mp3`  
Coast: a door slams. 0.8 seconds, 3 different ones.

> A heavy front door with a brass letterbox slams shut. Close, dry, single sound, no music, no voices, no echo.

`key-1.mp3` to `key-2.mp3`  
Coast: a door that she does not ask about. 1.6 seconds, 2 different ones.

> An old key turns twice in a stiff lock and a door opens on a quiet room. Close, dry, single sound, no music, no voices, no echo.

### Voices

`voice_jelly-1.mp3` to `voice_jelly-3.mp3`  
jelly says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A drifting jellyfish, female, slow, watery and vague. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_clam-1.mp3` to `voice_clam-3.mp3`  
clam says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A grumpy clam, male, short snapping complaints. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_shell-1.mp3` to `voice_shell-3.mp3`  
shell says something. Cut off when the line is over. 5 seconds, 3 different ones.

> An old barnacle, male, hollow, creaking and suspicious. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_spear-1.mp3` to `voice_spear-3.mp3`  
spear says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A tall nervous stilt bird, breathy and wavering. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

`voice_elder-1.mp3` to `voice_elder-3.mp3`  
elder says something. Cut off when the line is over. 5 seconds, 3 different ones.

> A very old sea creature, male, cracked, deep and amused. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.

### Backgrounds

`air_wind.mp3`  
The spit. 20 seconds, looped.

> Strong steady wind across a bare spit of sand, grains hissing along the ground. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

`air_rope.mp3`  
The wreck. 20 seconds, looped.

> The hold of a wooden wreck in a gentle swell. Ropes stretching, water slapping the hull outside. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

`air_clock.mp3`  
The guest house, and floor 7. 20 seconds, looped.

> A stuffy old parlour with one slow wooden clock ticking evenly. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

`air_draught.mp3`  
Floor 6. 20 seconds, looped.

> Cold air moaning quietly under a very old door in a long empty corridor. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.

`air_hollow.mp3`  
Floor 8, and the last fight. 20 seconds, looped.

> The inside of an enormous dark space. A very low hum, as if something as big as a hill were asleep. Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.
