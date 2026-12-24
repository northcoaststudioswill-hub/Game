# THE UNWRITTEN — Genesis Build 001

A playable third-person vertical slice built with three.js. Its job is to establish the game's
visual identity, its main character and the feel of moving through its world — not to be the game.

Humanity has vanished. You are an artificial consciousness rebuilt from human memories.
**The world is accumulated time. You are accumulated memory.** The two are drawn with two
different techniques, so you can tell them apart from the graphics alone:

| | Technique | Built from |
|---|---|---|
| The character | **Contour Anatomy** | A hollow body drawn entirely with lines: closely spaced anatomical contours that widen into ivory lamellae over muscle and bone and thin to luminous threads in the grooves between, over an amber interior with energy pathways and joint cross-sections. Generated from lofted guide surfaces on a full skeleton |
| The world | **Sedimentary Reality** | Stratigraphic columns that drive both the geometry (ledges, recesses, joints, erosion) and the shading of every rock, wall, tree and floor |

## Play

Open `index.html` — it is a single self-contained file (no server, no assets).

### For playtesters

From the title screen:

- **Wake** is the story: three acts, then a road out of the valley and down through the country past it. He wakes again where he last stood somewhere quiet. A line at the top left always says
  what to do next, and a hint appears under it if a step takes a while. The journal's first page,
  *The way*, shows all three acts and a list of **Things to try**, one for each of the game's systems.
  - **I · Waking**: out of the Waking Chamber (the door is shut: his right arm wakes at it, and opens it), up to the Clay Shelf, down to the Listening Hollow to
    meet Oru (first contact: how you greet them matters).
  - **II · Belonging**: learn three of their names, do something the Hollow will remember you for
    (the water, the stones, the Chimneys, the echoes...), and have Oru sing it onto your spire name.
  - **III · The Last Line**: walk to the Edge, cross the last line and face the Drafts, go back and
    tell Oru, then walk with all of them to the Mouth, where they sing out over the line. That is the
    ending: a closing card, then you can keep walking.
  - **IV · The Way Down**: the way out. East past Liri's stones, through the Low Gate and down
    Kolu's Way (three song-stones, the opened Row 18), to the head of the Makers' stair above Ahn-Meru.
    It can be walked any time; after the ending it is what the line at the top left points to.
  - **The Descent** (the first level): down the Makers' stair to Kolu's fire at its foot, a loop out through the
    fallen domes to the Striker in the round, and a slab that opens home from the far side.
  - **Ahn-Meru** (the second level): from the bend below the round, a cleft through the ridge to the low hollow.
    Rest in Brann's dome, go round outside the ring of domes and up onto the fallen spire top, walk it to its
    broken end and drop onto the spire floor, where the Setter works. Beat it and the way west opens to Brann's door.
  - **The Clay Pits** (the third level): beat the Setter and the road east from the spire floor opens too. Rest at
    the pit-head on the rim, spiral down the benches to the floor, where the pug-mill works the wet clay. Beat it,
    knock out the peg at the cut stair's foot, and the stair takes you straight back up to the pit-head.
  - **The Low Country** (the open land): that same peg fits the bar across the road round the pit's north side. Past
    it there are no walls: a wide country with a way-house at its crossing of roads and four big places round it, in
    any order you like, with sounding posts to travel by and a map in the journal.
    Finish one of the four and something of it stays with you: it shows on his body, and changes a move you already
    have. Each means something to one of the Ouren, so take it home: strike a post, and choose the Low Gate.
- **If the fights are too much:** Settings, *Blows he takes*: Full, Softer or Light. Nothing else changes.
- **Sandbox** skips the story: everyone already knows you, nothing is saved. Pause, then *Sandbox*,
  to set the time of their day (and speed it up), jump to any place, start any of their five
  stories beside whoever leads it, take the Mason's Arm, mend, or play the ending.
  The row *New: fighting, writing and the Drafts* puts you straight in front of each milestone-1 thing: the high
  sherd, a Gesture (for the parry), a Draft to bind, *After the song* (to finish one), Oru (to show
  the line), and full light.
- **Start over…** in the pause menu forgets everything, for the next tester.
- **Saves** (title and pause menus): three slots, each remembered by itself as you play, and a
  **save code** to carry a slot to another device (copy it here, paste it there, *Load a code here*).

New in milestone 1 (toward the full First Stratum):

- **Day and night.** The light follows the Ouren's own day (eight minutes): first light with the dawn
  song, midday, the evening song at sunset, and a moonlit night with stars, lit hearths and the jars'
  glaze glowing. Stay up for the night gathering. (Laboratory → *Light follows their day* turns it off.)
- **Writing.** Past the Mouth, on ground nobody finished writing, he learns to lay line of his own:
  raise the writing hand, look where the line should go (look up and it climbs), and strike to lay a
  ladder of light you can walk on. A line drawn through a Draft holds it. It costs light, which comes
  back by the hearths and near the Ouren. Something glints on a pillar past the line, too high to climb.
  The Ouren see what he writes: lay a line near them and they turn to it (on their own written ground
  it fades fast). Once he has written, Oru has a new thing to talk about.
- **Finishing a Draft.** After the song, a second line through a Draft your line already holds
  finishes it: inked all the way up, it looks at him, then out over the written land, and stays. Saved.
- **The Gesture**, a third kind of Draft: a quick sketch that darts in and out.
- **The parry.** A Draft flickers the moment its stroke is decided; strike back then, facing it, and
  the blow is turned aside and it reels open.
- **A score**: slow, generative, by place (warmer at the Shelf, older among the Makers' walls, open
  and sparse past the Mouth), lower at night, a pulse when the Drafts hunt, and a swell at the ending.
  Settings → *Music*.

First-time tips appear once each, when they first matter (the wary Ouren, listening, the journal,
the Mason's Arm, the last line, coming apart, the wave of light, watching one of their days).

| | Keyboard + mouse | Xbox controller | Touch |
|---|---|---|---|
| Move | WASD | Left stick (analog) | Left thumb — push past the ring to sprint |
| Look / zoom | Mouse / wheel | Right stick / D-pad up (with LB: out) | Right thumb / pinch |
| Sprint | Shift | LB or L3 | (stick past the ring) |
| Jump, ledge climb | Space | A | Jump |
| Dodge (safe for its first third of a second; press again late in one for the next) | Q or right mouse | B | Dodge (straight left of Strike) |
| Crouch | C | R3 | Crouch |
| Strike (3-hit chain; turns to and lunges at the best Draft ahead) | Left mouse or J | X (RB too, until the plumb is his) | Strike |
| Heavy (hold to charge, release: a two-handed blow that breaks the ground in front) | K, or keep holding Strike | RT, or keep holding X | keep holding Strike |
| Aim the ray arm, and fire (hold the fire button to gather a stronger shot) | hold right mouse, then left | hold LT, then RT | Ray, then Fire |
| Focus: lock on (hold; flick look to switch) | Z or middle mouse | LT, near a Draft | Focus (appears with a Draft about) |
| Hold a pose (once remembered, with nothing to reach) | hold E | hold Y | hold Reach |
| Interact | E | Y | Reach (appears when in range) |
| Walk toggle | X | — | — |
| Become a wave of light / return | R | Back or D-pad left | Wave |
| The arm up, and staying up (strike then fires) | G | D-pad right | Ray |
| Writing hand (past the Mouth; strike lays the line) | T | D-pad down | Write |
| The plumb: throw, and call it back (once found, in the Low Country) | V | RB | Plumb |
| Climb what moves: jump at its flank, push up; hold on when it shakes | Space, W; hold E | A, left stick; hold Y | Jump, left thumb; hold Reach |
| Pause (controls, settings, laboratory) | Esc | Start | ❚❚ (top right) |
| Journal | Tab | Start → Journal | ▤ (top right) |
| Laboratory | L or ` (or from the pause menu) | pause menu | pause menu |
| First-steps card | H | — | — |
| Answer (while choices are open) | 1 – 4 | A / X / Y / B | Tap the choice |

**Fighting.** A blow lands only where the hand actually goes; each swing strikes everything it passes
through once. A strike turns toward the best Draft in front and lunges to close the gap (Settings →
Combat → Strike aim: Free turns this off). Strike at a sprint for a running lunge, in the air for the
plunge (it drops onto the target and breaks the ground around him). Hold Strike, or RT / K, for the
heavy: it charges while held and comes down on release, striking everything in front. Dodge just as a
blow comes and time slows: strike at once for a riposte at twice the force. A reeling Draft takes more.
While he aims he squares to the mark in the middle of the view and walks any way without turning from it. Held on,
the fire button gathers a stronger shot; fire too fast and the arm has to cool. Blows freeze for an instant by weight, push the
camera along them, throw paper and graphite, and pulse the controller (Settings → Combat → rumble);
a finishing blow slows the world for a breath.

Things to try in **The First Stratum**: wake in the chamber, walk the passage, take the stairs down
to the basin, cross the bridge, reach into the memory on the dais (your right arm rebuilds itself
into the Mason's Arm for 45 seconds), strike the loose stele west of the stream with and without
it, climb the ruin ledges in the east and jump the gap, then walk north under the arch to the edge
of the land.

Small things to do along the way:

- **The Chimneys** (north-west, beside the path to the edge): six wind-cut pillars, each a climb or a
  jump above the last, up to Hiv's Seat, with the whole valley below.
- **Hiv's stones**: four tall pierced standing stones lie fallen around the valley (west of the
  stream's source, by the northern path, at the east of the basin, and on top of the Chimneys). Raise
  them; set upright with the hole turned toward the Hollow, each one whistles in the wind.
- **Liri's stones** (the east pool, where the stream ends): six stepping stones, each with its own
  note when you land on it. Kneel at the listening stone on the bank and the water sings a phrase,
  lighting the stones as they sound; hop them back in order. Three phrases, each one longer.

Each of these is noticed in the Hollow: Oru and Brann talk about them, and they are sung onto your
spire name (two of them carry deed names).

The first people you meet live right outside the Bright Door: **the Clay Shelf**, a household on the
terrace east of the plaza where the best clay is dug. Two dwellings backed into the bank, a kiln that
glows and smokes, a rack of unfired pots, the clay pit and its spoil heap, a hearth ring, and a frame
of chimes. Three of the Hollowfolk live there on their own day:

- **Hann**, big, ochre and unhurried, digs the clay every chamber in the valley is fired from, carries
  it up to the rack on their head and fires the kiln. Before the Hollow has met you, Hann points you
  down the valley: "Oru. Go down to Oru."
- **Darra**, small, rose and loud, watches the Bright Door all day. Seeing you come out of it, Darra
  runs all the way down to the Hollow to tell Oru (Oru says so, when you get there). Darra copies you:
  hops when you jump, crouches when you crouch, runs after you when you go thin as light, and comes to
  sit beside you if you stand still a while.
- **Umu**, tall, pale and shy, hangs the chimes, cut from cracked chambers, and drums for Hann's
  digging. Umu goes indoors from a stranger who comes too close before they know him, and from the
  light-arm, and peeks out once it is quiet again.

The chimes swing and ring in the valley's gusts, when Umu tends them, when you walk through the frame,
or when you touch them (**E / Y / tap**). Passing each other, all the Hollowfolk nod or wave and chirp;
when you answer Liri's water or raise one of Hiv's stones near them, they clap and jump.

**Their days are not all alike.** Each of the Ouren has a schedule, but on some days one stretch of it
is swapped for something else: Brann walks up to the Shelf to see Hann, Darra goes down to sit with
Oru, Umu tunes a chime that is not finished. They visit each other, stand in company and talk. And
each of them is in the middle of something of their own, a story that moves on a little each day,
but only while you are there to see it (stay near the one leading it):

- **Hiv's split stone** (Brann): clay for the crack, a deeper seam, the jar carried down, the stone
  stood up beside the bench, where it whistles.
- **Darra's note** (Darra): singing along at the spire, practising alone at the Shelf's edge, and at
  last singing it once, at the evening gathering.
- **A chime from Liri's cup** (Umu): asking Brann for a cracked chamber, cutting it, hanging the
  eighth chime.
- **The long firing** (Hann): loading the kiln, sitting up with it, opening it in a cloud of moths.
  It comes round again every few days.
- **The quiet past the line** (Oru): taking Darra to listen at the Mouth, and singing out over the
  Margin, where the Drafts stop to listen.

What you have seen goes into the journal under *Their days*, and they talk about it afterwards.

Between the Hollow and the Shelf the Ouren have worn their own track across the basin and up the slope
east of the plaza, marked by three small pierced stones like the Hollow's own. Glaze moths, little
moths with wings like fired glaze, keep to the places with something to come to: the Shelf's hearth, the
Hollow's garden, the stream banks, Liri's stones, the ruins, the dais and the foot of the Chimneys. They
settle and fan their wings, scatter when you come near (sooner when you run) and drift back once you
are gone or have stood still a while.

West of the bridge, past the pierced marker stones, is **the Listening Hollow**, where two of the
Hollowfolk live: Oru, an elder memory singer, and Brann, a sculptor who mends chambers and distrusts
strangers. They keep a daily rhythm of eight real minutes: work at the bench, singing into the spire,
tending the crystal garden, walking out to Hiv's whistling stones, watching the valley, and gathering
to sit round the listening stone. They are never just standing there: they hear a hard landing and
flinch (and, once they know you, laugh at themselves), tilt their heads and point when you jump or
climb, return the stone-greeting if you crouch facing them, greet you when you come back after a
while away, mind their space, glance up from their work at you, and look about when left alone. Oru
(or Hann) will fall in and walk beside you for a while, and sit down next to you if you stand still; Brann, at the bench, holds up a chamber and strikes it
for you to hear. Each wears their spire name as **note-cords**, a glazed bead for every note,
swinging from the back of the head: Oru's sixty-one hang halfway down their back. Walk in unarmed and they will notice you. First contact is played, not
watched: you answer with your body (kneel, hold out a hand, show the light in your chest, or raise
the ray arm), and each of them remembers what you did. Their language is resonance. You understand
a little more of it as you spend time with them. Once they have named you, **E / Y / tap** near one
of them to listen.

**Names.** Among the Hollowfolk (who call themselves the *Ouren*, those who sound) a name begins with a
note: the first sound a chamber gives when it is struck after firing. Their spoken name is that note
put into a mouth, their deed name is what they do, and the spire keeps a longer name for each of
them that grows a note at a time. You learn a name by hearing someone say it aloud, and until then
you know them only by how they look ("the broad red one"). You are the first name the spire has
kept that has no note in it. In later meetings you can ask about someone's name (touch your chest,
then turn your palm to them); if they trust you enough, they strike their chamber and tell you.
Everything learned goes into the **journal**: names and meanings, each person's first note, what
they remember of you, their customs, the words of theirs you understand, your recovered memories,
and the places you have walked.

**The Drafts.** Past the last line (the ruled cut across the valley by the boundary stone) the ground was
never written: it is bare, a page. The Makers' unfinished figure sketches still live there, drawn as pencil
on paper and *finished unevenly*: the parts their maker worked are solid hatched paper with an inked edge, the
rest is still construction (rings round the limbs, a box for the hips, a gap at the waist crossed only by the
line of action). They leave pentimenti (faint lines of where their limbs just were), are redrawn twelve times
a second, and leave graphite scuffs where they step. See WORLD.md, "The Drafts", for the whole design.

- *Scrawls* (tall; one worked hand, one abandoned arm), once alarmed, draw themselves up
  from the feet and **measure** you (arm out, thumb up, a dashed sight line to you and your height bracketed),
  then stalk, rub out and redraw their own limbs, rear back and swipe (12; two at a time at most; dodge through
  it). Two rays or three blows. Blows tear holes in the paper.
- *Hatchers* (a shading study on its knuckles) keep their distance and throw bundles of loose hatching pulled
  off their backs (7 each). The bundles on its back are its ammunition; with fewer than three it backs off and
  redraws them. The strokes cross the last line and are rubbed out about eleven steps onto written ground.
  One ray or two blows.
- When a ray decides one, ink floods from the wound and for a moment it is finished, every line inked in, before
  it comes apart. It leaves a **kept line** (a terracotta spiral): walk into it to mend 20. Health also mends
  slowly when left alone (faster on written ground). If you are undone you are rebuilt where you last stood on
  written ground.
- They will not cross the last line. What you see them do goes into the journal under **Unfinished**.
- **They are not always hunting.** They draw themselves up whenever you come near the Margin, and the alarm is
  shared: step onto blank ground near them, raise the arm near them, strike or fire, and they all come; stay
  across the line with empty hands for a while and they go back to their own lives (`drafts/life.js`). Scrawls
  trace the still life with their worked hands (what they trace fills in, then slips back), come to the line
  opposite you and **mirror** you (walk, crouch, jump, thin to light; keep still and they measure you), and
  reach across the line toward the moths. Hatchers groom each other's backs and hunker. Any of them will take
  a kept line you leave lying, and be more finished (and harder to undo) for it. When Oru comes to the Mouth
  to listen to the quiet, they come to the line opposite and study the Elder.

**The Margin.** Past the last line: **the Still Life** (a giant drafted plinth with a ball, a block, a cone and a
jar, finished unevenly), **the Unfired Row** (jars set out past the line, each drawn less than the one before,
the last a ring on the ground), and **the ruled ground** (the Makers' perspective: lines ruled across the bare
ground toward a vanishing point past the Edge, lifting off it to meet a horizon line ruled across the empty
air at the height of an eye). `drafts/study.js`.

**The Model's Stand.** At the Margin's east end, against the great banded wall: a low stand of the kind a model
stands on, and on it **the Sitter**, a life drawing twice the size of life, still holding the pose (weight on one
leg, a hand on its hip, looking out over the blank). It wakes when you come up close and fights alone: the others
hang back while it is up. It sweeps (it flickers first, so it can be parried); it lifts a knee high and stamps,
breaking the ground round it (jump, or dodge as the foot comes down), and then kneels, open, taking blows
harder. Light blows tear it without moving it: only a heavy, a plunge, a riposte, a parry or every fifth blow
makes it reel. Once, past half torn, it rubs itself out to draw itself again, mending; strike it to break that
off, or bind it in a line. If you leave, it walks back to the stand and takes up the pose again. Undone, it stays
undone, and where it stood there is an echo: Ochre, who drew it, still looking up at the stand.
`drafts/sitter.js`; sandbox shortcut "The Sitter".

**Holding a pose (Ochre's memory).** Hearing Ochre's echo, he remembers how Gault stood. With nothing to reach,
hold Interact and he takes the pose: weight on one leg, a hand on the hip, looking out. Past the last line, after
a moment the hunt goes out of the Drafts: whatever they were winding up to, they let go, and they come and stand
round him and draw him (the Scrawls measure him and trace his outline in the air; the Hatchers crouch and hatch).
A blow breaks the pose; a crumb's nibble does not. When he moves they leave their drawing of him on the ground
where he stood (further along the longer they drew: construction lines, then a figure with rings round every
limb, then a hatched shadow), and let him be for a while, longer the longer they drew. A blow straight out of the
pose at one that is drawing him is an **ambush**, twice as hard. The Sitter is not fooled. Darra copies the pose.
`drafts/portrait.js`, `drafts/life.js` ('sit'); sandbox shortcut "Hold a pose".

**The Ouren and the Drafts.** The Ouren cannot see them. Oru walks out to the Mouth each midday to listen to
the quiet past it; when Drafts gather at the line, Oru hears a scratching where nothing should sound, and
after a while leaves and does not go back that day. Fight Drafts where an Ouren can see you and they are
baffled, not frightened (*"What are you striking? There is nothing there. ...Is there?"*). Come back to them
cracked and the ones who know you **mend** you: Oru sings a long note into you, the clay-workers press slip
into the cracks. Each has something to say about it afterwards, once.

**Moths, among the others.** Glaze moths never cross the last line. They scatter from Drafts and from anyone
running; Darra, at play, chases them, hopping after them and laughing; and one will come and settle on the
head of someone keeping still at quiet work (Umu at the chimes, Oru at the spire), until they move.

**Small lives, and how they connect.** **Sherdlings** (*the little rows*) wear pieces of broken listening jars
as shells: six legs, eyes on stalks. Rush them and they hide under their shells; crouch and keep still and a
bold one taps your foot and may follow you. They gather to listen when the Ouren sing, chime or drum, swap
into the cracked pots Hann sets out by the kiln, get shooed off Brann's bench, are chased by Darra (who kneels
to look in when one hides), carry glaze moths on their backs, and by the Mouth come to the last line to look
across it. They can see the Drafts and hide from them. Past the line, **crumbs** (eraser crumbs, alive) fall
where the Drafts correct themselves; they eat the Drafts' footprints, gaps into the ruled ground, and kept lines
left lying; they grow, split and dry out; they nibble at you if you stand still on blank ground. Scrawls
**stamp** on them; Hatchers go along the eaten lines and **re-rule** them. All of it goes into the journal
under **Small lives**. The connection map is in WORLD.md, *The ecosystem*.

**The valley remembers.** Seven *echoes* wait where the people who lived here once stood: a figure
drawn in light, kneeling in the chamber, crouched at the stream with a child, cutting stone on the
ruin ledges, sitting at the edge of the land watching the last lights go. They brighten as you come
near; **E / Y / tap** to reach into one and hear what was said there. Once Oru has named you, sit
with Oru (the *Sit, and wait for Oru to remember* answer) and Oru sings a history of the Hollow at
the listening stone: how the Ouren woke in rows, how the spire was raised, what going quiet means,
what happened to the hollow down the valley, and who the Makers were. Oru only sings what Oru trusts
you with. Some echoes and histories turn out to be about the same place. And as you understand more
of their language, the places you walk through gain their names for them (the Listening Hollow is
*Ahn-Velu*; the stream crossing is *Rhu-Liri, the Long Voice*). Echoes and histories are kept in the
journal.

Six **sherds** of the Makers' listening jars lie where the rows once stood, marked by a faint teal
glint; each carries a stamp in the Makers' hand that he can somehow read. Hold them out to the
Hollowfolk and each understands something different: Brann knows it is not a stone, and with three of them Oru strikes one, hears a chamber no one is in
yet, and has a verse to sing that no one sings. **Kneel at the foot of the spire** and the wind finds
one of the *quiet* (those who have died, kept a note each), one at a time: who woke first, who
crossed the water and gave the stream its name, who went down the valley and did not come back.
Once Oru knows what the sherds are, you can lay them in rows at the Hollow's east edge, facing
up-valley, the way the Makers set the jars.

Your own **spire name** begins with a silence. Each time the Hollow remembers you for something
(kneeling the first day, hearing the Makers, bringing the unwoken home…) the spire hears it; ask Oru
what the spire keeps of you and Oru sings one more note onto your name. With three, you are given a
deed name. The Makers in the echoes have names too, for the stone they were named after (Ashlar the
mason, Kaolin the potter, Mica the child at the water).

The valley still carries what the Makers left: rows of broken jar rims across the floor, numbered
by marker posts; the ruin of the low kiln where the Hollow is now; and six stones cut in their
script (level strokes, like beds of stone), which he can read and the Hollowfolk cannot. The
pierced stones on the way to the Hollow whistle when the wind gusts through them.

The canon behind all of it (timeline, the Makers, the Ouren, the walkers, what is never said) is
in [WORLD.md](WORLD.md).

**Interface.** A title screen, a pause menu (controls for every device, settings that are saved
in the browser, the laboratory) and the journal, all navigable by touch, mouse, keyboard or
gamepad. While playing, only integrity (top left), the pause and journal buttons, a place's
name as you enter it and one context prompt are on screen. On a phone in landscape a conversation
puts the line at the bottom left and the answers where the action buttons were.
The longer text about a place or a foe stands above him on a big screen, and down the left side on a phone
held sideways, by touch or with a pad, clear of him and what he is fighting.

## Develop

Before committing: `node build.mjs`, then `node tools/regress.mjs` (scripted checks of boot, saves,
day and night, writing, binding, finishing, the Ouren's reaction, the parry, a story and the ending;
a few minutes in software rendering; exit code 1 on a failure; name checks to run only those).
`node tools/mix.mjs` renders a set of scenes through the real audio graph offline and checks the levels
against the targets written at its top.

```
npm install
node build.mjs            # minified single-file build -> index.html
node build.mjs --dev      # unminified
node build.mjs --dev --serve   # rebuild + serve on :8080
```

Headless checks (Playwright + Chromium): `tools/play.mjs` (scripted input), `tools/tour.mjs`
(screenshots from given viewpoints), `tools/poses.mjs` (animation pose strips), `tools/mobile.mjs`
(phone viewport with real touch events). Screenshots land in `shots/` (git-ignored).
`?world=test` loads a grey-box world for controller work; `?lab` opens the laboratory at start.

## How the character is built

Nothing on the character is a textured mesh; `anatomy.js` is the only place its form is described.

- **Guide surfaces.** Each region (torso, head, arms, palms, fingers, legs, feet, toes) is a loft
  through authored cross-sections along a bone chain.
- **Muscles drive both form and line.** A region lists its muscles and bony landmarks once
  (`{u, th, su, sth, shear, taper, amp}`). The same list raises the guide surface (the sculpt) and
  defines a 0..1 *plate field* (where the surface is closed).
- **Contours.** Rings are cut through the guide surface at a spacing and tilt that follow the
  anatomy (pectoral fibres, the abdominal chevron, the forearm's twist). Each ring is a ribbon lying
  in the surface whose width follows the plate field: nearly touching its neighbours over a muscle,
  a hair-thin luminous thread in a groove, joint or hollow. Plate outlines are traced from the same
  field by marching squares; ribs, tendons, the navel, ears and facial features are drawn as lines.
- **Inside.** Back faces form an amber inner wall; the far-side contours, energy filaments from a
  heart to every extremity, and cross-section discs at the joints are drawn in front of it and seen
  through the open grooves under a thin glass shell.
- **Hair and tail.** Hair is strands cut from the skull by planes hinged on a brow-to-knot axis; a
  tail of filaments leaves the knot with follow-through.
- **Distance.** Once neighbouring contours are closer than about two pixels they cannot be drawn as
  lines without shimmering, so the in-between ones dissolve into the surface colour they average to
  and every fifth carries on as the visible contour (`FUSE_FN` in `contourMaterials.js`).
- **Reinforcement.** The right arm has a second loft and contour arrangement baked as a morph
  target; recovering the memory sweeps its contours across.

`node tools/studio.mjs out.png '<json>'` renders the character alone on plain backgrounds (any yaw,
distance, pose, construction view); `tools/mobilecmp.mjs` compares densities at phone scale.

## Structure

```
src/
  main.js                 wiring + frame loop only
  config.js               every tunable value, serialisable (lab export / restore)
  core/math.js            noise, easing, seeded RNG
  core/audio.js           procedural sound: wind, the stream, footsteps by surface, strikes, cairns, the memory chord
  render/lamps.js         three real point lights for all the places' lamps (a changing number of lights remakes every shader)
  render/warm.js          shaders made ahead: behind the title, then a few milliseconds a frame
  render/post.js          the picture pass: valley haze, the unwritten lowlands, sun shafts, the grade, memory/waveform moments
  character/
    skeletonDef.js        proportions -> joint hierarchy (53 bones, fingers included)
    guideSurface.js       lofted guide surfaces + shared smooth skin weights
    anatomy.js            the anatomy definition: regions, muscles (form + plate field), features, hair, the reinforced arm
    contourBuilder.js     turns anatomy into batched ribbon / shell geometry (with morph targets)
    contourMaterials.js   shaders for lamellae / threads, inner wall, energy, sections, glass shell, eyes
    character.js          assembly, construction views, energy events, reinforcement
  animation/
    pose.js  rig.js       flat pose format; FK trunk + analytic two-bone IK
    motions.js            procedural idle / gait / air / dodge / climb / reach; the blows' timings
    strikes.js            his blows and his guard as keyed poses (gather, coil, hips, contact, hold), run through smoothly
    animator.js           blending, lean, landing spring, foot planting, energy response
  physics/
    colliders.js          height function + boxes / ramps / stairs / cylinders / ring walls
    controller.js         kinematic character controller (state machine)
  camera/  input/         orbit camera with collision (climbs over a wall close behind him, steps past his shoulder with
                          his back to one, passes pillars and jars); keyboard-mouse, gamepad, touch
  world/
    strata.js             stratigraphic columns, atlas, stratify(): layers -> geometry + shading
    sedimentMaterial.js   the sediment shader (inside three's lighting / shadow / fog)
    close.js              near detail on what is built and on props (grain, tool strokes, pits, smoke), from the ground's tiles
    sedgen.js             generators: buttes, sweeps, prisms, wall strips, domes, discs
    layout.js             site plan + the analytic terrain height function
    firstStratum.js       the level: geometry batches + collision shapes
    places.js             named places (shown as you enter them, kept in the journal) and the Hollowfolk names for them
    flora.js water.js sky.js distant.js terrain.js
    lod.js                drawing less: big meshes cut into map squares, coarser copies for shadows and far off
    small.js              small loose things: no shadow past a distance set by their size, then not drawn
    moods.js              each place's grade, haze and 'how written' it is (blended by where he stands)
    fauna.js              glaze moths (swarms that scatter from him and drift back) and drifting dust
    sherdlings.js         the little rows: colonies, hiding, curiosity, listening, shell swaps, Brann's shooing, the line
    lives.js              his notes on the small lives (the journal's Small lives page) and the ecosystem map
  gameplay/
    playerState.js        health, attributes, memory abilities, anatomy slots, progression, choices
    journey.js            the three acts (read from what has happened), Things to try, first-time tips
    interaction.js        interactables and silent narrative / encounter volumes
    memoryFragment.js  strikeStele.js  cairn.js (knock-down sediment cairns that re-stack)  effects.js
    pool.js (Liri's stones: chime stepping stones and the call-and-answer phrase)
    standingStones.js (Hiv's fallen pierced stones, raised and joined to the wind's whistling)
    waveform.js (phase shift: light climbs through him, he becomes a steerable waveform and back)
    aim.js (aiming: what the mark is on, the shot, the heat)   brightDoor.js (the shut door in the chamber)
    abilities.js (what has woken in him, the lessons, the journal's list)   whereabouts.js (where he wakes)
    rayArm.js (the forearm assembles into a light projector, blueprint first; beam, aim assist)
    plumb.js (a mason's bob on a line of his light: thrown, lodged, called back)
    lightLines.js (camera-facing light strokes shared by the waveform, the ray arm and the echoes)
    echoes.js (figures of the people who lived here, drawn in light rings where they once stood)
    sherds.js (pieces of the Makers' listening jars, with their stamps; carried and shown to the Hollowfolk)
    traces.js (the jar rows, the low kiln ruin, the Makers' inscribed stones and their script)
  drafts/                 the Makers' unfinished sketches, hostile
    anatomy.js            body plans: joints, primitives with how finished each is, line of action, quills
    body.js               bakes a plan into one geometry (finish, part and accent per vertex)
    draftMaterial.js      the pencil-on-paper shader (rigid-part skinning, hatching, finish edge, tears, ink, erase)
    draft.js              what every Draft shares: life cycle, damage, graphite construction, pentimenti, scuffs, notes
    scrawl.js hatcher.js  the two kinds: how they think, move and pose (hunting)
    motion.js clips.js    how they move: keyed wind-ups, strikes and recoveries, planted feet, the push of a blow, felling
    heft.js               the weight of the three level bosses (Striker, Setter, mill): rock, recoil, settle; drawn only
    life.js               what they do when not hunting: tracing, mirroring, reaching, grooming, taking kept lines, watching the Ouren,
                          stamping on crumbs, re-ruling the eaten ground
    crumbs.js             eraser crumbs: shed by corrections, eat scuffs, ruled lines and kept lines, split, dry out
    study.js              the Margin: the still life, the Unfired Row (Drafts that never wake), the ruled ground, the model's stand
    sitter.js             the Sitter: the large Draft on the model's stand (sweep, stamp, kneel, redraw, poise)
    portrait.js           the drawings of him the Drafts leave when he holds a pose for them
    notes.js              what he has seen them do, for the journal
    drafts.js             the rules around them: the shared alarm, the last-line leash, wake range, attack slots, thrown strokes,
                          kept lines, damage, knock-back, rebuilding him
  hollowfolk/             the Hollowfolk (Resonant Ceramic) and the Listening Hollow
    sdf.js mesher.js      distance-field sculpting; surface-nets meshing, time-sliced across frames
    anatomy.js            the species: skeleton, sculpted body / head / hands, landmarks, nails, faces, expressions
    build.js material.js  an individual from a definition: skinning, pigment, occlusion, morphs; the ceramic shader
    roster.js             Oru, Brann, Hann, Darra, Umu: anatomy, pigment, temperament, voice
    animator.js           procedural walk, IK arms and legs, sitting, gestures, ten emotions, eyes and lids
    hollow.js             the outpost: dwelling, spire, listening stone and seats, bench, shelter, garden, signs;
                          the Clay Shelf (CAMP): two dwellings, kiln, rack, pit, heap, hearth, chime frame
    village.js            persistent records, daily schedules and day variants, visits, steering, perception
    stories.js            their days: five story arcs in beats (cast, places, lines, journal notes), day variants
    reactions.js          the living layer: startles, wonder, greetings, personal space, walking and sitting with him,
                          copying him, pointing the way, cheering, idle life, barks
    campLife.js           the Shelf alive: swinging, ringing chimes; the kiln's glow and smoke; drum and dig sounds
    cords.js              note-cords: bead chains hung from the head (Verlet), a bead per spire-name note
    voice.js              resonant voices (buzz + breath through a chamber comb and formants), song, the spire's hum
    encounter.js          first contact and later conversations, staged live; memory and trust
    lore.js               names and naming customs, their words, Oru's histories, the quiet in the spire, journal memory text
  ui/
    theme.js              the interface's design language: tokens, strata rules, line icons, key glyphs
    hud.js                integrity, place names, prompt, toasts, notices, pause / journal buttons
    menu.js journal.js    title, pause, settings, controls; the journal
    dialogue.js touch.js  conversation lines and answers; touch stick and action arc
    lab.js                the laboratory panel
```

### Extending it

- **A new area**: write another `buildXxx()` like `firstStratum.js` returning the same shape
  (`group, collision, spawn, sun, hemi, fog, update()`); all generators and materials are reusable.
  Collision never reads render meshes.
- **A new anatomical modification**: add an `alt` loft to a region in `anatomy.js`; the builder
  bakes it as a morph target and `uMorph` sweeps the contours across.
- **A new ability / pickup / encounter**: `PlayerState.grantAbility()` and
  `InteractionSystem.add()`; see `setupGameplay()` in `main.js` for the complete example.
- **A new material family**: add a column recipe + atlas row in `strata.js`.

## Performance

Measured in the laboratory panel (FPS, frame time, draw calls, triangles, resolution).

- Desktop preset: ~2.1 M triangles a frame at the Hollow with its people there, shadows included, ~390 draw calls, 4096 shadow map.
- Mobile preset (auto-selected on touch devices): ~1.4 M triangles there, ~375 draw calls, 2048 shadow map.
- Everything static is merged into a handful of batches per material; ground plants are instanced;
  all banding comes from one small atlas texture and procedural shading — there are no image assets.
- Adaptive resolution lowers the pixel ratio only after sustained slow frames and raises it again when they are quick
  (a 60 Hz screen's 16.7 ms counts as quick). At its lowest, and still slow, the game draws less: shadows every other
  frame, no light shafts, no near detail (`setEase` in `main.js`). A very large screen is drawn at no more than about 4.2
  million pixels, a phone at one million, unless Settings > Picture > Resolution is Fixed.
- Never add a `THREE.PointLight` to a place: use `new Lamp(...)` (`render/lamps.js`). `tools/checks/warm.mjs` watches this.
- `tools/checks/makers.mjs` and `works.mjs`: what was left in Ahn-Meru, the pits, the Round and on the stair can be reached, blocks no way, and the land's edges are closed.
- The picture pass is one full-screen draw: three texture reads per pixel, plus 9 (phone) or 14
  depth taps for the sun shafts, only while the sun is in front of the camera.

### The picture

The scene is drawn into a multisampled half-float target with a depth texture, and one full-screen
pass (`src/render/post.js`) finishes it. From depth it rebuilds where each pixel is in the world:

- **Valley haze** pools on the basin floor and along the water and thins with height, lit toward the
  sun, so the far walls step back in layers.
- **The unwritten.** The lowlands below the northern edge, where the writing failed, fade to blank
  paper and keep their shape only as faint ruled contour lines and a surveyor's grid: an unfinished
  drawing, with a ragged edge where the last writing gives out. North of the arch, everything goes a
  little paper-pale.
- **Sun shafts** through the gaps between pillars when you look toward the sun.
- **Each place's mood** (`src/world/moods.js`, from WORLD.md): the Bright Door warm and close, the
  Clay Shelf terracotta, Ahn-Velu glazed and misty, Rhu-Liri cool and wet, the Makers' Walls dusty
  sepia, the Warm Stone golden, the Edge drained and pale. Moods blend by where he stands and ease over
  a second or two. Shadows never go black; they take the jars' teal glaze, highlights the cream of slip.
- **Moments.** Hearing an echo or taking a memory warms the frame and gathers light at its edges;
  answering the water and raising a stone do too, in their own colours. As a waveform he sees the world
  cooler and slightly split.
- A warm umber vignette and a fine fired-clay grain that also dithers the sky.

### The ground

The terrain shader (`src/world/sedimentMaterial.js`) draws the ground as WORLD.md describes it:

- **The last line.** A ruled line is cut across the valley at the boundary stone ("The writing ends
  at this line"). Past it the beds drain out of the ground and only faint guide lines are left, ruled
  for writing that never came; the sand ripples stop there too.
- **Rhu-Liri's banks** stay dark and damp a hand above the water.
- **Clay pans**: low flat ground the water leaves, dried and split into curled plates, in patches on
  Dunu's basin floor and on the trodden ground round Hann's pit (the same clay every chamber is fired from).
- **Mica** in the sand, flakes that catch the sun as you move, thickest by the stream where Mica was born.
- **Desert varnish**: dark streaks down steep rock faces, the stain of a long time.

By Brann's bench lies one of Hiv's pierced stones that the frost split, the crack round its middle
and a daub of Hann's clay pressed in, waiting to be mended (Brann says so, at work).

Past the Low Gate the ground has near detail as well (`src/low/ground/mat.js`: grain, stones, cracked clay, the
beds standing out of a rock face), and in the Descent, Ahn-Meru and the Clay Pits `src/world/underfoot.js` lays
loose things on it: gravel and blocks at the banks' feet, curled clay, broken ware by the domes, dry grass.

What is built has near detail too (`src/world/close.js`, within 10 m of the camera). `CLOSE` is part of every sediment
material except the ones that have the ground's own (`close: 0` turns it off, a smaller number weakens it). Props take
`fired(material)`, which is held to the prop, so it moves with it; `fireAll(group)` gives it to every bare
MeshStandardMaterial below a group, and `material.userData.plain = true` keeps one out. Call it before the first draw.

Whatever stands between him and the camera, his lines show through it faintly (`character.js seen()`).

Settings > Picture > **Atmosphere**: Full, Light (no shafts, 2× multisampling) or Off (straight to
the screen, as before).

## Known limits of this build

- The Hollowfolk remember you in this browser's local storage (`unwritten.hollowfolk.v1`); clearing
  site data makes you a stranger again. `__game.village.forget()` does the same from the console.
- Sound is synthesized (no recordings) and starts at the first touch, click or key. On iPhone the
  ring/silent switch mutes it.
- Water is shallow by design; there is no swimming.
- Perimeter cliffs are a heightfield plus free-standing mesas; they are not climbable.
- The lab's layer density / relief / erosion and world-detail settings regenerate the area (about a second).
