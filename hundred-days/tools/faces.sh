#!/bin/sh
# Head gallery for art checks. usage: tools/faces.sh name "set=cast&yaw=20" [w h]  (see tools/faces.js) -> <shots>/name.jpg
R=$(cd "$(dirname "$0")/.." && pwd); D=${SHOTS:-/tmp/claude-0/s/294831860602/scratchpad/shots/$(basename "$(dirname "$R")")}; mkdir -p "$D"
cd "$R" && npx esbuild tools/faces.js --bundle --outfile=dist/faces.bundle.js --format=iife --log-level=warning || exit 1
timeout 300 node tools/shot.cjs "file://$R/tools/faces.html?$2" "$D/$1.png" ${3:-1500} ${4:-900} 2>&1 | grep -v "GPU stall" | cut -c1-600
convert "$D/$1.png" -quality 88 "$D/$1.jpg" && rm "$D/$1.png"
