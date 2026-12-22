# To do later

A list for any session working on the game to pick up from. Newest at the top.

## Sound
- **Audio mix pass: done by measurement** (README, "The mix"), not yet by ear. Still to do: listen on a phone speaker, where it
  sounds thinnest, and on headphones. The numbers to turn are at the top of `src/game/audio.js` (`LEVEL`, `UNDER`, `VOX`, `TRIM`).
- **Cast voices: all done.** Kael, Dorian, the Sisters Vey, Petra, Oswin, Corin, Thorne and the Violet cadets were recorded
  by the owner; the other 23 were made from ElevenLabs library voices (closest match to each description, eleven_v3, all
  lines checked by transcription). To redo one: replace `voice/cast/<who>/NN.mp3` and regenerate `src/game/voice.js`.
  Worth a listen: names (Kael, Sorrel, Brennick) and numbers (Mara's "three-oh-one") are where a library voice may slip.
- **Sound effects: made.** 40 recorded effects and 7 loops are in `sound/`, levelled by measurement against the synth sounds they replace. Nobody has judged them by ear yet: listen for any that sound wrong. To redo one, delete its file, edit its prompt in `sound/make_sfx.py` and run it. Still made in code on purpose: music, stings, menu sounds, the pipe's knocks, the heartbeat, the Spire's hum and the quiet room (too low for a phone speaker as recordings).
  is one and keep the synth sound where there is not.
- **Not yet voiced:** the memories' second-person narration (67 lines) and the two Spire lines that change with
  what you did.

## Making it follow (README)
- Done: time strip, stills, close sets, Corin's and Oswin's walks, the camp by day. Not yet looked at by anybody new to the story: that is the real test.
- Still only told, not shown: the island's crate and tents on night twenty-five, day three's campaign chest, the dais boots and cloak crate, him eating the bread.

## Characters, small faults left
- Tiny dark dots in pinned hair (Mara, Ilse, Petra, Thorne); a pale edge on the moustache (Orin, Brand); Kael's mouth is small when he screams.

## Things to think about
- **How the voice clips are bundled.** A published page may hold at most 512 files, and the loose clips would have
  passed it, so they travel in packs (`voice/packs/`): one for Kael's spoken lines, one per part of his thoughts, one
  per character. The page holds 22 files now; each new character adds one pack, so the whole cast fits with room to
  spare. A phone downloads a pack the first time a line from it plays (Kael's thought packs are about 1.7 MB each) and
  keeps the last three. Worth watching: how long the first line of each scene takes on a slow phone connection, and
  whether the packs should be smaller (split by scene) or loaded a scene ahead. The loose clips stay in the repo as
  the sources; `vo/gen_voice.py` rebuilds the packs and `voice.js` together.
- **ElevenLabs from the session.** The key is saved as a network secret for api.elevenlabs.io with Text to Speech and
  Voices. It works for speech and the voice library (no User or Models read). Using it costs ElevenLabs characters and
  Claude usage, so ask the owner first.

## Open questions for the owner
- The canon text for the arrival and the sorting.
- The Pairing lamp brackets.
- More detail on the phone crash, if it happens again.
- The chopping block and slate props.

## Not about the game
- Why voice mode can send work in this cloud session but not in others: look it up later, when usage allows.
