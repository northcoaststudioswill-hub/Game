#!/bin/bash
# Regression suite for Hold That Note! Run from anywhere; takes ~30-40 min headless (swiftshader runs at ~1/5 speed).
# Each script loads file:///home/user/pipehollow/index.html and routes three.module.js to the local copy here.
# Pass = every line under "== name" reads "errs": []. Don't run two suites at once, and don't edit index.html while it runs.
cd "$(dirname "$0")"
for t in test.js test2.js test3.js full.js pad.js anim.js cal.js studio2.js castt.js jobt.js troph.js lorejt.js padprompt.js phtouch.js coop2pad.js flagt.js badmap.js lockt.js seast.js comft.js keyt.js movie.js gaitt.js; do
  echo "== $t"; timeout 400 node "$t" 2>&1 | grep -oE '"errs": ?\[[^]]*\]|Error[^"]*' | head -3
done
