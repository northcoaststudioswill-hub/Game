# Starhaven — Art Direction: Named and Unnamed

Written Nov 28, 2026, for the identity overhaul (v0.9.0 onward). This file decides how the game looks, moves and
reads. Where it disagrees with older notes in DESIGN.md about visuals, this file wins. Story facts live in WORLD.md.

## 1. The audit: where the game fails its own story

The story is about **names**. A star is killed before it is named. A village wakes without its names. Wren gives hers
away and is called Aurelle. The Eclipse does not kill the Houses; she *unnames* them. Caelum keeps Wren's name for her
and brings her back with half of his own. Wren is a painter, and her first act in Starhaven is to paint the scraped
names back onto doors. Nothing else in the game is as much its own as that.

Almost none of it was on screen:

| What the story says | What the game showed |
| --- | --- |
| The Eclipse erases names | Spiky balls and dark rock. Nothing looked *erased*. |
| Starhaven is the one city that kept its name | Brick flats with windows; could be any night city. |
| Caelum plays the villain, arrogant and controlled; Garrick is a general who lost a company; Iris reads the sky | All three were the same body, recoloured, standing in the same pose and breathing the same breath. |
| Wren is a hunter and a painter | Her blades left the same pale crescents any action game has. |
| Names are written, carved, spoken | The interface was rounded cards and gold buttons with no writing culture behind it. |
| Each House has its own sky | Colour changed by level, but did not mean anything you could state. |

## 2. The one idea: Named and Unnamed

Everything on screen belongs to one of two families.

**Named things carry writing.** In this world a name is a physical mark. Waystones are cut with travellers' marks.
Starhaven's doors have name-plaques. The Starborn wear their House's sign. Constellations are names written on the
sky, with lines between the stars. Named things have edges, joints, seams, inlay, wear from hands. Their decoration
is always *line*: engraving, stitching, ink, inlay.

**Unnamed things are blank.** The Eclipse's glass is smooth, featureless and black. Her creatures have a flat plate
where a face would be. Places she touched have scraped plaques, chiselled-out lintels, statues with the faces taken
off. Unnamed things have no ornament at all, and no line that was made by a hand.

Rules that follow:

- **Never decorate with random detail.** A prop either carries a mark (and then it says something) or is plain.
- **Damage to the world is erasure**, not rubble: scraped, blank, smoothed over, glassed.
- **Repair is writing.** Wren paints names back. Her attacks are strokes. Her checkpoints are marks she cuts.
- **Wren's mark** is a small wing: a W of three strokes. It is on every waystone she touches, and it is what her
  three-cut combo writes on an enemy.

## 3. Colour script

Colour says who a place belongs to and what was done to it. One dominant hue per place, one accent, and gold only
for writing.

| Place or state | Dominant | Accent | Means |
| --- | --- | --- | --- |
| Below (Hollowmere, the Winter Woods) | slate blue and snow white | wood brown, hearth orange only indoors | Poor, cold, honest. No gold anywhere: nothing here is written by the sky. |
| The Accord (the square at dawn, the Stair) | white stone | a single hard gold | The law arriving. The only gold Below is the sky's. |
| The Dawnhold | amber and cream | rose | Generosity that owns you. Everything is gilded, so gold stops meaning anything: that is the point. |
| The Umbra, and all Eclipse glass | black | cold violet edge | Erasure. No warm colour at all. Light here has no source. |
| Starhaven (the Dusk House) | indigo and moonstone | silver line, warm window gold | Remembered. Night, but lived in. Gold appears only as lettering, inlay and lit windows. |
| The Rim | Starhaven's indigo, losing to black | violet | Where the unnamed is winning. The palette of the city with the gold taken out. |
| The Cinder gift (Flame) | coal black | orange to white | Hers, but not from her House. It should look out of place in Starhaven. |
| The Iron King | iron grey | furnace orange | Industry. The only *machined* shapes in the game: rivets, plates, straight lines. |

Character palettes follow their House, with one colour that is theirs alone: Wren's hair (copper), Caelum's eyes and
circlet (violet-white), Garrick's beard (rust), Iris's hair (white), Rowan's crown (gold).

## 4. Character identity

A character must be identifiable from silhouette, from idle stance, and from how they move, with no name on screen.
Each is built on their own skeleton (proportions), wears their own construction (not a recolour), and has their own
authored clips. The system is `src/actors.js`; one entry per character.

| | Silhouette | Idle | Talking | Startled | Why |
| --- | --- | --- | --- | --- | --- |
| **Wren** | Compact, forward-weighted; braid and cloak trail; blades in both hands | Weight on the balls of her feet, ready | (player) | (player) | A hunter. She is always about to move. |
| **Caelum** | The tallest. Long legs, narrow, a high collar, a mantle hung from **one** shoulder; one hand always behind his back | Weight settled on the back leg, chin lowered to look at you; glances up at the sky and back. His mantle is the only part of him that moves much. | The free hand turns over, lazily, palm up. The head tilts. Nothing else. | He does not jump. He straightens and lifts his chin. | Fifty years of playing the villain. Control is the performance; the hidden hand is what he isn't showing. |
| **Garrick** | The widest. Barrel chest, short legs, thick neck, plate on both shoulders, a shield on his back | Feet planted wide, arms crossed. Big slow breaths. Now and then he rolls a shoulder or cracks his neck. | A fist thumps his chest, or a finger jabs. | He throws his head back and laughs with his whole chest. | A general who carries everything on his shoulders, including a company he lost. He takes up room on purpose. |
| **Iris** | The smallest. A bell of robe to the ground, sleeves too long, a great knot of white hair, a brass ring held up | On her toes, rocking; head tipped back to the sky; one finger tracing lines only she can see. A small star circles her. | Both hands flutter; she bounces. | She pops up on her toes, sleeves flying. | She reads the sky. She is never looking at the ground, and never still. |
| **Glassling** (enemy) | A cluster of shards on needle legs, with a smooth blank plate for a face | Skitters in jerks, then freezes dead, like glass | — | Rears back before it lunges; cracks spread as it is hurt; shatters | Unnamed: no face, no ornament, no flow. Motion in stops. |

Still on the old shared body (next to convert): Rowan, Thane, Mirelle, Vael, Nessa, Lissa, Corvin, and the wyrms,
spies and Shadow.

## 5. Powers have a physical language

| Power | Whose | How it should feel | State |
| --- | --- | --- | --- |
| Daggers | Wren | **Writing.** Each cut is a brush stroke: loaded at the start, dry and streaked at the end. A full three-cut combo writes her mark on what she hits. | Done in v0.9.0 |
| The dash | Wren, from Caelum | **Falling**, as a star falls: a streak, not a run. | Has a streak trail; pose is hers |
| Wall kick | Wren (Starborn) | A body that weighs less than it should. | Done in v0.8.0 |
| Flame | Wren, from the Cinder House | Not hers yet: it comes out of the palm and she leans away from it. | To do: recoil in the cast pose |
| Starbow | Wren | A hunter's draw: slow breath, still body. | Bow redrawn in v0.8.0 |
| STARFALL (Bond Art) | Wren and Caelum | His name, spoken: the sky answers. | To do |

## 6. Interface: name-plates, not cards

The interface is made of the same things as the world: **cut stone, inlaid line, and ink.**

- **Flat, square, engraved.** No rounded cards, no gradients, no glow. A panel is a slab of night-slate with a thin
  inlaid rule set in from the edge, and a small star cut at each corner.
- **The speaker's name is a plaque** hung on the slab, cut in spaced capitals, with their House's sign beside it and
  their House's colour as the inlay: a crescent and star for Dusk, a half sun for Dawn, a plain notch for Below, an
  empty ring for the Eclipse.
- **The narrator has no plaque.** Narration is ink: italic, centred, no frame colour.
- **Choices are written lines.** The chosen one is underlined with a brush stroke, not highlighted with a box.
- **Hearts are marks**, cut in a row. A lost heart is a mark scraped out: still visible, but blank.
- **Type:** a engraved display face for names and titles, a book face for speech. Capitals are always letter-spaced,
  because they are cut, not typed.

## 7. Pixel standards

- The scenery is 320 pixels tall, with deliberate clusters and no soft edges. People and weapons are drawn finer
  (the sharp layer from v0.8.0) but must keep the same flat, clustered shading: two or three tones per material, a
  shaded side, a lit edge. No gradients on a figure.
- Outlines are dark and thin, and only on things that move.
- Effects never carry a picture: a hit is the pose, the stroke and the enemy's reaction first; particles second.

## 7a. How the picture is made (v0.10.0)

- **Everything is drawn sharp** (`SH.RS`, twice the native 320 lines). The ground is painted at twice its size.
- **Skies and far things are painted soft** (`makeSky`, `softBlob`, `cloudBank`, `dryBrush`) and laid in smoothed,
  so distance reads as focus as well as colour. Each place has its own sky.
- **Ground gets a painter's pass** (`paintTile`): mottling larger than a stone, grain, shadow with depth, and what
  belongs to the material: frost fingers, a reflection in glass, cracks and chips in moonstone.
- **The written motif is one function**, `SH.glyph` / `SH.nameMark`. Starhaven's kerbs carry the city's names in a
  row; constellations have their names under them. Use it for every plaque, banner and stone from here on.
- **Light lies on things:** lit windows and doors throw warm pools on the paving.
- **Things move a little, always:** grass in the wind, banners, Wren's idle habits.
- A slow device falls back to native size by itself.

## 7b. Figures with depth (v0.11.0)

Will asked for characters that look three-dimensional in the 2D world, and animation instead of sprite art.

- **`src/body3.js`** is the figure engine. A character is a small skeleton in three dimensions, turned a little
  toward the eye, built of rounded volumes each shaded under one light, sorted by depth. The face is laid on the
  head where the head's turn puts it, so features narrow as they turn away.
- Because it is posed from joint angles every frame, a figure **turns through the front**, **twists at the waist**
  to wind up and throw a cut, and its near and far limbs part as it moves.
- A figure is data: proportions (`K`), colours (`pal`), a skirt or robe, bands, hair masses, and an `extra` hook for
  what is theirs alone (a cloak, a mantle, a shield, a beard).
- **The bow** is held by one rule: limbs upright, belly toward the way she faces. It no longer turns with her arm.
- Wren, Caelum, Garrick and Iris are figures. The old flat rigs for them remain in the code as the fallback.
- Known weakness: simple volumes make people a little toy-like. Next is costume shaping (panels, folds, proper
  hands) on top of the same skeleton.

## 7c. Shells, the whole cast, and portraits (v0.12.0)

- **Shells** (`bd.shell` in body3.js): a torso or a garment is one surface of elliptical cross-sections along a
  spine. Seen from the figure's turn, each section's outline is where its ellipse falls, so a chest is broad from the
  front and deep from the side. Shells carry folds, bands (belts), lines (a coat's closing) and a hem.
- **Hands** are a palm and a thumb, not a ball.
- **Every character is a figure now**, each with their own build, costume and stance: Wren (also in scenes), Rowan,
  Caelum, Garrick, Iris, Thane, Mirelle, Nessa, Lissa, Corvin and Vael.
- **Portraits are rendered from the figures** (`figPortrait` in art.js), head and shoulders, turned toward you, with
  a House motif behind: stars for Dusk, rays for Dawn, the dead sun for the Eclipse, snow for Below.
- Next: walking and gestures for the cast; enemies as figures; costume panels and better faces.

## 7d. Drawn, not rendered (v0.13.0)

- **Figures are inked and cel-shaded** (`cel()` in body3.js): flat colour, one hard-edged shadow away from the
  light, a thin lit edge, and an ink line in a deep tone of the colour itself. No glossy gradients.
- **Wren's hair is drawn by hand** (a swept copper crown, a fringe of locks, a plaited braid with a ribbon), her
  eyes are larger, almond-shaped, with a heavy lid line and two catchlights, and she is drawn 10% larger than the
  world. Her scarf trails as one tapered ribbon.
- **Portraits are drawn**, not rendered (`src/faces.js`): a three-quarter bust on a real construction, with each
  person's hair, costume, eyes and marks. Same inked, cel-shaded hand.
- **In-world lettering is engraved**, not pixel: `SH.ptext` sets spaced Cinzel capitals with an ink edge; floating
  words are italic IM Fell ink; name plates are slabs; speech marks are paper slips.

## 7e. Every scene is a place the story goes (v0.15.0)

- **One scene per place, not per mood.** Each story beat shows where it happens in the story of names: the palm, the
  Square of Names, the Ring, the Eclipse's court, the reading hall, the Cartographer's desk (`src/cine4.js`).
- **Names are drawn, never light.** Where a scene used to use a beam, a door or a thread of light, it now uses
  writing: House signs ringed by their names (`houseSign`, `glyphRing`), a name flowing letter by letter
  (`glyphFlow`), names inlaid in stone and cut over doors (`SH.nameMark`).
- **Rhymes.** The word on her palm in the prologue and the Flame House's sign in Chapter 3 are the same hand drawn the
  same way. The empty hook on the Ring's shield wall, and the Dusk House's sign that dims but never goes out, are
  kept everywhere they appear.
- **People in scenes are portraits.** They are drawn 1.4x and at the scene's resolution (`n.scale`; the actor picks
  its detail from the transform, up to 3x).

## 7f. Nothing in the old look (v0.16.0)

- **No pixel marks left in the interface or the levels.** Health is a row of inked wings; stardust is a four-pointed
  star; markers are stars. A plus sign or a square block is never a symbol.
- **What a choice did is paper from her journal:** a slip in the world's lettering, two at most, a few seconds each.
- **No lamps as decoration.** Where a street would hang lanterns, Starhaven hangs names on paper slips.

## 7g. Ink, colour and shine (v0.18.0)

- **Value order: light behind, dark in front.** Each backdrop takes the colour of its air (`AIR` in draw.js); the
  playable ground stays dark and crisp; the dark overlay is light enough that it never flattens the whole frame.
- **Ink on the world, not only on people.** Every edge of the ground that meets the air is a wavering pen line;
  every top a lip of light in the place's colour; the stone deepens away from the air (`inkEdges`).
- **Shine** comes from a cheap glow pass (`bloom`), not from more highlights painted on.
- **Paper and grade** are applied by the browser (CSS over the canvas), so they cost a phone almost nothing.
  Picture > Smooth removes them along with the glow.

## 8. How it is organised in code

- `src/actors.js`: the actor system. One definition per character: skeleton proportions, palette, costume layers,
  and authored clips (`idle`, `talk`, `react`). Shared: joint solving, limb drawing, outline, the clock.
- `src/wren.js`: the player's own rig (more poses, driven by play).
- `src/people.js`: the old shared-body sprites, used only for characters not yet converted; it hands off to
  `actors.js` when an actor exists.
- `src/draw.js`: scenery, per-room set pieces (`SETS`), and the sharp layer.
- The interface theme is one block of CSS in `index.src.html`, keyed by `data-house` on the dialogue box.

## 9. Order of work

1. **Done in v0.9.0 (the representative section, Chapter 2 at the Ring):** Caelum, Garrick, Iris and the glassling
   as actors; Wren's written strokes and mark; the Ring and the Rim dressed as places; the dialogue and hearts as
   name-plates.
2. Convert Rowan, Thane, Mirelle, the sisters, Corvin and Vael to actors.
3. Wyrms, spies and the Shadow.
4. Set pieces for every room, in story order: Hollowmere, the Umbra, the street of names, the mountain, the Library.
5. The remaining interface: title, pause menu, journal, Constellation, chapter cards.
6. Flame's recoil, STARFALL as a spoken name.
