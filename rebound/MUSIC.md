# Kip & Moxie: Concrete Kingdom · music brief

Ten tracks for Will to make in Suno. Each has where it plays, a style prompt to paste into Suno's style
box, what to leave out, how it should feel, and lyrics where it has them. The game keeps its synthesized
music as a fallback, so tracks can land one at a time.

**In the game so far** (files in `music/`, named by track number so Suno's titles don't matter; run
`python3 build.py` after adding one):

| # | Track | File | Status |
|---|---|---|---|
| 1 | It Bounces Back | `01-it-bounces-back.mp3` | **in** (title menu and the opening), 2:03 |
| 2 | Scrap City | `02-scrap-city.mp3` | **in** (free roam by day), 1:56 |
| 3 | Neon Nights | `03-neon-nights.mp3` | **in** (free roam at night, after Grimlamp), 3:02 |
| 4 | The Playground | `04-the-playground.mp3` | waiting |
| 5 | On the Clock | `05-on-the-clock.mp3` | waiting |
| 6 | Who Wears the Crown? | `06-who-wears-the-crown.mp3` | waiting (needs a hook in the game) |
| 7 | Lights Out | `07-lights-out.mp3` | waiting (needs a hook in the game) |
| 8 | Everything Shines | `08-everything-shines.mp3` | waiting (needs a hook in the game) |
| 9 | Gilded | `09-gilded.mp3` | waiting (Act 3) |
| 10 | Keep Skating | `10-keep-skating.mp3` | waiting (the ending) |

## The sound of Scrap City

**One idea:** *junkyard skate-funk.* A city built from everything the world threw away should sound like
it: punchy breakbeats and skate-punk drive, played partly on scrap. Pots, cans, springs, a dented cowbell
and a bike bell sit in the drum kit; the guitars are overdriven and a bit cheap; the bass is fat, slapped
and funky. Brass stabs come in for big moments.

**Moxie's motif:** a short, bouncy, rising whistle or toy-synth hook, like a ball bouncing higher each
time. Ask for "playful bouncy whistle hook" in the main tracks so it recurs. Suno won't copy one exact
melody across tracks, so pick the takes where the hook feels similar.

**Rules for every track:**
- No artist or band names in prompts. (Suno refuses them, and the game is original.)
- All ages: no swearing, nothing mean. Gilt is the only character allowed to be smarmy.
- **Loop tracks** (marked *loop*) are for free roam and timed runs. They need a steady groove, a short
  intro, no fade-out, no big tempo changes, and an instrumental take. Aim for 2–3 minutes. I'll cut the loop
  points.
- **Song tracks** (marked *song*) play once: title, Gilt's scene, the Crown, the credits.
- Export **MP3, 160–192 kbps** (or OGG). Send the 2–3 best takes of each and I'll pick and trim.
- **Tracks 2 and 9 must share a key and tempo** (E minor, 168 BPM, with 9 played half-time) so the game can
  crossfade between the colourful city and the gilded city.

---

## 1. "It Bounces Back" · title theme · *song*
**Plays:** title screen and the opening title card. It's the game's anthem.
**Style:** `upbeat skate punk anthem, pop punk, fast driving drums, overdriven guitars, slapped funk bass, gang vocal shouts, playful bouncy whistle hook, junk percussion, bright and hopeful, 170 bpm`
**Exclude:** `autotune, EDM drop, ballad, slow intro`
**Feel:** waking up on a roof with nothing and deciding that's fine. Fast, warm, a bit scrappy, a huge
singalong chorus.

```
[Intro]
(Boing! Boing! BOING!)

[Verse 1]
Up on a roof behind a soda sign
One hoodie, half a board, and nobody's time
Then something bounced out of the midnight sky
And looked at me like it came here just to say hi

[Pre-Chorus]
Push, push, the whole city's down below
Push, push, nobody told us where to go

[Chorus]
It bounces back, it bounces back
Every time we fall we land on track
Scrap City, kick it, crack it, stack it
Whatever breaks, we bounce it back

[Verse 2]
Gutter to the canal, rail to the ledge
A concrete kingdom living right on the edge
They threw the whole world out and it rolled down here
If it's broke, it's ours, so we skate it all year

[Pre-Chorus]
Push, push, the lights are coming on
Push, push, we're gone, gone, gone

[Chorus]
It bounces back, it bounces back
Every time we fall we land on track
Scrap City, kick it, crack it, stack it
Whatever breaks, we bounce it back

[Bridge]
Fell from the sky (fell from the sky)
Nobody's kid (nobody's kid)
Two of a kind (two of a kind)
Watch what we did!

[Final Chorus]
It bounces back, it bounces back
Every time we fall we land on track
Scrap City, kick it, crack it, stack it
Whatever breaks, we bounce it back

[Outro]
Bounce it back! (BOING!)
```

## 2. "Scrap City" · free roam, day · *loop*
**Plays:** skating round the city: the main music of the game.
**Style:** `instrumental skate punk funk, fast breakbeat drums, overdriven garage guitar riffs, slapped funk bass, brass stabs, junkyard percussion pots cans springs, playful whistle hook, E minor, 168 bpm, steady groove, loopable, no fade out`
**Exclude:** `vocals, slow intro, fade out, tempo change`
**Feel:** rolling downhill with the city opening up. Energetic but not exhausting; you'll hear it for
hours. Leave room in the middle of the mix, because tricks and grinds make noise.

## 3. "Neon Nights" · free roam, night · *loop*
**Plays:** the city at night once Grimlamp is beaten and the lights come back.
**Style:** `instrumental neon synth funk, city pop groove, warm analog synths, clean funk guitar, round bass, crisp drum machine with live hi-hats, dreamy pads, vocal chops, 110 bpm, relaxed but moving, loopable, no fade out`
**Exclude:** `aggressive guitars, EDM drop, fade out`
**Feel:** the reward of the whole of Act 2: the city glowing, warm and safe. Lights reflecting in puddles.
Cruising, not racing.
*Optional:* a version with a soft, wordless "ooh-ooh" chorus.

## 4. "The Playground" · build mode and the Playground lot · *loop*
**Plays:** building and skating your own spot.
**Style:** `instrumental lo-fi breakbeat funk, dusty swung drums, muted funk guitar, fat warm bass, vinyl crackle, toy glockenspiel, kalimba, playful and cozy, 96 bpm, loopable, no fade out`
**Exclude:** `vocals, distortion, fast tempo`
**Feel:** a sunny afternoon building something just because. Unhurried and a bit silly.

## 5. "On the Clock" · timed runs, rival sessions, Rush Deliveries · *loop*
**Plays:** whenever a timer is running.
**Style:** `instrumental high energy skate punk breakbeat, urgent driving drums, ticking clock percussion, stabbing brass, distorted bass riff, gang shout hits HEY, rising tension, 180 bpm, loopable, no fade out`
**Exclude:** `slow intro, fade out, long breakdown, ballad`
**Feel:** go go go. A pulse under everything that makes you push harder. Short shouted "HEY!" hits are fine;
no sung lyrics.

## 6. "Who Wears the Crown?" · the Concrete Crown contest · *song*
**Plays:** the contest intro and between heats. Marquee the raccoon MC hosts it.
**Style:** `skate rap, punk hop, boom bap breakbeat with live drums, distorted guitar riff, brass fanfare, hype MC, crowd chants, scratching, 95 bpm, triumphant and cocky`
**Exclude:** `explicit, autotune, slow ballad`
**Feel:** a block party where the whole city turns up to see who's best. Bragging, but friendly.

```
[Intro]
(MC) Ladies, gentlemen, and assorted vermin!
Welcome to the CONCRETE CROWN!

[Chorus]
Crown! Crown! Who wears the crown?
Concrete kingdom, take it to the ground
Three heats, eight skaters, one way down
Crown! Crown! Who wears the crown?

[Verse 1]
Dot's got the park on lock, flat bar, funbox, clock
Vex on the rooftops hopping gaps like it's hopscotch
Penny's got a whistle, one combo, no stops
Gully on the docks yelling "Hoops! Hit the hoops!"
Bramble up the Big Half, goat legs, sky high
Fig on the flatground, too cool to say hi
Cal and his pigeons cooing from the side
And a kid from the roof on a board that's alive

[Chorus]
Crown! Crown! Who wears the crown?
Concrete kingdom, take it to the ground
Three heats, eight skaters, one way down
Crown! Crown! Who wears the crown?

[Verse 2]
Heat one, the park, everybody find a line
Heat two, the canal, ride the banks, take your time
Heat three, the Big Half, three point six of vert
Land it on the coping or you're eating the dirt
Points stack up and the clock don't stop
Last combo rolling when the buzzer goes pop
Nobody's kid from behind the soda sign
Hands on the trophy, now it's mine, mine, mine!

[Bridge]
(Crowd) KIP! KIP! KIP! KIP!
(MC) Long live the king of the concrete!

[Chorus]
Crown! Crown! Who wears the crown?
Concrete kingdom, take it to the ground
Three heats, eight skaters, one way down
Crown! Crown! Who wears the crown?
```

## 7. "Lights Out" · boss fights (Bulwark, Grimlamp, and Clanky Reborn at the end) · *loop*
**Plays:** every boss fight.
**Style:** `instrumental industrial funk metal, heavy stomping drums, clanging metal percussion anvils chains, detuned baritone guitar riffs, growling slap bass, alarm synth, brass hits, menacing and huge, 140 bpm, loopable, no fade out`
**Exclude:** `vocals, screaming, slow intro, fade out`
**Feel:** something three storeys tall and made of streetlamps is stomping toward you. It should still
groove: bosses in this game are big and silly-scary, not grim.
*Optional:* a second, more heroic take with the whistle hook breaking through, for the end of the final
fight when Moxie is freed.

## 8. "Everything Shines" · Mister Gilt's theme · *song*
**Plays:** Gilt's scenes: his first appearance, the contract in his limo, the ceremony.
**Style:** `swanky villain big band swing, smooth crooner baritone, sly and smarmy, muted trumpets, brass stabs, walking upright bass, brushed drums, finger snaps, piano, 1950s lounge, 120 bpm`
**Exclude:** `rock guitars, EDM, autotune`
**Feel:** charming, rich, and you'd never trust him with your lunch. The audience should enjoy hating him.

```
[Intro]
(Spoken, smooth) Ah. There you are. Do come in. Mind the gold.

[Verse 1]
I've got a cane with a lamp on the top
A suit so clean that the pigeons won't drop
I polish the rails till they're too slick to ride
And put up a sign that says "Kindly, outside"

[Chorus]
Everything shines when it's mine
Every street, every light, every line
Sign on the dotted, sweetheart, take your time
'Cause everything shines when it's mine

[Verse 2]
Your city's a junk drawer, your kingdom's a mess
I'll buy it for nothing and charge you for less
That little bouncing spark you keep close at your side?
It belongs in my furnace. Now, why would you hide?

[Chorus]
Everything shines when it's mine
Every street, every light, every line
Sign on the dotted, sweetheart, take your time
'Cause everything shines when it's mine

[Bridge]
(Spoken over the band)
A gold-plated board. Your face on every billboard.
All you have to do... is stop skating.

[Final Chorus]
Everything shines when it's mine
Every rail, every ramp, every dime
You'll sign on the dotted, they all do in time
'Cause everything shines... when it's mine

[Outro]
(Snap) Mine.
```

## 9. "Gilded" · a district under Gilt's control · *loop*
**Plays:** inside a gilded district (gold paint, skate-stoppers, Polisher drones). When the district is
won back, it crossfades into track 2.
**Style:** `instrumental elevator muzak bossa nova, polite and sterile, soft electric piano, vibraphone melody, nylon guitar, gentle shaker, cheap string pad, E minor, 84 bpm, half time, loopable, no fade out`
**Exclude:** `vocals, drums with energy, distortion`
**Feel:** a lobby where fun has been banned. Pleasant, empty and a little creepy. It's funny the first
time and quietly irritating after a minute, which makes winning the district back feel great.
*If Suno will take it,* use the main tune of track 2 as the melody, played politely.

## 10. "Keep Skating" · end credits · *song*
**Plays:** after Clanky Reborn, over the credits and the free-skate.
**Style:** `warm indie rock anthem, heartfelt, builds from clean guitar and soft vocal to full band singalong, gang vocals in the last chorus, bright drums, subtle brass, playful bouncy whistle hook in the outro, 140 bpm, hopeful, nostalgic`
**Exclude:** `autotune, sad ending, EDM`
**Feel:** the notebook from behind the billboard, finished. Kip found out he was never nobody's kid. Big,
warm and a bit teary, then a grin.

```
[Verse 1]
Number one: find a board that won't fall apart
Number two: skate every spot, every crack, every part
Number three: win the crown (yeah, I did, didn't I?)
Number four: whose hoodie? It was in the box with me

[Pre-Chorus]
Turns out every stitch was knitted by a friend
Turns out nobody's kid was everybody's in the end

[Chorus]
So keep skating, keep skating
Every light in the city is waiting
Everything they threw away
Found its way back home today
Keep skating

[Verse 2]
Clanky used to wave at every train that rolled in town
Now his eyes light up the plaza and he never looks down
A ball fell out of the sky and didn't belong to anyone
So we belonged to each other, and that was enough

[Pre-Chorus]
Turns out every rail was waiting for a wheel
Turns out if it's broke, it's ours, and ours is real

[Chorus]
So keep skating, keep skating
Every light in the city is waiting
Everything they threw away
Found its way back home today
Keep skating

[Bridge]
(Soft) Number five...
(Full band) KEEP SKATING!

[Final Chorus]
So keep skating, keep skating
Every light in the city is waiting
Everything they threw away
Found its way back home today
Keep skating, keep skating!

[Outro]
(Whistle hook, then one last) Boing.
```

---

## Where each track goes in the game

| Track | Replaces or adds |
|---|---|
| 1 It Bounces Back | menu track, title card |
| 2 Scrap City | city track |
| 3 Neon Nights | city track at night (new) |
| 4 The Playground | park track |
| 5 On the Clock | challenge track |
| 6 Who Wears the Crown? | Crown contest intro and between heats (new) |
| 7 Lights Out | boss fights (new) |
| 8 Everything Shines | Gilt's scenes (new) |
| 9 Gilded | gilded districts (new) |
| 10 Keep Skating | end credits (new) |

**Nice to have later:** a short victory sting (2–3 s brass "ta-daa" for medals and wins), a fail sting
(a sad trombone made of scrap), a hip-hop instrumental for Rush Deliveries, and a quiet ambient piece for
the Ironworks.
