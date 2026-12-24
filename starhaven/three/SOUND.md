# Recorded sound

- What each effect and each piece of music is meant to be is in `tools/sound_make.py` (`FX`, `MUSIC`): one line each. How loud each effect sits beside a sword's blow: `VOL` in `tools/sound_pack.py`.
- `python3 tools/sound_make.py RAW_DIR fx` makes the effects (about 1,500 credits for them all), `... music` the music. Then `python3 tools/sound_pack.py RAW_DIR`, `python3 build.py`, and publish the `sound/` files beside `index.html`.
- `src/sound.js` plays them. Anything with no recording, or not arrived yet, is made in code (`src/audio.js`), as before.
- `A.surface` says what is under her feet: snow, stone, grass, sand, wood, glass.
- Test: `tests/sound.js`.
