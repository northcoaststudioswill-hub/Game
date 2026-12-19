# The Descent: fighting the Drafts (combat part)

What this round adds to fighting the Drafts, for the Descent and for the Margin alike. To be folded into
WORLD.md's "The Drafts" sections at the merge.

### Reading a stroke

A Draft is a drawing, and a drawing shows the line it is going to make before it makes it. Every stroke is
read the same way, so a player can learn it once:

- **The wind-up.** Each stroke has its own pose (reared up with the arm over the head; down on its haunches;
  the worked arm drawn back low) and, while it winds, the line it means to draw shows in front of it, grey
  construction, growing.
- **Decided.** A fixed beat before the stroke lands (0.30 s, every kind, every stroke that can be turned), the
  stroke is decided: the grey line goes terracotta with an arrow-tick where it will land, the Draft flickers,
  and there is a dry pencil tick with a short bright note. The figure is drawn again on the spot for it, not at
  its next boil, so the flicker is never late.
- **Turning it.** A blow begun on the flicker (from a hair before it to a quarter second after) turns the
  stroke: the Draft reels, open, down on one knee. A blow that meets it while it winds, before the flicker,
  tears it and does not stop it: once one rears up it will not be struck out of it.
- **Pressed.** A stroke too heavy to turn is pressed instead of flickering: the line goes black, hatched, with
  a long low graphite rasp. That one cannot be turned. Jump it or dodge through it.
- **Heavier ones wait longer.** The tougher a Draft and the harder a stroke, the longer its wind-up and the
  deeper its sounds: a Gesture decides in a fifth of a second, a Scrawl in two fifths, the Overdrawn in three fifths.

Canon: the Drafts are drawings that got up. Making a line visible before it is committed is what a draughtsman
does (construction first, then the decided line), so the tell is the drawing being honest about itself.

### Its other strokes (Scrawls and the Overdrawn)

- **Held.** It rears up and holds it there, the arm trembling, the grey line going faint and coming back,
  waiting for him to move first. A blow thrown too soon tears it and does nothing; a dodge thrown too soon, and
  it waits for him to come out of it, then follows him further than its swipe usually reaches. Wait for the
  flicker. It lands a little harder than a plain swipe.
- **The long arm.** From a few strides off it draws its arm back low and wound away, and draws a line from its
  hand to him, dashed grey, then terracotta. Then the hand goes out along the line by itself, much further than
  an arm can go, the stretched forearm left behind as two construction lines with rings across them. It can be
  turned on the flicker like any stroke.
- **The rule.** It goes down on its haunches, lays the worked hand flat on the ground with the dead arm braced
  across it for a straightedge, and rules a line across his way: faint first, then pressed in black, hatched,
  with the low rasp, then pushed at him over the ground, the whole width at once, with a scrape like a
  straightedge dragged. It cannot be turned. Jump as it comes, or dodge through it. It leaves faint ruled guides
  behind it for a moment. Canon: the Makers ruled the blank before they drew on it (the Margin's perspective
  lines); a Scrawl that has watched that long enough does it too.

### Weight

- **Torn, not moved.** A light blow on a Draft that is committed to a stroke it has not decided yet, or on
  the Overdrawn, tears it without moving it: a short hit-stop and a dull clack.
- **Broken.** A turned stroke, a heavy, a plunge, a riposte or a run-in third blow breaks its guard: down on one
  knee with the worked arm dropped, a creased-paper thud, a longer hit-stop and a small camera kick toward it,
  and it takes more from blows while it kneels.
- **Him, struck.** A stroke that reaches him makes him flinch (a tenth of a second in which no blow begins); a
  hard one (14 and up) knocks him off his line for a third of a second (slowed, no jump, a blow still winding
  is broken off) with a heavier camera kick. Never long enough for the next stroke to catch him in it.
- **Two cannot pin him.** At most two Drafts wind up at him at once, and after a stroke lands no other can land
  for half a second.

### Focus with several of them

A blow goes first to a Draft close by whose stroke is decided and coming, even while Focus holds another, so a
blow begun on a flicker always meets the stroke it read. Picking a new one (Focus pressed, or the one held
falls), Focus prefers the ones after him over ones about their own lives, and the one coming at him first.

### The Overdrawn

A figure study the maker went back to again and again, in the same place on the sheet, and never chose
between: every line of it is there four or five times over and the paper has gone grey with it. A head taller
than a Scrawl and heavier in the shoulder. It is the most there of them, so it is the hardest to move: light
blows tear it but hardly push it, and only a heavy, a plunge, a turned stroke or every fourth blow puts it down
on one knee. It has every Scrawl stroke, slower to decide and harder when decided; its rule is wider. Come
apart, it leaves two kept lines. It is not one of the Margin's sleepers: it is set down where a fight is wanted
(the Descent's arena) by `drafts.spawn({ kind: 'overdrawn', ... })`.

### Set down elsewhere (drafts.spawn)

A Draft set down away from the Margin sleeps as a ruled ring until he steps onto its ground, draws itself up,
fights there, and will not leave that ground; nothing of the Margin's leash or written ground applies to it. If
he comes apart while that fight is on, he is rebuilt at the place the fight names (the rest area), whole, and
what he fought goes back to sleep, whole too: no loss, only the walk back. Journal notes it adds: held,
the long arm, the rule jumped, the Overdrawn, broken.
