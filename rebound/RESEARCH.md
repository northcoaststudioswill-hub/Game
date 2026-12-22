# What made Tony Hawk's Underground work, and how it fits Scrap City

Notes from reading reviews and retrospectives of *Tony Hawk's Underground* (2003), *Underground 2* (2004) and
*American Wasteland* (2005), plus the Pro Skater games before them. Where a point is my own reading of the
games rather than something a source says, it's marked *(my read)*. We borrow the ideas, never the content:
no names, levels, characters or tricks lifted from those games.

## What the games did well

**1. Small, dense levels beat big empty ones.** Reviewers praised Underground's levels for being compact
rather than "big, empty open worlds", while also packing in "their fair share of secret areas". The
levels were larger and more detailed than the Pro Skater ones, but the space never went to waste.
*(my read)* Every object in a Neversoft level is part of a line: a bench is a grind, a car is a launch, a
roof is a gap. You can link one end of a level to the other in a single combo.

**2. Secrets you open by doing something.** Since Pro Skater 2, the levels have hidden areas you open by
smashing glass, hitting a switch or landing a gap. Hidden items could be "part of a level goal or simply a
hidden secret for the player to discover". The best ones change the level for good: a wall comes down,
and the line through it is new.

**3. People give you the goals, and there's a story.** Underground swapped the checklist for people in each
level who ask you for things, and wrapped it in a "nobody to pro" story about a kid from New Jersey. Some
critics called the story mode a modest change, but fans still rank it as the series' best story. It's
short: under 10 hours.

**4. Getting off the board is a tool, not a replacement.** Walking, climbing and hanging let you reach
lines that were out of reach before. Reviewers' main complaint was that off-board play felt clunky. *(my
read)* It works when it's quick, flows back into skating and is there to get you somewhere skateable.

**5. Lots of goal types in every area.** *(my read, from the games)* High score, sick score, collect
letters, gaps, a trick on a named spot, a race, a competition, a photo, a person who needs a favour. Every
district has several kinds, so it never feels like the same task twice.

**6. Underground 2's additions.** *(my read)* It added hop off mid-combo and get back on (Caveman), spins
on fire hydrants and posts (Natas spins), slow-mo when the special meter is full (Focus) and sticker slaps
off walls. It also had a "Classic" mode of old-school two-minute runs.

**7. American Wasteland: one city, and your own park built from it.** The pitch was "one large, seamless
world" with no loading screens; the transitions are hidden in rides and tunnels. You steal pieces from
around the city to build your own skate ranch. Reviewers called it "the freedom to skate … throughout a
rich, expansive open environment", but some found it rushed.

## How it maps onto Scrap City

| Their idea | We already have | Where we fell short | This pass |
|---|---|---|---|
| Dense levels, everything a line | Plaza, canal, skatepark, rooftops, docks, Deep End | Big empty patches between districts (the map showed them) | The Overpass, the Lockup, Billboard Row and the Perch fill four of them |
| Secrets you open | The Galleria basement slab, the shutter | Few, and all on the main story path | The Lockup skylight: smash it with Heavy and a private mini ramp opens; the door then unlocks for good |
| Off-board as a tool | Drainpipes, ledge hangs, big jump, swing, glide | Little that needs the movement *to reach a skate spot* | Each hidden spot needs a different form to get to, and is a skate spot once you're there |
| Goals in the level | City Goals, rival sessions, spot goals in Two-Minute Runs | — | Three new City Goals at the new spots: a lap of the tower railing, all three catwalks in one combo, a lip trick in the Lockup |
| Gaps | 23 gaps | None outside the old districts | 5 new: Overpass Gap, Flyover Drop, Into the Nest, Catwalk Leap, Pigeon Flight |
| Caveman, Natas spins, Focus | All in | — | — |
| Your own park from city pieces | The Playground | — | — |
| Seamless city | One map, no loading | — | — |

## Second pass: the start, and density

| Their idea | Where we fell short | This pass |
|---|---|---|
| A friend takes you round on day one; small, personal goals before the big story | The Opening Line ended and Moe sent you straight to a fight; nobody showed you the city or why it matters | The First Day (`js/firstday.js`): Nana Rivet shows the city with the camera, then three small jobs that each teach one thing (grind, read, follow a line of bolts) and end at Moe |
| Dense levels, everything a line | The plaza was mostly bare paving | `js/plaza.js`: stalls, planters, a granite ledge, a manual pad, picnic tables, benches, a food cart and a phone booth, all skateable |
| Levels full of people who react to you | Six locals and the rivals; empty streets | `js/townsfolk.js`: 35 people who watch Kip, get out of his way and cheer big combos |

## Third pass: one big change per district, and loops

Two more points, from searching for how the levels were built. (The full articles were blocked from here, so
these are from the search excerpts.)

- **"Each level will also have one major element that will open up a big new area"** (GameSpot's first look at
  Underground 2). We had small secrets, but no district had one big thing that changes it.
- **"Level design in THPS is all about flow. So, you make a tight gameplay loop, and then another tight
  gameplay loop"** (Activision's blog, a design director on a later game in the series). *(my read)* A loop
  is a line that brings you back to where you started without stopping, so you can keep a combo or a
  session going.

| District | Its big change | Its loop |
|---|---|---|
| The canal | **Built:** the Old Reservoir (`js/reservoir.js`). A Heavy pound knocks in the grate on the outflow pipe and a walled basin opens behind it | Canal → pipe → reservoir → spillway → quay → back into the canal |
| The plaza | Not yet: ring the Golden Doorbell to lift a shutter? | Not yet |
| The docks | Not yet: knock the crane hook into the canal gate? | Not yet |

## Fourth pass: the feel

How the series' skating feels, taken from the rules and numbers in three fan reconstructions of the second
game's source (read for rules and numbers only; no code was copied). Underground kept the same core, so these
are the base. Where a number is ours rather than theirs, it says so.

| Their rule | What we had | This pass (`js/player.js`) |
|---|---|---|
| Ramps carry you: gravity in the air is about twice what pulls you along a ramp | Ramps pulled as hard as the air, so a cruise-speed ride died a metre and a half below the pool's coping | Ramps pull half as hard. Rolling at cruise speed (9.5 m/s) now reaches the 3.2 m pool wall's coping |
| Landings are graded by how square the board is to the way you're going: perfect within about 10°, sloppy past 45° (speed lost, no bonus), a bail past about 66° | Square or bail | Perfect Landing (+100 after a combo with 0.45 s of air), Clean Landing (+50), Sloppy Landing (speed ×0.7, combo kept) |
| The special meter fills from score, then stays lit for about 25 seconds; landed tricks top it up; specials don't spend it | A special spent 65% of the meter | HYPE lights up when full, burns over 25 s, scoring tops it up, specials are free while lit, a bail puts it out |
| A full ollie charge takes 11 ticks at 30 Hz (0.37 s) | 0.45 s | 0.37 s |
| The grind balance gets harder the longer you grind, carries through the combo, eases on a new rail and tightens on the same rail again | Each grind started fresh | The grind clock carries through a combo: −1 s on a new rail, +1.33 s on the same one, capped at 25 s |
| Transfers: in vert air you can let go of the lock and go over the lip, or into the next ramp | No way out of the vert lock | RT (push) just after leaving a quarter pipe carries Kip about 1.5 m past the lip: a Transfer onto the deck, a Spine Transfer into a face behind it, a Hip Transfer into one side-on |
| Acid drop: drop into a ramp from above and keep the speed | Landing from above on a steep face often bailed | RT in the air over a ramp that drops away: Kip falls into its face with his speed (Acid Drop) |
| Air control steers; it doesn't speed you up | Holding the stick forward in the air added up to 5 m/s a second | *(ours)* On the board the stick turns Kip in the air and adds at most 15% to his takeoff speed |

Found while building it: the backs of the Deep End's spine were solid walls, so Kip stopped dead against
the far half and could never roll over; the spine in the DIY and the Playground had the same fault. Back-to-back
ramps are open to each other now. In the pool corners the vert lock only held Kip off the wall he launched
from, so he drifted over the other lip onto the deck and bailed; it holds him off any lip now.

Not found in the reconstructions, so left as they were: spin speed, the balance drift itself and the vert
lock's strength.

## Ideas for later (not built yet)

- **COMBO letters** (built: `js/letters.js`, four sets on a 12-second clock rather than one combo). Five
  floating letters along one line teach the way through an area, the way the old games taught each level.
- **Photo goals** (built: `js/photos.js`). Pinch's three tripods; land a trick in the frame and the game
  renders the shot from the tripod's own camera into an album. It gives a reason to learn one spot well.
- **More level-changing secrets** (the canal has one now; see the table above). Knock the Lux crane hook
  into the canal gate to open a new line; ring the Golden Doorbell to lift a shutter.
- **Tags** (built: `js/tags.js`). Ten chalk outlines; a trick in front of one sprays Kip's tag there for good,
  so the city fills up with his marks as you play.
- **More people at the hidden spots** (built for Under the Bridge: `js/diy.js`). Grout's crew asks for
  help three times, and the spot grows with each pour. Other hidden spots could get their people too.
- **Arriving somewhere** (built: `js/places.js`). The games named each level as you entered it; Scrap City
  now names its 22 places the first time Kip rides into each one.

## Sources

- Fan reconstructions of the second game's source, read for rules and numbers only (no code copied): [afcurtis/THPSource2](https://github.com/afcurtis/THPSource2), [mysticalg/thps2-web](https://github.com/mysticalg/thps2-web), [emoluvjd2/thps2-demo-decomp](https://github.com/emoluvjd2/thps2-demo-decomp)

- [GameSpot: Tony Hawk's Underground 2 first look](https://www.gamespot.com/articles/tony-hawks-underground-2-first-look/1100-6102997/)
- [Activision blog: Tony Hawk's Pro Skater 5 Create-A-Park hands-on](https://blog.activision.com/uk/en/more-games/archives/tony-hawks-pro-skater-5-create-a-park-hands-on)

- [GameSpot: Tony Hawk's Underground review](https://www.gamespot.com/reviews/tony-hawks-underground-review/1900-6077497/)
- [GameSpot: Tony Hawk's Underground preview](https://gamespot.com/articles/tony-hawks-underground-preview/1100-6075590/)
- [Wikipedia: Tony Hawk's Underground](https://Www.Wikipedia.org/wiki/Tony_Hawk%27s_Underground)
- [GameZone: Tony Hawk's Underground (Xbox) review](https://gamezone.com/reviews/tony_hawk_s_underground_xb_review)
- [University Observer: Nostalgia Review, Tony Hawk's Underground](https://universityobserver.ie/nostalgia-review-tony-hawks-underground-1/)
- [GameSpot: Tony Hawk's American Wasteland E3 2005 report](https://www.gamespot.com/articles/tony-hawks-american-wasteland-e3-2005-report/1100-6125573/)
- [Giant Bomb: Tony Hawk's American Wasteland](https://www.giantbomb.com/games/3030-7222/)
- [Giant Bomb: Tony Hawk's Pro Skater 3](https://giantbomb.com/wiki/Games/Tony_Hawks_Pro_Skater_3)
- [The Ringer: An oral history of the making of Tony Hawk's Pro Skater](https://www.theringer.com/2019/8/30/20838769/oral-history-tony-hawk-pro-skater-soundtrack-les-claypool-neversoft-activision)

# The visual overhaul: what the games around us do, and what we took

Read December 2026. The full articles were blocked from the build machine, so everything here comes from search
excerpts and summaries, not the talks and interviews themselves. *(my read)* marks my own reading. As before: ideas,
never content. No game's look, characters or art is copied.

| Game | What the source says | What it became here |
|---|---|---|
| Hi-Fi Rush (GDC 2024 talk, from a transcript) | The art director's words were "sharp, clean and colorful"; environment artists picked the colour of shadows instead of a uniform black; the whole world is toon-shaded, not only the characters | Every district has a `shadow` colour (violet, sea blue, plum) and the sun's shadow is mixed to it; one shader layer covers every material (`js/look.js`) |
| Splatoon 3 (Nintendo's Ask the Developer) | A crowded city of buildings from many eras; street culture; "disorder is now fresh"; a completely different climate from the last game's hub | Different climates: six districts, six skies, suns and weathers |
| Skate (2025) reviews | The most common complaint is an empty, corporate-feeling city that needs life and rough edges; its lighting patch was welcomed | Grass, scrub and flowers in the bare ground, things in the air, far land with its own life, puddles and grime with colour in it |
| Tony Hawk's Pro Skater 3+4 reviews | Lighting is the most praised upgrade: the originals' flat light was what dated them | Light first: bounce light, cloud shadows, contact shade, haze that takes the sky's colour |
| Skate Story (interview excerpts) | One strong material idea; a camera to the side to show board, body and road; night skating as a mood | Night in every district, with each keeping some of its own colour; the ribbon behind the board |
| OlliOlli World (interviews) | An illustrated look that feels welcoming, drawing on skate graphics and comics; one critic found it oversaturated | Painted clouds and ink lines; the tone curve keeps colours clean and only rolls off highlights, saturation is held at +7% |
| Spyro Reignited, Ratchet & Clank 2016 | Soft painterly grass; exaggerated, chiselled shapes; distinct glows on machines | Grass that sways, lumpy tree crowns with light tops and cool undersides, banded sandstone |
| Bomb Rush Cyberfunk (secondary sources only) | Low-poly shapes, flat shading, outlines, neon | Townsfolk get the same ink outline as Kip |
| Echo Point Nova, a three.js forum thread and an academic study on speed | Field of view tied to speed is the most agreed-on tool; blur alone does little; layer speed lines, debris and shake; near scenery passing by matters most | We already had the FOV kick; added edge stretch (the middle stays sharp), speed lines only at a real rush, dust and a ribbon. All follow the Screen shake setting, down to off |

*(my read)* What makes the comparison games readable at speed is value, not detail: a light floor, a mid-tone wall, a
pale distance, and a hero in the most saturated colours. Our floor used to be the darkest thing on screen. It isn't now.
