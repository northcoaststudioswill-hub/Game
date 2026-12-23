# Handoff: Tender's voice and recorded sound, boot to the end of the first mission

**For:** an agent that can reach the owner's ElevenLabs account. **Branch:** `claude/bold-shannon-wjw7h3` of `northcoaststudioswill-hub/Game`, folder `quiet-between/`.

**What the owner asked for:** "just from the beginning through this first mission, use my 11 Labs API, and add some sound effects and Tender's voice. I have her voice in my 11 Labs."

**Where it stands:** generated, built, checked and **published** (22 Dec, Version 17). All 87 lines, 10 grunts and 32 sounds (64 takes) are in `prototype/assets/audio/`, 161 files. Tender is the account voice named **"Ittt"** (`tdrg1lt33518PcJmUFXG`), chosen by the owner, who heard the three flight lines and approved her. The rest was checked by measurement and speech recognition (every line says its words, no direction tag is read out), but **nobody has listened to it yet**. Left: the owner listens, redo what they don't like, publish on "push". The steps below are how it was made.

**Since then: Chapter One too** (22 Dec, same voice): 56 more lines and 15 sounds (27 takes), 244 files in all, about 9 MB. Same state: checked by speech recognition, not yet listened to, not published. Its sounds are wired up in `src/levels/06d-the-ox-sound.js`.

**And Chapter Two** (22 Dec, same voice): 27 more lines (groups `roll`, `hall`) and 11 sounds (`bh-`), 291 files in all, about 11 MB. Checked by speech recognition, not yet listened to, not published. Wired up in `sound()` in `game/levels/berth.js`.

**And Harbor Day Sixty-Three** (22 Dec, same voice): 11 lines (groups `f63`, `harbor`) and 7 sounds (`hb-`), 314 files in all, 12.4 MB. Checked by speech recognition, not yet listened to, not published. Wired up in `22d-harbor-sound.js`.

**And Medals** (22 Dec, same voice): 31 lines (group `medals`) and 10 sounds (`fl-`), 359 files in all, 14.7 MB. Not yet listened to, not published. Wired up in `51b-the-floor-sound.js`.

**And Midwatch and Lowmarket** (22 Dec, same voice): 67 lines (groups `midwatch`, `lowmarket`) and 14 sounds (`mw-`), 442 files in all, 18.3 MB. Not yet listened to, not published. Worth an ear: the single names, above all "Piet." and "Joss.", which are one word long. Wired up in `43c-lowmarket-sound.js`.

**And Struck** (22 Dec, same voice): 17 lines (group `struck`) and 9 sounds (`st-`), 473 files in all, 20.0 MB. Not yet listened to, not published. Worth an ear: "That night she comes to my cell." (a transcriber hears "myself" in both takes), and "Lindqvist".

**And the Coast Lander** (22 Dec, same voice): 16 lines (group `coast`) and 3 sounds. Worth an ear: "I'm not Cordon any more", and "Karaca".

**And Terraforming Station Six** (22 Dec, same voice): 17 lines (group `terra`) and 4 sounds (`hb-hall`, `hb-fans`, `hb-power`, `hb-bigdoor`). Not yet listened to, not published.

**And Survey Station Fourteen** (22 Dec, same voice): 23 lines (group `outpost`) and 3 sounds. Worth an ear: "I'll wish I had" (it may come out as "I wish I had").

**And the Landing** (22 Dec, same voice): 25 lines (group `landing`) and 4 sounds. Worth an ear: "Like I did.", "Miriam Achterberg, seventy-four", and "Spelled like that." (a transcriber hears "spilled").

**And Reported Killed** (22 Dec, same voice): 11 lines (group `escape`) and 3 sounds. In all: 388 lines, 115 sounds, 584 files, 27.7 MB.

**And the tug** (22 Dec, same voice): 72 lines (group `tug`) and 7 sounds (`tg-`). In all: 460 lines, 122 sounds, 665 files, 33.6 MB.

**And Meridian between missions, the Spine, orbit, and everything she stops to look at** (22 Dec, same voice): 105 lines (groups `city`, `spine`, `orbit`, `looks`). The Record's pages stay text to read, by design. And 7 sounds for the Spine (`sp-`), 5 for the port gallery (`hg-`), 5 for Structure and the Vaults (`va-`), 8 for orbit (`or-`), 6 for the League depot (`dp-`), 11 for contract sites (`ct-`). Then 54 lines an earlier search had missed (group `drops`): the depot's opening, the contracts, the tug's window, and going down. In all: 619 lines, 153 sounds, 886 files, 47.7 MB.

**And the inquiry, the tideline and the climb, four minutes of air, and the mast** (23 Dec, same voice): in groups `struck`, `escape`, `terra`, `outpost` and `mess2`, with sounds `iq-`, `es-`, `tf-` and `op-`. In all: 1,038 lines, 218 sounds, 1,400 files, 68.2 MB. Not listened to yet. Worth an ear: "I always wait to find out.", "It's just air.", "That's what they were making, Miriam." The two hums at Station Six are made in code, not recorded, because they have to change as you steer.

**And the chamber on her line, the last flight of Lander Nine, and the lamps at the Landing** (23 Dec, same voice): in groups `f63`, `harbor` and `landing`, with sounds `ff-`, `hl-` and `ld-`. Eleven older lines were recorded again after a check against the lore bible. In all: 1,083 lines, 233 sounds, 1,466 files, 71 MB. Not listened to yet. Worth an ear: "Good morning. Mind your head. You were no trouble.", "They got out and walked.", "Now it's two."

**And the last letter on the Roll, seven cups at Lowmarket, and the first light on Midwatch** (23 Dec, same voice): in groups `cut`, `cups` and `flame`, with five sounds (`bh-graver`, `lm-hauler`, `lm-cup`, `lm-rattle`, `mw-puff`). In all: 1,147 lines, 238 sounds, 1,542 files, 74 MB. Not listened to yet. Worth an ear: "She laughs, and then it stops being laughing.", "It's only smoke.", "I do."

## Do this
1. `node tools/audio/make.cjs voices Tender` to find her voice. If nothing obvious comes back, run it with no search and **ask the owner which one**. Don't guess, and don't use another voice in her place.
   - The key goes in as a network secret for `api.elevenlabs.io`, header `xi-api-key`, no prefix (or `ELEVENLABS_API_KEY` in the environment). Never paste it in chat or commit it.
   - No shell access to the API, only a connector? Make the files with the connector, using the names below, put them in `prototype/assets/audio/`, and run step 5.
2. **A small test first:** `node tools/audio/make.cjs voice <id> flight` (3 lines). Let the owner hear them before spending on the rest.
3. `node tools/audio/make.cjs voice <id>` for everything else: 87 lines and 10 grunts, about 5,900 characters.
4. `node tools/audio/make.cjs sfx`: 32 sounds, 64 takes, about 145 seconds. Pricing pages disagreed when this was written; check the account's credits first.
5. `node tools/audio/make.cjs index` (steps 2 to 4 also do this). Then `cd prototype && node build.js && cd ../web && npm run build`.
6. Check it (below), listen to it, commit, push to the branch. **Publish only when the owner says "push".**

Sound takes are brought to one loudness, so the levels in `sounds.cjs` can be trusted; a take that comes back nearly silent is asked for again; loops are faded into themselves (one second shorter than asked).

Files that exist are kept, so to redo one, delete it from `prototype/assets/audio/` **and** its raw take in `$RAW` (default `/tmp/qb-audio-raw`), then run again.

## The pieces
| File | What it is |
|---|---|
| `tools/audio/lines.cjs` | Every Tender line reachable from boot to the end of the mission, each with an acting direction (an `eleven_v3` audio tag). Groups: flight, open, hand, look, fight, after, ox, quill, engine, oxquiet, bark. Then the grunts |
| `tools/audio/sounds.cjs` | Every sound: prompt, seconds, takes, level, loop |
| `tools/audio/make.cjs` | Calls the API, trims silence, evens loudness, writes mp3s and `index.json` |
| `prototype/assets/audio/` | Where it all lands. The web build copies it to `dist/audio/` |
| `prototype/src/engine/04b-recorded-audio.js` | The player (`REC`) |
| `tests/audio-check.cjs` | The rehearsal |

**File names:** lines are `v-<hash>.mp3`, where the hash is of the exact caption text (`key()` in `make.cjs`, the same as `REC.key` in the game). Grunts are `e-<kind>-<n>.mp3`, sounds `s-<name>-<n>.mp3`.

**If a line is rewritten in the game, change it in `lines.cjs` too, letter for letter,** or it goes silent (caption only).

## How it behaves
- A caption that's Tender's (her thoughts, or TENDER speaking) finds its recording by its text and stays up exactly as long as she talks. Thoughts play dry; spoken lines go through a helmet filter. Music dips under her.
- Only Tender is voiced. Noor, Fletcher and the crew stay as captions with radio sounds. The owner hasn't asked for them.
- Sounds replace the synthesized ones in the cold open and Chapter One only. Anything missing falls back to the old sound.
- Browsers allow no sound before a touch, so once the flight lines exist, a new player sees "Tap to begin", and the flight stretches to fit her reading.
- Settings has a new Voice slider.
- To voice another chapter later: add its lines to `lines.cjs` and generate. No game code changes.

## Listen for
- Direction tags read out loud, or grunts that come out as words: redo them, or change the tag.
- Acting that sounds heroic. She's dry, tired, fast, hardest on herself, and never sentimental. See Tender's voice in `LORE-BIBLE.md`.
- Consistency from line to line. If it wanders, raise `stability` in `make.cjs`, or try `VOICE_MODEL=eleven_multilingual_v2` (tags are then left out automatically).
- Balance on a phone speaker: per-sound levels are the fourth number in `sounds.cjs`; the voice bus is `1.15` in `REC.tick`.
- `storm-bed`, `gale` and `skiff` loop under the level: check for a click at the seam.
- Sound generation uses `eleven_text_to_sound_v2`, which ElevenLabs says it will remove on 1 March 2027 (`SFX_MODEL` overrides it).

**23 Dec: talk and the Spine.** 165 more Tender lines (groups `zero`, `zerofight`, `zerosaid`, `bark2`, `places`, `mess2`; 784 in all) and 13 more sounds (`sp-`; 177 in all). Everyone but Tender is still text. Checked by speech recognition and by length and loudness only: nobody has listened. Worth an ear: "I'd thought I was only doing that on the inside" and "...until they've finished" (each may lose a letter), and the `sp-breath`, `sp-yard` and `sp-ride` loops. Still using stand-ins: a jet loop that follows thrust, a brake hiss, boots on plating, a tether throw, a whine before a dive.

**23 Dec: things to do.** 121 more Tender lines (groups `ports`, `socks`, `records`, `chalk`, `race`; 905 in all) and 16 more sounds (`hg-`, `lm-`, `va-`, `dp-`, `or-`; 193 in all). `make.cjs index` now only times takes newer than the last index, so it finishes in a second.

## Check it
```
cd prototype && python3 -m http.server 8765 &      # and web/dist on 8766
node tests/audio-check.cjs 8766                    # boot: tap, narrated flight
SEED=2 node tests/audio-check.cjs 8765 run [ox]         # plays the mission, lists Tender lines with no recording: want m: []
node tests/chapter-finish.cjs 8765 coldopen ox     # still finishes
node tests/ui-suite.js                             # 130 checks, about 9 minutes
node tests/phone-suite.cjs 8766 coldopen           # 29 checks
```

## Publishing (only on "push")
The live game is https://claude.ai/artifact/MYVZcjgpepwGVpAFdTwQs5 (shared with anyone who has the link). Version 17 has all of this branch: the recorded audio, the new look, the crew, the skiff and the storm. 

**23 Dec: the whole game has a new page**, because the old one can't be opened from the account this work is done in: https://claude.ai/artifact/XDkRaMLBEHVhxC2qqLFiyk (private until the owner shares it). It holds everything on this branch. The old link above still has only the first-mission audio, and saves don't carry over between the two.

To update it, on the owner's word:

1. `cd quiet-between/web && npm install && npm run build`. The build lays the recordings end to end in packs, so `web/dist` is about 103 files and 49 MB: one call.
2. Copy `web/dist` into the session's working folder if the publisher refuses to read it where it is.
3. `list_files` on the page for the live version, then publish all of `dist` to it with mode `replace`, so old `assets/*` and packs go.

## House rules
- Follow `LORE-BIBLE.md`. Never invent Tender's first name. She has no counting habit: her motif is "hands, clip, breath".
- Dialogue is placeholder for the owner to rewrite. Don't rewrite it to suit a recording.
- Push only to the branch above. No pull requests unless asked. Keep the owner's personal details out of code, commits and outside requests.
- It has never been run on a real iPhone, and apart from the three flight lines nobody has listened to any of the sound, old or new, only measured it.
