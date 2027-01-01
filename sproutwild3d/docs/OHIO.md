# The Northeast Ohio round: 24 new buddies and the Rocky River

Dec 31 2026. The plan. **Every name, line, look and joke on this page is ours, a first pass, for Will to change.** Will's words in `LORE.md` ("Where the buddies come from") win over this page.
Paths are inside `sproutwild3d/`. Units: metres; body units are parts of the creature's own height (0 = feet, 1 = top, +z = front). Types: 0 EMBER, 1 PEB, 2 DEW, 3 ZIP, 4 LEAF, 5 LUCKY.

**What was tested, and what was not.** Run in the real game in a test browser: the eleven stepping stones (Will walks them dry both ways in under 6 s, six sprouts follow). Run in node: the species table (24 kinds, no name twice,
every move exists), the 16 calls (no clipping, none over 1.2 s), the ground, water and trees under every rock. Nothing here has been modelled, and nobody has tried any of it on a phone. Numbers marked (calc) are sums.
A second reader changed five names, the cardinal, some lines and where three kinds live, then ran the species table and the river numbers again (C8.1).
The job text for this page still asked for a second river in a shale gorge with an arch bridge and a dock. Will's newer words say no to all of that, so section B follows Will. His summer bugs already hold a woolly bear, a mayfly and a luna moth, so none of those is a buddy here.

---

# A. THE NEW BUDDIES

## A1. The list, in the order to build them

**(up)** = stands upright like a person, with gear, claws or armour. Nine of 24, one of them (HONKOLITH) in the first six.

| # | ID | what it is | types | land (level) | out | temper | size | grows into |
|---|---|---|---|---|---|---|---|---|
| 1 | PECKLET | the cardinal that fights windows | EMBER | Meadow 2-5 | always | fierce | .8 | PECKERHEAD |
| 2 | LUCKNUT | the buckeye: one big eye in a spiky husk | LUCKY LEAF | Meadow 2-5, Squire 5-8 | always | curious | .8 | NUTSACKER |
| 3 | HONKOLITH **(up)** | the bridge statue with its toy truck | PEB ZIP | Wastes 9-14, Rocky River 8-9 | always | calm | 2.3 | |
| 4 | CODPIECE | the armoured fish, so far only the armour | PEB DEW | Rocky River 4-9 | always | fierce | .9 | DUNKLUMP |
| 5 | TOADHOLE | the pothole | PEB | Wastes 9-14 | always | calm | .7, 1.5 wide | ABYSMAL |
| 6 | NEIGHSAYER | the headless horse, and its head | EMBER | Gloom 14-18 | night | fierce | 1.9 | |
| 7 | PECKERHEAD **(up)** | the same cardinal, taped fists, title belt | EMBER | grown | | fierce | 1.7 | |
| 8 | DUNKLUMP **(up)** | the river monster, short and fat | PEB DEW | grown | | fierce | 2.0 | |
| 9 | RIVETROUT **(up)** | a trout with a riveted steel head, in waders | DEW | Rocky River 6-9 | always | fierce | 1.6 | |
| 10 | DANGIT | the beaver that eats cars | ZIP PEB | Rocky River 4-9, Wastes 9-14 | always | curious | .9 | DAMNIT |
| 11 | DAMNIT **(up)** | the same beaver, on battery power | ZIP PEB | grown | | fierce | 1.8 | |
| 12 | FLAMINGONE | the lawn flamingo in tube socks | LUCKY | Shore 8-13 | always | timid | 1.7 | |
| 13 | HAGWASH **(up)** | the storm hag of the lake | DEW ZIP | Shore 8-13 | 16:30 to 6 | fierce | 1.4 | |
| 14 | NUTSACKER **(up)** | the buckeye in its own armour, with a flail | LUCKY LEAF | grown | | fierce | 1.8 | |
| 15 | NICKELKID | a goat kid who has had one | DEW LUCKY | Peak 17-22 | always | curious | .8 | HICCENTAUR |
| 16 | HICCENTAUR **(up)** | a goat centaur who has had ten | DEW LUCKY | grown | | fierce | 1.9 | |
| 17 | SOURPUFF | the lighthouse ghost cat | LUCKY DEW | Gloom 14-18 | always, awake at night | timid | 1.0 | |
| 18 | OHFER | the spider that has never won | LEAF LUCKY | Hollow 7-11 | always | calm | 1.3 | |
| 19 | BLIMPLE | a balloon pup | ZIP DEW | Peak 17-22, rarely Shore 8-13 | always | curious | .8 | ZEPPELOAF |
| 20 | RETCHLING | the buzzard chick that is always on time | EMBER | Squire 5-8 | 5:30 to 13 | calm | .8 | RETCHARD |
| 21 | OOMPAPAW | the badger that is an accordion | LUCKY ZIP | Hollow 7-11 | always | curious | 1.3 | |
| 22 | ABYSMAL | a bigger hole | PEB | grown | | calm | 1.2, 3 wide | |
| 23 | ZEPPELOAF | an airship with weather in it | ZIP DEW | grown | | calm | 2.0 | |
| 24 | RETCHARD **(up)** | the undertaker buzzard | EMBER | grown | | calm | 1.9 | |

**First six to model: 1 to 6.** The cardinal, the buckeye, the statue, the river monster, and the two funniest: the pothole and the horse that argues with its own head. Two modellers, three each, and nobody builds the same body twice:
- **A: PECKLET** (small bird on two legs) · **HONKOLITH** (tall stone pillar, no knees, arms full) · **NEIGHSAYER** (big four-legged body, head loose behind it).
- **B: LUCKNUT** (tiny four-legged thing that is one eye) · **CODPIECE** (a jaw on two feet) · **TOADHOLE** (flat ring on the ground, all mouth). B gets both bodies that need the new `jaw` bone.
None of the six is a grown form, so none of them waits for another body. DUNKLUMP comes straight after.
Eight small ones that grow, eight that stand alone. New kinds per land: Meadow 2, Squire 2, Hollow 2, Wastes 3, Shore 3, Gloom 2, Peak 2, Rocky River 4 (two of them live nowhere else).
Small ones grow at level 12 (`GROW_AT`). The buzzard moved from the Peak to Squire so that it gets to be small for a while. NICKELKID and most BLIMPLEs are met at 17 to 22, old enough to grow at once, like the ZIPWIGs up there today.
Kinds that carry each type, old and new: EMBER 8+5, PEB 3+7, DEW 6+9, ZIP 4+7, LEAF 12+3, LUCKY 7+8.

**Outlines at 30 m, one phrase each. No two alike, and none of the old 32:** puffed-up wedge with a flame crest · eyeball on deer legs · winged statue holding a truck · bucket with a guillotine · flat ring · horse with fire in front and its face behind · boxer with a mohawk · giant jaw over a pot belly ·
steel wedge head in waders · kit under a satellite dish · hunched mechanic with cables · pink S on two wires · haystack with long arms · spiked knight with a leaf cape · goat with a barrel · barrel with a goat on it · four socks and a face ·
ball in a cage of knees · squeaky egg · bald ball in a ruff · red zigzag waist · ring of broken road · loaf with a cloud · question mark in a coat.

## A2. How to read a sheet

- **Numbers, moves and guide lines** are in the code block in C1, which is the truth. Six moves are old ones, the one at level 8 is the new signature move. Grown forms keep the small one's type and moves, as today.
- **The dark bud** needs no work per body: the shader lays closed leaf scales over any shape, with a seam up the middle of the front and veins in the type's colour. All colour goes, so **the outline alone must say who it is.** "In the dark" below says what sticks out.
  Three rules: bodies are closed volumes (no open sheets bigger than a leaf), anything that glows sits on its own piece, and red is never the only thing telling two parts apart.
- **Habit** = while it has not noticed you. **Reaction** = 1 to 2 s when it does, then its temper. Clips in `quotes` exist today.
- Triangles: small ones 2,500 to 3,800, grown ones 3,800 to 5,000 (today 2,494 to 5,008).

## A3. The first six

### 1. PECKLET · EMBER · Meadow · GLIDE
**From:** Ohio's state bird. In spring cardinals attack their own reflection, sometimes for weeks.
**Look:** all chest, two twigs for legs, and the walk of a much bigger bird. The body is a wedge standing on its point: wide puffed chest (radius .22 at height .50), narrow hips (radius .10 at .24), a short neck, chin up. A tall swept-back crest of three blades from .68 to 1.0, tips orange. Black mask round a thick short beak with a fat lip.
One eye is swollen half shut, the other is wide open and thrilled. A crooked grin, NO eyebrows: it is cocky, never angry. Two wings held up in front as a boxer's guard, two long flat tail blades cocked straight up, twig legs .20, knees knocking. A sticking plaster on the crest.
Red `#c8283a`, crest tip `#ff7a3c`, belly `#e8604a`, mask `#1c1418`, beak `#f0703c` (coral, as on a real one, not yellow), legs `#6a3a2a`. Rig `biped`, wings are the arm bones.
**From afar:** the crest. **In the dark:** the crest is the closed tip of the bud, orange veins run up into it.
**Voice:** two sharp rising whistles, then a long one falling off a roof.
**Habit:** finds water or a smooth stone within 12 m, headbutts its own reflection three times (`attack`), backs off, checks its muscles (`tilt`), goes again. **Reaction:** whips round (`roar`), looks BEHIND itself for whoever you are staring at, realises, is delighted.
**Later, rare:** half red, half brown, split down the middle. A real one turned up in 2019.
**Keep away from:** the phone game with the round red bird, which is also a cardinal: so no ball body, no angry brows, no yellow beak. And every sports team with a cardinal: no bat, no cap, no scowling head in profile.

### 2. LUCKNUT · LUCKY LEAF · Meadow, Squire · GLOW
**From:** the buckeye. It looks like a deer's eye, people carry one for luck, and every part of the tree is poisonous.
**Look:** one glossy brown nut (radius .30, centre .58) whose pale patch IS the eye, one huge eye that never blinks (`S.eyes({one:1})` exists). It wears the top half of its spiky green husk as a helmet, cracked in three, cream inside. Under it four thin deer legs with tiny black hooves, knees together, and a white flick of a tail. A very small worried mouth under the eye.
Nut `#6a2f14` to `#a85a2a`, patch `#e8cf9a`, husk `#7fae3e`, lining `#f2edc8`, 14 spines `#a8cc58`, legs `#b07a4a`, hooves `#2e1c14`. Rig `quad`; lids off, so it never blinks.
**From afar:** an eyeball walking. **In the dark:** a spiked bud on legs, one pale moon in the middle.
**Voice:** a hollow wooden tock-tock.
**Habit:** stares at a flower, a rock, a buddy, for four seconds without moving (`hush`). Wins. Hops round once (`hopspin`). **Reaction:** SNAP, the husk shuts (light slides off for 1.5 s, like a TIDEBUD) and it rolls 4 m, opens a crack, looks.
**Keep away from:** the university mascot: no striped shirt, no cap, no round grinning head on a man's body.

### 3. HONKOLITH · PEB ZIP · Wastes, Rocky River · SMASH **(up)**
**From:** the stone figures on a Cleveland bridge: tall, in winged headgear, stern, each holding a vehicle. Their official name says traffic. Never called a Guardian. A wild kind like any other, so the four stay one of a kind.
**Look:** very tall and narrow. The lower half is a fluted pillar with two square feet at the bottom, no knees. High square shoulders, long stone arms. A long flat face: straight brows, straight mouth, eyes that have seen drivers. A close cap with two short stone wings folded back flat, one tip broken off. In both hands, at chest height, like a boy with a birthday present, a stubby toy truck, the only painted thing on it. Black soot runs down from the eyes. Moss in the folds, a bird's nest behind one wing.
Sandstone `#d2b078`, shade `#a8845a`, soot `#3a342e`, moss `#7fa858`, truck `#4f8a6a` with cream roof, two headlights that glow with its moves. Rig `biped`, heavy, step .14; the truck hangs on the chest bone, fixed; the arms swing 20% at most; the wheels turn when it walks.
**From afar:** pillar, cap wings, truck. **In the dark:** a tall closed bud holding a smaller bud.
**Voice:** a truck horn. Two notes. The second one is longer and means it.
**Habit:** directs traffic where there is no road: one arm up (`raise`), waits, waves nobody through, drives the truck a short way through the air. HONK. In the Wastes it likes the broken-down van and has been waving it on for years. **Reaction:** holds up one palm: STOP. Stand still for a second and a half and it nods you through (it is easy to light for a moment, like a MELONKIN peeking). Keep walking and you get honked at, twice.
**Keep away from:** the ball team's marks: no letter, no red and navy, no ball, wings only on the cap.

### 4. CODPIECE · PEB DEW · Rocky River · SWIM
**From:** the armoured sea monster of 360 million years ago. Its bones come out of the shale round the real Rocky River.
**Look:** a very large piece of armour with something small and shy behind it. In short, a helmet with feet. One big dome (radius .36, centre .50) of thick bone plates with four deep seams. Instead of teeth, two bone blades above and two below, always slightly open. Small cross eyes deep in round sockets. No body at all: under the rim two chubby fin feet, and behind, a soft little tadpole tail that is clearly embarrassed.
Plates `#8a7f78` and `#cfc0a0`, seams `#4a423e`, blades `#f0e8d4`, soft parts `#c89090`. Rig `biped`, new bone `jaw` (C4).
**From afar:** a bucket with a guillotine. **In the dark:** plates and bud scales nearly match, so this one looks best of all.
**Voice:** stone on stone, down.
**Habit:** opens. Shuts. CLACK. Opens. Lies still for a while as one more rock on the bank (`w.rocky`, as a BOULDERHOUND). **Reaction:** clacks three times, lunges, and the weight of its own head tips it onto its face. Gets up. Nobody saw that.
**Keep away from:** the two mixed-up fossil fish in Pokemon: head the right way up, no ice, no dragon tail, no red and green.

### 5. TOADHOLE · PEB · Wastes · DIG
**From:** Cleveland potholes. More than 2,000 tons of filling a year, and the city itself says winter fixes only last till spring.
**Look:** a ring of cracked asphalt, twice as wide as it is high, on four stub legs, a yellow road line running over it and broken in the middle. Two bumps with wide apart, sleepy toad eyes on the back rim. The middle is the mouth: black, deep, a hubcap for a tongue. When it shuts, the front rim folds up like a lip and it is a puddle.
Asphalt `#4a4c54`, `#33343a`, chips `#6c6f78`, hole `#0e0d12`, line `#f2c230`, hubcap `#c8d0d8`. Rig `pad` (a slow flat hop), new bone `jaw`.
**From afar:** flat. A hole with eyes. **In the dark:** a ring of scales, two moons; the hole stays black.
**Voice:** a drain, then a gulp.
**Habit:** lies flat next to the road being a puddle. One eye opens. Every few seconds it burps something up, a boot or a wheel, looks at it, eats it again. **Reaction:** opens as wide as it goes, and everything near it leans in: petals, grass, you, half a step. Then shuts and pretends that was the wind.
It may live 2 m from a road, others 5.

### 6. NEIGHSAYER · EMBER · Gloom, at night · DASH
**From:** the headless horse of Rogues' Hollow. It ran into an icy branch.
**Look:** a tall charcoal horse. The neck ends in a stump with a scorched scarf and a tall flame. The HEAD floats about a metre behind the tail at saddle height: long, heavy lidded, bushy eyebrows, big yellow teeth, an orange forelock and one lazy flame under the chin. It is always a second late.
Body `#3a2e38`, hooves `#1e161e`, scarf `#a83a3a`, head `#4a3c48`, muzzle `#8a7078`, forelock `#ff8a2a`, fire from `fire()`. Rig `quad`; bone `head` hangs on `base`, not on the neck, with a lag (C4). Eyes, mouth and photo framing work as they are.
**From afar:** fire in front, face at the back. **In the dark:** the stump is a bud that will not open. Flame out, eyes behind it.
**Voice:** a whinny that goes down the stairs.
**Habit:** the body gallops a circle. The head sits in the middle and shouts directions. **Reaction:** the body bolts one way at once. The head stays, looks at you for a second, looks round. "Oh, for..." and after it.

## A4. Seven to twelve

### 7. PECKERHEAD · EMBER · grown · GLIDE **(up)**
**From:** the same bird, after ten years of windows.
**Look:** a lightweight boxer. Long digitigrade legs (.38), narrow waist, deep chest, black feather shorts. The wings end in fists wrapped in dirty white tape, with the long feathers sticking out behind the elbows like blades. The crest is a high mohawk with a notch bitten out. A scar runs through the beak. A title belt: a wide strap with a round cracked mirror for a buckle. It won that off the window.
PECKLET's colours, tape `#ece4d4`, belt `#5a3424`, mirror `#bfe4f0` with a dark crack (glow .2). Bones: `foreL`, chest, three tail blades.
**From afar:** mohawk and blades at the elbows. **In the dark:** a thistle with fists.
**Voice:** PECKLET's, an octave lower, out of breath. **When it stands about:** shadow boxes; `crownfix` to flatten its crest in the belt mirror; sees itself; starts a fight.
**Keep away from:** the red fighting chicken and the wrestling hawk in Pokemon: no flames at the wrists or ankles, no trousers of fluff, no cape, no wrestling mask.

### 8. DUNKLUMP · PEB DEW · grown · SWIM **(up)**
**From:** the same fish. It used to be about nine metres long; then a study in 2023 cut it to under four and said it was stout like a tuna.
**Look:** 45% head. CODPIECE's armour grown huge, scarred across one plate, barnacles on the brow, jaws like two spades. Under it a big soft pale belly on two thick legs, short strong arms with three webbed claws, fists on hips, a stiff back fin and a short heavy tail on the ground. Round the belly a yellow measuring tape that does not meet.
CODPIECE's colours, belly `#d8b0a8`, back `#5a5f70`, claws `#f0e8d4`, tape `#f2d23a`. Rig `biped`, heavy, `jaw`, `tail1`, `tail2`.
**From afar:** jaw over pot belly. **In the dark:** a giant tulip that bites.
**Voice:** CODPIECE's, slower, with a burp under it. **When it stands about:** sucks the belly in (`stretch`), holds it for two seconds, gives up.

### 9. RIVETROUT · DEW · Rocky River · DASH **(up)**
**From:** the steelhead that really run up the Rocky River every spring, taken at its word. Old mill-town looks.
**Look:** a big silver trout standing up like a dock worker. Enormous shoulders, head down and forward: a wedge of steel plates with fat rivets, weld seams and a rust streak from each eye. Pink stripe and black freckles down the sides. It wears green rubber waders with braces, tight round the belly, and thick leather gloves. The tail fin drags out of the back of the waders. A fishing fly is stuck in one gill like an earring.
Steel `#9fb0bc`, rivets `#e0e8ee`, rust `#a8583a`, belly `#dfe8ec`, stripe `#ee7f98`, waders `#4f6a3c`, gloves `#c88a3a`.
**From afar:** steel wedge, green legs. **In the dark:** shoulders and wedge; the gloves read as leaves.
**Voice:** a deep gargle, like a drain with opinions.
**Habit:** walks into the current for three seconds, is slowly pushed back for three seconds, walks. It has been at this all day. **Reaction:** points at you with one glove, thumps its own head twice (`thump`, two clangs), lowers it.
**Keep away from:** any steel team's stars, any hard hat with a mark on it.

### 10. DANGIT · ZIP PEB · Rocky River, Wastes · SMASH
**From:** beavers that moved into an old car dump in the Cuyahoga Valley, flooded it, and turned it into the best marsh in the park.
**Look:** a fat beaver kit standing on its back feet, two chrome teeth as wide as its face, cut from a bumper. The tail is a hubcap, held up behind like a satellite dish. A bit of red wire hangs from the corner of its mouth. A number plate tied on as a bib, unreadable scratches on it.
Fur `#8a5a34`, belly `#c89460`, chrome `#dfe8f0` with a dark band, bib `#e8e0c0`. Rig `biped`, `tail1`.
**From afar:** the round dish behind it. **In the dark:** a bud with a coin behind its head; the teeth are the brightest seam.
**Voice:** three quick knocks on wood.
**Habit:** gnaws (`eat`, sparks, a small clang every bite). Taps the tree or rock with its tail, listens, gnaws. **Reaction:** hides the bumper behind its back and whistles at the sky for a second and a half. Badly.

### 11. DAMNIT · ZIP PEB · grown · SMASH **(up)**
**From:** the same beaver, after the rest of the car.
**Look:** a mechanic with no neck. Wide shoulders, tool belt with three spanners, a car door welded on as a chest plate, an exhaust pipe round one forearm. Two headlights pushed up on the forehead like goggles. A car battery strapped on the back, and from it two thick cables, one red and one black, down to clamps it holds in its fists, with a spark jumping between them. The hubcap tail now has a tyre on it.
DANGIT's colours, door `#4a8aa0` with rust `#a8583a`, cables `#d8382a` and `#22222a`, lamps `#fff0b0`. `opt.sparks`, `tail1`, `foreL`.
**From afar:** goggles, cables, wheel. **In the dark:** a lumpy bud with two long tendrils.
**Voice:** DANGIT's, lower, with a starter motor that nearly catches. **When it stands about:** clips the clamps to its own ears to wake up (`hum`).
**Keep away from:** the old hockey team's lumberjack beaver: no overalls, no hockey stick.

### 12. FLAMINGONE · LUCKY · Shore · DASH
**From:** the plastic flamingos and white socks of Parma. The city was teased about them for years and finally put up a flamingo statue.
**Look:** a hollow plastic flamingo that came alive and is not telling anyone. Drop-shaped body with a mould line down the middle, a big lopsided head on a long S of a neck, black beak tip, painted round eyes that never blink. Two thin metal legs, and on them long white tube socks with two teal stripes, one fallen down. A half peeled price sticker on its behind.
Pink `#ff6fa8`, light `#ffb0d0`, mould line `#e05088`, beak `#fff0e0` and `#2a2028`, legs `#8a9098`, socks `#ffffff`, stripe `#2aa8a0`. Rig `biped`, legs .45, step .5, lids off.
**From afar:** a pink S on two wires. **In the dark:** a bud on a stalk, socks still pale at the foot.
**Voice:** none, while you look. Otherwise one short honk.
**Habit and reaction are the same joke:** it moves only while it is out of the picture (test: dot of the camera's front, as `inView`). Turn away and back and it is three steps nearer, in a new pose, looking somewhere else. The reaction is to hold perfectly still for two seconds. Then you blink.
It gathers in eights like the others. Eight of them in a ring, not moving, is the best gathering in the game.
**Keep away from:** the famous lawn ornament's exact shape. Big head, square feet, socks.

## A5. Thirteen to eighteen

### 13. HAGWASH · DEW ZIP · Shore, 16:30 to 6 · SWIM **(up)**
**From:** the Storm Hag off Presque Isle: green, yellow eyes, sings to ships, spits lightning. The lake monster that is not BESSIE.
**Look:** a haystack of wet lake weed from head to floor, bent forward. Out of it hang two very long thin green arms with claws that touch the ground, and a face that is mostly mouth: two rows of small crooked teeth, a fish tail sticking out of one corner. Yellow eyes. A red and white fishing float holds her hair up in a bun.
Weed `#2f6a4c`, `#4f9a5a`, skin `#8fc07a`, eyes `#ffd84a`, float `#e8503a` and `#fff6e8`. Built with `shag()` in five rows; rig `biped`, `arms:'long'`.
**From afar:** haystack with arms. **In the dark:** the closest thing to a real bud; the arms crawl out from under it.
**Voice:** a lovely clear rising call. Then a belch, two octaves down.
**Habit:** sits in the shallows, combs her weed with one claw (`scratch`) and sings; soft rings spread on the water. Turn towards her and the voice gets sweeter. **Reaction:** opens her mouth for the high note and burps a small bolt of lightning. Hand over the mouth. "Pardon."

### 14. NUTSACKER · LUCKY LEAF · grown · GLOW **(up)**
**From:** the buckeye, ripe. It sacks castles. That is our story and we are sticking to it.
**Look:** a short wide knight. The split husk is his armour: two spiked halves on the shoulders and the third pulled down as a visor, and out of the slot stares the one eye, pupil far too small. The nut is his barrel chest, polished like a boot. Deer legs with bark greaves. On his back a cape of one enormous buckeye leaf, five fingers wide. In one hand a flail: a whole spiky husk on a vine.
LUCKNUT's colours, leaf `#4f9a3a` turning `#d89a30` at the tips, vine `#5a7a30`. Bones `cape`, `flail1`, `flail2` hanging from `foreL` (C4).
**From afar:** five-fingered cape, spiked ball. **In the dark:** spikes. The eye is a pinprick.
**Voice:** the tock-tock, now inside a barrel. **When it stands about:** polishes itself; salutes with the wrong hand and hits its own visor.

### 15. NICKELKID · DEW LUCKY · Peak · CLIMB
**From:** a ball game in 1974 with ten-cent beer that ended in a forfeit, 9 to 0. Only the price and the state of everybody are used, nothing of the club.
**Look:** a cream goat kid with a belly like a small wooden keg, hoops and all. A beard that is foam. Two stubby curled horns, one lower than the other. Knees together, eyes not quite. A big dull nickel on a string round its neck.
Hair `#e8e0cc`, keg `#b07a44`, hoops `#8a93a0`, foam `#fffaf0`, nickel `#aab0b8`, nose `#d88a7a`. Rig `quad`, step .2, side to side .1.
**From afar:** a goat with a barrel. **In the dark:** a round bud with two hooks on top.
**Voice:** a bleat with a hiccup in it.
**Habit:** picks a rock, scrapes, charges, curves, hits a different rock. Sits down. Hugs it. **Reaction:** charges you, misses by a metre and a half, stops, and looks round to see where you went.

### 16. HICCENTAUR · DEW LUCKY · grown · CLIMB **(up)**
**From:** the same night, by the ninth inning, which is when everybody came onto the field.
**Look:** the back half is a full barrel lying on its side on four goat legs, with a tap at the back. The front half is a hairy goat man with big forearms, a pot belly over the first hoop, a foam beard down to his chest and heavy curled horns. Two dimes on the string now. Over one shoulder he carries a folding stool, and not for sitting.
NICKELKID's colours, stool `#8a5a34` and `#c0c8d0`. Rig `quad` with `armL`, `foreL` on `neck` (the animator already moves arms on any rig but `pad` and `floater`).
**From afar:** half barrel, half man, a stool. **In the dark:** a bud growing out of a bigger bud.
**Voice:** the bleat, sung. **When it stands about:** leans on nothing. Falls off it.

### 17. SOURPUFF · LUCKY DEW · Gloom · CLIMB
**From:** the grey ghost cat of a lighthouse at Fairport Harbor. In 2001 workmen found a mummified cat in the crawl space. It is in a glass case now.
**Look:** only the parts it can be bothered with. A solid face, four solid paws, a tail tip and a collar with a bell. Between them nothing but six slow grey puffs, and you see grass through the gaps. An old bandage hangs off one ear and one paw. It looks at you the way they do.
Grey `#8f98a8`, `#c8ccd8`, puffs `#a8b0c0`, bandage `#e8dcc0`, eyes `#c8e04a`, bell `#e8c050`. Rig `quad`; puffs are solid little balls with `wave`, no see-through material.
**From afar:** four socks and a face. **In the dark:** seven separate little buds in the shape of a cat.
**Voice:** a sigh, going down.
**Habit:** sits by a stone with a small cup on it. Looks at you, or at nobody. Pushes the cup off (`paw`). The cup is back a minute later. **Reaction:** goes out like a candle and is sitting 5 m BEHIND you, washing a leg.
No lamp and no light of its own: it is not a LANTERNWISP, and it is not sad.

### 18. OHFER · LEAF LUCKY · Hollow · CLIMB
**From:** the Cleveland team of 1899, called after spiders, that won 20 and lost 134. Still the record. "Oh-for" is what you are when you have not hit anything all day.
**Look:** a daddy-long-legs whose body is an old ball somebody lost in the long grass a hundred years ago: scuffed cream leather with red stitching that curves under the eyes like a sad moustache, moss and one clover growing on top. Eight thread-thin legs with knees far above its head. Tired half-closed eyes. Rows and rows of tally marks scratched into the back.
Ball `#e8dfc8`, dirt `#b8a888`, stitches `#c03a30`, legs `#5a4a3a`, moss `#6aa848`. Rig `beetle` with a fourth pair of legs (`leg4`); wings and wing cases left out (C4).
**From afar:** a ball in a cage of knees. **In the dark:** a small bud hung in black wire.
**Voice:** the sad trombone, on wood.
**Habit:** lifts one leg, swings, misses. Next leg. After eight it scratches a mark. **Reaction:** offers its hand. Then the next one. Then the next one. While it is busy shaking you can walk right up.
**Keep away from:** the team's name, a cap, a letter, and wings on the ball.

## A6. Nineteen to twenty-four

### 19. BLIMPLE · ZIP DEW · Peak, Shore · GLIDE
**From:** Akron, where the airships were built.
**Look:** a tight yellow balloon in the shape of an egg lying down, a pup's face on the round end, the knot at the other. Three small orange fins, a blue patch with stitches, a bit of rope hanging down with a sandbag it is very attached to. Shiny; you can hear it squeak.
Yellow `#f2c838`, seams `#c89a20`, fins `#e86a3a`, patch `#8ad0e8`, rope `#b09060`. Rig `floater`.
**From afar:** a squeaky egg. **In the dark:** a bud that never touched the ground.
**Voice:** up nine steps, then the air comes out.
**Habit:** goes up 3 m on its rope, leaks (`puff`), sinks, holds its breath, goes up. **Reaction:** lets go: two seconds round you in every direction with THAT noise, and lands empty in a small heap. Fills up again, embarrassed.
**Keep away from:** the ghost balloon in Pokemon: no round purple ball, no strings for arms, no cloud on its head.

### 20. RETCHLING · EMBER · Squire, mornings · GLIDE
**From:** the buzzards of Hinckley, said to come home every 15 March. A real one throws up on whoever bothers it, up to ten feet.
**Look:** a dusty grey-brown fluff ball, wings folded behind its back like an old man, a stiff white ruff, and on top a bare pink head that is too heavy for it. Droopy lids, a hooked yellow beak, one green drop at the end of it.
Fluff `#4a3a40`, `#6a5860`, head `#d8786a`, ruff `#f0ece0`, beak `#e8c060`, drop `#a8c838`. Rig `biped`.
**From afar:** a bald ball in a ruff. **In the dark:** a bud with a lump on top.
**Voice:** gulp, gulp, and then the third one.
**Habit:** looks at the sun, checks the time, bows (`bow`). Turns aside. Is sick, quietly. Wipes its beak. Bows. **Reaction:** is sick in FRONT of you instead, a puddle 1.2 m across, and stands behind it as if behind a desk.

### 21. OOMPAPAW · LUCKY ZIP · Hollow · SMASH
**From:** Cleveland-style polka, and the button boxes it is played on.
**Look:** a broad badger with a black and white striped face whose whole middle is an accordion: six deep red folds, pearl keys down one arm, buttons down the other. Thick short legs, eyes shut with feeling. It cannot breathe without a chord, so it cannot sneak.
Bellows `#c03850` with cream edges `#f0d8b0`, fur `#5a5560`, stripes `#f0ece4`, keys `#fffaf0`. Rig `biped`; new bone `bel` that is squeezed by the body's own squash channel, so every hop, blow and breath plays it (C4).
**From afar:** a red zigzag waist. **In the dark:** the folds and the bud scales are the same thing.
**Voice:** OOM pa pa. Asleep it snores in three-four time.
**Habit:** plays. Wild ones within 8 m have to hop along, and do not look happy about it. **Reaction:** a terrible wrong chord. Freezes. Slowly lets the rest of the air out.

### 22. ABYSMAL · PEB · grown · DIG
**From:** the same hole, the spring after.
**Look:** a torn ring of road three metres wide, slabs of asphalt standing up round it like a crown, a traffic cone on one of them as a hat. Out of the black middle rise only two eyes and two big hands made of kerbstone, holding on to the edge. The handles of a wheelbarrow stick out on one side.
TOADHOLE's colours, kerb `#a8a49a`, cone `#f07830`, eyes on a dark dome just under the rim. Rig `pad`, `opt.lamps` for the eyes.
**From afar:** a crown lying in the road. **In the dark:** the same, only you cannot see where it stops.
**Voice:** the gulp, from further down.

### 23. ZEPPELOAF · ZIP DEW · grown · GLIDE
**From:** the Akron airdock, a hall so big that the damp in it comes down as a mist that looks like rain. The cloud is ours.
**Look:** a fat bread loaf of an airship, wider than high, ribs showing through the cream cloth, a sleepy face on the nose, four fins, mooring ropes hanging like short legs. Underneath a wicker basket. On its back, in a dent, its own small dark cloud, which rains on it and nobody else.
Cloth `#e0d8c0`, ribs `#b8ac90`, nose `#f2c838`, fins `#e86a3a`, cloud `#8a98b0`, basket `#a87848`. Rig `floater`, `opt.drip`. No writing on its side.
**From afar:** a loaf with a cloud. **In the dark:** the biggest bud in the sky, and it squeaks.
**Voice:** the balloon, from the far end of a corridor.

### 24. RETCHARD · EMBER · grown · GLIDE **(up)**
**From:** the same buzzard, in business.
**Look:** a tall stooped undertaker. His wings are a long black tailcoat of feathers folded to the ground, the tips crossed in front like patient hands. White ruff, a long bent bare red neck, a narrow stovepipe hat with a black ribbon, half-moon lids. A pocket watch on a chain. He is on time. One small green drop.
RETCHLING's colours, coat `#2a2228`, `#4a3a48`, watch `#e8c050`. Rig `biped`, `cape` for the coat tails.
**From afar:** a question mark in a coat. **In the dark:** a tall closed bud in a hat.
**Voice:** the gulp, with great sympathy. **When it stands about:** opens the watch, nods, closes it, coughs into a wing, regrets it.

## A7. The bench, if Will strikes one

PIEROGUE (a buttered dumpling thief with a fork) · ARMLESS (the tall sad thing without arms from Charles Mill Lake) · BARRELAZE (an orange road barrel crab nobody has seen working) · GNATHAN (a cloud of midges with a face) ·
NEVERNEWT (the mudpuppy that never grows up: at level 12 the whole light show, and nothing) · HECKLEHOOT (a swamp owl that heckles after midnight and blows things up) · SKUNKLE (a skunk cabbage monk, warm, reeking).

---

# B. THE ROCKY RIVER

## B1. What it is

The river we already have, all of it, from the foot of the Peak to the sea. `RIVER` in `core/height.js` is only called "the Crooked River" in two code comments and in one landmark name (`THE CROOKED FALLS`, `terrain-marks.js`, read by nothing, never on screen). No player has seen the old name in the 3D game.
From now on it is the ROCKY RIVER: on the map, on the card when you arrive, in the guide. And one stretch of it, 40 m west of Sunkeep's wall, gets the rocks.

**No height changes. No new region. Nothing moves.** A tenth entry in `REGIONS` would bend the land everywhere (`wildAt` mixes all of them), so the river is a PLACE laid over the regions.

## B2. The stretch: from (-93,-138) to (-94,-50)

Measured with the game's own `height.js`: the water runs almost due south here, 18 m wide in the rock gate, 28 at the crossing, 29 at the pool, 2.6 m deep in the middle, wadeable for 1 m from the bank at the gate and nearly 3 at the pool, falling 7 cm a metre at the top and 4 at the bottom. At z -130 grey cliffs stand 11 to 15 m over it on both sides; by z -90 the banks are 2 to 3 m of grass.
So the place is already there: water comes out of a rock gate under the waterfall and opens into a meadow. It only needs stones. Nearest road 72 m, nearest arena more than 180 m.

From the top, going downstream (x, z, radius; water level at a point is `riverAt(x,z).y`):

1. **The three lips** (rapids). Rows of broken flat ledges, tops .25 m over the water, a gap in each row for a swimmer. The water there already draws itself white.
   z -124: x -100.8, -96.3, -91.3, -85.8 · z -112: x -102, -98, -89, -84.5 · z -100: x -100.3, -95.8, -91.3, -82.3. Each 1.9 m, half as deep as wide. You can hop them.
2. **The face in the rock.** A 2.8 m boulder at (-79.5,-119), broken open, and in the break a bone plated head as big as a car door, two blades for teeth, looking downstream. The first CODPIECE you meet is lying under it. Nobody says anything about it.
3. **The crossing.** Eleven flat stones, tops .38 m over the water. **Walked in the real game: 5.6 s over, 5.3 s back running, never wet, six sprouts came along.**
   (-75,-86,1.32) (-77.9,-85.5,1.38) (-80.8,-86.3,1.21) (-83.7,-86.3,1.46) (-86.6,-85.5,1.18) (-89.5,-86,1.43) (-92.4,-86.5,1.25) (-95.3,-85.6,1.33) (-98.2,-85.7,1.37) (-101.1,-86.5,1.22) (-104,-85.9,1.45).
   The first and last must touch the bank: with nine stones, the first one 2 m out, Will fell in at once and could not climb up. A swimmer cannot get onto a stone in deep water; he swims to the bank (13 m at most), as today.
4. **The pool.** Middle (-92,-69), about 9 m free of rocks, deep and blue. Fish jump here.
5. **The sofa.** A flat slab, 4.2 by 3 m, at (-75.5,-70), knee high, over the pool, in the sun from ten to four.
6. **Boulders**, tops mossy, 14 of them: (-108,-96,1.6) (-106.5,-91.5,1.1) (-77,-104,1.9) (-79,-110,1.3) (-106,-75,1.8) (-108,-70.5,1.2) (-79,-55,1.5), one with its feet wet (-108,-57,2), and in the water, with foam (-78.5,-78.5,1) (-106,-51.5,1.1) (-100,-118,1.5) (-85,-106,1.2) (-98,-92.5,1) (-86,-79.5,1.1).
7. **A sign** at (-70,-78.5), facing Sunkeep. Two boards: `ROCKY RIVER` and, smaller, `It is a river. There are rocks.` Under it, scratched in: `fish wears a hat`.

Trees checked: the first stone is 3.6 m from an apple tree, everything else 5.9 m or more from any. Rocks come from `Mark` in `terrain-parts.js` (`boulder` with `y` given, or it sits on the river bed), so they are part of the land: solid, walkable tops, plants part round them.

**White water** round every rock in the water: a ring of foam added to the river's own mesh in `terrain-water.js` (depth 0 at the rock, alpha 0 at the outer edge, the river's own flow). No new draw call, right by day and night.
Do NOT speed up or slow down the flow along the river: the shader multiplies flow by time, so neighbours with different speeds smear after some minutes.
**Fish:** three, one instanced mesh, only within 70 m. One jumps every 4 to 9 s, an arc of 1.1 s, with a splash (`burst` water, `plink`). More at dawn and dusk. Now and then one lands on the sofa and has to flap back.

## B3. The name comes up

`height.js`, two small additions, nothing else in the file but the comment:
```
export const PLACES=[{id:'RIVER',n:'ROCKY RIVER',x:-93,z:-94}];                     /* laid over the regions, never mixed into the land */
export const riverside=(x,z)=>z>-140&&x>-400&&riverAt(x,z).d<26;                    /* where river buddies live: the whole way to the sea */
export const placeAt=(x,z)=>z>-138&&z<-50&&riverAt(x,z).d<32?PLACES[0]:regionAt(x,z); /* where its name comes up */
```
- `story.js`, `places()`: `placeAt` instead of `G.world.regionAt`. That alone sets `save.d.regions.RIVER` and sends `region{id:'RIVER',first}`.
- `ui-hud.js`: `hereId`, `place` and the `region` handler look in `REGIONS.concat(PLACES)`; `RSUB.RIVER`: "It is a river. There are rocks."
- `ui-menu.js`: `LAND.RIVER`: "Comes off the Peak, goes past everybody, leaves. Stepping stones, and something in the pool."; the PLACES list and `cap3` use both lists; the map gets the name once you have been there.
  Put the map label downstream, about (-150,-25), in two lines: at the stretch itself it would sit on SUNKEEP (calc: 37 px apart on a 340 px map). No fog circle, no post, no Guardian pin.
- `G.world.regionAt` stays as it is. Sky, music, Guardians, footsteps and caches ask it, and none of them should hear a tenth name.
- **Music:** none of its own. The river takes the tune of the land it runs through. The stream sound is there already.
- **No Lantern post.** Sunkeep's is half a minute away on foot.

## B4. Getting there, and why

**How:** out of Sunkeep's small west gate, (-39.6,-22), and bear right (north-west), 73 m of open grass, never steeper than 9 degrees. You see the rock gate and the Peak's waterfall over it before you see the water.
**Why:**
1. CODPIECE and RIVETROUT live nowhere else, at levels 4 to 9: the next step after the Meadow, nearer than Squire's Woods.
2. It is the short way west. West gate to the Shore post is 280 m over the stones, 430 by road through town (calc).
3. The pool is deep enough to dive: a safe place to learn SWIM. CODPIECE teaches it.
4. DUNKLUMP, twice your height, asleep in the shallows (C3), once its body is built.

**Who lives there:** `RIVER_WILDS` in C1: CODPIECE, RIVETROUT, DANGIT, the old DRIZZLET, and HONKOLITH when you are strong enough. They live along the whole river down to the sea, only not near the town bridge: nothing wild comes within 48 m of town. `wild.js wildReg`: `riverside(x,z)?'RIVER':` in front of what is there.

## B5. What the valley's people do there (small, all ours, may all be struck)

For whoever owns `home/life*.js` in the merged tree, after everything else has landed. Each is a spot and one line over the head. No quest, no reward.
- **MARCUS**, noon to three, flat on the sofa, no rod. "I'm fishing, bro." If you stay: "The fish are supervised." His dogs swim. DIESEL is still on the first stone.
- **DEREK**, seven in the morning, waist deep below the crossing, soap, hi-vis on. "Don't drink south of me."
- **CORBIN** stands on the sixth stone. You have to pass him. He asks what he always asks. He has no collider: nobody is ever stuck.
- **RUBY** throws her red car into the pool. A fish throws it back. **MAMA** does not look up.

## B6. Weight, risks, and a smaller version

**Weight:** the view down the river today is 295,000 to 318,000 triangles and 109 to 120 calls (measured, 844x390); the phone budget is 350,000 and 180. The whole stretch: under 5,000 triangles (calc: stones 600, ledges 500, boulders and the face 1,800, sofa and sign 200, foam 800, fish 270), 3 calls. Shadows draw the rocks a second time.

**Untouched, and why:** the height of every square metre · arenas · Sunkeep (its wall is 40 m off; nothing was ever buildable here) · all 20 of Louie's caches (they only lie 9 to 58 m from a road; no rock here is nearer than 72 m to one, so they cannot shift) · the light trails (the Peak's GLIDE trail ends at (-93,-159), 35 m upstream of the first ledge) · gatherings, sprout patches and everything else in `finds.js`.
Old saves: nothing to convert. Somebody who saved inside a new rock is pushed out of it by `collide`. The card comes up the first time, like any place.

| risk | how it is caught |
|---|---|
| Followers fall off the stones | walk 50 times with a full squad, one buddy and Louie; count who is wet |
| Wild buddies get stuck on ledges | a minute of the ten nearest, seen from the bank; ledges are only in deep water, where non swimmers never go |
| The river gets a card every time you pass | the existing 8 s rule and "first"; test walking along it for 60 s: one card |
| Too many triangles with home and the Peak in one view | the three measured views again; cut the foam first, then boulders |
| DRIZZLETs vanish from the Meadow tests | the river only claims 26 m each side; re-run `next-wild` and `story early` |

**The smaller version, if time is short:** the crossing, the sofa, the sign, the name (B3) and `RIVER_WILDS`. No lips, no fish, no face, no foam. Under 1,500 triangles, half a day less. The place still works.

---

# C. HOW IT ALL PLUGS IN

## C1. NEW `core/species-ohio.js`, ready to paste (checked by script)

```
/* The Northeast Ohio round. Every name and line is a first pass by us, for Will to change BEFORE the first build that has them: ids live in saves. */
export const MOVES_OHIO={
 mirrormatch:{n:'MIRROR MATCH',t:0,p:55,acc:100,d:'Three quick ones for whoever is in there.'},
 nutshot:{n:'NUT SHOT',t:5,p:50,acc:95,crit:1,d:'Low. Fast. Unforgivable.'},
 rightofway:{n:'RIGHT OF WAY',t:1,p:60,acc:95,d:'The truck goes first.'},
 underbite:{n:'UNDERBITE',t:1,p:60,acc:95,d:'The lid comes down.'},
 upstream:{n:'UPSTREAM',t:2,p:55,acc:100,d:'Through you, if need be.'},
 headstart:{n:'HEAD START',t:0,p:55,acc:95,d:'The head goes first. The rest catches up.'},
 mindthegap:{n:'MIND THE GAP',t:1,p:55,acc:95,d:'There was a road there a second ago.'},
 jumpercables:{n:'JUMPER CABLES',t:3,p:55,acc:100,d:'Red to red. Black to you.'},
 lookaway:{n:'LOOK AWAY',t:5,p:50,acc:95,crit:1,d:'It was over there a second ago.'},
 gaslightning:{n:'GAS LIGHTNING',t:3,p:55,acc:95,d:'She says excuse me. She does not mean it.'},
 lastcall:{n:'LAST CALL',t:2,p:55,acc:90,d:'Somebody threw a stool.'},
 offtheshelf:{n:'OFF THE SHELF',t:5,p:50,acc:95,crit:1,d:'It looks you in the eye while it does it.'},
 goodgame:{n:'GOOD GAME',t:5,p:30,acc:100,eff:'atkdn',d:'Eight sweaty handshakes. Lowers foe ATTACK.'},
 indoorrain:{n:'INDOOR RAIN',t:2,p:50,acc:100,d:'Its own weather, and now yours.'},
 returnmeal:{n:'RETURN MEAL',t:0,p:55,acc:95,d:'Ten feet, with a bow afterwards.'},
 onemoresong:{n:'ONE MORE SONG',t:5,p:50,acc:100,d:'Nobody asked for one.'}};
/* small ones and loners, in the order they are met in the guide */
export const OHIO=[
 {id:'PECKLET',t:[0],hp:28,atk:13,def:8,spd:13,catch:.5,work:{},learn:[[1,'tackle'],[1,'quicknip'],[5,'warcry'],[8,'mirrormatch'],[11,'embershot'],[14,'flameburst'],[17,'headbutt']],d:'It lost a fight with a window. It says the window cheated.',pal:{g:'#c8283a'},temper:'fierce',bond:'GLIDE',h:.8},
 {id:'LUCKNUT',t:[5,4],hp:32,atk:10,def:13,spd:10,catch:.45,work:{},learn:[[1,'tackle'],[1,'vinelash'],[5,'fortunefang'],[8,'nutshot'],[11,'shellup'],[14,'luckystar'],[17,'headbutt']],d:'Rub it for luck. Do not lick it. It is poisonous, and it is looking at you.',pal:{g:'#7a3a18'},temper:'curious',bond:'GLOW',h:.8},
 {id:'HONKOLITH',t:[1,3],hp:56,atk:15,def:18,spd:5,catch:.22,work:{},learn:[[1,'tackle'],[1,'rocktoss'],[6,'shellup'],[8,'rightofway'],[10,'sparknip'],[13,'headbutt'],[16,'boulderbash']],d:'Ninety years of directing traffic. There has never been any traffic.',pal:{g:'#d2b078'},temper:'calm',bond:'SMASH',h:2.3},
 {id:'CODPIECE',t:[1,2],hp:36,atk:13,def:15,spd:6,catch:.4,work:{},learn:[[1,'tackle'],[1,'rocktoss'],[5,'bubblesnap'],[8,'underbite'],[11,'shellup'],[14,'tideslam'],[17,'boulderbash']],d:'All armor, with something small and shy behind it. Give it time. It has only been 360 million years.',pal:{g:'#8a7f78'},temper:'fierce',bond:'SWIM',h:.9},
 {id:'RIVETROUT',t:[2],hp:44,atk:16,def:14,spd:12,catch:.25,work:{},learn:[[1,'tackle'],[1,'bubblesnap'],[5,'headbutt'],[8,'upstream'],[11,'tideslam'],[14,'shellup'],[17,'tidalsurge']],d:'Somebody told it home was upstream. It has been angry at the river ever since.',pal:{g:'#7f9aa8'},temper:'fierce',bond:'DASH',h:1.6},
 {id:'NEIGHSAYER',t:[0],hp:42,atk:17,def:11,spd:16,catch:.22,work:{},learn:[[1,'embershot'],[1,'quicknip'],[6,'headbutt'],[8,'headstart'],[12,'flameburst'],[14,'warcry'],[18,'magmaburst']],d:'It lost its head in the woods one winter. The head came back. It has complaints.',pal:{g:'#3a2e38'},temper:'fierce',bond:'DASH',h:1.9},
 {id:'TOADHOLE',t:[1],hp:40,atk:12,def:14,spd:4,catch:.45,work:{},learn:[[1,'tackle'],[1,'rocktoss'],[6,'sporepuff'],[8,'mindthegap'],[11,'shellup'],[14,'headbutt'],[17,'boulderbash']],d:'They filled it in on Tuesday. It was back by Thursday, with a friend.',pal:{g:'#4a4c54'},temper:'calm',bond:'DIG',h:.7},
 {id:'DANGIT',t:[3,1],hp:34,atk:13,def:12,spd:11,catch:.45,work:{},learn:[[1,'tackle'],[1,'sparknip'],[5,'rocktoss'],[8,'jumpercables'],[11,'shellup'],[14,'voltrush'],[17,'headbutt']],d:'Eats cars. Ask it where the bumper went and it will look at the sky.',pal:{g:'#8a5a34'},temper:'curious',bond:'SMASH',h:.9},
 {id:'FLAMINGONE',t:[5],hp:36,atk:14,def:9,spd:17,catch:.3,work:{},learn:[[1,'quicknip'],[1,'fortunefang'],[5,'tackle'],[8,'lookaway'],[12,'luckystar'],[14,'warcry'],[17,'headbutt']],d:'It only moves when you are not looking. It has seen your yard. It is on its way.',pal:{g:'#ff6fa8'},temper:'timid',bond:'DASH',h:1.7},
 {id:'HAGWASH',t:[2,3],hp:40,atk:17,def:11,spd:12,catch:.25,work:{},learn:[[1,'bubblesnap'],[1,'vinelash'],[6,'sparknip'],[8,'gaslightning'],[11,'tideslam'],[13,'sporepuff'],[16,'voltrush']],d:'Sings like an angel, burps like a trucker. The lightning comes with the burp.',pal:{g:'#3f7a58'},temper:'fierce',bond:'SWIM',h:1.4},
 {id:'NICKELKID',t:[2,5],hp:34,atk:13,def:11,spd:11,catch:.45,work:{},learn:[[1,'tackle'],[1,'headbutt'],[5,'bubblesnap'],[8,'lastcall'],[11,'fortunefang'],[14,'tideslam'],[17,'warcry']],d:'Had one beer. Walks like it was nine. Charges in curves and hugs whatever it hits.',pal:{g:'#e8e0cc'},temper:'curious',bond:'CLIMB',h:.8},
 {id:'SOURPUFF',t:[5,2],hp:34,atk:13,def:9,spd:19,catch:.3,work:{},learn:[[1,'quicknip'],[1,'fortunefang'],[6,'tackle'],[8,'offtheshelf'],[11,'bubblesnap'],[13,'luckystar'],[16,'shellup']],d:'The cat died. Nobody told the cat. It still knocks things off your shelf.',pal:{g:'#8f98a8'},temper:'timid',bond:'CLIMB',h:1},
 {id:'OHFER',t:[4,5],hp:38,atk:13,def:13,spd:11,catch:.35,work:{},learn:[[1,'tackle'],[1,'vinelash'],[5,'sporepuff'],[8,'goodgame'],[11,'fortunefang'],[14,'shellup'],[17,'thornstorm']],d:'Won 20, lost 134. Shakes hands after every one. It has eight hands. Bring a snack.',pal:{g:'#d8d0b8'},temper:'calm',bond:'CLIMB',h:1.3},
 {id:'BLIMPLE',t:[3,2],hp:32,atk:11,def:9,spd:11,catch:.5,work:{},learn:[[1,'tackle'],[1,'bubblesnap'],[5,'sparknip'],[8,'indoorrain'],[11,'shellup'],[14,'voltrush'],[17,'tideslam']],d:'Full of hot air and proud of it. Let go and it flies around the room making THAT noise.',pal:{g:'#f2c838'},temper:'curious',bond:'GLIDE',h:.8},
 {id:'RETCHLING',t:[0],hp:30,atk:13,def:9,spd:12,catch:.5,work:{},learn:[[1,'tackle'],[1,'embershot'],[5,'quicknip'],[8,'returnmeal'],[11,'sporepuff'],[14,'flameburst'],[17,'headbutt']],d:'Comes home on the same morning every year. Looks around. Throws up. Settles in.',pal:{g:'#4a3a40'},temper:'calm',bond:'GLIDE',h:.8},
 {id:'OOMPAPAW',t:[5,3],hp:46,atk:14,def:13,spd:7,catch:.3,work:{},learn:[[1,'tackle'],[1,'sparknip'],[5,'headbutt'],[8,'onemoresong'],[11,'warcry'],[13,'fortunefang'],[16,'voltrush']],d:'It knows one song. The song is forty minutes. You are at minute three.',pal:{g:'#c03850'},temper:'curious',bond:'SMASH',h:1.3}];
/* grown forms: type, moves and colours come from the small one, as in species-grown.js */
export const OHIO_GROWN=[
 {base:'PECKLET',id:'PECKERHEAD',hp:50,atk:21,def:13,spd:19,work:{},h:1.7,temper:'fierce',bond:'GLIDE',d:'Nobody has told it what it is called. Nobody is going to.'},
 {base:'LUCKNUT',id:'NUTSACKER',hp:56,atk:19,def:20,spd:9,work:{},h:1.8,temper:'fierce',bond:'GLOW',d:'Swings one nut at you and guards the other with its life. You would too.'},
 {base:'CODPIECE',id:'DUNKLUMP',hp:60,atk:21,def:18,spd:6,work:{},h:2,temper:'fierce',bond:'SWIM',d:'Once the terror of the sea. Then somebody measured it, and now everyone calls it stout.'},
 {base:'TOADHOLE',id:'ABYSMAL',hp:64,atk:18,def:19,spd:3,work:{},h:1.2,temper:'calm',bond:'DIG',d:'The same hole, only more of it. The wheelbarrow is still in there. So is the man.'},
 {base:'DANGIT',id:'DAMNIT',hp:54,atk:20,def:17,spd:13,work:{},h:1.8,temper:'fierce',bond:'SMASH',d:'Runs on a car battery and spite. Shout its name in town and four people say "what?"'},
 {base:'NICKELKID',id:'HICCENTAUR',hp:60,atk:21,def:15,spd:9,work:{},h:1.9,temper:'fierce',bond:'CLIMB',d:'Half goat, half keg, all bad ideas. In its defense, it was a really good price.'},
 {base:'BLIMPLE',id:'ZEPPELOAF',hp:66,atk:17,def:16,spd:5,work:{},h:2,temper:'calm',bond:'GLIDE',d:'So big inside that it has its own weather. Do not hug it. It squeaks for a week.'},
 {base:'RETCHLING',id:'RETCHARD',hp:52,atk:19,def:14,spd:15,work:{},h:1.9,temper:'calm',bond:'GLIDE',d:'Very sorry for your loss. Was standing next to your loss at the time.'}];
/* land: extra entries for WILDS, plus the river itself */
export const OHIO_WILDS={MEADOW:[['PECKLET',3],['LUCKNUT',2]],SQUIRE:[['LUCKNUT',2],['RETCHLING',2]],HOLLOW:[['OHFER',3],['OOMPAPAW',2]],WASTES:[['TOADHOLE',3],['DANGIT',2],['HONKOLITH',1]],
 SHORE:[['HAGWASH',2],['FLAMINGONE',2],['BLIMPLE',1]],GLOOM:[['SOURPUFF',3],['NEIGHSAYER',2]],PEAK:[['NICKELKID',3],['BLIMPLE',3]]};
/* a third number: the kind only turns up once your best buddy is within one level of it, and never below it */
export const RIVER_WILDS={lv:[4,9],n:9,t:[['CODPIECE',3],['RIVETROUT',2,6],['DANGIT',2],['DRIZZLET',2],['HONKOLITH',1,8]]};
/* {OLD:'NEW'}: if a name changes after a build with it went out, the old one is translated when a save is read */
export const RENAMED={};
```
`data.js`, after the loop over `GROWN`: push `OHIO` into `SPECIES` (**always at the end**: the guide numbers them by place), run `OHIO_GROWN` through the same line as `GROWN`, copy `MOVES_OHIO` into `MOVES`, push `OHIO_WILDS` onto each `WILDS[land].t`, set `WILDS.RIVER`.
**A grown form is linked in `EVO` only once its body exists**, so a build with six bodies never grows something into a CINDERCAP. Simplest: the five body files export their ids and `data.js` filters by a list `READY` that the coordinator lengthens.
How strong: small ones 62 to 70 in all (old ones 59 to 74), loners 75 to 94 (75 to 92), grown 100 to 105 (91 to 112).

## C2. Everything a new kind must be added to

Miss one and this is what happens:

| file, table | what goes in | if forgotten |
|---|---|---|
| `core/species-ohio.js` | the row, `work:{}` included | `ui-menu.js` and `home.js` read `s.work` |
| `actors/creatures-ohio-*.js` | the body, under its ID | it looks like a CINDERCAP |
| `actors/creatures-anim.js` `HAB` | 2 to 4 idle clips | **crash**: `HAB[c.id].includes` |
| `world/audio-voices.js` `TUNE` | small ones and loners; grown ones follow by themselves | silent |
| `play/wild-sense.js` `SWIMMERS` | CODPIECE, DUNKLUMP, RIVETROUT, HAGWASH, DANGIT, DAMNIT | never found in water |
| `play/wild-sense.js` `NOCTURNAL`, hours | see C3 | sleeps through its own night |
| `play/wild-quirks*.js` | habit, reaction, `LONG`, `LIKES` | none, and its star note can never be earned |
| `ui/ui-notes.js` `PAGES` | four notes and the starred one | a plain page |
| `ui/ui-talk-meet.js` `HABIT` | what it does at the first meeting | only hops |
| `play/battle-buddy-stroke.js` `FAV` | favourite spot; grown ones follow | no favourite |
| `play/battle-moves.js` `REACH`, `WIND`, `DO` | per new move | hits like a TACKLE |
| `core/species.js` `MOVES` (from `MOVES_OHIO`) | per new move | crash in the menu |
| `core/data.js` `WILDS` | where it lives | "Nobody knows where this one lives" |
| `world/finds-gather.js` `NEVER` | NEIGHSAYER, HAGWASH, HONKOLITH, SOURPUFF. The river gets no `SITES`, so nobody gathers there | a night horse at a morning party |
| `play/wild-big.js` `BIGS` (round five) | big ones, C3 | a grown form only by raising it |

Come by themselves: photos and icons (`U.photos.pic` draws the body), the guide's grid and count, family links, types and their effects, the dark bud, BOND by ability, bond steps for grown forms, the map.
Tests that count: `next-bond` ("14 grown forms" becomes 22), `next-book` (its list of night kinds), `next-voices`, `next-dome`, `next-fight`, `next-finds` run over every kind and simply take longer.

## C3. The tables, filled in

**Hours** (`wild-sense.js`: `isOut` becomes a table `HOURS={LANTERNWISP:isNightHour,AURICORN:isDuskHour,...}`): NEIGHSAYER `isNightHour` · HAGWASH `h=>h>=16.5||h<6` · RETCHLING `h=>h>=5.5&&h<13`. `NOCTURNAL` + NEIGHSAYER, HAGWASH, SOURPUFF. In the guide RETCHLING says "Mornings. It is never late."
`pickSpecies` takes the third number of a `WILDS` row (C1) and your best buddy's level. `badSpot`: 2 m from a road is enough for TOADHOLE.

**Voices**, checked in node with the real maker: no two alike, peak .90, longest 1.17 s. Three new throats.
```
PECKLET:{p:820,n:[0,0,7],r:[.06,.06,.16],s:[6,6,-7],x:'giggle'},        LUCKNUT:{p:640,n:[0,-5],r:[.05,.12],s:[0,-2],x:'hollow'},
HONKOLITH:{p:140,n:[0,0],r:[.22,.42],s:[0,-1],x:'horn'},                 CODPIECE:{p:170,n:[0,-2],r:[.10,.24],s:[-2,-4],x:'gravel'},
RIVETROUT:{p:190,n:[0,4,0],r:[.08,.10,.22],s:[2,0,-4],x:'bubble'},      NEIGHSAYER:{p:310,n:[9,5,0],r:[.10,.10,.34],s:[2,-2,-8],x:'snarl'},
TOADHOLE:{p:92,n:[0,3],r:[.18,.34],s:[3,-6],x:'gag'},                   DANGIT:{p:330,n:[0,0,0],r:[.05,.05,.11],s:[1,1,-3],x:'wood'},
FLAMINGONE:{p:240,n:[0,1],r:[.09,.20],s:[0,-1],x:'honk'},               HAGWASH:{p:380,n:[0,7,-12],r:[.22,.24,.26],s:[2,1,-5],x:'air'},
NICKELKID:{p:350,n:[0,0,2],r:[.07,.07,.22],s:[3,3,-5],x:'yip'},         SOURPUFF:{p:450,n:[0,-4],r:[.20,.26],s:[3,-3],x:'air'},
OHFER:{p:230,n:[0,-1,-3],r:[.12,.14,.30],s:[0,-1,-2],x:'wood'},         BLIMPLE:{p:540,n:[0,9],r:[.12,.26],s:[0,-14],x:'buzz'},
RETCHLING:{p:260,n:[0,0,-7],r:[.07,.07,.26],s:[-1,-1,-4],x:'gag'},      OOMPAPAW:{p:175,n:[0,7,7],r:[.16,.10,.10],s:[0,0,0],x:'reed'}
THROAT  horn:{w:'sqr',br:.08,bf:900,f:[360,900,360,900],dry:.55,v:[.004,5]},  reed:{w:'sqr',br:.22,bf:1600,f:[620,1500,620,1500],dry:.45,v:[.014,6.5]},
        gag:{w:'rich',br:.55,bf:600,f:[420,900,260,640],dry:.25,g:[.7,18]}
```

**Moves**, all from the parts `battle-moves.js` already has (`lunge`, `shoot`, `lob`, `burst`, `wave`, `track`), one line each:

| move | built as | reach, wind-up |
|---|---|---|
| mirrormatch | `lunge` w 1.4, time .13, hits 3 | 5, .7 |
| nutshot | `shoot` rock, speed 20, r .5 | 10, .75 |
| rightofway | `lunge` w 2.2, through 2.2, max 9, then `knock` 2 | 8, 1 |
| underbite | `lunge` w 2, hop .2, `stun` .5 | 5, .95 |
| upstream | `lunge` time .14, through 2.6, max 10, water burst, `knock` 1.4 | 8, .9 |
| headstart | `shoot` fire, speed 14, r .8, boom 1.6 | 10, .9 |
| mindthegap | `burst` on the foe, r 2.6, spire x10, `stun` .5 | 8, 1 |
| jumpercables | as sparknip, two beams, red and black, `stun` .6 | 5, .8 |
| lookaway | `lunge` time .08, hop 0, through 3: it is suddenly behind you | 8, .75 |
| gaslightning | `burst` on the foe, r 2.4, puff, three beams, `stun` .5 | 8, .95 |
| lastcall | `lob` rock, size 1.6, then a wet patch (`linger` water 2 s) | 10, .85 |
| offtheshelf | `lob` rock, r 1.4, high 4.5 | 9, .8 |
| goodgame | `track`, a circle r 2, eight small hits shown, one counted, `debuff` | 5, .8 |
| indoorrain | `burst` on the foe, r 3, bubble x16, `slowFoe` 2.5 | 9, .9 |
| returnmeal | `shoot` bubble, r .9, boom 1.8, then `cloud` | 9, .85 |
| onemoresong | `burst` round itself, r 4, star x12, `stun` .7 | 4, 1 |

**Book** (`PAGES`): the four notes, then the starred one. No two sets alike, none that its temper or its hours make impossible.
PECKLET perfect behind fed watched, *Watch one fight its own reflection* · LUCKNUT calmed2 unseen asleep kin, *Watch one win a staring contest* · HONKOLITH fed watched behind kin, *Watch one direct traffic* · CODPIECE open unseen asleep calmed2, *Watch one open and shut for no reason* ·
RIVETROUT perfect calmed2 behind fed, *Watch one lose to the river* · NEIGHSAYER perfect open kin unseen, *Watch a body and a head disagree* · TOADHOLE calmed3 fed asleep night, *Watch one burp up a boot* · DANGIT fed unseen watched night, *Watch one eat a bumper* ·
FLAMINGONE calmed2 behind asleep fed, *Look away from one. Look back* · HAGWASH perfect open behind calmed2, *Listen to one sing* · NICKELKID calmed3 unseen watched fed, *Watch one charge the wrong thing* · SOURPUFF fed behind kin calmed3, *Watch one push something off* ·
OHFER calmed2 watched kin night, *Watch one swing and miss* · BLIMPLE unseen fed asleep night, *Watch one leak* · RETCHLING calmed2 fed behind unseen, *Watch one be sick politely* · OOMPAPAW calmed3 kin night asleep, *Sit through the song*.

**Idle clips / first meeting / favourite spot** (clips that exist):
PECKLET tilt hopspin look shakeoff / hopspin / head · PECKERHEAD crownfix shakeoff stretch / crownfix · LUCKNUT hush look hopspin / hopspin / head · NUTSACKER bow look scratch / bow · HONKOLITH raise look dim / raise / back · CODPIECE look tilt shakeoff / shakeoff / chin · DUNKLUMP stretch look scratch / stretch ·
RIVETROUT thump stretch look / thump / back · NEIGHSAYER paw shakeoff look / paw / chin · TOADHOLE puff look tilt / puff / back · ABYSMAL puff look / puff · DANGIT scratch look hopspin / scratch / tail · DAMNIT hum scratch look / hum · FLAMINGONE tilt look / tilt / tail · HAGWASH scratch look stretch / scratch / head ·
NICKELKID scratch tilt shakeoff / shakeoff / head · HICCENTAUR stretch scratch look / stretch · SOURPUFF paw look stretch / paw / chin · OHFER tilt look bow / bow / back · BLIMPLE puff look cuddle / puff / back · ZEPPELOAF stretch look / stretch · RETCHLING bow look puff / bow / head · RETCHARD bow look dim / bow · OOMPAPAW stretch hopspin look / stretch / back.

**Big ones** (`play/wild-big.js`, round five B1, not in this worktree yet **[RE-READ]**). `scale` never over 2.2. All spots dry and level by `height.js` (rise under 3 m across 8 m) except DUNKLUMP's; trees not checked.
| | land, level | place | mood |
|---|---|---|---|
| DUNKLUMP | Rocky River 15 | (-104,-66), 1.3 m deep | asleep in the shallows from 9 to 18; the pool breathes with it |
| PECKERHEAD | Meadow 14 | (83,104), by the pond | 6 to 19, fighting the pond |
| ABYSMAL | Wastes 17 | (282,-10) | always; you find it by nearly falling in |
| HICCENTAUR | Peak 22 | (-100,-310) | always asleep |
| NUTSACKER | Squire 13 | (60,300) | 8 to 18, salutes |
| DAMNIT | Rocky River 15 | (-112,-64) | 18 to 6, sparks |
| RETCHARD | Peak 21 | (-30,-285) | 5:30 to 13, exactly |
| ZEPPELOAF | Peak 21 | over (-120,-320), 4 m up | 9 to 17, raining on itself |
Build DUNKLUMP and PECKERHEAD first; the others may start as plain sleepers.

## C4. Small things the animator needs (one owner, before the odd bodies)

In `creatures-anim.js`, each two lines or less, each off unless a body asks for it: `jaw` bone opens with the mouth channel · `opt.wings`: arms beat while in the air · `opt.noBlink` (LUCKNUT, NUTSACKER, FLAMINGONE) · `opt.lag`: a head that hangs on `base` trails the body by .3 s (NEIGHSAYER) · `bel` bone squeezed by the squash channel (OOMPAPAW) · `flail1`, `flail2` swing like a tail (NUTSACKER) ·
rig `beetle` without wings (OHFER) · rig `floater` without `hem`, `lamp`, `armR2` (BLIMPLE, ZEPPELOAF; today it would crash).
In `creatures.js`: `ART` also takes the five new files; the drip for `opt.drip` is there.

## C5. Saves

- Kinds are saved by ID. Everything per kind (`seen`, `caught`, `notes`, `book`, `fav`) treats a missing one as zero. **An old save needs nothing** and loses nothing; the guide simply has more grey shapes in it, and its "met" total goes up by 24. A player who had finished every page has new ones to do. That is the point.
- **Names must be final before the first build that has them.** Afterwards an ID is in people's saves. If Will still changes one, put it in `RENAMED`, and `save.js` (`load` and `paste`) translates `party`, `box`, `seen`, `caught`, `notes`, `book`, `flags.bondStep` before anything reads them.
- A new save opened in an OLDER file of the game breaks if it holds a new kind (`sp()` finds nothing). `load` should from now on drop unknown kinds into `save.d.lostkinds` instead of crashing; it cannot help files already out there.
- New keys: `regions.RIVER` only.

## C6. What it costs

| | today | with all of this |
|---|---|---|
| the single HTML file | 2.06 MB (724 KB zipped) | **about 2.17 MB** (765 KB) (calc) |
| of which bodies | 85 KB for 32 (about 2.6 KB each, the seven made for 3D 4.2) | + 76 KB: 16 at 2.6, 8 at 4.3 |
| data 8, habits 11, moves 3, voices and tables 6, river 5, big ones 2 | | + 35 KB |
| sculpting, once per visit, in the background | 5.8 s for 32 on the test machine (76 to 493 ms each) | + about 4.5 s |
| memory, all kinds sculpted | | + about 7 MB (calc) |
| triangles and calls in a view | | the same: still 16 wild ones at most |

So size is not the problem. Work is: a good body is most of a day's care. If the file must stay small, nothing here matters next to three.js (690 KB).
Sculpting should start with the land you are in and leave the far ones for later: `creatures.js` `next()` takes them in list order today, which now means the new ones last.

## C7. Jobs. No file is in two of them

Everybody: read `LORE.md`, A2 and your sheets. One browser at a time. Pictures decide.

0. **Ground** (coordinator, first): NEW `species-ohio.js`, `data.js`, `height.js`, `save.js`, `story.js`, all `tests/`, docs. Empty stubs for every new file below, so nobody waits. Ends with the merge and all tests.
1. **Bodies A:** NEW `creatures-ohio-a.js`: PECKLET, HONKOLITH, NEIGHSAYER.
2. **Bodies B:** NEW `creatures-ohio-b.js`: LUCKNUT, CODPIECE, TOADHOLE. **1 and 2 go first and show Will one sheet of six (light, dark, from behind, at 30 m) before 3 to 5 begin.**
3. **Bodies C:** NEW `creatures-ohio-c.js`: 7 to 12.
4. **Bodies D:** NEW `creatures-ohio-d.js`: 13 to 18.
5. **Bodies E:** NEW `creatures-ohio-e.js`: 19 to 24.
   Each body: sheet like `docs/grown.png` (four sides, dark, half lit), 2,500 to 5,000 triangles, walks, sleeps, roars, faints and rides without tearing, told apart from its neighbours at 30 m in black.
6. **Rig:** `creatures.js`, `creatures-anim.js`, `creatures-build.js`, `creatures-mat.js`: C4, `HAB`, sculpt order. First of all, `HAB`, `jaw`, `opt.lag` and `opt.noBlink`, which the first six need; then the wingless `beetle` and the lampless `floater`. The 32 old ones must move exactly as before (compare ten clips frame by frame).
7. **Wild:** `wild.js`, `wild-sense.js`, `wild-quirks.js`, NEW `wild-quirks-ohio.js`, `wild-big.js`, `finds-gather.js`: habits and reactions, hours, `wildReg`, gatherings, big ones. One shared instanced mesh for the bits they drop (cup, boot, puddle, wheel), eight at most. Test: each kind forced through habit and reaction, two pictures each; ten days in every land, who was met.
8. **Fight and voices:** `battle-moves.js`, `battle-tele.js`, `battle-buddy-stroke.js`, `audio-voices.js`, `audio-sfx.js`: 16 moves, 16 calls, HONK, the stream's splash. Test: every move from both sides, damage beside RIVER FIRE's; `bosses.mjs` unchanged with old teams.
9. **Screen:** `ui-notes.js`, `ui-menu.js`, `ui-hud.js`, `ui-talk-meet.js`: pages, places, map label, meeting clips, 56 kinds in the guide's grid at 320 px. PECKERHEAD, NEIGHSAYER and HICCENTAUR have ten letters: check every place a name is drawn.
10. **River:** NEW `terrain-river.js` (rocks, sign, face, fish), `terrain-marks.js` (one line and the falls' name), `terrain-water.js` (foam, comment), `terrain.js`: section B2. Pictures from the west gate, the crossing, the sofa; the three measured views again.
Later, by whoever owns `home/life*.js` in the merged tree: B5.

**Order:** 0 → 1, 2, 6, 10 → Will looks → 3, 4, 7, 8, 9 → 5 → big ones → B5.
**It can stop after any body.** Six bodies, the river and their rows are a finished round by themselves. Drop first: ZEPPELOAF, RETCHARD, ABYSMAL (their small ones just stay small), then OOMPAPAW, then the big ones.
**Overlap with round five** (being built now, in another tree): `wild.js`, `wild-big.js`, `finds-gather.js`, `battle-moves.js`, every `ui*.js` and `audio*.js` are in its jobs too. Start 7, 8 and 9 from the merged tree only. 1 to 6 and 10 touch nothing round five touches.

## C8. For Will to decide

1. The names. All 24 are ours. The rude ones, each with a clean spare: DANGIT / DAMNIT. The spares have not been searched.
   Five first-draft names were changed after a web search: PURRGATORY (a cat game on Steam), HONKULES (a goose hero in another game), NUTCASE (a helmet brand, and ours wears a helmet), BONEHEAD (a skull enemy in a Kirby game), TENCENTAUR (reads as Tencent, the games company).
   Nothing came up for the new ones as a Pokemon, Palworld, Aniimo, Digimon or Temtem creature. The rude names are approved by Will (Dec 31): keep them. It was a quick search, not every game's full list, and not a legal one.
2. Is HONKOLITH the statue you meant? A plain statue of him could also stand at the town bridge, if you like.
3. The first six: is that the right six? If you want the big monster on the first sheet, DUNKLUMP can take NEIGHSAYER's place.
4. DUNKLUMP is the "monster". Or do you want it to be HAGWASH, the storm hag?
5. Drunk goats from beer night, and a cat that is really in a museum: both fine by you?
6. The woolly bear festival is right up this road, but the woolly bear is already one of your summer bugs. Leave it a bug?
7. The sign's joke, and the people at the river (B5): keep, change or strike.

## C9. Where the facts come from

All from web searches by the team, summaries only, not whole pages. The long lists with links are in `/tmp/claude-0/s/931446763364/scratchpad/ohio/` (`creatures.md`, `places.md`, `culture.md`); copy what matters before that folder goes.
The bridge statues holding vehicles: [Western Reserve Historical Society](https://www.wrhs.org/learn-discover/history-at-home/then-now-blog/2021/08/02/the-guardians-of-traffic), [Hope Memorial Bridge](https://en.wikipedia.org/wiki/Hope_Memorial_Bridge). The winged helmets, and which vehicle each one holds: [Cleveland Magazine](https://clevelandmagazine.com/in-the-cle/the-guardians-of-traffic), [The News Wheel](https://thenewswheel.com/?p=133345). They have stood there since 1932.
The Hinckley date, the headless horse, the storm hag and the lighthouse ghost are legends, and the game may treat them as such.
