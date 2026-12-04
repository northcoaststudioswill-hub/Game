#!/bin/sh
# usage: tools/g.sh "<query>" name '<steps>' [w h]   -> drive game.html headlessly
D=/tmp/claude-0/s/294831860602/scratchpad/game
mkdir -p $D
cd /home/user/Game/hundred-days && PAGE=game.html timeout 400 node tools/drive.cjs "$1" $D/$2 "$3" ${4:-1280} ${5:-800} 2>&1 | grep -v "GPU stall"
true
