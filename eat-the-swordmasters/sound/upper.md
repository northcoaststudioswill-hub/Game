# Sounds for above the chair

One line for each place, person, creature and big moment on floors six to eight: what it is, how it moves, what it is made of, what it should sound like. Everything in a fight is short, dry and close, with a hard front edge: about three sounds a second, and they overlap. No voices in any of it, no music in the effects, no long tails unless the line says so.

In brackets, how the game asks for it now. `music`, `sting` and `play` are called exactly as before. Anything marked "stand-in" borrows a sound from downstairs today, so the new one needs an id of its own and one line changed in `src/upperplay.js`.

## Places (`music(id, level)`, level 0 quiet, 1 a room, 2 the master, 3 the master's last phase)

- **The Slow Wheel** (`wheel`): a huge pale potter's wheel in orange water under a deep blue sky, with a kiln breathing at the back. The floor goes round slowly, thinks better of it, and goes back. Fired clay, wet clay, stone on stone. Round, hollow and patient: a tune in a circle that never quite lands, struck clay bowls, a low turning rumble, about 104 beats a minute.
- **The Forcing House** (`glass`): a hot green glasshouse with a pink tiled floor, dripping. Things come up through the tiles wherever a blow lands. Glass, iron ribs, leaves, warm water. Close and humid: slow plucked wood, soft glass tones, drips that fall nearly on the beat, something growing under it all the time, about 84 beats a minute.
- **The Unfinished Stair** (`boards`): new pine planks on trestles over a blue drawing of the rest of the stair, with nothing underneath. One end is always being nailed on while the other is carried off. Pine, nails, chalk, wind. Bright, bare and hurrying: a hammer keeping time, a walking wooden bass, whistling with no tune to it, about 126 beats a minute.
- **The gap behind the chair** (scene, over `stair` at level 0): cold air out of a dark doorway, and pine steps going up it. A thin draught, sawdust running along a stone floor, one hammer a very long way above.

## Masters (`music(id)` for each; level 0 while they talk)

- **Uncle Slip** (`clay`): a big soft clay pot on four stubby legs who squashes himself into a different pot for each blow. Wet clay, blue glaze, a sword that never got fired. Heavy, slippery and good humoured: wet slaps, a hollow jug note when he is hit, a fat low tune that goes round and comes back slightly different.
- **Half Past** (`clock`): a red clock on three brass-shod legs, with bells for hair, arms on springs and a pendulum in a little door. Moves only on the beat, exactly. Brass, enamel, thin steel. Dry, prim and even: a tick you can set your feet by, one beat left out and then paid for, small bright bells, 138 beats a minute and never a hair off it.
- **The Under-Gardener** (`grower`): an enormous yellow snail with a glasshouse for a shell and a watering can. Hardly moves, and does not mind. Wet muscle, glass, tin. Slow and low: a long damp slide, panes trembling in their frames, a deep unhurried reed tune with drips in it.
- **Many Coats** (`onion`): a weeping onion on white roots, in three coats, smaller and faster each time one comes off. Papery skin, crisp wet layers, tears. Grand and helpless: rustling dry skin over a crunch, a swooning tune that keeps welling up, and then with the last coat gone the same tune thin, high and very quick.
- **The Joiner** (`joiner`): a tall folding ruler with a spirit level for a face, a carpenter's saw in one hand and a plumb bob on a string in the other. Folds and unfolds, stops, and then does one more. Yellow boxwood, brass hinges, steel, pine. Clicking, precise and tired: hinges snapping straight one after another, saw strokes for a rhythm, a plain old tune he has hummed so often that it has worn smooth. It should always sound as though it has one more bar to go.

## Creatures

- **Top**: a painted wooden top with a whip-thin sword, spinning. Goes straight across, bounces off the edge of the room and comes back. Turned wood on stone: a rising hum with a wobble in it, a hard little clack at each bounce, a rattling circle as it falls over.
- **Tock**: a green metronome on short feet. While it ticks, everybody else waits for it, and then everybody lands at once. Painted wood and a brass weight: four dry ticks, each a shade louder, then a hard wooden clap.
- **Dauber**: a stout paintbrush with a wet orange head that throws clay on the floor. Bristle and wood, wet clay: a thick flick, then a fat splat that sticks.
- **Pod**: a green pea pod that swings itself like a club. Cut down, it splits into two. Fresh, taut skin: a squeak, then a snap like a bean broken in half and two small bounces.
- **Pip**: one pea, very young, very cross. A tiny hard hop and a click. Quick and high, hardly there.
- **Snips**: a red pair of garden shears that walks. Cuts from both sides at once. Oiled steel: a slow scrape open, then one bright snap shut.
- **Nodder**: a tall sunflower that turns to face you in its own time. A thick stem and a heavy dry head: a long green creak as it turns, a rattle of seeds, then a spit of them like dried peas thrown at a wall.
- **Plumb**: a brass bob on a string that hangs from nothing and drops where you have just been. String and brass: a tight thin hum, then a row of short heavy thuds into pine, evenly spaced.
- **Rough Draft**: somebody drawn in blue pencil who is only solid while it hits you. Pencil on thick paper: quick scratching, one real steel edge in the middle of it, then rubbing out. Cutting it while it is only a drawing is a soft dry swish through paper.
- **Hinge**: a small teal door on feet. Stands about until you jump, and then opens on you. Painted wood and an iron hinge: a short rusty squeak, then a door slammed very near.

## The ground

- **The wheel changes its mind** (event `upturn`, stand-in `ward`): tons of stone slowing, a groan, a held breath, and then going the other way. 700 ms.
- **A stem comes up** (`upsprout`, stand-in `lid`): a tile cracks and something green shoves through it. A small crunch and a rising rubbery stretch, 250 ms.
- **A stem is cut** (`upchop`, stand-in `hit`): a sword into celery as thick as your waist. Wet, crisp, 120 ms.
- **A stem falls** (`upfell`, stand-in `swing`): fibres tearing, a creak, then leaves coming down through the air. 300 ms, and the landing is separate.
- **It lands on somebody** (`upthud`, stand-in `slam`): something long, green and heavy flat on a tiled floor, with leaves settling after it. 450 ms, deep at the front.
- **A plank goes down** (`upnail`, stand-in `knock` twice): a board dropped into place and two quick hammer blows. This is the warning that one at the other end is about to go, so it has to be told from everything else at once. 350 ms.
- **A plank is gone** (`upgone`, stand-in `boom`): nails pulled, one long squeal and a clatter that goes a long way down. 800 ms, fading.
- **A pot comes round** (`uppot`, stand-in `glint`): a pot on the wheel spinning up until it sings. A thin rising clay whistle.
- **A pot breaks** (`upcrack`, stand-in `lid`): one hollow clay pot, clean break, few pieces, 200 ms. Quieter if nobody cut it.
- **The watering can** (`upsoak`, stand-in `boom`): every bit of water in the glasshouse at once. A great flat hiss and slap, 600 ms.
- **You were behind something** (`updry`, stand-in `charge`): the same water heard from behind a thick stem, dull, then drips on leaves. It should be a relief.
- **A tear** (`uptear`, stand-in `ward`): one very large drop falling from a height. A small trembling intake, a gap, a round wet plop.

## What you learn there (now through `play('tech', { id })`)

- **Round and Round** (`clay`): everybody near you is dragged round you, faster and faster, and let go. A turning wet rumble that winds up for a second and ends in one hard throw.
- **Half a Moment** (`clock`): time stops for two seconds and everything you did in them happens at once. One great soft clock stroke, then nearly nothing, a held glassy hush with your own cuts dry inside it; then everything lands together like a dropped tray.
- **Forcing** (`grower`): a stem comes up in front of you, twice the speed of the others. The sprout, but urgent, with a snap at the top.
- **Another Coat** (`onion`): three coats go on. Three quick heavy flaps of cloth, each a little higher. One coming off (event `upcoat`, stand-in `burst`) is a crisp papery rip.
- **One More** (`joiner`): whatever you did last, again and harder. A ruler snapping straight, a beat, then a single confident hammer blow.

## Big moments

- **Moving the chair** (scene): a heavy red chair on small brass wheels that nobody knew it had. One long scrape, then an unexpectedly easy little roll.
- **Uncle Slip goes down** (`fin`, `k: 'abbot'` for now): every pot he ever put on a shelf, falling one after another for two seconds. Comic, then rather sad.
- **Half Past goes down** (`fin`, `k: 'lamp'` for now): she strikes all twelve, 120 ms apart, a little too fast, and the last one is flat.
- **The Under-Gardener goes down** (`fin`, `k: 'reed'` for now): everything in the house flowers at once. A rising rush of small pops and rustles, green and happy.
- **Many Coats goes down** (`fin`, `k: 'moth'` for now): three coats blown off upwards, a pause, and then it rains on everybody.
- **The Joiner goes down** (`fin`, `k: 'puppet'` for now): eleven planks nailed up one after another, 130 ms apart, each higher than the last, and then no twelfth. The silence where it should be is the point. After it, one deep gong.
- **One More** (`sting('more')`): you take over the hammer. Four or five seconds. The Joiner's tune, brisk and cheerful, and wrong because it is you.
- **The Landing** (`sting('landing')`): the hammering stops for the first time. Five seconds. One last knock, a very long wooden creak all the way down, and then warm low chords, like a lot of people sitting down.
- **The First Step** (`sting('bottom')`): the last plank is carried down and laid in the sea. Six seconds. Footsteps counting, water, one good wooden knock under the water, and the Joiner's tune finishing properly at last.
- **Hammering, a long way off** (scenes, stand-in `knock`): one hammer on pine, heard through many floors. Dull, small and regular, about one every second and a half. It is heard on every floor of one ending and is the first clue on the shore that there is anything up there, so it should be the same hammer every time.

## Afterwards, on the shore

- **The heap of sawdust** (stand-in `knock`): a dry handful let run through fingers, with that hammer faint above it.
- **The back stairs**: a light new pine door with a stiff latch, then a draught.
- **The sundial, the washing line and the things he has built**: nothing of their own. Wind in wet cloth near the line, if there is room for it.
