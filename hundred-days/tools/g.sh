#!/bin/sh
# usage: tools/g.sh "<query>" name '<steps>' [w h]   -> drive this checkout's game.html headlessly
# screenshots: $SHOTS/<name>*.png (default: the scratchpad, one folder per checkout)
R=$(cd "$(dirname "$0")/.." && pwd)
D=${SHOTS:-/tmp/claude-0/s/294831860602/scratchpad/shots/$(basename "$(dirname "$R")")}
mkdir -p "$D"
cd "$R" && PAGE=${PAGE:-game.html} timeout 400 node tools/drive.cjs "$1" "$D/$2" "$3" ${4:-1280} ${5:-800} 2>&1 | grep -v "GPU stall"
true
