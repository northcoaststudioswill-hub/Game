The soundtrack. MP3 files; each one loops and crossfades into the next.

Each district and each big fight has its own instrumental. The two lamp songs roam: any stay at camp, and any district, has a chance of one of them in place of the usual track. Every track is also on the camp radio.

**Songs (outside Halcyon)**
- `salt-reach.mp3`: **Salt Reach**. The title screen, and the Static's fire on the Saltreach.
- `porcelain.mp3`: **Porcelain**. When the gate breaks, and on the camp radio.
- `everybody-hums.mp3`: **Everybody Hums**. On the camp radio once the lamp platform is built.

**The lamp songs (anywhere)**
- `lamplight-carry-me.mp3`: **Lamplight Carry Me**.
- `keep-my-lamp-lit.mp3`: **Keep My Lamp Lit**.

Each time you come back to camp, and each time you reach a new district, there is a 45% chance one of these plays instead (one song per district, so it does not change room to room). Boss, Cantor and Warden fights always keep their own tracks.

**Instrumentals (inside Halcyon)**
- `stalking-silence.mp3`: **Stalking Silence**. The Quiet Market and the Bellyard (districts 1 and 3).
- `submerged-minor-key.mp3`: **Submerged Minor Key**. The Hushed Stair and the Listening Halls (districts 2 and 4).
- `concrete-labyrinth.mp3`: **Concrete Labyrinth**. The inner city: the Glazeworks, the Honoured Garden, the Seven Seats (districts 6 to 8).
- `danger-just-outside.mp3`: **Danger Just Outside**. Warden fights behind the skull doors.
- `machine-combat.mp3`: **Machine Combat**. The district Cantors, Vell and Mereth.
- `fragments-of-a-broken-loop.mp3`: **Fragments of a Broken Loop**. Orsolo's gate.
- `final-dungeon-loop.mp3`: **Final Dungeon Loop**. The Spire, Hollis.

Loop points, and the `peak` each fight jumps to at half health (under a filter sweep), are in `SONGS` in `game.js`. Which song plays where is decided in `musicKey()`. The old organ drone at Orsolo's gate now only plays if his track fails to load.

The words of the five songs are in the music bible, `unquiet/LYRICS.md`.

## In the claude.ai copy of the game

The published game can't load `music/*.mp3` from beside the page, so each song is uploaded to it as an
AAC `.mp4` with the tags and cover art stripped. `artifact-assets.json` maps each song to its upload;
when publishing, `game.js` and `stage.js` point `music/<song>.mp3` at `/_blob/<id>` from that list.
