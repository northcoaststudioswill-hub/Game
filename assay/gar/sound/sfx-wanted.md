# Sound effects worth recording

> **Done (most of it).** The pipe's knocks, the heartbeat, the hum and the quiet room stay as the game's own sounds.
>
> **Automatic.** `python3 sound/make_sfx.py` (run from `assay/gar`) makes every sound below with ElevenLabs,
> plus the "life" sounds (birds, crickets, frogs, an owl, flies, drips, steam) and their background beds, and writes
> `src/game/sfxlist.js` so the game plays them. It needs the key's **Sound Effects** permission. Music and stings are
> left alone on purpose. Until a sound exists the game plays its own synth version, and the life layer already plays
> synth birds, crickets and drips. When publishing, add the new `sound/fx/*` and `sound/amb/*` files.

Every sound in the game today is made by code: shaped noise and tones (`src/game/audio.js`). It works, but it sounds
like a synth. Real recordings in the places below would make the biggest difference. This only covers sounds the
game already plays. Nothing here is new: each one replaces a sound you already hear, in the same spot.

**How to make them:** ElevenLabs → Sound Effects. Paste the prompt, set the length, and switch on **Loop** for the
ones marked loop. Two or three takes of the short hits are great: the game can pick one at random each time, so a
fight doesn't repeat the same clang. Send them named as in the first column (or any name; I can tell what they are).

Once they come back I'll cut them, level them, and have the game play the recording where it has one and fall back
to the synth sound where it doesn't, so it keeps working while they arrive one at a time.

## 1. Places (loops): the biggest change

These play under whole scenes, so they're heard the most. Each one is a filtered hiss right now.

| Name | Where you hear it | Prompt | Length |
|---|---|---|---|
| `amb-river` | The Ford, day three before the fire, most fights, the river meadow, the stack | Shallow river running over stones, steady and wide, gentle splashing, outdoors, no birds, no voices | 20 s, loop |
| `amb-fire` | Day three once the fire is lit, the camp nights, the lamp circle, the last night | Small campfire crackling and popping, close, wood shifting, quiet night around it, no voices | 20 s, loop |
| `amb-wind` (optional) | Nothing plays here yet: the keep, the Pinning and the dais are silent. Wind there would be the one place this adds a sound | Cold wind over an open hillside, gusting softly through long grass, lonely, no rain | 20 s, loop |
| `amb-hum` | The fourth ring of the Spire (the hub) | Deep, steady industrial hum inside a vast stone tower, distant ventilation, faint pipes ticking, very low | 20 s, loop |
| `amb-furnace` | The memories on Tier Six, and the service landing in the hub | Huge industrial furnace roaring behind iron doors, deep rumble, hissing steam pipes, metal creaks, underground | 20 s, loop |

## 2. The fight

Heard hundreds of times a run. Two or three takes each, please.

| Name | When | Prompt | Length |
|---|---|---|---|
| `swing` | Every light cut | Fast sword swing whoosh through air, short and sharp, no impact | 0.5 s |
| `swing-big` | Heavy cuts, the Wide Cut | Heavy blade swung hard, deep whoosh through air, no impact | 0.7 s |
| `cut` | A blade landing | Sword slash hitting a body through cloth and leather, wet slice, short | 0.5 s |
| `hit` | Fists, kicks, blunt hits | Hard punch landing on a body through leather armor, dull thud | 0.4 s |
| `heavy` | Heavy hits, the last hit of a count | Brutal heavy weapon impact on armored body, deep crunch with metal rattle | 0.8 s |
| `block` | Blade on blade, guarding | Two steel swords clashing, short metallic clang | 0.6 s |
| `parry` | A clean parry | Bright ringing sword parry, steel on steel, long shimmering ring | 1.2 s |
| `break` | Guard broken | Sword knocked aside violently, metal scrape and a heavy body stagger | 0.8 s |
| `down` | Someone hits the ground | Body falling onto dirt and grass with armor, heavy thump | 0.8 s |
| `dash` | Dodge and dash | Quick cloth and leather whoosh, someone lunging fast | 0.4 s |
| `jump` / `land` | Jumps and landings | Boots pushing off gravel; boots landing hard on dirt and gravel | 0.4 s each |
| `hook` / `hooked` | The hook line out, and catching a man | Heavy chain and rope thrown fast, rattling through the air; a metal hook biting into armor and the chain going taut | 0.6 s each |
| `ram` | The ram, Breach | Heavy iron arm brace slamming into armor, metallic crunch | 0.8 s |
| `hurt` | Kael taking a hit | Blunt blow to a body, short grunt-free impact, muffled | 0.4 s |
| `thunder` | The storm on day thirty-one, near strikes | Close lightning strike and thunder crack, then rolling rumble | 6 s |

## 3. The story moments

Few, but each one is a moment people remember.

| Name | Where | Prompt | Length |
|---|---|---|---|
| `flint` | Day three, striking sparks for the first fire | Flint striking steel, single sharp scrape and spark | 0.4 s |
| `catch` | The fire catching | Kindling catching fire, soft whoomph then crackling flames growing | 3 s |
| `wheel` | Working the pump and the valve wheels | Heavy rusty iron valve wheel turning one notch, ratchet clunk | 0.5 s |
| `water` | The pump drawing; water in the memories | Old hand pump coughing then water gushing into a bucket | 3 s |
| `bell` | The bell on the fourth ring (the hub) | Single large iron bell struck once, deep, long decay, inside stone | 6 s |
| `stamp` | The clerk stamps the day's entry (the tally) | Heavy rubber stamp thumped onto paper on a wooden desk | 0.5 s |
| `tally` | The tally marks counting up | Chalk scratching a single quick mark on slate | 0.3 s |
| `page` | Turning the ledger, the book | Thick paper page turning in an old ledger | 0.6 s |
| `line` | A line written in the Count | Steel nib pen scratching one quick line on paper | 0.6 s |
| `pulse` / `hitch` | Kestrel's pipe: four beats and a catch | Dull knock felt through a big iron pipe, low; the same knock with a faint metallic hiccup | 0.3 s each |
| `heart` | Low health, the dark on the stealth nights | One heavy heartbeat, deep and muffled | 0.6 s |
| `breath` | Breathing on the fire to light it | Someone blowing softly and steadily onto embers | 1.2 s |

## Not worth recording

The menu sounds (`move`, `ok`, `back`), the stingers (`win`, `lose`, `remember`, `dawn`, `count`, `fury`) and the music
are part of the score and fit the synth. They can stay as they are.
