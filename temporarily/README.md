# Temporarily

A Mistake Bay town-builder: build the town by day, and at night the cast hold off the Reedkin coming up the pipes.

`index.html` is the playable build (one file). It loads Three.js from a CDN.

## Layout

| Path | What it is |
| --- | --- |
| `src/game.html` | the whole game; `/*@DATA*/null` marks where the show's lines go |
| `ref/data.json` | the show's lines, extracted from the sitcom source |
| `ref/extract.js`, `ref/le.js`, `ref/src/` | the extractor and the sitcom source it reads |
| `build.py` | puts `ref/data.json` into `src/game.html` and writes `index.html` |
| `tests/` | Playwright checks, one per feature pass |
| `vendor/three.module.js` | Three.js r160, so the tests run offline |
| `PLAYTEST.md` | what's in the game and what to look for |

## Build

```
cd ref && node extract.js && cd ..   # only after changing the sitcom source
python3 build.py
```

## Tests

Each test prints `{"errs": [...], "out": {...}}`. An empty `errs` means no page errors.

```
node tests/r21.js 1280 800    # desktop
node tests/r21.js 390 844     # phone
```

The game exposes a debug handle, `window.__tm`, which the tests use.
