# The optional systems around the show

The brief is in `DIRECTIVE.md`. This is what was built against it and how it fits together.

## The rule

The engine (`src/engine.js`) is still the only thing that decides what happens. Everything here either **listens** to it or hands it **circumstances**:

- The engine emits structured events through `E.emit` (`start, title, scene, line, burn, enter, choice, seg, idea, patch, pod, sav, job, fight, couch, runner, trigger, guest, callback, act2, rel, end`). `src/meta.js` receives them in `LE.Meta.on`.
- Network orders reach the engine only through `LE.Meta.direct(S)`, which returns things like "this premise", "favor this cast member", "five segments instead of three". No dialogue is ever written outside the engine.
- `src/meta.js` has no DOM in it, so the whole thing runs in Node for testing. `src/metaui.js` is the drawer.

Nothing existing was replaced. With both systems off, the only differences from the backup are the memory callbacks and the episode guide.

## What is always on

**Memory, sitcom-style.**

| Tier | Where | Lifetime |
|---|---|---|
| Scene | the engine's own state (`E.stage`, last speaker, etc.) | the scene |
| Episode | `E.*`, `E.ev` (last 300 events) | the episode |
| Recurring | `S.mem.rec`, max 20 | fades about 22% an episode; gone under a threshold; a callback refreshes it, and after three callbacks it is retired |
| Canon | `S.mem.canon`, max 12 | kept: Sav's first visit, Brick's first winning idea, a network move, a cancellation |

Once an episode the engine asks `LE.Meta.recall`. If something is remembered, one character brings it up as a joke that works without having seen the old episode.

**Episode archive.** `S.arch`, the last 40 episodes in full (title, summary, cast, guest, significant events, a quote that got a big laugh, the running joke, share, and prediction and audience results when those are on). Older ones collapse into a count and a best-of.

## Predictions (`opt.bets`)

- Markets are generated from the state at that moment: which segments are likely tonight (simulated 400 times from the engine's own weighting), who is on stage and who dislikes whom, how often each person lands a big laugh, how often people walk in, Brick's average "bro" count.
- Durations: right now, this scene, tonight, this season (resolves up to three episodes later), long shots, and combos of two outcomes.
- Every market resolves from an event or from saved state. Nothing is matched against dialogue text.
- States: won, lost, pending (open), voided, expired (no result, stake returned).
- **Natural predictions:** if a couch button materially affects one (starting a fight while "who gets insulted next" is open, patching the game while "will Zeke patch tonight" is open), it is voided and the stake comes back. Couch buttons are never disabled.
- **Couch challenges:** one per episode, no stake, paid for making something happen with the buttons.
- Coins are pretend. 1,000 to start, free top-up any time, nothing is locked when they run out.
- The odds are checked in `test/meta.mjs`: over thousands of episodes, things priced at 26% happen about 28% of the time, 52% about 52%, 73% about 71%.

## The network (`opt.net`)

- Eight audience groups score each episode out of ten from what actually happened in it (which segments ran, swearing, callbacks, fights, new pairings of characters, repeats of last week).
- Tracked: viewers, retention, rating, network approval, cult following, controversy, fatigue, and each character's popularity. The audience mix drifts toward whichever groups are being fed.
- Ten recurring fans post about real events from the episode: reviews, theories built on the town's actual rumors, debates, complaints, predictions, requests.
- Orders for the next episode, paid from a budget that ratings refill: commission a plot, more screen time for someone, book a guest, lean the comedy, short or long episode, feature a location, start a rivalry, holiday special, experimental episode, clip show (cut from the archive's real quotes), bring back an old storyline.
- Growth moves the show up through five homes, from public access to a streaming deal. Low approval two weeks running gets it cancelled, and it comes back the next week somewhere else. There is no game over.

## Added in pass 36

**More kinds of prediction**, all resolved from structured events and priced from the season's own running stats (`S.stat`), so they recalibrate as the show changes:

- *Will X still be around / turn up in the next scene?* Resolves on the next `scene` event. Priced per character, separately for "is in this scene" and "is not".
- *Will two of them fall out before this scene ends?* Resolves on any negative `rel` event in the scene. Voided by the couch's fight, make up and feud buttons.
- *Will the lead and foil end tonight on worse terms than they started?* Sums tonight's `rel` events for that pair.
- Season-long: *Will June crash out / June and Zeke go for ice cream / Brick mouth off to his wife / Gary say a sentence / Mort spin the wheel / Brick host Who's That J? / June move a point toward the Mayor / Haters' Hour / a date night, by episode N?* Priced from how often each counter has moved per episode. And *Brick's current business: sale or closure?*, priced from his record.
- Up to three season-long markets are open at once.
- Four more couch challenges: make people make up twice, make two people lose it, rip a dab mid-sesh, throw somebody out of a scene a named character is in.

**Network orders that unlock as the show moves up** (new formats, nothing existing is locked):

| Order | Unlocks on | What it does |
|---|---|---|
| Commission a segment | Regional cable (about episode 8) | That segment runs as tonight's first crew segment |
| Feed crossover night | Basic cable, after midnight (about 20) | Books Kyron, Bobby or Keith, and their own show runs |
| Season finale | Prime time (about 38) | Five segments, a finale card and booth open, "Season Finale:" title, and a canon memory |

The engine honors a commissioned segment through `DIR.seg`; the segment simulator that prices markets knows about it too.

**Episode guide highlights.** Each archived episode gets up to five tags (season finale, the one that got it cancelled, best share yet, rated 8+, a Brick idea worked, first visit from the light, a business sold, Zeke got Brick back, Gary said a sentence, a segment's late debut, the couch went wild, a big night for predictions, deep cuts). The guide has an All / Highlights switch.

Fans now post about ice cream runs and June's crash-outs.

## Added in pass 37: episodes always end, and seasons

**Every episode has a runtime budget.** The engine estimates how long each cue plays (`LE.cueSecs`, the same sums the player uses) and keeps a running total in `E.secs`. Menu setting **Episode length**: Standard (8 to 10 minutes, the default) or Long (about 12). `LE.LENGTHS` holds the budgets (470 and 720 seconds of estimated playing time); a finale gets 30% more. The fixed spine of an episode (cold open, two acts, the guest, the ending) is about eight and a half minutes on its own, so there is no shorter setting.

**Pace.** Shorter budgets also keep every scene tighter (`E.pace`): the interruption hooks tick at under half speed, booth riffs come less often, improvised tails after segments are cut to two lines or dropped, filler riff lines inside written scenes are thinned, and the optional act-two beats (cutaway, dark line, foil confessional, second choice reaction) mostly drop.

- Past 52% of the budget no more crew segments start (at least one always runs). Past 62% the light is skipped before act two; past 68% and 72% the bridge drops its cutaway and confessional. Past 80% the episode is "wrapping up": the walk-in, phone call and interjection hooks stop firing.
- Act three, the tag, the goal result, the news and the credits always run. The ending is never cut.
- Measured over 300 episodes at Standard: median 9.1 minutes, 90th percentile 10.3, longest 11.5. Long: median 11.8.
- **In the browser**, every cue has a watchdog (25 seconds, 40 for the booth and the news, paused time not counted) so a voice that never finishes cannot hang the show. A wall clock counts playing time, and if an episode runs 45% past its budget the engine is told to wrap up (`E.hurry()`).
- The endless channel is unaffected; it is meant to keep going.

**Seasons.** Twelve episodes each (`LE.SEASON_LEN`). Episode 12 is automatically a season finale (four or more segments, a finale card and booth open, a "Season Finale:" title, a canon memory). Episode 1 of the next season is a premiere with its own card and booth open. Cards, the script pane, the credits and the Continue button show season and episode.

- At the end of a season the credits show **the Mistakeys**: episode of the season, most lines most weeks, biggest laughs, line of the season, where the couch went hardest, goals achieved. With predictions on, your profit for the season and your rank against the ten simulated fans for that season (their standings are snapshotted at the premiere). With the network on, the season's average rating, plus $60 of budget.
- Past seasons are listed at the top of the episode guide. `S.seasons` keeps the last 20.

**Storylines.** The town page now has a STORYLINES section with a progress bar for each running arc: the season itself, Brick's business, June's conversion, Zeke's game, Sav's tape, the wedding date, the Mayor's hearing, the pill, Brick's ideas, Cache's spawns, June's patience. `LE.Meta.storylines(S)`, no DOM.

**Calibration.** The "who gets the most lines" market now starts from the real split (the lead tops an episode about 80% of the time). `test/meta.mjs` prints mid-range calibration per market type.

## Pass 51 - cold opens, tags, Trish versus Diane, a dog's day, more moves

- `src/more2.js`, included after `moves.js` (and added to the three test lists).
- **Cold opens:** 25 more (67 in total). **Tags:** 15 more (35 in total).
- **TRISH VERSUS DIANE** (`dianerage`): Trish crashes out about the roommate she has never seen (thermostat, lasagna, the Yukon, towel swans, the baby's first word). Two of five beats and one of three endings per episode. Every season's plan includes it once; `SEGOWN` trish, weight 3.6, memory kind embarrassing.
- **A DOG'S DAY** (`beefpov`): the episode from Beef's point of view. Humans speak in 'blah blah' with the dog words in capitals; two of four dog-eye beats. It joins the dog group in the season plan; `SEGOWN` beef.
- **Scene moves:** 13 more (27 in total): Sav's next track, Channel 9 walks in, Saphhy rage mode, Mort's timeline, Trish texts Diane, Beef barks at nothing, Kyron questions a number, Hal and Nigel argue, Zeke's hotfix, a knock (Dale), the lights flicker, somebody spills a rumour, the Mayor calls Zeke.
- Registered in the engine lists, meta `SEGQ`/`SEGN`/cases/`POST`, and the `JING` table.

## Pass 52 - relationship map, June's crash-outs, better animation

- **Who likes whom** (top of the Cast tab): a ring of the 12 people with the strongest feelings, with lines between them. Green means friends, pink means enemies, a thicker line is stronger, and a dashed line changed last episode. Tapping a name highlights that person's lines and lists how they feel about everyone. Below the ring, "Biggest shifts this season" lists up to six pairs.
  - Data: `S.rel` plus two snapshots taken at episode start in the engine: `S.relLast` (before this episode) and `S.relSeason` (at season start).
- **June's crash-outs** (`src/june2.js`, using `LE.CRASH` from `extra.js`):
  - 10 more rude encounters: the diner, scratch tickets, foot phone, line cutter, face tomato, scooter kid, boat on her car, the internet robot, "well actually", the left-turn honker.
  - More sweet openers, after-beats, and witnesses (Mayor, Kyron, Sav, Bobby).
  - New event **JUNE'S ERRAND DAY** (`errands`): three of six errands, each one escalating.
  - New scene button "Somebody's rude to June".
  - Each season's plan now includes one of crashout or errands. Over 144 episodes she crashes out about 15 times (it was 4).
- **Animation:**
  - Eyebrows move while a character talks: up for questions and exclamations, down for trailing off.
  - Lines mostly in capitals are yelled: knitted brows, a wider mouth, a shake and a squash.
  - Squash and stretch whenever an expression changes.
  - Laughing bodies bounce and throw tears.
  - New expressions: love (pulsing heart eyes), cry (streaming tears, wailing mouth), cringe (squeezed eyes, wavy mouth, shrinking away).
  - Big laughs set off `St.crackup`: the whole room loses it in turn and some people clap. Boos make someone cringe, and awws give heart eyes or tears.

## Pass 53 - recap reel and signature entrances

- **Recap reel.** A season premiere opens with "PREVIOUSLY ON MISTAKE BAY": four of last season's best moments (starred episodes first, then by share). A finale opens with "THIS SEASON ON": three moments from the current season.
  - Each clip is a short `mode:'reel'` scene. It replays the archived big-laugh quote on the set it happened in, with the speaker and one co-star.
  - The premiere prefers clips the finale hasn't already shown (`arch[].reeled`).
  - After the reel, the booth names the two biggest relationship shifts of last season, using `E.relWas` (taken from `S.relSeason` before it resets).
  - The meta skips reel lines, so replays don't count as new lines or quotes. Archived quotes now keep the speaker's id and the set.
  - On stage, reel scenes look like an old tape: a warm wash, scanlines, a rolling tracking band, a blinking "◀◀ PREVIOUSLY" label and the episode label. The label shrinks to fit.
- **Signature entrances** (`ENTR` in `stage.js`; main.js plays the sound, prints the line and holds the beat):
  - Trish: Yukon horn, fast and stomping.
  - Brick: slides in with a skid.
  - Mort: just appears in purple smoke, with a close-up.
  - Cache: spawns in with a zap.
  - Mayor: fanfare and a hop.
  - Zeke: still typing.
  - Beef: barks and hops.
  - Kael: wind, slowly.
  - Vern: cash register.
  - Kyron: record scratch.
  - Gary: very slowly.
  - June: a wave and a hop.
- **Fix:** episode titles no longer capitalise after apostrophes ("Zeke's", not "Zeke'S").

## Pass 54 - signature exits and living sets

- **Signature exits** (`EXITS` in `stage.js`, mirroring `ENTR`; `St.exit` returns the style and main.js plays the sound and prints the line):
  - Mort: vanishes in purple smoke.
  - Cache: flickers out.
  - Trish: storms off fast; a door slams when she's gone, the picture shakes and everybody flinches.
  - Brick: peels out with a skid.
  - The Mayor: waves at a crowd that isn't there.
  - Zeke: leaves still typing.
  - Beef: waddles off with something.
  - Kael: exits slowly into the wind.
  - Vern: a register sound.
  - Kyron: leaves still questioning things.
  - Gary: so slowly nobody notices.
  - June: waves at everybody.
- **Set life** (`LIFE` in `stage.js`), drawn right after each set and before the people:
  - living room: a ticking clock, clouds and a bird in the window, a swaying plant
  - farm stand: drifting clouds, bees, a butterfly
  - van: clouds, ripples, two ducks on the pond, a bird
  - Gas-N-Go: a flickering strip light, the slushie swirling, a fly
  - City Hall: light beams with dust
  - pier: gulls, glinting water, a sailboat
  - Gutter: a ceiling fan, smoke
  - kitchen: steam from the pot, a cloud in the window, a clock
  - diner: cars passing the window, ceiling fans, steam
  - laundromat: soap bubbles
  - basement: code scrolling on all three monitors, a blinking light
  - Lantern Hill: twinkling stars, fireflies
  - data center: blinking server lights

## Pass 55 - the sound mix

- Every sound now goes through one of four channels: voices, music, effects, audience. Those feed a master compressor and limiter (threshold -16 dB, ratio 4:1), then the speakers. Before this, every sound went straight to the output.
  - Routing in `audio.js`: `out(k)` builds the channels lazily. `tone()` and `noise()` follow the current `ROUTE`. `routed(fn,k)` wraps families of sounds:
    - audience: laugh, gasp, aww, boo, and applause through `fxs`
    - music: phrase, bumper, sting, stab, theme, the decision bed
    - instruments, drums and hi-hats always go to music
    - cartoon voices go to voices
  - **Ducking:** while anyone talks, music drops to 40% and comes back up over about a second. Both cartoon voices and spoken voices trigger it (spoken voices are estimated from the line's length).
  - Default levels are slightly quieter than before for the background: voices 100, music 70, effects 85, audience 75.
- **Settings → Sound → Mix:** four sliders (0 to 120). Each one plays a sample when released, and the levels are saved with the other settings (`vol`). Spoken voices use the voices level as their utterance volume.

## Pass 56 - menu and UX overhaul, three saves, the theme song

- **Menus are now separate screens** inside `#menu`; `screen(n)` in main.js switches between them, and Back returns to the screen you came from.
  - **Title:** a bobbing cast parade, the logo, then Play, Settings, Extras.
  - **Your shows:** three save slots.
  - **Setup** for the chosen show: "How are you watching tonight?" presets, a Fine-tune drawer (ways to play, couch choices, players), Play season X, episode Y, Endless channel, and links to the town, episode guide and network.
  - **Settings:** the show (rating, length, theme song) and sound (voices, audience, music, narrator, mix).
  - **Extras:** meet the cast, the town so far, the theme song with lyrics and a play button, and how to watch.
- **Three saves.** Each show is stored as `mistakebay.slot0..2`, with a summary per slot in `mistakebay.slots` (name, episodes, best rating, approval, last title, top cast, last played). Settings stay under `mistakebay.v1`.
  - An older single save moves into Show 1 automatically.
  - Slots can be renamed, and deleted after a confirmation. `LE.save()` writes the active slot.
- **Presets** set the ways-to-play options and couch choices together. The matching card lights up, including when you change toggles by hand.
  - Just watch
  - Couch party
  - Run the network
  - All of it
  - Added `LE.MetaUI.setOpts`; `U.menu` fills both ways-to-play rows.
- **Pause menu** (Pause, P or Esc): resume, speed, ways to play, the sound mix, show or hide the script, and save and leave.
- **Theme song** (`src/theme.js`): an original rap / dance-pop theme at 110 bpm. The TV cut is 35 seconds, one lyric line per bar: eight bars of melodic rap verse (808s, hi-hat rolls, a dark C-minor pad, syllable blips that follow each line's rhythm), four bars of a four-on-the-floor diva hook in E-flat (synth stabs, a pumping octave bass, a sung lead), then a two-bar stop-time break and a final hit. The short tag is the first two hook lines (about 9 seconds).
  - The lyrics play karaoke-style on the intro card (`#cardLyric`), and TV-14 bleeps the swears (`LE.themeClean`). Tap or press Space to skip, which fades the music out.
  - Setting: full at premieres, finales and the first episode of a session, short otherwise; or always full, always short, or off.
  - The lyrics and a Suno style prompt are in `docs/THEME_SONG.md`.
  - **The recorded song.** The Suno track is trimmed to 0:00-1:11 with a 1.2-second fade, stored as `assets/theme.mp3` and embedded as `src/theme_audio.js` (base64), so the console stays one file (about 2.8 MB).
    - Playback: `A.themeLoad()` decodes it the first time sound starts. `themeSong('full')` plays all 71 seconds; `'short'` plays the first two chorus lines (40.6 s for 8.6 s, faded in and out). The synth version is the fallback when the clip isn't decoded yet; the intro waits up to 1.5 s for it.
    - Lyric timing (`REC_LINES`): matched to the vocals from an offline speech pass and the song's section boundaries.
      - intro tag 5.6 s
      - verse from 11.7 s, one line every 3.66 s
      - chorus from 41.0 s
      - the chorus again from 55.6 s
      - the break shouts at 67.4 and 69.2 s
    - **Opening titles** (`movieIntro` in main.js): every episode plays the whole song, 1:11, as a title sequence on the stage, with one shot per lyric line (`INTRO`).
      - logo
      - the hill
      - Brick dabs in the van
      - Zeke's patch glitches the screen
      - the Mayor and a heart-eyed Zeke
      - June sweet at the stand, then raging in the lot
      - Trish at the Yukon
      - Mort appears in his cellar with a contract
      - the chorus: everybody dancing on the beat at the Gutter, then the pier
      - Brick's "It's TIME" close-up
      - the glitch freak-out
      - the logo slams back in
      - **Lil Cache performs it.**
        - Performance shots (`perf`): he raps with a mic, under a spotlight with haze, on the Gutter stage or the pier, with the chorus dancers around him.
        - Cutaways act out each line and keep him rapping in a "LIL CACHE · LIVE" inset in the top-left corner (`St.pipShow` / `St.pipTalk`, drawn by `pipDraw`).
        - TV-style lower-third name cards introduce each character the first time they appear (`#introName`, in the character's colour, with their tagline).
        - The cutaways: Zeke and June gawp at the edge of the Dome; Brick dabs and slides off; Zeke's patch glitches; the Mayor shouts "Zack!" and Zeke goes heart-eyed; Kyron cuts in front of June; June peels his truck in the lot; Trish's horn at the Yukon; Mort appears and Vern signs; Brick storms Cache's stage for "It's TIME"; the glitch freak-out.
 The lyric caption sits at the bottom, and a "Skip intro" button sits top right; tap or Space also skips, and the music fades.
      - Settings → Opening titles: the whole song (default), just the chorus, or off. The per-cue watchdog gives the opening card 100 s.
    - Extras → The theme song → Fix the lyric timing: you tap along and the times are saved per browser (`mistakebay.lyrics`) and shown, so they can be baked in. Reset the timing goes back to the originals.

## Pass 57 - the anchors, deeper (`src/anchors.js`)

- Hal and Nigel now comment on what is actually happening. `LE.Anchors.riff(ctx)` scores candidate topics by relevance:
  - the line just said (bro, the Dome, the Mayor, Diane, the game, contracts, swearing, apologies)
  - the event running (`E.seg`, about 30 events)
  - who is on stage (17 characters, many lines reading live state: Brick's business and bro count, June's crash-outs, Trish's Diane count, the Mayor's approval, Gary's sentences, Kyron's names)
  - the set (11 places)
  - the town and the season: swear jar, flooded houses, the season arc, an old memory from `S.mem`, the strongest relationship between two people on stage, the rating, the finale next week
- **Dialogue trees.** Hal opens; Nigel's answer, and a follow-up when there is one, depend on the mood of the episode (hyped, soft, sore or flat, from chaos, heart, laughs and boos). Sometimes Hal adds a sign-off. Exchanges run 2-4 lines.
- **Less repeating.**
  - Topics rest 6 episodes after use (on-air calls 12), and single lines (moods, tags, replies) rest 8. Nothing repeats within an episode. The rotation lives in `S.booth.used`, capped at about 200 keys.
  - Openings and closings are assembled from three parts: a fact about the night (15 openers and 15 closers that read state: last week's title or quote, Dome day, approval, the jar, Brick's business, Diane, the rating, tonight's line leader, bros, lies, couch buttons, booth calls), a reply from Nigel (12 and 13), and an optional sign-off (7).
  - Plot-choice reactions (`A.choice`) grew from 7 fixed pairs to 25, rotating by type: chaos, heart, filth, algorithm.
  - Over 36 episodes, repeated booth lines fell from 49% to 32% and distinct lines nearly doubled (220 to about 400).
- **Their own stories** move forward one step each time they come up (`S.booth.bits`):
  - Nigel's late nan: the will, the urn, the fan letter from Mort.
  - The sandwich feud: labels, a lock from Vern, mustard on Hal's tie, a contract.
  - Hal's ex-wife Barbara, now dating Chad Lakeview's teeth.
  - Nigel learning what a sitcom is.
  - Channel 9: the phone book, the lemon fruit basket, Chad at the Gas-N-Go.
- **The booth changes the scene.** Up to once an episode an exchange ends with an on-air call that actually happens, queued as `booth:<action>`; the script credits THE BOOTH and the couch counter isn't touched. The calls:
  - Nigel bets a sandwich Trish turns up (the Yukon pulls up)
  - calls in a fight
  - rings the Mayor (the podium)
  - the Kevin cam
  - makes Gary talk
  - Zeke's hotfix
  - Dale's knock
  - Saphhy's rage mode
  - Trish texting Diane
  - Brick's wife calling
  - letting Beef in
  - Mort's timeline
  - "make it weird"
  - sending somebody in
  - Each is offered only when its move is valid for the people on stage.
- The old pools remain as a fallback: about 12% of riffs and 15% of stats remarks.

## Pass 58 - a bad-line audit, and three fixes

An audit of 400 simulated episodes (45,684 lines), with detectors for lines that are broken or make no sense. Before the fixes, 48% of episodes had at least one bad line (0.75 per episode). Afterwards: 32% (0.45 per episode).
- **Lowercase "i"** (was 26% of episodes, now 2%; what's left is Sparkl, who is written in lowercase). `improv.js` lead-ins like "No offense, but" no longer lowercase I, I'm, I'd, acronyms or names (`keepCap`).
- **Yes/no only answers questions.** `pool()` swaps a 'yes' or 'no' reply for a reaction ('huh') when the line before wasn't a question. "Nope." after a statement fell from 0.89% to 0.45% of lines; the rest is a scripted deadpan "Nope." / "Nope." under the hill, and Gary.
- **Long lines** (over 230 characters, 7% of episodes) show as two captions, split at the sentence break nearest the middle (`splitLong` in main.js). The script pane keeps the full line.
- Found and left as they are for now:
  - echoes of the previous line (11%)
  - the same line twice in an episode (9%)
  - targeted comebacks at someone not in the scene (8%), or at the speaker themselves (1%)
  - end tags where the other person is silent, so the speaker answers their own question (3%)
  - "H.R.."
  - the old "spoken just 0 times" booth line (1%)
  - a booth reaction firing twice in one episode (rare)
  - Beef named in stage directions in scenes he isn't in
  - the Beef point-of-view scene picking the same line for Zeke and June

## Pass 59 - the opening titles become a music video

- No lyric captions (the timing never matched the vocals well enough). The intro is now a music video cut on the beat: 45 shots (`MV` in main.js), mostly one bar (1.83 s at 131 bpm). Each shot is timed to the song's structure (intro, verse, two choruses, break), not to lyric timing.
- **Lil Cache raps** the verse: performance shots under a spotlight and sweeping beams, plus the "LIVE" corner inset during cutaways. The cutaways loosely act out the words:
  - the lid on the sky
  - Brick dabbing and sliding off
  - Zeke's patch glitching the room
  - "ZACK!"
  - Kyron cutting in front of June, then June going feral in the lot
  - Trish at the Yukon
  - Mort appearing and Vern signing
- **June sings the choruses**, on a mic (a new `mic` prop and arm pose) in a spotlight at the Gutter, then at the pier at sunset. Around her:
  - the crew dancing on the beat
  - Cache hyping beside her
  - Brick spinning, Gary dancing, Beef bouncing
  - Mort and the Mayor's awkward dance
- **Music-video look:**
  - letterbox bars (`St.fx.bars`)
  - a colour wash per shot (`St.fx.tint`, soft-light)
  - coloured stage beams (`St.fx.beams`)
  - a camera kick on every beat (`St.kick`), harder in the chorus
  - a strobe on cuts and chorus downbeats
  - confetti (`St.confetti`)
  - an MTV-style credit block (`#mtvTag`: "LIL CACHE ft. JUNE — 'Mistake Bay', Under The Dome (Deluxe), North Coast Studios"), and "JUNE — (Chorus)" when she comes in
  - name cards moved to the lower right
- The break and the ending are unchanged: Brick storms the stage, the glitch freak-out, the logo slam. The skip button, a tap or Space still skip it.

## Pass 60 - show looks: bodies, gestures, signature moves, faces, costumes, camera, transitions, the town

- **Bodies.**
  - Walking adds a head-and-body bounce and arms swinging against the legs.
  - Idle characters fidget every 6-14 s (scratch head, stretch, hands on hips, hand to chin, a look at the phone, arms crossed).
- **Gesture library** (`gestAng`): 11 new arm gestures alongside shrug, wide, fist, point and palms: facepalm, finger-wag, flail, hips, chin, scratch, stretch, air-typing, flex, arms crossed, thumbs, big wave.
  - `GEST` reads the line: rants in capitals flail; "ugh / why me / come on" facepalm; "absolutely not / don't you dare" wag; "hmm / I think / technically" go to the chin; "excuse me / the audacity" hands on hips.
- **Signature moves** (`St.sig`): 45% on a big laugh, 7% on other lines.
  - Brick flexes and hops.
  - June: hands on hips or the wag.
  - Zeke air-types.
  - Trish wags and slaps.
  - Lil Cache does a robot dance (arms pop on the beat, body bobs).
  - Mort strokes his chin with a side-eye.
  - The Mayor's big wave, Vern's thumbs-up, Gary's crossed arms.
  - Volt takes a photo, Kyron wags, Beef hops, Kael stretches.
- **Faces 2.0** (`faceFx`): a sweat drop sliding down (shock, cringe, yelling); a pulsing anger vein (mad, yelling); blush (love, laughing, high); a new `sparkle` expression with big glinting eyes, used on an aww.
- **Costumes** (`St.costume`, set from the scene's event `seg`, which the slug now carries):
  - black suits for the funeral and the heist
  - tuxes and a white dress for June at the wedding
  - striped pyjamas for 3 a.m. and lockdown
  - hazmat on the ride-along
  - gym gear for bootcamp
  - party colours for the fair, the reality show, the roast, the potluck and the birthday
- **Camera.**
  - Whip-pans with motion blur between speakers (22% of speaker changes, `St.whip`).
  - A slow dolly-in on the speaker after 35% of big laughs (`St.dolly`; the push rate and cap are now per shot).
  - Wide shots drift gently.
  - Reaction cutaways in the middle of 30% of long lines (over 12 words): a quick cut to a listener's face, then back.
- **Transitions:** three new ones join iris, wipe and star: the spinning MB logo, venetian blinds, and a colour burst.
- **Establishing shots** (`St.estab`): 38% of new scenes open on the town under the Dome for 1.3 s. The skyline is seeded per shot, with day, sunset or night, the destination building lit with a beacon, traffic, the glowing hill, a glint running along the Dome, and the place's name on a banner.
- **Living backgrounds** (`bgLife`): people walk across the back of outdoor sets and the busier interiors, and birds fly over outdoor sets by day.

## Pass 61 - the anchors announce tonight's episode

- The anchors' context (`actx`) now carries the episode: title, lead, co-star, guest, the lead's goal (now picked before the opening, not after), the running gag, the planned event, finale or premiere, and the sponsor.
- **The opening** (`A.open`) is built from tonight:
  1. Hal's greeting, with dedicated lines at a finale or premiere (these replace the old fixed premiere and finale pairs).
  2. Nigel's intro.
  3. Hal: "Tonight's episode: '<title>'. <Lead> wants to <goal>. With special guest <Guest>."
  4. Nigel reacts to what matters most: the guest ("Lock the doors"), the lead (a reaction per character for 14 of them), the goal ("I give it eleven minutes"), or the same lead as last week ("Somebody's got a favourite").
  5. Usually a tease of the big event later tonight (over 40 written teases) with Nigel's reply, otherwise the running gag.
- **A teased event always happens.** The opening sets `E.promised`, and the event loop then gives it the first slot ahead of random triggers (60 episodes checked: every tease paid off).
- Closings can name the episode ("That was '<title>'", "<Lead> wanted to <goal> tonight. You saw how that went."), and stats remarks can check in on it ("Has <Lead> managed to <goal> yet, Nigel?", "We're halfway through '<title>'").
- **Titles no longer stop mid-phrase.** Claim and scheme titles are used only when the phrase fits whole (8 and 7 words); otherwise the title uses another format. A `trimT` helper trims trailing little words where a cut is still needed.

## Pass 62 - final UI and UX pass, onboarding, verified end to end

- **A full automated walkthrough** (Playwright, desktop 1280x860 and phone 390x844). It covers:
  - first launch, the tour, title, Help, every Settings option and slider
  - Extras (cast, town, theme song, timing tool)
  - starting a show, presets, fine-tune
  - the intro and its skip
  - every in-show control, every Remote tab, the pause menu (speed, sound, clean view, script, resume, Esc)
  - keyboard shortcuts, credits, the next episode, Endless channel
  - renaming a show, cancelling a delete, a second show, a reload
  - On every screen it checks for page and console errors, sideways scrolling, controls off screen, buttons without an accessible name, and tap targets under 36 px on a phone.
  - Final result: every step passes, 0 errors, 0 issues on both.
- **Onboarding.** A four-card tour on first launch (never shown to a player who already has a show): what the show is, three shows, watching and poking it, the ways to watch. It is skippable, ends by starting Show 1 and opening its setup, can be replayed from Help, and is stored under `mistakebay.toured`.
- **Help screen** (`scrHelp`): the show, watching, a keyboard table, the ways to play, sound tips, Replay the tour, and a version and credits line (also on the title screen). There is a Help button on the title screen.
- **In-show controls.**
  - A "STIR IT UP" label on the moves.
  - Bigger Laugh and Boo.
  - On phones, every control is at least 44 px, and Speed, Sound and Clean view move into the pause menu so the bar fits on one row. Clean view keeps its own button so there is always a way back.
  - The pause menu gains Sound and Clean view.
- **Remote:** 44 px tabs, close button and relationship-map name buttons on phones.
- **Accessibility.**
  - Gold `:focus-visible` outlines.
  - Every segmented toggle sets `aria-pressed`.
  - The tour is a modal dialog.
  - Tab stays inside the tour and the pause menu.
  - Esc goes back on menu screens (and closes the tour).
  - The stage canvas's label names the current scene.
  - With prefers-reduced-motion: no shake, no beat kicks, strobes and glitches capped.

## Pass 63 - looks before the playtest (no new features)

- **Characters.**
  - Soft shading from the top left on every body and head (`shadeRR`: a shadow side and a rim highlight) and a shine on hair.
  - Faces: catchlights in the pupils, upper eyelids, lashes for women (read from `LE.VP` gender).
  - Distinct silhouettes: Gary big and broad (s 1.12, w 72), Zeke lanky (s 1.08, w 48), Mort tall and thin and now purple (no longer Brick's teal), Vern and Trish broader, the Mayor still short.
- **Sets.**
  - Set dressing (`DECOR`) for 11 places:
    - living room: rug, bookshelf, light switch
    - Gas-N-Go: roller dogs poster, cooler
    - diner: "TODAY'S SOUP: a man", hanging lamps
    - Gutter: trivia night board, coasters
    - City Hall: "VOTE GLENN (AGAIN)"
    - kitchen: fridge list and magnets
    - laundromat: lost sock board
    - basement: sticky notes
    - farm stand: tomato prices
    - pond: "NO FISHING (no fish)"
    - pier: buoys
  - A colour grade per place (`GRADE`, soft-light), warm lamp glows (`LAMPS`, stronger at night) and a soft vignette (`gradeDraw`).
  - Depth: a light haze over the set before the people (`depthHaze`), and soft-focus foreground objects in front of them (`FG`): counter edges with mugs, fruit, bottles, chips; bar stools; rope posts; leaves.
- **On-screen graphics.**
  - Title, act and "previously" cards share a TV-network look: a spotlit striped background, the MISTAKE BAY mark in the corner, a gold rule under the title, and a colour strip along the bottom.
  - The channel bug: "MB · LIVE" with a blinking dot in the corner; hidden during the opening titles and in clean view.
  - Lower thirds: the first line each character says in an episode carries their tagline in the caption.
  - Credits: a scrolling end-credits roll (starring, with, special guest star, written by, in the booth, theme song, filmed under the Dome, a North Coast Studios production) and the ratings share as a tilted stamp.
- Re-verified: the test suites pass, and the full UI walkthrough shows 0 errors and 0 issues on desktop and phone.

## Pass 64 - more graphics (looks only)

- **Clothing detail.** Every shirt gets dashed side seams. Those without overalls, ties or a baby get three buttons and a chest pocket on the facing side. Trousers get cuffs. Overalls (June, Vern) get stitched bibs, straps with gold buckles and a front pocket. Brick's patch is now a Drain Daddies badge (a water drop and "DD").
- **Hair 2.0.**
  - curly: a second row of curls with highlights
  - bob and long: strands
  - ponytail: strands and a pink band
  - buzz: stubble
  - comb: comb lines
  - spikes: lit edges
- **Mouths.**
  - Wide-open mouths show top teeth, and yelling shows bottom teeth too.
  - Anyone singing into a mic makes a round "O".
  - Deadpan and side-eye get a smirk.
- **Secondary sets redrawn with dressing** (`DECOR`):
  - cemetery: a mausoleum, crosses, flowers at the graves, drifting ground mist, crows on the fence
  - creek: water glints, lily pads, reeds, a fishing rod, a footbridge
  - dog park: a hydrant, a "BAGS (none)" station, a ball, dog silhouettes trotting past
  - Mayor's office: a desk with papers and a pen, a bookshelf of binders, a rug, window blinds, an "ALSO GLENN" portrait
  - roof: an MB water tower, air-con units, an antenna, string lights
  - Brick's yard: lawn flamingos, a kiddie pool, a smoking grill, a washing line
  - church: organ pipes either side of the window, a hymn board (4 8 15 16 23), flickering candles
  - lot: parking lines, neon puddles, shopping carts, a traffic cone
- **Particles 2.0.** Growing puffs (dab smoke, exit clouds) draw as soft gradient smoke. Landing from a jump kicks up dust. Glitches throw sparks (streaks along their motion).
- **Picture finish** (`finishDraw`, off with reduced motion):
  - a small blurred copy screened over the picture (bloom)
  - a soft-light self-overlay (colour pop)
  - a faint printed-dot texture
- **Channel Six news** is now a broadcast:
  - a red "CHANNEL SIX · MISTAKE BAY NEWS" banner
  - a big headline with the other stories under it
  - a yellow ticker crawling the stories along the bottom (static with reduced motion)
  - Cards now stack above the channel bug.
- Re-verified: the test suites pass, and the full UI walkthrough shows 0 errors and 0 issues on desktop and phone.

## Interface

**Pass 50, chosen on decision cards: smarter buttons, refinement, more Brick and Zeke.**

- *Moves for this scene* (`src/moves.js`). A row of three gold buttons above the usual couch moves, rebuilt whenever the cast on stage changes: Let Beef in, Brick's wife calls, Brick texts Zeke "it's time", June writes somebody up, the Yukon pulls up, Mort offers a contract, cut to Diane, Cache spawns a copy, make Gary talk, the Mayor arrives with a podium, Vern checks on Kevin, Brick says "bro" one more time, Zeke defends the Mayor, Kael narrates. Each only appears when it makes sense (Brick's wife only if Brick is there, the Yukon only if Trish isn't). They run as couch interruptions (`E.act('ctx:<move>')`) and void the same scene markets other couch moves do. Exercised in the long-run test.
- *Five more Brick and Zeke events* (`src/bz2.js`): **Bro and J** (their podcast; three listeners, one is his mom), **The Heist** (2 a.m., the Mayor's tall podium, which has a mini-fridge in it), **Bro Bootcamp** (6 a.m., one whistle, zero shirts), **Babysitting** (Saphhy, two hours, Brick's visor, Brick doesn't move for two hours), **Ride-Along** (Zeke fixes a pipe first try; Gary says "huh"). They join the season plan's Brick and Zeke nights.
- *Refinement.* The menu's settings are regrouped into THE SHOW (rating, length, couch choices, names when choices are on) and SOUND (voices, audience, music, narrator). The Network tab keeps the summary, ratings war, offers and notes up top and folds Orders, Who is watching, Most popular, Past notes and Milestones into sections you can open. With couch choices off the credits say WRITTEN BY the algorithm and WHAT THE ALGORITHM WROTE, without a tag on every line. On a phone the couch buttons are smaller so more of the stage stays in view.


**Pass 49, chosen on decision cards: no forced couch choices, the whole town together, refine systems and interface.**

- *Couch choices* is a new menu setting, **off by default**. Off, the show never stops to ask: the algorithm makes the plot calls, the cut-to and the second turn, and the script pane notes what it picked. The couch buttons still work any time. On brings back the prompts (and the "Who's on the couch?" names field, which is hidden while choices are off). The runtime estimate knows the difference, so episode length stays the same either way.
- *The whole town together* (`src/town2.js`), ensemble events with four to six regulars: **Lockdown** (the Dome locks everyone in the Gutter overnight), **The Fair** (everybody has a booth; Gary wins Best Booth without one), **The Town Photo** (nine takes; they use the one where everybody is yelling), **The Flood** (the lake that isn't there comes back; Gary turns it off), **Mistake Bay: Unscripted** (Channel 9 makes a reality show about the town, and it's more popular than the town).
- *Remote.* Tabs sit in one scrolling row with a close ✕, instead of wrapping onto two rows. Open predictions are listed shortest first: right now, Brick's book, this scene, tonight, combos, this season, long shots. Season-arc questions quote the arc's name.


**Pass 48, chosen on decision cards: event scheduling, Mort and the Mayor, Trish and Saphhy.**

- *The season plan.* With about 70 kinds of event and one or two per nine-minute episode, favourites were vanishing for 30 to 40 episodes. Now each season starts with a shuffled queue (`S.plan`): one event belonging to every regular (`LE.SEGOWN` says whose each event is), plus two extra Brick and Zeke nights and one extra household night. Each episode's first side segment comes from the queue, and the cold open often does too. Random selection fills the rest, through one shared weighting rule (`LE.segWeight`: base weight, network tone, repeats, a boost for events that have been away a long time, and a bigger one if a regular has had none of their own yet this season). The prediction simulator uses the same rule and knows about planned segments, so the "will X happen tonight" odds stay calibrated. Measured over 288 episodes: about 10 of 12 regulars get their own event each season (was about 6), Brick and Zeke turn up every 5 episodes on average (was 10), the household every 7 (was 16).
- *Mort and the Mayor* (`src/mm.js`): **The Debate** (June moderates with a bell; Mort produces the contract with "TERM: TEMPORARILY"), **Mort for Mayor** (one week; Zeke casts the deciding vote for Beef, who is Mayor for eleven minutes), **The Soul Audit** (the Mayor's soul is laminated, mostly sash, and lighter than a feather).
- *Trish and Saphhy*: **A Day with Saphhy** (the bank, the Gas-N-Go, the stand, the dog park; she wins every stop), **First Words** (in church, at a town meeting or at brunch, she repeats what she learned in the Yukon; Mort claps), **The Playdate** (a different Brayden takes her shovel; she gets it back herself).
- Standard episodes: median 9.8 minutes, 90th percentile 10.6.


**Pass 47, chosen on decision cards: more arcs, Sav's tape, a crossover finale, mixed edge.**

- *Eighteen arcs.* Ten more in `src/arcs.js`: Volt hits ten thousand, Kael becomes one person, Gary's secret (a cooking class with nine old ladies), Beef and the foster, plus a second arc for the main characters: the Mayor learns Zeke's name, a business of Brick's that lasts, Saphhy's parents come home, Mort goes home (timeline 206, where he was a dentist), Spawn 212 returns, Kevin versus the new hot dog (Brayden). Arcs now have a `who`, and a season never gives one character two arcs. Every arc came up in a 288-episode run.
- *Sav's tape* (`savtape`). Tracks drop to the town one at a time, by text, and get played out loud in public; when all seven are out, the Gutter throws a listening party and Sav comes down in the light for it. Afterwards the tape is on repeat in every car. The listening party is a canon memory. Sav's own visits now fit into more of the shorter episodes.
- *The crossover war.* At a season finale with the network on, Channel 9 can turn the episode into a war (likelier when you're two or more weeks down in the ratings war; 4 of 24 finales in a test run): its own card and booth open, Channel 9 comes to town as the episode's segment, and before the arcs pay off there is a showdown at the edge of the Dome (the Mayor declares war, Brick's plunger, June serves papers, the Yukon, Mort collects a kidney, Cache hijacks the broadcast) that Gary ends with two words. The ratings result counts double: win and their show is cancelled and $80 comes in; lose and approval drops by 8.
- Standard episodes: median 9.8 minutes, 90th percentile 10.9. Finales run longer (about 11 to 14) because they carry the arc payoffs.


**Pass 46, chosen on decision cards: character arcs, Channel 9 in the show, Diane, Brick's wife, Saphhy's parents.**

- *Character arcs* (`src/arcs.js`). Each season three regulars get a personal storyline (`S.arcs`): Zeke ships a demo, June sets a date, Brick's wife, Diane (Trish), the Dome switch (the Mayor), Mort's drawer of souls, Cache's album, Vern's five stars. In most episodes one arc plays a beat (part 1, 2 or 3 of 3) right after the cut-to scene, picking whichever arc is furthest behind. In the season finale every arc that has started pays off, either way (the more beats aired, the likelier it lands). Payoffs are canon memories and fan posts; the town page shows each arc's progress. With predictions on, a season-long market can ask whether an arc pays off by the finale. Measured over ten seasons, most arcs reach part 2 or 3 before the finale. Standard episodes still run a median 9.1 minutes.
- *Off-screen lore* (`src/lore.js`), never seen, only glimpsed: **Diane** (the towels, a hand, a lullaby, the cleaned Yukon), **Brick's wife** (her voice on speaker, a note on the steering wheel, one word from her and he folds; Mort knows her by name), **Saphhy's parents** (a call that only shows the ceiling, two empty chairs at a birthday, a car that pulls away, Saphhy's first sentence: "Gramma. Yukon. GO.").
- *Channel 9 in the show.* The rival network comes to town (named from whatever is running against the show in the ratings war): their film crew and their lead Chad Lakeview, poaching Volt, decaf sabotage at the diner, a brawl in the Gas-N-Go lot, an accidental crossover at the Gutter.


**Pass 45, chosen on decision cards: visual polish, Zeke/June/Beef, deeper systems, mixed edge.**

- *Zeke, June and Beef* (`src/zjb.js`, warm with bite): **Beef Goes to the Vet** (he ate a sock, the only copy of the game, a laminated business plan, a soul contract, Diane's earring or the Mayor's TEMPORARY button), **The Walk** (Beef picks the route; two regulars ambush them on the way), **Beef's Birthday** (gifts from the town; he eats the cake during the photo), **The Other Dog** (a foster as "DLC"; Beef faces the wall, then shares his bed; June wants a wedding date), **3 A.M.** (in bed, the dog in the middle, the honest talk). More household lines and exchanges.
- *The ratings war.* A rival network airs against the show every week (Channel 9: Lake Bay Heights, then Dome Sweet Dome, COPS: Mistake Bay, The Real Housewives of Row K). Your rating against theirs each episode: a win adds $15, three losses running cost approval and Channel 9 gloats, four wins running and they cancel their show and launch the next. Record, last week and streak are on the Network tab. With predictions on, a new market each night: *will Mistake Bay beat them tonight?*, priced from your recent ratings (in a 600-episode check the two networks came out 298 to 302).
- *Sponsors.* Offers arrive now and then (Kevin's Hot Dogs, Dome Air, Brick's Van Rentals, Diane's Essential Oils, Golden Garden Fertilizer, Bark Box But Worse, Clipboard Monthly, Spawn Energy, Ring Light Depot, Laptop Insurance Plus). Sign one and for four episodes Hal and Nigel read the ad at the top of the show, the sponsor's regular gets pushed on screen, and each week they pay if that regular gets at least 8% of the lines, or take half back if not.
- *Stage.* Gestures that match the words: a shrug on a question, a point on "you", a fist on a shout, arms wide on a loud "bro", open palms otherwise. Props turn up when they are mentioned (phone, cup, beer, plunger, wrench, clipboard, cash, food, the rig) and go away after a few seconds. Background extras in public places (the diner, the Gutter, City Hall, the mall, the casino, the lanes, the church, the laundromat, the Gas-N-Go, the stand) that bob and sometimes turn round. Title cards bounce in; the show's logo drops in and wobbles.


**Pass 44, chosen on decision cards: visual upgrade, Brick and Zeke, harder edge, fewer choices.**

- *Stage.* Cartoon transitions into every new scene (an iris, a diagonal wipe with a gold edge, or a spinning star wipe) instead of a plain fade. Mouth shapes follow the actual words of the line: each syllable opens the mouth by its vowel, "o" and "u" make a rounded mouth, punctuation closes it, timed to the line's length. Listeners nod now and then while somebody talks; everybody breathes when standing still. New ambience: dust in the light indoors, falling leaves and the occasional (impossible) rain outdoors, sparkles in the garden, the casino, the wheel, the mall and the cellar.
- *Fewer choices.* The couch decides three things an episode (the first plot turn, the cut-to, the second plot turn). The network's note now picks itself and appears as a card.
- *Brick and Zeke* (`src/bz.js`), pushed harder than the rest of the show: harsher lines at each other, longer back-and-forth exchanges, and five events: **Bro Trip** (Gary drives, they ruin it), **The Bet** (24 hours without the Mayor or "bro"; both lose within the hour and pay a humiliating forfeit), **Bro Alpha Test** (Brick playtests the game; "a hate crime against fun"; then the hug), **Brick's Funeral** (he fakes his death to see who comes; Zeke's eulogy; he sits up mid-sentence), **Bro Talk** (on the roof, high, nine seconds of honesty). Each has card music, fan posts, a memory kind and a prediction question.


**Pass 43: the main cast, front and centre** (`src/cast2.js`).

- *MEANWHILE, WITH a regular.* Every regular has two solo bits of their own (Zeke stress-testing the game, June doing H.R. for a town with no H.R., Brick's board meeting with himself, Gary's lunch, Beef running the dog park, Cache's hype-man spawns, the Mayor's empty-room speech, Trish in the pickup line, Vern and Kevin the hot dog, Volt's car home tour, Mort counting the gold, Kael as Edric at the clerk's window, and more) and a line for crashing act three. In most episodes one or two of the three "Cut to:" options is a regular instead of a guest. A regular picked there gets a MEANWHILE, WITH card and takes the guest's place for the rest of the episode.
- *Five events built around the regulars:* **The Roast** (one regular is roasted by three others with lines written for each target, then hits back), **The Group Chat** (on-screen messages from each regular's chat persona, then somebody sends the wrong thing), **The Swap** (two regulars trade lives for a day: June and Vern, Brick and the Mayor, Zeke and Mort, Trish and Gary, Cache and Volt), **The Potluck** (everybody's dish, and Gary's always wins), **The Blackout** (the Dome loses power and people say true things in the dark). Each has its own card music, a memory kind (roast and group chat are embarrassing, the blackout is a secret), fan posts, and a prediction question.


**Pass 42, from the brief.**

- *Multi-prediction combinations* (section 5). **Parlays**: on the Predictions tab, "Build a parlay" turns the market buttons into picks; choose 2 to 4 outcomes from different open markets (any duration, including season-long ones) and place them as one bet. Odds are the legs multiplied together, times 0.9. Every leg has to land; a leg the couch voids, or that ends without a result, simply drops out and the payout is recalculated from the rest (all legs void returns the stake). Open parlays show each leg as pending, won, lost or void. Parlays count in Your record and the history. `M.parlay`, `M.parlayOdds`; legs settle through the same `settle` path as single bets, so nothing is checked against dialogue.
- *Extended viewing* (phase four). `node test/long.mjs 150` runs three universes (passive, interactive, wild couch) for 150 episodes each with every system on, random orders, single bets and parlays, and checks that every market and parlay settles, coins stay whole, memory, archive, seasons, notes, parlays and chat stay bounded, and the save has no NaN. Run to 300 episodes the save levels off at about 105 to 115 KB. To get there the per-pool used-line lists now hold the last 48, the season records keep 12, milestones keep 40, and fired trigger keys keep 80.


**Pass 41, from the brief.**

- *New locations as a production reward* (section 6: "new locations and sets", "introducing a new recurring location"). A new network order, **Build a new location** ($120, unlocks on Basic cable after midnight), offers three places that do not exist until you build them: THE MISTAKE BAY MALL (HALF OPEN), THE LUCKY DOME CASINO and GUTTER LANES. Each has its own drawn set and bumper music. The next episode opens with a NOW OPEN card and a ribbon-cutting cold open (the Mayor takes credit, Brick claims the idea, Vern rates it, and something goes wrong). After that the place is part of the town for good: act-two bridges and improvised scenes use it, and scenes set there often open with a line about the place (`LE.PLACES[k].beat`). Its opening is a canon memory and a milestone. Nothing that existed before is locked.
- *Walk-outs* (section 5: "Will someone leave the room?"). The engine now emits an `exit` event when somebody leaves a scene. New scene market: *Will anybody walk out before this scene ends?*, priced from how often scenes have had an exit; the couch's Throw Somebody Out button voids it.
- *Secrets as a manipulation challenge* (section 5: "Will someone reveal a secret?"). Confessions only happen when the couch presses the button, so this is a challenge rather than a prediction: *Get X to confess something* (press Somebody Confesses right after X speaks).
- *Remote shortcuts* (section 8, the remote control). R opens and closes the remote from the show or the menu; Alt+1 to Alt+7 switch its tabs.


**Pass 40, from the brief.**

- *Memory knows what kind of thing it is* (section 4: embarrassing moments, rivalries, promises, secrets). Memories carry a `kind`. Secrets come from the couch's Somebody Confesses button (the engine now emits a `confess` event) and from souls sold to Mort. Promises come from goals that failed ("Zeke swearing they would ship the game with no bugs in it"). Rivalries form when two regulars' relationship drops to -3 or below (canon at -5), and from couch fights. Embarrassing moments come from the pill, podcast appearances, bathrooms on house calls and patches. Each kind has its own callback exchanges (`LE.RECALL`), so a secret gets threatened with exposure, a promise gets checked on, a rivalry gets reopened. In a 180-episode sample about 40% of callbacks used a kind.
- *Reception* (section 6: comedic reception, storyline reception, returning viewers). Comedy reception scores big laughs per line plus the couch's laughs and boos; story reception scores arc progress (ideas, patches, the business, goals, ice cream missions, the pill, the light, Mort's stories, the wedding, date night), callbacks and a goal achieved, minus fatigue. Returning viewers is viewers times retention. All three are on the Network tab.
- *Production crises* (section 6: network complaints, budget pressure). When the rating, approval, fatigue or controversy is bad (and sometimes regardless) the network sends a note for the next episode: more screen time for the least popular regular, stop repeating yourselves, keep the swear jar under five, six big laughs, make us feel something, or a sponsor's segment (only once segments can be commissioned). Meeting it adds $45 and 7 approval; ignoring it costs 6 approval and an exec posts about it. Notes are optional and shown on the Network tab with past notes and results.
- *Accuracy statistics* (section 5). Settled bets are recorded by market type; the Predictions tab has a "Your record" breakdown (with the type you are best at), the current streak and the best streak.


**Pass 39.** *Live chat* is a new toggle under Ways to play. The ten recurring fans type along while the episode airs, about a dozen posts an episode, each one a reaction to a structured event (a big laugh quotes the line, a segment starting, a couch fight, a walk-in, a falling-out, the goal result, the light, a patch, a callback, the title and the end). Two posts at a time show in a strip under the stage and fade; the Fans tab keeps tonight's chat above the post-episode reviews. `@cancel_this_show` mostly complains. Off, nothing is generated. A new *Cast* tab in the remote (always available) shows every regular's all-time lines and big laughs, popularity when the network is on, lines tonight, who they get on with and who they are at odds with (from the relationship scores), and the memory about them the town still brings up.


**Pass 38.** An episode clock under the stage (season, episode, which act, roughly how many minutes are left at the current speed). Seven couch moves up front with a "More moves" switch for the other ten (remembered). With the remote open on a wide screen the script column folds away so the stage stays big. On a phone the controls come before the script, which is collapsed to its last few lines with a Script toggle. Segment markets are now priced from how many crew segments actually fit in recent episodes (`S.stat.crewN`).


- **Remote** button under the stage opens a drawer beside the show (a bottom sheet on a phone). It never pauses anything. Tabs appear only for systems that are on.
- **Alerts:** one small tag on the screen for a new market or a settled bet. Can be switched off.
- **Clean view:** just the screen.
- **Keep playing:** starts the next episode by itself after the credits.
- Toggles are on the menu and in the drawer, and can be flipped mid-season.

## Tests

    node test/soak.mjs 1600     # the show itself, plus 12,000 cues of the endless channel
    node test/meta.mjs 40 30    # 4,800 episodes with the systems on, off and mixed
