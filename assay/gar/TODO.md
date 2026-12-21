# To do later

A list for any session working on the game to pick up from. Newest at the top.

## Sound
- **Audio mix pass.** The voices come from ElevenLabs and the music and effects are made by code, so they can sit at
  different loudness and tone. Match every character's voice level to Kael's, check the music steps back enough
  under speech (`voice.js` ducks it to 0.38), and listen on a phone speaker, where it sounds thinnest.
- **The rest of the cast's voices.** Recorded: Kael (spoken and inner), Dorian, the Sisters Vey, Petra, Oswin, Corin, Thorne,
  the Violet cadets. Still to come: the other 23 in `voice/cast-voices.md`. Cut each into `voice/cast/<who>/NN.mp3` as numbered in its paste
  file, check it by transcription, regenerate `src/game/voice.js`.
- **Sound effects.** `sound/sfx-wanted.md` lists what to record. When files arrive, play the recording where there
  is one and keep the synth sound where there is not.
- **Not yet voiced:** the memories' second-person narration (67 lines) and the two Spire lines that change with
  what you did.

## Things to think about
- **How the voice clips are bundled.** A published page may hold at most 512 files, and the loose clips would have
  passed it, so they travel in packs (`voice/packs/`): one for Kael's spoken lines, one per part of his thoughts, one
  per character. The page holds 22 files now; each new character adds one pack, so the whole cast fits with room to
  spare. A phone downloads a pack the first time a line from it plays (Kael's thought packs are about 1.7 MB each) and
  keeps the last three. Worth watching: how long the first line of each scene takes on a slow phone connection, and
  whether the packs should be smaller (split by scene) or loaded a scene ahead. The loose clips stay in the repo as
  the sources; `vo/gen_voice.py` rebuilds the packs and `voice.js` together.
- **ElevenLabs from the session.** The key is saved as a network secret for api.elevenlabs.io, but it has no
  permissions yet. It needs Text to Speech, Voices (read and write) and Models (read) before a session can make the
  remaining voices itself. That costs ElevenLabs characters and Claude usage, so it waits for the owner's go-ahead.

## Open questions for the owner
- The canon text for the arrival and the sorting.
- The Pairing lamp brackets.
- More detail on the phone crash, if it happens again.
- The chopping block and slate props.

## Not about the game
- Why voice mode can send work in this cloud session but not in others: look it up later, when usage allows.
