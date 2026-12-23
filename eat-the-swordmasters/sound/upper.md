# Sounds for above the chair

One line for each place, person, creature and big moment on floors six to eight: what it is, how it moves, what it is made of, what it should sound like. Everything in a fight is short, dry and close, with a hard front edge: about three sounds a second, and they overlap. No voices in any of it, no music in the effects, no long tails unless the line says so.

In brackets, how the game asks for it. All of it is made by the game's own code, and none of it is silent today:

- `music` and `sting` ids below work now, on borrowed tunes set in `FALL` and the line after it in `src/upperplay.js`. A tune written under the same id in `score.js` replaces the borrowed one by itself.
- Effects are asked for by the id in brackets through `make` in `src/uppersound.js`, which builds each from a few existing `play` calls and delays. To give one a voice of its own, let `audio.js` play that id and have it export `has(id)`: that one is then used and the line in the table is ignored. Scenes always use the table.
- What people and creatures are made of when hit is their line in `MAT`, set in `src/uppershore.js`. Each creature's own id is also played as its blow lands, over the ordinary swing.
- Only `uppot` may sound like a warning, because it is one. Everything else has to stay under the glint.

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

- **Top** (`top`): a painted wooden top with a whip-thin sword, spinning. Goes straight across, bounces off the edge of the room and comes back. Turned wood on stone: a rising hum with a wobble in it, a hard little clack at each bounce, a rattling circle as it falls over.
- **Tock** (`tock`): a green metronome on short feet. While it ticks (`uptick`), everybody else waits for it, and then everybody lands at once. Painted wood and a brass weight: four dry ticks, each a shade louder, then a hard wooden clap.
- **Dauber** (`daub`): a stout paintbrush with a wet orange head that throws clay on the floor. Bristle and wood, wet clay: a thick flick, then a fat splat that sticks.
- **Pod** (`pod`): a green pea pod that swings itself like a club. Cut down, it splits into two (`split`). Fresh, taut skin: a squeak, then a snap like a bean broken in half and two small bounces.
- **Pip** (`pip`): one pea, very young, very cross. A tiny hard hop and a click. Quick and high, hardly there.
- **Snips** (`snip`): a red pair of garden shears that walks. Cuts from both sides at once. Oiled steel: a slow scrape open, then one bright snap shut.
- **Nodder** (`nod`): a tall sunflower that turns to face you in its own time. A thick stem and a heavy dry head: a long green creak as it turns, a rattle of seeds, then a spit of them like dried peas thrown at a wall.
- **Plumb** (`plumb`): a brass bob on a string that hangs from nothing and drops where you have just been. String and brass: a tight thin hum, then a row of short heavy thuds into pine, evenly spaced.
- **Rough Draft** (`draft`): somebody drawn in blue pencil who is only solid while it hits you. Pencil on thick paper: quick scratching, one real steel edge in the middle of it, then rubbing out. Cutting it while it is only a drawing is a soft dry swish through paper.
- **Hinge** (`hinge`): a small teal door on feet. Stands about until you jump, and then opens on you (`updoor`). Painted wood and an iron hinge: a short rusty squeak, then a door slammed very near.

## The ground

- **The wheel changes its mind** (`upturn`): tons of stone slowing, a groan, a held breath, and then going the other way. 700 ms.
- **A stem comes up** (`upsprout`): a tile cracks and something green shoves through it. A small crunch and a rising rubbery stretch, 250 ms.
- **A stem is cut** (`upchop`): a sword into celery as thick as your waist. Wet, crisp, 120 ms.
- **A stem falls** (`upfell`): fibres tearing, a creak, then leaves coming down through the air. 300 ms, and the landing is separate.
- **It lands on somebody** (`upthud`): something long, green and heavy flat on a tiled floor, with leaves settling after it. 450 ms, deep at the front.
- **A plank goes down** (`upnail`): a board dropped into place and two quick hammer blows. This is the warning that one at the other end is about to go, so it has to be told from everything else at once. 350 ms.
- **A plank is gone** (`upgone`): nails pulled, one long squeal and a clatter that goes a long way down. 800 ms, fading.
- **A pot comes round** (`uppot`): a pot on the wheel spinning up until it sings. A thin rising clay whistle.
- **A pot breaks** (`upcrack`, or `upsmash` if you cut it): one hollow clay pot, clean break, few pieces, 200 ms. Quieter if nobody cut it.
- **The watering can** (`upsoak`): every bit of water in the glasshouse at once. A great flat hiss and slap, 600 ms.
- **You were behind something** (`updry`): the same water heard from behind a thick stem, dull, then drips on leaves. It should be a relief.
- **Clay hits the floor** (`updaub`): a wet double handful, flat on a turning floor, and it stays there. 150 ms.
- **A tear** (`uptear`): one very large drop falling from a height. A small trembling intake, a gap, a round wet plop.

## What you learn there (`play('tech', { id })`, with the ids in brackets on top)

- **Round and Round** (`clay`, `upspin`, then `upspun` when you let go): everybody near you is dragged round you, faster and faster, and let go. A turning wet rumble that winds up for a second and ends in one hard throw.
- **Half a Moment** (`clock`, `uphold`, then `upgo` when time starts): time stops for two seconds and everything you did in them happens at once. One great soft clock stroke, then nearly nothing, a held glassy hush with your own cuts dry inside it; then everything lands together like a dropped tray.
- **Forcing** (`grower`): a stem comes up in front of you, twice the speed of the others. The sprout, but urgent, with a snap at the top.
- **She strikes** (`upstrike`): one clean blow on a small thick bell as time starts again, and a gold ring going out from it.
- **Another Coat** (`onion`, `updress`): three coats go on. Three quick heavy flaps of cloth, each a little higher. One coming off (`upcoat`) is a crisp papery rip.
- **One More** (`joiner`, `uponce`, or `uphammer` if there was nothing to do again): whatever you did last, again and harder. A ruler snapping straight, a beat, then a single confident hammer blow.

- **It Comes Round** (`upcup`, what Uncle Slip teaches you if you let him go): a small pot sent back the other way at whoever threw it. A light whirl and a tick of glazed clay.

## Big moments

- **Moving the chair** (`chair`): a heavy red chair on small brass wheels that nobody knew it had. One long scrape, then an unexpectedly easy little roll.
- **Uncle Slip goes down** (`finclay`): every pot he ever put on a shelf, falling one after another for two seconds, each landing on its own (`upcrack`). Comic, then rather sad.
- **Half Past goes down** (`finclock`): she strikes all twelve, 120 ms apart, a little too fast, and the last one is flat. One stroke is `strike`.
- **The Under-Gardener goes down** (`fingrower`): everything in the house flowers at once. A rising rush of small pops and rustles, green and happy.
- **Many Coats goes down** (`finonion`): three coats blown off upwards, a pause, and then it rains on everybody (`drop`, one at a time).
- **The Joiner goes down** (`finjoiner`): eleven planks nailed up one after another, 130 ms apart, each higher than the last, and then no twelfth. The silence where it should be is the point. After it, one deep gong.
- **One More** (`sting('more')`): you take over the hammer. Four or five seconds. The Joiner's tune, brisk and cheerful, and wrong because it is you.
- **The Landing** (`sting('landing')`): the hammering stops for the first time. Five seconds. One last knock, a very long wooden creak all the way down, and then warm low chords, like a lot of people sitting down.
- **The First Step** (`sting('bottom')`): the last plank is carried down and laid in the sea. Six seconds. Footsteps counting, water, one good wooden knock under the water, and the Joiner's tune finishing properly at last.
- **Hammering, a long way off** (`hammer`): one hammer on pine, heard through many floors. Dull, small and regular, about one every second and a half. It is heard on every floor of one ending and is the first clue on the shore that there is anything up there, so it should be the same hammer every time.

## Afterwards, on the shore

- **The heap of sawdust** (`play('knock')`): a dry handful let run through fingers, with that hammer faint above it.
- **The back stairs**: a light new pine door with a stiff latch, then a draught.
- **The sundial, the washing line and the things he has built**: nothing of their own. Wind in wet cloth near the line, if there is room for it.
