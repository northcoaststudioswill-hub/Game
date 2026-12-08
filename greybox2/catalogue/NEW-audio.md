# Audio and music (list only, nothing imported)
Greybox 2 already has sound.js, music.js, weather.js; this is what could be added. Ranges approximate. All own work unless noted. Branch names are repo@branch.

1. iOS silent-switch fix (silent looping clip), per-character speechSynthesis voices, 4 buses (voice/music/fx/crowd) into limiter, music ducking under dialogue, synthesized crowd laugh, foley. Game@live-sitcom-game-a4qpkn sitcom/src/audio.js 28-64 (28.6k). Ready/adapt.
2. Mixer with room reverb send, rain/city hum, wind, wordless crowd, muffled music through a doorway, dialogue ducking. Game@beautiful-heisenberg-98swtn second-chance/src/audio.js 1-330 (49.8k). Adapt.
3. Adaptive punk score driven by intensity, distortion bus, wheel/grind loops, babble(seed,n,pitch) gibberish voices. Game@rebound-perf-debug-1xwr9v rebound/js/audio.js (17k). Adapt.
4. Formant vowel speak() gibberish with pitch contour, ambience beds with fades, seeded-motif music with modes and slow/reverse/fragment transforms, muffle and rate. Game@dreamstate-dream-simulator-8s09c4 games/dreamstate/src/04-audio.js (30k; duplicate in dreamloop). Adapt.
5. Generative music: 5 pieces, bpm/scale/chords/layers, bar-line crossfades. itsforfun@last-thread-repo-3j1gk4 web/lastwick/music.js (11k) + ambient.js (5.9k: wind, surf, birds, frogs, insects faded by position). Ready.
6. Text-notated theme composer (bpm, swing, chords, lead strings; arp/pad/drone/bell/reggae/march/stomp). north-coast-kit-@master-library kit/src/music.js (7.3k). Ready.
7. Place-based music, engine hum reacting to burn, wind gusts, radio-hiss bed, fight layers after 12 s and 30 s. Game@bold-shannon-wjw7h3 quiet-between engine/04-audio (17.8k). Adapt.
8. Mood music by time of day (town, wild, home, night, deep, danger), engineLevel(speed,gas) from detuned saws, sfx(name,pos). Game@wildborough-game-dev-8d6um0 src/audio/audio.js (13.6k). Adapt.
9. Resonant creature voice (breath through comb filter + 3 formants, vowel shifts, mood pitch/roughness), generative chord bed, footsteps by surface, wind, gesture unlock. Game@unwritten-genesis-build-n5566u voice.js 12.8k, score.js 8.9k, audio.js 20k. Adapt.
10. Alien soundscape: biome drone, drips, echo, clicks, chirps, excavation by material, proximity call, modal bells. Game@hollowkin-game-dev-1jxj7d audio.js 8.6k. Adapt.
11. Creature voices (purr, chirp, trill, growl, warning), no recordings. renderit@paperform-3d-prototype-mcjf95 src/audio/voice.js 16.9k. Adapt.
12. Age/mood generative score, per-era instruments, optional tracks.json to swap in own files. oz@stoic-keller-m667px src/ui/audio.js 15.5k. Adapt.
13. Play-by-play announcer lines via speech synthesis. itsforfun@amazing-johnson-y3y0qx web/voice.js 15.9k, sound.js 7.6k. Reference.
14. Others: heartbeat that slows with reserve + night wind (hundred-days audio.js 10k); step sequencer with plucked arp (syndicate sound.js 11k, music.js 4.8k); toy-box band (drawer music.js 7.4k); pentatonic harp + held note (starhaven three audio.js 15.6k); assay gar audio.js 18k. Adapt/reference.
15. Small SFX sets: hearthside sound2.js 8k, lanternbay fx.js 6.2k, godmode audio.js 5.8k, starhaven sfx.js 10.9k. Reference.
16. 35-second theme sequencer (808 kick, hat rolls, detuned saw pad). sitcom/src/theme.js 11.6k. Reference.

## Asset files (all mp3 music; no SFX or ambience loops)
17. Real-artist or unclear rights: REFERENCE ONLY (grok-fable-astra music, gotnext no-love.mp3 10 MB, sitcom theme.mp3, rebound scrap-city, itsforfun new-session-2knnjo music set). Treat whole set as real-band material.
18. Small cutscene stingers (120-265k) in sprouts-tv2 playtest/music and overdrive/music: probably synthesized by the composer in item 6, unverified. Check rights; reference only.
Not found: offline mix measurement code (only that second-chance's mixer can build on an offline context).
