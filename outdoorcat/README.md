# Outdoor Cat (working title) — v0.1

A PvE extraction game on the Rootdeep 64 3D engine. You are **Will and Erin's cat**. Their back yard is
home base. **Marcus lives next door** and talks to you over the fence. You go out the gate into the
neighbourhood, search bins and porches, fight or sneak past squirrels, alley cats, crows, raccoons and
one loose dog, and nothing counts until you carry it home. No weapons: claws, a pounce, a hiss, rope
snares, and a skill tree.

`index.html` is the whole game — one file, no network. Open it and play. Phone first (touch controls
appear on the first tap; portrait and landscape both work), also keyboard and controller.
After editing anything in `src/`, rebuild with `python3 build.py`.

## Controls

| | Move | Claw / use | Pounce | Hiss | Rope trap | Sneak | Pause |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Touch | left thumb | CLAW | POUNCE | HISS | TRAP | SNEAK (hold) | START |
| Keyboard | WASD / arrows | Z / J / Space | Shift / L | X / K (hold: YOWL) | C / I | V / O (hold) | Enter |
| Keyboard 2 (Play Together) | arrows | , | / | . | M | N (hold) | Backspace |
| Controller (out walking) | left stick | X / RT | A / LB / RB | B (hold: YOWL) | Y (hold: SNIFF) | LT (hold), L3 (toggle) | Menu |
| Controller (menus) | stick / d-pad | A = OK | | B = BACK | | | Menu |

The CLAW button is also "do the thing here": talk, open, **hold** to search a bin, eat from a bowl.
On touch the buttons rename themselves to what they will do, and HISS / TRAP only appear once learned.
The controller has two layouts (src/pad.js). In every menu it is the usual one: A OK, B BACK, stick or d-pad to move.
Out walking (the trip, the yard, the house, the den, a dream) it takes an action game's layout: **A jumps** (pounce,
jump up, climb), **X claws** (and uses, and is held to search; RT does it too), B hisses, Y sets a snare or is held to
sniff, LT is held to sneak (or click L3 to sneak until you click it again). The **right stick looks ahead** (the view
slides that way and comes back when you let go), R3 cycles the camera distance, **d-pad up** is the collar cam,
**d-pad down or VIEW opens the town map** (B closes it straight back to the trip), Menu pauses. While a neighbour is
talking or the collar cam is up, A does what the box says (next line, take the photo). The on-screen prompts name the
button for whatever you are holding. Keyboard: Q / Esc is the collar cam.

## The front of the box

A North Coast Studios splash (the lighthouse), the title, then the **main menu**: CONTINUE (or NEW CAT),
PLAY TOGETHER, YOUR CAT, SETTINGS, WATCH THE INTRO and CREDITS. THE INTRO is a film of about a minute and a half, made in the engine in the real town of FAIRLOOK GROVE with its own
tune (calm, bouncy, tense, night, finale): drone shots up off the roof, down the main street over the traffic and
over the lit town at night; the yard with Will, Erin and Louie; MAMA, MARCUS and his lazy river, PIP and RANGER, each
with a name card; the game's features in action (SNIFF turning the world to scent, a PHOTO for the scrapbook, a PERCH
on a car out of the dog's reach, a STORM night, a job with the RACCOON CREW, four cats on one split screen); a trash can
and the Crow's market; a car that will not stop and the animal control van; and down into the yard at dusk, home by
dark. Every shot picks a clear camera line so no house blocks the cat, and the whole town is drawn out to the horizon.
It plays the first time you press a button on the title (so the sound can start), and from the menu. TAP any button
(or the screen) for the next caption card, then the next shot; HOLD for a moment (a ring fills) to skip the whole film. SETTINGS: music, screen shake, DIFFICULTY (COZY: a car knocks you down instead of running you over, animal
control only ever takes you to the vet, less heat, softer bites; OUTDOOR: as it was; FERAL: harder bites, faster
heat, and what you bring home is worth half again), TEXT SIZE (normal, large, largest:
the whole HUD bigger), MARKERS (standard, or colorblind: the greens that mean home and safe turn sky blue and the
reds that mean danger turn orange), CAMERA (normal, far, close) and CONTROLS (the chart for every keyboard and pad;
keyboard 1's buttons can be changed: pick one, press the new key; RESET puts them back) and SAVE BACKUP (EXPORT
downloads the whole save, scrapbook pictures and badges included, as a file; IMPORT reads one back). A new cat keeps them.

## Play Together (local split screen, 2-4 players)

**Drop in, drop out (the main way to play together).** No lobby needed: whenever you are in the yard, a room or
out on a trip, a friend picks up another controller and presses START (the second keyboard player presses , ;
on the keyboard, Enter works too when player one is on a pad) and their cat jumps in beside yours, right now.
- **At home, split screen, everything for both.** The yard, the house, the Den and Grandpa's shed all split in two,
  each cat with its own camera, its own button prompts and its own controller: talk to the folks, give Will and Erin
  presents, use the scratching post, the stash, the toy box, the market, build the Den, fix the shed, feed and sit
  with Sprout, plant and pick. Where one cat goes in (the cat door, the Den, the shed) the other comes along.
- **Menus in your own half.** A menu (the stash, the skill tree, the market, talking, the Den, the album...) opens
  in the half of whoever opened it and only their controller drives it; the other cat keeps walking and playing in
  its half, with a note saying where its friend is. Messages show once across the middle, not twice.
- **Find each other.** Each cat stands on a ring in its seat color and wears its name tag in the other half. Sit
  close together without moving for a moment and the two cats curl up and purr (+10 XP, once a day).
- **Your own cat.** A friend who presses START at home gets their own pause menu: YOUR CAT changes *their* cat
  (name, coat, collar, girl or boy), remembered for next time, and LEAVE THE COUCH (in place of QUIT) drops them out.
- **Out the gate together.** With a friend in, the gate sends everybody out on a trip for two (team job and all).
  A friend can also jump in mid-trip: the trip becomes a trip together right where you are, next to you. Sprout
  comes along on a trip together, with player one.
- **Dropping out.** Hold START for a second (a bar fills on their half). On a trip, their cat heads home and what it
  carries is banked; you carry on alone, back to one big screen. At home their cat just goes.
- **Home together.** A trip together ends at home, both cats in the yard, ready to go again (from the PLAY TOGETHER
  lobby too).

Four friends round one screen, N64 style. In PLAY TOGETHER every controller is a player: keyboard 1 (Z),
keyboard 2 (the arrows and , . / M N), each gamepad, and the touch buttons each take a seat when their A is
pressed. Each player builds their own cat in their panel (name, coat, collar, boy or girl, turning in 3D
above) and picks **which house it lives at**: Will and Erin's, Marcus's, or any neighbor's (Gas Guy's,
Corbin's, Mama's, lil Bottie's, Ranger's, Scout's, Pip's, the Elder's). Everybody readies up, A, and out you
go: two players side by side (stacked on a tall screen), three or four in quarters (with three, the fourth
quarter is the whole street with everyone on it). Each cat starts on its own porch and goes home on its own
porch (hold still there); its owner knows it by name and feeds it. Other cats show by name in your view,
with an arrow and how far when they are off screen. Messages for everyone show below the two HUDs. A cat that is knocked out can be helped up by another standing next
to it (2 seconds); left 45 seconds, it wakes up at home and its loot is gone. A downed cat can crawl (slowly) and
press A to call for help: the friend's arrow turns red and says how far. Run over (the vet), caught (the shelter),
out cold or home: that cat is done for now, its view follows a friend who is still out, and after a short wait (4
seconds from your porch, 10 out cold, 16 from the vet or the shelter) A sends it **back out** from its own porch while
anyone is still out, until dark. What it lost stays lost; what it banks adds up. When everybody is done at once the trip ends,
with a line for each cat, and A takes everybody home to the yard together. Two cats sitting still side by side groom
each other back to health. Loot and XP go to the one household stash:
it is one street. TEAM JOBS: every party trip one neighbor asks the team for something one cat cannot do alone,
in turn: DISTRACT AND GRAB (Mama: a loose dog is lying on Bean's bunny in Grove Park; nobody can take it while he is
on it, so one cat gets him worked up and leads him off while another grabs it and runs it to Mama's porch), HEAVY
HAUL (Ranger: a sack of birdseed fell off his truck just short of the Grove Park shelter; it is solid, and only moves
while two cats lean on it at once; push it the rest of the way), CORNER THE RAT (Gas Guy: a rat faster than any cat; a swipe on your own only scares it, two cats closing in
at once catch it). A gold arrow on each view points to the job (the bunny, the sack, the rat, then Mama's porch for
whoever has the bunny) when it is off screen. A job is +100 team score, XP and the neighbor's thanks; what the cats bring home adds to it. The
team score shows at the end of each trip and in the lobby. Animal control strikes and the third-strike ending are single player only.

**The same game, together.** Every player gets everything a cat alone gets: the car warning, a knock-down from a car
(not straight to the vet), cars backing out of driveways, getting unstuck, crafted gear, what the wild places do, and
the vet (not the shelter) when caught with the heat low. Every player's view has the solo extras: the car warning, the
arrow to your own porch, what is new in your pack, sniffing, the lost-and-found notes, the camera. Cutscenes play
together, across the whole screen. **Living together:** a new player lives at Will & Erin's too unless they pick
another house. **Play as Louie:** in the lobby, IS A steps GIRL CAT, BOY CAT, LOUIE (one Louie at a time): he looks like
Louie, barks instead of hissing and yowling, and does not climb trees or jump up on things; on a day Louie would get
out, he is out with you instead.

## The loop

- **Your cat.** The first start opens a cat screen: type a name, pick one of eight coats (orange tabby, black,
  grey tabby, tuxedo, calico, white, siamese, brown tabby), one of seven collars, boy or girl. YOUR CAT in the
  pause menu at home changes it. What people say uses the name and the right words ("There she goes").

- **The way out.** Poke about the yard, the house or the den for fifteen seconds without leaving and the way out is
  shown: a soft green ring on the gate (or the door), and an arrow at the screen edge when it is off screen.
- **Home (the yard).** Will, Erin, Louie, Marcus (over the east fence) and the Crow each have a chain of
  three missions (the Crow has four: the last is BIG TOM). The first time you make it home after dark, OPIE the opossum moves in under the porch with
  three of its own (21 total; it plays dead if you run at it). Once someone's own missions are done they keep
  asking small favors (a few of something they like, paid in XP), so there is always a reason to go out:
  a yellow ! is a new mission, a green ! is one ready to hand in, a blue + is a favor. The **scratching post** is the skill tree, the **cardboard box** is the stash,
  the **toy box** is yard decorations, the **gate** goes out.
- **Outside (the neighborhood).** Traced from Will's own map screenshot: the real streets (Fairlook Rd on its
  diagonal, Whisker St, Hollyhock, North Pond, Peppermint, home's street, Cricket, Sardine, Robin, Elderberry,
  Owl, West Grove Dr with its curves, South Grove, Marigold Ave, Tabby, Calico, Mittens, Tuxedo, Sparrow, Shady, Maple, Sandbox),
  Marigold Park, Grove Park, the Fairlook Plaza lot, and about 1,200 buildings standing where they really
  stand. Home is the house under the blue dot, Marcus is the next house east. 1 screenshot pixel = 3.5
  units, so Fairlook Rd is about 20 seconds' run from home. The top of the screen names the street or place you
  are on; the pause screen shows the whole map. What is in the yards and parks (bins, packages, feeders,
  trees, animals) is scattered from a fixed seed. Placed by hand: the drive-thru on Fairlook Rd with the
  Dumpster King's corral, the thrift store's donation bins, dumpsters and alley cats behind Fairlook
  Plaza, the Marigold Park playground, the dog and a junk pile in the south end of Grove Park.
  Search things by holding CLAW. You carry 6 things; when full, picking up something worth more spits out
  the cheapest. Four ways home: HOME, the STORM DRAIN behind Fairlook Plaza, MARIGOLD PARK PATH, the
  CULVERT at the bottom of Grove Park — stand on one and hold still 3.5 s with nothing chasing you.
- **Scale.** One screenshot pixel is 6 game units (it was 3.5, which made every street half as wide as two cars
  and every house barely longer than one). Streets now take two lanes of traffic with room between, houses are
  about two and a half car-lengths, and the cat is a little quicker to make up for the bigger street. Sidewalks
  are trimmed to two steps wide from the curb (the trace drew them as thick as its anti-aliasing).
- **No pixel steps.** The trace is in square cells, so every slanted edge used to be a staircase. The ground now fills
  each step with a triangle of the ground beside it, spanning the whole step, so diagonal streets, lot edges, park
  edges and the creek run straight, and corners where streets meet get a rounded curb. Shop buildings are traced
  round as one outline each and straightened, then stood up as one shape with slanted walls where the building is
  slanted, a flat roof and a parapet.
- **Painted streets and real parking lots.** Every street wide enough for two lanes has a dashed yellow centre
  line (cars keep to their side of it); streets meeting at a crossing get zebra crossings. Shop lots are laid
  out in rows of painted stalls on one grid across town, two facing rows then a driving aisle, with cars nosed
  into some of them (they are solid: hide behind and under them).
- **What the map shows, built out.** Every house, detached garage and shed stands on its own footprint from the
  map and faces the street it is on: door, porch on some, windows front, sides and back, a gable or hip roof, a
  chimney on some, a garage door on about half with a driveway (and sometimes a car) out to the street, a front
  walk and a mailbox. Shop buildings are whole buildings in one colour with grey roofs and roof units. In
  Marigold Park the courts are the real ones from OpenStreetMap: two fenced tennis courts with nets, a
  basketball court with hoops and a pickleball court. The brown patches are playgrounds (swings, slide,
  climber), and the thin path with its fork is a gravel path. In Grove Park the winding trail is traced, the
  small building on the screenshot is really a basketball court, and the open shelter with picnic tables (the
  cat walks under its roof) stands where OpenStreetMap puts it. A real creek runs through Grove Park: the cat
  can wade it (slow, and soaked after), the geese own it, and Erin's glove is by the shelter.
- **The neighbors.** Will's cast from the other games on the shelf live on the street now, each in a real
  house on the map, and keep a day: they walk the sidewalks to work, the parks, the plaza and home (two
  different days, alternating), and talk to each other when they meet.
  GAS GUY (North Coast Knockout; unimpressed since forever) rates passing cars at the drive-thru; his
  hearts are stars. CORBIN (Knockout; can I get a kiss) asks everyone at the plaza and the thrift store.
  MAMA (Knockout; runs on no sleep) pushes Bean's stroller round the block and the playground. LIL BOTTIE
  (Knockout's robot rapper; the feed) is a six-wheeled sidewalk delivery robot: he leaves packages on
  porches near you and, until he likes you, takes any lying about. RANGER (Sprouts / Rootdeep; keeps the
  paths) patrols the parks, with a flashlight after dark. SCOUT (catalogues everything) watches animals at
  the creek and the parks. PIP (a Sprouts town kid) plays at the playgrounds. THE ELDER sits on her porch
  across the street and remembers everything: the cow field where the houses are now, and her husband's pies.
  Walk up and press A to meow at them. Each has three asks (hand things over from your mouth, find a
  lost thing out there, chase something off, walk quietly by the stroller, chase things off where Scout or
  Bottie can see, get three paws of heat for Bottie's feed, touch Ranger's trail markers, let Pip tag you),
  then small favours forever. The last ask of each gives something for the yard; the Elder's gives you
  an OLD BRASS collar, made from her old brooch. Five hearts each: saying hi once a trip and every ask raise them; scratching them
  or making a scene in front of them lowers them. 2 hearts: they stop reporting you. 3: they feed you once
  a trip. 4: their perk (Gas Guy and Corbin stall animal control officers; Mama's MOM VOICE scatters every
  animal when you get hurt near her; Bottie warns you of vans; Ranger's flashlight sends coyotes and dogs
  off; Scout's field glasses put every animal near you on the map; Pip points animal control the wrong way;
  the Elder's porch cools your heat fast).
  On alternating days half of them do a chore at home instead of sitting on the porch: Gas Guy washes his car
  (walk behind him and you get hosed), Corbin plays guitar on the porch, Mama rocks Bean, Bottie charges,
  Ranger grills (and shares a wing), Scout stargazes at night, Pip chalks a picture of you, the Elder waters her
  garden (there is always a dish of tuna by the roses). Meow at them while they are at it.
- **Heat (the wanted level).** Play quiet and nobody cares: sneak, loot, go home. Make a scene where people
  can see it and five paws fill up at the top of the screen. It counts only if somebody saw it: fighting in
  front of people, scratching a person or a leashed dog, taking a porch package, raiding bins or a picnic
  basket with someone watching, hissing at people, or a driver swerving into a crash because of you.
  1 NOTICED: grumps throw shoes, people shout where you went. 2 REPORTED: an animal control van drives to
  where you were last seen. 3 ANIMAL CONTROL: two vans, faster officers who give up later. 4 MANHUNT: a
  police car with a net joins, two officers per van, people come at you with brooms. 5 PEST SQUAD: three
  vans, two police cars, the whole street. Get out of sight (hidden, up a tree, far from the red circle on
  the minimap) and the paws blink while they search, then cool off. Scratching an officer stuns them, at a
  price. Get home with heat on you and it pays MOST WANTED XP.
- **The street kills.** A car, bus or truck going faster than about a third of town speed runs the cat over:
  the run is over, whatever your health (NINE LIVES saves you once). A slow bump takes most of your health;
  bikes hurt. Most drivers see you, brake hard and honk (sometimes swerving into a crash). The ones who will
  not stop have a phone glowing in the windshield. Shoes, brooms and leashed dogs can knock you out too.
- **South of the screenshot, down past the highway.** The street goes on where Will's screenshot stops: about 1,175
  more map rows (the town is 84% bigger) traced from public OpenStreetMap: the real streets with widths by kind, THE
  HIGHWAY (traffic on it runs much faster, and it runs on off the map), a primary road (RIVERBEND RD), the river and
  streams, woods and wetland, shop lots, the park, a gas station, a post office and a school. OSM has only a few
  houses mapped there, so houses are put along the real residential streets at a house's spacing wherever the
  ground is free, each facing its street. Street and place names there are invented too (OWL CREEK DR, KITTEN LN,
  OWL CREEK PARK, RIVERBEND SHOPS, THE GAS STATION...). The new streets join the traced ones at the old edge.
- **Down south: who lives there.** POINTS (North Coast Knockout's eighth fighter, the one who lost his slot to Marcus;
  keeps score of everything) lives by the gas station: he scores passing cars there, refs recess at the school and
  shoots free throws by the overpass. His asks: chase the rats out of the gas station dumpster, let three kids pet
  you at recess, and find his lucky whistle at THE OVERPASS (the yard gets THE HOME SCOREBOARD). Close friends, he
  calls TIMEOUT and the cars near you stop. OLD THORNBACK (the old snapping turtle from Sprouts) sleeps on the
  riverbank: Will came down for one sun shard once, and there were two. His asks: push four bits of litter out of
  the river, chase the raccoons out of the duck nests on his bank, and find the second SUN SHARD downstream past the
  bend (for the yard). Close friends, animals near him leave you be and heat cools fast there. In Play Together
  you can pick Points's house to live at (not the turtle's riverbank).
- **Recess.** Twice a day a bell rings at THE SCHOOL and nine kids pour out with a kickball. They play tag, chase the
  ball and run over to pet you (a purr, health, reputation). A cat can bat the ball too (pounce or dash into it).
  The bell again and they all go back in. A dot on the map shows recess while it is on.
- **Public map detail (OpenStreetMap).** On top of the screenshot trace, public OpenStreetMap geometry adds
  the creek, the woods (dense trees you can hide in), parking lots, park paths, the exact sports courts and
  the shelter. Only shapes are used: no names, no addresses.
- **Traffic and people.** The streets are a road network traced from the map (centre lines, with each street's
  width), and things drive it keeping right and turning at the real crossings. Only what is near the cat exists.
  - **Cars**: a hit knocks the cat flying (more damage the faster). Most drivers brake and honk; about a quarter
    are not looking. Stopped cars are solid.
  - **The bus** keeps to the wide streets. **Bikers** ring a bell; still a hit.
  - **Garbage trucks** stop and empty every can and bin they pass (the crew walks up the driveway). On BIN DAY two
    are out: get to the bins first. Searching a bin as the truck takes it loses it.
  - **Accidents**: now and then a car crashes (or hits a deer, a dog or a boss that ran into the road). The wreck
    sits there smoking, a car's shopping spills on the street to grab, people come to look, traffic stops and goes
    round, and after a few seconds a police car comes with its siren and parks; an officer gets out.
  - **Animal control**: from the third trip a white van with an orange stripe may be out. If it sees you, it stops
    and an officer with a net comes after you. Run, or get up a tree. Caught = the trip ends as CAUGHT and what you
    carried is lost (Will has to fetch you from the shelter).
  - **People on the sidewalks**: walkers (say hi; sometimes drop their lunch), **dog walkers** (the dog lunges and
    bites as far as the leash lets it), joggers (bump you), **kids** (run at you and pick you up to pet you: you
    are held a moment, but it heals a little), **grumps** (SHOO! - it pushes you off and wakes every animal near),
    the **mail carrier** (leaves packages on porches you can search). Fewer people at dusk, almost none at night.
  - **Deer** graze in both parks and bolt when you get close; a third of the time the panic takes them straight
    over you. Headlights and tail lights at night; the minimap shows police, the van, trucks and the bus.
- **More of real life.** Sneaking, the cat slips **under parked cars** (driveways, lots): nothing sees it there.
  The **ice cream truck** plays its tune, pulls over, kids run to it and drop cones: walk over one for +15 health.
  In the morning **sprinklers** tick round in front yards: get caught and you are WET (slower) for 12 seconds.
  Wildlife: a **hawk** circles each park by day, hunting squirrels; after dark **coyotes** come into the parks (the
  one real hunter: fast, strong, cannot climb, keeps away from people) and **owls** sit in the trees. Erin's fourth
  mission is to chase the hawk off (sneak up on it when it lands); OPIE's fourth is a coyote.
- **What kind of day it is** is rolled each time you come home and shown on the gate screen: an ordinary
  day, RAINY DAY (about a third fewer animals out, they see less far, and a dumpster lid does not wake the
  street), BIN DAY (cans and bins hold more), PICNIC IN THE PARK (extra baskets, extra crows), THE DOG GOT
  OUT (he is on Peppermint, Grove Park is unguarded), SHORT DAY (dark comes early, better loot).
- **Indoors.** Places with a roof, drawn cut away like a dollhouse. THE THRIFT STORE on the plaza: the automatic
  door opens when somebody goes in or out (slip in then; shut at night); aisles of shelves, bargain bins, a back room
  of donation boxes, a clerk at the register, two shoppers browsing, and DUCHESS the old store cat, who does not
  share. Taking things where someone can see is shoplifting: heat. THE KITCHEN behind the drive-thru: in through the
  propped-open back door (shut after dark); cooks at the fryers (stand in front of them and you get spattered), prep
  tables, a walk-in fridge full of wings and tuna, and kitchen mice the cooks are glad to see go. Staff who see you do
  a double take, then come for you; if they get you they carry you out and keep the last thing you grabbed. Every
  cat can go in on its own in Play Together: each place keeps running while somebody is in it, and each view says where
  the others are. WILL AND ERIN'S HOUSE: from the yard, in through the cat door. Safe.
  Sit with Will on the couch, visit Louie's bed, and once a day each: look under the couch and knock something off
  the counter (both find something for the stash), eat (WELL FED: +15 health next trip), nap in the sunny window
  (WELL RESTED: an extra pounce next trip).
- **More places inside.** MARCUS'S GARAGE (door up all day: his car, workbench, paint shelf, a mini fridge and his
  betting jar of loose change; Marcus complains, he never throws you out). THE ELDER'S SITTING ROOM (open while she is
  on the porch: photos of old Fairlook Grove to look at, a sewing basket, a candy dish, and her yarn basket by the radiator: a nap, full
  health, once a trip). PIP'S TREEHOUSE (up the ladder in his back yard: the club box, a pile of comics, and his
  binoculars, which mark the nearest buried treasure and any lost pet on your map). THE VET CLINIC: you never go in
  on purpose. Caught by animal control with only a paw or two of heat, they drop you here instead of ending the trip;
  your things are in a bag at the front desk, the back door is the way out. Caught again by a vet tech and Will has
  to come and get you.
- **Weather and seasons.** Three more kinds of day, each with real trouble in it. SNOW DAY (winter months only,
  by the real calendar): the yards are white, the streets plowed; you are slower in the snow and leave paw prints,
  and anyone after you follows them (heat cools slower); braking on snow is about a quarter as good, so a
  driver who sees you can still slide into you, and there are more wrecks. FOGGY MORNING: you see half a block,
  headlights on, drivers spot a cat in the road much later, animals notice you later. HALLOWEEN NIGHT (mostly the
  last week of October): you go out at dusk; trick-or-treaters in sheets, witch hats and pumpkin heads on every
  sidewalk, jack-o'-lanterns on the porches and bowls of cat treats beside some of them (free to take), and a
  black cat gets noticed.
- **The build site.** A new house is going up on an empty lot a fair walk from home (GROVE BUILD CO., the sign
  says), inside a chain-link fence with a gate (you can squeeze under the fence too). It goes up over the trips: a
  slab and rebar, then the frame, then walls in house wrap, then a roof, windows and a SOLD sign. By day three in hard
  hats chase cats off the site, and a skid steer goes round and round, beeping; it does not stop for cats (-35 if it
  hits you). The excavator is parked to one side (you can get up on it). The scaffolding along the frame is a high
  perch. By night the crew goes home and a night watchman walks the fence with his flashlight and his dog. To take: a
  lunchbox (wings, tuna, change, now and then a chicken), a toolbox (shiny screws, a tape measure, a carpenter's
  pencil, the odd key) and the scrap pile; with someone watching, that is stealing.
- **Badges.** Twenty-four little things you have done (out the gate, five paws of heat, knowing every neighbor, the
  second sun shard, weathering a storm, a job with the crew, the lazy river, BRO., a full scrapbook page, site
  inspector, free lunch, not today skid steer...), with a chime and a banner when you earn one, on THE BADGE WALL
  at the back of the scrapbook. They stay earned.
- **Louie got out.** Now and then (from the fourth trip) Louie is loose somewhere in town. You hear him (WOOF, quieter
  the farther off) and the map marks where he last barked; his paw prints lead somewhere. Walk up and he follows you;
  lead him home to the gate. He is a Shiba: a squirrel and he is gone after it, a hiss and he bolts, get too far ahead
  and he wanders off, and on a street a car has to slam on its brakes for him. Take too long and animal control picks
  him up (Will has to go and get him). Bring him home: GOOD BOY.
- **Moving day.** Now and then a family a few streets over is moving out: a box truck at the curb with its back open,
  boxes all over the lawn, two movers going back and forth, and things falling out of what they carry (a snow globe,
  a mixtape...). Take from a box or the truck with a mover watching and it is stealing. Be in the back of the truck
  when they slam it shut at dusk and you go for a ride across town. After they leave, what they left is on the curb.
- **The lost and found board.** A corkboard on Fairlook Plaza covered in notes from strangers: car keys, Nugget the
  hamster, a dragon kite, a retainer, Grandma's TV remote, a signed baseball, a wedding ring down the storm drain, Rex
  the toy dinosaur. Read it and three notes go up for the trip; what they lost is out there (pink on the map). Carry it
  back and pin it on the board: a thank-you note, a couple of coins, a good word around town. All eight: LOST AND FOUND.
- **The wild places.** Twelve cat spots out in the open ground between the streets, where nobody mows, each with
  its own things to search: THE CAT COLONY (cardboard shelters and full bowls; the colony cats let you rest there once a
  trip, full health), THE OLD ORCHARD (fallen apples, an old beehive, squirrels), THE COMMUNITY GARDEN (raised beds, a
  scarecrow, a tool shed nobody locks), THE KIDS' FORT (a platform up an old tree, a tire swing, the club box), THE JUNK
  LOT (a rusty car's glove box, junk piles, a raccoon), THE HOLLOW OAK (the squirrels' savings), THE MUDDY POND (cattails,
  a mud bank where old things wash up, a goose; you come out wet), THE CAMPSITE (a tent, a cooler, a fire still going),
  THE WILDFLOWER MEADOW (butterflies; look under the mossy rock), THE OLD SHED RUINS (an old trunk, and a skunk who was
  here first), THE BIRD TREE (a fallen nest) and THE ROCK PILE (geodes, fossils, an arrowhead). A grey ? on the town
  map until you walk in; then it is named, on the map and at the top of the screen, for good (+40 XP). All twelve: a
  badge.
- **After dark.** When night falls on a trip, six of the wild places change, each with a night-only thing to search and
  rarer finds: fireflies and moonflowers at the MEADOW (moonflower petals, a firefly jar), the RACCOON SWAP MEET at the
  JUNK LOT round a dropped flashlight (watches, earrings, a compass), the owls home in the BIRD TREE (owl pellets: an owl
  feather, a bird skull), the frogs singing at the MUDDY POND and the moon on the water (a moonstone), the campers back at
  the CAMPSITE round a big fire (s'mores, marshmallows), and a rock glowing at the ROCK PILE (a meteorite). The first time
  you see each: +30 XP and a line in the book; a moon on the town map; all six, the AFTER DARK badge.
- **The back yards.** Behind a lot of the houses now: a grill, a clothesline, a veggie patch, a woodpile, a kiddie pool,
  a pile of toys, a trampoline (search under it) or a chicken coop (loud), every one searchable; and lawn chairs, flower
  beds, bird baths, gnomes, hammocks and little sheds just to look at.
- **Six kinds of find.** Everything is FOOD, SOFT, BUILD, TOY, SHINY or CURIO (the stash shows how many of each you
  have), and there are thirty-odd new things out there: apples, honey, hot dogs, eggs, jerky; wool, pillow fluff, a
  flannel shirt, a quilt square, moss; twigs, cardboard, bent nails, a plank, a blue tarp; pine cones, a bouncy ball, a
  toy car, a kazoo, a comic book; sea glass, beads, a foil ball, an old pie-contest medal; a fossil snail, a stone
  arrowhead, an old photo, a brass compass, a geode, a bird skull.
- **The finds book.** The fourth page of the stash (STASH, NOTES, TREASURES, FINDS): every kind of thing in the world,
  a note on each once you have it, and where it turns up even before you do. The first time something comes home it is
  researched (+12 XP each). Research every find of one kind and you get a collar in its colour (PICNIC, COTTON, BRICK,
  CONFETTI, SILVER, COMPASS).
- **The Den.** A cardboard fort in the corner of the yard with six rooms, each built up three times (5, 10, then 16
  finds) from one kind of find, and each shows up beside the fort as you build it: the PANTRY (food: +8 health a level),
  the NEST (soft: sneak and hold still out there and you nap, healing), the WORKBENCH (build: carry one more a level),
  the TOY CHEST (toys: search 10% faster a level), the SHINY SHELF (shiny: the Crow pays 10% more a level) and the
  CURIO CABINET (curios: two buried things a level marked when you head out, and a treasure at the top level). It
  spends your cheapest finds first and never what a skill or an open mission still needs.
- **Inside the Den.** Walk in through the cardboard door: six corners, one for each room, each empty until you build
  it and filling up as you do (cans on the pantry shelf, a big soft nest, a workbench, a toy chest, a shiny shelf, a
  glass curio cabinet; a gold sparkle when a room is all built). Walk up to a corner to build it; the workbench opens
  the WORKSHOP. Built, the PANTRY gives you a snack (well fed next trip) and the NEST a nap (well rested), once a day.
- **Decorating the Den.** The decor chest by the den door: seven wallpapers (cardboard, mint stripes, sunny, brick,
  starry night, toy blocks, mossy) and six rugs (red, blue, green, rainbow, gold, plaid). Left/right puts them up on
  the walls to look at before you buy; each past the first costs four (wallpaper) or three (rug) finds of one kind.
  Anything from the toy box can go inside instead of the yard: pick it, walk to the spot, set it down. It still counts
  for comfort.
- **Grandpa Joe's shed (the hook).** The first time you come home from a trip, Will tells you about the old shed in
  the yard: Grandpa Joe's, padlocked since he passed, and something in there scratches. The key is out by the
  playground bench in Grove Park (a gold arrow and a square on the map point to it). Bring it home and the shed opens.
- **Sprout.** Behind the crate is a kitten, all fur and fright. He goes HIDING, PEEKING, CURIOUS, FRIEND, BUDDY as he
  learns to trust you: sit near him quietly (sneak, or just hold still), feed him from his bowl and, once he peeks out,
  play with him, a little each day. At FRIEND he follows you round the yard. At BUDDY he comes on trips (solo): he
  follows you, carries one thing (+1 pack), sniffs out a good bin now and then and marks it, runs to you when something
  big is after you, and waits outside the rooms you go into. At the gate, the support button leaves him home.
- **Fixing the shed.** Three junk piles to dig through (finds, and a journal page each), and four broken things to fix
  with exact finds: Grandpa's WORKBENCH (tinker: turn two finds you have plenty of into one better one of the same
  kind), the PLANTERS (three pots in the yard: plant an apple, berries, a carrot or catnip, and pick it a few days
  later; catnip makes you fast for the first minute and a half of the next trip), the RADIO (once a day, retune what
  kind of day it is, though not on a special day) and the LAMP (light, and Sprout warms to you half again as fast).
- **Grandpa's journal.** Six pages about Grandpa Joe and his cat, Captain. Three are in the shed; the other three are
  out in the town (by the creek, in the culvert, up the creek), each one pointed to by the page before. Read them all
  and Grandpa's trunk opens: CAPTAIN's collar, and his story.
- **Will and Erin.** In the house, give each of them a present from the stash once a day. Will loves shiny things and
  anything you could build with, Erin soft things and curios (a dead mouse is a present too, and they will tell you
  what they think). Five hearts each: at two, Erin's dinners fill you up more and sitting with Will is worth a little
  XP; at four, Erin slips you something from her garden and Will tosses you a toy; at five each, a family portrait and
  the HOMEBODY collar. The house is lighter now, warm afternoon light.
- **The trophy shelf.** In the house, on the open floor by the kitchen: every rare find you have brought home turns
  slowly on it. Look at it for the count and the best one.
- **Souvenirs.** Every wild place you find leaves something by the yard fence: a shelter box, an apple crate, a
  watering can, a tire, a hubcap, a big acorn, a cattail pot, a camp chair, a flower pot, an old sign, a nest, a geode.
- **The workshop.** The Den's second tab (left/right): make things from the exact finds you bring home. For the next
  trip (packed at the gate, used up on the way, one of each at a time): a SNACK PACK (hot dog, cheese rind, two apples;
  eaten on its own when your health runs low, +30), a TARP CAPE (tarp, string; rain, puddles, sprinklers and the creek
  never get you wet), a CARDBOARD DECOY (cardboard, twigs; hurt and cornered, you drop it and whatever is after you goes
  for it), a FOIL LURE (foil, string, a feather; animal control or the police get hold of you and chase the shine
  instead, once) and a LUCKY KAZOO (kazoo, cork; heat cools twice as fast once nobody can see you). For good: a MOSS
  BED and a QUILT HAMMOCK for the yard, the LUCKY COMPASS (every wild place on your town map, found or not) and a
  SIDECAR SATCHEL (carry one more). The finds book says what each thing makes.
- **A closer look.** Lawns have soft patches, bare spots and mowing stripes; sidewalks have slab joints and a pale
  curb; roads are patched; parks have fallen leaves and wildflowers, and grass tufts line the walks. Houses have
  corner trim, a ridge cap, a porch light, and (house by house) shutters, window boxes, and shrubs and flowers along the
  front. Trees come as round maples, birches, tall poplars, blossom trees and a few turning early; bushes vary and
  some flower. 
- **Cars and the title.** Cars come in four shapes (sedan, hatchback, pickup, SUV) with sloped windshields, round
  wheels and hubcaps, grilles, bumpers and mirrors, parked and moving; after dark their headlights and tail lights
  glow. The title is golden hour in the yard with dust in the air, and the logo has cat ears on its O and a paw print.
- **The map, drawn.** The town map is a storybook map now, five times sharper: cream streets inked in, warm roofs with
  a shadow, every real tree drawn, rippled water, a compass rose. Where you have never been is under parchment (the
  streets show faintly), on the big map and the corner map, and clears as you explore; the legend says how much of
  Fairlook Grove you have seen. Found wild places are little drawings.
- **From the blind playtest.** A car about to hit you honks, and a red ! over the cat points at it. A car that hits you
  knocks you flying and takes about half your health; only with low health (or a car at full speed when you are
  already hurt) is it a run-over. A HOME arrow always points at your own gate with the distance, as well as the arrow
  to the nearest way home. The first-trip tip shrinks to a line at the bottom after a few seconds. Long messages wrap
  clear of the corner map. The end screen says A: GO ON. On the cat screen, left/right on the name row picks a name
  (for a controller). Settings move one row a press (they jumped four). Louie keeps off the gate. A talk that just
  ended does not reopen. Neighbors stand still when you are close, and you can meow from further. A cat stuck
  against something wriggles free. Cutscenes skip on a tap anywhere on a phone, and town pieces build a few at a
  time so a camera jump never stalls.
- **Driveways and animals with sense.** Now and then a car near you backs out of its driveway: white reverse lights,
  a beep-beep, slowly out to the street, then it drives off; its back end is the dangerous end, and the car warning
  works on it. Animals keep out of the road: a dog chasing you stops at the curb and barks (only a bolting deer runs
  across). Each loose dog has a nature: some guard their patch, some are scared of cats and back away yapping (and
  only fight if hit). Some birds are calm (busy pecking, they notice you later) and some skittish (they go when you
  walk up). Sneak close and pounce on one on the ground: it gets away, you get a mouthful of feathers.
- **Phone screen, tails, side swipes.** Only the front of a car hits you; one brushing past or sliding sideways on
  snow just shoves you aside. On phones the corner map is smaller and clear of the buttons, the HUD is smaller in
  portrait, POUNCE and YOWL only show on screen while they recharge (the buttons are right there), and long messages
  wrap in one wide box. The cat has a long tail that sweeps out behind and curls up at a white tip (it shows from
  above now), and Louie has a proper curled Shiba tail over his back.
- **Lighter on phones.** The looks pass had nearly doubled the 3D data the intro builds (about 100 MB of vertex data
  against 44 MB before), enough to stall a phone's browser. Sidewalk joints and curbs are gone, lawn patches, trees
  and house fronts are lighter, houses far behind the camera give their memory back, and on phones and tablets the
  intro and cutscenes draw less of the town at once (about 52 MB in the intro now).
- **Little cutscenes.** A few seconds, letterboxed, with the camera somewhere it never goes in play, and a line or
  two; play waits, and any button (or a tap) skips. They come at key moments, some always and some now and then:
  finding a wild place (a slow circle round it) or a night spot, digging up a treasure, night falling (the first time
  always), animal control turning up near you, a storm rolling in, a morning look over the street as you head out,
  and coming home with five things or more (Erin, Will or Louie has something to say). Solo only, never during the
  first-trip tips; Settings has CUTSCENES ON/OFF.
- **Learning as you go.** Erin or the Crow says one line the first time something comes up, and never again: a
  never-seen find in your mouth (the finds book), a full pack, your first wild place, the six kinds of find, having
  enough to build a den room, having enough to make something at the workbench, your first time inside the den. Never
  during the first-trip tips or Play Together. Nothing points you at places you have not found.
- **A clearer screen.** Out on a trip, each thing you carry has a coloured line for its kind and a white dot if it is
  new to you; searching with a full pack warns that what you find will land on the ground. In the yard, a small sign
  over every station (SKILLS, STASH, TOY BOX, MARKET, DEN, GATE, HOUSE). Every menu has the same bottom row: what
  the buttons do on the left, BACK on the right, and the same tap-to-pick, tap-again-to-choose (the Crow's market
  too).
- **Checkup day.** Now and then the trip starts at the vet: Will carried you there. Wait by him (the techs leave a calm
  cat alone) while two dogs across the waiting room bark (too close and one lunges), then sit still on the exam spot
  for a clean bill of health, full health and a treat (GOOD PATIENT). Or wander off and a tech carries you to the exam
  table anyway, or slip out the back before your turn (ESCAPE ARTIST). Out the back, the trip goes on from there.
- **Smell vision.** Hold SNIFF (C, a pad's X, the SNIFF button on a phone; a quick tap is still a snare if you have
  learned it) and the world goes dim and violet while scents glow: GREEN prey and the trails they just left, RED
  danger (dogs, coyotes, the officer with the net, the van), GOLD something buried rising from the ground (sniff near
  it and the mound comes up), PINK lost things, ORANGE Louie's whole trail when he is out. Half speed while you sniff.
- **Cat's-eye dreams.** Nap in the sunny window at home and you dream, three dreams in turn: THE YARN CANYON (dodge
  giant rolling yarn, it bounces you and never hurts, and gather fish crackers: carry one more thing next trip), THE
  TUNA MOON (low gravity, POUNCE is a huge floaty leap, some stars only come down to a cat in the air: a little
  faster next trip) and THE RED DOT (a living room the size of a park; catch the dot five times: one more pounce next
  trip). Do well enough and you wake with the perk (SWEET DREAMS); either way you wake up in the window, warm.
- **The Crow's market.** The Crow keeps a stall in the corner of the yard. He buys what is in your stash for SHINIES:
  what a thing is worth, two and a half times that for the three things he WANTS this week (they change every few
  trips, and the gate screen shows them), and CLEAR OUT JUNK sells the cheap duplicates and keeps one of each. He sells
  collars you can only get here (gold bell, starry night, crow feather), yard pieces (a bird bath, a tall cat tower,
  string lights), things for the next trip only (a bigger satchel: two more to carry; a lucky bell: heat cools twice
  as fast; a map scrap: the three best buried things marked), and things for good (a sewn pouch: one more to carry,
  once; a seed of knowing: one more skill point, dearer every time).
- **The collar cam and the scrapbook.** Lil Bottie lends you a collar cam the next time you talk to him. SELECT (Q,
  a pad's Back button, the CAM button on a phone) looks through it: the view swings out to where you are facing and
  the viewfinder names what is in the frame and whether it is NEW; A snaps (twelve shots a trip); B or SELECT puts it
  away. A flash at night makes whatever is close in the frame jump. Every new kind of animal, every neighbor, the
  street's vehicles and MOMENTS (lightning over the street, the raccoon crew on a job, recess, the pool party, a car
  under the overpass, a branch on a car, the lazy river, Old Thornback awake, the Dumpster King, a wreck, a sunset)
  go in THE SCRAPBOOK with the real picture, a little copy of the screen, and the trip it was taken on. SELECT on
  the pause screen opens it. Eight animals and Scout puts your photos in his field guide (a scrapbook stand for the
  yard); three moments and Bottie's feed makes you a little bit famous.
- **Marcus Waterworks.** "A lazy river. Around the WHOLE valley." He never got the valley; he has his back yard.
  Marcus is out back next door on every trip now, building it, and it grows with his three asks: THE SEALS (five
  rubber bands, and the trench fills), THE IMPELLER (it washed down the storm drain to the culvert; bring it and the
  river flows, with flamingo floaties going round), THE SLIDE (six bottle caps, "they are bolts now", for a
  waterslide off the garage roof, and a flamingo floatie for your yard). Step in and the current takes you round; get
  on a floatie and it carries you, dry. Or open his VALVE: the river drains into the street, whatever was in his
  garage washes out onto the sidewalk, and Marcus says BRO (once a trip). The trip after the slide is the POOL PARTY:
  the whole street is in his back yard, Bottie DJs, people toss the cat wings, and everyone likes you more for
  coming. Close friends with Marcus: HYDRO JET, anything chasing you near his yard gets the hose.
- **Storm night.** Some rainy days are a storm (more often from spring to autumn): you go out late and it gets
  worse. Everything a rainy day does, plus lightning (the sky goes white, the thunder comes after; close thunder
  sends every animal near you running); a bang from the transformer and THE POWER GOES OUT (street lamps and
  windows dark, candles in a few windows); puddles that grow along the curbs (wet paws, and a car through one
  throws a wave over you); the storm drain roars and pulls a cat toward it, and too close it hurts; and the wind
  brings branches down on parked cars (a creak and a shadow first, then the crash and the car alarm: do not be
  under it). The animals hole up on porches and under cars, people stay in, and every neighbor stays home: any
  of them who likes you (or the one you live with) takes you in, with a towel, a full meal, dry fur and nobody
  looking for you.
- **Night heists.** After dark a raccoon crew (BANDIT, MASK and LITTLE MASK) plans a job near you: the
  drive-thru dumpster, the thrift store's back door or the gas station's back room. They wait round the corner
  (on the map). Walk up and they go in. Pick your part: stand on the LOOKOUT mark and when the night clerk comes
  out with his flashlight, HISS (or yowl) and the crew freezes (frozen raccoons in the dark are just trash bags);
  or go IN with them and the lid comes open more than twice as fast, but when their lookout says PSST it is you
  who has to sneak or hide. Seen: BUSTED, the crew scatters, and a cat in the light gets the blame. Done: the
  crew splits the take at your feet. In Play Together it is a two-cat job.
- **The Crow's tip.** Once the Crow trusts you (his first ask done), the gate screen offers his tip for one shiny
  thing from the stash (a key, spoon, tag or ring; C / X / the TIP button). Out there he marks the four richest
  untouched spots far out of town in gold on the map, and points out a lost cat.
- **More to find.** New finds: loose change, marbles, shiny buttons, hair ties, odd socks, a toy mouse, sunglasses,
  earrings and wristwatches. New places to look, where things really end up: LITTLE FREE LIBRARIES (the book box
  on a post in some front yards), STORM DRAINS on the curbs (what washes down: change, keys, now and then a ring),
  COMPOST BINS in back yards, SANDBOXES at the playgrounds (what kids lose), and on YARD SALE DAY the tables on the
  lawns, full of good stuff with the sellers sitting right there (take from one while they watch and it is heat).
- **Buried things.** A dozen things are buried somewhere different every trip. Nothing shows from afar: walk right
  over one, or sneak near and you smell it (scent drifts up from the ground), and a little mound appears. Hold A to
  dig.
- **The treasures.** Fifteen one-of-a-kind things buried at fixed places around town, each with a hint on the
  TREASURES page of the stash (pick one for its hint): THE ELDER'S DINNER BELL in her roses, ERIN'S GRANDMA'S RING,
  LOUIE'S PUPPY TAG, MARCUS'S LUCKY DICE over his back fence, WILL'S FIRST PHONE down a drain, BOTTIE'S FIRST MIC, A
  FIVE-STAR REVIEW (Gas Guy's, buried out of shame), CORBIN'S FIRST LOVE LETTER, SCOUT'S LOST LENS, THE CROW'S FIRST
  KEY, A MESSAGE IN A BOTTLE, A 1987 BASEBALL CARD, THE GOLDEN TENNIS BALL, A SPROUT SEED (it glows; it is not from
  here) and THE ROOTSTONE under the Dumpster King's hoard. They smell stronger than ordinary buried things. Get one
  home and it is on the shelf for good; get knocked out carrying it and it goes back where it was. Sets of five:
  THE FAMILY SET (carry one more thing), THE NEIGHBORS SET (every neighbor likes you more), THE OLD STREET SET (+10
  health). All fifteen: THE TREASURE SHELF for the yard. The Crow's tip now points at one of them too.
- **The farther from home, the better the loot.** Bins on your own street are picked over: mostly bottle
  caps and string. Out past about 500 units the chance of good things climbs, and at the far edges (the
  plaza, the drive-thru) a bin also gives an extra thing more often. Risk is the price: further means more
  animals between you and the way home.
- **Trees.** POUNCE next to a tree climbs it (on touch the button says CLIMB); the cat sits on top of the
  crown. Dogs, geese, skunks and the bosses wait at the bottom, then get bored and wander off (and ignore you
  for a few seconds after). Alley cats and raccoons climb up after you; crows still dive. POUNCE again to jump down.
- **Finding the way.** Animals chasing you walk a distance map spread from the cat over the walkable ground,
  so they come around houses and fences instead of pushing into them.
- **What a cat can do.** HIGH JUMP: POUNCE facing a parked car, a fence or a dumpster right beside you and you jump up
  on top (dogs and coyotes cannot reach you there; raccoons and alley cats can follow, as up a tree); POUNCE again to
  jump off any way you like, or just lean one way for a moment and hop off that side; over a fence is how you get into
  the next yard. Walking into the edge of a trunk or a post, the cat eases round it instead of stopping dead. SQUEEZE: sneaking, a cat fits under
  fences (and parked cars). YOWL: hold B for a long awful yowl; every animal near you runs or freezes and the birds go
  up, but people hear it too (once every 20 seconds). THE MOUTH: some prizes are too big for the collar (a rotisserie
  chicken from the kitchen fridge, a whole baguette from a picnic basket, a giant plush from the thrift store or a
  yard sale, a whole fish from the creek): you carry one in your mouth, slowly, with no pouncing, and a hit makes you
  drop it. Get it home for big value. Sounds: footsteps that know grass, road, snow, water and floors; engines that
  rise as a car comes near; a purr when somebody holds you, when two cats groom, in the Elder's yarn basket; a chime on the
  thrift store door.
- **Voices and barks.** Everybody who talks has a little chiptune voice, a blip per syllable pitched from the
  letters, so the same line always sounds the same: Gas Guy low and flat, Pip high, Bottie a square-wave robot,
  the Elder soft, Old Thornback very, very low; people on the street by type (kids high, the grump low). Animals
  sound off when they notice you and now and then on their own: geese honk, crows caw, dogs bark, owls hoot,
  raccoons chitter, squirrels chatter, the coyote howls, the hawk screams, all quieter the farther away.
- **On a phone.** Bigger buttons that each catch a touch a little outside their edge; START and CAM sit under the
  health panel, clear of the corner map; when there is a car, fence or dumpster to jump up on right beside you, POUNCE
  lights up as JUMP UP and the spot is marked on the ground (on every screen, not only phones); and the camera looks
  ahead less and follows more gently, so it swings less on a small screen.
- **How the cat moves.** The tail flicks now and then (fast twitches when you are sneaking up on something); left alone
  the cat sits, then settles into a loaf with its tail wrapped round, and after a long loaf gets up for a big
  stretch, front end down and back end up, and settles again. A nap in the sunny window or the Elder's yarn basket ends in a
  stretch too. Ears go flat back when the heat is up (3 paws or more), when it hisses and when it is hurt. Jumping
  onto a car, a fence or a dumpster (or up a tree) goes in a real arc, reaching up and landing on the front paws, and
  so does jumping back down.
- **Living with the animals.** Like real animals, almost nothing out there wants a fight with a cat. They notice
  you (a ? over them), and then: squirrels and raccoons keep their distance; deer graze and bolt away; birds
  (crows, the hawk, owls) never come for you: walk up and they fly off, sneak up and you might get a swipe in,
  which chases them off. Territorial ones warn you off their patch first: alley cats hiss, geese honk, the loose
  dog barks, the Dumpster King growls over his hoard, BIG TOM hisses across Fairlook Plaza. Walk on and they let
  you; stay, and they fight (a ! over them). Skunks mind their business until you get close: then they turn,
  stamp and spray (the cloud stings and slows you, and for 22 seconds you STINK: animals notice you from almost
  twice as far, and bushes stop hiding you). Hit anything and it fights back for a while, then runs for it when
  it is losing; its friends nearby may join in. Chasing one off still counts for the asks. After dark raccoons
  come out for the bins: they empty them before you can, and fight you for the one they are at. The coyote is
  the only thing that hunts you, after dark, in the open, away from people. The real dangers are cars, people
  and animal control. BIG TOM still LEAPS across the lot once you have pushed him to it (a long red strip shows
  where), and he and the King call for help at half health. A boss's health bar shows along the bottom.
- **Being a good cat.** The other side of heat. Mice live by the garages, sheds and bins, rats behind the
  dumpsters: they bolt when you walk at them, so stalk (sneak) and pounce. A catch goes in your mouth (MOUSE, RAT:
  worth something, and Louie, OPIE, Scout and Ranger take them as favours) and people are glad of it: catch one
  where someone can see and the street cheers. Lost pets go missing (some trips, from the third on): a name, and a
  dotted circle on the minimap where it was last seen. It hides in a bush or under a car and mews when you are
  near; find it and it follows you; walk it to its house (marked once it is with you) for a reward on the porch.
  A fight, a hit or 2 paws of heat and it panics and hides again. All of this is your REPUTATION (0-100, on the
  gate screen and the end screen): kids picking you up, catches, lost pets home. Scenes cost it. 20 THE
  NEIGHBORHOOD CAT; 40 A GOOD CAT: grumps stop throwing shoes, walkers hand you food; 70 EVERYBODY'S CAT: once,
  caught with 3+ paws, the whole street vouches for you and there is no strike (costs 40). Heat builds slower on a
  cat people like (up to half as fast).
- **The record.** Be a bad cat and animal control remembers. Caught with 1 or 2 paws of heat: a warning, and Will
  picks you up from the shelter. Caught with 3 or more: a STRIKE. Strike 2 is the final warning, and Will pays a
  fine (half of everything in the stash). Strike 3: they keep the cat, for good. Will and Erin bring home a new
  cat (back to the cat screen, level 1, empty stash and skills); the yard, its decorations, the neighbors and
  their friendships stay, and the yard gets a stone for the cat that is gone. Three clean trips home in a row
  (under 2 paws) take a strike off. The record shows on the gate screen and next to the paws.
- **Field notes.** The stash has a second page: every animal you have met, how many you have beaten, and a
  line about each; plus everything you have brought home and your best haul.
- **After dark** house windows light up along the streets.
- **The streets, told apart.** Every street runs down its real centre line (OpenStreetMap), as wide as its kind:
  the **main road** is four lanes of dark asphalt with a double yellow line, white lane dashes, edge lines and zebra
  crossings; **avenues** (the through streets) have a double yellow line; **side streets** are narrower and paler,
  no lines, with a stop bar where they meet a bigger street. A sidewalk two steps wide runs along both sides. Every
  house faces its own street. The real shops, churches, schools, gas stations and the post office stand where they
  really are, with invented names (a storefront in the shop's colours, a sign, a steeple, a gas canopy and pumps, a
  flagpole); walk up to one and its name shows. The town map colours the main road orange, avenues yellow and side
  streets cream, writes each street's name along it, gives every house its own roof colour, and marks the shops.
- **The north side of the main road.** The town now runs north across the main road: the shops, lots and side streets
  on its north side, built from OpenStreetMap, and the main road right across to the east edge. Past them is the town
  limit: a backyard fence (the cat cannot get by) with a thick line of trees behind it; the side streets that go on
  north in real life (the avenue past the plaza among them) stop there. On the town map, past the limit is blank
  parchment behind a dashed TOWN LIMIT line.
- **Life in the yards.** Back yards have things to do and find (hold CLAW): a sunny spot on the deck (a nap puts
  health back), catnip in the garden bed (roll in it: the zoomies), a mouse hole in the vegetable patch, a patio table to
  knock things off (loud), scraps under the grill, toys in the grass, a long drink at the bird bath or kiddie pool.
  Some front yards have a dog on a chain (it comes as far as its chain); some back yards with a doghouse have a dog
  loose behind the fence. People do yard work: mowing (the mower hurts), raking (the leaf pile hides you, with things in
  it), watering (they hose you out of the tulips), leaf-blowing (it blows you off your feet). Delivery trucks pull up and
  leave packages on porches. Someone kind (a green mark over them) comes up slowly and waits: sit by them and they read
  your tag and carry you home, everything you carry included. Rarely, mostly at dusk, someone in a dark hoodie with a pet
  carrier puts down a treat: eat it, or turn your back on them close up, and they grab you; mash CLAW, POUNCE or HISS to
  wriggle free before they reach their car, or the trip is over and what you carried is gone.
- **Getting about.** The cat speeds up and settles quickly (a short run-up, a short slide, quick pivots; an analog stick
  pushed a little walks slow). Walk into a fence, or anything small and low, and the cat hops straight over if there
  is room to land; sneak into a fence and it squeezes under, quietly. POUNCE at a fence to get up on it: the stick walks
  the cat along the top and round its corners onto the next run (it waits at a corner until you steer along the next
  one), and pushing off to one side hops down that side. A car roof or a dumpster lid is a little deck to walk about on.
  Louie (a dog) does none of it. Two yards side by side share one fence. For new content, everything goes through
  `TRAV` (src/move.js): `TRAV.perches` (places to jump up to, with a line or a rectangle to walk on), `TRAV.vault` (what
  gets hopped; or mark a solid `.vault` / `.noVault`), and `TRAV.onVault` / `TRAV.onPerch` hooks.
- **The desktop HUD keeps to the edges.** On a desktop screen the HUD holds to about two pixels a unit, so a bigger
  window shows more of the world rather than a bigger HUD (touch screens keep theirs sized for a thumb). That is only out
  walking: the menus keep their usual size, and their hint lines sit inside the panel, never on its border. Health, the
  pack and the three cooldowns (POUNCE, YOWL, HISS) share one panel top left, with what is going on with you (carrying,
  sneaking, wet, stinky...) in a short column under it; the map and the clock top right; heat, the place name and
  messages across the top; prompts, search and going-home bars along the bottom edge. Low health reddens the edges of
  the screen, not the middle. Nothing the HUD draws sits on the ground round the cat.
- **Junctions, designed.** Streets are joined through their bends into whole runs (src/junctions.js), so lines, curbs
  and sidewalks run unbroken, and each run takes the width of its kind. Every junction is designed from the streets
  coming in: between each pair, a curb rounding the corner (or carrying straight on, on the far side of a T), the
  sidewalk filling the corner, one piece of asphalt across the middle, a zebra crossing on each way in just back from
  the corners and a stop bar where a smaller street meets a bigger one. A street the trace stopped just short of a
  junction, or against the side of another, is joined in as a proper T instead of getting a turnaround. The ground
  grid under every street is redrawn to match: asphalt out to the curb, and the trace's lumps given back to the ground.
- **Parking lots, laid out.** Each lot is cleaned into one patch and laid out on its own (src/lots.js): double rows of
  stalls with an aisle between, in whichever direction fits best, clear of the shop doors and of the driveways in
  from the road; a wheel stop in every stall, a planted island at each end of a row with a lot light on every other
  one, and parked cars spread across all the lots. Each lot is then trimmed to what it is for (its rows and aisles, an
  apron along the walls of its buildings, where it meets the street); the trace's ragged edges go back to lawn. Where a lot meets the main road or an avenue, the curb drops for
  a driveway. Round the back of each store: a dumpster pad behind a wooden screen, a stack of pallets to hop on, and a
  drum. `M.lots`, `M.lotDrives` and `M.storeBacks` hold them all.
- **The main road's stores.** Every traced shop building is rebuilt as a designed store (src/stores.js): its outline
  fitted with clean rectangles, a front facing its street or lot, a plinth, a parapet and a roof deck with AC units, a
  hatch and a vent. Its front is split into bays, one per business: glass, a door with lights either side, an OPEN
  sign, a striped or plain awning in the shop's colour and a sign band with the name. Garages and storage get roll-up
  doors instead, offices and trades fill the buildings off the big roads, and each kind has a touch of its own (the
  bank's columns and ATM, the salon's pole, the laundromat's dryers). Out front: a pad, a doormat, two planters, a walk
  to the street or lot (laid round on foot if the door faces lawn), and a cart corral at the grocery. Round the back:
  a service door, a light, a downspout and a ladder. For kitty features each store is a record in `STORES` (and
  `M.stores`): `{x,y,w,h,ht,face,bays:[{kind,name,door,awning:{rect,h},rect}],back,ladder,roof:{rect,h}}`, and the
  awnings (from the pad) and the roof (from the ladder) are already perches through `TRAV`.
- **Smooth streets.** On top of the ground's 6-unit grid, each street is laid down along its own smoothed centre line:
  a raised curb and a sidewalk each side (the grid's own sidewalk only shows at street corners), a strip of asphalt
  along the curb so the edge never steps, and painted lines as continuous strips that stop short of every junction.
  Dead ends with a turnaround get a filled, round one with its curb and sidewalk all round, centred on the street's
  end. A street that reaches the side of the map runs on past it, out of sight, instead of stopping dead at the edge.
- **Back yards.** About two thirds of the houses have a back yard of their own, out to the property line (halfway to
  the house behind, or to the street, lot or park): often a fence (wood privacy, white picket or chain link) with a side
  gate, a patio or deck off the back with a table and umbrella or a grill and chairs, and one or two of: a shed, a swing
  set, a trampoline, an above-ground pool, raised beds, a sandbox, a doghouse, a fire pit, a clothesline, a playhouse,
  a kiddie pool, a hammock, compost bins, a bird bath, a vegetable patch, bushes. Fences are perches: jump up and over;
  the gate is the way in for anything that cannot jump (Louie). No yard is fenced round a pet's bowl.
  Checked yard by yard (test/backyards.js): no two yards overlap; every fence runs on open lawn (no house, street,
  sidewalk, tree or shed in its way), meets the back corners of its house and crosses no other fence; every fenced yard
  opens onto open ground and can be walked into from home (a yard that could not is left unfenced); and what is in a
  yard sits inside it, clear of the rest.
- **The highway, in its cut.** The highway runs below the town in a cut with concrete walls and a steel guard rail
  along the top: a cat cannot get down onto it. The north-south street (Whisker St) crosses over it on a bridge with
  a concrete parapet each side (so does the diagonal street that crosses beside it); the fast lanes rush by
  underneath, and nothing down there can hit you. Up on the bridge is THE OVERPASS (heat cools fast there; Points's
  whistle is lost up by it).
- **Streets that reach the edge.** Street ends the data stopped short of (the highway's east end, a few side streets
  at the west edge) run on to the map's side; the street fronts of the north and south strips have houses along them.
- **Landmarks up close.** Every shop has a sign standing on its roof and a stripe along the roof's front edge, so it
  reads from above and from behind. The school is brick with a slate roof, rows of windows, a canopy over the doors,
  its sign out by the street, a yellow bus at the curb and a playground out back. The church is stone with a dark
  roof, its steeple over the front door, coloured windows and a sign board by the street. Every other shop building
  on the main road and the avenues gets a business of its own (invented): a laundromat, a hardware store, a diner...
- **Knocked out** = everything you were carrying stays out there. XP from fights is kept.
- **Day → dusk (2:30) → night (4:30).** After dark raccoons come out to work the bins, more every minute. Coming home after dark is one of Louie's missions.
- **Sneak** halves how far they notice you; in a bush while sneaking you are hidden. Clawing something
  that has not seen you is an AMBUSH (x2, x4 with the skill).
- **Skill tree** (a point per level, some steps also cost something you bring home):
  CLAW — Sharp Claws, Pounce Strike, Hiss, Razor Claws, Nine Lives ·
  PAW — Soft Paws, Ambush, Quick Feet, Double Pounce, Shadow ·
  WHISKER — Deep Pockets, Rope Trap, Keen Nose, Trapper, Pack Rat.
- **Decorations.** Five are made from loot; eighteen are given for finishing missions. Each one out in the
  yard is +2 health ("comfort"). Pick one in the toy box,
  walk to where it goes, press CLAW. One of each; placing again moves it.

## How it is built

```
src/shell.html   the page and touch buttons (Rootdeep 64's shell, relabelled)
src/data.js      loot, containers, animals, cat numbers, skill tree, missions + all dialogue, decorations
src/world.js     the two maps (yard, city): boxes you bump into, things to search, spawns, draw steps
src/game.js      rules: save, missions, the cat, fighting, animal AI, the trip, night, menus
src/models.js    meshes: cast, animals, props, decorations; bakes each map into ground + scenery
src/scenes.js    camera and 3D drawing
src/traffic.js   cars, buses, trucks, bikes, police, people, accidents on the traced road network
src/heat.js      heat (wanted level), deadly traffic, people who fight back
src/menu.js      the splash, title, main menu, settings, credits and the Play Together lobby
src/teamjobs.js  Play Together team jobs and the team score
src/couch.js     Play Together: players, split screen, per-cat state, revives, the party end screen
src/mapext.js    (generated) the strip south of the screenshot, from OpenStreetMap
src/abilities.js high jumps onto cars and fences, squeezing under fences, the yowl, carrying big prizes, sounds
src/indoors.js   the thrift store, the kitchen, their doors and staff; Will and Erin's house
src/loot.js      new finds and places to look, yard sales, buried things, the fifteen treasures and their sets
src/weather.js   snow, fog, Halloween, the calendar, paw prints, the Crow's tip
src/goodcat.js   mice and rats, reputation, lost pets
src/neighbors.js the neighbors: who they are, their houses, days, talk, asks, friendship, looks
src/south.js     down south: Points, Old Thornback, recess, the overpass, the river and gas station asks
src/storm.js     storm night: lightning, the power cut, flooding, falling branches, shelter
src/heists.js    the raccoon crew's night jobs: lookout or lead, the night clerk
src/voices.js    chiptune voices for everyone who talks, the animals' calls, and the second music pass
src/waterworks.js Marcus Waterworks: the build, the lazy river, the valve, the pool party
src/photo.js     the collar cam, what counts as a photo, the scrapbook, the phone's CAM and JUMP UP
src/construction.js the build site: the lot, the crew, the skid steer, the watchman, the stages
src/ach.js       the badges and the badge wall
src/townmap.js   THE TOWN MAP on the pause screen
src/tutorial.js  the first trip, with Erin's tips
src/settings.js  text size, colorblind markers, camera distance, remappable keys, the save backup
src/escape.js    Louie got out, and moving day
src/lostfound.js the lost and found board on the plaza
src/vetvisit.js  checkup day at the vet
src/smell.js     smell vision
src/dreams.js    cat's-eye dreams
src/uipolish.js  screen fades, menu hints, the gate screen's trip list
src/market.js    the Crow's market (shinies, wanted items, goods) and the difficulty modes
src/wilds.js     the wild places, the back yards, six kinds of find, the finds book and the Den
src/craft.js     the Den's workshop: recipes, trip gear, things for good
src/nightwild.js the wild places after dark
src/homeup.js    inside the Den, the trophy shelf, souvenirs in the yard
src/denlook.js   decorating the Den: wallpaper, rugs, decorations inside
src/ux.js        just-in-time tips, the pack's kind and NEW marks, yard signs
src/cines.js     little cutscenes at key moments
src/ground.js    the ground closer up: lawn patches, sidewalk joints and curbs, road patches, leaves
src/mapart.js    the drawn town map and exploring
src/looks2.js    car shapes and lights, the title
src/fixes1.js    fixes from the blind playtest
src/yardlife.js  life in the yards: things to do and find, dogs on chains, yard work, deliveries, someone kind, catnappers
src/pad.js       the controller out walking: the action layout, look-ahead, camera and map shortcuts
src/junctions.js streets joined into runs, every junction designed, the ground fitted to the streets
src/lots.js      parking lots: cleaned, laid out in stalls with islands, lights and cars; the bins behind the stores
src/stores.js    the main road's stores: shapes, bays, awnings, signs, fronts, walks, the STORES records and their perches
src/move.js      how a cat gets about: the run-up and slide, hopping over, walking along a fence top or a roof; TRAV for new things
src/backyards.js the back yards: fences, gates, patios and decks, and what people keep out back
src/highway.js   the highway in its cut: walls, guard rails, the bridges that carry the streets over it
src/coop2.js     together, the same game: every solo rule and screen extra for each player, living together, playing Louie
src/buddy.js     better together: back out again, watching a friend, crawl and call when down, the friend's distance, the team-job arrow
src/shed.js      Grandpa Joe's shed: the key, Sprout, the fixes, tinker, the planters, the radio, the journal and the trunk
src/family.js    Will and Erin: presents, hearts and what they do, the portrait, a lighter house
src/sofa.js      drop in, drop out: a friend jumps in anywhere, split screen at home and in every room, out the gate and home together
src/fixes3.js    every building whole: drawn across the whole camera view, built near-first, solid (no glass), clean roofs
src/mapnorth.js  (generated by tools/osmnorth.py) the north side of the main road; moves the rest of town down at load
src/streets.js   (generated by tools/streets.py) the streets as clean ribbons by kind, sidewalks, house facing, street names, shops
src/townlook.js  storefronts, shop signs and extras, the painted lines by kind of street, road colours
src/fixes2.js    cars backing out of driveways, animals that keep off the road, dogs with a nature, birds
src/intro.js     the intro film
src/ui.js        HUD and menus
src/main.js      boot, loop, test hooks (window.__oc under automation)
```

**Shared with Rootdeep 64, not copied:** `build.py` pulls `engine.js` (renderer), `input.js` (pads, keys,
touch) and `anim.js` (the jointed rigs and springs) straight from `../rootdeep64/src/`. The only change is
a few asserted replacements (input.js: the tap-to-advance state lists, the phone's CAM button, keyboard 1 read
through the remap; engine.js: the split-screen viewport, the HUD's height for TEXT SIZE), made at build time; Rootdeep 64's
files are untouched. If those files change upstream, rebuild and run the tests.

**Speed.** The town is baked in 700-unit tiles, and a tile (its ground, the smoothed edges, its scenery) and each
building are only built when first needed: the ones by the camera straight away, the rest a few milliseconds a
frame in spare time, nearest first. The reach map is painted from the solids in one pass instead of testing every
cell. Startup went from about 2.3 s to under 0.9 s (software rendering). Buildings are looked up by tile, so each
split-screen view only checks the ones near it; with three or four players the picture is 300 lines tall (quarters
150 tall) instead of 360; the HUD remembers text widths.

Will, Erin, Marcus and Louie are the Rootdeep 64 figures (their four mesh definitions are repeated in
`models.js`). Every four-legged animal — the cat, alley cats, raccoons, squirrels, the dog, the King —
hangs on **Louie's rig**, so they all trot, pounce, flinch and sit with the same animation code.
Buildings are separate meshes that turn to glass when the cat walks behind them. The neighborhood is
baked into 700-unit tiles and only nearby tiles, buildings and animals are drawn or updated.

**Re-tracing the map:** `python3 tools/mapgen.py screenshot.png [debug.png]` (debug.png shows the trace;
debug-over.png draws the joined streets and every house over the screenshot, to check it by eye). The screenshot is not in the
repo (it is a phone screenshot with personal bits in it); only the traced geometry is. The tracer reads
the map app's dark colours (street, building, park, shop lot), bridges the stretches of street hidden under
labels, fills in the houses hidden under the blue dot, and writes rectangles.

**Public map detail:** `python3 tools/osmgen.py area.json fit.json` writes src/osmdata.js. area.json is the
OpenStreetMap API's map download for the area; fit.json says how latitude/longitude land on the screenshot's
pixels (found by lining OSM's streets up with the traced ones, 92% of points within 3 px). Neither file is in
the repo. Map data (c) OpenStreetMap contributors, ODbL (openstreetmap.org/copyright).

**The strip south:** `python3 tools/osmextend.py south.json fit.json [lat_cut]` writes src/mapext.js (it adds itself to
MAPDATA at load, so re-tracing the screenshot never loses it); then run osmgen.py with both area files
(`area.json,south.json`) so the water, woods and paths reach the new part.

**The north side:** `python3 tools/osmnorth.py area.json fit.json [rows] [front]` writes src/mapnorth.js: the strip
north of the screenshot up to the shops on the main road's north side, then the town limit. At load it moves MAPDATA,
MAPEXT and OSMDATA down by its height (hand-placed spots in world.js use `PY()` for that). Run it before streets.py.

**The streets:** `python3 tools/streets.py area.json south.json fit.json` writes src/streets.js after the other two: each
street a clean ribbon down its traced centre line, its kind (and so its width) from OpenStreetMap, sidewalks, which way
each house faces, invented street names (the ones the town already had are kept), and the real shops on their buildings
under invented names. No coordinates or real names are written.

Save key: `outdoorcat-v1` (localStorage).

## Character editor and CHARMODS

`docs/charedit/index.html` shows every character (Will, Erin, Marcus, Louie, the neighbours, the townsfolk, your cat in
every coat and collar, every animal and boss) on a turntable, drawn by the game's own engine and rig, with poses and
day/dusk/night light. Repaint any colour in a character's palette, change its overall size and its head, body, tail, leg
and arm sizes, then export the edits as JSON. Rebuild the page after a model changes with `python3 tools/charedit.py`
(it cuts the engine, the rig and the character builders out of the source; `tools/charedit.html` is the editor itself).

To put edits in the game, paste the export into `src/charmods.js` as `const CHARMODS={...};` and run `python3 build.py`:

```
const CHARMODS={
 "cast.WILL":{"colors":{"#30a898":"#d04040"},"scale":1.1,"parts":{"head":1.2}},
 "coat.0":{"colors":{"#e08a30":"#3a78e0"}},
 "mesh.crow":{"colors":{"#18161e":"#f0f0f0"}}};
```

Ids are `cast.<CAST key>`, `ani.<ANI key>`, `coat.<COATS index>` (any collar) and `mesh.crow|owl|hawk|goose|bottie|turtle`
(one-piece models: colours only). `colors` maps a colour as written in the model code to a new one; `scale` draws the
whole rigged character bigger or smaller; `parts` (head, body, tail, legs, arms) is baked into the meshes, and legs and
arms only get thicker, since their length belongs to the rig. Models are shared: Louie's is also the loose dog and the
coyote, the rat's is the big rat, the raccoon's is the Dumpster King. Unknown ids are ignored, and with `CHARMODS={}` (as
shipped) nothing runs at all.

## Tests

```
node test/play.js     plays the loop with real key presses: missions, gate, search, fight, get home,
                      turn in, buy skills, place a decoration, knockout, night, 150 s of button mashing
node test/trip.js 8   a mediocre player (with real pathfinding) takes 8 trips; prints time, hits taken, haul - tune against it
node test/reach.js    flood-fills both maps: every bin, mission item, exit and spawn can be walked to
node test/animals.js  skunk spray and stink, a goose chase, the near/far loot odds, climbing (dog can't,
                      raccoon can), an alley cat finding its way round a 280-wide building, BIG TOM, rain
node test/neighbors.js houses, a whole day on the sidewalks, asks of each kind, friends not reporting, feeding, the old collar
node test/bigmap.js   the town south of the screenshot (houses, the street network joined, places, the fast highway),
                      the music moods, the tidier HUD
node test/abilities.js up on a car (the dog cannot reach), over a fence, under a fence sneaking, the yowl, the mouth,
                      a big prize home, footsteps and purring
node test/indoors.js  the thrift door, shoplifting and being carried out, the kitchen (fryers, mice, the fridge), back out,
                      the house (once a day each), well fed and rested, doors shut in Play Together
node test/south.js    Points and Old Thornback down south, recess and petting kids, the overpass (a highway car passes under the cat), the river and
                      gas station asks, the loaf, the stretch, the tail flick, ears back, the jump arc
node test/storm.js    storm night (lightning, the power cut, puddles and splashes, the drain, a branch on a car,
                      neighbors taking you in), the raccoon crew's job as lookout and as lead, voices, animal calls
node test/waterworks.js Marcus Waterworks stage by stage, riding a floatie, the valve, the pool party, hydro jet,
                      the new music moods and the recess jingle
node test/photo.js    the collar cam from Bottie, the viewfinder, a snap and its picture, moments, the night flash,
                      Scout's milestone, out of film, the scrapbook screen, the phone buttons and the JUMP UP glow
node test/site.js     the build site (the lot, the fence and gate, the crew, the skid steer, the scaffolding, the
                      lunchbox with a witness, the night watchman and his dog, the stages) and the badge wall
node test/townmap.js  THE TOWN MAP from the pause menu: the legend, the badge stars, zoom and looking around, back
node test/tutorial.js the first trip's tips step by step, button names by device, skipping them, old saves
node test/settings.js text size, colorblind markers, camera distance, remapping a key (and the tips naming it), reset
node test/escape.js   Louie loose (barks, prints, following, leading him home, squirrels, the van), moving day (the truck,
                      a watched raid, the ride, the curb), and the save backup out to a file and back in
node test/board.js    the lost and found board (read, find, pin it back, all eight) and checkup day at the vet
node test/dreams.js   smell vision (dim world, buried mounds, half speed, tap still a snare, trails), the three dreams
                      from the window nap and their perks next trip, the pause layout and the screen fade
node test/market.js   the Crow's stall: selling, what he wants, clearing junk, collars, yard pieces, next-trip goods,
                      the pouch, seeds; and the three difficulties
node test/wilds.js    the twelve wild places (open ground, found and named, the colony's rest, searching), the back
                      yards, six kinds of find, research and the collars, four stash pages, the Den's six rooms, the map
node test/craft.js    the Den's workshop: making trip gear and things for good, each piece of gear working on a trip
node test/nightwild.js the wild places after dark: six night-only spots, the book, a search, the badge, the map
node test/homeup.js   inside the Den (each corner, the pantry snack, the nest nap, the workbench), the trophy shelf, souvenirs
node test/denlook.js  the decor chest: previewing and buying wallpaper and rugs, bringing decorations into the Den
node test/ux.js       just-in-time tips (once each, never during the first-trip tips), the full-pack warning, yard signs, the market's tap rows
node test/cines.js    each little cutscene (wild place, treasure, night, the van, storm, morning, a haul), skipping, the setting
node test/mapart.js   the drawn map: sharper, exploring clears it, kept in the save, the legend
node test/looks.js    car shapes and their lights, the title
node test/fixes1.js   the blind playtest fixes: settings rows, cars, the warning, HOME arrow, naming, Louie, talks, neighbors, unsticking, the tip
node test/yardlife.js  yard things to do, chained and yard dogs, mower/hose/blower/leaf pile, a delivery, someone kind, a catnapper
node test/desktopui.js every menu at 1366x768, 1080p and 1440p: text inside its panel, no line on another; the small HUD only out walking
node test/tails.js     the cat's tail shows (no pose ever goes NaN), Louie's tail curls up and forward over his back
node test/pad.js       the pad out walking (A jumps, X claws, LT sneaks, right stick looks, d-pad map), menus still A/B, the desktop HUD clear of the cat
node test/botfixes.js  what the blind bots found, fixed: the intro's last card, easing round tree trunks, leaving the lobby alone, tips that move on, a leaf pile first, the way out shown, no search hanging on a fence, hopping off a car by leaning, the skid steer's warning, the den's decor chest, the CONTROLS screen letting go
node test/bots.js [trips] [seed]   five blind bots (explorer, looter, fighter, sneaker, masher) play from a fresh save and list what goes wrong
                      JUMP=1: a blind friend on the second keyboard keys jumps in and drops out at random (home, rooms, mid-trip) and plays in between
node test/coopbots.js [trips] [seed]   two blind bots on one keyboard play Play Together (PAIRS=pair+roam,roam+roam): time spent waiting, how far apart, revives, back out, team jobs, home together and out the gate again
node test/buddy.js  better together: back out after banking and after a knock-out (not after dark), crawl and call, watching, the haul can be done, the team-job arrow
node test/shed.js   the shed: the hook and the key, Sprout's trust and stages, the piles and journal, the fixes, tinker, radio, planters, the trunk, Sprout on a trip, presents and hearts
node test/dropin.js  drop in, drop out: joining at home and mid-trip, split rooms, own prompts and menus, the gate, dropping out (banked), home together, pads
node test/mainroad.js  junctions designed, no lumps, a crossing each way in, curbs round corners, lots, driveways, store backs
node test/stores.js    every store designed: named bays with awnings or roll-up doors, a way out on foot, up an awning, up to the roof
node test/move.js      the run-up and slide, hopping a fence, Louie staying put, walking a fence top and round its corner, a car roof, TRAV
node test/backyards.js every back yard checked: no overlaps, fences on open lawn and meeting the house, no crossings, every fenced yard reachable, things inside and apart
node test/together.js  together is the same game: the second cat's warning, knock-down, screen extras, wild places, the vet; living together; Louie
node test/buildings.js  every building built and roofed once, nothing past the town limit, a walk round town with every building in view there, houses stay solid
node test/streets.js  kinds of street and their widths, sidewalks, houses facing their street, shops and their names, the map key, traffic on the new streets
node test/fixes2.js   a car backing out (and its back end), dogs at the curb, scared dogs, calm and skittish birds, catching one
node test/intro.js    the intro film (every shot, skipping it, the menu item); houses on screen; no camera fly between scenes
node test/loot.js     new spots, buried things (hidden, sniffed, dug), a treasure home and back if lost, a set reward,
                      a yard sale with sellers watching, the Crow pointing at a treasure
node test/weather.js  the calendar, snow (prints, slow yards, cars sliding), fog, Halloween, the Crow's tip, grooming
node test/teamjobs.js the bunny under the dog, the birdseed only two can push, the rat only two can catch, team score
node test/party.js    splash, menu, settings, credits, lobby (two keyboards join, pick houses), each keyboard moves
                      its own cat, revive, home on your own porch, the trip ending, back to the lobby, 3 and 4 players
node test/goodcat.js  mice bolt, stalking catches one, rats cheered, reputation vs heat, shoes, the street vouching, a lost cat home
node test/realism.js  animals keep away unless provoked, territorial warnings, birds never attack, the coyote and people,
                      raccoons at the bins, the three-strike record and a new cat
node test/heat.js     run over at speed, slow bumps, nine lives, heat only when witnessed, brooms, vans to the last-seen spot, cooling off
node test/traffic.js  the road network, cars on the street, a hit, a driver braking, a garbage truck emptying
                      bins, a crash and the police coming, animal control, a kid, a dog on a leash, a grump,
                      a deer, the mail carrier, hiding under a car, a sprinkler, the ice cream truck, the night
                      animals, a hawk, and two minutes of bin day with everything on
node test/overhead.js renders the neighborhood from straight above, to lay beside the map screenshot
node test/shots.js    49 screenshots (look at them before claiming a visual fix)
node test/phone.js    portrait and landscape phone-size screenshots with touch
```

## Canon and placeholders

From Will: it is Will and Erin's cat; Marcus lives next door. Kept from the other games: Marcus opens
with "Bro. I got an idea." and hates everything; the map is Will's real neighborhood from his screenshot; Louie is the dog; Will's phone (SELFIE FLASH) is the
thing he loses at the diner.

**Claude's placeholders — rename or cut freely:** OPIE the opossum; BIG TOM; every neighbor's asks and new lines (their names, looks, moves and catchphrases come from Knockout, Sprouts, Sproutwild and Rootdeep); THE CROW; THE DUMPSTER KING; every street and place name on the map (the shapes are real, the names are invented at Will's word); every line of dialogue and
all mission and decoration names; the title "Outdoor Cat".

## Honest state (v0.1)

- **Not phone-confirmed.** It passes the bots and I looked at every screenshot, but no human hands yet.
  Feel of the claw combo, pounce distance, camera height, touch button layout: all waiting on a verdict.
- **Balance is bot-tuned.** The mediocre bot fills its mouth from the bins around home in about 40 s and
  walks back in; that is the floor. Deeper trips (park, alley, diner, lot) are what the missions push you to.
- Music is a small generated tune whose mood follows the moment: the menu's lighthouse theme, the yard, day / dusk /
  night outside, a music box indoors, a fast minor CHASE with two paws of heat or something after you, two voices in
  Play Together, a spooky waltz on Halloween night; a slow minor tune with a rumble under it on STORM NIGHT, a
  sneaky plucked bass line while you are on a raccoon job, the day tune in a new key down south past the highway,
  a bright two-voice tune at the POOL PARTY, and a little jingle after the school bell. It can be switched off in
  the pause menu or Settings.
- The first trip: a new cat's first time out, Erin talks you through it one thing at a time (LOOK AROUND, SNEAK,
  SEARCH a trash can, JUMP UP on a parked car, GET HOME), naming the buttons for what you are holding (keys, a pad or a
  phone) and marking the can, the car and the way home. In the yard before it, a tip points at the gate. Knocked out
  partway and it picks up next trip; SKIP THE TIPS is on the pause menu; old saves and Play Together skip it.
- THE TOWN MAP (on the pause screen): the whole town, full height, with a legend beside it. A zooms in four times on
  where you are, with the places and the neighbors you have met named; the stick looks around; A again for the whole
  town; B goes back. Marked: you and the other cats, home and Marcus's, every neighbor out today, the build site
  (and how far along it is), Marcus Waterworks (and its stage), the school (pulsing while recess is on), the
  overpass, Thornback's riverbank, the gas station, the raccoon crew's job, things to find, animals after you,
  police and the van, the heat circle, and a star on every place with a badge still to earn there.
- Screens fade into each other (a trip and its pause stay instant); menus have a hint line with your buttons; the
  pause screen keeps its buttons in their own column beside the map, with what you carry and your heat; the gate
  screen lists what this trip has going for it (a dream perk, fed and rested, badges, the scrapbook, the board).
- The corner map is a window on the streets around the cat; the whole town is on the pause screen. Floating words do
  not pile up, neighbors' names show only close by, and ability chips wrap to a second row.
- The map is traced, not surveyed. Streets hidden under labels are rebuilt by joining street ends that line
  up (and, on a curving street, along the label), so they follow the screenshot; houses hidden under labels
  are filled in at their row's spacing. Known gaps: houses under a label with no row on one side (e.g. by
  the Grove Park name) stay missing; the drive-thru's building was under a map pin, so it is rebuilt by
  hand. Nothing right of Siamese St is in; south of Owl Dr comes from OpenStreetMap (above).
- The map checks itself when it loads: anything placed where the cat cannot walk to is moved.
- Ideas not built: the big park to the south and everything down to the highway, indoor places, a second cat (co-op),
  the Crow selling tips.
