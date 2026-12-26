# LONGLINE

**Hook:** On a planet that eats light, you are only as alive as the power line you laid behind you.

**Original mechanic: the Line.** You plant stakes; each links to the nearest lit one within 14 m, back to your reactor.
- Within 9 m of a lit stake: stamina returns at double speed, no air drain. Beyond it: 180 seconds of air.
- Any lit stake can be **blown**: a 5 m shock, 1.5 s stagger, but everything past it goes dark until you re-splice it.
- Enemies gnaw stakes. Bosses drink from them.
- The Line is in the shared world. Strangers can walk it, extend it or cut it.

**Minute 0-1:** Wake beside a dying reactor. A gnawer is chewing your only stake. Kill it, splice the stake, light spills outward and shows the next landmark.

**Minutes 1-10:** Gather scrap and cells. Plant 4 stakes to the first relay (rest point: heals, respawns enemies, banks shards). Wall the reactor. Overreach, die in the dark: your pack stays where you fell, and you must run a line to it. Two deaths and it is gone.

**Day two:** Power burned while you slept. Absence is computed from timestamps on load: fuel runs out, unpowered walls rot from 6 h to gone at 72 h, raids resolve against your wall and turret count, capped at two so a holiday isn't a wipe. A log says exactly what happened: "03:12, gnawers cut stake 7. East wall lost." Other players' lines have grown nearer.

**Look:** Near-black ground, one warm colour for power, one cold colour for things that hunt it. From above, your line is a drawn map. Landmarks: a crashed ring-ship, a dead dam, a forest of antennae.

**Enemies:** Gnawer (chews stakes), Lurcher (slow, heavy overhead), Spitter (ranged, shuns light), Warden (shield, needs a dodge behind).

**Bosses:**
- **The Lineman**: climbs your stakes and swings on cable. Blow the stake he stands on.
- **Mother Dark**, three phases: drinks stakes to heal; puts out the arena; then carries all the light she stole, and every hit gives some back. Killing her opens the dam gate for everybody.

**Failure cases I own:** two looters on one pack (lease, then claim; one winner); tab closed mid-death (saved at the hit, not the animation); clock an hour wrong (clamp elapsed time, never negative); database gone (local world, merge on return); deleted wall resurrected (tombstones). Naive sync by minute 15, hardening boxed to 10 minutes.

**Leave out:** PvP damage, chat, inventory grid, vehicles, hunger and thirst (air and power are enough), procedural terrain. Building is five pieces: stake, wall, door, turret, reactor upgrade. Writes: one doc per base, batched, under one per second.
