# Chapter 5 · The Road Below (planned, not built)

The Iron King gave her three days. His glass is walking to Hollowmere, where her sisters are. She and Caelum go home.
The opening's village becomes the place she has to save, with everything she has learned since she left it.

## Decided by the owner
- **Her name is gone.** Nobody in Hollowmere can remember her. Nessa still sets a third place and does not know why.
- **Prepare, then defend.** An evening of choices, then one long night in which they show.
- **The boss is the Bargain:** glass built out of what people have traded away. It speaks in stolen voices.
- **The sisters come to Starhaven** at the end, and live in the city.

## The heart of it
In the square she gave her own name for everyone else's. The names came back one voice at a time; hers did not. The Accord
keeps it, and Caelum keeps the only copy: "You can have it back whole, one day." A name is given back when somebody who
lost it says it. So the whole chapter is walking toward one line, and Nessa says it.

**The King, in the mirror of it:** long ago he made the same trade, for sisters of his own, and nobody ever said his name
again. That is his page. The chapter ends on its first line; Chapter 6 is what to do about it.

**A rule for the writing:** until that line, nobody Below says "Wren". When Caelum says it in front of them, they hear a
gap: their eyes slide off it. Her notch on the door frame has no letter by it. Corvin's ticket has a blank where a name goes.

## Beats
1. **The Stair, going down** (short: a descent, with Caelum). Broken, at night, and falling away behind her: drops, dashes,
   the next stretch caught as the last one goes. From halfway: the whole wood, and a line of violet light moving in it.
2. **Home** (the evening before). Smoke, one lit window. Nessa opens the door with the axe in her hand, to a stranger.
   Lissa's jars of seeds on every sill. Three bowls on the table: "We always lay three. I don't know. Mother must have."
   They let her in because it is cold, not because they know her. The wall is bare where a fox used to be, and Lissa has
   been leaving it bare. What she says to them depends on what she said the last time.
3. **The Winter Wood** (night, before the glass gets there). Three ways to slow it, in any order, as many as she likes:
   - **The Frozen Tarn:** draw the column out over the ice, then bring the ice down (arrows and wards on the cracks).
   - **The log bridge:** hold it alone, narrow, against whatever crosses.
   - **The ridge:** climb to the beacon and light it with paint. The village sees it, and the glass turns toward it.
   Father's hut is on the way, and the cairn: he is the one person whose memory of her nobody took.
   Each one done is one wave fewer that night, and one thing less in the Bargain's hands.
4. **Making ready** (the square). Time for three jobs of five: lamps on the doors (paint) with old Mara; arrows with Tam;
   the goats and the barn with Hob; Pip, who will not stay inside; and Corvin, who sold the King the way here and has not
   slept since. He still has the ticket. Forgive him, use him, or walk past him. Father's second bow is his to give back.
5. **The night.** The glass comes in on the side she did least about. Doors hold while their lamps are lit; people run for
   the nearest lit door; she can carry one. The jobs she did are there to be seen: Tam's arrows, Hob's barn shut, Pip where
   he promised to be, or not.
6. **The Bargain.** Taller than the well, made of everything anyone ever laid on the scales: a mirror, a clock, a pot, bows,
   rings, a cradle. It offers before it strikes. Three stages:
   - **It haggles:** it holds out a real thing (hearts, ink) for a real price. Taking it helps now and feeds it.
   - **It speaks:** in the voice of whatever she gave the Umbra. Shoot the pane the voice is in.
   - **It asks for the last thing:** it says every name in the square but one. The lamps go out. Nessa, in the doorway with
     the axe, does not know what she is saying until it is said: "**Wren.**" The glass cannot hold a name that is in use.
7. **Morning.** What she gave comes back, from whoever it came from: Father's voice in the hut, the fox on the wall, or
   Nessa laughing at something Lissa says over breakfast. She paints the wall with Lissa. Somebody cuts a notch.
   In the gravel of the Bargain, one pane is left with writing in it: the first line of the King's page.
   "I had two sisters." Then up the Stair, three of them, and Lissa with her pockets full of seeds.

## What carries over from her choices
| She said or did | Here |
| --- | --- |
| `gave` (father, paint, nessa) | the Bargain's second stage; the whole of the morning |
| `nessaEat`, `nessaHard` | how Nessa treats the stranger; who eats first |
| `paintPromise` | whether Lissa has left the wall bare "for somebody" |
| `king` (defy, ask, silent) | the Bargain's first words; whether she guesses what is on his page |
| `rowanHonest`, `rowanKnife` | what the village tells her about the woman who faced down the Dawn |
| the stones read, the north wood walked | Mara and Hob: "somebody's been keeping the stones clear" |

## What it needs
- **Built already:** the village, the wood, the tarn, the ridge, the hut, the bridge, the wells and stones; the ward, the
  bow, the climb; the glass on foot; lamps painted back alight (Chapter 4).
- **New:** the inside of the cottage; the Stair as a way down; a column that is really walking, seen from the ridge; ice
  that breaks; villagers who run, hide and help; doors with lamps; the Bargain; the sisters in Starhaven afterwards.
- About 120 spoken lines (roughly 5,000 to 6,000 credits), in the voices they already have.
- `jumpBelow` and a start for each part, checkpoints, tests, and the whole thing played by bots.
- On a phone: every part played upright and on its side from the start, and never more than the wood costs now.

## Built in this order, each part playable by itself
1. **Home and making ready** (the cottage, the sisters who do not know her, the five jobs). The heart, and the most talk.
2. **The Winter Wood** (the march, the ice, the bridge, the beacon).
3. **The night** (doors, waves, people), then **the Bargain**.
4. **The Stair**, and the way in from the end of Chapter 4.
5. **Morning**, the sisters in Starhaven, voices, the full run through.

## Built so far
- **Home and making ready** (`src/below.js`, `src/cottage.js`, `St.jumpBelow`, test `tests/below.js`): the lane, the door, the room, the salt, five jobs of which there is light for three, and the dark. No voices recorded yet: 126 lines, about 6,900 characters.
- What it leaves behind for the night: `save.below` = `{ knock, salt, jobs: { mara, tam, hob, pip: 'look'|'in', corvin: 'forgive'|'use'|'cold' } }`, and `F.fatherBow`.
- Not joined to the end of Chapter 4 yet; it is in the chapter list.
