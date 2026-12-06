# Regenerating SCRIPT.md

From `oops-in-advance/`, after `python3 build.py`:

```
node tools/dump.js && node tools/dump2.js && python3 tools/mkscript.py
```

`dump.js` loads the built game and saves its story data to `tools/data.json`. `dump2.js` builds every act and saves the text found in it (signs, patch notes, chatter, run beats) to `tools/acts.json`. `mkscript.py` turns both into `SCRIPT.md`. Needs Playwright and Chromium, like the tests.
