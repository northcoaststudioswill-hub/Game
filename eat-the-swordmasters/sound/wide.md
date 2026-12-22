# Sounds for the longer climb

What each new thing is made of and what it should sound like. Everything is short, dry and close, with a hard front edge: a fight lands about three sounds a second and they overlap. No music in any of them, no voices unless it says so, no long tails unless it says so.

In brackets, how `play` asks for it now. `n` is 0 and 1 by turns for the light cuts and 2 for the last, heavy one. `h: 1` is a heavy hit. "Lands after" is the time from the press to the blow: the swing starts on the press, so its loudest moment belongs there and it must be over soon after. The hit is a separate sound, played only if somebody is there. It is laid over the ordinary thud of whatever was hit, so it should carry the character of the sword and little low end, except where it says heavy.

## The five swords

### The Long Oar (`oar`)
- **Weight** heavy, but it floats: the heaviest of the five, slower to start than to stop. **Length** 2.7 m, and the longest thing anybody here carries. **Material** old varnished ash, a broad flat painted blade at the end, always wet. No metal anywhere.
- **Rhythm** two even wide strokes and a big one. Lands after 120, 100, 170 ms. About half a second a stroke.
- **Swing** (`swing`, `w: 'oar'`, `n` 0 or 1) a broad flat blade pushed through air and water together: a deep, round, wet whoosh with drips falling off the end. 300 ms. Stroke 1 slightly higher than stroke 0, as if going back the other way.
- **Last swing** (`n: 2`) the oar is planted and somebody vaults over it: a wooden knock on the ground, a creak of bending wood, then a rising rush of air. 350 ms.
- **Hit** (`whit`, `w: 'oar'`) a flat wet slap of wood on something soft, with a push behind it, like a paddle on a full sack. 180 ms.
- **Heavy hit** (`h: 1`) the same with a deep wooden thump under it and a spray of water after it. 350 ms.
- **Parry** a dull wooden clack, two thick beams knocked together, slightly hollow, with a drip. Not a ring.
- **Finishing blow** they skip across water like a flat stone: four splashes, 105 ms apart, each smaller and higher than the last, the last hardly a plip. The four are played one at a time (`wsplash`), so one good splash, 400 ms, deep at the front and hissing at the end, is enough.
- **Only this sword** somebody knocked into somebody else (`wbump`): two soft heavy bodies meeting, a dull double knock, 120 ms. Its wave (`wsplash`).

### The Clapper (`clapper`)
- **Weight** heavy at the far end and nothing in the hand. **Length** a 40 cm grip, then rope, out to about 3.8 m. **Material** the solid bronze tongue of a bell, the size of a head, on a thick hemp rope.
- **Rhythm** three full circles overhead, each quicker than the one before, then straight down. Lands after 150, 130, 120, 180 ms.
- **Swing** (`w: 'clapper'`, `n` 0 or 1, `r` 0 to 6 is how many times round) a weight on a rope going past the ear: a low throbbing whoop with a faint hum of bronze in it. 220 ms. It must still sound good pitched up nine per cent a step, up to half as high again.
- **Last swing** (`n: 2`) the rope pulls tight, a creak and a snap, and the weight comes over the top: a falling whoosh, low. 300 ms.
- **Hit** (`whit`, `w: 'clapper'`, `r`) a small thick bronze bell struck once and held: a clunk first, then a short clear note near G, stopped after 400 ms. It is pitched up a semitone for each time round, so one clean pitch and no wobble.
- **Heavy hit** (`h: 1`) the same bell struck as hard as it goes, a heavy blow on the ground under it, ringing 900 ms.
- **Too close** (`wclose`) the rope wraps and the weight hardly touches: a soft disappointing thup, 80 ms. No ring at all.
- **Parry** a bright, solid bronze clank with a short ring, 300 ms.
- **Finishing blow** (`wbell`, `n: 0`) one great church bell, low, very near, with a crack in the floor under it. The only long sound here: 1.5 s, fading.

### The Reply (`reply`)
- **Weight** almost none, the lightest of the five. **Length** 2.2 m, thin as a ruler. **Material** polished steel, a letter opener; the guard is a folded paper envelope with a wax seal.
- **Rhythm** three quick small cuts and one long thrust. Lands after 50, 40, 40, 200 ms.
- **Swing** (`w: 'reply'`, `n` 0 or 1) a thin quick silver zip, very high, 60 ms. Hardly there.
- **Last swing** (`n: 2`) a breath of nothing, then a long straight hiss with a faint singing edge, 200 ms.
- **Hit** (`whit`, `w: 'reply'`) a neat small snick, paper opened by a very sharp knife, with a tiny glassy tick on the front. 60 ms.
- **Heavy hit** (`h: 1`) one clean puncture, a crisp pop through stiff paper with a thin steel ring after it. 150 ms.
- **Parry, which is what this sword is for** (`wreply`) a cut that begins as a blow lands and turns it aside. The happiest sound of the five: a light, pure steel ting, then a second one a little lower, 90 ms later, like two glasses touched together politely. 400 ms. It has to be told from an ordinary parry with your eyes shut, and never be tiring.
- **Finishing blow** a signature: a fast, scratchy flourish of a nib on heavy paper for 400 ms, then a stamp pressed into soft wax, then `wreply`.

### The Question (`question`)
- **Weight** middling, all of it at the top. **Length** 1.9 m, but it reaches 4 m when it is thrown out. **Material** thick springy steel bent into a hook, red hot colour but not hot, with a round steel ball at the bottom of the handle.
- **Rhythm** hook, turn, rip. Lands after 90, 70, 130 ms.
- **Swing** (`w: 'question'`, `n: 0`) a curved blade going out: a whoosh that goes up at the end, exactly like a voice asking something. 170 ms. `n: 1`: shorter, and it goes up further.
- **Last swing** (`n: 2`) the same, but it goes down at the end. It has its answer. 170 ms.
- **Hit** (`whit`, `w: 'question'`) a hook catching in cloth and pulling tight: a quick metal snag and a stretch of fabric, rising. 130 ms.
- **Heavy hit** (`h: 1`) it is torn free: a short thick rip with a low steel twang, falling. 200 ms.
- **Turned round** (`wturn`) somebody spun on the spot, a quick fluttering twirl of cloth, 160 ms.
- **Parry** a springy steel boing kept very short, a hook knocked against a blade, 180 ms.
- **Finishing blow** a long curling swoop, up, over and down, 300 ms, silence for a moment, then one round full stop: a deep, small, exact thud, a steel ball dropped on wood.

### Afterwards (`after`)
- **Weight** light, as if part of it were somewhere else. **Length** 1.8 m. **Material** dark glassy metal with a thin green edge that glows; the guard is a watch face with one slow hand.
- **Rhythm** three cuts that seem to do nothing, then the sword is put away. Swings land after 30 ms. What they cut lands 620 ms later, or all at once when the sword is put away, 110 ms after the last press.
- **Swing** (`w: 'after'`, `n` 0 or 1) nearly silent: a small breath drawn in, 90 ms, soft at the front. The one swing here with no edge.
- **Last swing** (`n: 2`) with `wcall`: a blade slid the last hand's width home into its sheath, and one precise click, like a pocket watch closing. 120 ms. The click matters more than anything else on this sword.
- **Hit** (`whit`, `w: 'after'`) it arrives late: a sheet of silk torn down the middle, sudden, with a short falling whine inside it. 130 ms. Up to six come 40 to 70 ms apart, so it must stack without turning to mush: bright, thin, no low end.
- **Heavy hit** the same tear, lower and longer, 220 ms.
- **Parry** a tick with a soft glass ring that seems to begin before it is struck, a little of it backwards, 250 ms.
- **Finishing blow** nothing for 110 ms, then six tears, 70 ms apart, each lower and wider than the last, and after them one clock tick.

## Set pieces, one line each

- **The ferry**: a flat wooden raft creaking on slow water, a pole knocking its side, small splashes when somebody goes in (`wsplash`); a short cheerful whistle through a beak when it arrives.
- **The wind gets up**: a gust gathers for half a second, whistling through reeds, and arrives as a wall of air; answered, it splits in two and goes by with a flutter.
- **Soup of the day**: a very big iron pot at a thick slow boil; somebody going in is a deep gloop and a hiss of steam; every seven seconds it boils over, a rush of froth on hot stone.
- **Vespers**: four bronze bells on wooden frames, C, E, G and C again, cut with a sword (`wbell`, `n` 0 to 3): a hard strike and a clear 1.5 s ring; a wrong one is the same bell with a hand laid on it.
- **The other side of the cloth**: everything you do, done again just behind, muffled by a hanging sheet; heavy linen stirring.
- **Two by two**: a thread pulled tight between two people, a plucked string that goes sharp; when one gets the other up, a zip and a snap.
- **Something is stuck**: something enormous under a floor, a groan too low to place, then huge jaws closing on stone; a chain as thick as an arm breaking, one iron crack and links dropping.
- **Four wicks**: a lamp lit by a blade, a strike of flint and a soft whoomp; going out, a pinch and a thread of smoke; the dark itself, a close quiet hum.
- **The waiting room**: chairs scraped on a wooden floor, one polite cough, a clock; then somebody stands up.
- **The last flight**: stone steps sliding down past you without end, a steady heavy grinding of slab on slab; at the top it stops, and there is one breath of open air.

## People who come back

- **Nettle**: knee high, green, spiny, always hurrying: dry prickly leaves shaken in a fist, quick small feet; its hits are a cluster of tiny stings and its cuts are your own sword's sounds, smaller.
- **Mr Plank**: a tall undertaker inside an upright wooden box: slow wooden steps, a creak of hinges, a shovel dragged on stone; a blow on the lid is a flat hollow knock, and the lid coming off (`wlid`) a groan of nails and a clap of wood.
- **Bunting**: a gull in a blue coat with a mast of signal flags: a flag run up on a pulley, squeak and snap of canvas, one for each blow she is going to strike; brass buttons, stiff wings; a long straight cane that cuts the air clean.

## Small ones, one line each

- **Dozer**: a heap of blankets with something very big asleep in it: slow deep breaths and a small whistle; woken, an outraged snort and bedding thrown off; hits are heavy pillows.
- **Tumbler**: a small barrel with arms and legs: a hollow rumble over boards that comes nearer fast; sent back, a loud knock, then the same rumble going away.
- **Pod**: a fat pea pod hopping, a rubbery green squeak and a wet landing; cut open, a zip and two pops.
- **Pea**: one pea: a tiny round bounce, a tiny cross squeak.
- **Lodger**: something soft living in a clay pot: light cuts make the pot ring, dull and stubborn; a heavy one cracks it; without it, bare wet feet running away.
- **Ladler**: tall, damp, carrying hot soup: slop in a tin pan, a flung ladleful, a splat that goes on sizzling where it lands.
- **Drummer**: mostly drum: every 1.75 s one deep dry beat on a slack skin, with a rattle of beads; when it is hit, the same drum, struck by accident.
- **Stitcher**: a pin cushion on long pins with a needle: thin steel ticking on the floor, thread drawn fast through heavy cloth, three pulls, each tighter.
- **Kite**: paper and two sticks and a long tail: paper buzzing in wind above you, a rising whistle as it dives, a crumple when it is caught.
- **Snuffer**: a brass candle snuffer on a long neck: tiny brass hinge squeaks; when it takes your light (`wpinch`) a soft metal cap coming down and a pfft.
- **Pane**: a mirror that has got up: glass in a loose wooden frame, a faint shiver at each step; something thrown back off it, one bright glassy ping; put out, one big sheet of glass going all at once.

## Things that break, or are used

- **Sheaf** (`wbreak`): a tied bundle of dry straw, cut through, falling over: a crisp crunch and a long rustle.
- **Hot pot**: a clay pot of boiling water smashed: a round crack, a splash, a hiss of steam, somebody else's problem.
- **Spool**: a wooden reel of thread cut loose: a knock, a fast rattle of unwinding, then a tug as it all pulls tight.
- **Jar of light**: thin glass bursting with something warm in it: a bright pop, tinkling, a short glow of a hum.
- **Mooring post**: somebody running into it (`wbonk`): a comic, honest wooden bonk, 150 ms, and a wobble.
- **Bell on a post** (`wbell`): as at vespers, but small and quick, 800 ms, and everybody near is stunned by it.
- **Long grass**: walking into it, a soft parting; standing still in it, nothing; mown by a blade, a swish and a falling whisper.
- **Water underfoot**: shallow quick splashes, light and playful, never a plunge.
- **Mill race**: a narrow fast river, a steady smooth rush under everything.
- **Vent**: the floor breathing in for a second, then a soft warm bubbling huff straight up.
- **Falling off the edge**: a short slide, nothing, and a splash a long way down.
