# Wildborough

A cooperative third-person open-world adventure for one or two players, built with Three.js and plain JavaScript.
Art direction: **Enamel Frontier** – glazed ceramic, enamel and brass toy-like forms in ivory, terracotta, mustard,
petrol teal, moss and midnight. Every model, sound and texture is generated in code; there are no asset files.

## Play

Serve the folder with any static server and open `index.html`:

```
npx serve wildborough        # or: python3 -m http.server -d wildborough
```

Modes: `?mode=gallery` (asset gallery for every generator) · `?mode=anim` (animation inspector with a clipping monitor).

### Controls

| | Xbox controller | Keyboard P1 | Keyboard P2 | Touch |
|---|---|---|---|---|
| Move / look | L-stick / R-stick | WASD / mouse (click the view to capture it; Esc frees it), Q R | IJKL / U O | left thumb / right drag |
| Jump (hold in air to glide) | A | Space | N | A |
| Interact / enter / talk | X | E | H | X |
| Use equipment | Y | F | Y | Y |
| Swap equipment | LB / RB | 1 / 2 | 7 / 8 | ⟳ |
| Run | hold B or click L-stick | Shift | R-Shift | push stick fully |
| Device (menu) | Menu ☰ | Tab | P | ☰ |
| Wave / cheer / whistle | D-pad ← → / ↑ | ← → / ↑ | Num 4 6 / 8 | |
| Emote menu (dance, sit, high five) | D-pad ↓ | ↓ | Num 5 | ☺ |
| Drive | RT gas, LT brake | W / S | I / K | Gas / Brake |
| Split mode | View | M | | |

**Solo, any device:** P1 switches between keyboard & mouse and an Xbox controller just by using it – press A on a
controller mid-game and P1 is on the pad; press a key and they're back on the keyboard. Every on-screen prompt
(HUD, device, dialogs, tips) is drawn in the glyphs of the device that player is holding: coloured A/B/X/Y and
LB/RB/LT/RT pills on a controller, keycaps on a keyboard (`src/ui/glyphs.js`, text uses tokens like `[act]`).
Settings has the full controls sheet for your device, camera speed (stick), mouse sensitivity and mouse capture.

**Playtesting:** a *Controls* coach card ticks off move / look / jump / interact / device for each new player.
Opening the device pauses the world (solo, or when both devices are open). **F8** – or Settings › *Leave a playtest
note* on any device – marks the moment with a tag (bug, confused, fun, slow, controls) or typed text, saving the
story stage, place, device and objective with it. Runtime errors are caught and logged too. Settings › *Copy playtest
report* gives one text block (notes, errors, play time per device, screen, fps, controller name) to send back.
Settings also has controller vibration, full screen, and the coach toggle. Menus follow the mouse on desktop.

**Rebindable keyboard:** on the keyboard, Settings › *Keyboard keys* rebinds every action of player 1 (move, jump,
interact, tool, swap, run, device, camera turn, emotes…); a key that's already taken swaps over, and every prompt in
the game follows the new keys. *Run* can be hold, toggle or always-run (also for controllers).

**Photo mode** (emote menu, D-pad ↓): the HUD hides and the camera floats free – move it, orbit, raise/lower,
zoom with LB/RB, nudge the time of day (solo), pose with X, hide yourself with Y, A takes a clean shot of your own
view with a *Save image* link. Settings › *Text & menu size* (90–150%) is there for TV / couch play. Finishing the
Windsong shows a *Thank you for playing* card with your stats and a shortcut to the playtest report.

**Two players:** on the title screen P1 presses A (or Space); P2 presses A on a second controller (or N).
P2 joins mid-game with **Start** on another controller (or N on the keyboard). If a controller disconnects,
pressing A on any controller – or any key – reconnects it.

The camera shares one view while you're together and slides into split-screen as you separate
(portrait screens stack vertically). Either player can enter buildings, drive, open their device or talk to people
without pausing the other. One simulation runs the whole world.

## The vertical slice

* Two playable characters (June Vale – explorer, Otis Rafewe – builder) who share one world, money and property.
* **Brightwater** – the inherited house and expandable workshop: research desk, fabricator, forge, garage bay,
  habitat pen, courier office, glow garden and two house renovations, all visibly built on the property.
* **Glow Garden**: three beds to plant (Glowberries, Glowmoss, Honeyclover → honey, slow Lanternblooms), water once a
  day – rain does it for you – and harvest. Crops visibly sprout, grow and ripen each morning; soil darkens when watered.
  Lanternblooms brew Lanternbloom Tea (Charm: friendship grows twice as fast) and are Juno's and Rafe's favourite gift.
* **Build mode** (D-pad ↓ → 🔨 Build mode, or the device's Build tab): either player places things anywhere outdoors.
  A ghost shows the piece in front of you, green if it fits and red with the reason if not (road, water, steep, in the
  way). LB/RB change piece, D-pad ←→ turn, ↓ catalogue, X place, Y pick up (full refund), B done. Everything is saved.
  * **Toys**: bounce pads (big jump, glide off the top; cars and the ball bounce too), stunt ramps (cars launch off
    them), race rings (run, drive or glide through them in placement order for a timed lap with saved bests), a
    kickabout ball (run into it, X for a big kick, cars knock it about) and goals (GOAL! banner, confetti, co-op score),
    firework racks (◈5 a show of peonies, rings, willows and crackles, residents cheer), campfires (roast a snack,
    restore hearts, sparks) and bird feeders (sparrows settle around them).
  * **Decor**: benches, café tables, lampposts, potted trees, flowerbeds, hedges, planters, fences, flag masts, barrels, crates.
* **Foraging**: wild finds restock every morning all over the valley, each with a soft glint – Wild Mint and Wildflowers in
  the meadows, Puffcaps in the eastern forest (and Glowcaps after dark), Seashells and rare Sea Glass on the beaches,
  Driftwing Feathers on the high cliffs. Gather with X. They cook into Puffcap Toast, Fresh Mint Tea and Glowcap Risotto,
  sell at Fennel's, and many residents love them as gifts.
* **Skills & perks**: Explorer, Steward, Forager, Angler and Builder level up from what you already do (device → Skills).
  Levels 2–4 unlock perks: faster running, a floatier glider, faster climbing; better business income, faster
  friendships, quicker construction; more and double finds, glowcaps any time; quicker bites, rarer fish, thrifty bait;
  cheaper build pieces, free fireworks, a bigger build limit. Level-ups get a banner and a journal entry.
* **Mail**: the Brightwater mailbox (red flag up = unread). Each morning residents who like you may write – lines that
  remember what you've done lately, usually with a gift (buns, tea, bait, brass, money…). Keeping a letter adds a
  little friendship.
* **Pantry**: a shared chest at Brightwater House. Store everything from your pack in one press, take back one or all;
  the stove and building projects use what's inside, so ingredients never need juggling between packs.
* **Compass & pins**: a compass strip along the top of each view shows N/E/S/W, your objective (with distance), home,
  your partner and your own pin. Device → Map → Pin a place (buildings, woken wayposts, discoveries, your vehicle,
  your partner, or right here); the pin is your waypoint until you arrive. Toggle in Settings.
* **Save slots**: three separate valleys. The title screen offers Continue (last slot played) and a Saves page to
  load, start new in, or erase (press twice) any slot; each shows its day, funds, chapter and when it was saved.
* **Calendar & birthdays**: four week-long months (Bloom, Sunhigh, Ember, Mist; 28 days until round 45). The HUD shows the date; Device →
  Calendar lists today, the coming days' events and every resident's birthday (`src/sim/calendar.js`). On their
  birthday a resident greets you, you can wish them well once (+friendship), and gifts count triple.
* **Friendship scenes**: at three hearts each resident offers "Spend some time with…" – a short personal scene per
  player with a keepsake reward, a journal note and a memory (`src/data/scenes.js`). At four and a half hearts a
  second, bigger **best-friend scene** follows ("💞 … wants to show you something").
* **Seasons** (`src/sim/seasons.js`): the four months change the valley. Bloom has fresher greens and more meadow
  flowers, Sunhigh sun-bleached grass, Ember amber and rust leaves and golden grass, Mist snow on the ground, roofs,
  rocks and branches (shared shader uniforms in `render/materials.js`, eased over the last days of each month). Mist
  turns rain into drifting snow; drifting motes become petals, leaves or flakes. A banner announces each new season.
  Each season has its own forage (Blossom Sprigs, Tide Pearls, Chestnuts, Frostberries), fish (Petal Perch,
  Sunfish, Amberjack, Icefin) and garden seeds bought from the seed tin (Strawbells, Sunmelon, Ember Squash, Frost
  Kale). These wilt when their season ends, and in Mist only cold-hardy crops grow. Five seasonal recipes; roast
  chestnuts on any campfire. Café and bakery buy produce too.
* **Festivals** (`src/sim/festivals.js`): on the 3rd of every month (once a week of play since round 45) the plaza holds a fair from 9am to 6pm, with
  bunting, balloons, a judge's booth (Mayor Hollis) and a crowd. Both players enter together as team Brightwater
  against residents: the **Blossom Fair** (show three finds or produce), **Fishing Derby** (every fish landed after
  registering counts), **Harvest Supper** (two dishes from the stove) and **Frostlight Hunt** (twelve frost lanterns
  hidden around town). Results at 6pm: prize money for the top three, a keepsake decor piece for winning, and
  friendship all round. An invitation arrives by mail two days before; the Calendar lists them all.
* **Almanac** gains *Seasonal finds* and *Festivals* chapters. Settings gains a **Music** volume, and the sound
  volume is now remembered between sessions.
* **Selling produce**: Teddy (café) and Bettina (bakery) buy forage and meals at full price; Fennel buys curiosities,
  Rosalind buys fish.
* **Emotes**: wave, cheer, dance, sit on the grass, and high five your partner (+♥ once a day) or any resident who likes
  you (a little friendship).
* **Wildborough town** – 13 buildings (5 enterable interiors), 14 residents with daily schedules, memories,
  friendships, gifts, shops and jobs.
* **Wildlife** (no capturing): Mossbacks, Driftwings, Burrowlings, Glasshorns, Lanterns, Tidewalkers (+ hostile Rustmites).
  Befriend, observe, take companions, ride Tidewalkers, give injured animals a home; residents raise young.
* **Vehicles**: Skylark scooter, Pebble Coupe (buy from Oona), Burrow Hauler van (courier company).
* **Three businesses**: Repair Workshop, Wildlife Sanctuary, Courier Company – open/close, pricing, staff.
* **Contracts**: deliveries (on foot or by vehicle cargo), fetch requests, wildlife photos, surveys, a coast race.
* **Weather**: a daily plan of clear skies, overcast, showers, rain or morning fog (forecast on the device map).
  Rain streaks, greyer skies, rolling fog, rain audio and distant thunder. Residents open umbrellas; Mossbacks, Tidewalkers
  and Burrowlings love the rain (more active, trust grows faster), while Driftwings and Glasshorns shelter; Lanterns drift out
  in fog. Each of those species has a field note you can only record in that weather, and deliveries pay a rain bonus.
* **Fishing**: Rosalind at the pier hands you a rod and glow bait. Face open water, Y to cast, Y again when the float
  dips. Five fish (Silverfin, Coral Snapper, Lantern Ray, Glass Eel and the legendary Moonscale) depend on place, hour and
  weather; sell them to Rosalind at full price, feed them to Tidewalkers, and track them in the journal.
* **Resident requests**: once you're friends, six residents ask for help with a personal storyline – Rosalind's Lantern
  Ray, Agnes's old survey markers, Juno's rain garden, Pim's lost parcel, Kit's sky lantern and Bettina's festival buns.
  Requests are data (`src/data/quests.js`), tracked from the journal with an objective + waypoint, and some leave
  lasting changes in the world (glow beds in the park, a kite over the cliffs, survey markers).
* **Cooking**: the Brightwater stove turns catches and forage into six meals (`src/data/recipes.js`). Meals heal and
  carry timed buffs shown beside your hearts: Wild friend (wildlife trusts twice as fast), Sea legs (+20% speed),
  Night glow (a light of your own after dark), Steady (can't be knocked down) – and the Moonscale Feast adds a heart for good.
* **Wayposts**: eight old travel stones around the valley. Wake one by visiting it, then travel between any you've woken
  (vehicles and cargo stay behind). Woken posts glow on the device map.
* **Valley Almanac** (device tab): eleven chapters – discoveries, the mystery, the singing spires, field notes, fish, neighbours, requests, garden,
  restoration, recipes and wayposts – each paying out at half-way and complete. Overall completion at 25/50/75/100%
  awards keepsakes for the house (Rosette, Valley Globe, Explorer's Cup, Wildborough Crest).
* **Wardrobe + home comfort**: restyle each player at the home cabinet or anywhere from the emote menu (D-pad ↓ → 👕 Wardrobe): outfit, a colour per garment (jacket, trousers, boots, gloves, cuffs & collar, backpack or belt pouches, scarf) with swatches, five colour sets, hair, hair colour, hat — the camera swings round so you see the front;
  the look persists. Decor on the shelves and renovations raise comfort; a comfortable night's sleep makes you Well
  rested, mending a heart every in-game hour.
* **World events**: travelling merchant, roadside breakdowns, Lantern Night festivals, wildlife sightings.
* **The mystery**: three clues (meadow tablet, Burrowling grotto mural, Glasshorn resonance) → tuner calibration →
  the Sealed Gate → the **Hollow Engine** dungeon (pylons, two-plate puzzle, light bridge, sentinels) →
  the Heart Lens powers Brightwater's forge and wakes the valley.
* **Chapter 2 – The Singing Spires**: the island obelisk hums three notes; Professor Ilse links them to three dormant
  spires. The **Echo Spire** (western meadow) plays a five-note phrase you repeat on its chime stones; the **Tide Spire**
  (south beach) wants three song crystals carried back from along the shore; the **Wind Spire** (north cliffs) gives you
  45 seconds to light three braziers – easiest if you split up. When all three sing, the **Aerie** appears: a floating
  island above the valley. Ride its updraft with the Canopy Glider, meet the Elder Driftwing, and learn the **Windsong**
  (updrafts beside every woken waypost, a faster glider that sinks slower).
* **Treasure hunting**: research *Marguerite's Delving Notes* (one Burrowling field note) to fabricate the **Delver's
  Spade** and find her folded chart. Decipher charts at the research desk (2h; help at the desk to speed it up) and the
  journal shows a sepia sketch of the area with an ✕ and a riddle – no map marker. Six charts chain into each other and
  end at the Founders' Cache on the island (a Founders' Orrery for the mantel). Ten loose-soil caches hide around the
  valley; with a spade, the Geo-Scanner hears chests and caches. Tracked as an Almanac chapter.
* Hidden location: the Burrowling Grotto, opened only by a befriended Burrowling after research.
* Objective waypoints: an on-screen pin with distance (edge arrow when off-screen) for each player's current goal.
* Adaptive graphics: resolution and shadow refresh step down automatically to hold the frame rate on phones (Settings → Graphics: auto / high / low).
* **A living valley** (`src/world/groundcover.js`, `src/world/ambient.js`):
  * A dense carpet of grass tufts and wildflowers grows around every player. It takes its tint from the ground beneath,
    sways in the wind (harder in rain) and parts around players, vehicles, residents and creatures. Tall-grass drifts
    grow out in the wilds; town lawns stay short.
  * The ground is painted up close: lush and dry patches, brush-stroke grain, drifts of clover and daisies, enamel
    cobbles on the roads, ripples on the sand. The sea glints.
  * Puffy enamel clouds drift across the sky; they grey over in bad weather and blush at dusk.
  * Bird flocks wheel overhead. Sparrows, pigeons and gulls peck about the plaza, the park, the meadows, the beach
    and the pier, and scatter in a flurry when you run, drive or barge through them. They come back once you leave.
  * Butterflies flutter over the grass by day and dart away from your feet. Seeds drift in the sunlight; fireflies
    blink at night.
  * Chimneys smoke, fish leap offshore with a splash, and the plaza fountain spills water from its top bowl.
* **Residents chat**: two residents who meet with nothing better to do stop, face each other and take turns
  talking, with emoji speech bubbles over whoever is speaking. Stand close and you overhear a line of gossip about
  the weather, the hour, the valley's mystery, the Aerie or the newcomers at Brightwater (`src/sim/chatter.js`).
* **Figurine characters**: everyone is a glazed porcelain-and-enamel figurine – pinched waists, belted jackets with
  brass buttons, tapered limbs with brass elbow and knee rings, mitten hands, laced boots, big glossy eyes and hair
  sculpted as solid glazed volumes (a rolled cap, fringes, buns, ponytails, a cloud of curls). Each resident has an
  identity kit that reads at a distance (Hollis's top hat and sash, Oona's goggles and bandana, Teddy's apron and
  curled moustache, Kit's goggles and toolbelt…) and three idle habits of their own – checking a pocket watch,
  shading their eyes to look about, wiping their hands, stretching, tinkering – that they fall into when standing
  about. Players do too after a few seconds of stillness. The wardrobe adds beards, moustaches, bucket hats and top hats.
* **Decorating Brightwater House**: open build mode indoors (or use "Decorate the house" by the door) to arrange
  the living space. 44 pieces of glazed figurine furniture in a tabbed catalogue ([down]; [left] [right] flip tabs):
  seating (sofa, armchair, chair, pouf, floor cushions), tables & desks (round table, side table, writing desk, plant
  stand), storage (bookcase, dresser, toy box, coat stand), decor (lamps, plants, potted tree, grandfather clock,
  globe, fish tank), music (gramophone, valve radio, upright piano), three rugs, pet things (bed, bowls, cat tree) –
  plus **wall pieces** (three paintings of the valley, a sunburst mirror, wall shelf, wall clock, bunting, hanging
  planter) that snap to whichever wall you face, avoiding windows, the doorway and tall furniture ([left] [right]
  raise and lower them), and **tabletop pieces** (flower vase, table lamp, candles, pile of books, tea set, cactus,
  photo frame, fruit bowl) that stand on tables, desks and dressers. Every piece comes in several glazes ([up]).
  Point at a placed piece to **pick it up and move it** ([tool]; whatever stands on it comes along, [tool] again
  puts it in storage, [back] puts it back), **copy it** ([act] – an eyedropper for type and glaze) or reglaze it
  ([up]). Floor pieces snap to a quarter-metre grid and turn in 45° or fine 15° steps (toggle in the catalogue), keep
  the doorway and work spots clear, and stored pieces place again for free. The catalogue also repaints the walls,
  floor and trim. Some pieces do things: play the piano, wind the gramophone (a soft waltz while you're home), listen
  to the valley wireless, check the clocks, feed the fish, switch lamps and candles on and off, fill the pet bowls,
  toss a toy from the toy box for the pets. A variety of furniture and a room painted your way raise comfort. Interiors
  use a dollhouse cutaway camera (`src/sim/homedecor.js`, `src/gen/furniture.js`).
* **Cats and dogs**: strays turn up around Brightwater House – and, once you've adopted, around the plaza, park,
  beach and pier. Breeds: village dogs, **Shiba Inus** (curled tails, pale *urajiro* cheeks and eyebrow dots),
  **Corgis** (short legs, long body, big ears, fluffy rump), golden retrievers and beagles; village tabbies, **Maine
  Coons** (big, with lynx-tipped ears, a ruff, britches and a plume tail), Siamese, tuxedos and calicos
  (`src/data/pets.js`, `src/gen/pet.js`). Say hello daily and share treats until a stray trusts you, then take it home.
  Up to four pets.
  * **Personality**: every pet has two traits from playful, lazy, curious, loyal, independent, cuddly, brave, timid,
    mischievous, foodie, social and vocal (breeds lean their own way). They decide how close it sticks to you, how much
    it naps, explores, chases wildlife or hides behind your legs, whether it greets residents and travellers, begs,
    barks – or pinches something from your bag and dares you to catch it.
  * **Needs**: food, energy, fun and affection drift through the day and set its mood ("How is …?" in its menu).
    Bored pets ask to play or get the zoomies (especially in snow); dogs shake off after rain; rain keeps cats close.
  * **Bonds**: a bond with each player grows from petting, treats, brushing, play, walks together, filled bowls and
    tricks – Getting to know you → Friends → Buddies → Close friends → Best friends → Inseparable – unlocking tricks
    (sit, high paw, spin, speak, roll over, beg, play dead, loaf, nose boop, dance; success depends on mood, practice
    and temperament) and things to wear (bell, bandana, bow, flower, hat, scarf) plus collar colours.
  * **Play**: fetch with dogs (throw the ball, it bounds after it and brings it back to drop at your feet); a feather
    wand for cats (stalk, wiggle, pounce). Tell a pet to stay, or to come along with the other player.
  * **Relationships**: pets get to know each other – wary hisses at first, then chases, nose boops, grooming and
    sharing the pet bed. They sniff-greet your wild companion. Residents each have a preference (some adore dogs, some
    cats, a few aren't fussed); they stop to make a fuss, the baker and café owner slip treats, and a pet who meets
    the same resident often makes them its favourite and runs to greet them from across the street.
* **Travellers**: by day up to five generated visitors wander the valley – a fresh figurine each time (body, face,
  hair, outfit, glazes, hats, packs and trinkets all rolled by the character generator). They drift between the plaza,
  the park, the shore and the shopfronts, stop to take things in, wave back, nod as you pass, and tell you where
  they're from and why they came if you greet them. They arrive and leave out of sight (`src/sim/travellers.js`).
* **Soundscape** (`src/audio/soundscape.js`): footsteps that match the ground (grass, sand, cobbles, the pier's
  boards, stone, shallow water); the sea swelling on the shore; the plaza fountain; wind gusting through the grass;
  birdsong, pigeons and gulls by day; frogs by the water at night.
* **Boats**: a rowing boat and a sailboat bob at the pier, and a little sailboat tacks around the bay.
* **Town life**: market stalls ring the plaza under pennant and lamp strings that glow at night, and the fountain is
  full of water. The café and bakery have terraces with parasols. The Town Hall has hedges and flowerbeds; the cottages
  have picket front gardens and washing out to dry. Street trees in terracotta pots line the main street and the
  harbour road, and the pier is stacked with barrels and crates.
* Vegetation culling: trees, rocks, shrubs, flowers and grass are distance-culled per kind around every player and
  sorted nearest-first, so only the nearby ones cast shadows (town view: about 30% fewer draw calls, 40% fewer triangles,
  45% fewer shadow triangles).
* Music moods: the procedural score follows where player 1 is – a bright plucky town theme, an airy wild theme with
  birdsong, a warm home theme indoors and near the cabin, a slow night theme with crickets, a low deep theme underground
  and a pulsing danger theme near hostile creatures, sentinels or when a heart is left. Changes wait a couple of seconds so
  the music doesn't flicker at borders (danger kicks in at once).
* **Roads**: one connected network. The harbour and mountain roads now join the main street, and every building's
  front door gets a narrower cobbled lane out to the nearest road (generated from `BUILDINGS` in `world/terrain.js`;
  lanes walk round the side of a house when the road is behind it).
* **Vehicles** (`gen/vehicle.js`): coupe with glazed cabin, pillars, fenders, running boards, dashboard and steering
  wheel; van with a glazed cab and two-tone cargo box; scooter with mudguard and windscreen. Seated drivers sit inside
  the roofline. Each vehicle has a body collider (three circles along its length), so cars no longer pass through
  houses, trees or each other, and a head-on hit costs most of your speed.
* **Town traffic** (`sim/traffic.js`): a coupe runs the main street end to end and the Valley Post van shuttles
  between the plaza, the harbour and the lighthouse. They keep right, slow for bends, stop for anyone in front, back
  out if they get wedged, and turn round at the end of the road. They aren't saved and can't be boarded.
* **Building details are solid**: porch posts, shop counters, front planters and corner towers now have colliders.
* **Pathing**: residents, travellers and pets steer round buildings with corner waypoints (`CollisionWorld.detour`)
  instead of walking into walls.
* **Opening letter**: stray cats and dogs wait until it's read (or day 2), so the first minutes stay on the house. A floating, glowing envelope marks Marguerite's letter on the back cabinet; the objective
  waypoint leads to the front door and then, indoors, to the envelope.
* **Enamel & Brass UI** (`ui/brand.js`, `ui/style.css`): crest-and-ribbon logo, brass-rimmed porcelain panels, navy
  enamel plates for headers and notices, a nameplate tab on dialogue, enamel tabs in the device, heart-shaped health.
  A boot screen shows the crest while the valley is generated. The title screen shows player cards and a short menu (developer tools are under Extras).
* **Borneo** (`sim/borneo.js`): Marguerite's old computer sits in Brightwater House, and any computer you order works
  the same way. Use it to open Borneo, the valley's online shop:
  * **Shop**: every piece of furniture by category. ✨ Borneo exclusives (four-poster bed, corner sofa, window seat,
    tiled fireplace, arcade cabinet, bar cart, monstera, lava lamp, neon sign, computer) can only be ordered here.
  * **Deals**: three pieces a day at 30% off.
  * **Styles**: unlock wallpapers (stripes, polka dots, damask, wainscot, tiles, leaves) and floor patterns (planks,
    checker, herringbone, carpet, terrazzo).
  * Orders arrive in that house's storage the next morning.
  * **Sell**: list spare goods at 1.4× their shop value; buyers pay overnight.
  * **Design gigs**: three client briefs every three days, such as "a reading nook with 2 bookshelves and a lamp". Furnish
    any house you own to match, then deliver for the fee plus a five-star bonus.
  * **Stays**: list a house you own for paying guests every night. The nightly rate and star rating come from how
    varied and well furnished it is. Borneo tells you why a stay scored as it did.
* **Homes for sale** (`sim/houses.js`, `data/houses.js`): bigger houses unlock as the story moves on:
  * Seaview Cottage on the coast road (◈3,500, after Get Moving).
  * Meadowlark Farmhouse in the western meadow (◈7,500, after Research).
  * Hilltop Manor in the mountain foothills (◈15,000, after Calibration).

  Each house has a FOR SALE sign and is open for viewing. Once you buy one, it has its own furniture, storage, paint,
  patterns and a bed you can sleep in. Borneo can pin any listing on your map.
* **Decorating tools**: undo for place, move, paint, store and surface changes; free placement (5 cm snapping); and
  "Pack away everything", which asks you to press it a second time to confirm. Wallpaper and floor patterns cycle in
  the decorate catalogue alongside colours.
* **Tidewater Kitchen** (`sim/diner.js`, `data/diner.js`): a shuttered restaurant on the harbour road that you can
  take over for ◈800 once you've met the town. Ring the bell by the door to open for a three-minute shift:
  * Guests walk in, sit down and wait to order. Take the order at their table.
  * Cook each dish at its station: griddle, soup kettle, bread oven, tea urn or cold case. Stations only cook what
    has been ordered, and a dish left too long goes "a bit crispy" and pays less.
  * Carry plates on your tray (two at a time) and serve them before the guests' patience bar runs out.
  * Happy guests leave coins and a tip on the table. Clear the table to seat the next party. Serving parties in a
    row builds a streak that raises tips.
  * The shift report gives up to three stars. Reputation unlocks ten dishes across five levels, and each day has a
    special that pays 1.5×.
  * Stock the larder with fish, forage or crops from your pack. Each one makes a dish "valley fresh" (+40%), and
    fish put Catch of the Day on the menu.
  * Upgrades: two more tables, a double griddle and oven, quick-boil kettles, a bigger tray, lanterns and bunting
    (guests wait longer), a gramophone (better tips), and Pip the server, who takes orders and clears tables.
  * Both players can work the same shift. The shift pauses if nobody is inside.
* **Cozy things around town** (`sim/cozy.js`): sit on any bench (resting heals), feed the ducks on the new park
  pond, have a picnic on the park blanket, water the town's flowerbeds for a small thank-you from Town Hall, and
  stargaze through the brass telescope at the Ridge Overlook after dark to fill a 12-constellation star chart.
  The device's new **Cozy** tab shows a daily Cozy Card of four small things to do; finishing it pays a reward that
  grows with your streak.
* **Community Park** (`sim/park.js`, `sim/courts.js`): a levelled green east of the harbour road, through a signed
  gate, with paths to everything:
  * **Tennis and pickleball courts.** Talk to Rafe (tennis, first to 5) or Dot (pickleball, first to 7), or use
    the court sign. You play the west side: run to the glowing ring where the ball will land, press Interact to
    swing, and move sideways as you hit to steer the shot. Two bounces, out, or into the net loses the point.
    Winning pays ◈50 / ◈40 for the first win of the day. In co-op the second player can take the far side.
  * **Animal park.** A fenced paddock with two sheep, two goats, a pig, three hens and two rabbits. Pet each once a
    day, or buy feed from the dispenser (◈3) and they follow you for it. Friends (three hearts of affection) give
    a gift each morning: wool, milk, a truffle, eggs or clover. Eggs, milk and truffles also count as valley-fresh
    ingredients for Tidewater Kitchen.
  * **Swings** (jump to leap off), an **ice-cream kiosk** (◈6, restores two hearts), benches and flowerbeds.
  * The Cozy tab lists court wins and animal friendships, and the Cozy Card can ask for a match, petting three
    animals, a go on the swings or an ice cream.
* **House upgrades** (`sim/homedecor.js`): furniture that does things, in any house you own:
  * **Kitchen:** a range cooker (cook anywhere), an icebox (opens the shared pantry) and kitchen counters.
  * **Rooms:** wall sections and doorway arches to divide a house into rooms.
  * **Bath:** a claw-foot bath (a soak restores health and gives "well rested" once a day) and a washstand.
  * **Living:** a television, a wardrobe (change outfits in any house), a bunk bed (sleep), and bookcases you can
    read from.
  * **Sitting:** sofas, armchairs, chairs, poufs and window seats can be sat on; two players share a sofa.
  * **Parties:** a long dining table (or the Friends tab) opens the party planner; see below.
  * **Trophy cabinet:** shows cups for ten achievements (court wins, a three-star shift, the star chart, animal
    friends, Cozy Cards, owning houses, the Moonscale, a three-star party, a best friend).
* **Tidewater critic:** from "Neighbourhood spot" up, a food critic may visit once per shift. They order the
  priciest dish, wait less, pay triple and add reputation if served; reputation drops if they leave.
* **Playground:** the park also has a slide and a roundabout that both players can ride.
* **Mini-golf** (`sim/golf.js`): six holes on a putting green east of the animal park (◈5 a round): a straight, a
  brick, a dog-leg, a sliding shuttle block, a zig-zag and a hairpin. Stand behind the ball (it goes away from you),
  press Interact to start the power bar and again to putt. Par is 17; finishing at par or better pays ◈40 for the
  first time each day, and a hole in one pays ◈15. Each player has their own ball.
* **Balloon ride** (`sim/balloon.js`): a hot-air balloon by the park gate (◈15) flies a circuit of about a minute
  and a half over the plaza, the mountain road, the ruins, the western meadows, the coast and the lighthouse, with
  a line about each sight. A partner standing close comes along. You can ask to land early.
* **Busking** (`sim/busk.js`): a music stand at the park hub. Pick one of three tunes; notes slide along a lane and
  you press Interact as each reaches the line. Each note you hit sounds, so a clean run plays the tune. Tips scale
  with accuracy (full tips for the first good performance each day).
* **Making friends** (`sim/friends.js`): every resident and returning traveller has a friendship level: Stranger,
  Acquaintance, Neighbour, Friend, Good friend, Close friend, Best friend. Raise it by:
  * **Chatting** daily and **giving gifts** from the new gift menu. Favourites delight them, every reaction teaches you
    a little about their tastes, and they take two gifts a day (three times as much on a birthday).
  * **Hanging out** (Neighbour and up, once a day each): ask them out for a walk round the plaza, coffee at the
    café, a park picnic, the animal park, the courts, stargazing or the pier. They follow you there; when you arrive
    you pick topics to talk about, and subjects they care about land best.
  * **Travellers:** eight travellers keep returning to the valley. Greet them, chat and give gifts and they become
    friends you can invite to parties.
  * **Perks:** Close friends do you a favour each day (a four-hour buff); Best friends send you a letter with a
    gift. The device's **Friends** tab lists everyone with what you know about them, birthdays and (for friends)
    where they are right now.
* **Hosting parties** (`sim/parties.js`): plan one for any house you own from the Friends tab or a dining table.
  * Pick a **kind**: tea party, dinner party, game night, dance party, birthday party (for a resident whose birthday
    is this week; they are the guest of honour) or a housewarming (once per house).
  * Build a **guest list** (up to the room's capacity), choose **catering** (and add your cooked meals), and open the
    doors now or for 7 pm. Closer friends are likelier to come; the rest send apologies.
  * Guests turn up as real characters and mingle on their own: they chat, eat, dance, sit on your furniture and
    wander, each with three needs (company, food, fun) shown as bubbles. Better-furnished houses keep guests happy
    for longer.
  * As host you talk to guests (chat, bring a plate, tell a joke, dance, introduce them to someone) and run the room
    from the **party controls** near the door (music, a toast, dessert, sparklers, order more plates). Some residents
    are rivals and will argue if left together; smooth things over.
  * After about three and a half minutes you get one to three stars. Guests leave better friends, bring gifts at two
    stars or more, housewarming guests bring furniture, and the town gossips about it. The clock only runs while a
    player is inside.
* **Companion life** (`gen/pet.js`, `sim/pets.js`, `sim/agility.js`): pets now behave like part of the family.
  * **Idle animations:** breathing, shifting weight, looking around, yawns, scratching an ear, dogs chasing their
    tails and doing play bows, cats kneading, panting after a run, dreaming paws when a dog sleeps, and cats
    curling up with their tails wrapped round. Little bubbles over their heads show 💤 asleep, 🥱 yawning, 🍖 hungry,
    🎾 bored, 💦 wet and 💗 adoring.
  * **Companion gestures:** a bonded pet leans against your leg, nuzzles or head-butts you, gives a cat's slow
    blink, or jumps up to greet you. If you've been apart a while they welcome you back with a bound (dog) or a
    head-bump (cat). Sit down on a bench, the grass or a swing and your pets come and settle beside you; stand up and
    they perk right up.
  * **Cuddle** from a pet's menu: you sit together and they snuggle in, raising their bond.
  * **Bath time:** use a bathtub in any house to bathe a pet. Dogs shake and sparkle; cats put up with it with
    great dignity.
  * **Agility course** at the community park (south of the paddock): bring a companion, stand at the start gate
    and send them round a hoop, tunnel, six weave poles and a jump against the clock. Press Interact to cheer them
    on for bursts of speed. Bond, energy and personality set their pace, and a lazy or timid pet may refuse a jump.
    Fast runs earn prizes and rosettes.
* **Furniture arrangements** (`data/arrangements.js`): five ready-made looks for a house – Cosy Cottage, Reading
  Nook, Garden Room, Entertainer and Pet Paradise, each with its own wall, floor and trim colours. After you read
  Marguerite's letter, Brightwater offers them once; choose one or "Decide later". Any time afterwards: device ›
  Build › Furniture arrangements (works from anywhere, for any house you own) or "Furniture arrangements…" in the
  decorate menu. Your current pieces go into storage, missing pieces are supplied, and Undo puts everything back.
* **Front steps and porches** have walkable surfaces now, so you step up onto them instead of sinking into them,
  and porches have a low step in front.
* **Install on a phone or computer** (`ui/install.js`): the page generates a web-app manifest and home-screen icons,
  so it can be added to a phone's home screen or installed on a computer and opens full-screen like an app.
  Title › Extras › "Install on this phone or computer" (and Settings in the device) use the browser's install
  prompt where offered, or show the steps for iPhone/iPad, Android and desktop. Saves live in that browser; move
  them between devices with Export / Import save code.
* **Today** (`sim/guide.js`): the device now opens on a Today planner showing the weekday (Moonday … Sunday), date,
  weather and tomorrow's forecast, plus:
  * **What's on:** concerts, the pet show, festivals, birthdays (with a gift hint once you're friends) and any party
    you've planned.
  * **Your day:** Cozy Card progress, each pet's needs, Tidewater, your houses and Borneo orders, and a friend to
    ask out.
  * **Places to go:** every activity spot with distance, each pinnable to your compass. The map shows the same places
    as emoji markers.
* **Bandstand** (`sim/bandstand.js`), north of the park's tennis court:
  * **Bandstand evenings** every Fireday and Sunday, 6–9 pm (not in heavy rain). The Harbour Players play live
    tunes and residents come to listen and dance. Dance near someone (emote › Dance) to make a friend, request a
    song for the crowd (◈5), or join the band on stage for a rhythm tune with double tips and a cheering crowd.
  * **The Valley Pet Show** every Starday, 10 am–4 pm. Enter a companion: they walk the stage and show off their
    best trick, and Judge Primrose scores tricks, grooming and style (brushed and bathed that day, accessories),
    bond and agility time against three resident pets. Ribbons, prizes (◈150 / 60 / 25) and bond.
* **Collections** (`data/collections.js`, `sim/collect.js`):
  * **Seasonal furniture sets** on Borneo, each sold only in its season, four pieces apiece:
    * Blossom Morning (Bloom): blossom tree, petal lamp, wicker chair, songbird cage.
    * Seaside Summer (Sunhigh): deck chair, potted palm, shell lamp, surfboard.
    * Ember Hearth (Ember): rocking chair, pumpkin pile, fallen-leaf rug, string of lanterns.
    * Mist & Snow (Mist): twinkle tree, pot-belly stove, knitted rug, snow globe.

    Put a whole set in one house for a "Set complete" moment and a big boost to the house's rating (Borneo Stays
    and party guests love it). The new chairs can be sat in; the stove warms you and the snow globe and songbird
    respond.
  * **Meteor showers:** some clear nights from 9 pm to 2 am (the Today tab warns you). Stand still outside and the
    camera tilts up to the sky; press Interact as a star falls to make a wish and catch a star fragment (up to
    eight a night).
  * **Starfall set:** a fallen-star lamp, a crescent moon chair and a constellation rug, bought on Borneo with star
    fragments plus coins.
  * **Capsule machine** by the park kiosk (◈20 a turn): 16 enamel figurines (residents, creatures, the
    lighthouse, the balloon…) in common, rare and golden rarities. New ones go to Brightwater's storage to display
    on tables and shelves; duplicates are bought back for ◈8.
  * **Catalogue tab:** overall completion, each set's progress and where to get it, the figurine album, wishes
    made, and every aisle of furniture you've owned.
* **Materials and DIY crafting** (`sim/crafting.js`): branches, river stones, potter's clay and reeds lie in
  glinting piles across the valley (woods, rocks, banks and beaches), and they restock each morning. Craft at the
  workshop workbench or at a crafting table you buy for your home (Borneo, ◈180). There are 13 recipes, and more
  unlock after 3 and 6 crafts: a tree-stump stool, log bench, reed basket, herb planter, pebble mosaic,
  hand-thrown vase, stone lantern, crate shelves, driftwood mobile and reed screen, plus glow bait and animal feed.
  Crafted furniture goes to that house's storage. The stool and bench can be sat on.
* **Town projects** (`sim/projects.js`): a noticeboard beside the Town Hall with community builds. Each needs
  materials, forage and coins; residents chip in a little each morning. Once a build is funded, the town raises it
  together the next day (see Raising day below) and it adds a perk:
  * Plaza Flower Gardens: +10% friendship.
  * Harbour Lamps: pier lamps, and +10% diner tips.
  * Overlook Gazebo: meteor showers come more often.
  * Fountain Lights: travellers visit more often.

  The Today tab tracks progress.
* **Archive Galleries** (`sim/galleries.js`): Professor Ilse's Marrow Archive takes donations, one of each, at
  the lectern by the door (open 8 am – 9 pm). There are 33 exhibits across three galleries:
  * the Tide Aquarium: every fish, swimming in a long tank;
  * the Finds Case: forage and seasonal finds under glass;
  * the Harvest Tables: garden and animal-park produce.

  Each donation shows up at once with a brass placard, pays a small stipend and warms Ilse to you. Each gallery
  lists what's missing and where to look. A finished gallery earns a keepsake for your home: a desk aquarium, a
  specimen dome or a prize harvest basket.
* **Market Day** (`sim/market.js`): every Thornday from 8 am to 2 pm, run your own stall on the plaza by the
  fountain.
  * Stock up to six kinds of goods, five of each, from your pack.
  * Pick a price mood: Bargain, Fair or Premium.
  * One kind of goods is in demand each week and sells for 40% more. The Today tab tells you which.
  * Residents queue at the counter for what they like or what's in demand. Serve them before they lose patience;
    some haggle (accept, or hold firm and risk a walk-away).
  * At 2 pm the market packs up: unsold goods go back to whoever stocked them, and you get a summary.
* **Pastimes** (`sim/pastimes.js`), all optional:
  * **Kite flying:** buy a kite at the beach stand (◈45), then fly it anywhere open (beach, meadows, hills; not in
    town). Tug (Interact) while the line is taut to climb; over-pull and it slips. Catch the "Loop!" prompts for
    tricks. Windy days and hilltops fly higher, and your best height is kept.
  * **Sandcastles:** three plots on the town beach. Choose a base (round mound, square keep or curtain wall), 1, 2
    or 4 towers, and extras: a moat, a flag, shell windows (seashells), sea-glass gems, a driftwood bridge. Then
    watch it rise piece by piece. It's scored and ranked from Sand Hut to Grand Citadel, and the tide takes it
    overnight.
  * **Plein-air painting:** easels at Lighthouse Point, the Ridge Overlook, the pier end and the western meadow.
    The game captures the view you're looking at, and your figurine repaints it stroke by stroke on the easel.
    Each painting (signed and dated) goes to storage to hang on any wall; up to twelve are kept.
* **Ways to earn, gently:**
  * **Help Wanted** (`sim/jobs.js`): a board on the east side of the plaza with three odd jobs from residents
    each day, no timers:
    * a paper round to five front doors (◈60);
    * sweeping leaf piles off the plaza (◈40);
    * watering the shop planters (◈35);
    * washing a shopfront's windows (◈45). Only panes you can reach count; if café tables crowd one shop, the
      job moves to the next.

    Gold markers and the compass show where to go. Each job pays on the spot and earns friendship with whoever
    asked.
  * **Beehives** (`sim/cottage.js`): up to three hives (◈150 each) beside the Glow Garden. Each fills with honey
    every morning: more in Bloom and Sunhigh, more again with Honeyclover or Lanternblooms in the garden and once
    the plaza flower gardens are built. A hive holds up to six jars, plus the odd honeycomb (◈40). Bees rest in
    Mist and on rainy days.
  * **Pottery** (`sim/cottage.js`): a wheel and kiln in the workshop. Each pot takes two potter's clay and three
    timing stages (centre, open, pull), and you pick a shape and glaze. Pots fire overnight as a Wobbly pot (◈22),
    a Glazed pot (◈50) or a Masterwork vase (◈110). Fennel buys pottery at full price, and it counts as Crafts on
    Market Day.
* **Task animation and controls:** every job, pastime and craft has its own pose and a tool in hand, and you
  face the work when you press Interact:
  * Odd jobs: a broom swept side to side, a watering can tipped over the planter, a cloth polished in circles on
    the pane, and a rolled-up Gazette tossed onto the step (it stays there for a while).
  * Kites: both hands on the spool, leaning into the wind. The line runs from the spool, and each tug is a sharp
    pull back.
  * Painting: brush in one hand, palette in the other, dabbing at the canvas.
  * Sandcastles: you kneel in the sand and pat it into shape.
  * Pottery: you sit on the wheel stool with your hands cupped round the clay, and it wobbles on a miss.
  * Crafting: a little hammer at the workbench. Gathering uses a hatchet for fallen wood, a hammer for stone, the
    spade for clay, and bare hands for reeds.
  * Beehives: you hold the honey jar up to the light.

  Moving puts the tool away. Getting up from the wheel or the sand stops that activity cleanly: the clay goes
  back in your bag, and the castle stays half-built. The kite prompt only appears after you've stood still for a
  moment somewhere open, and **🪁 Fly your kite** is also in the emote menu, which explains why when you can't.
* **Company while you play:**
  * Your companion pet settles beside you for anything slow you're doing: sitting at the pottery wheel, building
    a sandcastle, painting, flying a kite or fishing. Twenty seconds of keeping you company earns a little bond,
    once a day.
  * Residents out and about (`sim/onlookers.js`) wander over to watch your kite, your painting or your
    sandcastle. They stand off to one side, react with little bubbles, and applaud when you finish, earning a
    touch of friendship once a day each.
  * Odd-job regulars: whoever asked waves when the job's done. Help the same neighbour 3, 7 or 12 times and a
    thank-you letter arrives the next morning. It brings ◈60, then a hand-made keepsake for the house (a stone
    lantern, log bench, crate shelves and so on), then ◈200.
* **Town life** (`sim/townlife.js`):
  * In their free time, residents pick something nearby to do: sit on a public bench (two to a bench), watch
    the fountain, look in a shop window or read a notice board. Each spot holds one person, and a seat you're
    using is left alone.
  * When it rains, anyone outdoors heads for the nearest shop awning, folds their umbrella and waits it out.
  * Residents give up on a spot they can't reach (a café terrace in the way, say), and the town stops sending
    people there.
  * Any other system that needs a resident (events, the market, onlookers, their schedule) takes priority.
* **Residents and pets:** passing pets go and say hello to residents standing about. Dogs bound up, and cats
  decide for themselves: cuddly or social ones wind round ankles, timid ones mostly don't. The resident reaches
  down for a fuss, the pet's needs perk up, and the owner gets a little friendship with that resident.
* **Birds and dogs:** ground birds now scatter from residents walking through them and from pets as well as
  players. Playful or mischievous dogs sometimes charge the plaza pigeons, the sparrows or the gulls on the beach.
* **Residents react to you** (`sim/reactions.js`), with lines in speech balloons over their heads:
  * Run into someone and they stagger and say something in character. Do it again and they get flustered. Wave
    within a few seconds to say sorry and they forgive you.
  * Residents are solid now: you brush past them at a walk and bump into them at a run.
  * Sprint past and they turn to watch.
  * Trail along behind someone and they look back, then stop and ask what you're up to. Friends are pleased you're
    walking with them instead.
  * Stand in someone's face and they step back with a laugh, unless you're close friends.
  * Friends call out your name as you pass; strangers nod. The greeting changes with the time of day, the rain or a
    box in your arms.
  * Dance and people nearby join in, livelier personalities first. When you stop they cheer, and you gain a little
    friendship.
  * Glide overhead or climb the rooftops and they point and call out.
  * Drive at someone and they jump clear.
  * Get knocked out and the nearest neighbour runs over and helps you up where you fell, so you don't wake at a
    checkpoint.
* **Pets react to you** (`sim/animals.js`):
  * They dance when you dance: dogs spin and bounce, cats watch.
  * Dogs bounce when you cheer; cats blink slowly.
  * They rush to your side if you're knocked out.
  * Run into a cat and it hisses and leaps clear. Run into a dog and it races you.
  * Cats stalk the pigeons and pounce. They always miss.
  * Dogs bark at cars going too fast.
* **Wild creatures:**
  * A stranger walking up makes them stop and watch. Walk slowly and they settle again.
  * When one bolts, the rest of its group follows.
  * They run from dogs at a run.
  * Stand still nearby and the bolder ones wander over to see you.
* **Sit still** (on a bench, on the grass, or standing quietly):
  * Ground birds stop minding you and hop closer.
  * A butterfly may come and rest on your head until you move.
* **The Wildborough Gazette** (`sim/gazette.js`) arrives in the mailbox every morning:
  * The day's forecast and tomorrow's.
  * What's on: market, pet show, bandstand, meteor showers, birthdays, festivals and Lantern Night.
  * A gossip column quoting what residents actually remember about the last two days, such as who helped you up,
    who you nearly ran over, or who danced in the street.
  * A small ad with a hint about something to try.
  * Only the latest issue is kept, so friends' letters are never pushed out of the box.
* **Rainbows** (`world/rainbow.js`): when daytime rain clears, a rainbow often appears opposite the sun, placed
  42° around the antisolar point as real ones are. Residents point it out and remember it.
* **How it all connects** – the town's connective tissue:
  * **Town standing** (`sim/standing.js`): everything you do for Wildborough raises your reputation, and reputation climbs a ladder – Newcomer → Neighbour → Familiar Face → Local → Town Favourite → Pillar of Wildborough. Each step unlocks something real: more resident requests a day, faster friendships, shop and furniture discounts, a fourth contract slot, busier businesses, friends dropping in twice a day, presents in the post, and at the top a gold statue of you by the fountain. Mayor Hollis writes to you at every step. After the story, the objective points up the ladder.
  * **Resident requests** (`sim/asks.js`): each morning residents ask for something from another corner of the game – fish, forage, a home-cooked meal, produce, materials, a crafted thing, or to meet your pet – chosen by their interests and the season. A 🧺 floats over anyone asking (green when you're carrying what they need); the Today tab lists them with a pin. Requests last three days and pay coins, friendship, standing and skill XP.
    * **Errands between residents**: take a jar of jam, a borrowed book or a letter from one resident to another (a 📦 floats over whoever it's for). Rivals send apologies, and both of them remember who carried it.
    * **Meet-ups**: "meet me at the pier at 2". At the time they walk there and wait; turn up and you get a little scene about the place and the people they care about. Miss it and they remember waiting.
    * **Lost pets**: a resident's dog or cat has wandered off somewhere 45–100 m away. Listen for barking or mewing, pick them up and they follow you home (they hop in the car too). Bring them close to their owner to finish.
    * **Photo requests**: a resident wants a picture of a creature. Photo mode now notices which creatures and residents are in the frame.
  * **Travellers who need a hand**: some visitors passing through want to be shown the way somewhere (they follow you and tip you when you arrive) or want to buy something they can't find. Returning visitors now mix with new faces as intended.
  * **Standing builds over days**: past 12 reputation in a day, gains count for half, and past 24 for a quarter. The ladder is now 15 / 50 / 120 / 220 / 350, and reputation is no longer capped at 100 (the old cap stopped the climb at Local).
  * **Residents' relationships change** (`sim/bonds.js`): every pair of residents has a live score, seeded from their written relations. Chatting in the street, sharing a party, a parcel or an apology carried by you all move it. Feuds can end and strangers become friends, which makes the town news. Rivals avoid chatting (and grumble when they do); the friends list shows who's close to whom.
  * **Memories that last**: big moments (a lost pet found, a meet-up, a drop-in, an apology) are kept for weeks and brought up again ("Do you remember last month? You found Bun for me."). The Gazette has a scrapbook line from a week or a month ago.
  * **Reminders** (`sim/reminders.js`): about half an hour before a meet-up, Market Day, a concert, the Pet Show, a festival, a birthday or a meteor shower, you get a nudge. The Today tab lists what's coming up, with pins.
  * **Residents' pets** (`sim/npcpets.js`): Bettina's corgi Bun, the Mayor's cat Sir Whiskers, Kit's beagle Sprocket and four more trot beside their owners, wait on the doorstep, sniff noses with your pets and say hello. Lost-pet requests are now about these pets: they're missing from their owner's side until you bring them home.
  * **Travellers who stay** (`sim/settlers.js`): travellers you help come back as visitors and can ask for help again. Once you're a Local, a visitor you've helped twice may ask if there's room for one more. Say yes and they move into the Driftwood Inn as a full resident, with a schedule, requests, friendships and gossip.
  * **Grand projects and sponsorship**: at Town Favourite the projects board opens the Seafront Promenade (benches, lamps and bunting along the beach) and the Plaza Clock Tower (it chimes the hours, and adds a request a day). You can also sponsor each season's festival for ◈800.
  * **Requests that fit the moment**: umbrella errands when it rains, items for a festival a few days off, materials for a town project (they go straight onto the board).
  * **Two-player requests**: with two of you in town, residents sometimes need both of you at once (a sofa, a piano), or have two parcels for opposite ends of town, one each.
  * **Standing you can see**: Neighbour puts planters by Brightwater's door; Familiar Face strings bunting across the front; Local opens two more market stalls on the plaza and brings visitors through more often; Town Favourite adds lamps and a bench at the gate; Pillar raises the statue. Travellers come by more often as your standing grows.
  * **The chronicle** (`sim/chronicle.js`): listens to every system's events – parties, friendships, pets, wildlife, sanctuary, discoveries, buildings, research, the diner, drop-ins, cooking, town projects, story chapters and the cozy activities – and turns them into standing, skill XP, residents' memories (so they gossip about it) and a running record. The Today tab shows it as "Around town" and the Gazette prints yesterday's as "Around Brightwater", plus a "Neighbour notes" column once you're a Familiar Face.
  * **Cosy skills**: three new skills so the cosy half of the game levels you up too – 🫖 Host (parties, visits, hangouts, gifts, cooking, diner, concerts, requests), 🧵 Maker (crafting, pottery, painting, sandcastles, honey, furnishing) and 🐾 Keeper (pets, agility, the pet show, wildlife, the sanctuary), each with three perks.
  * **Long-run balance (60-day test)**: a scripted, engaged player was run through 60 in-game days. Income settles at about ◈350 a day against roughly ◈65k of things to buy, the save stays near 70 KB, and the frame time and memory hold steady. Fixes from it: reputation was being clamped at 100 by the economy (now uncapped), so the top standing step arrives around day 26 instead of never; skills past 30 XP in one skill in a day count for a third, requests teach their own skill (+4) rather than inflating Host, and the skill curve is now 15 / 45 / 100 / 200 / 350 (levels already earned on an old save are kept); the chronicle trims small entries after a few days so the big moments stay; residents' relationships drift overnight (housemates and workmates warm up, random pairs bond, and now and then two acquaintances fall out).
  * **Small fixes**: residents' pets that are on stage at the Pet Show no longer also trot about town; every resident is called by one consistent first name everywhere (Teddy, Dash, Hollis – `core/names.js`); new sounds for the clock tower (it strikes the hour), reminders, a new resident moving in and two residents making up; settled travellers are checked to survive save → reload and to vanish when starting a new game.
  * **Today is the front door**: standing, open requests and recent town news sit at the top of the Today tab.
* **On the road** (`sim/roadlife.js`): a horn on the equipment button – residents in the road step aside, friends wave back, dogs bark, birds and wild creatures scatter, the traffic toots back, and leaning on it gets you told off. Wave out of the window to friends; tune the radio (whistle button) between Valley FM, Harbour Jazz and Night Owl Radio, each its own generative music with a forecast when you tune in. After dark every moving vehicle throws headlight beams and a warm pool on the road, and tail lights flare when braking. Passers-by stop to admire your parked car.
* **Herds:** wild creatures drift together as herds, grazing herds have young that trot at their mother's side, herd-mates stop to nuzzle, and at night each herd gathers at one spot to sleep in a huddle (the Field Lens notes it).
* **Drop-in visits** (`sim/dropins.js`): while you potter about at one of your homes in the day, a friend may ring the bell (once a day at most). They look round, tell you what they think of your furniture and the room, then sit down – have a natter, put the kettle on or show off your best piece. They leave better friends, remember the visit, and sometimes leave a small gift.
* **Smarter walking:** residents steer round small things (stalls, tables, benches, trees) as well as buildings, stop re-picking the corner they're standing on, and walk straight up to a destination that sits right against a wall or table. At load, every bench, window and shelter spot is test-walked from five directions; spots a resident couldn't actually reach are never offered.
* **Split-screen HUD:** in shared view each player's toasts sit either side of centre instead of over the other player's controls card; narrow panes drop the compass so the name card and clock don't collide.
* **Performance:**
  * Props, furniture and vehicle bodies merge their static pieces into one mesh per material. Animated, named or
    tagged parts stay separate.
  * Tiny character parts don't cast shadows.
  * In split screen, when both players are close together, one shadow pass serves both views.
  * About a third fewer draw calls in town.
* Save/load (autosave + export/import save codes through an in-page dialog), desktop, controllers and touch.

### Ready for playtesting
* **The Welcome Walk** (`sim/tutorial.js`): the first ten minutes, taught by doing. After the controls coach, the same corner card walks each player through one thing at a time – read the letter, open Today, place furniture while you're inside, befriend the stray, ride the scooter into town, pick up a wild find, say hello, take a request – ticking steps off in any order. Finishing it brings a ◈150 welcome from the town. Two players also get a short co-op lesson (find each other, high five) and a hello explaining what's shared.
* **Tabs that wait their turn:** Almanac, Catalogue, Cozy, Skills, Calendar, Contracts, Build, Business, Research, Fabricate, Garage and Sanctuary stay out of the device until they're useful, then announce themselves ("New in your device…") with a dot on the tab. Older saves see everything.
* **How to Play** (device tab): ten short sections in the player's own button glyphs, plus skip/replay for the Welcome Walk.
* **Residents say more** (`data/lines.js`): every resident has lines for mornings, evenings, rain, snow, the seasons and close friendship, mixed in with their usual ones.
* **Town stories** (`sim/townstories.js`): every few days a small plot unfolds between two residents over three days – the Great Bun-Off (Teddy and Bettina), the Great Bunting Disagreement (Hollis and Fennel), Kit's self-sweeping broom, a seal pup for Sable and Rosalind to name, Marguerite's old garden plan, the coast-road wager. The chronicle and gossip follow it, both residents talk about it, and one asks for your opinion; your answer decides the ending and how those two get on. It shows in Today.
* **Chapter 3 – The Tidebell** (`sim/chapter3.js`): after the Windsong, Rosalind hears a bell under the sea. Fish up its crown off the pier, dig its lip from the south beach at low tide (dawn or dusk), swap Kit a glowstone sample for the clapper, and Oona recasts it overnight. Ring it at the end of the pier to finish the chapter; afterwards a daily ring makes fish bite sooner. The playtest finale now comes after the Tidebell.
* **Accessibility** (Settings): captions for residents' chatter and important sounds, longer message time, colour-safe markers (shapes as well as colours), high contrast panels, and reduced motion (no sliding or flashing, and a calmer auto-camera) – alongside text size, rebindable keys, run mode, camera speed and invert.
* **UI pass before the playtest:** the device menu keeps its scroll position (it used to jump back to the top on phones whenever the clock ticked); pop-ups are narrower, capped at three (two on phones), and a repeated message replaces itself; the controls / Welcome Walk card fades while you're on the move and hides while driving; device tabs sit in one scrolling row (mouse wheel works). Phones get a compact HUD, a full-screen device with the button hint hidden, and touch buttons that no longer overlap. Driving on touch works: Gas and Brake replace Jump and Run while you're at the wheel, and the move stick drives too (push up to go, pull back to brake or reverse).
* **Playtest kit:** a tester guide in `PLAYTEST.md`; the playtest report now carries the build stamp, players and devices, accessibility settings, how long each Welcome Walk step took, and town-story progress.
* **Split-screen bot playtest of the first 20 minutes:** two scripted players drove real stick and button input through a fresh co-op game, following the Welcome Walk and the story like new players (`tools/coop-bots.mjs`). After the fixes they finish the whole Welcome Walk, co-op lesson included, in about four minutes and reach Chapter 3 inside five. What they found, now fixed:
  * **Residents were flung across the map at start-up.** The first frame's clock could run backwards, and the negative step blew every resident's walking speed up to hundreds of metres a second – so the Mayor wasn't at the Town Hall and Ilse wasn't at the Archive when Chapter 1 sent you to meet them. Time now never steps backwards, and residents start each placement standing still.
  * **"Meet the Mayor / Ilse" follows them.** The marker and text go where they actually are (lunch at the café, inside a building) instead of an empty Town Hall.
  * **You start in front of the porch**, facing the door, instead of behind the house where walking at the marker meant walking into a wall.
  * **Banners queue.** A chapter, a standing step and the co-op hello used to wipe each other out in the same second; now each gets its turn (chapters first).
  * **Welcome Walk order:** the home steps come first (furnish while you're inside, the stray by the house, then ride the scooter into town) so nobody has to trek back across the valley mid-tutorial. "Take on a request" now ticks when you pick the 🧺 option, and the card says 🧺 (it said 💬, which isn't what residents show).
  * **The controls coach hands over** to the Welcome Walk after four of five controls and 45 seconds – players who never touched the camera never saw the walk at all. The co-op hello waits until after the letter, and "Find each other" no longer ticks off before it's been shown.
  * **High five when you both reach for it:** the card tells both players to press [down] – and the menu used to hide the option whenever your partner had a menu open, so pressing together meant neither could. Now it's offered, and closes your partner's menu as you slap hands.
  * **The stray says hello to each of you:** one hello a day *each* (the second counts for half), instead of the second player being told it's had enough fuss.
  * **No unreachable sparkles:** wild finds and materials no longer spawn inside houses, fences or rocks.
  * **A crash at the Meadow Tablet** (an interaction vanishing in the frame you looked at it) – guarded.
  * **Decorating starts on a modest chair**, not the ◈320 sofa – two players each placing the default piece used to spend most of the starting money in the Welcome Walk.
  * **Chapter 3's first hint** names your real menu button instead of ☰.
  * **Camera:** backed against a tree or wall, it rises over your head instead of ending up inside it.

## Code map

```
src/core      state + save, event bus, math utils
src/render    material library (enamel/ceramic/brass/glass/…), lighting + sky + day/night
src/gen       procedural generators: character, creature, building, vehicle, nature, props, geo kit, registry
src/anim      procedural animator (foot IK, personalities, action layers, joint limits)
src/world     data layout of the region, terrain, collision, world assembly, ground cover, ambient life, interiors, dungeon
src/sim       vehicles, npcs, wildlife, economy/research, contracts, story, requests, world events, weather, equipment,
              kitchen (meals + buffs), wayposts, almanac, wardrobe, garden, emotes, chapter2 (spires + Aerie),
              builder (build mode + placed pieces), forage, skills (levels + perks), mail, pantry, nav (pins + compass), toys (bounce pads, ball + goals, race rings, fireworks, campfires),
              homedecor (per-house decorating), houses (homes for sale + Borneo Stays), borneo (computer shop app), traffic,
              diner (Tidewater Kitchen shifts), cozy (benches, ducks, picnic, telescope, daily Cozy Card),
              park (community park, animal park, swings), courts (tennis + pickleball), golf (mini-golf), friends (levels, gifts, outings, travellers), agility (pet agility course), bandstand (concerts + pet show), guide (Today planner), collect (capsule machine, meteor showers, catalogue), crafting (materials + DIY), projects (town projects board), galleries (museum donations), market (Market Day stall), pastimes (kites, sandcastles, painting), onlookers (residents who watch), townlife (residents' free time, rain shelter, pets and people), reactions (residents react to you), animals (pets react to you, cats stalk birds), gazette (daily newspaper), jobs (Help Wanted odd jobs), cottage (beehives + pottery), parties (hosting), balloon (balloon ride), busk (rhythm busking)
src/game      orchestrator, player controller, camera rig + split-screen, interactions
src/ui        HUD, device, dialogue/shops, title, icons, CSS
src/data      characters, NPCs, species, items, progression – content as data
tools/        headless screenshot + automated playtest scripts, asset gallery + animation inspector
```

See `docs/GENERATORS.md` for generator configs and how to add content.

## Drop-in start (Dec 2026)

The game no longer holds your hand. A new game opens on a single *Welcome to Wildborough* banner and leaves the rest to you.

* **No tutorial, no coach.** The Welcome Walk and the controls coach are off by default (Device › How to Play and Settings can
  turn them on). Every device tab is open from the start; nothing is drip-fed and there are no "new in your device" toasts.
* **No objective unless you choose one.** The top-of-screen objective and the compass marker only appear for a request you track,
  a place you pin, or the mystery if you pick *Follow the mystery* in the Journal. The Journal's **Leads** list holds every open
  story lead; choose one to pin it.
* **The mystery opens however you find it.** Reading Marguerite's letter, talking to Professor Ilse, finding the glowstone or
  stumbling on any clue all start *The hum beneath the hills*. The old onboarding chapters (meet the mayor, ride the scooter) are
  gone; saves part-way through them move straight on. Chapter banners show names, not numbers.
* **Requests fit the world.** Anyone with a request will tell you if you ask, whatever your friendship. New requests go in the
  Journal untracked. Steps you've already covered (a fish in your pack, a behaviour already in your field notes, a find you
  carry) are skipped when you take the request on, so things can be done in any order. Finishing one raises town standing.
* **Progression is standing and money, not chapters.** Homes, Tidewater Kitchen, town stories and the stray are no longer locked
  behind story chapters; price and town standing are the gates. Standing now also grows from finished requests and from every
  landmark you find.

## A town that lives (Dec 2026)

Residents now have days of their own, and what you do shows in how they act (`src/sim/lives.js`).

* **Moods.** Every resident has a mood that settles back toward their own temperament each morning and moves with their day:
  a request or daily ask you helped with, a gift they love (or don't), their birthday, a festival, a new town project, getting
  caught in the rain (Juno, Sable and Rosalind are glad of it), being bumped into or nearly run over. You can see it: happy
  residents walk with a bounce and swing their arms, smile while they stand about, hum, and now and then do a little dance;
  low residents slump, trudge and shrug. Their mood shows beside their name when you talk, and they'll tell you why once a day.
* **Errands.** Most days each resident pops out between their usual haunts: a loaf from the bakery, the paper or honey from
  Fennel & Co., a parcel from the depot, or a visit to a friend wherever that friend is. They step inside, come back out
  carrying what they went for, or stop for a natter with the friend they went to see.
* **Noticing each other.** Residents glance at whoever passes; friends who cross in the street nod or wave. Chats are livelier:
  the talker gestures, the listener nods along or looks surprised at the juicy bits.
* **Your deeds travel.** Someone you helped comes over the next time they see you to thank you; good friends walk up to say
  hello now and then. Bump into someone twice, or nearly run them over, and they keep their distance for the day until you
  wave sorry or stop to talk it over. What you've done turns up in the town's gossip, so you may overhear it.
* **Word gets round.** Help someone (or knock them about) and their close friends hear of it: they warm to you (or cool a
  little), mention it when you pass ("I hear you helped Rosalind…") and pass it on in their own chats.
* **Moods rub off.** Two residents who stop to talk drift toward each other's mood; a good friend can cheer up a glum one.
* **The rhythm of the day.** Residents come out in the morning with a stretch and a yawn, and some water the plants by their
  door. Shopkeepers sweep their doorstep when they open up. When the rain starts, people dash for it with a shriek; late at
  night they walk slower, look sleepy and yawn. Good friends who are in high spirits come over to share their news.

## Lending a hand (Dec 2026)

Small things to do in town that you find by watching people, not from a list (`src/sim/helping.js`):

* **Help with chores.** Walk up to someone sweeping their doorstep or watering their plants and pick up the broom or can.
* **Carry it home.** Someone back from the shops with their arms full? Offer to carry it and walk them to their door; they
  wait if you fall behind and give you a little thank-you when you get there.
* **Lost and found.** Now and then a resident drops something on their rounds (Oona's wrench, Juno's trowel, the Mayor's paper).
  It glints where it fell, and a while later they're scanning about asking if anyone has seen it. Pick it up and give it back.
* **Join in.** Walk up to two neighbours having a natter and join them; they'll tell you what they were saying.

Each kindness raises friendship, lifts the resident's mood and gets talked about around town.

## Evenings by the fire (Dec 2026)

On most fine nights when the band isn't playing, a few friends light a bonfire on the beach after supper (about 7:30 to
10:30 pm) and sit round it telling stories, laughing and singing along (`src/sim/evenings.js`). Nobody announces it: you
may hear it mentioned in the afternoon, see the glow, or wander down at dusk. Whoever is free and gets on goes, so the circle
is different each night, and rivals stay away from each other. Walk up to be welcomed in; their stories include the town's
latest gossip, sometimes about you.

## Better together (Dec 2026)

Wildborough is made for two, and this round leans into that (`src/sim/together.js`).

- **Partnership:** time spent near each other grows from *New partners* to *Kindred spirits*. Each step adds a gentle perk: a quicker stroll side by side, residents who greet you as a pair (and like you a bit more for it), and hearts that come back while you keep each other company.
- **Places for two:** eight benches with a little heart post, tucked away around the valley (Lighthouse Point, Sunset Dunes, Poppy Knoll, Ruins Overlook, Cloudtop Meadow, Gull Ledge, Mossy Glade, Tidepool Rocks). Sit down together and the moment plays out: sunrise, an easy afternoon, sunset, stars or soft rain. The map tab keeps the ones you've shared and gives a hint for the next. Playing alone, you can still sit and take in the view.
- **Hop to your partner** from the map tab when you've wandered far apart, and **travel by waypost together** when you're standing close.
- **🤗 Hug** from the emote menu, beside the high five.

## Things to buy for your town (Dec 2026)

Nine new pieces in build mode, most of them made for two (`src/sim/yard.js`, props in `src/gen/props.js`):

- **Garden swing** (◈140): a seat for two that sways while you sit. Swing side by side once a day to grow closer.
- **Picnic table** (◈90): seats four. Sit down together and share whatever snacks you're carrying for full hearts.
- **Telescope** (◈160): constellations after dark, little sights around the valley by day. Take turns for a shared moment.
- **Wishing well** (◈180): toss in a coin (◈1) and make a wish. Sometimes a few coins come back.
- **Wind chimes**, **birdbath**, **gazebo** (step inside, lights under the roof), **string lights** that glow after dark, and **stepping stones**.
- **Building together:** when you're both in build mode near each other, everything is 10% off. If your partner is far away, they hear what you built.

## Raising day and new town projects (Dec 2026)

Town projects are now built together (`src/sim/raising.js`, hooks in `src/sim/projects.js`):

- **Raising day:** the day after a project is fully funded, a work yard goes up in front of the Town Hall noticeboard.
  Residents with a free morning walk over with hammers and get to work. Press "🔨 Help raise…" at a workbench to lend a hand.
  Two of you hammering at the same time goes faster. When the last piece goes in, everyone cheers, the project appears,
  and the residents who helped like you a little more. If you're busy elsewhere, the residents finish it by 6 pm anyway.
  Progress shows on the map tab.
- **Community Orchard** (new project): six fruit trees by the west meadow road. Each of you can pick a basket of
  glowberries once a day, and picking together gets you an extra handful each.
- **Forest Lookout** (new project): a treehouse in the east woods. Walk up the stairs to a platform with lanterns and a bench
  for two at the top, with a different view by time of day.

## Echo stones, invitations and a phone pass (Dec 2026)

- **Echo stones** (`src/sim/twins.js`): six pairs of old standing stones out in the wilds, each pair with the same
  glowing mark. Stand on one each at the same moment and they sing: coins, a find each, and you grow closer. On your
  own, a stone keeps humming for 25 seconds after you step off, so run to its twin. Each pair hints at the nearest
  quiet one, and the map tab tracks them all.
- **Invitations** (`src/sim/invites.js`): a resident who likes you both may walk up while you're out together and invite
  you to one of the places for two: a sunset, a misty morning, stargazing, or a quiet chat. At the hour they wait by the
  bench. Turn up and they share a few words and a small gift; come as two and it means more. Nobody minds a no-show.
- **Phone pass:** town projects merge into one mesh per material (far fewer draw calls), residents across the plaza
  animate at 30fps and far ones skip the fine ground check, and the camera no longer makes garbage every frame.

## Moving day and a town that uses what you build (Dec 2026)
- **Moving day** (`sim/moving.js`): most mornings one resident has something big outside their front door (a sofa, a piano, a wardrobe, a bookcase, a dresser or a big armchair) that is going to a friend's house across town. They wait beside it and ask when you come near. It takes two: each player lifts one end and you walk it there together. Carrying is slow, slower still if you pull apart, and past a few metres it slips and goes down. On your own, the resident takes the other end and leads the way. Delivering it pays (◈90 with two of you, ◈60 alone), wins friendship with both residents, and the friend comes out to say thank you. The job shows on the map tab and is packed off by 6pm if nobody helps.
- **Residents use what you build**: a bench you place in build mode is now a real seat for players (two places), and residents now sit on your benches and picnic tables, look through your telescopes, toss a coin in your wishing wells and watch the birds at your birdbaths, alongside the town's own spots. Now and then, once a day per piece, someone thanks whoever put it up, which adds a little friendship. A resident gives up a seat a player has already taken, and seats residents are using are skipped when you sit.
- **Phone pass**: the "press to interact" prompt is now looked up every third frame per player (always on a press), and interactables out of range are rejected before any distance maths.

## A market stall and a hammock for two (Dec 2026)
- **Market stall** (build mode, ◈150): press interact by it to put out up to ten of whatever you have most of: fish, berries, honey, crops, eggs, crafts and the like (tools, keepsakes, research finds, decor and building materials stay in your bag). Residents strolling past walk up to the counter and buy one thing each, paying the item's value. Stand by the stall and they pay a quarter more and chat; stand by it together and they pay half as much again, you both win a little friendship with each customer, and three sales in a day with the two of you adds to your bond. The map tab shows what's left and what you've taken today. Picking the stall back up returns unsold goods.
- **Hammock** (build mode, ◈120): two places, a gentle sway, and a slow rest for your hearts. Squeeze in together for a while once a day for a shared moment (stars after dark) and a little more bond. Residents lie in your hammocks too, and may thank you for them.
- **Phone pass**: on phones the game now redraws shadows every other frame from the start, not only after it has had to step quality down.

## Planting trees together (Dec 2026)
- **Saplings** (`sim/groves.js`): you each start with one, and Fennel sells more at the store (◈20). With a sapling in your bag, a "🌱 Plant a sapling here" prompt appears on open ground (not on roads, in water, against buildings or right next to another tree). It becomes a little blossom tree, oak, pine or cherry tree.
- **Water it every day** and it grows overnight. Watered by both of you on the same day, it grows twice as fast and you grow a little closer. A full tree takes three to four waterings and earns a small green-town grant and some town standing. Residents who like you water a thirsty one now and then. The map tab shows how many are growing and how many still want water today.
- **Phone pass**: the HUD's text (hearts, time, prompt, objectives) is rebuilt every other frame instead of every frame, and its element look-ups are remembered.

## Fishing side by side (Dec 2026)
- **Company helps** (`sim/anglers.js`): cast within about 14m of each other and the fish bite quicker (the wait is cut by 30%).
- **Double catch**: land a fish within 30 seconds of each other and you share a ◈15 bonus and a little angling practice.
- **A quiet moment**: fish side by side for a while and, once a day, a short caption plays and you grow a little closer.
- **Catch-off**: each day the most valuable fish each of you lands is kept, shown on the map tab, and announced at dusk. Residents standing nearby sometimes call out when you land one.
- **Phone pass**: the camera target for each player is worked out four times a second instead of every frame, both fishing lines share one material, and the spinning decorations at home are looked up once a second instead of every frame.

## Shopfronts opened up, and people inside (Dec 2026)
- **Four more doors open** (`world/interiors.js`): Crumb Bakery (6:00–18:00), Driftwood Inn (always), Oona's Motors (8:00–19:00) and the Courier Depot (7:00–19:00). These are the same buildings as before, now with a room behind the door: ovens and a cold case at the bakery, a fire, armchairs, a long table and a piano at the inn, workbenches and Dash's trophy case at the garage, and a sorting counter and shelves of parcels at the depot.
- **A shut shop is still somebody's home**: after hours, the door of a shop someone lives above offers a knock again instead of just "closed".
- **People are inside while you are**: the shopkeeper whose schedule says they're at work stands behind the counter (Teddy, Fennel, the Mayor, Professor Ilse, Bettina, Marlo, Oona and Kit, Pim), and residents whose schedule has them eating at the café, bakery or inn sit at the free tables. When their schedule moves on, or you leave, they step back out the front door. Residents leaving any room now come out of that building's own door.
- **Existing systems, reached from inside**: Bettina sells from the bakery counter and Marlo from the inn (honey buns, honey, tea, bait, wraps). The depot's board opens the Contracts tab, the Town Hall has the town projects board, the garage board opens the Garage tab once you have a bay, and the inn has a guest book that lists the settlers who moved in.
- **Seats**: chairs in the café, bakery and inn, the Town Hall benches, and benches in the garage and depot. Sit down at the same place as each other for a moment and, once a day, it counts as time together.
- **Phone pass**: a room is only drawn while one of you is standing in it, so the far-off interiors no longer cost anything on screen. The second row of rooms sits well clear of the dungeon.

## Evening visits and fuller rooms (Dec 2026)
- **The three homes in town open up** (`world/interiors.js`, `sim/npcs.js`): Holloway House (Hollis, Agnes, Rosalind), Pell Cottage (Oona, Sable, Dash) and Quill Row (Teddy, Kit, Juno). Knock in the evening once someone's home for the night: if they count you as a Neighbour or better, they ask you in. Your partner can then walk straight in too ("Go in – Hollis asked you in") until 23:00, when the household starts switching off lamps and you head home. Not on those terms yet, they say so through the door and tell you to catch them in town.
- **Each home looks like the people in it**: the surveyor's globe and maps and the fisher's desk tank at Holloway House, Oona's workbench, Dash's trophies and Sable's bird at Pell Cottage, Kit's craft table, Teddy's good teapot and Juno's plants at Quill Row. Whoever lives there and is home sits down with you, and each visit counts once a day towards being friends (and is something they remember).
- **The café, store and Town Hall are fuller**: a cold case, tea urn, menu and clock at the café, more shelving, baskets and a pumpkin stack at Fennel's, and a bookcase, trophy case, desk and globe at the Town Hall.
- **Phone pass**: the "press to interact" lookup now only looks through the things in the room you're in (plus residents), and only re-sorts when something is added or taken away, instead of checking every item in the game for each player.

## Controller pass and a room audit (Dec 2026)
- Every menu was driven with two simulated Xbox pads (tests/t16 in the dev notes). Fixes: the share-code box now closes with B or Start and imports with A, and only the player who opened it can press it; Player 2 can leave the title lobby with their own B; a greyed-out option now ticks and shows why instead of doing nothing; LT and RT jump six rows in long lists; a firm sideways flick of the stick changes device tabs.
- Every interior was audited for walk-through furniture, floating or sunk pieces, things poking through walls, walled-off floor and unreachable interactions. Most furniture now has a collider sized from its own shape. Sofas and sectionals got feet, paintings hang on the wall instead of sinking into the floor, the gramophone and several crates were pulled out of walls, and the workshop forge moved out of the doorway.
- Indoors, the hanging lamps hide with the cutaway so they no longer block the camera.
- Filled the emptiest rooms: an old coupe up on stands in Oona's garage (look under it), a bench and the projects board in the town hall, and a window seat, lamp and bar cart in the inn's front corner.

## Lighter rooms for phones, and new pieces wired in (Dec 2026)
- Small rounded parts (book spines, clock ticks, rug stripes, shelf trim) now use corner detail that matches their size. Rooms draw about 40% fewer triangles with no visible change, and the same saving applies to props across the whole map.
- When you're in a room or a cave, the outdoor map is skipped for that view. Before, a phone still drew the town behind the walls.
- A tall view (a phone held upright, or half of a split screen) widens the lens so you see the room, not a slim slice of it. Photo mode keeps its own zoom.
- The coupe in Oona's garage knows about your own car and your Garage Bay, and Oona warms to you a little (once a day each) when she's there to see you take an interest.
- The inn's window seat is a real seat: you, your partner and visiting regulars can sit there.
- The museum's stone tablet no longer sinks into the floor.

## Shadows that only draw what's near, and houses worth viewing (Dec 2026)
- The town's fixed scenery (shops, fences, benches, flowerbeds) is now merged per 32 m square instead of as one piece for the whole valley. The camera and the sun's shadow skip the squares they can't see, so a phone's shadow work drops to about a third.
- The three houses for sale were mostly bare floor. Seaview Cottage now has a bedside table and lamp, a bookcase, a sea painting, a clock, a window seat under the back window and a coat rack. Meadowlark Farmhouse gets the same comforts plus a harvest basket by the stove and a barrel. Hilltop Manor gets a fireplace with two armchairs, a piano, two bookcases, a globe and a clock. The window seats and the armchairs are real seats.

## Your furniture and the house's own pieces (Dec 2026)

- When a house you own gains fixed furniture (the show-house bookcases, window seats, clocks and paintings from the last round), any piece of yours that sat inside one is moved into storage on load, along with anything standing on it. The first time you walk in, a one-line note says so.
- Decorating now refuses spots inside the house's own pieces: "Too close to the bookcase" on the floor, "That's where the clock is" on a wall.
- Outdoors, town scenery squares that sit wholly beyond the haze for every player are skipped. In clear weather this changes little; in rain and far from town it saves drawing.
- `tools/checks/t19.mjs` covers the storage move, the one-time note and the placement refusals. `tools/checks/wrender.mjs` draws each building's front from the street in software, for a quick look without a browser.

## Far trees and lighter merges for phones (Dec 2026)

- Trees, bushes and rocks more than 78 m away are drawn from a far copy with fewer segments (`lowPoly()` in `gen/geo.js`). From the town square that takes the scattered vegetation from about 528k triangles to 212k. At phone pixel density the two copies look the same at that distance (`tools/checks/lodcmp.mjs` draws them side by side).
- Each tree's parts are merged per material before instancing, so vegetation went from about 340 draws to about 100.
- Vegetation past the haze is skipped too, as the town scenery already was. In rain, from the square, 440 trees drop to about 100.
- Merged geometry now keeps its index. The town scenery, props and characters shade each shared corner once, which cut the outdoor town from about 2.0 million vertices to 540k.
- Shop fronts and street props use two corner steps instead of three, which looks the same from the doorstep and trims about 25% of their triangles.
- Small fixes: two identical picnic snacks read as "two honey buns", three or more people dancing along are listed with commas, and the ground cover no longer prints console warnings.
- `tools/checks/t20.mjs` covers all of the above; `tools/checks/vcost.mjs` measures vegetation cost from a few spots.

## Lighter residents across the square, and counted words (Dec 2026)

- Each resident is about 21k triangles in 45 pieces. Residents are now built with a second, lighter set of shapes (same joints and materials, fewer segments), and anyone more than about 28 m from every player is drawn from it: about 38% of the triangles. Players are always full detail, and photo mode keeps everyone full in case the lens zooms. `tools/checks/chcmp.mjs` draws both versions side by side at phone pixel density.
- `nWord(n, word)` in `core/util.js` keeps a count and its word in step, so a single one never reads as plural: party guests, the diner's shifts and guests, the guide's party line, decor piece counts, sanctuary residents and festival points.
- `tools/checks/t21.mjs` covers both.

## Residents who keep a sociable distance and say goodbye (Dec 2026)

- Two residents who stop to chat now walk up to an easy talking distance (about 1.1 to 1.8 m) instead of talking from wherever they happened to be, up to 4.5 m apart. Someone right under the other's nose eases back a step.
- Residents out walking step round each other instead of passing through. Only whoever is moving gives way, so nobody seated or standing at a counter is nudged.
- Chats end with a goodbye: friends wave or nod with a smile, rivals shrug and turn away, and rival chats are shorter, with sharper gestures. If a player pulls one of them aside, the other waits a moment, nods and watches before getting on with their day.
- When you finish talking with a resident, they linger and watch you go: a polite nod from someone new, a wave from a friend, and a smile from a good friend. Someone seated just watches.
- Passing glances now follow the person they're looking at as both move, instead of staring at the spot where they first noticed them.
- `tools/checks/t22.mjs` covers these.

## Round 23: sitting, rain and indoor chats

- People seated on a bench or at an indoor table stay seated when someone stops to chat or a player talks to them. They turn their head instead of swivelling on the seat or standing up inside the bench. Only the person on foot walks over, and the speech bubble sits lower over a seated head.
- Two people on separate benches no longer chat from 3 or 4 m apart; seated pairs need to be within about 2.4 m.
- In the rain, nobody stops in the open for a chat. Neighbours waiting under the same awning do, with shorter chats, and a chat out in the open breaks up when the rain starts so they can get under cover.
- Indoors, regulars at the same table chat while a player is in the room. Keepers keep working.
- "Lovely day" talk only comes up on a dry day, in daylight.
- Fix: stopping for a long chat, a talk with a player or a goodbye on the way to a bench or spot used to count as being stuck, and two of those wrote the spot off for good. The give-up timer now waits while they're stopped.
- Test: `tools/checks/t23.mjs` (18 checks).

## Round 24: townsfolk with two players

- One hello for the pair: walking past someone together gets one greeting for both of you ("Morning, Will and Erin!", "Hello, you two!"), not one each a few seconds apart. It uses the same pair hello as the Together system, so it counts towards being close pals once a day per resident, and pair hellos fit the time of day.
- Waiting your turn: if one player tries to talk to someone already talking with the other, they give a nod and say they'll turn to you next. When the first chat ends, they turn to the player who was waiting.
- The person you're talking to keeps their eyes on you, even when your partner is standing closer.
- Either player can wave or cheer at someone nearby and get a wave back, not only whoever is closest. Residents turn toward whoever they're watching while they wait.
- Overheard chats reach both players standing nearby, with the same line.
- Both of you following someone along gets one "two shadows" reaction, and the friendship bump reaches both.
- Test: `tools/checks/t24.mjs` (11 checks).

## Round 25: co-op touches on outings, hellos and split screen

- Outings with a resident: when one player asks someone out, the other player gets a note and can come along. If they're there at the end, the outing counts for them too, at a bit less friendship than for the one who asked. It goes in both journals, both get a thank-you, and the resident remembers all three of you. The arrival line says the resident looks at "you and Erin".
- Starting a talk while your partner stands right there: the resident gives the partner a hello in a speech balloon (once a day), so it shows on their screen too.
- Split screen: a resident's speech balloon used to hide in both views whenever either camera was right up against that resident. Now it hides only in that view. Life and errand systems check whether someone is talking instead of whether the last view showed the balloon.
- Test: `tools/checks/t25.mjs` (9 checks).

## Round 44: five hidden places (Dec 2026)

Five places to find in the emptier corners of the valley, in `src/sim/pois.js`. None is needed for anything else.

- Old Windmill (far west downs): push the turning bar. Both pushing within a few seconds sends the sails flying (once a day: coins and togetherness). One player alone can do it with five pushes for a smaller reward.
- Lantern Tree (hills north of the forest): each player lights one lantern a night. With both lit the whole tree glows until six in the morning. A bench for two underneath. A player alone in the game may light both.
- Skywatch Tower (northern mountain): stairs to a railed deck with a telescope (view by day, stars at night) and a bell that tells your partner which way you are. Both on the deck is a once-a-day moment.
- Fernwater Springs (hollow in the far south-east): wade in and soak. Sitting restores hearts slowly, and both soaking restores them fully once a day.
- Saltwind Camp (cliff top in the far south-west): a tent, a fire to roast at and a log each. Both seated is a once-a-day moment.
- Walking within 14 m finds a place: a banner, a journal line for both, explorer XP and a line in the chronicle. The map tab shows "Hidden places n/5" with the distance and direction to the nearest one still unfound. Found places can be pinned.
- Every piece is set on its own ground. The tower puts its stairs on whichever side meets the hillside best.
- Test: `tools/coop-headless/t45.mjs` (52 checks).

## Round 45: shorter months, and nicer rooms, cars and townsfolk (Dec 2026)

* **Week-long months** (`src/sim/calendar.js`): `MONTH_LEN` is 7, so a year is 28 days (about 11 hours of play) and
  every season brings its festival once a week, on the 3rd (a Windsday, clear of Market Day and the Pet Show). The date
  now matches the weekday. Birthdays moved onto the new dates, the season blend is 2 days, and seasonal seeds that
  cannot ripen before the month ends are not sold. A save from the 28-day calendar gets a one-off offset
  (`state.calOff`) so it keeps the season and weekday it was in.
* **Rooms** (`src/world/interiors.js`, `src/gen/furniture.js`): every room gets a chair rail, a cornice, glazing bars,
  sills with a pot or two, curtains in the room's trim colour and a doormat. They hide with their wall in the cutaway
  and repaint with the room. 28 new pieces (cake stand, till, scales, produce crates, key rack, luggage, tyre stacks,
  tool boards, pigeonholes, parcels, flags, rope posts, wall lamps and more) are placed in 12 rooms through the
  `DETAIL` table.
* **Cars** (`src/gen/vehicle.js`): number plates that differ by paint, wipers, indicators, mirrors, gear levers,
  exhausts and mud flaps on all three; hood strip, louvres, overriders and roof rails on the coupe; a nose badge, door
  steps and a roof ladder on the van; a blanket roll, badges and grip tassels on the scooter. The coupe's grille and
  lamps now stand proud of the nose. About 2k more triangles a car, no more draw calls to speak of.
* **Townsfolk** (`src/gen/character.js`, `src/data/npcs.js`): 22 new small accessories, and each of the 14 residents
  carries two or three from their trade (the Mayor's watch chain and rosette, Oona's rag and spanner, Teddy's tea
  towel, Bettina's oven mitt and rolling pin, Marlo's keys, Rosalind's creel and lures, Dash's race number and so on).
* Tests: `tools/coop-headless/t46.mjs` (calendar) and `t47.mjs` (rooms, cars, residents).

## Round 46: refining the opening (Dec 2026)

Two scripted players explored a fresh game four times over with nobody telling them what to do. No errors, but plenty to smooth:

* **Camera under cover** (`src/game/camera.js`, `src/world/world.js`): awnings and porch roofs were invisible to the camera, so they
  could fill the screen and hide you. They now have camera-only covers (`cover` colliders, never bumped into) and the camera tucks in
  under the one you stand beneath. Angles near
  buildings that hide the player completely: 7.3% before, about 1% now. Café parasols, market stalls and street trees get the same.
* **A second look before a big spend:** a beehive (150) and the Pebble Coupe (600) used to buy on a single press. They now show the
  price and what you'd have left (`dialogue.buy`). If you both say yes at once, only one is bought.
* **Odd jobs:** a job's marker no longer says "Arrived" every two seconds, and no longer replaces a place you pinned yourself.
* **Courts:** starting a match against your partner no longer pulls them out of a round of golf, off a bench or away from fishing.
  You leave a match by walking a few steps off the court, and the opening banner says so.
* **Planting prompt:** "Plant a sapling here" waits until you stand still instead of following you across the valley.
* **Late risers** answer a morning knock sleepily instead of saying "Evening!".
* **Meteor showers:** "Too slow" and "no more star fragments" are said once, not on every press.
* Tests: `tools/coop-headless/t48.mjs` (29 checks), `camaudit.mjs` (camera angles round every building), `opening.mjs` (the exploring players).

## Round 47: definition – surfaces, brass and bodies that fit (Dec 2026)

No new things, only a closer look at everything already here.

* **Surfaces** (`src/render/surfaces.js`): the shared materials now have a surface of their own, drawn in the shader (no textures to
  load): wood grain that follows each plank, speckled stone, leafy trees and hedges, scored block walls, scalloped roof tiles, plaza
  paving, mown felt, court paint and basketwork. Each fades to its average colour with distance, so nothing shimmers. Pieces carry
  their own coordinates in metres (`surfaceUV`, or `layUV` to lay a pattern out by hand); they survive the town being merged.
* **Brass is brass.** `M('brass')`, `M('darkMetal')` and `M('ink')` fell back to ivory, so every rail, rim and hinge came out cream.
* **Roads and plaza:** rounded cobbles with sandy joints and a ragged stone edge onto trodden earth, instead of a blur into the grass.
* **Rebuilt models:** gable ends with a tie beam and round window, vaulted roofs that spring from the walls (they were whole barrels
  hanging down over the ends), market stalls with sloping scalloped awnings and crates of produce, a balloon of sixteen sewn gores
  with a wicker basket, the lighthouse's door, stair windows, gallery and lantern room, mini-golf lanes with timber kerbs, tee mats
  and number markers, woven court nets, and a proper sling deck chair. Rocks lost their seam and clouds their white facets.
* **Bodies fit the world:** feet were planted on the terrain hidden under a floor, so everyone stood 11 to 31 cm deep in the plaza,
  the pier and the courts. Seats ignored the thickness of a leg, so everyone sat sunk into them. Hands now go exactly where they
  should (`Animator.reach`): swing ropes, handlebars, the wheel, the lap, round each other in a hug. The swing leans back and forth
  instead of sideways, sliders lie along the chute, and grass no longer grows through the picnic blanket.
* **Cost:** about 7 to 10% more per frame in town in a software renderer, nothing measurable in the forest.
* Tests: `tools/coop-headless/t49.mjs` (17 checks) and `fitaudit.mjs`.

## Round 48: roads, rock, creatures and pets up close, hands on the job (Dec 2026)

Still nothing new, only what was there, looked at harder.

* **Roads go round things.** The harbour road ran straight across the plaza (that is why the post van drove over it), Meadowlark
  Farmhouse stood on the main road, and the diner, a landmark and a lamppost stood in others. The streets now bend round all of
  them, with a clean kerb on diagonals. The van was off its road 32% of the time and is now under 1%; the coupe, which used to wedge
  itself against the farmhouse, stays on. Drivers make a three-point turn at the end of the road instead of a loop over the grass.
* **Rock** (`src/world/terrain.js`): hills and cliffs are cut in layered ledges, each its own glaze, with cracks and turf hanging
  over the edge, in place of a lilac blur. Vertex colours hold turf and beach only; the shader draws the rock (`wbm.w`).
* **Creatures** (`src/gen/creature.js`): shell plates and moss, saddle blanket, dapples, whiskers, rivets, jointed legs with brass
  rings, toes, softer faces. They stand on their feet (hooves used to be underground). `bakeJoints` merges whatever moves together,
  so this costs no extra draw calls to speak of.
* **Pets**: bibs, bellies, saddles and stripes wrap the body with a clean edge (white chests were buried inside the body and never
  showed), and collars sit round the neck instead of in it.
* **Residents**: belts stand proud of the jacket instead of tearing through it.
* **Activities**: both hands on the kite spool and the rod, palms round the clay, knees clear of the wheel. The Harbour Players face
  the audience and really play: a bow that crosses the strings, a horn at the lips, sticks on a drum. The bandstand has balusters, a
  scalloped valance and music stands.
* **Cost:** triangles and draw calls within about 4% of round 47.
* Tests: `t49.mjs` (now 23 checks), `trafficaudit.mjs`, `roadblocks.mjs`.
* **Moving day:** if you only held on while your partner led, any corner between you stopped you dead and the furniture dropped on 5 of
  the 11 routes (in round 47 too). You now follow your partner round the corner: no drops on any route (`moveaudit.mjs`).

## Round 49: residents with lives of their own (Dec 2026)

* **Real work** (`src/sim/workdays.js`). "At work" used to mean standing at a point and gesturing: 92% of the time someone was near.
  Every resident now has jobs at real spots with the right thing in their hands, does one for a while and goes on to the next.
  Rosalind casts off the pier, Pim takes parcels door to door, Teddy wipes and serves his tables, Bettina sets out loaves, Oona is
  under a bonnet, Juno weeds and waters, Sable watches the nearest herd, Dash runs laps. Stop them and they hold on to the job, tell
  you what you've caught them doing, and pick it up again. Standing about at work is now under 1%.
* **Meals.** At mealtimes they sit down at a cafe table with a cup. The inn has two tables outside.
* **Something of their own** (`src/data/goals.js`). Each of the fourteen has two things they are working towards, a step every other
  day: a poem, a lost recipe, Old Grumbler, a map of every footpath. Ask how it's going (once a day): they like being asked, and it
  moves on faster. Neighbours gossip about them, and the chronicle notes the end. Two stand in the world and grow: Juno's pumpkin in
  the park, and Kit's flying machine by the garage, which really does fly round the plaza.
* **Early closing.** One afternoon a week (2 to 6) two people shut up shop and spend it together: chess, a kite, tea, a rod each,
  sketching, shells. Walk up and they'll wave you over. It brings the two of them closer.
* **Finding their way** (`src/world/paths.js`). Residents only knew how to go round buildings and jammed on tables, crates and
  fences. They now find a proper route on foot, worked out a little each frame so it never causes a hitch. Everything that sends a
  resident somewhere benefits.
* **Dry feet.** The town beach spot was 3.5 m under water: Oona and Rosalind walked along the sea bed every day, and the evening
  bonfire burned on the bottom. There is now a level sandy cove, and nobody walks off the pier.
* A new game can no longer start with nobody in it.
* **Cost:** about 0.5 ms a frame in town on a desktop.
* Tests: `t50.mjs` (20 checks), `lifeaudit.mjs`, `jobaudit.mjs`.

## Round 50: events people actually go to (Dec 2026)

Every event used to give residents a nudge toward it, and their timetable pulled them straight home. Measured with a player standing
there, a fair averaged 0.6 residents, Market Day 0.7, the Pet Show none. (Round 49 had made the fairs worse: about 8 before it.) Now an
event is part of the day (`src/sim/gatherings.js`), with parts to play and visitors who come for a while in their own time.

* **Fairs** (9 to 10 people): four entry tables with the rivals minding them, the Mayor going round with his notebook, people looking,
  sipping and dancing. Derby rivals really fish off the pier; Frostlight rivals really hunt. Scores climb through the day. At six the
  town gathers at the booth and the Mayor reads out third, second and first, with clapping and confetti.
* **Market Day** (10): Fennel, Rosalind, Juno and Bettina behind the four plaza stalls, calling out, with customers who go away
  carrying something.
* **Lantern Night** (11): everyone holds a paper lantern and lets it go. You can send one up too, once a night; two together is better.
* **Pet Show and concerts** (8): owners beside the stage, a judge who goes from pet to pet, an audience that sways and claps.
* **Bonfire**: people stay up for it, and sit on logs.
* **Breakdowns**: the owner waits by the steaming car and calls out to you. Mend it and they drive away.
* **The week**: months are a week long, so the fair is on the same weekday every week; the afternoons off are arranged round that.
* Wren the Wanderer no longer stands in the harbour road. Nobody climbs on the fountain. People with a part to play go to their post
  before they stop to natter.
* **Cost:** an ordinary day is unchanged. A fair, the busiest scene in the game, takes about a third longer to draw.
* Tests: `t51.mjs` (32 checks), `eventaudit.mjs`.

## Round 51: evenings indoors (Dec 2026)

* **Home life** (`src/sim/homelife.js`). Residents used to sit in a chair until you left. Now someone sees to supper, someone reads by
  the fire, and each does what they'd do: Agnes inks her map, Oona fixes the toaster, Kit tinkers, Juno talks to the ferns, Dash
  polishes trophies. Every house has a stove. Help yourself to supper, once an evening each; it counts for more if you both do.
* **Friends round.** Most evenings someone has a friend to supper, chosen from people who get on, never rivals.
* **The inn** is full at night: cards at the long table, armchairs by the fire, requests at the piano (you can hear it) and clapping
  after, and Marlo bringing the tray round.
* **Lights in the windows.** Each building has its own. They are lit while somebody is up and go out at each house's own bedtime;
  the inn is last.
* **Rooms know what time it is.** Windows seen from inside go from pale sky to dusk to night, and the lamplight gets lower and warmer.
  They used to show broad daylight at any hour.
* Everyone goes to one thing of an evening: suppers are settled first, then events, then the inn, and somebody stays in at each house.
* Fixed: after a time skip, residents could be left marked as inside the last house they were in and never come home.
* Tests: `t52.mjs` (22 checks), `homeaudit.mjs`.

## Round 52: races and sports (Dec 2026)

* **Valley races** (`src/sim/racing.js`). At the chequered flag by the garage: three roads, cars or scooters, one or both of you, against
  up to four residents. Out along the road, round the barrel and home. Your own machine if you have one, or a loan. Slipstreams, a
  flying start if you time the pedal, prizes, best times and medals. Both racing always means your own view each.
* **They drive like themselves.** Dash (cars) and Pim (scooters) are the quick ones; Oona is steady; Teddy brakes for pies; Hollis waves
  at voters. Everyone but the quick ones would rather have company than a trophy, so they ease off when they're well ahead.
* **Doubles ladders** on both courts (`src/sim/courts.js`): five resident pairs each, gentle at the bottom, properly good at the top.
  Two of you play as a pair; alone, the coach is your partner. Playing the coach or each other works as before.
* **A crowd** (`src/sim/crowd.js`): residents line the start, the sharpest corners and the sides of the court, watch and cheer. The same file
  lends residents out to races and matches and puts them back afterwards.
* Racers slide off each other instead of crashing. The town's traffic stays off the road while a race is on, and anything parked on
  the course is wheeled to the verge (a scooter left there jammed the whole field).
* Dash's Coast Run contract is now "finish any race in the top three". It was a 75-second lap on your own that took 31 to 45.
* Sharing one screen: two score cards no longer draw on top of each other.
* Tests: `t53.mjs`, `raceaudit.mjs`, `ladderaudit.mjs`.

## Round 53: friendships and memory (Dec 2026)

* **They remember you** (`src/sim/memory.js`). Each resident keeps up to 24 memories of things they did with each of you: races, matches,
  suppers, parties, outings, gifts, favours, promises kept and forgotten, and mischief (bumping, honking, near misses). They bring them up in
  conversation and call them out as you pass, days or weeks later, and always to whoever was there. Until now a resident kept six
  one-line notes and only ever mentioned the newest, once, within a day.
* **"Remember when…"** in any conversation picks one to talk over. If you were both there and both nearby, it warms them to you both.
  Mischief can be apologised for. Friend cards count what you've done together.
* **Promises.** Look into someone's request and you've said you'll see what you can do. They notice either way.
* **Squabbles** (`src/sim/squabbles.js`). Every few days two residents stop speaking over something daft. They huff and turn their backs. Hear
  both sides, then find the right thing to say; one of you with each settles it at once. They make up in the street with a hug and end up
  better friends. Left alone, it blows over in three days. This replaces overnight falling-outs that could turn into lasting feuds.
* **Friends** hug when they meet, once a day, and sometimes walk along together afterwards.
* **Asking you along** (`src/sim/invites.js`): to a race, a doubles match, supper at theirs or a night at the inn, that same day. If they ask,
  they turn up. It's on the map tab, and nobody minds if you can't.
* Tests: `t54.mjs`, `memoryaudit.mjs`.

## Round 54: animals and conversation (Dec 2026)

* **Residents' pets have days of their own** (`src/sim/petlife.js`). When their person isn't going far they visit friends, play chase, nap, beg
  outside the café and creep up on pigeons. They used to do nothing but trail their owner or sit on the step. Who gets on with whom is
  remembered and changes. Once a day one may pinch something: chase it down, or corner it between you.
* **Your pets** join in the chases and make friends. They're jealous if you fuss over another animal, and a bored dog brings you the ball.
* **Herds have a day** (`src/sim/herds.js`): drink at dawn, graze, lie up at noon with one keeping watch, drink again, and the little one tears
  about before supper. They shelter under trees in rain. Little ones grow through the year, with new ones each spring.
* **Trust** is per herd and per person. Be near and be calm over a few days and they let you closer; charge at them and you lose some.
  Two of you sitting quietly counts for more. It's on the map tab.
* **Three pools**, in the meadow, the forest and the high meadow, where there was no water at all.
* **More to say** (`src/data/more.js`): six more everyday lines per resident, 69 more ways to bring up memories, six more squabbles, and
  gossip about the animals. Nobody repeats any of their last eight lines while they've something else to say.
* Tests: `t55.mjs`, `petaudit.mjs`.

## Round 55: shop fronts (Dec 2026)

* **Every shop says what it is** (`src/gen/shopfront.js`). All nine used to share the same blank windows and the same three coloured balls on the
  counter, with no name anywhere. Each now has its name over the door, a display window either side with its own goods, and something of its
  trade on the pavement: a bread rack, tyres and an oil drum, crab pots, a luggage trolley, a notice board.
* **The shops have a day** (`src/sim/shops.js`). At opening the door sign turns, the blinds go up and the chalkboard comes out. The counter sells down
  through the morning, there's a different lot after lunch, and at closing it all goes in. Chalkboards have a line a day each; you can read them.
* After dark the windows glow behind the goods while somebody's up, and the names catch the lamplight.
* Fixed: the Tidewater Kitchen's doorstep was buried a metre deep by its own lane (ground levelled, `LEVEL` in `world/layout.js`); door lamps poked
  through windows; Oona's workbench was jammed into her counter.
* Fixed: evening regulars stood on the inn's porch all night unless one of you was inside. They go in now.
* Fixed: a herd at rest had nobody on watch when it was the little one's turn.
* Fixed: residents gave up on a job after seven seconds without getting nearer in a straight line, so any long way round counted as stuck. They
  now measure the walk that's left. And someone out on the pier when you arrived could be standing on the seabed beneath it.
* `jobaudit.mjs` had been crashing since the events round; it works again, and found three of the problems above.
* Tests: `t56.mjs`.

## Round 56: residents' own plans (Dec 2026)

* **All 28 projects are things you can see** (`src/gen/works.js`). Residents have always had projects (`src/data/goals.js`), but only Kit's machine and
  Juno's pumpkin existed; the rest was talk. Each now stands where its owner works on it and changes at every stage.
* **Finished ones leave something for good**: a town clock on the hall that keeps time, Rosalind's boat afloat by the pier, Agnes's map, Marlo's
  poem, a birthday board that knows who's next, a joke stand. You can look at them all.
* **They ask each other** (`src/sim/works.js`). Every day or two someone's stuck and a friend comes over; the two of them work on it together and get
  on better for it. It's on the map tab, and you can turn up instead.
* **You can lend a hand** once a day each. Both of you on the same day moves it on by morning. They remember it.
* Owners spend about a quarter of their working day on their own project, and neighbours gather when one is finished.
* A project moves on every third day by itself (it was every other day), sooner with help.
* Tests: `t57.mjs`, `workaudit.mjs`.

## Round 57: good days, bad days, and what they make of each other (Dec 2026)

Residents have had moods for a long time, but measured over ten days nobody's ever dropped below 0.51, and the long face and the slump only start
under 0.34, so nobody had ever seen them. (`src/sim/moods.js`, words in `src/data/moods.js`.)

* **Bad days.** Every two or three days something small spoils someone's day. They trudge, sigh, leave their work and find a bench. Everyone has a
  worry of their own, and there are five that could be anybody's. Not on fair days or birthdays, and not if they're needed at a stall.
* **Friends notice.** Around midday a close friend comes over with something nice and they talk it through. If you're not there, it happens anyway.
* **Or you help.** Ask what's up and find the kind thing to say (two of the three work), or dance near them. Both of you dancing is twice as quick.
* **Good days.** Someone's over the moon, and tells up to three neighbours about it.
* **Stories grow.** Each time one's passed on it gets a line bigger, until it reaches whoever it's about. Overhear one and you can ask them for the truth.
* **They look at each other's work.** Neighbours stop at whatever someone's making, and the owner comes over to be proud of it.
* Tests: `t58.mjs`.

## Round 58: noticing the two of you, and new habits (Dec 2026)

Words for both are in `src/data/notice.js`.

* **Known for something** (`src/sim/notice.js`). Each of you gets a name for what you do most, separately: the fast one, the kind one, the one with the
  fish (ten in all). Residents greet you by it, and some give you a little something. It fades if you stop.
* **What you're doing.** Passers-by comment, and people who like you fetch a rod, a watering can or a hammer and join in until you stop.
* **The two of you.** Race, muck about, dance, hug or pick each other up, and two neighbours will stand and discuss it. On your own, they ask after the other.
* **What's new.** Each resident notices new clothes once, and remarks on your pet, car and house.
* **New habits** (`src/sim/habits.js`). Every few days a resident takes something up, every other day at a set time and place. They start out hopeless and
  improve, talk a neighbour they hardly know into it, and become friends. Some hobbies are seasonal. You can join in once a day each.
* **Fixed:** residents couldn't find a way onto the pier on foot (since at least round 54); somebody low no longer skips an afternoon off with a friend.
* Tests: `t59.mjs`.

## Round 59: walking and running, rebuilt (Dec 2026)

The gait in `src/anim/animator.js` (`locomotion`) was written again from the feet up. It's shared, so June, Otis and every resident move this way.

* **What was wrong**, measured on June: ankles rolled backwards (down on the toe, off the heel), shoes went 2 cm into the ground, knees snapped at over
  3,000 degrees a second, a run's steps were 1.9 m on 0.8 m legs, and she rose over the planted foot in a run when she should have sunk.
* **Feet** land on the heel, roll flat and leave off the toe, turning about whichever end is on the ground, so they can't slide or sink. The shoe
  now bends at the ball of the foot (a toe joint, `toeL`/`toeR`).
* **Body.** Up and over a straight leg when walking; down onto it and off again when running, with a moment in the air. The pelvis turns with the
  leading leg, the shoulders turn against it, the arms swing from the shoulder, and the head rides level. She leans into setting off and sits back to stop.
* **Size matters.** Short legs take quicker steps, not longer ones: Kit patters, Agnes takes small ones. Mood still shows.
* **Footsteps** sound when a foot really lands.
* Tools: `tools/checks/gait.mjs [character]` measures a gait; `?mode=anim` has `WB_INSPECTOR.strip({ who, speed, yaw })`, a stride laid out frame by frame.
* Tests: `t60.mjs`, all sixteen people at four speeds.

## Round 60: bug fixes and playtest prep (Dec 2026)

Nothing new to play with; everything here came out of measuring, bots and an error hunt.

* **The shared camera lost people.** With a building between two players it aimed at the point halfway, inside the building, and showed a wall: at nearly
  every building in town. The screen now splits when something comes between you, or if either of you drops out of view (`ViewManager.lose`).
* **Porches** no longer squash the camera against the back of your head; if it's still jammed and you're standing still, it steps round to the side.
* **Carrying furniture together** failed half the time: go either side of a corner and it fell. Now nobody can outrun it: whoever's nearer the door leads.
* **Walking scared every shy animal** on a keyboard (walking is 4.7 m/s, they fled at 4.2). Only running does now.
* **The Burrowling and Glasshorn clues** were dead ends for a newcomer. Each step now says what to do next, and marks the nearest real animal.
* **The mailbox** by the front door says to look indoors until the letter's been read; the Research Desk goal changes once it's being built.
* **Phones:** the prompt no longer covers the X button.
* **Checked:** saves from rounds 54 and 55; eight button-mashing sessions (three phone-sized) without an error; every outdoor thing can be reached;
  the game's thinking is about 2 ms a frame.
* New tools: `mv.mjs` (furniture trips), `reachaudit.mjs`, `saveaudit.mjs old.json`, `framecost.mjs`. The bots (`tools/coop-bots.mjs`) now find their way round corners.
* `PLAYTEST.md` is up to date. Tests: `t61.mjs`.

## Round 61: the big polish run (Dec 2026)

Nothing new to do; everything that was there, looked at the way a player sees it and made better.

* **Ground** (`src/world/terrain.js`, `src/render/groundmaps.js`). Road edges come from a baked distance map instead of the 2 m grid, so they're smooth curves
  with a pale kerb of single stones. Cobbles vary, grass has brushed blades and proper daisies, turf gives way to sand in ragged tongues.
* **Light** (`src/render/lighting.js`, `src/world/glow.js`). Lamps, lit windows, bonfires and anything you put up yourselves throw warm light on the ground, walls and
  people near them (one shared map, no extra lights). Moonlight takes the colour out of the greens. New sky: layered sunsets, combed cloud, round stars, a moon.
* **Rain** wets the ground, leaves ringing puddles in the road, and takes a while to dry (`WET`).
* **Shore.** A foam line the same width on any slope, a second one following it out, and wet sand.
* **Footing.** A soft patch of shade under people, pets, creatures and cars, so nobody looks pasted on.
* **Rooms.** Real floorboards, trowelled walls, a panelled door with glass, rails on all four walls, shade along the skirting, no daylight through the corners.
* **The camera** sees through lampposts, bunting poles and leaves that come between it and you.
* **Fixed:** the ruins' stone floor hung up to 3 m over the road and you sank into the rest of it; the ruins' arch was a solid slab you could walk through (now an
  arch); the diner's floor tiles and wallpaper, and those in the bought houses, were drawn at the wrong size; shooting stars looked like searchlights.
* The Ridge Overlook has a small level terrace, with its bench and gazebo moved onto it.
* Draw calls are within a few per cent of round 60. Tests: `t62.mjs`.

## Round 62: light in the air, coats and coachwork, and the seaside (Dec 2026)

**Light you can see** (`src/render/volumetric.js`, aimed by `src/world/glow.js`). The view is drawn to a texture with its depth, then a half-size picture walks each line of
sight asking how much light reaches the air there. The sun's own shadow map says what's in the way, so shafts really do break round trees and roofs.
* Sun and moon shafts (strongest at dawn and dusk, thicker in mist), haze round lamps, headlights, and a lighthouse with two turning beams.
* Indoors, sunlight slants in at the windows: one side in the morning, the other in the evening, with bright patches on the floor.
* The scene itself looks exactly as before. Off in Settings ("Light beams"), on Low, and by itself when a device is struggling.

**People, animals, vehicles.** Three new painted surfaces (`coat`, `weave`, `lacquer` in `src/render/surfaces.js`): brushed coats on pets and creatures, twill and soft folds on
clothes, road dust along the sills of cars. Long-legged creatures have thighs, calves and fetlocks instead of pipes.

**The seaside** (`src/sim/seaside.js`).
* **Tides.** The sea really goes down and up (0.7 m, low at seven morning and evening, high at one), and swimming, boats and the foam line go with it.
* **Rock pools** show at the west end when the tide's out. One look each per tide; eight things to see between you.
* **Beach huts.** Seven, six of them residents', which stand open while their owner's on the beach. The teal one is yours: tea on the step, open doors, eight colours.
* **Beach days.** Fine weather brings people down (most in Sunhigh, nobody in Mist) to sit on towels, paddle and knock a ball about. Both of you can join in.
* **Evenings.** A few watch the sun set, the huts' lamps come on, and there are marshmallows to toast at the bonfire.
* The sandcastle plots moved out onto the sand, clear of the huts. Anyone on the beach still gets up for tennis if you ask.
* Tests: `t63.mjs`.
