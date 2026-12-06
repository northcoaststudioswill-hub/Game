The soundtrack, by **Saltwire**. MP3 files, each one loops and crossfades.

Inside Halcyon only instrumentals play. The songs with words are for outside: the camp, the radio and the way out.

- `salt-reach.mp3`: **Salt Reach**, on the title screen and at the Static's fire on the Saltreach
- `stalking-silence.mp3`: **Stalking Silence** (instrumental), through every district. At Orsolo's gate it starts from its second half (57.75 s).
- `porcelain.mp3`: **Porcelain**, when the gate breaks, and on the camp radio
- `everybody-hums.mp3`: **Everybody Hums**, on the camp radio once Saltwire's stage is built

The names and files are listed in `SONGS` in `game.js`. A song with `radio: false` is left off the radio menu. Missing files fall back to the built-in synth. To give the gate its own instrumental, point `SONGS.boss.file` at it (see the "Cantor" prompt in `MUSIC-PROMPTS.md`).
