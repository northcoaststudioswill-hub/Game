> NEWER, and it wins (Will, Dec 31, 20:20): do not spend work on OLD SAVES. They must not crash, nothing more. Skip every old-save test below.

# Sprouts AND buddies are useful at Sunkeep

Will, Dec 31: "I like how buddies worked around the base too. Both should be useful. Especially since so many buddies won't be in ur
party they need uses." This replaces "sprouts only". There are 56 kinds and three places in the party: EVERY buddy at home does
something you can see and something you get. Leaving one at home must feel like a choice, not like a shelf.

Will again, right after: "Sprouts can transport and do carrying, busy work, food, all that, like a Pikmin, and buddies can do more because
they have typing." So this is the split, and it wins over every number and sentence below and in ROUND5.md B2:

## Two different kinds of useful
**SPROUTS carry.** Everything that has to get from one place to another, in little lines across the yard, all day. They do the simple busy
work too, slowly. **BUDDIES make.** They have types, so they do the real work of a building, and the right type is much better at it.

### 1a. What sprouts do
- Whatever a building makes appears beside it as real things on the ground: logs, rocks, berries, ingots. Sprouts of that building pick
  them up and carry them to THE PILE by the Lantern. That is what "3 of 3 sprouts work here" now mostly means.
- WEIGHT, as in the first Sprouts: a berry takes one, a log two, a rock three, a big find five. More of them on one thing go faster. Too
  few strain, wobble and wait for a friend. PEB carries double, ZIP walks fastest, DEW wades, LUCKY sometimes arrives with one more than
  it left with. Two carrying one log each want to go a different way. A small number shows over a thing that still lacks hands.
- FOOD: at noon and in the evening they take berries from the pile to every buddy at home, one each, held up high. A fed buddy works a
  quarter quicker until the next meal. Nobody ever starves or slows down below normal if there is no food.
- BUSY WORK: water cans to the beds, coal to the kiln, crates from the stand, wood to scaffolds (a scaffold needs its wood CARRIED there,
  then a buddy or sprouts put it up), sweeping, holding the ladder, picking up what a buddy knocks about.
- With no sprouts at a building its things simply lie there up to its store limit, and you collect by hand as before. With no buddy the
  sprouts there do the making as well, but slowly.

### 1c. Putting a building up takes time, and you watch it (Will: "it'd be nicer if you watched your sprouts and your buddies go to build
it and there was like a timer")
- You place it: an outline with pegs and string, and a stack of what is needed by the Lantern. Nothing stands yet.
- Sprouts carry the wood and stone to the site piece by piece, by weight. Buddies walk over and put it up: SMASH drives posts, DIG digs the
  footings, CLIMB and GLIDE do the roof, KINDLING the chimney, the rest hold things, hand things up or get in the way.
- It grows in five clear stages (footings, frame, walls, roof, finished) that each look like something. A small round timer with minutes and
  seconds stands over the site; it runs faster the more fitting hands there are and shows it. No box, no button to skip.
- With one buddy and three sprouts: cottage 60 s, crop plot 25 s, kiln, sawmill and quarry 90 s, bench 30 s, barn and pen 2 min, later and
  bigger ones 3 to 5 min; upgrades half of that. Twice the hands about two thirds of the time. The very first cottage never takes longer than 60 s.
  Time goes on while you are away and after a load. It can never stall (the six ways in ROUND5.md B2).
- When it stands: dust, a cheer, everyone steps back to look at it, one of them leans on it and something falls off.

### 1d. Place first, pay later; the crew fetches what is missing
See LORE.md 'You can place what you cannot afford yet'. Order in which material for a site is found: what you carry (only if you USE the site),
THE PILE, ripe things and grown trees at home, natural trees, rocks and bushes within 60 m of the walls (they regrow), then the site waits
with a sprout asleep on its pegs. SMASH and QUARRY buddies fell and break, sprouts carry. Erin leads the garden work, Marcus and Derek the pipes.
The very first cottage in the story still teaches gathering by hand; from the second building on the crew does it if you let it.

### 1b. What buddies do
One buddy place at every working building. The best free buddy with a fitting skill walks there by itself ("If a buddy is good at a job, it
will find that job", ERIN, 2D: her line goes back into the rotation, and so does "Give your buddies a roof and they will get to work at
home."). USE on the building also offers "Choose a buddy".
KINDLING kiln, PLANTING and WATERING plot, QUARRY quarry, PLANTING sawmill, CHARGE anywhere, FORTUNE one extra per collect.
Making, as a factor f on BASE_RATE: nobody .22 · each sprout .2 (three: .6) · a buddy without the skill .7 · a buddy with skill 1, 2, 3:
1.3, 1.8, 2.4 · fed: x1.25 · both a buddy and at least one sprout: x1.2. So the right buddy is the engine, and sprouts keep it moving.
It is seen doing the BIG part of the job in its own way: a stone one stamps the rock, a fire one breathes into the kiln, a water one sprays the
beds. It is proud of it. The sprouts are a bit scared of it and run in to grab the bits when it looks away.
The 24 Ohio kinds get skills by type: EMBER kindling, PEB quarry, DEW watering, ZIP charge, LEAF planting, LUCKY fortune; 1 for small,
2 for single and grown, 3 for two or three stars. Two types give two skills.

GROWERS: every DEW buddy at home counts as a waterer and every LEAF buddy as a planter for all beds, trees, bushes and reeds, whether or not it
holds the place at a plot. DEW: ripens quicker. LEAF: replants by itself and gives more. One of each on the same bed is the best. ERIN leads
them and adds a little to whatever is near her; without her it all still grows.

### 1e. The same numbers out in the valley (built: src/play/gather.js, tests/r8-gather.mjs)
A tree asks what the sawmill asks, a rock and a vein what the quarry asks (`fieldAt` in core/species-work.js, beside `skillAt`). A fire burns through a trunk as well as it runs a kiln; whoever can SMASH gets
trees and rocks apart somehow (1); DIG gets ore out as well as it does anything, and finds one more in a vein; FORTUNE sometimes finds one more in anything.

| skill | an ordinary one | wood · stone · ore | a big one | wood · stone · ore |
|---|---|---|---|---|
| no idea how | 5 runs at it, head first, about 13 s | 2 · 1 · 1 | gives up | |
| good `>` | 4 blows, 5 s | 3 · 2 · 2 | 9 blows | 14 · 10 · 5 |
| very good `>>` | 3 blows, 3.5 s | 4 · 3 · 2 | 7 blows | 18 · 14 · 7 |
| nobody better `>>>` | 2 blows, 2.5 s | 5 · 4 · 3 | 5 blows | 24 · 18 · 9 |

Sprouts alone: a young tree at once (1 wood), a grown one in 5 to 10 s for 1. Until the first cottage stands they are as quick as they always were, and get as much.
A minute of nothing else, by a bot that walks from one to the next: six sprouts 15 wood, 7 stone, 6 ore · good 23, 12, 12 · very good 39, 16, 14 · nobody better 49, 21, 16 · no idea 7, 4, 3.
Beside that Sunkeep: a sawmill with the same very good buddy, fed, and sprouts to carry makes 5.4 a minute (76 a day) at level 1 and 10 at level 3, all day, whatever you are doing.
Sending from afar (play/gather-far.js): the grown tree, rock or vein he looks at, up to 18 m off and in sight, gets a pin with the face of whoever would go and its arrows; USE sends it. While a throw is aimed USE sends
the buddy to what is aimed at, as far as a throw goes, and no sprout leaves. Another press: there next (three at most). CALL brings it back. Whatever is within reach has USE first; in a fight nothing is chosen.
Out of a fight the phone's own move only has USE where nothing is chosen.
The ten big ones are in world/flora-big.js. They come back after three days; hours waited away at a post do not count.

### 2. Everybody else has a home talent, by their BOND ability, so all 56 have one
| ability | what you see | what you get, into THE PILE (or beside the Lantern before level 4) |
|---|---|---|
| SMASH | knocks logs and boulders apart in the yard | wood or stone |
| DIG | a hole, dirt flying, a proud face with something in its mouth | ore, sometimes a petal or two |
| SWIM | comes home wet from the river and shakes itself over the beds | everything planted grows faster, now and then something shiny |
| CLIMB | up the trees by the wall, shakes them, falls out | berries |
| GLIDE | takes off from the wall, back later with its arms full | fiber |
| DASH | goes with an expedition: the party leaves with a big one in front | that party comes home sooner and with more |
| GLOW | sits among the sprouts at night | sprouts in the soil grow faster, and one building near it works through the night |
Counts for every buddy who lives there, drawn or not. The best three of each ability count fully, the rest a third, so thirty buddies
are better than ten without drowning you. Once a game day each brings its thing; you see it happen when you are home. No message: the
pile is higher. The one line after a load ("While you were out: ...") includes it.

### 3. They still have a life
Mornings and late afternoons work, noon to one and evenings off: naps, chasing, sun, the ring at the Lantern, as built. A buddy watching
sprouts work and falling asleep is still allowed. Nobody works at night except GLOW.

### 4. You can tell who is good for what, without reading
Buddy page and guide page: one small line with an icon: "At home: digs up ore. Good at the kiln." The home list sorts by who is doing
what. Nothing to manage, no chores, no hunger, no moods. Moving someone in or out of the party never costs anything.

## Old saves
Whoever was working before the change goes back to that building. The sprouts given by the conversion stay. Every building makes at least what
it made, both against the released game and against the sprouts-only version (which was never released). Learning at home stays as it is now for all.
## Limits
Carried things are instanced; at most 14 walking sprouts drawn at home on a phone, the rest is numbers. A carrying line must never block Will, a
gate or a door. Unseen work is computed, not simulated, and gives the same result as watching.
350k triangles in the full view, at most as many bodies at home as now; work out unseen buddies in numbers only. Home must stay "not
extremely hard, but not brain dead".
