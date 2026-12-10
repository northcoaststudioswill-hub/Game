# Unquiet: character bible

How Ode and the Cantors look, move and fight, and where each piece lives in the code. Anything marked **(not built)** is a design target.

## The house rules

- **Read in one second, from the iso camera, at fight distance.** Every boss has one shape you could cut out of black paper and still name.
- **Silhouette first, then palette, then detail.** The body sets the outline, regalia adds the one thing you remember, and colour separates it from the floor.
- **Regalia tells you something.** What a Cantor carries shakes, swings or changes when they wind up or when the fight turns. If it moves, it means something.
- **Teal is ours, violet is theirs.** Teal (`#3fd6c8`) is Ode, the Static and Vesper. Violet (`#a24cff`) is the hum and the Cantors' attacks. Amber (`#ffa060`) is the danger floor for Vell and Mereth. Nothing on a Cantor uses teal.
- **No band, no singing.** Bells, lanterns, keys and hums only.

## How a character is made

- **Bodies, faces and clothes** are signed-distance sculpts, meshed once and skinned to one shared skeleton (`severed/si-build.js`). The cast definitions are in `severed/cast.js`: height, build, face, wardrobe and a personality block that drives the walk.
- **Regalia** are simple solids hung on bones (`severed/regalia.js`). Each set has a per-frame `tick` that swings and flickers it, and some have a `regPhase(n)` that the fight code calls when the phase changes.
- **The Echo**: every character trails two delayed copies of itself, tinted per character. Cantors' echoes are opaque and dark; ours are additive and bright.

---

## Ode, the lampbearer

**Who.** Woke at the Static's fire with a torch the hush can't put out. Not a soldier: a courier who kept going. The player's whole read of the game comes from how Ode moves.

**Silhouette.** Average height (1.74 m), a slight forward slouch, one shoulder lower. Torch up and out to the right. The bedroll across the upper back makes the outline unmistakable from behind, which is how you see Ode most of the time.

**Palette.**

| Part | Rust jacket (default) |
|---|---|
| Coat | rust `#5c2b14` |
| Cowl and scarf | deep teal `#143333` |
| Trousers | charcoal `#1a1a1c` |
| Strap, belt, satchel, knee wraps | worn leather `#331f12` |
| Buckle, flask, satchel stud | brass `#b38533` |
| Torch flame and wraps | teal `#3fd6c8` |

The other coats (Signal, Night run, Lamplighter red, Broken grey, Dawn, Unglazed) swap the coat, cowl, legs and shirt; the leather kit stays the same so Ode still reads as Ode.

**Kit, top to bottom.**

- Teal cowl with a short scarf tail that flies when Ode dashes.
- A spare wick tucked into the strap at the left shoulder, flickering teal.
- A satchel strap from the left shoulder to the right hip, painted into the coat.
- A rolled bedroll strapped across the back.
- A belt with a brass buckle; a brass lamp-oil flask on the left hip that bounces as Ode runs.
- A leather satchel at the right hip, flap darker, brass stud.
- Signal-wire wraps on the forearms (glow with Ode's echo colour) and leather wraps at the knees.
- Weapons in the right hand (or both): the Torch, the Wick Pike, the Wire Hooks, the Bellbreaker, Kesh's antlers.

**Movement.** Quick, restless, a little uneven (`pers` in `cast.js`: cadence 1.95, restless 1, asymmetry .16). Checks the wraps when idle. The dash leaves two afterimages; finishers freeze them.

**Code.** `CAST[0]` in `cast.js` (body and painted kit), `ode()` in `regalia.js` (bedroll, flask, wick), weapons in `si-anim.js`.

**Built from the old "next" list.**
- The bedroll comes off at camp and lies unrolled on the rug by the fire (`a.atCamp` in `ode()`, the bed itself in `hub.js`).
- The wraps fray the further a run goes: loose ends trail from the knees and wrists, one more every district or so, and are fresh again at camp (`a.fray`, set in `update()` in `game.js`).
- The coat carries a burn for each Cantor silenced, up to four: Orsolo, Vell, Mereth, Hollis (`odeBurn` in `cast.js`, counted by `burnsN()` in `game.js`). A new burn shows the next time Ode wakes at camp.

---

## The Cantors

Seven of them, each holding a part of Halcyon still with a hum. In order: **Hollis** (the First), **Orsolo** (the second, the north gate), **Aurel** (the third, the Listener, the Listening Halls), **Vell** (the fourth, the Bellyard), **Corra** (the fifth, the Glazeworks), **Mereth** (the sixth, the Honoured Garden), **Ismay** (the seventh, the Teacher, the Seven Seats). Hollis's halo has a disc for each of them.

### Cantor Aurel, the Listener, keeper of the Listening Halls (third of seven)

**Where.** The Listening Halls, end of district four, behind the guardian door. The arena is the oldest hall: round, cracked tiles in rings, great porcelain ears all round the wall.

**Who.** He built the great ears before the Hush, so the Halls could hear the whole city and nobody would ever call for help unheard. After the Hush they taught him which voice to listen for. He took his own eyes, so nothing would distract him from the hum. "Shh. There you are. Your heart is so loud, Ode. It always was."

**Silhouette: a stooped listener with a horn.** Long and tall (2.04 m), head tipped to one side, neck long. Shaved head, a linen bandage over the eyes, a brass ear-horn at the right ear.

**Palette.** Robe deep slate-blue `#333d52` with a pale hem band and a thin brass line. Collar porcelain-white. Light: listening blue `#8ad8f0`.

**Regalia (`aurel()` in `regalia.js`).** The bandage (its tail flutters), the ear-horn, and a collar of eight small porcelain ears sewn round his neck. `a.listen` makes the horn lift and the collar ears quiver toward a sound; `a.blind` takes the bandage off.

**Fight.** He goes where he last heard Ode, shown as a pale ring on the floor, not where Ode is. A strike carries ten paces, a dash seven, a Flare the whole hall, footsteps barely two. While he is attacking he is deaf. Quiet for a few seconds and he loses Ode and stops to listen. A strike from the silence lands at 2.2× and staggers him ("HE NEVER HEARD YOU"). A coil of Sparkwire buzzing on the floor lures him. Attacks: the lance (a long line), the pounce (he leaps onto where he heard you and lands in a ring), and from two thirds the shout (a cone). At two thirds he raises four great ears: while any stands he takes a third of the harm, hears farther, and the nearest ear spits hush at every sound. Break them (loudly) and he is open. At one third the bandage comes off and he sings: a ring spreads from him every few seconds and wherever it passes over Ode he hears him.

**Voice.** Phase 2: "Hush now. Let the hall listen with me. Every one of these ears was somebody, once." Phase 3: "I took my own eyes, so I would only ever hear the hum. Now listen to me sing."

**At camp.** Calder: "The man who built the ears, and he ended up the one who couldn't hear us." Pell is having a sign made about the coil. Sable ran barefoot under the Halls for six years and thinks he liked hearing someone run. Hollis: "Aurel is deaf now, after all that listening."

### Cantor Vell, the Ringer (fourth of seven)

**Where.** The Bellyard, at the end of district three, behind the guardian door. The arena is a belfry deck with four great bells hung round it.

**Who.** The loudest of the Cantors, and the only one who never speaks for himself: the bells do. He wears a bronze gag. "Every bell in this yard is mine, Ode. Listen. They all know your name."

**Silhouette: a bell.** Short and very broad (1.96 m, shoulders 1.32×), no neck to speak of, the robe flaring to a wide bronze lip at the floor. A curved yoke of five bells rises over his shoulders like a crown seen from behind. A hand bell as big as Ode's head hangs from his right hand.

**Palette.** Robe dark umber `#45290f` with three bronze lip bands at the hem `#a8753a`. Mantle green as an old bell `#4d7a66`, flecked lighter. Hood rust `#521f12`. Regalia bronze and verdigris. Echo: dim bronze.

**Regalia (`vell()` in `regalia.js`).**
- **The yoke:** five bells on a verdigris beam. They sway with his walk and jangle hard during every windup. That is the tell.
- **The hand bell:** swings slowly at rest, kicks hard on each strike.
- **The belt:** seven small bells on a rope.
- **The gag:** a bronze band over the mouth with an iron ring.

**Fight.** The README has the full move list. In short: phase 1 alternates the hand-bell clap (a cone), the toll (one of the hanging bells sends a ring with a gap), and a stomp. In phase 2 bells fall out of the rafters and Bellwardens come up the stairs. Phase 3 adds the peal (all four hanging bells in turn) and the clapper beam swept round the deck.

**Phase reads.** At two thirds he tears the outer two bells off his yoke; they drop and roll away. At one third the next two go, leaving only the big middle bell. You can tell his phase from his outline.

**Voice.** Phase 2: "Louder, then. Let the whole yard come down on you." Phase 3: "All of them now. All at once. Do you hear it, Ode?"

**Next (not built).**
- ~~The torn-off bells stay on the deck as obstacles that ring when struck.~~ **Built:** each torn bell drops onto the deck near him and stays there, solid. Strike one and it tolls, rocking and stunning any Stilled within reach (`deckBell`, `ringDeck` in `game.js`).
- ~~His death: the gag cracks and he makes one sound.~~ **Built:** as he falls the gag splits down the middle, the halves drop, and there is one cracked human note (`regGag` in `regalia.js`, `vellVoice` in `audio.js`).

### Cantor Corra, keeper of the Glazeworks (fifth of seven)

**Where.** The Glazeworks, end of district six, behind the guardian door. The arena is the firing yard.

**Who.** A potter. She made the glass chimneys for every street lamp in Halcyon, her mark (a little cup) pressed into each one. The morning after the Hush she was asked to fire people instead, and said yes, because nothing glazed ever cracks. She glazed her own hands first, to show the others it didn't hurt. It did. "Hold still, little cup. One more coat and you will never crack again."

**Silhouette: a kiln with a ladle.** Short and broad in the shoulder (1.9 m). A low hood. A long iron ladle held upright, its bowl of glaze glowing white and steaming over her head.

**Palette.** Robe kiln-brown, scorched near-black toward the hem, with an ember line. Leather apron `#26190f` run with pale glaze drips and a brass band. Hood fired clay. Face and hands porcelain `#ebe5db`. Light: kiln orange `#ff9a5a`; glaze white `#fff0d8`.

**Regalia (`corra()` in `regalia.js`).** The ladle (steam pulses, the glaze glows), and five fired cups on a cord at her hips that swing and chink, harder when she seizes.

**Fight.** Pour (a line of glaze discs along a streak), lob (glaze shots), throat (a pale cone; caught, Ode has no Flare or Spark for a few seconds). At two thirds she lights three kilns; while any burns she takes a third of the harm and the floor under Ode fires. At one third she glazes herself three coats deep; three strikes crack each coat; with all three off she is open, and she recoats ten seconds later.

**Voice.** Phase 2: "Light the kilns. Every one. Nobody leaves the yard unfired." Phase 3: "Then one more coat. On me. See? It doesn't hurt at all."

**At camp.** Calder: one of her firers walks out with her hands wrapped in rags ("She said it did. It hurt the whole time."). Pell: his mum's lamps had Corra's chimneys on them. Sable carried Corra's orders: so many cups, so many coats, by morning, never names. Hollis: "Corra fired every lamp in this city. Then she fired the people."

### Cantor Ismay, the Teacher, keeper of the Seven Seats (seventh of seven)

**Where.** The Seven Seats, end of district eight, behind the guardian door. The arena is the council floor, under the seven seats.

**Who.** The youngest of the Cantors. Before the Hush she taught the city's children to read. Afterwards she wrote the Seven Rules and taught them instead, at night, in their sleep, one a year ("seven little rules they taught me in my sleep"). Most of Halcyon can't remember learning them. They only know them. "Sit up straight, Ode. You were my best pupil."

**Silhouette: a schoolmistress with a pointer.** Tall and slight (2.0 m), perfectly upright, no slouch at all. A close white hood. A long white pointer tipped with brass.

**Palette.** Robe pale lavender-grey `#9a8fad`, buttoned down the front to a white high collar, with a violet band near the hem. Hood white. Skin pale. Light: council violet `#b08aff`. Paper slips cream `#ebe5d1`.

**Regalia (`ismay()` in `regalia.js`).** The pointer, and seven paper slips pinned down her front, flicking in a draught. `a.slips` sets how many are left; each broken rule tears one off.

**Fight.** She lays a rule on Ode about every six seconds. A shrinking violet ring at Ode's feet counts it down. Breaking the rule cracks her (8% of her life, a stagger, open). Keeping it mends her (6%). Rules: KEEP STILL (rings, broken by two dashes), KEEP YOUR TEETH TOGETHER (volleys, broken by a Flare), KILL THE LIGHT (dark, broken by three strikes on her), STAND IN LINE (five marching Stilled, broken by striking one; the whole line wakes). Between rules: the rap (a long pointer line) and fans of paper slips; from two thirds a ring, and quicker rules. At one third the council rises: every lit seat throws a verdict beam. The other Cantors you have silenced leave their seats dark.

**Voice.** Phase 2: "You have forgotten them already. Then we begin again, from the first. Quicker, this time." Phase 3: "All rise."

**At camp.** Calder: the kids in camp slept through the night; "Every time you break a rule they taught you asleep, you're a little more awake. You broke seven in one room." Pell practises not keeping his teeth together ("Turnips."). Sable kept her copied-out slips from Ismay's schoolroom and will just leave them in a drawer now. Hollis: "She cried, you know. Teachers do."

### Cantor Mereth, keeper of the Honoured Garden (sixth of seven)

**Where.** The Honoured Garden, end of district seven, behind the guardian door. The arena is a field of tombs.

**Who.** Gentle, patient, and the most frightening of them. She tucks people in. "Lie down, child. The stones are warm, and nobody will ever wake you."

**Silhouette: a headstone with a lantern.** The tallest Cantor bar Hollis (2.14 m) and the narrowest. A tall pointed pale hood. A long dark shroud down her back to the ground. A black crook taller than she is, hooked at the top, with a lantern on a chain.

**Palette.** Robe grave-grey `#5c665e` at the shoulders darkening to wet earth `#1a1c1a` at the hem, with moss flecks. Shroud near-black `#292b29` with a pale hem stripe. Hood bone `#bdbaa8`. Veil black gauze. Light: warm amber `#ffc070`; in her last phase, a low red `#ff5a30`.

**Regalia (`mereth()` in `regalia.js`).**
- **The crook and lantern:** the lantern swings against the way she moves and settles slowly; the flame flickers.
- **The veil:** black gauze from the hood's brim past the chin, with a row of bone beads. Nobody sees her face.
- **Three grave candles** float round her at shoulder height, turning slowly.

**Fight.** She keeps her distance: lantern fans, slow orbs, and the Honoured raised from their graves. At two thirds she lights four lantern stones round the garden; while any burns she is shielded (put them all out and she falls open). At one third she goes under the garden and comes up beneath Ode, three times, then staggers.

**Phase reads.** Phase 2: the candles spread wide and circle faster, toward the stones. Phase 3: the candles go out, and the lantern drops to a low red.

**Voice.** Phase 2: "Light the stones. All of them. She is cold." Phase 3: "Then I will come up and fetch you myself."

**Next (not built).**
- ~~While she is under the ground, her lantern stays on the surface, swinging above the hunting mark.~~ **Built:** the lantern hangs over the mark, trails behind as it hunts, and dips and flares when the mark stops (`burrowLamp` in `game.js`).
- ~~Who "she" is in "she is cold" is a lore thread for the journal.~~ **Built:** silence Mereth a second time and the journal gains *"She is cold"*: the nameless first tomb in the garden (`lo_she`).

### Cantor Orsolo, keeper of the north gate (second of seven)

**Where.** Orsolo's Gate, district five: the end of chapter one.

**Silhouette.** Broad and heavy (1.88 m), a wide brass collar over an indigo robe, a deep hood. The gate key across his back, as long as Ode is tall, its bow glowing violet.

**Palette.** Indigo `#17123a`, brass `#7a5921`, iron keys. Violet eye in the key's bow.

**Regalia (`orsolo()` in `regalia.js`).** A ring of six gate keys at the left hip that swing as he moves, and the great key on his back.

**Fight.** See the README. Rings, tolls, volleys, teleports, poise ("ORSOLO STAGGERS"). In the last third Hollis takes his strings.

**Built.** While he is strung up, the gate key on his back blanches to glaze-white and the eye in its bow flares white; it darkens slowly once he is cut down (`regalia.js`, `a.strung`).

### Hollis, the First Cantor

**Where.** The Spire, the last room.

**Silhouette.** The tallest (2.02 m), robed in pale porcelain-white with a brass collar and a violet hood. Behind his head is a **halo of seven porcelain discs** on a brass ring, one for each Cantor.

**The halo.** Each disc glows violet while its Cantor still hums. Silence one and their disc is dark the next time you reach Hollis: Orsolo is disc two, Vell disc four, Mereth disc six. The halo is a progress read you get without a menu.

**Fight.** See the README. The hum drawn as violet lines, reeling Ode in, kites and the Honoured, stepping out of his body, and "the stillness".

**Built.** For every eighth of his health lost, a disc shivers, flashes white and drops away, the outer ones first (`regalia.js`, `a.hpFrac`).

---

## Checklist for a new Cantor

1. A one-word silhouette (bell, headstone, key, halo) and one regalia piece that is the tell.
2. A palette from the Halcyon set that doesn't use teal, and a danger colour for the floor.
3. A body in `cast.js` (H, sw, mass, robe and mantle colours) and a set in `regalia.js` with `tick` and `regPhase`.
4. Two phase lines, an intro line, and a visible change at each phase.
5. A disc on Hollis's halo, a relic on the camp table, and a journal entry.

## How Ode carries himself

None of this changes a number. A strike or a dash cuts any of it short.

**Idle habits.** Left alone for a few seconds he does one of six things, never the same one twice running:
checks the wire on his wrist; tosses the torch and catches it after one turn; rolls his neck out (he has slept
on stone a long time); looks back over his shoulder with the torch lifted; holds his bare hand over the flame
(light, almost no heat); keeps four bars with his heel and two fingers. He does not fidget while anything in
the room still wants him. Badly hurt and alone, he bends over and breathes instead.

**In a fight.**
- *Ready*: the first sight of a waiting room, the flame flicked out low and wide.
- *Settle*: a string of two or more blows runs out and the weapon wheels once through his fingers back to
  guard. The Bellbreaker does not wheel; it goes up on the shoulder.
- *Backhand*: when the Torch combo opens with the jab, the second cut comes up as a rising backhand.
- *Hammer*: every other Torch finisher is a one-handed leap, free arm thrown back. Same blow as the slam.
- The two basic cuts snap the wrist through at contact.

**After.** When a room goes quiet he wheels the torch up and holds it high a moment, so they can see it from
the tower. Under about a third health it is two breaths with a hand on his knee instead.

Clips: `torchSpin rollNeck lookBack warmHand tapBeat settle shoulderUp ready proud winded backhand hammer`
in `si-clips.js`; the wiring is `flairFrame` in `game.js`; a cast entry's `fidget` may now be a list.

## How the Stilled fight

- **Chop** (all rooms): one arm taken up by the Cantors and brought down; the floor crazes in an arc where it will land.
- **Chop and rake** (room 3 on): after the chop, the arms swing back across wider (clip `rake`, slowed), with a wider arc on the floor. Step out after the first blow, not into it.
- **Grasp** (room 2 on, one at a time): from two or three steps away, both arms come up wide and open (clip `grasp`), a long pale streak shows the line, and the whole body pitches in. If it closes, Ode is held: slowed and glazed for a second and pulled a little toward it. If it grabs at nothing it stumbles and is open.

## How the Cantors cast

Every Cantor used to throw everything with the same two gestures. Each now has their own hands. The new clips
keep the timing of the old ones (`cast`: .95 s, lands at .7; `point`: .5 s, lands at .22), so no fight's beat moved.

| Cantor | Long casts | Short casts |
|---|---|---|
| **Orsolo** | *intone*: a hand flat on the chest, the other rising palm-up as the note leaves him. *decree*: both arms lifted wide and brought down on the court. | *usher*: both palms pushed out, sending the procession on. |
| **Vell** | *haul*: both hands up to a rope that is not there, all her weight hung on it. *weigh*: the flat of both hands pressed down on the air like a lid. | *tug*: one sharp pull on one rope. *flick*: a finger to the gag, then the back of the hand flung out. |
| **Mereth** | *lanternUp*: the crook lifted as high as it goes, her free hand shading her eyes. *lanternSwing*: the lantern swept across like light across a floor. | *beckon*: two fingers crooked toward herself. |
| **Hollis** | *puppeteer*: both hands high, wrists hanging, then every string drawn tight. *conduct*: a conductor's downbeat across the Spire. | *pluck*: one string taken and plucked back. |

A state can name its gesture (Vell's toll is always the tug, her peal the haul, her stomp the weigh; Hollis's
star is the puppeteer). Otherwise a Cantor's gestures take turns. Table: `SIG` and `sig()` in `game.js`.

**Their floor art.** The ring with a gap is now a bell's note with a piece broken out of it (the `toll` ring in
`fx.js`; the gap is still marked teal). The wall of hush that marches down the court is a veil with a row of
hooded figures in it, one every 1.15 m (`veilTex`).
The seven lines of the Spire's star are staves now: five lines, the middle string taut, beads of hum strung
along it. When Hollis lights a line the beads run along it, faster as the hum comes (`staveTex`).

## The fire remembers the last run

Each run now records which set pieces happened (and whether Ode slipped past the procession or broke it) and
which troubles he walked into. At the fire the Static answer to it, once each, the first time it comes up:

- **Calder**: where you fell; the procession, passed or broken; Hollis looking in; the kept lamp; the bell hour;
  losing to a Glazer, a Penitent, the Stilled, Vell or Mereth (before either is silenced).
- **Pell**: the woken who threw down a balm and rang a hand bell backwards; the Glazeworks; the drill; the firing; the person knocking inside a kiln.
- **Sable**: Snuffers and dark rooms; the rising hush; kites; the vigil; the council in session; the stone with Ode's name on it ("Nobody gets to keep you").
- **Calder** also asks about the petition in the Seats, the lullaby, the hidden hummer ("Hum wrong and listen"), and, once six verses have come back, where the lamp songs came from.
- **Pell** knows the Wirebinders' wire: it is the Static's own tower wire, stolen. And he threw the supply drop over the wall when Ode lit a beacon.
- **Sable** on the white-handed echo ("Your hands are your colour, Ode. I'm looking at them.") and the hands in the walls.
- **Kesh**: watches the sky after the kite you let go came back for you.

**Another echo** is a set piece in the pool from the fourth run: once a room is quiet, a teal ghost of Ode
(coat, unlit torch) stands a few steps behind him. Reaching it pays 10 glints, shows a line from his letters,
and Ode asks "Which one of us is real?" Calder answers it at the fire.

**Lamplight** is a set piece from the second run (from "Lamplight Carry Me"): once a room is quiet, somebody lets seven paper lanterns go from the floor. A warm ring sits under each one while it is still low enough to reach. Walk under one and it carries 3 glints up with it. Catch all seven for 15 HP. Calder knows the song.

**Cairns and relics.** Ode stoops, takes the relic in his left hand and lifts it over his head (clip `lift`), and it turns to light. Calder and Pell talk about the cairns, the bedroll letter remembers the last relic, and a relic is never offered in the same room as a quiet-room set piece.

Fields: `save.lastHappen`, `save.lastOuts`, `save.lastTrb`, passed to the talk context in `tctx()`.

## Ode under his breath

He says a short line over his own head now and then: waking someone ("Take your time. Breathe."), low on
health ("Still here. Still lit."), a room gone quiet, a dark room ("Just me and the torch, then."), a kept lamp,
kites, the procession (passed or broken), Hollis looking in ("I heard you. Still not coming."), finding where he
fell ("Hello, me."), tearing free of the pull ("I don't come home on a string."). Never more than one every
25 seconds, most only by chance, and no line twice in a run. `ODE_SAYS` and `bark()` in `game.js`.
