#!/bin/sh
# usage: tools/v.sh "<query>" name '<steps>'   -> scratchpad/lab/<name>*.png
D=/tmp/claude-0/s/294831860602/scratchpad/lab
cd /home/user/Game/hundred-days && timeout 400 node tools/drive.cjs "$1" $D/$2 "$3" ${4:-1280} ${5:-800} 2>&1 | grep -v "GPU stall"
true
