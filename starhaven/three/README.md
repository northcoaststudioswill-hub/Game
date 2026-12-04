# Starhaven in 3D: the prologue

A fresh start for Starhaven: the same story of names, told through places you walk around, in the spirit of the
great 3D adventures (an overworld of areas, a village to talk your way round, a wood to hunt in, the story happening
where you stand) instead of a side-scroller. The 2D game in `starhaven/game/` stays playable while this one grows.

**Play:** open `starhaven3d.html` in a browser, on a phone held sideways or a computer. It is one file (three.js is
inside it) and works offline.

## What is in this first slice

- **Places dressed to live in.** Hollowmere has lantern posts glowing round the square, bunting strung between the
  cottages, icicles under the eaves, an apple stall, a cart, barrels, washing frozen on a line, benches by the well
  and the children's snowman, with lanes trodden from the square to every door. The East Road has a signpost,
  milestones and wheel ruts. The Winter Wood has birches and bare oaks among pines of varying green, berry bushes,
  blue ice crystals by the creek and round the glade, low mist, drifting motes of light, and lavender shadow pooled
  under the trees. Snow glitters wherever you walk.
- **Hollowmere at dusk:** Wren's sisters at their door, Corvin the pawnbroker, the well, the Accord stone and four
  villagers to talk to. Choices with Nessa and Lissa are remembered.
- **The Winter Wood:** the east road, three snares to check, a frozen creek, the prospectors' old dig, two wolves
  (they circle, crouch and lunge; one hurt badly enough runs), and the glade where the low star waits, humming.
- **The north wood** (optional): a path leaves the road north to Father's hunting hut, the Frozen Tarn with its
  islet, cairn and ice-bound boat, the frozen fall, three deer that bolt when she comes close, and a ridge with a
  view over the whole wood. Seven things to look at; seeing them all gives her hearts back. Test: `tests/north.js`.
- **The Sun Garden** (optional, in the Dawnhold): through an arch in the east wall by Rowan's terrace. A rose walk,
  a gold aviary, a swing, steps down to a sundial stuck at six, the Long Water, an orangery, a tea table laid for
  two, and a belvedere over the cloud facing the sun. Seven things to look at; a spark for seeing them all.
  Test: `tests/garden.js`.
- **The fight:** each cut leaves a bright inked crescent and throws sparks, and whatever it hits flashes white. The
  third cut is a wide finishing sweep that slows the world for a heartbeat. A wolf about to spring crouches, its eyes
  go red, and a red ring closes on it across the snow: roll as the ring closes (a perfect dodge) and time slows, and
  your next cut counters for double.
- **The bow:** drawing it brings the camera in over her right shoulder with a reticle in the middle of the screen;
  drag to aim, and the arrow flies to the reticle. At full draw the reticle tightens and her hand glitters. Locked on,
  the lock marker is the aim instead.
- **The lost names:** five small leaning stones hidden off the paths in the wood, each cut with the name of someone
  the sky took in payment. Wren reads each one aloud; say all five and she gains a wing (a sixth heart).
- **The frozen creek:** the log bridge at the road has snapped and the ice turns her back. A dead pine on the west
  bank leans out over the creek, held only by an old line with ice on its knot: shoot the knot (aim, or LOCK onto
  it) and the pine comes down across the creek, and she walks over on it.
- **The den:** off the paths in the north-east of the wood, the Pale Alpha sleeps at the mouth of a den. Close in and
  it wakes (the camera locks onto it, its name and strength show). It springs two or three times in a row, each
  spring warned by the closing red ring, then stands winded, when a cut does half as much again. Beaten, it gives
  up Father's satchel: a page in his hand and silver arrowheads, so arrows loosed at full draw strike far harder.
- **The hunt:** Wren's father's bow, drawn to her cheek, shot at the low star. It falls.
- **That night:** the word on her palm, as a page of her journal.
- **Before dawn:** the Square of Names. Nobody can say anybody's name but hers. The white Stair comes down out of the
  sky to the well, Lord Rowan comes down it, and Wren chooses how to answer him, then walks to the foot of the Stair
  herself.

- **The Dawnhold** (after the Stair): the Dawn House's seat Above the Horizon, always early morning, the sun on the
  rim of the world, blossom always falling over a sea of cloud. An avenue of arcades, the fountain court, a dressing
  pavilion where Ilse dresses Wren as Aurelle (and puts Father's bow away somewhere safe), a gold gate that only
  opens inward, and Rowan's terrace, where you choose what she paints with the paints of three Houses: the winter
  wood, her sisters, or the Dawnhold itself. Then the Eclipse: the sky goes black, glass grows up through the
  paving, and Rowan is taken down into the Umbra. End of the prologue.
  The court is alive: Lady Sorrel and Lord Ashe of Dusk (a "guest") to talk to, a harpist whose morning song you
  hear as you walk near, white doves wheeling over the fountain. Aurelle wears a gold circlet. When the Eclipse
  comes the harp breaks off, the doves scatter, petals fall as ash, the court kneels, the glass advances row on
  row from the gate, and Rowan holds up the Dawn House's light in one fist before the dark takes it, and him.

- **The Umbra** (after the Eclipse): she follows Rowan down through the crack the glass left, into the dark
  between the stars: black glass islands over nothing, stars below and above. She wakes in a cell, cut and fading
  (one wing left). Across the gap, caged on his own shard, Caelum of the Dusk House lends her light as a debt, keeps
  her real name for her where the Eclipse can't eat it, and writes his own round her wrist as a ring of stars. The
  bars break; a glass bridge forms. The first trial, the Weighing: three altars hold three memories (Father's voice,
  the fox she painted on the wall, Nessa laughing), and she must lay one down in the dark. The story remembers which,
  and she does not. The way on to the Climb opens.
- **The Climb:** the Umbra's broken stair, shards of glass hung over nothing at rising heights. Caelum's voice
  lends her what a mortal hasn't got: a jump, a second jump off nothing (she flips, and his light flares under
  her feet), and a dash to throw herself across a gap (in the Climb, ROLL becomes JUMP and BOW becomes DASH). One
  step needs the double jump; one gap needs the double jump and the dash. Two shards hold the light as checkpoints;
  fall into the void and Caelum catches you. Miss the dash gap and you land in the cells far below: a tally scratched
  in the wall, two glasslings circling, and Rowan caged and kneeling, jealous of the Dusk light in her. A shaft of
  light lifts you back up. At the top, the Eclipse says "Two", and the dark itself gets up behind her.
- **The Swallowing Dark:** a glass road north to a door of light, and behind her a wall of black full of blinking
  eyes, eating the road as it comes, a little faster all the time. The edges of the screen go dark as it closes. Three
  gaps: a jump, a double jump, the double jump and the dash. A checkpoint halfway; caught, you start again.
- **The end of the prologue:** at the door, the Eclipse keeps her word and frees Rowan, and then keeps Wren, with a
  shard of glass too thin to see. In the dark, Caelum gives her half of his own star. She wakes Lit, her freckles
  glowing like stars, pulled toward him like a tide, and he is exactly half as bright. Rowan carries her home.

- **Chapter 1: Ashes** (begun): three months later, Aurelle on her terrace among canvases that are all the winter
  wood; Caelum lands on the balustrade like a falling star to call in the debt, which can only be paid in his city.
  They fall upward as comets into night, and come down on **Starhaven**, the Dusk House's city with its lights out:
  slate houses with blue roofs up the Lamp Road, towers and the palace on its crag against the stars, ash coming down
  instead of snow (what is left of the names). Mirelle the lamplighter, who scratched her name on her pole before she
  forgot it; four dead lamps; Caelum walking ahead up the road, waiting when you fall behind, to the Lamp Square and
  the blank wall that used to hold the whole sky. (The lamps, the mural and the roof come next.)
  The street is built as a Dusk city: tall narrow townhouses of slate, gable-on to the road, arched doors and
  windows, iron balconies, a silver star on every gable, merged into a few meshes so it stays cheap. Violet banners
  of the Dusk House with their stitched names picked out; pennants across the road. The people have forgotten their
  names: a woman chalking guesses on her door (Tessa? Thea?), an old man who can hear his wife's morning tea but not
  the word, a baker (probably), a child tired of being called "you". Five cats, who know their names and aren't
  telling; you can pet them. When a lamp is lit, the windows near it wake. A great pale moon over the palace,
  smoke from a few chimneys, the baker's door spilling warm light over a table of loaves, dead flower boxes and
  crates on the doorsteps.
- **The names and the first mural:** Caelum names the debt: the ash is the city's names, and some of it still glows.
  Walk the Lamp Road and the glowing flakes come to Wren's hand; each one says a name, very quietly, and circles her
  until she finds who lost it, often far down the street. Give it back and it flies to its owner and writes itself in
  the air over them, and that stretch of the street wakes by itself: its lamp catches, its windows warm, the ash
  thins (Tamsin, who chalked guesses on her door; Edmund, whose wife put too much honey in the tea; Bryn the baker,
  definitely; Wick, who was tired of being "you"). Then the mural: touch the faint marks where the old stars were
  and she paints them, one by one, into a constellation on the wall. The ash stops falling. You choose its name (the
  Lantern, the Wren, or Mirelle's Lamps), and Caelum asks her up to his roof.
- **Caelum's roof (the end of Chapter 1):** two cups of something that smells of plums, a toast to the debt, his
  sketchbook (the city as it was, and a face he has drawn a great many times). Then the truth: when he gave her half
  his star he tied it to his, a Tether, without asking, because she was dead. A thread of light shows from her heart
  to his. You choose: be angry (he would rather that than politeness), ask if it can be undone (he'll help, especially
  if it costs him), or take his hand (he asks her to be angry with him first). Then a line of gold on the rim of the
  night, too even for the dawn: Rowan's banners. The Dawn marches on Dusk. End of Chapter 1.
- **Polish in the new places:** in the Umbra, swallowed names drift through the void like whispers and violet
  crystals grow from the islands' edges; the Eclipse herself is glimpsed over the Weighing's pool when she speaks.
  In the Dawnhold, shafts of morning light slant in over the east wall and butterflies wander the lawns.

- **Polish, round three:** staged cutscene cameras can no longer sit inside a wall, a building or the ground.
  Wren leaves footprints in the snow Below that fade after a while; crows wheel and caw over the Winter Wood, birds
  chirp at its edge, and the first time she reaches it a fox bolts across the road. In the Climb one shard shivers
  under her and falls a second after she lands (the dark puts it back later); the cells have a tally of days
  scratched into a slab of glass; the Swallowing Dark growls more often the closer it gets, and its eyes go red when
  it's nearly on her. In Starhaven a tune comes back to the street a phrase at a time, one more with every lamp
  lit, and when the mural is finished the townsfolk come up to the square to see it.

- **Polish, round four:** an anime "angel ring" of shine across every head of hair; snow kicked up behind her
  running feet and a spray when she rolls; a punch of the camera's field of view on every cut that lands; wolves
  flinch and hop when hit and turn their heads to watch her as they circle; a little squash when she lands hard.
  The interface is rounded and gold-edged with a soft violet glow (round portraits, pill-shaped name tags, goal line
  and prompts, a gold star on the dialogue box), and a gentle colour grade and vignette when the picture setting can
  afford it.

- **Graphics overhaul (modern anime 3D):** the picture now goes through a render pass: real bloom on everything bright,
  soft depth of field in staged shots, an anime grade (violet in the shadows, warm highlights), a vignette and fine
  grain; Smooth turns it off. Shade on every surface goes cool and blue-violet instead of grey. Layers of distant
  mountains tinted by the hour ring the world Below and Starhaven, painted cumulus drift on the horizon, and an
  aurora hangs over the wood at night and always over Starhaven.
- **Faces and portraits:** bigger, deeper anime eyes (a layered iris with a dark rim, fine streaks of colour, a
  glowing ring round the pupil, a bright lower crescent, catchlights that slide as they glance), heavier lashes with
  spikes at the outer corner on the cute faces, softer rounder cheeks and a gentler jaw, and anime face shading (a
  soft shade under the fringe, a small clean shadow by the nose). Dialogue portraits are live: a small render of the
  speaker's own head and shoulders, three-quarter on, refreshed as they talk, so every expression, blink and mouth
  movement shows there too (on Sharp and Auto; Smooth falls back to drawn portraits, and people without one get a
  portrait painted from their figure).

- **Polish, by area:** in Hollowmere the villagers are at work (Mara sweeps, Tam carries firewood, Pip pelts the
  snowman), lit windows show firelit rooms, and warm light pools on the snow; at night a moon hangs over the world
  Below; before dawn the village brings candles into the Square of Names, and the Stair forms step by step out of a
  shaft of morning light. Wolves have fur, ruffs and twitching ears, snow bursts when they're hit, and standing stones
  ring the alpha's den. The Dawnhold has a palace with a gold dome behind the west wall, sun-bearer statues and grand
  steps; Aurelle's gown has a laced bodice, a train and an embroidered hem, and she twirls before a gilt mirror. In the
  Umbra a vast eye watches from the void, nebulae in rose and teal, glints on the glass; in the Climb the camera draws
  back in the air, the Swallowing Dark reaches with tendrils, and the door of light floods the screen. In Starhaven,
  each name given back wakes its street: window boxes bloom, banners take their colour back, neighbours step out.

- **Chapter 4 · The Night of Glass (the first part of the siege):** the glass comes down on Starhaven out of a clear
  sky. Caelum and Thane hold the square; the Lamp Road is Wren's, at night under a red sky, embers on the air and
  glass streaking down. In any order: three burning houses (stand by one and paint rain over it, but not with glass at
  her back) and four townsfolk caught in glass where they stood (cut the cocoon open, or paint a ward over it; freed,
  they run to the square and can be talked to there). Glasslings come up out of the cobbles round each. With the road
  clear, something knocks on the North Gate, and the second time the gate comes in: the Glass Herald, a knight of black
  glass with a blade for an arm. Out of the light its glass rings off every cut; parry its wide sweep (roll into it as
  it comes) or draw it through a ward, and it reels, soft, taking a cut and a half. It raises its fist to bring glass
  down where pink rings open on the road, and calls glasslings up at half and a quarter. Progress is kept: a restart
  keeps the fires out and the people in the square, and once the Herald has come it starts at the gate. Chapter 3's
  ending now goes straight on to it.
- **Chapter 4 · The Lamplighter (the second part):** when the Herald broke, every lamp on the Lamp Road went out,
  and what was left of its glass grew up the posts and shut over them. She relights all four by hand, in any order:
  cut the glass off, then paint the flame back (the way she painted lamps on the kitchen wall at home). One lamp is
  only glass; one has a pack sleeping round it; one is fed by a heart of glass high over a door, which only an arrow
  reaches; one stands under the broken gate, where glass is still falling. A lit lamp does a ward's work: shards in
  its light stay shards. Each lamp brings its stretch of street back (windows, people on their steps), and the night
  itself lightens as they go. With four lit, black glass comes up over her mural in the square, and the Iron King
  speaks out of it: the half of the oldest text, for Hollowmere and her sisters, three days. She answers one of three
  ways (kept, like her other choices), breaks the glass, and the Five decide to go Below. Kept across a restart.

## Wren herself

- **Her thoughts.** The first time she reaches a place she thinks something about it, a line in her own voice along
  the bottom of the screen that stops nothing (the log keeps it). Standing quiet a while she may think again:
  about the place, about Nessa and Lissa, or about what she chose earlier (what she painted for Rowan, what she gave
  in the Weighing, what she said on the roof). No thought comes twice.
- **Her moments.** Left to herself she cups her hands and blows on them in the cold, frames the view between her
  fingers like a painter, tucks her hair back, and (once she carries the debt) turns her wrist to look at the stars
  round it.
- **Her sketchbook.** The back half of Nessa's debt ledger, torn off along the spine. Stand still somewhere she has
  not drawn and SKETCH the view is offered (never over anything else there is to do): she takes out the book and
  draws what is in front of her, which comes out as a page of pencil and pale wash with what she wrote under it.
  Sixteen places, one page each (the Night of Glass and the dark road after it are pages of their own); every third page wakes a spark. The
  journal keeps the book; tap a page to see it large with her note.

## The interface

- **Learning the controls:** the first time each move matters, a small card shows it for your device (walk, look,
  talk, strike, roll, the bow, lock-on, jump, dash) and goes away when you do it. Control hints can be turned off.
- **Buttons that know:** each touch button has an icon and a label that change with what Wren can do now: the talk
  button reads TALK, LOOK, READ, GIVE...; in the Climb ROLL is JUMP and BOW is DASH; buttons step back when they
  can't be used (as Aurelle she carries no weapons; LOCK only shows when there's something to lock onto).
- **The goal** rests (fades) while you explore and comes back whenever it changes. A small gold marker points the
  way to it, on screen or at the edge, with the distance.
- **Dialogue:** a tap finishes the typing, the next goes on; hold to skip; auto-advance and text speed in Settings.
- **The pause menu** (MENU or Esc), in tabs: GAME (where you are: chapter, place, goal; Resume, Restart this chapter,
  Chapters, Start over), JOURNAL (lost names found, names given back, things she carries, what she chose), LOG (the
  last lines spoken), SETTINGS (picture, bloom, soft focus, text speed, auto-advance, music and effects volume,
  camera sensitivity, invert look, control hints, frame rate), ACCESS (larger text, high-contrast dialogue, calmer
  effects, hold to skip). Everything is kept in this browser.

## Saving and chapters

The game remembers, in this browser, every part you have reached and the furthest one. The title screen has
CONTINUE (back to where you got to) and CHAPTERS: the Prologue in Hollowmere, the Dawnhold, the Umbra, the Climb,
and Chapter 1 in Starhaven, each startable directly; the ones you have reached are marked with a gold star.

## Controls

| | Xbox controller | Keyboard and mouse | Phone |
|---|---|---|---|
| Walk / run | Left stick | `W A S D` | Left thumb, anywhere on the left side |
| Look round | Right stick | Move the mouse (click the game to capture it, `Esc` frees it), or the arrow keys | Drag on the right side |
| Strike (three-cut combo) | X or RT | `J` or left click | STRIKE |
| Roll | B | `K` or Space | ROLL |
| Bow (hold to draw, release to loose) | Y or LT | hold `B` or the right mouse button | BOW |
| Paint | LB | `Q` | PAINT |
| Talk / look | A | `E` | TALK |
| Lock on | RB, or click the right stick | `Tab` | LOCK |
| Pause menu (picture, sound, frame rate, restart) | Start | `Esc` | MENU |

Mouse look can be switched back to drag-to-look in Settings ("Mouse look"). If the page can't capture the mouse
(some embeds don't allow it), dragging is used automatically. The game reads a standard-layout controller (an Xbox
pad) first, even when Windows lists another device ahead of it.

Held upright, the buttons gather into one thumb cluster at the bottom right; while anyone is talking they step
aside, and a tap anywhere (the words included) goes on.

## How the cast is made (v2)

- **Hair flows.** Every lock is a smooth tube on a chain of simulated points (verlet, as in the kit's `verlet.js`):
  it keeps its style but swings, trails when she runs and settles when she stops, and never passes through her head.
  Wren has a side-swept fringe, locks by her ears, a fall of hair behind and a braid with a gold ribbon.
- **Cloth flows.** Cloaks, skirts and tunic hems are small simulated sheets pinned at the shoulders or the waist,
  pushed out of the legs, edged in ink.
- **Motion is springs.** Every joint is a damped spring chasing its pose, so moves blend with follow-through. The walk
  turns into a run with the hips bobbing and twisting, the chest countering them, the head held level, a lean into
  speed and into speeding up, and a bank into turns.
- **Modern shapes.** Lofted limbs that taper and swell, a waist, a jaw, softer two-tone shading on skin, and faces
  painted by hand onto the head (eyes that blink and glance about, a mouth that moves when they speak).
- **Everyone drawn anime.** Three builds of face: cute (Wren, her sisters, the children), pretty (Rowan and the young
  men: a longer face to a pointed chin, sharp eyes, straight brows) and elder (Corvin, Tam, old Mara: rounder, bushy
  brows, laughter lines, rosy cheeks). Spiky anime hair on the men, long bangs on Rowan, real beards with painted
  moustaches, spectacles that sit on the eyes. Each stands their own way: Nessa a hand at her waist, Lissa and Mara
  hands folded, Corvin and Tam arms crossed, Rowan chest up with a hand at his belt, Pip unable to keep still.
  Corvin wears a plum coat, a mustard waistcoat with a watch chain and a velvet cap; Rowan ivory and gold with gold
  pauldrons, a sky-blue sash and dark gloves.
- **Faces that act.** Every face can show calm, a smile, joy (eyes closed in happy arcs), surprise, sadness, tears,
  fierce, worry (with the anime sweat-drop), shy, hurt (> <) and a one-eyed aim. Each line of a scene sets the
  speaker's face, chosen by the story at the big moments and read from the words everywhere else; in a fight Wren's
  face goes fierce, squints down the arrow when she aims, and screws shut when she is hit.
- **Wren's kit.** A red scarf knotted at her throat, a quiver of grey-goose arrows on her back, a pouch at her belt.

## How the bosses are made

Every boss stands on a real skeleton (`src/brig.js`): hips, spine, chest, neck, head, shoulders, elbows, wrists, hips,
knees and ankles for the upright ones; shoulders, elbows, wrists and a jaw on four legs for the hounds. Joints are
springs, so every move has an anticipation, a snap and a follow-through. They breathe, turn their heads to her, flinch
from the side a blow lands on, squash when they land, and the glow in them flares as a warning before they strike.
Cloaks, tassets, robes, tails, weed and manes hang in chains that swing with the body.

- **The Glass Herald.** Faceted black glass: a crown of shards, a visor slit, glowing rib seams, a cloak of shards,
  a blade. Coils and sweeps, rains glass, summons, and a new overhead slam down a pink line on the road.
- **The Glasswright's Hound.** A glass hound with a jaw of teeth that opens, spines that bristle, a shard tail. It
  rears to roar, coils and pounces, and now has a close bite with its own parry window. Its paws stay on the stones.
- **The drowned wardens and their captain.** Plate armour with the sea still in it: a window of seawater in the
  cuirass, a bucket helm, a round shield always up, barnacles, weed. The captain has a crest of fins, coral through
  his pauldrons, a tabard and a cape. The overhead cut has a step and a long follow-through; boiled by a ward they
  drop their guard and stagger with the steam pouring off them.
- **The Tidecaller.** No longer a big warden: a gaunt drowned lord in a court robe that pools round him when he
  kneels, a breastplate gone green, a heart of seawater, a beard and hair of weed floating as if still under, the
  crown with its three lights, and a trident he brings down like a hammer. He gathers the sea in his hand to throw it.
- **The Ash Warden and its brutes.** Hunched rubble with the fire showing through the seams, boulder shoulders and
  fists like millstones. The Warden beats its chest when it wakes, raises both fists and brings them down, gets them
  stuck in the ground, and charges head-down with its rag cape streaming.
- **The Pale Alpha.** Its own wolf on four real legs: a pale mane that moves, hackles that rise, a jaw on its teeth,
  the scar, ears that turn, a brush of a tail. It sleeps chin on paws, howls, coils, springs, pants with its tongue
  out when winded, and lies down on its side when it is beaten.

`tests/bosses.js` puts each boss through each of its moves, photographs every pose from the side and from where she
would stand, and checks the skeleton moved and nothing went through the floor that should not.

## Where it came from (the North Coast Kit)

- **three.js r160**, as bundled by Second Chance and Erin and the Hidden Kingdom.
- **The camera** (`src/camera.js`) is Second Chance's third-person rule set: behind and above, eased drag, drifts
  back behind a runner, climbs instead of crowding, pulls back in a fight, lock-on, staged shots.
- **Input** (`src/input.js`) is Second Chance's: left thumb moves, right thumb looks, buttons act.
- **Ink outlines** are an inverted hull, as SOOTBORN's `g3.js` draws them; toon shading in three flat tones, as
  Erin's islands use.
- **The cast rig** (`src/rig.js`) follows Erin's character asset (a joint tree you pose, a procedural layer on top),
  rebuilt for people who walk.
- **The portraits** (`src/faces.js`) are the 2D game's hand-drawn faces, unchanged.
- **The story lines** are the 2D game's wherever the moment is the same.

## Developer options

A DEV tab in the pause menu, for testing. Turn it on in **Settings > Developer options**, or press **`** (or F2) on
a keyboard, or add `?dev` to the address. With it on, the controller's **View / Select** button opens it.

- **Wren:** god mode, endless ink, fly (no walls or gravity; she goes where the camera looks; hold strike to go
  fast, roll goes up, talk goes down), full hearts, daggers on or off, drop to the ground, hop 15 m forward.
- **Warp:** three saved spots kept in this browser, and every chapter and part, straight there.
- **World:** game speed (0.1× to 4×), the time of day held at any hour, enemies frozen, every enemy defeated
  (the story hears it as a normal win), a wolf spawned in front of her.
- **Picture:** a stats overlay (frame rate, draws, triangles, place, story step, position), the HUD hidden, Wren
  hidden, wireframe, outlines off, post effects off, and a screenshot saved to a file.
- **Story:** the story step and the flags that are on, every chapter unlocked, the errors seen, where she is copied,
  the save wiped (it asks twice).

Only the switches themselves are remembered; fly, game speed, freeze, wireframe and the rest start off on every load.
`tests/dev.js` checks all of it.

## Building and testing

New to the project? Start with `HANDOFF.md`.

```
python3 starhaven/three/build.py                 # src/*.js + three.js -> starhaven3d.html
node starhaven/three/tests/smoke.js OUT_DIR      # boots, starts, screenshots, reports errors
node starhaven/three/tests/tour.js OUT_DIR       # plays the whole prologue with shortcuts, a screenshot per beat
node starhaven/three/tests/cast.js OUT_DIR       # the cast and a wolf in a line, and close-ups
node starhaven/three/tests/motion.js OUT_DIR     # Wren running and stopping, filmed side-on
node starhaven/three/tests/portrait.js OUT_DIR   # a phone held upright and sideways: title, dialogue, play, the menu
node starhaven/three/tests/wood.js OUT_DIR       # the thin ice, the pine brought down and crossed, the alpha, the satchel
node starhaven/three/tests/dawn.js OUT_DIR       # the Dawnhold, from the top of the Stair to the Eclipse
node starhaven/three/tests/umbra.js OUT_DIR      # the cell, Caelum's debt, the bridge, the Weighing
node starhaven/three/tests/climb.js OUT_DIR      # a bot plays the Climb hop by hop: proves every gap, and that the dash gap needs the dash
node starhaven/three/tests/ch1.js OUT_DIR        # Chapter 1 so far: the debt called in, the flight, Starhaven, Mirelle, the Lamp Road
node starhaven/three/tests/starhaven.js OUT_DIR  # the Dusk city's street, its people and cats, and windows waking by a lit lamp
node starhaven/three/tests/names.js OUT_DIR      # catching the glowing names, giving each back, the street waking, the mural
node starhaven/three/tests/roof.js OUT_DIR [0|1|2]  # Caelum's roof and the Tether, with your answer
node starhaven/three/tests/chapters.js OUT_DIR   # the title's chapter list, starting at the Umbra, CONTINUE after a reload
node starhaven/three/tests/playthrough.js OUT_DIR  # the whole game through the real interface; writes report.html
node starhaven/three/tests/maps.js OUT_DIR       # every area, from where you would stand in it
node starhaven/three/tests/siege.js OUT_DIR      # Chapter 4: packs, a cocoon cut open, rain on a fire, progress kept, the Herald from gate to end
node starhaven/three/tests/lamps.js OUT_DIR      # Chapter 4: the Lamplighter: four lamps, the heart, the wall, the Iron King's offer, the end
node starhaven/three/tests/desktop.js OUT_DIR    # desktop: four window sizes, every menu tab, real keys and mouse
node starhaven/three/tests/wren.js OUT_DIR       # Wren: a thought on arriving, SKETCH offered, the page drawn and kept, the journal's book, idle moments
node starhaven/three/tests/walk.js OUT_DIR [part ...]   # walk audit: a bot wanders each map; odd stops, falls, bare colliders, a top-down map per part (SEG=n walks)
node starhaven/three/tests/views.js OUT_DIR [part ...]  # four eye-level views and one from above per map, for judging detail
node starhaven/three/tests/bosses.js OUT_DIR [boss]  # every boss in every move, photographed; herald, hound, captain, tidecaller, ashwarden, alpha
node starhaven/three/tests/fight.js OUT_DIR      # cut trails, the finisher, a wolf's warning, a perfect dodge, the bow view, the lost names
node starhaven/three/tests/mouselook.js OUT_DIR  # desktop: click captures the mouse, look, left strikes, right aims, Esc pauses; the Xbox pad is read first
node starhaven/three/tests/pad.js OUT_DIR        # controller: menus, prompts in Xbox buttons, play
node starhaven/three/tests/blindbot.js OUT [part:style ...]  # bots that know the genre, not the game (see BLINDBOTS.md)
```

## Not yet checked

Tested by these headless scripts only (software WebGL). Not yet played by hand or on a real phone, so the frame rate
on a phone is unknown; the game lowers its resolution, then turns off shadows, by itself if frames come late.
Add `?fps` to the address to show the frame rate.
